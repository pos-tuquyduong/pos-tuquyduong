/**
 * Chia nội dung lúc rảnh thành các "màn" thật sự hiện được (hàm thuần — bài thử MAN-KHACH-MENU-1 dựng thẳng file này).
 * Thứ tự, bật / tắt, số giây do máy chủ trả trong `nd.trang`. Trang không có gì để hiện thì bỏ qua (Giờ vàng không chạy, chưa có địa chỉ App,
 * menu rỗng). Menu: mỗi trang MỘT nhóm, tối đa MON_MOI_TRANG món; nhóm dài tách nhiều trang, mỗi trang đủ số giây của trang menu.
 * Món do máy chủ gửi đã bỏ topping và món hết hàng; `nhom` là TÊN nhóm (rỗng nếu món chưa thuộc nhóm nào).
 * MANKHACH-2a: trang `anh` (đường dẫn ảnh của kho màn khách) và `video` (mã YouTube 11 ký tự) xen kẽ đúng thứ tự cài; thiếu đường dẫn / mã, hoặc không
 * đúng dạng (phòng thủ chiều sâu — máy chủ đã kiểm) thì BỎ QUA như Giờ vàng chưa chạy.
 * AO-MANKHACH-1: hôm nay có áo (`nd.ao`, theo bảng "Áo App") → thêm trang `chao` ở ĐẦU vòng; hết áo thì trang tự mất.
 */
const DUONG_ANH = /^\/api\/pos\/man-khach\/muc\/anh\/\d+\/[0-9a-f]+$/;
const MA_VIDEO = /^(?!videoseries$)[A-Za-z0-9_-]{11}$/;   // 'videoseries' = chỗ giữ của danh sách phát YouTube, không phải mã một video
/** Chữ cái đầu của tên món (ô món chưa có ảnh / ảnh lỗi) — MỘT hàm cho ô Thực đơn lúc rảnh (TrangRanh) và món gợi ý ăn kèm (ManChonVoucher). */
export const chuCaiDau = (ten) => Array.from(String(ten).trim())[0]?.toLocaleUpperCase('vi') || '';
export const MON_MOI_TRANG = 8;   // khớp lưới 4 × 2 (ngang) / 2 × 4 (dọc) trong manKhach.css

export const GIAY_CHAO = 10;   // trang chào dịp lễ

export function dungDanhSach(nd) {
  const ra = nd?.ao?.trang_chao ? [{ loai: 'chao', giay: GIAY_CHAO, ao: nd.ao }] : [];
  for (const t of nd?.trang || []) {
    if (t.loai === 'menu') {
      const theoNhom = new Map();
      for (const m of nd.menu || []) theoNhom.set(m.nhom || '', [...(theoNhom.get(m.nhom || '') || []), m]);
      for (const [nhom, ds] of theoNhom) {
        for (let i = 0; i < ds.length; i += MON_MOI_TRANG) ra.push({ ...t, nhom, mon: ds.slice(i, i + MON_MOI_TRANG) });
      }
    } else if (t.loai === 'flash' && nd.flash?.dang_chay) ra.push({ ...t, flash: nd.flash });
    else if (t.loai === 'qr_app' && nd.dia_chi_app) ra.push({ ...t, dia_chi: nd.dia_chi_app });
    else if (t.loai === 'chu' && (t.tieu_de || t.noi_dung)) ra.push(t);
    else if (t.loai === 'anh' && DUONG_ANH.test(t.anh || '')) ra.push(t);
    else if (t.loai === 'video' && MA_VIDEO.test(t.video || '')) ra.push(t);
  }
  return ra;
}
