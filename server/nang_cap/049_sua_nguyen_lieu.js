/**
 * Bước 049 (KHO-SUA-LOAT-1; viết là 044, chat bàn 45 đổi 049 khi ghép main — 044 / 045 đã có, 046–048 dành cho XOA-TK-1 / THONG-BAO-1 / DONG-Y-1): sửa nguyên liệu / nhà cung cấp có lý do + nhật ký; ba quyền kho về "Ai được làm gì". Chỉ THÊM; chạy lại không đổi gì.
 * - kho_nhat_ky_sua: mỗi trường đổi một dòng (cũ / mới là CHỮ hiển thị lúc đó), cùng ma_luot cho một lần Lưu. Nằm trong sao lưu (backup.js).
 * - pos_permissions: 3 quyền × 3 vai trò, INSERT OR IGNORE (khoá UNIQUE(role, permission)) — CHÉP đúng lựa chọn đang có ở hai khoá pos_settings cũ
 *   (kho_ql_chinh_tay = '1' → quản lý chỉnh tồn tay; kho_px_nv_can_duyet = '0' → nhân viên xuất không cần duyệt). Khoá cũ giữ nguyên, không đọc nữa
 *   (kho/quyenKho.js). Kho thử chỉ có bảng kho (không có pos_permissions) → bỏ phần quyền, cùng khuôn bước 013 / 018.
 */
const { getNow } = require('../utils/helpers');

module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS kho_nhat_ky_sua (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    doi_tuong TEXT NOT NULL,
    doi_tuong_id INTEGER NOT NULL,
    ten TEXT,
    truong TEXT NOT NULL,
    cu TEXT,
    moi TEXT,
    ly_do TEXT NOT NULL,
    nguoi TEXT,
    luc TEXT NOT NULL,
    ma_luot TEXT NOT NULL
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS ix_kho_nhat_ky_sua_doi_tuong ON kho_nhat_ky_sua (doi_tuong, doi_tuong_id, id)');
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_permissions'"))) return;
  const khoa = async (k) => (await tx.queryOne('SELECT value FROM pos_settings WHERE key = ?', [k]))?.value;
  const qlChinhTay = String(await khoa('kho_ql_chinh_tay')) === '1' ? 1 : 0;
  const nvKhongDuyet = String(await khoa('kho_px_nv_can_duyet')) === '0' ? 1 : 0;
  const DONG = [
    ['owner', 'kho_sua_nguyen_lieu', 1], ['owner', 'kho_chinh_tay', 1], ['owner', 'kho_xuat_khong_duyet', 1],
    ['manager', 'kho_sua_nguyen_lieu', 0], ['manager', 'kho_chinh_tay', qlChinhTay], ['manager', 'kho_xuat_khong_duyet', 1],
    ['staff', 'kho_sua_nguyen_lieu', 0], ['staff', 'kho_chinh_tay', 0], ['staff', 'kho_xuat_khong_duyet', nvKhongDuyet],
  ];
  for (const [vai, quyen, duoc] of DONG) {
    await tx.run('INSERT OR IGNORE INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, ?)', [vai, quyen, duoc, getNow()]);
  }
};
