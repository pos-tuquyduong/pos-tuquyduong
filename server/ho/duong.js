/**
 * DONVI-1a — đường /api/pos/ho: danh sách hộ kinh doanh, lịch khung giờ tự đổi hộ, đổi hộ ngay (chủ quán duyệt kế hoạch 18.12).
 * - GET  /           quyền manage_settings — hộ (hộ 1 = Thông tin quán), lịch, hộ mặc định, đổi tay, hộ đang bán.
 * - POST /           thêm hộ — CHỈ chủ quán + PIN chủ quán (Q5).
 * - PUT  /lich       lưu lịch + hộ mặc định — chủ quán + PIN (Q5). Khung nửa mở [Từ, Đến), nối liền, không qua nửa đêm (Q1); theo thứ / ngày cụ thể
 *                    (LICH-HO-2). Ngày cụ thể đã qua: GET không trả, lần lưu kế tiếp dọn.
 * - PUT  /:id        sửa / tắt hộ ≥ 2 — chủ quán + PIN. Hộ 1 sửa ở hộp Thông tin quán (cửa PUT /settings có sẵn).
 * - POST /doi-tay    đổi hộ đang bán tới hết khung (Q3) — quyền manage_settings + PIN chủ quán (Q4).
 * Thứ tự kiểm: quyền → dữ liệu (gõ sai không tốn lượt PIN) → có PIN (thiếu → 403 CAN_PIN_CHU_QUAN, không ăn lượt) → đúng PIN → ghi.
 * Mọi lần ghi qua nhật ký Cài đặt (nk.ghi — ai · lúc · cũ → mới, cùng giao dịch). Không cột / khoá bí mật nào (khoá cổng thanh toán chỉ ở biến môi trường).
 */
const express = require('express');
const csdl = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { loiGhi } = require('../routes/wallets');
const { getNow } = require('../utils/helpers');
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const { chiChuHoac, xacNhanPin } = require('../utils/quyenThem');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao qt_ho_kenh (PIN duyệt của mình)
const { KHOA_QUAN, kiemCaiDat } = require('../utils/thongTinQuan');
const nk = require('../utils/nhatKyCaiDat');
const { ngayDaQua, kiemLich, hoTheoGio, hanDoiTay, doiTayConHan } = require('./tinh');
const duLieu = require('./duLieu');

const router = express.Router();
const MAN = 'Thông tin quán › Hộ kinh doanh';
const loi = (res, status, code, error) => res.status(status).json({ error, code });
const chiChuQuan = chiChuHoac('qt_ho_kenh', 'Chỉ chủ quán thêm / sửa hộ kinh doanh và khung giờ');
const nkHo = (id) => ({ cua: 'ho_kd', man: MAN, chup: (tx, kq) => ((id ?? kq?.id) == null ? {}
  : nk.chupDong(tx, `SELECT 'ho:' || id AS _id, ten_ho_kd AS _ten, ${duLieu.TRUONG_HO.join(', ')}, dang_dung FROM pos_ho_kd WHERE id = ?`,
    [Number(id ?? kq.id)])) });
const nkKhoa = (khoa) => ({ cua: 'ho_kd', man: MAN, chup: (tx) => nk.chupKhoa(tx, khoa) });
const ghiKhoa = (tx, key, value) => tx.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`, [key, value, getNow()]);

/** PIN chủ quán — gọi SAU phần kiểm dữ liệu. Thiếu PIN → 403 CAN_PIN_CHU_QUAN (không gọi kiemPinChuQuan: PIN rỗng ở đó ăn một lượt thử).
 *  `duocTrao` = cửa sau chiChuQuan: quản lý được trao gõ PIN DUYỆT của mình (Q3). "Đổi hộ ngay" (manage_settings) vẫn PIN chủ quán. */
async function quaPin(req, res, duocTrao = false) {
  const pin = req.body?.pin;
  if (pin === undefined || pin === null || String(pin).trim() === '') {
    loi(res, 403, 'CAN_PIN_CHU_QUAN', 'Cần PIN chủ quán');
    return false;
  }
  const sai = duocTrao ? await xacNhanPin(req.user, pin) : (await kiemPinChuQuan(pin)).loi;
  if (!sai) return true;
  loi(res, sai[0], sai[1], sai[2]);
  return false;
}

/** Kiểm các ô của hộ (chỉ ô có trong `b`) bằng CHÍNH luật Thông tin quán (kiemCaiDat: trần, mẫu MST). → { loi } | { sach: { truong: giá trị } }. */
function kiemO(b, coTen) {
  const coO = duLieu.TRUONG_HO.filter((t) => b[t] !== undefined);
  const kq = kiemCaiDat(Object.fromEntries(coO.map((t) => [KHOA_QUAN[t], b[t] ?? ''])));
  if (kq.loi) return kq;
  const sach = Object.fromEntries(coO.map((t) => [t, kq.sach[KHOA_QUAN[t]]]));
  if (coTen && !sach.ten_ho_kd) return { loi: { code: 'TEN_HO_TRONG', error: 'Nhập tên hộ kinh doanh' } };
  return { sach };
}

const homNay = () => getNow().slice(0, 10);
const hoDangDung = async (q) => new Set([1, ...(await q.query('SELECT id FROM pos_ho_kd WHERE dang_dung = 1')).map((h) => Number(h.id))]);   // hộ 1 luôn dùng

/** Hộ `id` đang được dùng: trong lịch, là hộ mặc định, hoặc đang được đổi tay tới. → câu lỗi | null. */
async function hoDangDuocDung(q, id) {
  const c = await duLieu.docCauHinh(q);
  if (c.lich.some((k) => Number(k.ho) === id && !ngayDaQua(k, homNay()))) return 'Hộ này đang có trong khung giờ tự đổi hộ — bỏ khỏi lịch trước khi tắt';
  if (c.macDinh === id) return 'Hộ này đang là hộ mặc định — đổi hộ mặc định trước khi tắt';
  if (doiTayConHan(c.doiTay, getNow()) && Number(c.doiTay.ho) === id) return 'Hộ này đang được đổi tay để bán — chờ hết hạn đổi tay rồi tắt';
  return null;
}

/** Lịch + hộ mặc định đọc từ thân → { loi } | { lich, macDinh } (hộ phải có và đang dùng). */
async function kiemLuuLich(q, b) {
  const dung = await hoDangDung(q);
  const k = kiemLich(b.lich, dung, homNay());
  if (k.loi) return k;
  const macDinh = b.mac_dinh === undefined ? (await duLieu.docCauHinh(q)).macDinh : Number(b.mac_dinh);   // không gửi → giữ hộ mặc định đang dùng
  if (!dung.has(macDinh)) return { loi: { code: 'HO_KHONG_DUNG', error: 'Hộ mặc định không có hoặc đang tắt' } };
  return { lich: k.sach, macDinh };
}

router.get('/', authenticate, checkPermission('manage_settings'), async (req, res) => {
  try {
    const c = await duLieu.docCauHinh(csdl);
    res.json({ success: true, ho: await duLieu.dsHo(csdl), lich: c.lich.filter((k) => !ngayDaQua(k, homNay())), mac_dinh: c.macDinh,
      doi_tay: doiTayConHan(c.doiTay, getNow()) ? c.doiTay : null, dang_ban: hoTheoGio(c, getNow()) });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.post('/', authenticate, chiChuQuan, async (req, res) => {
  try {
    const k = kiemO(req.body || {}, true);
    if (k.loi) return loi(res, 400, k.loi.code, k.loi.error);
    if (!(await quaPin(req, res, true))) return undefined;
    const o = { ...Object.fromEntries(duLieu.TRUONG_HO.map((t) => [t, ''])), ...k.sach };
    const kq = await nk.ghi(req, nkHo(), async (tx) => {
      const id = Number((await tx.queryOne('SELECT COALESCE(MAX(id), 1) + 1 AS id FROM pos_ho_kd')).id);
      const now = getNow();
      await tx.run(`INSERT INTO pos_ho_kd (id, ${duLieu.TRUONG_HO.join(', ')}, dang_dung, tao_luc, sua_luc, nguoi_sua) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        [id, ...duLieu.TRUONG_HO.map((t) => o[t]), now, now, req.user.username]);
      return { id };
    });
    res.json({ success: true, ho: (await duLieu.dsHo(csdl)).find((h) => h.id === kq.id) });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.put('/lich', authenticate, chiChuQuan, async (req, res) => {
  try {
    const b = req.body || {};
    const k = await kiemLuuLich(csdl, b);
    if (k.loi) return loi(res, 400, k.loi.code, k.loi.error);
    if (!(await quaPin(req, res, true))) return undefined;
    const kq = await nk.ghi(req, nkKhoa([duLieu.KHOA_LICH, duLieu.KHOA_MAC_DINH]), async (tx) => {
      const lai = await kiemLuuLich(tx, b);   // hộ vừa bị tắt giữa lúc kiểm và lúc ghi
      if (lai.loi) return lai;
      await ghiKhoa(tx, duLieu.KHOA_LICH, JSON.stringify(lai.lich));
      await ghiKhoa(tx, duLieu.KHOA_MAC_DINH, String(lai.macDinh));
      return lai;
    });
    if (kq.loi) return loi(res, 400, kq.loi.code, kq.loi.error);
    res.json({ success: true, lich: kq.lich, mac_dinh: kq.macDinh });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.put('/:id', authenticate, chiChuQuan, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (id === 1) return loi(res, 400, 'HO_1_SUA_O_THONG_TIN_QUAN', 'Hộ 1 sửa ở hộp Thông tin quán phía trên');
    const cu = Number.isSafeInteger(id) ? await csdl.queryOne('SELECT id FROM pos_ho_kd WHERE id = ?', [id]) : null;
    if (!cu) return loi(res, 404, 'KHONG_THAY_HO', 'Không có hộ kinh doanh này');
    const b = req.body || {};
    const k = kiemO(b, b.ten_ho_kd !== undefined);
    if (k.loi) return loi(res, 400, k.loi.code, k.loi.error);
    const tat = b.dang_dung === false || b.dang_dung === 0;
    const bat = b.dang_dung === true || b.dang_dung === 1;
    const dangDung = tat && await hoDangDuocDung(csdl, id);
    if (dangDung) return loi(res, 400, 'HO_DANG_DUNG', dangDung);
    if (!(await quaPin(req, res, true))) return undefined;
    const kq = await nk.ghi(req, nkHo(id), async (tx) => {
      const lai = tat && await hoDangDuocDung(tx, id);
      if (lai) return { loi: { code: 'HO_DANG_DUNG', error: lai } };
      const doi = Object.entries(k.sach);
      if (tat || bat) doi.push(['dang_dung', tat ? 0 : 1]);
      if (!doi.length) return {};
      await tx.run(`UPDATE pos_ho_kd SET ${doi.map(([c]) => `${c} = ?`).join(', ')}, sua_luc = ?, nguoi_sua = ? WHERE id = ?`,
        [...doi.map(([, v]) => v), getNow(), req.user.username, id]);
      return {};
    });
    if (kq.loi) return loi(res, 400, kq.loi.code, kq.loi.error);
    res.json({ success: true, ho: (await duLieu.dsHo(csdl)).find((h) => h.id === id) });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.post('/doi-tay', authenticate, checkPermission('manage_settings'), async (req, res) => {
  try {
    const ho = Number(req.body?.ho);
    if (!(await hoDangDung(csdl)).has(ho)) return loi(res, 400, 'HO_KHONG_DUNG', 'Hộ kinh doanh không có hoặc đang tắt');
    if (!(await quaPin(req, res))) return undefined;
    const kq = await nk.ghi(req, nkKhoa([duLieu.KHOA_DOI_TAY]), async (tx) => {
      if (!(await hoDangDung(tx)).has(ho)) return { loi: { code: 'HO_KHONG_DUNG', error: 'Hộ kinh doanh không có hoặc đang tắt' } };
      const now = getNow();
      const c = await duLieu.docCauHinh(tx);
      const doiTay = { ho, het_luc: hanDoiTay(c.lich, now), nguoi: req.user.username, luc: now };
      await ghiKhoa(tx, duLieu.KHOA_DOI_TAY, JSON.stringify(doiTay));
      return { doiTay, dangBan: hoTheoGio({ ...c, doiTay }, now) };
    });
    if (kq.loi) return loi(res, 400, kq.loi.code, kq.loi.error);
    res.json({ success: true, doi_tay: kq.doiTay, dang_ban: kq.dangBan });
  } catch (err) {
    loiGhi(res, err);
  }
});

module.exports = router;
