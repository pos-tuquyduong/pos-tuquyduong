/**
 * Bước 108 (NHAT-KY-1): sổ chỉ-thêm cho việc CHƯA có sổ riêng — sửa thông tin khách ở quầy (TÊN ô đã đổi, không giá trị — chủ quán Q2) và đăng nhập
 * nhân viên đúng mật khẩu (Q1). Ghi qua MỘT hàm server/nhat_ky/duLieu.js `ghi` trong giao dịch của thao tác; chỉ chủ quán đọc (màn Nhật ký hoạt động).
 * Giữ mãi (Q3). Sao lưu được, KHÔNG khôi phục từ file (Q6 — backup.js). Khách tự xoá tài khoản → khach_sdt ẩn danh (xoaTaiKhoan.js BANG_AN_DANH).
 * Số 108 là số tạm (nhánh song song có thể dùng 104–107) — chat đổi khi gộp nếu trùng. Chạy lại không đổi gì.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_nhat_ky_hoat_dong (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    luc TEXT NOT NULL,
    ai TEXT,
    vai_tro TEXT,
    loai TEXT NOT NULL,
    khach_sdt TEXT,
    chi_tiet TEXT
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS ix_nhat_ky_hoat_dong_luc ON pos_nhat_ky_hoat_dong (luc)');
  await tx.run('CREATE INDEX IF NOT EXISTS ix_nhat_ky_hoat_dong_loai ON pos_nhat_ky_hoat_dong (loai, luc)');
};
