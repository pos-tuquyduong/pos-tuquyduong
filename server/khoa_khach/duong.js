/**
 * KHOA-KH-1 — cửa chủ quán khoá / đình chỉ / mở / xoá tài khoản khách, gắn ở /api/pos/khoa-khach (server/index.js).
 * MỌI cửa: authenticate → CHỈ chủ quán (chiChuHoac(CHI_CHU) — cùng vị từ "chỉ chủ quán" của utils/quyenThem.js; quản lý có đủ ★ quyền thêm cũng 403
 * CHI_CHU_QUAN, TRƯỚC khi đọc thân / PIN). Cửa ghi: kiểm thân → PIN chủ quán (utils/pinChuQuan.js) → ghi.
 *   GET  /:id                              → { khach, khoa, den, ly_do, lich_su, truoc_khi_xoa }
 *   POST /:id/khoa { den_ngay?, ly_do, pin } (khoá lại khi đang khoá = đổi hạn / lý do — thêm dòng mới)
 *   POST /:id/mo   { pin, ly_do? }
 *   POST /:id/xoa  { ly_do, pin, xac_nhan: 'XOA' } → ĐÚNG hàm khách tự xoá (utils/xoaTaiKhoan.js), người = chủ quán + lý do.
 */
const express = require('express');
const { authenticate } = require('../middleware/auth');
const { chiChuHoac, CHI_CHU } = require('../utils/quyenThem');
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const { queryOne } = require('../database');
const { getToday, coTaiKhoan } = require('../utils/helpers');
const { loiGhi } = require('../routes/wallets');
const xoaTK = require('../utils/xoaTaiKhoan');
const { truocKhiXoa } = require('../routes/kh');
const { chuanHan, chuanLyDo, LY_DO_TOI_DA } = require('./tinh');
const D = require('./duLieu');

const router = express.Router();

const LOI = {
  KHONG_TIM_THAY_KHACH: [404, 'Không tìm thấy khách'],
  DA_XOA: [409, 'Tài khoản khách đã bị xoá'],
  LY_DO_KHONG_HOP_LE: [400, `Ghi lý do (1–${LY_DO_TOI_DA} ký tự)`],
  HAN_KHONG_HOP_LE: [400, 'Ngày hết hạn không hợp lệ — chọn từ hôm nay trở đi, hoặc bỏ trống để khoá tới khi mở'],
  KHONG_DANG_KHOA: [409, 'Tài khoản này không đang khoá'],
  XAC_NHAN_SAI: [400, 'Gõ đúng chữ XOA để xác nhận xoá tài khoản'],
  TK_GIA_DINH: [409, 'Khách đang dùng chung ví gia đình — gỡ ví mẹ / con ở hồ sơ trước khi xoá'],
  CON_DON_DANG_LAM: [409, 'Khách còn đơn hoặc yêu cầu đang xử lý — đợi xong rồi xoá'],
};
const bao = (res, code) => res.status(LOI[code][0]).json({ error: LOI[code][1], code });
const LY_DO_MO = 'chủ quán mở khoá';

router.use(authenticate, chiChuHoac(CHI_CHU, 'Chỉ chủ quán khoá / mở / xoá tài khoản khách'));

/** Khách theo :id còn tài khoản → hàng pos_customers; không có → 404, đã xoá → 409 (đã trả lời, trả null). */
async function layKhachTheoMa(req, res) {
  const id = Number(req.params.id);
  const kh = Number.isInteger(id) && id > 0 ? await queryOne('SELECT * FROM pos_customers WHERE id = ?', [id]) : null;
  if (!kh) { bao(res, 'KHONG_TIM_THAY_KHACH'); return null; }
  if (!coTaiKhoan(kh.phone)) { bao(res, 'DA_XOA'); return null; }
  return kh;
}

/** PIN chủ quán đúng → true; sai / khoá / chưa đặt → đã trả lỗi của pinChuQuan, false. */
async function pinDung(res, pin) {
  const kq = await kiemPinChuQuan(pin);
  if (!kq.loi) return true;
  const [status, code, error] = kq.loi;
  res.status(status).json({ error, code });
  return false;
}

router.get('/:id', async (req, res) => {
  try {
    const kh = await layKhachTheoMa(req, res);
    if (!kh) return;
    const [khoa, lichSu] = await Promise.all([D.khoaTaiKhoan(kh.id), D.lichSu(kh.id)]);
    res.json({ success: true, khach: { id: kh.id, name: kh.name, phone: kh.phone }, khoa: !!khoa, den: khoa?.den ?? null,
      ly_do: khoa ? lichSu[0]?.ly_do ?? null : null, lich_su: lichSu, truoc_khi_xoa: await truocKhiXoa(kh) });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.post('/:id/khoa', async (req, res) => {
  try {
    const kh = await layKhachTheoMa(req, res);
    if (!kh) return;
    const b = req.body || {};
    const ly = chuanLyDo(b.ly_do);
    if (ly.loi) return bao(res, ly.loi);
    const han = chuanHan(b.den_ngay, getToday());
    if (han.loi) return bao(res, han.loi);
    if (!(await pinDung(res, b.pin))) return;
    const kq = await D.ghiKhoa({ id: kh.id, den: han.den, lyDo: ly.lyDo, nguoi: req.user.username });
    if (kq.loi) return bao(res, kq.loi);
    res.json({ success: true, khoa: true, den: han.den });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.post('/:id/mo', async (req, res) => {
  try {
    const kh = await layKhachTheoMa(req, res);
    if (!kh) return;
    const b = req.body || {};
    const coLyDo = b.ly_do !== undefined && b.ly_do !== null && b.ly_do !== '';
    const ly = coLyDo ? chuanLyDo(b.ly_do) : { lyDo: LY_DO_MO };
    if (ly.loi) return bao(res, ly.loi);
    if (!(await D.khoaTaiKhoan(kh.id))) return bao(res, 'KHONG_DANG_KHOA');   // báo sớm, không tốn lượt PIN — cổng thật là câu ghi của ghiMo
    if (!(await pinDung(res, b.pin))) return;
    if (!(await D.ghiMo({ id: kh.id, lyDo: ly.lyDo, nguoi: req.user.username }))) return bao(res, 'KHONG_DANG_KHOA');
    res.json({ success: true, khoa: false });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.post('/:id/xoa', async (req, res) => {
  try {
    const kh = await layKhachTheoMa(req, res);
    if (!kh) return;
    const b = req.body || {};
    if (b.xac_nhan !== 'XOA') return bao(res, 'XAC_NHAN_SAI');
    const ly = chuanLyDo(b.ly_do);
    if (ly.loi) return bao(res, ly.loi);
    const tt = await xoaTK.tinhTrang(kh);   // đọc trước, không tốn lượt PIN — cổng thật là câu ghi của xoaTaiKhoan
    if (tt.chan) return bao(res, tt.chan);
    if (!(await pinDung(res, b.pin))) return;
    const lyDo = ly.lyDo.split(kh.phone).join('***');   // sổ ghi SAU bước ẩn danh của xoaTaiKhoan — SĐT gõ trong lý do không được ở lại
    const kq = await xoaTK.xoaTaiKhoan(kh, { nguoi: req.user.username, lyDo: `chủ quán xoá tài khoản: ${lyDo}` });
    if (kq.loi) return bao(res, kq.loi);
    // Nhật ký khoá: giao dịch riêng SAU khi xoá (xoaTaiKhoan tự mở / đóng giao dịch của nó). Hỏng → việc xoá vẫn đúng, chỉ thiếu một dòng nhật ký.
    try { await D.ghiXoa({ id: kh.id, lyDo, nguoi: req.user.username }); } catch (e) { console.error('KHOA-KH-1 ghi dòng xoa:', e.message); }
    res.json({ success: true, da_xoa: true });
  } catch (err) {
    loiGhi(res, err);
  }
});

module.exports = router;
