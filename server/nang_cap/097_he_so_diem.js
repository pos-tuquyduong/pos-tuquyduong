/**
 * Bước 097 (DIEM-HESO-2): hệ số điểm theo món ×1 … ×5 (chủ quán 13.12 15:30). Chỉ THÊM cột (themCot tự chép bảng sao lưu trước khi ALTER).
 *   pos_products.he_so_diem   1 … 5, mặc định 1 — món cũ tính điểm như trước. Sửa ở Kho › Món & công thức (kho/mon.js kiemMon).
 * Dòng đơn KHÔNG thêm cột: hệ số lúc bán ghi vào pos_order_items.tich_diem (0 = tắt, 1 … 5 = bật × n; NULL = dòng cũ = ×1) — utils/diemThat.js heSoDong.
 * Bảng chưa có → bỏ qua (kho thử chỉ có bảng kho — thu_KHO2a chạy cả thư mục nang_cap).
 */
module.exports.chay = async (tx, { themCot }) => {
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_products'")) {
    await themCot('pos_products', 'he_so_diem INTEGER NOT NULL DEFAULT 1');
  }
};
