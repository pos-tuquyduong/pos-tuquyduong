/**
 * LAM-TRON-1 — làm tròn TIỀN MẶT tới 1.000đ (chủ quán 16.12). MỘT hàm cho máy chủ (giuCho.js tính cho phiên, orders.js taoDonGoc ghi đơn);
 * quầy giữ bản sao hiển thị ở client/src/pages/BanHang/tinh.js — bài thử cong_cu/thu_LAMTRON1.js đòi hai bản cho cùng kết quả.
 * - Khách có tài khoản (vaoVi): luôn tròn LÊN, phần lẻ vào ví → trạng thái 'vao_vi'.
 * - Khách vãng lai: lẻ 1–500 tròn XUỐNG (quán bớt, không trạng thái); lẻ 501–999 tròn LÊN → 'cho' (tiền thừa chờ nhận qua mã bill).
 * Chỉ áp cho PHẦN tiền mặt cuối cùng (sau mọi giảm, sau phần trừ ví); đơn nạp / gift card không làm tròn (donKhongLamTron).
 */
const DON_VI_LAM_TRON = 1000;
const NGUONG_TRON_XUONG = 500;

/** tienMat (số nguyên đồng) → { lam_tron (±, đồng), trang_thai: 'vao_vi' | 'cho' | null }. */
function lamTronTienMat(tienMat, { vaoVi = false } = {}) {
  const le = Math.round(Number(tienMat) || 0) % DON_VI_LAM_TRON;
  if (le <= 0) return { lam_tron: 0, trang_thai: null };
  if (vaoVi) return { lam_tron: DON_VI_LAM_TRON - le, trang_thai: 'vao_vi' };
  if (le <= NGUONG_TRON_XUONG) return { lam_tron: -le, trang_thai: null };
  return { lam_tron: DON_VI_LAM_TRON - le, trang_thai: 'cho' };
}

/** Thân đơn không làm tròn: nạp tiền / gift card (X9 — đơn riêng, giá chủ quán đặt; sổ nạp / gift đọc thẳng cột tiền). */
const donKhongLamTron = (don) => don?.gift_card != null || don?.goi_nap_id != null;

module.exports = { DON_VI_LAM_TRON, NGUONG_TRON_XUONG, lamTronTienMat, donKhongLamTron };
