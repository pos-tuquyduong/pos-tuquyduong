/**
 * KHACH-TQ-1 — tab Khách của quầy (/api/pos/khach), CHỈ ĐỌC. Mọi nhân viên đăng nhập gọi được (như danh sách khách trước nay); tiền của khách chỉ có
 * trong câu trả của người được xem báo cáo (khach/tien.js). Gửi tin cho nhóm đi cửa /api/pos/thong-bao (một đường gửi).
 *   GET /tong-quan          dòng tổng quan tuần, 6 tuần, sáu ô, tổng tiền ví (người xem được)
 *   GET /ds?nhom=&q=&tu=    một trang khách của nhóm / kết quả tìm
 */
const express = require('express');
const csdl = require('../database');
const { authenticate, loiMayChu } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const { canTien } = require('../thong_bao/nhomKhach');
const { xemTien } = require('./tien');
const duLieu = require('./duLieu');

const router = express.Router();
router.use(authenticate);

router.get('/tong-quan', async (req, res) => {
  try { res.json({ success: true, ...(await duLieu.tongQuan(csdl, getNow(), await xemTien(req.user))) }); } catch (e) { loiMayChu(res, e, 'tổng quan khách'); }
});

router.get('/ds', async (req, res) => {
  try {
    const chu = (v) => (typeof v === 'string' ? v : '');
    const nhom = chu(req.query.nhom) || 'tat_ca';
    const xem = await xemTien(req.user);
    if (canTien(nhom) && !xem) return res.status(403).json({ error: 'Bạn không có quyền xem tiền của khách', code: 'PERMISSION_DENIED' });
    const kq = await duLieu.dsKhach(csdl, { nhom, q: chu(req.query.q).slice(0, 60), tu: /^\d{1,6}$/.test(req.query.tu || '') ? Number(req.query.tu) : 0 }, getNow(), xem);
    if (!kq) return res.status(400).json({ error: 'Nhóm khách không hợp lệ', code: 'NHOM_KHONG_HOP_LE' });
    return res.json({ success: true, ...kq });
  } catch (e) { return loiMayChu(res, e, 'danh sách khách'); }
});

module.exports = router;
