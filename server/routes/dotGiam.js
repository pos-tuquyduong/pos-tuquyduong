/**
 * GIAM-DOT-1 — cửa Cài đặt › Đợt giảm giá, gắn dưới /api/pos/flash/dot (routes/flash.js). Kiểm / lưu ở utils/dotGiam.js.
 * Quyền = cửa Giờ vàng (settings.js PUT /): manage_settings + vai trò chủ quán / quản lý. Không có cửa xoá — chỉ tắt (chủ quán Q6).
 */
const express = require('express');
const { query } = require('../database');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const dotGiam = require('../utils/dotGiam');

const router = express.Router();
const chiQuanLy = (req, res, next) => (['owner', 'manager'].includes(req.user.role) ? next()
  : res.status(403).json({ error: 'Chỉ chủ quán / quản lý sửa đợt giảm giá', code: 'KHONG_CO_QUYEN' }));
const cong = [authenticate, checkPermission('manage_settings'), chiQuanLy];

// Danh sách đợt (mới trước) + món đang bán để chọn.
router.get('/', ...cong, async (req, res) => {
  try {
    const ids = await query('SELECT id FROM pos_dot_giam ORDER BY id DESC');
    const data = await Promise.all(ids.map((d) => dotGiam.docDot(d.id)));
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
router.post('/', ...cong, (req, res) => luu(req, res, null));
router.put('/:id', ...cong, (req, res) => {
  const id = Number(req.params.id);
  if (!/^[1-9]\d{0,9}$/.test(req.params.id)) return res.status(404).json({ error: 'Không tìm thấy đợt giảm giá này', code: 'DOT_KHONG_CO' });
  return luu(req, res, id);
});

module.exports = router;
