/**
 * VIEC-DUYET-1 — mục "Việc" (/api/pos/viec): hộp Cần duyệt (xin in lại gift card từ xa · phiếu kho chờ duyệt), Cài đặt việc, sổ in, tóm tắt theo nhịp.
 * Route chỉ nhận yêu cầu, kiểm quyền / PIN, gọi duLieu.js. Mọi route đã đăng nhập; quyền DUYỆT kiểm theo cài đặt của loại MỖI lần (trong duLieu.kiemDuyet).
 *   POST /yeu-cau                 mọi nhân viên — xin in / in lại gift card { gift_id, ly_do_ma, ly_do }
 *                                 CAN-DUYET-2: { loai: chinh_vi | kim_cuong | huy_gift, …dữ liệu như route cũ } — người không làm thẳng được xin duyệt;
 *                                 quản lý khi loại cài "Quản lý hoặc chủ quán" gửi kèm `mat_khau` → làm thẳng (ghi dòng đã duyệt + việc, một giao dịch;
 *                                 `ma_gui` BẮT BUỘC — gửi lại cùng mã trả kết quả lần đầu, tra trước mọi phép kiểm — CHONG-TRUNG-1)
 *   GET  /hop                     chủ / quản lý — yêu cầu chờ · phiếu kho chờ · đã xử lý hôm nay
 *   POST /yeu-cau/:id/duyet       chủ quán + `pin` (PIN chủ quán) · quản lý + `mat_khau` (mật khẩu đăng nhập — chủ quán chốt Q1) → việc của loại
 *                                 (in gift: lệnh trạm in · ví / hạng / huỷ gift: hàm ghi của route cũ)
 *   POST /yeu-cau/:id/tu-choi     chủ / quản lý được duyệt loại đó, `ly_do` bắt buộc
 *   GET  /tom-tat                 mọi nhân viên — nhịp hỏi của máy (số, id để kêu, tiếng, im lặng, ℹ để biết)
 *   GET  /cai-dat · PUT /cai-dat  đọc: chủ / quản lý · sửa: CHỈ chủ quán + PIN
 *   GET  /so-in                   chủ / quản lý — sổ in theo thẻ (?gift_id) · khách (?phone) · kỳ (?tu&den)
 */
const express = require('express');
const csdl = require('../database');
const { authenticate, checkRole } = require('../middleware/auth');
const { loiGhi, trongGiaoDich } = require('../routes/wallets');
const { getNow, normalizePhone } = require('../utils/helpers');
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const { soMatKhauNhanVien } = require('../utils/gioiHanMatKhau');
const { motLan, daGhi, MAU_MA_GUI } = require('../utils/chongTrung');
const gioHoatDong = require('../utils/gioHoatDong');
const tinh = require('./tinh');
const duLieu = require('./duLieu');

const router = express.Router();
const QUAN_LY = checkRole('owner', 'manager');

router.use(authenticate, (req, res, next) => {
  const hong = csdl.layNangCapHong();
  if (hong) return res.status(503).json({ error: `Nâng cấp dữ liệu hỏng (${hong}) — báo người làm kỹ thuật`, code: 'NANG_CAP_HONG' });
  return next();
});

const traLoi = (res, l) => res.status(l[0]).json({ error: l[2], code: l[1] });
const ngay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
const idCua = (req) => (Number.isInteger(Number(req.params.id)) && Number(req.params.id) > 0 ? Number(req.params.id) : 0);
const ai = (req, luc) => ({ id: idCua(req), nguoi: req.user.username, vaiTro: req.user.role, luc });
/** Đọc (không ghi) → JSON; lỗi → loiGhi (mất kết nối kho → 503, còn lại 500 không lộ lỗi nội bộ). */
const doc = (lay) => async (req, res) => { try { res.json({ success: true, ...(await lay(req, getNow())) }); } catch (e) { loiGhi(res, e); } };
/** Ghi một giao dịch: kết quả { loi } → rollback + trả lỗi. */
const ghi = async (res, lam) => {
  try {
    const kq = await trongGiaoDich(async (tx) => { const r = await lam(tx); return r.loi ? { ...r, huy: true } : r; });
    if (kq.loi) return traLoi(res, kq.loi);
    return res.json({ success: true, ...kq });
  } catch (e) { return loiGhi(res, e); }
};
/** Người duyệt xác nhận lại: chủ quán PIN chủ quán; quản lý mật khẩu đăng nhập (bộ đếm sai có sẵn của từng loại). → lỗi | null. */
async function xacNhan(req) {
  if (req.user.role === 'owner') return (await kiemPinChuQuan(req.body?.pin)).loi || null;
  return (await soMatKhauNhanVien(req.user.id, String(req.body?.mat_khau ?? ''))).loi || null;
}

router.post('/yeu-cau', async (req, res) => {
  const loai = req.body?.loai ?? 'in_gift';
  if (loai !== 'in_gift') {
    if (!tinh.LOAI_LAM.includes(loai)) return traLoi(res, [400, 'YEU_CAU_KHONG_HOP_LE', 'Loại yêu cầu không có']);
    const tuLam = req.body?.mat_khau !== undefined;
    if (tuLam) {   // quản lý làm thẳng — ghi tiền / thẻ NGAY nên BẮT BUỘC mã lượt bấm (quầy gửi qua api.ghiTien); thân băm không mật khẩu
      const { mat_khau: _mk, ma_gui: maGui, ...than } = req.body;
      if (!(typeof maGui === 'string' && MAU_MA_GUI.test(maGui))) return traLoi(res, [400, 'KHOA_GUI_SAI', 'Thiếu mã lượt bấm — tải lại trang rồi bấm lại']);
      const theo = { ma: maGui, duong: 'viec/yeu-cau', nguoi: req.user.username, than };
      try {
        // gửi lại sau khi đã ghi (mất mạng): trả kết quả lần đầu TRƯỚC mọi phép kiểm theo trạng thái — số dư / thẻ / cài đặt có thể đã đổi vì chính lần đầu
        const daLam = await daGhi(csdl, theo);
        if (daLam) return res.status(daLam.status).json(daLam.body);
        if (tinh.cachLam(req.user.role, (await duLieu.docCaiDat(csdl))[loai]) !== 'mat_khau') {   // quyền trước mật khẩu: không tốn lượt gõ
          return traLoi(res, [403, 'KHONG_CO_QUYEN', 'Bạn không làm thẳng được việc này — bấm "Gửi chủ quán duyệt"']);
        }
        const saiThan = duLieu.kiemThan(loai, req.body);   // thân sai (không đọc CSDL) báo trước mật khẩu — không tốn lượt gõ
        if (saiThan) return traLoi(res, saiThan);
        const saiMk = await xacNhan(req);
        if (saiMk) return traLoi(res, saiMk);
        const kq = await motLan(theo, async (tx) => {   // dữ liệu + trạng thái kiểm TRONG giao dịch (xinViec); lỗi → rollback, không lưu mã
          const r = await duLieu.xinViec(tx, { loai, b: req.body, nguoi: req.user.username, vaiTro: req.user.role, luc: getNow(), tuLam });
          if (r.loi) return { huy: true, status: r.loi[0], body: { error: r.loi[2], code: r.loi[1] } };
          // kết quả này được lưu vào pos_chong_trung (và bản sao lưu) → chỉ mã + trạng thái, KHÔNG SĐT / tên / số dư của khách
          return { status: 200, body: { success: true, yeu_cau: { id: r.yeu_cau.id, loai, trang_thai: r.yeu_cau.trang_thai } } };
        });
        return res.status(kq.status).json(kq.body);
      } catch (e) { return loiGhi(res, e); }
    }
    return ghi(res, (tx) => duLieu.xinViec(tx, { loai, b: req.body, nguoi: req.user.username, vaiTro: req.user.role, luc: getNow(), tuLam }));
  }
  const theId = Number(req.body?.gift_id);
  if (!Number.isInteger(theId) || theId <= 0) return traLoi(res, [400, 'YEU_CAU_KHONG_HOP_LE', 'Chọn thẻ gift card để xin in']);
  return ghi(res, (tx) => duLieu.xinIn(tx, { theId, lyDoMa: req.body?.ly_do_ma, lyDo: req.body?.ly_do, nguoi: req.user.username, luc: getNow() }));
});

router.get('/hop', QUAN_LY, doc((req, luc) => duLieu.hop(csdl, { nguoi: req.user.username, vaiTro: req.user.role, luc })));

router.post('/yeu-cau/:id/duyet', QUAN_LY, async (req, res) => {
  try {
    const truoc = await duLieu.kiemDuyet(csdl, ai(req, getNow()));   // sai quyền / đã xử lý: báo ngay, không tốn lượt PIN
    if (truoc.loi) return traLoi(res, truoc.loi);
    const sai = await xacNhan(req);
    if (sai) return traLoi(res, sai);
  } catch (e) { return loiGhi(res, e); }
  return ghi(res, (tx) => duLieu.duyet(tx, ai(req, getNow())));
});

router.post('/yeu-cau/:id/tu-choi', QUAN_LY, (req, res) => {
  const lyDo = typeof req.body?.ly_do === 'string' ? req.body.ly_do.trim() : '';
  if (!lyDo || lyDo.length > tinh.LY_DO_TOI_DA) return traLoi(res, [400, 'CAN_LY_DO', `Ghi lý do từ chối (tối đa ${tinh.LY_DO_TOI_DA} ký tự)`]);
  return ghi(res, (tx) => duLieu.tuChoi(tx, ai(req, getNow()), lyDo));
});

router.get('/tom-tat', doc(async (req, luc) => {
  const gio = await csdl.query("SELECT key, value FROM pos_settings WHERE key LIKE 'gio_hd_%'");
  const dangMo = gioHoatDong.dangMo(luc, gioHoatDong.docCaiDat(Object.fromEntries(gio.map((r) => [r.key, r.value])))).dang_mo;
  return duLieu.tomTat(csdl, { nguoi: req.user.username, vaiTro: req.user.role, luc, dangMo });
}));

router.get('/cai-dat', QUAN_LY, doc(async () => ({ cai_dat: await duLieu.docCaiDat(csdl), loai: tinh.LOAI, gioi_han: tinh.HET_HAN_PHUT })));

router.put('/cai-dat', checkRole('owner'), async (req, res) => {
  const k = tinh.kiemCaiDat(req.body?.cai_dat);
  if (k.loi) return traLoi(res, [400, 'CAI_DAT_KHONG_HOP_LE', k.loi]);
  try {
    const pin = await kiemPinChuQuan(req.body?.pin);
    if (pin.loi) return traLoi(res, pin.loi);
  } catch (e) { return loiGhi(res, e); }
  return ghi(res, async (tx) => { await duLieu.luuCaiDat(tx, k.thay, req.user.username, getNow()); return { cai_dat: await duLieu.docCaiDat(tx) }; });
});

router.get('/so-in', QUAN_LY, async (req, res) => {
  const q = req.query || {};
  const theId = Number(q.gift_id), sdt = q.phone === undefined ? null : normalizePhone(q.phone);
  const loc = Number.isInteger(theId) && theId > 0 ? { theId } : sdt ? { sdt } : ngay(q.tu) && ngay(q.den) && q.tu <= q.den ? { tu: q.tu, den: q.den } : null;
  if (!loc) return traLoi(res, [400, 'YEU_CAU_KHONG_HOP_LE', 'Chọn thẻ, khách hoặc kỳ (từ ngày – đến ngày)']);
  return doc(async (r, luc) => ({ data: await duLieu.soIn(csdl, { ...loc, luc }) }))(req, res);
});

module.exports = router;
