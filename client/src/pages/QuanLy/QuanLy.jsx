/**
 * Trang Cài đặt, đường /quan-ly (CAI-DAT-GON-1, chủ quán duyệt mẫu 01.01.2027, kiểu danh sách): 8 nhóm, mỗi mục mở THẲNG đúng màn, bên phải nói đang đặt thế nào + ô "Tìm nhanh".
 * MỘT nguồn dữ liệu (menu.js) cho cả máy tính (hai cột) lẫn điện thoại (một cột, CSS @media 768 ở index.css).
 * Chỉ dẫn tới trang — quyền mỗi nút giữ đúng quyền trước đây (nút cần quyền mà người dùng không có thì ẩn; máy chủ vẫn là bên kiểm quyền thật).
 */
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutGrid, ChevronRight, Star, Megaphone, TicketPercent, Zap, Tag, Gift, Users, Crown, Wallet, MapPin, Smartphone, Image, BellRing, MessageSquareText, CupSoda, Sparkles,
  HeartPulse, Ruler, ShoppingBag, MonitorCog, Receipt, Printer, Tablet, Volume2, Store, Clock, CirclePause, Bike, UserCog, KeyRound, ListChecks, History, FileClock, ShieldCheck, Lock,
  CloudUpload, Eraser } from 'lucide-react';
import TieuDeMan from '../../components/TieuDeMan';   // GIAO-DIEN-4
import NutLui from '../../components/NutLui';   // DT-LUI-1
import CongQr from '../CaiDat/CongQr';   // TINGEE-1: chỉ hiện khi cổng QR của hộ đang bán có lỗi
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../utils/api';
import { timMuc, nutDuyNhat } from './menu';

// Tên icon (menu.js) → icon lucide. Tên lạ → LayoutGrid, không vỡ màn.
const ICON = { Megaphone, TicketPercent, Zap, Tag, Gift, Users, Crown, Star, Wallet, MapPin, Smartphone, Image, BellRing, MessageSquareText, CupSoda, Sparkles, HeartPulse, Ruler,
  ShoppingBag, MonitorCog, Receipt, Printer, Tablet, Volume2, Store, Clock, CirclePause, Bike, UserCog, KeyRound, ListChecks, History, FileClock, ShieldCheck, Lock, CloudUpload, Eraser };

/** Chữ "đang đặt thế nào" của một mục: chuỗi, hoặc { chu, xau } (cần để ý — chữ đỏ). Chưa đọc được → trống. */
function DangDat({ tt }) {
  const o = typeof tt === 'string' ? { chu: tt } : tt;
  return o?.chu ? <span className={`ql-tt${o.xau ? ' ql-tt-xau' : ''}`}>{o.chu}</span> : null;
}

export default function QuanLy() {
  const { hasPermission, user } = useAuth();
  const dieuHuong = useNavigate();
  const [chuoi, setChuoi] = useState('');
  const [tt, setTt] = useState({});
  // Chữ bên phải chỉ để nhìn cho tiện: đọc hỏng thì để trống, không báo lỗi che trang
  useEffect(() => { api.get('/settings/tom-tat').then((r) => setTt(r.data || {})).catch((e) => console.warn('Chưa đọc được tóm tắt cài đặt:', e.message)); }, []);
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
          onKeyDown={enter} placeholder="Tìm nhanh: giờ mở cửa, máy in…" aria-label="Tìm nhanh một mục cài đặt" />
      </header>
      <div className="page-content">
        {hasPermission('manage_settings') && <CongQr />}
        {nhom.length === 0 && <div className="text-gray" style={{ padding: '1rem 0' }}>{chuoi.trim() === ''
          ? 'Tài khoản này chưa có mục nào ở đây. Khách hàng, Đơn hàng và Kho mở ở menu chính.' : `Không có mục nào khớp "${chuoi}".`}</div>}
        {user?.quyen_them?.length > 0 && (   // QUYEN-THEM-1 luật 3, 10: dòng nhỏ — CHỈ quyền thêm của chính mình (máy chủ /auth/me chỉ gửi của người đăng nhập)
          <div style={{ fontSize: '0.85rem', color: 'var(--phu)', margin: '0 0 0.75rem' }}><Star size={14} style={{ verticalAlign: '-2px' }} /> Bạn được trao thêm quyền: {user.quyen_them.map((q) => q.ten).join(', ')}</div>
        )}
        <div className="ql-luoi">
          {nhom.map((g) => {
            const IconNhom = ICON[g.icon] || LayoutGrid;
            return (
            <div key={g.ten} className={`card ql-the ql-mau-${g.mau}`}>
              <div className="ql-the-ten"><IconNhom size={18} aria-hidden="true" />{g.ten}</div>
              {g.nut.map((n) => {
                const Icon = ICON[n.icon] || LayoutGrid;
                return (
                <Link key={n.ten} to={n.to} className="ql-nut">
                  <span className="ql-nut-o" aria-hidden="true"><Icon size={19} /></span><span className="ql-nut-ten">{n.ten}</span><DangDat tt={tt[n.tt]} /><ChevronRight className="ql-chevron" size={16} aria-hidden="true" />
                </Link>
                );
              })}
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
