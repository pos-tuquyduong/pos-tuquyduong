/**
 * LAM-TRON-1b — MỘT chỗ cho luật mã in trên bill (pos_signup_codes): sinh, chuẩn hoá, dạng, hạn. Mã MỚI = 8 chữ số ngẫu nhiên an toàn
 * (crypto.randomInt — không đoán được), in 2 nhóm 4 số; mã CŨ (trước 1b) 6 ký tự bảng không I O L 0 1 vẫn nhận tới hết hạn.
 * Hạn = giờ in + cài đặt "hạn mã" (nhandiem_han_gio) HIỆN TẠI; còn hạn khi bây giờ ≤ giờ hết hạn (cửa nhận, bill, đối soát cùng phép).
 */
const crypto = require('crypto');

const MA_BILL = { do_dai: 8, nhom: [4, 4] };   // GET /api/kh/quan trả nguyên — App dựng ô nhập theo đây
const DANG_MOI = /^\d{8}$/;
const DANG_CU = /^[A-HJKMNP-Z2-9]{6}$/;   // bảng generateVoucherCode (voucherCode.js) — mã in trước 1b
const SO_LAN_THU = 5;

const sinhMaBill = () => String(crypto.randomInt(0, 10 ** MA_BILL.do_dai)).padStart(MA_BILL.do_dai, '0');
const chuanMa = (s) => String(s ?? '').replace(/[\s-]/g, '').toUpperCase();
const dangMa = (ma) => DANG_MOI.test(ma) || DANG_CU.test(ma);

/** Giờ VN dạng getNow → mili-giây (đọc như UTC: chỉ để cộng / so, không đổi múi). Dữ liệu cũ có dấu cách thay 'T'. */
const msGio = (s) => Date.parse(String(s).replace(' ', 'T') + 'Z');
/** Giờ hết hạn (giờ VN `YYYY-MM-DDTHH:mm:ss`) của mã in lúc issuedAt, hạn hanGio giờ; giờ in hỏng → null. */
function hetHanMa(issuedAt, hanGio) {
  const ms = msGio(issuedAt);
  return Number.isFinite(ms) ? new Date(ms + hanGio * 3600e3).toISOString().slice(0, 19) : null;
}
/** "2026-12-18T10:05:30" → "10:05 18/12" (câu bill, câu lỗi MA_HET_HAN — một dạng). */
const gioHetChu = (het) => (het ? `${het.slice(11, 16)} ${het.slice(8, 10)}/${het.slice(5, 7)}` : '');
/** Còn hạn khi bây giờ ≤ giờ hết hạn (đúng giây hết hạn vẫn nhận). */
function conHanMa(issuedAt, hanGio, bayGio) {
  const het = hetHanMa(issuedAt, hanGio);
  return !!het && msGio(bayGio) <= msGio(het);
}

/** TIEN-THUA-2 (chủ quán 24.12 12:55): đơn bấm "không đủ tiền trả lại" có hạn GHI THEO ĐƠN (tien_thoi_het_han, N ngày lúc bán) — mã nhận CẢ điểm và
 *  tiền tới đúng hạn đó; đơn khác giờ in + hanGio như cũ. MỘT hàm cho cửa nhập mã, bill, tờ dự phòng, màn khách. don thiếu / cột NULL → luật cũ. */
const hetHanMaDon = (don, issuedAt, hanGio) => don?.tien_thoi_het_han || hetHanMa(issuedAt, hanGio);
function conHanMaDon(don, issuedAt, hanGio, bayGio) {
  const het = hetHanMaDon(don, issuedAt, hanGio);
  return !!het && msGio(bayGio) <= msGio(het);
}

/** Ghi mã bill của đơn. q: tx (trong giao dịch đơn) hoặc { queryOne, run }. Không trùng mã bill nào, cũng không trùng mã giảm giá chủ quán đặt
 *  bằng số. Thử tối đa SO_LAN_THU lần → mã hoặc null. */
async function ghiMaBill(q, orderId, phone, now) {
  for (let lan = 0; lan < SO_LAN_THU; lan++) {
    const ma = sinhMaBill();
    if (await q.queryOne('SELECT id FROM pos_signup_codes WHERE code = ?', [ma])) continue;
    if (await q.queryOne('SELECT id FROM pos_discount_codes WHERE UPPER(code) = ?', [ma])) continue;
    await q.run('INSERT INTO pos_signup_codes (code, order_id, order_customer_phone, issued_at) VALUES (?, ?, ?, ?)', [ma, orderId, phone || null, now]);
    return ma;
  }
  return null;
}

module.exports = { MA_BILL, sinhMaBill, chuanMa, dangMa, hetHanMa, gioHetChu, conHanMa, hetHanMaDon, conHanMaDon, ghiMaBill };
