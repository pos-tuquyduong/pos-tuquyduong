/**
 * Nội dung lúc rảnh: chạy vòng các "trang" quán đã cài (cách chia trang ở chiaTrang.js). Trang "Thực đơn" (MAN-KHACH-MENU-1): lưới ô món
 * 4 × 2 (ngang) / 2 × 4 (dọc), mỗi ô ảnh · tên · giá; chưa có ảnh hoặc ảnh lỗi → khung kem + chữ cái đầu. Trang "ảnh" chờ KH-SP-2: chưa vẽ.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { qrSvg } from '../../utils/veQr';
import { dungDanhSach } from './chiaTrang';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const chuCaiDau = (ten) => Array.from(String(ten).trim())[0]?.toLocaleUpperCase('vi') || '';

/** Một ô món. Ảnh lỗi / mạng chậm không vỡ trang: onError → chữ cái đầu (ảnh tải lười). */
function OMon({ m }) {
  const [hong, setHong] = useState(false);
  return (
    <div className="mk-mon">
      <div className="mk-mon-anh">
        {m.anh && !hong ? <img src={m.anh} alt="" loading="lazy" onError={() => setHong(true)} /> : <span className="mk-mon-chu">{chuCaiDau(m.ten)}</span>}
      </div>
      <div className="mk-mon-ten">{m.ten}</div>
      <div className="mk-mon-gia">{vnd(m.gia)}</div>
    </div>
  );
}

export default function TrangRanh({ nd }) {
  const ds = useMemo(() => dungDanhSach(nd), [nd]);
  const [i, setI] = useState(0);
  const cur = ds.length ? ds[i % ds.length] : null;
  // Hẹn giờ chỉ phụ thuộc số thứ tự trang (i) — nội dung làm mới mỗi phút KHÔNG được đặt lại đồng hồ (trang ≥ 60 giây từng đứng yên).
  const giayRef = useRef(0);
  giayRef.current = cur ? cur.giay : 0;
  const coTrang = !!cur;
  useEffect(() => {
    if (!coTrang) return undefined;
    const h = setTimeout(() => setI((n) => n + 1), giayRef.current * 1000);
    return () => clearTimeout(h);
  }, [coTrang, i]);
  const svgApp = useMemo(() => (cur?.dia_chi ? qrSvg(cur.dia_chi) : ''), [cur?.dia_chi]);

  if (!cur) return <div className="mk-giua"><div className="mk-to">Xin chào quý khách</div></div>;
  return (
    <div className={cur.loai === 'menu' ? 'mk-trang mk-trang-menu' : 'mk-trang'} key={i}>
      {cur.loai === 'menu' && (
        <>
          <div className="mk-to">{cur.nhom || 'Thực đơn'}</div>
          <div className="mk-luoi">{cur.mon.map((m) => <OMon key={`${m.ten}|${m.anh || ''}`} m={m} />)}</div>
        </>
      )}
      {cur.loai === 'flash' && (
        <div className="mk-giua">
          <div className="mk-to">Giờ vàng — giảm {cur.flash.phan_tram}%</div>
          {cur.flash.mon.length > 0 && <div className="mk-vua">{cur.flash.mon.join(' · ')}</div>}
          {cur.flash.den && <div className="mk-vua mk-mo">Đến {cur.flash.den}</div>}
        </div>
      )}
      {cur.loai === 'qr_app' && (
        <div className="mk-giua">
          <div className="mk-to">{cur.tieu_de || 'Tải ứng dụng — tích điểm, nhận ưu đãi'}</div>
          {svgApp && <div className="mk-qr-app" dangerouslySetInnerHTML={{ __html: svgApp }} />}
          {cur.noi_dung && <div className="mk-vua mk-mo">{cur.noi_dung}</div>}
        </div>
      )}
      {cur.loai === 'chu' && (
        <div className="mk-giua">
          {cur.tieu_de && <div className="mk-to">{cur.tieu_de}</div>}
          {cur.noi_dung && <div className="mk-vua" style={{ whiteSpace: 'pre-line' }}>{cur.noi_dung}</div>}
        </div>
      )}
    </div>
  );
}
