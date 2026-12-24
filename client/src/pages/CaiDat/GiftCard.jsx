// QUA-TANG-1 · M1 — thẻ Cài đặt "Gift card" (khuôn GoiNap.jsx): khách trả X → người nhận được Y vào tài khoản; Y > X là thẻ khuyến mãi.
// Luật chung (trần thẻ KM / khách / tháng, hạn nhận mã) + bảng mệnh giá. Thêm / sửa / bật / tắt / đổi luật CHỈ chủ quán + PIN (máy chủ chặn);
// người khác chỉ xem, ô khoá. Không xoá (thẻ đã bán trỏ tới mệnh giá) — bớt thì Tắt. Máy chủ kiểm mọi giá trị (sai → hiện nguyên lời báo).
import { useEffect, useState } from 'react';
import { Plus, Save, Pencil, Power, Gift } from 'lucide-react';
import { api, giftCardApi, anhTheApi } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { baoXong, baoLoiTu, baoLoi, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import { OAnhThe } from '../BanHang/AnhMon';   // ANH-THE-1

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const TRONG = { ten: '', khach_tra: '', vao_tk: '', thu_tu: 0 };
const so = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
const nho = { color: 'var(--phu)', fontSize: 13 };

export default function GiftCard() {
  const { user, hasPermission } = useAuth();
  const laChu = user?.role === 'owner';
  const duocSua = hasPermission('qt_goi_nap');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao qt_goi_nap (máy chủ cùng mã)
  const tenPin = laChu ? 'PIN chủ quán' : 'PIN duyệt của bạn';   // quản lý được trao gõ PIN duyệt của mình (Q3)
  const [ds, setDs] = useState([]);
  const [luat, setLuat] = useState(null);   // { km_toi_da_thang, han_thang } đang sửa
  const [form, setForm] = useState(null);   // null = đóng; { id?, ...trường } = đang thêm / sửa
  const [taiLoi, setTaiLoi] = useState('');
  const [loiLuu, setLoiLuu] = useState('');
  const [hoiPin, setHoiPin] = useState(null);   // { tieuDe, ten, viec(pin) }

  const tai = async () => {
    try {
      const [m, c] = await Promise.all([giftCardApi.tatCa(), giftCardApi.caiDat()]);
      setDs(m.data || []); setLuat({ km_toi_da_thang: c.km_toi_da_thang, han_thang: c.han_thang }); setTaiLoi('');
    } catch (e) { setTaiLoi(lyDoLoi(e)); baoLoiTu('tải gift card', e); }
  };
  useEffect(() => { tai(); }, []);
  const doiAnh = (id, anh) => setDs((d) => d.map((g) => (g.id === id ? { ...g, anh } : g)));   // ANH-THE-1

  const hoi = (tieuDe, ten, viec) => { setLoiLuu(''); setHoiPin({ tieuDe: `${tieuDe} — gõ ${tenPin}`, ten, viec }); };
  const luuLuat = () => {
    const d = { km_toi_da_thang: so(luat.km_toi_da_thang), han_thang: so(luat.han_thang) };
    if (!Number.isInteger(d.km_toi_da_thang) || d.km_toi_da_thang < 0 || !Number.isInteger(d.han_thang) || d.han_thang < 1) {
      baoLoi('Chưa lưu được', 'Số thẻ khuyến mãi từ 0 trở lên; hạn nhận mã từ 1 tháng.'); return;
    }
    hoi('Lưu luật gift card', 'lưu luật gift card', async (pin) => { await giftCardApi.luuCaiDat({ ...d, pin }); baoXong('Đã lưu luật gift card'); await tai(); });
  };
  const luuMenhGia = () => {
    const d = { ten: String(form.ten || '').trim(), khach_tra: so(form.khach_tra), vao_tk: so(form.vao_tk), thu_tu: so(form.thu_tu) ?? 0 };
    if (!d.ten || !(d.khach_tra > 0) || !(d.vao_tk >= d.khach_tra)) { baoLoi('Chưa lưu được', 'Nhập tên; "Vào tài khoản" không nhỏ hơn "Khách trả".'); return; }
    hoi('Lưu mệnh giá', 'lưu mệnh giá', async (pin) => {
      if (form.id) await giftCardApi.sua(form.id, { ...d, pin }); else await giftCardApi.them({ ...d, pin });
      baoXong(`Đã lưu ${d.ten}: khách trả ${vnd(d.khach_tra)} → vào tài khoản ${vnd(d.vao_tk)}`); setForm(null); await tai();
    });
  };
  const batTat = (g) => hoi(`${g.is_active ? 'Tắt' : 'Bật'} ${g.ten}`, `${g.is_active ? 'tắt' : 'bật'} mệnh giá`,
    async (pin) => { await giftCardApi.sua(g.id, { is_active: g.is_active ? 0 : 1, pin }); baoXong(`Đã ${g.is_active ? 'tắt' : 'bật'} ${g.ten}`); await tai(); });
  const thuong = form ? (so(form.vao_tk) || 0) - (so(form.khach_tra) || 0) : 0;

  return (
    <div>
      <div className="card-title" style={{ marginBottom: '0.5rem' }}><Gift className="ic" size="1em" /> Gift card</div>
      <p style={{ ...nho, margin: '0 0 0.75rem' }}>
        Khách trả "Khách trả" → người nhận được "Vào tài khoản". Vào tài khoản lớn hơn Khách trả là <b>thẻ khuyến mãi</b>. Bán ở màn Bán hàng → nhóm "Gift card".
        {duocSua ? ` Bấm Lưu / Bật / Tắt thì máy hỏi ${tenPin}.` : ''}
      </p>
      <LoiO loi={taiLoi && `Chưa tải được gift card: ${taiLoi}`} />

      {luat && (
        <div style={{ padding: '0.75rem', border: '1px solid var(--vien)', borderRadius: 8, marginBottom: '1rem', display: 'grid', gap: 8, maxWidth: 420 }}>
          <b>Luật chung</b>
          <label>Tối đa thẻ khuyến mãi / khách / tháng <span style={nho}>(0 = không bán thẻ khuyến mãi)</span>
            <input className="form-input" type="number" inputMode="numeric" min={0} disabled={!duocSua} value={luat.km_toi_da_thang ?? ''}
              onChange={(e) => setLuat((l) => ({ ...l, km_toi_da_thang: e.target.value }))} /></label>
          <label>Hạn nhận mã (tháng)
            <input className="form-input" type="number" inputMode="numeric" min={1} disabled={!duocSua} value={luat.han_thang ?? ''}
              onChange={(e) => setLuat((l) => ({ ...l, han_thang: e.target.value }))} /></label>
          {duocSua && <div><button className="btn btn-primary" onClick={luuLuat}><Save size={16} /> Lưu</button></div>}
        </div>
      )}

      <b>Mệnh giá</b>
      {ds.length === 0 && !taiLoi && <div style={{ ...nho, padding: '0.5rem 0' }}>Chưa có mệnh giá nào.</div>}
      {ds.map((g) => (
        <div key={g.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.6rem 0', borderTop: '1px solid var(--vien)', opacity: g.is_active ? 1 : 0.5 }}>
          <OAnhThe api={anhTheApi} loai="gift" ma={g.id} anh={g.anh} ten={g.ten} laChu={laChu} onDoi={(a) => doiAnh(g.id, a)} layTep={api.taiTep} />
          <div style={{ flex: 1 }}>
            <b>{g.ten}</b>{g.vao_tk > g.khach_tra && <span className="badge badge-warning" style={{ marginLeft: 6 }}>Khuyến mãi</span>}{!g.is_active && ' · đang tắt'}
            <div style={nho}>Khách trả {vnd(g.khach_tra)} → vào tài khoản {vnd(g.vao_tk)} · thứ tự {g.thu_tu}</div>
          </div>
          {duocSua && <button className="btn btn-outline" onClick={() => setForm({ ...TRONG, ...g })}><Pencil size={14} /> Sửa</button>}
          {duocSua && <button className="btn btn-outline" onClick={() => batTat(g)}><Power size={14} /> {g.is_active ? 'Tắt' : 'Bật'}</button>}
        </div>
      ))}
      {duocSua && !form && <button className="btn btn-primary" style={{ marginTop: '0.75rem' }} onClick={() => setForm({ ...TRONG })}><Plus size={16} /> Thêm mệnh giá</button>}
      {form && (
        <div style={{ marginTop: '0.75rem', padding: '0.75rem', border: '1px solid var(--vien)', borderRadius: 8, display: 'grid', gap: 8, maxWidth: 420 }}>
          <label>Tên<input className="form-input" value={form.ten} maxLength={60} onChange={(e) => setForm({ ...form, ten: e.target.value })} placeholder="Gift card 100k" /></label>
          <label>Khách trả (đồng)<input className="form-input" type="number" inputMode="numeric" value={form.khach_tra} onChange={(e) => setForm({ ...form, khach_tra: e.target.value })} /></label>
          <label>Vào tài khoản (đồng)<input className="form-input" type="number" inputMode="numeric" value={form.vao_tk} onChange={(e) => setForm({ ...form, vao_tk: e.target.value })} /></label>
          <label>Thứ tự hiện<input className="form-input" type="number" inputMode="numeric" value={form.thu_tu} onChange={(e) => setForm({ ...form, thu_tu: e.target.value })} /></label>
          <div style={{ fontSize: 13, color: thuong < 0 ? 'var(--do)' : 'var(--phu)' }}>
            {thuong < 0 ? '"Vào tài khoản" không được nhỏ hơn "Khách trả"' : thuong > 0 ? `Thẻ khuyến mãi — tặng thêm ${vnd(thuong)}` : 'Thẻ thường'}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={luuMenhGia}><Save size={16} /> Lưu</button>
            <button className="btn btn-outline" onClick={() => setForm(null)}>Huỷ</button>
          </div>
        </div>
      )}
      <LoiO loi={loiLuu} />
      <HoiPin mo={!!hoiPin} matKhau={!laChu} tieuDe={hoiPin?.tieuDe} chay={(p) => hoiPin.viec(p)} ten={hoiPin?.ten} loiKhac={(e) => { setLoiLuu(lyDoLoi(e)); baoLoiTu(hoiPin.ten, e); }} dong={() => setHoiPin(null)} />
    </div>
  );
}
