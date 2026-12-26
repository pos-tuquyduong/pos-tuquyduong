/**
 * Bước 112 (DOC-BAO-CAO-1 — 110 là FACEID-1): khoá riêng cho máy chủ app Chi Mai đọc số qua /api/chimai/* + nhật ký mỗi lần đọc. Chỉ THÊM.
 *   pos_chimai_khoa       băm SHA-256 của khoá `cmk_` (khoá thật chỉ hiện MỘT lần lúc tạo); thu hồi = ghi thu_hoi_luc, dòng giữ lại làm lịch sử.
 *                          Chỉ mục duy nhất một phần trên hằng số → tối đa MỘT khoá đang dùng, kể cả hai lần bấm Tạo cùng lúc.
 *   pos_chimai_nhat_ky    mỗi lần đọc thành công một dòng (lúc giờ VN, khoá nào, cửa, khoảng ngày, trang, số dòng trả, IP thật) — không lưu dữ liệu đã trả.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_chimai_khoa (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ma_bam TEXT NOT NULL UNIQUE,
    tao_luc TEXT NOT NULL,
    tao_boi TEXT NOT NULL,
    thu_hoi_luc TEXT,
    thu_hoi_boi TEXT
  )`);
  await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS ux_chimai_khoa_dang_dung ON pos_chimai_khoa((1)) WHERE thu_hoi_luc IS NULL');
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_chimai_nhat_ky (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    luc TEXT NOT NULL,
    khoa_id INTEGER NOT NULL,
    cua TEXT NOT NULL,
    tu TEXT,
    den TEXT,
    trang INTEGER NOT NULL,
    so_dong INTEGER NOT NULL,
    ip TEXT
  )`);
};
