/**
 * Bước 134 (THUE-MAU-1): sổ thuế. Chỉ THÊM; chạy lại không đổi gì.
 * - pos_thue_luat  luật theo năm áp dụng: mốc doanh thu một năm + danh sách loại hình (JSON [{ ma, ten, goi, gtgt, tncn }], tỷ lệ phần VẠN: 1,5 % = 150).
 *                  Năm nào dùng dòng có tu_nam lớn nhất ≤ năm đó → luật đổi thì THÊM dòng, năm cũ giữ nguyên.
 *                  Bảng rỗng = luật ban đầu (thue/tinh.js LUAT_GOC); chỉ có dòng khi chủ quán tự đặt (tệp sao lưu của máy trống khỏi mang trang này).
 * - pos_thue_nghe  loại hình của hộ: loai 'quan' (khoa '') · 'nhom' (khoa = mã nhóm món) · 'mon' (khoa = id món). Không có dòng = theo quán, quán = mặc định.
 * - pos_thue_so    sổ doanh thu tháng ĐÃ CHỐT (chỉ thêm, không sửa): một dòng mỗi hộ × tháng, nội dung JSON + mã đối chiếu.
 * - pos_thue_so_dc điều chỉnh ghi kèm một sổ: phần chênh của tháng `thang` đã chốt trước đó (mỗi tháng một dòng — ô sao lưu Excel không vượt trần).
 * - pos_thue_nop   số ĐÃ KHAI của một năm; bấm nhầm thì ghi huy_luc, không xoá. Mỗi hộ × năm một dòng còn hiệu lực.
 */
module.exports.chay = async (tx) => {
  await tx.run('CREATE TABLE IF NOT EXISTS pos_thue_luat (tu_nam INTEGER PRIMARY KEY, moc INTEGER NOT NULL, nghe TEXT NOT NULL, nguoi TEXT, luc TEXT)');
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_thue_nghe (ho_id INTEGER NOT NULL, loai TEXT NOT NULL, khoa TEXT NOT NULL, nghe TEXT NOT NULL, nguoi TEXT, luc TEXT,
    PRIMARY KEY (ho_id, loai, khoa))`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_thue_so (id INTEGER PRIMARY KEY AUTOINCREMENT, ho_id INTEGER NOT NULL, thang TEXT NOT NULL, tong INTEGER NOT NULL, noi_dung TEXT NOT NULL,
    ma TEXT NOT NULL, chot_luc TEXT NOT NULL, UNIQUE (ho_id, thang))`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_thue_so_dc (so_id INTEGER NOT NULL, thang TEXT NOT NULL, tien INTEGER NOT NULL, phan TEXT NOT NULL, PRIMARY KEY (so_id, thang))`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_thue_nop (id INTEGER PRIMARY KEY AUTOINCREMENT, ho_id INTEGER NOT NULL, nam INTEGER NOT NULL, tong INTEGER NOT NULL, noi_dung TEXT NOT NULL,
    ngay_nop TEXT NOT NULL, nguoi TEXT NOT NULL, luc TEXT NOT NULL, huy_luc TEXT, huy_nguoi TEXT)`);
  await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_thue_nop_con ON pos_thue_nop(ho_id, nam) WHERE huy_luc IS NULL');
};
