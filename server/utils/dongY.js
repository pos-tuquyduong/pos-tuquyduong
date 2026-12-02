/**
 * DONG-Y-1 — khách App đồng ý Chính sách riêng tư: MỘT hàm đọc + MỘT hàm ghi cho cả ba cửa (xac-minh đăng ký / đăng nhập, POST /toi/dong-y).
 * Sổ pos_kh_dong_y (bước 048) CHỈ THÊM dòng. Luật một (chủ quán 02.12 Q1): chỉ ghi khi số bản LỚN HƠN số đang lưu — mỗi dòng = lần ĐẦU khách
 * đồng ý bản đó. Điều kiện nằm NGAY trong câu INSERT … SELECT … WHERE: hai lần gửi cùng lúc cùng số → một dòng.
 * Số bản hiện hành / bắt buộc KHÔNG lưu ở POS (App KH giữ). `db` = module database hoặc giao dịch `tx` (khuôn taoKhach).
 */
const { getNow } = require('./helpers');

const PHIEN_BAN_TOI_DA = 9999;
const NGUON = { DANG_KY: 'dang_ky', DANG_NHAP: 'dang_nhap', CUA_DONG_Y: 'cua_dong_y' };

/** Số nguyên 1…PHIEN_BAN_TOI_DA (kiểu number thật — chuỗi "1", 1.5, null, {}, [], true đều sai) → số | null. */
const chuanPhienBan = (v) => (Number.isInteger(v) && v >= 1 && v <= PHIEN_BAN_TOI_DA ? v : null);

/** Số bản lớn nhất khách đã đồng ý → số | null. */
async function docDongY(db, khachId) {
  const r = await db.queryOne('SELECT MAX(phien_ban) AS n FROM pos_kh_dong_y WHERE khach_id = ?', [khachId]);
  return r && r.n !== null && r.n !== undefined ? Number(r.n) : null;
}

/** Ghi một dòng khi phienBan LỚN HƠN số đang lưu → true (đã ghi) | false. */
async function ghiDongY(db, khachId, phienBan, nguon) {
  const kq = await db.run(`INSERT INTO pos_kh_dong_y (khach_id, phien_ban, luc, nguon)
    SELECT ?, ?, ?, ? WHERE ? > COALESCE((SELECT MAX(phien_ban) FROM pos_kh_dong_y WHERE khach_id = ?), 0)`,
  [khachId, phienBan, getNow(), nguon, phienBan, khachId]);
  return !!kq && kq.changes === 1;
}

module.exports = { PHIEN_BAN_TOI_DA, NGUON, chuanPhienBan, docDongY, ghiDongY };
