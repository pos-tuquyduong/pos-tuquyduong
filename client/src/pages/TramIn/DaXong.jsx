/**
 * TRAM-GON-1 — khối "Đã xong gần đây" của màn Trạm in: MỘT đơn một dòng (gomDonXong), bấm dòng mở ra đúng các hàng chi tiết của màn (`dong` —
 * hàng lệnh có nút In lại từng tờ), bấm lại thu vào; mặc định thu. Dòng gộp KHÔNG có nút in (tránh in nhầm cả đơn). Hiện SO_DON_HIEN đơn, còn lại
 * sau "Xem tất cả". Khối lỗi / chờ / đang in vẫn một lệnh một hàng ở index.jsx.
 */
import { useState } from 'react';
import { gomDonXong, SO_DON_HIEN } from '../../utils/tramIn';

const dongGop = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px', width: '100%', minHeight: 44, padding: '8px 4px', border: 'none',
  background: 'none', textAlign: 'left', font: 'inherit', color: 'inherit', cursor: 'pointer' };

export function DaXong({ xong, dong }) {
  const [mo, setMo] = useState(() => new Set());
  const [tatCa, setTatCa] = useState(false);
  const nhom = gomDonXong(xong);
  if (!nhom.length) return null;
  const doi = (khoa) => setMo((s) => { const x = new Set(s); if (!x.delete(khoa)) x.add(khoa); return x; });
  return (
    <div>
      {(tatCa ? nhom : nhom.slice(0, SO_DON_HIEN)).map((g) => (
        <div key={g.khoa} style={{ borderTop: '1px solid var(--vien)' }}>
          <button type="button" style={dongGop} aria-expanded={mo.has(g.khoa)} onClick={() => doi(g.khoa)}>
            <span>{mo.has(g.khoa) ? '▾' : '▸'}</span>
            <b style={g.thu ? { color: 'var(--lam)' } : undefined}>{g.thu ? 'In thử' : g.code}</b>
            {g.app && <b style={{ color: 'var(--lam)' }}>· App</b>}
            <span style={{ flex: '1 1 140px', fontSize: 14 }}>{g.tomTat}</span>
            <span style={{ fontSize: 12, color: 'var(--phu)' }}>{g.gio} {g.nguoi}</span>
            <b style={{ color: g.du ? 'var(--luc)' : 'var(--vang-dam)' }}>{g.du ? '✓ Đã in' : '⚠ có tờ bị bỏ'}</b>
          </button>
          {mo.has(g.khoa) && <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}><tbody>{g.lenh.map(dong)}</tbody></table>}
        </div>
      ))}
      {nhom.length > SO_DON_HIEN && (
        <button type="button" style={{ ...dongGop, justifyContent: 'center', color: 'var(--lam)', fontWeight: 700 }} onClick={() => setTatCa(!tatCa)}>
          {tatCa ? 'Thu gọn' : `Xem tất cả (${nhom.length} đơn)`}
        </button>
      )}
    </div>
  );
}
