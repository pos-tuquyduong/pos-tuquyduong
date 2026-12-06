/**
 * Bước 047 (THONG-BAO-1; viết là 044, đổi 047 khi ghép main 06.12 — 044 là am_thanh; chủ quán dành dải 044–049 ngày 03.12, phiếu BUOC-KHOA-1 gán 047 cho việc này): máy nhận thông báo của khách + nhật ký tin đã gửi. Chỉ THÊM; chạy lại không đổi gì.
 * NGOẠI LỆ LUAT §2 (chủ quán duyệt 01.12): "đăng ký nhận thông báo" thuộc kho nhỏ App KH — App chưa có máy chủ nên ở NHỜ CSDL POS, tiền tố
 * riêng `tb_` (khuôn `nd_`), không khoá ngoại sang bảng POS (chỉ khach_id số) → chuyển nguyên khối đi được khi App có máy chủ.
 * - tb_thiet_bi: một máy (token APNs hoặc endpoint Web Push + khoá p256dh / auth). UNIQUE (loai, dia_chi) = gộp trùng + chuyển chủ.
 *   dia_chi / p256dh / auth là BÍ MẬT: không trả ra cửa nào, không vào sao lưu Excel (backup.js boCot).
 * - tb_da_gui: MỘT dòng / (đơn, loại tin) — vừa là khoá chống trùng (INSERT OR IGNORE) vừa là nhật ký gửi. Không cột token / nội dung tin.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS tb_thiet_bi (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    khach_id INTEGER NOT NULL,
    loai TEXT NOT NULL CHECK (loai IN ('apns', 'webpush')),
    dia_chi TEXT NOT NULL,
    p256dh TEXT,
    auth TEXT,
    ten_may TEXT,
    cho_phep INTEGER NOT NULL DEFAULT 1,
    luc_tao TEXT NOT NULL,
    luc_dung TEXT NOT NULL,
    UNIQUE (loai, dia_chi)
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_tb_thiet_bi_khach ON tb_thiet_bi(khach_id, luc_dung)');
  await tx.run(`CREATE TABLE IF NOT EXISTS tb_da_gui (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ma_don TEXT NOT NULL,
    loai_tin TEXT NOT NULL,
    luc TEXT NOT NULL,
    so_may INTEGER,
    so_thanh_cong INTEGER,
    loi TEXT,
    UNIQUE (ma_don, loai_tin)
  )`);
};
