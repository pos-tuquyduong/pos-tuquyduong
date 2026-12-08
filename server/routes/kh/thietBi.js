/**
 * THONG-BAO-1 — cửa App KH "máy nhận thông báo" (hợp đồng HOP_DONG_API_KH.md; route khai ở kh/index.js SAU xacThucKhach — bài thử hợp đồng quét file đó):
 *   GET    /thiet-bi/khoa-web   → { khoa_cong_khai: <VAPID công khai> | null }   (null = quán chưa cài Web Push)
 *   POST   /thiet-bi            { loai: 'apns' | 'webpush', token? | subscription?, ten_may?, cho_phep? } → { id }
 *   DELETE /thiet-bi/:id        → { da_xoa: true }; máy không phải của khách token → 404 KHONG_TIM_THAY
 * Khách LUÔN từ token (req.khach) — khach_id / sdt trong thân bị bỏ qua. Công tắc tb_bat tắt → cả ba cửa 404 KHONG_TIM_THAY (như cửa lạ).
 * Endpoint Web Push chỉ nhận https:// tới DANH SÁCH TRẮNG dịch vụ đẩy (chủ quán duyệt 01.12) — chặn gửi tới địa chỉ nội bộ / IP (SSRF).
 * Token / endpoint / khoá máy KHÔNG trả ra câu trả lời nào.
 */
const { run, beginTransaction } = require('../../database');
const { getNow } = require('../../utils/helpers');
const { docCaiDat } = require('../../utils/thongBao');
const { khoaWeb } = require('../../utils/khoaThongBao');
const { bao, loiMayChu } = require('./loi');

const TOI_DA_MAY = 10;          // mỗi khách; máy thứ 11 → gỡ máy dùng cũ nhất
const TEN_MAY_TOI_DA = 40;      // ký tự
const ENDPOINT_TOI_DA = 1000;
const DICH_VU_DAY = ['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'web.push.apple.com'];   // Chrome / Firefox / Safari
const DUOI_DICH_VU_DAY = ['.notify.windows.com'];   // Edge (WNS: <máy>.notify.windows.com)

const hostDay = (h) => DICH_VU_DAY.includes(h) || DUOI_DICH_VU_DAY.some((d) => h.endsWith(d) && h.length > d.length);
function endpointHopLe(s) {
  if (typeof s !== 'string' || s.length > ENDPOINT_TOI_DA) return false;
  let u; try { u = new URL(s); } catch { return false; }
  return u.protocol === 'https:' && !u.username && !u.password && !u.port && hostDay(u.hostname);
}
const b64 = (s, n) => typeof s === 'string' && /^[A-Za-z0-9_-]+={0,2}$/.test(s) && Buffer.from(s, 'base64url').length === n;

/** Subscription Web Push { endpoint, keys: { p256dh, auth } } → { dia_chi, p256dh, auth } | null. MỘT hàm kiểm cho máy khách (docMay)
 *  và máy nhân viên (server/thong_bao_nv — THONG-BAO-POS-1): cùng danh sách trắng dịch vụ đẩy. */
function docWebPush(s) {
  if (!s || typeof s !== 'object' || !endpointHopLe(s.endpoint) || !s.keys || typeof s.keys !== 'object') return null;
  const { p256dh, auth } = s.keys;
  if (!b64(p256dh, 65) || Buffer.from(p256dh, 'base64url')[0] !== 4 || !b64(auth, 16)) return null;
  return { dia_chi: s.endpoint, p256dh, auth };
}

/** Thân POST → { loai, dia_chi, p256dh, auth, ten_may, cho_phep } hoặc null (400). */
function docMay(b) {
  const cp = b.cho_phep;
  if (cp !== undefined && (cp === null || typeof cp !== 'object' || typeof cp.don_san_sang !== 'boolean')) return null;
  if (b.ten_may !== undefined && b.ten_may !== null && (typeof b.ten_may !== 'string' || [...b.ten_may].length > TEN_MAY_TOI_DA)) return null;
  const chung = { ten_may: (b.ten_may || '').trim() || null, cho_phep: cp && cp.don_san_sang === false ? 0 : 1 };
  if (b.loai === 'apns') {
    if (typeof b.token !== 'string' || !/^[0-9a-fA-F]{64,200}$/.test(b.token)) return null;
    return { ...chung, loai: 'apns', dia_chi: b.token.toLowerCase(), p256dh: null, auth: null };
  }
  if (b.loai === 'webpush') {
    const w = docWebPush(b.subscription);
    return w && { ...chung, loai: 'webpush', ...w };
  }
  return null;
}

/** Gộp trùng theo (loai, dia_chi) + chuyển chủ sang khách token + giữ tối đa TOI_DA_MAY máy — MỘT giao dịch. → id */
async function ghiMay(khachId, m) {
  const tx = await beginTransaction();
  try {
    const now = getNow();
    await tx.run(`INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, p256dh, auth, ten_may, cho_phep, luc_tao, luc_dung) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (loai, dia_chi) DO UPDATE SET khach_id = excluded.khach_id, p256dh = excluded.p256dh, auth = excluded.auth,
        ten_may = excluded.ten_may, cho_phep = excluded.cho_phep, luc_dung = excluded.luc_dung`,
    [khachId, m.loai, m.dia_chi, m.p256dh, m.auth, m.ten_may, m.cho_phep, now, now]);
    const { id } = await tx.queryOne('SELECT id FROM tb_thiet_bi WHERE loai = ? AND dia_chi = ?', [m.loai, m.dia_chi]);
    await tx.run(`DELETE FROM tb_thiet_bi WHERE id IN (SELECT id FROM tb_thiet_bi WHERE khach_id = ? AND id <> ?
      ORDER BY luc_dung DESC, id DESC LIMIT -1 OFFSET ?)`, [khachId, id, TOI_DA_MAY - 1]);
    await tx.commit();
    return Number(id);
  } catch (e) {
    await tx.rollback();
    throw e;
  }
}

/** Bọc cửa: công tắc tắt → 404 như cửa lạ; lỗi → 500 LOI_MAY_CHU. */
const cua = (ten, fn) => async (req, res) => {
  try {
    if (!(await docCaiDat()).bat) return bao(res, 'KHONG_TIM_THAY');
    return await fn(req, res);
  } catch (err) {
    return loiMayChu(res, err, ten);
  }
};

const khoaWebCua = cua('kh thiet-bi khoa-web', async (req, res) => res.json({ success: true, khoa_cong_khai: khoaWeb()?.congKhai ?? null }));

const dangKy = cua('kh thiet-bi', async (req, res) => {
  const m = docMay(req.body || {});
  if (!m) return bao(res, 'YEU_CAU_KHONG_HOP_LE');
  res.json({ success: true, id: await ghiMay(req.khach.id, m) });
});

const go = cua('kh thiet-bi xoa', async (req, res) => {
  const id = Number(req.params.id);
  const r = Number.isInteger(id) && id > 0 ? await run('DELETE FROM tb_thiet_bi WHERE id = ? AND khach_id = ?', [id, req.khach.id]) : { changes: 0 };
  if (r.changes !== 1) return bao(res, 'KHONG_TIM_THAY');
  res.json({ success: true, da_xoa: true });
});

module.exports = { khoaWeb: khoaWebCua, dangKy, go, docWebPush };
