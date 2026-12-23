/**
 * BAN-SAO-1 · bán MỘT đơn trên màn Bán hàng như nhân viên, rồi so mọi con số (trên màn + 19 nơi phía máy chủ) với trọng tài KHOP-TIEN-1.
 * don = dạng đơn của khop: { ma, ten, gio: [{ mon, sl, co?, topping? }], quay: { cach: 'tien_mat' | 'ck_tay' | 'payos' | 'tai_khoan', khach_dua?, tru_vi? } }
 * Số trên màn đọc thành các "nơi": 'màn Bán hàng' (giỏ), 'màn thu tiền' (dòng Tiền mặt / làm tròn / trả lại / sẽ trừ tài khoản), 'màn kết thúc'.
 * Màn vẽ số lệch → dòng ✗ (bước vẫn đi tiếp, Tổng duyệt tô đỏ); thao tác hỏng (không thấy nút, máy chủ không ghi đơn) → bước hỏng, dừng kịch bản.
 */
const vnd = (n) => Number(n).toLocaleString('vi-VN') + 'đ';

/** Chờ ô có SỐ (hết "Đang tính…") rồi đọc. Không có ô → undefined (bộ so báo "Thiếu số"). */
async function docSo(t, o, cho = 10000) {
  for (let i = 0; i < cho / 200; i++) {
    if (await o.count()) {
      const so = t.soTien(await o.first().innerText());
      if (Number.isFinite(so)) return so;
    }
    await t.trang.waitForTimeout(200);
  }
  return undefined;
}

async function banDon(t, don, kh, tuy = {}) {
  const { trang } = t;
  const q = don.quay;
  const tt = t.tt(don, kh);
  const man = {};
  let truoc;
  let neo;
  await t.buoc(`${don.ma}: ${don.ten} — ${kh ? 'chọn khách, ' : ''}chọn món trên màn`, async () => {
    truoc = await t.doc.chup(kh);
    neo = await t.idCuoi();
    if (kh) await t.chonKhach(kh.sdt);
    for (const g of don.gio) await t.themDong(g);
    await t.moGio();
    const g = { tam_tinh: await docSo(t, t.dongTien('Tạm tính')), tong: await docSo(t, t.dongTien(/^Phải trả/)) };
    if (tt.giam_hang) g.giam_hang = -(await docSo(t, t.dongTien('Giảm hạng'), 1000));
    if (tt.giam_gv) g.giam_gv = -(await docSo(t, t.dongTien('Giảm Giờ vàng'), 1000));
    man['màn Bán hàng'] = g;
    if (tuy.sauGio) await tuy.sauGio(tt);
  });
  await t.buoc(`${don.ma}: chọn cách trả (${q.tru_vi ? 'trừ tài khoản + ' : ''}${q.cach}) — đọc số trên màn thu tiền`, async () => {
    const thu = {};
    if (q.tru_vi) {
      await trang.getByRole('button', { name: 'Trừ tài khoản' }).click();
      thu.tru_vi = -(await docSo(t, t.dongTien('Sẽ trừ tài khoản')));
      if (q.cach !== 'tai_khoan') thu.con_lai = await docSo(t, t.dongTien('Còn lại phải trả'));
    }
    if (q.cach === 'tien_mat') {
      await trang.getByRole('button', { name: q.tru_vi ? 'Còn lại: Tiền mặt' : 'Tiền mặt', exact: true }).click();
      const dong = trang.locator('.bh-tien-dong.bh-tong', { hasText: 'làm tròn' });
      if (tt.lam_tron) {
        await docSo(t, dong, 2000);
        const chu = (await dong.count()) ? await dong.innerText() : '';
        const m = /làm tròn ([+−-])([\d.]+)đ/.exec(chu);
        thu.tien_mat_thu = m ? t.soTien(chu.split('Tiền mặt')[1].split('(')[0]) : undefined;
        thu.lam_tron = m ? (m[1] === '+' ? 1 : -1) * t.soTien(m[2]) : undefined;
      }
      const to = q.khach_dua ? trang.locator('.bh-to button', { hasText: vnd(q.khach_dua) }).first() : trang.locator('.bh-to button', { hasText: 'Đúng tiền' });
      await to.click();
      if (q.khach_dua) thu.tra_lai = await docSo(t, trang.locator('.bh-bao', { hasText: 'Trả lại' }));
    }
    man['màn thu tiền'] = thu;
  });
  await t.buoc(`${don.ma}: thu tiền → màn Đã thanh toán, máy chủ ghi đơn`, async () => {
    if (q.cach === 'tien_mat') await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
    else if (q.cach === 'tai_khoan') await trang.getByRole('button', { name: 'Trả đủ bằng tài khoản' }).click();
    else {
      await trang.getByRole('button', { name: /^Hiện mã QR · / }).click();
      if (tuy.trongQr) await tuy.trongQr(tt, man);
      if (q.cach === 'ck_tay') {
        await trang.getByRole('button', { name: /Xác nhận tay/ }).click();
        await trang.getByPlaceholder('Lý do xác nhận tay (bắt buộc)').fill('Bản sao: khách chuyển khoản, đã xem app ngân hàng');
        await trang.getByRole('button', { name: 'Xác nhận đã nhận tiền (ghi nhật ký)' }).click();
      } else await t.tienVe();
    }
    if (q.tru_vi) await t.bamPin(t.PIN, 'Xác nhận');
    await t.thay(/Đã thanh toán · đơn #/);
    const d = await t.donSau(neo);
    t.don = d;
    if (q.cach === 'tien_mat' && q.khach_dua) man['màn kết thúc'] = { tra_lai: await docSo(t, trang.locator('.bh-tra-lai b'), 3000) };
    if (tuy.sauThu) await tuy.sauThu(tt, man, d);
    await t.soDonMan(`${don.ma} quầy`, Number(d.id), tt, truoc, kh, man);
  });
  return { tt, man, don: t.don };
}

module.exports = { banDon, docSo, vnd };
