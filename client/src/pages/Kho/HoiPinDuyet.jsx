/**
 * QUYEN-THEM-2 F2A (chủ quán chốt 26.12) — duyệt phiếu kho hỏi PIN như duyệt huỷ đơn: CÙNG hộp components/HoiPin — chủ quán gõ PIN chủ quán, quản lý gõ
 * PIN duyệt 6 số (chưa đặt → HoiPin chuyển sang "Đặt PIN duyệt" ngay trong ô). MỘT chỗ cho nút Duyệt ở thẻ Việc › Cần duyệt và trong phiếu (Kho › Phiếu).
 * Máy chủ là cổng thật (POST /kho/phieu/:id/duyet đòi PIN). PIN sai → báo dưới ô, ô vẫn mở. `xong(r)`: r = phiếu máy chủ trả sau khi duyệt; null khi lỗi
 * khác lỗi PIN (đã báo) — nơi gọi tải lại.
 */
import HoiPin from '../../components/HoiPin';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';

export default function HoiPinDuyet({ phieu, laChu, xong, dong }) {
  const duyet = async (pin) => {
    const r = await api.post(`/kho/phieu/${phieu.id}/duyet`, laChu ? { pin } : { pin_duyet: pin });
    baoXong(`Đã duyệt phiếu ${phieu.so_phieu}`);
    xong(r);
  };
  return <HoiPin mo matKhau={!laChu} ten="duyệt phiếu" tieuDe={`Duyệt phiếu ${phieu.so_phieu} — ${laChu ? 'gõ PIN chủ quán' : 'gõ PIN duyệt của bạn'}`}
    chay={duyet} loiKhac={(e) => { baoLoiTu('duyệt phiếu', e); xong(null); }} dong={dong} />;
}
