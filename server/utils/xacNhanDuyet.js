/**
 * VIEC-DUYET-1 (Q1) · HUY-LIEN-2 B6 · QUYEN-THEM-1 — người duyệt xác nhận lại: chủ quán gõ PIN chủ quán, quản lý gõ PIN DUYỆT 6 số của mình (trường
 * `pin_duyet`; mật khẩu đăng nhập không còn được nhận — chưa đặt PIN → 403 CAN_DAT_PIN_DUYET). Bộ đếm sai có sẵn của từng loại. MỘT chỗ cho nút Duyệt của hộp
 * Cần duyệt + làm thẳng (server/viec/duong.js), hoàn tiền làm thẳng (hoan/duong.js), "Huỷ — đã hoàn tiền ngoài máy" ở quầy (utils/giaoHang.js) và duyệt
 * phiếu kho chờ (kho/duong.js pinDuyet — QUYEN-THEM-2 lượt 3).
 * Ghi bộ đếm NGOÀI giao dịch — gọi TRƯỚC beginTransaction. → [status, code, lời] | null.
 */
const { kiemPinChuQuan } = require('./pinChuQuan');
const { kiemPinDuyet } = require('./quyenThem');

async function xacNhanNguoiDuyet(user, body) {
  if (user?.role === 'owner') return (await kiemPinChuQuan(body?.pin)).loi || null;
  return kiemPinDuyet(user?.id, body?.pin_duyet);
}

module.exports = { xacNhanNguoiDuyet };
