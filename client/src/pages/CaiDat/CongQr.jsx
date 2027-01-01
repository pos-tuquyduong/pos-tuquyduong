// TINGEE-1 — dòng "Cổng QR: <tên> ✓ / chưa cài ✗" đầu màn Cài đặt. Máy chủ chỉ trả tên cổng + đã cài đủ biến chưa (GET /settings → cong_qr),
// không bao giờ trả khoá. Đổi cổng = biến CONG_QR trên Render (viec/TINGEE-1/cai_dat_tingee.md), không đổi ở đây.
// CONG-HO-1: ≥ 2 hộ đang dùng → máy chủ trả thêm cac_ho + dang_ban. BAN-MOI-1 (chủ quán 01.01.2027: "cảnh báo hộ nào thì khi vào hộ đó mới hiện"): dòng CHỈ nói về hộ
// đang bán, quầy đổi hộ thì đọc lại. Một hộ → y cũ.
import { useState, useEffect } from 'react';
import { Check, X } from 'lucide-react';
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

/** Phần vẽ thuần (props → dòng) — bài thử cong_cu/thu_CONGHO1.js vẽ thẳng hàm này. */
export function DongCongQr({ cong }) {
  if (!cong) return null;
  if (Array.isArray(cong.cac_ho)) {
    return (
      <div style={{ fontSize: 13.5, marginBottom: 8 }}>
        Cổng QR: <b>{cong.ten}</b> —{' '}
        {(cong.cac_ho.some((h) => h.id === cong.dang_ban) ? cong.cac_ho.filter((h) => h.id === cong.dang_ban) : cong.cac_ho).map((h) => (
          <span key={h.id} style={{ color: h.da_cai ? 'var(--luc)' : 'var(--do)' }}>
            {h.ten}{h.da_cai ? <> <Check className="ic" size="1em" /></>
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
