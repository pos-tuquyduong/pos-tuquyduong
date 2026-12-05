// GIAO-MA-1 — kho mã giảm phí Ahamove (Cài đặt › Giao hàng). Xem kho: ai cũng gọi được (nhân viên thường thấy mã che giữa); dán / thêm mã: quản lý + chủ quán
// (máy chủ kiểm quyền — nút chỉ hiện cho đúng vai). Mức giảm KHAI ở đây chỉ dùng khi Ahamove không báo chênh giá (kế hoạch: "số chủ quán khai").
import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { baoXong, baoLoi, baoLoiTu, lyDoLoi } from './thongBaoKho.js';
import LoiO from './LoiO';

const KIEU = { mot_lan: '1 lượt', nhieu_luot: 'nhiều lượt' };
const vnd = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ';
const moTaGiam = (m) => (m.kieu_giam === 'phan_tram' ? `${m.gia_tri}% (tối đa ${vnd(m.tran)})` : vnd(m.gia_tri));
const TRONG = { kieu_giam: 'dong', gia_tri: '', tran: '', han: '' };

export default function KhoMaAhamove({ choPhepSua }) {
  const [kho, setKho] = useState(null);
  const [loi, setLoi] = useState({});
  const [dangLam, setDangLam] = useState(false);
  const [danh, setDanh] = useState('');
  const [nhieu, setNhieu] = useState({ ma: '', luot: '' });
  const [muc, setMuc] = useState(TRONG);

  const tai = async () => { try { setKho(await api.get('/giao-hang/ma-aha')); } catch (e) { setLoi({ tai: lyDoLoi(e) }); baoLoiTu('tải kho mã Ahamove', e); } };
  useEffect(() => { tai(); }, []);

  const mucGui = () => ({ kieu_giam: muc.kieu_giam, gia_tri: Number(muc.gia_tri), ...(muc.kieu_giam === 'phan_tram' ? { tran: Number(muc.tran) } : {}), han: muc.han || null });
  const gui = async (duong, than, xong) => {
    setDangLam(true); setLoi({});
    try { const r = await api.post(duong, than); xong(r); await tai(); } catch (e) { setLoi({ luu: lyDoLoi(e) }); baoLoiTu('lưu mã Ahamove', e); }
    setDangLam(false);
  };
  const dan = () => {
    if (!danh.trim()) { baoLoi('Chưa dán mã', 'Dán danh sách mã (mỗi dòng một mã) vào ô rồi bấm Thêm.'); return; }
    gui('/giao-hang/ma-aha/dan', { danh_sach: danh, ...mucGui() }, (r) => {
      baoXong(`Đã thêm ${r.them} mã${r.trung?.length ? ` · ${r.trung.length} mã trùng bỏ qua` : ''}${r.sai?.length ? ` · ${r.sai.length} dòng sai bỏ qua` : ''}`);
      setDanh('');
    });
  };
  const themNhieu = () => gui('/giao-hang/ma-aha/nhieu-luot', { ma: nhieu.ma, luot: Number(nhieu.luot), ...mucGui() }, () => { baoXong('Đã thêm mã nhiều lượt'); setNhieu({ ma: '', luot: '' }); });

  if (!kho) return <div>{loi.tai ? <LoiO loi={`Chưa tải được kho mã: ${loi.tai}`} /> : 'Đang tải kho mã…'}</div>;
  const o = (k, v) => setMuc({ ...muc, [k]: v });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div>Còn <b>{kho.con}</b> lượt mã dùng được{kho.sap_het && <b style={{ color: '#8a6d00', background: '#fff4c2', padding: '0 0.4rem', borderRadius: 4, marginLeft: 6 }}>sắp hết — thêm mã</b>}</div>
      {choPhepSua && (
        <>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <select className="input" value={muc.kieu_giam} onChange={(e) => o('kieu_giam', e.target.value)}>
              <option value="dong">Giảm X đồng</option><option value="phan_tram">Giảm Y %, tối đa Z đồng</option>
            </select>
            <input className="input" style={{ width: 110 }} inputMode="numeric" placeholder={muc.kieu_giam === 'dong' ? 'X đồng' : 'Y %'} value={muc.gia_tri} onChange={(e) => o('gia_tri', e.target.value.replace(/\D/g, ''))} />
            {muc.kieu_giam === 'phan_tram' && <input className="input" style={{ width: 130 }} inputMode="numeric" placeholder="Tối đa Z đồng" value={muc.tran} onChange={(e) => o('tran', e.target.value.replace(/\D/g, ''))} />}
            <input className="input" type="date" value={muc.han} onChange={(e) => o('han', e.target.value)} title="Hạn dùng (để trống = không hạn)" />
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Mức giảm này chỉ dùng khi Ahamove không báo giá sau mã; khi Ahamove có báo thì lấy số của Ahamove.</div>
          <textarea className="input" rows={4} placeholder="Dán danh sách mã — mỗi dòng một mã, mỗi mã dùng 1 lần" value={danh} onChange={(e) => setDanh(e.target.value)} />
          <button className="btn btn-outline" disabled={dangLam} onClick={dan}>Thêm danh sách mã</button>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <input className="input" style={{ flex: 1 }} placeholder="Một mã nhiều lượt" value={nhieu.ma} onChange={(e) => setNhieu({ ...nhieu, ma: e.target.value.trim() })} />
            <input className="input" style={{ width: 90 }} inputMode="numeric" placeholder="Số lượt" value={nhieu.luot} onChange={(e) => setNhieu({ ...nhieu, luot: e.target.value.replace(/\D/g, '') })} />
            <button className="btn btn-outline" disabled={dangLam} onClick={themNhieu}>Thêm</button>
          </div>
          <LoiO loi={loi.luu} />
        </>
      )}
      <table style={{ width: '100%', fontSize: '0.85rem' }}>
        <thead><tr><th align="left">Mã</th><th align="left">Kiểu</th><th align="left">Mức giảm</th><th align="right">Còn</th><th align="left">Hạn</th></tr></thead>
        <tbody>
          {kho.ds.map((m) => (
            <tr key={m.id} style={m.dung_duoc ? undefined : { opacity: 0.5 }}>
              <td>{m.ma}</td><td>{KIEU[m.kieu]}</td><td>{moTaGiam(m)}</td><td align="right">{m.con}/{m.luot_tong}</td>
              <td>{m.hong ? 'hỏng' : m.han || 'không hạn'}{!m.hong && m.han && !m.dung_duoc ? ' (hết hạn)' : ''}</td>
            </tr>
          ))}
          {!kho.ds.length && <tr><td colSpan={5}>Chưa có mã nào.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
