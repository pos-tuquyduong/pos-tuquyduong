/**
 * KHO-THE-1 — đường của thẻ nguyên liệu tách khỏi duong.js (file đó sát 500 dòng). Mount trong duong.js SAU authenticate + cổng nâng cấp hỏng, TRƯỚC
 * "đường lạ → 403". Quyền: ảnh — gắn / xoá chủ / quản lý (kiểm TRƯỚC khi đọc byte), xem mọi vai trò (nhận diện); trạng thái món — manage_settings như sửa món.
 */
const express = require('express');
const csdl = require('../database');
const { checkRole, checkPermission } = require('../middleware/auth');
const { trongGiaoDich } = require('../routes/wallets');
const { getNow } = require('../utils/helpers');
const { GIOI_HAN_ANH_NGUYEN_LIEU } = require('../utils/anhMon');
const anh = require('./anhNguyenLieu');
const mon = require('./mon');

const QUAN_LY = checkRole('owner', 'manager');
const NHAN_VIEN = checkRole('owner', 'manager', 'staff');
const khongThay = (res) => res.status(404).json({ error: 'Không thấy nguyên liệu', code: 'KHONG_THAY' });
const soId = (req, res, next) => (/^\d+$/.test(req.params.id) ? next() : khongThay(res));
const docThanAnh = express.raw({ type: () => true, limit: GIOI_HAN_ANH_NGUYEN_LIEU });

/** loiGhi: hàm báo lỗi ghi chung của duong.js (kho bận → 409 KHO_BAN). */
module.exports = (loiGhi) => {
  const router = express.Router();
  const ghi = (lam) => async (req, res) => {
    try {
      const kq = await trongGiaoDich(async (tx) => { const r = await lam(req, tx, getNow()); return r.loi ? { ...r, huy: true } : r; });
      if (kq.loi) return res.status(kq.loi[0]).json(kq.loi[1]);
      res.json({ success: true, ...kq });
    } catch (e) { loiGhi(res, e); }
  };

  router.put('/nguyen-lieu/:id/anh', QUAN_LY, soId, async (req, res, next) => {
    try {
      if (!(await anh.coNguyenLieu(csdl, Number(req.params.id)))) return khongThay(res);
      docThanAnh(req, res, (e) => {
        if (!e) return next();
        if (e.type === 'entity.too.large') return res.status(413).json({ error: `Ảnh quá lớn (tối đa ${GIOI_HAN_ANH_NGUYEN_LIEU / 1024} KB) — chọn lại`, code: 'ANH_QUA_LON' });
        res.status(400).json({ error: 'Không đọc được ảnh', code: 'ANH_KHONG_HOP_LE' });
      });
    } catch (e) { loiGhi(res, e); }
  }, ghi((req, tx, luc) => anh.luu(tx, Number(req.params.id), req.body, { nguoi: req.user.username, luc })));
  router.delete('/nguyen-lieu/:id/anh', QUAN_LY, soId, ghi(async (req, tx) => { await anh.xoa(tx, Number(req.params.id)); return {}; }));
  router.get('/nguyen-lieu/:id/anh', NHAN_VIEN, soId, async (req, res) => {
    try {
      const a = await anh.doc(csdl, Number(req.params.id));
      if (!a) return res.status(404).json({ error: 'Không có ảnh', code: 'ANH_KHONG_CO' });
      res.json({ kieu: a.kieu, du_lieu: a.du_lieu, phien_ban: a.phien_ban });
    } catch (e) { console.error('Lỗi đọc ảnh nguyên liệu:', e); res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }); }
  });

  router.get('/mon/:id/trang-thai', checkPermission('manage_settings'), soId, async (req, res) => {
    try {
      const r = await mon.trangThaiBan(csdl, Number(req.params.id), req.query.xoa === '1');   // XOA-MON-1: ?xoa=1 = hộp hỏi Xoá món
      if (!r) return res.status(404).json({ error: 'Không thấy món', code: 'KHONG_THAY' });
      res.json(r);
    } catch (e) { console.error('Lỗi đọc trạng thái món:', e); res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }); }
  });
  return router;
};
