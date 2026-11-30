/**
 * Bước 040 (KHO-DON-VI-1): quy cách đóng gói từng nguyên liệu (1 gói Cà phê = 500 g, 1 chai Siro = 750 ml…). Chỉ THÊM; chạy lại không đổi gì.
 * - so_luu: số đơn vị LƯU của 1 quy cách (gói 500 g, nguyên liệu lưu kg → 0.5). Máy chủ đổi số gõ theo quy cách bằng tinh.doiVeLuu (quyCach.boDoi).
 * - don_vi: tên trong tinh.TEN_QUY_CACH; mỗi nguyên liệu một tên một dòng (UNIQUE — hai người cùng thêm: một được, một 409).
 * - dang_dung 0 = đã tắt (không xoá: dòng phiếu đã lưu số đơn vị lưu, không trỏ quy cách). Không khoá ngoại — xoá nguyên liệu thì đường xoá dọn quy cách.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS kho_quy_cach (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nguyen_lieu_id INTEGER NOT NULL,
    don_vi TEXT NOT NULL,
    so_luu REAL NOT NULL CHECK (so_luu > 0),
    dang_dung INTEGER NOT NULL DEFAULT 1,
    nguoi TEXT,
    tao_luc TEXT NOT NULL,
    sua_luc TEXT,
    UNIQUE (nguyen_lieu_id, don_vi)
  )`);
};
