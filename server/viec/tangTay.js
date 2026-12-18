/**
 * TANG-TAY-1 — tặng điểm / voucher tay cho khách có tài khoản (loại Cần duyệt `tang_tay`, chỉ chủ quán duyệt). Phần đọc / ghi CSDL: kiểm lúc xin / làm thẳng
 * (khách có tài khoản, trần Cài đặt, mẫu đang bật) và MỘT hàm ghi `lam` cho cả làm thẳng lẫn duyệt (duLieu.lamViec gọi, trong giao dịch của câu chốt).
 * - Điểm: MỘT dòng sổ điểm loại 'quan_tang', KHÔNG gắn đơn (huỷ / hoàn đơn trừ điểm theo order_id — truDiemDon / truDiemHoan không đụng tới), lời khách
 *   thấy "Quán tặng" (lý do người làm gõ chỉ ở nhật ký pos_yeu_cau — nội bộ, chủ quán Q4); hạn theo CÙNG luật hạn điểm (hanDiemMaBill).
 * - Voucher: phatVoucher (một mã riêng, dùng một lần) nguồn 'quan_tang', nguon_id = id yêu cầu.
 * - Nhật ký = dòng pos_yeu_cau (ai làm / ai duyệt / lý do / giờ getNow); ghi xong thêm point_tx_id | grant_id vào du_lieu (cùng giao dịch).
 */
const tinh = require('./tinh');
const { normalizePhone } = require('../utils/helpers');
const { phatVoucher } = require('../utils/voucherCode');

const LOAI_DONG = 'quan_tang';   // loại dòng sổ điểm + nguồn voucher — giá trị mới của HOP_DONG_API_KH.md v62
const NHAN = 'Quán tặng';         // lời khách thấy ở lịch sử điểm
const loi = (http, code, error) => ({ loi: [http, code, error] });
const KHONG_KHACH = loi(404, 'KHACH_KHONG_TON_TAI', 'Chỉ tặng cho khách đã có tài khoản');
const MAU_TAT = loi(400, 'MAU_KHONG_DUNG_DUOC', 'Mẫu voucher không có hoặc đang tắt — chọn mẫu đang bật');

/** Trần điểm mỗi lần: Cài đặt hợp lệ, không thì mặc định (tinh.TANG_TAY). */
async function tranTang(q) {
  const v = (await q.queryOne('SELECT value FROM pos_settings WHERE key = ?', [tinh.KHOA_TRAN_TANG]))?.value;
  return tinh.tranHopLe(v) ? Number(v) : tinh.TANG_TAY.DIEM_TOI_DA;
}
/** Có hồ sơ khách với ĐÚNG SĐT này. Khách đã xoá tài khoản: dòng khách đổi SĐT thành khoá XOA-<id> — SĐT cũ không còn khớp; khoá XOA-<id> gửi lên
 *  bị chuẩn hoá (bỏ '-') trước khi tra nên cũng không khớp (bài thử N1c dựng khoá thật). */
const coKhach = async (q, sdt) => !!sdt && !!(await q.queryOne('SELECT 1 AS c FROM pos_customers WHERE phone = ?', [sdt]));
const docMau = (q, id) => q.queryOne('SELECT * FROM pos_mau_voucher WHERE id = ? AND bat = 1', [id]);

/** Kiểm lúc xin / làm thẳng (khuôn duLieu.kiemViec) → { sdt, lyDoMa, lyDo, duLieu } | { loi }. */
async function kiem(q, b) {
  const t = tinh.kiemTang(b);
  if (t.loi) return t;
  const sdt = typeof b.phone === 'string' ? normalizePhone(b.phone.trim()) : null;
  if (!(await coKhach(q, sdt))) return KHONG_KHACH;
  if (t.kieu === 'diem') {
    const tran = await tranTang(q);
    if (t.soDiem > tran) return loi(400, 'VUOT_TRAN', `Mỗi lần tặng tối đa ${tran} điểm (Cài đặt › Điểm thưởng)`);
    return { sdt, lyDoMa: 'tang_tay', lyDo: t.lyDo, duLieu: { kieu: 'diem', so_diem: t.soDiem } };
  }
  const mau = await docMau(q, t.mauId);
  if (!mau) return MAU_TAT;
  return { sdt, lyDoMa: 'tang_tay', lyDo: t.lyDo, duLieu: { kieu: 'voucher', mau_id: Number(mau.id), ten_mau: mau.ten } };
}

/** MỘT hàm ghi (làm thẳng + duyệt), trong giao dịch: kiểm lại khách + mẫu LÚC NÀY rồi ghi; người ghi sổ = người làm / người duyệt. → {} | { loi } (rollback). */
async function lam(tx, y, d, nguoi, luc) {
  if (!(await coKhach(tx, y.khach_sdt))) return KHONG_KHACH;
  if (d.kieu === 'diem') {
    const cheDo = (await tx.queryOne("SELECT value FROM pos_settings WHERE key = 'loyalty_expiry_mode'"))?.value;
    const han = require('../routes/signup-codes').hanDiemMaBill({ loyalty_expiry_mode: cheDo }, luc);   // nạp lười: signup-codes là route
    const r = await tx.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, expires_at, reason, created_by, created_at)
      VALUES (?, ?, ?, NULL, ?, ?, ?, ?)`, [y.khach_sdt, LOAI_DONG, d.so_diem, han, NHAN, nguoi, luc]);
    await tx.run("UPDATE pos_yeu_cau SET du_lieu = json_set(du_lieu, '$.point_tx_id', ?) WHERE id = ?", [Number(r.lastInsertRowid), y.id]);
    return {};
  }
  const mau = await docMau(tx, d.mau_id);
  if (!mau) return MAU_TAT;
  const g = await phatVoucher(tx, mau, y.khach_sdt, LOAI_DONG, { nguon_id: Number(y.id), ghi_chu: `${NHAN} — yêu cầu #${y.id}`, nguoi });
  await tx.run("UPDATE pos_yeu_cau SET du_lieu = json_set(du_lieu, '$.grant_id', ?) WHERE id = ?", [g.grant_id, y.id]);
  return {};
}

module.exports = { kiem, lam, tranTang };
