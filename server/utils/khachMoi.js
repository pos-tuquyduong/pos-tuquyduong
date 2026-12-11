/**
 * KHACH-APP-1 (C) — MỘT hàm tạo khách cho MỌI đường ghi pos_customers của POS: quầy (POST /customers + người nhận, POST /:id/children),
 * "Thêm khách" (POST /registrations), ghi địa chỉ / ghi chú cho SĐT chưa là khách (customers-v2.js), App (maKhach.js xacMinhMa) và bước
 * chép lần cuối (nang_cap/020, 022). Ngoài: sync.js POST /import (nhập file SX — để việc sau).
 * - SĐT: normalizePhone + isValidPhone (cùng cặp chuanSdt của App). Tên trim, không rỗng.
 * - Mặc định (chủ quán Q2 07.11): customer_type 'retail' → sync_status 'retail_only'; loại khác → 'new' (sync.js xuất sang SX như cũ).
 *   Bước chép SX truyền rõ sync_status / sx_status.
 * - QR: sinhQrKhongTrung. Trùng SĐT chặn TRONG câu ghi (ON CONFLICT(phone) DO NOTHING + changes) — không kiểm-rồi-ghi; trùng qr_code
 *   KHÔNG bị nuốt (ném lỗi thật).
 * `db` = module database hoặc giao dịch `tx` (App tạo khách trong giao dịch chiếm mã). → { khach } | { trung: true, khach } | { loi }
 * SO-DIA-CHI-1: có `address` → dòng sổ "Nhà" mặc định cùng `db` (address = chuỗi ghép của sổ, mã đầu) — mọi đường tạo khách đồng bộ một chỗ.
 */
const csdl = require('../database');
const { normalizePhone, isValidPhone, getNow, sinhQrKhongTrung } = require('./helpers');
const { themKhiTaoKhach } = require('./soDiaChi');

const LOAI_MAC_DINH = 'retail';

async function taoKhach(k, db = csdl) {
  const phone = typeof k.phone === 'string' ? normalizePhone(k.phone) : null;
  if (!phone || !isValidPhone(phone)) return { loi: 'SDT_KHONG_HOP_LE' };
  const name = typeof k.name === 'string' ? k.name.trim() : '';
  if (!name) return { loi: 'TEN_TRONG' };
  const loai = k.customer_type || LOAI_MAC_DINH;
  const kq = await db.run(`INSERT INTO pos_customers (phone, name, notes, parent_phone, relationship, xung_ho, address, qr_code,
      customer_type, sync_status, sx_status, requested_product, requested_cycles, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(phone) DO NOTHING`, [
    phone, name, k.notes || null, k.parent_phone ? normalizePhone(k.parent_phone) : null, k.relationship || null,
    k.xung_ho || null, k.address || null, await sinhQrKhongTrung(db.queryOne),
    loai, k.sync_status || (loai === 'retail' ? 'retail_only' : 'new'), k.sx_status || null,
    k.requested_product || null, k.requested_cycles || null, k.created_by || null, getNow()]);
  if (kq.changes === 1 && k.address) await themKhiTaoKhach(db, Number(kq.lastInsertRowid), k.address, k.created_by || null);
  const khach = await db.queryOne('SELECT * FROM pos_customers WHERE phone = ?', [phone]);
  return kq.changes === 1 ? { khach } : { trung: true, khach };
}

/**
 * VI-QUA-1 (Q1, chủ quán 03.12) — MỘT luật "SĐT đã từng mua": có đơn CHƯA huỷ (status NULL vẫn tính — Q23 VOUCHER-2 14.11) của SĐT, chỉ xét đơn
 * có id < `truocId` khi truyền (mã bill: đơn trước đơn in bill). Dùng ở signup-codes.js laDonDauCuaKhach (ưu đãi khách mới) và quaChaoMung.js
 * (quà chào mừng: khách mới thật = hồ sơ tạo mới lúc đăng ký App + SĐT chưa từng mua). `db` = module database hoặc giao dịch.
 */
async function coDonChuaHuy(phone, truocId = null, db = csdl) {
  return !!(await db.queryOne(`SELECT id FROM pos_orders WHERE customer_phone = ?${truocId != null ? ' AND id < ?' : ''} AND status IS NOT 'cancelled' LIMIT 1`,
    truocId != null ? [phone, truocId] : [phone]));
}

module.exports = { taoKhach, coDonChuaHuy };
