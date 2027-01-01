/**
 * BAN-THAT-2 — lúc bấm "Bán thật (xoá số liệu thử)": MỖI bảng của kho đi đường nào. Một chỗ duy nhất. Bảng mới mà chưa kê ở đây thì nút từ chối chạy
 * (xoaThu.js bangLa) và bài thử cong_cu/thu_BANTHAT2.js đỏ — không bao giờ xoá nhầm hay sót im lặng.
 *   GIU    không đụng: những gì chủ quán đã cài, khách thật, sổ an toàn.
 *   XOA    xoá sạch.
 *   THEO_DON   cột mã đơn: chỉ còn dòng của đơn được giữ.
 *   THEO_KHACH cột SĐT: chỉ còn dòng của khách được giữ.
 *   RIENG  có câu riêng ở xoaThu.js.
 * Thứ tự trong THEO_DON / RIENG không quan trọng trừ pos_orders (xoá CUỐI — khoá ngoại).
 */
const GIU = [
  // món, giá, khuyến mãi đã cài
  'pos_products', 'pos_product_groups', 'pos_product_group_members', 'pos_nhom_mon', 'pos_nhan_mon', 'pos_nhu_cau', 'pos_co_ly', 'pos_mon_co', 'pos_chuong_trinh', 'pos_combo_kenh',
  'pos_kenh', 'pos_gia_kenh', 'pos_mon_ngung_kenh', 'pos_dot_giam', 'pos_dot_giam_mon', 'pos_packages', 'pos_goi_nap', 'pos_gift_card_menh_gia', 'pos_gift_card_cai_dat',
  'pos_mau_voucher', 'pos_membership_tiers', 'pos_ma_ahamove', 'pos_promotions', 'pos_quang_cao',
  'pos_anh_mon', 'pos_anh_nhu_cau', 'pos_anh_the', 'pos_anh_the_them', 'pos_am_thanh',
  // kho: phần khai báo
  'kho_nguyen_lieu', 'kho_nhom_nguyen_lieu', 'kho_nha_cung_cap', 'kho_quy_cach', 'kho_anh_nguyen_lieu', 'kho_san_pham', 'kho_nhom_cong_thuc', 'kho_cong_thuc', 'kho_dinh_muc',
  'kho_viec_mau', 'kho_nhat_ky_sua',
  // khách: hồ sơ, đồng ý, đăng nhập App
  'pos_customers', 'pos_registrations', 'pos_khach_dia_chi', 'pos_khach_hoa_don', 'pos_kh_dong_y', 'pos_kh_passkey', 'pos_kh_ma_dang_nhap', 'pos_kh_lan_thu', 'pos_khoa_khach',
  'pos_xoa_tai_khoan', 'pos_ngay_sinh_sua', 'pos_nhat_ky_pin', 'pos_qua_da_nhan',   // dấu "đã nhận quà chào mừng": xoá thì nhận lại lần hai
  'pos_danh_gia_moi',   // đã mời đánh giá Google rồi thì không mời lại
  'tb_thiet_bi', 'tb_da_gui', 'tb_km_dong_y', 'tb_km_gui', 'tb_km_loai', 'tb_km_luat', 'tb_km_mo', 'tb_km_nhan', 'tb_km_tin',
  // nhân viên, quyền, cài đặt, máy
  'pos_users', 'pos_permissions', 'pos_quyen_them_nk', 'pos_pin_chu_quan', 'pos_settings', 'pos_viec_cai_dat', 'pos_nhat_ky_cai_dat', 'pos_ho_kd', 'pos_thue_luat', 'pos_thue_nghe',
  'pos_tram_in', 'pos_man_khach_may', 'nv_tb_may', 'nv_tb_da_gui', 'pos_chimai_khoa', 'pos_chimai_nhat_ky', 'pos_phien_test', 'pos_ban_that', 'pos_nang_cap',
  'pos_chong_trung',   // khoá chống bấm đôi, tự dọn theo hạn — xoá thì lời bấm đang gửi lại sẽ ghi lần hai
  'nd_ban', 'nd_nhap', 'nd_anh', 'nd_nhat_ky', 'nd_hen', 'nd_nhat_ky_hen', 'nd_khoa_sao_luu', 'nd_lan_sai',
];
const XOA = [
  'kho_lam_lai_dong', 'kho_lam_lai', 'kho_anh_phieu', 'kho_phieu_dong', 'kho_lo', 'kho_phieu', 'kho_chot', 'kho_dien_bien', 'kho_dien_bien_xem', 'pos_stock_pending',   // kho: phần phát sinh, tồn về 0
  'pos_thue_so_dc', 'pos_thue_so', 'pos_thue_nop', 'pos_doi_soat_ghi', 'pos_ho_doi', 'pos_kenh_chuyen',   // sổ thuế, két, đối soát
  'pos_nhat_ky_hoat_dong', 'pos_sync_logs', 'pos_export_logs',   // nhật ký lúc chạy thử (chủ quán 01.01 F3)
];
const THEO_DON = {
  pos_order_items: 'order_id', pos_order_log: 'order_id', pos_invoice_logs: 'order_id', pos_refund_requests: 'order_id', pos_damage_logs: 'order_id', pos_promotion_usage: 'order_id',
  pos_signup_codes: 'order_id', pos_gift_card: 'order_id', pos_giao_bao_phi: 'order_id', pos_giao_chuyen: 'order_id', pos_ma_ahamove_dung: 'order_id', pos_lenh_in: 'order_id',
  pos_don_kenh: 'order_id', pos_don_ct: 'order_id', pos_don_combo: 'order_id', pos_hoan_tien: 'order_id', pos_hoan_tien_mat: 'order_id',
};
const THEO_KHACH = {
  pos_wallets: 'phone', pos_balance_transactions: 'customer_phone', pos_point_transactions: 'customer_phone', pos_voucher_grants: 'customer_phone', pos_customer_packages: 'customer_phone',
  pos_membership_purchases: 'customer_phone', pos_doi_qua: 'customer_phone',
};
const RIENG = ['pos_orders', 'pos_phien_thanh_toan', 'pos_don_app', 'pos_payos_su_kien', 'pos_tien_ve_xu_ly', 'pos_so_hoa_don', 'pos_giao_tin', 'pos_discount_codes', 'pos_reward_catalog',
  'pos_gioi_thieu', 'pos_yeu_cau', 'pos_man_khach_quay', 'kho_viec', 'kho_anh_viec'];

const DA_KE = new Set([...GIU, ...XOA, ...Object.keys(THEO_DON), ...Object.keys(THEO_KHACH), ...RIENG]);
/** Bảng của máy (sqlite, bản chép trước nâng cấp): không phải số liệu quán. */
const CUA_MAY = /^(sqlite_|_sao_luu_|libsql_|_litestream)/;
/** Tên bảng trong kho chưa được xếp loại. */
const bangLa = (ten) => ten.filter((t) => !CUA_MAY.test(t) && !DA_KE.has(t));

module.exports = { GIU, XOA, THEO_DON, THEO_KHACH, RIENG, bangLa };
