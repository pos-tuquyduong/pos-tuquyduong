/**
 * Bước 081 (HUY-LIEN-2 B6; chat đánh lại từ 076 lúc gộp 11.12, chủ quán duyệt 10.12): bảng pos_yeu_cau (bước 067) nhận loại 'huy_hoan_ngoai_may' — nhân viên xin chủ quán duyệt huỷ đơn giao
 * khách chưa tài khoản đã hoàn tiền ngoài máy. doi_tuong_id = pos_orders.id, ma_cuoi = mã đơn, ly_do_ma / ly_do = mã lý do huỷ + ghi thêm. Thêm hai cột:
 *   cach_hoan  'tien_mat' | 'chuyen_khoan' — cách người xin đã hoàn cho khách (NULL với in_gift)
 *   do_da_pha  'dung_lai' | 'bo_di' | NULL — đồ đã pha khi thẻ giao đang pha
 * Trạng thái mới 'het_hieu_luc' (đơn đổi bước trước khi duyệt) chỉ là giá trị chữ — cột trang_thai không ràng buộc. Chỉ THÊM cột (themCot tự sao lưu bảng).
 * Kho thử chỉ có bảng kho → bỏ qua (khuôn 075).
 */
module.exports.chay = async (tx, { themCot }) => {
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_yeu_cau'"))) return;
  await themCot('pos_yeu_cau', 'cach_hoan TEXT');
  await themCot('pos_yeu_cau', 'do_da_pha TEXT');
};
