// Settings.jsx - HOÀN CHỈNH với Quản lý Nhân viên + Backup + HÓA ĐƠN (Phase A)
import { useState, useEffect, Fragment } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { productsApi, usersApi, api } from '../utils/api';
import { ngayVN, hienNgayGio } from '../utils/ngayVN';
import { baoXong, baoLoi, baoLoiTu } from '../components/thongBaoKho.js';
import { coChuaLuu } from '../components/thayDoiKho.js';
import ThanhLuu from '../components/ThanhLuu';
import { Save, Plus, Users, Package, Download, Upload, Database, X, Edit2, Key, Trash2, Settings as IconCaiDat } from 'lucide-react';
import TieuDeMan from '../components/TieuDeMan';   // GIAO-DIEN-4
import GioHoatDong from './CaiDat/GioHoatDong';
import InPhieu from './CaiDat/InPhieu';   // KHO-IN-1: khổ + số bản in phiếu kho
import CaiDatManKhach from './CaiDat/ManKhach';   // MANKHACH-1
import CaiDatChuongTrinh from './CaiDat/ChuongTrinh';   // CT-1a
import CaiDatGiaoHang from './CaiDat/GiaoHang';   // GIAO-1
import CongQr from './CaiDat/CongQr';   // TINGEE-1: cổng QR đang chạy (tên + đã cài)
import QuangCao from './CaiDat/QuangCao';   // QC-APP-1: thẻ Quảng cáo trên App (dải + banner theo ngày / khung giờ)
import HangThe from './CaiDat/HangThe';   // HANG-1: thẻ Hạng thành viên (hạng, thứ bậc, gói, PIN chủ quán)
import GoiNap from './CaiDat/GoiNap';   // NAP-1: thẻ Gói nạp tiền (quyền quản lý sản phẩm)
import TichDiem from './CaiDat/TichDiem';   // DIEM-MON-1: công tắc tích điểm theo món / gói / hạng
import KhoaSaoLuuPos from './CaiDat/KhoaSaoLuuPos';   // SAOLUU-DEM-1: khoá sao lưu tự động lên Google Drive (chỉ chủ quán)
import ToppingToiDa from './CaiDat/ToppingToiDa';   // TOPPING-2: số phần tối đa mỗi topping / ly
import MauVoucher from './CaiDat/MauVoucher';   // VOUCHER-2: mẫu voucher + số voucher tối đa mỗi đơn
import PinChuQuan from './CaiDat/PinChuQuan';   // GIAO-DIEN-2: đặt / đổi PIN chủ quán (tách khỏi thẻ Hạng)
import AppKhachHang from './CaiDat/AppKhachHang';   // ND-API-1: khoá sao lưu chỉ đọc nội dung App (chỉ chủ quán)
import CaiDatChuong from '../components/CaiDatChuong';
import { FormThongTinMon } from '../components/ThongTinMon';


// UUDAI-1: ba loại mã của khối "Mã giảm & giá hạng" (thẻ Hạng)
const LOAI_MA_CHUNG = [['uudai_chung_hang_percent', 'Mã giảm %'], ['uudai_chung_hang_fixed', 'Mã giảm tiền'], ['uudai_chung_hang_item', 'Mã giảm 1 món']];

export default function Settings() {
  // Đặt tên tránh trùng với state `permissions` cục bộ (dữ liệu tick-chọn phân quyền,
  // khác hẳn permissions của CHÍNH người đang đăng nhập lấy từ AuthContext).
  const { hasPermission, isAdmin } = useAuth();

  // Đúng thứ tự các nút tab hiện trên màn hình — dùng để tự chọn tab đầu tiên người dùng
  // THẬT SỰ có quyền, tránh trường hợp mặc định 'products' bị ẩn nút nhưng nội dung tab đó
  // (không ai bấm được) vẫn là tab đang chọn ngầm, không tab nào sáng lên.
  const TAB_PERMISSION = {
    products: 'manage_settings', packages: 'manage_users', goiNap: 'manage_products', users: 'manage_users',
    permissions: 'manage_permissions', backup: 'export_data', loyalty: 'manage_settings',
    rewards: 'manage_promotions', signup: 'manage_settings', flash: 'manage_settings',
    tiers: 'manage_promotions', gioHoatDong: 'manage_settings', inPhieu: 'manage_settings', manKhach: 'manage_settings', chuongTrinh: 'manage_promotions', giaoHang: 'manage_settings', quangCao: 'manage_settings',
    appKh: 'chi_chu_quan', pin: 'chi_chu_quan',
  };
  // GIAO-DIEN-2: /settings?the=<mã thẻ> mở THẲNG thẻ đó (nút ở trang Quản lý); không có ?the= → vẫn là trang Cài đặt đủ hàng nhóm / thẻ.
  const TEN_THE = {
    products: 'Giá bán & nhóm món', packages: 'Gói sản phẩm (tạm ngưng)', goiNap: 'Gói nạp tiền', users: 'Tài khoản nhân viên', permissions: 'Ai được làm gì',
    backup: 'Sao lưu', loyalty: 'Điểm & quà', rewards: 'Kho quà', signup: 'Quà khách mới', flash: 'Giờ vàng', tiers: 'Hạng thành viên', gioHoatDong: 'Giờ mở cửa',
    inPhieu: 'In phiếu kho', manKhach: 'Màn khách', chuongTrinh: 'Chương trình', giaoHang: 'Giao hàng', quangCao: 'Quảng cáo trên App', appKh: 'App khách hàng', pin: 'PIN chủ quán',
  };
  const [timKiem, datTimKiem] = useSearchParams();
  const theUrl = timKiem.get('the');
  const theHopLe = (t) => !!t && !!TAB_PERMISSION[t] && hasPermission(TAB_PERMISSION[t]);
  const theRieng = !!theUrl;
  const firstVisibleTab = Object.keys(TAB_PERMISSION).find(t => hasPermission(TAB_PERMISSION[t])) || 'products';

  const [tab, setTab] = useState(theHopLe(theUrl) ? theUrl : firstVisibleTab);
  useEffect(() => { if (theHopLe(theUrl) && theUrl !== tab) setTab(theUrl); }, [theUrl]);
  const [products, setProducts] = useState([]);
  const [monMoThongTin, setMonMoThongTin] = useState(null); // KH-SP-1: món đang mở ô "Thông tin món" (unique id)
  const [users, setUsers] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [allPerms, setAllPerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  

  // Loyalty settings (LOY-1)
  const [loyalty, setLoyalty] = useState({
    loyalty_enabled: 'true',
    loyalty_earn_per_amount: '10000',
    loyalty_expiry_mode: 'none',
  });

  // Bước 4 — Cấu hình "Ưu đãi khách mới" (dùng chung cơ chế /api/pos/settings key-value)
  // POS-NHANDIEM-UI-v1: 4 thong so cua chuong trinh nhan diem. Dung chung
  // duong /api/pos/settings nhu signupCfg, chi khac tien to key.
  const [nhanDiemCfg, setNhanDiemCfg] = useState({
    nhandiem_enabled: '0',
    nhandiem_he_so: '2',
    nhandiem_han_gio: '24',
    nhandiem_chi_lan_dau: '1',
  });

  const [signupCfg, setSignupCfg] = useState({
    signup_enabled: 'false',
    signup_scope: 'order',      // 'order' | 'item'
    signup_discount_type: 'fixed',
    signup_discount_value: '20000',
    signup_min_order: '50000',  // chỉ có ý nghĩa khi scope='order'
    signup_voucher_valid_days: '30',
  });

  // Reward catalog (LOY-2a)
  const [rewards, setRewards] = useState([]);
  const [rewardForm, setRewardForm] = useState({
    name: '', points_cost: '', discount_type: 'fixed', discount_value: '', max_discount: '', valid_days: '30',
  });

  // Packages state
  const [packages, setPackages] = useState([]);
  const [showPkgModal, setShowPkgModal] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null);
  const [pkgForm, setPkgForm] = useState({ code: '', name: '', description: '', price: '', unit: 'túi', total_qty: '', package_items: [], is_active: true });
  const [allProducts, setAllProducts] = useState([]); // For package items checklist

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

  // User management state
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ username: '', password: '', display_name: '', role: 'staff' });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Bước 1 — Nhóm sản phẩm "khach_moi" (dùng cho voucher khách-mới sau này).
  // Set các key `${sx_product_type}_${sx_product_id}` đang thuộc nhóm.
  const [signupGroupMembers, setSignupGroupMembers] = useState(new Set());
  const [savingSignupGroup, setSavingSignupGroup] = useState(false);

  useEffect(() => { loadData(); }, [tab]);

  // POS-MOTNUTLUU-v1: chup khi tai xong HAN (loading ve false), khong chup
  // giua chung. Chi phu thuoc [tab, loading] nen KHONG chay lai khi nguoi
  // dung go gia — neu phu thuoc products thi ban chup bi ghi de va so thay
  // doi luon bang 0.
  useEffect(() => {
    if (tab === 'products' && !loading) {
      chupLaiGia(products, signupGroupMembers);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, loading]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (tab === 'products') {
        const data = await productsApi.list({ active: '' });
        setProducts(data);
        await loadSignupGroup();
      } else if (tab === 'packages') {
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
      const res = await fetch('/api/pos/backup/info', {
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
    return fetch(url, opts).then(r => r.json());
  };

  // Bước 1 — nhóm sản phẩm "khach_moi": load thành viên hiện có, đổ vào Set để tick sẵn checkbox
  const loadSignupGroup = async () => {
    const data = await pkgApi('GET', '/api/pos/product-groups/khach_moi/members');
    if (data.success) {
      const keys = data.data.members.map(m => `${m.sx_product_type}_${m.sx_product_id}`);
      setSignupGroupMembers(new Set(keys));
    }
  };

  const toggleSignupGroupMember = (uniqueId) => {
    setSignupGroupMembers(prev => {
      const next = new Set(prev);
      if (next.has(uniqueId)) next.delete(uniqueId); else next.add(uniqueId);
      return next;
    });
  };

  // ═══ POS-MOTNUTLUU-v1 ════════════════════════════════════════════════
  // Ban chup luc vua tai xong, de biet dong nao da bi sua.
  const [banChupGia, setBanChupGia] = useState(null);

  // ═══ POS-BOCUC-v1: gom 9 the thanh 3 nhom ════════════════════════════
  // CHI la lop hien thi. `tab` giu nguyen y nghia, moi nut van goi setTab
  // nhu cu — khong doi mot dong logic nao.
  // Kem QUYEN de: (a) an nhom ma nguoi dung khong co the nao, (b) bam nhom
  // thi mo dung the dau tien HO XEM DUOC.
  const NHOM_THE = [
    { ma: 'ban', ten: 'Bán hàng', the: [
      ['products', 'manage_settings'], ['packages', 'manage_users'], ['goiNap', 'manage_products'], ['gioHoatDong', 'manage_settings'], ['inPhieu', 'manage_settings'], ['manKhach', 'manage_settings'], ['giaoHang', 'manage_settings'],
    ]},
    { ma: 'khach', ten: 'Khách hàng', the: [
      ['loyalty', 'manage_settings'], ['signup', 'manage_settings'],
      ['tiers', 'manage_promotions'], ['flash', 'manage_settings'],
      ['rewards', 'manage_promotions'], ['chuongTrinh', 'manage_promotions'], ['quangCao', 'manage_settings'],
    ]},
    { ma: 'hethong', ten: 'Hệ thống', the: [
      ['users', 'manage_users'], ['permissions', 'manage_permissions'],
      ['backup', 'export_data'], ['pin', 'chi_chu_quan'],
      ['appKh', 'chi_chu_quan'],   // ND-API-1: không vai trò nào có quyền tên này → hasPermission chỉ đúng với chủ quán
    ]},
  ];

  // The nao trong nhom nay nguoi dung xem duoc.
  const theXemDuoc = (nhom) => nhom.the.filter(([, q]) => hasPermission(q)).map(([t]) => t);
  // Nhom KHONG co the nao xem duoc thi an han — bam vao khong thay gi con
  // kho hieu hon la khong co nhom do.
  const nhomHienDuoc = NHOM_THE.filter(n => theXemDuoc(n).length > 0);

  // Nhom nao dang chua the dang mo thi nhom do sang — khong can nho rieng.
  const nhomDangMo = (nhomHienDuoc.find(n => n.the.some(([t]) => t === tab))
    || nhomHienDuoc[0] || NHOM_THE[0]).ma;
  const [nhomChon, setNhomChon] = useState(nhomDangMo);
  // Doi the bang cach khac (vd bam tu noi khac) thi nhom tu nhay theo.
  useEffect(() => { setNhomChon(nhomDangMo); }, [nhomDangMo]);

  const nhomHienTai = nhomHienDuoc.find(n => n.ma === nhomChon) || nhomHienDuoc[0] || NHOM_THE[0];
  const theTrongNhom = nhomHienTai.the.map(([t]) => t);

  // Bam sang nhom khac thi MO LUON the dau tien cua nhom do. Neu chi doi
  // hang the ma giu nguyen noi dung cu thi nguoi dung thay mot nhom dang
  // sang, khong the nao duoc chon, va ben duoi van la man hinh cu.
  // Doi the LA tai lai du lieu tu may chu (useEffect [tab]) — phan gia vua
  // go ma chua luu se bi ghi de va MAT, khong canh bao gi. Truoc day chi mat
  // khi bam the khac; hang nhom moi them mot duong nua de mat.
  // BAO-1b: the nao co thanh "Co thay doi chua luu" (ThanhLuu) tu ghi vao thayDoiKho -> coChuaLuu() hoi lai o day; the Gia ban co phep dem rieng.
  const doiThe = (t) => {
    if (t !== tab && tab === 'products') {
      const n = demThayDoi();
      if (n > 0 && !window.confirm(
        `Còn ${n} thay đổi chưa lưu ở bảng giá. Rời đi sẽ mất. Vẫn rời?`
      )) return false;
    }
    if (t !== tab && tab !== 'products' && coChuaLuu() && !window.confirm('Còn thay đổi chưa lưu ở thẻ này. Rời đi sẽ mất. Vẫn rời?')) return false;
    setTab(t);
    return true;
  };
  // GIAO-DIEN-2: đổi thẻ ngay trong màn "thẻ riêng" (liên kết Điểm & quà → Kho quà / Quà khách mới): hỏi như doiThe rồi ghi ?the= vào đường dẫn
  const moThe = (t) => { if (doiThe(t) !== false) datTimKiem({ the: t }, { replace: true }); };

  const chonNhom = (n) => {
    const ds = theXemDuoc(n);
    // Hoi TRUOC khi doi nhom: hoi xong nguoi dung bam Huy ma nhom da nhay
    // roi thi ho thay nhom moi sang trong khi van dang o man cu.
    if (ds.length && !ds.includes(tab)) {
      const truoc = tab;
      doiThe(ds[0]);
      if (tab === truoc) return;   // nguoi dung bam Huy -> giu nguyen ca nhom
    }
    setNhomChon(n.ma);
  };
  // ═══ het POS-BOCUC-v1 ════════════════════════════════════════════════

  // Chup lai: goi sau khi tai danh sach va sau khi luu xong.
  const chupLaiGia = (ds, nhom) => {
    setBanChupGia({
      gia: JSON.stringify((ds || []).map(p => [
        `${p.sx_product_type}_${p.sx_product_id}`, p.price ?? null, !!p.is_special_group,
      ])),
      nhom: JSON.stringify(Array.from(nhom || []).sort()),
    });
  };

  // Dem so dong da sua. Tick voucher khong gan voi dong nao cu the nen dem
  // rieng: co doi tap hop hay khong (0 hoac 1).
  const demThayDoi = () => {
    if (!banChupGia) return 0;
    let n = 0;
    try {
      const cu = new Map(JSON.parse(banChupGia.gia).map(x => [x[0], x]));
      for (const p of products) {
        const k = `${p.sx_product_type}_${p.sx_product_id}`;
        const c = cu.get(k);
        if (!c) { n++; continue; }
        if ((p.price ?? null) !== c[1] || !!p.is_special_group !== c[2]) n++;
      }
      if (JSON.stringify(Array.from(signupGroupMembers).sort()) !== banChupGia.nhom) n++;
    } catch { return 0; }
    return n;
  };

  // MOT nut luu CA HAI. Khong viet lai hai ham cu — goi lan luot, hai duong
  // may chu giu nguyen ven.
  const luuTatCaThayDoi = async () => {
    // CHI chup lai khi CA HAI thanh cong. Luu hong ma van chup thi nut ve 0
    // va nguoi dung tuong da luu xong — mat phan vua go ma khong biet.
    const okGia = await savePrices();
    const okNhom = await saveSignupGroup();
    if (okGia && okNhom) {
      chupLaiGia(products, signupGroupMembers);
    } else {
      baoLoi('Chưa lưu được hết', 'Số thay đổi vẫn còn, bấm Lưu lại để thử.');
    }
  };
  // ═══ het POS-MOTNUTLUU-v1 ════════════════════════════════════════════

  const saveSignupGroup = async () => {
    setSavingSignupGroup(true);
    try {
      const members = Array.from(signupGroupMembers).map(key => {
        // key có dạng "${sx_product_type}_${sx_product_id}" — product_type có thể chứa dấu "_",
        // nên tách bằng cách lấy đúng sx_product_id ở cuối (phần số) thay vì split('_') ngây thơ.
        const lastUnderscore = key.lastIndexOf('_');
        return {
          sx_product_type: key.slice(0, lastUnderscore),
          sx_product_id: parseInt(key.slice(lastUnderscore + 1), 10),
        };
      });
      const data = await pkgApi('PUT', '/api/pos/product-groups/khach_moi/members', { members });
      if (data.success) baoXong(`Đã lưu nhóm sản phẩm khách mới (${data.data.count} món)`); else baoLoiTu('lưu nhóm sản phẩm', data);
      return !!data.success;   // POS-MOTNUTLUU-v1: may chu tra success=false cung la HONG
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
    if (allProducts.length === 0) {
      pkgApi('GET', '/api/pos/products?with_stock=true').then(data => {
        if (Array.isArray(data)) setAllProducts(data);
      }).catch((e) => baoLoiTu('tải danh sách sản phẩm cho gói', e));
    }
  };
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

  const updatePrice = (uniqueId, price) => {
    setProducts(products.map(p => 
      getUniqueId(p) === uniqueId ? { ...p, price: parseInt(price) || 0 } : p
    ));
  };

  const updateSpecialGroup = (uniqueId, checked) => {
    setProducts(products.map(p =>
      getUniqueId(p) === uniqueId ? { ...p, is_special_group: checked } : p
    ));
  };

  const savePrices = async () => {
    setSaving(true);
    try {
      await productsApi.updatePricesBatch(products.map(p => ({ 
        sx_product_type: p.sx_product_type,
        sx_product_id: p.sx_product_id,
        code: p.code,
        name: p.name,
        price: p.price,
        is_special_group: !!p.is_special_group
      })));
      baoXong('Đã lưu giá thành công');
      return true;   // POS-MOTNUTLUU-v1: bao cho nut gop biet da luu duoc
    } catch (err) { baoLoiTu('lưu giá bán', err); return false; }
    finally { setSaving(false); }
  };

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

  // Bước 4 — Ưu đãi khách mới: dùng chung endpoint /api/pos/settings, chỉ khác tiền tố key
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
        signup_enabled: s.signup_enabled ?? prev.signup_enabled,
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
          signup_enabled: signupCfg.signup_enabled === 'true' || signupCfg.signup_enabled === true ? 'true' : 'false',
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
      setLoyalty(prev => ({
        loyalty_enabled: s.loyalty_enabled ?? prev.loyalty_enabled,
        loyalty_earn_per_amount: s.loyalty_earn_per_amount ?? prev.loyalty_earn_per_amount,
        loyalty_expiry_mode: s.loyalty_expiry_mode ?? prev.loyalty_expiry_mode,
      }));
    }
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
      if (!rewardForm.name.trim()) throw new Error('Nhập tên quà');
      if (cost < 1) throw new Error('Giá điểm phải ≥ 1');
      if (value <= 0) throw new Error('Trị giá giảm phải > 0');
      const data = await pkgApi('POST', '/api/pos/rewards', {
        name: rewardForm.name.trim(),
        points_cost: cost,
        discount_type: rewardForm.discount_type,
        discount_value: value,
        max_discount: parseInt(rewardForm.max_discount) || 0, // P26c (Q1): như Mã giảm giá — ô chỉ hiện khi chọn %; trần chỉ áp cho mã %
        valid_days: parseInt(rewardForm.valid_days) || 30,
      });
      if (!data.success) throw new Error(data.error);
      setRewardForm({ name: '', points_cost: '', discount_type: 'fixed', discount_value: '', max_discount: '', valid_days: '30' });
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
  const deleteReward = async (r) => {
    if (!window.confirm(`Ẩn quà "${r.name}"?`)) return;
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
    if (allProducts.length === 0) {
      const prods = await pkgApi('GET', '/api/pos/products?with_stock=true');
      if (Array.isArray(prods)) setAllProducts(prods);
    }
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
  function tieuDeNhom(p, i, vai) {
    if (!p.nhom || p.nhom === allPerms[i - 1]?.nhom) return null;
    return <div key={`${vai}-nhom-${p.nhom}`} style={{ gridColumn: '1 / -1', fontWeight: 600, marginTop: '0.5rem' }}>📱 {p.nhom}</div>;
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
      const res = await fetch('/api/pos/backup/export-all', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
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
      const res = await fetch(`/api/pos/backup/export/${tableName}`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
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

      const res = await fetch('/api/pos/backup/preview-restore', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token },
        body: formData
      });

      const data = await res.json();
      if (data.success) {
        setRestorePreview(data.preview);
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

  const confirmRestore = async () => {
    if (!restoreFile) return;
    
    setRestoring(true);
    try {
      const token = localStorage.getItem('pos_token');
      const formData = new FormData();
      formData.append('file', restoreFile);

      const res = await fetch('/api/pos/backup/restore', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token },
        body: formData
      });

      const data = await res.json();
      if (data.success) {
        const summary = data.results
          .filter(r => r.status === 'restored')
          .map(r => `${r.sheet}: ${r.rows}/${r.total}`)
          .join(', ');
        baoXong(`Khôi phục thành công! ${summary}. Trang sẽ tải lại...`);
        setShowRestoreConfirm(false);
        setTimeout(() => window.location.reload(), 3000);
      } else {
        baoLoiTu('khôi phục dữ liệu', data);
      }
    } catch (err) {
      baoLoiTu('khôi phục dữ liệu', err);
    } finally {
      setRestoring(false);
    }
  };

  return (
    <>
      <header className="page-header"><TieuDeMan icon={IconCaiDat} ten={theRieng ? TEN_THE[tab] || 'Cài đặt' : 'Cài đặt'} /></header>
      <div className="page-content">
        {theRieng && <div style={{ marginBottom: '0.75rem' }}><Link to="/quan-ly">← Quản lý</Link></div>}
        {!theRieng && <CongQr />}
        {!theRieng && (<>

        {/* POS-BOCUC-v1: hang chon NHOM. Hang the ben duoi chi hien the
            thuoc nhom dang chon, nen moi hang chi con 2-4 the. */}
        <div className="flex gap-2 mb-2" style={{ borderBottom: '1px solid #e5e7eb' }}>
          {nhomHienDuoc.map(n => (
            <button
              key={n.ma}
              onClick={() => chonNhom(n)}
              style={{
                background: 'none', border: 'none', borderRadius: 0, cursor: 'pointer',
                padding: '0 0 8px', fontSize: '0.95rem',
                fontWeight: nhomChon === n.ma ? 600 : 400,
                color: nhomChon === n.ma ? '#b91c1c' : '#6b7280',
                borderBottom: nhomChon === n.ma ? '2px solid #b91c1c' : '2px solid transparent',
              }}
            >
              {n.ten}
            </button>
          ))}
        </div>

        <div className="flex gap-1 mb-2" style={{ flexWrap: 'wrap' }}>
          {theTrongNhom.includes('products') && hasPermission('manage_settings') && (
          <button className={`btn ${tab === 'products' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('products')}>
            <Package size={16} /> Giá bán
          </button>
          )}
          {theTrongNhom.includes('packages') && hasPermission('manage_users') && (
          <button className={`btn ${tab === 'packages' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('packages')}
            style={{ background: tab === 'packages' ? '#7c3aed' : undefined, borderColor: tab === 'packages' ? '#7c3aed' : undefined }}>
            📦 Gói SP
          </button>
          )}
          {theTrongNhom.includes('goiNap') && hasPermission('manage_products') && (
          <button className={`btn ${tab === 'goiNap' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('goiNap')}>
            💳 Gói nạp
          </button>
          )}
          {theTrongNhom.includes('gioHoatDong') && hasPermission('manage_settings') && (
          <button className={`btn ${tab === 'gioHoatDong' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('gioHoatDong')}>
            🕘 Giờ hoạt động
          </button>
          )}
          {theTrongNhom.includes('inPhieu') && hasPermission('manage_settings') && (
          <button className={`btn ${tab === 'inPhieu' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('inPhieu')}>
            🖨 In phiếu kho
          </button>
          )}
          {theTrongNhom.includes('manKhach') && hasPermission('manage_settings') && (
          <button className={`btn ${tab === 'manKhach' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('manKhach')}>
            🖥️ Màn khách
          </button>
          )}
          {theTrongNhom.includes('giaoHang') && hasPermission('manage_settings') && (
          <button className={`btn ${tab === 'giaoHang' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('giaoHang')}>
            🛵 Giao hàng
          </button>
          )}
          {theTrongNhom.includes('users') && hasPermission('manage_users') && (
          <button className={`btn ${tab === 'users' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('users')}>
            <Users size={16} /> Nhân viên
          </button>
          )}
          {theTrongNhom.includes('permissions') && hasPermission('manage_permissions') && (
          <button className={`btn ${tab === 'permissions' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('permissions')}>
            🔐 Phân quyền
          </button>
          )}
          {theTrongNhom.includes('backup') && hasPermission('export_data') && (
          <button className={`btn ${tab === 'backup' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('backup')}>
            <Database size={16} /> Sao lưu
          </button>
          )}
          {theTrongNhom.includes('appKh') && isAdmin && (
          <button className={`btn ${tab === 'appKh' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('appKh')}>
            📱 App khách hàng
          </button>
          )}
          {theTrongNhom.includes('loyalty') && hasPermission('manage_settings') && (
          <button className={`btn ${tab === 'loyalty' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('loyalty')}>
            🎁 Điểm thưởng
          </button>
          )}
          {theTrongNhom.includes('rewards') && hasPermission('manage_promotions') && (
          <button className={`btn ${tab === 'rewards' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('rewards')}>
            🎫 Kho quà
          </button>
          )}
          {theTrongNhom.includes('signup') && hasPermission('manage_settings') && (
          <button className={`btn ${tab === 'signup' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('signup')}>
            🎯 Ưu đãi khách mới
          </button>
          )}
          {theTrongNhom.includes('flash') && hasPermission('manage_settings') && (
          <button className={`btn ${tab === 'flash' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('flash')}>
            ⚡ Flash sale
          </button>
          )}
          {theTrongNhom.includes('tiers') && hasPermission('manage_promotions') && (
          <button className={`btn ${tab === 'tiers' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('tiers')}>
            🏅 Hạng thành viên
          </button>
          )}
          {theTrongNhom.includes('chuongTrinh') && hasPermission('manage_promotions') && (
          <button className={`btn ${tab === 'chuongTrinh' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('chuongTrinh')}>
            🎓 Chương trình
          </button>
          )}
          {theTrongNhom.includes('quangCao') && hasPermission('manage_settings') && (
          <button className={`btn ${tab === 'quangCao' ? 'btn-primary' : 'btn-outline'}`} onClick={() => doiThe('quangCao')}>
            📣 Quảng cáo trên App
          </button>
          )}
        </div>
        </>)}

        {theRieng && ['loyalty', 'rewards', 'signup'].includes(tab) && (   // GIAO-DIEN-2: Điểm & quà gồm ba thẻ; hai thẻ kia không có nút riêng ở Quản lý
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            {[['loyalty', '🎁 Điểm thưởng', 'manage_settings'], ['rewards', '🎫 Kho quà', 'manage_promotions'], ['signup', '🆕 Quà khách mới', 'manage_settings']]
              .filter(([t, , q]) => t !== tab && hasPermission(q))
              .map(([t, ten]) => <button key={t} className="btn btn-outline" onClick={() => moThe(t)}>{ten}</button>)}
          </div>
        )}

        <div className="card">
          {loading ? <div className="loading">Đang tải...</div> : tab === 'products' ? (
            /* TAB GIÁ BÁN */
            <>
              <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 0.75rem' }}>Giá sửa ở Kho › Sản phẩm; ở đây chỉnh nhóm đặc biệt và món tặng khách mới.</p>
              <NhomMon duocSua={hasPermission('manage_settings')} />
              <ToppingToiDa />
              {/* POS-MOTNUTLUU-v1: MOT nut luu ca gia lan tick voucher.
                  Truoc day hai nut rieng cho cung mot bang, kem mot dong giai
                  thich — go gia xong bam nham nut la mat phan vua go. */}
              <div className="flex flex-between mb-2">
                <div className="card-title" style={{ margin: 0 }}>Quản lý giá bán</div>
                {(() => {
                  const soDoi = demThayDoi();
                  const dangLuu = saving || savingSignupGroup;
                  return (
                    <button
                      className={`btn ${soDoi > 0 ? 'btn-primary' : 'btn-outline'}`}
                      onClick={luuTatCaThayDoi}
                      disabled={dangLuu || soDoi === 0}
                      title={soDoi > 0
                        ? `${soDoi} dòng đã sửa — lưu cả giá và tick voucher trong một lần`
                        : 'Chưa sửa gì'}
                    >
                      <Save size={16} />{' '}
                      {dangLuu ? 'Đang lưu...' : soDoi > 0 ? `Lưu thay đổi (${soDoi})` : 'Chưa có thay đổi'}
                    </button>
                  );
                })()}
              </div>
              <ThanhLuu id="gia-ban" coDoi={demThayDoi() > 0} dangLuu={saving || savingSignupGroup} onLuu={luuTatCaThayDoi} onBo={loadData} />
              <table className="table">
                <thead>
                  <tr>
                    <th>Mã</th>
                    <th>Tên SP</th>
                    <th>Loại</th>
                    <th>Giá bán (VND)</th>
                    {/* POS-BOCUC-v1: 2 cot o vuong -> 1 cot nhan bam duoc */}
                    <th>
                      Áp dụng cho
                      <div style={{ fontWeight: 400, fontSize: '0.75rem', color: '#9ca3af' }}>
                        bấm để bật hoặc tắt
                      </div>
                    </th>
                    <th>Trạng thái</th>
                    <th>Thông tin món</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <Fragment key={getUniqueId(p)}>
                    <tr>
                      <td>
                        <span style={{ marginRight: '0.25rem' }}>{p.icon || (p.category === 'tea' ? '🍵' : '🥤')}</span>
                        <strong style={{ color: p.color || '#333' }}>{p.code}</strong>
                      </td>
                      <td>{p.name}</td>
                      <td>
                        <span style={{ 
                          padding: '0.25rem 0.5rem', 
                          borderRadius: '4px',
                          background: p.category === 'tea' ? '#fffbeb' : '#f0fdf4',
                          color: p.category === 'tea' ? '#f59e0b' : '#22c55e',
                          fontSize: '0.85rem'
                        }}>
                          {p.nhom_ten || p.category}
                        </span>
                      </td>
                      <td>
                        <input 
                          type="number" 
                          className="input" 
                          style={{ width: '120px' }} 
                          value={p.price || ''} 
                          placeholder="0"
                          onChange={e => updatePrice(getUniqueId(p), e.target.value)} 
                        />
                      </td>
                      {/* POS-BOCUC-v1: nhan bam duoc thay cho 2 o vuong.
                          Dam = dang bat · mo vien dut = dang tat. Goi DUNG hai
                          ham cu, khong viet lai gi. */}
                      <td>
                        {(() => {
                          const kieu = (bat) => ({
                            fontSize: '0.75rem', padding: '3px 10px', borderRadius: 12,
                            marginRight: 6, cursor: 'pointer',
                            background: bat ? '#fef3c7' : 'transparent',
                            color: bat ? '#92400e' : '#9ca3af',
                            border: bat ? 'none' : '1px dashed #d1d5db',
                          });
                          const dacBiet = !!p.is_special_group;
                          const coVoucher = signupGroupMembers.has(getUniqueId(p));
                          return (
                            <>
                              <button
                                style={kieu(coVoucher)}
                                onClick={() => toggleSignupGroupMember(getUniqueId(p))}
                                title="Món này được phép áp voucher khách-mới (giảm 50% 1 món)"
                              >
                                Voucher KH mới
                              </button>
                              <button
                                style={kieu(dacBiet)}
                                onClick={() => updateSpecialGroup(getUniqueId(p), !dacBiet)}
                                title="SP thuộc nhóm đặc biệt (vd cà phê) — nhận % giảm hạng riêng, khác % giảm thường"
                              >
                                SP đặc biệt
                              </button>
                            </>
                          );
                        })()}
                      </td>
                      <td>
                        {p.is_active ? 
                          <span className="badge badge-success">Đang bán</span> : 
                          <span className="badge badge-gray">Tạm dừng</span>
                        }
                      </td>
                      <td>
                        <button className={`btn ${monMoThongTin === getUniqueId(p) ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() => setMonMoThongTin(monMoThongTin === getUniqueId(p) ? null : getUniqueId(p))}>
                          {(p.nhu_cau?.length || p.the_chat?.length || p.mo_ta || p.cong_dung || p.thanh_phan) ? 'Sửa' : 'Nhập'}
                        </button>
                      </td>
                    </tr>
                    {monMoThongTin === getUniqueId(p) && (
                      <tr><td colSpan={7} style={{ background: '#f9fafb' }}>
                        <FormThongTinMon mon={p} onXong={(tt) => setProducts(ps => ps.map(x => getUniqueId(x) === getUniqueId(p) ? { ...x, ...tt } : x))} />
                      </td></tr>
                    )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </>
          ) : tab === 'packages' ? (
            /* TAB GÓI SẢN PHẨM */
            <>
              <div className="flex flex-between mb-2">
                <div>
                  <div className="card-title" style={{ margin: 0, color: '#7c3aed' }}>📦 Template gói sản phẩm</div>
                  <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: 2 }}>Chỉ cần tên + giá. Số lượng SP đặt linh hoạt khi bán.</div>
                </div>
                <button className="btn btn-primary" onClick={() => openPkgModal()} style={{ background: '#7c3aed' }}>
                  <Plus size={16} /> Thêm gói
                </button>
              </div>
              {packages.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>Chưa có gói nào.</div>
              ) : (
                <table className="table">
                  <thead><tr><th>Mã</th><th>Tên gói</th><th>SL SP</th><th>Giá bán</th><th>TT</th><th></th></tr></thead>
                  <tbody>
                    {packages.map(pkg => {
                      const locked = pkg.active_users > 0;
                      return (
                      <tr key={pkg.id} style={{ opacity: pkg.is_active ? 1 : 0.5 }}>
                        <td><strong style={{ color: '#7c3aed' }}>📦 {pkg.code}</strong></td>
                        <td>
                          <Link style={{ color: 'inherit' }} to={`/reports?tab=packages&goi=${pkg.id}`}>{pkg.name}</Link>{/* GOI-2 (Q5.1): bấm tên → Báo cáo lọc gói */}
                          {locked && <Link to={`/reports?tab=packages&goi=${pkg.id}`} style={{ fontSize: '0.7rem', marginLeft: '0.25rem', color: '#f59e0b' }}>🔒 {pkg.active_users} KH</Link>}
                        </td>
                        <td><span style={{ background: '#f3e8ff', color: '#7c3aed', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 600, fontSize: '0.8rem' }}>{pkg.total_qty || '-'}</span></td>
                        <td><strong style={{ color: '#2563eb' }}>{(pkg.price || 0).toLocaleString()}đ</strong></td>
                        <td>
                          <span onClick={() => togglePkg(pkg)} style={{ cursor: 'pointer', padding: '0.25rem 0.5rem', borderRadius: '4px', background: pkg.is_active ? '#dcfce7' : '#f3f4f6', color: pkg.is_active ? '#166534' : '#9ca3af', fontSize: '0.85rem' }}>
                            {pkg.is_active ? 'Đang bán' : 'Ngừng bán'}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', marginRight: '0.25rem' }}
                            onClick={() => { if (locked) { baoLoi('Chưa sửa gói được', `${pkg.active_users} KH đang dùng gói — không sửa được. Tạo gói mới!`); return; } openPkgModal(pkg); }}>
                            {locked ? '🔒' : <Edit2 size={14} />}
                          </button>
                          <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', color: '#ef4444' }} onClick={() => deletePkg(pkg)}><Trash2 size={14} /></button>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
              {showPkgModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
                  <div style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '420px', overflow: 'hidden' }}>
                    <div style={{ padding: '1rem 1.5rem', background: '#7c3aed', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0 }}>📦 {editingPkg ? 'Sửa gói' : 'Thêm gói mới'}</h3>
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
                        <label style={{ fontSize: '0.85rem', fontWeight: 500, display: 'block', marginBottom: '0.25rem' }}>📋 SP trong gói (chọn + nhập SL)</label>
                        <div style={{ maxHeight: '200px', overflow: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.5rem' }}>
                          {allProducts.filter(p => p.price > 0).map(p => {
                            const key = `${p.sx_product_type}_${p.sx_product_id}`;
                            const existing = pkgForm.package_items.find(i => `${i.sx_product_type}_${i.sx_product_id}` === key);
                            return (
                              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0', borderBottom: '1px solid #f3f4f6' }}>
                                <input type="checkbox" checked={!!existing}
                                  onChange={e => {
                                    if (e.target.checked) {
                                      doiLoai([...pkgForm.package_items, { sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, code: p.code, name: p.name, qty: 0 }]);
                                    } else {
                                      doiLoai(pkgForm.package_items.filter(i => `${i.sx_product_type}_${i.sx_product_id}` !== key));
                                    }
                                  }} />
                                <span style={{ flex: 1, fontSize: '0.8rem' }}>{p.icon || '📦'} {p.code} — {p.name}</span>
                                {existing && (
                                  <input type="number" min="0" value={existing.qty || ''} placeholder="SL"
                                    onChange={e => doiLoai(pkgForm.package_items.map(i => `${i.sx_product_type}_${i.sx_product_id}` === key ? { ...i, qty: parseInt(e.target.value) || 0 } : i))}
                                    style={{ width: '55px', padding: '2px 4px', borderRadius: 4, border: '1px solid #c4b5fd', fontSize: '0.8rem', textAlign: 'center' }} />
                                )}
                              </div>
                            );
                          })}
                          {allProducts.length === 0 && <div style={{ textAlign: 'center', color: '#999', padding: '0.5rem', fontSize: '0.8rem' }}>Đang tải SP...</div>}
                        </div>
                        {pkgForm.package_items.length > 0 && (
                          <div style={{ fontSize: '0.75rem', color: '#7c3aed', marginTop: '0.25rem' }}>
                            {pkgForm.package_items.filter(i => i.qty > 0).length} SP · Tổng từ items: {pkgForm.package_items.reduce((s, i) => s + (i.qty || 0), 0)}
                          </div>
                        )}
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                        <input type="checkbox" checked={pkgForm.is_active} onChange={e => setPkgForm({ ...pkgForm, is_active: e.target.checked })} /> Đang bán
                      </label>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', padding: '1rem 1.5rem', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
                      <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowPkgModal(false)}>Hủy</button>
                      <button className="btn btn-primary" style={{ flex: 2, background: '#7c3aed' }} onClick={savePkg} disabled={saving}>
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
              <table className="table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Tên hiển thị</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Đăng nhập cuối</th>
                    <th style={{ textAlign: 'center' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td><strong>{u.username}</strong></td>
                      <td>{u.display_name}</td>
                      <td>
                        <span className={`badge ${u.role === 'owner' ? 'badge-warning' : u.role === 'manager' ? 'badge-info' : 'badge-info'}`}>
                          {u.role === 'owner' ? '👑 Owner' : u.role === 'manager' ? '📋 Manager' : '👤 Staff'}
                        </span>
                      </td>
                      <td>
                        {u.is_active ? 
                          <span className="badge badge-success">Hoạt động</span> : 
                          <span className="badge badge-danger">Vô hiệu</span>
                        }
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#666' }}>
                        {u.last_login ? hienNgayGio(u.last_login) : 'Chưa đăng nhập'}
                      </td>
                      <td>
                        <div className="flex gap-1" style={{ justifyContent: 'center' }}>
                          <button 
                            className="btn btn-sm btn-outline" 
                            title="Sửa"
                            onClick={() => openEditUser(u)}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            className="btn btn-sm btn-outline" 
                            title="Đổi mật khẩu"
                            onClick={() => openResetPassword(u)}
                          >
                            <Key size={14} />
                          </button>
                          <button 
                            className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-success'}`}
                            title={u.is_active ? 'Vô hiệu hóa' : 'Kích hoạt'}
                            onClick={() => toggleUserActive(u)}
                            disabled={u.role === 'owner' && users.filter(x => x.role === 'owner' && x.is_active).length <= 1}
                          >
                            {u.is_active ? '🚫' : '✅'}
                          </button>
                          <button 
                            className="btn btn-sm btn-outline" 
                            title="Xóa vĩnh viễn"
                            style={{ color: '#ef4444' }}
                            onClick={() => deleteUser(u)}
                            disabled={u.role === 'owner' && users.filter(x => x.role === 'owner').length <= 1}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : tab === 'permissions' ? (
            /* TAB PHÂN QUYỀN */
            <>
              <div className="flex flex-between mb-2">
                <div className="card-title" style={{ margin: 0 }}>Phân quyền theo vai trò</div>
                <button className="btn btn-primary" onClick={savePermissions} disabled={saving}>
                  <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>
              <p style={{ color: '#666', marginBottom: '1rem', fontSize: '0.9rem' }}>
                Owner luôn có tất cả quyền. Cấu hình quyền cho Manager và Staff.
              </p>

              {/* PHÂN QUYỀN CHO MANAGER */}
              <div style={{ 
                marginBottom: '1.5rem', 
                padding: '1rem', 
                background: '#fef3c7', 
                borderRadius: '12px',
                border: '2px solid #fbbf24'
              }}>
                <div style={{ 
                  fontWeight: 'bold', 
                  marginBottom: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#92400e'
                }}>
                  📋 Phân quyền cho Manager
                </div>
                <div className="grid grid-2 gap-1">
                  {allPerms.map((p, i) => [tieuDeNhom(p, i, 'manager'), (
                    <label key={`manager-${p.key}`} className="flex flex-center gap-1" style={{ 
                      padding: '0.5rem 0.75rem', 
                      cursor: 'pointer',
                      background: permissions.manager?.[p.key] ? '#fef9c3' : '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      fontSize: '0.9rem'
                    }}>
                      <input 
                        type="checkbox" 
                        checked={permissions.manager?.[p.key] || false} 
                        onChange={() => togglePermission('manager', p.key)}
                        style={{ width: '16px', height: '16px' }}
                      />
                      <span style={{ flex: 1 }}>{p.label}</span>
                    </label>
                  )])}
                </div>
              </div>

              {/* PHÂN QUYỀN CHO STAFF */}
              <div style={{ 
                padding: '1rem', 
                background: '#f0fdf4', 
                borderRadius: '12px',
                border: '2px solid #86efac'
              }}>
                <div style={{ 
                  fontWeight: 'bold', 
                  marginBottom: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#166534'
                }}>
                  👤 Phân quyền cho Staff
                </div>
                <div className="grid grid-2 gap-1">
                  {allPerms.map((p, i) => [tieuDeNhom(p, i, 'staff'), (
                    <label key={`staff-${p.key}`} className="flex flex-center gap-1" style={{ 
                      padding: '0.5rem 0.75rem', 
                      cursor: 'pointer',
                      background: permissions.staff?.[p.key] ? '#dcfce7' : '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      fontSize: '0.9rem'
                    }}>
                      <input 
                        type="checkbox" 
                        checked={permissions.staff?.[p.key] || false} 
                        onChange={() => togglePermission('staff', p.key)}
                        style={{ width: '16px', height: '16px' }}
                      />
                      <span style={{ flex: 1 }}>{p.label}</span>
                    </label>
                  )])}
                </div>
              </div>
            </>
          ) : tab === 'backup' ? (
            /* TAB SAO LƯU */
            <>
              <div className="card-title">📦 Sao lưu & Khôi phục (Excel)</div>

              {backupInfo?.error && (
                <div style={{ background: '#fef2f2', color: '#dc2626', padding: '0.75rem 1rem', borderRadius: 8, marginBottom: '1rem', fontSize: 13.5 }}>
                  🔒 {backupInfo.error}
                </div>
              )}

              {/* Thống kê bảng */}
              {backupInfo && backupInfo.tables && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ 
                    background: '#f0fdf4', 
                    padding: '0.75rem 1rem', 
                    borderRadius: '8px', 
                    marginBottom: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}>
                    <span>🗄️ Turso Cloud • <strong>{backupInfo.totalRows}</strong> dòng dữ liệu</span>
                    <button 
                      className="btn btn-primary"
                      onClick={downloadBackupAll}
                      disabled={exporting}
                      style={{ fontSize: '0.85rem' }}
                    >
                      {exporting ? '⏳ Đang xuất...' : '📥 Tải tất cả (.xlsx)'}
                    </button>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table className="table" style={{ fontSize: '0.9rem' }}>
                      <thead>
                        <tr>
                          <th>Bảng</th>
                          <th style={{ textAlign: 'right' }}>Số dòng</th>
                          <th style={{ width: '100px', textAlign: 'center' }}>Tải về</th>
                        </tr>
                      </thead>
                      <tbody>
                        {backupInfo.tables.map(t => (
                          <tr key={t.name}>
                            <td>
                              <div style={{ fontWeight: '500' }}>{t.label}</div>
                              <div style={{ fontSize: '0.8rem', color: '#888' }}>{t.name}</div>
                            </td>
                            <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{t.count}</td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                onClick={() => downloadBackupTable(t.name)}
                                style={{
                                  background: 'none',
                                  border: '1px solid #ddd',
                                  borderRadius: '4px',
                                  padding: '4px 8px',
                                  cursor: 'pointer',
                                  fontSize: '0.8rem'
                                }}
                              >
                                📥 xlsx
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Khôi phục */}
              <div style={{ 
                background: '#fef3c7', 
                padding: '1rem', 
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                <strong>⚠️ Khôi phục từ file Excel</strong>
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#666' }}>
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
              </div>

              {/* Hướng dẫn */}
              <div style={{ 
                padding: '1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                fontSize: '0.9rem'
              }}>
                <strong>💡 Hướng dẫn:</strong>
                <ul style={{ margin: '0.5rem 0 0 1rem', padding: 0 }}>
                  <li>Nên backup định kỳ mỗi ngày</li>
                  <li>"Tải tất cả" → 1 file Excel chứa toàn bộ data</li>
                  <li>Tải từng bảng để kiểm tra hoặc chỉnh sửa riêng</li>
                  <li>Khôi phục: upload file đã tải → xem preview → xác nhận</li>
                </ul>
              </div>
              {isAdmin && <KhoaSaoLuuPos />}   {/* SAOLUU-DEM-1: sao lưu tự động lên Google Drive — chỉ chủ quán */}
            </>
          ) : tab === 'loyalty' ? (
            /* TAB ĐIỂM THƯỞNG (LOY-1) */
            <>
              <div className="card-title" style={{ margin: '0 0 0.5rem' }}>🎁 Điểm thưởng</div>
              <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 1rem' }}>
                Các con số dưới đây lưu trong cài đặt, không nằm trong code. Chỉnh xong bấm Lưu là áp dụng ngay.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid #eee' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Bật tích điểm</div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>Tắt thì đơn không cộng điểm</div>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox"
                    checked={loyalty.loyalty_enabled === 'true' || loyalty.loyalty_enabled === true}
                    onChange={e => setLoyalty({ ...loyalty, loyalty_enabled: e.target.checked ? 'true' : 'false' })} />
                  <span>{(loyalty.loyalty_enabled === 'true' || loyalty.loyalty_enabled === true) ? 'Đang bật' : 'Đang tắt'}</span>
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid #eee' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Bao nhiêu tiền = 1 điểm</div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>Mặc định 10.000đ</div>
                </div>
                <input type="number" className="input" style={{ width: 140, textAlign: 'right' }} min="1000" step="1000"
                  value={loyalty.loyalty_earn_per_amount}
                  onChange={e => setLoyalty({ ...loyalty, loyalty_earn_per_amount: e.target.value })} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid #eee' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Hạn điểm</div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>Cuốn chiếu theo quý: điểm tích quý nào → hết hạn đầu quý đó năm sau</div>
                </div>
                <select className="input" style={{ width: 180 }}
                  value={loyalty.loyalty_expiry_mode}
                  onChange={e => setLoyalty({ ...loyalty, loyalty_expiry_mode: e.target.value })}>
                  <option value="none">Không hết hạn</option>
                  <option value="quarter">Cuốn chiếu theo quý</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid #eee', opacity: 0.55 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Món trị liệu nhân đôi ×2</div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>Để sau — bật khi có app</div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', background: '#f3f4f6', padding: '4px 10px', borderRadius: 6 }}>Chưa bật</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button className="btn btn-primary" onClick={saveLoyalty} disabled={saving}>
                  <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>
              <TichDiem />
              <MauVoucher />
            </>
          ) : tab === 'signup' ? (
            /* TAB ƯU ĐÃI KHÁCH MỚI (Bước 4) */
            <>
              {/* ═══ POS-NHANDIEM-UI-v1 · Nhân điểm từ mã bill ═══════════════════
                  Đặt TRƯỚC khối voucher vì đây là chương trình chính từ 18.09.
                  Hai chương trình dùng CHUNG một mã in trên bill nhưng độc lập
                  nhau — bật tắt riêng, lưu riêng. */}
              <div className="card-title" style={{ margin: '0 0 0.5rem' }}>⭐ Nhân điểm từ mã bill</div>
              <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 1rem' }}>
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
                  <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 6px' }}>Hệ số nhân</p>
                  <input
                    className="input" type="number" min="1" step="1"
                    value={nhanDiemCfg.nhandiem_he_so}
                    onChange={e => setNhanDiemCfg({ ...nhanDiemCfg, nhandiem_he_so: e.target.value })}
                  />
                  <p style={{ fontSize: 12, color: '#9ca3af', margin: '4px 0 0' }}>2 = gấp đôi · 3 = gấp ba</p>
                </div>
                <div style={{ minWidth: 150 }}>
                  <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 6px' }}>Hạn của mã (giờ)</p>
                  <input
                    className="input" type="number" min="1" step="1"
                    value={nhanDiemCfg.nhandiem_han_gio}
                    onChange={e => setNhanDiemCfg({ ...nhanDiemCfg, nhandiem_han_gio: e.target.value })}
                  />
                  <p style={{ fontSize: 12, color: '#9ca3af', margin: '4px 0 0' }}>24 = một ngày · 168 = một tuần</p>
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={nhanDiemCfg.nhandiem_chi_lan_dau === '1'}
                  onChange={e => setNhanDiemCfg({ ...nhanDiemCfg, nhandiem_chi_lan_dau: e.target.checked ? '1' : '0' })}
                />
                Mỗi số điện thoại chỉ nhận một lần
                <span style={{ fontSize: 12, color: '#9ca3af' }}>— bỏ tick để chạy chương trình cho mọi lần mua</span>
              </label>

              <button className="btn btn-primary" onClick={saveNhanDiemCfg} disabled={saving}
                style={{ marginBottom: 28 }}>
                {saving ? 'Đang lưu...' : 'Lưu cấu hình nhân điểm'}
              </button>

              <div style={{ borderTop: '1px solid #e5e7eb', marginBottom: 20 }} />

              <div className="card-title" style={{ margin: '0 0 0.5rem' }}>🎯 Ưu đãi khách mới</div>
              <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 1rem' }}>
                Chương trình CŨ: đổi mã lấy phiếu giảm giá. Dùng CHUNG mã in trên bill với chương trình
                nhân điểm ở trên, nhưng bật tắt và lưu riêng.
                Bỏ qua nếu SĐT đơn đó đã từng đổi ưu đãi này trước đây.
                <br />
                <b>Từ 18.09:</b> tạo tài khoản lần đầu vốn đã có mã giảm giá riêng, nên chương trình này
                sẽ tắt khi App khách hàng xong. Giữ lại để không có khoảng trống.
              </p>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={signupCfg.signup_enabled === 'true' || signupCfg.signup_enabled === true}
                  onChange={e => setSignupCfg({ ...signupCfg, signup_enabled: e.target.checked ? 'true' : 'false' })}
                />
                Bật chương trình (in mã trên bill)
              </label>

              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 6px' }}>Kiểu khuyến mãi</p>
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
                  <label style={{ fontSize: 12, color: '#6b7280' }}>Loại giảm</label>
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
                  <label style={{ fontSize: 12, color: '#6b7280' }}>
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
                    <label style={{ fontSize: 12, color: '#6b7280' }}>Đơn tối thiểu (đ)</label>
                    <input
                      className="input"
                      type="number"
                      value={signupCfg.signup_min_order}
                      onChange={e => setSignupCfg({ ...signupCfg, signup_min_order: e.target.value })}
                    />
                  </div>
                )}
                <div>
                  <label style={{ fontSize: 12, color: '#6b7280' }}>Hạn dùng voucher sau khi đổi (ngày)</label>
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
                  <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 6px' }}>
                    Nhóm sản phẩm được áp ({signupGroupMembers.size} món đã chọn) — tick trong danh sách bên dưới
                  </p>
                  <div style={{ maxHeight: 240, overflowY: 'auto', border: '1px solid #e5e7eb', borderRadius: 8, padding: 8 }}>
                    {products.map(p => {
                      const uid = getUniqueId(p);
                      return (
                        <label key={uid} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', fontSize: 13 }}>
                          <input
                            type="checkbox"
                            checked={signupGroupMembers.has(uid)}
                            onChange={() => toggleSignupGroupMember(uid)}
                          />
                          {p.name} <span style={{ color: '#9ca3af' }}>({(p.price || 0).toLocaleString('vi-VN')}đ)</span>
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
              <div style={{ marginTop: 24, borderTop: '1px solid #e5e7eb', paddingTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div className="card-title" style={{ margin: 0, fontSize: 15 }}>
                    📋 SĐT đã nhận ưu đãi ({claimedSignupCodes.length})
                  </div>
                  <button className="btn btn-outline" style={{ fontSize: 12, padding: '4px 10px' }} onClick={loadClaimedSignupCodes}>
                    🔄 Làm mới
                  </button>
                </div>
                <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 8px' }}>
                  Mỗi SĐT chỉ claim được 1 lần trong đời — dùng nút "Hoàn tác" bên dưới để dọn dữ liệu
                  test (SĐT bịa lúc thử nghiệm), tránh chiếm mất suất claim thật của khách sau này.
                </p>
                {claimedSignupCodes.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#9ca3af' }}>Chưa có ai claim.</p>
                ) : (
                  <div style={{ maxHeight: 320, overflowY: 'auto', border: '1px solid #e5e7eb', borderRadius: 8 }}>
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
                            <td style={{ color: '#6b7280' }}>{row.claimed_at}</td>
                            <td>
                              <button
                                className="btn btn-outline"
                                style={{ fontSize: 11, padding: '2px 8px', color: '#dc2626', borderColor: '#dc2626' }}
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
              <div className="card-title" style={{ margin: '0 0 0.5rem' }}>🎫 Kho quà đổi điểm</div>
              <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 1rem' }}>
                Danh sách "bao nhiêu điểm đổi được gì". Khách sẽ đổi trên app; đây là nơi bạn quản.
              </p>

              {/* form thêm quà */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end', padding: '0.75rem', background: '#f9fafb', borderRadius: 8, marginBottom: '1rem' }}>
                <div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>Tên quà</div>
                  <input className="input" style={{ width: 170 }} placeholder="Phiếu giảm 20k"
                    value={rewardForm.name} onChange={e => setRewardForm({ ...rewardForm, name: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>Giá (điểm)</div>
                  <input type="number" className="input" style={{ width: 90, textAlign: 'right' }} min="1"
                    value={rewardForm.points_cost} onChange={e => setRewardForm({ ...rewardForm, points_cost: e.target.value })} />
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>Loại giảm</div>
                  <select className="input" style={{ width: 120 }}
                    value={rewardForm.discount_type} onChange={e => setRewardForm({ ...rewardForm, discount_type: e.target.value })}>
                    <option value="fixed">Số tiền (đ)</option>
                    <option value="percent">Phần trăm (%)</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>Trị giá</div>
                  <input type="number" className="input" style={{ width: 90, textAlign: 'right' }} min="1"
                    value={rewardForm.discount_value} onChange={e => setRewardForm({ ...rewardForm, discount_value: e.target.value })} />
                </div>
                {rewardForm.discount_type === 'percent' && (
                  <div>
                    <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>Giảm tối đa (đ)</div>
                    <input type="number" className="input" style={{ width: 100, textAlign: 'right' }} min="0" placeholder="0 = không giới hạn"
                      value={rewardForm.max_discount} onChange={e => setRewardForm({ ...rewardForm, max_discount: e.target.value })} />
                  </div>
                )}
                <div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>Hạn (ngày)</div>
                  <input type="number" className="input" style={{ width: 80, textAlign: 'right' }} min="1"
                    value={rewardForm.valid_days} onChange={e => setRewardForm({ ...rewardForm, valid_days: e.target.value })} />
                </div>
                <button className="btn btn-primary" onClick={addReward} disabled={saving}>
                  <Plus size={16} /> Thêm
                </button>
              </div>

              {/* danh sách quà */}
              {rewards.length === 0 ? (
                <p style={{ color: '#9ca3af', fontSize: 13 }}>Chưa có quà nào. Thêm ở trên.</p>
              ) : (
                <table className="table" style={{ width: '100%', fontSize: 13 }}>
                  <thead>
                    <tr style={{ color: '#6b7280', textAlign: 'left' }}>
                      <th style={{ padding: '6px 8px' }}>Tên quà</th>
                      <th style={{ padding: '6px 8px', textAlign: 'right' }}>Giá điểm</th>
                      <th style={{ padding: '6px 8px' }}>Ưu đãi</th>
                      <th style={{ padding: '6px 8px', textAlign: 'center' }}>Hạn</th>
                      <th style={{ padding: '6px 8px', textAlign: 'center' }}>Trạng thái</th>
                      <th style={{ padding: '6px 8px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rewards.map(r => (
                      <tr key={r.id} style={{ borderTop: '1px solid #eee', opacity: r.is_active ? 1 : 0.5 }}>
                        <td style={{ padding: '8px' }}>{r.name}</td>
                        <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>{r.points_cost} đ</td>
                        <td style={{ padding: '8px' }}>
                          {r.discount_type === 'percent'
                            ? `Giảm ${r.discount_value}%`
                            : `Giảm ${Number(r.discount_value).toLocaleString('vi-VN')}đ`}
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
              )}
            </>
          ) : tab === 'flash' ? (
            /* TAB FLASH SALE (F1) */
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '0 0 0.25rem' }}>
                <div className="card-title" style={{ margin: 0 }}>⚡ Flash sale</div>
                <span style={{
                  marginLeft: 'auto', fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
                  background: !flash.enabled ? '#f1f5f9' : flash.is_flash_now ? '#fee2e2' : '#f1f5f9',
                  color: !flash.enabled ? '#64748b' : flash.is_flash_now ? '#b91c1c' : '#475569',
                }}>
                  {!flash.enabled ? 'Đang tắt'
                    : flash.is_flash_now ? `🔴 ĐANG FLASH (VN ${flash.server_time_vn})`
                    : `⚪ Ngoài giờ (VN ${flash.server_time_vn})`}
                </span>
              </div>
              <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 1rem' }}>
                Giảm giá theo khung giờ cho một số món. Trạng thái tính theo giờ Việt Nam ở máy chủ. App KH đọc cấu hình này để hiện đếm ngược.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid #eee' }}>
                <div><div style={{ fontWeight: 600 }}>Bật flash sale</div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>Tắt thì không món nào được giảm</div></div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={flash.enabled}
                    onChange={e => setFlash({ ...flash, enabled: e.target.checked })} />
                  <span>{flash.enabled ? 'Đang bật' : 'Đang tắt'}</span>
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid #eee' }}>
                <div><div style={{ fontWeight: 600 }}>Khung giờ <span style={{ color: '#7c3aed' }}>(giờ Việt Nam)</span></div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>Chỉ giảm trong khoảng này mỗi ngày</div></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="time" className="input" style={{ width: 110 }} value={flash.start}
                    onChange={e => setFlash({ ...flash, start: e.target.value })} />
                  <span style={{ color: '#9ca3af' }}>→</span>
                  <input type="time" className="input" style={{ width: 110 }} value={flash.end}
                    onChange={e => setFlash({ ...flash, end: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid #eee' }}>
                <div><div style={{ fontWeight: 600 }}>% giảm</div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>Áp cho các món được tích bên dưới</div></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <input type="number" className="input" style={{ width: 80, textAlign: 'right' }} min="1" max="90"
                    value={flash.percent} onChange={e => setFlash({ ...flash, percent: e.target.value })} />
                  <span>%</span>
                </div>
              </div>

              <div style={{ paddingTop: '0.75rem', borderTop: '1px solid #eee', marginTop: '0.5rem' }}>
                <div style={{ fontWeight: 600, marginBottom: 2 }}>
                  Chọn món được sale <span style={{ fontWeight: 400, color: '#9ca3af', fontSize: 12 }}>· {flash.product_keys.length} món</span>
                </div>
                <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 8 }}>Tích món muốn giảm. Món không tích giữ giá gốc.</div>
                {allProducts.length === 0 ? (
                  <div style={{ color: '#9ca3af', fontSize: 13 }}>Đang tải sản phẩm...</div>
                ) : (
                  <div style={{ maxHeight: 320, overflowY: 'auto', border: '1px solid #eee', borderRadius: 8 }}>
                    {allProducts.filter(p => p.price > 0).map(p => {
                      const uid = p.unique_id;
                      const checked = flash.product_keys.includes(uid);
                      const pct = parseInt(flash.percent) || 0;
                      const fp = Math.round(p.price * (1 - pct / 100));
                      return (
                        <label key={uid} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderTop: '1px solid #f3f4f6', cursor: 'pointer' }}>
                          <input type="checkbox" checked={checked} onChange={() => toggleFlashProduct(uid)} />
                          <span style={{ flex: 1, fontSize: 14 }}>
                            {p.name} <span style={{ fontSize: 11, color: '#9ca3af' }}>({uid})</span>
                          </span>
                          {checked ? (
                            <span style={{ fontSize: 13 }}>
                              <s style={{ color: '#9ca3af' }}>{p.price.toLocaleString('vi-VN')}đ</s>{' '}
                              <b style={{ color: '#b91c1c' }}>{fp.toLocaleString('vi-VN')}đ</b>
                            </span>
                          ) : (
                            <span style={{ fontSize: 13, color: '#9ca3af' }}>{p.price.toLocaleString('vi-VN')}đ</span>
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
              <div className="card-title" style={{ margin: '1.5rem 0 0.5rem' }}>🎫 Mã giảm & giá hạng</div>
              <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 0.5rem' }}>
                Bỏ tích: khách hội viên chỉ được một trong hai — giá hạng hoặc mã, máy tự chọn cái giảm nhiều hơn.
              </p>
              {LOAI_MA_CHUNG.map(([k, ten]) => (
                <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.5rem 0', borderTop: '1px solid #eee' }}>
                  <input type="checkbox" checked={uuDaiChung[k] === '1'}
                    onChange={e => setUuDaiChung(prev => ({ ...prev, [k]: e.target.checked ? '1' : '0' }))} />
                  <span style={{ fontWeight: 600, minWidth: 120 }}>{ten}</span>
                  <span style={{ fontSize: 13 }}>Dùng chung với giá hạng</span>
                </label>
              ))}
              <div style={{ padding: '0.5rem 0', borderTop: '1px solid #eee', fontSize: 13, color: '#6b7280' }}>Quà đổi điểm: luôn dùng chung</div>
              <div style={{ marginTop: '0.5rem' }}>
                <button className="btn btn-primary" onClick={saveUuDaiChung} disabled={saving}>
                  <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>
            </>
          ) : tab === 'gioHoatDong' ? (
            <><GioHoatDong /><CaiDatChuong /></>   /* KH-MUA-1: chuông đơn App cùng thẻ giờ hoạt động */
          ) : tab === 'inPhieu' ? (
            <InPhieu />
          ) : tab === 'manKhach' ? (
            <CaiDatManKhach />
          ) : tab === 'chuongTrinh' ? (
            <CaiDatChuongTrinh />
          ) : tab === 'pin' ? (
            <PinChuQuan />
          ) : tab === 'appKh' ? (
            <AppKhachHang />
          ) : tab === 'goiNap' ? (
            <GoiNap />
          ) : tab === 'giaoHang' ? (
            <CaiDatGiaoHang />
          ) : tab === 'quangCao' ? (
            <QuangCao />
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
                  <option value="staff">👤 Staff</option>
                  <option value="manager">📋 Manager</option>
                  <option value="owner">👑 Owner</option>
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
              <p style={{ marginBottom: '1rem', color: '#666' }}>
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
                  <p style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '0.25rem' }}>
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
              <h3 style={{ margin: 0 }}>⚠️ Xác nhận khôi phục</h3>
              <button className="btn-close" onClick={() => setShowRestoreConfirm(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ color: '#dc2626', fontWeight: '500', marginTop: 0 }}>
                Dữ liệu hiện tại sẽ bị ghi đè bởi file backup!
              </p>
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
                        {!p.recognized && <span style={{ color: '#ef4444', fontSize: '0.8rem' }}> (bỏ qua)</span>}
                      </td>
                      <td style={{ textAlign: 'right' }}>{p.currentRows}</td>
                      <td style={{ textAlign: 'center' }}>→</td>
                      <td style={{ textAlign: 'right', fontWeight: 'bold', color: p.fileRows > 0 ? '#2563eb' : '#999' }}>
                        {p.fileRows}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowRestoreConfirm(false)} disabled={restoring}>
                Hủy
              </button>
              <button 
                className="btn" 
                style={{ background: '#dc2626', color: 'white' }}
                onClick={confirmRestore}
                disabled={restoring}
              >
                {restoring ? '⏳ Đang khôi phục...' : '⚠️ Xác nhận ghi đè'}
              </button>
            </div>
          </div>
        </div>
      )}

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
          border-bottom: 1px solid #e2e8f0;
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
          border-top: 1px solid #e2e8f0;
        }
        .btn-close {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.25rem;
          color: #64748b;
        }
        .btn-close:hover {
          color: #1e293b;
        }
        .form-group {
          margin-bottom: 1rem;
        }
        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          color: #374151;
        }
        .btn-sm {
          padding: 0.25rem 0.5rem;
          font-size: 0.85rem;
        }
        .badge-warning {
          background: #fef3c7;
          color: #b45309;
        }
        .badge-info {
          background: #dbeafe;
          color: #1d4ed8;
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

// NHOM-MON-1: Cài đặt › Giá bán & nhóm món — MỘT danh sách nhóm cho quầy, App KH, Kho. Mã nhóm không đổi; chỉ tên, thứ tự, hai công tắc. Máy chủ chặn (409) xoá nhóm còn món / nhóm gốc.
function NhomMon({ duocSua }) {
  const [ds, setDs] = useState(null);
  const [tenMoi, setTenMoi] = useState('');
  const [suaMa, setSuaMa] = useState(null);
  const [tenSua, setTenSua] = useState('');
  const [xem, setXem] = useState([]);
  const [dang, setDang] = useState(false);
  const tai = async () => {
    try {
      const [n, x] = await Promise.all([api.get('/products/nhom'), api.get('/products/nhom/xem-truoc')]);
      setDs(n.data || []); setXem(x.data || []);
    } catch (e) { baoLoiTu('tải nhóm món', e); }
  };
  useEffect(() => { tai(); }, []);
  const lam = async (viec, fn) => {
    if (dang) return;
    setDang(true);
    try { await fn(); await tai(); } catch (e) { baoLoiTu(viec, e); } finally { setDang(false); }
  };
  const doiViTri = (i, d) => { const m = ds.map((g) => g.ma); [m[i], m[i + d]] = [m[i + d], m[i]]; return lam('đổi thứ tự', () => api.put('/products/nhom-thu-tu', { ma: m })); };
  const nhomTrenApp = [...new Map(xem.map((x) => [x.nhom, x])).values()].sort((a, b) => a.nhom_thu_tu - b.nhom_thu_tu);
  if (!ds) return null;
  return (
    <div className="card" style={{ marginBottom: '1rem', background: '#fafafa' }}>
      <div className="card-title">Nhóm món</div>
      <p style={{ fontSize: '0.85rem', color: '#666', margin: '0 0 0.5rem' }}>Tên và thứ tự ở đây đổi cho cả quầy, App khách hàng và Kho. Mã nhóm giữ nguyên nên ghi chú nhanh, voucher, đơn cũ không đổi.</p>
      <table className="table">
        <thead><tr><th>Nhóm</th><th>Hiện ở quầy</th><th>Hiện trên App</th>{duocSua && <th></th>}</tr></thead>
        <tbody>
          {ds.map((g, i) => (
            <tr key={g.ma}>
              <td>{suaMa === g.ma
                ? <input className="input" value={tenSua} maxLength={40} onChange={(e) => setTenSua(e.target.value)} />
                : <strong>{g.ten}</strong>}</td>
              <td><input type="checkbox" checked={!!g.hien_quay} disabled={!duocSua || dang} onChange={(e) => lam('đổi hiện ở quầy', () => api.put(`/products/nhom/${g.ma}`, { hien_quay: e.target.checked ? 1 : 0 }))} /></td>
              <td><input type="checkbox" checked={!!g.hien_app} disabled={!duocSua || dang} onChange={(e) => lam('đổi hiện trên App', () => api.put(`/products/nhom/${g.ma}`, { hien_app: e.target.checked ? 1 : 0 }))} /></td>
              {duocSua && (
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn btn-outline" disabled={dang || i === 0} onClick={() => doiViTri(i, -1)}>Lên</button>{' '}
                  <button className="btn btn-outline" disabled={dang || i === ds.length - 1} onClick={() => doiViTri(i, 1)}>Xuống</button>{' '}
                  {suaMa === g.ma
                    ? <button className="btn btn-primary" disabled={dang} onClick={() => lam('sửa tên nhóm', async () => { await api.put(`/products/nhom/${g.ma}`, { ten: tenSua }); setSuaMa(null); })}>Lưu tên</button>
                    : <button className="btn btn-outline" disabled={dang} onClick={() => { setSuaMa(g.ma); setTenSua(g.ten); }}>Sửa tên</button>}{' '}
                  <button className="btn btn-outline" disabled={dang} onClick={() => { if (window.confirm(`Xoá nhóm "${g.ten}"? Chỉ xoá được nhóm không còn món.`)) lam('xoá nhóm', () => api.delete(`/products/nhom/${g.ma}`)); }}><Trash2 size={14} /></button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {duocSua && (
        <div className="flex gap-1 mt-1">
          <input className="input" placeholder="Tên nhóm mới" value={tenMoi} maxLength={40} onChange={(e) => setTenMoi(e.target.value)} />
          <button className="btn btn-primary" disabled={dang || !tenMoi.trim()} onClick={() => lam('thêm nhóm', async () => { await api.post('/products/nhom', { ten: tenMoi }); setTenMoi(''); })}><Plus size={16} /> Thêm nhóm</button>
        </div>
      )}
      <div style={{ marginTop: '0.75rem', fontSize: '0.85rem' }}>
        <strong>Xem trước: khách thấy trên App</strong>
        <div>{nhomTrenApp.length ? nhomTrenApp.map((n) => `${n.nhom_ten} (${xem.filter((x) => x.nhom === n.nhom).length} món)`).join(' · ') : 'Chưa có món nào hiện trên App'}</div>
      </div>
    </div>
  );
}
