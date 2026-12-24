/**
 * BAN-SAO-1 · bán MỘT đơn trên màn Bán hàng như nhân viên, rồi so mọi con số (trên màn + 19 nơi phía máy chủ) với trọng tài KHOP-TIEN-1.
 * don = dạng đơn của khop: { ma, ten, gio: [{ mon, sl, co?, topping? }], quay: { cach: 'tien_mat' | 'ck_tay' | 'payos' | 'tai_khoan', khach_dua?, tru_vi? } }
 * Số trên màn đọc thành các "nơi": 'màn Bán hàng' (giỏ), 'màn thu tiền' (dòng Tiền mặt / làm tròn / trả lại / sẽ trừ tài khoản), 'màn kết thúc'.
 * Màn vẽ số lệch → dòng ✗ (bước vẫn đi tiếp, Tổng duyệt tô đỏ); thao tác hỏng (không thấy nút, máy chủ không ghi đơn) → bước hỏng, dừng kịch bản.
 */
const so = require('../khop/so.js');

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
  t.don = null;   // đơn của lượt TRƯỚC không được so lại khi bước thu tiền lượt này hỏng
  // cả ba bước trong soSau: bước nào hỏng thì số đã đọc trên màn (giỏ, màn thu tiền) VẪN được so với trọng tài, rồi lỗi ném tiếp
  await t.soSau(async () => {
    await t.buoc(`${don.ma}: ${don.ten} — ${kh ? 'chọn khách, ' : ''}chọn món trên màn`, async () => {
      truoc = await t.doc.chup(kh);
      neo = await t.idCuoi();
      if (kh) await t.chonKhach(kh.sdt);
      for (const g of don.gio) await t.themDong(g);
      await t.moGio();
      const g = {};
      man['màn Bán hàng'] = g;   // gán TRƯỚC thao tác có thể ném (soát vòng 3): số đọc được tới đâu so tới đó
      g.tam_tinh = await docSo(t, t.dongTien('Tạm tính'));
      g.tong = await docSo(t, t.dongTien(/^Phải trả/));
      if (tt.giam_hang) g.giam_hang = -(await docSo(t, t.dongTien('Giảm hạng'), 1000));
      if (tt.giam_gv) g.giam_gv = -(await docSo(t, t.dongTien('Giảm Giờ vàng'), 1000));
      if (tuy.sauGio) await tuy.sauGio(tt, man);
    });
    await t.buoc(`${don.ma}: chọn cách trả (${q.tru_vi ? 'trừ tài khoản + ' : ''}${q.cach}) — đọc số trên màn thu tiền`, async () => {
      const thu = {};
      man['màn thu tiền'] = thu;   // gán TRƯỚC thao tác có thể ném (soát vòng 3)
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
      } else if (q.cach !== 'tai_khoan') {
        await trang.getByRole('button', { name: q.tru_vi ? 'Còn lại: Chuyển khoản' : 'Chuyển khoản', exact: true }).click();
        thu.chuyen_khoan = t.soTien((await trang.getByRole('button', { name: /^Hiện mã QR · / }).innerText()).split('·')[1]);
      }
      if (tuy.sauCach) await tuy.sauCach(tt, man);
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
        } else {   // ngân hàng giả báo tiền về cho ĐÚNG phiên vừa mở (đường webhook SePay thật của máy chủ)
          const ph = await t.m.db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id > ? ORDER BY id DESC LIMIT 1', [tuy.neoPhien ?? 0]);
          t.dung(ph, 'máy chủ chưa có phiên QR');
          const st = await t.m.nganHang.tienVe(t.m.gocGoc, ph);
          let sau = ph;
          for (let i = 0; i < 25 && !sau.order_id; i++) { await trang.waitForTimeout(200); sau = await t.m.db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [ph.id]); }
          t.dung(sau.order_id, `tiền về (webhook HTTP ${st}) mà phiên #${ph.id} chưa ra đơn: trạng thái ${sau.trang_thai}`);
        }
      }
      if (q.tru_vi) await (tuy.nhapPin ? tuy.nhapPin() : t.bamPin(t.PIN, 'Xác nhận'));   // màn khách đã ghép: khách gõ PIN trên màn khách
      await t.thay(/Đã thanh toán · đơn #/);
      const d = await t.donSau(neo);
      t.don = d;
      if (q.cach === 'tien_mat' && q.khach_dua) man['màn kết thúc'] = { tra_lai: await docSo(t, trang.locator('.bh-tra-lai b'), 3000) };
      if (tuy.sauThu) await tuy.sauThu(tt, man, d);
    });
  }, () => t.soDonMan(`${don.ma} quầy`, t.don ? Number(t.don.id) : 0, tt, truoc, kh, man));   // dòng lệch gắn vào bước ghi cuối (thu tiền, hoặc bước hỏng)
  return { tt, man, don: t.don };
}

/** So các số NGOÀI bảng TEN của khop (soMong của khop bỏ qua im lặng khoá lạ — số thẻ, gift card, mã lỗi…). So bằng tuyệt đối (=== — số với số,
 *  chuỗi với chuỗi). Khoá có ở một nơi mà không có số mong → dòng ✗ (lỗi viết kịch bản, không im lặng). Trả { phep, hong } như soMong. */
function soKhac(ten, noi, m, nhan = {}) {
  let phep = 0;
  const hong = [];
  for (const [n, v] of Object.entries(noi)) {
    for (const [k, gt] of Object.entries(v || {})) {
      if (!(k in m)) { hong.push(`✗ ${ten} · ${n}: số "${k}" không có giá trị mong`); continue; }
      phep++;
      if (gt !== m[k]) hong.push(`✗ ${ten} · ${nhan[k] || k} · ${n} ${gt} · mong ${m[k]}`);
    }
  }
  if (!phep && !hong.length) hong.push(`✗ ${ten} · không có số nào để so`);
  return { phep, hong };
}

/** soMong của khop, nhưng khoá KHÔNG có trong bảng TEN → dòng ✗ (soMong gốc bỏ qua im lặng — K3). Số TRÊN MÀN của kịch bản
 *  đi qua hàm này; số phía MÁY CHỦ đi qua soDon của khop (dung.js soDonMan — nơi đọc do doc_noi khai báo, khoá cố định trong bảng TEN). */
function soMong(nhan, noi, m) {
  const la = Object.entries(noi).flatMap(([n, v]) => Object.keys(v || {}).filter((k) => !so.TEN[k]).map((k) => `✗ ${nhan} · ${n}: số "${k}" ngoài bảng của trọng tài — dùng soKhac`));
  const r = so.soMong(nhan, noi, m);
  return { phep: r.phep, hong: [...la, ...r.hong] };
}

module.exports = { banDon, docSo, vnd, soKhac, soMong };
