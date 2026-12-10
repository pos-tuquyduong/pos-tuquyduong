/**
 * DON-GOP-1 — dữ liệu cho mục "📦 Đơn" của quầy (GET /api/pos/orders): nhận ra đơn App / đơn giao + bước hiện tại, và đơn App / giao CHƯA XONG của ngày trước.
 * KHÔNG phép tính tiền, KHÔNG đổi trạng thái — chỉ ĐỌC những gì POS đã ghi (pos_don_app.tien_trinh_quay, pos_giao_chuyen.trang_thai).
 * - ganThongTinDon: HAI truy vấn cho cả trang (không N+1). Đơn App nối đơn thật qua pos_phien_thanh_toan.order_id ↔ pos_don_app.phien_id (như donApp.js).
 * - Đơn giao (App lẫn quầy): bước LẤY TỪ thẻ giao (tien_trinh_quay của đơn App giao dừng ở 'dang_lam' mãi — giaoHang.nhanDon), nên đơn có thẻ giao
 *   KHÔNG tính theo tien_trinh_quay ở donChoTuTruoc.
 * - Chữ trạng thái thẻ giao dùng chung GIAO_APP của donApp.js (cùng tiếng với App KH). Nạp lười (require trong hàm): donApp.js nạp orders.js, orders.js nạp file này.
 */
const { query } = require('../database');
const { getNow } = require('./helpers');
const { sqlDonNap } = require('./viKhach');

/** Cột "là đơn nạp / gift" (không là doanh thu) — cùng vị từ sqlDonNap với thống kê của GET /orders. `bi` = bí danh bảng pos_orders. */
const COT_DON_NAP = (bi) => `(${sqlDonNap(bi)}) AS la_don_nap`;
const TRANG_THAI_GIAO_XONG = "('xong', 'da_dong', 'huy')";   // thẻ giao hết việc; giao_loi CHƯA hết (đang chờ đóng thẻ)
/** Cột "món + ghi chú ly" của một đơn ("2× Cà phê sữa (ít đá), 1× Bạc xỉu"): chỉ dòng món cha (topping con xem ở chi tiết). `bi` = bí danh bảng pos_orders. */
const COT_MON = (bi) => `(SELECT GROUP_CONCAT(mon, ', ') FROM (SELECT quantity || '× ' || COALESCE(NULLIF(product_name, ''), product_code, '')
    || CASE WHEN COALESCE(notes, '') <> '' THEN ' (' || notes || ')' ELSE '' END AS mon FROM pos_order_items WHERE order_id = ${bi}.id AND dong_cha_id IS NULL ORDER BY id)) AS mon_tom`;
const TRAN_DON_CHO_CU = 200;

const marks = (ids) => ids.map(() => '?').join(',');

const { conPhut } = require('../viec/tinh');
/** Cách huỷ nhánh hoan_ngoai_may + yêu cầu đang chờ (id, còn n phút) — chỉ nhánh đó mới có lối "Gửi chủ quán duyệt". */
const denYeuCau = (k, y) => (k?.cach === 'hoan_ngoai_may' && y ? { ...k, yeu_cau: y } : k);
/** Gắn vào mỗi đơn của `orders`: nguon ('app' | 'quay'), app_id, ma_app, tien_trinh_quay, nguoi_lam, luc_lam, nguoi_xong, luc_xong, giao (null | khối trắng; giao.dong = thẻ giao lỗi đã đóng;
 *  HUY-LIEN-2: giao.cach_huy = giaoHang.cachHuyDon theo vai trò `user` — hộp Huỷ đơn mở đúng nhánh). Sửa tại chỗ. */
async function ganThongTinDon(orders, user = null) {
  const { GIAO_APP, CO_TAI_XE } = require('./donApp');
  const { cachHuyDon, docCaiDatHuy } = require('./giaoHang');
  if (!orders.length) return orders;
  const ids = orders.map((o) => o.id);
  const app = new Map();
  for (const a of await query(`SELECT p.order_id, a.id AS app_id, a.ma AS ma_app, a.tien_trinh_quay, a.nguoi_lam, a.luc_lam, a.nguoi_xong, a.luc_xong
      FROM pos_phien_thanh_toan p JOIN pos_don_app a ON a.phien_id = p.id WHERE p.trang_thai = 'da_thu' AND p.order_id IN (${marks(ids)})`, ids)) app.set(a.order_id, a);
  const giao = new Map();
  for (const c of await query(`SELECT order_id, trang_thai, dia_chi, ten_nhan, sdt_nhan, tai_xe_ten, tai_xe_sdt, tai_xe_bien_so, nhan_luc, goi_luc, co_xe_luc,
      lay_hang_luc, xong_luc, huy_luc, loi FROM pos_giao_chuyen WHERE order_id IN (${marks(ids)})`, ids)) giao.set(c.order_id, c);
  // HUY-LIEN-2 B6: ai tự huỷ đơn giao khách chưa tài khoản (Cài đặt việc) + yêu cầu "Gửi chủ quán duyệt" đang chờ của đơn → hộp hiện "Đã gửi, chờ duyệt"
  const cd = giao.size ? await docCaiDatHuy({ query }) : null;
  const luc = getNow();
  const cho = new Map();
  if (giao.size) {
    for (const y of await query(`SELECT id, doi_tuong_id, het_han FROM pos_yeu_cau WHERE loai = 'huy_hoan_ngoai_may' AND trang_thai = 'cho' AND het_han > ?
      AND doi_tuong_id IN (${marks(ids)})`, [luc, ...ids])) cho.set(Number(y.doi_tuong_id), { id: Number(y.id), con_phut: conPhut(y.het_han, luc) });
  }
  for (const o of orders) {
    const a = app.get(o.id), c = giao.get(o.id);
    o.nguon = a ? 'app' : 'quay';
    o.app_id = a?.app_id ?? null; o.ma_app = a?.ma_app ?? null; o.tien_trinh_quay = a ? a.tien_trinh_quay : null;
    o.nguoi_lam = a?.nguoi_lam ?? null; o.luc_lam = a?.luc_lam ?? null; o.nguoi_xong = a?.nguoi_xong ?? null; o.luc_xong = a?.luc_xong ?? null;
    o.giao = c ? {
      buoc: GIAO_APP[c.trang_thai] ?? null, dong: c.trang_thai === 'da_dong', dia_chi: c.dia_chi, ten_nhan: c.ten_nhan, sdt_nhan: c.sdt_nhan, loi: c.loi || null,
      tai_xe: CO_TAI_XE.includes(c.trang_thai) && (c.tai_xe_ten || c.tai_xe_sdt) ? { ten: c.tai_xe_ten, sdt: c.tai_xe_sdt, bien_so: c.tai_xe_bien_so } : null,
      moc: { nhan_luc: c.nhan_luc, goi_luc: c.goi_luc, co_xe_luc: c.co_xe_luc, lay_hang_luc: c.lay_hang_luc, xong_luc: c.xong_luc, huy_luc: c.huy_luc },
      cach_huy: denYeuCau(cachHuyDon(o, c, user, cd), cho.get(Number(o.id))),
    } : null;
  }
  return orders;
}

/** Đơn App (đến lấy) chưa 'xong' + đơn có thẻ giao chưa hết việc, tạo TRƯỚC `tuNgay` (YYYY-MM-DD), chưa huỷ / hoàn — để "Hôm nay" không giấu đơn đang chờ. Mới nhất trước. */
async function donChoTuTruoc(tuNgay) {
  const ds = await query(`SELECT o.*, (SELECT COUNT(*) FROM pos_order_items WHERE order_id = o.id AND dong_cha_id IS NULL) AS item_count, ${COT_DON_NAP('o')}, ${COT_MON('o')}
    FROM pos_orders o WHERE DATE(o.created_at) < ? AND o.status NOT IN ('cancelled', 'refunded') AND (
      o.id IN (SELECT c.order_id FROM pos_giao_chuyen c WHERE c.trang_thai NOT IN ${TRANG_THAI_GIAO_XONG})
      OR (o.id NOT IN (SELECT order_id FROM pos_giao_chuyen) AND o.id IN (SELECT p.order_id FROM pos_phien_thanh_toan p JOIN pos_don_app a ON a.phien_id = p.id
        WHERE p.trang_thai = 'da_thu' AND a.tien_trinh_quay <> 'xong')))
    ORDER BY o.created_at DESC LIMIT ${TRAN_DON_CHO_CU}`, [tuNgay]);
  for (const o of ds) o.tu_truoc = true;
  return ds;
}

module.exports = { ganThongTinDon, donChoTuTruoc, COT_DON_NAP, COT_MON };
