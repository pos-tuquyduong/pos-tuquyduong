/**
 * GIAM-DOT-1 — cửa Cài đặt › Đợt giảm giá, gắn dưới /api/pos/flash/dot (routes/flash.js). Kiểm / lưu ở utils/dotGiam.js.
 * Quyền = cửa Giờ vàng (settings.js PUT /): manage_settings + vai trò chủ quán / quản lý. Không có cửa xoá — chỉ tắt (chủ quán Q6).
 * DIEM-HESO-3 (chủ quán 20.12): đợt NHÂN ĐIỂM chỉ chủ quán tạo / sửa / tắt; kiểu đợt cố định lúc tạo (DOT_DOI_KIEU).
 */
const express = require('express');
const { query, queryOne } = require('../database');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const dotGiam = require('../utils/dotGiam');
const { duocLam } = require('../utils/quyenThem');

const router = express.Router();
const chiQuanLy = (req, res, next) => (['owner', 'manager'].includes(req.user.role) ? next()
  : res.status(403).json({ error: 'Chỉ chủ quán / quản lý sửa đợt giảm giá', code: 'KHONG_CO_QUYEN' }));
const cong = [authenticate, checkPermission('manage_settings'), chiQuanLy];
const CAM_DIEM = { error: 'Chỉ chủ quán tạo / sửa / tắt đợt nhân điểm', code: 'KHONG_CO_QUYEN' };
const chuQuan = (req) => duocLam(req.user, 'qt_giam_gia');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao "Đợt giảm giá, Giờ vàng" (đợt nhân điểm)

// Danh sách đợt (mới trước) + món đang bán để chọn.
router.get('/', ...cong, async (req, res) => {
  try {
    const data = await dotGiam.dsDot();
    const mon_ban = (await query(`SELECT id, name, price, category, la_topping FROM pos_products WHERE is_active = 1 AND price > 0 ORDER BY category, name`))
      .map((p) => ({ product_id: Number(p.id), ten: p.name, gia: Number(p.price), nhom: p.category || '', la_topping: Number(p.la_topping) === 1 }));
    res.json({ success: true, data, mon_ban });
  } catch (err) { loiMayChu(res, err, 'đọc đợt giảm giá'); }
});

async function luu(req, res, id) {
  try {
    const kq = await dotGiam.kiemDot(req.body);
    if (kq.loi) return res.status(kq.loi.status).json(kq.loi.body);
    const l = await dotGiam.luuDot(kq.dot, id, req.user.username);
    if (l.loi) return res.status(l.loi.status).json(l.loi.body);
    res.json({ success: true, dot: await dotGiam.docDot(l.id), canh_bao: await dotGiam.canhBaoTrung(kq.dot, l.id) });
  } catch (err) { loiMayChu(res, err, 'lưu đợt giảm giá'); }
}
router.post('/', ...cong, (req, res) => (dotGiam.laDotDiem(req.body) && !chuQuan(req) ? res.status(403).json(CAM_DIEM) : luu(req, res, null)));
router.put('/:id', ...cong, async (req, res) => {
  const id = Number(req.params.id);
  const khongCo = { error: 'Không tìm thấy đợt giảm giá này', code: 'DOT_KHONG_CO' };
  if (!/^[1-9]\d{0,9}$/.test(req.params.id)) return res.status(404).json(khongCo);
  try {
    // DIEM-HESO-3: đọc kiểu đợt ĐANG CÓ trước — quản lý không chạm được đợt nhân điểm dù gửi thân kiểu giảm (403 trước mọi kiểm khác)
    const cu = await queryOne('SELECT he_so_diem FROM pos_dot_giam WHERE id = ?', [id]);
    if (!cu) return res.status(404).json(khongCo);
    const cuDiem = cu.he_so_diem != null, moiDiem = dotGiam.laDotDiem(req.body);
    if ((cuDiem || moiDiem) && !chuQuan(req)) return res.status(403).json(CAM_DIEM);
    if (cuDiem !== moiDiem) return res.status(400).json({ error: 'Không đổi được kiểu đợt (giảm giá / nhân điểm) — tạo đợt mới', code: 'DOT_DOI_KIEU' });
  } catch (err) { return loiMayChu(res, err, 'lưu đợt giảm giá'); }
  return luu(req, res, id);
});

module.exports = router;
