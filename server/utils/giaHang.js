/**
 * KH-API-2 (A) — MỘT hàm % hạng từng món + giá hạng một món. orders.js (tạo đơn, tinh-thu, phiên payOS) và /api/kh/menu cùng gọi.
 * Phép làm tròn giá hạng nằm ở tinhUuDai (uuDai.js) — ở đây GỌI hàm đó, không chép công thức.
 */
const { tinhUuDai } = require('./uuDai');

const HANG_TOI_DA = 90;

/** % giảm của hạng cho một món, đã kẹp 0–90. Kẹp là phòng vệ lớp 2 — Cài đặt đã chặn 0–90 lúc lưu, nhưng dữ liệu lỡ hỏng (nhập tay vào
 *  DB) cũng không để giá sau giảm thành ÂM. */
function tiLeHangMon(hang, laNhomDacBiet) {
  const tho = Number(laNhomDacBiet ? hang.special_discount_percent : hang.discount_percent) || 0;
  return Math.min(HANG_TOI_DA, Math.max(0, tho));
}

/** Giá MỘT ly sau giảm hạng — đúng số quầy ghi vào tier_unit_price. Không giảm được (0 %, hoặc tiền giảm làm tròn về 0) → giá gốc.
 *  GIAM-DOT-1: dot = { pt, cong_hang } của đợt đang chạy (hoặc null) → giá cuối theo luật B, CÙNG hàm với đơn. */
function giaHangMon(gia, tiLe, dot = null) {
  const dong = [{ unit_price: gia, quantity: 1, ti_le_hang: tiLe, dot_pt: dot?.pt, cong_hang: dot?.cong_hang }];
  return tinhUuDai({ dong, ma: null, dungChung: false }).gia_hang[0] ?? gia;
}

/** Giá một món theo từng hạng `[{ hang_id, gia }]`; giá không phải số > 0 → []. dot: như giaHangMon. */
function giaCacHang(gia, laNhomDacBiet, dsHang, dot = null) {
  if (!(typeof gia === 'number' && gia > 0)) return [];
  return dsHang.map((h) => ({ hang_id: h.id, gia: giaHangMon(gia, tiLeHangMon(h, laNhomDacBiet), dot) }));
}

/**
 * GIAM-DOT-1 (chủ quán Q1) — dòng nào lấy Giờ vàng. dong[i] = { gia, tiLe (% hạng của khách, 0 = không hạng), dot ({ pt, cong_hang } | null),
 * trong (món trong danh sách Giờ vàng) }; pt = % Giờ vàng. Dòng có đợt chỉ lấy Giờ vàng khi giá Giờ vàng THẤP hơn hẳn giá luật B.
 * Có dòng lấy → đơn dính Flash → hạng tắt cả đơn (luật cũ) → xét lại một lần với hạng 0. Trả mảng true / false theo dòng.
 */
function chonGioVang(dong, pt) {
  const xet = (coHang) => dong.map((d) => d.trong && (!d.dot || Math.round(d.gia * (1 - pt / 100)) < giaHangMon(d.gia, coHang ? d.tiLe : 0, d.dot)));
  const luot1 = xet(true);
  return luot1.some(Boolean) ? xet(false) : luot1;
}

module.exports = { tiLeHangMon, giaHangMon, giaCacHang, chonGioVang };
