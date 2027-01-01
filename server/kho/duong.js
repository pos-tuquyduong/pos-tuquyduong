/**
 * KHO-1 — đường /api/pos/kho: nhận yêu cầu, kiểm quyền (ở MÁY CHỦ), gọi hàm của tinh.js / duLieu.js / mon.js.
 * KHO-MON-1: bỏ Nhập từ SX (chủ quán chọn A 29.11 — dữ liệu đã nhập giữ nguyên) và nhóm công thức (% lệch theo nhóm món, products.js);
 * lưu món MỘT lần ở POST / PUT /mon (mon.js — quyền từng phần, một giao dịch).
 * Quyền (phiếu I): chủ quán mọi thứ · quản lý thêm / sửa nguyên liệu, nhóm, nhà cung cấp, xem công thức · nhân viên chỉ xem nguyên liệu.
 * KHO-2a: chủ — mọi thứ · quản lý — định mức, tạo + duyệt phiếu, xem giá · nhân viên — Pha chế, tạo phiếu, tồn KHÔNG giá. Đường lạ → 403.
 * KHO-2b: đặt hàng (DH) · nhận hàng (PN) · phát sinh (PS) — mọi vai trò tạo; duyệt / từ chối quản lý (người KHÁC người tạo), đơn vượt hạn mức chỉ chủ quán;
 * sửa / huỷ chỉ chủ quán. Hàm tạo ở nhapHang.js / phatSinh.js. KHO-GON-2 E1: phiếu nhận MỚI cộng kho ngay (ai nhận cũng vậy); duyệt chỉ còn cho phiếu
 * nhận cũ còn chờ + DH / PX / PS.
 * KHO-GON-1: việc hôm nay (mọi vai trò) · mẫu việc, ngưỡng (chủ / quản lý) · số ca, cho quản lý chỉnh tay, mở lại việc (chủ quán) · kiểm kê / bàn giao
 * (mọi vai trò, phiếu KK đã duyệt ngay) · chỉnh tồn tay (chủ quán; quản lý khi công tắc bật) · diễn biến (chủ / quản lý). Tạo PX / PN / PS → ghi diễn biến
 * + tự xong việc trong CÙNG giao dịch (viec.sauTaoPhieu).
 * KHO-GON-2: Pha chế (tối đa theo kho, mẻ — phaChe.js; phiếu xuất thiếu kho → 409 lúc tạo / duyệt) · mẻ ở Sản phẩm (chủ quán) · ảnh hoá đơn phiếu nhận
 * (gắn: người nhận / chủ / quản lý; xem: ai xem được phiếu — anhPhieu.js) · thẻ nguyên liệu (mọi vai trò, chỉ đọc — theNguyenLieu.js).
 * Ghi: trongGiaoDich + loiGhi dùng chung (kho bận → 409 KHO_BAN).
 */
const express = require('express');
const csdl = require('../database');
const { authenticate, checkRole, checkPermission, loiMayChu } = require('../middleware/auth');
const { loiGhi, trongGiaoDich } = require('../routes/wallets');
const { getNow, addDaysToDateString } = require('../utils/helpers');
const tinh = require('./tinh');
const duLieu = require('./duLieu');
const mon = require('./mon');   // KHO-MON-1
const nk = require('../utils/nhatKyCaiDat');   // NHATKY-CAIDAT-1: cài đặt kho (món, công thức, định mức, việc mẫu, ngưỡng, nhóm / NCC)
const cachPha = require('./cachPha');   // HUONG-DAN-PHA-1
const nhapHang = require('./nhapHang');
const phatSinh = require('./phatSinh');
const banHang = require('./banHang');   // KHO-3a
const viec = require('./viec');   // KHO-GON-1
const kiemKe = require('./kiemKe');   // KHO-GON-1
const { docAnhMon, GIOI_HAN_ANH_PHIEU } = require('../utils/anhMon');   // ANH-MON-1 · KHO-GON-2
const { tienMoiDiem } = require('../utils/diemThat');   // DIEM-HESO-3
const phaChe = require('./phaChe');   // KHO-GON-2
const anhPhieu = require('./anhPhieu');   // KHO-GON-2
const theNguyenLieu = require('./theNguyenLieu');   // KHO-GON-2
const quyCach = require('./quyCach');   // KHO-DON-VI-1
const ghiNguyenLieu = require('./ghiNguyenLieu');   // KHO-THE-1
const loNguyenLieu = require('./loNguyenLieu');   // KHO-THE-1
const loDaDung = require('./loDaDung');   // KHO-2c
const anhNguyenLieu = require('./anhNguyenLieu');   // KHO-THE-1
const quyenKho = require('./quyenKho');   // KHO-SUA-LOAT-1
const { tomTat } = require('./tomTat');   // KHO-GON-3
const viecTinh = require('../viec/tinh');   // VIEC-DUYET-1: ai duyệt phiếu kho theo Cài đặt việc
const viecDuLieu = require('../viec/duLieu');
const { xacNhanNguoiDuyet } = require('../utils/xacNhanDuyet');   // QUYEN-THEM-2 F2A: CÙNG hàm PIN của /viec/yeu-cau/:id/duyet

const router = express.Router();
const QUAN_LY = checkRole('owner', 'manager');
const CHU_QUAN = checkRole('owner');
const VAI_QUAN_LY = ['owner', 'manager'];
const NHAN_VIEN = checkRole(...VAI_QUAN_LY, 'staff');

router.use(authenticate, (req, res, next) => {
  const hong = csdl.layNangCapHong();
  if (hong) return res.status(503).json({ error: `Nâng cấp dữ liệu hỏng (${hong}) — báo người làm kỹ thuật`, code: 'NANG_CAP_HONG' });
  next();
});

const tenTrung = (res) => res.status(409).json({ error: 'Tên này đã có — chọn tên khác', code: 'TEN_TRUNG' });
const loiGhiKho = (res, e) => (tinh.laTrungKhoa(e) ? tenTrung(res) : loiGhi(res, e));
const doc = (lay) => async (req, res) => {
  try { res.json(await lay(req)); } catch (e) { loiMayChu(res, e, 'đọc kho'); }   // KHO-CHAM-1: kho mất kết nối / quá hạn → 503
};

// ── Nguyên liệu ──
// Giá nhập (giá vốn) chỉ cho chủ quán / quản lý — danh sách CHO PHÉP, cùng khuôn checkRole (vai trò lạ cũng không thấy).
router.get('/nguyen-lieu', doc(async (req) => {   // KHO-DON-VI-1: quy cách (cả cái đã tắt) + tên còn thêm được — chỉ người sửa được
  const r = await duLieu.docNguyenLieu(csdl, anGia(req));
  const duocSua = await quyenKho.co(csdl, req.user.role, quyenKho.SUA_NGUYEN_LIEU);   // KHO-SUA-LOAT-1: màn ẩn / hiện nút sửa theo ĐÚNG luật máy chủ
  return anGia(req) ? { ...r, duoc_sua: duocSua } : { ...r, ...(await quyCach.choManNguyenLieu(csdl, r.nguyen_lieu)), duoc_sua: duocSua };
}));

/** Ghi một giao dịch: lam(tx, luc) trả { loi } (rollback) hoặc dữ liệu trả về; trùng tên → 409 TEN_TRUNG. */
/** `nkCua` (tuỳ chọn): { cua, man, chup } hoặc hàm (req) → như vậy — ghi Nhật ký Cài đặt trong CÙNG giao dịch. Không có = như cũ (cửa thao tác kho). */
const quaGiaoDich = (req, nkCua, lam) => (nkCua ? nk.ghi(req, typeof nkCua === 'function' ? nkCua(req) : nkCua, lam) : trongGiaoDich(lam));
const ghiKho = (lam, nkCua = null) => async (req, res) => {
  try {
    const kq = await quaGiaoDich(req, nkCua, async (tx) => { const r = await lam(req, tx, getNow()); return r.loi ? { ...r, huy: true } : r; });
    if (kq.loi) return res.status(kq.loi[0]).json(kq.loi[1]);
    res.json({ success: true, ...kq });
  } catch (e) { loiGhiKho(res, e); }
};
// KHO-THE-1 A1: thêm nguyên liệu + "đang có sẵn" (phiếu nhận) MỘT giao dịch — không hỏi lý do, mọi quản lý (chủ quán chốt 02.12 điểm 4).
router.post('/nguyen-lieu', QUAN_LY, ghiKho((req, tx, luc) => ghiNguyenLieu.tao(tx, req.body || {}, { nguoi: req.user.username, luc })));

// KHO-SUA-LOAT-1: MỌI lần sửa / xoá nguyên liệu và nhà cung cấp qua ghiNguyenLieu.sua / .xoa (quyền kho_sua_nguyen_lieu + lý do + nhật ký, trong hàm).
// Sửa loạt: { thay_doi: [{ id, <trường>: { cu, moi } }], ly_do } · sửa một (thẻ / màn NCC): /:id với { thay_doi: { <trường>: { cu, moi } }, ly_do }.
const ai = (req, luc) => ({ nguoi: req.user.username, vaiTro: req.user.role, luc, lyDo: req.body?.ly_do });
const motDong = (req) => [{ ...(req.body?.thay_doi && typeof req.body.thay_doi === 'object' && !Array.isArray(req.body.thay_doi) ? req.body.thay_doi : {}),
  id: Number(req.params.id) }];
const suaQua = (doiTuong, mot) => ghiKho((req, tx, luc) => ghiNguyenLieu.sua(tx, { doiTuong, ...ai(req, luc), thayDoi: mot ? motDong(req) : req.body?.thay_doi }));
const xoaQua = (doiTuong) => ghiKho((req, tx, luc) => ghiNguyenLieu.xoa(tx, { doiTuong, id: Number(req.params.id), ...ai(req, luc) }));
const nhatKyQua = (doiTuong) => doc((req) => ghiNguyenLieu.nhatKy(csdl, doiTuong, Number(req.params.id), { anGia: anGia(req), truoc: req.query.truoc || null }));
// KHO-SUA-LOAT-2: thân có `chinh_ton` (cột "Đang có") → chỉnh tồn (quyền kho_chinh_tay + lý do) rồi ô thông tin, CÙNG giao dịch; không có → y như KHO-SUA-LOAT-1.
router.put('/nguyen-lieu', QUAN_LY, ghiKho(async (req, tx, luc) => {
  const b = req.body || {};
  if (b.chinh_ton == null) return ghiNguyenLieu.sua(tx, { doiTuong: 'nguyen_lieu', ...ai(req, luc), thayDoi: b.thay_doi });
  if (!(await duocChinhTay(tx, req))) return CHUA_CHO_CHINH_TAY;
  const ld = ghiNguyenLieu.kiemLyDo(b.ly_do);   // CÙNG luật lý do với ô thông tin
  if (ld.loi) return ld;
  const t = await kiemKe.chinhTayLoat(tx, { dong: b.chinh_ton, moc: b.moc, mocLuc: b.moc_luc, nguoi: req.user.username, luc, maGui: maGuiCua(req), lyDo: ld.lyDo });
  if (t.loi || t.da_co || b.thay_doi == null || (Array.isArray(b.thay_doi) && !b.thay_doi.length)) return t;   // sai dạng → sua trả 400 như đường cũ
  const s = await ghiNguyenLieu.sua(tx, { doiTuong: 'nguyen_lieu', ...ai(req, luc), thayDoi: b.thay_doi });
  return s.loi ? s : { ...s, ...t };
}));
router.put('/nguyen-lieu/:id', QUAN_LY, suaQua('nguyen_lieu', true));
router.delete('/nguyen-lieu/:id', QUAN_LY, xoaQua('nguyen_lieu'));
router.get('/nguyen-lieu/:id/nhat-ky', NHAN_VIEN, nhatKyQua('nguyen_lieu'));   // D2: nhân viên xem được thẻ — dòng giá bị bỏ (anGia)
router.get('/nha-cung-cap', QUAN_LY, doc(async (req) => ({ nha_cung_cap: await ghiNguyenLieu.dsNhaCungCap(csdl),   // E1: kèm số nguyên liệu hay mua, số lô đã nhập
  duoc_sua: await quyenKho.co(csdl, req.user.role, quyenKho.SUA_NGUYEN_LIEU) })));
router.put('/nha-cung-cap/:id', QUAN_LY, suaQua('nha_cung_cap', true));
router.delete('/nha-cung-cap/:id', QUAN_LY, xoaQua('nha_cung_cap'));
router.get('/nha-cung-cap/:id/nhat-ky', QUAN_LY, nhatKyQua('nha_cung_cap'));

router.use(require('./duongQuyCach')(loiGhiKho));   // KHO-DON-VI-1: /quy-cach (chủ quán / quản lý)
router.use(require('./duongHaoHut')(loiGhiKho));   // HAO-HUT-1: /hao-hut (đổi % chỉ chủ quán; xem: chủ / quản lý)
router.use(require('./duongLamLai')(loiGhiKho));   // LAM-LAI-1: /lam-lai (mọi nhân viên quầy)
router.use(require('./duongThe')(loiGhi));   // KHO-THE-1: ảnh nguyên liệu, trạng thái món

// ── Nhóm nguyên liệu, nhà cung cấp: cùng một khuôn THÊM; SỬA chỉ còn nhóm (nhà cung cấp sửa qua ghiNguyenLieu.sua ở trên — KHO-SUA-LOAT-1 E2) ──
for (const [duong, bang, cot] of [['nhom', 'kho_nhom_nguyen_lieu', ['ten', 'thu_tu']], ['nha-cung-cap', 'kho_nha_cung_cap', ['ten', 'sdt', 'ghi_chu', 'dang_dung']]]) {
  const nkBang = (id) => ({ cua: bang, man: duong === 'nhom' ? 'Kho › Nhóm nguyên liệu' : 'Kho › Nhà cung cấp', chup: (tx, kq) => ((id ?? kq?.id) == null || kq?.da_co ? {}
    : nk.chupDong(tx, `SELECT '${duong}:' || id AS _id, ten AS _ten, ${cot.join(', ')} FROM ${bang} WHERE id = ?`, [Number(id ?? kq.id)])) });
  const giaTri = (b) => cot.map((c) => (c === 'ten' ? String(b.ten ?? '').trim() : b[c] ?? (c === 'dang_dung' ? 1 : c === 'thu_tu' ? 0 : null)));
  // KHO-THE-1 B3 / B4: tên trùng KHÔNG DẤU, không hoa → trả dòng có sẵn (da_co), không thêm dòng thứ hai
  router.post(`/${duong}`, QUAN_LY, (req, res, next) => (giaTri(req.body || {})[0] ? next() : res.status(400).json({ error: 'Chưa nhập tên', code: 'THIEU_TEN' })),
    ghiKho(async (req, tx) => {
      const v = giaTri(req.body || {});
      const co = await ghiNguyenLieu.timTrung(tx, bang, v[0]);
      if (co) return { id: co, da_co: true };
      return { id: Number((await tx.run(`INSERT INTO ${bang} (${cot.join(', ')}) VALUES (${cot.map(() => '?').join(', ')})`, v)).lastInsertRowid) };
    }, () => nkBang(null)));
  if (duong === 'nhom') router.put(`/${duong}/:id`, QUAN_LY, async (req, res) => {
    const v = giaTri(req.body || {});
    if (!v[0]) return res.status(400).json({ error: 'Chưa nhập tên', code: 'THIEU_TEN' });
    try {
      // KHO-THE-1 B3/B4 (vòng soát 1–2): đổi tên không được trùng không dấu với dòng KHÁC; giữ tên (dữ liệu cũ đã trùng) thì vẫn sửa được SĐT
      if (await ghiNguyenLieu.trungKhac(csdl, bang, v[0], Number(req.params.id))) return tenTrung(res);
      const kq = await nk.ghi(req, nkBang(Number(req.params.id)), (tx) => tx.run(`UPDATE ${bang} SET ${cot.map((c) => c + ' = ?').join(', ')} WHERE id = ?`, [...v, Number(req.params.id)]));
      if (!kq.changes) return res.status(404).json({ error: 'Không thấy', code: 'KHONG_THAY' });
      res.json({ success: true });
    } catch (e) { loiGhiKho(res, e); }
  });
}

// ── Sản phẩm & công thức ──
// ANH-MON-1: kèm đường dẫn ảnh từng món (màn Sản phẩm hiện / tải / xoá ảnh)
// DIEM-HESO-3: tien_moi_diem = "Bao nhiêu tiền = 1 điểm" đang cài (CÙNG hàm tienMoiDiem với lúc bán: tích điểm đúng 'true' + số ≥ 1) — màn Món hiện
// dòng tính sẵn; quán tắt tích điểm / số sai / thiếu → null (màn không hiện dòng)
router.get('/san-pham', QUAN_LY, doc(async () => {
  const [kq, anh, donVi, caiDat] = await Promise.all([duLieu.docSanPham(csdl), docAnhMon(csdl), mon.docDonViBan(csdl),
    csdl.query("SELECT key, value FROM pos_settings WHERE key IN ('loyalty_enabled', 'loyalty_earn_per_amount')")]);
  return { ...kq, don_vi_ban: donVi, tien_moi_diem: tienMoiDiem(Object.fromEntries(caiDat.map((r) => [r.key, r.value]))), san_pham: kq.san_pham.map((p) => ({ ...p, anh: anh.get(p.id) ?? null })) };
}));

/** Triển khai công thức ra nguyên liệu cho N phần (tinh.trienKhai). `dong` = công thức ĐANG SỬA (chưa lưu) — KHO-MON-1 C6; không có = công thức đã lưu. */
async function traTrienKhai(res, spId, soPhan, dong) {
  if (!(soPhan > 0)) return res.status(400).json({ error: 'Số phần phải lớn hơn 0', code: 'SO_PHAN_SAI' });
  try {
    let bang = await duLieu.docBangCongThuc(csdl);
    if (dong) {
      const vong = await mon.kiemVong(csdl, spId, dong);
      if (vong) return res.status(vong.loi[0]).json(vong.loi[1]);
      bang = { ...bang, [spId]: dong.map((d) => (d.nguyen_lieu_id ? { nguyen_lieu_id: d.nguyen_lieu_id, luong: d.luong } : { thanh_phan_id: d.thanh_phan_id, luong: d.luong })) };
    }
    const kq = tinh.trienKhai({ goc: spId, bang }, soPhan);
    const nl = new Map((await csdl.query('SELECT id, ten, don_vi_luu, don_vi_hien, he_so_doi FROM kho_nguyen_lieu')).map((r) => [Number(r.id), r]));
    res.json({ nguyen_lieu: kq.map((d) => { const n = nl.get(d.nguyen_lieu_id) || {}; return { ...n, ...d, luong_hien: tinh.doiDonVi(d.luong, n.he_so_doi || 1) }; }) });
  } catch (e) { loiMayChu(res, e, 'triển khai công thức'); }
}
router.get('/san-pham/:id/trien-khai', QUAN_LY, (req, res) => traTrienKhai(res, Number(req.params.id), Number(req.query.so_phan)));
router.post('/san-pham/:id/trien-khai', QUAN_LY, (req, res) => {
  const ct = req.body?.cong_thuc;
  const dong = ct === undefined ? null : mon.docDong(ct);
  if (ct !== undefined && !dong) return res.status(400).json({ error: 'Dòng công thức sai', code: 'DONG_CONG_THUC_SAI' });
  return traTrienKhai(res, Number(req.params.id), Number(req.body?.so_phan), dong);
});

/** PUT /san-pham/:id — công thức kho của món (chỉ chủ quán). Luật ở mon.js (kiemCongThuc / ghiCongThuc) — đường gộp /mon dùng CÙNG hàm. */
router.put('/san-pham/:id', CHU_QUAN, async (req, res) => {
  const k = mon.kiemCongThuc(req.body || {});
  if (k.loi) return res.status(k.loi[0]).json(k.loi[1]);
  try {
    const id = Number(req.params.id);
    const kq = await nk.ghi(req, { cua: 'cong_thuc', man: 'Kho › Công thức', chup: (tx) => mon.chupCongThuc(tx, id) }, (tx) => mon.ghiCongThuc(tx, id, k.ct));
    if (kq.loi) return res.status(kq.loi[0]).json(kq.loi[1]);
    res.json({ success: true });
  } catch (e) { loiGhi(res, e); }
});

// ── KHO-MON-1 C2: lưu món MỘT lần — tên, nhóm, giá (hàm giá), bán theo, đang bán, topping, ghi chú, công thức, hạn, mẻ, cho bán khi thiếu.
// Cổng sua_mon_gia như sửa món (QUYEN-RA-1 tách khỏi manage_settings); phần công thức chỉ chủ quán (403 CHI_CHU_QUAN TRƯỚC khi mở giao dịch — không ghi phần nào). Ảnh giữ đường riêng.
const QUYEN_MON = checkPermission('sua_mon_gia');
const luuMon = (taoMoi) => async (req, res) => {
  const p = mon.kiemLuuMon(req.body || {}, req.user.role, taoMoi);
  if (p.loi) return res.status(p.loi[0]).json(p.loi[1]);
  try {
    const id = taoMoi ? null : Number(req.params.id);
    const kq = await nk.ghi(req, mon.nkMon('mon', 'Kho › Món & công thức', id), (tx) => mon.ghiLuuMon(tx, id, p, req.user.username));
    if (kq.loi) return res.status(kq.loi[0]).json(kq.loi[1]);
    res.json({ success: true, id: kq.id });
  } catch (e) { if (!nk.traLoi(res, e)) loiGhiKho(res, e); }
};
// HUONG-DAN-PHA-1: xem nhanh cách pha — mọi vai trò kho đọc được (chỉ đọc; sửa đi qua PUT /mon/:id ở trên, cổng sua_mon_gia)
router.get('/cach-pha', NHAN_VIEN, doc(() => cachPha.docTatCa(csdl)));
router.post('/mon', QUYEN_MON, luuMon(true));
router.put('/mon/:id', (req, res, next) => (/^\d+$/.test(req.params.id) ? next() : next('route')), QUYEN_MON, nk.choKhoiPhuc('mon'), luuMon(false));

// ═════════════════════════════ KHO-2a — pha chế · phiếu xuất · tồn ═════════════════════════════
const anGia = (req) => !VAI_QUAN_LY.includes(req.user.role);
const traVe = (req, res, obj) => res.json(anGia(req) ? tinh.boGia(obj) : obj);
const thieuLyDo = (res) => res.status(400).json({ error: 'Cần ghi lý do', code: 'THIEU_LY_DO' });
const lyDoCua = (req) => String(req.body?.ly_do ?? '').trim();

/** [{ san_pham_id, so_phan }] hợp lệ (số phần > 0, không trùng món) hoặc null. */
function monHopLe(ds) {
  if (!Array.isArray(ds) || !ds.length) return null;
  const mon = ds.map((m) => ({ san_pham_id: Number(m?.san_pham_id), so_phan: Number(m?.so_phan) }));
  const dung = mon.every((m) => m.san_pham_id > 0 && m.so_phan > 0 && Number.isFinite(m.so_phan)) && new Set(mon.map((m) => m.san_pham_id)).size === mon.length;
  return dung ? mon : null;
}
const LOI_SO_PHAN = { error: 'Chọn ít nhất một món, số phần lớn hơn 0', code: 'SO_PHAN_SAI' };
const soPhanSai = (res) => res.status(400).json(LOI_SO_PHAN);

async function traPhieu(req, res, id, them = {}) {
  const p = await duLieu.docPhieu(csdl, id, getNow().slice(0, 10));
  if (!p) return res.status(404).json({ error: 'Không thấy phiếu', code: 'KHONG_THAY' });
  await loNguyenLieu.ganSoLo(csdl, [...(p.dong || []), ...(p.tong || []).flatMap((t) => t.lo || [])]);   // KHO-THE-1 A5: "Lô số" trên phiếu xem / in · KHO-IN-2: lô đã trừ của phiếu xuất
  // KHO-IN-2: người duyệt là chủ / quản lý? — tờ in chỉ in tên vào ô Quản lý khi đúng vậy (nhân viên tự duyệt phiếu nhận → ô trống ký tay)
  const vaiDuyet = p.phieu.nguoi_duyet && (await csdl.queryOne('SELECT role FROM pos_users WHERE username = ?', [p.phieu.nguoi_duyet]))?.role;
  p.phieu.duyet_quan_ly = VAI_QUAN_LY.includes(vaiDuyet);
  traVe(req, res, { ...p, anh: await anhPhieu.dsAnh(csdl, id), phan_da_dung: await loDaDung.tomTat(csdl, id), ...them });   // KHO-GON-2 B4: ảnh (không byte) · KHO-2c: phần lô đã dùng (rỗng = lô chưa ai dùng)
}

/**
 * Đường ghi phiếu: lam(req, tx, luc) trả { loi } (rollback, trả lỗi) hoặc { id, ...them } (trả phiếu đầy đủ).
 * khiTrung(req): đụng khoá duy nhất → id phiếu đã có (bấm hai lần) hoặc null.
 */
const ghiPhieu = (lam, khiTrung) => async (req, res) => {
  try {
    const luc = getNow();
    const kq = await trongGiaoDich(async (tx) => { const r = await lam(req, tx, luc); return r.loi ? { ...r, huy: true } : r; });
    if (kq.loi) return res.status(kq.loi[0]).json(kq.loi[1]);
    const { id, ...them } = kq;
    await traPhieu(req, res, id, them);
  } catch (e) {
    const id = khiTrung && tinh.laTrungKhoa(e) ? await khiTrung(req).catch(() => null) : null;
    if (id) return traPhieu(req, res, id).catch((e2) => loiGhi(res, e2));
    loiGhi(res, e);
  }
};

router.get('/pha-che', NHAN_VIEN, doc((req) => {
  const luc = getNow();
  const homNay = luc.slice(0, 10);
  if (req.query.ngay !== 'ngay_mai') return phaChe.docPhaChe(csdl, homNay, luc).then((r) => (anGia(req) ? tinh.boGia(r) : r));
  const mai = addDaysToDateString(homNay, 1);
  return phaChe.docPhaChe(csdl, mai, mai + 'T00:00:00').then((r) => (anGia(req) ? tinh.boGia(r) : r));   // "cho ngày mai": lô còn hạn lúc 00:00 ngày mai
}));

router.get('/dinh-muc', QUAN_LY, doc(() => duLieu.docDinhMuc(csdl)));

router.put('/dinh-muc', QUAN_LY, async (req, res) => {
  const spId = Number(req.body?.san_pham_id);
  const dong = Array.isArray(req.body?.dinh_muc) ? req.body.dinh_muc.map((d) => ({ thu: d?.thu == null || d.thu === '' ? null : Number(d.thu), so_luong: Number(d?.so_luong) })) : null;
  if (!(spId > 0) || !dong || dong.some((d) => (d.thu !== null && !(Number.isInteger(d.thu) && d.thu >= 0 && d.thu <= 6)) || !(d.so_luong >= 0) || !Number.isFinite(d.so_luong))
    || new Set(dong.map((d) => d.thu)).size !== dong.length) {
    return res.status(400).json({ error: 'Định mức sai: mỗi thứ (0–6 hoặc mọi ngày) một dòng, số phần ≥ 0', code: 'DINH_MUC_SAI' });
  }
  try {
    const kq = await nk.ghi(req, { cua: 'dinh_muc', man: 'Kho › Mức cần giữ', chup: (tx) => nk.chupDong(tx, `SELECT 'dinh_muc:' || ? AS _id,
      'Định mức ' || COALESCE((SELECT name FROM pos_products WHERE id = ?), ?) AS _ten,
      (SELECT json_group_array(json_array(d.thu, d.so_luong)) FROM (SELECT * FROM kho_dinh_muc WHERE san_pham_id = ? ORDER BY thu) d) AS dinh_muc`, [spId, spId, spId, spId]) },
    async (tx) => {
      if (await duLieu.demThieu(tx, 'pos_products', [spId])) return { huy: true };
      await duLieu.luuDinhMuc(tx, spId, dong);
      return {};
    });
    if (kq.huy) return res.status(404).json({ error: 'Không thấy món', code: 'KHONG_THAY' });
    res.json({ success: true });
  } catch (e) { loiGhi(res, e); }
});

// Nhân viên tạo → chờ duyệt (trừ khi có quyền kho_xuat_khong_duyet — "Ai được làm gì"); chủ quán → tự duyệt; quản lý → tự duyệt, riêng PS / ĐH theo Cài đặt việc (A-CQ, xem nguoiCua). Cùng ma_gui (bấm hai lần) → trả phiếu đã tạo.
const maGuiCua = (req) => (req.body?.ma_gui ? String(req.body.ma_gui).slice(0, 80) : null);
const timMaGui = async (req) => (maGuiCua(req) ? Number((await csdl.queryOne('SELECT id FROM kho_phieu WHERE ma_gui = ?', [maGuiCua(req)]))?.id) || null : null);
/**
 * QUYEN-THEM-2 (chủ quán duyệt 24.12) — phiếu vừa tạo mà CHỜ DUYỆT → gắn ĐÚNG MỘT người duyệt (kho_phieu.nguoi_duyet_chon), cùng giao dịch tạo, bằng
 * viecDuLieu.chonNguoiDuyet(phieu_kho) — CÙNG hàm của xin in / xin việc / xin huỷ (danh sách chủ quán đầu, trừ người tạo, theo Cài đặt việc; không gửi →
 * chủ quán; chọn sai → 400 NGUOI_DUYET_SAI). Thêm riêng của phiếu kho: đơn đặt hàng vượt hạn mức → chỉ chủ quán (chọn quản lý = 400); màn mới gửi
 * `hoi_nguoi_duyet: 1`: chưa chọn mà có hơn một người duyệt được → 409 CAN_CHON_NGUOI_DUYET (giao dịch rollback, chưa ghi gì) để màn hỏi rồi gửi lại cùng
 * ma_gui. Phiếu tự duyệt / sửa phiếu không qua đây.
 */
async function ganNguoiDuyet(req, tx, id) {
  const p = await tx.queryOne('SELECT loai, trang_thai FROM kho_phieu WHERE id = ?', [id]);
  if (p?.trang_thai !== 'cho_duyet') return null;
  const chiChu = p.loai === 'DH' && await duLieu.dhCanChuQuan(tx, id);
  const muon = req.body?.nguoi_duyet;
  const nd = await viecDuLieu.chonNguoiDuyet(tx, 'phieu_kho', req.user.username, muon);
  if (nd.loi) return { loi: [nd.loi[0], { error: nd.loi[2], code: nd.loi[1] }] };   // khuôn lỗi viec → khuôn lỗi kho
  if (muon == null && req.body?.hoi_nguoi_duyet && !chiChu && nd.ds.length > 1) {
    return { loi: [409, { error: 'Chọn người duyệt phiếu này', code: 'CAN_CHON_NGUOI_DUYET' }] };
  }
  if (chiChu && nd.chon.role !== 'owner') return { loi: [400, { error: 'Đơn vượt hạn mức đặt hàng — chỉ chủ quán duyệt', code: 'NGUOI_DUYET_SAI' }] };
  await tx.run('UPDATE kho_phieu SET nguoi_duyet_chon = ? WHERE id = ?', [nd.chon.username, id]);
  return null;
}
/** KHO-GON-1: tạo phiếu xong (không lỗi) → diễn biến + tự xong việc, cùng giao dịch (bấm hai lần: lần sau rollback, không ghi đôi). QUYEN-THEM-2: + người duyệt. */
const kemDienBien = async (req, tx, luc, r) => {
  if (r.loi) return r;
  const l = await ganNguoiDuyet(req, tx, r.id);
  if (l) return l;
  await viec.sauTaoPhieu(tx, r.id, req.user.username, luc);
  return r;
};
router.post('/phieu-xuat', NHAN_VIEN, (req, res, next) => (monHopLe(req.body?.mon) ? next() : soPhanSai(res)), ghiPhieu(async (req, tx, luc) => kemDienBien(req, tx, luc,
  await duLieu.taoPhieuXuat(tx, { mon: monHopLe(req.body.mon), nguoi: req.user.username, maGui: maGuiCua(req), luc, lucLam: luc,
    tuDuyet: VAI_QUAN_LY.includes(req.user.role) || await quyenKho.co(tx, req.user.role, quyenKho.XUAT_KHONG_DUYET), chanThieu: true })), timMaGui));   // KHO-GON-2 Q1 · KHO-SUA-LOAT-1 B2

// ── KHO-2b: đặt hàng · nhận hàng · phát sinh. THAN: thân yêu cầu → đối số hàm tạo — MỘT chỗ cho tạo và sửa. ──
const soId = (x) => (Number(x) > 0 ? Number(x) : null);
const chuHoacNull = (x) => String(x ?? '').trim() || null;
const THAN = {
  DH: (b) => ({ mon: b.mon ?? [], nguyenLieu: b.nguyen_lieu ?? [], nccId: soId(b.nha_cung_cap_id), ghiChu: chuHoacNull(b.ghi_chu) }),
  PN: (b) => ({ donId: soId(b.don_id), dong: b.dong, nccId: soId(b.nha_cung_cap_id), ghiChu: chuHoacNull(b.ghi_chu) }),
  PS: (b) => ({ suCo: b.su_co, muc: b.muc, ghiChu: chuHoacNull(b.ghi_chu) }),
};
const TAO = { DH: nhapHang.taoDatHang, PN: nhapHang.taoPhieuNhan, PS: phatSinh.taoPhatSinh };
// VIEC-DUYET-1 A-CQ: `quanLy` = vai trò này được TỰ DUYỆT phiếu PS / DH lúc tạo — CÙNG vị từ với nút Duyệt và hộp Cần duyệt (viec/tinh.js duocDuyet theo
// Cài đặt việc › Phiếu kho): chủ quán luôn; quản lý chỉ khi "Quản lý hoặc chủ quán". "Chỉ chủ quán" → quản lý tạo phiếu như người KHÔNG có quyền tự duyệt:
// vaiTro null (phatSinh: quyenKho.co(null) = sai — nếu để 'manager' thì "xuất kho quản lý luôn tự duyệt" vẫn lọt; nhapHang: không phải chủ / quản lý) → phiếu chờ chủ quán.
const nguoiCua = async (req, tx, luc) => {
  const duoc = viecTinh.duocDuyet(req.user.role, req.user.role === 'manager' ? (await viecDuLieu.docCaiDat(tx)).phieu_kho : null);   // chỉ quản lý mới phụ thuộc Cài đặt việc
  return { nguoi: req.user.username, vaiTro: req.user.role === 'manager' && !duoc ? null : req.user.role, quanLy: duoc, maGui: maGuiCua(req), luc };
};
for (const [duong, loai] of [['phieu-dat', 'DH'], ['phieu-nhan', 'PN'], ['phieu-phat-sinh', 'PS']]) {
  router.post(`/${duong}`, NHAN_VIEN, ghiPhieu(async (req, tx, luc) => kemDienBien(req, tx, luc,
    await TAO[loai](tx, { ...THAN[loai](req.body || {}), ...(await nguoiCua(req, tx, luc)) })), timMaGui));
}
// KHO-DON-VI-1: mục nguyên liệu (cả lô nguyên liệu) kèm don_vi_chon — thành phẩm / món không có
const kemDonVi = (ds, layId) => (r) => quyCach.ganDonVi(csdl, r[ds], layId).then(() => r);
router.get('/goi-y-nhap', NHAN_VIEN, doc((req) => nhapHang.goiYNhap(csdl, getNow()).then(kemDonVi('nguyen_lieu', (n) => n.id)).then((r) => (anGia(req) ? tinh.boGia(r) : r))));
router.get('/phat-sinh/goi-y', NHAN_VIEN, doc((req) => phatSinh.goiY(csdl, String(req.query.su_co || ''), getNow()).then(kemDonVi('muc'))
  .then((r) => (anGia(req) ? tinh.boGia(r) : r))));

router.get('/phieu', NHAN_VIEN, doc((req) => duLieu.dsPhieu(csdl, req.query, getNow().slice(0, 10)).then((r) => (anGia(req) ? tinh.boGia(r) : r))));

router.get('/phieu/:id', NHAN_VIEN, async (req, res) => {
  try { await traPhieu(req, res, Number(req.params.id)); } catch (e) { loiMayChu(res, e, 'đọc phiếu'); }
});

// In: chỉ đếm lần in (lần ≥ 2 in "IN LẠI · LẦN n"). Máy in lỗi không đụng sổ — giấy in ở máy khách.
router.post('/phieu/:id/in', NHAN_VIEN, ghiPhieu(async (req, tx) => {
  const id = Number(req.params.id);
  const kq = await tx.run("UPDATE kho_phieu SET so_lan_in = so_lan_in + 1 WHERE id = ? AND trang_thai = 'da_duyet'", [id]);
  return kq.changes ? { id } : { loi: [404, { error: 'Không thấy phiếu đã duyệt', code: 'KHONG_THAY' }] };
}));

// VIEC-DUYET-1 (Q9): Cài đặt việc "Phiếu kho → Chỉ chủ quán" chặn quản lý duyệt / từ chối phiếu CHỜ (cùng route hộp Cần duyệt gọi). Mặc định như cũ.
// Phiếu tạo ra đã tự duyệt không qua đây: PS / DH theo CÙNG Cài đặt việc ngay lúc tạo (A-CQ — nguoiCua ở trên); PX của quản lý giữ luật kho 27.11 (phiếu A-CQ không nêu PX).
const theoCaiDatViec = async (req, res, next) => {
  try {
    if (viecTinh.duocDuyet(req.user.role, (await viecDuLieu.docCaiDat(csdl)).phieu_kho)) return next();
    return res.status(403).json({ error: 'Phiếu kho chỉ chủ quán duyệt (Việc › Cài đặt việc)', code: 'CAN_CHU_QUAN' });
  } catch (e) { return loiGhi(res, e); }
};

// QUYEN-THEM-2 F2A (chủ quán chốt 26.12): duyệt phiếu kho hỏi PIN như duyệt huỷ đơn — chủ quán `pin` (PIN chủ quán), quản lý `pin_duyet` (PIN duyệt 6 số):
// CÙNG hàm xacNhanNguoiDuyet + bộ đếm sai của /viec/yeu-cau/:id/duyet (ghi NGOÀI giao dịch). Kiểm phiếu TRƯỚC PIN (không tốn lượt gõ); duyetPhieu kiểm lại
// trong giao dịch (CÙNG hàm). Thẻ Việc › Cần duyệt và nút Duyệt trong phiếu đều gọi cửa này. Tạo phiếu tự duyệt, từ chối: không hỏi PIN. Riêng chủ quán SỬA phiếu
// xuất đang chờ (/phieu/:id/sua: huỷ + phiếu thay thế tự duyệt) không qua cửa này — không hỏi PIN như mọi lần sửa (Phát hiện lượt 3, chờ chủ quán quyết).
const pinDuyet = async (req, res, next) => {
  try {
    const truoc = await duLieu.kiemTruocDuyet(csdl, Number(req.params.id), req.user.username, req.user.role);
    if (truoc) return res.status(truoc.loi[0]).json(truoc.loi[1]);
    const sai = await xacNhanNguoiDuyet(req.user, req.body);
    return sai ? res.status(sai[0]).json({ error: sai[2], code: sai[1] }) : next();
  } catch (e) { return loiGhi(res, e); }
};

router.post('/phieu/:id/duyet', QUAN_LY, theoCaiDatViec, pinDuyet, ghiPhieu(async (req, tx, luc) => {
  const r = await duLieu.duyetPhieu(tx, Number(req.params.id), req.user.username, luc, req.user.role);
  return r.loi ? r : { id: Number(req.params.id) };
}));

router.post('/phieu/:id/tu-choi', QUAN_LY, theoCaiDatViec, (req, res, next) => (lyDoCua(req) ? next() : thieuLyDo(res)), ghiPhieu(async (req, tx, luc) => {
  const r = await duLieu.tuChoiPhieu(tx, Number(req.params.id), req.user.username, lyDoCua(req), luc, req.user.role);
  if (!r.loi) await viec.canhBaoSauChot(tx, Number(req.params.id), req.user.username, luc);   // KHO-GON-1 Q4
  return r.loi ? r : { id: Number(req.params.id) };
}));

router.post('/phieu/:id/ket-qua', NHAN_VIEN, (req, res, next) => {
  const soThuc = req.body?.so_thuc;
  if (!(Number(req.body?.san_pham_id) > 0) || (soThuc != null && soThuc !== '' && !(Number(soThuc) >= 0))) {
    return res.status(400).json({ error: 'Số thực ra phải ≥ 0', code: 'SO_PHAN_SAI' });
  }
  next();
}, ghiPhieu(async (req, tx, luc) => {
  const id = Number(req.params.id);
  const soThuc = req.body.so_thuc == null || req.body.so_thuc === '' ? null : Number(req.body.so_thuc);
  const r = await duLieu.ghiKetQua(tx, { phieuId: id, spId: Number(req.body.san_pham_id), soThuc, ghiChu: String(req.body.ghi_chu ?? '').trim() || null,
    nguoi: req.user.username, luc });
  return r.loi ? r : { id, lech: r.lech };
}));

/** KHO-THE-1 1A: phiếu nhận vừa huỷ (huỷ / sửa) → giá nhập + hạn của MỌI nguyên liệu trên phiếu đó theo lô nhận mới nhất còn lại (cùng giao dịch). */
const capNhatGiaPhieu = async (tx, phieuId) => loNguyenLieu.capNhatGiaHan(tx,
  (await tx.query("SELECT nguyen_lieu_id FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'nhap'", [phieuId])).map((d) => Number(d.nguyen_lieu_id)));
router.post('/phieu/:id/huy', CHU_QUAN, (req, res, next) => (lyDoCua(req) ? next() : thieuLyDo(res)), ghiPhieu(async (req, tx, luc) => {
  const r = await duLieu.huyPhieu(tx, Number(req.params.id), lyDoCua(req), req.user.username, luc);
  if (!r.loi) await capNhatGiaPhieu(tx, Number(req.params.id));   // KHO-THE-1 1A: huỷ phiếu nhận → giá nhập / hạn theo lô nhận mới nhất CÒN lại
  if (!r.loi) await viec.canhBaoSauChot(tx, Number(req.params.id), req.user.username, luc);   // KHO-GON-1 Q4: huỷ phiếu còn chờ = từ chối
  return r.loi ? r : { id: Number(req.params.id) };
}));

// Sửa = huỷ phiếu cũ + phiếu MỚI thay_cho_id tự duyệt. Rẽ theo loại TRƯỚC khi kiểm thân — thân sai loại → 400, rollback (phiếu cũ còn nguyên).
// DH / PN / PS: chỉ sửa phiếu ĐÃ duyệt (chủ quán chốt 31.10 cho phiếu nhận; DH / PS cùng luật — vòng sửa 1: sửa phiếu chờ duyệt sẽ tự duyệt,
// vòng qua luật người KHÁC duyệt / hạn mức). KHO-2c: lô đã bị dùng → HUỶ bị chặn (duLieu.huyPhieu), SỬA được — phần đã dùng chuyển sang lô mới. Trường không gửi
// (ghi chú = số hoá đơn, nhà cung cấp, loại chuyện) lấy của phiếu cũ.
router.post('/phieu/:id/sua', CHU_QUAN, (req, res, next) => (lyDoCua(req) ? next() : thieuLyDo(res)), ghiPhieu(async (req, tx, luc) => {
  const id = Number(req.params.id);
  const cu = await tx.queryOne('SELECT loai, trang_thai, don_id, nha_cung_cap_id, ghi_chu, su_co FROM kho_phieu WHERE id = ?', [id]);
  if (!cu || cu.loai === 'PX') {
    if (!monHopLe(req.body.mon)) return { loi: [400, LOI_SO_PHAN] };
    const sua = await duLieu.suaPhieu(tx, id, monHopLe(req.body.mon), req.user.username, lyDoCua(req), luc);
    if (!sua.loi) await viec.canhBaoSauChot(tx, id, req.user.username, luc);   // KHO-GON-1 Q4: sửa phiếu xuất CHỜ duyệt sau chốt
    if (!sua.loi) await viec.ghiSuaPhieu(tx, id, sua.id, req.user.username, lyDoCua(req), luc);   // KHO-GON-1: đường sửa cũng ghi diễn biến
    return sua;
  }
  if (!TAO[cu.loai]) return { loi: [400, { error: 'Loại phiếu này không sửa được', code: 'KHONG_SUA_DUOC' }] };
  if (cu.trang_thai === 'cho_duyet') return { loi: [409, { error: 'Chỉ sửa phiếu đã duyệt — phiếu chờ duyệt thì từ chối / huỷ rồi tạo lại', code: 'PHIEU_CHUA_DUYET' }] };
  // phiếu đã huỷ: huyPhieu trả 409 PHIEU_DA_XU_LY — cùng mã với phiếu xuất (LUAT §2)
  const huy = await duLieu.huyPhieu(tx, id, lyDoCua(req), req.user.username, luc, { choSua: true });
  if (huy.loi) return huy;
  await viec.canhBaoSauChot(tx, id, req.user.username, luc);   // KHO-GON-1 Q4: sửa = huỷ phiếu cũ
  // KHO-THE-1 (vòng soát 2): phiếu nhận sửa giữ giờ NHẬN THẬT của lô cũ (ngày nhập, hạn mặc định, 1A hạn theo ngày) — như suaPhieu giữ giờ làm phiếu xuất
  const lucLo = cu.loai === 'PN' ? (await tx.queryOne('SELECT MIN(tao_luc) AS t FROM kho_lo WHERE phieu_id = ?', [id]))?.t || luc : luc;
  const moi = await TAO[cu.loai](tx, { ...THAN[cu.loai]({ nha_cung_cap_id: cu.nha_cung_cap_id, ghi_chu: cu.ghi_chu, su_co: cu.su_co, ...req.body }), donId: cu.don_id == null ? null : Number(cu.don_id), ...(await nguoiCua(req, tx, luc)), maGui: null,
    thayCho: id, lyDo: lyDoCua(req), ep: true, lucLo });
  if (moi.loi) return moi;
  const chuyen = await loDaDung.chuyenPhanDaDung(tx, id, moi.id, { nguoi: req.user.username, luc });   // KHO-2c: còn lại = số mới − phần đã dùng
  if (chuyen.loi) return chuyen;
  await viec.ghiSuaPhieu(tx, id, moi.id, req.user.username, lyDoCua(req), luc);
  if (cu.loai === 'PN') await anhPhieu.chepAnh(tx, id, moi.id);   // KHO-GON-2 B4: ảnh hoá đơn theo phiếu mới
  if (cu.loai === 'PN') await capNhatGiaPhieu(tx, id);   // KHO-THE-1 1A (vòng soát 1): nguyên liệu bị bỏ khỏi phiếu sửa → giá theo lô còn lại
  return moi;
}));

/** Ghi trong giao dịch: lam(req, tx, luc) trả { loi } (rollback) hoặc dữ liệu trả về. */
const ghiVaTra = (lam, nkCua = null) => async (req, res) => {
  try {
    const kq = await quaGiaoDich(req, nkCua, async (tx) => { const r = await lam(req, tx, getNow()); return r.loi ? { ...r, huy: true } : r; });
    if (kq.loi) return res.status(kq.loi[0]).json(kq.loi[1]);
    res.json({ success: true, ...kq });
  } catch (e) { loiGhi(res, e); }
};
// ── KHO-GON-2 B3–B4: ảnh hoá đơn phiếu nhận. Quyền gắn kiểm TRƯỚC khi đọc thân; bộ đọc thân thô chặn quá GIOI_HAN_ANH_PHIEU (413, MỘT chỗ). ──
const soPhieu = (req, res, next) => (/^\d+$/.test(req.params.id) ? next() : res.status(404).json({ error: 'Không thấy phiếu', code: 'KHONG_THAY' }));
const docThanAnh = express.raw({ type: () => true, limit: GIOI_HAN_ANH_PHIEU });
const quyenGan = (req) => ({ nguoi: req.user.username, quanLy: VAI_QUAN_LY.includes(req.user.role) });
router.post('/phieu/:id/anh', NHAN_VIEN, soPhieu, async (req, res, next) => {
  try {
    const q = await anhPhieu.duocGan(csdl, Number(req.params.id), quyenGan(req));
    if (q.loi) return res.status(q.loi[0]).json(q.loi[1]);
    docThanAnh(req, res, (e) => {
      if (!e) return next();
      if (e.type === 'entity.too.large') return res.status(413).json({ error: `Ảnh quá lớn (tối đa ${GIOI_HAN_ANH_PHIEU / 1024} KB) — chụp lại`, code: 'ANH_QUA_LON' });
      res.status(400).json({ error: 'Không đọc được ảnh', code: 'ANH_KHONG_HOP_LE' });
    });
  } catch (e) { loiGhi(res, e); }
}, ghiVaTra((req, tx, luc) => anhPhieu.luuAnh(tx, Number(req.params.id), req.body, { ...quyenGan(req), luc })));
router.get('/phieu/:id/anh/:anhId', NHAN_VIEN, soPhieu, async (req, res) => {
  try {
    const a = /^\d+$/.test(req.params.anhId) ? await anhPhieu.docAnh(csdl, Number(req.params.id), Number(req.params.anhId)) : null;
    if (!a) return res.status(404).json({ error: 'Không có ảnh', code: 'ANH_KHONG_CO' });
    res.json({ kieu: a.kieu, du_lieu: a.du_lieu });
  } catch (e) { loiMayChu(res, e, 'đọc ảnh phiếu'); }
});

// KHO-GON-2 D1: thẻ nguyên liệu — mọi vai trò đọc; nhân viên không thấy giá.
router.get('/nguyen-lieu/:id/the', NHAN_VIEN, async (req, res) => {
  try {
    const r = /^\d+$/.test(req.params.id) ? await theNguyenLieu.docThe(csdl, Number(req.params.id), getNow()) : null;
    if (!r) return res.status(404).json({ error: 'Không thấy nguyên liệu', code: 'KHONG_THAY' });
    res.json(anGia(req) ? tinh.boGia(r) : r);
  } catch (e) { loiMayChu(res, e, 'đọc thẻ nguyên liệu'); }
});

router.get('/mon-chua-san', QUAN_LY, doc(() => banHang.monChuaSan(csdl, getNow())));   // KHO-3a A7

// KHO-GON-3: tình trạng từng mục của màn Kho. Số tiền chỉ ở phần chủ quán / quản lý.
router.get('/tom-tat', NHAN_VIEN, doc(async (req) => ({ data: await tomTat(csdl, { quanLy: VAI_QUAN_LY.includes(req.user.role), luc: getNow() }) })));

// KHO-GON-1: kèm quyền chỉnh tay (nút ở chi tiết một thứ) + mốc lúc đọc (C5 — kiemKe.js).
router.get('/ton', NHAN_VIEN, doc(async (req) => {
  const luc = getNow();
  const r = await duLieu.docTon(csdl, luc);
  await kemDonVi('nguyen_lieu', (n) => n.id)(r);   // KHO-DON-VI-1
  const [lo, anh] = [await loNguyenLieu.loCon(csdl, r.nguyen_lieu, luc, duLieu.hanLo), await anhNguyenLieu.phienBan(csdl)];   // KHO-THE-1 D1 + E1
  for (const n of r.nguyen_lieu) Object.assign(n, { lo: lo.get(Number(n.id)) || [], anh: anh.get(Number(n.id)) ?? null });
  const duoc = await duocChinhTay(csdl, req);
  // Q11: người chỉnh tay thấy ĐÚNG số máy chủ dùng (gồm phiếu chờ — Q4) cho thứ đang có phiếu chờ; nhân viên không nhận
  return { ...(anGia(req) ? tinh.boGia(r) : r), duoc_chinh_tay: duoc, ...(duoc && { ton_kiem: await kiemKe.tonKiemCoCho(csdl) }), moc: await kiemKe.docMoc(csdl), moc_luc: luc };
}));

// ═════════════════════════════ KHO-GON-1 — việc hôm nay · kiểm kê · bàn giao · chỉnh tay · diễn biến ═════════════════════════════
/** Chỉnh tồn tay: quyền kho_chinh_tay ("Ai được làm gì"; chủ quán luôn, nhân viên không bao giờ — quyenKho.js). */
const duocChinhTay = (csdl2, req) => quyenKho.co(csdl2, req.user.role, quyenKho.CHINH_TAY);
const CHUA_CHO_CHINH_TAY = Object.freeze({ loi: [403, { error: 'Chủ quán chưa cho bạn chỉnh tồn tay (Quản lý › Ai được làm gì)', code: 'KHONG_CO_QUYEN' }] });   // /chinh-tay + bảng sửa
const caCua = (req) => (tinh.CA.includes(req.body?.ca) ? req.body.ca : null);
const idCua = (req) => Number(req.params.id);
const CHE_DO = ['kiemke', 'bangiao'];

router.post('/viec/hom-nay', NHAN_VIEN, ghiVaTra((req, tx, luc) => viec.homNay(tx, { vaiTro: req.user.role, ca: caCua(req), luc })));
router.post('/viec', NHAN_VIEN, ghiVaTra((req, tx, luc) => viec.themViec(tx, { ten: req.body?.ten, giao: req.body?.giao || undefined,
  nguyenLieuId: soId(req.body?.nguyen_lieu_id), nguoi: req.user.username, luc })));
router.post('/viec/:id/xong', NHAN_VIEN, ghiVaTra((req, tx, luc) => viec.xongViec(tx, { id: idCua(req), vaiTro: req.user.role, ca: caCua(req), nguoi: req.user.username, luc })));
router.post('/viec/:id/mo-lai', CHU_QUAN, ghiVaTra((req, tx, luc) => viec.moLai(tx, { id: idCua(req), nguoi: req.user.username, luc })));

router.get('/viec-mau', QUAN_LY, doc(async () => ({ mau: await viec.dsMau(csdl) })));
// Nhật ký Cài đặt: cả danh sách việc mẫu (thêm / sửa / đổi thứ tự / xoá chạm một hoặc hai dòng — chụp cả bảng nhỏ, ghi đúng dòng đổi).
const NK_VIEC_MAU = { cua: 'viec_mau', man: 'Việc › Việc mẫu', chup: (tx) => nk.chupDong(tx,
  "SELECT 'viec_mau:' || id AS _id, ten AS _ten, ten, giao, gio_han, thu_tu FROM kho_viec_mau") };
router.post('/viec-mau', QUAN_LY, ghiVaTra((req, tx, luc) => viec.themMau(tx, req.body || {}, luc), NK_VIEC_MAU));
router.put('/viec-mau/:id', QUAN_LY, ghiVaTra((req, tx, luc) => viec.suaMau(tx, idCua(req), req.body || {}, luc), NK_VIEC_MAU));
router.post('/viec-mau/:id/len', QUAN_LY, ghiVaTra((req, tx) => viec.doiThuTu(tx, idCua(req), -1), NK_VIEC_MAU));
router.post('/viec-mau/:id/xuong', QUAN_LY, ghiVaTra((req, tx) => viec.doiThuTu(tx, idCua(req), 1), NK_VIEC_MAU));
router.delete('/viec-mau/:id', QUAN_LY, ghiVaTra((req, tx) => viec.xoaMau(tx, idCua(req)), NK_VIEC_MAU));

router.get('/cai-dat-viec', QUAN_LY, doc(() => viec.docCaiDat(csdl)));
// Số ca: chỉ chủ quán (Q2 — cùng luật 29.10 "cài đặt kho chỉ chủ quán"). Không gửi = giữ. KHO-SUA-LOAT-1 B2: quyền chỉnh tay / xuất không duyệt ở "Ai được làm gì".
router.put('/cai-dat-viec', CHU_QUAN, ghiVaTra(async (req, tx, luc) => {
  const b = req.body || {};
  if ('ql_chinh_tay' in b) return { loi: [400, { error: 'Quyền chỉnh tồn tay ở Quản lý › Ai được làm gì', code: 'QUYEN_O_PHAN_QUYEN' }] };
  const soCa = 'so_ca' in b ? [1, 2].find((x) => x === Number(b.so_ca)) : undefined;
  if ('so_ca' in b && soCa === undefined) return { loi: [400, { error: 'Số ca là 1 hoặc 2', code: 'CAI_DAT_KHONG_HOP_LE' }] };
  await viec.luuCaiDat(tx, { soCa }, luc);
  return {};
}, { cua: 'cai_dat_viec', man: 'Kho › Việc cố định', chup: (tx) => nk.chupKhoa(tx, [viec.KHOA_SO_CA]) }));
// "Kiểm hằng ngày" từng nguyên liệu (Cài đặt kho). KHO-SUA-LOAT-1 A5: ngưỡng "báo sắp hết" CHỈ sửa ở bảng sửa loạt (ghiNguyenLieu.sua, có lý do)
// → gửi ton_toi_thieu ở đây = 400 (không còn đường ghi ngưỡng thứ hai).
router.put('/nguong', QUAN_LY, ghiVaTra(async (req, tx) => {
  const ds = Array.isArray(req.body?.nguyen_lieu) ? req.body.nguyen_lieu : null;
  if (ds && ds.some((d) => d && typeof d === 'object' && 'ton_toi_thieu' in d)) {
    return { loi: [400, { error: 'Ngưỡng "báo sắp hết" sửa ở Nguyên liệu › Sửa hàng loạt (có lý do)', code: 'NGUONG_O_BANG_SUA' }] };
  }
  if (!ds || ds.some((d) => !(Number(d?.id) > 0) || ![0, 1].includes(Number(d.kiem_hang_ngay)))) {
    return { loi: [400, { error: 'Kiểm hằng ngày là 0 hoặc 1', code: 'NGUONG_SAI' }] };
  }
  for (const d of ds) await tx.run('UPDATE kho_nguyen_lieu SET kiem_hang_ngay = ? WHERE id = ?', [Number(d.kiem_hang_ngay), Number(d.id)]);
  return {};
}, { cua: 'kiem_hang_ngay', man: 'Kho › Kiểm hằng ngày', chup: (tx) => nk.chupDong(tx, "SELECT 'nl:' || id AS _id, ten AS _ten, kiem_hang_ngay FROM kho_nguyen_lieu") }));

router.get('/kiem-ke', NHAN_VIEN, (req, res, next) => (CHE_DO.includes(req.query.che_do) ? next()
  : res.status(400).json({ error: 'Chế độ là kiemke hoặc bangiao', code: 'CHE_DO_SAI' })), doc((req) => kiemKe.docDanhSach(csdl, req.query.che_do, getNow()).then(kemDonVi('dong'))));
// Kiểm kê tối của NHÂN VIÊN: phản hồi POST chỉ "đã chốt" — không dòng / số lệch, không mã phiếu (Q5: không dò được số máy lúc lưu). Chủ / quản lý
// nhận đủ. Đường ĐỌC khác vẫn cho nhân viên thấy số (chủ quán chốt Q6: giữ): Tồn kho, phiếu KK ở tab Phiếu, bàn giao (`may`).
router.post('/kiem-ke', NHAN_VIEN, ghiVaTra(async (req, tx, luc) => {
  if (!CHE_DO.includes(req.body?.che_do)) return { loi: [400, { error: 'Chế độ là kiemke hoặc bangiao', code: 'CHE_DO_SAI' }] };
  const r = await kiemKe.luuKiem(tx, { cheDo: req.body.che_do, moc: req.body.moc, mocLuc: req.body.moc_luc, dongVao: req.body.dong, ghiChuChung: req.body.ghi_chu_chung,
    nguoi: req.user.username, luc, maGui: maGuiCua(req) });
  return r.loi || req.body.che_do !== 'kiemke' || VAI_QUAN_LY.includes(req.user.role) ? r : { chot_id: r.chot_id, da_chot: true };
}));
router.post('/chinh-tay', QUAN_LY, (req, res, next) => (lyDoCua(req) ? next() : thieuLyDo(res)), ghiVaTra(async (req, tx, luc) => {
  if (!(await duocChinhTay(tx, req))) return CHUA_CHO_CHINH_TAY;
  return kiemKe.chinhTay(tx, { than: req.body, nguoi: req.user.username, luc, maGui: maGuiCua(req), lyDo: lyDoCua(req) });
}));

router.get('/dien-bien', QUAN_LY, doc(async (req) => {
  const luc = getNow();
  return viec.dienBien(csdl, req.user.username, luc.slice(0, 10), await viec.monCanChuY(csdl, luc));
}));
router.get('/dien-bien/so', QUAN_LY, doc(async (req) => ({ chua_xem: await viec.soChuaXem(csdl, req.user.username, getNow().slice(0, 10)) })));
router.post('/dien-bien/da-xem', QUAN_LY, ghiVaTra((req, tx) => viec.daXem(tx, req.user.username, req.body?.den_id)));

// Đường lạ dưới /api/pos/kho → 403 (không 404 lộ cấu trúc, không rơi sang router khác).
router.use((req, res) => res.status(403).json({ error: 'Không có quyền truy cập đường này', code: 'DUONG_LA' }));

module.exports = router;
