import { useState } from 'react';
import { api } from '../../utils/api';
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import { soGon } from './chung';

/** KHO-DON-VI-1 B3 — quy cách đóng gói của MỘT nguyên liệu: "1 gói = 500 g" (gõ theo đơn vị hiện — thùng cũng gõ theo gam, chủ quán 30.11); sửa số tại chỗ,
 *  tắt / bật, thêm. Máy chủ đổi về đơn vị lưu; tên chọn trong danh sách máy chủ gửi (ten_quy_cach). Chỉ chủ quán / quản lý thấy khối này.
 *  KHO-THE-1: tách khỏi NguyenLieu.jsx — nằm trong chế độ sửa của thẻ nguyên liệu (tên mới gõ thêm ở ô đơn vị khi nhập — ChonDonVi "+ Thêm"). */
export default function QuyCach({ nl, ds, ten, tai }) {
  const [moi, setMoi] = useState({ don_vi: '', so: '' });
  const [dang, setDang] = useState(false);
  useChuaLuu('kho-quy-cach', !dang && (moi.don_vi !== '' || moi.so !== ''));
  const dvHien = nl.don_vi_hien || nl.don_vi_luu;
  const ghi = async (lam, tin) => {
    if (dang) return false;
    setDang(true);
    try { await lam(); baoXong(tin); await tai(); return true; } catch (e) { baoLoiTu('lưu quy cách', e); return false; } finally { setDang(false); }
  };
  const tenChon = ten;   // máy chủ đã lọc: bỏ tên trùng đơn vị nguyên liệu (Trứng "quả") và tên đã có (cả cái đã tắt — bật lại dòng đó)
  const tenMoi = tenChon.includes(moi.don_vi) ? moi.don_vi : tenChon[0] || '';
  return (
    // Enter ở ô quy cách KHÔNG gửi form bao ngoài (nếu khối nằm trong form)
    <div style={{ marginTop: '0.75rem' }} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}>
      <h4 className="kho-muc">Quy cách đóng gói</h4>
      {ds.map((q) => (
        <div key={q.id} className="kho-dong">
          <span>1 {q.don_vi} =</span>
          <input key={`${q.id}-${q.so_luu}`} className="input kho-hep" type="number" min="0" step="any" inputMode="decimal" aria-label={`1 ${q.don_vi} bằng bao nhiêu ${dvHien}`} defaultValue={soGon(q.so_hien)}
            onBlur={async (e) => {   // máy chủ từ chối / ô trống → trả lại số đang lưu (không để ô hiện số sai)
              const o = e.target;
              if (Math.abs(Number(o.value) - q.so_hien) <= 1e-9) return;
              if (o.value === '' || !(await ghi(() => api.put(`/kho/quy-cach/${q.id}`, { so: o.value, so_don_vi: dvHien }), `Đã sửa quy cách ${q.don_vi}`))) o.value = soGon(q.so_hien);
            }} />
          <span style={{ flex: 1 }}>{dvHien}{!q.dang_dung && <span className="kho-nho"> · đã tắt</span>}</span>
          <button type="button" className="btn btn-sm btn-outline" disabled={dang} onClick={() => ghi(() => api.put(`/kho/quy-cach/${q.id}`, { dang_dung: q.dang_dung ? 0 : 1 }),
            `${q.dang_dung ? 'Đã tắt' : 'Đã bật'} quy cách ${q.don_vi}`)}>{q.dang_dung ? 'Tắt' : 'Bật'}</button>
        </div>
      ))}
      {tenChon.length > 0 && <div className="kho-dong">
        <span>1</span>
        <select className="input kho-chon-dv" aria-label="Tên quy cách" value={tenMoi} onChange={(e) => setMoi({ ...moi, don_vi: e.target.value })}>
          {tenChon.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <span>=</span>
        <input className="input kho-hep" type="number" min="0" step="any" inputMode="decimal" aria-label={`Số ${dvHien}`} value={moi.so} onChange={(e) => setMoi({ ...moi, so: e.target.value })} />
        <span>{dvHien}</span>
        <button type="button" className="btn btn-outline" disabled={dang || !(Number(moi.so) > 0)} onClick={async () => {
          if (await ghi(() => api.post('/kho/quy-cach', { nguyen_lieu_id: nl.id, don_vi: tenMoi, so: moi.so, so_don_vi: dvHien }), `Đã thêm quy cách ${tenMoi}`)) setMoi({ ...moi, so: '' });
        }}>Thêm</button>
      </div>}
    </div>
  );
}
