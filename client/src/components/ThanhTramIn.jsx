// P17 — thanh trạm in ở MỌI màn quầy (gắn trong Layout): ĐỎ khi có lệnh in lỗi tới khi in lại xong, hoặc máy in không sẵn sàng mà còn lệnh
// chờ (+ tiếng "Máy in báo lỗi" ở máy bật "Máy ở quán"); VÀNG khi trạm in tắt / đang tạm dừng đơn App / khoá đã thu hồi mà còn lệnh chưa in.
// Chưa bật trạm và không còn lệnh nào → không hiện gì (quầy in qua trình duyệt như cũ).
// Hỏi GET /api/pos/in/tom-tat theo nhịp (khuôn DonAppNoi.jsx — Render ngủ khi không ai mở, không websocket). Chữ + màu: utils/tramIn.js.
// TAM-DUNG-BH-1: mỗi lần hỏi được thì gán vào tóm tắt dùng chung (utils/tramIn.js ganTomTat) và thanh vẽ từ CHÍNH nguồn đó — nút Tạm dừng ở
// Bán hàng cũng nghe ở đó (không hỏi riêng); bấm ở nút thì dải này đổi cùng lúc.
import { useEffect, useRef, useState } from 'react';
import { Printer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { hoiTruoc } from '../utils/chuaLuu';
import { inTramApi } from '../utils/api';
import { thanhTram, canKeu, soBao, ganTomTat, ngheTomTat } from '../utils/tramIn';
import { keuViec, mayOQuan } from './DonAppNoi';
import { DaiTren } from './ThongBao';   // TB-XEP-1 A1.1: chỉ thanh nặng nhất hiện ở đầu trang, còn lại "(+n lỗi khác)"
import { datMang } from './thongBaoKho.js';   // TB-XEP-1: lần hỏi rớt mạng = một nguồn của dải "mất kết nối"

const NHIP_MS = 10000;

export default function ThanhTramIn() {
  const navigate = hoiTruoc(useNavigate());   // QUAN-TT-1: còn thay đổi chưa lưu → hộp hỏi chung của Layout
  const [tt, setTt] = useState(null);
  const loiTruoc = useRef(null);
  useEffect(() => ngheTomTat(setTt), []);
  useEffect(() => {
    let tat = false;
    const hoi = async () => {
      try {
        const r = await inTramApi.tomTat();
        if (tat) return;
        datMang('loi_hoi', false);
        ganTomTat(r);
        const soLoi = soBao(r);
        if (canKeu(loiTruoc.current, soLoi) && mayOQuan()) keuViec('in_loi');
        loiTruoc.current = soLoi;
      } catch (e) { if (!tat && e?.code === 'MAT_KET_NOI') datMang('loi_hoi', true); /* còn lại im lặng: thanh báo hỏng không được làm hỏng màn hình */ }
    };
    hoi();
    const h = setInterval(hoi, NHIP_MS);
    return () => { tat = true; clearInterval(h); datMang('loi_hoi', false); ganTomTat(null); };   // gỡ Layout (đăng xuất): không để tóm tắt cũ cho lần sau
  }, []);
  const t = thanhTram(tt);
  if (!t) return null;
  return (
    <DaiTren id="in" nang={t.mau === 'do' ? 3 : 2}>
      <div role="status" className={`dai-in dai-in-${t.mau}`} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 12px', fontWeight: 700, fontSize: 13,
        background: t.mau === 'do' ? 'var(--do)' : 'var(--vang)', color: 'var(--trang)',
      }}>
        <span className="dai-in-chu"><Printer className="ic" size="1em" /> {t.chu}</span>
        <button onClick={() => navigate('/tram-in')}
          style={{ flex: 'none', whiteSpace: 'nowrap', border: 'none', borderRadius: 999, padding: '4px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', background: 'var(--trang)', color: 'var(--do-dam)' }}>
          Trạm in
        </button>
      </div>
    </DaiTren>
  );
}
