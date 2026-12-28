// THUE-MAU-1 — hàm thuần của ba màn Thuế (không React, có bài thử). Mọi số do máy chủ tính; ở đây chỉ hiện, so hai số, đọc chữ gõ.
export const so = (n) => { const v = Number(n) || 0; return `${v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('vi-VN')}`; };
export const vnd = (n) => `${so(n)}đ`;
export const ngayVNi = (iso) => String(iso || '').slice(0, 10).split('-').reverse().join('/');
export const thangChu = (t) => `Tháng ${Number(t.slice(5))}/${t.slice(0, 4)}`;
/** Câu dưới thanh mốc. Mức "vượt" do máy chủ quyết; từ NHAC_TU % thì nhắc hỏi kế toán trước. */
const NHAC_TU = 80;
export const cauMoc = (d) => (d.vuot ? 'Đã vượt mốc: phải kê khai và nộp thuế, hỏi kế toán ngay.' : d.phan_tram >= NHAC_TU ? 'Sắp tới mốc: hỏi kế toán việc cần chuẩn bị.' : 'Dưới mốc: chỉ báo doanh thu, không phải nộp thuế.');
/** Chữ gõ có dấu chấm → số nguyên; trống → null. */
export const docSo = (s) => { const c = String(s ?? '').replace(/\D/g, ''); return c ? Number(c) : null; };
/** Tỷ lệ phần vạn ↔ chữ: 150 ↔ "1,5". Chữ sai (âm, quá 100, quá hai số lẻ) → null. */
export const chuPt = (v) => String(v / 100).replace('.', ',');
export const docPt = (s) => { const m = /^(\d{1,3})(?:[,.](\d{1,2}))?$/.exec(String(s ?? '').trim()); if (!m) return null; const v = Number(m[1]) * 100 + Number((m[2] || '').padEnd(2, '0') || 0); return v <= 10000 ? v : null; };
export const khoaSo = (d) => `${d.san}|${d.nghe}`;

/** Ô tìm: "15/10" → { ngay, thang } · "tháng 9", "9" → { thang } · trống → null · khác → { loi }. */
export function docTim(chu) {
  const s = String(chu || '').trim().toLowerCase();
  if (!s) return null;
  const m = /^(\d{1,2})\s*[/\-. ]\s*(\d{1,2})$/.exec(s) || /^(?:tháng|thang|t)?\s*()(\d{1,2})$/.exec(s);
  if (!m) return { loi: 'Gõ như 15/10 hoặc tháng 9.' };
  const ngay = m[1] ? Number(m[1]) : null, thang = Number(m[2]);
  return thang >= 1 && thang <= 12 ? { ngay, thang } : { loi: 'Tháng từ 1 tới 12.' };
}

/** Dấu "đã gõ" của từng số, giữ trên máy này theo hộ + năm: { khoá: tiền lúc đánh dấu } — số đổi thì dấu tự mất. */
const khoaMay = (d) => `thue_da_go:${d.ho.id}:${d.nam}`;
export function docDaGo(d) { try { return JSON.parse(localStorage.getItem(khoaMay(d))) || {}; } catch { return {}; } }
export function ghiDaGo(d, v) { try { localStorage.setItem(khoaMay(d), JSON.stringify(v)); } catch { /* máy chặn bộ nhớ: dấu chỉ còn tới khi rời màn */ } }
export const daGoDu = (d, daGo) => d.etax.every((x) => daGo[khoaSo(x)] === x.tien);

/** Vì sao chưa bấm được "Đánh dấu đã nộp" — '' = bấm được. */
export function viSaoChuaNop(d, daGo, tongGo) {
  if (!d.nop_duoc) return `Mở từ 01/01/${d.nam + 1}`;
  if (!daGoDu(d, daGo)) return 'Đánh dấu đủ các số ở trên trước';
  if (tongGo === null) return 'Gõ tổng trên eTax để máy so';
  return tongGo === d.tong ? '' : 'Tổng phải khớp mới đánh dấu được';
}
