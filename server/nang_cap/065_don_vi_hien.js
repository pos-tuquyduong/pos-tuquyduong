/**
 * Bước 065 (KHO-DON-VI-2 A2): nguyên liệu khối lượng HIỆN g, thể tích HIỆN ml. Dòng lưu kg / lít mà cột hiện trống hoặc = đơn vị lưu → hiện g / ml,
 * he_so_doi 0,001 (vị từ tinh.hienChuan — khôi phục sao lưu cũ dùng cùng hàm). CHỈ đổi hai cột hiện: don_vi_luu, số tồn, lô, công thức, phiếu giữ nguyên
 * (mọi số lưu theo đơn vị lưu). Đổi dữ liệu → chép _sao_luu_065_kho_nguyen_lieu trước (khuôn chay.js). Chạy lại: không còn dòng khớp → không đổi gì.
 * Báo cáo: in số nguyên liệu đã đổi; liệt kê nguyên liệu khối lượng / thể tích LƯU theo g / ml (dữ liệu cũ — chỉ báo chủ quán, không đổi số tồn).
 */
const { hienChuan, chuanDonVi } = require('../kho/tinh');

module.exports.chay = async (tx) => {
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'kho_nguyen_lieu'"))) return;
  const ds = await tx.query('SELECT id, ten, don_vi_luu, don_vi_hien, he_so_doi FROM kho_nguyen_lieu ORDER BY id');
  const doi = ds.map((r) => ({ r, moi: hienChuan(r) })).filter((x) => x.moi);
  if (doi.length) await tx.run('CREATE TABLE IF NOT EXISTS _sao_luu_065_kho_nguyen_lieu AS SELECT * FROM kho_nguyen_lieu');
  for (const { r, moi } of doi) await tx.run('UPDATE kho_nguyen_lieu SET don_vi_hien = ?, he_so_doi = ? WHERE id = ?', [moi.don_vi_hien, moi.he_so_doi, r.id]);
  console.log(`✓ NÂNG CẤP 065: đổi đơn vị hiện ${doi.length} nguyên liệu (kg → g, lít → ml) — số tồn không đổi`);
  const luuNho = ds.filter((r) => ['g', 'ml'].includes(chuanDonVi(r.don_vi_luu))).map((r) => `${r.ten} (lưu ${r.don_vi_luu})`);
  if (luuNho.length) console.warn(`⚠ NÂNG CẤP 065: nguyên liệu lưu theo g / ml (không đổi — báo chủ quán): ${luuNho.join(', ')}`);
};
