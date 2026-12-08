/**
 * Bước 070 (CHONG-TRUNG-1): bảng mã lượt bấm cho lệnh ghi tiền ở quầy (server/utils/chongTrung.js). `ma` khoá chính — ghi cùng giao dịch với
 * lệnh ghi tiền; `than` = băm thân đã chuẩn hoá (không SĐT, không PIN); `ket_qua` = câu trả lần đầu (trả lại khi bấm lại). Mã cũ dọn theo `tao_luc`.
 * Chỉ THÊM bảng; chạy lại không đổi gì.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_chong_trung (
    ma TEXT PRIMARY KEY,
    duong TEXT NOT NULL,
    nguoi TEXT NOT NULL,
    than TEXT NOT NULL,
    ket_qua TEXT NOT NULL,
    tao_luc TEXT NOT NULL
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_pos_chong_trung_tao_luc ON pos_chong_trung (tao_luc)');
};
