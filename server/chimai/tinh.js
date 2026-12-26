/**
 * DOC-BAO-CAO-1 — phép THUẦN của cửa đọc Chi Mai (không đọc / ghi CSDL). Bài thử cong_cu/thu_DOCBAOCAO1.js.
 * CUA = MỘT nguồn danh sách cửa + trường mỗi dòng: router (duong.js) chỉ mở đúng các cửa này, thẻ "Kết nối Chi Mai" hiện đúng danh sách này,
 * hợp đồng HOP_DONG_CHI_MAI.md ghi đúng danh sách này (bài thử so BẰNG cả ba).
 */
const CUA = [
  { cua: '/nguyen-lieu', ngay: false, ten: 'Danh mục nguyên liệu (mã POS, tên, đơn vị lưu, nhóm)', truong: ['ma', 'ma_nl', 'ten', 'don_vi_luu', 'nhom', 'dang_dung'] },
  { cua: '/cong-thuc', ngay: false, ten: 'Công thức món — lượng nguyên liệu cho 1 ly mỗi cỡ', truong: ['ma', 'mon_id', 'mon', 'co', 'ma_nl', 'luong'] },
  { cua: '/tieu-hao', ngay: true, ten: 'Tiêu hao nguyên liệu theo ngày × hộ: bán, pha chế, hao hụt, kiểm kê lệch, xuất sang Chi Mai',
    truong: ['ma', 'ngay', 'ho', 'ma_nl', 'loai', 'luong'] },
  { cua: '/ban', ngay: true, ten: 'Bán theo ngày × hộ × món × cỡ × kênh: số ly, doanh thu món', truong: ['ma', 'ngay', 'ho', 'mon_id', 'mon', 'co', 'kenh', 'so_ly', 'doanh_thu'] },
  { cua: '/doanh-thu', ngay: true, ten: 'Doanh thu theo ngày × hộ: số đơn, giảm, ship, hoàn tiền, chia theo cách trả (bằng Báo cáo › Hàng ngày)',
    truong: ['ma', 'ngay', 'ho', 'so_don', 'don_huy', 'doanh_thu', 'giam', 'phi_ship', 'hoan', 'tien_mat', 'chuyen_khoan', 'tru_tai_khoan', 'san', 'con_no', 'lam_tron', 'tien_thoi'] },
  { cua: '/phieu-nhap', ngay: true, ten: 'Phiếu nhận hàng: số phiếu, ngày, nguyên liệu, số lượng, giá nhập POS', truong: ['ma', 'so_phieu', 'ngay', 'ma_nl', 'so_luong', 'don_vi', 'gia'] },
  { cua: '/vi', ngay: true, ten: 'Ví khách: tổng tiền nạp và tiền tiêu theo ngày × hộ (không theo khách)', truong: ['ma', 'ngay', 'ho', 'nap', 'tieu'] },
];
const DONG_MOI_TRANG = 500;
const TRAN_LUOT = 60;   // lần / phút / IP (chủ quán Q5)

/** `trang` của yêu cầu: không gửi → 1; số nguyên ≥ 1 → số đó; còn lại → null (400 TRANG_SAI). */
const docTrang = (x) => (x === undefined ? 1 : /^[1-9]\d{0,5}$/.test(String(x)) ? Number(x) : null);

/** Xếp theo mã (mã ổn định → kéo lại cùng khoảng ra cùng thứ tự) rồi cắt một trang. */
function catTrang(dong, trang) {
  const xep = [...dong].sort((a, b) => (a.ma < b.ma ? -1 : a.ma > b.ma ? 1 : 0));
  return { data: xep.slice((trang - 1) * DONG_MOI_TRANG, trang * DONG_MOI_TRANG), trang, con_nua: xep.length > trang * DONG_MOI_TRANG };
}

/** Chỉ giữ đúng các trường của cửa, theo thứ tự hợp đồng (danh sách trắng — trường lạ của câu SQL không bao giờ ra ngoài). */
const theoTruong = (cua, dong) => {
  const truong = CUA.find((c) => c.cua === cua).truong;
  return dong.map((d) => Object.fromEntries(truong.map((t) => [t, d[t] ?? null])));
};

/** Số từ CSDL (có thể là chuỗi / null) → số; null giữ null. */
const so = (x) => (x == null ? null : Number(x));

module.exports = { CUA, DONG_MOI_TRANG, TRAN_LUOT, docTrang, catTrang, theoTruong, so };
