/**
 * TIEN-THUA-2 — quầy không đủ tiền thối (chủ quán 23–24.12). MỘT chỗ cho tên khoá Cài đặt, khoảng hợp lệ và phép xét số tiền.
 * - Tiền thừa X = khách đưa − tổng CHÍNH XÁC (đơn bấm nút không làm tròn — Q2). Máy chủ tự tính, không tin số quầy gửi (CLAUDE.md §5.1).
 * - X ≤ trần (Cài đặt, chỉ chủ quán sửa). Khách có tài khoản → vào ví ngay; khách lẻ → chờ nhận qua mã bill trong N ngày (hạn ghi theo đơn).
 * - Chỉ đơn trả tiền mặt; đơn nạp / gift card không áp (cùng luật không làm tròn — Q4).
 */
const KHOA_TRAN = 'tien_thoi_tran';
const KHOA_HAN = 'tien_thoi_han_ngay';
const MAC_DINH = { tran: 50000, hanNgay: 7 };
const KHOANG = { tran: [1000, 200000], hanNgay: [1, 30] };

/** Chuỗi / số → số nguyên trong [a, b], ngoài khoảng hoặc không phải số nguyên dương → null. */
function soNguyenTrong(v, [a, b]) {
  const s = String(v ?? '').trim();
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return n >= a && n <= b ? n : null;
}
const chuanTran = (v) => soNguyenTrong(v, KHOANG.tran);
const chuanHan = (v) => soNguyenTrong(v, KHOANG.hanNgay);
/** PUT /settings: khoá tien_thoi_* chỉ nhận hai khoá này, đúng khoảng. */
const hopLeCaiDat = (khoa, v) => (khoa === KHOA_TRAN ? chuanTran(v) !== null : khoa === KHOA_HAN ? chuanHan(v) !== null : false);

/** Đọc trần + hạn (q: { query } hoặc tx). Thiếu / hỏng → mặc định. */
async function docCauHinhTienThoi(q) {
  const ds = await q.query('SELECT key, value FROM pos_settings WHERE key IN (?, ?)', [KHOA_TRAN, KHOA_HAN]);
  const c = Object.fromEntries(ds.map((r) => [r.key, r.value]));
  return { tran: chuanTran(c[KHOA_TRAN]) ?? MAC_DINH.tran, hanNgay: chuanHan(c[KHOA_HAN]) ?? MAC_DINH.hanNgay };
}

const loi = (code, error) => ({ loi: { status: 400, code, error } });
/** { cashAmount, cashReceived, khongAp, tran } → { soTien } | { loi }. khongAp: đơn nạp / gift card / có chuyển khoản. */
function xetTienThoi({ cashAmount, cashReceived, khongAp = false, tran }) {
  const phaiTra = Math.round(Number(cashAmount) || 0);
  // Chữ người dùng thấy nói "tiền trả lại" (chủ quán 24.12 12:55); mã lỗi giữ TIEN_THOI_*.
  if (khongAp || !(phaiTra > 0)) return loi('TIEN_THOI_KHONG_AP', 'Chỉ giữ tiền trả lại cho đơn trả tiền mặt (không áp đơn nạp tiền / gift card)');
  const x = Math.round(Number(cashReceived) || 0) - phaiTra;
  if (!(x > 0)) return loi('TIEN_THOI_KHONG_CO', 'Khách đưa chưa dư — không có tiền trả lại để giữ');
  if (x > tran) return loi('TIEN_THOI_VUOT_TRAN', `Tiền trả lại quá ${tran.toLocaleString('vi-VN')}đ — trả bằng tiền mặt`);
  return { soTien: x };
}

/** Hạn nhận (giờ VN `YYYY-MM-DDTHH:mm:ss`) = giờ bán + hanNgay ngày, đúng giây. Đọc giờ VN như UTC chỉ để cộng (không đổi múi — như maBill.hetHanMa). */
const hetHanTienThoi = (luc, hanNgay) => new Date(Date.parse(String(luc).replace(' ', 'T') + 'Z') + hanNgay * 86400e3).toISOString().slice(0, 19);

module.exports = { KHOA_TRAN, KHOA_HAN, MAC_DINH, KHOANG, chuanTran, chuanHan, hopLeCaiDat, docCauHinhTienThoi, xetTienThoi, hetHanTienThoi };
