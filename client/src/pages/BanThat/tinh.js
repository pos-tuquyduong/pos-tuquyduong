import { congGio } from '../../utils/ngayVN.js';

/** BAN-THAT-1 — hàm thuần của trang Trạng thái quán. Giờ là chuỗi giờ Việt Nam 'YYYY-MM-DDTHH:mm…' (utils/ngayVN.js), không đọc đồng hồ máy theo múi khác. */
const gioPhut = (s) => String(s).slice(11, 16);
const ngayThang = (s) => `${String(s).slice(8, 10)}/${String(s).slice(5, 7)}`;
export const cauHen = (henTat) => (henTat ? ` · tự tắt ${gioPhut(henTat)} ngày ${ngayThang(henTat)}` : '');
export const cauTuLuc = (batLuc) => (batLuc ? `${gioPhut(batLuc)} ngày ${ngayThang(batLuc)}` : '');

export const CACH_HEN = [['khong', 'Không hẹn'], ['1', '1 giờ'], ['2', '2 giờ'], ['nay', 'Hết hôm nay'], ['tu_chon', 'Tự chọn']];
/** now = 'YYYY-MM-DDTHH:mm:ss' giờ VN. → chuỗi gửi máy chủ, null = không hẹn. */
export function gioHen(cach, tuChon, now) {
  if (cach === 'khong') return null;
  if (cach === 'tu_chon') return tuChon || '';
  if (cach === 'nay') return `${now.slice(0, 10)}T23:59`;
  return congGio(now, Number(cach));
}
