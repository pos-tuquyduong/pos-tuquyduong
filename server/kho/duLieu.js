/**
 * KHO-1 — đọc / ghi CSDL của mục kho (màn Nguyên liệu, Sản phẩm & công thức). Hàm nhận `csdl` = module database hoặc giao dịch
 * (cùng query / queryOne / run) để đường ghi chạy trong trongGiaoDich.
 * KHO-2a — pha chế, phiếu xuất (tạo · duyệt · từ chối · huỷ · sửa · kết quả), tồn. Tồn = Σ dòng phiếu da_duyet; còn lại theo lô = Σ dòng theo lo_id.
 * KHO-2b — duyệt / từ chối / huỷ chung cho mọi loại phiếu; đơn đặt hàng DH KHÔNG vào tồn; đọc phiếu DH / PN / PS. Tạo phiếu: nhapHang.js, phatSinh.js.
 */
const { addDaysToDateString } = require('../utils/helpers');
const { docDs, MA_NHOM_CO_DINH, MA_NHOM_GOC } = require('../utils/topping');   // KHO-MON-1
const cachPha = require('./cachPha');   // HUONG-DAN-PHA-1
const loDaDung = require('./loDaDung');   // KHO-2c
const { docCo } = require('../utils/coLy');   // CO-LY-1
const { gonTen, chuanHoaTen, doiDonVi, laTrungKhoa, SAP_HET_HAN_NGAY, thuCuaNgay, chonDinhMuc, canLam, soNgayNguyen, lapPhieuXuat, chiaTheoLo, soPhieuKe, lechQuaNguong,
  trangThaiKetQua, trangThaiHan, bangPhieu, hanMuc, tongTien, trongHanMuc, conLaiDon, HAN_MUC_DAT_HANG_MAC_DINH, HAN_MUC_NOI_BO_MAC_DINH, SAI_SO } = require('./tinh');

const soHoacNull = (x) => (x === '' || x == null || !Number.isFinite(Number(x)) ? null : Number(x));

/** anGia: nhân viên KHÔNG nhận giá nhập (giá vốn — LUAT_XAY_APP §4). */
async function docNguyenLieu(csdl, anGia) {
  const ds = await csdl.query(`SELECT l.*, n.ten AS nhom_ten, c.ten AS nha_cung_cap_ten FROM kho_nguyen_lieu l
      LEFT JOIN kho_nhom_nguyen_lieu n ON n.id = l.nhom_id LEFT JOIN kho_nha_cung_cap c ON c.id = l.nha_cung_cap_id ORDER BY l.ten`);
  return {
    nguyen_lieu: anGia ? ds.map(({ gia_nhap, ...r }) => r) : ds,
    nhom: await csdl.query('SELECT * FROM kho_nhom_nguyen_lieu ORDER BY thu_tu, ten'),
    nha_cung_cap: await csdl.query('SELECT * FROM kho_nha_cung_cap ORDER BY ten'),
  };
}

/** Thân yêu cầu → các cột nguyên liệu. Thiếu tên → null (đường trả 400). Ba cột đơn vị do ghiNguyenLieu.tao đặt (thẻ: donViTuChip; thân cũ: lưu gửi lên + tinh.hienChuan — KHO-DON-VI-2 A3). */
function cotNguyenLieu(d) {
  const ten = gonTen(d.ten);
  if (!ten) return null;
  const heSo = soHoacNull(d.he_so_doi);
  return [ten, chuanHoaTen(ten), soHoacNull(d.nhom_id), soHoacNull(d.nha_cung_cap_id), String(d.don_vi_luu).trim(),
    d.don_vi_hien ? String(d.don_vi_hien).trim() : null, heSo > 0 ? heSo : 1, soHoacNull(d.gia_nhap), soHoacNull(d.ton_toi_thieu),
    soHoacNull(d.han_ngay), d.ghi_chu || null, d.dang_dung === 0 || d.dang_dung === '0' || d.dang_dung === false ? 0 : 1];
}
const COT_NL = 'ten, ten_chuan, nhom_id, nha_cung_cap_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, ton_toi_thieu, han_ngay, ghi_chu, dang_dung';

const themNguyenLieu = (csdl, cot, luc) => csdl.run(`INSERT INTO kho_nguyen_lieu (${COT_NL}, tao_luc) VALUES (${COT_NL.replace(/\w+/g, '?')}, ?)`, [...cot, luc]);

/** Xoá cứng CHỈ khi không nằm trong công thức, lô hay dòng phiếu — một câu, changes = 0 là đang dùng (hoặc không có). */
const xoaNguyenLieu = (csdl, id) => csdl.run(`DELETE FROM kho_nguyen_lieu WHERE id = ?
  AND NOT EXISTS (SELECT 1 FROM kho_cong_thuc WHERE nguyen_lieu_id = ?) AND NOT EXISTS (SELECT 1 FROM kho_lo WHERE nguyen_lieu_id = ?)
  AND NOT EXISTS (SELECT 1 FROM kho_phieu_dong WHERE nguyen_lieu_id = ?)`, [id, id, id, id]);

/** { [spId]: [{ nguyen_lieu_id | thanh_phan_id, luong }] } — đầu vào của tinh.trienKhai. */
async function docBangCongThuc(csdl) {
  const bang = {};
  for (const d of await csdl.query('SELECT san_pham_id, nguyen_lieu_id, thanh_phan_id, luong FROM kho_cong_thuc ORDER BY id')) {
    (bang[d.san_pham_id] = bang[d.san_pham_id] || []).push(d.nguyen_lieu_id != null
      ? { nguyen_lieu_id: Number(d.nguyen_lieu_id), luong: d.luong } : { thanh_phan_id: Number(d.thanh_phan_id), luong: d.luong });
  }
  return bang;
}

/** Mọi món CHƯA XOÁ (cả món ẩn — danh sách Kho và mọi ô chọn món của Kho lấy từ đây) + kiểu kho (không có dòng kho_san_pham = chua_dinh_luong) + dòng công thức có tên. */
async function docSanPham(csdl) {
  const dong = await csdl.query(`SELECT c.*, l.ten AS nguyen_lieu_ten, l.don_vi_luu, l.don_vi_hien, l.he_so_doi, p.name AS thanh_phan_ten
    FROM kho_cong_thuc c LEFT JOIN kho_nguyen_lieu l ON l.id = c.nguyen_lieu_id LEFT JOIN pos_products p ON p.id = c.thanh_phan_id ORDER BY c.id`);
  const sp = await csdl.query(`SELECT p.id, p.code, p.name, p.category, p.price, p.is_active, COALESCE(s.kieu, 'chua_dinh_luong') AS kieu, s.han_ngay,
    COALESCE(s.cho_ban_thieu, 0) AS cho_ban_thieu, s.me_ra, s.me_ghi, s.cach_pha, p.unit, p.sort_order, p.sx_product_type, p.sx_product_id,
    COALESCE(p.la_topping, 0) AS la_topping, p.gia_ban_rieng, p.topping_cho_mon, p.ghi_chu_nhanh, p.he_so_diem, p.tich_diem,
    COALESCE(p.khong_vao_ct, 0) AS khong_vao_ct   -- CT-1b: công tắc "không vào chương trình" cho màn sửa món
    FROM pos_products p LEFT JOIN kho_san_pham s ON s.pos_product_id = p.id WHERE COALESCE(p.da_xoa, 0) = 0 ORDER BY p.sort_order, p.name`);
  // CO-LY-1: cỡ của từng món (kể cả cỡ đang ẩn — màn sửa món nạp đủ bảng) + danh sách cỡ của quán
  const coMon = await csdl.query('SELECT mc.san_pham_id, mc.co_ma AS ma, mc.gia, mc.he_so FROM pos_mon_co mc JOIN pos_co_ly c ON c.ma = mc.co_ma ORDER BY c.thu_tu, c.ma');
  return {
    san_pham: sp.map((p) => ({ ...p, topping_cho_mon: docDs(p.topping_cho_mon).map(Number), ghi_chu_nhanh: docDs(p.ghi_chu_nhanh), cach_pha: cachPha.docBuoc(p.cach_pha),
      cong_thuc: dong.filter((d) => d.san_pham_id === p.id).map((d) => ({ ...d, luong_hien: d.nguyen_lieu_id ? doiDonVi(d.luong, d.he_so_doi) : d.luong })),
      co: coMon.filter((c) => c.san_pham_id === p.id).map((c) => ({ ma: c.ma, gia: Number(c.gia), he_so: Number(c.he_so) })) })),
    co_ly: await docCo(csdl),
    // XOA-MON-1: ngăn "Món đã xoá" (mới xoá trước) — cũng là nguồn TÊN của thành phần công thức đã xoá ở màn sửa món
    da_xoa: await csdl.query('SELECT id, name, xoa_luc, xoa_boi FROM pos_products WHERE da_xoa = 1 ORDER BY xoa_luc DESC, id DESC'),
    gioi_han_cach_pha: cachPha.GIOI_HAN,   // HUONG-DAN-PHA-1: màn đọc giới hạn từ máy chủ — một nguồn
    // KHO-MON-1 A1: MỘT loại nhóm = nhóm món (tab quầy / App); nhóm cố định (Topping) đánh dấu co_dinh để màn ẩn bút sửa.
    nhom_mon: (await csdl.query('SELECT id, ma, ten, thu_tu, hien_quay, hien_app FROM pos_nhom_mon ORDER BY thu_tu, id'))
      .map((g) => ({ ...g, co_dinh: MA_NHOM_CO_DINH.includes(g.ma), goc: MA_NHOM_GOC.includes(g.ma) })),   // XOA-MON-1: goc → màn không mời Xoá nhóm (máy chủ 409 NHOM_GOC)
  };
}

/** Thay kiểu + nhóm + toàn bộ dòng công thức của một món (gọi trong giao dịch, sau khi đã kiểm vòng). hanNgay / nhomId undefined = giữ như đang có
 *  (KHO-MON-1: màn món không còn nhóm công thức — đường gộp không gửi nhom_id). */
async function luuSanPham(tx, spId, kieu, nhomId, dong, luc, hanNgay, choBanThieu, me) {   // KHO-GON-2: me = { me_ra?, me_ghi? } — khoá không gửi = giữ
  await tx.run(`INSERT INTO kho_san_pham (pos_product_id, kieu, nhom_id, sua_luc) VALUES (?, ?, ?, ?)
    ON CONFLICT(pos_product_id) DO UPDATE SET kieu = excluded.kieu, sua_luc = excluded.sua_luc`, [spId, kieu, nhomId ?? null, luc]);
  if (nhomId !== undefined) await tx.run('UPDATE kho_san_pham SET nhom_id = ? WHERE pos_product_id = ?', [nhomId, spId]);
  if (hanNgay !== undefined) await tx.run('UPDATE kho_san_pham SET han_ngay = ? WHERE pos_product_id = ?', [hanNgay, spId]);
  if (choBanThieu !== undefined) await tx.run('UPDATE kho_san_pham SET cho_ban_thieu = ? WHERE pos_product_id = ?', [choBanThieu, spId]);   // KHO-3a B8
  for (const cot of ['me_ra', 'me_ghi']) if (me && me[cot] !== undefined) await tx.run(`UPDATE kho_san_pham SET ${cot} = ? WHERE pos_product_id = ?`, [me[cot], spId]);
  await tx.run('DELETE FROM kho_cong_thuc WHERE san_pham_id = ?', [spId]);
  for (const d of dong) {
    await tx.run('INSERT INTO kho_cong_thuc (san_pham_id, nguyen_lieu_id, thanh_phan_id, luong) VALUES (?, ?, ?, ?)',
      [spId, d.nguyen_lieu_id ?? null, d.thanh_phan_id ?? null, d.luong]);
  }
}

/** Đếm id KHÔNG có trong bảng (dòng công thức trỏ nguyên liệu / món không tồn tại). */
async function demThieu(csdl, bang, ids) {
  if (!ids.length) return 0;
  const co = await csdl.queryOne(`SELECT COUNT(*) AS n FROM ${bang} WHERE id IN (${ids.map(() => '?').join(', ')})`, ids);
  return new Set(ids).size - Number(co.n);
}

const tenSanPham = async (csdl, ids) => {
  const ten = new Map((await csdl.query(`SELECT id, name FROM pos_products WHERE id IN (${ids.map(() => '?').join(', ')})`, ids)).map((r) => [Number(r.id), r.name]));
  return ids.map((id) => ten.get(Number(id)) || `#${id}`);
};

// ═════════════════════════════ KHO-2a ═════════════════════════════
const DA_DUYET = "p.trang_thai = 'da_duyet' AND p.loai <> 'DH'";   // KHO-2b: đơn đặt hàng không đổi tồn
/** LAM-LAI-1: MỘT vị từ "lượt làm lại còn giữ số ly + hạn mức" (bảng kho_lam_lai bí danh `l`; MỘT dấu ? = lúc xét) cho câu chặn số ly, hạn mức dùng
 *  nội bộ chung (phatSinh.daDungHanMuc) và Đối soát: đã làm, hoặc đang chờ duyệt mà yêu cầu còn chờ, còn hạn — từ chối / hết hạn tự nhả, không cần ai ghi. */
const LAM_LAI_CON_GIU = `(l.trang_thai = 'da_lam' OR (l.trang_thai = 'cho_duyet' AND EXISTS (SELECT 1 FROM pos_yeu_cau y WHERE y.loai = 'lam_lai'
  AND y.doi_tuong_id = l.id AND y.trang_thai = 'cho' AND y.het_han > ?)))`;
const KHOA_HAN_MUC_DAT_HANG = 'kho_han_muc_dat_hang';
const KHOA_HAN_MUC_NOI_BO = 'kho_han_muc_noi_bo';
const theoId = (ds, khoa = 'id') => new Map(ds.map((r) => [Number(r[khoa]), r]));
const dauHoi = (ds) => ds.map(() => '?').join(', ');

/** Hạn lô = giờ làm + N ngày theo lịch (giữ giờ). N không phải số ngày nguyên hợp lệ (soNgayNguyen) → lô không hạn. */
const hanLo = (luc, ngay) => (soNgayNguyen(ngay) ? addDaysToDateString(luc, soNgayNguyen(ngay)) + String(luc).slice(10) : null);

/** KHO-2b: hạn mức (đồng) đặt hàng / dùng nội bộ — luật thiếu dòng / giá trị lạ ở tinh.hanMuc. */
const docHanMuc = async (csdl, khoa) => hanMuc((await csdl.queryOne('SELECT value FROM pos_settings WHERE key = ?', [khoa]))?.value,
  khoa === KHOA_HAN_MUC_NOI_BO ? HAN_MUC_NOI_BO_MAC_DINH : HAN_MUC_DAT_HANG_MAC_DINH);

/** MỘT câu "còn lại theo lô" cho Pha chế (đang có), Tồn và chia lô khi xuất. Chỉ lô còn hàng. */
const conLaiTheoLo = (csdl, dieuKien, args = [], sapXep = 'id') => csdl.query(`SELECT * FROM (SELECT l.*, (SELECT COALESCE(SUM(d.so_luong), 0)
  FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id WHERE d.lo_id = l.id AND ${DA_DUYET}) AS con FROM kho_lo l WHERE ${dieuKien})
  WHERE con > 1e-9 ORDER BY ${sapXep}`, args);

/** Lô nguyên liệu của phiếu xuất: còn hạn tại `luc`, hạn gần trước, cùng hạn / không hạn thì nhập trước — MỘT luật cho phiếu xuất (ghiKho) và
 *  phát sinh "Xuất sang Chi Mai" (phatSinh.ghiKhoPhatSinh — DOC-BAO-CAO-1 Q2). */
const loNguyenLieuXuat = (tx, nlId, luc) => conLaiTheoLo(tx, 'l.nguyen_lieu_id = ? AND (l.han_dung IS NULL OR l.han_dung > ?)', [nlId, luc], 'han_dung IS NULL, han_dung, id');

/** Tồn nguyên liệu = Σ mọi dòng của phiếu đã duyệt (kể cả phần thiếu không lô). */
const COT_TON_NL = `(SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id WHERE d.nguyen_lieu_id = l.id AND ${DA_DUYET})`;

// KHO-MON-1 Q1b: Pha chế / Tồn kho / Định mức chia theo NHÓM MÓN — nhom_id = pos_nhom_mon.id (số, như trước → màn lọc chạy nguyên).
const NHOM_MON = 'SELECT id, ma, ten, thu_tu, lech_cho_phep FROM pos_nhom_mon ORDER BY thu_tu, id';
const docMonLamSan = (csdl) => csdl.query(`SELECT p.id AS san_pham_id, p.name AS ten, g.id AS nhom_id, s.han_ngay, s.me_ra, s.me_ghi,
  EXISTS (SELECT 1 FROM kho_cong_thuc c WHERE c.san_pham_id = p.id) AS co_ct
  FROM kho_san_pham s JOIN pos_products p ON p.id = s.pos_product_id LEFT JOIN pos_nhom_mon g ON g.ma = p.category
  WHERE s.kieu = 'lam_san' AND p.is_active = 1 ORDER BY p.sort_order, p.name`);

async function docDinhMuc(csdl) {
  const dm = await csdl.query('SELECT san_pham_id, thu, so_luong FROM kho_dinh_muc ORDER BY thu IS NOT NULL, thu');
  return {
    mon: (await docMonLamSan(csdl)).map(({ co_ct, ...m }) => ({ ...m, san_pham_id: Number(m.san_pham_id),
      dinh_muc: dm.filter((d) => Number(d.san_pham_id) === Number(m.san_pham_id)).map((d) => ({ thu: d.thu, so_luong: d.so_luong })) })),
    nhom: await csdl.query(NHOM_MON),
    han_muc_dat_hang: await docHanMuc(csdl, KHOA_HAN_MUC_DAT_HANG),
    han_muc_noi_bo: await docHanMuc(csdl, KHOA_HAN_MUC_NOI_BO),
  };
}

/** Thay toàn bộ định mức một món (xoá rồi chèn trong giao dịch — UNIQUE không chặn trùng khi thu NULL). */
async function luuDinhMuc(tx, spId, dong) {
  await tx.run('DELETE FROM kho_dinh_muc WHERE san_pham_id = ?', [spId]);
  for (const d of dong) await tx.run('INSERT INTO kho_dinh_muc (san_pham_id, thu, so_luong) VALUES (?, ?, ?)', [spId, d.thu, d.so_luong]);
}

/** Số phiếu kế tiếp trong ngày của loại (soPhieuKe). MỘT hàm cho PX, DH, PN, PS. */
async function soPhieuMoi(tx, loai, luc) {
  const cuoi = await tx.queryOne('SELECT so_phieu FROM kho_phieu WHERE so_phieu LIKE ? ORDER BY id DESC LIMIT 1', [soPhieuKe(loai, luc, null).slice(0, -3) + '%']);
  return soPhieuKe(loai, luc, cuoi?.so_phieu);
}

/** KHO-2b: đầu phiếu DH / PN / PS. Trả id. Dòng do hàm tạo của từng loại ghi. */
async function themPhieu(tx, { loai, tuDuyet, nguoi, luc, nccId = null, ghiChu = null, donId = null, suCo = null, thayCho = null, lyDo = null, maGui = null,
  donHangId = null }) {   // KHO-3a: donHangId = đơn bán (phiếu PS ban_hang — kho/banHang.js)
  const kq = await tx.run(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nha_cung_cap_id, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc, thay_cho_id, ly_do, ghi_chu,
    ma_gui, don_id, su_co, don_hang_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [loai, await soPhieuMoi(tx, loai, luc), tuDuyet ? 'da_duyet' : 'cho_duyet', nccId,
    nguoi, luc, tuDuyet ? nguoi : null, tuDuyet ? luc : null, thayCho, lyDo, ghiChu, maGui, donId, suCo, donHangId]);
  return Number(kq.lastInsertRowid);
}

/** Tạo phiếu PX: dòng thành phẩm (+số phần) + dòng xuất nháp (−lượng, theo món). tuDuyet → ghi kho ngay, CÙNG giao dịch. */
async function taoPhieuXuat(tx, { mon, nguoi, tuDuyet, thayCho = null, lyDo = null, maGui = null, luc, lucLam, chanThieu = false }) {
  const phaChe = require('./phaChe');   // muộn: phaChe.js dùng hàm của file này
  const px = lapPhieuXuat(mon, await docBangCongThuc(tx), await phaChe.docLamSan(tx));
  if (px.thieu_cong_thuc.length) {
    const ten = await tenSanPham(tx, px.thieu_cong_thuc);
    return { loi: [400, { error: `Món chưa có công thức: ${ten.join(', ')}`, code: 'MON_CHUA_CONG_THUC' }] };
  }
  // KHO-GON-2 Q1: đường tạo phiếu của người dùng (POST /phieu-xuat truyền chanThieu) mà kho không đủ → chặn; chủ quán SỬA phiếu cũ (suaPhieu) không chặn
  // nguyên liệu — gói thiếu vẫn 409 ở ghiKho. Bộ dựng món thử của bài thử (cong_cu/gia_lap/monThu.js) gọi thẳng, không cờ — dựng lô khi kho rỗng.
  if (chanThieu) {
    const thieu = await phaChe.kiemDuKho(tx, px.theo_mon.flatMap((m) => m.nguyen_lieu), luc);
    if (thieu) return thieu;
  }
  const kq = await tx.run(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc, thay_cho_id, ly_do, ma_gui)
    VALUES ('PX', ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [await soPhieuMoi(tx, 'PX', luc), tuDuyet ? 'da_duyet' : 'cho_duyet', nguoi, luc,
    tuDuyet ? nguoi : null, tuDuyet ? lucLam : null, thayCho, lyDo, maGui]);
  const id = Number(kq.lastInsertRowid);
  for (const m of px.theo_mon) {
    await tx.run("INSERT INTO kho_phieu_dong (phieu_id, san_pham_id, so_luong, loai, nguoi, luc) VALUES (?, ?, ?, 'thanh_pham', ?, ?)", [id, m.san_pham_id, m.so_phan, nguoi, luc]);
    for (const n of m.nguyen_lieu) {   // dòng gói (Q2) mang san_pham_id thay cho nguyen_lieu_id
      await tx.run("INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, san_pham_id, so_luong, loai, cho_mon_id) VALUES (?, ?, ?, ?, 'xuat', ?)",
        [id, n.nguyen_lieu_id ?? null, n.san_pham_id ?? null, -n.luong, m.san_pham_id]);
    }
  }
  if (tuDuyet) {
    const g = await ghiKho(tx, id, lucLam, luc);
    if (g) return g;
  }
  return { id };
}

/**
 * Ghi kho cho phiếu VỪA chuyển da_duyet (gọi sau câu khoá trạng thái): (0) KHO-GON-2 Q2 — dòng gói (san_pham_id) trừ lô gói còn hạn, hạn gần trước,
 * giá = giá vốn lô; không đủ lô → { loi } 409 KHONG_DU_TON (giao dịch rollback); (a) mỗi món một lô (hạn = giờ làm + hạn món, giá vốn khi mọi dòng
 * có giá); (b) mỗi nguyên liệu trừ lô còn hạn, hạn gần trước — dòng nháp nhận lô đầu, phần còn lại thêm dòng. MỘT hàm cho duyệt · tự duyệt · sửa.
 */
async function ghiKho(tx, phieuId, lucLam, luc) {
  for (const x of await tx.query("SELECT * FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'xuat' AND san_pham_id IS NOT NULL AND lo_id IS NULL ORDER BY id", [phieuId])) {
    const lo = await conLaiTheoLo(tx, 'l.san_pham_id = ? AND (l.han_dung IS NULL OR l.han_dung > ?)', [x.san_pham_id, luc], 'han_dung IS NULL, han_dung, id');
    const gia = theoId(lo);
    const manh = chiaTheoLo([{ khoa: x, luong: -x.so_luong }], lo);
    if (manh.some((m) => m.lo_id == null)) {
      const ten = (await tenSanPham(tx, [x.san_pham_id]))[0];
      return { loi: [409, { error: `Không đủ ${ten} trong kho (cần ${Number((-x.so_luong).toFixed(3))}) — làm thêm trước`, code: 'KHONG_DU_TON' }] };
    }
    for (const [i, m] of manh.entries()) {
      const giaLo = gia.get(m.lo_id)?.gia_von ?? null;
      if (!i) await tx.run('UPDATE kho_phieu_dong SET lo_id = ?, so_luong = ?, don_gia = ? WHERE id = ?', [m.lo_id, -m.luong, giaLo, x.id]);
      else await tx.run("INSERT INTO kho_phieu_dong (phieu_id, san_pham_id, lo_id, so_luong, don_gia, loai, cho_mon_id) VALUES (?, ?, ?, ?, ?, 'xuat', ?)",
        [phieuId, x.san_pham_id, m.lo_id, -m.luong, giaLo, x.cho_mon_id]);
    }
  }
  const dong = await tx.query('SELECT * FROM kho_phieu_dong WHERE phieu_id = ? ORDER BY id', [phieuId]);
  const xuat = dong.filter((d) => d.loai === 'xuat');
  const nlIds = [...new Set(xuat.filter((d) => d.nguyen_lieu_id != null).map((d) => Number(d.nguyen_lieu_id)))];
  const gia = theoId(nlIds.length ? await tx.query(`SELECT id, gia_nhap FROM kho_nguyen_lieu WHERE id IN (${dauHoi(nlIds)})`, nlIds) : []);
  const giaCua = (d) => (d.nguyen_lieu_id == null ? d.don_gia ?? null : gia.get(Number(d.nguyen_lieu_id))?.gia_nhap ?? null);
  for (const d of dong.filter((x) => x.loai === 'thanh_pham')) {   // KHO-GON-1 Q8: kiểm kê có thể giảm phiếu chờ về 0 phần — không chia giá vốn cho 0
    const sp = await tx.queryOne('SELECT han_ngay FROM kho_san_pham WHERE pos_product_id = ?', [d.san_pham_id]);
    const cua = xuat.filter((x) => Number(x.cho_mon_id) === Number(d.san_pham_id));
    const giaVon = Number(d.so_luong) > 0 && cua.length && cua.every((x) => giaCua(x) != null) ? Math.round(cua.reduce((t, x) => t - x.so_luong * giaCua(x), 0) / d.so_luong) : null;
    const lo = await tx.run('INSERT INTO kho_lo (san_pham_id, so_luong, han_dung, gia_von, phieu_id, tao_luc) VALUES (?, ?, ?, ?, ?, ?)',
      [d.san_pham_id, d.so_luong, hanLo(lucLam, sp?.han_ngay), giaVon, phieuId, luc]);
    await tx.run('UPDATE kho_phieu_dong SET lo_id = ? WHERE id = ?', [Number(lo.lastInsertRowid), d.id]);
  }
  for (const nlId of nlIds) {
    const lo = await loNguyenLieuXuat(tx, nlId, luc);
    const cua = xuat.filter((x) => Number(x.nguyen_lieu_id) === nlId);
    const daGan = new Set();
    for (const m of chiaTheoLo(cua.map((x) => ({ khoa: x, luong: -x.so_luong })), lo)) {
      const x = m.khoa;
      if (!daGan.has(x.id)) {
        daGan.add(x.id);
        await tx.run('UPDATE kho_phieu_dong SET lo_id = ?, so_luong = ?, don_gia = ? WHERE id = ?', [m.lo_id, -m.luong, giaCua(x), x.id]);
      } else {
        await tx.run("INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, lo_id, so_luong, don_gia, loai, cho_mon_id) VALUES (?, ?, ?, ?, ?, 'xuat', ?)",
          [phieuId, nlId, m.lo_id, -m.luong, giaCua(x), x.cho_mon_id]);
      }
    }
  }
  return null;
}

// QUYEN-THEM-2: CÙNG câu SQL vị từ "người xem được thấy / duyệt" với yêu cầu xin (viec/tinh.js CHON — thuần, không vòng nạp). Hai dấu ? = người, vai trò.
const { CHON } = require('../viec/tinh');
/** QUYEN-THEM-2: phiếu CHỜ DUYỆT mà vị từ CHON không đúng với người bấm → 403 NGUOI_DUYET_KHAC (cùng mã yêu cầu xin). Dạng KHẲNG ĐỊNH như
 *  viec/duLieu.js kiemDuyet: CHON ra NULL (thiếu người / vai trò) → `duoc` không phải 1 → CHẶN (soát vòng 2: `NOT ${CHON}` gặp NULL lại mở). */
async function guiNguoiKhac(tx, id, nguoi, vaiTro) {
  const p = await tx.queryOne(`SELECT nguoi_duyet_chon, ${CHON} AS duoc FROM kho_phieu WHERE id = ? AND trang_thai = 'cho_duyet'`, [nguoi, vaiTro, id]);
  return p && Number(p.duoc) !== 1 ? { loi: [403, { error: `Phiếu này gửi ${p.nguoi_duyet_chon} duyệt`, code: 'NGUOI_DUYET_KHAC' }] } : null;
}

/** Câu khoá không đổi được dòng → vì sao: không có (404) · chính người tạo (403 TU_DUYET) · gửi người khác (403 NGUOI_DUYET_KHAC) · đã xử lý (409). */
async function viSaoKhongDoi(tx, id, nguoi, vaiTro) {
  const p = await tx.queryOne('SELECT trang_thai, nguoi_tao FROM kho_phieu WHERE id = ?', [id]);
  if (!p) return { loi: [404, { error: 'Không thấy phiếu', code: 'KHONG_THAY' }] };
  if (p.trang_thai === 'cho_duyet' && p.nguoi_tao === nguoi) return { loi: [403, { error: 'Người tạo phiếu không tự duyệt / từ chối được — nhờ người khác', code: 'TU_DUYET' }] };
  return (await guiNguoiKhac(tx, id, nguoi, vaiTro)) || { loi: [409, { error: 'Phiếu đã được xử lý — tải lại để xem', code: 'PHIEU_DA_XU_LY' }] };
}

/** KHO-2b: đơn đặt hàng vượt hạn mức đặt hàng ĐANG cài (hoặc thiếu giá) → chỉ chủ quán duyệt. */
const dhCanChuQuan = async (csdl, id) => !trongHanMuc(tongTien((await csdl.query("SELECT so_luong, don_gia FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'dat'", [id]))
  .map((d) => ({ so_luong: Number(d.so_luong), don_gia: d.don_gia == null ? null : Number(d.don_gia) }))), await docHanMuc(csdl, KHOA_HAN_MUC_DAT_HANG));

/** Ghi kho cho phiếu VỪA chuyển da_duyet, theo loại. DH không đổi kho. Trả { loi } khi không ghi được (giao dịch rollback). require muộn: hai file dùng hàm của file này. */
const ghiKhoTheoLoai = (tx, loai, id, luc) => ({
  PX: () => ghiKho(tx, id, luc, luc),
  PN: () => require('./nhapHang').ghiKhoNhan(tx, id, luc),
  PS: () => require('./phatSinh').ghiKhoPhatSinh(tx, id, luc),
}[loai] || (() => ({})))();

/** QUYEN-THEM-2 F2A (chủ quán 26.12) — MỘT vị từ "vì sao không duyệt được" cho CẢ lớp trước PIN (kho/duong.js pinDuyet: đọc ngoài giao dịch — sai quyền /
 *  đã xử lý không tốn lượt gõ PIN) LẪN duyetPhieu (đọc lại trong giao dịch): ĐH chờ vượt hạn mức mà người bấm không phải chủ quán → 403 CAN_CHU_QUAN ·
 *  không có / không còn chờ / người tạo → viSaoKhongDoi · gửi người khác → 403 NGUOI_DUYET_KHAC. Thiếu kho để duyetPhieu báo (đọc tồn lúc ghi).
 *  `tx` = csdl hoặc giao dịch. → { loi } | null. */
async function kiemTruocDuyet(tx, id, nguoi, vaiTro) {
  const p = await tx.queryOne('SELECT loai, trang_thai, nguoi_tao FROM kho_phieu WHERE id = ?', [id]);
  if (p?.loai === 'DH' && p.trang_thai === 'cho_duyet' && vaiTro !== 'owner' && await dhCanChuQuan(tx, id)) {
    return { loi: [403, { error: 'Đơn vượt hạn mức đặt hàng — chỉ chủ quán duyệt', code: 'CAN_CHU_QUAN' }] };
  }
  if (p?.trang_thai !== 'cho_duyet' || p.nguoi_tao === nguoi) return viSaoKhongDoi(tx, id, nguoi, vaiTro);
  return guiNguoiKhac(tx, id, nguoi, vaiTro);
}

/** Duyệt / từ chối: CÙNG điều kiện khoá trong câu ghi (chờ duyệt + người duyệt khác người tạo) — hai người bấm cùng lúc chỉ một lần ghi. */
async function duyetPhieu(tx, id, nguoi, luc, vaiTro) {
  // QUYEN-THEM-2: CÙNG vị từ với lớp trước PIN (kiemTruocDuyet), đọc lại trong giao dịch — gửi người khác 403 đứng TRƯỚC phép thiếu kho (người không được gửi
  // không thấy 409 thiếu). Cột người được chọn chỉ ghi lúc tạo phiếu (kho/duong.js ganNguoiDuyet) → câu ghi không lặp CHON. Từ chối không có bước đọc trước →
  // CHON nằm trong câu ghi của tuChoiPhieu.
  const l = await kiemTruocDuyet(tx, id, nguoi, vaiTro);
  if (l) return l;
  const p = await tx.queryOne('SELECT loai, trang_thai, nguoi_tao FROM kho_phieu WHERE id = ?', [id]);
  if (p?.loai === 'PX') {   // KHO-GON-2 Q1: duyệt lúc kho đã không còn đủ → chặn (đọc TRƯỚC câu khoá: sau nó dòng phiếu đã vào tồn). Người tạo / phiếu đã xử lý: kiemTruocDuyet đã chặn ở trên
    const can = (await tx.query("SELECT nguyen_lieu_id, san_pham_id, so_luong FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'xuat'", [id]))
      .map((d) => ({ nguyen_lieu_id: d.nguyen_lieu_id == null ? null : Number(d.nguyen_lieu_id), san_pham_id: Number(d.san_pham_id), luong: -Number(d.so_luong) }));
    const thieu = await require('./phaChe').kiemDuKho(tx, can, luc);
    if (thieu) return thieu;
  }
  const kq = await tx.run(`UPDATE kho_phieu SET trang_thai = 'da_duyet', nguoi_duyet = ?, duyet_luc = ? WHERE id = ?
    AND trang_thai = 'cho_duyet' AND nguoi_tao <> ?`, [nguoi, luc, id, nguoi]);
  if (!kq.changes) return viSaoKhongDoi(tx, id, nguoi, vaiTro);
  return (await ghiKhoTheoLoai(tx, p.loai, id, luc)) || {};
}

async function tuChoiPhieu(tx, id, nguoi, lyDo, luc, vaiTro) {
  const kq = await tx.run(`UPDATE kho_phieu SET trang_thai = 'huy', ly_do = ?, nguoi_huy = ?, huy_luc = ? WHERE id = ?
    AND trang_thai = 'cho_duyet' AND nguoi_tao <> ? AND ${CHON}`, [lyDo, nguoi, luc, id, nguoi, nguoi, vaiTro]);
  return kq.changes ? {} : viSaoKhongDoi(tx, id, nguoi, vaiTro);
}

/** Chủ quán huỷ (cũng là bước đầu của sửa). GIỮ mọi dòng — phiếu huy rơi khỏi tồn. Ghi người / giờ huỷ, giữ người đã duyệt.
 *  KHO-2c (chủ quán 31.10): lô của phiếu (cả chuỗi phiếu nó thay) đã bị dùng → KHÔNG huỷ (mọi phiếu có lô — Q1). Đường SỬA truyền choSua: không chặn,
 *  phần đã dùng chuyển sang lô mới (loDaDung.chuyenPhanDaDung). */
async function huyPhieu(tx, id, lyDo, nguoi, luc, { choSua = false } = {}) {
  // KHO-3a (Câu 4): phiếu bán chỉ huỷ theo đơn (huỷ / xoá đơn — kho/banHang.js huyPhieuBan); sửa phiếu đã bán để KHO-3b. Sửa phiếu nào cũng qua đây trước.
  const cu = await tx.queryOne('SELECT su_co, loai, trang_thai FROM kho_phieu WHERE id = ?', [id]);
  if (cu?.su_co === 'ban_hang') {
    return { loi: [409, { error: 'Phiếu bán hàng chỉ đổi theo đơn — huỷ đơn để trả kho', code: 'PHIEU_BAN_HANG' }] };
  }
  if (cu?.su_co === 'lam_lai') {   // LAM-LAI-1: sổ làm lại chỉ thêm — huỷ lẻ phiếu làm Đối soát (Hao hụt) lệch kho
    return { loi: [409, { error: 'Phiếu làm lại ly không huỷ / sửa được — ly đã pha bỏ đi', code: 'PHIEU_LAM_LAI' }] };
  }
  // chỉ phiếu còn hiệu lực (phiếu đã huỷ → PHIEU_DA_XU_LY như cũ); phiếu kiểm kê không sửa được → lời không chỉ sang sửa
  if (!choSua && ['cho_duyet', 'da_duyet'].includes(cu?.trang_thai) && (await loDaDung.phanDaDung(tx, id)).length) {
    return { loi: [409, { error: `Lô của phiếu này đã dùng — không huỷ được${cu.loai === 'KK' ? '' : '; sửa số được (không nhỏ hơn phần đã dùng)'}`, code: 'LO_DA_BI_TRU' }] };
  }
  const kq = await tx.run(`UPDATE kho_phieu SET trang_thai = 'huy', ly_do = ?, nguoi_huy = ?, huy_luc = ? WHERE id = ?
    AND trang_thai IN ('cho_duyet', 'da_duyet')`, [lyDo, nguoi, luc, id]);
  return kq.changes ? {} : viSaoKhongDoi(tx, id, null);
}

/** Sửa = huỷ phiếu cũ + phiếu MỚI thay_cho_id, tự duyệt, hạn lô theo giờ làm THẬT của phiếu cũ. */
async function suaPhieu(tx, id, mon, nguoi, lyDo, luc) {
  const huy = await huyPhieu(tx, id, lyDo, nguoi, luc, { choSua: true });
  if (huy.loi) return huy;
  const cu = await tx.queryOne('SELECT duyet_luc FROM kho_phieu WHERE id = ?', [id]);
  const moi = await taoPhieuXuat(tx, { mon, nguoi, tuDuyet: true, thayCho: id, lyDo, luc, lucLam: cu.duyet_luc || luc });
  const chuyen = moi.loi ? moi : await loDaDung.chuyenPhanDaDung(tx, id, moi.id, { nguoi, luc });   // KHO-2c: thành phẩm đã dùng → lô mới
  return chuyen.loi ? chuyen : moi;
}

// KHO-MON-1 Q1a: % lệch theo NHÓM MÓN của món (bước 041 chép số cũ của nhóm công thức sang).
const lechCuaMon = async (csdl, spId) => (await csdl.queryOne(`SELECT g.lech_cho_phep FROM pos_products p
  LEFT JOIN pos_nhom_mon g ON g.ma = p.category WHERE p.id = ?`, [spId]))?.lech_cho_phep ?? null;

/** Kết quả một món: dòng ket_qua = số thực − chuẩn, cùng lô. Một kết quả mỗi lô do CHỈ MỤC DUY NHẤT (ux_kho_ket_qua_lo) giữ. */
async function ghiKetQua(tx, { phieuId, spId, soThuc, ghiChu, nguoi, luc }) {
  const p = await tx.queryOne("SELECT * FROM kho_phieu WHERE id = ? AND loai = 'PX'", [phieuId]);
  if (!p) return { loi: [404, { error: 'Không thấy phiếu', code: 'KHONG_THAY' }] };
  if (p.trang_thai !== 'da_duyet' || p.thay_cho_id != null) {
    return { loi: [409, { error: 'Phiếu này không điền kết quả được (chưa duyệt, đã huỷ hoặc là phiếu sửa)', code: 'PHIEU_KHONG_DIEN' }] };
  }
  if (await ketQuaDaChot(tx, p, spId)) {   // KHO-GON-1 Q9 + Q12 + Q13: số thật đã được đếm / chỉnh tay — điền lúc này tính lệch HAI lần
    return { loi: [409, { error: 'Phiếu đã được kiểm kê chốt số — không điền kết quả pha chế nữa', code: 'KQ_DA_KIEM_KE' }] };
  }
  if (trangThaiKetQua(p.duyet_luc.slice(0, 10), luc.slice(0, 10), false, false) === 'tu_chot') {
    return { loi: [409, { error: 'Đã qua ngày — kết quả tự chốt đúng chuẩn. Sai thì chủ quán sửa phiếu', code: 'DA_TU_CHOT' }] };
  }
  const d = await tx.queryOne("SELECT lo_id, so_luong FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'thanh_pham' AND san_pham_id = ?", [phieuId, spId]);
  if (!d) return { loi: [404, { error: 'Món không có trong phiếu', code: 'KHONG_THAY' }] };
  const thuc = soThuc ?? Number(d.so_luong);
  try {
    await tx.run("INSERT INTO kho_phieu_dong (phieu_id, san_pham_id, lo_id, so_luong, ghi_chu, loai, nguoi, luc) VALUES (?, ?, ?, ?, ?, 'ket_qua', ?, ?)",
      [phieuId, spId, d.lo_id, thuc - Number(d.so_luong), ghiChu, nguoi, luc]);
  } catch (e) {
    if (!laTrungKhoa(e)) throw e;
    return { loi: [409, { error: 'Món này đã có kết quả — tải lại để xem', code: 'DA_CO_KET_QUA' }] };
  }
  return { lech: lechQuaNguong(Number(d.so_luong), thuc, await lechCuaMon(tx, spId)) };
}

const ngayLam = (p) => String(p.duyet_luc || p.tao_luc).slice(0, 10);
const ketQuaPhieu = (p, homNay, duKetQua) => (p.loai === 'PX' && p.trang_thai === 'da_duyet' ? trangThaiKetQua(ngayLam(p), homNay, duKetQua, p.thay_cho_id != null) : null);

/** KHO-GON-1 Q12 + Q14: MỘT dấu vết theo món + giờ — mọi đường đếm (kiểm kê · bàn giao · chỉnh tay: đổi lô / chỉ trừ phiếu chờ / không đổi) ghi một dòng
 *  kho_chot có ảnh từng thứ. Món đã có lần chốt KỂ TỪ lúc tạo phiếu pha chế → số thật đã được đếm, kết quả pha chế của món đó coi như đã chốt. */
async function chotCham(csdl, thu, tuLuc) {   // thu = [{ san_pham_id } | { nguyen_lieu_id }] — có lần chốt nào kể từ tuLuc mà ảnh chạm một thứ trong đó
  const trung = (a, t) => (t.san_pham_id ? Number(a.san_pham_id) === Number(t.san_pham_id) : Number(a.nguyen_lieu_id) === Number(t.nguyen_lieu_id));
  for (const c of await csdl.query('SELECT anh FROM kho_chot WHERE luc >= ?', [tuLuc])) {
    let anh = []; try { anh = JSON.parse(c.anh); } catch { /* ảnh hỏng: bỏ qua lần chốt này */ }
    if (Array.isArray(anh) && anh.some((a) => thu.some((t) => trung(a, t)))) return true;
  }
  return false;
}
const monDaChot = (csdl, spId, tuLuc) => chotCham(csdl, [{ san_pham_id: Number(spId) }], tuLuc);
/** MỘT vị từ cho chặn ghi và hiển thị (Q14: bỏ khoá theo PHIẾU qua ly_do — nó hở phiếu khác cùng món và khoá oan món khác cùng phiếu). */
const ketQuaDaChot = (csdl, p, spId) => monDaChot(csdl, spId, p.tao_luc);
/** Trạng thái kết quả "chờ điền" mà mọi món (spIds) đã được chốt → "đã điền". */
const ketQuaCoChot = async (csdl, p, tt, spIds) => {
  if (tt !== 'cho_dien' || !spIds.length) return tt;
  for (const id of spIds) if (!(await ketQuaDaChot(csdl, p, id))) return tt;
  return 'da_dien';
};

/** Một phiếu đầy đủ (màn xem + in): bảng tổng (tồn hiện tại, cờ âm) + bảng theo món (lô, hạn, kết quả, lệch). */
async function docPhieu(csdl, id, homNay) {
  const p = await csdl.queryOne(`SELECT p.*, (SELECT t.id FROM kho_phieu t WHERE t.thay_cho_id = p.id ORDER BY t.id DESC LIMIT 1) AS thay_bang_id
    FROM kho_phieu p WHERE p.id = ?`, [id]);
  if (!p) return null;
  // KHO-2c: dòng chuyển phần đã dùng không hiện / không in / không vào form sửa (màn đọc phan_da_dung riêng — duong.js traPhieu)
  const dong = await csdl.query("SELECT * FROM kho_phieu_dong WHERE phieu_id = ? AND COALESCE(loai, '') <> 'chuyen_lo' ORDER BY id", [id]);
  if (p.loai !== 'PX') return docPhieuNhap(csdl, p, dong);
  const nlIds = [...new Set(dong.filter((d) => d.nguyen_lieu_id != null).map((d) => Number(d.nguyen_lieu_id)))];
  const nl = theoId(nlIds.length ? await csdl.query(`SELECT l.id, l.ten, l.don_vi_luu, l.don_vi_hien, l.he_so_doi, ${COT_TON_NL} AS ton
    FROM kho_nguyen_lieu l WHERE l.id IN (${dauHoi(nlIds)})`, nlIds) : []);
  const spIds = [...new Set(dong.filter((d) => d.san_pham_id != null).map((d) => Number(d.san_pham_id)))];
  const sp = theoId(spIds.length ? await csdl.query(`SELECT p.id, p.name, p.unit, s.me_ra, s.me_ghi FROM pos_products p LEFT JOIN kho_san_pham s ON s.pos_product_id = p.id
    WHERE p.id IN (${dauHoi(spIds)})`, spIds) : []);
  const ten = new Map([...sp].map(([k, v]) => [k, v.name]));
  const lo = theoId(await csdl.query('SELECT id, han_dung, gia_von FROM kho_lo WHERE phieu_id = ?', [id]));
  const b = bangPhieu(dong, nl, ten, new Map([...sp].map(([k, v]) => [k, v.unit])));
  const kqDong = dong.filter((d) => d.loai === 'ket_qua');
  const theo_mon = [];
  for (const m of b.theo_mon) {
    const d = kqDong.find((x) => Number(x.san_pham_id) === m.san_pham_id);
    const tt = await ketQuaCoChot(csdl, p, ketQuaPhieu(p, homNay, !!d), [m.san_pham_id]);
    const soThuc = d ? m.so_phan + Number(d.so_luong) : null;
    const meRa = sp.get(m.san_pham_id)?.me_ra == null ? null : Number(sp.get(m.san_pham_id).me_ra);   // KHO-GON-2 A5: số nồi = số phần ÷ mẻ, chỉ khi chẵn mẻ
    const soNoi = meRa && Math.abs(m.so_phan / meRa - Math.round(m.so_phan / meRa)) < 1e-6 && m.so_phan > 0 ? Math.round(m.so_phan / meRa) : null;
    theo_mon.push({ ...m, me_ra: meRa, me_ghi: sp.get(m.san_pham_id)?.me_ghi ?? null, so_noi: soNoi, han_dung: lo.get(m.lo_id)?.han_dung ?? null, gia_von: lo.get(m.lo_id)?.gia_von ?? null,
      ket_qua: tt && { trang_thai: tt, so_thuc: soThuc, ghi_chu: d?.ghi_chu ?? null, nguoi: d?.nguoi ?? null, luc: d?.luc ?? null,
        lech: d ? lechQuaNguong(m.so_phan, soThuc, await lechCuaMon(csdl, m.san_pham_id)) : false } });
  }
  // KHO-IN-2: lô đã trừ của từng nguyên liệu (chỉ có sau duyệt) — tờ in cột Lô; số lô gắn ở duong.js traPhieu (loNguyenLieu.ganSoLo)
  const loDaTru = (nlId) => [...new Set(dong.filter((d) => d.loai === 'xuat' && Number(d.nguyen_lieu_id) === nlId && d.lo_id != null).map((d) => Number(d.lo_id)))]
    .map((loId) => ({ nguyen_lieu_id: nlId, lo_id: loId }));
  const tong = b.tong.map((t) => (t.nguyen_lieu_id == null ? { ...t, ton: null, am: false }
    : { ...t, ton: Number(nl.get(t.nguyen_lieu_id)?.ton ?? 0), am: Number(nl.get(t.nguyen_lieu_id)?.ton ?? 0) < -1e-9, lo: loDaTru(Number(t.nguyen_lieu_id)) }));
  const ketQua = theo_mon.every((m) => m.ket_qua?.trang_thai === 'da_dien') && theo_mon.length ? 'da_dien' : ketQuaPhieu(p, homNay, kqDong.length >= b.theo_mon.length);
  return { phieu: { ...p, ket_qua: ketQua }, tong, theo_mon };
}

/** KHO-2b: chuỗi id của một đơn và các đơn nó thay (sửa đơn = đơn mới thay_cho_id) — phiếu nhận của đơn cũ vẫn tính. */
async function chuoiDon(csdl, id) {
  const ids = [Number(id)];
  for (let p = await csdl.queryOne('SELECT thay_cho_id FROM kho_phieu WHERE id = ?', [id]); p?.thay_cho_id != null;
    p = await csdl.queryOne('SELECT thay_cho_id FROM kho_phieu WHERE id = ?', [p.thay_cho_id])) ids.push(Number(p.thay_cho_id));
  return ids;
}

/** Phần còn lại của đơn = dòng đặt − dòng nhận của phiếu nhận chờ duyệt / đã duyệt cùng chuỗi đơn (từ chối / huỷ → phần đó mở lại).
 *  Nhiều đơn một lần, HAI câu cho cả danh sách (KHO-GON-3: 50 đơn từng là 150 câu): Map id đơn → { con_lai, du }. Chuỗi đơn = chuoiDon viết bằng đệ quy.
 *  CROSS JOIN giữ thứ tự đọc chuỗi → phiếu nhận (chỉ mục don_id) → dòng; để máy tự chọn thì nó quét mọi phiếu đã duyệt, kể cả phiếu bán. */
async function docConLaiNhieuDon(csdl, donIds) {
  const ids = [...new Set(donIds.map(Number))];
  if (!ids.length) return new Map();
  const dat = await csdl.query(`SELECT phieu_id AS goc, nguyen_lieu_id, so_luong FROM kho_phieu_dong WHERE phieu_id IN (${dauHoi(ids)}) AND loai = 'dat' ORDER BY id`, ids);
  const nhan = await csdl.query(`WITH RECURSIVE chuoi(goc, id) AS (SELECT id, id FROM kho_phieu WHERE id IN (${dauHoi(ids)})
      UNION SELECT c.goc, p.thay_cho_id FROM chuoi c JOIN kho_phieu p ON p.id = c.id WHERE p.thay_cho_id IS NOT NULL)
    SELECT c.goc, d.nguyen_lieu_id, d.so_luong FROM chuoi c CROSS JOIN kho_phieu p ON p.don_id = c.id CROSS JOIN kho_phieu_dong d ON d.phieu_id = p.id
    WHERE p.loai = 'PN' AND p.trang_thai IN ('cho_duyet', 'da_duyet') AND d.loai = 'nhap' ORDER BY d.id`, ids);
  const cua = (ds, id) => ds.filter((x) => Number(x.goc) === id).map(({ goc, ...x }) => x);
  return new Map(ids.map((id) => [id, conLaiDon(cua(dat, id), cua(nhan, id))]));
}
const docConLaiDon = async (csdl, donId) => (await docConLaiNhieuDon(csdl, [donId])).get(Number(donId));

/** KHO-2b: phiếu DH / PN / PS — bảng dòng (tên, đơn vị hiện, hạn, lô). DH: tổng ước tính, cần chủ quán, còn lại. PN theo đơn: cờ lệch / ngoài đơn. */
async function docPhieuNhap(csdl, p, dong) {
  const ids = (cot) => [...new Set(dong.filter((d) => d[cot] != null).map((d) => Number(d[cot])))];
  const nlIds = ids('nguyen_lieu_id');
  const nl = theoId(nlIds.length ? await csdl.query(`SELECT id, ten, don_vi_luu, don_vi_hien, he_so_doi FROM kho_nguyen_lieu WHERE id IN (${dauHoi(nlIds)})`, nlIds) : []);
  const spIds = ids('san_pham_id');
  const ten = new Map(spIds.length ? (await tenSanPham(csdl, spIds)).map((t, i) => [spIds[i], t]) : []);
  const loIds = ids('lo_id');
  const lo = theoId(loIds.length ? await csdl.query(`SELECT id, han_dung FROM kho_lo WHERE id IN (${dauHoi(loIds)})`, loIds) : []);
  const datCua = p.loai === 'PN' && p.don_id != null ? new Map((await docConLaiDon(csdl, p.don_id)).con_lai.map((d) => [d.nguyen_lieu_id, d.dat])) : null;
  const ds = dong.map((d) => {
    const n = nl.get(Number(d.nguyen_lieu_id));
    const luong = Math.abs(Number(d.so_luong));
    const dat = datCua && datCua.get(Number(d.nguyen_lieu_id));
    return { id: Number(d.id), loai: d.loai, nguyen_lieu_id: n ? Number(d.nguyen_lieu_id) : null, san_pham_id: d.san_pham_id == null ? null : Number(d.san_pham_id),
      ten: n ? n.ten : ten.get(Number(d.san_pham_id)), don_vi: n ? n.don_vi_hien || n.don_vi_luu : 'phần', luong, luong_hien: n ? doiDonVi(luong, n.he_so_doi || 1) : luong,
      don_gia: d.don_gia, han_dung: d.han_dung ?? lo.get(Number(d.lo_id))?.han_dung ?? null, lo_id: d.lo_id == null ? null : Number(d.lo_id),
      cho_mon_id: d.cho_mon_id == null ? null : Number(d.cho_mon_id), ...(d.loai === 'kiem_ke' && { tang: Number(d.so_luong) > 0 }), ...(datCua && { ngoai_don: dat === undefined, lech: dat !== undefined && Math.abs(dat - luong) > SAI_SO }),
      // KHO-IN-2: phiếu nhận in Đơn giá (đ / đơn vị lưu) + Thành tiền làm tròn đồng — số của máy chủ; nhân viên bị gỡ (tinh.KHOA_GIA)
      ...(p.loai === 'PN' && { don_vi_gia: n ? n.don_vi_luu : 'phần', thanh_tien: tongTien([{ so_luong: luong, don_gia: d.don_gia == null ? null : Number(d.don_gia) }]) }) };
  });
  const them = {};
  if (p.loai === 'PN') them.tong_thanh_tien = tongTien(ds.map((d) => ({ so_luong: 1, don_gia: d.thanh_tien })));   // = cộng các dòng in trên giấy; thiếu giá một dòng → null
  if (p.loai === 'DH') {
    them.tong_uoc_tinh = tongTien(ds.map((d) => ({ so_luong: d.luong, don_gia: d.don_gia == null ? null : Number(d.don_gia) })));
    them.can_chu_quan = p.trang_thai === 'cho_duyet' && await dhCanChuQuan(csdl, p.id);
  }
  const conLai = p.loai === 'DH' && p.trang_thai === 'da_duyet' ? (await docConLaiDon(csdl, p.id)).con_lai.map((d) => {
    const n = nl.get(d.nguyen_lieu_id) || {};
    return { ...d, ten: n.ten, don_vi: n.don_vi_hien || n.don_vi_luu, dat_hien: doiDonVi(d.dat, n.he_so_doi || 1), con_lai_hien: doiDonVi(d.con_lai, n.he_so_doi || 1) };
  }) : null;
  return { phieu: { ...p, ...them }, dong: ds, con_lai: conLai, tong: [], theo_mon: [] };
}

/** Danh sách phiếu — lọc loại / trạng thái / ngày tạo (giờ VN). Cũng là nguồn đếm "chờ duyệt". */
async function dsPhieu(csdl, loc, homNay) {
  const dk = [];
  const a = [];
  for (const [cot, gt] of [['p.loai = ?', loc.loai], ['p.trang_thai = ?', loc.trang_thai], ['substr(p.tao_luc, 1, 10) >= ?', loc.tu], ['substr(p.tao_luc, 1, 10) <= ?', loc.den]]) {
    if (gt) { dk.push(cot); a.push(String(gt)); }
  }
  // KHO-3a: một đơn một phiếu bán — mặc định ẩn để phiếu kho khác không bị đẩy khỏi 300 dòng; ?ban_hang=1 chỉ hiện phiếu bán.
  dk.push(String(loc.ban_hang) === '1' ? "p.su_co = 'ban_hang'" : "p.su_co IS NOT 'ban_hang'");
  const ds = await csdl.query(`SELECT p.*,
    (SELECT COUNT(*) FROM kho_phieu_dong d WHERE d.phieu_id = p.id AND d.loai = 'thanh_pham') AS so_mon,
    (SELECT COUNT(*) FROM kho_phieu_dong d WHERE d.phieu_id = p.id AND d.loai = 'ket_qua') AS so_ket_qua,
    (SELECT GROUP_CONCAT(sp.name || ' ×' || printf('%g', d.so_luong), ', ') FROM kho_phieu_dong d JOIN pos_products sp ON sp.id = d.san_pham_id
      WHERE d.phieu_id = p.id AND d.loai = 'thanh_pham') AS mon,
    (SELECT GROUP_CONCAT(DISTINCT COALESCE(l.ten, sp.name)) FROM kho_phieu_dong d LEFT JOIN kho_nguyen_lieu l ON l.id = d.nguyen_lieu_id
      LEFT JOIN pos_products sp ON sp.id = d.san_pham_id WHERE d.phieu_id = p.id AND d.loai IN ('dat', 'nhap', 'phat_sinh', 'kiem_ke')) AS hang
    FROM kho_phieu p ${dk.length ? 'WHERE ' + dk.join(' AND ') : ''} ORDER BY p.id DESC LIMIT 300`, a);
  const ra = [];
  for (const p of ds) {
    const tt = ketQuaPhieu(p, homNay, Number(p.so_ket_qua) >= Number(p.so_mon));
    ra.push({ ...p, ket_qua: tt === 'cho_dien' ? await ketQuaCoChot(csdl, p, tt, (await csdl.query("SELECT san_pham_id FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'thanh_pham'",
      [p.id])).map((x) => Number(x.san_pham_id))) : tt,   // KHO-GON-1 Q12
      can_chu_quan: p.loai === 'DH' && p.trang_thai === 'cho_duyet' && await dhCanChuQuan(csdl, p.id) });
  }
  return { phieu: ra };
}

/** VIEC-DUYET-1: phiếu chờ duyệt GỌN cho hộp Cần duyệt (server/viec/duLieu.js) — cờ DH cần chủ quán cùng hàm nút Duyệt của Kho dùng (dhCanChuQuan).
 *  QUYEN-THEM-2: chỉ phiếu người xem thấy được (CHON — gửi người xem, không gửi ai, hoặc người xem là chủ quán). */
async function dsChoDuyet(csdl, { nguoi, vaiTro }) {
  const ds = await csdl.query(`SELECT id, loai, so_phieu, nguoi_tao, tao_luc, ghi_chu, nguoi_duyet_chon FROM kho_phieu WHERE trang_thai = 'cho_duyet' AND ${CHON}
    ORDER BY id`, [nguoi, vaiTro]);
  for (const p of ds) p.can_chu_quan = p.loai === 'DH' && await dhCanChuQuan(csdl, p.id);
  return ds;
}

/** Tồn kho: nguyên liệu (cờ dưới tối thiểu / âm) + thành phẩm theo lô (cờ hạn). bayGio = getNow(). */
async function docTon(csdl, bayGio) {
  const nl = await csdl.query(`SELECT l.id, l.ten, l.nhom_id, n.ten AS nhom_ten, l.don_vi_luu, l.don_vi_hien, l.he_so_doi, l.gia_nhap, l.ton_toi_thieu,
    l.dang_dung, ${COT_TON_NL} AS ton FROM kho_nguyen_lieu l LEFT JOIN kho_nhom_nguyen_lieu n ON n.id = l.nhom_id ORDER BY l.ten`);
  const sp = await csdl.query(`SELECT p.id AS san_pham_id, p.name AS ten, g.id AS nhom_id, g.ten AS nhom_ten FROM kho_san_pham s
    JOIN pos_products p ON p.id = s.pos_product_id LEFT JOIN pos_nhom_mon g ON g.ma = p.category
    WHERE s.kieu = 'lam_san' OR EXISTS (SELECT 1 FROM kho_lo l WHERE l.san_pham_id = p.id) ORDER BY p.name`);
  const lo = await conLaiTheoLo(csdl, 'l.san_pham_id IS NOT NULL', [], 'han_dung IS NULL, han_dung, id');
  const mocSapHet = hanLo(bayGio, SAP_HET_HAN_NGAY);
  return {
    nguyen_lieu: nl.map((r) => {
      const ton = Number(r.ton);
      return { ...r, ton, ton_hien: doiDonVi(ton, r.he_so_doi || 1), am: ton < -1e-9, duoi_toi_thieu: r.ton_toi_thieu != null && ton < Number(r.ton_toi_thieu) };
    }),
    thanh_pham: sp.map((m) => {
      const cua = lo.filter((l) => Number(l.san_pham_id) === Number(m.san_pham_id))
        .map((l) => ({ id: Number(l.id), con: Number(l.con), han_dung: l.han_dung, han: trangThaiHan(l.han_dung, bayGio, mocSapHet), gia_von: l.gia_von }));
      return { ...m, san_pham_id: Number(m.san_pham_id), ton: cua.reduce((t, l) => t + l.con, 0), lo: cua };
    }),
    nhom_nguyen_lieu: await csdl.query('SELECT id, ten FROM kho_nhom_nguyen_lieu ORDER BY thu_tu, ten'),
    // tên khoá giữ (TonKho.jsx) — nay là nhóm món, chỉ nhóm CÓ thành phẩm (như Pha chế lọc nhomCo — không vẽ tab rỗng)
    nhom_cong_thuc: (await csdl.query('SELECT id, ten FROM pos_nhom_mon ORDER BY thu_tu, id')).filter((g) => sp.some((m) => Number(m.nhom_id) === Number(g.id))),
  };
}

module.exports = {
  LAM_LAI_CON_GIU, docNguyenLieu, cotNguyenLieu, themNguyenLieu, xoaNguyenLieu, docBangCongThuc, docSanPham, luuSanPham,
  demThieu, tenSanPham, hanLo, docDinhMuc, luuDinhMuc, taoPhieuXuat, duyetPhieu, kiemTruocDuyet, tuChoiPhieu, huyPhieu, dhCanChuQuan,
  suaPhieu, ghiKetQua, docPhieu, dsPhieu, dsChoDuyet, docTon, chotCham, COT_TON_NL, docMonLamSan,
  KHOA_HAN_MUC_DAT_HANG, KHOA_HAN_MUC_NOI_BO, DA_DUYET, theoId, dauHoi, conLaiTheoLo, loNguyenLieuXuat, docHanMuc, soPhieuMoi, themPhieu, docConLaiDon, docConLaiNhieuDon, chuoiDon };
