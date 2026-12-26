/**
 * DOC-BAO-CAO-1 — khoá riêng `cmk_` của máy chủ app Chi Mai + nhật ký mỗi lần đọc (bảng bước 110).
 * Khoá thật chỉ hiện MỘT lần trong câu trả lời tạo; CSDL chỉ giữ băm SHA-256. Tạo khoá mới = thu hồi khoá cũ trong CÙNG giao dịch (tx của cửa,
 * nk.ghi — Nhật ký Cài đặt); chỉ mục duy nhất một phần (bước 110) giữ "tối đa một khoá đang dùng" kể cả khi hai giao dịch chen nhau.
 * Không ghi khoá, băm hay tiêu đề Authorization ra log ở đâu cả.
 */
const crypto = require('crypto');
const { query, queryOne, run } = require('../database');
const { getNow } = require('../utils/helpers');

const TIEN_TO = 'cmk_';
const NHAT_KY_HIEN = 50;   // số dòng nhật ký thẻ "Kết nối Chi Mai" hiện

const bam = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');

/** Trạng thái cho chủ quán — KHÔNG có băm. */
async function trangThai() {
  const d = await queryOne('SELECT tao_luc, tao_boi FROM pos_chimai_khoa WHERE thu_hoi_luc IS NULL');
  return d ? { co_khoa: true, tao_luc: d.tao_luc, tao_boi: d.tao_boi } : { co_khoa: false };
}

/** Tạo khoá mới trong giao dịch tx (thu hồi khoá đang dùng trước). Trả chuỗi khoá — chỉ hiện một lần. */
async function taoKhoa(tx, nguoi) {
  const khoa = TIEN_TO + crypto.randomBytes(32).toString('base64url');
  const luc = getNow();
  await tx.run('UPDATE pos_chimai_khoa SET thu_hoi_luc = ?, thu_hoi_boi = ? WHERE thu_hoi_luc IS NULL', [luc, nguoi]);
  await tx.run('INSERT INTO pos_chimai_khoa (ma_bam, tao_luc, tao_boi) VALUES (?, ?, ?)', [bam(khoa), luc, nguoi]);
  return khoa;
}

/** Thu hồi khoá đang dùng (trong tx). true nếu có khoá để thu hồi. */
const thuHoi = async (tx, nguoi) => (await tx.run('UPDATE pos_chimai_khoa SET thu_hoi_luc = ?, thu_hoi_boi = ? WHERE thu_hoi_luc IS NULL', [getNow(), nguoi])).changes === 1;

/** Ảnh chụp cho Nhật ký Cài đặt: chỉ băm khoá đang dùng dưới tên bí mật `khoa_chi_mai` → sổ ghi "đã đổi" / "đã xoá", không bao giờ giá trị. */
async function chup(tx) {
  const d = await tx.queryOne('SELECT ma_bam FROM pos_chimai_khoa WHERE thu_hoi_luc IS NULL');
  return { khoa_chi_mai: { ten: 'khoa_chi_mai', cot: { khoa_chi_mai: d?.ma_bam ?? null } } };
}

/** Khoá gửi lên (đã bỏ chữ Bearer) → { id } của khoá đang dùng, hoặc null. So băm bằng phép so thời gian không đổi. */
async function khoaDung(chuoi) {
  if (typeof chuoi !== 'string' || !chuoi.startsWith(TIEN_TO)) return null;
  const d = await queryOne('SELECT id, ma_bam FROM pos_chimai_khoa WHERE thu_hoi_luc IS NULL');
  const a = Buffer.from(bam(chuoi), 'hex');
  const b = Buffer.from(/^[0-9a-f]{64}$/.test(d?.ma_bam || '') ? d.ma_bam : bam(''), 'hex');
  return crypto.timingSafeEqual(a, b) && d ? { id: Number(d.id) } : null;
}

/** Một dòng nhật ký cho một lần đọc thành công. */
const ghiNhatKy = ({ khoaId, cua, tu, den, trang, soDong, ip }) => run(
  'INSERT INTO pos_chimai_nhat_ky (luc, khoa_id, cua, tu, den, trang, so_dong, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
  [getNow(), khoaId, cua, tu ?? null, den ?? null, trang, soDong, ip ?? null]);

/** Nhật ký gần nhất cho thẻ — mới trước, không mã khoá. */
const nhatKy = () => query(`SELECT luc, cua, tu, den, trang, so_dong, ip FROM pos_chimai_nhat_ky ORDER BY id DESC LIMIT ${NHAT_KY_HIEN}`);

module.exports = { TIEN_TO, bam, trangThai, taoKhoa, thuHoi, chup, khoaDung, ghiNhatKy, nhatKy };
