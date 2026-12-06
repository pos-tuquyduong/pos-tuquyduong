/**
 * BAO-MAT-POS-1 — MỘT chỗ so mật khẩu của nhân viên ĐÃ đăng nhập (đổi mật khẩu PUT /auth/password, đặt PIN chủ quán) + kiểm mật khẩu mới.
 * Đếm lần sai theo TÀI KHOẢN: dùng lại bộ đếm DANG-NHAP-2 (gioiHanDangNhap.js, trong bộ nhớ, giữ lượt TRƯỚC khi so) với khoá riêng `nv#<id>`
 * truyền vào chỗ "IP" (không trùng cặp IP+tên của /login). Hai bộ đếm của file đó cùng chạy, cửa sổ 15 phút tính từ lần thử đầu:
 *   · cặp: 5 lần sai liền → khoá; gõ đúng xoá đếm;  · "IP" `nv#<id>`: gõ đúng chỉ trả lại lượt vừa giữ → TRẦN 20 lần sai / 15 phút dù xen lần đúng.
 * Hai cửa (đổi mật khẩu, đặt PIN chủ quán) dùng CHUNG khoá này → sai ở cửa nào cũng cộng vào cùng bộ đếm.
 * Lỗi trả { loi: [status, code, lời] } (khuôn pinChuQuan.js); đúng trả { phien } = phien_so lúc đọc (người gọi ghi có điều kiện theo số này).
 */
const bcrypt = require('bcryptjs');
const { queryOne } = require('../database');
const { giuLuot, dangNhapDung } = require('./gioiHanDangNhap');

const MAT_KHAU_TOI_THIEU = 6;
const MAT_KHAU_TOI_DA_BYTE = 72;   // bcrypt chỉ đọc 72 byte đầu — dài hơn thì phần sau bị bỏ im lặng
const khoa = (id) => `nv#${id}`;

/** `matKhau` là CHUỖI (người gọi kiểm / ép kiểu: auth.js trả 400 nếu không phải chuỗi, pinChuQuan ép String). */
async function soMatKhauNhanVien(id, matKhau) {
  const luot = giuLuot(khoa(id), '');
  if (luot.chan) return { loi: [429, 'QUA_NHIEU_LAN', `Gõ sai quá nhiều lần — thử lại sau ${luot.phut} phút`] };
  const u = await queryOne('SELECT * FROM pos_users WHERE id = ?', [id]);   // SELECT *: máy chưa chạy bước 045 vẫn đọc được (phien = 0)
  if (!u || !(await bcrypt.compare(matKhau, String(u.password || '')))) return { loi: [400, 'MAT_KHAU_SAI', 'Mật khẩu đăng nhập không đúng'] };
  dangNhapDung(khoa(id), '');
  return { phien: Number(u.phien_so) || 0 };
}

function kiemMatKhauMoi(mk) {
  if (typeof mk !== 'string') return { loi: [400, 'YEU_CAU_KHONG_HOP_LE', 'Mật khẩu mới phải là chữ'] };
  if (mk.length < MAT_KHAU_TOI_THIEU || Buffer.byteLength(mk) > MAT_KHAU_TOI_DA_BYTE) {
    return { loi: [400, 'MAT_KHAU_YEU', `Mật khẩu mới từ ${MAT_KHAU_TOI_THIEU} ký tự, tối đa ${MAT_KHAU_TOI_DA_BYTE} byte (chữ có dấu tính 2–3 byte)`] };
  }
  return {};
}

module.exports = { soMatKhauNhanVien, kiemMatKhauMoi };
