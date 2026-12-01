/**
 * KHO-THE-1 — đường GHI của thẻ nguyên liệu (theNguyenLieu.js chỉ đọc). Hàm chạy trong giao dịch, trả dữ liệu hoặc { loi: [http, thân] }.
 * - tao (A1): nguyên liệu + (nếu có số "đang có sẵn") MỘT phiếu nhận qua CÙNG nhapHang.taoPhieuNhan + viec.sauTaoPhieu (cùng log, cùng phiếu in) — một
 *   giao dịch: phiếu lỗi thì không có nguyên liệu. Bấm Lưu hai lần (cùng ma_gui) → trả nguyên liệu + phiếu đã có. Thân cũ (don_vi_luu…) ghi như hôm nay.
 * - sua (A3): CHỈ ghi trường có trong thân (thân cũ đủ trường vẫn chạy). Đổi đơn vị khi đã có lô / dòng phiếu / công thức → 409 (số cũ sẽ sai nghĩa).
 *   A6: đổi nhóm → một dòng Diễn biến kèm % hao hụt cho phép cũ → mới (chú ý khi người đổi không phải chủ quán).
 */
const tinh = require('./tinh');
const duLieu = require('./duLieu');
const nhapHang = require('./nhapHang');
const viec = require('./viec');
const haoHut = require('./haoHut');

const loi = (http, code, error) => ({ loi: [http, { error, code }] });
const soHoacNull = (x) => (x === '' || x == null || !Number.isFinite(Number(x)) ? null : Number(x));
const COT_DON_VI = ['don_vi_luu', 'don_vi_hien', 'he_so_doi'];
const coSo = (x) => x != null && String(x).trim() !== '';

/** Phiếu nhận đã tạo bằng ma_gui (bấm hai lần) → { id nguyên liệu, phieu_id } hoặc null. */
async function daTao(tx, maGui) {
  if (!maGui) return null;
  const r = await tx.queryOne("SELECT p.id, d.nguyen_lieu_id FROM kho_phieu p JOIN kho_phieu_dong d ON d.phieu_id = p.id AND d.loai = 'nhap' WHERE p.ma_gui = ?",
    [String(maGui).slice(0, 80)]);
  return r ? { id: Number(r.nguyen_lieu_id), phieu_id: Number(r.id) } : null;
}

/** A1. b = thân yêu cầu; ai = { nguoi, luc }. */
async function tao(tx, b, { nguoi, luc }) {
  let than = b;
  if (b.don_vi !== undefined) {   // thẻ mới: chip đơn vị → 3 cột (máy tự đặt)
    const dv = tinh.donViTuChip(b.don_vi);
    if (!dv) return loi(400, 'DON_VI_SAI', `Chọn đơn vị (g · ml · cái…), tối đa ${tinh.TEN_DON_VI_TOI_DA} ký tự`);
    than = { ten: b.ten, nhom_id: b.nhom_id, nha_cung_cap_id: b.nha_cung_cap_id, ...dv };
  }
  const cot = duLieu.cotNguyenLieu(than);
  if (!cot) return loi(400, 'THIEU_TEN', 'Chưa nhập tên nguyên liệu');
  const nhap = b.nhap && coSo(b.nhap.so) ? b.nhap : null;
  const cu = nhap && await daTao(tx, nhap.ma_gui);
  if (cu) return cu;
  const id = Number((await duLieu.themNguyenLieu(tx, cot, luc)).lastInsertRowid);
  if (!nhap) return { id };
  const r = await nhapHang.taoPhieuNhan(tx, { dong: [{ nguyen_lieu_id: id, so: nhap.so, don_vi: nhap.don_vi, gia: nhap.gia, don_vi_gia: nhap.don_vi_gia,
    han_ngay: nhap.han_ngay, han_dung: nhap.han_dung }], nccId: Number(nhap.nha_cung_cap_id ?? b.nha_cung_cap_id) || null, ghiChu: null, nguoi,
  maGui: nhap.ma_gui ? String(nhap.ma_gui).slice(0, 80) : null, luc });
  if (r.loi) return r;
  await viec.sauTaoPhieu(tx, r.id, nguoi, luc);
  return { id, phieu_id: r.id };
}

/** Nguyên liệu đã có dữ liệu theo đơn vị đang lưu (lô, dòng phiếu, công thức) — đổi đơn vị sẽ làm sai mọi số đó. */
const daDung = async (tx, id) => !!(await tx.queryOne(`SELECT 1 AS c WHERE EXISTS (SELECT 1 FROM kho_lo WHERE nguyen_lieu_id = ?)
  OR EXISTS (SELECT 1 FROM kho_phieu_dong WHERE nguyen_lieu_id = ?) OR EXISTS (SELECT 1 FROM kho_cong_thuc WHERE nguyen_lieu_id = ?)`, [id, id, id]));

/** Thân → { cột: giá trị } CHỈ cho trường có gửi; sai → { loi }. Cột đơn vị chuẩn hoá như cotNguyenLieu (thân cũ gửi lại đúng số cũ = không đổi). */
function cotSua(b) {
  const c = {};
  if ('ten' in b) {
    const ten = tinh.gonTen(b.ten);
    if (!ten) return loi(400, 'THIEU_TEN', 'Chưa nhập tên nguyên liệu');
    Object.assign(c, { ten, ten_chuan: tinh.chuanHoaTen(ten) });
  }
  for (const k of ['nhom_id', 'nha_cung_cap_id', 'gia_nhap', 'ton_toi_thieu', 'han_ngay']) if (k in b) c[k] = soHoacNull(b[k]);
  if ('ghi_chu' in b) c.ghi_chu = b.ghi_chu || null;
  if ('dang_dung' in b) c.dang_dung = b.dang_dung === 0 || b.dang_dung === '0' || b.dang_dung === false ? 0 : 1;
  if (b.don_vi !== undefined) {
    const dv = tinh.donViTuChip(b.don_vi);
    if (!dv) return loi(400, 'DON_VI_SAI', 'Đơn vị không hợp lệ');
    Object.assign(c, dv);
  } else if (COT_DON_VI.some((k) => k in b)) {
    const heSo = soHoacNull(b.he_so_doi);
    Object.assign(c, { don_vi_luu: String(b.don_vi_luu || 'kg').trim(), don_vi_hien: b.don_vi_hien ? String(b.don_vi_hien).trim() : null, he_so_doi: heSo > 0 ? heSo : 1 });
  }
  return { c };
}

const tenNhom = async (tx, id) => (id == null ? 'Chưa xếp nhóm' : (await tx.queryOne('SELECT ten FROM kho_nhom_nguyen_lieu WHERE id = ?', [id]))?.ten ?? 'Chưa xếp nhóm');
const phanTram = async (tx, id) => (await haoHut.bangPhanTram(tx)).get(id)?.phan_tram;

/** A3 + A6. ai = { nguoi, vaiTro, luc }. */
async function sua(tx, id, b, { nguoi, vaiTro, luc }) {
  const cu = await tx.queryOne('SELECT * FROM kho_nguyen_lieu WHERE id = ?', [id]);
  if (!cu) return loi(404, 'KHONG_THAY', 'Không thấy nguyên liệu');
  const s = cotSua(b);
  if (s.loi) return s;
  const c = s.c;
  const doiDonVi = COT_DON_VI.some((k) => k in c && String(c[k] ?? '') !== String(cu[k] ?? ''));
  if (doiDonVi && await daDung(tx, id)) {
    return loi(409, 'DON_VI_DA_DUNG', 'Nguyên liệu đã có lô / phiếu / công thức theo đơn vị cũ — không đổi đơn vị được (tạo nguyên liệu mới nếu cần)');
  }
  const doiNhom = 'nhom_id' in c && Number(c.nhom_id ?? 0) !== Number(cu.nhom_id ?? 0);
  const pCu = doiNhom ? await phanTram(tx, id) : null;
  const k = Object.keys(c);
  if (k.length) await tx.run(`UPDATE kho_nguyen_lieu SET ${k.map((x) => x + ' = ?').join(', ')}, sua_luc = ? WHERE id = ?`, [...k.map((x) => c[x]), luc, id]);
  if (doiNhom) {
    await viec.ghiDienBien(tx, { luc, loai: 'doi_nhom', nguoi, chuY: vaiTro !== 'owner', chiTiet: `Đổi nhóm ${c.ten ?? cu.ten}: ${await tenNhom(tx, cu.nhom_id)} → ${
      await tenNhom(tx, c.nhom_id)} (hao hụt cho phép ${pCu}% → ${await phanTram(tx, id)}%)` });
  }
  return {};
}

/** B3 / B4: tên trùng KHÔNG DẤU, không hoa với dòng có sẵn → id dòng đó (không thêm dòng thứ hai). */
async function timTrung(tx, bang, ten) {
  const khoa = tinh.tenKhongDau(ten);
  const r = (await tx.query(`SELECT id, ten FROM ${bang}`)).find((x) => tinh.tenKhongDau(x.ten) === khoa);
  return r ? Number(r.id) : null;
}

/** PUT đổi tên: tên mới trùng KHÔNG DẤU với dòng KHÁC, trừ khi tên mới cùng khoá với tên đang có của chính dòng (dữ liệu cũ đã trùng — K5). */
async function trungKhac(tx, bang, ten, id) {
  const khoa = tinh.tenKhongDau(ten);
  const ds = await tx.query(`SELECT id, ten FROM ${bang}`);
  if (ds.some((x) => Number(x.id) === id && tinh.tenKhongDau(x.ten) === khoa)) return false;
  return ds.some((x) => Number(x.id) !== id && tinh.tenKhongDau(x.ten) === khoa);
}

module.exports = { tao, sua, timTrung, trungKhac, daDung };
