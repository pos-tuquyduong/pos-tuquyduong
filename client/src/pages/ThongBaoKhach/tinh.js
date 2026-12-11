// THONG-BAO-KM-1 bước 2 — hàm THUẦN của màn "Thông báo cho khách" (không React, không mạng). Mọi số luật (giới hạn chữ, trần, giờ yên lặng, khoảng
// số ngày) đến từ máy chủ (GET /thong-bao/khoi-tao) — ở đây không viết cứng số nào. Máy chủ kiểm lại hết; đây chỉ để báo ngay dưới ô.
import { demKyTu } from '../CaiDat/quangCao.js';   // MỘT hàm đếm ký tự nhìn thấy (chữ Việt tổ hợp = 1) — cùng cách máy chủ đếm

export { demKyTu };

/** Chỗ mở trong App: tên đọc được. Màn chọn được: chỗ cố định + một món + một mã săn sale (THONG-BAO-KM-2); ct:<mã> chỉ hiện tên (máy chủ vẫn nhận). */
const TEN_MO = { trang_chu: 'Trang chủ', menu: 'Thực đơn', vi: 'Ví', uu_dai: 'Ưu đãi', gio_vang: 'Giờ vàng' };
export const MO_CHON = [...Object.keys(TEN_MO).map((ma) => ({ ma, ten: TEN_MO[ma] })), { ma: 'mon', ten: 'Một món' }, { ma: 'ma', ten: 'Mã săn sale' }];
export function tenMo(mo) {
  const s = String(mo || '');
  if (TEN_MO[s]) return TEN_MO[s];
  if (s.startsWith('mon:')) return `Món ${s.slice(4)}`;
  if (s.startsWith('ct:')) return `Chương trình ${s.slice(3)}`;
  if (s.startsWith('ma:')) return `Mã ${s.slice(3)}`;
  return s || '—';
}
/** Tách mo thành { kieu, ma } cho ô chọn: kieu ∈ chỗ cố định | 'mon' | 'ct' | 'ma'. */
export function tachMo(mo) {
  const s = String(mo || '');
  if (s.startsWith('mon:')) return { kieu: 'mon', ma: s.slice(4) };
  if (s.startsWith('ct:')) return { kieu: 'ct', ma: s.slice(3) };
  if (s.startsWith('ma:')) return { kieu: 'ma', ma: s.slice(3) };
  return { kieu: s || 'trang_chu', ma: '' };
}
const CO_MA = ['mon', 'ct', 'ma'];   // kiểu chỗ mở kèm mã
export const ghepMo = ({ kieu, ma }) => (CO_MA.includes(kieu) ? `${kieu}:${String(ma || '').trim()}` : kieu);
/** Chọn mã săn sale: thẻ {ma} → mã mới; mã CŨ (đã điền lần chọn trước) → mã mới, chỉ khi đứng nguyên chữ (SALE100 không đổi khi đổi SALE10). */
export function thayMa(chu, cu, moi) {
  const s = String(chu || '').split('{ma}').join(moi);
  if (!cu || cu === moi) return s;
  const thoat = cu.replace(/[.*+?^$|()[\]{}\\]/g, '\\$&');
  return s.replace(new RegExp('(^|[^A-Za-z0-9_-])' + thoat + '(?![A-Za-z0-9_-])', 'g'), (m, dau) => dau + moi);
}
/** Ô chọn mã săn sale: f = tin đang soạn → tin mới (mo = ma:<mã>; chữ đổi theo thayMa). Chọn "— chọn mã —" chỉ bỏ mã khỏi chỗ mở, không xoá chữ. */
export function chonMaTin(f, ma) {
  const m = tachMo(f.mo);
  const cu = m.kieu === 'ma' ? m.ma : '';
  if (!ma) return { ...f, mo: 'ma:' };
  return { ...f, mo: ghepMo({ kieu: 'ma', ma }), tieu_de: thayMa(f.tieu_de, cu, ma), noi_dung: thayMa(f.noi_dung, cu, ma) };
}
/** Tin mở một mã mà chữ không có ĐÚNG mã đó (nguyên chữ, không phân biệt hoa / thường) → chưa gửi được. Cùng luật máy chủ (thong_bao/tinh.js coMaTrongChu). */
export function thieuMaTrongChu(f) {
  const m = tachMo(f.mo);
  if (m.kieu !== 'ma' || !m.ma) return false;
  return !new RegExp(`(^|[^A-Z0-9_-])${m.ma.toUpperCase()}(?![A-Z0-9_-])`).test(`${f.tieu_de || ''} ${f.noi_dung || ''}`.toUpperCase());
}
/** Chỗ mở cần chọn thêm mã mà chưa chọn ('mon:' / 'ma:') → chưa gửi được. */
export const moThieuMa = (mo) => CO_MA.includes(mo.kieu) && !String(mo.ma || '').trim();

/** Nhóm khách → chuỗi gui_cho ('tat_ca' | '<ma>:<so>'); thiếu tham số → '' (chưa chọn xong). */
export function ghepNhom(nhom, so) {
  if (!nhom) return '';
  if (!nhom.tham_so) return nhom.ma;
  const s = String(so ?? '').trim();
  return /^\d+$/.test(s) ? `${nhom.ma}:${s}` : '';
}
/** gui_cho → { ma, so } để mở lại tấm Sửa. */
export function tachNhom(guiCho) {
  const [ma, so] = String(guiCho || '').split(':');
  return { ma: ma || 'tat_ca', so: so ?? '' };
}
/** Tham số mặc định khi chọn nhóm: hạng → hạng đầu; số ngày → mac_dinh của máy chủ. */
export function soMacDinh(nhom) {
  const t = nhom && nhom.tham_so;
  if (!t) return '';
  if (t.kieu === 'hang') return t.lua_chon && t.lua_chon.length ? String(t.lua_chon[0].id) : '';
  return String(t.mac_dinh ?? '');
}
/** Tên nhóm cho danh sách tin: 'tat_ca' → "Tất cả khách"; hang:<id> → "Hạng <tên>"; lau_chua_ghe:<n> → "<tên nhóm> ≥ n ngày". */
export function tenNhom(guiCho, dsNhom) {
  const { ma, so } = tachNhom(guiCho);
  const n = (dsNhom || []).find((x) => x.ma === ma);
  if (!n) return guiCho || '—';
  if (!n.tham_so) return n.ten;
  if (n.tham_so.kieu === 'hang') return `Hạng ${(n.tham_so.lua_chon || []).find((h) => String(h.id) === so)?.ten || so}`;
  return `${n.ten} ≥ ${so} ngày`;
}

/** Số ký tự còn lại của ô (âm = quá). */
export const conLai = (chu, toiDa) => toiDa - demKyTu(String(chu || '').trim());
/** Thẻ mẫu còn chưa thay ({ten_mon}, {ma}…) — còn thì chưa gửi được. */
export const theConTrong = (...chu) => [...new Set(chu.join(' ').match(/\{[^{}\s]+\}/g) || [])];

/** 'YYYY-MM-DDTHH:mm' (ô datetime-local) ↔ giờ máy chủ 'YYYY-MM-DDTHH:mm:ss' (giờ VN). */
export const raO = (luc) => (luc ? String(luc).slice(0, 16) : '');
export const tuO = (o) => (o ? (o.length === 16 ? `${o}:00` : o) : '');

/** Mẫu soạn từ một loại tin (bước 1 "Muốn báo gì"). */
export const tuLoai = (l) => ({ loai: l.ma, tieu_de: l.tieu_de_mau, noi_dung: l.noi_dung_mau, mo: l.mo_mac_dinh, gui_cho: l.gui_cho_mac_dinh, het_han: '', hen: '' });
/** Mẫu soạn từ một tin có sẵn: Sửa (giữ giờ hẹn + hạn) hoặc "Gửi lại tin này" (bỏ giờ hẹn, bỏ hạn cũ). */
export const tuTin = (t, giuGio) => ({ loai: t.loai, tieu_de: t.tieu_de, noi_dung: t.noi_dung, mo: t.mo, gui_cho: t.gui_cho,
  // hạn MẶC ĐỊNH (máy chủ suy từ mo — han_tu_dat 0) không đưa vào ô: gửi lại sẽ thành hạn tự đặt, dời ngày bị 400 / đổi mo dính hạn cũ
  het_han: giuGio && Number(t.han_tu_dat) === 1 ? raO(t.het_han) : '', hen: giuGio ? raO(t.hen_luc) : '' });
/** Thân gửi máy chủ (POST /tin, PUT /tin/:id). henLuc: giờ hẹn ('' / thiếu = gửi ngay). */
export const thanTin = (f, henLuc) => ({ loai: f.loai, tieu_de: f.tieu_de, noi_dung: f.noi_dung, mo: f.mo, gui_cho: f.gui_cho,
  ...(f.het_han ? { het_han: tuO(f.het_han) } : {}), ...(henLuc ? { hen_luc: tuO(henLuc) } : {}) });

/** Dòng trạng thái của tin đã gửi. */
const LY_DO = { uu_dai_het: 'ưu đãi đã hết', cong_tac_tat: 'công tắc thông báo đang tắt', cho_mo_khong_con: 'chỗ mở không còn', nhom_khong_con: 'nhóm khách không còn' };
export function trangThaiTin(t) {
  if (t.trang_thai === 'dang_gui') return 'Đang gửi';
  if (t.trang_thai === 'xong') return t.ly_do ? `Đã gửi một phần — dừng vì ${LY_DO[t.ly_do] || t.ly_do}` : 'Đã gửi';
  if (t.trang_thai === 'huy') return 'Đã huỷ';
  if (t.trang_thai === 'lo_gio') return `Lỡ giờ — ${LY_DO[t.ly_do] || t.ly_do || 'không gửi'}`;
  return t.trang_thai;
}
