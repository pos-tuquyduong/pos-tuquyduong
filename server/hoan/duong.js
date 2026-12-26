/**
 * HOAN-TIEN-2 — đường /api/pos/hoan (mount ở server/index.js). Mọi nhân viên quầy đã đăng nhập. Luật ở duLieu.js; đường chỉ nhận, kiểm thân, gọi hàm.
 *   GET  /don/:id      số còn hoàn được, cách chọn được (vào tài khoản chỉ khách có tài khoản), người duyệt chọn được, các khoản đã hoàn
 *   POST /             { order_id, so_tien, cach, tai_khoan?, ly_do, ma_gui, nguoi_duyet } → yêu cầu chờ người được chọn duyệt (Việc › Cần duyệt)
 *                      chủ quán + `pin` → làm thẳng. `ma_gui` BẮT BUỘC: gửi lại cùng mã trả kết quả lần đầu, tra TRƯỚC mọi phép kiểm (CHONG-TRUNG-1)
 *   POST /:id/in       phiếu chi khoản tiền mặt (lần 2 trở đi "IN LẠI · LẦN n")
 *   POST /:id/anh      ảnh biên lai khoản chuyển khoản (thân = byte ảnh, một lần; người duyệt khoản / quản lý / chủ quán) · GET /:id/anh xem ảnh (cùng người được gắn — C5)
 * Duyệt / từ chối đi đường chung của mục Việc (/api/pos/viec/yeu-cau/:id/duyet — loại 'hoan_tien').
 */
const express = require('express');
const csdl = require('../database');
const { authenticate, checkRole } = require('../middleware/auth');
const { loiGhi, trongGiaoDich } = require('../routes/wallets');
const { getNow } = require('../utils/helpers');
const { xacNhanNguoiDuyet } = require('../utils/xacNhanDuyet');
const congHo = require('../ho/cong');   // DONVI-1b
const { duocLam, QT_DON_HO_KHAC } = require('../utils/quyenThem');   // QUYEN-THEM-1: quản lý được trao "Hoàn tiền làm thẳng"
const { motLan, daGhi, MAU_MA_GUI } = require('../utils/chongTrung');
const { GIOI_HAN_ANH, loaiAnh } = require('../utils/anhMon');
const tinh = require('./tinh');
const duLieu = require('./duLieu');

const router = express.Router();
const NHAN_VIEN = checkRole('owner', 'manager', 'staff');
router.use(authenticate, NHAN_VIEN, (req, res, next) => {
  const hong = csdl.layNangCapHong();
  if (hong) return res.status(503).json({ error: `Nâng cấp dữ liệu hỏng (${hong}) — báo người làm kỹ thuật`, code: 'NANG_CAP_HONG' });
  return next();
});

const traLoi = (res, l) => res.status(l[0]).json({ error: l[2], code: l[1] });
const soId = (v) => (/^\d+$/.test(String(v ?? '')) && Number(v) > 0 ? Number(v) : 0);
const ghi = async (res, lam) => {
  try {
    const kq = await trongGiaoDich(async (tx) => { const r = await lam(tx); return r.loi ? { ...r, huy: true } : r; });
    return kq.loi ? traLoi(res, kq.loi) : res.json({ success: true, ...kq });
  } catch (e) { return loiGhi(res, e); }
};

router.get('/don/:id', async (req, res) => {
  try {
    const r = await duLieu.docDon(csdl, soId(req.params.id), req.user);
    return r.loi ? traLoi(res, r.loi) : res.json({ success: true, ...r });
  } catch (e) { return loiGhi(res, e); }
});

router.post('/', async (req, res) => {
  const b = req.body || {};
  if (!(typeof b.ma_gui === 'string' && MAU_MA_GUI.test(b.ma_gui))) return traLoi(res, [400, 'MA_GUI_SAI', 'Thiếu mã lượt bấm — tải lại trang rồi bấm lại']);
  const orderId = soId(b.order_id);
  if (!orderId) return traLoi(res, [400, 'DON_KHONG_HOP_LE', 'Chọn đơn để hoàn']);
  const k = tinh.kiemThan(b);
  if (k.loi) return traLoi(res, k.loi);
  let hoKhac;   // DONVI-1b: đơn của hộ khác mà không có quyền đó → không làm thẳng, gửi xin người có quyền
  try { hoKhac = await congHo.hoKhac(csdl, await csdl.queryOne('SELECT ho_id FROM pos_orders WHERE id = ?', [orderId])); } catch (e) { return loiGhi(res, e); }
  const lamHo = !hoKhac || duocLam(req.user, QT_DON_HO_KHAC);
  if (!lamHo && !b.nguoi_duyet) {
    const c = congHo.loiHoKhac(hoKhac, false, req.user);
    return res.status(c.status).json(c.body);
  }
  const lamThang = lamHo && duocLam(req.user, 'qt_hoan_tien');   // chủ quán (PIN chủ quán) hoặc quản lý được trao (PIN duyệt) — thu lại thì lần gọi sau thành yêu cầu chờ duyệt
  const nguoiDuyet = typeof b.nguoi_duyet === 'string' && b.nguoi_duyet ? b.nguoi_duyet : null;
  // thân băm (không PIN): gửi lại cùng mã + cùng thân → kết quả lần đầu; khác thân → 409 KHOA_GUI_DA_DUNG
  const theo = { ma: b.ma_gui, duong: 'hoan', nguoi: req.user.username,
    than: { order_id: orderId, so_tien: k.soTien, cach: k.cach, tai_khoan: k.taiKhoan, ly_do: k.lyDo, nguoi_duyet: lamThang ? null : nguoiDuyet } };
  try {
    if (lamThang) {   // làm thẳng: tra mã TRƯỚC PIN (lần đầu đã ghi thì không tốn lượt gõ), rồi PIN (đếm sai ngoài giao dịch)
      const daLam = await daGhi(csdl, theo);
      if (daLam) return res.status(daLam.status).json(daLam.body);
      const sai = await xacNhanNguoiDuyet(req.user, b);
      if (sai) return traLoi(res, sai);
    }
    const kq = await motLan(theo, async (tx) => {
      const r = await duLieu.xin(tx, { orderId, k, nguoiDuyet, user: req.user, luc: getNow(), lamThang });
      if (r.loi) return { huy: true, status: r.loi[0], body: { error: r.loi[2], code: r.loi[1] } };
      return { status: 200, body: { success: true, yeu_cau: r.yeu_cau, ...(r.hoan ? { hoan: r.hoan } : {}) } };
    });
    return res.status(kq.status).json(kq.body);
  } catch (e) { return loiGhi(res, e); }
});

router.post('/:id/in', (req, res) => ghi(res, (tx) => duLieu.inPhieuChi(tx, soId(req.params.id), req.user.username, getNow())));

const nhanAnh = (req, res, next) => express.raw({ type: 'image/*', limit: GIOI_HAN_ANH })(req, res, (e) => {
  if (!e) return next();
  return traLoi(res, e.type === 'entity.too.large' ? [413, 'ANH_QUA_LON', `Ảnh quá lớn (tối đa ${GIOI_HAN_ANH / 1024} KB) — chọn ảnh khác`]
    : [400, 'ANH_KHONG_HOP_LE', 'Không đọc được ảnh']);
});
router.post('/:id/anh', nhanAnh, (req, res) => {
  const kieu = Buffer.isBuffer(req.body) ? loaiAnh(req.body) : null;   // kiểu THẬT theo byte đầu, bỏ qua Content-Type khai
  if (!kieu) return traLoi(res, [400, 'ANH_KHONG_HOP_LE', 'Ảnh phải là JPEG, PNG hoặc WebP thật']);
  return ghi(res, (tx) => duLieu.ganAnh(tx, soId(req.params.id), { kieu, buf: req.body }, req.user, getNow()));
});
router.get('/:id/anh', async (req, res) => {
  try {
    const r = await duLieu.docAnh(csdl, soId(req.params.id), req.user);
    return r.loi ? traLoi(res, r.loi) : res.json({ success: true, ...r });
  } catch (e) { return loiGhi(res, e); }
});

module.exports = router;
