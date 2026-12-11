/**
 * Bước 078 (CAN-DUYET-2; chat đánh lại từ 076 lúc ghép — 076 GIAO-VIEC-1, 077 THONG-BAO-POS-1): yêu cầu Cần duyệt cho chỉnh ví tay · cấp / thu hồi hạng chỉ cấp · huỷ gift card. Chỉ THÊM; chạy lại không đổi gì.
 * - pos_yeu_cau.du_lieu  JSON máy chủ ghi từ dữ liệu ĐÃ kiểm lúc xin (chinh_vi: so_tien, ten, so_du · kim_cuong: viec, tier_id, ten_hang, so_thang, han).
 * - ux_yeu_cau_cho_sdt   loại theo SĐT khách MỘT yêu cầu đang chờ (bấm hai lần / hai người cùng xin không thành hai) — khoá ở CSDL như ux_yeu_cau_cho.
 *   Loại theo SĐT ghi doi_tuong_id = id kế tiếp của bảng (duy nhất, khỏi đụng ux_yeu_cau_cho); thêm loại theo SĐT = thêm bước mới.
 */
module.exports.chay = async (tx, { themCot }) => {
  await themCot('pos_yeu_cau', 'du_lieu TEXT');
  await tx.run("CREATE UNIQUE INDEX IF NOT EXISTS ux_yeu_cau_cho_sdt ON pos_yeu_cau(loai, khach_sdt) WHERE trang_thai = 'cho' AND loai IN ('chinh_vi', 'kim_cuong')");
};
