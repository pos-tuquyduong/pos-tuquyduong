#!/usr/bin/env node
/**
 * THỬ BAN-THAT-1 — chế độ test ở quầy: quầy làm trên BẢN SAO, kho thật không đổi một dòng nào.
 * Bật máy chủ thật trên kho tạm. Trọng tài chính: băm TOÀN BỘ kho thật trước / sau mọi thao tác lúc test (mục C, D) — không tin danh sách cửa nào.
 * Chạy ở GỐC kho: node cong_cu/thu_BANTHAT1.js [--goc <thư mục có server/>]
 */
const fs = require('fs');
const os = require('os');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const GOC = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC_THU = iG > 0 ? path.resolve(process.argv[iG + 1]) : GOC;
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_banthat1_'));
const CONG = 20000 + (process.pid % 20000);
Object.assign(process.env, { TURSO_DATABASE_URL: 'file:' + path.join(THU_MUC, 'kho.db'), TURSO_AUTH_TOKEN: '', NODE_ENV: 'production', PORT: String(CONG), TMPDIR: THU_MUC,
  JWT_SECRET: 'thu_banthat1_quay_0123456789abcd', KH_JWT_SECRET: 'thu_banthat1_khach_0123456789abc', AHAMOVE_API_KEY: 'gia', AHAMOVE_SDT: '0900000000' });
const PIN = '2468';

let dat = 0, hong = 0;
const inRa = console.log.bind(console);
const k = (ten, dung, them = '') => { if (dung) { dat++; inRa(`  ✓ ${ten}`); } else { hong++; inRa(`  ✗ ${ten}${them !== '' ? '  — ' + String(typeof them === 'string' ? them : JSON.stringify(them)).slice(0, 500) : ''}`); } };
const muc = (t) => inRa('\n' + t);
const chay = async (ten, fn) => { muc(ten); try { await fn(); } catch (e) { k(`${ten}: mục chạy hết`, false, e.stack?.split('\n').slice(0, 3).join(' | ')); } };
for (const c of ['log', 'warn', 'error']) console[c] = () => {};
const yeuCau = require('module').createRequire(path.join(GOC_THU, 'server', 'index.js'));
const express = yeuCau('express'), jwt = yeuCau('jsonwebtoken'), bcrypt = yeuCau('bcryptjs');
let app = null; const nghe = express.application.listen;
express.application.listen = function listen(...a) { app = this; return nghe.apply(this, a); };
const GAN = new Map();
const boc = (o) => { const goc = o.use; o.use = function use(p, ...r) { const ten = [].concat(p).filter((x) => typeof x === 'string'); for (const f of [p, ...r].flat(9)) if (f && f.stack) GAN.set(f, [...(GAN.get(f) || []), ...(ten.length ? ten : [''])]); return goc.call(this, p, ...r); }; };
boc(express.application); boc(express.Router.prototype && express.Router.prototype.use ? express.Router.prototype : Object.getPrototypeOf(express.Router()));

const goi = (m, p, { ve, than, kho, dau = {} } = {}) => new Promise((xong) => {
  const d = than === undefined ? '' : JSON.stringify(than);
  const r = http.request({ host: '127.0.0.1', port: CONG, method: m, path: p, agent: false, headers: { ...(than === undefined ? {} : { 'content-type': 'application/json', 'content-length': Buffer.byteLength(d) }),
    ...(ve ? { authorization: 'Bearer ' + ve } : {}), ...(kho === undefined ? {} : { 'x-kho': String(kho) }), ...dau } }, (x) => {
    let s = ''; x.on('data', (c) => { s += c; }); x.on('end', () => { let b = null; try { b = JSON.parse(s); } catch { b = s.slice(0, 200); } xong({ ma: x.statusCode, b }); });
  });
  r.setTimeout(15000, () => { xong({ ma: 0, b: 'treo' }); r.destroy(); }); r.on('error', (e) => xong({ ma: 0, b: e.code })); r.end(d);
});

(async () => {
  const P = (f) => { try { return require(path.join(GOC_THU, 'server', f)); } catch { return null; } };
  require(path.join(GOC_THU, 'server', 'index.js'));
  for (let i = 0; i < 600 && !app; i++) await new Promise((r) => { setTimeout(r, 50); });
  const db = P('database.js'), phien = P('ban_that/phien.js'), nguCanh = P('ban_that/nguCanh.js');
  const { query, queryOne, run } = db;
  await run("INSERT INTO pos_products (code, name, category, price, is_active) VALUES ('THU1', 'Trà Thử', 'tra', 30000, 1)");
  await require('./gia_lap/monThu').dungMonThu(db);
  for (const [id, vai] of [[9001, 'owner'], [9002, 'staff']]) await run('INSERT INTO pos_users (id, username, password, role, is_active) VALUES (?, ?, ?, ?, 1)', [id, 'thu_' + vai, 'x', vai]);
  await run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-10-01T08:00:00')", [bcrypt.hashSync(PIN, 4)]);
  await run("INSERT INTO pos_customers (phone, name) VALUES ('0900000001', 'Khách Giả')");
  await run("INSERT INTO pos_wallets (phone, balance) VALUES ('0900000001', 500000)");
  await run("INSERT INTO pos_balance_transactions (customer_phone, type, amount, balance_after, created_at) VALUES ('0900000001', 'topup', 500000, 500000, '2026-12-01T08:00:00')").catch(() => {});
  await run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, luc_tao, luc_dung) VALUES (1, 'apns', 'may_gia', 1, '2026-12-01T08:00:00', '2026-12-01T08:00:00')").catch((e) => inRa('  (máy nhận tin giả: ' + e.message + ')'));
  const ky = (id) => jwt.sign({ userId: id, pv: 0 }, process.env.JWT_SECRET);
  const chu = ky(9001), nv = ky(9002);
  const mon = await queryOne('SELECT * FROM pos_products WHERE is_active = 1 AND price > 0 ORDER BY id LIMIT 1');

  /** Băm từng bảng của kho THẬT. bo = bảng được phép đổi. */
  const chup = async (bo = []) => {
    const ra = {};
    for (const { name } of await query("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")) {
      if (!bo.includes(name)) ra[name] = crypto.createHash('sha1').update(JSON.stringify(await query(`SELECT * FROM "${name}"`), (_, v) => (typeof v === 'bigint' ? String(v) : v))).digest('hex');
    }
    return ra;
  };
  const khac = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((t) => a[t] !== b[t]);
  const choXong = async () => { for (let i = 0; i < 200; i++) { const r = await goi('GET', '/api/pos/ban-that/che-do', { ve: chu }); if (r.b?.trang_thai === 'san_sang' || r.b?.phien === 0) return r.b; await new Promise((x) => { setTimeout(x, 50); }); } return null; };
  const vi = async (kho) => Number((await goi('GET', '/api/pos/wallets/0900000001', { ve: chu, kho })).b?.wallet?.balance ?? (await goi('GET', '/api/pos/wallets/0900000001', { ve: chu, kho })).b?.balance ?? NaN);
  const don = (kho, them = {}) => goi('POST', '/api/pos/orders', { ve: chu, kho, than: { items: [{ product_id: mon.id, quantity: 1, unit_price: mon.price }], payment_method: 'cash', cash_amount: mon.price, cash_received: mon.price, ...them } });
  const soDon = async () => Number((await queryOne('SELECT COUNT(*) AS n FROM pos_orders')).n);
  let P1 = 0;

  await chay('A. Chưa test: không đổi gì', async () => {
    k('A1 chế độ = kho thật', (await goi('GET', '/api/pos/ban-that/che-do', { ve: nv })).b?.phien === 0);
    k('A2 trang cũ không khai kho vẫn chạy như trước', (await goi('GET', '/api/pos/products', { ve: chu })).ma === 200);
    const r = await don(undefined);
    k('A3 bán một đơn thật (không khai kho)', r.ma < 300 && (await soDon()) === 1, r);
    const r2 = await don(77);
    k('A4 trang còn khai phiên test đã tắt → 409 DOI_CHE_DO, không ghi đơn', r2.ma === 409 && r2.b.code === 'DOI_CHE_DO' && r2.b.phien === 0 && (await soDon()) === 1, r2);
  });

  await chay('B. Bật', async () => {
    k('B1 nhân viên không bật được', (await goi('POST', '/api/pos/ban-that/bat', { ve: nv, than: { pin: PIN } })).ma === 403);
    const sai = await goi('POST', '/api/pos/ban-that/bat', { ve: chu, than: { pin: '9999' } });
    k('B2 sai PIN chủ quán → không bật', sai.b?.code === 'PIN_CHU_QUAN_SAI' && !(await queryOne('SELECT 1 AS co FROM pos_phien_test')), sai);
    const hen = await goi('POST', '/api/pos/ban-that/bat', { ve: chu, than: { pin: PIN, hen_tat: '2020-01-01T08:00' } });
    k('B3 giờ tự tắt đã qua → 400', hen.b?.code === 'GIO_HEN_SAI', hen);
    const r = await goi('POST', '/api/pos/ban-that/bat', { ve: chu, than: { pin: PIN } });
    P1 = r.b?.phien;
    k('B4 bật được', r.ma === 200 && P1 > 0, r);
    k('B5 bật lần hai → 409', (await goi('POST', '/api/pos/ban-that/bat', { ve: chu, than: { pin: PIN } })).b?.code === 'DANG_TEST_ROI');
    const x = await choXong();
    k('B6 bản sao dựng xong', x?.trang_thai === 'san_sang' && x.phien === P1, x);
  });
  if (!phien || !P1) { k('không có chế độ test', false); return; }

  await chay('B2. Lúc bật mà đang có việc dở', async () => {
    await goi('POST', '/api/pos/ban-that/tat', { ve: chu, than: {} });
    const chen = (app, han) => run("INSERT INTO pos_phien_thanh_toan (than, tong, con_lai, cach, trang_thai, het_han, nguoi_tao, tao_luc) VALUES ('{}', 1000, 1000, 'payos', 'cho', ?, ?, '2026-12-30T08:00:00')", [han, app]);
    const bat = () => goi('POST', '/api/pos/ban-that/bat', { ve: chu, than: { pin: PIN } });
    const a = await chen('thu', '2099-01-01T00:00:00');
    const r1 = await bat();
    k('B7 quầy đang chờ khách quét QR → không cho bật', r1.ma === 409 && r1.b?.code === 'DANG_CHO_QR' && phien.phienNay() === null, r1);
    await run("UPDATE pos_phien_thanh_toan SET het_han = '2026-01-01T00:00:00' WHERE id = ?", [a.lastInsertRowid]);
    await run("INSERT INTO pos_phien_test (bat_luc, bat_boi) VALUES ('2026-12-30T07:00:00', 'sót')");   // sổ còn dòng mở mà bộ nhớ trống
    const r2 = await bat(); await choXong();
    k('B8 QR hết hạn, sổ còn dòng sót → vẫn bật được, dòng sót đã đóng', r2.ma === 200 && Number((await queryOne('SELECT COUNT(*) AS n FROM pos_phien_test WHERE tat_luc IS NULL')).n) === 1, r2);
    const qr = async () => (await goi('GET', '/api/pos/ban-that/che-do', { ve: nv })).b?.qr_cho;
    const q0 = await qr(); await run("UPDATE pos_phien_thanh_toan SET het_han = '2099-01-01T00:00:00' WHERE id = ?", [a.lastInsertRowid]);
    k('B9 đang test mà đơn thật có QR chờ quét → chế độ báo số QR (trang giữ người ở lại đơn thật)', q0 === 0 && (await qr()) === 1);
    await run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy' WHERE id = ?", [a.lastInsertRowid]);
    await phien.tat('thu');
    const hai = await Promise.all([phien.bat('một', null), phien.bat('hai', null)]); await choXong();
    k('B10 hai lượt bật cùng lúc: đúng một lượt được, phiên vừa mở không bị lượt kia đóng', hai.filter((x) => x.phien).length === 1 && hai.filter((x) => x.loi?.error === 'Quầy đang bật test rồi').length === 1   /* bị từ chối NGAY, chưa kịp chạm sổ của lượt kia */
      && Number((await queryOne('SELECT COUNT(*) AS n FROM pos_phien_test WHERE tat_luc IS NULL')).n) === 1 && phien.phienNay() !== null, hai.map((x) => x.loi));
    P1 = phien.phienNay().id;
  });

  await chay('C. Đang test: làm đủ chức năng, kho thật đứng yên', async () => {
    const truoc = await chup();
    const cu = await don(0);
    k('C1 trang mở TRƯỚC lúc bật (khai kho thật) → 409 mang số phiên, không ghi', cu.ma === 409 && cu.b.phien === P1, cu);
    k('C2 trang không khai kho → 409', (await don(undefined)).b?.code === 'DOI_CHE_DO');
    k('C3 bản sao có đủ khách và số dư thật', (await vi(P1)) === 500000, await vi(P1));
    const d1 = await don(P1), id1 = d1.b?.order?.id ?? d1.b?.id;
    k('C4 bán tiền mặt trong bản sao', d1.ma < 300 && !!id1, d1);
    const d2 = await goi('POST', '/api/pos/wallets/adjust', { ve: chu, kho: P1, than: { phone: '0900000001', amount: -120000, reason: 'thử chỉnh ví lúc test', ly_do: 'thử chỉnh ví lúc test', pin: PIN } });
    k('C5 trừ ví của khách thật: ví trong bản sao còn 380.000', d2.ma < 300 && (await vi(P1)) === 380000, [d2, await vi(P1)]);
    const h = await goi('POST', `/api/pos/orders/${id1}/cancel`, { ve: chu, kho: P1, than: { ly_do_ma: 'khac', ly_do: 'thử huỷ', reason: 'thử huỷ', pin: PIN } });
    k('C6 huỷ đơn trong bản sao (đi tới luật huỷ, không 409 kho / 423)', ![0, 409, 423, 503].includes(h.ma), h);
    const kh = await goi('POST', '/api/pos/v2/customers', { ve: chu, kho: P1, than: { phone: '0900000055', name: 'Khách Thử Mới' } });
    k('C7 thao tác tạo khách không chạm kho thật', !(await queryOne("SELECT 1 AS co FROM pos_customers WHERE phone = '0900000055'")), kh);
    k('C8 kho thật không đổi MỘT dòng ở mọi bảng', khac(truoc, await chup()).length === 0, khac(truoc, await chup()));
    k('C9 ví thật còn nguyên', Number((await queryOne("SELECT balance FROM pos_wallets WHERE phone = '0900000001'")).balance) === 500000);
    k('C10 bản sao không mang máy nhận tin của khách', (await nguCanh.voiKho(phien.phienNay().kho, () => query('SELECT 1 AS co FROM tb_thiet_bi'))).length === 0 && (await query('SELECT 1 AS co FROM tb_thiet_bi')).length === 1);
  });

  await chay('D. Gõ MỌI cửa ghi của quầy lúc test', async () => {
    const cua = new Set();
    const di = (stack, tien) => { for (const l of stack) { if (l.route) for (const m of Object.keys(l.route.methods)) for (const p of [].concat(l.route.path)) cua.add(`${m.toUpperCase()} ${tien + p}`); else if (l.handle?.stack) for (const g of GAN.get(l.handle) || ['']) di(l.handle.stack, tien + (g === '/' ? '' : g)); } };
    di(app.router.stack, '');
    const { LUON_THAT } = P('ban_that/cua.js');
    const ds = [...cua].filter((c) => /^(POST|PUT|DELETE|PATCH) \/api\/pos\//.test(c) && !LUON_THAT.test(c.split(' ')[1].slice('/api/pos'.length)) && !/\/in\/may\//.test(c));
    k('D0 đếm được cửa ghi', ds.length >= 200, ds.length);
    const THAN = [{}, { pin: PIN, phone: '0900000001', customer_phone: '0900000001', amount: 1000, so_tien: 1000, name: 'x', ten: 'x', ly_do: 'thử nghiệm', reason: 'thử nghiệm', cach: 'tien_mat', id: 1, order_id: 1, items: [{ product_id: mon.id, quantity: 1 }], points: 5, diem: 5, bat: true, value: 'x', key: 'store_name', store_name: 'BỊ SỬA' }];
    const truoc = await chup(), dut = [], nhan = new Set();
    for (const c of ds) for (const than of THAN) {
      const [m, p] = c.split(' ');
      const r = await goi(m, p.replace(/:(phone|sdt)/gi, '0900000001').replace(/:\w+/g, '1'), { ve: chu, kho: P1, than });
      if (r.ma === 0) dut.push(c);
      if (r.ma >= 200 && r.ma < 300) nhan.add(c);
    }
    k('D1 không cửa nào treo', !dut.length, dut.join(' | '));
    const kx = khac(truoc, await chup());
    k(`D2 ${ds.length} cửa ghi × ${THAN.length} thân: kho thật không đổi MỘT dòng`, !kx.length, kx.join(', '));
    k('D2b trong đó có cửa làm được việc thật (không phải chỉ bị từ chối)', nhan.size >= 15, nhan.size);
    k('D3 phiên test vẫn mở, tên quán thật còn nguyên', phien.phienNay()?.id === P1 && !/BỊ SỬA|ĐƠN THỬ/.test(JSON.stringify(await query("SELECT value FROM pos_settings WHERE key = 'store_name'"))));
  });

  await chay('E. Sáu thứ bị khoá', async () => {
    const thu = async (ten, loai, m, p, than) => { const r = await goi(m, p, { ve: chu, kho: P1, than }); k(`E ${ten} → 423 ${loai}`, r.ma === 423 && r.b?.code === 'TEST_KHOA' && r.b?.loai === loai && /Đang test|đơn thật/.test(r.b?.error), r); };
    await thu('gọi xe Ahamove', 'ahamove', 'POST', '/api/pos/giao-hang/1/goi-xe', {});
    await thu('báo phí Ahamove', 'ahamove', 'POST', '/api/pos/giao-hang/bao-phi', {});
    await thu('hoàn chuyển khoản', 'hoan_ck', 'POST', '/api/pos/hoan', { order_id: 1, so_tien: 1000, cach: 'chuyen_khoan' });
    await thu('mã QR nhận tiền', 'qr', 'POST', '/api/pos/thanh-toan/phien', { cach: 'payos' });
    await thu('gửi tin khách', 'tin_khach', 'POST', '/api/pos/thong-bao/tin', {});
    await thu('sửa Cài đặt', 'cai_dat', 'PUT', '/api/pos/settings', { store_name: 'x' });
    await thu('khai thuế', 'thue', 'POST', '/api/pos/thue/nop', {});
    const g = await goi('PUT', `/api/pos/products/${mon.id}`, { ve: chu, kho: P1, than: { name: mon.name, price: 1, category: mon.category } });
    k('E sửa giá món (cửa không có trong danh sách, chặn trong ruột) → 423 cai_dat', g.ma === 423 && g.b?.loai === 'cai_dat', g);
    const tm = await goi('POST', '/api/pos/hoan', { ve: chu, kho: P1, than: { order_id: 1, so_tien: 1000, cach: 'tien_mat', ly_do: 'thử' } });
    k('E hoàn TIỀN MẶT vẫn làm được (không 423)', tm.ma !== 423, tm);
    k('E gọi ra ngoài trong lúc test bị chặn ở fetch', await nguCanh.voiKho(phien.phienNay().kho, () => fetch('http://127.0.0.1:1/').then(() => false, (e) => e.code === 'TEST_KHOA')));
    k('E ngoài lúc test fetch chạy như thường (đối chứng)', await fetch(`http://127.0.0.1:${CONG}/api/pos/health`).then((r) => r.ok));
    await thu('gõ hoa đường dẫn', 'qr', 'POST', '/api/pos/THANH-TOAN/Phien', { cach: 'payos' });
    k('E khôi phục gõ hoa, khai đơn thật → vẫn 423', (await goi('POST', '/api/pos/Backup/restore', { ve: chu, kho: 'that', than: {} })).ma === 423);
    const GC = P('utils/giuCho.js'), taoQrLop2 = await nguCanh.voiKho(phien.phienNay().kho, () => GC.taoPhien({ cach: 'payos', than: { items: [{ product_id: mon.id, quantity: 1 }] } }, 'thu').then((x) => x, (e) => e));
    k('E lớp 2: tạo QR trong ruột cũng bị chặn', taoQrLop2?.code === 'TEST_KHOA', taoQrLop2);
    const truocApp = await chup();
    for (const p of ['/kh/don-app/1/dang-lam', '/kh/don-app/1/xong', '/kh/cap-ma', '/KH/don-app/1/xong']) await thu(`trang test bấm ${p}`, 'don_app', 'POST', '/api/pos' + p, { phone: '0900000001', sdt: '0900000001' });
    k('E đơn App thật không đổi sau các cú bấm đó', !khac(truocApp, await chup()).length);
    { const r = await goi('POST', '/api/pos/kh/don-app/999999/xong', { ve: chu, kho: 'that', than: {} }); k('E ở phần đơn thật thì tới được cửa đơn App (bị từ chối vì không có đơn 999999, không phải vì test)', r.ma >= 400 && r.ma < 500 && r.ma !== 423 && !!r.b?.error, r); }
    k('E khôi phục sao lưu giữa lúc test → 423', (await goi('POST', '/api/pos/backup/restore', { ve: chu, kho: P1, than: {} })).ma === 423);
  });

  await chay('F. Đơn thật vẫn chạy giữa lúc test', async () => {
    const n = await soDon();
    const r = await don('that');
    k('F1 trang "Xem đơn thật" làm trên kho thật', r.ma < 300 && (await soDon()) === n + 1, r);
    k('F2 cửa đơn App của quầy luôn đọc kho thật, khai kho nào cũng được', (await goi('GET', '/api/pos/kh/don-app', { ve: nv, kho: P1 })).ma === 200 && (await goi('GET', '/api/pos/kh/don-app', { ve: nv })).ma === 200);
    const gio = await goi('GET', '/api/kh/gio-hoat-dong');
    k('F3 App khách không bị ảnh hưởng (không câu báo tập huấn)', gio.ma === 200 && !/test|tập huấn/i.test(JSON.stringify(gio.b)), gio);
    await run('UPDATE pos_users SET is_active = 0 WHERE id = 9002');
    k('F4 khoá nhân viên ở kho thật có hiệu lực ngay lúc test', (await goi('GET', '/api/pos/products', { ve: nv, kho: P1 })).ma === 401);
    await run('UPDATE pos_users SET is_active = 1 WHERE id = 9002');
    const TBao = P('utils/thongBao.js'), kho = phien.phienNay().kho; let chayTin = 0;
    nguCanh.voiKho(kho, () => TBao.xep(async () => { chayTin++; }));
    const may = await nguCanh.voiKho(kho, () => TBao.guiMayTho({ mayChu: 'https://127.0.0.1:1' }, { loai: 'apns', dia_chi: 'x' }, {}));
    k('F5 tin cho khách sinh ra lúc test: không xếp hàng, không gửi', chayTin === 0 && may.loi === 'dang_test', [chayTin, may]);
    TBao.xep(async () => { chayTin++; });
    k('F6 tin của đơn thật vẫn vào hàng gửi', chayTin === 1);
  });

  await chay('G. In', async () => {
    const khoa = await P('utils/khoaTramIn.js').taoKhoa('thu');
    const tram = (p, than) => goi('POST', '/api/pos/in/may/' + p, { than, dau: { authorization: 'Tram ' + khoa } });
    const kho = phien.phienNay().kho;
    const chen = (id, trong) => { const f = () => run("INSERT INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, nguon, trang_thai, tao_boi, tao_luc) VALUES (?, 'bill', 1, 1, 1, 'quay', 'cho', 'thu', '2026-12-30T08:00:00')", [id]); return trong ? nguCanh.voiKho(kho, f) : f(); };
    await nguCanh.voiKho(kho, () => run("UPDATE pos_lenh_in SET trang_thai = 'bo'")); await run("UPDATE pos_lenh_in SET trang_thai = 'bo'");
    const dT = await nguCanh.voiKho(kho, () => queryOne('SELECT id FROM pos_orders ORDER BY id DESC LIMIT 1')), dR = await queryOne('SELECT id FROM pos_orders ORDER BY id DESC LIMIT 1');
    await chen(dT.id, true); await chen(dR.id, false);
    const may = { may: { bill: 'san_sang', tem: 'san_sang' }, ho_tro: [] };
    const a = await tram('nhan', may), b = await tram('nhan', may);
    k('G1 lệnh của đơn thật ra trước, tên quán thật', a.b?.lenh && a.b.lenh.id < 1e12 && !/ĐƠN THỬ/.test(JSON.stringify(a.b.lenh.du_lieu)), a.b?.lenh?.id ?? a);
    k('G2 rồi tới lệnh test, tờ in mang chữ ĐƠN THỬ', b.b?.lenh && b.b.lenh.id > 1e12 && /ĐƠN THỬ/.test(b.b.lenh.du_lieu.settings.invoice_chu_ten_quan) && /ĐƠN THỬ/.test(b.b.lenh.du_lieu.settings.invoice_chu_tem_dau), b);
    const xa = await tram(`xong/${a.b?.lenh?.id}`, { ok: true }), xb = await tram(`xong/${b.b?.lenh?.id}`, { ok: true });
    k('G3 báo in xong về đúng kho', xa.ma === 200 && xb.ma === 200 && (await queryOne('SELECT trang_thai FROM pos_lenh_in ORDER BY id DESC LIMIT 1')).trang_thai === 'da_in'
      && (await nguCanh.voiKho(kho, () => queryOne('SELECT trang_thai FROM pos_lenh_in ORDER BY id DESC LIMIT 1'))).trang_thai === 'da_in', [xa, xb]);
  });

  await chay('L. Bộ nhớ trong tiến trình: thứ nhớ lúc test không lọt sang kho thật', async () => {
    const NC = P('ban_that/nguCanh.js');
    const mo = await goi('POST', '/api/pos/man-khach/quay/mo', { ve: nv, kho: 'that', than: {} });
    const q = mo.b?.quay_id, ghep = await goi('POST', '/api/pos/man-khach/ghep', { than: { ma: mo.b?.ma, ten: 'thử' } });
    await goi('POST', '/api/pos/ban-that/tat', { ve: chu, than: {} });   // màn khách ghép ở kho thật → dựng lại bản sao để có máy này
    await goi('POST', '/api/pos/ban-that/bat', { ve: chu, than: { pin: PIN } }); P1 = (await choXong()).phien;
    const mk = { 'x-man-khach-khoa': ghep.b?.khoa };
    const nd = await goi('GET', '/api/pos/man-khach/noi-dung', { kho: P1, dau: mk });
    k('L1 màn khách lúc test có nhãn', nd.ma === 200 && nd.b.dang_test === true, nd);
    k('L2 màn khách chưa biết đang test → báo lệch kho để tự tải lại', (await goi('GET', '/api/pos/man-khach/noi-dung', { dau: mk })).b?.code === 'DOI_CHE_DO');
    const that = await goi('GET', '/api/pos/man-khach/noi-dung', { kho: 'that', dau: mk });
    k('L3 kho thật: không nhãn', that.ma === 200 && !('dang_test' in that.b), that.ma);
    k('L3b ghép màn khách lúc test: nói rõ phải tắt test', /Quầy đang test/.test((await goi('POST', '/api/pos/man-khach/ghep', { than: { ma: '000000', ten: 'x' } })).b?.error));
    const may = await queryOne('SELECT id FROM pos_man_khach_may ORDER BY id DESC LIMIT 1');
    await goi('POST', `/api/pos/man-khach/may/${may.id}/thu-hoi`, { ve: chu, kho: 'that', than: {} });
    const sau = await goi('GET', '/api/pos/man-khach/noi-dung', { kho: P1, dau: mk });
    k('L3c thu hồi màn khách giữa lúc test (ở phần đơn thật) → màn đó mất quyền ngay', sau.ma === 401 || sau.ma === 403, sau);
    await run('UPDATE pos_man_khach_may SET thu_hoi_luc = NULL, thu_hoi_boi = NULL WHERE id = ?', [may.id]);
    const mo2 = await goi('POST', '/api/pos/man-khach/quay/mo', { ve: nv, kho: 'that', than: {} }), ghep2 = await goi('POST', '/api/pos/man-khach/ghep', { than: { ma: mo2.b?.ma, ten: 'mới' } });
    const nd3 = await goi('GET', '/api/pos/man-khach/noi-dung', { kho: P1, dau: { 'x-man-khach-khoa': ghep2.b?.khoa || 'x' } });
    k('L3d màn khách ghép ở phần đơn thật giữa lúc test: dùng được, không bị đuổi', ghep2.ma === 200 && nd3.ma === 200, [ghep2, nd3.ma]);
    const PK = P('utils/pinManKhach.js'), MK = P('utils/manKhach.js'), goc = phien.phienNay().kho;
    for (const [ten, m] of [['đang thu', MK.boNhoThu], ['voucher đang chọn', MK.boNhoChonVc], ['lượt gõ PIN', PK.boNhoPin]]) {
      NC.voiKho(goc, () => m.set(q, { luc: 0 }));
      k(`L4 màn khách "${ten}": bản sao và kho thật tách ngăn`, NC.voiKho(goc, () => m.has(q)) && !m.has(q));
      NC.voiKho(goc, () => m.delete(q));
    }
    MK.boNhoThu.set(q, { luc: Date.now(), hien: { tong: 30000, mon: [], giam: [] }, thu: { buoc: 'cach' } });
    const dangThu = (await MK.trangThai(q)).che_do;
    const nd2 = await goi('GET', '/api/pos/man-khach/noi-dung', { kho: P1, dau: mk });
    k('L4b quầy đang thu đơn THẬT giữa lúc test → màn khách theo đơn thật, không nhãn tập huấn', dangThu !== 'ranh' && nd2.ma === 200 && !('dang_test' in nd2.b), [dangThu, nd2.ma]);
    MK.boNhoThu.delete(q);
    const nhip = P('ho/nhip.js');
    await goi('POST', '/api/pos/ho/nhip', { ve: nv, kho: P1, than: { may: 'máy thử', co_gio: true } });
    k('L5 giỏ thử không giữ chân lịch đổi hộ của kho thật', NC.voiKho(goc, () => nhip.coGioDo()) === true && nhip.coGioDo() === false);
    await goi('POST', '/api/pos/ho/nhip', { ve: nv, kho: 'that', than: { may: 'máy thật', co_gio: true } });
    k('L6 giỏ thật vẫn giữ chân như cũ', nhip.coGioDo() === true);
    nhip.khoiDong(0);
    const GV = P('viec/giaoViec.js'), dem = { n: 0, run: async () => { dem.n++; return { changes: 0 }; }, query: async () => [], queryOne: async () => null };
    await NC.voiKho(goc, () => GV.moiNgay(dem, '2099-01-01T08:00:00')); const n1 = dem.n;
    await GV.moiNgay(dem, '2099-01-01T08:00:20'); const n2 = dem.n;
    await GV.moiNgay(dem, '2099-01-01T08:00:40');
    k('L7 việc giao hằng ngày: sinh ở bản test không tính là đã sinh ở kho thật; mỗi kho một lần', n1 > 0 && n2 === n1 * 2 && dem.n === n2, [n1, n2, dem.n]);
    // Mọi biến nhớ cấp tệp phải được xếp loại: theo kho (theoKho / mapTheoKho) hoặc nằm trong danh sách này vì KHÔNG chứa số liệu của kho
    const KHONG_THEO_KHO = new Set(`ban_that/phien.js dang|ban_that/phien.js dangTat|ban_that/phien.js dangBat|chimai/duong.js luot|database.js cotDaBiet|database.js db|database.js nangCapHong|ho/nhip.js batDau|nd/hen.js henNhip
      |thong_bao/gui.js henNhip|thong_bao_nv/duong.js dangQuet|thue/hen.js henNhip|utils/ahamove.js token|utils/chuKhach.js nap|utils/donApp.js luot|utils/dongHoaDon.js nap
      |utils/giaoHang.js tinDangXuLy|utils/giaoHang.js loiGanDay|utils/thongBao.js hangDoi|utils/gioiHanDangNhap.js cap|utils/gioiHanDangNhap.js theoIp|utils/guiMaKhach.js maGiaCuoi|utils/hangDoiIn.js napInPhieu|utils/khoaSaoLuuPos.js luot
      |utils/khoaThongBao.js daCanh|utils/khoaThongBao.js jwtGiu|utils/khoaTramIn.js sai|utils/maKhach.js boDem|utils/manKhach.js lanChung|utils/manKhach.js lanSai
      |utils/nhipManKhach.js lanChamMan|utils/theVi.js daNho|utils/thongBao.js dangChay|utils/thongBao.js lanGuiCuoi|utils/thongBao.js webPush`.split('|').map((x) => x.trim()));
    const SV = path.join(GOC_THU, 'server'), thay = [];
    for (const f of fs.readdirSync(SV, { recursive: true }).map(String)) {
      const ten = f.split(path.sep).join('/');
      if (!ten.endsWith('.js') || ten.endsWith('.gen.js') || /(^|\/)(node_modules|nang_cap)\//.test(ten)) continue;
      for (const m of fs.readFileSync(path.join(SV, f), 'utf8').matchAll(/^(?:let (\w+)(?=\s*[=;,])|const (\w+) = (?:new (?:Map|Set|WeakMap)\(\)|\[\]|\{\});)/gm)) thay.push(`${ten} ${m[1] || m[2]}`);
    }
    const la = thay.filter((x) => !KHONG_THEO_KHO.has(x));
    k('L8 không có biến nhớ cấp tệp nào chưa xếp loại (nhớ số liệu của kho → dùng theoKho / mapTheoKho)', la.length === 0 && thay.length >= 25, la.length ? la : thay.length);
  });
  await chay('H. Tắt là về như cũ', async () => {
    const tep = phien.phienNay().kho.duong, truoc = await chup(['pos_phien_test']);
    k('H1 nhân viên không tắt được', (await goi('POST', '/api/pos/ban-that/tat', { ve: nv, than: {} })).ma === 403);
    k('H2 tắt', (await goi('POST', '/api/pos/ban-that/tat', { ve: chu, than: {} })).ma === 200);
    k('H3 bản sao đã xoá khỏi đĩa', !fs.existsSync(tep));
    k('H4 kho thật y nguyên', !khac(truoc, await chup(['pos_phien_test'])).length);
    const r = await don(P1);
    k('H5 bill soạn lúc test bấm sau khi tắt → 409, không thành đơn thật', r.ma === 409 && r.b.code === 'DOI_CHE_DO', r);
    k('H6 sổ ghi ai bật, ai tắt', (await queryOne('SELECT * FROM pos_phien_test WHERE id = ?', [P1])).tat_boi === 'thu_owner');
    k('H7 bấm Tắt lần hai không sao', (await goi('POST', '/api/pos/ban-that/tat', { ve: chu, than: {} })).ma === 200);
    k('H8 bán tiếp ở kho thật', (await don(0)).ma < 300);
  });

  await chay('I. Hẹn giờ, khởi động lại, dựng hỏng', async () => {
    const { getNow } = P('utils/helpers.js');
    const sau = new Date(Date.parse(getNow() + 'Z') + 3600000).toISOString().slice(0, 16);
    const r = await goi('POST', '/api/pos/ban-that/bat', { ve: chu, than: { pin: PIN, hen_tat: sau } });
    await choXong();
    k('I1 hẹn một giờ nữa: vẫn đang test', r.b?.hen_tat === sau + ':00' && phien.phienNay()?.id === r.b.phien, r);
    phien.phienNay().hen_tat = getNow();
    k('I2 tới giờ hẹn → tự tắt, sổ ghi lý do', phien.phienNay() === null);
    await new Promise((x) => { setTimeout(x, 100); });
    k('I3 sổ đã đóng', (await queryOne('SELECT ly_do FROM pos_phien_test ORDER BY id DESC LIMIT 1')).ly_do === 'tới giờ hẹn');
    await run("INSERT INTO pos_phien_test (bat_luc, bat_boi) VALUES ('2026-12-30T08:00:00', 'thu_owner')");   // như máy chủ vừa khởi động lại giữa lúc test
    await phien.khoiDong(); const x = await choXong();
    k('I4 máy chủ khởi động lại: phiên còn, bản sao dựng lại', x?.trang_thai === 'san_sang', x);
    k('I5 làm việc tiếp được trên bản sao mới', (await vi(x.phien)) === 500000);
    await phien.tat('thu');
    await goi('POST', '/api/pos/ban-that/bat', { ve: chu, than: { pin: PIN } }); const z = await choXong();
    k('I5b tệp bản sao chỉ tiến trình này đọc được', (fs.statSync(phien.phienNay().kho.duong).mode & 0o077) === 0);
    await run('ALTER TABLE pos_phien_test RENAME TO pos_phien_test_x');   // kho thật "rớt" đúng lúc bấm tắt
    const t1 = await goi('POST', '/api/pos/ban-that/tat', { ve: chu, than: {} });
    k('I5c tắt mà không ghi được sổ → báo lỗi, phiên còn nguyên để bấm lại', t1.ma >= 500 && phien.phienNay()?.id === z.phien, t1);
    const kd = await phien.khoiDong().then(() => 'chạy tiếp', (e) => e.message);
    k('I5d thiếu bảng sổ (bước nâng cấp hỏng): khởi động không ném lỗi, quầy vẫn mở', kd === 'chạy tiếp', kd);
    await run('ALTER TABLE pos_phien_test_x RENAME TO pos_phien_test');
    k('I5e kho sống lại, bấm lại là tắt được', (await goi('POST', '/api/pos/ban-that/tat', { ve: chu, than: {} })).ma === 200 && phien.phienNay() === null && !(await queryOne('SELECT 1 AS co FROM pos_phien_test WHERE tat_luc IS NULL')));
    const cu = process.env.TMPDIR; process.env.TMPDIR = path.join(THU_MUC, 'khong_co');
    await goi('POST', '/api/pos/ban-that/bat', { ve: chu, than: { pin: PIN } }); const y = await choXong();
    k('I6 không dựng được bản sao → tự tắt, quầy về kho thật', y?.phien === 0 && (await queryOne('SELECT ly_do FROM pos_phien_test ORDER BY id DESC LIMIT 1')).ly_do === 'không dựng được bản sao', y);
    process.env.TMPDIR = cu;
  });

  await chay('K. Màn quầy: trang nào ở kho nào', async () => {
    const { pathToFileURL } = require('url');
    const SRC = path.join(GOC_THU, 'client', 'src');
    const kho = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x) }; };
    globalThis.sessionStorage = kho(); globalThis.localStorage = kho();
    let lan = 0; const napTrang = () => import(`${pathToFileURL(path.join(SRC, 'utils', 'khoQuay.js')).href}?trang=${++lan}`);   // mỗi lần = trang vừa tải lại
    let Q = await napTrang(), tai = 0; const taiLai = () => { tai++; };
    k('K1 máy chưa ghi gì: kho thật', Q.khoNay() === '0' && Q.dauKho()['X-Kho'] === '0');
    k('K2 cùng kho: không tải lại', Q.doiKho('0', taiLai) === false && Q.doiKho(0, taiLai) === false && tai === 0);
    localStorage.setItem('pos_invoice_settings_cache', '{"config":{"store_name":"ĐƠN THỬ"}}');
    k('K3 sang bản test: tải lại một lần, bỏ cấu hình bill đã nhớ', Q.doiKho(7, taiLai) && Q.doiKho(7, taiLai) && tai === 1 && localStorage.getItem('pos_invoice_settings_cache') === null);
    { const that = Date.now; Date.now = () => that() + 7000; const r = Q.doiKho(7, taiLai); Date.now = that; k('K3a người dùng giữ trang lại (không cho tải lại) → lần sau vẫn tải lại, không kẹt', r === true && tai === 2); tai = 1; }
    k('K3b tới khi tải lại xong, trang vẫn mang nhãn CŨ — giỏ cũ gửi đi bị từ chối, không lọt sang kho mới', Q.khoNay() === '0');
    Q = await napTrang(); k('K3c tải lại xong: đúng kho mới', Q.dauKho()['X-Kho'] === '7');
    k('K4 kho phải ở theo chế độ máy chủ', Q.khoPhaiO('0', 7) === '7' && Q.khoPhaiO('7', 7) === '7' && Q.khoPhaiO('7', 8) === '8' && Q.khoPhaiO('that', 7) === 'that'
      && Q.khoPhaiO('that', 0) === '0' && Q.khoPhaiO('7', 0) === '0');
    const tl = (ma, than) => new Response(JSON.stringify(than), { status: ma });
    globalThis.window = { location: { reload: taiLai } };
    await Q.xetDoiKho(tl(409, { code: 'DA_THU_ROI', phien: 9 })); await Q.xetDoiKho(tl(200, { code: 'DOI_CHE_DO', phien: 9 }));
    k('K5 lỗi 409 khác, trả lời thường: không đổi kho', sessionStorage.getItem('kho_quay') === '7');
    const t = tl(409, { code: 'DOI_CHE_DO', phien: 0 }); await Q.xetDoiKho(t);
    k('K6 máy chủ báo lệch: ghi kho mới, thân vẫn đọc được', sessionStorage.getItem('kho_quay') === '0' && (await t.json()).code === 'DOI_CHE_DO');
    k('K7 đổi dồn dập: chờ rồi mới tải lại, không quay vòng', tai === 1);
    sessionStorage.setItem('kho_quay', 'that'); Q = await napTrang();
    k('K7b hết test lúc đang ở đơn thật: chỉ đổi nhãn, không tải lại (giữ giỏ)', Q.doiKho('0', taiLai) === false && Q.khoNay() === '0' && tai === 1);
    globalThis.sessionStorage = { getItem: () => null, setItem: () => { throw new Error('chặn'); } }; Q = await napTrang();
    k('K7c máy chặn lưu: không tải lại mãi, giữ nhãn cũ', Q.doiKho(7, taiLai) === false && Q.khoNay() === '0' && tai === 1);
    globalThis.sessionStorage = kho();
    const cs = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
    const goiMang = []; globalThis.fetch = async (u, o) => { goiMang.push([u, o.headers]); return tl(200, { success: true, phien: 0 }); };
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const goiKem = await esbuild.build({ entryPoints: [path.join(SRC, 'utils', 'api.js')], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', define: { 'import.meta.env': '{}' } });
    const nhoMo = { exports: {} }; new Function('module', 'exports', 'require', goiKem.outputFiles[0].text)(nhoMo, nhoMo.exports, require); const A = nhoMo.exports;
    await A.api.get('/ban-that/che-do'); await A.fetchCoHan('/api/pos/orders', { headers: { a: '1' } });
    k('K8 mọi lời gọi máy chủ đều khai kho, giữ tiêu đề cũ', goiMang.length === 2 && goiMang.every(([, h]) => h['X-Kho'] === '0') && goiMang[1][1].a === '1', goiMang);
    k('K9 lời gọi logo riêng cũng khai kho', /\.\.\.dauKho\(\)/.test(cs('utils/logoCache.js')));
    const T = await import(pathToFileURL(path.join(SRC, 'pages', 'BanThat', 'tinh.js')).href);
    const luc = '2026-12-31T23:30:05';
    k('K10 giờ tự tắt tính theo giờ Việt Nam', T.gioHen('khong', '', luc) === null && T.gioHen('1', '', luc) === '2027-01-01T00:30' && T.gioHen('2', '', luc) === '2027-01-01T01:30'
      && T.gioHen('nay', '', luc) === '2026-12-31T23:59' && T.gioHen('tu_chon', '2027-01-02T08:00', luc) === '2027-01-02T08:00');
    // BAN-THAT-1b: dựng component THẬT (DaiTest, Layout, BanThat), thay React bằng bản tối giản và thay mạng; thứ không liên quan = vỏ rỗng
    const G = globalThis.__BT = { cd: null, tra: {}, bao: [], hoi: null, chuaLuu: false };
    const VO = { react: 'let n = 0; export const dauVe = () => { n = 0; }; export const useState = (d) => [n++ === 0 && globalThis.__BT.cd ? globalThis.__BT.cd : d === false ? !!globalThis.__BT.mo : d, () => {}]; export const useEffect = () => {}; export const useRef = () => ({ current: null });',
      'react/jsx-runtime': 'export const jsx = (t, p) => ({ t, p }); export const jsxs = jsx; export const Fragment = "x";',
      banThatApi: 'export const banThatApi = { cheDo: async () => { const t = globalThis.__BT.tra; if (t instanceof Error) throw t; return t; }, tat: async () => {} };',
      'thongBaoKho.js': 'export const baoLoi = (a, b) => globalThis.__BT.bao.push("lỗi: " + b); export const baoLoiTu = (a) => globalThis.__BT.bao.push("lỗi: " + a); export const baoXong = (a) => globalThis.__BT.bao.push("xong: " + a); export const laManBanHang = () => false; export const baoGoc = () => {};',
      'thayDoiKho.js': 'export const coChuaLuu = () => globalThis.__BT.chuaLuu;',
      'QuanLy/menu': 'export const dungMenu = () => ({ mayTinh: [{ to: "/", ten: "Bán hàng" }], dienThoai: [{ to: null, ten: "Thêm" }], them: [{ to: "/kho", ten: "Kho" }] }); export const soDo = () => 0; export const KHAU_HIEU = "";',
      'react-router-dom': 'export const useNavigate = () => () => {}; export const useLocation = () => ({ pathname: "/" }); export const NavLink = "a"; export const Outlet = "o"; export const Link = "a";',
      AuthContext: 'export const useAuth = () => ({ user: { role: "owner", username: "c" }, logout() {}, hasPermission: () => true });',
      NutLui: 'export const useGhiDuongTruoc = () => {}; export default "n";',
      DonAppNoi: 'export const useDonApp = () => ({ soMoi: 0 });', ViecNoi: 'export const useViec = () => ({ so: 0 }); export const DaiViec = "d";' };
    const THAT = /(DaiTest|khoQuay|chuaLuu|BanThat\/tinh|\.\/tinh|ngayVN)(\.js)?$/;
    const napMan = async (tep, o) => {   // mỗi lần = trang vừa tải lại ở kho `o`
      sessionStorage.setItem('kho_quay', o); sessionStorage.removeItem('kho_quay_luc');
      const f = JSON.stringify(path.join(SRC, tep));
      const kq = await esbuild.build({ stdin: { contents: `export * from ${f}; export { default as Man } from ${f}; export { dauVe } from 'react'; export { dangKyHoi } from ${JSON.stringify(path.join(SRC, 'utils', 'chuaLuu.js'))};`, resolveDir: GOC },
        bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent', loader: { '.png': 'text' },
        plugins: [{ name: 'vo', setup(b) {
          b.onResolve({ filter: /.*/ }, (x) => { if (x.path === path.join(SRC, tep) || x.kind === 'entry-point' || THAT.test(x.path)) return undefined;
            const c = Object.keys(VO).find((v) => x.path === v || x.path.endsWith('/' + v)); return { path: c || x.path, namespace: 'vo' }; });
          b.onLoad({ filter: /.*/, namespace: 'vo' }, (x) => ({ contents: VO[x.path] || 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Vo() { return null; }) });', loader: 'js' })); } }] });
      const m = { exports: {} }; new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
      m.exports.dangKyHoi?.((h) => { G.hoi = h; }); return m.exports;
    };
    const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.p) { if (f(x)) ra.push(x); duyet(x.p.children, f, ra); } return ra; };
    const chuCua = (x) => (Array.isArray(x) ? x.map(chuCua).join(' ') : x && typeof x === 'object' ? chuCua(x.p?.children) : x === null || x === undefined || x === false || x === true ? '' : String(x));
    const ve = (M, p) => { M.dauVe?.(); return M.Man(p); };
    const bam = async (nut) => { nut?.p.onClick(); await new Promise((x) => { setTimeout(x, 5); }); };
    const DAI = 'components/DaiTest.jsx';
    G.cd = { phien: 7, trang_thai: 'san_sang', don_app_cho: 2, hen_tat: null };
    let M = await napMan(DAI, 'that');
    k('K12 đang ở phần đơn thật giữa lúc test: đầu màn không có dải nào', ve(M, { chuQuan: true }) === null, chuCua(ve(M, { chuQuan: true })));
    G.cd = null; G.mo = true;   // mo: ngăn "Thêm" của điện thoại đang mở
    const L = await napMan('components/Layout.jsx', 'that'), menu = duyet(ve(L), (x) => x.t?.name === 'NoiDungMenu');
    const nutMenu = menu.map((x) => duyet(x.t(x.p), (y) => y.t?.name === 'NutVeTest')).map((ds) => (ds.length === 1 ? { xong: ds[0].p.xong, nut: ds[0].t(ds[0].p) } : null));
    k('K13 nút "Quay lại test" có ở CẢ thanh trái lẫn ngăn "Thêm" của điện thoại, đóng ngăn khi bấm', menu.length === 2 && nutMenu.every((x) => /Quay lại test/.test(chuCua(x?.nut))) && nutMenu.filter((x) => typeof x?.xong === 'function').length === 1,
      [menu.length, nutMenu.map((x) => x && [chuCua(x.nut), typeof x.xong])]);
    G.mo = false; G.cd = { phien: 7, bat_luc: '2026-12-30T08:00:00', hen_tat: null };
    const B = await napMan('pages/BanThat/BanThat.jsx', 'that');
    k('K13b trang Trạng thái quán cũng có nút', duyet(ve(B), (x) => x.t?.name === 'NutVeTest').length === 1);
    let dong = 0; const nut = M.NutVeTest?.({ xong: () => { dong++; } }), tai0 = tai;
    G.tra = { phien: 7, qr_cho: 1 }; await bam(nut);
    k('K14 còn khách chờ quét QR: báo rõ, ở lại phần đơn thật', G.bao.length === 1 && /QR/.test(G.bao[0]) && tai === tai0 && dong === 1, G.bao);
    G.tra = new Error('mất mạng'); G.bao = []; await bam(nut);
    k('K14b mất mạng lúc bấm: có báo lỗi, ở lại', G.bao.length === 1 && /^lỗi: quay lại test/.test(G.bao[0]) && tai === tai0, G.bao);
    G.tra = { phien: 7, qr_cho: 0 }; G.chuaLuu = true; await bam(nut);
    k('K14c màn còn thay đổi chưa lưu: hỏi trước, chưa đi', !!G.hoi && tai === tai0 && sessionStorage.getItem('kho_quay') === 'that'); G.chuaLuu = false;
    await bam(nut);
    k('K15 không còn QR chờ: bấm là về bản test', tai === tai0 + 1 && sessionStorage.getItem('kho_quay') === '7');
    M = await napMan(DAI, 'that'); G.tra = { phien: 0, qr_cho: 0 }; G.bao = []; await bam(M.NutVeTest?.({}));
    k('K15b test vừa tự tắt: báo rõ, không tải lại (giữ giỏ)', tai === tai0 + 1 && /^xong: Test đã tắt/.test(G.bao[0] || '') && sessionStorage.getItem('kho_quay') === '0', G.bao);
    G.cd = { phien: 7, trang_thai: 'san_sang', don_app_cho: 2, hen_tat: null };
    M = await napMan(DAI, '7'); const d7 = chuCua(ve(M, { chuQuan: true }));
    k('K16 đang test: dải vàng, nút Kết thúc, Mở đơn thật còn nguyên; menu không có nút Quay lại test', /ĐANG TEST/.test(d7) && /Kết thúc/.test(d7) && /2 đơn App thật/.test(d7) && /Mở đơn thật/.test(d7) && M.NutVeTest?.({}) === null, d7);
    G.cd = { phien: 0 }; M = await napMan(DAI, '0');
    k('K17 không test: không dải, không nút', ve(M, { chuQuan: true }) === null && M.NutVeTest?.({}) === null);
    k('K11 dải test nằm trong khung mọi màn', /<DaiTest /.test(cs('components/Layout.jsx')) && /nd\?\.dang_test/.test(cs('pages/ManKhach/ManChay.jsx')));
  });
})().catch((e) => k('bài sập', false, e.stack)).finally(() => {
  inRa(`\n  ${dat} đạt · ${hong} hỏng\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong || !dat ? 1 : 0);
});
