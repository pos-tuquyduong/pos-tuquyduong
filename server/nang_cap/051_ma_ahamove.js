/**
 * Bước 051 (GIAO-MA-1): kho mã giảm phí giao Ahamove + dấu vết trên báo phí / chuyến giao.
 * - pos_ma_ahamove: MỘT dòng mỗi mã. kieu 'mot_lan' (dán danh sách, luot_tong = 1) | 'nhieu_luot' (một mã nhiều lượt). kieu_giam / gia_tri / tran =
 *   mức giảm CHỦ QUÁN khai (số cố định hoặc %, trần) — dùng khi Ahamove không báo chênh giá. han = ngày hết hạn chung (NULL = không hạn).
 *   hong = Ahamove từ chối mã (4xx) → không dùng nữa. lo = nhãn lần dán (chỉ để đọc).
 * - pos_ma_ahamove_dung: lượt dùng (che_do = chế độ lúc giữ). trang_thai 'giu' (phiên thanh toán đang giữ — CHỈ tính khi phiên 'cho' còn hạn) | 'dung' (thuộc đơn, order_id) | 'tra'
 *   (nhả vì huỷ / xoá / hoàn trước khi gọi xe). Còn lượt = luot_tong − số dòng 'dung' − số dòng 'giu' của phiên còn sống (không cần timer — Render ngủ).
 * - pos_giao_bao_phi: ma_aha_id / giam_aha / nguon_giam ('ahamove' = chênh hai lần báo phí · 'khai' = số chủ quán khai) — mã mà báo phí này đã kèm.
 * - pos_giao_chuyen: ma_aha_id (mã đã giành cho đơn; NULL khi mất mã lúc chốt muộn) · giam_aha · nguon_giam · che_do_aha ('cho_khach' | 'quan_giu') ·
 *   phi_goc (phí báo trước mã) · ma_hong (Ahamove từ chối mã lúc gọi xe → gọi lại không mã, quán bù).
 * Chỉ THÊM (themCot tự sao lưu bảng có dòng); chạy lại không đổi gì. Chưa có bảng giao hàng → bỏ qua cột (khuôn 050).
 */
module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_ma_ahamove (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ma TEXT NOT NULL UNIQUE,
    kieu TEXT NOT NULL,
    kieu_giam TEXT NOT NULL,
    gia_tri INTEGER NOT NULL,
    tran INTEGER,
    luot_tong INTEGER NOT NULL DEFAULT 1,
    han TEXT,
    hong INTEGER NOT NULL DEFAULT 0,
    lo TEXT,
    tao_luc TEXT NOT NULL,
    nguoi_tao TEXT
  )`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_ma_ahamove_dung (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ma_id INTEGER NOT NULL,
    phien_id INTEGER,
    order_id INTEGER,
    trang_thai TEXT NOT NULL,
    luc TEXT NOT NULL
  )`);
  await themCot('pos_ma_ahamove_dung', 'che_do TEXT');   // 'cho_khach' | 'quan_giu' — chế độ LÚC giữ lượt: chốt phiên dùng đúng chế độ này, không đọc lại Cài đặt
  await tx.run('CREATE INDEX IF NOT EXISTS idx_ma_aha_dung_ma ON pos_ma_ahamove_dung(ma_id, trang_thai)');
  await tx.run('CREATE INDEX IF NOT EXISTS idx_ma_aha_dung_phien ON pos_ma_ahamove_dung(phien_id)');
  await tx.run('CREATE INDEX IF NOT EXISTS idx_ma_aha_dung_don ON pos_ma_ahamove_dung(order_id)');
  for (const bang of ['pos_giao_bao_phi', 'pos_giao_chuyen']) {
    if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [bang]))) continue;
    await themCot(bang, 'ma_aha_id INTEGER');
    await themCot(bang, 'giam_aha INTEGER');
    await themCot(bang, 'nguon_giam TEXT');
  }
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_giao_chuyen'")) {
    await themCot('pos_giao_chuyen', 'che_do_aha TEXT');
    await themCot('pos_giao_chuyen', 'phi_goc INTEGER');
    await themCot('pos_giao_chuyen', 'ma_hong INTEGER NOT NULL DEFAULT 0');
  }
};
