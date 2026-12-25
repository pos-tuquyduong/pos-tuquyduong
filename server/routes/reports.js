/**
 * POS System - Report Routes
 * Báo cáo doanh thu, bán hàng
 * 
 * THIẾT KẾ: phone làm định danh chính
 * - Số dư từ pos_wallets
 * - Giao dịch từ pos_balance_transactions (theo phone)
 * 
 * TURSO MIGRATION: Tất cả database calls dùng await
 */

const express = require('express');
const { query, queryOne } = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { getToday } = require('../utils/helpers');
const doiSoat = require('../utils/doiSoat');
const { ghiXuLy } = require('../utils/tienVeDaXuLy');   // DOISOAT-XULY-1
const { sqlDonNap, ID_NAP_TU } = require('../utils/viKhach');   // NAP-1: đơn nạp không là doanh thu — loại khỏi số bán hàng
const { sqlKhongThu } = require('../utils/danhDauThu');   // DON-THU-2: đơn thử không tính vào báo cáo (số đơn, đơn huỷ)
const { sqlTinhDoanhThu, SQL_HOAN_TRA } = require('../hoan/tinh');   // HOAN-TIEN-2 Q13 cách B: đơn hoàn tiền vẫn ở ngày bán, phần hoàn trừ ở NGÀY HOÀN
const DT = sqlTinhDoanhThu('pos_orders');
const DT_O = sqlTinhDoanhThu('o');   // cùng vị từ, bảng đơn đặt tên o (top món, sản phẩm, voucher)

// SUA-TIEN-1 P2 (chủ quán duyệt 23.12) — MỘT danh sách cột cách trả cho /daily và /sales:
// (Tiền mặt − tiền để lại) + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu (cột đơn: total = cash_amount + transfer_amount + balance_amount
// + parent_balance_amount + debt_amount + san_tra). Trừ tài khoản = ví khách + ví người thân (parent). Đơn cũ NULL = 0.
// TIEN-THUA-2 (chủ quán "BC: A+B" 25.12): tiền mặt của MỖI ĐƠN = cash_amount + lam_tron (LAM-TRON-1) + tien_thoi (tiền trả lại khách để lại) — CÙNG biểu thức
// tiền mặt thật của đơn như két Đối soát (doiSoat.js cauDongTienSo). TỔNG ô chỉ bằng két ngày khi ngày đó không có đơn huỷ / thu nợ / đơn nạp (báo cáo lọc
// đơn tính doanh thu theo ngày bán; két tính theo ngày tiền ra vào). Cột tien_thoi tách để màn có số "khách để lại" (không phải doanh thu).
const COT_CACH_TRA = [
  ['cash', 'cash_amount + COALESCE(lam_tron, 0) + COALESCE(tien_thoi, 0)'],
  ['transfer', 'transfer_amount'],
  ['balance', 'balance_amount + COALESCE(parent_balance_amount, 0)'],
  ['san', 'COALESCE(san_tra, 0)'],
  ['debt', 'COALESCE(debt_amount, 0)'],
  ['lam_tron', 'COALESCE(lam_tron, 0)'],
  ['tien_thoi', 'COALESCE(tien_thoi, 0)'],
];
const cotCachTra = (ten) => COT_CACH_TRA.map(([k, bt]) => `SUM(CASE WHEN ${DT} THEN ${bt} ELSE 0 END) as ${ten(k)}`).join(',\n        ');

const router = express.Router();

/**
 * GET /api/pos/reports/daily
 * Báo cáo ngày
 */
router.get('/daily', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const { date = getToday() } = req.query;

    // Tổng quan đơn hàng - Không đếm đơn giao từ gói 0đ (nhưng tính đơn mua gói có doanh thu)
    const orderStats = await queryOne(`
      SELECT 
        COUNT(*) as total_orders,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_orders,
        SUM(CASE WHEN status = 'cancelled' OR status = 'refunded' THEN 1 ELSE 0 END) as cancelled_orders,
        SUM(CASE WHEN ${DT} THEN total ELSE 0 END) as total_revenue,
        ${cotCachTra((k) => `${k}_revenue`)},
        SUM(CASE WHEN ${DT} THEN discount ELSE 0 END) as total_discount,
        SUM(CASE WHEN ${DT} THEN COALESCE(shipping_fee, 0) ELSE 0 END) as total_shipping,
        SUM(CASE WHEN ${DT} AND discount_code IS NOT NULL THEN 1 ELSE 0 END) as orders_with_discount_code
      FROM pos_orders
      WHERE DATE(created_at) = ? AND (customer_package_id IS NULL OR total > 0) AND NOT ${sqlDonNap('pos_orders')} AND ${sqlKhongThu('pos_orders')}
    `, [date]);

    // Thống kê gói SP hôm nay
    const packageStats = await queryOne(`
      SELECT 
        (SELECT COUNT(*) FROM pos_orders WHERE DATE(created_at) = ? AND status = 'completed' AND customer_package_id IS NOT NULL) as pkg_deliveries,
        (SELECT COUNT(*) FROM pos_customer_packages WHERE DATE(created_at) = ?) as pkg_sold
    `, [date, date]);

    // Tổng quan số dư
    const balanceStats = await queryOne(`
      SELECT 
        SUM(CASE WHEN type = 'topup' THEN amount ELSE 0 END) as total_topup,
        SUM(CASE WHEN type = 'refund' THEN amount ELSE 0 END) as total_refund,
        COUNT(CASE WHEN type = 'topup' THEN 1 END) as topup_count
      FROM pos_balance_transactions
      WHERE DATE(created_at) = ?
    `, [date]);

    // Sản phẩm bán chạy (không tính đơn giao từ gói 0đ)
    const topProducts = await query(`
      SELECT 
        oi.product_code,
        oi.co_ma,
        MIN(oi.product_name) as product_name,
        MIN(oi.unit) as unit,   -- LOI-NHO-1 D: đơn vị lưu ở dòng bán (pos_order_items.unit) — màn Báo cáo không viết cứng "túi"
        SUM(oi.quantity) as total_quantity,
        SUM(oi.total_price) as total_revenue
      FROM pos_order_items oi
      JOIN pos_orders o ON oi.order_id = o.id
      WHERE DATE(o.created_at) = ? AND ${DT_O} AND (o.customer_package_id IS NULL OR o.total > 0) AND oi.product_id > 0
      GROUP BY oi.product_id, COALESCE(oi.co_ma, '')
      ORDER BY total_quantity DESC
      LIMIT 10
    `, [date]);

    // Danh sách đơn hàng
    const orders = await query(`
      SELECT o.*, 
        (SELECT COUNT(*) FROM pos_order_items WHERE order_id = o.id) as item_count
      FROM pos_orders o
      WHERE DATE(o.created_at) = ?
      ORDER BY o.created_at DESC
    `, [date]);

    // HOAN-TIEN-2 Q13 cách B: "Hoàn trả" theo NGÀY HOÀN (đơn #, ngày bán) → "Doanh thu thuần" = tiền bán − hoàn trả
    const hoanTra = await query(`SELECT h.ma_don, h.ngay_ban, h.so_tien, h.cach, h.nguoi, h.luc, h.nguoi_ban FROM ${SQL_HOAN_TRA} AND DATE(h.luc) = ? ORDER BY h.id`, [date]);
    const tongHoan = hoanTra.reduce((t, h) => t + Number(h.so_tien), 0);

    // GIAO-3 G1: "Thực thu" = tiền thật quán nhận trong ngày — ĐÚNG hàm soSach của Đối soát (tiền mặt ròng + chuyển khoản ròng); màn chỉ hiện.
    const { tien_vao: vao } = await doiSoat.soSach(date, date);

    res.json({
      date,
      thuc_thu: vao.tien_mat + vao.chuyen_khoan,
      order_stats: orderStats,
      hoan_tra: { tong: tongHoan, dong: hoanTra.map((h) => ({ ...h, so_tien: Number(h.so_tien) })) },
      doanh_thu_thuan: Number(orderStats?.total_revenue || 0) - tongHoan,
      package_stats: packageStats,
      balance_stats: balanceStats,
      top_products: topProducts,
      orders
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message, code: err.code });   // soSach: ngày sai dạng → 400 DOI_SOAT_KY_SAI
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/reports/sales
 * Báo cáo doanh thu theo khoảng thời gian
 */
router.get('/sales', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const { from, to, group_by = 'day' } = req.query;

    if (!from || !to) {
      return res.status(400).json({ error: 'Vui lòng chọn khoảng thời gian' });
    }

    let dateFormat;
    switch (group_by) {
      case 'month':
        dateFormat = '%Y-%m';
        break;
      case 'week':
        dateFormat = '%Y-W%W';
        break;
      default:
        dateFormat = '%Y-%m-%d';
    }

    const sales = await query(`
      SELECT 
        strftime('${dateFormat}', created_at) as period,
        COUNT(*) as order_count,
        SUM(CASE WHEN ${DT} THEN total ELSE 0 END) as revenue,
        ${cotCachTra((k) => k)},
        SUM(CASE WHEN ${DT} THEN discount ELSE 0 END) as discount
      FROM pos_orders
      WHERE DATE(created_at) >= ? AND DATE(created_at) <= ? AND NOT ${sqlDonNap('pos_orders')} AND ${sqlKhongThu('pos_orders')}
      GROUP BY period
      ORDER BY period
    `, [from, to]);

    // Tổng cộng
    const totals = await queryOne(`
      SELECT 
        COUNT(*) as total_orders,
        SUM(CASE WHEN ${DT} THEN total ELSE 0 END) as total_revenue,
        ${cotCachTra((k) => `total_${k}`)}
      FROM pos_orders
      WHERE DATE(created_at) >= ? AND DATE(created_at) <= ? AND NOT ${sqlDonNap('pos_orders')} AND ${sqlKhongThu('pos_orders')}
    `, [from, to]);

    // HOAN-TIEN-2 Q13: hoàn trả theo kỳ của NGÀY HOÀN; kỳ chỉ có hoàn (không bán) vẫn có dòng
    const hoan = await query(`SELECT strftime('${dateFormat}', h.luc) AS period, SUM(h.so_tien) AS n FROM ${SQL_HOAN_TRA}
      AND DATE(h.luc) >= ? AND DATE(h.luc) <= ? GROUP BY period`, [from, to]);
    const theoKy = new Map(sales.map((r) => [r.period, r]));
    for (const h of hoan) if (!theoKy.has(h.period)) theoKy.set(h.period, { period: h.period, order_count: 0, revenue: 0, discount: 0, ...Object.fromEntries(COT_CACH_TRA.map(([k]) => [k, 0])) });
    const hoanKy = new Map(hoan.map((h) => [h.period, Number(h.n)]));
    const dsKy = [...theoKy.values()].sort((a, b) => String(a.period).localeCompare(String(b.period)))
      .map((r) => ({ ...r, hoan_tra: hoanKy.get(r.period) || 0, doanh_thu_thuan: Number(r.revenue || 0) - (hoanKy.get(r.period) || 0) }));
    const tongHoan = hoan.reduce((t, h) => t + Number(h.n), 0);

    res.json({
      from,
      to,
      group_by,
      sales: dsKy,
      totals: { ...totals, total_hoan_tra: tongHoan, total_doanh_thu_thuan: Number(totals?.total_revenue || 0) - tongHoan }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/reports/products
 * Báo cáo sản phẩm bán chạy
 */
router.get('/products', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const { from, to, limit = 20 } = req.query;

    let sql = `
      SELECT 
        oi.product_id,
        oi.product_code,
        oi.co_ma,
        MIN(oi.product_name) as product_name,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.total_price) as total_revenue,
        COUNT(DISTINCT oi.order_id) as order_count
      FROM pos_order_items oi
      JOIN pos_orders o ON oi.order_id = o.id
      WHERE ${DT_O} AND oi.product_id > ${ID_NAP_TU}
    `;   // NAP-1: gói nạp không phải sản phẩm bán
    const params = [];

    if (from) {
      sql += ` AND DATE(o.created_at) >= ?`;
      params.push(from);
    }
    if (to) {
      sql += ` AND DATE(o.created_at) <= ?`;
      params.push(to);
    }

    sql += `
      GROUP BY oi.product_id, COALESCE(oi.co_ma, '')
      ORDER BY total_quantity DESC
      LIMIT ?
    `;
    params.push(parseInt(limit));

    const products = await query(sql, params);

    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/reports/balance
 * Báo cáo số dư khách hàng - từ pos_wallets
 */
router.get('/balance', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    // Top khách có số dư cao
    const topBalance = await query(`
      SELECT phone, balance, total_topup, total_spent
      FROM pos_wallets
      WHERE balance > 0
      ORDER BY balance DESC
      LIMIT 20
    `);

    // Tổng số dư trong hệ thống
    const totalBalance = await queryOne(`
      SELECT 
        COALESCE(SUM(balance), 0) as total,
        COUNT(CASE WHEN balance > 0 THEN 1 END) as customer_count,
        COALESCE(SUM(total_topup), 0) as all_time_topup,
        COALESCE(SUM(total_spent), 0) as all_time_spent
      FROM pos_wallets
    `);

    // Giao dịch gần đây
    const recentTransactions = await query(`
      SELECT *
      FROM pos_balance_transactions
      ORDER BY created_at DESC
      LIMIT 50
    `);

    res.json({
      total_balance: totalBalance?.total || 0,
      customer_with_balance: totalBalance?.customer_count || 0,
      all_time_topup: totalBalance?.all_time_topup || 0,
      all_time_spent: totalBalance?.all_time_spent || 0,
      top_balance: topBalance,
      recent_transactions: recentTransactions
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/reports/staff
 * Báo cáo theo nhân viên
 */
router.get('/staff', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const { from, to } = req.query;

    let sql = `
      SELECT 
        created_by as staff,
        COUNT(*) as order_count,
        SUM(CASE WHEN ${DT} THEN total ELSE 0 END) as revenue,
        SUM(CASE WHEN status = 'cancelled' OR status = 'refunded' THEN 1 ELSE 0 END) as cancelled_count
      FROM pos_orders
      WHERE NOT ${sqlDonNap('pos_orders')} AND ${sqlKhongThu('pos_orders')}
    `;
    const params = [];

    if (from) {
      sql += ` AND DATE(created_at) >= ?`;
      params.push(from);
    }
    if (to) {
      sql += ` AND DATE(created_at) <= ?`;
      params.push(to);
    }

    sql += ` GROUP BY created_by ORDER BY revenue DESC`;

    const staffStats = await query(sql, params);
    // HOAN-TIEN-2 Q13: hoàn trả của đơn người đó bán, theo NGÀY HOÀN trong kỳ
    const hoan = await query(`SELECT o.created_by AS staff, SUM(h.so_tien) AS n FROM ${SQL_HOAN_TRA}${from ? ' AND DATE(h.luc) >= ?' : ''}${to ? ' AND DATE(h.luc) <= ?' : ''}
      GROUP BY o.created_by`, params);
    const hoanNguoi = new Map(hoan.map((h) => [h.staff, Number(h.n)]));
    for (const h of hoan) if (!staffStats.some((r) => r.staff === h.staff)) staffStats.push({ staff: h.staff, order_count: 0, revenue: 0, cancelled_count: 0 });

    res.json(staffStats.map((r) => ({ ...r, hoan_tra: hoanNguoi.get(r.staff) || 0, doanh_thu_thuan: Number(r.revenue || 0) - (hoanNguoi.get(r.staff) || 0) })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/reports/discounts
 * Phase B: Báo cáo chiết khấu + shipping
 */
router.get('/discounts', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const { from, to } = req.query;
    
    if (!from || !to) {
      return res.status(400).json({ error: 'Vui lòng chọn khoảng thời gian' });
    }

    // Tổng quan
    const summary = await queryOne(`
      SELECT 
        COUNT(CASE WHEN discount > 0 THEN 1 END) as total_orders_with_discount,
        SUM(CASE WHEN ${DT} THEN discount ELSE 0 END) as total_discount_amount,
        SUM(CASE WHEN ${DT} THEN COALESCE(shipping_fee, 0) ELSE 0 END) as total_shipping_fee,
        SUM(CASE WHEN ${DT} THEN COALESCE(giam_ship, 0) ELSE 0 END) as total_ship_discount,
        AVG(CASE WHEN ${DT} AND discount > 0 THEN discount END) as avg_discount_per_order
      FROM pos_orders
      WHERE DATE(created_at) >= ? AND DATE(created_at) <= ? AND ${sqlKhongThu('pos_orders')}
    `, [from, to]);

    // Thống kê theo mã chiết khấu
    const byCode = await query(`
      SELECT 
        discount_code,
        COUNT(*) as usage_count,
        SUM(discount) as total_discount
      FROM pos_orders
      WHERE DATE(created_at) >= ? AND DATE(created_at) <= ?
        AND discount_code IS NOT NULL
        AND ${DT}
      GROUP BY discount_code
      ORDER BY usage_count DESC
    `, [from, to]);

    // VOUCHER-2: theo voucher (ví khách) — mỗi voucher một đơn; tiền giảm = số ghi lúc tiêu (voucher ship: phần phí giao quán bù).
    const byVoucher = await query(`
      SELECT g.code, g.nguon, COUNT(*) as usage_count, SUM(COALESCE(g.so_tien_giam, 0)) as total_discount
      FROM pos_voucher_grants g JOIN pos_orders o ON o.id = g.used_order_id
      WHERE DATE(o.created_at) >= ? AND DATE(o.created_at) <= ? AND ${DT_O}
        AND UPPER(g.code) <> UPPER(COALESCE(o.discount_code, ''))   -- voucher ở ô mã đã nằm trong by_code
      GROUP BY g.code, g.nguon
      ORDER BY usage_count DESC, g.code
    `, [from, to]);

    // Thống kê theo ngày
    const byDate = await query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as order_count,
        SUM(CASE WHEN ${DT} THEN discount ELSE 0 END) as total_discount,
        SUM(CASE WHEN ${DT} THEN COALESCE(shipping_fee, 0) ELSE 0 END) as total_shipping
      FROM pos_orders
      WHERE DATE(created_at) >= ? AND DATE(created_at) <= ? AND ${sqlKhongThu('pos_orders')}
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `, [from, to]);

    res.json({
      from,
      to,
      summary,
      by_code: byCode,
      by_voucher: byVoucher,
      by_date: byDate
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * DOI-SOAT-1 — màn Đối soát (logic ở utils/doiSoat.js): chạy bất biến sổ sách trên dữ liệu thật, CHỈ ĐỌC.
 * GET  /api/pos/reports/doi-soat?kieu=ngay|tuan|thang&ngay=YYYY-MM-DD   (không có ngày = hôm nay giờ VN)
 * POST /api/pos/reports/doi-soat/ghi   { loai: 'ket' | 'sao_ke', ky, so_tien, de_lai, da_so, ghi_chu } — chỉ THÊM dòng
 */
function loiDoiSoat(res, err) {
  if (err.status) return res.status(err.status).json({ error: err.message, code: err.code });
  console.error('doi-soat error:', err);
  res.status(500).json({ error: 'Không đối soát được — thử lại sau', code: 'DOI_SOAT_LOI' });
}

router.get('/doi-soat', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    // DOISOAT-NHANH B3: khách bỏ đi trước khi có trả lời → lượt dừng ở bước kế tiếp ('close' bắn cả sau khi trả lời xong — lượt đã xong, không sao)
    const bo = new AbortController();
    res.on('close', () => bo.abort());
    res.json(await doiSoat.chayDoiSoat({ kieu: req.query.kieu || 'ngay', ngay: req.query.ngay, tinHieu: bo.signal }));
  } catch (err) {
    loiDoiSoat(res, err);
  }
});

/**
 * LAM-LAI-1 — GET /api/pos/reports/doi-soat/hao-hut?tu=YYYY-MM-DD&den=YYYY-MM-DD (hoặc so_ngay; cùng khoảng ngày với bảng Hao hụt của Kho): khối Hao hụt
 * của Đối soát — làm lại ly (theo lý do, theo người, từng ly), phát sinh khác, đồ đã pha bỏ đi của đơn huỷ, kiểm kê. Chỉ đọc (kho/lamLai.doiSoat).
 */
router.get('/doi-soat/hao-hut', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const k = require('../kho/haoHut').khoangNgay(req.query || {}, getToday());
    if (!k) return res.status(400).json({ error: 'Chọn 7 ngày, 30 ngày hoặc khoảng ngày (từ ≤ đến, tối đa 366 ngày)', code: 'NGAY_SAI' });
    res.json(await require('../kho/lamLai').doiSoat(require('../database'), k));
  } catch (err) {
    loiDoiSoat(res, err);
  }
});

/**
 * NAP-1 — GET /api/pos/reports/so-sach?tu=YYYY-MM-DD&den=YYYY-MM-DD (không có = hôm nay): tiền thật vào quán (trong đó tiền nạp), bán hàng
 * trừ "Thưởng nạp đã dùng" = doanh thu thật, "Quán đang giữ hộ khách" cuối kỳ tách tiền nạp / thưởng nạp. Logic ở utils/doiSoat.js soSach (chỉ đọc).
 */
router.get('/so-sach', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const tu = req.query.tu || getToday();
    res.json(await doiSoat.soSach(tu, req.query.den || tu));
  } catch (err) {
    loiDoiSoat(res, err);
  }
});

router.post('/doi-soat/ghi', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const id = await doiSoat.ghiMoi(req.body, req.user.username);
    res.status(201).json({ success: true, data: { id } });
  } catch (err) {
    loiDoiSoat(res, err);
  }
});

/**
 * DOISOAT-XULY-1 — POST /api/pos/reports/doi-soat/xu-ly { su_kien_id, hanh_dong: 'xu_ly' | 'mo_lai', cach, ghi_chu, pin }: đánh dấu / mở lại một dòng
 * tiền về không tạo được đơn. Quyền Chỉnh số dư + PIN chủ quán (Q1); chỉ ghi nhận (utils/tienVeDaXuLy.js).
 */
router.post('/doi-soat/xu-ly', authenticate, checkPermission('adjust_balance'), async (req, res) => {
  try {
    const kq = await ghiXuLy(req.body, req.user.username);
    if (kq.loi) return res.status(kq.loi[0]).json({ error: kq.loi[2], code: kq.loi[1] });
    res.status(201).json({ success: true, data: { id: kq.id } });
  } catch (err) {
    loiDoiSoat(res, err);
  }
});

module.exports = router;
