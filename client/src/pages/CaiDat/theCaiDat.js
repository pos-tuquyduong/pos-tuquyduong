// GON-MENU-2 — bảng thẻ của trang /settings?the=<mã> và quyền của từng thẻ. MỘT nguồn cho App.jsx (thẻ lạ / thiếu → về /quan-ly) và Settings.jsx (chọn thẻ đầu tiên người dùng xem được).
// Đúng thứ tự: thẻ đầu tiên người dùng THẬT SỰ có quyền sẽ là thẻ mặc định, tránh tab mặc định bị ẩn mà nội dung vẫn hiện ngầm.
export const QUYEN_THE = {
  packages: 'sua_khach', goiNap: 'manage_products', users: 'manage_users',
  permissions: 'chi_chu_quan', backup: 'export_data',   // QUYEN-THEM-1 luật 4: "Ai được làm gì" chỉ chủ quán
  loyalty: 'manage_promotions',
  rewards: 'manage_promotions', signup: 'manage_settings', flash: 'manage_settings', dotGiam: 'manage_settings',   // GIAM-DOT-1: cùng quyền Giờ vàng
  tiers: 'manage_promotions', gioHoatDong: 'manage_settings', amThanh: 'manage_settings', manKhach: 'manage_settings', chuongTrinh: 'manage_promotions', giaoHang: 'manage_settings', quangCao: 'manage_settings',
  // QUYEN-THEM-1: danh sách = MỘT trong các quyền mở thẻ (quản lý được trao chỉ thấy phần của quyền mình — phần còn lại của thẻ ẩn trong thẻ)
  appKh: ['chi_chu_quan', 'qt_hoa_don', 'qt_ban_khong_kiem', 'qt_thong_bao', 'qt_xoa_tk_khach'], pin: 'chi_chu_quan', danhGia: 'qt_hoa_don',   // DANH-GIA-1: đánh giá Google
  chuKhach: 'sua_chu_khach',   // CHU-KHACH-1: chữ gửi khách
  kenh: 'manage_products',   // KENH-1a: Kênh bán — xem: quyền quản lý sản phẩm; sửa: chỉ chủ quán + PIN (máy chủ chặn)
  nhanMon: ['chi_chu_quan', 'qt_hoa_don'], nhuCau: 'chi_chu_quan',   // ANH-O-2: hai thẻ riêng tách khỏi App khách hàng (máy chủ cùng quyền chi_chu_quan)
  coLy: 'chi_chu_quan',   // CO-LY-1: danh sách cỡ ly — chỉ chủ quán (máy chủ PUT /products/co-ly cùng quyền)
};

// Không dùng Object.hasOwn (Safari < 15.4 ném lỗi — luật R8 của GIAODIEN-4); 'constructor' / '__proto__' không phải thẻ.
/** Người dùng mở được thẻ không — giá trị QUYEN_THE là một mã hoặc danh sách mã (có MỘT là đủ). */
export const moDuocThe = (coQuyen, the) => [].concat(QUYEN_THE[the] || []).some((q) => coQuyen(q));

export const laTheCaiDat = (the) => Object.prototype.hasOwnProperty.call(QUYEN_THE, the);
