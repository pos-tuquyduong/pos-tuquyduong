/**
 * Bước 130 (COMBO-1a, số tạm — chat đánh lại lúc gộp): chương trình kiểu Combo. Chỉ THÊM (themCot tự chép bảng sao lưu trước khi ALTER).
 *   pos_chuong_trinh: gia (giá combo chủ quán đặt; NULL ở kiểu người), o (JSON [{ ten, mac_dinh: { mon, co }, doi: [{ mon, co, chenh }] }] — mon = id món,
 *     co = mã cỡ, null = cỡ Thường), mua_kem (JSON mảng id món gợi ý, bán giá lẻ).
 *   pos_order_items.combo_so: số thứ tự combo trong đơn (1, 2 …) trên mọi món bên trong VÀ topping của chúng; NULL = dòng thường.
 *   pos_don_combo: MỘT dòng mỗi combo của một đơn — chữ + giá LÚC BÁN (bill, in lại, Đối soát); gia = giá đã bán thật (COMBO-1d: giá sàn).
 *     thanh_phan JSON [{ ten, chenh, topping?: [{ ten, so_phan }] }] (combo.tomTatCombo) — tên món / cỡ / topping LÚC BÁN, in lại đọc ở đây.
 *   pos_phien_thanh_toan.combo_chup: bản chụp các combo của giỏ lúc TẠO phiên — chốt tính theo bản này.
 * Bảng chưa có → bỏ qua (kho thử chỉ có bảng kho).
 */
const coBang = async (tx, ten) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [ten]));

module.exports.chay = async (tx, { themCot }) => {
  if (await coBang(tx, 'pos_chuong_trinh')) {
    for (const c of ['gia INTEGER', "o TEXT NOT NULL DEFAULT '[]'", "mua_kem TEXT NOT NULL DEFAULT '[]'"]) await themCot('pos_chuong_trinh', c);
  }
  if (await coBang(tx, 'pos_order_items')) await themCot('pos_order_items', 'combo_so INTEGER');
  if (await coBang(tx, 'pos_phien_thanh_toan')) await themCot('pos_phien_thanh_toan', 'combo_chup TEXT');
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_don_combo (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    combo_so INTEGER NOT NULL,
    chuong_trinh_id INTEGER NOT NULL,
    ten TEXT NOT NULL,
    so_luong INTEGER NOT NULL,
    gia INTEGER NOT NULL,
    chenh INTEGER NOT NULL DEFAULT 0,
    gia_le INTEGER NOT NULL,
    tich_diem INTEGER NOT NULL DEFAULT 0,
    thanh_phan TEXT NOT NULL DEFAULT '[]',
    luc TEXT NOT NULL,
    UNIQUE (order_id, combo_so)
  )`);
};
