// BAN-THU-1 — công tắc tạm "Bán không kiểm kho" (khoá `ban_khong_kiem_kho`): bật thì mọi món đang bán sáng ở quầy / App, bán được, kho KHÔNG bị trừ.
// Thẻ bật / tắt nằm ở Kho › Thiết lập › Cài đặt kho (chỉ chủ quán có nút — máy chủ chặn lần nữa, CHI_CHU_QUAN); dải vàng nhắc ở màn Bán hàng và Kho.
// Đọc qua GET /settings (utils/api.js) — CHỈ '1' là bật, cùng vị từ máy chủ (kho/banHang.js dangBanKhongKiem).
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { useLamMoiKhiQuayLai } from '../../utils/lamMoiKhiQuayLai';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import { useAuth } from '../../contexts/AuthContext';

const KHOA = 'ban_khong_kiem_kho';
const NOI_TAT = 'Kho › Thiết lập › Cài đặt kho';
const CAU_DAN = 'Chỉ bật khi quán không bán thật. Tắt khi không có khách đang chờ quét QR.';   // chủ quán 06.12 (cách 1): phiên chờ trả vắt qua lúc tắt → lưới hoàn tiền KHO-3a
const CAU_HOI_BAT = 'Món sẽ bán được dù kho chưa đủ; kho không bị trừ. Bật?';

// Mọi thành phần đang mở (dải + thẻ CÙNG màn Kho) nghe chung: thẻ đổi công tắc thì báo tất cả, dải đổi NGAY — không chờ lượt đọc lại (soát vòng 1).
const dangNghe = new Set();
const baoTatCa = (v) => dangNghe.forEach((f) => f(v));

// Đọc lỗi (mạng): giữ trạng thái đang có, lần sau đọc lại — dải nhắc không chặn bán, nên không bật thông báo lỗi giữa quầy.
const doc = () => api.get('/settings').then((r) => baoTatCa(r?.data?.[KHOA] === '1')).catch((e) => console.warn('BAN-THU-1: chưa đọc được công tắc', e?.message));

function useCongTac() {
  const [bat, setBat] = useState(null);   // null = chưa đọc được: thẻ không khẳng định bật / tắt, không có nút (soát vòng 2)
  useEffect(() => {
    dangNghe.add(setBat);
    doc();
    return () => { dangNghe.delete(setBat); };
  }, []);
  useLamMoiKhiQuayLai(doc);   // LAM-MOI-1: đọc lại khi quay lại tab / theo nhịp chung — bật / tắt ở máy khác thì dải tự hiện / tắt
  return [bat, baoTatCa];
}

export function DaiBanKhongKiem() {
  const [bat] = useCongTac();
  return bat ? <div className="dai-ban-khong-kiem" role="status">Đang bán không kiểm kho — tắt ở {NOI_TAT}</div> : null;
}

// QUYEN-THEM-1: nút Bật / Tắt theo quyền thêm qt_ban_khong_kiem (chủ quán luôn có) — thẻ tự đọc, không nhận vai từ Kho/index.jsx nữa (prop cũ bỏ qua)
export default function BanKhongKiemKho() {
  const chuQuan = useAuth().hasPermission('qt_ban_khong_kiem');
  const [bat, setBat] = useCongTac();
  const doi = async () => {
    if (!bat && !window.confirm(CAU_HOI_BAT)) return;
    try {
      await api.put('/settings', { settings: { [KHOA]: bat ? '0' : '1' } });
      setBat(!bat);
      baoXong(bat ? 'Đã tắt: bán lại theo kho' : 'Đã bật: bán không kiểm kho');
    } catch (e) { baoLoiTu('đổi công tắc bán không kiểm kho', e); }
  };
  return (
    <div className="card" style={{ marginBottom: '1rem' }}>
      <div className="card-title">Bán không kiểm kho (tạm)</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0.5rem 0' }}>
        {bat === null ? 'Chưa đọc được trạng thái công tắc — tải lại trang để thử lại.' : bat ? 'Đang BẬT: mọi món bán được, kho không bị trừ.'
          : 'Đang tắt: bán theo kho như thường.'} Dùng khi chưa nhập đủ công thức / hàng.
      </p>
      <p className="the-ban-khong-kiem-dan" style={{ fontSize: 13, fontWeight: 600, margin: '0 0 0.5rem' }}>{CAU_DAN}</p>
      {bat === null ? null : chuQuan ? <button className={bat ? 'btn btn-primary' : 'btn btn-outline'} onClick={doi}>{bat ? 'Tắt' : 'Bật'}</button>
        : null}
    </div>
  );
}
