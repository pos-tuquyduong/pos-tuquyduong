/**
 * KH-API-1 (F) — xác thực KHÁCH của App KH, tách hẳn token nhân viên (middleware/auth.js không đổi).
 * - Token khách ký bằng KH_JWT_SECRET, mang { loai: 'kh', id, pv, xm? } (MATKHAU-1: pv phải bằng phien_so của khách). Token nhân viên ký bằng JWT_SECRET → verify ở đây hỏng → 401;
 *   ngược lại token khách tới /api/pos/* cũng hỏng ở authenticate → 401.
 * - Thiếu KH_JWT_SECRET, hoặc trùng JWT_SECRET → coi như CHƯA cấu hình: 503 (đóng, không mở).
 * - Khách lấy từ hàng pos_customers theo id trong token — SĐT KHÔNG BAO GIỜ lấy từ tham số / thân yêu cầu.
 */
const jwt = require('jsonwebtoken');
const { queryOne } = require('../database');
const { khoaTaiKhoan, traKhoaApp } = require('../khoa_khach/duLieu');   // KHOA-KH-1

const HAN_TOKEN = '90d';   // MATKHAU-1 (chủ quán 11.11): giữ đăng nhập 90 ngày. Token 30 ngày cấp trước vẫn chạy tới hạn của nó.

/** Khoá ký token khách, hoặc null nếu chưa cấu hình đúng. Đọc lúc gọi. */
function khoaKhach() {
  const k = process.env.KH_JWT_SECRET;
  return k && k !== process.env.JWT_SECRET ? k : null;
}

function canCauHinhKhach(req, res, next) {
  if (!khoaKhach()) return res.status(503).json({ error: 'App khách chưa được cấu hình', code: 'KH_CHUA_CAU_HINH' });
  next();
}

/** MATKHAU-1: `pv` = phien_so của khách lúc ký (đổi / xoá mật khẩu tăng số này → token cũ 401); `xm` = giờ VN lúc vừa xác minh mã — CHỈ
 *  cửa xac-minh truyền (quên mật khẩu / quên PIN trong XAC_MINH_PHUT phút, utils/matKhauKhach.js vuaXacMinh). */
function kyTokenKhach(id, { pv = 0, xm } = {}) {
  return jwt.sign({ loai: 'kh', id, pv: Number(pv) || 0, ...(xm ? { xm } : {}) }, khoaKhach(), { expiresIn: HAN_TOKEN });
}
const phienSo = (kh) => Number(kh?.phien_so ?? 0) || 0;   // cột của bước 038 — bước chưa chạy thì coi như 0

async function xacThucKhach(req, res, next) {
  const tuChoi = () => res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ — đăng nhập lại', code: 'KH_TOKEN_SAI' });
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return tuChoi();
  let tt;
  try { tt = jwt.verify(h.slice(7), khoaKhach()); } catch { return tuChoi(); }
  if (!tt || tt.loai !== 'kh') return tuChoi();
  try {
    // SELECT * (KH-API-3): không nêu tên cột của bước nâng cấp (xung_ho) — bước đó chưa chạy thì chỉ thiếu trường, không 500 mọi cửa.
    // Ra ngoài chỉ qua danh sách trắng hoSo (routes/kh/index.js).
    const khach = await queryOne('SELECT * FROM pos_customers WHERE id = ?', [tt.id]);
    if (!khach) return tuChoi();
    // KHOA-KH-1: khách đang bị chủ quán khoá → 403 TK_BI_KHOA ở MỌI cửa có token (TRƯỚC so pv — lúc khoá phien_so đã tăng, so pv trước thì App chỉ thấy 401).
    const khoa = await khoaTaiKhoan(khach.id);
    if (khoa) return traKhoaApp(res, khoa);
    if ((Number(tt.pv) || 0) !== phienSo(khach)) return tuChoi();   // MATKHAU-1: phiên cũ (trước khi đổi / xoá mật khẩu). Token cũ không pv = 0.
    req.khach = khach;
    req.tokenKhach = tt;
    next();
  } catch (err) {
    console.error('xacThucKhach:', err.message);
    res.status(500).json({ error: 'Lỗi máy chủ, thử lại sau', code: 'LOI_MAY_CHU' });
  }
}

/** KH-API-3 — token KHÔNG bắt buộc: không gửi tiêu đề Authorization → req.khach = null; CÓ gửi → kiểm y như xacThucKhach (sai → 401). */
function tuyChonKhach(req, res, next) {
  if (req.headers.authorization === undefined) { req.khach = null; return next(); }
  return xacThucKhach(req, res, next);
}

/** Giờ hết hạn của token khách, giờ VN dạng YYYY-MM-DDTHH:mm:ss — cùng cách định dạng với getNow (utils/helpers.js). */
function hanTokenKhach(token) {
  return new Date(jwt.decode(token).exp * 1000).toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).replace(' ', 'T');
}

module.exports = { khoaKhach, canCauHinhKhach, kyTokenKhach, phienSo, xacThucKhach, tuyChonKhach, hanTokenKhach };
