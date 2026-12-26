/**
 * POS System - Damage Logs Routes
 * Quản lý sự cố hàng hỏng - Phương án "1 cửa" Manager
 * 
 * Flow: Manager xử lý trực tiếp từ chi tiết đơn → Lưu log
 */

const express = require('express');
const congHo = require('../ho/cong');   // DONVI-1b
const router = express.Router();
const { authenticate, checkPermission } = require('../middleware/auth');
const { query, queryOne } = require('../database');
const { getNow, getToday } = require('../utils/helpers');
const { ghiVi, loiGhi } = require('./wallets');
const { motLan } = require('../utils/chongTrung');   // CHONG-TRUNG-1: mã lượt bấm — bấm lại không đền hai lần
const { tienDaTraTheoDong, daTraSauHoan } = require('../utils/tienDaTra');   // HOAN-TIEN-2: trần cả đơn sau khoản hoàn có duyệt
const { laDonKenh } = require('../kenh/duLieu');   // KENH-1a: đơn sàn — sàn giữ tiền, không đền tiền ở quán
const { laDonNap } = require('../utils/viKhach');   // QUAY-UI-1 D: MỘT vị từ "đơn nạp" (cùng dải product_id với NAP-1)
const { truDiemHoan } = require('../utils/diemThat');   // NAP-1 (chủ quán 06.11 (3)): đền vào tài khoản trừ điểm như duyệt hoàn

const LOI_DON_NAP = 'Đơn nạp tiền không xử lý sự cố — tiền nạp không hoàn';

const DAMAGE_REASONS = {
  'damaged': 'Hỏng khi vận chuyển',
  'wrong_product': 'Giao sai sản phẩm',
  'rejected': 'Khách từ chối nhận',
  'quality': 'Chất lượng không đạt',
  'other': 'Lý do khác'
};

const DAMAGE_ACTIONS = {
  'refund': 'Hoàn tiền',
  'return_stock': 'Hoàn kho SX (đã bỏ — KHO-3a)',   // nhãn để đọc dòng sự cố CŨ; gửi mới bị chặn HOAN_KHO_SX_DA_BO
  'none': 'Chỉ ghi nhận'
};

/**
 * Ghi MỘT dòng hàng hỏng (trong giao dịch của nơi gọi). Hàm chung: báo sự cố (POST bên dưới) và huỷ đơn giao "Bỏ đi" (GIAO-1, utils/giaoHang.js).
 * Nơi gọi tự kiểm số lượng / tiền đền; giá trị hỏng = giá × số lượng.
 */
async function ghiHangHong(tx, { order, product_code, coMa = null, ten, soLuong, gia, reason, reason_note, action, refund, user }) {
  return tx.run(`
    INSERT INTO pos_damage_logs (
      order_id, order_code, customer_phone, customer_name,
      product_code, product_name, quantity, unit_price, damage_value,
      reason, reason_note, action, refund_amount, returned_to_stock,
      processed_by, processed_by_name, created_at, co_ma
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
  `, [
    order.id, order.code, order.customer_phone, order.customer_name,
    product_code, ten, soLuong, gia, gia * soLuong,
    reason, reason_note || null, action, refund,
    user.id, user.display_name || user.username, getNow(), coMa
  ]);
}

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/pos/damages - Danh sách log sự cố
// ═══════════════════════════════════════════════════════════════════════════
router.get('/', authenticate, async (req, res) => {
  try {
    const { from, to, order_id } = req.query;
    
    let sql = `SELECT * FROM pos_damage_logs WHERE 1=1`;
    const params = [];
    
    if (from) {
      sql += ` AND date(created_at) >= ?`;
      params.push(from);
    }
    
    if (to) {
      sql += ` AND date(created_at) <= ?`;
      params.push(to);
    }
    
    if (order_id) {
      sql += ` AND order_id = ?`;
      params.push(order_id);
    }
    
    sql += ` ORDER BY created_at DESC LIMIT 100`;
    
    const logs = await query(sql, params);
    
    res.json({ 
      success: true, 
      logs,
      reasons: DAMAGE_REASONS,
      actions: DAMAGE_ACTIONS
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/pos/damages/stats - Thống kê
// ═══════════════════════════════════════════════════════════════════════════
router.get('/stats', authenticate, async (req, res) => {
  try {
    const { month, year } = req.query;
    const y = year || getToday().slice(0, 4);   // GIO-VN-1: tháng theo giờ VN (máy chủ chạy UTC)
    const m = month || getToday().slice(5, 7);
    const monthStr = `${y}-${String(m).padStart(2, '0')}`;
    
    // Tổng hợp tháng hiện tại
    const summary = await queryOne(`
      SELECT 
        COUNT(*) as total_cases,
        SUM(damage_value) as total_damage,
        SUM(refund_amount) as total_refund,
        SUM(CASE WHEN returned_to_stock = 1 THEN quantity ELSE 0 END) as total_returned
      FROM pos_damage_logs
      WHERE strftime('%Y-%m', created_at) = ?
    `, [monthStr]);
    
    // Theo lý do
    const byReason = await query(`
      SELECT reason, COUNT(*) as count, SUM(damage_value) as total
      FROM pos_damage_logs
      WHERE strftime('%Y-%m', created_at) = ?
      GROUP BY reason
    `, [monthStr]);
    
    // Theo sản phẩm
    const byProduct = await query(`
      SELECT product_code, co_ma, MIN(product_name) as product_name, SUM(quantity) as total_qty, SUM(damage_value) as total
      FROM pos_damage_logs
      WHERE strftime('%Y-%m', created_at) = ?
      GROUP BY product_code, COALESCE(co_ma, '')
      ORDER BY total_qty DESC
      LIMIT 10
    `, [monthStr]);
    
    res.json({
      success: true,
      month: monthStr,
      summary,
      byReason: byReason.map(r => ({ ...r, reason_label: DAMAGE_REASONS[r.reason] || r.reason })),
      byProduct
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// POST /api/pos/damages - Xử lý sự cố (Manager/Owner only)
// ═══════════════════════════════════════════════════════════════════════════
router.post('/', authenticate, checkPermission('manage_orders'), async (req, res) => {
  try {
    // Chỉ Manager/Owner
    if (req.user.role !== 'owner' && req.user.role !== 'manager') {
      return res.status(403).json({ error: 'Chỉ Manager/Owner mới có quyền xử lý sự cố' });
    }

    const { order_id, product_code, quantity, reason, reason_note, action, refund_amount, return_to_stock } = req.body;
    
    if (!order_id || !product_code || !quantity || !reason || !action) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }
    // KHO-3a (Câu 3): SX đã ngắt — "hoàn kho SX" không còn; nút trên màn bỏ ở GIAO-DIEN-2. Không ghi gì.
    if (action === 'return_stock' || return_to_stock) {
      return res.status(400).json({ error: 'Đã ngắt kho SX — không hoàn kho SX được. Hàng còn dùng được thì huỷ đơn để trả kho', code: 'HOAN_KHO_SX_DA_BO' });
    }
    
    const soLuong = Number(quantity);
    if (!Number.isInteger(soLuong) || soLuong <= 0) {
      return res.status(400).json({ error: 'Số lượng không hợp lệ' });
    }
    // CO-LY-1: một món hai cỡ trong đơn = hai "món" khi đền — trần tiền theo đúng cỡ (bỏ trống = dòng không cỡ: món một cỡ / đơn cũ)
    const coMa = req.body.co_ma === '' ? null : req.body.co_ma ?? null;   // '' = không gửi cỡ — MỘT vị từ cho câu SQL lẫn phép trần (soát vòng 2)
    if (coMa !== null && typeof coMa !== 'string') return res.status(400).json({ error: 'Cỡ không hợp lệ', code: 'CO_KHONG_HOP_LE' });
    const soGui = Number(refund_amount || 0);
    if (!Number.isFinite(soGui) || soGui < 0) {
      return res.status(400).json({ error: 'Số tiền đền không hợp lệ' });
    }

    // P26b: MÁY CHỦ quyết số tiền đền (chủ quán chốt C1 + Q6 03.10.2026). Gom MỌI dòng cùng mã trong đơn: cộng dồn số lượng
    // đã báo (mọi action) ≤ tổng số lượng; tiền mỗi lần ≤ số lượng × số ĐÃ TRẢ cho một ly CAO NHẤT các dòng đó; tổng tiền đền
    // cộng dồn ≤ tổng số đã trả các dòng (P26c Q2; món lấy từ gói giá 0 → không đền tiền). P26c Q3: "Hoàn tiền" phải > 0;
    // H3: chỉ đơn đã thu đủ. Đọc + ghi ví + sổ + log trong CÙNG một giao dịch ghi.
    const loi = (status, error, code) => ({ huy: true, status, body: { error, code } });
    const ho = await congHo.xacNhanHoDon({ query }, order_id, req.user, req.body);   // DONVI-1b: đơn của hộ khác — quyền + PIN, trước giao dịch
    if (ho.chan) return res.status(ho.chan.status).json(ho.chan.body);
    const than = { order_id, product_code, coMa, soLuong, reason, reason_note: reason_note || null, action, soGui };
    const kq = await motLan({ ma: req.body.ma_gui, duong: 'damages', nguoi: req.user.username, than }, async (tx) => {
      const order = await tx.queryOne(`SELECT * FROM pos_orders WHERE id = ?`, [order_id]);
      if (!order) return loi(404, 'Không tìm thấy đơn hàng');
      const chanHo = await congHo.kiemHoDon(tx, order, req.user, ho.daXacNhan);
      if (chanHo) return { huy: true, ...chanHo };
      // QUAY-UI-1 D: đơn có dòng nạp (product_id ≤ ID_NAP_TU) không xử lý sự cố — MỌI hành động (kể cả "chỉ ghi nhận" / hoàn kho)
      if (await laDonNap(tx, order.id)) return loi(400, LOI_DON_NAP, 'DON_NAP_KHONG_SU_CO');
      // TOPPING-1 (chat Q7): báo theo LY (dòng không cha — gồm topping của ly đó) hoặc topping bán riêng; dòng topping trong ly không chọn riêng.
      const dong = await tx.queryOne(`SELECT MIN(product_name) AS ten, COALESCE(SUM(quantity), 0) AS sl,
          COALESCE(MAX(unit_price), 0) AS gia, COUNT(*) AS n
        FROM pos_order_items WHERE order_id = ? AND product_code = ? AND dong_cha_id IS NULL AND COALESCE(co_ma, '') = COALESCE(?, '') AND combo_so IS NULL`, [order_id, product_code, coMa]);
      if (!Number(dong.n)) {
        // COMBO-1c (B8, chủ quán 4a): món CHỈ có trong combo → không báo riêng (tiền của nó là phần chia của giá combo). Món đó còn bán lẻ trong cùng đơn → báo phần lẻ.
        if (await tx.queryOne(`SELECT 1 AS co FROM pos_order_items WHERE order_id = ? AND product_code = ? AND COALESCE(co_ma, '') = COALESCE(?, '') AND combo_so IS NOT NULL LIMIT 1`, [order_id, product_code, coMa])) {
          return loi(400, 'Món trong combo không đền riêng — bấm "Làm lại" để pha lại món đó, hoặc hoàn / huỷ cả đơn', 'COMBO_LAM_LAI');
        }
        // con = 0: món có trong đơn ở cỡ KHÁC (CO-LY-1) · con = 1: chỉ có dạng topping trong ly · không dòng nào: không có trong đơn
        const khac = await tx.queryOne('SELECT MIN(CASE WHEN dong_cha_id IS NULL THEN 0 ELSE 1 END) AS con FROM pos_order_items WHERE order_id = ? AND product_code = ?', [order_id, product_code]);
        if (khac?.con != null && Number(khac.con) === 0) return loi(400, 'Đơn không có món này ở cỡ đã chọn', 'CO_KHONG_HOP_LE');
        return khac?.con != null ? loi(400, 'Topping trong ly báo cùng ly — chọn dòng món của ly đó', 'TOPPING_BAO_THEO_LY') : loi(400, 'Sản phẩm không có trong đơn hàng');
      }
      const da = await tx.queryOne(`SELECT COALESCE(SUM(quantity), 0) AS sl, COALESCE(SUM(refund_amount), 0) AS tien
        FROM pos_damage_logs WHERE order_id = ? AND product_code = ? AND COALESCE(co_ma, '') = COALESCE(?, '')`, [order_id, product_code, coMa]);
      const conLai = Number(dong.sl) - Number(da.sl);
      if (soLuong > conLai) return loi(400, `Số lượng tối đa: ${Math.max(0, conLai)}`, 'VUOT_SO_LUONG');
      // TOPPING-1 (soát vòng 3): giá trị hàng hỏng của MỘT ly gồm topping của ly đó (bình quân topping / ly của các dòng cùng mã) — sổ hàng hỏng.
      const tpLy = await tx.queryOne(`SELECT COALESCE(SUM(c.unit_price * c.quantity), 0) AS tien FROM pos_order_items c
        JOIN pos_order_items p ON p.id = c.dong_cha_id WHERE p.order_id = ? AND p.product_code = ? AND COALESCE(p.co_ma, '') = COALESCE(?, '') AND p.combo_so IS NULL`, [order_id, product_code, coMa]);
      const gia = Number(dong.gia) + (Number(dong.sl) > 0 ? Math.round(Number(tpLy.tien) / Number(dong.sl)) : 0);
      const finalRefund = action === 'refund' ? soGui : 0;
      if (action === 'refund') {
        if (order.status !== 'completed') return loi(400, 'Đơn đã huỷ / đã hoàn — không đền tiền được', 'DON_KHONG_DEN_DUOC');
        if (order.payment_status !== 'paid') return loi(400, 'Đơn chưa thu đủ — thu tiền đơn trước rồi mới đền', 'DON_CHUA_THU');
        if (await laDonKenh(tx, order.id)) return loi(400, 'Đơn sàn: sàn giữ tiền khách trả — không đền tiền ở quán (chọn "Chỉ ghi nhận")', 'DON_SAN_KHONG_HOAN');
        if (!(soGui > 0)) return loi(400, 'Hoàn tiền phải có số tiền lớn hơn 0 — không hoàn thì chọn "Chỉ ghi nhận"', 'TIEN_DEN_PHAI_LON_HON_0');
        // P26c (Q2): trần theo số khách ĐÃ TRẢ cho các dòng cùng mã (sau flash / hạng / giảm đơn), không theo giá gốc.
        // TOPPING-1 (Q7): đã trả của một ly = dòng ly + mọi dòng topping trỏ về nó.
        const tatCa = await tienDaTraTheoDong(tx, order, true);
        const trongCombo = new Set((await tx.query('SELECT id FROM pos_order_items WHERE order_id = ? AND combo_so IS NOT NULL', [order.id])).map((d) => Number(d.id)));   // COMBO-1c: trần chỉ tính dòng LẺ
        const tra = tatCa.filter((d) => d.product_code === product_code && (d.co_ma ?? null) === coMa && d.dong_cha_id == null && !trongCombo.has(Number(d.id))).map((d) => ({ ...d,
          da_tra: d.da_tra + tatCa.filter((c) => c.dong_cha_id != null && Number(c.dong_cha_id) === Number(d.id)).reduce((t, c) => t + c.da_tra, 0) }));
        // Q4: gói / thẻ trả trước (product_id < 0, orders.js:376, :397) không đền qua báo sự cố — hoàn chỉ qua Huỷ / Xoá đơn có quyền.
        if (tra.some((d) => Number(d.product_id) < 0)) {
          return loi(400, 'Gói / thẻ trả trước không đền qua báo sự cố — dùng Huỷ đơn (cần quyền hoàn gói)', 'GOI_THE_KHONG_DEN');
        }
        const tranLan = Math.floor(soLuong * Math.max(...tra.map((d) => d.da_tra / Number(d.quantity))));
        const tranTong = tra.reduce((t, d) => t + d.da_tra, 0) - Number(da.tien);
        // HOAN-TIEN-2: đơn đã có khoản hoàn có duyệt → không đền quá phần khách đã trả còn lại (trừ mọi lần đền của đơn)
        const sau = await daTraSauHoan(tx, order);
        const tranDon = sau == null ? Infinity : sau - Number((await tx.queryOne(`SELECT COALESCE(SUM(refund_amount), 0) AS n FROM pos_damage_logs
          WHERE order_id = ? AND action = 'refund'`, [order.id])).n);
        if (finalRefund > tranLan || finalRefund > tranTong) {
          return loi(400, `Tiền đền tối đa: ${Math.max(0, Math.min(tranLan, tranTong)).toLocaleString('vi-VN')}đ`, 'VUOT_GIA');
        }
        if (finalRefund > tranDon) return loi(400, `Đơn đã hoàn tiền — tiền đền tối đa: ${Math.max(0, tranDon).toLocaleString('vi-VN')}đ`, 'VUOT_GIA');
      }
      // DIEM-MON-1: ghi dòng sự cố TRƯỚC khi trừ điểm — truDiemHoan đọc pos_damage_logs để biết lần đền này thuộc món nào (CÁCH 2).
      await ghiHangHong(tx, { order, product_code, coMa, ten: dong.ten, soLuong, gia, reason, reason_note, action, refund: finalRefund, user: req.user });
      if (finalRefund > 0 && order.customer_phone) {   // finalRefund > 0 chỉ khi action 'refund'
        await ghiVi(tx, { phone: order.customer_phone, ten: order.customer_name || null, loai: 'compensation', soTien: finalRefund,
          orderId: order.id, ghiChu: `Đền bù đơn ${order.code} - ${DAMAGE_REASONS[reason]} - ${product_code} x${soLuong}`,
          nguoi: req.user.display_name || req.user.username });
        await truDiemHoan(tx, order, req.user.username, getNow(), `Đền bù đơn ${order.code}`);
      }
      return { status: 200, body: { success: true,
        message: action === 'refund' ? `Đã hoàn ${finalRefund.toLocaleString('vi-VN')}đ vào số dư khách` : 'Đã ghi nhận sự cố' } };
    });
    res.status(kq.status).json(kq.body);
  } catch (err) {
    loiGhi(res, err);
  }
});

module.exports = router;
module.exports.ghiHangHong = ghiHangHong;   // GIAO-1
