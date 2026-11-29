/**
 * Bước 038 (MATKHAU-1): mật khẩu App của khách.
 * - mat_khau_bam: băm bcrypt (utils/matKhauKhach.js) — NULL = chưa đặt. Không bao giờ trả ra / ghi log / xuất sao lưu.
 * - phien_so: "lượt phiên" — token App mang `pv`; đặt / đổi / xoá mật khẩu tăng số này → mọi token cũ 401 (middleware/khachAuth.js).
 * Lần sai mật khẩu đếm ở bảng sẵn có pos_kh_lan_thu (loai 'mat_khau_sai') — không thêm bảng. Chỉ THÊM cột; chạy lại không đổi gì.
 */
module.exports.chay = async (tx, { themCot }) => {
  await themCot('pos_customers', 'mat_khau_bam TEXT');
  await themCot('pos_customers', 'phien_so INTEGER NOT NULL DEFAULT 0');
};
