/** BAOCAO-KM-1 — câu chữ của thẻ "Khuyến mãi có hiệu quả không?": hàm thuần, kết luận do máy chủ tính (bao_cao/khuyenMai.js). */
import { dinhDangTien } from '../../utils/hoaDon.js';
import { so } from './chuMon.js';

/** Số trung bình mỗi ngày: tròn nghìn cho dễ đọc. */
export const nghin = (v) => Math.round(v / 1000) * 1000;
const ngay = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
export const gioVang = (g) => `${g[0].replace(/:00$/, '')} – ${g[1].replace(/:00$/, '')} giờ`;
/** Tên trên nút; hai lần Giờ vàng cùng khung thì kèm ngày bắt đầu. */
export const tenNut = (x, ds) => (x.loai === 'gio_vang' ? `Giờ vàng ${gioVang(x.gio)}${ds.some((y) => y !== x && y.loai === 'gio_vang' && y.gio.join() === x.gio.join()) ? `, từ ${ngay(x.tu)}` : ''}` : x.ten);
export const tenPhan = (x) => (x.loai === 'gio_vang' ? `Trong khung ${gioVang(x.gio)}` : 'Các món được giảm');

/** Kết luận → { kieu: 'tot' | 'xau' | 'cho', dau, chu }. */
export function cauKetLuan(x) {
  const [lyA, lyB] = x.ly || [0, 0], [tA, tB] = x.tien_ngay || [0, 0], tang = Math.round((lyB - lyA) * 10) / 10, tien = dinhDangTien(Math.abs(nghin(tB) - nghin(tA))), phan = x.loai === 'gio_vang' ? 'Khung giờ này' : 'Món được giảm', khac = x.loai === 'gio_vang' ? 'giờ khác' : 'món khác';
  const khongThem = tB < tA ? `thu ít đi ${tien}` : 'không thu thêm được bao nhiêu';
  const itThem = tang > 0 ? `chỉ bán thêm ${so(tang)} ly mỗi ngày` : 'không bán được nhiều hơn';   // như số đang hiện ngay dưới
  const cau = {
    dong_hon: ['tot', 'Có hiệu quả', `${phan} bán thêm ${so(tang)} ly mỗi ngày. Đã giảm giá mà mỗi ngày vẫn thu thêm ${tien}.`],
    doi_gio: ['xau', 'Chưa hiệu quả', x.loai === 'gio_vang' ? `Khung giờ này đông hơn, nhưng chủ yếu là khách dời từ giờ khác sang. Mỗi ngày ${khongThem}.` : `Món được giảm bán nhiều hơn, nhưng chủ yếu là khách đổi từ món khác sang. Mỗi ngày ${khongThem}.`],
    giam_nhieu: ['xau', 'Chưa hiệu quả', `${phan} bán thêm ${so(tang)} ly mỗi ngày, nhưng không bù được phần đã giảm giá. Mỗi ngày thu ít đi ${tien}.`],
    khong_dong: ['xau', 'Chưa hiệu quả', `${phan} ${itThem}, mỗi ngày thu ít đi ${tien}.`],
    khong_nho: ['cho', 'Bán khá hơn, chưa chắc nhờ khuyến mãi này', `Mỗi ngày thu thêm ${tien}, còn ${phan.toLowerCase()} ${itThem}.`],
    khac_nhieu: ['cho', 'Bán khá hơn, chưa chắc nhờ khuyến mãi này', `Mỗi ngày thu thêm ${tien}, nhưng số ly tăng chủ yếu ở ${khac}.`],
    viec_khac: ['cho', 'Thu ít đi, chủ yếu do chuyện khác', `${phan} bán thêm ${so(tang)} ly mỗi ngày, mà cả ngày vẫn thu ít đi ${tien}. Phần giảm giá và khách dời sang không đủ gây ra mức đó.`],
    dong_khong_loi: ['cho', 'Gần như không đổi', `${phan} bán thêm ${so(tang)} ly mỗi ngày, nhưng tiền thu về mỗi ngày gần như cũ.`],
    khong_doi: ['cho', 'Gần như không đổi', `${phan} ${itThem}, tiền thu về mỗi ngày gần như trước.`],
    chua_giam: ['cho', 'Chưa nói được', 'Trong những ngày đem so có quá ít ngày khách mua giá giảm. Xem lại đã chọn món giảm giá chưa.'],
    truoc_da_giam: ['cho', 'Chưa nói được', `Ngay trước đó ${x.loai === 'gio_vang' ? 'giờ này' : 'các món này'} cũng vừa giảm giá, chưa có đủ 7 ngày bán giá thường để so.`],
    moi_chay: ['cho', 'Chưa nói được', !x.dang_chay ? `Chỉ có ${so(x.so_ngay)} ngày giảm giá trọn vẹn. Cần ít nhất 7 ngày mới so được.` : x.so_ngay > 0 ? `Mới có ${so(x.so_ngay)} ngày giảm giá trọn vẹn. Đủ 7 ngày máy mới so, để không kết luận vội.` : 'Chưa có ngày nào giảm giá trọn vẹn. Đủ 7 ngày máy mới so, để không kết luận vội.'],
    truoc_it: ['cho', 'Chưa nói được', 'Trước khi có khuyến mãi, quán bán được quá ít ngày nên không có gì để so.'],
    sau_it: ['cho', 'Chưa nói được', 'Lúc có khuyến mãi, quán bán quá ít ngày nên chưa so được.'],
  }[x.ly_do];
  return { kieu: cau[0], dau: cau[1], chu: cau[2] };
}
/** Kết luận của chương trình, voucher. Ô chỉ xanh khi khách trả nhiều hơn phần đã tặng. */
export function cauLuot(x) {
  if (!x.so_don) return { kieu: 'cho', dau: 'Chưa có đơn nào dùng', chu: '' };
  const moi = x.khach_moi ? `, ${so(x.khach_moi)} người là khách mới` : '';
  return { kieu: x.khach_tra > x.da_giam ? 'tot' : 'cho', dau: x.da_giam > 0 ? `Cứ tặng 1.000đ thì khách trả ${dinhDangTien(Math.round((x.khach_tra / x.da_giam) * 1000))}` : 'Chưa tặng đồng nào', chu: `${so(x.so_don)} đơn đã dùng${moi}.` };
}
/** Dòng nhỏ: dựa vào đâu. */
export const cauCoSo = (x) => `So ${so(x.so_ngay_so)} ngày${x.so_ngay > x.so_ngay_so ? ' đầu' : ''} (${ngay(x.sau.tu)} đến ${ngay(x.sau.den)}) với ${so(x.so_ngay_so)} ngày trước đó, tính trung bình mỗi ngày có bán. Không gồm tiền bán gói, thẻ, phí giao. Chưa trừ tiền nguyên liệu.`;
