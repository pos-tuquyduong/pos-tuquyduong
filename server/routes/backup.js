/**
 * POS System - Backup Routes (Excel)
 * Xuất/Nhập data qua Excel thay vì copy file DB
 * Tương thích Turso cloud database
 */

const fs = require('fs');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const express = require('express');
const router = express.Router();
const XLSX = require('xlsx');
const multer = require('multer');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const { query, run } = require('../database');
const { getNow, getToday, truGiay } = require('../utils/helpers');
const { docTrang, docMeta, tenTrang, lapKeHoach, thucHien, mayTrong, LOI_MAY_CO, tomTat, khachXoaConSo, kiemSo } = require('../utils/khoiPhuc');
const { thieuTrangKhach, chayLaiAnDanh, TIEN_TO: TIEN_TO_XOA } = require('../utils/xoaTaiKhoan');   // XOA-TK-1: ẩn danh lại khách đã xoá sau khôi phục
const { loiGhi } = require('./wallets');   // kho bận → 409 KHO_BAN, lỗi khác → 500 không lộ câu nội bộ
const { chiaPhan } = require('../utils/donThu');
const nk = require('../utils/nhatKyCaiDat');
const { duocLam, CHI_CHU } = require('../utils/quyenThem');   // QUYEN-THEM-1
const khoaTuDong = require('../utils/khoaSaoLuuPos');   // SAOLUU-DEM-1: khoá sao lưu tự động (một dòng pos_settings)
const { KHOA_HO } = require('../ho/duLieu');   // DONVI-1a: lịch / hộ mặc định / đổi tay — khôi phục giữ giá trị đang dùng
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const { hienChuan } = require('../kho/tinh');   // KHO-DON-VI-2: bản sao lưu trước bước 065 — nguyên liệu kg / lít hiện g / ml như bước 065
const { xuat: xuatNoiDungApp } = require('../nd/duLieu');   // ND-API-1: chỗ DUY NHẤT POS gọi vào nd — bê nd đi thì xoá ở đây
const { chupChu, boMayDoiChu } = require('../passkey/duLieu');   // FACEID-1
const nen = require('../utils/saoLuuNen');   // SAOLUU-NHE-1: đọc theo mốc + tệp nén + ảnh gửi dần

// THU-VIEN-1: tệp khôi phục nằm trọn trong bộ nhớ máy chủ → kiểm chủ quán TRƯỚC khi nhận byte nào, và có trần. Ảnh đi tệp riêng ~8 MB nên 100 MB còn rất rộng.
const TEP_KHOI_PHUC_MB = 100;
const nhanTep = multer({ storage: multer.memoryStorage(), limits: { fileSize: TEP_KHOI_PHUC_MB * 1024 * 1024, files: 1 } }).single('file');
const nhanTepChuQuan = (viec) => [authenticate, (req, res, next) => {
  if (req.user.role !== 'owner') return res.status(403).json({ error: `Chỉ owner mới có quyền ${viec}` });
  return nhanTep(req, res, (err) => (err && err.code === 'LIMIT_FILE_SIZE'
    ? res.status(413).json({ error: `Tệp quá lớn (tối đa ${TEP_KHOI_PHUC_MB} MB) — kiểm lại có đúng tệp sao lưu không`, code: 'TEP_QUA_LON' }) : next(err)));
}];

/** Các dòng của một bảng để xuất, từng trang theo mốc (SAOLUU-NHE-1: Excel lẫn tệp nén đọc MỘT đường này). SAOLUU-DEM-1: pos_settings bỏ dòng khoá sao lưu
 *  tự động — băm khoá không bao giờ vào tệp (export-all, export/:table, cửa tự động). `moc` = nen.mocCuoi của cả lượt xuất. */
async function* dongXuat(t, moc) {
  for await (const trang of nen.docTheoMoc(query, t, moc)) {
    const ds = t.name === 'pos_settings' ? trang.filter((r) => r.key !== khoaTuDong.KHOA_CAI_DAT) : trang;
    if (ds.length) yield ds;
  }
}
async function docBang(t, moc) {
  const all = [];
  for await (const trang of dongXuat(t, moc)) for (const r of trang) all.push(r);
  return all;
}

/** Đếm dòng một bảng cho /info + xem trước khôi phục — cùng luật lọc với docBang (pos_settings không tính dòng khoá sao lưu tự động). */
const demDong = (ten) => (ten === 'pos_settings'
  ? query('SELECT COUNT(*) as count FROM pos_settings WHERE key != ?', [khoaTuDong.KHOA_CAI_DAT])
  : query(`SELECT COUNT(*) as count FROM ${ten}`));

// Các bảng cần backup (thứ tự quan trọng cho restore - parent trước child)
const BACKUP_TABLES = [
  { name: 'pos_customers', label: 'Khách hàng', key: 'phone', boCot: ['mat_khau_bam'] },   // MATKHAU-1 (chủ quán Q4 29.11): KHÔNG xuất băm mật khẩu App — khôi phục thì khách đặt lại bằng mã
  { name: 'pos_kh_ma_dang_nhap', label: 'Mã đăng nhập App KH', key: 'id' },
  { name: 'pos_kh_lan_thu', label: 'Lần thử App KH', key: 'id' },
  { name: 'pos_products', label: 'Sản phẩm', key: 'id' },
  { name: 'pos_co_ly', label: 'Cỡ ly', key: 'ma' },   // CO-LY-1 (bước 079)
  { name: 'pos_mon_co', label: 'Giá và hệ số từng cỡ', key: 'rowid' },   // CO-LY-1: khoá chính hai cột → trang theo rowid; tên trang Excel không được có / \ ? * [ ]
  { name: 'pos_wallets', label: 'Số dư', key: 'phone' },
  { name: 'pos_orders', label: 'Đơn hàng', key: 'id' },
  { name: 'pos_order_items', label: 'Chi tiết đơn', key: 'id' },
  { name: 'pos_don_ct', label: 'Sổ đơn chương trình', key: 'id' },   // CT-1b: sổ lượt + chữ bill + dòng Đối soát
  { name: 'pos_don_combo', label: 'Sổ combo của đơn', key: 'id' },   // COMBO-1a: chữ bill lúc bán + dòng Đối soát combo
  { name: 'pos_balance_transactions', label: 'Giao dịch số dư', key: 'id' },
  { name: 'pos_qua_da_nhan', label: 'Dấu đã nhận quà chào mừng', key: 'bam' },   // VI-QUA-1: băm SĐT, không SĐT
  { name: 'pos_gioi_thieu', label: 'Giới thiệu bạn bè', key: 'id' },   // GIOI-THIEU-1: ai mời ai + đã chốt thưởng (bước 055)
  { name: 'pos_registrations', label: 'Đăng ký mới', key: 'id' },
  { name: 'pos_refund_requests', label: 'Yêu cầu hoàn tiền', key: 'id' },
  { name: 'pos_promotions', label: 'Khuyến mãi', key: 'id' },
  { name: 'pos_settings', label: 'Cài đặt', key: 'key' },
  { name: 'pos_xoa_tai_khoan', label: 'Khách tự xoá tài khoản', key: 'id' },   // XOA-TK-1 (bước 046): nhật ký xoá — sao lưu được, KHÔNG khôi phục vào máy đang bán (máy trống: KHOIPHUC-1)
  { name: 'pos_khoa_khach', label: 'Nhật ký khoá tài khoản khách', key: 'id' },   // KHOA-KH-1 (bước 104): sao lưu được, KHÔNG khôi phục vào máy đang bán (máy trống: KHOIPHUC-1)
  // Thêm 09.08.2026 — 4 bảng của tính năng "Ưu đãi khách mới" (Bước 1-4), trước đây
  // chưa có trong backup nên toàn bộ dữ liệu SĐT đã claim KHÔNG được sao lưu.
  { name: 'pos_signup_codes', label: 'Mã ưu đãi khách mới', key: 'id' },
  { name: 'pos_discount_codes', label: 'Mã chiết khấu', key: 'id' },
  { name: 'pos_goi_nap', label: 'Gói nạp tiền', key: 'id' },   // NAP-1: danh mục gói — xuất được, KHÔNG khôi phục vào máy đang bán (chỉ sửa có PIN chủ quán)
  { name: 'pos_kenh', label: 'Kênh bán', key: 'id' },   // KENH-1a: % kênh / giá riêng / đơn sàn — xuất được, KHÔNG khôi phục vào máy đang bán (dưới)
  { name: 'pos_gia_kenh', label: 'Giá riêng theo kênh', key: 'rowid' },   // khoá chính hai cột → trang theo rowid (khuôn pos_mon_co)
  { name: 'pos_mon_ngung_kenh', label: 'Món không bán theo kênh', key: 'rowid' },   // COMBO-1d
  { name: 'pos_combo_kenh', label: 'Combo theo kênh', key: 'rowid' },   // COMBO-1d: công tắc + giá riêng combo ở từng kênh (như pos_gia_kenh)
  { name: 'pos_don_kenh', label: 'Đơn sàn', key: 'id' },
  { name: 'pos_kenh_chuyen', label: 'Sàn đã chuyển', key: 'id' },   // KENH-1b: sổ tiền sàn chuyển về theo tuần — xuất được, KHÔNG khôi phục vào máy đang bán
  { name: 'pos_gift_card_menh_gia', label: 'Mệnh giá gift card', key: 'id' },   // QUA-TANG-1: xuất được, KHÔNG khôi phục vào máy đang bán (như gói nạp)
  { name: 'pos_gift_card_cai_dat', label: 'Cài đặt gift card', key: 'id' },
  { name: 'pos_gift_card', label: 'Gift card đã bán', key: 'id' },
  { name: 'pos_yeu_cau', label: 'Yêu cầu duyệt · sổ in gift card', key: 'id' },   // VIEC-DUYET-1: xuất được, KHÔNG khôi phục vào máy đang bán
  { name: 'pos_viec_cai_dat', label: 'Cài đặt việc', key: 'loai' },
  { name: 'pos_product_groups', label: 'Nhóm sản phẩm', key: 'id' },
  { name: 'pos_nhom_mon', label: 'Nhóm món', key: 'id' },   // NHOM-MON-1
  { name: 'pos_dot_giam', label: 'Đợt giảm giá', key: 'id' },   // GIAM-DOT-1 (bước 083)
  { name: 'pos_dot_giam_mon', label: 'Món của đợt giảm giá', key: 'id' },   // GIAM-DOT-1
  { name: 'pos_nhu_cau', label: 'Nhu cầu món', key: 'id' },   // NHU-CAU-1 (bảng mã — đứng trước bảng ảnh)
  { name: 'pos_anh_nhu_cau', label: 'Ảnh nhu cầu', key: 'ma' },   // NHU-CAU-1: ảnh ≤ 23 KB — base64 vừa ô Excel (khuôn kho_anh_nguyen_lieu)
  { name: 'pos_nhan_mon', label: 'Nhãn món', key: 'id' },   // NHAN-MON-1
  { name: 'pos_product_group_members', label: 'Thành viên nhóm SP', key: 'id' },

  // ═══ POS-ANTOAN-v1 (18.09.2026) — 15 bảng TRƯỚC ĐÂY KHÔNG ĐƯỢC SAO LƯU ═══
  // Rà soát toàn bộ 29 bảng của database thì chỉ 14 bảng có trong danh sách này.
  // Khôi phục từ bản sao lưu cũ = MẤT sạch điểm thưởng của khách, mất gói đã
  // bán, mất thẻ thành viên, mất cả tài khoản nhân viên.
  // Thứ tự dưới đây là CHA TRƯỚC CON SAU — restore chèn theo đúng thứ tự này.

  // Tài khoản và quyền (phải có trước, mọi thứ khác tham chiếu created_by)
  { name: 'pos_users', label: 'Tài khoản nhân viên', key: 'id', boCot: ['password', 'pin_duyet_bam'] },   // BAO-MAT-POS-1 (Q7): KHÔNG xuất băm mật khẩu / PIN duyệt (QUYEN-THEM-1 — 6 số dò được ngoại tuyến) — khôi phục BỎ QUA trang này (lapKeHoachBoKhoa): quyền thêm + PIN duyệt không khôi phục (tiền lệ HANG-1)
  { name: 'pos_quyen_them_nk', label: 'Nhật ký trao quyền thêm', key: 'id' },   // QUYEN-THEM-1: chỉ thêm dòng
  { name: 'pos_nhat_ky_hoat_dong', label: 'Nhật ký hoạt động', key: 'id' },   // NHAT-KY-1: chỉ thêm dòng (sửa khách, đăng nhập)
  { name: 'pos_permissions', label: 'Phân quyền', key: 'id' },

  // Điểm thưởng — MẤT LÀ MẤT HẾT, không dựng lại được từ đơn hàng vì
  // điểm còn phụ thuộc cấu hình tại thời điểm bán và các lần đổi quà.
  { name: 'pos_point_transactions', label: 'Giao dịch điểm thưởng', key: 'id' },
  { name: 'pos_reward_catalog', label: 'Kho quà', key: 'id' },
  { name: 'pos_mau_voucher', label: 'Mẫu voucher', key: 'id' },   // VOUCHER-2: cài đặt (không dính tiền) — khôi phục được
  { name: 'pos_voucher_grants', label: 'Voucher đã phát', key: 'id' },
  { name: 'pos_doi_qua', label: 'Quà đã đổi', key: 'id' },   // DOI-DIEM-1: sổ đổi quà (phiếu hiện vật, hoàn điểm)

  // Gói: danh mục trước, gói của khách sau
  { name: 'pos_packages', label: 'Danh mục gói', key: 'id' },
  { name: 'pos_customer_packages', label: 'Gói của khách', key: 'id' },

  // Thẻ thành viên: hạng trước, lịch sử mua sau
  { name: 'pos_membership_tiers', label: 'Hạng thành viên', key: 'id' },
  { name: 'pos_membership_purchases', label: 'Lịch sử mua thẻ', key: 'id' },
  { name: 'pos_pin_chu_quan', label: 'PIN chủ quán', key: 'id', boCot: ['pin_bam'] },   // HANG-1 (câu 4): KHÔNG xuất băm PIN — bảng không khôi phục được
  { name: 'pos_ho_kd', label: 'Hộ kinh doanh', key: 'id' },   // DONVI-1a: hộ 2…n (hộ 1 = Thông tin quán trong pos_settings) — không khôi phục vào máy đang bán
  { name: 'pos_thue_luat', label: 'Thuế - luật theo năm', key: 'tu_nam' },   // THUE-MAU-1 (bước 134): năm bảng thuế — không khôi phục vào máy đang bán
  { name: 'pos_thue_nghe', label: 'Thuế - loại hình', key: 'rowid' },
  { name: 'pos_thue_so', label: 'Thuế - sổ đã chốt', key: 'id' },
  { name: 'pos_thue_so_dc', label: 'Thuế - điều chỉnh sau chốt', key: 'rowid' },
  { name: 'pos_thue_nop', label: 'Thuế - số đã khai', key: 'id' },
  { name: 'pos_ho_doi', label: 'Nhật ký đổi hộ đang bán', key: 'id' },   // DONVI-1b (bước 120): chỉ thêm
  { name: 'pos_phien_test', label: 'Sổ các lần test ở quầy', key: 'id' },   // BAN-THAT-1 (bước 136): chỉ thêm
  { name: 'pos_ban_that', label: 'Dấu đã bán thật', key: 'id' },   // BAN-THAT-2 (bước 138)

  // Sổ nợ kho — việc chưa gửi được sang SX. Mất là mất luôn dấu vết hàng
  // đã bán mà kho chưa trừ.
  { name: 'pos_stock_pending', label: 'Sổ nợ kho', key: 'id' },
  { name: 'pos_order_log', label: 'Nhật ký đơn', key: 'id' },   // POS-NEN-v1 (P19)
  { name: 'pos_doi_soat_ghi', label: 'Sổ đối soát (két, sao kê)', key: 'id' },
  { name: 'pos_phien_thanh_toan', label: 'Phiên thanh toán', key: 'id' },   // P3
  { name: 'pos_chong_trung', label: 'Mã lượt bấm ghi tiền', key: 'ma' },   // CHONG-TRUNG-1 (bước 070): băm thân, không SĐT / PIN
  { name: 'pos_payos_su_kien', label: 'Báo tiền về payOS', key: 'id' },     // P3
  { name: 'pos_tien_ve_xu_ly', label: 'Sổ đã xử lý tiền về (Đối soát)', key: 'id' },   // DOISOAT-XULY-1 (bước 100)
  { name: 'pos_nhat_ky_pin', label: 'Nhật ký PIN khách', key: 'id' },       // P3
  { name: 'pos_danh_gia_moi', label: 'Đánh giá Google - Lời mời', key: 'id' },   // DANH-GIA-1: bảng của bước 063
  { name: 'pos_don_app', label: 'Đơn từ App KH', key: 'id' },               // SAOLUU-2: bảng của KH-MUA-1 (bước 006) — chưa có thì bangDangCo bỏ qua
  { name: 'pos_so_hoa_don', label: 'Sổ số hoá đơn', key: 'id' },            // CK-NOIDUNG-1 (bước 019): số hoá đơn đã cấp theo ngày
  { name: 'pos_man_khach_quay', label: 'Màn khách - Máy quầy', key: 'id' },     // MANKHACH-1 (bước 009): mã ghép + phiên QR đang hiện
  { name: 'pos_man_khach_may', label: 'Màn khách - Máy đã ghép', key: 'id' },   // MANKHACH-1 (bước 009): khoá băm + thu hồi
  { name: 'pos_lenh_in', label: 'Lệnh in (trạm in)', key: 'id' },   // P17 (bước 059): hàng đợi in
  { name: 'pos_tram_in', label: 'Trạm in - Cấu hình', key: 'id', boCot: ['ma_bam'] },   // P17 (bước 059): KHÔNG xuất băm khoá trạm
  { name: 'pos_chuong_trinh', label: 'Chương trình đặc biệt', key: 'id' },   // CT-1a (bước 017): cấu hình chương trình
  { name: 'pos_ngay_sinh_sua', label: 'Sổ sửa ngày sinh', key: 'id' },   // CT-1a (bước 017): sổ chỉ-thêm — không khôi phục bằng file vào máy đang bán
  { name: 'pos_kh_dong_y', label: 'Sổ đồng ý chính sách App', key: 'id' },   // DONG-Y-1 (bước 048): bằng chứng đồng ý — sổ chỉ-thêm, không khôi phục bằng file vào máy đang bán
  { name: 'pos_khach_hoa_don', label: 'Khách - Thông tin hoá đơn', key: 'phone' },   // HO-SO-2 (bước 062)
  { name: 'pos_khach_dia_chi', label: 'Khách - Sổ địa chỉ', key: 'id' },   // SO-DIA-CHI-1 (bước 079)
  { name: 'pos_giao_bao_phi', label: 'Giao hàng - Báo phí', key: 'id' },   // GIAO-1 (bước 021) — không chứa khoá Ahamove
  { name: 'pos_giao_chuyen', label: 'Giao hàng - Chuyến', key: 'id' },
  { name: 'pos_giao_tin', label: 'Giao hàng - Tin Ahamove báo về', key: 'id' },
  { name: 'pos_ma_ahamove', label: 'Giao hàng - Kho mã giảm phí Ahamove', key: 'id' },   // GIAO-MA-1 (bước 051) — mã đủ chữ: file sao lưu chỉ chủ quán tải được
  { name: 'pos_ma_ahamove_dung', label: 'Giao hàng - Lượt dùng mã Ahamove', key: 'id' },

  // Sự cố và lịch sử — ảnh hưởng tiền nên phải giữ
  { name: 'pos_damage_logs', label: 'Hàng hỏng', key: 'id' },
  { name: 'pos_quang_cao', label: 'Quảng cáo trên App', key: 'id' },   // QC-APP-1 (bước 028): cấu hình dải quảng cáo — khôi phục được như chương trình
  { name: 'pos_hoan_tien_mat', label: 'Hoàn tiền mặt khách lẻ', key: 'id' },   // HUY-1 (bước 025): tiền mặt ra két khi huỷ đơn khách lẻ
  // HOAN-TIEN-2 (bước 093): sổ hoàn tiền đã duyệt — ảnh biên lai CK (nhị phân, tới GIOI_HAN_ANH) vượt ô Excel nên KHÔNG xuất cột ảnh
  { name: 'pos_hoan_tien', label: 'Hoàn tiền đã duyệt', key: 'id', boCot: ['anh'] },
  { name: 'pos_promotion_usage', label: 'Lịch sử dùng khuyến mãi', key: 'id' },
  { name: 'pos_invoice_logs', label: 'Nhật ký hoá đơn', key: 'id' },

  // Nhật ký kỹ thuật — giữ để truy nguyên sự cố
  { name: 'pos_sync_logs', label: 'Nhật ký đồng bộ', key: 'id' },
  { name: 'pos_export_logs', label: 'Nhật ký xuất dữ liệu', key: 'id' },

  // KHO-1: nâng cấp dữ liệu + kho (cha trước con). Khôi phục: kho_* chỉ khi kho trống, pos_nang_cap không bao giờ (POST /restore).
  { name: 'pos_nang_cap', label: 'Nâng cấp dữ liệu', key: 'so' },
  { name: 'kho_nhom_nguyen_lieu', label: 'Kho - Nhóm nguyên liệu', key: 'id' },
  { name: 'kho_nha_cung_cap', label: 'Kho - Nhà cung cấp', key: 'id' },
  { name: 'kho_nguyen_lieu', label: 'Kho - Nguyên liệu', key: 'id' },
  { name: 'kho_quy_cach', label: 'Kho - Quy cách đóng gói', key: 'id' },   // KHO-DON-VI-1
  { name: 'kho_anh_nguyen_lieu', label: 'Kho - Ảnh nguyên liệu', key: 'nguyen_lieu_id' },   // KHO-THE-1 (chủ quán 2A): ảnh ≤ 23 KB — base64 vừa ô Excel
  { name: 'kho_nhat_ky_sua', label: 'Kho - Nhật ký sửa', key: 'id' },   // KHO-SUA-LOAT-1 A4: nhật ký sửa nguyên liệu / nhà cung cấp (+ HUONG-DAN-PHA-1: đối tượng 'mon' — đổi cách pha)
  { name: 'kho_nhom_cong_thuc', label: 'Kho - Nhóm công thức', key: 'id' },
  { name: 'kho_san_pham', label: 'Kho - Sản phẩm', key: 'pos_product_id' },
  { name: 'kho_cong_thuc', label: 'Kho - Công thức', key: 'id' },
  { name: 'kho_dinh_muc', label: 'Kho - Định mức', key: 'id' },
  { name: 'kho_phieu', label: 'Kho - Phiếu', key: 'id' },
  { name: 'kho_lo', label: 'Kho - Lô', key: 'id' },
  { name: 'kho_phieu_dong', label: 'Kho - Dòng phiếu', key: 'id' },
  // KHO-GON-1 (bước 033): việc hôm nay, diễn biến, đã xem theo người, ảnh chốt kiểm kê — mẫu trước việc
  { name: 'kho_viec_mau', label: 'Kho - Mẫu việc', key: 'id' },
  { name: 'kho_viec', label: 'Kho - Việc theo ngày', key: 'id' },
  { name: 'kho_dien_bien', label: 'Kho - Diễn biến', key: 'id' },
  { name: 'kho_dien_bien_xem', label: 'Kho - Đã xem diễn biến', key: 'nguoi' },
  { name: 'kho_chot', label: 'Kho - Chốt kiểm kê', key: 'id' },
  // LAM-LAI-1 (bước 091): lượt làm lại ly + từng ly — xuất để xem / đối soát; máy đang bán: chặn (danh sách bảng không khôi phục bên dưới); máy trống: chép (KHOIPHUC-1)
  { name: 'kho_lam_lai', label: 'Kho - Làm lại ly', key: 'id' },
  { name: 'kho_lam_lai_dong', label: 'Kho - Làm lại ly (từng món)', key: 'id' },

  // ND-API-1 (Q-B, chủ quán 13.11): kho nội dung App KH (bước 027). `nd: true` — export-all KHÔNG ghi trang thô (ảnh / bản 1 MB vượt ô Excel
  // 32.767 ký tự) mà ghi MỘT trang TRANG_ND = tệp Xuất của /api/nd cắt nhỏ; khôi phục Excel bỏ qua (BANG_KHOI_PHUC) — dựng lại ở /admin › Nhập toàn bộ.
  { name: 'nd_ban', label: 'Nội dung App - Bản', key: 'so_ban', nd: true },
  { name: 'nd_nhap', label: 'Nội dung App - Nháp', key: 'khoa', nd: true },
  { name: 'nd_anh', label: 'Nội dung App - Ảnh', key: 'ma', nd: true },
  { name: 'nd_nhat_ky', label: 'Nội dung App - Nhật ký', key: 'id', nd: true },
  { name: 'nd_khoa_sao_luu', label: 'Nội dung App - Khoá sao lưu', key: 'id', nd: true },   // chỉ băm khoá — không ra file
  { name: 'nd_hen', label: 'Nội dung App - Lịch hẹn', key: 'id', nd: true },   // ND-HEN-1 (bước 116): lịch đang chờ nằm trong tệp Xuất (hen[])
  { name: 'nd_nhat_ky_hen', label: 'Nội dung App - Nhật ký hẹn', key: 'id', nd: true },
  { name: 'nd_lan_sai', label: 'Nội dung App - Lần sai', key: 'khoa', nd: true },
  // THONG-BAO-1 (bước 047): máy nhận thông báo — KHÔNG xuất token / endpoint / khoá máy (App tự đăng ký lại); tin đã gửi = khoá chống trùng + nhật ký
  { name: 'tb_thiet_bi', label: 'App - Máy nhận thông báo', key: 'id', boCot: ['dia_chi', 'p256dh', 'auth'] },
  { name: 'tb_da_gui', label: 'App - Tin đã gửi', key: 'id' },
  { name: 'pos_kh_passkey', label: 'App - Face ID, vân tay', key: 'id', boCot: ['ma_khoa', 'khoa_cong_khai'] },   // FACEID-1 (bước 110): không xuất khoá — khách tự bật lại
  // THONG-BAO-KM-1 (bước 083, chủ quán 10.12 câu 10): tin ưu đãi — xuất để xem; khôi phục BỎ QUA trang (BANG_TIN_KM, lapKeHoachBoKhoa) chứ không chặn cả tệp
  { name: 'tb_km_loai', label: 'App - Loại tin ưu đãi', key: 'ma' },
  { name: 'tb_km_tin', label: 'App - Tin ưu đãi', key: 'id' },
  { name: 'tb_km_nhan', label: 'App - Hộp tin khách', key: 'id' },
  { name: 'tb_km_gui', label: 'App - Lượt gửi tin ưu đãi', key: 'id' },
  { name: 'tb_km_mo', label: 'App - Lượt mở tin', key: 'id' },
  { name: 'tb_km_dong_y', label: 'App - Sổ đồng ý nhận tin', key: 'id' },
  { name: 'tb_km_luat', label: 'App - Tin tự động', key: 'ma' },   // THONG-BAO-KM-2 (bước 085): công tắc + chữ mẫu luật tự động
  // THONG-BAO-POS-1 (bước 077): máy NHÂN VIÊN nhận tin — cùng khuôn tb_thiet_bi (KHÔNG xuất endpoint / khoá); nhãn ≤ 31 ký tự (tên trang Excel)
  { name: 'nv_tb_may', label: 'POS - Máy NV nhận thông báo', key: 'id', boCot: ['dia_chi', 'p256dh', 'auth'] },
  { name: 'nv_tb_da_gui', label: 'POS - Tin đã báo nhân viên', key: 'su_kien' },
  // DOC-BAO-CAO-1 (bước 112): khoá đọc của app Chi Mai — KHÔNG xuất băm khoá; nhật ký mỗi lần Chi Mai đọc
  { name: 'pos_chimai_khoa', label: 'Chi Mai - Khoá đọc', key: 'id', boCot: ['ma_bam'] },
  { name: 'pos_chimai_nhat_ky', label: 'Chi Mai - Nhật ký đọc', key: 'id' }
];
// ANH-MON-1 (chủ quán 27.11): bảng CỐ Ý không xuất Excel — ảnh món là base64 ~160.000 ký tự / ảnh, một ô Excel chứa tối đa 32.767 ký tự (xuất sẽ cắt cụt).
// Phép chốt "đủ bảng" (cong_cu/thu_SAOLUU2.js D2c) miễn ĐÚNG các bảng ở đây; thêm bảng vào danh sách này phải có lý do ghi cạnh và hỏi chủ quán.
// SAOLUU-NHE-1: ảnh + tiếng báo đi cửa riêng /tu-dong/anh (utils/saoLuuNen.js BANG_ANH); sổ thay đổi Cài đặt nằm trong tệp nén, chỉ để xem.
// kho_anh_phieu (KHO-GON-2, chủ quán duyệt 28.11 Q3): ảnh hoá đơn phiếu nhận ≤ 400 KB base64 — vượt ô Excel 32.767 ký tự, cùng lý do pos_anh_mon.
// pos_am_thanh (AM-THANH-1, phiếu 02.12 A5): tiếng báo ≤ 100 KB base64 — vượt ô Excel. Đã đọc backup.js: không có đường gửi tệp nhị phân, nên cùng khuôn ảnh món; mất thì tải lại.
// pos_anh_the (ANH-THE-1, chủ quán duyệt 07.12 cách 1): ảnh gói nạp / gift / hạng / nhóm ≤ 200 KB base64 — vượt ô Excel, cùng lý do pos_anh_mon; mất thì tải lại.
// pos_anh_the_them (ANH-APP-1, bước 074): CÙNG ảnh của pos_anh_the (ô cố định Bán hàng, quà) ≤ 200 KB base64 — vượt ô Excel; bảng tách chỉ vì CHECK 071 đóng loại.
// pos_nhat_ky_cai_dat (NHATKY-CAIDAT-1, chủ quán duyệt kế hoạch 10.12 §3.1): sổ thay đổi Cài đặt chỉ-thêm — KHÔNG vào tệp sao lưu, nên tệp không xoá /
//   ghi đè / chèn dòng khôi phục giả, và khôi phục tệp không bị chặn vì "trang không khôi phục" (sổ có dòng sau mọi lần lưu Cài đặt).
// kho_anh_viec (GIAO-VIEC-1, phiếu Đề xuất B chủ quán xem 08.12): ảnh khi xong việc ≤ 200 KB base64 — vượt ô Excel; giữ 30 ngày rồi dọn; mất ảnh không mất tiền.
const BANG_KHONG_XUAT_EXCEL = ['pos_anh_mon', 'kho_anh_phieu', 'pos_am_thanh', 'pos_anh_the', 'pos_anh_the_them', 'kho_anh_viec', 'pos_nhat_ky_cai_dat'];
const TRANG_ND = 'Nội dung App (JSON)';
// THONG-BAO-KM-1 (chủ quán 10.12 câu 10): tệp cũ làm sống lại tin hẹn (gửi lại cho khách) + lệch khoá chống gửi đôi; sổ đồng ý chỉ-thêm.
// Bỏ qua TRANG (không chặn cả tệp như danh sách trang tiền ngay dưới): tb_km_loai luôn có dòng mẫu → chặn thì mọi tệp toàn bộ không khôi phục được.
const BANG_TIN_KM = ['tb_km_loai', 'tb_km_tin', 'tb_km_nhan', 'tb_km_gui', 'tb_km_mo', 'tb_km_dong_y', 'tb_km_luat'];
const BANG_KHOI_PHUC = BACKUP_TABLES.filter((t) => !t.nd);   // một chỗ lọc cho xem trước + khôi phục: trang mang nhãn bảng nd_* cũng không vào nd_*
const BANG_CHI_CHU_XEM = ['pos_quyen_them_nk', 'pos_nhat_ky_hoat_dong', 'pos_chimai_khoa', 'pos_chimai_nhat_ky'];   // QUYEN-THEM-1 / NHAT-KY-1 (Q6) / DOC-BAO-CAO-1: /backup/info chỉ chủ quán thấy tên + số dòng (người có export_data khác không)

// P26d (Q3, chủ quán mở rộng 18.10 + Q7a 19.10): bảng dính tiền — xuất / sao lưu được, KHÔNG khôi phục bằng file vào máy ĐANG BÁN
// (chặn 400; KHOIPHUC-1: máy TRỐNG + tệp toàn bộ + PIN chủ quán → chế độ sổ tiền chép cả danh sách, trừ LUON_BO_SO_TIEN):
// ví, đơn, chi tiết đơn, sổ ví, yêu cầu hoàn · điểm, gói khách, thẻ, voucher, đền bù (hàng hỏng), lượt mã giảm · mã ưu đãi khách mới
// (cổng chống nhận điểm / voucher hai lần), nhật ký đơn (sổ thu tiền), lượt dùng khuyến mãi.
const BANG_KHONG_KHOI_PHUC = ['pos_wallets', 'pos_orders', 'pos_order_items', 'pos_balance_transactions', 'pos_refund_requests',
  'pos_point_transactions', 'pos_customer_packages', 'pos_membership_purchases', 'pos_voucher_grants', 'pos_doi_qua', 'pos_damage_logs',
  'pos_discount_codes', 'pos_signup_codes', 'pos_order_log', 'pos_promotion_usage',
  'pos_phien_thanh_toan', 'pos_payos_su_kien', 'pos_nhat_ky_pin',   // P3: phần giữ tài khoản, tiền về payOS, dấu vết xoá PIN
  'pos_qua_da_nhan',   // VI-QUA-1: file cũ không được xoá dấu "SĐT đã nhận quà" (nhận lại lần hai)
  'pos_gioi_thieu',   // GIOI-THIEU-1: file cũ không được xoá dấu "đã chốt thưởng" (thưởng lần hai)
  'pos_don_app',   // SAOLUU-2: đơn từ App KH gắn với đơn / phiên thanh toán
  'pos_so_hoa_don',   // CK-NOIDUNG-1: khôi phục sổ số cũ sẽ cấp lại số đã dùng
  'pos_doi_soat_ghi',   // chủ quán 01.11: sổ két / sao kê là sổ tiền — không ghi đè bằng file cũ
  'pos_tien_ve_xu_ly',   // DOISOAT-XULY-1: file cũ xoá dấu "đã xử lý" (dòng tiền về đỏ lại) hoặc làm sống dấu đã mở lại — sổ chỉ thêm
  'pos_man_khach_quay', 'pos_man_khach_may',   // MANKHACH-1: ghép máy — khôi phục file cũ làm sống lại màn khách đã thu hồi
  'pos_lenh_in', 'pos_tram_in',   // P17: file cũ làm sống lại lệnh 'cho' → trạm in lại tờ đã in (trái luật 5); khoá trạm không đi qua file
  'pos_ngay_sinh_sua',   // CT-1a: sổ sửa ngày sinh chỉ-thêm — ghi đè bằng file cũ làm mất dấu ai đã sửa
  'pos_kh_dong_y',   // DONG-Y-1: sổ đồng ý Chính sách riêng tư chỉ-thêm — file cũ không được xoá / ghi đè bằng chứng
  'pos_giao_bao_phi', 'pos_giao_chuyen', 'pos_giao_tin',   // GIAO-1: phí ship / phí Ahamove / chống xử lý tin lặp — sổ tiền
  'pos_ma_ahamove', 'pos_ma_ahamove_dung',   // GIAO-MA-1: file cũ làm sống lại mã đã dùng hết / đã hỏng — không ghi đè
  'pos_pin_chu_quan',   // HANG-1: file cũ không được đặt lại PIN chủ quán / gỡ khoá sai PIN — quên PIN: chủ quán nhờ chat soạn cách xoá PIN (không có nút)
  'pos_membership_tiers',   // HANG-1 câu 4a (chủ quán 05.11): % giảm, gói, cách có hạng chỉ sửa ở Cài đặt có PIN chủ quán — file không vượt PIN
  'pos_hoan_tien_mat',   // HUY-1: tiền mặt ra két — sổ tiền, file cũ không ghi đè
  'pos_hoan_tien',   // HOAN-TIEN-2: sổ tiền trả ra khi hoàn — file cũ xoá dòng thì trần hoàn mở lại (hoàn lần hai)
  'pos_quyen_them_nk',   // QUYEN-THEM-1: nhật ký trao quyền chỉ-thêm — file cũ / sửa tay không được xoá hay giả dòng trao / thu
  'pos_nhat_ky_hoat_dong',   // NHAT-KY-1 (Q6): nhật ký hoạt động chỉ-thêm — file không xoá / giả dòng "ai làm gì"
  'pos_xoa_tai_khoan',   // XOA-TK-1: file cũ ghi đè nhật ký xoá = SĐT khách đã xoá không bao giờ được ẩn danh lại
  'pos_khoa_khach',   // KHOA-KH-1: nhật ký khoá chỉ-thêm — file cũ không được mở khoá ngầm khách đang khoá ở máy đang bán
  'tb_thiet_bi', 'tb_da_gui',   // THONG-BAO-1: tệp không mang token máy (khôi phục = máy vô dụng); khôi phục tin đã gửi làm lệch khoá chống trùng
  'pos_kh_passkey',   // FACEID-1: tệp không mang khoá; file cũ không được làm sống lại máy đã gỡ
  'nv_tb_may', 'nv_tb_da_gui',   // THONG-BAO-POS-1: cùng lý do — máy nhân viên (tệp không mang khoá máy), tin đã báo (khoá chống trùng)
  'pos_goi_nap',   // NAP-1 (chủ quán 06.11): gói nạp chỉ chủ quán + PIN sửa — file cũ không vượt PIN (gói "trả ít → vào nhiều" là lối tạo tiền ví)
  'pos_gift_card_menh_gia', 'pos_gift_card_cai_dat', 'pos_gift_card',   // QUA-TANG-1: mệnh giá / trần là lối tạo tiền ví; thẻ là tiền khách đã trả
  'pos_don_ct',   // CT-1b: file cũ xoá dòng sổ = trả lượt chương trình lần hai (miễn món thêm lần nữa)
  'pos_don_combo',   // COMBO-1a: sổ combo đi cùng đơn — file cũ chép đè làm lệch chữ bill / Đối soát với dòng đơn đang có
  'pos_kenh', 'pos_gia_kenh', 'pos_combo_kenh', 'pos_mon_ngung_kenh', 'pos_don_kenh', 'pos_kenh_chuyen',   // KENH-1b: sổ tiền sàn chuyển về (chỉ thêm) · KENH-1a: % kênh / giá riêng chỉ chủ quán + PIN sửa (lối đổi tiền, như gói nạp); đơn sàn là sổ tiền sàn trả sau
  'pos_yeu_cau', 'pos_viec_cai_dat',   // VIEC-DUYET-1: file cũ làm sống lại yêu cầu 'cho' (duyệt lại → in mã lần nữa) / mở quyền "Chỉ chủ quán" không qua PIN
  'kho_lam_lai', 'kho_lam_lai_dong',   // LAM-LAI-1: file cũ làm sống lại lượt 'cho_duyet' (duyệt lại → trừ kho + in lần nữa) / xoá dấu hao hụt
  'pos_ho_kd',   // DONVI-1a: hộ nhận tiền (pháp lý, MST) chỉ chủ quán + PIN sửa — file cũ không vượt PIN
  'pos_thue_luat', 'pos_thue_nghe', 'pos_thue_so', 'pos_thue_so_dc', 'pos_thue_nop',   // THUE-MAU-1: sổ đã chốt / số đã khai không sửa; loại hình, luật chỉ chủ quán + PIN
  'pos_ho_doi',   // DONVI-1b: nhật ký đổi hộ + tiền máy tính lúc rút khay — két theo hộ đọc, file cũ không ghi đè
  'pos_phien_test',   // BAN-THAT-1: sổ bật / tắt test — khôi phục đè có thể mở lại một phiên đã tắt
  'pos_ban_that',   // BAN-THAT-2: tệp cũ xoá dấu thì nút xoá số liệu mở lại trên quán đang bán thật
  'pos_chimai_khoa', 'pos_chimai_nhat_ky'];   // DOC-BAO-CAO-1: file cũ không làm sống lại khoá Chi Mai đã thu hồi / không xoá nhật ký đọc

/** Trang _Metadata của mọi file sao lưu — backup_date giờ VN dạng T: khôi phục nhận ra file MỚI (GIO-VN-1), không đổi giờ. */
const metaTep = (bang) => ({ backup_date: getNow(), system: 'POS Tứ Quý Đường', version: '1.0', tables: bang });
const themTrangMeta = (wb, bang) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([metaTep(bang)]), '_Metadata');

// KHOIPHUC-1 (chủ quán Q3): chế độ sổ tiền chép MỌI trang tiền, TRỪ trang gắn với máy cũ — bỏ trang (không chặn cả tệp), máy mới giữ của mình:
// PIN chủ quán (tệp không mang PIN mới), máy nhận thông báo khách / nhân viên (tệp không mang khoá máy), ghép màn khách, trạm in + lệnh in (luật 5).
const LUON_BO_SO_TIEN = ['pos_pin_chu_quan', 'pos_kh_passkey', 'tb_thiet_bi', 'nv_tb_may', 'pos_man_khach_quay', 'pos_man_khach_may', 'pos_tram_in', 'pos_lenh_in',
  'pos_chimai_khoa'];   // DOC-BAO-CAO-1: máy mới không nhận khoá Chi Mai của máy cũ (tệp cũng không mang băm)
const BANG_TIEN_CHEP = BANG_KHONG_KHOI_PHUC.filter((b) => !LUON_BO_SO_TIEN.includes(b));
// KHOIPHUC-1b (chủ quán Q3 a): sau khôi phục sổ tiền, mã khách mới bắt đầu cách mã lớn nhất của tệp chừng này — khách tạo trên máy cũ SAU giờ sao
// lưu (không có trong tệp) mang mã nằm trong khoảng đó, token App còn trên điện thoại họ không trỏ sang một khách mới của máy này.
const KHOANG_MA_SAU_KHOI_PHUC = 1000000;
async function dayMaKhach(tx) {
  const r = await tx.run(`UPDATE sqlite_sequence SET seq = MAX(seq, (SELECT COALESCE(MAX(id), 0) FROM pos_customers)) + ? WHERE name = 'pos_customers'`,
    [KHOANG_MA_SAU_KHOI_PHUC]);
  if (!r.changes) await tx.run("INSERT INTO sqlite_sequence (name, seq) SELECT 'pos_customers', COALESCE(MAX(id), 0) + ? FROM pos_customers", [KHOANG_MA_SAU_KHOI_PHUC]);
}

/** P26d — MỘT vị từ cho xem trước và khôi phục (Q7d): các trang tiền CÓ DÒNG của tệp. Rỗng → khôi phục danh mục như cũ; có → chế độ sổ tiền. */
const trangTien = (wb) => wb.SheetNames.filter((s) => BANG_KHONG_KHOI_PHUC.includes(BACKUP_TABLES.find((t) => tenTrang(t) === s)?.name)
  && docTrang(wb.Sheets[s]).length > 0);
const traMayCo = (res, bang) => res.status(400).json({ code: 'KHOI_PHUC_TRANG_TIEN_BI_CHAN', bang,
  error: `${LOI_MAY_CO}. Tệp có trang tiền (${bang.join(', ')}) — muốn khôi phục danh mục / cài đặt thì xoá các trang đó khỏi tệp rồi khôi phục lại` });

/** Tệp "Sao lưu toàn bộ" — _Metadata kê nhiều bảng và có ĐỦ trang của mọi bảng tiền nó kê mà máy có (trang trống vẫn tính). Trả các trang thiếu | null. */
async function trangThieu(wb) {
  const ke = String(docMeta(wb).tables ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (ke.length < 2) return ['tệp một bảng — cần tệp "Sao lưu toàn bộ"'];
  const thieu = (await bangDangCo()).filter((t) => BANG_TIEN_CHEP.includes(t.name) && ke.includes(t.name) && !wb.SheetNames.includes(tenTrang(t))).map((t) => t.label);
  return thieu.length ? thieu : null;
}

/**
 * KHOIPHUC-1 — cổng chung của xem trước + khôi phục khi tệp có trang tiền. Thứ tự: máy trống (đo NGOÀI giao dịch — chỉ báo sớm, máy đang bán nhận
 * đúng lời như trước, không bị hỏi PIN) → tệp toàn bộ → PIN chủ quán (chỉ khôi phục; kiemPinChuQuan ghi bộ đếm bằng `run` ngoài nên PHẢI trước
 * giao dịch). Phép đo quyết định chạy lại TRONG giao dịch (truocKhi). Trả false khi đã trả lời lỗi.
 */
async function congSoTien(req, res, wb, bang, canPin) {
  if (!(await mayTrong(query))) { traMayCo(res, bang); return false; }
  const thieu = await trangThieu(wb);
  if (thieu) {
    res.status(400).json({ code: 'KHOI_PHUC_TEP_KHONG_DU', thieu,
      error: `Khôi phục sổ tiền cần tệp "Sao lưu toàn bộ" đủ trang — tệp thiếu: ${thieu.join(', ')}` });
    return false;
  }
  return !canPin || quaPin(req, res);
}

/** KHOIPHUC-1 — cổng "khách đã xoá còn SĐT thật" chung cho xem trước + khôi phục (chủ quán biết ngay lúc xem). Trả true khi đã trả lời lỗi. */
function traKhachLo(res, keHoach) {
  const khachLo = khachXoaConSo(keHoach, TIEN_TO_XOA);
  if (!khachLo.length) return false;
  res.status(400).json({ code: 'KHOI_PHUC_KHACH_DA_XOA', khach: khachLo.slice(0, 20),
    error: `Trang "Khách hàng" của tệp còn số điện thoại thật của khách đã tự xoá tài khoản (mã ${khachLo.slice(0, 5).join(', ')}) — dùng tệp máy xuất, không sửa tay` });
  return true;
}

/**
 * SAOLUU-DEM-1 — kế hoạch khôi phục dùng CHUNG cho xem trước + khôi phục: dòng khoá sao lưu tự động trong tệp bị bỏ qua (khoá cũ không sống lại);
 * trang Cài đặt chỉ còn dòng khoá → bỏ qua cả trang (không xoá gì).
 * BAO-MAT-POS-1 (Q7, chủ quán 02.12): trang Tài khoản nhân viên luôn BỎ QUA (tệp không mang băm mật khẩu; tệp cũ không được ghi đè mật khẩu /
 * vai trò / làm sống lại người đã xoá) — bỏ qua chứ không chặn cả tệp, để khôi phục tệp toàn bộ vẫn chạy cho các trang khác.
 */
async function lapKeHoachBoKhoa(wb, { soTien = false } = {}) {
  const keHoach = await lapKeHoach(wb, BANG_KHOI_PHUC);
  for (const m of keHoach) {
    if (soTien && LUON_BO_SO_TIEN.includes(m.table) && m.status === 'se_khoi_phuc') {
      Object.assign(m, { status: 'skipped', code: 'GAN_VOI_MAY_CU', reason: 'Gắn với máy cũ (PIN / máy nhận thông báo / màn khách / trạm in) — máy này giữ của mình' });
      delete m.dong;
      continue;
    }
    if (m.table === 'pos_users' && m.status === 'se_khoi_phuc') {
      Object.assign(m, { status: 'skipped', code: 'NHAN_VIEN_KHONG_KHOI_PHUC', reason: 'Tài khoản nhân viên không khôi phục bằng tệp — sửa ở Cài đặt → Nhân viên' });
      delete m.dong;
      continue;
    }
    if (BANG_TIN_KM.includes(m.table) && m.status === 'se_khoi_phuc') {
      Object.assign(m, { status: 'skipped', code: 'TIN_KM_KHONG_KHOI_PHUC', reason: 'Tin ưu đãi App không khôi phục bằng tệp — tệp cũ làm sống lại tin hẹn (gửi lại cho khách)' });
      delete m.dong;
      continue;
    }
    if (m.table !== 'pos_settings' || m.status !== 'se_khoi_phuc') continue;
    // DONVI-1a: máy đang bán giữ khoá hộ của mình (tệp cũ không đổi hộ đang bán); máy trống (sổ tiền) nhận theo tệp, cùng bảng pos_ho_kd
    m.dong = m.dong.filter((d) => d.key !== khoaTuDong.KHOA_CAI_DAT && (soTien || !KHOA_HO.includes(d.key)));
    m.fileRows = m.dong.length;
    if (!m.dong.length) { m.status = 'skipped'; m.code = 'TRANG_TRONG'; m.reason = 'Không có dữ liệu'; delete m.dong; }
  }
  return keHoach;
}

/** KHO-1: chỉ các bảng ĐANG CÓ — bước nâng cấp hỏng (thiếu bảng kho_*) không được kéo sập sao lưu, lúc cần sao lưu nhất. */
async function bangDangCo() {
  const co = new Set((await query("SELECT name FROM sqlite_master WHERE type = 'table'")).map((r) => r.name));
  return BACKUP_TABLES.filter((t) => co.has(t.name));
}

/**
 * GET /api/pos/backup/info
 * Thông tin database + thống kê số dòng từng bảng
 */
router.get('/info', authenticate, checkPermission('export_data'), async (req, res) => {
  try {
    const tables = [];
    for (const t of await bangDangCo()) {
      if (BANG_CHI_CHU_XEM.includes(t.name) && !duocLam(req.user, CHI_CHU)) continue;   // QUYEN-THEM-1 luật 2: chỉ chủ quán biết có việc trao quyền
      const result = await demDong(t.name);
      tables.push({
        name: t.name,
        label: t.label,
        count: result[0]?.count || 0
      });
    }

    const totalRows = tables.reduce((sum, t) => sum + t.count, 0);

    res.json({
      type: 'turso_cloud',
      status: 'connected',
      tables,
      totalRows,
      message: 'Backup qua Excel - xuất/nhập từng bảng hoặc tất cả'
    });
  } catch (err) {
    loiMayChu(res, err, 'sao lưu');   // BAO-MAT-POS-1: không lộ chữ lỗi nội bộ
  }
});

/** Trang nội dung App. Lỗi của nội dung App KHÔNG được làm hỏng bản sao lưu dữ liệu POS (soát vòng 3): trang ghi dòng lỗi, phần POS vẫn xuất. */
async function dongNoiDungApp() {
  try {
    return chiaPhan(JSON.stringify(await xuatNoiDungApp())).map((du_lieu, i) => ({ phan: i + 1, du_lieu }));
  } catch (err) {
    console.error('[export-all] nội dung App LỖI:', err.message);
    return [{ phan: 0, du_lieu: '', loi: 'Chưa xuất được nội dung App — tải bản sao ở /admin › Xuất toàn bộ, hoặc thử lại sau' }];
  }
}

// SAOLUU-NHE-1: quá chừng này dòng thì "Tải tất cả" đưa tệp nén thay Excel — đo kho giả: 64.000 dòng dựng Excel ngốn thêm ~380 MB bộ nhớ của máy chủ quầy.
const EXCEL_TOI_DA_DONG = 20000;
const NHAT_KY_CAI_DAT = { name: 'pos_nhat_ky_cai_dat', label: 'Nhật ký Cài đặt', key: 'id' };   // chỉ ở tệp nén, để xem: khôi phục coi là trang lạ, bỏ qua (NHATKY-CAIDAT-1)
const LAN_DUNG = 3;
// Có dòng mới ở các sổ này giữa lúc đọc = số dư, đơn, gói trong tệp có thể lệch nhau (tệp không khôi phục được). Sổ phụ (nhật ký, báo phí ship, tin đã gửi) không kể.
const SO_PHAI_YEN = ['pos_orders', 'pos_order_log', 'pos_balance_transactions', 'pos_point_transactions', 'pos_customer_packages', 'pos_membership_purchases', 'pos_voucher_grants',
  'pos_gift_card', 'pos_refund_requests', 'pos_hoan_tien', 'pos_hoan_tien_mat', 'pos_damage_logs',
  'pos_xoa_tai_khoan'];   // khách tự xoá tài khoản: SĐT đổi ở mọi bảng
/**
 * MỘT lượt xuất cả kho: chụp mốc cuối mọi bảng → dựng tệp → chụp lại. Sổ tiền có dòng mới giữa lúc đọc (nạp ví: số dư đã mới mà sổ ví trong tệp còn thiếu
 * dòng) thì dựng lại, tối đa LAN_DUNG lần. Vẫn đổi (quán đang đông) → trả tệp cuối kèm dang_doi: cửa tự động gửi nhưng KHÔNG tính là đã có bản sao.
 */
async function xuatYen(dung, res) {
  for (let lan = 1; ; lan++) {
    if (res.destroyed) throw new Error('Bên nhận đã bỏ trong lúc dựng tệp');
    const co = await bangDangCo(), moc = await nen.mocCuoi(query, co), tep = await dung(co, moc);
    let giu = false;
    try {
      const tien = co.filter((t) => SO_PHAI_YEN.includes(t.name)), sau = await nen.mocCuoi(query, tien);
      const doi = tien.filter((t) => sau[t.name] !== moc[t.name]).map((t) => t.name);
      giu = !doi.length || lan === LAN_DUNG;
      if (doi.length) console.warn(`[sao-luu] sổ đổi trong lúc dựng (lần ${lan}): ${doi.join(', ')}`);
      if (giu) return { ...tep, dang_doi: doi.length > 0 };
    } finally { if (!giu && tep.tep) await fs.promises.rm(tep.tep, { force: true }); }
  }
}
/** Số dòng cả kho — chỉ cho nút tải tay (đếm = quét, không gọi ở lượt đêm). */
const tongDong = async () => Number((await query(`SELECT ${(await bangDangCo()).map((t) => `(SELECT COUNT(*) FROM ${t.name})`).join(' + ')} AS n`))[0].n);

/** SAOLUU-NHE-1 — tệp "Sao lưu toàn bộ" dạng nén: cùng trang, cùng dòng, cùng cột bỏ với tệp Excel; ghi dần ra đĩa. → { tep, co, sha256, dong, filename } */
async function dungTepNen(co, moc) {
  const t0 = Date.now();
  const nk1 = (await query("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [NHAT_KY_CAI_DAT.name])).length ? [NHAT_KY_CAI_DAT] : [];
  const ds = [...co.filter((t) => !t.nd), ...nk1].map((t) => ({ trang: tenTrang(t), bang: t.name, dong: dongXuat(t, moc) }));
  if (co.some((t) => t.nd)) ds.push({ trang: TRANG_ND, bang: 'nd', dong: (async function* () { yield (await dongNoiDungApp()).map((d) => ({ phan: d.phan, du_lieu: d.du_lieu, loi: d.loi ?? null })); }()) });
  const t = await nen.ghiTep('toan_bo', metaTep(co.map((x) => x.name).join(', ')), ds);
  console.log(`[sao-luu-nen] ${t.dong} dong, ${t.co} byte, ${Date.now() - t0}ms`);
  return { ...t, filename: `POS-backup-${getToday()}.jsonl.gz` };
}

/** Gửi tệp nén rồi xoá khỏi đĩa tạm (kể cả khi bên nhận bỏ giữa chừng → ném). */
async function guiTepNen(res, t, them = {}) {
  try {
    res.set({ 'Content-Type': 'application/gzip', 'Content-Disposition': `attachment; filename="${t.filename}"`, 'Content-Length': String(t.co), 'Cache-Control': 'no-store', 'X-TQD-SHA256': t.sha256, 'X-TQD-Dong': String(t.dong), ...them });
    await pipeline(fs.createReadStream(t.tep), res);
  } finally { await fs.promises.rm(t.tep, { force: true }); }
}

/**
 * SAOLUU-DEM-1 (A1) — MỘT hàm dựng tệp "Sao lưu toàn bộ": cả tải tay (/export-all) lẫn cửa tự động (/tu-dong) gọi hàm này, không có bản dựng thứ hai.
 * Trả { buffer, filename }; lỗi thì ném cho nơi gọi.
 */
async function dungTepSaoLuu(co, moc) {
  const t0 = Date.now();
  const wb = XLSX.utils.book_new();

  for (const t of co.filter((x) => !x.nd)) {
    const rows = await docBang(t, moc);
    console.log(`[export-all] ${t.name}: ${rows.length} dong (${Date.now() - t0}ms)`);
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, tenTrang(t));
  }
  if (co.some((x) => x.nd)) {   // ND-API-1: một trang = tệp Xuất nội dung App, mỗi ô ≤ 30.000 ký tự (chiaPhan của dọn thử)
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(await dongNoiDungApp()), TRANG_ND);
  }

  // KHOIPHUC-1 (soát vòng 3): kê đúng bảng ĐÃ XUẤT — máy có bước nâng cấp hỏng thiếu bảng thì tệp không kê bảng đó (trangThieu đọc danh sách này)
  themTrangMeta(wb, co.map((t) => t.name).join(', '));

  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  const filename = `POS-backup-${getToday()}.xlsx`;
  console.log(`[export-all] xong sau ${Date.now() - t0}ms, gui file ${filename}`);
  return { buffer, filename };
}

/** Gửi tệp Excel; xong khi đã gửi HẾT, bên nhận bỏ giữa chừng → ném (như guiTepNen). */
const guiTepXlsx = async (res, { buffer, filename }) => {
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', String(buffer.length));
  await new Promise((r) => setTimeout(r, 20));   // dựng Excel chiếm trọn tiến trình: nhường một nhịp để thấy bên nhận đã bỏ trong lúc đó
  await pipeline(Readable.from([buffer]), res);
};

/**
 * GET /api/pos/backup/export-all
 * Xuất tất cả data thành 1 file Excel (nhiều sheet)
 */
router.get('/export-all', authenticate, async (req, res) => {
  console.log('[export-all] BUILD=paged-v3 bat dau xuat...');
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ error: 'Chỉ owner mới có quyền backup' });
    }
    if (await tongDong() > EXCEL_TOI_DA_DONG) return await guiTepNen(res, await xuatYen(dungTepNen, res));
    await guiTepXlsx(res, await xuatYen(dungTepSaoLuu, res));
  } catch (err) {
    console.error('[export-all] LOI:', err);
    if (res.headersSent) return res.destroy();
    loiMayChu(res, err, 'sao lưu');   // BAO-MAT-POS-1: không lộ chữ lỗi nội bộ
  }
});

/**
 * GET /api/pos/backup/tu-dong — SAOLUU-DEM-1: Google Apps Script mỗi đêm lấy đúng tệp của /export-all bằng khoá `posk_…` (Authorization: Bearer).
 * Không vé đăng nhập. Khoá sai / thiếu / thu hồi / vé POS → 401 CHUA_DANG_NHAP (một câu chung). Trần 6 lần / giờ / IP, đúng lẫn sai → 429.
 * KHÔNG ghi khoá / tiêu đề Authorization ra log ở đâu cả.
 * SAOLUU-NHE-1: `?dang=nen` → tệp nén (tiêu đề X-TQD-SHA256, X-TQD-Dong để script so sau khi cất). Không tham số → Excel như cũ: script Drive bản cũ còn gọi.
 */
const cuaKhoa = (nhom, lam) => async (req, res) => {
  try {
    if (khoaTuDong.chanLuot(nhom + req.ip)) return res.status(429).json({ error: 'Gọi quá nhiều lần — thử lại sau ít phút', code: 'QUA_NHIEU_LAN' });
    const m = /^Bearer (\S+)$/.exec(req.headers.authorization || '');
    if (!m || !(await khoaTuDong.khoaDung(m[1]))) return res.status(401).json({ error: 'Chưa đăng nhập hoặc phiên đã hết — đăng nhập lại', code: 'CHUA_DANG_NHAP' });
    return await lam(req, res, m[1]);
  } catch (err) {
    console.error('[sao-luu-tu-dong] LOI:', err.message);
    if (res.headersSent) return res.destroy();   // đã gửi một phần: cắt kết nối, bên nhận thấy tệp thiếu
    return res.status(500).json({ error: 'Lỗi máy chủ — thử lại sau', code: 'LOI_MAY_CHU' });
  }
};
// thống kê "lần lấy gần nhất" hỏng KHÔNG được làm mất tệp (lỗi phụ không phá đường chính) — chỉ log, không in khoá
const ghiLanLay = (khoa, co) => (co === null ? khoaTuDong.ghiLanLayAnh(khoa) : khoaTuDong.ghiLanLay(khoa, co)).catch((e) => console.error('[sao-luu-tu-dong] khong ghi duoc lan lay gan nhat:', e.message));
router.get('/tu-dong', cuaKhoa('', async (req, res, khoa) => {
  const { dang } = req.query;
  if (dang !== undefined && dang !== 'nen') return res.status(400).json({ error: 'Dạng tệp không hợp lệ', code: 'DANG_SAI' });
  // ghi "lần lấy" chỉ khi đã gửi HẾT: bên nhận bỏ giữa chừng không tính là đã có bản sao, không thì báo trễ 36 giờ bị mù
  if (dang === 'nen') {
    const t = await xuatYen(dungTepNen, res);
    await guiTepNen(res, t, t.dang_doi ? { 'X-TQD-Dang-Doi': '1' } : {});
    return t.dang_doi ? undefined : ghiLanLay(khoa, t.co);
  }
  const tep = await xuatYen(dungTepSaoLuu, res);
  await guiTepXlsx(res, tep);
  console.log(`[sao-luu-tu-dong] da gui ${tep.filename} (${tep.buffer.length} byte) cho ${req.ip}`);
  return tep.dang_doi ? undefined : ghiLanLay(khoa, tep.buffer.length);
}));

/**
 * GET /api/pos/backup/tu-dong/anh?sau=<mốc> — SAOLUU-NHE-1: ảnh món, ảnh hoá đơn nhập, tiếng báo… mới hoặc vừa đổi sau `sau` (rỗng = từ đầu), cũ trước.
 * Cùng khoá `posk_`, đếm lượt riêng. 200 tệp nén + X-TQD-Moc (script nhớ, lần sau gửi lại) + X-TQD-Con 1 | 0; không có tấm mới → 204.
 */
router.get('/tu-dong/anh', cuaKhoa('anh:', async (req, res, khoa) => {
  const sau = nen.docMoc(req.query.sau);
  if (!sau) return res.status(400).json({ error: 'Tham số sau không đúng dạng', code: 'SAU_SAI' });
  const { chon, con } = await nen.anhSau(query, sau, truGiay(60));
  if (!chon.length) { await ghiLanLay(khoa, null); return res.status(204).end(); }
  const t = await nen.ghiTepAnh(query, { backup_date: getNow(), system: 'POS Tứ Quý Đường' }, chon), cuoi = chon[chon.length - 1];
  await guiTepNen(res, { ...t, filename: `POS-anh-${cuoi.luc.slice(0, 10)}-${cuoi.b}-${cuoi.r}.jsonl.gz` }, { 'X-TQD-Moc': `${cuoi.luc}~${cuoi.b}~${cuoi.r}`, 'X-TQD-Con': con ? '1' : '0' });
  return con ? undefined : ghiLanLay(khoa, null);   // còn tấm chưa gửi thì chưa phải "đã cất tới"
}));

/** Cửa quản lý khoá tự động: CHỈ chủ quán; tạo / thu hồi hỏi PIN chủ quán (cùng hàm kiemPinChuQuan của ND-API-1). */
const chuQuanLam = (fn) => [authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán quản lý khoá sao lưu tự động', code: 'CHI_CHU_QUAN' });
    return await fn(req, res);
  } catch (err) { return loiGhi(res, err); }
}];
// Nhật ký Cài đặt: khoá sao lưu là bí mật ("đã đổi" / "đã xoá"); khôi phục từ tệp ghi MỘT dòng, không kê từng khoá. Khôi phục danh mục: không
// tên tệp; khôi phục sổ tiền (KHOIPHUC-1 nghiệm thu 8): tên tệp + ngày đơn cuối (+ số lệch cũ / cần xem nếu có).
const NK_KHOA = { cua: 'khoa_sao_luu', man: 'Sao lưu', chup: (tx) => nk.chupKhoa(tx, [khoaTuDong.KHOA_CAI_DAT]) };
const NK_KHOI_PHUC = { cua: 'khoi_phuc_sao_luu', man: 'Sao lưu',
  chup: async (tx, kq) => ({ sao_luu: { ten: 'Khôi phục sao lưu', cot: { du_lieu: kq ? 'đã thay toàn bộ bằng tệp sao lưu' : 'dữ liệu trước khi khôi phục' } } }) };
const NK_KHOI_PHUC_SO = { cua: 'khoi_phuc_so_tien', man: 'Sao lưu',
  chup: async (tx, kq) => ({ sao_luu: { ten: 'Khôi phục sổ tiền', cot: { du_lieu: kq ? kq.chu : 'máy trống' } } }) };
const tenTep = (f) => String(f?.originalname || 'không tên').replace(/[\x00-\x1f\x7f]/g, '').slice(0, 80);   // tên do người dùng đặt
async function quaPin(req, res) {
  const p = await kiemPinChuQuan(req.body?.pin);
  if (!p.loi) return true;
  res.status(p.loi[0]).json({ error: p.loi[2], code: p.loi[1] });
  return false;
}
router.get('/khoa-tu-dong', ...chuQuanLam(async (req, res) => res.json({ success: true, data: await khoaTuDong.trangThai() })));
router.post('/khoa-tu-dong', ...chuQuanLam(async (req, res) => {
  if (!(await quaPin(req, res))) return undefined;
  return res.json({ success: true, khoa: await nk.ghi(req, NK_KHOA, (tx) => khoaTuDong.taoKhoa(req.user.username, tx)) });   // khoá hiện ĐÚNG MỘT lần ở đây
}));
router.post('/khoa-tu-dong/thu-hoi', ...chuQuanLam(async (req, res) => {
  if (!(await quaPin(req, res))) return undefined;
  if (!(await nk.ghi(req, NK_KHOA, (tx) => khoaTuDong.thuHoiKhoa(tx)))) return res.status(404).json({ error: 'Chưa có khoá để thu hồi', code: 'KHONG_TIM_THAY' });
  return res.json({ success: true });
}));

/**
 * GET /api/pos/backup/export/:table
 * Xuất 1 bảng thành file Excel
 */
router.get('/export/:table', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ error: 'Chỉ owner mới có quyền backup' });
    }

    const tableDef = BACKUP_TABLES.find(t => t.name === req.params.table);
    if (!tableDef) {
      return res.status(400).json({ error: 'Bảng không hợp lệ' });
    }
    if (tableDef.nd) {
      return res.status(400).json({ error: `Nội dung App sao lưu trong bản toàn bộ (trang "${TRANG_ND}")`, code: 'ND_TRONG_BAN_TOAN_BO' });
    }

    const rows = await docBang(tableDef);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), tenTrang(tableDef));
    themTrangMeta(wb, tableDef.name);

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    const filename = `POS-${tableDef.name}-${getToday()}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (err) {
    console.error('Export table error:', err);
    loiMayChu(res, err, 'sao lưu');   // BAO-MAT-POS-1: không lộ chữ lỗi nội bộ
  }
});

/** Tệp chủ quán chọn để khôi phục: tệp nén (SAOLUU-NHE-1) hoặc Excel — trả cùng một khuôn sổ. Tệp nén hỏng / lạ → ném { status, code }. */
const docTepTaiLen = (buf) => (nen.laTepNen(buf) ? nen.docTep(buf) : XLSX.read(buf, { type: 'buffer' }));
/** loiGhi + lỗi có mã của docTepTaiLen. */
const loiKhoiPhuc = (res, err) => (err.code === 'TEP_SAO_LUU_HONG' ? res.status(err.status).json({ error: err.message, code: err.code }) : loiGhi(res, err));

// SAOLUU-NHE-1: tệp ẢNH — thêm tấm còn thiếu, thay tấm cũ hơn, không xoá tấm nào; không dính tiền nên không hỏi PIN, máy đang bán cũng chép được.
const NK_CHEP_ANH = { cua: 'khoi_phuc_anh', man: 'Sao lưu',
  chup: async (tx, kq) => ({ anh: { ten: 'Khôi phục ảnh', cot: { du_lieu: kq ? kq.chu : 'trước khi khôi phục' } } }) };
async function xemTepAnh(res, wb) {
  const preview = [];
  for (const sheet of wb.SheetNames) {
    const bang = nen.BANG_ANH.find((t) => t.name === wb.Sheets[sheet].bang);
    if (bang) preview.push({ sheet, table: bang.name, label: bang.label, recognized: true, fileRows: wb.Sheets[sheet].dongSan.length, status: 'se_khoi_phuc', currentRows: (await demDong(bang.name))[0]?.count || 0 });
  }
  return res.json({ success: true, tep_anh: true, preview });
}
async function chepTepAnh(req, res, wb) {
  const ds = await nen.chepAnh({ query, run }, wb);
  await nk.ghi(req, NK_CHEP_ANH, async () => ({ chu: `đã chép ${ds.reduce((s, x) => s + x.them, 0)} tấm từ tệp ảnh` }));
  return res.json({ success: true, message: 'Đã chép ảnh từ tệp', results: ds.map((x) => ({ sheet: x.label, table: x.table, status: 'restored', rows: x.them, total: x.tep, cot_bo_qua: [] })) });
}

/**
 * POST /api/pos/backup/preview-restore
 * Preview file Excel trước khi restore
 */
router.post('/preview-restore', nhanTepChuQuan('xem trước file khôi phục'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Không có file upload' });
    }

    const wb = docTepTaiLen(req.file.buffer);
    if (wb.loai === 'anh') return await xemTepAnh(res, wb);
    const bangTien = trangTien(wb);   // KHOIPHUC-1: có trang tiền → chế độ sổ tiền (máy trống + tệp toàn bộ; PIN hỏi lúc khôi phục)
    if (bangTien.length && !(await congSoTien(req, res, wb, bangTien, false))) return;
    // SAOLUU-2 (C): cùng kế hoạch với /restore — cột bỏ qua, trang bỏ qua (mã + lý do), số dòng đọc cùng một cách.
    const keHoach = await lapKeHoachBoKhoa(wb, { soTien: bangTien.length > 0 });
    if (bangTien.length && traKhachLo(res, keHoach)) return;
    const preview = [];
    for (const { dong, viTri, cot, ...m } of keHoach) {
      const dem = m.recognized ? await demDong(m.table).catch(() => [{ count: 0 }]) : [{ count: 0 }];   // KHO-1: bảng chưa có
      preview.push({ ...m, currentRows: dem[0]?.count || 0 });
    }

    res.json({ success: true, preview, ...(bangTien.length ? { tom_tat: tomTat(keHoach, wb) } : {}) });
  } catch (err) {
    loiKhoiPhuc(res, err);   // SAOLUU-2: cùng khuôn /restore — có code, không lộ câu nội bộ
  }
});

/**
 * POST /api/pos/backup/restore
 * Khôi phục data từ file Excel backup
 */
router.post('/restore', nhanTepChuQuan('khôi phục'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Không có file upload' });
    }

    const wb = docTepTaiLen(req.file.buffer);
    if (wb.loai === 'anh') return await chepTepAnh(req, res, wb);

    // P26d (7), chủ quán chốt Q3: trang tiền không khôi phục bằng file vào máy ĐANG BÁN (ví chỉ ghi qua ghiVi, đơn qua đường bán) — chặn TRƯỚC
    // mọi lệnh xoá / chèn. KHOIPHUC-1: máy TRỐNG + tệp toàn bộ + PIN chủ quán → chép cả sổ tiền (chế độ sổ tiền).
    const bangTien = trangTien(wb);
    const soTien = bangTien.length > 0;
    if (soTien && !(await congSoTien(req, res, wb, bangTien, true))) return;
    // SAOLUU-2: kế hoạch (kho_* chỉ khi kho trống, pos_nang_cap không bao giờ, cột ∩ bảng) rồi MỘT giao dịch — dòng hỏng → không đổi gì.
    const keHoach = await lapKeHoachBoKhoa(wb, { soTien });
    if (soTien && traKhachLo(res, keHoach)) return undefined;
    // SAOLUU-DEM-1: khôi phục xoá rồi chèn lại cả bảng pos_settings — chèn thêm dòng khoá HIỆN TẠI vào kế hoạch để cùng giao dịch giữ nguyên khoá.
    const trangCaiDat = keHoach.find((m) => m.table === 'pos_settings' && m.status === 'se_khoi_phuc');
    // DONVI-1a: máy đang bán giữ cả khoá hộ (lịch tự đổi hộ, hộ mặc định, đổi tay — chỉ ghi qua /api/pos/ho, chủ quán + PIN); sổ tiền: theo tệp.
    const dongGiu = trangCaiDat ? [await khoaTuDong.dongHienTai(), ...(soTien ? []
      : await query(`SELECT key, value, updated_at FROM pos_settings WHERE key IN (${KHOA_HO.map(() => '?').join(', ')})`, KHOA_HO))].filter(Boolean) : [];
    // tệp chỉnh tay có thể thiếu cột key / value / updated_at → thêm đủ cột để dòng khoá chèn lại nguyên vẹn (không thành value rỗng)
    if (dongGiu.length) for (const c of ['key', 'value', 'updated_at']) if (!trangCaiDat.cot.includes(c)) { trangCaiDat.cot.push(c); for (const d of trangCaiDat.dong) d[c] = null; }
    for (const g of dongGiu) trangCaiDat.dong.push({ ...Object.fromEntries(trangCaiDat.cot.map((c) => [c, g[c] ?? null])), __rowNum__: 0 });
    // GIO-VN-1: file ghi từ GIO-VN-1 (themTrangMeta) mang backup_date giờ VN `YYYY-MM-DDTHH:mm:ss`; file cũ (toISOString đuôi Z, hoặc xuất một
    // bảng trước đây không có _Metadata) → đổi giờ cũ như bước 012.
    const ngaySao = String(docMeta(wb).backup_date ?? '');
    // XOA-TK-1 (chủ quán Q5): có khách đã xoá mà file mang trang dữ liệu khách nhưng trang Khách hàng thiếu (hoặc thiếu dòng khách đã xoá) → không biết SĐT
    // cũ để ẩn danh lại → chặn TRƯỚC khi ghi, nêu đúng tên các trang.
    const lam = keHoach.filter((m) => m.status === 'se_khoi_phuc');
    const chan = await thieuTrangKhach(lam.map((m) => m.table), new Set((lam.find((m) => m.table === 'pos_customers')?.dong || []).map((d) => Number(d.id))));
    if (chan) {
      const trang = lam.filter((m) => chan.bang.includes(m.table)).map((m) => `"${m.sheet}"`).join(', ');
      return res.status(400).json({ code: 'KHOI_PHUC_THIEU_KHACH', bang: chan.bang,
        error: chan.ly_do === 'id_hong'
          ? 'Trang "Khách hàng" có dòng không đọc được mã khách (cột id trống / sai / thiếu) — quán có khách đã tự xoá tài khoản nên máy cần đúng mã để ẩn danh lại. Dùng file sao lưu máy xuất (không sửa cột id) rồi khôi phục lại'
          : `Trang ${trang} có dữ liệu khách, nhưng trang "Khách hàng" của file thiếu (hoặc thiếu khách đã tự xoá tài khoản) — máy không ẩn danh lại được. Bỏ các trang đó khỏi file rồi khôi phục lại` });
    }
    // KHO-DON-VI-2 A3: bản sao lưu ghi TRƯỚC lúc bước 065 chạy (không ngày / ngày cũ hơn) → nguyên liệu kg / lít hiện trống / = lưu, hệ số 1 → hiện g / ml,
    // 0,001 — CÙNG hàm bước 065, cùng lần chèn. Bản ghi sau 065 khôi phục y nguyên. Tệp thiếu cột hiện / hệ số → thêm cột (khuôn pos_settings trên).
    // KHOIPHUC-1: tệp TỰ mang sổ nâng cấp có bước 65 → ghi sau 065, khôi phục y nguyên. Máy mới chạy 065 lúc dựng — luôn SAU ngày sao lưu, nên
    // so ngày với mốc của máy nhận sẽ đổi oan đơn vị hiện mà chủ quán đã chọn (diễn tập: trang Nguyên liệu B ≠ A). Tệp không có trang đó → so ngày như cũ.
    const trangNC = wb.Sheets[tenTrang(BACKUP_TABLES.find((t) => t.name === 'pos_nang_cap'))];
    const tepQua065 = !!trangNC && docTrang(trangNC).some((d) => Number(d.so) === 65);
    const trangNL = !tepQua065 && keHoach.find((m) => m.table === 'kho_nguyen_lieu' && m.status === 'se_khoi_phuc');
    const moc065 = trangNL && (await query('SELECT luc FROM pos_nang_cap WHERE so = 65'))[0]?.luc;
    if (trangNL && (!ngaySao || !moc065 || ngaySao < moc065)) {
      for (const [c, macDinh] of [['don_vi_hien', null], ['he_so_doi', 1]]) if (!trangNL.cot.includes(c)) { trangNL.cot.push(c); for (const d of trangNL.dong) d[c] = macDinh; }
      for (const d of trangNL.dong) Object.assign(d, hienChuan(d) || {});
    }
    let soSach = null, chuKhoa = [];
    try {
      // XOA-TK-1: khách đã tự xoá mà file cũ còn SĐT thật → ẩn danh lại trong CÙNG giao dịch khôi phục
      await thucHien(keHoach, { banCu: !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(ngaySao),
        // KHOIPHUC-1: phép đo QUYẾT ĐỊNH — câu đầu giao dịch, giữ khoá ghi tới commit (đơn chen vào / bấm hai lần không lọt)
        truocKhi: async (tx) => { if (soTien && !(await mayTrong(tx.query))) throw Object.assign(new Error(LOI_MAY_CO), { mayCo: true });
          chuKhoa = await chupChu(tx); },   // FACEID-1
        sauKhi: async (tx, bang) => {
          await boMayDoiChu(tx, chuKhoa);
          await chayLaiAnDanh(tx, bang);
          if (soTien) {   // kiểm sổ SAU khi chép, TRƯỚC commit: ĐỎ → ném → rollback; rồi MỘT dòng nhật ký
            await dayMaKhach(tx);
            soSach = await kiemSo(tx);
            const tt = tomTat(keHoach, wb);
            const lech = soSach.cu.length || soSach.can_xem.length ? ` · lệch cũ ${soSach.cu.length}, cần xem ${soSach.can_xem.length}` : '';
            await nk.boc(tx, req, NK_KHOI_PHUC_SO, async () => ({ chu: `Khôi phục sổ tiền từ tệp ${tenTep(req.file)} (ngày đơn cuối ${tt.ngay_don_cuoi || 'không có'})${lech}` }));
            return;
          }
          // CUỐI giao dịch, cùng giao dịch khôi phục (sổ nhật ký không nằm trong tệp — BANG_KHONG_XUAT_EXCEL). Không trang nào được chép → không ghi.
          if (bang.length) await nk.boc(tx, req, NK_KHOI_PHUC, async () => ({ xong: true }));
        } });
    } catch (err) {
      if (err.mayCo) return traMayCo(res, bangTien);
      if (err.soLech) {
        return res.status(400).json({ code: 'KHOI_PHUC_SO_LECH', so_lech: err.soLech.length,
          lech: err.soLech.slice(0, 20).map(({ bat_bien, mo_ta }) => ({ bat_bien, mo_ta })),
          error: `Sổ trong tệp không khớp sau khi chép (${err.soLech.length} chỗ, đầu tiên: ${err.soLech[0].bat_bien} — ${err.soLech[0].mo_ta}) — chưa khôi phục gì, máy vẫn trống` });
      }
      if (!err.loiDong) return loiGhi(res, err);
      const { bang, trang, dong, ly_do } = err.loiDong;
      return res.status(400).json({ code: 'KHOI_PHUC_DONG_HONG', bang, trang, dong, ly_do,
        error: `Trang "${trang}"${dong ? ` dòng ${dong}` : ''}: ${ly_do} — chưa khôi phục gì, dữ liệu giữ nguyên` });
    }
    const results = keHoach.map(({ sheet, table, status, code, reason, fileRows, cot_bo_qua }) => (status === 'skipped'
      ? { sheet, table, status, code, reason } : { sheet, table, status: 'restored', rows: fileRows, total: fileRows, cot_bo_qua }));

    // KHOIPHUC-1: lệch cũ / cần xem (không chặn — chủ quán Q1 = b) trả về để màn liệt kê; tối đa 20 dòng mỗi nhóm, kèm tổng.
    const gon20 = (ds) => ds.slice(0, 20).map(({ bat_bien, mo_ta }) => ({ bat_bien, mo_ta }));
    res.json({ success: true, message: 'Khôi phục hoàn tất', results,
      ...(soSach ? { so_sach: { do: 0, cu: gon20(soSach.cu), can_xem: gon20(soSach.can_xem), so_cu: soSach.cu.length, so_can_xem: soSach.can_xem.length } } : {}) });
  } catch (err) {
    loiKhoiPhuc(res, err);   // SAOLUU-2: có code, không lộ câu nội bộ (LUAT §2, §4)
  }
});

module.exports = router;
