// TINGEE-1 / CONG-HO-1 — cổng QR nhận tiền của hộ đang bán. Máy chủ chỉ trả tên cổng + đã cài đủ biến chưa (GET /settings → cong_qr), không bao giờ trả khoá.
// Đổi cổng = biến trên Render (viec/TINGEE-1/cai_dat_tingee.md), không đổi ở đây.
// CAI-DAT-GON-1 (chủ quán 01.01.2027): CHỈ hiện khi có lỗi, một dòng vàng đầu trang Cài đặt; và chỉ của hộ đang bán (BAN-MOI-1) — quầy đổi hộ thì đọc lại.
import { useState, useEffect } from 'react';
import { TriangleAlert } from 'lucide-react';
import { api } from '../../utils/api';
import { baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import { useDoiHo } from '../../components/hoQuay';

export default function CongQr() {
  const [cong, setCong] = useState(null);
  const [loi, setLoi] = useState('');
  const doiHo = useDoiHo();
  useEffect(() => { api.get('/settings').then((d) => setCong(d.cong_qr || null)).catch((e) => { setCong(null); setLoi(lyDoLoi(e)); baoLoiTu('đọc cổng QR', e); }); }, [doiHo]);
  if (loi) return <LoiO loi={`Chưa đọc được cổng QR đang chạy: ${loi}`} />;
  return <DongCongQr cong={cong} />;
}

/** Phần vẽ thuần (props → dòng) — bài thử cong_cu/thu_CONGHO1.js vẽ thẳng hàm này. Không thấy hộ đang bán trong danh sách → xét cả danh sách. */
export function DongCongQr({ cong }) {
  if (!cong) return null;
  const cacHo = cong.cac_ho || [{ da_cai: cong.da_cai }], dangBan = cacHo.filter((h) => h.id === cong.dang_ban);
  const hong = (dangBan.length ? dangBan : cacHo).find((h) => !h.da_cai);
  if (!hong) return null;
  return (
    <div className="ql-y" role="alert">
      <TriangleAlert size={20} aria-hidden="true" />
      <span><b>{hong.loi === 'trung_so' ? 'Cổng QR: số tài khoản nhận tiền đang trùng với hộ khác' : 'Cổng QR chưa cài'}</b><small>Khách chưa quét mã trả tiền được ({cong.ten})</small></span>
    </div>
  );
}
