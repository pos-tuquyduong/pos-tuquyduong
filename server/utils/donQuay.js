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
// COMBO-1c: hai mẩu SQL dưới (chữ + bảng) dùng chung với thẻ khách (COT_MON_THE) — một chỗ quyết chữ "Combo (A + B)".
const TEN_COMBO = "COALESCE(MIN(c.ten), 'Combo') || ' (' || GROUP_CONCAT(i.product_name, ' + ') || ')'";
const SL_COMBO = 'COALESCE(MIN(c.so_luong), MIN(i.quantity))';
const TU_COMBO = (bi) => `FROM pos_order_items i LEFT JOIN pos_don_combo c ON c.order_id = i.order_id AND c.combo_so = i.combo_so
    WHERE i.order_id = ${bi}.id AND i.dong_cha_id IS NULL AND i.combo_so IS NOT NULL GROUP BY i.combo_so`;
/** CT-1c: nhãn đơn chương trình đứng trước tên món ("🎓 Học sinh giỏi · 1× Trà") ở màn Đơn + thẻ khách — tên LÚC BÁN; đơn thường: chuỗi rỗng, cột y như cũ. */
const NHAN_CT = (bi) => `COALESCE((SELECT '🎓 ' || ten_ct || ' · ' FROM pos_don_ct WHERE order_id = ${bi}.id), '')`;
/** Cột "món + ghi chú ly" của một đơn ("2× Cà phê sữa (ít đá), 1× Bạc xỉu"): chỉ dòng món cha (topping con xem ở chi tiết). `bi` = bí danh bảng pos_orders. */
// COMBO-1b: các dòng cùng combo_so gom thành MỘT mục "2× Combo Sáng An Lành (Trà + Bánh)" — tên lúc bán ở pos_don_combo.
const COT_MON = (bi) => `${NHAN_CT(bi)} || (SELECT GROUP_CONCAT(mon, ', ') FROM (SELECT id AS vt, quantity || '× ' || COALESCE(NULLIF(product_name, ''), product_code, '')
    || CASE WHEN COALESCE(notes, '') <> '' THEN ' (' || notes || ')' ELSE '' END AS mon FROM pos_order_items WHERE order_id = ${bi}.id AND dong_cha_id IS NULL AND combo_so IS NULL
    UNION ALL SELECT MIN(i.id), ${SL_COMBO} || '× ' || ${TEN_COMBO}
    || CASE WHEN COALESCE(MAX(i.notes), '') <> '' THEN ' (' || MAX(i.notes) || ')' ELSE '' END ${TU_COMBO(bi)} ORDER BY vt)) AS mon_tom`;
/** COMBO-1c — cột "Lịch sử đơn" của thẻ khách ("Trà A ×2, Combo Sáng (Trà + Bánh) ×1"): dòng món lẻ y như trước combo (cả topping), mỗi combo một mục. */
const COT_MON_THE = (bi) => `${NHAN_CT(bi)} || (SELECT GROUP_CONCAT(mon, ', ') FROM (SELECT id AS vt, product_name || ' ×' || quantity AS mon FROM pos_order_items
    WHERE order_id = ${bi}.id AND combo_so IS NULL
    UNION ALL SELECT MIN(i.id), ${TEN_COMBO} || ' ×' || ${SL_COMBO} ${TU_COMBO(bi)} ORDER BY vt)) AS mon_tom_tat`;
/** Cột "số món" của một đơn: dòng món cha, một combo tính là MỘT món (topping không tính). Dùng chung GET /orders và donChoTuTruoc. */
const COT_SO_MON = (bi) => `(SELECT COUNT(DISTINCT COALESCE('c' || combo_so, id)) FROM pos_order_items WHERE order_id = ${bi}.id AND dong_cha_id IS NULL) AS item_count`;
const TRAN_DON_CHO_CU = 200;

const marks = (ids) => ids.map(() => '?').join(',');

const { conPhut, gopCaiDat } = require('../viec/tinh');
/** Cách huỷ nhánh hoan_ngoai_may + yêu cầu đang chờ (id, còn n phút) — chỉ nhánh đó mới có lối "Gửi chủ quán duyệt". */
const denYeuCau = (k, y) => (k?.cach === 'hoan_ngoai_may' && y ? { ...k, yeu_cau: y } : k);
/** Gắn vào mỗi đơn của `orders`: nguon ('app' | 'san' | 'quay'; đơn sàn thêm kenh { ten, tien_to, mau, ma_san }), app_id, ma_app, tien_trinh_quay, nguoi_lam, luc_lam, nguoi_xong, luc_xong, giao (null | khối trắng; giao.dong = thẻ giao lỗi đã đóng;
 *  HUY-LIEN-2: giao.cach_huy = giaoHang.cachHuyDon theo vai trò `user` — hộp Huỷ đơn mở đúng nhánh). Sửa tại chỗ. */
async function ganThongTinDon(orders, user = null) {
  const { GIAO_APP, CO_TAI_XE } = require('./donApp');
  const { cachHuyDon } = require('./giaoHang');
  if (!orders.length) return orders;
  const ids = orders.map((o) => o.id);
  const app = new Map();
  const san = new Map();   // KENH-1a: đơn sàn (dòng pos_don_kenh) — CÙNG câu với đơn App (UNION ALL: cả trang vẫn 2 truy vấn)
  for (const a of await query(`SELECT 'app' AS loai, p.order_id, a.id AS app_id, a.ma AS ma_app, a.tien_trinh_quay, a.nguoi_lam, a.luc_lam, a.nguoi_xong, a.luc_xong,
      NULL AS kenh_ten, NULL AS tien_to, NULL AS mau, NULL AS ma_san
      FROM pos_phien_thanh_toan p JOIN pos_don_app a ON a.phien_id = p.id WHERE p.trang_thai = 'da_thu' AND p.order_id IN (${marks(ids)})
    UNION ALL SELECT 'san', dk.order_id, NULL, NULL, NULL, NULL, NULL, NULL, NULL, k.ten, k.tien_to, k.mau, dk.ma_san
      FROM pos_don_kenh dk JOIN pos_kenh k ON k.id = dk.kenh_id WHERE dk.order_id IN (${marks(ids)})`, [...ids, ...ids])) (a.loai === 'san' ? san : app).set(a.order_id, a);
  // HUY-LIEN-2 B6 — CÙNG câu đọc thẻ giao (cả trang ≤ 2 truy vấn): ai tự huỷ đơn giao khách chưa tài khoản (Cài đặt việc) + yêu cầu "Gửi chủ quán duyệt"
  // đang chờ của đơn (khoá ux_yeu_cau_cho: tối đa một dòng chờ mỗi đơn — LEFT JOIN không nhân dòng) → hộp hiện "Đã gửi, chờ duyệt"
  const luc = getNow();
  const giao = new Map();
  let aiDuyet = null;
  for (const c of await query(`SELECT g.order_id, g.trang_thai, g.dia_chi, g.giao_ve, g.ten_nhan, g.sdt_nhan, g.tai_xe_ten, g.tai_xe_sdt, g.tai_xe_bien_so, g.nhan_luc, g.goi_luc,
      g.co_xe_luc, g.lay_hang_luc, g.xong_luc, g.huy_luc, g.loi, y.id AS yc_id, y.het_han AS yc_het_han,
      (SELECT ai_duyet FROM pos_viec_cai_dat WHERE loai = 'huy_hoan_ngoai_may') AS huy_ai_duyet
    FROM pos_giao_chuyen g LEFT JOIN pos_yeu_cau y ON y.loai = 'huy_hoan_ngoai_may' AND y.doi_tuong_id = g.order_id AND y.trang_thai = 'cho' AND y.het_han > ?
    WHERE g.order_id IN (${marks(ids)})`, [luc, ...ids])) { giao.set(c.order_id, c); aiDuyet = c.huy_ai_duyet; }
  const cd = gopCaiDat([{ loai: 'huy_hoan_ngoai_may', ai_duyet: aiDuyet }]).huy_hoan_ngoai_may;
  for (const o of orders) {
    const a = app.get(o.id), c = giao.get(o.id);
    const sk = san.get(o.id);
    o.nguon = a ? 'app' : sk ? 'san' : 'quay';
    if (sk) o.kenh = { ten: sk.kenh_ten, tien_to: sk.tien_to, mau: sk.mau, ma_san: sk.ma_san };   // chỉ đơn sàn có khoá này
    o.app_id = a?.app_id ?? null; o.ma_app = a?.ma_app ?? null; o.tien_trinh_quay = a ? a.tien_trinh_quay : null;
    o.nguoi_lam = a?.nguoi_lam ?? null; o.luc_lam = a?.luc_lam ?? null; o.nguoi_xong = a?.nguoi_xong ?? null; o.luc_xong = a?.luc_xong ?? null;
    o.giao = c ? {
      buoc: GIAO_APP[c.trang_thai] ?? null, dong: c.trang_thai === 'da_dong', dia_chi: c.dia_chi, giao_ve: c.giao_ve || null, ten_nhan: c.ten_nhan, sdt_nhan: c.sdt_nhan, loi: c.loi || null,
      tai_xe: CO_TAI_XE.includes(c.trang_thai) && (c.tai_xe_ten || c.tai_xe_sdt) ? { ten: c.tai_xe_ten, sdt: c.tai_xe_sdt, bien_so: c.tai_xe_bien_so } : null,
      moc: { nhan_luc: c.nhan_luc, goi_luc: c.goi_luc, co_xe_luc: c.co_xe_luc, lay_hang_luc: c.lay_hang_luc, xong_luc: c.xong_luc, huy_luc: c.huy_luc },
      cach_huy: denYeuCau(cachHuyDon(o, c, user, cd), c.yc_id == null ? null : { id: Number(c.yc_id), con_phut: conPhut(c.yc_het_han, luc) }),
    } : null;
  }
  return orders;
}

/** Đơn CÒN VIỆC PHẢI LÀM: đơn App (đến lấy) chưa 'xong', hoặc đơn có thẻ giao chưa hết việc; chưa huỷ / hoàn. MỘT vị từ cho "Hôm nay kéo theo đơn hôm trước"
 *  và "đơn chờ của hộ kia không được biến mất" (GET /orders). `bi` = bí danh bảng pos_orders. */
const sqlConViec = (bi) => `(${bi}.status NOT IN ('cancelled', 'refunded') AND (
      ${bi}.id IN (SELECT c.order_id FROM pos_giao_chuyen c WHERE c.trang_thai NOT IN ${TRANG_THAI_GIAO_XONG})
      OR (${bi}.id NOT IN (SELECT order_id FROM pos_giao_chuyen) AND ${bi}.id IN (SELECT p.order_id FROM pos_phien_thanh_toan p JOIN pos_don_app a ON a.phien_id = p.id
        WHERE p.trang_thai = 'da_thu' AND a.tien_trinh_quay <> 'xong'))))`;
/** Bill "mang ra bàn" CHƯA THU — cùng vị từ cho dãy thẻ ở màn Bán hàng (GET /orders/cho-thu) và màn Đơn. */
const sqlBillChoThu = (bi) => `(${bi}.payment_method = 'cho_thu' AND ${bi}.payment_status != 'paid' AND ${bi}.status = 'completed')`;

/** Đơn còn việc phải làm tạo TRƯỚC `tuNgay` (YYYY-MM-DD), của mọi hộ — để "Hôm nay" không giấu đơn đang chờ. Mới nhất trước. */
async function donChoTuTruoc(tuNgay) {
  const ds = await query(`SELECT o.*, ${COT_SO_MON('o')}, ${COT_DON_NAP('o')}, ${COT_MON('o')}
    FROM pos_orders o WHERE DATE(o.created_at) < ? AND ${sqlConViec('o')}
    ORDER BY o.created_at DESC LIMIT ${TRAN_DON_CHO_CU}`, [tuNgay]);
  for (const o of ds) o.tu_truoc = true;
  return ds;
}

module.exports = { ganThongTinDon, donChoTuTruoc, sqlConViec, sqlBillChoThu, COT_DON_NAP, COT_MON, COT_MON_THE, COT_SO_MON };
