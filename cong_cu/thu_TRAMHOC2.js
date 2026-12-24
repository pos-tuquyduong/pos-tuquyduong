#!/usr/bin/env node
/**
 * THỬ TRAM-HOC-2 — "Học lại khổ tem" có nhiều CÁCH (máy tem Xprinter thật bỏ qua GAPDETECT không tham số): trạm dựng byte theo DANH SÁCH TRẮNG,
 * máy chủ mang `cach` trong lệnh thử hoc_kho (cột so_lan_in = số cách, trống = mặc định), màn Trạm in có dòng gập "Thử cách khác".
 *
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho POS:  node cong_cu/thu_TRAMHOC2.js [--goc <thư mục có server/ client/src/ tram_in/ (bản sao đột biến)>]
 *  [T] byte TSPL từng cách (hàm thuần tram_in/may_in.js) · [R] trạm THẬT + POS giả + máy tem giả · [S] máy chủ THẬT · [C] ba danh sách cách bằng nhau
 *  [V] thành phần HocKhoCach vẽ ở Node (renderToStaticMarkup) · [D] màn Trạm in THẬT trong Chromium — in ✓ / ✗ RIÊNG, KHÔNG vào dòng tổng (cổng GitHub
 *  không có Chromium); ca D đỏ vẫn làm bài thoát 1. Số mong đợi viết TAY.
 */
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');

const REPO = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : REPO;
const CS = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_tramhoc2_'));
process.env.JWT_SECRET = 'thu_tramhoc2_' + crypto.randomBytes(8).toString('hex');
const nm = (m) => require(path.join(REPO, 'node_modules', m));
const jwt = nm('jsonwebtoken');
const { createClient } = nm('@libsql/client');

let dat = 0, hong = 0, hongD = 0, soCaD = 0, chuaKiem = 0;
const in1 = (ten, dung, them) => console.log(dung ? `  ✓ ${ten}` : `  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 300) : ''}`);
const k = (ten, dung, them = '') => { if (dung) dat++; else hong++; in1(ten, dung, them); };
const kD = (ten, dung, them = '') => { soCaD++; if (!dung) hongD++; in1(ten, dung, them); };   // ca Chromium: ngoài dòng tổng
const muc = (t) => console.log('\n' + t);
const doan = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten} — sập`, false, e.stack ? e.stack.split('\n').slice(0, 2).join(' ') : e); } };
const moTa = (r) => `HTTP ${r?.status}${r?.j?.code ? ' · ' + r.j.code : ''}${r?.j?.error ? ' · ' + r.j.error : ''}`;
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const tspl = (r, c, kh, lenh) => `SIZE ${r} mm,${c} mm\r\nGAP ${kh} mm,0 mm\r\n${lenh}\r\n`;
const CACH = ['gapdetect_so', 'gapdetect', 'autodetect'];   // viết TAY — thứ tự = "Cách 1, 2, 3" trên màn

// ═══ [T] byte từng cách ═══
let M = {};
function phanByte() {
  muc('[T] tsplHocKho(kho, cach) — danh sách trắng, lạ / thiếu → gapdetect_so');
  try { M = require(path.join(GOC, 'tram_in', 'may_in.js')); } catch (e) { k('T0 nạp may_in.js', false, e.message); }
  const b = (kho, cach) => { try { const x = M.tsplHocKho(kho, cach); return Buffer.isBuffer(x) ? x.toString('ascii') : `không phải Buffer: ${x}`; } catch (e) { return `ném: ${e.message}`; } };
  const K50 = { rong: 50, cao: 30, khe: 4 };
  const mot = tspl(50, 30, 4, 'GAPDETECT 240,32');
  k('T1 gapdetect_so khổ 50 × 30 khe 4 → "SIZE 50 mm,30 mm · GAP 4 mm,0 mm · GAPDETECT 240,32" (8 điểm / mm)', b(K50, 'gapdetect_so') === mot, JSON.stringify(b(K50, 'gapdetect_so')));
  const s2 = b({ rong: 40, cao: 25, khe: 3 }, 'gapdetect_so');
  k('T2 khổ khác 40 × 25 khe 3 → GAPDETECT 200,24', s2 === tspl(40, 25, 3, 'GAPDETECT 200,24'), JSON.stringify(s2));
  const s3 = b({ rong: 50, cao: 25.3, khe: 2.7 }, 'gapdetect_so');
  k('T3 làm tròn: cao 25,3 → 202,4 → 202 (xuống) · khe 2,7 → 21,6 → 22 (lên)', s3 === tspl(50, 25.3, 2.7, 'GAPDETECT 202,22'), JSON.stringify(s3));
  const s3b = b({ rong: 50, cao: 30, khe: 0 }, 'gapdetect_so');
  k('T3b khe 0 (giới hạn dưới KHO_TEM_HAN) → GAPDETECT 240,0', s3b === tspl(50, 30, 0, 'GAPDETECT 240,0'), JSON.stringify(s3b));
  k('T4 gapdetect → GAPDETECT KHÔNG tham số (như TRAM-GON-1)', b(K50, 'gapdetect') === tspl(50, 30, 4, 'GAPDETECT'), JSON.stringify(b(K50, 'gapdetect')));
  k('T5 autodetect → AUTODETECT', b(K50, 'autodetect') === tspl(50, 30, 4, 'AUTODETECT'), JSON.stringify(b(K50, 'autodetect')));
  const la = [undefined, null, '', 'xyz', 'toString', '__proto__', 'constructor', 'AUTODETECT', 'GAPDETECT\r\nPRINT 1,1', 3, ['autodetect'], { cach: 'autodetect' }];
  const sai = la.filter((c) => b(K50, c) !== mot);
  k('T6 cách lạ / thiếu (undefined, null, "", "xyz", "toString", "__proto__", "constructor", "AUTODETECT" hoa, chuỗi lệnh thô, số, mảng, đối tượng) → đúng byte gapdetect_so',
    sai.length === 0, sai.map((c) => `${JSON.stringify(c)} → ${JSON.stringify(b(K50, c))}`).join(' | '));
  const moi = CACH.map((c) => b(K50, c));
  k('T7 mọi cách: không CLS / PRINT / BITMAP (không in tem nào), ba chuỗi khác nhau', moi.every((s) => !/CLS|PRINT|BITMAP/.test(s)) && new Set(moi).size === 3, moi.join(' | '));
}

// ═══ [R] trạm thật ═══
async function phanTram() {
  muc('[R] Trạm thật: báo hoc_kho_cach, gửi máy tem đúng byte theo du_lieu.cach');
  const nhanMay = [];
  const may = net.createServer((s) => {
    const phan = [];
    s.on('data', (d) => {
      if (d[0] === 0x10 && d[1] === 0x04) return s.write(Buffer.from([0, 0, 0]));
      if (d[0] === 0x1b && d[1] === 0x21 && d[2] === 0x3f) return s.write(Buffer.from([0]));
      phan.push(d);
      return undefined;
    });
    s.on('end', () => { if (phan.length) nhanMay.push(Buffer.concat(phan).toString('ascii')); s.end(); });
    s.on('error', () => {});
  });
  await new Promise((r) => may.listen(0, '127.0.0.1', r));
  const kho = { rong: 50, cao: 30, khe: 4 };
  const L = (id, cach) => ({ id, loai: 'hoc_kho', may: 'tem', to_so: 0, so_lien: 1, lan: 1, in_lai: false, so_lan_in: null, du_lieu: { kho, ...(cach === undefined ? {} : { cach }) } });
  const hang = [L(81, 'autodetect'), L(82, 'gapdetect'), L(83), L(84, 'GAPDETECT\r\nPRINT 1,1')];
  const thanNhan = [];
  const xong = [];
  const pos = http.createServer((req, res) => {
    let than = '';
    req.on('data', (d) => { than += d; });
    req.on('end', () => {
      const b = JSON.parse(than || '{}');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (req.url === '/api/pos/in/may/nhan') {
        thanNhan.push(b);
        return res.end(JSON.stringify({ success: true, cau_hinh: { che_do: 2, ip: { bill: '127.0.0.1', tem: '127.0.0.1' }, nhip_giay: 1 }, lenh: hang.shift() || null }));
      }
      xong.push({ id: Number(req.url.split('/').pop()), ...b });
      return res.end('{"success":true}');
    });
  });
  await new Promise((r) => pos.listen(0, '127.0.0.1', r));
  const thuMuc = fs.mkdtempSync(path.join(THU_MUC, 'tram_'));
  const p = spawn(process.execPath, [path.join(GOC, 'tram_in', 'tram_in.js'), `http://127.0.0.1:${pos.address().port}`, thuMuc, `--cong-may=${may.address().port}`,
    `--edge=${path.join(THU_MUC, 'khong_co_trinh_duyet')}`], { stdio: ['pipe', 'ignore', 'pipe'] });
  let loiTram = '';
  p.stderr.on('data', (d) => { loiTram += d; });
  p.stdin.end('khoa_thu\n');
  try {
    const bd = Date.now();
    while (xong.length < 4 && Date.now() - bd < 40000) await ngu(100);
    await ngu(300);
    k('R1 trạm báo ho_tro có CẢ "hoc_kho" lẫn "hoc_kho_cach" ở mọi lượt hỏi việc', thanNhan.length >= 1
      && thanNhan.every((t) => Array.isArray(t.ho_tro) && t.ho_tro.includes('hoc_kho') && t.ho_tro.includes('hoc_kho_cach')), JSON.stringify(thanNhan[0]));
    const mong = [tspl(50, 30, 4, 'AUTODETECT'), tspl(50, 30, 4, 'GAPDETECT'), tspl(50, 30, 4, 'GAPDETECT 240,32'), tspl(50, 30, 4, 'GAPDETECT 240,32')];
    k('R2 bốn lệnh (cach autodetect · gapdetect · THIẾU cach · chuỗi lệnh thô) → máy tem nhận đúng 4 lần theo thứ tự: AUTODETECT · GAPDETECT · GAPDETECT 240,32 · GAPDETECT 240,32',
      bang(nhanMay, mong), `${JSON.stringify(nhanMay)} ${loiTram.slice(0, 200)}`);
    k('R3 báo xong ok cả 4 lệnh (81–84), không mở trình duyệt', bang(xong.map((x) => [x.id, x.ok]), [[81, true], [82, true], [83, true], [84, true]]), JSON.stringify(xong));
  } finally {
    p.kill();
    pos.close();
    may.close();
  }
}

// ═══ [S] máy chủ thật ═══
function goiTho(cong, method, duong, { headers = {}, body } = {}) {
  return new Promise((ok, loi) => {
    const buf = body === undefined ? null : Buffer.from(JSON.stringify(body));
    const h = { ...headers };
    if (buf) { h['Content-Length'] = buf.length; h['Content-Type'] = 'application/json'; }
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers: h }, (res) => {
      const ph = [];
      res.on('data', (d) => ph.push(d));
      res.on('end', () => { let j = {}; try { j = JSON.parse(Buffer.concat(ph).toString('utf8')) || {}; } catch { /* không JSON */ } ok({ status: res.statusCode, j }); });
    });
    yc.on('error', loi);
    if (buf) yc.write(buf);
    yc.end();
  });
}
const congTrong = () => new Promise((ok, loi) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); s.on('error', loi); });
async function moMay() {
  const cong = await congTrong();
  const fileKho = path.join(THU_MUC, 'kho.db');
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(cong), JWT_SECRET: process.env.JWT_SECRET, TURSO_DATABASE_URL: 'file:' + fileKho, NODE_ENV: 'production' };
  const con = spawn(process.execPath, [path.join(GOC, 'server', 'index.js')], { cwd: THU_MUC, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  con.stdout.on('data', (d) => { log = (log + d).slice(-50000); });
  con.stderr.on('data', (d) => { log = (log + d).slice(-50000); });
  process.on('exit', () => { try { con.kill(); } catch { /* đã thoát */ } });
  const han = Date.now() + 60000;
  for (;;) {
    if (con.exitCode !== null) throw new Error('máy thoát sớm: ' + log.slice(-400));
    try { if ((await goiTho(cong, 'GET', '/api/pos/health')).status === 200) break; } catch { /* chưa nghe */ }
    if (Date.now() > han) throw new Error('máy không lên trong 60 s: ' + log.slice(-400));
    await ngu(200);
  }
  const db = createClient({ url: 'file:' + fileKho });
  await db.execute('PRAGMA busy_timeout = 5000');
  const q = async (sql, a = []) => (await db.execute({ sql, args: a })).rows.map((r) => ({ ...r }));
  let ipDem = 10;
  const goi = (method, duong, { ve, body, headers = {} } = {}) => goiTho(cong, method, duong, {
    body, headers: { ...headers, 'cf-connecting-ip': `10.19.0.${++ipDem % 250 + 1}`, ...(ve ? { Authorization: 'Bearer ' + ve } : {}) } });
  const ownerId = Number((await q("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1"))[0].id);
  return { q, goi, ve: jwt.sign({ userId: ownerId }, process.env.JWT_SECRET, { expiresIn: '1h' }) };
}

const IN = '/api/pos/in';
const SAN = { bill: 'san_sang', tem: 'san_sang' };
const CU = ['hoc_kho'];
const MOI = ['hoc_kho', 'hoc_kho_cach'];
async function phanMayChu() {
  muc('[S] Máy chủ thật: POST /in/thu nhận cach (danh sách trắng), lệnh mang cách tới đúng trạm');
  const A = await moMay();
  const PIN = '4821';
  await A.q("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'admin', '2026-11-14T08:00:00')", [nm('bcryptjs').hashSync(PIN, 4)]);
  const KHOA = String((await A.goi('POST', IN + '/tram/khoa', { ve: A.ve, body: { pin: PIN } })).j.khoa || '');
  await A.goi('PUT', IN + '/tram', { ve: A.ve, body: { che_do: 2, ip: {} } });
  const tram = { headers: { Authorization: 'Tram ' + KHOA } };
  const nhan = (hoTro) => A.goi('POST', IN + '/may/nhan', { ...tram, body: { may: SAN, ho_tro: hoTro } });
  const xong = (id) => A.goi('POST', `${IN}/may/xong/${id}`, { ...tram, body: { ok: true } });
  const thu = (body) => A.goi('POST', IN + '/thu', { ve: A.ve, body });
  const tomTat = async () => (await A.goi('GET', IN + '/tom-tat', { ve: A.ve })).j;
  const hang = () => A.q("SELECT id, to_so, trang_thai FROM pos_lenh_in WHERE order_id = 0 ORDER BY id");
  const KHO = { rong: 50, cao: 30, khe: 2 };   // khổ mặc định (chưa cài) — client/src/utils/inPhieu.js KHO_TEM_MAC_DINH

  await nhan(CU);   // trạm cài theo TRAM-GON-1
  const t0 = await tomTat();
  const r0 = await thu({ loai: 'hoc_kho', cach: 'autodetect' });
  k('S1 trạm CŨ (ho_tro chỉ "hoc_kho") → tom-tat hoc_kho_cach = false; gửi cach → 409 TRAM_CHUA_HO_TRO "Cần cài lại trạm in…", không thêm lệnh',
    t0.hoc_kho === true && t0.hoc_kho_cach === false && r0.status === 409 && r0.j.code === 'TRAM_CHUA_HO_TRO' && /cài lại trạm in/i.test(r0.j.error || '')
    && (await hang()).length === 0, `${t0.hoc_kho}/${t0.hoc_kho_cach} ${moTa(r0)} ${(await hang()).length}`);
  const r1 = await thu({ loai: 'hoc_kho' });
  const n1 = await nhan(CU);
  k('S2 trạm CŨ + nút chính (không cach) → 200; trạm cũ nhận lệnh, du_lieu ĐÚNG { kho } (KHÔNG có cach — K5)', r1.status === 200 && n1.j.lenh?.loai === 'hoc_kho'
    && bang(n1.j.lenh?.du_lieu, { kho: KHO }), `${moTa(r1)} ${JSON.stringify(n1.j.lenh?.du_lieu)}`);
  await xong(n1.j.lenh?.id);

  await nhan(MOI);   // cài lại trạm
  const t1 = await tomTat();
  const sai = [];
  for (const body of [{ loai: 'hoc_kho', cach: 'xyz' }, { loai: 'hoc_kho', cach: 'GAPDETECT' }, { loai: 'hoc_kho', cach: 'toString' }, { loai: 'hoc_kho', cach: '' },
    { loai: 'hoc_kho', cach: 2 }, { loai: 'hoc_kho', cach: ['autodetect'] }, { loai: 'hoc_kho', cach: null }, { loai: 'tem', cach: 'autodetect' }]) {
    const r = await thu(body);
    if (!(r.status === 400 && r.j.code === 'CACH_HOC_KHO_SAI')) sai.push(`${JSON.stringify(body)} → ${moTa(r)}`);
  }
  k('S3 trạm MỚI → hoc_kho_cach = true; cach ngoài danh sách ("xyz", lệnh thô "GAPDETECT", "toString", "", số, mảng, null) hoặc cach cho loại "tem" → 400 CACH_HOC_KHO_SAI, không thêm lệnh',
    t1.hoc_kho_cach === true && !sai.length && (await hang()).length === 1, `${t1.hoc_kho_cach} ${sai.join(' | ')}`);
  const r4 = await thu({ loai: 'hoc_kho', cach: 'autodetect' });
  const r4b = await thu({ loai: 'hoc_kho' });
  const n4 = await nhan(MOI);
  k('S4 cach "autodetect" → 200; nút chính khi đang chờ → 409 DANG_CHO_HOC_KHO (một lệnh học khổ một lúc, mọi cách); trạm mới nhận du_lieu { kho, cach: "autodetect" }',
    r4.status === 200 && r4b.status === 409 && r4b.j.code === 'DANG_CHO_HOC_KHO' && bang(n4.j.lenh?.du_lieu, { kho: KHO, cach: 'autodetect' }),
    `${moTa(r4)} ${moTa(r4b)} ${JSON.stringify(n4.j.lenh?.du_lieu)}`);
  await xong(n4.j.lenh?.id);
  const r5 = await thu({ loai: 'hoc_kho' });
  const n5 = await nhan(MOI);
  k('S5 nút chính (không cach) trên trạm mới → du_lieu.cach = mặc định "gapdetect_so"', r5.status === 200 && bang(n5.j.lenh?.du_lieu, { kho: KHO, cach: 'gapdetect_so' }),
    JSON.stringify(n5.j.lenh?.du_lieu));
  await xong(n5.j.lenh?.id);
  const r6 = await thu({ loai: 'hoc_kho', cach: 'gapdetect' });
  const n6cu = await nhan(CU);
  const conCho = (await hang()).find((l) => Number(l.id) === r6.j.ids?.[0])?.trang_thai;
  const n6 = await nhan(MOI);
  k('S6 lệnh "Cách 2" đang chờ: trạm CŨ hỏi việc → KHÔNG nhận (lệnh vẫn chờ); trạm mới → nhận với cach "gapdetect"', r6.status === 200 && n6cu.j.lenh === null
    && conCho === 'cho' && bang(n6.j.lenh?.du_lieu, { kho: KHO, cach: 'gapdetect' }), `${moTa(r6)} ${JSON.stringify(n6cu.j.lenh)?.slice(0, 80)} ${conCho} ${JSON.stringify(n6.j.lenh?.du_lieu)}`);
  await xong(n6.j.lenh?.id);
  await nhan(CU);
  const r7cu = await A.goi('POST', `${IN}/lenh/${n6.j.lenh?.id}/in-lai`, { ve: A.ve, body: {} });
  await nhan(MOI);
  const r7 = await A.goi('POST', `${IN}/lenh/${n6.j.lenh?.id}/in-lai`, { ve: A.ve, body: {} });
  const n7 = await nhan(MOI);
  k('S7 "In lại" lệnh Cách 2: trạm cũ → 409 TRAM_CHUA_HO_TRO; trạm mới → 200 và lệnh mới GIỮ cach "gapdetect"', r7cu.status === 409 && r7cu.j.code === 'TRAM_CHUA_HO_TRO'
    && r7.status === 200 && bang(n7.j.lenh?.du_lieu, { kho: KHO, cach: 'gapdetect' }), `${moTa(r7cu)} ${moTa(r7)} ${JSON.stringify(n7.j.lenh?.du_lieu)}`);
  await xong(n7.j.lenh?.id);
  const r8 = await thu({ loai: 'tem' });
  const n8 = await nhan(MOI);
  k('S8 In thử tem (không cach) trên trạm mới → 200, trạm nhận tem mẫu như cũ (K5)', r8.status === 200 && n8.j.lenh?.loai === 'tem' && n8.j.lenh?.du_lieu?.thu === true, `${moTa(r8)} ${n8.j.lenh?.loai}`);
  await xong(n8.j.lenh?.id);
  // K5: lệnh THẬT luôn có so_lan_in (số lần in bill, quayGuiIn) — phép "lệnh có cách chỉ cho trạm hiểu cách" chỉ áp cho học khổ, trạm CHƯA cài lại vẫn in đơn
  const code = `ORD-20261208-${crypto.randomBytes(3).toString('hex')}`;
  await A.q(`INSERT INTO pos_orders (code, customer_name, subtotal, total, payment_method, cash_amount, status, payment_status, created_at, created_by)
    VALUES (?, 'Khách lẻ', 30000, 30000, 'cash', 30000, 'completed', 'paid', '2026-12-08T10:00:00', 'thu_ngan')`, [code]);
  const don = Number((await A.q('SELECT id FROM pos_orders WHERE code = ?', [code]))[0].id);
  await A.q("INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price) VALUES (?, 1, 'EP-CAM', 'Nước ép cam', 1, 30000, 30000)", [don]);
  const g9 = await A.goi('POST', IN + '/lenh', { ve: A.ve, body: { order_id: don, loai: ['bill'] } });
  const lan9 = (await A.q('SELECT so_lan_in FROM pos_lenh_in WHERE order_id = ?', [don]))[0]?.so_lan_in;
  const n9 = await nhan(CU);
  k('S9 trạm CŨ (chưa cài lại) vẫn nhận bill đơn THẬT (lệnh thật có so_lan_in khác NULL — phép lọc cách chỉ áp cho học khổ, K5)',
    g9.status === 200 && lan9 !== null && lan9 !== undefined && n9.j.lenh?.loai === 'bill' && n9.j.lenh?.du_lieu?.order?.id === don,
    `${moTa(g9)} so_lan_in ${lan9} ${JSON.stringify(n9.j.lenh)?.slice(0, 100)}`);
}

// ═══ [C] ba danh sách cách ═══
let T = {};
async function phanDanhSach() {
  muc('[C] Ba nơi (trạm · máy chủ · màn) cùng MỘT danh sách cách; mặc định ở MỘT hằng số máy chủ');
  try { T = await import(pathToFileURL(path.join(CS, 'utils', 'tramIn.js')).href); } catch (e) { k('C0 nạp tramIn.js', false, e.message); }
  const nguon = fs.readFileSync(path.join(GOC, 'server', 'utils', 'hangDoiIn.js'), 'utf8');
  const m = /const CACH_HOC_KHO = (\[[^\]]*\]);/.exec(nguon);
  let may = null;
  try { may = m && JSON.parse(m[1].replace(/'/g, '"')); } catch { /* sai dạng */ }
  const man = Array.isArray(T.CACH_HOC_KHO) ? T.CACH_HOC_KHO.map((c) => c.cach) : null;
  k('C1 trạm (may_in.js) = máy chủ (hangDoiIn.js) = màn (tramIn.js) = ["gapdetect_so", "gapdetect", "autodetect"] (thứ tự = Cách 1, 2, 3)',
    bang(M.CACH_HOC_KHO, CACH) && bang(may, CACH) && bang(man, CACH), `${JSON.stringify(M.CACH_HOC_KHO)} ${JSON.stringify(may)} ${JSON.stringify(man)}`);
  const md = nguon.match(/CACH_HOC_KHO_MAC_DINH = '[^']*'/g) || [];
  const api = fs.readFileSync(path.join(CS, 'utils', 'api.js'), 'utf8');
  const idx = fs.readFileSync(path.join(CS, 'pages', 'TramIn', 'index.jsx'), 'utf8');
  k('C3 (tĩnh — cổng không có Chromium) api.js inTramApi.hocKho(cach) → POST /in/thu { loai: "hoc_kho", cach }; màn gắn HocKhoCach hien = hoc_kho_cach, nút → hocKho(c.cach)',
    /\bhocKho: \(cach\) => api\.post\('\/in\/thu', \{ loai: 'hoc_kho', cach \}\)/.test(api) && /<HocKhoCach hien=\{tt\.hoc_kho_cach\}/.test(idx)
    && (idx.match(/inTramApi\.hocKho\(c\.cach\)/g) || []).length === 1, '');
  k('C2 máy chủ: đúng MỘT dòng CACH_HOC_KHO_MAC_DINH = \'gapdetect_so\' (đổi cách mặc định không phải cài lại trạm)', bang(md, ["CACH_HOC_KHO_MAC_DINH = 'gapdetect_so'"]), JSON.stringify(md));
}

// ═══ [V] thành phần HocKhoCach ở Node ═══
async function dongGoi(noi, nenTang, gia = {}) {
  const esbuild = require(path.join(REPO, 'client', 'node_modules', 'esbuild'));
  const thayThe = { name: 'gia', setup(b) {
    b.onResolve({ filter: /.*/ }, (a) => {
      if (!/TramIn[\\/]index\.jsx$/.test(a.importer)) return undefined;
      const ten = Object.keys(gia).find((x) => a.path.endsWith(x));
      return ten ? { path: ten, namespace: 'gia' } : undefined;
    });
    b.onLoad({ filter: /.*/, namespace: 'gia' }, (a) => ({ contents: gia[a.path], loader: 'js', resolveDir: path.join(CS, 'pages', 'TramIn') }));
  } };
  const kq = await esbuild.build({ stdin: { contents: noi, resolveDir: path.join(REPO, 'client'), loader: 'js' }, bundle: true, write: false,
    format: nenTang === 'node' ? 'cjs' : 'iife', platform: nenTang === 'node' ? 'node' : 'browser', jsx: 'automatic', plugins: [thayThe],
    loader: { '.css': 'empty', '.png': 'dataurl', '.svg': 'dataurl', '.jpg': 'dataurl' },
    nodePaths: [path.join(REPO, 'client', 'node_modules')], define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{"MODE":"production","PROD":true}' }, logLevel: 'silent' });
  if (nenTang !== 'node') return kq.outputFiles[0].text;
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}
const HUONG_DAN = 'Bấm từng cách, cách nào làm máy tem chạy ra vài tem rồi dừng đúng mép là được — nhắn chat tên cách đó.';
const FEED = 'Hoặc giữ nút FEED trên máy tem 2–3 giây tới khi kêu bíp.';
const TEN = ['Cách 1 — đo theo khổ đã cài', 'Cách 2 — tự đo khe', 'Cách 3 — tự dò giấy'];
async function phanVe() {
  muc('[V] Thành phần HocKhoCach (dòng gập "Thử cách khác") vẽ ở Node');
  const V = await dongGoi(`export { HocKhoCach } from ${JSON.stringify(path.join(CS, 'pages', 'TramIn', 'HocKhoCach.jsx'))};
export { renderToStaticMarkup } from 'react-dom/server'; export { createElement } from 'react';`, 'node');
  const ve = (p) => V.renderToStaticMarkup(V.createElement(V.HocKhoCach, { mo: false, doiMo: () => {}, gui: () => {}, ban: false, ...p }));
  const chu = (h) => h.replace(/<[^>]*>/g, '\n').replace(/&amp;/g, '&').split('\n').map((s) => s.trim()).filter(Boolean);
  k('V1 trạm chưa báo hoc_kho_cach (hien false) → không vẽ gì', ve({ hien: false }) === '' && ve({ hien: undefined }) === '', ve({ hien: false }).slice(0, 120));
  const dong = ve({ hien: true });
  k('V2 hien true, mặc định THU: đúng MỘT nút "▸ Máy tem không chạy? Thử cách khác" (aria-expanded false), chưa có nút cách / câu hướng dẫn',
    bang(chu(dong), ['▸ Máy tem không chạy? Thử cách khác']) && (dong.match(/<button/g) || []).length === 1 && /aria-expanded="false"/.test(dong), dong.slice(0, 300));
  const mo = ve({ hien: true, mo: true });
  k('V3 mở ra: "▾ …" + 3 nút đúng tên + câu hướng dẫn + nhắc FEED (đúng thứ tự)', bang(chu(mo), ['▾ Máy tem không chạy? Thử cách khác', ...TEN, HUONG_DAN, FEED])
    && (mo.match(/<button/g) || []).length === 4 && /aria-expanded="true"/.test(mo), JSON.stringify(chu(mo)));
  const ban = ve({ hien: true, mo: true, ban: true });
  k('V4 đang bận (ban) → 3 nút cách disabled, nút gập vẫn bấm được', (ban.match(/<button[^>]*disabled/g) || []).length === 3, ban.slice(0, 300));
  k('V5 tên nút trong tramIn.js CACH_HOC_KHO đúng 3 tên (viết tay)', bang(T.CACH_HOC_KHO?.map((c) => c.ten), TEN), JSON.stringify(T.CACH_HOC_KHO));
  // bấm: gọi thẳng hàm thành phần (không trạng thái) rồi đi cây phần tử, gọi onClick từng nút theo thứ tự
  const goi = [];
  const nut = [];
  const di = (e) => { if (Array.isArray(e)) e.forEach(di); else if (e && typeof e === 'object' && e.props) { if (e.type === 'button') nut.push(e); di(e.props.children); } };
  try { di(V.HocKhoCach({ hien: true, mo: true, ban: false, doiMo: () => goi.push('doiMo'), gui: (c) => goi.push(c?.cach) })); } catch (e) { goi.push('ném: ' + e.message); }
  nut.forEach((b) => b.props.onClick?.());
  k('V6 bấm nút gập → doiMo; bấm Cách 1, 2, 3 → gui nhận đúng cách gapdetect_so · gapdetect · autodetect (thứ tự)', bang(goi, ['doiMo', ...CACH]), JSON.stringify(goi));
}

// ═══ [D] màn thật trong Chromium ═══
async function phanManHinh() {
  muc('[D] Màn Trạm in THẬT (Chromium, 390 px) — ngoài dòng tổng');
  let pw = null;
  try { pw = nm('playwright'); } catch { /* không có */ }
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  let br = null;
  // QUYEN-THEM-1 (chủ quán duyệt 23.12): khối cài trạm in mở theo quyền thêm qt_may_in (cùng mã cổng máy chủ in.js), quản lý được trao gõ PIN duyệt của mình
  {
    const tram = fs.readFileSync(path.join(CS, 'pages', 'TramIn', 'index.jsx'), 'utf8');
    k('Q1 TramIn: chuQuan = hasPermission(\'qt_may_in\'); ô PIN của CaiTram đổi tên theo vai (PIN chủ quán / PIN duyệt của bạn)',
      /const chuQuan = hasPermission\('qt_may_in'\);/.test(tram) && /tenPin=\{user\?\.role === 'owner' \? 'PIN chủ quán' : 'PIN duyệt của bạn'\}/.test(tram));
  }
  try { br = pw ? await pw.chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--no-sandbox'] }) : null; } catch { /* không mở được */ }
  if (!br) { chuaKiem++; console.log('  ⚠ CHƯA KIỂM [D]: không có Chromium — chủ quán thử tay A5'); return; }
  try {
    const js = await dongGoi(`import TramIn from ${JSON.stringify(path.join(CS, 'pages', 'TramIn', 'index.jsx'))};
import { createRoot } from 'react-dom/client'; import { createElement as h } from 'react'; import { MemoryRouter } from 'react-router-dom';
const d = document.createElement('div'); document.body.appendChild(d);
createRoot(d).render(h(MemoryRouter, { initialEntries: ['/tram-in'] }, h(TramIn)));`, 'browser', {
      'utils/api': `export * from ${JSON.stringify(path.join(CS, 'utils', 'api.js'))};
export const inTramApi = { ds: async () => window.__ds, inLai: async () => ({}), thu: async (...a) => { window.__goi.push(['thu', ...a]); return {}; },
  hocKho: async (...a) => { window.__goi.push(['hocKho', ...a]); return {}; },
  tamDungApp: async () => ({}), tram: async () => ({ data: { che_do: 2, ip: {}, mac: {} } }), inTay: async () => ({ so_lenh: 0 }) };`,
      // QUYEN-THEM-1: màn Trạm in hỏi quyền qt_may_in qua hasPermission (chủ quán hoặc quản lý được trao) — nhân viên: không có
      'contexts/AuthContext': 'export const useAuth = () => ({ user: { role: "staff" }, hasPermission: () => false });',
    });
    const hoc = { id: 9001, order_id: 0, loai: 'hoc_kho', to_so: 0, so_lien: 1, lan: 1, in_lai: false, nguon: 'thu', trang_thai: 'cho', tao_luc: '2026-12-08T10:00:00', tao_boi: 'Lan' };
    const ds = { lenh: [hoc], tom_tat: { bat: true, tram_song: true, may: { bill: 'san_sang', tem: 'san_sang' }, hoc_kho: true, hoc_kho_cach: false } };
    const trang = await br.newPage({ viewport: { width: 390, height: 900 } });
    const loiTrang = [];
    trang.on('pageerror', (e) => loiTrang.push(String(e).slice(0, 160)));
    await trang.route('http://tram-in.thu/**', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>' }));
    await trang.goto('http://tram-in.thu/');
    await trang.evaluate((d) => { window.__ds = d; window.__goi = []; }, ds);
    await trang.addScriptTag({ content: js });
    await trang.getByRole('button', { name: 'Học lại khổ tem' }).waitFor({ timeout: 8000 });
    const gap = trang.getByRole('button', { name: /Máy tem không chạy\? Thử cách khác/ });
    kD('D1 trạm chưa báo hoc_kho_cach → KHÔNG có dòng gập (nút chính vẫn có)', (await gap.count()) === 0 && (await trang.getByRole('button', { name: 'Học lại khổ tem' }).count()) === 1,
      `${await gap.count()} ${loiTrang}`);
    await trang.evaluate(() => { window.__ds = { ...window.__ds, tom_tat: { ...window.__ds.tom_tat, hoc_kho_cach: true } }; });
    await gap.waitFor({ timeout: 8000 }).catch(() => {});
    const truoc = await trang.getByRole('button', { name: /^Cách \d/ }).count();
    await gap.click({ timeout: 2000 }).catch(() => {});
    const sau = await trang.getByRole('button', { name: /^Cách \d/ }).count();
    await trang.getByRole('button', { name: 'Cách 3 — tự dò giấy' }).click({ timeout: 2000 }).catch(() => {});
    await trang.getByRole('button', { name: 'Học lại khổ tem' }).click({ timeout: 2000 }).catch(() => {});
    await ngu(300);
    const goi = await trang.evaluate(() => window.__goi);
    kD('D2 trạm báo hoc_kho_cach → dòng gập hiện, thu sẵn (0 nút cách); bấm → 3 nút; bấm "Cách 3" → hocKho("autodetect"); nút chính → thu("hoc_kho") không cach; không lỗi trang',
      truoc === 0 && sau === 3 && bang(goi, [['hocKho', 'autodetect'], ['thu', 'hoc_kho']]) && loiTrang.length === 0, `${truoc} → ${sau} ${JSON.stringify(goi)} ${loiTrang}`);
  } catch (e) {
    kD('D — sập', false, e.message.split('\n')[0]);
  } finally { await br.close(); }
}

(async () => {
  phanByte();
  await doan('trạm', phanTram);
  await doan('máy chủ', phanMayChu);
  await doan('danh sách', phanDanhSach);
  await doan('vẽ', phanVe);
  await phanManHinh();
})().catch((e) => k('bài sập', false, e.stack)).finally(() => {
  console.log(`\nChromium [D]: ${soCaD - hongD}/${soCaD} đạt${hongD ? ` · ${hongD} HỎNG` : ''}${chuaKiem ? ' · CHƯA KIỂM' : ''} (ngoài dòng tổng)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong || hongD ? 1 : 0);
});
