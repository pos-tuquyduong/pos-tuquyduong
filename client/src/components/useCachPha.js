// HUONG-DAN-PHA-1 — tải danh sách cách pha MỘT lần khi màn mở (GET /kho/cach-pha: món đang bán có cách pha + lượng nguyên liệu đọc từ công thức).
// Tải lỗi (mạng, nâng cấp kho hỏng, không quyền) → danh sách rỗng = không nút; màn bán hàng vẫn chạy bình thường.
import { useState, useEffect } from 'react';
import { api } from '../utils/api';

/** theoId(id) / theoTen(ten) → món { id, ten, buoc[], dong[] } hoặc null. Gọi MỘT lần ở màn cha, đừng gọi trong khung mở / đóng liên tục. */
export function useCachPha() {
  const [ds, setDs] = useState([]);
  useEffect(() => {
    let con = true;
    // CHỦ Ý nuốt lỗi: cách pha chỉ là phụ — không được báo lỗi đè lên màn đang bán (api.js đã ghi console)
    api.get('/kho/cach-pha').then((r) => { if (con) setDs(r.mon || []); }).catch(() => {});
    return () => { con = false; };
  }, []);
  return { ds, theoId: (id) => ds.find((m) => m.id === Number(id)) || null, theoTen: (ten) => ds.find((m) => m.ten === ten) || null };
}
