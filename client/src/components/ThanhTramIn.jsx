// P17 — thanh trạm in ở MỌI màn quầy (gắn trong Layout): ĐỎ khi có lệnh in lỗi tới khi in lại xong, hoặc máy in không sẵn sàng mà còn lệnh
// chờ (+ tiếng "Máy in báo lỗi" ở máy bật "Máy ở quán"); VÀNG khi trạm in tắt / đang tạm dừng đơn App / khoá đã thu hồi mà còn lệnh chưa in.
// Chưa bật trạm và không còn lệnh nào → không hiện gì (quầy in qua trình duyệt như cũ).
// Hỏi GET /api/pos/in/tom-tat theo nhịp (khuôn DonAppNoi.jsx — Render ngủ khi không ai mở, không websocket). Chữ + màu: utils/tramIn.js.
import { useEffect, useRef, useState } from 'react';
import { Printer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { inTramApi } from '../utils/api';
import { thanhTram, canKeu, soBao } from '../utils/tramIn';
import { keuViec, mayOQuan } from './DonAppNoi';

const NHIP_MS = 10000;

export default function ThanhTramIn() {
  const navigate = useNavigate();
  const [tt, setTt] = useState(null);
  const loiTruoc = useRef(null);
  useEffect(() => {
    let tat = false;
    const hoi = async () => {
      try {
        const r = await inTramApi.tomTat();
        if (tat) return;
        setTt(r);
        const soLoi = soBao(r);
        if (canKeu(loiTruoc.current, soLoi) && mayOQuan()) keuViec('in_loi');
        loiTruoc.current = soLoi;
      } catch { /* im lặng: thanh báo hỏng không được làm hỏng màn hình */ }
    };
    hoi();
    const h = setInterval(hoi, NHIP_MS);
    return () => { tat = true; clearInterval(h); };
  }, []);
  const t = thanhTram(tt);
  if (!t) return null;
  return (
    <div role="status" style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 12px', fontWeight: 700, fontSize: 13,
      background: t.mau === 'do' ? 'var(--do)' : 'var(--vang)', color: 'var(--trang)',
    }}>
      <span><Printer className="ic" size="1em" /> {t.chu}</span>
      <button onClick={() => navigate('/tram-in')}
        style={{ border: 'none', borderRadius: 999, padding: '4px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', background: 'var(--trang)', color: 'var(--do-dam)' }}>
        Trạm in
      </button>
    </div>
  );
}
