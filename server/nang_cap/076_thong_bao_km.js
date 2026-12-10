/**
 * Bước 076 (THONG-BAO-KM-1 — chat đánh lại số lúc ghép main nếu trùng): tin ưu đãi / tin quán gửi cho khách. Chỉ THÊM; chạy lại không đổi gì.
 * Cùng ngoại lệ LUAT §2 của bước 047 (tiền tố tb_, không khoá ngoại sang bảng POS — chỉ khach_id số).
 * - tb_thiet_bi + uu_dai (công tắc "Ưu đãi & tin mới" của máy; 0 = máy cũ / khách tắt → KHÔNG đẩy tin ưu đãi) + nen_tang (ios | android | web — App báo).
 * - tb_km_loai: loại tin = DỮ LIỆU (luật 1) — thêm loại không sửa code. ma_san_sale tắt tới bước 4.
 * - tb_km_tin: một tin (soạn tay / gửi thử). trang_thai hen → dang_gui → xong | huy | lo_gio (ly_do) | thu (gửi thử). so_sua: mỗi lần Sửa +1 — nhịp chỉ ghi
 *   lên tin khi so_sua còn bằng bản nó đã đọc (tin sửa giữa chừng không bị gửi / lỡ giờ / dời giờ theo bản cũ).
 * - tb_km_nhan: một dòng / (tin, khách) = hộp tin + sổ trần ngày + khoá chống gửi đôi (cho → dang → da | hop | lo_gio); xoá dòng > 30 ngày.
 * - tb_km_gui (lượt gửi theo máy) · tb_km_mo (lượt mở: KHÔNG khách, KHÔNG máy) — báo cáo TÍNH từ ba bảng (luật 7).
 * - tb_km_dong_y: sổ đồng ý nhận tin CHỈ THÊM (cùng khuôn sổ đồng ý chính sách, bước 048) — không token / SĐT / tên; xoá tài khoản GIỮ sổ.
 */
const LOAI = [
  ['mon_moi', 'Món mới', '🆕', 'Món mới: {ten_mon}', 'Quán vừa có {ten_mon} — ghé thử nhé!', 'menu', 'tat_ca', 'uu_dai', 1, 1],
  ['ma_san_sale', 'Mã săn sale', '🎟️', 'Mã giảm giá cho bạn', 'Nhập mã {ma} khi đặt món để được giảm giá', 'uu_dai', 'tat_ca', 'uu_dai', 2, 0],
  ['gio_vang', 'Giờ vàng', '⏰', 'Giờ vàng bắt đầu', 'Giảm {phan_tram}% tới {ket_thuc}', 'gio_vang', 'tat_ca', 'uu_dai', 3, 1],
  ['moi_quay_lai', 'Mời quay lại', '💌', 'Lâu rồi không gặp bạn', 'Quán nhớ bạn — ghé quán dịp gần nhất nhé!', 'trang_chu', 'lau_chua_ghe:30', 'uu_dai', 4, 1],
  ['su_kien', 'Sự kiện', '🎉', 'Sự kiện ở quán', 'Mời bạn ghé quán tham gia', 'trang_chu', 'tat_ca', 'uu_dai', 5, 1],
  ['tin_quan', 'Tin quán', '📢', 'Tin từ quán', 'Quán có tin mới cho bạn', 'trang_chu', 'tat_ca', 'tin_quan', 6, 1],
];

module.exports.chay = async (tx, { themCot }) => {
  await themCot('tb_thiet_bi', 'uu_dai INTEGER NOT NULL DEFAULT 0');
  await themCot('tb_thiet_bi', 'nen_tang TEXT');
  await tx.run(`CREATE TABLE IF NOT EXISTS tb_km_loai (
    ma TEXT PRIMARY KEY, ten TEXT NOT NULL, bieu_tuong TEXT, tieu_de_mau TEXT NOT NULL, noi_dung_mau TEXT NOT NULL,
    mo_mac_dinh TEXT NOT NULL, gui_cho_mac_dinh TEXT NOT NULL, nhom TEXT NOT NULL CHECK (nhom IN ('uu_dai', 'tin_quan')),
    thu_tu INTEGER NOT NULL DEFAULT 0, bat INTEGER NOT NULL DEFAULT 1
  )`);
  for (const l of LOAI) {
    await tx.run(`INSERT OR IGNORE INTO tb_km_loai (ma, ten, bieu_tuong, tieu_de_mau, noi_dung_mau, mo_mac_dinh, gui_cho_mac_dinh, nhom, thu_tu, bat)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, l);
  }
  await tx.run(`CREATE TABLE IF NOT EXISTS tb_km_tin (
    id INTEGER PRIMARY KEY AUTOINCREMENT, loai TEXT NOT NULL, nhom TEXT NOT NULL, tieu_de TEXT NOT NULL, noi_dung TEXT NOT NULL, mo TEXT NOT NULL,
    het_han TEXT, gui_cho TEXT NOT NULL, hen_luc TEXT NOT NULL,
    trang_thai TEXT NOT NULL CHECK (trang_thai IN ('hen', 'dang_gui', 'xong', 'huy', 'lo_gio', 'thu')), ly_do TEXT,
    nhip_luc TEXT, bat_dau_luc TEXT, xong_luc TEXT, tao_boi TEXT NOT NULL, tao_luc TEXT NOT NULL,
    sua_boi TEXT, sua_luc TEXT, huy_boi TEXT, huy_luc TEXT, so_sua INTEGER NOT NULL DEFAULT 0
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_tb_km_tin_tt ON tb_km_tin(trang_thai, hen_luc)');
  await tx.run(`CREATE TABLE IF NOT EXISTS tb_km_nhan (
    id INTEGER PRIMARY KEY AUTOINCREMENT, tin_id INTEGER NOT NULL, khach_id INTEGER NOT NULL, luc TEXT NOT NULL,
    trang_thai TEXT NOT NULL CHECK (trang_thai IN ('cho', 'dang', 'da', 'hop', 'lo_gio')),
    UNIQUE (tin_id, khach_id)
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_tb_km_nhan_khach ON tb_km_nhan(khach_id, luc)');
  await tx.run('CREATE INDEX IF NOT EXISTS idx_tb_km_nhan_luc ON tb_km_nhan(luc)');
  await tx.run(`CREATE TABLE IF NOT EXISTS tb_km_gui (
    id INTEGER PRIMARY KEY AUTOINCREMENT, tin_id INTEGER NOT NULL, nhan_id INTEGER, nen_tang TEXT NOT NULL,
    ket_qua TEXT NOT NULL CHECK (ket_qua IN ('ok', 'loi', 'go')), luc TEXT NOT NULL
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_tb_km_gui_tin ON tb_km_gui(tin_id)');
  await tx.run(`CREATE TABLE IF NOT EXISTS tb_km_mo (
    id INTEGER PRIMARY KEY AUTOINCREMENT, tin_id INTEGER NOT NULL, nen_tang TEXT NOT NULL, tu TEXT, luc TEXT NOT NULL
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_tb_km_mo_tin ON tb_km_mo(tin_id)');
  await tx.run(`CREATE TABLE IF NOT EXISTS tb_km_dong_y (
    id INTEGER PRIMARY KEY AUTOINCREMENT, khach_id INTEGER NOT NULL, loai TEXT NOT NULL, nen_tang TEXT,
    don_hang INTEGER NOT NULL, uu_dai INTEGER NOT NULL, luc TEXT NOT NULL,
    nguon TEXT NOT NULL CHECK (nguon IN ('dang_ky_may', 'doi_cong_tac', 'go_may'))
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_tb_km_dong_y_khach ON tb_km_dong_y(khach_id, luc)');
};
