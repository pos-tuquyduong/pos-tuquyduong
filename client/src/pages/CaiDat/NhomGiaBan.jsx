// GON-MENU-1 — Kho › Thiết lập › "Giá bán" (GON-MENU-2 đổi tên; mã tab nhomgia giữ): bảng "Quản lý giá bán" + MỘT nút lưu cả giá lẫn tick voucher
// (POS-MOTNUTLUU-v1; BAO-1b: thanh "Có thay đổi chưa lưu"), nhóm đặc biệt, món tặng khách mới. MỘT thành phần, không còn bản ở Settings.
// GON-MENU-2: nhóm món (thêm / đổi tên / thứ tự / hiện quầy / hiện App) và số phần topping tối đa chỉ còn ở Kho › Món & công thức (DanhSachMon.jsx).
import { useState, useEffect, Fragment } from 'react';
import { Save, CupSoda } from 'lucide-react';
import { productsApi } from '../../utils/api';
import { baoXong, baoLoi, baoLoiTu } from '../../components/thongBaoKho.js';
import ThanhLuu from '../../components/ThanhLuu';
import { FormThongTinMon } from '../../components/ThongTinMon';
import { khoaMon, taiNhomKhachMoi, luuNhomKhachMoi, doiThanhVien } from './nhomKhachMoi';
import { useAuth } from '../../contexts/AuthContext';

// Bản chụp lúc vừa tải xong / vừa lưu xong, để đếm dòng đã sửa (tick voucher không gắn dòng nào nên đếm riêng: có đổi tập hợp hay không).
const chup = (ds, nhom) => ({
  gia: JSON.stringify((ds || []).map((p) => [khoaMon(p), p.price ?? null, !!p.is_special_group])),
  nhom: JSON.stringify(Array.from(nhom || []).sort()),
});

export default function NhomGiaBan() {
  // QUYEN-RA-1: thẻ này gác sua_mon_gia (giá — PUT /products/batch/prices); tick "Voucher KH mới" lưu qua PUT /product-groups/…/members (manage_settings)
  const duocNhom = useAuth().hasPermission('manage_settings');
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
    const okNhom = duocNhom ? await saveNhomKM() : true;   // không có manage_settings: không gọi (máy chủ 403) — ô tick đã khoá nên tập nhóm không đổi
    if (okGia && okNhom) setBanChup(chup(products, nhomKM));
    else baoLoi('Chưa lưu được hết', 'Số thay đổi vẫn còn, bấm Lưu lại để thử.');
  };

  if (loading) return <div className="loading">Đang tải...</div>;
  const soDoi = demThayDoi();
  return (
    <div className="card">
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.75rem' }}>Giá từng món sửa ở Món & công thức; ở đây chỉnh giá hàng loạt, nhóm đặc biệt và món tặng khách mới.</p>
      <div className="flex flex-between mb-2">
        <div className="card-title" style={{ margin: 0 }}>Quản lý giá bán</div>
        <button className={`btn ${soDoi > 0 ? 'btn-primary' : 'btn-outline'}`} onClick={luuTatCaThayDoi} disabled={saving || soDoi === 0}
          title={soDoi > 0 ? `${soDoi} dòng đã sửa — lưu cả giá và tick voucher trong một lần` : 'Chưa sửa gì'}>
          <Save size={16} />{' '}{saving ? 'Đang lưu...' : soDoi > 0 ? `Lưu thay đổi (${soDoi})` : 'Chưa có thay đổi'}
        </button>
      </div>
      <ThanhLuu id="gia-ban" coDoi={soDoi > 0} dangLuu={saving} onLuu={luuTatCaThayDoi} onBo={tai} />
      <div style={{ overflowX: 'auto' }}>
      <table className="table">
        <thead>
          <tr>
            <th>Mã</th>
            <th>Tên SP</th>
            <th>Loại</th>
            <th>Giá bán (VND)</th>
            <th>
              Áp dụng cho
              <div style={{ fontWeight: 400, fontSize: '0.75rem', color: 'var(--phu)' }}>{duocNhom ? 'bấm để bật hoặc tắt' : 'Voucher KH mới: cần thêm quyền "Cài đặt quán"'}</div>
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
              background: bat ? 'var(--vang-nhat)' : 'transparent', color: bat ? 'var(--vang-dam)' : 'var(--phu)', border: bat ? 'none' : '1px dashed var(--vien)',
            });
            const dacBiet = !!p.is_special_group;
            return (
              <Fragment key={khoa}>
                <tr>
                  <td>
                    <span style={{ marginRight: '0.25rem' }}>{p.icon || <CupSoda className="ic" size="1em" />}</span>
                    <strong style={{ color: p.color || 'var(--chu)' }}>{p.code}</strong>
                  </td>
                  <td>{p.name}</td>
                  <td>
                    <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', background: p.category === 'tea' ? 'var(--vang-nhat)' : 'var(--luc-nhat)',
                      color: p.category === 'tea' ? 'var(--vang-dam)' : 'var(--luc)', fontSize: '0.85rem' }}>
                      {p.nhom_ten || p.category}
                    </span>
                  </td>
                  <td>
                    <input type="number" className="input" style={{ width: '120px' }} value={p.price || ''} placeholder="0"
                      onChange={(e) => sua(khoa, { price: parseInt(e.target.value) || 0 })} />
                  </td>
                  <td>
                    <button style={{ ...kieu(nhomKM.has(khoa)), cursor: duocNhom ? 'pointer' : 'not-allowed' }} disabled={!duocNhom} onClick={() => setNhomKM((t) => doiThanhVien(t, khoa))}
                      title={duocNhom ? 'Món này được phép áp voucher khách-mới (giảm 50% 1 món)' : 'Đổi cột này cần thêm quyền "Cài đặt quán"'}>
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
                  <tr><td colSpan={7} style={{ background: 'var(--kem)' }}>
                    <FormThongTinMon mon={p} onXong={(tt) => sua(khoa, tt)} />
                  </td></tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      </div>
    </div>
  );
}
