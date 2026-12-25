/**
 * KH-API-2 (A) — MỘT hàm % hạng từng món + giá hạng một món. orders.js (tạo đơn, tinh-thu, phiên payOS) và /api/kh/menu cùng gọi.
 * Phép làm tròn giá hạng nằm ở tinhUuDai (uuDai.js) — ở đây GỌI hàm đó, không chép công thức.
 */
const { tinhUuDai, giamPhanTram } = require('./uuDai');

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
 * GIOVANG-1 — giá Giờ vàng MỘT đơn vị của dòng giá `gia` theo mức món `muc` (flashState mon_gia): { pt } → giá − tiền giảm pt % (SUA-TIEN-1 C1: làm tròn SỐ GIẢM — giamPhanTram, uuDai.js);
 * { tru } (giá còn lại) → gia − tru — cỡ Thường = giá còn lại, cỡ khác giữ chênh lệch (CO-LY-1, chủ quán 11.12). Không giảm thật (mức thiếu / tru null,
 * kết quả ≤ 0 đ hoặc không thấp hơn giá dòng) → null: dòng KHÔNG lấy Giờ vàng, đơn không dính Flash oan (chủ quán duyệt 18.12).
 */
function giaGioVang(gia, muc) {
  if (!muc || !(gia > 0)) return null;
  const g = muc.pt > 0 ? gia - giamPhanTram(gia, muc.pt) : muc.tru > 0 ? gia - muc.tru : null;
  return g != null && g > 0 && g < gia ? g : null;
}

/** Giá MỘT đơn vị khách trả của một dòng đơn đã lưu: Giờ vàng → hạng (gồm đợt) → chương trình (CT-1b gia_ct, 0 = món miễn) → giá gốc.
 *  MỘT biểu thức cho tiền đã trả, tiền hàng tính điểm, đền, hoàn (SUA-TIEN-1 gom 3 bản chép — KHOP-TIEN-1 P13; chat ghép CT-1b 25.12). Dòng thường
 *  (gia_ct NULL) y như trước. Màn Lịch sử đơn (client Orders.jsx giaDaTra) chép cùng thứ tự — bài thu_CT1b L4b canh. */
const giaDong = (d) => Number(d.flash_unit_price || d.tier_unit_price || (d.gia_ct ?? d.unit_price) || 0);
/** Tiền MỘT dòng = giaDong × số lượng. Giá một đơn vị là số nguyên (Q4 giảm hạng theo từng ly) nên tiền dòng = phần dòng đó trong tổng đơn.
 *  diemThat.js (điểm), tienDaTra.js (hoàn / đền) gọi. */
const tienDong = (d) => giaDong(d) * Number(d.quantity);

/**
 * GIAM-DOT-1 (chủ quán Q1) — dòng nào lấy Giờ vàng. dong[i] = { gia, tiLe (% hạng của khách, 0 = không hạng), dot ({ pt, cong_hang } | null),
 * muc (mức Giờ vàng của món — GIOVANG-1, null = món không trong Giờ vàng) }. Dòng có đợt chỉ lấy Giờ vàng khi giá Giờ vàng THẤP hơn hẳn giá luật B.
 * Có dòng lấy → đơn dính Flash → hạng tắt cả đơn (luật cũ) → xét lại một lần với hạng 0. Trả mảng giá Giờ vàng một đơn vị | null theo dòng.
 */
function chonGioVang(dong) {
  const xet = (coHang) => dong.map((d) => {
    const g = giaGioVang(d.gia, d.muc);
    return g != null && (!d.dot || g < giaHangMon(d.gia, coHang ? d.tiLe : 0, d.dot)) ? g : null;
  });
  const luot1 = xet(true);
  return luot1.some((g) => g != null) ? xet(false) : luot1;
}

module.exports = { giaDong, tienDong, tiLeHangMon, giaHangMon, giaCacHang, giaGioVang, chonGioVang };
