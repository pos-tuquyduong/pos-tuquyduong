/**
 * Bước 132 (COMBO-1d): món / combo nào bán ở sàn nào + giá riêng combo. Chỉ THÊM; chạy lại không đổi gì.
 * - pos_combo_kenh      một dòng mỗi (kênh, combo) chủ quán đã cài. Không có dòng = combo KHÔNG bán ở kênh đó.
 *                       ban_san 1 = bán; gia_rieng = giá cả combo ở kênh (đồng), NULL = giá combo ở quầy + % của kênh (kenh/tinh.giaKenh).
 * - pos_mon_ngung_kenh  món chủ quán BỎ TICK ở một kênh. Không có dòng = món bán ở kênh như trước tới nay (dữ liệu cũ không đổi).
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_combo_kenh (
    kenh_id INTEGER NOT NULL,
    chuong_trinh_id INTEGER NOT NULL,
    ban_san INTEGER NOT NULL DEFAULT 0,
    gia_rieng INTEGER,
    PRIMARY KEY (kenh_id, chuong_trinh_id))`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_mon_ngung_kenh (
    kenh_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    PRIMARY KEY (kenh_id, product_id))`);
};
