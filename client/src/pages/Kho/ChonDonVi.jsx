/**
 * KHO-DON-VI-1 → KHO-THE-1 B1 — chọn đơn vị cạnh ô số kho bằng CHIP (g / kg · ml / lít · gói / chai… theo quy cách đang bật của ĐÚNG nguyên liệu).
 * ds = don_vi_chon máy chủ gửi (đầu danh sách = đơn vị hiện, mặc định). Không có ds (thành phẩm / máy chủ cũ) → không vẽ, màn gửi số như cũ.
 * themDuoc (chủ / quản lý — 4A) + nguyenLieuId: chip "+ Thêm" — gõ tên (≤ 12 ký tự); đã có / là g · kg · ml · lít → chọn luôn; tên mới → hỏi MỘT lần
 * "1 <tên> = [số] <đơn vị hiện>" → POST /kho/quy-cach (máy chủ kiểm, đổi về đơn vị lưu) → báo onThem({ don_vi, so_luu, goi }) — màn cha thêm vào danh sách
 * của dòng đang nhập và chọn luôn (không sửa thẳng mảng ds nhận qua props). Lần sau máy chủ gửi kèm, là chip sẵn.
 */
import { useState } from 'react';
import { api } from '../../utils/api';
import { baoLoiTu } from '../../components/thongBaoKho.js';

const TEN_TOI_DA = 12;   // cùng số máy chủ chặn (tinh.TEN_DON_VI_TOI_DA)
const chuan = (x) => String(x || '').normalize('NFC').trim().toLocaleLowerCase('vi');

export default function ChonDonVi({ ds, value, onChange, ten = '', themDuoc = false, nguyenLieuId = null, onThem = null }) {
  const [moi, setMoi] = useState(null);   // null | { ten, so, hoi }
  const [dang, setDang] = useState(false);
  if (!ds || !ds.length) return null;
  const dvHien = ds[0].don_vi;
  const chonTen = () => {
    const t = chuan(moi.ten);
    if (!t) return;
    const co = ds.find((d) => chuan(d.don_vi) === t);
    if (co) { onChange(co.don_vi); setMoi(null); return; }
    setMoi({ ...moi, ten: t, hoi: true });
  };
  const luu = async () => {
    if (dang || !(Number(moi.so) > 0)) return;
    setDang(true);
    try {
      await api.post('/kho/quy-cach', { nguyen_lieu_id: nguyenLieuId, don_vi: moi.ten, so: moi.so, so_don_vi: dvHien });
      onThem({ don_vi: moi.ten, so_luu: Number(moi.so) * ds[0].so_luu, goi: true });   // so_luu chỉ để xem trước — máy chủ tự đổi lại khi ghi
      setMoi(null);
    } catch (e) { baoLoiTu('thêm đơn vị', e); } finally { setDang(false); }
  };
  return (
    <span className="kho-chip-hang" role="group" aria-label={`Đơn vị ${ten}`.trim()}>
      {ds.map((d) => <button key={d.don_vi} type="button" className="kho-chip kho-chip-dv" aria-pressed={value === d.don_vi} onClick={() => onChange(d.don_vi)}>
        {d.don_vi}{d.goi && ds[0].so_luu ? ` (${Number((d.so_luu / ds[0].so_luu).toFixed(3))} ${dvHien})` : ''}</button>)}
      {themDuoc && nguyenLieuId && onThem && moi == null && <button type="button" className="kho-chip" onClick={() => setMoi({ ten: '', so: '', hoi: false })}>+ Thêm</button>}
      {moi && !moi.hoi && <>
        <input className="input kho-hep" autoFocus maxLength={TEN_TOI_DA} placeholder="vd hộp" aria-label="Tên đơn vị mới" value={moi.ten}
          onChange={(e) => setMoi({ ...moi, ten: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); chonTen(); } }} />
        <button type="button" className="btn btn-sm btn-outline" onClick={chonTen}>Tiếp</button>
        <button type="button" className="btn btn-sm btn-outline" onClick={() => setMoi(null)}>Huỷ</button>
      </>}
      {moi?.hoi && <>
        <span>1 {moi.ten} =</span>
        <input className="input kho-hep" autoFocus type="number" min="0" step="any" inputMode="decimal" aria-label={`1 ${moi.ten} bằng bao nhiêu ${dvHien}`}
          value={moi.so} onChange={(e) => setMoi({ ...moi, so: e.target.value })} />
        <span>{dvHien}</span>
        <button type="button" className="btn btn-sm btn-primary" disabled={dang || !(Number(moi.so) > 0)} onClick={luu}>{dang ? 'Đang lưu…' : 'Lưu'}</button>
        <button type="button" className="btn btn-sm btn-outline" onClick={() => setMoi(null)}>Huỷ</button>
      </>}
    </span>
  );
}
