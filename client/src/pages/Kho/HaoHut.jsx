/**
 * HAO-HUT-1 — bảng Hao hụt (chủ / quản lý): 7 ngày / 30 ngày / khoảng ngày → mỗi nguyên liệu: đã dùng · hao hụt (đơn vị hiện; thiếu dương, dư âm
 * ghi "dư") · % · tiền theo GIÁ LÚC KIỂM (chốt cũ chưa ghi giá → giá hiện tại, chữ mờ) · số lần vượt mức. Dòng tổng chỉ cộng nguyên liệu có giá.
 * Mọi số do máy chủ tính (GET /kho/hao-hut) — màn chỉ hiện. Điện thoại 390 px: mỗi nguyên liệu một thẻ.
 */
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { so, tien } from './chung';

const NHANH = [[7, '7 ngày'], [30, '30 ngày']];

export default function HaoHut() {
  const [chon, setChon] = useState({ so_ngay: 7 });   // { so_ngay } hoặc { tu, den }
  const [khoang, setKhoang] = useState({ tu: '', den: '' });
  const [dl, setDl] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    const qs = chon.so_ngay ? `so_ngay=${chon.so_ngay}` : `tu=${chon.tu}&den=${chon.den}`;
    setLoi('');
    api.get(`/kho/hao-hut?${qs}`).then(setDl).catch((e) => setLoi(e.message));
  }, [chon]);

  return (
    <div>
      <div className="kho-hang">
        {NHANH.map(([n, ten]) => <button key={n} className={`btn ${chon.so_ngay === n ? 'btn-primary' : 'btn-outline'}`} onClick={() => setChon({ so_ngay: n })}>{ten}</button>)}
      </div>
      <div className="kho-hang">
        <span className="kho-nho">Khoảng ngày</span>
        <input className="input kho-hep" type="date" aria-label="Từ ngày" value={khoang.tu} onChange={(e) => setKhoang({ ...khoang, tu: e.target.value })} />
        <input className="input kho-hep" type="date" aria-label="Đến ngày" value={khoang.den} onChange={(e) => setKhoang({ ...khoang, den: e.target.value })} />
        <button className={`btn ${chon.tu ? 'btn-primary' : 'btn-outline'}`} disabled={!khoang.tu || !khoang.den} onClick={() => setChon({ ...khoang })}>Xem</button>
      </div>
      {loi && <div className="kho-loi">{loi}</div>}
      {!dl ? !loi && <p>Đang tải…</p> : (
        <>
          <p className="kho-nho">Từ {dl.tu} đến {dl.den} · theo các lần kiểm kê cuối ngày. Hao hụt dương = thiếu, âm = dư.</p>
          {!dl.nguyen_lieu.length && <p>Chưa có lần kiểm kê cuối ngày nào trong khoảng này.</p>}
          {dl.nguyen_lieu.map((n) => (
            <div key={n.nguyen_lieu_id} className="kho-the kho-dong" style={{ cursor: 'default' }}>
              <span style={{ flex: '1 1 9rem' }}><b>{n.ten}</b>
                <span className="kho-nho"> · đã dùng {so(n.da_dung)} {n.don_vi}{n.so_lan_vuot > 0 && ` · vượt mức ${n.so_lan_vuot} lần`}</span></span>
              <span>{n.hao_hut < 0 ? `dư ${so(-n.hao_hut)}` : so(n.hao_hut)} {n.don_vi}{n.phan_tram != null && ` (${so(Math.round(n.phan_tram * 10) / 10)}%)`}</span>
              <span style={{ minWidth: '6rem', textAlign: 'right' }}>{n.chua_co_gia ? <span className="kho-nho">chưa có giá</span> : tien(n.tien)}
                {n.gia_hien_tai && <span className="kho-nho"> · giá hiện tại</span>}</span>
            </div>
          ))}
          {dl.nguyen_lieu.length > 0 && (
            <div className="kho-hang"><b style={{ flex: 1 }}>Tổng tiền hao hụt</b><b>{tien(dl.tong_tien)}</b>
              {dl.so_chua_gia > 0 && <span className="kho-nho">({dl.so_chua_gia} nguyên liệu chưa có giá — không tính)</span>}</div>
          )}
        </>
      )}
    </div>
  );
}
