/**
 * KHO-GON-3 (tách khỏi Cài đặt kho — KHO-GON-1) — số ca (CHỈ chủ quán đổi — Q2) và việc cố định hằng ngày: thêm, sửa, lên / xuống, xoá việc thường.
 * Sửa mẫu việc áp dụng từ ngày sau (máy chủ).
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import useGhiKho from './useGhiKho';

const GIAO = { nv: 'Nhân viên', sang: 'Ca sáng / đầu ngày', toi: 'Ca tối / cuối ngày', ql: 'Quản lý', tat_ca: 'Mọi người' };
const LOAI = { bangiao: 'Nhận bàn giao', phache: 'Pha chế', kiemke: 'Kiểm kê' };
const MAU_TRONG = { ten: '', giao: 'nv', gio_han: '' };
const oViec = (m) => ({ id: m.id, ten: m.ten, giao: m.giao, gio_han: m.gio_han || '' });

export default function ViecCoDinh({ vaiTro }) {
  const chuQuan = vaiTro === 'owner';
  const [cd, setCd] = useState(null);
  const [mau, setMau] = useState([]);
  const [sua, setSua] = useState(null);   // { id?, ten, giao, gio_han }
  const [loi, setLoi] = useState('');
  const tai = () => Promise.all([api.get('/kho/cai-dat-viec'), api.get('/kho/viec-mau')]).then(([c, m]) => { setCd(c); setMau(m.mau); }).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, []);
  const [dang, ghi] = useGhiKho(tai);
  useChuaLuu('kho-viec-co-dinh', !dang && !!sua && JSON.stringify(sua) !== JSON.stringify(sua.id ? oViec(mau.find((m) => m.id === sua.id) || {}) : MAU_TRONG));
  if (!cd) return loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;
  const luuMau = async () => {
    const than = { ten: sua.ten, giao: sua.giao, gio_han: sua.gio_han || null };
    if (await ghi(() => (sua.id ? api.put(`/kho/viec-mau/${sua.id}`, than) : api.post('/kho/viec-mau', than)), 'lưu việc', 'Đã lưu — áp dụng từ ngày mai')) setSua(null);
  };
  return (
    <div>
      <h4 className="kho-muc">Số ca</h4>
      <div className="kho-hang">
        {[1, 2].map((s) => <button key={s} className={`btn ${cd.so_ca === s ? 'btn-primary' : 'btn-outline'}`} disabled={!chuQuan || dang}
          onClick={() => ghi(() => api.put('/kho/cai-dat-viec', { so_ca: s }), 'đổi số ca', 'Đã đổi số ca')}>{s === 1 ? '1 ca (một người cả ngày)' : '2 ca (sáng / tối)'}</button>)}
      </div>
      <p className="kho-nho">Ai được sửa nguyên liệu, chỉnh tồn, xuất không cần duyệt: <Link to="/settings?the=permissions">Cài đặt › Ai được làm gì</Link>.{!chuQuan && ' Chỉ chủ quán đổi số ca.'}</p>

      <h4 className="kho-muc">Việc cố định hằng ngày</h4>
      {mau.map((m, i) => (
        <div key={m.id} className="kho-dong kho-the" style={{ cursor: 'default' }}>
          <span style={{ flex: 1 }}><b>{i + 1}. {m.ten}</b>
            <span className="kho-nho">{m.gio_han && `trước ${m.gio_han} · `}{GIAO[m.giao]}{LOAI[m.loai] && ` · ${LOAI[m.loai]}`}</span></span>
          <button className="btn btn-sm btn-outline" aria-label="Lên" disabled={dang || !i} onClick={() => ghi(() => api.post(`/kho/viec-mau/${m.id}/len`), 'đổi thứ tự', 'Đã đổi thứ tự')}>↑</button>
          <button className="btn btn-sm btn-outline" aria-label="Xuống" disabled={dang || i === mau.length - 1} onClick={() => ghi(() => api.post(`/kho/viec-mau/${m.id}/xuong`), 'đổi thứ tự', 'Đã đổi thứ tự')}>↓</button>
          <button className="btn btn-sm btn-outline" onClick={() => setSua(oViec(m))}>Sửa</button>
          <button className="btn btn-sm btn-outline" disabled={dang || m.loai !== 'thuong'} onClick={() => ghi(() => api.delete(`/kho/viec-mau/${m.id}`), 'xoá việc', 'Đã xoá')}>Xoá</button>
        </div>
      ))}
      {!sua && <button className="btn btn-outline" onClick={() => setSua(MAU_TRONG)}>+ Thêm việc cố định</button>}
      {sua && (
        <div className="kho-hang card" style={{ padding: '0.75rem' }}>
          <input className="input" placeholder="Tên việc" value={sua.ten} onChange={(e) => setSua({ ...sua, ten: e.target.value })} />
          <select className="input" style={{ flex: 0, minWidth: '9rem' }} value={sua.giao} onChange={(e) => setSua({ ...sua, giao: e.target.value })}>
            {Object.entries(GIAO).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
          <input className="input kho-hep" type="time" aria-label="Làm trước giờ (không bắt buộc)" value={sua.gio_han} onChange={(e) => setSua({ ...sua, gio_han: e.target.value })} />
          <button className="btn btn-primary" disabled={dang || !sua.ten.trim()} onClick={luuMau}>Lưu</button>
          <button className="btn btn-outline" onClick={() => setSua(null)}>Thôi</button>
        </div>
      )}
    </div>
  );
}
