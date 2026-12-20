/**
 * Bước 099 (DONVI-1a — nhiều hộ kinh doanh, chủ quán duyệt 18.12). Chỉ THÊM; chạy lại không đổi gì.
 * - pos_ho_kd   hộ kinh doanh thứ 2…n (hộ 1 = khoá Thông tin quán store_* đang có — không chép vào đây). id tự cấp từ 2 (server/ho/duong.js).
 *               KHÔNG có cột khoá / bí mật: tài khoản nhận tiền và khoá cổng thanh toán chỉ ở biến môi trường (phiếu ## Cấm).
 * - ho_id       hộ nhận tiền của đơn (pos_orders), của phiên thanh toán (pos_phien_thanh_toan — đơn chốt từ phiên lấy hộ của phiên), của dòng ví
 *               không gắn đơn (pos_balance_transactions — nạp tay, tiền về muộn vào ví). KHÔNG điền lại dòng cũ: NULL = hộ 1 (quán một hộ trước bước này).
 */
module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_ho_kd (
    id INTEGER PRIMARY KEY,
    ten_ho_kd TEXT NOT NULL,
    nguoi_dai_dien TEXT,
    ma_so_thue TEXT,
    dia_chi TEXT,
    so_dkhkd TEXT,
    ngay_cap_dkhkd TEXT,
    noi_cap_dkhkd TEXT,
    dang_dung INTEGER NOT NULL DEFAULT 1,
    tao_luc TEXT NOT NULL,
    sua_luc TEXT,
    nguoi_sua TEXT)`);
  for (const bang of ['pos_orders', 'pos_phien_thanh_toan', 'pos_balance_transactions']) {
    if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [bang])) await themCot(bang, 'ho_id INTEGER');
  }
};
