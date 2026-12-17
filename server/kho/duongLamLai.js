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

  // Trạm chưa bật: quầy in tờ của một lượt ĐÃ làm bằng trình duyệt — mỗi lần gọi ghi một lần in (tờ sau ghi "IN LẠI · LẦN n"). Không giá.
  // Trạm đang bật: lượt chưa có lệnh nào (làm lúc trạm chưa bật) → xếp lệnh cho trạm; có lệnh rồi → 409 (in lại ở màn Trạm in).
  router.post('/lam-lai/:id/in', NHAN_VIEN, async (req, res) => {
    try {
      const id = soId(req.params.id);
      if (id && (await H.docTram()).ma_bam) {
        const xep = await H.xepLenhLamLaiChuaIn(id, req.user.username);
        return xep ? res.json({ tram: true, khong_to: !xep.so_to }) : tra(res, [409, 'TRAM_DANG_BAT', 'Trạm in đang bật — tờ làm lại đã vào hàng in của trạm']);
      }
      const kq = id ? await H.inTrinhDuyetLamLai(id, req.user.username) : null;
      return kq ? res.json(kq) : tra(res, [404, 'KHONG_THAY_LUOT', 'Không thấy lượt làm lại đã làm']);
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
      return res.status(kq.status).json(kq.body || {});   // trạm chưa bật: quầy gọi POST /lam-lai/:id/in để in (đếm lần in)
    } catch (e) { loiGhiKho(res, e); }
  });

  return router;
};
