// GIAO-DIEN-2 (B4) — màn riêng "PIN chủ quán", tách từ thẻ Hạng thành viên (HANG-1). Cùng lời gọi hangApi.datPin, cùng luật cũ:
// chỉ tài khoản chủ quán, gõ lại mật khẩu đăng nhập; đã có PIN thì gõ cả PIN cũ (chủ quán 05.11 — quên PIN: nhờ chat xoá, không có nút).
// PIN dùng khi lưu / xoá hạng và cấp / thu hồi hạng (chủ quán 04.11 — máy chủ kiểm, sai 5 lần khoá). Máy chủ không đổi.
// DOC-BAO-CAO-1: ô "Cài đặt riêng" (chỉ chủ quán) — hỏi PIN chủ quán MỖI lần vào, rồi mở CaiDatRieng (dữ liệu thẻ chỉ giữ trong bộ nhớ màn này).
import { useState, useEffect } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { hangApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import CaiDatRieng, { vaoCaiDatRieng } from './CaiDatRieng';

export default function PinChuQuan() {
  const { user } = useAuth();
  const [coPin, setCoPin] = useState(null);
  const [loiPin, setLoiPin] = useState('');
  const [dangPin, setDangPin] = useState(false);
  const [pin, setPin] = useState({ mat_khau: '', pin_cu: '', pin: '', pin_lai: '' });
  const [hoiRieng, setHoiRieng] = useState(false);
  const [rieng, setRieng] = useState(null);   // dữ liệu thẻ Cài đặt riêng sau PIN đúng — đóng màn là xoá

  useEffect(() => {
    hangApi.coPin().then((r) => setCoPin(r.data?.co_pin === true)).catch((e) => baoLoiTu('đọc trạng thái PIN chủ quán', e));
  }, []);

  const datPin = async () => {
    setLoiPin(''); setDangPin(true);
    try {
      await hangApi.datPin(pin.mat_khau, pin.pin, pin.pin_lai, pin.pin_cu);
      setPin({ mat_khau: '', pin_cu: '', pin: '', pin_lai: '' });
      baoXong(coPin ? 'Đã đổi PIN chủ quán' : 'Đã đặt PIN chủ quán');
      setCoPin(true);
    } catch (e) { setLoiPin(lyDoLoi(e)); baoLoiTu(coPin ? 'đổi PIN chủ quán' : 'đặt PIN chủ quán', e); } finally { setDangPin(false); }
  };

  const dong = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 6 };
  const soThoi = (khoa) => (e) => setPin((p) => ({ ...p, [khoa]: e.target.value.replace(/\D/g, '') }));
  return (
    <>
      <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Lock className="ic" size="1em" /> PIN chủ quán</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.5rem' }}>
        Dùng khi cấp / thu hồi hạng ở trang Khách hàng và khi lưu / xoá hạng ở Hạng thành viên. {coPin ? 'Đã đặt.' : 'Chưa đặt — chưa cấp hạng, chưa lưu / xoá hạng được.'}
      </p>
      {user?.role === 'owner' && (
        <div style={dong}>
          <input className="input" type="password" style={{ width: 170 }} placeholder="Mật khẩu đăng nhập" value={pin.mat_khau} aria-label="Mật khẩu đăng nhập"
            onChange={(e) => setPin((p) => ({ ...p, mat_khau: e.target.value }))} />
          {coPin && <input className="input" type="password" inputMode="numeric" maxLength={6} style={{ width: 130 }} placeholder="PIN cũ" value={pin.pin_cu}
            aria-label="PIN cũ" onChange={soThoi('pin_cu')} />}
          <input className="input" type="password" inputMode="numeric" maxLength={6} style={{ width: 130 }} placeholder="PIN mới (4–6 số)" value={pin.pin}
            aria-label="PIN mới" onChange={soThoi('pin')} />
          <input className="input" type="password" inputMode="numeric" maxLength={6} style={{ width: 130 }} placeholder="Nhập lại PIN" value={pin.pin_lai}
            aria-label="Nhập lại PIN" onChange={soThoi('pin_lai')} />
          <button className="btn btn-primary" onClick={datPin} disabled={dangPin}>{dangPin ? 'Đang lưu…' : coPin ? 'Đổi PIN' : 'Đặt PIN'}</button>
        </div>
      )}
      <LoiO loi={loiPin} />
      {user?.role === 'owner' && coPin && !rieng && (
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--kem)', borderRadius: 8 }}>
          <div style={{ fontWeight: 600 }}><ShieldCheck className="ic" size="1em" /> Cài đặt riêng</div>
          <div style={{ color: 'var(--phu)', fontSize: 13, margin: '4px 0 8px' }}>Hộ kinh doanh (đổi hộ, khung giờ tự đổi), kết nối app Linh Mai. Mỗi lần vào đều hỏi PIN chủ quán.</div>
          <button className="btn btn-outline" onClick={() => setHoiRieng(true)}>Vào Cài đặt riêng</button>
        </div>
      )}
      {user?.role === 'owner' && rieng && <CaiDatRieng the={rieng} doiThe={setRieng} dong={() => setRieng(null)} />}
      <HoiPin mo={hoiRieng} tieuDe="Vào Cài đặt riêng — gõ PIN chủ quán" ten="vào Cài đặt riêng" chay={async (p) => setRieng(await vaoCaiDatRieng(p))}
        loiKhac={(e) => baoLoiTu('vào Cài đặt riêng', e)} dong={() => setHoiRieng(false)} />
    </>
  );
}
