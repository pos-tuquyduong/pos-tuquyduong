/**
 * KHOA-KH-1 — phép tính thuần của khoá tài khoản khách (bài thử cong_cu/thu_KHOAKH1.js mục T).
 */
const MAU_NGAY = /^\d{4}-\d{2}-\d{2}$/;
const LY_DO_TOI_DA = 200;   // ký tự, sau khi cắt dấu cách hai đầu

/** Ô ngày hết hạn đình chỉ (`YYYY-MM-DD`, giờ VN) → { den } | { loi }. Trống → den null (khoá tới khi mở). Ngày ≥ hôm nay → khoá HẾT ngày đó:
 *  den = 00:00 ngày hôm sau. Hôm qua, ngày không có thật, sai dạng → HAN_KHONG_HOP_LE. `homNay` = getToday() (cùng dạng). */
function chuanHan(ngay, homNay) {
  if (ngay === undefined || ngay === null || (typeof ngay === 'string' && ngay.trim() === '')) return { den: null };
  if (typeof ngay !== 'string' || !MAU_NGAY.test(ngay.trim())) return { loi: 'HAN_KHONG_HOP_LE' };
  const s = ngay.trim();
  const d = new Date(s + 'T00:00:00Z');
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s || s < homNay) return { loi: 'HAN_KHONG_HOP_LE' };
  d.setUTCDate(d.getUTCDate() + 1);
  return { den: d.toISOString().slice(0, 10) + 'T00:00:00' };
}

/** Lý do khoá / mở / xoá → { lyDo } | { loi: 'LY_DO_KHONG_HOP_LE' } (bắt buộc, 1..LY_DO_TOI_DA ký tự sau khi cắt). */
function chuanLyDo(s) {
  const t = typeof s === 'string' ? s.trim() : '';
  return t && t.length <= LY_DO_TOI_DA ? { lyDo: t } : { loi: 'LY_DO_KHONG_HOP_LE' };
}

module.exports = { chuanHan, chuanLyDo, LY_DO_TOI_DA };
