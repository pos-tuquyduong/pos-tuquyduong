/**
 * GIAO-1 — cửa giao hàng Ahamove. Nhân viên (JWT quầy): /api/pos/giao-hang/*. Ahamove báo về (công khai, chỉ tin header apikey = AHAMOVE_KHOA_BAO,
 * so bằng timingSafeEqual trên băm — không lộ độ dài): /api/giao-hang/ahamove-bao (`.webhook`). Quy tắc ở utils/giaoHang.js; file này chỉ nhận
 * yêu cầu, kiểm quyền và trả lời. Không câu trả nào chứa khoá / token Ahamove.
 */
const express = require('express');
const crypto = require('crypto');
const { authenticate } = require('../middleware/auth');
const { loiGhi } = require('./wallets');
const gh = require('../utils/giaoHang');
const aha = require('../utils/ahamove');
const { query } = require('../database');
const nk = require('../utils/nhatKyCaiDat');

const SO_CHUYEN_TRANG_THAI = 100;   // TB-XEP-1 A3: quầy chỉ cần các chuyến gần đây để thấy chuyến nào vừa đổi trạng thái

const router = express.Router();
const webhook = express.Router();
// GIAO-LOI-1: lỗi Ahamove kèm `ly_do` ('ban' | 'tu_choi' | 'mat_mang') CHỈ ở cửa quầy — kh/giao.js trả nguyên body
// GIAO-MA-TAI-1 A7: `nguon` (+ `khach`) có mặt → lỗi Ahamove được ghi vào cảnh báo gộp 15 phút (gh.ghiLoiAhamove)
const tra = (res, kq, nguon, khach) => {
  if (kq.loi && nguon) gh.ghiLoiAhamove(kq.loi, nguon, khach);
  return kq.loi ? res.status(kq.loi.status).json(kq.loi.ly_do ? { ...kq.loi.body, ly_do: kq.loi.ly_do } : kq.loi.body) : res.json({ success: true, ...kq });
};
const boc = (lam) => async (req, res) => { try { await lam(req, res); } catch (e) { loiGhi(res, e); } };
const chiQuanLy = (req, res, next) => (gh.laQuanLy(req.user) ? next()
  : res.status(403).json({ error: 'Chỉ quản lý hoặc chủ quán', code: 'PERMISSION_DENIED' }));

// Nhật ký Cài đặt: điểm lấy hàng; kho mã Ahamove chỉ ghi SỐ mã / tổng lượt (mã là thứ dùng được như tiền — không ghi chữ mã).
const NK_DIEM = { cua: 'giao_diem_lay', man: 'Giao hàng', chup: (tx) => nk.chupKhoa(tx, ['giao_diem_lay']) };
const NK_MA = { cua: 'ma_aha', man: 'Giao hàng › Mã Ahamove', chup: (tx) => nk.chupDong(tx,
  "SELECT 'kho_ma' AS _id, 'Kho mã Ahamove' AS _ten, COUNT(*) AS so_ma, COALESCE(SUM(luot_tong), 0) AS tong_luot FROM pos_ma_ahamove") };
const ghiNk = (req, opts) => ({ run: (sql, p) => nk.ghi(req, opts, (tx) => tx.run(sql, p)) });
router.get('/cai-dat', authenticate, boc(async (req, res) => {
  res.json({ success: true, cai_dat: await gh.docCaiDat(), loai_xe: gh.LOAI_XE, ahamove: { da_cai: aha.daCai(), ban: aha.ban(), goi_y: false } });   // goi_y: trường giữ cho màn cũ — luôn false (cách chữ vĩnh viễn, DIA-CHI-HN-1)
}));
router.get('/dia-chi', authenticate, boc(async (req, res) => res.json({ success: true, ...gh.goiY() })));
router.post('/diem-lay', authenticate, chiQuanLy, boc(async (req, res) => tra(res, await gh.datDiemLay(req.body, ghiNk(req, NK_DIEM)), 'diem_lay')));
router.post('/bao-phi', authenticate, boc(async (req, res) => tra(res, await gh.taoBaoPhi(req.body, req.user.username), 'bao_phi')));
router.get('/', authenticate, boc(async (req, res) => res.json({ success: true, chuyen: await gh.danhSach(req.query.doc_lai === '1'), ma_aha: await gh.tomTatMa() })));   // doc_lai=1: nút Tải lại; ma_aha: dải "sắp hết" (GIAO-MA-1)
// GIAO-MA-1: kho mã giảm phí Ahamove. Xem: mọi nhân viên (mã che giữa); dán / thêm: quản lý + chủ quán.
router.get('/ma-aha', authenticate, boc(async (req, res) => res.json({ success: true, ...await gh.docKhoMa(req.user) })));
router.post('/ma-aha/dan', authenticate, chiQuanLy, boc(async (req, res) => tra(res, await gh.danMa(req.body, req.user, (tx, lam) => nk.boc(tx, req, NK_MA, lam)))));
router.post('/ma-aha/nhieu-luot', authenticate, chiQuanLy, boc(async (req, res) => tra(res, await gh.nhieuLuotMa(req.body, req.user, ghiNk(req, NK_MA)))));
// TB-XEP-1 A3: CHỈ ĐỌC kho POS (không gọi Ahamove như GET / — quầy hỏi nhịp 30 s ở mọi màn): trạng thái các chuyến gần đây, gồm cả đã xong / huỷ, để quầy báo thẻ khi chuyến đổi trạng thái
router.get('/trang-thai', authenticate, boc(async (req, res) => res.json({ success: true, chuyen: await query(
  'SELECT c.id, o.code, c.trang_thai, c.tai_xe_ten FROM pos_giao_chuyen c JOIN pos_orders o ON o.id = c.order_id ORDER BY c.id DESC LIMIT ?', [SO_CHUYEN_TRANG_THAI]) })));
router.get('/canh-bao', authenticate, (req, res) => res.json({ success: true, canh_bao: gh.docCanhBao() }));   // A7: thanh lỗi Ahamove ở quầy
router.post('/:id/nhan', authenticate, boc(async (req, res) => tra(res, await gh.nhanDon(Number(req.params.id), req.user.username))));   // KH-MUA-2: người nhận = người "Đang làm" của đơn App
router.post('/:id/goi-xe', authenticate, boc(async (req, res) => tra(res, await gh.goiXe(Number(req.params.id), req.body?.loai_xe ?? null, req.body?.tu ?? null),
  'goi_xe', 'd' + Number(req.params.id))));
router.post('/:id/huy-chuyen', authenticate, boc(async (req, res) => tra(res, await gh.huyChuyenGiao(Number(req.params.id), req.body?.ly_do, req.user),
  'huy_chuyen', 'd' + Number(req.params.id))));
router.post('/:id/dong-the', authenticate, boc(async (req, res) => tra(res, await gh.dongThe(Number(req.params.id), req.body?.ly_do, req.user))));
router.post('/:id/in-tem', authenticate, boc(async (req, res) => tra(res, await gh.inTem(Number(req.params.id), req.body?.lai === true))));

const bam = (s) => crypto.createHash('sha256').update(String(s)).digest();
webhook.post('/', boc(async (req, res) => {
  const khoa = process.env.AHAMOVE_KHOA_BAO;
  if (!khoa) return res.status(503).json({ error: 'Chưa cài khoá tin báo Ahamove', code: 'BAO_CHUA_CAI' });
  const nhan = req.headers.apikey;
  if (typeof nhan !== 'string' || !crypto.timingSafeEqual(bam(nhan), bam(khoa))) return res.status(401).json({ error: 'Sai khoá', code: 'BAO_SAI_KHOA' });
  res.json({ success: true });   // GIAO-2: trả lời NGAY (Ahamove chờ tối đa 5 s) — đọc lại chuyến + cập nhật thẻ chạy sau, lỗi chỉ ghi log
  gh.nhanTinBaoNen(req.body);
}));

module.exports = router;
module.exports.webhook = webhook;
