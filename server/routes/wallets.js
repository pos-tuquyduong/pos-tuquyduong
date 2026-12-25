/**
 * POS System - Wallets Routes
 * API quản lý số dư khách hàng
 */

const express = require('express');
const { query, queryOne, beginTransaction, laLoiBan, traLoiKho } = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { getNow, normalizePhone } = require('../utils/helpers');
const { chanKhoa } = require('../khoa_khach/duLieu');   // KHOA-KH-1: khách đang khoá — chặn việc khách đứng ở quầy
const { thuongKhiTru, thuongKhiHoan, phanKhiHoan, quaConHan, quaKhiTru } = require('../utils/viKhach');   // NAP-1: chia ngăn nạp / thưởng; VI-QUA-1: ngăn quà
const { kiemPinChuQuan } = require('../utils/pinChuQuan');
const { hoLuc } = require('../ho/duLieu');   // DONVI-1a: nạp tay gắn hộ theo giờ
const { motLan } = require('../utils/chongTrung');   // CHONG-TRUNG-1: mã lượt bấm — bấm lại không ghi hai lần

const router = express.Router();

/**
 * GET /api/pos/wallets
 * Danh sách wallets
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { has_balance } = req.query;
    let sql = 'SELECT * FROM pos_wallets';
    if (has_balance === 'true') {
      sql += ' WHERE balance > 0';
    }
    sql += ' ORDER BY balance DESC';
    const wallets = await query(sql);
    res.json(wallets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/wallets/:phone
 * Lấy wallet theo SĐT
 */
router.get('/:phone', authenticate, async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) {
      return res.status(400).json({ error: 'SĐT không hợp lệ' });
    }

    await chotQuaHetHanVi(phone);   // VI-QUA-1 (B1): quà hết hạn tự bớt khi đọc — ghi dòng sổ trước khi trả số
    let wallet = await queryOne('SELECT * FROM pos_wallets WHERE phone = ?', [phone]);
    if (!wallet) {
      wallet = { phone, balance: 0, total_topup: 0, total_spent: 0 };
    }
    const dang_giu = await dangGiu({ queryOne }, phone);   // P3: quầy / App hiện số KHẢ DỤNG
    res.json({ ...wallet, dang_giu, kha_dung: await khaDungVi({ queryOne }, phone) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * P3 — tiền tài khoản đang GIỮ cho phiên thanh toán chưa xong (ví của khách + phần ví mẹ khi con dùng tài khoản mẹ). Phiên giữ khi
 * trang_thai 'cho' và chưa hết hạn — hết hạn là tự nhả, không ghi gì. `q` = database hoặc tx (đọc trong giao dịch ghi khi chặn tiêu);
 * `boQua` = mã phiên đang chốt (phần giữ của chính nó không chặn nó).
 */
async function dangGiu(q, phone, boQua = 0) {
  const r = await q.queryOne(`SELECT COALESCE(SUM(CASE WHEN phone = ? THEN giu_vi ELSE 0 END
      + CASE WHEN phone_me = ? THEN giu_vi_me ELSE 0 END), 0) AS n
    FROM pos_phien_thanh_toan WHERE trang_thai = 'cho' AND het_han > ? AND (phone = ? OR phone_me = ?) AND id <> ?`,
  [phone, phone, getNow(), phone, phone, boQua]);
  return Number(r?.n || 0);
}

/**
 * VI-QUA-1 — số dùng được của ví = số dư − phần quà KHÔNG dùng được (hết hạn tại `luc`, hoặc `khongQua`: khoản không được trả bằng quà — đơn gói /
 * thẻ / nạp, điều chỉnh âm) − phần đang giữ cho phiên (dangGiu, trừ phiên `boQua`). Dùng ở GET /:phone, App (soDuVi; VI-QUA-2: báo giá quaDungDuoc), kiểm đủ của
 * orders.js, giữ ví của giuCho.js. Màn quầy (docKhach.js) chỉ bớt quà hết hạn bằng mẩu SQL sqlQuaHetHan — không trừ phần đang giữ, không khoá quà
 * theo loại đơn (BanHang/tinh.js — ghi Phát hiện). ghiVi tự kiểm `khongAm` trên số đọc trong giao dịch (sau − giữ − quà bị khoá). `q` = database hoặc tx.
 */
async function khaDungVi(q, phone, { luc = getNow(), boQua = 0, khongQua = false } = {}) {
  const w = await q.queryOne('SELECT balance, qua, qua_het_han FROM pos_wallets WHERE phone = ?', [phone]);
  const quaKhong = khongQua || !quaConHan(w, luc) ? Number(w?.qua || 0) : 0;
  return Number(w?.balance || 0) - quaKhong - (await dangGiu(q, phone, boQua));
}

/**
 * VI-QUA-1 (B1) — quà hết hạn tại `luc` → MỘT khoản ghiVi loại 'qua_het_han' (−phần quà, toàn bộ thuộc ngăn quà, ghi chú "Quà chào mừng hết hạn").
 * Trong giao dịch `tx` (khoá ghi độc quyền: đọc + bớt cùng giao dịch → không bớt hai lần); ghi QUA ghiVi như mọi khoản (E12: một chỗ ghi ví).
 * Không cron: ghiVi gọi ở đầu (và cuối, nếu vừa trả quà vào ví), đường đọc gọi qua chotQuaHetHanVi. Chỉ THÊM dòng.
 */
async function chotQuaHetHan(tx, phone, luc) {
  const w = await tx.queryOne('SELECT qua, qua_het_han FROM pos_wallets WHERE phone = ?', [phone]);
  const qua = Number(w?.qua || 0);
  if (!(qua > 0) || quaConHan(w, luc)) return;
  await ghiVi(tx, { phone, loai: 'qua_het_han', soTien: -qua, qua: -qua, thuong: 0, cachTra: 'qua', ghiChu: 'Quà chào mừng hết hạn', nguoi: 'he_thong', luc });
}

/** Đường ĐỌC (GET ví, App): chỉ mở giao dịch ghi khi ví thật sự có quà đã hết hạn. */
async function chotQuaHetHanVi(phone, luc = getNow()) {
  const w = await queryOne('SELECT qua, qua_het_han FROM pos_wallets WHERE phone = ?', [phone]);
  if (Number(w?.qua || 0) > 0 && !quaConHan(w, luc)) await trongGiaoDich((tx) => chotQuaHetHan(tx, phone, luc));
}

/**
 * P26b — CHỖ DUY NHẤT ghi pos_wallets (bộ kiểm E12 canh), trừ đối soát. Gọi BÊN TRONG giao dịch ghi (beginTransaction
 * là khoá ghi độc quyền): số dư trước/sau đọc trong giao dịch, cộng TƯƠNG ĐỐI, ví chưa có thì tạo, ghi dòng sổ cùng lúc.
 * Trước đây mỗi route đọc số dư NGOÀI giao dịch rồi `SET balance = ?` → hai người bấm gần nhau thì mất một khoản.
 * khongAm: số dư sau < phần đang giữ cho phiên thanh toán (P3, dangGiu) → KHÔNG ghi gì, trả { thieu: true } để chỗ gọi rollback + 400 SO_DU_KHONG_DU.
 * cot/soCot: cột tổng (total_topup / total_spent) cộng thêm — duyệt hoàn, báo hỏng không truyền (như trước P26b).
 * NAP-1: `thuong` = phần thưởng nạp của khoản này (chỉ đường bán gói nạp truyền). Không truyền → tự chia: trừ → theo tỷ lệ đang có;
 * cộng lại theo đơn (refund / compensation có orderId) → theo phần đã trừ của đơn; còn lại (nạp tay, điều chỉnh cộng) → 0 = tiền nạp.
 * Ngăn thưởng cộng TƯƠNG ĐỐI cùng câu với số dư, dòng sổ ghi phần thưởng — mọi chỗ gọi (cả packages.js, damages.js) đúng ngăn qua đây.
 * VI-QUA-1: ngăn quà chia ở ĐÂY. Đầu hàm chốt quà hết hạn (chotQuaHetHan — khoản 'qua_het_han' cũng đi qua hàm này) → quà còn lại trong ví là quà dùng được. Trả đơn ('purchase') trừ quà
 * TRƯỚC rồi phần còn lại theo luật nạp / thưởng; `khongQua` (đơn gói / thẻ / nạp — donKhongDungQua) và mọi khoản trừ KHÁC (điều chỉnh âm) không đụng
 * quà, `khongAm` tính trên số không quà (quà không rút / đổi ra tiền — B6). Cộng lại theo đơn → phần quà theo tỷ lệ (phanKhiHoan), quà về ví đã hết hạn
 * thì chốt hết hạn ngay (B4 "hết hạn thì thôi"). `qua` / `quaHetHan`: chỉ đường phát quà (quaChaoMung.js) truyền. Trả thêm `qua` = phần quà (có dấu).
 */
async function ghiVi(tx, { phone, ten = null, loai, soTien, orderId = null, cachTra = 'cash', ghiChu = null, nguoi, luc = getNow(),
  cot = null, soCot = 0, khongAm = false, thuong = null, khongQua = false, qua = null, quaHetHan = null, ho = null }) {
  if (loai !== 'qua_het_han') await chotQuaHetHan(tx, phone, luc);   // chính khoản hết hạn thì không chốt lại (gọi từ chotQuaHetHan)
  const w = await tx.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [phone]);
  const ngan = w ? await tx.queryOne('SELECT thuong, qua FROM pos_wallets WHERE phone = ?', [phone]) : null;
  const truoc = Number(w?.balance || 0);   // P26d (17): NULL đọc như 0 ở đây, và ghi về 0 ngay dưới — MỘT chỗ
  const sau = truoc + soTien;
  const quaVi = Number(ngan?.qua || 0);
  const khoaQua = soTien < 0 && (loai !== 'purchase' || khongQua) ? quaVi : 0;   // khoản trừ này không được lấy vào quà
  const giu = khongAm ? await dangGiu(tx, phone) : 0;   // P3: không tiêu vào phần đang giữ; lời báo đọc số KHẢ DỤNG
  if (khongAm && sau - giu - khoaQua < 0) return { truoc, sau, thieu: true, khaDung: truoc - giu - khoaQua };
  const hoanTheoDon = soTien > 0 && orderId && (loai === 'refund' || loai === 'compensation');
  const phanQua = qua != null ? qua : soTien < 0 ? -(khoaQua ? 0 : quaKhiTru(quaVi, -soTien))
    : hoanTheoDon ? await phanKhiHoan(tx, phone, orderId, soTien, 'qua') : 0;
  const phanThuong = thuong != null ? thuong
    : soTien < 0 ? -thuongKhiTru(truoc - quaVi, Number(ngan?.thuong || 0), -soTien + phanQua)
      : hoanTheoDon ? Math.min(await thuongKhiHoan(tx, phone, orderId, soTien), soTien - phanQua) : 0;
  if (w && w.balance == null) await tx.run('UPDATE pos_wallets SET balance = 0 WHERE phone = ? AND balance IS NULL', [phone]);
  const nap = cot === 'total_topup' ? soCot : 0, tieu = cot === 'total_spent' ? soCot : 0;
  const u = await tx.run(`UPDATE pos_wallets SET balance = balance + ?, thuong = thuong + ?, qua = qua + ?, qua_het_han = COALESCE(?, qua_het_han),
    total_topup = COALESCE(total_topup, 0) + ?, total_spent = COALESCE(total_spent, 0) + ?, updated_at = ? WHERE phone = ?`,
  [soTien, phanThuong, phanQua, quaHetHan, nap, tieu, luc, phone]);
  if (!u.changes) {
    // P26d (18), chủ quán chốt Q2: ví TẠO LẠI lúc hoàn chưa ghi khoản chi nào → tổng chi 0, không âm. Ví đang có: cộng như cũ.
    await tx.run(`INSERT INTO pos_wallets (phone, balance, thuong, qua, qua_het_han, total_topup, total_spent, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [phone, soTien, phanThuong, phanQua, quaHetHan, nap, Math.max(0, tieu), luc, luc]);
  }
  const r = await tx.run(`INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, thuong, qua, balance_before, balance_after,
      order_id, payment_method, notes, created_by, created_at, ho_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  [phone, ten, loai, soTien, phanThuong, phanQua, truoc, sau, orderId, cachTra, ghiChu, nguoi, luc, ho]);
  if (phanQua > 0 && qua == null) await chotQuaHetHan(tx, phone, luc);   // B4: quà trả về ví đã hết hạn → bớt ngay, sổ đủ dấu vết
  return { truoc, sau, id: r.lastInsertRowid, qua: phanQua };
}

/**
 * P26c / GOI-2 — ghi MỘT khoản hoàn của đơn vào ví, chỗ duy nhất cho cả huỷ / xoá đơn (orders.js `hoanVi`) lẫn kết thúc gói
 * (packages.js): `tuVi` = phần khách đã trả bằng ví → dòng 'cash', giảm total_spent; `tienMat` = phần tiền mặt / CK đưa vào ví (H2 = 1B)
 * → dòng 'hoan_goi', KHÔNG giảm total_spent (chưa từng là tiền chi từ ví); `me` → ví mẹ, giảm total_spent mẹ. Đối soát: I11 phần ví, I19 cả đơn.
 * HUY-1 (`huy`, chỉ route huỷ đơn): phần tiền mặt → dòng 'huy_tien_mat', phần CK (`ck`) → dòng 'huy_ck' (chủ quán Q2: khách xem lịch sử tài
 * khoản thấy đúng nguồn), cũng KHÔNG giảm total_spent — bất biến I11 / I18 bỏ qua cả ba cách. Chỗ gọi khác không truyền → y như cũ.
 */
async function ghiHoan(tx, order, { me, tuVi, tienMat, ck = 0, huy = false }, { nguoi, luc, ghiChu, ghiChuMe }) {
  for (const [soTien, cachTra, cot, them] of [[tuVi, 'cash', 'total_spent', ''], [tienMat, huy ? 'huy_tien_mat' : 'hoan_goi', null, huy ? ' — phần tiền mặt' : ''],
    [ck, 'huy_ck', null, ' — phần chuyển khoản']]) {
    if (soTien > 0 && order.customer_phone) {
      await ghiVi(tx, { phone: order.customer_phone, ten: order.customer_name, loai: 'refund', soTien, orderId: order.id, cachTra,
        ghiChu: them ? ghiChu + them : ghiChu, nguoi, luc, cot, soCot: -soTien });
    }
  }
  if (me > 0) {
    await ghiVi(tx, { phone: order.parent_phone, loai: 'refund', soTien: me, orderId: order.id, ghiChu: ghiChuMe, nguoi, luc, cot: 'total_spent', soCot: -me });
  }
}

/**
 * P26b (chủ quán chốt Q1 03.10.2026): kho bận → 409 KHO_BAN — giao dịch đã rollback, lệnh này chưa ghi gì. Lỗi khác → 500.
 * P26d: nhận dạng bận bằng laLoiBan (database.js — cùng hàm với thử lại BEGIN). 500 không trả câu lỗi nội bộ (ghi log máy chủ);
 * lời TRUNG TÍNH vì nhánh này cũng nhận lỗi xảy ra sau commit.
 */
function loiGhi(res, err) {
  if (laLoiBan(err)) {
    return res.status(409).json({ code: 'KHO_BAN', error: 'Đang có thao tác khác ghi sổ — bấm lại' });
  }
  if (traLoiKho(res, err)) return undefined;   // KET-NOI-1: mất kết nối tới kho → 503 KHO_MAT_KET_NOI (đã ghi log [KET-NOI])
  console.error('Lỗi ghi:', err);
  return res.status(500).json({ code: 'LOI_MAY_CHU', error: 'Lỗi máy chủ — xem lại đã ghi chưa trước khi bấm lại' });
}

/** Chạy `lam(tx)` trong một giao dịch ghi: lam trả về gì thì trả nấy; ném lỗi thì rollback rồi ném tiếp. */
async function trongGiaoDich(lam) {
  const tx = await beginTransaction();
  try {
    const kq = await lam(tx);
    if (kq && kq.huy) await tx.rollback(); else await tx.commit();
    return kq;
  } catch (e) {
    await tx.rollback();
    throw e;
  }
}

/**
 * POST /api/pos/wallets/topup
 * Nạp tiền
 */
router.post('/topup', authenticate, checkPermission('topup_balance'), async (req, res) => {
  try {
    const { phone, amount, customer_name, notes, payment_method } = req.body;

    const normalizedPhone = normalizePhone(phone);
    if (!normalizedPhone) {
      return res.status(400).json({ error: 'SĐT không hợp lệ' });
    }
    if (await chanKhoa(res, normalizedPhone)) return;

    const topupAmount = parseInt(amount);
    if (!topupAmount || topupAmount <= 0) {
      return res.status(400).json({ error: 'Số tiền không hợp lệ' });
    }

    const nguoi = req.user.username;
    const ghi = { phone: normalizedPhone, ten: customer_name || null, soTien: topupAmount, cachTra: payment_method || 'cash', ghiChu: notes || null };
    const kq = await motLan({ ma: req.body.ma_gui, duong: 'wallets/topup', nguoi, than: ghi }, async (tx) => {
      const luc = getNow();   // DONVI-1a: nạp tay — hộ theo giờ, CÙNG mốc với giờ dòng ví
      const r = await ghiVi(tx, { ...ghi, loai: 'topup', nguoi, luc, cot: 'total_topup', soCot: topupAmount, ho: await hoLuc(tx, luc) });
      return { status: 200, body: { success: true, balance: r.sau, amount: topupAmount } };
    });
    res.status(kq.status).json(kq.body);
  } catch (err) {
    loiGhi(res, err);
  }
});

/**
 * POST /api/pos/wallets/adjust
 * Điều chỉnh số dư — quyền adjust_balance + PIN chủ quán (TIEN-KHOA-2; chủ quán 11.11: trừ / sửa tiền tài khoản luôn cần PIN). CAN-DUYET-2: người khác
 * xin qua Việc › Cần duyệt; quản lý làm thẳng bằng PIN duyệt khi "Chỉnh ví" cài "Quản lý hoặc chủ quán" (server/viec — cùng hàm chinhVi).
 * Dòng sổ 'adjust' (người, lý do, giờ) hiện CẦN XEM ở Đối soát (utils/doiSoat.js, phép DC). Lối trừ tay /deduct đã bỏ (không màn nào dùng).
 */
router.post("/adjust", authenticate, checkPermission("adjust_balance"), async (req, res) => {
  try {
    const k = kiemChinhVi(req.body);
    if (k.loi) return res.status(k.loi[0]).json({ code: k.loi[1], error: k.loi[2] });
    // PIN kiểm SAU phần kiểm dữ liệu (gõ sai số / lý do không tốn lượt) và NGOÀI giao dịch ghi (kiemPinChuQuan tự ghi bộ đếm sai / khoá).
    const pin = await kiemPinChuQuan(req.body?.pin);
    if (pin.loi) return res.status(pin.loi[0]).json({ code: pin.loi[1], error: pin.loi[2] });

    const nguoi = req.user.username;
    const kq = await motLan({ ma: req.body.ma_gui, duong: 'wallets/adjust', nguoi, than: { phone: k.phone, ten: k.ten, soTien: k.soTien, ghiChu: k.lyDo } }, async (tx) => {
      const r = await chinhVi(tx, { ...k, nguoi });
      if (r.loi) return { huy: true, status: r.loi[0], body: { error: r.loi[2], code: r.loi[1] } };
      return { status: 200, body: { success: true, balance: r.sau, adjusted: k.soTien } };
    });
    res.status(kq.status).json(kq.body);
  } catch (err) {
    loiGhi(res, err);
  }
});

/** CAN-DUYET-2 — kiểm thân điều chỉnh số dư: MỘT chỗ cho POST /adjust và xin / duyệt yêu cầu chinh_vi (server/viec). → { phone, ten, soTien, lyDo } | { loi } */
function kiemChinhVi(b) {
  const phone = typeof b?.phone === 'string' ? normalizePhone(b.phone) : null;
  if (!phone) return { loi: [400, 'SDT_KHONG_HOP_LE', 'SĐT không hợp lệ'] };
  const soTien = parseInt(b.amount);
  if (!soTien) return { loi: [400, 'SO_TIEN_KHONG_HOP_LE', 'Số tiền điều chỉnh không hợp lệ'] };
  if (typeof b.reason !== 'string' || b.reason.trim().length < 3) return { loi: [400, 'CAN_LY_DO', 'Vui lòng nhập lý do (tối thiểu 3 ký tự)'] };
  return { phone, ten: b.customer_name || null, soTien, lyDo: b.reason };
}

/** CAN-DUYET-2 — ghi MỘT khoản điều chỉnh tay trong `tx` (chỗ duy nhất cho POST /adjust và duyệt chinh_vi). Trừ: không vào phần đang giữ / quà (khongAm).
 *  → { sau } | { loi } — có loi thì chỗ gọi rollback. */
async function chinhVi(tx, { phone, ten, soTien, lyDo, nguoi }) {
  const r = await ghiVi(tx, { phone, ten, soTien, ghiChu: lyDo, loai: 'adjust', nguoi, cot: soTien > 0 ? 'total_topup' : 'total_spent',
    soCot: Math.abs(soTien), khongAm: soTien < 0 });   // P3: điều chỉnh CỘNG không bị phần đang giữ chặn
  return r.thieu ? { loi: [400, 'SO_DU_KHONG_DU', `Không thể giảm. Số dư khả dụng: ${r.khaDung.toLocaleString('vi-VN')}đ`] } : { sau: r.sau };
}

/**
 * GET /api/pos/wallets/:phone/transactions
 * Lịch sử giao dịch
 */
router.get('/:phone/transactions', authenticate, async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    const { limit = 50 } = req.query;

    if (!phone) {
      return res.status(400).json({ error: 'SĐT không hợp lệ' });
    }

    const transactions = await query(
      `SELECT * FROM pos_balance_transactions WHERE customer_phone = ? ORDER BY created_at DESC LIMIT ?`,
      [phone, parseInt(limit)]
    );

    res.json({ transactions, total: transactions.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POS-P21-v1: CHỈ các loại dòng này làm đổi pos_wallets.balance, nên CHỈ chúng
 * được cộng khi đối soát. Danh sách TRẮNG — chủ quán duyệt 25.09.2026.
 * 'debt_payment' (pay-debt) là tiền mặt/chuyển khoản trả nợ, KHÔNG phải tiền
 * trong ví: cộng vào là ví được cộng khống. Loại MỚI mặc định KHÔNG tính —
 * muốn tính phải thêm vào đây, có chủ quán duyệt.
 */
// XOA-TK-1 (chủ quán Q1 01.12): 'xoa_tai_khoan' = khách tự xoá tài khoản — số dư bỏ (−số dư), ví về 0 (utils/xoaTaiKhoan.js).
const LOAI_TINH_VAO_VI = ['topup', 'purchase', 'refund', 'adjust', 'compensation', 'qua_chao_mung', 'qua_het_han', 'gift_card', 'xoa_tai_khoan', 'tien_le', 'tien_thua'];   // VI-QUA-1 (B1): hai loại quà · QUA-TANG-1: nhập gift card · LAM-TRON-1: tiền lẻ làm tròn (lúc bán) · tiền thừa nhận qua mã bill (1b)
const DK_LOAI_VI = `type IN (${LOAI_TINH_VAO_VI.map(() => '?').join(', ')})`;

/**
 * Đối soát: tính lại số dư = TỔNG ledger (chỉ LOAI_TINH_VAO_VI) theo SĐT, ghi lại cho khớp.
 * Đây là lưới an toàn để số dư lưu-sẵn không bao giờ trôi khỏi sổ.
 */
async function reconcileWallet(phone) {
  // P26b: đọc tổng sổ và ghi trong CÙNG một giao dịch ghi — bán đơn không xen vào giữa được. Ghi TUYỆT ĐỐI có chủ đích
  // (số dư := tổng sổ) — chỗ duy nhất ngoài ghiVi được ghi pos_wallets (bộ kiểm E12).
  return trongGiaoDich(async (tx) => {
    const row = await tx.queryOne(
      `SELECT COALESCE(SUM(amount), 0) AS ledger_sum, COALESCE(SUM(thuong), 0) AS thuong_sum, COALESCE(SUM(qua), 0) AS qua_sum FROM pos_balance_transactions
        WHERE customer_phone = ? AND ${DK_LOAI_VI}`,
      [phone, ...LOAI_TINH_VAO_VI]
    );
    const ledgerSum = row?.ledger_sum || 0;
    const thuongSum = Number(row?.thuong_sum || 0);   // NAP-1: ngăn thưởng := tổng phần thưởng của cùng các dòng
    const quaSum = Number(row?.qua_sum || 0);   // VI-QUA-1: ngăn quà := tổng phần quà của cùng các dòng (hạn giữ nguyên)
    const wallet = await tx.queryOne('SELECT balance, thuong, qua FROM pos_wallets WHERE phone = ?', [phone]);
    const before = wallet ? wallet.balance : null;
    // P25 (DOISOAT-XULY-1): chưa có ví mà sổ / thưởng / quà đều 0 (khách chỉ có nợ, khách trắng) → không đẻ ví 0đ. Cả ba cặp trước / sau null →
    // /reconcile-all không đếm là "đã sửa". Chưa có ví mà sổ ≠ 0 → vẫn tạo như cũ (chủ quán Q4).
    if (!wallet && !Number(ledgerSum) && !thuongSum && !quaSum) {
      return { phone, balance_before: null, balance_after: null, ledger_sum: 0, thuong_before: null, thuong_after: null, qua_before: null, qua_after: null };
    }
    if (wallet) {
      await tx.run(`UPDATE pos_wallets SET balance = ?, thuong = ?, qua = ?, updated_at = ? WHERE phone = ?`,
        [ledgerSum, thuongSum, quaSum, getNow(), phone]);
    } else {
      await tx.run(`INSERT INTO pos_wallets (phone, balance, thuong, qua, total_topup, total_spent, created_at, updated_at) VALUES (?, ?, ?, ?, 0, 0, ?, ?)`,
        [phone, ledgerSum, thuongSum, quaSum, getNow(), getNow()]);
    }
    return { phone, balance_before: before, balance_after: ledgerSum, ledger_sum: ledgerSum, thuong_before: wallet ? Number(wallet.thuong || 0) : null,
      thuong_after: thuongSum, qua_before: wallet ? Number(wallet.qua || 0) : null, qua_after: quaSum };
  });
}

/**
 * POST /api/pos/wallets/:phone/reconcile — đối soát 1 khách (owner)
 */
router.post('/:phone/reconcile', authenticate, checkPermission('adjust_balance'), async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) return res.status(400).json({ error: 'SĐT không hợp lệ' });
    const result = await reconcileWallet(phone);
    res.json({ success: true, ...result });
  } catch (err) {
    loiGhi(res, err);
  }
});

/**
 * POST /api/pos/wallets/reconcile-all — đối soát toàn bộ (quyền adjust_balance).
 * Chưa có màn hình nào gọi route này (grep "reconcile" trong client/src = 0, 26.09.2026)
 * — chỉ tới được bằng gọi thẳng API.
 */
router.post('/reconcile-all', authenticate, checkPermission('adjust_balance'), async (req, res) => {
  try {
    // P21: khách chỉ có dòng debt_payment không có ví — đừng đẻ ví cho họ.
    const phones = await query(
      `SELECT DISTINCT customer_phone AS phone FROM pos_balance_transactions WHERE customer_phone IS NOT NULL AND ${DK_LOAI_VI}`,
      LOAI_TINH_VAO_VI
    );
    const results = [];
    let dungO = null;
    for (const p of phones) {
      try {
        results.push(await reconcileWallet(p.phone));
      } catch (err) {
        if (!results.length) throw err;   // chưa ví nào xong → đúng là "chưa ghi gì" (409 / 500 như cũ)
        console.error('Đối soát dừng ở ví', p.phone, err);
        dungO = p.phone;
        break;
      }
    }
    const fixed = results.filter(r => r.balance_before !== r.balance_after || r.thuong_before !== r.thuong_after || r.qua_before !== r.qua_after).length;
    if (dungO) {   // P26d (15), chủ quán chốt Q4: mỗi ví một giao dịch — ví trước đã ghi, báo đúng sự thật, không 409
      return res.status(500).json({ success: false, code: 'DOI_SOAT_DO_DANG', checked: results.length, fixed, results, dung_o: dungO,
        error: `Đã đối soát ${results.length}/${phones.length} ví, dừng ở ví ${dungO} — bấm lại để làm tiếp (đối soát chạy lại vô hại)` });
    }
    res.json({ success: true, checked: results.length, fixed, results });
  } catch (err) {
    loiGhi(res, err);
  }
});

module.exports = router;
module.exports.ghiVi = ghiVi;
module.exports.loiGhi = loiGhi;
module.exports.trongGiaoDich = trongGiaoDich;
module.exports.ghiHoan = ghiHoan;
module.exports.dangGiu = dangGiu;
module.exports.khaDungVi = khaDungVi;
module.exports.kiemChinhVi = kiemChinhVi;   // CAN-DUYET-2: xin / duyệt chỉnh ví ở server/viec
module.exports.chinhVi = chinhVi;
module.exports.chotQuaHetHanVi = chotQuaHetHanVi;
module.exports.chotQuaHetHan = chotQuaHetHan;   // XOA-TK-1: chốt quà hết hạn trong giao dịch xoá tài khoản TRƯỚC khi đọc số dư bỏ
module.exports.LOAI_TINH_VAO_VI = LOAI_TINH_VAO_VI;   // NAP-1: sổ sách "quán đang giữ hộ" (doiSoat.js soSach) cộng đúng danh sách này
