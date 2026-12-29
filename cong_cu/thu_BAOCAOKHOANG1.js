#!/usr/bin/env node
/**
 * THỬ BAOCAO-KHOANG-1 — GET /reports/daily xem được cả KHOẢNG ngày (chủ quán 27.12 "Phần này cần có chọn theo ngày").
 * BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (máy chủ cũ bỏ qua tu / den, luôn trả hôm nay).   Chạy ở GỐC kho POS:   node cong_cu/thu_BAOCAOKHOANG1.js
 * Kho TẠM + database.js thật (chỉ thay ketNoiKho — P8), gieo đơn thẳng vào kho; số mong đợi viết TAY. Phần màn (bấm nút, câu trả lời về muộn, tải hỏng): thu_GIAO3.js mục [BK].
 */
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_baocaokhoang1_')), FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_bck1_' + crypto.randomBytes(12).toString('hex');
const ra = (s) => process.stdout.write(s + '\n');
const nhatKy = []; console.log = console.error = console.warn = console.info = (...a) => nhatKy.push(a.map(String).join(' '));
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; ra(`  ✓ ${ten}`); } else { hong++; ra(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); } };
const J = (x) => String(JSON.stringify(x));
const N0 = '2026-11-30', N1 = '2026-12-01', N2 = '2026-12-02', N3 = '2026-12-03';   // khoảng thử N1–N2 (vắt qua đầu tháng); N0, N3 là hai ngày sát ngoài

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express')), jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getToday, addDaysToDateString } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  const app = express(); app.use('/api/pos/reports', require(path.join(GOC, 'server', 'routes', 'reports.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ve = jwt.sign({ userId: Number(chu.id) }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const bc = async (q = '') => { const r = await fetch(`http://127.0.0.1:${sv.address().port}/api/pos/reports/daily${q}`, { headers: { Authorization: 'Bearer ' + ve } }); return { status: r.status, j: await r.json() }; };

  let so = 0;
  const don = async (luc, t) => {
    const r = await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, discount, total, shipping_fee, payment_method, cash_amount, transfer_amount, balance_amount, san_tra,
      status, payment_status, customer_package_id, created_at, cancelled_at) VALUES (?, '0900000001', 'Khách thử', ?, ?, ?, ?, 'cash', ?, ?, 0, ?, ?, 'paid', ?, ?, ?)`,
    [`BCK-${++so}`, t.tong + (t.giam || 0) - (t.ship || 0), t.giam || 0, t.tong, t.ship || 0, t.tm || 0, t.ck || 0, t.san || 0, t.tt || 'completed', t.goi || null, luc, t.huy || null]);
    const id = Number(r.lastInsertRowid);
    for (const [mon, sl, gia] of t.dong || []) await db.run('INSERT INTO pos_order_items (order_id, product_id, product_name, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?)', [id, mon, `Món ${mon}`, sl, gia, sl * gia]);
    return id;
  };
  const hoan = (id, yc, ban, tien, luc) => db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc) VALUES (?, ?, ?, ?, '0900000001', ?, 'tien_mat', 'admin', ?)`, [id, yc, `BCK-H${yc}`, ban, tien, luc]);
  const nap = (luc, tien, loai = 'topup') => db.run("INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, payment_method, created_at) VALUES ('0900000001', 'Khách thử', ?, ?, 'cash', ?)", [loai, tien, luc]);

  const o0 = await don(`${N0}T23:59:59`, { tong: 10000, tm: 10000, dong: [[901, 1, 10000]] });                       // NGOÀI: giây cuối ngày trước
  await don(`${N1}T00:00:00`, { tong: 55000, giam: 5000, tm: 55000, dong: [[901, 2, 30000]] });                        // giây đầu của khoảng
  await don(`${N1}T12:00:00`, { tong: 150000, ck: 150000, tt: 'cancelled', huy: `${N1}T12:30:00`, dong: [[902, 5, 30000]] });                 // đơn huỷ, đã trả lại tiền: chỉ đếm
  const o3 = await don(`${N1}T13:00:00`, { tong: 30000, tm: 30000, tt: 'refunded', dong: [[902, 1, 30000]] });         // bán N1, hoàn N2
  await don(`${N2}T09:00:00`, { tong: 90000, ship: 16000, ck: 90000, dong: [[902, 2, 37000]] });
  await don(`${N2}T10:00:00`, { tong: 0, goi: 77, dong: [[901, 1, 0]] });                                              // giao từ gói 0đ
  await don(`${N2}T23:59:59`, { tong: 25000, san: 25000, dong: [[901, 1, 25000]] });                                   // giây cuối của khoảng, đơn sàn
  await don(`${N3}T00:00:00`, { tong: 7000, tm: 7000, dong: [[901, 7, 1000]] });                                       // NGOÀI: giây đầu ngày sau
  await hoan(o3, 1, N1, 30000, `${N2}T15:00:00`); await hoan(o0, 2, N0, 4000, `${N3}T08:00:00`);                       // khoản hoàn thứ hai NGOÀI khoảng
  await nap(`${N1}T08:00:00`, 100000); await nap(`${N2}T08:00:00`, 50000); await nap(`${N3}T08:00:00`, 1000); await nap(`${N0}T08:00:00`, 2000);
  await nap(`${N2}T16:00:00`, 6000, 'refund');
  const goi = Number((await db.run("INSERT INTO pos_packages (code, name, price) VALUES ('BCK-G', 'Gói thử', 100000)")).lastInsertRowid);
  for (const luc of [`${N0}T10:00:00`, `${N1}T10:00:00`, `${N2}T10:00:00`, `${N2}T11:00:00`, `${N3}T10:00:00`])
    await db.run("INSERT INTO pos_customer_packages (customer_phone, package_id, total_qty, created_at) VALUES ('0900000001', ?, 5, ?)", [goi, luc]);
  await don(`${getToday()}T06:00:00`, { tong: 11000, tm: 11000, dong: [[901, 1, 11000]] });

  ra('\n[A] Khoảng hai ngày = số tính TAY');
  const r = await bc(`?tu=${N1}&den=${N2}`), b = r.j, s = b.order_stats || {};
  k('A1 trả đúng khoảng { tu, den }', r.status === 200 && b.tu === N1 && b.den === N2, J([r.status, b.tu, b.den, b.date]));
  k('A2 số đơn: 5 đơn (3 xong · 2 huỷ / hoàn) — đơn 0đ giao từ gói không đếm, đơn 23:59:59 hôm trước và 00:00:00 hôm sau KHÔNG lọt vào', s.total_orders === 5 && s.completed_orders === 3 && s.cancelled_orders === 2, J(s));
  k('A3 doanh thu 200.000 (55 + 30 + 90 + 25) · hoàn 30.000 · thuần 170.000', s.total_revenue === 200000 && b.hoan_tra?.tong === 30000 && b.doanh_thu_thuan === 170000, J([s.total_revenue, b.hoan_tra, b.doanh_thu_thuan]));
  k('A4 cách trả: tiền mặt 85.000 · chuyển khoản 90.000 · sàn 25.000, cộng lại = doanh thu', s.cash_revenue === 85000 && s.transfer_revenue === 90000 && s.san_revenue === 25000, J(s));
  k('A5 giảm 5.000 · phí ship 16.000', s.total_discount === 5000 && s.total_shipping === 16000, J(s));
  k('A6 thực thu 295.000 = tiền mặt 55 + 30 − hoàn 30 + nạp 150 · chuyển khoản 90 (tiền thật vào quán, như Đối soát)', b.thuc_thu === 295000, J(b.thuc_thu));
  k('A7 khách nạp 150.000 (2 lần) · hoàn vào tài khoản 6.000', b.balance_stats?.total_topup === 150000 && b.balance_stats?.topup_count === 2 && b.balance_stats?.total_refund === 6000, J(b.balance_stats));
  k('A8 gói bán 3 · giao từ gói 1', b.package_stats?.pkg_sold === 3 && b.package_stats?.pkg_deliveries === 1, J(b.package_stats));
  const top = (b.top_products || []).map((x) => [x.product_name, Number(x.total_quantity), Number(x.total_revenue)]);
  k('A9 bán chạy cộng cả hai ngày: món 901 = 3 ly 85.000 · món 902 = 3 ly 104.000', J([...top].sort()) === J([['Món 901', 3, 85000], ['Món 902', 3, 104000]]), J(top));
  k('A10 khoản hoàn ghi ngày bán N1, giờ hoàn N2', b.hoan_tra?.dong?.length === 1 && b.hoan_tra.dong[0].ngay_ban === N1 && String(b.hoan_tra.dong[0].luc).startsWith(N2), J(b.hoan_tra));
  k('A11 cả khoảng thì không kèm danh sách đơn (đọc nhẹ — xem ở màn Đơn)', r.status === 200 && b.tu === N1 && !('orders' in b), J(Object.keys(b)));

  ra('\n[B] Cộng từng ngày = cả khoảng');
  const phang = (x) => { const o = { thuc_thu: x.thuc_thu, thuan: x.doanh_thu_thuan, hoan: x.hoan_tra.tong }; for (const n of ['order_stats', 'package_stats', 'balance_stats']) for (const [c, v] of Object.entries(x[n])) o[`${n}.${c}`] = Number(v) || 0; return o; };
  const cong = (ds) => ds.reduce((t, x) => { for (const c of Object.keys(x)) t[c] = (t[c] || 0) + x[c]; return t; }, {});
  const ngay = {}; for (const n of [N0, N1, N2, N3]) ngay[n] = phang((await bc(`?tu=${n}&den=${n}`)).j);
  k('B1 mọi ô số (doanh thu, cách trả, số đơn, nạp, gói, thực thu, hoàn): N1 + N2 = khoảng N1–N2', J(cong([ngay[N1], ngay[N2]])) === J(phang(b)), J([cong([ngay[N1], ngay[N2]]), phang(b)]));
  const bon = (await bc(`?tu=${N0}&den=${N3}`)).j;
  k('B2 bốn ngày cộng lại = khoảng N0–N3, và khác khoảng N1–N2', J(cong(Object.values(ngay))) === J(phang(bon)) && bon.thuc_thu !== b.thuc_thu, J([cong(Object.values(ngay)), phang(bon)]));

  k('B3 khoản hoàn nằm ở NGÀY HOÀN: riêng N1 (ngày bán) hoàn 0, riêng N2 hoàn 30.000', ngay[N1].hoan === 0 && ngay[N2].hoan === 30000, J([ngay[N1].hoan, ngay[N2].hoan]));
  ra('\n[C] Cách gọi cũ y nguyên');
  const cu = (await bc(`?date=${N2}`)).j, moi = (await bc(`?tu=${N2}&den=${N2}`)).j;
  const { tu: t1, den: d1, ...so1 } = moi, { tu: t2, den: d2, ...so2 } = (await bc(`?tu=${N2}`)).j;
  k('C1 ?date=… = một ngày: ba cách gọi (date · tu = den · chỉ tu) ra cùng số', [t1, d1, t2, d2].every((x) => x === N2) && J(cu) === J(so1) && J(cu) === J(so2) && cu.order_stats.total_revenue === 115000, J([t1, d1, t2, d2, cu.thuc_thu, moi.thuc_thu]));
  k('C1b cách gọi cũ không thêm trường nào (cong_cu/khop xếp loại TỪNG trường)', J(Object.keys(cu)) === J(['date', 'thuc_thu', 'order_stats', 'hoan_tra', 'doanh_thu_thuan', 'package_stats', 'balance_stats', 'top_products', 'orders']), J(Object.keys(cu)));
  k('C2 một ngày vẫn kèm danh sách đơn của đúng ngày (3 đơn), trường date giữ nguyên', cu.date === N2 && cu.orders?.length === 3 && cu.orders.every((o) => o.created_at.startsWith(N2)), J([cu.date, cu.orders?.length]));
  const hn = (await bc()).j;
  k('C3 không gửi gì = hôm nay (giờ VN)', hn.date === getToday() && hn.order_stats.total_revenue === 11000, J([hn.date, hn.order_stats?.total_revenue]));

  ra('\n[D] Ngày sai → từ chối rõ, không trả số');
  for (const [ten, q] of [['từ > đến', `?tu=${N2}&den=${N1}`], ['không phải ngày', '?tu=abc&den=abc'], ['ngày không có thật 31/11', '?tu=2026-11-31&den=2026-12-02'], ['ngày cũ sai dạng', '?date=02/12/2026']]) {
    const x = await bc(q); k(`D1 ${ten} → 400 DOI_SOAT_KY_SAI`, x.status === 400 && x.j.code === 'DOI_SOAT_KY_SAI', J([x.status, x.j.code])); }
  const d366 = await bc(`?tu=${addDaysToDateString(N2, -365)}&den=${N2}`), d367 = await bc(`?tu=${addDaysToDateString(N2, -366)}&den=${N2}`);
  k('D2 đúng 366 ngày → xem được', d366.status === 200 && d366.j.tu === '2025-12-02', J([d366.status, d366.j.tu]));
  k('D3 367 ngày → 400 BAO_CAO_SAI, lời nói rõ "tối đa 366 ngày"', d367.status === 400 && d367.j.code === 'BAO_CAO_SAI' && /tối đa 366 ngày/.test(d367.j.error), J([d367.status, d367.j.error]));
  sv.close();
}
main().catch((e) => k('bài chạy được tới cuối', false, e.stack)).finally(() => { ra(`\nBAOCAO-KHOANG-1: ${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); });
