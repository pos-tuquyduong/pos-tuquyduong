/**
 * GIẢ LẬP QUẦY (TU-CHAY-4) — dữ liệu mẫu cố định + kịch bản quầy.
 *
 * Mỗi kịch bản gọi API ĐÚNG như nhân viên bấm (không chép logic máy chủ), ghi
 * mong đợi HTTP bằng status + `code` (không dò chữ — E12), và ghi SỔ PHÍA QUẦY
 * (lệnh thu / đổi cách trả trả 200) để bat_bien.js I9 đối chiếu nhật ký đơn.
 *
 * LUẬT: việc sau THÊM kịch bản mới vào cuối, KHÔNG xoá kịch bản cũ — chúng là
 * lưới chống lỗi quay lại. Bộ kiểm có bánh cóc số kịch bản (chỉ được tăng).
 * Kịch bản mới phải vào đúng MỘT lượt trong LUOT (cuối file — TACH-GL).
 */
const fs = require('fs');
const path = require('path');
const { donCu, laDonCu } = require('./donCu');
const KH = { quen: '0900000001', no: '0900000002', moi: '0900000003' };
// BO-MAN-CU-1: thân taoDonGoc (đơn cũ) phải là ĐÚNG module máy chủ giả lập đang chạy — cùng biểu thức đường dẫn với chay.js.
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = fs.realpathSync(path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(__dirname, '..', '..', 'server')));
const PIN = '1357';
const TRUONG_DON = ['customer_phone', 'customer_name', 'items', 'discount_code', 'vouchers', 'notes', 'shipping_fee', 'membership_buy', 'giao', 'goi_nap_id'];
const GIA = [25000, 20000, 30000, 15000, 35000];
let soSdt = 0;
const sdtMoi = () => '09' + String(20000000 + (++soSdt));

/** Gắn công cụ quầy vào ctx rồi dựng dữ liệu mẫu B4. Sai bất kỳ khẳng định nào → ném lỗi (giả lập sập). */
async function dungDuLieu(c) {
  const { db, goi } = c;
  // E4 (P26b): đẩy id mỗi bảng đi một mốc khác — id máy chủ trả mà trùng nhầm id bảng khác thì kịch bản vẫn xanh (bài học P26a).
  for (const [i, bang] of ['pos_orders', 'pos_refund_requests', 'pos_balance_transactions', 'pos_damage_logs'].entries()) {
    if (!(await db.run('UPDATE sqlite_sequence SET seq = ? WHERE name = ?', [1000 * (i + 1), bang])).changes) {
      await db.run('INSERT INTO sqlite_sequence (name, seq) VALUES (?, ?)', [bang, 1000 * (i + 1)]);
    }
  }
  // BO-MAN-CU-1 (chủ quán 11.11 + 17.11): đường thẳng POST /orders chỉ nhận tiền mặt. Quầy hôm nay:
  //  - trả đủ bằng tài khoản của chính khách → phiên `tai_khoan` + PIN; chỉ chuyển khoản → phiên `ck_tay` + xác nhận tay;
  //  - đơn gói, ví một phần, ví mẹ, nợ / chờ thu = ĐƠN CŨ (dữ liệu có sẵn trên quầy) → dựng bằng thân taoDonGoc (donCu.js).
  // c.goi chặn POST /orders thân kiểu cũ → donCu (giữ nguyên các cảnh đua của KB17); c.goiThang = đường HTTP thật (cảnh "quầy bấm bán gói").
  c.goiThang = goi;
  c.goi = async (ai, method, url, body) => (method === 'POST' && url === '/orders' && laDonCu(body)
    ? donCu(MAY_CHU, body, { username: ai === 'nv' ? 'nv_gia_lap' : 'chu' }).then((x) => ({ ...x.body, status: x.status }))
    : goi(ai, method, url, body));
  const donQuay = async (ai, b) => {
    const coGoi = !!(b.package_buy || b.customer_package_id || (b.items || []).some((i) => i && i.from_package));
    const so = (x) => Number(x) || 0;
    const viDu = !coGoi && !!b.customer_phone && (so(b.balance_amount) > 0 || b.payment_method === 'balance') && !b.parent_phone
      && !so(b.parent_balance_amount) && !so(b.debt_amount) && !so(b.cash_amount) && !so(b.transfer_amount);
    const chiCK = !coGoi && so(b.transfer_amount) > 0 && !so(b.balance_amount) && b.payment_method !== 'balance' && !so(b.parent_balance_amount)
      && !so(b.debt_amount) && !so(b.cash_amount);
    if (!viDu && !chiCK) return c.goi(ai, 'POST', '/orders', b);
    const don = Object.fromEntries(TRUONG_DON.filter((x) => b[x] !== undefined).map((x) => [x, b[x]]));
    if (viDu) {   // khách trả bằng tài khoản ở quầy có hồ sơ + PIN (khách chỉ có ví từ lần nạp thì thêm hồ sơ); đã có PIN → lỗi, bỏ qua
      await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?) ON CONFLICT(phone) DO NOTHING', [b.customer_phone, b.customer_name || 'Khách']);
      await goi('chu', 'POST', '/thanh-toan/pin', { phone: b.customer_phone, pin: PIN, pin_lai: PIN });
    }
    const p = await goi(ai, 'POST', '/thanh-toan/phien', { cach: viDu ? 'tai_khoan' : 'ck_tay', don, ...(viDu ? { tru_tai_khoan: true, pin: PIN } : {}) });
    if (p.status !== 200) return p;
    return viDu ? goi(ai, 'POST', `/thanh-toan/phien/${p.phien.id}/chot`, {})
      : goi('chu', 'POST', `/thanh-toan/phien/${p.phien.id}/xac-nhan-tay`, { ly_do: 'Giả lập: khách chuyển khoản' });
  };
  // DOI-DIEM-1 (Q2, chủ quán duyệt 03.12): nhân viên đổi quà ở quầy phải có PIN khách — khách có hồ sơ + PIN (đã có PIN → lỗi, bỏ qua).
  c.doiQuaQuay = async (phone, rewardId) => {
    await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?) ON CONFLICT(phone) DO NOTHING', [phone, 'Khách']);
    await goi('chu', 'POST', '/thanh-toan/pin', { phone, pin: PIN, pin_lai: PIN });
    return c.goi('nv', 'POST', '/loyalty/redeem', { phone, reward_id: rewardId, pin: PIN });
  };
  c.taoDon = async (ten, body, ai = 'chu') => {
    const r = await donQuay(ai, body);
    if (!r.success) throw new Error(`không tạo được đơn "${ten}": HTTP ${r.status} ${r.error || ''}`);
    // LAM-TRON-1b (S7, chủ quán duyệt): đơn có SĐT — POST /orders KHÔNG trả signup_code (tờ dự phòng không in ô mã); mã vẫn ghi trong kho → đọc từ kho
    const ma = (await db.queryOne('SELECT code FROM pos_signup_codes WHERE order_id = ? ORDER BY id LIMIT 1', [r.order.id]))?.code ?? null;
    return { ...(await db.queryOne('SELECT * FROM pos_orders WHERE id = ?', [r.order.id])), ma };
  };
  c.thu = async (ai, id, cach, soTien) => {
    const r = await goi(ai, 'POST', `/orders/${id}/pay-debt`, { payment_method: cach, amount: soTien });
    if (r.status === 200) c.soQuay.thu.set(id, [...(c.soQuay.thu.get(id) || []), r.data.paid_amount]);
    return r;
  };
  c.doi = async (id, sang, lyDo) => {
    const r = await goi('chu', 'POST', `/orders/${id}/doi-cach-tra`, { sang, ly_do: lyDo });
    if (r.status === 200) c.soQuay.doi.set(id, (c.soQuay.doi.get(id) || 0) + 1);
    return r;
  };
  // VOUCHER-2 Q11(a) (chủ quán Q2 11.11 + Q9 12.11): chỉ tài khoản tạo SAU lúc in bill mới nhận được mã — SĐT chưa là khách thì tạo hồ sơ ĐÚNG
  // giây in bill (tất định; ≥ được nhận). SĐT đã là khách từ trước (Khách quen) giữ nguyên → KHACH_DA_CO_TAI_KHOAN (KB13).
  c.claim = async (ma, phone = sdtMoi()) => {
    await db.run(`INSERT INTO pos_customers (phone, name, created_at) SELECT ?, ?, issued_at FROM pos_signup_codes WHERE code = ?
      ON CONFLICT(phone) DO NOTHING`, [phone, 'Khách ' + phone, ma]);
    return goi('dv', 'POST', '/signup-codes/claim', { code: ma, phone });
  };
  c.nhanDiem = (ma, phone = sdtMoi()) => goi('dv', 'POST', '/signup-codes/nhan-diem', { code: ma, phone });
  c.vi = async (sdt) => Number((await db.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]))?.balance ?? NaN);
  c.so = async (sql, a = []) => Number(Object.values((await db.queryOne(sql, a)) || { x: NaN })[0]);
  c.dongHoan = (id) => c.so("SELECT COUNT(*) FROM pos_balance_transactions WHERE order_id = ? AND type = 'refund'", [id]);
  c.nap = (sdt, tien) => goi('chu', 'POST', '/wallets/topup', { phone: sdt, amount: tien, customer_name: 'Khách', payment_method: 'cash' });
  c.huy = (id) => goi('chu', 'PUT', `/orders/${id}/cancel`, { reason: 'giả lập' });
  c.yeuCau = (id) => goi('nv', 'POST', '/refunds', { order_id: id, reason: 'giả lập' });
  c.duyet = (id) => goi('chu', 'POST', `/refunds/${id}/approve`, {});
  c.baoHong = (id, body) => goi('chu', 'POST', '/damages', { order_id: id, reason: 'damaged', reason_note: 'giả lập', ...body });
  // Chồng nhau TẤT ĐỊNH (như KB11): `chen` chạy NGUYÊN một lệnh khác ngay trước khi lệnh `lam` mở giao dịch.
  // Lệnh không mở giao dịch nào thì móc không chạy → trả null (kịch bản phải coi là lệch).
  c.chong = async (chen, lam) => {
    let r1 = null;
    c.moc.truocTx = async () => { r1 = await chen(); };
    try { const r2 = await lam(); return [r1, r2]; } finally { c.moc.truocTx = null; }
  };
  c.ma = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;

  const dat = (k, v) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [k, v]);
  for (const [k, v] of [['signup_enabled', '1'], ['signup_discount_type', 'percent'], ['signup_discount_value', '10'],
    ['nhandiem_enabled', '1'], ['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', '10000'], ['flash_enabled', 'false']]) await dat(k, v);
  // VOUCHER-2 Q11(a): nhận mã bill phát voucher theo MẪU (Cài đặt → Voucher) — mẫu y cấu hình trên (10 % cả đơn, hạn 30 ngày, chia sẻ được).
  await dat('signup_mau_voucher_id', String(Number((await db.run(`INSERT INTO pos_mau_voucher (ten, kieu, gia_tri, tran, don_toi_thieu, ap_dung,
    han_ngay, chinh_chu, bat, tao_luc) VALUES ('Khách mới giả lập', 'phan_tram', 10, 0, 0, 'tat_ca', 30, 0, 1, '2026-01-01T00:00:00')`)).lastInsertRowid)));
  const sp = await db.query("SELECT * FROM pos_products WHERE is_active = 1 AND COALESCE(sx_product_type, '') <> '' ORDER BY id LIMIT 5");
  if (sp.length !== 5) throw new Error(`dữ liệu mẫu: cần 5 món có mã SX, có ${sp.length}`);
  for (const [i, p] of sp.entries()) await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [GIA[i], p.id]);
  c.sp = sp;
  // P26b (KB14): món KHÔNG mã SX — xoá đơn có món SX làm I7 lệch vì vân tay kho (lỗi có sẵn, ke_hoach Phát hiện 4).
  const mk = await db.run(`INSERT INTO pos_products (code, name, category, price, unit, is_active)
    VALUES ('MON_KHONG_SX', 'Món không mã SX', 'khac', 10000, 'ly', 1)`);
  c.monKhongSx = { product_id: Number(mk.lastInsertRowid), quantity: 1 };
  c.mon = (i, sl = 1, tuGoi = false) => ({ product_id: sp[i].id, sx_product_type: sp[i].sx_product_type,
    sx_product_id: sp[i].sx_product_id, quantity: sl, from_package: tuGoi });
  c.goiId = Number((await db.run(`INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active)
    VALUES ('GOI_GL', 'Gói giả lập', 300000, 'ly', 10, 1)`)).lastInsertRowid);
  for (const [sdt, ten] of [[KH.quen, 'Khách quen'], [KH.no, 'Khách nợ']]) await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?)', [sdt, ten]);
  c.goiCoSan = Number((await db.run(`INSERT INTO pos_customer_packages (customer_phone, package_id, status, total_qty, delivered_qty, created_at)
    VALUES (?, ?, 'active', 10, 0, datetime('now'))`, [KH.quen, c.goiId])).lastInsertRowid);
  const nap = await goi('chu', 'POST', '/wallets/topup', { phone: KH.quen, amount: 200000, customer_name: 'Khách quen', payment_method: 'cash' });
  c.donNo = await c.taoDon('nợ mẫu', { customer_phone: KH.no, customer_name: 'Khách nợ', items: [c.mon(0, 2)],
    payment_method: 'debt', debt_amount: 50000 });
  const sai = [];
  if (nap.status !== 200 || await c.vi(KH.quen) !== 200000) sai.push(`ví khách quen ≠ 200.000 (${c.ma(nap)})`);
  if (c.donNo.payment_status !== 'pending' || Number(c.donNo.debt_amount) !== 50000) sai.push(`nợ mẫu ≠ 50.000 pending`);
  const gia = (await db.query(`SELECT price FROM pos_products WHERE id IN (${sp.map((p) => p.id).join(',')}) ORDER BY id`)).map((r) => Number(r.price));
  if (gia.join() !== GIA.join()) sai.push('giá 5 món: ' + gia.join());
  if (sai.length) throw new Error('dữ liệu mẫu sai: ' + sai.join(' · '));
}

const KICH_BAN = [
  { ten: 'tiền mặt 45.000đ', chay: async (c) => {
    const d = await c.taoDon('KB1', { items: [c.mon(0), c.mon(1)], payment_method: 'cash', cash_amount: 45000, cash_received: 50000, change_amount: 5000 });
    c.mong('đơn tiền mặt 45.000 paid', d.payment_status === 'paid' && Number(d.total) === 45000, `${d.payment_status} · ${d.total}`);
    c.billDaThu = d;
  } },
  { ten: 'chuyển khoản rồi đổi sang tiền mặt', chay: async (c) => {
    const d = await c.taoDon('KB2', { items: [c.mon(2)], payment_method: 'transfer', transfer_amount: 30000 });
    const r = await c.doi(d.id, 'cash', 'khách trả lại bằng tiền mặt');
    c.mong('đổi cách trả → 200', r.status === 200, c.ma(r));
  } },
  { ten: 'chưa thu rồi thu', chay: async (c) => {
    const d = await c.taoDon('KB3', { items: [c.mon(0)], payment_method: 'cho_thu', debt_amount: 25000 });
    c.mong('bill chưa thu → pending', d.payment_status === 'pending', d.payment_status);
    const r = await c.thu('nv', d.id, 'cash');
    c.mong('thu bill chưa thu → 200 paid', r.status === 200 && r.data?.payment_status === 'paid', c.ma(r));
  } },
  { ten: 'ghi nợ rồi trả nợ', chay: async (c) => {
    const a = await c.thu('chu', c.donNo.id, 'cash', 20000);
    c.mong('khách nợ trả 20.000 → partial', a.status === 200 && a.data?.payment_status === 'partial', c.ma(a));
    const b = await c.thu('chu', c.donNo.id, 'cash', 30000);   // TIEN-KHOA-2: thu nợ chỉ tiền mặt
    c.mong('khách nợ trả nốt 30.000 → paid', b.status === 200 && b.data?.payment_status === 'paid', c.ma(b));
    const d = await c.taoDon('KB4', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(0), c.mon(3)],
      payment_method: 'debt', balance_amount: 10000, debt_amount: 30000 });
    c.mong('ví 10.000 + nợ 30.000 → partial', d.payment_status === 'partial', d.payment_status);
    const t = await c.thu('chu', d.id, 'cash');
    c.mong('trả đủ nợ → 200 paid', t.status === 200 && t.data?.payment_status === 'paid', c.ma(t));
  } },
  { ten: 'huỷ đơn', chay: async (c) => {
    // DIEM-THAT-1: ví 10.000 + tiền mặt 15.000 — phần ví không sinh điểm, phần tiền mặt có điểm để huỷ có cái trừ.
    const d = await c.taoDon('KB5a', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(0)], payment_method: 'cash',
      balance_amount: 10000, cash_amount: 15000 });
    const truoc = await c.vi(KH.quen);
    const h = await c.goi('chu', 'PUT', `/orders/${d.id}/cancel`, { reason: 'giả lập huỷ' });
    // HUY-1 (chủ quán 05.11): huỷ hoàn TOÀN BỘ đã trả (ví + tiền mặt) vào ví khách
    c.mong('huỷ đơn trả ví 10.000 + tiền mặt 15.000 → 200, ví +25.000', h.status === 200 && await c.vi(KH.quen) === truoc + 25000, c.ma(h));
    // P24: đơn đã thu đủ có SĐT có điểm → huỷ ghi đúng MỘT dòng trừ, điểm của đơn về 0 (I8 canh mọi đơn huỷ của giả lập).
    const diemDon = (id) => c.so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [id]);
    const tru = (id) => c.so("SELECT COUNT(*) FROM pos_point_transactions WHERE order_id = ? AND type = 'adjust'", [id]);
    c.mong('huỷ đơn có điểm → điểm đơn 0, đúng 1 dòng trừ', await diemDon(d.id) === 0 && await tru(d.id) === 1, `${await diemDon(d.id)} · ${await tru(d.id)}`);
    const d2 = await c.taoDon('KB5b', { items: [c.mon(3)], payment_method: 'cash', cash_amount: 15000 });
    const m = await c.claim(d2.ma);
    const n = await c.nhanDiem(d2.ma);
    const h2 = await c.goi('chu', 'PUT', `/orders/${d2.id}/cancel`, { reason: 'huỷ sau khi khách đã dùng mã' });
    c.mong('dùng mã + nhận điểm mã bill rồi mới huỷ đơn → 200, 200, 200; điểm đơn 0, 1 dòng trừ', m.status === 200 && n.status === 200
      && h2.status === 200 && await diemDon(d2.id) === 0 && await tru(d2.id) === 1, `${c.ma(m)} / ${c.ma(n)} / ${c.ma(h2)} · ${await diemDon(d2.id)}`);
  } },
  // KB6 đi ĐÚNG đường quầy dùng: Lịch sử đơn → báo hỏng → Hoàn tiền (Orders.jsx:310–322 → damages.js), cộng ví khách.
  // (chủ quán chốt 02.10.2026). POST /refunds (chưa có màn hình gọi) chạy ở KB12.
  { ten: 'hoàn tiền (báo hỏng)', chay: async (c) => {
    const d = await c.taoDon('KB6', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(1)], payment_method: 'cash', cash_amount: 20000 });
    const truoc = await c.vi(KH.quen);
    const h = await c.goi('chu', 'POST', '/damages', { order_id: d.id, product_code: c.sp[1].code, quantity: 1, reason: 'damaged',
      reason_note: 'giả lập', action: 'refund', refund_amount: 20000, return_to_stock: false });
    c.mong('báo hỏng → hoàn 20.000 vào ví → 200, ví +20.000', h.status === 200 && h.success === true
      && await c.vi(KH.quen) === truoc + 20000, `${c.ma(h)} · ví ${truoc} → ${await c.vi(KH.quen)}`);
  } },
  { ten: 'khách mới dùng mã in trên bill', chay: async (c) => {
    const a = await c.claim(c.billDaThu.ma, KH.moi);
    c.mong('bill đã thu → /claim 200', a.status === 200, c.ma(a));
    const d = await c.taoDon('KB7', { items: [c.mon(1)], payment_method: 'cho_thu', debt_amount: 20000 });
    const b = await c.claim(d.ma);
    c.mong('bill chưa thu → /claim 400 BILL_CHUA_THANH_TOAN', b.status === 400 && b.code === 'BILL_CHUA_THANH_TOAN', c.ma(b));
    const n = await c.nhanDiem(d.ma);
    c.mong('bill chưa thu → /nhan-diem 400 BILL_CHUA_THANH_TOAN', n.status === 400 && n.code === 'BILL_CHUA_THANH_TOAN', c.ma(n));
  } },
  { ten: 'nạp ví rồi tiêu ví', chay: async (c) => {
    const n = await c.goi('chu', 'POST', '/wallets/topup', { phone: KH.quen, amount: 100000, customer_name: 'Khách quen', payment_method: 'transfer' });
    c.mong('nạp 100.000 → 200', n.status === 200, c.ma(n));
    await c.taoDon('KB8', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(0), c.mon(1)], payment_method: 'balance', balance_amount: 45000 });
    // Chủ quán bấm đối soát ví (chốt 02.10.2026: thao tác của chủ quán) — sổ đúng thì số dư không đổi.
    const ds = await c.goi('chu', 'POST', `/wallets/${KH.quen}/reconcile`, {});
    c.mong('đối soát ví → 200, số dư không đổi', ds.status === 200 && ds.balance_before === ds.balance_after,
      `${c.ma(ds)} · ${ds.balance_before} → ${ds.balance_after}`);
  } },
  { ten: 'mua gói', chay: async (c) => {
    const d = await c.taoDon('KB9a', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(0, 1, true)],
      package_buy: { package_id: c.goiId, total_qty: 10, pkg_qty: 1 }, payment_method: 'cash', cash_amount: 300000 });
    const g = await c.db.queryOne('SELECT delivered_qty FROM pos_customer_packages WHERE order_id = ?', [d.id]);
    c.mong('mua gói + lấy 1 ly ngay → gói mới delivered_qty = 1', Number(g?.delivered_qty) === 1, JSON.stringify(g));
    await c.taoDon('KB9b', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(1, 1, true)],
      customer_package_id: c.goiCoSan, payment_method: 'cash' });
    const g2 = await c.db.queryOne('SELECT delivered_qty FROM pos_customer_packages WHERE id = ?', [c.goiCoSan]);
    c.mong('lấy 1 ly 0đ từ gói có sẵn → delivered_qty = 1', Number(g2?.delivered_qty) === 1, JSON.stringify(g2));
    // BO-MAN-CU-1: KB9a / KB9b là gói mua TRƯỚC ngày cập nhật (donCu). Hôm nay quầy bấm bán / lấy gói → chặn, không ghi gì.
    const truoc = [await c.so('SELECT COUNT(*) FROM pos_orders'), await c.so('SELECT COALESCE(SUM(delivered_qty), 0) FROM pos_customer_packages')];
    const m = await c.goiThang('chu', 'POST', '/orders', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [],
      package_buy: { package_id: c.goiId, total_qty: 10, pkg_qty: 1 }, payment_method: 'cash', cash_amount: 300000 });
    const l = await c.goiThang('chu', 'POST', '/orders', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(1, 1, true)],
      customer_package_id: c.goiCoSan, payment_method: 'cash', cash_amount: 0 });
    const sau = [await c.so('SELECT COUNT(*) FROM pos_orders'), await c.so('SELECT COALESCE(SUM(delivered_qty), 0) FROM pos_customer_packages')];
    c.mong('quầy hôm nay bán gói / lấy từ gói → 400 GOI_TAM_DUNG, không đơn, không trừ lượt', m.status === 400 && m.code === 'GOI_TAM_DUNG'
      && l.status === 400 && l.code === 'GOI_TAM_DUNG' && sau.join() === truoc.join(), `${c.ma(m)} / ${c.ma(l)} · ${truoc} → ${sau}`);
  } },
  { ten: 'hai người cùng bấm thu một bill', chay: async (c) => {
    const dau = c.doLenh.length;   // LUOI-1: đo trễ trên lệnh của CHÍNH KB10 (trước đây cả phiên — trễ tắt giữa chừng vẫn đạt)
    const d = await c.taoDon('KB10', { items: [c.mon(0)], payment_method: 'cho_thu', debt_amount: 25000 });
    const ra = await Promise.all([c.thu('chu', d.id, 'cash'), c.thu('nv', d.id, 'cash')]);   // TIEN-KHOA-2: thu nợ chỉ tiền mặt
    // Bằng chứng chồng nhau: tuần tự thì người sau ra 400 không có code (đã paid, orders.js:1245);
    // chỉ khi cả hai cùng qua phép đọc ngoài giao dịch thì người sau mới ra 409 DA_THU_ROI.
    const st = ra.map((r) => r.status).sort().join(',');
    c.mong('hai lệnh thu chồng nhau → đúng một 200 + một 409 DA_THU_ROI', st === '200,409' && ra.some((r) => r.code === 'DA_THU_ROI'),
      ra.map(c.ma).join(' / '));
    const tl = c.doLenh.slice(dau).sort((a, b) => a - b);
    const giua = tl.length ? tl[Math.floor(tl.length / 2)] : 0;
    c.mong('trễ kho đang bật (trung vị một lệnh của KB10 ≥ 35 ms)', giua >= 35, `trung vị ${giua} ms trên ${tl.length} lệnh của KB10`);
  } },
  { ten: 'hai người cùng nhập một mã', chay: async (c) => {
    const d = await c.taoDon('KB11a', { items: [c.mon(0)], payment_method: 'cash', cash_amount: 25000 });
    let chen = null;
    c.moc.truocTx = async () => { chen = await c.claim(d.ma); };
    const r = await c.claim(d.ma);
    c.moc.truocTx = null;
    c.mong('hai người /claim chồng nhau → 200 + 409 MA_DA_DUNG', chen?.status === 200 && r.status === 409 && r.code === 'MA_DA_DUNG',
      `${chen ? c.ma(chen) : 'móc không chạy'} / ${c.ma(r)}`);
    const d2 = await c.taoDon('KB11b', { items: [c.mon(1)], payment_method: 'cash', cash_amount: 20000 });
    let chen2 = null;
    c.moc.truocTx = async () => { chen2 = await c.nhanDiem(d2.ma); };
    const r2 = await c.nhanDiem(d2.ma);
    c.moc.truocTx = null;
    c.mong('hai người /nhan-diem chồng nhau → 200 + 400 MA_DA_NHAN_DIEM', chen2?.status === 200 && r2.status === 400 && r2.code === 'MA_DA_NHAN_DIEM',
      `${chen2 ? c.ma(chen2) : 'móc không chạy'} / ${c.ma(r2)}`);
  } },
  // KB12 (P26a): yêu cầu hoàn tiền → duyệt, dùng refund_id máy chủ trả về (KHÔNG tra kho). Trước P26a: 500 BigInt.
  { ten: 'hoàn tiền về ví qua yêu cầu + duyệt', chay: async (c) => {
    const d = await c.taoDon('KB12', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(2)], payment_method: 'balance', balance_amount: 30000 });
    const truoc = await c.vi(KH.quen);
    const yc = await c.goi('nv', 'POST', '/refunds', { order_id: d.id, reason: 'giả lập' });
    if (!c.mong('POST /refunds → 200, refund_id là số', yc.status === 200 && typeof yc.refund_id === 'number', c.ma(yc))) return;
    const dy = await c.goi('chu', 'POST', `/refunds/${yc.refund_id}/approve`, {});
    c.mong('duyệt hoàn tiền → 200, ví +30.000', dy.status === 200 && await c.vi(KH.quen) === truoc + 30000,
      `${c.ma(dy)} · ví ${truoc} → ${await c.vi(KH.quen)}`);
  } },
  // ── P26b: lỗ tiền ví. Mỗi kịch bản ĐỎ trên code trước P26b (viec/P26b/bang_chung_do.txt). ──
  // KB13 cũng là kịch bản phủ nhánh 'refunded' của I1 (dùng mã rồi hoàn qua yêu cầu + duyệt).
  { ten: 'dùng mã, hoàn tiền rồi huỷ đơn', chay: async (c) => {
    const d = await c.taoDon('KB13', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(0)], payment_method: 'balance', balance_amount: 25000 });
    const m = await c.claim(d.ma, KH.quen);   // KH-API-1 Q11: bill ghi SĐT khách quen → chỉ SĐT đó nhận được mã
    // VOUCHER-2 Q11(c) (chủ quán Q2 11.11 + Q9 12.11): khách quen đã có tài khoản từ trước → ưu đãi khách mới báo KHACH_DA_CO_TAI_KHOAN.
    // "Dùng mã" của kịch bản (phủ nhánh 'refunded' của I1) đi đường nhận điểm của CÙNG mã — khách quen vẫn nhận được.
    const n = await c.nhanDiem(d.ma, KH.quen);
    const yc = await c.yeuCau(d.id);
    const dy = await c.duyet(yc.refund_id);
    c.mong('khách quen nhận ưu đãi khách mới → 400 KHACH_DA_CO_TAI_KHOAN; dùng mã (nhận điểm) → yêu cầu hoàn → duyệt: 200, 200, 200',
      m.status === 400 && m.code === 'KHACH_DA_CO_TAI_KHOAN' && n.status === 200 && yc.status === 200 && dy.status === 200,
      `${c.ma(m)} / ${c.ma(n)} / ${c.ma(yc)} / ${c.ma(dy)}`);
    const truoc = await c.vi(KH.quen);
    const h = await c.huy(d.id);
    c.mong('huỷ đơn đã hoàn → 400 DON_KHONG_HUY_DUOC, ví không đổi', h.status === 400 && h.code === 'DON_KHONG_HUY_DUOC'
      && await c.vi(KH.quen) === truoc, `${c.ma(h)} · ví ${truoc} → ${await c.vi(KH.quen)}`);
  } },
  { ten: 'xoá đơn đã hoàn; xoá chồng lên huỷ', chay: async (c) => {
    const n = await c.nap(KH.moi, 50000);
    const body = { customer_phone: KH.moi, customer_name: 'Khách mới', items: [c.monKhongSx], payment_method: 'balance', balance_amount: 10000 };
    const d = await c.taoDon('KB14a', body);
    c.mong('nạp 200; đơn của khách đã claim không sinh mã bill (I2)', n.status === 200 && !d.ma, `${c.ma(n)} · mã ${d.ma}`);
    const yc = await c.yeuCau(d.id);
    const dy = await c.duyet(yc.refund_id);
    const truoc = await c.vi(KH.moi);
    const x = await c.goi('chu', 'DELETE', `/orders/${d.id}`);
    c.mong('xoá đơn đã hoàn → 409 DON_DA_HOAN_TIEN (XOA-HOAN-1), ví không đổi', yc.status === 200 && dy.status === 200 && x.status === 409 && x.code === 'DON_DA_HOAN_TIEN' && await c.vi(KH.moi) === truoc,
      `${c.ma(yc)} / ${c.ma(dy)} / ${c.ma(x)} · ví ${truoc} → ${await c.vi(KH.moi)}`);
    const d2 = await c.taoDon('KB14b', body);
    const truoc2 = await c.vi(KH.moi);
    const [chen, x2] = await c.chong(() => c.huy(d2.id), () => c.goi('chu', 'DELETE', `/orders/${d2.id}`));
    c.mong('xoá chồng lên huỷ → huỷ 200, xoá 409 (vừa hoàn xong), ví +10.000 đúng một lần', chen?.status === 200 && x2.status === 409 && x2.code === 'DON_DA_HOAN_TIEN'
      && await c.vi(KH.moi) === truoc2 + 10000 && await c.dongHoan(d2.id) === 1,
    `${chen ? c.ma(chen) : 'móc không chạy'} / ${c.ma(x2)} · ví ${truoc2} → ${await c.vi(KH.moi)} · ${await c.dongHoan(d2.id)} dòng hoàn`);
    // XOA-HOAN-1: đơn THỬ (két không tính) vẫn xoá được dù đã có dòng trả ví → đường duy nhất còn xoá một đơn đã trả ví: không được trả lần hai (M12)
    await c.db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'gia_lap', '2026-01-01T00:00:00')",
      [require('bcryptjs').hashSync(PIN, 4)]);
    const d3 = await c.taoDon('KB14c', body), thu = await c.goi('chu', 'PUT', `/orders/${d3.id}/don-thu`, { pin: PIN }), truoc3 = await c.vi(KH.moi);
    const x3 = await c.goi('chu', 'DELETE', `/orders/${d3.id}`);
    c.mong('đánh dấu đơn thử (trả lại ví 10.000) rồi xoá → 200, 200, ví không cộng lần hai', thu.status === 200 && x3.status === 200
      && await c.vi(KH.moi) === truoc3, `${c.ma(thu)} / ${c.ma(x3)} · ví ${truoc3} → ${await c.vi(KH.moi)}`);
  } },
  { ten: 'bấm trùng huỷ đơn / tạo yêu cầu hoàn', chay: async (c) => {
    const d = await c.taoDon('KB15a', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(0)], payment_method: 'balance', balance_amount: 25000 });
    const truoc = await c.vi(KH.quen);
    const [chen, h] = await c.chong(() => c.huy(d.id), () => c.huy(d.id));
    c.mong('hai lệnh huỷ chồng nhau → 200 + 400 DON_KHONG_HUY_DUOC, ví +25.000 đúng một lần', chen?.status === 200 && h.status === 400
      && h.code === 'DON_KHONG_HUY_DUOC' && await c.vi(KH.quen) === truoc + 25000 && await c.dongHoan(d.id) === 1,
    `${chen ? c.ma(chen) : 'móc không chạy'} / ${c.ma(h)} · ví ${truoc} → ${await c.vi(KH.quen)}`);
    const d2 = await c.taoDon('KB15b', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(1)], payment_method: 'balance', balance_amount: 20000 });
    const [chen2, y] = await c.chong(() => c.yeuCau(d2.id), () => c.yeuCau(d2.id));
    const cho = await c.so("SELECT COUNT(*) FROM pos_refund_requests WHERE order_id = ? AND status = 'pending'", [d2.id]);
    c.mong('hai lệnh tạo yêu cầu chồng nhau → 200 + 400, đúng 1 yêu cầu chờ duyệt', chen2?.status === 200 && y.status === 400 && cho === 1,
      `${chen2 ? c.ma(chen2) : 'móc không chạy'} / ${c.ma(y)} · ${cho} yêu cầu chờ`);
  } },
  { ten: 'bấm trùng duyệt hoàn / duyệt chồng huỷ / từ chối chồng duyệt', chay: async (c) => {
    const don = (ten, i, tien) => c.taoDon(ten, { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(i)], payment_method: 'balance', balance_amount: tien });
    const d = await don('KB16a', 2, 30000);
    const y = await c.yeuCau(d.id);
    const truoc = await c.vi(KH.quen);
    const [chen, a] = await c.chong(() => c.duyet(y.refund_id), () => c.duyet(y.refund_id));
    c.mong('hai lệnh duyệt chồng nhau → 200 + 400, ví +30.000, đúng 1 dòng hoàn', chen?.status === 200 && a.status === 400
      && await c.vi(KH.quen) === truoc + 30000 && await c.dongHoan(d.id) === 1,
    `${chen ? c.ma(chen) : 'móc không chạy'} / ${c.ma(a)} · ví ${truoc} → ${await c.vi(KH.quen)} · ${await c.dongHoan(d.id)} dòng hoàn`);
    const d2 = await don('KB16b', 0, 25000);
    const y2 = await c.yeuCau(d2.id);
    const truoc2 = await c.vi(KH.quen);
    const [chen2, a2] = await c.chong(() => c.huy(d2.id), () => c.duyet(y2.refund_id));
    const r2 = await c.db.queryOne('SELECT status, rejection_reason FROM pos_refund_requests WHERE id = ?', [y2.refund_id]);
    c.mong("duyệt chồng lên huỷ → huỷ 200, duyệt 400, yêu cầu rejected 'Đơn đã huỷ', ví +25.000 đúng một lần", chen2?.status === 200
      && a2.status === 400 && r2?.status === 'rejected' && r2.rejection_reason === 'Đơn đã huỷ' && await c.vi(KH.quen) === truoc2 + 25000
      && await c.dongHoan(d2.id) === 1, `${chen2 ? c.ma(chen2) : 'móc không chạy'} / ${c.ma(a2)} · ${JSON.stringify(r2)} · ví ${truoc2} → ${await c.vi(KH.quen)}`);
    const d3 = await don('KB16c', 0, 25000);
    const y3 = await c.yeuCau(d3.id);
    const [chen3, t] = await c.chong(() => c.duyet(y3.refund_id), () => c.goi('chu', 'POST', `/refunds/${y3.refund_id}/reject`, { reason: 'giả lập từ chối' }));
    const r3 = await c.db.queryOne('SELECT status FROM pos_refund_requests WHERE id = ?', [y3.refund_id]);
    c.mong('từ chối chồng lên duyệt → duyệt 200, từ chối 400, yêu cầu vẫn approved', chen3?.status === 200 && t.status === 400 && r3?.status === 'approved',
      `${chen3 ? c.ma(chen3) : 'móc không chạy'} / ${c.ma(t)} · ${r3?.status}`);
    const d4 = await don('KB16d', 0, 25000);
    const y4 = await c.yeuCau(d4.id);
    const truoc4 = await c.vi(KH.quen);
    const [chen4, a4] = await c.chong(() => c.goi('chu', 'POST', `/refunds/${y4.refund_id}/reject`, { reason: 'giả lập từ chối' }), () => c.duyet(y4.refund_id));
    const r4 = await c.db.queryOne('SELECT status FROM pos_refund_requests WHERE id = ?', [y4.refund_id]);
    c.mong('duyệt chồng lên từ chối → từ chối 200, duyệt 400, yêu cầu rejected, ví không đổi', chen4?.status === 200 && a4.status === 400
      && r4?.status === 'rejected' && await c.vi(KH.quen) === truoc4, `${chen4 ? c.ma(chen4) : 'móc không chạy'} / ${c.ma(a4)} · ${r4?.status} · ví ${truoc4} → ${await c.vi(KH.quen)}`);
  } },
  { ten: 'ghi ví chồng nhau: nạp / trừ tay / điều chỉnh / đối soát / duyệt / báo hỏng; hai đơn ví vượt số dư', chay: async (c) => {
    const S = sdtMoi(), S2 = sdtMoi();
    await c.nap(S, 30000);
    const ban = () => c.goi('chu', 'POST', '/orders', { customer_phone: S, customer_name: 'Khách KB17', items: [c.mon(0)], payment_method: 'balance', balance_amount: 25000 });
    const buoc = async (ten, chen, lam, doi) => {
      const truoc = await c.vi(S);
      const [r1, r2] = await c.chong(chen, lam);
      c.mong(`${ten} → cả hai 200, ví ${doi >= 0 ? '+' : ''}${doi}`, r1?.status === 200 && r2.status === 200 && await c.vi(S) === truoc + doi,
        `${r1 ? c.ma(r1) : 'móc không chạy'} / ${c.ma(r2)} · ví ${truoc} → ${await c.vi(S)}`);
    };
    await buoc('nạp 100.000 chồng lên bán đơn ví 25.000', ban, () => c.nap(S, 100000), 75000);
    // TIEN-KHOA-2: điều chỉnh ví cần PIN chủ quán — đặt sẵn; /wallets/deduct đã bỏ (trừ tay = điều chỉnh âm).
    await c.db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'gia_lap', '2026-01-01T00:00:00')",
      [require('bcryptjs').hashSync(PIN, 4)]);
    await buoc('trừ tay 5.000 chồng lên nạp 10.000', () => c.nap(S, 10000),
      () => c.goi('chu', 'POST', '/wallets/adjust', { phone: S, amount: -5000, reason: 'giả lập trừ tay', pin: PIN }), 5000);
    await buoc('điều chỉnh +5.000 chồng lên nạp 10.000', () => c.nap(S, 10000),
      () => c.goi('chu', 'POST', '/wallets/adjust', { phone: S, amount: 5000, reason: 'giả lập', pin: PIN }), 15000);
    await buoc('đối soát chồng lên bán đơn ví 25.000', ban, () => c.goi('chu', 'POST', `/wallets/${S}/reconcile`, {}), -25000);
    const dDuyet = (await ban()).order?.id;
    const y = await c.yeuCau(dDuyet);
    await buoc('duyệt hoàn 25.000 chồng lên nạp 10.000', () => c.nap(S, 10000), () => c.duyet(y.refund_id), 35000);
    const dHong = await c.taoDon('KB17 báo hỏng', { customer_phone: S, customer_name: 'Khách KB17', items: [c.mon(1)], payment_method: 'cash', cash_amount: 20000 });
    await buoc('báo hỏng đền 20.000 chồng lên nạp 10.000', () => c.nap(S, 10000),
      () => c.baoHong(dHong.id, { product_code: c.sp[1].code, quantity: 1, action: 'refund', refund_amount: 20000 }), 30000);   // P26c Q3: phải có số
    // Chiều trừ: số dư bị trừ ngay trước khi lệnh trừ ghi → lệnh trừ phải thua, số dư không âm.
    for (const [ten, lam] of [['điều chỉnh âm hết số dư', (v) => c.goi('chu', 'POST', '/wallets/adjust', { phone: S, amount: -v, reason: 'giả lập', pin: PIN })]]) {
      const v = await c.vi(S);
      const [r1, r2] = await c.chong(ban, () => lam(v));
      c.mong(`${ten} chồng lên bán đơn ví → bán 200, ${ten} 400 SO_DU_KHONG_DU, ví ${v} − 25.000 ≥ 0`, r1?.status === 200 && r2.status === 400
        && r2.code === 'SO_DU_KHONG_DU' && await c.vi(S) === v - 25000, `${r1 ? c.ma(r1) : 'móc không chạy'} / ${c.ma(r2)} · ví ${v} → ${await c.vi(S)}`);
    }
    // Chuỗi sổ: dòng sau bắt đầu từ số dư dòng trước để lại, mỗi dòng after = before + amount.
    const dong = await c.db.query(`SELECT id, type, amount, balance_before, balance_after FROM pos_balance_transactions
      WHERE customer_phone = ? AND type IN ('topup', 'purchase', 'refund', 'adjust', 'compensation', 'qua_chao_mung', 'qua_het_han', 'gift_card') ORDER BY id`, [S]);
    const gay = dong.filter((r, i) => Number(r.balance_after) !== Number(r.balance_before) + Number(r.amount)
      || Number(r.balance_before) !== (i ? Number(dong[i - 1].balance_after) : 0));
    c.mong('chuỗi sổ ví liền: before dòng sau = after dòng trước, after = before + amount', gay.length === 0,
      gay.map((r) => `#${r.id} ${r.type} ${r.amount}: ${r.balance_before} → ${r.balance_after}`).join(' · '));
    // B5 ví mẹ (soát vòng 3): ví mẹ 30.000, hai đơn trừ ví mẹ 25.000 chồng nhau → một đơn bị chặn, ví mẹ không âm.
    const ME = sdtMoi();
    await c.nap(ME, 30000);
    await c.db.run(`INSERT INTO pos_customers (phone, name, parent_phone) VALUES (?, 'Khách KB17', ?)
      ON CONFLICT(phone) DO UPDATE SET parent_phone = excluded.parent_phone`, [S, ME]);   // VI-ME-1: máy chủ chỉ trừ ví mẹ khi hồ sơ con ghi đúng mẹ
    const banMe = () => c.goi('chu', 'POST', '/orders', { customer_phone: S, customer_name: 'Khách KB17', parent_phone: ME, items: [c.mon(0)],
      payment_method: 'cash', cash_amount: 0, parent_balance_amount: 25000 });
    const [m1, m2] = await c.chong(banMe, banMe);
    c.mong('hai đơn trừ ví mẹ 25.000 chồng nhau, ví mẹ 30.000 → 200 + 400 SO_DU_KHONG_DU, ví mẹ 5.000', m1?.status === 200 && m2.status === 400
      && m2.code === 'SO_DU_KHONG_DU' && await c.vi(ME) === 5000, `${m1 ? c.ma(m1) : 'móc không chạy'} / ${c.ma(m2)} · ví mẹ ${await c.vi(ME)}`);
    // Q9 = (a): đơn ví con 5.000 + ví mẹ 20.000 → duyệt hoàn trả cả phần mẹ (I11 soát theo TỪNG ví).
    await c.nap(ME, 20000);
    const tQ9 = await c.goi('chu', 'POST', '/orders', { customer_phone: S, customer_name: 'Khách KB17', parent_phone: ME, items: [c.mon(0)],
      payment_method: 'cash', cash_amount: 0, balance_amount: 5000, parent_balance_amount: 20000 });
    c.mong('đơn ví con 5.000 + ví mẹ 20.000 tạo được (200)', tQ9.status === 200 && !!tQ9.order?.id, c.ma(tQ9));
    const dQ9 = tQ9.order?.id;
    const vMe = await c.vi(ME), vCon = await c.vi(S);
    const yQ9 = await c.yeuCau(dQ9);
    const rQ9 = await c.duyet(yQ9.refund_id);
    c.mong('đơn ví con 5.000 + ví mẹ 20.000 → duyệt hoàn → 200, ví mẹ +20.000, ví con +5.000', rQ9.status === 200
      && await c.vi(ME) === vMe + 20000 && await c.vi(S) === vCon + 5000, `${c.ma(rQ9)} · ví mẹ ${vMe} → ${await c.vi(ME)} · ví con ${vCon} → ${await c.vi(S)}`);
    // B5: số dư 30.000, hai đơn ví 25.000 chồng nhau → một đơn bị chặn.
    await c.nap(S2, 30000);
    const ban2 = () => c.goi('chu', 'POST', '/orders', { customer_phone: S2, customer_name: 'Khách KB17', items: [c.mon(0)], payment_method: 'balance', balance_amount: 25000 });
    const [b1, b2] = await c.chong(ban2, ban2);
    c.mong('hai đơn ví 25.000 chồng nhau, số dư 30.000 → 200 + 400 SO_DU_KHONG_DU, ví 5.000', b1?.status === 200 && b2.status === 400
      && b2.code === 'SO_DU_KHONG_DU' && await c.vi(S2) === 5000, `${b1 ? c.ma(b1) : 'móc không chạy'} / ${c.ma(b2)} · ví ${await c.vi(S2)}`);
  } },
  { ten: 'báo hỏng chồng nhau vượt số lượng; báo hỏng đơn đã huỷ', chay: async (c) => {
    const d = await c.taoDon('KB18a', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(1, 2)], payment_method: 'cash', cash_amount: 40000 });
    const ma = c.sp[1].code;
    const a = await c.baoHong(d.id, { product_code: ma, quantity: 1, action: 'none' });   // KHO-3a: "hoàn kho SX" đã bỏ — đếm số lượng bằng "chỉ ghi nhận"
    const [chen, b] = await c.chong(() => c.baoHong(d.id, { product_code: ma, quantity: 1, action: 'none' }),
      () => c.baoHong(d.id, { product_code: ma, quantity: 1, action: 'refund' }));
    const tong = await c.so('SELECT COALESCE(SUM(quantity), 0) FROM pos_damage_logs WHERE order_id = ?', [d.id]);
    c.mong('báo hỏng chồng nhau vượt số lượng → 200, 200, 400 VUOT_SO_LUONG, tổng đã báo 2', a.status === 200 && chen?.status === 200
      && b.status === 400 && b.code === 'VUOT_SO_LUONG' && tong === 2, `${c.ma(a)} / ${chen ? c.ma(chen) : 'móc không chạy'} / ${c.ma(b)} · tổng ${tong}`);
    const d2 = await c.taoDon('KB18b', { customer_phone: KH.quen, customer_name: 'Khách quen', items: [c.mon(3)], payment_method: 'cash', cash_amount: 15000 });
    await c.huy(d2.id);
    const truoc = await c.vi(KH.quen);
    const h = await c.baoHong(d2.id, { product_code: c.sp[3].code, quantity: 1, action: 'refund' });
    c.mong('báo hỏng hoàn tiền trên đơn đã huỷ → 400 DON_KHONG_DEN_DUOC, ví không đổi', h.status === 400 && h.code === 'DON_KHONG_DEN_DUOC'
      && await c.vi(KH.quen) === truoc, `${c.ma(h)} · ví ${truoc} → ${await c.vi(KH.quen)}`);
  } },
  // ── LUOI-1: lưới tiền/kho cho AU-G1/G2/G3/G6 + AU-G4 (viec/LUOI-1). Mỗi kịch bản tự dựng dữ liệu — dungDuLieu không đổi. ──
  // Màn hình gọi: đổi điểm Customers.jsx:199 · mã + thẻ: màn Bán hàng (BanHang/, tinh-thu + phiên; màn cũ Sales.jsx xoá ở BO-MAN-CU-1) · huỷ Orders.jsx (HUY-1: chỉ
  // quản lý / chủ có quyền cancel_order) · đẩy sổ nợ Layout.jsx:53. /increment-usage, /deliver, đối soát: KHÔNG màn hình gọi (phủ qua API).
  { ten: 'đổi điểm lấy mã rồi dùng mã khi bán', chay: async (c) => {
    const S = sdtMoi();
    const kh = { customer_phone: S, customer_name: 'Khách KB19' };
    const qua = await c.goi('chu', 'POST', '/rewards', { name: 'Quà KB19', points_cost: 3, discount_type: 'fixed', discount_value: 5000, valid_days: 30 });
    await c.taoDon('KB19 tích điểm', { ...kh, items: [c.mon(2)], payment_method: 'cash', cash_amount: 30000 });
    const doi = await c.doiQuaQuay(S, qua.id);
    c.mong('tạo quà 200; tích 3 điểm rồi đổi quà 3 điểm → 200, còn 0 điểm', qua.status === 200 && doi.status === 200 && doi.data?.points_left === 0,
      `${c.ma(qua)} / ${c.ma(doi)} · còn ${doi.data?.points_left}`);
    const lan2 = await c.doiQuaQuay(S, qua.id);
    c.mong('đổi lần hai khi đã hết điểm → 400 KHONG_DU_DIEM', lan2.status === 400 && lan2.code === 'KHONG_DU_DIEM', c.ma(lan2));
    const ma = doi.data?.code;
    const v = await c.goi('nv', 'POST', '/discount-codes/validate', { code: ma, order_subtotal: 25000 });
    const b = await c.goi('nv', 'POST', '/orders', { ...kh, items: [c.mon(0)], discount_code: ma, payment_method: 'cash', cash_amount: 20000 });
    const db = b.order?.id ? await c.db.queryOne('SELECT total, discount_amount FROM pos_orders WHERE id = ?', [b.order.id]) : null;
    c.mong('mã đổi điểm: validate → 200 hợp lệ; bán 25.000 dùng mã → 200, giảm 5.000, thu 20.000', v.status === 200 && v.valid === true
      && b.status === 200 && Number(db?.discount_amount) === 5000 && Number(db?.total) === 20000, `${c.ma(v)} / ${c.ma(b)} · ${JSON.stringify(db)}`);
  } },
  { ten: 'mã dùng-một-lần: hai quầy cùng dùng, dùng lại, tăng lượt tay', chay: async (c) => {
    const tao = (code, gioiHan) => c.goi('chu', 'POST', '/discount-codes', { code, discount_type: 'fixed', discount_value: 5000, usage_limit: gioiHan });
    const t = await tao('KB20MOTLAN', 1);
    const kh = { customer_phone: sdtMoi(), customer_name: 'Khách KB20' };
    const ban = () => c.goi('chu', 'POST', '/orders', { ...kh, items: [c.mon(0)], discount_code: 'KB20MOTLAN', payment_method: 'cash', cash_amount: 20000 });
    // Q6 = (a) siết, chủ quán chốt 09.10: mã đơn sinh NGOÀI giao dịch (helpers.js:24–46, orders.js:759) → đơn thua vấp UNIQUE
    // pos_orders.code TRƯỚC phép kiểm lại mã trong giao dịch (orders.js:880–893) = P26d (10). Đơn thua CHỈ được là một trong
    // hai dạng dưới; nhánh kiểm lại trong giao dịch CHƯA KIỂM. P26d sửa xong (10) → siết về đúng 200 + 400.
    const dem = async () => [await c.so('SELECT COUNT(*) FROM pos_balance_transactions'), await c.so('SELECT COUNT(*) FROM pos_point_transactions'),
      await c.so('SELECT COUNT(*) FROM pos_stock_pending'), await c.so("SELECT COUNT(*) FROM kho_phieu WHERE su_co = 'ban_hang'")];   // KHO-3a: phiếu bán thay lệnh kho SX
    const truoc = await dem();
    const [r1, r2] = await c.chong(ban, ban);
    const ra = [r1, r2].filter(Boolean);
    const thang = ra.filter((r) => r.status === 200);
    const thua = ra.filter((r) => r.status !== 200);
    const thuaDung = thua.length === 1 && ((thua[0].status === 400 && thua[0].code === 'DISCOUNT_CODE_LIMIT_REACHED')
      || (thua[0].status === 500 && String(thua[0].error || '').includes('pos_orders.code')));
    const id = thang[0]?.order?.id;
    const sau = await dem();
    const mangMa = await c.so("SELECT COUNT(*) FROM pos_orders WHERE UPPER(discount_code) = 'KB20MOTLAN'");
    const daDung = await c.so("SELECT used_count FROM pos_discount_codes WHERE code = 'KB20MOTLAN'");
    // Dấu vết đơn thua: ví / điểm / nợ kho / phiếu bán (KHO-3a) mới đều phải thuộc đơn thắng (đơn thắng: tiền mặt, có SĐT, 1 món).
    const diemMoi = await c.so('SELECT COUNT(*) FROM pos_point_transactions WHERE order_id = ?', [id]);
    const khoMoi = await c.so("SELECT COUNT(*) FROM kho_phieu WHERE su_co = 'ban_hang' AND don_hang_id = ?", [id]);
    c.mong('tạo mã 200; hai đơn cùng mã dùng-một-lần chồng nhau → đúng một 200, đơn kia CHỈ 400 DISCOUNT_CODE_LIMIT_REACHED hoặc 500 '
      + 'pos_orders.code; một đơn mang mã, used_count = 1; đơn thua không để lại dòng ví / điểm / nợ kho / lệnh kho', t.status === 200
      && ra.length === 2 && thang.length === 1 && thuaDung && mangMa === 1 && daDung === 1 && sau[0] === truoc[0]
      && sau[1] === truoc[1] + diemMoi && diemMoi === 1 && sau[2] === truoc[2] && sau[3] === truoc[3] + 1 && khoMoi === 1,
    `${c.ma(t)} / ${r1 ? c.ma(r1) : 'móc không chạy'} / ${c.ma(r2)} · ${mangMa} đơn mang mã · used_count ${daDung} · ví/điểm/nợ/kho `
      + `${truoc.join(',')} → ${sau.join(',')} · phiếu bán của đơn thắng ${khoMoi}`);
    // Q1 = (a), chủ quán chốt 09.10: màn hình chặn ở validate (400, không code); gửi thẳng mã đã hết lượt thì máy chủ bỏ mã, tính đủ giá.
    const v = await c.goi('chu', 'POST', '/discount-codes/validate', { code: 'KB20MOTLAN', order_subtotal: 25000 });
    const lai = await c.goi('chu', 'POST', '/orders', { ...kh, items: [c.mon(0)], discount_code: 'KB20MOTLAN', payment_method: 'cash', cash_amount: 25000 });
    const dl = lai.order?.id ? await c.db.queryOne('SELECT total, discount_amount FROM pos_orders WHERE id = ?', [lai.order.id]) : null;
    c.mong('mã hết lượt: validate → 400; đơn gửi thẳng mã đó → 200, bỏ mã, đủ giá 25.000', v.status === 400 && lai.status === 200
      && Number(dl?.total) === 25000 && Number(dl?.discount_amount) === 0, `${c.ma(v)} / ${c.ma(lai)} · ${JSON.stringify(dl)}`);
    const t2 = await tao('KB20TANGTAY', 5);
    const tang = await c.goi('chu', 'POST', `/discount-codes/${t2.id}/increment-usage`, {});
    if (tang.status === 200) c.soQuay.tangMa.set('KB20TANGTAY', (c.soQuay.tangMa.get('KB20TANGTAY') || 0) + 1);
    c.mong('tăng lượt tay (/increment-usage) → 200', t2.status === 200 && tang.status === 200, `${c.ma(t2)} / ${c.ma(tang)}`);
  } },
  // P26c: số lượt theo gói ĐÃ CÀI (A6) → kịch bản tự cài gói 3 lượt; huỷ đơn MUA gói cần quyền refund_package (Q4 — nhân viên 403,
  // chủ huỷ) và hoàn giá trị còn lại (đã giao 2/3 → 1/3 giá); gói chưa giao vẫn hoàn trọn.
  { ten: 'gói: mua → lấy tới hết lượt → lấy thêm bị chặn → nhân viên huỷ đơn lấy / huỷ đơn mua (chồng nhau)', chay: async (c) => {
    const kh = { customer_phone: sdtMoi(), customer_name: 'Khách KB21' };
    const gia = 300000;
    const goi3 = Number((await c.db.run(`INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active)
      VALUES ('GOI_KB21', 'Gói 3 lượt', ?, 'ly', 3, 1)`, [gia])).lastInsertRowid);
    const nap = await c.nap(kh.customer_phone, 2 * gia);
    const mua = (ten) => c.taoDon(ten, { ...kh, items: [], package_buy: { package_id: goi3, total_qty: 3, pkg_qty: 1 },
      payment_method: 'balance', balance_amount: gia });
    const goiCua = (d) => c.so('SELECT id FROM pos_customer_packages WHERE order_id = ?', [d.id]);
    const lay = (goi, sl) => c.goi('chu', 'POST', '/orders', { ...kh, items: [c.mon(0, sl, true)], customer_package_id: goi, payment_method: 'cash', cash_amount: 0 });
    const huy = (id, ai = 'nv') => c.goi(ai, 'PUT', `/orders/${id}/cancel`, { reason: 'giả lập' });
    const daGiao = (g) => c.so('SELECT delivered_qty FROM pos_customer_packages WHERE id = ?', [g]);
    const m1 = await mua('KB21 mua gói 1');
    const g1 = await goiCua(m1);
    const l1 = await lay(g1, 2), l2 = await lay(g1, 1), l3 = await lay(g1, 1);
    c.mong('nạp 600; gói 3 lượt: lấy 2 rồi 1 → 200, 200; lấy thêm → 400 GOI_HET_HIEU_LUC', nap.status === 200 && l1.status === 200
      && l2.status === 200 && l3.status === 400 && l3.code === 'GOI_HET_HIEU_LUC', `${c.ma(nap)} / ${c.ma(l1)} / ${c.ma(l2)} / ${c.ma(l3)}`);
    const h2 = await huy(l2.order?.id, 'chu');   // HUY-1 (B): nhân viên không còn quyền huỷ — giả lập chỉ có chủ + nhân viên
    c.mong('chủ huỷ đơn lấy 1 ly → 200, gói còn giao 2', h2.status === 200 && await daGiao(g1) === 2, `${c.ma(h2)} · giao ${await daGiao(g1)}`);
    const v0 = await c.vi(kh.customer_phone);
    const nv = await huy(m1.id);
    c.mong('nhân viên huỷ đơn mua gói → 403 (Q4: chỉ người có quyền), ví không đổi', nv.status === 403 && await c.vi(kh.customer_phone) === v0,
      `${c.ma(nv)} · ví ${v0} → ${await c.vi(kh.customer_phone)}`);
    const [x1, x2] = await c.chong(() => huy(m1.id, 'chu'), () => huy(m1.id, 'chu'));
    const tt = await c.db.queryOne('SELECT status FROM pos_customer_packages WHERE id = ?', [g1]);
    c.mong('hai lần chủ huỷ đơn mua gói đã giao 2/3 chồng nhau → 200 + 400 DON_KHONG_HUY_DUOC, đúng một dòng hoàn 1/3 giá (100.000), gói cancelled',
      x1?.status === 200 && x2.status === 400 && x2.code === 'DON_KHONG_HUY_DUOC' && await c.dongHoan(m1.id) === 1 && tt?.status === 'cancelled'
        && await c.vi(kh.customer_phone) === v0 + gia / 3,
    `${x1 ? c.ma(x1) : 'móc không chạy'} / ${c.ma(x2)} · ${await c.dongHoan(m1.id)} dòng hoàn · gói ${tt?.status} · ví ${v0} → ${await c.vi(kh.customer_phone)}`);
    const l4 = await lay(g1, 1);
    c.mong('lấy từ gói của đơn mua đã huỷ → 400 GOI_HET_HIEU_LUC', l4.status === 400 && l4.code === 'GOI_HET_HIEU_LUC', c.ma(l4));
    const m2 = await mua('KB21 mua gói 2');
    const g2 = await goiCua(m2);
    const l5 = await lay(g2, 1);
    const h5 = await huy(l5.order?.id, 'chu');
    const vi = await c.vi(kh.customer_phone);
    const h6 = await huy(m2.id, 'chu');
    const con = await c.so('SELECT COUNT(*) FROM pos_customer_packages WHERE id = ?', [g2]);
    const tro = await c.so('SELECT COUNT(*) FROM pos_orders WHERE customer_package_id = ?', [g2]);
    c.mong('gói không còn lượt nào đã giao: chủ huỷ đơn lấy, chủ huỷ đơn mua → 200, 200; ví + TRỌN giá gói; gói bị xoá, không đơn nào trỏ tới',
      l5.status === 200 && h5.status === 200 && h6.status === 200 && await c.vi(kh.customer_phone) === vi + gia && con === 0 && tro === 0,
      `${c.ma(l5)} / ${c.ma(h5)} / ${c.ma(h6)} · ví ${vi} → ${await c.vi(kh.customer_phone)} · gói còn ${con} · ${tro} đơn trỏ`);
  } },
  { ten: 'mua thẻ hội viên (tiền mặt) rồi huỷ (nhân viên 403, chủ 200)', chay: async (c) => {
    const kh = { customer_phone: sdtMoi(), customer_name: 'Khách KB22' };   // khách MỚI: hạng thẻ giảm giá đơn sau (orders.js:529)
    await c.db.run("UPDATE pos_membership_tiers SET goi = json_array(json_object('so_thang', 3, 'gia', CAST(card_price AS INTEGER), 'bat', json('true')))");   // HANG-1: mua thẻ theo GÓI — gói 3 tháng giá = giá thẻ cũ
    const hang = await c.db.queryOne('SELECT id, card_price FROM pos_membership_tiers WHERE is_active = 1 ORDER BY sort_order, id LIMIT 1');
    if (!hang) throw new Error('không có hạng thẻ nào đang bật');
    const gia = Number(hang.card_price);
    await c.nap(kh.customer_phone, gia);   // ví có sẵn (c.vi đọc ví chưa có ra NaN)
    // KH-NAP-1 (chủ quán 14.11): thẻ không trả bằng số dư → trả tiền mặt; huỷ hoàn tiền mặt vào tài khoản (HUY-1) — vẫn "ví + giá thẻ".
    const theVi = await c.goi('chu', 'POST', '/orders', { ...kh, items: [], membership_buy: { tier_id: hang.id, so_thang: 3 }, payment_method: 'balance', balance_amount: gia });
    c.mong('mua thẻ bằng ví → 400 THE_KHONG_TRA_VI, ví không đổi (KH-NAP-1)', theVi.status === 400 && theVi.code === 'THE_KHONG_TRA_VI'
      && await c.vi(kh.customer_phone) === gia, c.ma(theVi));
    const d = await c.taoDon('KB22 mua thẻ', { ...kh, items: [], membership_buy: { tier_id: hang.id, so_thang: 3 }, payment_method: 'cash', cash_amount: gia });
    const co = await c.so('SELECT COUNT(*) FROM pos_membership_purchases WHERE order_id = ?', [d.id]);
    const truoc = await c.vi(kh.customer_phone);
    const nvHuy = await c.goi('nv', 'PUT', `/orders/${d.id}/cancel`, { reason: 'giả lập' });   // HUY-1 (B): nhân viên → 403
    const h = await c.goi('chu', 'PUT', `/orders/${d.id}/cancel`, { reason: 'giả lập' });
    const con = await c.so('SELECT COUNT(*) FROM pos_membership_purchases WHERE order_id = ?', [d.id]);
    c.mong('nhân viên huỷ đơn mua thẻ → 403 (HUY-1)', nvHuy.status === 403, c.ma(nvHuy));
    c.mong('mua thẻ → 1 dòng mua thẻ; chủ huỷ → 200, ví + giá thẻ, dòng mua thẻ bị gỡ', co === 1 && h.status === 200
      && await c.vi(kh.customer_phone) === truoc + gia && con === 0, `${co} dòng / ${c.ma(h)} · ví ${truoc} → ${await c.vi(kh.customer_phone)} · còn ${con}`);
  } },
  // Xoá (owner): KH.moi đã claim ở KB7 → đơn không sinh mã bill; món KHÔNG mã SX. (P26c đã vá lỗi (4), (14) — KB32 phủ xoá đơn có mã bill.)
  { ten: 'chủ xoá đơn lấy từ gói, xoá đơn mua gói có lấy ngay', chay: async (c) => {
    const kh = { customer_phone: KH.moi, customer_name: 'Khách mới' };
    const tuGoi = { ...c.monKhongSx, from_package: true };
    const gia = await c.so('SELECT price FROM pos_packages WHERE id = ?', [c.goiId]);
    const m = await c.taoDon('KB23 mua gói lấy ngay', { ...kh, items: [tuGoi], package_buy: { package_id: c.goiId, total_qty: 5, pkg_qty: 1 },
      payment_method: 'cash', cash_amount: gia });
    const g = await c.so('SELECT id FROM pos_customer_packages WHERE order_id = ?', [m.id]);
    const lay = () => c.goi('chu', 'POST', '/orders', { ...kh, items: [tuGoi], customer_package_id: g, payment_method: 'cash', cash_amount: 0 });
    const xoa = (id) => c.goi('chu', 'DELETE', `/orders/${id}`);
    const z = await lay();
    const xz = await xoa(z.order?.id);
    const giao = await c.so('SELECT delivered_qty FROM pos_customer_packages WHERE id = ?', [g]);
    c.mong('mua gói lấy ngay 1, lấy thêm 1, chủ xoá đơn lấy → 200, 200, gói còn giao 1', z.status === 200 && xz.status === 200 && giao === 1,
      `${c.ma(z)} / ${c.ma(xz)} · giao ${giao}`);
    const z2 = await lay();
    const xm = await xoa(m.id);
    const con = (id) => c.so('SELECT COUNT(*) FROM pos_customer_packages WHERE id = ?', [id]), tro = (id) => c.so('SELECT COUNT(*) FROM pos_orders WHERE customer_package_id = ?', [id]);
    c.mong('chủ xoá đơn mua gói đã lấy 2/10 → 409 (XOA-HOAN-1, T12: chỉ huỷ), gói và ví còn nguyên', z2.status === 200 && xm.status === 409 && xm.code === 'DON_GOI_DA_LAY' && await con(g) === 1,
      `${c.ma(z2)} / ${c.ma(xm)} · gói còn ${await con(g)}`);
    // P26c (Q4, H2 = 1B): gói 300.000 / 10 lượt trả tiền mặt, đã giao 2 → hoàn 240.000 TOÀN BỘ vào ví khách (huỷ ghi cách 'huy_tien_mat', HUY-1).
    const hm = await c.goi('chu', 'PUT', `/orders/${m.id}/cancel`, { reason: 'giả lập' });
    const hg = await c.db.queryOne("SELECT SUM(amount) AS n, MIN(payment_method) AS cach FROM pos_balance_transactions WHERE order_id = ? AND type = 'refund'", [m.id]);
    c.mong('huỷ đơn mua gói trả tiền mặt 300.000, đã giao 2/10 → ví khách +240.000, dòng sổ cách huy_tien_mat', hm.status === 200 && Number(hg?.n) === gia * 8 / 10 && hg?.cach === 'huy_tien_mat',
      `${c.ma(hm)} ${JSON.stringify(hg)}`);
    // Gói chưa lấy lượt nào (lượt duy nhất đã huỷ, đơn lấy còn trỏ gói) → xoá như cũ, đơn lấy thôi trỏ gói.
    const m2 = await c.taoDon('KB23 mua gói chưa lấy', { ...kh, items: [c.monKhongSx], package_buy: { package_id: c.goiId, total_qty: 5, pkg_qty: 1 }, payment_method: 'cash', cash_amount: gia + 10000 });
    const g2 = await c.so('SELECT id FROM pos_customer_packages WHERE order_id = ?', [m2.id]);
    const z3 = await c.goi('chu', 'POST', '/orders', { ...kh, items: [tuGoi], customer_package_id: g2, payment_method: 'cash', cash_amount: 0 });
    const hz = await c.goi('chu', 'PUT', `/orders/${z3.order?.id}/cancel`, { reason: 'giả lập' }), truocTro = await tro(g2), x2 = await xoa(m2.id);
    c.mong('mua gói, lấy 1 rồi huỷ lượt lấy, chủ xoá đơn mua → 200, gói bị xoá, đơn lấy còn lại không trỏ gói', z3.status === 200 && hz.status === 200 && truocTro === 1 && x2.status === 200 && await con(g2) === 0 && await tro(g2) === 0,
      `${c.ma(z3)} / ${c.ma(hz)} / ${c.ma(x2)} · trỏ ${truocTro} → ${await tro(g2)} · gói còn ${await con(g2)}`);
  } },
  // KHO-3a (D4): SX đã ngắt — KB24 / KB25 cũ ("SX lỗi → nợ kho", "đẩy sổ nợ") thay bằng luật bán theo kho POS (chủ quán 17.11 18:47).
  { ten: 'kho POS: làm sẵn hết lô bị chặn, huỷ trả kho; món chưa công thức bị chặn', chay: async (c) => {
    const nl = await c.db.queryOne("SELECT id FROM kho_nguyen_lieu WHERE ten_chuan = 'nl thử'");
    const tao = async (name) => (await c.goi('chu', 'POST', '/products', { name, category: 'juice', price: 10000, unit: 'ly' })).product?.id;
    const ls = await tao('KB24 làm sẵn'), chua = await tao('KB24 chưa công thức');
    const ct = await c.goi('chu', 'PUT', `/kho/san-pham/${ls}`, { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: nl?.id, luong: 0.001 }] });
    // KHO-GON-2 Q1 (chủ quán duyệt 29.11): pha chế thiếu nguyên liệu bị chặn — nhận hàng NL thử (đường thật, cộng ngay) vừa đủ 2 phần trước khi pha.
    // NL thử đang âm (bộ dựng món thử trừ khi kho rỗng) → nhận phần âm + 0.002; sau pha tồn về 0. Lô nhận mang hạn ĐÃ QUA: tồn đủ (Q1 cho pha),
    // nhưng không lô nào dùng được — KB25 vẫn đúng thế giới cũ (thiếu, bán khi bật "cho bán khi thiếu" ghi dòng không lô).
    const tonNL = Number(((await c.goi('chu', 'GET', '/kho/ton')).nguyen_lieu || []).find((x) => Number(x.id) === Number(nl?.id))?.ton ?? 0);   // số tồn của máy chủ, không chép công thức
    const pn = await c.goi('chu', 'POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nl?.id, luong: Math.max(0, -tonNL) + 0.002, han_dung: '2020-01-01' }] });
    const px = await c.goi('chu', 'POST', '/kho/phieu-xuat', { mon: [{ san_pham_id: ls, so_phan: 2 }] });   // pha chế 2 phần → một lô 2
    const ban = (id, sl) => c.goi('chu', 'POST', '/orders', { items: [{ product_id: id, quantity: sl }], payment_method: 'cash', cash_amount: 10000 * sl });
    const a = await ban(ls, 2), het = await ban(ls, 1), cct = await ban(chua, 1);
    const h = await c.goi('chu', 'PUT', `/orders/${a.order?.id}/cancel`, { reason: 'giả lập' });
    const lai = await ban(ls, 2);
    c.mong('lô 2: bán 2 → 200; bán thêm 1 → 400 HET_HANG; món chưa công thức → 400 CHUA_CO_CONG_THUC; huỷ đơn → trả kho, bán lại 2 → 200',
      ct.status === 200 && pn.status === 200 && px.status === 200 && a.status === 200 && het.status === 400 && het.code === 'HET_HANG' && cct.status === 400
      && cct.code === 'CHUA_CO_CONG_THUC' && h.status === 200 && lai.status === 200, [ct, pn, px, a, het, cct, h, lai].map((r) => c.ma(r)).join(' / '));
  } },
  { ten: 'kho POS: pha tại chỗ thiếu nguyên liệu — TẮT chặn, chủ quán BẬT "cho bán khi thiếu" thì bán, ghi âm', chay: async (c) => {
    const nl = await c.db.queryOne("SELECT id FROM kho_nguyen_lieu WHERE ten_chuan = 'nl thử'");   // tồn âm: pha chế lô món thử đã trừ, chưa nhập
    const id = (await c.goi('chu', 'POST', '/products', { name: 'KB25 pha tại chỗ', category: 'juice', price: 10000, unit: 'ly' })).product?.id;
    const than = (bat) => ({ kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nl?.id, luong: 1 }], ...(bat === undefined ? {} : { cho_ban_thieu: bat }) });
    await c.goi('chu', 'PUT', `/kho/san-pham/${id}`, than());
    const ban = () => c.goi('chu', 'POST', '/orders', { items: [{ product_id: id, quantity: 1 }], payment_method: 'cash', cash_amount: 10000 });
    const tat = await ban();
    const nvBat = await c.goi('nv', 'PUT', `/kho/san-pham/${id}`, than(1));
    const bat = await c.goi('chu', 'PUT', `/kho/san-pham/${id}`, than(1));
    const b = await ban();
    const am = await c.so(`SELECT COUNT(*) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id WHERE p.don_hang_id = ? AND p.su_co = 'ban_hang'
      AND d.nguyen_lieu_id = ? AND d.lo_id IS NULL AND d.so_luong < 0`, [b.order?.id || 0, nl?.id || 0]);
    c.mong('mặc định TẮT: thiếu nguyên liệu → 400 THIEU_NGUYEN_LIEU; nhân viên bật → 403; chủ quán bật → bán 200, phiếu bán ghi âm (dòng không lô)',
      tat.status === 400 && tat.code === 'THIEU_NGUYEN_LIEU' && nvBat.status === 403 && bat.status === 200 && b.status === 200 && am === 1,
      `${c.ma(tat)} / ${c.ma(nvBat)} / ${c.ma(bat)} / ${c.ma(b)} · dòng âm ${am}`);
  } },
  { ten: 'đối soát ví khách chưa có ví; giao tay từ gói (/deliver) đã bỏ', chay: async (c) => {
    const coVi = await c.so('SELECT COUNT(*) FROM pos_wallets WHERE phone = ?', [KH.no]);
    const ds = await c.goi('chu', 'POST', `/wallets/${KH.no}/reconcile`, {});
    const vi = await c.db.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [KH.no]);
    // DOISOAT-XULY-1 (P25, chủ quán Q4): khách chưa có ví, sổ ví 0 → không đẻ ví 0đ.
    c.mong('đối soát khách nợ CHƯA có ví → 200, KHÔNG tạo ví (P25)', coVi === 0 && ds.status === 200 && ds.balance_before === null
      && ds.balance_after === null && !vi, `có ví trước: ${coVi} · ${c.ma(ds)} · ví ${JSON.stringify(vi)} · sổ ${ds.ledger_sum}`);
    const g = c.goiCoSan;
    const giao = () => c.so('SELECT delivered_qty FROM pos_customer_packages WHERE id = ?', [g]);
    const truoc = await giao();
    // P26c (A4): /deliver đã bỏ — gọi trả 404, gói không đổi. (Còn đếm vào sổ quầy nếu 200 để I14 bắt được route sống lại.)
    const gt = await c.goi('nv', 'PUT', `/packages/customer-packages/${g}/deliver`, { delivered_qty: 1 });
    if (gt.status === 200) c.soQuay.giaoGoi.set(g, (c.soQuay.giaoGoi.get(g) || 0) + 1);
    c.mong('giao tay 1 ly từ gói (/deliver) → 404, gói không đổi', gt.status === 404 && await giao() === truoc, `${c.ma(gt)} · ${truoc} → ${await giao()}`);
  } },
  // KHO-3a: KB27 cũ ("SX lỗi: bán rồi chủ xoá đơn → nợ kho out + in") thay bằng: xoá đơn trả kho POS đúng lô (kho ròng 0).
  { ten: 'kho POS: bán rồi chủ xoá đơn → trả kho đúng lô', chay: async (c) => {
    const tonMon = () => c.so(`SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
      WHERE d.san_pham_id = ? AND p.trang_thai = 'da_duyet' AND p.loai <> 'DH'`, [c.sp[2].id]);
    const t0 = await tonMon();
    const d = await c.taoDon('KB27', { customer_phone: KH.moi, customer_name: 'Khách mới', items: [c.mon(2)], payment_method: 'cash', cash_amount: 30000 });
    const t1 = await tonMon();
    const x = await c.goi('chu', 'DELETE', `/orders/${d.id}`);
    const t2 = await tonMon();
    c.mong('bán 1 → kho −1; chủ xoá đơn → 200, kho về đúng như trước (phiếu bán → huy)', t1 === t0 - 1 && x.status === 200 && t2 === t0,
      `${t0} → ${t1} → ${t2} · ${c.ma(x)}`);
  } },
  // ── TACH-GL: hai phần LUOI-1 phải bỏ vì thời gian (Phát hiện 13, 14) — thêm lại sau khi chia lượt. ──
  { ten: 'tiền mặt rồi đổi sang chuyển khoản (bị chặn)', chay: async (c) => {
    const d = await c.taoDon('KB28', { items: [c.mon(2)], payment_method: 'cash', cash_amount: 30000 });
    const r = await c.doi(d.id, 'transfer', 'khách chuyển khoản lại');
    const sau = await c.db.queryOne('SELECT cash_amount, transfer_amount FROM pos_orders WHERE id = ?', [d.id]);
    c.mong('đơn tiền mặt 30.000 đổi sang chuyển khoản → 409 DOI_SANG_CK_PHAI_QUA_QR, tiền mặt 30.000 · CK 0', r.status === 409 && r.code === 'DOI_SANG_CK_PHAI_QUA_QR'
      && Number(sau?.cash_amount) === 30000 && Number(sau?.transfer_amount || 0) === 0, `${c.ma(r)} · ${JSON.stringify(sau)}`);
  } },
  // Quà % có trần: tạo bằng POST /rewards — route của màn quản trị (Settings.jsx:565), nhưng màn hình KHÔNG gửi max_discount
  // (Q1 = a, chủ quán chốt 10.10: phủ đường máy chủ qua API; màn hình thiếu ô trần = Phát hiện 1 của TACH-GL).
  { ten: 'quà % có trần: đổi điểm 2 lần, bán đơn vượt trần và dưới trần', chay: async (c) => {
    const kh = { customer_phone: sdtMoi(), customer_name: 'Khách KB29' };
    const qua = await c.goi('chu', 'POST', '/rewards', { name: 'Quà KB29', points_cost: 3, discount_type: 'percent', discount_value: 50,
      max_discount: 7000, valid_days: 30 });
    await c.taoDon('KB29 tích điểm', { ...kh, items: [c.mon(2, 2)], payment_method: 'cash', cash_amount: 60000 });
    const doi = () => c.doiQuaQuay(kh.customer_phone, qua.id);
    const d1 = await doi(), d2 = await doi();
    c.mong('tạo quà 50 % trần 7.000 → 200; tích 6 điểm, đổi 2 lần → 200, 200, còn 0 điểm', qua.status === 200 && d1.status === 200
      && d2.status === 200 && d2.data?.points_left === 0, `${c.ma(qua)} / ${c.ma(d1)} / ${c.ma(d2)} · còn ${d2.data?.points_left}`);
    const ban = async (mon, ma, tien) => {
      const b = await c.goi('nv', 'POST', '/orders', { ...kh, items: [mon], discount_code: ma, payment_method: 'cash', cash_amount: tien });
      return [b, b.order?.id ? await c.db.queryOne('SELECT total, discount_amount FROM pos_orders WHERE id = ?', [b.order.id]) : null];
    };
    const [b1, r1] = await ban(c.mon(4), d1.data?.code, 28000);
    c.mong('bán 35.000 + mã quà 50 % (17.500 VƯỢT trần) → 200, giảm đúng trần 7.000, thu 28.000', b1.status === 200
      && Number(r1?.discount_amount) === 7000 && Number(r1?.total) === 28000, `${c.ma(b1)} · ${JSON.stringify(r1)}`);
    const [b2, r2] = await ban(c.monKhongSx, d2.data?.code, 5000);
    c.mong('bán 10.000 + mã quà 50 % (5.000 DƯỚI trần) → 200, giảm 5.000, thu 5.000', b2.status === 200
      && Number(r2?.discount_amount) === 5000 && Number(r2?.total) === 5000, `${c.ma(b2)} · ${JSON.stringify(r2)}`);
    // K3 (soát vòng 1): ngưỡng trần ±1đ — quà 50 % trần 7.499 / 7.501, đơn 15.000 (50 % = 7.500): NGAY TRÊN trần → giảm 7.499;
    // NGAY DƯỚI trần → giảm 7.500. Bắt đột biến dời ngưỡng `> max_discount ± n` (orders.js:621). Tích thêm 6 điểm (còn 2 + 6 = 8).
    await c.taoDon('KB29 tích thêm', { ...kh, items: [c.mon(2, 2)], payment_method: 'cash', cash_amount: 60000 });
    const quaTran = (tran) => c.goi('chu', 'POST', '/rewards', { name: `Quà KB29 trần ${tran}`, points_cost: 3, discount_type: 'percent',
      discount_value: 50, max_discount: tran, valid_days: 30 });
    const doiQua = (q) => c.doiQuaQuay(kh.customer_phone, q.id);
    const q3 = await quaTran(7499), q4 = await quaTran(7501);
    const d3 = await doiQua(q3), d4 = await doiQua(q4);
    const [b3, r3] = await ban(c.mon(3), d3.data?.code, 7501);
    c.mong('quà trần 7.499: tạo + đổi 200; bán 15.000 (7.500 NGAY TRÊN trần 1đ) → 200, giảm 7.499, thu 7.501', q3.status === 200
      && d3.status === 200 && b3.status === 200 && Number(r3?.discount_amount) === 7499 && Number(r3?.total) === 7501,
    `${c.ma(q3)} / ${c.ma(d3)} / ${c.ma(b3)} · ${JSON.stringify(r3)}`);
    const [b4, r4] = await ban(c.mon(3), d4.data?.code, 7500);
    c.mong('quà trần 7.501: tạo + đổi 200; bán 15.000 (7.500 NGAY DƯỚI trần 1đ) → 200, giảm 7.500, thu 7.500', q4.status === 200
      && d4.status === 200 && b4.status === 200 && Number(r4?.discount_amount) === 7500 && Number(r4?.total) === 7500,
    `${c.ma(q4)} / ${c.ma(d4)} / ${c.ma(b4)} · ${JSON.stringify(r4)}`);
  } },
  // ── P26c: lỗ tiền / gói / kho còn lại (viec/P26c). Mỗi kịch bản tự dựng dữ liệu. Số tiền theo ví dụ của phiếu. ──
  { ten: 'gói (P26c): hoàn giá trị còn lại vào ví (Q4, H2), lấy quá lượt theo số lượng (A2), vừa mua vừa lấy (A3)', chay: async (c) => {
    const kh = { customer_phone: sdtMoi(), customer_name: 'Khách KB30' };
    const goi10 = Number((await c.db.run(`INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active)
      VALUES ('GOI_KB30', 'Gói 10 lượt', 300000, 'ly', 10, 1)`)).lastInsertRowid);
    await c.nap(kh.customer_phone, 100000);
    const m = await c.taoDon('KB30 mua gói ví + tiền mặt', { ...kh, items: [], package_buy: { package_id: goi10, total_qty: 99, pkg_qty: 1 },
      payment_method: 'cash', cash_amount: 200000, balance_amount: 100000 });
    const g = await c.so('SELECT id FROM pos_customer_packages WHERE order_id = ?', [m.id]);
    const luot = await c.so('SELECT total_qty FROM pos_customer_packages WHERE id = ?', [g]);
    const lay = (sl) => c.goi('chu', 'POST', '/orders', { ...kh, items: [c.mon(0, sl, true)], customer_package_id: g, payment_method: 'cash', cash_amount: 0 });
    const l1 = await lay(4);
    c.mong('màn hình gửi 99 lượt → gói khách 10 lượt (gói đã cài); lấy 4 → 200', luot === 10 && l1.status === 200, `${luot} lượt · ${c.ma(l1)}`);
    const a3 = await c.goi('chu', 'POST', '/orders', { ...kh, items: [c.mon(0, 1, true)], customer_package_id: g,
      package_buy: { package_id: goi10, total_qty: 10, pkg_qty: 1 }, payment_method: 'cash', cash_amount: 300000 });
    c.mong('một đơn vừa mua gói mới vừa lấy gói cũ → 400 GOI_MUA_VA_LAY_CUNG_DON, gói cũ vẫn giao 4', a3.status === 400
      && a3.code === 'GOI_MUA_VA_LAY_CUNG_DON' && await c.so('SELECT delivered_qty FROM pos_customer_packages WHERE id = ?', [g]) === 4, c.ma(a3));
    const v = await c.vi(kh.customer_phone);
    const nv = await c.goi('nv', 'PUT', `/orders/${m.id}/cancel`, { reason: 'giả lập' });
    const h = await c.goi('chu', 'PUT', `/orders/${m.id}/cancel`, { reason: 'giả lập' });
    c.mong('gói 300.000 trả ví 100.000 + tiền mặt 200.000, lấy 4: nhân viên huỷ → 403; chủ huỷ → 200, ví +180.000', nv.status === 403
      && h.status === 200 && await c.vi(kh.customer_phone) === v + 180000, `${c.ma(nv)} / ${c.ma(h)} · ví ${v} → ${await c.vi(kh.customer_phone)}`);
    const m2 = await c.taoDon('KB30 mua gói 2', { ...kh, items: [c.mon(0, 9, true)], package_buy: { package_id: goi10, total_qty: 10, pkg_qty: 1 },
      payment_method: 'cash', cash_amount: 300000 });
    const g2 = await c.so('SELECT id FROM pos_customer_packages WHERE order_id = ?', [m2.id]);
    const lay2 = (sl) => c.goi('chu', 'POST', '/orders', { ...kh, items: [c.mon(1, sl, true)], customer_package_id: g2, payment_method: 'cash', cash_amount: 0 });
    // Hai quầy chồng nhau: thu_P26c A2c (giả lập chồng hai đơn thì trùng mã đơn — P26b Phát hiện 10, việc P26d).
    const r1 = await lay2(2), r2 = await lay2(1);
    c.mong('gói còn 1 lượt (9/10): lấy 2 → 400 GOI_HET_LUOT; lấy 1 → 200, giao 10', r1.status === 400 && r1.code === 'GOI_HET_LUOT' && r2.status === 200
      && await c.so('SELECT delivered_qty FROM pos_customer_packages WHERE id = ?', [g2]) === 10, `${c.ma(r1)} / ${c.ma(r2)}`);
  } },
  { ten: 'báo sự cố (P26c): trần theo số đã trả, phải có số, đơn nợ, hoàn kho đơn đã huỷ, đền rồi huỷ', chay: async (c) => {
    const S = sdtMoi();
    await c.db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, is_active)
      VALUES ('KB31_GIAM20K', 'fixed', 20000, 0, 0, 0, 0, 1)`);
    await c.nap(S, 80000);
    const d = await c.taoDon('KB31 giảm đơn', { customer_phone: S, customer_name: 'Khách KB31', items: [c.mon(0, 2), c.mon(1)],
      discount_code: 'KB31_GIAM20K', payment_method: 'balance', balance_amount: 50000 });
    // 2 × 25.000 + 20.000 = 70.000, giảm 20.000 → trả 50.000; dòng 2 × 25.000 đã trả floor(50.000 × 50/70) = 35.714.
    const vuot = await c.baoHong(d.id, { product_code: c.sp[0].code, quantity: 2, action: 'refund', refund_amount: 35715 });
    const khong = await c.baoHong(d.id, { product_code: c.sp[0].code, quantity: 1, action: 'refund', refund_amount: 0 });
    const den = await c.baoHong(d.id, { product_code: c.sp[0].code, quantity: 1, action: 'refund', refund_amount: 10000 });
    c.mong('đơn giảm 20.000: đền 35.715 (vượt số đã trả 35.714) → 400 VUOT_GIA; đền 0 → 400; đền 10.000 → 200', vuot.status === 400
      && vuot.code === 'VUOT_GIA' && khong.status === 400 && den.status === 200, `${c.ma(vuot)} / ${c.ma(khong)} / ${c.ma(den)}`);
    const v = await c.vi(S);
    const h = await c.huy(d.id);
    c.mong('đơn trả ví 50.000 đã đền 10.000 → huỷ: ví +40.000 (tổng nhận ≤ đã trả)', h.status === 200 && await c.vi(S) === v + 40000,
      `${c.ma(h)} · ví ${v} → ${await c.vi(S)}`);
    const k = await c.baoHong(d.id, { product_code: c.sp[1].code, quantity: 1, action: 'return_stock', return_to_stock: true });
    c.mong('hoàn kho SX (KHO-3a: đã bỏ) trên đơn đã huỷ → 400 HOAN_KHO_SX_DA_BO', k.status === 400 && k.code === 'HOAN_KHO_SX_DA_BO', c.ma(k));
    // DIEM-THAT-1: có tiền mặt 10.000 lúc tạo — đơn chưa thu đủ mà cộng điểm (đột biến M15) thì có điểm sai để I8 bắt.
    const n = await c.taoDon('KB31 nợ', { customer_phone: S, customer_name: 'Khách KB31', items: [c.mon(3)], payment_method: 'cash',
      cash_amount: 10000, debt_amount: 5000 });
    const dn = await c.baoHong(n.id, { product_code: c.sp[3].code, quantity: 1, action: 'refund', refund_amount: 5000 });
    c.mong('đơn chưa thu → hoàn tiền 400 DON_CHUA_THU', dn.status === 400 && dn.code === 'DON_CHUA_THU', c.ma(dn));
  } },
  { ten: 'xoá / huỷ / duyệt (P26c): trả lượt mã, total_spent, xoá đơn mua thẻ + đơn có mã bill', chay: async (c) => {
    const S = sdtMoi();
    await c.nap(S, 200000);
    await c.db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, is_active)
      VALUES ('KB32_1LUOT', 'fixed', 5000, 0, 0, 1, 0, 1)`);
    const dung = (ten) => c.taoDon(ten, { customer_phone: S, customer_name: 'Khách KB32', items: [c.mon(0)], discount_code: 'KB32_1LUOT',
      payment_method: 'balance', balance_amount: 20000 });
    const d1 = await dung('KB32 dùng mã');
    const y = await c.yeuCau(d1.id);
    const tieu = () => c.so('SELECT total_spent FROM pos_wallets WHERE phone = ?', [S]);
    const t = await tieu();
    const r = await c.duyet(y.refund_id);
    const t2 = await tieu();
    const d2 = await dung('KB32 dùng lại mã');
    c.mong('mã 1 lượt: duyệt hoàn đơn → total_spent −20.000, mã trả lượt, đơn mới dùng lại được (giảm 5.000)', r.status === 200
      && t2 === t - 20000 && Number(d2.discount_amount) === 5000, `${c.ma(r)} · tổng chi ${t} → ${t2} · giảm ${d2.discount_amount}`);
    await c.db.run("UPDATE pos_membership_tiers SET goi = json_array(json_object('so_thang', 3, 'gia', CAST(card_price AS INTEGER), 'bat', json('true')))");   // HANG-1: mua thẻ theo GÓI — gói 3 tháng giá = giá thẻ cũ
    const hang = await c.db.queryOne('SELECT id, card_price FROM pos_membership_tiers WHERE is_active = 1 ORDER BY sort_order, id LIMIT 1');
    const the = await c.taoDon('KB32 mua thẻ', { customer_phone: sdtMoi(), customer_name: 'Khách KB32b', items: [], membership_buy: { tier_id: hang.id, so_thang: 3 },
      payment_method: 'cash', cash_amount: Number(hang.card_price) });
    const xt = await c.goi('chu', 'DELETE', `/orders/${the.id}`);
    c.mong('chủ xoá đơn mua thẻ → 200, không còn dòng mua thẻ', xt.status === 200
      && await c.so('SELECT COUNT(*) FROM pos_membership_purchases WHERE order_id = ?', [the.id]) === 0, c.ma(xt));
    // Món KHÔNG mã SX: I7 coi vân tay kho của đơn đã xoá là lạ (đơn không còn để đối chiếu) — như KB23.
    const bill = await c.taoDon('KB32 có mã bill', { items: [c.monKhongSx], payment_method: 'cash', cash_amount: 10000 });
    const xb = await c.goi('chu', 'DELETE', `/orders/${bill.id}`);
    c.mong('đơn khách lẻ có mã bill chưa dùng → chủ xoá → 200, mã bill bị xoá theo', !!bill.ma && xb.status === 200
      && await c.so('SELECT COUNT(*) FROM pos_signup_codes WHERE code = ?', [bill.ma]) === 0, `${bill.ma} · ${c.ma(xb)}`);
  } },
  { ten: 'UUDAI-1: khách hạng + mã, tắt "dùng chung với giá hạng" → máy chọn hạng, mã KHÔNG tiêu (I13 qua nhánh chọn hạng)', chay: async (c) => {
    const S = sdtMoi();
    await c.db.run("UPDATE pos_membership_tiers SET goi = json_array(json_object('so_thang', 3, 'gia', CAST(card_price AS INTEGER), 'bat', json('true')))");   // HANG-1: mua thẻ theo GÓI — gói 3 tháng giá = giá thẻ cũ
    const hang = await c.db.queryOne('SELECT id, card_price FROM pos_membership_tiers WHERE is_active = 1 AND discount_percent > 0 ORDER BY sort_order, id LIMIT 1');
    await c.taoDon('KB33 mua thẻ', { customer_phone: S, customer_name: 'Khách KB33', items: [], membership_buy: { tier_id: hang.id, so_thang: 3 },
      payment_method: 'cash', cash_amount: Number(hang.card_price) });
    await c.db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, is_active)
      VALUES ('KB33_1LUOT', 'fixed', 1, 0, 0, 1, 0, 1)`);
    const khoa = (v) => ({ settings: { uudai_chung_hang_percent: v, uudai_chung_hang_fixed: v, uudai_chung_hang_item: v } });
    const tat = await c.goi('chu', 'PUT', '/settings', khoa('0'));
    try {
      const than = { customer_phone: S, customer_name: 'Khách KB33', items: [c.mon(0, 2)], discount_code: 'KB33_1LUOT' };
      const t = await c.goi('chu', 'POST', '/orders/tinh-thu', than);
      const d = await c.taoDon('KB33 chọn hạng', { ...than, payment_method: 'cash', cash_amount: t.total });
      const dung = await c.so("SELECT used_count FROM pos_discount_codes WHERE code = 'KB33_1LUOT'");
      c.mong('mã 1đ < giá hạng → máy chọn hạng: đơn không ghi mã, có giảm hạng, mã không tiêu', tat.status === 200 && t.cach === 'hang'
        && !d.discount_code && Number(d.tier_discount) > 0 && dung === 0, `${c.ma(tat)} · ${t.cach} · mã ${d.discount_code} · hạng ${d.tier_discount} · dùng ${dung}`);
    } finally {
      await c.goi('chu', 'PUT', '/settings', khoa('1'));
    }
  } },
  { ten: 'DIEM-HESO-3: món ×2,5 + đợt nhân điểm ×1,5 → dòng ghi [1.5, 2.5], 7 điểm; đền món ×2,5 (I8 qua hệ số lẻ)', chay: async (c) => {
    const S = sdtMoi();
    const homNay = require(path.join(MAY_CHU, 'utils', 'helpers.js')).getNow().slice(0, 10);
    await c.db.run('UPDATE pos_products SET he_so_diem = 2.5 WHERE id = ?', [c.monKhongSx.product_id]);
    const dot = await c.goi('chu', 'POST', '/flash/dot', { ten: 'KB34 nhân điểm', tu_ngay: homNay, den_ngay: homNay, kenh: 'ca_hai', bat: true,
      he_so_diem: 1.5, mon: [{ product_id: c.sp[2].id }] });
    c.mong('chủ tạo đợt nhân điểm ×1,5 → 200', dot.status === 200, c.ma(dot));
    const d = await c.taoDon('KB34', { customer_phone: S, customer_name: 'Khách KB34', items: [c.mon(2), c.monKhongSx], payment_method: 'cash', cash_amount: 40000 });
    const hs = (await c.db.query('SELECT tich_diem FROM pos_order_items WHERE order_id = ? ORDER BY id', [d.id])).map((r) => Number(r.tich_diem));
    const diem = await c.so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [d.id]);
    c.mong('30.000 × 1,5 + 10.000 × 2,5 = 70.000 → 7 điểm, dòng ghi [1.5, 2.5], giá không đổi', JSON.stringify(hs) === '[1.5,2.5]' && diem === 7
      && Number(d.total) === 40000, `${JSON.stringify(hs)} · ${diem} điểm · ${d.total}`);
    const den = await c.baoHong(d.id, { product_code: 'MON_KHONG_SX', quantity: 1, action: 'refund', refund_amount: 5000 });
    c.mong('đền 5.000 trên món ×2,5 → 200', den.status === 200, c.ma(den));
  } },
  { ten: 'CT-1b: đơn chương trình ở quầy — miễn 1 món + 50 %, hết lượt theo SĐT, huỷ trả lượt (bất biến I20 · I23 chạy trên đơn này)', chay: async (c) => {
    const S = sdtMoi();
    const t = await c.goi('chu', 'POST', '/chuong-trinh', { ten: 'KB35 học sinh giỏi', loai: 'hoc_sinh_gioi', mien_so_mon: 1, mien_gia_toi_da: 30000, giam_pt: 50,
      ten_nguoi: 'Học sinh', giay_to: 'giấy khen', can_xem_giay_to: true, gioi_han_ky: 'nam', gioi_han_so: 1, mien_nhom: [], mien_mon: [], khong_thoi_han: true,
      dang_bat: false });
    const id = t.chuong_trinh?.id ?? -1;
    // P1: phải có ảnh mới bật được — cửa tải ảnh nhận byte thô (c.goi gửi JSON) → dựng sẵn dòng ảnh trong kho (dữ liệu dựng, không phải đường tiền)
    await c.db.run("INSERT INTO pos_anh_the_them (loai, ma, kieu, du_lieu, co, phien_ban, sua_luc) VALUES ('ct', ?, 'png', 'kb35', 4, 'kb35', '2026-01-01T00:00:00')", [id]);
    const bat = await c.goi('chu', 'PUT', `/chuong-trinh/${id}`, { dang_bat: true });
    c.mong('chủ tạo chương trình (tắt) → dựng ảnh → bật → 200', t.status === 200 && bat.status === 200, `${c.ma(t)} · ${c.ma(bat)}`);
    const than = { customer_phone: S, customer_name: 'Khách KB35', items: [c.mon(0), c.mon(1)], chuong_trinh_id: id, da_xem_giay_to: true,
      payment_method: 'cash', cash_amount: 10000 };
    const d = await c.taoDon('KB35', than);
    const het = await c.goi('chu', 'POST', '/orders', than);
    const huy = await c.goi('chu', 'PUT', `/orders/${d.id}/cancel`, { reason: 'giả lập' });
    const lai = await c.goi('chu', 'POST', '/orders', than);
    c.mong('25.000 miễn + 20.000 −50 % = 10.000 (giam_ct 35.000); cùng SĐT lần 2 → 400 CT_HET_LUOT; huỷ đơn → trả lượt, bán lại → 200',
      Number(d.total) === 10000 && Number(d.giam_ct) === 35000 && het.status === 400 && het.code === 'CT_HET_LUOT' && huy.status === 200 && lai.status === 200,
      `${d.total} · ${d.giam_ct} · ${c.ma(het)} · ${c.ma(huy)} · ${c.ma(lai)}`);
  } },
];

// TACH-GL — chia lượt: mỗi lượt một tiến trình, các lượt chạy CÙNG LÚC (chay.js); mỗi KB đúng một lượt (chay.js kiểm lúc chạy),
// trong lượt chạy theo số tăng. Phụ thuộc PHẢI cùng lượt, KB nhỏ trước: {1, 7, 14, 23, 27} (c.billDaThu → KH.moi đã claim), {24, 25}
// liền nhau và trước 27, {4, 8} (dòng debt_payment của KH.quen — M3 của thu_gia_lap chỉ bắt ở KB8 khi đã có). KB mới: vào lượt
// ngắn nhất trừ khi dựa vào KB khác; đổi LUOT thì chạy lại thu_gia_lap (E2) — thử trước bằng viec/TACH-GL/do_chia_e2.js. Bảng + số đo:
// viec/TACH-GL/ke_hoach.md mục 2–3.
// UUDAI-1: KB33 đổi 3 khoá cài đặt "dùng chung với giá hạng" của kho lượt 1 rồi trả về '1' ở finally — KB thêm vào lượt 1 sau này chạy sau nó.
// XOA-HOAN-1 (28.12): 95 % thời gian là trễ mô phỏng (TRE_MS mỗi câu kho), không phải CPU → 4 lượt đã lên 74–77 s, sát hạn; chia 5 lượt, mỗi lượt 50–59 s.
const LUOT = [[2, 17, 28, 30, 31, 33], [3, 10, 18, 21, 32, 34, 35], [1, 7, 14, 23, 24, 25, 27], [9, 11, 12, 13, 19, 20, 22, 29], [4, 5, 6, 8, 15, 16, 26]];

module.exports = { KICH_BAN, dungDuLieu, KH, LUOT };
