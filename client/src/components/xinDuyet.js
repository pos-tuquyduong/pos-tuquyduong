// CAN-DUYET-2 — nút của các việc cần PIN (Điều chỉnh ví · Cấp / thu hồi Kim Cương · Huỷ gift card · Tặng điểm / voucher — TANG-TAY-1) hỏi máy chủ
// "người này làm bằng cách nào": 'pin' (chủ quán) · 'mat_khau' (nhãn cũ = quản lý tự xác nhận khi loại cài "Quản lý hoặc chủ quán", tặng: khi có ô
// quyền — nay bằng PIN duyệt, QUYEN-THEM-1) · 'xin' (gửi chủ quán duyệt).
// Máy chủ tính bằng CÙNG hàm với chỗ nó kiểm (server/viec/tinh.js cachLam) — màn chỉ hiển thị, máy chủ vẫn chặn.
import { useState, useEffect } from 'react';
import { api, viecApi } from '../utils/api';
import { baoXong } from './thongBaoKho.js';

const GIU_MS = 30000;   // một lần đọc tom-tat dùng chung cho mọi nút trong 30 giây (mở một khách có 3 nút — không gọi 3 lần)
let docChung = null;   // { luc, tk, hua } — tk: người đăng nhập (đổi người trong 30 giây thì đọc lại)
const docCachLam = () => {
  const tk = api.getToken();
  if (!docChung || docChung.tk !== tk || Date.now() - docChung.luc > GIU_MS) {
    const hua = viecApi.tomTat().then((t) => t.cach_lam || {});
    hua.catch(() => { if (docChung?.hua === hua) docChung = null; });   // lỗi: không giữ — lần mở sau đọc lại
    docChung = { luc: Date.now(), tk, hua };
  }
  return docChung.hua;
};

/** Cách làm của người đang đăng nhập cho `loai` (null khi chưa đọc được — nút cũ theo quyền như trước). */
export function useCachLam(loai) {
  const [cach, setCach] = useState(null);
  useEffect(() => {
    let song = true;
    docCachLam().then((c) => { if (song) setCach(c[loai] || null); })
      .catch(() => { /* không đọc được: giữ null — nút cũ hiện theo quyền như trước, máy chủ vẫn kiểm */ });
    return () => { song = false; };
  }, [loai]);
  return cach;
}

/** Gửi chủ quán duyệt — một đối tượng một yêu cầu chờ: bấm lại / người khác đã xin thì báo "đang chờ", không tạo thêm. Lỗi ném cho nơi gọi. */
export async function guiXin(loai, du) {
  const r = await viecApi.xin(loai, du);
  const moTa = r.yeu_cau?.mo_ta || r.yeu_cau?.ten_loai || '';
  // QUYEN-THEM-1 luật 12: đã chọn người duyệt (du.nguoi_duyet — HopGuiDuyet) thì không nói "chủ quán"
  baoXong(r.moi ? `Đã gửi ${du?.nguoi_duyet ? 'yêu cầu' : 'chủ quán'} duyệt: ${moTa}` : `Đã có yêu cầu đang chờ duyệt: ${moTa} — không gửi thêm`);
  return r;
}

/** Quản lý làm thẳng bằng PIN duyệt (loại cài "Quản lý hoặc chủ quán") — qua ghiTien: bấm lại sau mất mạng không ghi hai lần.
 *  Trả kết quả máy chủ (`trung` = lệnh đã làm từ lần bấm trước) — nơi gọi báo theo luật CHONG-TRUNG-1 Câu 4. Lỗi ném cho ô PIN duyệt (HoiPin matKhau). */
export function lamBangMatKhau(loai, du, pinDuyet) {
  return viecApi.lamThang(loai, { ...du, pin_duyet: pinDuyet });
}
