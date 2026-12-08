/**
 * Bước 076 (GIAO-VIEC-1 — chat đánh lại số lúc ghép: 075 đã là TRAM-GON-1): giao việc cho nhân viên — MỞ RỘNG hai bảng việc của Kho (bước 033) + MỘT bảng ảnh. Chỉ THÊM; cột qua themCot (tự sao lưu
 * bảng có dòng); chạy lại không đổi gì.
 * - kho_viec_mau (mẫu lặp — gộp với mẫu Kho, một chỗ sửa): nguoi_giao ≠ NULL = mẫu giao việc · nguoi_nhan (giao một người; giao = 'nv') ·
 *   thu_lap '2,4,6' (2–7 = Thứ Hai–Thứ Bảy, 8 = Chủ nhật, cùng utils/gioHoatDong.thuCua; NULL = hằng ngày) · can_anh · can_kiem · ai_xem · ghi_chu.
 * - kho_viec (bản theo ngày): cùng các cột trên + han_luc (giờ đầy đủ, hạn qua ngày được) · co_anh (dấu "đã có ảnh" — ảnh dọn sau 30 ngày, dấu ở lại) ·
 *   kiem_tt (cho → dat | lam_lai) · nguoi_kiem · kiem_luc · ly_do_lam_lai.
 * - kho_anh_viec: MỘT ảnh / việc (viec_id), du_lieu = base64, luc = lúc gửi (dọn theo cột này). Không sao lưu (vượt ô Excel; mất ảnh không mất tiền) —
 *   BANG_KHONG_XUAT_EXCEL ở server/routes/backup.js.
 */
const COT_CHUNG = ['nguoi_giao TEXT', 'nguoi_nhan TEXT', 'can_anh INTEGER NOT NULL DEFAULT 0', 'can_kiem INTEGER NOT NULL DEFAULT 0', 'ai_xem TEXT', 'ghi_chu TEXT'];
const COT_VIEC = ['han_luc TEXT', 'co_anh INTEGER NOT NULL DEFAULT 0', 'kiem_tt TEXT', 'nguoi_kiem TEXT', 'kiem_luc TEXT', 'ly_do_lam_lai TEXT'];

module.exports.chay = async (tx, { themCot }) => {
  if (!(await tx.query('PRAGMA table_info(kho_viec)')).length) return;   // kho thử thiếu bảng việc Kho
  for (const c of [...COT_CHUNG, 'thu_lap TEXT']) await themCot('kho_viec_mau', c);
  for (const c of [...COT_CHUNG, ...COT_VIEC]) await themCot('kho_viec', c);
  await tx.run(`CREATE TABLE IF NOT EXISTS kho_anh_viec (
    viec_id INTEGER PRIMARY KEY,
    kieu TEXT NOT NULL,
    du_lieu TEXT NOT NULL,
    co INTEGER NOT NULL,
    luc TEXT NOT NULL
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_kho_anh_viec_luc ON kho_anh_viec(luc)');
  await tx.run('CREATE INDEX IF NOT EXISTS idx_kho_viec_giao ON kho_viec(nguoi_giao, xong_luc) WHERE nguoi_giao IS NOT NULL');
};
