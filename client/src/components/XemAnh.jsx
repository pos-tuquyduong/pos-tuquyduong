/**
 * ANH-XEM-1 — MỘT khuôn xem ảnh to cho mọi ảnh ở màn quản lý (món, thẻ / hạng / gói / quà / nhóm, nguyên liệu, hoá đơn phiếu kho, nhu cầu, logo).
 *  - XemAnh: hộp nền tối, ảnh vừa màn (≤ 96vw × 85vh, giữ tỉ lệ), tên ảnh, nút "Tải ảnh về"; đóng bằng ✕, bấm nền, phím Esc.
 *  - BamXemAnh: bọc ảnh nhỏ thành nút mở hộp; chưa có ảnh → trả nguyên hình mặc định, không bấm được. Không nổi bọt lên thẻ cha.
 *  - NutTaiAnh: tải đúng bản máy chủ đang lưu (utils/anh.js). `layTep` = api.taiTep do màn đưa vào — tệp này KHÔNG nhập utils/api (xem utils/anh.js).
 * Chỉ dùng useState / useEffect: các bài thử cũ dựng màn bằng React giả không có useId / useLayoutEffect / useCallback.
 * Hộp vẽ thẳng vào document.body (createPortal): vẽ tại chỗ thì khối cha ăn vào hộp — luật `.kho-anh-hd img` ép ảnh 84 px, hàng đang tắt
 * (opacity 0.5) làm mờ hộp và nhốt z-index để thanh dưới đè lên (soát vòng 1–2). Bấm trong hộp vẫn nổi bọt theo cây React → mọi nút đều chặn.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { taiAnhVe, taiDuoc } from '../utils/anh.js';
import { baoLoiTu } from './thongBaoKho.js';

export function NutTaiAnh({ anh, tenTep, layTep, nho }) {
  const [dang, setDang] = useState(false);
  if (!taiDuoc(anh, layTep)) return null;
  const tai = async (e) => {
    if (e) e.stopPropagation();
    if (dang) return;
    setDang(true);
    try { await taiAnhVe(anh, tenTep, layTep); } catch (err) { baoLoiTu('tải ảnh về', err); } finally { setDang(false); }
  };
  return <button type="button" className={`btn btn-outline${nho ? ' nc-nho' : ''}`} disabled={dang} onClick={tai}>{dang ? 'Đang tải…' : 'Tải ảnh về'}</button>;
}

export default function XemAnh({ anh, ten, tenTep, layTep, onDong }) {
  useEffect(() => {
    const phim = (e) => { if (e.key === 'Escape') onDong(); };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, [onDong]);
  const dong = (e) => { e.stopPropagation(); onDong(); };
  const hopXem = (
    <div className="xem-anh-nen" role="dialog" aria-label={ten} onClick={dong}>
      <div className="xem-anh-hop" onClick={(e) => e.stopPropagation()}>
        <div className="xem-anh-dau"><b>{ten}</b><button type="button" className="xem-anh-dong" aria-label="Đóng" onClick={dong}>✕</button></div>
        <img src={anh} alt={ten} />
        <NutTaiAnh anh={anh} tenTep={tenTep || ten} layTep={layTep} />
      </div>
    </div>
  );
  return createPortal(hopXem, document.body);
}

export function BamXemAnh({ anh, ten, tenTep, layTep, style, children }) {
  const [mo, setMo] = useState(false);
  if (!anh) return children;
  return (
    <>
      <button type="button" className="xem-anh-nut" style={style} aria-label={`Xem to: ${ten}`} onClick={(e) => { e.stopPropagation(); setMo(true); }}>{children}</button>
      {mo && <XemAnh anh={anh} ten={ten} tenTep={tenTep} layTep={layTep} onDong={() => setMo(false)} />}
    </>
  );
}
