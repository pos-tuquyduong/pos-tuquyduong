/**
 * KH-QUAY-1 — nút "Mã đăng nhập App" trong khung chi tiết khách (Customers.jsx).
 * Bấm → POST /api/pos/kh/cap-ma → mã 6 số + đồng hồ đếm ngược theo `het_han_giay` của máy chủ.
 * Mã chỉ sống trong state của thành phần này: đóng modal / đổi khách (key={sdt}) là mất, không ghi đâu khác.
 * OTP-QUAY-2 — máy chủ quyết, màn chỉ theo `code`: CAN_PIN (số đã có tài khoản) → ô PIN dùng chung HoiPin (chủ quán: PIN chủ quán; quản lý: PIN duyệt
 * 6 số); SO_DA_CO_TAI_KHOAN (người chưa được trao quyền "Cấp mã App") → dòng báo "nhờ người có quyền"; QUA_GIOI_HAN_CAP_MA → nút "Xin cấp thêm" →
 * hộp chọn ĐÍCH DANH người duyệt (HopGuiDuyet — danh sách máy chủ trả: chủ quán đứng đầu + người có quyền; chủ quán 25.12).
 */
import { useEffect, useRef, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { baoLoi } from './thongBaoKho.js';   // BAO-1a
import { dinhDangDemNguoc, giayConLai, loiMaApp } from '../utils/maApp';
import HoiPin from './HoiPin';
import { guiXin } from './xinDuyet';
import HopGuiDuyet from './HopGuiDuyet';

export default function MaDangNhapApp({ sdt, tuLay = false }) {   // tuLay: vào là lấy mã luôn (ô số mới đã kiểm SĐT)
  const { user } = useAuth();
  const laChu = user?.role === 'owner';
  const [ma, setMa] = useState(null);            // { ma, hetHanLuc }
  const [giay, setGiay] = useState(0);
  const [dangLay, setDangLay] = useState(false);
  const [hoiPin, setHoiPin] = useState(false);   // CAN_PIN: số đã có tài khoản
  const [bao, setBao] = useState(null);          // { kieu: 'chan' | 'tran', loi } — dòng báo dưới nút
  const [daXin, setDaXin] = useState(false);
  const [chonNguoi, setChonNguoi] = useState(false);   // hộp "Gửi ai duyệt" của Xin cấp thêm
  const dangBay = useRef(false);                 // khoá đồng bộ: hai cú bấm sát nhau không lọt qua trước khi render
  const conSong = useRef(true);

  useEffect(() => {
    conSong.current = true;
    return () => { conSong.current = false; };
  }, []);

  useEffect(() => {
    if (!ma) return undefined;
    const tick = () => setGiay(giayConLai(ma.hetHanLuc, Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [ma]);

  const nhanMa = (r) => {
    if (!conSong.current) return;
    const hetHanLuc = Date.now() + r.het_han_giay * 1000;
    setMa({ ma: r.ma, hetHanLuc });
    setGiay(giayConLai(hetHanLuc, Date.now()));   // cùng lượt render với mã mới — không chớp "Hết hạn" ở khung đầu
    setBao(null); setDaXin(false);
  };
  // Lỗi không phải PIN: chặn vai / đủ trần → dòng báo dưới nút; còn lại → thông báo nổi như cũ
  const nhanLoi = (err) => {
    if (!conSong.current) return;
    setMa(null);
    if (err?.code === 'CAN_PIN') { setHoiPin(true); return; }
    if (err?.code === 'SO_DA_CO_TAI_KHOAN') setBao({ kieu: 'chan', loi: loiMaApp(err) });
    else if (err?.code === 'QUA_GIOI_HAN_CAP_MA') setBao({ kieu: 'tran', loi: loiMaApp(err) });
    else baoLoi('Chưa lấy được mã đăng nhập App', loiMaApp(err));   // chặn / đủ trần đã có dòng báo cam — không hiện thêm thông báo nổi trùng câu
  };

  const layMa = async () => {
    if (dangBay.current) return;
    dangBay.current = true;
    setDangLay(true);
    try {
      nhanMa(await api.post('/kh/cap-ma', { sdt }));
    } catch (err) {
      nhanLoi(err);
    } finally {
      dangBay.current = false;
      if (conSong.current) setDangLay(false);
    }
  };
  // Có PIN — HoiPin tự báo PIN sai / khoá dưới ô; lỗi khác nó đóng ô rồi trả về nhanLoi
  const layMaCoPin = async (pin) => nhanMa(await api.post('/kh/cap-ma', laChu ? { sdt, pin } : { sdt, pin_duyet: pin }));

  // Lỗi gửi: HopGuiDuyet hiện dưới ô chọn, hộp vẫn mở
  const xinThem = async (nguoiDuyet) => { await guiXin('vuot_cap_ma', { sdt, nguoi_duyet: nguoiDuyet }); if (conSong.current) setDaXin(true); };

  useEffect(() => { if (tuLay) layMa(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- một lần khi mở; layMa có khoá dangBay

  const hetHan = ma && giay <= 0;

  return (
    <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px dashed #e2e8f0' }}>
      {ma && (
        <div style={{ textAlign: 'center', marginBottom: '8px', padding: '10px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px' }}>
          <div style={{
            fontSize: '2.2rem', fontWeight: 800, letterSpacing: '0.35em', paddingLeft: '0.35em',
            fontFamily: 'monospace', color: hetHan ? '#94a3b8' : '#0c4a6e', opacity: hetHan ? 0.4 : 1,
          }}>{ma.ma}</div>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '2px', color: hetHan ? '#b91c1c' : '#475569' }}>
            {hetHan ? 'Hết hạn' : `Còn ${dinhDangDemNguoc(giay)}`}
          </div>
          {!hetHan && <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>Đọc mã này cho khách nhập vào App.</div>}
        </div>
      )}
      <button type="button" className="btn btn-outline" onClick={layMa} disabled={dangLay}>
        {dangLay ? 'Đang lấy mã...' : hetHan ? '🔑 Lấy mã mới' : ma ? '🔑 Lấy mã khác' : '🔑 Mã đăng nhập App'}
      </button>
      {bao && (
        <div style={{ marginTop: '8px', padding: '8px 10px', borderRadius: '8px', fontSize: '0.85rem', background: '#fff7ed', border: '1px solid #fed7aa', color: '#9a3412' }}>
          <div>{bao.loi}</div>
          {bao.kieu === 'tran' && (daXin
            ? <div style={{ marginTop: '4px', color: '#475569' }}>Đã gửi yêu cầu. Khi người duyệt đồng ý, bấm lấy mã lại.</div>
            : <button type="button" className="btn btn-outline" style={{ marginTop: '6px' }} onClick={() => setChonNguoi(true)}>Xin cấp thêm</button>)}
        </div>
      )}
      {chonNguoi && <HopGuiDuyet loai="vuot_cap_ma" tieuDe={`Xin cấp thêm 1 mã đăng nhập App cho ${sdt}`} gui={xinThem} dong={() => setChonNguoi(false)} />}
      <HoiPin mo={hoiPin} matKhau={!laChu} ten="lấy mã" chay={layMaCoPin} loiKhac={nhanLoi} dong={() => setHoiPin(false)}
        tieuDe={laChu ? 'Số này đã có tài khoản App — gõ PIN chủ quán để cấp mã' : 'Số này đã có tài khoản App — gõ PIN duyệt của bạn để cấp mã'} />
    </div>
  );
}
