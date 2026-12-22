/**
 * POS System - Reward Catalog Routes (LOY-2a)
 * Kho quà đổi điểm — CRUD danh mục phần thưởng.
 * INERT: không đụng luồng bán/tiền. Đổi quà thật ở utils/doiQua.js (DOI-DIEM-1: loại voucher | hien_vat + số "còn").
 *
 * TURSO: mọi database call dùng await.
 */

const express = require('express');
const { query, queryOne, run } = require('../database');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const { kiemMau, moTaVoucher } = require('../utils/voucherCode');
const { loiGhi } = require('./wallets');   // VOUCHER-2: cửa ghi mẫu — kho bận → 409 KHO_BAN (giao dịch xoá quà: nk.ghi — NHATKY-CAIDAT-1)
const { LOAI_QUA } = require('../utils/doiQua');   // DOI-DIEM-1: voucher | hien_vat
const anhThe = require('../utils/anhThe');   // ANH-APP-1: ảnh quà — luật MỘT chỗ
const { tranTang } = require('../viec/tangTay');   // LOI-NHO-1 E: trần điểm tặng tay đang dùng — CÙNG hàm cổng tặng chặn VUOT_TRAN

const router = express.Router();

// ═══ VOUCHER-2 — MẪU VOUCHER (Cài đặt → Voucher). Mỗi lần phát sinh MỘT mã riêng từ mẫu (utils/voucherCode.js phatVoucher); quyền như quà. ═══
const COT_MAU = ['ten', 'kieu', 'gia_tri', 'tran', 'don_toi_thieu', 'ap_dung', 'ap_dung_ids', 'han_ngay', 'chinh_chu', 'bat'];
// NHATKY-CAIDAT-1: id có sẵn (sửa / xoá) hoặc id vừa thêm (kq của câu INSERT)
const nk = require('../utils/nhatKyCaiDat');
const nkMau = (id) => ({ cua: 'mau_voucher', man: 'Mẫu voucher', chup: (tx, kq) => ((id ?? kq?.lastInsertRowid) == null ? {}
  : nk.chupDong(tx, `SELECT id AS _id, ten AS _ten, ${COT_MAU.join(', ')} FROM pos_mau_voucher WHERE id = ?`, [Number(id ?? kq.lastInsertRowid)])) });
const nkQua = (id) => ({ cua: 'kho_qua', man: 'Kho quà', chup: (tx, kq) => ((id ?? kq?.lastInsertRowid) == null ? {}
  : nk.chupDong(tx, `SELECT id AS _id, name AS _ten, name, points_cost, discount_type, discount_value, max_discount, valid_days, is_active, loai, con
    FROM pos_reward_catalog WHERE id = ?`, [Number(id ?? kq.lastInsertRowid)])) });
const voiMoTa = (m) => ({ ...m, mo_ta: moTaVoucher(m) });

router.get('/mau', authenticate, async (req, res) => {
  try {
    res.json({ success: true, data: (await query('SELECT * FROM pos_mau_voucher ORDER BY bat DESC, id DESC')).map(voiMoTa),
      tran_diem: await tranTang({ queryOne }) });   // LOI-NHO-1 E: hộp Tặng báo vượt trần trước PIN
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Xem trước câu khách thấy khi ĐANG gõ (không ghi gì) — màn Cài đặt không tự dựng câu.
router.post('/mau/mo-ta', authenticate, async (req, res) => {
  const kq = kiemMau(req.body || {});
  if (kq.loi) return res.status(400).json(kq.loi);
  res.json({ success: true, mo_ta: moTaVoucher(kq.mau) });
});

router.post('/mau', authenticate, checkPermission('manage_promotions'), async (req, res) => {
  try {
    const kq = kiemMau(req.body || {});
    if (kq.loi) return res.status(400).json(kq.loi);
    const m = kq.mau;
    const r = await nk.ghi(req, nkMau(), (tx) => tx.run(`INSERT INTO pos_mau_voucher (${COT_MAU.join(', ')}, tao_boi, tao_luc) VALUES (${COT_MAU.map(() => '?').join(', ')}, ?, ?)`,
      [...COT_MAU.map((c) => m[c]), req.user.username, getNow()]));
    res.json({ success: true, id: Number(r.lastInsertRowid), mau: voiMoTa(m), message: `Đã lưu mẫu "${m.ten}"` });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.put('/mau/:id', authenticate, checkPermission('manage_promotions'), nk.choKhoiPhuc('mau_voucher'), async (req, res) => {
  try {
    const cu = await queryOne('SELECT * FROM pos_mau_voucher WHERE id = ?', [req.params.id]);
    if (!cu) return res.status(404).json({ error: 'Không tìm thấy mẫu voucher', code: 'KHONG_THAY_MAU' });
    const kq = kiemMau(req.body || {}, cu);
    if (kq.loi) return res.status(400).json(kq.loi);
    const m = kq.mau;
    await nk.ghi(req, nkMau(cu.id), (tx) => tx.run(`UPDATE pos_mau_voucher SET ${COT_MAU.map((c) => `${c} = ?`).join(', ')}, sua_luc = ? WHERE id = ?`,
      [...COT_MAU.map((c) => m[c]), getNow(), cu.id]));
    res.json({ success: true, mau: voiMoTa({ ...m, id: cu.id }), message: `Đã lưu mẫu "${m.ten}"` });
  } catch (err) {
    if (nk.traLoi(res, err)) return;
    loiGhi(res, err);
  }
});

// GET /api/pos/rewards  (?active=1 → chỉ lấy quà đang bật)
router.get('/', authenticate, async (req, res) => {
  try {
    const onlyActive = req.query.active === '1';
    const rows = await query(
      `SELECT * FROM pos_reward_catalog ${onlyActive ? 'WHERE is_active = 1' : ''} ORDER BY points_cost ASC, id ASC`,
    );
    res.json({ success: true, data: await anhThe.kemAnh({ query }, 'qua', rows) });   // ANH-APP-1: `anh` cho ô ảnh màn Kho quà
  } catch (err) {
    loiMayChu(res, err, 'đọc kho quà');   // ANH-APP-1 (chạm tới): mất kết nối → 503 có code; lỗi khác 500 LOI_MAY_CHU, không lộ lời máy
  }
});

// POST /api/pos/rewards  (tạo quà)
// DOI-DIEM-1: quà hiện vật — số "còn" nguyên ≥ 0, không trị giá giảm (lưu 0); voucher — trị giá như cũ, con NULL (không đếm).
// Số nguyên ≥ 0: số, hoặc chuỗi CHỈ gồm chữ số (ô nhập của màn gửi chuỗi) — " " / "0x10" / "1e2" không lọt qua Number().
const conHopLe = (x) => (typeof x === 'number' || (typeof x === 'string' && /^\s*\d+\s*$/.test(x))) && Number.isSafeInteger(Number(x)) && Number(x) >= 0;
const loiQua = (res, error) => res.status(400).json({ error, code: 'QUA_KHONG_HOP_LE' });

router.post('/', authenticate, checkPermission('manage_promotions'), async (req, res) => {
  try {
    const { name, points_cost, discount_type, discount_value, max_discount, valid_days } = req.body;
    const loai = req.body.loai == null ? 'voucher' : req.body.loai;
    if (!LOAI_QUA.includes(loai)) return loiQua(res, 'Loại quà chỉ là voucher hoặc hiện vật');
    const hienVat = loai === 'hien_vat';
    if (!name || !name.trim()) return res.status(400).json({ error: 'Vui lòng nhập tên quà' });
    const cost = parseInt(points_cost, 10);
    if (!Number.isFinite(cost) || cost < 1) return res.status(400).json({ error: 'Giá điểm phải ≥ 1' });
    if (hienVat && !conHopLe(req.body.con)) return loiQua(res, 'Nhập số quà còn (số nguyên ≥ 0)');
    const type = discount_type === 'percent' ? 'percent' : 'fixed';
    const value = hienVat ? 0 : Number(discount_value);
    if (!hienVat && (!Number.isFinite(value) || value <= 0)) return res.status(400).json({ error: 'Trị giá giảm phải > 0' });
    if (type === 'percent' && value > 100) return res.status(400).json({ error: 'Phần trăm không vượt 100' });
    const days = parseInt(valid_days, 10);
    const validDays = (Number.isFinite(days) && days >= 1) ? days : 30;

    const result = await nk.ghi(req, nkQua(), (tx) => tx.run(
      `INSERT INTO pos_reward_catalog (
        name, points_cost, discount_type, discount_value, max_discount, valid_days, is_active, created_by, created_at, loai, con
      ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`,
      [name.trim(), cost, type, value, hienVat ? 0 : Number(max_discount) || 0, validDays, req.user.username, getNow(), loai, hienVat ? Number(req.body.con) : null],
    ));
    res.json({ success: true, id: Number(result.lastInsertRowid), message: 'Đã thêm quà' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/pos/rewards/:id  (cập nhật / bật-tắt)
router.put('/:id', authenticate, checkPermission('manage_promotions'), async (req, res) => {
  try {
    const existing = await queryOne('SELECT * FROM pos_reward_catalog WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Không tìm thấy quà' });
    const b = req.body || {};
    const name = (b.name != null && String(b.name).trim()) ? String(b.name).trim() : existing.name;
    const cost = b.points_cost != null ? parseInt(b.points_cost, 10) : existing.points_cost;
    const type = b.discount_type != null ? (b.discount_type === 'percent' ? 'percent' : 'fixed') : existing.discount_type;
    const value = b.discount_value != null ? Number(b.discount_value) : existing.discount_value;
    const maxD = b.max_discount != null ? (Number(b.max_discount) || 0) : existing.max_discount;
    const daysRaw = b.valid_days != null ? parseInt(b.valid_days, 10) : existing.valid_days;
    const days = (Number.isFinite(daysRaw) && daysRaw >= 1) ? daysRaw : existing.valid_days;
    const active = b.is_active != null ? (b.is_active ? 1 : 0) : existing.is_active;
    // DOI-DIEM-1: loại KHÔNG đổi sau khi tạo (phiếu đã đổi bám loại); hiện vật sửa được "còn", không có trị giá giảm.
    const hienVat = existing.loai === 'hien_vat';
    if (hienVat && b.con != null && !conHopLe(b.con)) return loiQua(res, 'Số quà còn phải là số nguyên ≥ 0');
    // con chỉ ghi khi thân CÓ gửi: đổi quà trừ con có điều kiện (doiQua.js) — ghi lại số đã đọc ở đầu hàm sẽ dựng lại món vừa đổi (soát vòng 1).
    const con = hienVat && b.con != null ? Number(b.con) : null;

    if (!Number.isFinite(cost) || cost < 1) return res.status(400).json({ error: 'Giá điểm phải ≥ 1' });
    if (!hienVat && (!Number.isFinite(value) || value <= 0)) return res.status(400).json({ error: 'Trị giá giảm phải > 0' });
    if (type === 'percent' && value > 100) return res.status(400).json({ error: 'Phần trăm không vượt 100' });

    await nk.ghi(req, nkQua(existing.id), (tx) => tx.run(
      `UPDATE pos_reward_catalog SET name=?, points_cost=?, discount_type=?, discount_value=?, max_discount=?, valid_days=?, is_active=?, con=COALESCE(?, con), updated_at=? WHERE id=?`,
      [name, cost, type, value, maxD, days, active, con, getNow(), req.params.id],
    ));
    res.json({ success: true, message: 'Đã cập nhật quà' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/pos/rewards/:id  (xóa mềm: tắt is_active). ANH-APP-1: ảnh của quà xoá CÙNG giao dịch (nút bật / tắt — PUT is_active — giữ ảnh).
router.delete('/:id', authenticate, checkPermission('manage_promotions'), async (req, res) => {
  const { id } = req.params;
  if (!/^\d+$/.test(id)) return res.status(404).json({ error: 'Không tìm thấy quà', code: 'KHONG_TIM_THAY' });   // ANH-APP-1: mã lạ → 404 (không để câu xoá ảnh ném NaN thành 500)
  try {
    await nk.ghi(req, nkQua(id), async (tx) => {
      await tx.run('UPDATE pos_reward_catalog SET is_active = 0, updated_at = ? WHERE id = ?', [getNow(), Number(id)]);
      await anhThe.xoaTheoMa(tx, 'qua', id);
    });
    res.json({ success: true, message: 'Đã ẩn quà' });
  } catch (err) {
    loiGhi(res, err);   // ANH-APP-1: kho bận → 409 KHO_BAN, mất kết nối → 503 KHO_MAT_KET_NOI; lỗi lạ 500 không lộ lời máy
  }
});

anhThe.gan(router, 'qua', { db: { queryOne, run }, loiGhi });   // ANH-APP-1: PUT / DELETE /:ma/anh (chủ quán) + GET công khai /anh/:id/:phienBan

module.exports = router;
