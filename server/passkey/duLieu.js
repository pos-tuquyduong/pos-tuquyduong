/**
 * FACEID-1 — đọc / ghi máy khách đã bật Face ID / vân tay (bảng pos_kh_passkey, bước 110). MỘT chỗ cho cửa App (routes/kh/passkey.js) và quầy (duong.js).
 * - Bật / tắt / gỡ ghi MỘT dòng pos_nhat_ky_pin (sổ PIN + mật khẩu App sẵn có) trong CÙNG giao dịch: passkey_bat | passkey_tat (khách, nguoi 'app_kh') |
 *   passkey_go (quán, nguoi = tên đăng nhập); ly_do = tên máy.
 * - Dùng một lần: đăng nhập chỉ nhận thử thách phát SAU thử thách đã dùng gần nhất của khoá (thach_luc) — điều kiện nằm NGAY trong câu ghi, hai yêu cầu
 *   cùng lúc thì một cái thua.
 * - Câu thêm máy tự mang điều kiện "khách còn, chưa xoá tài khoản, vẫn đúng phiên lúc xin" — khách xoá tài khoản / đổi mật khẩu giữa chừng thì không thêm (soát vòng 1).
 * - Đổi / xoá mật khẩu KHÔNG xoá khoá (như app ngân hàng — kế hoạch chủ quán duyệt 25.12); khoá tài khoản chặn ở cửa đăng nhập; xoá tài khoản xoá hẳn.
 */
const { query, queryOne, beginTransaction } = require('../database');
const { getNow, TIEN_TO_XOA_TK } = require('../utils/helpers');
const { PASSKEY } = require('./tinh');

async function trongGd(viec) {
  const tx = await beginTransaction();
  try {
    const kq = await viec(tx);
    if (kq) await tx.commit(); else await tx.rollback();
    return kq;
  } catch (err) {
    try { await tx.rollback(); } catch { /* đã đóng */ }
    throw err;
  }
}
const ghiSo = (tx, khachId, viec, tenMay, nguoi, now) => tx.run(
  'INSERT INTO pos_nhat_ky_pin (phone, viec, ly_do, nguoi, luc) SELECT phone, ?, ?, ?, ? FROM pos_customers WHERE id = ?', [viec, tenMay, nguoi, now, khachId]);

/** Danh sách máy của khách (không mã khoá, không khoá công khai). */
const dsMay = (khachId) => query('SELECT id, ten_may, bat_luc, dung_luc FROM pos_kh_passkey WHERE khach_id = ? ORDER BY id', [khachId]);
const dsKhoa = (khachId) => query('SELECT ma_khoa, truyen FROM pos_kh_passkey WHERE khach_id = ? ORDER BY id', [khachId]);
const theoMa = (maKhoa) => queryOne('SELECT * FROM pos_kh_passkey WHERE ma_khoa = ?', [maKhoa]);

/** Thêm máy → { id, ten_may, bat_luc, dung_luc } | null (đủ MAY_TOI_DA máy, mã khoá đã có, tài khoản vừa xoá / đổi phiên `pv` — điều kiện trong câu ghi). */
const themMay = (khachId, { pv, maKhoa, khoaCongKhai, dem, truyen, tenMay }) => trongGd(async (tx) => {
  const now = getNow();
  const r = await tx.run(`INSERT INTO pos_kh_passkey (khach_id, ma_khoa, khoa_cong_khai, dem, truyen, ten_may, bat_luc)
    SELECT ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM pos_kh_passkey WHERE khach_id = ?) < ?
      AND NOT EXISTS (SELECT 1 FROM pos_kh_passkey WHERE ma_khoa = ?)
      AND EXISTS (SELECT 1 FROM pos_customers WHERE id = ? AND phone NOT LIKE ? AND COALESCE(phien_so, 0) = ?)`,
  [khachId, maKhoa, khoaCongKhai, dem, truyen, tenMay, now, khachId, PASSKEY.MAY_TOI_DA, maKhoa, khachId, TIEN_TO_XOA_TK + '%', pv]);
  if (r.changes !== 1) return null;
  await ghiSo(tx, khachId, 'passkey_bat', tenMay, 'app_kh', now);
  return tx.queryOne('SELECT id, ten_may, bat_luc, dung_luc FROM pos_kh_passkey WHERE ma_khoa = ?', [maKhoa]);
});

/** Ghi lần đăng nhập đúng: thử thách phải mới hơn lần dùng trước → true | false (đã dùng). */
const ghiDung = (id, { dem, thachLuc }) => trongGd(async (tx) => (await tx.run(
  'UPDATE pos_kh_passkey SET dem = ?, thach_luc = ?, dung_luc = ? WHERE id = ? AND thach_luc < ?', [dem, thachLuc, getNow(), id, thachLuc])).changes === 1);

/** Quán gỡ máy → đăng xuất App ở mọi máy: máy bị mất đang mở sẵn App thì gạt bật lại được ngay (bật không hỏi mật khẩu — chủ quán 25.12 21:18). */
const dangXuatHet = (tx, khachId) => tx.run('UPDATE pos_customers SET phien_so = COALESCE(phien_so, 0) + 1 WHERE id = ?', [khachId]);

/** Xoá một máy của ĐÚNG khách → { ma_khoa } | null (không có / của khách khác). viec: passkey_tat (khách, giữ phiên) | passkey_go (quán, đăng xuất hết). */
const xoaMay = (khachId, id, { viec, nguoi }) => trongGd(async (tx) => {
  const m = await tx.queryOne('SELECT ma_khoa, ten_may FROM pos_kh_passkey WHERE id = ? AND khach_id = ?', [id, khachId]);
  if (!m || (await tx.run('DELETE FROM pos_kh_passkey WHERE id = ? AND khach_id = ?', [id, khachId])).changes !== 1) return null;
  await ghiSo(tx, khachId, viec, m.ten_may, nguoi, getNow());
  if (viec === 'passkey_go') await dangXuatHet(tx, khachId);
  return { ma_khoa: m.ma_khoa };
});

/** Quầy "Xoá mật khẩu App" + gỡ luôn mọi máy đang bật, trong giao dịch `tx` của người gọi → số máy đã gỡ. Mỗi máy một dòng sổ passkey_go. */
const goHetMay = async (tx, khachId, nguoi) => {
  const ds = await tx.query('SELECT id, ten_may FROM pos_kh_passkey WHERE khach_id = ? ORDER BY id', [khachId]);
  for (const m of ds) {
    await tx.run('DELETE FROM pos_kh_passkey WHERE id = ? AND khach_id = ?', [m.id, khachId]);
    await ghiSo(tx, khachId, 'passkey_go', m.ten_may, nguoi, getNow());
  }
  if (ds.length) await dangXuatHet(tx, khachId);   // cả khi khách không còn mật khẩu (câu xoá mật khẩu không tăng phiên)
  return ds.length;
};

// Khôi phục sao lưu thay cả danh sách khách (mọi chế độ): khoá trỏ theo khach_id nên chỉ giữ khi mã khách đó VẪN là đúng SĐT cũ — không thì mở nhầm tài khoản người khác.
// Chụp TRƯỚC khi chép, đối chiếu SAU, cùng giao dịch. Bảng chưa có (bước 110 hỏng) → bỏ qua, không làm hỏng lần cứu dữ liệu.
const chupChu = async (tx) => { try { return await tx.query('SELECT k.id, k.khach_id, c.phone FROM pos_kh_passkey k LEFT JOIN pos_customers c ON c.id = k.khach_id'); } catch (e) { if (/no such table/i.test(e.message)) return []; throw e; } };
const boMayDoiChu = async (tx, truoc) => {
  for (const k of truoc) await tx.run('DELETE FROM pos_kh_passkey WHERE id = ? AND NOT EXISTS (SELECT 1 FROM pos_customers WHERE id = ? AND phone = ?)', [k.id, k.khach_id, k.phone]);
};

module.exports = { dsMay, dsKhoa, theoMa, themMay, ghiDung, xoaMay, goHetMay, chupChu, boMayDoiChu };
