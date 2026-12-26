/**
 * KH-API-1 — cổng App KH, gắn MỘT chỗ tại /api/kh (index.js máy chủ). Luật:
 * - Thiếu / sai cấu hình KH_JWT_SECRET → mọi đường 503 (canCauHinhKhach đứng đầu router).
 * - Đăng nhập + đọc chung (hang, gio-vang, gio-hoat-dong, quang-cao; menu: token không bắt buộc — KH-API-3) đứng TRƯỚC xacThucKhach;
 *   còn lại cần token KHÁCH. SĐT LUÔN là req.khach.phone — sdt / phone /
 *   customer_phone trong tham số hay thân yêu cầu bị bỏ qua (F3).
 * - Tiền / điểm / voucher / mã bill đi qua ĐÚNG hàm quầy đang dùng (diemKhach.js, signup-codes.js, products.js).
 * - KH-API-2: giá hạng qua giaHang.js (cùng hàm orders.js), giờ vàng qua readFlashState, giờ hoạt động qua gioHoatDong.js.
 * - Mọi cửa ở đây phải có trong HOP_DONG_API_KH.md (bài thử cong_cu/thu_HOPDONG_KH.js canh).
 * - KH-MUA-1: đặt đơn / đơn của khách qua utils/donApp.js (báo giá = taoDon chỉ tính; tạo đơn = phiên thanh toán giuCho.js).
 */
const express = require('express');
const { query, queryOne, run } = require('../../database');
const { canCauHinhKhach, xacThucKhach, tuyChonKhach, kyTokenKhach, phienSo, hanTokenKhach } = require('../../middleware/khachAuth');
const { chuanSdt, chuanTen, chuanXungHo, chuanDiaChi, giuLuotMenu, giuLuotGiaHan, xinMaGui, giuLuotNhanMa, giayChoNhanMa, xacMinhMa } = require('../../utils/maKhach');
const { layDiemKhach, layVoucherKhach, layMaKhachMoi } = require('../../utils/diemKhach');
const { getNow, sinhQrKhongTrung, QR_TIEN_TO } = require('../../utils/helpers');
const { nhanMaUuDai, nhanDiemMaBill } = require('../signup-codes');
const { nhapMaBill } = require('./nhapMaBill');   // LAM-TRON-1b: cửa nhập mã bill 8 số
const { MA_BILL } = require('../../utils/maBill');
const { menuApp } = require('../products');
const { bao, loiMayChu } = require('./loi');
const { khoaTaiKhoan, khoaTaiKhoanSdt, traKhoaApp } = require('../../khoa_khach/duLieu');   // KHOA-KH-1
const matKhau = require('./matKhau');   // MATKHAU-1: đăng nhập mật khẩu, đổi mật khẩu, đổi PIN
const { coMatKhau, soMatKhau } = require('../../utils/matKhauKhach');
const passkey = require('./passkey');   // FACEID-1: đăng nhập bằng Face ID / vân tay (handler ở passkey.js, route khai ở đây)
const { laBam } = require('../../utils/pinKhach');   // ANH-MON-2 E1: `co_pin` của /toi — cùng vị từ với hồ sơ quầy (boMat)
const { khaDungVi, chotQuaHetHanVi } = require('../wallets');
const { quaCuaKhach } = require('../../utils/quaChaoMung');   // VI-QUA-1: quà chào mừng còn hạn của ví
const gioiThieu = require('../../utils/gioiThieu');   // GIOI-THIEU-1: mã giới thiệu + số liệu của chính khách
const { getMembershipStatus, isTierUsable, goiBanDuoc } = require('../../utils/membershipStatus');
const { readFlashState, dungDuoc, ptMuc, tomTatPt } = require('../../utils/flashState');
const { tiLeHangMon, giaCacHang, giaHangMon, giaGioVang, chonGioVang } = require('../../utils/giaHang');
const { docToiDaPhan } = require('../../utils/topping');   // TOPPING-1
const { batDiem, heSoMon } = require('../../utils/diemThat');   // DIEM-HESO-2
const { docCaiDat, khungHangNgay, traGioHoatDong } = require('../../utils/gioHoatDong');
const donApp = require('../../utils/donApp');
const theVi = require('../../utils/theVi');   // WALLET-1: thẻ Ví Apple (.pkpass)
const doiQua = require('../../utils/doiQua');   // DOI-DIEM-1: đổi quà — cùng hàm với quầy
const giao = require('./giao');   // KH-MUA-2: cửa giao Ahamove (handler ở giao.js, route khai ở đây)
const diaChi = require('./diaChi');   // SO-DIA-CHI-1: sổ địa chỉ (handler ở diaChi.js, route khai ở đây)
const soDiaChi = require('../../utils/soDiaChi');   // SO-DIA-CHI-1: dia_chi_ds của /toi + đường cũ PUT /toi dia_chi
const giftCard = require('./giftCard');   // QUA-TANG-1: cửa gift card (handler ở giftCard.js)
const quangCao = require('../quang-cao');   // QC-APP-1: dòng quảng cáo hôm nay (cùng file với Cài đặt quầy)
const { dsGoiBat } = require('../goi-nap');   // KH-NAP-1: gói nạp đang bật (cùng câu với quầy)
const { lichSuVi } = require('../../utils/lichSuVi');
const danhGia = require('../../utils/danhGia');   // DANH-GIA-1: mời đánh giá Google
const chuongTrinh = require('../chuong-trinh');   // CT-1a: ngày sinh (cùng hàm với quầy) + chương trình công khai
const xoaTK = require('../../utils/xoaTaiKhoan');   // XOA-TK-1: khách tự xoá tài khoản (ẩn danh hoá)
const hoSoKhach = require('../../utils/hoSoKhach');   // HO-SO-2: email, giới tính, thông tin xuất hoá đơn (cùng hàm với quầy)
const { chuanPhienBan, docDongY, ghiDongY, canDongY, NGUON } = require('../../utils/dongY');   // DONG-Y-1 · DONG-Y-2 canDongY
const thietBi = require('./thietBi');   // THONG-BAO-1: máy nhận thông báo (handler ở thietBi.js, route khai ở đây)
const hopTin = require('../../thong_bao/cuaKhach');   // THONG-BAO-KM-1: hộp tin + đếm chạm (handler ở thong_bao/cuaKhach.js, route khai ở đây)
const maSanSale = require('../../thong_bao/maSanSale');   // THONG-BAO-KM-2: mã săn sale (GET /ma-san-sale)
const nhuCau = require('../../utils/nhuCau');   // NHU-CAU-1: nhu_cau_ds + lọc mã ẩn + nhãn Mới
const anhThe = require('../../utils/anhThe');   // ANH-APP-1: `anh` của nhóm / ô cố định / hạng / gói nạp (đường công khai có phiên bản)
const thongTinQuan = require('../../utils/thongTinQuan');   // QUAN-TT-1: danh sách ô quán (KHOA_QUAN) + tích hiện web — MỘT nguồn

const router = express.Router();
const SO_DON_MOI_TRANG = 20;

// Danh sách TRẮNG hồ sơ — kh là cả hàng pos_customers (SELECT *). dia_chi = cột address dùng chung với quầy (chủ quán 30.10).
// HO-SO-2: email, gioi_tinh. Thông tin xuất hoá đơn KHÔNG ở đây — bảng riêng, chỉ GET / PUT /toi thêm khi công tắc bật (themHoaDon).
const hoSo = (kh) => ({ sdt: kh.phone, ten: kh.name, ngay_tao: kh.created_at, xung_ho: kh.xung_ho ?? null, dia_chi: kh.address ?? null, ngay_sinh: kh.ngay_sinh ?? null,
  email: kh.email ?? null, gioi_tinh: kh.gioi_tinh ?? null });
// HO-SO-2: công tắc "Hiện thông tin xuất hoá đơn" tắt → không có khoá hoa_don (App ẩn ô); bật → hoa_don { 4 trường } | null.
const themHoaDon = async (khach, phone) => ((await hoSoKhach.hoaDonBat()) ? { ...khach, hoa_don: await hoSoKhach.docHoaDon(phone) } : khach);
const tra = (res, kq) => res.status(kq.status).json(kq.body);
// Danh sách TRẮNG trường món (E5) — không giá vốn, không số tồn thật. ton_cu + ton_luc: mất SX thì App hiện "theo số lúc …" (CLAUDE.md §5.8).
// NHU-CAU-1: nc = nhuCau.choApp — nhu_cau[] chỉ còn mã đang hiện; moi = tạo trong N ngày (Cài đặt so_ngay_mon_moi).
// GIAM-DOT-1 (v48): dot = đợt đang chạy ở kênh App { ten, pt, cong_hang, den } | null; gia_dot = giá sau đợt (trước hạng); gia_hang theo luật B (gồm đợt).
const dotKhach = (p) => (p.dot && p.price > 0 ? { dot: { ten: p.dot.ten, pt: p.dot.pt, cong_hang: p.dot.cong_hang, den: p.dot.den }, gia_dot: giaHangMon(p.price, 0, p.dot) }
  : { dot: null, gia_dot: null });
// uu_dai = giá App nên hiện (đợt + Giờ vàng ĐANG chạy, cùng luật chọn với đơn: chonGioVang) cho khách thường và từng hạng; null khi không đợt, không Giờ vàng.
// GIOVANG-1: gv = { mon_gia } (mức TỪNG MÓN của flashState) — giá Giờ vàng của món / cỡ / topping bán riêng do CÙNG giaGioVang với đơn tính trên giá của chính nó.
function uuDaiKhach(p, dsHang, gv) {
  const muc = gv?.mon_gia[p.unique_id] || null;
  if (!(p.price > 0) || (!p.dot && giaGioVang(p.price, muc) == null)) return null;
  const gia = (tiLe) => chonGioVang([{ gia: p.price, tiLe, dot: p.dot, muc }])[0] ?? giaHangMon(p.price, tiLe, p.dot);
  const pt = (g) => Math.round((p.price - g) * 100 / p.price);
  const g0 = gia(0);
  return { gia: g0, pt: pt(g0), hang: dsHang.map((h) => { const g = gia(tiLeHangMon(h, p.is_special_group)); return { hang_id: h.id, gia: g, pt: pt(g) }; }) };
}
// GIOVANG-1 (GV-TRUOC-1, chủ quán 13.12 · tên trường 16.12): sap = { mon_gia, bat_dau } khi Giờ vàng hôm nay CHƯA tới giờ bắt đầu → giá Giờ vàng khách
// thường sẽ có (CÙNG chonGioVang với đơn: đợt hôm nay thấp hơn thì không có) + pt so với giá của chính món / cỡ + giờ mở; không có → null.
function uuDaiGvSap(p, sap) {
  if (!sap || !(p.price > 0)) return null;
  const g = chonGioVang([{ gia: p.price, tiLe: 0, dot: p.dot, muc: sap.mon_gia[p.unique_id] || null }])[0];
  return g == null ? null : { gia: g, pt: Math.round((p.price - g) * 100 / p.price), bat_dau: sap.bat_dau };
}
const monKhach = (p, dsHang, nc, gv = null, sap = null) => ({
  ma: p.unique_id, ten: p.name, nhom: p.category, nhom_ten: p.nhom_ten, nhom_thu_tu: p.nhom_thu_tu, gia: p.price,
  con_hang: p.khong_quan_kho ? true : typeof p.stock_quantity === 'number' ? p.stock_quantity > 0 : null,
  ton_cu: !!p.ton_cu, ton_luc: p.ton_luc || null,
  gia_hang: giaCacHang(p.price, p.is_special_group, dsHang, p.dot),
  ...dotKhach(p), uu_dai: uuDaiKhach(p, dsHang, gv), uu_dai_gv_sap: uuDaiGvSap(p, sap),
  uu_dai_dot: uuDaiKhach(p, dsHang),   // KH-THEM-TT-1 (v67): giá đợt (+ hạng) — CÙNG hàm, không truyền gv → không bao giờ là Giờ vàng; không đợt → null
  he_so_diem: batDiem(p) ? heSoMon(p) : 1,   // DIEM-HESO-2 (v64, chủ quán duyệt Q3): món tắt tích điểm → 1 (không hứa điểm); số thật ở diem_du_kien của báo giá
  // DIEM-HESO-3 (v65): he_so_diem có thể lẻ (bậc 0,5, tới 10); nhan_diem_dot = { he_so, den } khi món đang trong đợt nhân điểm kênh App hôm nay và
  // k LỚN hơn he_so_diem (lúc bán lấy số lớn hơn — không cộng hai số); món tắt điểm / không đợt / k ≤ hệ số món → null.
  nhan_diem_dot: batDiem(p) && p.dot_diem && p.dot_diem.he_so > heSoMon(p) ? { he_so: p.dot_diem.he_so, den: p.dot_diem.den } : null,
  // CO-LY-1: món nhiều cỡ → co[] (gốc đầu; gia / gia_hang theo cỡ — gia_hang tính cả đợt GIAM-DOT-1 như món, ghép 11.12); món một cỡ → null. Hệ số nguyên liệu KHÔNG ra App (menu quầy đã bỏ).
  // KH-CO-2 (v56): uu_dai của cỡ = CÙNG hàm uuDaiKhach với giá cỡ (đơn tính cỡ trên unit_price = giá cỡ) — gồm Giờ vàng đang chạy, gia_hang thì không.
  co: p.co ? p.co.map((c) => ({ ma: c.ma, ten: c.ten, ten_ngan: c.ten_ngan, gia: c.gia, gia_hang: giaCacHang(c.gia, p.is_special_group, dsHang, p.dot),
    uu_dai: uuDaiKhach({ ...p, price: c.gia }, dsHang, gv), uu_dai_gv_sap: uuDaiGvSap({ ...p, price: c.gia }, sap),   // GIOVANG-1 Q3: cỡ có cả "sắp"
    uu_dai_dot: uuDaiKhach({ ...p, price: c.gia }, dsHang) })) : null,   // KH-THEM-TT-1 (v67): giá đợt của cỡ, không Giờ vàng
  // KH-SP-1 · THONG-TIN-MON-1: thông tin món cho khách nhập ở Kho › Thiết lập › Món & công thức; chưa nhập → [] / null. ANH-MON-1: `anh` = đường dẫn ảnh món (do layMenuQuay) hoặc null.
  nhu_cau: nc.loc(p.nhu_cau), the_chat: p.the_chat, mo_ta: p.mo_ta, cong_dung: p.cong_dung, thanh_phan: p.thanh_phan, anh: p.anh ?? null,
  gioi_thieu: p.gioi_thieu, youtube: p.youtube,   // THONG-TIN-MON-1 (v42): giới thiệu dài + link YouTube — docThongTin đã trả null khi chưa nhập
  ghi_chu_nhanh: p.ghi_chu_nhanh || [],   // TOPPING-1 (layMenuQuay đã trả [] cho topping)
  moi: nc.laMoi(p.created_at),
  nhan: (p.nhan_hien || []).map(({ ma, ten, mau, mau_chu }) => ({ ma, ten, mau, mau_chu })),   // NHAN-MON-1 (v48): CÙNG hàm với chip quầy (layMenuQuay) — không id nội bộ; ma cố định | null
});
/** Món khách THẤY trên App: bán được; topping chỉ khi có giá bán riêng. /menu và tin `mon:<mã>` (thong_bao/mo.js) gọi chung hàm này;
 *  utils/donApp.js và utils/manKhach.js vẫn chép quy tắc dạng phủ định (ngoài Phạm vi THONG-BAO-KM-1 — ghi Phát hiện). */
const hienTrenApp = (p) => p.sellable && (!p.la_topping || p.gia_ban_rieng > 0);
/**
 * TOPPING-1 — menu App: món thường thêm topping[] (đúng danh sách cài cho món, topping đang bán) + ghi_chu_nhanh[]; topping KHÔNG hiện như món,
 * trừ topping có giá bán riêng: hiện như một món nhóm 'topping', giá = giá bán riêng (đơn App đặt riêng đi đúng đường bán riêng của quầy).
 */
function menuKhach(mon, dsHang, nc, gv = null, sap = null) {
  const theoId = new Map(mon.map((p) => [Number(p.id), p]));
  const tp = (t) => ({ ma: t.unique_id, ten: t.name, gia: t.price, gia_hang: giaCacHang(t.price, t.is_special_group, dsHang, t.dot), ...dotKhach(t),   // GIAM-DOT-1 (Q2)
    con_hang: t.khong_quan_kho ? true : typeof t.stock_quantity === 'number' ? t.stock_quantity > 0 : null });
  return mon.filter(hienTrenApp).map((p) => (p.la_topping
    ? { ...monKhach({ ...p, price: p.gia_ban_rieng }, dsHang, nc, gv, sap), nhom: 'topping', topping: [] }
    : { ...monKhach(p, dsHang, nc, gv, sap), topping: p.topping.map((id) => theoId.get(id)).filter((t) => t && t.sellable).map(tp) }));
}
// Hạng đang bật — cùng thứ tự GET /api/pos/tiers (thứ bậc).
const hangDangBat = () => query('SELECT * FROM pos_membership_tiers WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
const phanTram = (h) => ({ phan_tram: tiLeHangMon(h, false), phan_tram_nhom_dac_biet: tiLeHangMon(h, true) });
// Thẻ hạng DÙNG ĐƯỢC của khách (hạng CAO NHẤT còn hạn — HANG-1) — CÙNG hai hàm và CÙNG câu đọc hạng (không lọc is_active) với giảm hạng ở
// orders.js; hết / chưa có → null. het_han null = không thời hạn (hàm chung đã trả null, không để ra "null" / 9999-…).
async function theCuaKhach(phone) {
  const m = await getMembershipStatus(query, queryOne, getNow, phone);
  const h = isTierUsable(m.status) && await queryOne('SELECT * FROM pos_membership_tiers WHERE id = ?', [m.tier_id]);
  return h ? { h, het_han: m.expires_at } : null;
}
// Số dư KHẢ DỤNG của ví riêng khách = số quầy hiện (GET /api/pos/wallets/:phone — cùng hàm khaDungVi: số dư − quà hết hạn − phần đang giữ). Không cộng
// ví mẹ (chủ quán 29.10). VI-QUA-1: gồm quà chào mừng còn hạn (hợp đồng QUA-1); quà hết hạn tự bớt khi đọc (ghi dòng sổ — chotQuaHetHanVi).
async function soDuVi(phone) {
  await chotQuaHetHanVi(phone);
  return khaDungVi({ queryOne }, phone);
}

router.use(canCauHinhKhach);

// ── Đăng nhập (không cần token) ───────────────────────────────────────────
// A5: câu trả lời KHÔNG phụ thuộc SĐT có là khách hay không — đường này không đọc pos_customers.
router.post('/dang-nhap/xin-ma', async (req, res) => {
  try {
    const sdt = chuanSdt((req.body || {}).sdt);
    if (!sdt) return bao(res, 'SDT_KHONG_HOP_LE');
    // KHOA-KH-1: SĐT của khách đang khoá → vẫn đi ĐÚNG đường xin mã (cùng trần, cùng câu trả lời — A5 không lộ) nhưng KHÔNG gửi mã.
    const kq = await xinMaGui(sdt, req.ip || '', { khongGui: !!(await khoaTaiKhoanSdt(sdt)) });
    if (kq.loi) return bao(res, kq.loi);
    res.json({ success: true, lay_ma_tai_quay: kq.layMaTaiQuay });
  } catch (err) {
    loiMayChu(res, err, 'kh xin-ma');
  }
});

router.post('/dang-nhap/xac-minh', async (req, res) => {
  try {
    const b = req.body || {};
    const sdt = chuanSdt(b.sdt);
    if (!sdt) return bao(res, 'SDT_KHONG_HOP_LE');
    const kq = await xacMinhMa(sdt, String(b.ma ?? ''), { ten: b.ten, xungHo: b.xung_ho, diaChi: b.dia_chi, maGioiThieu: b.ma_gioi_thieu,   // v36: mã sai → bỏ qua
      dongY: b.dong_y_chinh_sach });   // DONG-Y-1
    if (kq.loi) return bao(res, kq.loi);
    const kh = await queryOne('SELECT * FROM pos_customers WHERE id = ?', [kq.khachId]);
    const khoa = await khoaTaiKhoan(kh.id);   // KHOA-KH-1: mã đúng rồi mới báo khoá (người không có mã không biết SĐT bị khoá)
    if (khoa) return traKhoaApp(res, khoa);
    res.json({ success: true, token: matKhau.tokenXacMinh(kh), khach: hoSo(kh) });
  } catch (err) {
    loiMayChu(res, err, 'kh xac-minh');
  }
});

// MATKHAU-1: SĐT + mật khẩu → như xac-minh (token KHÔNG mang xm). Mọi nhánh sai → MAT_KHAU_SAI; sai 5 lần / SĐT, 20 / IP trong 15 phút → 429.
router.post('/dang-nhap/mat-khau', matKhau.dangNhap(hoSo));
// FACEID-1: Face ID / vân tay → token như mật khẩu (không mang xm)
router.post('/dang-nhap/passkey/bat-dau', passkey.batDauVao);
router.post('/dang-nhap/passkey/xong', passkey.xongVao(hoSo));

// ── Đọc chung, không cần token (KH-API-2) — đứng TRƯỚC xacThucKhach ────────
router.get('/hang', async (req, res) => {
  try {
    const ds = await anhThe.kemAnh({ query }, 'hang', await hangDangBat());   // ANH-APP-1: `anh`
    // HANG-1 (hợp đồng v7): goi = gói đang bán có giá (CÙNG vị từ với quầy bán); gia_the giữ một đợt = gói ngắn nhất, null khi chỉ cấp / chưa giá.
    res.json({ success: true, data: ds.map((h) => {
      const goi = goiBanDuoc(h).map((g) => ({ so_thang: g.so_thang, gia: g.gia }));
      return { id: h.id, ten: h.name, ...phanTram(h), chi_cap: h.cach_co === 'chi_cap', goi, thu_bac: h.sort_order, gia_the: goi.length ? goi[0].gia : null, thu_tu: h.sort_order,
        quyen_loi: String(h.quyen_loi || '').split('\n').filter(Boolean), anh: h.anh };   // KH-THE-1 (v13): chữ chủ quán nhập ở Cài đặt hạng, mỗi dòng một ý
    }) });
  } catch (err) {
    loiMayChu(res, err, 'kh hang');
  }
});

// Giờ vàng = flash sale. MỘT vị từ `bat` = quầy giảm được (orders.js F2: có món có mức giảm thật — GIOVANG-1 `co_giam`); dang_chay = bat VÀ đang trong khung.
// POS không đếm suất → không có trường suất.
// gio = đồng hồ (THONG-BAO-KM-2: luật tự báo Giờ vàng truyền giờ của nhịp — cùng vị từ với cửa này).
async function docGioVang(gio = getNow) {
  const f = await readFlashState(query, gio);
  const bat = f.enabled && !!f.start && !!f.end && f.start !== f.end && f.co_giam;
  const bayGio = gio();
  return { f, bat, bayGio, khung: bat ? khungHangNgay(bayGio, f.start, f.end) : null };
}
router.get('/gio-vang', async (req, res) => {
  try {
    const { f, bat, khung } = await docGioVang();
    // GIOVANG-1: phan_tram = % CAO NHẤT (Q1); gia_mon[] = mức từng món giảm được { ma, pt, gia (giá Giờ vàng cỡ Thường) } — món chưa có giá gốc thì bỏ.
    const giaMon = bat ? Object.entries(f.mon_gia).filter(([, m]) => dungDuoc(m))
      .map(([ma, m]) => ({ ma, pt: ptMuc(m), gia: giaGioVang(m.goc, m) })) : [];
    res.json({
      success: true, dang_chay: bat && f.is_flash_now,
      bat_dau: khung ? khung.mo : null, ket_thuc: khung ? khung.dong : null, phan_tram: bat ? tomTatPt(f).cao_nhat : 0, mon: bat ? f.product_keys : [],
      gia_mon: giaMon,
    });
  } catch (err) {
    loiMayChu(res, err, 'kh gio-vang');
  }
});

router.get('/gio-hoat-dong', async (req, res) => {
  try {
    const rows = await query("SELECT key, value FROM pos_settings WHERE key LIKE 'gio_hd_%'");
    res.json({ success: true, ...traGioHoatDong(getNow(), docCaiDat(Object.fromEntries(rows.map((r) => [r.key, r.value])))) });
  } catch (err) {
    loiMayChu(res, err, 'kh gio-hoat-dong');
  }
});

// KH-API-3: token KHÔNG bắt buộc (khách chưa đăng nhập vẫn xem menu + giá). Gửi token mà sai → 401 như mọi cửa. Không token → giới hạn
// MENU_IP_PHUT lượt / IP / phút (bộ nhớ); có token không đếm.
router.get('/menu', tuyChonKhach, async (req, res) => {
  try {
    if (!req.khach && !giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');
    const [mon, dsHang, the, toiDaPhan, nc, nhom, oCoDinh, gvKh, combo] = await Promise.all([menuApp(), hangDangBat(), req.khach && theCuaKhach(req.khach.phone), docToiDaPhan(queryOne),
      nhuCau.choApp({ query, queryOne }), dsNhomAnh(), anhThe.anhOCoDinh({ query }), docGioVang(), chuongTrinh.dsComboApp()]);   // ANH-APP-1: nhóm + ảnh đọc CÙNG lượt (không nối tiếp)
    // Hạng đã tắt mà khách còn thẻ: quầy vẫn giảm (orders.js không lọc is_active) → giá hạng đó cũng hiện cho chính khách này.
    if (the && !dsHang.some((h) => h.id === the.h.id)) dsHang.push(the.h);
    const gv = gvKh.bat && gvKh.f.is_flash_now ? { mon_gia: gvKh.f.mon_gia } : null;   // GIAM-DOT-1: uu_dai gồm Giờ vàng đang chạy
    // GIOVANG-1: chưa chạy mà giờ mở của khung hôm nay còn ở phía trước (khungHangNgay — đúng cả khung qua nửa đêm) → uu_dai_gv_sap
    const sap = gvKh.bat && !gvKh.f.is_flash_now && gvKh.khung.mo > gvKh.bayGio ? { mon_gia: gvKh.f.mon_gia, bat_dau: gvKh.khung.mo } : null;
    const data = menuKhach(mon, dsHang, nc, gv, sap);
    const coMon = new Set(data.map((d) => d.nhom));   // ANH-APP-1: chỉ nhóm có ít nhất một món trong data[] — thêm / ẩn / hết món ở POS là App tự theo
    res.json({ success: true, data, topping_toi_da_phan: toiDaPhan, nhu_cau_ds: nc.ds,   // NHU-CAU-1
      nhom_ds: nhom.filter((g) => coMon.has(g.ma)), o_co_dinh: oCoDinh,   // ANH-APP-1
      combo: combo(dsHang) });   // COMBO-1c (v74): khoá RIÊNG — App cũ bỏ qua; data[] không lẫn combo
  } catch (err) {
    loiMayChu(res, err, 'kh menu');
  }
});

// ANH-APP-1: mọi nhóm (bảng pos_nhom_mon, xếp thu_tu) kèm ảnh, đúng 4 khoá cho App — /menu lọc còn nhóm có món.
async function dsNhomAnh() {
  const ds = await anhThe.kemAnh({ query }, 'nhom', await query('SELECT id, ma, ten, thu_tu FROM pos_nhom_mon ORDER BY thu_tu, id'));
  return ds.map((g) => ({ ma: g.ma, ten: g.ten, anh: g.anh, thu_tu: g.thu_tu }));
}

// ANH-APP-1 · QUAN-TT-1: thông tin quán (Cài đặt › Thông tin quán). Không token; chung trần lượt / IP với /menu. Trường lấy từ KHOA_QUAN
// (utils/thongTinQuan.js — thêm ô ở đó là App tự có); trống hoặc chủ quán bỏ tích "Hiện trên web" → null.
router.get('/quan', async (req, res) => {
  try {
    if (!giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');
    res.json({ success: true, ...(await thongTinQuan.choWeb(query)), ma_bill: MA_BILL });   // LAM-TRON-1b: App dựng ô nhập mã bill theo đây
  } catch (err) {
    loiMayChu(res, err, 'kh quan');
  }
});

// CT-1a: chương trình đặc biệt đang bật + trong thời gian chạy — chỉ HIỂN THỊ ("áp dụng tại quán"). Không token; dùng chung trần lượt / IP với /menu.
router.get('/chuong-trinh', async (req, res) => {
  try {
    if (!giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');
    res.json({ success: true, data: await chuongTrinh.dsCongKhai() });
  } catch (err) {
    loiMayChu(res, err, 'kh chuong-trinh');
  }
});

// KH-NAP-1: gói nạp đang bật, thứ tự quầy. Không token; chung trần lượt / IP với /menu. Chỉ đúng 4 trường (không cờ / người sửa / giờ).
router.get('/goi-nap', async (req, res) => {
  try {
    if (!giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');
    res.json({ success: true, data: (await anhThe.kemAnh({ query }, 'nap', await dsGoiBat())).map((g) => ({ ma: g.id, ten: g.ten, tra: g.khach_tra, vao: g.vao_tk, anh: g.anh })) });   // ANH-APP-1: anh
  } catch (err) {
    loiMayChu(res, err, 'kh goi-nap');
  }
});

// QC-APP-1: dải quảng cáo + banner Trang chủ. Không token; chung trần lượt / IP với /menu. Dòng quán gõ lọc theo NGÀY hôm nay (khung giờ App tự so với
// bay_gio); công tắc "Giờ vàng tự động" bật + Giờ vàng đang chạy (CÙNG vị từ `bat` của /gio-vang) → thêm dòng 'gio_vang' đứng đầu.
router.get('/quang-cao', async (req, res) => {
  try {
    if (!giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');
    const bayGio = getNow();
    const data = await quangCao.dsCongKhai(bayGio);
    const [gv, cai] = await Promise.all([docGioVang(), queryOne('SELECT value FROM pos_settings WHERE key = ?', [quangCao.KHOA_GIO_VANG])]);
    if (cai?.value === '1' && gv.bat && gv.f.is_flash_now) {
      const den = gv.khung.dong.slice(11, 16);
      const { cao_nhat: x, cung } = tomTatPt(gv.f);   // GIOVANG-1 Q1: khác mức → "tới −X%" (≤ 32 ký tự, HOP_DONG chu_dai)
      data.unshift({ id: 'gio_vang', chu_dai: cung ? `⏰ Giờ vàng: giảm ${x}% đến ${den}` : `⏰ Giờ vàng: tới −${x}% đến ${den}`, tieu_de: '', phu: '', chu_nut: '', dich: 'menu', ma_mon: null,
        tu_gio: null, den_gio: den, uu_tien: 0 });
    }
    res.json({ success: true, bay_gio: bayGio, data });
  } catch (err) {
    loiMayChu(res, err, 'kh quang-cao');
  }
});

// KH-MUA-2: cài đặt giao (không token, chung trần lượt / IP với /menu)
router.get('/giao/cai-dat', giao.caiDat);
// QUA-TANG-1: mệnh giá gift card (không token, chung trần lượt / IP với /menu)
router.get('/gift-card', giftCard.menhGia);

// THONG-BAO-KM-1: hộp tin chung cho khách CHƯA đăng nhập (chỉ tin "Tất cả khách") + đếm chạm KHÔNG danh tính — không token, chung trần lượt / IP với /menu
router.get('/thong-bao/chung', hopTin.chung);
router.post('/thong-bao/:id/cham', hopTin.cham);

// THONG-BAO-KM-2: mã săn sale = mã CHUNG chủ quán bật "Hiện trên App" (thong_bao/maSanSale.js — cùng vị từ với tin ma:<MÃ>). Không token, chung trần
// lượt / IP với /menu; không bao giờ có mã riêng của khách, không có số lượt đã dùng. Khách dùng qua ô ma_giam của đơn như mọi mã.
router.get('/ma-san-sale', async (req, res) => {
  try {
    if (!giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');
    return res.json({ success: true, data: await maSanSale.dsMa({ query }) });
  } catch (err) {
    return loiMayChu(res, err, 'kh ma-san-sale');
  }
});

// ── Từ đây: token khách bắt buộc ──────────────────────────────────────────
router.use(xacThucKhach);

// DONG-Y-2 — Chính sách bản 3 Điều 3: khách chưa đồng ý đủ bản bắt buộc (Cài đặt bật) thì "chưa thể đặt món, sử dụng ví và tích điểm bằng tài khoản" →
// MỘT cổng (CÙNG canDongY với đăng ký) cho 5 cửa: POST /don, /nhan-diem, /nhan-ma-bill, /qua/:id/doi, /gift-card/nhap (chủ quán duyệt 10.12 18:52).
// 403 CHUA_DONG_Y TRƯỚC mọi bước của cửa: không ghi gì, không giữ lượt. App mở màn đồng ý → POST /toi/dong-y → làm lại đúng thao tác. Xem / đăng nhập không chặn.
async function chanChuaDongY(req, res, next) {
  try {
    if (await canDongY({ queryOne }, await docDongY({ queryOne }, req.khach.id))) return bao(res, 'CHUA_DONG_Y');
  } catch (err) {
    return loiMayChu(res, err, 'kh dong y');
  }
  return next();
}

// QUA-TANG-1: quà đã mua + nhập mã (token khách — SĐT từ token)
router.get('/gift-card/da-mua', giftCard.daMua);
router.post('/gift-card/nhap', chanChuaDongY, giftCard.nhap);

// KH-MUA-2: gợi ý địa chỉ + báo phí giao (token khách; trần lượt theo khách + IP)
router.get('/giao/dia-chi', giao.diaChi);
router.post('/giao/bao-phi', giao.baoPhi);

// SO-DIA-CHI-1: sổ địa chỉ (token khách; ≤ 5 địa chỉ, một mặc định; trần lượt ghi theo khách + IP)
router.post('/toi/dia-chi', diaChi.themDiaChi);
router.put('/toi/dia-chi/:id', diaChi.suaDiaChi);
router.delete('/toi/dia-chi/:id', diaChi.xoaDiaChi);

// P15-QR: `qr` CHỈ ở đây (không vào hoSo — xác minh / PUT /toi không trả). Mã chưa có tiền tố (cũ QR-<SĐT> hoặc NULL) → đổi sang mã mới
// lần đầu khách xem — cùng vị từ startsWith(QR_TIEN_TO) với /customers/qr/:code. Câu ghi so-đổi theo đúng giá trị vừa đọc: hai lượt cùng lúc
// thì lượt sau changes = 0, đọc lại ra mã của lượt trước.
// WALLET-1: tách thành hàm để /toi VÀ /the-vi dùng CHUNG một cách đọc / sinh mã (không viết hàm thứ hai); hành vi /toi không đổi.
async function layQrKhach(khachId) {
  const docQr = async () => (await queryOne('SELECT qr_code FROM pos_customers WHERE id = ?', [khachId])).qr_code;
  let qr = await docQr();
  if (!String(qr || '').startsWith(QR_TIEN_TO)) {
    // GET-ghi: đổi mã QR cũ / NULL MỘT lần khi khách xem QR (P15-QR phần B) — lần sau đã có tiền tố, không ghi nữa.
    await run('UPDATE pos_customers SET qr_code = ?, updated_at = ? WHERE id = ? AND qr_code IS ?',
      [await sinhQrKhongTrung(queryOne), getNow(), khachId, qr]);
    qr = await docQr();
  }
  return qr;
}
// WALLET-2: khach.the_vi = CÙNG vị từ của cửa /the-vi (theViDungDuoc) — không tốn lượt tải, không dựng thẻ. Lỗi đọc cài đặt → false (ghi log), /toi vẫn 200.
const coTheVi = () => theVi.theViDungDuoc().then((t) => !!t.cc, (err) => { console.error('[kh toi] the_vi:', err.message); return false; });
router.get('/toi', async (req, res) => {
  try {
    const qr = await layQrKhach(req.khach.id);
    const phone = req.khach.phone, the = await theCuaKhach(phone);
    const hang = the ? { id: the.h.id, ten: the.h.name, ...phanTram(the.h), het_han: the.het_han } : null;
    res.json({ success: true, khach: await themHoaDon({ ...hoSo(req.khach), qr, hang, so_du_vi: await soDuVi(phone), qua_chao_mung: await quaCuaKhach(phone), co_mat_khau: coMatKhau(req.khach),
      co_pin: laBam(req.khach.pin_code), gioi_thieu: await gioiThieu.choKhach(phone),   // v36 GIOI-THIEU-1
      dong_y_phien_ban: await docDongY({ queryOne }, req.khach.id),   // DONG-Y-1: số bản Chính sách riêng tư lớn nhất đã đồng ý | null
      dia_chi_ds: await soDiaChi.dsChoApp(req.khach.id),   // v46 SO-DIA-CHI-1: sổ địa chỉ (khach.dia_chi vẫn là cột address — hợp đồng "Ghi chú v46")
      the_vi: await coTheVi() }, phone) });   // v44 WALLET-2
  } catch (err) {
    loiMayChu(res, err, 'kh toi');
  }
});

// DONG-Y-1: khách đồng ý Chính sách riêng tư bản `phien_ban` — khách lấy từ token (thân chỉ đọc phien_ban). Lớn hơn số đang lưu → ghi
// `cua_dong_y`; bằng / nhỏ hơn → không ghi. Trả số đang lưu sau khi ghi. Sai kiểu / ngoài 1…9999 → 400 YEU_CAU_KHONG_HOP_LE.
router.post('/toi/dong-y', async (req, res) => {
  try {
    const phienBan = chuanPhienBan((req.body || {}).phien_ban);
    if (phienBan === null) return bao(res, 'YEU_CAU_KHONG_HOP_LE');
    await ghiDongY({ run }, req.khach.id, phienBan, NGUON.CUA_DONG_Y);
    res.json({ success: true, dong_y_phien_ban: await docDongY({ queryOne }, req.khach.id) });
  } catch (err) {
    loiMayChu(res, err, 'kh dong-y');
  }
});

// WALLET-1: thẻ hội viên trong Ví Apple — tệp .pkpass (tên khách + mã QR = khach.qr của /toi; xem utils/theVi.js). Thứ tự: công tắc (tắt → 404) →
// chứng chỉ (chưa cài → 503) → hạn mức lượt (chỉ lượt đã qua hai cổng trên mới đếm) → mã QR bằng ĐÚNG hàm của /toi. Khách lấy từ token, không từ tham số.
async function cuaTheVi(req, res) {
  try {
    const { cc, loi } = await theVi.theViDungDuoc();   // WALLET-2: cùng vị từ với /toi.the_vi — tắt → 404, chưa cài → 503
    if (loi) return bao(res, loi);
    if (!theVi.giuLuotTheVi(req.khach.id)) return bao(res, 'QUA_NHIEU_LAN');
    const tep = theVi.dungThe({ id: req.khach.id, ten: req.khach.name, qr: await layQrKhach(req.khach.id) }, cc);
    res.set({ 'Content-Type': 'application/vnd.apple.pkpass', 'Content-Disposition': 'attachment; filename="tuquyduong.pkpass"', 'Cache-Control': 'no-store' }).send(tep);
  } catch (err) {
    loiMayChu(res, err, 'kh the-vi');
  }
}
router.get('/the-vi', cuaTheVi);

// KH-API-3: sửa ten / xung_ho / dia_chi — trường nào có khoá trong thân thì sửa, ít nhất một. Cùng hàm kiểm với đăng ký (maKhach.js).
// CT-1a: thêm `ngay_sinh` — CHỈ khi đang trống (hàm datNgaySinh của quầy: sai → 400 NGAY_SINH_SAI, đã có → 409 NGAY_SINH_DA_CO). Mọi kiểm 400 của các
// trường kia chạy TRƯỚC khi ghi gì; ngày sinh ghi trước các cột còn lại — bị từ chối thì KHÔNG cột nào được sửa.
// ten / xung_ho gửi mà rỗng → lỗi (không xoá được); dia_chi rỗng / null → xoá. MỘT câu UPDATE chỉ các cột được gửi.
// SO-DIA-CHI-1 (câu 5): dia_chi là đường CŨ (App chưa biết sổ) — có chữ → sửa địa chỉ MẶC ĐỊNH của sổ (sổ trống → tạo "Nhà"); rỗng / null → xoá địa
// chỉ mặc định. Kiểm (DIA_CHI_QUA_DAI, DIA_CHI_CAN_CHU) TRƯỚC khi ghi gì; ghi qua soDiaChi.datTuChuoiCu (address đồng bộ trong cùng giao dịch sổ).
// HO-SO-2: email, gioi_tinh vào cùng câu UPDATE; hoa_don (bảng riêng) ghi SAU câu UPDATE — cả ba kiểm (utils/hoSoKhach.js) TRƯỚC khi ghi gì.
router.put('/toi', async (req, res) => {
  try {
    const b = req.body || {};
    const doi = {};
    if ('ten' in b) { doi.name = chuanTen(b.ten); if (!doi.name) return bao(res, 'TEN_KHONG_HOP_LE'); }
    if ('xung_ho' in b) { doi.xung_ho = chuanXungHo(b.xung_ho); if (!doi.xung_ho || doi.xung_ho.loi) return bao(res, 'XUNG_HO_SAI'); }
    let dcCu, dcGiu = false;
    if ('dia_chi' in b) {
      dcCu = chuanDiaChi(b.dia_chi);
      if (dcCu && dcCu.loi) return bao(res, dcCu.loi);
      const kt = soDiaChi.chuoiCuHopLe(dcCu, req.khach.address);
      if (kt.loi) return bao(res, kt.loi.code);
      if (kt.giu) { dcGiu = true; dcCu = undefined; }   // gửi lại NGUYÊN địa chỉ đang có → không kiểm, không đụng sổ (địa chỉ cũ ngắn — soát lần 1)
    }
    const hs = await hoSoKhach.docThanHoSo(b);
    if (hs.loi) return bao(res, hs.loi);
    Object.assign(doi, hs.cot);
    const cot = Object.keys(doi);
    const coNgaySinh = 'ngay_sinh' in b;
    if (!cot.length && !coNgaySinh && hs.hoaDon === undefined && dcCu === undefined && !dcGiu) return bao(res, 'YEU_CAU_KHONG_HOP_LE');
    if (coNgaySinh) {
      const kq = await chuongTrinh.datNgaySinh({ phone: req.khach.phone, ngaySinh: b.ngay_sinh, nguoi: 'app_kh', choPhepSua: false });
      if (kq.loi) return res.status(kq.loi.status).json({ error: kq.loi.error, code: kq.loi.code });
      doi.ngay_sinh = kq.ngay_sinh;   // chỉ để trả ra — cột đã ghi trong giao dịch của datNgaySinh
    }
    if (dcCu !== undefined) {
      const kq = await soDiaChi.datTuChuoiCu(req.khach.id, dcCu, `app_kh:${req.khach.id}`);
      if (kq.loi) return bao(res, kq.loi.code);
      doi.address = kq.address;   // chỉ để trả ra — cột đã ghi trong giao dịch sổ
    }
    if (cot.length) {
      await run(`UPDATE pos_customers SET ${cot.map((c) => `${c} = ?`).join(', ')}, updated_at = ? WHERE id = ?`,
        [...cot.map((c) => doi[c]), getNow(), req.khach.id]);
    }
    if (hs.hoaDon !== undefined) await hoSoKhach.ghiHoaDon(req.khach.phone, hs.hoaDon, 'app_kh');
    res.json({ success: true, khach: await themHoaDon(hoSo({ ...req.khach, ...doi }), req.khach.phone) });
  } catch (err) {
    loiMayChu(res, err, 'kh sua ho so');
  }
});

// KH-API-3 (D): token CÒN HẠN → token mới (90 ngày từ MATKHAU-1; cùng pv, KHÔNG giữ xm). Gia hạn KHÔNG thu hồi token cũ — nó tự hết đúng hạn cũ;
// chỉ đặt / đổi / quầy xoá mật khẩu (tăng phien_so, MATKHAU-1) mới làm mọi token cũ 401. GIA_HAN_KHACH_GIO lượt / khách / giờ (bộ nhớ, KHÔNG ghi pos_kh_lan_thu — bảng đó là trần nhận mã bill / nhận điểm).
router.post('/gia-han', (req, res) => {
  try {
    if (!giuLuotGiaHan(req.khach.id)) return bao(res, 'QUA_NHIEU_LAN');
    const token = kyTokenKhach(req.khach.id, { pv: phienSo(req.khach) });
    res.json({ success: true, token, het_han: hanTokenKhach(token) });
  } catch (err) {
    loiMayChu(res, err, 'kh gia-han');
  }
});

router.get('/diem', async (req, res) => {
  try {
    const { points, history } = await layDiemKhach(req.khach.phone);
    res.json({ success: true, phone: req.khach.phone, points, history });
  } catch (err) {
    loiMayChu(res, err, 'kh diem');
  }
});

router.get('/voucher', async (req, res) => {
  try {
    const phone = req.khach.phone;
    res.json({ success: true, phone, data: await layVoucherKhach(phone, req.query.all === '1'), ma_khach_moi: await layMaKhachMoi(phone) });
  } catch (err) {
    loiMayChu(res, err, 'kh voucher');
  }
});

// DOI-DIEM-1: kho quà + đổi quà + quà đã đổi của CHÍNH SĐT token (utils/doiQua.js — cùng hàm quầy). App đổi voucher KHÔNG cần PIN (chủ quán 15:57);
// quà hiện vật chỉ đổi ở quầy (403 QUA_DOI_O_QUAY). phone / sdt trong thân hay tham số bị bỏ qua.
router.get('/qua', async (req, res) => {
  try {
    const { diem, data } = await doiQua.dsQua(req.khach.phone);   // không đưa doi_qua_bat ra App (hợp đồng: không thêm trường)
    res.json({ success: true, diem, data });
  } catch (err) {
    loiMayChu(res, err, 'kh qua');
  }
});

router.post('/qua/:id/doi', chanChuaDongY, async (req, res) => {
  try {
    tra(res, await doiQua.doiQua({ phone: req.khach.phone, rewardId: parseInt(req.params.id, 10) || 0, canPin: false, chiVoucher: true,
      maBam: (req.body || {}).ma_bam, nguoi: 'app_kh' }));
  } catch (err) {
    loiMayChu(res, err, 'kh doi qua');
  }
});

router.get('/qua-da-doi', async (req, res) => {
  try {
    res.json({ success: true, data: await doiQua.dsQuaDaDoi(req.khach.phone) });
  } catch (err) {
    loiMayChu(res, err, 'kh qua da doi');
  }
});

// KH-NAP-1: lịch sử tài khoản của CHÍNH SĐT token (utils/lichSuVi.js) — 20 dòng / trang, mới trước.
router.get('/vi', async (req, res) => {
  try {
    const trang = Math.min(Math.max(1, parseInt(req.query.trang, 10) || 1), 100000);   // trần: số trang khổng lồ không làm tràn OFFSET
    await chotQuaHetHanVi(req.khach.phone);   // VI-QUA-1: quà hết hạn hiện thành dòng "Quà chào mừng hết hạn" trước khi đọc sổ
    res.json({ success: true, qua_chao_mung: await quaCuaKhach(req.khach.phone), ...(await lichSuVi(req.khach.phone, trang)) });
  } catch (err) {
    loiMayChu(res, err, 'kh vi');
  }
});

// KH-MUA-1: đơn quầy + đơn App (cả đơn App chưa trả), mỗi đơn có tien_trinh. MỘT câu đọc ở donApp.js.
router.get('/don', async (req, res) => {
  try {
    const trang = Math.max(1, parseInt(req.query.trang, 10) || 1);
    res.json({ success: true, ...(await donApp.dsDon(req.khach.phone, trang, SO_DON_MOI_TRANG)) });
  } catch (err) {
    loiMayChu(res, err, 'kh don');
  }
});

// Mã App hoặc mã bill. Đơn của khách khác → 404 như đơn không có (không lộ đơn tồn tại — phiếu F3).
router.get('/don/:ma', async (req, res) => {
  try {
    const don = await donApp.chiTietDon(req.khach.phone, req.params.ma);
    if (!don) return bao(res, 'KHONG_THAY_DON');
    res.json({ success: true, don });
  } catch (err) {
    loiMayChu(res, err, 'kh chi tiet don');
  }
});

// KH-MUA-1 — báo giá (không ghi gì), đặt đơn, huỷ đơn chưa trả. Khách = req.khach (token); số tiền App gửi không được đọc.
router.post('/gio/bao-gia', async (req, res) => {
  try {
    tra(res, await donApp.baoGiaKhach(req.khach, req.body || {}));
  } catch (err) {
    loiMayChu(res, err, 'kh bao-gia');
  }
});

// DONG-Y-2: cổng chanChuaDongY TRƯỚC mọi bước đặt đơn (trước cả tra khoa_gui) — đồng ý xong gửi lại cùng khoa_gui thì nhận đúng đơn cũ.
router.post('/don', chanChuaDongY, async (req, res) => {
  try {
    tra(res, await donApp.datDon(req.khach, req.body || {}));
  } catch (err) {
    loiMayChu(res, err, 'kh dat don');
  }
});

router.post('/don/:ma/huy', async (req, res) => {
  try {
    tra(res, await donApp.huyDon(req.khach.phone, req.params.ma));
  } catch (err) {
    loiMayChu(res, err, 'kh huy don');
  }
});

// E6 / E7: CÙNG hàm của /signup-codes/claim và /nhan-diem — thân dựng MỚI chỉ hai khoá, SĐT từ hàng CSDL của token.
// Q9: mỗi lần gọi giữ một lượt (trần chung hai đường theo SĐT + IP) TRƯỚC khi vào hàm; hết lượt → 429, hàm không chạy.
const quaToken = (req) => ({ body: { code: (req.body || {}).ma, phone: req.khach.phone }, khach: req.khach, user: { username: 'app_kh' } });
const nhanQuaToken = (ham, loai) => async (req, res) => {
  try {
    if (!(await giuLuotNhanMa(req.khach.phone, req.ip || '', loai))) {
      return bao(res, 'QUA_NHIEU_LAN', { thu_lai_sau_giay: await giayChoNhanMa(req.khach.phone, req.ip || '') });   // LAM-TRON-1b (X1): số giây tới lượt kế
    }
  } catch (err) {
    return loiMayChu(res, err, `kh ${loai}`);
  }
  return ham(quaToken(req), res);
};
router.post('/nhan-ma-bill', chanChuaDongY, nhanQuaToken(nhanMaUuDai, 'nhan_ma_bill'));   // DONG-Y-2: cổng TRƯỚC giữ lượt
router.post('/nhan-diem', chanChuaDongY, nhanQuaToken(nhanDiemMaBill, 'nhan_diem'));
// LAM-TRON-1b: nhập mã 8 số trên bill → điểm × hệ số + tiền thừa vào ví (chung trần lượt với hai cửa trên)
router.post('/nhap-ma-bill', chanChuaDongY, nhanQuaToken(nhapMaBill, 'nhap_ma_bill'));

// P3 (Q6): khách đặt / đổi PIN của CHÍNH mình — SĐT từ token. MATKHAU-1: ĐỔI cần pin_cu hoặc vừa xác minh mã (routes/kh/matKhau.js).
router.put('/pin', matKhau.doiPin);

// MATKHAU-1: đặt / đổi mật khẩu → token mới, mọi phiên cũ hết hạn.
router.put('/mat-khau', matKhau.doiMatKhau);

// FACEID-1: bật / xem / tắt Face ID / vân tay của CHÍNH khách
router.post('/passkey/dang-ky/bat-dau', passkey.batDauBat);
router.post('/passkey/dang-ky/xong', passkey.xongBat);
router.get('/passkey', passkey.danhSach);
router.delete('/passkey/:id', passkey.tat);

// XOA-TK-1 — khách tự xoá tài khoản (Apple 5.1.1). Công tắc tắt → 404 KHONG_TIM_THAY (App ẩn nút). Số xem trước lấy bằng ĐÚNG hàm của /toi
// (soDuVi, quaCuaKhach, theCuaKhach), /diem (layDiemKhach), /voucher (layVoucherKhach); gói + việc đang làm + phiếu quà chờ nhận (XOA-TB-1) + mã chặn ở utils/xoaTaiKhoan.js (cùng vị từ với câu xoá).
// KHOA-KH-1: thân xem trước là MỘT hàm — cửa chủ quán (khoa_khach/duong.js GET /:id) gọi cùng hàm → cùng số, cùng vị từ chặn với App.
async function truocKhiXoa(kh) {
  const phone = kh.phone;
  const soDu = await soDuVi(phone);   // chốt quà hết hạn trước (VI-QUA-1) — rồi mới đọc quà, như /toi
  const [qua, diem, vouchers, the] = await Promise.all([quaCuaKhach(phone), layDiemKhach(phone), layVoucherKhach(phone, false), theCuaKhach(phone)]);
  const tt = await xoaTK.tinhTrang(kh);   // XOA-TB-1: SAU /diem — phiếu quà quá hạn đã hoàn khi đọc điểm, đếm đúng phiếu xoá sẽ huỷ
  return { so_du_vi: soDu, qua_chao_mung: qua, diem: diem.points, voucher_chua_dung: vouchers.length,
    the: the ? { hang_ten: the.h.name, het_han: the.het_han } : null, goi_tra_truoc_con: tt.goi, don_dang_lam: tt.dangLam, chan: tt.chan,
    qua_hien_vat_cho_nhan: tt.quaCho };
}
router.get('/toi/truoc-khi-xoa', async (req, res) => {
  try {
    if (!(await xoaTK.dangBat())) return bao(res, 'KHONG_TIM_THAY');
    res.json({ success: true, ...(await truocKhiXoa(req.khach)) });
  } catch (err) {
    loiMayChu(res, err, 'kh truoc-khi-xoa');
  }
});

// Thứ tự: công tắc → XOA → chặn (đọc trước, không tốn mã / lượt) → xác thực lại theo ĐÚNG đường đăng nhập (có mật khẩu: soMatKhau — giữ lượt SĐT + IP
// trước bcrypt; không: xacMinhMa — mã xin qua /dang-nhap/xin-ma) → xoá trong MỘT giao dịch (chặn viết lại trong câu ghi). Khách = token, không đọc thân.
router.post('/toi/xoa-tai-khoan', async (req, res) => {
  try {
    if (!(await xoaTK.dangBat())) return bao(res, 'KHONG_TIM_THAY');
    const b = req.body || {}, kh = req.khach;
    if (b.xac_nhan !== 'XOA') return bao(res, 'XAC_NHAN_SAI');
    const tt = await xoaTK.tinhTrang(kh);
    if (tt.chan) return bao(res, tt.chan);
    const xt = coMatKhau(kh) ? await soMatKhau(kh.phone, kh.mat_khau_bam, b.mat_khau, req.ip || '') : await xacMinhMa(kh.phone, String(b.ma ?? ''), { baoQuay: false });
    if (xt.loi) return bao(res, xt.loi);
    const kq = await xoaTK.xoaTaiKhoan(kh);
    if (kq.loi === 'DA_XOA') return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ — đăng nhập lại', code: 'KH_TOKEN_SAI' });   // lần bấm thứ hai
    if (kq.loi) return bao(res, kq.loi);
    res.json({ success: true, da_xoa: true });
  } catch (err) {
    loiMayChu(res, err, 'kh xoa-tai-khoan');
  }
});

// DANH-GIA-1 (hợp đồng v27): mời đánh giá Google. Khách = req.khach (token) — KHÔNG có id / SĐT nào trong đường, thân hay query. Tắt: GET → moi null, POST → 404.
router.get('/danh-gia', async (req, res) => {
  try {
    res.json({ success: true, moi: await danhGia.loiMoiCua(req.khach) });
  } catch (err) {
    loiMayChu(res, err, 'kh danh-gia');
  }
});
const ghiDanhGia = (ham, ra) => async (req, res) => {
  try {
    const cd = await ham(req.khach);
    if (!cd) return bao(res, 'KHONG_TIM_THAY');
    res.json({ success: true, ...ra(cd) });
  } catch (err) {
    loiMayChu(res, err, 'kh danh-gia ghi');
  }
};
router.post('/danh-gia/mo', ghiDanhGia(danhGia.ghiMo, (cd) => ({ link: cd.link })));
router.post('/danh-gia/da-danh-gia', ghiDanhGia(danhGia.ghiDaDanhGia, () => ({})));

// THONG-BAO-1: máy nhận tin "Đơn đã sẵn sàng" (công tắc tắt → 404 KHONG_TIM_THAY). Khách từ token.
router.get('/thiet-bi/khoa-web', thietBi.khoaWeb);
router.post('/thiet-bi', thietBi.dangKy);
router.delete('/thiet-bi/:id', thietBi.go);
// THONG-BAO-KM-1: hộp tin của chính khách (tin ưu đãi / tin quán của nhóm có khách + tin đơn của khách), công tắc tắt → 404
router.get('/thong-bao', hopTin.hop);

// G: đường lạ (đã qua token) → 404 có code, không rơi ra trang 404 mặc định.
router.use((req, res) => bao(res, 'KHONG_TIM_THAY'));

module.exports = router;
module.exports.hienTrenApp = hienTrenApp;   // THONG-BAO-KM-1: tin mon:<mã> kiểm cùng vị từ
module.exports.docGioVang = docGioVang;   // THONG-BAO-KM-2: luat/gioVang.js
module.exports.truocKhiXoa = truocKhiXoa;   // KHOA-KH-1: xem trước xoá của chủ quán (khoa_khach/duong.js)
