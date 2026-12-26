/**
 * NHAT-KY-1 — GET /api/pos/nhat-ky-hoat-dong: màn Nhật ký hoạt động ("ai làm gì") — CHỈ chủ quán (phiếu luật 1: việc mục 7, không trao được —
 * CHI_CHU không nằm trong QUYEN_THEM nên duocLam chỉ cho owner). CHỈ ĐỌC: không có cửa ghi / sửa / xoá.
 * Lọc: tu / den (YYYY-MM-DD; không gửi = hôm nay; chỉ gửi den = một ngày đó; tu > den → 400 NGAY_SAI), nhom (tinh.NHOM), ai (tài khoản), tim (tên người / SĐT / số đơn / tên khách), sau (con trỏ trang sau).
 */
const express = require('express');
const { authenticate, loiMayChu } = require('../middleware/auth');
const { chiChuHoac, CHI_CHU } = require('../utils/quyenThem');
const duLieu = require('./duLieu');

const router = express.Router();
const LOI = {
  NHOM_SAI: 'Nhóm việc không hợp lệ',
  CON_TRO_SAI: 'Trang tiếp theo không hợp lệ — tải lại màn',
  NGAY_SAI: 'Ngày "từ" phải trước hoặc bằng ngày "đến"',
};

router.get('/', authenticate, chiChuHoac(CHI_CHU, 'Chỉ chủ quán xem nhật ký hoạt động'), async (req, res) => {
  try {
    const { loc, loi } = duLieu.docBoLoc(req.query);
    if (loi) return res.status(400).json({ error: LOI[loi], code: loi });
    res.json({ success: true, ...(await duLieu.docTrang(loc)) });
  } catch (err) {
    loiMayChu(res, err, 'đọc nhật ký hoạt động');
  }
});

module.exports = router;
