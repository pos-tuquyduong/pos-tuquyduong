// TINGEE-1 — dòng "Cổng QR: <tên> ✓ / chưa cài ✗" đầu màn Cài đặt. Máy chủ chỉ trả tên cổng + đã cài đủ biến chưa (GET /settings → cong_qr),
// không bao giờ trả khoá. Đổi cổng = biến CONG_QR trên Render (viec/TINGEE-1/cai_dat_tingee.md), không đổi ở đây.
// CONG-HO-1: ≥ 2 hộ đang dùng → máy chủ trả thêm cac_ho, dòng hiện từng hộ "Tứ Quý Đường ✓ · Sami 15: chưa cài ✗" (không số tài khoản nào). Một hộ → y cũ.
import { useState, useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { api } from '../../utils/api';
import { baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';

export default function CongQr() {
  const [cong, setCong] = useState(null);
  const [loi, setLoi] = useState('');
  useEffect(() => { api.get('/settings').then((d) => setCong(d.cong_qr || null)).catch((e) => { setCong(null); setLoi(lyDoLoi(e)); baoLoiTu('đọc cổng QR', e); }); }, []);
  if (loi) return <LoiO loi={`Chưa đọc được cổng QR đang chạy: ${loi}`} />;
  return <DongCongQr cong={cong} />;
}

/** Phần vẽ thuần (props → dòng) — bài thử cong_cu/thu_CONGHO1.js vẽ thẳng hàm này. */
export function DongCongQr({ cong }) {
  if (!cong) return null;
  if (Array.isArray(cong.cac_ho)) {
    return (
      <div style={{ fontSize: 13.5, marginBottom: 8 }}>
        Cổng QR: <b>{cong.ten}</b> —{' '}
        {cong.cac_ho.map((h, i) => (
          <span key={h.id} style={{ color: h.da_cai ? 'var(--luc)' : 'var(--do)' }}>
            {i > 0 && ' · '}{h.ten}{h.da_cai ? <> <Check className="ic" size="1em" /></>
              : <>: {h.loi === 'trung_so' ? `trùng số tài khoản với ${h.trung_voi}` : 'chưa cài'} <X className="ic" size="1em" /></>}
          </span>
        ))}
      </div>
    );
  }
  return (
    <div style={{ fontSize: 13.5, marginBottom: 8, color: cong.da_cai ? 'var(--luc)' : 'var(--do)' }}>
      Cổng QR: <b>{cong.ten}</b> {cong.da_cai ? <Check className="ic" size="1em" /> : <>— chưa cài <X className="ic" size="1em" /></>}
    </div>
  );
}
