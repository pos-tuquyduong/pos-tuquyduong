/**
 * KHO-GON-3 (tách khỏi TonKho cũ) — Thành phẩm: mỗi món một dòng (còn hàng lên trước), chạm → mở các lô (hạn, giá vốn khi máy chủ trả) và "Chỉnh tồn" khi máy chủ cho
 * (duoc_chinh_tay). Cờ sắp hết hạn / quá hạn do máy chủ tính.
 */
import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { api } from '../../utils/api';
import { boDau, so, tien, gio, canHan, SAP_XEP_NL } from './chung';
import ChinhTonTay from './ChinhTonTay';

const HAN = { sap_het: ['kho-am', 'sắp hết hạn'], qua_han: ['kho-am kho-dam', 'quá hạn'] };
const conHang = (m) => m.ton > 1e-9;
const SAP_XEP = { con: ['Còn hàng trước', (a, b) => conHang(b) - conHang(a) || SAP_XEP_NL.ten(a, b)], ton: ['Tồn ít trước', SAP_XEP_NL.ton], han: ['Hạn gần trước', SAP_XEP_NL.han] };

export default function ThanhPham() {
  const [dl, setDl] = useState(null);
  const [loi, setLoi] = useState('');
  const [tim, setTim] = useState('');
  const [nhom, setNhom] = useState('tat_ca');
  const [sapXep, setSapXep] = useState('con');
  const [mo, setMo] = useState(null);   // id món đang mở
  const [chinh, setChinh] = useState(false);
  const tai = () => api.get('/kho/ton').then(setDl).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, []);
  if (!dl) return loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;
  const t = boDau(tim.trim());
  const ds = dl.thanh_pham.filter((m) => (nhom === 'tat_ca' || m.nhom_id === nhom) && (!t || boDau(m.ten).includes(t)))
    .sort(SAP_XEP[sapXep][1]);
  return (
    <div>
      <div className="kho-hang"><input className="input" type="search" placeholder="Tìm món" aria-label="Tìm món" value={tim} onChange={(e) => setTim(e.target.value)} />
        <select className="input kho-o-sap-xep" aria-label="Sắp xếp" value={sapXep} onChange={(e) => setSapXep(e.target.value)}>{Object.entries(SAP_XEP).map(([ma, [ten]]) => <option key={ma} value={ma}>{ten}</option>)}</select></div>
      <div className="kho-tabs">
        {[{ id: 'tat_ca', ten: 'Tất cả' }, ...dl.nhom_cong_thuc].map((n) => <button key={n.id} className={`kho-tab ${nhom === n.id ? 'on' : ''}`} aria-pressed={nhom === n.id} onClick={() => setNhom(n.id)}>{n.ten}</button>)}
      </div>
      {!ds.length && <p className="text-gray">Không có thành phẩm nào{dl.thanh_pham.length ? ' khớp' : ''}.</p>}
      {ds.length > 0 && <div className="card kho-ds">
        {ds.map((m) => {
          const dangMo = mo === m.san_pham_id, xau = canHan(m.lo);
          return (
            <div key={m.san_pham_id} className="kho-ds-khoi">
              <button type="button" className={`kho-ds-dong ${conHang(m) ? '' : 'ngung'}`} aria-expanded={dangMo} onClick={() => { setMo(dangMo ? null : m.san_pham_id); setChinh(false); }}>
                <span className="kho-ds-ten"><b>{m.ten}</b><small>{m.nhom_ten || 'Chưa xếp nhóm'}{xau && <span className="kho-am"> · {HAN[xau][1]}</span>}</small></span>
                <span className="kho-ds-so">{conHang(m) ? `${so(m.ton)} phần` : 'Hết'}</span>
                <ChevronDown className={`ql-chevron${dangMo ? ' kho-ds-mo' : ''}`} size={16} aria-hidden="true" />
              </button>
              {dangMo && <div className="kho-ds-trong">
                {!m.lo.length && <div className="kho-nho">Không còn lô nào.</div>}
                {m.lo.map((l) => (
                  <div key={l.id} className={`kho-nho ${HAN[l.han]?.[0] || ''}`}>Lô {so(l.con)} phần · {l.han_dung ? `hạn ${gio(l.han_dung)}` : 'chưa có hạn'}{HAN[l.han] && ` · ${HAN[l.han][1]}`}
                    {'gia_von' in l && l.gia_von != null && ` · ${tien(l.gia_von)}/phần`}</div>
                ))}
                {dl.duoc_chinh_tay && !chinh && <button className="btn btn-sm btn-outline" style={{ marginTop: '0.5rem' }} onClick={() => setChinh(true)}>Chỉnh tồn</button>}
                {chinh && <ChinhTonTay ton={dl} thu={m} thoi={() => setChinh(false)} xong={async () => { setChinh(false); await tai(); }} />}
              </div>}
            </div>
          );
        })}
      </div>}
    </div>
  );
}
