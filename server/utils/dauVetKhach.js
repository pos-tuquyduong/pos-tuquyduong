/**
 * Danh sách bảng "khách đã có giao dịch" — MỘT nguồn (KHACH-APP-1 Q6b, chủ quán 07.11; OTP-QUAY-2 gom về đây).
 * Dùng ở: routes/registrations.js (xoá khách "trắng" — cả bảng) và utils/capMaQuay.js (số đã có tài khoản — bỏ pos_kh_ma_dang_nhap,
 * vì ở đó chỉ mã ĐÃ dùng mới tính). Mỗi dòng [bảng, cột SĐT]. Chỉ hằng số — câu SQL ghép tên bảng / cột từ đây, không từ dữ liệu người dùng.
 */
const DAU_VET_KHACH = [
  ['pos_orders', 'customer_phone'],
  ['pos_balance_transactions', 'customer_phone'],
  ['pos_point_transactions', 'customer_phone'],
  ['pos_customer_packages', 'customer_phone'],
  ['pos_membership_purchases', 'customer_phone'],
  ['pos_voucher_grants', 'customer_phone'],
  ['pos_doi_qua', 'customer_phone'],   // DOI-DIEM-1: khách đã đổi quà
  ['pos_refund_requests', 'customer_phone'],
  ['pos_phien_thanh_toan', 'phone'],
  ['pos_don_app', 'phone'],
  ['pos_kh_ma_dang_nhap', 'sdt'],
  ['pos_customers', 'parent_phone'],
];

/** Ví có số khác 0 ở cột nào cũng tính là có giá trị (cùng điều kiện câu xoá khách trắng). */
const VI_CO_GIA_TRI = `EXISTS (SELECT 1 FROM pos_wallets WHERE phone = ?
    AND (COALESCE(balance, 0) <> 0 OR COALESCE(total_topup, 0) <> 0 OR COALESCE(total_spent, 0) <> 0))`;

module.exports = { DAU_VET_KHACH, VI_CO_GIA_TRI };
