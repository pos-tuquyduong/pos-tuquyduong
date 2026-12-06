/**
 * KHO-GON-1 — Cài đặt kho (chủ / quản lý): số ca (CHỈ chủ quán đổi — Q2), việc cố định hằng ngày (thêm, sửa, lên / xuống, xoá việc thường),
 * "Kiểm hằng ngày" từng nguyên liệu. Sửa mẫu việc áp dụng từ ngày sau (máy chủ).
 * KHO-SUA-LOAT-1 B2 / A5: hai công tắc (quản lý chỉnh tồn tay · nhân viên xuất không cần duyệt) dời về Quản lý › Ai được làm gì (dòng dẫn bấm mở được);
 * ngưỡng "báo sắp hết" CHỈ sửa ở Nguyên liệu › Sửa hàng loạt (chủ quán 01.12 "mỗi thứ một chỗ") — danh sách ở đây còn Kiểm hằng ngày + % hao hụt.
 * HAO-HUT-1 (chủ quán 30.11): hao hụt cho phép khi kiểm kê tối — cả ba cấp ở ĐÂY (mặc định · từng nhóm · ô % cạnh ngưỡng từng nguyên liệu), ô trống =
 * theo cấp trên, chữ mờ "đang áp". CHỈ chủ quán sửa (PUT /kho/hao-hut); quản lý thấy ô khoá.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import { useAuth } from '../../contexts/AuthContext';
import InPhieu from '../CaiDat/InPhieu';

const GIAO = { nv: 'Nhân viên', sang: 'Ca sáng / đầu ngày', toi: 'Ca tối / cuối ngày', ql: 'Quản lý', tat_ca: 'Mọi người' };
const LOAI = { bangiao: 'Nhận bàn giao', phache: 'Pha chế', kiemke: 'Kiểm kê' };
const MAU_TRONG = { ten: '', giao: 'nv', gio_han: '' };
const THEO = { nhom: 'theo nhóm', mac_dinh: 'theo mặc định' };
const PT_TRONG = { nhom: {}, nl: {} };
const soPT = (v) => (String(v).trim() === '' ? null : String(v).trim().replace(',', '.'));   // '' = theo cấp trên; "2,5" → "2.5" (máy chủ kiểm 0–100)

export default function CaiDatKho({ vaiTro }) {
  const chuQuan = vaiTro === 'owner';
  const { hasPermission } = useAuth();
  const [cd, setCd] = useState(null);
  const [mau, setMau] = useState([]);
  const [nl, setNl] = useState([]);
  const [sua, setSua] = useState(null);   // { id?, ten, giao, gio_han }
  const [kiem, setKiem] = useState({});   // id → kiem_hang_ngay (0 / 1) đang sửa
  const [hh, setHh] = useState(null);   // HAO-HUT-1: GET /kho/hao-hut/cai-dat
  const [pt, setPt] = useState(PT_TRONG);   // ô % đang sửa: { mac_dinh?, nhom: id → chuỗi, nl: id → chuỗi }
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState('');

  const tai = () => Promise.all([api.get('/kho/cai-dat-viec'), api.get('/kho/viec-mau'), api.get('/kho/nguyen-lieu'),
    api.get('/kho/hao-hut/cai-dat').catch(() => null)])   // HAO-HUT-1: đường này lỗi → ẩn phần hao hụt, phần còn lại của màn vẫn mở
    .then(([c, m, n, h]) => { setCd(c); setMau(m.mau); setNl(n.nguyen_lieu.filter((x) => x.dang_dung)); setHh(h); })   // ô đang sửa chỉ xoá khi lưu ĐÚNG phần đó (hai nút cạnh nhau)
    .catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, []);
  const ghi = async (lam, viec, xong) => {
    setDang(true);
    try { await lam(); baoXong(xong); await tai(); return true; } catch (e) { baoLoiTu(viec, e); return false; } finally { setDang(false); }
  };
  if (!cd) return loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;
  const luuMau = async () => {
    const than = { ten: sua.ten, giao: sua.giao, gio_han: sua.gio_han || null };
    if (await ghi(() => (sua.id ? api.put(`/kho/viec-mau/${sua.id}`, than) : api.post('/kho/viec-mau', than)), 'lưu việc', 'Đã lưu — áp dụng từ ngày mai')) setSua(null);
  };
  const oKiem = (n) => kiem[n.id] ?? (Number(n.kiem_hang_ngay) || 0);
  const apNL = (id) => hh.nguyen_lieu.find((x) => x.id === id) || {};
  const oPT = (loai, id, goc) => pt[loai][id] ?? (goc ?? '');
  const doiPT = (loai, id) => (e) => setPt({ ...pt, [loai]: { ...pt[loai], [id]: e.target.value } });
  const luuPT = () => {
    const than = { nhom: [], nguyen_lieu: [] };
    if (pt.mac_dinh !== undefined) than.mac_dinh = soPT(pt.mac_dinh);
    for (const [id, v] of Object.entries(pt.nhom)) than.nhom.push({ id: Number(id), phan_tram: soPT(v) });
    for (const [id, v] of Object.entries(pt.nl)) than.nguyen_lieu.push({ id: Number(id), phan_tram: soPT(v) });
    ghi(() => api.put('/kho/hao-hut', than), 'lưu hao hụt cho phép', 'Đã lưu hao hụt cho phép').then((xong) => xong && setPt(PT_TRONG));
  };
  const nutLuuPT = chuQuan && hh && <button className="btn btn-primary" disabled={dang || (pt.mac_dinh === undefined && !Object.keys(pt.nhom).length
    && !Object.keys(pt.nl).length)} onClick={luuPT}>Lưu hao hụt</button>;

  return (
    <div>
      <h4 className="kho-muc">Số ca</h4>
      <div className="kho-hang">
        {[1, 2].map((s) => <button key={s} className={`btn ${cd.so_ca === s ? 'btn-primary' : 'btn-outline'}`} disabled={!chuQuan || dang}
          onClick={() => ghi(() => api.put('/kho/cai-dat-viec', { so_ca: s }), 'đổi số ca', 'Đã đổi số ca')}>{s === 1 ? '1 ca (một người cả ngày)' : '2 ca (sáng / tối)'}</button>)}
      </div>
      <p className="kho-nho">Quyền kho (sửa nguyên liệu, chỉnh tồn tay, xuất không cần duyệt) ở <Link to="/settings?the=permissions">Quản lý › Ai được làm gì</Link>.</p>
      {!chuQuan && <p className="kho-nho">Chỉ chủ quán đổi số ca.</p>}

      {hh && (<>
      <h4 className="kho-muc">Hao hụt cho phép khi kiểm kê tối</h4>
      <p className="kho-nho">% của lượng đã dùng từ lần kiểm kê trước. Lệch trong mức → máy ghi hao hụt, không báo; vượt mức (thiếu hoặc dư) → báo ở Diễn biến.
        Ô trống = theo cấp trên: nguyên liệu → nhóm → mặc định. Ô từng nguyên liệu nằm ở danh sách bên dưới.{!chuQuan && ' Chỉ chủ quán đổi.'}</p>
      <div className="kho-dong">
        <span style={{ flex: 1 }}>Hao hụt cho phép mặc định (%)</span>
        <input className="input kho-hep" inputMode="decimal" aria-label={`Hao hụt mặc định`} disabled={!chuQuan || dang} placeholder={String(hh.mac_dinh_goc)}
          value={pt.mac_dinh ?? (hh.mac_dinh ?? '')} onChange={(e) => setPt({ ...pt, mac_dinh: e.target.value })} />
        <span className="kho-nho">trống = {hh.mac_dinh_goc}%</span>
      </div>
      {hh.nhom.map((n) => (
        <div key={n.id} className="kho-dong">
          <span style={{ flex: 1 }}>Nhóm {n.ten}</span>
          <input className="input kho-hep" inputMode="decimal" aria-label={`Hao hụt nhóm ${n.ten}`} disabled={!chuQuan || dang} placeholder={String(hh.mac_dinh_ap)}
            value={oPT('nhom', n.id, n.phan_tram)} onChange={doiPT('nhom', n.id)} />
          <span className="kho-nho">%{n.phan_tram == null && ` · đang áp ${hh.mac_dinh_ap}% ${THEO.mac_dinh}`}</span>
        </div>
      ))}
      {nutLuuPT}
      </>)}

      <h4 className="kho-muc">Việc cố định hằng ngày</h4>
      {mau.map((m, i) => (
        <div key={m.id} className="kho-dong kho-the" style={{ cursor: 'default' }}>
          <span style={{ flex: 1 }}><b>{i + 1}. {m.ten}</b>
            <span className="kho-nho">{m.gio_han && `trước ${m.gio_han} · `}{GIAO[m.giao]}{LOAI[m.loai] && ` · ${LOAI[m.loai]}`}</span></span>
          <button className="btn btn-sm btn-outline" aria-label="Lên" disabled={dang || !i} onClick={() => ghi(() => api.post(`/kho/viec-mau/${m.id}/len`), 'đổi thứ tự', 'Đã đổi thứ tự')}>↑</button>
          <button className="btn btn-sm btn-outline" aria-label="Xuống" disabled={dang || i === mau.length - 1} onClick={() => ghi(() => api.post(`/kho/viec-mau/${m.id}/xuong`), 'đổi thứ tự', 'Đã đổi thứ tự')}>↓</button>
          <button className="btn btn-sm btn-outline" onClick={() => setSua({ id: m.id, ten: m.ten, giao: m.giao, gio_han: m.gio_han || '' })}>Sửa</button>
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

      <h4 className="kho-muc">Kiểm hằng ngày &amp; hao hụt từng nguyên liệu</h4>
      <p className="kho-nho">Tick "Kiểm hằng ngày" → có trong bảng nhận bàn giao / kiểm kê (hàng pha sẵn luôn có). Ngưỡng "báo sắp hết" sửa ở Nguyên liệu › Sửa hàng loạt.</p>
      {nl.map((n) => (
        <div key={n.id} className="kho-dong">
          <span style={{ flex: 1 }}>{n.ten}</span>
          <label className="kho-nho"><input type="checkbox" checked={oKiem(n) === 1}
            onChange={(e) => setKiem({ ...kiem, [n.id]: e.target.checked ? 1 : 0 })} /> Kiểm hằng ngày</label>
          {hh && (<>
          <input className="input kho-hep" inputMode="decimal" aria-label={`Hao hụt ${n.ten}`} disabled={!chuQuan || dang} placeholder={String(apNL(n.id).dang_ap ?? '')}
            value={oPT('nl', n.id, apNL(n.id).rieng)} onChange={doiPT('nl', n.id)} />
          <span className="kho-nho">% hao hụt{apNL(n.id).rieng == null && apNL(n.id).theo && ` · đang áp ${apNL(n.id).dang_ap}% ${THEO[apNL(n.id).theo]}`}</span>
          </>)}
        </div>
      ))}
      <div className="kho-hang">
        <button className="btn btn-primary" disabled={dang || !Object.keys(kiem).length}
          onClick={() => ghi(() => api.put('/kho/nguong', { nguyen_lieu: Object.entries(kiem).map(([id, x]) => ({ id: Number(id), kiem_hang_ngay: x })) }), 'lưu kiểm hằng ngày',
            'Đã lưu kiểm hằng ngày').then((xong) => xong && setKiem({}))}>Lưu kiểm hằng ngày</button>
        {nutLuuPT}
      </div>

      {hasPermission('manage_settings') && <InPhieu />}   {/* GON-MENU-1: dời từ Cài đặt › In phiếu kho, nguyên vẹn (khối tự có tiêu đề "In phiếu kho") */}
    </div>
  );
}
