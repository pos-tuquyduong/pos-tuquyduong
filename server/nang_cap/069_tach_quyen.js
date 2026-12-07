/**
 * Bước 069 (QUYEN-RA-1, chủ quán duyệt Q1 06.12): tách hai quyền hai nghĩa thành quyền riêng —
 *  - sua_khach   ("Sửa thông tin khách & mẫu gói")  CHÉP từ manage_users     (trước đây sửa khách / mẫu gói đi chung quyền tài khoản nhân viên);
 *  - sua_mon_gia ("Sửa món, giá, nhóm món")         CHÉP từ manage_settings  (trước đây sửa món / giá đi chung quyền cài đặt quán).
 * Chép đúng giá trị của TỪNG vai trò đang có → lúc nâng cấp không ai được thêm hay mất việc. Chỉ THÊM dòng (INSERT OR IGNORE, khoá UNIQUE(role, permission)):
 * chạy lại không đè giá trị chủ quán đã đổi; vai trò không có dòng quyền cũ → không sinh dòng (vẫn cấm, cùng luật checkPermission). Không UPDATE / DELETE
 * nên không cần bảng sao lưu. Kho thử không có pos_permissions → bỏ qua (khuôn bước 049).
 */
const { getNow } = require('../utils/helpers');

const TACH = [['sua_khach', 'manage_users'], ['sua_mon_gia', 'manage_settings']];

module.exports.chay = async (tx) => {
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_permissions'"))) return;
  const luc = getNow();
  for (const [moi, cu] of TACH) {
    await tx.run(`INSERT OR IGNORE INTO pos_permissions (role, permission, allowed, created_at)
      SELECT role, ?, allowed, ? FROM pos_permissions WHERE permission = ?`, [moi, luc, cu]);
  }
};
