/**
 * POS System - Refund Routes
 * Quản lý yêu cầu hoàn tiền
 * 
 * THIẾT KẾ: phone làm định danh chính
 * - Hoàn tiền vào pos_wallets (theo phone)
 * 
 * TURSO MIGRATION: Tất cả database calls dùng await
 */

const express = require('express');
const { query } = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const { ghiVi, loiGhi, trongGiaoDich } = require('./wallets');
const { laDonNap, LOI_NAP_KHONG_HOAN } = require('../utils/viKhach');   // NAP-1: tiền nạp không hoàn
const { soTienHoan, traLuotMa, coGoi, hoanNgoaiDaGhi } = require('../utils/tienDaTra');   // HOAN-TIEN-2: coGoi dời về utils (dùng chung với server/hoan/)
const { truDiemHoan } = require('../utils/diemThat');   // NAP-1 (chủ quán 06.11 (a)): duyệt hoàn trừ điểm phần tài khoản
const { donGiaoDangChay, dongChuyenKhiHoan } = require('../utils/giaoHang');   // GIAO-1 (Q5)

const congHo = require('../ho/cong');   // DONVI-1b: đơn của hộ khác — cả tạo lẫn duyệt

const router = express.Router();

// P26b (chủ quán chốt Q8 03.10.2026): đơn mua gói / thẻ hội viên KHÔNG hoàn qua yêu cầu — duyệt hoàn không huỷ gói, thẻ,
// không hoàn kho; chỉ Huỷ đơn làm đủ. Chặn ở CẢ tạo lẫn duyệt (yêu cầu cũ có sẵn trong kho vẫn bị chặn lúc duyệt).
const DON_CO_GOI = {
  status: 400,
  body: { code: 'DON_CO_GOI', error: 'Đơn có gói / thẻ hội viên — không hoàn qua yêu cầu, hãy dùng Huỷ đơn' },
};
const loi = (status, error, code) => ({ huy: true, status, body: code ? { error, code } : { error } });
// GIAO-1 (Q5, chủ quán 05.11): đơn giao còn chuyến ở Ahamove không xin / duyệt hoàn — chặn ở CẢ tạo lẫn duyệt (như DON_CO_GOI).
const DON_GIAO_DANG_CHAY = loi(409, 'Đơn giao đang có chuyến Ahamove — huỷ chuyến trước rồi mới hoàn', 'DON_GIAO_DANG_CHAY');
// HOAN-TIEN-2 (soát vòng 1): đơn đã có khoản hoàn tiền mặt / CK / vào tài khoản có duyệt (pos_hoan_tien) không đi tiếp đường hoàn ví này — đường này đổi đơn
// sang 'refunded' mà Q13 (doanh thu ngày bán − hoàn trả theo sổ mới) không biết phần ví → doanh thu thừa. Phần còn lại trả bằng Huỷ đơn (trần đã trừ khoản
// hoàn). Chặn ở CẢ tạo lẫn duyệt (yêu cầu tạo trước khoản hoàn mới).
const DON_DA_HOAN_TIEN = loi(409, 'Đơn đã có khoản hoàn tiền có duyệt — trả phần còn lại bằng Huỷ đơn', 'DON_DA_HOAN_TIEN');

/**
 * GET /api/pos/refunds
 * Danh sách yêu cầu hoàn tiền
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;

    let sql = `
      SELECT r.*, 
        o.code as order_code
      FROM pos_refund_requests r
      LEFT JOIN pos_orders o ON r.order_id = o.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ` AND r.status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY r.requested_at DESC`;

    const offset = (page - 1) * limit;
    sql += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const refunds = await query(sql, params);

    // Đếm theo trạng thái
    const stats = await query(`
      SELECT status, COUNT(*) as count 
      FROM pos_refund_requests 
      GROUP BY status
    `);

    res.json({
      refunds,
      stats: stats.reduce((acc, s) => {
        acc[s.status] = s.count;
        return acc;
      }, { pending: 0, approved: 0, rejected: 0 })
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/refunds/pending
 * Danh sách chờ duyệt
 */
router.get('/pending', authenticate, checkPermission('approve_refund'), async (req, res) => {
  try {
    const refunds = await query(`
      SELECT r.*, 
        o.code as order_code,
        o.created_at as order_date,
        w.balance as current_balance
      FROM pos_refund_requests r
      LEFT JOIN pos_orders o ON r.order_id = o.id
      LEFT JOIN pos_wallets w ON r.customer_phone = w.phone
      WHERE r.status = 'pending'
      ORDER BY r.requested_at ASC
    `);

    res.json(refunds);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/pos/refunds
 * Tạo yêu cầu hoàn tiền
 */
router.post('/', authenticate, async (req, res) => {
  try {
    const { order_id, reason } = req.body;
    const ho = await congHo.xacNhanHoDon({ query }, order_id, req.user, req.body);
    if (ho.chan) return res.status(ho.chan.status).json(ho.chan.body);

    // P26b: đọc đơn + kiểm trùng TRONG giao dịch ghi — hai người bấm cùng lúc không đẻ được hai yêu cầu chờ duyệt.
    const kq = await trongGiaoDich(async (tx) => {
      const order = await tx.queryOne('SELECT * FROM pos_orders WHERE id = ?', [order_id]);
      if (!order) return loi(404, 'Không tìm thấy đơn hàng');
      const chanHo = await congHo.kiemHoDon(tx, order, req.user, ho.daXacNhan);
      if (chanHo) return { huy: true, ...chanHo };
      if (order.status === 'cancelled' || order.status === 'refunded') return loi(400, 'Đơn hàng đã được hủy/hoàn tiền');
      if (await laDonNap(tx, order.id)) return { huy: true, status: 400, body: LOI_NAP_KHONG_HOAN };   // NAP-1 (D): theo đối tượng, cùng mã với huỷ / xoá
      if (!order.balance_amount || order.balance_amount <= 0) return loi(400, 'Đơn hàng không thanh toán bằng số dư');
      if (await coGoi(tx, order.id)) return { huy: true, ...DON_CO_GOI };
      if (await donGiaoDangChay(tx, order.id)) return DON_GIAO_DANG_CHAY;
      if (await hoanNgoaiDaGhi(tx, order.id) > 0) return DON_DA_HOAN_TIEN;
      const existing = await tx.queryOne('SELECT id FROM pos_refund_requests WHERE order_id = ? AND status = ?', [order_id, 'pending']);
      if (existing) return loi(400, 'Đã có yêu cầu hoàn tiền đang chờ duyệt');
      return tx.run(`
        INSERT INTO pos_refund_requests (
          order_id, customer_phone, order_total, balance_paid, refund_amount,
          status, requested_by, requested_at, reason
        ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)
      `, [order_id, order.customer_phone, order.total, order.balance_amount, order.balance_amount,
        req.user.username, getNow(), reason || 'Yêu cầu hoàn tiền']);
    });
    if (kq.huy) return res.status(kq.status).json(kq.body);

    res.json({
      success: true,
      refund_id: kq.lastInsertRowid,
      message: 'Đã tạo yêu cầu hoàn tiền, chờ admin duyệt'
    });
  } catch (err) {
    loiGhi(res, err);
  }
});

/**
 * POST /api/pos/refunds/:id/approve
 * Phê duyệt hoàn tiền - cộng vào pos_wallets
 */
router.post('/:id/approve', authenticate, checkPermission('approve_refund'), async (req, res) => {
  try {
    // P26b: mọi thứ TRONG một giao dịch ghi; chiếm yêu cầu và đổi trạng thái đơn bằng UPDATE có điều kiện + kiểm số dòng
    // đổi — duyệt hai lần, duyệt đơn đã huỷ/đã hoàn đều thua 400, ví không đổi.
    const now = getNow();
    const [yc] = await query('SELECT order_id FROM pos_refund_requests WHERE id = ?', [req.params.id]);
    const ho = await congHo.xacNhanHoDon({ query }, yc?.order_id ?? null, req.user, req.body);
    if (ho.chan) return res.status(ho.chan.status).json(ho.chan.body);
    const kq = await trongGiaoDich(async (tx) => {
      const refund = await tx.queryOne('SELECT * FROM pos_refund_requests WHERE id = ?', [req.params.id]);
      if (!refund) return loi(404, 'Không tìm thấy yêu cầu hoàn tiền');
      const chanHo = await congHo.kiemHoDon(tx, await tx.queryOne('SELECT id, ho_id FROM pos_orders WHERE id = ?', [refund.order_id]), req.user, ho.daXacNhan);
      if (chanHo) return { huy: true, ...chanHo };
      if (!refund.customer_phone) return loi(400, 'Không có SĐT khách hàng');
      const chiem = await tx.run(`UPDATE pos_refund_requests SET status = 'approved', processed_by = ?, processed_at = ?
        WHERE id = ? AND status = 'pending'`, [req.user.username, now, refund.id]);
      if (chiem.changes !== 1) return loi(400, 'Yêu cầu này đã được xử lý', 'YEU_CAU_DA_XU_LY');
      if (await coGoi(tx, refund.order_id)) return { huy: true, ...DON_CO_GOI };
      if (await donGiaoDangChay(tx, refund.order_id)) return DON_GIAO_DANG_CHAY;
      if (await hoanNgoaiDaGhi(tx, refund.order_id) > 0) return DON_DA_HOAN_TIEN;
      const doi = await tx.run(`UPDATE pos_orders SET status = 'refunded' WHERE id = ? AND status = 'completed'`, [refund.order_id]);
      if (doi.changes !== 1) return loi(400, 'Đơn không còn ở trạng thái hoàn được (đã huỷ / đã hoàn)', 'DON_KHONG_CON_HOAN_DUOC');
      await dongChuyenKhiHoan(tx, refund.order_id, now);   // GIAO-1: đơn giao chưa gọi xe → đóng chuyến (thẻ rời màn Giao hàng)
      // HOAN-TIEN-2: đơn đã hoàn → yêu cầu huỷ / hoàn tiền còn chờ của đơn hết hiệu lực ngay (cùng hàm đóng của huỷ / hoàn hết)
      await require('../viec/duLieu').dongYeuCauHuy(tx, refund.order_id, req.user.username, now, 'Đơn đã hoàn tiền vào tài khoản');
      // Q9 = (a) (chủ quán chốt 03.10.2026): trả CẢ phần ví mẹ — cùng giao dịch, SAU cổng đơn, số đọc trong giao dịch.
      // P26c: trừ số đã đền (H4), ví mẹ nhận trước (soTienHoan); yêu cầu ghi lại phần ví con THỰC nhận (I17); giảm total_spent
      // như huỷ đơn (C3); trả lượt mã (H7). Huỷ / xoá đơn đã hoàn không hoàn thêm (A1, A3).
      const don = await tx.queryOne('SELECT * FROM pos_orders WHERE id = ?', [refund.order_id]);
      const { me, con } = await soTienHoan(tx, don, Number(refund.refund_amount) + (don.parent_phone ? Number(don.parent_balance_amount || 0) : 0));
      const vi = await ghiVi(tx, { phone: refund.customer_phone, loai: 'refund', soTien: con, orderId: refund.order_id,
        ghiChu: 'Hoàn tiền đơn hàng (duyệt)', nguoi: req.user.username, luc: now, cot: 'total_spent', soCot: -con });
      await tx.run('UPDATE pos_refund_requests SET balance_transaction_id = ?, refund_amount = ? WHERE id = ?', [vi.id, con, refund.id]);
      if (me > 0) {
        await ghiVi(tx, { phone: don.parent_phone, loai: 'refund', soTien: me, orderId: refund.order_id,
          ghiChu: `Hoàn tiền mẹ đơn ${don.code} (duyệt)`, nguoi: req.user.username, luc: now, cot: 'total_spent', soCot: -me });
      }
      await traLuotMa(tx, don);
      await truDiemHoan(tx, don, req.user.username, now, `Hoàn đơn ${don.code}`);
      return { ...vi, refund_amount: con, tong_hoan: con + me };
    });
    if (kq.huy) return res.status(kq.status).json(kq.body);

    res.json({
      success: true,
      message: `Đã hoàn ${kq.tong_hoan.toLocaleString('vi-VN')}đ vào số dư` + (kq.tong_hoan > kq.refund_amount ? ' (gồm phần ví mẹ)' : ''),
      new_balance: kq.sau,
      tong_hoan: kq.tong_hoan
    });
  } catch (err) {
    loiGhi(res, err);
  }
});

/**
 * POST /api/pos/refunds/:id/reject
 * Từ chối hoàn tiền
 */
router.post('/:id/reject', authenticate, checkPermission('approve_refund'), async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ error: 'Vui lòng nhập lý do từ chối' });
    }

    // P26b: trong giao dịch ghi + UPDATE có điều kiện — từ chối không đè lên yêu cầu vừa được duyệt.
    const kq = await trongGiaoDich(async (tx) => {
      const refund = await tx.queryOne('SELECT id FROM pos_refund_requests WHERE id = ?', [req.params.id]);
      if (!refund) return loi(404, 'Không tìm thấy yêu cầu hoàn tiền');
      const doi = await tx.run(`UPDATE pos_refund_requests SET status = 'rejected', processed_by = ?, processed_at = ?, rejection_reason = ?
        WHERE id = ? AND status = 'pending'`, [req.user.username, getNow(), reason, refund.id]);
      return doi.changes === 1 ? doi : loi(400, 'Yêu cầu này đã được xử lý', 'YEU_CAU_DA_XU_LY');
    });
    if (kq.huy) return res.status(kq.status).json(kq.body);

    res.json({
      success: true,
      message: 'Đã từ chối yêu cầu hoàn tiền'
    });
  } catch (err) {
    loiGhi(res, err);
  }
});

module.exports = router;
