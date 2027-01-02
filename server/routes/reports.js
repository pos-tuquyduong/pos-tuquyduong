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
const csdl = require('../database');
const { query, queryOne } = csdl;
const { authenticate, checkPermission } = require('../middleware/auth');
const { getToday, getNow, addDaysToDateString } = require('../utils/helpers');
const { loiGhi } = require('./wallets');
const doiSoat = require('../utils/doiSoat');
const { ghiXuLy } = require('../utils/tienVeDaXuLy');   // DOISOAT-XULY-1
const { sqlKhongThu } = require('../utils/danhDauThu');   // DON-THU-2: đơn thử không tính vào báo cáo (số đơn, đơn huỷ)
const { sqlTinhDoanhThu, SQL_HOAN_TRA } = require('../hoan/tinh');   // HOAN-TIEN-2 Q13 cách B: đơn hoàn tiền vẫn ở ngày bán, phần hoàn trừ ở NGÀY HOÀN
const DT = sqlTinhDoanhThu('pos_orders');
const DT_O = sqlTinhDoanhThu('o');   // cùng vị từ, bảng đơn đặt tên o (top món, sản phẩm, voucher)

// SUA-TIEN-1 P2 · DOC-BAO-CAO-1 Q7: cột cách trả, tổng đơn ngày, dòng món — MỘT chỗ (utils/doanhThuNgay.js), cửa đọc Chi Mai dùng chung.
const { COT_TONG_DON, DK_TONG_DON, DK_DONG_BAN, doanhThuKy, doanhThuNguoi } = require('../utils/doanhThuNgay');
// DONVI-1c: mọi cửa báo cáo đọc qua `doc` của xemTheoHo — hai hộ thì chỉ thấy hộ đang bán, quán một hộ thì đúng hàm `query` cũ. /balance, hao hụt: số cả quán.
const { xemTheoHo, hoDangXem } = require('../ho/loc');
const { monNguoi } = require('../bao_cao/duLieu');   // BAOCAO-MON-1
const khungGio = require('../bao_cao/khungGio');   // BAOCAO-KM-1
const { manKhuyenMai } = require('../bao_cao/khuyenMai');
const nk = require('../utils/nhatKyCaiDat');

const router = express.Router();
const BAO_CAO_TOI_DA_NGAY = 366;   // khoảng dài nhất một lần xem (ngày) — chặn một yêu cầu đọc cả sổ (như báo cáo kênh)

/**
 * GET /api/pos/reports/daily?date=… (một ngày, như trước) | ?tu=…&den=… (BAOCAO-KHOANG-1: cả khoảng, cộng mọi ngày)
 * Báo cáo ngày
 */
router.get('/daily', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const { date = getToday(), tu = date, den = tu } = req.query;
    const { ho, doc, kem } = await xemTheoHo(csdl);
    // GIAO-3 G1: "Thực thu" = tiền thật quán nhận trong khoảng xem — ĐÚNG hàm soSach của Đối soát (tiền mặt ròng + chuyển khoản ròng); màn chỉ hiện.
    // Gọi TRƯỚC: soSach kiểm ngày (sai dạng / từ quá đến → 400 DOI_SOAT_KY_SAI) — một chỗ kiểm.
    const { tien_vao: vao } = await doiSoat.soSach(tu, den, ho && ho.id);
    if (den > addDaysToDateString(tu, BAO_CAO_TOI_DA_NGAY - 1)) return res.status(400).json({ error: `Báo cáo xem tối đa ${BAO_CAO_TOI_DA_NGAY} ngày một lần`, code: 'BAO_CAO_SAI' });
    const khoang = [tu, den], motNgay = tu === den;

    // Tổng quan đơn hàng - Không đếm đơn giao từ gói 0đ (nhưng tính đơn mua gói có doanh thu)
    const [orderStats] = await doc(`SELECT ${COT_TONG_DON} FROM pos_orders WHERE DATE(created_at) BETWEEN ? AND ? AND ${DK_TONG_DON}`, khoang);

    // Thống kê gói SP hôm nay
    const [packageStats] = await doc(`
      SELECT 
        (SELECT COUNT(*) FROM pos_orders WHERE DATE(created_at) BETWEEN ? AND ? AND status = 'completed' AND customer_package_id IS NOT NULL) as pkg_deliveries,
        (SELECT COUNT(*) FROM pos_customer_packages WHERE DATE(created_at) BETWEEN ? AND ?) as pkg_sold
    `, [...khoang, ...khoang]);

    // Tổng quan số dư
    const [balanceStats] = await doc(`
      SELECT 
        SUM(CASE WHEN type = 'topup' THEN amount ELSE 0 END) as total_topup,
        SUM(CASE WHEN type = 'refund' THEN amount ELSE 0 END) as total_refund,
        COUNT(CASE WHEN type = 'topup' THEN 1 END) as topup_count
      FROM pos_balance_transactions
      WHERE DATE(created_at) BETWEEN ? AND ?
    `, khoang);

    // Sản phẩm bán chạy (không tính đơn giao từ gói 0đ)
    const topProducts = await doc(`
      SELECT 
        oi.product_code,
        oi.co_ma,
        MIN(oi.product_name) as product_name,
        MIN(oi.unit) as unit,   -- LOI-NHO-1 D: đơn vị lưu ở dòng bán (pos_order_items.unit) — màn Báo cáo không viết cứng "túi"
        SUM(oi.quantity) as total_quantity,
        SUM(CASE WHEN oi.combo_so IS NOT NULL AND oi.dong_cha_id IS NULL THEN oi.quantity ELSE 0 END) as so_ly_combo,   -- COMBO-1b: bán trong combo (doanh thu dòng = phần chia của giá combo); topping giá thường nên không tính
        SUM(oi.total_price) as total_revenue
      FROM pos_order_items oi
      JOIN pos_orders o ON oi.order_id = o.id
      WHERE DATE(o.created_at) BETWEEN ? AND ? AND ${DT_O} AND (o.customer_package_id IS NULL OR o.total > 0) AND oi.product_id > 0
      GROUP BY oi.product_id, COALESCE(oi.co_ma, '')
      ORDER BY total_quantity DESC
      LIMIT 10
    `, khoang);

    // Danh sách đơn hàng — chỉ khi xem MỘT ngày (cả khoảng thì xem ở màn Đơn; màn Báo cáo không vẽ danh sách này)
    const orders = !motNgay ? undefined : await doc(`
      SELECT o.*, 
        (SELECT COUNT(*) FROM pos_order_items WHERE order_id = o.id) as item_count
      FROM pos_orders o
      WHERE DATE(o.created_at) BETWEEN ? AND ?
      ORDER BY o.created_at DESC
    `, khoang);

    // HOAN-TIEN-2 Q13 cách B: "Hoàn trả" theo NGÀY HOÀN (đơn #, ngày bán) → "Doanh thu thuần" = tiền bán − hoàn trả
    const hoanTra = await doc(`SELECT h.ma_don, h.ngay_ban, h.so_tien, h.cach, h.nguoi, h.luc, h.nguoi_ban FROM ${SQL_HOAN_TRA} AND DATE(h.luc) BETWEEN ? AND ? ORDER BY h.id`, khoang);
    const tongHoan = hoanTra.reduce((t, h) => t + Number(h.so_tien), 0);

    res.json({
      date: tu,
      ...(req.query.tu !== undefined ? { tu, den } : {}),   // gọi kiểu cũ (?date=) → câu trả lời y như trước, không thêm trường
      thuc_thu: vao.tien_mat + vao.chuyen_khoan,
      order_stats: orderStats,
      hoan_tra: { tong: tongHoan, dong: hoanTra.map((h) => ({ ...h, so_tien: Number(h.so_tien) })) },
      doanh_thu_thuan: Number(orderStats?.total_revenue || 0) - tongHoan,
      package_stats: packageStats,
      balance_stats: balanceStats,
      top_products: topProducts,
      orders,
      ...kem
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message, code: err.code });   // soSach: ngày sai dạng → 400 DOI_SOAT_KY_SAI
    res.status(500).json({ error: err.message });
  }
});

/** GET /api/pos/reports/mon?tu=…&den=… — BAOCAO-MON-1: tab "Món & người bán" (server/bao_cao/). Người bán chỉ gửi cho chủ quán. */
router.get('/mon', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const { tu = getToday(), den = tu } = req.query;
    if (!doiSoat.ngayHopLe(tu) || !doiSoat.ngayHopLe(den) || tu > den) return res.status(400).json({ error: 'Ngày không đúng dạng YYYY-MM-DD (từ ≤ đến)', code: 'DOI_SOAT_KY_SAI' });
    if (den > addDaysToDateString(tu, BAO_CAO_TOI_DA_NGAY - 1)) return res.status(400).json({ error: `Báo cáo xem tối đa ${BAO_CAO_TOI_DA_NGAY} ngày một lần`, code: 'BAO_CAO_SAI' });
    const { doc, kem } = await xemTheoHo(csdl);
    res.json({ ...(await monNguoi(doc, csdl, { tu, den, chuQuan: req.user.role === 'owner' })), ...kem });
  } catch (err) {
    console.error('reports/mon:', err.message);
    res.status(500).json({ error: 'Chưa đọc được báo cáo món', code: 'BAO_CAO_LOI' });
  }
});

/** GET /api/pos/reports/khuyen-mai?ma=… — BAOCAO-KM-1: danh sách khuyến mãi + kết quả của một cái (bỏ trống → cái mới nhất). */
router.get('/khuyen-mai', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const { ho, doc, kem } = await xemTheoHo(csdl);
    res.json({ ...(await manKhuyenMai(doc, csdl, ho && ho.id, String(req.query.ma || ''))), ...kem });
  } catch (err) {
    console.error('reports/khuyen-mai:', err.message);
    res.status(500).json({ error: 'Chưa đọc được hiệu quả khuyến mãi', code: 'BAO_CAO_LOI' });
  }
});

/** PUT /api/pos/reports/khung-gio { khung: [{ ten, tu, den }] | null } — BAOCAO-KM-1: chủ quán sửa khung giờ của báo cáo; null = về ban đầu. */
router.put('/khung-gio', authenticate, async (req, res) => {
  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán sửa khung giờ', code: 'CHI_CHU_QUAN' });
  const gui = req.body?.khung, kq = gui === null ? { khung: null } : khungGio.kiemKhung(gui);
  if (kq.loi) return res.status(400).json({ error: kq.loi, code: 'KHUNG_GIO_SAI' });
  try {
    await nk.ghi(req, { cua: 'khung_gio_bao_cao', man: 'Báo cáo', chup: (tx) => nk.chupKhoa(tx, [khungGio.KHOA]) }, (tx) => (kq.khung === null
      ? tx.run('DELETE FROM pos_settings WHERE key = ?', [khungGio.KHOA])
      : tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at', [khungGio.KHOA, JSON.stringify(kq.khung), getNow()])));
    return res.json({ khung_gio: await khungGio.docKhung(csdl) });
  } catch (err) { return loiGhi(res, err); }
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

    const { doc, kem } = await xemTheoHo(csdl);
    const { sales, totals } = await doanhThuKy(doc, { tu: from, den: to, dang: dateFormat });

    res.json({
      from,
      to,
      group_by,
      sales,
      totals,
      ...kem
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

    const { doc } = await xemTheoHo(csdl);
    let sql = `
      SELECT 
        oi.product_id,
        oi.product_code,
        oi.co_ma,
        MIN(oi.product_name) as product_name,
        SUM(oi.quantity) as total_quantity,
        SUM(CASE WHEN oi.combo_so IS NOT NULL AND oi.dong_cha_id IS NULL THEN oi.quantity ELSE 0 END) as so_ly_combo,   -- COMBO-1b: bán trong combo (doanh thu dòng = phần chia của giá combo); topping giá thường nên không tính
        SUM(oi.total_price) as total_revenue,
        COUNT(DISTINCT oi.order_id) as order_count
      FROM pos_order_items oi
      JOIN pos_orders o ON oi.order_id = o.id
      WHERE ${DK_DONG_BAN}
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

    const products = await doc(sql, params);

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
 * Báo cáo theo nhân viên — BAOCAO-MON-1 (chủ quán D2 A, 29.12): chỉ chủ quán xem ai bán bao nhiêu
 */
router.get('/staff', authenticate, checkPermission('view_reports'), async (req, res) => {
  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán xem số theo người bán', code: 'CHI_CHU_QUAN' });
  try {
    const { from, to } = req.query;
    const { doc } = await xemTheoHo(csdl);
    res.json(await doanhThuNguoi(doc, { tu: from, den: to }));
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

    const { doc, kem } = await xemTheoHo(csdl);
    // Tổng quan
    const [summary] = await doc(`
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
    const byCode = await doc(`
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
    const byVoucher = await doc(`
      SELECT g.code, g.nguon, COUNT(*) as usage_count, SUM(COALESCE(g.so_tien_giam, 0)) as total_discount
      FROM pos_voucher_grants g JOIN pos_orders o ON o.id = g.used_order_id
      WHERE DATE(o.created_at) >= ? AND DATE(o.created_at) <= ? AND ${DT_O}
        AND UPPER(g.code) <> UPPER(COALESCE(o.discount_code, ''))   -- voucher ở ô mã đã nằm trong by_code
      GROUP BY g.code, g.nguon
      ORDER BY usage_count DESC, g.code
    `, [from, to]);

    // Thống kê theo ngày
    const byDate = await doc(`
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
      by_date: byDate,
      ...kem
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * DOI-SOAT-1 — màn Đối soát (logic ở utils/doiSoat.js): chạy bất biến sổ sách trên dữ liệu thật, CHỈ ĐỌC.
 * GET  /api/pos/reports/doi-soat?kieu=ngay|tuan|thang&ngay=YYYY-MM-DD   (không có ngày = hôm nay giờ VN)
 * POST /api/pos/reports/doi-soat/ghi   { loai: 'ket' | 'sao_ke', ky, so_tien, de_lai, da_so, ghi_chu, khay (hai khay — DONVI-1b),
 *      lan_dem: 'sua' (kèm sua_lan = id lần đang sửa) | 'moi' (DONVI-1c) } — chỉ THÊM dòng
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
    res.json(await doiSoat.chayDoiSoat({ kieu: req.query.kieu || 'ngay', ngay: req.query.ngay, tinHieu: bo.signal, theoHo: true }));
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
    const ho = await hoDangXem(csdl);
    res.json({ ...await doiSoat.soSach(tu, req.query.den || tu, ho && ho.id), ...(ho ? { ho } : {}) });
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
