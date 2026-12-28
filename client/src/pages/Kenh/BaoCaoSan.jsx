// COMBO-1d — phần "3. Báo cáo" của bảng điều khiển sàn: MỘT sàn, một kỳ, đọc dọc trên điện thoại. Số của máy chủ (GET /kenh/bao-cao — CÙNG cửa với Báo cáo › Kênh bán), màn chỉ hiện.
// Ghi "sàn đã chuyển" theo tuần cũng CÙNG cửa, cùng sổ (chỉ thêm dòng, số mới nhất là số dùng) — ghi ở đây hay ở Báo cáo › Kênh bán đều ra một số.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { kenhApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import { congNgay, hienNgay, ngayVN } from '../../utils/ngayVN';
import { soDong } from '../BanHang/kenh';
import { SoCuaHo, caQuan } from '../../components/NhanHo';   // DONVI-1c: đơn sàn của hộ đang bán; tiền sàn chuyển là của cả quán (như Báo cáo › Kênh bán)
import { useDoiHo } from '../../components/hoQuay';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const KY = [['ngay', 'Hôm nay', 'ngay', 0], ['tuan', 'Tuần này', 'tuan', 0], ['tuan_truoc', 'Tuần trước', 'tuan', -7], ['thang', 'Tháng này', 'thang', 0]];
/** Kỳ bấm → tham số cửa báo cáo (máy chủ tự nở ngày ra cả tuần / tháng). */
export const thamSoKy = (ky, homNay = ngayVN()) => { const [, , nhom, lui] = KY.find((x) => x[0] === ky), d = lui ? congNgay(homNay, lui) : homNay; return { nhom, tu: d, den: d }; };
/** Câu khớp / lệch của tuần đã ghi. Lệch = sàn chuyển − dự kiến về (máy chủ tính). */
export const cauLech = (d) => (d.chua_ghi ? 'Chưa ghi số sàn chuyển.' : `Đã ghi ${vnd(d.da_chuyen)}. ${d.lech === 0 ? 'Khớp, không lệch đồng nào.' : `Lệch ${d.lech > 0 ? 'thừa' : 'thiếu'} ${vnd(Math.abs(d.lech))}.`}`);

export function SoSan({ d }) {
  const dong = [['Số đơn', `${d.so_don}${d.so_huy > 0 ? ` (huỷ ${d.so_huy})` : ''}`], ['Tổng bán theo giá sàn', vnd(d.tong_gia_kenh)], ...(d.giam_quan > 0 ? [['Giảm quán chịu', `−${vnd(d.giam_quan)}`]] : []),
    ['Phí sàn', `−${vnd(d.phi)}`], ['Thuế sàn trừ', `−${vnd(d.thue)}`]];
  return <>{dong.map(([t, n]) => <div key={t} className="ban-san-so"><span>{t}</span><b>{n}</b></div>)}<div className="ban-san-so tong"><span>Dự kiến sàn trả về</span><b>{vnd(d.du_kien_ve)}</b></div>{d.ve_ca_quan !== undefined && <div className="ban-san-so"><span>Dự kiến sàn trả về, cả quán</span><b>{vnd(d.ve_ca_quan)}</b></div>}</>;
}

export default function BaoCaoSan({ kenh }) {
  const [ky, setKy] = useState('tuan');
  const doiHo = useDoiHo();
  const [kq, setKq] = useState(null);
  const [loi, setLoi] = useState('');
  const [go, setGo] = useState('');
  const [loiO, setLoiO] = useState('');
  const [dang, setDang] = useState(false);
  const luot = useRef(0);   // bấm nhanh hai kỳ → chỉ câu trả lời mới nhất được vẽ
  const tai = async () => {
    const l = ++luot.current;
    setLoi('');
    try { const r = await kenhApi.baoCao({ ...thamSoKy(ky), kenh_id: kenh.id }); if (l === luot.current) setKq(r); } catch (e) { if (l === luot.current) { setKq(null); setLoi(lyDoLoi(e)); baoLoiTu('tải báo cáo sàn', e); } }
  };
  useEffect(() => { setKq(null); setGo(''); setLoiO(''); tai(); }, [ky, kenh.id, doiHo]);   // eslint-disable-line react-hooks/exhaustive-deps
  const d = kq?.dong?.[0];
  const ghi = async () => {
    const so = go.trim() === '' ? null : soDong(go);
    if (so === null) { setLoiO('Gõ số tiền sàn đã chuyển, số đồng nguyên (vd 83.765)'); return; }
    setLoiO(''); setDang(true);
    try { await kenhApi.ghiChuyen({ kenh_id: kenh.id, tuan_tu: d.ky_tu, so_tien: so, ghi_chu: null }); baoXong(`Đã ghi ${kenh.ten} chuyển ${vnd(so)}`); setGo(''); await tai(); } catch (e) { setLoiO(lyDoLoi(e)); baoLoiTu('ghi số sàn chuyển', e); } finally { setDang(false); }
  };
  return (
    <>
      <div className="ban-san-ky">{KY.map(([ma, ten]) => <button key={ma} type="button" className={`btn ${ky === ma ? 'btn-primary' : 'btn-outline'}`} aria-pressed={ky === ma} onClick={() => setKy(ma)}>{ten}</button>)}</div>
      {loi && <p className="ban-san-trong">Chưa tải được báo cáo: {loi}. <button type="button" className="ban-san-link" onClick={tai}>Tải lại</button></p>}
      {!loi && !kq && <p className="ban-san-trong">Đang tải…</p>}
      {kq && !d && <p className="ban-san-trong">{kenh.ten} chưa có đơn nào trong kỳ này.</p>}
      <SoCuaHo ho={kq?.ho} />
      {d && <SoSan d={d} />}
      {d && kq.nhom === 'tuan' && <div className="ban-san-chuyen">
        <label htmlFor="so-san-chuyen">Sàn đã chuyển cho tuần {hienNgay(d.ky_tu)} – {hienNgay(d.ky_den)}{caQuan(kq.ho)}</label>
        <div><input id="so-san-chuyen" className="input" inputMode="numeric" placeholder="Gõ số tiền" value={go} onChange={(e) => setGo(e.target.value)} /><button type="button" className="btn btn-primary" disabled={dang} onClick={ghi}>Ghi</button></div>
        <LoiO loi={loiO} /><small className={d.do ? 'kenh-lech-do' : undefined} style={d.do ? { color: '#b91c1c', fontWeight: 700 } : undefined}>{cauLech(d)}</small></div>}
      <p className="ban-san-goi" style={{ padding: '0.75rem', margin: 0 }}>Xem kỳ khác: <Link to="/reports?tab=kenh">Báo cáo › Kênh bán</Link></p>
    </>
  );
}
