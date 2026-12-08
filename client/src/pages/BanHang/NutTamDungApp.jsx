// TAM-DUNG-BH-1 — tạm dừng / in tiếp đơn App NGAY ở hàng trên màn Bán hàng (bản mẫu ban_mau_pos: thu/thu_td.js). CÙNG cửa, cùng chữ với Trạm in
// (pages/TramIn: GET /in/tom-tat → tam_dung_app, so_app_cho; POST /in/tam-dung-app). Trạng thái luôn đọc lại từ máy chủ — không tự đặt.
// Trạm in chưa bật → không vẽ. Điện thoại: chữ ẩn (bh-an-dt) — còn "⏸ Tạm dừng" / nút xanh "In tiếp"; số đơn chờ đọc ở dải vàng trạm in
// đầu trang (utils/tramIn.js) — hàng trên vẫn một hàng 46 px. Bài thử: cong_cu/thu_TAMDUNGBH1.js.
import { useCallback, useEffect, useState } from 'react';
import { inTramApi } from '../../utils/api';
import { baoXong, baoLoi, lyDoLoi } from '../../components/thongBaoKho.js';

const NHIP_MS = 10000;   // cùng nhịp thanh trạm in (components/ThanhTramIn.jsx)
const CAU_HOI = 'Tạm dừng in đơn App?\nĐơn App mới sẽ KHÔNG tự in cho tới khi bấm In tiếp.';

export default function NutTamDungApp() {
  const [tt, setTt] = useState(null);
  const [ban, setBan] = useState(false);
  const tai = useCallback(() => inTramApi.tomTat().then(setTt).catch(() => {}), []);   // mất mạng: giữ trạng thái đã biết — thanh trạm in báo mất kết nối
  useEffect(() => {
    tai();
    const h = setInterval(tai, NHIP_MS);
    return () => clearInterval(h);
  }, [tai]);
  if (!tt?.bat) return null;

  const doi = async (tamDung) => {
    if (tamDung && !window.confirm(CAU_HOI)) return;
    setBan(true);
    try {
      await inTramApi.tamDungApp(tamDung);
      baoXong(tamDung ? 'Đã tạm dừng in đơn App' : 'Đã in tiếp đơn App');
      await tai();
    } catch (e) { baoLoi('Chưa làm được', lyDoLoi(e)); }
    setBan(false);
  };
  if (!tt.tam_dung_app) {
    return <button className="bh-nut-td" disabled={ban} onClick={() => doi(true)}>⏸ Tạm dừng<span className="bh-an-dt"> in đơn App</span></button>;
  }
  return (
    <div className="bh-tam-dung" role="status">
      <span className="bh-an-dt">Đang tạm dừng in đơn App · {tt.so_app_cho || 0} đơn chờ</span>
      <button disabled={ban} onClick={() => doi(false)}>In tiếp</button>
    </div>
  );
}
