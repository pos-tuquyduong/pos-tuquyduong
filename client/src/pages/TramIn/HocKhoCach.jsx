/**
 * TRAM-HOC-2 — dòng gập "Máy tem không chạy? Thử cách khác" dưới nút "Học lại khổ tem": mở ra một nút cho mỗi cách học khổ (utils/tramIn.js
 * CACH_HOC_KHO) để chủ quán bấm thử từng cách trên máy thật. Chỉ hiện khi trạm báo hiểu cách (`hien` = tom-tat hoc_kho_cach). Không giữ trạng thái:
 * index.jsx giữ `mo` (vẽ được ở Node — cong_cu/thu_TRAMHOC2.js).
 */
import { CACH_HOC_KHO } from '../../utils/tramIn';

const gap = { border: 'none', background: 'none', padding: '6px 0', minHeight: 44, font: 'inherit', fontSize: 14, color: '#2563eb', fontWeight: 700, cursor: 'pointer' };
const nho = { border: '1px solid #0f766e', borderRadius: 8, padding: '6px 10px', background: '#fff', color: '#0f766e', fontWeight: 700, cursor: 'pointer' };
const chu = { fontSize: 13, color: '#64748b', marginTop: 6 };

export function HocKhoCach({ hien, mo, doiMo, gui, ban }) {
  if (!hien) return null;
  return (
    <div style={{ marginTop: 4 }}>
      <button type="button" style={gap} aria-expanded={!!mo} onClick={doiMo}>{mo ? '▾' : '▸'} Máy tem không chạy? Thử cách khác</button>
      {mo && (
        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {CACH_HOC_KHO.map((c) => <button key={c.cach} type="button" style={nho} disabled={ban} onClick={() => gui(c)}>{c.ten}</button>)}
          </div>
          <div style={chu}>Bấm từng cách, cách nào làm máy tem chạy ra vài tem rồi dừng đúng mép là được — nhắn chat tên cách đó.</div>
          <div style={chu}>Hoặc giữ nút FEED trên máy tem 2–3 giây tới khi kêu bíp.</div>
        </div>
      )}
    </div>
  );
}
