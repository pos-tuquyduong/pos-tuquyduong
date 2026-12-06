/**
 * KHO-DON-VI-2 B1 — ô số thông minh của Kho: MỘT hàm đọc chữ gõ ("10kg", "1,5 kg", "1.500", "2l", "500ml") ra số. Thuần — bài thử thu_KHODONVI2 gọi thật.
 * Dấu phẩy = số lẻ. Dấu chấm: nhóm đúng 3 chữ số sau mỗi chấm, không phẩy, không bắt đầu bằng 0 → ngăn nghìn ("1.500", "1.500.000");
 * còn lại một chấm → số lẻ ("1.5", "0.25", "1.5000" = 1,5). Không ghi đơn vị → đơn vị mặc định (chip đang chọn, hoặc đơn vị HIỆN).
 * Chỉ để màn đọc / xem trước — máy chủ vẫn tự đổi { so, don_vi } về đơn vị lưu.
 */
/** Dòng nhắc cố định dưới ô số (mẫu chủ quán duyệt 06.12): coO = màn có ô / chip đơn vị bên cạnh ô số — gõ không đơn vị thì đọc theo ô đó; không có → đơn vị hiện. */
export const ghiChuSo = (coO = false) => `Gõ được 1,5kg, 500g, 1.500. Không ghi đơn vị = ${coO ? 'theo ô đơn vị bên cạnh' : 'gam (ml với chất lỏng)'}.`;
const CO_BAN = { g: ['khoi', 0.001], kg: ['khoi', 1], ml: ['the_tich', 0.001], 'lít': ['the_tich', 1] };   // cùng bảng máy chủ (tinh.DON_VI_CO_BAN)
const BI_DANH = { l: 'lít', lit: 'lít', gam: 'g', gram: 'g' };
const chuan = (d) => { const s = String(d ?? '').normalize('NFC').trim().toLocaleLowerCase('vi'); return BI_DANH[s] || s; };
const gon = (x) => Number(Number(x).toPrecision(12));
const NGHIN = /^[1-9]\d{0,2}(\.\d{3})+$/;

/** Phần số → Number (NaN = không hiểu). */
function docSo(p) {
  const phay = p.split(',');   // hai dấu phẩy trở lên: không nhánh nào khớp → NaN
  if (phay.length === 2) return (/^\d+$/.test(phay[0]) || NGHIN.test(phay[0])) && /^\d+$/.test(phay[1]) ? Number(`${phay[0].replace(/\./g, '')}.${phay[1]}`) : NaN;
  if (NGHIN.test(p)) return Number(p.replace(/\./g, ''));
  return /^\d+(\.\d+)?$/.test(p) ? Number(p) : NaN;
}
/** Đơn vị HIỆN của dòng (nguyên liệu / thành phẩm / dòng kiểm kê). */
export const dvHienCua = (nl = {}) => nl.don_vi_hien || nl.don_vi_luu || nl.don_vi || nl.don_vi_chon?.[0]?.don_vi || '';
/** Số đơn vị LƯU của 1 `dv` → [tên đơn vị, hệ số] hoặc null. Có danh sách chip máy chủ gửi thì chỉ nhận đơn vị trong đó. */
function heSo(nl, dv) {
  const d = chuan(dv);
  if (nl.don_vi_chon?.length) { const x = nl.don_vi_chon.find((y) => chuan(y.don_vi) === d); return x ? [x.don_vi, Number(x.so_luu)] : null; }
  if (d === chuan(nl.don_vi_luu)) return [nl.don_vi_luu, 1];
  if (d === chuan(dvHienCua(nl))) return [dvHienCua(nl), Number(nl.he_so_doi) || 1];
  const a = CO_BAN[d], b = CO_BAN[chuan(nl.don_vi_luu)];
  return a && b && a[0] === b[0] ? [d, a[1] / b[1]] : null;
}

/** chuoi → { so (theo don_vi), don_vi, so_luu, so_hien } | { loi }. Rỗng → số null (màn tự khoá nút khi cần số). macDinh = đơn vị khi không ghi (chip). */
export function docSoLuong(chuoi, nl = {}, macDinh) {
  const s = String(chuoi ?? '').normalize('NFC').trim();   // chữ hoa đơn vị: chuan() hạ khi tra
  const goc = macDinh || dvHienCua(nl);
  if (!s) return { so: null, don_vi: goc, so_luu: null, so_hien: null };
  if (s.startsWith('-')) return { loi: 'Không nhận số âm' };
  const m = s.match(/^([\d.,]+)\s*(\D*)$/);
  const so = m ? docSo(m[1]) : NaN;
  if (!Number.isFinite(so)) return { loi: `Không hiểu "${String(chuoi).trim()}" — gõ số, vd 1,5kg hoặc 1500` };
  const dvGo = m[2].trim();
  // không ghi đơn vị, không chip → đơn vị hiện với he_so_doi (đúng phép veLuu cũ)
  const he = dvGo ? heSo(nl, dvGo) : macDinh ? heSo(nl, macDinh) : [goc, nl.don_vi_chon?.length ? Number(nl.don_vi_chon[0].so_luu) : Number(nl.he_so_doi) || 1];
  if (!he) return { loi: `Đơn vị "${dvGo || macDinh}" không dùng được ở đây` };
  const heHien = heSo(nl, dvHienCua(nl))?.[1] || Number(nl.he_so_doi) || 1;
  const soLuu = gon(so * he[1]);
  return { so, don_vi: he[0], so_luu: soLuu, so_hien: gon(soLuu / heHien) };
}
/** Số dạng Việt: chấm ngăn nghìn, phẩy số lẻ, không cắt chữ số lẻ (0,0004 giữ). */
export const soViet = (x) => (x == null || x === '' ? '' : gon(x).toLocaleString('vi-VN', { maximumFractionDigits: 10 }));
/** Rời ô: chữ hiện lại = số đã hiểu (+ đơn vị hiện; ô có chip chỉ hiện số — đơn vị nằm ở chip). Lỗi / rỗng → giữ nguyên để người gõ sửa. */
export const hienLai = (chuoi, nl, macDinh) => {
  const k = docSoLuong(chuoi, nl, macDinh);
  return k.so == null ? chuoi : macDinh ? soViet(k.so) : `${soViet(k.so_hien)} ${dvHienCua(nl)}`.trim();   // lỗi cũng không có so
};
/** Chữ ban đầu của ô (số đang lưu theo đơn vị HIỆN) — cùng dạng hienLai để gõ lại không lệch (B4). */
export const oHien = (soHien, nl) => (soHien == null || soHien === '' ? '' : `${soViet(soHien)} ${dvHienCua(nl)}`.trim());
/** Chip theo chữ gõ: gõ kèm đơn vị hợp lệ thì đơn vị gõ thắng. */
export const chipTheoGo = (k, dv) => (k.loi || !k.don_vi ? dv : k.don_vi);
