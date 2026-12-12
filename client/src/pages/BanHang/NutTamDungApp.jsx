// TAM-DUNG-BH-1 — tạm dừng / in tiếp đơn App NGAY ở hàng trên màn Bán hàng (bản mẫu ban_mau_pos: thu/thu_td.js). CÙNG cửa với Trạm in
// (POST /in/tam-dung-app). Trạng thái (tam_dung_app, so_app_cho) đọc ở tóm tắt dùng chung utils/tramIn.js do thanh trạm in hỏi theo nhịp — nút
// KHÔNG hỏi riêng; bấm xong đọc lại máy chủ một lần, không tự đặt. Trạm in chưa bật → không vẽ.
// TAM-DUNG-BH-2 (chủ quán 12.12): MỘT nút hai dòng chữ, giống nhau ở mọi cỡ màn — dòng to = ĐANG ở trạng thái nào ("Đang in" / "Đang tạm dừng", nền
// vàng), dòng nhỏ = bấm để làm gì ("bấm để tạm dừng" / "bấm để in"). Chấm số so_app_cho (bh-so-td — máy chủ đếm LỆNH in App chờ, xem Q3 ở
// viec/TAM-DUNG-BH-1) chỉ hiện lúc tạm dừng và > 0. Hàng trên vẫn một hàng 46 px. Bài thử: cong_cu/thu_TAMDUNGBH1.js.
import { useEffect, useState } from 'react';
import { inTramApi } from '../../utils/api';
import { ganTomTat, ngheTomTat } from '../../utils/tramIn';
import { baoXong, baoLoi, lyDoLoi } from '../../components/thongBaoKho.js';

const CAU_HOI = 'Tạm dừng in đơn App?\nĐơn App mới sẽ KHÔNG tự in cho tới khi bấm lại nút này.';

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
  const dung = !!tt.tam_dung_app;
  const cau = dung ? `Đang tạm dừng in đơn App${n > 0 ? ` · ${n} đơn chờ` : ''}. Bấm để in.` : 'Đang in đơn App. Bấm để tạm dừng.';
  return (
    <button className={dung ? 'bh-nut-td bh-td-dung' : 'bh-nut-td'} disabled={ban} onClick={() => doi(!dung)} title={cau} aria-label={cau}>
      <span className="bh-td-chu">
        <b className="bh-td1">{dung ? 'Đang tạm dừng' : 'Đang in'}</b>
        <small className="bh-td2">{dung ? 'bấm để in' : 'bấm để tạm dừng'}</small>
      </span>
      {dung && n > 0 && <i className="bh-nut-bd-so bh-so-td">{n}</i>}
    </button>
  );
}
