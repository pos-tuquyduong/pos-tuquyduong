/**
 * GIAO-VIEC-1 — phép THUẦN của màn giao việc + nhắc (bài thử cong_cu/thu_GIAOVIEC1.js gọi thẳng). Quyền xem đã lọc ở MÁY CHỦ; lọc ở đây chỉ để tìm nhanh.
 */
export const KHOA_MAY_CHUNG = 'viec_may_quay_chung';   // localStorage: '1' = máy dùng chung ở quầy (nhắc việc không kêu)
export const TEN_AI_XEM = { rieng: 'Riêng người làm', ql: '+ Quản lý', tat_ca: 'Cả quán' };
export const TEN_CA = { sang: 'Ca sáng', toi: 'Ca tối', tat_ca: 'Cả quán' };
export const THU = [[2, 'T2'], [3, 'T3'], [4, 'T4'], [5, 'T5'], [6, 'T6'], [7, 'T7'], [8, 'CN']];   // cùng số thứ của máy chủ (gioHoatDong.thuCua)

/** Nút (+) giao việc: chỉ chủ quán + quản lý (máy chủ cũng chặn — 403). */
export const hienNutThem = (vaiTro) => vaiTro === 'owner' || vaiTro === 'manager';

/** Ba nhóm: QUÁ HẠN · ĐANG CHỜ LÀM · XONG (hôm nay / chờ kiểm) — việc mới trên cùng. Quá hạn = cờ qua_han MÁY CHỦ tính (màn không tự tính lại). */
export function nhomViec(ds) {
  const moi = [...(ds || [])].sort((a, b) => b.id - a.id);
  const qua = (v) => !v.xong_luc && !!v.qua_han;
  return { qua: moi.filter(qua), cho: moi.filter((v) => !v.xong_luc && !qua(v)), xong: moi.filter((v) => v.xong_luc) };
}

/** Lọc: tat_ca · toi_giao (nguoi_giao = tôi) · nguoi (giao đúng người gia_tri) · ca (giao nhóm gia_tri). */
export function locViec(ds, loc, toi) {
  const l = loc || { kieu: 'tat_ca' };
  return (ds || []).filter((v) => (l.kieu === 'toi_giao' ? v.nguoi_giao === toi : l.kieu === 'nguoi' ? v.nguoi_nhan === l.gia_tri
    : l.kieu === 'ca' ? !v.nguoi_nhan && v.giao === l.gia_tri : true));
}

/** Kêu nhắc việc chỉ khi máy KHÔNG phải máy dùng chung ở quầy và không đang im (ngoài giờ). */
export const coTieng = (mayChung, im) => !mayChung && !im;

/** Thẻ nhắc chỉ vẽ cho ĐÚNG người đang đăng nhập — đổi người / đăng xuất → không còn thẻ của người trước. */
export const nhacCua = (tt, nguoi) => (tt && nguoi && tt.nguoi === nguoi ? tt.ds || [] : []);

export const KHOA_CA = 'kho_ca_hom_nay';   // ca nhân viên chọn trên máy { ngay, ca } — MỘT khoá, Kho/ViecHomNay.jsx dùng chung
/** Tham số ca cho máy chủ: `?ca=…&ca_ngay=…` (máy chủ chỉ nhận ca của đúng hôm nay); chưa chọn → ''. */
export const thamCa = () => {
  try { const x = JSON.parse(localStorage.getItem(KHOA_CA) || 'null'); return x?.ca ? `?ca=${encodeURIComponent(x.ca)}&ca_ngay=${encodeURIComponent(x.ngay)}` : ''; } catch { return ''; }
};
export const laMayChung = () => { try { return localStorage.getItem(KHOA_MAY_CHUNG) === '1'; } catch { return false; } };
export const datMayChung = (bat) => { try { if (bat) localStorage.setItem(KHOA_MAY_CHUNG, '1'); else localStorage.removeItem(KHOA_MAY_CHUNG); } catch { /* trình duyệt chặn lưu */ } };
