/**
 * Trang Cài đặt, đường /quan-ly (GIAO-DIEN-6 đổi chữ từ "Quản lý"; GIAO-DIEN-2, chủ quán duyệt mẫu 17.11; GON-MENU-2: còn 4 nhóm), mỗi nút mở THẲNG đúng màn + ô "Tìm nhanh một mục cài đặt".
 * MỘT nguồn dữ liệu (menu.js) cho cả máy tính (lưới 3 cột) lẫn điện thoại (danh sách, CSS @media 768 ở index.css).
 * Chỉ dẫn tới trang — quyền mỗi nút giữ đúng quyền trước đây (nút cần quyền mà người dùng không có thì ẩn; máy chủ vẫn là bên kiểm quyền thật).
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Megaphone, UserCog, Store, LayoutGrid, ChevronRight, Star } from 'lucide-react';
import TieuDeMan from '../../components/TieuDeMan';   // GIAO-DIEN-4
import NutLui from '../../components/NutLui';   // DT-LUI-1
import CongQr from '../CaiDat/CongQr';   // TINGEE-1: dòng "Cổng QR" từng nằm ở trang Cài đặt cũ (GON-MENU-2 gỡ trang đó) → về đây
import { useAuth } from '../../contexts/AuthContext';
import { timMuc, nutDuyNhat } from './menu';

// GIAO-DIEN-4 E1: tên icon (menu.js, mỗi nhóm một tên) → icon lucide. Tên lạ → LayoutGrid, không vỡ màn.
const ICON_NHOM = { Users, Megaphone, UserCog, Store };

export default function QuanLy() {
  const { hasPermission, user } = useAuth();
  const dieuHuong = useNavigate();
  const [chuoi, setChuoi] = useState('');
  const nhom = timMuc(chuoi, hasPermission);
  const enter = (e) => {
    if (e.key !== 'Enter') return;
    const nut = nutDuyNhat(nhom);
    if (nut) dieuHuong(nut.to);
  };
  return (
    <div>
      <header className="page-header" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <div className="tieu-de-hang"><NutLui den="/" ten="màn trước" veTruoc chiDienThoai /><TieuDeMan icon={LayoutGrid} ten="Cài đặt" /></div>
        <input type="search" className="input" style={{ maxWidth: 360, flex: '1 1 220px' }} value={chuoi} onChange={(e) => setChuoi(e.target.value)}
          onKeyDown={enter} placeholder="Tìm nhanh một mục cài đặt" aria-label="Tìm nhanh một mục cài đặt" />
      </header>
      <div className="page-content">
        {hasPermission('manage_settings') && <CongQr />}
        {chuoi.trim() === '' && <div style={{ fontSize: '0.8rem', color: 'var(--phu)', marginBottom: '0.5rem' }}>Gõ: PIN, giờ mở cửa, hạng Vàng, máy in…</div>}
        {nhom.length === 0 && <div className="text-gray" style={{ padding: '1rem 0' }}>{chuoi.trim() === ''
          ? 'Tài khoản này chưa có mục nào ở đây. Khách hàng, Đơn hàng và Kho mở ở menu chính.' : `Không có mục nào khớp "${chuoi}".`}</div>}
        {user?.quyen_them?.length > 0 && (   // QUYEN-THEM-1 luật 3, 10: dòng nhỏ — CHỈ quyền thêm của chính mình (máy chủ /auth/me chỉ gửi của người đăng nhập)
          <div style={{ fontSize: '0.85rem', color: 'var(--phu)', margin: '0 0 0.75rem' }}><Star size={14} style={{ verticalAlign: '-2px' }} /> Bạn được trao thêm quyền: {user.quyen_them.map((q) => q.ten).join(', ')}</div>
        )}
        <div className="ql-luoi">
          {nhom.map((g) => {
            const Icon = ICON_NHOM[g.icon] || LayoutGrid;
            return (
            <div key={g.ten} className={`card ql-the ql-mau-${g.mau}`}>
              <div className="ql-the-ten"><span className="ql-the-o" aria-hidden="true"><Icon size={20} /></span>{g.ten}</div>
              <div className="ql-nut-hang">
                {g.nut.map((n) => (
                  <Link key={n.ten} to={n.to} className="btn btn-outline ql-nut">{n.ten}<ChevronRight className="ql-chevron" size={18} aria-hidden="true" /></Link>
                ))}
              </div>
            </div>
            );
          })}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--phu)', margin: '1rem 0' }}>Mỗi nút mở thẳng đúng màn. Một món chỉ sửa ở MỘT chỗ.</div>
        {user?.role === 'owner' && (   // BAN-THAT-1: ngoài các nhóm (menu.js); chỉ chủ quán
          <div className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', maxWidth: 360, marginBottom: '0.75rem' }}>
            <b>Trạng thái quán</b>
            <span style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Tạm dừng để test: tập cho nhân viên, thử máy, tắt là về như cũ</span>
            <div><Link to="/trang-thai-quan" className="btn btn-outline">Mở</Link></div>
          </div>
        )}
        {user?.role === 'owner' && (   // KH-SDT-1: ngoài các nhóm (menu.js); chỉ chủ quán
          <div className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', maxWidth: 360 }}>
            <b>Dọn dữ liệu thử</b>
            <span style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Chạy một lần trước khai trương</span>
            <div><Link to="/don-thu" className="btn btn-outline">Mở</Link></div>
          </div>
        )}
      </div>
    </div>
  );
}
