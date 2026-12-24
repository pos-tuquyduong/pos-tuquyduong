/**
 * Bước 104 (OTP-QUAY-2): siết cấp mã đăng nhập App ở quầy. Chỉ THÊM; chạy lại không đổi gì. (Số tạm — chat đánh lại khi gộp nếu trùng.)
 * - pos_kh_ma_dang_nhap.so_cu      1 = lúc cấp, số đã có tài khoản (vị từ utils/capMaQuay.js daCoTaiKhoan); 0 = số mới; NULL = dòng cũ trước bước này
 * - pos_kh_ma_dang_nhap.vuot_yc_id id yêu cầu `vuot_cap_ma` đã duyệt mà mã này dùng (cấp quá trần ngày) — NULL = trong trần
 * - pos_kh_ma_dang_nhap.bao_khach  1 = lúc DÙNG, mã quầy vào số đã có tài khoản (maKhach.js xacMinhMa) → hộp tin App "Đăng nhập bằng mã tại quầy" (thong_bao/duLieu.js hopKhach)
 * - idx_kh_ma_cap_boi              đếm trần người cấp / ngày
 * - ux_kh_ma_vuot                  một lượt vượt = MỘT mã (khoá ở CSDL, ngoài điều kiện trong câu chèn)
 * - ux_yeu_cau_cho_vuot            MỘT yêu cầu `vuot_cap_ma` đang chờ mỗi (SĐT, người xin) — khuôn ux_yeu_cau_cho_tang (bước 098)
 * Dòng "bị chặn" (nhân viên cấp số đã có tài khoản) ghi nguon = 'quay_chan' (cột nguon TEXT không ràng buộc giá trị) — không cột mới.
 */
module.exports.chay = async (tx, { themCot }) => {
  // kho thiếu bảng (kho thử dựng riêng) → bỏ qua phần của bảng đó, như bước 103
  const coBang = async (ten) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [ten]));
  if (await coBang('pos_kh_ma_dang_nhap')) {
    await themCot('pos_kh_ma_dang_nhap', 'so_cu INTEGER');
    await themCot('pos_kh_ma_dang_nhap', 'vuot_yc_id INTEGER');
    await themCot('pos_kh_ma_dang_nhap', 'bao_khach INTEGER');
    await tx.run('CREATE INDEX IF NOT EXISTS idx_kh_ma_cap_boi ON pos_kh_ma_dang_nhap(cap_boi, tao_luc)');
    await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS ux_kh_ma_vuot ON pos_kh_ma_dang_nhap(vuot_yc_id) WHERE vuot_yc_id IS NOT NULL');
  }
  if (await coBang('pos_yeu_cau')) await tx.run("CREATE UNIQUE INDEX IF NOT EXISTS ux_yeu_cau_cho_vuot ON pos_yeu_cau(loai, khach_sdt, nguoi_xin) WHERE trang_thai = 'cho' AND loai = 'vuot_cap_ma'");
};
