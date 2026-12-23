/**
 * QUYEN-THEM-1 luật 12 (Q11, vòng sửa 2) — hộp "Gửi ai duyệt" cho việc người phải XIN (Chỉnh ví tay · Huỷ gift card): chọn ĐÚNG MỘT người trong danh sách
 * máy chủ trả (GET /viec/nguoi-duyet — chủ quán đứng đầu = mặc định); chỉ người đó + chủ quán thấy / duyệt. `gui(username)` gửi thật, ném lỗi nếu hỏng
 * (lỗi hiện dưới ô, hộp vẫn mở). Máy chủ kiểm lại người chọn (sai → 400 NGUOI_DUYET_SAI) — màn chỉ hiển thị.
 */
import { useState, useEffect } from 'react';
import { viecApi } from '../utils/api';
import { lyDoLoi } from './thongBaoKho.js';
import LoiO from './LoiO';

export default function HopGuiDuyet({ loai, tieuDe, gui, dong }) {
  const [ds, setDs] = useState(null);   // [{ username, ten, role }] — null = đang tải
  const [nguoi, setNguoi] = useState('');
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);
  useEffect(() => {
    viecApi.nguoiDuyet(loai).then((r) => { setDs(r.data || []); setNguoi(r.data?.[0]?.username || ''); }, (e) => { setDs([]); setLoi(lyDoLoi(e)); });
  }, [loai]);
  const xacNhan = async (ev) => {
    ev.preventDefault();
    if (!nguoi) { setLoi('Chưa có người duyệt được — báo chủ quán'); return; }
    setDang(true); setLoi('');
    try { await gui(nguoi); dong(); } catch (e) { setLoi(lyDoLoi(e)); } finally { setDang(false); }
  };
  return (
    <div className="hoi-pin-nen" role="dialog" aria-modal="true" aria-label="Gửi ai duyệt">
      <form className="hoi-pin" onSubmit={xacNhan}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>{tieuDe}</div>
        <label style={{ display: 'block' }}>Gửi ai duyệt
          <select className="input" style={{ width: '100%', marginTop: 4 }} value={nguoi} disabled={!ds} onChange={(e) => setNguoi(e.target.value)} aria-label="Người duyệt">
            {(ds || []).map((n) => <option key={n.username} value={n.username}>{n.ten || n.username}{n.role === 'owner' ? ' (chủ quán)' : ''}</option>)}
          </select>
        </label>
        <LoiO loi={loi} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
          <button type="button" className="btn btn-outline" disabled={dang} onClick={dong}>Huỷ</button>
          <button type="submit" className="btn btn-primary" disabled={dang || !ds}>{dang ? 'Đang gửi…' : 'Gửi yêu cầu'}</button>
        </div>
      </form>
    </div>
  );
}
