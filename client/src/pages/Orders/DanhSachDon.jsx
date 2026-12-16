// DON-GOP-1 — danh sách MỘT của mục "📦 Đơn": đơn quầy + đơn App + đơn giao, mới nhất trước (giờ nhận), lọc nguồn · "Chỉ đơn đang chờ" · tìm.
// Chỉ vẽ + gọi lại việc của màn cha (nhận / xong / mở chi tiết). KHÔNG có nút thu — thu bill chưa thu CHỈ ở màn Bán hàng (luật 3).
import { Eye, Trash2 } from 'lucide-react';
import { locDon, demLoc, tongHien, chuNutNhan, hanhDong, choNhan } from './donGop.js';
import { ThanhBuoc } from './PhanBuoc.jsx';
import { laDonThu } from '../../components/viTuDonThu.js';   // DON-THU-2: nhãn "Đơn thử" trong danh sách
import { oSoDon } from '../../utils/inPhieu.js';   // KENH-1a: chip màu kênh + ô số đơn sàn

const NGUON = [['tatca', 'Tất cả'], ['quay', '🏪 Quầy'], ['app', '📱 App'], ['giao', '🛵 Giao']];
const tien = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ';
const soHd = (code) => String(code || '').split('-').pop();   // số in to trên bill ('ORD-20261206-APP0016' → 'APP0016'), cùng cách cắt với máy chủ (helpers.soHdCuaMa)
const gio = (s) => String(s || '').slice(11, 16);
const ngay = (s) => String(s || '').slice(8, 10) + '/' + String(s || '').slice(5, 7);

export default function DanhSachDon({ orders, loading, loc, doiLoc, chiCho, doiChiCho, tim, doiTim, nhieuNgay, tt, loiTai, dangBam, nhan, xong, moBanHang, mo, xoa }) {
  const ds = locDon(orders, { loc, chiCho, tim });
  const dem = demLoc(orders);
  const tong = tongHien(ds);
  const { chu, ghiChu } = chuNutNhan(tt);
  return (
    <>
      <div className="dg-loc">
        {[...NGUON, ...(dem.san > 0 || loc === 'san' ? [['san', '🛍 Sàn']] : [])].map(([k, ten]) => (   // KENH-1a: nút Sàn khi có đơn sàn
          <button key={k} data-loc={k} className={loc === k ? 'dg-nut-loc bat' : 'dg-nut-loc'} onClick={() => doiLoc(k)}>{ten} ({dem[k]})</button>
        ))}
        <label className="dg-cho-tick"><input type="checkbox" id="chi-cho" checked={chiCho} onChange={(e) => doiChiCho(e.target.checked)} /> Chỉ đơn đang chờ</label>
        <input type="search" id="tim-don" className="input dg-tim" placeholder="Tìm mã đơn, SĐT, tên…" value={tim} onChange={(e) => doiTim(e.target.value)} />
      </div>
      {loiTai && <div id="loi-tai" className="dg-loi-tai">{`⚠ Không tải được — đang xem dữ liệu lúc ${loiTai.luc}`}</div>}
      <div className="card">
        {loading ? <div className="loading">Đang tải...</div>
          : !ds.length ? <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--phu)' }}>Không có đơn nào</div>
          : (
            <div className="dg-ds">
              {ds.map((o) => {
                const [hd] = hanhDong(o);
                const huy = o.status === 'cancelled' || o.status === 'refunded';
                return (
                  <div key={o.id} className={`dg-dong${choNhan(o) ? ' dg-cho' : ''}${huy ? ' dg-huy' : ''}`} onClick={() => mo(o)}>
                    <div className="dg-ma" title={o.code}><strong style={{ fontSize: '1.15rem' }}>{soHd(o.code)}</strong>
                      <small>{nhieuNgay || o.tu_truoc ? `${ngay(o.created_at)} ` : ''}{gio(o.created_at)}{o.nguon === 'app' ? ' · 📱 App' : ''}{o.giao ? ' · 🛵' : ''}{laDonThu(o) ? ' · 🧪 Đơn thử' : ''}
                        {o.nguon === 'san' && o.kenh && <> · <span style={{ background: o.kenh.mau, color: '#fff', borderRadius: 6, padding: '0 5px' }}>🛍 {oSoDon(o)}</span></>}</small></div>
                    <div className="dg-khach">{o.customer_name || 'Khách lẻ'}{o.customer_phone ? <small>{o.customer_phone}</small> : null}
                      {o.mon_tom ? <small className="dg-mon">{o.mon_tom}</small> : null}</div>
                    <div className="dg-tien">{tien(o.total)}</div>
                    <ThanhBuoc d={o} />
                    <div className="dg-tac" onClick={(e) => e.stopPropagation()}>
                      {hd === 'nhan' && <button className="btn btn-primary" disabled={dangBam === o.id} onClick={() => nhan(o)}>{chu}</button>}
                      {hd === 'xong' && <button className="btn btn-primary" disabled={dangBam === o.id} onClick={() => xong(o)}>→ Xong</button>}
                      {hd === 'mo_ban_hang' && <button className="btn btn-outline" onClick={() => moBanHang(o)}>Mở ở Bán hàng</button>}
                      <button className="btn btn-outline" title="Xem chi tiết" onClick={() => mo(o)}><Eye size={16} /></button>
                      {xoa && <button className="btn btn-outline" style={{ color: 'var(--do)' }} title="Xóa hẳn đơn" onClick={(e) => xoa(o, e)}><Trash2 size={16} /></button>}
                    </div>
                    {hd === 'nhan' && ghiChu && <div className="dg-ghi-chu">{ghiChu}</div>}
                    {Number(o.la_don_nap) > 0 && <div className="dg-ghi-chu">Nạp tiền / gift card — đã vào tài khoản, không pha</div>}   {/* KH-NAP-1: đơn nạp / quà không là doanh thu, không có việc pha */}
                  </div>
                );
              })}
            </div>
          )}
        <div id="tong-don" className="dg-tong">{tong.n} đơn · {tien(tong.tien)} <small>(không tính đơn huỷ)</small>
          {tong.tuTruoc > 0 && <small> · + {tong.tuTruoc} đơn từ hôm trước</small>}</div>
      </div>
    </>
  );
}
