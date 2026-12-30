/**
 * DONVI-1a — đường /api/pos/ho: danh sách hộ kinh doanh, lịch khung giờ tự đổi hộ, đổi hộ ngay (chủ quán duyệt kế hoạch 18.12).
 * - GET  /           quyền manage_settings — hộ (hộ 1 = Thông tin quán), lịch, hộ mặc định, đổi tay, hộ đang bán.
 * - POST /           thêm hộ — CHỈ chủ quán + PIN chủ quán (Q5).
 * - PUT  /lich       lưu lịch + hộ mặc định — chủ quán + PIN (Q5). Khung nửa mở [Từ, Đến), nối liền, không qua nửa đêm (Q1); theo thứ / ngày cụ thể
 *                    (LICH-HO-2). Ngày cụ thể đã qua: GET không trả, lần lưu kế tiếp dọn.
 * - PUT  /:id        sửa / tắt hộ ≥ 2 — chủ quán + PIN. Hộ 1 sửa ở hộp Thông tin quán (cửa PUT /settings có sẵn).
 * - POST /doi-tay    đổi hộ đang bán tới hết khung (Q3) — quyền manage_settings + PIN chủ quán (Q4).
 * DONVI-1b:
 * - POST /nhip       mọi nhân viên đăng nhập — quầy báo { may, co_gio }; máy chủ trả hộ đang bán + tông màu, và ĐỔI hộ khi tới giờ mà không còn giỏ dở.
 * - PUT  /tuy-chinh  { ho, tong?, tien_dau_ket? } hoặc { dong_bill } — chủ quán + PIN: tông màu, tiền đầu két của hộ, công tắc dòng hộ trên bill.
 * - GET  /nhat-ky    quyền manage_settings — các lần đổi hộ.
 * - PUT  /lich từ chối hộ ≥ 2 chưa có cổng nhận chuyển khoản; "Đổi hộ ngay" vẫn cho, kèm cảnh báo.
 * Thứ tự kiểm: quyền → dữ liệu (gõ sai không tốn lượt PIN) → có PIN (thiếu → 403 CAN_PIN_CHU_QUAN, không ăn lượt) → đúng PIN → ghi.
 * Mọi lần ghi qua nhật ký Cài đặt (nk.ghi — ai · lúc · cũ → mới, cùng giao dịch). Không cột / khoá bí mật nào (khoá cổng thanh toán chỉ ở biến môi trường).
 */
const { dangTest, voiThat } = require('../ban_that/nguCanh');
const express = require('express');
const csdl = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { loiGhi, trongGiaoDich } = require('../routes/wallets');
const { getNow } = require('../utils/helpers');
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const { chiChuHoac, xacNhanPin } = require('../utils/quyenThem');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao qt_ho_kenh (PIN duyệt của mình)
const { KHOA_QUAN, kiemCaiDat } = require('../utils/thongTinQuan');
const nk = require('../utils/nhatKyCaiDat');
const { coCongQr } = require('../utils/congQr');
const { TRAN_KET } = require('../utils/doiSoat');
const { TONG, ngayDaQua, kiemLich, hoTheoGio, hanDoiTay, doiTayConHan } = require('./tinh');
const duLieu = require('./duLieu');
const nhip = require('./nhip');
const { nhieuHo, batDau, doi, nhipQuay, nhatKy } = require('./doi');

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
  if (c.dangBan?.ho === id) return 'Hộ này đang bán ở quầy — đổi sang hộ khác rồi tắt';
  return null;
}

/** Lịch + hộ mặc định đọc từ thân → { loi } | { lich, macDinh } (hộ phải có và đang dùng). */
async function kiemLuuLich(q, b) {
  const dung = await hoDangDung(q);
  const k = kiemLich(b.lich, dung, homNay());
  if (k.loi) return k;
  const macDinh = b.mac_dinh === undefined ? (await duLieu.docCauHinh(q)).macDinh : Number(b.mac_dinh);   // không gửi → giữ hộ mặc định đang dùng
  if (!dung.has(macDinh)) return { loi: { code: 'HO_KHONG_DUNG', error: 'Hộ mặc định không có hoặc đang tắt' } };
  // DONVI-1b (chủ quán 26.12): lịch tự đổi sang hộ chưa có cổng thì cả khung giờ đó khách App không chuyển khoản được mà không ai hay → từ chối, cài trước
  const thieu = [...k.sach.filter((x) => !x.nghi).map((x) => x.ho), macDinh].find((ho) => ho !== 1 && !coCongQr(ho));
  if (thieu) return { loi: { code: 'HO_CHUA_CO_CONG', error: `Cài tài khoản nhận chuyển khoản cho ${duLieu.tenHo(await duLieu.dsHo(q), thieu)} trước` } };
  return { lich: k.sach, macDinh };
}

router.get('/', authenticate, checkPermission('manage_settings'), async (req, res) => {
  try {
    const c = await duLieu.docCauHinh(csdl);
    const ho = (await duLieu.dsHo(csdl)).map((h) => ({ ...h, tong: duLieu.tongCua(c, h.id), tien_dau_ket: Number(c.dauKet[h.id]) || 0, co_cong: coCongQr(h.id) }));
    res.json({ success: true, ho, cac_tong: TONG, dong_bill: c.dongBill, co_gio_do: nhip.coGioDo(), lich: c.lich.filter((k) => !ngayDaQua(k, homNay())), mac_dinh: c.macDinh,
      doi_tay: doiTayConHan(c.doiTay, getNow()) ? c.doiTay : null, dang_ban: await duLieu.hoDangBan(csdl, getNow(), c) });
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

router.post('/nhip', authenticate, async (req, res) => {
  try {
    const nhip = (coGio) => nhipQuay(csdl, trongGiaoDich, { may: req.body?.may, coGio });
    if (dangTest()) await voiThat(() => nhip(false));   // BAN-THAT-1: lịch đổi hộ của kho thật vẫn chạy lúc test — đơn App rơi đúng hộ; giỏ thử không giữ chân
    res.json({ success: true, ...await nhip(req.body?.co_gio === true) });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.get('/nhat-ky', authenticate, checkPermission('manage_settings'), async (req, res) => {
  try {
    res.json({ success: true, data: await nhatKy(csdl) });
  } catch (err) {
    loiGhi(res, err);
  }
});

/** Thân tuỳ chỉnh → { loi } | { khoa: [khoá sẽ đổi], doi: (cấu hình) => { khoá: giá trị } }. */
async function kiemTuyChinh(b) {
  const sai = (error) => ({ loi: { code: 'TUY_CHINH_HO_SAI', error } });
  if (b.dong_bill !== undefined) {
    return typeof b.dong_bill === 'boolean' ? { khoa: [duLieu.KHOA_DONG_BILL], doi: () => ({ [duLieu.KHOA_DONG_BILL]: b.dong_bill ? '1' : '0' }) } : sai('Công tắc chỉ nhận bật hoặc tắt');
  }
  const ho = Number(b.ho);
  if (!(await duLieu.dsHo(csdl)).some((h) => h.id === ho)) return sai('Không có hộ kinh doanh này');
  if (b.tong === undefined && b.tien_dau_ket === undefined) return sai('Chọn tông màu hoặc nhập tiền đầu két');
  if (b.tong !== undefined && !TONG.some((t) => t.ma === b.tong)) return sai('Tông màu không có trong danh sách');
  const tien = b.tien_dau_ket;
  if (tien !== undefined && !(Number.isInteger(tien) && tien >= 0 && tien <= TRAN_KET)) return sai(`Tiền đầu két phải là số nguyên đồng từ 0 đến ${TRAN_KET.toLocaleString('vi-VN')}`);
  return { khoa: [...(b.tong !== undefined ? [duLieu.KHOA_TONG] : []), ...(tien !== undefined ? [duLieu.KHOA_DAU_KET] : [])],
    doi: (c) => ({ ...(b.tong !== undefined ? { [duLieu.KHOA_TONG]: JSON.stringify({ ...c.tong, [ho]: b.tong }) } : {}),
      ...(tien !== undefined ? { [duLieu.KHOA_DAU_KET]: JSON.stringify({ ...c.dauKet, [ho]: tien }) } : {}) }) };
}

router.put('/tuy-chinh', authenticate, chiChuQuan, async (req, res) => {
  try {
    const k = await kiemTuyChinh(req.body || {});
    if (k.loi) return loi(res, 400, k.loi.code, k.loi.error);
    if (!(await quaPin(req, res, true))) return undefined;
    await nk.ghi(req, nkKhoa(k.khoa), async (tx) => {
      for (const [khoa, gt] of Object.entries(k.doi(await duLieu.docCauHinh(tx)))) await ghiKhoa(tx, khoa, gt);
      return {};
    });
    res.json({ success: true });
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
      let c = await duLieu.docCauHinh(tx);
      const coNhieuHo = await nhieuHo(tx);
      if (coNhieuHo && !c.dangBan) {   // chưa quầy nào mở: có trạng thái trước (theo lịch) rồi mới đổi
        await batDau(tx, c, now);
        c = await duLieu.docCauHinh(tx);
      }
      const doiTay = { ho, het_luc: hanDoiTay(c.lich, now), nguoi: req.user.username, luc: now };
      await ghiKhoa(tx, duLieu.KHOA_DOI_TAY, JSON.stringify(doiTay));
      // DONVI-1b (Q3): đổi NGAY, không chờ giỏ — trạng thái đang bán, két, nhật ký đổi hộ cùng giao dịch
      if (c.dangBan && c.dangBan.ho !== ho && !(await doi(tx, c, { sang: ho, theo: 'doi_tay', nguoi: req.user.username, now }))) {
        return { huy: true, loi: { code: 'HO_VUA_DOI', error: 'Hộ đang bán vừa được đổi ở máy khác — tải lại rồi bấm lại' } };
      }
      return { doiTay, dangBan: hoTheoGio({ ...c, doiTay }, now) };
    });
    if (kq.loi) return loi(res, 400, kq.loi.code, kq.loi.error);
    res.json({ success: true, doi_tay: kq.doiTay, dang_ban: kq.dangBan, gio_do: nhip.coGioDo(), ...(coCongQr(ho) ? {} : { canh_bao:
      'Hộ này chưa có cổng nhận chuyển khoản — trong giờ hộ này khách App không chuyển khoản được' }) });
  } catch (err) {
    loiGhi(res, err);
  }
});

module.exports = router;
