/**
 * CHU-KHACH-1 — /api/pos/settings/chu-khach: sửa chữ POS in / gửi cho khách (Cài đặt › Chữ gửi khách). Mount trong routes/settings.js (trước GET /:key).
 * Đọc: GET /api/pos/settings (mọi khoá, có chu_khach_*); danh mục + mặc định ở client/src/utils/chuKhach.js (một nguồn — utils/chuKhach.js nạp).
 *  PUT /            { chu: { khoá: chữ } } — kiểm HẾT trước khi ghi (sai một ô thì không ghi ô nào); ô trống / bằng mặc định → XOÁ khoá (= về mặc định).
 *  POST /xem-truoc  { chu } — cùng luật; trả chữ máy chủ dựng bằng hàm thật (QR, dòng giảm màn khách); KHÔNG ghi gì.
 * Quyền sua_chu_khach (danhSachQuyen.js; chủ quán luôn qua — checkPermission).
 * Nhật ký đổi cài đặt: NHATKY-CAIDAT-1 chưa gộp (08.12) — gộp thì gọi hàm nhật ký ở PUT, ghi khoá · cũ → mới.
 */
const express = require('express');
const router = express.Router();
const { beginTransaction } = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const chuKhach = require('../utils/chuKhach');

const loi = (res, status, l) => res.status(status).json({ success: false, error: l.error, code: l.code });

router.put('/', authenticate, checkPermission('sua_chu_khach'), async (req, res) => {
  try {
    const chu = req.body?.chu;
    const sai = await chuKhach.kiem(chu);
    if (sai) return loi(res, 400, sai);
    const { mucChu, TIEN_TO_CHU_KHACH } = await chuKhach.danhMuc();
    const luc = getNow();
    const tx = await beginTransaction();   // một lần Lưu = một giao dịch: lỗi giữa chừng thì không ô nào đổi
    try {
      for (const [khoa, v] of Object.entries(chu)) {
        const t = v.trim();
        if (!t || t === mucChu(khoa).mac_dinh) await tx.run('DELETE FROM pos_settings WHERE key = ?', [TIEN_TO_CHU_KHACH + khoa]);
        else {
          await tx.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`, [TIEN_TO_CHU_KHACH + khoa, t, luc]);
        }
      }
      await tx.commit();
    } catch (e) { await tx.rollback(); throw e; }
    res.json({ success: true });
  } catch (e) {
    console.error('PUT chu-khach:', e.message);
    res.status(500).json({ success: false, error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' });
  }
});

router.post('/xem-truoc', authenticate, checkPermission('sua_chu_khach'), async (req, res) => {
  try {
    const chu = req.body?.chu;
    const sai = await chuKhach.kiem(chu);
    if (sai) return loi(res, 400, sai);
    res.json({ success: true, ...(await chuKhach.xemTruoc(chu)) });
  } catch (e) {
    console.error('POST chu-khach/xem-truoc:', e.message);
    res.status(500).json({ success: false, error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' });
  }
});

module.exports = router;
