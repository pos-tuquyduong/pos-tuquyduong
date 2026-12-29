/**
 * THONG-BAO-POS-1 — phép tính THUẦN của tin báo về điện thoại NHÂN VIÊN (không đọc / ghi CSDL). Bài thử cong_cu/thu_THONGBAOPOS1.js gọi thẳng.
 */
const { LOAI } = require('../viec/tinh');

// Loại tin một máy bật được. chiNguoiDuyet: chỉ chủ quán / quản lý (ai nhận tin nào do viec/duLieu.tomTat quyết MỖI sự kiện).
// sapCo: để sẵn chỗ (việc giao — GIAO-VIEC-1), chưa nhận đăng ký. Thêm loại = thêm một dòng.
const LOAI_TIN = {
  can_duyet: { ten: 'Cần duyệt mới', chiNguoiDuyet: true },
  don_app: { ten: 'Đơn App mới' },
  viec_giao: { ten: 'Việc được giao', sapCo: true },
};
const NV = {
  CUA_SO_PHUT: 15,        // chỉ báo sự kiện mới trong 15 phút — bật máy / triển khai không báo dồn việc cũ
  QUET_NHIP_MS: 15000,    // hai lượt quét cách nhau ≥ 15 giây dù ai gọi (trạm in POST mỗi 5 giây) — gọi giữa khoảng thì quét bù ở cuối khoảng
  TOI_DA_MAY: 10,         // mỗi người; máy thứ 11 → gỡ máy dùng cũ nhất
  TEN_MAY_TOI_DA: 40,     // ký tự
};

const laNguoiDuyet = (vaiTro) => vaiTro === 'owner' || vaiTro === 'manager';

/** Loại tin cho màn: { ma, ten, duoc (vai trò này bật được), sap_co }. */
const loaiDuoc = (vaiTro) => Object.entries(LOAI_TIN).map(([ma, l]) => ({ ma, ten: l.ten, duoc: !l.sapCo && (!l.chiNguoiDuyet || laNguoiDuyet(vaiTro)), sap_co: !!l.sapCo }));

/** loai_tin gửi lên → mảng mã (loại vai trò không bật được thì bỏ) | null (không phải mảng / mã lạ / loại sắp có). */
function kiemLoaiTin(ds, vaiTro) {
  if (!Array.isArray(ds) || ds.some((m) => typeof m !== 'string' || !Object.hasOwn(LOAI_TIN, m) || LOAI_TIN[m].sapCo)) return null;
  return [...new Set(ds)].filter((m) => !LOAI_TIN[m].chiNguoiDuyet || laNguoiDuyet(vaiTro));
}

/** SAOLUU-NHE-1: tin "sao lưu trễ" không có công tắc riêng — tới mọi máy CHỦ QUÁN đã bật báo (loại nào cũng được).
 *  Máy (loại tin đã bật) có nhận sự kiện s không. Cần duyệt: id phải nằm trong tóm tắt Cần duyệt của CHÍNH chủ máy (tt = viec/duLieu.tomTat). */
const nhanDuoc = (s, loaiTin, tt, vaiTro) => (s.loai === 'sao_luu' ? vaiTro === 'owner' && loaiTin.length > 0 : loaiTin.includes(s.loai) && (s.loai !== 'can_duyet' || !!tt?.[s.nhom]?.includes(s.id)));

/** Sự kiện → thân tin cho sw.js. Không SĐT, tên khách, số tiền (màn khoá ai cũng thấy). */
function noiDung(s) {
  if (s.loai === 'don_app') return { tieu_de: 'Đơn App mới', noi_dung: `Đơn App mới #${s.so}`, url: '/orders?loc=app', tag: s.ma };
  if (s.loai === 'sao_luu') return { tieu_de: 'Sao lưu', noi_dung: 'Hơn một ngày rưỡi chưa có bản sao lưu mới trên Google Drive', url: '/settings?the=backup', tag: 'sao_luu' };
  return { tieu_de: 'Cần duyệt', noi_dung: `Có 1 yêu cầu cần duyệt: ${LOAI[s.loai_viec]?.ten || 'Việc'}`, url: '/viec?tab=can-duyet', tag: s.ma };
}

module.exports = { LOAI_TIN, NV, laNguoiDuyet, loaiDuoc, kiemLoaiTin, nhanDuoc, noiDung };
