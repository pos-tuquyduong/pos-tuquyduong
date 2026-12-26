/**
 * CT-1c — phép THUẦN của chương trình đặc biệt ở màn Bán hàng (không React, không gọi máy chủ). Bài thử: cong_cu/thu_CT1c.js.
 * Màn KHÔNG tính tiền: chỉ biết món nào nằm ở phần nào để vẽ hai phần, và món nào được chọn làm món miễn để mờ thực đơn. Tiền + quyền dùng do máy chủ
 * quyết (POST /orders/tinh-thu; server/utils/chuongTrinh.js + uuDai.tinhChuongTrinh).
 *
 * `ct` = bản GET /chuong-trinh/dang-chay của chương trình đang bật + `da_xem` (nhân viên vừa bấm "Đã xem"); null = không bật.
 */
import { laCombo, soDongCua } from './combo.js';
import { khoaGop, layGift, layGoiNap, layThe } from './tinh.js';

/**
 * Giỏ → các khối của hai phần, theo ĐÚNG thứ tự máy chủ tách (kiemDonCt): N đơn vị đầu giỏ là món miễn, mỗi đơn vị miễn thành một dòng riêng ở máy chủ;
 * dòng giỏ nằm vắt ngang ranh giới thì ra hai khối. vt = vị trí dòng máy chủ đầu tiên của khối (các đơn vị miễn cùng dòng giỏ có giá như nhau).
 */
export function tachPhan(gio, ct) {
  const khoi = [];
  let con = ct.mien_so_mon, vt = 0;
  for (const m of gio) {
    const mien = Math.min(con, m.quantity);
    con -= mien;
    if (mien > 0) { khoi.push({ m, sl: mien, mien: true, vt }); vt += mien * soDongCua(m); }
    if (m.quantity > mien) { khoi.push({ m, sl: m.quantity - mien, mien: false, vt }); vt += soDongCua(m); }
  }
  return khoi;
}
/** Số dòng máy chủ trả cho giỏ khi đang bật chương trình (đơn vị miễn tách dòng) — so với `items` để biết số đã về đúng giỏ chưa. */
export const soDongCt = (gio, ct) => tachPhan(gio, ct).reduce((s, x) => s + (x.mien ? x.sl : 1) * soDongCua(x.m), 0);

/** Món `sp` của thực đơn được làm món miễn không — cùng điều kiện với máy chủ (giá xét theo cỡ Thường). Món không còn trong thực đơn: để máy chủ trả lời. */
export function duocMien(sp, ct, monKhong) {
  if (!sp) return true;
  if (monKhong.includes(sp.id) || (ct.mien_gia_toi_da != null && sp.price > ct.mien_gia_toi_da)) return false;
  return ct.mien_nhom.length || ct.mien_mon.length ? ct.mien_nhom.includes(sp.category) || ct.mien_mon.includes(sp.id) : !sp.la_topping;
}
/** Còn bao nhiêu món miễn chưa chọn. */
export const thieuMien = (gio, ct) => Math.max(0, ct.mien_so_mon - gio.reduce((s, m) => s + m.quantity, 0));
/** "↑ Món học sinh": đưa cả dòng lên đầu giỏ. */
export const duaLenDau = (gio, key) => [...gio.filter((m) => m.key === key), ...gio.filter((m) => m.key !== key)];

/** Thêm món khi đang bật chương trình: chỉ gộp vào dòng nằm TRỌN ngoài phần miễn — gộp vào dòng miễn sẽ đẩy món miễn khác xuống phần giảm. */
export function gopVaoGio(gio, moi, ct) {
  const ngoai = ct ? gio.filter((m) => !tachPhan(gio, ct).some((x) => x.mien && x.m === m)) : gio;
  const trung = ngoai.find((m) => !m.the && khoaGop(m) === khoaGop(moi));
  return trung ? gio.map((m) => (m === trung ? { ...m, quantity: m.quantity + moi.quantity } : m)) : [...gio, moi];
}

/** Vì sao chưa bật được chương trình → một câu; bật được → ''. */
export function lyDoMoCt({ coKenh, coGiao, gio }) {
  if (coKenh) return 'Đơn sàn không dùng chương trình';
  if (coGiao) return 'Đơn giao không dùng chương trình — bỏ giao hàng trước';
  if (layGoiNap(gio)) return 'Đơn nạp tiền không dùng chương trình';
  if (layGift(gio)) return 'Đơn gift card không dùng chương trình';
  if (layThe(gio)) return 'Đơn có thẻ thành viên — bỏ thẻ trước';
  if (gio.some(laCombo)) return 'Đơn có combo — bỏ combo trước';
  return '';
}

/** Voucher trong ví khách dùng được khi đang bật chương trình: chương trình không cho → không cái nào; cho → chỉ voucher giảm TIỀN cả đơn. */
export const voucherCuaCt = (vi, ct) => (!ct ? vi : !ct.cho_voucher ? [] : vi.filter((v) => v.kieu === 'tien' && (!v.ap_dung || v.ap_dung === 'tat_ca')));

const nguoi = (ct) => ct.ten_nguoi || 'Người được miễn';
/** Chữ hai phần của giỏ + hai dòng tiền (số tiền lấy ở `chuong_trinh` của tinh-thu). */
export const chuPhan = (ct) => ({
  mien: `${nguoi(ct)} — miễn ${ct.mien_so_mon} món`,
  giam: ct.mien_so_mon > 0 ? `Người đi cùng${ct.giam_pt > 0 ? ` — giảm ${ct.giam_pt}%` : ''}` : `Giảm ${ct.giam_pt}% cả đơn`,
  len: `↑ Món ${nguoi(ct).toLowerCase()}`,
});
export const dongTienCt = (gio, ct, r) => (!r ? [] : [[`Miễn ${tachPhan(gio, ct).reduce((s, x) => s + (x.mien ? x.sl : 0), 0)} món (${nguoi(ct)})`, r.tien_mien], [ct.mien_so_mon > 0 ? `Giảm ${ct.giam_pt}% các món còn lại` : `Giảm ${ct.giam_pt}% cả đơn`, r.tien_giam]]
  .filter(([, tien]) => tien > 0));
