/**
 * Bước 098 (TANG-TAY-1): tặng điểm / voucher tay — loại Cần duyệt `tang_tay` theo SĐT khách. Chỉ THÊM; chạy lại không đổi gì.
 * - ux_yeu_cau_cho_tang   MỘT yêu cầu tặng đang chờ mỗi khách (bấm hai lần / hai người cùng xin không thành hai) — khoá ở CSDL, khuôn ux_yeu_cau_cho_sdt
 *   của bước 078 (chỉ phủ chinh_vi, kim_cuong — thêm loại theo SĐT = thêm bước mới). Nhật ký tặng là dòng pos_yeu_cau (không bảng mới).
 */
module.exports.chay = async (tx) => {
  await tx.run("CREATE UNIQUE INDEX IF NOT EXISTS ux_yeu_cau_cho_tang ON pos_yeu_cau(loai, khach_sdt) WHERE trang_thai = 'cho' AND loai = 'tang_tay'");
};
