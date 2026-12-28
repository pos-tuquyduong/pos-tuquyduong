/**
 * THUE-MAU-1 — /api/pos/thue: thuế của MỘT hộ; hai hộ khác chủ không bao giờ đứng chung một số. Không gửi `ho` → hộ ĐANG bán. Màn đã hiện hộ nào thì gửi kèm
 * `ho` đó ở mọi lời gọi sau (quầy tự đổi hộ giữa chừng cũng không ghi nhầm); hộ đã TẮT vẫn xem, khai được cho phần đã bán. Hộ KHÁC hộ đang bán: chỉ người có
 * quyền "đơn của hộ khác" (cùng luật màn Đơn, ho/loc.js hoXemDon), không có → 403 KHONG_DUOC_XEM_HO_KHAC.
 *   GET    /?nam=YYYY        view_reports — các tháng, tổng, số gõ eTax, mốc, đã nộp
 *   GET    /so?thang=YYYY-MM view_reports — một sổ doanh thu (đã chốt: đúng bản đã chốt)
 *   GET    /so/pdf, /so/excel?thang=   view_reports — tệp tờ S1a-HKD một trang A4 / Excel (cùng các dòng với màn)
 *   GET    /loai-hinh        view_reports — loại hình của hộ + nhóm món, món, luật theo năm
 *   PUT    /loai-hinh        { loai, khoa?, nghe | null, pin }
 *   PUT    /luat             { tu_nam, moc, nghe: [{ ma?, ten?, goi, gtgt, tncn }], pin } — chung cho mọi hộ
 *   DELETE /luat/:nam        { pin }
 *   POST   /nop              { nam, tong, ngay_nop, pin } — tong = số tổng chủ quán đọc trên eTax, phải bằng số máy
 *   DELETE /nop/:nam         { pin } — bấm nhầm; dòng cũ còn trong bảng
 *   GET    /tu-dong?sau=<id>  khoá sao lưu tự động `posk_…` (Authorization: Bearer), không vé đăng nhập — tối đa SO_MOI_LAN sổ ĐÃ CHỐT có id > sau, MỌI hộ,
 *                       mỗi sổ một tệp PDF riêng: { so: [{ id, ho_id, thang, ma, ten_tep, pdf (base64) }], con_nua }. Script Google Drive nhớ id cuối đã lưu.
 * Cửa ghi: CHỈ chủ quán + PIN chủ quán (S5), vào Nhật ký Cài đặt cùng giao dịch. Mọi cửa đọc chốt bù trước khi trả số.
 */
const express = require('express');
const csdl = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { loiGhi } = require('../routes/wallets');
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const { chiChuHoac, CHI_CHU, duocLam, QT_DON_HO_KHAC } = require('../utils/quyenThem');
const nk = require('../utils/nhatKyCaiDat');
const { hoDangXem } = require('../ho/loc');
const khoaTuDong = require('../utils/khoaSaoLuuPos');
const S = require('./soThue');
const T = require('./tinh');
const { getNow } = require('../utils/helpers');
const To = require('./to');

const router = express.Router();
const MAN = 'Báo cáo › Thuế';
const loi = (res, status, code, error) => res.status(status).json({ error, code });
const xem = checkPermission('view_reports');
const chiChu = chiChuHoac(CHI_CHU, 'Chỉ chủ quán đổi được phần thuế');

/** Bọc một cửa: lỗi có mã → trả đúng mã; còn lại → loiGhi (kho bận, mất kết nối, 500). */
const cua = (lam) => async (req, res) => {
  try { await lam(req, res); } catch (e) { if (e.code && e.status) loi(res, e.status, e.code, e.message); else loiGhi(res, e); }
};
/** Hộ của lời gọi: `ho` màn gửi (query hoặc thân) → đúng hộ đó, kể cả đã tắt; không gửi → hộ đang bán. Kèm danh sách hộ đã tắt khác (người được xem hộ khác). */
async function hoCua(req) {
  const gui = req.query.ho ?? req.body?.ho, ds = await S.cacHo(csdl), dangBan = (await hoDangXem(csdl))?.id ?? 1, id = gui === undefined || gui === null ? dangBan : Number(gui), ho = ds.find((h) => h.id === id);
  const xemKhac = duocLam(req.user, QT_DON_HO_KHAC);
  if (!ho) throw Object.assign(new Error('Không thấy hộ kinh doanh này'), { status: 404, code: 'HO_KHONG_CO' });
  if (id !== dangBan && !xemKhac) throw Object.assign(new Error('Bạn chưa được trao quyền xem số thuế của hộ kinh doanh khác'), { status: 403, code: 'KHONG_DUOC_XEM_HO_KHAC' });
  return { ...ho, da_tat: ds.filter((h) => xemKhac && !h.dang_dung && h.id !== id).map((h) => ({ id: h.id, ten: h.ten })) };
}
/** Câu trả lời của màn Thuế: số của năm + các hộ đã tắt (để mở xem). */
const traNam = async (ho, nam) => ({ ...(await S.namThue(csdl, ho, nam)), ho_da_tat: ho.da_tat });
/** PIN chủ quán đúng → true; thiếu → 403 CAN_PIN_CHU_QUAN (không ăn lượt thử); sai → lỗi của pinChuQuan. */
async function quaPin(req, res) {
  const pin = req.body?.pin;
  if (pin === undefined || pin === null || String(pin).trim() === '') { loi(res, 403, 'CAN_PIN_CHU_QUAN', 'Cần PIN chủ quán'); return false; }
  const { loi: sai } = await kiemPinChuQuan(pin);
  if (sai) loi(res, sai[0], sai[1], sai[2]);
  return !sai;
}

const pt = (v) => `${String(v / 100).replace('.', ',')}%`;
const tenLoai = async (q) => new Map((await S.docLuat(q)).flatMap((l) => l.nghe.map((n) => [n.ma, n.goi])));
const chupNghe = ({ id: hoId, ten: tenHo }) => async (tx) => {
  const goi = await tenLoai(tx), ds = await tx.query(`SELECT n.loai, n.khoa, n.nghe, CASE n.loai WHEN 'mon' THEN (SELECT name FROM pos_products WHERE id = CAST(n.khoa AS INTEGER)) ELSE n.khoa END AS ten, (SELECT ten FROM pos_nhom_mon g WHERE g.ma = n.khoa) AS ten_nhom
    FROM pos_thue_nghe n WHERE n.ho_id = ?`, [hoId]);
  return Object.fromEntries(ds.map((r) => [`thue:${hoId}:${r.loai}:${r.khoa}`, { ten: `${tenHo} · ${r.loai === 'quan' ? 'cả quán' : r.loai === 'nhom' ? `nhóm ${r.ten_nhom ?? r.khoa}` : r.ten ?? r.khoa}`, cot: { loai_hinh: goi.get(r.nghe) ?? r.nghe } }]));
};
const chupLuat = async (tx) => Object.fromEntries((await S.docLuat(tx)).map((l) => [`luat:${l.tu_nam}`, { ten: `Luật từ năm ${l.tu_nam}`,
  cot: { moc: l.moc, cac_loai: l.nghe.map((n) => `${n.goi} ${pt(n.gtgt)} + ${pt(n.tncn)}`).join('; ') } }]));
const chupNop = ({ id: hoId, ten: tenHo }) => (tx) => nk.chupDong(tx, "SELECT 'nop:' || ho_id || ':' || nam AS _id, ? || ' · năm ' || nam AS _ten, tong || 'đ, ngày ' || ngay_nop AS da_nop FROM pos_thue_nop WHERE ho_id = ? AND huy_luc IS NULL", [tenHo, hoId]);

router.get('/', authenticate, xem, cua(async (req, res) => { await S.chotBu(csdl); res.json(await traNam(await hoCua(req), req.query.nam)); }));
const laySo = async (req) => { await S.chotBu(csdl); return S.motSo(csdl, await hoCua(req), req.query.thang); };
const guiTep = (res, { buffer, ten }, kieu) => res.set({ 'Content-Type': kieu, 'Content-Disposition': `attachment; filename="${ten}"`, 'Cache-Control': 'no-store' }).send(buffer);
router.get('/so', authenticate, xem, cua(async (req, res) => {
  const so = await laySo(req);
  res.json({ ...so, dong: To.dongTo(so), chan: To.chanTo(so), ten_tep: To.tenTep(so), mau: { so: To.MAU_SO, kem_theo: To.KEM_THEO, ten: To.TEN_SO } });
}));
router.get('/so/pdf', authenticate, xem, cua(async (req, res) => guiTep(res, await To.tepPdf(await laySo(req)), 'application/pdf')));
router.get('/so/excel', authenticate, xem, cua(async (req, res) => guiTep(res, To.tepExcel(await laySo(req)), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')));
/** Loại hình của hộ như màn cần: đã đặt gì, từng món đang tính loại nào ở năm `nam` (tinh.ngheCuaMon — màn không tự suy). */
async function loaiHinh(ho, nam) {
  const mon = await csdl.query('SELECT id, name, category FROM pos_products WHERE is_active = 1 ORDER BY name'), ten = new Map((await csdl.query('SELECT ma, ten FROM pos_nhom_mon ORDER BY thu_tu, id')).map((g) => [g.ma, g.ten]));
  const ma = [...ten.keys(), ...mon.map((m) => String(m.category || '')).filter((x) => !ten.has(x))].filter((x, i, a) => a.indexOf(x) === i && mon.some((m) => String(m.category || '') === x));
  const dat = await S.docNghe(csdl, ho.id), luat = await S.docLuat(csdl), nghe = T.luatCua(luat, Number(nam) || Number(getNow().slice(0, 4))).nghe;
  return { ho: { id: ho.id, ten: ho.ten }, dat, luat, quan: T.ngheCuaMon(T.CHUNG, '', dat, nghe), nhom: ma.map((x) => ({ ma: x, ten: ten.get(x) || x || 'Chưa xếp nhóm' })), mon: mon.map((m) => ({ id: Number(m.id), ten: m.name, nhom: String(m.category || ''), nghe: T.ngheCuaMon(Number(m.id), String(m.category || ''), dat, nghe) })) };
}
router.get('/loai-hinh', authenticate, xem, cua(async (req, res) => res.json(await loaiHinh(await hoCua(req), req.query.nam))));

router.put('/loai-hinh', authenticate, chiChu, cua(async (req, res) => {
  const b = req.body || {}, ho = await hoCua(req);
  await S.kiemNghe(csdl, b);
  if (!(await quaPin(req, res))) return;
  await nk.ghi(req, { cua: 'thue_loai_hinh', man: MAN, chup: chupNghe(ho) }, (tx) => S.datNghe(tx, ho.id, b, req.user.username));
  res.json(await loaiHinh(ho, b.nam));
}));
router.put('/luat', authenticate, chiChu, cua(async (req, res) => {
  const b = req.body || {};
  await S.kiemLuat(csdl, b);
  if (!(await quaPin(req, res))) return;
  await nk.ghi(req, { cua: 'thue_luat', man: MAN, chup: chupLuat }, (tx) => S.datLuat(tx, b, req.user.username));
  res.json({ success: true, luat: await S.docLuat(csdl) });
}));
router.delete('/luat/:nam', authenticate, chiChu, cua(async (req, res) => {
  if (!(await quaPin(req, res))) return;
  await nk.ghi(req, { cua: 'thue_luat', man: MAN, chup: chupLuat }, (tx) => S.boLuat(tx, req.params.nam));
  res.json({ success: true, luat: await S.docLuat(csdl) });
}));
router.post('/nop', authenticate, chiChu, cua(async (req, res) => {
  const b = req.body || {}, ho = await hoCua(req);
  await S.chotBu(csdl);
  await S.kiemNop(csdl, ho, b);
  if (!(await quaPin(req, res))) return;
  await nk.ghi(req, { cua: 'thue_nop', man: MAN, chup: chupNop(ho) }, (tx) => S.danhDauNop(tx, ho, b, req.user.username));
  res.json(await traNam(ho, b.nam));
}));
router.delete('/nop/:nam', authenticate, chiChu, cua(async (req, res) => {
  const ho = await hoCua(req);
  if (!(await quaPin(req, res))) return;
  await nk.ghi(req, { cua: 'thue_nop', man: MAN, chup: chupNop(ho) }, (tx) => S.boNop(tx, ho.id, req.params.nam, req.user.username));
  res.json(await traNam(ho, req.params.nam));
}));

const SO_MOI_LAN = 6;
router.get('/tu-dong', cua(async (req, res) => {
  if (khoaTuDong.chanLuot(`thue:${req.ip}`)) return loi(res, 429, 'QUA_NHIEU_LAN', 'Gọi quá nhiều lần — thử lại sau ít phút');
  const m = /^Bearer (\S+)$/.exec(req.headers.authorization || '');
  if (!m || !(await khoaTuDong.khoaDung(m[1]))) return loi(res, 401, 'CHUA_DANG_NHAP', 'Chưa đăng nhập hoặc phiên đã hết — đăng nhập lại');
  const sau = req.query.sau === undefined ? 0 : /^\d{1,9}$/.test(String(req.query.sau)) ? Number(req.query.sau) : NaN;
  if (Number.isNaN(sau)) return loi(res, 400, 'SAU_SAI', 'Tham số sau phải là số');
  await S.chotBu(csdl);
  const { ds, con_nua } = await S.soChotSau(csdl, sau, SO_MOI_LAN), so = [];
  for (const x of ds) { const p = await To.tepPdf(x); so.push({ id: x.id, ho_id: x.ho_id, thang: x.thang, ma: x.ma, ten_tep: p.ten, pdf: p.buffer.toString('base64') }); }
  return res.set('Cache-Control', 'no-store').json({ so, con_nua });
}));

module.exports = router;
