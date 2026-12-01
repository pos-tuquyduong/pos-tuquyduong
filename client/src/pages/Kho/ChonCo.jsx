/**
 * KHO-THE-1 B3 / B4 — chọn nhà cung cấp / nhóm nguyên liệu bằng chip + "+ Thêm" (chủ / quản lý — 4A). Gõ tên (nhà cung cấp: kèm SĐT tuỳ chọn) →
 * POST /kho/<duong>; máy chủ so tên KHÔNG DẤU, không hoa — trùng thì trả dòng có sẵn (không tạo hai) → chọn luôn, báo onThem để màn tải lại danh sách.
 * ds = [{ id, ten }]; value = id | null (chạm chip đang chọn lần nữa = bỏ chọn).
 */
import { useState } from 'react';
import { api } from '../../utils/api';
import { baoLoiTu } from '../../components/thongBaoKho.js';

export default function ChonCo({ ds, value, onChange, duong, nhan, themDuoc = false, onThem }) {
  const [moi, setMoi] = useState(null);   // null | { ten, sdt }
  const [dang, setDang] = useState(false);
  const them = async () => {
    if (dang || !moi.ten.trim()) return;
    setDang(true);
    try {
      const r = await api.post(`/kho/${duong}`, { ten: moi.ten.trim(), ...(duong === 'nha-cung-cap' && moi.sdt.trim() && { sdt: moi.sdt.trim() }) });
      setMoi(null);
      if (onThem) await onThem();
      onChange(Number(r.id));
    } catch (e) { baoLoiTu(`thêm ${nhan.toLowerCase()}`, e); } finally { setDang(false); }
  };
  return (
    <div className="kho-chip-hang" role="group" aria-label={nhan}>
      {ds.map((x) => <button key={x.id} type="button" className="kho-chip" aria-pressed={Number(value) === Number(x.id)}
        onClick={() => onChange(Number(value) === Number(x.id) ? null : Number(x.id))}>{x.ten}</button>)}
      {themDuoc && moi == null && <button type="button" className="kho-chip" onClick={() => setMoi({ ten: '', sdt: '' })}>+ Thêm</button>}
      {moi && <>
        <input className="input" autoFocus maxLength={60} placeholder={`Tên ${nhan.toLowerCase()}`} value={moi.ten} onChange={(e) => setMoi({ ...moi, ten: e.target.value })} />
        {duong === 'nha-cung-cap' && <input className="input kho-hep" placeholder="SĐT (tuỳ chọn)" inputMode="tel" value={moi.sdt} onChange={(e) => setMoi({ ...moi, sdt: e.target.value })} />}
        <button type="button" className="btn btn-sm btn-primary" disabled={dang || !moi.ten.trim()} onClick={them}>{dang ? 'Đang lưu…' : 'Thêm'}</button>
        <button type="button" className="btn btn-sm btn-outline" onClick={() => setMoi(null)}>Huỷ</button>
      </>}
    </div>
  );
}
