/**
 * QUYEN-THEM-1 luật 12 — phần "Gửi ai duyệt" DÙNG CHUNG cho hộp xin in gift card (HopXinIn) và hộp xin Chỉnh ví / Huỷ gift card (HopGuiDuyet):
 * danh sách máy chủ trả (GET /viec/nguoi-duyet — chủ quán đứng đầu = mặc định; máy chủ kiểm lại người chọn). Chỉ MỘT người còn quyền → chọn sẵn,
 * không hỏi (phiếu luật 12): không vẽ ô chọn. QUYEN-THEM-2: + hộp Huỷ đơn (nhánh gửi duyệt) và phiếu kho chờ duyệt (pages/Kho/guiPhieu.jsx).
 */
import { useState, useEffect } from 'react';
import { viecApi } from '../utils/api';
import { lyDoLoi } from './thongBaoKho.js';

export const CHUA_CO_NGUOI = 'Chưa có người duyệt được — báo chủ quán';
export const tenNguoi = (n) => `${n.ten || n.username}${n.role === 'owner' ? ' (chủ quán)' : ''}`;

/** → { ds: [{ username, ten, role }] | null (đang tải), nguoi, setNguoi, loiTai }. `loai` rỗng → không tải (hộp chưa tới nhánh cần chọn — QUYEN-THEM-2). */
export function useNguoiDuyet(loai) {
  const [ds, setDs] = useState(null);
  const [nguoi, setNguoi] = useState('');
  const [loiTai, setLoiTai] = useState('');
  useEffect(() => {
    if (!loai) return;
    viecApi.nguoiDuyet(loai).then((r) => { setDs(r.data || []); setNguoi(r.data?.[0]?.username || ''); }, (e) => { setDs([]); setLoiTai(lyDoLoi(e)); });
  }, [loai]);
  return { ds, nguoi, setNguoi, loiTai };
}

/** Ô chọn người duyệt (gọi như hàm trong hộp: `{oChonNguoiDuyet(nd)}`). Một người → một dòng chữ, không hỏi. */
export function oChonNguoiDuyet({ ds, nguoi, setNguoi }) {
  if (ds?.length === 1) return <div style={{ marginTop: 8 }}>Gửi {tenNguoi(ds[0])} duyệt</div>;
  return (
    <label style={{ display: 'block', marginTop: 8 }}>Gửi ai duyệt
      <select className="input" style={{ width: '100%', marginTop: 4 }} value={nguoi} disabled={!ds} onChange={(e) => setNguoi(e.target.value)} aria-label="Người duyệt">
        {(ds || []).map((n) => <option key={n.username} value={n.username}>{tenNguoi(n)}</option>)}
      </select>
    </label>
  );
}
