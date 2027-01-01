/**
 * MỘT thẻ nhóm của trang danh sách mục (Cài đặt — CAI-DAT-GON-1 · Kho — KHO-GON-3): tên nhóm, mỗi mục một dòng, bên phải nói tình trạng.
 * g = { ten, icon, mau, nut: [{ ten, icon, to, tt?, phu? }] }; tt = { <mã>: chữ | { chu, xau } } máy chủ gửi; `phu` = chữ cố định khi không có tình trạng.
 * `truocKhiDi` (tuỳ chọn) chạy lúc bấm, trước khi đổi màn.
 */
import { Link } from 'react-router-dom';
import { LayoutGrid, ChevronRight, Star, Megaphone, TicketPercent, Zap, Tag, Gift, Users, Crown, Wallet, MapPin, Smartphone, Image, BellRing, MessageSquareText, CupSoda, Sparkles,
  HeartPulse, Ruler, ShoppingBag, MonitorCog, Receipt, Printer, Tablet, Volume2, Store, Clock, CirclePause, Bike, UserCog, KeyRound, ListChecks, History, FileClock, ShieldCheck, Lock,
  CloudUpload, Eraser, Sunrise, CookingPot, PackageCheck, TriangleAlert, ShoppingBasket, ClipboardCheck, Warehouse, Leaf, Milk, FileText, TrendingDown, BookOpen, Target, Settings, Truck,
  Percent, CalendarCheck, PackageOpen } from 'lucide-react';

// Tên icon (QuanLy/menu.js, Kho/mucKho.js) → icon lucide. Tên lạ → LayoutGrid, không vỡ màn.
const ICON = { Megaphone, TicketPercent, Zap, Tag, Gift, Users, Crown, Star, Wallet, MapPin, Smartphone, Image, BellRing, MessageSquareText, CupSoda, Sparkles, HeartPulse, Ruler,
  ShoppingBag, MonitorCog, Receipt, Printer, Tablet, Volume2, Store, Clock, CirclePause, Bike, UserCog, KeyRound, ListChecks, History, FileClock, ShieldCheck, Lock, CloudUpload, Eraser,
  Sunrise, CookingPot, PackageCheck, TriangleAlert, ShoppingBasket, ClipboardCheck, Warehouse, Leaf, Milk, FileText, TrendingDown, BookOpen, Target, Settings, Truck, Percent,
  CalendarCheck, PackageOpen };

/** Chữ tình trạng của một mục: chuỗi, hoặc { chu, xau } (cần để ý — chữ đỏ). Chưa đọc được → trống. */
function DangDat({ tt }) {
  const o = typeof tt === 'string' ? { chu: tt } : tt;
  return o?.chu ? <span className={`ql-tt${o.xau ? ' ql-tt-xau' : ''}`}>{o.chu}</span> : null;
}

export default function NhomMuc({ g, tt = {}, truocKhiDi }) {
  const IconNhom = ICON[g.icon] || LayoutGrid;
  return (
    <div className={`card ql-the ql-mau-${g.mau}`}>
      <div className="ql-the-ten"><IconNhom size={18} aria-hidden="true" />{g.ten}</div>
      {g.nut.map((n) => {
        const Icon = ICON[n.icon] || LayoutGrid;
        return (
          <Link key={n.ten} to={n.to} className="ql-nut" onClick={truocKhiDi}>
            <span className="ql-nut-o" aria-hidden="true"><Icon size={19} /></span><span className="ql-nut-ten">{n.ten}</span><DangDat tt={tt[n.tt] ?? n.phu} /><ChevronRight className="ql-chevron" size={16} aria-hidden="true" />
          </Link>
        );
      })}
    </div>
  );
}
