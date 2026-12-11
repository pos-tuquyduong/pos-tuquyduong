// CO-LY-1 — Cài đặt › Cỡ ly: danh sách cỡ của quán (Thường · Lớn …). Thêm / sửa tên, tên ngắn (nút + bill "Trà (L)"), hệ số nguyên liệu mặc định,
// thứ tự, ẩn. Lưu = PUT /products/co-ly gửi CẢ danh sách — chỉ chủ quán (máy chủ chặn lần nữa). Cỡ gốc (goc = 1) luôn bán, hệ số 1, không ẩn / xoá.
// Cỡ còn món dùng thì máy chủ không cho xoá (409 CO_DANG_DUNG — gợi ý ẩn). Giá từng cỡ đặt ở Kho › món.
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';

const oCo = (c) => ({ ma: c.ma, ten: c.ten, ten_ngan: c.ten_ngan, he_so_mac_dinh: String(c.he_so_mac_dinh), hien: Number(c.hien) === 1, goc: Number(c.goc) === 1 });
// Thân gửi máy chủ — cùng tên khoá utils/coLy.js kiemBangCo (cỡ mới không có ma → máy chủ đặt).
const thanLuuCo =(ds) => ({ ds: ds.map((c) => ({ ...(c.ma && { ma: c.ma }), ten: c.ten, ten_ngan: c.ten_ngan, he_so_mac_dinh: Number(c.he_so_mac_dinh), hien: c.hien ? 1 : 0 })) });

export default function CoLy() {
  const [ds, setDs] = useState(null);
  const [dang, setDang] = useState(false);
  const nap = (r) => setDs((r.data || []).map(oCo));
  useEffect(() => { api.get('/products/co-ly').then(nap).catch((e) => baoLoiTu('tải danh sách cỡ ly', e)); }, []);
  if (!ds) return <div className="kho-nho">Đang tải…</div>;

  const sua = (i, gt) => setDs((x) => x.map((c, j) => (j === i ? { ...c, ...gt } : c)));
  const doiCho = (i, d) => setDs((x) => { const y = [...x]; const j = i + d; if (j < 0 || j >= y.length) return x; [y[i], y[j]] = [y[j], y[i]]; return y; });
  const xoa = (i) => setDs((x) => x.filter((_, j) => j !== i));
  const them = () => setDs((x) => [...x, { ten: '', ten_ngan: '', he_so_mac_dinh: '1', hien: true, goc: false }]);
  const luu = async () => {
    setDang(true);
    try { nap(await api.put('/products/co-ly', thanLuuCo(ds))); baoXong('Đã lưu danh sách cỡ ly'); }
    catch (e) { baoLoiTu('lưu cỡ ly', e); }
    finally { setDang(false); }
  };

  return (
    <div>
      <p style={{ color: 'var(--phu)', fontSize: 13, marginTop: 0 }}>
        Cỡ gốc luôn bán, giá = giá bán của món. Giá từng cỡ đặt trong Kho › Món & công thức. Hệ số nguyên liệu = lượng công thức nhân lên (1,4 = nhiều hơn 40%) — từng món sửa riêng được.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ds.map((c, i) => (
          <div key={c.ma || `moi-${i}`} className="card" style={{ padding: '0.6rem', display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <input className="input" style={{ flex: '2 1 8rem', minWidth: 0 }} maxLength={20} placeholder="Tên cỡ (vd Lớn)" aria-label="Tên cỡ" value={c.ten} onChange={(e) => sua(i, { ten: e.target.value })} />
            <input className="input" style={{ flex: '0 0 3.5rem' }} maxLength={3} placeholder="L" aria-label="Tên ngắn" value={c.ten_ngan} onChange={(e) => sua(i, { ten_ngan: e.target.value })} />
            <label style={{ flex: '0 0 auto', display: 'flex', alignItems: 'center', gap: 4 }}>×
              <input className="input" style={{ width: '4.5rem' }} type="number" min="0.01" step="0.01" inputMode="decimal" aria-label="Hệ số mặc định" disabled={c.goc}
                value={c.he_so_mac_dinh} onChange={(e) => sua(i, { he_so_mac_dinh: e.target.value })} /></label>
            <label style={{ flex: '0 0 auto', display: 'flex', alignItems: 'center', gap: 4 }}>
              <input type="checkbox" checked={c.hien} disabled={c.goc} onChange={(e) => sua(i, { hien: e.target.checked })} /> Đang bán</label>
            <span style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
              <button type="button" className="btn btn-sm btn-outline" aria-label="Lên" disabled={!i} onClick={() => doiCho(i, -1)}>↑</button>
              <button type="button" className="btn btn-sm btn-outline" aria-label="Xuống" disabled={i === ds.length - 1} onClick={() => doiCho(i, 1)}>↓</button>
              {!c.goc && <button type="button" className="btn btn-sm btn-outline" onClick={() => xoa(i)}>Xoá</button>}
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        <button type="button" className="btn btn-outline" onClick={them}>+ Thêm cỡ</button>
        <button type="button" className="btn btn-primary" disabled={dang} onClick={luu}>{dang ? 'Đang lưu…' : 'Lưu'}</button>
      </div>
    </div>
  );
}
