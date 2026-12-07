/**
 * Bước 073 (THONG-TIN-MON-1): thông tin món cho khách thêm hai cột ở pos_products — gioi_thieu (chữ nhiều dòng, ≤ 2000 ký tự) và youtube (link video).
 * Món cũ để NULL; không đổi dữ liệu cũ. themCot tự sao lưu bảng trước khi ALTER; chạy lại không đổi gì. Kiểm đầu vào: server/utils/thongTinMon.js.
 * Chưa có bảng pos_products → bỏ qua (kho thử chỉ có bảng kho, như bước 005 / 066).
 */
module.exports.chay = async (tx, { themCot }) => {
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_products'"))) return;
  await themCot('pos_products', 'gioi_thieu TEXT');
  await themCot('pos_products', 'youtube TEXT');
};
