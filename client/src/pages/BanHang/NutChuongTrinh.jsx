/**
 * CT-1c — nút chương trình đặc biệt trên thực đơn (bản mẫu hangCt()): mỗi chương trình đang chạy một nút ảnh + tên; không có → không vẽ gì.
 * BH-GON-1 (chủ quán 29.12): nút nằm CÙNG HÀNG với nhóm món, kéo ngang để tìm — thành phần này vẽ cả hàng: `children` = nút nhóm món, rồi nút chương trình, rồi `sau`
 * (Nạp tiền, Gift card, Thẻ). Chương trình ĐANG BẬT đứng đầu hàng để luôn thấy và bỏ được. Câu lý do, câu hỏi giấy tờ hiện dưới hàng.
 * Bấm → chương trình cần giấy thì hỏi "Đã xem <giấy tờ>?" rồi mới bật; bấm nút đang bật = bỏ. `lyDo` khác rỗng → nút mờ + một câu lý do.
 */
import { useEffect, useRef, useState } from 'react';
import { AnhTab, BieuTuongThe } from './AnhMon';

export default function NutChuongTrinh({ ds, dang, lyDo, onBat, onBo, nhom, children = null, sau = null }) {
  const [hoiId, setHoiId] = useState(null);   // chương trình đang hỏi giấy tờ
  // Chương trình đang bật mà chủ quán vừa tắt: nút vẫn còn để bỏ được (máy chủ trả CT_KHONG_HOP_LE, giỏ không thu được)
  const hien = dang && !ds.some((c) => c.id === dang.id) ? [...ds, dang] : ds;
  const hang = useRef(null);
  const dangId = dang?.id;
  useEffect(() => { hang.current?.querySelector('.bh-chon:not(.bh-tab-ct)')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); }, [nhom]);   // nhóm đang chọn nằm ngoài mép (vd từ tab Khách bấm "Nạp tiền") → kéo hàng cho thấy đủ nút
  useEffect(() => { if (dangId && hang.current) hang.current.scrollLeft = 0; }, [dangId]);   // vừa bật: nút nhảy lên đầu hàng → kéo hàng về đầu cho thấy nút
  if (!hien.length && !children && !sau) return null;
  const hoi = !lyDo && hien.find((c) => c.id === hoiId);
  const bam = (c) => {
    setHoiId(null);
    if (dang?.id === c.id) onBo();
    else if (c.can_xem_giay_to) setHoiId(c.id);
    else onBat({ ...c, da_xem: false });
  };
  const nut = (c) => (
    <button key={c.id} className={`bh-tab bh-tab-co-ic bh-tab-ct${dangId === c.id ? ' bh-chon' : ''}`} disabled={!!lyDo && dangId !== c.id} aria-pressed={dangId === c.id} onClick={() => bam(c)}>
      <i className="bh-tab-ic"><AnhTab anh={c.anh}><BieuTuongThe loai="ct" co={18} /></AnhTab></i>{c.ten}{dangId === c.id && <small>bấm để bỏ</small>}
    </button>
  );
  return (
    <div className="bh-ct">
      <div className="bh-hang-tren" ref={hang}>
        {hien.filter((c) => c.id === dangId).map(nut)}
        {children}
        {hien.filter((c) => c.id !== dangId).map(nut)}
        {sau}
      </div>
      {lyDo && hien.length > 0 && <div className="bh-ghi-chu-ngu">{lyDo}</div>}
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
