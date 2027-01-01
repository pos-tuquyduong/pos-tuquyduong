/**
 * KHO-2a — Định mức (chủ / quản lý): mỗi món làm sẵn "mọi ngày" + 7 ô theo thứ (trống = theo mọi ngày); "% lệch cho phép" theo nhóm món (KHO-MON-1: nhóm món = tab quầy, không còn nhóm công thức);
 * (KHO-SUA-LOAT-1: công tắc "Nhân viên xuất kho không cần duyệt" dời về Quản lý › Ai được làm gì — quyền kho_xuat_khong_duyet). KHO-2b: cạnh đó hai hạn mức (đồng) đặt hàng / dùng nội bộ — chỉ chủ quán.
 */
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';   // BAO-1a
import { THU } from './chung';
import OSoLuong from '../../components/OSoLuong';   // KHO-DON-VI-2 B3: "1,5" = 1,5 phần (dấu phẩy là số lẻ)
import { docSoLuong, soViet } from '../../utils/soLuong.js';

const O = ['', 0, 1, 2, 3, 4, 5, 6];   // '' = mọi ngày, rồi CN..T7
const khoaO = (thu) => (thu == null ? '' : thu);
const PHAN = { don_vi_luu: 'phần' };   // số phần món — không đơn vị khối lượng
const docPhan = (x) => docSoLuong(x, PHAN);

/** Ô đang gõ ↔ số máy chủ trả: một chỗ cho lúc tải và lúc hỏi "đã đổi chưa". */
const nhapTu = (r) => Object.fromEntries(r.mon.map((m) => [m.san_pham_id, Object.fromEntries(m.dinh_muc.map((d) => [khoaO(d.thu), soViet(d.so_luong)]))]));
/** Chữ trong các ô → SỐ, bỏ ô trống: chạm vào ô ("3" tự thành "3 phần") hay gõ rồi xoá thì không phải đã đổi. */
const soTheoO = (n) => JSON.stringify(Object.keys(n).map((id) => [id, O.filter((t) => (n[id][t] ?? '') !== '').map((t) => [t, docPhan(n[id][t]).so ?? n[id][t]])]));
const lechTu = (r) => Object.fromEntries(r.nhom.map((n) => [n.id, n.lech_cho_phep == null ? '' : String(n.lech_cho_phep)]));

export default function DinhMuc({ vaiTro, hasPermission = () => false }) {   // hasPermission: index.jsx truyền xuống (như SanPham — màn không tự gọi useAuth)
  const duocSuaLech = hasPermission('sua_mon_gia');   // QUYEN-RA-1 L5: % lệch lưu qua PUT /products/nhom/:ma
  const [dl, setDl] = useState(null);
  const [nhap, setNhap] = useState({});   // san_pham_id → { ['' | 0..6]: chuỗi }
  const [lech, setLech] = useState({});   // nhom id → chuỗi %
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);   // BAO-1a D: đang lưu → khóa các nút Lưu
  const [hanMuc, setHanMuc] = useState({});   // kho_han_muc_* → chuỗi đang sửa

  const tai = () => api.get('/kho/dinh-muc').then((r) => {
    setDl(r);
    setNhap(nhapTu(r)); setLech(lechTu(r));
  }).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, []);

  const lam = async (viec, loiBao) => {
    if (dang) return;
    setDang(true);
    try { await viec(); baoXong(loiBao); tai(); } catch (e) { baoLoiTu('lưu định mức', e); } finally { setDang(false); }
  };
  const luuMon = (m) => lam(() => api.put('/kho/dinh-muc', { san_pham_id: m.san_pham_id,
    dinh_muc: O.filter((t) => (nhap[m.san_pham_id]?.[t] ?? '') !== '').map((t) => ({ thu: t === '' ? null : t, so_luong: docPhan(nhap[m.san_pham_id][t]).so })) }), `Đã lưu ${m.ten}`);
  // KHO-MON-1 Q1a: % lệch theo NHÓM MÓN (pos_nhom_mon) — cùng route sửa nhóm của NHOM-MON-1, chỉ gửi trường này
  const luuLech = (n) => lam(() => api.put(`/products/nhom/${n.ma}`, { lech_cho_phep: lech[n.id] === '' ? null : Number(lech[n.id]) }), `Đã lưu ${n.ten}`);
  const luuHanMuc = (khoa) => lam(() => api.put('/settings', { settings: { [khoa]: String(hanMuc[khoa]).trim() } }), 'Đã lưu hạn mức');

  useChuaLuu('kho-dinh-muc', !dang && !!dl && (soTheoO(nhap) !== soTheoO(nhapTu(dl)) || JSON.stringify(lech) !== JSON.stringify(lechTu(dl))
    || Object.entries(hanMuc).some(([khoa, v]) => Number(v) !== Number(dl[khoa.slice(4)]))));
  if (!dl) return loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;
  return (
    <div>
      {vaiTro === 'owner' && [['kho_han_muc_dat_hang', 'han_muc_dat_hang', 'Hạn mức đặt hàng quản lý tự duyệt (đ)'], ['kho_han_muc_noi_bo', 'han_muc_noi_bo', 'Hạn mức dùng nội bộ / người / ngày (đ)']]
        .map(([khoa, truong, nhan]) => (
          <div key={khoa} className="kho-dong">
            <span style={{ flex: 1 }}>{nhan}</span>
            <input className="input kho-hep" type="number" min="0" step="1000" inputMode="numeric" value={hanMuc[khoa] ?? dl[truong]} onChange={(e) => setHanMuc({ ...hanMuc, [khoa]: e.target.value })} />
            <button className="btn btn-sm btn-outline" disabled={dang || hanMuc[khoa] == null} onClick={() => luuHanMuc(khoa)}>{dang ? 'Đang lưu…' : 'Lưu'}</button>
          </div>
        ))}
      <h3 className="card-title">Định mức mỗi ngày (số phần)</h3>
      {!dl.mon.length && <p className="text-gray">Chưa có món làm sẵn.</p>}
      {dl.mon.map((m) => (
        <div key={m.san_pham_id} className="kho-the" style={{ cursor: 'default', marginBottom: '0.6rem' }}>
          <b>{m.ten}</b>
          <div className="kho-dinh-muc">
            {O.map((t) => (
              <label key={String(t)} className="kho-nho">{t === '' ? 'Mọi ngày' : THU[t]}
                <OSoLuong className="input" aria-label={`${t === '' ? 'Mọi ngày' : THU[t]} ${m.ten}`} nl={PHAN} xemTruoc={false} placeholder={t === '' ? '' : 'như trên'}
                  value={nhap[m.san_pham_id]?.[t] ?? ''} onChange={(v) => setNhap({ ...nhap, [m.san_pham_id]: { ...nhap[m.san_pham_id], [t]: v } })} />
              </label>
            ))}
          </div>
          <button className="btn btn-sm btn-primary" disabled={dang || O.some((t) => !!docPhan(nhap[m.san_pham_id]?.[t]).loi)} onClick={() => luuMon(m)}>{dang ? 'Đang lưu…' : 'Lưu'}</button>
        </div>
      ))}
      <h3 className="card-title">% lệch cho phép theo nhóm món</h3>
      <p className="kho-nho">Số thực ra lệch số chuẩn quá mức này → cảnh báo vàng (không chặn). Trống = không cảnh báo.</p>
      {dl.nhom.map((n) => (
        <div key={n.id} className="kho-dong">
          <span style={{ flex: 1 }}>{n.ten}</span>
          <input className="input" type="number" min="0" step="any" style={{ maxWidth: '6rem' }} value={lech[n.id] ?? ''} onChange={(e) => setLech({ ...lech, [n.id]: e.target.value })} />
          <span>%</span>
          {duocSuaLech && <button className="btn btn-sm btn-outline" disabled={dang} onClick={() => luuLech(n)}>{dang ? 'Đang lưu…' : 'Lưu'}</button>}
        </div>
      ))}
    </div>
  );
}
