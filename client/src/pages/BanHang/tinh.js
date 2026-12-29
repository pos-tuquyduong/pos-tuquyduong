import { giaGioVangQuay, giamPhanTram } from '../../utils/gioVang.js';   // GIOVANG-1: một công thức với màn Cài đặt Giờ vàng · SUA-TIEN-1 C1: làm tròn SỐ GIẢM
import { khoaChonCombo, khoaCombo, laCombo, phanTrongCombo, soDongCua, thanCombo } from './combo.js';   // COMBO-1b: dòng giỏ combo
/**
 * BanHang/tinh.js — phép tính THUẦN của màn Bán hàng mới (không React, không gọi máy chủ).
 * Bài thử: cong_cu/thu_BH1.js, cong_cu/thu_BH2.js. Tiền luôn do máy chủ quyết; ở đây chỉ để hiển thị và dựng thân yêu cầu.
 */

export const KHOA_KIEU = 'pos_man_ban_hang_kieu';
export const KIEU_MAN = ['tudong', 'dienthoai', 'maytinhbang'];
export const NGUONG_DIEN_THOAI = 600;                       // hẹp HƠN số này (px) → hai trang Món ↔ Giỏ
// BH-GON-1: máy rộng hơn 768 px có thanh bên 240 px (index.css .sidebar) → máy tính bảng dựng đứng (820 px) chỉ còn 580 px cho màn bán, chia hai cột thì cột món bị bóp còn ~190 px
const CO_THANH_BEN = 768, RONG_THANH_BEN = 240;
export const TO_TIEN = [50000, 100000, 200000, 500000];
export const SO_NUT_TIEN_TOI_DA = 4;                        // "Đúng tiền" + các tờ lớn hơn
const HANG_TOI_DA = 90;                                     // khớp máy chủ (orders.js): không để giá âm
const GHI_CHU_TOI_DA = 200;

const so = (n) => (Number.isFinite(Number(n)) ? Number(n) : 0);

// ── Thu tiền mặt ────────────────────────────────────────────────────────────
export const traLai = (phaiTra, dua) => Math.max(0, so(dua) - so(phaiTra));
export const conThieu = (phaiTra, dua) => Math.max(0, so(phaiTra) - so(dua));
export const duDuoc = (phaiTra, dua) => so(dua) >= so(phaiTra);   // phải trả 0đ (giảm hết) vẫn thu được

// ── Làm tròn tiền mặt (LAM-TRON-1) — BẢN SAO y hệt server/utils/lamTron.js; máy chủ vẫn tự tính lại khi chốt ──
export const DON_VI_LAM_TRON = 1000;
export const NGUONG_TRON_XUONG = 500;                       // lẻ ≤ số này: vãng lai tròn xuống; > số này: tròn lên

/** Khách có tài khoản (vaoVi): luôn tròn lên, phần lẻ vào ví. Vãng lai: lẻ ≤ 500 tròn xuống, lẻ ≥ 501 tròn lên (tiền thừa chờ nhận). */
export function lamTronTienMat(tienMat, { vaoVi = false } = {}) {
  const le = Math.round(so(tienMat)) % DON_VI_LAM_TRON;
  if (le <= 0) return { lam_tron: 0, trang_thai: null };
  if (vaoVi) return { lam_tron: DON_VI_LAM_TRON - le, trang_thai: 'vao_vi' };
  if (le <= NGUONG_TRON_XUONG) return { lam_tron: -le, trang_thai: null };
  return { lam_tron: DON_VI_LAM_TRON - le, trang_thai: 'cho' };
}

/** Số tiền mặt quầy thu thật = phải trả + làm tròn. Nạp / gift card (khongTron) không làm tròn. */
export const tienMatQuay = (phaiTra, { vaoVi = false, khongTron = false } = {}) =>
  so(phaiTra) + (khongTron ? 0 : lamTronTienMat(phaiTra, { vaoVi }).lam_tron);

/** Màn kết thúc — "còn" trong tài khoản khi đơn có trừ tài khoản: số dư sau trừ + tiền lẻ vào ví (đọc đơn vừa ghi). Không trừ → undefined (không vẽ). */
// TIEN-THUA-2: + tiền trả lại khách để lại đã vào ví (đơn bấm "không đủ tiền trả lại") — vẽ cả khi đơn không trừ tài khoản (khách cần biết ví vừa tăng).
export const soDuSauDon = ({ kh, soDuDung, soDuMeDung, dong }) => {
  const traLaiVaoVi = dong.tien_thoi_trang_thai === 'vao_vi' ? Number(dong.tien_thoi || 0) : 0;
  return kh && (soDuDung + soDuMeDung > 0 || traLaiVaoVi > 0)
    ? Math.max(0, kh.balance - soDuDung) + (dong.tien_le_trang_thai === 'vao_vi' ? Number(dong.lam_tron || 0) : 0) + traLaiVaoVi : undefined;
};

/** TIEN-THUA-2: nút "Không đủ tiền trả lại" — X = khách đưa − số phải trả CHÍNH XÁC (đơn bấm nút không làm tròn; máy chủ tự tính lại). Hiện khi X > 0;
 *  chạm được khi X ≤ trần (Cài đặt — chưa tải được trần thì mờ, không đoán). */
export function tienThoiQuay({ dua, phaiTra, tran }) {
  const x = Math.max(0, so(dua) - so(phaiTra));
  return { x, hien: x > 0, duoc: x > 0 && so(tran) > 0 && x <= so(tran) };
}

/** "Đúng tiền" + các tờ LỚN HƠN số phải trả, mỗi nút ghi sẵn trả lại. */
export function danhSachTo(phaiTra) {
  const can = so(phaiTra);
  if (can <= 0) return [];
  const dsTo = TO_TIEN.filter((t) => t > can).map((t) => ({ dua: t, traLai: t - can, dungTien: false }));
  return [{ dua: can, traLai: 0, dungTien: true }, ...dsTo].slice(0, SO_NUT_TIEN_TOI_DA);
}

// ── Kiểu bố cục theo máy ────────────────────────────────────────────────────
/** Điện thoại / máy tính bảng. kieu lạ → Tự động. */
export function tachTrang(rong, kieu) {
  if (kieu === 'dienthoai') return 'hai-trang';
  if (kieu === 'maytinhbang') return 'hai-cot';
  const w = so(rong);
  return w - (w > CO_THANH_BEN ? RONG_THANH_BEN : 0) < NGUONG_DIEN_THOAI ? 'hai-trang' : 'hai-cot';   // BH-GON-1: so phần CÒN LẠI cho màn bán
}

/** kho = localStorage (hoặc giả). Hỏng / thiếu / lạ → Tự động. */
export function docKieu(kho) {
  try {
    const kieu = kho.getItem(KHOA_KIEU);
    return KIEU_MAN.includes(kieu) ? kieu : 'tudong';
  } catch {
    return 'tudong';
  }
}

export function ghiKieu(kho, kieu) {
  try {
    kho.setItem(KHOA_KIEU, KIEU_MAN.includes(kieu) ? kieu : 'tudong');
  } catch { /* kho bị chặn: coi như không lưu được, máy vẫn bán bình thường */ }
}

// ── Giá hạng / giỏ (chỉ để hiển thị; máy chủ luôn tính lại) ──────────────────
/** % giảm của hạng cho một món; hạng không dùng được → 0. */
export function phanTramHang(hang, laNhomDacBiet) {
  if (!hang || !hang.usable) return 0;
  const tho = laNhomDacBiet ? hang.special_discount_percent : hang.discount_percent;
  return Math.min(HANG_TOI_DA, Math.max(0, so(tho)));
}

export function giaHang(giaGoc, phanTram) {
  const goc = so(giaGoc);
  const pt = Math.min(HANG_TOI_DA, Math.max(0, so(phanTram)));
  const hang = pt ? goc - giamPhanTram(goc, pt) : goc;
  return { goc, hang, coGiam: hang < goc };
}

const khoaMon = (m) => `${m.sx_product_type}_${m.sx_product_id}`;

/** GIAM-DOT-1 — giá một đơn vị theo luật B (xem trước; máy chủ uuDai.js quyết). dot = { pt, cong_hang } | null; ptHang = % hạng (0 = không).
 *  Tích "+ Hạng thẻ" → hạng tính trên giá đợt; không tích → giá thấp hơn giữa đợt và hạng (bằng → đợt). */
export function giaLuatB(gia, ptHang, dot) {
  const g = so(gia), h = Math.min(HANG_TOI_DA, Math.max(0, so(ptHang)));
  const gd = dot && so(dot.pt) > 0 ? g - giamPhanTram(g, so(dot.pt)) : null;
  const gh = h ? g - giamPhanTram(g, h) : g;
  if (gd == null) return gh;
  if (!h) return gd;
  return dot.cong_hang ? gd - giamPhanTram(gd, h) : gh < gd ? gh : gd;
}

/** GIAM-DOT-1 — dòng giỏ mới từ món vừa chọn: mang đợt của món (xem trước theo luật B; máy chủ tự tra lại đợt, không đọc trường này). */
export const dongGioMoi = (s, key, { note, quantity, topping }) => ({ key, product_id: s.id, sx_product_type: s.sx_product_type, sx_product_id: s.sx_product_id,
  product_name: s.name, unit_price: s.la_topping ? s.gia_ban_rieng : s.price, quantity, note, nhom: s.category, is_special_group: !!s.is_special_group, topping,
  dot: s.dot || null, ...(s.co_chon ? { co: s.co_chon } : {}) });   // CO-LY-1 (ghép 11.12): cỡ đi theo dòng — thân gửi máy chủ có `co`
/** GIAM-DOT-1 (Q2) — một phần topping chọn trong khung món, mang đợt của chính topping. */
export const toppingMoi = (t) => ({ product_id: t.id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, name: t.name, unit_price: t.price,
  is_special_group: !!t.is_special_group, so_phan: 1, dot: t.dot || null });
/** GIAM-DOT-1 — chip góc thẻ món: "−20%" khi món trong đợt; không đợt → rỗng (không vẽ chip). */
export const nhanDot = (s) => (Number(s?.dot?.pt) > 0 ? `−${s.dot.pt}%` : '');
/** GIAM-DOT-1 — các dòng "Ưu đãi <tên đợt>" ở phần tiền của giỏ, theo đúng dot[] máy chủ trả (tinh-thu). */
export const dongUuDaiDot = (mayChu) => (mayChu?.dot || []).map((d) => ({ ten: `Ưu đãi ${d.ten}`, tien: d.so_tien }));

/** GIOVANG-1 — mức Giờ vàng của món `khoa` từ GET /flash: mon_gia[khoa] ({ pt } | { gia, tru }); dạng cũ (không mon_gia) → { pt: percent } nếu món trong danh sách. */
export function mucGioVang(flash, khoa) {
  if (!flash) return null;
  if (flash.mon_gia) return Object.prototype.hasOwnProperty.call(flash.mon_gia, khoa) ? flash.mon_gia[khoa] : null;
  return flash.percent > 0 && flash.product_keys?.includes(khoa) ? { pt: flash.percent } : null;
}

/**
 * gio: [{ sx_product_type, sx_product_id, unit_price, quantity, is_special_group, dot? }]
 * ctx: { flash: GET /flash {is_flash_now, co_giam, mon_gia, percent, product_keys}, hang: {usable,…} } — KHACH-CK-1: không còn chiết khấu riêng của khách.
 * GIAM-DOT-1: dòng có đợt chỉ lấy Giờ vàng khi giá Giờ vàng thấp hơn giá luật B (chủ quán Q1 — cùng luật chonGioVang máy chủ).
 * GIOVANG-1: mức TỪNG MÓN (mon_gia) — giá Giờ vàng theo giaGioVangQuay (chép công thức giaGioVang máy chủ); dạng cũ không mon_gia → % chung.
 */
export function tinhGio(gio, ctx = {}) {
  const { flash, hang } = ctx;
  const mucCua = (m) => mucGioVang(flash, khoaMon(m));
  const flashChay = !!(flash && flash.is_flash_now && (flash.mon_gia ? flash.co_giam : flash.percent));
  const khongGiam = (m) => !!(m.goi_nap_id || m.gift_id || m.the || laCombo(m));   // gói nạp (NAP-1) / gift / dòng thẻ (QUAY-UI-1): máy chủ không giảm; combo: % riêng máy chủ tính
  const dotCua = (m) => (khongGiam(m) ? null : m.dot || null);
  const giaGv = (m) => giaGioVangQuay(m.unit_price, mucCua(m));
  const layGv = (m, coHang) => flashChay && giaGv(m) != null
    && (!dotCua(m) || giaGv(m) < giaLuatB(m.unit_price, coHang ? phanTramHang(hang, m.is_special_group) : 0, dotCua(m)));
  const det = datDong(gio);   // TOPPING-1: topping là dòng riêng như máy chủ ghi (Flash / hạng theo chính topping)
  const dinhFlash = det.some((m) => layGv(m, true));   // có dòng lấy Giờ vàng → đơn dính Flash → hạng tắt, xét lại không hạng
  const giaFlash = (m) => (dinhFlash && layGv(m, false) ? giaGv(m) : null);
  const tamTinh = det.reduce((s, m) => s + m.quantity * m.unit_price, 0);
  const giamFlash = det.reduce((s, m) => { const g = giaFlash(m); return g == null ? s : s + (m.unit_price - g) * m.quantity; }, 0);
  const giaHangMon = (m) => (khongGiam(m) ? m.unit_price : giaFlash(m) != null ? m.unit_price
    : giaLuatB(m.unit_price, giamFlash > 0 ? 0 : phanTramHang(hang, m.is_special_group), dotCua(m)));   // đơn dính Flash → hạng không cộng
  const giamHang = det.reduce((s, m) => s + (m.unit_price - giaHangMon(m)) * m.quantity, 0);
  const tong = Math.max(0, tamTinh - giamFlash - giamHang);
  const dong = gio.map((m) => ({ ...m, giaHang: giaHangMon(m), giaFlash: giaFlash(m),
    topping: (m.topping || []).map((t) => ({ ...t, giaHang: giaHangMon(t) })) }));
  return { tamTinh, giamFlash, giamHang, tong, dong };
}

// ── TOPPING-1: topping + ghi chú nhanh theo từng món (cài ở Kho › Sản phẩm; máy chủ tự tra giá, ở đây chỉ hiện) ──
/** Dòng giỏ → các dòng máy chủ sẽ ghi: dòng món, rồi mỗi topping một dòng (số lượng = phần × số ly). */
export const datDong = (gio) => gio.flatMap((m) => [m, ...(m.topping || []).map((t) => ({ ...t, quantity: t.so_phan * m.quantity }))]);
/** CO-LY-1: món ở cỡ `c` ({ ma, ten_ngan, gia } của menu) → bản món mang giá + tên cỡ ("Trà (L)") để giỏ / khung hiện; món một cỡ giữ nguyên. Giá chỉ để hiện. */
export const monTheoCo = (s, c) => (c ? { ...s, price: c.gia, name: `${s.name} (${c.ten_ngan})`, co_chon: c.ma } : s);
/** Món có tuỳ chọn (topping hoặc ghi chú nhanh) → mở khung; không có → chạm là vào giỏ (DAC_TA 2410 mục 7). */
export const coTuyChon = (sp) => !!(sp?.topping?.length || sp?.ghi_chu_nhanh?.length);
/** Khoá gộp dòng: cùng món + cùng topping (cùng phần) + cùng ghi chú + cùng cỡ (CO-LY-1) → gộp số ly; khác → dòng riêng. */
export const khoaGop = (m) => (laCombo(m) ? khoaCombo(m) : `${m.product_id}|${(m.topping || []).map((t) => `${t.product_id}x${t.so_phan}`).sort().join(',')}|${m.note || ''}|${m.co || ''}`);
/** Phần topping `tpId` cả giỏ đang cần (topping trong ly × số ly + dòng bán riêng), bỏ dòng `boKey` (dòng đang sửa). */
export const tpCanTrongGio = (gio, tpId, boKey) => gio.reduce((s, m) => (m.key === boKey ? s
  : s + ((m.topping || []).find((t) => t.product_id === tpId)?.so_phan || 0) * m.quantity + (m.product_id === tpId ? m.quantity : 0)
  + (laCombo(m) ? phanTrongCombo(m.chon, tpId) * m.quantity : 0)), 0);   // COMBO-1b: + món / topping nằm trong combo
/** Số dòng máy chủ trả cho giỏ (món + topping + thẻ) — so với `items` của tinh-thu để biết số đã về đúng giỏ chưa. */
export const soDongMayChu = (gio) => gio.reduce((s, m) => s + soDongCua(m), 0);

/** Món có giá bán dùng được? 0 / âm / thiếu / chữ → "Chưa có giá", không chạm được. */
export const coGia = (sp) => typeof sp?.price === 'number' && sp.price > 0;

/** GIAO-DIEN-4 D1: nhãn tồn góc thẻ món — chỉ ĐỌC hai trường món đã có (khong_quan_kho, stock_quantity), không tính gì thêm.
 *  Không quản kho → "Pha ngay"; tồn 0 → "Hết"; còn n → "Còn n"; không có số tồn → rỗng (không bịa "Hết"). Khớp điều kiện `het` ở BanHangMoi (quản kho + tồn === 0). */
export function nhanTon(sp) {
  if (sp?.khong_quan_kho) return 'Pha ngay';
  const n = sp?.stock_quantity;
  if (typeof n !== 'number' || !Number.isFinite(n)) return '';
  return n === 0 ? 'Hết' : n > 0 ? `Còn ${n}` : '';
}

// ── Thêm vào giỏ / ghi chú ──────────────────────────────────────────────────
/** Trả chuỗi lỗi (tiếng Việt) hoặc null nếu thêm được. soDangCo = số lượng món này đã trong giỏ. */
export function kiemTraThem(sp, soDangCo, them = 1) {
  if (!coGia(sp)) return `${sp.name} chưa có giá bán`;
  if (sp.chua_cong_thuc) return `${sp.name} chưa có công thức — chưa bán được`;   // KHO-3a B3
  if (sp.khong_quan_kho) return null;
  if (sp.stock_quantity === 0) return `${sp.name} hiện hết hàng`;
  if (sp.stock_quantity > 0 && soDangCo + them > sp.stock_quantity) return `Không đủ hàng. Tồn kho: ${sp.stock_quantity}`;
  return null;
}

/** Nhãn đã chọn + ô tự gõ → một chuỗi ghi chú (bỏ trùng không phân biệt hoa thường, cắt 200 ký tự). */
export function ghepGhiChu(nhan, tuGo) {
  const dsTho = [...nhan, ...String(tuGo || '').split(',')].map((s) => s.trim()).filter(Boolean);
  const thay = new Set();
  const ds = dsTho.filter((s) => { const x = s.toLowerCase(); if (thay.has(x)) return false; thay.add(x); return true; });
  return ds.join(', ').slice(0, GHI_CHU_TOI_DA);
}

// ── Giá do máy chủ tính (POST /orders/tinh-thu) ─────────────────────────────
const chuanMa = (ma) => String(ma || '').trim().toUpperCase();

/** Khoá phần giỏ ảnh hưởng tiền: SĐT + tổng số lượng từng món + mã. Ghi chú / tách dòng KHÔNG đổi khoá → không gọi lại máy chủ. */
export function khoaTinh(gio, khach, ma, giao = null, vouchers = [], ct = null) {
  const soLuong = {};
  for (const m of gio) if (!laCombo(m)) soLuong[m.product_id] = (soLuong[m.product_id] || 0) + m.quantity;
  const mon = Object.keys(soLuong).sort((a, b) => a - b).map((id) => [Number(id), soLuong[id]]);
  const the = layThe(gio);   // QUAY-UI-1: cùng hạng khác số tháng = giá khác → đổi khoá
  const tp = gio.filter((m) => m.topping?.length).map((m) => [m.product_id, m.quantity, (m.topping || []).map((t) => [t.product_id, t.so_phan])]);   // TOPPING-1
  const cb = gio.filter(laCombo).map((m) => [khoaChonCombo(m), m.quantity]);   // COMBO-1b: đổi món / topping trong combo = giá khác → hỏi lại
  return JSON.stringify({ sdt: khach?.phone || null, mon, ma: chuanMa(ma), ...(giao ? { giao: giao.ma_bao_phi } : {}), ...(the ? { the: [the.the.tier_id, the.the.so_thang] } : {}),
    ...(cb.length ? { cb } : {}), ...(tp.length ? { tp } : {}),   // chỉ khi có — giỏ không topping giữ khoá cũ
    ...(ct ? { ct: [ct, gio.map((m) => [m.product_id, m.co || null, m.quantity, m.topping?.length || 0])] } : {}),   // CT-1c: món ĐẦU giỏ là món miễn → đảo thứ tự là đổi tiền; cả bản chương trình: chủ quán vừa đổi mức → hỏi lại
    ...(vouchers.length ? { vc: vouchers } : {}) });   // NAP-1: gói nạp nằm trong `mon` (product_id −2000000 − mã gói). VOUCHER-2: chọn / bỏ voucher → hỏi lại
}
/** VOUCHER-2: voucher máy chủ báo không dùng được (tinh-thu voucher_loi[]) → bỏ khỏi danh sách chọn (đơn KHÔNG gửi voucher hỏng — POST sẽ 400)
 *  + lý do theo mã để chip viền đỏ. → { chon, loi: { MÃ: lời máy chủ } } */
export function boVoucherLoi(chon, voucherLoi = []) {
  const loi = Object.fromEntries((voucherLoi || []).map((x) => [x.ma, x.error]));
  return { chon: chon.filter((m) => !(m in loi)), loi };
}
/** NAP-1: dòng gói nạp trong giỏ (giỏ nạp chỉ có đúng một dòng này) hoặc null. */
export const layGoiNap = (gio) => gio.find((m) => m.goi_nap_id) || null;
/** NAP-1: chạm gói nạp → lỗi (chuỗi) hoặc null. Chưa chọn khách → báo chọn khách; giỏ đang có món → nạp làm đơn riêng. */
export function kiemTraNap(gio, khach) {
  if (!khach?.phone) return 'Chọn khách trước khi nạp tiền';
  if (gio.some((m) => !m.goi_nap_id)) return 'Nạp tiền làm đơn riêng — thu xong giỏ món (hoặc xoá giỏ) rồi nạp';
  return null;
}

// ── QUA-TANG-1: gift card — dòng giỏ riêng như gói nạp: đơn riêng, chỉ tiền thật, MỘT mệnh giá một đơn, 1–SO_GIFT_TOI_DA thẻ ──
export const ID_GIFT_TU = -3000000;   // khoá dòng giỏ của mệnh giá — cùng dải máy chủ dùng (utils/viKhach.js)
export const SO_GIFT_TOI_DA = 10;     // cùng SO_THE_TOI_DA của máy chủ (utils/giftCard.js) — máy chủ vẫn kiểm
/** Dòng gift card trong giỏ hoặc null. */
export const layGift = (gio) => gio.find((m) => m.gift_id) || null;
/** Giỏ đơn riêng (gói nạp hoặc gift card) — không thêm món / thẻ, không mã, không giao, không trừ tài khoản. */
export const layDonRieng = (gio) => layGoiNap(gio) || layGift(gio);
/** Đổi số thẻ của dòng gift (+1 / −1, trong 1–SO_GIFT_TOI_DA; xuống 0 → bỏ dòng). → giỏ mới. */
export const doiSoGift = (gio, them) => gio.flatMap((m) => (!m.gift_id ? [m]
  : m.quantity + them < 1 ? [] : [{ ...m, quantity: Math.min(SO_GIFT_TOI_DA, m.quantity + them) }]));
/** Chạm mệnh giá `mg` → { loi } | { gio }. Cùng mệnh giá → +1; mệnh giá khác → thay dòng. Thẻ khuyến mãi cần khách (chủ quán Q3a — đếm trần theo người mua). */
export function chamGift(gio, khach, mg, key) {
  if (gio.some((m) => !m.gift_id)) return { loi: 'Giỏ đang có món — thu xong hoặc xoá giỏ rồi bán gift card' };
  const km = mg.vao_tk > mg.khach_tra;
  if (km && !khach?.phone) return { loi: 'Thẻ khuyến mãi cần chọn khách (mỗi khách mua có giới hạn mỗi tháng)' };
  if (layGift(gio)?.gift_id === mg.id) return { gio: doiSoGift(gio, 1) };
  return { gio: [{ key, gift_id: mg.id, khuyen_mai: km, product_id: ID_GIFT_TU - mg.id, product_name: mg.ten, unit_price: mg.khach_tra, vao_tk: mg.vao_tk,
    quantity: 1, note: '' }] };
}

// ── Thẻ thành viên (QUAY-UI-1): bán như một dòng giỏ; máy chủ tự tra giá gói (orders.js membership_buy) ──
/** Dòng thẻ trong giỏ (tối đa một) hoặc null. */
export const layThe = (gio) => gio.find((m) => m.the) || null;
/** Gói đang bán của các hạng `ban` (gói bật, giá nguyên > 0 — cùng vị từ máy chủ goiBanDuoc), xếp theo hạng rồi số tháng. */
export const dsGoiThe = (dsHang) => dsHang.filter((t) => t.cach_co === 'ban').flatMap((tier) => (tier.goi || [])
  .filter((g) => g.bat === true && Number.isInteger(g.gia) && g.gia > 0).sort((a, b) => a.so_thang - b.so_thang)
  .map((g) => ({ tier, so_thang: g.so_thang, gia: g.gia })));
/** Hạng chỉ chủ quán cấp (`chi_cap` — CACH_CO của server/routes/tiers.js) — hiện mờ, không bán. */
export const hangChiCap = (dsHang) => dsHang.filter((t) => t.cach_co === 'chi_cap');
/** Máy chủ đẩy dòng thẻ CUỐI `items` (orders.js) — vị trí dòng máy chủ ứng với từng dòng giỏ (món theo thứ tự giỏ, thẻ sau cùng). */
export function viTriMayChu(gio) {
  const viTriMon = [];
  let vt = 0;
  for (const m of gio) if (!m.the) { viTriMon.push(vt); vt += soDongCua(m); }   // TOPPING-1: dòng topping đứng ngay sau dòng món
  let mon = 0, the = 0;
  return gio.map((m) => (m.the ? vt + the++ : viTriMon[mon++]));
}
/** Dòng giỏ cho một gói thẻ. Giá chỉ để hiện — thân gửi máy chủ KHÔNG mang giá (thanTinhThu). */
export const dongThe = (tier, goi) => ({ key: `the_${tier.id}_${goi.so_thang}`, product_id: -1000000 - tier.id,
  product_name: `Thẻ ${tier.name} · ${goi.so_thang} tháng`, unit_price: goi.gia, quantity: 1, note: '', the: { tier_id: tier.id, so_thang: goi.so_thang } });
/** Chạm gói thẻ → lỗi (chuỗi) hoặc null. hang = trạng thái hạng của khách đang chọn ({ usable, thu_bac, tier_name }). Máy chủ vẫn kiểm lại. */
export function kiemTraThe(gio, khach, hang, tier) {
  if (!khach?.phone) return 'Chọn khách trước khi bán thẻ thành viên';
  if (tier.cach_co !== 'ban') return `Hạng ${tier.name}: Chủ quán cấp — không bán ở quầy`;
  if (layGoiNap(gio)) return 'Giỏ đang là gói nạp — thu xong hoặc xoá giỏ rồi mới bán thẻ';
  if (layGift(gio)) return 'Giỏ đang là gift card — thu xong hoặc xoá giỏ rồi mới bán thẻ';
  if (layThe(gio)) return 'Giỏ đã có một thẻ thành viên — xoá thẻ cũ trước nếu muốn đổi';
  if (hang?.usable && Number(hang.thu_bac) > Number(tier.sort_order)) return `Khách đang có hạng ${hang.tier_name} cao hơn — không bán hạng ${tier.name}`;
  return null;
}

/** Thân tinh-thu / phần `don` của phiên: CHỈ khách, món, mã — không trường tiền nào (máy chủ tự tra giá).
 *  GIAO-1: `giao` = { ma_bao_phi, ten, sdt, ghi_chu } — phí ship máy chủ lấy từ báo phí, màn hình không gửi số phí. */
export function thanTinhThu(gio, khach, ma, giao = null, vouchers = [], ct = null) {
  const nap = layGoiNap(gio);   // NAP-1: giỏ nạp — đơn riêng, không giao
  if (nap) return { customer_phone: khach?.phone || null, customer_name: khach?.name || 'Khách lẻ', items: [], goi_nap_id: nap.goi_nap_id };
  const gift = layGift(gio);   // QUA-TANG-1: giỏ gift card — đơn riêng; máy chủ tra giá mệnh giá
  if (gift) return { customer_phone: khach?.phone || null, customer_name: khach?.name || 'Khách lẻ', items: [], gift_card: { menh_gia_id: gift.gift_id, so_luong: gift.quantity } };
  const the = layThe(gio);   // QUAY-UI-1: thẻ đi bằng membership_buy, không nằm trong items
  return {
    ...(giao ? { giao } : {}),
    ...(the ? { membership_buy: { tier_id: the.the.tier_id, so_thang: the.the.so_thang } } : {}),
    customer_phone: khach?.phone || null,
    customer_name: khach?.name || 'Khách lẻ',
    items: gio.filter((m) => !m.the).map((m) => (laCombo(m) ? thanCombo(m) : {
      product_id: m.product_id,
      sx_product_type: m.sx_product_type,
      sx_product_id: m.sx_product_id,
      quantity: m.quantity,
      from_package: false,
      note: m.note ? String(m.note).trim().slice(0, GHI_CHU_TOI_DA) : null,
      ...(m.co ? { co: m.co } : {}),   // CO-LY-1: cỡ của dòng — máy chủ tự tra giá theo cỡ
      ...(m.topping?.length ? { topping: m.topping.map((t) => ({ product_id: t.product_id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id,
        so_phan: t.so_phan })) } : {}),   // TOPPING-1: không gửi giá — máy chủ tự tra
    })),
    discount_code: chuanMa(ma) || null,
    ...(vouchers.length ? { vouchers } : {}),   // VOUCHER-2: chỉ khi có chọn — giỏ không voucher gửi thân y cũ
    ...(ct ? { chuong_trinh_id: ct.id, da_xem_giay_to: ct.da_xem === true } : {}),   // CT-1c: chỉ mã chương trình + đã xem giấy tờ — mức miễn / % máy chủ tự đọc
  };
}

/** QUET-2: thân báo giỏ cho màn khách — null (máy chủ xoá giỏ / voucher đang chọn) khi giỏ rỗng / giỏ nạp / đang mở QR / không món thường. MANKHACH-3: mọi khách. */
export function thanBaoGio({ gio, khach, ma, giao = null, vouchers = [], qr = null, ct = null }) {
  if (qr || !gio.length || layGoiNap(gio)) return null;   // MANKHACH-3: MỌI khách (khách lẻ cũng thấy giỏ từ món đầu)
  const than = thanTinhThu(gio, khach, ma, giao, vouchers, ct);
  return than.items.length ? than : null;   // MỘT vị từ với máy chủ (baoGio: không món thường → xoá) — giỏ chỉ thẻ hạng / gift không báo
}

/** QUET-2: trả lời của máy chủ ({ chon, ly_do, lan }) → { chon, loi, lan } khi MỚI hơn lần quầy đã biết; cũ / rỗng → null (bản về muộn không ghi đè). */
export function nhanChonMayChu(lanDaBiet, kq) {
  if (!kq || !Array.isArray(kq.chon) || !(Number(kq.lan) > lanDaBiet)) return null;
  return { chon: kq.chon, loi: kq.ly_do || {}, lan: Number(kq.lan) };
}

/** QUET-2: bấm thu có phải hỏi máy chủ khoá voucher không? Không ghép màn khách / giỏ nạp (không voucher) → không. */
export const canChotVoucher = (coManKhach, laNap) => !!coManKhach && !laNap;

/** QUET-2 (chủ quán câu 2): trả lời chot-voucher → null (thu tiếp; mất mạng / lỗi khác không chặn bán) | { chon, loi, lan, bao } = DỪNG, không tạo phiên. */
export function xetChotVoucher(r) {
  const l = r && r.loi;
  if (!l || l.code !== 'VOUCHER_VUA_DOI') return null;
  return { chon: Array.isArray(l.chon) ? l.chon : null, loi: l.ly_do || {}, lan: Number(l.lan) || 0, bao: 'Khách vừa đổi voucher — kiểm lại rồi thu' };
}

/** QUET-2: hỏi nhịp thấy máy chủ không còn giỏ của quầy (khởi động lại) → quầy báo lại giỏ. */
export const canBaoLaiGio = (kq) => !!kq && kq.chua_co_gio === true;

/** QUET-2: quầy hỏi máy chủ voucher khách vừa chạm mỗi nhịp này → chip quầy đổi trong ≤ 2 giây. */
export const NHIP_HOI_VC_MS = 1500;

/** QUET-2: chạm chip — có màn khách đã ghép thì lật ở MÁY CHỦ (một nguồn); không thì lật tại chỗ như VOUCHER-2. */
export const latQuaMayChu = (coManKhach) => !!coManKhach;

/** QUET-2: trả lời lật ở máy chủ → 'nhan' | 'tai_cho_bao_lai' (máy chủ mất giỏ) | 'tai_cho' (mất mạng / chưa có quầy) | 'bao_loi' (máy chủ từ chối). */
export function xetLatVoucher(r) {
  if (r?.kq) return 'nhan';
  if (r?.loi?.code === 'KHONG_CON_GIO') return 'tai_cho_bao_lai';
  if (!r?.loi) return 'tai_cho';
  return 'bao_loi';
}

/** QUET-2: trả lời hỏi nhịp → 'bao_lai' (máy chủ không còn giỏ) | 'nhan' | null (mất mạng / lỗi — đợi nhịp sau). */
export function xetHoiNhip(r) {
  if (canBaoLaiGio(r?.kq)) return 'bao_lai';
  return r?.kq ? 'nhan' : null;
}

/** QUET-2: MỘT cổng nhận danh sách voucher từ máy chủ. Trả lời của lượt khách cũ → null; bản cũ (lan ≤ đã biết) → null, trừ khi `ep`
 *  (409 lúc bấm thu: máy chủ thắng dù số lan không mới hơn — quầy lệch vì lật tại chỗ). */
export function nhanTraLoi({ luot, luotHienTai, lanDaBiet, kq, ep = false }) {
  if (luot !== luotHienTai) return null;
  return nhanChonMayChu(ep ? -Infinity : lanDaBiet, kq);
}

/** Có số máy chủ cho ĐÚNG giỏ đang hiện? (số của giỏ cũ về muộn / chưa về → không thu). */
export const coSoMayChu = (mayChu, khoa) => !!mayChu && mayChu.khoa === khoa && Number.isFinite(mayChu.total);

// ── Chia tiền: tài khoản khách / mẹ / phần còn lại ──────────────────────────
export function chiaTra({ tong, khach, dungTK, dungMe }) {
  const t = Math.max(0, so(tong));
  const soDuDung = dungTK ? Math.min(Math.max(0, so(khach?.balance)), t) : 0;
  const soDuMeDung = dungMe ? Math.min(Math.max(0, so(khach?.parent_balance)), t - soDuDung) : 0;
  return { soDuDung, soDuMeDung, phaiTra: t - soDuDung - soDuMeDung };
}

/** QUAY-UI-1: cách trả mặc định — KHÔNG tự trừ tài khoản dù khách có số dư; chỉ bấm "Trừ tài khoản" mới trừ. */
export const CACH_TRA_MAC_DINH = 'tien_mat';
/** QUA-TANG-1: giỏ gift card — nút "Trừ tài khoản" mờ với lý do này (máy chủ chặn GIFT_TRA_TIEN_THAT). */
export const KHONG_TRU_GIFT = 'Gift card chỉ trả tiền mặt hoặc chuyển khoản';
/** Nút "Trừ tài khoản" mờ → lý do (chuỗi); bấm được → null. Đơn nạp chỉ tiền mặt / chuyển khoản (NAP-1). */
export function lyDoKhongTru({ khach, laNap, laThe = false }) {
  if (laNap) return 'Đơn nạp chỉ trả tiền mặt hoặc chuyển khoản';
  if (laThe) return 'Thẻ hội viên chỉ trả tiền mặt hoặc chuyển khoản';   // KH-NAP-1 (chủ quán 14.11) — máy chủ chặn THE_KHONG_TRA_VI
  if (!khach) return 'Chọn khách để trừ tài khoản';
  if (khach.balance == null) return 'Đang đọc số dư của khách';   // KHACH-TQ-1: cửa tìm không trả tiền cho nhân viên → đọc riêng khách này
  if (so(khach.balance) + so(khach.parent_balance) <= 0) return 'Khách chưa có số dư';
  return null;
}

/** Cách trả còn lại sau khi trừ tài khoản: còn phải trả → tiền mặt hoặc QR (không trộn); hết (kể cả đơn 0đ) → chỉ "tai_khoan". */
export const cachTraKhaDung = ({ phaiTra }) => (so(phaiTra) > 0 ? ['tien_mat', 'chuyen_khoan'] : ['tai_khoan']);

/** KET-NOI-1 E1: khối nút thu vẽ nhánh nào — 'cho' (chưa có số máy chủ cho đúng giỏ: KHÔNG vẽ nút, kể cả "Đơn 0đ") · 'het' (máy chủ tính ra 0) · 'tra'. */
export function nhanhNutThu({ coSo, phaiTra }) {
  if (!coSo) return 'cho';
  return so(phaiTra) <= 0 ? 'het' : 'tra';
}

/** Nút thu sáng? Chưa có số máy chủ (coSo) thì KHÔNG bao giờ sáng. */
export function nutThuSang({ coSo, dangGui, cach, phaiTra, dua }) {
  if (!coSo || dangGui) return false;
  if (cach === 'tien_mat') return duDuoc(phaiTra, dua);
  if (cach === 'chuyen_khoan') return so(phaiTra) > 0;
  return cach === 'tai_khoan';
}

/** Bàn phím số tiền: một phím → số mới (⌫ xoá chữ số cuối; "000" thêm ba số 0). */
export const phimTien = (n, p) => (p === '⌫' ? Math.floor(n / 10) : Number(String(n === 0 ? '' : n) + p));

/** MANKHACH-2b (chủ quán Q1): bước thu báo màn khách — CHỈ khi nhân viên đã chạm nút thu. Trừ tài khoản → chỉ cách, không số (Q5 b);
 *  tiền mặt → số khách đưa khi đã chạm tờ / mở "Số tiền khác"; chỉ chọn cách / chuyển khoản (QR lên qua phiên) → null. Số tròn do máy chủ tính. */
export function buocThuManKhach({ coSo, trongTK = false, cach, dua = 0, moPhim = false }) {
  if (!coSo) return null;
  if (trongTK) return { cach: 'tai_khoan' };
  if (cach === 'tien_mat' && (so(dua) > 0 || moPhim)) return { cach: 'tien_mat', khach_dua: Math.round(so(dua)) };
  return null;
}
/** MANKHACH-2b (soát lần 1): bước thu (lần chạm nút thu cuối) sống trong MỘT lần dựng khối thu = một giá trị khoá. Khoá đổi → bỏ bước,
 * kể cả khi khoá sau đó quay về y cũ (đơn sau cùng giỏ; thêm rồi xoá món): quầy về 0 (ThuTien dựng lại) thì màn khách cũng về giỏ. */
export const BUOC_THU_TRONG = { khoa: '', buoc: null };
export function buocThuTheoKhoa(truoc, khoa) { return truoc.khoa === khoa ? truoc : { khoa, buoc: null }; }
/** MANKHACH-2b (soát lần 2–3): MỘT vị từ "quầy đang trừ tài khoản" = có số trừ thật (truTK = soDuDung + soDuMeDung > 0 — cùng phép `thu()` dùng
 * để hỏi PIN). Bước "tài khoản" chỉ còn khi truTK; bước tiền mặt chỉ còn khi KHÔNG truTK. Bỏ PIN, số dư về 0, chọn lại cùng khách, bấm "Dùng" ví mẹ
 * sau khi đã chạm tờ (giỏ không đổi nên khoá thu giữ nguyên) → màn khách về giỏ, không kẹt bước cũ. */
export function buocConDung(buoc, { truTK }) { return buoc && (buoc.cach === 'tai_khoan') === truTK ? buoc : null; }
export const NHIP_BAO_THU_MS = 4000;   // quầy nhắc lại bước thu — phải nhỏ hơn SONG_GIAY (10 giây) của máy chủ

/** Thân POST /thanh-toan/phien. PIN chỉ gửi khi có trừ tài khoản (máy chủ kiểm PIN của CHỦ tài khoản bị trừ). */
export function thanPhien({ gio, khach, ma, cach, dungTK, dungMe, pin, pinMe, giao = null, vouchers = [], maGui, ct = null }) {
  const don = thanTinhThu(gio, khach, ma, giao, vouchers, ct);
  if (dungMe && khach?.parent_phone) don.parent_phone = khach.parent_phone;
  const than = { cach, don, tru_tai_khoan: !!dungTK, tru_tai_khoan_me: !!dungMe };
  if (maGui) than.ma_gui = maGui;   // KET-NOI-1 B1: mã lượt bấm — gửi lại cùng mã ra đúng phiên đã tạo
  if (dungTK) than.pin = pin;
  if (dungMe) than.pin_me = pinMe;
  return than;
}

// ── PIN khách ───────────────────────────────────────────────────────────────
export const DO_DAI_PIN = 4;

/** Lỗi PIN của máy chủ → việc màn phải làm. */
export function xuLyLoiPin(code) {
  if (code === 'PIN_SAI') return 'nhap_lai';
  if (code === 'PIN_DANG_KHOA') return 've_gio';
  if (code === 'CHUA_CO_PIN') return 'dat_pin';
  return 'loi';
}

// ── MANKHACH-2c: khách gõ PIN trên MÀN KHÁCH (máy chủ chỉ chuyển, kiểm PIN vẫn ở taoPhien) ─────────────────────
export const NHIP_LAY_PIN_MS = 1000;   // quầy hỏi PIN khách đã gõ — dưới SONG_GIAY (10 s) của máy chủ

/** Trả lời layPin (qua useQuayManKhach.goi: { kq } | { loi } | { mang }) → việc của màn PIN quầy. Lỗi / lượt mất → 'tay' (nhập trên máy này).
 *  Khách Huỷ về muộn khi quầy đang gửi (đã lấy PIN, đang thu) → bỏ qua. */
export function xetLayPin(r, { dangGui = false } = {}) {
  if (!r || r.mang || r.loi || !r.kq || r.kq.het) return 'tay';
  if (r.kq.huy) return dangGui ? 'cho' : 'huy';
  return typeof r.kq.pin === 'string' ? 'nhan' : 'cho';
}

/** Mỗi lần đặt màn PIN là một lần MỚI (lan tăng — key của ManPin): sai PIN hai lần liền vẫn dựng lại và mở lượt màn khách mới.
 *  `tay` (nhân viên đã chọn / màn khách hỏng → nhập trên máy quầy) giữ suốt lượt hỏi PIN — dựng lại không quay về chờ màn khách. */
export const hoiPinMoi = (truoc, moi) => ({ ...moi, tay: !!(truoc?.tay || moi.tay), lan: (truoc?.lan || 0) + 1 });

/** Quầy chờ khách gõ PIN trên màn khách. mk = { moPin, layPin, dongPin } của useQuayManKhach. Mở lượt → hỏi mỗi `nhip` ms → nhan(pin) |
 *  huy() | tay(). Nhận PIN: quầy đang thu (dangGui) → chờ tiếp từng nhịp; không thu / thôi thu mà màn PIN còn (thoát im: chờ phí giao…,
 *  thu hỏng đã nhả phiên) → đóng lượt, mở lượt mới (không treo "Đang chờ khách").
 *  Trả hàm dừng: đóng lượt còn mở (gỡ màn PIN, "Nhập trên máy này"). */
export function choPinManKhach(mk, { buoc, lai = false, dangGui = () => false, nhan, huy, tay, nhip = NHIP_LAY_PIN_MS }) {
  let dung = false, luot = null, h = null, laiNay = !!lai;
  const dong = () => { if (luot) { mk.dongPin(luot); luot = null; } };
  const sauNhan = () => {
    if (dung) return;
    if (dangGui()) { h = setTimeout(sauNhan, nhip); return; }
    laiNay = false; dong(); mo();
  };
  const hoi = async () => {
    const r = await mk.layPin(luot);
    if (dung) return;
    const viec = xetLayPin(r, { dangGui: dangGui() });
    if (viec === 'nhan') { nhan(r.kq.pin); h = setTimeout(sauNhan, nhip * 2); return; }
    if (viec === 'huy') { luot = null; huy(); return; }
    if (viec === 'tay') { tay(); return; }   // lượt còn mở đóng ở hàm dừng (ManPin đổi sang nhập tay → dọn hiệu ứng)
    h = setTimeout(hoi, nhip);
  };
  const mo = async () => {
    const l = (await mk.moPin(buoc, laiNay))?.kq?.luot;
    if (dung) { if (l) mk.dongPin(l); return; }
    if (!l) { tay(); return; }
    luot = l;
    hoi();
  };
  mo();
  return () => { dung = true; clearTimeout(h); dong(); };
}

/** Đặt PIN tại quầy (gõ 2 lần): trả mã lỗi (cùng mã máy chủ) hoặc null. */
export function datPinHopLe(pin, lai) {
  if (!/^\d{4}$/.test(String(pin ?? ''))) return 'PIN_KHONG_HOP_LE';
  return String(pin) === String(lai ?? '') ? null : 'PIN_KHONG_KHOP';
}

/** Bàn phím PIN: chữ số thêm tới tối đa 4, ⌫ xoá một, phím lạ bỏ qua. */
export function nhapPhim(hienTai, phim) {
  const cur = String(hienTai || '');
  if (phim === '⌫') return cur.slice(0, -1);
  return /^\d$/.test(phim) && cur.length < DO_DAI_PIN ? cur + phim : cur;
}

/** KHO-3a B3c: câu báo khi phiên QR thôi giữ. Hỏng vì HẾT HÀNG (máy chủ trả het_hang) — tiền khách đã chuyển, KHÔNG phải "đã huỷ": nói rõ đã hoàn vào
 *  ví khách hay phải hoàn tay. Còn lại: hết hạn / đã huỷ như cũ. */
/** KHO-3a (soát vòng 4): phiên hết hàng mà máy chủ CHƯA ghi dòng hoàn (khe giữa câu đóng phiên và câu ghi hoàn) → màn QR hỏi thêm vài lượt
 *  trước khi chốt câu (SO_LUOT_CHO_HOAN trong ManQr) — không để thu ngân đọc "CHƯA hoàn" rồi trả tiền mặt trong khi ví sắp được cộng. */
export const choDongHoan = (p) => !!p?.het_hang && !p.het_hang.vao_vi && !p.het_hang.hoan_tay;

export function cauNhaPhien(p) {
  const h = p?.het_hang;
  if (h) {   // máy chủ tra dòng hoàn THẬT (vao_vi / hoan_tay) — không suy từ việc có SĐT
    const tien = Number(h.so_tien || 0).toLocaleString('vi-VN') + 'đ';
    const sau = h.vao_vi ? `đã hoàn vào ví khách${h.sdt ? ' ' + h.sdt : ''}: ${tien}`
      : h.hoan_tay ? `— khách chưa có tài khoản: HOÀN TIỀN TAY ${tien} cho khách`
        : `${tien} CHƯA hoàn tự động — xem Đối soát trước khi trả khách`;
    return `⛔ Hết ${h.mon} — KHÔNG tạo đơn. Tiền khách đã chuyển ${sau}.`;
  }
  return p?.trang_thai === 'het_han' ? 'QR đã hết hạn — chưa nhận được tiền. Giỏ còn nguyên.' : 'Đã huỷ chuyển khoản. Giỏ còn nguyên.';
}

// ── QR payOS: đếm ngược theo het_han MÁY CHỦ trả, trạng thái phiên ───────────
const MUI_VN = '+07:00';   // het_han là giờ Việt Nam không hậu tố (getNow của máy chủ)

/** Số giây còn lại tới het_han (làm tròn lên, không âm); hạn lạ / rỗng → 0. */
export function conLaiGiay(hetHan, bayGioMs) {
  const m = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(String(hetHan || '')) ? Date.parse(hetHan + MUI_VN) : NaN;
  if (!Number.isFinite(m)) return 0;
  return Math.max(0, Math.ceil((m - bayGioMs) / 1000));
}

export function dinhDangDemNguoc(giay) {
  const g = Math.max(0, Math.floor(so(giay)));
  return `${String(Math.floor(g / 60)).padStart(2, '0')}:${String(g % 60).padStart(2, '0')}`;
}

/** Trạng thái phiên máy chủ báo → việc màn phải làm: doi · xong (sang màn kết thúc) · nha (quay về giỏ). Lạ → doi. */
export function hanhDongPhien(trangThai) {
  if (trangThai === 'da_thu') return 'xong';
  return ['het_han', 'huy', 'loi'].includes(trangThai) ? 'nha' : 'doi';
}

// ── KET-NOI-1: mất kết nối khi thu / khi hỏi giá ─────────────────────────────
/** B5 — MỘT chỗ dựng câu: hết lượt gửi lại mà vẫn không biết máy chủ đã ghi chưa. */
export const CAU_CHUA_BIET_DON = 'Mất kết nối — chưa biết đơn đã ghi chưa. Đừng thu lại: mở Đơn hàng kiểm đơn mới nhất.';
// HAN-CHO-1: quầy quá hạn (QUA_HAN) cũng là "không biết máy chủ đã ghi chưa" — không để bấm thu lần hai (kho quá hạn tới quầy là KHO_MAT_KET_NOI)
const laMatKetNoi = (e) => ['MAT_KET_NOI', 'KHO_MAT_KET_NOI', 'QUA_HAN'].includes(e?.code);   // api.js đã gửi lại hết lượt
// Tạo phiên hỏng mà máy chủ có thể đã ghi: mất kết nối, hoặc phiên QR còn đang tạo (DANG_XU_LY hết lượt — bấm lại ra mã mới = phiên thứ hai).
const chuaBietDaGhi = (e) => laMatKetNoi(e) || e?.code === 'DANG_XU_LY';
/** E2: lời dưới giỏ khi hỏi giá hỏng — mất kết nối thì câu ngắn (không chữ kỹ thuật); lỗi nghiệp vụ giữ lời máy chủ. */
export const loiTinhGia = (e) => (laMatKetNoi(e) ? 'Mất kết nối, bấm Thử lại' : e?.message || 'Không tính được giá');
/** Thu hỏng (api.js đã gửi lại hết lượt) → việc màn phải làm: { viec, phien }. phienId: phiên đã tạo (hỏng ở chốt) hoặc null (hỏng lúc tạo);
 *  hoi(id) → phiên máy chủ / ném; huy(id) → nhả phiên / ném (409 = phiên không còn chờ). Không biết máy chủ đã ghi chưa → KHÔNG nhả, bao_chua_biet.
 *  Phiên còn chờ ('cho') mới huỷ; huỷ bị từ chối (lệnh chốt trước còn chạy ở máy chủ và vừa ghi xong — soát vòng 1) → hỏi lại: đã thu → xong,
 *  không thì bao_chua_biet. Phiên đã thôi giữ (loi / huy / het_han — vd chốt hỏng vì đơn) → bao_loi, không huỷ (soát vòng 2).
 *  viec: xong (sang màn kết thúc) · bao_chua_biet (câu B5) · bao_loi (đã nhả hoặc lỗi lúc tạo — báo lời máy chủ). */
export async function xuLyThuHong({ loi, phienId, hoi, huy }) {
  if (!phienId) return { viec: chuaBietDaGhi(loi) ? 'bao_chua_biet' : 'bao_loi' };
  const daThu = async () => { const p = await hoi(phienId).catch(() => null); return { p, xong: hanhDongPhien(p?.trang_thai) === 'xong' }; };
  const lan1 = await daThu();
  if (lan1.xong) return { viec: 'xong', phien: lan1.p };
  if (!lan1.p) return { viec: 'bao_chua_biet' };
  if (hanhDongPhien(lan1.p.trang_thai) === 'nha') return { viec: 'bao_loi' };   // loi / huy / het_han: máy chủ đã thôi giữ — báo lời máy chủ (như cũ)
  if (await huy(phienId).then(() => true, () => false)) return { viec: 'bao_loi' };
  const lan2 = await daThu();
  return lan2.xong ? { viec: 'xong', phien: lan2.p } : { viec: 'bao_chua_biet' };
}
