/**
 * GIAM-DOT-1 — dòng "Giảm theo đợt" của màn Đối soát (DoiSoat.jsx). HÀM THUẦN (bài thử cong_cu/thu_GIAMDOT1.js D2).
 * ds = tongHop().dot của máy chủ: [{ dot_id, ten, so_tien, so_dong }] — tên đợt LÚC bán; không đợt → [] (màn không vẽ thẻ).
 * CT-1b: dongCt(tongHop().ct) — mỗi chương trình đặc biệt một dòng (tên lúc bán): số đơn, đã miễn, đã giảm; không đơn → [] (không vẽ thẻ).
 * DIEM-HESO-3: dongDiemHeSo(tongHop().diem_he_so) — một dòng gộp điểm phát ra nhờ hệ số món / đợt nhân điểm (ước); 0 đơn / thiếu → '' (không vẽ).
 */
import { dinhDangSo } from '../utils/hoaDon.js';   // LOI-NHO-1 C: số điểm "1.250" (đuôi .js: bài thử nạp thẳng bằng Node)
const tien = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
export const dongDot = (ds) => (ds || []).map((d) => `${d.ten} — ${tien(d.so_tien)} (${d.so_dong} dòng)`);
export const dongCt = (ds) => (ds || []).map((d) => `${d.ten} — ${d.so_don} đơn · đã miễn ${tien(d.tien_mien)} · đã giảm ${tien(d.tien_giam)}`);
export const dongDiemHeSo = (x) => (Number(x?.so_don) > 0 ? `Điểm nhờ hệ số / đợt (ước): ~${dinhDangSo(x.diem_uoc)} điểm · ${x.so_don} đơn` : '');
