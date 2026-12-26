/**
 * Bước 120 (DONVI-1b — đổi hộ ở quầy như sang phần mềm khác, chủ quán duyệt 26.12). Chỉ THÊM; chạy lại không đổi gì.
 * - pos_doi_soat_ghi.ho_id   két của hộ nào (mỗi hộ một khay). KHÔNG điền dòng cũ: NULL = hộ 1 (quán một khay trước bước này). Dòng loai 'ket_mo' =
 *                            máy tự "mở két" cho hộ chưa có mốc, số = "Tiền đầu két" của hộ (Q10).
 * - pos_ho_doi               nhật ký đổi hộ đang bán: từ hộ → sang hộ, lúc, do lịch hay đổi tay, ai, tiền máy tính của khay hộ cũ lúc rút khay. Chỉ THÊM dòng.
 */
module.exports.chay = async (tx, { themCot }) => {
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_doi_soat_ghi'")) await themCot('pos_doi_soat_ghi', 'ho_id INTEGER');
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_ho_doi (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tu_ho INTEGER NOT NULL,
    sang_ho INTEGER NOT NULL,
    luc TEXT NOT NULL,
    theo TEXT NOT NULL,
    nguoi TEXT NOT NULL,
    ket_may INTEGER)`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_ho_doi_luc ON pos_ho_doi(luc)');
};
