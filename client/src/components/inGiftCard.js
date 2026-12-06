/**
 * QUA-TANG-1 · M5 — in phiếu gift card qua hộp in của trình duyệt (chủ quán Q4). Dùng lại khung in sẵn có (InPhieu.jsx: taiLieuIn + inQuaIframe);
 * nội dung tờ ở phieuGiftCard.js (thuần). Mã ĐẦY ĐỦ chỉ có ở kết quả POST /gift-card/in — máy chủ cộng lần in TRƯỚC khi trả, rồi mới mở hộp in:
 * máy in lỗi không đụng thẻ, in lại được (chỉ thẻ chưa nhập).
 */
import { giftCardApi } from '../utils/api';
import { taiLieuIn, inQuaIframe } from './InPhieu';
import { toGiftCard } from './phieuGiftCard';

export { ngayVn } from './phieuGiftCard';

/** Ghi lần in rồi in các thẻ `ids` (chưa nhập) của ngữ cảnh `ngu` ({ order_id } | { phone }). → số tờ đã đưa ra hộp in. Lỗi máy chủ ném ra cho chỗ gọi báo. */
export async function inGiftCard(ids, ngu, tenQuan = 'Tứ Quý Đường') {
  const r = await giftCardApi.inPhieu(ids, ngu);
  const ds = r.data || [];
  await inQuaIframe(taiLieuIn('Gift card', ds.map((t) => toGiftCard(t, tenQuan)).join(''), '80mm'));
  return ds.length;
}
