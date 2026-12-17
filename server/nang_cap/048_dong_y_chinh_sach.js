/**
 * Bước 048 (DONG-Y-1, NĐ 356/2025): sổ khách App đồng ý Chính sách riêng tư — CHỈ THÊM dòng (ghi duy nhất qua utils/dongY.js; không câu sửa / xoá
 * nào trong server/ — cong_cu/thu_DONGY1.js T1b quét). Chỉ id khách, không SĐT / tên. KHÔNG khoá ngoại tới pos_customers: xoá tài khoản GIỮ dòng
 * đồng ý (chủ quán 02.12); khôi phục Excel xoá hết bảng khách rồi chèn lại (utils/khoiPhuc.js thucHien — libsql bật khoá ngoại). Số 048 do phiếu giao (số bước là khoá pos_nang_cap).
 * Sao lưu: có trong BACKUP_TABLES; khôi phục bằng file vào máy đang bán bị chặn (BANG_KHONG_KHOI_PHUC — khuôn pos_ngay_sinh_sua; máy trống: chép cùng
 * sổ tiền, KHOIPHUC-1).
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_kh_dong_y (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    khach_id INTEGER NOT NULL,
    phien_ban INTEGER NOT NULL CHECK (phien_ban BETWEEN 1 AND 9999),
    luc TEXT NOT NULL,
    nguon TEXT NOT NULL CHECK (nguon IN ('dang_ky', 'dang_nhap', 'cua_dong_y'))
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_kh_dong_y_khach ON pos_kh_dong_y(khach_id)');
};
