/**
 * Bước 046 (XOA-TK-1; viết là 044, đổi 046 khi ghép main ed47b492 — 044 đã là 044_am_thanh, 046 dành sẵn ở 049_sua_nguyen_lieu.js): khách tự xoá tài khoản trên App. Chỉ THÊM; chạy lại không đổi gì.
 * - pos_xoa_tai_khoan — nhật ký xoá: id khách + số đã bỏ, KHÔNG SĐT / tên. Dùng cho Đối soát (utils/doiSoat.js), danh sách "Khách đã xoá" ở quầy
 *   (routes/customers-v2.js) và chạy lại ẩn danh sau khi khôi phục sao lưu cũ (utils/xoaTaiKhoan.js chayLaiAnDanh). Có trong sao lưu, KHÔNG khôi phục
 *   bằng file vào máy đang bán (backup.js BANG_KHONG_KHOI_PHUC — mất nhật ký = SĐT cũ quay lại vĩnh viễn; máy trống: chép cùng sổ tiền, KHOIPHUC-1).
 *   phien_so = số phiên của khách lúc xoá — khôi phục file cũ đặt số lớn hơn, token App cũ không sống lại.
 * - pos_settings `kh_cho_xoa_tai_khoan` = '1' (công tắc mặc định BẬT — hợp đồng "Đã hẹn").
 */
const { getNow } = require('../utils/helpers');

module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_xoa_tai_khoan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    khach_id INTEGER NOT NULL UNIQUE,
    luc TEXT NOT NULL,
    so_du_bo INTEGER NOT NULL DEFAULT 0,
    diem_bo INTEGER NOT NULL DEFAULT 0,
    so_voucher INTEGER NOT NULL DEFAULT 0,
    so_goi INTEGER NOT NULL DEFAULT 0,
    gia_tri_goi INTEGER NOT NULL DEFAULT 0,
    so_the INTEGER NOT NULL DEFAULT 0,
    phien_so INTEGER NOT NULL DEFAULT 0
  )`);
  // Kho chưa có pos_settings (kho thử dựng dở) → bỏ qua: thiếu khoá = BẬT (utils/xoaTaiKhoan.js dangBat); bước không tự tạo bảng cài đặt.
  if (await tx.queryOne("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'pos_settings'")) {
    await tx.run("INSERT OR IGNORE INTO pos_settings (key, value, updated_at) VALUES ('kh_cho_xoa_tai_khoan', '1', ?)", [getNow()]);
  }
};
