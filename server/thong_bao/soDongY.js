/**
 * THONG-BAO-KM-1 B9 — sổ đồng ý nhận tin `tb_km_dong_y`: CHỈ THÊM dòng (cùng khuôn sổ đồng ý chính sách, bước 048). Không có câu sửa / xoá nào trong server/
 * (bài thử T13 quét). Một dòng mỗi lần trạng thái nhận tin của một máy của khách đổi:
 *   dang_ky_may (máy mới / máy chuyển sang khách này) · doi_cong_tac (đổi Đơn hàng / Ưu đãi) · go_may (khách gỡ, APNs / Web Push báo hỏng, máy thứ 11,
 *   máy chuyển sang khách khác — dòng của chủ cũ). Không token / SĐT / tên — chỉ khach_id. Xoá tài khoản GIỮ sổ.
 */
const { getNow } = require('../utils/helpers');
const { nenTang } = require('./tinh');

/** csdl: database hoặc giao dịch (có run). may: { khach_id, loai, nen_tang?, cho_phep, uu_dai }; nguon 'go_may' ghi (0, 0). */
async function ghiSo(csdl, may, nguon, luc = getNow()) {
  const go = nguon === 'go_may';
  await csdl.run('INSERT INTO tb_km_dong_y (khach_id, loai, nen_tang, don_hang, uu_dai, luc, nguon) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [may.khach_id, may.loai, nenTang(may), go ? 0 : Number(may.cho_phep) ? 1 : 0, go ? 0 : Number(may.uu_dai) ? 1 : 0, luc, nguon]);
}

module.exports = { ghiSo };
