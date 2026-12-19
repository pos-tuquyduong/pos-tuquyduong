/**
 * DOISOAT-XULY-1 — "Đã xử lý" / "Mở lại" cho dòng tiền về không tạo được đơn (dòng CK của Đối soát: báo pos_payos_su_kien loại LOAI_BAO).
 * CHỈ GHI NHẬN: một dòng vào sổ chỉ thêm pos_tien_ve_xu_ly (bước 100) — không đụng báo gốc, phiên, đơn, ví, sổ ví. "Đã nạp vào tài khoản khách"
 * cũng chỉ ghi nhận (nạp thật đi màn Nạp tiền — chủ quán Q2). Trạng thái = dòng id lớn nhất của báo (SQL_MOI_NHAT — MỘT gốc: Đối soát JOIN
 * dòng đó, câu ghi và chặn xác nhận tay đọc hanh_dong của nó qua SQL_HANH_DONG). Loại báo LOAI_BAO dùng chung với câu đọc của Đối soát.
 * Cửa: POST /api/pos/reports/doi-soat/xu-ly (quyền adjust_balance + PIN chủ quán — Q1).
 * Lỗi trả { loi: [status, code, lời] } để route gói thành { error, code }.
 */
const { queryOne, run } = require('../database');
const { getNow } = require('./helpers');
const { kiemPinChuQuan } = require('./pinChuQuan');

// Danh sách cách ở MỘT chỗ — Đối soát trả kèm (kq.cach_xu_ly) để màn không chép lại.
const CACH_XU_LY = { hoan_ngoai_may: 'Đã hoàn cho khách ngoài máy', da_nap_tk: 'Đã nạp vào tài khoản khách', da_tao_don_tay: 'Đã tạo đơn tay', khac: 'Khác' };
const LOAI_BAO = "('chua_khop', 'khong_phien', 'vao_vi')";   // dòng CK của Đối soát — doiSoat.js phepTienVe nội suy chính hằng này
const SQL_MOI_NHAT = '(SELECT MAX(x.id) FROM pos_tien_ve_xu_ly x WHERE x.su_kien_id = s.id)';   // s = pos_payos_su_kien
const SQL_HANH_DONG = `(SELECT y.hanh_dong FROM pos_tien_ve_xu_ly y WHERE y.id = ${SQL_MOI_NHAT})`;
const GHI_CHU_TOI_THIEU = 3, GHI_CHU_TOI_DA = 200;   // tối thiểu: cùng số với CAN_LY_DO của wallets.js kiemChinhVi · tối đa: ô nhập của màn (maxLength 200)
const loi = (status, code, chu) => ({ loi: [status, code, chu] });

/** Kiểm thân yêu cầu → { id, hanhDong, cach, ghiChu } | { loi }. */
function kiemXuLy(b) {
  const id = Number(b?.su_kien_id);
  if (!Number.isInteger(id) || id <= 0) return loi(404, 'TIEN_VE_KHONG_CO', 'Không thấy dòng tiền về này');
  const hanhDong = b.hanh_dong;
  if (hanhDong !== 'xu_ly' && hanhDong !== 'mo_lai') return loi(400, 'TIEN_VE_HANH_DONG_SAI', 'Hành động phải là Đã xử lý hoặc Mở lại');
  const cach = hanhDong === 'xu_ly' ? b.cach : null;
  if (hanhDong === 'xu_ly' && !(typeof cach === 'string' && Object.hasOwn(CACH_XU_LY, cach))) return loi(400, 'TIEN_VE_CACH_SAI', 'Chọn cách đã xử lý');
  const ghiChu = typeof b.ghi_chu === 'string' ? b.ghi_chu.trim() : '';
  if (ghiChu.length < GHI_CHU_TOI_THIEU) return loi(400, 'CAN_LY_DO', `Vui lòng nhập ghi chú (tối thiểu ${GHI_CHU_TOI_THIEU} ký tự)`);
  return { id, hanhDong, cach, ghiChu: ghiChu.slice(0, GHI_CHU_TOI_DA) };
}

/** Ghi MỘT lần bấm. PIN kiểm SAU phần kiểm dữ liệu (khuôn /wallets/adjust). Câu ghi có điều kiện (chặn đua, LUAT §5): báo đúng loại VÀ trạng thái
 *  hiện tại khác hành động (chưa có dòng nào = đang "mở"). changes = 0 → đọc lại để trả đúng lỗi. → { id } | { loi } */
async function ghiXuLy(b, nguoi) {
  const k = kiemXuLy(b);
  if (k.loi) return k;
  const pin = await kiemPinChuQuan(b.pin);
  if (pin.loi) return pin;
  const r = await run(`INSERT INTO pos_tien_ve_xu_ly (su_kien_id, hanh_dong, cach, ghi_chu, nguoi, luc)
    SELECT s.id, ?, ?, ?, ?, ? FROM pos_payos_su_kien s
    WHERE s.id = ? AND s.ket_qua IN ${LOAI_BAO} AND COALESCE(${SQL_HANH_DONG}, 'mo_lai') = ?`,
  [k.hanhDong, k.cach, k.ghiChu, nguoi, getNow(), k.id, k.hanhDong === 'xu_ly' ? 'mo_lai' : 'xu_ly']);
  if (r.changes === 1) return { id: Number(r.lastInsertRowid) };
  const s = await queryOne(`SELECT ${SQL_HANH_DONG} AS hd FROM pos_payos_su_kien s WHERE s.id = ? AND s.ket_qua IN ${LOAI_BAO}`, [k.id]);
  if (!s) return loi(404, 'TIEN_VE_KHONG_CO', 'Không thấy dòng tiền về này (chỉ dòng tiền về không tạo được đơn)');
  return k.hanhDong === 'xu_ly' ? loi(409, 'TIEN_VE_DA_XU_LY', 'Dòng này đã được đánh dấu xử lý — tải lại Đối soát')
    : loi(409, 'TIEN_VE_CHUA_XU_LY', 'Dòng này đang chưa xử lý — không có gì để mở lại');
}

/** Q3: phiên có báo tiền về đang "Đã xử lý" → không xác nhận tay tạo đơn (muốn tạo đơn thì Mở lại trước). tx = giao dịch chốt (đọc TRONG giao dịch ghi). */
async function phienDaXuLy(maPayos, tx) {
  if (maPayos == null) return false;
  return !!(await tx.queryOne(`SELECT 1 AS co FROM pos_payos_su_kien s WHERE s.ma_payos = ? AND s.ket_qua IN ${LOAI_BAO} AND ${SQL_HANH_DONG} = 'xu_ly' LIMIT 1`,
    [maPayos]));
}

module.exports = { CACH_XU_LY, LOAI_BAO, SQL_MOI_NHAT, ghiXuLy, phienDaXuLy };
