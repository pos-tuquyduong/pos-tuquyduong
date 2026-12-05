/**
 * Bước 050 (DOI-DIEM-1): đổi điểm lấy quà hiện vật + sổ đổi quà.
 * - pos_reward_catalog.loai: 'voucher' (mọi quà cũ) | 'hien_vat'. con: số quà hiện vật còn (NULL với voucher — không đếm).
 * - pos_doi_qua: MỘT dòng cho MỖI lần đổi (cả hai loại) — utils/doiQua.js. UNIQUE(customer_phone, ma_bam) chặn bấm đôi (gắn theo khách:
 *   hai khách trùng ma_bam không chặn nhau); ma = mã voucher hoặc mã phiếu
 *   hiện vật; trang_thai chỉ dùng cho hiện vật (chua_nhan → da_nhan); hoan_luc / hoan_point_tx_id = đã hoàn điểm khi quá hạn (đúng một lần).
 *   Trạng thái dùng / chưa dùng của voucher vẫn chỉ ở pos_voucher_grants.
 * Chỉ THÊM (themCot tự sao lưu bảng có dòng); chạy lại không đổi gì. Chưa có bảng quà → bỏ qua (khuôn 038).
 */
module.exports.chay = async (tx, { themCot }) => {
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_reward_catalog'"))) return;
  await themCot('pos_reward_catalog', "loai TEXT NOT NULL DEFAULT 'voucher'");
  await themCot('pos_reward_catalog', 'con INTEGER');
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_doi_qua (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ma_bam TEXT,
    customer_phone TEXT NOT NULL,
    reward_id INTEGER NOT NULL,
    ten_qua TEXT NOT NULL,
    loai TEXT NOT NULL,
    diem INTEGER NOT NULL,
    point_tx_id INTEGER NOT NULL,
    ma TEXT NOT NULL UNIQUE,
    trang_thai TEXT,
    het_han TEXT NOT NULL,
    tao_luc TEXT NOT NULL,
    tao_boi TEXT,
    nhan_luc TEXT,
    nhan_boi TEXT,
    hoan_luc TEXT,
    hoan_point_tx_id INTEGER,
    UNIQUE (customer_phone, ma_bam)
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_doi_qua_khach ON pos_doi_qua(customer_phone, hoan_luc)');
};
