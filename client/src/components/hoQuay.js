/**
 * DONVI-1b — nhịp quầy phía màn hình: báo máy chủ "máy này đang mở, giỏ trống / có món" 30 giây một lần và NGAY khi giỏ đổi trống ↔ có món; nhận về hộ
 * đang bán + tông màu + đang chờ đổi. Máy chủ quyết đổi hộ (server/ho/doi.js) — màn chỉ hiện. Hỏi không được → giữ hộ / màu nhận được lần cuối.
 * Mã máy sống theo lần mở trang (không lưu: hai tab nhân đôi mà chung mã thì giỏ của tab này bị tab kia báo "trống").
 */
import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { datBan } from '../utils/banMoi.js';
import { tenDai } from '../utils/tenHo';

const NHIP_HO_MS = 30000;
const maMay = `q${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
const CHUA_BIET = { nhieu_ho: false };

let giu = CHUA_BIET;      // trả lời gần nhất của máy chủ
let coGio = false;
let chuoi = Promise.resolve();
const nghe = new Set();
const ngheDoi = new Set();   // DONVI-1c: màn số liệu đang mở — báo khi quầy sang hộ khác

const dat = (r) => {
  const [cu, moi] = [giu, r].map((x) => (x.nhieu_ho ? x.dang_ban.ho : null));
  giu = r;
  nghe.forEach((f) => f(r));
  if (cu !== null && moi !== null && cu !== moi) ngheDoi.forEach((f) => f());
};

/** DONVI-1c — bộ đếm tăng 1 mỗi lần quầy ĐỔI hộ (0 lúc mở màn). Đặt vào deps của câu tải: số liệu theo hộ mới, không tải thừa lần nào. */
export function useDoiHo() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const f = () => setN((x) => x + 1);
    ngheDoi.add(f);
    return () => { ngheDoi.delete(f); };
  }, []);
  return n;
}

/** Gửi một nhịp. Nối đuôi nhau: nhịp "giỏ trống" gửi trước không được tới máy chủ SAU nhịp "có món". */
export function guiNhip() {
  chuoi = chuoi.then(async () => {
    try { dat(await api.post('/ho/nhip', { may: maMay, co_gio: coGio })); } catch { /* mất mạng / máy chủ bận: giữ như cũ, nhịp sau hỏi lại — dải mất kết nối đã có chỗ khác báo */ }
  });
  return chuoi;
}

/** Màn Bán hàng báo giỏ trống / có món — chỉ gửi khi ĐỔI. */
export function datCoGio(co) {
  if (co === coGio) return;
  coGio = co;
  datBan('gio', co);   // BAN-MOI-1: còn giỏ dở thì trang không tự tải lại
  if (nghe.size) guiNhip();
}

/** Layout gắn một lần: nghe + chạy nhịp. → hàm gỡ (đăng xuất: về "chưa biết" để người sau không thấy màu cũ). */
export function chayNhip(f) {
  nghe.add(f);
  guiNhip();
  const h = setInterval(guiNhip, NHIP_HO_MS);
  return () => { clearInterval(h); nghe.delete(f); if (!nghe.size) giu = CHUA_BIET; };
}

/** Đang chờ đổi quá lâu vì còn giỏ dở → câu nhắc; chưa tới mức nhắc → ''. */
export const cauChoDoi = (r) => (r?.cho_doi?.qua_tran
  ? `Đã tới giờ đổi sang ${tenDai(r.cho_doi.ten)} từ ${String(r.cho_doi.tu_luc || '').slice(11, 16)} — in hoặc xoá giỏ đang dở để máy đổi` : '');
