/**
 * Bước 077 (THONG-BAO-POS-1; đánh lại từ 076 lúc gộp — 076 là GIAO-VIEC-1): máy NHÂN VIÊN nhận tin báo (Web Push) + nhật ký sự kiện đã báo. Chỉ THÊM; chạy lại không đổi gì.
 * Tách hẳn máy KHÁCH (tb_thiet_bi, bước 047) — không khoá ngoại, chỉ user_id số của pos_users.
 * - nv_tb_may: một máy trình duyệt (endpoint Web Push + khoá p256dh / auth). dia_chi UNIQUE = gộp trùng + chuyển chủ khi người khác đăng nhập cùng máy.
 *   dia_chi / p256dh / auth là BÍ MẬT: không trả ra cửa nào, không vào sao lưu Excel. loai_tin = JSON mảng mã loại tin (server/thong_bao_nv/tinh.js LOAI_TIN).
 * - nv_tb_da_gui: MỘT dòng / sự kiện ('yc:<id>' yêu cầu chờ · 'pk:<id>' phiếu kho chờ · 'app:<id>' đơn App mới) — vừa là khoá chống trùng
 *   (INSERT OR IGNORE: hai lượt quét đua → một lần gửi) vừa là nhật ký gửi. Không cột endpoint / nội dung tin.
 * - Hai chỉ mục cho câu đọc của lượt quét: phiếu kho chờ (thong_bao_nv/duLieu.SQL_PHIEU_CHO) theo (trang_thai, tao_luc) — mỗi đơn bán một phiếu PS,
 *   không chỉ mục là quét cả bảng; phiên đã thu (utils/donApp.SQL_DON_MOI) theo (trang_thai, luc_chot) — chỉ mục cũ (trang_thai, het_han) đọc MỌI
 *   phiên da_thu. pos_phien_thanh_toan do database.js createTables() tạo TRƯỚC chayNangCap (máy thật luôn có); kho thử toàn bảng nang_cap/
 *   (thu_KHAPI3 C4b, thu_KHO2a E6b) chưa có bảng đó → bỏ qua chỉ mục ấy (khuôn bước 003).
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS nv_tb_may (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    dia_chi TEXT NOT NULL UNIQUE,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    ten_may TEXT,
    loai_tin TEXT NOT NULL DEFAULT '[]',
    luc_tao TEXT NOT NULL,
    luc_dung TEXT NOT NULL
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_nv_tb_may_user ON nv_tb_may(user_id, luc_dung)');
  await tx.run(`CREATE TABLE IF NOT EXISTS nv_tb_da_gui (
    su_kien TEXT PRIMARY KEY,
    luc TEXT NOT NULL,
    so_may INTEGER,
    so_thanh_cong INTEGER,
    loi TEXT
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_kho_phieu_cho ON kho_phieu(trang_thai, tao_luc)');
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_phien_thanh_toan'")) {
    await tx.run('CREATE INDEX IF NOT EXISTS idx_phien_chot ON pos_phien_thanh_toan(trang_thai, luc_chot)');
  }
};
