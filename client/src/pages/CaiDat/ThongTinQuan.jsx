// QUAN-TT-1 — hộp "Thông tin quán" (đầu thẻ Cài đặt › Giờ mở cửa, quyền "Cài đặt quán" — máy chủ kiểm ở PUT /settings).
// MỘT chỗ sửa tên / địa chỉ / SĐT / Zalo / email / link chỉ đường. Mỗi dòng: tích "Hiện trên web" (App đọc GET /api/kh/quan) và "In trên hoá đơn"
// (CHUNG cờ ẩn của bill — utils/thongTinQuan.js). Bill đang in chữ riêng khác hộp → dòng vàng + nút xoá chữ riêng (bill về theo hộp).
// QUAN-TT-2: 6 ô pháp lý hộ kinh doanh (O_QUAN phapLy) vẽ dưới tiêu đề nhỏ riêng — cùng hộp, cùng nút Lưu, cùng tích web.
// Sửa mà chưa Lưu: rời đi → hộp hỏi (useChuaLuu + HopHoi), không dùng window.confirm.
import { useState, useEffect } from 'react';
import { Save, Store } from 'lucide-react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import { useChuaLuu } from '../../components/ThanhLuu';
import { coThayDoi } from '../../utils/chuaLuu';
import { KHONG_AN } from '../../utils/hoaDon';
import { O_QUAN, napQuan, thanLuuQuan, chuRiengHoaDon } from '../../utils/thongTinQuan';

export default function ThongTinQuan() {
  const [cai, setCai] = useState(null);   // cài đặt máy chủ giữ — null = chưa tải được → không vẽ ô (Lưu ô rỗng sẽ xoá thông tin thật)
  const [v, setV] = useState(null);
  const [goc, setGoc] = useState(null);
  const [loi, setLoi] = useState('');
  const [dangLuu, setDangLuu] = useState(false);
  useChuaLuu('thong-tin-quan', coThayDoi(goc, v));

  const tai = async () => {
    try {
      const s = (await api.get('/settings')).data || {};
      const moi = napQuan(s);
      setCai(s); setV(moi); setGoc(moi); setLoi('');
    } catch (e) { setLoi(`Chưa tải được thông tin quán — tải lại trang: ${lyDoLoi(e)}`); baoLoiTu('tải thông tin quán', e); }
  };
  useEffect(() => { tai(); }, []);

  const luu = async () => {
    setDangLuu(true); setLoi('');
    try { await api.put('/settings', { settings: thanLuuQuan(v) }); baoXong('Đã lưu thông tin quán'); await tai(); }
    catch (e) { setLoi(lyDoLoi(e)); baoLoiTu('lưu thông tin quán', e); }
    finally { setDangLuu(false); }
  };
  const dungTheoQuan = async (khoa) => {
    try {
      await api.put('/settings', { settings: { [khoa]: null } });   // null = xoá chữ riêng (máy chủ chỉ nhận cho 2 khoá này)
      const { [khoa]: _bo, ...con } = cai;
      setCai(con); baoXong('Hoá đơn đã in theo Thông tin quán');
    } catch (e) { baoLoiTu('bỏ chữ riêng của hoá đơn', e); }
  };

  if (!v) return <div className="card" style={{ marginBottom: '1rem' }}><LoiO loi={loi} />{!loi && <div className="loading">Đang tải...</div>}</div>;
  const doi = (phan, k, gt) => setV((x) => ({ ...x, [phan]: { ...x[phan], [k]: gt } }));
  const phu = { fontSize: 12, color: 'var(--phu)' };
  const hang = { display: 'flex', alignItems: 'center', gap: 8, padding: '0.5rem 0', borderTop: '1px solid var(--vien)', flexWrap: 'wrap' };
  const oHoaDon = (o) => (!o.hoaDon ? <span data-hd={o.truong} style={phu}>—</span>
    : KHONG_AN.includes(o.hoaDon) ? <label style={phu}><input type="checkbox" data-hd={o.truong} checked disabled /> In trên hoá đơn · luôn in</label>
      : <label style={phu}><input type="checkbox" data-hd={o.truong} checked={v.hd[o.hoaDon]} onChange={() => doi('hd', o.hoaDon, !v.hd[o.hoaDon])} /> In trên hoá đơn
        <span style={{ display: 'block' }}>địa chỉ + SĐT in chung một dòng</span></label>);
  const dong = (o) => (
    <div key={o.truong} data-o={o.truong} style={hang}>
      <div style={{ minWidth: 150, fontWeight: 600 }}>{o.nhan}</div>
      <input className="input" style={{ flex: 1, minWidth: 200 }} aria-label={o.nhan} value={v.gt[o.truong]} onChange={(e) => doi('gt', o.truong, e.target.value)} />
      <label style={phu}><input type="checkbox" data-web={o.truong} checked={v.web[o.truong]} onChange={() => doi('web', o.truong, !v.web[o.truong])} /> Hiện trên web</label>
      {oHoaDon(o)}
    </div>
  );
  return (
    <div className="card" style={{ marginBottom: '1rem' }}>
      <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Store className="ic" size="1em" /> Thông tin quán</div>
      <p style={{ ...phu, fontSize: 13, margin: '0 0 0.5rem' }}>Một chỗ sửa cho web / App (tuquyduong.com) và hoá đơn. Bỏ tích "Hiện trên web" thì khách không thấy ô đó.</p>
      {chuRiengHoaDon({ ...cai, ...thanLuuQuan(v) }).map((r) => (
        <div key={r.khoa} data-chu-rieng={r.khoa} style={{ background: 'var(--vang-nhat)', border: '1px solid var(--vang)', borderRadius: 8, padding: '0.4rem 0.6rem', margin: '0.25rem 0', fontSize: 13 }}>
          Hoá đơn đang in chữ riêng: «{r.chu}» · <button type="button" className="btn btn-sm btn-outline" onClick={() => dungTheoQuan(r.khoa)}>Dùng theo Thông tin quán</button>
        </div>
      ))}
      {O_QUAN.filter((o) => !o.phapLy).map(dong)}
      <div data-tieu-de="phap-ly" style={{ fontWeight: 600, fontSize: 13, margin: '0.75rem 0 0.25rem' }}>Thông tin pháp lý (hiện ở chân trang web)</div>
      {O_QUAN.filter((o) => o.phapLy).map(dong)}
      <LoiO loi={loi} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
        <button type="button" className="btn btn-primary" onClick={luu} disabled={dangLuu || !coThayDoi(goc, v)}><Save size={16} /> {dangLuu ? 'Đang lưu…' : 'Lưu thông tin quán'}</button>
      </div>
    </div>
  );
}
