/**
 * DONVI-1a — phép tính thuần của "nhiều hộ kinh doanh" (không đọc CSDL; bài thử cong_cu/thu_DONVI1a.js mục B gọi thẳng).
 * - Lịch = danh sách khung { tu: 'HH:MM', den: 'HH:MM', ho } NỬA MỞ [tu, den): "Từ" tính, "Đến" không tính (chủ quán Q1 18.12 — 12:00 đúng là
 *   hộ của khung sau). Khung nối liền (den khung trước = tu khung sau) TRONG từng ngày, không vắt qua nửa đêm. Ngoài mọi khung → hộ mặc định.
 * - LICH-HO-2: khung kèm `thu` [1–7, 1 = thứ Hai] chỉ chạy các thứ đó; kèm `ngay` 'YYYY-MM-DD' chỉ chạy ngày đó và THẮNG lịch theo thứ;
 *   { ngay, nghi: true } = cả ngày hộ mặc định. Không `thu` lẫn `ngay` = mọi ngày (lịch cũ).
 * - Đổi tay { ho, het_luc } thắng lịch tới het_luc (Q3: hết khung đang chạy; ngoài khung → đầu khung kế; hết khung trong ngày → hết ngày).
 * - Giờ là chuỗi giờ VN `YYYY-MM-DDTHH:mm:ss` của getNow — so chuỗi, không Date (Render chạy UTC).
 */
const { addDaysToDateString } = require('../utils/helpers');
const { thuCua } = require('../utils/gioHoatDong');

const MAU_GIO = /^([01]\d|2[0-3]):[0-5]\d$/;
const KHUNG_TOI_DA = 24;   // khung tuần
const NGAY_TOI_DA = 60;    // ngày cụ thể (chưa qua)
const TEN_THU = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];   // thu 1…7
const loi = (code, error) => ({ loi: { code, error } });

/** Dòng ngày cụ thể đã qua (khung tuần không có `ngay` → không bao giờ qua). */
const ngayDaQua = (k, homNay) => k.ngay < homNay;
const laNgayThat = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && addDaysToDateString(s, 0) === s;
const laThu = (thu) => Array.isArray(thu) && thu.length > 0 && thu.every((t) => TEN_THU[t - 1] && Number.isInteger(t)) && new Set(thu).size === thu.length;

/** Các khung (đã xếp theo giờ) của MỘT ngày phải nối liền, không chồng. `dau` = tên thứ đứng đầu lời báo. → lỗi | null. */
function kiemNoiLien(khung, dau) {
  for (let i = 1; i < khung.length; i++) {
    const truoc = khung[i - 1], sau = khung[i];
    if (sau.tu > truoc.den) {
      return loi('LICH_HO_HO', `${dau}Khung ${i + 1} bắt đầu ${sau.tu} nhưng khung ${i} kết thúc ${truoc.den} — các khung phải nối liền: giờ "Đến" của khung trước`
        + ` = giờ "Từ" của khung sau (vd 06:00–12:00 rồi 12:00–19:00; đúng ${sau.tu} là của khung sau)`);
    }
    if (sau.tu < truoc.den) return loi('LICH_HO_CHONG', `${dau}Khung ${i + 1} bắt đầu ${sau.tu} trước khi khung ${i} kết thúc ${truoc.den} — các khung không được chồng nhau`);
  }
  return null;
}

/** Kiểm lịch trước khi lưu. hoDung = Set id hộ đang dùng; ngày cụ thể trước `homNay` (có thật) được bỏ đi, không kiểm tiếp.
 *  → { loi: { code, error } } | { sach: [...khung tuần xếp theo giờ, ...ngày cụ thể xếp theo ngày] }. */
function kiemLich(lich, hoDung, homNay = '') {
  if (!Array.isArray(lich)) return loi('LICH_HO_SAI', `Lịch phải là danh sách tối đa ${KHUNG_TOI_DA} khung giờ`);
  const tuan = [], theoNgay = [];
  for (const k of lich) {
    if (!k || typeof k !== 'object') return loi('LICH_HO_SAI', 'Mỗi dòng của lịch phải là một khung giờ');
    const coNgay = k.ngay !== undefined, nghi = k.nghi === true;
    if (coNgay && !laNgayThat(k.ngay)) return loi('LICH_HO_SAI', 'Ngày cụ thể không đúng hoặc không có trong lịch');
    if (k.nghi !== undefined && typeof k.nghi !== 'boolean') return loi('LICH_HO_SAI', 'Mục "cả ngày" chỉ nhận có hoặc không');
    if (nghi && !coNgay) return loi('LICH_HO_SAI', 'Mục "cả ngày" phải kèm một ngày cụ thể');
    if (k.thu !== undefined && coNgay) return loi('LICH_HO_SAI', 'Một dòng chỉ được theo thứ trong tuần hoặc theo ngày cụ thể, không cả hai');
    if (k.thu !== undefined && !laThu(k.thu)) return loi('LICH_HO_SAI', 'Chọn ít nhất một thứ trong tuần, mỗi thứ một lần (T2 đến CN)');
    if (coNgay && ngayDaQua(k, homNay)) continue;
    if (coNgay && theoNgay.some((x) => x.ngay === k.ngay)) return loi('LICH_HO_SAI', `Ngày ${k.ngay.split('-').reverse().join('/')} có hai dòng — mỗi ngày chỉ một dòng`);
    if (nghi) { theoNgay.push({ ngay: k.ngay, nghi: true }); continue; }
    if (!MAU_GIO.test(String(k.tu)) || !MAU_GIO.test(String(k.den))) return loi('LICH_HO_SAI', 'Giờ phải dạng HH:MM (vd 06:00, 12:00)');
    if (k.tu >= k.den) return loi('LICH_HO_QUA_DEM', `Khung ${k.tu}–${k.den}: giờ "Đến" phải sau giờ "Từ" (khung không vắt qua nửa đêm)`);
    if (!hoDung.has(Number(k.ho))) return loi('HO_KHONG_DUNG', `Khung ${k.tu}–${k.den}: hộ kinh doanh không có hoặc đang tắt`);
    const khung = { tu: k.tu, den: k.den, ho: Number(k.ho) };
    if (coNgay) theoNgay.push({ ngay: k.ngay, ...khung });
    else tuan.push(k.thu ? { ...khung, thu: [...k.thu].sort((a, b) => a - b) } : khung);
  }
  if (tuan.length > KHUNG_TOI_DA) return loi('LICH_HO_SAI', `Lịch phải là danh sách tối đa ${KHUNG_TOI_DA} khung giờ`);
  if (theoNgay.length > NGAY_TOI_DA) return loi('LICH_HO_SAI', `Tối đa ${NGAY_TOI_DA} ngày cụ thể — bỏ bớt ngày không cần`);
  if (tuan.length + theoNgay.length && hoDung.size < 2) return loi('LICH_HO_MOT_HO', 'Quán mới có một hộ kinh doanh — thêm hộ thứ hai rồi mới đặt khung giờ');
  tuan.sort((a, b) => (a.tu < b.tu ? -1 : 1));
  theoNgay.sort((a, b) => (a.ngay < b.ngay ? -1 : 1));
  const coThu = tuan.some((k) => k.thu);
  for (let t = 1; t <= TEN_THU.length; t++) {
    const hong = kiemNoiLien(khungCuaThu(tuan, t), coThu ? `${TEN_THU[t - 1]}: ` : '');
    if (hong) return hong;
  }
  return { sach: [...tuan, ...theoNgay] };
}

/** Khung tuần chạy vào thứ `thu` (1 = thứ Hai … 7 = Chủ nhật); khung không có `thu` = mọi ngày. */
const khungCuaThu = (tuan, thu) => tuan.filter((k) => !k.thu || k.thu.includes(thu));

/** CHỖ DUY NHẤT đổi lịch thành các khung của một ngày: dòng ngày cụ thể THẮNG lịch theo thứ (`nghi` → không khung nào = hộ mặc định cả ngày).
 *  thuCua tính trên chuỗi ngày bằng UTC → không theo múi giờ máy. */
function khungCuaNgay(lich, ngay) {
  const rieng = lich.find((k) => k.ngay === ngay);
  if (rieng) return rieng.nghi ? [] : [rieng];
  return khungCuaThu(lich.filter((k) => !k.ngay), thuCua(ngay) - 1);   // thuCua: 2 = thứ Hai … 8 = Chủ nhật
}

/** MỘT vị từ "giờ thuộc khung" (Q1: "Từ" tính, "Đến" không tính) — dùng cho cả hộ đang bán lẫn hạn đổi tay. */
const khungLuc = (khung, gio) => khung.find((x) => x.tu <= gio && gio < x.den);

/** Đổi tay còn hạn lúc `now` (so chuỗi giờ VN). */
const doiTayConHan = (doiTay, now) => !!(doiTay && doiTay.ho && doiTay.het_luc && now < doiTay.het_luc);

/** Hộ bán lúc `now`. cauHinh = { lich, macDinh, doiTay }. → { ho, theo: 'doi_tay' | 'lich' | 'mac_dinh', den? (hết lúc, giờ VN đầy đủ) }. */
function hoTheoGio({ lich = [], macDinh = 1, doiTay = null }, now) {
  if (doiTayConHan(doiTay, now)) return { ho: Number(doiTay.ho), theo: 'doi_tay', den: doiTay.het_luc };
  const gio = now.slice(11, 16);
  const k = khungLuc(khungCuaNgay(lich, now.slice(0, 10)), gio);
  return k ? { ho: Number(k.ho), theo: 'lich', den: `${now.slice(0, 10)}T${k.den}:00` } : { ho: Number(macDinh) || 1, theo: 'mac_dinh' };
}

/** Hạn của lần đổi tay bấm lúc `now` (Q3): hết khung đang chạy → đầu khung kế tiếp hôm nay → hết ngày (00:00:00 ngày mai). */
function hanDoiTay(lich, now) {
  const gio = now.slice(11, 16), ngay = now.slice(0, 10);
  const khung = khungCuaNgay(lich, ngay);
  const dang = khungLuc(khung, gio);
  if (dang) return `${ngay}T${dang.den}:00`;
  const ke = khung.filter((x) => x.tu > gio).sort((a, b) => (a.tu < b.tu ? -1 : 1))[0];
  return ke ? `${ngay}T${ke.tu}:00` : `${addDaysToDateString(ngay, 1)}T00:00:00`;
}

/** Hộ của một phiên thanh toán: phiên tạo trước nâng cấp 099 (ho_id NULL) = quán một hộ = hộ 1. */
const hoCuaPhien = (p) => Number(p?.ho_id) || 1;

/** DONVI-1b — tông màu của quầy theo hộ (chủ quán Q13 + MAU 26.12). `ma` = thuộc tính data-tong của màn (client/src/index.css — bài thử so bằng). */
const TONG = [
  { ma: 'do_son', ten: 'Đỏ son' },
  { ma: 'hong_pastel', ten: 'Hồng pastel' },
  { ma: 'xanh_ngoc', ten: 'Xanh ngọc phỉ thuý' },
  { ma: 'xanh_thien_thanh', ten: 'Xanh thiên thanh' },
];
const tongMacDinh = (ho) => (Number(ho) === 1 ? 'do_son' : 'xanh_thien_thanh');

module.exports = { TONG, tongMacDinh, MAU_GIO, ngayDaQua, kiemLich, hoTheoGio, hanDoiTay, doiTayConHan, hoCuaPhien };
