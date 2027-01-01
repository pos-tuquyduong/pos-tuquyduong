/**
 * KHO-GON-1 (tách KHO-GON-2) — khối "Chỉnh tồn tay" dùng CHUNG cho Thành phẩm và thẻ nguyên liệu: số đang có thật + lý do → phiếu KK (POST /kho/chinh-tay).
 * ton = phản hồi GET /kho/ton (duoc_chinh_tay, ton_kiem, moc, moc_luc — máy chủ kiểm mốc C5). Quyền do máy chủ kiểm (chủ quán; quản lý khi được bật).
 */
import { useState } from 'react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import { so, maGuiMoi, luuCua, dongSo, dvMacDinh, soSanh, doiGan, mayGhi } from './chung';   // mayGhi (Q11): dùng chung với bảng sửa loạt — KHO-SUA-LOAT-2
import ChonDonVi from './ChonDonVi';   // KHO-DON-VI-1
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import OSoLuong from '../../components/OSoLuong';   // KHO-DON-VI-2: gõ "1,5kg" — đơn vị gõ thắng chip
import { chipTheoGo, ghiChuSo } from '../../utils/soLuong.js';

export default function ChinhTonTay({ ton, thu, xong, thoi }) {
  const [dsDv, setDsDv] = useState(thu.don_vi_chon);   // KHO-THE-1: đơn vị vừa "+ Thêm" nối vào bản riêng của khối (không sửa mảng của màn cha)
  const t = { ...thu, don_vi_chon: dsDv };
  const [soThat, setSoThat] = useState('');
  const [dv, setDv] = useState(dvMacDinh(t.don_vi_chon));   // KHO-DON-VI-1: mặc định đơn vị hiện
  const [lyDo, setLyDo] = useState('');
  const [maGui] = useState(maGuiMoi);
  const [dang, setDang] = useState(false);
  const m = mayGhi(ton, t);
  useChuaLuu('kho-chinh-ton', !dang && (soThat !== '' || lyDo !== ''));
  const he = t.he_so_doi || 1;
  const dvHien = t.don_vi_hien || t.don_vi_luu || 'phần';
  const moi = soThat === '' ? null : luuCua(t, soThat, dv) / he;   // chỉ để xem trước — máy chủ tự đổi lại
  const luu = async () => {
    setDang(true);
    try {
      const kq = await api.post('/kho/chinh-tay', { nguyen_lieu_id: t.id, san_pham_id: t.san_pham_id, ...dongSo(t, soThat, dv, 'thuc'), ly_do: lyDo, moc: ton.moc,
        moc_luc: ton.moc_luc, ma_gui: maGui });
      baoXong(kq.khong_doi ? `Không có gì thay đổi — ${t.ten} đã đúng số đó (có thể lần bấm trước đã lưu)` : `Đã chỉnh tồn ${t.ten}`);
      await xong();
    } catch (e) { baoLoiTu('chỉnh tồn tay', e); } finally { setDang(false); }
  };
  return (
    <div className="card kho-hang" style={{ padding: '0.75rem' }}>
      <b>Chỉnh tồn tay · {t.ten}</b>
      <span className="kho-nho">Máy ghi {so(m.so)} {dvHien}{doiGan(t.don_vi_chon, m.so * he, dvHien)}
        {m.cho ? ` — đã tính phiếu chờ duyệt ${m.cho > 0 ? '+' : '−'}${so(Math.abs(m.cho))}` : ''}. Gõ số đang có thật.</span>
      <OSoLuong aria-label="Số đang có thật" nl={t} macDinh={t.don_vi_chon?.length ? dv : undefined} xemTruoc={false} value={soThat}
        onChange={(v, kq) => { setSoThat(v); if (t.don_vi_chon?.length) setDv(chipTheoGo(kq, dv)); }} />
      <ChonDonVi ds={t.don_vi_chon} value={dv} onChange={setDv} ten={t.ten} themDuoc={!!t.id} nguyenLieuId={t.id} onThem={(x) => { setDsDv([...dsDv, x]); setDv(x.don_vi); }} />   {/* KHO-THE-1 B1: chỉ chủ / quản lý tới được khối này (duoc_chinh_tay) */}
      {moi != null && Number.isFinite(moi) && <span className="kho-nho">→ máy sẽ ghi {so(moi)} {dvHien} {soSanh(moi, m.so, dvHien)}</span>}
      <span className="kho-ghi-chu-so">{ghiChuSo(!!t.don_vi_chon?.length)}</span>
      <input className="input" placeholder="Lý do (bắt buộc)" value={lyDo} onChange={(e) => setLyDo(e.target.value)} />
      <button className="btn btn-primary" disabled={dang || soThat === '' || !Number.isFinite(moi) || !lyDo.trim()} onClick={luu}>Lưu</button>
      <button className="btn btn-outline" onClick={thoi}>Thôi</button>
    </div>
  );
}
