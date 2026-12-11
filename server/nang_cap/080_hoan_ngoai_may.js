/**
 * Bước 080 (HUY-LIEN-2; chat đánh lại từ 075 lúc gộp 11.12, chủ quán duyệt 08.12): sổ pos_hoan_tien_mat (bước 025) thêm cột `cach` — khoản hoàn của đơn huỷ khách không tài khoản:
 *   'tien_mat'     trả tiền mặt từ két (mọi dòng cũ — HUY-1 khách lẻ ở quầy; chủ quán "đã hoàn ngoài máy" bằng tiền mặt)
 *   'chuyen_khoan' chủ quán "Huỷ — đã hoàn tiền ngoài máy" bằng chuyển khoản từ tài khoản quán (két không ra — Đối soát trừ ở sổ chuyển khoản)
 * Chỉ THÊM cột có mặc định (themCot tự chép bảng sao lưu trước); không đổi dòng cũ. Ít đổi cấu trúc nhất: một sổ, UNIQUE order_id giữ "một đơn một khoản".
 * Kho thử chỉ có bảng kho → bỏ qua (khuôn 025).
 */
module.exports.chay = async (tx, { themCot }) => {
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_hoan_tien_mat'"))) return;
  await themCot('pos_hoan_tien_mat', "cach TEXT NOT NULL DEFAULT 'tien_mat'");
};
