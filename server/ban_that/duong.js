/**
 * BAN-THAT-1 — công tắc test của quầy (/api/pos/ban-that). Luôn chạy trên kho thật (cua.js LUON_THAT).
 *   GET  /che-do  mọi nhân viên: đang ở chế độ nào + số đơn App thật chờ làm (dải đầu màn hỏi theo nhịp)
 *   POST /bat     chủ quán + PIN: { pin, hen_tat? }
 *   POST /tat     chủ quán — không đòi PIN: tắt chỉ bỏ bản sao, không đụng số thật
 * BAN-THAT-2 — "Bán thật (xoá số liệu thử)", một lần trong đời quán:
 *   GET  /xoa-thu  chủ quán: sẽ xoá gì, những đơn / khách phải chọn Giữ hay Xoá (không ghi gì)
 *   POST /xoa-thu  chủ quán + PIN: { pin, go, ma, giu: [id], xoa: [id] }
 */
const express = require('express');
const { authenticate } = require('../middleware/auth');
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const { loiGhi } = require('../routes/wallets');
const { dsQuay } = require('../utils/donApp');
const P = require('./phien');
const xoaThu = require('./xoaThu');

const router = express.Router();
const chiChuQuan = (req, res, next) => (req.user.role === 'owner' ? next() : res.status(403).json({ error: 'Chỉ chủ quán làm được việc này', code: 'CHI_CHU_QUAN' }));
const tom = (p) => (p ? { phien: p.id, trang_thai: p.trang_thai, bat_luc: p.bat_luc, bat_boi: p.bat_boi, hen_tat: p.hen_tat } : { phien: 0 });
const lam = (fn) => async (req, res) => { try { await fn(req, res); } catch (e) { loiGhi(res, e); } };

router.get('/che-do', authenticate, lam(async (req, res) => {
  const p = P.phienNay();
  const cho = p ? (await dsQuay()).filter((d) => d.tien_trinh === 'da_tra').length : 0;
  res.set('Cache-Control', 'no-store').json({ success: true, ...tom(p), don_app_cho: cho, qr_cho: p ? await P.soQrCho() : 0 });
}));
router.post('/bat', authenticate, chiChuQuan, lam(async (req, res) => {
  const pin = await kiemPinChuQuan(req.body?.pin);
  if (pin.loi) return res.status(pin.loi[0]).json({ code: pin.loi[1], error: pin.loi[2] });
  const kq = await P.bat(req.user.username, req.body?.hen_tat);
  if (kq.loi) return res.status(kq.loi.status).json({ error: kq.loi.error, code: kq.loi.code });
  return res.json({ success: true, ...tom(kq.phien) });
}));
router.post('/tat', authenticate, chiChuQuan, lam(async (req, res) => res.json({ success: true, ...(await P.tat(req.user.username)), phien: 0 })));

router.get('/xoa-thu', authenticate, chiChuQuan, lam(async (req, res) => res.set('Cache-Control', 'no-store').json({ success: true, ...(await xoaThu.xem()) })));
router.post('/xoa-thu', authenticate, chiChuQuan, lam(async (req, res) => {
  const pin = await kiemPinChuQuan(req.body?.pin);
  if (pin.loi) return res.status(pin.loi[0]).json({ code: pin.loi[1], error: pin.loi[2] });
  const kq = await xoaThu.lam(req.body, req.user.username);
  if (kq.loi) return res.status(kq.loi.status).json({ error: kq.loi.error, code: kq.loi.code });
  return res.json({ success: true, ...kq });
}));

module.exports = router;
