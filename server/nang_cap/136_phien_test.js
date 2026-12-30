/**
 * Bước 136 (BAN-THAT-1): sổ phiên test ở quầy — chỉ thêm dòng. Phiên đang mở = tat_luc IS NULL (tối đa một). Số liệu test KHÔNG nằm ở kho này
 * (server/ban_that/phien.js: bản sao trên đĩa tạm của máy chủ).
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_phien_test (id INTEGER PRIMARY KEY AUTOINCREMENT, bat_luc TEXT NOT NULL, bat_boi TEXT NOT NULL, hen_tat TEXT,
    tat_luc TEXT, tat_boi TEXT, ly_do TEXT)`);
  await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_phien_test_mo ON pos_phien_test((tat_luc IS NULL)) WHERE tat_luc IS NULL');
};
