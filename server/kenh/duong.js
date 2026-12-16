/**
 * KENH-1a — đường /api/pos/kenh: nhận yêu cầu, kiểm quyền (ở MÁY CHỦ), gọi tinh.js / duLieu.js.
 * - GET  /             kênh ĐANG BẬT + bảng giá kênh (quầy — chỉ để hiển thị; máy chủ tính lại lúc ghi đơn). Mọi nhân viên đăng nhập.
 * - GET  /tat-ca       mọi kênh + giá riêng (Cài đặt › Kênh bán) — manage_products.
 * - POST /  · PUT /:id · PUT /:id/gia-rieng   CHỈ chủ quán + PIN chủ quán (% kênh / giá riêng là lối đổi tiền — khuôn goi-nap.js), nhật ký Cài đặt.
 * - POST /don          tạo đơn sàn — mọi nhân viên đăng nhập (chủ quán 01.11: ai nhập cũng được). Thân / dòng chỉ nhận DANH SÁCH TRẮNG khoá: không
 *                      SĐT, ví, điểm, voucher, mã, gói, nạp, gift, giao… (khoá lạ → 400 KENH_KHONG_NHAN — tự chặn cả khoá thêm sau này).
 *                      MỘT giao dịch qua chongTrung.motLan — `ma_gui` BẮT BUỘC (bấm hai lần / mạng chập gửi lại → kết quả lần đầu, không đơn thứ hai).
 */
const express = require('express');
const csdl = require('../database');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const { loiGhi } = require('../routes/wallets');
const { getNow } = require('../utils/helpers');
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const { motLan } = require('../utils/chongTrung');
const { laTrungKhoa } = require('../kho/tinh');
const nk = require('../utils/nhatKyCaiDat');
const tinh = require('./tinh');
const duLieu = require('./duLieu');

const router = express.Router();
const KHOA_THAN = ['kenh_id', 'ma_san', 'ten_khach', 'giam_quan', 'items', 'ma_gui'];
const KHOA_DONG = ['product_id', 'sx_product_type', 'sx_product_id', 'quantity', 'co', 'topping', 'note', 'gia_sua'];
const KHOA_KENH = ['ten', 'tien_to', 'mau', 'bat', 'cong_pn', 'phi_pn', 'thue_pn', 'thu_tu'];
const PN_TOI_DA = 1000;   // % phần nghìn: 0–100%
const TEN_TOI_DA = 40;
const TEN_KHACH_TOI_DA = 60;

const loi = (res, status, code, error) => res.status(status).json({ error, code });
const laDoiTuong = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const khoaLa = (o, ds) => Object.keys(o).filter((k) => !ds.includes(k));
const chiChuQuan = (req, res, next) => (req.user.role === 'owner' ? next()
  : loi(res, 403, 'CHI_CHU_QUAN', 'Chỉ chủ quán thêm / sửa kênh bán và giá kênh'));
/** PIN chủ quán — gọi SAU khi kiểm dữ liệu (gõ sai không tốn lượt PIN). Sai → gửi lỗi, trả false. */
async function quaPin(req, res) {
  const pin = await kiemPinChuQuan(req.body?.pin);
  if (!pin.loi) return true;
  res.status(pin.loi[0]).json({ error: pin.loi[2], code: pin.loi[1] });
  return false;
}
const nkKenh = (id) => ({ cua: 'kenh', man: 'Kênh bán', chup: (tx, kq) => ((id ?? kq?.lastInsertRowid) == null ? {}
  : nk.chupDong(tx, `SELECT id AS _id, ten AS _ten, ten, tien_to, mau, bat, cong_pn, phi_pn, thue_pn, thu_tu FROM pos_kenh WHERE id = ?`,
    [Number(id ?? kq.lastInsertRowid)])) });
const nkGiaRieng = (kenhId, spId) => ({ cua: 'kenh', man: 'Kênh bán', chup: (tx) => nk.chupDong(tx, `SELECT p.id AS _id,
  (SELECT ten FROM pos_kenh WHERE id = ?) || ' › ' || p.name AS _ten, (SELECT gia FROM pos_gia_kenh WHERE kenh_id = ? AND product_id = p.id) AS gia_rieng
  FROM pos_products p WHERE p.id = ?`, [kenhId, kenhId, spId]) });

/** Kênh đủ trường (sau khi gộp phần sửa vào kênh cũ) → { kenh } chuẩn hoá | { sai: lời }. */
function kiemKenh(g) {
  const ten = typeof g.ten === 'string' ? g.ten.trim() : '';
  if (!ten || ten.length > TEN_TOI_DA) return { sai: `Tên kênh không được trống (tối đa ${TEN_TOI_DA} ký tự)` };
  const tienTo = tinh.kiemTienTo(g.tien_to);
  if (!tienTo) return { sai: 'Tiền tố 1–4 chữ cái, không dùng HD / APP (số hoá đơn của quầy / App)' };
  if (typeof g.mau !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(g.mau)) return { sai: 'Màu dạng #RRGGBB' };
  if (![0, 1, true, false].includes(g.bat)) return { sai: 'Bật / tắt không hợp lệ' };
  for (const k of ['cong_pn', 'phi_pn', 'thue_pn']) {
    if (!tinh.soNguyenKhongAm(g[k]) || g[k] > PN_TOI_DA) return { sai: '% cộng giá / phí / thuế: số nguyên phần nghìn từ 0 tới 1000 (25% = 250)' };
  }
  if (!Number.isInteger(g.thu_tu)) return { sai: 'Thứ tự phải là số nguyên' };
  return { kenh: { ...g, ten, tien_to: tienTo, bat: g.bat === true || g.bat === 1 ? 1 : 0 } };
}

router.get('/', authenticate, async (req, res) => {
  try {
    const ds = await duLieu.dsKenh(csdl, true);
    res.json({ data: await Promise.all(ds.map(async (k) => ({ ...k, bang_gia: await duLieu.bangGia(csdl, k) }))) });
  } catch (err) {
    loiMayChu(res, err, 'đọc kênh bán');
  }
});

router.get('/tat-ca', authenticate, checkPermission('manage_products'), async (req, res) => {
  try {
    const ds = await duLieu.dsKenh(csdl, false);
    res.json({ data: await Promise.all(ds.map(async (k) => ({ ...k, bang_gia: await duLieu.bangGia(csdl, k) }))) });
  } catch (err) {
    loiMayChu(res, err, 'đọc kênh bán');
  }
});

router.post('/', authenticate, chiChuQuan, async (req, res) => {
  try {
    const b = laDoiTuong(req.body) ? req.body : {};
    const k = kiemKenh({ ten: b.ten, tien_to: b.tien_to, mau: b.mau, bat: b.bat ?? 0, cong_pn: b.cong_pn, phi_pn: b.phi_pn, thue_pn: b.thue_pn, thu_tu: b.thu_tu ?? 0 });
    if (k.sai) return loi(res, 400, 'KENH_SAI', k.sai);
    if (!(await quaPin(req, res))) return undefined;
    const g = k.kenh;
    const now = getNow();
    const r = await nk.ghi(req, nkKenh(), (tx) => tx.run(`INSERT INTO pos_kenh (ten, tien_to, mau, bat, cong_pn, phi_pn, thue_pn, thu_tu, luc_tao, luc_sua)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [g.ten, g.tien_to, g.mau, g.bat, g.cong_pn, g.phi_pn, g.thue_pn, g.thu_tu, now, now]));
    return res.json({ success: true, data: await duLieu.docKenh(csdl, Number(r.lastInsertRowid)) });
  } catch (err) {
    if (laTrungKhoa(err)) return loi(res, 400, 'TIEN_TO_TRUNG', 'Tiền tố này đã có kênh khác dùng');
    return loiGhi(res, err);
  }
});

router.put('/:id', authenticate, chiChuQuan, async (req, res) => {
  try {
    const b = laDoiTuong(req.body) ? req.body : {};
    const cu = await duLieu.docKenh(csdl, Number(req.params.id));
    if (!cu) return loi(res, 404, 'KENH_KHONG_CO', 'Không có kênh này');
    const g = { ...cu };
    for (const x of KHOA_KENH) if (b[x] !== undefined) g[x] = b[x];
    const k = kiemKenh(g);
    if (k.sai) return loi(res, 400, 'KENH_SAI', k.sai);
    if (!(await quaPin(req, res))) return undefined;
    const m = k.kenh;
    await nk.ghi(req, nkKenh(cu.id), (tx) => tx.run(`UPDATE pos_kenh SET ten = ?, tien_to = ?, mau = ?, bat = ?, cong_pn = ?, phi_pn = ?, thue_pn = ?, thu_tu = ?,
      luc_sua = ? WHERE id = ?`, [m.ten, m.tien_to, m.mau, m.bat, m.cong_pn, m.phi_pn, m.thue_pn, m.thu_tu, getNow(), cu.id]));
    return res.json({ success: true, data: await duLieu.docKenh(csdl, cu.id) });
  } catch (err) {
    if (laTrungKhoa(err)) return loi(res, 400, 'TIEN_TO_TRUNG', 'Tiền tố này đã có kênh khác dùng');
    return loiGhi(res, err);
  }
});

/** Giá riêng một món ở một kênh (cỡ Thường): `gia` số nguyên > 0, hoặc null = bỏ giá riêng (về giá theo %). */
router.put('/:id/gia-rieng', authenticate, chiChuQuan, async (req, res) => {
  try {
    const b = laDoiTuong(req.body) ? req.body : {};
    const kenh = await duLieu.docKenh(csdl, Number(req.params.id));
    if (!kenh) return loi(res, 404, 'KENH_KHONG_CO', 'Không có kênh này');
    const sp = Number.isInteger(b.product_id) ? await csdl.queryOne('SELECT id FROM pos_products WHERE id = ? AND is_active = 1', [b.product_id]) : null;
    if (!sp) return loi(res, 400, 'GIA_RIENG_SAI', 'Món không tồn tại hoặc đã ngừng bán');
    if (b.gia !== null && !(Number.isInteger(b.gia) && b.gia > 0)) return loi(res, 400, 'GIA_RIENG_SAI', 'Giá riêng là số đồng nguyên lớn hơn 0 (để trống = theo %)');
    if (!(await quaPin(req, res))) return undefined;
    await nk.ghi(req, nkGiaRieng(kenh.id, sp.id), (tx) => (b.gia === null
      ? tx.run('DELETE FROM pos_gia_kenh WHERE kenh_id = ? AND product_id = ?', [kenh.id, sp.id])
      : tx.run('INSERT OR REPLACE INTO pos_gia_kenh (kenh_id, product_id, gia) VALUES (?, ?, ?)', [kenh.id, sp.id, b.gia])));
    return res.json({ success: true, data: { ...kenh, bang_gia: await duLieu.bangGia(csdl, kenh) } });
  } catch (err) {
    return loiGhi(res, err);
  }
});

/** Lỗi thân đơn sàn trước giao dịch → [status, code, lời] | null. */
function kiemThanDon(b) {
  if (!laDoiTuong(b)) return [400, 'KENH_KHONG_NHAN', 'Đơn sàn không hợp lệ'];
  const la = khoaLa(b, KHOA_THAN);
  if (la.length) return [400, 'KENH_KHONG_NHAN', `Đơn sàn không nhận: ${la.join(', ')} (không khách, ví, điểm, mã, voucher, gói, giao)`];
  if (!Array.isArray(b.items) || !b.items.length) return [400, 'GIO_TRONG', 'Đơn chưa có món'];
  for (const d of b.items) {
    if (!laDoiTuong(d)) return [400, 'KENH_KHONG_NHAN', 'Dòng món không hợp lệ'];
    const laDong = khoaLa(d, KHOA_DONG);
    if (laDong.length) return [400, 'KENH_KHONG_NHAN', `Đơn sàn không nhận: ${laDong.join(', ')}`];
    if (d.gia_sua !== undefined && !tinh.soNguyenKhongAm(d.gia_sua)) return [400, 'GIA_SUA_SAI', 'Giá sửa là số đồng nguyên từ 0'];
  }
  if (b.ma_gui === undefined || b.ma_gui === null) return [400, 'KHOA_GUI_SAI', 'Mã lượt bấm không hợp lệ'];
  if (!tinh.chuanMaSan(b.ma_san)) return [400, 'MA_SAN_SAI', 'Gõ mã đơn của sàn (chữ, số, - hoặc #; tối đa 30 ký tự)'];
  if (b.ten_khach != null && (typeof b.ten_khach !== 'string' || b.ten_khach.trim().length > TEN_KHACH_TOI_DA)) {
    return [400, 'TEN_KHACH_SAI', `Tên khách tối đa ${TEN_KHACH_TOI_DA} ký tự`];
  }
  if (b.giam_quan !== undefined && !tinh.soNguyenKhongAm(b.giam_quan)) return [400, 'GIAM_QUAN_SAI', 'Giảm quán chịu là số đồng nguyên từ 0'];
  if (!Number.isInteger(b.kenh_id)) return [400, 'KENH_TAT', 'Chọn kênh đang bật'];
  return null;
}

router.post('/don', authenticate, async (req, res) => {
  try {
    const b = req.body;
    const sai = kiemThanDon(b);
    if (sai) return loi(res, ...sai);
    const nguoi = req.user.username;
    const maSan = String(b.ma_san).trim();
    const maSanChuan = tinh.chuanMaSan(b.ma_san);
    const tenKhach = b.ten_khach ? b.ten_khach.trim() : null;
    const giam = b.giam_quan ?? 0;
    const kq = await motLan({ ma: b.ma_gui, duong: 'kenh/don', nguoi, than: { kenh_id: b.kenh_id, ma_san: maSanChuan, ten_khach: tenKhach, giam, items: b.items } },
      async (tx) => {
        const kenh = await duLieu.docKenh(tx, b.kenh_id);
        if (!kenh || Number(kenh.bat) !== 1) return { huy: true, status: 400, body: { error: 'Kênh này đang tắt — bật ở Cài đặt › Kênh bán', code: 'KENH_TAT' } };
        const d = await duLieu.dungDong(tx, { kenh, items: b.items, nguoi });
        if (d.loi) return { huy: true, ...d.loi };
        const tien = tinh.tienDon(d.dong, giam, kenh.phi_pn, kenh.thue_pn);
        if (giam > tien.tong_gia_kenh) {
          return { huy: true, status: 400, body: { error: 'Giảm quán chịu không lớn hơn tổng giá kênh', code: 'GIAM_QUAN_SAI' } };
        }
        const now = getNow();
        const r = await duLieu.ghiDonSan(tx, { kenh, maSan, maSanChuan, tenKhach, giam, dong: d.dong, tien }, { nguoi, now });
        if (r.trung) {
          const cu = await duLieu.donCuaMaSan(tx, kenh.id, maSanChuan);
          return { huy: true, status: 409, body: { code: 'MA_SAN_TRUNG',
            error: `Mã đơn ${kenh.ten} ${maSanChuan} đã nhập${cu ? ` lúc ${cu.luc.slice(11, 16)} ${cu.luc.slice(8, 10)}/${cu.luc.slice(5, 7)} (đơn ${cu.code.split('-').pop()})` : ''}` } };
        }
        if (r.loi) return { huy: true, ...r.loi };
        return { status: 200, body: { success: true, order: r.order } };
      });
    return res.status(kq.status).json(kq.body);
  } catch (err) {
    return loiGhi(res, err);
  }
});

module.exports = router;
module.exports.KHOA_THAN = KHOA_THAN;
module.exports.KHOA_DONG = KHOA_DONG;
