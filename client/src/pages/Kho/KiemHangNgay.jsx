/** KHO-GON-3 (tách khỏi Cài đặt kho — KHO-GON-1) — chọn nguyên liệu có trong bảng nhận bàn giao / kiểm kê. Ngưỡng "báo sắp hết" sửa ở Nguyên liệu › Sửa cả loạt (KHO-SUA-LOAT-1 A5). */
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import useGhiKho from './useGhiKho';
import { useChuaLuu } from '../../components/ThanhLuu';

export default function KiemHangNgay() {
  const [nl, setNl] = useState(null);
  const [kiem, setKiem] = useState({});   // id → kiem_hang_ngay (0 / 1) đang sửa
  const [loi, setLoi] = useState('');
  const tai = () => api.get('/kho/nguyen-lieu').then((n) => setNl(n.nguyen_lieu.filter((x) => x.dang_dung))).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, []);
  const [dang, ghi] = useGhiKho(tai);
  useChuaLuu('kho-kiem-hang-ngay', Object.keys(kiem).length > 0);
  if (!nl) return loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;
  const oKiem = (n) => kiem[n.id] ?? (Number(n.kiem_hang_ngay) || 0);
  return (
    <div>
      <p className="kho-nho">Thứ được chọn có trong bảng nhận bàn giao và kiểm kê cuối ngày. Hàng pha sẵn luôn có.</p>
      {nl.map((n) => (
        <label key={n.id} className="kho-dong kho-dong-chon"><input type="checkbox" checked={oKiem(n) === 1} onChange={(e) => setKiem({ ...kiem, [n.id]: e.target.checked ? 1 : 0 })} /> {n.ten}</label>
      ))}
      <div className="kho-chan"><button className="btn btn-primary" disabled={dang || !Object.keys(kiem).length}
        onClick={() => ghi(() => api.put('/kho/nguong', { nguyen_lieu: Object.entries(kiem).map(([id, x]) => ({ id: Number(id), kiem_hang_ngay: x })) }), 'lưu kiểm hằng ngày',
          'Đã lưu kiểm hằng ngày').then((xong) => xong && setKiem({}))}>Lưu kiểm hằng ngày</button></div>
    </div>
  );
}
