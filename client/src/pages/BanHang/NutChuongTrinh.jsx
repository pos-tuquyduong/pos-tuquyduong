/**
 * CT-1c — hàng nút chương trình đặc biệt trên thực đơn (bản mẫu hangCt()): mỗi chương trình đang chạy một nút ảnh + tên; không có → không vẽ gì.
 * Bấm → chương trình cần giấy thì hỏi "Đã xem <giấy tờ>?" rồi mới bật; bấm nút đang bật = bỏ. `lyDo` khác rỗng → nút mờ + một câu lý do.
 */
import { useState } from 'react';
import { AnhTab, BieuTuongThe } from './AnhMon';

export default function NutChuongTrinh({ ds, dang, lyDo, onBat, onBo }) {
  const [hoiId, setHoiId] = useState(null);   // chương trình đang hỏi giấy tờ
  // Chương trình đang bật mà chủ quán vừa tắt: nút vẫn còn để bỏ được (máy chủ trả CT_KHONG_HOP_LE, giỏ không thu được)
  const hien = dang && !ds.some((c) => c.id === dang.id) ? [...ds, dang] : ds;
  if (!hien.length) return null;
  const hoi = !lyDo && hien.find((c) => c.id === hoiId);
  const bam = (c) => {
    setHoiId(null);
    if (dang?.id === c.id) onBo();
    else if (c.can_xem_giay_to) setHoiId(c.id);
    else onBat({ ...c, da_xem: false });
  };
  return (
    <div className="bh-ct">
      <div className="bh-hang-tren">
        {hien.map((c) => (
          <button key={c.id} className={`bh-tab bh-tab-co-ic${dang?.id === c.id ? ' bh-chon' : ''}`} disabled={!!lyDo && dang?.id !== c.id} aria-pressed={dang?.id === c.id} onClick={() => bam(c)}>
            <i className="bh-tab-ic"><AnhTab anh={c.anh}><BieuTuongThe loai="ct" co={18} /></AnhTab></i>{c.ten}{dang?.id === c.id && <small>bấm để bỏ</small>}
          </button>
        ))}
      </div>
      {lyDo && <div className="bh-ghi-chu-ngu">{lyDo}</div>}
      {hoi && (
        <div className="bh-ct-hoi">
          <b>Đã xem {hoi.giay_to || 'giấy tờ'}?</b>
          <button className="bh-nut-nho" onClick={() => setHoiId(null)}>Chưa</button>
          <button className="bh-nut" onClick={() => { setHoiId(null); onBat({ ...hoi, da_xem: true }); }}>Đã xem</button>
        </div>
      )}
    </div>
  );
}
