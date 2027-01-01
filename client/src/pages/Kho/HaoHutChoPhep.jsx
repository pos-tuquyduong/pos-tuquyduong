/**
 * KHO-GON-3 (tách khỏi Cài đặt kho — HAO-HUT-1, chủ quán 30.11) — hao hụt cho phép khi kiểm kê tối, cả ba cấp một chỗ: mặc định · từng nhóm · từng nguyên liệu.
 * Ô trống = theo cấp trên, chữ mờ "đang áp". CHỈ chủ quán sửa (PUT /kho/hao-hut); quản lý thấy ô khoá.
 */
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import useGhiKho from './useGhiKho';
import { useChuaLuu } from '../../components/ThanhLuu';

const THEO = { nhom: 'theo nhóm', mac_dinh: 'theo mặc định' };
const PT_TRONG = { nhom: {}, nl: {} };
const soPT = (v) => (String(v).trim() === '' ? null : String(v).trim().replace(',', '.'));   // '' = theo cấp trên; "2,5" → "2.5" (máy chủ kiểm 0–100)

export default function HaoHutChoPhep({ vaiTro }) {
  const chuQuan = vaiTro === 'owner';
  const [hh, setHh] = useState(null);
  const [nl, setNl] = useState([]);
  const [pt, setPt] = useState(PT_TRONG);   // ô % đang sửa: { mac_dinh?, nhom: id → chuỗi, nl: id → chuỗi }
  const [loi, setLoi] = useState('');
  const tai = () => Promise.all([api.get('/kho/hao-hut/cai-dat'), api.get('/kho/nguyen-lieu')]).then(([h, n]) => { setHh(h); setNl(n.nguyen_lieu.filter((x) => x.dang_dung)); }).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, []);
  const [dang, ghi] = useGhiKho(tai);
  const coDoi = pt.mac_dinh !== undefined || Object.keys(pt.nhom).length > 0 || Object.keys(pt.nl).length > 0;
  useChuaLuu('kho-hao-hut', coDoi);
  if (!hh) return loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;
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
  return (
    <div>
      <p className="kho-nho">% của lượng đã dùng từ lần kiểm kê trước. Lệch trong mức → máy ghi hao hụt, không báo; vượt mức (thiếu hoặc dư) → báo ở Diễn biến.
        Ô trống = theo cấp trên: nguyên liệu → nhóm → mặc định.{!chuQuan && ' Chỉ chủ quán đổi.'}</p>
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
      <h4 className="kho-muc">Từng nguyên liệu</h4>
      {nl.map((n) => (
        <div key={n.id} className="kho-dong">
          <span style={{ flex: 1 }}>{n.ten}</span>
          <input className="input kho-hep" inputMode="decimal" aria-label={`Hao hụt ${n.ten}`} disabled={!chuQuan || dang} placeholder={String(apNL(n.id).dang_ap ?? '')}
            value={oPT('nl', n.id, apNL(n.id).rieng)} onChange={doiPT('nl', n.id)} />
          <span className="kho-nho">%{apNL(n.id).rieng == null && apNL(n.id).theo && ` · đang áp ${apNL(n.id).dang_ap}% ${THEO[apNL(n.id).theo]}`}</span>
        </div>
      ))}
      {chuQuan && <div className="kho-chan"><button className="btn btn-primary" disabled={dang || !coDoi} onClick={luuPT}>Lưu hao hụt</button></div>}
    </div>
  );
}
