// KENH-1a — Cài đặt › Kênh bán (bản mẫu manKenh): danh sách kênh (bật / tắt, tên, màu, tiền tố, + giá % / phí sàn % / thuế %), thêm kênh,
// bảng giá kênh theo từng món (giá quầy · giá kênh tự tính · ô Giá riêng — trống = theo %), nút In bảng giá (in qua trình duyệt).
// Thêm / sửa / giá riêng CHỈ chủ quán + PIN chủ quán (máy chủ chặn — % kênh / giá riêng là lối đổi tiền); người khác chỉ xem. Mọi lần sửa vào Nhật ký Cài đặt.
// COMBO-1d: dưới bảng giá món là bảng combo của kênh (ComboKenh.jsx), cùng PIN.
// % gõ theo phần trăm (4,5) — máy chủ lưu PHẦN NGHÌN số nguyên (45).
import { useEffect, useState } from 'react';
import { Plus, Save, Pencil, Power, Printer, Store } from 'lucide-react';
import { kenhApi, productsApi } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import { bangGiaIn, phanTram, docGiaRieng } from '../BanHang/kenh';
import ComboKenh from './ComboKenh';   // COMBO-1d
import { taiLieuIn, inQuaIframe } from '../../components/InPhieu';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const TRONG = { ten: '', tien_to: '', mau: '#0f766e', cong: '', phi: '', thue: '', thu_tu: 0 };
const veChu = (pn) => String(Number(pn) / 10).replace('.', ',');                     // 45 → "4,5"
// "4,5" → 45; quá một chữ số sau dấu phẩy ("4,55") → null (báo lỗi, KHÔNG làm tròn im lặng)
const raPn = (v) => { const s = String(v ?? '').trim().replace(',', '.'); if (s === '') return null; const x = Number(s) * 10; return Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : null; };

export default function CaiDatKenh() {
  const { user, hasPermission } = useAuth();
  const laChu = user?.role === 'owner';
  const duocSua = hasPermission('qt_ho_kenh');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao qt_ho_kenh (máy chủ cùng mã)
  const tenPin = laChu ? 'PIN chủ quán' : 'PIN duyệt của bạn';   // quản lý được trao gõ PIN duyệt của mình (Q3)
  const [ds, setDs] = useState([]);
  const [mon, setMon] = useState([]);
  const [taiLoi, setTaiLoi] = useState('');
  const [form, setForm] = useState(null);
  const [loiForm, setLoiForm] = useState('');
  const [chon, setChon] = useState(null);          // kênh đang xem bảng giá
  const [rieng, setRieng] = useState({});          // product_id → chữ đang gõ ở ô Giá riêng
  const [hoiPin, setHoiPin] = useState(null);
  const [loiLuu, setLoiLuu] = useState('');

  const tai = async () => {
    try {
      const r = await kenhApi.tatCa();
      setDs(r.data || []); setTaiLoi('');
    } catch (e) { setTaiLoi(lyDoLoi(e)); baoLoiTu('tải danh sách kênh', e); }
  };
  useEffect(() => {
    tai();
    productsApi.list().then((r) => setMon((Array.isArray(r) ? r : r?.data || []).filter((p) => !p.la_topping || p.gia_ban_rieng > 0))).catch((e) => baoLoiTu('tải danh sách món', e));   // KENH-1b: không nuốt lỗi im lặng
  }, []);
  const kenh = ds.find((k) => k.id === chon) || ds[0] || null;

  const luuThat = async (pin) => {
    const du = { ten: form.ten, tien_to: form.tien_to, mau: form.mau, cong_pn: raPn(form.cong), phi_pn: raPn(form.phi), thue_pn: raPn(form.thue), thu_tu: Number(form.thu_tu) || 0, pin };
    if (form.id) await kenhApi.sua(form.id, du); else await kenhApi.them({ ...du, bat: 0 });
    baoXong(`Đã lưu kênh ${form.ten}`); setForm(null); await tai();
  };
  const luu = () => {
    setLoiForm('');
    if (!String(form.ten).trim()) { setLoiForm('Nhập tên kênh'); return; }
    if ([form.cong, form.phi, form.thue].some((v) => raPn(v) === null)) { setLoiForm('Gõ đủ + giá %, phí sàn %, thuế % (vd 25 hoặc 4,5 — tối đa một chữ số sau dấu phẩy)'); return; }
    setHoiPin({ tieuDe: `Lưu kênh bán — gõ ${tenPin}`, ten: 'lưu kênh bán', viec: luuThat });
  };
  const batTat = (k) => setHoiPin({ tieuDe: `${k.bat ? 'Tắt' : 'Bật'} kênh ${k.ten} — gõ ${tenPin}`, ten: `${k.bat ? 'tắt' : 'bật'} kênh`,
    viec: async (pin) => { await kenhApi.sua(k.id, { bat: k.bat ? 0 : 1, pin }); baoXong(`Đã ${k.bat ? 'tắt' : 'bật'} kênh ${k.ten}`); await tai(); } });
  const luuRieng = (p) => {
    const { gia, loi } = docGiaRieng(rieng[p.id]);   // KENH-1b: "28.000" → 28000 (trước: Number → 28đ)
    if (loi) { setLoiLuu(loi); return; }
    setLoiLuu('');
    setHoiPin({ tieuDe: `Giá riêng ${p.name} ở ${kenh.ten} — gõ ${tenPin}`, ten: 'lưu giá riêng',
      viec: async (pin) => {
        await kenhApi.giaRieng(kenh.id, { product_id: p.id, gia, pin });
        baoXong(gia === null ? `${p.name}: bỏ giá riêng, về giá theo %` : `${p.name}: giá ${kenh.ten} ${vnd(gia)}`);
        setRieng((r) => { const n = { ...r }; delete n[p.id]; return n; }); await tai();
      } });
  };

  // COMBO-1d: bật / tắt bán hoặc đổi giá riêng một combo ở kênh đang xem
  const luuCombo = (c, { ban, gia }, xong) => setHoiPin({ tieuDe: `${ban === c.ban ? 'Giá riêng' : ban ? 'Bán' : 'Ngừng bán'} ${c.ten} ở ${kenh.ten} — gõ ${tenPin}`, ten: 'lưu combo trên sàn',
    viec: async (pin) => {
      await kenhApi.combo(kenh.id, { chuong_trinh_id: c.id, ban, gia, pin });
      baoXong(ban ? `${c.ten}: bán trên ${kenh.ten}, ${gia === null ? 'giá theo %' : `giá ${vnd(gia)}`}` : `${c.ten}: không bán trên ${kenh.ten}`);
      xong(); await tai();
    } });

  return (
    <div>
      <div className="card-title" style={{ marginBottom: '0.5rem' }}><Store className="ic" size="1em" /> Kênh bán</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.75rem' }}>
        Kênh BẬT hiện thành chip trên ô "Tìm khách" ở màn Bán hàng. Giá kênh = giá quầy + % (làm tròn nghìn) hoặc Giá riêng; phí / thuế sàn tính trên tổng giá kênh.
        {duocSua ? ` Bấm Lưu / Bật / Tắt / Lưu giá thì máy hỏi ${tenPin}.` : ''}
      </p>
      <LoiO loi={taiLoi && `Chưa tải được danh sách kênh: ${taiLoi}`} />
      {ds.map((k) => (
        <div key={k.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.6rem 0', borderTop: '1px solid var(--vien)', opacity: k.bat ? 1 : 0.55 }}>
          <span style={{ width: 14, height: 14, borderRadius: 7, background: k.mau, flex: 'none' }} />
          <div style={{ flex: 1 }}>
            <b>{k.ten}</b> · {k.tien_to}{!k.bat && ' · đang tắt'}
            <div style={{ fontSize: 13, color: 'var(--phu)' }}>+ giá {phanTram(k.cong_pn)} · phí sàn {phanTram(k.phi_pn)} · thuế {phanTram(k.thue_pn)}</div>
          </div>
          {duocSua && <button className="btn btn-outline" onClick={() => setForm({ ...TRONG, ...k, cong: veChu(k.cong_pn), phi: veChu(k.phi_pn), thue: veChu(k.thue_pn) })}><Pencil size={14} /> Sửa</button>}
          {duocSua && <button className="btn btn-outline" onClick={() => batTat(k)}><Power size={14} /> {k.bat ? 'Tắt' : 'Bật'}</button>}
        </div>
      ))}
      {duocSua && !form && <button className="btn btn-primary" style={{ marginTop: '0.75rem' }} onClick={() => setForm({ ...TRONG })}><Plus size={16} /> Thêm kênh</button>}
      {form && (
        <div style={{ marginTop: '0.75rem', padding: '0.75rem', border: '1px solid var(--vien)', borderRadius: 8, display: 'grid', gap: 8, maxWidth: 420 }}>
          <label>Tên kênh<input className="form-input" value={form.ten} maxLength={40} onChange={(e) => setForm({ ...form, ten: e.target.value })} /></label>
          <label>Tiền tố số bill (1–4 chữ, vd GF)<input className="form-input" value={form.tien_to} maxLength={4} onChange={(e) => setForm({ ...form, tien_to: e.target.value.toUpperCase() })} /></label>
          <label>Màu<input className="form-input" type="color" value={form.mau} onChange={(e) => setForm({ ...form, mau: e.target.value })} /></label>
          <label>+ giá so với quầy (%)<input className="form-input" inputMode="decimal" value={form.cong} onChange={(e) => setForm({ ...form, cong: e.target.value })} /></label>
          <label>Phí sàn (%)<input className="form-input" inputMode="decimal" value={form.phi} onChange={(e) => setForm({ ...form, phi: e.target.value })} /></label>
          <label>Thuế sàn trừ (%)<input className="form-input" inputMode="decimal" value={form.thue} onChange={(e) => setForm({ ...form, thue: e.target.value })} /></label>
          <LoiO loi={loiForm} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={luu}><Save size={16} /> Lưu</button>
            <button className="btn btn-outline" onClick={() => setForm(null)}>Huỷ</button>
          </div>
        </div>
      )}
      {kenh && (
        <div style={{ marginTop: '1.25rem' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <b>Bảng giá kênh:</b>
            {ds.map((k) => <button key={k.id} className="btn btn-outline" style={k.id === kenh.id ? { background: k.mau, color: '#fff', borderColor: k.mau } : { color: k.mau, borderColor: k.mau }} onClick={() => setChon(k.id)}>{k.ten}</button>)}
            <button className="btn btn-outline" onClick={() => inQuaIframe(taiLieuIn('Bảng giá kênh', bangGiaIn(kenh, mon), 'a4')).catch((e) => baoLoiTu('in bảng giá', e))}><Printer size={14} /> In bảng giá</button>
          </div>
          <LoiO loi={loiLuu} />
          <table style={{ width: '100%', marginTop: 8, borderCollapse: 'collapse', fontSize: 14 }}>
            <thead><tr><th style={{ textAlign: 'left' }}>Món</th><th>Quầy</th><th>{kenh.ten}</th>{duocSua && <th>Giá riêng</th>}</tr></thead>
            <tbody>
              {mon.map((p) => {
                const gk = kenh.bang_gia?.mon?.[p.id];
                const coRieng = kenh.bang_gia?.rieng?.[p.id] != null;
                return (
                  <tr key={p.id} style={{ borderTop: '1px solid var(--vien)' }}>
                    <td>{p.name}</td>
                    <td style={{ textAlign: 'right' }}>{vnd(p.la_topping ? p.gia_ban_rieng : p.price)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{gk == null ? '—' : vnd(gk)}{coRieng && <small> (riêng)</small>}</td>
                    {duocSua && (
                      <td style={{ textAlign: 'right' }}>
                        <input inputMode="numeric" style={{ width: 90 }} placeholder="theo %" value={rieng[p.id] ?? (coRieng ? String(kenh.bang_gia.rieng[p.id]) : '')}
                          onChange={(e) => setRieng((r) => ({ ...r, [p.id]: e.target.value }))} />
                        {rieng[p.id] !== undefined && <button className="btn btn-outline" style={{ marginLeft: 4 }} onClick={() => luuRieng(p)}>Lưu</button>}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <ComboKenh key={kenh.id} kenh={kenh} duocSua={duocSua} onLuu={luuCombo} onLoi={setLoiLuu} />
        </div>
      )}
      <HoiPin mo={!!hoiPin} matKhau={!laChu} tieuDe={hoiPin?.tieuDe} chay={(p) => hoiPin.viec(p)} ten={hoiPin?.ten} loiKhac={(e) => { setLoiLuu(lyDoLoi(e)); baoLoiTu(hoiPin.ten, e); }} dong={() => setHoiPin(null)} />
    </div>
  );
}
