/**
 * THONG-BAO-KM-2 bước 4 — mã săn sale: mã giảm giá CHUNG chủ quán bật "Hiện trên App". MỘT vị từ cho cửa App (GET /api/kh/ma-san-sale),
 * ô chọn mã của màn soạn tin (/khoi-tao) và `mo = ma:<MÃ>` (mo.js — kiểm lúc soạn và lại lúc gửi).
 * Khách dùng mã qua ô `ma_giam` sẵn có của đơn (orders.js) — KHÔNG có đường tiền mới ở đây.
 * Không bao giờ lộ mã RIÊNG của khách (voucher ví mọi nguồn, mã in bill, mã chính chủ) dù dòng có hien_app = 1 (sửa tay / khôi phục).
 */
const { getToday } = require('../utils/helpers');
const { moTaVoucher, kieuCuaMa } = require('../utils/voucherCode');
const { MAU_MA } = require('./mo');

// Mã riêng của khách: cùng cách orders.js nhận ra voucher (dòng ví bất kỳ nguồn) + mã in bill + chính chủ.
const LA_MA_RIENG = `(d.chinh_chu = 1 OR EXISTS (SELECT 1 FROM pos_voucher_grants g WHERE UPPER(g.code) = UPPER(d.code))
  OR EXISTS (SELECT 1 FROM pos_signup_codes s WHERE UPPER(s.code) = UPPER(d.code)))`;
// Đang dùng được ở quầy: cùng phép ngày / lượt của orders.js (ngày VN, so chuỗi; usage_limit ≤ 0 = không giới hạn).
const DANG_HIEN = `d.is_active = 1 AND d.hien_app = 1 AND NOT ${LA_MA_RIENG}
  AND (d.valid_from IS NULL OR d.valid_from = '' OR d.valid_from <= ?) AND (d.valid_to IS NULL OR d.valid_to = '' OR d.valid_to >= ?)
  AND (COALESCE(d.usage_limit, 0) <= 0 OR COALESCE(d.used_count, 0) < d.usage_limit)`;

/** Câu khách thấy: dùng moTaVoucher (một hàm cho mọi câu voucher) bỏ phần " · HSD …" — hạn trả riêng ở het_han (mã không hạn thì không có "NaN ngày"). */
const moTa = (d) => moTaVoucher({ kieu: kieuCuaMa(d), gia_tri: d.discount_value, tran: d.max_discount,
  don_toi_thieu: d.discount_scope === 'item' ? 0 : d.min_order, ap_dung: d.discount_scope === 'item' ? 'mon' : d.ap_dung || 'tat_ca', het_han: '0000-00-00' }).replace(/ · HSD .*$/, '');

/** Danh sách mã đang hiện → [{ ma, mo_ta, het_han, con_luot }] (con_luot null = không giới hạn; không lộ số lượt đã dùng).
 *  ma: chỉ đúng mã đó · ngay: ngày VN xét hạn (mặc định hôm nay; tin hẹn xét theo ngày gửi). */
async function dsMa(csdl, { ma, ngay = getToday() } = {}) {
  const ds = await csdl.query(`SELECT d.* FROM pos_discount_codes d WHERE ${DANG_HIEN}${ma ? ' AND d.code = ?' : ''} ORDER BY d.valid_to IS NULL, d.valid_to, d.id`,
    [ngay, ngay, ...(ma ? [ma] : [])]);
  return ds.filter((d) => MAU_MA.test(d.code)).map((d) => ({
    ma: d.code, mo_ta: moTa(d), het_han: d.valid_to ? String(d.valid_to).slice(0, 10) : null,
    con_luot: Number(d.usage_limit) > 0 ? Math.max(0, Number(d.usage_limit) - Number(d.used_count || 0)) : null,
  }));
}

/** Mã chủ quán muốn bật "Hiện trên App" có hiện được không → mã lỗi | null. Mã riêng của khách → MA_RIENG_KHONG_HIEN_APP; ký tự ngoài A–Z 0–9 _ - → MA_KY_TU_LA. */
async function loiHienApp(csdl, code, chinhChu = 0) {   // chinhChu: cờ của dòng đang sửa (đổi chữ mã → tra theo chữ mới chưa thấy dòng đó)
  const c = String(code || '').trim().toUpperCase();
  if (!MAU_MA.test(c)) return 'MA_KY_TU_LA';
  const r = await csdl.queryOne(`SELECT 1 AS c FROM (SELECT ? AS code,
      MAX(?, COALESCE((SELECT MAX(chinh_chu) FROM pos_discount_codes WHERE UPPER(code) = UPPER(?)), 0)) AS chinh_chu) d
    WHERE ${LA_MA_RIENG}`, [c, Number(chinhChu) ? 1 : 0, c]);
  return r ? 'MA_RIENG_KHONG_HIEN_APP' : null;
}

module.exports = { dsMa, loiHienApp };
