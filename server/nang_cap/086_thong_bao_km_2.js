/**
 * Bước 086 (THONG-BAO-KM-2 — viết 085, chat bàn 50 đánh lại 086 lúc gộp 11.12 sau 085_nhan_mon): bước 3–4 của tin ưu đãi. Chạy lại không đổi gì.
 * - pos_discount_codes.hien_app: 1 = mã săn sale hiện trên App (GET /api/kh/ma-san-sale) — mặc định 0, mã cũ không tự hiện.
 * - tb_km_tin.tu_dong: khoá chống tạo đôi của tin TỰ ĐỘNG (vd `gio_vang:<giờ mở>`) — UNIQUE: hai nhịp đua thì một tin. Tin soạn tay để NULL.
 * - tb_km_luat: công tắc + chữ mẫu của luật tự động (luat/*.js `loai: 'tu_dong'`), ghi ai sửa. Bảng riêng, không pos_settings (kế hoạch KM-1 bản 4).
 * - tb_km_loai: bật loại "Mã săn sale", chỗ mở mặc định `ma:` (màn chọn một mã) — đổi DỮ LIỆU → chép bảng sao lưu trước (khuôn bước 004).
 */
module.exports.chay = async (tx, { themCot }) => {
  // Kho chỉ có bảng kho (thu_KHAPI3 C4b, thu_KHO2a E6b) không có pos_discount_codes — khuôn bước 026.
  const coBang = async (ten) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [ten]));
  if (await coBang('pos_discount_codes')) await themCot('pos_discount_codes', 'hien_app INTEGER NOT NULL DEFAULT 0');
  await themCot('tb_km_tin', 'tu_dong TEXT');
  await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_tb_km_tin_tu_dong ON tb_km_tin(tu_dong)');
  await tx.run(`CREATE TABLE IF NOT EXISTS tb_km_luat (
    ma TEXT PRIMARY KEY, bat INTEGER NOT NULL DEFAULT 1, tieu_de TEXT NOT NULL, noi_dung TEXT NOT NULL, sua_boi TEXT, sua_luc TEXT
  )`);
  await tx.run(`INSERT OR IGNORE INTO tb_km_luat (ma, bat, tieu_de, noi_dung)
    SELECT 'gio_vang', 1, tieu_de_mau, noi_dung_mau FROM tb_km_loai WHERE ma = 'gio_vang'`);
  await tx.run('CREATE TABLE IF NOT EXISTS _sao_luu_085_tb_km_loai AS SELECT * FROM tb_km_loai');
  await tx.run("UPDATE tb_km_loai SET bat = 1, mo_mac_dinh = 'ma:' WHERE ma = 'ma_san_sale'");
};
