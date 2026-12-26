/**
 * DONVI-1b — trong khu dải trên cùng (Layout): nghe nhịp quầy (utils/hoQuay.js) → đặt tông của hộ đang bán lên <html> (tong.css), dải tên hộ, dải vàng khi
 * chờ đổi quá lâu vì còn giỏ dở. Quán MỘT hộ: không dải, không đặt tông (K5).
 */
import { useState, useEffect } from 'react';
import { chayNhip, cauChoDoi } from '../utils/hoQuay';
import { tenDai } from '../utils/tenHo';

export default function DaiHo() {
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
      <div className="dai-ho"><span>{tenDai(ho.dang_ban.ten)}</span></div>
      {nhac && <div className="dai-cho-doi" role="status">{nhac}</div>}
    </>
  );
}
