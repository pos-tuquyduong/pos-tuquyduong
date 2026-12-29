// THUE-MAU-1 — tab "Sổ doanh thu": các tháng của năm, tìm theo ngày / tháng, xem từng ngày, tờ A4, In · Lưu PDF · Excel.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { thueApi } from '../../utils/api';
import { baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import { so, vnd, ngayVNi, thangChu, docTim } from './chung';
import ToA4 from './ToA4';

const IN_A4 = '@page { size: A4; margin: 0; } @media print { body > :not(.to-a4-in) { display: none !important; } }';
const tinhTrang = (t, den) => (t.trang_thai === 'chot' ? `Đã chốt ${ngayVNi(t.chot_luc)}` : `Đang ghi, tới ${ngayVNi(den)}`);
const RONG_TO = 794;   // 210 mm ở 96 dpi

/** Tờ A4 thu vừa bề ngang màn. */
function XemTo({ d }) {
  const o = useRef(null);
  const [tyLe, setTyLe] = useState(1);
  useEffect(() => { const do_ = () => o.current && setTyLe(Math.min(1, (o.current.clientWidth - 20) / RONG_TO)); do_(); window.addEventListener('resize', do_); return () => window.removeEventListener('resize', do_); }, []);
  return <div className="thue-cho-to" ref={o}><div style={{ width: RONG_TO * tyLe, height: 1123 * tyLe }}><div style={{ width: RONG_TO, transform: `scale(${tyLe})`, transformOrigin: '0 0' }}><ToA4 d={d} /></div></div></div>;
}

function MotThang({ d, thang, ngayTim, doiThang, dong }) {
  const [s, setS] = useState(null);
  const [loi, setLoi] = useState('');
  const [to, setTo] = useState(false);
  const [dangIn, setDangIn] = useState(false);
  const [dangTai, setDangTai] = useState('');
  const luot = useRef(0), dongTim = useRef(null);
  const tai = async () => { const l = ++luot.current; setLoi(''); try { const r = await thueApi.so(thang, d.ho.id); if (l === luot.current) setS(r); } catch (e) { if (l === luot.current) setLoi(lyDoLoi(e)); } };
  useEffect(() => { setS(null); tai(); }, [thang]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (s && ngayTim) dongTim.current?.scrollIntoView?.({ block: 'center' }); }, [s, ngayTim]);
  useEffect(() => {
    if (!dangIn) return undefined;
    const kieu = document.createElement('style'), xong = () => setDangIn(false);
    kieu.textContent = IN_A4; document.head.appendChild(kieu); window.addEventListener('afterprint', xong); window.print();
    return () => { window.removeEventListener('afterprint', xong); kieu.remove(); };
  }, [dangIn]);
  const luu = async (kieu) => { setDangTai(kieu); try { await thueApi.taiSo(thang, kieu, s.ten_tep, d.ho.id); } catch (e) { baoLoiTu('lưu sổ doanh thu', e); } finally { setDangTai(''); } };
  const i = d.thang.findIndex((t) => t.thang === thang), t = d.thang[i];
  return (
    <>
      <div className="thue-dieu"><button type="button" className="btn btn-outline" aria-label="Tháng trước" disabled={i <= 0} onClick={() => doiThang(d.thang[i - 1].thang)}>‹</button>
        <span><b>{thangChu(thang)} · {vnd(s ? s.tong : t.tong)}</b><br /><small className="thue-nho">{tinhTrang(t, d.den)}{t.ma ? ` · mã ${t.ma}` : ''}</small></span>
        <button type="button" className="btn btn-outline" aria-label="Tháng sau" disabled={i >= d.thang.length - 1} onClick={() => doiThang(d.thang[i + 1].thang)}>›</button></div>
      <div className="thue-hang thue-nut">
        <button type="button" className="btn btn-primary" disabled={!s} onClick={() => setDangIn(true)}>In A4</button>
        <button type="button" className="btn btn-outline" disabled={!s || !!dangTai} onClick={() => luu('pdf')}>{dangTai === 'pdf' ? 'Đang lưu…' : 'Lưu PDF'}</button>
        <button type="button" className="btn btn-outline" disabled={!s || !!dangTai} onClick={() => luu('excel')}>{dangTai === 'excel' ? 'Đang lưu…' : 'Excel'}</button>
        <button type="button" className="btn btn-outline" aria-pressed={to} disabled={!s} onClick={() => setTo(!to)}>{to ? 'Xem từng ngày' : 'Xem tờ A4'}</button>
        <button type="button" className="btn btn-outline" onClick={dong}>Tất cả các tháng</button></div>
      {loi && <p className="thue-buoc">Chưa tải được sổ: {loi}. <button type="button" className="btn btn-outline" onClick={tai}>Tải lại</button></p>}
      {!loi && !s && <p className="thue-buoc">Đang tải…</p>}
      {s && !to && !s.dong.length && <p className="thue-buoc">Tháng này chưa có doanh thu.</p>}
      {s && (to ? <XemTo d={s} /> : s.dong.map((x, j) => { const tim = !!ngayTim && x.ngay.slice(0, 2) === ngayTim; return (
        <div key={j} ref={tim ? dongTim : null} className={`thue-ngay ${tim ? 'tim' : ''}`}><span>{x.ngay.slice(0, 5)}</span><small>{x.dien_giai}</small><b>{so(x.tien)}</b></div>); }))}
      {s && dangIn && createPortal(<div className="to-a4-in"><ToA4 d={s} /></div>, document.body)}
    </>
  );
}

export default function SoDoanhThu({ d }) {
  const [thang, setThang] = useState(null);
  const [tim, setTim] = useState('');
  const [ngayTim, setNgayTim] = useState('');
  const [loiTim, setLoiTim] = useState('');
  const moThang = (t, ngay = '') => { setThang(t); setNgayTim(ngay); };
  const timNgay = (e) => {
    e.preventDefault();
    const k = docTim(tim);
    if (!k) return;
    if (k.loi) { setLoiTim(k.loi); return; }
    const t = `${d.nam}-${String(k.thang).padStart(2, '0')}`;
    if (!d.thang.some((x) => x.thang === t)) { setLoiTim(`Chưa có sổ tháng ${k.thang}/${d.nam}.`); return; }
    setLoiTim(''); moThang(t, k.ngay ? String(k.ngay).padStart(2, '0') : '');
  };
  if (thang) return <MotThang d={d} thang={thang} ngayTim={ngayTim} doiThang={(t) => moThang(t)} dong={() => moThang(null)} />;
  return (
    <>
      <form className="thue-buoc" onSubmit={timNgay}><label htmlFor="tim-so"><b>Tìm nhanh</b> <span className="thue-nho">gõ ngày 15/10, hoặc tháng 9</span></label>
        <div className="thue-hang"><input id="tim-so" className="input" placeholder="15/10" aria-label="Tìm ngày hoặc tháng" value={tim} onChange={(e) => setTim(e.target.value)} /><button type="submit" className="btn btn-primary">Tìm</button></div>
        {loiTim && <p className="thue-sai" role="alert">{loiTim}</p>}</form>
      {[...d.thang].reverse().map((t) => <button key={t.thang} type="button" className="thue-dong" onClick={() => moThang(t.thang)}><span>{thangChu(t.thang)}<small>{tinhTrang(t, d.den)}</small></span><b>{vnd(t.tong)}</b></button>)}
      <div className="thue-bao thue-hai"><b>Cả năm {d.nam}</b><b>{vnd(d.tong_so)}</b></div>
      <p className="thue-nho thue-cuoi">Máy tự chốt sổ vào 00:05 ngày 1 tháng sau. Chốt rồi thì số không đổi: đơn hoàn về sau trừ vào tháng hoàn tiền, đơn cũ bị huỷ hay sửa thì ghi thành dòng điều chỉnh ở tháng đang mở.</p>
    </>
  );
}
