// DOC-BAO-CAO-1 — màn "Cài đặt riêng": CHỈ chủ quán, hỏi PIN chủ quán MỖI lần vào (mở từ thẻ PIN chủ quán). Dữ liệu các thẻ chỉ có trong câu trả lời
// POST /cai-dat-rieng/vao có PIN đúng (máy chủ là cổng thật: quản lý / nhân viên 403). Đóng màn / tải lại trang = mất dữ liệu → vào lại phải gõ PIN.
// Thẻ hôm nay: Hộ kinh doanh (chuyển hộ — chủ quán 26.12), Kết nối Chi Mai. Thêm thẻ = thêm một khoá vào câu trả lời /vao + một thẻ ở đây.
import { ShieldCheck, X } from 'lucide-react';
import api from '../../utils/api';
import HoKinhDoanh from './HoKinhDoanh';
import KetNoiChiMai from './KetNoiChiMai';

const VAO = '/cai-dat-rieng/vao';
/** Gõ PIN → dữ liệu các thẻ (ném lỗi nếu PIN sai — HoiPin báo dưới ô). */
export const vaoCaiDatRieng = async (pin) => (await api.post(VAO, { pin })).the;

export default function CaiDatRieng({ the, doiThe, dong }) {
  return (
    <div style={{ marginTop: '1rem', padding: '1rem', border: '2px solid var(--vang)', borderRadius: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: '0.5rem' }}>
        <div className="card-title" style={{ margin: 0 }}><ShieldCheck className="ic" size="1em" /> Cài đặt riêng</div>
        <button className="btn btn-outline" onClick={dong}><X size={14} /> Đóng</button>
      </div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.75rem' }}>Chỉ chủ quán. Đóng màn này là phải gõ lại PIN mới vào được.</p>
      <HoKinhDoanh />
      <KetNoiChiMai the={the.chimai} capNhat={async (pin) => doiThe(await vaoCaiDatRieng(pin))} />
    </div>
  );
}
