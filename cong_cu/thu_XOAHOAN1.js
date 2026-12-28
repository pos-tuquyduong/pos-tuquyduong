#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ XOA-HOAN-1 — đơn đã hoàn tiền cho khách (hoàn có duyệt · tiền mặt lúc huỷ · cộng vào ví) thì không xoá hẳn; đơn chưa hoàn, đơn thử: như cũ.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_XOAHOAN1.js [--may-chu <thư mục server>] (đột biến: viec/XOA-HOAN-1/dot_bien.py)
 *  Khuôn thu_HUY1.js: máy chủ + libsql thật trên kho TẠM. Số mong viết tay theo giá cài sẵn.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const { donCu, laDonCu } = require('./gia_lap/donCu');   // BO-MAN-CU-1: dựng đơn cũ (ví / CK / nợ / gói) bằng thân taoDonGoc
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_xoahoan1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: {
    laMayThu: () => true,
    cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }),
    diaChiSX: () => '',
    FILE_THU: FILE_KHO,
  },
};
process.env.JWT_SECRET = 'thu_xoahoan1_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);   // KHO-3a (Câu 1): món thử có công thức + lô — bán trừ kho POS
  const { getNow, addDaysToDateString } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));

  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const traKho = [];
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: async (...a) => { traKho.push(a); return { ok: true }; }, callSxApi: sxGia };

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'refunds', 'damages']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const batBien = require(path.join(MAY_CHU, '..', 'cong_cu', 'gia_lap', 'bat_bien.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const donApp = require(path.join(MAY_CHU, 'utils', 'donApp.js'));
  noiLai();

  const mot = async (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const tk = {};
  tk.owner = jwt.sign({ userId: (await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  for (const v of ['manager', 'staff']) {
    const id = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['h1_' + v, 'h1_' + v, v])).lastInsertRowid);
    tk[v] = jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  }
  const goi = async (method, url, body, the = tk.owner) => {
    // BO-MAN-CU-1: đơn ví / mẹ / CK / nợ / gói = ĐƠN CŨ (đường thẳng nay chặn) → dựng bằng thân taoDonGoc, như dữ liệu đang có trên quầy.
    if (method === 'POST' && url === '/orders' && laDonCu(body)) return donCu(MAY_CHU, body).then((x) => ({ ...x.body, status: x.status }));
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + the } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['thanh_toan_payos_bat_buoc', '0']]) await datCaiDat(key, v);

  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 3');
  const GIA = [25000, 20000, 50000];
  for (const [i, g] of GIA.entries()) await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, sp[i].id]);
  const mon = (i, sl = 1) => ({ product_id: sp[i].id, sx_product_type: sp[i].sx_product_type, sx_product_id: sp[i].sx_product_id, quantity: sl });
  let soSdt = 0;
  const sdtMoi = () => '0937' + String(500000 + (++soSdt));
  const ban = async (body) => {
    const r = await goi('POST', '/orders', { customer_name: 'Khách HUY1', ...body });
    if (r.status !== 200) throw new Error('không tạo được đơn: ' + moTa(r));
    return r.order;
  };
  const khach = (sdt) => (sdt ? { customer_phone: sdt } : {});
  const tienMat = (sdt, i = 0) => ban({ ...khach(sdt), items: [mon(i)], payment_method: 'cash', cash_amount: GIA[i] });
  const chuyenKhoan = (sdt, i = 1) => ban({ ...khach(sdt), items: [mon(i)], payment_method: 'transfer', transfer_amount: GIA[i] });
  const nap = async (sdt, tien) => {
    const r = await goi('POST', '/wallets/topup', { phone: sdt, amount: tien, customer_name: 'Khách HUY1', payment_method: 'cash' });
    if (r.status !== 200) throw new Error('không nạp được ví: ' + moTa(r));
  };
  const vi = (sdt) => so('SELECT COALESCE((SELECT balance FROM pos_wallets WHERE phone = ?), 0)', [sdt]);
  const thuong = (sdt) => so('SELECT COALESCE((SELECT thuong FROM pos_wallets WHERE phone = ?), 0)', [sdt]);
  const dongHoan = (id) => db.query("SELECT customer_phone, amount, payment_method, notes FROM pos_balance_transactions WHERE order_id = ? AND type = 'refund' ORDER BY id", [id]);
  const tongHoan = async (id) => (await dongHoan(id)).reduce((s, d) => s + Number(d.amount), 0);
  const hoanTM = (id) => db.query('SELECT * FROM pos_hoan_tien_mat WHERE order_id = ?', [id]).catch(() => []);
  const don = (id) => mot('SELECT * FROM pos_orders WHERE id = ?', [id]);
  const huy = (id, body = { ly_do_ma: 'pha_nham' }, the = tk.manager) => goi('PUT', `/orders/${id}/cancel`, body, the);
  const homQua = addDaysToDateString(getNow().slice(0, 10), -1);
  const homNay = getNow().slice(0, 10);


  const xoa = (id, the = tk.owner) => goi('DELETE', `/orders/${id}`, null, the);
  const BANG = ['pos_orders', 'pos_order_items', 'pos_hoan_tien', 'pos_hoan_tien_mat', 'pos_balance_transactions', 'pos_wallets', 'pos_point_transactions', 'pos_customer_packages'];
  const chup = async () => JSON.stringify(await Promise.all(BANG.map((b) => db.query(`SELECT * FROM ${b} ORDER BY 1`))));
  const phaiChan = async (ten, id, chu, ma = 'DON_DA_HOAN_TIEN') => {
    const truoc = await chup(), r = await xoa(id), sau = await chup();
    k(ten, r.status === 409 && r.code === ma && chu.test(r.error || '') && truoc === sau, `${moTa(r)}${truoc === sau ? '' : ' · DỮ LIỆU ĐÃ ĐỔI'}`);
  };
  const phaiXoa = async (ten, id) => { const r = await xoa(id); k(ten, r.status === 200 && !(await don(id)) && (await so('SELECT COUNT(*) FROM pos_order_items WHERE order_id = ?', [id])) === 0, moTa(r)); };
  const hoanDuyet = (d, tien, cach) => db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc) VALUES (?, ?, ?, ?, ?, ?, ?, 'chu', ?)`,
    [d.id, 7000 + d.id, d.code, homNay, d.customer_phone || null, tien, cach, getNow()]);

  muc('[A] đã hoàn tiền → 409 DON_DA_HOAN_TIEN, không đổi một dòng nào');
  {
    const a1 = await tienMat(null, 2); await hoanDuyet(a1, 10000, 'tien_mat');
    await phaiChan('A1 đơn 50.000 đã hoàn một phần 10.000 tiền mặt → chặn, chỉ sang Huỷ đơn', a1.id, /dùng Huỷ đơn/);
    const a2 = await tienMat(null); const h2 = await huy(a2.id);
    k('A2t (dựng) khách lẻ huỷ đơn 25.000 → sổ tiền mặt có đúng một khoản 25.000', h2.status === 200 && (await hoanTM(a2.id)).map((x) => Number(x.so_tien)).join() === '25000' && !(await dongHoan(a2.id)).length, moTa(h2));
    await phaiChan('A2 đơn khách lẻ đã huỷ, đã trả tiền mặt → chặn, nói để lại trong lịch sử (không chỉ sang Huỷ)', a2.id, /Cứ để lại trong lịch sử/);
    const sdt = sdtMoi(), a3 = await tienMat(sdt); const h3 = await huy(a3.id);
    k('A3t (dựng) khách có số điện thoại huỷ đơn 25.000 → vào ví 25.000, không có dòng ở hai sổ kia', h3.status === 200 && (await tongHoan(a3.id)) === 25000 && !(await hoanTM(a3.id)).length, moTa(h3));
    await phaiChan('A3 đơn đã huỷ, tiền đã cộng vào ví → chặn, ví khách giữ nguyên', a3.id, /Cứ để lại trong lịch sử/);
    const a5 = await tienMat(null); await hoanDuyet(a5, 25000, 'chuyen_khoan'); await db.run("UPDATE pos_orders SET status = 'refunded' WHERE id = ?", [a5.id]);
    await phaiChan('A5 đơn đã hoàn HẾT (không huỷ được nữa) → chặn, không chỉ sang Huỷ đơn', a5.id, /^(?!.*Huỷ đơn).*để lại trong lịch sử/);
    k('A4 bị chặn thì ví vẫn đúng 25.000', (await vi(sdt)) === 25000);
  }

  muc('[B] phải KHÔNG bị chặn (K5)');
  {
    await phaiXoa('B1 đơn đã thu, chưa hoàn đồng nào (khách lẻ)', (await tienMat(null)).id);
    const sdt = sdtMoi(); await phaiXoa('B2 đơn đã thu, chưa hoàn, khách có số điện thoại', (await tienMat(sdt)).id);
    const b3 = await tienMat(null); await db.run("UPDATE pos_orders SET status = 'cancelled', huy_ly_do_ma = 'bam_nham', payment_status = 'pending', cash_amount = 0 WHERE id = ?", [b3.id]);
    await phaiXoa('B3 bill chưa thu đã huỷ: không có khoản hoàn', b3.id);
    const s4 = sdtMoi(); await nap(s4, 60000); const b4 = await ban({ customer_phone: s4, items: [mon(0)], payment_method: 'balance', balance_amount: GIA[0] }); await huy(b4.id);
    await db.run("UPDATE pos_orders SET huy_ly_do_ma = 'don_thu' WHERE id = ?", [b4.id]);
    k('B4t (dựng) đơn thử có dòng trả ví 25.000', (await tongHoan(b4.id)) === 25000);
    await phaiXoa('B4 đơn đánh dấu THỬ đã trả ví: két không tính đơn này → xoá như cũ', b4.id);
    const c1 = await tienMat(null), c2 = await tienMat(null, 2); await hoanDuyet(c2, 5000, 'chuyen_khoan');
    await phaiXoa('B5 đơn KHÁC đã hoàn không làm đơn này bị chặn', c1.id);
    const b6 = await xoa(c2.id, tk.manager); k('B6 quản lý vẫn 403 (không lộ lý do khác)', b6.status === 403 && b6.code !== 'DON_DA_HOAN_TIEN', moTa(b6));
    const b7 = await xoa(99999999); k('B7 đơn không có → 404', b7.status === 404, moTa(b7));
  }

  muc('[G] đơn mua gói (T12): khách đã lấy một phần → chỉ huỷ; chưa lấy lượt nào → xoá như cũ');
  {
    const G7 = Number((await db.run("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES ('XHG7', 'Gói 7', 50000, 'ly', 7, 1)")).lastInsertRowid);
    const goiCua = async (d, lay, tt = 'active') => Number((await db.run("INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, created_at, updated_at) VALUES ('0937000000', ?, ?, 7, ?, ?, ?, ?)", [G7, d.id, lay, tt, getNow(), getNow()])).lastInsertRowid);
    const conGoi = (id) => so('SELECT COUNT(*) FROM pos_customer_packages WHERE id = ?', [id]);
    const g1 = await tienMat(null, 2), p1 = await goiCua(g1, 1);
    await phaiChan('G1 đã lấy đúng 1 trong 7 → chặn, chỉ sang Huỷ đơn', g1.id, /dùng Huỷ đơn/, 'DON_GOI_DA_LAY'); k('G1b gói của khách còn nguyên', (await conGoi(p1)) === 1);
    const g2 = await tienMat(null, 2), p2 = await goiCua(g2, 0); await phaiXoa('G2 chưa lấy lượt nào → xoá như cũ', g2.id); k('G2b gói đi theo đơn', (await conGoi(p2)) === 0);
    const g3 = await tienMat(null, 2); await goiCua(g3, 0); await goiCua(g3, 2); await phaiChan('G3 đơn mua hai gói, chỉ gói thứ hai đã lấy → chặn', g3.id, /dùng Huỷ đơn/, 'DON_GOI_DA_LAY');
    const g4 = await tienMat(null, 2); await goiCua(g4, 3, 'cancelled'); await db.run("UPDATE pos_orders SET status = 'cancelled', huy_ly_do_ma = 'khach_doi_y' WHERE id = ?", [g4.id]);
    await phaiChan('G4 đã huỷ mà quán giữ phần khách đã lấy → chặn, nói để lại trong lịch sử', g4.id, /Cứ để lại trong lịch sử/, 'DON_GOI_DA_LAY');
    const g5 = await tienMat(null, 2), p5 = await goiCua(g5, 2), l5 = await tienMat(null); await db.run('UPDATE pos_orders SET customer_package_id = ? WHERE id = ?', [p5, l5.id]);
    await phaiXoa('G5 đơn LẤY từ gói (không phải đơn mua) → xoá như cũ', l5.id);
    const g6 = await tienMat(null, 2); await goiCua(g6, 2, 'cancelled'); await db.run("UPDATE pos_orders SET status = 'cancelled', huy_ly_do_ma = 'don_thu' WHERE id = ?", [g6.id]);
    await phaiXoa('G6 đơn THỬ mua gói → xoá như cũ', g6.id);
  }

  muc('[C] màn: lời chặn nằm TRONG hộp Xoá hẳn');
  {
    const o = fs.readFileSync(path.join(GOC, 'client/src/pages/Orders.jsx'), 'utf8'), m = /if \((\[[^\]]*\])\.includes\(err\?\.code\)\) setLoiXoa\(lyDoLoi\(err\)\)/.exec(o);
    k('C1 ba mã DON_GIAO_DA_GOI_XE, DON_DA_HOAN_TIEN, DON_GOI_DA_LAY → lời hiện trong hộp, kèm lối Huỷ đơn', !!m && JSON.stringify(eval(m[1]).sort()) === '["DON_DA_HOAN_TIEN","DON_GIAO_DA_GOI_XE","DON_GOI_DA_LAY"]', m?.[1]);
  }

  console.log(`\nXOA-HOAN-1: ${dat} đạt · ${hong} hỏng`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error(e); process.exit(1); });
