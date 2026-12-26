/**
 * THONG-BAO-KM-1 — mục Thông báo của quầy (/api/pos/thong-bao). Mọi cửa: đăng nhập + quyền gui_thong_bao_khach (chủ quán luôn qua; quản lý mặc định TẮT).
 *   GET  /khoi-tao        giới hạn chữ, cài đặt đang dùng (+ công tắc quán `bat`), tran_ngay, loại tin, nhóm khách, la_chu_quan, duoc_sua, sdt_quan
 *                         (màn không viết cứng số luật)
 *   GET  /nguoi-nhan      ô Người nhận (đếm khách)
 *   GET  /dem?gui_cho=    số khách nhóm / sẽ được đẩy / đã đủ trần hôm nay
 *   GET  /tin-ten?gui_cho= KHACH-TQ-1: ngăn soạn tin mang tên của tab Khách (ai nhận, lời gọi từng người); gửi bằng POST /tin (nội dung mở đầu bằng dau_cho)
 *   GET  /tin             Sắp gửi + Đã gửi
 *   POST /tin             tạo tin { loai, tieu_de, noi_dung, mo, gui_cho, het_han?, hen_luc? } — thiếu hen_luc = gửi ngay
 *   PUT  /tin/:id         sửa tin chưa bắt đầu gửi (thân như POST /tin) — CHỈ quản lý trở lên (chủ quán 10.12 câu 12); ghi sua_boi, sua_luc
 *   POST /tin/:id/huy     huỷ tin chưa bắt đầu gửi
 *   POST /gui-thu         CHỈ chủ quán (chủ quán 10.12 câu 1): { loai, tieu_de, noi_dung, mo, sdt? } — sdt thiếu = SĐT quán
 * THONG-BAO-KM-2 (bước 3–4):
 *   GET  /tin/:id/bao-cao báo cáo một tin (máy, mở, %, nền tảng, khách đẩy / hộp) — tin gửi thử / không có → 404
 *   GET  /goi-y           Gợi ý hôm nay (luat/ — luật goi_y)
 *   PUT  /luat/:ma        luật tự động { bat?, tieu_de?, noi_dung? } — quản lý trở lên (như Sửa tin); ghi sua_boi, sua_luc
 *   /khoi-tao thêm: tu_dong (khối Tự động), ma_san_sale (mã đang hiện trên App — ô chọn mã của loại "Mã săn sale")
 */
const express = require('express');
const csdl = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { duocLam } = require('../utils/quyenThem');
const { getNow, normalizePhone } = require('../utils/helpers');
const H = require('./hangSo');
const tinh = require('./tinh');
const nhom = require('./nhomKhach');
const duLieu = require('./duLieu');
const gui = require('./gui');
const luat = require('./luat');
const { dienTen } = require('./loiGoi');
const { xemTien } = require('../khach/tien');
const { dsMa } = require('./maSanSale');

const router = express.Router();
router.use(authenticate, checkPermission('gui_thong_bao_khach'));

const traLoi = (res, kq, them = {}) => res.status(kq.loi[0]).json({ error: kq.loi[2], code: kq.loi[1], ...them });
const boc = (ten, fn) => async (req, res) => {
  try { return await fn(req, res); } catch (e) {
    console.error(`thong-bao ${ten}:`, e && e.message);
    return res.status(500).json({ error: 'Lỗi máy chủ — thử lại sau', code: 'LOI_MAY_CHU' });
  }
};
/** KHACH-TQ-1 (D): đếm / soạn / gửi cho nhóm "còn tiền ví" = biết khách nào có tiền → cần quyền xem báo cáo. MỘT cổng cho mọi cửa nhận gui_cho; trả true = đã từ chối. */
async function thieuQuyenTien(req, res, guiCho) {
  if (!nhom.canTien(guiCho) || (await xemTien(req.user))) return false;
  res.status(403).json({ error: 'Nhóm này cần quyền xem báo cáo', code: 'PERMISSION_DENIED' });
  return true;
}
const idCua = (req) => (/^\d{1,12}$/.test(req.params.id) ? Number(req.params.id) : 0);
const sdtQuan = async () => normalizePhone((await csdl.queryOne("SELECT value FROM pos_settings WHERE key = 'store_phone'"))?.value || '') || '';

router.get('/khoi-tao', boc('khoi-tao', async (req, res) => {
  const cd = await duLieu.docCaiDatKm(csdl);
  res.json({ success: true, gioi_han: H.GIOI_HAN,
    cai_dat: { bat: cd.bat, toi_da_ngay: cd.toi_da_ngay, gio_yen_tu: cd.gio_yen_tu, gio_yen_den: cd.gio_yen_den, bo_gio_yen: cd.bo_gio_yen },
    tran_ngay: H.TOI_DA_NGAY, loai: await duLieu.dsLoai(csdl), nhom_khach: [...await nhom.dsNhom(csdl, await xemTien(req.user)), ...await duLieu.nhomMotKhach(csdl)],
    // QUYEN-THEM-1: la_chu_quan dùng CÙNG vị từ với cổng gửi thử
    la_chu_quan: duocLam(req.user, 'qt_thong_bao'), duoc_sua: H.VAI_SUA_TIN.includes(req.user.role), sdt_quan: await sdtQuan(),
    tu_dong: await luat.dsTuDong(csdl), ma_san_sale: await dsMa(csdl) });
}));

router.get('/goi-y', boc('goi-y', async (req, res) => res.json({ success: true, goi_y: await luat.goiY(csdl, getNow()) })));

router.put('/luat/:ma', boc('luat', async (req, res) => {
  if (!H.VAI_SUA_TIN.includes(req.user.role)) return res.status(403).json({ error: 'Sửa tin tự động cần quản lý hoặc chủ quán', code: 'PERMISSION_DENIED' });
  const kq = await luat.suaLuat(csdl, String(req.params.ma), req.body, { nguoi: req.user.username }, getNow());
  return kq.loi ? traLoi(res, kq) : res.json({ success: true });
}));

router.get('/tin/:id/bao-cao', boc('bao-cao', async (req, res) => {
  const bc = await duLieu.baoCao(csdl, idCua(req), await xemTien(req.user));
  if (!bc) return res.status(404).json({ error: 'Không có tin này', code: 'KHONG_TIM_THAY' });
  return res.json({ success: true, ...bc });
}));

router.get('/nguoi-nhan', boc('nguoi-nhan', async (req, res) => res.json({ success: true, ...(await duLieu.nguoiNhan(csdl, getNow())) })));

router.get('/tin-ten', boc('tin-ten', async (req, res) => {
  if (await thieuQuyenTien(req, res, req.query.gui_cho)) return undefined;
  const d = await duLieu.tinTen(csdl, req.query.gui_cho, getNow());
  if (!d) return res.status(400).json({ error: 'Nhóm khách không hợp lệ', code: 'TIN_KHONG_HOP_LE' });
  return res.json({ success: true, ...d });
}));

router.get('/dem', boc('dem', async (req, res) => {
  if (await thieuQuyenTien(req, res, req.query.gui_cho)) return undefined;
  const d = await duLieu.demNhom(csdl, req.query.gui_cho, getNow());
  if (!d) return res.status(400).json({ error: 'Nhóm khách không hợp lệ', code: 'TIN_KHONG_HOP_LE' });
  return res.json({ success: true, ...d });
}));

router.get('/tin', boc('tin', async (req, res) => res.json({ success: true, ...(await duLieu.dsTin(csdl, await xemTien(req.user))) })));

router.post('/tin', boc('tao', async (req, res) => {
  if (await thieuQuyenTien(req, res, req.body?.gui_cho)) return undefined;
  const luc = getNow();
  const kq = await duLieu.taoTin(csdl, req.body, { nguoi: req.user.username }, luc);
  if (kq.loi) return traLoi(res, kq, kq.goi_y ? { goi_y: kq.goi_y } : {});
  if (kq.tin.hen_luc <= luc) gui.chayNhip();   // gửi ngay: không chờ (nhịp tự bắt lỗi)
  return res.json({ success: true, ...kq });
}));

router.put('/tin/:id', boc('sua', async (req, res) => {
  if (!H.VAI_SUA_TIN.includes(req.user.role)) return res.status(403).json({ error: 'Sửa tin hẹn cần quản lý hoặc chủ quán', code: 'PERMISSION_DENIED' });
  if (await thieuQuyenTien(req, res, req.body?.gui_cho)) return undefined;
  const luc = getNow();
  const kq = await duLieu.suaTin(csdl, idCua(req), req.body, { nguoi: req.user.username }, luc);
  if (kq.loi) return traLoi(res, kq, kq.goi_y ? { goi_y: kq.goi_y } : {});
  if (kq.tin.hen_luc <= luc) gui.chayNhip();   // sửa thành gửi ngay
  return res.json({ success: true, ...kq });
}));

router.post('/tin/:id/huy', boc('huy', async (req, res) => {
  const kq = await duLieu.huyTin(csdl, idCua(req), { nguoi: req.user.username }, getNow());
  return kq.loi ? traLoi(res, kq) : res.json({ success: true });
}));

router.post('/gui-thu', boc('gui-thu', async (req, res) => {
  if (!duocLam(req.user, 'qt_thong_bao')) return res.status(403).json({ error: 'Chỉ chủ quán gửi thử được', code: 'CHI_CHU_QUAN' });
  const luc = getNow();
  const b = req.body || {};
  const nd = await duLieu.kiemNoiDung(csdl, b, luc);
  if (nd.loi) return traLoi(res, nd);
  const cd = await duLieu.docCaiDatKm(csdl);
  if (!cd.bat) return res.status(409).json({ error: 'Công tắc "Gửi thông báo cho khách" đang tắt — bật ở Cài đặt › App khách hàng rồi thử lại', code: 'CONG_TAC_TAT' });
  if (tinh.trongGioYen(luc, cd)) return res.status(409).json({ error: `Đang giờ yên lặng (${cd.gio_yen_tu}–${cd.gio_yen_den})`, code: 'GIO_YEN_LANG' });
  const sdt = b.sdt !== undefined && b.sdt !== null && b.sdt !== '' ? normalizePhone(String(b.sdt)) : await sdtQuan();
  const khach = sdt ? await csdl.queryOne("SELECT * FROM pos_customers WHERE phone = ? AND phone NOT LIKE 'XOA-%'", [sdt]) : null;
  const dsMay = khach ? await gui.mayCua(khach.id, cd) : [];
  if (!dsMay.length) {
    return res.status(409).json({ error: 'Số này chưa có máy nhận tin: đăng nhập App bằng số này, bật thông báo "Ưu đãi & tin mới" rồi thử lại', code: 'CHUA_CO_MAY_THU' });
  }
  const r = await csdl.run(`INSERT INTO tb_km_tin (loai, nhom, tieu_de, noi_dung, mo, gui_cho, hen_luc, trang_thai, bat_dau_luc, tao_boi, tao_luc)
    VALUES (?, ?, ?, ?, ?, 'thu', ?, 'thu', ?, ?, ?)`, [nd.loai, nd.nhom, nd.tieu_de, nd.noi_dung, nd.mo, luc, luc, req.user.username, luc]);
  const kq = await gui.guiCacMay({ ...nd, noi_dung: dienTen(nd.noi_dung, khach), id: Number(r.lastInsertRowid) }, dsMay, null, luc);
  return res.json({ success: true, ...kq });
}));

module.exports = router;
