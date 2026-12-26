/**
 * QUYEN-RA-1 — MỘT nguồn danh sách quyền của màn "Ai được làm gì" (users.js GET trả từ đây; Settings.jsx vẽ theo nhóm).
 * Thêm quyền = thêm MỘT dòng vào QUYEN (nhóm, tên, mô tả: cho làm gì · ở màn nào, mặc định của kho mới). cong_cu/thu_QUYENRA1.js đỏ khi máy chủ / màn
 * dùng khoá không có ở đây (trừ NGOAI_LE), hoặc một ô ở đây không có chỗ máy chủ nào kiểm (ô chết).
 * - mac_dinh = SỐ ĐO trên kho MỚI cài (hạt giống database.js + mọi bước nâng cấp; không có dòng = 0). KHÔNG dùng để gieo — chỉ để đọc + bài thử
 *   khoá "kho mới BẰNG mac_dinh" (một nguồn được giữ bằng bài thử, không bằng hai bản số).
 * - Dòng CSDL của ô đã bỏ khỏi màn (view_all_orders, import_data, view_customer_balance) giữ nguyên — không xoá.
 * - Chủ quán luôn làm được mọi việc (middleware/auth.js checkPermission) — không có cột ô cho chủ quán.
 */
const NHOM = ['Bán hàng & đơn', 'Khách & thẻ', 'Tiền & ví', 'Khuyến mãi', 'Món & giá', 'Kho', 'App khách hàng', 'Báo cáo & sao lưu', 'Nhân viên & cài đặt'];

const q = (key, nhom, ten, mo_ta, manager, staff) => ({ key, nhom, ten, mo_ta, mac_dinh: { manager, staff } });

const QUYEN = [
  q('cancel_order', 'Bán hàng & đơn', 'Huỷ đơn trong ngày', 'Đơn hàng › Huỷ đơn. Đơn ngày cũ: chỉ chủ quán; đơn mua gói cần thêm "Kết thúc gói có hoàn tiền"', 1, 0),
  q('approve_refund', 'Bán hàng & đơn', 'Duyệt hoàn tiền', 'Đơn hàng › Hoàn tiền: duyệt / từ chối yêu cầu hoàn', 1, 0),
  q('manage_orders', 'Bán hàng & đơn', 'Ghi sự cố đơn (hàng hỏng / trả lại)', 'Đơn hàng › Xử lý sự cố. Chỉ Quản lý — Nhân viên được tick cũng không làm được', 0, 0),
  q('sua_khach', 'Khách & thẻ', 'Sửa thông tin khách & mẫu gói', 'Khách › Sửa thông tin (ghi chú, địa chỉ, hồ sơ); Cài đặt › Gói (thêm / sửa / ẩn mẫu gói)', 0, 0),
  q('sua_ngay_sinh', 'Khách & thẻ', 'Sửa ngày sinh đã nhập', 'Khách › Ngày sinh (nhập lần đầu: mọi người)', 0, 0),
  q('cap_hang', 'Khách & thẻ', 'Cấp / thu hồi hạng thẻ', 'Khách › Cấp / thu hồi hạng "chỉ cấp" — mỗi lần cần PIN chủ quán', 0, 0),
  q('xoa_pin_khach', 'Khách & thẻ', 'Xoá mật khẩu App của khách', 'Khách › Xoá mật khẩu App (khách đặt lại bằng mã)', 1, 0),
  q('tang_tay', 'Khách & thẻ', 'Tặng điểm / voucher tay', 'Khách › Tặng: làm thẳng bằng PIN duyệt của mình (không có ô thì gửi chủ quán duyệt). '
    + 'Chỉ Quản lý — Nhân viên được tick vẫn phải gửi chủ quán duyệt', 0, 0),   // TANG-TAY-1
  q('topup_balance', 'Tiền & ví', 'Nạp tiền cho khách', 'Khách › Nhập mã gift card vào ví khách; Khách › Ví › Nạp tay: chỉ chủ quán', 0, 0),
  q('adjust_balance', 'Tiền & ví', 'Điều chỉnh số dư', 'Khách › Ví › Điều chỉnh số dư (có lý do)', 0, 0),
  q('xac_nhan_ck_tay', 'Tiền & ví', 'Xác nhận chuyển khoản bằng tay', 'Bán hàng › màn QR; Hôm nay › Đối soát', 1, 0),
  q('refund_package', 'Tiền & ví', 'Kết thúc gói có hoàn tiền', 'Báo cáo › Gói khách; huỷ đơn mua gói', 0, 0),
  q('manage_products', 'Tiền & ví', 'Gift card & gói nạp (xem)', 'Quản lý › Gói nạp tiền (thêm / sửa / in lại gift card: chỉ chủ quán)', 1, 0),
  q('manage_promotions', 'Khuyến mãi', 'Khuyến mãi', 'Mã giảm giá, Hạng thành viên, Chương trình, Điểm & quà (tích điểm, kho quà, mẫu voucher). Nút Lưu Điểm thưởng / Hạng / Mẫu voucher cần thêm ô "Cài đặt quán"', 1, 0),
  q('sua_mon_gia', 'Món & giá', 'Sửa món, giá, nhóm món', 'Kho › Món & công thức (thêm / lưu món, nhóm, thứ tự, ảnh, topping); Kho › Định mức (% lệch); Kho › Giá bán (cột "Voucher KH mới" cần thêm ô "Cài đặt quán"). '
    + 'Chỉ Quản lý — Nhân viên được tick không vào được Kho › Thiết lập', 0, 0),
  q('kho_sua_nguyen_lieu', 'Kho', 'Sửa thông tin nguyên liệu & nhà cung cấp', 'Kho › Nguyên liệu, Nhà cung cấp', 0, 0),
  q('kho_chinh_tay', 'Kho', 'Chỉnh tồn tay', 'Kho › Nguyên liệu › Chỉnh tồn', 0, 0),
  q('kho_xuat_khong_duyet', 'Kho', 'Xuất kho không cần duyệt', 'Kho › Phiếu xuất: tự duyệt, không chờ người duyệt', 1, 0),
  q('nd_xem', 'App khách hàng', 'Xem Chế độ sửa App', 'Trang sửa nội dung App khách hàng', 0, 0),
  q('nd_sua', 'App khách hàng', 'Sửa nội dung App (Lưu nháp)', 'Trang sửa nội dung App khách hàng', 0, 0),
  q('nd_cap_nhat', 'App khách hàng', 'Cập nhật toàn bộ + quay lại phiên bản', 'Trang sửa nội dung App khách hàng', 0, 0),
  q('nd_xuat_nhap', 'App khách hàng', 'Xuất / nhập toàn bộ', 'Trang sửa nội dung App khách hàng', 0, 0),
  q('gui_thong_bao_khach', 'App khách hàng', 'Bảng thông báo (soạn, gửi tin cho khách)', 'Quản lý › Thông báo: soạn, hẹn, huỷ tin ưu đãi / tin quán (gửi thử: chỉ chủ quán)', 0, 0),
  q('view_reports', 'Báo cáo & sao lưu', 'Xem báo cáo', 'Hôm nay, Báo cáo, Đối soát, Sổ sách', 1, 0),
  q('export_data', 'Báo cáo & sao lưu', 'Xem thông tin sao lưu', 'Quản lý › Sao lưu: số dòng dữ liệu (tải về / khôi phục: chỉ chủ quán)', 1, 0),
  q('manage_users', 'Nhân viên & cài đặt', 'Quản lý tài khoản nhân viên', 'Quản lý › Tài khoản nhân viên: chỉ thấy / sửa mình và nhân viên (quản lý khác, chủ quán: chỉ chủ quán)', 0, 0),
  q('sua_chu_khach', 'Nhân viên & cài đặt', 'Sửa chữ gửi khách',
    'Cài đặt › Chữ gửi khách: chữ trên bill / tem, nội dung chuyển khoản trong QR, dòng giảm ở màn khách (CHU-KHACH-1)', 0, 0),
  q('xem_nhat_ky_cai_dat', 'Nhân viên & cài đặt', 'Xem nhật ký Cài đặt', 'Quản lý › Nhật ký Cài đặt: ai đổi gì, lúc nào (khôi phục: chỉ chủ quán + PIN). Chỉ Quản lý', 0, 0),
  q('manage_settings', 'Nhân viên & cài đặt', 'Cài đặt quán',
    'Giờ mở cửa, xem hộp Hộ kinh doanh + nút Đổi hộ ngay (cần PIN chủ quán), Âm thanh, Giao hàng, In bill & tem, logo hoá đơn, Màn khách, Quảng cáo App, Giờ vàng, Quà khách mới, dòng Cổng QR; '
    + 'nút Lưu ở Điểm thưởng / Hạng / Mẫu voucher; Kho › In phiếu kho, số phần topping tối đa, cột "Voucher KH mới" ở Giá bán. '
    + 'Lưu cài đặt chung: chỉ Quản lý dù Nhân viên được tick', 0, 0),
];

/** Dòng CHỈ CHỦ QUÁN — chữ, không ô tick (chép luật đang có ở máy chủ, không đổi gì). */
const CHI_CHU_QUAN = [
  { key: 'chi_chu_don', nhom: 'Bán hàng & đơn', ten: 'Huỷ đơn ngày cũ, xoá đơn — chỉ chủ quán' },
  { key: 'chi_chu_khoa_khach', nhom: 'Khách & thẻ', ten: 'Khoá / đình chỉ / xoá tài khoản khách — chỉ chủ quán' },   // KHOA-KH-1
  { key: 'chi_chu_tien', nhom: 'Tiền & ví', ten: 'Thêm / sửa gift card, gói nạp, in lại gift card — chỉ chủ quán' },
  { key: 'kho_chi_chu_quan', nhom: 'Kho', ten: 'Sửa công thức món · % hao hụt · sửa / huỷ phiếu — chỉ chủ quán' },
  { key: 'chi_chu_app', nhom: 'App khách hàng', ten: 'Khoá nội dung App khách hàng — chỉ chủ quán' },
  { key: 'chi_chu_sao_luu', nhom: 'Báo cáo & sao lưu', ten: 'Tải về / khôi phục sao lưu, sao lưu tự động — chỉ chủ quán' },
  { key: 'chi_chu_cai_dat', nhom: 'Nhân viên & cài đặt',
    ten: 'Hoá đơn đỏ, đánh giá Google, quà chào mừng, hạn mức kho, xoá nhật ký hoá đơn, trạm in, PIN chủ quán, tài khoản chủ quán, xem / lưu "Ai được làm gì", '
      + 'trao quyền thêm — chỉ chủ quán (vài việc chủ quán trao được cho từng quản lý ở Tài khoản nhân viên)' },
];

/** Khoá máy chủ / màn dùng mà KHÔNG phải ô tick (không vai trò nào có — chỉ chủ quán qua). */
const NGOAI_LE = ['chi_chu_quan'];

module.exports = { NHOM, QUYEN, CHI_CHU_QUAN, NGOAI_LE };
