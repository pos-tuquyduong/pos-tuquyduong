/**
 * LAM-LAI-1 — đường /api/pos/kho/lam-lai (tách khỏi duong.js như duongHaoHut). Mount trong duong.js SAU authenticate + cổng nâng cấp hỏng, TRƯỚC
 * "đường lạ → 403". Mọi nhân viên quầy (chủ / quản lý / nhân viên). Luật ở lamLai.js; đường chỉ nhận, kiểm thân, gọi hàm.
 */
const express = require('express');
const csdl = require('../database');
const { checkRole, loiMayChu } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const { motLan, MAU_MA_GUI } = require('../utils/chongTrung');
const H = require('../utils/hangDoiIn');
const lamLai = require('./lamLai');

const NHAN_VIEN = checkRole('owner', 'manager', 'staff');
const soId = (v) => (/^\d+$/.test(String(v)) ? Number(v) : null);
const tra = (res, [status, code, error]) => res.status(status).json({ error, code });

module.exports = (loiGhiKho) => {
  const router = express.Router();

  router.get('/lam-lai/don/:id', NHAN_VIEN, async (req, res) => {
    try {
      const id = soId(req.params.id);
      if (!id) return tra(res, [404, 'KHONG_THAY_DON', 'Không thấy đơn']);
      const r = await lamLai.docDon(csdl, id, { nguoi: req.user.username, luc: getNow() });
      return r.loi ? tra(res, r.loi) : res.json(r);
    } catch (e) { loiMayChu(res, e, 'đọc làm lại'); }
  });

  // Tờ in trình duyệt của một lượt ĐÃ làm (trạm chưa bật, hoặc lượt vừa được duyệt) — không giá, không mã gì ngoài đơn.
  router.get('/lam-lai/:id/in', NHAN_VIEN, async (req, res) => {
    try {
      const id = soId(req.params.id);
      const l = id ? await csdl.queryOne("SELECT id FROM kho_lam_lai WHERE id = ? AND trang_thai = 'da_lam'", [id]) : null;
      const du = l ? await H.duLieuLamLai(id) : null;
      return du ? res.json({ du_lieu: du }) : tra(res, [404, 'KHONG_THAY_LUOT', 'Không thấy lượt làm lại đã làm']);
    } catch (e) { loiMayChu(res, e, 'đọc tờ làm lại'); }
  });

  router.post('/lam-lai', NHAN_VIEN, async (req, res) => {
    try {
      const b = req.body || {};
      if (!(typeof b.ma_gui === 'string' && MAU_MA_GUI.test(b.ma_gui))) return tra(res, [400, 'MA_GUI_SAI', 'Thiếu mã lượt bấm — tải lại trang']);   // motLan bỏ chống trùng khi thiếu mã
      const orderId = soId(b.order_id);
      if (!orderId) return tra(res, [400, 'DONG_SAI', 'Đơn không hợp lệ']);
      const k = lamLai.kiemThan(b);
      if (k.loi) return tra(res, k.loi);
      const nguoiDuyet = typeof b.nguoi_duyet === 'string' && b.nguoi_duyet ? b.nguoi_duyet : null;
      const kq = await motLan({ ma: b.ma_gui, duong: 'kho/lam-lai', nguoi: req.user.username, than: { order_id: orderId, dong: k.dong, nguoi_duyet: nguoiDuyet } },
        (tx) => lamLai.tao(tx, { orderId, dong: k.dong, nguoiDuyet, user: req.user, luc: getNow() }));
      const body = kq.body || {};
      // tờ trình duyệt đính SAU chongTrung (không lưu vào sổ chống trùng) — bấm lần hai cũng nhận lại tờ
      if (kq.status === 200 && body.lam_lai?.trang_thai === 'da_lam' && !body.tram) body.du_lieu = await H.duLieuLamLai(body.lam_lai.id);
      return res.status(kq.status).json(body);
    } catch (e) { loiGhiKho(res, e); }
  });

  return router;
};
