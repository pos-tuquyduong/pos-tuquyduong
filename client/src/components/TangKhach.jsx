/**
 * TANG-TAY-1 — "Tặng" ở hồ sơ khách: tặng điểm hoặc MỘT voucher (từ mẫu đang bật), kèm lý do nội bộ (khách chỉ thấy "Quán tặng").
 * Cách làm do máy chủ trả (useCachLam — CÙNG vị từ với cổng): 'pin' chủ quán làm thẳng bằng PIN · 'mat_khau' quản lý có ô "Tặng điểm / voucher tay"
 * làm thẳng bằng mật khẩu đăng nhập · 'xin' gửi chủ quán duyệt. Trần điểm, khách có tài khoản, mẫu còn bật: máy chủ kiểm — màn chỉ hiển thị lỗi.
 * LOI-NHO-1 E: màn đọc trần đang cài (khoá Cài đặt — cửa GET /settings/:key có sẵn) để báo vượt trần NGAY dưới ô + khoá nút, trước PIN / gửi duyệt.
 * Đọc hỏng / giá trị lạ → màn không khoá; máy chủ VẪN chặn VUOT_TRAN (viec/tangTay.js).
 */
import { useState, useEffect } from 'react';
import { api, viecApi, cauDaGhi } from '../utils/api';
import { baoXong, baoLoiTu } from './thongBaoKho.js';
import HoiPin from './HoiPin';
import LoiO from './LoiO';   // LOI-NHO-1 E: chữ đỏ dưới ô (BAO-1b)
import { useCachLam, guiXin } from './xinDuyet';

const NHAP_TRONG = { kieu: 'diem', so_diem: '', mau_id: '', ly_do: '' };
const KHOA_TRAN = 'tang_tay_diem_toi_da';   // = KHOA_TRAN_TANG máy chủ (server/viec/tinh.js)

export default function TangKhach({ khach, onDoi }) {
  const cach = useCachLam('tang_tay');   // 'pin' | 'mat_khau' | 'xin' | null (chưa đọc được)
  const [nhap, setNhap] = useState(NHAP_TRONG);
  const [mau, setMau] = useState([]);
  const [dang, setDang] = useState(false);
  const [hoiPin, setHoiPin] = useState(false);
  const [daGhi, setDaGhi] = useState('');   // CHONG-TRUNG-1 Câu 4: câu VÀNG khi máy chủ trả trùng
  const [tran, setTran] = useState(null);   // trần điểm mỗi lần đang cài; null = chưa đọc được (không khoá ở màn)

  useEffect(() => {
    let song = true;
    api.get('/rewards/mau').then((r) => { if (song) setMau((r.data || []).filter((m) => Number(m.bat) === 1)); }, (e) => baoLoiTu('tải mẫu voucher', e));
    api.get(`/settings/${KHOA_TRAN}`).then((r) => { const v = Number(r?.data?.value); if (song && Number.isInteger(v) && v > 0) setTran(v); },
      () => {});   // đọc hỏng: không báo — máy chủ vẫn chặn vượt trần lúc làm / gửi duyệt
    return () => { song = false; };
  }, []);

  const ten = khach.name || khach.phone;
  const doi = (k, v) => { setNhap({ ...nhap, [k]: v }); setDaGhi(''); };
  const du = () => ({ phone: khach.phone, kieu: nhap.kieu, ly_do: nhap.ly_do,
    ...(nhap.kieu === 'diem' ? { so_diem: Number(nhap.so_diem) } : { mau_id: Number(nhap.mau_id) }) });
  const vuotTran = nhap.kieu === 'diem' && tran != null && Number(nhap.so_diem) > tran;   // MỘT vị từ cho chữ đỏ, nút và gửi
  const moTaQua = () => (nhap.kieu === 'diem' ? `${Number(nhap.so_diem)} điểm` : `voucher ${mau.find((m) => String(m.id) === nhap.mau_id)?.ten || ''}`);

  const lam = async (xacNhan) => {   // HoiPin: PIN / mật khẩu sai báo dưới ô; lỗi khác → loiKhac
    const r = await viecApi.lamThang('tang_tay', { ...du(), ...(cach === 'pin' ? { pin: xacNhan } : { mat_khau: xacNhan }) });
    if (r.trung) { setDaGhi(await cauDaGhi(null, 'Nếu cần tặng THÊM, bấm Tặng lần nữa.')); onDoi?.(); return; }
    baoXong(`Đã tặng ${moTaQua()} cho ${ten}.`);
    setNhap(NHAP_TRONG);
    onDoi?.();
  };
  const xin = async () => {
    setDang(true);
    try { await guiXin('tang_tay', du()); setNhap(NHAP_TRONG); } catch (e) { baoLoiTu('gửi chủ quán duyệt', e); } finally { setDang(false); }
  };
  const gui = (e) => {
    e.preventDefault();
    if (vuotTran) return;
    setDaGhi('');
    if (cach === 'xin') xin(); else setHoiPin(true);
  };

  const nutKieu = (k, chu) => (
    <button type="button" className={`btn ${nhap.kieu === k ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1 }} onClick={() => doi('kieu', k)}>{chu}</button>
  );

  return (<>   {/* HoiPin là một <form> riêng — đặt NGOÀI form tặng (form lồng form không hợp lệ) */}
    <form onSubmit={gui} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 8, marginBottom: '0.75rem' }}>
      {daGhi && <div role="status" style={{ border: '1px solid var(--vang)', background: 'var(--vang-nhat)', color: 'var(--vang-dam)', borderRadius: 6, padding: '8px 10px', margin: '0 0 8px' }}>{daGhi}</div>}
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>{nutKieu('diem', 'Điểm')}{nutKieu('voucher', 'Voucher')}</div>
      {nhap.kieu === 'diem' ? (
        <div className="form-group">
          <label className="form-label">Số điểm tặng *</label>
          <input type="number" className="input" min="1" step="1" required value={nhap.so_diem} onChange={(e) => doi('so_diem', e.target.value)} placeholder="VD: 20" />
          <LoiO loi={vuotTran && `Mỗi lần tặng tối đa ${tran} điểm (Cài đặt › Điểm thưởng)`} />
        </div>
      ) : (
        <div className="form-group">
          <label className="form-label">Mẫu voucher * (mỗi lần một voucher)</label>
          <select className="input" required value={nhap.mau_id} onChange={(e) => doi('mau_id', e.target.value)}>
            <option value="">— Chọn mẫu đang bật —</option>
            {mau.map((m) => <option key={m.id} value={String(m.id)}>{m.ten}{m.mo_ta ? ` — ${m.mo_ta}` : ''}</option>)}
          </select>
          {mau.length === 0 && <div className="text-sm text-gray mt-1">Chưa có mẫu voucher nào đang bật (Cài đặt › Mẫu voucher).</div>}
        </div>
      )}
      <div className="form-group">
        <label className="form-label">Lý do tặng * (chỉ quán thấy)</label>
        <input className="input" required minLength={3} maxLength={100} value={nhap.ly_do} onChange={(e) => doi('ly_do', e.target.value)} placeholder="VD: Bù ly làm sai hôm qua" />
        <div className="text-sm text-gray mt-1">Khách thấy: Quán tặng</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" className="btn btn-success" disabled={dang || !cach || vuotTran}>
          {dang ? 'Đang gửi...' : !cach ? 'Đang tải...' : cach === 'xin' ? 'Gửi chủ quán duyệt' : 'Tặng'}
        </button>
      </div>
    </form>
    <HoiPin mo={hoiPin} matKhau={cach === 'mat_khau'} ten="tặng"
        tieuDe={cach === 'mat_khau' ? `Tặng ${moTaQua()} — gõ mật khẩu đăng nhập của bạn` : `Tặng ${moTaQua()} — gõ PIN chủ quán`}
        chay={lam} loiKhac={(e) => baoLoiTu('tặng', e)} dong={() => setHoiPin(false)} />
  </>);
}
