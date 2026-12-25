/**
 * QUA-TANG-1 — gift card ở quầy (/api/pos/gift-card). Route chỉ nhận yêu cầu, kiểm quyền, gọi utils/giftCard.js (mọi quy tắc + SQL ở đó).
 * - Mệnh giá + cài đặt: đọc thì mọi nhân viên (quầy bán); thêm / sửa / bật / tắt / đổi cài đặt CHỈ chủ quán + PIN chủ quán (khuôn goi-nap.js —
 *   thẻ "trả ít → vào nhiều" là lối tạo tiền trong ví). Không xoá cứng: thẻ đã bán trỏ tới mệnh giá — bớt = tắt.
 * - Bán: KHÔNG ở đây — đi đúng POST /api/pos/orders (thân `gift_card`), giá do máy chủ tra.
 * - Nhập mã vào ví khách: quyền nạp tiền (topup_balance — hôm nay chỉ chủ quán), giới hạn thử theo (nhân viên, khách).
 * - Huỷ mã chưa nhập: chủ quán + PIN + lý do; không hoàn tiền tự động (C3).
 */
const express = require('express');
const { authenticate, checkPermission } = require('../middleware/auth');
const { query, queryOne, run } = require('../database');
const anhThe = require('../utils/anhThe');   // ANH-THE-1: ảnh mệnh giá — luật MỘT chỗ
const { normalizePhone } = require('../utils/helpers');
const { chanKhoa } = require('../khoa_khach/duLieu');   // KHOA-KH-1: khách đang khoá — chặn việc khách đứng ở quầy
const { chiChuHoac, xacNhanPin, duocLam, CHI_CHU } = require('../utils/quyenThem');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao qt_goi_nap (PIN duyệt của mình)
const { loiGhi } = require('./wallets');
const G = require('../utils/giftCard');
const csdl = require('../database');
const { getNow } = require('../utils/helpers');
const V = require('../viec/duLieu');   // VIEC-DUYET-1: sổ in + yêu cầu xin in của từng thẻ

const router = express.Router();
const chiChuQuan = chiChuHoac('qt_goi_nap', 'Chỉ chủ quán sửa gift card');
const traLoi = (res, l) => res.status(l[0]).json({ error: l[2], code: l[1] });
/** PIN chủ quán (quản lý được trao: PIN duyệt) — gọi SAU khi kiểm dữ liệu (gõ sai số không tốn lượt PIN). Sai → gửi lỗi, trả false. */
async function quaPin(req, res) {
  const sai = await xacNhanPin(req.user, req.body?.pin);
  if (!sai) return true;
  traLoi(res, sai);
  return false;
}
/** Thẻ cho màn quầy: mã CHE giữa (mã đầy đủ chỉ ra ở phiếu in — POST /in; kết quả bán / chốt phiên / xác nhận tay chỉ báo số thẻ); `in_lan_dau` theo người xem. */
const choQuay = (ds) => ds.map(({ ma, ...t }) => ({ ...t, ma_the: G.hienMa(ma, true) }));
/** VIEC-DUYET-1 (Q5-A): mỗi thẻ kèm sổ in (`so_in`) + yêu cầu xin in đang chờ / đã duyệt chờ máy in (`yeu_cau`) — không mã. */
const kemSoIn = async (ds) => {
  if (csdl.layNangCapHong()) return ds;   // nâng cấp 067 hỏng (chưa có bảng yêu cầu) → khối gift card vẫn mở như trước, chỉ thiếu sổ in
  const m = await V.choThe(csdl, ds.map((t) => Number(t.id)), getNow());
  return ds.map((t) => ({ ...t, ...(m.get(Number(t.id)) || { so_in: [], yeu_cau: null }) }));
};
const nk = require('../utils/nhatKyCaiDat');   // NHATKY-CAIDAT-1
const nkMenhGia = (id) => ({ cua: 'menh_gia', man: 'Gói nạp › Gift card', chup: (tx, kq) => ((id ?? kq?.id) == null ? {}
  : nk.chupDong(tx, 'SELECT id AS _id, ten AS _ten, ten, khach_tra, vao_tk, is_active, thu_tu FROM pos_gift_card_menh_gia WHERE id = ?', [Number(id ?? kq.id)])) });
const NK_CAI_DAT = { cua: 'gift_cai_dat', man: 'Gói nạp › Gift card', chup: (tx) => nk.chupDong(tx,
  "SELECT 'cai_dat' AS _id, 'Cài đặt gift card' AS _ten, km_toi_da_thang, han_thang FROM pos_gift_card_cai_dat WHERE id = 1") };
const bat = (x, cu) => (x === undefined ? cu : (x === 1 || x === true ? 1 : 0));   // chỉ 1 / true là bật — "0", chuỗi lạ → tắt (an toàn)

router.get('/menh-gia', authenticate, async (req, res) => {
  try { res.json({ data: await anhThe.kemAnh({ query }, 'gift', await G.menhGiaBat()) }); } catch (err) { loiGhi(res, err); }
});

router.get('/menh-gia/tat-ca', authenticate, checkPermission('manage_products'), async (req, res) => {
  try { res.json({ data: await anhThe.kemAnh({ query }, 'gift', await G.tatCaMenhGia()) }); } catch (err) { loiGhi(res, err); }
});

/** Thêm (không :id) / sửa một mệnh giá — chủ quán + PIN. */
const luuMenhGia = async (req, res) => {
  try {
    const cu = req.params.id ? await G.docMenhGia(req.params.id) : null;
    if (req.params.id && !cu) return res.status(404).json({ error: 'Không có mệnh giá này', code: 'GIFT_KHONG_BAN' });
    const b = req.body || {};
    const g = { thu_tu: 0, ...cu, ...Object.fromEntries(['ten', 'khach_tra', 'vao_tk', 'thu_tu'].filter((x) => b[x] !== undefined).map((x) => [x, b[x]])) };
    const sai = G.kiemMenhGia(g);
    if (sai) return res.status(400).json({ error: sai, code: 'GIFT_MENH_GIA_KHONG_HOP_LE' });
    if (!(await quaPin(req, res))) return undefined;
    const kq = await nk.ghi(req, nkMenhGia(cu?.id), (tx) => G.luuMenhGia(cu, g, bat(b.is_active, cu ? cu.is_active : 1), req.user.username, tx));
    return res.json({ success: true, data: await G.docMenhGia(kq.id) });
  } catch (err) {
    if (nk.traLoi(res, err)) return undefined;
    return loiGhi(res, err);
  }
};
router.post('/menh-gia', authenticate, chiChuQuan, luuMenhGia);
router.put('/menh-gia/:id', authenticate, chiChuQuan, nk.choKhoiPhuc('menh_gia'), luuMenhGia);

router.get('/cai-dat', authenticate, async (req, res) => {
  try { res.json({ success: true, ...(await G.docCaiDat()) }); } catch (err) { loiGhi(res, err); }
});

router.put('/cai-dat', authenticate, chiChuQuan, async (req, res) => {
  try {
    const { han_thang: han, km_toi_da_thang: km } = req.body || {};
    if (!Number.isInteger(han) || han < 1 || han > 120 || !Number.isInteger(km) || km < 0 || km > 100) {
      return res.status(400).json({ error: 'Hạn nhận mã 1–120 tháng; số thẻ khuyến mãi / khách / tháng 0–100', code: 'GIFT_CAI_DAT_KHONG_HOP_LE' });
    }
    if (!(await quaPin(req, res))) return undefined;
    await nk.ghi(req, NK_CAI_DAT, (tx) => G.luuCaiDat({ han_thang: han, km_toi_da_thang: km }, req.user.username, tx));
    return res.json({ success: true, ...(await G.docCaiDat()) });
  } catch (err) {
    return loiGhi(res, err);
  }
});

router.post('/nhap', authenticate, checkPermission('topup_balance'), async (req, res) => {
  try {
    const sdt = normalizePhone(req.body?.phone);
    if (!sdt) return res.status(400).json({ error: 'SĐT không hợp lệ', code: 'SDT_KHONG_HOP_LE' });
    if (await chanKhoa(res, sdt)) return undefined;
    const kq = await G.nhapCoGioiHan({ noi: `giftq#${req.user.id}`, sdt, ma: req.body?.ma, nguoi: req.user.username });
    if (kq.loi) return traLoi(res, kq.loi);
    return res.json({ success: true, vao_tk: kq.vao_tk, so_du_vi: kq.so_du, da_nhap_truoc: kq.daNhapTruoc });
  } catch (err) {
    return loiGhi(res, err);
  }
});

router.get('/khach/:phone', authenticate, async (req, res) => {
  try {
    const sdt = normalizePhone(req.params.phone);
    if (!sdt) return res.status(400).json({ error: 'SĐT không hợp lệ', code: 'SDT_KHONG_HOP_LE' });
    return res.json({ data: await kemSoIn(choQuay(await G.theCuaKhach(sdt, req.user.username))) });
  } catch (err) {
    return loiGhi(res, err);
  }
});

router.get('/don/:orderId', authenticate, async (req, res) => {
  try { res.json({ data: await kemSoIn(choQuay(await G.theCuaDon(req.params.orderId, req.user.username))) }); } catch (err) { loiGhi(res, err); }
});

/**
 * In / in lại phiếu (chủ quán Q4: chỉ thẻ CHƯA nhập) — cộng lần in, trả mã ĐẦY ĐỦ cho tờ in; lan_in ≥ 2 → tờ in dòng "IN LẠI · LẦN n".
 * Thân nêu ĐÚNG MỘT ngữ cảnh: `order_id` (màn kết thúc / Lịch sử đơn) hoặc `phone` (hồ sơ khách) — thẻ ngoài ngữ cảnh → 409. Không PIN: chỉ in lần đầu thẻ
 * mình bán (người tạo phiên); in lại / thẻ người khác hoặc App bán: chủ quán + `pin` (luật ở giftCard.ghiLanIn).
 */
router.post('/in', authenticate, async (req, res) => {
  try {
    const { ids, order_id: orderId, phone } = req.body || {};
    const sdt = phone === undefined ? null : normalizePhone(phone);
    if (!Array.isArray(ids) || !ids.length || ids.length > G.SO_THE_TOI_DA || !ids.every((x) => Number.isInteger(x) && x > 0)
      || (orderId === undefined) === (phone === undefined) || (orderId !== undefined && !(Number.isInteger(orderId) && orderId > 0)) || (phone !== undefined && !sdt)) {
      return res.status(400).json({ error: `Chọn 1–${G.SO_THE_TOI_DA} thẻ của một đơn hoặc một khách để in`, code: 'GIFT_CARD_KHONG_HOP_LE' });
    }
    const coPin = req.body.pin !== undefined;
    if (coPin && !duocLam(req.user, 'qt_goi_nap')) return res.status(403).json({ error: 'In lại phiếu gift card chỉ chủ quán', code: 'CHI_CHU_QUAN' });
    if (coPin && !(await quaPin(req, res))) return undefined;
    const kq = await G.giaoDich(async (tx) => {
      const luc = getNow();
      const r = await G.ghiLanIn(tx, [...new Set(ids)], { orderId, sdt, nguoi: req.user.username, chuQuanPin: coPin }, luc);
      if (!r.loi && coPin && !csdl.layNangCapHong()) await V.ghiInThang(tx, r, req.user.username, luc);   // Q6: chủ quán in thẳng cũng là một dòng sổ in
      return r;
    });
    if (kq.loi) return traLoi(res, kq.loi);
    return res.json({ success: true, data: kq.map((t) => ({ ...t, ma_the: G.hienMa(t.ma), link_qr: G.LINK_NHAN + t.ma })) });
  } catch (err) {
    return loiGhi(res, err);
  }
});

// QUYEN-THEM-1 (soát vòng 1): huỷ thẳng thẻ khách đã trả tiền KHÔNG nằm trong quyền thêm "Gói nạp tiền, gift card (cài + in lại phiếu)" — chỉ chủ quán
// như cũ (người khác xin qua việc huy_gift, theo Cài đặt việc).
router.post('/:id/huy', authenticate, chiChuHoac(CHI_CHU, 'Chỉ chủ quán sửa gift card'), async (req, res) => {
  try {
    const ld = G.kiemLyDoHuy(req.body);
    if (ld.loi) return traLoi(res, ld.loi);
    if (!(await quaPin(req, res))) return undefined;
    const kq = await G.giaoDich((tx) => G.huyThe(tx, { id: Number(req.params.id), lyDo: ld.lyDo, nguoi: req.user.username }));
    if (kq.loi) return traLoi(res, kq.loi);
    return res.json({ success: true });
  } catch (err) {
    return loiGhi(res, err);
  }
});

anhThe.gan(router, 'gift', { db: { queryOne, run }, loiGhi });   // ANH-THE-1: PUT / DELETE /menh-gia/:ma/anh (chủ quán) + GET công khai /menh-gia/anh/:id/:phienBan

module.exports = router;
