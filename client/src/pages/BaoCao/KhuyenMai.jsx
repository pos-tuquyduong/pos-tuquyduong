/** BAOCAO-KM-1 — thẻ "Khuyến mãi có hiệu quả không?" (chủ quán duyệt bản bấm thử 02.01.2027, D7). Mọi số và kết luận do GET /reports/khuyen-mai tính. */
import { useEffect, useRef, useState } from 'react';
import { reportsApi } from '../../utils/api';
import { dinhDangTien } from '../../utils/hoaDon';
import { lyDoLoi } from '../../components/thongBaoKho.js';
import ThuLai from '../../components/ThuLai';
import { so } from './chuMon.js';
import { tenNut, tenPhan, cauKetLuan, cauLuot, cauCoSo, nghin } from './chuKhuyenMai.js';

const Cap = ({ ten, cap, chu }) => { const max = Math.max(...cap); return (
  <div className="km-so"><b>{ten}</b>{[['Trước đó', cap[0], true], ['Có khuyến mãi', cap[1], false]].map(([n, v, phu]) => (
    <div key={n} className="km-dong"><span>{n}</span><span className="mn-thanh"><i className={phu ? 'phu' : ''} style={{ width: `${max > 0 ? Math.max(0, Math.round((v / max) * 100)) : 0}%` }} /></span><b>{chu(v)}</b></div>))}</div>); };
const Dong = ({ ten, tien }) => <div className="km-so mn-tren"><b>{ten}</b><span className="mn-so">{dinhDangTien(tien)}</span></div>;
const ly = (v) => `${so(v)} ly`;

/** Phần vẽ (tách khỏi phần tải để bài thử vẽ được). */
export function TheKhuyenMai({ d, chon, dang }) {
  const x = d.chon, kl = x && (x.kieu === 'ngay' ? cauKetLuan(x) : cauLuot(x));
  return (
    <div className="card mb-2">
      <div className="card-title">Khuyến mãi có hiệu quả không?</div>
      {!x ? <div className="mn-nho">Chưa có Giờ vàng, đợt giảm giá, chương trình hay voucher nào để xem.</div> : (
        <>
          <div className="km-chon" role="group" aria-label="Chọn khuyến mãi">{d.ds.map((y) => <button key={y.ma} type="button" className={`btn ${y.ma === x.ma ? 'btn-primary' : 'btn-outline'}`} aria-pressed={y.ma === x.ma} disabled={dang} onClick={() => chon(y.ma)}>{tenNut(y, d.ds)}</button>)}</div>
          <div className={dang ? 'km-cho' : ''}>
            <div className={`km-kl ${kl.kieu}`}><b>{kl.dau}</b>{kl.chu}</div>
            {x.kieu === 'ngay' ? (
              <>
                {x.ly && <div className="km-hai"><Cap ten={`${tenPhan(x)}, mỗi ngày`} cap={x.ly} chu={ly} /><Cap ten="Cả ngày bán được" cap={x.ly_ngay} chu={ly} /><Cap ten="Cả ngày thu về, đã trừ giảm giá" cap={x.tien_ngay} chu={(v) => dinhDangTien(nghin(v))} /><Dong ten="Đã giảm cho khách" tien={x.da_giam} /></div>}
                {!x.ly && x.da_giam > 0 && <Dong ten="Đã giảm cho khách" tien={x.da_giam} />}
                {x.ly && <div className="mn-nho">{cauCoSo(x)}</div>}
                {x.ly && x.chay_chung.length > 0 && <div className="mn-nho">Trong những ngày đem so còn có: {x.chay_chung.join(', ')}. Kết quả có thể lẫn vào nhau.</div>}
              </>
            ) : x.so_don > 0 && <><Dong ten="Khách đã trả" tien={x.khach_tra} /><Dong ten="Đã tặng khách" tien={x.da_giam} /><div className="mn-nho">Tính 90 ngày qua, không gồm phí giao, đã trừ tiền hoàn. Chương trình và voucher không theo giờ nên không so trước, sau.</div></>}
          </div>
        </>
      )}
    </div>
  );
}

export default function KhuyenMai() {
  const [d, setD] = useState(null);
  const [loi, setLoi] = useState(null);
  const [dang, setDang] = useState(false);
  const luot = useRef(0), ma = useRef('');
  const tai = async () => {
    const l = ++luot.current;
    setLoi(null); setDang(true);
    try { const r = await reportsApi.khuyenMai(ma.current); if (l === luot.current) setD(r); } catch (e) { console.error(e); if (l === luot.current) setLoi({ code: e.code, message: `Chưa tải được phần khuyến mãi: ${lyDoLoi(e)}` }); } finally { if (l === luot.current) setDang(false); }
  };
  useEffect(() => { tai(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (loi) return <ThuLai loi={loi} onThuLai={tai} />;
  return d ? <TheKhuyenMai d={d} dang={dang} chon={(m) => { ma.current = m; tai(); }} /> : <div className="card mb-2"><div className="card-title">Khuyến mãi có hiệu quả không?</div><div className="mn-nho">Đang tải…</div></div>;
}
