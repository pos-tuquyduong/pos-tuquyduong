/**
 * DOC-BAO-CAO-1, -2, -3 — phép THUẦN của cửa đọc Chi Mai (không đọc / ghi CSDL). Bài thử cong_cu/thu_DOCBAOCAO1.js, thu_DOCBAOCAO2.js, thu_DOCBAOCAO3.js.
 * CUA = MỘT nguồn danh sách cửa + trường mỗi dòng: router (duong.js) chỉ mở đúng các cửa này, thẻ "Kết nối Chi Mai" hiện đúng danh sách này,
 * hợp đồng HOP_DONG_CHI_MAI.md ghi đúng danh sách này (bài thử so BẰNG cả ba).
 */
const CUA = [
  { cua: '/nguyen-lieu', ngay: false, ten: 'Danh mục nguyên liệu (mã POS, tên, đơn vị lưu, nhóm)', truong: ['ma', 'ma_nl', 'ten', 'don_vi_luu', 'nhom', 'dang_dung'] },
  { cua: '/cong-thuc', ngay: false, ten: 'Công thức món — lượng nguyên liệu cho 1 ly mỗi cỡ', truong: ['ma', 'mon_id', 'mon', 'co', 'ma_nl', 'luong'] },
  { cua: '/tieu-hao', ngay: true, ten: 'Tiêu hao nguyên liệu theo ngày × hộ: bán, pha chế, hao hụt, kiểm kê lệch, xuất sang Linh Mai',
    truong: ['ma', 'ngay', 'ho', 'ma_nl', 'loai', 'luong'] },
  { cua: '/pha-che', ngay: true, ten: 'Phiếu xuất pha chế: số phần ra và lượng từng thành phần của mỗi món làm sẵn (không giá vốn)',
    truong: ['ma', 'so_phieu', 'ngay', 'mon_id', 'mon', 'so_ra', 'ma_nl', 'tp_mon_id', 'luong'] },
  { cua: '/ban', ngay: true, ten: 'Bán theo ngày × hộ × món × cỡ × kênh: số ly, hệ số cỡ, doanh thu món',
    truong: ['ma', 'ngay', 'ho', 'mon_id', 'mon', 'co', 'kenh', 'so_ly', 'doanh_thu', 'he_so_co'] },
  { cua: '/doanh-thu', ngay: true, ten: 'Doanh thu theo ngày × hộ: số đơn, giảm, ship, hoàn tiền, chia theo cách trả (bằng Báo cáo › Hàng ngày); phí giao thật, giảm đơn sàn, tiền bán gói',
    truong: ['ma', 'ngay', 'ho', 'so_don', 'don_huy', 'doanh_thu', 'giam', 'phi_ship', 'hoan', 'tien_mat', 'chuyen_khoan', 'tru_tai_khoan', 'san', 'con_no', 'lam_tron', 'tien_thoi',
      'phi_giao_that', 'phi_huy_giao', 'giam_san', 'tien_goi'] },
  { cua: '/goi', ngay: true, ten: 'Gói trả trước theo ngày × hộ × hộ bán: giá trị lượt đã giao, trả lại, hết quyền', truong: ['ma', 'ngay', 'ho', 'ho_ban', 'loai', 'so_luot', 'gia_tri'] },
  { cua: '/phieu-nhap', ngay: true, ten: 'Phiếu nhận hàng: số phiếu, ngày, nguyên liệu, số lượng, giá nhập POS', truong: ['ma', 'so_phieu', 'ngay', 'ma_nl', 'so_luong', 'don_vi', 'gia'] },
  { cua: '/vi', ngay: true, ten: 'Ví khách theo ngày × hộ (không theo khách): tiền nạp, tiền tiêu, tiền thật vào / ra để hai hộ bù trừ',
    truong: ['ma', 'ngay', 'ho', 'nap', 'tieu', 'vao_that', 'ra_that'] },
  { cua: '/tien', ngay: true, ten: 'Tiền mặt / chuyển khoản vào và ra theo ngày × hộ (bằng Đối soát): bán, thu nợ, nạp, trả ra',
    truong: ['ma', 'ngay', 'ho', 'cach', 'ban', 'thu_no', 'nap', 'tra_ra', 'rong'] },
  { cua: '/san-ve', ngay: true, ten: 'Tiền sàn đã chuyển về theo kênh × tuần (số mới nhất đã ghi)', truong: ['ma', 'kenh', 'tuan_tu', 'tuan_den', 'so_tien', 'ngay_ghi'] },
  { cua: '/giu-khach', ngay: false, ten: 'Tổng tiền quán đang giữ của khách hôm nay (không theo khách): ví, gift card chưa nhập, gói chưa lấy',
    truong: ['ma', 'ngay', 'tien_nap', 'thuong_nap', 'qua', 'gift_chua_nhap', 'goi_chua_lay'] },
  { cua: '/mon-bo', ngay: true, ten: 'Món làm sẵn bỏ đi theo ngày × món: hỏng, hết hạn, nội bộ, làm lại, kiểm kê lệch', truong: ['ma', 'ngay', 'mon_id', 'mon', 'loai', 'so_phan'] },
  { cua: '/khung-gio', ngay: false, ten: 'Khung giờ của báo cáo chủ quán đang đặt (Sáng, Trưa…)', truong: ['ma', 'thu_tu', 'ten', 'tu', 'den'] },
  { cua: '/ban-gio', ngay: true, ten: 'Số ly bán theo ngày × hộ × giờ (0–23)', truong: ['ma', 'ngay', 'ho', 'gio', 'so_ly', 'tien_mon'] },
  { cua: '/khuyen-mai', ngay: false, ten: 'Khuyến mãi có hiệu quả không, theo hộ: trước, sau, đã giảm, kết luận (bằng Báo cáo › Món & người bán)',
    truong: ['ma', 'ho', 'loai', 'ten', 'gio_tu', 'gio_den', 'tu_ngay', 'den_ngay', 'dang_chay', 'ket_luan', 'ly_do', 'so_ngay_so', 'ly_truoc', 'ly_sau', 'ly_ngay_truoc', 'ly_ngay_sau', 'tien_ngay_truoc', 'tien_ngay_sau',
      'da_giam', 'so_don', 'khach_tra', 'khach_moi'] },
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

/**
 * DOC-BAO-CAO-2 — MỘT chỗ xếp loại dòng ví cho vao_that / ra_that (tiền thật để hai hộ bù trừ). Đủ mọi loại của LOAI_TINH_VAO_VI (routes/wallets.js) —
 * thêm loại mới mà chưa xếp ở đây thì bài thử đỏ. 'vao' = hộ đã nhận tiền (hoặc tự chịu) mà thành số dư · 'ra' = khách tiêu số dư ở đơn của hộ ·
 * 'hoan' = theo cách trả (HOAN_LA_VAO) · null = không tính (gift_card: đã tính ở đơn BÁN thẻ).
 */
const XEP_LOAI_VI = { topup: 'vao', tien_le: 'vao', tien_thua: 'vao', compensation: 'vao', refund: 'hoan', purchase: 'ra',
  gift_card: null, adjust: null, xoa_tai_khoan: null, qua_chao_mung: null, qua_het_han: null };
/** Hoàn các cách này = tiền mặt / CK của đơn thành số dư → vào; cách khác = trả lại phần ví đã trừ → bớt ra (wallets.js ghiHoan). */
const HOAN_LA_VAO = ['hoan_goi', 'huy_tien_mat', 'huy_ck'];

/** Một nhóm dòng ví { loai, cach, co_don, n: Σ tiền thật có dấu } → { vao, ra }. */
function tienThatVi({ loai, cach, co_don: coDon, n }) {
  const xep = XEP_LOAI_VI[loai];
  if (xep === 'vao' || (xep === 'hoan' && HOAN_LA_VAO.includes(cach))) return { vao: n, ra: 0 };
  if (xep === 'hoan' || (xep === 'ra' && coDon)) return { vao: 0, ra: -n };
  return { vao: 0, ra: 0 };
}

/**
 * DOC-BAO-CAO-2 — một gói → các khoản { ngay, ho, loai, so_luot, gia_tri }. Giá trị luỹ kế k lượt = làm tròn LÊN (tien × k / tong), cùng chiều soTienHoan
 * (tienDaTra.js) → phần còn lại làm tròn xuống như soTienHoanGoi, đủ lượt = đúng `tien`: Σ mọi khoản + còn lại = tien, từng đồng.
 * goi = { tien, tong, da_giao, ho_ban, luot: [{ ngay, ho, sl }] theo thứ tự lấy, het: null | { ngay, co_hoan } }.
 * Lượt gói đã trừ mà đơn lấy không còn (huỷ sau khi gói kết thúc — gói không nhận lại lượt) vào 'het_quyen' ngày kết thúc.
 */
function chiaGoi({ tien, tong, da_giao: daGiao, ho_ban: hoBan, luot, het }) {
  const moc = (n) => Math.ceil((tien * n) / tong);
  const ra = [];
  let k = 0;
  const them = (den, ngay, ho, loai, kem) => {
    const m = Math.min(den, tong);
    if (m > k) { ra.push({ ngay, ho, loai, so_luot: m - k, gia_tri: moc(m) - moc(k), ...kem }); k = m; }
  };
  for (const l of luot) them(k + l.sl, l.ngay, l.ho, 'giao', l.mon === undefined ? undefined : { mon: l.mon });   // mon: THUE-MAU-1
  if (het) {
    them(daGiao, het.ngay, hoBan, 'het_quyen');
    them(tong, het.ngay, hoBan, het.co_hoan ? 'tra_lai' : 'het_quyen');
  }
  return ra;
}

/** DOC-BAO-CAO-3 — tiền của phần CHƯA lấy trong một gói đang dùng = tiền gói − giá trị các lượt đã giao, CÙNG phép chia chiaGoi. */
const goiChuaLay = ({ tien, tong, da_giao: daGiao }) => tien - chiaGoi({ tien, tong, luot: [{ sl: daGiao }], het: null }).reduce((s, x) => s + x.gia_tri, 0);

module.exports = { CUA, DONG_MOI_TRANG, TRAN_LUOT, docTrang, catTrang, theoTruong, so, XEP_LOAI_VI, tienThatVi, chiaGoi, goiChuaLay };
