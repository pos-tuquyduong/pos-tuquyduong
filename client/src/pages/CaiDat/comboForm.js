// COMBO-1b — phép THUẦN của form Combo (Cài đặt › Chương trình). Bài thử: cong_cu/thu_COMBO1b.js.
// Máy chủ chỉ lưu MỘT số `gia` (giá combo). "Giảm %" / "Giảm số tiền" là cách NHẬP: quy về giá ngay lúc nhập, tính trên bộ món mặc định.
import { giamPhanTram } from '../../utils/gioVang.js';

export const MUA_KEM_TOI_DA = 10;   // khớp server/utils/combo.js GIOI_HAN (máy chủ vẫn là nơi chặn)
export const O_TOI_DA = 8;
export const DOI_TOI_DA = 20;
const CO_GOC = 'thuong';            // cỡ gốc lưu là null — khớp server/utils/combo.js chuanCo
export const KENH = { quay: 'Tại quầy', app: 'Trên App', ca_hai: 'Quầy + App' };
export const CACH_GIAM = { gia: 'Giá combo cố định', pt: 'Giảm %', tien: 'Giảm số tiền' };

export const oMoi = (n) => ({ ten: `Món ${n}`, mac_dinh: null, doi: [] });
export const COMBO_TRONG = { kenh: 'ca_hai', gia: '', o: [oMoi(1), oMoi(2)], mua_kem: [], cach: 'gia', so_giam: '' };

export const khoaMon = (d) => (d ? `${d.mon}|${d.co || ''}` : '');
/** Danh sách chọn: mỗi (món, cỡ) một dòng — món nhiều cỡ tách từng cỡ. `ds` = món đang bán có giá, đã bỏ topping. */
export const luaChonMon = (ds) => ds.filter((p) => Number(p.price) > 0).flatMap((p) => (p.co?.length > 1 ? p.co : [{ gia: p.price }])
  .map((c) => { const co = !c.ma || c.ma === CO_GOC ? null : c.ma; return { khoa: khoaMon({ mon: p.id, co }), mon: p.id, co, ten: p.co?.length > 1 ? `${p.name} (${c.ten_ngan})` : p.name, gia: Number(c.gia) }; }));

/** Giá lẻ của bộ món mặc định; còn ô chưa chọn món, hoặc món đã ngừng bán (không tra được giá) → null. */
export function giaGocBo(o, theoKhoa) {
  if (!o.length || o.some((x) => !theoKhoa.has(khoaMon(x.mac_dinh)))) return null;
  return o.reduce((s, x) => s + theoKhoa.get(khoaMon(x.mac_dinh)).gia, 0);
}
/** Giá combo sẽ gửi máy chủ. Nhập giá thẳng → chính nó; nhập % / số tiền → quy từ giá gốc bộ mặc định (chưa đủ món → null). */
export function giaCombo(f, goc) {
  if (f.cach === 'gia') return f.gia === '' || f.gia == null ? null : Number(f.gia);
  if (goc == null || f.so_giam === '') return null;
  const so = Number(f.so_giam);
  if (!(so >= 0)) return null;   // giảm số âm = tăng giá
  const gia = f.cach === 'pt' ? goc - giamPhanTram(goc, so) : goc - so;
  return gia > 0 ? gia : null;   // giảm hết / quá giá gốc = chưa ra giá bán
}

/** Các trường riêng của kiểu combo gửi máy chủ (POST / PUT). Chênh để trống = 0 (đổi miễn phí). */
export const thanLuuCombo = (f, gia) => ({ kieu: 'combo', kenh: f.kenh, gia,
  o: f.o.map((x) => ({ ten: x.ten.trim(), mac_dinh: x.mac_dinh, doi: x.doi.map((d) => ({ mon: d.mon, co: d.co, chenh: Number(d.chenh) || 0 })) })), mua_kem: f.mua_kem });

/** Chỗ còn trống mà câu chung của máy chủ không chỉ ra được → { o: vị trí ô | null, loi } | null. Mọi luật khác để máy chủ báo. */
export function thieuGi(f, gia) {
  const i = f.o.findIndex((x) => !x.ten.trim() || !x.mac_dinh);
  if (i >= 0) return { o: i, loi: f.o[i].ten.trim() ? `Ô "${f.o[i].ten.trim()}": chọn món mặc định` : `Ô ${i + 1}: nhập tên ô` };
  return Number.isInteger(gia) && gia > 0 ? null : { o: null, loi: 'Nhập giá combo (số đồng, lớn hơn 0)' };
}
/** Lời máy chủ nói về ô nào ("Ô "Trà": …") → vị trí ô; không nói ô nào → -1 (hiện ở cuối form). */
export const oCuaLoi = (o, loi) => o.findIndex((x) => String(loi || '').startsWith(`Ô "${x.ten.trim()}"`));
