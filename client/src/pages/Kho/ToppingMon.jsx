/**
 * KHO-MON-1 C7 · B5 — khối topping của màn sửa món (chỉ vẽ; dữ liệu đi theo nút Lưu chung của SanPham.jsx — máy chủ kiểm ở kho/mon.js).
 *  - Món thường: công tắc "Cho thêm topping" (tắt = chip mờ, lưu danh sách rỗng) → tick topping; "Ghi chú nhanh" ở cuối; nút chép cho cả nhóm (hỏi trước,
 *    chép dữ liệu ĐÃ LƯU — đang có thay đổi thì lưu trước).
 *  - Món ở nhóm Topping: giá thêm vào ly (ô giá ở Thông tin bán), công tắc "Bán riêng trong nhóm Topping", "Món được thêm topping này" (tick = topping_cho_mon của
 *    từng món đó — cùng dữ liệu với công tắc ở từng món). Topping không có ghi chú nhanh.
 */
import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { productsApi } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import AnhMon from '../BanHang/AnhMon';
import HopHoi from './HopHoi';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

export default function ToppingMon({ f, doi, laTp, spId, dsTopping, dsMonThuong, tenNhom, coDoi, duocSua }) {
  const [moi, setMoi] = useState('');
  const [hoi, setHoi] = useState(null);
  const [dang, setDang] = useState(false);
  const lat = (khoa, id) => doi({ [khoa]: f[khoa].includes(id) ? f[khoa].filter((x) => x !== id) : [...f[khoa], id] });
  const chip = (khoa, p, tat = false) => (
    <button key={p.id} type="button" className="kho-chip" aria-pressed={f[khoa].includes(p.id)} disabled={tat} onClick={() => lat(khoa, p.id)}>
      <AnhMon anh={p.anh} ten={p.name} nhom={p.category} kich={20} />{' '}{f[khoa].includes(p.id) && <><Check className="ic" size="1em" />{' '}</>}{p.name}{!p.is_active && ' · đã ẩn'}
    </button>
  );

  if (laTp) {
    return (
      <div className="card" style={{ padding: '1rem', marginBottom: '0.75rem' }}>
        <h3 className="card-title">Topping</h3>
        <div className="kho-nho">Thêm vào ly: khách chọn trong khung chọn món, cộng {f.price === '' ? '(chưa có giá)' : vnd(f.price)} mỗi phần. Kho trừ theo công thức.</div>
        <label className="kho-cong-tac">
          <input type="checkbox" checked={f.ban_rieng} onChange={(e) => doi({ ban_rieng: e.target.checked })} />
          <span><b>Bán riêng trong nhóm Topping</b><small>Khách mua lẻ món này ở tab Topping (quầy và App), không cần kèm ly</small></span>
        </label>
        {f.ban_rieng && (
          <div className="kho-form"><label>Giá bán riêng (đồng / phần)
            <input className="input" type="number" min="1000" step="1000" inputMode="numeric" value={f.gia_ban_rieng} onChange={(e) => doi({ gia_ban_rieng: e.target.value })} /></label>
            {!(Number(f.gia_ban_rieng) > 0) && <div className="kho-loi">Nhập giá thì món mới hiện ở tab Topping quầy và App</div>}</div>
        )}
        <div className="kho-nho" style={{ margin: '0.75rem 0 0.4rem' }}>Món được thêm topping này (tick ở đây hay ở từng món đều như nhau)</div>
        <div className="kho-chip-hang">
          {dsMonThuong.map((p) => chip('mon_duoc_them', p))}
          {!dsMonThuong.length && <span className="kho-nho">Chưa có món đang bán.</span>}
        </div>
      </div>
    );
  }

  const themGc = () => { const x = moi.trim(); if (x && !f.ghi_chu_nhanh.includes(x)) doi({ ghi_chu_nhanh: [...f.ghi_chu_nhanh, x] }); setMoi(''); };
  const chep = async () => {
    setDang(true);
    try { const r = await productsApi.chepNhom(spId); baoXong(`Đã chép cho ${r.so_mon} món cùng nhóm ${tenNhom}`); } catch (e) { baoLoiTu('chép cho cả nhóm', e); } finally { setDang(false); }
  };
  return (
    <div className="card" style={{ padding: '1rem', marginBottom: '0.75rem' }}>
      <h3 className="card-title">Topping của món này</h3>
      <label className="kho-cong-tac">
        <input type="checkbox" checked={f.co_tp} onChange={(e) => doi({ co_tp: e.target.checked })} />
        <span><b>Cho thêm topping</b><small>{f.co_tp ? 'Tick những topping khách được chọn cho món này' : 'Bật để chọn topping cho món này'}</small></span>
      </label>
      <div className="kho-chip-hang">
        {dsTopping.map((p) => chip('topping', p, !f.co_tp))}
        {!dsTopping.length && <span className="kho-nho">Chưa có topping — thêm món vào nhóm Topping ở đây</span>}
      </div>
      {f.co_tp && !f.topping.length && <div className="kho-nho kho-thieu" style={{ marginTop: '0.5rem' }}>Chưa tick topping nào — khách sẽ chưa thấy topping.</div>}
      <h3 className="card-title" style={{ marginTop: '1rem' }}>Ghi chú nhanh — nút chọn khi gọi món (quầy và App)</h3>
      <div className="kho-chip-hang">
        {f.ghi_chu_nhanh.map((x) => <button key={x} type="button" className="kho-chip" onClick={() => doi({ ghi_chu_nhanh: f.ghi_chu_nhanh.filter((y) => y !== x) })}>{x} <X className="ic" size="1em" /></button>)}
        {!f.ghi_chu_nhanh.length && <span className="kho-nho">Chưa có — nút chọn nhanh ở khung chọn món (vd Ít đá)</span>}
      </div>
      <div className="kho-hang" style={{ marginTop: '0.4rem' }}>
        <input className="input" maxLength={30} placeholder="Thêm ghi chú nhanh, vd Ít đá" value={moi} onChange={(e) => setMoi(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') themGc(); }} />
        <button type="button" className="btn btn-outline" onClick={themGc}>Thêm</button>
      </div>
      {spId && tenNhom && duocSua && (   /* QUYEN-RA-1 L5: POST /products/:id/chep-nhom — sua_mon_gia */
        <div style={{ marginTop: '0.75rem' }}>
          <button type="button" className="btn btn-outline" disabled={dang || coDoi}
            onClick={() => setHoi({ tieuDe: `Chép cho cả nhóm ${tenNhom}?`, loi: `Mọi món đang bán ở nhóm ${tenNhom} sẽ có topping và ghi chú nhanh y như món này.`, dongY: 'Chép', onDongY: chep })}>
            Chép topping & ghi chú cho cả nhóm {tenNhom}</button>
          {coDoi && <div className="kho-nho">Lưu thay đổi trước rồi mới chép.</div>}
        </div>
      )}
      <HopHoi hoi={hoi} onO={() => setHoi(null)} />
    </div>
  );
}
