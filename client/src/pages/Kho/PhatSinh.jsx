/**
 * KHO-2b — Xử lý phát sinh, 4 bước: Chuyện gì xảy ra? → Món nào? (máy chủ chỉ gợi ý thứ liên quan) → Bao nhiêu? → Xem phiếu rồi mới gửi.
 * Quay lại từ bước 4 = chưa ghi gì. Máy chủ quyết tự duyệt / chờ duyệt (hạn mức nội bộ, công tắc) và trừ kho theo lô hạn gần trước.
 */
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';   // BAO-1a
import ChonNguyenLieu from './ChonNguyenLieu';
import { so, gio, maGuiMoi, raHien, SU_CO, dongSo, dvMacDinh } from './chung';
import { useGuiPhieu } from './guiPhieu';   // QUYEN-THEM-2: phiếu chờ duyệt → hỏi gửi ai duyệt
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import ChonDonVi from './ChonDonVi';   // KHO-DON-VI-1
import OSoLuong from '../../components/OSoLuong';   // KHO-DON-VI-2
import { docSoLuong, soViet, chipTheoGo, ghiChuSo } from '../../utils/soLuong.js';

const khoaCua = (m) => (m.lo_id ? `lo${m.lo_id}` : m.nguyen_lieu_id ? `nl${m.nguyen_lieu_id}` : `sp${m.san_pham_id}`);

export default function PhatSinh({ moPhieu, quanLy = false, datLui = () => {} }) {   // datLui: mũi tên ở đầu màn về bước trước (index.jsx)
  const [buoc, setBuoc] = useState(1);
  const [suCo, setSuCo] = useState('');
  const [ds, setDs] = useState([]);
  const [nhom, setNhom] = useState([]);
  const [chon, setChon] = useState({});   // khoá → lượng theo đơn vị hiện (chuỗi)
  const [dvc, setDvc] = useState({});   // KHO-DON-VI-1: khoá → đơn vị đang chọn (trống = mặc định của mục)
  const [ghiChu, setGhiChu] = useState('');
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [maGui, setMaGui] = useState(maGuiMoi);
  const { guiPhieu, hopChon } = useGuiPhieu();
  useEffect(() => { datLui(buoc > 1 ? () => setBuoc(buoc - 1) : null); return () => datLui(null); }, [buoc, datLui]);

  useChuaLuu('kho-phat-sinh', !dangGui && (ghiChu !== '' || Object.keys(chon).length > 0));
  const chonSuCo = async (ma) => {
    setLoi('');
    try {
      const r = await api.get(`/kho/phat-sinh/goi-y?su_co=${ma}`);
      setDs(r.muc.map((m) => ({ ...m, id: khoaCua(m), ton_hien: m.con == null ? null : raHien(m.con, m.he_so_doi) })));
      setNhom(r.nhom || []);
      setSuCo(ma); setChon({}); setDvc({}); setMaGui(maGuiMoi()); setBuoc(2);
    } catch (e) { setLoi(e.message); }
  };
  const theoKhoa = new Map(ds.map((m) => [m.id, m]));
  const daChon = Object.keys(chon).filter((k) => theoKhoa.has(k));
  const dvCua = (k) => dvc[k] || dvMacDinh(theoKhoa.get(k).don_vi_chon);
  // KHO-DON-VI-2: MỘT lần đọc mỗi ô (cùng phép dongSo) → .so (theo chip) · .so_hien · .so_luu — chỉ để kiểm / xem trước, máy chủ tự đổi lại
  const daDoc = (k) => docSoLuong(chon[k], theoKhoa.get(k), dvCua(k) || undefined);
  const muc = daChon.map((k) => { const m = theoKhoa.get(k); return { lo_id: m.lo_id, nguyen_lieu_id: m.lo_id ? null : m.nguyen_lieu_id, san_pham_id: m.lo_id ? null : m.san_pham_id,
    ...dongSo(m, chon[k], dvCua(k), 'luong') }; });
  const gui = async () => {
    setDangGui(true);
    try {
      const r = await guiPhieu('/kho/phieu-phat-sinh', { su_co: suCo, ghi_chu: ghiChu, muc, ma_gui: maGui }, 'Phiếu phát sinh cần duyệt — gửi ai duyệt?');
      if (!r) { setDangGui(false); return; }   // bấm Huỷ ở hộp chọn — chưa ghi gì
      baoXong('Đã ghi phiếu phát sinh'); moPhieu(r.phieu.id);
    } catch (e) { baoLoiTu('ghi phiếu phát sinh', e); setDangGui(false); }
  };
  const ten = (m) => `${m.ten}${m.lo_id && m.han_dung ? ` (lô hạn ${gio(m.han_dung)})` : ''}`;

  return (
    <div>
      {hopChon}
      {buoc > 1 && <div className="kho-hang"><b>{SU_CO[suCo]} · bước {buoc}/4</b></div>}
      {buoc === 1 && (
        <>
          <h4 className="kho-muc">1 · Chuyện gì xảy ra?</h4>
          <div className="kho-buoc">{Object.entries(SU_CO).map(([ma, t]) => <button key={ma} className="btn btn-outline" onClick={() => chonSuCo(ma)}>{t}</button>)}</div>
        </>
      )}
      {buoc === 2 && (
        <>
          <h4 className="kho-muc">2 · Món nào?</h4>
          {/* hết hạn / nội bộ: máy chủ đã lọc còn ít món → một tab; hỏng / đổ vỡ / khác: tab Thành phẩm + nhóm nguyên liệu, không danh sách dài */}
          <ChonNguyenLieu ds={ds} daChon={daChon} nhom={nhom} tabDau={nhom.length ? { ten: 'Thành phẩm', loc: (m) => m.nhom_id === 'tp' } : { ten: 'Tất cả', loc: () => true }}
            chon={(m) => { const c = { ...chon }; if (m.id in c) delete c[m.id]; else c[m.id] = ''; setChon(c); }}>
            <div className="kho-nho">{daChon.map((k) => theoKhoa.get(k).ten).join(', ')}</div>
          </ChonNguyenLieu>
          <button className="btn btn-primary kho-nut-lon" disabled={!daChon.length} onClick={() => setBuoc(3)}>Tiếp</button>
        </>
      )}
      {buoc === 3 && (
        <>
          <h4 className="kho-muc">3 · Bao nhiêu?</h4>
          <p className="kho-ghi-chu-so">{ghiChuSo(daChon.some((k) => theoKhoa.get(k).don_vi_chon?.length))}</p>
          {daChon.map((k) => { const m = theoKhoa.get(k); return (
            <div key={k} className="kho-dong"><span style={{ flex: 1 }}>{ten(m)}{m.ton_hien != null && <span className="kho-nho"> · còn {so(m.ton_hien)}</span>}</span>
              <OSoLuong value={chon[k] ?? ''} nl={m} macDinh={dvCua(k) || undefined} aria-label={`Bao nhiêu ${m.ten}`}
                onChange={(v, kq) => { setChon({ ...chon, [k]: v }); if (m.don_vi_chon?.length) setDvc({ ...dvc, [k]: chipTheoGo(kq, dvCua(k)) }); }} />
              {m.don_vi_chon?.length ? <ChonDonVi ds={m.don_vi_chon} value={dvCua(k)} onChange={(v) => setDvc({ ...dvc, [k]: v })} ten={m.ten}
                themDuoc={quanLy} nguyenLieuId={m.nguyen_lieu_id} onThem={(x) => { setDs(ds.map((y) => (y.id === k ? { ...y, don_vi_chon: [...y.don_vi_chon, x] } : y))); setDvc({ ...dvc, [k]: x.don_vi }); }} /> : m.don_vi}</div>
          ); })}
          <button className="btn btn-primary kho-nut-lon" disabled={!daChon.every((k) => daDoc(k).so_luu > 0)} onClick={() => setBuoc(4)}>Xem phiếu</button>
        </>
      )}
      {buoc === 4 && (
        <>
          <h4 className="kho-muc">4 · Xem phiếu trước khi gửi — {SU_CO[suCo]}</h4>
          {daChon.map((k) => { const m = theoKhoa.get(k); return (
            <div key={k} className="kho-mon"><div className="kho-dong"><span style={{ flex: 1 }}>{ten(m)}</span><b>{soViet(daDoc(k).so)} {dvCua(k) || m.don_vi}{dvCua(k) && dvCua(k) !== m.don_vi ? ` = ${so(daDoc(k).so_hien)} ${m.don_vi}` : ''}</b></div>
              {(m.mot_phan || []).map((n) => <div key={n.nguyen_lieu_id} className="kho-nho">· {n.ten}: {so(raHien(n.luong * daDoc(k).so_hien, n.he_so_doi))} {n.don_vi}</div>)}
            </div>
          ); })}
          <input className="input" placeholder={suCo === 'khac' ? 'Ghi rõ chuyện gì (bắt buộc)' : 'Ghi chú (nếu có)'} value={ghiChu} onChange={(e) => setGhiChu(e.target.value)}
            style={{ width: '100%', marginTop: '0.5rem' }} />
          {loi && <div className="kho-loi">{loi}</div>}
          <button className="btn btn-primary kho-nut-lon" disabled={dangGui || (suCo === 'khac' && !ghiChu.trim())} onClick={gui}>{dangGui ? 'Đang gửi…' : 'Gửi phiếu'}</button>
        </>
      )}
      {buoc < 4 && loi && <div className="kho-loi">{loi}</div>}
    </div>
  );
}
