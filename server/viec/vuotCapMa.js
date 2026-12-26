/**
 * OTP-QUAY-2 — loại Cần duyệt `vuot_cap_ma`: nhân viên / quản lý đã đủ trần ngày cấp mã đăng nhập App ở quầy xin cấp thêm — chọn đích danh
 * chủ quán hoặc quản lý có quyền "Cấp mã App" (chủ quán 25.12; tinh.LOAI_CHON + duLieu.coMaThem).
 * Duyệt KHÔNG cấp mã: chỉ chốt dòng yêu cầu 'duyet'. Lượt vượt được DÙNG ở utils/capMaQuay.js (đúng người xin · đúng SĐT · duyệt hôm nay · một lần —
 * "đã dùng" = có dòng mã mang vuot_yc_id = id yêu cầu, chèn bằng MỘT câu INSERT … SELECT … NOT EXISTS + chỉ mục duy nhất ux_kh_ma_vuot). Lượt vượt không mở chặn "số đã có tài khoản" (chặn vai — capMaQuay kiểm trước).
 */
const { chuanSdt } = require('../utils/maKhach');
const tinh = require('./tinh');

const loi = (http, code, error) => ({ loi: [http, code, error] });

/** Kiểm lúc xin (khuôn duLieu.kiemViec) → { sdt, lyDoMa, lyDo, duLieu, theoNguoi } | { loi }. theoNguoi: mỗi NGƯỜI XIN một yêu cầu chờ cho một SĐT. */
async function kiem(q, b) {
  const sdt = chuanSdt(b?.sdt);
  if (!sdt) return loi(400, 'SDT_KHONG_HOP_LE', 'Số điện thoại không hợp lệ');
  const lyDo = typeof b?.ly_do === 'string' ? b.ly_do.normalize('NFC').replace(/\s+/g, ' ').trim() : '';
  if (lyDo.length > tinh.LY_DO_TOI_DA) return loi(400, 'YEU_CAU_KHONG_HOP_LE', `Lý do tối đa ${tinh.LY_DO_TOI_DA} ký tự`);
  return { sdt, lyDoMa: 'vuot_cap_ma', lyDo: lyDo || null, duLieu: {}, theoNguoi: true };
}

/** Duyệt: không ghi gì thêm — lượt vượt = chính dòng yêu cầu đã duyệt. */
const lam = async () => ({});

module.exports = { kiem, lam };
