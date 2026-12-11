// DON-GOP-1 / HUONG-DAN-PHA-1 — nút "Cách pha" cạnh một dòng món trong chi tiết đơn: CHỈ đơn App còn chờ pha (đã xong / đã huỷ / đơn quầy → không nút).
// KHÔNG tự tải (màn cha Orders.jsx tải danh sách cách pha MỘT lần rồi đưa vào) — mỗi lần mở chi tiết không gọi máy chủ. Khớp theo TÊN món (chi tiết đơn không mang id món của cách pha).
import { NutCachPha } from '../../components/CachPha';
import { dangCho } from './donGop.js';

export default function NutCachPhaDon({ don, ten, cachPha }) {
  // CO-LY-1: dòng đơn "Trà (L)" — không khớp tên thì thử bỏ hậu tố cỡ (tên ngắn cỡ ≤ 3 ký tự, máy chủ coLy.js)
  const mon = don?.nguon === 'app' && dangCho(don) ? cachPha?.theoTen(ten) || cachPha?.theoTen(String(ten || '').replace(/ \([^()]{1,3}\)$/, '')) : null;
  return <NutCachPha mon={mon} />;
}
