/**
 * Bước 062 (HO-SO-2): hồ sơ khách đầy đủ. Chỉ THÊM; chạy lại không đổi gì.
 * - pos_customers.gioi_tinh: 'nu' | 'nam' | 'khac' | 'khong_noi' | NULL (utils/hoSoKhach.js). Email dùng cột `email` có sẵn từ bảng gốc.
 * - pos_khach_hoa_don: thông tin xuất hoá đơn, MỘT dòng / SĐT — bảng RIÊNG (không cột ở pos_customers) để không đi ra các đường `SELECT *` khách
 *   khi công tắc tắt. Có `id` để dọn dữ liệu thử xoá theo id như mọi bảng (utils/donThu.js).
 * - Cài đặt hoa_don_hien = '0' (TẮT — chủ quán 03.12: quán không thuộc diện phải xuất hoá đơn); INSERT OR IGNORE không đè giá trị chủ quán đã bật.
 * Chưa có bảng pos_customers / pos_settings (kho thử chỉ có bảng kho) → bỏ phần đó (khuôn 038). Không có dòng cài đặt = tắt (hoaDonBat).
 */
const { getNow } = require('../utils/helpers');

module.exports.chay = async (tx, { themCot }) => {
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_customers'")) {
    await themCot('pos_customers', 'gioi_tinh TEXT');
  }
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_khach_hoa_don (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    ten_don_vi TEXT NOT NULL,
    ma_so_thue TEXT NOT NULL,
    dia_chi TEXT NOT NULL,
    email_nhan TEXT,
    sua_luc TEXT NOT NULL,
    sua_boi TEXT
  )`);
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_settings'")) {
    await tx.run("INSERT OR IGNORE INTO pos_settings (key, value, updated_at) VALUES ('hoa_don_hien', '0', ?)", [getNow()]);
  }
};
