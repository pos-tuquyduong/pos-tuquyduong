/**
 * POS System - Membership Status Routes (TIER-1c, HANG-1)
 * Tra cứu hạng hiện tại của khách + CẤP / THU HỒI hạng "chỉ cấp" (chủ quán) + nhật ký hạng + PIN chủ quán.
 *
 * Việc MUA thẻ đi qua đúng luồng bán hàng thường (POST /api/pos/orders với membership_buy { tier_id, so_thang } — xem orders.js),
 * không có endpoint mua riêng ở đây (tránh 2 luồng thanh toán song song). CẤP không thu tiền, không qua đơn: chỉ quyền cap_hang
 * (mặc định chỉ owner) + PIN chủ quán (utils/pinChuQuan.js); mỗi lần cấp / thu hồi là MỘT dòng mới trong sổ (chỉ thêm). CAN-DUYET-2: người khác xin
 * qua Việc › Cần duyệt (Kim Cương: luôn chỉ chủ quán duyệt) — duyệt chạy cùng kiemHang + ghiDongThe.
 *
 * Logic tra hạng dùng chung qua utils/membershipStatus.js — MỘT NGUỒN duy nhất.
 */

const express = require('express');
const { query, queryOne, beginTransaction } = require('../database');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const { normalizePhone, getNow } = require('../utils/helpers');
const { getMembershipStatus, hanCacHang, hanSauDong, HAN_VO_HAN } = require('../utils/membershipStatus');
const { coPinChuQuan, datPinChuQuan, kiemPinChuQuan } = require('../utils/pinChuQuan');
const nk = require('../utils/nhatKyCaiDat');
// Nhật ký Cài đặt: PIN chủ quán là bí mật — chỉ "đã đổi".
const NK_PIN = { cua: 'pin_chu_quan', man: 'Hạng thành viên › PIN chủ quán',
  chup: (tx) => nk.chupDong(tx, "SELECT 'pin' AS _id, 'PIN chủ quán' AS _ten, p.pin_bam FROM (SELECT 1) LEFT JOIN pos_pin_chu_quan p ON p.id = 1") };   // LEFT JOIN: đặt PIN lần đầu vẫn ra mục pin_bam "đã đổi"

const router = express.Router();

const THANG_TOI_THIEU = 1;
const THANG_TOI_DA = 60;
const bao = (res, [status, code, error]) => res.status(status).json({ error, code });

// GET /api/pos/membership/status/:phone — tra cứu hạng hiện tại của 1 khách
router.get('/status/:phone', authenticate, async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) return bao(res, [400, 'SDT_KHONG_HOP_LE', 'SĐT không hợp lệ']);
    const data = await getMembershipStatus(query, queryOne, getNow, phone);
    res.json({ success: true, data });
  } catch (err) {
    loiMayChu(res, err, 'hạng thẻ');   // BAO-MAT-POS-3: không lộ chữ lỗi nội bộ
  }
});

// GET /api/pos/membership/nhat-ky/:phone — mọi dòng sổ thẻ của khách, mới trước (mua / cấp / thu hồi). Hạn vô hạn trả null.
router.get('/nhat-ky/:phone', authenticate, async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) return bao(res, [400, 'SDT_KHONG_HOP_LE', 'SĐT không hợp lệ']);
    const ds = await query(`SELECT id, tier_id, tier_name, loai, so_thang, price_paid, order_id, purchased_at, expires_at, created_by
      FROM pos_membership_purchases WHERE customer_phone = ? ORDER BY purchased_at DESC, id DESC`, [phone]);
    res.json({ success: true, data: ds.map((d) => ({ ...d, expires_at: d.expires_at === HAN_VO_HAN ? null : d.expires_at })) });
  } catch (err) {
    loiMayChu(res, err, 'hạng thẻ');   // BAO-MAT-POS-3: không lộ chữ lỗi nội bộ
  }
});

// GET /api/pos/membership/pin-chu-quan — đã đặt PIN chủ quán chưa (không trả PIN / băm)
router.get('/pin-chu-quan', authenticate, async (req, res) => {
  try {
    res.json({ success: true, data: { co_pin: await coPinChuQuan() } });
  } catch (err) {
    loiMayChu(res, err, 'hạng thẻ');   // BAO-MAT-POS-3: không lộ chữ lỗi nội bộ
  }
});

// POST /api/pos/membership/pin-chu-quan { mat_khau, pin, pin_lai, pin_cu } — chỉ tài khoản owner, gõ lại mật khẩu; đã có PIN thì cần pin_cu
router.post('/pin-chu-quan', authenticate, async (req, res) => {
  try {
    const b = req.body || {};
    const kq = await datPinChuQuan(req.user, b.mat_khau, b.pin, b.pin_lai, b.pin_cu, { run: (sql, p) => nk.ghi(req, NK_PIN, (tx) => tx.run(sql, p)) });
    if (kq.loi) return bao(res, kq.loi);
    res.json({ success: true, message: 'Đã đặt PIN chủ quán' });
  } catch (err) {
    loiMayChu(res, err, 'hạng thẻ');   // BAO-MAT-POS-3: không lộ chữ lỗi nội bộ
  }
});

/** Ghi MỘT dòng sổ cấp / thu hồi TRONG giao dịch `tx` (expires_at = hạn của hạng tính LÚC GHI — chỉ API /nhat-ky trả ra; màn nhật ký không hiện,
 *  hàm hạng không dùng: hạn thật cộng lại từ sổ). XOA-TK-1 (Q9): xoá tài khoản thu hồi thẻ bằng cùng hàm này. */
async function ghiDongThe(tx, phone, hang, loai, soThang, nguoi, now) {
  const dong = { tier_id: hang.id, tier_name: hang.name, loai, so_thang: soThang, purchased_at: now };
  const han = await hanSauDong(tx, phone, dong);
  await tx.run(`INSERT INTO pos_membership_purchases
    (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at, created_by, loai, so_thang)
    VALUES (?, ?, ?, 0, NULL, ?, ?, ?, ?, ?)`, [phone, hang.id, hang.name, now, han, nguoi, loai, soThang]);
}

/** Cấp / thu hồi ở quầy: MỘT giao dịch riêng quanh ghiDongThe. */
async function ghiDong(phone, hang, loai, soThang, nguoi) {
  const tx = await beginTransaction();
  try {
    await ghiDongThe(tx, phone, hang, loai, soThang, nguoi, getNow());
    await tx.commit();
  } catch (e) {
    await tx.rollback();
    throw e;
  }
}

/** Chung cho cấp / thu hồi: SĐT chuẩn hoá được (khách chỉ có ở SX vẫn cấp được — không đòi pos_customers, không tạo khách) + hạng chi_cap. */
async function docYeuCau(q, b) {
  const phone = normalizePhone(typeof b.phone === 'string' ? b.phone : '');
  if (!phone) return { loi: [400, 'SDT_KHONG_HOP_LE', 'SĐT không hợp lệ'] };
  const hang = await q.queryOne('SELECT * FROM pos_membership_tiers WHERE id = ? AND is_active = 1', [b.tier_id ?? null]);
  if (!hang || hang.cach_co !== 'chi_cap') return { loi: [400, 'HANG_KHONG_PHAI_CHI_CAP', 'Chỉ cấp được hạng "chỉ cấp" đang bật'] };
  return { phone, hang };
}

/**
 * CAN-DUYET-2 — kiểm MỘT lần cấp / thu hồi: chỗ duy nhất cho /cap, /thu-hoi và xin / duyệt yêu cầu kim_cuong (server/viec). `q` = database hoặc tx.
 * → { phone, hang, soThang, han } | { loi }. `han` = hạn hạng đó của khách lúc xét (null = chưa từng giữ) — duyệt so với lúc xin.
 */
async function kiemHang(q, b, viec, now = getNow()) {
  const yc = await docYeuCau(q, b);
  if (yc.loi) return yc;
  const voHan = b.so_thang === null;
  const soThang = viec !== 'cap' || voHan ? null : Number(b.so_thang);
  if (viec === 'cap' && !voHan && !(typeof b.so_thang === 'number' && Number.isInteger(soThang) && soThang >= THANG_TOI_THIEU && soThang <= THANG_TOI_DA)) {
    return { loi: [400, 'SO_THANG_KHONG_HOP_LE', `Số tháng phải là số nguyên từ ${THANG_TOI_THIEU} đến ${THANG_TOI_DA}, hoặc không thời hạn`] };
  }
  const han = hanCacHang(await q.query('SELECT * FROM pos_membership_purchases WHERE customer_phone = ? ORDER BY purchased_at, id', [yc.phone]))
    .get(Number(yc.hang.id))?.han || null;
  if (viec === 'thu_hoi' && (!han || han <= now)) return { loi: [400, 'KHONG_CO_HANG_DE_THU_HOI', 'Khách không đang giữ hạng này'] };
  return { ...yc, soThang, han };
}

/** Cấp / thu hồi ở quầy: quyền cap_hang + PIN chủ quán (sau kiểm dữ liệu — gõ sai không tốn lượt). */
const capThuHoi = (viec) => async (req, res) => {
  try {
    const b = req.body || {};
    const yc = await kiemHang({ query, queryOne }, b, viec);
    if (yc.loi) return bao(res, yc.loi);
    const pin = await kiemPinChuQuan(b.pin);
    if (pin.loi) return bao(res, pin.loi);
    await ghiDong(yc.phone, yc.hang, viec, yc.soThang, req.user.username);
    res.json({ success: true, data: await getMembershipStatus(query, queryOne, getNow, yc.phone) });
  } catch (err) {
    loiMayChu(res, err, 'hạng thẻ');   // BAO-MAT-POS-3: không lộ chữ lỗi nội bộ
  }
};
// POST /api/pos/membership/cap { phone, tier_id, so_thang (1–60 | null = không thời hạn), pin } — không thu tiền, không qua đơn
router.post('/cap', authenticate, checkPermission('cap_hang'), capThuHoi('cap'));
// POST /api/pos/membership/thu-hoi { phone, tier_id, pin } — chỉ khi khách đang giữ hạng chi_cap đó còn hạn
router.post('/thu-hoi', authenticate, checkPermission('cap_hang'), capThuHoi('thu_hoi'));

module.exports = router;
module.exports.ghiDongThe = ghiDongThe;
module.exports.kiemHang = kiemHang;   // CAN-DUYET-2: xin / duyệt kim_cuong ở server/viec
