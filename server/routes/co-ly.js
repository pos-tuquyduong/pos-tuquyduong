/**
 * CO-LY-1 — Cài đặt › Cỡ ly (mount ở products.js: /api/pos/products/co-ly).
 * GET  /  mọi nhân viên đăng nhập (quầy, màn Kho đọc tên cỡ).
 * PUT  /  CHỈ chủ quán (chi_chu_quan): gửi CẢ danh sách theo thứ tự — thêm / sửa tên / tên ngắn / hệ số mặc định / ẩn. Cỡ không còn trong thân = xoá:
 *         còn món dùng → 409 CO_DANG_DUNG (gợi ý ẩn). Cỡ gốc không ẩn / xoá (utils/coLy.js kiemBangCo). MỘT giao dịch.
 */
const express = require('express');
const crypto = require('crypto');
const { authenticate, checkPermission } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const { trongGiaoDich, loiGhi } = require('./wallets');
const coLy = require('../utils/coLy');
const db = require('../database');

const router = express.Router();
const traSai = (res, s) => res.status(s.status).json({ error: s.error, code: s.code });

router.get('/', authenticate, async (req, res) => {
  try {
    res.json({ success: true, data: await coLy.docCo(db) });
  } catch (err) { loiGhi(res, err); }
});

router.put('/', authenticate, checkPermission('chi_chu_quan'), async (req, res) => {
  const k = coLy.kiemBangCo((req.body || {}).ds);
  if (k.sai) return traSai(res, k.sai);
  try {
    const kq = await trongGiaoDich(async (tx) => {
      const cu = new Set((await tx.query('SELECT ma FROM pos_co_ly')).map((c) => c.ma));
      const giu = new Set(k.ds.map((c) => c.ma).filter(Boolean));
      const bo = [...cu].filter((ma) => !giu.has(ma));
      for (const ma of bo) {
        if (await tx.queryOne('SELECT 1 AS co FROM pos_mon_co WHERE co_ma = ? LIMIT 1', [ma])) {
          return { huy: true, sai: { status: 409, code: 'CO_DANG_DUNG', error: 'Cỡ này còn món đang dùng — bỏ cỡ ở từng món, hoặc ẩn cỡ thay vì xoá' } };
        }
        await tx.run('DELETE FROM pos_co_ly WHERE ma = ?', [ma]);
      }
      const luc = getNow();
      for (const [i, c] of k.ds.entries()) {
        const ma = c.ma || `co_${crypto.randomBytes(4).toString('hex')}`;
        await tx.run(`INSERT INTO pos_co_ly (ma, ten, ten_ngan, he_so_mac_dinh, thu_tu, hien, tao_luc, sua_luc) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(ma) DO UPDATE SET ten = excluded.ten, ten_ngan = excluded.ten_ngan, he_so_mac_dinh = excluded.he_so_mac_dinh,
          thu_tu = excluded.thu_tu, hien = excluded.hien, sua_luc = excluded.sua_luc`, [ma, c.ten, c.ten_ngan, c.he_so_mac_dinh, i + 1, c.hien, luc, luc]);
      }
      return { data: await coLy.docCo(tx) };
    });
    if (kq.sai) return traSai(res, kq.sai);
    res.json({ success: true, data: kq.data });
  } catch (err) { loiGhi(res, err); }
});

module.exports = router;
