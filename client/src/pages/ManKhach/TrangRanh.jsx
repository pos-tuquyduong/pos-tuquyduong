/**
 * Nội dung lúc rảnh: chạy vòng các "trang" quán đã cài (cách chia trang ở chiaTrang.js). Trang "Thực đơn" (MAN-KHACH-MENU-1): lưới ô món
 * 4 × 2 (ngang) / 2 × 4 (dọc), mỗi ô ảnh · tên · giá; chưa có ảnh hoặc ảnh lỗi → khung kem + chữ cái đầu.
 * AO-MANKHACH-1: có áo → trang chào dịp lễ + hình góc và màu tiêu đề ở trang Thực đơn (AoDip.jsx); trang khác, lúc thu tiền giữ nguyên.
 * MANKHACH-2a: trang "ảnh" (hiện trọn ảnh trên nền tối) và "video" (khung YouTube nhúng, LUÔN TẮT TIẾNG, dựng từ MÃ video — không nhận link thô).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { qrSvg } from '../../utils/veQr';
import { dungDanhSach, chuCaiDau } from './chiaTrang';
import { TrangChao, HinhGoc } from './AoDip';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const duongVideo = (ma) => `https://www.youtube-nocookie.com/embed/${ma}?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist=${ma}&rel=0&modestbranding=1`;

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

/** Ảnh danh sách phát: lỗi tải / mạng chậm không vỡ trang — hiện nền tối rồi sang trang kế theo số giây. */
function AnhPhu({ anh }) {
  const [hong, setHong] = useState(false);
  return hong ? null : <img className="mk-phu-anh" src={anh} alt="" onError={() => setHong(true)} />;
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
    <div className={cur.loai === 'menu' ? 'mk-trang mk-trang-menu' : cur.loai === 'anh' || cur.loai === 'video' ? 'mk-trang mk-trang-phu' : cur.loai === 'chao' ? 'mk-trang mk-trang-chao' : 'mk-trang'} data-ao={nd?.ao?.mau} key={i}>
      {cur.loai === 'chao' && <TrangChao ao={cur.ao} tenQuan={nd.ten_quan} />}
      {cur.loai === 'menu' && (
        <>
          <HinhGoc ao={nd?.ao} />
          <div className="mk-to">{cur.nhom || 'Thực đơn'}</div>
          <div className="mk-luoi">{cur.mon.map((m) => <OMon key={`${m.ten}|${m.anh || ''}`} m={m} />)}</div>
        </>
      )}
      {cur.loai === 'flash' && (
        <div className="mk-giua">
          <div className="mk-to">Giờ vàng — giảm {cur.flash.cung_muc === false ? 'đến ' : ''}{cur.flash.phan_tram}%</div>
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
      {cur.loai === 'anh' && <AnhPhu anh={cur.anh} />}
      {cur.loai === 'video' && (
        <iframe className="mk-phu-video" src={duongVideo(cur.video)} title="Video của quán" allow="autoplay; encrypted-media"
          sandbox="allow-scripts allow-same-origin allow-presentation" referrerPolicy="strict-origin-when-cross-origin" />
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
