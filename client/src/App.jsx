/**
 * POS System - Main App
 */

import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import Login from './pages/Login';
import Layout from './components/Layout';
import TrangChu from './pages/BanHang';
import Customers from './pages/Customers';
import Orders from './pages/Orders';
import Reports from './pages/Reports';
import Refunds from './pages/Refunds';
import Settings from './pages/Settings';
import DiscountCodes from './pages/DiscountCodes';
import InvoiceSettings from './pages/InvoiceSettings';
import Kho from './pages/Kho';
import Viec from './pages/Viec';   // VIEC-DUYET-1
import ThongBaoKhach from './pages/ThongBaoKhach';   // THONG-BAO-KM-1
import QuanLy from './pages/QuanLy/QuanLy';
import ThanhLoi from './pages/QuanLy/ThanhLoi';
import { duongMoiCuaThe } from './pages/QuanLy/menu';
import { laTheCaiDat } from './pages/CaiDat/theCaiDat';
import TuCapNhat from './components/TuCapNhat';   // BAN-MOI-1
import BanThat from './pages/BanThat/BanThat';   // BAN-THAT-1
import DonThu from './pages/DonThu';
import NhatKyCaiDat from './pages/NhatKyCaiDat';   // NHATKY-CAIDAT-1
import NhatKyHoatDong from './pages/QuanLy/NhatKyHoatDong';   // NHAT-KY-1
import ManKhach from './pages/ManKhach';   // MANKHACH-1
import GiaoHang from './pages/GiaoHang';   // GIAO-1
import TramIn from './pages/TramIn';   // P17
import VeTrang from './pages/TramIn/VeTrang';   // P17: trang vẽ của trạm in

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        color: '#64748b'
      }}>
        Đang tải...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// GON-MENU-1: thẻ "Giá bán & nhóm món" và "In phiếu kho" đã dời về Kho › Thiết lập — dấu trang cũ /settings?the=<mã> tự chuyển.
// GON-MENU-2: thẻ hợp lệ → Cài đặt (một thẻ); /settings trần hoặc thẻ lạ → /quan-ly (không còn trang Cài đặt đủ hàng nhóm — Quản lý là lối vào duy nhất).
function CaiDat() {
  const [timKiem] = useSearchParams();
  const the = timKiem.get('the');
  const moi = duongMoiCuaThe(the);
  if (moi) return <Navigate to={moi} replace />;
  return laTheCaiDat(the) ? <Settings /> : <Navigate to="/quan-ly" replace />;
}

// QUYEN-RA-1 L17: màn gõ thẳng địa chỉ cũng gác ĐÚNG quyền máy chủ của màn đó (không có quyền → về trang chủ, không hiện màn rỗng / báo sai).
// `quyen` là một khoá hoặc danh sách — có MỘT trong các khoá là vào được (màn nhiều thẻ, mỗi thẻ một quyền).
function CanQuyen({ quyen, children }) {
  const { hasPermission } = useAuth();
  return [].concat(quyen).some((q) => hasPermission(q)) ? children : <Navigate to="/" replace />;
}
// Báo cáo: thẻ Gói SP nạp bằng các đường GET /packages/customer-packages (chỉ đăng nhập) + kết thúc gói (refund_package); lối vào từ thẻ Gói ở Cài đặt (sua_khach).
const QUYEN_BAO_CAO = ['view_reports', 'sua_khach', 'refund_package'];

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/tram-in/ve" element={<VeTrang />} />   {/* P17: trạm in mở trang này (Edge chạy ẩn) — không đăng nhập, không gọi máy chủ */}

      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<TrangChu />} />
        <Route path="customers" element={<ThanhLoi man="customers"><Customers /></ThanhLoi>} />
        <Route path="balance" element={<Navigate to="/customers" replace />} />   {/* GIAO-DIEN-1 C: Số dư gộp vào Khách hàng — link cũ không gãy */}
        <Route path="orders" element={<ThanhLoi man="orders"><Orders /></ThanhLoi>} />
        <Route path="registrations" element={<Navigate to="/customers" replace />} />   {/* GIAO-DIEN-2: trang Đăng ký / Export SX đã bỏ — link cũ không gãy */}
        <Route path="sync" element={<Navigate to="/customers" replace />} />
        <Route path="reports" element={<CanQuyen quyen={QUYEN_BAO_CAO}><Reports /></CanQuyen>} />
        <Route path="discount-codes" element={<DiscountCodes />} />
        <Route path="refunds" element={<CanQuyen quyen="approve_refund"><Refunds /></CanQuyen>} />
        <Route path="settings" element={<CaiDat />} />
        <Route path="invoice-settings" element={<CanQuyen quyen="manage_settings"><InvoiceSettings /></CanQuyen>} />
        <Route path="kho" element={<Kho />} />
        <Route path="thong-bao" element={<CanQuyen quyen="gui_thong_bao_khach"><ThongBaoKhach /></CanQuyen>} />   {/* THONG-BAO-KM-1 */}
        <Route path="viec" element={<Viec />} />   {/* VIEC-DUYET-1: Cần duyệt · Việc hôm nay · Cài đặt việc */}
        <Route path="hom-nay" element={<CanQuyen quyen="view_reports"><Reports /></CanQuyen>} />   {/* BH-2: mục "Báo cáo" (TEN-BAOCAO-1) = Báo cáo / Đối soát (mặc định đã là ngày hôm nay) */}
        <Route path="quan-ly" element={<QuanLy />} />
        <Route path="nhat-ky-cai-dat" element={<CanQuyen quyen="xem_nhat_ky_cai_dat"><NhatKyCaiDat /></CanQuyen>} />   {/* NHATKY-CAIDAT-1: chủ quán / quản lý có quyền (máy chủ cùng kiểm) */}
        <Route path="nhat-ky-hoat-dong" element={<CanQuyen quyen="chi_chu_quan"><NhatKyHoatDong /></CanQuyen>} />   {/* NHAT-KY-1: chỉ chủ quán (máy chủ cùng chặn) */}
        <Route path="trang-thai-quan" element={<BanThat />} />   {/* BAN-THAT-1: chỉ chủ quán (màn + máy chủ cùng kiểm) */}
        <Route path="don-thu" element={<DonThu />} />   {/* KH-SDT-1: chỉ chủ quán (màn + máy chủ cùng kiểm) */}
        <Route path="don-app" element={<Navigate to="/orders?loc=app" replace />} />   {/* DON-GOP-1: màn Đơn App gộp vào 📦 Đơn; dấu trang / thông báo cũ vẫn mở được */}
        <Route path="tram-in" element={<TramIn />} />   {/* P17 */}
        <Route path="giao-hang" element={<GiaoHang />} />   {/* GIAO-1: mở từ nút "Giao hàng" ở màn Bán hàng mới */}
      </Route>

      {/* MANKHACH-1: máy tính bảng quay về phía khách — không cần đăng nhập nhân viên (dùng khoá ghép riêng) */}
      <Route path="/man-khach" element={<ManKhach />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <TuCapNhat />   {/* BAN-MOI-1 */}
      </AuthProvider>
    </BrowserRouter>
  );
}
