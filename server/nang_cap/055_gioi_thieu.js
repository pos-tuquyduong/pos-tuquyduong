/**
 * Bước 055 (GIOI-THIEU-1): giới thiệu bạn bè qua App. Chỉ THÊM (themCot tự chép bảng sao lưu trước ALTER).
 *   pos_customers.ma_gioi_thieu   mã riêng của khách (sinh khi cần — utils/gioiThieu.js layMa), UNIQUE khi có.
 *   pos_gioi_thieu                MỘT dòng / người được mời (duoc_moi UNIQUE): ai mời, lúc nào; don_id + chot_luc + ket_qua khi đơn đầu hoàn tất
 *                                 (da_phat · vuot_tran · tat). Voucher đã phát: pos_voucher_grants nguon 'gioi_thieu' + nguon_id = id dòng này.
 * Cài đặt gioi_thieu_* KHÔNG gieo: mặc định tắt, trần trống = 10 (hằng số trong gioiThieu.js).
 */
module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_gioi_thieu (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nguoi_moi TEXT NOT NULL,
    duoc_moi TEXT NOT NULL UNIQUE,
    tao_luc TEXT NOT NULL,
    don_id INTEGER,
    chot_luc TEXT,
    ket_qua TEXT
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_gioi_thieu_nguoi_moi ON pos_gioi_thieu (nguoi_moi, ket_qua, chot_luc)');
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_customers'")) {
    await themCot('pos_customers', 'ma_gioi_thieu TEXT');
    await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_ma_gioi_thieu ON pos_customers (ma_gioi_thieu) WHERE ma_gioi_thieu IS NOT NULL');
  }
};
