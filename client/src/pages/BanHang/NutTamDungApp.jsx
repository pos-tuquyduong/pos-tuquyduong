// TAM-DUNG-BH-1 — tạm dừng / in tiếp đơn App NGAY ở hàng trên màn Bán hàng (bản mẫu ban_mau_pos: thu/thu_td.js). CÙNG cửa, cùng chữ với Trạm in
// (POST /in/tam-dung-app). Trạng thái (tam_dung_app, so_app_cho) đọc ở tóm tắt dùng chung utils/tramIn.js do thanh trạm in hỏi theo nhịp — nút
// KHÔNG hỏi riêng; bấm xong đọc lại máy chủ một lần, không tự đặt. Trạm in chưa bật → không vẽ. Điện thoại: chữ ẩn (bh-an-dt) — còn "⏸ Tạm dừng" /
// nút xanh "In tiếp" mang chấm số so_app_cho (bh-so-td — máy chủ đếm LỆNH in App chờ, xem Q3 ở viec/TAM-DUNG-BH-1; chỉ hiện ở dạng gọn: màn
// ≤ 1024 px — điện thoại, máy tính bảng); hàng trên vẫn một hàng 46 px. Bài thử: cong_cu/thu_TAMDUNGBH1.js.
import { useEffect, useState } from 'react';
import { inTramApi } from '../../utils/api';
import { ganTomTat, ngheTomTat } from '../../utils/tramIn';
import { baoXong, baoLoi, lyDoLoi } from '../../components/thongBaoKho.js';

const CAU_HOI = 'Tạm dừng in đơn App?\nĐơn App mới sẽ KHÔNG tự in cho tới khi bấm In tiếp.';

export default function NutTamDungApp() {
  const [tt, setTt] = useState(null);
  const [ban, setBan] = useState(false);
  useEffect(() => ngheTomTat(setTt), []);   // mất mạng: thanh giữ giá trị cuối và tự báo mất kết nối
  if (!tt?.bat) return null;

  const doi = async (tamDung) => {
    if (tamDung && !window.confirm(CAU_HOI)) return;
    setBan(true);
    try {
      await inTramApi.tamDungApp(tamDung);
      baoXong(tamDung ? 'Đã tạm dừng in đơn App' : 'Đã in tiếp đơn App');
      await inTramApi.tomTat().then(ganTomTat, () => {});   // đọc lại một lần như Trạm in; hỏng thì nhịp kế của thanh sửa
    } catch (e) { baoLoi('Chưa làm được', lyDoLoi(e)); }
    setBan(false);
  };
  const n = tt.so_app_cho || 0;
  if (!tt.tam_dung_app) {
    return <button className="bh-nut-td" disabled={ban} onClick={() => doi(true)}>⏸ Tạm dừng<span className="bh-an-dt"> in đơn App</span></button>;
  }
  return (
    <div className="bh-tam-dung" role="status">
      <span className="bh-an-dt">Đang tạm dừng in đơn App · {n} đơn chờ</span>
      <button disabled={ban} onClick={() => doi(false)}>In tiếp{n > 0 && <i className="bh-nut-bd-so bh-so-td">{n}</i>}</button>
    </div>
  );
}
