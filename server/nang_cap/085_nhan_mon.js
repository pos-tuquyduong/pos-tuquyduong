/**
 * Bước nhãn món (NHAN-MON-1 — chat bàn 50 đánh lại 077 → 085 lúc gộp 11.12; xem viec/NHAN-MON-1/trang_thai.md): nhãn món là DỮ LIỆU. pos_nhan_mon:
 * tên ≤ 20 ký tự, màu (mã trong server/utils/nhanMon.js MAU_NHAN), thứ tự, ẩn / hiện, ma_he_thong = mã CỐ ĐỊNH App đọc (`ma` của /api/kh/menu; 'moi' =
 * nhãn "Mới" tự động — utils/nhanMon.js; nhãn chủ quán tự thêm → NULL; đổi tên không đổi mã, màn Cài đặt không sửa mã).
 * Món giữ mảng id ở pos_products.nhan (chuỗi JSON; NULL = không nhãn). Gieo 4 nhãn CHỈ khi bảng rỗng; cột qua themCot (tự sao lưu bảng có dòng).
 * Bảng đã có từ bản nhánh cũ (chỉ "Mới" có mã): 4 dòng gieo có id LIỀN NHAU theo thứ tự GIEO (một vòng INSERT, AUTOINCREMENT không dùng lại id) → gán mã
 * còn thiếu cho dòng id = id dòng 'moi' + vị trí; KHÔNG theo tên (nhãn đổi tên vẫn được mã, nhãn chủ quán tự thêm trùng tên không bị gán). Dòng gieo đã
 * xoá → bỏ qua; không còn dòng 'moi' → không đoán. GIỚI HẠN: bộ chạy (chay.js) BỎ QUA bước đã ghi sổ cùng số + tên → câu này chỉ chạy khi bước chạy
 * dưới số CHƯA ghi sổ: gộp thành 085 trên kho đã ghi '077_nhan_mon' → bộ chạy DỪNG, báo "đánh số lại" ở số 077 (không tự gỡ gì); NGƯỜI xoá tay dòng
 * sổ (77, '077_nhan_mon') → lần khởi động sau 077 của main rồi 085 chạy và gán mã. Xoá dòng đó trên kho thử đang chạy nhánh (trước gộp) cũng gán ngay.
 * Chạy lại không đổi gì.
 */
const { getNow } = require('../utils/helpers');

const GIEO = [['Mới', 'vang', 'moi'], ['Hot', 'do', 'hot'], ['Bán chạy', 'kem', 'ban_chay'], ['Đặc biệt', 'do', 'dac_biet']];

module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_nhan_mon (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten TEXT NOT NULL,
    mau TEXT NOT NULL,
    thu_tu INTEGER NOT NULL,
    hien INTEGER NOT NULL DEFAULT 1,
    ma_he_thong TEXT UNIQUE,
    tao_luc TEXT NOT NULL,
    sua_luc TEXT NOT NULL
  )`);
  if (!Number((await tx.queryOne('SELECT COUNT(*) AS n FROM pos_nhan_mon')).n)) {
    const luc = getNow();
    for (const [i, [ten, mau, ma]] of GIEO.entries()) {
      await tx.run('INSERT INTO pos_nhan_mon (ten, mau, thu_tu, hien, ma_he_thong, tao_luc, sua_luc) VALUES (?, ?, ?, 1, ?, ?, ?)', [ten, mau, i + 1, ma, luc, luc]);
    }
  }
  for (const [i, [, , ma]] of GIEO.entries()) {
    await tx.run(`UPDATE pos_nhan_mon SET ma_he_thong = ? WHERE ma_he_thong IS NULL AND NOT EXISTS (SELECT 1 FROM pos_nhan_mon WHERE ma_he_thong = ?)
      AND id = (SELECT id + ? FROM pos_nhan_mon WHERE ma_he_thong = ?)`, [ma, ma, i, GIEO[0][2]]);
  }
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_products'")) await themCot('pos_products', 'nhan TEXT');
};
