/**
 * QUAN-TT-1 — đăng ký "còn thay đổi chưa lưu" cho một khối có nút Lưu riêng (không dùng thanh ThanhLuu):
 *  - ghi sổ thayDoiKho → đổi tab Kho, nút lui món, nút ← (NutLui), đổi thẻ Cài đặt hỏi bằng HopHoi (lời: utils/chuaLuu.js hoiBo);
 *  - đóng / tải lại trang → hộp beforeunload của trình duyệt (không vẽ được hộp riêng).
 */
import { useEffect } from 'react';
import { datChuaLuu } from './thayDoiKho.js';

export function useChuaLuu(id, coDoi) {
  useEffect(() => {
    datChuaLuu(id, coDoi);
    const chan = (e) => { e.preventDefault(); e.returnValue = ''; };
    const coTrang = coDoi && typeof window !== 'undefined';   // ngoài trình duyệt (bài thử dựng màn bằng node) không có window
    if (coTrang) window.addEventListener('beforeunload', chan);
    return () => { datChuaLuu(id, false); if (coTrang) window.removeEventListener('beforeunload', chan); };
  }, [id, coDoi]);
}
