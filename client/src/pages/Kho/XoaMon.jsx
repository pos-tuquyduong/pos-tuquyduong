/**
 * XOA-MON-1 — xoá món MỀM ở Kho › Món & công thức.
 *  - XoaMon (cuối màn sửa món ĐÃ LƯU, người có quyền sửa món): "Xoá món" → hỏi lại NGAY TRONG màn (không window.confirm) với số đơn cũ và các món đang
 *    dùng nó làm thành phần (đọc lúc bấm từ GET /kho/mon/:id/trang-thai?xoa=1) → Xoá = POST /products/:id/xoa. Máy chủ: da_xoa + tắt bán, gỡ khỏi topping món khác.
 *  - MonDaXoa (cuối danh sách món): ngăn "Món đã xoá (N)" — mỗi dòng "tên · xoá bởi … ngày" + Khôi phục (POST /products/:id/khoi-phuc; món về Kho, VẪN tắt bán).
 */
import { useState } from 'react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';

const ngay = (x) => (x ? `${x.slice(8, 10)}.${x.slice(5, 7)}.${x.slice(0, 4)}` : '');

export default function XoaMon({ sp, xong }) {
  const [hoi, setHoi] = useState(null);   // null | { so_don, thanh_phan_cua } của trang-thai
  const [dang, setDang] = useState(false);
  const mo = async () => {
    try { setHoi(await api.get(`/kho/mon/${sp.id}/trang-thai?xoa=1`)); } catch (e) { baoLoiTu('đếm đơn cũ của món', e); }
  };
  const xoa = async () => {
    if (dang) return;
    setDang(true);
    try {
      await api.post(`/products/${sp.id}/xoa`, {});
      baoXong(`Đã xoá ${sp.name} — khôi phục được ở "Món đã xoá"`);
      await xong();
    } catch (e) { baoLoiTu('xoá món', e); } finally { setDang(false); }
  };
  if (!hoi) return <button type="button" className="btn btn-outline kho-xoa-mon" onClick={mo}>Xoá món</button>;
  return (
    <div className="kho-hoi-xoa">
      <p>Xoá <b>{sp.name}</b>? {hoi.so_don} đơn cũ vẫn giữ tên món. Món vào "Món đã xoá" — khôi phục được.</p>
      {hoi.thanh_phan_cua?.length > 0 && <p className="kho-nho">Đang là thành phần của: {hoi.thanh_phan_cua.join(', ')}</p>}
      <div className="kho-hang">
        <button type="button" className="btn btn-primary" disabled={dang} onClick={xoa}>Xoá</button>
        <button type="button" className="btn btn-outline" onClick={() => setHoi(null)}>Thôi</button>
      </div>
    </div>
  );
}

export function MonDaXoa({ ds, tai }) {
  const [dang, setDang] = useState(false);
  if (!ds?.length) return null;
  const khoiPhuc = async (p) => {
    if (dang) return;
    setDang(true);
    try {
      await api.post(`/products/${p.id}/khoi-phuc`, {});
      baoXong(`Đã khôi phục ${p.name} — đang tắt bán, bật "Đang bán" khi muốn bán lại`);
      await tai();
    } catch (e) { baoLoiTu('khôi phục món', e); } finally { setDang(false); }
  };
  return (
    <details className="kho-da-xoa">
      <summary>Món đã xoá ({ds.length})</summary>
      {ds.map((p) => (
        <div key={p.id} className="kho-dong">
          <span style={{ flex: 1, minWidth: 0 }}>{p.name} · xoá bởi {p.xoa_boi} {ngay(p.xoa_luc)}</span>
          <button type="button" className="btn btn-sm btn-outline" disabled={dang} onClick={() => khoiPhuc(p)}>Khôi phục</button>
        </div>
      ))}
    </details>
  );
}
