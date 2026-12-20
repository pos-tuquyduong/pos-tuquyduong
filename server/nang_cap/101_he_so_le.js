/**
 * Bước 101 (DIEM-HESO-3): đợt nhân điểm dùng lại bảng Đợt giảm giá (chủ quán 20.12). Chỉ THÊM cột (themCot tự chép bảng sao lưu trước khi ALTER).
 *   pos_dot_giam.he_so_diem   NULL = đợt giảm giá (mọi đợt cũ) · số k (1,5 … 10, bậc 0,5) = đợt nhân điểm ×k — món của đợt này ghi pt 0.
 * Món / dòng đơn KHÔNG thêm cột: pos_products.he_so_diem và pos_order_items.tich_diem lưu thẳng số bậc nửa (1.5) — 0,5 là phân số nhị phân chính xác.
 * Bảng chưa có → bỏ qua (kho thử chỉ có bảng kho — thu_KHO2a chạy cả thư mục nang_cap).
 */
module.exports.chay = async (tx, { themCot }) => {
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_dot_giam'")) {
    await themCot('pos_dot_giam', 'he_so_diem REAL');
  }
};
