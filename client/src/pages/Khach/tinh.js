/**
 * KHACH-TQ-1 — phần thuần (không React, không mạng) của tab Khách: tên sáu ô, câu tổng quan, dòng khách, câu mẫu tin, cách nhắn Zalo.
 * Mã ô = mã nhóm của máy chủ (server/thong_bao/nhomKhach.js); số và danh sách đều do máy chủ trả — màn không tự đếm, tự lọc.
 * Bài thử: cong_cu/thu_KHACHTQ1.js.
 */
import { congNgay, ngayVN } from '../../utils/ngayVN.js';

/** Ô trên tab: tên, chữ sau số ở tiêu đề danh sách, `nhac` = việc nên làm (số màu cam), `gui` = nhóm nhận tin (không có = không mời gửi). */
export const O_KHACH = {
  sinh_nhat_7: { ten: 'Sinh nhật', nhac: true, gui: 'sinh_nhat_nay', dsGui: 'khách sinh nhật hôm nay' },
  'lau_chua_ghe:30': { ten: 'Lâu chưa ghé', dau: 'khách 30 ngày chưa ghé', nhac: true, gui: 'lau_chua_ghe:30' },
  the_sap_het: { ten: 'Thẻ sắp hết', dau: 'khách có thẻ sắp hết hạn', nhac: true, gui: 'the_sap_het' },
  khach_ruot: { ten: 'Khách ruột', dau: 'khách ruột', gui: 'khach_ruot' },
  moi_30: { ten: 'Khách mới', dau: 'khách mới 30 ngày qua', gui: 'moi_30' },
  co_tien_vi: { ten: 'Có tiền ví', dau: 'khách còn tiền trong ví', gui: 'co_tien_vi' },
  tat_ca: { ten: 'Tất cả', dau: 'khách' },
};

/** Câu mẫu theo nhóm (khoá = mã ô; 'mot' = nhắn một khách). Lời viết sau "<tên> ơi,"; người gửi sửa được. */
export const MAU_TIN = {
  sinh_nhat_7: [['Chúc sinh nhật', 'quán chúc mình tuổi mới thật nhiều sức khoẻ và niềm vui.'], ['Mời ghé quán', 'sinh nhật vui nhé. Hôm nay ghé quán, quán mời mình một ly trà.']],
  'lau_chua_ghe:30': [['Hỏi thăm', 'lâu rồi quán chưa gặp mình. Hôm nào tiện ghé uống ấm trà với quán nhé.'], ['Có món mới', 'quán vừa có món mới, mời mình ghé thử.']],
  the_sap_het: [['Nhắc hạn thẻ', 'thẻ của mình sắp hết hạn. Ghé quán để giữ ưu đãi nhé.']],
  khach_ruot: [['Cảm ơn', 'cảm ơn mình đã luôn ghé quán. Chúc mình một ngày nhẹ nhàng.'], ['Có món mới', 'quán vừa có món mới, để dành mời mình thử trước.']],
  moi_30: [['Cảm ơn lần đầu', 'cảm ơn mình đã ghé quán. Lần sau ghé, quán pha hợp vị hơn nữa.']],
  co_tien_vi: [['Nhắc ghé quán', 'hôm nào tiện ghé quán nhé, trong App đang có sẵn tiền để mình dùng.']],
  mot: [['Hỏi thăm', 'dạo này mình khoẻ không? Hôm nào tiện ghé uống trà với quán nhé.'], ['Cảm ơn', 'cảm ơn mình đã ghé quán hôm nay.'],
    ['Có món mới', 'quán vừa có món mới hợp với mình, mời mình ghé thử.']],
};

/** Dòng tổng quan từ `tuan` của máy chủ → [câu đậm, câu nhỏ]. Quán mới chạy chưa đủ hai tuần → không so. */
export function cauTuan({ nay, chenh, chieu }) {
  if (chieu === 'chua_du') return [`Tuần này ${nay} khách`, 'Chưa đủ số để so với tuần trước'];
  const so = 'so với cùng lúc tuần trước';
  if (chieu === 'len') return ['Quán đang lên', `Tuần này ${nay} khách, thêm ${chenh} ${so}`];
  if (chieu === 'xuong') return ['Quán đang vắng hơn', `Tuần này ${nay} khách, bớt ${-chenh} ${so}`];
  return ['Quán đều như tuần trước', `Tuần này ${nay} khách, bằng cùng lúc tuần trước`];
}

/** Phần trăm máy chủ trả ({ mau, phan_tram|null }) → chữ. Mẫu nhỏ quá → "chưa đủ số", không hiện 0%. */
export const chuPhanTram = (x) => (x?.phan_tram == null ? 'chưa đủ số' : `${x.phan_tram}%`);

const thuTuNgay = (ngay) => { const [y, m, d] = ngay.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };   // ngày lịch thuần, không múi giờ (như congNgay)
const soNgay = (tu, den) => thuTuNgay(den) - thuTuNgay(tu);

/** "YYYY-MM-DD" → "hôm nay" · "hôm qua" · "12 ngày trước". */
export function ngayTruoc(ngay, homNay = ngayVN()) {
  const n = soNgay(ngay, homNay);
  return n <= 0 ? 'hôm nay' : n === 1 ? 'hôm qua' : `${n} ngày trước`;
}

/** Dòng nhỏ dưới tên trong danh sách. Ô Sinh nhật nói ngày sinh nhật; chỗ khác nói số lần ghé. */
export function dongPhu(k, homNay = ngayVN()) {
  if (k.con_ngay === 0) return 'Sinh nhật hôm nay';
  if (k.con_ngay > 0) {
    const [, m, d] = congNgay(homNay, k.con_ngay).split('-');
    return `Sinh nhật ${Number(d)}/${Number(m)}, ${k.con_ngay === 1 ? 'ngày mai' : `còn ${k.con_ngay} ngày`}`;
  }
  if (k.cho_duyet) return 'Mới đăng ký, chưa mua lần nào';
  return k.so_ghe ? `Ghé ${k.so_ghe} lần · ${ngayTruoc(k.ghe_cuoi, homNay)}` : 'Chưa ghé lần nào';
}

/** Ô tìm đang gõ đủ một số điện thoại (9–11 chữ số) → chuỗi số; không thì null. */
export function soDangGo(q) {
  const so = String(q || '').replace(/[\s.+-]/g, '');
  return /^\d{9,11}$/.test(so) ? so : null;
}

/**
 * Nhắn Zalo một khách: chép lời nhắn TRƯỚC, chép xong mới mở Zalo đúng số (mở trước thì trình duyệt chặn chép). POS không gửi gì tới Zalo.
 * chep(chữ) → Promise; mo(đường) mở trang. Trả { chep: true | false, duong }: chép hỏng thì KHÔNG mở — màn hiện chữ để tự chép.
 */
export async function nhanZalo({ loi, sdt, chep, mo }) {
  const duong = `https://zalo.me/${String(sdt).replace(/\D/g, '')}`;
  try { await chep(loi); } catch { return { chep: false, duong }; }
  mo(duong);
  return { chep: true, duong };
}
