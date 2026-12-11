/**
 * CHU-KHACH-1 — /api/pos/settings/chu-khach: sửa chữ POS in / gửi cho khách (Cài đặt › Chữ gửi khách). Mount trong routes/settings.js (trước GET /:key).
 * Đọc: GET /api/pos/settings (mọi khoá, có chu_khach_*); danh mục + mặc định ở client/src/utils/chuKhach.js (một nguồn — utils/chuKhach.js nạp).
 *  PUT /            { chu: { khoá: chữ } } — kiểm HẾT trước khi ghi (sai một ô thì không ghi ô nào); ô trống / bằng mặc định → XOÁ khoá (= về mặc định).
 *  POST /xem-truoc  { chu } — cùng luật; trả chữ máy chủ dựng bằng hàm thật (QR, dòng giảm màn khách); KHÔNG ghi gì.
 * Quyền sua_chu_khach (danhSachQuyen.js; chủ quán luôn qua — checkPermission).
 * Nhật ký đổi cài đặt (NHATKY-CAIDAT-1): PUT ghi mỗi ô thật đổi "Nhóm · Nhãn · chữ: cũ → mới" — ô vắng khoá = chữ MẶC ĐỊNH đang dùng (về mặc định
 * cũng là một lần đổi; lưu lại đúng chữ đang dùng → không dòng). Cùng giao dịch với lần lưu (nk.ghi).
 */
const express = require('express');
const router = express.Router();
const nk = require('../utils/nhatKyCaiDat');
const { authenticate, checkPermission } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const chuKhach = require('../utils/chuKhach');

const loi = (res, status, l) => res.status(status).json({ success: false, error: l.error, code: l.code });
/** Nhật ký: chụp các ô của lần lưu — giá trị = chữ đang dùng (khoá vắng → mặc định của danh mục). */
const nkChu = (cacKhoa, { mucChu, TIEN_TO_CHU_KHACH }) => ({ cua: 'chu_khach', man: 'Chữ gửi khách', chup: async (tx) => {
  const ds = await nk.chupKhoa(tx, cacKhoa.map((k) => TIEN_TO_CHU_KHACH + k));
  return Object.fromEntries(cacKhoa.map((k) => {
    const m = mucChu(k), khoa = TIEN_TO_CHU_KHACH + k;
    return [khoa, { ten: m ? `${m.nhom} · ${m.nhan}` : khoa, cot: { chu: ds[khoa]?.cot[khoa] ?? m?.mac_dinh ?? null } }];
  }));
} });

router.put('/', authenticate, checkPermission('sua_chu_khach'), async (req, res) => {
  try {
    const chu = req.body?.chu;
    const sai = await chuKhach.kiem(chu);
    if (sai) return loi(res, 400, sai);
    const danh = await chuKhach.danhMuc();
    const { mucChu, TIEN_TO_CHU_KHACH } = danh;
    const luc = getNow();
    // một lần Lưu = một giao dịch (cùng nhật ký): lỗi giữa chừng thì không ô nào đổi, không dòng nào
    await nk.ghi(req, nkChu(Object.keys(chu), danh), async (tx) => {
      for (const [khoa, v] of Object.entries(chu)) {
        const t = v.trim();
        if (!t || t === mucChu(khoa).mac_dinh) await tx.run('DELETE FROM pos_settings WHERE key = ?', [TIEN_TO_CHU_KHACH + khoa]);
        else {
          await tx.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`, [TIEN_TO_CHU_KHACH + khoa, t, luc]);
        }
      }
    });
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
