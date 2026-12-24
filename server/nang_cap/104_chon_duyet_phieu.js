/**
 * Bước 104 (QUYEN-THEM-2 — số TẠM, chat đổi lúc gộp nếu trùng): người tạo phiếu kho chờ duyệt chọn ĐÚNG MỘT người duyệt. Chỉ THÊM (themCot tự chép
 * bảng sao lưu trước khi ALTER).
 *   kho_phieu.nguoi_duyet_chon   username người được chọn duyệt (NULL = không chọn ai — phiếu cũ: ai duyệt được phiếu kho đều duyệt như trước).
 *                                Chủ quán luôn duyệt được. Gắn lúc tạo (kho/duong.js ganNguoiDuyet); duyệt kiểm ở bước đọc trước (kho/duLieu.js
 *                                guiNguoiKhac), từ chối kiểm trong câu ghi (tuChoiPhieu).
 * Huỷ đơn giao khách chưa tài khoản dùng cột pos_yeu_cau.nguoi_duyet_chon đã có (LAM-LAI-1). Chạy lại không đổi gì.
 */
module.exports.chay = async (tx, { themCot }) => {
  // kho thiếu bảng (kho thử dựng riêng) → bỏ qua, như bước 103
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'kho_phieu'")) await themCot('kho_phieu', 'nguoi_duyet_chon TEXT');
};
