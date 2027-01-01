/** KHO-GON-3: một lần lưu ở các màn Cài đặt kho — khoá nút, báo kết quả, tải lại số máy chủ giữ. Trả [đang lưu, ghi(lam, viec, xong) → true khi lưu được]. */
import { useState } from 'react';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';

export default function useGhiKho(tai) {
  const [dang, setDang] = useState(false);
  const ghi = async (lam, viec, xong) => {
    setDang(true);
    try { await lam(); baoXong(xong); await tai(); return true; } catch (e) { baoLoiTu(viec, e); return false; } finally { setDang(false); }
  };
  return [dang, ghi];
}
