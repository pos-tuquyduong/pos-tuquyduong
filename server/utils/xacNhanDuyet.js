/**
 * VIEC-DUYET-1 (Q1) · HUY-LIEN-2 B6 — người duyệt xác nhận lại: chủ quán gõ PIN chủ quán, quản lý gõ lại mật khẩu đăng nhập (bộ đếm sai có sẵn của từng
 * loại). MỘT chỗ cho nút Duyệt của hộp Cần duyệt (server/viec/duong.js) và "Huỷ — đã hoàn tiền ngoài máy" ở quầy (utils/giaoHang.js kiemHoanNgoaiMay).
 * Ghi bộ đếm NGOÀI giao dịch — gọi TRƯỚC beginTransaction. → [status, code, lời] | null.
 */
const { kiemPinChuQuan } = require('./pinChuQuan');
const { soMatKhauNhanVien } = require('./gioiHanMatKhau');

async function xacNhanNguoiDuyet(user, body) {
  if (user?.role === 'owner') return (await kiemPinChuQuan(body?.pin)).loi || null;
  return (await soMatKhauNhanVien(user?.id, String(body?.mat_khau ?? ''))).loi || null;
}

module.exports = { xacNhanNguoiDuyet };
