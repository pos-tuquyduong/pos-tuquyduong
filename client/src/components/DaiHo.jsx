/**
 * DONVI-1b — trong khu dải trên cùng (Layout): nghe nhịp quầy (components/hoQuay.js) → đặt tông của hộ đang bán lên <html> (tong.css), dải tên hộ, dải vàng khi
 * chờ đổi quá lâu vì còn giỏ dở. Quán MỘT hộ: không dải, không đặt tông (K5).
 */
import { useState, useEffect } from 'react';
import { chayNhip, cauChoDoi } from './hoQuay';
import { tenDai } from '../utils/tenHo';

/** `chuong` (BH-GON-1): nút 🔔 của màn Bán hàng trên điện thoại — nằm trong dải tên hộ, CSS ẩn ở máy rộng (đã có chuông ở thanh bên). */
export default function DaiHo({ chuong = null }) {
  const [ho, setHo] = useState({ nhieu_ho: false });
  useEffect(() => chayNhip(setHo), []);
  const tong = ho.nhieu_ho ? ho.dang_ban.tong : null;
  useEffect(() => {
    if (!tong) return undefined;
    document.documentElement.dataset.tong = tong;
    return () => { delete document.documentElement.dataset.tong; };
  }, [tong]);
  if (!ho.nhieu_ho) return null;
  const nhac = cauChoDoi(ho);
  return (
    <>
      <div className="dai-ho"><span>{tenDai(ho.dang_ban.ten)}</span>{chuong}</div>
      {nhac && <div className="dai-cho-doi" role="status">{nhac}</div>}
    </>
  );
}
