// NGHI-LE-1 — dữ liệu của màn "Giờ hoạt động": nạp ↔ lưu hai danh sách (kỳ nghỉ, ngày giờ đặc biệt) + kiểm ô trước khi gửi.
// Máy chủ vẫn kiểm lại (server/utils/gioHoatDong.js kiemCaiDat) — ở đây chỉ để báo đỏ sớm, đúng chỗ, bằng lời dễ hiểu.
import { congNgay } from '../../utils/ngayVN.js';

const BAO_TRUOC_TOI_DA = 30;
const NGHI_TOI_DA_NGAY = 60;   // cùng số với máy chủ (gioHoatDong.js NGHI_TOI_DA_NGAY) — máy chủ vẫn là người quyết

const docDs = (s) => { try { const v = JSON.parse(s || '[]'); return Array.isArray(v) ? v.filter(Boolean) : []; } catch { return []; } };
const cat = (s) => String(s || '').trim();

/** Kỳ nghỉ trên màn: { tu, den, ly_do }. Dòng cũ { ngay } → tu = den = ngay (không mất dòng nào khi nạp rồi lưu). */
export const docNghi = (s) => docDs(s).map((d) => ({ tu: d.ngay ?? d.tu ?? '', den: d.ngay ?? d.den ?? '', ly_do: d.ly_do || '' }));
export const luuNghi = (ds) => ds.filter((d) => d.tu || d.den).map((d) => ({ tu: d.tu, den: d.den, ly_do: cat(d.ly_do) }));
export const loiNghi = (ds) => {
  for (const d of ds.filter((x) => x.tu || x.den)) {
    if (!d.tu || !d.den) return 'Mỗi kỳ nghỉ cần chọn đủ "Từ ngày" và "Đến ngày"';
    if (d.tu > d.den) return '"Đến ngày" phải cùng hoặc sau "Từ ngày"';
    if (d.den > congNgay(d.tu, NGHI_TOI_DA_NGAY - 1)) return `Một kỳ nghỉ tối đa ${NGHI_TOI_DA_NGAY} ngày — chia thành hai kỳ`;
  }
  return null;
};

/** Ngày giờ đặc biệt: { ngay, mo, dong, ly_do }. */
export const docDacBiet = (s) => docDs(s).map((d) => ({ ngay: d.ngay || '', mo: d.mo || '', dong: d.dong || '', ly_do: d.ly_do || '' }));
export const luuDacBiet = (ds) => ds.filter((d) => d.ngay || d.mo || d.dong).map((d) => ({ ngay: d.ngay, mo: d.mo, dong: d.dong, ly_do: cat(d.ly_do) }));
export const loiDacBiet = (ds) => {
  const co = ds.filter((d) => d.ngay || d.mo || d.dong);
  for (const d of co) {
    if (!d.ngay) return 'Mỗi ngày đặc biệt cần chọn ngày';
    if (!d.mo || !d.dong) return 'Mỗi ngày đặc biệt cần điền đủ giờ mở và giờ đóng';
    if (d.mo === d.dong) return 'Giờ mở và giờ đóng của ngày đặc biệt không được trùng nhau';
  }
  return new Set(co.map((d) => d.ngay)).size === co.length ? null : 'Mỗi ngày chỉ được một dòng đặc biệt';
};

export const baoTruocHopLe = (v) => /^\d+$/.test(cat(v)) && Number(cat(v)) <= BAO_TRUOC_TOI_DA;
export { BAO_TRUOC_TOI_DA };
