// ND-API-1 (Q-D) — thẻ Cài đặt "📱 App khách hàng", CHỈ chủ quán: khoá sao lưu CHỈ ĐỌC cho tác vụ đêm của App KH (chỉ gọi được tải tệp Xuất
// nội dung App, không sửa / không xem gì khác). Tạo / thu hồi hỏi PIN chủ quán; khoá hiện ĐÚNG MỘT lần sau khi tạo (máy chủ chỉ giữ băm).
// Ai được sửa nội dung App: tick ở thẻ Phân quyền, nhóm "App khách hàng — nội dung".
// HO-SO-2: công tắc "Hiện thông tin xuất hoá đơn" (mặc định tắt; máy chủ chỉ cho chủ quán đổi).
import { useEffect, useState } from 'react';
import { Plus, Copy, Ban, Smartphone } from 'lucide-react';
import { api, ndKhoaApi } from '../../utils/api';
import { hienNgayGio } from '../../utils/ngayVN';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import ThongBaoKhach from './ThongBaoKhach';   // THONG-BAO-1: công tắc + câu tin "Đơn đã sẵn sàng"

export default function AppKhachHang() {
  const [ds, setDs] = useState([]);
  const [ten, setTen] = useState('Sao lưu đêm GitHub');
  const [khoaMoi, setKhoaMoi] = useState('');   // khoá vừa tạo — chỉ giữ trong màn này, rời thẻ là mất
  const [taiLoi, setTaiLoi] = useState('');
  const [hoiPin, setHoiPin] = useState(null);   // null = đóng; { tieuDe, ten, viec(pin) }
  const [hoaDon, setHoaDon] = useState(null);   // HO-SO-2: true / false — null = chưa tải

  const tai = async () => {
    try { setDs((await ndKhoaApi.ds()).data || []); setTaiLoi(''); } catch (e) { setTaiLoi(lyDoLoi(e)); baoLoiTu('tải danh sách khoá sao lưu', e); }
  };
  useEffect(() => {
    tai();
    api.get('/settings/hoa_don_hien').then((r) => setHoaDon(r.data?.value === '1')).catch((e) => (e.status === 404 ? setHoaDon(false)   // chưa có dòng cài đặt = tắt (như hoaDonBat máy chủ)
      : baoLoiTu('tải công tắc xuất hoá đơn', e)));   // lỗi mạng / máy → ẩn công tắc, không vẽ "tắt" sai
  }, []);
  const doiHoaDon = async (bat) => {
    try { await api.put('/settings', { settings: { hoa_don_hien: bat ? '1' : '0' } }); setHoaDon(bat); baoXong(bat ? 'Đã bật thông tin xuất hoá đơn' : 'Đã tắt thông tin xuất hoá đơn'); }
    catch (e) { baoLoiTu('đổi công tắc xuất hoá đơn', e); }
  };

  const tao = () => setHoiPin({ tieuDe: 'Tạo khoá sao lưu — gõ PIN chủ quán', ten: 'tạo khoá sao lưu',
    viec: async (pin) => { const r = await ndKhoaApi.tao(ten.trim(), pin); setKhoaMoi(r.khoa); baoXong(`Đã tạo khoá "${ten.trim()}" — chép ngay, khoá chỉ hiện một lần`); await tai(); } });
  const thuHoi = (k) => setHoiPin({ tieuDe: `Thu hồi khoá "${k.ten}" — gõ PIN chủ quán`, ten: 'thu hồi khoá sao lưu',
    viec: async (pin) => { await ndKhoaApi.thuHoi(k.id, pin); baoXong(`Đã thu hồi khoá "${k.ten}" — tác vụ dùng khoá này hết tải được`); await tai(); } });
  const chep = async () => {
    try { await navigator.clipboard.writeText(khoaMoi); baoXong('Đã chép khoá'); } catch (e) { baoLoiTu('chép khoá (hãy bôi đen rồi chép tay)', e); }
  };

  return (
    <div>
      {hoaDon !== null && (
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: '1rem' }}>
          <input type="checkbox" checked={hoaDon} onChange={(e) => doiHoaDon(e.target.checked)} />
          <span><b>Hiện thông tin xuất hoá đơn</b> (tên đơn vị, mã số thuế, địa chỉ, email nhận) ở hồ sơ khách — quầy và App. Tắt: không ai thấy, App không gửi được.</span>
        </label>
      )}
      <div className="card-title" style={{ marginBottom: '0.5rem' }}><Smartphone className="ic" size="1em" /> App khách hàng — khoá sao lưu nội dung</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.75rem' }}>
        Khoá này cho tác vụ tự động của App mỗi đêm tải một bản sao nội dung App (chữ, ảnh, phiên bản) cất sang chỗ thứ hai. Khoá CHỈ tải được bản sao —
        không sửa, không xem gì khác. Ai được sửa nội dung App: thẻ Phân quyền, nhóm "App khách hàng — nội dung".
      </p>
      <LoiO loi={taiLoi && `Chưa tải được danh sách khoá: ${taiLoi}`} />
      {khoaMoi && (
        <div style={{ padding: '0.75rem', background: 'var(--vang-nhat)', border: '1px solid var(--vang)', borderRadius: 8, marginBottom: '0.75rem' }}>
          <b>Khoá mới — chép ngay, rời thẻ này là không xem lại được:</b>
          <div style={{ fontFamily: 'monospace', wordBreak: 'break-all', margin: '0.5rem 0' }}>{khoaMoi}</div>
          <button className="btn btn-primary" onClick={chep}><Copy size={14} /> Chép khoá</button>
        </div>
      )}
      {ds.length === 0 && <div style={{ color: 'var(--phu)', padding: '0.5rem 0' }}>Chưa có khoá sao lưu nào.</div>}
      {ds.map((k) => (
        <div key={k.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.6rem 0', borderTop: '1px solid var(--vien)', opacity: k.thu_hoi_luc ? 0.5 : 1 }}>
          <div style={{ flex: 1 }}>
            <b>{k.ten}</b>{k.thu_hoi_luc && ` · đã thu hồi ${hienNgayGio(k.thu_hoi_luc)}`}
            <div style={{ fontSize: 13, color: 'var(--phu)' }}>Tạo {hienNgayGio(k.tao_luc)}{k.tao_boi ? ` bởi ${k.tao_boi}` : ''}</div>
          </div>
          {!k.thu_hoi_luc && <button className="btn btn-outline" onClick={() => thuHoi(k)}><Ban size={14} /> Thu hồi</button>}
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8, marginTop: '0.75rem', maxWidth: 420 }}>
        <input className="form-input" value={ten} maxLength={60} onChange={(e) => setTen(e.target.value)} placeholder="Tên khoá" aria-label="Tên khoá" />
        <button className="btn btn-primary" disabled={!ten.trim()} onClick={tao}><Plus size={16} /> Tạo khoá</button>
      </div>
      <HoiPin mo={!!hoiPin} tieuDe={hoiPin?.tieuDe} chay={(p) => hoiPin.viec(p)} ten={hoiPin?.ten} loiKhac={(e) => baoLoiTu(hoiPin.ten, e)} dong={() => setHoiPin(null)} />
      <ThongBaoKhach />
    </div>
  );
}
