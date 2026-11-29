/**
 * MATKHAU-1 (C1) — nút "Xoá mật khẩu App" trong khung chi tiết khách (Customers.jsx), dưới "Mã đăng nhập App".
 * Chỉ hiện khi có quyền xoa_pin_khach (chủ quán / quản lý — máy chủ kiểm quyền thật). Xác nhận MỘT bước; xoá xong mọi máy đang đăng nhập App
 * của khách bị đăng xuất, khách đăng nhập bằng mã rồi đặt mật khẩu mới. Không có "xem mật khẩu" — POS chỉ giữ băm.
 */
import { useRef, useState } from 'react';
import { api } from '../utils/api';
import { baoXong, baoLoiTu } from './thongBaoKho.js';

export default function XoaMatKhauApp({ sdt }) {
  const [dangXoa, setDangXoa] = useState(false);
  const dangBay = useRef(false);   // hai cú bấm sát nhau chỉ gửi một lần

  const xoa = async () => {
    if (dangBay.current) return;
    if (!window.confirm(`Xoá mật khẩu App của khách ${sdt}?\nKhách sẽ bị đăng xuất khỏi App và phải đăng nhập bằng mã rồi đặt mật khẩu mới.`)) return;
    dangBay.current = true;
    setDangXoa(true);
    try {
      const r = await api.post(`/customers/phone/${encodeURIComponent(sdt)}/xoa-mat-khau`, {});
      baoXong(r.da_xoa ? `Đã xoá mật khẩu App của ${sdt}` : `Khách ${sdt} chưa đặt mật khẩu App — không có gì để xoá`);
    } catch (err) {
      baoLoiTu('xoá mật khẩu App', err);
    } finally {
      dangBay.current = false;
      setDangXoa(false);
    }
  };

  return (
    <button type="button" className="btn btn-outline" style={{ marginTop: '6px' }} onClick={xoa} disabled={dangXoa}>
      {dangXoa ? 'Đang xoá...' : 'Xoá mật khẩu App'}
    </button>
  );
}
