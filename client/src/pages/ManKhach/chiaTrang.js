/**
 * Chia nội dung lúc rảnh thành các "màn" thật sự hiện được (hàm thuần — bài thử MAN-KHACH-MENU-1 dựng thẳng file này).
 * Thứ tự, bật / tắt, số giây do máy chủ trả trong `nd.trang`. Trang không có gì để hiện thì bỏ qua (Giờ vàng không chạy, chưa có địa chỉ App,
 * menu rỗng). Menu: mỗi trang MỘT nhóm, tối đa MON_MOI_TRANG món; nhóm dài tách nhiều trang, mỗi trang đủ số giây của trang menu.
 * Món do máy chủ gửi đã bỏ topping và món hết hàng; `nhom` là TÊN nhóm (rỗng nếu món chưa thuộc nhóm nào).
 */
export const MON_MOI_TRANG = 8;   // khớp lưới 4 × 2 (ngang) / 2 × 4 (dọc) trong manKhach.css

export function dungDanhSach(nd) {
  const ra = [];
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
  }
  return ra;
}
