/**
 * SO-DIA-CHI-1 — chữ địa chỉ ở MỌI màn quầy (khung giao, thẻ khách, Giao hàng, chi tiết đơn, bill): KHÔNG BAO GIỜ hiện mã vị trí (Plus Code) làm chữ
 * ("Từ dùng chung", chủ quán 08.12). Bản màn hình của boMaViTri (server/utils/maViTri.js) — cong_cu/thu_SODIACHI1_GD.js so HAI bản trên cùng bộ chuỗi.
 */
const KY_TU = '[23456789CFGHJMPQRVWX]';   // bộ chữ Plus Code
const MA = `(?<![\\p{L}\\p{M}\\p{N}+])(?:${KY_TU}{8}|${KY_TU}{4,6})\\+${KY_TU}{2,3}(?![\\p{L}\\p{M}\\p{N}+])`;
const QUANH_MA = new RegExp(`[\\s,]*(?:${MA}[\\s,]*)+`, 'giu');
const CHU_TOI_DA = 300;   // dài hơn → không chạy biểu thức (cùng trần máy chủ)
/** Không vị trí → chữ ≥ 5 ký tự (cùng luật máy chủ, server/utils/soDiaChi.js GIOI.CHU_TOI_THIEU — máy chủ là nơi chặn thật). */
export const CHU_TOI_THIEU = 5;
/** Tối đa địa chỉ / khách (server/utils/soDiaChi.js SO_TOI_DA — máy chủ chặn thật; ở đây chỉ để ẩn nút Thêm). */
export const SO_TOI_DA = 5;

// Sổ sửa ở thẻ khách → khung giao CÙNG khách trên cùng màn tải lại sổ (soát lần 2: hai nơi đọc sổ phải báo nhau).
const nguoiNghe = new Set();
export const baoSoDoi = (sdt) => nguoiNghe.forEach((f) => f(sdt));
export const ngheSoDoi = (f) => { nguoiNghe.add(f); return () => { nguoiNghe.delete(f); }; };

export const VI_TRI_CHU = 'Đã xác định được vị trí giao hàng';
export const XEM_BAN_DO = 'Xem vị trí trên bản đồ ›';
export const BIEU_TUONG = { 'Nhà': '🏠', 'Cơ quan': '🏢' };

/** Bỏ MỌI mã khỏi chữ (giống boMaViTri). Không phải chuỗi → ''. */
export function boMaViTri(chu) {
  if (typeof chu !== 'string') return '';
  if (chu.length > CHU_TOI_DA) return chu;
  return chu.replace(QUANH_MA, (m) => (m.includes(',') ? ', ' : ' ')).replace(/^[\s,]+|[\s,]+$/g, '');
}

/** Chữ để HIỆN: bỏ mã; còn rỗng mà chuỗi gốc có chữ (chỉ có mã) → "Đã xác định được vị trí giao hàng". */
export function diaChiHien(chu) {
  const s = boMaViTri(chu);
  return s || (typeof chu === 'string' && chu.trim() ? VI_TRI_CHU : '');
}

/** Một địa chỉ của sổ (cửa quầy: chu đã bỏ mã, co_vi_tri) → chữ: "chữ, phường" | VI_TRI_CHU | ''. */
export const chuCuaSo = (d) => [diaChiHien(d?.chu), d?.phuong].filter(Boolean).join(', ') || (d?.co_vi_tri ? VI_TRI_CHU : '');
/** Dòng mặc định trên thẻ khách: "🏠 Nhà: <chữ>" (dấu hai chấm theo "Từ dùng chung" — câu 12). */
export const dongDiaChi = (d) => `${BIEU_TUONG[d.ten] || '📍'} ${d.ten}: ${chuCuaSo(d)}`;
