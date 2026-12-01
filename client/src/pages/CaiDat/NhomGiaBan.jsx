// GON-MENU-1 — Kho › Thiết lập › "Nhóm & giá bán": nội dung thẻ "Giá bán & nhóm món" trước đây ở Cài đặt (Settings.jsx), dời nguyên vẹn về đây
// (MỘT thành phần, không còn bản ở Settings). Gồm: bảng Nhóm món (NHOM-MON-1), số phần tối đa mỗi topping (TOPPING-2), bảng "Quản lý giá bán" + MỘT nút lưu
// cả giá lẫn tick voucher (POS-MOTNUTLUU-v1; BAO-1b: thanh "Có thay đổi chưa lưu"). Quyền giữ như cũ: sửa nhóm cần manage_settings (máy chủ kiểm lần nữa).
import { useState, useEffect, Fragment } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { productsApi, api } from '../../utils/api';
import { baoXong, baoLoi, baoLoiTu } from '../../components/thongBaoKho.js';
import ThanhLuu from '../../components/ThanhLuu';
import { FormThongTinMon } from '../../components/ThongTinMon';
import ToppingToiDa from './ToppingToiDa';
import { khoaMon, taiNhomKhachMoi, luuNhomKhachMoi, doiThanhVien } from './nhomKhachMoi';

// Bản chụp lúc vừa tải xong / vừa lưu xong, để đếm dòng đã sửa (tick voucher không gắn dòng nào nên đếm riêng: có đổi tập hợp hay không).
const chup = (ds, nhom) => ({
  gia: JSON.stringify((ds || []).map((p) => [khoaMon(p), p.price ?? null, !!p.is_special_group])),
  nhom: JSON.stringify(Array.from(nhom || []).sort()),
});

export default function NhomGiaBan() {
  const { hasPermission } = useAuth();
  const [products, setProducts] = useState([]);
  const [nhomKM, setNhomKM] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [banChup, setBanChup] = useState(null);
  const [monMoThongTin, setMonMoThongTin] = useState(null); // KH-SP-1: món đang mở ô "Thông tin món"

  const tai = async () => {
    setLoading(true);
    try {
      const [ds, nhom] = await Promise.all([productsApi.list({ active: '' }), taiNhomKhachMoi()]);
      setProducts(ds); setNhomKM(nhom); setBanChup(chup(ds, nhom));
    } catch (err) { baoLoiTu('tải dữ liệu của thẻ này', err); }
    finally { setLoading(false); }
  };
  useEffect(() => { tai(); }, []);

  const demThayDoi = () => {
    if (!banChup) return 0;
    let n = 0;
    try {
      const cu = new Map(JSON.parse(banChup.gia).map((x) => [x[0], x]));
      for (const p of products) {
        const c = cu.get(khoaMon(p));
        if (!c) { n++; continue; }
        if ((p.price ?? null) !== c[1] || !!p.is_special_group !== c[2]) n++;
      }
      if (JSON.stringify(Array.from(nhomKM).sort()) !== banChup.nhom) n++;
    } catch { return 0; }
    return n;
  };

  const sua = (khoa, doi) => setProducts((ds) => ds.map((p) => (khoaMon(p) === khoa ? { ...p, ...doi } : p)));

  const savePrices = async () => {
    setSaving(true);
    try {
      await productsApi.updatePricesBatch(products.map((p) => ({
        sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, code: p.code, name: p.name, price: p.price, is_special_group: !!p.is_special_group,
      })));
      baoXong('Đã lưu giá thành công');
      return true;
    } catch (err) { baoLoiTu('lưu giá bán', err); return false; }
    finally { setSaving(false); }
  };
  const saveNhomKM = async () => {
    setSaving(true);
    try {
      baoXong(`Đã lưu nhóm sản phẩm khách mới (${await luuNhomKhachMoi(nhomKM)} món)`);
      return true;
    } catch (err) { baoLoiTu('lưu nhóm sản phẩm', err); return false; }
    finally { setSaving(false); }
  };
  // MỘT nút lưu CẢ HAI — chỉ chụp lại khi CẢ HAI thành công (lưu hỏng mà chụp thì nút về 0 và người dùng tưởng đã lưu xong).
  const luuTatCaThayDoi = async () => {
    const okGia = await savePrices();
    const okNhom = await saveNhomKM();
    if (okGia && okNhom) setBanChup(chup(products, nhomKM));
    else baoLoi('Chưa lưu được hết', 'Số thay đổi vẫn còn, bấm Lưu lại để thử.');
  };

  if (loading) return <div className="loading">Đang tải...</div>;
  const soDoi = demThayDoi();
  return (
    <div className="card">
      <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 0.75rem' }}>Giá sửa ở Kho › Sản phẩm; ở đây chỉnh nhóm đặc biệt và món tặng khách mới.</p>
      <NhomMon duocSua={hasPermission('manage_settings')} />
      <ToppingToiDa />
      <div className="flex flex-between mb-2">
        <div className="card-title" style={{ margin: 0 }}>Quản lý giá bán</div>
        <button className={`btn ${soDoi > 0 ? 'btn-primary' : 'btn-outline'}`} onClick={luuTatCaThayDoi} disabled={saving || soDoi === 0}
          title={soDoi > 0 ? `${soDoi} dòng đã sửa — lưu cả giá và tick voucher trong một lần` : 'Chưa sửa gì'}>
          <Save size={16} />{' '}{saving ? 'Đang lưu...' : soDoi > 0 ? `Lưu thay đổi (${soDoi})` : 'Chưa có thay đổi'}
        </button>
      </div>
      <ThanhLuu id="gia-ban" coDoi={soDoi > 0} dangLuu={saving} onLuu={luuTatCaThayDoi} onBo={tai} />
      <table className="table">
        <thead>
          <tr>
            <th>Mã</th>
            <th>Tên SP</th>
            <th>Loại</th>
            <th>Giá bán (VND)</th>
            <th>
              Áp dụng cho
              <div style={{ fontWeight: 400, fontSize: '0.75rem', color: '#9ca3af' }}>bấm để bật hoặc tắt</div>
            </th>
            <th>Trạng thái</th>
            <th>Thông tin món</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => {
            const khoa = khoaMon(p);
            const kieu = (bat) => ({
              fontSize: '0.75rem', padding: '3px 10px', borderRadius: 12, marginRight: 6, cursor: 'pointer',
              background: bat ? '#fef3c7' : 'transparent', color: bat ? '#92400e' : '#9ca3af', border: bat ? 'none' : '1px dashed #d1d5db',
            });
            const dacBiet = !!p.is_special_group;
            return (
              <Fragment key={khoa}>
                <tr>
                  <td>
                    <span style={{ marginRight: '0.25rem' }}>{p.icon || (p.category === 'tea' ? '🍵' : '🥤')}</span>
                    <strong style={{ color: p.color || '#333' }}>{p.code}</strong>
                  </td>
                  <td>{p.name}</td>
                  <td>
                    <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', background: p.category === 'tea' ? '#fffbeb' : '#f0fdf4',
                      color: p.category === 'tea' ? '#f59e0b' : '#22c55e', fontSize: '0.85rem' }}>
                      {p.nhom_ten || p.category}
                    </span>
                  </td>
                  <td>
                    <input type="number" className="input" style={{ width: '120px' }} value={p.price || ''} placeholder="0"
                      onChange={(e) => sua(khoa, { price: parseInt(e.target.value) || 0 })} />
                  </td>
                  <td>
                    <button style={kieu(nhomKM.has(khoa))} onClick={() => setNhomKM((t) => doiThanhVien(t, khoa))}
                      title="Món này được phép áp voucher khách-mới (giảm 50% 1 món)">
                      Voucher KH mới
                    </button>
                    <button style={kieu(dacBiet)} onClick={() => sua(khoa, { is_special_group: !dacBiet })}
                      title="SP thuộc nhóm đặc biệt (vd cà phê) — nhận % giảm hạng riêng, khác % giảm thường">
                      SP đặc biệt
                    </button>
                  </td>
                  <td>
                    {p.is_active ? <span className="badge badge-success">Đang bán</span> : <span className="badge badge-gray">Tạm dừng</span>}
                  </td>
                  <td>
                    <button className={`btn ${monMoThongTin === khoa ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => setMonMoThongTin(monMoThongTin === khoa ? null : khoa)}>
                      {(p.nhu_cau?.length || p.the_chat?.length || p.mo_ta || p.cong_dung || p.thanh_phan) ? 'Sửa' : 'Nhập'}
                    </button>
                  </td>
                </tr>
                {monMoThongTin === khoa && (
                  <tr><td colSpan={7} style={{ background: '#f9fafb' }}>
                    <FormThongTinMon mon={p} onXong={(tt) => sua(khoa, tt)} />
                  </td></tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// NHOM-MON-1: MỘT danh sách nhóm cho quầy, App KH, Kho. Mã nhóm không đổi; chỉ tên, thứ tự, hai công tắc. Máy chủ chặn (409) xoá nhóm còn món / nhóm gốc.
// GON-MENU-1 B5: nhóm CỐ ĐỊNH (Topping — máy chủ đánh dấu co_dinh) không có công tắc / sửa tên / xoá, chỉ chữ mờ "nhóm cố định"; vẫn Lên / Xuống (máy chủ cho phép).
function NhomMon({ duocSua }) {
  const [ds, setDs] = useState(null);
  const [tenMoi, setTenMoi] = useState('');
  const [suaMa, setSuaMa] = useState(null);
  const [tenSua, setTenSua] = useState('');
  const [xem, setXem] = useState([]);
  const [dang, setDang] = useState(false);
  const tai = async () => {
    try {
      const [n, x] = await Promise.all([api.get('/products/nhom'), api.get('/products/nhom/xem-truoc')]);
      setDs(n.data || []); setXem(x.data || []);
    } catch (e) { baoLoiTu('tải nhóm món', e); }
  };
  useEffect(() => { tai(); }, []);
  const lam = async (viec, fn) => {
    if (dang) return;
    setDang(true);
    try { await fn(); await tai(); } catch (e) { baoLoiTu(viec, e); } finally { setDang(false); }
  };
  const doiViTri = (i, d) => { const m = ds.map((g) => g.ma); [m[i], m[i + d]] = [m[i + d], m[i]]; return lam('đổi thứ tự', () => api.put('/products/nhom-thu-tu', { ma: m })); };
  const nhomTrenApp = [...new Map(xem.map((x) => [x.nhom, x])).values()].sort((a, b) => a.nhom_thu_tu - b.nhom_thu_tu);
  if (!ds) return null;
  return (
    <div className="card" style={{ marginBottom: '1rem', background: '#fafafa' }}>
      <div className="card-title">Nhóm món</div>
      <p style={{ fontSize: '0.85rem', color: '#666', margin: '0 0 0.5rem' }}>Tên và thứ tự ở đây đổi cho cả quầy, App khách hàng và Kho. Mã nhóm giữ nguyên nên ghi chú nhanh, voucher, đơn cũ không đổi.</p>
      <table className="table">
        <thead><tr><th>Nhóm</th><th>Hiện ở quầy</th><th>Hiện trên App</th>{duocSua && <th></th>}</tr></thead>
        <tbody>
          {ds.map((g, i) => (
            <tr key={g.ma}>
              <td>{suaMa === g.ma
                ? <input className="input" value={tenSua} maxLength={40} onChange={(e) => setTenSua(e.target.value)} />
                : <strong>{g.ten}</strong>}</td>
              {g.co_dinh ? <td colSpan={2}><span className="kho-nho">nhóm cố định</span></td> : (<>
                <td><input type="checkbox" checked={!!g.hien_quay} disabled={!duocSua || dang} onChange={(e) => lam('đổi hiện ở quầy', () => api.put(`/products/nhom/${g.ma}`, { hien_quay: e.target.checked ? 1 : 0 }))} /></td>
                <td><input type="checkbox" checked={!!g.hien_app} disabled={!duocSua || dang} onChange={(e) => lam('đổi hiện trên App', () => api.put(`/products/nhom/${g.ma}`, { hien_app: e.target.checked ? 1 : 0 }))} /></td>
              </>)}
              {duocSua && (
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn btn-outline" disabled={dang || i === 0} onClick={() => doiViTri(i, -1)}>Lên</button>{' '}
                  <button className="btn btn-outline" disabled={dang || i === ds.length - 1} onClick={() => doiViTri(i, 1)}>Xuống</button>{' '}
                  {!g.co_dinh && (<>
                    {suaMa === g.ma
                      ? <button className="btn btn-primary" disabled={dang} onClick={() => lam('sửa tên nhóm', async () => { await api.put(`/products/nhom/${g.ma}`, { ten: tenSua }); setSuaMa(null); })}>Lưu tên</button>
                      : <button className="btn btn-outline" disabled={dang} onClick={() => { setSuaMa(g.ma); setTenSua(g.ten); }}>Sửa tên</button>}{' '}
                    <button className="btn btn-outline" disabled={dang} onClick={() => { if (window.confirm(`Xoá nhóm "${g.ten}"? Chỉ xoá được nhóm không còn món.`)) lam('xoá nhóm', () => api.delete(`/products/nhom/${g.ma}`)); }}><Trash2 size={14} /></button>
                  </>)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {duocSua && (
        <div className="flex gap-1 mt-1">
          <input className="input" placeholder="Tên nhóm mới" value={tenMoi} maxLength={40} onChange={(e) => setTenMoi(e.target.value)} />
          <button className="btn btn-primary" disabled={dang || !tenMoi.trim()} onClick={() => lam('thêm nhóm', async () => { await api.post('/products/nhom', { ten: tenMoi }); setTenMoi(''); })}><Plus size={16} /> Thêm nhóm</button>
        </div>
      )}
      <div style={{ marginTop: '0.75rem', fontSize: '0.85rem' }}>
        <strong>Xem trước: khách thấy trên App</strong>
        <div>{nhomTrenApp.length ? nhomTrenApp.map((n) => `${n.nhom_ten} (${xem.filter((x) => x.nhom === n.nhom).length} món)`).join(' · ') : 'Chưa có món nào hiện trên App'}</div>
      </div>
    </div>
  );
}
