/**
 * HO-SO-2 — khối "Hồ sơ" trong chi tiết khách (Customers.jsx): email, giới tính, thông tin xuất hoá đơn.
 * Xem: mọi nhân viên. Sửa: người có quyền sửa khách (manage_users — máy chủ kiểm quyền thật). Thông tin xuất hoá đơn CHỈ hiện khi chủ quán bật
 * công tắc ở Cài đặt › App khách hàng (máy chủ tắt thì không trả, không nhận). Khách tự sửa cùng các ô này trên App — một nguồn.
 * GIOI-THIEU-1: dòng 🤝 mã giới thiệu · được giới thiệu bởi · đã giới thiệu — chỉ xem, quầy không nhập người giới thiệu.
 */
import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from './thongBaoKho.js';
import LoiO from './LoiO';

const GIOI_TINH = [['', '— chưa rõ —'], ['nu', 'Nữ'], ['nam', 'Nam'], ['khac', 'Khác'], ['khong_noi', 'Không muốn nói']];
const O_HOA_DON = [['ten_don_vi', 'Tên đơn vị'], ['ma_so_thue', 'Mã số thuế'], ['dia_chi', 'Địa chỉ xuất hoá đơn'], ['email_nhan', 'Email nhận hoá đơn']];
const HD_TRONG = { ten_don_vi: '', ma_so_thue: '', dia_chi: '', email_nhan: '' };

export default function HoSoKhach({ sdt, coQuyenSua }) {
  const [hs, setHs] = useState(null);   // { email, gioi_tinh, hoa_don_hien, hoa_don? } — null = đang tải / lỗi
  const [form, setForm] = useState({ email: '', gioi_tinh: '', hd: HD_TRONG });
  const [goc, setGoc] = useState(null);   // form lúc tải — chỉ gửi ô đã đổi, không đè bản khách vừa sửa trên App
  const [loi, setLoi] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  const nap = (d) => {
    const f = { email: d.email || '', gioi_tinh: d.gioi_tinh || '', hd: { ...HD_TRONG, ...Object.fromEntries(Object.entries(d.hoa_don || {}).map(([k, v]) => [k, v || ''])) } };
    setHs(d); setForm(f); setGoc(f);
  };
  useEffect(() => {
    setHs(null); setLoi('');
    api.get(`/v2/customers/${encodeURIComponent(sdt)}/ho-so`).then(nap).catch((e) => setLoi(`Chưa tải được hồ sơ: ${lyDoLoi(e)}`));
  }, [sdt]);

  const luu = async () => {
    const than = {};
    if (form.email !== goc.email) than.email = form.email;
    if (form.gioi_tinh !== goc.gioi_tinh) than.gioi_tinh = form.gioi_tinh || null;
    if (hs.hoa_don_hien && O_HOA_DON.some(([k]) => form.hd[k] !== goc.hd[k])) than.hoa_don = Object.values(form.hd).some((v) => v.trim()) ? form.hd : null;
    if (!Object.keys(than).length) { baoXong('Chưa có gì thay đổi'); return; }
    setDangLuu(true); setLoi('');
    try {
      nap(await api.put(`/v2/customers/${encodeURIComponent(sdt)}/ho-so`, than));
      baoXong('Đã lưu hồ sơ khách');
    } catch (e) {
      setLoi(lyDoLoi(e)); baoLoiTu('lưu hồ sơ khách', e);
    } finally { setDangLuu(false); }
  };

  if (!hs) return <LoiO loi={loi} />;
  const o = { marginBottom: '0.5rem' };
  const gt = hs.gioi_thieu;   // GIOI-THIEU-1 — chỉ xem; công tắc tắt → ma null (không hiện mã), vẫn hiện số liệu nếu có
  const anSdt = (p) => (p && p.length > 7 ? `${p.slice(0, 4)}…${p.slice(-3)}` : p || '');
  const dongGioiThieu = gt && (gt.ma || gt.duoc_moi_boi || gt.da_moi > 0) && (
    <div style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
      🤝 {gt.ma && <>Mã giới thiệu: <b style={{ letterSpacing: 1 }}>{gt.ma}</b> · </>}
      Được giới thiệu bởi: <b>{gt.duoc_moi_boi ? `${gt.duoc_moi_boi.ten || 'Khách'} (${anSdt(gt.duoc_moi_boi.sdt)})` : '—'}</b>
      {' · '}Đã giới thiệu: <b>{gt.da_moi || 0} người</b>
    </div>
  );
  const ten = GIOI_TINH.find(([m]) => m === (hs.gioi_tinh || ''))?.[1] ?? hs.gioi_tinh;   // giá trị lạ (khôi phục sao lưu) → hiện nguyên, không sập
  return (
    <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 8, marginBottom: '0.75rem' }}>
      {dongGioiThieu}
      {!coQuyenSua ? (
        <div style={{ fontSize: '0.9rem' }}>
          <div>✉️ Email: <b>{hs.email || '—'}</b> · Giới tính: <b>{ten}</b></div>
          {hs.hoa_don_hien && <div style={{ marginTop: 4 }}>🧾 Xuất hoá đơn: {hs.hoa_don ? `${hs.hoa_don.ten_don_vi} · MST ${hs.hoa_don.ma_so_thue} · ${hs.hoa_don.dia_chi}` : '—'}</div>}
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', ...o }}>
            <input className="input" style={{ flex: '2 1 200px' }} type="email" maxLength={120} placeholder="Email" aria-label="Email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <select className="input" style={{ flex: '1 1 140px' }} aria-label="Giới tính" value={form.gioi_tinh} onChange={(e) => setForm({ ...form, gioi_tinh: e.target.value })}>
              {GIOI_TINH.map(([m, t]) => <option key={m} value={m}>{t}</option>)}
            </select>
          </div>
          {hs.hoa_don_hien && (
            <div style={o}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>🧾 Thông tin xuất hoá đơn (để trống cả 4 ô = xoá)</div>
              {O_HOA_DON.map(([k, t]) => (
                <input key={k} className="input" style={{ marginBottom: 4 }} placeholder={t} aria-label={t} value={form.hd[k]}
                  onChange={(e) => setForm({ ...form, hd: { ...form.hd, [k]: e.target.value } })} />
              ))}
            </div>
          )}
          <LoiO loi={loi} />
          <button type="button" className="btn btn-primary" onClick={luu} disabled={dangLuu}>{dangLuu ? 'Đang lưu…' : 'Lưu hồ sơ'}</button>
        </>
      )}
    </div>
  );
}
