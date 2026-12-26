/**
 * Bước 102 (CT-1b): đơn chương trình đặc biệt ở quầy + khuôn chung chương trình + công tắc món "không vào chương trình". Chỉ THÊM (themCot tự chép
 * bảng sao lưu trước khi ALTER — bản sao của pos_chuong_trinh có trước lần đổi dữ liệu dưới).
 *   pos_chuong_trinh: giam_pt (ô gộp "giảm % các món còn lại" — câu e = A), mien_nhom / mien_mon (JSON mảng mã nhóm / id món; cả hai rỗng = mọi món thường),
 *     ten_nguoi, giay_to, kieu ('nguoi' | 'combo'), kenh ('quay' | 'app' | 'ca_hai'), cong_hang + hang_pt (JSON { id hạng: % }), tich_diem, cho_voucher.
 *     Mặc định = hành vi đã duyệt (ba công tắc 0, chỉ tại quầy). Ô cũ giam_ca_don_pt / giam_con_lai_pt giữ nguyên.
 *     Dữ liệu cũ → giam_pt (Q4): một ô > 0 → ô đó; cả hai > 0 → giam_con_lai_pt VÀ tắt chương trình (chủ quán xem lại); cả hai 0 → 0.
 *   pos_don_ct: MỘT dòng mỗi đơn chương trình — sổ lượt (đếm theo sdt + ky của đơn chưa huỷ), chữ bill lúc bán, nguồn dòng Đối soát.
 *   pos_orders.giam_ct · pos_order_items.gia_ct (giá một đơn vị sau chương trình; NULL = dòng thường) + ct_phan ('mien' | 'giam' | 'thuong')
 *   · pos_phien_thanh_toan.ct_chup (bản chụp cài đặt lúc tạo phiên — máy chủ ghi, không nằm trong `than`) · pos_products.khong_vao_ct.
 * Bảng chưa có → bỏ qua (kho thử chỉ có bảng kho — thu_KHO2a chạy cả thư mục nang_cap).
 */
const coBang = async (tx, ten) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [ten]));

module.exports.chay = async (tx, { themCot }) => {
  if (await coBang(tx, 'pos_chuong_trinh')) {
    const coGiamPt = (await tx.query('PRAGMA table_info(pos_chuong_trinh)')).some((c) => c.name === 'giam_pt');
    for (const c of ['giam_pt INTEGER NOT NULL DEFAULT 0', "mien_nhom TEXT NOT NULL DEFAULT '[]'", "mien_mon TEXT NOT NULL DEFAULT '[]'", "ten_nguoi TEXT NOT NULL DEFAULT ''",
      "giay_to TEXT NOT NULL DEFAULT ''", "kieu TEXT NOT NULL DEFAULT 'nguoi'", "kenh TEXT NOT NULL DEFAULT 'quay'", 'cong_hang INTEGER NOT NULL DEFAULT 0',
      "hang_pt TEXT NOT NULL DEFAULT '{}'", 'tich_diem INTEGER NOT NULL DEFAULT 0', 'cho_voucher INTEGER NOT NULL DEFAULT 0']) {
      await themCot('pos_chuong_trinh', c);
    }
    if (!coGiamPt) {   // chạy lại không đổi gì: chỉ lần thêm cột mới chuyển dữ liệu
      await tx.run(`UPDATE pos_chuong_trinh SET giam_pt = CASE WHEN giam_con_lai_pt > 0 THEN giam_con_lai_pt ELSE giam_ca_don_pt END,
        dang_bat = CASE WHEN giam_con_lai_pt > 0 AND giam_ca_don_pt > 0 THEN 0 ELSE dang_bat END`);
    }
  }
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_don_ct (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL UNIQUE,
    chuong_trinh_id INTEGER NOT NULL,
    ten_ct TEXT NOT NULL,
    ten_nguoi TEXT NOT NULL DEFAULT '',
    giay_to TEXT NOT NULL DEFAULT '',
    mien_so_mon INTEGER NOT NULL DEFAULT 0,
    giam_pt INTEGER NOT NULL DEFAULT 0,
    sdt TEXT,
    ky TEXT NOT NULL,
    da_xem_giay_to INTEGER NOT NULL DEFAULT 0,
    tich_diem INTEGER NOT NULL DEFAULT 0,
    nv TEXT,
    tien_mien INTEGER NOT NULL DEFAULT 0,
    tien_giam INTEGER NOT NULL DEFAULT 0,
    luc TEXT NOT NULL
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_pos_don_ct_luot ON pos_don_ct (chuong_trinh_id, sdt, ky)');
  if (await coBang(tx, 'pos_orders')) await themCot('pos_orders', 'giam_ct INTEGER');
  if (await coBang(tx, 'pos_order_items')) {
    await themCot('pos_order_items', 'gia_ct INTEGER');
    await themCot('pos_order_items', 'ct_phan TEXT');
  }
  if (await coBang(tx, 'pos_phien_thanh_toan')) await themCot('pos_phien_thanh_toan', 'ct_chup TEXT');
  if (await coBang(tx, 'pos_products')) await themCot('pos_products', 'khong_vao_ct INTEGER NOT NULL DEFAULT 0');
};
