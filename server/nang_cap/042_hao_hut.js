/**
 * Bước 042 (HAO-HUT-1): % hao hụt cho phép khi kiểm kê tối — cột riêng từng nguyên liệu và từng nhóm nguyên liệu (NULL = theo cấp trên; mặc định
 * chung ở Cài đặt kho_hao_hut_mac_dinh — kho/haoHut.js). Chỉ THÊM; chạy lại không đổi gì.
 * Nhóm có tên chuẩn "rau củ quả" đang trống → 5 (chủ quán 29.11); nhóm đã cài giữ nguyên. Chép bảng nhóm trước khi đổi dữ liệu (luật chay.js).
 */
const { chuanHoaTen } = require('../kho/tinh');

const TEN_RAU_CU_QUA = 'rau củ quả';
const HAO_HUT_RAU_CU_QUA = 5;

module.exports.chay = async (tx, { themCot }) => {
  await themCot('kho_nhom_nguyen_lieu', 'hao_hut_cho_phep REAL');
  await themCot('kho_nguyen_lieu', 'hao_hut_cho_phep REAL');
  const rau = (await tx.query('SELECT id, ten FROM kho_nhom_nguyen_lieu WHERE hao_hut_cho_phep IS NULL')).filter((n) => chuanHoaTen(n.ten) === TEN_RAU_CU_QUA);
  if (!rau.length) return;
  await tx.run('CREATE TABLE IF NOT EXISTS _sao_luu_042_kho_nhom_nguyen_lieu AS SELECT * FROM kho_nhom_nguyen_lieu');
  for (const n of rau) {
    await tx.run('UPDATE kho_nhom_nguyen_lieu SET hao_hut_cho_phep = ? WHERE id = ? AND hao_hut_cho_phep IS NULL', [HAO_HUT_RAU_CU_QUA, n.id]);
  }
};
