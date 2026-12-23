/**
 * Bước 103 (QUYEN-THEM-1): quyền thêm đích danh + PIN duyệt của quản lý. Chỉ THÊM (themCot tự chép bảng sao lưu trước khi ALTER).
 *   pos_users.quyen_them      mã quyền thêm cách nhau dấu phẩy ('' = không) — utils/quyenThem.js đọc, chỉ chủ quán ghi (routes/users.js)
 *   pos_users.pin_duyet_bam   băm bcrypt PIN duyệt 6 số (NULL = chưa đặt) — KHÔNG xuất ra sao lưu (backup.js boCot)
 *   pos_quyen_them_nk         nhật ký bật / tắt (ai, lúc nào, quyền gì) — chỉ thêm dòng
 * Phiếu luật 4: "Ai được làm gì" chỉ chủ quán → ô manage_permissions tắt cho mọi vai khác owner (kho đang chạy có thể đã bật tay). Chạy lại không đổi gì.
 */
module.exports.chay = async (tx, { themCot }) => {
  // kho thiếu bảng (kho thử dựng riêng) → bỏ qua phần của bảng đó, như bước 013
  const coBang = async (ten) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [ten]));
  if (await coBang('pos_users')) {
    await themCot('pos_users', "quyen_them TEXT NOT NULL DEFAULT ''");
    await themCot('pos_users', 'pin_duyet_bam TEXT');
  }
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_quyen_them_nk (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    username TEXT NOT NULL,
    quyen TEXT NOT NULL,
    bat INTEGER NOT NULL,
    ai TEXT NOT NULL,
    luc TEXT NOT NULL
  )`);
  if (await coBang('pos_permissions')) await tx.run("UPDATE pos_permissions SET allowed = 0 WHERE permission = 'manage_permissions' AND role <> 'owner'");
};
