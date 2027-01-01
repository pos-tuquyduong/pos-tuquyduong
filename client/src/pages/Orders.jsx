/**
 * Orders.jsx - mục "📦 Đơn" (DON-GOP-1: đơn quầy + đơn App + đơn giao MỘT danh sách)
 * Tính năng:
 * - Xem danh sách đơn theo ngày; lọc nguồn (Tất cả · Quầy · App · Giao), "Chỉ đơn đang chờ", tìm mã / SĐT / tên
 * - Click xem chi tiết đơn (popup): từng bước kèm giờ, 🛵 Theo dõi giao
 * - In hóa đơn từ chi tiết
 * - KHÔNG có nút thu (chủ quán 06.12: khách trả tiền rồi đơn mới hoàn thành; thu bill chỉ ở màn Bán hàng — luật 3)
 * - Xóa hẳn đơn (Owner only) · Huỷ đơn ở chi tiết đơn (HUY-1: quản lý trong ngày, chủ quán mọi ngày)
 */
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ordersApi, api, inTramApi, hoaDonApi, hoanApi, fetchCoHan, cauDaGhi } from '../utils/api';   // HAN-CHO-1: fetchCoHan = fetch có hạn chờ · DON-HOP-1: hoaDonApi
import DanhSachDon from './Orders/DanhSachDon.jsx';   // DON-GOP-1: danh sách MỘT (quầy + App + giao)
import { KhungBuoc } from './Orders/PhanBuoc.jsx';
import ThanhDonApp from './Orders/ThanhDonApp.jsx';
import { locHopLe, chuNutNhan, hanhDong, choNhan } from './Orders/donGop.js';
import NutCachPhaDon from './Orders/NutCachPhaDon.jsx';
import { useCachPha } from '../components/useCachPha';   // HUONG-DAN-PHA-1: tải cách pha MỘT lần ở cấp màn, đưa vào nút ở chi tiết đơn
import { getLogo } from '../utils/logoCache';
import { Printer, X, Banknote, Trash2, AlertTriangle, Package, Landmark, Wallet, NotebookPen, ClipboardList, ShoppingCart, CalendarDays, Gift } from 'lucide-react';
import LoiThem from './QuanLy/ThanhLoi';   // BH-2: lối sang Hoàn tiền (theo quyền)
import TieuDeMan from '../components/TieuDeMan';   // GIAO-DIEN-4
import InvoicePrint from '../components/InvoicePrint';
import TheKhach from '../components/TheKhach';   // SO-DIA-CHI-1: thẻ khách gọn dùng chung
import { useDoiHo } from '../components/hoQuay';   // DONVI-1c
import { useDonHoKhac, nhacKhay } from '../components/DonHoKhac';   // DONVI-1b
import HopHuyDon, { hienNutHuy } from '../components/HopHuyDon';   // HUY-1
import HopLamLai from '../components/HopLamLai';   // LAM-LAI-1
import HopHoan, { LyDoKhongHoan } from './Orders/HopHoan.jsx';   // HOAN-TIEN-2b
import { DaHoan } from '../components/KhoanHoan';
import { taiDuHoan, coNutHoan } from '../utils/hoanTien.js';
import { NutDonThu, NhanDonThu, laDonThu } from '../components/DonThu';   // DON-THU-2
import GiftCardKhach from '../components/GiftCardKhach';   // QUA-TANG-1: in lại phiếu gift card của đơn (khách lẻ mất phiếu)
import { baoXong, baoLoi, baoLoiTu, lyDoLoi } from '../components/thongBaoKho.js';   // BAO-1a
import { phiGiaoCuaHoaDon, dinhDangTien, dongChiTiet } from '../utils/hoaDon';   // DON-HOP-1: dòng Phí giao — cùng hàm với tờ in · LOI-NHO-1 C: số tiền một kiểu
import { useAuth } from '../contexts/AuthContext';
import { ngayVN, khoangNgay, hienNgay, hienGio, hienNgayGio } from '../utils/ngayVN';

const ID_NAP_TU = -2000000;   // QUAY-UI-1 D: dòng nạp có product_id ≤ số này (cùng dải máy chủ utils/viKhach.js)
const laDonNap = (don) => Number(don?.la_don_nap) > 0 || (don?.items || []).some((i) => Number(i.product_id) <= ID_NAP_TU);   // DON-HOP-1: dòng danh sách không có items, chỉ có la_don_nap
const ID_GIFT_TU = -3000000;   // QUA-TANG-1: dòng gift card có product_id < số này (dải con của dải nạp — utils/viKhach.js)
const laDonGift = (don) => (don?.items || []).some((i) => Number(i.product_id) < ID_GIFT_TU);

export default function Orders() {
  const { user, hasPermission } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const today = ngayVN();
  // GOI-2 (Q5.4): /orders?code=<mã đơn>&ngay=<YYYY-MM-DD> (từ Báo cáo → Gói SP) — điền sẵn ô tìm và mở đúng NGÀY của đơn (màn chỉ tải đơn theo ngày).
  const [searchParams] = useSearchParams();
  const ngayMo = searchParams.get('ngay') || today;
  const [datePreset, setDatePreset] = useState(searchParams.get('ngay') ? 'custom' : 'today');
  const [dateFrom, setDateFrom] = useState(ngayMo);
  const [dateTo, setDateTo] = useState(ngayMo);
  
  // State cho popup
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceSettings, setInvoiceSettings] = useState({});
  
  // DON-GOP-1: bộ lọc của danh sách gộp — nút nguồn (?loc=app|quay|giao), "Chỉ đơn đang chờ", ô tìm (GOI-2: điền sẵn từ ?code=)
  const navigate = useNavigate();
  const [loc, setLoc] = useState(locHopLe(searchParams.get('loc')));
  const [chiCho, setChiCho] = useState(false);
  const [searchCode, setSearchCode] = useState(searchParams.get('code') || '');
  const [tt, setTt] = useState(null);   // GET /in/tom-tat → chữ nút Nhận ("Nhận + In" khi trạm in tự in đơn App)
  const [dangBam, setDangBam] = useState(null);
  const [loiTai, setLoiTai] = useState(null);   // tải lại hỏng (mất mạng): { luc } = giờ lần tải ổn gần nhất → dải vàng, danh sách cũ vẫn hiện
  const gioTaiOk = useRef('');
  // DONVI-1c: danh sách của hộ ĐANG bán (máy chủ quyết); người có quyền chọn xem hộ khác. Quầy đổi hộ → về "hộ đang bán" và tải lại.
  const [xemHo, setXemHo] = useState({ ho: '' });
  const [hoDon, setHoDon] = useState(null);   // { dangBan, cac } — null khi quán một hộ
  const doiHo = useDoiHo();
  // Câu trả lời chỉ được vẽ khi còn đúng thứ đang xem (ngày + hộ). KHÔNG đếm lượt: nhịp tải ngầm 15 giây ngắn hơn hạn chờ 20 giây — máy chủ treo thì mọi lượt đều thành "lượt cũ", mất dải vàng.
  const khoaXem = `${dateFrom}|${dateTo}|${xemHo.ho}|${doiHo}`;
  const dangXem = useRef(khoaXem);
  dangXem.current = khoaXem;
  useEffect(() => { if (doiHo) setXemHo({ ho: '' }); }, [doiHo]);
  const cachPha = useCachPha();

  // State cho tab sự cố
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'damages'
  const [damages, setDamages] = useState([]);
  const [loadingDamages, setLoadingDamages] = useState(false);
  
  // State cho modal xử lý sự cố
  const [showDamageModal, setShowDamageModal] = useState(false);
  const [damageForm, setDamageForm] = useState({
    order_id: null, items: [], product_code: '', quantity: 1,
    reason: 'damaged', reason_note: '', action: 'refund', refund_amount: 0
  });
  const [submittingDamage, setSubmittingDamage] = useState(false);
  const [daGhiDen, setDaGhiDen] = useState('');   // CHONG-TRUNG-1 Câu 4: câu VÀNG khi máy chủ trả trùng

  // State cho modal xóa/hủy
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteOrder, setDeleteOrder] = useState(null);
  const [loiXoa, setLoiXoa] = useState('');   // DON-HOP-1: lời máy chủ khi Xoá hẳn đơn đã gọi xe Ahamove — hiện NGAY TRONG hộp, kèm nút Mở Huỷ đơn
  const [phiGiao, setPhiGiao] = useState(null);   // DON-HOP-1: { id, goc, giamAha, giamShip, ct (CT-1c: chương trình của đơn) } của đơn đang xem (từ GET /hoa-don/:id)
  const huyDuoc = (o) => o?.status === 'completed' && !laDonNap(o) && hienNutHuy(user, hasPermission, o.created_at);   // HUY-1 + DON-HOP-1: MỘT vị từ cho nút Huỷ của chi tiết và nút Mở Huỷ đơn ở hộp Xoá hẳn
  const [lamLai, setLamLai] = useState(null);   // LAM-LAI-1: đơn đang mở hộp Làm lại
  const [duHoan, setDuHoan] = useState(null);   // HOAN-TIEN-2b: GET /hoan/don/:id của đơn đang xem (có id đơn — taiDuHoan)
  const [moHoan, setMoHoan] = useState(false);
  const xemHoan = useRef(null);   // đơn mở sau cùng: kết quả tải về muộn của đơn trước không đè lên
  const [huyDon, setHuyDon] = useState(null);   // HUY-1: đơn đang mở hộp Huỷ đơn
  const [deleting, setDeleting] = useState(false);
  const { chay: chayHoKhac, oPin: oPinHoKhac } = useDonHoKhac('làm tiếp');   // DONVI-1b: xoá hẳn / xử lý sự cố đơn của hộ khác → gõ PIN

  // Tính from/to từ preset
  const applyPreset = (preset) => {
    setDatePreset(preset);
    if (preset === 'custom') return; // user picks manually
    const [tu, toi] = khoangNgay(preset);   // GIO-VN-1: ranh ngày / tháng theo giờ VN, không theo giờ điện thoại
    setDateFrom(tu); setDateTo(toi);
  };

  useEffect(() => {   // DON-GOP-1: tải lại mỗi 15 giây (như màn Đơn App cũ) để đơn App mới hiện ra; lần đầu hiện "Đang tải"
    loadOrders();
    const h = setInterval(() => loadOrders(true), 15000);
    return () => clearInterval(h);
  }, [dateFrom, dateTo, xemHo]);
  useEffect(() => { loadInvoiceSettings(); }, []);
  useEffect(() => {   // /don-app → /orders?loc=app khi màn Đơn đã mở sẵn (bấm chuông / thông báo)
    const p = searchParams.get('loc');
    if (p) setLoc(locHopLe(p));
  }, [searchParams]);
  useEffect(() => {   // chữ nút Nhận theo trạm in; lỗi mạng → nút "Nhận" thường (không chặn màn)
    const dayTt = () => inTramApi.tomTat().then(setTt).catch(() => {});
    dayTt();
    const h = setInterval(dayTt, 60000);
    return () => clearInterval(h);
  }, []);
  useEffect(() => { if (activeTab === 'damages') loadDamages(); }, [activeTab]);

  const loadDamages = async () => {
    setLoadingDamages(true);
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetchCoHan('/api/pos/damages', { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) setDamages(data.logs || []);
    } catch (err) { console.error('Load damages error:', err); }
    finally { setLoadingDamages(false); }
  };

  const taiDon = async (im = false) => {
    const conXem = () => khoaXem === dangXem.current;   // DONVI-1c: trả lời của hộ / ngày khác về muộn không đè danh sách đang xem
    if (!im) setLoading(true);   // im = tải ngầm (15 giây một lần): không nháy "Đang tải"; lỗi → dải vàng "Không tải được — đang xem dữ liệu lúc …" (CLAUDE §5.8: không giấu mất kết nối)
    try {
      const params = {};
      if (dateFrom === dateTo) {
        params.date = dateFrom; // 1 ngày → dùng date param (nhanh hơn)
      } else {
        params.from = dateFrom;
        params.to = dateTo;
      }
      params.limit = 500; // Cho phép load nhiều hơn khi xem khoảng thời gian
      if (dateFrom <= today && today <= dateTo) params.cho_cu = 1;   // DON-GOP-1: khoảng có hôm nay → kèm đơn App / giao CHƯA XONG của hôm trước (máy chủ: donChoTuTruoc)
      if (xemHo.ho) params.ho = xemHo.ho;
      const data = await ordersApi.list(params);
      if (!conXem()) return;
      setOrders(data.orders || []);
      if (!xemHo.ho) setHoDon(data.ho ? { dangBan: data.ho, cac: data.cac_ho } : null);
      gioTaiOk.current = hienGio(new Date(), { hour: '2-digit', minute: '2-digit', hour12: false });
      setLoiTai(null);
    } catch (err) {
      console.error(err);
      if (!conXem()) return;
      setLoiTai({ luc: gioTaiOk.current || '—' });
      if (!im) baoLoiTu('tải danh sách đơn', err);
    } finally {
      if (conXem()) setLoading(false);
    }
  };
  // Gọi sau một lệnh chờ lâu (huỷ, xoá, nhận đơn…) thì tải thứ ĐANG xem, không phải ngày / hộ của lúc bấm
  const banTai = useRef(taiDon);
  banTai.current = taiDon;
  const loadOrders = (im) => banTai.current(im);

  // DON-GOP-1: Nhận / Xong đơn App đi ĐÚNG hai route cũ của màn Đơn App (máy chủ ghi người + giờ; bấm trùng → 409 DA_DOI_TIEN_TRINH, đơn App giao đi qua giaoHang.nhanDon)
  const doiBuoc = async (o, buoc) => {
    setDangBam(o.id);
    try {
      await api.post(`/kh/don-app/${o.app_id}/${buoc}`, {});
      baoXong(buoc === 'xong' ? `Đã xong đơn App ${o.code}` : `Đã nhận làm đơn App ${o.code}`);
    } catch (e) { baoLoiTu(buoc === 'xong' ? 'báo xong đơn' : 'nhận làm đơn', e); }
    finally { setDangBam(null); loadOrders(true); }
  };

  const loadInvoiceSettings = async () => {
    // Logo từ shared helper (cache-first + fallback API)
    const logo = await getLogo();
    if (logo) setInvoiceSettings(prev => ({ ...prev, store_logo: logo }));

    // Settings từ API (không có logo, nhẹ)
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetchCoHan('/api/pos/settings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setInvoiceSettings(prev => ({ ...prev, ...data.data }));
    } catch (err) {
      console.error('Load settings error:', err);
    }
  };

  // === XÓA / HỦY ĐƠN ===
  const handleOpenDeleteModal = (order, e) => {
    e.stopPropagation();
    setDeleteOrder(order);
    setLoiXoa('');
    setShowDeleteModal(true);
  };

  // DON-HOP-1: từ hộp Xoá hẳn sang hộp Huỷ đơn của CHÍNH đơn đó (cùng HopHuyDon với nút Huỷ trong chi tiết)
  const moHuyTuHopXoa = () => { setShowDeleteModal(false); setHuyDon(deleteOrder); };
  const nutMoHuy = { marginTop: '0.5rem', padding: '0.5rem 1rem', background: 'var(--do)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' };

  const handleConfirmDelete = async () => {
    if (!deleteOrder) return;

    // Double confirm cho xóa hẳn
    const confirmed = window.confirm(
      `XÓA VĨNH VIỄN đơn #${deleteOrder.code}?\n\nHành động này KHÔNG THỂ hoàn tác!`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      const da = await chayHoKhac((pin) => ordersApi.delete(deleteOrder.id, pin));
      setShowDeleteModal(false);
      baoXong(`Đã xóa đơn ${deleteOrder.code}${nhacKhay(da.ten_ho_khac, deleteOrder.cash_amount)}`);
      setDeleteOrder(null);
      loadOrders(); // Reload
    } catch (err) {
      if (['DON_GIAO_DA_GOI_XE', 'DON_DA_HOAN_TIEN', 'DON_GOI_DA_LAY'].includes(err?.code)) setLoiXoa(lyDoLoi(err));   // DON-HOP-1: lời lỗi + nút Mở Huỷ đơn nằm trong hộp (thông báo nổi bị hộp tối che)
      else baoLoiTu('xóa đơn', err);
    } finally {
      setDeleting(false);
    }
  };

  const formatPrice = dinhDangTien;
  const isMultiDay = dateFrom !== dateTo;
  const formatDateTime = (d) => hienNgayGio(d);

  // === DAMAGE HANDLING ===
  const DAMAGE_REASONS = {
    'damaged': 'Hỏng khi vận chuyển', 'wrong_product': 'Giao sai sản phẩm',
    'rejected': 'Khách từ chối nhận', 'quality': 'Chất lượng không đạt', 'other': 'Lý do khác'
  };
  const DAMAGE_ACTIONS = { 'refund': 'Hoàn tiền', 'none': 'Chỉ ghi nhận' };
  const NHAN_XU_LY_CU = { ...DAMAGE_ACTIONS, 'return_stock': 'Hoàn kho (cũ)' };   // dòng báo hỏng cũ còn 'return_stock' (máy chủ KHO-3a đã bỏ): chỉ để HIỆN nhãn, không chọn được nữa

  // P26c (Q2): gợi ý số đền theo giá khách ĐÃ TRẢ một ly (flash / hạng); đơn có giảm cấp đơn thì máy chủ báo số tối đa.
  // TOPPING-1 (Q7): báo sự cố theo LY — `gia_ly` = giá một ly gồm topping của ly đó; dòng topping trong ly không chọn riêng (máy chủ chặn TOPPING_BAO_THEO_LY).
  const giaDaTra = (it) => it?.gia_ly ?? (it?.flash_unit_price || it?.tier_unit_price || (it?.gia_ct ?? it?.unit_price) || 0);   // CT-1b: cùng thứ tự giaHang.giaDong (0 = món miễn)

  const khoaDen = (i) => `${i?.product_code || ''}|${i?.co_ma || ''}`;   // CO-LY-1: Trà (M) và Trà (L) là hai dòng đền riêng
  const openDamageModal = (order, ghiChu = '') => {   // HUY-LIEN-2: ghiChu = lý do đã gõ ở hộp Huỷ đơn (đơn tài xế đã lấy hàng)
    const ds = order.items || [];
    // COMBO-1b: hoàn / huỷ chỉ theo CẢ combo → món trong combo không mời chọn riêng ở đây; đơn chỉ có combo → câu báo chỉ sang nút ĐANG hiện của đơn đó:
    // còn chuyến Ahamove = Hoàn tiền ẩn (hoan/duLieu.js chanDon); tài xế đã lấy hàng = Huỷ đơn dẫn ngược về đây; tiền tài khoản chỉ trả lại bằng Huỷ đơn.
    if (ds.length && ds.every((i) => i.combo_so != null)) {
      const cach = order.giao?.cach_huy?.cach;
      const traTien = cach === 'huy_chuyen_truoc' ? 'bấm Huỷ đơn (máy huỷ chuyến xe trước)'
        : order.giao?.buoc === 'dang_giao' ? 'đợi chuyến xe kết thúc rồi mới hoàn được'
          : `bấm Hoàn tiền trong đơn; khách trả bằng tài khoản thì ${cach === 'xu_ly_su_co' ? 'báo chủ quán' : 'bấm Huỷ đơn'}`;
      baoLoi(`Đơn này chỉ có combo — không đền riêng từng món. Món pha hỏng: bấm Làm lại. Trả tiền khách: ${traTien}. Không thấy nút thì báo chủ quán.`);
      return;
    }
    const ly = ds.filter((i) => i.dong_cha_id == null && i.combo_so == null).map((i) => ({ ...i, gia_ly: Math.round(giaDaTra(i)
      + ds.filter((c) => c.dong_cha_id != null && Number(c.dong_cha_id) === Number(i.id)).reduce((s, c) => s + giaDaTra(c) * c.quantity / Math.max(1, i.quantity), 0)) }));
    const firstItem = ly[0];
    setDamageForm({
      order_id: order.id, order_code: order.code, customer_phone: order.customer_phone || '', items: ly,
      product_code: firstItem?.product_code || '', co_ma: firstItem?.co_ma ?? null, quantity: 1, max_qty: firstItem?.quantity || 1,
      reason: 'damaged', reason_note: ghiChu, action: 'refund', 
      refund_amount: giaDaTra(firstItem)
    });
    setDaGhiDen('');
    setShowDamageModal(true);
  };

  // HUY-LIEN-2 (B2 xu_ly_su_co): từ hộp Huỷ đơn sang hộp Xử lý sự cố CỦA CHÍNH đơn đó, ghi chú điền sẵn lý do. LUÔN tải lại đơn: tài xế vừa lấy hàng thì bản đang mở còn bước cũ (COMBO-1b)
  const moSuCoTuHuy = async (o, ghiChu) => {
    setHuyDon(null);
    try { openDamageModal(await ordersApi.get(o.id), ghiChu); } catch (e) { baoLoiTu('tải chi tiết đơn', e); }
  };
  const coQuyenSuCo = (user?.role === 'owner' || user?.role === 'manager') && hasPermission('manage_orders');   // cùng cổng nút Xử lý sự cố / POST /damages

  const submitDamage = async () => {
    if (!damageForm.product_code || !damageForm.quantity || !damageForm.action) {
      baoLoi('Chưa gửi được', 'Chọn sản phẩm, số lượng và cách xử lý rồi gửi lại.'); return;
    }
    setSubmittingDamage(true);
    setDaGhiDen('');
    try {
      const data = await chayHoKhac((pin) => api.ghiTien('/damages', {   // CHONG-TRUNG-1: mã lượt bấm — bấm lại sau mất mạng không đền hai lần
        order_id: damageForm.order_id, product_code: damageForm.product_code, co_ma: damageForm.co_ma ?? null,
        quantity: damageForm.quantity, reason: damageForm.reason,
        reason_note: damageForm.reason_note, action: damageForm.action,
        refund_amount: damageForm.action === 'refund' ? damageForm.refund_amount : 0,
        return_to_stock: damageForm.action === 'return_stock', ...pin
      }));
      if (data.trung) {   // Câu 4 (B): đã ghi từ lần bấm trước — câu VÀNG, hộp vẫn mở, bấm Xác nhận lần nữa là lệnh MỚI
        setDaGhiDen(await cauDaGhi(damageForm.customer_phone, 'Nếu cần đền THÊM, bấm Xác nhận lần nữa.'));
        return;
      }
      baoXong(data.message || `Đã ghi nhận hàng hỏng của đơn ${damageForm.order_code}`);
      setShowDamageModal(false);
      setShowDetailModal(false);
    } catch (err) { baoLoiTu('ghi nhận hàng hỏng', err); }
    finally { setSubmittingDamage(false); }
  };

  const getStatusBadge = (status) => {
    const styles = {
      completed: { bg: 'var(--luc-nhat)', color: 'var(--luc)', text: 'Hoàn thành' },
      cancelled: { bg: 'var(--do-nhat)', color: 'var(--do)', text: 'Đã hủy' },
      refund_pending: { bg: 'var(--vang-nhat)', color: 'var(--vang-dam)', text: 'Chờ hoàn tiền' },
      refunded: { bg: 'var(--lam-nhat)', color: 'var(--lam)', text: 'Đã hoàn tiền' }
    };
    const s = styles[status] || { bg: 'var(--kem)', color: 'var(--phu)', text: status };
    return (
      <span style={{ 
        background: s.bg, color: s.color, 
        padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' 
      }}>
        {s.text}
      </span>
    );
  };

  const getPaymentStatusBadge = (status) => {
    const styles = {
      paid: { bg: 'var(--luc-nhat)', color: 'var(--luc)', text: 'Đã TT' },
      pending: { bg: 'var(--vang-nhat)', color: 'var(--vang-dam)', text: 'Chưa TT' },
      partial: { bg: 'var(--lam-nhat)', color: 'var(--lam)', text: 'TT một phần' }
    };
    const s = styles[status] || { bg: 'var(--kem)', color: 'var(--phu)', text: status || 'N/A' };
    return (
      <span style={{ 
        background: s.bg, color: s.color, 
        padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' 
      }}>
        {s.text}
      </span>
    );
  };

  /** HOAN-TIEN-2b: đóng hộp hoàn (gửi được hay lỗi mạng) → tải lại khoản / trần; hộp mới mang mã lượt bấm mới nên KHÔNG được mở trên số cũ. */
  const dongHoan = () => { setMoHoan(false); handleViewDetail(selectedOrder); };
  const taiHoan = (id) => taiDuHoan(hoanApi.docDon, id).then((r) => { if (xemHoan.current === r.id) setDuHoan(r); })
    .catch((e) => baoLoiTu('tải phần hoàn tiền của đơn', e));

  const handleViewDetail = async (order) => {
    xemHoan.current = order.id;
    setDuHoan(null);   // HOAN-TIEN-2b: số cũ bỏ ngay — nút Hoàn tiền ẩn tới khi máy chủ trả số mới (khoản vừa ghi đã trừ)
    taiHoan(order.id);
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetchCoHan(`/api/pos/orders/${order.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setSelectedOrder({ ...order, ...data });   // DON-GOP-1: giữ nguon / bước / giao của dòng danh sách (chi tiết đơn không mang các trường này)
      setShowDetailModal(true);
      setPhiGiao(null);
      hoaDonApi.lay(order.id).then((r) => setPhiGiao({ id: order.id, ...phiGiaoCuaHoaDon(r.hoa_don), ct: r.hoa_don.chuong_trinh || null }))   // DON-HOP-1: cùng nguồn với bill in
        .catch((e) => baoLoiTu('tải phí giao của đơn', e));
    } catch (err) {
      console.error('Load order detail error:', err);
      setSelectedOrder(order);
      setShowDetailModal(true);
    }
  };

  const handlePrintInvoice = async () => {
    // Fetch địa chỉ & số dư khách hàng (nếu có) để hiển thị trên hóa đơn
    if (selectedOrder?.customer_phone) {
      try {
        const token = localStorage.getItem('pos_token');
        const res = await fetchCoHan(`/api/pos/v2/customers/${selectedOrder.customer_phone}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const custData = await res.json();
          setSelectedOrder(prev => ({
            ...prev,
            customer_address: custData.address || '',
            customer_balance: custData.balance || 0,
            customer_type: custData.customer_type || '',
            customer_note: custData.discount_note || '',
          }));
        }
      } catch (err) {
        console.warn('Fetch customer address error:', err);
      }
    }
    setShowDetailModal(false);
    setShowInvoiceModal(true);
  };

  return (
    <>
      <header className="page-header">
        <div className="tieu-de-hang"><TieuDeMan icon={Package} ten="Đơn" /><LoiThem man="orders" /></div>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {[
            { key: 'today', label: 'Hôm nay' },
            { key: 'yesterday', label: 'Hôm qua' },
            { key: '7days', label: '7 ngày' },
            { key: 'thisMonth', label: 'Tháng này' },
            { key: 'lastMonth', label: 'Tháng trước' },
            { key: 'custom', label: 'Tùy chọn' },
          ].map(p => (
            <button
              key={p.key}
              onClick={() => applyPreset(p.key)}
              className={`btn ${datePreset === p.key ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}
            >{p.label}</button>
          ))}
        </div>
      </header>

      {/* Custom date range */}
      {datePreset === 'custom' && (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.5rem 1rem', background: 'var(--kem)', borderBottom: '1px solid var(--dat-nhat)', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 500 }}>Từ</span>
          <input type="date" className="input" style={{ width: 'auto' }} value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 500 }}>đến</span>
          <input type="date" className="input" style={{ width: 'auto' }} value={dateTo} onChange={e => setDateTo(e.target.value)} />
        </div>
      )}

      {/* Tab Switcher */}
      <div style={{ display: 'flex', borderBottom: '2px solid var(--vien)', marginBottom: '1rem' }}>
        {[
          { key: 'orders', label: <><ClipboardList className="ic" size="1em" /> Đơn</> },
          { key: 'damages', label: <><AlertTriangle className="ic" size="1em" /> Lịch sử sự cố</> }
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            padding: '0.75rem 1.5rem', background: 'none', border: 'none',
            borderBottom: activeTab === tab.key ? '2px solid var(--lam)' : '2px solid transparent',
            marginBottom: '-2px', color: activeTab === tab.key ? 'var(--lam)' : 'var(--phu)',
            fontWeight: activeTab === tab.key ? '600' : '400', cursor: 'pointer', fontSize: '1rem'
          }}>{tab.label}</button>
        ))}
      </div>
      
      {/* TAB: ĐƠN HÀNG */}
      {activeTab === 'orders' && (
      <div className="page-content">
        {/* DON-GOP-1: MỘT danh sách — đơn quầy + đơn App + đơn giao (phần vẽ ở Orders/DanhSachDon.jsx) */}
        <ThanhDonApp />
        <DanhSachDon orders={orders} loading={loading} loc={loc} doiLoc={setLoc} chiCho={chiCho} doiChiCho={setChiCho}
          tim={searchCode} doiTim={setSearchCode} nhieuNgay={isMultiDay} tt={tt} loiTai={loiTai} dangBam={dangBam}
          nhan={(o) => doiBuoc(o, 'dang-lam')} xong={(o) => doiBuoc(o, 'xong')} moBanHang={() => navigate('/')}
          mo={handleViewDetail} xoa={user?.role === 'owner' ? handleOpenDeleteModal : null}
          ho={hoDon} xemHo={xemHo.ho} doiXemHo={(h) => setXemHo({ ho: h })} />
      </div>
      )}

      {/* TAB: LỊCH SỬ SỰ CỐ */}
      {activeTab === 'damages' && (
        <div className="page-content">
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}><ClipboardList className="ic" size="1em" /> Lịch sử xử lý sự cố</h3>
            {loadingDamages ? <div className="loading">Đang tải...</div> 
            : damages.length === 0 ? <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--phu)' }}>Chưa có sự cố nào</div>
            : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead><tr><th>Ngày</th><th>Đơn</th><th>SP</th><th>SL</th><th>Lý do</th><th>Xử lý</th><th>Hoàn tiền</th><th>Người XL</th></tr></thead>
                  <tbody>
                    {damages.map(d => (
                      <tr key={d.id}>
                        <td>{hienNgay(d.created_at)}</td>
                        <td><strong>{d.order_code}</strong></td>
                        <td>{d.product_code}</td>
                        <td>{d.quantity}</td>
                        <td>{DAMAGE_REASONS[d.reason] || d.reason}</td>
                        <td>{NHAN_XU_LY_CU[d.action] || d.action}</td>
                        <td>{d.refund_amount > 0 ? formatPrice(d.refund_amount) : '-'}</td>
                        <td>{d.processed_by_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════════ */}
      {/* Modal Chi tiết đơn hàng */}
      {/* ═══════════════════════════════════════════════════════════════════════════ */}
      {showDetailModal && selectedOrder && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="hop-vua-man" style={{
            background: 'white',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '600px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1rem 1.5rem',
              borderBottom: '1px solid var(--vien)',
              background: 'var(--kem)'
            }}>
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                <Package className="ic" size="1em" /> Đơn hàng #{selectedOrder.code}
              </h2>
              {!['cancelled', 'refunded'].includes(selectedOrder.status) && !choNhan(selectedOrder) && (   /* LAM-LAI-1: nút ở đầu ngăn đơn; đơn App chưa Nhận không có nút (bản mẫu coLL) — máy chủ chặn lại lần nữa */
                <button type="button" className="btn btn-outline" style={{ marginLeft: 'auto', marginRight: 8, color: 'var(--vang-dam)', borderColor: 'var(--vang)' }}
                  onClick={() => setLamLai(selectedOrder)}>↻ Làm lại</button>
              )}
              <button
                onClick={() => setShowDetailModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
              >
                <X size={24} />
              </button>
            </div>

            {/* Content - Scrollable */}
            <div style={{ flex: 1, overflow: 'auto', padding: '1.5rem' }}>
              {/* Thông tin chung */}
              <div style={{ 
                background: 'var(--kem)', 
                borderRadius: '8px', 
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Thời gian</div>
                    <div style={{ fontWeight: '500' }}>{formatDateTime(selectedOrder.created_at)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Trạng thái</div>
                    <div>{laDonThu(selectedOrder) ? <NhanDonThu don={selectedOrder} /> : getStatusBadge(selectedOrder.status)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Khách hàng</div>
                    <div style={{ fontWeight: '500' }}>{selectedOrder.customer_name || 'Khách lẻ'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>SĐT</div>
                    <div>{selectedOrder.customer_phone || '-'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Nhân viên</div>
                    <div>{selectedOrder.created_by || '-'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>TT Thanh toán</div>
                    <div>{getPaymentStatusBadge(selectedOrder.payment_status)}</div>
                  </div>
                </div>
              </div>

              {selectedOrder.customer_phone && (
                <div style={{ marginBottom: '1rem' }}>
                  <TheKhach khach={{ phone: selectedOrder.customer_phone, name: selectedOrder.customer_name }} />
                </div>
              )}

              <KhungBuoc d={selectedOrder} />   {/* DON-GOP-1: bước + giờ từng bước; đơn giao: 🛵 Theo dõi giao */}

              {/* Sản phẩm */}
              <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', marginTop: 0 }}><ShoppingCart className="ic" size="1em" /> Sản phẩm{phiGiao?.id === selectedOrder.id && phiGiao.ct && <> · <Gift className="ic" size="1em" /> {phiGiao.ct.ten}</>}</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--vien)' }}>
                      <th style={{ textAlign: 'left', padding: '8px 4px' }}>Sản phẩm</th>
                      <th style={{ textAlign: 'center', padding: '8px 4px', width: '50px' }}>SL</th>
                      <th style={{ textAlign: 'right', padding: '8px 4px', width: '90px' }}>Đơn giá</th>
                      <th style={{ textAlign: 'right', padding: '8px 4px', width: '100px' }}>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dongChiTiet(selectedOrder).map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--kem)' }}>
                        <td style={{ padding: '8px 4px' }}>
                          {item.la_combo ? <div style={{ fontWeight: '500' }}>{item.product_name}</div>
                            : item.dong_cha_id != null
                            ? <div style={{ paddingLeft: '0.75rem', fontSize: '0.85rem', color: 'var(--phu)' }}>+ {item.product_name}</div>   /* TOPPING-1: topping dưới ly */
                            : <><div style={{ fontWeight: '500', ...(item.con ? { paddingLeft: '0.75rem' } : {}) }}>{item.product_code}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--phu)', ...(item.con ? { paddingLeft: '0.75rem' } : {}) }}>{item.product_name}{item.chu_chenh} <NutCachPhaDon don={selectedOrder} ten={item.product_name} cachPha={cachPha} /></div></>}   {/* HUONG-DAN-PHA-1: chỉ đơn App còn chờ pha */}
                        </td>
                        <td style={{ textAlign: 'center', padding: '8px 4px' }}>{item.quantity}</td>
                        <td style={{ textAlign: 'right', padding: '8px 4px' }}>{!item.con && formatPrice(item.unit_price)}</td>
                        <td style={{ textAlign: 'right', padding: '8px 4px', fontWeight: '500' }}>
                          {!item.con && formatPrice(item.total_price || item.unit_price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {laDonGift(selectedOrder) && (   // QUA-TANG-1 (chủ quán Q4): in lại phiếu cho thẻ CHƯA nhập — tờ in lại có "IN LẠI · LẦN n"
                <div style={{ marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', marginTop: 0 }}><Gift className="ic" size="1em" /> Gift card của đơn</h3>
                  <GiftCardKhach orderId={selectedOrder.id} />
                </div>
              )}

              {/* Thanh toán */}
              <div style={{ 
                background: 'var(--luc-nhat)', 
                borderRadius: '8px', 
                padding: '1rem'
              }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', marginTop: 0 }}><Wallet className="ic" size="1em" /> Thanh toán</h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span>Tạm tính:</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                
                {selectedOrder.discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: 'var(--do)' }}>
                    <span>Giảm giá:</span>
                    <span>-{formatPrice(selectedOrder.discount)}</span>
                  </div>
                )}

                {/* DON-HOP-1: phí giao GỐC − mã Ahamove − giảm phí giao = phần khách trả; số lấy từ GET /hoa-don/:id (cùng bill in). Đơn không giao: không dòng nào. */}
                {phiGiao?.id === selectedOrder.id && phiGiao.goc > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>Phí giao:</span>
                    <span>+{formatPrice(phiGiao.goc)}</span>
                  </div>
                )}
                {phiGiao?.id === selectedOrder.id && phiGiao.giamAha > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: 'var(--do)' }}>
                    <span>Mã Ahamove:</span>
                    <span>-{formatPrice(phiGiao.giamAha)}</span>
                  </div>
                )}
                {phiGiao?.id === selectedOrder.id && phiGiao.giamShip > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: 'var(--do)' }}>
                    <span>Giảm phí giao:</span>
                    <span>-{formatPrice(phiGiao.giamShip)}</span>
                  </div>
                )}
                
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  fontWeight: 'bold',
                  fontSize: '1.1rem',
                  borderTop: '2px solid var(--luc-nhat)',
                  paddingTop: '8px',
                  marginTop: '8px',
                  marginBottom: '12px'
                }}>
                  <span>Tổng cộng:</span>
                  <span style={{ color: 'var(--luc)' }}>{formatPrice(selectedOrder.total)}</span>
                </div>

                {/* Chi tiết thanh toán */}
                <div style={{ borderTop: '1px dashed var(--vien)', paddingTop: '12px' }}>
                  {selectedOrder.balance_amount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span><Wallet className="ic" size="1em" /> Trừ số dư:</span>
                      <span>{formatPrice(selectedOrder.balance_amount)}</span>
                    </div>
                  )}
                  
                  {selectedOrder.cash_amount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span><Banknote className="ic" size="1em" /> Tiền mặt:</span>
                      <span>{formatPrice(selectedOrder.cash_amount + (Number(selectedOrder.lam_tron) || 0))}{Number(selectedOrder.lam_tron) ? ` (làm tròn ${selectedOrder.lam_tron > 0 ? '+' : '−'}${formatPrice(Math.abs(selectedOrder.lam_tron))})` : ''}</span>
                    </div>
                  )}
                  
                  {selectedOrder.transfer_amount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span><Landmark className="ic" size="1em" /> Chuyển khoản:</span>
                      <span>{formatPrice(selectedOrder.transfer_amount)}</span>
                    </div>
                  )}
                  {selectedOrder.ma_gd && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.85em', color: 'var(--phu)' }}>
                      <span>Mã GD ngân hàng:</span>
                      <span>{selectedOrder.ma_gd}</span>
                    </div>
                  )}
                  
                  {selectedOrder.debt_amount > 0 && (
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      marginBottom: '4px',
                      padding: '8px',
                      background: 'var(--vang-nhat)',
                      borderRadius: '6px',
                      color: 'var(--vang-dam)',
                      fontWeight: 'bold'
                    }}>
                      <span><NotebookPen className="ic" size="1em" /> Còn nợ:</span>
                      <span>{formatPrice(selectedOrder.debt_amount)}</span>
                    </div>
                  )}
                  
                  {selectedOrder.due_date && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.9rem' }}>
                      <span><CalendarDays className="ic" size="1em" /> Hạn thanh toán:</span>
                      <span>{hienNgay(selectedOrder.due_date)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* HOAN-TIEN-2b: lời máy chủ khi không hoàn được · các khoản đã hoàn (nút phiếu chi / ảnh biên lai) */}
              <LyDoKhongHoan du={duHoan?.id === selectedOrder.id ? duHoan : null} />
              <DaHoan du={duHoan?.id === selectedOrder.id ? duHoan : null} />

              {/* Ghi chú */}
              {selectedOrder.notes && (
                <div style={{ 
                  marginTop: '1rem', 
                  padding: '0.75rem', 
                  background: 'var(--vang-nhat)', 
                  borderRadius: '8px',
                  fontSize: '0.9rem'
                }}>
                  <strong><NotebookPen className="ic" size="1em" /> Ghi chú:</strong> {selectedOrder.notes}
                </div>
              )}
            </div>

            {/* Footer */}
            <div style={{
              display: 'flex',
              gap: '0.5rem',
              padding: '1rem 1.5rem',
              borderTop: '1px solid var(--vien)',
              background: 'var(--kem)',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => setShowDetailModal(false)}
                style={{
                  flex: 1,
                  minWidth: '100px',
                  padding: '0.75rem',
                  background: 'var(--kem)',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Đóng
              </button>
              
              {/* DON-GOP-1: việc kế tiếp của đơn — Nhận / → Xong (đơn App) · Mở ở Bán hàng (bill Chưa thu). KHÔNG có nút thu: thu bill chỉ ở màn Bán hàng (luật 3) */}
              {hanhDong(selectedOrder).map((h) => (
                <button key={h} className="btn btn-primary" style={{ flex: 1, minWidth: '140px', padding: '0.75rem' }}
                  onClick={() => { setShowDetailModal(false); if (h === 'mo_ban_hang') navigate('/'); else doiBuoc(selectedOrder, h === 'nhan' ? 'dang-lam' : 'xong'); }}>
                  {h === 'nhan' ? chuNutNhan(tt).chu : h === 'xong' ? '→ Xong' : 'Mở ở Bán hàng'}
                </button>
              ))}

              {/* Nút xử lý sự cố — chủ quán / quản lý CÓ quyền manage_orders (QUYEN-RA-1 L6: cùng cổng POST /damages) */}
              {selectedOrder.status !== 'cancelled' && !laDonNap(selectedOrder) && coQuyenSuCo && (
                <button onClick={() => openDamageModal(selectedOrder)} style={{
                  flex: 1, minWidth: '120px', padding: '0.75rem',
                  background: 'var(--vang-nhat)', color: 'var(--vang-dam)', border: '1px solid var(--vang)',
                  borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                }}>
                  <AlertTriangle size={18} /> Xử lý sự cố
                </button>
              )}

              {/* HUY-1 (A, B): huỷ cả đơn — luật hiện nút một chỗ (hienNutHuy); máy chủ kiểm lại */}
              {huyDuoc(selectedOrder) && (
                <button onClick={() => setHuyDon(selectedOrder)} style={{
                  flex: 1, minWidth: '120px', padding: '0.75rem',
                  background: 'var(--do-nhat)', color: 'var(--do)', border: '1px solid var(--do-nhat)',
                  borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                }}>
                  <X size={18} /> Huỷ đơn
                </button>
              )}

              {/* HOAN-TIEN-2b: còn hoàn được (máy chủ tính) → mở hộp; máy chủ kiểm lại trần / quyền / PIN */}
              {coNutHoan(duHoan, selectedOrder.id) && (
                <button onClick={() => setMoHoan(true)} className="btn btn-outline" style={{ flex: 1, minWidth: '120px', padding: '0.75rem', fontWeight: 'bold' }}>↩ Hoàn tiền</button>
              )}

              {/* DON-THU-2: chỉ chủ quán + PIN — đơn thử đi đường huỷ, tiền mặt / CK coi như chưa bán; máy chủ kiểm lại */}
              <NutDonThu don={selectedOrder} vaiTro={user?.role} laNap={laDonNap(selectedOrder)} loiKhac={(e) => baoLoiTu('đánh dấu đơn thử', e)}
                xong={(kq) => { baoXong(kq?.message || `Đã đánh dấu đơn thử ${selectedOrder.code}`); setShowDetailModal(false); setSelectedOrder(null); loadOrders(); }} />
              
              <button
                onClick={handlePrintInvoice}
                style={{
                  flex: 1,
                  minWidth: '120px',
                  padding: '0.75rem',
                  background: 'var(--lam)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <Printer size={18} />
                In lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal In hóa đơn */}
      {/* ═══════════════════════════════════════════════════════════════════════════ */}
      {/* Modal Xóa hẳn đơn hàng (Owner only) */}
      {/* ═══════════════════════════════════════════════════════════════════════════ */}
      {showDeleteModal && deleteOrder && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}
          onClick={() => setShowDeleteModal(false)}>
          <div onClick={e => e.stopPropagation()} className="hop-vua-man" style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '450px', overflow: 'auto' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--vien)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}><Trash2 className="ic" size="1em" /> Xử lý đơn hàng #{deleteOrder.code}</h3>
              <button onClick={() => setShowDeleteModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
            </div>
            
            <div style={{ padding: '1rem' }}>
              {/* HUY-1: hộp này chỉ còn XOÁ HẲN (owner, K5 không đổi). Huỷ đơn có lý do + hoàn tiền: chi tiết đơn → "Huỷ đơn" (HopHuyDon). */}
              <div style={{ marginBottom: '1rem', padding: '0.75rem', border: '2px solid var(--do)', borderRadius: '8px', background: 'var(--do-nhat)' }}>
                <div style={{ fontWeight: '600' }}><Trash2 className="ic" size="1em" /> Xóa hẳn (không khôi phục)</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Xóa vĩnh viễn khỏi hệ thống. Muốn huỷ đơn (giữ lịch sử, hoàn tiền cho khách):
                  {huyDuoc(deleteOrder) ? ' bấm "Mở Huỷ đơn".' : ' mở chi tiết đơn → "Huỷ đơn".'}</div>
                {huyDuoc(deleteOrder) && !loiXoa && <button style={nutMoHuy} onClick={moHuyTuHopXoa}>Mở Huỷ đơn</button>}
              </div>

              {/* DON-HOP-1: máy chủ không cho xoá đơn đã gọi xe Ahamove (giữ sổ phí giao), XOA-HOAN-1: đơn đã hoàn tiền → lời lỗi ở ĐÂY, kèm lối đi: Huỷ đơn */}
              {loiXoa && (
                <div style={{ marginBottom: '1rem', padding: '0.75rem', border: '1px solid var(--do)', borderRadius: '8px', background: 'var(--do-nhat)', color: 'var(--do)' }}>
                  <div style={{ fontWeight: '600' }}>Chưa xóa đơn được</div>
                  <div style={{ fontSize: '0.9rem' }}>{loiXoa}</div>
                  {huyDuoc(deleteOrder) && <button style={nutMoHuy} onClick={moHuyTuHopXoa}>Mở Huỷ đơn</button>}
                </div>
              )}

              {/* Thông báo hoàn tiền/kho */}
              <div style={{ 
                background: 'var(--vang-nhat)', 
                padding: '0.75rem', 
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <AlertTriangle size={16} color="var(--vang-dam)" />
                  <strong style={{ color: 'var(--vang-dam)' }}>Sẽ thực hiện:</strong>
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.5rem', fontSize: '0.9rem' }}>
                  {deleteOrder.balance_amount > 0 && (
                    <li>Hoàn <strong>{formatPrice(deleteOrder.balance_amount)}</strong> số dư cho {deleteOrder.customer_name}</li>
                  )}
                  <li>Trả lại kho (các món trong đơn)</li>
                </ul>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                  style={{ padding: '0.75rem 1.5rem', background: 'var(--kem)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                  Đóng
                </button>
                <button 
                  style={{ padding: '0.75rem 1.5rem', background: 'var(--do)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Đang xử lý...' : <><Trash2 className="ic" size="1em" /> Xóa hẳn</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {lamLai && <HopLamLai order={lamLai} dong={() => setLamLai(null)} />}
      {moHoan && selectedOrder && duHoan?.id === selectedOrder.id && (   // hộp giữ khi trần về 0 (đọc lại sau `trung`) — nút mở hộp vẫn theo coNutHoan
        <HopHoan order={selectedOrder} du={duHoan} laChu={user?.role === 'owner' ? 'pin' : hasPermission('qt_hoan_tien') ? 'pin_duyet' : false} dong={dongHoan} taiLai={() => taiHoan(selectedOrder.id)}
          xong={() => { dongHoan(); loadOrders(); }} />
      )}

      {oPinHoKhac}
      {huyDon && (
        <HopHuyDon don={{ id: huyDon.id, code: huyDon.code, ten_khach: huyDon.customer_name, co_tai_khoan: !!huyDon.customer_phone, giao: huyDon.giao, kenh: huyDon.kenh }}
          moSuCo={coQuyenSuCo && !laDonNap(huyDon) ? (ghiChu) => moSuCoTuHuy(huyDon, ghiChu) : null}
          dong={() => setHuyDon(null)}
          xong={() => { setHuyDon(null); setShowDetailModal(false); setSelectedOrder(null); loadOrders(); }} />
      )}

      {showInvoiceModal && selectedOrder && (
        <InvoicePrint
          order={selectedOrder}
          settings={invoiceSettings}
          inLai
          onClose={() => setShowInvoiceModal(false)}
          onPrintComplete={() => {
            setShowInvoiceModal(false);
            loadOrders();
          }}
        />
      )}

      {/* Modal Xử lý sự cố */}
      {showDamageModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="hop-vua-man" style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '450px', overflow: 'auto' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--vien)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}><AlertTriangle className="ic" size="1em" /> Xử lý sự cố - {damageForm.order_code}</h3>
              <button onClick={() => setShowDamageModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
            </div>
            <div style={{ padding: '1rem' }}>
              {/* Chọn SP */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Sản phẩm *</label>
                <select value={khoaDen(damageForm)} onChange={(e) => {
                  const item = damageForm.items?.find(i => khoaDen(i) === e.target.value);
                  setDamageForm({ ...damageForm, product_code: item?.product_code || '', co_ma: item?.co_ma ?? null, max_qty: item?.quantity || 1, 
                    quantity: 1, refund_amount: giaDaTra(item) });
                }} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)' }}>
                  {(damageForm.items || []).map(item => (
                    <option key={khoaDen(item)} value={khoaDen(item)}>{item.product_code} - {item.product_name} (SL: {item.quantity})</option>
                  ))}
                </select>
              </div>
              {/* Số lượng */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Số lượng * (tối đa {damageForm.max_qty})</label>
                <input type="number" min="1" max={damageForm.max_qty} value={damageForm.quantity}
                  onChange={(e) => {
                    const qty = Math.min(parseInt(e.target.value) || 1, damageForm.max_qty);
                    const item = damageForm.items?.find(i => khoaDen(i) === khoaDen(damageForm));
                    setDamageForm({ ...damageForm, quantity: qty, refund_amount: giaDaTra(item) * qty });
                  }} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)' }} />
              </div>
              {/* Lý do */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Lý do *</label>
                <select value={damageForm.reason} onChange={(e) => setDamageForm({ ...damageForm, reason: e.target.value })}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)' }}>
                  {Object.entries(DAMAGE_REASONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              {/* Phương án */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Phương án xử lý *</label>
                <select value={damageForm.action} onChange={(e) => setDamageForm({ ...damageForm, action: e.target.value })}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)' }}>
                  {Object.entries(DAMAGE_ACTIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              {/* Số tiền hoàn */}
              {damageForm.action === 'refund' && (
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Số tiền hoàn</label>
                  <input type="number" min="1" value={damageForm.refund_amount}
                    onChange={(e) => setDamageForm({ ...damageForm, refund_amount: parseInt(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)' }} />
                </div>
              )}
              {/* Ghi chú */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Ghi chú</label>
                <textarea value={damageForm.reason_note} onChange={(e) => setDamageForm({ ...damageForm, reason_note: e.target.value })}
                  rows={2} placeholder="Mô tả thêm..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)', resize: 'vertical' }} />
              </div>
              {daGhiDen && <div role="status" style={{ border: '1px solid var(--vang)', background: 'var(--vang-nhat)', color: 'var(--vang-dam)', borderRadius: 6, padding: '8px 10px', margin: '0 0 8px' }}>{daGhiDen}</div>}
              {/* Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => setShowDamageModal(false)} style={{ flex: 1, padding: '0.75rem', background: 'var(--kem)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Hủy</button>
                <button onClick={submitDamage} disabled={submittingDamage} style={{ flex: 1, padding: '0.75rem', background: 'var(--vang)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  {submittingDamage ? 'Đang xử lý...' : 'Xác nhận'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
