/**
 * DOC-BAO-CAO-1 (Q7) — MỘT chỗ cho biểu thức tiền của Báo cáo › Hàng ngày / Doanh thu / Sản phẩm (routes/reports.js) và cửa đọc Chi Mai
 * (chimai/duLieu.js /doanh-thu, /ban): cùng cột, cùng điều kiện lọc → số hai bên luôn BẰNG nhau. Chỉ chuỗi SQL, không đọc CSDL.
 */
const { sqlTinhDoanhThu } = require('../hoan/tinh');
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

module.exports = { COT_CACH_TRA, cotCachTra, COT_TONG_DON, DK_TONG_DON, DK_DONG_BAN };
