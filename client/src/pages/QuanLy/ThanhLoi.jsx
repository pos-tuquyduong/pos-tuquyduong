/**
 * Lối phụ của một màn đã có (BH-2): Đơn → Hoàn tiền. CAI-DAT-GON-1: đặt ngay cạnh tiêu đề màn, không còn một hàng riêng phía trên.
 * Quyền như mục menu cũ (approve_refund); không có quyền thì không hiện gì.
 */
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { loiThem } from './menu';

export default function LoiThem({ man }) {
  const { hasPermission } = useAuth();
  return loiThem(man, hasPermission).map((l) => <Link key={l.to} to={l.to} className="btn btn-outline">{l.ten}</Link>);
}
