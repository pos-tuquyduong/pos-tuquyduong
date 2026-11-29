/**
 * Bước 039 (KH-MUA-2 — chat bàn 43 đổi 038 → 039, sau MATKHAU-1): đơn App giao Ahamove. Chỉ THÊM cột / chỉ mục (themCot tự sao lưu bảng có dòng).
 *   pos_giao_bao_phi.khach_id  báo phí do App tạo → id khách token (quầy = NULL). App chỉ dùng được báo phí của CHÍNH mình.
 *   pos_don_app.ma_bao_phi     báo phí đơn App giữ từ lúc giữ khoá gửi (UNIQUE, NULL không tính) — hai đơn App cùng báo phí cùng lúc:
 *                              dòng sau đụng khoá TRƯỚC khi tạo phiên / trước khi khách chuyển tiền (một báo phí — một đơn).
 */
module.exports.chay = async (tx, { themCot }) => {
  await themCot('pos_giao_bao_phi', 'khach_id INTEGER');
  await themCot('pos_don_app', 'ma_bao_phi TEXT');
  await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_don_app_bao_phi ON pos_don_app(ma_bao_phi)');
};
