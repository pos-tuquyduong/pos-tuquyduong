/**
 * Bước 122 (DONVI-1c — đếm két hết đoán, chủ quán duyệt 26.12). Chỉ THÊM một cột; chạy lại không đổi gì.
 * - pos_doi_soat_ghi.lan_dem   'sua' = người đếm bấm "Sửa số vừa đếm" · 'moi' = "Đếm lần mới". KHÔNG điền dòng cũ: NULL = chưa có lựa chọn, két tính như
 *   DONVI-1b (ho/ket.js ketHo).
 */
module.exports.chay = async (tx, { themCot }) => {
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_doi_soat_ghi'")) await themCot('pos_doi_soat_ghi', 'lan_dem TEXT');
};
