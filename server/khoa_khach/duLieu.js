/**
 * KHOA-KH-1 — đọc / ghi nhật ký khoá tài khoản khách (bảng pos_khoa_khach, bước nâng cấp 104). Bảng CHỈ-THÊM là nguồn sự thật duy nhất:
 * đang khoá = dòng MỚI NHẤT của khách là 'khoa' VÀ (den IS NULL OR den > bây giờ) — MỘT vị từ (DK_DANG_KHOA) cho mọi câu đọc lẫn câu ghi Mở.
 * Hết hạn đình chỉ → vị từ tự sai → tự mở, không hẹn giờ (Render ngủ). Giờ VN qua getNow.
 * Dùng ở: middleware/khachAuth.js (App), routes/kh/index.js + matKhau.js (đăng nhập), routes/orders.js taoDon (mọi lối tạo đơn) và các đường quầy
 * khách đứng ở quầy (chanKhoa — kể cả giao quà hiện vật theo chủ phiếu, loyalty.js), orders.js xetMotVoucher (voucher chia sẻ theo CHỦ voucher),
 * utils/docKhach.js (nhãn quầy), khoa_khach/duong.js (cửa chủ quán).
 */
const db = require('../database');
const { getNow, normalizePhone, coTaiKhoan } = require('../utils/helpers');

const MA = 'TK_BI_KHOA';
const CAU_APP = 'Tài khoản đang tạm khoá — liên hệ quán để biết thêm';
const CAU_QUAY = 'Tài khoản đang khoá — bỏ khách khỏi đơn, bán như khách lẻ';
const CAU_ME = 'Tài khoản mẹ đang khoá — không trừ ví mẹ';

/** Mảnh SQL "dòng kk là dòng mới nhất của khách <cot> và đang khoá" — MỘT tham số: bây giờ (getNow). */
const DK_DANG_KHOA = (cot) => `kk.id = (SELECT MAX(id) FROM pos_khoa_khach WHERE khach_id = ${cot}) AND kk.viec = 'khoa' AND (kk.den IS NULL OR kk.den > ?)`;

/** Bảng chưa có (chuỗi bước nâng cấp dừng trước 104 — nang_cap/chay.js: quầy vẫn mở) = chưa ai bị khoá: câu ĐỌC trả rỗng thay vì 500 mọi cửa App /
 *  danh sách khách / đơn (cùng luật KH-API-3 ở middleware/khachAuth.js). Câu GHI vẫn ném (cửa chủ quán báo lỗi thật). */
const thieuBang = (e) => /no such table:?\s*pos_khoa_khach/i.test(String(e?.message || ''));
async function docMot(sql, args) {
  try { return await db.queryOne(sql, args); } catch (e) { if (thieuBang(e)) return null; throw e; }
}

/** Khách id đang khoá → { den } | null. */
async function khoaTaiKhoan(id) {
  const r = await docMot(`SELECT kk.den FROM pos_khoa_khach kk WHERE kk.khach_id = ? AND ${DK_DANG_KHOA('kk.khach_id')}`, [id, getNow()]);
  return r ? { den: r.den ?? null } : null;
}

/** SĐT (chuẩn hoá như taoDonGoc — normalizePhone) của khách đang khoá → { den } | null. SĐT rỗng / không phải khách → null. */
async function khoaTaiKhoanSdt(phone) {
  const p = phone === undefined || phone === null || phone === '' ? null : normalizePhone(String(phone));
  if (!p) return null;
  const r = await docMot(`SELECT kk.den FROM pos_customers c JOIN pos_khoa_khach kk ON kk.khach_id = c.id
    WHERE c.phone = ? AND ${DK_DANG_KHOA('c.id')}`, [p, getNow()]);
  return r ? { den: r.den ?? null } : null;
}

/** Id mọi khách đang khoá (một câu — màn quầy docKhach). */
async function dsDangKhoa() {
  let ds;
  try { ds = await db.query(`SELECT kk.khach_id FROM pos_khoa_khach kk WHERE ${DK_DANG_KHOA('kk.khach_id')}`, [getNow()]); } catch (e) { if (thieuBang(e)) return new Set(); throw e; }
  return new Set(ds.map((r) => Number(r.khach_id)));
}

/** 403 cho App (token / đăng nhập) — kèm giờ tự mở (null = tới khi quán mở). Không lý do. */
const traKhoaApp = (res, khoa) => res.status(403).json({ error: CAU_APP, code: MA, khoa_den: khoa.den });

/** Đường quầy khách đứng ở quầy: SĐT đang khoá → trả 403 TK_BI_KHOA, trả true (route dừng). Kiểm TRƯỚC mọi câu ghi. */
async function chanKhoa(res, phone, cau = CAU_QUAY) {
  if (!(await khoaTaiKhoanSdt(phone))) return false;
  res.status(403).json({ error: cau, code: MA });
  return true;
}

/** Khoá (hoặc khoá lại = đổi hạn / lý do): MỘT giao dịch — tăng phien_so (mọi token App cũ chết, kể cả sau khi mở) + chèn dòng 'khoa'.
 *  Khách đã xoá (phone XOA-) → { loi: 'DA_XOA' }. */
async function ghiKhoa({ id, den, lyDo, nguoi }) {
  const now = getNow();
  const tx = await db.beginTransaction();
  try {
    const kh = await tx.queryOne('SELECT phone FROM pos_customers WHERE id = ?', [id]);
    if (!kh || !coTaiKhoan(kh.phone)) { await tx.rollback(); return { loi: 'DA_XOA' }; }
    await tx.run('UPDATE pos_customers SET phien_so = COALESCE(phien_so, 0) + 1, updated_at = ? WHERE id = ?', [now, id]);
    await tx.run("INSERT INTO pos_khoa_khach (khach_id, viec, den, ly_do, nguoi, luc) VALUES (?, 'khoa', ?, ?, ?, ?)", [id, den, lyDo, nguoi, now]);
    await tx.commit();
    return {};
  } catch (err) {
    try { await tx.rollback(); } catch { /* đã đóng */ }
    throw err;
  }
}

/** Mở: chèn dòng 'mo' CHỈ KHI đang khoá (điều kiện trong câu ghi — hai lần bấm cùng lúc chỉ một dòng). → true | false (không đang khoá). */
async function ghiMo({ id, lyDo, nguoi }) {
  const now = getNow();
  const kq = await db.run(`INSERT INTO pos_khoa_khach (khach_id, viec, den, ly_do, nguoi, luc)
    SELECT kk.khach_id, 'mo', NULL, ?, ?, ? FROM pos_khoa_khach kk WHERE kk.khach_id = ? AND ${DK_DANG_KHOA('kk.khach_id')}`, [lyDo, nguoi, now, id, now]);
  return kq.changes === 1;
}

/** Dòng 'xoa' (sau khi xoaTaiKhoan đã xoá — giao dịch riêng). */
const ghiXoa = ({ id, lyDo, nguoi }) => db.run("INSERT INTO pos_khoa_khach (khach_id, viec, den, ly_do, nguoi, luc) VALUES (?, 'xoa', NULL, ?, ?, ?)",
  [id, lyDo, nguoi, getNow()]);

/** Lịch sử khoá của khách, mới nhất trước (chỉ cửa chủ quán). */
const lichSu = (id) => db.query('SELECT id, viec, den, ly_do, nguoi, luc FROM pos_khoa_khach WHERE khach_id = ? ORDER BY id DESC LIMIT 50', [id]);

module.exports = { CAU_APP, CAU_ME, khoaTaiKhoan, khoaTaiKhoanSdt, dsDangKhoa, traKhoaApp, chanKhoa, ghiKhoa, ghiMo, ghiXoa, lichSu };
