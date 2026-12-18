// Settings.jsx - HOÀN CHỈNH với Quản lý Nhân viên + Backup + HÓA ĐƠN (Phase A)
import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { productsApi, usersApi, authApi, api, fetchCoHan, HAN_QUAY, anhTheApi } from '../utils/api';   // HAN-CHO-1: fetchCoHan = fetch có hạn chờ
import ThuLai from '../components/ThuLai';
import { ngayVN, hienNgayGio } from '../utils/ngayVN';
import { baoXong, baoLoi, baoLoiTu } from '../components/thongBaoKho.js';
import { Save, Plus, Users, Download, Upload, Database, X, Edit2, Key, Trash2, Settings as IconCaiDat, Package, Lock, Ban, Check, TriangleAlert, Lightbulb, Gift, Star, Target, ClipboardList, RefreshCw, Ticket, Zap } from 'lucide-react';
import TieuDeMan from '../components/TieuDeMan';   // GIAO-DIEN-4
import NutLui from '../components/NutLui';   // GIAO-DIEN-5
import GioHoatDong from './CaiDat/GioHoatDong';
import ThongTinQuan from './CaiDat/ThongTinQuan';   // QUAN-TT-1: hộp Thông tin quán — đầu thẻ Giờ mở cửa
import { diHoacHoi } from '../utils/chuaLuu';   // QUAN-TT-1: đổi thẻ lúc còn thay đổi chưa lưu → hộp hỏi chung của Layout (không window.confirm)
import CaiDatManKhach from './CaiDat/ManKhach';   // MANKHACH-1
import CaiDatChuongTrinh from './CaiDat/ChuongTrinh';   // CT-1a
import CaiDatGiaoHang from './CaiDat/GiaoHang';   // GIAO-1
import { QUYEN_THE, laTheCaiDat } from './CaiDat/theCaiDat';   // GON-MENU-2: bảng thẻ + quyền, dùng chung với App.jsx
import QuangCao from './CaiDat/QuangCao';   // QC-APP-1: thẻ Quảng cáo trên App (dải + banner theo ngày / khung giờ)
import HangThe from './CaiDat/HangThe';   // HANG-1: thẻ Hạng thành viên (hạng, thứ bậc, gói, PIN chủ quán)
import GoiNap from './CaiDat/GoiNap';   // NAP-1: thẻ Gói nạp tiền (quyền quản lý sản phẩm)
import CaiDatKenh from './Kenh/CaiDatKenh';   // KENH-1a: thẻ Kênh bán
import GiftCard from './CaiDat/GiftCard';   // QUA-TANG-1: khối Gift card trong thẻ Gói nạp tiền (cùng bản chất: khách trả X → vào tài khoản Y)
import TichDiem from './CaiDat/TichDiem';   // DIEM-MON-1: công tắc tích điểm theo món / gói / hạng
import KhoaSaoLuuPos from './CaiDat/KhoaSaoLuuPos';   // SAOLUU-DEM-1: khoá sao lưu tự động lên Google Drive (chỉ chủ quán)
import MauVoucher from './CaiDat/MauVoucher';   // VOUCHER-2: mẫu voucher + số voucher tối đa mỗi đơn
import GioiThieu from './CaiDat/GioiThieu';   // GIOI-THIEU-1: giới thiệu bạn bè qua App (chỉ chủ quán sửa)
import QuaChaoMung from './CaiDat/QuaChaoMung';   // VI-QUA-1: quà chào mừng trong ví (chỉ chủ quán sửa)
import CoLy from './CaiDat/CoLy';   // CO-LY-1
import PinChuQuan from './CaiDat/PinChuQuan';   // GIAO-DIEN-2: đặt / đổi PIN chủ quán (tách khỏi thẻ Hạng)
import HoiPin from '../components/HoiPin';   // KHOIPHUC-1: hỏi PIN chủ quán lúc khôi phục sổ tiền
import NhanMon from './CaiDat/NhanMon';   // ANH-O-2: thẻ riêng — nút "Nhãn món" ở Cài đặt quán
import NhuCau from './CaiDat/NhuCau';   // ANH-O-2: thẻ riêng — nút "Nhu cầu món"
import AppKhachHang from './CaiDat/AppKhachHang';   // ND-API-1: khoá sao lưu chỉ đọc nội dung App (chỉ chủ quán)
import DanhGiaGoogle from './CaiDat/DanhGiaGoogle';   // DANH-GIA-1: mời đánh giá Google (chỉ chủ quán)
import { OAnhThe } from './BanHang/AnhMon';   // ANH-APP-1: ảnh quà đổi điểm (chỉ chủ quán sửa)
import ChuKhach from './CaiDat/ChuKhach';   // CHU-KHACH-1: chữ POS in / gửi cho khách
import AmThanh from './CaiDat/AmThanh';   // AM-THANH-1: tiếng báo ở quầy (thay thẻ chuông đơn App cũ)
import DotGiam from './CaiDat/DotGiam';   // GIAM-DOT-1: đợt giảm giá (nhóm Khuyến mãi, ngay sau Giờ vàng)
import { taiNhomKhachMoi, luuNhomKhachMoi, doiThanhVien } from './CaiDat/nhomKhachMoi';   // GON-MENU-1: nhóm khách mới tải / lưu / tick dùng chung với Kho › Thiết lập › Giá bán


// QUYEN-RA-1 A2: tên vai trò tiếng Việt — bảng tài khoản, ô chọn vai, "Ai được làm gì"
const TEN_VAI = { owner: 'Chủ quán', manager: 'Quản lý', staff: 'Nhân viên' };
// UUDAI-1: ba loại mã của khối "Mã giảm & giá hạng" (thẻ Hạng)
const LOAI_MA_CHUNG = [['uudai_chung_hang_percent', 'Mã giảm %'], ['uudai_chung_hang_fixed', 'Mã giảm tiền'], ['uudai_chung_hang_item', 'Mã giảm 1 món']];

// XOA-TK-1 (A3): công tắc "Cho khách tự xoá tài khoản trên App" — thẻ App khách hàng (chỉ chủ quán; máy chủ cũng chỉ cho chủ quán đổi khoá này).
// Thiếu khoá = BẬT (bước 046 ghi '1'); tắt → App ẩn nút (hai cửa trả 404).
function CongTacXoaTK() {
  const [bat, setBat] = useState(null);
  useEffect(() => {
    api.get('/settings').then((r) => setBat((r.data || {}).kh_cho_xoa_tai_khoan !== '0')).catch((e) => baoLoiTu('tải công tắc xoá tài khoản', e));
  }, []);
  const doi = async () => {
    try { await api.put('/settings', { settings: { kh_cho_xoa_tai_khoan: bat ? '0' : '1' } }); setBat(!bat); baoXong(bat ? 'Đã tắt — App ẩn nút xoá tài khoản' : 'Đã bật'); }
    catch (e) { baoLoiTu('đổi công tắc xoá tài khoản', e); }
  };
  if (bat === null) return null;
  return (
    <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: '1rem' }}>
      <input type="checkbox" checked={bat} onChange={doi} />
      <span><b>Cho khách tự xoá tài khoản trên App</b> — số dư, điểm, voucher, gói, thẻ của khách MẤT, không hoàn; sổ sách giữ ẩn danh (Apple bắt buộc có nút này).</span>
    </label>
  );
}

/** BAO-MAT-POS-3 — ẩn nút Đổi mật khẩu / bật-tắt / Xóa ở dòng của CHÍNH MÌNH (đổi mật khẩu mình ở ô "Đổi mật khẩu của tôi" dưới bảng, cần mật khẩu cũ) và ở dòng
 *  vai trò quản trị (u.quan_tri — máy chủ tính) khi người đăng nhập không phải chủ quán. Chỉ là giao diện: máy chủ vẫn là khoá (users.js). */
export const anNutTaiKhoan = (u, toi, laChuQuan) => Number(u.id) === Number(toi?.id) || (!laChuQuan && !!u.quan_tri);
/** Nút Sửa: dòng của mình vẫn hiện (tự đổi tên); dòng quản trị của NGƯỜI KHÁC ẩn khi không phải chủ quán (máy chủ chặn mọi sửa ở dòng đó). */
export const anNutSua = (u, toi, laChuQuan) => Number(u.id) !== Number(toi?.id) && !laChuQuan && !!u.quan_tri;
/** Hộp chọn vai trò: Staff luôn có; Manager / Owner chỉ chủ quán trao — người khác chỉ thấy khi đó là vai trò ĐANG LƯU của người đang sửa (tự sửa tên mình). */
export const vaiTroChonDuoc = (vai, laChuQuan, vaiDangLuu) => vai === 'staff' || laChuQuan || vai === vaiDangLuu;

/** BAO-MAT-POS-3 (chủ quán chọn A, 06.12) — đổi mật khẩu CỦA MÌNH qua PUT /auth/password (cần mật khẩu cũ). Xong thì lưu vé MỚI máy chủ trả
 *  (phien_so tăng → vé cũ 401) để máy đang dùng không bị đăng xuất. Trả câu lỗi để hiện, hoặc null khi xong; máy chủ báo lỗi thì ném ra. */
export async function doiMatKhauCuaToi({ cu, moi, lai }, goi = authApi.changePassword, luuVe = (ve) => api.setToken(ve)) {
  if (!cu || !moi) return 'Nhập đủ mật khẩu cũ và mật khẩu mới';
  if (moi !== lai) return 'Mật khẩu mới gõ lại không khớp';
  const kq = await goi(cu, moi);
  if (kq?.token) luuVe(kq.token);
  return null;
}

export default function Settings() {
  // Đặt tên tránh trùng với state `permissions` cục bộ (dữ liệu tick-chọn phân quyền,
  // khác hẳn permissions của CHÍNH người đang đăng nhập lấy từ AuthContext).
  const { hasPermission, isAdmin, user: toi } = useAuth();

  // GIAO-DIEN-2 / GON-MENU-2: /settings?the=<mã thẻ> mở THẲNG thẻ đó (nút ở trang Quản lý); không có ?the= hoặc thẻ lạ → App.jsx chuyển về /quan-ly. Bảng quyền ở CaiDat/theCaiDat.js.
  const TEN_THE = {
    packages: 'Gói sản phẩm (tạm ngưng)', goiNap: 'Gói nạp tiền', users: 'Tài khoản nhân viên', permissions: 'Ai được làm gì',
    backup: 'Sao lưu', loyalty: 'Điểm & quà', rewards: 'Kho quà', signup: 'Quà khách mới', flash: 'Giờ vàng', dotGiam: 'Đợt giảm giá', tiers: 'Hạng thành viên', gioHoatDong: 'Thông tin quán & giờ mở cửa', amThanh: 'Âm thanh',
    manKhach: 'Màn khách', chuongTrinh: 'Chương trình', giaoHang: 'Giao hàng', quangCao: 'Quảng cáo trên App', appKh: 'App khách hàng', pin: 'PIN chủ quán', danhGia: 'Đánh giá Google',
    chuKhach: 'Chữ gửi khách', coLy: 'Cỡ ly', kenh: 'Kênh bán',
    nhanMon: 'Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)', nhuCau: 'Nhu cầu món',   // ANH-O-2: chữ = chữ nút ở QuanLy/menu.js
  };
  const [timKiem, datTimKiem] = useSearchParams();
  const theUrl = timKiem.get('the');
  const theHopLe = (t) => laTheCaiDat(t) && hasPermission(QUYEN_THE[t]);
  const firstVisibleTab = Object.keys(QUYEN_THE).find(t => hasPermission(QUYEN_THE[t])) || '';   // QUYEN-RA-1 L15: không thẻ nào → '' (báo "chưa được giao việc")

  const [tab, setTab] = useState(theHopLe(theUrl) ? theUrl : firstVisibleTab);
  useEffect(() => { if (theHopLe(theUrl) && theUrl !== tab) setTab(theUrl); }, [theUrl]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [allPerms, setAllPerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  

  // Loyalty settings (LOY-1)
  const [tranTang, setTranTang] = useState('');   // TANG-TAY-1: tang_tay_diem_toi_da
  const [loyalty, setLoyalty] = useState({
    loyalty_enabled: 'true',
    loyalty_earn_per_amount: '10000',
    loyalty_expiry_mode: 'none',
  });

  // Bước 4 — Cấu hình mã giảm giá khách mới (chương trình cũ, LAM-TRON-1b đã tắt — dùng chung /api/pos/settings key-value)
  // POS-NHANDIEM-UI-v1: 4 thong so cua chuong trinh nhan diem. Dung chung
  // duong /api/pos/settings nhu signupCfg, chi khac tien to key.
  const [nhanDiemCfg, setNhanDiemCfg] = useState({
    nhandiem_enabled: '0',
    nhandiem_he_so: '2',
    nhandiem_han_gio: '24',
    nhandiem_chi_lan_dau: '1',
  });

  const [signupCfg, setSignupCfg] = useState({
    signup_scope: 'order',      // 'order' | 'item'
    signup_discount_type: 'fixed',
    signup_discount_value: '20000',
    signup_min_order: '50000',  // chỉ có ý nghĩa khi scope='order'
    signup_voucher_valid_days: '30',
  });

  // Reward catalog (LOY-2a)
  const [rewards, setRewards] = useState([]);
  // DOI-DIEM-1: loai 'voucher' (phiếu giảm giá) | 'hien_vat' (quà cầm tay, đếm "Còn", không trị giá giảm)
  const [rewardForm, setRewardForm] = useState({ loai: 'voucher', con: '', name: '', points_cost: '', discount_type: 'fixed', discount_value: '', max_discount: '', valid_days: '30' });

  // Packages state
  const [packages, setPackages] = useState([]);
  const [showPkgModal, setShowPkgModal] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null);
  const [pkgForm, setPkgForm] = useState({ code: '', name: '', description: '', price: '', unit: 'túi', total_qty: '', package_items: [], is_active: true });
  const [allProducts, setAllProducts] = useState([]); // For package items checklist
  const [loiSP, setLoiSP] = useState(null);   // HAN-CHO-1: tải danh sách SP hỏng → Thử lại thay "Đang tải SP" mãi

  // Flash sale state (F1)
  const [flash, setFlash] = useState({
    enabled: false, start: '19:00', end: '20:00', percent: '50',
    product_keys: [], is_flash_now: false, server_time_vn: '',
  });

  // UUDAI-1: mã giảm "dùng chung với giá hạng" theo loại — '1' cộng, '0' máy chọn cái giảm nhiều hơn (LOAI_MA_CHUNG ở đầu file)
  const [uuDaiChung, setUuDaiChung] = useState({ uudai_chung_hang_percent: '1', uudai_chung_hang_fixed: '1', uudai_chung_hang_item: '1' });

  // Backup state
  const [backupInfo, setBackupInfo] = useState(null);
  const [restoring, setRestoring] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [restorePreview, setRestorePreview] = useState(null);
  const [restoreFile, setRestoreFile] = useState(null);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);
  const [tomTatSo, setTomTatSo] = useState(null);   // KHOIPHUC-1: tệp có sổ tiền (máy trống) → tóm tắt + hỏi PIN chủ quán
  const [hoiPinSo, setHoiPinSo] = useState(false);

  // User management state
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ username: '', password: '', display_name: '', role: 'staff' });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [doiMk, setDoiMk] = useState({ cu: '', moi: '', lai: '' });   // BAO-MAT-POS-3: ô "Đổi mật khẩu của tôi"
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Bước 1 — Nhóm sản phẩm "khach_moi" (dùng cho voucher khách-mới sau này).
  // Set các key `${sx_product_type}_${sx_product_id}` đang thuộc nhóm.
  const [signupGroupMembers, setSignupGroupMembers] = useState(new Set());
  const [savingSignupGroup, setSavingSignupGroup] = useState(false);

  useEffect(() => { loadData(); }, [tab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (tab === 'packages') {
        await loadPackages();
      } else if (tab === 'users') {
        const data = await usersApi.list();
        setUsers(data);
      } else if (tab === 'permissions') {
        const data = await usersApi.permissions();
        setPermissions(data.permissions);
        setAllPerms(data.all_permissions);
      } else if (tab === 'backup') {
        await loadBackupInfo();
      } else if (tab === 'loyalty') {
        await loadLoyalty();
      } else if (tab === 'signup') {
        await loadNhanDiemCfg();   // POS-NHANDIEM-UI-v1: nap cung the
        const prodData = await productsApi.list({ active: '' });
        setProducts(prodData);
        await loadSignupCfg();
        await loadSignupGroup();
        await loadClaimedSignupCodes();
      } else if (tab === 'rewards') {
        await loadRewards();
      } else if (tab === 'flash') {
        await loadFlash();
      } else if (tab === 'tiers') {
        await loadUuDaiChung();   // hạng + gói tự tải trong HangThe
      }
    } catch (err) { baoLoiTu('tải dữ liệu của thẻ này', err); }
    finally { setLoading(false); }
  };

  const loadBackupInfo = async () => {
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetchCoHan('/api/pos/backup/info', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      const data = await res.json();
      if (!res.ok) {
        // BUG-FIX (09.08.2026): trước đây không kiểm res.ok — nếu server báo 403 (thiếu
        // quyền export_data), màn hình chỉ trống trơn không rõ lý do. Giờ hiện rõ thông báo.
        setBackupInfo({ error: data.error || 'Không có quyền xem thông tin sao lưu' });
        return;
      }
      setBackupInfo(data);
    } catch (err) { baoLoiTu('tải thông tin sao lưu', err); }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // PACKAGES FUNCTIONS
  // ═══════════════════════════════════════════════════════════════════════════
  const pkgApi = (method, url, body) => {
    const token = localStorage.getItem('pos_token');
    const opts = { method, headers: { 'Authorization': 'Bearer ' + token } };
    if (body) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    return fetchCoHan(url, opts).then(r => r.json());
  };

  // Bước 1 — nhóm sản phẩm "khach_moi": load thành viên hiện có, đổ vào Set để tick sẵn checkbox
  const loadSignupGroup = async () => setSignupGroupMembers(await taiNhomKhachMoi());
  const toggleSignupGroupMember = (uniqueId) => setSignupGroupMembers((prev) => doiThanhVien(prev, uniqueId));

  // Đổi thẻ LÀ tải lại dữ liệu từ máy chủ (useEffect [tab]) — phần giá vừa gõ mà chưa lưu sẽ bị ghi đè và MẤT, không cảnh báo gì.
  // BAO-1b: thẻ nào có thanh "Có thay đổi chưa lưu" (ThanhLuu) tự ghi vào thayDoiKho → diHoacHoi (utils/chuaLuu.js) đọc coChuaLuu() và hỏi lại ở đây.
  // QUAN-TT-1: hỏi bằng hộp chung của Layout — [Bỏ thay đổi] mới đổi thẻ.
  const doiThe = (t, sau = () => {}) => {
    const di = () => { setTab(t); sau(); };
    if (t !== tab) diHoacHoi(di); else di();
  };
  // GIAO-DIEN-2: đổi thẻ ngay trong màn "thẻ riêng" (liên kết Điểm & quà → Kho quà / Quà khách mới): hỏi như doiThe rồi ghi ?the= vào đường dẫn
  const moThe = (t) => doiThe(t, () => datTimKiem({ the: t }, { replace: true }));

  const saveSignupGroup = async () => {
    setSavingSignupGroup(true);
    try {
      baoXong(`Đã lưu nhóm sản phẩm khách mới (${await luuNhomKhachMoi(signupGroupMembers)} món)`);
      return true;
    } catch (err) {
      baoLoiTu('lưu nhóm sản phẩm', err);
      return false;
    } finally {
      setSavingSignupGroup(false);
    }
  };
  const loadPackages = async () => {
    const data = await pkgApi('GET', '/api/pos/packages?active=');
    if (data.success) setPackages(data.data);
  };
  const openPkgModal = (pkg = null) => {
    setEditingPkg(pkg);
    const existingItems = pkg?.package_items ? (typeof pkg.package_items === 'string' ? JSON.parse(pkg.package_items) : pkg.package_items) : [];
    setPkgForm(pkg ? {
      code: pkg.code, name: pkg.name, description: pkg.description || '', price: pkg.price || '',
      unit: pkg.unit || 'túi', package_items: existingItems, is_active: !!pkg.is_active,
      total_qty: existingItems.length ? existingItems.reduce((s, i) => s + (i.qty || 0), 0) : (pkg.total_qty || '')
    } : { code: '', name: '', description: '', price: '', unit: 'túi', total_qty: '', package_items: [], is_active: true });
    setShowPkgModal(true);
    // Load products for checklist
    if (allProducts.length === 0) taiSP();
  };
  const taiSP = () => { setLoiSP(null); return pkgApi('GET', '/api/pos/products?with_stock=true')
    .then((data) => { if (!Array.isArray(data)) throw Object.assign(new Error(data?.error || 'Chưa tải được danh sách sản phẩm'), { code: data?.code }); setAllProducts(data); })   // 503 KHO_MAT_KET_NOI của máy chủ (kho quá hạn) cũng là lỗi
    .catch((e) => { setLoiSP(e); throw e; }).catch((e) => baoLoiTu('tải danh sách sản phẩm cho gói', e)); };
  // GOI-1 (Q1): gói có danh sách loại → Tổng SL SP = cộng SL các loại, không gõ tay (máy chủ cũng tự tính lại).
  const doiLoai = (items) => setPkgForm({ ...pkgForm, package_items: items, total_qty: items.length ? items.reduce((s, i) => s + (i.qty || 0), 0) : pkgForm.total_qty });
  const savePkg = async () => {
    if (!pkgForm.code || !pkgForm.name) { baoLoi('Chưa lưu gói sản phẩm được', 'Mã và tên bắt buộc'); return; }
    if (!(parseFloat(pkgForm.price) > 0)) { baoLoi('Chưa lưu gói sản phẩm được', 'Giá bán của gói phải lớn hơn 0đ'); return; }
    if (pkgForm.package_items.some(i => !(Number.isInteger(i.qty) && i.qty >= 1))) { baoLoi('Chưa lưu gói sản phẩm được', 'SP đã tích trong gói phải có SL từ 1 trở lên'); return; }
    // P26c (Câu hỏi 3): số lượt bán theo gói đã cài — không cho lưu gói dưới 1 lượt (máy chủ cũng chặn).
    if (!(parseInt(pkgForm.total_qty) >= 1)) { baoLoi('Chưa lưu gói sản phẩm được', 'Tổng SL SP của gói phải từ 1 trở lên'); return; }
    setSaving(true);
    try {
      const url = editingPkg ? `/api/pos/packages/${editingPkg.id}` : '/api/pos/packages';
      const body = {
        ...pkgForm,
        price: parseFloat(pkgForm.price) || 0,
        total_qty: parseInt(pkgForm.total_qty) || 0,
      };
      const data = await pkgApi(editingPkg ? 'PUT' : 'POST', url, body);
      if (!data.success) throw new Error(data.error);
      baoXong(data.message || `Đã ${editingPkg ? 'lưu' : 'thêm'} gói ${pkgForm.name}`); setShowPkgModal(false); await loadPackages();
    } catch (err) { baoLoiTu('lưu gói sản phẩm', err); } finally { setSaving(false); }
  };
  const deletePkg = async (pkg) => {
    if (!confirm(`Xóa gói "${pkg.name}"?`)) return;
    const data = await pkgApi('DELETE', `/api/pos/packages/${pkg.id}`);
    if (data.success) { baoXong(data.message || `Đã xoá gói ${pkg.name}`); await loadPackages(); } else baoLoiTu('xoá gói', data);
  };
  const togglePkg = async (pkg) => {
    try {
      const data = await pkgApi('PUT', `/api/pos/packages/${pkg.id}`, { is_active: !pkg.is_active });
      if (data && data.success === false) throw data;
      baoXong(`Đã ${pkg.is_active ? 'tắt' : 'bật'} gói ${pkg.name}`);
      await loadPackages();
    } catch (err) { baoLoiTu(`${pkg.is_active ? 'tắt' : 'bật'} gói`, err); }
  };

  // Products functions
  const getUniqueId = (p) => `${p.sx_product_type}_${p.sx_product_id}`;

  // Danh sách SĐT đã claim ưu đãi khách mới — xem trực tiếp trong app, phục vụ đối soát/marketing
  const [claimedSignupCodes, setClaimedSignupCodes] = useState([]);
  const [resettingSignupId, setResettingSignupId] = useState(null);
  const loadClaimedSignupCodes = async () => {
    const data = await pkgApi('GET', '/api/pos/signup-codes?claimed=true');
    if (data.success) setClaimedSignupCodes(data.data || []);
  };
  const resetSignupClaim = async (row) => {
    if (!confirm(`Hoàn tác claim của SĐT ${row.claimed_phone} (mã ${row.code})? Voucher đã phát sẽ bị XOÁ, SĐT có thể claim lại từ đầu.`)) return;
    setResettingSignupId(row.id);
    try {
      const data = await pkgApi('POST', `/api/pos/signup-codes/${row.id}/reset`);
      if (!data.success) throw new Error(data.error);
      baoXong(data.message || `Đã hoàn tác claim ưu đãi của SĐT ${row.claimed_phone}`);
      await loadClaimedSignupCodes();
    } catch (err) {
      baoLoiTu('hoàn tác claim ưu đãi', err);
    } finally {
      setResettingSignupId(null);
    }
  };

  // Bước 4 — mã giảm giá khách mới (đã tắt): dùng chung endpoint /api/pos/settings, chỉ khác tiền tố key
  // POS-NHANDIEM-UI-v1: nap va luu 4 thong so nhan diem.
  // Luu RIENG khoi signupCfg: hai chuong trinh doc lap, bat/tat rieng, nen
  // luu cai nay KHONG duoc dong cham cai kia.
  const loadNhanDiemCfg = async () => {
    const data = await pkgApi('GET', '/api/pos/settings');
    if (data.success) {
      const s = data.data || {};
      setNhanDiemCfg(prev => ({
        nhandiem_enabled: s.nhandiem_enabled ?? prev.nhandiem_enabled,
        nhandiem_he_so: s.nhandiem_he_so ?? prev.nhandiem_he_so,
        nhandiem_han_gio: s.nhandiem_han_gio ?? prev.nhandiem_han_gio,
        nhandiem_chi_lan_dau: s.nhandiem_chi_lan_dau ?? prev.nhandiem_chi_lan_dau,
      }));
    }
  };

  const saveNhanDiemCfg = async () => {
    setSaving(true);
    try {
      const heSo = parseFloat(nhanDiemCfg.nhandiem_he_so);
      if (!(heSo >= 1)) throw new Error('Hệ số phải từ 1 trở lên');
      const hanGio = parseInt(nhanDiemCfg.nhandiem_han_gio, 10);
      if (!(hanGio > 0)) throw new Error('Hạn mã phải lớn hơn 0 giờ');
      const kq = await pkgApi('PUT', '/api/pos/settings', {
        settings: {
          nhandiem_enabled: nhanDiemCfg.nhandiem_enabled === '1' ? '1' : '0',
          nhandiem_he_so: String(heSo),
          nhandiem_han_gio: String(hanGio),
          nhandiem_chi_lan_dau: nhanDiemCfg.nhandiem_chi_lan_dau === '1' ? '1' : '0',
        },
      });
      if (!kq.success) throw new Error(kq.error || 'Không lưu được');
      baoXong('Đã lưu cấu hình nhân điểm');
      await loadNhanDiemCfg();
    } catch (err) {
      baoLoiTu('lưu cấu hình nhân điểm', err);
    } finally {
      setSaving(false);
    }
  };

  const loadSignupCfg = async () => {
    const data = await pkgApi('GET', '/api/pos/settings');
    if (data.success) {
      const s = data.data || {};
      setSignupCfg(prev => ({
        signup_scope: s.signup_scope ?? prev.signup_scope,
        signup_discount_type: s.signup_discount_type ?? prev.signup_discount_type,
        signup_discount_value: s.signup_discount_value ?? prev.signup_discount_value,
        signup_min_order: s.signup_min_order ?? prev.signup_min_order,
        signup_voucher_valid_days: s.signup_voucher_valid_days ?? prev.signup_voucher_valid_days,
      }));
    }
  };
  const saveSignupCfg = async () => {
    setSaving(true);
    try {
      const value = parseFloat(signupCfg.signup_discount_value) || 0;
      if (value <= 0) throw new Error('Giá trị giảm phải > 0');
      if (signupCfg.signup_discount_type === 'percent' && value > 100) throw new Error('% giảm không được vượt quá 100');
      const validDays = parseInt(signupCfg.signup_voucher_valid_days) || 30;
      const minOrder = signupCfg.signup_scope === 'order' ? (parseInt(signupCfg.signup_min_order) || 0) : 0;
      const data = await pkgApi('PUT', '/api/pos/settings', {
        settings: {
          signup_scope: signupCfg.signup_scope === 'item' ? 'item' : 'order',
          signup_discount_type: signupCfg.signup_discount_type === 'percent' ? 'percent' : 'fixed',
          signup_discount_value: String(value),
          signup_min_order: String(minOrder),
          signup_voucher_valid_days: String(validDays),
        },
      });
      if (!data.success) throw new Error(data.error);
      baoXong('Đã lưu cấu hình ưu đãi khách mới');
    } catch (err) { baoLoiTu('lưu ưu đãi khách mới', err); }
    finally { setSaving(false); }
  };

  // Loyalty functions (LOY-1) — dùng endpoint /api/pos/settings có sẵn
  const loadLoyalty = async () => {
    const data = await pkgApi('GET', '/api/pos/settings');
    if (data.success) {
      const s = data.data || {};
      setTranTang(s.tang_tay_diem_toi_da ?? '');   // TANG-TAY-1: số mặc định do máy chủ gieo (viec/tinh.js) — màn không viết số
      setLoyalty(prev => ({
        loyalty_enabled: s.loyalty_enabled ?? prev.loyalty_enabled,
        loyalty_earn_per_amount: s.loyalty_earn_per_amount ?? prev.loyalty_earn_per_amount,
        loyalty_expiry_mode: s.loyalty_expiry_mode ?? prev.loyalty_expiry_mode,
      }));
    }
  };
  // TANG-TAY-1 (chủ quán Q1): trần điểm mỗi lần tặng tay — CHỈ chủ quán; nút Lưu riêng (máy chủ chặn người khác 403 CHI_CHU_QUAN, số sai 400)
  const luuTranTang = async () => {
    setSaving(true);
    try {
      const data = await pkgApi('PUT', '/api/pos/settings', { settings: { tang_tay_diem_toi_da: String(tranTang).trim() } });
      if (!data.success) throw new Error(data.error);
      baoXong(`Đã lưu: tặng tay tối đa ${String(tranTang).trim()} điểm mỗi lần`);
    } catch (err) { baoLoiTu('lưu trần tặng điểm', err); }
    finally { setSaving(false); }
  };
  const saveLoyalty = async () => {
    setSaving(true);
    try {
      const per = parseInt(loyalty.loyalty_earn_per_amount) || 0;
      if (per < 1000) throw new Error('Mức quy đổi tối thiểu 1.000đ');
      const mode = (loyalty.loyalty_expiry_mode === 'quarter') ? 'quarter' : 'none';
      const enabled = (loyalty.loyalty_enabled === 'true' || loyalty.loyalty_enabled === true) ? 'true' : 'false';
      const data = await pkgApi('PUT', '/api/pos/settings', {
        settings: {
          loyalty_enabled: enabled,
          loyalty_earn_per_amount: String(per),
          loyalty_expiry_mode: mode,
        },
      });
      if (!data.success) throw new Error(data.error);
      baoXong('Đã lưu cài đặt điểm thưởng');
    } catch (err) { baoLoiTu('lưu cài đặt điểm thưởng', err); }
    finally { setSaving(false); }
  };

  // Reward catalog functions (LOY-2a)
  const loadRewards = async () => {
    const data = await pkgApi('GET', '/api/pos/rewards');
    if (data.success) setRewards(data.data || []);
  };
  const addReward = async () => {
    setSaving(true);
    try {
      const cost = parseInt(rewardForm.points_cost) || 0;
      const value = parseFloat(rewardForm.discount_value) || 0;
      const hienVat = rewardForm.loai === 'hien_vat';
      if (!rewardForm.name.trim()) throw new Error('Nhập tên quà');
      if (cost < 1) throw new Error('Giá điểm phải ≥ 1');
      if (!hienVat && value <= 0) throw new Error('Trị giá giảm phải > 0');   // máy chủ kiểm lại (routes/rewards.js)
      const data = await pkgApi('POST', '/api/pos/rewards', {
        loai: rewardForm.loai,
        con: hienVat ? rewardForm.con : undefined,
        name: rewardForm.name.trim(),
        points_cost: cost,
        discount_type: rewardForm.discount_type,
        discount_value: value,
        max_discount: parseInt(rewardForm.max_discount) || 0, // P26c (Q1): như Mã giảm giá — ô chỉ hiện khi chọn %; trần chỉ áp cho mã %
        valid_days: parseInt(rewardForm.valid_days) || 30,
      });
      if (!data.success) throw new Error(data.error);
      setRewardForm({ loai: 'voucher', con: '', name: '', points_cost: '', discount_type: 'fixed', discount_value: '', max_discount: '', valid_days: '30' });
      await loadRewards();
      baoXong('Đã thêm quà');
    } catch (err) { baoLoiTu('thêm quà', err); }
    finally { setSaving(false); }
  };
  const toggleReward = async (r) => {
    try {
      const data = await pkgApi('PUT', `/api/pos/rewards/${r.id}`, { is_active: r.is_active ? 0 : 1 });
      if (!data.success) throw data;
      baoXong(`Đã ${r.is_active ? 'tắt' : 'bật'} quà ${r.name}`);
      await loadRewards();
    } catch (err) { baoLoiTu(`${r.is_active ? 'tắt' : 'bật'} quà`, err); }
  };
  // DOI-DIEM-1: sửa số quà hiện vật còn (nhập thêm hàng / kiểm kho)
  const suaCon = async (r) => {
    const moi = window.prompt(`Số "${r.name}" còn ở quầy:`, String(r.con ?? 0));
    if (moi === null) return;
    try {
      const data = await pkgApi('PUT', `/api/pos/rewards/${r.id}`, { con: moi.trim() });
      if (!data.success) throw data;
      baoXong(`Đã sửa còn ${moi.trim()} — ${r.name}`);
      await loadRewards();
    } catch (err) { baoLoiTu('sửa số quà còn', err); }
  };
  const deleteReward = async (r) => {
    if (!window.confirm(`Ẩn quà "${r.name}"?${r.anh ? ` Ảnh của quà cũng bị xoá${r.is_active ? ' — muốn giữ ảnh thì bấm nút "Đang bật" (tắt tạm)' : ''}.` : ''}`)) return;   // ANH-APP-1: ẩn quà xoá ảnh cùng giao dịch (phiếu A3); nút bật / tắt giữ ảnh
    try {
      const data = await pkgApi('DELETE', `/api/pos/rewards/${r.id}`);
      if (!data.success) throw data;
      baoXong(`Đã ẩn quà ${r.name}`);
      await loadRewards();
    } catch (err) { baoLoiTu('ẩn quà', err); }
  };

  // Flash sale functions (F1)
  const loadFlash = async () => {
    const data = await pkgApi('GET', '/api/pos/flash');
    if (data.success && data.data) {
      setFlash({
        enabled: !!data.data.enabled,
        start: data.data.start || '19:00',
        end: data.data.end || '20:00',
        percent: String(data.data.percent || 50),
        product_keys: Array.isArray(data.data.product_keys) ? data.data.product_keys : [],
        is_flash_now: !!data.data.is_flash_now,
        server_time_vn: data.data.server_time_vn || '',
      });
    }
    if (allProducts.length === 0) await taiSP();
  };
  const toggleFlashProduct = (uid) => {
    setFlash(prev => {
      const has = prev.product_keys.includes(uid);
      return { ...prev, product_keys: has ? prev.product_keys.filter(k => k !== uid) : [...prev.product_keys, uid] };
    });
  };
  const saveFlash = async () => {
    setSaving(true);
    try {
      const pct = parseInt(flash.percent) || 0;
      if (pct < 1 || pct > 90) throw new Error('% giảm phải từ 1 đến 90');
      const hhmm = /^([01]\d|2[0-3]):[0-5]\d$/;
      if (!hhmm.test(flash.start) || !hhmm.test(flash.end)) throw new Error('Giờ không hợp lệ (HH:mm)');
      if (flash.start === flash.end) throw new Error('Giờ bắt đầu và kết thúc không được trùng');
      const data = await pkgApi('PUT', '/api/pos/settings', {
        settings: {
          flash_enabled: flash.enabled ? 'true' : 'false',
          flash_start: flash.start,
          flash_end: flash.end,
          flash_percent: String(pct),
          flash_product_keys: JSON.stringify(flash.product_keys),
        },
      });
      if (!data.success) throw new Error(data.error);
      baoXong('Đã lưu cấu hình flash sale');
      await loadFlash();
    } catch (err) { baoLoiTu('lưu cấu hình flash sale', err); }
    finally { setSaving(false); }
  };

  // UUDAI-1: code mới gọi máy chủ qua utils/api.js (LUAT_XAY_APP §3) — không qua pkgApi.
  const loadUuDaiChung = async () => {
    try {
      const data = await api.get('/settings');
      const s = data.data || {};
      setUuDaiChung(Object.fromEntries(LOAI_MA_CHUNG.map(([k]) => [k, s[k] === '0' ? '0' : '1'])));
    } catch (err) { baoLoiTu('tải cách dùng mã giảm', err); }
  };
  const saveUuDaiChung = async () => {
    setSaving(true);
    try {
      await api.put('/settings', { settings: uuDaiChung });
      baoXong('Đã lưu cách dùng mã giảm với giá hạng');
      await loadUuDaiChung();
    } catch (err) { baoLoiTu('lưu cách dùng mã giảm với giá hạng', err); }
    finally { setSaving(false); }
  };
  // Permissions functions
  // ND-API-1: quyền có `nhom` (users.js) → tiêu đề nhóm trước quyền đầu của nhóm, chiếm trọn hàng lưới
  // KHO-SUA-LOAT-1 B1 / B3: quyền có `chi_chu` = dòng chữ (không ô tick); `khong_cho` chứa vai trò → "—" (máy chủ luôn chặn); `luon` chứa vai trò → "luôn"
  // (máy chủ luôn cho) — cùng luật server/kho/quyenKho.js, danh sách ở users.js. Chỉ chủ quán tick / lưu (B4 — máy chủ khoá PUT).
  // QUYEN-RA-1: một bảng theo nhóm (users.js trả danh sách đã xếp nhóm, có mo_ta); mỗi dòng 2 ô Quản lý · Nhân viên, có chữ vai cạnh ô (điện thoại xuống dòng).
  function oQuyen(p, vai, nen) {
    if (p.chi_chu) return <div key={p.key} style={{ padding: '0.5rem 0', fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--phu)', borderBottom: '1px solid var(--vien)' }}>{p.label}</div>;
    const co = (p.khong_cho || []).includes(vai) ? '—' : (p.luon || []).includes(vai) ? 'luôn' : null;
    return (
      <label key={`${vai}-${p.key}`} className="flex flex-center gap-1" style={{ padding: '0.5rem 0.75rem', cursor: co || !isAdmin ? 'default' : 'pointer',
        background: !co && permissions[vai]?.[p.key] ? nen : 'var(--trang)', border: '1px solid var(--vien)', borderRadius: '6px', fontSize: '0.9rem' }}>
        {co ? <b style={{ minWidth: '16px', textAlign: 'center', flexShrink: 0 }}>{co}</b> : <input type="checkbox" checked={permissions[vai]?.[p.key] || false} disabled={!isAdmin}
          onChange={() => togglePermission(vai, p.key)} style={{ width: '16px', height: '16px' }} />}
        <span>{TEN_VAI[vai]}</span>
      </label>
    );
  }
  function tieuDeNhom(p, i) {
    if (!p.nhom || p.nhom === allPerms[i - 1]?.nhom) return null;
    return <div key={`nhom-${p.nhom}`} style={{ fontWeight: 600, marginTop: '1rem' }}>{p.nhom}</div>;
  }
  const togglePermission = (role, perm) => {
    setPermissions({
      ...permissions,
      [role]: { ...permissions[role], [perm]: !permissions[role]?.[perm] }
    });
  };

  const savePermissions = async () => {
    setSaving(true);
    try {
      await usersApi.updatePermissions('manager', permissions.manager);
      await usersApi.updatePermissions('staff', permissions.staff);
      baoXong('Đã lưu phân quyền');
    } catch (err) { baoLoiTu('lưu phân quyền', err); }
    finally { setSaving(false); }
  };

  // User management functions
  const openAddUser = () => {
    setEditingUser(null);
    setUserForm({ username: '', password: '', display_name: '', role: 'staff' });
    setShowUserModal(true);
  };

  const openEditUser = (user) => {
    setEditingUser(user);
    setUserForm({ 
      username: user.username, 
      password: '', 
      display_name: user.display_name, 
      role: user.role 
    });
    setShowUserModal(true);
  };

  const saveUser = async () => {
    setSaving(true);
    try {
      if (editingUser) {
        // Update existing user
        await usersApi.update(editingUser.id, {
          display_name: userForm.display_name,
          role: userForm.role
        });
        baoXong('Đã cập nhật nhân viên');
      } else {
        // Create new user
        if (!userForm.username || !userForm.password) {
          baoLoi('Chưa lưu nhân viên được', 'Vui lòng nhập đầy đủ thông tin');
          setSaving(false);
          return;
        }
        await usersApi.create(userForm);
        baoXong('Đã thêm nhân viên mới');
      }
      setShowUserModal(false);
      loadData();
    } catch (err) { 
      baoLoiTu('lưu nhân viên', err); 
    }
    finally { setSaving(false); }
  };

  const toggleUserActive = async (user) => {
    try {
      await usersApi.update(user.id, { is_active: !user.is_active });
      baoXong(user.is_active ? `Đã vô hiệu hóa nhân viên ${user.display_name || user.username}` : `Đã kích hoạt nhân viên ${user.display_name || user.username}`);
      loadData();
    } catch (err) { baoLoiTu('đổi trạng thái nhân viên', err); }
  };

  const deleteUser = async (user) => {
    if (!confirm(`Xóa vĩnh viễn nhân viên "${user.display_name || user.username}"?\nHành động này không thể hoàn tác.`)) return;
    try {
      await usersApi.delete(user.id);
      baoXong('Đã xóa nhân viên');
      loadData();
    } catch (err) { baoLoiTu('xoá nhân viên', err); }
  };

  const openResetPassword = (user) => {
    setEditingUser(user);
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordModal(true);
  };

  const doiMatKhauMinh = async () => {
    setSaving(true);
    try {
      const loi = await doiMatKhauCuaToi(doiMk);
      if (loi) return baoLoi('Chưa đổi mật khẩu được', loi);
      setDoiMk({ cu: '', moi: '', lai: '' });
      baoXong('Đã đổi mật khẩu của bạn');
    } catch (err) { baoLoiTu('đổi mật khẩu', err); }
    finally { setSaving(false); }
  };

  const resetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      baoLoi('Chưa đặt lại mật khẩu được', 'Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (newPassword !== confirmPassword) {
      baoLoi('Chưa đặt lại mật khẩu được', 'Mật khẩu xác nhận không khớp');
      return;
    }
    setSaving(true);
    try {
      await usersApi.resetPassword(editingUser.id, newPassword);
      baoXong('Đã đặt lại mật khẩu');
      setShowPasswordModal(false);
    } catch (err) { baoLoiTu('đặt lại mật khẩu', err); }
    finally { setSaving(false); }
  };

  // Backup functions
  const downloadBackupAll = async () => {
    setExporting(true);
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetchCoHan('/api/pos/backup/export-all', {
        headers: { 'Authorization': 'Bearer ' + token }
      }, HAN_QUAY.SAO_LUU_MS);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `POS-backup-${ngayVN()}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      baoXong('Đã tải file backup');
    } catch (err) {
      baoLoiTu('tải file sao lưu', err);
    } finally {
      setExporting(false);
    }
  };

  const downloadBackupTable = async (tableName) => {
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetchCoHan(`/api/pos/backup/export/${tableName}`, {
        headers: { 'Authorization': 'Bearer ' + token }
      }, HAN_QUAY.SAO_LUU_MS);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `POS-${tableName}-${ngayVN()}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      baoLoiTu('tải bảng sao lưu', err);
    }
  };

  const handleRestoreFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.xlsx')) {
      baoLoi('Chưa đọc file khôi phục được', 'Vui lòng chọn file .xlsx');
      e.target.value = '';
      return;
    }

    // Preview trước
    try {
      const token = localStorage.getItem('pos_token');
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetchCoHan('/api/pos/backup/preview-restore', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token },
        body: formData
      }, HAN_QUAY.SAO_LUU_MS);   // HAN-CHO-1: đọc cả tệp sao lưu

      const data = await res.json();
      if (data.success) {
        setRestorePreview(data.preview);
        setTomTatSo(data.tom_tat || null);
        setRestoreFile(file);
        setShowRestoreConfirm(true);
      } else {
        baoLoiTu('đọc file khôi phục', data);
      }
    } catch (err) {
      baoLoiTu('đọc file khôi phục', err);
    }
    e.target.value = '';
  };

  // Gửi tệp khôi phục; `pin` chỉ khi khôi phục sổ tiền (KHOIPHUC-1). Hỏng → ném dữ liệu lỗi (HoiPin báo PIN sai ngay dưới ô).
  const guiKhoiPhuc = async (pin) => {
    setRestoring(true);
    try {
      const token = localStorage.getItem('pos_token');
      const formData = new FormData();
      formData.append('file', restoreFile);
      if (pin) formData.append('pin', pin);

      const res = await fetchCoHan('/api/pos/backup/restore', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token },
        body: formData
      }, HAN_QUAY.SAO_LUU_MS);   // HAN-CHO-1: khôi phục = một giao dịch mỗi dòng một câu (khoiPhuc.js) — cùng hạn với sao lưu, không 20 s

      const data = await res.json();
      if (!data.success) throw data;
      const summary = data.results
        .filter(r => r.status === 'restored')
        .map(r => `${r.sheet}: ${r.rows}/${r.total}`)
        .join(', ');
      const s = data.so_sach;   // lệch cũ / cần xem không chặn (chủ quán Q1 = b) — báo để chủ quán mở Đối soát
      const lech = s && (s.so_cu || s.so_can_xem) ? ` Sổ có ${s.so_cu} chỗ lệch cũ, ${s.so_can_xem} chỗ cần xem — xem ở Đối soát.` : '';
      baoXong(`Khôi phục thành công! ${summary}.${lech} Trang sẽ tải lại...`);
      setShowRestoreConfirm(false);
      setTimeout(() => window.location.reload(), lech ? 8000 : 3000);
    } finally {
      setRestoring(false);
    }
  };

  const confirmRestore = async () => {
    if (!restoreFile) return;
    if (tomTatSo) { setHoiPinSo(true); return; }   // sổ tiền: hỏi PIN chủ quán rồi mới gửi
    try { await guiKhoiPhuc(null); } catch (err) { baoLoiTu('khôi phục dữ liệu', err); }
  };

  return (
    <>
      <header className="page-header"><div className="tieu-de-hang"><NutLui den="/quan-ly" ten="Cài đặt" /><TieuDeMan icon={IconCaiDat} ten={TEN_THE[tab] || 'Chưa có mục nào'} /></div></header>
      <div className="page-content">
        {['loyalty', 'rewards', 'signup'].includes(tab) && (   // GIAO-DIEN-2: Điểm & quà gồm ba thẻ; hai thẻ kia không có nút riêng ở Quản lý
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            {[['loyalty', 'Điểm thưởng', 'manage_promotions'], ['rewards', 'Kho quà', 'manage_promotions'], ['signup', 'Quà khách mới', 'manage_settings']]
              .filter(([t, , q]) => t !== tab && hasPermission(q))
              .map(([t, ten]) => <button key={t} className="btn btn-outline" onClick={() => moThe(t)}>{ten}</button>)}
          </div>
        )}
        {/* CHU-KHACH-1: lối vào Chữ gửi khách từ các thẻ có chữ khách đọc (nút ở trang Quản lý: chờ thêm vào QuanLy/menu.js) */}
        {['gioHoatDong', 'manKhach', 'appKh', 'danhGia'].includes(tab) && hasPermission('sua_chu_khach') && (
          <button className="btn btn-outline" style={{ marginBottom: '0.75rem' }} onClick={() => moThe('chuKhach')}>Chữ gửi khách (bill, tem, chuyển khoản, màn khách) →</button>
        )}

        <div className="card">
          {!loading && tab === 'appKh' && <CongTacXoaTK />}   {/* XOA-TK-1: công tắc xoá tài khoản — đứng trên thẻ App khách hàng */}
          {loading ? <div className="loading">Đang tải...</div> : !tab ? <div style={{ color: 'var(--phu)' }}>Bạn chưa được giao việc nào ở đây.</div> : tab === 'packages' ? (
            /* TAB GÓI SẢN PHẨM */
            <>
              <div className="flex flex-between mb-2">
                <div>
                  <div className="card-title" style={{ margin: 0, color: 'var(--lam)' }}><Package className="ic" size="1em" /> Template gói sản phẩm</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--phu)', marginTop: 2 }}>Chỉ cần tên + giá. Số lượng SP đặt linh hoạt khi bán.</div>
                </div>
                <button className="btn btn-primary" onClick={() => openPkgModal()} style={{ background: 'var(--lam)' }}>
                  <Plus size={16} /> Thêm gói
                </button>
              </div>
              {packages.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--phu)' }}>Chưa có gói nào.</div>
              ) : (
                <div className="table-responsive">
                <table className="table">
                  <thead><tr><th>Mã</th><th>Tên gói</th><th>SL SP</th><th>Giá bán</th><th>TT</th><th></th></tr></thead>
                  <tbody>
                    {packages.map(pkg => {
                      const locked = pkg.active_users > 0;
                      return (
                      <tr key={pkg.id} style={{ opacity: pkg.is_active ? 1 : 0.5 }}>
                        <td><strong style={{ color: 'var(--lam)' }}>{pkg.code}</strong></td>
                        <td>
                          <Link style={{ color: 'inherit' }} to={`/reports?tab=packages&goi=${pkg.id}`}>{pkg.name}</Link>{/* GOI-2 (Q5.1): bấm tên → Báo cáo lọc gói */}
                          {locked && <Link to={`/reports?tab=packages&goi=${pkg.id}`} style={{ fontSize: '0.7rem', marginLeft: '0.25rem', color: 'var(--vang-dam)' }}><Lock className="ic" size="1em" /> {pkg.active_users} KH</Link>}
                        </td>
                        <td><span style={{ background: 'var(--lam-nhat)', color: 'var(--lam)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 600, fontSize: '0.8rem' }}>{pkg.total_qty || '-'}</span></td>
                        <td><strong style={{ color: 'var(--lam)' }}>{(pkg.price || 0).toLocaleString()}đ</strong></td>
                        <td>
                          <span onClick={() => togglePkg(pkg)} style={{ cursor: 'pointer', padding: '0.25rem 0.5rem', borderRadius: '4px', background: pkg.is_active ? 'var(--luc-nhat)' : 'var(--kem)', color: pkg.is_active ? 'var(--luc)' : 'var(--phu)', fontSize: '0.85rem' }}>
                            {pkg.is_active ? 'Đang bán' : 'Ngừng bán'}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', marginRight: '0.25rem' }}
                            onClick={() => { if (locked) { baoLoi('Chưa sửa gói được', `${pkg.active_users} KH đang dùng gói — không sửa được. Tạo gói mới!`); return; } openPkgModal(pkg); }}>
                            {locked ? <Lock size={14} /> : <Edit2 size={14} />}
                          </button>
                          <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', color: 'var(--do)' }} onClick={() => deletePkg(pkg)}><Trash2 size={14} /></button>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
                </div>
              )}
              {showPkgModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
                  <div style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '420px', overflow: 'hidden' }}>
                    <div style={{ padding: '1rem 1.5rem', background: 'var(--lam)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0 }}>{editingPkg ? 'Sửa gói' : 'Thêm gói mới'}</h3>
                      <button onClick={() => setShowPkgModal(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
                    </div>
                    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div><label style={{ fontSize: '0.85rem', fontWeight: 500, display: 'block', marginBottom: '0.25rem' }}>Mã gói *</label>
                        <input className="input" placeholder="VD: PKG-DETOX30" value={pkgForm.code} onChange={e => setPkgForm({ ...pkgForm, code: e.target.value.toUpperCase() })} disabled={!!editingPkg} /></div>
                      <div><label style={{ fontSize: '0.85rem', fontWeight: 500, display: 'block', marginBottom: '0.25rem' }}>Tên gói *</label>
                        <input className="input" placeholder="VD: Gói Detox 30 ngày" value={pkgForm.name} onChange={e => setPkgForm({ ...pkgForm, name: e.target.value })} /></div>
                      <div><label style={{ fontSize: '0.85rem', fontWeight: 500, display: 'block', marginBottom: '0.25rem' }}>Mô tả</label>
                        <input className="input" placeholder="Mô tả ngắn" value={pkgForm.description} onChange={e => setPkgForm({ ...pkgForm, description: e.target.value })} /></div>
                      <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <div style={{ flex: 2 }}><label style={{ fontSize: '0.85rem', fontWeight: 500, display: 'block', marginBottom: '0.25rem' }}>Giá bán (VND)</label>
                          <input className="input" type="number" min="0" value={pkgForm.price} onChange={e => setPkgForm({ ...pkgForm, price: e.target.value })} /></div>
                        <div style={{ flex: 1 }}><label style={{ fontSize: '0.85rem', fontWeight: 500, display: 'block', marginBottom: '0.25rem' }}>Tổng SL SP</label>
                          <input className="input" type="number" min="1" value={pkgForm.total_qty} readOnly={pkgForm.package_items.length > 0} onChange={e => setPkgForm({ ...pkgForm, total_qty: e.target.value })} /></div>
                        <div style={{ flex: 1 }}><label style={{ fontSize: '0.85rem', fontWeight: 500, display: 'block', marginBottom: '0.25rem' }}>ĐVT</label>
                          <input className="input" value={pkgForm.unit} onChange={e => setPkgForm({ ...pkgForm, unit: e.target.value })} /></div>
                      </div>
                      {/* SP trong gói */}
                      <div>
                        <label style={{ fontSize: '0.85rem', fontWeight: 500, display: 'block', marginBottom: '0.25rem' }}>SP trong gói (chọn + nhập SL)</label>
                        <div style={{ maxHeight: '200px', overflow: 'auto', border: '1px solid var(--vien)', borderRadius: '8px', padding: '0.5rem' }}>
                          {allProducts.filter(p => p.price > 0).map(p => {
                            const key = `${p.sx_product_type}_${p.sx_product_id}`;
                            const existing = pkgForm.package_items.find(i => `${i.sx_product_type}_${i.sx_product_id}` === key);
                            return (
                              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0', borderBottom: '1px solid var(--kem)' }}>
                                <input type="checkbox" checked={!!existing}
                                  onChange={e => {
                                    if (e.target.checked) {
                                      doiLoai([...pkgForm.package_items, { sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, code: p.code, name: p.name, qty: 0 }]);
                                    } else {
                                      doiLoai(pkgForm.package_items.filter(i => `${i.sx_product_type}_${i.sx_product_id}` !== key));
                                    }
                                  }} />
                                <span style={{ flex: 1, fontSize: '0.8rem' }}>{p.icon} {p.code} — {p.name}</span>
                                {existing && (
                                  <input type="number" min="0" value={existing.qty || ''} placeholder="SL"
                                    onChange={e => doiLoai(pkgForm.package_items.map(i => `${i.sx_product_type}_${i.sx_product_id}` === key ? { ...i, qty: parseInt(e.target.value) || 0 } : i))}
                                    style={{ width: '55px', padding: '2px 4px', borderRadius: 4, border: '1px solid var(--lam-nhat)', fontSize: '0.8rem', textAlign: 'center' }} />
                                )}
                              </div>
                            );
                          })}
                          {allProducts.length === 0 && (loiSP ? <ThuLai loi={loiSP} onThuLai={taiSP} /> : <div style={{ textAlign: 'center', color: 'var(--phu)', padding: '0.5rem', fontSize: '0.8rem' }}>Đang tải SP...</div>)}
                        </div>
                        {pkgForm.package_items.length > 0 && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--lam)', marginTop: '0.25rem' }}>
                            {pkgForm.package_items.filter(i => i.qty > 0).length} SP · Tổng từ items: {pkgForm.package_items.reduce((s, i) => s + (i.qty || 0), 0)}
                          </div>
                        )}
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                        <input type="checkbox" checked={pkgForm.is_active} onChange={e => setPkgForm({ ...pkgForm, is_active: e.target.checked })} /> Đang bán
                      </label>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', padding: '1rem 1.5rem', borderTop: '1px solid var(--vien)', background: 'var(--kem)' }}>
                      <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowPkgModal(false)}>Hủy</button>
                      <button className="btn btn-primary" style={{ flex: 2, background: 'var(--lam)' }} onClick={savePkg} disabled={saving}>
                        <Save size={16} /> {saving ? 'Đang lưu...' : (editingPkg ? 'Cập nhật' : 'Thêm gói')}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : tab === 'users' ? (
            /* TAB NHÂN VIÊN */
            <>
              <div className="flex flex-between mb-2">
                <div className="card-title" style={{ margin: 0 }}>Quản lý nhân viên</div>
                <button className="btn btn-primary" onClick={openAddUser}>
                  <Plus size={16} /> Thêm nhân viên
                </button>
              </div>
              <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tên đăng nhập</th>
                    <th>Tên hiển thị</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Đăng nhập cuối</th>
                    <th style={{ textAlign: 'center' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => { const anNut = anNutTaiKhoan(u, toi, isAdmin); const anSua = anNutSua(u, toi, isAdmin); return (
                    <tr key={u.id}>
                      <td><strong>{u.username}</strong></td>
                      <td>{u.display_name}</td>
                      <td>
                        <span className={`badge ${u.role === 'owner' ? 'badge-warning' : u.role === 'manager' ? 'badge-info' : 'badge-info'}`}>
                          {TEN_VAI[u.role] || u.role}
                        </span>
                      </td>
                      <td>
                        {u.is_active ? 
                          <span className="badge badge-success">Hoạt động</span> : 
                          <span className="badge badge-danger">Vô hiệu</span>
                        }
                      </td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--phu)' }}>
                        {u.last_login ? hienNgayGio(u.last_login) : 'Chưa đăng nhập'}
                      </td>
                      <td>
                        {u.role === 'owner' && !isAdmin ? <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--phu)' }}>Chỉ chủ quán sửa</div> : (
                        <div className="flex gap-1" style={{ justifyContent: 'center' }}>
                          {!anSua && <button
                            className="btn btn-sm btn-outline"
                            title="Sửa"
                            onClick={() => openEditUser(u)}
                          >
                            <Edit2 size={14} />
                          </button>}
                          {!anNut && <button
                            className="btn btn-sm btn-outline"
                            title="Đổi mật khẩu"
                            onClick={() => openResetPassword(u)}
                          >
                            <Key size={14} />
                          </button>}
                          {!anNut && <button
                            className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-success'}`}
                            title={u.is_active ? 'Vô hiệu hóa' : 'Kích hoạt'}
                            onClick={() => toggleUserActive(u)}
                            disabled={u.role === 'owner' && users.filter(x => x.role === 'owner' && x.is_active).length <= 1}
                          >
                            {u.is_active ? <Ban size={14} /> : <Check size={14} />}
                          </button>}
                          {!anNut && <button
                            className="btn btn-sm btn-outline"
                            title="Xóa vĩnh viễn"
                            style={{ color: 'var(--do)' }}
                            onClick={() => deleteUser(u)}
                            disabled={u.role === 'owner' && users.filter(x => x.role === 'owner').length <= 1}
                          >
                            <Trash2 size={14} />
                          </button>}
                        </div>)}
                      </td>
                    </tr>
                  ); })}
                </tbody>
              </table>
              </div>
              <div className="card-title" style={{ marginTop: '1.5rem' }}>Đổi mật khẩu của tôi</div>
              <div className="flex gap-1" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
                {[['cu', 'Mật khẩu cũ'], ['moi', 'Mật khẩu mới'], ['lai', 'Gõ lại mật khẩu mới']].map(([k, nhan]) => (
                  <div className="form-group" key={k} style={{ margin: 0 }}>
                    <label>{nhan}</label>
                    <input type="password" className="input" autoComplete={k === 'cu' ? 'current-password' : 'new-password'}
                      value={doiMk[k]} onChange={e => setDoiMk({ ...doiMk, [k]: e.target.value })} />
                  </div>
                ))}
                <button className="btn btn-primary" onClick={doiMatKhauMinh} disabled={saving}>
                  <Key size={16} /> Đổi mật khẩu
                </button>
              </div>
            </>
          ) : tab === 'permissions' ? (
            /* TAB PHÂN QUYỀN */
            <>
              <div className="flex flex-between mb-2">
                <div className="card-title" style={{ margin: 0 }}>Ai được làm gì</div>
                {isAdmin ? <button className="btn btn-primary" onClick={savePermissions} disabled={saving}>
                  <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu'}
                </button> : <span style={{ color: 'var(--phu)', fontSize: '0.9rem' }}>Chỉ chủ quán lưu được</span>}
              </div>
              <p style={{ color: 'var(--phu)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                Chủ quán luôn làm được mọi việc. Tick cho Quản lý và Nhân viên.
              </p>
              <div>
                {allPerms.map((p, i) => [tieuDeNhom(p, i), p.chi_chu ? oQuyen(p) : (
                  <div key={p.key} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0', borderBottom: '1px solid var(--vien)' }}>
                    <div style={{ flex: '1 1 240px' }}>
                      <div>{p.label}</div>
                      {p.mo_ta && <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>{p.mo_ta}</div>}
                    </div>
                    {oQuyen(p, 'manager', 'var(--vang-nhat)')}
                    {oQuyen(p, 'staff', 'var(--luc-nhat)')}
                  </div>
                )])}
              </div>
            </>
          ) : tab === 'backup' ? (
            /* TAB SAO LƯU */
            <>
              <div className="card-title"><Database className="ic" size="1em" /> Sao lưu & Khôi phục (Excel)</div>

              {backupInfo?.error && (
                <div style={{ background: 'var(--do-nhat)', color: 'var(--do)', padding: '0.75rem 1rem', borderRadius: 8, marginBottom: '1rem', fontSize: 13.5 }}>
                  <Lock className="ic" size="1em" /> {backupInfo.error}
                </div>
              )}

              {/* Thống kê bảng */}
              {backupInfo && backupInfo.tables && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ 
                    background: 'var(--luc-nhat)', 
                    padding: '0.75rem 1rem', 
                    borderRadius: '8px', 
                    marginBottom: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}>
                    <span><Database className="ic" size="1em" /> Turso Cloud • <strong>{backupInfo.totalRows}</strong> dòng dữ liệu</span>
                    {isAdmin ? <button 
                      className="btn btn-primary"
                      onClick={downloadBackupAll}
                      disabled={exporting}
                      style={{ fontSize: '0.85rem' }}
                    >
                      {exporting ? 'Đang xuất...' : <><Download className="ic" size="1em" /> Tải tất cả (.xlsx)</>}
                    </button> : <span style={{ fontSize: '0.85rem', color: 'var(--phu)' }}>Chỉ chủ quán tải / khôi phục được</span>}   {/* QUYEN-RA-1 L3 */}
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table className="table" style={{ fontSize: '0.9rem' }}>
                      <thead>
                        <tr>
                          <th>Bảng</th>
                          <th style={{ textAlign: 'right' }}>Số dòng</th>
                          {isAdmin && <th style={{ width: '100px', textAlign: 'center' }}>Tải về</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {backupInfo.tables.map(t => (
                          <tr key={t.name}>
                            <td>
                              <div style={{ fontWeight: '500' }}>{t.label}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>{t.name}</div>
                            </td>
                            <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{t.count}</td>
                            {isAdmin && <td style={{ textAlign: 'center' }}>
                              <button
                                onClick={() => downloadBackupTable(t.name)}
                                style={{
                                  background: 'none',
                                  border: '1px solid var(--vien)',
                                  borderRadius: '4px',
                                  padding: '4px 8px',
                                  cursor: 'pointer',
                                  fontSize: '0.8rem'
                                }}
                              >
                                <Download className="ic" size="1em" /> xlsx
                              </button>
                            </td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Khôi phục — chỉ chủ quán (QUYEN-RA-1 L3) */}
              {isAdmin && <div style={{ 
                background: 'var(--vang-nhat)', 
                padding: '1rem', 
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                <strong><TriangleAlert className="ic" size="1em" /> Khôi phục từ file Excel</strong>
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: 'var(--phu)' }}>
                  Upload file .xlsx đã backup trước đó. Dữ liệu hiện tại sẽ bị ghi đè.
                </p>
                <label className="btn btn-outline" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Upload size={16} /> Chọn file .xlsx để khôi phục
                  <input 
                    type="file" 
                    accept=".xlsx" 
                    style={{ display: 'none' }} 
                    onChange={handleRestoreFile}
                    disabled={restoring}
                  />
                </label>
              </div>}

              {/* Hướng dẫn */}
              <div style={{ 
                padding: '1rem', 
                background: 'var(--kem)', 
                borderRadius: '8px',
                fontSize: '0.9rem'
              }}>
                <strong><Lightbulb className="ic" size="1em" /> Hướng dẫn:</strong>
                <ul style={{ margin: '0.5rem 0 0 1rem', padding: 0 }}>
                  <li>Nên backup định kỳ mỗi ngày</li>
                  <li>"Tải tất cả" → 1 file Excel chứa toàn bộ data</li>
                  <li>Tải từng bảng để kiểm tra hoặc chỉnh sửa riêng</li>
                  <li>Khôi phục: upload file đã tải → xem preview → xác nhận</li>
                  <li>Tiếng của quán không nằm trong sao lưu — mất thì tải lại</li>   {/* AM-THANH-1 */}
                </ul>
              </div>
              {isAdmin && <KhoaSaoLuuPos />}   {/* SAOLUU-DEM-1: sao lưu tự động lên Google Drive — chỉ chủ quán */}
            </>
          ) : tab === 'loyalty' ? (
            /* TAB ĐIỂM THƯỞNG (LOY-1) */
            <>
              <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Gift className="ic" size="1em" /> Điểm thưởng</div>
              <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 1rem' }}>
                Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid var(--vien)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Bật tích điểm</div>
                  <div style={{ fontSize: 12, color: 'var(--phu)' }}>Tắt thì đơn không cộng điểm</div>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox"
                    checked={loyalty.loyalty_enabled === 'true' || loyalty.loyalty_enabled === true}
                    onChange={e => setLoyalty({ ...loyalty, loyalty_enabled: e.target.checked ? 'true' : 'false' })} />
                  <span>{(loyalty.loyalty_enabled === 'true' || loyalty.loyalty_enabled === true) ? 'Đang bật' : 'Đang tắt'}</span>
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid var(--vien)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Bao nhiêu tiền = 1 điểm</div>
                  <div style={{ fontSize: 12, color: 'var(--phu)' }}>Mặc định 10.000đ</div>
                </div>
                <input type="number" className="input" style={{ width: 140, textAlign: 'right' }} min="1000" step="1000"
                  value={loyalty.loyalty_earn_per_amount}
                  onChange={e => setLoyalty({ ...loyalty, loyalty_earn_per_amount: e.target.value })} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid var(--vien)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Hạn điểm</div>
                  <div style={{ fontSize: 12, color: 'var(--phu)' }}>Cuốn chiếu theo quý: điểm tích quý nào → hết hạn đầu quý đó năm sau</div>
                </div>
                <select className="input" style={{ width: 180 }}
                  value={loyalty.loyalty_expiry_mode}
                  onChange={e => setLoyalty({ ...loyalty, loyalty_expiry_mode: e.target.value })}>
                  <option value="none">Không hết hạn</option>
                  <option value="quarter">Cuốn chiếu theo quý</option>
                </select>
              </div>

              {isAdmin && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '0.75rem 0', borderTop: '1px solid var(--vien)' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>Tặng tay tối đa (điểm mỗi lần)</div>
                    <div style={{ fontSize: 12, color: 'var(--phu)' }}>Khách › Tặng: số điểm lớn nhất mỗi lần tặng — chỉ chủ quán đổi</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input type="number" className="input" style={{ width: 100 }} min="1" step="1" value={tranTang} onChange={e => setTranTang(e.target.value)} />
                    <button className="btn btn-outline" onClick={luuTranTang} disabled={saving}><Save size={14} /> Lưu</button>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid var(--vien)', opacity: 0.55 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Món trị liệu nhân đôi ×2</div>
                  <div style={{ fontSize: 12, color: 'var(--phu)' }}>Để sau — bật khi có app</div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--phu)', background: 'var(--kem)', padding: '4px 10px', borderRadius: 6 }}>Chưa bật</span>
              </div>

              {hasPermission('manage_settings') && <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>   {/* QUYEN-RA-1 Q5: lưu qua PUT /settings */}
                <button className="btn btn-primary" onClick={saveLoyalty} disabled={saving}>
                  <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>}
              {!hasPermission('manage_settings') && <div style={{ fontSize: 13, color: 'var(--phu)', marginTop: '0.5rem' }}>Nút Lưu phần này cần thêm quyền "Cài đặt quán".</div>}
              <TichDiem />
              <QuaChaoMung />
              <MauVoucher />
              <GioiThieu />
            </>
          ) : tab === 'signup' ? (
            /* TAB ƯU ĐÃI KHÁCH MỚI (Bước 4) */
            <>
              {/* ═══ POS-NHANDIEM-UI-v1 · Nhân điểm từ mã bill ═══════════════════
                  Đặt TRƯỚC khối voucher vì đây là chương trình chính từ 18.09.
                  Hai chương trình dùng CHUNG một mã in trên bill nhưng độc lập
                  nhau — bật tắt riêng, lưu riêng. */}
              <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Star className="ic" size="1em" /> Nhân điểm từ mã bill</div>
              <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 1rem' }}>
                Khách chưa cho số điện thoại thì đơn đó không được tính điểm. Mã in trên bill cho phép
                khách tạo tài khoản sau và nhận điểm của chính đơn vừa mua, nhân theo hệ số bên dưới.
                <br />
                <b>Hai loại hạn khác nhau:</b> hạn của MÃ là số giờ kể từ lúc in bill · điểm sau khi đã
                vào tài khoản thì sống theo cấu hình ở thẻ "Điểm thưởng", giống hệt điểm mua hàng.
              </p>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={nhanDiemCfg.nhandiem_enabled === '1'}
                  onChange={e => setNhanDiemCfg({ ...nhanDiemCfg, nhandiem_enabled: e.target.checked ? '1' : '0' })}
                />
                Bật chương trình nhân điểm
              </label>

              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
                <div style={{ minWidth: 150 }}>
                  <p style={{ fontSize: 13, color: 'var(--phu)', margin: '0 0 6px' }}>Hệ số nhân</p>
                  <input
                    className="input" type="number" min="1" step="1"
                    value={nhanDiemCfg.nhandiem_he_so}
                    onChange={e => setNhanDiemCfg({ ...nhanDiemCfg, nhandiem_he_so: e.target.value })}
                  />
                  <p style={{ fontSize: 12, color: 'var(--phu)', margin: '4px 0 0' }}>2 = gấp đôi · 3 = gấp ba</p>
                </div>
                <div style={{ minWidth: 150 }}>
                  <p style={{ fontSize: 13, color: 'var(--phu)', margin: '0 0 6px' }}>Hạn của mã (giờ)</p>
                  <input
                    className="input" type="number" min="1" step="1"
                    value={nhanDiemCfg.nhandiem_han_gio}
                    onChange={e => setNhanDiemCfg({ ...nhanDiemCfg, nhandiem_han_gio: e.target.value })}
                  />
                  <p style={{ fontSize: 12, color: 'var(--phu)', margin: '4px 0 0' }}>24 = một ngày · 168 = một tuần</p>
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={nhanDiemCfg.nhandiem_chi_lan_dau === '1'}
                  onChange={e => setNhanDiemCfg({ ...nhanDiemCfg, nhandiem_chi_lan_dau: e.target.checked ? '1' : '0' })}
                />
                Mỗi số điện thoại chỉ nhận một lần
                <span style={{ fontSize: 12, color: 'var(--phu)' }}>— bỏ tick để chạy chương trình cho mọi lần mua</span>
              </label>

              <button className="btn btn-primary" onClick={saveNhanDiemCfg} disabled={saving}
                style={{ marginBottom: 28 }}>
                {saving ? 'Đang lưu...' : 'Lưu cấu hình nhân điểm'}
              </button>

              <div style={{ borderTop: '1px solid var(--vien)', marginBottom: 20 }} />

              <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Target className="ic" size="1em" /> Mã giảm giá khách mới (chương trình cũ — đã tắt)</div>
              <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 1rem' }}>
                Mã in trên bill nay chỉ để khách nhập trong App nhận điểm + tiền thừa. Chương trình đổi mã lấy phiếu giảm giá đã TẮT
                (không bật lại ở đây); phần dưới giữ để xem / dọn dữ liệu cũ.
              </p>

              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 13, color: 'var(--phu)', margin: '0 0 6px' }}>Kiểu khuyến mãi</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className={`btn ${signupCfg.signup_scope === 'order' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setSignupCfg({ ...signupCfg, signup_scope: 'order' })}
                  >
                    Giảm cả đơn
                  </button>
                  <button
                    type="button"
                    className={`btn ${signupCfg.signup_scope === 'item' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setSignupCfg({ ...signupCfg, signup_scope: 'item' })}
                  >
                    Giảm 1 món
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16, maxWidth: 480 }}>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--phu)' }}>Loại giảm</label>
                  <select
                    className="input"
                    value={signupCfg.signup_discount_type}
                    onChange={e => setSignupCfg({ ...signupCfg, signup_discount_type: e.target.value })}
                  >
                    <option value="fixed">Số tiền cố định</option>
                    <option value="percent">Phần trăm</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--phu)' }}>
                    Giá trị giảm {signupCfg.signup_discount_type === 'percent' ? '(%)' : '(đ)'}
                  </label>
                  <input
                    className="input"
                    type="number"
                    value={signupCfg.signup_discount_value}
                    onChange={e => setSignupCfg({ ...signupCfg, signup_discount_value: e.target.value })}
                  />
                </div>
                {signupCfg.signup_scope === 'order' && (
                  <div>
                    <label style={{ fontSize: 12, color: 'var(--phu)' }}>Đơn tối thiểu (đ)</label>
                    <input
                      className="input"
                      type="number"
                      value={signupCfg.signup_min_order}
                      onChange={e => setSignupCfg({ ...signupCfg, signup_min_order: e.target.value })}
                    />
                  </div>
                )}
                <div>
                  <label style={{ fontSize: 12, color: 'var(--phu)' }}>Hạn dùng voucher sau khi đổi (ngày)</label>
                  <input
                    className="input"
                    type="number"
                    value={signupCfg.signup_voucher_valid_days}
                    onChange={e => setSignupCfg({ ...signupCfg, signup_voucher_valid_days: e.target.value })}
                  />
                </div>
              </div>

              {signupCfg.signup_scope === 'item' && (
                <div style={{ marginBottom: 16, maxWidth: 480 }}>
                  <p style={{ fontSize: 13, color: 'var(--phu)', margin: '0 0 6px' }}>
                    Nhóm sản phẩm được áp ({signupGroupMembers.size} món đã chọn) — tick trong danh sách bên dưới
                  </p>
                  <div style={{ maxHeight: 240, overflowY: 'auto', border: '1px solid var(--vien)', borderRadius: 8, padding: 8 }}>
                    {products.map(p => {
                      const uid = getUniqueId(p);
                      return (
                        <label key={uid} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', fontSize: 13 }}>
                          <input
                            type="checkbox"
                            checked={signupGroupMembers.has(uid)}
                            onChange={() => toggleSignupGroupMember(uid)}
                          />
                          {p.name} <span style={{ color: 'var(--phu)' }}>({(p.price || 0).toLocaleString('vi-VN')}đ)</span>
                        </label>
                      );
                    })}
                  </div>
                  <button className="btn btn-secondary" style={{ marginTop: 8 }} onClick={saveSignupGroup} disabled={savingSignupGroup}>
                    <Save size={16} /> {savingSignupGroup ? 'Đang lưu...' : 'Lưu nhóm sản phẩm'}
                  </button>
                </div>
              )}

              <button className="btn btn-primary" onClick={saveSignupCfg} disabled={saving}>
                <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu cấu hình'}
              </button>

              {/* Danh sách SĐT đã claim — xem trực tiếp, phục vụ đối soát/marketing sau này */}
              <div style={{ marginTop: 24, borderTop: '1px solid var(--vien)', paddingTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div className="card-title" style={{ margin: 0, fontSize: 15 }}>
                    <ClipboardList className="ic" size="1em" /> SĐT đã nhận ưu đãi ({claimedSignupCodes.length})
                  </div>
                  <button className="btn btn-outline" style={{ fontSize: 12, padding: '4px 10px' }} onClick={loadClaimedSignupCodes}>
                    <RefreshCw className="ic" size="1em" /> Làm mới
                  </button>
                </div>
                <p style={{ fontSize: 12, color: 'var(--phu)', margin: '0 0 8px' }}>
                  Mỗi SĐT chỉ claim được 1 lần trong đời — dùng nút "Hoàn tác" bên dưới để dọn dữ liệu
                  test (SĐT bịa lúc thử nghiệm), tránh chiếm mất suất claim thật của khách sau này.
                </p>
                {claimedSignupCodes.length === 0 ? (
                  <p style={{ fontSize: 13, color: 'var(--phu)' }}>Chưa có ai claim.</p>
                ) : (
                  <div style={{ maxHeight: 320, overflowY: 'auto', border: '1px solid var(--vien)', borderRadius: 8 }}>
                    <table className="table" style={{ fontSize: 13 }}>
                      <thead>
                        <tr>
                          <th>SĐT</th>
                          <th>Mã</th>
                          <th>Claim lúc</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {claimedSignupCodes.map(row => (
                          <tr key={row.id}>
                            <td style={{ fontWeight: 600 }}>{row.claimed_phone}</td>
                            <td><code>{row.code}</code></td>
                            <td style={{ color: 'var(--phu)' }}>{row.claimed_at}</td>
                            <td>
                              <button
                                className="btn btn-outline"
                                style={{ fontSize: 11, padding: '2px 8px', color: 'var(--do)', borderColor: 'var(--do)' }}
                                onClick={() => resetSignupClaim(row)}
                                disabled={resettingSignupId === row.id}
                              >
                                {resettingSignupId === row.id ? '...' : 'Hoàn tác'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : tab === 'rewards' ? (
            /* TAB KHO QUÀ (LOY-2a) */
            <>
              <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Ticket className="ic" size="1em" /> Kho quà đổi điểm</div>
              <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 1rem' }}>
                Danh sách "bao nhiêu điểm đổi được gì". Phiếu giảm giá: khách đổi trên App hoặc ở quầy. Quà hiện vật (ly, túi…): chỉ đổi ở quầy, khách nhập PIN; ghi số "Còn".
              </p>

              {/* form thêm quà */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end', padding: '0.75rem', background: 'var(--kem)', borderRadius: 8, marginBottom: '1rem' }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--phu)', marginBottom: 2 }}>Loại quà</div>
                  <select className="input" style={{ width: 140 }}
                    value={rewardForm.loai} onChange={e => setRewardForm({ ...rewardForm, loai: e.target.value })}>
                    <option value="voucher">Phiếu giảm giá</option>
                    <option value="hien_vat">Quà hiện vật</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--phu)', marginBottom: 2 }}>Tên quà</div>
                  <input className="input" style={{ width: 170 }} placeholder="Phiếu giảm 20k"
                    value={rewardForm.name} onChange={e => setRewardForm({ ...rewardForm, name: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--phu)', marginBottom: 2 }}>Giá (điểm)</div>
                  <input type="number" className="input" style={{ width: 90, textAlign: 'right' }} min="1"
                    value={rewardForm.points_cost} onChange={e => setRewardForm({ ...rewardForm, points_cost: e.target.value })} />
                </div>
                {rewardForm.loai !== 'hien_vat' && (
                <>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--phu)', marginBottom: 2 }}>Loại giảm</div>
                  <select className="input" style={{ width: 120 }}
                    value={rewardForm.discount_type} onChange={e => setRewardForm({ ...rewardForm, discount_type: e.target.value })}>
                    <option value="fixed">Số tiền (đ)</option>
                    <option value="percent">Phần trăm (%)</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--phu)', marginBottom: 2 }}>Trị giá</div>
                  <input type="number" className="input" style={{ width: 90, textAlign: 'right' }} min="1"
                    value={rewardForm.discount_value} onChange={e => setRewardForm({ ...rewardForm, discount_value: e.target.value })} />
                </div>
                {rewardForm.discount_type === 'percent' && (
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--phu)', marginBottom: 2 }}>Giảm tối đa (đ)</div>
                    <input type="number" className="input" style={{ width: 100, textAlign: 'right' }} min="0" placeholder="0 = không giới hạn"
                      value={rewardForm.max_discount} onChange={e => setRewardForm({ ...rewardForm, max_discount: e.target.value })} />
                  </div>
                )}
                </>
                )}
                {rewardForm.loai === 'hien_vat' && (
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--phu)', marginBottom: 2 }}>Còn (cái)</div>
                    <input type="number" className="input" style={{ width: 80, textAlign: 'right' }} min="0" step="1"
                      value={rewardForm.con} onChange={e => setRewardForm({ ...rewardForm, con: e.target.value })} />
                  </div>
                )}
                <div>
                  <div style={{ fontSize: 12, color: 'var(--phu)', marginBottom: 2 }}>Hạn (ngày)</div>
                  <input type="number" className="input" style={{ width: 80, textAlign: 'right' }} min="1"
                    value={rewardForm.valid_days} onChange={e => setRewardForm({ ...rewardForm, valid_days: e.target.value })} />
                </div>
                <button className="btn btn-primary" onClick={addReward} disabled={saving}>
                  <Plus size={16} /> Thêm
                </button>
              </div>

              {/* danh sách quà */}
              {rewards.length === 0 ? (
                <p style={{ color: 'var(--phu)', fontSize: 13 }}>Chưa có quà nào. Thêm ở trên.</p>
              ) : (
                <>
                <div className="kho-nho" style={{ margin: '0 0 0.5rem' }}>Ảnh quà (ô tròn trước tên) — khách thấy trong mục Đổi quà trên web</div>{/* ANH-APP-1: nói rõ ảnh hiện ở đâu — đứng NGOÀI khung cuộn ngang của bảng */}
                <div className="table-responsive">
                <table className="table" style={{ width: '100%', fontSize: 13 }}>
                  <thead>
                    <tr style={{ color: 'var(--phu)', textAlign: 'left' }}>
                      <th style={{ padding: '6px 8px' }}>Tên quà</th>
                      <th style={{ padding: '6px 8px' }}>Loại</th>
                      <th style={{ padding: '6px 8px', textAlign: 'right' }}>Giá điểm</th>
                      <th style={{ padding: '6px 8px' }}>Ưu đãi</th>
                      <th style={{ padding: '6px 8px', textAlign: 'center' }}>Còn</th>
                      <th style={{ padding: '6px 8px', textAlign: 'center' }}>Hạn</th>
                      <th style={{ padding: '6px 8px', textAlign: 'center' }}>Trạng thái</th>
                      <th style={{ padding: '6px 8px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rewards.map(r => (
                      <tr key={r.id} style={{ borderTop: '1px solid var(--vien)', opacity: r.is_active ? 1 : 0.5 }}>
                        <td style={{ padding: '8px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <OAnhThe api={anhTheApi} loai="qua" ma={r.id} anh={r.anh} ten={r.name} laChu={toi?.role === 'owner'}
                              onDoi={(a) => setRewards((ds) => ds.map((x) => (x.id === r.id ? { ...x, anh: a } : x)))} layTep={api.taiTep} />{r.name}
                          </span>
                        </td>
                        <td style={{ padding: '8px' }}>{r.loai === 'hien_vat' ? 'Hiện vật' : 'Phiếu giảm'}</td>
                        <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>{r.points_cost} đ</td>
                        <td style={{ padding: '8px' }}>
                          {r.loai === 'hien_vat' ? 'Đổi tại quầy'
                            : r.discount_type === 'percent'
                            ? `Giảm ${r.discount_value}%`
                            : `Giảm ${Number(r.discount_value).toLocaleString('vi-VN')}đ`}
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          {r.loai === 'hien_vat'
                            ? <button className="btn btn-sm btn-outline" onClick={() => suaCon(r)} title="Sửa số còn">{r.con ?? 0}</button>
                            : '—'}
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>{r.valid_days} ngày</td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <button className="btn btn-sm btn-outline" onClick={() => toggleReward(r)}>
                            {r.is_active ? 'Đang bật' : 'Đã tắt'}
                          </button>
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          <button className="btn btn-sm btn-outline" onClick={() => deleteReward(r)} title="Ẩn quà">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
                </>
              )}
            </>
          ) : tab === 'flash' ? (
            /* TAB FLASH SALE (F1) */
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '0 0 0.25rem' }}>
                <div className="card-title" style={{ margin: 0 }}><Zap className="ic" size="1em" /> Flash sale</div>
                <span style={{
                  marginLeft: 'auto', fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
                  background: !flash.enabled ? 'var(--kem)' : flash.is_flash_now ? 'var(--do-nhat)' : 'var(--kem)',
                  color: !flash.enabled ? 'var(--phu)' : flash.is_flash_now ? 'var(--do)' : 'var(--phu)',
                }}>
                  {!flash.enabled ? 'Đang tắt'
                    : flash.is_flash_now ? `ĐANG FLASH (VN ${flash.server_time_vn})`
                    : `Ngoài giờ (VN ${flash.server_time_vn})`}
                </span>
              </div>
              <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 1rem' }}>
                Giảm giá theo khung giờ cho một số món. Trạng thái tính theo giờ Việt Nam ở máy chủ. App KH đọc cấu hình này để hiện đếm ngược.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid var(--vien)' }}>
                <div><div style={{ fontWeight: 600 }}>Bật flash sale</div>
                  <div style={{ fontSize: 12, color: 'var(--phu)' }}>Tắt thì không món nào được giảm</div></div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={flash.enabled}
                    onChange={e => setFlash({ ...flash, enabled: e.target.checked })} />
                  <span>{flash.enabled ? 'Đang bật' : 'Đang tắt'}</span>
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid var(--vien)' }}>
                <div><div style={{ fontWeight: 600 }}>Khung giờ <span style={{ color: 'var(--lam)' }}>(giờ Việt Nam)</span></div>
                  <div style={{ fontSize: 12, color: 'var(--phu)' }}>Chỉ giảm trong khoảng này mỗi ngày</div></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="time" className="input" style={{ width: 110 }} value={flash.start}
                    onChange={e => setFlash({ ...flash, start: e.target.value })} />
                  <span style={{ color: 'var(--phu)' }}>→</span>
                  <input type="time" className="input" style={{ width: 110 }} value={flash.end}
                    onChange={e => setFlash({ ...flash, end: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid var(--vien)' }}>
                <div><div style={{ fontWeight: 600 }}>% giảm</div>
                  <div style={{ fontSize: 12, color: 'var(--phu)' }}>Áp cho các món được tích bên dưới</div></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <input type="number" className="input" style={{ width: 80, textAlign: 'right' }} min="1" max="90"
                    value={flash.percent} onChange={e => setFlash({ ...flash, percent: e.target.value })} />
                  <span>%</span>
                </div>
              </div>

              <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--vien)', marginTop: '0.5rem' }}>
                <div style={{ fontWeight: 600, marginBottom: 2 }}>
                  Chọn món được sale <span style={{ fontWeight: 400, color: 'var(--phu)', fontSize: 12 }}>· {flash.product_keys.length} món</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--phu)', marginBottom: 8 }}>Tích món muốn giảm. Món không tích giữ giá gốc.</div>
                {allProducts.length === 0 ? (loiSP ? <ThuLai loi={loiSP} onThuLai={taiSP} /> :
                  <div style={{ color: 'var(--phu)', fontSize: 13 }}>Đang tải sản phẩm...</div>
                ) : (
                  <div style={{ maxHeight: 320, overflowY: 'auto', border: '1px solid var(--vien)', borderRadius: 8 }}>
                    {allProducts.filter(p => p.price > 0).map(p => {
                      const uid = p.unique_id;
                      const checked = flash.product_keys.includes(uid);
                      const pct = parseInt(flash.percent) || 0;
                      const fp = Math.round(p.price * (1 - pct / 100));
                      return (
                        <label key={uid} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderTop: '1px solid var(--kem)', cursor: 'pointer' }}>
                          <input type="checkbox" checked={checked} onChange={() => toggleFlashProduct(uid)} />
                          <span style={{ flex: 1, fontSize: 14 }}>
                            {p.name} <span style={{ fontSize: 11, color: 'var(--phu)' }}>({uid})</span>
                          </span>
                          {checked ? (
                            <span style={{ fontSize: 13 }}>
                              <s style={{ color: 'var(--phu)' }}>{p.price.toLocaleString('vi-VN')}đ</s>{' '}
                              <b style={{ color: 'var(--do)' }}>{fp.toLocaleString('vi-VN')}đ</b>
                            </span>
                          ) : (
                            <span style={{ fontSize: 13, color: 'var(--phu)' }}>{p.price.toLocaleString('vi-VN')}đ</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ marginTop: '1rem' }}>
                <button className="btn btn-primary" onClick={saveFlash} disabled={saving}>
                  <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>
            </>
          ) : tab === 'tiers' ? (
            /* TAB HẠNG THÀNH VIÊN (HANG-1 — pages/CaiDat/HangThe.jsx) */
            <>
              <HangThe />

              {/* UUDAI-1: mã giảm dùng chung hay không với giá hạng — theo loại mã */}
              <div className="card-title" style={{ margin: '1.5rem 0 0.5rem' }}><Ticket className="ic" size="1em" /> Mã giảm & giá hạng</div>
              <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.5rem' }}>
                Bỏ tích: khách hội viên chỉ được một trong hai — giá hạng hoặc mã, máy tự chọn cái giảm nhiều hơn.
              </p>
              {LOAI_MA_CHUNG.map(([k, ten]) => (
                <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.5rem 0', borderTop: '1px solid var(--vien)' }}>
                  <input type="checkbox" checked={uuDaiChung[k] === '1'}
                    onChange={e => setUuDaiChung(prev => ({ ...prev, [k]: e.target.checked ? '1' : '0' }))} />
                  <span style={{ fontWeight: 600, minWidth: 120 }}>{ten}</span>
                  <span style={{ fontSize: 13 }}>Dùng chung với giá hạng</span>
                </label>
              ))}
              <div style={{ padding: '0.5rem 0', borderTop: '1px solid var(--vien)', fontSize: 13, color: 'var(--phu)' }}>Quà đổi điểm: luôn dùng chung</div>
              {hasPermission('manage_settings') && <div style={{ marginTop: '0.5rem' }}>   {/* QUYEN-RA-1 L12: lưu qua PUT /settings */}
                <button className="btn btn-primary" onClick={saveUuDaiChung} disabled={saving}>
                  <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>}
              {!hasPermission('manage_settings') && <div style={{ fontSize: 13, color: 'var(--phu)', marginTop: '0.5rem' }}>Nút Lưu phần này cần thêm quyền "Cài đặt quán".</div>}
            </>
          ) : tab === 'gioHoatDong' ? (
            <><ThongTinQuan /><GioHoatDong /></>
          ) : tab === 'amThanh' ? (
            <AmThanh />   /* AM-THANH-1: chuông đơn App (KH-MUA-1) dời vào đây */
          ) : tab === 'manKhach' ? (
            <CaiDatManKhach />
          ) : tab === 'chuongTrinh' ? (
            <CaiDatChuongTrinh />
          ) : tab === 'coLy' ? (
            <CoLy />
          ) : tab === 'pin' ? (
            <PinChuQuan />
          ) : tab === 'danhGia' ? (
            <DanhGiaGoogle />
          ) : tab === 'nhanMon' ? (
            <NhanMon />
          ) : tab === 'nhuCau' ? (
            <NhuCau />
          ) : tab === 'appKh' ? (
            <AppKhachHang />
          ) : tab === 'goiNap' ? (
            <>
              <GoiNap />
              <hr style={{ margin: '1.5rem 0', border: 0, borderTop: '1px solid var(--vien)' }} />
              <GiftCard />
            </>
          ) : tab === 'kenh' ? (
            <CaiDatKenh />
          ) : tab === 'giaoHang' ? (
            <CaiDatGiaoHang />
          ) : tab === 'quangCao' ? (
            <QuangCao />
          ) : tab === 'dotGiam' ? (
            <DotGiam />
          ) : tab === 'chuKhach' ? (
            <ChuKhach />
          ) : null}
        </div>
      </div>

      {/* Modal Thêm/Sửa Nhân viên */}
      {showUserModal && (
        <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>{editingUser ? 'Sửa nhân viên' : 'Thêm nhân viên mới'}</h3>
              <button className="btn-close" onClick={() => setShowUserModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Tên đăng nhập *</label>
                <input 
                  type="text" 
                  className="input" 
                  value={userForm.username}
                  onChange={e => setUserForm({ ...userForm, username: e.target.value })}
                  disabled={!!editingUser}
                  placeholder="vd: staff01"
                />
              </div>
              {!editingUser && (
                <div className="form-group">
                  <label>Mật khẩu *</label>
                  <input 
                    type="password" 
                    className="input" 
                    value={userForm.password}
                    onChange={e => setUserForm({ ...userForm, password: e.target.value })}
                    placeholder="Tối thiểu 6 ký tự"
                  />
                </div>
              )}
              <div className="form-group">
                <label>Tên hiển thị</label>
                <input 
                  type="text" 
                  className="input" 
                  value={userForm.display_name}
                  onChange={e => setUserForm({ ...userForm, display_name: e.target.value })}
                  placeholder="vd: Nguyễn Văn A"
                />
              </div>
              <div className="form-group">
                <label>Vai trò</label>
                <select 
                  className="input" 
                  value={userForm.role}
                  onChange={e => setUserForm({ ...userForm, role: e.target.value })}
                >
                  {[['staff', TEN_VAI.staff], ['manager', TEN_VAI.manager], ['owner', TEN_VAI.owner]].filter(([v]) => vaiTroChonDuoc(v, isAdmin, editingUser?.role))
                    .map(([v, ten]) => <option key={v} value={v}>{ten}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowUserModal(false)}>Hủy</button>
              <button className="btn btn-primary" onClick={saveUser} disabled={saving}>
                {saving ? 'Đang lưu...' : (editingUser ? 'Cập nhật' : 'Thêm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Đổi mật khẩu */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Đặt lại mật khẩu</h3>
              <button className="btn-close" onClick={() => setShowPasswordModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '1rem', color: 'var(--phu)' }}>
                Đặt lại mật khẩu cho: <strong>{editingUser?.display_name || editingUser?.username}</strong>
              </p>
              <div className="form-group">
                <label>Mật khẩu mới *</label>
                <input 
                  type="password" 
                  className="input" 
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                />
              </div>
              <div className="form-group">
                <label>Xác nhận mật khẩu *</label>
                <input 
                  type="password" 
                  className="input" 
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu"
                />
                {confirmPassword && newPassword !== confirmPassword && (
                  <p style={{ color: 'var(--do)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                    Mật khẩu không khớp
                  </p>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowPasswordModal(false)}>Hủy</button>
              <button className="btn btn-primary" onClick={resetPassword} disabled={saving}>
                {saving ? 'Đang lưu...' : 'Đặt lại'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSS cho Modal + Invoice */}
      {/* Modal xác nhận restore */}
      {showRestoreConfirm && restorePreview && (
        <div className="modal-overlay" onClick={() => setShowRestoreConfirm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3 style={{ margin: 0 }}><TriangleAlert className="ic" size="1em" /> Xác nhận khôi phục</h3>
              <button className="btn-close" onClick={() => setShowRestoreConfirm(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--do)', fontWeight: '500', marginTop: 0 }}>
                Dữ liệu hiện tại sẽ bị ghi đè bởi file backup!
              </p>
              {tomTatSo && (
                <div style={{ border: '1px solid var(--do)', borderRadius: 8, padding: 10, marginBottom: 10, fontSize: '0.9rem' }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>Tệp có sổ tiền — khôi phục vào máy trống</div>
                  <div>Ngày sao lưu: {tomTatSo.ngay_sao_luu || '—'}</div>
                  <div>Số đơn: {tomTatSo.so_don} · đơn cuối: {tomTatSo.ngay_don_cuoi || '—'}</div>
                  <div>Tổng ví: {Number(tomTatSo.tong_vi || 0).toLocaleString('vi-VN')}đ · Tổng điểm còn hạn: {Number(tomTatSo.tong_diem || 0).toLocaleString('vi-VN')}</div>
                  <div style={{ color: 'var(--phu)', fontSize: '0.8rem', marginTop: 4 }}>Cần PIN chủ quán. Sau khi xong, xem lại việc đang chờ duyệt trước khi duyệt.</div>
                </div>
              )}
              <div className="table-responsive">
              <table className="table" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th>Bảng</th>
                    <th style={{ textAlign: 'right' }}>Hiện tại</th>
                    <th style={{ textAlign: 'center' }}>→</th>
                    <th style={{ textAlign: 'right' }}>Từ file</th>
                  </tr>
                </thead>
                <tbody>
                  {restorePreview.map(p => (
                    <tr key={p.sheet} style={{ opacity: p.recognized ? 1 : 0.5 }}>
                      <td>
                        {p.label}
                        {!p.recognized && <span style={{ color: 'var(--do)', fontSize: '0.8rem' }}> (bỏ qua)</span>}
                      </td>
                      <td style={{ textAlign: 'right' }}>{p.currentRows}</td>
                      <td style={{ textAlign: 'center' }}>→</td>
                      <td style={{ textAlign: 'right', fontWeight: 'bold', color: p.fileRows > 0 ? 'var(--lam)' : 'var(--phu)' }}>
                        {p.fileRows}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowRestoreConfirm(false)} disabled={restoring}>
                Hủy
              </button>
              <button 
                className="btn" 
                style={{ background: 'var(--do)', color: 'white' }}
                onClick={confirmRestore}
                disabled={restoring}
              >
                {restoring ? 'Đang khôi phục...' : <><TriangleAlert className="ic" size="1em" /> {tomTatSo ? 'Khôi phục sổ tiền vào máy trống' : 'Xác nhận ghi đè'}</>}
              </button>
            </div>
          </div>
        </div>
      )}
      <HoiPin mo={hoiPinSo} tieuDe="Khôi phục sổ tiền — PIN chủ quán" ten="khôi phục" chay={guiKhoiPhuc}
        loiKhac={(e) => baoLoiTu('khôi phục dữ liệu', e)} dong={() => setHoiPinSo(false)} />

      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal {
          background: white;
          border-radius: 12px;
          width: 90%;
          max-height: 90vh;
          overflow: auto;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 1.5rem;
          border-bottom: 1px solid var(--vien);
        }
        .modal-header h3 {
          margin: 0;
        }
        .modal-body {
          padding: 1.5rem;
        }
        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 0.5rem;
          padding: 1rem 1.5rem;
          border-top: 1px solid var(--vien);
        }
        .btn-close {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.25rem;
          color: var(--phu);
        }
        .btn-close:hover {
          color: var(--chu);
        }
        .form-group {
          margin-bottom: 1rem;
        }
        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          color: var(--chu);
        }
        .btn-sm {
          padding: 0.25rem 0.5rem;
          font-size: 0.85rem;
        }
        .badge-warning {
          background: var(--vang-nhat);
          color: var(--vang-dam);
        }
        .badge-info {
          background: var(--lam-nhat);
          color: var(--lam);
        }
        .grid-3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
        }
        @media (max-width: 768px) {
          .grid-3 {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 480px) {
          .grid-3 {
            grid-template-columns: 1fr;
          }
        }
        textarea.input {
          font-family: inherit;
          min-height: 60px;
        }
      `}</style>
    </>
  );
}
