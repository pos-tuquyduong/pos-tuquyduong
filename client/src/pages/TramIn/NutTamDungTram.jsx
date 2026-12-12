// TAM-DUNG-BH-2 (chủ quán duyệt 12.12 19:56) — nút tạm dừng / in tiếp đơn App trên trang Trạm in: MỘT nút hai dòng chữ, CÙNG chữ với nút ở màn Bán hàng
// (pages/BanHang/NutTamDungApp.jsx): dòng to = ĐANG ở trạng thái nào, dòng nhỏ = bấm để làm gì. Hành vi KHÔNG đổi: cùng cửa POST /in/tam-dung-app,
// báo xong như cũ, Trạm in không hỏi lại. `lam` là hàm của trang (khoá nút khi đang gửi, báo lỗi, tải lại). Bài thử: cong_cu/thu_TAMDUNGBH1.js [D].
import { inTramApi } from '../../utils/api';

const NEN_IN = { background: '#fff', border: '1px solid #ca8a04', color: '#92400e' };
const NEN_DUNG = { background: '#fde68a', border: '1px solid #d97706', color: '#78350f' };   // tạm dừng: vàng như nút Bán hàng

export default function NutTamDungTram({ dung, soCho, ban, lam }) {
  const cau = dung ? 'Đang tạm dừng in đơn App. Bấm để in.' : 'Đang in đơn App. Bấm để tạm dừng.';
  return (
    <>
      <button
        style={{ ...(dung ? NEN_DUNG : NEN_IN), borderRadius: 8, padding: '6px 14px', cursor: 'pointer', textAlign: 'left', lineHeight: 1.2 }}
        disabled={ban} title={cau} aria-label={cau}
        onClick={() => lam(() => inTramApi.tamDungApp(!dung), dung ? 'Đã in tiếp đơn App' : 'Đã tạm dừng in đơn App')}>
        <b className="tt-to" style={{ display: 'block', fontSize: 14 }}>{dung ? 'Đang tạm dừng' : 'Đang in'}</b>
        <small className="tt-nho" style={{ display: 'block', fontSize: 11, fontWeight: 600 }}>{dung ? 'bấm để in' : 'bấm để tạm dừng'}</small>
      </button>
      {dung && <b style={{ color: '#ca8a04' }}>{soCho} đơn App chờ in</b>}
    </>
  );
}
