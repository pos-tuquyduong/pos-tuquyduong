// DONVI-1a — khối "Hộ kinh doanh". Chủ quán: Cài đặt › PIN chủ quán › Cài đặt riêng (chủ quán 26.12); quản lý được trao quyền: Cài đặt › Thông tin quán.
// - Hộ 1 = hộp Thông tin quán (sửa ở đó). Hộ 2… thêm / sửa / tắt — CHỈ chủ quán + PIN (Q5).
// - Khung giờ tự đổi hộ CHỈ hiện khi có từ 2 hộ đang dùng. "Từ" tính, "Đến" không tính: 12:00 đúng là hộ của khung sau (Q1). "Từ" của dòng sau
//   tự lấy "Đến" của dòng trên (khung nối liền). Ngoài mọi khung → hộ mặc định (Q2).
// - "Đổi hộ ngay" (Q3, Q4): có hạn tới hết khung đang chạy, tự về lịch — hỏi PIN chủ quán. Không đặt ở màn Bán hàng (bản vẽ đã chốt).
// Máy chủ kiểm mọi giá trị (sai → 400, hiện nguyên lời báo) — màn chỉ gợi ý.
import { useEffect, useState } from 'react';
import { Building2, Plus, Save, Pencil, Power, Clock, Repeat, Trash2 } from 'lucide-react';
import { hoApi } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import { O_QUAN } from '../../utils/thongTinQuan';

const O_HO = [O_QUAN.find((o) => o.truong === 'ten_ho_kd'), { truong: 'dia_chi', nhan: 'Địa chỉ' }, ...O_QUAN.filter((o) => o.phapLy && o.truong !== 'ten_ho_kd')];
const TRONG = Object.fromEntries(O_HO.map((o) => [o.truong, '']));
const gioPhut = (luc) => String(luc || '').slice(11, 16);
const THEO = { lich: 'theo khung giờ', doi_tay: 'đổi tay', mac_dinh: 'ngoài khung giờ — hộ mặc định' };

export default function HoKinhDoanh() {
  const { user, hasPermission } = useAuth();
  const laChu = user?.role === 'owner';
  const duocSua = hasPermission('qt_ho_kenh');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao qt_ho_kenh (máy chủ cùng mã)
  const tenPin = laChu ? 'PIN chủ quán' : 'PIN duyệt của bạn';   // quản lý được trao gõ PIN duyệt của mình (Q3)
  const [d, setD] = useState(null);   // { ho, lich, mac_dinh, doi_tay, dang_ban }
  const [loi, setLoi] = useState('');
  const [form, setForm] = useState(null);   // null = đóng; { id?, ...ô }
  const [lich, setLich] = useState([]);
  const [macDinh, setMacDinh] = useState(1);
  const [hoDoi, setHoDoi] = useState('');
  const [hoiPin, setHoiPin] = useState(null);   // { tieuDe, ten, viec(pin) }

  const tai = async () => {
    try {
      const r = await hoApi.tai();
      setD(r); setLich(r.lich || []); setMacDinh(r.mac_dinh || 1); setLoi('');
    } catch (e) { setLoi(`Chưa tải được hộ kinh doanh: ${lyDoLoi(e)}`); baoLoiTu('tải hộ kinh doanh', e); }
  };
  useEffect(() => { tai(); }, []);
  if (!d) return <div className="card" style={{ marginTop: '1rem' }}><LoiO loi={loi} /></div>;

  const dangDung = d.ho.filter((h) => h.dang_dung);
  const tenHo = (id) => { const h = d.ho.find((x) => x.id === Number(id)); return h ? `Hộ ${h.id} · ${h.ten_ho_kd || '(chưa đặt tên)'}` : `Hộ ${id}`; };
  const pin = (tieuDe, ten, viec, chiPinChu = false) => setHoiPin({ tieuDe: `${tieuDe} — gõ ${chiPinChu ? 'PIN chủ quán' : tenPin}`, ten, viec, duyet: !laChu && !chiPinChu });

  const luuHo = () => pin('Lưu hộ kinh doanh', 'lưu hộ kinh doanh', async (p) => {
    const than = { ...Object.fromEntries(O_HO.map((o) => [o.truong, form[o.truong] ?? ''])), pin: p };
    if (form.id) await hoApi.sua(form.id, than); else await hoApi.them(than);
    baoXong(`Đã lưu ${form.ten_ho_kd}`); setForm(null); await tai();
  });
  const batTat = (h) => pin(`${h.dang_dung ? 'Tắt' : 'Bật'} ${tenHo(h.id)}`, `${h.dang_dung ? 'tắt' : 'bật'} hộ`, async (p) => {
    await hoApi.sua(h.id, { dang_dung: !h.dang_dung, pin: p }); baoXong(`Đã ${h.dang_dung ? 'tắt' : 'bật'} ${tenHo(h.id)}`); await tai();
  });
  // Dòng sau tự lấy "Từ" = "Đến" của dòng trên (khung nối liền — Q1).
  const suaKhung = (i, truong, v) => setLich((ds) => ds.map((k, j) => (j === i ? { ...k, [truong]: v } : truong === 'den' && j === i + 1 ? { ...k, tu: v } : k)));
  const themKhung = () => setLich((ds) => [...ds, { tu: ds.length ? ds[ds.length - 1].den : '06:00', den: '', ho: dangDung[0]?.id || 1 }]);
  const luuLich = () => pin('Lưu khung giờ tự đổi hộ', 'lưu khung giờ', async (p) => {
    await hoApi.luuLich({ lich: lich.map((k) => ({ ...k, ho: Number(k.ho) })), mac_dinh: Number(macDinh), pin: p }); baoXong('Đã lưu khung giờ tự đổi hộ'); await tai();
  });
  const doiNgay = () => pin(`Đổi sang ${tenHo(hoDoi)} ngay`, 'đổi hộ', async (p) => {
    const r = await hoApi.doiTay({ ho: Number(hoDoi), pin: p });
    baoXong(`Đang bán bằng ${tenHo(hoDoi)} tới ${gioPhut(r.doi_tay?.het_luc)} — sau đó tự về khung giờ`); setHoDoi(''); await tai();
  }, true);   // "Đổi hộ ngay" (ô manage_settings) vẫn PIN chủ quán — không phải chỗ quyền thêm

  return (
    <div className="card" style={{ marginTop: '1rem' }}>
      <div className="card-title" style={{ marginBottom: '0.5rem' }}><Building2 className="ic" size="1em" /> Hộ kinh doanh</div>
      <div style={{ padding: '0.5rem 0.75rem', background: 'var(--kem)', borderRadius: 8, marginBottom: '0.75rem' }}>
        Đang bán: <b>{tenHo(d.dang_ban?.ho)}</b> ({THEO[d.dang_ban?.theo] || ''}{d.dang_ban?.den ? ` tới ${gioPhut(d.dang_ban.den)}` : ''})
        {dangDung.length > 1 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <select className="form-input" style={{ maxWidth: 280 }} value={hoDoi} onChange={(e) => setHoDoi(e.target.value)} aria-label="Đổi sang hộ">
              <option value="">— chọn hộ để đổi ngay —</option>
              {dangDung.map((h) => <option key={h.id} value={h.id}>{tenHo(h.id)}</option>)}
            </select>
            <button className="btn btn-outline" disabled={!hoDoi} onClick={doiNgay}><Repeat size={14} /> Đổi hộ ngay</button>
          </div>
        )}
      </div>
      <LoiO loi={loi} />
      {d.ho.map((h) => (
        <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.5rem 0', borderTop: '1px solid var(--vien)', opacity: h.dang_dung ? 1 : 0.5 }}>
          <div style={{ flex: 1 }}>
            <b>{tenHo(h.id)}</b>{!h.dang_dung && ' · đang tắt'}
            <div style={{ fontSize: 13, color: 'var(--phu)' }}>{h.id === 1 ? 'Sửa ở Cài đặt › Thông tin quán' : [h.ma_so_thue && `MST ${h.ma_so_thue}`, h.dia_chi].filter(Boolean).join(' · ')}</div>
          </div>
          {duocSua && h.id !== 1 && <button className="btn btn-outline" onClick={() => setForm({ ...TRONG, ...h })}><Pencil size={14} /> Sửa</button>}
          {duocSua && h.id !== 1 && <button className="btn btn-outline" onClick={() => batTat(h)}><Power size={14} /> {h.dang_dung ? 'Tắt' : 'Bật'}</button>}
        </div>
      ))}
      {duocSua && !form && <button className="btn btn-outline" style={{ marginTop: '0.5rem' }} onClick={() => setForm({ ...TRONG })}><Plus size={16} /> Thêm hộ kinh doanh</button>}
      {form && (
        <div style={{ marginTop: '0.75rem', padding: '0.75rem', border: '1px solid var(--vien)', borderRadius: 8, display: 'grid', gap: 8, maxWidth: 480 }}>
          {O_HO.map((o) => (
            <label key={o.truong}>{o.nhan}<input className="form-input" value={form[o.truong] ?? ''} onChange={(e) => setForm((f) => ({ ...f, [o.truong]: e.target.value }))} /></label>
          ))}
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={luuHo}><Save size={16} /> Lưu</button>
            <button className="btn btn-outline" onClick={() => setForm(null)}>Huỷ</button>
          </div>
        </div>
      )}
      {dangDung.length > 1 && (
        <div style={{ marginTop: '1rem' }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}><Clock className="ic" size="1em" /> Khung giờ tự đổi hộ</div>
          <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.5rem' }}>
            Giờ "Từ" tính, giờ "Đến" không tính: 06:00–12:00 rồi 12:00–19:00 thì 12:00 đúng là hộ của khung sau. Khung không qua nửa đêm. Ngoài mọi khung bán bằng hộ mặc định.
          </p>
          {lich.map((k, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
              <input className="form-input" type="time" style={{ width: 120 }} value={k.tu} disabled={!duocSua || i > 0} onChange={(e) => suaKhung(i, 'tu', e.target.value)} aria-label={`Từ (khung ${i + 1})`} />
              –
              <input className="form-input" type="time" style={{ width: 120 }} value={k.den} disabled={!duocSua} onChange={(e) => suaKhung(i, 'den', e.target.value)} aria-label={`Đến (khung ${i + 1})`} />
              →
              <select className="form-input" style={{ maxWidth: 240 }} value={k.ho} disabled={!duocSua} onChange={(e) => suaKhung(i, 'ho', e.target.value)} aria-label={`Hộ (khung ${i + 1})`}>
                {dangDung.map((h) => <option key={h.id} value={h.id}>{tenHo(h.id)}</option>)}
              </select>
              {duocSua && <button className="btn btn-outline" aria-label={`Bỏ khung ${i + 1}`} onClick={() => setLich((ds) => ds.filter((_, j) => j !== i))}><Trash2 size={14} /></button>}
            </div>
          ))}
          <label style={{ display: 'block', margin: '0.5rem 0' }}>Hộ mặc định (ngoài khung giờ){' '}
            <select className="form-input" style={{ maxWidth: 240 }} value={macDinh} disabled={!duocSua} onChange={(e) => setMacDinh(e.target.value)}>
              {dangDung.map((h) => <option key={h.id} value={h.id}>{tenHo(h.id)}</option>)}
            </select>
          </label>
          {duocSua && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-outline" onClick={themKhung}><Plus size={14} /> Thêm khung</button>
              <button className="btn btn-primary" onClick={luuLich}><Save size={16} /> Lưu khung giờ</button>
            </div>
          )}
        </div>
      )}
      <HoiPin mo={!!hoiPin} matKhau={!!hoiPin?.duyet} tieuDe={hoiPin?.tieuDe} ten={hoiPin?.ten} chay={(p) => hoiPin.viec(p)}
        loiKhac={(e) => { setLoi(lyDoLoi(e)); baoLoiTu(hoiPin.ten, e); }} dong={() => setHoiPin(null)} />
    </div>
  );
}
