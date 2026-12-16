/**
 * KENH-1a — phép tính THUẦN của bán theo kênh (không đọc CSDL; bài thử cong_cu/thu_KENH1a.js). Tiền là số nguyên đồng; % là PHẦN NGHÌN số nguyên
 * (25% = 250, 4,5% = 45) — không số thực nào trong phép tiền.
 */
const DON_VI_LAM_TRON = 1000;          // giá kênh làm tròn tới 1.000đ (chủ quán 01.11)
const MAU_MA_SAN = /^[A-Z0-9#-]{1,30}$/;   // mã đơn của sàn sau chuẩn hoá
const MAU_TIEN_TO = /^[A-Z]{1,4}$/;
const TIEN_TO_CUA_QUAN = ['HD', 'APP'];    // dãy số hoá đơn của quầy / App (utils/helpers.js capSoHoaDon) — kênh không được dùng

/** Giá kênh của một giá quầy: + cong_pn phần nghìn, làm tròn tới 1.000 (nửa lên). */
const giaKenh = (giaQuay, congPn) => Math.round((Number(giaQuay) * (1000 + Number(congPn))) / (1000 * DON_VI_LAM_TRON)) * DON_VI_LAM_TRON;

/** Giá kênh một dòng: "Giá riêng" chỉ cho cỡ Thường (món một cỡ / cỡ gốc — Q5); cỡ khác và topping theo %. */
const giaKenhDong = ({ giaQuay, coGoc, giaRieng, congPn }) => (coGoc && giaRieng != null ? Number(giaRieng) : giaKenh(giaQuay, congPn));

/** Phần nghìn của một số tiền, làm tròn tới đồng. */
const phanNghin = (tien, pn) => Math.round((Number(tien) * Number(pn)) / 1000);

/**
 * Tiền một đơn sàn. dong = [{ unit_price, quantity }] (giá đã sửa nếu có). Phí / thuế tính trên TỔNG GIÁ KÊNH trước giảm quán chịu (demo 01.11 — Q3).
 * → { tong_gia_kenh, phi, thue, tong (khách trả sàn), du_kien_ve }
 */
function tienDon(dong, giam, phiPn, thuePn) {
  const tongGiaKenh = dong.reduce((s, d) => s + Number(d.unit_price) * Number(d.quantity), 0);
  const phi = phanNghin(tongGiaKenh, phiPn);
  const thue = phanNghin(tongGiaKenh, thuePn);
  const tong = tongGiaKenh - Number(giam);
  return { tong_gia_kenh: tongGiaKenh, phi, thue, tong, du_kien_ve: tong - phi - thue };
}

/** Mã đơn của sàn: bỏ mọi khoảng trắng, chữ hoa → chuỗi hợp lệ | null. */
function chuanMaSan(s) {
  if (typeof s !== 'string') return null;
  const m = s.replace(/\s+/g, '').toUpperCase();
  return MAU_MA_SAN.test(m) ? m : null;
}

/** Tiền tố kênh hợp lệ (1–4 chữ hoa, không trùng dãy của quầy / App)? → chuỗi | null. */
function kiemTienTo(s) {
  const t = typeof s === 'string' ? s.trim().toUpperCase() : '';
  return MAU_TIEN_TO.test(t) && !TIEN_TO_CUA_QUAN.includes(t) ? t : null;
}

/** Số nguyên ≥ 0 (giá sửa, giảm quán chịu, % phần nghìn) — số thật, không chuỗi. */
const soNguyenKhongAm = (x) => typeof x === 'number' && Number.isSafeInteger(x) && x >= 0;   // số nguyên AN TOÀN (1e21 không qua — tiền phải cộng nhân đúng)

module.exports = { DON_VI_LAM_TRON, giaKenh, giaKenhDong, phanNghin, tienDon, chuanMaSan, kiemTienTo, soNguyenKhongAm };
