/**
 * BAN-THAT-1 — dải đầu màn lúc test (Layout, khu dải). Dải vàng = đang test trên bản sao; ở phần đơn thật thì không dải nào.
 * Hỏi chế độ theo nhịp: bật / tắt ở máy khác thì trang này tự chuyển theo (khoQuay.js). Hỏi hỏng → giữ dải cũ, không làm hỏng màn bán.
 */
import { useState, useEffect } from 'react';
import { FlaskConical } from 'lucide-react';
import { banThatApi } from '../utils/banThatApi';
import { khoNay, doiKho, khoPhaiO } from '../utils/khoQuay';
import { diHoacHoi } from '../utils/chuaLuu';
import { baoLoi, baoLoiTu, baoXong } from './thongBaoKho.js';
import { cauHen } from '../pages/BanThat/tinh';

const NHIP_MS = 15000;
const NHIP_DUNG_MS = 1500;   // đang dựng bản sao: hỏi dày, xong là tải lại trang

export default function DaiTest({ chuQuan }) {
  const [cd, setCd] = useState(null);
  const [hoi, setHoi] = useState(false);
  const [dang, setDang] = useState(false);
  useEffect(() => {
    let tat = false, h, choDung = false;
    const xem = async () => {
      let r = null;
      try { r = await banThatApi.cheDo(); } catch { /* mất mạng: đã có DaiMang báo; giữ dải cũ, nhịp sau hỏi lại */ }
      if (tat) return;
      if (r) {
        if (doiKho(khoPhaiO(khoNay(), r.phien))) { h = setTimeout(xem, NHIP_MS); return; }   // đang tải lại; người dùng giữ trang lại thì nhịp sau thử tiếp
        const dung = !!r.phien && r.trang_thai !== 'san_sang';
        if (choDung && !dung && khoNay() !== 'that') { window.location.reload(); return; }
        choDung = dung;
        setCd(r);
      }
      h = setTimeout(xem, choDung ? NHIP_DUNG_MS : NHIP_MS);
    };
    xem();
    return () => { tat = true; clearTimeout(h); };
  }, []);
  if (!cd?.phien) return null;
  const tatTest = async () => {
    setDang(true);
    try { await banThatApi.tat(); doiKho('0'); } catch (e) { baoLoiTu('tắt test', e); } finally { setDang(false); }
  };
  if (khoNay() === 'that') return null;   // chủ quán 30.12: không có thông báo test = đơn thật, không cần dải nào. Lối quay lại: NutVeTest trong menu
  if (cd.trang_thai !== 'san_sang') return <div className="dai-test" role="status"><span>Đang chuẩn bị bản test, chờ vài giây…</span></div>;
  return (
    <>
      <div className="dai-test" role="status">
        <span>ĐANG TEST{cauHen(cd.hen_tat)}</span>
        {chuQuan && <button type="button" onClick={() => setHoi(true)}>Kết thúc</button>}
      </div>
      <div className="dai-test dai-test-phu">
        <span>{cd.don_app_cho > 0 ? `${cd.don_app_cho} đơn App thật đang chờ` : 'Có khách thật thì bấm'}</span>
        <button type="button" onClick={() => doiKho('that')}>Mở đơn thật</button>
      </div>
      {hoi && (
        <div className="hoi-pin-nen" role="dialog" aria-modal="true" aria-label="Kết thúc test">
          <div className="hoi-pin">
            <b>Kết thúc test?</b>
            <p style={{ fontSize: 14, margin: '8px 0 0' }}>Mọi thứ đã bấm lúc test biến mất, số thật còn y như trước lúc bật. Đơn thật từ App giữ nguyên.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
              <button type="button" className="btn btn-outline" disabled={dang} onClick={() => setHoi(false)}>Chưa</button>
              <button type="button" className="btn btn-primary" disabled={dang} onClick={tatTest}>{dang ? 'Đang tắt…' : 'Kết thúc test'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** Lối quay lại bản test khi trang đang ở phần đơn thật — nằm trong menu (thanh trái / ngăn "Thêm") và trang Trạng thái quán. Lúc khác không vẽ gì. */
export function NutVeTest({ xong, lop = 'nav-item' }) {
  if (khoNay() !== 'that') return null;
  const ve = async () => {
    try {
      const r = await banThatApi.cheDo();
      if (!r.phien) { doiKho('0'); baoXong('Test đã tắt, quầy đang bán thật'); return; }   // tự tắt đúng lúc này: vẫn là kho thật, giữ giỏ
      if (r.qr_cho > 0) baoLoi('Chưa quay lại test được', 'Đang chờ khách quét mã QR. Thu xong hoặc huỷ bill đó đã');   // ở bản test thì không thấy tiền về
      else doiKho(r.phien);
    } catch (e) { baoLoiTu('quay lại test', e); }
  };
  return <button type="button" className={lop} onClick={() => { xong?.(); diHoacHoi(ve); }}><FlaskConical size={20} /><span>Quay lại test</span></button>;
}
