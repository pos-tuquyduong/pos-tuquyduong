/**
 * NAP-1 — gói nạp tiền (Cài đặt sản phẩm). Gói = "khách trả X → vào tài khoản Y" (Y ≥ X; phần hơn là thưởng nạp, không hạn).
 * Quầy đọc gói đang bật (GET /); Cài đặt đọc mọi gói (quyền manage_products). Thêm / sửa / bật / tắt CHỈ chủ quán (owner) + PIN chủ quán
 * (utils/pinChuQuan.js — chủ quán 06.11: gói "trả ít → vào nhiều" là lối tạo tiền trong ví). Không xoá cứng: đơn cũ trỏ tới gói — bớt gói = tắt.
 * Bán gói đi đúng đường tạo đơn của quầy (orders.js taoDon, thân có `goi_nap_id`) — giá do máy chủ tra từ bảng này.
 */
const express = require('express');
const { query, queryOne, run } = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const { chiChuHoac, xacNhanPin } = require('../utils/quyenThem');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao qt_goi_nap (PIN duyệt của mình)
const { loiGhi } = require('./wallets');   // kho bận → 409 KHO_BAN, lỗi khác → 500 không lộ lời máy
const anhThe = require('../utils/anhThe');   // ANH-THE-1: ảnh gói — luật MỘT chỗ

const router = express.Router();
const TRUONG = 'id, ten, khach_tra, vao_tk, is_active, thu_tu';
const nk = require('../utils/nhatKyCaiDat');   // NHATKY-CAIDAT-1: id có sẵn (sửa) hoặc id vừa thêm (kq của câu INSERT)
const nkGoi = (id) => ({ cua: 'goi_nap', man: 'Gói nạp tiền', chup: (tx, kq) => ((id ?? kq?.lastInsertRowid) == null ? {}
  : nk.chupDong(tx, `SELECT id AS _id, ten AS _ten, ten, khach_tra, vao_tk, is_active, thu_tu FROM pos_goi_nap WHERE id = ?`, [Number(id ?? kq.lastInsertRowid)])) });
const loi = (res, error) => res.status(400).json({ error, code: 'GOI_NAP_KHONG_HOP_LE' });
const soNguyen = (x) => typeof x === 'number' && Number.isInteger(x);
const chiChuQuan = chiChuHoac('qt_goi_nap', 'Chỉ chủ quán tạo / sửa / bật / tắt gói nạp');
/** PIN chủ quán (quản lý được trao: PIN duyệt) — gọi SAU khi kiểm dữ liệu (gõ sai số tiền không tốn lượt PIN). Sai → gửi lỗi, trả false. */
async function quaPin(req, res) {
  const sai = await xacNhanPin(req.user, req.body?.pin);
  if (!sai) return true;
  res.status(sai[0]).json({ error: sai[2], code: sai[1] });
  return false;
}

/** Kiểm một gói đủ trường (sau khi gộp phần sửa vào gói cũ). Trả lời lỗi hoặc null. */
function kiemGoi(g) {
  if (typeof g.ten !== 'string' || !g.ten.trim() || g.ten.trim().length > 60) return 'Tên gói không được trống (tối đa 60 ký tự)';
  if (!soNguyen(g.khach_tra) || g.khach_tra <= 0) return '"Khách trả" phải là số đồng nguyên lớn hơn 0';
  if (!soNguyen(g.vao_tk) || g.vao_tk < g.khach_tra) return '"Vào tài khoản" phải là số đồng nguyên, không nhỏ hơn "Khách trả"';
  if (!soNguyen(g.thu_tu)) return 'Thứ tự phải là số nguyên';
  return null;
}

/** Gói đang bật, thứ tự quầy — MỘT câu cho quầy (GET /) và App KH (GET /api/kh/goi-nap, KH-NAP-1). */
const dsGoiBat = () => query(`SELECT ${TRUONG} FROM pos_goi_nap WHERE is_active = 1 ORDER BY thu_tu, khach_tra, id`);

router.get('/', authenticate, async (req, res) => {
  try {
    res.json(await anhThe.kemAnh({ query }, 'nap', await dsGoiBat()));   // ANH-THE-1: chỉ quầy có `anh` — dsGoiBat dùng chung với App KH giữ nguyên
  } catch (err) {
    console.error('Gói nạp:', err);
    res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' });
  }
});

router.get('/tat-ca', authenticate, checkPermission('manage_products'), async (req, res) => {
  try {
    res.json(await anhThe.kemAnh({ query }, 'nap', await query(`SELECT ${TRUONG} FROM pos_goi_nap ORDER BY is_active DESC, thu_tu, khach_tra, id`)));
  } catch (err) {
    console.error('Gói nạp:', err);
    res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' });
  }
});

router.post('/', authenticate, chiChuQuan, async (req, res) => {
  try {
    const b = req.body || {};
    const g = { ten: b.ten, khach_tra: b.khach_tra, vao_tk: b.vao_tk, thu_tu: b.thu_tu ?? 0 };
    const sai = kiemGoi(g);
    if (sai) return loi(res, sai);
    if (!(await quaPin(req, res))) return;
    const now = getNow();
    const r = await nk.ghi(req, nkGoi(), (tx) => tx.run(`INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [g.ten.trim(), g.khach_tra, g.vao_tk, b.is_active === 0 || b.is_active === false ? 0 : 1, g.thu_tu, now, now, req.user.username]));
    res.json({ success: true, data: await queryOne(`SELECT ${TRUONG} FROM pos_goi_nap WHERE id = ?`, [Number(r.lastInsertRowid)]) });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.put('/:id', authenticate, chiChuQuan, nk.choKhoiPhuc('goi_nap'), async (req, res) => {
  try {
    const cu = await queryOne(`SELECT ${TRUONG} FROM pos_goi_nap WHERE id = ?`, [req.params.id]);
    if (!cu) return res.status(404).json({ error: 'Không có gói nạp này', code: 'GOI_NAP_KHONG_CO' });
    const b = req.body || {};
    const g = { ...cu, ...Object.fromEntries(['ten', 'khach_tra', 'vao_tk', 'thu_tu'].filter((x) => b[x] !== undefined).map((x) => [x, b[x]])) };
    const sai = kiemGoi(g);
    if (sai) return loi(res, sai);
    if (!(await quaPin(req, res))) return;
    const bat = b.is_active === undefined ? cu.is_active : (b.is_active === 0 || b.is_active === false ? 0 : 1);
    await nk.ghi(req, nkGoi(cu.id), (tx) => tx.run(`UPDATE pos_goi_nap SET ten = ?, khach_tra = ?, vao_tk = ?, is_active = ?, thu_tu = ?, updated_at = ?,
      updated_by = ? WHERE id = ?`, [g.ten.trim(), g.khach_tra, g.vao_tk, bat, g.thu_tu, getNow(), req.user.username, cu.id]));
    res.json({ success: true, data: await queryOne(`SELECT ${TRUONG} FROM pos_goi_nap WHERE id = ?`, [cu.id]) });
  } catch (err) {
    if (nk.traLoi(res, err)) return;
    loiGhi(res, err);
  }
});

anhThe.gan(router, 'nap', { db: { queryOne, run }, loiGhi });   // ANH-THE-1: PUT / DELETE /:ma/anh (chủ quán) + GET công khai /anh/:id/:phienBan

module.exports = router;
module.exports.dsGoiBat = dsGoiBat;
