/**
 * DONVI-1b — nhịp quầy phía màn hình: báo máy chủ "máy này đang mở, giỏ trống / có món" 30 giây một lần và NGAY khi giỏ đổi trống ↔ có món; nhận về hộ
 * đang bán + tông màu + đang chờ đổi. Máy chủ quyết đổi hộ (server/ho/doi.js) — màn chỉ hiện. Hỏi không được → giữ hộ / màu nhận được lần cuối.
 * Mã máy sống theo lần mở trang (không lưu: hai tab nhân đôi mà chung mã thì giỏ của tab này bị tab kia báo "trống").
 */
import { hoApi } from './api';

const NHIP_HO_MS = 30000;
const maMay = `q${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
const CHUA_BIET = { nhieu_ho: false };

let giu = CHUA_BIET;      // trả lời gần nhất của máy chủ
let coGio = false;
let chuoi = Promise.resolve();
const nghe = new Set();

const dat = (r) => { giu = r; nghe.forEach((f) => f(r)); };

/** Gửi một nhịp. Nối đuôi nhau: nhịp "giỏ trống" gửi trước không được tới máy chủ SAU nhịp "có món". */
export function guiNhip() {
  chuoi = chuoi.then(async () => {
    try { dat(await hoApi.nhip({ may: maMay, co_gio: coGio })); } catch { /* mất mạng / máy chủ bận: giữ như cũ, nhịp sau hỏi lại — dải mất kết nối đã có chỗ khác báo */ }
  });
  return chuoi;
}

/** Màn Bán hàng báo giỏ trống / có món — chỉ gửi khi ĐỔI. */
export function datCoGio(co) {
  if (co === coGio) return;
  coGio = co;
  if (nghe.size) guiNhip();
}

/** Layout gắn một lần: nghe + chạy nhịp. → hàm gỡ (đăng xuất: về "chưa biết" để người sau không thấy màu cũ). */
export function chayNhip(f) {
  nghe.add(f);
  guiNhip();
  const h = setInterval(guiNhip, NHIP_HO_MS);
  return () => { clearInterval(h); nghe.delete(f); if (!nghe.size) giu = CHUA_BIET; };
}

/** Tên trên dải: luôn đủ chữ "HỘ KINH DOANH …" (chủ quán 25.12), dù ô tên chỉ gõ "Sami 15". */
export const tenDai = (ten) => { const t = String(ten || '').trim(); return (/^hộ kinh doanh(\s|$)/i.test(t) ? t : `Hộ kinh doanh ${t}`).toUpperCase(); };

/** Đang chờ đổi quá lâu vì còn giỏ dở → câu nhắc; chưa tới mức nhắc → ''. */
export const cauChoDoi = (r) => (r?.cho_doi?.qua_tran
  ? `Đã tới giờ đổi sang ${tenDai(r.cho_doi.ten)} từ ${String(r.cho_doi.tu_luc || '').slice(11, 16)} — in hoặc xoá giỏ đang dở để máy đổi` : '');
