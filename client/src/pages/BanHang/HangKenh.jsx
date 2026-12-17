/**
 * KENH-1a — hàng chip kênh ngay TRÊN ô "Tìm khách" (điện thoại · máy tính bảng · máy tính cùng một chỗ — bản mẫu hangKenh()):
 * [🏪 Tại quầy] [GrabFood] … chỉ kênh ĐANG BẬT; không kênh nào bật → không vẽ gì. Đổi kênh khi giỏ có món → hỏi rồi làm trống giỏ
 * (giá quầy và giá kênh khác nhau).
 */
import { useState } from 'react';

const MAU_QUAY = '#475569';

export default function HangKenh({ ds, chon, coGio, onDoi }) {
  const [hoi, setHoi] = useState(null);   // id kênh định đổi sang (0 = Tại quầy) khi giỏ có món
  if (!ds.length) return null;
  const cham = (id) => {
    if ((chon || 0) === id) { setHoi(null); return; }
    if (coGio) { setHoi(id); return; }
    onDoi(id || null);
  };
  const chip = (id, ten, mau) => {
    const on = (chon || 0) === id;
    return (
      <button key={id} className="bh-chip" onClick={() => cham(id)}
        style={{ borderColor: mau, background: on ? mau : undefined, color: on ? '#fff' : mau, fontWeight: 700 }}>{ten}</button>
    );
  };
  const tenHoi = hoi ? ds.find((k) => k.id === hoi)?.ten : 'Tại quầy';
  return (
    <div style={{ padding: '0.4rem 0.6rem 0' }}>
      <div className="bh-chip-hang">{chip(0, '🏪 Tại quầy', MAU_QUAY)}{ds.map((k) => chip(k.id, k.ten, k.mau))}</div>
      {hoi != null && (
        <div className="bh-ghi-chu-ngu" style={{ marginTop: 4 }}>
          Đổi sang <b>{tenHoi}</b> sẽ làm trống giỏ (giá quầy và giá kênh khác nhau).{' '}
          <button className="bh-nut-nho" onClick={() => { const id = hoi; setHoi(null); onDoi(id || null); }}>Đổi</button>{' '}
          <button className="bh-nut-nho" onClick={() => setHoi(null)}>Thôi</button>
        </div>
      )}
    </div>
  );
}
