// TOPPING-2 — Kho › Thiết lập › Món & công thức › bút chì nhóm Topping (GON-MENU-2; trước đó ở tab Giá bán, và trước nữa ở Cài đặt → Giá bán): số phần tối đa mỗi topping trong một ly (khoá `topping_toi_da_phan`). Để trống = mặc định.
// Quầy và App KH cùng đọc số này từ máy chủ (menu); máy chủ kiểm lại khi lưu và khi tạo đơn. Lưu cần quyền manage_settings (máy chủ chặn lần nữa).
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';

const TOPPING_PHAN_MAC_DINH = 10;   // khớp server/utils/topping.js (bài thử TOPPING-2 so hai bên)
const TOPPING_PHAN_TRAN = 20;

// Thân gửi lên máy chủ và cách đọc lại — hàm thuần để bài thử so TÊN KHOÁ với máy chủ (gõ nhầm khoá = bấm Lưu thấy "đã lưu" mà không đổi gì).
export const thanLuu = (so) => ({ settings: { topping_toi_da_phan: String(so).trim() } });
export const docSo = (caiDat) => String((caiDat || {}).topping_toi_da_phan ?? '').trim();

export default function ToppingToiDa() {
  const { hasPermission } = useAuth();
  const duocSua = hasPermission('manage_settings');
  const [so, setSo] = useState('');

  useEffect(() => {
    api.get('/settings').then((r) => setSo(docSo(r.data))).catch((e) => baoLoiTu('tải số phần topping tối đa', e));
  }, []);

  const luu = async () => {
    try {
      await api.put('/settings', thanLuu(so));
      baoXong(so.trim() ? `Đã lưu: tối đa ${so.trim()} phần mỗi topping` : `Đã về mặc định: tối đa ${TOPPING_PHAN_MAC_DINH} phần mỗi topping`);
    } catch (e) { baoLoiTu('lưu số phần topping tối đa', e); }
  };

  return (
    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--vien)' }}>
      <div className="card-title" style={{ marginBottom: '0.5rem' }}>Topping — số phần tối đa mỗi loại / ly</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <label htmlFor="topping-toi-da">Số phần tối đa mỗi topping / ly (1–{TOPPING_PHAN_TRAN}, trống = {TOPPING_PHAN_MAC_DINH}):</label>
        <input id="topping-toi-da" type="number" min="1" max={TOPPING_PHAN_TRAN} placeholder={String(TOPPING_PHAN_MAC_DINH)} value={so}
          onChange={(e) => setSo(e.target.value)} style={{ padding: '0.4rem', border: '1px solid var(--vien)', borderRadius: 6, width: 80 }} disabled={!duocSua} />
        {duocSua && <button className="btn btn-outline" onClick={luu}>Lưu</button>}
      </div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0.5rem 0 0' }}>
        Áp cho cả quầy lẫn App khách. Đổi số không đổi đơn đã bán.{duocSua ? '' : ' Bạn chỉ xem được.'}
      </p>
    </div>
  );
}
