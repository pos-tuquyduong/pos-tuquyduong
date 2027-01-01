/**
 * POS - Main Layout with Sidebar + Bottom Navigation (Mobile)
 */

import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ErrorBoundary from './ErrorBoundary';
import ThongBao, { DaiMang, NutChuong, VienBanHang } from './ThongBao';   // BAO-1a + TB-XEP-1: thông báo nổi (ThongBao gắn một lần), dải mất mạng, 🔔
import { baoXong, baoLoiTu, baoGoc, laManBanHang } from './thongBaoKho.js';
import { 
  ShoppingCart, 
  Users, 
  Package, 
  BarChart3,
  LogOut,
  Menu,
  X,
  Warehouse,
  LayoutGrid,
  Bell,
  Clock,
  Bike,
  Monitor,
  ClipboardCheck
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import logo from '../assets/logo_TQD_bieu_tuong.png';   // GIAO-DIEN-4: logo thương hiệu (cùng bản TheQr.jsx dùng)
import { dungMenu, soDo } from '../pages/QuanLy/menu';
import { useGhiDuongTruoc } from './NutLui';   // GIAO-DIEN-5: nút ← của màn con biết màn đứng ngay trước
import { chanLink, diHoacHoi, dangKyHoi } from '../utils/chuaLuu';   // QUAN-TT-1: còn thay đổi chưa lưu → bấm menu / Màn khách / Đăng xuất / thẻ thông báo hỏi trước
import HopHoi from '../pages/Kho/HopHoi';
// POS-DODNO-v1: goi qua lop chung, KHONG fetch tran (luat banh coc cua bo kiem)
import { soNoApi, giaoHangApi } from '../utils/api';
import { useDonApp } from './DonAppNoi';   // KH-MUA-1 + GIAO-DIEN-1: đơn App + chuông, số đỏ ở menu (thẻ đơn mới: TB-XEP-1 A2, trong DonAppNoi)
import { useViec, DaiViec } from './ViecNoi';   // VIEC-DUYET-1 A7: số vàng ở mục Việc + tiếng theo loại + dải Cần duyệt
import { suKienShip, docDaBao, ghiDaBao } from '../utils/shipBao';   // TB-XEP-1 A3: thẻ 🛵 khi chuyến giao đổi trạng thái
import BaoDienThoai from './BaoDienThoai';   // THONG-BAO-POS-1: hộp "Báo về điện thoại này" (mở từ khối tên người)
import ThanhTramIn from './ThanhTramIn';   // P17: thanh đỏ / vàng của trạm in ở MỌI màn
import DaiTest, { NutVeTest } from './DaiTest';   // BAN-THAT-1
import DaiHo from './DaiHo';   // DONVI-1b: hộ đang bán → tông màu + dải tên + dải nhắc chờ đổi
import ThanhLoiAhamove from './ThanhLoiAhamove';   // GIAO-MA-TAI-1 A7: lỗi Ahamove gộp theo số phút máy chủ trả — chỉ ở màn Bán hàng + Giao hàng
const NHIP_CANH_BAO_AHA_MS = 30000;
const NHIP_SHIP_MS = 30000;

// GIAO-DIEN-4 C1: khẩu hiệu dưới logo — MỘT chỗ (để đóng gói cho quán khác chỉ sửa dòng này)
const KHAU_HIEU = 'Đông Y Dưỡng Thể';

// GIAO-DIEN-4b B1: tên vai trò hiện cho người dùng — MỘT bảng; vai trò chưa có trong bảng thì hiện nguyên mã (không rỗng, không đoán)
const TEN_VAI_TRO = { owner: 'Chủ quán', manager: 'Quản lý', staff: 'Nhân viên' };
export const tenVaiTro = (ma) => (ma && Object.prototype.hasOwnProperty.call(TEN_VAI_TRO, ma) ? TEN_VAI_TRO[ma] : ma || '');

/** GIAO-DIEN-4b E2: ruột menu (logo + khẩu hiệu · các mục · người đăng nhập + Đăng xuất) — MỘT khối cho thanh bên máy tính và menu kéo ra trên điện thoại. */
function NoiDungMenu({ navItems, user, donApp, soViec = 0, dangXuat, moBao, chon, onHanhDong, chanRoi, children }) {
  return (
    <>
      <div className="sidebar-header">
        <img src={logo} alt="Tứ Quý Đường" />
        <b className="sidebar-ten">Tứ Quý Đường</b>
        <small className="sidebar-khau-hieu">{KHAU_HIEU}</small>
      </div>
      {children}
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          if (item.hanhDong) {   // GIAO-DIEN-5 D4: mục LÀM việc (không đổi màn bằng đường dẫn)
            return (
              <button key={item.hanhDong} type="button" className="nav-item" onClick={() => { chon?.(); onHanhDong?.(item.hanhDong); }}>
                <item.icon size={20} />
                <span>{item.ten}</span>
              </button>
            );
          }
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              end={item.to === '/'}
              onClick={(e) => { chon?.(); chanRoi(e, item.to); }}
            >
              <item.icon size={20} />
              <span>{item.ten}</span>
              {soDo(item.to, { donApp: donApp.soMoi, viec: soViec }) > 0
                && <span className={`nav-badge${item.to === '/viec' ? ' vang' : ''}`}>{soDo(item.to, { donApp: donApp.soMoi, viec: soViec })}</span>}
            </NavLink>
          );
        })}
        <NutVeTest xong={chon} />   {/* BAN-THAT-1b: chỉ hiện khi đang ở phần đơn thật giữa lúc test; cuối danh sách cho khỏi chạm nhầm */}
      </nav>
      <div className="sidebar-chan">
        <div className="sidebar-nguoi">
          {user?.display_name || user?.username}
          <small>{tenVaiTro(user?.role)}</small>
        </div>
        <button type="button" onClick={() => { chon?.(); moBao(); }} className="btn btn-outline sidebar-thoat">   {/* THONG-BAO-POS-1 */}
          <Bell size={16} />
          Báo về điện thoại này
        </button>
        <button onClick={() => { chon?.(); dangXuat(); }} className="btn btn-outline sidebar-thoat">   {/* đóng ngăn kéo trước: hộp hỏi không bị ngăn kéo che */}
          <LogOut size={16} />
          Đăng xuất
        </button>
      </div>
    </>
  );
}

export default function Layout() {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const donApp = useDonApp();
  const viec = useViec(user?.username);
  useGhiDuongTruoc();

  // ═══ POS-DODNO-v1 · LOP 2 + 3: dai bao viec ket, bam vao la doi ngay ═══
  // Gop hai lop vao MOT khoi: thay so va xu ly ngay tai cho, khong phai di
  // tim man hinh khac. Goi qua soNoApi (lop chung) chu KHONG fetch tran.
  const [soNo, setSoNo] = useState({ cho: 0, canXem: 0 });
  const [dangDoi, setDangDoi] = useState(false);

  const xemSoNo = async () => {
    try {
      setSoNo(await soNoApi.xem());
    } catch { /* im lang: dai bao hong khong duoc lam hong ca man hinh */ }
  };

  useEffect(() => {
    xemSoNo();
    const h = setInterval(xemSoNo, 60000);
    return () => clearInterval(h);
  }, []);

  const doiNgay = async () => {
    if (dangDoi) return;
    setDangDoi(true);
    try {
      await soNoApi.doiNgay();
      await xemSoNo();
      baoXong('Đã gửi lại việc kho sang bên sản xuất');
    } catch (e) { baoLoiTu('gửi lại việc kho', e); }
    finally { setDangDoi(false); }
  };
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // GIAO-MA-TAI-1 A7: thanh lỗi Ahamove — hỏi máy chủ theo nhịp CHỈ khi đang ở Bán hàng hoặc Giao hàng
  const coThanhAha = location.pathname === '/' || location.pathname === '/giao-hang';
  const [canhBaoAha, setCanhBaoAha] = useState(null);
  useEffect(() => {
    if (!coThanhAha) return undefined;
    const xem = () => giaoHangApi.canhBao().then((r) => setCanhBaoAha(r.canh_bao ?? null))
      .catch(() => setCanhBaoAha(null));   // hỏi không được: bỏ thanh (không giữ số cũ như số mới); không báo thêm — thanh hỏng không làm hỏng màn bán
    xem();
    const h = setInterval(xem, NHIP_CANH_BAO_AHA_MS);
    return () => clearInterval(h);
  }, [coThanhAha]);

  // TB-XEP-1: thẻ góc phải nằm NGAY DƯỚI khu dải trên cùng (không đè nút "Trạm in" ...): đo chiều cao khu dải vào biến CSS --cao-dai
  const khuDai = useRef(null);
  useEffect(() => {
    const el = khuDai.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ghi = () => document.documentElement.style.setProperty('--cao-dai', `${el.offsetHeight}px`);
    const ro = new ResizeObserver(ghi);
    ro.observe(el);
    ghi();
    return () => { ro.disconnect(); document.documentElement.style.removeProperty('--cao-dai'); };
  }, []);

  // TB-XEP-1 A3: đổi trạng thái chuyến giao → thẻ 🛵 (đọc CHỈ-ĐỌC kho POS, không gọi Ahamove); tập "đã báo" lưu theo máy nên tải lại không báo lại
  useEffect(() => {
    let tat = false;
    const xemShip = async () => {
      try {
        const r = await giaoHangApi.trangThai();
        if (tat) return;
        const kq = suKienShip(r.chuyen, docDaBao());
        ghiDaBao(kq.daBao);
        kq.suKien.forEach(baoGoc);
      } catch { /* im lặng: nguồn báo hỏng không được làm hỏng màn bán */ }
    };
    xemShip();
    const h = setInterval(xemShip, NHIP_SHIP_MS);
    return () => { tat = true; clearInterval(h); };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };
  // QUAN-TT-1 A5: còn thay đổi chưa lưu (sổ thayDoiKho) mà rời màn bằng menu chính / Màn khách / Đăng xuất → hộp hỏi, [Bỏ thay đổi] mới đi
  const [hoiRoi, setHoiRoi] = useState(null);
  useEffect(() => { dangKyHoi(setHoiRoi); return () => dangKyHoi(null); }, []);   // hộp chung cho thẻ thông báo / dải / Trạm in (hoiTruoc)
  const chanRoi = (e, to) => to !== location.pathname + location.search && chanLink(e, () => navigate(to), setHoiRoi);   // đúng đường dẫn đang đứng: Link không dựng lại màn → không hỏi. So cả ?query (KHO-GON-3): màn con của Kho, thẻ của Việc nằm ở đó
  const dangXuat = () => diHoacHoi(handleLogout, setHoiRoi);
  const [baoMo, setBaoMo] = useState(false);   // THONG-BAO-POS-1: hộp "Báo về điện thoại này"

  // BH-2: menu 6 mục (máy tính) / 5 mục (điện thoại) — danh sách và quyền ở pages/QuanLy/menu.js. Các màn cũ chuyển vào trang Quản lý.
  const bieuTuong = [
    { to: '/', icon: ShoppingCart },
    { to: '/hom-nay', icon: BarChart3 },
    { to: '/orders', icon: Package },
    { to: '/don-app', icon: Bell },
    { to: '/viec', icon: ClipboardCheck },
    { to: '/customers', icon: Users },
    { to: '/kho', icon: Warehouse },
    { to: '/quan-ly', icon: LayoutGrid },
    { to: '/giao-hang', icon: Bike },
    { to: 'man-khach', icon: Monitor },   // mục hành động của ngăn "Thêm"
  ];
  const { mayTinh, dienThoai, them } = dungMenu(hasPermission);
  const gan = (m) => ({ ...m, icon: bieuTuong.find((b) => b.to === (m.to ?? m.hanhDong))?.icon || Menu });   // "Thêm" (to: null, không hanhDong) dùng icon Menu
  const navItems = mayTinh.map(gan);
  const bottomNavItems = dienThoai.map(gan);
  const themItems = them.map(gan);   // GIAO-DIEN-5 D4: ngăn kéo điện thoại chỉ chứa mục không có ở thanh dưới; thanh bên máy tính giữ navItems
  const lamHanhDong = (ma) => { if (ma === 'man-khach') diHoacHoi(() => navigate('/', { replace: location.pathname === '/', state: { moManKhach: Date.now() } }), setHoiRoi); };   // về Bán hàng + mở khung mã ghép (BanHangMoi đọc state)

  return (
    <div className={laManBanHang(location.pathname) ? 'app-layout o-ban-hang' : 'app-layout'}>   {/* o-ban-hang: điện thoại hạ nút chuông xuống dưới hàng chip nhóm (index.css) */}
      <ThongBao />
      {laManBanHang(location.pathname) && <VienBanHang />}   {/* Bán hàng: thông báo góc = MỘT viên ở thanh tiêu đề (chủ quán chọn c, Q3) */}
      <NutChuong lop="chuong-noi" keoDuoc />   {/* điện thoại: nút nổi, mặc định góc phải trên, kéo được tới mép trái / phải (CHUONG-KEO-1); máy tính: chuông ở đầu thanh trái */}
      {/* Sidebar - Desktop */}
      <aside className="sidebar">
        <NutChuong lop="chuong-trai" />
        <NoiDungMenu navItems={navItems} user={user} donApp={donApp} soViec={viec.so} dangXuat={dangXuat} moBao={() => setBaoMo(true)} chanRoi={chanRoi}>
          {/* POS-DODNO-v1: chi hien khi CO viec ket — khong co thi khong chiem cho */}
          {(soNo.cho > 0 || soNo.canXem > 0) && (
            <div
              onClick={doiNgay}
              title="Việc kho chưa gửi được sang bên sản xuất. Bấm để gửi lại ngay."
              style={{
                margin: '0.5rem 0.75rem', padding: '0.5rem 0.75rem', borderRadius: 8,
                background: soNo.canXem > 0 ? '#fee2e2' : '#fef3c7',
                color: soNo.canXem > 0 ? '#991b1b' : '#92400e',
                fontSize: '0.75rem', fontWeight: 600,
                cursor: dangDoi ? 'wait' : 'pointer', lineHeight: 1.35,
              }}
            >
              {dangDoi
                ? 'Đang gửi lại...'
                : <>
                    <Clock className="ic" size="1em" /> {soNo.cho > 0 && <>{soNo.cho} việc kho chờ gửi</>}
                    {soNo.cho > 0 && soNo.canXem > 0 && ' · '}
                    {soNo.canXem > 0 && <>{soNo.canXem} việc cần bạn xem</>}
                    <div style={{ fontWeight: 400, marginTop: 2 }}>Bấm để gửi lại ngay</div>
                  </>}
            </div>
          )}
        </NoiDungMenu>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div ref={khuDai} className="khu-dai">
          <DaiMang />
          <DaiHo chuong={laManBanHang(location.pathname) && <NutChuong lop="chuong-dai" />} />
          <DaiTest chuQuan={user?.role === 'owner'} />   {/* BAN-THAT-1 */}
          <ThanhTramIn />
          {coThanhAha && <ThanhLoiAhamove canhBao={canhBaoAha} />}
        </div>
        <DaiViec viec={viec} />   {/* VIEC-DUYET-1 A7: dải "Cần duyệt n yêu cầu mới" — ngoài khu-dai (không đổi --cao-dai của thẻ góc TB-XEP-1) */}
        {/* POS-2 (POS-ERRHANDLING-v1) — lưới đỡ BÊN TRONG: một màn hình vỡ
            thì sidebar và bottom-nav vẫn còn, nhân viên chuyển sang tab khác
            bán tiếp được. key theo đường dẫn để mỗi lần chuyển tab là lưới đỡ
            được dựng lại — nếu không, đã vỡ một lần là kẹt màn báo lỗi mãi. */}
        <ErrorBoundary key={location.pathname} label="Màn hình này">
          <Outlet />
        </ErrorBoundary>
      </main>

      {/* Bottom Navigation - Mobile */}
      <nav className="bottom-nav">
        {bottomNavItems.map((item) => (item.to === null ? (
          <button key={item.ten} className="bottom-nav-item" onClick={() => setMobileMenuOpen(true)}>
            <item.icon size={20} />
            <span>{item.ten}</span>
            {viec.so > 0 && <span className="nav-badge vang">{viec.so}</span>}
          </button>
        ) : (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `bottom-nav-item${item.to === '/' ? ' bottom-nav-giua' : ''}${isActive ? ' active' : ''}`}
            end={item.to === '/'}
            onClick={(e) => chanRoi(e, item.to)}
          >
            {item.to === '/' ? <span className="tron"><item.icon size={26} /></span> : <item.icon size={20} />}
            <span>{item.ten}</span>
          </NavLink>
        )))}
      </nav>

      {/* Mobile Menu Overlay — GIAO-DIEN-4b E2: cùng khối NoiDungMenu + sơn mài với thanh bên */}
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-menu" onClick={(e) => e.stopPropagation()}>
            <button className="mobile-menu-dong" aria-label="Đóng menu" onClick={() => setMobileMenuOpen(false)}>
              <X size={24} />
            </button>
            <NoiDungMenu navItems={themItems} user={user} donApp={donApp} soViec={viec.so} dangXuat={dangXuat} moBao={() => setBaoMo(true)} chanRoi={chanRoi} chon={() => setMobileMenuOpen(false)} onHanhDong={lamHanhDong} />
          </div>
        </div>
      )}
      <HopHoi hoi={hoiRoi} onO={() => setHoiRoi(null)} />
      {baoMo && <BaoDienThoai dong={() => setBaoMo(false)} />}
    </div>
  );
}
