// GIOVANG-1 — thẻ Cài đặt "Giờ vàng" (nhóm Khuyến mãi; tách từ Settings.jsx): bật / tắt, khung giờ, MỖI MÓN (gồm topping có giá) một mức riêng —
// "% giảm" hoặc "Giá còn lại" (cỡ Thường; cỡ khác giữ chênh lệch) — và ô % chung + nút "Áp cho các món đã chọn". Phép tính ở gioVangTinh.js.
import { useState, useEffect } from 'react';
import { Save, Zap } from 'lucide-react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import ThuLai from '../../components/ThuLai';   // HAN-CHO-1: tải hỏng / quá hạn → "Máy chủ chậm" + Thử lại, không quay mãi
import { docCauHinh, apPtChung, tichMon, giaSau, thanLuu } from './gioVangTinh.js';

const tien = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const hang = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid var(--vien)' };
const phu = { fontSize: 12, color: 'var(--phu)' };

export default function GioVang() {
  const [st, setSt] = useState(null);
  const [trangThai, setTrangThai] = useState({ dang: false, gio: '' });
  const [mon, setMon] = useState(null);
  const [loi, setLoi] = useState('');
  const [loiTai, setLoiTai] = useState(null);
  const [dangLuu, setDangLuu] = useState(false);

  const tai = async () => {
    try {
      const [f, sp] = await Promise.all([api.get('/flash'), api.get('/products')]);
      setSt(docCauHinh(f.data || {}));
      setTrangThai({ dang: !!f.data?.is_flash_now, gio: f.data?.server_time_vn || '' });
      setMon((Array.isArray(sp) ? sp : sp?.data || []).filter((p) => p.price > 0));
      setLoi(''); setLoiTai(null);
    } catch (e) { setLoiTai(e); baoLoiTu('tải Giờ vàng', e); }
  };
  useEffect(() => { tai(); }, []);

  const luu = async () => {
    const t = thanLuu(st);
    if (t.loi) { setLoi(t.loi); return; }
    setDangLuu(true); setLoi('');
    try { await api.put('/settings', { settings: t.settings }); baoXong('Đã lưu Giờ vàng'); await tai(); }
    catch (e) { setLoi(lyDoLoi(e)); baoLoiTu('lưu Giờ vàng', e); } finally { setDangLuu(false); }
  };

  if (!st || !mon) return loiTai ? <ThuLai loi={loiTai} onThuLai={() => { setLoiTai(null); tai(); }} /> : <div className="loading">Đang tải...</div>;
  return <BangGioVang st={st} setSt={setSt} mon={mon} trangThai={trangThai} loi={loi} dangLuu={dangLuu} luu={luu} />;
}

/** Phần vẽ của thẻ (không gọi máy chủ) — tách khỏi phần tải / lưu để bài thử vẽ thật được (thu_GIOVANG1.js C5c). */
export function BangGioVang({ st, setSt, mon, trangThai, loi, dangLuu, luu }) {
  const doiMuc = (khoa, kv) => setSt((s) => ({ ...s, chon: { ...s.chon, [khoa]: { ...s.chon[khoa], ...kv } } }));
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <div className="card-title" style={{ margin: 0 }}><Zap className="ic" size="1em" /> Giờ vàng</div>
        <span style={{ fontSize: 12, padding: '4px 10px', borderRadius: 12, background: st.enabled && trangThai.dang ? 'var(--primary-nhat)' : 'var(--kem)',
          color: st.enabled && trangThai.dang ? 'var(--primary)' : 'var(--phu)' }}>
          {!st.enabled ? 'Đang tắt' : trangThai.dang ? `ĐANG CHẠY (VN ${trangThai.gio})` : `Ngoài giờ (VN ${trangThai.gio})`}
        </span>
      </div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 1rem' }}>
        Mỗi món một mức: giảm % hoặc đặt giá còn lại (cỡ Thường; cỡ khác giữ chênh lệch). Không cộng thêm giảm hạng; trùng đợt giảm giá thì lấy giá thấp hơn.
        Giờ tính theo giờ Việt Nam ở máy chủ. App khách thấy giá trước giờ bắt đầu.
      </p>
      <LoiO loi={loi} />

      <div style={hang}>
        <div><div style={{ fontWeight: 600 }}>Bật Giờ vàng</div><div style={phu}>Tắt thì không món nào được giảm</div></div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input type="checkbox" checked={st.enabled} onChange={(e) => setSt({ ...st, enabled: e.target.checked })} />
          <span>{st.enabled ? 'Đang bật' : 'Đang tắt'}</span>
        </label>
      </div>
      <div style={hang}>
        <div><div style={{ fontWeight: 600 }}>Khung giờ <span style={{ color: 'var(--lam)' }}>(giờ Việt Nam)</span></div><div style={phu}>Chỉ giảm trong khoảng này mỗi ngày</div></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input type="time" className="input" style={{ width: 110 }} value={st.start} onChange={(e) => setSt({ ...st, start: e.target.value })} />
          <span style={{ color: 'var(--phu)' }}>→</span>
          <input type="time" className="input" style={{ width: 110 }} value={st.end} onChange={(e) => setSt({ ...st, end: e.target.value })} />
        </div>
      </div>
      <div style={hang}>
        <div><div style={{ fontWeight: 600 }}>% chung</div><div style={phu}>Món mới tích mang sẵn % này</div></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input type="number" className="input" style={{ width: 80, textAlign: 'right' }} min="1" max="90" value={st.ptChung}
            onChange={(e) => setSt({ ...st, ptChung: e.target.value })} />
          <span>%</span>
          <button className="btn btn-outline" disabled={!Object.keys(st.chon).length} onClick={() => setSt(apPtChung(st, st.ptChung))}>Áp cho các món đã chọn</button>
        </div>
      </div>

      <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--vien)', marginTop: '0.5rem' }}>
        <div style={{ fontWeight: 600, marginBottom: 2 }}>Món Giờ vàng <span style={{ fontWeight: 400, ...phu }}>· {Object.keys(st.chon).length} món</span></div>
        <div style={{ ...phu, marginBottom: 8 }}>Tích món muốn giảm rồi chọn "% giảm" hoặc "Giá còn lại". Món không tích giữ giá gốc.</div>
        <div style={{ maxHeight: 420, overflowY: 'auto', border: '1px solid var(--vien)', borderRadius: 8 }}>
          {mon.map((p) => {
            const o = st.chon[p.unique_id];
            const sau = giaSau(p.price, o);
            return (
              <div key={p.unique_id} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '8px 10px', borderTop: '1px solid var(--kem)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 160, cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!o} onChange={() => setSt(tichMon(st, p.unique_id))} />
                  <span style={{ fontSize: 14 }}>{p.name}</span>
                </label>
                {o && <>
                  <select className="input" style={{ width: 130 }} value={o.kieu} onChange={(e) => doiMuc(p.unique_id, { kieu: e.target.value, so: '' })}>
                    <option value="pt">% giảm</option>
                    <option value="gia">Giá còn lại</option>
                  </select>
                  <input type="number" className="input" style={{ width: 100, textAlign: 'right' }} min="1" max={o.kieu === 'pt' ? 90 : undefined} value={o.so}
                    onChange={(e) => doiMuc(p.unique_id, { so: e.target.value })} />
                  <span style={{ width: 16 }}>{o.kieu === 'pt' ? '%' : 'đ'}</span>
                </>}
                <span style={{ fontSize: 13, minWidth: 150, textAlign: 'right' }}>
                  {o && sau != null ? <><s style={{ color: 'var(--phu)' }}>{tien(p.price)}</s> <b style={{ color: 'var(--primary)' }}>{tien(sau)}</b></>
                    : o && o.kieu === 'gia' && Number(o.so) >= p.price ? <span style={{ color: 'var(--do)' }}>không thấp hơn giá bán {tien(p.price)}</span>
                      : <span style={{ color: 'var(--phu)' }}>{tien(p.price)}</span>}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <button className="btn btn-primary" onClick={luu} disabled={dangLuu}><Save size={16} /> {dangLuu ? 'Đang lưu...' : 'Lưu'}</button>
      </div>
    </>
  );
}
