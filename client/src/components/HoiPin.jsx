/**
 * BAO-1b — ô nổi hỏi PIN chủ quán lúc bấm Lưu / Xoá (nút Lưu không mờ vì thiếu PIN). `chay(pin)` làm việc thật, ném lỗi nếu hỏng.
 * PIN sai / khoá → báo NGAY DƯỚI ô PIN + thông báo nổi, ô vẫn mở, dữ liệu đã gõ ở thẻ giữ nguyên. Lỗi khác → đóng ô, trả cho nơi gọi (loiKhac).
 * QUYEN-THEM-1 (thay CAN-DUYET-2): `matKhau` = quản lý TỰ xác nhận → hỏi PIN DUYỆT 6 số của chính người đó (tên prop giữ như nhãn cách làm 'mat_khau'
 * của máy chủ). Máy chủ trả CAN_DAT_PIN_DUYET (chưa đặt) → ô chuyển sang "đặt PIN duyệt lần đầu" (mật khẩu đăng nhập + PIN + gõ lại), đặt xong
 * tự làm tiếp việc đang dở bằng PIN vừa đặt. Sai / gõ quá nhiều lần / PIN không khớp → báo dưới ô.
 * `datNgay` (vòng sửa 1): mở thẳng bước đặt PIN — cho ô PIN nằm trên màn (Hoàn tiền, Cài trạm in) đã nhận CAN_DAT_PIN_DUYET; `chay(pin)` nhận PIN vừa đặt.
 */
import { useState, useEffect } from 'react';
import { baoLoi, lyDoLoi } from './thongBaoKho.js';
import { laLoiPin, laLoiPinDuyet } from './loiPin.js';
import { usersApi } from '../utils/api';
import LoiO from './LoiO';

const chiSo = (v) => v.replace(/\D/g, '');

export default function HoiPin({ mo, tieuDe, ten, chay, loiKhac, dong, matKhau = false, datNgay = false }) {
  const [pin, setPin] = useState('');
  const [dat, setDat] = useState(null);   // null = hỏi PIN · { mat_khau, pin_lai } = đặt PIN duyệt lần đầu (máy chủ trả CAN_DAT_PIN_DUYET)
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);
  useEffect(() => { if (mo) { setPin(''); setDat(datNgay ? { mat_khau: '', pin_lai: '' } : null);
    setLoi(datNgay ? 'Bạn chưa có PIN duyệt — đặt PIN 6 số rồi làm tiếp' : ''); } }, [mo, datNgay]);
  if (!mo) return null;
  const baoDuoiO = (e) => { setLoi(lyDoLoi(e)); baoLoi(`Chưa ${ten || 'lưu'} được`, lyDoLoi(e)); };
  const lam = async () => {
    try { await chay(pin); setPin(''); dong(); } catch (e) {
      if (matKhau && e?.code === 'CAN_DAT_PIN_DUYET') { setDat({ mat_khau: '', pin_lai: '' }); setPin(''); setLoi('Bạn chưa có PIN duyệt — đặt PIN 6 số rồi làm tiếp'); return; }
      if (matKhau ? laLoiPinDuyet(e) : laLoiPin(e)) baoDuoiO(e); else { dong(); loiKhac(e); }
    }
  };
  const xacNhan = async (ev) => {
    ev.preventDefault();
    if (!pin) { setLoi(matKhau ? 'Gõ PIN duyệt 6 số của bạn rồi bấm Xác nhận' : 'Gõ PIN chủ quán (4–6 số) rồi bấm Xác nhận'); return; }
    setDang(true); setLoi('');
    try {
      if (dat) {
        try { await usersApi.datPinDuyet({ mat_khau: dat.mat_khau, pin, pin_lai: dat.pin_lai }); } catch (e) {
          if (e?.code === 'PIN_DUYET_DA_CO') { setDat(null); setPin(''); setLoi('PIN duyệt đã được đặt (máy / tab khác) — gõ PIN đó rồi bấm Xác nhận'); return; }   // về hỏi PIN
          if (laLoiPinDuyet(e)) { baoDuoiO(e); return; }
          dong(); loiKhac(e); return;
        }
        setDat(null);
      }
      await lam();
    } finally { setDang(false); }
  };
  const oPin = (giaTri, doi, nhan) => (
    <input className="input" type="password" inputMode="numeric" maxLength={6} style={{ width: '100%', marginTop: 6 }} placeholder={nhan} aria-label={nhan}
      value={giaTri} onChange={(e) => doi(chiSo(e.target.value))} />
  );
  return (
    <div className="hoi-pin-nen" role="dialog" aria-modal="true" aria-label={matKhau ? 'Hỏi PIN duyệt' : 'Hỏi PIN chủ quán'}>
      <form className="hoi-pin" onSubmit={xacNhan}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>{dat ? 'Đặt PIN duyệt của bạn (6 số)' : tieuDe}</div>
        {dat && (
          <input className="input" type="password" autoComplete="current-password" autoFocus style={{ width: '100%' }} placeholder="Mật khẩu đăng nhập"
            aria-label="Mật khẩu đăng nhập" value={dat.mat_khau} onChange={(e) => setDat((d) => ({ ...d, mat_khau: e.target.value }))} />
        )}
        {matKhau ? oPin(pin, setPin, dat ? 'PIN duyệt mới (6 số)' : 'PIN duyệt (6 số)') : (
          <input className="input" type="password" inputMode="numeric" maxLength={6} autoFocus style={{ width: '100%' }} placeholder="PIN chủ quán" aria-label="PIN chủ quán"
            value={pin} onChange={(e) => setPin(chiSo(e.target.value))} />
        )}
        {dat && oPin(dat.pin_lai, (v) => setDat((d) => ({ ...d, pin_lai: v })), 'Gõ lại PIN duyệt')}
        <LoiO loi={loi} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
          <button type="button" className="btn btn-outline" disabled={dang} onClick={dong}>Huỷ</button>
          <button type="submit" className="btn btn-primary" disabled={dang}>{dang ? 'Đang lưu…' : dat ? 'Đặt PIN và làm tiếp' : 'Xác nhận'}</button>
        </div>
      </form>
    </div>
  );
}
