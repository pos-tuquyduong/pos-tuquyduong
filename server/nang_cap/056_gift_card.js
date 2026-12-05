/**
 * Bước 056 (QUA-TANG-1): gift card. Chỉ THÊM bảng.
 *   pos_gift_card_menh_gia  mệnh giá: khách trả `khach_tra` → người nhận được `vao_tk` (≥ khach_tra; hơn = thẻ khuyến mãi). Không xoá cứng — bớt = tắt.
 *   pos_gift_card_cai_dat   MỘT dòng (id = 1): trần thẻ KM / khách / tháng + hạn nhận mã (tháng). Bảng riêng (không pos_settings): PUT /settings chung
 *                           và khôi phục file không vượt được PIN chủ quán. Chưa có dòng → mặc định ở utils/giftCard.js.
 *   pos_gift_card           mỗi thẻ một dòng, chụp tên / giá lúc bán. Trạng thái SUY RA (huỷ > nhập > hết hạn > chưa nhập) — utils/giftCard.js sqlTrangThai.
 *                           in_boi / in_luc: người + lúc in phiếu (mã đầy đủ) gần nhất — soát vòng 1.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_gift_card_menh_gia (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten TEXT NOT NULL,
    khach_tra INTEGER NOT NULL,
    vao_tk INTEGER NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    thu_tu INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    updated_by TEXT
  )`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_gift_card_cai_dat (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    km_toi_da_thang INTEGER NOT NULL,
    han_thang INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    updated_by TEXT
  )`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_gift_card (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ma TEXT NOT NULL UNIQUE,
    menh_gia_id INTEGER NOT NULL,
    ten TEXT NOT NULL,
    khach_tra INTEGER NOT NULL,
    vao_tk INTEGER NOT NULL,
    khuyen_mai INTEGER NOT NULL DEFAULT 0,
    order_id INTEGER NOT NULL,
    mua_sdt TEXT,
    mua_luc TEXT NOT NULL,
    het_han_nhap TEXT NOT NULL,
    nhap_sdt TEXT,
    nhap_luc TEXT,
    nhap_boi TEXT,
    huy_luc TEXT,
    huy_boi TEXT,
    huy_ly_do TEXT,
    lan_in INTEGER NOT NULL DEFAULT 0,
    in_boi TEXT,
    in_luc TEXT
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_gift_card_mua ON pos_gift_card (mua_sdt, mua_luc)');
  await tx.run('CREATE INDEX IF NOT EXISTS idx_gift_card_don ON pos_gift_card (order_id)');
};
