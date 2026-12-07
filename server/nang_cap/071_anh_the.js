/**
 * Bước 071 (ANH-THE-1): MỘT bảng ảnh chung cho gói Nạp tiền ('nap'), mệnh giá Gift card ('gift'), hạng thẻ ('hang') và nhóm món ('nhom') — khuôn pos_anh_mon (bước 037).
 * `ma` = id của dòng gốc (pos_goi_nap.id / pos_gift_card_menh_gia.id / pos_membership_tiers.id / pos_nhom_mon.id); khoá (loai, ma) → MỘT ảnh / mục.
 * du_lieu = base64 byte ảnh; phien_ban = 12 ký tự đầu băm SHA-256 nội dung (vào đường dẫn). Chỉ THÊM bảng; chạy lại không đổi gì.
 * Bảng này KHÔNG nằm trong tệp xuất Excel (ảnh ≤ 200 KB vượt ô Excel 32.767 ký tự) — xem BANG_KHONG_XUAT_EXCEL ở server/routes/backup.js.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_anh_the (
    loai TEXT NOT NULL CHECK (loai IN ('nap', 'gift', 'hang', 'nhom')),
    ma INTEGER NOT NULL,
    kieu TEXT NOT NULL,
    du_lieu TEXT NOT NULL,
    co INTEGER NOT NULL,
    phien_ban TEXT NOT NULL,
    sua_luc TEXT NOT NULL,
    PRIMARY KEY (loai, ma)
  )`);
};
