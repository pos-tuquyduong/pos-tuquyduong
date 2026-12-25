/**
 * POS System - Loyalty Routes (LOY-2b)
 * Đọc điểm · đọc ví voucher · đổi điểm lấy quà (DOI-DIEM-1: voucher hoặc hiện vật — utils/doiQua.js).
 *
 * NGUYÊN TẮC:
 * - POS là nguồn sự thật của điểm & voucher, khóa theo SĐT. App KH gọi thẳng 3 API này.
 * - Voucher đổi điểm TỰ DO CHUYỂN NHƯỢNG (chốt 15.07.2026): ai cầm mã cũng dùng được, chỉ giới hạn DÙNG 1 LẦN (usage_limit=1).
 *   VOUCHER-2 (Q1, 11.11): mẫu voucher chọn "Chia sẻ được" hoặc "Chỉ chính chủ"; quà đổi điểm hôm nay = chia sẻ được.
 * - Voucher đổi ra = 1 dòng pos_discount_codes (usage_limit=1) + 1 dòng ví, phát qua utils/voucherCode.js phatVoucher;
 *   đơn kiểm + tiêu voucher ở orders.js (kiemVoucherDon, giao dịch taoDon).
 * - Đổi điểm là giao dịch NGUYÊN TỬ: trừ điểm + đẻ mã + ghi ví — lỗi bất kỳ bước nào → hủy sạch
 *   (không mất điểm, không đẻ mã mồ côi). Khác với cộng điểm khi bán (ở đó điểm không được
 *   phép kéo đổ đơn); ở đây all-or-nothing CHÍNH LÀ yêu cầu nghiệp vụ.
 * - Turso trả lastInsertRowid dạng BigInt → luôn bọc Number() trước khi res.json().
 *
 * TURSO: mọi database call dùng await.
 */

const express = require('express');
const { query } = require('../database');
const { authenticate, authenticateServiceOrUser, checkPermission } = require('../middleware/auth');
const { normalizePhone } = require('../utils/helpers');
const { chanKhoa } = require('../khoa_khach/duLieu');   // KHOA-KH-1: khách đang khoá — chặn việc khách đứng ở quầy
const { doiQua, dsQua, dsQuaDaDoi, giaoQua } = require('../utils/doiQua');   // DOI-DIEM-1: MỘT hàm đổi quà (phát voucher qua phatVoucher)
// KH-API-1: số dư / lịch sử điểm + ví voucher dùng chung với /api/kh (cùng câu, cùng cách suy trạng thái).
const { layDiemKhach, layVoucherKhach } = require('../utils/diemKhach');
const { loiGhi } = require('./wallets');

const router = express.Router();

// Mã voucher: dùng chung utils/voucherCode.js (không định nghĩa lại ở đây — xem file đó
// để biết bảng chữ cái + lý do bỏ ký tự dễ nhầm).

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/pos/loyalty/points/:phone — số dư điểm + lịch sử gần đây
// ─────────────────────────────────────────────────────────────────────────────
// ĐÃ VÁ (09.08.2026, chuẩn bị App KH): dùng authenticateServiceOrUser — App KH backend
// (sau này) gọi bằng X-Service-Key, nhân viên POS vẫn dùng JWT như cũ, không đổi gì.
router.get('/points/:phone', authenticateServiceOrUser, async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) return res.status(400).json({ error: 'Số điện thoại không hợp lệ' });

    const { points, history } = await layDiemKhach(phone);
    res.json({ success: true, phone, points, history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/pos/loyalty/vouchers/:phone — ví voucher của khách (?all=1 → cả đã dùng)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/vouchers/:phone', authenticateServiceOrUser, async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) return res.status(400).json({ error: 'Số điện thoại không hợp lệ' });

    const data = await layVoucherKhach(phone, req.query.all === '1');
    res.json({ success: true, phone, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// DOI-DIEM-1 — đổi quà: MỌI cửa gọi MỘT hàm utils/doiQua.js (không chép công thức). Mọi nhân viên được đổi (chủ quán 3a) — khách nhập PIN.
// ─────────────────────────────────────────────────────────────────────────────
const tra = (res, kq) => res.status(kq.status).json(kq.body);
const loiMay = (res, err, noi) => { console.error(`${noi}:`, err && err.message); loiGhi(res, err); };   // kho bận → 409, khác → 500 không lộ lời nội bộ

// POST /api/pos/loyalty/redeem — cửa CŨ (App cũ bằng khoá dịch vụ: không PIN; nhân viên: CẦN PIN khách — chủ quán Q2). Chỉ voucher. body: { phone, reward_id, pin? }
router.post('/redeem', authenticateServiceOrUser, async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);
    const rewardId = parseInt(req.body.reward_id, 10);
    if (!phone) return res.status(400).json({ error: 'Thiếu số điện thoại khách', code: 'SDT_KHONG_HOP_LE' });
    if (!Number.isFinite(rewardId)) return res.status(400).json({ error: 'Thiếu quà cần đổi', code: 'QUA_KHONG_CO' });
    if (await chanKhoa(res, phone)) return;
    tra(res, await doiQua({ phone, rewardId, pin: req.body.pin, canPin: req.user.role !== 'service', maBam: req.body.ma_bam, chiVoucher: true,
      nguoi: req.user.username }));
  } catch (err) {
    loiMay(res, err, 'POST /loyalty/redeem');
  }
});

// GET /api/pos/loyalty/qua/:phone — quà đổi được (đủ / chưa đủ điểm; rỗng khi quán tạm dừng — doi_qua_bat false) + quà đã đổi của khách.
router.get('/qua/:phone', authenticate, async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) return res.status(400).json({ error: 'Số điện thoại không hợp lệ', code: 'SDT_KHONG_HOP_LE' });
    const { diem, data, doi_qua_bat } = await dsQua(phone);
    res.json({ success: true, phone, diem, data, doi_qua_bat, da_doi: await dsQuaDaDoi(phone) });
  } catch (err) {
    loiMay(res, err, 'GET /loyalty/qua');
  }
});

// POST /api/pos/loyalty/doi-qua — đổi ở quầy (voucher hoặc hiện vật), khách nhập PIN. body: { phone, reward_id, pin, ma_bam }
router.post('/doi-qua', authenticate, async (req, res) => {
  try {
    const b = req.body || {};
    const phone = normalizePhone(b.phone);
    if (!phone) return res.status(400).json({ error: 'Số điện thoại không hợp lệ', code: 'SDT_KHONG_HOP_LE' });
    if (await chanKhoa(res, phone)) return;
    tra(res, await doiQua({ phone, rewardId: parseInt(b.reward_id, 10) || 0, pin: b.pin, canPin: true, maBam: b.ma_bam, nguoi: req.user.username }));
  } catch (err) {
    loiMay(res, err, 'POST /loyalty/doi-qua');
  }
});

// POST /api/pos/loyalty/qua-da-doi/:id/giao — quầy bấm "Đã giao quà" (quà hiện vật).
router.post('/qua-da-doi/:id/giao', authenticate, async (req, res) => {
  try {
    // KHOA-KH-1 (chốt 3, soát vòng 2): phiếu quà hiện vật là giá trị của tài khoản (xoá thì huỷ như voucher) — chủ phiếu đang khoá thì quầy không giao
    const phieu = await query('SELECT customer_phone FROM pos_doi_qua WHERE id = ?', [Number(req.params.id) || 0]);
    if (phieu[0] && (await chanKhoa(res, phieu[0].customer_phone))) return;
    tra(res, await giaoQua(req.params.id, req.user.username));
  } catch (err) {
    loiMay(res, err, 'POST /loyalty/qua-da-doi/giao');
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// DIEM-MON-1 — công tắc "Tích điểm" theo món / gói trả trước / hạng bán được (Cài đặt → Điểm thưởng). Xem và đổi: manage_promotions (QUYEN-RA-1 Q5 — thẻ "Điểm & quà"
// một quyền; trước đây xem bằng manage_settings). MỘT câu UPDATE cho cả danh sách đã chọn; tên bảng lấy từ danh sách trắng, id là số nguyên dương.
// Đổi công tắc không đổi đơn cũ: đơn lưu phần tiền tích điểm + cờ từng dòng lúc bán (orders.js, utils/diemThat.js).
// ─────────────────────────────────────────────────────────────────────────────
const BANG_TICH_DIEM = { mon: 'pos_products', goi: 'pos_packages', hang: 'pos_membership_tiers' };
const ID_TICH_DIEM_TOI_DA = 500;
const nk = require('../utils/nhatKyCaiDat');   // NHATKY-CAIDAT-1

router.get('/tich-diem', authenticate, checkPermission('manage_promotions'), async (req, res) => {
  try {
    res.json({
      success: true,
      mon: await query('SELECT id, name AS ten, tich_diem FROM pos_products WHERE is_active = 1 AND price > 0 ORDER BY name'),
      goi: await query('SELECT id, name AS ten, tich_diem FROM pos_packages WHERE is_active = 1 ORDER BY name'),
      hang: await query("SELECT id, name AS ten, tich_diem FROM pos_membership_tiers WHERE is_active = 1 AND cach_co = 'ban' ORDER BY sort_order"),
    });
  } catch (err) {
    console.error('GET /loyalty/tich-diem:', err.message);
    res.status(500).json({ error: 'Không đọc được danh sách tích điểm', code: 'LOI_MAY_CHU' });
  }
});

router.put('/tich-diem', authenticate, checkPermission('manage_promotions'), async (req, res) => {
  try {
    const { loai, ids, bat } = req.body || {};
    const bang = Object.hasOwn(BANG_TICH_DIEM, loai) ? BANG_TICH_DIEM[loai] : null;
    if (!bang || !Array.isArray(ids) || !ids.length || ids.length > ID_TICH_DIEM_TOI_DA
      || !ids.every((id) => Number.isSafeInteger(id) && id > 0) || typeof bat !== 'boolean') {
      return res.status(400).json({ error: 'Chọn món / gói / hạng cần đổi tích điểm rồi thử lại', code: 'TICH_DIEM_SAI' });
    }
    const dsId = ids.map(() => '?').join(', ');
    const kq = await nk.ghi(req, { cua: 'tich_diem', man: 'Điểm & quà', chup: (tx) => nk.chupDong(tx,
      `SELECT '${loai}:' || id AS _id, name AS _ten, tich_diem FROM ${bang} WHERE id IN (${dsId})`, ids) },
    (tx) => tx.run(`UPDATE ${bang} SET tich_diem = ? WHERE id IN (${dsId})`, [bat ? 1 : 0, ...ids]));
    res.json({ success: true, doi: Number(kq.changes || 0) });
  } catch (err) {
    loiGhi(res, err);   // kho bận → 409 KHO_BAN, lỗi khác → 500 không lộ lời nội bộ
  }
});

module.exports = router;
