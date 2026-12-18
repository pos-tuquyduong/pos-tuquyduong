// GIOVANG-1 — phép tính thuần của màn Cài đặt › Khuyến mãi › Giờ vàng (GioVang.jsx): đọc cấu hình GET /flash, tích món, "Áp cho các món đã chọn",
// dựng thân PUT /settings. Mỗi món đã tích: { kieu: 'pt' | 'gia', so: chữ trong ô }. Máy chủ kiểm lại hết lúc lưu (settings.js — docMonGia).
import { giaGioVangQuay } from '../../utils/gioVang.js';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const laPt = (so) => /^\d+$/.test(so) && Number(so) >= 1 && Number(so) <= 90;
const laGia = (so) => /^\d+$/.test(so) && Number(so) >= 1;

/** GET /flash data → trạng thái màn. Món đã chọn không có mức riêng (dữ liệu cũ) mang % chung. */
export function docCauHinh(d) {
  const ptChung = Number(d.percent) > 0 ? String(d.percent) : '';
  const chon = {};
  for (const khoa of d.product_keys || []) {
    const m = d.mon_gia?.[khoa];
    chon[khoa] = m?.gia ? { kieu: 'gia', so: String(m.gia) } : { kieu: 'pt', so: m?.pt ? String(m.pt) : ptChung };
  }
  return { enabled: !!d.enabled, start: d.start || '19:00', end: d.end || '20:00', ptChung, chon };
}

/** Nút "Áp cho các món đã chọn": mọi món đang tích → % chung `pt` (chữ). */
export const apPtChung = (st, pt) => ({ ...st, ptChung: pt,
  chon: Object.fromEntries(Object.keys(st.chon).map((k) => [k, { kieu: 'pt', so: pt }])) });

/** Tích / bỏ tích một món — món mới tích mang sẵn % chung. */
export function tichMon(st, khoa) {
  const chon = { ...st.chon };
  if (chon[khoa]) delete chon[khoa];
  else chon[khoa] = { kieu: 'pt', so: st.ptChung };
  return { ...st, chon };
}

/** Giá sau Giờ vàng để hiện ở dòng món (cỡ Thường, giá gốc `gia`); chưa hợp lệ / không giảm → null. */
export function giaSau(gia, o) {
  if (!o) return null;
  if (o.kieu === 'pt') return laPt(o.so) ? giaGioVangQuay(gia, { pt: Number(o.so) }) : null;
  return laGia(o.so) ? giaGioVangQuay(gia, { tru: gia - Number(o.so) }) : null;
}

/** Trạng thái → { settings } (đúng 6 khoá flash_*) hoặc { loi } (chữ cho người dùng). */
export function thanLuu(st) {
  if (st.ptChung !== '' && !laPt(st.ptChung)) return { loi: '% chung phải từ 1 đến 90' };
  if (!HHMM.test(st.start) || !HHMM.test(st.end)) return { loi: 'Giờ không hợp lệ (HH:mm)' };
  if (st.start === st.end) return { loi: 'Giờ bắt đầu và kết thúc không được trùng' };
  const monGia = {};
  for (const [khoa, o] of Object.entries(st.chon)) {
    if (o.kieu === 'pt' ? !laPt(o.so) : !laGia(o.so)) {
      return { loi: o.kieu === 'pt' ? 'Mỗi món: % giảm từ 1 đến 90' : 'Mỗi món: giá còn lại là số nguyên đồng lớn hơn 0' };
    }
    monGia[khoa] = o.kieu === 'pt' ? { pt: Number(o.so) } : { gia: Number(o.so) };
  }
  return { settings: {
    flash_enabled: st.enabled ? 'true' : 'false', flash_start: st.start, flash_end: st.end, flash_percent: st.ptChung || '0',
    flash_product_keys: JSON.stringify(Object.keys(st.chon)), flash_mon_gia: JSON.stringify(monGia),
  } };
}
