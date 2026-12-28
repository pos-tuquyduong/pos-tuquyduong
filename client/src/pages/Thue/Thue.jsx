/**
 * THUE-MAU-1 — Báo cáo › Thuế của hộ ĐANG bán: tổng năm so mốc + ba tab Gõ vào eTax · Sổ doanh thu · Loại hình (bản bấm thử chủ quán duyệt 28.12, S1 + S5).
 * Mọi số do máy chủ tính (/api/pos/thue); đổi hộ ở quầy thì tự tải lại. Ghi (loại hình, luật, đã nộp): chỉ chủ quán + PIN.
 */
import { useEffect, useRef, useState } from 'react';
import { thueApi } from '../../utils/api';
import { ngayVN } from '../../utils/ngayVN';
import { tenDai } from '../../utils/tenHo';
import { useAuth } from '../../contexts/AuthContext';
import { useDoiHo } from '../../components/hoQuay';
import { baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import { vnd, ngayVNi, cauMoc } from './chung';
import Etax from './Etax';
import SoDoanhThu from './SoDoanhThu';
import LoaiHinh from './LoaiHinh';
import './thue.css';

const NAM_DAU = 2026;
const TAB = [['etax', 'Gõ vào eTax'], ['so', 'Sổ doanh thu'], ['loai', 'Loại hình']];

export default function Thue() {
  const namNay = Number(ngayVN().slice(0, 4)), doiHo = useDoiHo(), chuQuan = useAuth().user?.role === 'owner';
  const [nam, setNam] = useState(namNay);
  const [tab, setTab] = useState('etax');
  const [d, setD] = useState(null);
  const [loi, setLoi] = useState('');
  const luot = useRef(0);   // đổi năm / đổi hộ nhanh → chỉ câu trả lời mới nhất được vẽ
  const tai = async () => {
    const l = ++luot.current;
    try { const r = await thueApi.nam(nam); if (l === luot.current) { setD(r); setLoi(''); } } catch (e) { if (l === luot.current) { setD(null); setLoi(lyDoLoi(e)); baoLoiTu('tải số thuế', e); } }
  };
  useEffect(() => { setD(null); tai(); }, [nam, doiHo]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (loi) return <div className="card"><p>Chưa tải được số thuế: {loi}</p><button type="button" className="btn btn-outline" onClick={() => { setLoi(''); tai(); }}>Tải lại</button></div>;
  if (!d) return <div className="loading">Đang tải...</div>;
  const nam_ = []; for (let n = namNay; n >= NAM_DAU; n--) nam_.push(n);
  return (
    <div className="card thue">
      <div className="thue-dau">
        <div className="thue-hai"><b className="thue-ho">{tenDai(d.ho.ten)}</b>
          <select className="input" aria-label="Năm" value={nam} onChange={(e) => setNam(Number(e.target.value))}>{nam_.map((n) => <option key={n} value={n}>Năm {n}</option>)}</select></div>
        <div className="thue-tong">{vnd(d.tong)}</div>
        <div className="thue-thanh" role="progressbar" aria-label="So với mốc doanh thu một năm" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, d.phan_tram)}><i style={{ width: `${Math.min(100, d.phan_tram)}%` }} /></div>
        <p className={d.vuot ? 'thue-sai' : 'thue-nho'}>{String(d.phan_tram).replace('.', ',')}% của mốc {vnd(d.moc)} một năm. {cauMoc(d)}</p>
      </div>
      {d.con_no && <div className="thue-bao">Năm {d.con_no.nam} chưa đánh dấu đã nộp, hạn {ngayVNi(d.con_no.han_nop)}. <button type="button" className="btn btn-outline" onClick={() => { setNam(d.con_no.nam); setTab('etax'); }}>Mở năm {d.con_no.nam}</button></div>}
      <div className="thue-tab" role="tablist">{TAB.map(([ma, ten]) => <button key={ma} type="button" role="tab" aria-selected={tab === ma} onClick={() => setTab(ma)}>{ten}</button>)}</div>
      {tab === 'etax' && <Etax key={`${d.ho.id}-${d.nam}`} d={d} chuQuan={chuQuan} daDoi={setD} />}
      {tab === 'so' && <SoDoanhThu key={`${d.ho.id}-${d.nam}`} d={d} />}
      {tab === 'loai' && <LoaiHinh key={d.ho.id} d={d} chuQuan={chuQuan} daDoi={tai} />}
    </div>
  );
}
