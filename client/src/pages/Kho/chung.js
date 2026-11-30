/** KHO-2a — hàm hiển thị dùng chung của màn Kho (không có quy tắc nghiệp vụ: máy chủ tính hết). */
export const boDau = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
export const so = (x) => (x == null ? '—' : Number(Number(x).toFixed(3)).toLocaleString('vi-VN'));
/** KHO-GON-2 D5: số gọn cho Ô NHẬP (không dấu nghìn — ô number đọc được): bỏ đuôi lỗi số thực (4.199999999999999 → '4.2') theo 15 CHỮ SỐ CÓ NGHĨA,
 *  KHÔNG cắt số chữ số thập phân — 1/30 giữ 0.0333333333333333, 0.0004 giữ 0.0004 (soát vòng 1: cắt 3 chữ số làm đổi lượng công thức khi bấm Sửa → Lưu). */
export const soGon = (x) => (x == null || x === '' ? '' : String(Number(Number(x).toPrecision(15))));
/** KHO-MON-1 C6: lượng hiện cho người đọc — g ≥ 1.000 → kg, ml ≥ 1.000 → lít (chỉ hiển thị; số do máy chủ triển khai). */
export const hienLuong = (x, dv) => (dv === 'g' && Number(x) >= 1000 ? `${so(Number(x) / 1000)} kg` : dv === 'ml' && Number(x) >= 1000 ? `${so(Number(x) / 1000)} lít` : `${so(x)} ${dv || ''}`.trim());
export const tien = (x) => (x == null ? '—' : Number(x).toLocaleString('vi-VN') + 'đ');
/** '2026-11-07T06:00:00' → '06:00 07/11' (chuỗi giờ VN của máy chủ, không đổi múi giờ). */
export const gio = (luc) => (luc ? `${luc.slice(11, 16)} ${luc.slice(8, 10)}/${luc.slice(5, 7)}` : '—');
/** Mã mỗi lần mở màn xác nhận — bấm "Xuất kho nguyên liệu" hai lần máy chủ trả cùng một phiếu. */
export const maGuiMoi = () => (window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
export const TRANG_THAI = { nhap: 'Nháp', cho_duyet: 'Chờ duyệt', da_duyet: 'Đã duyệt', huy: 'Đã huỷ' };
export const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
/** KHO-2b: lượng gõ theo đơn vị HIỆN → đơn vị LƯU gửi máy chủ (1 đơn vị hiện = he_so_doi đơn vị lưu) và ngược lại. */
export const veLuu = (x, heSo) => Number(x) * (heSo || 1);
export const raHien = (x, heSo) => Number(x) / (heSo || 1);
export const SU_CO = { hong: 'Hỏng', do_vo: 'Đổ vỡ', het_han: 'Hết hạn', noi_bo: 'Dùng nội bộ', khac: 'Khác' };
// KHO-3a: nhãn để ĐỌC — thêm phiếu bán (máy ghi khi bán; không có trong danh sách chọn của màn Phát sinh)
export const TEN_SU_CO = { ...SU_CO, ban_hang: 'Bán hàng' };

// ── KHO-MON-1: màn sửa món (SanPham.jsx) — hàm thuần, bài thử thu_KHOMON1 gọi thật ──
export const DON_VI_MON_MOI = 'ly';
/** Nhóm Topping = nhóm cố định — máy chủ đánh dấu co_dinh trong nhom_mon (utils/topping.js MA_NHOM_CO_DINH), màn không chép mã nhóm. */
export const laNhomTopping = (dl, ma) => !!dl.nhom_mon.find((n) => n.ma === ma)?.co_dinh;
/** KHO-MON-1 — dữ liệu món → giá trị các ô của màn sửa (cũng là ảnh chụp để so "có thay đổi"). */
export function oCua(sp, dl) {
  const laTp = laNhomTopping(dl, sp?.category);
  // Dữ liệu cũ: id trong danh sách mà món đó KHÔNG CÒN là topping → rơi ngay lúc nạp (cùng vị từ quầy / máy chủ: la_topping) — người dùng không có chip
  // để bỏ tick id đó (soát lần 2). Topping còn là topping nhưng đã ẩn thì giữ — hiện chip "· đã ẩn" để bỏ tick.
  const dsLaTopping = new Set(dl.san_pham.filter((p) => p.la_topping).map((p) => p.id));
  const tpHopLe = laTp ? [] : (sp?.topping_cho_mon || []).filter((id) => dsLaTopping.has(id));
  return {
    name: sp?.name ?? '', category: sp?.category ?? (dl.nhom_mon.find((n) => !n.co_dinh)?.ma || ''), price: sp?.price == null ? '' : String(sp.price), unit: sp?.unit || DON_VI_MON_MOI,
    is_active: sp ? Number(sp.is_active) === 1 : true,
    kieu: sp?.kieu ?? 'chua_dinh_luong', han_ngay: sp?.han_ngay == null ? '' : String(sp.han_ngay), me_ra: sp?.me_ra == null ? '' : String(sp.me_ra),
    me_ghi: sp?.me_ghi ?? '', cho_ban_thieu: Number(sp?.cho_ban_thieu) === 1,
    dong: (sp?.cong_thuc || []).map((d) => (d.nguyen_lieu_id ? { loai: 'nl', id: d.nguyen_lieu_id, so: soGon(d.luong_hien) } : { loai: 'sp', id: d.thanh_phan_id, so: soGon(d.luong) })),
    co_tp: tpHopLe.length > 0, topping: tpHopLe,
    ghi_chu_nhanh: sp?.ghi_chu_nhanh || [],
    ban_rieng: sp?.gia_ban_rieng != null, gia_ban_rieng: sp?.gia_ban_rieng == null ? '' : String(sp.gia_ban_rieng),
    mon_duoc_them: sp ? dl.san_pham.filter((p) => !p.la_topping && (p.topping_cho_mon || []).includes(sp.id)).map((p) => p.id) : [],
  };
}

