/**
 * P17 — khoá trạm in `tram_…`: chủ quán tạo (hiện MỘT lần) / thu hồi ở POS; trạm gửi `Authorization: Tram <khoá>`.
 * Kho chỉ giữ băm SHA-256 trong pos_tram_in (bước 059); so bằng crypto.timingSafeEqual (khuôn utils/khoaSaoLuuPos.js).
 * Khoá trạm chỉ mở cửa /api/pos/in/may/* (routes/in.js) — vé nhân viên không mở được cửa trạm, khoá trạm không mở được cửa nào khác.
 * Trạm hỏi việc mỗi vài giây nên CHỈ đếm lần SAI theo IP (đếm cả lần đúng như khoá sao lưu sẽ chặn oan trạm thật — K5).
 */
const crypto = require('crypto');
const { queryOne, run } = require('../database');
const { getNow } = require('./helpers');

const TIEN_TO = 'tram_';
const SAI_TOI_DA = 10;          // lần sai / cửa sổ / IP
const CUA_SO_PHUT = 10;
const TRAN_MUC = 5000;

const bam = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const sai = new Map();   // ip → { dem, hetHan }

/** IP này đã sai quá SAI_TOI_DA lần trong cửa sổ → true (chặn, kể cả khoá đúng). */
function dangBiChan(ip, now = Date.now()) {
  const m = sai.get(ip);
  if (m && m.hetHan <= now) sai.delete(ip);
  return (sai.get(ip)?.dem || 0) >= SAI_TOI_DA;
}
function ghiSai(ip, now = Date.now()) {
  for (const [k, m] of sai) if (m.hetHan <= now) sai.delete(k);
  const m = sai.get(ip);
  if (m) { m.dem++; return; }
  if (sai.size >= TRAN_MUC) sai.delete(sai.keys().next().value);
  sai.set(ip, { dem: 1, hetHan: now + CUA_SO_PHUT * 60 * 1000 });
}

/**
 * Tạo khoá mới = thay khoá cũ. Trả chuỗi khoá — chỉ hiện một lần. `bat_tu` (đơn App trả từ lúc này mới tự vào hàng đợi) đặt lại khi CHƯA có khoá
 * đang dùng (lần đầu, hoặc sau thu hồi — đơn App trả lúc trạm thu hồi đã in qua trình duyệt, không in bù); thay khoá đang dùng → giữ mốc cũ
 * (đơn App trả lúc trạm tắt vẫn in khi trạm bật lại).
 */
async function taoKhoa(nguoi, q = { run }) {
  const khoa = TIEN_TO + crypto.randomBytes(32).toString('base64url');
  const now = getNow();
  await q.run(`INSERT INTO pos_tram_in (id, ma_bam, tao_luc, tao_boi, bat_tu) VALUES (1, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET ma_bam = excluded.ma_bam, tao_luc = excluded.tao_luc, tao_boi = excluded.tao_boi,
      bat_tu = CASE WHEN pos_tram_in.ma_bam IS NULL THEN excluded.bat_tu ELSE pos_tram_in.bat_tu END`, [bam(khoa), now, nguoi, now]);
  return khoa;
}

/** Thu hồi: xoá băm (cấu hình máy giữ lại). true nếu có khoá để thu hồi. */
const thuHoiKhoa = async (q = { run }) => (await q.run('UPDATE pos_tram_in SET ma_bam = NULL WHERE id = 1 AND ma_bam IS NOT NULL')).changes === 1;

/** So khoá gửi lên với băm đang giữ, thời gian không đổi. Không có khoá đang dùng vẫn so với băm giả. */
async function khoaDung(chuoi) {
  const r = await queryOne('SELECT ma_bam FROM pos_tram_in WHERE id = 1');
  const coKhoa = /^[0-9a-f]{64}$/.test(r?.ma_bam || '');
  const a = Buffer.from(bam(chuoi), 'hex');
  const b = Buffer.from(coKhoa ? r.ma_bam : bam(''), 'hex');
  return crypto.timingSafeEqual(a, b) && coKhoa && typeof chuoi === 'string' && chuoi.startsWith(TIEN_TO);
}

module.exports = { TIEN_TO, SAI_TOI_DA, taoKhoa, thuHoiKhoa, khoaDung, dangBiChan, ghiSai };
