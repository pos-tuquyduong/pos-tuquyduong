/**
 * KHO-THE-1 — đường GHI của thẻ nguyên liệu (theNguyenLieu.js chỉ đọc). Hàm chạy trong giao dịch, trả dữ liệu hoặc { loi: [http, thân] }.
 * - tao (A1): nguyên liệu + (nếu có số "đang có sẵn") MỘT phiếu nhận qua CÙNG nhapHang.taoPhieuNhan + viec.sauTaoPhieu (cùng log, cùng phiếu in) — một
 *   giao dịch: phiếu lỗi thì không có nguyên liệu. Bấm Lưu hai lần (cùng ma_gui) → trả nguyên liệu + phiếu đã có. Thân cũ (don_vi_luu…): GIỮ đơn vị
 *   lưu gửi lên (donViTuChip chỉ để kiểm hợp lệ), cột hiện mặc định = lưu, kg / lít → hiện g / ml theo tinh.hienChuan (KHO-DON-VI-2 A3), các cột khác giữ.
 * KHO-SUA-LOAT-1 — MỘT đường sửa cho nguyên liệu (thẻ, bảng sửa loạt) và nhà cung cấp (màn riêng):
 * - sua: thay_doi = [{ id, <trường>: { cu, moi } }] + lý do (1–LY_DO_TOI_DA ký tự). Kiểm quyền kho_sua_nguyen_lieu (quyenKho.js) → từng dòng: trường lạ 400 ·
 *   "cu" khác giá trị ĐANG CÓ → 409 DA_CO_NGUOI_SUA (chống hai người ghi đè) · kiểm "moi" → ghi CHỈ cột đổi. Lỗi ở dòng nào cũng trả { loi } kèm id →
 *   trongGiaoDich rollback cả lượt. Mỗi trường đổi một dòng kho_nhat_ky_sua (cùng ma_luot) + MỘT dòng Diễn biến / lượt (chú ý khi không phải chủ quán);
 *   đổi nhóm nối "% hao hụt cho phép cũ → mới" vào CÙNG dòng (KHO-THE-1 A6). Không đổi gì thật → không nhật ký.
 * - xoa: nguyên liệu / nhà cung cấp CHƯA dùng (đang dùng → 409, dùng "Ngừng dùng") — cùng quyền + lý do + nhật ký.
 * - nhatKy: các lượt sửa của một đối tượng, mới nhất trên, SO_LUOT_NHAT_KY lượt / trang; anGia → bỏ dòng giá (nhân viên không thấy giá — KHO-2b).
 * Giá nhập + hạn theo lô khi NHẬP hàng ghi ở loNguyenLieu.capNhatGiaHan (việc nhập hàng, không lý do — KHO-THE-1 1A).
 */
const crypto = require('crypto');
const tinh = require('./tinh');
const duLieu = require('./duLieu');
const nhapHang = require('./nhapHang');
const viec = require('./viec');
const haoHut = require('./haoHut');
const quyenKho = require('./quyenKho');
const quyCach = require('./quyCach');
const anhNguyenLieu = require('./anhNguyenLieu');

const loi = (http, code, error) => ({ loi: [http, { error, code }] });
const LY_DO_TOI_DA = 200;
const SO_LUOT_NHAT_KY = 20;
const SAI = Symbol('sai');

/** Phiếu nhận đã tạo bằng ma_gui (bấm hai lần) → { id nguyên liệu, phieu_id } hoặc null. */
async function daTao(tx, maGui) {
  if (!maGui) return null;
  const r = await tx.queryOne("SELECT p.id, d.nguyen_lieu_id FROM kho_phieu p JOIN kho_phieu_dong d ON d.phieu_id = p.id AND d.loai = 'nhap' WHERE p.ma_gui = ?",
    [String(maGui).slice(0, 80)]);
  return r ? { id: Number(r.nguyen_lieu_id), phieu_id: Number(r.id) } : null;
}

const coSo = (x) => x != null && String(x).trim() !== '';

/** A1. b = thân yêu cầu; ai = { nguoi, luc }. */
async function tao(tx, b, { nguoi, luc }) {
  // KHO-DON-VI-2 A3: không còn mặc định kg + hiện trống. Thẻ mới (chip don_vi) qua donViTuChip. Thân cũ (don_vi_luu) GIỮ đơn vị lưu gửi lên — giá / ngưỡng
  // gửi kèm tính theo nó (soát vòng 1: 'g' mà đổi sang lưu kg thì 500 g ngưỡng thành 500 kg) — chỉ cột HIỆN theo cùng vị từ bước 065 (kg → g, lít → ml).
  const dv = tinh.donViTuChip(b.don_vi !== undefined ? b.don_vi : b.don_vi_luu);
  if (!dv) return loi(400, 'DON_VI_SAI', `Chọn đơn vị (g · ml · cái…), tối đa ${tinh.TEN_DON_VI_TOI_DA} ký tự`);
  const than = b.don_vi !== undefined ? { ten: b.ten, nhom_id: b.nhom_id, nha_cung_cap_id: b.nha_cung_cap_id, ...dv } : { ...b, don_vi_hien: b.don_vi_hien || b.don_vi_luu, ...(tinh.hienChuan(b) || {}) };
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

const tenNhom = async (tx, id) => (id == null ? 'Chưa xếp nhóm' : (await tx.queryOne('SELECT ten FROM kho_nhom_nguyen_lieu WHERE id = ?', [id]))?.ten ?? 'Chưa xếp nhóm');
const tenNcc = async (tx, id) => (id == null ? 'Chưa chọn' : (await tx.queryOne('SELECT ten FROM kho_nha_cung_cap WHERE id = ?', [id]))?.ten ?? `#${id}`);
const phanTram = async (tx, id) => (await haoHut.bangPhanTram(tx)).get(id)?.phan_tram;

// ── Chuẩn hoá giá trị: "moi" qua chuan; "cu" so với giá trị đang có qua CÙNG chuan ở CẢ HAI phía (canBang — dữ liệu cũ có khoảng trắng thừa không kẹt 409) ──
const soKhongAm = (x) => (x === null || x === '' ? null : Number.isFinite(Number(x)) && typeof x !== 'boolean' && Number(x) >= 0 ? Number(x) : SAI);
const idHoacNull = (x) => (x === null || x === '' ? null : Number.isInteger(Number(x)) && Number(x) > 0 ? Number(x) : SAI);
const chuHoacNull = (x) => (x == null ? null : typeof x === 'string' || typeof x === 'number' ? String(x).trim() || null : SAI);
const coKhong = (x) => ([1, '1', true].includes(x) ? 1 : [0, '0', false].includes(x) ? 0 : SAI);
const tenGon = (x) => (typeof x === 'string' && tinh.gonTen(x) ? tinh.gonTen(x) : SAI);
const soChu = (x) => Number(x).toLocaleString('vi-VN');
const TRONG = '(trống)';

/** Trường sửa được của mỗi đối tượng: nhan · chuan (thân → giá trị | SAI) · doc (dòng CSDL → giá trị) · cot (giá trị → cột ghi) · hien (chữ nhật ký)
 *  · kiem (giá trị mới hợp lệ với dữ liệu? → { loi } | null). */
const TRUONG_NGUYEN_LIEU = {
  ten: { nhan: 'Tên', chuan: tenGon, doc: (r) => r.ten, cot: (v) => ({ ten: v, ten_chuan: tinh.chuanHoaTen(v) }), hien: async (tx, v) => v,
    kiem: async (tx, v, r) => ((await tx.queryOne('SELECT id FROM kho_nguyen_lieu WHERE ten_chuan = ? AND id <> ?', [tinh.chuanHoaTen(v), r.id]))
      ? loi(409, 'TEN_TRUNG', `Đã có nguyên liệu "${v}" — chọn tên khác`) : null) },
  nhom_id: { nhan: 'Nhóm', chuan: idHoacNull, doc: (r) => (r.nhom_id == null ? null : Number(r.nhom_id)), cot: (v) => ({ nhom_id: v }), hien: tenNhom,
    kiem: async (tx, v) => (v != null && !(await tx.queryOne('SELECT id FROM kho_nhom_nguyen_lieu WHERE id = ?', [v])) ? loi(400, 'NHOM_KHONG_CO', 'Nhóm không có') : null) },
  nha_cung_cap_id: { nhan: 'Nhà cung cấp', chuan: idHoacNull, doc: (r) => (r.nha_cung_cap_id == null ? null : Number(r.nha_cung_cap_id)),
    cot: (v) => ({ nha_cung_cap_id: v }), hien: tenNcc,
    kiem: async (tx, v) => (v != null && !(await tx.queryOne('SELECT id FROM kho_nha_cung_cap WHERE id = ? AND dang_dung = 1', [v]))
      ? loi(400, 'NCC_KHONG_CO', 'Nhà cung cấp không có hoặc đã ngừng dùng') : null) },
  gia_nhap: { nhan: 'Giá hiện hành', chuan: soKhongAm, doc: (r) => (r.gia_nhap == null ? null : Number(r.gia_nhap)), cot: (v) => ({ gia_nhap: v }),
    hien: async (tx, v, r) => (v == null ? TRONG : `${soChu(v)} đ/${r.don_vi_luu}`) },
  han_ngay: { nhan: 'Hạn dùng', chuan: (x) => (x === null || x === '' ? null : tinh.soNgayNguyen(x) ?? SAI),   // cùng vị từ lô dùng (duLieu.hanLo) — 1…3650 ngày
    doc: (r) => (r.han_ngay == null ? null : Number(r.han_ngay)), cot: (v) => ({ han_ngay: v }),
    hien: async (tx, v) => (v == null ? TRONG : `${soChu(v)} ngày`) },
  ton_toi_thieu: { nhan: 'Báo sắp hết dưới', chuan: soKhongAm, doc: (r) => (r.ton_toi_thieu == null ? null : Number(r.ton_toi_thieu)),
    // nhật ký theo đơn vị HIỆN — cùng đơn vị ô nhập + hộp xem lại của bảng sửa loạt (vòng soát 2)
    cot: (v) => ({ ton_toi_thieu: v }), hien: async (tx, v, r) => (v == null ? TRONG
      : `${soChu(Number((v / (Number(r.he_so_doi) || 1)).toPrecision(12)))} ${r.don_vi_hien || r.don_vi_luu}`) },
  dang_dung: { nhan: 'Đang dùng', chuan: coKhong, doc: (r) => Number(r.dang_dung) ? 1 : 0, cot: (v) => ({ dang_dung: v }),
    hien: async (tx, v) => (v ? 'Đang dùng' : 'Ngừng dùng') },
  // Thẻ (chủ quán chốt 02.12 điểm 2): chip đơn vị khi CHƯA có lô / phiếu / công thức — bảng sửa loạt không có cột này
  don_vi: { nhan: 'Đơn vị', chuan: (x) => (typeof x === 'string' && x.trim() ? x.trim() : SAI), doc: (r) => r.don_vi_hien || r.don_vi_luu, cot: (v) => tinh.donViTuChip(v),
    hien: async (tx, v) => v,
    kiem: async (tx, v, r) => (!tinh.donViTuChip(v) ? loi(400, 'DON_VI_SAI', 'Đơn vị không hợp lệ') : await daDung(tx, r.id)
      ? loi(409, 'DON_VI_DA_DUNG', 'Nguyên liệu đã có lô / phiếu / công thức theo đơn vị cũ — không đổi đơn vị được (tạo nguyên liệu mới nếu cần)') : null) },
};
const TRUONG_NHA_CUNG_CAP = {
  ten: { nhan: 'Tên', chuan: tenGon, doc: (r) => r.ten, cot: (v) => ({ ten: v }), hien: async (tx, v) => v,
    kiem: async (tx, v, r) => ((await trungKhac(tx, 'kho_nha_cung_cap', v, Number(r.id))) ? loi(409, 'TEN_TRUNG', `Đã có nhà cung cấp "${v}" — chọn tên khác`) : null) },
  sdt: { nhan: 'SĐT', chuan: chuHoacNull, doc: (r) => r.sdt || null, cot: (v) => ({ sdt: v }), hien: async (tx, v) => v ?? TRONG },
  ghi_chu: { nhan: 'Ghi chú', chuan: chuHoacNull, doc: (r) => r.ghi_chu || null, cot: (v) => ({ ghi_chu: v }), hien: async (tx, v) => v ?? TRONG },
  dang_dung: TRUONG_NGUYEN_LIEU.dang_dung,
};
const DOI_TUONG = {
  nguyen_lieu: { bang: 'kho_nguyen_lieu', ten: 'nguyên liệu', truong: TRUONG_NGUYEN_LIEU, loaiDB: 'sua_nguyen_lieu', suaLuc: true },
  nha_cung_cap: { bang: 'kho_nha_cung_cap', ten: 'nhà cung cấp', truong: TRUONG_NHA_CUNG_CAP, loaiDB: 'sua_nha_cung_cap', suaLuc: false },
};
const giong = (a, b) => (a == null || b == null ? a == null && b == null : String(a) === String(b));
/** Giá trị để SO "cu" với giá trị đang có: qua chuan nếu hợp lệ, không thì giữ nguyên (dữ liệu cũ lạ vẫn so được đúng chữ). */
const canBang = (t, v) => { const c = t.chuan(v); return c === SAI ? v : c; };

/** Lý do của lượt sửa (cả chỉnh "Đang có" trong bảng — duong.js): chữ 1–LY_DO_TOI_DA ký tự. Trả { lyDo } hoặc { loi }. */
function kiemLyDo(lyDoVao) {
  const lyDo = typeof lyDoVao === 'string' ? lyDoVao.trim() : '';
  if (!lyDo) return loi(400, 'THIEU_LY_DO', 'Cần ghi lý do');
  if ([...lyDo].length > LY_DO_TOI_DA) return loi(400, 'LY_DO_DAI', `Lý do tối đa ${LY_DO_TOI_DA} ký tự`);
  return { lyDo };
}
/** Quyền + lý do — chung cho sửa và xoá. Trả { lyDo } hoặc { loi }. */
async function cong(tx, vaiTro, lyDoVao) {
  if (!(await quyenKho.co(tx, vaiTro, quyenKho.SUA_NGUYEN_LIEU))) {
    return loi(403, 'KHONG_CO_QUYEN', 'Chủ quán chưa cho bạn sửa nguyên liệu & nhà cung cấp (Quản lý › Ai được làm gì)');
  }
  return kiemLyDo(lyDoVao);
}
const maLuotMoi = (luc) => `${luc}#${crypto.randomBytes(4).toString('hex')}`;
const ghiNhatKy = (tx, d, { doiTuong, lyDo, nguoi, luc, maLuot }) => tx.run(`INSERT INTO kho_nhat_ky_sua (doi_tuong, doi_tuong_id, ten, truong, cu, moi, ly_do, nguoi, luc,
  ma_luot) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [doiTuong, d.id, d.ten, d.truong, d.cu, d.moi, lyDo, nguoi, luc, maLuot]);

/** Một dòng của lượt sửa: kiểm, ghi CHỈ cột đổi. Trả { dong: [nhật ký], nhom? } hoặc { loi } (đã kèm id). */
async function suaDong(tx, D, dong, luc) {
  const id = Number(dong?.id);
  const r = Number.isInteger(id) && id > 0 ? await tx.queryOne(`SELECT * FROM ${D.bang} WHERE id = ?`, [id]) : null;
  if (!r) return loi(404, 'KHONG_THAY', `Không thấy ${D.ten}`);
  const khoa = Object.keys(dong).filter((x) => x !== 'id');
  if (!khoa.length) return loi(400, 'THAY_DOI_SAI', 'Không có ô nào để sửa');
  const doi = [];
  for (const k of khoa) {
    const t = Object.hasOwn(D.truong, k) ? D.truong[k] : null;
    if (!t) return loi(400, 'TRUONG_KHONG_SUA', `${r.ten}: không sửa "${k}" ở đây`);
    const o = dong[k];
    if (!o || typeof o !== 'object' || !('cu' in o) || !('moi' in o)) return loi(400, 'THAY_DOI_SAI', `${r.ten} · ${t.nhan}: thiếu giá trị cũ / mới`);
    const dangCo = t.doc(r);
    if (!giong(canBang(t, o.cu), canBang(t, dangCo))) return loi(409, 'DA_CO_NGUOI_SUA', `${r.ten} · ${t.nhan} vừa được người khác sửa — tải lại để thấy số mới`);
    const moi = t.chuan(o.moi);
    if (moi === SAI) return loi(400, 'GIA_TRI_SAI', `${r.ten} · ${t.nhan}: giá trị không hợp lệ`);
    if (giong(moi, dangCo)) continue;
    const l = t.kiem ? await t.kiem(tx, moi, r) : null;
    if (l) return l;
    doi.push({ k, t, dangCo, moi });
  }
  if (!doi.length) return { dong: [] };
  const nhom = doi.find((d) => d.k === 'nhom_id');
  const pCu = nhom ? await phanTram(tx, id) : null;
  const cot = Object.assign({}, ...doi.map((d) => d.t.cot(d.moi)));
  const ten = Object.keys(cot);
  const sl = D.suaLuc ? ', sua_luc = ?' : '';
  await tx.run(`UPDATE ${D.bang} SET ${ten.map((c) => c + ' = ?').join(', ')}${sl} WHERE id = ?`, [...ten.map((c) => cot[c]), ...(sl ? [luc] : []), id]);
  const nk = [];
  for (const d of doi) nk.push({ id, ten: r.ten, truong: d.k, cu: await d.t.hien(tx, d.dangCo, r), moi: await d.t.hien(tx, d.moi, r) });
  return { dong: nk, nhom: nhom && `Đổi nhóm ${cot.ten ?? r.ten}: ${await tenNhom(tx, nhom.dangCo)} → ${await tenNhom(tx, nhom.moi)} (hao hụt cho phép ${pCu}% → ${
    await phanTram(tx, id)}%)` };
}

/** Lượt sửa. ai = { doiTuong, thayDoi, lyDo, nguoi, vaiTro, luc }. */
async function sua(tx, { doiTuong, thayDoi, lyDo: lyDoVao, nguoi, vaiTro, luc }) {
  const D = DOI_TUONG[doiTuong];
  const c = await cong(tx, vaiTro, lyDoVao);
  if (c.loi) return c;
  if (!Array.isArray(thayDoi) || !thayDoi.length) return loi(400, 'THAY_DOI_SAI', 'Không có dòng nào để sửa');
  const nk = [];
  const nhom = [];
  for (const dong of thayDoi) {
    const r = dong && typeof dong === 'object' ? await suaDong(tx, D, dong, luc) : loi(400, 'THAY_DOI_SAI', 'Dòng sửa sai');
    if (r.loi) return { loi: [r.loi[0], { ...r.loi[1], id: Number(dong?.id) || null }] };
    nk.push(...r.dong);
    if (r.nhom) nhom.push(r.nhom);
  }
  if (!nk.length) return { so_dong: 0 };
  const maLuot = maLuotMoi(luc);
  for (const d of nk) await ghiNhatKy(tx, d, { doiTuong, lyDo: c.lyDo, nguoi, luc, maLuot });
  const soDong = new Set(nk.map((d) => d.id)).size;
  await viec.ghiDienBien(tx, { luc, loai: D.loaiDB, nguoi, chuY: vaiTro !== 'owner', chiTiet: [`${nguoi} sửa ${soDong} ${D.ten} — ${c.lyDo}`, ...nhom].join(' · ') });
  return { so_dong: soDong, ma_luot: maLuot };
}

/** Nhà cung cấp CHƯA dùng: không nguyên liệu hay mua, không phiếu nào (nhận / đặt / đã huỷ) — MỘT vị từ cho câu xoá và cờ xoa_duoc của màn (vòng soát 2). */
const NCC_CHUA_DUNG = (cot) => `NOT EXISTS (SELECT 1 FROM kho_nguyen_lieu WHERE nha_cung_cap_id = ${cot})
  AND NOT EXISTS (SELECT 1 FROM kho_phieu WHERE nha_cung_cap_id = ${cot})`;
/** Xoá cứng đối tượng CHƯA dùng (một câu — changes = 0 là đang dùng). */
const XOA = {
  nguyen_lieu: async (tx, id) => {
    if (!(await duLieu.xoaNguyenLieu(tx, id)).changes) return false;
    await quyCach.donMoCoi(tx, id);   // KHO-DON-VI-1
    await anhNguyenLieu.donMoCoi(tx, id);   // KHO-THE-1
    return true;
  },
  nha_cung_cap: async (tx, id) => !!(await tx.run(`DELETE FROM kho_nha_cung_cap WHERE id = ? AND ${NCC_CHUA_DUNG('kho_nha_cung_cap.id')}`, [id])).changes,
};
const LOI_DANG_DUNG = {
  nguyen_lieu: loi(409, 'NGUYEN_LIEU_DANG_DUNG', 'Nguyên liệu đang nằm trong công thức hoặc phiếu kho — dùng "Ngừng dùng" thay vì xoá'),
  nha_cung_cap: loi(409, 'NCC_DANG_DUNG', 'Nhà cung cấp đã có nguyên liệu / phiếu — dùng "Ngừng dùng" thay vì xoá (lịch sử giữ tên)'),
};

async function xoa(tx, { doiTuong, id, lyDo: lyDoVao, nguoi, vaiTro, luc }) {
  const D = DOI_TUONG[doiTuong];
  const c = await cong(tx, vaiTro, lyDoVao);
  if (c.loi) return c;
  const r = await tx.queryOne(`SELECT id, ten FROM ${D.bang} WHERE id = ?`, [id]);
  if (!r) return loi(404, 'KHONG_THAY', `Không thấy ${D.ten}`);
  if (!(await XOA[doiTuong](tx, id))) return LOI_DANG_DUNG[doiTuong];
  await ghiNhatKy(tx, { id, ten: r.ten, truong: 'xoa', cu: r.ten, moi: 'Đã xoá' }, { doiTuong, lyDo: c.lyDo, nguoi, luc, maLuot: maLuotMoi(luc) });
  await viec.ghiDienBien(tx, { luc, loai: D.loaiDB, nguoi, chuY: vaiTro !== 'owner', chiTiet: `${nguoi} xoá ${D.ten} ${r.ten} — ${c.lyDo}` });
  return {};
}

/** Lượt sửa của một đối tượng, mới nhất trên. truoc = ma_luot cuối của trang trước ("Xem thêm"). Trả { luot, truoc: ma_luot | null }. */
async function nhatKy(csdl, doiTuong, id, { anGia, truoc }) {
  const D = DOI_TUONG[doiTuong];
  const ds = (await csdl.query('SELECT * FROM kho_nhat_ky_sua WHERE doi_tuong = ? AND doi_tuong_id = ? ORDER BY id DESC', [doiTuong, id]))
    .filter((d) => !(anGia && d.truong === 'gia_nhap'));
  const luot = [];
  for (const d of ds) {
    if (luot[luot.length - 1]?.ma_luot !== d.ma_luot) luot.push({ ma_luot: d.ma_luot, nguoi: d.nguoi, luc: d.luc, ly_do: d.ly_do, dong: [] });
    luot[luot.length - 1].dong.push({ truong: d.truong, nhan: d.truong === 'xoa' ? 'Xoá' : D.truong[d.truong]?.nhan ?? d.truong, cu: d.cu, moi: d.moi });
  }
  const tu = truoc ? luot.findIndex((l) => l.ma_luot === truoc) + 1 : 0;
  const trang = luot.slice(tu, tu + SO_LUOT_NHAT_KY);
  return { luot: trang, truoc: tu + SO_LUOT_NHAT_KY < luot.length ? trang[trang.length - 1].ma_luot : null };
}

/** E1: màn Nhà cung cấp — mỗi nhà cung cấp kèm số nguyên liệu hay mua + số lô đã nhập (lô biết nhà cung cấp qua phiếu nhận) + xoa_duoc (CÙNG vị từ câu xoá). */
const dsNhaCungCap = async (csdl) => (await csdl.query(`SELECT c.*, (SELECT COUNT(*) FROM kho_nguyen_lieu l WHERE l.nha_cung_cap_id = c.id) AS so_nguyen_lieu,
  (SELECT COUNT(*) FROM kho_lo o JOIN kho_phieu p ON p.id = o.phieu_id WHERE p.nha_cung_cap_id = c.id AND p.trang_thai <> 'huy') AS so_lo,
  (${NCC_CHUA_DUNG('c.id')}) AS xoa_duoc FROM kho_nha_cung_cap c ORDER BY c.dang_dung DESC, c.ten`)).map((c) => ({ ...c, xoa_duoc: !!Number(c.xoa_duoc) }));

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

module.exports = { ghiNhatKy, maLuotMoi, tao, sua, xoa, nhatKy, dsNhaCungCap, timTrung, trungKhac, daDung, kiemLyDo, LY_DO_TOI_DA, DOI_TUONG };
