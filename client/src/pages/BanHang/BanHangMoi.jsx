/**
 * Màn Bán hàng mới — bố cục chủ quán chốt 22–24.10.2026 (ban_mau_pos/DAC_TA_BAN_HANG_2410.md).
 * BH-2: giá do MÁY CHỦ tính (POST /orders/tinh-thu, gọi lại chỉ khi nội dung tính tiền đổi); thu tiền qua MỘT đường phiên thanh toán
 * (/thanh-toan/phien → chốt | QR payOS) với PIN + giữ tiền; xong sang màn kết thúc in hoá đơn HD-1. Giá hạng ở lưới món chỉ để hiển thị.
 * GIAO-1: "Giao hàng · Ahamove" (KhungGiao) — phí ship máy chủ lấy từ báo phí; chưa gắn phí thì khối thu tiền ẩn. Nút "Giao hàng" mở màn 4 cột.
 * TOPPING-1: topping + ghi chú nhanh theo từng món (KhungChonMon), tab "Topping" bán riêng, dòng topping con trong giỏ. Chưa làm: đổi điểm.
 * COMBO-1b: nhóm Combo (KhungCombo) — giỏ một dòng combo, món bên trong là dòng con; mã / voucher không đi cùng combo tự gỡ và báo rõ.
 * CT-1c: nút chương trình đặc biệt (NutChuongTrinh) + giỏ hai phần (chuongTrinh.js) — món miễn đứng đầu giỏ, mọi số tiền từ tinh-thu.
 */
import { datCoGio } from '../../components/hoQuay';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Settings as IconCaiDat, ShoppingCart, ArrowLeft, Bike, LayoutGrid, Gift, UtensilsCrossed } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, chuongTrinhApi, customersV2Api, goiNapApi, kenhApi, ordersApi, productsApi, thanhToanApi } from '../../utils/api';
import { getLogo } from '../../utils/logoCache';
import ThanhKhach from './ThanhKhach';
import KhungChonMon from './KhungChonMon';
import KhungCombo from './KhungCombo';   // COMBO-1b
import { baoGoVoucher, datCombo, goVoucherTuManKhach, goVoucherTuTinhThu, laCombo, soDongCua, soMonCua, tienDong } from './combo';
import NutChuongTrinh from './NutChuongTrinh';   // CT-1c
import { chuPhan, dongTienCt, duaLenDau, duocMien, gopVaoGio, lyDoMoCt, soDongCt, tachPhan, thieuMien, voucherCuaCt } from './chuongTrinh';
import ThuTien from './ThuTien';
import ManKetThuc from './ManKetThuc';
import ManPin from './ManPin';
import ManQr from './ManQr';
import KhungGiao from './KhungGiao';
import ChipVoucher from './ChipVoucher';
import NutTamDungApp from './NutTamDungApp';   // TAM-DUNG-BH-1: tạm dừng / in tiếp đơn App ngay ở hàng trên
import HangKenh from './HangKenh';   // KENH-1a: chip kênh trên ô Tìm khách
import GioKenh from './GioKenh';     // KENH-1a: giỏ đơn sàn (mã sàn, giảm quán chịu, xem trước → In mới ghi)
import { giaMonKenh, giaTpKenh } from './kenh';   // KENH-1a: giá kênh (chỉ hiện — máy chủ tính lại)
import ChipNhan from './ChipNhan';   // NHAN-MON-1: chip nhãn cạnh tên món
import AnhMon, { HinhLy, mauNhom, AnhTab, BieuTuongThe, NutTab } from './AnhMon';   // ANH-MON-1 + GIAO-DIEN-4 (hình ly theo nhóm)
import MaGhepManKhach, { useQuayManKhach } from '../ManKhach/MaGhep';
import { CACH_TRA_MAC_DINH, CAU_CHUA_BIET_DON, boVoucherLoi, chiaTra, coGia, coSoMayChu, coTuyChon, dongGioMoi, dongUuDaiDot, monTheoCo, nhanDot, nhanTon, soDongMayChu, tpCanTrongGio, dongThe, dsGoiThe, giaLuatB, hangChiCap, khoaTinh, kiemTraNap, thanBaoGio, canChotVoucher, xetChotVoucher, NHIP_HOI_VC_MS, latQuaMayChu, xetLatVoucher, xetHoiNhip, nhanTraLoi, kiemTraThe, kiemTraThem, layGoiNap, layThe, loiTinhGia, phanTramHang, tachTrang, thanPhien, thanTinhThu, tinhGio, viTriMayChu, xuLyLoiPin, xuLyThuHong, chamGift, doiSoGift, layDonRieng, layGift, tienMatQuay, soDuSauDon, NHIP_BAO_THU_MS, BUOC_THU_TRONG, buocThuTheoKhoa, buocConDung, hoiPinMoi } from './tinh';
import { maGuiMoi } from '../Kho/chung';   // KET-NOI-1: dùng lại bộ sinh mã lượt bấm của Kho
import { NutThongTin } from '../../components/ThongTinMon';
import { useCachPha } from '../../components/useCachPha';   // HUONG-DAN-PHA-1: tải MỘT lần khi màn mở, không tải mỗi lần chạm món
import { DaiBanKhongKiem } from '../CaiDat/BanKhongKiemKho';   // BAN-THU-1: dải vàng khi chủ quán bật "Bán không kiểm kho"
import { taoBoNap, useLamMoiKhiQuayLai } from '../../utils/lamMoiKhiQuayLai';   // LAM-MOI-1: món còn / hết + Flash tự làm mới
import './banHang.css';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const nghin = (n) => ((Number(n) || 0) / 1000).toLocaleString('vi-VN') + 'k';   // CO-LY-1: nút cỡ "L 45k"
const NHOM_THE = 'the';                                     // QUAY-UI-1: nhóm "Thẻ thành viên" (gói thẻ cùng giỏ với món, tối đa một thẻ)
const NHOM_NAP = 'nap';                                     // NAP-1: nhóm "Nạp tiền" (gói nạp, đơn riêng, chỉ tiền mặt / QR)
const NHOM_GIFT = 'gift';                                   // QUA-TANG-1: nhóm "Gift card" (mệnh giá bật, đơn riêng, chỉ tiền mặt / QR)
const NHOM_TOPPING = 'topping_rieng';                       // TOPPING-1: tab "Topping" — topping có giá bán riêng
const NHOM_COMBO = 'combo';                                 // COMBO-1b: nhóm "Combo" (chương trình kiểu combo đang chạy ở quầy)
const ID_NAP_TU = -2000000;                                 // khoá dòng giỏ của gói nạp — cùng dải máy chủ dùng (utils/viKhach.js)
const DO_TRE_TINH_MS = 250;                                 // gom các lần chạm liên tiếp thành một lần hỏi máy chủ
const NHAN_KIEU = { tudong: 'Tự động', dienthoai: 'Điện thoại', maytinhbang: 'Máy tính bảng' };
const CACH_DON = { tien_mat: 'cash', chuyen_khoan: 'transfer', tai_khoan: 'balance' };   // cách trên màn → payment_method của đơn

function useRongMan() {
  const [rong, setRong] = useState(() => window.innerWidth);
  useEffect(() => {
    const doi = () => setRong(window.innerWidth);
    window.addEventListener('resize', doi);
    window.addEventListener('orientationchange', doi);
    return () => { window.removeEventListener('resize', doi); window.removeEventListener('orientationchange', doi); };
  }, []);
  return rong;
}

export default function BanHangMoi({ kieu, onDoiKieu }) {
  const rong = useRongMan();
  const bo = tachTrang(rong, kieu);

  const [sp, setSp] = useState([]);
  const [dsGoiNap, setDsGoiNap] = useState([]);
  const [anhNhom, setAnhNhom] = useState({});             // ANH-THE-1: mã nhóm → đường dẫn ảnh nhóm (chưa có → tab giữ hình ly)
  const [anhO, setAnhO] = useState({});                   // ANH-APP-1: ảnh ô Tất cả · Nạp tiền · Thẻ thành viên (chưa có → biểu tượng / chữ cũ)
  const [dsGift, setDsGift] = useState([]);                 // QUA-TANG-1: mệnh giá gift card đang bật
  const [dsCombo, setDsCombo] = useState([]);               // COMBO-1b: combo bán ở quầy hôm nay
  const [khungCb, setKhungCb] = useState(null);             // { combo, dong? } — khung chọn combo đang mở
  const [dsCt, setDsCt] = useState([]);                     // CT-1c: chương trình đặc biệt đang chạy ở quầy
  const [monKhongCt, setMonKhongCt] = useState([]);         // id món bật "không cho vào chương trình"
  const [ctBat, setCtBat] = useState(null);                 // chương trình đang bật cho đơn này + da_xem; null = không
  const ct = useMemo(() => ctBat && { ...ctBat, ...dsCt.find((c) => c.id === ctBat.id) }, [ctBat, dsCt]);   // chủ quán vừa sửa cài đặt → theo bản mới
  const [nhom, setNhom] = useState('all');
  const [gio, setGio] = useState([]);
  const [khach, setKhach] = useState(null);
  const [hang, setHang] = useState(null);
  const [dsHang, setDsHang] = useState([]);
  const [flash, setFlash] = useState(null);
  const [caiDatHoaDon, setCaiDatHoaDon] = useState({});
  const [trang, setTrang] = useState('mon');
  const cachPha = useCachPha();
  const [khung, setKhung] = useState(null);                // { sp, dong? }
  const [cachTra, setCachTra] = useState(CACH_TRA_MAC_DINH);   // QUAY-UI-1: tiền mặt · chuyển khoản · trừ tài khoản — KHÔNG tự trừ
  const [cachConLai, setCachConLai] = useState('tien_mat');     // phần còn lại sau khi trừ tài khoản
  const [dungMe, setDungMe] = useState(false);
  const [maNhap, setMa] = useState('');
  const ma = ct && !ct.cho_voucher ? '' : maNhap;            // mã giảm giá đã áp (máy chủ quyết dùng hay không); CT-1c: chương trình không cho → không gửi, cùng luật với vcGui
  const [maGo, setMaGo] = useState('');
  // VOUCHER-2 (chủ quán Q14): ví voucher của khách đang chọn, mã đã chọn (tối đa N — Cài đặt voucher_toi_da), lý do máy chủ báo theo mã (chip viền đỏ).
  const [viVoucher, setViVoucher] = useState([]);
  const [vcChon, setVcChon] = useState([]);
  const [vcLoi, setVcLoi] = useState({});
  const [mayChu, setMayChu] = useState(null);               // kết quả tinh-thu + khoá giỏ lúc hỏi
  const [loiTinh, setLoiTinh] = useState('');
  const [lanTinhLai, setLanTinhLai] = useState(0);
  const [dangGui, setDangGui] = useState(false);
  const [hoiPin, setHoiPin] = useState(null);               // { cach, khachDua, i, da, kieu: 'nhap'|'dat', loi, sai, tay, lan } — đặt qua hoiPinMoi (lan → key ManPin)
  const [qr, setQr] = useState(null);                       // phiên payOS đang chờ tiền về
  const [loi, setLoi] = useState('');
  const [xong, setXong] = useState(null);                   // đơn vừa thanh toán
  const [daIn, setDaIn] = useState(false);
  const [moCaiDat, setMoCaiDat] = useState(false);
  const [cheDoGiao, setCheDoGiao] = useState(false);       // GIAO-1
  const [giao, setGiao] = useState(null);                   // { ma_bao_phi, phi, km, dia_chi, ten, sdt, ghi_chu } — đã gắn phí
  const [dsKenh, setDsKenh] = useState([]);                 // KENH-1a: kênh ĐANG BẬT + bảng giá kênh (máy chủ dựng, chỉ để hiện)
  const [kenhId, setKenhId] = useState(null);               // null = Tại quầy
  const kenh = kenhId ? dsKenh.find((k) => k.id === kenhId) || null : null;
  const diDen = useNavigate();
  const viTri = useLocation();
  const moManKhachLuc = viTri.state?.moManKhach;   // GIAO-DIEN-5 D4: menu "Thêm" › Màn khách
  useEffect(() => { if (moManKhachLuc) diDen('/', { replace: true, state: null }); }, [moManKhachLuc, diDen]);   // dùng một lần — tải lại trang không mở lại
  const luotKhach = useRef(0);
  const luotTinh = useRef(0);
  const dangGuiRef = useRef(false);                         // chặn bấm đôi ĐỒNG BỘ (state cập nhật muộn một nhịp)
  const anhQr = useRef(null);                               // khách + tiền trừ tài khoản lúc hiện QR (để dựng màn kết thúc)
  const [buocThu, setBuocThu] = useState(BUOC_THU_TRONG);   // MANKHACH-2b: lần chạm nút thu cuối (khoa = khối thu lúc chạm)
  const daBaoThu = useRef(false);
  const hoanTatRef = useRef(null);
  const maDong = useRef(1);
  const manKhach = useQuayManKhach();                       // MANKHACH-1: mã ghép màn khách + báo phiên QR (chỉ hiển thị, lỗi nuốt im)
  const baoManKhach = manKhach.baoPhien;
  useEffect(() => { if (qr?.id) baoManKhach(qr.id); }, [qr?.id, baoManKhach]);
  useEffect(() => { datCoGio(gio.length > 0); }, [gio.length]);   // DONVI-1b: máy chủ chờ giỏ dở rồi mới đổi hộ
  useEffect(() => () => datCoGio(false), []);                     // rời màn: giỏ không còn

  const boNapSp = useRef(null);                             // LAM-MOI-1: bộ nạp món — chỉ setSp khi nội dung đổi, lượt cũ về muộn bỏ, lỗi ngầm không báo
  if (!boNapSp.current) boNapSp.current = taoBoNap({ lay: () => productsApi.list({ with_stock: 'true' }), datDs: setSp,
    baoLoi: (e) => setLoi('Không thể tải danh sách sản phẩm: ' + e.message) });
  const napSanPham = useCallback((ngam = false) => boNapSp.current(ngam), []);   // ngam = true: làm mới ngầm (chỉ lần tải đầu báo lỗi)
  const napFlash = useCallback(async () => {
    try { const r = await api.get('/flash'); if (r.success) setFlash(r.data); } catch { /* lỗi mạng: coi như không có Flash, không chặn bán */ }
  }, []);

  useEffect(() => {
    napSanPham();
    napFlash();
    api.get('/tiers').then((r) => { if (r.success) setDsHang(r.data.tiers || []); }).catch(() => {});
    goiNapApi.danhSach().then((r) => setDsGoiNap(Array.isArray(r) ? r : [])).catch(() => {});   // không tải được: chỉ không hiện nhóm Nạp tiền
    api.get('/products/nhom').then((r) => { setAnhNhom(Object.fromEntries((r.data || []).filter((g) => g.anh).map((g) => [g.ma, g.anh]))); setAnhO(r.o_co_dinh || {}); }).catch(() => {});   // ANH-THE-1 + ANH-APP-1: không tải được → tab giữ hình ly / chữ
    api.get('/gift-card/menh-gia').then((r) => setDsGift(r.data || [])).catch(() => {});   // QUA-TANG-1: không tải được → chỉ không hiện nhóm Gift card
    getLogo().then((logo) => { if (logo) setCaiDatHoaDon((c) => ({ ...c, store_logo: logo })); }).catch(() => {});
    api.get('/settings').then((r) => { if (r.success && r.data) setCaiDatHoaDon((c) => ({ ...c, ...r.data })); }).catch(() => {});
  }, [napSanPham, napFlash]);
  const napKenh = useCallback(() => kenhApi.dsBat().then((r) => setDsKenh(r.data || [])).catch(() => {}), []);   // KENH-1a: không tải được → không hiện hàng chip, bán quầy như cũ
  useEffect(() => { napKenh(); }, [napKenh]);
  const napCombo = useCallback(() => chuongTrinhApi.dangChay().then((r) => { setDsCombo(r.combo || []); setDsCt(r.data || []); setMonKhongCt(r.mon_khong_vao_ct || []); }).catch(() => {}), []);   // COMBO-1b · CT-1c: không tải được → chỉ không hiện nhóm Combo / nút chương trình
  useEffect(() => { napCombo(); }, [napCombo]);
  const lamMoiNgam = useCallback(() => Promise.all([napSanPham(true), napFlash(), napKenh(), napCombo()]), [napSanPham, napFlash, napKenh, napCombo]);   // LAM-MOI-1: MỘT nhịp chung cho món + Flash (+ kênh)
  useLamMoiKhiQuayLai(lamMoiNgam);

  const datLaiCach = () => { setCachTra(CACH_TRA_MAC_DINH); setCachConLai('tien_mat'); setDungMe(false); };   // MỘT chỗ đặt lại: cách trả, phần còn lại, ví mẹ
  const ganVi = (moi) => setKhach((k) => (k && k.phone === moi.phone ? { ...k, balance: moi.balance, parent_balance: moi.parent_balance } : k));
  // KHACH-TQ-1 (D): cửa tìm không trả tiền ví cho nhân viên → đọc ví của MỘT khách vừa chọn. Chưa đọc xong thì chưa cho thu (coSo); hỏng thì bỏ khách, không bán với số dư đoán.
  const docVi = (c, luot) => customersV2Api.get(c.phone).then((moi) => { if (luotKhach.current === luot) ganVi({ ...moi, phone: c.phone }); }).catch((e) => {
    if (luotKhach.current !== luot) return;
    if (e.status === 404) { ganVi({ phone: c.phone, balance: 0, parent_balance: 0 }); return; }   // SĐT chưa có hồ sơ riêng = chưa có ví
    boKhach(); setLoi(`Chưa đọc được tài khoản của ${c.name || c.phone} — chọn lại khách`);
  });
  const chonKhach = async (c, hangQuan = dsHang) => {
    if (khach?.phone !== c.phone) setGio((g) => g.filter((m) => !m.the));   // đổi khách: hạng khách mới chưa tra → bán lại thẻ qua kiemTraThe
    const luot = ++luotKhach.current;                      // tra hạng / điểm về muộn của khách trước thì bỏ
    setKhach(c); setLoi(''); datLaiCach(); setHang(null); boVoucher();
    if (c.balance == null) docVi(c, luot);
    api.get(`/loyalty/vouchers/${encodeURIComponent(c.phone)}`)   // VOUCHER-2: voucher còn dùng được của khách (câu mo_ta máy chủ dựng)
      .then((r) => { if (luotKhach.current === luot && r.success) setViVoucher(r.data || []); })
      .catch(() => {});                                    // không tra được ví voucher: chỉ không hiện chip, vẫn bán được
    api.get(`/loyalty/points/${encodeURIComponent(c.phone)}`)
      .then((r) => { if (luotKhach.current === luot && r.success) setKhach((k) => (k && k.phone === c.phone ? { ...k, points: r.points } : k)); })
      .catch(() => {});                                    // không tra được điểm: dải khách chỉ không hiện điểm
    try {
      const r = await api.get(`/membership/status/${encodeURIComponent(c.phone)}`);
      if (luotKhach.current !== luot) return;
      if (r.success) {
        const dung = r.data.status === 'active' || r.data.status === 'expiring_soon';
        const t = dung ? hangQuan.find((x) => x.id === r.data.tier_id) : null;
        setHang({ ...r.data, usable: dung, discount_percent: t?.discount_percent || 0, special_discount_percent: t?.special_discount_percent || 0 });
      }
    } catch { /* không tra được hạng: lưới chỉ không gạch giá; máy chủ vẫn tự tính hạng khi hỏi giá */ }
  };
  // KHACH-TQ-1: tab Khách › "Bán hàng" / "Nạp tiền" → mở màn này với khách đó đã chọn. Dùng một lần như moManKhach; quầy chọn khách khác trước khi đọc xong thì thôi.
  const chonSan = viTri.state?.khach;
  useEffect(() => {
    if (!chonSan) return;
    const luot = luotKhach.current, nhomMo = viTri.state.nhom;
    diDen('/', { replace: true, state: null });
    Promise.all([customersV2Api.get(chonSan), api.get('/tiers').then((r) => r.data?.tiers || [], () => [])]).then(([c, hangQuan]) => {
      if (luotKhach.current !== luot) return;
      if (c.khoa) { setLoi(`${c.name || c.phone}: Tài khoản đang khoá — bán như khách lẻ`); return; }
      chonKhach(c, hangQuan);
      if (nhomMo) setNhom(nhomMo);
    }).catch((e) => { if (luotKhach.current === luot) setLoi('Chưa mở được khách vừa chọn: ' + e.message); });
  }, [chonSan]);   // eslint-disable-line react-hooks/exhaustive-deps -- một lần theo khách được gửi sang
  const boKhach = () => {
    luotKhach.current++; setKhach(null); setHang(null); datLaiCach(); boVoucher(); setCtBat(null);   // CT-1c: giấy tờ vừa xem là của khách này (đổi khách cũng đi qua đây); khách lẻ rồi mới chọn khách thì giữ
    setGio((g) => (layGoiNap(g) || layGift(g)?.khuyen_mai ? [] : g.filter((m) => !m.the)));   // NAP-1 / QUAY-UI-1 / QUA-TANG-1: gói nạp, thẻ, gift khuyến mãi cần khách — bỏ khách thì bỏ khỏi giỏ
  };

  // QUET-2: chọn lại CÙNG khách thì khoá giỏ không đổi → phải tự báo lại giỏ, không thì màn khách còn voucher cũ mà quầy đã xoá
  const boVoucher = () => { luotVc.current++; setViVoucher([]); setVcChon([]); setVcLoi({}); setLanBaoGio((n) => n + 1); };   // voucher gắn khách: đổi / bỏ khách, đơn mới → bỏ hết
  // VOUCHER-3 (1): số máy chủ (GET /settings trả N đang dùng) — quầy không giữ số riêng. Tải hỏng → 0 = chưa biết: quầy KHÔNG chặn (máy chủ vẫn là chốt N).
  const toiDaVoucher = Number(caiDatHoaDon.voucher_toi_da) || 0;
  // VOUCHER-3 (chủ quán 10.12): voucher máy chủ xét không dùng được cho giỏ (tinh-thu gần nhất) → mờ, không chọn được, lý do dưới chip.
  const xetVc = Object.fromEntries((mayChu?.vouchers_xet || []).map((x) => [x.ma, x]));
  const latTaiCho = (code) => {
    setVcLoi((l) => { const n = { ...l }; delete n[code]; return n; });
    setVcChon((c) => (c.includes(code) ? c.filter((x) => x !== code) : toiDaVoucher > 0 && c.length >= toiDaVoucher ? c : [...c, code]));
  };
  // QUET-2: có màn khách đã ghép → danh sách chọn là của MÁY CHỦ (khách chạm hay nhân viên chạm đều lật ở đó); quầy chép lại bản mới nhất.
  const coManKhach = (manKhach.q?.may?.length || 0) > 0;
  const lanVc = useRef(0);                                   // số lần đổi mới nhất quầy đã nhận — bản về muộn bỏ
  const luotVc = useRef(0);                                  // đổi khách / đơn mới → trả lời của lượt cũ bỏ
  const moiNhat = useRef({ gio, vcChon });
  moiNhat.current = { gio, vcChon };                         // nhanVc chạy trong nhịp hỏi (closure cũ) — đọc giỏ + voucher đang chọn MỚI NHẤT
  const baoGo = (go) => { const c = baoGoVoucher(go); if (c) setLoi(c); };
  const nhanVc = (luot, kq, ep = false) => {
    const n = nhanTraLoi({ luot, luotHienTai: luotVc.current, lanDaBiet: lanVc.current, kq, ep });
    if (!n) return;
    lanVc.current = Math.max(lanVc.current, n.lan); setVcChon(n.chon); setVcLoi(n.loi);
    if (moiNhat.current.gio.some(laCombo)) baoGo(goVoucherTuManKhach(moiNhat.current.vcChon, n, kq?.vi_combo));   // COMBO-1b: máy chủ bỏ voucher % khỏi giỏ có combo → nói rõ
  };
  const latVoucher = async (code) => {
    if (!vcChon.includes(code) && xetVc[code]?.dung_duoc === false) return;   // VOUCHER-3: chip mờ — bấm không chọn (máy chủ vẫn chặn khi gửi)
    if (!latQuaMayChu(coManKhach)) { latTaiCho(code); return; }
    const luot = luotVc.current;
    const r = await manKhach.latVoucher(code);
    const viec = xetLatVoucher(r);
    if (viec === 'nhan') nhanVc(luot, r.kq);
    else if (viec === 'bao_loi') setLoi(r.loi.message);
    else {                                                  // màn khách hỏng / máy chủ mất giỏ: chip chạy như VOUCHER-2
      latTaiCho(code);
      if (viec === 'tai_cho_bao_lai') setLanBaoGio((n) => n + 1);   // máy chủ không còn giỏ (khởi động lại) → báo lại giỏ, kèm voucher vừa lật
    }
  };
  // CT-1c: chương trình không cho voucher → không gửi voucher nào, kể cả khi nhịp hỏi màn khách vừa trả về danh sách cũ
  const vcGui = useMemo(() => (ct && !ct.cho_voucher ? [] : vcChon), [ct, vcChon]);
  const khoaGio = useMemo(() => khoaTinh(gio, khach, ma, giao, [], ct), [gio, khach, ma, giao, ct]);   // không gồm voucher: chạm chip không báo lại giỏ
  const [lanBaoGio, setLanBaoGio] = useState(0);            // thu hỏng / huỷ QR → báo lại giỏ = mở khoá màn khách
  useEffect(() => {
    if (!coManKhach) return undefined;
    const luot = luotVc.current;
    const h = setTimeout(async () => {
      const r = await manKhach.baoGio(thanBaoGio({ gio: kenhId ? [] : gio, khach, ma, giao: giaoThan, vouchers: donRieng ? [] : vcGui, qr, ct }));   // KENH-1a: đơn sàn không lên màn khách (giá kênh)
      if (r.kq) nhanVc(luot, r.kq);
    }, DO_TRE_TINH_MS);
    return () => clearTimeout(h);
  }, [khoaGio, !!qr, coManKhach, lanBaoGio, kenhId]);   // eslint-disable-line react-hooks/exhaustive-deps -- giỏ / khách / mã / giao nằm trong khoaGio
  const canHoiVc = coManKhach && !kenhId && !!thanBaoGio({ gio, khach, ma, qr }) && !qr && !layDonRieng(gio);   // gift / nạp: đơn riêng, không voucher (chat bàn 46 ghép QUA-TANG-1); MANKHACH-3: CÙNG vị từ với lệnh báo giỏ — mọi khách, bỏ đơn sàn
  useEffect(() => {
    if (!canHoiVc) return undefined;
    const h = setInterval(async () => {
      const luot = luotVc.current; const r = await manKhach.hoiVoucher();
      const viec = xetHoiNhip(r);
      if (viec === 'bao_lai') setLanBaoGio((n) => n + 1);   // máy chủ khởi động lại → báo lại giỏ (kèm voucher quầy đang giữ)
      else if (viec === 'nhan') nhanVc(luot, r.kq);
    }, NHIP_HOI_VC_MS);
    return () => clearInterval(h);
  }, [canHoiVc]);   // eslint-disable-line react-hooks/exhaustive-deps -- nhanVc chỉ dùng ref + setter

  // ── Giá do máy chủ tính ── chỉ hỏi lại khi khoá (khách + tổng số lượng từng món + mã + voucher) đổi; gõ ghi chú không đổi khoá.
  const khoa = useMemo(() => khoaTinh(gio, khach, ma, giao, vcGui, ct), [gio, khach, ma, giao, vcGui, ct]);
  const giaoThan = giao ? { ma_bao_phi: giao.ma_bao_phi, ten: giao.ten, sdt: giao.sdt, ghi_chu: giao.ghi_chu } : null;
  useEffect(() => {
    const luot = ++luotTinh.current;                       // câu trả về muộn của giỏ cũ bị bỏ
    if (!gio.length || kenhId) { setMayChu(null); setLoiTinh(''); return undefined; }   // KENH-1a: giỏ sàn không hỏi tinh-thu (giá quầy)
    const h = setTimeout(async () => {
      try {
        const r = await ordersApi.tinhThu(thanTinhThu(gio, khach, ma, giaoThan, vcGui, ct));
        if (luotTinh.current !== luot) return;
        const { goMa, go } = goVoucherTuTinhThu(r, ma, vcChon);   // COMBO-1b (4c): thêm combo vào giỏ đang có mã % → tự gỡ, báo gỡ mã nào, vì sao
        baoGo(go);
        if (goMa) { setMa(''); setMaGo(''); }                // khoá đổi → tự hỏi lại giá không còn mã
        if (r.voucher_loi?.length) {   // VOUCHER-2: voucher máy chủ báo không dùng được → bỏ chọn + viền đỏ; khoá đổi → hỏi lại với phần còn lại
          const b = boVoucherLoi(vcChon, r.voucher_loi);
          setVcLoi((l) => ({ ...l, ...b.loi }));
          if (b.chon.length < vcChon.length) { setVcChon(b.chon); return; }
        }
        if (goMa) return;
        setMayChu({ ...r, khoa }); setLoiTinh('');
      } catch (e) {
        if (luotTinh.current === luot) { setMayChu(null); setLoiTinh(loiTinhGia(e)); }   // KET-NOI-1 E2: mất kết nối → câu ngắn, không chữ kỹ thuật
      }
    }, DO_TRE_TINH_MS);
    return () => clearTimeout(h);
  }, [khoa, lanTinhLai, kenhId]);   // eslint-disable-line react-hooks/exhaustive-deps -- gio / khach / ma / mã báo phí / voucher đã nằm trong `khoa`

  const coSo = coSoMayChu(mayChu, khoa) && !(khach && khach.balance == null);   // KHACH-TQ-1: đang đọc ví khách → đợi có số dư
  const choPhiGiao = cheDoGiao && !giao && !layDonRieng(gio);                   // GIAO-1: đơn giao chưa gắn phí → khối thu tiền ẩn, không thu
  const tinh = useMemo(() => tinhGio(gio, { flash, hang }), [gio, flash, hang]);   // chỉ để hiện giá dòng khi chưa có số máy chủ
  const tong = coSo ? Math.round(mayChu.total) : tinh.tong;
  const laNap = !!layGoiNap(gio);                          // NAP-1: giỏ là gói nạp → không trừ tài khoản, không mã
  const laThe = !!layThe(gio);                             // KH-NAP-1: giỏ có thẻ hạng → không trừ tài khoản (mã / giao vẫn như cũ)
  const laGift = !!layGift(gio);                           // QUA-TANG-1: giỏ là gift card → như giỏ nạp (đơn riêng, không mã / voucher / giao / trừ tài khoản)
  const donRieng = laNap || laGift;
  const chiTienThat = laNap || laThe || laGift;
  const dungTK = cachTra === 'tai_khoan';                  // chỉ khi nhân viên bấm "Trừ tài khoản"
  const { soDuDung, soDuMeDung, phaiTra } = chiaTra({ tong: coSo ? tong : 0, khach, dungTK: dungTK && !chiTienThat, dungMe: dungMe && dungTK && !chiTienThat });
  const tmQuay = tienMatQuay(phaiTra, { vaoVi: !!khach?.phone, khongTron: donRieng });   // LAM-TRON-1: tiền mặt thu thật — chỉ để hiện / so, máy chủ tự tính lại
  // MANKHACH-2b (Q1): bước thu lên màn khách khi nhân viên CHẠM nút thu; đổi giỏ / khách (khoá khác) → bỏ, màn về giỏ. Số do máy chủ tính.
  const khoaThu = `${tong}-${khoa}`;
  if (buocThu.khoa !== khoaThu) setBuocThu(buocThuTheoKhoa(buocThu, khoaThu));   // đổi khoá → bỏ bước NGAY lúc vẽ (React vẽ lại trước khi hiện), khoá quay về cũ vẫn là lần mới
  const buocGui = coManKhach && gio.length > 0 && !kenhId && !qr && !choPhiGiao && coSo && buocThu.khoa === khoaThu ? buocConDung(buocThu.buoc, { truTK: soDuDung + soDuMeDung > 0 }) : null;
  useEffect(() => {
    if (!buocGui) {
      if (daBaoThu.current) { daBaoThu.current = false; manKhach.baoThu(null, null); }
      return undefined;
    }
    const gui = () => manKhach.baoThu(thanTinhThu(gio, khach, ma, giaoThan, donRieng ? [] : vcGui, ct), buocGui);
    daBaoThu.current = true; gui();
    const h = setInterval(gui, NHIP_BAO_THU_MS);   // giữ sống: máy chủ bỏ bước thu sau SONG_GIAY không nghe quầy
    return () => clearInterval(h);
  }, [JSON.stringify(buocGui), khoaThu]);   // eslint-disable-line react-hooks/exhaustive-deps -- giỏ / khách / mã / voucher nằm trong khoaThu
  const soLy = gio.reduce((s, m) => s + soMonCua(m), 0);
  const dongMayChu = coSo && mayChu.items?.length === (ct ? soDongCt(gio, ct) : soDongMayChu(gio));   // số từng dòng máy chủ đã về đúng giỏ (thẻ nằm cuối bên máy chủ; topping ngay sau món)

  const giaMotLy = (s) => {   // sản phẩm (price) hoặc topping trong ly (unit_price) — chỉ để hiện. GIAM-DOT-1: luật B (đợt + hạng)
    const dacBiet = !!s.is_special_group;
    return giaLuatB(s.price ?? s.unit_price, phanTramHang(hang, dacBiet), s.dot);
  };

  // ── Giỏ ──
  const batDauDonMoi = () => {
    luotKhach.current++;                                   // KHACH-TQ-1: câu trả về muộn của khách đơn trước không rơi vào đơn mới
    setXong(null); setDaIn(false); setGio([]); setKhach(null); setHang(null); datLaiCach(); setMa(''); setMaGo(''); boVoucher(); setCtBat(null);
    setTrang('mon'); setLoi(''); setCheDoGiao(false); setGiao(null);
  };
  // KENH-1a: đổi kênh = bắt đầu đơn mới (MỘT chỗ đặt lại: giỏ, khách, mã, voucher, giao) rồi đặt kênh. Kênh vừa bị tắt → về Tại quầy.
  // Màn kết thúc chưa In → chip kênh không làm gì (cùng chốt với mọi lối chạm khác — lệnh in không bao giờ mất, luật thiết kế 5).
  const doiKenh = (id) => {
    if (xong && !daIn) return;
    batDauDonMoi(); setKenhId(id);
    roiNhomRieng();
  };
  const roiNhomRieng = () => { if ([NHOM_NAP, NHOM_GIFT, NHOM_THE, NHOM_COMBO].includes(nhom)) setNhom('all'); };
  // CT-1c: bật chương trình — không cho mã / voucher thì gỡ luôn; các tab đơn riêng (combo, nạp, gift, thẻ) ẩn khi đang bật.
  const lyDoCt = lyDoMoCt({ coKenh: !!kenh, coGiao: cheDoGiao, gio });
  const batCt = (c) => {
    if (xong) { if (!daIn) return; batDauDonMoi(); }
    setLoi(''); setCtBat(c); roiNhomRieng();
    if (!c.cho_voucher) { setMa(''); setMaGo(''); }
    const duoc = voucherCuaCt(viVoucher, c).map((v) => v.code);
    setVcChon((ds) => ds.filter((x) => duoc.includes(x)));
  };
  const conThieuMien = ct ? thieuMien(gio, ct) : 0;
  const duocMienId = (id) => duocMien(sp.find((p) => p.id === id), ct, monKhongCt);
  const khongMien = (id) => conThieuMien > 0 && !duocMienId(id);   // chưa đủ món miễn → chỉ bấm được món hợp lệ
  useEffect(() => { if (kenhId && !kenh) { setKenhId(null); setGio([]); } }, [kenhId, kenh]);
  const bang = kenh?.bang_gia || null;
  const comboHien = kenh ? bang.combo || [] : dsCombo;       // COMBO-1d: đang bán trên sàn → combo chủ quán bật ở sàn đó, giá sàn
  const giaKenhHien = (s) => (s === khung?.sp ? giaMonKenh(bang, s.id, s.co_chon) : giaTpKenh(bang, s.product_id ?? s.id)) ?? 0;
  const xongKenh = async (o) => {   // đơn sàn đã ghi → màn kết thúc mở in ngay (bấm In ở màn xem trước = in)
    let dong = { id: o.id, code: o.code, invoice_number: o.so_bill, total: 0, payment_method: 'san' };
    try { dong = await ordersApi.get(o.id); } catch { /* hoá đơn tải lại bằng id */ }
    setXong({ order: { ...dong, customer_name: dong.customer_name || kenh?.ten || '' }, successInfo: { paymentMethod: 'san', cashReceived: 0, change: 0, balanceUsed: 0 }, tuIn: true });
    setDaIn(false); setGio([]); setKenhId(null); napSanPham(true);
  };

  const chamMon = (goc, c) => {   // CO-LY-1: c = cỡ khách chọn (nút cỡ); chạm thân thẻ món nhiều cỡ = cỡ đầu (cỡ gốc — máy chủ xếp đầu)
    const s = monTheoCo(goc, c || (Array.isArray(goc.co) ? goc.co[0] : null));
    if (xong) { if (!daIn) return; batDauDonMoi(); }        // chạm món sau khi đã In = đơn mới
    setLoi('');
    if (layDonRieng(gio)) { setLoi(`Giỏ đang là ${laGift ? 'gift card' : 'gói nạp'} — thu xong hoặc xoá giỏ rồi mới thêm món`); return; }
    if (kenh && giaMonKenh(bang, s.id, s.co_chon) == null) { setLoi(`Món chưa có giá ${kenh.ten}`); return; }
    if (khongMien(s.id)) return;
    const e = kiemTraThem(s, tpCanTrongGio(gio, s.id), 1);   // TOPPING-1: topping bán riêng tính cả phần đã nằm trong các ly
    if (e) { setLoi(e); return; }
    if (coTuyChon(s)) setKhung({ sp: s }); else themVaoGio(s, { note: '', quantity: 1, topping: [] });   // không tuỳ chọn → chạm là vào giỏ
  };
  // GIAM-DOT-1: mang đợt · CO-LY-1: mang `co`. Cùng món + topping + ghi chú → gộp số ly; khác → dòng riêng (CT-1c: không gộp vào món miễn)
  const themVaoGio = (s, { note, quantity, topping }) => setGio((g) => gopVaoGio(g, dongGioMoi(s, maDong.current++, { note, quantity, topping }), ct));
  const luuKhung = ({ note, quantity, topping }) => {
    const { sp: s, dong } = khung;
    const e = kiemTraThem(s, tpCanTrongGio(gio, s.id, dong?.key), quantity);
    if (e) { setLoi(e); return; }
    setKhung(null);
    if (dong) { setGio((g) => g.map((m) => (m.key === dong.key ? { ...m, note, quantity, topping } : m))); return; }
    themVaoGio(s, { note, quantity, topping });
  };
  // COMBO-1b: chạm combo → khung chọn; "Thêm vào giỏ" → MỘT dòng (cùng combo cùng lựa chọn thì cộng số lượng). Giỏ là gói nạp / gift → đơn riêng như món thường.
  const chamCombo = (c) => {
    if (xong) { if (!daIn) return; batDauDonMoi(); }
    if (layDonRieng(gio)) { setLoi(`Giỏ đang là ${laGift ? 'gift card' : 'gói nạp'} — thu xong hoặc xoá giỏ rồi mới thêm combo`); return; }
    setLoi(''); setKhungCb({ combo: c });
  };
  const luuCombo = (moi) => { setGio((g) => datCombo(g, { ...moi, key: maDong.current++ }, khungCb.dong?.key)); setKhungCb(null); };
  const chamNap = (g) => {
    if (xong) { if (!daIn) return; batDauDonMoi(); return; }  // đơn mới chưa có khách — chọn khách rồi chạm gói
    const e = kiemTraNap(gio, khach);
    if (e) { setLoi(e); return; }
    setLoi('');
    setGio([{ key: maDong.current++, goi_nap_id: g.id, product_id: ID_NAP_TU - g.id, product_name: g.ten, unit_price: g.khach_tra, quantity: 1, note: '' }]);
  };
  const chamGiftQuay = (mg) => {                            // QUA-TANG-1: một cổng chamGift (tinh.js); giá do máy chủ tra (gift_card)
    if (xong) { if (!daIn) return; batDauDonMoi(); }
    const r = chamGift(gio, khach, mg, maDong.current++);
    setLoi(r.loi || '');
    if (r.gio) setGio(r.gio);
  };
  const chamThe = (tier, goi) => {                          // QUAY-UI-1: một cổng kiemTraThe; giá do máy chủ tra (membership_buy)
    if (xong) { if (!daIn) return; batDauDonMoi(); return; }
    const e = kiemTraThe(gio, khach, hang, tier);
    if (e) { setLoi(e); return; }
    setLoi('');
    setGio((g) => [...g, dongThe(tier, goi)]);
  };
  const moLaiDong = (d) => {
    if (d.the) { setGio((g) => g.filter((m) => m.key !== d.key)); return; }   // chạm dòng thẻ = bỏ thẻ
    if (laCombo(d)) { setKhungCb({ combo: comboHien.find((c) => c.id === d.combo_id) || d.combo, dong: d }); return; }
    const s = sp.find((x) => x.id === d.product_id);
    if (s) setKhung({ sp: s.la_topping ? { ...s, price: s.gia_ban_rieng } : monTheoCo(s, d.co && (s.co || []).find((c) => c.ma === d.co)), dong: d });   // CO-LY-1: sửa dòng giữ cỡ
  };

  // ── Thu tiền: MỘT đường phiên cho mọi cách ──
  const nhaPhien = (p) => thanhToanApi.huyPhien(p.id).catch(() => {});   // đã chốt / đã huỷ: không sao, phần giữ không còn

  /** Đơn đã ghi (id) → màn kết thúc. Lấy dòng đơn đã lưu; không lấy được thì vẫn sang màn kết thúc (hoá đơn tải lại bằng id). */
  const hoanTat = async (id, anh, cach, khachDua) => {
    if (!id) { setQr(null); setLoi('Tiền đã nhận nhưng chưa thấy mã đơn — mở mục Đơn hàng để kiểm tra, đừng thu lại'); return; }
    let dong = { id, total: anh.tong, payment_method: CACH_DON[cach], cash_received: khachDua, change_amount: cach === 'tien_mat' ? Math.max(0, khachDua - anh.tm) : 0 };   // dự phòng cùng công thức máy chủ: trả lại = khách đưa − (còn lại + làm tròn)
    if (anh.giuTienThoi) dong.change_amount = 0;   // TIEN-THUA-2: bấm "không đủ tiền trả lại" → két không trả ra đồng nào (máy chủ cùng luật)
    try { dong = await ordersApi.get(id); } catch { /* giữ số tính từ phiên: đơn đã ghi, màn kết thúc vẫn đúng tiền trả lại */ }
    const kh = anh.khach;
    const cachDon = dong.payment_method || CACH_DON[cach];
    setXong({
      order: {
        ...dong, id,
        customer_name: kh?.name || 'Khách lẻ', customer_phone: kh?.phone || null, customer_address: kh?.address || '',
        customer_balance: kh?.balance || 0, customer_type: kh?.customer_type || '', customer_note: kh?.discount_note || '',
      },
      successInfo: { cashReceived: dong.cash_received ?? khachDua ?? 0, change: cachDon === 'cash' ? (dong.change_amount || 0) : 0,
        balanceUsed: anh.soDuDung + anh.soDuMeDung, balanceAfter: soDuSauDon({ kh, soDuDung: anh.soDuDung, soDuMeDung: anh.soDuMeDung, dong }),   // LAM-TRON-1: + tiền lẻ vào ví
        paymentMethod: cachDon },
      gift: !!anh.gift,   // QUA-TANG-1: màn kết thúc hiện mã + nút in phiếu gift card
    });
    setDaIn(false); setGio([]); setQr(null); setHoiPin(null); setMa(''); setMaGo(''); boVoucher(); setCtBat(null); setCheDoGiao(false); setGiao(null); napSanPham(true);
  };
  hoanTatRef.current = hoanTat;

  /** Nạp lại số dư khách / mẹ từ máy chủ (số dư lúc chọn khách có thể đã cũ). */
  const lamMoiSoDu = async () => {
    if (!khach) return;
    try {
      ganVi(await customersV2Api.get(khach.phone));   // KHACH-TQ-1: cửa tìm không trả tiền ví cho nhân viên
    } catch { /* không nạp được: lần thu sau báo lệch tiếp, không sai tiền */ }
  };

  const chayPhien = async ({ cach, khachDua = 0, pin, pinMe, giuTienThoi = false }) => {
    if (dangGuiRef.current || !coSo) return;
    if (choPhiGiao) return;
    dangGuiRef.current = true; setDangGui(true); setLoi('');
    const anh = { khach, soDuDung, soDuMeDung, tong, phaiTra, tm: tmQuay, gift: laGift, giuTienThoi: giuTienThoi === true };   // TIEN-THUA-2: cờ đi theo ảnh của lần thu
    let phien = null;
    try {
      if (canChotVoucher(coManKhach, donRieng)) {   // QUET-2 (chủ quán câu 2): danh sách quầy định gửi phải khớp máy chủ; khớp → màn khách khoá tới khi báo lại giỏ
        const luotThu = luotVc.current;
        const d = xetChotVoucher(await manKhach.chotVoucher(vcGui));
        if (d) {
          nhanVc(luotThu, { chon: d.chon, ly_do: d.loi, lan: d.lan }, true);   // máy chủ thắng — nhưng vẫn qua cổng lượt khách
          setHoiPin(null); setLoi(d.bao);
          return;
        }
      }
      const than = thanPhien({ gio, khach, ma, cach: cach === 'chuyen_khoan' ? 'payos' : cach, dungTK: soDuDung > 0, dungMe: soDuMeDung > 0, pin, pinMe, giao: giaoThan, vouchers: donRieng ? [] : vcGui, ct,
        maGui: maGuiMoi() });   // KET-NOI-1 B1: MỘT mã cho lần bấm này — api.js gửi lại cùng mã khi rớt mạng
      phien = (await thanhToanApi.taoPhien(than)).phien;
      if (phien.tong !== tong || phien.con_lai !== phaiTra || (cach === 'tien_mat' && phien.con_lai + (phien.lam_tron || 0) !== tmQuay)) {   // giá / số dư đổi giữa lúc hỏi giá và lúc giữ tiền (Flash, quầy khác): không thu theo số cũ
        const p = phien; phien = null;
        await nhaPhien(p);
        setHoiPin(null); setLanTinhLai((n) => n + 1);
        await lamMoiSoDu();                                 // số dư đổi (quầy khác đang giữ ví) → nạp lại, không thì bấm lại vẫn lệch
        setLoi('Giá hoặc số dư vừa thay đổi — kiểm tra lại giỏ rồi thu lại');
        return;
      }
      setHoiPin(null);
      if (cach === 'chuyen_khoan') { anhQr.current = anh; setQr(phien); phien = null; return; }
      if (coManKhach) baoManKhach(phien.id);   // MANKHACH-2b: phiên tiền mặt / tài khoản — màn khách hiện "Cảm ơn" (khách đưa, trả lại) ngay khi chốt; không chờ
      // TIEN-THUA-2: cờ "không đủ tiền trả lại" chỉ đi trong lệnh chốt (máy chủ bỏ cờ nằm trong thân phiên) — số tiền máy chủ tự tính
      const c = await thanhToanApi.chotPhien(phien.id, cach === 'tien_mat' ? { cash_received: khachDua, ...(giuTienThoi ? { giu_tien_thoi: true } : {}) } : {});
      phien = null;
      await hoanTat(c.order?.id, anh, cach, khachDua);
    } catch (e) {
      // KET-NOI-1: api.js đã gửi lại hết lượt. Phiên đã tạo mà chốt hỏng → hỏi máy chủ đã ghi chưa rồi mới nhả (huỷ bị từ chối → hỏi lại);
      // không biết → KHÔNG nhả, báo B5. Một hàm quyết định: xuLyThuHong (tinh.js).
      const p = phien; phien = null;
      const { viec, phien: daGhi } = await xuLyThuHong({ loi: e, phienId: p?.id, hoi: async (id) => (await thanhToanApi.hoiPhien(id)).phien,
        huy: (id) => thanhToanApi.huyPhien(id) });
      if (viec === 'xong') await hoanTat(daGhi.order?.id, anh, cach, khachDua);
      else if (viec === 'bao_chua_biet') { setHoiPin(null); setLoi(CAU_CHUA_BIET_DON); }
      else if (p) setLoi(e.message || 'Không thu được tiền');   // đã nhả phiên
      else {
        const viecPin = xuLyLoiPin(e.code);
        // TIEN-THUA-2: dựng lại hỏi PIN phải giữ cờ "không đủ tiền trả lại" — mất cờ thì lần nhập lại chốt thành thu thường (khách mất X)
        if (viecPin === 'nhap_lai') setHoiPin((h) => hoiPinMoi(h, { cach, khachDua, giuTienThoi, i: 0, da: {}, kieu: 'nhap', loi: 'PIN không đúng — nhập lại', sai: true }));
        else if (viecPin === 'dat_pin') setHoiPin((h) => hoiPinMoi(h, { cach, khachDua, giuTienThoi, i: 0, da: {}, kieu: 'dat', loi: '' }));
        else { setHoiPin(null); setLoi(e.message || 'Không thu được tiền'); }   // gồm khoá 15 phút: quay về giỏ
      }
    } finally {
      dangGuiRef.current = false; setDangGui(false); setLanBaoGio((n) => n + 1);   // QUET-2: báo lại giỏ → mở khoá màn khách (thu hỏng / QR đã báo phiên)
    }
  };

  const thu = ({ cach, khachDua = 0, giuTienThoi = false }) => {
    if (dangGuiRef.current || !gio.length || !coSo || choPhiGiao) return;
    if (soDuDung + soDuMeDung > 0) { setHoiPin((h) => hoiPinMoi(h, { cach, khachDua, giuTienThoi, i: 0, da: {}, kieu: 'nhap', loi: '' })); return; }   // trừ tài khoản → khách nhập PIN
    chayPhien({ cach, khachDua, giuTienThoi });
  };
  const buocPin = [soDuDung > 0 && 'khach', soDuMeDung > 0 && 'me'].filter(Boolean);
  const nhapPin = (pin) => {
    const da = { ...hoiPin.da, [buocPin[hoiPin.i]]: pin };
    if (hoiPin.i + 1 < buocPin.length) { setHoiPin(hoiPinMoi(hoiPin, { ...hoiPin, i: hoiPin.i + 1, da, loi: '', sai: false })); return; }
    chayPhien({ cach: hoiPin.cach, khachDua: hoiPin.khachDua, giuTienThoi: hoiPin.giuTienThoi === true, pin: da.khach, pinMe: da.me });
  };
  const datPinQuay = async (pin, lai) => {
    setDangGui(true);
    const ds = [soDuDung > 0 && khach.phone, soDuMeDung > 0 && khach.parent_phone].filter(Boolean);   // máy chủ không nói ví nào thiếu PIN → thử lần lượt, ví đã có PIN trả PIN_DA_CO
    let thongBao = 'Không đặt được PIN — hỏi chủ quán';
    for (const sdt of ds) {
      try { await thanhToanApi.datPin(sdt, pin, lai); thongBao = ''; break; } catch (e) { if (e.code !== 'PIN_DA_CO') { thongBao = e.message; break; } }
    }
    setHoiPin((h) => hoiPinMoi(h, { ...h, i: 0, da: {}, kieu: thongBao ? 'dat' : 'nhap', loi: thongBao || 'Đã đặt PIN — nhập lại PIN để xác nhận', sai: false, tay: true }));   // Q2: khách đang ở máy quầy
    setDangGui(false);
  };
  const boTruTaiKhoan = () => { setHoiPin(null); datLaiCach(); };
  const doiCachTra = (c) => { setCachTra(c); if (c !== 'tai_khoan') setDungMe(false); };

  const xongQr = useCallback((id) => hoanTatRef.current(id, anhQr.current, 'chuyen_khoan', 0), []);
  const nhaQr = useCallback((thongBao) => { setQr(null); setLoi(thongBao); setLanTinhLai((n) => n + 1); }, []);   // QUET-2: qr về null → effect báo giỏ tự chạy (phụ thuộc !!qr)

  // NHOM-MON-1: tab theo thứ tự + tên nhóm của máy chủ (nhom_ten / nhom_thu_tu); nhóm tắt "hiện ở quầy" → không tab, không món. nhomTheoMa dùng sp ĐỦ (dòng giỏ cũ).
  // TOPPING-1: topping không nằm ở lưới món — chọn trong khung, hoặc tab "Topping" nếu bán riêng.
  const spQuay = useMemo(() => sp.filter((p) => p.nhom_hien_quay !== 0), [sp]);
  const spBan = useMemo(() => spQuay.filter((p) => !p.la_topping), [spQuay]);
  const dsRieng = spQuay.filter((p) => p.la_topping && p.gia_ban_rieng > 0);
  const tenNhom = useMemo(() => Object.fromEntries(spBan.map((p) => [p.category, p.nhom_ten || p.category])), [spBan]);
  const dsNhom = useMemo(() => [...new Set(spBan.map((p) => p.category).filter(Boolean))]
    .sort((a, b) => (spBan.find((p) => p.category === a).nhom_thu_tu ?? 9999) - (spBan.find((p) => p.category === b).nhom_thu_tu ?? 9999)), [spBan]);
  const banKenh = (p) => !kenh || !bang.ngung?.includes(p.id);   // COMBO-1d: món bỏ tick ở sàn này không hiện
  const dsMon = (nhom === NHOM_TOPPING ? dsRieng.map((p) => ({ ...p, price: p.gia_ban_rieng })) : nhom === 'all' ? spBan : spBan.filter((p) => p.category === nhom)).filter(banKenh);
  const nhomTheoId = useMemo(() => new Map(sp.map((p) => [p.id, p.category])), [sp]);   // GIAO-DIEN-4: dòng giỏ vẽ ly đúng màu nhóm
  const anhTheoId = useMemo(() => new Map(sp.map((p) => [p.id, p.anh])), [sp]);   // ANH-MON-1: dòng giỏ tìm ảnh theo món
  const nhomTheoMa = useMemo(() => Object.fromEntries(sp.filter((p) => p.code && p.category).map((p) => [p.code, p.category])), [sp]);
  const haiTrang = bo === 'hai-trang';
  const hienMon = !haiTrang || trang === 'mon';
  const hienGio = !haiTrang || trang === 'gio';

  const cotMon = (
    <div className="bh-cot-mon">
      <DaiBanKhongKiem />
      <HangKenh ds={dsKenh} chon={kenhId} coGio={gio.length > 0} onDoi={doiKenh} />
      {!kenh && <ThanhKhach khach={khach} hang={hang} onChon={chonKhach} onBo={boKhach} />}
      {/* BH-GON-1: nhóm món + nút chương trình (Học sinh giỏi, Sinh nhật…) + Nạp / Gift / Thẻ cùng MỘT hàng; điện thoại kéo ngang */}
      <NutChuongTrinh ds={dsCt} dang={ct} lyDo={lyDoCt} onBat={batCt} onBo={() => setCtBat(null)} nhom={nhom} sau={<>
        {!kenh && !ct && dsGoiNap.length > 0 && <NutTab chon={nhom === NHOM_NAP} anh={anhO.nap} onClick={() => setNhom(NHOM_NAP)}>Nạp tiền</NutTab>}
        {!kenh && !ct && dsGift.length > 0 && <button className={`bh-tab${nhom === NHOM_GIFT ? ' bh-chon' : ''}`} onClick={() => setNhom(NHOM_GIFT)}>Gift card</button>}
        {!kenh && !ct && (dsGoiThe(dsHang).length > 0 || hangChiCap(dsHang).length > 0) && <NutTab chon={nhom === NHOM_THE} anh={anhO.the} onClick={() => setNhom(NHOM_THE)}>Thẻ thành viên</NutTab>}
      </>}>
        {['all', ...dsNhom].map((n) => (
          <button key={n} className={`bh-tab bh-tab-co-ic${nhom === n ? ' bh-chon' : ''}`} onClick={() => setNhom(n)}><i className="bh-tab-ic">{n === 'all' ? <AnhTab anh={anhO.tat_ca}><LayoutGrid size={16} /></AnhTab> : <AnhTab anh={anhNhom[n]}><HinhLy nhom={n} kich={18} /></AnhTab>}</i>{n === 'all' ? 'Tất cả' : tenNhom[n] || n}</button>
        ))}
        {/* ANH-APP-1 (A1): tab Topping không phải tab nhóm (mã NHOM_TOPPING riêng) → vẽ ảnh nhóm theo mã nhóm THẬT của topping bán riêng */}
        {dsRieng.length > 0 && <NutTab chon={nhom === NHOM_TOPPING} anh={anhNhom[dsRieng[0].category]} onClick={() => setNhom(NHOM_TOPPING)}>Topping</NutTab>}
        {!ct && comboHien.length > 0 && <button className={`bh-tab bh-tab-co-ic${nhom === NHOM_COMBO ? ' bh-chon' : ''}`} onClick={() => setNhom(NHOM_COMBO)}><i className="bh-tab-ic"><UtensilsCrossed size={16} /></i>Combo</button>}
      </NutChuongTrinh>
      <div className={`bh-luoi${xong && !daIn ? ' bh-khoa' : ''}`}>
        {nhom === NHOM_NAP && dsGoiNap.map((g) => (
          <div key={`nap-${g.id}`} className="bh-mon-bao">
            <button className="bh-mon" onClick={() => chamNap(g)}>
              <span className="bh-hinh" style={{ background: mauNhom().nen }}><AnhMon anh={g.anh} kich={96} bieuTuong={<BieuTuongThe loai="nap" co={44} />} /></span>
              <span className="bh-chu-mon">
                <span className="bh-mon-ten">{g.ten}</span>
                <span><span className="bh-gia">{vnd(g.khach_tra)}</span></span>
                <span className="bh-mon-ton">Vào tài khoản {vnd(g.vao_tk)}</span>
              </span>
            </button>
          </div>
        ))}
        {nhom === NHOM_GIFT && dsGift.map((g) => (
          <div key={`gift-${g.id}`} className="bh-mon-bao">
            <button className="bh-mon" onClick={() => chamGiftQuay(g)}>
              <span className="bh-hinh" style={{ background: mauNhom().nen }}><AnhMon anh={g.anh} kich={96} bieuTuong={<BieuTuongThe loai="gift" co={44} />} /></span>
              <span className="bh-chu-mon">
                <span className="bh-mon-ten"><Gift size={14} /> {g.ten}{g.vao_tk > g.khach_tra && <span className="bh-nhan-km">KM</span>}</span>
                <span>Trả <span className="bh-gia">{vnd(g.khach_tra)}</span></span>
                <span className="bh-mon-ton">Nhận {vnd(g.vao_tk)}</span>
              </span>
            </button>
          </div>
        ))}
        {nhom === NHOM_THE && dsGoiThe(dsHang).map(({ tier, so_thang, gia }) => {
          const caoHon = !!hang?.usable && Number(hang.thu_bac) > Number(tier.sort_order);
          return (
            <div key={`the-${tier.id}-${so_thang}`} className="bh-mon-bao">
              <button className="bh-mon" disabled={caoHon} onClick={() => chamThe(tier, { so_thang, gia })}>
                <span className="bh-hinh" style={{ background: mauNhom().nen }}><AnhMon anh={tier.anh} kich={96} bieuTuong={<BieuTuongThe loai="hang" co={44} />} /></span>
                <span className="bh-chu-mon">
                  <span className="bh-mon-ten">{tier.name} · {so_thang} tháng</span>
                  <span><span className="bh-gia">{vnd(gia)}</span></span>
                  {caoHon && <span className="bh-mon-ton">Khách có hạng cao hơn</span>}
                </span>
              </button>
            </div>
          );
        })}
        {nhom === NHOM_THE && hangChiCap(dsHang).map((t) => (
          <div key={`cap-${t.id}`} className="bh-mon-bao">
            <button className="bh-mon" disabled><span className="bh-hinh" style={{ background: mauNhom().nen }}><AnhMon anh={t.anh} kich={96} bieuTuong={<BieuTuongThe loai="hang" co={44} />} /></span><span className="bh-chu-mon"><span className="bh-mon-ten">{t.name}</span><span className="bh-mon-ton">Chủ quán cấp</span></span></button>
          </div>
        ))}
        {nhom === NHOM_COMBO && comboHien.map((c) => (
          <div key={`cb-${c.id}`} className="bh-mon-bao">
            <button className="bh-mon" disabled={c.het_hang} onClick={() => chamCombo(c)}>
              <span className="bh-hinh" style={{ background: mauNhom().nen }}><AnhMon anh={c.anh} kich={96} bieuTuong={<UtensilsCrossed size={44} color="#b45309" strokeWidth={1.6} aria-hidden="true" />} />
                {c.het_hang && <span className="bh-nhan-ton">Hết hàng</span>}</span>
              <span className="bh-chu-mon">
                <span className="bh-mon-ten">{c.ten}</span>
                <span className="bh-mon-ton">{c.o.map((o) => o.mac_dinh.ten).join(' + ')}</span>
                <span>{c.gia_le > c.gia && <span className="bh-gia-goc">{vnd(c.gia_le)}</span>}<span className="bh-gia" style={kenh ? { color: kenh.mau } : undefined}>{vnd(c.gia)}</span>{kenh && <span className="bh-mon-ton"> quầy {nghin(c.gia_quay)}</span>}</span>
              </span>
            </button>
          </div>
        ))}
        {nhom === NHOM_COMBO && !comboHien.length && <div className="bh-trong">Hôm nay không có combo nào đang chạy</div>}
        {nhom !== NHOM_NAP && nhom !== NHOM_GIFT && nhom !== NHOM_THE && nhom !== NHOM_COMBO && dsMon.map((s) => {
          const gk = kenh ? giaMonKenh(bang, s.id) : null;   // KENH-1a: giá kênh (chỉ hiện; máy chủ tính lại) — món không có giá kênh: chạm báo lỗi (chamMon)
          const g = kenh ? gk ?? 0 : coGia(s) ? giaMotLy(s) : 0;
          const het = !s.khong_quan_kho && s.stock_quantity === 0;
          const chuaCT = !!s.chua_cong_thuc || khongMien(s.id);   // KHO-3a B3: món chưa có công thức — mờ, không thêm vào giỏ · CT-1c: chưa đủ món miễn
          return (
            <div key={s.id} className={`bh-mon-bao${s.co ? ' bh-co-bao' : ''}`}>
              <button className="bh-mon" disabled={het || chuaCT || !coGia(s)} onClick={() => chamMon(s)}>
                <span className="bh-hinh" style={{ background: mauNhom(s.category).nen }}>
                  <AnhMon anh={s.anh} nhom={s.category} kich={96} />
                  {nhanTon(s) && <span className="bh-nhan-ton">{nhanTon(s)}</span>}
                  {nhanDot(s) && <span className="bh-nhan-dot" title={`Đợt ${s.dot.ten}`}>{nhanDot(s)}</span>}
                </span>
                <span className="bh-chu-mon">
                  {s.code && <span className="bh-mon-ma">{s.code}</span>}
                  <span className="bh-mon-ten">{s.name}<ChipNhan ds={s.nhan_hien} /></span>
                  {coGia(s) && s.co ? null : coGia(s)
                    ? kenh ? gk == null ? <span className="bh-mon-ton">Chưa có giá {kenh.ten}</span>
                      : <span><span className="bh-gia" style={{ color: kenh.mau }}>{vnd(g)}</span> <span className="bh-mon-ton">quầy {nghin(s.price)}</span></span>
                      : <span>{g < s.price && <span className="bh-gia-goc">{vnd(s.price)}</span>}<span className="bh-gia">{vnd(g)}</span></span>
                    : <span className="bh-mon-ton">Chưa có giá</span>}
                  {s.chua_cong_thuc && <span className="bh-mon-ton">Chưa có công thức</span>}
                </span>
              </button>
              <NutThongTin mon={s} kieu={{ top: 6, right: 6 }} />
              {coGia(s) && s.co && (   // CO-LY-1: món nhiều cỡ — một chạm theo cỡ ("M 35k · L 45k"); giá theo hạng thẻ + đợt (luật B, GIAM-DOT-1) chỉ để hiện
                <div className="bh-hang-co">
                  {s.co.map((c) => (
                    <button key={c.ma} className="bh-nut-co" disabled={het || chuaCT} onClick={() => chamMon(s, c)}>
                      {c.ten_ngan} {nghin(kenh ? giaMonKenh(bang, s.id, c.ma) : giaLuatB(c.gia, phanTramHang(hang, !!s.is_special_group), s.dot))}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const viTri0 = viTriMayChu(gio);
  const giaDong = (d, vt, tp = 0) => {   // vt = vị trí dòng máy chủ của món; tp = 1, 2… → dòng topping thứ tp (máy chủ ghi ngay sau dòng món)
    const m = dongMayChu ? mayChu.items[vt + tp] : null;
    const hienTai = m ? (m.flash_unit_price ?? m.tier_unit_price ?? m.gia_ct ?? m.unit_price) : d.giaHang;   // cùng thứ tự giaHang.giaDong (0 = món miễn)
    return { goc: m ? m.unit_price : d.unit_price, hienTai };
  };
  const coGiaDong = !ct || dongMayChu;   // CT-1c: giá chương trình chỉ máy chủ biết — chưa có thì hiện "…", không đoán
  const veDong = (d, vt, sl) => {   // MỘT cách vẽ dòng món cho giỏ thường và giỏ hai phần (sl = số ly ở phần này)
    const { goc, hienTai } = giaDong(d, vt);
    return (
      <button key={d.key} className="bh-dong" onClick={() => moLaiDong(d)}>
        <AnhMon anh={anhTheoId.get(d.product_id)} nhom={nhomTheoId.get(d.product_id)} kich={36} />
        <div className="bh-dong-ten"><b>{sl} x {d.product_name}</b>
          {d.topping.map((t, k) => <div key={t.product_id} className="bh-dong-tp">+ {t.name}{t.so_phan > 1 ? ` ×${t.so_phan}` : ''} <span>{coGiaDong ? vnd(giaDong(t, vt, k + 1).hienTai * t.so_phan * sl) : '…'}</span></div>)}
          {d.note && <div className="bh-dong-note">{d.note}</div>}{d.the && <div className="bh-dong-note">Chạm để bỏ thẻ</div>}</div>
        <div className="bh-dong-tien">
          {coGiaDong && hienTai < goc && <div className="bh-gia-goc">{vnd(goc * sl + d.topping.reduce((s, t, k) => s + giaDong(t, vt, k + 1).goc * t.so_phan * sl, 0))}</div>}
          <b>{coGiaDong ? vnd(hienTai * sl + d.topping.reduce((s, t, k) => s + giaDong(t, vt, k + 1).hienTai * t.so_phan * sl, 0)) : '…'}</b>
        </div>
      </button>
    );
  };
  const veGioCt = () => {   // CT-1c: giỏ hai phần (bản mẫu gioCt())
    const khoi = tachPhan(gio, ct), chu = chuPhan(ct);
    const sai = khoi.some((x) => x.mien && !duocMienId(x.m.product_id));
    const phan = (mien) => khoi.filter((x) => x.mien === mien).map((x) => {
      const duoc = duocMienId(x.m.product_id);
      return (
        <div key={x.m.key}>
          {veDong(tinh.dong[gio.indexOf(x.m)], x.vt, x.sl)}
          {mien && !duoc && <div className="bh-ct-sai">Món này không được miễn</div>}
          {!mien && sai && duoc && <button className="bh-nut-nho bh-ct-len" onClick={() => setGio((g) => duaLenDau(g, x.m.key))}>{chu.len}</button>}
        </div>
      );
    });
    return (
      <>
        {ct.mien_so_mon > 0 && <div className="bh-ct-phan">{chu.mien}</div>}
        {phan(true)}
        {conThieuMien > 0 && <div className="bh-ghi-chu-ngu bh-ct-thieu">Chọn thêm {conThieuMien} món được miễn</div>}
        {(ct.mien_so_mon === 0 || khoi.some((x) => !x.mien)) && <div className="bh-ct-phan">{chu.giam}</div>}
        {phan(false)}
      </>
    );
  };

  // CT-1c: chương trình không cho voucher, hoặc giỏ đã 0đ mà chưa chọn gì → không mời mã / voucher (đã chọn rồi thì vẫn hiện để bỏ được)
  const anVoucher = !!ct && (!ct.cho_voucher || (coSo && tong === 0 && !vcGui.length && !maGo));

  const cotGio = xong ? (
    <ManKetThuc don={xong} caiDatHoaDon={caiDatHoaDon} nhomTheoMa={nhomTheoMa} daIn={daIn} onIn={() => setDaIn(true)} onDonMoi={batDauDonMoi} />
  ) : kenh ? (
    <GioKenh key={kenh.id} kenh={kenh} bang={bang} gio={gio} setGio={setGio} onMoDong={moLaiDong} caiDatHoaDon={caiDatHoaDon} haiTrang={haiTrang} onThemMon={() => setTrang('mon')} onXong={xongKenh} />
  ) : (
    <div className="bh-cot-gio">
      <div className="bh-gio-dau">
        <span>{haiTrang && <button className="bh-nut-nho" onClick={() => setTrang('mon')}><ArrowLeft size={14} /> Thêm món</button>} Giỏ · {soLy} {laGift ? 'thẻ' : 'ly'}</span>
        <button className="bh-nut-nho" disabled={!gio.length} onClick={() => setGio([])}>Xoá hết</button>
      </div>
      <div className="bh-gio-ds">
        {gio.length === 0 && !ct && <div className="bh-trong">Chạm món để thêm vào giỏ</div>}
        {ct ? veGioCt() : tinh.dong.map((d, i) => {
          const vt = viTri0[i];
          if (d.gift_id) return (   // QUA-TANG-1: dòng gift — nút − / + số thẻ (1–10), không mở khung món
            <div key={d.key} className="bh-dong bh-dong-gift">
              <div className="bh-dong-ten"><b>{d.product_name}</b>
                <div className="bh-dong-note">Nhận {vnd(d.vao_tk)} / thẻ · {khach ? `mã vào "Quà đã mua" của ${khach.name || khach.phone}` : 'khách lẻ — mã chỉ có trên phiếu in'}</div></div>
              <div className="bh-so-gift">
                <button className="bh-nut-nho" aria-label="Bớt một thẻ" onClick={() => setGio((g) => doiSoGift(g, -1))}>−</button>
                <b>{d.quantity}</b>
                <button className="bh-nut-nho" aria-label="Thêm một thẻ" onClick={() => setGio((g) => doiSoGift(g, 1))}>+</button>
              </div>
              <div className="bh-dong-tien"><b>{vnd(giaDong(d, vt).hienTai * d.quantity)}</b></div>
            </div>
          );
          if (laCombo(d)) {   // COMBO-1b: MỘT dòng — tên, số lượng, tiền cả combo (cộng các dòng máy chủ trả); dưới là món bên trong, món đã đổi, chênh, topping
            const t = dongMayChu ? tienDong(mayChu.items.slice(vt, vt + soDongCua(d))) : null;
            return (
              <button key={d.key} className="bh-dong bh-dong-combo" onClick={() => moLaiDong(d)}>
                <AnhMon anh={d.combo.anh} kich={36} bieuTuong={<UtensilsCrossed size={20} color="#b45309" aria-hidden="true" />} />
                <div className="bh-dong-ten"><b>{d.quantity} x {d.product_name}</b>
                  {d.chon.map((x) => <div key={x.o} className="bh-combo-mon">· {x.ten}{x.chenh > 0 ? ` (+${vnd(x.chenh)})` : x.doi ? ' (đổi)' : ''}{x.topping.map((tp) => ` + ${tp.name}${tp.so_phan > 1 ? ` ×${tp.so_phan}` : ''}`).join('')}</div>)}
                  {d.note && <div className="bh-dong-note">{d.note}</div>}</div>
                <div className="bh-dong-tien">
                  {t && t.tien < t.goc && <div className="bh-gia-goc">{vnd(t.goc)}</div>}
                  <b>{t ? vnd(t.tien) : '…'}</b>
                </div>
              </button>
            );
          }
          return veDong(d, vt, d.quantity);
        })}
      </div>
      {gio.length > 0 && (
        <>
          <div className="bh-chan-gio">
            {coSo ? (
              <>
                <div className="bh-tien-dong"><span>Tạm tính</span><span>{vnd(mayChu.subtotal)}</span></div>
                {ct && dongTienCt(gio, ct, mayChu.chuong_trinh).map(([ten, tien]) => <div key={ten} className="bh-tien-dong"><span>{ten}</span><span>−{vnd(tien)}</span></div>)}
                {dongUuDaiDot(mayChu).map((d) => <div key={d.ten} className="bh-tien-dong"><span>{d.ten}</span><span>−{vnd(d.tien)}</span></div>)}
                {mayChu.flash_discount > 0 && <div className="bh-tien-dong"><span>Giảm Giờ vàng</span><span>−{vnd(mayChu.flash_discount)}</span></div>}
                {mayChu.tier_discount > 0 && <div className="bh-tien-dong"><span>Giảm hạng{mayChu.customer_tier ? ` ${mayChu.customer_tier}` : ''}</span><span>−{vnd(mayChu.tier_discount)}</span></div>}
                {mayChu.discount_amount > 0 && <div className="bh-tien-dong"><span>Ưu đãi{mayChu.discount_code ? ` ${mayChu.discount_code}` : ''}</span><span>−{vnd(mayChu.discount_amount)}</span></div>}
                {(mayChu.vouchers || []).filter((v) => !v.ship && v.so_tien > 0).map((v) => <div key={v.ma} className="bh-tien-dong"><span>{`Voucher ${v.ma}`}</span><span>−{vnd(v.so_tien)}</span></div>)}
                {mayChu.shipping_fee + (mayChu.giam_ship || 0) + (mayChu.giam_aha || 0) > 0 && <div className="bh-tien-dong"><span>Phí giao Ahamove</span><span>+{vnd(mayChu.shipping_fee + (mayChu.giam_ship || 0) + (mayChu.giam_aha || 0))}</span></div>}
                {mayChu.giam_aha > 0 && <div className="bh-tien-dong"><span>Mã Ahamove</span><span>−{vnd(mayChu.giam_aha)}</span></div>}
                {mayChu.giam_ship > 0 && <div className="bh-tien-dong"><span>Giảm phí giao</span><span>−{vnd(mayChu.giam_ship)}</span></div>}
                {mayChu.cau_ghi && <div className="bh-ghi-chu-ngu" style={{ padding: '0 0.9rem' }}>{mayChu.cau_ghi}</div>}
                {mayChu.ma_loi && <div className="bh-ghi-chu-ngu" style={{ padding: '0 0.9rem', color: 'var(--bh-do)' }}>Mã không áp: {mayChu.ma_loi}</div>}
              </>
            ) : (
              <div className="bh-ghi-chu-ngu" style={{ padding: '0 0.9rem' }}>{loiTinh || 'Đang hỏi máy chủ giá…'} {loiTinh && <button className="bh-nut-nho" onClick={() => setLanTinhLai((n) => n + 1)}>Thử lại</button>}</div>
            )}
            {!donRieng && !anVoucher && <div className="bh-tien-dong">
              <input value={maGo} onChange={(e) => setMaGo(e.target.value)} onBlur={() => setMa(maGo)} onKeyDown={(e) => { if (e.key === 'Enter') setMa(maGo); }}
                placeholder="Mã khuyến mãi (nếu có)" maxLength={40} style={{ flex: 1, minHeight: 40, border: '1px solid var(--bh-vien)', borderRadius: 8, padding: '0 0.6rem' }} />
            </div>}
            {!donRieng && !anVoucher && <ChipVoucher vi={voucherCuaCt(viVoucher, ct)} chon={vcGui} loi={vcLoi} xet={xetVc} toiDa={toiDaVoucher} onLat={latVoucher} />}
          </div>
          {!donRieng && !ct && <KhungGiao bat={cheDoGiao} onBat={setCheDoGiao} giao={giao} onGiao={setGiao} khach={khach} />}
          {!choPhiGiao && <ThuTien key={`${tong}-${soDuDung}-${soDuMeDung}-${khoa}`} coSo={coSo} tong={tong} phaiTra={phaiTra} khach={chiTienThat && khach ? { ...khach, balance: 0, parent_balance: 0 } : khach} soDuDung={soDuDung} soDuMeDung={soDuMeDung}
            cachTra={cachTra} onCachTra={doiCachTra} cachConLai={cachConLai} onCachConLai={setCachConLai} laNap={laNap} laThe={laThe} laGift={laGift} dungMe={dungMe} onDungMe={setDungMe} dangGui={dangGui} onThu={thu}
            tranTienThoi={Number(caiDatHoaDon.tien_thoi_tran) || 0} hanTienThoi={Number(caiDatHoaDon.tien_thoi_han_ngay) || 0}
            onBuocThu={(b) => setBuocThu({ khoa: khoaThu, buoc: b })} />}
        </>
      )}
    </div>
  );

  return (
    <div className="bh">
      <div className="bh-hang-quan">
        <b className="bh-ten-quan">Tứ Quý Đường</b>
        <NutTamDungApp />
        <button className="bh-nut-bd" onClick={() => diDen('/giao-hang')} aria-label="Giao hàng"><Bike size={18} /><span>Giao</span></button>
        <MaGhepManKhach q={manKhach.q} lamMoi={manKhach.lamMoi} moKhi={moManKhachLuc} />
        <button className="bh-nut-bd" onClick={() => setMoCaiDat((v) => !v)} aria-label="Cài đặt màn bán hàng"><IconCaiDat size={18} /><span>Kiểu màn</span></button>
        {moCaiDat && (
          <div className="bh-cai-dat">
            <b>Kiểu màn bán hàng (máy này)</b>
            <div className="bh-chip-hang">
              {Object.entries(NHAN_KIEU).map(([k, ten]) => (
                <button key={k} className={`bh-chip${kieu === k ? ' bh-chon' : ''}`} onClick={() => onDoiKieu(k)}>{ten}</button>
              ))}
            </div>
          </div>
        )}
      </div>
      {loi && <div className="bh-loi"><span>{loi}</span><button className="bh-nut-nho" onClick={() => setLoi('')}>Đóng</button></div>}
      <div className={`bh-than ${bo === 'hai-trang' ? 'bh-hai-trang' : ''}`}>
        {hienMon && cotMon}
        {hienGio && cotGio}
      </div>
      {haiTrang && trang === 'mon' && gio.length > 0 && !xong && (
        <div className="bh-thanh-gio">
          <button className="bh-nut" style={{ width: '100%' }} onClick={() => setTrang('gio')}>
            <ShoppingCart size={16} /> Xem giỏ · {soLy} {laGift ? 'thẻ' : 'món'} · {kenh ? kenh.ten : coSo ? vnd(tong) : 'đang tính…'}
          </button>
        </div>
      )}
      {khungCb && <KhungCombo combo={khungCb.combo} dong={khungCb.dong} sp={sp} gio={gio} khach={khach} hang={hang} giaMon={kenh ? (p) => giaMonKenh(bang, p.id) : giaMotLy} giaTopping={kenh ? (t) => giaTpKenh(bang, t.product_id ?? t.id) : (t) => giaMotLy({ ...t, dot: null })} noi={!haiTrang}
        kenh={kenh ? { bang, ten: kenh.ten } : null}
        onMuaKem={(p) => chamMon(p)} onLuu={luuCombo} onXoa={() => { setGio((g) => g.filter((m) => m.key !== khungCb.dong.key)); setKhungCb(null); }} onDong={() => setKhungCb(null)} />}
      {khung && <KhungChonMon sp={khung.sp} dong={khung.dong} dsTopping={sp.filter((p) => p.la_topping)} gio={gio} giaHang={kenh ? giaKenhHien : giaMotLy} noi={!haiTrang} cachPha={cachPha.theoId(khung.sp.id)}
        onLuu={luuKhung} onXoa={() => { setGio((g) => g.filter((m) => m.key !== khung.dong.key)); setKhung(null); }} onDong={() => setKhung(null)} />}
      {hoiPin && (
        <ManPin tieuDe={hoiPin.kieu === 'dat' ? 'Đặt PIN cho tài khoản' : buocPin[hoiPin.i] === 'me' ? `PIN của ${khach?.parent_name || 'tài khoản mẹ'}` : `PIN của ${khach?.name || 'khách'}`}
          kieu={hoiPin.kieu} loi={hoiPin.loi} dangGui={dangGui} onXong={nhapPin} onDat={datPinQuay} onBo={boTruTaiKhoan}
          manKhach={coManKhach ? manKhach : null} buoc={buocPin[hoiPin.i]} lai={!!hoiPin.sai}
          nhapTay={!!hoiPin.tay} onTay={() => setHoiPin((h) => (h ? { ...h, tay: true } : h))}
          key={`${hoiPin.kieu}-${hoiPin.i}-${hoiPin.lan}`} />
      )}
      {qr && <ManQr phien={qr} onXong={xongQr} onNha={nhaQr} />}
    </div>
  );
}
