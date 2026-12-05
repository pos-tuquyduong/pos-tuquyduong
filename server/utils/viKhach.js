/**
 * NAP-1 — ví hai ngăn: TIỀN NẠP (khách trả thật) + THƯỞNG NẠP (phần gói nạp cho thêm, không hạn). Số dư = hai ngăn; ví chỉ lưu
 * `thuong`, tiền nạp = balance − thuong. VI-QUA-1 thêm ngăn thứ ba QUÀ CHÀO MỪNG (`qua`, có hạn) — tiền nạp = balance − thuong − qua. Mọi lối ghi ví đi qua ghiVi (wallets.js) — ghiVi gọi hai hàm dưới để chia ngăn, chỗ gọi không tự tính.
 * - Trừ (trả đơn, ví mẹ, trừ tay, điều chỉnh âm): theo TỶ LỆ đang có (thuongKhiTru).
 * - Cộng lại theo đơn (huỷ, xoá, duyệt hoàn, đền bù, kết thúc gói): theo TỶ LỆ thưởng / ví của phần ĐÃ TRỪ cho đơn đó trên ví đó, không vượt
 *   phần thưởng đã trừ chưa trả lại (chủ quán 05.11 câu 3). Nạp tay, điều chỉnh cộng → tiền nạp. Dòng tiền mặt / CK hoàn vào ví (hoan_goi) cũng qua
 *   thuongKhiHoan, ra 0 vì ghiHoan / soTienHoanGoi hoàn phần ví TRƯỚC (đủ phần ví → hết thưởng) — khoá bằng ca C13 của thu_NAP1.js.
 * - Đơn nạp: dòng hàng `product_id ≤ ID_NAP_TU` (−2000000 − mã gói; dải gói −1..−999999, thẻ −1000000..−1999999). sqlDonNap / laDonNap dùng ở
 *   huỷ, xoá, yêu cầu hoàn (refunds.js), danh sách đơn, báo cáo doanh thu, sổ sách. Két không cần (đếm dòng topup KHÔNG gắn đơn); bất biến bat_bien.js chép hằng riêng.
 */
const ID_NAP_TU = -2000000;
/** QUA-TANG-1: dòng gift card = ID_GIFT_TU − mã mệnh giá — dải CON của dải nạp (≤ ID_NAP_TU): đơn gift nhận mọi khoá của đơn nạp (sqlDonNap / laDonNap). */
const ID_GIFT_TU = ID_NAP_TU - 1000000;

/**
 * Phần thưởng (≥ 0) của một khoản trừ `soTru` khỏi ví đang có `soDu`, trong đó `thuong` là thưởng. Trừ hết số dư → hết thưởng.
 * Số nguyên đồng: tỷ lệ đúng x = soTru × thuong / soDu nằm giữa thuong − (soDu − soTru) và thuong, hai đầu nguyên → làm tròn vẫn nằm
 * trong khoảng: thưởng sau trừ không âm, tiền nạp sau trừ không âm (không cần kẹp).
 */
function thuongKhiTru(soDu, thuong, soTru) {
  if (!(soDu > 0) || !(thuong > 0) || !(soTru > 0)) return 0;
  if (soTru >= soDu) return thuong;
  return Math.round((soTru * thuong) / soDu);
}

/**
 * Phần của ngăn `cot` ('thuong' | 'qua', ≥ 0) trong một khoản CỘNG LẠI `soTien` vào ví `phone` theo đơn `orderId` — đọc sổ của (ví, đơn) trong giao
 * dịch `tx`: theo TỶ LỆ ngăn / ví của phần ĐÃ TRỪ, không vượt phần ngăn đã trừ chưa trả lại. VI-QUA-1: cùng công thức cho ngăn quà (thuongKhiHoan
 * = ngăn thưởng, lời gọi cũ giữ nguyên); ghiVi chia quà trước rồi kẹp thưởng ≤ soTien − quà (tổng hai ngăn không vượt khoản cộng).
 */
async function phanKhiHoan(tx, phone, orderId, soTien, cot = 'thuong') {
  if (cot !== 'thuong' && cot !== 'qua') throw new Error('phanKhiHoan: ngăn lạ ' + cot);
  const r = await tx.queryOne(`SELECT COALESCE(-SUM(CASE WHEN type = 'purchase' THEN amount END), 0) AS vi_tru,
      COALESCE(-SUM(CASE WHEN type = 'purchase' THEN ${cot} END), 0) AS ${cot}_tru,
      COALESCE(SUM(CASE WHEN type IN ('refund', 'compensation') THEN ${cot} END), 0) AS ${cot}_tra,
      COALESCE(SUM(CASE WHEN type IN ('refund', 'compensation') AND COALESCE(payment_method, '') <> 'hoan_goi' THEN amount END), 0) AS vi_hoan
    FROM pos_balance_transactions WHERE customer_phone = ? AND order_id = ?`, [phone, orderId]);
  const viTru = Number(r?.vi_tru || 0), nganTru = Number(r?.[cot + '_tru'] || 0);   // tên cột theo ngăn: thuong_tru / qua_tru
  const con = nganTru - Number(r?.[cot + '_tra'] || 0);
  if (!(viTru > 0) || !(con > 0) || !(soTien > 0)) return 0;
  // Lần cộng lại làm đủ (hoặc vượt) phần ví đã trừ → trả NỐT phần ngăn còn lại, nhưng KHÔNG quá chính khoản cộng: nhiều lần cộng nhỏ làm
  // tròn về 0 thì phần còn lại có thể lớn hơn khoản cộng (đã trừ 7 · thưởng 3 · cộng 6 lần 1 rồi 1 → trả 1) — vài đồng làm tròn sang tiền nạp.
  if (Number(r?.vi_hoan || 0) + soTien >= viTru) return Math.min(con, soTien);
  return Math.min(con, Math.round((soTien * nganTru) / viTru));
}
const thuongKhiHoan = (tx, phone, orderId, soTien) => phanKhiHoan(tx, phone, orderId, soTien, 'thuong');

/**
 * VI-QUA-1 — quà chào mừng: ngăn thứ ba NẰM TRONG số dư (như thưởng). Còn hạn khi `qua > 0` và hạn > `luc` (so chuỗi giờ VN; ĐÚNG mốc hạn = HẾT).
 * MỘT vị từ cho khả dụng (wallets.js khaDungVi), chốt hết hạn (chotQuaHetHan) và App (quaChaoMung.js quaCuaKhach).
 */
const quaConHan = (w, luc) => Number(w?.qua || 0) > 0 && !!w.qua_het_han && String(w.qua_het_han) > String(luc);
/** Cùng vị từ quaConHan viết bằng SQL (phủ định): hạn NULL hoặc ≤ ? (một dấu ? = lúc). `b` = tiền tố bảng ('w.'). docKhach.js, doiSoat.js dùng. */
const sqlQuaHetHan = (b = '') => `(${b}qua_het_han IS NULL OR ${b}qua_het_han <= ?)`;

/** VI-QUA-2 — phần QUÀ của một khoản trả đơn `soTru` từ ví có `quaVi` quà dùng được (quà trừ TRƯỚC). MỘT hàm cho ghiVi (trừ thật) và báo giá App
 *  (donApp.js quaDungDuoc) — hai số không lệch nhau. */
const quaKhiTru = (quaVi, soTru) => Math.min(quaVi, soTru);

/** VI-QUA-1 (B3) — đơn KHÔNG được trả bằng quà: mua gói trả trước, thẻ hạng, gói nạp (thẻ / nạp đã chỉ tiền thật — loiTienThat). Áp CẢ ĐƠN.
 *  Chặn ở ĐÚNG hai chỗ như loiTienThat: giuCho.taoPhien (lúc giữ) và orders.js taoDonGoc (lúc trừ); VI-QUA-2: báo giá App (donApp.js quaDungDuoc)
 *  đọc cùng vị từ để báo 0. */
const donKhongDungQua = (don) => !!(don.package_buy || don.membership_buy || don.goi_nap_id != null || don.gift_card);   // QUA-TANG-1: + gift card

/** Mẩu SQL: đơn `bi` (bí danh / tên bảng pos_orders) là đơn nạp. */
// IN một câu con không lồng (chạy một lần cho cả câu). Đo 30.000 đơn / 90.000 dòng (có chỉ mục idx_ds_order_items_order): IN 6 ms · EXISTS lồng 17 ms.
const sqlDonNap = (bi) => `${bi}.id IN (SELECT order_id FROM pos_order_items WHERE product_id <= ${ID_NAP_TU})`;
/** QUA-TANG-1: đơn bán gift card (dải con của dải nạp) — Sổ sách tách tiền bán gift khỏi "trong đó tiền nạp". */
const sqlDonGift = (bi) => `${bi}.id IN (SELECT order_id FROM pos_order_items WHERE product_id <= ${ID_GIFT_TU})`;

async function laDonNap(q, orderId) {
  return !!(await q.queryOne(`SELECT 1 AS co FROM pos_order_items WHERE order_id = ? AND product_id <= ${ID_NAP_TU} LIMIT 1`, [orderId]));
}

/** Tên dòng hàng của đơn nạp — MỘT chỗ dựng cho quầy (orders.js taoDon) và thân đơn App chưa trả (donApp.js): hai hình phải bằng nhau. */
const vnd = (n) => Number(n).toLocaleString('vi-VN') + 'đ';
const tenDongNap = (goi) => `💳 Nạp ${vnd(goi.khach_tra)} → vào tài khoản ${vnd(goi.vao_tk)}`;

/** KH-NAP-1 (chủ quán 10.11 + 14.11) — MỘT vị từ "đơn chỉ trả tiền thật": đơn có gói nạp hoặc thẻ hạng KHÔNG trừ số dư tài khoản (tiền nạp, thưởng
 *  nạp, ví mẹ) — tránh lấy thưởng nạp mua thẻ / nạp vòng. Áp CẢ ĐƠN. Gọi ở ĐÚNG hai chỗ: giuCho.taoPhien (lúc giữ) và orders.js taoDon (trả thẳng
 *  + lúc chốt phiên). Trả { code, error } của lỗi 400, hoặc null (đơn không thuộc luật). */
function loiTienThat(don) {
  if (don.gift_card) return { code: 'GIFT_TRA_TIEN_THAT', error: 'Gift card chỉ trả tiền mặt hoặc chuyển khoản — không trừ tài khoản, không mã giảm, không voucher' };
  if (don.goi_nap_id != null) return { code: 'NAP_CHI_TIEN_MAT_QR', error: 'Nạp tiền chỉ trả tiền mặt hoặc chuyển khoản — không trừ tài khoản' };
  if (don.membership_buy) return { code: 'THE_KHONG_TRA_VI', error: 'Thẻ hội viên chỉ trả tiền mặt (ở quầy) hoặc chuyển khoản — không trừ số dư tài khoản' };
  return null;
}

const LOI_NAP_KHONG_HOAN = { error: 'Đơn nạp tiền / gift card không huỷ / xoá / hoàn được — tiền nạp không hoàn, gift card huỷ MÃ (chủ quán). Sai số thì chủ quán điều chỉnh số dư (ghi lý do).',
  code: 'NAP_KHONG_HOAN' };

module.exports = { ID_NAP_TU, ID_GIFT_TU, sqlDonGift, thuongKhiTru, thuongKhiHoan, phanKhiHoan, quaConHan, sqlQuaHetHan, quaKhiTru, donKhongDungQua, sqlDonNap, laDonNap, LOI_NAP_KHONG_HOAN,
  loiTienThat, tenDongNap };
