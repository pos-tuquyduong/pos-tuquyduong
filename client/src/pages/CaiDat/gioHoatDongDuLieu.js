// NGHI-LE-1 — dữ liệu của màn "Giờ hoạt động": nạp ↔ lưu hai danh sách (kỳ nghỉ, ngày giờ đặc biệt), ô báo trước + câu báo, kiểm ô trước khi gửi.
// Toàn hàm thuần (không React) để bài thử gọi thẳng và so hành vi. Máy chủ vẫn kiểm lại (server/utils/gioHoatDong.js kiemCaiDat) — ở đây chỉ để
// báo đỏ sớm, đúng chỗ, bằng lời dễ hiểu.
import { congNgay } from '../../utils/ngayVN.js';

const BAO_TRUOC_TOI_DA = 30;
const BAO_TRUOC_MAC_DINH = '3';   // cùng số với máy chủ (gioHoatDong.js BAO_TRUOC_MAC_DINH); máy chủ seed sẵn nên màn chỉ dùng khi khoá chưa có
const NGHI_TOI_DA_NGAY = 60;      // cùng số với máy chủ (gioHoatDong.js NGHI_TOI_DA_NGAY) — máy chủ vẫn là người quyết

const docDs = (s) => { try { const v = JSON.parse(s || '[]'); return Array.isArray(v) ? v.filter(Boolean) : []; } catch { return []; } };
const cat = (s) => String(s || '').trim();
// Dòng "trống" = chưa điền gì (kể cả lý do) → bỏ qua khi kiểm và khi lưu. Có lý do mà thiếu ngày thì KHÔNG trống → báo đỏ, không âm thầm mất chữ.
const nghiTrong = (d) => !(d.tu || d.den || cat(d.ly_do));
const dacBietTrong = (d) => !(d.ngay || d.mo || d.dong || cat(d.ly_do));

/** Kỳ nghỉ trên màn: { tu, den, ly_do }. Dòng cũ { ngay } → tu = den = ngay (không mất dòng nào khi nạp rồi lưu). */
export const docNghi = (s) => docDs(s).map((d) => ({ tu: d.ngay ?? d.tu ?? '', den: d.ngay ?? d.den ?? '', ly_do: d.ly_do || '' }));
export const luuNghi = (ds) => ds.filter((d) => !nghiTrong(d)).map((d) => ({ tu: d.tu, den: d.den, ly_do: cat(d.ly_do) }));
export const loiNghi = (ds) => {
  for (const d of ds.filter((x) => !nghiTrong(x))) {
    if (!d.tu || !d.den) return 'Mỗi kỳ nghỉ cần chọn đủ "Từ ngày" và "Đến ngày"';
    if (d.tu > d.den) return '"Đến ngày" phải cùng hoặc sau "Từ ngày"';
    if (d.den > congNgay(d.tu, NGHI_TOI_DA_NGAY - 1)) return `Một kỳ nghỉ tối đa ${NGHI_TOI_DA_NGAY} ngày — chia thành hai kỳ`;
  }
  return null;
};
/** Sửa một ô của dòng kỳ nghỉ. Chọn "Từ ngày" mà "Đến ngày" còn trống (hoặc đang bằng "Từ ngày" cũ) → "Đến ngày" theo luôn: nghỉ một ngày chỉ cần một lần chọn. */
export const suaDongNghi = (d, truong, v) => ({ ...d, [truong]: v, ...(truong === 'tu' && (!d.den || d.den === d.tu) ? { den: v } : {}) });

/** Ngày giờ đặc biệt: { ngay, mo, dong, ly_do }. */
export const docDacBiet = (s) => docDs(s).map((d) => ({ ngay: d.ngay || '', mo: d.mo || '', dong: d.dong || '', ly_do: d.ly_do || '' }));
export const luuDacBiet = (ds) => ds.filter((d) => !dacBietTrong(d)).map((d) => ({ ngay: d.ngay, mo: d.mo, dong: d.dong, ly_do: cat(d.ly_do) }));
export const loiDacBiet = (ds) => {
  const co = ds.filter((d) => !dacBietTrong(d));
  for (const d of co) {
    if (!d.ngay) return 'Mỗi ngày đặc biệt cần chọn ngày';
    if (!d.mo || !d.dong) return 'Mỗi ngày đặc biệt cần điền đủ giờ mở và giờ đóng';
    if (d.mo === d.dong) return 'Giờ mở và giờ đóng của ngày đặc biệt không được trùng nhau';
  }
  return new Set(co.map((d) => d.ngay)).size === co.length ? null : 'Mỗi ngày chỉ được một dòng đặc biệt';
};

export const baoTruocHopLe = (v) => /^\d+$/.test(cat(v)) && Number(cat(v)) <= BAO_TRUOC_TOI_DA;

/** Bốn ô mới của màn nạp từ map cài đặt (GET /settings). Khoá chưa có → mặc định. */
export const napCaiDat = (s) => ({
  ngayNghi: docNghi(s.gio_hd_ngay_nghi), dacBiet: docDacBiet(s.gio_hd_ngay_dac_biet),
  baoTruoc: s.gio_hd_bao_truoc_ngay ?? BAO_TRUOC_MAC_DINH, cauBao: s.gio_hd_cau_bao_nghi ?? '',
});
/** Phần thân PUT /settings của bốn ô mới. */
export const thanLuu = ({ ngayNghi, dacBiet, baoTruoc, cauBao }) => ({
  gio_hd_ngay_nghi: JSON.stringify(luuNghi(ngayNghi)), gio_hd_ngay_dac_biet: JSON.stringify(luuDacBiet(dacBiet)),
  gio_hd_bao_truoc_ngay: cat(baoTruoc), gio_hd_cau_bao_nghi: cauBao,
});
/** Câu lỗi theo từng ô { nghi, dacBiet, baoTruoc } — null khi mọi ô hợp lệ. */
export const loiTruocKhiLuu = ({ ngayNghi, dacBiet, baoTruoc }) => {
  const nghi = loiNghi(ngayNghi), db = loiDacBiet(dacBiet), bt = baoTruocHopLe(baoTruoc) ? null : `Số ngày báo trước phải từ 0 đến ${BAO_TRUOC_TOI_DA}`;
  return nghi || db || bt ? { nghi, dacBiet: db, baoTruoc: bt } : null;
};
export { BAO_TRUOC_TOI_DA };
