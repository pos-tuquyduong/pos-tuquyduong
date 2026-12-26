/**
 * FACEID-1 — quầy: máy của khách đang bật Face ID / vân tay, gắn ở /api/pos/customers (server/index.js, sau customers.js).
 *   GET    /:id/passkey                 → data[] { id, ten_may, bat_luc, dung_luc } (nhân viên đăng nhập là xem được)
 *   DELETE /:id/passkey/:pid { pin }    → gỡ một máy: quyền xoa_pin_khach (như "Xoá mật khẩu App") + PIN chủ quán; ghi sổ ai gỡ, lúc nào.
 */
const express = require('express');
const { authenticate, checkPermission } = require('../middleware/auth');
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const { loiGhi } = require('../routes/wallets');
const D = require('./duLieu');

const router = express.Router();
const soNguyen = (v) => (/^\d{1,15}$/.test(String(v)) ? Number(v) : 0);

router.get('/:id/passkey', authenticate, async (req, res) => {
  try {
    res.json({ success: true, data: await D.dsMay(soNguyen(req.params.id)) });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.delete('/:id/passkey/:pid', authenticate, checkPermission('xoa_pin_khach'), async (req, res) => {
  try {
    const khachId = soNguyen(req.params.id), id = soNguyen(req.params.pid);
    const khongCo = () => res.status(404).json({ error: 'Máy này đã gỡ rồi', code: 'PASSKEY_KHONG_CO' });
    if (!(await D.dsMay(khachId)).some((m) => Number(m.id) === id)) return khongCo();   // báo sớm, không tốn lượt PIN — cổng thật là câu xoá
    const pin = await kiemPinChuQuan(req.body?.pin);
    if (pin.loi) return res.status(pin.loi[0]).json({ error: pin.loi[2], code: pin.loi[1] });
    if (!(await D.xoaMay(khachId, id, { viec: 'passkey_go', nguoi: req.user.username }))) return khongCo();
    res.json({ success: true });
  } catch (err) {
    loiGhi(res, err);
  }
});

module.exports = router;
