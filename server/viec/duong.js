/**
 * VIEC-DUYET-1 — mục "Việc" (/api/pos/viec): hộp Cần duyệt (xin in lại gift card từ xa · phiếu kho chờ duyệt), Cài đặt việc, sổ in, tóm tắt theo nhịp.
 * Route chỉ nhận yêu cầu, kiểm quyền / PIN, gọi duLieu.js. Mọi route đã đăng nhập; quyền DUYỆT kiểm theo cài đặt của loại MỖI lần (trong duLieu.kiemDuyet).
 *   POST /yeu-cau                 mọi nhân viên — xin in / in lại gift card { gift_id, ly_do_ma, ly_do }
 *                                 HUY-LIEN-2 B6: { loai: 'huy_hoan_ngoai_may', order_id, ly_do_ma, ghi_them, hoan_ngoai_may, do_da_pha? } — người có quyền
 *                                 Huỷ đơn (cancel_order) xin duyệt huỷ đơn giao khách chưa tài khoản (duyệt = huỷ bằng hàm huỷ của quầy);
 *                                 QUYEN-THEM-2: kèm `nguoi_duyet` (một người trong GET /nguoi-duyet?loai=huy_hoan_ngoai_may; không gửi → chủ quán)
 *                                 CAN-DUYET-2: { loai: chinh_vi | kim_cuong | huy_gift, …dữ liệu như route cũ } — người không làm thẳng được xin duyệt;
 *                                 quản lý khi loại cài "Quản lý hoặc chủ quán" gửi kèm `pin_duyet` (QUYEN-THEM-1) → làm thẳng (ghi dòng đã duyệt + việc, một giao dịch;
 *                                 `ma_gui` BẮT BUỘC — gửi lại cùng mã trả kết quả lần đầu, tra trước mọi phép kiểm — CHONG-TRUNG-1)
 *                                 TANG-TAY-1: { loai: 'tang_tay', phone, kieu: diem | voucher, so_diem | mau_id, ly_do } — chủ quán làm thẳng kèm `pin`,
 *                                 quản lý có ô "Tặng điểm / voucher tay" kèm `pin_duyet`; người khác xin chủ quán duyệt (chỉ chủ quán duyệt)
 *   GET  /hop                     chủ / quản lý — yêu cầu chờ · phiếu kho chờ · đã xử lý hôm nay
 *   POST /yeu-cau/:id/duyet       chủ quán + `pin` (PIN chủ quán) · quản lý + `pin_duyet` (PIN duyệt 6 số — QUYEN-THEM-1) → việc của loại
 *                                 (in gift: lệnh trạm in · ví / hạng / huỷ gift: hàm ghi của route cũ)
 *   POST /yeu-cau/:id/tu-choi     chủ / quản lý được duyệt loại đó, `ly_do` bắt buộc
 *   GET  /tom-tat                 mọi nhân viên — nhịp hỏi của máy (số, id để kêu, tiếng, im lặng, ℹ để biết)
 *   GET  /cai-dat · PUT /cai-dat  đọc: chủ / quản lý · sửa: chủ quán + PIN chủ quán, hoặc quản lý được trao qt_giao_viec + PIN duyệt
 *   GET  /nguoi-duyet?loai=in_gift mọi nhân viên — người được chọn duyệt (luật 12 QUYEN-THEM-1: xin đích danh, chủ quán đứng đầu)
 *   GET  /so-in                   chủ / quản lý — sổ in theo thẻ (?gift_id) · khách (?phone) · kỳ (?tu&den)
 * GIAO-VIEC-1 — giao việc (giaoViec.js; quyền xem lọc ở máy chủ, `?ca=` = ca nhân viên chọn trên máy):
 *   GET  /giao/nguoi              chủ / quản lý — người nhận việc
 *   GET  /giao                    mọi nhân viên — việc mình xem được (sinh bản lặp hôm nay + dọn)
 *   POST /giao                    CHỈ chủ / quản lý — giao việc (nút +)
 *   POST /giao/:id/xong           người làm — thân = byte ảnh (image/*) hoặc rỗng; cần ảnh mà không ảnh → 400 CAN_ANH
 *   GET  /giao/:id/anh            ai xem được việc — ảnh (data URL)
 *   POST /giao/:id/kiem           người giao / chủ quán — { dat: true } | { dat: false, ly_do }
 *   DELETE /giao/:id/lap          người giao / chủ quán — ngừng lặp (xoá mẫu)
 */
const express = require('express');
const csdl = require('../database');
const { authenticate, checkRole, checkPermission, coQuyen } = require('../middleware/auth');
const { loiGhi, trongGiaoDich } = require('../routes/wallets');
const { getNow, normalizePhone } = require('../utils/helpers');
const { chiChuHoac, xacNhanPin, duocLam, CHI_CHU } = require('../utils/quyenThem');   // QUYEN-THEM-1
const { xacNhanNguoiDuyet } = require('../utils/xacNhanDuyet');
const { motLan, daGhi, MAU_MA_GUI } = require('../utils/chongTrung');
const gioHoatDong = require('../utils/gioHoatDong');
const tinh = require('./tinh');
const duLieu = require('./duLieu');
const giaoViec = require('./giaoViec');
const { GIOI_HAN_ANH, loaiAnh } = require('../utils/anhMon');
const { CA } = require('../kho/tinh');
const nk = require('../utils/nhatKyCaiDat');   // NHATKY-CAIDAT-1
const NK_VIEC = { cua: 'cai_dat_viec_duyet', man: 'Việc › Cài đặt việc', chup: (tx) => nk.chupDong(tx,
  "SELECT 'viec:' || loai AS _id, loai AS _ten, ai_duyet, de_biet, het_han_phut, im_ngoai_gio FROM pos_viec_cai_dat") };

const router = express.Router();
const QUAN_LY = checkRole('owner', 'manager');

router.use(authenticate, (req, res, next) => {
  const hong = csdl.layNangCapHong();
  if (hong) return res.status(503).json({ error: `Nâng cấp dữ liệu hỏng (${hong}) — báo người làm kỹ thuật`, code: 'NANG_CAP_HONG' });
  return next();
});

const traLoi = (res, l) => res.status(l[0]).json({ error: l[2], code: l[1], ...(l[3] || {}) });   // l[3]: trường thêm (vd cach_huy của lỗi xin huỷ)
const ngay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
const idCua = (req) => (Number.isInteger(Number(req.params.id)) && Number(req.params.id) > 0 ? Number(req.params.id) : 0);
/** Người xem của giao việc: tên + vai trò từ phiên đăng nhập; ca = ca nhân viên chọn trên máy HÔM NAY (`ca_ngay` = ngày chọn — ca cũ của hôm qua không tính;
 *  chỉ để biết việc ca nào là của mình). */
const aiXem = (req) => ({ nguoi: req.user.username, vaiTro: req.user.role,
  ca: CA.includes(req.query?.ca) && req.query?.ca_ngay === getNow().slice(0, 10) ? req.query.ca : null });
const ai = (req, luc) => ({ id: idCua(req), nguoi: req.user.username, vaiTro: req.user.role, user: req.user, luc });
/** Đọc (không ghi) → JSON; lỗi → loiGhi (mất kết nối kho → 503, còn lại 500 không lộ lỗi nội bộ). */
const doc = (lay) => async (req, res) => { try { res.json({ success: true, ...(await lay(req, getNow())) }); } catch (e) { loiGhi(res, e); } };
/** Ghi một giao dịch: kết quả { loi } → rollback + trả lỗi. */
const ghi = async (res, lam) => {
  try {
    const kq = await trongGiaoDich(async (tx) => { const r = await lam(tx); return r.loi ? { ...r, huy: true } : r; });
    if (kq.loi) return traLoi(res, kq.loi);
    return res.json({ success: true, ...kq });
  } catch (e) { return loiGhi(res, e); }
};
/** Người duyệt xác nhận lại: chủ quán PIN chủ quán; quản lý PIN duyệt — hàm chung với quầy (utils/xacNhanDuyet.js). → lỗi | null. */
const xacNhan = (req) => xacNhanNguoiDuyet(req.user, req.body);

const QUYEN_HUY = checkPermission('cancel_order');   // B6: cùng quyền nút Huỷ đơn ở quầy (chủ quán chốt 10.12 câu 1)
router.post('/yeu-cau', (req, res, next) => {
  if (!duLieu.laHuy(req.body?.loai)) return next();   // DONVI-1b: huỷ đơn hộ khác đi cùng cửa — loại do máy chủ chọn theo đơn (xinHuy)
  return QUYEN_HUY(req, res, () => {
    const orderId = Number(req.body?.order_id);
    if (!Number.isInteger(orderId) || orderId <= 0) return traLoi(res, [400, 'DON_KHONG_HOP_LE', 'Chọn đơn để xin huỷ']);
    return ghi(res, (tx) => duLieu.xinHuy(tx, { orderId, body: req.body, user: req.user, luc: getNow() }));
  });
});

/** Khoá chống trùng của một lượt làm thẳng: thân băm KHÔNG có PIN / mã — MỘT chỗ dựng cho cổng quyền tặng và route. */
const theoLam = (req) => {
  const { pin_duyet: _pd, pin: _pin, ma_gui: ma, ...than } = req.body;
  return { ma, duong: 'viec/yeu-cau', nguoi: req.user.username, than };
};
// TANG-TAY-1: quản lý làm thẳng (PIN duyệt — QUYEN-THEM-1) cần ô "Tặng điểm / voucher tay" — kiểm TRƯỚC PIN duyệt (không tốn lượt gõ); xinViec kiểm lại cùng vị từ.
// Lệnh đã ghi (gửi lại cùng mã sau mất mạng) đi thẳng vào route để trả kết quả lần đầu — CHONG-TRUNG-1: tra mã TRƯỚC mọi phép kiểm, kể cả quyền.
const QUYEN_TANG = checkPermission('tang_tay');
router.post('/yeu-cau', async (req, res, next) => {
  if (!(req.body?.loai === 'tang_tay' && req.body?.pin_duyet !== undefined)) return next();
  const theo = theoLam(req);
  try {
    if (typeof theo.ma === 'string' && MAU_MA_GUI.test(theo.ma) && await daGhi(csdl, theo)) return next();
  } catch (e) { return loiGhi(res, e); }
  return QUYEN_TANG(req, res, next);
});

router.post('/yeu-cau', async (req, res) => {
  const loai = req.body?.loai ?? 'in_gift';
  if (loai !== 'in_gift') {
    if (!tinh.LOAI_LAM.includes(loai)) return traLoi(res, [400, 'YEU_CAU_KHONG_HOP_LE', 'Loại yêu cầu không có']);
    // TANG-TAY-1: loại có ô quyền (tang_tay) — chủ quán làm thẳng ở CÙNG cửa bằng `pin`; loại cũ không nhận pin ở đây (nút cũ như trước)
    const tuLam = req.body?.pin_duyet !== undefined ? 'mat_khau' : tinh.LOAI[loai].quyen && req.body?.pin !== undefined ? 'pin' : null;   // nhãn 'mat_khau' = quản lý tự xác nhận (nay bằng PIN duyệt)
    if (tuLam) {   // làm thẳng — ghi tiền / thẻ / điểm NGAY nên BẮT BUỘC mã lượt bấm (quầy gửi qua api.ghiTien); thân băm không PIN
      const theo = theoLam(req);
      if (!(typeof theo.ma === 'string' && MAU_MA_GUI.test(theo.ma))) return traLoi(res, [400, 'KHOA_GUI_SAI', 'Thiếu mã lượt bấm — tải lại trang rồi bấm lại']);
      try {
        // gửi lại sau khi đã ghi (mất mạng): trả kết quả lần đầu TRƯỚC mọi phép kiểm theo trạng thái — số dư / thẻ / cài đặt có thể đã đổi vì chính lần đầu
        const daLam = await daGhi(csdl, theo);
        if (daLam) return res.status(daLam.status).json(daLam.body);
        if (await duLieu.cachLamLoai(csdl, req.user.role, (await duLieu.docCaiDat(csdl))[loai], loai) !== tuLam) {   // quyền trước PIN: không tốn lượt gõ
          return traLoi(res, [403, 'KHONG_CO_QUYEN', 'Bạn không làm thẳng được việc này — gửi yêu cầu duyệt']);
        }
        const saiThan = duLieu.kiemThan(loai, req.body);   // thân sai (không đọc CSDL) báo trước PIN — không tốn lượt gõ
        if (saiThan) return traLoi(res, saiThan);
        const saiMk = await xacNhan(req);
        if (saiMk) return traLoi(res, saiMk);
        const kq = await motLan(theo, async (tx) => {   // dữ liệu + trạng thái kiểm TRONG giao dịch (xinViec); lỗi → rollback, không lưu mã
          const r = await duLieu.xinViec(tx, { loai, b: req.body, nguoi: req.user.username, vaiTro: req.user.role, luc: getNow(), tuLam });
          if (r.loi) return { huy: true, status: r.loi[0], body: { error: r.loi[2], code: r.loi[1] } };
          // kết quả này được lưu vào pos_chong_trung (và bản sao lưu) → chỉ mã + trạng thái, KHÔNG SĐT / tên / số dư của khách
          return { status: 200, body: { success: true, yeu_cau: { id: r.yeu_cau.id, loai, trang_thai: r.yeu_cau.trang_thai } } };
        });
        return res.status(kq.status).json(kq.body);
      } catch (e) { return loiGhi(res, e); }
    }
    return ghi(res, (tx) => duLieu.xinViec(tx, { loai, b: req.body, nguoi: req.user.username, vaiTro: req.user.role, luc: getNow(), tuLam }));
  }
  const theId = Number(req.body?.gift_id);
  if (!Number.isInteger(theId) || theId <= 0) return traLoi(res, [400, 'YEU_CAU_KHONG_HOP_LE', 'Chọn thẻ gift card để xin in']);
  return ghi(res, (tx) => duLieu.xinIn(tx, { theId, lyDoMa: req.body?.ly_do_ma, lyDo: req.body?.ly_do, nguoi: req.user.username, luc: getNow(),
    nguoiDuyet: req.body?.nguoi_duyet }));
});

// QUYEN-THEM-1 luật 12: người gửi chọn MỘT người duyệt (chủ quán đứng đầu) — chỉ tên + vai, CÙNG hàm với cổng xin (nguoiDuyetChon), CÙNG danh sách loại
// QUYEN-THEM-2: danh sách người duyệt huỷ đơn chỉ cho người XIN được (cùng quyền "Huỷ đơn" của cửa xin) — vai khác không thấy ai duyệt được gì.
router.get('/nguoi-duyet', doc(async (req) => {
  if (!tinh.LOAI_CHON.includes(req.query?.loai)) return { data: [] };
  if (duLieu.laHuy(req.query.loai) && !(await coQuyen(csdl, req.user.role, 'cancel_order'))) return { data: [] };
  return { data: (await duLieu.nguoiDuyetChon(csdl, req.query.loai, req.user.username)).map(({ username, ten, role }) => ({ username, ten, role })) };
}));

router.get('/hop', QUAN_LY, doc(async (req, luc) => ({ ...await duLieu.hop(csdl, { nguoi: req.user.username, vaiTro: req.user.role, luc }),
  viec_kiem: await giaoViec.choKiem(csdl, aiXem(req)) })));

router.post('/yeu-cau/:id/duyet', QUAN_LY, async (req, res) => {
  try {
    const truoc = await duLieu.kiemDuyet(csdl, ai(req, getNow()));   // sai quyền / đã xử lý: báo ngay, không tốn lượt PIN
    if (truoc.loi) return traLoi(res, truoc.loi);
    const sai = await xacNhan(req);
    if (sai) return traLoi(res, sai);
    // một giao dịch: chốt yêu cầu + việc (lệnh in / huỷ đơn); HUY-LIEN-2 B6: đơn đã đổi → rollback rồi ghi yêu cầu "hết hiệu lực" (đơn giữ nguyên)
    const a = ai(req, getNow());
    const kq = await trongGiaoDich(async (tx) => { const r = await duLieu.duyet(tx, a); return r.loi ? { ...r, huy: true } : r; });
    if (kq.het_hieu_luc) await duLieu.ghiHetHieuLuc(csdl, a, kq.het_hieu_luc);
    if (kq.loi) return traLoi(res, kq.loi);
    return res.json({ success: true, yeu_cau: kq.yeu_cau, ...(kq.hoan ? { hoan: kq.hoan } : {}) });
  } catch (e) { return loiGhi(res, e); }
});

router.post('/yeu-cau/:id/tu-choi', QUAN_LY, (req, res) => {
  const lyDo = typeof req.body?.ly_do === 'string' ? req.body.ly_do.trim() : '';
  if (!lyDo || lyDo.length > tinh.LY_DO_TOI_DA) return traLoi(res, [400, 'CAN_LY_DO', `Ghi lý do từ chối (tối đa ${tinh.LY_DO_TOI_DA} ký tự)`]);
  return ghi(res, (tx) => duLieu.tuChoi(tx, ai(req, getNow()), lyDo));
});

/** Giờ hoạt động lúc `luc` (utils/gioHoatDong — một nguồn): dang_mo, hom_nay.dong (giờ đóng thật — "Cuối ca"). */
const gioQuan = async (luc) => {
  const gio = await csdl.query("SELECT key, value FROM pos_settings WHERE key LIKE 'gio_hd_%'");
  return gioHoatDong.dangMo(luc, gioHoatDong.docCaiDat(Object.fromEntries(gio.map((r) => [r.key, r.value]))));
};

router.get('/tom-tat', doc(async (req, luc) => {
  const dangMo = (await gioQuan(luc)).dang_mo;
  const a = await duLieu.tomTat(csdl, { nguoi: req.user.username, vaiTro: req.user.role, luc, dangMo });
  const g = await giaoViec.tomTat(csdl, aiXem(req), luc);
  return { ...a, ...g, so: a.so + g.kiem_ids.length };   // so = việc chờ NGƯỜI NÀY quyết (Cần duyệt); nhắc đếm riêng ở máy
}));

router.get('/cai-dat', QUAN_LY, doc(async () => ({ cai_dat: await duLieu.docCaiDat(csdl), loai: tinh.LOAI, gioi_han: tinh.HET_HAN_PHUT,
  giu: { anh_ngay: tinh.GIU_ANH_NGAY, dong_thang: tinh.GIU_DONG_THANG } })));

router.put('/cai-dat', chiChuHoac('qt_giao_viec', 'Chỉ chủ quán sửa Cài đặt việc'), async (req, res) => {
  const k = tinh.kiemCaiDat(req.body?.cai_dat);
  if (k.loi) return traLoi(res, [400, 'CAI_DAT_KHONG_HOP_LE', k.loi]);
  const tien = Object.keys(k.thay).filter((ma) => tinh.LOAI[ma].tien);   // QUYEN-THEM-1 (soát bảo mật): loại việc có tiền chỉ chủ quán sửa — trước PIN
  if (tien.length && !duocLam(req.user, CHI_CHU)) {
    return traLoi(res, [403, 'CHI_CHU_QUAN', `Chỉ chủ quán sửa cài đặt của việc có tiền: ${tien.map((ma) => tinh.LOAI[ma].ten).join(', ')}`]);
  }
  try {
    const pin = await xacNhanPin(req.user, req.body?.pin);
    if (pin) return traLoi(res, pin);
  } catch (e) { return loiGhi(res, e); }
  return ghi(res, (tx) => nk.boc(tx, req, NK_VIEC, async () => { await duLieu.luuCaiDat(tx, k.thay, req.user.username, getNow()); return { cai_dat: await duLieu.docCaiDat(tx) }; }));
});

router.get('/so-in', QUAN_LY, async (req, res) => {
  const q = req.query || {};
  const theId = Number(q.gift_id), sdt = q.phone === undefined ? null : normalizePhone(q.phone);
  const loc = Number.isInteger(theId) && theId > 0 ? { theId } : sdt ? { sdt } : ngay(q.tu) && ngay(q.den) && q.tu <= q.den ? { tu: q.tu, den: q.den } : null;
  if (!loc) return traLoi(res, [400, 'YEU_CAU_KHONG_HOP_LE', 'Chọn thẻ, khách hoặc kỳ (từ ngày – đến ngày)']);
  return doc(async (r, luc) => ({ data: await duLieu.soIn(csdl, { ...loc, luc }) }))(req, res);
});

// ── GIAO-VIEC-1: giao việc ──
const nhanAnh = (req, res, next) => express.raw({ type: 'image/*', limit: GIOI_HAN_ANH })(req, res, (e) => {
  if (!e) return next();
  return traLoi(res, e.type === 'entity.too.large' ? [413, 'ANH_QUA_LON', `Ảnh quá lớn (tối đa ${GIOI_HAN_ANH / 1024} KB) — chọn ảnh khác`]
    : [400, 'ANH_KHONG_HOP_LE', 'Không đọc được ảnh']);
});
const traKq = (res, kq) => (kq.loi ? traLoi(res, kq.loi) : res.json({ success: true, ...kq }));

router.get('/giao/nguoi', QUAN_LY, doc(() => giaoViec.nguoiNhan(csdl)));
router.get('/giao', doc((req, luc) => giaoViec.danhSach(csdl, aiXem(req), luc)));
router.post('/giao', QUAN_LY, async (req, res) => {
  const luc = getNow();
  let dong;
  try { dong = (await gioQuan(luc)).hom_nay?.dong || null; } catch (e) { return loiGhi(res, e); }
  return ghi(res, (tx) => giaoViec.tao(tx, req.body, aiXem(req), luc, dong));
});
router.post('/giao/:id/xong', nhanAnh, (req, res) => {
  let anh = null;
  if (Buffer.isBuffer(req.body)) {
    const kieu = loaiAnh(req.body);   // kiểu THẬT theo byte đầu, bỏ qua Content-Type khai
    if (!kieu) return traLoi(res, [400, 'ANH_KHONG_HOP_LE', 'Ảnh phải là JPEG, PNG hoặc WebP thật']);
    anh = { kieu, buf: req.body };
  }
  return ghi(res, (tx) => giaoViec.xong(tx, idCua(req), aiXem(req), anh, getNow()));
});
router.get('/giao/:id/anh', async (req, res) => {
  try { return traKq(res, await giaoViec.docAnh(csdl, idCua(req), aiXem(req))); } catch (e) { return loiGhi(res, e); }
});
router.post('/giao/:id/kiem', QUAN_LY, (req, res) => {
  const dat = req.body?.dat === true;
  const lyDo = typeof req.body?.ly_do === 'string' ? req.body.ly_do.trim() : '';
  if (!dat && (!lyDo || lyDo.length > tinh.LY_DO_TOI_DA)) return traLoi(res, [400, 'CAN_LY_DO', `Làm lại: ghi lý do (tối đa ${tinh.LY_DO_TOI_DA} ký tự)`]);
  return ghi(res, (tx) => giaoViec.kiem(tx, idCua(req), aiXem(req), dat, lyDo, getNow()));
});
router.delete('/giao/:id/lap', QUAN_LY, (req, res) => ghi(res, (tx) => giaoViec.ngungLap(tx, idCua(req), aiXem(req))));

module.exports = router;
