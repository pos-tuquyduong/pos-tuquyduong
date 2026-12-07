/**
 * Bước 067 (VIEC-DUYET-1): hộp Cần duyệt — bảng yêu cầu chung + cài đặt việc theo loại. Chỉ THÊM hai bảng mới; chạy lại không đổi gì.
 * - pos_yeu_cau: mỗi dòng một lần xin quyết (hôm nay chỉ loai 'in_gift' — xin in / in lại phiếu gift card) VÀ là sổ in của thẻ.
 *     doi_tuong_id  id thẻ (pos_gift_card.id) · khach_sdt = người mua lúc xin (NULL = khách lẻ) · ma_cuoi = 4 ký tự cuối — KHÔNG lưu mã đầy đủ
 *     ly_do_ma      mat_phieu | may_in_loi | khac | chu_in_thang (chủ quán in thẳng có PIN — chỉ là dòng sổ in, trạng thái duyet ngay)
 *     het_han       xin_luc + số phút cài đặt, chốt lúc xin; trạng thái cho mà het_han <= bây giờ = hết hạn (đúng mốc = hết)
 *     trang_thai    cho → duyet | tu_choi | het_han — câu ghi có điều kiện trang_thai = 'cho' (ai bấm trước thắng)
 *     lan_in / lenh_in_id  lần in và lệnh trạm in của lượt duyệt
 *   ux_yeu_cau_cho: một thẻ MỘT yêu cầu đang chờ (bấm hai lần / hai người cùng xin không thành hai).
 * - pos_viec_cai_dat: một dòng mỗi loại (in_gift · phieu_kho) — ai duyệt, để biết, hết hạn, im lặng ngoài giờ. Bảng RIÊNG (không pos_settings: PUT
 *   /settings cho quản lý ghi mọi khoá — tự mở quyền "Chỉ chủ quán" được). Thiếu dòng → mặc định ở server/viec/tinh.js.
 */
const CAU = [
  `CREATE TABLE IF NOT EXISTS pos_yeu_cau (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    loai TEXT NOT NULL,
    doi_tuong_id INTEGER NOT NULL,
    khach_sdt TEXT,
    ma_cuoi TEXT,
    ly_do_ma TEXT NOT NULL,
    ly_do TEXT,
    nguoi_xin TEXT NOT NULL,
    xin_luc TEXT NOT NULL,
    het_han TEXT NOT NULL,
    trang_thai TEXT NOT NULL DEFAULT 'cho',
    nguoi_xu_ly TEXT,
    xu_ly_luc TEXT,
    ly_do_tu_choi TEXT,
    lan_in INTEGER,
    lenh_in_id INTEGER
  )`,
  "CREATE UNIQUE INDEX IF NOT EXISTS ux_yeu_cau_cho ON pos_yeu_cau(loai, doi_tuong_id) WHERE trang_thai = 'cho'",
  'CREATE INDEX IF NOT EXISTS idx_yeu_cau_tt ON pos_yeu_cau(trang_thai, id)',
  'CREATE INDEX IF NOT EXISTS idx_yeu_cau_the ON pos_yeu_cau(loai, doi_tuong_id)',
  `CREATE TABLE IF NOT EXISTS pos_viec_cai_dat (
    loai TEXT PRIMARY KEY,
    ai_duyet TEXT NOT NULL,
    de_biet INTEGER NOT NULL DEFAULT 0,
    het_han_phut INTEGER,
    im_ngoai_gio INTEGER NOT NULL DEFAULT 0,
    sua_boi TEXT,
    sua_luc TEXT
  )`,
];

module.exports.chay = async (tx) => {
  for (const c of CAU) await tx.run(c);
};
