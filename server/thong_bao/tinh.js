/**
 * THONG-BAO-KM-1 — phép tính THUẦN của mục thông báo (không CSDL): kiểm chữ, giờ (dạng getNow `YYYY-MM-DDTHH:mm:ss`, giờ VN), giờ yên lặng,
 * cài đặt, cảnh báo chữ nhạy cảm, nền tảng máy.
 */
const { demKyTu } = require('../routes/quang-cao');   // MỘT hàm đếm ký tự nhìn thấy (chữ Việt tổ hợp = 1)
const H = require('./hangSo');

const DIEU_KHIEN = /[\u0000-\u001f\u007f]/;
const MAU_GIO = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Chữ một dòng, không rỗng, ≤ toiDa ký tự → chữ đã cắt khoảng trắng | null. */
function kiemChu(s, toiDa) {
  if (typeof s !== 'string' || DIEU_KHIEN.test(s)) return null;
  const t = s.trim();
  return t && demKyTu(t) <= toiDa ? t : null;
}

// ── Giờ: chuỗi giờ VN không hậu tố, tính như UTC cho phép cộng trừ (không lệch múi) ──
const soMs = (luc) => Date.parse(luc + 'Z');
const raLuc = (ms) => new Date(ms).toISOString().slice(0, 19);
const congGiay = (luc, giay) => raLuc(soMs(luc) + giay * 1000);
const congNgay = (luc, ngay) => congGiay(luc, ngay * 86400);
const dauNgay = (luc) => luc.slice(0, 10) + 'T00:00:00';
/** 'YYYY-MM-DDTHH:mm[:ss]' có thật → dạng đủ giây | null. */
function chuanLuc(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(s)) return null;
  const d = s.length === 16 ? s + ':00' : s;
  return Number.isFinite(soMs(d)) && raLuc(soMs(d)) === d ? d : null;
}
const phut = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));

/** Đang trong giờ yên lặng? cd = { gio_yen_tu, gio_yen_den, bo_gio_yen }. Khung qua nửa đêm (21 giờ tới 8 giờ sáng) hoặc trong ngày; tu = den → không có. */
function trongGioYen(luc, cd) {
  if (cd.bo_gio_yen) return false;
  const t = phut(luc.slice(11, 16)), tu = phut(cd.gio_yen_tu), den = phut(cd.gio_yen_den);
  if (tu === den) return false;
  return tu < den ? t >= tu && t < den : t >= tu || t < den;
}
/** Lúc hết giờ yên lặng kế tiếp sau `luc` (giờ `gio_yen_den`, hôm nay hoặc ngày mai). */
function hetGioYen(luc, cd) {
  const hom = `${luc.slice(0, 10)}T${cd.gio_yen_den}:00`;
  return hom > luc ? hom : congNgay(hom, 1);
}

/** Một khoá cài đặt tbkm_* hợp lệ? (settings.js kiểm lúc lưu; duLieu.docCaiDatKm về mặc định khi giá trị trong kho lạ) */
function kiemCaiDatKm(khoa, v) {
  const s = String(v ?? '').trim();
  if (khoa === 'tbkm_toi_da_ngay') return /^\d$/.test(s) && Number(s) >= H.TOI_DA_NGAY.min && Number(s) <= H.TOI_DA_NGAY.max;
  if (khoa === 'tbkm_gio_yen_tu' || khoa === 'tbkm_gio_yen_den') return MAU_GIO.test(s);
  if (khoa === 'tbkm_bo_gio_yen') return s === '0' || s === '1';
  return false;
}
/** Dòng pos_settings → cài đặt đang dùng (giá trị lạ → mặc định hangSo). */
function caiDatTuDong(m) {
  const v = (k) => (kiemCaiDatKm(k, m[k]) ? String(m[k]).trim() : H.CAI_DAT[k]);
  return { toi_da_ngay: Number(v('tbkm_toi_da_ngay')), gio_yen_tu: v('tbkm_gio_yen_tu'), gio_yen_den: v('tbkm_gio_yen_den'), bo_gio_yen: v('tbkm_bo_gio_yen') === '1' };
}

/** Cảnh báo (KHÔNG chặn) chữ có dạng dữ liệu riêng: SĐT, số dư, mật khẩu, OTP → [{ ma, chu }]. */
const CANH_BAO = [
  ['so_dien_thoai', /(?:^|[^\d])(?:\+?84|0)\d{8,10}(?!\d)/, 'Có dạng số điện thoại — tin gửi cho mọi khách, đừng ghi số riêng'],
  ['so_du', /số dư/i, 'Có chữ "số dư" — tin không chứa thông tin tài khoản của khách'],
  ['mat_khau', /mật khẩu/i, 'Có chữ "mật khẩu" — quán không bao giờ hỏi mật khẩu qua tin'],
  ['otp', /\bOTP\b/i, 'Có chữ "OTP" — quán không gửi mã qua tin quảng cáo'],
];
function canhBaoChu(chu) {
  const s = String(chu || '').replace(/(\d)[\s.-](?=\d)/g, '$1');
  return CANH_BAO.filter(([, mau]) => mau.test(s)).map(([ma, , loi]) => ({ ma, chu: loi }));
}

/** Nền tảng của máy: App báo thì dùng; máy cũ chưa báo → theo kênh (H.NEN_TANG_CHUA_BAO). MỘT luật, hai dạng: hàm JS (sổ gửi, sổ đồng ý) và
 *  biểu thức SQL trên bí danh `m` của tb_thiet_bi (ô Người nhận) — cả hai dựng từ cùng hằng số. */
const nenTang = (may) => (H.NEN_TANG.includes(may.nen_tang) ? may.nen_tang : H.NEN_TANG_CHUA_BAO[may.loai]);
const NEN_TANG_SQL = `(CASE WHEN m.nen_tang IN (${H.NEN_TANG.map((n) => `'${n}'`).join(', ')}) THEN m.nen_tang `
  + `${Object.entries(H.NEN_TANG_CHUA_BAO).map(([loai, n]) => `WHEN m.loai = '${loai}' THEN '${n}'`).join(' ')} END)`;

/** THONG-BAO-KM-2 — % mở của báo cáo: lượt mở từ màn khoá / máy tới được, làm tròn, trần 100 (App báo trùng); chưa máy nào tới → null. */
const phanTramMo = (moDay, ok) => (ok > 0 ? Math.min(100, Math.round((moDay * 100) / ok)) : null);
/** Thẻ {ten} có trong chữ mẫu → ['ten', …] (theo thứ tự gặp). */
const theTrong = (chu) => [...String(chu || '').matchAll(/\{([^{}\s]+)\}/g)].map((x) => x[1]);
/** Điền thẻ mẫu: {ten} → the[ten]; thẻ không có trong `the` giữ nguyên (phép kiểm thẻ lạ ở chỗ gọi). */
const dienThe = (mau, the) => String(mau || '').replace(/\{([^{}\s]+)\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(the, k) ? String(the[k]) : m));

/** THONG-BAO-KM-2: chữ tin có ĐÚNG mã (nguyên chữ, không phân biệt hoa / thường — SALE100 không tính là SALE10). Mã đã qua MAU_MA (chữ không dấu, số, _ -) — so bằng chữ hoa. */
const coMaTrongChu = (chu, ma) => new RegExp(`(^|[^A-Z0-9_-])${String(ma).toUpperCase()}(?![A-Z0-9_-])`).test(String(chu || '').toUpperCase());

module.exports = { phanTramMo, theTrong, dienThe, coMaTrongChu, kiemChu, congGiay, congNgay, dauNgay, chuanLuc, trongGioYen, hetGioYen, kiemCaiDatKm, caiDatTuDong, canhBaoChu, nenTang, NEN_TANG_SQL };
