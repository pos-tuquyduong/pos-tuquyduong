// GIAO-MA-TAI-1 A7 (chủ quán 03.12 16:40) — thanh cảnh báo lỗi Ahamove ở quầy: máy chủ gộp MỌI lỗi gọi Ahamove (báo phí, gọi xe, khoá sai — quầy lẫn
// App, khoá sai lúc đọc lại chuyến) trong `phut` phút máy chủ trả (GET /giao-hang/canh-bao, Layout hỏi theo nhịp ở màn Bán hàng + Giao hàng). File này CHỈ vẽ (không gọi máy chủ — bài thử dựng
// thật được): không có cảnh báo → không vẽ gì; vàng, đỏ khi có khoá sai; bấm → mở / đóng danh sách lần lỗi. Tự hết khi máy chủ trả null.
import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { DaiTren } from './ThongBao';   // TB-XEP-1 A1.1: chỉ thanh nặng nhất hiện ở đầu trang, còn lại "(+n lỗi khác)"

const NOI = { bao_phi: 'Tính phí', goi_y: 'Gợi ý địa chỉ', diem_lay: 'Điểm lấy hàng', goi_xe: 'Gọi xe', huy_chuyen: 'Huỷ chuyến', doc_lai: 'Đọc lại chuyến' };
const gio = (luc) => String(luc || '').slice(11, 19);

export default function ThanhLoiAhamove({ canhBao, moBanDau = false }) {
  const [mo, setMo] = useState(moBanDau);
  if (!canhBao) return null;
  const { phut, so_lan: soLan, qua_tran: quaTran, so_khach: m, khoa_sai: khoaSai, loai = [], ds = [] } = canhBao;
  const n = `${soLan}${quaTran ? '+' : ''}`;   // máy chủ chỉ giữ số lần có trần — quá trần thì "500+"
  return (
    <DaiTren id="aha" nang={khoaSai ? 3 : 2}>
      <div role="alert" className={`thanh-loi-aha ${khoaSai ? 'do' : 'vang'}`} onClick={() => setMo(!mo)} title="Bấm để xem từng lần lỗi"
        style={{ padding: '6px 12px', fontWeight: 700, fontSize: 13, cursor: 'pointer', color: 'var(--trang)', background: khoaSai ? 'var(--do)' : 'var(--vang)' }}>
        <AlertTriangle className="ic" size="1em" /> {`Ahamove lỗi ${n} lần · ${m} khách trong ${phut} phút qua — ${loai.join(' · ')}`}
        {mo && (
          <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontWeight: 400 }}>
            {ds.map((x, i) => <li key={i}>{gio(x.luc)} · {NOI[x.nguon] || x.nguon} · {x.loai}</li>)}
          </ul>
        )}
      </div>
    </DaiTren>
  );
}
