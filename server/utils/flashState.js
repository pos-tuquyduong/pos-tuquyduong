/**
 * Flash sale — trạng thái dùng chung (F1/F2).
 * MỘT NGUỒN logic cho cả API đọc (routes/flash.js) lẫn luồng bán (routes/orders.js)
 * → hai nơi không bao giờ tính khác nhau. Giờ so theo GIỜ VIỆT NAM (getNow trả +7).
 * GIOVANG-1: mức TỪNG MÓN ở khoá flash_mon_gia `{ "<type_id>": { pt } | { gia } }` (pt = % 1–90, gia = giá còn lại cỡ Thường). Món trong danh sách
 * không có mục (dữ liệu cũ) → mang flash_percent như trước. mon_gia đọc ra: `{ pt, goc }` | `{ gia, tru, goc }` — tru = giá gốc HIỆN TẠI − giá còn lại
 * (> 0, không thì null = món không giảm); giá Giờ vàng một dòng do giaGioVang (giaHang.js) tính từ mức này.
 */

const { giaGioVang } = require('./giaHang');

const FLASH_KEYS = ['flash_enabled', 'flash_start', 'flash_end', 'flash_percent', 'flash_product_keys', 'flash_mon_gia'];
const KHOA_MON = /^.+_.+$/;
const PT_TOI_DA = 90;
const MUC_TOI_DA = 500;

function isValidHHmm(s) {
  return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
}

/** Đang trong khung giờ flash? [start, end) — gồm mốc đầu, không gồm mốc cuối. Hỗ trợ qua nửa đêm. */
function computeIsFlashNow(enabled, start, end, nowHHmm) {
  if (!enabled) return false;
  if (!isValidHHmm(start) || !isValidHHmm(end)) return false;
  if (start === end) return false;
  if (start < end) return nowHHmm >= start && nowHHmm < end;
  return nowHHmm >= start || nowHHmm < end;
}

/** Một mục mức → { pt } | { gia }; sai (không đúng MỘT trong hai, pt ngoài 1–90, gia không nguyên ≥ 1) → null. */
function chuanMuc(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m) || Object.keys(m).length !== 1) return null;
  if (Number.isInteger(m.pt) && m.pt >= 1 && m.pt <= PT_TOI_DA) return { pt: m.pt };
  if (Number.isInteger(m.gia) && m.gia >= 1) return { gia: m.gia };
  return null;
}

/**
 * Chữ của khoá flash_mon_gia → Map khoá món → { pt } | { gia }. chat = true (cổng lưu): sai dạng / một mục sai / quá MUC_TOI_DA → null.
 * chat = false (đọc — phòng vệ lớp 2 cho dữ liệu khôi phục / nhập tay): bỏ mục sai, chữ hỏng → Map rỗng.
 */
function docMonGia(chu, chat) {
  let o;
  try { o = JSON.parse(chu); } catch { o = null; }
  const ra = new Map();
  if (!o || typeof o !== 'object' || Array.isArray(o)) return chat ? null : ra;
  const ds = Object.entries(o);
  if (chat && ds.length > MUC_TOI_DA) return null;
  for (const [khoa, m] of ds) {
    const c = KHOA_MON.test(khoa) ? chuanMuc(m) : null;
    if (c) ra.set(khoa, c);
    else if (chat) return null;
  }
  return ra;
}

/** Mức dùng được = giá Giờ vàng cỡ Thường thấp hơn hẳn giá gốc và > 0 đ (CÙNG giaGioVang với đơn — luật an toàn chủ quán duyệt 18.12) — MỘT vị từ
 *  cho co_giam và mọi chỗ liệt kê món Giờ vàng. Món chưa có giá gốc (khoá lạ / giá 0) → không dùng được. */
const dungDuoc = (m) => !!m && giaGioVang(m.goc, m) != null;
/** % giảm của mức so với giá cỡ Thường: pt, hoặc tru / goc làm tròn (cùng cách uu_dai.pt của App). */
const ptMuc = (m) => (m.pt > 0 ? m.pt : m.tru > 0 && m.goc > 0 ? Math.round((m.tru * 100) / m.goc) : 0);

/** Giá gốc cỡ Thường theo khoá món `type_id` (món đang bán đè món đã tắt cùng khoá). */
async function giaGocTheoKhoa(query) {
  const rows = await query(`SELECT sx_product_type, sx_product_id, price FROM pos_products
    WHERE sx_product_type IS NOT NULL AND sx_product_id IS NOT NULL ORDER BY is_active ASC, id ASC`);
  return new Map(rows.map((r) => [`${r.sx_product_type}_${r.sx_product_id}`, Number(r.price) > 0 ? Number(r.price) : null]));
}

/**
 * Đọc cấu hình flash từ pos_settings + tính trạng thái hiện tại.
 * @param {Function} query - hàm query(sql, params) trả mảng row
 * @param {Function} getNow - hàm trả 'YYYY-MM-DDTHH:mm:ss' theo giờ VN
 * @returns {Promise<{enabled,start,end,percent,product_keys,mon_gia,co_giam,is_flash_now,server_time_vn}>}
 */
async function readFlashState(query, getNow) {
  const placeholders = FLASH_KEYS.map(() => '?').join(',');
  const rows = await query(
    `SELECT key, value FROM pos_settings WHERE key IN (${placeholders})`,
    FLASH_KEYS,
  );
  const m = {};
  rows.forEach((r) => (m[r.key] = r.value));

  let productKeys = [];
  try {
    const parsed = JSON.parse(m.flash_product_keys || '[]');
    if (Array.isArray(parsed)) {
      productKeys = parsed.filter((k) => typeof k === 'string' && KHOA_MON.test(k));
    }
  } catch (e) {
    productKeys = [];
  }

  let percent = parseInt(m.flash_percent, 10);
  if (!Number.isFinite(percent) || percent < 1 || percent > PT_TOI_DA) percent = 0;

  const enabled = m.flash_enabled === 'true';
  // GIOVANG-1: mức từng món — đối tượng không prototype (khoá do người cài gõ, kể cả "__proto__", không chạm Object.prototype).
  // Giá gốc (tru / goc — dùng cho dungDuoc, gia_mon, uu_dai_gv_sap) CHỈ đọc khi Giờ vàng BẬT (soát v1): tắt thì không thêm truy vấn ở mỗi đơn /
  // menu; goc null → không mức nào dùng được (co_giam false). Màn Cài đặt chỉ cần pt / gia.
  const rieng = docMonGia(m.flash_mon_gia || '{}', false);
  const goc = enabled && productKeys.length ? await giaGocTheoKhoa(query) : new Map();
  const monGia = Object.create(null);
  for (const khoa of productKeys) {
    const r = rieng.get(khoa) || (percent > 0 ? { pt: percent } : null);
    if (!r) continue;
    const g = goc.get(khoa) ?? null;
    monGia[khoa] = r.pt ? { pt: r.pt, goc: g } : { gia: r.gia, tru: g > r.gia ? g - r.gia : null, goc: g };
  }

  const start = isValidHHmm(m.flash_start) ? m.flash_start : null;
  const end = isValidHHmm(m.flash_end) ? m.flash_end : null;
  const nowHHmm = getNow().slice(11, 16);

  return {
    enabled,
    start,
    end,
    percent,
    product_keys: productKeys,
    mon_gia: monGia,
    co_giam: Object.values(monGia).some(dungDuoc),
    is_flash_now: computeIsFlashNow(enabled, start, end, nowHHmm),
    server_time_vn: nowHHmm,
  };
}

/** Q1 (chủ quán duyệt 18.12): % hiện ở chữ "Giờ vàng giảm X%" = % CAO NHẤT trong các món giảm được; cung = mọi món cùng một %. */
function tomTatPt(f) {
  const ds = Object.values(f.mon_gia || {}).filter(dungDuoc).map(ptMuc);
  return { cao_nhat: ds.length ? Math.max(...ds) : 0, cung: ds.every((p) => p === ds[0]) };
}

module.exports = { readFlashState, computeIsFlashNow, isValidHHmm, docMonGia, dungDuoc, ptMuc, tomTatPt };
