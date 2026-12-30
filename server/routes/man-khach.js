/**
 * MANKHACH-1 — màn khách. Ba cổng, không route nào "tạm mở":
 *   · nhân viên (JWT quầy): /quay/* · /may (xem / thu hồi cần quyền manage_settings)
 *   · màn khách (khoá riêng X-Man-Khach-Khoa, chỉ quầy đã ghép): /trang-thai · /noi-dung · POST /voucher (QUET-2: lật voucher của khách đang chọn)
 *     · POST /pin (MANKHACH-2c: khách gõ PIN — máy chủ chỉ chuyển cho quầy, utils/pinManKhach.js)
 *   · công khai duy nhất: POST /ghep (nhập mã ghép; giới hạn lần sai theo IP)
 * Không ghi tiền / đơn / phiên (QUET-2 chỉ đổi danh sách voucher chọn trong bộ nhớ — giá vẫn do máy chủ tính lúc thu). Quy tắc nằm ở utils/manKhach.js.
 */
const { dangTest, voiThat } = require('../ban_that/nguCanh');
const { phienNay } = require('../ban_that/phien');
const express = require('express');
const { authenticate, checkPermission } = require('../middleware/auth');
const mk = require('../utils/manKhach');
const pinMk = require('../utils/pinManKhach');   // MANKHACH-2c
const nk = require('../utils/nhatKyCaiDat');
const anhThe = require('../utils/anhThe');   // MANKHACH-2a: ảnh danh sách phát — luật MỘT chỗ
const { queryOne, run } = require('../database');
const { loiGhi } = require('./wallets');

const router = express.Router();
const loiRa = (res, { status, error, code, ...them }) => res.status(status).json({ error, code, ...them });
const bao = (fn) => async (req, res) => {
  try {
    const kq = await fn(req, res);
    if (kq?.loi) return loiRa(res, kq.loi);
    return res.json({ success: true, ...kq });
  } catch (err) {
    console.error('Màn khách lỗi:', err.message);
    return res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' });
  }
};

async function canKhoaMan(req, res, next) {
  try {
    const kq = await voiThat(() => mk.xacThucKhoa(req.get('X-Man-Khach-Khoa')));   // khoá máy luôn kiểm ở kho THẬT: thu hồi / ghép giữa lúc test có hiệu lực ngay
    if (kq.loi) return loiRa(res, kq.loi);
    req.manKhach = kq.may;
    // BAN-THAT-1: quầy của màn này đang làm đơn THẬT (nút "Mở đơn thật") → màn khách theo đơn thật
    if (dangTest() && (await voiThat(() => mk.trangThai(kq.may.quay_id))).che_do !== 'ranh') return voiThat(next);
    return next();
  } catch (err) {
    console.error('Màn khách lỗi:', err.message);
    return res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' });
  }
}

// ── Quầy (nhân viên) ──
router.post('/quay/mo', authenticate, bao((req) => mk.moQuay(req.body?.quay_id)));
router.post('/quay/doi-ma', authenticate, bao((req) => mk.doiMa(req.body?.quay_id)));
router.post('/quay/phien', authenticate, bao((req) => mk.baoPhien(req.body?.quay_id, req.body?.phien_id, req.user.username)));
// QUET-2: giỏ + voucher đang chọn (một nguồn theo máy quầy) — báo giỏ · hỏi nhịp · lật chip · bấm thu (khoá màn khách)
router.post('/quay/gio', authenticate, bao((req) => mk.baoGio(req.body?.quay_id, req.body?.than, req.user.username)));
router.post('/quay/thu', authenticate, bao((req) => mk.baoThu(req.body?.quay_id, req.body?.than, req.body?.thu, req.user.username)));   // MANKHACH-2b
router.get('/quay/voucher', authenticate, bao(async (req) => mk.hoiChon(req.query?.quay_id)));
router.post('/quay/voucher-lat', authenticate, bao((req) => mk.latTuQuay(req.body?.quay_id, req.body?.ma)));
router.post('/quay/chot-voucher', authenticate, bao((req) => mk.chotVoucher(req.body?.quay_id, req.body?.chon)));
// MANKHACH-2c: PIN khách gõ trên màn khách — quầy mở lượt / lấy MỘT lần (đúng luot + đúng tài khoản) / đóng. PIN chỉ đi trong THÂN POST (log ghi đường dẫn).
router.post('/quay/pin-mo', authenticate, bao((req) => pinMk.moPin(req.body?.quay_id, { buoc: req.body?.buoc, lai: req.body?.lai }, req.user.username)));
router.post('/quay/pin-lay', authenticate, (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); },
  bao((req) => pinMk.layPin(req.body?.quay_id, req.body?.luot, req.user.username)));
router.post('/quay/pin-dong', authenticate, bao((req) => pinMk.dongPin(req.body?.quay_id, req.body?.luot, req.user.username)));

// ── Chủ quán / quản lý: danh sách máy + thu hồi ──
router.get('/may', authenticate, checkPermission('manage_settings'), bao(async () => ({ may: await mk.danhSachMay() })));
router.post('/may/:id/thu-hoi', authenticate, checkPermission('manage_settings'), bao((req) => mk.thuHoiMay(req.params.id, req.user.username, {
  run: (sql, p) => nk.ghi(req, { cua: 'man_khach_may', man: 'Màn khách', chup: (tx) => nk.chupDong(tx, `SELECT 'may:' || id AS _id, COALESCE(ten, 'Màn khách ' || id) AS _ten,
    CASE WHEN thu_hoi_luc IS NULL THEN 'đang dùng' ELSE 'đã thu hồi' END AS trang_thai FROM pos_man_khach_may WHERE id = ?`, [req.params.id]) }, (tx) => tx.run(sql, p)),
})));

// ── Màn khách ──
router.post('/ghep', bao(async (req) => {
  const kq = await mk.ghep(req.body?.ma, req.body?.ten, req.ip);
  if (kq.loi?.code === 'MA_GHEP_SAI' && phienNay()) kq.loi.error = 'Quầy đang test — kết thúc test rồi ghép màn khách';   // mã hiện lúc test là mã của bản sao
  return kq;
}));
router.get('/trang-thai', canKhoaMan, bao((req) => mk.trangThai(req.manKhach.quay_id)));
router.get('/noi-dung', canKhoaMan, bao(async () => ({ ...(await mk.noiDung()), ...(dangTest() ? { dang_test: true } : {}) })));
router.post('/voucher', canKhoaMan, bao((req) => mk.latTuMan(req.manKhach, req.body?.id)));   // QUET-2: khách chạm thẻ voucher (quầy lấy từ khoá)
router.post('/pin', canKhoaMan, bao((req) => pinMk.ghiPin(req.manKhach, req.body)));   // MANKHACH-2c: khách gửi PIN / huỷ (quầy lấy từ khoá)

// ── MANKHACH-2a: ảnh danh sách phát — PUT / DELETE /muc/:ma/anh (chỉ chủ quán; `moi` = số mới) + GET công khai /muc/anh/:id/:phienBan (chỉ byte ảnh) ──
anhThe.gan(router, 'mk', { db: { queryOne, run }, loiGhi });

module.exports = router;
