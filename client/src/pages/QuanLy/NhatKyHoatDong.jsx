// NHAT-KY-1 — Cài đặt › Nhân viên › Nhật ký hoạt động: ai làm gì, lúc nào (máy chủ gom các sổ đã có + sổ sửa khách / đăng nhập).
// CHỈ chủ quán (máy chủ cùng chặn — không trao được). Chỉ XEM: không nút sửa / xoá. Mặc định "Hôm nay" (máy chủ quyết khi không gửi ngày).
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Search } from 'lucide-react';
import { api } from '../../utils/api';
import { baoLoiTu } from '../../components/thongBaoKho.js';
import NutLui from '../../components/NutLui';
import TieuDeMan from '../../components/TieuDeMan';

const TRONG = { tu: '', den: '', nhom: '', ai: '', tim: '' };
const gio = (luc) => String(luc || '').slice(11, 16);
const ngayCua = (luc) => String(luc || '').slice(0, 10);
const dd = (n) => { const [y, m, d] = String(n).split('-'); return d ? `${d}/${m}/${y}` : n; };

/** Đối tượng của dòng → đường mở màn (đơn → Đơn theo ngày, khách → Khách hàng, yêu cầu → Cần duyệt); không có → null. */
export function duongDoi(doi) {
  if (!doi) return null;
  if (doi.kieu === 'don') return `/orders?code=${encodeURIComponent(doi.ma)}${doi.ngay ? `&ngay=${doi.ngay}` : ''}`;
  if (doi.kieu === 'khach') return `/customers?phone=${encodeURIComponent(doi.sdt)}`;
  if (doi.kieu === 'viec') return '/viec';
  return null;
}

function Dong({ d }) {
  const den = duongDoi(d.doi);
  return (
    <div style={{ display: 'flex', gap: '0.6rem', padding: '0.5rem 0', borderBottom: '1px solid var(--vien, #eee)', alignItems: 'baseline' }}>
      <div style={{ minWidth: '3rem', fontVariantNumeric: 'tabular-nums', color: 'var(--chu-phu, #666)' }}>{gio(d.luc)}</div>
      <div style={{ flex: 1, minWidth: 0, wordBreak: 'break-word' }}>
        <div><b>{d.ai_ten}</b> · {d.viec}</div>
        {d.doi && <div>{den ? <Link to={den}>{d.doi.chu}</Link> : d.doi.chu}</div>}
        {d.chi_tiet && <div style={{ color: 'var(--chu-phu, #666)', fontSize: '0.9em' }}>{d.chi_tiet}</div>}
      </div>
    </div>
  );
}

export default function NhatKyHoatDong() {
  const [loc, setLoc] = useState(TRONG);
  const [go, setGo] = useState('');   // chữ đang gõ trong ô tìm — gửi khi bấm Tìm / Enter
  const [kq, setKq] = useState({ data: [], nguoi: [], nhom: [], con_nua: false, sau: null, ngay: null });
  const [dang, setDang] = useState(false);
  const luot = useRef(0);   // số lượt gọi — trả lời của lượt cũ (đổi lọc nhanh) về sau thì bỏ, không đè lượt mới

  const tai = async (them = false) => {
    const so = ++luot.current;
    setDang(true);
    try {
      const q = new URLSearchParams(Object.entries({ ...loc, sau: them ? kq.sau : '' }).filter(([, v]) => v)).toString();
      const moi = await api.get(`/nhat-ky-hoat-dong${q ? `?${q}` : ''}`);
      if (so !== luot.current) return;
      setKq(them ? { ...moi, nguoi: kq.nguoi, nhom: kq.nhom, data: [...kq.data, ...moi.data] } : moi);
    } catch (e) {
      if (so !== luot.current) return;
      baoLoiTu('tải nhật ký hoạt động', e);
      if (!them) setKq({ ...kq, data: [], con_nua: false, sau: null, ngay: null });   // lọc mới lỗi (vd NGAY_SAI) → không để danh sách của lọc cũ
    } finally { if (so === luot.current) setDang(false); }
  };
  useEffect(() => { tai(); }, [loc]);   // eslint-disable-line react-hooks/exhaustive-deps

  const doi = (k) => (e) => setLoc({ ...loc, [k]: e.target.value });
  const tim = (e) => { e.preventDefault(); setLoc({ ...loc, tim: go.trim() }); };
  const nhieuNgay = kq.ngay && kq.ngay.tu !== kq.ngay.den;
  const tieuDeNgay = kq.ngay ? (nhieuNgay ? `${dd(kq.ngay.tu)} – ${dd(kq.ngay.den)}` : dd(kq.ngay.tu)) : '';
  return (
    <div>
      <header className="page-header"><div className="tieu-de-hang"><NutLui den="/quan-ly" ten="Cài đặt" /><TieuDeMan icon={History} ten="Nhật ký hoạt động" phu="Ai làm gì, lúc nào — chỉ chủ quán xem" /></div></header>
      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 900 }}>
        <form className="card" onSubmit={tim} style={{ padding: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input className="input" style={{ flex: '1 1 14rem' }} value={go} onChange={(e) => setGo(e.target.value)} aria-label="Tìm"
            placeholder="Tìm tên người, SĐT, số đơn" />
          <button className="btn btn-outline" type="submit"><Search className="ic" size="1em" /> Tìm</button>
          <select className="input" value={loc.ai} onChange={doi('ai')} aria-label="Lọc theo người">
            <option value="">Mọi người</option>{kq.nguoi.map((n) => <option key={n.username} value={n.username}>{n.display_name || n.username}</option>)}
          </select>
          <select className="input" value={loc.nhom} onChange={doi('nhom')} aria-label="Lọc theo việc">
            <option value="">Mọi việc</option>{kq.nhom.map((n) => <option key={n.ma} value={n.ma}>{n.ten}</option>)}
          </select>
          <label>Từ <input className="input" type="date" value={loc.tu} onChange={doi('tu')} aria-label="Từ ngày" /></label>
          <label>đến <input className="input" type="date" value={loc.den} onChange={doi('den')} aria-label="Đến ngày" /></label>
        </form>
        <div className="card" style={{ padding: '0.5rem 0.75rem' }}>
          <div style={{ fontWeight: 600, padding: '0.25rem 0' }}>{loc.tu || loc.den ? tieuDeNgay : `Hôm nay${tieuDeNgay ? ` · ${tieuDeNgay}` : ''}`}</div>
          {kq.data.length === 0 && <div style={{ padding: '0.5rem 0' }}>{dang ? 'Đang tải…' : 'Không có hoạt động nào.'}</div>}
          {kq.data.map((d, i) => (
            <div key={d.ma}>
              {nhieuNgay && ngayCua(d.luc) !== ngayCua(kq.data[i - 1]?.luc) && <div style={{ fontWeight: 600, paddingTop: '0.5rem' }}>{dd(ngayCua(d.luc))}</div>}
              <Dong d={d} />
            </div>
          ))}
          {kq.con_nua && <button className="btn btn-outline" disabled={dang} onClick={() => tai(true)} style={{ marginTop: '0.5rem' }}>Xem thêm</button>}
        </div>
      </div>
    </div>
  );
}
