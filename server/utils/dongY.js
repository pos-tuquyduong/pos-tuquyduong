/**
 * DONG-Y-1 — khách App đồng ý Chính sách riêng tư: MỘT hàm đọc + MỘT hàm ghi cho cả ba cửa (xac-minh đăng ký / đăng nhập, POST /toi/dong-y).
 * Sổ pos_kh_dong_y (bước 048) CHỈ THÊM dòng. Luật một (chủ quán 02.12 Q1): chỉ ghi khi số bản LỚN HƠN số đang lưu — mỗi dòng = lần ĐẦU khách
 * đồng ý bản đó. Điều kiện nằm NGAY trong câu INSERT … SELECT … WHERE: hai lần gửi cùng lúc cùng số → một dòng.
 * Số bản hiện hành + nguyên văn: App KH giữ. `db` = module database hoặc giao dịch `tx` (khuôn taoKhach).
 * DONG-Y-2: số bản BẮT BUỘC = Cài đặt KHOA_BAT_BUOC (chủ quán gõ; vắng / 0 = TẮT). MỘT hàm canDongY quyết "chặn" cho cả đăng ký (maKhach.js)
 * lẫn 5 cửa App (routes/kh/index.js chanChuaDongY: đơn, nhận điểm, nhận mã bill, đổi quà, nhập gift card); chuanBatBuoc là CÙNG vị từ cho đường ghi Cài đặt (settings.js) và đường đọc ở đây.
 */
const { getNow } = require('./helpers');

const PHIEN_BAN_TOI_DA = 9999;
const NGUON = { DANG_KY: 'dang_ky', DANG_NHAP: 'dang_nhap', CUA_DONG_Y: 'cua_dong_y' };
const KHOA_BAT_BUOC = 'dong_y_bat_buoc';   // pos_settings — thẻ Cài đặt › App khách hàng, chỉ chủ quán

/** Số nguyên 1…PHIEN_BAN_TOI_DA (kiểu number thật — chuỗi "1", 1.5, null, {}, [], true đều sai) → số | null. */
const chuanPhienBan = (v) => (Number.isInteger(v) && v >= 1 && v <= PHIEN_BAN_TOI_DA ? v : null);

/** Số bắt buộc: số nguyên 0…PHIEN_BAN_TOI_DA (chuỗi chữ số hoặc number; 0 = tắt) → số | null (sai: '-1', '1.5', 'abc', '', null, true). */
const chuanBatBuoc = (v) => ((typeof v === 'string' || typeof v === 'number') && /^\d{1,4}$/.test(String(v).trim()) ? Number(v) : null);

/** Thiếu đồng ý? — bắt buộc > 0 VÀ số đã đồng ý (`so`: số | null) nhỏ hơn bắt buộc. Đọc Cài đặt mỗi lần (đổi là có hiệu lực ngay); hỏng → 0 (tắt). */
async function canDongY(db, so) {
  const batBuoc = chuanBatBuoc((await db.queryOne('SELECT value FROM pos_settings WHERE key = ?', [KHOA_BAT_BUOC]))?.value) ?? 0;
  return batBuoc > 0 && !(so >= batBuoc);
}

/** Số bản lớn nhất khách đã đồng ý → số | null. */
async function docDongY(db, khachId) {
  const r = await db.queryOne('SELECT MAX(phien_ban) AS n FROM pos_kh_dong_y WHERE khach_id = ?', [khachId]);
  return r?.n == null ? null : Number(r.n);
}

/** Ghi một dòng khi phienBan LỚN HƠN số đang lưu; bằng / nhỏ hơn → không ghi gì. */
async function ghiDongY(db, khachId, phienBan, nguon) {
  await db.run(`INSERT INTO pos_kh_dong_y (khach_id, phien_ban, luc, nguon)
    SELECT ?, ?, ?, ? WHERE ? > COALESCE((SELECT MAX(phien_ban) FROM pos_kh_dong_y WHERE khach_id = ?), 0)`,
  [khachId, phienBan, getNow(), nguon, phienBan, khachId]);
}

module.exports = { NGUON, KHOA_BAT_BUOC, chuanPhienBan, chuanBatBuoc, canDongY, docDongY, ghiDongY };
