/**
 * KHO-GON-1 — một màn hai chế độ. Kiểm kê cuối ngày (kiemke): ĐẾM MÙ — không hiện số máy, mọi dòng phải gõ số (chủ quán 26.11 Q1); "Chốt & in"
 * → in bảng chốt có chỗ ký (khung in phiếu kho). Nhận bàn giao (bangiao): hiện "Chốt" tối qua, ô trống = đúng (chỉ khi máy = chốt), dòng lệch bắt buộc ghi chú.
 * Máy chủ tự tính lệch (so với tồn lúc màn mở — moc), ghi phiếu KK đã duyệt ngay. Màn hẹp: mỗi dòng một thẻ, nút chốt dính đáy màn.
 * Kiểm kê: máy chủ trả nhân viên chỉ "đã chốt" (Q5) — bảng in lấy từ số đã gõ trên màn.
 * Bàn giao: máy khác chốt (bán / đổi sau chốt — Q3) → hiện "máy ghi", dòng đó phải GÕ SỐ thật + ghi chú (máy chủ chặn ô trống). Tồn đổi giữa chừng (409) → tải lại mốc, GIỮ số đã gõ.
 */
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import { so, gio, maGuiMoi, raHien, luuCua, dongSo, dvMacDinh } from './chung';
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import ChonDonVi from './ChonDonVi';   // KHO-DON-VI-1
import OSoLuong from '../../components/OSoLuong';   // KHO-DON-VI-2: ô lượng chung ("1,5kg" — đơn vị gõ thắng chip)
import { chipTheoGo, ghiChuSo } from '../../utils/soLuong.js';

const khoa = (d) => (d.nguyen_lieu_id ? 'nl' + d.nguyen_lieu_id : 'sp' + d.san_pham_id);

export default function KiemKe({ cheDo, xong }) {
  const laKiemKe = cheDo === 'kiemke';
  const [dl, setDl] = useState(null);
  const [nhap, setNhap] = useState({});   // khoá → { so, ghi }
  const [chung, setChung] = useState('');
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);
  const [daChot, setDaChot] = useState(null);
  const [maGui] = useState(maGuiMoi);

  const tai = () => api.get(`/kho/kiem-ke?che_do=${cheDo}`).then(setDl).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, [cheDo]);   // eslint-disable-line react-hooks/exhaustive-deps
  useChuaLuu('kho-kiem-ke', !daChot && (chung !== '' || Object.values(nhap).some((x) => x.so !== '' || x.ghi !== '')));
  if (!dl) return loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;

  const o = (d) => nhap[khoa(d)] || { so: '', ghi: '', dv: dvMacDinh(d.don_vi_chon) };
  const datO = (d, x) => setNhap({ ...nhap, [khoa(d)]: { ...o(d), ...x } });
  // bàn giao: lệch so với chốt, hoặc (ô trống = đúng chốt) máy khác chốt → phải ghi chú (máy chủ cũng chặn)
  const lechCua = (d) => { if (laKiemKe) return 0; const t = o(d).so === '' ? d.chot : luuCua(d, o(d).so, o(d).dv); return Math.abs(t - d.chot) > 1e-9 ? t - d.chot : t - d.may; };
  const thieu = dl.dong.filter((d) => o(d).so === '' && (laKiemKe || Math.abs(d.may - d.chot) > 1e-9)).length;   // bàn giao: máy ≠ chốt thì phải gõ số
  const lech = dl.dong.filter((d) => Math.abs(lechCua(d)) > 1e-9);
  const soLoi = dl.dong.filter((d) => o(d).so !== '' && !Number.isFinite(luuCua(d, o(d).so, o(d).dv))).length;
  const luu = async () => {
    setDang(true);
    try {
      const r = await api.post('/kho/kiem-ke', { che_do: cheDo, moc: dl.moc, moc_luc: dl.moc_luc, ghi_chu_chung: chung, ma_gui: maGui,
        dong: dl.dong.map((d) => ({ nguyen_lieu_id: d.nguyen_lieu_id, san_pham_id: d.san_pham_id, ...(o(d).so === '' ? { thuc: '' } : dongSo(d, o(d).so, o(d).dv, 'thuc')), ghi_chu: o(d).ghi })) });
      baoXong(laKiemKe ? 'Đã chốt kiểm kê' : 'Đã nhận ca');
      if (!laKiemKe) return xong();
      setDaChot(r);
      setTimeout(() => window.print(), 300);   // lỗi máy in không đụng sổ — đã ghi xong mới in
    } catch (e) {
      baoLoiTu(laKiemKe ? 'chốt kiểm kê' : 'nhận ca', e);
      if (['KHO_DA_KIEM', 'KHO_TON_DOI', 'KHO_MOC_SAI'].includes(e.code)) await tai();   // mốc mới, số đã gõ giữ nguyên — kiểm lại dòng vừa đổi rồi bấm lại
    } finally { setDang(false); }
  };

  if (daChot) {
    return (
      <div>
        <div className="kho-in">
          <div className="kho-ban">
            <h3 className="card-title">Bảng chốt cuối ngày · {gio(dl.moc_luc)}</h3>
            {dl.dong.map((d) => (
              <div key={khoa(d)} className="kho-dong"><span style={{ flex: 1 }}>{d.ten}</span><b>{o(d).so} {o(d).dv || d.don_vi}</b>
                {o(d).ghi && <span className="kho-nho"> · {o(d).ghi}</span>}</div>
            ))}
            {chung && <div className="kho-nho">Dặn ca sau: {chung}</div>}
            <div className="kho-nho" style={{ marginTop: '0.6rem' }}>Người chốt: ________ · Người nhận ca: ________</div>
          </div>
        </div>
        <div className="kho-hang kho-khong-in" style={{ marginTop: '1rem' }}>
          <button className="btn btn-outline" onClick={() => window.print()}>In bảng chốt</button>
          <button className="btn btn-primary" onClick={xong}>Xong</button>
        </div>
      </div>
    );
  }
  return (
    <div className="kho-kiem">
      <p className="kho-nho">{laKiemKe ? 'Đếm thực tế, gõ số cho MỌI dòng (máy không hiện số để đếm khách quan). Ghi chú dòng nào cũng được.'
        : `So với số chốt ${dl.chua_co_chot ? '(chưa có lần chốt — so với máy)' : `lúc ${gio(dl.chot_luc)}`}. Ô trống = đúng.`} {!laKiemKe && ' Dòng lệch phải ghi chú.'}</p>
      <p className="kho-ghi-chu-so">{ghiChuSo(dl.dong.some((d) => d.don_vi_chon?.length))}</p>
      {!laKiemKe && dl.ca_truoc_dan && <div className="kho-canh"><b>Ca trước dặn:</b> {dl.ca_truoc_dan}</div>}
      {!dl.dong.length && <p className="text-gray">Chưa có thứ nào để kiểm — chủ quán / quản lý chọn ở Kho › Kiểm hằng ngày.</p>}
      {dl.dong.map((d) => {
        const c = lechCua(d);
        return (
          <div key={khoa(d)} className={`kho-the kho-dong ${Math.abs(c) > 1e-9 ? 'kho-vang' : ''}`} style={{ cursor: 'default' }}>
            <span style={{ flex: '1 1 100%' }}><b>{d.ten}</b>
              {!laKiemKe && <span className="kho-nho">{d.chua_co_chot ? 'Máy' : 'Chốt'} {so(raHien(d.chot, d.he_so_doi))} {d.don_vi}
                {Math.abs(d.may - d.chot) > 1e-9 && ` · máy ghi ${so(raHien(d.may, d.he_so_doi))} (bán / đổi sau chốt)`}
                {Math.abs(c) > 1e-9 && ` · lệch ${c > 0 ? '+' : ''}${so(raHien(c, d.he_so_doi))}`}</span>}</span>
            <OSoLuong aria-label={`Thực tế ${d.ten}`} nl={d} macDinh={d.don_vi_chon?.length ? o(d).dv : undefined} xemTruoc={false}
              placeholder={laKiemKe ? 'Đếm' : String(so(raHien(d.chot, d.he_so_doi)))} value={o(d).so}
              onChange={(v, kq) => datO(d, { so: v, ...(d.don_vi_chon?.length && { dv: chipTheoGo(kq, o(d).dv) }) })} />
            {d.don_vi_chon?.length ? <ChonDonVi ds={d.don_vi_chon} value={o(d).dv} onChange={(v) => datO(d, { dv: v })} ten={d.ten} /> : <span className="kho-nho">{d.don_vi}</span>}
            <input className="input" aria-label={`Ghi chú ${d.ten}`} placeholder={Math.abs(c) > 1e-9 ? 'Vì sao lệch? (bắt buộc)' : 'Ghi chú (nếu có)'} value={o(d).ghi}
              onChange={(e) => datO(d, { ghi: e.target.value })} />
          </div>
        );
      })}
      <label className="kho-nho" style={{ display: 'block', marginTop: '0.5rem' }}>Ghi chú chung cho {laKiemKe ? 'ca sau' : 'ca này'}
        <input className="input" value={chung} onChange={(e) => setChung(e.target.value)} placeholder="vd: máy xay kêu, còn 1 bao đá" /></label>
      <div className="kho-chan">
        <b>{soLoi ? `Còn ${soLoi} dòng gõ chưa đúng` : thieu ? `Còn ${thieu} dòng phải gõ số` : laKiemKe ? 'Đã gõ đủ' : lech.length ? `${lech.length} dòng lệch` : 'Tất cả đúng'}</b>
        <button className="btn btn-primary" disabled={dang || thieu > 0 || soLoi > 0 || lech.some((d) => !o(d).ghi.trim())} onClick={luu}>
          {dang ? 'Đang lưu…' : laKiemKe ? 'Chốt & in' : lech.length ? 'Nhận ca' : 'Nhận ca — đúng hết'}</button>
      </div>
    </div>
  );
}
