/**
 * P26c — tiền khách ĐÃ TRẢ (chủ quán chốt Q2, Q4, H2 = 1B, H4 = 3A — 12.10.2026).
 * MỘT nơi tính cho đền bù (damages.js), huỷ / xoá đơn (orders.js), duyệt hoàn (refunds.js). Mọi hàm đọc qua `tx` của nơi gọi.
 */
const { tienDong } = require('./giaHang');

/**
 * Mỗi dòng của đơn kèm `da_tra`: giá sau flash / hạng × số lượng, chia theo tỉ lệ tiền hàng khách trả (total − phí ship) —
 * nên gồm cả giảm cấp đơn (mã, giảm tay). Làm tròn xuống: tổng các dòng không bao giờ vượt số khách trả.
 * `chanTren` (trần đền — damages.js): đơn có mã giảm 1 MÓN thì không biết món nào được giảm (giảm không ghi xuống dòng) →
 * MỌI dòng "đã trả = giá dòng − toàn bộ giảm của mã" — không bao giờ đền quá (chủ quán chốt Câu hỏi 2, 12.10; làm đúng cần cột
 * giảm theo dòng → P26d). TOPPING-1: ly có topping là MỘT món nhiều dòng → "giá dòng" = ly + topping của nó (trừ giảm MỘT lần, dồn vào dòng ly;
 * dòng topping 0).
 * VOUCHER-2 (Q7, chủ quán 12.11): đơn có cờ `giam_mon_thuong` = 1 (từ VOUCHER-2) — mã / voucher chỉ giảm món thường → dòng gói / thẻ / nạp
 * (product_id < 0) đã trả ĐỦ giá; phần còn lại của số khách trả chia theo tỉ lệ trên món thường. Đơn cũ (cờ 0) giữ y cách chia cũ.
 */
async function tienDaTraTheoDong(tx, order, chanTren = false) {
  const dong = await tx.query(`SELECT ${COT_DONG} FROM pos_order_items WHERE order_id = ? ORDER BY id`, [order.id]);
  const ma = chanTren && order.discount_code
    ? await tx.queryOne('SELECT discount_scope FROM pos_discount_codes WHERE UPPER(code) = UPPER(?)', [order.discount_code]) : null;
  return chiaDaTra(order, dong, ma);
}

// TOPPING-1: id + dong_cha_id gom topping vào ly · CO-LY-1: co_ma để damages.js đền theo (mã, cỡ)
const COT_DONG = 'id, product_id, product_code, co_ma, quantity, unit_price, flash_unit_price, tier_unit_price, gia_ct, dong_cha_id';

/** DOC-BAO-CAO-2: phần THUẦN của tienDaTraTheoDong (luật chia ghi ở trên) — cửa đọc Chi Mai đọc nhiều đơn một lần rồi gọi cùng phép này.
 *  dong = các dòng của đơn (đủ COT_DONG, theo id); ma = mã giảm khi tính trần đền, còn lại null. */
function chiaDaTra(order, dong, ma = null) {
  const gia = dong.map(tienDong);   // SUA-TIEN-1: MỘT hàm tiền dòng (giaHang.js) — cùng số với điểm (diemThat.js)
  const du = dong.map((d) => Number(order.giam_mon_thuong) === 1 && Number(d.product_id) < 0);   // dòng không nhận giảm → đã trả đủ giá
  const tong = gia.reduce((a, b) => a + b, 0);
  const tongDu = gia.reduce((a, b, i) => a + (du[i] ? b : 0), 0);
  // LAM-TRON-1: đơn tròn XUỐNG (lam_tron âm — quán bớt) khách trả ít hơn tổng → trần theo tiền thật; tròn LÊN không phải tiền hàng (đã vào ví / chờ nhận)
  const tra = Math.min(tong, Math.max(0, Number(order.total || 0) - Number(order.shipping_fee || 0) + Math.min(0, Number(order.lam_tron || 0)))) - tongDu;
  if (ma?.discount_scope === 'item') {
    const giam = Number(order.discount || 0) - Number(order.flash_discount || 0) - Number(order.tier_discount || 0) - Number(order.giam_dot || 0)   // GIAM-DOT-1: đợt đã nằm trong giá dòng
      - Number(order.giam_ct || 0);   // CT-1b: tiền chương trình đã nằm trong giá dòng (gia_ct)
    // TOPPING-1 (soát vòng 1): ly có topping là MỘT món nhiều dòng → trừ khoản giảm MỘT lần trên cả nhóm (ly + topping của nó), dồn vào dòng ly;
    // dòng topping 0 (damages.js gộp con vào cha). Đơn không topping: y cách cũ.
    const giaNhom = (d, i) => gia[i] + dong.reduce((s, c, j) => s + (c.dong_cha_id != null && Number(c.dong_cha_id) === Number(d.id) ? gia[j] : 0), 0);
    return dong.map((d, i) => ({ ...d, da_tra: du[i] ? gia[i] : d.dong_cha_id != null ? 0 : Math.max(0, giaNhom(d, i) - giam) }));
  }
  const tongMon = tong - tongDu;
  return dong.map((d, i) => ({ ...d, da_tra: du[i] ? gia[i] : tongMon > 0 ? Math.floor((gia[i] * Math.max(0, tra)) / tongMon) : 0 }));
}

/** LAM-TRON-1: tiền mặt khách thật đã đưa mà còn phải trả lại khi huỷ = cash_amount + lam_tron, trừ phần lẻ đã vào ví / đã nhận qua mã (để nguyên trong
 *  ví — chủ quán X4). Vãng lai −250 → 42.000; chờ nhận (cho / huy) → 43.000; có TK vào ví → 42.750. Đơn cũ (NULL) = cash_amount.
 *  HOAN-TIEN-2: MỘT hàm cho huỷ (orders.js chiaHoan), trần hoàn có duyệt (server/hoan/) và trần soTienHoan — dời từ routes/orders.js về đây. */
function tienMatHoan(order) {
  const lt = Number(order.lam_tron || 0);
  const daVaoVi = lt > 0 && ['vao_vi', 'da_nhan'].includes(order.tien_le_trang_thai);
  // TIEN-THUA-2: tiền trả lại khách để lại ở két — đã vào ví / đã nhận qua mã thì để nguyên trong ví (như phần lẻ, QĐ 16.12); còn chờ / đã đóng → trả lại
  // bằng tiền mặt cùng tiền hàng. Đơn không bấm nút (NULL) = 0 — y cũ.
  const tt = Number(order.tien_thoi || 0);
  const ttVaoVi = ['vao_vi', 'da_nhan'].includes(order.tien_thoi_trang_thai);
  return Number(order.cash_amount || 0) + lt - (daVaoVi ? lt : 0) + (tt > 0 && !ttVaoVi ? tt : 0);
}

/** P26b (Q8): đơn có gói / thẻ hội viên → không hoàn qua yêu cầu (dùng Huỷ đơn). HOAN-TIEN-2: MỘT vị từ cho duyệt hoàn cũ (refunds.js) và hoàn có duyệt
 *  (server/hoan/) — dời từ routes/refunds.js về đây. */
const coGoi = async (tx, orderId) => !!(await tx.queryOne(
  `SELECT 1 FROM pos_customer_packages WHERE order_id = ? UNION ALL SELECT 1 FROM pos_membership_purchases WHERE order_id = ? LIMIT 1`,
  [orderId, orderId]));

/** HOAN-TIEN-2 — Σ khoản hoàn có duyệt (pos_hoan_tien, MỌI cách) của đơn. */
async function hoanNgoaiDaGhi(tx, orderId) {
  return Number((await tx.queryOne('SELECT COALESCE(SUM(so_tien), 0) AS n FROM pos_hoan_tien WHERE order_id = ?', [orderId])).n);
}

/** HOAN-TIEN-2 — phần khách đã trả THẬT (tổng − nợ, tiền mặt theo tienMatHoan) còn lại sau các khoản hoàn có duyệt; null = đơn chưa có khoản nào (đường cũ
 *  y nguyên — K5). MỘT trần cho huỷ / xoá / duyệt hoàn cũ (soTienHoan) và đền bù (damages.js). Chưa trừ phần đã đền. */
async function daTraSauHoan(tx, order) {
  const hoanNgoai = await hoanNgoaiDaGhi(tx, order.id);
  return hoanNgoai > 0
    ? Number(order.total || 0) - Number(order.debt_amount || 0) + tienMatHoan(order) - Number(order.cash_amount || 0) - hoanNgoai : null;
}

/**
 * Khoản hoàn VÍ khi huỷ / xoá / duyệt hoàn → { me, con, coGoi }.
 * - Đơn có gói mua: khách đã trả (total − nợ) − giá trị gói đã dùng (giá đã trả gói × lượt đã lấy ÷ tổng lượt) — Q4, H2.
 *   Đơn khác: `viDaTra` (phần đơn đã trả bằng ví — như trước P26c).
 * - Trừ số đã đền của đơn (báo sự cố "Hoàn tiền"), không dưới 0 — H4.
 * - Ví mẹ nhận trước, tối đa phần mẹ đã trả; phần còn lại vào ví khách của đơn.
 */
async function soTienHoan(tx, order, viDaTra) {
  const goi = await tx.query('SELECT package_id, total_qty, delivered_qty FROM pos_customer_packages WHERE order_id = ?', [order.id]);
  let tong = viDaTra;
  if (goi.length) {
    const dong = await tienDaTraTheoDong(tx, order);
    let daDung = 0;
    for (const g of goi) {
      const d = dong.find((x) => Number(x.product_id) === -Number(g.package_id));
      if (d && Number(g.total_qty) > 0) daDung += (d.da_tra * Number(g.delivered_qty)) / (Number(d.quantity) * Number(g.total_qty));
    }
    tong = Number(order.total || 0) - Number(order.debt_amount || 0) - Math.ceil(daDung);
  }
  // HOAN-TIEN-2: đơn đã có khoản hoàn có duyệt → không trả quá phần còn lại (đã trả THẬT − đã hoàn); đơn không có khoản nào đi y đường cũ (K5)
  const sau = await daTraSauHoan(tx, order);
  if (sau != null) tong = Math.min(tong, sau);
  const den = await tx.queryOne(`SELECT COALESCE(SUM(refund_amount), 0) AS n FROM pos_damage_logs WHERE order_id = ? AND action = 'refund'`,
    [order.id]);
  tong = Math.max(0, tong - Number(den.n));
  const me = order.parent_phone ? Math.min(Number(order.parent_balance_amount || 0), tong) : 0;
  return { me, con: tong - me, coGoi: goi.length > 0 };
}

/**
 * Đơn đã áp mã bị huỷ / xoá / duyệt hoàn → trả một lượt mã (không dưới 0), voucher đổi điểm về `available`; điểm không hoàn
 * (H7 = 4A). Đơn cũ (trước P26c máy chủ lưu mã cả khi không áp) chỉ trả khi loại + trị giá giảm của đơn khớp mã.
 * VOUCHER-2: đơn có thể có NHIỀU voucher (grant `used_order_id` = đơn) và không có mã chung — trả lượt từng mã voucher (trừ mã trùng
 * `discount_code`: đơn cũ dùng quà đổi điểm ở ô mã, đã trả ở câu đầu), rồi mọi grant về `available`.
 */
async function traLuotMa(tx, order) {
  if (order.discount_code_id) {   // MA-GIAM-2: đơn từ HOAN-TIEN-2 lưu id mã đã tiêu → trả ĐÚNG mã đó (kể cả khi mã đã đổi chữ / loại / trị giá)
    await tx.run('UPDATE pos_discount_codes SET used_count = MAX(0, used_count - 1) WHERE id = ?', [order.discount_code_id]);
  } else if (order.discount_code) {
    await tx.run(`UPDATE pos_discount_codes SET used_count = MAX(0, used_count - 1)
      WHERE UPPER(code) = UPPER(?) AND discount_type = ? AND discount_value = ?`, [order.discount_code, order.discount_type, order.discount_value]);
  }
  await tx.run(`UPDATE pos_discount_codes SET used_count = MAX(0, used_count - 1)
    WHERE UPPER(code) IN (SELECT UPPER(code) FROM pos_voucher_grants WHERE used_order_id = ?) AND UPPER(code) <> UPPER(?)`, [order.id, order.discount_code || '']);
  await tx.run(`UPDATE pos_voucher_grants SET status = 'available', used_order_id = NULL, used_at = NULL, so_tien_giam = NULL WHERE used_order_id = ?`, [order.id]);
}

/**
 * GOI-2 (Q4a; chủ quán chốt Q-A, Q-B 14.10.2026) — hoàn phần còn lại của MỘT gói khách khi kết thúc gói →
 * { tong, me, vi, tien_mat, don } hoặc { loi, error }.
 * - gốc = giá khách ĐÃ TRẢ cho gói (da_tra của dòng gói ÷ số gói trên dòng — một dòng mua nhiều gói chia đều) × túi còn ÷ tổng túi,
 *   làm tròn xuống (không bao giờ hoàn quá; cùng chiều soTienHoan làm tròn LÊN phần đã dùng);
 * - trần cộng dồn theo đơn mua: ≤ (total − nợ) − đã hoàn − đã đền của đơn (I19); đơn còn nợ → không hoàn (Q-B);
 * - ví mẹ TRƯỚC, tối đa phần mẹ đã trả chưa hoàn (1B); phần khách trả bằng ví tối đa `balance_amount` chưa hoàn (dòng 'cash', giảm
 *   total_spent — I11); còn lại là tiền mặt / CK → dòng 'hoan_goi'. Huỷ / xoá / duyệt hoàn đều bị chặn khi đơn có gói đã kết thúc
 *   (orders.js A4, refunds.js DON_CO_GOI) nên mọi dòng hoàn của đơn này đều do kết thúc gói → cộng dồn đúng.
 */
async function soTienHoanGoi(tx, cp) {
  const don = await tx.queryOne('SELECT * FROM pos_orders WHERE id = ?', [cp.order_id]);
  const dong = don && don.status === 'completed' ? (await tienDaTraTheoDong(tx, don)).find((d) => Number(d.product_id) === -Number(cp.package_id)) : null;
  if (!dong || !(Number(cp.total_qty) > 0)) return { loi: 'GOI_KHONG_CO_DON_MUA', error: 'Không tìm thấy đơn mua gói còn hiệu lực — chỉ kết thúc KHÔNG hoàn được' };
  if (Number(don.debt_amount || 0) > 0) return { loi: 'DON_CON_NO', error: 'Đơn mua gói còn nợ — thu nợ trước, hoặc chọn Không hoàn' };
  const con = Math.max(0, Number(cp.total_qty) - Number(cp.delivered_qty));
  const goc = Math.floor(((dong.da_tra / Number(dong.quantity)) * con) / Number(cp.total_qty));
  const so = await tx.queryOne(`SELECT
      COALESCE(SUM(CASE WHEN type IN ('refund', 'compensation') THEN amount END), 0) AS nhan,
      COALESCE(SUM(CASE WHEN type = 'refund' AND customer_phone = ? THEN amount END), 0) AS me,
      COALESCE(SUM(CASE WHEN type = 'refund' AND customer_phone = ? AND COALESCE(payment_method, '') <> 'hoan_goi' THEN amount END), 0) AS vi
    FROM pos_balance_transactions WHERE order_id = ?`, [don.parent_phone || '', don.customer_phone, don.id]);
  const tong = Math.max(0, Math.min(goc, Number(don.total || 0) - Number(so.nhan)));
  const me = don.parent_phone ? Math.max(0, Math.min(Number(don.parent_balance_amount || 0) - Number(so.me), tong)) : 0;
  const vi = Math.max(0, Math.min(Number(don.balance_amount || 0) - Number(so.vi), tong - me));
  return { tong, me, vi, tien_mat: tong - me - vi, don };
}

module.exports = { tienDaTraTheoDong, chiaDaTra, COT_DONG, tienMatHoan, coGoi, hoanNgoaiDaGhi, daTraSauHoan, soTienHoan, soTienHoanGoi, traLuotMa };
