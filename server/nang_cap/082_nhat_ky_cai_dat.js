/**
 * Bước 082 (NHATKY-CAIDAT-1; chat đánh lại từ 076 lúc gộp 11.12): sổ thay đổi Cài đặt — ai · lúc · màn › mục: cũ → mới. Chỉ THÊM bảng + chỉ mục; chạy lại không đổi gì.
 * Ghi / đọc / dọn 12 tháng ở MỘT chỗ: server/utils/nhatKyCaiDat.js. `cua` = mã cửa đã ghi (khôi phục đi đúng cửa đó); `khoi_phuc_tu` = id dòng được khôi phục.
 * `cu` / `moi` = chữ gọn; mục bí mật / ảnh: `cu` NULL, `moi` 'đã đổi' / 'đã xoá' (không bao giờ giá trị).
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_nhat_ky_cai_dat (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    luc TEXT NOT NULL,
    ai TEXT,
    vai_tro TEXT,
    man TEXT NOT NULL,
    cua TEXT NOT NULL,
    doi_tuong TEXT NOT NULL,
    khoa TEXT NOT NULL,
    ten_muc TEXT,
    cu TEXT,
    moi TEXT,
    kieu TEXT,
    khoi_phuc_tu INTEGER
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS ix_nhat_ky_cai_dat_luc ON pos_nhat_ky_cai_dat (luc)');
  await tx.run('CREATE INDEX IF NOT EXISTS ix_nhat_ky_cai_dat_man ON pos_nhat_ky_cai_dat (man, luc)');
};
