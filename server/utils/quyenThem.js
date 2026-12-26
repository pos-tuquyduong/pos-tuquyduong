/**
 * QUYEN-THEM-1 — "quyền thêm" chủ quán trao đích danh cho từng quản lý (người được trao vẫn là `manager`, không thêm cấp).
 * MỘT nguồn danh sách trao được (QUYEN_THEM — màn ★ Quyền thêm vẽ theo đây, chỉ chủ quán đọc) và MỘT vị từ duocLam cho mọi chỗ hôm nay "chỉ chủ quán"
 * thuộc danh sách (ke_hoach.md bảng 2.1). Việc mục 7 của phiếu (PIN chủ quán, trao quyền, "Ai được làm gì", sao lưu, Đơn thử, Kim Cương, nạp / chỉnh ví tay,
 * màn Nhật ký hoạt động — NHAT-KY-1)
 * KHÔNG có mã → không đường nào cho qua ngoài owner.
 * Lưu ở cột pos_users.quyen_them (mã cách nhau dấu phẩy — bước 103); middleware/auth.js đọc dòng người dùng MỖI lần → trao / thu có hiệu lực ngay.
 * PIN duyệt 6 số của quản lý (pos_users.pin_duyet_bam, bcrypt): thay mật khẩu đăng nhập khi duyệt, và thay PIN chủ quán ở việc được trao (Q3).
 */
const bcrypt = require('bcryptjs');
const { queryOne, beginTransaction } = require('../database');
const { getNow } = require('./helpers');
const { kiemPinChuQuan } = require('./pinChuQuan');
const { soMatKhauNhanVien } = require('./gioiHanMatKhau');
const { giuLuot, dangNhapDung } = require('./gioiHanDangNhap');

/** OTP-QUAY-2 (chủ quán 25.12) — MỘT tên cho quyền "Cấp mã App": cổng cửa cấp mã (utils/capMaQuay.js) + người duyệt loại vuot_cap_ma (viec/tinh.js `quyenThem`,
 *  bài thử Q0 so bằng). */
const QT_CAP_MA_APP = 'qt_cap_ma_app';

/** DONVI-1b (chủ quán Q6 26.12) — quyền làm đơn của hộ kinh doanh không đang bán: cổng server/ho/cong.js + người duyệt loại huy_ho_khac (viec/tinh.js). */
const QT_DON_HO_KHAC = 'qt_don_ho_khac';

const QUYEN_THEM = [
  { ma: 'qt_thong_bao', ten: 'Gửi thông báo cho khách (và gửi thử)' },
  { ma: 'qt_may_in', ten: 'Cài đặt máy in, trạm in' },
  { ma: 'qt_giao_viec', ten: 'Cài đặt giao việc (Việc)' },
  { ma: 'qt_khoi_phuc', ten: 'Khôi phục giá trị cài đặt cũ (nhật ký cài đặt)' },
  { ma: 'qt_tai_khoan', ten: 'Tạo / khoá tài khoản nhân viên' },
  { ma: 'qt_hoa_don', ten: 'Hoá đơn, đánh giá Google, nhãn "Mới" trên App' },
  { ma: 'qt_lam_lai', ten: 'Làm lại ly vượt hạn mức không cần duyệt' },
  { ma: 'qt_hoan_tien', ten: 'Hoàn tiền làm thẳng, không cần duyệt', tien: true },
  { ma: 'qt_giam_gia', ten: 'Đợt giảm giá, Giờ vàng', tien: true },
  { ma: 'qt_qua', ten: 'Quà chào mừng, giới thiệu bạn, trần tặng điểm', tien: true },
  { ma: 'qt_goi_nap', ten: 'Gói nạp tiền, gift card (cài + in lại phiếu)', tien: true },
  { ma: 'qt_ban_khong_kiem', ten: 'Cài đặt "bán không kiểm kho", đổi quà, thẻ & ví', tien: true },
  { ma: 'qt_ho_kenh', ten: 'Hộ kinh doanh, kênh bán sàn', tien: true },
  { ma: QT_DON_HO_KHAC, ten: 'Huỷ / hoàn / đền đơn của hộ kinh doanh khác', tien: true },
  { ma: 'qt_xoa_tk_khach', ten: 'Xem khách đã tự xoá + công tắc cho khách tự xoá trên App' },   // KHOA-KH-1 Q6: đổi chữ (mã, quyền giữ) — xoá tài khoản khách là việc CHỈ chủ quán (khoa_khach/duong.js)
  { ma: QT_CAP_MA_APP, ten: 'Cấp mã App cho số đã có tài khoản; duyệt cấp thêm mã khi nhân viên quá giới hạn ngày' },
];
const MA_HOP_LE = new Set(QUYEN_THEM.map((q) => q.ma));
/** Q4: ba quyền thêm mở luôn ô theo vai cửa vào màn của chúng (checkPermission) — ô → mã. */
const MO_O = { manage_users: 'qt_tai_khoan', gui_thong_bao_khach: 'qt_thong_bao', xem_nhat_ky_cai_dat: 'qt_khoi_phuc' };
const MAU_PIN_DUYET = /^\d{6}$/;

/** Mã hợp lệ của MỘT dòng pos_users (thứ tự danh sách); vai khác manager → rỗng (cột ghi tay cho nhân viên không có tác dụng). */
const docQuyenThem = (dong) => (dong?.role !== 'manager' ? []
  : QUYEN_THEM.map((q) => q.ma).filter((ma) => String(dong.quyen_them || '').split(',').includes(ma)));
/** Tên các quyền của chính người dùng — /auth/me + đăng nhập (dòng nhỏ "★ Bạn được trao thêm quyền: …"). */
const tenQuyenThem = (ds) => QUYEN_THEM.filter((q) => ds.includes(q.ma)).map(({ ma, ten }) => ({ ma, ten }));

/** Người dùng (req.user) làm được việc mang mã `ma`: chủ quán luôn; quản lý khi được trao đúng mã. */
const duocLam = (user, ma) => user?.role === 'owner' || (user?.role === 'manager' && MA_HOP_LE.has(ma) && (user.quyen_them || []).includes(ma));
/** duocLam cho MỘT dòng pos_users (role, quyen_them thô) — cùng vị từ, đọc cột như auth đọc cho req.user (OTP-QUAY-2: người duyệt đích danh). */
const duocLamDong = (dong, ma) => duocLam({ role: dong?.role, quyen_them: docQuyenThem(dong) }, ma);

/** Middleware thay `chiChuQuan` của từng file: giữ nguyên mã CHI_CHU_QUAN và lời cũ. */
/** Mã "chỉ chủ quán" (không nằm trong QUYEN_THEM → duocLam chỉ cho owner) — MỘT tên cho cổng, cờ và màn (theCaiDat.js dùng cùng chuỗi). */
const CHI_CHU = 'chi_chu_quan';
const chiChuHoac = (ma, loi) => (req, res, next) => (duocLam(req.user, ma) ? next() : res.status(403).json({ error: loi, code: 'CHI_CHU_QUAN' }));

/** PIN duyệt của quản lý `id`: chưa đặt → 403 CAN_DAT_PIN_DUYET; sai → 400 PIN_DUYET_SAI; đếm sai bằng bộ đếm có sẵn (khoá nv#<id>, cặp riêng 'pin_duyet':
 *  5 lần sai liền / 15 phút → 429, trần chung 20 lần với mật khẩu). Ghi bộ đếm ngoài giao dịch. → loi | null. */
async function kiemPinDuyet(id, pin) {
  const u = await queryOne('SELECT pin_duyet_bam FROM pos_users WHERE id = ?', [id]);
  if (!String(u?.pin_duyet_bam || '').startsWith('$2')) return [403, 'CAN_DAT_PIN_DUYET', 'Bạn chưa có PIN duyệt — đặt PIN 6 số rồi duyệt tiếp'];
  const luot = giuLuot(`nv#${id}`, 'pin_duyet');
  if (luot.chan) return [429, 'QUA_NHIEU_LAN', `Gõ sai quá nhiều lần — thử lại sau ${luot.phut} phút`];
  if (!(await bcrypt.compare(String(pin ?? ''), u.pin_duyet_bam))) return [400, 'PIN_DUYET_SAI', 'PIN duyệt không đúng'];
  dangNhapDung(`nv#${id}`, 'pin_duyet');
  return null;
}

/** Xác nhận người làm việc "chỉ chủ quán + PIN" (Q3): chủ quán → PIN chủ quán; quản lý được trao → PIN duyệt của mình (trường `pin`). → loi | null. */
async function xacNhanPin(user, pin) {
  if (user?.role === 'owner') return (await kiemPinChuQuan(pin)).loi || null;
  return kiemPinDuyet(user?.id, pin);
}

/** Nhật ký RIÊNG pos_quyen_them_nk (chỉ chủ quán đọc — KHÔNG qua Nhật ký Cài đặt, quản lý có ô xem_nhat_ky_cai_dat đọc được nhật ký đó; phiếu luật 2).
 *  quyen = mã quyền thêm (bat 1 trao / 0 thu — kể cả thu ngầm khi đổi vai, xoá tài khoản), hoặc 'pin_duyet' (bat 1 = tự đặt, 0 = chủ quán đặt lại).
 *  Gọi TRONG giao dịch của câu đổi dữ liệu (tx). */
const ghiNkQuyenThem = (tx, u, quyen, bat, ai) => tx.run('INSERT INTO pos_quyen_them_nk (user_id, username, quyen, bat, ai, luc) VALUES (?, ?, ?, ?, ?, ?)',
  [u.id, u.username, quyen, bat ? 1 : 0, ai, getNow()]);

/** Quản lý tự đặt PIN duyệt lần đầu — gõ lại mật khẩu đăng nhập (chung bộ đếm). Đã có → 409 (quên thì nhờ chủ quán đặt lại). → loi | null. */
async function datPinDuyet(user, { mat_khau: matKhau, pin, pin_lai: pinLai } = {}) {
  if (user?.role !== 'manager') return [403, 'CHI_QUAN_LY', 'Chỉ tài khoản quản lý đặt PIN duyệt'];
  const so = await soMatKhauNhanVien(user.id, String(matKhau ?? ''));
  if (so.loi) return so.loi;
  if (!MAU_PIN_DUYET.test(String(pin ?? ''))) return [400, 'PIN_DUYET_KHONG_HOP_LE', 'PIN duyệt phải đúng 6 chữ số'];
  if (String(pin) !== String(pinLai ?? '')) return [400, 'PIN_KHONG_KHOP', 'Hai lần nhập PIN không giống nhau'];
  const bam = await bcrypt.hash(String(pin), 10);   // băm TRƯỚC giao dịch — không giữ khoá trong lúc băm
  const tx = await beginTransaction();
  try {
    const r = await tx.run("UPDATE pos_users SET pin_duyet_bam = ? WHERE id = ? AND role = 'manager' AND pin_duyet_bam IS NULL", [bam, user.id]);
    if (r.changes !== 1) { await tx.rollback(); return [409, 'PIN_DUYET_DA_CO', 'Bạn đã có PIN duyệt — quên thì nhờ chủ quán đặt lại']; }
    await ghiNkQuyenThem(tx, user, 'pin_duyet', true, user.username);
    await tx.commit();
  } catch (e) { await tx.rollback(); throw e; }
  return null;
}

module.exports = { QUYEN_THEM, QT_CAP_MA_APP, QT_DON_HO_KHAC, MO_O, CHI_CHU, docQuyenThem, tenQuyenThem, duocLam, duocLamDong, chiChuHoac, kiemPinDuyet, xacNhanPin, datPinDuyet, ghiNkQuyenThem };
