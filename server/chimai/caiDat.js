/**
 * DOC-BAO-CAO-1 — màn "Cài đặt riêng" (/api/pos/cai-dat-rieng): CHỈ chủ quán, hỏi PIN chủ quán MỖI lần vào và mỗi lần tạo / thu hồi khoá.
 * Quản lý / nhân viên → 403 CHI_CHU_QUAN TRƯỚC khi kiểm PIN (không tốn lượt PIN của cả quán). Dữ liệu thẻ chỉ trả qua POST /vao có PIN đúng.
 * Thẻ hôm nay: "Kết nối Chi Mai" (trạng thái khoá, nhật ký đọc gần nhất, loại dữ liệu cửa trả — CÙNG danh sách tinh.CUA với router).
 */
const express = require('express');
const { authenticate } = require('../middleware/auth');
const { laLoiBan, traLoiKho } = require('../database');
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const nk = require('../utils/nhatKyCaiDat');
const T = require('./tinh');
const K = require('./khoa');

const router = express.Router();
const NK_KHOA = { cua: 'khoa_chi_mai', man: 'Cài đặt riêng', chup: K.chup };

router.use(authenticate, (req, res, next) => (req.user.role === 'owner' ? next()
  : res.status(403).json({ error: 'Chỉ chủ quán vào được Cài đặt riêng', code: 'CHI_CHU_QUAN' })));

/** PIN chủ quán đúng → true; sai / khoá / chưa đặt → gửi lỗi, trả false. */
async function quaPin(req, res) {
  const p = await kiemPinChuQuan(req.body?.pin);
  if (!p.loi) return true;
  res.status(p.loi[0]).json({ error: p.loi[2], code: p.loi[1] });
  return false;
}
const lam = (fn) => async (req, res) => {
  try {
    if (!(await quaPin(req, res))) return undefined;
    return await fn(req, res);
  } catch (e) {
    if (traLoiKho(res, e) || nk.traLoi(res, e)) return undefined;
    if (laLoiBan(e) || /UNIQUE/i.test(String(e?.message))) return res.status(409).json({ error: 'Máy chủ đang bận — bấm lại sau giây lát', code: 'KHO_BAN' });
    console.error('Cài đặt riêng:', e.message);
    return res.status(500).json({ error: 'Lỗi máy chủ — thử lại sau', code: 'LOI_MAY_CHU' });
  }
};

router.post('/vao', lam(async (req, res) => res.json({ success: true, the: {
  chimai: { trang_thai: await K.trangThai(), nhat_ky: await K.nhatKy(), loai_du_lieu: T.CUA.map(({ cua, ten, truong }) => ({ cua, ten, truong })) },
} })));

router.post('/chimai/khoa', lam(async (req, res) => res.json({ success: true, khoa: await nk.ghi(req, NK_KHOA, (tx) => K.taoKhoa(tx, req.user.username)) })));   // khoá hiện ĐÚNG MỘT lần

router.post('/chimai/khoa/thu-hoi', lam(async (req, res) => {
  if (!(await nk.ghi(req, NK_KHOA, (tx) => K.thuHoi(tx, req.user.username)))) return res.status(404).json({ error: 'Chưa có khoá để thu hồi', code: 'KHONG_TIM_THAY' });
  return res.json({ success: true });
}));

module.exports = router;
