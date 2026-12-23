/**
 * VIEC-DUYET-1 A3 — ô xin in / in lại phiếu gift card: chọn lý do (Khách yêu cầu in lại (mất phiếu) · Máy in lỗi, phiếu không ra · Khác: ghi ngắn) → yêu cầu
 * vào hộp Cần duyệt. Danh sách lý do + độ dài tối đa do máy chủ kiểm (server/viec/tinh.js); lỗi máy chủ hiện đúng lời máy chủ ngay dưới ô.
 * QUYEN-THEM-1 luật 12: chọn ĐÚNG MỘT người duyệt (danh sách máy chủ trả, chủ quán đứng đầu = mặc định) — chỉ người đó thấy / duyệt.
 */
import { useState, useEffect } from 'react';
import { viecApi } from '../utils/api';
import { baoXong, lyDoLoi } from './thongBaoKho.js';
import LoiO from './LoiO';

const LY_DO = [['mat_phieu', 'Khách yêu cầu in lại (mất phiếu)'], ['may_in_loi', 'Máy in lỗi, phiếu không ra'], ['khac', 'Khác']];

export default function HopXinIn({ the, xong, dong }) {
  const [ma, setMa] = useState(the.lyDoMacDinh || 'mat_phieu');
  const [chu, setChu] = useState('');
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);
  const [dsDuyet, setDsDuyet] = useState(null);   // [{ username, ten, role }] — null = đang tải
  const [nguoi, setNguoi] = useState('');
  useEffect(() => {
    viecApi.nguoiDuyet('in_gift').then((r) => { setDsDuyet(r.data || []); setNguoi(r.data?.[0]?.username || ''); }, (e) => { setDsDuyet([]); setLoi(lyDoLoi(e)); });
  }, []);
  const gui = async (ev) => {
    ev.preventDefault();
    if (ma === 'khac' && !chu.trim()) { setLoi('Chọn "Khác" thì ghi ngắn lý do'); return; }
    if (!nguoi) { setLoi('Chưa có người duyệt được — báo chủ quán'); return; }
    setDang(true); setLoi('');
    try {
      await viecApi.xinIn(the.id, ma, chu.trim(), nguoi);
      const ten = dsDuyet.find((n) => n.username === nguoi);
      baoXong(`Đã gửi yêu cầu ${the.lan_in > 0 ? 'in lại' : 'in'} ••••${String(the.ma_the).slice(-4)} — chờ ${ten?.ten || nguoi} duyệt`);
      dong(); xong();
    } catch (e) { setLoi(lyDoLoi(e)); } finally { setDang(false); }
  };
  return (
    <div className="hoi-pin-nen" role="dialog" aria-modal="true" aria-label="Xin in gift card">
      <form className="hoi-pin" onSubmit={gui}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Xin {the.lan_in > 0 ? 'in lại' : 'in'} phiếu {the.ma_the} — chọn lý do</div>
        {LY_DO.map(([m, t]) => (
          <label key={m} style={{ display: 'block', margin: '4px 0' }}>
            <input type="radio" name="ly_do" value={m} checked={ma === m} onChange={() => setMa(m)} /> {t}
          </label>
        ))}
        <input className="input" style={{ width: '100%', marginTop: 6 }} maxLength={100} value={chu} onChange={(e) => setChu(e.target.value)}
          placeholder={ma === 'khac' ? 'Ghi ngắn lý do (bắt buộc)' : 'Ghi thêm (không bắt buộc)'} aria-label="Ghi lý do" />
        <label style={{ display: 'block', marginTop: 8 }}>Gửi ai duyệt
          <select className="input" style={{ width: '100%', marginTop: 4 }} value={nguoi} disabled={!dsDuyet} onChange={(e) => setNguoi(e.target.value)} aria-label="Người duyệt">
            {(dsDuyet || []).map((n) => <option key={n.username} value={n.username}>{n.ten || n.username}{n.role === 'owner' ? ' (chủ quán)' : ''}</option>)}
          </select>
        </label>
        <LoiO loi={loi} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
          <button type="button" className="btn btn-outline" disabled={dang} onClick={dong}>Huỷ</button>
          <button type="submit" className="btn btn-primary" disabled={dang || !dsDuyet}>{dang ? 'Đang gửi…' : 'Gửi yêu cầu'}</button>
        </div>
      </form>
    </div>
  );
}
