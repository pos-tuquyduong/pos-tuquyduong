/**
 * HUONG-DAN-PHA-1 — "Cách pha" của món: MỘT chỗ cho luật kiểm, ghi (kèm nhật ký) và đọc.
 * Lưu ở kho_san_pham.cach_pha (bước 064) dạng mảng JSON; mỗi bước là một chuỗi chữ thuần (không đổi hoa / thường). Ai có quyền sửa món
 * (manage_settings — cổng của route /kho/mon) thì sửa được; KHÔNG nằm trong PHAN_CONG_THUC (không thêm quyền). Mọi nhân viên đọc được (GET /kho/cach-pha).
 * KHÔNG đưa ra App khách / hoá đơn / tem. Lưu cách pha không đụng công thức, lượng, tồn kho.
 */
const { doiDonVi } = require('./tinh');

const BUOC_TOI_DA = 20;
const DAI_TOI_DA = 200;   // ký tự (không phải byte) mỗi bước
const GIOI_HAN = { buoc_toi_da: BUOC_TOI_DA, dai_toi_da: DAI_TOI_DA };
const LY_DO_NHAT_KY = 'Sửa cách pha';
const loi = (code, error) => ({ loi: [400, { error, code }] });

/** Thân gửi lên → { buoc: [chuỗi đã gọn] } hoặc { loi }. Bỏ dòng trống; [] = xoá hết bước. */
function kiem(v) {
  if (!Array.isArray(v) || v.some((s) => typeof s !== 'string')) return loi('CACH_PHA_KHONG_HOP_LE', 'Cách pha là danh sách các bước (mỗi bước một dòng chữ)');
  const buoc = v.map((s) => s.trim()).filter(Boolean);
  if (buoc.length > BUOC_TOI_DA) return loi('CACH_PHA_QUA_NHIEU', `Cách pha tối đa ${BUOC_TOI_DA} bước`);
  if (buoc.some((s) => [...s].length > DAI_TOI_DA)) return loi('CACH_PHA_QUA_DAI', `Mỗi bước tối đa ${DAI_TOI_DA} ký tự`);
  return { buoc };
}

/** Giá trị đang lưu (chuỗi JSON / NULL / hỏng) → mảng bước; dữ liệu lạ → []. */
function docBuoc(luu) {
  try {
    const ds = JSON.parse(luu);
    return Array.isArray(ds) ? ds.filter((s) => typeof s === 'string' && s.trim()) : [];
  } catch { return []; }
}

/** Ghi cách pha của món `spId` trong giao dịch; chỉ khi ĐỔI mới ghi + một dòng nhật ký (kho_nhat_ky_sua, đối tượng 'mon'). Món chưa có dòng
 *  kho_san_pham → tạo dòng 'chua_dinh_luong' (kiểu COALESCE vẫn coi như "không dòng"; chỉ chữ lý do ở /kho/mon-chua-san đổi từ "chưa có kiểu kho" sang "chưa định lượng"). */
async function ghi(tx, spId, buoc, { nguoi, luc }) {
  const cu = docBuoc((await tx.queryOne('SELECT cach_pha FROM kho_san_pham WHERE pos_product_id = ?', [spId]))?.cach_pha);
  if (JSON.stringify(cu) === JSON.stringify(buoc)) return;
  await tx.run("INSERT INTO kho_san_pham (pos_product_id, kieu, sua_luc) VALUES (?, 'chua_dinh_luong', ?) ON CONFLICT(pos_product_id) DO NOTHING", [spId, luc]);
  await tx.run('UPDATE kho_san_pham SET cach_pha = ? WHERE pos_product_id = ?', [buoc.length ? JSON.stringify(buoc) : null, spId]);
  const { ghiNhatKy, maLuotMoi } = require('./ghiNguyenLieu');   // nạp muộn: ghiNguyenLieu nạp duLieu, duLieu nạp file này
  const ten = (await tx.queryOne('SELECT name FROM pos_products WHERE id = ?', [spId]))?.name ?? null;
  await ghiNhatKy(tx, { id: spId, ten, truong: 'cach_pha', cu: cu.join('\n'), moi: buoc.join('\n') },
    { doiTuong: 'mon', lyDo: LY_DO_NHAT_KY, nguoi, luc, maLuot: maLuotMoi(luc) });
}

/** Mọi món ĐANG BÁN có cách pha, kèm các dòng công thức (đọc thẳng từ công thức, không chép): [{ id, ten, buoc, dong: [{ ten, luong, don_vi }] }]. */
async function docTatCa(csdl) {
  const mon = (await csdl.query(`SELECT p.id, p.name, s.cach_pha FROM kho_san_pham s JOIN pos_products p ON p.id = s.pos_product_id
    WHERE s.cach_pha IS NOT NULL AND p.is_active = 1 ORDER BY p.sort_order, p.name`)).map((m) => ({ ...m, buoc: docBuoc(m.cach_pha) })).filter((m) => m.buoc.length);
  if (!mon.length) return { mon: [] };
  const dong = await csdl.query(`SELECT c.san_pham_id, c.nguyen_lieu_id, c.luong, l.ten AS nl_ten, l.don_vi_luu, l.don_vi_hien, l.he_so_doi, p.name AS sp_ten, p.unit AS sp_dv
    FROM kho_cong_thuc c LEFT JOIN kho_nguyen_lieu l ON l.id = c.nguyen_lieu_id LEFT JOIN pos_products p ON p.id = c.thanh_phan_id
    WHERE c.san_pham_id IN (SELECT pos_product_id FROM kho_san_pham WHERE cach_pha IS NOT NULL) ORDER BY c.id`);
  const so = (x) => Number(x.toFixed(6));
  return { mon: mon.map((m) => ({ id: Number(m.id), ten: m.name, buoc: m.buoc, dong: dong.filter((d) => Number(d.san_pham_id) === Number(m.id)).map((d) => (d.nguyen_lieu_id != null
    ? { ten: d.nl_ten, luong: so(doiDonVi(d.luong, d.he_so_doi || 1)), don_vi: d.don_vi_hien || d.don_vi_luu }
    : { ten: d.sp_ten, luong: so(d.luong), don_vi: d.sp_dv || 'phần' })) })) };
}

module.exports = { BUOC_TOI_DA, DAI_TOI_DA, GIOI_HAN, kiem, docBuoc, ghi, docTatCa };
