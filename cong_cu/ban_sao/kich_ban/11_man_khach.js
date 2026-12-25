/** Màn khách (máy tính bảng ghép mã): số khách THẤY khi thu — QR (tạm tính, giảm hạng, cần thanh toán), tiền mặt (phải trả đã tròn, khách đưa, trả
 *  lại, làm tròn, tiền thừa chờ mã bill), khách tự gõ PIN trên màn khách khi trừ tài khoản — rồi màn "Cảm ơn" (đã nhận, trừ tài khoản, trả lại).
 *  Mọi số so trọng tài KHOP-TIEN-1 cùng 19 nơi phía máy chủ. Ảnh các bước sau khi ghép: màn khách. */
const { banDon } = require('../quay.js');

const DON = [
  { ma: 'M1', ten: 'hạng Vàng, QR — màn khách hiện mã + số cần thanh toán', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }], quay: { cach: 'payos' } },
  { ma: 'M2', ten: 'vãng lai, tiền mặt lẻ 750đ tròn lên, khách đưa 100.000đ — màn khách hiện trả lại + tiền thừa', khach: null,
    gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T2', phan: 1 }] }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat', khach_dua: 100000 } },
  { ma: 'M3', ten: 'tài khoản 30.000đ: trừ một phần, khách tự gõ PIN trên màn khách, còn lại tiền mặt', khach: { vi: 30000 }, gio: [{ mon: 'B', sl: 2 }],
    quay: { cach: 'tien_mat', tru_vi: true } },
];

/** Số ở dòng `.mk-dong` có nhãn khớp (ô cuối). Không có dòng → undefined (bộ so báo "Thiếu số"). */
async function dongMk(t, man, nhan, lop = '.mk-dong') {
  const o = man.locator(lop, { hasText: nhan }).locator('span').last();
  return (await o.count()) ? t.soTien(await o.first().innerText()) : undefined;
}
const am = (n) => (n === undefined ? undefined : -n);
async function chuMk(man, re) {
  const o = man.locator('.mk-vua', { hasText: re });
  if (!(await o.count())) return undefined;
  const m = re.exec(await o.first().innerText());
  return m ? Number(m[1].replace(/\D/g, '')) : undefined;   // không khớp → undefined (bộ so báo thiếu số), KHÔNG thành 0
}

module.exports = {
  ten: 'Màn khách — số khách thấy lúc thu và lúc Cảm ơn, PIN gõ trên màn khách',
  DON,
  async chay(t) {
    const { trang } = t;
    const man = await trang.context().newPage();   // máy tính bảng quay về phía khách: không đăng nhập nhân viên
    man.on('pageerror', (e) => t.loiTrang.push('màn khách: ' + e.message));
    try {
      let ma;
      await t.buoc('nhân viên đăng nhập → Bán hàng → Ghép màn khách → mã 6 số', async () => {
        await t.dangNhap('staff');
        await trang.getByRole('button', { name: 'Ghép màn khách' }).click();
        const o = trang.locator('.bh-cai-dat div').filter({ hasText: /^\d{6}$/ });
        await o.waitFor();
        ma = (await o.innerText()).trim();
      });
      await t.buoc('máy tính bảng mở /man-khach → nhập mã → Ghép', async () => {
        await man.goto(t.goc + '/man-khach');
        await man.locator('.mk-o-ma').fill(ma);
        await man.getByRole('button', { name: 'Ghép' }).click();
        await man.getByText('Ghép với máy quầy').waitFor({ state: 'detached' });
        t.bang(1, await t.so('SELECT COUNT(*) FROM pos_man_khach_may WHERE thu_hoi_luc IS NULL'), 'số màn đã ghép ở máy chủ');
        await trang.keyboard.press('Escape');
        t.chup = man;
      });
      for (const don of DON) {
        const kh = don.khach === null ? null : await t.K.khach(don.khach);
        await banDon(t, don, kh, {
          neoPhien: await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_phien_thanh_toan'),
          trongQr: async (tt, noi) => {
            await man.locator('.mk-dong-tong', { hasText: 'Cần thanh toán' }).waitFor({ timeout: 10000 });
            const d = { tam_tinh: await dongMk(t, man, 'Tạm tính'), con_lai: await dongMk(t, man, 'Cần thanh toán') };
            if (tt.giam_hang) d.giam_hang = am(await dongMk(t, man, /Vàng|Kim Cương|[Hh]ạng/, '.mk-dong-giam'));   // tên dòng do chủ quán đặt (chuKhach mk_hang)
            noi['màn khách đang thu'] = d;
          },
          sauCach: async (tt, noi) => {
            if (don.quay.tru_vi) {   // trừ tài khoản: màn khách "Thanh toán bằng tài khoản · Mời nhập PIN" + hoá đơn với Tổng (số trừ chỉ hiện SAU chốt)
              await man.locator('.mk-dong-tong', { hasText: 'Tổng' }).waitFor({ timeout: 10000 });
              noi['màn khách tài khoản'] = { tong: await dongMk(t, man, 'Tổng', '.mk-dong-tong') };
              return;
            }
            if (don.quay.cach !== 'tien_mat') return;
            await man.locator('.mk-dong-tong', { hasText: 'Phải trả' }).waitFor({ timeout: 10000 });
            if (don.quay.khach_dua) await man.locator('.mk-vua', { hasText: 'Trả lại' }).waitFor({ timeout: 10000 });
            const d = { tien_mat_thu: await dongMk(t, man, 'Phải trả') };
            if (tt.lam_tron) d.lam_tron = await dongMk(t, man, 'Làm tròn');
            if (don.quay.khach_dua) d.tra_lai = await chuMk(man, /Trả lại ([\d.]+)đ/);
            if (tt.tien_le === 'cho' && tt.lam_tron > 0) d.tien_thua = Number((/Tiền thừa ([\d.]+)đ/.exec(await man.locator('.mk-dong', { hasText: 'Tiền thừa' }).innerText()) || [])[1]?.replace(/\D/g, ''));
            noi['màn khách tiền mặt'] = d;
          },
          nhapPin: async () => {
            await man.locator('.mk-pin-phim').waitFor({ timeout: 10000 });
            for (const so of t.PIN) await man.locator('.mk-pin-phim button', { hasText: new RegExp(`^${so}$`) }).click();
            await man.getByRole('button', { name: 'Xác nhận' }).click();
          },
          sauThu: async (tt, noi) => {
            await man.getByText('Cảm ơn quý khách').waitFor({ timeout: 10000 });
            const tien = don.quay.cach === 'tien_mat' ? 'tien_mat_thu' : 'chuyen_khoan';
            const d = { [tien]: await chuMk(man, /Đã nhận ([\d.]+)đ/) };
            if (tt.tru_vi) d.tru_vi = await chuMk(man, /Trừ tài khoản −([\d.]+)đ/);
            if (don.quay.khach_dua) d.tra_lai = await chuMk(man, /Trả lại ([\d.]+)đ/);
            noi['màn khách cảm ơn (trình duyệt)'] = d;
          },
        });
        await t.buoc(`${don.ma}: Đơn mới`, async () => {
          await trang.getByRole('button', { name: 'Đơn mới' }).click();
          await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
        });
      }
    } finally { t.chup = null; await man.close(); }
  },
};
