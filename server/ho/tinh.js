/**
 * DONVI-1a — phép tính thuần của "nhiều hộ kinh doanh" (không đọc CSDL; bài thử cong_cu/thu_DONVI1a.js mục B gọi thẳng).
 * - Lịch = danh sách khung { tu: 'HH:MM', den: 'HH:MM', ho } NỬA MỞ [tu, den): "Từ" tính, "Đến" không tính (chủ quán Q1 18.12 — 12:00 đúng là
 *   hộ của khung sau). Khung nối liền (den khung trước = tu khung sau), không vắt qua nửa đêm. Ngoài mọi khung → hộ mặc định.
 * - Đổi tay { ho, het_luc } thắng lịch tới het_luc (Q3: hết khung đang chạy; ngoài khung → đầu khung kế; hết khung trong ngày → hết ngày).
 * - Giờ là chuỗi giờ VN `YYYY-MM-DDTHH:mm:ss` của getNow — so chuỗi, không Date (Render chạy UTC).
 */
const { addDaysToDateString } = require('../utils/helpers');

const MAU_GIO = /^([01]\d|2[0-3]):[0-5]\d$/;
const KHUNG_TOI_DA = 24;
const loi = (code, error) => ({ loi: { code, error } });

/** Kiểm lịch trước khi lưu. hoDung = Set id hộ đang dùng. → { loi: { code, error } } | { sach: [...khung đã xếp theo giờ] }. */
function kiemLich(lich, hoDung) {
  if (!Array.isArray(lich) || lich.length > KHUNG_TOI_DA) return loi('LICH_HO_SAI', `Lịch phải là danh sách tối đa ${KHUNG_TOI_DA} khung giờ`);
  const sach = [];
  for (const k of lich) {
    if (!k || typeof k !== 'object' || !MAU_GIO.test(String(k.tu)) || !MAU_GIO.test(String(k.den))) {
      return loi('LICH_HO_SAI', 'Giờ phải dạng HH:MM (vd 06:00, 12:00)');
    }
    if (k.tu >= k.den) return loi('LICH_HO_QUA_DEM', `Khung ${k.tu}–${k.den}: giờ "Đến" phải sau giờ "Từ" (khung không vắt qua nửa đêm)`);
    if (!hoDung.has(Number(k.ho))) return loi('HO_KHONG_DUNG', `Khung ${k.tu}–${k.den}: hộ kinh doanh không có hoặc đang tắt`);
    sach.push({ tu: k.tu, den: k.den, ho: Number(k.ho) });
  }
  if (sach.length && hoDung.size < 2) return loi('LICH_HO_MOT_HO', 'Quán mới có một hộ kinh doanh — thêm hộ thứ hai rồi mới đặt khung giờ');
  sach.sort((a, b) => (a.tu < b.tu ? -1 : 1));
  for (let i = 1; i < sach.length; i++) {
    const truoc = sach[i - 1], sau = sach[i];
    if (sau.tu > truoc.den) {
      return loi('LICH_HO_HO', `Khung ${i + 1} bắt đầu ${sau.tu} nhưng khung ${i} kết thúc ${truoc.den} — các khung phải nối liền: giờ "Đến" của khung trước`
        + ` = giờ "Từ" của khung sau (vd 06:00–12:00 rồi 12:00–19:00; đúng ${sau.tu} là của khung sau)`);
    }
    if (sau.tu < truoc.den) return loi('LICH_HO_CHONG', `Khung ${i + 1} bắt đầu ${sau.tu} trước khi khung ${i} kết thúc ${truoc.den} — các khung không được chồng nhau`);
  }
  return { sach };
}

/** Đổi tay còn hạn lúc `now` (so chuỗi giờ VN). */
/** MỘT vị từ "giờ thuộc khung" (Q1: "Từ" tính, "Đến" không tính) — dùng cho cả hộ đang bán lẫn hạn đổi tay. */
const khungLuc = (lich, gio) => lich.find((x) => x.tu <= gio && gio < x.den);

const doiTayConHan = (doiTay, now) => !!(doiTay && doiTay.ho && doiTay.het_luc && now < doiTay.het_luc);

/** Hộ bán lúc `now`. cauHinh = { lich, macDinh, doiTay }. → { ho, theo: 'doi_tay' | 'lich' | 'mac_dinh', den? (hết lúc, giờ VN đầy đủ) }. */
function hoTheoGio({ lich = [], macDinh = 1, doiTay = null }, now) {
  if (doiTayConHan(doiTay, now)) return { ho: Number(doiTay.ho), theo: 'doi_tay', den: doiTay.het_luc };
  const gio = now.slice(11, 16);
  const k = khungLuc(lich, gio);
  return k ? { ho: Number(k.ho), theo: 'lich', den: `${now.slice(0, 10)}T${k.den}:00` } : { ho: Number(macDinh) || 1, theo: 'mac_dinh' };
}

/** Hạn của lần đổi tay bấm lúc `now` (Q3): hết khung đang chạy → đầu khung kế tiếp hôm nay → hết ngày (00:00:00 ngày mai). */
function hanDoiTay(lich, now) {
  const gio = now.slice(11, 16), ngay = now.slice(0, 10);
  const dang = khungLuc(lich, gio);
  if (dang) return `${ngay}T${dang.den}:00`;
  const ke = lich.filter((x) => x.tu > gio).sort((a, b) => (a.tu < b.tu ? -1 : 1))[0];
  return ke ? `${ngay}T${ke.tu}:00` : `${addDaysToDateString(ngay, 1)}T00:00:00`;
}

/** Hộ của một phiên thanh toán: phiên tạo trước nâng cấp 099 (ho_id NULL) = quán một hộ = hộ 1. */
const hoCuaPhien = (p) => Number(p?.ho_id) || 1;

module.exports = { MAU_GIO, kiemLich, hoTheoGio, hanDoiTay, doiTayConHan, hoCuaPhien };
