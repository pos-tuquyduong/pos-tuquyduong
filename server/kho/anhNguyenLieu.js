/**
 * KHO-THE-1 E1 — một ảnh nhận diện / nguyên liệu (bảng kho_anh_nguyen_lieu, bước 043; khuôn anhPhieu.js). Kiểu kiểm theo BYTE ĐẦU (utils/anhMon loaiAnh
 * — không tin đuôi / Content-Type); cỡ chặn ở bộ đọc thân (duongThe.js, GIOI_HAN_ANH_NGUYEN_LIEU). Ghi = chủ / quản lý; xem = mọi vai trò (nhận diện).
 */
const crypto = require('crypto');
const { loaiAnh, DO_DAI_PHIEN_BAN } = require('../utils/anhMon');

const loi = (http, code, error) => ({ loi: [http, { error, code }] });
const coNguyenLieu = async (csdl, id) => !!(await csdl.queryOne('SELECT id FROM kho_nguyen_lieu WHERE id = ?', [id]));

/** Lưu / thay ảnh — MỘT dòng mỗi nguyên liệu (khoá chính), thay ảnh không sinh dòng thứ hai. */
async function luu(tx, id, buf, { nguoi, luc }) {
  const kieu = Buffer.isBuffer(buf) ? loaiAnh(buf) : null;
  if (!kieu) return loi(400, 'ANH_KHONG_HOP_LE', 'Ảnh phải là JPEG, PNG hoặc WebP thật');
  if (!(await coNguyenLieu(tx, id))) return loi(404, 'KHONG_THAY', 'Không thấy nguyên liệu');
  const phienBan = crypto.createHash('sha256').update(buf).digest('hex').slice(0, DO_DAI_PHIEN_BAN);
  await tx.run(`INSERT INTO kho_anh_nguyen_lieu (nguyen_lieu_id, kieu, du_lieu, co, phien_ban, nguoi, sua_luc) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(nguyen_lieu_id) DO UPDATE SET kieu = excluded.kieu, du_lieu = excluded.du_lieu, co = excluded.co, phien_ban = excluded.phien_ban,
    nguoi = excluded.nguoi, sua_luc = excluded.sua_luc`, [id, kieu, buf.toString('base64'), buf.length, phienBan, nguoi, luc]);
  return { anh: phienBan, co: buf.length };
}

const doc = (csdl, id) => csdl.queryOne('SELECT kieu, du_lieu, phien_ban FROM kho_anh_nguyen_lieu WHERE nguyen_lieu_id = ?', [id]);
const xoa = (tx, id) => tx.run('DELETE FROM kho_anh_nguyen_lieu WHERE nguyen_lieu_id = ?', [id]);
/** Nguyên liệu vừa xoá hẳn (cùng giao dịch) → dọn ảnh (chỉ khi nguyên liệu không còn — như quyCach.donMoCoi). */
const donMoCoi = (tx, id) => tx.run('DELETE FROM kho_anh_nguyen_lieu WHERE nguyen_lieu_id = ? AND NOT EXISTS (SELECT 1 FROM kho_nguyen_lieu WHERE id = ?)', [id, id]);
/** Map id nguyên liệu → phiên bản ảnh (chỉ cột nhỏ, không kéo byte). Bảng hỏng → rỗng + log: Tồn kho không được chết vì ảnh. */
async function phienBan(csdl) {
  try { return new Map((await csdl.query('SELECT nguyen_lieu_id, phien_ban FROM kho_anh_nguyen_lieu')).map((r) => [Number(r.nguyen_lieu_id), r.phien_ban])); } catch (e) {
    console.error('phienBan ảnh nguyên liệu (bỏ ảnh):', e.message);
    return new Map();
  }
}

module.exports = { coNguyenLieu, luu, doc, xoa, donMoCoi, phienBan };
