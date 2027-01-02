/**
 * DOC-BAO-CAO-1 (Q7) — MỘT chỗ cho biểu thức tiền của Báo cáo › Hàng ngày / Doanh thu / Sản phẩm (routes/reports.js) và cửa đọc Chi Mai
 * (chimai/duLieu.js /doanh-thu, /ban): cùng cột, cùng điều kiện lọc → số hai bên luôn BẰNG nhau.
 * DONVI-1c: thêm doanhThuKy — doanh thu theo kỳ, MỘT hàm cho Báo cáo › Doanh thu (tab Thuế có phép riêng ở server/thue/: gói tính khi khách lấy); đọc qua `doc` nơi gọi đưa vào.
 */
const { sqlTinhDoanhThu, SQL_HOAN_TRA } = require('../hoan/tinh');
const { sqlDonNap, ID_NAP_TU } = require('./viKhach');
const { sqlKhongThu } = require('./danhDauThu');

const DT = sqlTinhDoanhThu('pos_orders');

// SUA-TIEN-1 P2 (chủ quán duyệt 23.12) — MỘT danh sách cột cách trả cho /daily, /sales và cửa Chi Mai /doanh-thu:
// (Tiền mặt − tiền để lại) + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu (cột đơn: total = cash_amount + transfer_amount + balance_amount
// + parent_balance_amount + debt_amount + san_tra). Trừ tài khoản = ví khách + ví người thân (parent). Đơn cũ NULL = 0.
// TIEN-THUA-2 (chủ quán "BC: A+B" 25.12): tiền mặt của MỖI ĐƠN = cash_amount + lam_tron (LAM-TRON-1) + tien_thoi (tiền trả lại khách để lại) — CÙNG biểu thức
// tiền mặt thật của đơn như két Đối soát (doiSoat.js cauDongTienSo). TỔNG ô chỉ bằng két ngày khi ngày đó không có đơn huỷ / thu nợ / đơn nạp (báo cáo lọc
// đơn tính doanh thu theo ngày bán; két tính theo ngày tiền ra vào). Cột tien_thoi tách để màn có số "khách để lại" (không phải doanh thu).
const COT_CACH_TRA = [
  ['cash', 'cash_amount + COALESCE(lam_tron, 0) + COALESCE(tien_thoi, 0)'],
  ['transfer', 'transfer_amount'],
  ['balance', 'balance_amount + COALESCE(parent_balance_amount, 0)'],
  ['san', 'COALESCE(san_tra, 0)'],
  ['debt', 'COALESCE(debt_amount, 0)'],
  ['lam_tron', 'COALESCE(lam_tron, 0)'],
  ['tien_thoi', 'COALESCE(tien_thoi, 0)'],
];
const cotCachTra = (ten) => COT_CACH_TRA.map(([k, bt]) => `SUM(CASE WHEN ${DT} THEN ${bt} ELSE 0 END) as ${ten(k)}`).join(',\n        ');

/** Cột "Tổng quan đơn hàng" của /reports/daily (bảng pos_orders, không bí danh). */
const COT_TONG_DON = `COUNT(*) as total_orders,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_orders,
        SUM(CASE WHEN status = 'cancelled' OR status = 'refunded' THEN 1 ELSE 0 END) as cancelled_orders,
        SUM(CASE WHEN ${DT} THEN total ELSE 0 END) as total_revenue,
        ${cotCachTra((k) => `${k}_revenue`)},
        SUM(CASE WHEN ${DT} THEN discount ELSE 0 END) as total_discount,
        SUM(CASE WHEN ${DT} THEN COALESCE(shipping_fee, 0) ELSE 0 END) as total_shipping,
        SUM(CASE WHEN ${DT} AND discount_code IS NOT NULL THEN 1 ELSE 0 END) as orders_with_discount_code`;
/** Đơn được đếm ở "Tổng quan đơn hàng" — không đơn giao từ gói 0đ, không đơn nạp, không đơn thử (ghép thêm điều kiện ngày). */
const DK_TONG_DON = `(customer_package_id IS NULL OR total > 0) AND NOT ${sqlDonNap('pos_orders')} AND ${sqlKhongThu('pos_orders')}`;
/** Dòng món của Báo cáo › Sản phẩm: đơn tính doanh thu, không gói nạp (bảng đơn bí danh `o`, dòng món `oi`). */
const DK_DONG_BAN = `${sqlTinhDoanhThu('o')} AND oi.product_id > ${ID_NAP_TU}`;

/** Doanh thu theo kỳ trong [tu, den]: `dang` = mẫu strftime của kỳ ('%Y-%m-%d' | '%Y-W%W' | '%Y-%m' — hằng của nơi gọi, không phải chữ người dùng gõ).
 *  `doc(sql, thamSo)` → mảng dòng. → { sales: mỗi kỳ một dòng, totals: cả khoảng }, đã trừ hoàn theo NGÀY HOÀN. */
async function doanhThuKy(doc, { tu, den, dang }) {
  const sales = await doc(`
    SELECT 
      strftime('${dang}', created_at) as period,
      COUNT(*) as order_count,
      SUM(CASE WHEN ${DT} THEN total ELSE 0 END) as revenue,
      ${cotCachTra((k) => k)},
      SUM(CASE WHEN ${DT} THEN discount ELSE 0 END) as discount
    FROM pos_orders
    WHERE DATE(created_at) >= ? AND DATE(created_at) <= ? AND NOT ${sqlDonNap('pos_orders')} AND ${sqlKhongThu('pos_orders')}
    GROUP BY period
    ORDER BY period
  `, [tu, den]);

  // Tổng cộng
  const [totals] = await doc(`
    SELECT 
      COUNT(*) as total_orders,
      SUM(CASE WHEN ${DT} THEN total ELSE 0 END) as total_revenue,
      ${cotCachTra((k) => `total_${k}`)}
    FROM pos_orders
    WHERE DATE(created_at) >= ? AND DATE(created_at) <= ? AND NOT ${sqlDonNap('pos_orders')} AND ${sqlKhongThu('pos_orders')}
  `, [tu, den]);

  // HOAN-TIEN-2 Q13: hoàn trả theo kỳ của NGÀY HOÀN; kỳ chỉ có hoàn (không bán) vẫn có dòng
  const hoan = await doc(`SELECT strftime('${dang}', h.luc) AS period, SUM(h.so_tien) AS n FROM ${SQL_HOAN_TRA}
    AND DATE(h.luc) >= ? AND DATE(h.luc) <= ? GROUP BY period`, [tu, den]);
  const theoKy = new Map(sales.map((r) => [r.period, r]));
  for (const h of hoan) if (!theoKy.has(h.period)) theoKy.set(h.period, { period: h.period, order_count: 0, revenue: 0, discount: 0, ...Object.fromEntries(COT_CACH_TRA.map(([k]) => [k, 0])) });
  const hoanKy = new Map(hoan.map((h) => [h.period, Number(h.n)]));
  const dsKy = [...theoKy.values()].sort((a, b) => String(a.period).localeCompare(String(b.period)))
    .map((r) => ({ ...r, hoan_tra: hoanKy.get(r.period) || 0, doanh_thu_thuan: Number(r.revenue || 0) - (hoanKy.get(r.period) || 0) }));
  const tongHoan = hoan.reduce((t, h) => t + Number(h.n), 0);
  return { sales: dsKy, totals: { ...totals, total_hoan_tra: tongHoan, total_doanh_thu_thuan: Number(totals?.total_revenue || 0) - tongHoan } };
}

/** Doanh thu theo người bán (pos_orders.created_by), đã trừ hoàn của đơn người đó theo NGÀY HOÀN. tu / den bỏ trống = không chặn đầu đó. MỘT hàm cho /reports/staff và tab Món & người bán. */
async function doanhThuNguoi(doc, { tu, den } = {}) {
  const thamSo = [tu, den].filter(Boolean), loc = (cot) => `${tu ? ` AND DATE(${cot}) >= ?` : ''}${den ? ` AND DATE(${cot}) <= ?` : ''}`;
  const ds = await doc(`
      SELECT 
        created_by as staff,
        COUNT(*) as order_count,
        SUM(CASE WHEN ${DT} THEN total ELSE 0 END) as revenue,
        SUM(CASE WHEN status = 'cancelled' OR status = 'refunded' THEN 1 ELSE 0 END) as cancelled_count
      FROM pos_orders
      WHERE NOT ${sqlDonNap('pos_orders')} AND ${sqlKhongThu('pos_orders')}${loc('created_at')} GROUP BY created_by ORDER BY revenue DESC`, thamSo);
  const hoan = await doc(`SELECT o.created_by AS staff, SUM(h.so_tien) AS n FROM ${SQL_HOAN_TRA}${loc('h.luc')} GROUP BY o.created_by`, thamSo);
  const theo = new Map(hoan.map((h) => [h.staff, Number(h.n)]));
  for (const h of hoan) if (!ds.some((r) => r.staff === h.staff)) ds.push({ staff: h.staff, order_count: 0, revenue: 0, cancelled_count: 0 });   // kỳ chỉ có hoàn vẫn có dòng
  return ds.map((r) => ({ ...r, hoan_tra: theo.get(r.staff) || 0, doanh_thu_thuan: Number(r.revenue || 0) - (theo.get(r.staff) || 0) }));
}

module.exports = { doanhThuNguoi, COT_CACH_TRA, cotCachTra, COT_TONG_DON, DK_TONG_DON, DK_DONG_BAN, doanhThuKy };
