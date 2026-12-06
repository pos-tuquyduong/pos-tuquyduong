/**
 * donAppDai.js — phép tính THUẦN của "Đơn App" ở quầy: từ danh sách GET /kh/don-app ra số đơn mới, số dòng "vào ví", đơn mới CŨ NHẤT bao nhiêu phút
 * (số đỏ ở menu), và (TB-XEP-1 A2) THẺ góc phải cho từng đơn mới. Cách đếm giữ đúng như nút nổi cũ: "mới" = đã trả chưa bấm "Đang làm".
 * `gio` là giờ Việt Nam không hậu tố (getNow máy chủ) — đọc qua ngayVN.js (chỗ duy nhất đụng Date của màn quầy), không âm, giờ lạ → bỏ qua.
 */
import { docGioVN } from './ngayVN.js';   // đuôi .js: bài thử nạp bằng Node ESM

export function tomDonApp(ds, bayGioMs) {
  const dong = Array.isArray(ds) ? ds : [];
  const moi = dong.filter((d) => d?.tien_trinh === 'da_tra');
  const phut = moi.map((d) => docGioVN(d.gio).getTime()).filter(Number.isFinite).map((t) => Math.max(0, Math.floor((bayGioMs - t) / 60000)));
  return {
    soMoi: moi.length,
    soViVe: dong.filter((d) => d?.tien_trinh === 'vao_vi').length,
    somNhatPhut: phut.length ? Math.max(...phut) : null,
  };
}

/** Tiêu đề thẻ: "Đơn App mới HDxxxx · n món" (n = tổng số lượng các món; không có món → bỏ phần "· n món"). */
export function tieuDeDonApp(d) {
  const soMon = (Array.isArray(d?.mon) ? d.mon : []).reduce((t, m) => t + (Number(m?.so_luong) || 0), 0);
  return `Đơn App mới ${d?.so_hd || d?.ma_bill || d?.ma || ''}${soMon > 0 ? ` · ${soMon} món` : ''}`.trim();
}

/** Thẻ cho các đơn đã trả mà máy CHƯA thấy (id không có trong `daThay`), cũ → mới để đơn mới nhất đứng trên cùng. Máy chưa có tập (daThay null) → không thẻ nào (không báo dồn). */
export function theDonAppMoi(ds, daThay) {
  if (!daThay || !Array.isArray(ds)) return [];
  return ds.filter((d) => d?.tien_trinh === 'da_tra' && !daThay.has(d.id)).reverse()
    .map((d) => ({ loai: 'app', tieuDe: tieuDeDonApp(d), toi: '/don-app' }));
}
