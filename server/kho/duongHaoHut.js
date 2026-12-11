/**
 * HAO-HUT-1 — đường /api/pos/kho/hao-hut (tách khỏi duong.js để file đó không vượt ~500 dòng). Mount trong duong.js SAU authenticate + cổng nâng cấp
 * hỏng, TRƯỚC "đường lạ → 403". Quyền (chủ quán 30.11): đổi % cả ba cấp CHỈ chủ quán; xem cài đặt + bảng Hao hụt: chủ quán / quản lý; nhân viên 403.
 */
const express = require('express');
const csdl = require('../database');
const { checkRole } = require('../middleware/auth');
const nk = require('../utils/nhatKyCaiDat');
const { getNow } = require('../utils/helpers');
const haoHut = require('./haoHut');

const QUAN_LY = checkRole('owner', 'manager');
const CHU_QUAN = checkRole('owner');
// Nhật ký Cài đặt: % mặc định + % riêng của từng nhóm / nguyên liệu.
const NK_HAO_HUT = { cua: 'hao_hut', man: 'Kho › % hao hụt', chup: async (tx) => ({ ...await nk.chupKhoa(tx, [haoHut.KHOA_MAC_DINH]),
  ...await nk.chupDong(tx, `SELECT 'nhom_nl:' || id AS _id, ten AS _ten, hao_hut_cho_phep FROM kho_nhom_nguyen_lieu
    UNION ALL SELECT 'nl:' || id, ten, hao_hut_cho_phep FROM kho_nguyen_lieu`) }) };

module.exports = (loiGhiKho) => {
  const router = express.Router();
  const tra = (lam) => async (req, res) => {
    try {
      const r = await lam(req);
      if (r.loi) return res.status(r.loi[0]).json(r.loi[1]);
      res.json({ success: true, ...r });
    } catch (e) { loiGhiKho(res, e); }
  };
  router.get('/hao-hut/cai-dat', QUAN_LY, tra(() => haoHut.docCaiDat(csdl)));
  router.get('/hao-hut', QUAN_LY, tra((req) => {
    const k = haoHut.khoangNgay(req.query || {}, getNow().slice(0, 10));
    return k ? haoHut.docBang(csdl, k) : { loi: [400, { error: 'Chọn 7 ngày, 30 ngày hoặc khoảng ngày (từ ≤ đến, tối đa 366 ngày)', code: 'NGAY_SAI' }] };
  }));
  router.put('/hao-hut', CHU_QUAN, tra((req) => nk.ghi(req, NK_HAO_HUT, async (tx) => {
    const r = await haoHut.luuPhanTram(tx, req.body || {}, getNow());
    return r.loi ? { ...r, huy: true } : r;
  })));
  return router;
};
