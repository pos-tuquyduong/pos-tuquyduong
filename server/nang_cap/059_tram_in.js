/**
 * Bước 059 (P17): trạm in — hàng đợi lệnh in + khoá trạm. Chỉ THÊM hai bảng mới; chạy lại không đổi gì.
 * - pos_lenh_in: mỗi dòng một lệnh in (bill cả các liên / tem cả đơn hoặc MỘT ly / phiếu pha chế). KHÔNG khoá ngoại tới pos_orders: xoá đơn
 *   (routes/orders.js) không được hỏng — lệnh của đơn đã xoá bị bỏ lúc trạm nhận (utils/hangDoiIn.js).
 *     loai      bill | tem | pha_che
 *     to_so     tem: ly thứ mấy (0 = cả đơn) · bill, pha_che: 0 — KHÔNG NULL (UNIQUE coi hai NULL là khác nhau)
 *     so_lien   bill: số liên của lệnh (một lệnh in cả các liên, trạm cắt giữa từng liên); loại khác: 1
 *     lan       1 = in lần đầu; in lại = lớn nhất của cùng tờ + 1 (UNIQUE — hai lượt bấm đua không đẻ hai lệnh cùng lần)
 *     nguon     quay | app (in lại bằng nút luôn là quay)
 *     trang_thai cho → dang_in → da_in | loi;  cho | loi → bo mã DON_DA_XOA (đơn đã xoá)
 *               loi → bo khi có lệnh SAU cùng tờ (cùng đơn + loại, cùng ly hoặc cả đơn) đã kết thúc (in xong / lỗi / in tay / bỏ) — lệnh đó
 *               tạo bằng nút "In lại" hay in lại từ Lịch sử đơn đều được; tới lúc đó thanh đỏ ở quầy còn (B2). cho | loi → in_tay ("In bằng máy này")
 *               xu_ly_boi = người bấm "In lại" trên lệnh lỗi (bấm lần hai → 409) / người đánh dấu in tay
 *     so_lan_in số lần đã in bill của đơn LÚC TẠO lệnh — mọi tờ của một lượt in lại ghi cùng "IN LẠI · LẦN n" dù trạm in bill trước rồi mới tới tem
 * - pos_tram_in: MỘT dòng (id = 1) — băm khoá trạm, cấu hình máy, nhịp báo gần nhất, công tắc tạm dừng in đơn App.
 */
const CAU = [
  `CREATE TABLE IF NOT EXISTS pos_lenh_in (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    loai TEXT NOT NULL,
    to_so INTEGER NOT NULL DEFAULT 0,
    so_lien INTEGER NOT NULL DEFAULT 1,
    lan INTEGER NOT NULL DEFAULT 1,
    in_lai INTEGER NOT NULL DEFAULT 0,
    nguon TEXT NOT NULL,
    trang_thai TEXT NOT NULL DEFAULT 'cho',
    ma_loi TEXT,
    tao_luc TEXT NOT NULL,
    tao_boi TEXT NOT NULL,
    nhan_luc TEXT,
    xong_luc TEXT,
    xu_ly_boi TEXT,
    so_lan_in INTEGER,
    UNIQUE (order_id, loai, to_so, lan)
  )`,
  'CREATE INDEX IF NOT EXISTS idx_lenh_in_tt ON pos_lenh_in(trang_thai, id)',
  'CREATE INDEX IF NOT EXISTS idx_lenh_in_don ON pos_lenh_in(order_id)',
  `CREATE TABLE IF NOT EXISTS pos_tram_in (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    ma_bam TEXT,
    tao_luc TEXT,
    tao_boi TEXT,
    bat_tu TEXT,
    che_do INTEGER NOT NULL DEFAULT 2,
    ip TEXT NOT NULL DEFAULT '{}',
    may TEXT NOT NULL DEFAULT '{}',
    bao_luc TEXT,
    tam_dung_app INTEGER NOT NULL DEFAULT 0
  )`,
];

module.exports.chay = async (tx) => {
  for (const c of CAU) await tx.run(c);
};
