/**
 * NHATKY-CAIDAT-1 (N2) — GET /api/pos/nhat-ky-cai-dat: xem sổ thay đổi Cài đặt, lọc theo màn / người / ngày, 100 dòng một trang (mới trước).
 * Chủ quán luôn xem; quản lý khi có quyền `xem_nhat_ky_cai_dat` (mặc định tắt); nhân viên KHÔNG BAO GIỜ (kho/quyenKho.js KHONG_BAO_GIO — màn quyền hiện "—").
 * Cờ `khoi_phuc_duoc` chỉ tính cho chủ quán / quản lý được trao qt_khoi_phuc (CÙNG duocLam với choKhoiPhuc — khoá thật). Quản lý được trao qt_khoi_phuc
 * vào được màn dù không có ô (QUYEN-THEM-1 Q4 — middleware/auth.js MO_O).
 */
const express = require('express');
const { query, queryOne } = require('../database');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const nk = require('../utils/nhatKyCaiDat');
const { duocLam } = require('../utils/quyenThem');

const router = express.Router();
const TRANG = 100;
const NGAY = /^\d{4}-\d{2}-\d{2}$/;

const VAI_XEM = ['owner', 'manager'];   // checkPermission cho chủ quán qua luôn; vai trò khác quản lý chặn dù bảng quyền có bật (sửa tay)

router.get('/', authenticate, checkPermission('xem_nhat_ky_cai_dat'), async (req, res) => {
  try {
    const vai = req.user.role;
    if (!VAI_XEM.includes(vai)) {
      return res.status(403).json({ error: 'Bạn không có quyền xem nhật ký Cài đặt', code: 'PERMISSION_DENIED' });
    }
    const q = req.query || {};
    const dk = [], ts = [];
    if (q.man) { dk.push('man = ?'); ts.push(String(q.man)); }
    if (q.ai) { dk.push('ai = ?'); ts.push(String(q.ai)); }
    if (NGAY.test(String(q.tu || ''))) { dk.push('luc >= ?'); ts.push(`${q.tu}T00:00:00`); }
    if (NGAY.test(String(q.den || ''))) { dk.push('luc <= ?'); ts.push(`${q.den}T23:59:59`); }
    if (/^\d+$/.test(String(q.truoc_id || ''))) { dk.push('id < ?'); ts.push(Number(q.truoc_id)); }
    const dong = await query(`SELECT * FROM ${nk.BANG} ${dk.length ? 'WHERE ' + dk.join(' AND ') : ''} ORDER BY id DESC LIMIT ${TRANG}`, ts);
    const nho = new Map();   // (cửa, khoá) → lời hứa: cả trang hỏi quyền mỗi cặp một lần
    const duoc = (d) => { const k = `${d.cua}|${d.khoa}`; if (!nho.has(k)) nho.set(k, nk.nguoiKhoiPhucDong({ query }, req.user, d)); return nho.get(k); };
    res.json({
      success: true,
      data: await Promise.all(dong.map(async (d) => ({ ...d, khoi_phuc_duoc: nk.khoiPhucDuoc(d) && await duoc(d) }))),   // CÙNG vị từ với GET /:id/khoi-phuc
      man: (await query(`SELECT DISTINCT man FROM ${nk.BANG} ORDER BY man`)).map((r) => r.man),
      ai: (await query(`SELECT DISTINCT ai FROM ${nk.BANG} WHERE ai IS NOT NULL ORDER BY ai`)).map((r) => r.ai),
      con_nua: dong.length === TRANG,
    });
  } catch (err) {
    loiMayChu(res, err, 'đọc nhật ký Cài đặt');
  }
});

/** GET /:id/khoi-phuc — chủ quán / quản lý được trao qt_khoi_phuc: yêu cầu đưa dòng này về giá trị cũ qua CHÍNH cửa cũ (quầy gửi lại kèm PIN; cửa đó kiểm PIN + dòng + giá trị). */
router.get('/:id/khoi-phuc', authenticate, async (req, res) => {
  try {
    if (!duocLam(req.user, 'qt_khoi_phuc')) return res.status(403).json({ error: 'Chỉ chủ quán khôi phục giá trị cũ', code: 'CHI_CHU_QUAN' });
    const d = /^\d+$/.test(req.params.id) ? await queryOne(`SELECT * FROM ${nk.BANG} WHERE id = ?`, [Number(req.params.id)]) : null;
    if (!nk.khoiPhucDuoc(d)) return res.status(400).json({ error: 'Dòng nhật ký này không khôi phục được', code: 'KHONG_KHOI_PHUC_DUOC' });
    if (!nk.nguoiKhoiPhucDuoc(req.user, d.cua)) return res.status(403).json({ error: 'Chỉ chủ quán khôi phục giá trị cũ', code: 'CHI_CHU_QUAN' });   // CÙNG vị từ với choKhoiPhuc
    if (!(await nk.nguoiKhoiPhucDong({ query }, req.user, d))) return res.status(403).json({ error: 'Bạn không có quyền sửa mục này', code: 'PERMISSION_DENIED' });   // luật 5: trước PIN
    const yc = await nk.yeuCauKhoiPhuc(d, { query, queryOne });
    if (!yc) return res.status(409).json({ error: 'Mục này không còn (đã xoá) — không khôi phục được', code: 'KHONG_CON' });
    res.json({ success: true, ...yc });
  } catch (err) {
    loiMayChu(res, err, 'dựng yêu cầu khôi phục');
  }
});

module.exports = router;
