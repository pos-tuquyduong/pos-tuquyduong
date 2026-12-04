// HUONG-DAN-PHA-1 — xem nhanh "Cách pha" của món, dùng ở khung chọn món (quầy), thẻ Đơn App và Kho › Pha chế.
// Máy chủ trả MỘT danh sách (GET /kho/cach-pha: món đang bán có cách pha + lượng nguyên liệu ĐỌC TỪ CÔNG THỨC); bấm nút chỉ mở hộp từ danh sách đó.
// Món chưa có cách pha → NutCachPha không vẽ gì. Tải lỗi (mạng, nâng cấp kho hỏng) → không nút, màn bán hàng vẫn chạy bình thường.
import { useState, useEffect } from 'react';
import { BookOpen, X } from 'lucide-react';
import { api } from '../utils/api';

/** Tải danh sách một lần khi màn mở. theoId(id) / theoTen(ten) → món { id, ten, buoc[], dong[] } hoặc null. */
export function useCachPha() {
  const [ds, setDs] = useState([]);
  useEffect(() => {
    let con = true;
    // CHỦ Ý nuốt lỗi: cách pha chỉ là phụ — không được báo lỗi đè lên màn đang bán
    api.get('/kho/cach-pha').then((r) => { if (con) setDs(r.mon || []); }).catch(() => {});
    return () => { con = false; };
  }, []);
  return { theoId: (id) => ds.find((m) => m.id === Number(id)) || null, theoTen: (ten) => ds.find((m) => m.ten === ten) || null };
}

const luong = (n) => Number(n).toLocaleString('vi-VN');

/** Hộp: các bước đánh số + lượng nguyên liệu của công thức. Bấm nền / ✕ để đóng (không đóng màn cha bên dưới). */
export function HopCachPha({ mon, dong }) {
  const chan = (e) => e.stopPropagation();
  return (
    <div className="modal-overlay" style={{ zIndex: 1300 }} onClick={(e) => { chan(e); dong(); }}>
      <div className="modal" role="dialog" aria-label={`Cách pha ${mon.ten}`} style={{ maxWidth: 440 }} onClick={chan}>
        <div className="modal-header">
          <h3>Cách pha · {mon.ten}</h3>
          <button type="button" className="btn btn-outline" aria-label="Đóng" onClick={dong}><X className="ic" size="1em" /></button>
        </div>
        <div className="modal-body">
          <ol style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {mon.buoc.map((b, i) => <li key={i}>{b}</li>)}
          </ol>
          {mon.dong?.length > 0 && (
            <div style={{ marginTop: 12, fontSize: 14, color: 'var(--phu)' }}>
              <div style={{ fontWeight: 600 }}>Nguyên liệu cho 1 phần</div>
              <ul style={{ margin: '4px 0 0', paddingLeft: '1.25rem' }}>
                {mon.dong.map((d, i) => <li key={i}>{d.ten}: {luong(d.luong)} {d.don_vi}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Nút nhỏ "Cách pha"; mon rỗng (món chưa có cách pha / chưa tải) → không vẽ gì. */
export function NutCachPha({ mon }) {
  const [mo, setMo] = useState(false);
  if (!mon) return null;
  return (
    <>
      <button type="button" className="btn btn-outline btn-sm" title={`Cách pha ${mon.ten}`} onClick={(e) => { e.stopPropagation(); setMo(true); }}>
        <BookOpen className="ic" size="1em" /> Cách pha
      </button>
      {mo && <HopCachPha mon={mon} dong={() => setMo(false)} />}
    </>
  );
}
