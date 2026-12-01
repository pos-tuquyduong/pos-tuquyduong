/**
 * KHO-DON-VI-1 — đường /api/pos/kho/quy-cach (tách khỏi duong.js để file đó không vượt ~500 dòng). Mount trong duong.js SAU authenticate +
 * cổng nâng cấp hỏng, TRƯỚC "đường lạ → 403". Quyền: cùng quyền sửa nguyên liệu (chủ quán / quản lý); nhân viên 403.
 */
const express = require('express');
const csdl = require('../database');
const { checkRole } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const quyCach = require('./quyCach');

const QUAN_LY = checkRole('owner', 'manager');

/** lam(req) → { loi } hoặc dữ liệu; trùng tên (UNIQUE nguyên liệu + đơn vị) → 409 TEN_TRUNG (loiGhiKho của duong.js truyền vào). */
module.exports = (loiGhiKho) => {
  const router = express.Router();
  const tra = (lam) => async (req, res) => {
    try {
      const r = await lam(req);
      if (r.loi) return res.status(r.loi[0]).json(r.loi[1]);
      res.json({ success: true, ...r });
    } catch (e) { loiGhiKho(res, e); }
  };
  router.get('/quy-cach/goi-y', QUAN_LY, tra(async () => ({ ten: await quyCach.goiYTen(csdl) })));   // KHO-THE-1 B2: tên gợi ý chung
  router.post('/quy-cach', QUAN_LY, tra((req) => quyCach.them(csdl, req.body || {}, req.user.username, getNow())));
  router.put('/quy-cach/:id', QUAN_LY, tra((req) => quyCach.sua(csdl, Number(req.params.id), req.body || {}, getNow())));
  return router;
};
