/** BAOCAO-KM-1 — sửa khung giờ của báo cáo (chỉ chủ quán, D6). Máy chủ kiểm và nói lỗi (bao_cao/khungGio.js); màn không có luật riêng. */
import { useState } from 'react';
import { X } from 'lucide-react';
import { reportsApi } from '../../utils/api';
import { baoXong, lyDoLoi } from '../../components/thongBaoKho.js';

const TOI_DA = 6;   // máy chủ chặn cùng số này
const GIO = Array.from({ length: 25 }, (_, h) => h);

export default function SuaKhung({ khung, dong, xong }) {
  const [ds, setDs] = useState(() => khung.map((k, i) => ({ ...k, so: i })));
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);
  const doi = (i, o, v) => setDs(ds.map((k, j) => (j === i ? { ...k, [o]: v } : k)));
  const them = () => { const tu = Math.min(23, Math.max(...ds.map((k) => k.den))); setDs([...ds, { ten: '', tu, den: tu + 1, so: Math.max(...ds.map((k) => k.so)) + 1 }]); };
  const luu = async (moi) => {
    setDang(true); setLoi('');
    try { await reportsApi.luuKhungGio(moi); baoXong('Đã lưu khung giờ'); dong(); await xong(); } catch (e) { setLoi(lyDoLoi(e)); setDang(false); }
  };
  const oGio = (k, i, o, ten) => <label>{ten}<select className="input" value={k[o]} onChange={(e) => doi(i, o, Number(e.target.value))}>{GIO.map((h) => <option key={h} value={h}>{h}</option>)}</select></label>;
  return (
    <div className="mn-sua">
      {ds.map((k, i) => (
        <div key={k.so} className="mn-sua-dong">
          <label>Tên buổi<input className="input" maxLength={20} placeholder="Ví dụ: Khuya" value={k.ten} onChange={(e) => doi(i, 'ten', e.target.value)} /></label>
          {oGio(k, i, 'tu', 'Từ')}{oGio(k, i, 'den', 'Đến')}
          <button type="button" className="btn btn-outline" aria-label={`Bỏ ${k.ten || 'buổi này'}`} disabled={ds.length < 2} onClick={() => setDs(ds.filter((_, j) => j !== i))}><X size={16} /></button>
        </div>
      ))}
      {loi && <p className="mn-loi" role="alert">{loi}</p>}
      <div className="mn-nut">
        <button type="button" className="btn btn-primary" disabled={dang} onClick={() => luu(ds.map(({ ten, tu, den }) => ({ ten, tu, den })))}>{dang ? 'Đang lưu…' : 'Lưu'}</button>
        {ds.length < TOI_DA && <button type="button" className="btn btn-outline" disabled={dang} onClick={them}>Thêm buổi</button>}
        <button type="button" className="btn btn-outline" disabled={dang} onClick={() => luu(null)}>Về như ban đầu</button>
        <button type="button" className="btn btn-outline" disabled={dang} onClick={dong}>Thôi</button>
      </div>
    </div>
  );
}
