// DON-GOP-1 — phần vẽ BƯỚC của mục "📦 Đơn": thanh bước trên dòng + khung bước (có giờ từng bước) và "🛵 Theo dõi giao" trong chi tiết đơn.
// Chỉ HIỆN những gì POS đã ghi (donGop.js · buocCua); không đổi trạng thái, không thêm bước.
import { BUOC_APP, BUOC_GIAO, buocCua, cachTra } from './donGop.js';
import { diaChiHien } from '../../utils/diaChi';   // SO-DIA-CHI-1

const gio = (s) => (s ? String(s).slice(11, 16) : '');

/** Thanh bước nhỏ trên dòng: n ô, ô tới bước hiện tại tô màu; đơn không có thanh (quầy thường, giao lỗi, huỷ) chỉ hiện nhãn. */
export function ThanhBuoc({ d }) {
  const b = buocCua(d);
  const xam = b.i < 0;
  const ct = cachTra(d);
  return (
    <div className="dg-buoc" data-buoc={b.nhan}>
      <span className="dg-buoc-nhan" style={{ color: xam ? 'var(--phu)' : b.i === b.n - 1 ? 'var(--luc)' : 'var(--vang-dam)' }}>{b.nhan}</span>
      {ct && <small className="dg-cach-tra">{ct}</small>}
      {b.n > 0 && (
        <span className="dg-buoc-thanh">
          {Array.from({ length: b.n }, (_, j) => <i key={j} className={j <= b.i ? 'da' : ''} />)}
        </span>
      )}
    </div>
  );
}

// Giờ từng bước: App lấy = tạo → nhận làm → xong; giao = các mốc pos_giao_chuyen (chữ bước cùng tiếng với App KH).
function gioCacBuoc(d) {
  if (d.giao) {
    const m = d.giao.moc || {};
    return [d.created_at, m.nhan_luc, m.goi_luc, m.co_xe_luc, m.lay_hang_luc, m.xong_luc];
  }
  return [d.created_at, d.luc_lam, d.luc_xong];
}

/** Khung bước của chi tiết đơn: từng bước ✓ / ● / ○ kèm giờ (khi đơn có bước); đơn giao — KỂ CẢ giao lỗi / chuyến huỷ — luôn có khung 🛵 Theo dõi giao (tài xế, biển số, 📞 gọi). */
export function KhungBuoc({ d }) {
  const b = buocCua(d);
  if (!b.n && !d.giao) return null;
  const ten = d.giao ? BUOC_GIAO : BUOC_APP;
  const gios = gioCacBuoc(d);
  const xe = d.giao?.tai_xe;
  return (
    <div style={{ marginBottom: '1rem' }}>
      {b.n > 0 && (
        <div id="khung-buoc">
          {ten.map((x, j) => (
            <div key={x} className={`dg-xbuoc${j === b.i ? ' nay' : j > b.i ? ' chua' : ''}`}>
              {j < b.i ? '✓' : j === b.i ? '●' : '○'} {x}{gio(gios[j]) ? <small> · {gio(gios[j])}</small> : null}
              {j === 1 && !d.giao && d.nguoi_lam ? <small> · {d.nguoi_lam}</small> : null}
              {j === 2 && !d.giao && d.nguoi_xong ? <small> · {d.nguoi_xong}</small> : null}
            </div>
          ))}
        </div>
      )}
      {d.giao && (
        <div id="theo-doi-giao" className="dg-theo">
          <b>🛵 Theo dõi giao</b>
          <div>{d.giao.ten_nhan} · {d.giao.giao_ve ? `${d.giao.giao_ve}: ` : ''}{diaChiHien(d.giao.dia_chi)}</div>
          <div>
            {xe ? <>{xe.ten} · {xe.bien_so} · {xe.sdt} {xe.sdt && <a href={`tel:${xe.sdt}`}>📞 Gọi</a>}</>
              : b.n === 0 ? 'Không có tài xế' : b.i <= 1 ? 'Chưa gọi xe' : 'Đang tìm tài xế'}
          </div>
          {d.giao.loi && <div className="dg-loi">{d.giao.loi}</div>}
        </div>
      )}
    </div>
  );
}
