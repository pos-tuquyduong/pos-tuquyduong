#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ TRAM-MAC-1 — trạm in tự tìm lại máy in theo MAC khi IP đổi (DHCP), POS nhận IP mới an toàn.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_TRAMMAC1.js [--goc <thư mục có server/ + client/src/ + tram_in/ (bản sao đột biến)>]
 *  [U] hàm thuần của tram_in/tim_may.js: phân tích ARP, dải dò, luật dò, trần song song.
 *  [S] máy chủ THẬT (server/index.js) trên kho TẠM; trạm giả gọi /may/nhan bằng khoá trạm. Số mong đợi viết TAY.
 *  [E] trạm THẬT (tram_in.js) + POS giả + máy in giả trên 127.0.0.x (cùng cổng, dời địa chỉ) + bảng ARP tệp (--arp) + giao diện giả (--mang)
 *      + trình duyệt thật (Chromium của máy mây). Không có Chromium → [E] ghi CHƯA KIỂM (không đếm là đạt).
 *  [R] máy chủ trong tiến trình (hangDoiIn thật + kho tệp tạm): chen một lần ghi giữa câu đọc và câu ghi → khoá chống đua.
 *  [C] màn Trạm in (dựng MayInMac.jsx thật bằng esbuild + React).
 *  CHƯA KIỂM ở đây: `arp -a` thật của Windows + mạng quán thật (chủ quán thử tay — trang_thai.md).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const GOC = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC_THU = iG > 0 ? path.resolve(process.argv[iG + 1]) : GOC;
const SV = path.join(GOC_THU, 'server');
const CS = path.join(GOC_THU, 'client', 'src');
const TRAM = path.join(GOC_THU, 'tram_in');
const DIST = path.join(GOC, 'client', 'dist');
const CHROMIUM = '/opt/pw-browsers/chromium';
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_tmac1_'));
process.env.JWT_SECRET = 'thu_tmac1_' + crypto.randomBytes(8).toString('hex');
const nm = (m) => require(path.join(GOC, 'node_modules', m));
const jwt = nm('jsonwebtoken');
const bcrypt = nm('bcryptjs');
const { createClient } = nm('@libsql/client');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doan = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten} — sập`, false, e.stack ? e.stack.split('\n').slice(0, 2).join(' ') : e); } };
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const doi = async (dk, ms) => { const bd = Date.now(); while (!dk() && Date.now() - bd < ms) await ngu(50); return dk(); };
const moTa = (r) => `HTTP ${r?.status}${r?.j?.code ? ' · ' + r.j.code : ''}`;
const MAC = '6C:C1:47:55:0D:54';
const MAC2 = 'AA:BB:CC:00:11:22';

function goiTho(cong, method, duong, { headers = {}, body } = {}) {
  return new Promise((ok, loi) => {
    const buf = body === undefined ? null : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    const h = { ...headers };
    if (buf) { h['Content-Length'] = buf.length; h['Content-Type'] = 'application/json'; }
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers: h }, (res) => {
      const ph = [];
      res.on('data', (d) => ph.push(d));
      res.on('end', () => {
        let j = null; try { j = JSON.parse(Buffer.concat(ph).toString('utf8')); } catch { /* không phải JSON */ }
        ok({ status: res.statusCode, j: j && typeof j === 'object' ? j : {} });
      });
    });
    yc.on('error', loi);
    if (buf) yc.write(buf);
    yc.end();
  });
}
const congTrong = () => new Promise((ok, loi) => {
  const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); });
  s.on('error', loi);
});

// ═══ U · hàm thuần ═══
async function phanU() {
  muc('[U] tram_in/tim_may.js — hàm thuần (A1, A2)');
  const T = require(path.join(TRAM, 'tim_may.js'));
  k('U0 hằng số có tên: MAT_LIEN_TIEP 2 · DO_LAI_MS 60 000 · TRAN_DIA_CHI 1 024 · DO_SONG_SONG 64',
    T.MAT_LIEN_TIEP === 2 && T.DO_LAI_MS === 60000 && T.TRAN_DIA_CHI === 1024 && T.DO_SONG_SONG === 64, JSON.stringify([T.MAT_LIEN_TIEP, T.DO_LAI_MS, T.TRAN_DIA_CHI, T.DO_SONG_SONG]));

  const win = ['', 'Interface: 192.168.1.2 --- 0xb', '  Internet Address      Physical Address      Type',
    '  192.168.1.1           a0-b1-c2-d3-e4-f5     dynamic', '  192.168.1.4           6c-c1-47-55-0d-54     dynamic',
    '  192.168.1.255         ff-ff-ff-ff-ff-ff     static', '  224.0.0.22            01-00-5e-00-00-16     static', ''].join('\r\n');
  const b1 = T.phanTichArp(win);
  k('U1 ARP Windows (`6c-c1-…`, CRLF) → MAC chuẩn một dạng HOA, hai chấm; quảng bá FF… / multicast 01-00-5e bỏ', b1.get('192.168.1.4') === MAC
    && b1.get('192.168.1.1') === 'A0:B1:C2:D3:E4:F5' && b1.size === 2, JSON.stringify([...b1]));
  const lin = '? (192.168.1.11) at 6c:c1:47:55:0d:54 [ether] on eth0\n192.168.1.12  6C:C1:47:55:0D:55  dynamic\n';
  const b2 = T.phanTichArp(lin);
  k('U1b ARP dạng `6c:c1:…` (Linux `(ip) at mac`) và `6C:C1:…` → cùng dạng chuẩn', b2.get('192.168.1.11') === MAC && b2.get('192.168.1.12') === '6C:C1:47:55:0D:55',
    JSON.stringify([...b2]));
  const rac = ['Interface: 192.168.1.2 --- 0xb', '  192.168.1.255  ff-ff-ff-ff-ff-ff  static', '  192.168.1.13  00-00-00-00-00-00  invalid',
    '  192.168.1.14  6c-c1-47-55-0d  dynamic', '  999.1.1.1  6c-c1-47-55-0d-56  dynamic', '? (192.168.1.15) at <incomplete> on eth0',
    '  192.168.1.16  6c-c1-47-55-0d-5g  dynamic', 'rác hoàn toàn', '  Internet Address      Physical Address      Type'].join('\n');
  const b3 = T.phanTichArp(rac);
  k('U2 dòng rác (Interface, tiêu đề, quảng bá FF…, 00…, thiếu byte, IP sai, <incomplete>, chữ không phải hex) → bỏ hết', b3.size === 0, JSON.stringify([...b3]));
  k('U2b chuanMac: `6c-c1-47-55-0d-54` và `6C:C1:47:55:0D:54` → cùng một chuỗi; thiếu byte → null', T.chuanMac('6c-c1-47-55-0d-54') === MAC
    && T.chuanMac('6C:C1:47:55:0D:54') === MAC && T.chuanMac('6c-c1-47-55-0d') === null);

  const gd = {
    eth: [{ family: 'IPv4', internal: false, address: '192.168.1.2', cidr: '192.168.1.2/24' }, { family: 'IPv6', internal: false, address: 'fe80::1', cidr: 'fe80::1/64' }],
    lo: [{ family: 'IPv4', internal: true, address: '127.0.0.1', cidr: '127.0.0.1/8' }],
    cong: [{ family: 'IPv4', internal: false, address: '8.8.4.4', cidr: '8.8.4.4/24' }],
    apipa: [{ family: 'IPv4', internal: false, address: '169.254.3.4', cidr: '169.254.3.4/16' }],
    wifi: [{ family: 4, internal: false, address: '10.0.0.7', cidr: '10.0.0.7/24' }],
    diem: [{ family: 'IPv4', internal: false, address: '172.16.5.5', cidr: '172.16.5.5/32' }],
  };
  const m = T.mangNoiBo(gd);
  k('U3 mangNoiBo: chỉ IPv4 NỘI BỘ không loopback của chính máy (bỏ IPv6, 127, IP công khai, 169.254, /32)', JSON.stringify(m) === JSON.stringify(['10.0.0.7/24', '192.168.1.2/24']),
    JSON.stringify(m));
  const d24 = T.daiDo(['192.168.1.2/24']);
  k('U3b /24 → 253 địa chỉ: .1 … .254 trừ chính máy (.2); không .0 (mạng), không .255 (quảng bá)', d24.length === 253 && d24.includes('192.168.1.1')
    && d24.includes('192.168.1.254') && !d24.includes('192.168.1.0') && !d24.includes('192.168.1.255') && !d24.includes('192.168.1.2'), d24.length);
  const d23 = T.daiDo(['192.168.2.9/23']);
  k('U3c /23 → 509 địa chỉ (192.168.2.1 … 192.168.3.254 trừ chính máy) — theo mặt nạ thật, không cố định 192.168.1.x', d23.length === 509 && d23.includes('192.168.3.254')
    && d23.includes('192.168.2.1') && !d23.includes('192.168.3.255'), d23.length);
  const d22 = T.daiDo(['192.168.4.9/22']);
  k('U3d /22 (đúng 1 024 ô) → 1 021 địa chỉ (ngay dưới trần: không bị cắt)', d22.length === 1021 && d22.includes('192.168.7.254'), d22.length);
  const d16 = T.daiDo(['10.5.6.7/16']);
  k('U3e /16 → cắt ở trần: khối 1 024 ô căn theo bội 1 024, chứa máy (10.5.4.0 … 10.5.7.255) trừ chính máy = 1 023; không 10.5.8.0', d16.length === 1023 && d16.includes('10.5.4.0')
    && d16.includes('10.5.7.255') && !d16.includes('10.5.8.0') && !d16.includes('10.5.3.255'), d16.length);
  const d2 = T.daiDo(['10.5.6.7/16', '10.9.6.7/16']);
  k('U3f hai giao diện /16 → tổng vẫn ≤ 1 024 (trần chung)', d2.length === 1024, d2.length);
  const ao = T.daiDo(['10.147.17.5/16', '172.25.160.1/20', '192.168.1.10/24']);
  k('U3g máy có card ảo / VPN (mạng lớn) + mạng quán /24 → mạng nhỏ dò TRƯỚC: đủ 253 địa chỉ 192.168.1.x nằm trong trần', ao.length === 1024
    && ao.filter((x) => x.startsWith('192.168.1.')).length === 253 && ao.slice(0, 253).every((x) => x.startsWith('192.168.1.')), ao.slice(0, 3).join());
  const ut = T.daiDo(['192.168.1.10/24', '10.147.17.5/24', '172.25.160.1/20'], ['10.147.17.200']);
  k('U3h mạng chứa IP cũ của máy in dò TRƯỚC mạng khác cùng cỡ đứng trước nó trong danh sách', ut.slice(0, 253).every((x) => x.startsWith('10.147.17.')), ut.slice(0, 2).join());

  const nd = (x) => T.nenDo({ coMac: true, mat: 2, doLuc: 0, bayGio: 60000, ...x });
  k('U4 luật dò: có MAC, mất 2 lần liên tiếp, cách lần trước 60 s → DÒ', nd({}) === true);
  k('U4b mất 1 lần → KHÔNG dò (ngay dưới ngưỡng); 3 lần → dò', nd({ mat: 1 }) === false && nd({ mat: 3 }) === true);
  k('U4c cách lần dò trước 59 999 ms → KHÔNG dò (ngay dưới trần); 60 000 ms → dò', nd({ doLuc: 1 }) === false && nd({ doLuc: 0 }) === true);
  k('U4e chưa học MAC → KHÔNG dò (giữ như cũ); không truyền coMac → không dò', nd({ coMac: false }) === false && nd({ coMac: undefined, mat: 9 }) === false);

  let dang = 0, dinh = 0;
  const daThu = [];
  await T.goNhieu(Array.from({ length: 200 }, (_, i) => `10.0.${i >> 8}.${i & 255}`), 9100, async (ip) => {
    dang++; dinh = Math.max(dinh, dang); daThu.push(ip); await ngu(3); dang--;
  });
  k('U6 thử nối song song có trần: 200 địa chỉ → đỉnh đồng thời đúng 64, mỗi địa chỉ đúng một lần', dinh === 64 && daThu.length === 200 && new Set(daThu).size === 200,
    `đỉnh ${dinh} · ${daThu.length}`);

  const sv = await new Promise((r) => { const s = net.createServer((c) => c.destroy()).listen(0, '127.0.0.1', () => r(s)); });
  const cong = sv.address().port;
  const tim = async (bang, dsMac = [MAC], uuTien = []) => Object.fromEntries(await T.timTheoMac(dsMac, { mang: ['127.0.0.2/29'], cong, uuTien,
    docArp: async () => new Map(bang) }));
  const r1 = await tim([['127.0.0.1', MAC]]);
  const r2 = await tim([['127.0.0.1', MAC2]]);
  const r3 = await tim([['127.0.0.9', MAC]]);
  k('U5 timTheoMac: ARP có MAC trùng trong dải → IP đó; MAC KHÁC → không; MAC trùng mà NGOÀI dải dò → không', r1[MAC] === '127.0.0.1'
    && !Object.keys(r2).length && !Object.keys(r3).length, JSON.stringify([r1, r2, r3]));
  const r4 = await tim([['127.0.0.3', MAC], ['127.0.0.5', MAC]], [MAC], ['127.0.0.3']);
  k('U5b mục ARP cũ (IP cũ → MAC máy in) đứng TRƯỚC IP mới → vẫn trả IP mới (bỏ IP đang lưu)', r4[MAC] === '127.0.0.5', JSON.stringify(r4));
  const r5 = await tim([['127.0.0.3', MAC2], ['127.0.0.5', MAC]], [MAC, MAC2]);
  // dây chuyền: bill .3 → .5, tem .5 → .6 cùng lượt; mục cũ của chính máy (.3 → bill, .5 → tem) vẫn bị bỏ
  const r6 = await tim([['127.0.0.3', MAC], ['127.0.0.5', MAC], ['127.0.0.6', MAC2]], [MAC, MAC2], ['127.0.0.3', '127.0.0.5']);
  sv.close();
  k('U5d chỉ bỏ IP cũ của CHÍNH máy có MAC đó: bill tìm thấy ở IP cũ của tem (dây chuyền) · tem ở IP mới; mục cũ .3 của bill (đứng trước) vẫn bỏ',
    r6[MAC] === '127.0.0.5' && r6[MAC2] === '127.0.0.6', JSON.stringify(r6));
  k('U5c MỘT lần dò tìm cùng lúc nhiều máy (bill + tem mất cùng lượt)', r5[MAC] === '127.0.0.5' && r5[MAC2] === '127.0.0.3', JSON.stringify(r5));
  const tinh = doc(path.join(TRAM, 'tim_may.js'));
  k('U7 tim_may.js KHÔNG mở cổng nghe (không createServer / .listen()', !!tinh && !/createServer|\.listen\(/.test(tinh));
}

// ═══ S · máy chủ thật ═══
async function moMay() {
  const cong = await congTrong();
  const fileKho = path.join(THU_MUC, 'kho.db');
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(cong), JWT_SECRET: process.env.JWT_SECRET,
    TURSO_DATABASE_URL: 'file:' + fileKho, NODE_ENV: 'production' };
  const con = spawn(process.execPath, [path.join(SV, 'index.js')], { cwd: THU_MUC, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  con.stdout.on('data', (d) => { log = (log + d).slice(-300000); });
  con.stderr.on('data', (d) => { log = (log + d).slice(-300000); });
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
    body, headers: { ...headers, 'cf-connecting-ip': `10.17.${Math.floor(++ipDem / 200)}.${ipDem % 200 + 1}`, ...(ve ? { Authorization: 'Bearer ' + ve } : {}) } });
  const ownerId = Number((await q("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1"))[0].id);
  return { q, goi, vePos: jwt.sign({ userId: ownerId }, process.env.JWT_SECRET, { expiresIn: '1h' }) };
}

const IN = '/api/pos/in';
async function phanS() {
  muc('[S] Máy chủ thật: học MAC, đổi IP an toàn (A1, A4)');
  const A = await moMay();
  const PIN = '4821';
  await A.q("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'admin', '2026-12-07T08:00:00')", [bcrypt.hashSync(PIN, 4)]);
  const KHOA = String((await A.goi('POST', IN + '/tram/khoa', { ve: A.vePos, body: { pin: PIN } })).j.khoa || '');
  const nhan = (body, khoa = KHOA) => A.goi('POST', IN + '/may/nhan', { headers: khoa === null ? {} : { Authorization: 'Tram ' + khoa }, body });
  const datTram = (cheDo, ip) => A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: cheDo, ip } });
  const xem = async () => (await A.goi('GET', IN + '/tram', { ve: A.vePos })).j.data || {};
  const bao = (ip, mac, tu, may = 'bill') => nhan({ may: {}, dia_chi: { [may]: { ip, mac, tu } } });

  await doan('S', async () => {
    const cot = (await A.q('PRAGMA table_info(pos_tram_in)')).map((c) => c.name);
    const buoc = await A.q('SELECT ten FROM pos_nang_cap WHERE so = 72');
    k('D1 bước 072 chạy lúc khởi động: pos_tram_in có cột `mac`; pos_nang_cap ghi số 72', cot.includes('mac') && /^072_/.test(buoc[0]?.ten || ''), JSON.stringify([cot, buoc]));
    const cd = await datTram(2, { bill: '192.168.1.4', tem: '192.168.1.5' });
    const s0 = await nhan({ may: { bill: 'san_sang' } });
    k('S0 K5 trạm cũ (không gửi dia_chi) → 200 như cũ; cau_hinh có thêm mac = {} (chưa học)', cd.status === 200 && s0.status === 200
      && s0.j.cau_hinh?.ip?.bill === '192.168.1.4' && JSON.stringify(s0.j.cau_hinh?.mac) === '{}', JSON.stringify(s0.j.cau_hinh));

    await bao('192.168.1.4', MAC, '192.168.1.4');
    const x1 = await xem();
    const n1 = await nhan({ may: {} });
    k('S1 báo cặp (IP đang lưu, MAC) → POS học MAC máy bill (GET /tram) và gửi lại trạm cau_hinh.mac.bill', x1.mac?.bill?.mac === MAC && n1.j.cau_hinh?.mac?.bill === MAC
      && !x1.mac?.tem, JSON.stringify([x1.mac, n1.j.cau_hinh?.mac]));

    for (const m of ['00:00:00:00:00:00', 'FF:FF:FF:FF:FF:FF', '01:00:5E:00:00:16', '33:33:00:00:00:01']) await bao('192.168.1.5', m, '192.168.1.5', 'tem');
    const x1b = await xem();
    await bao('192.168.1.5', MAC2, '192.168.1.5', 'tem');
    const x1c = await xem();
    k('S4d MAC 00… / quảng bá FF… / multicast (01:00:5E, 33:33) → KHÔNG học; MAC máy thật → học (đối chứng)', !x1b.mac?.tem && x1c.mac?.tem?.mac === MAC2,
      JSON.stringify([x1b.mac, x1c.mac]));

    await bao('192.168.1.4', MAC2, '192.168.1.4');
    const x2 = await xem();
    k('S2 cùng IP mà MAC KHÁC → KHÔNG ghi đè MAC; ghi cảnh báo canh { mac, ip, luc }', x2.mac?.bill?.mac === MAC && x2.mac.bill.canh?.mac === MAC2
      && x2.mac.bill.canh.ip === '192.168.1.4' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(x2.mac.bill.canh.luc || ''), JSON.stringify(x2.mac));
    await bao('192.168.1.4', MAC, '192.168.1.4');
    const x2b = await xem();
    k('S2b máy cũ (MAC đã lưu) trả lời lại ở IP đó → hết cảnh báo', x2b.mac?.bill?.mac === MAC && !x2b.mac.bill.canh, JSON.stringify(x2b.mac));

    await bao('192.168.1.11', MAC2, '192.168.1.4');
    k('S3 IP mới mà MAC KHÁC → không đổi IP', (await xem()).ip?.bill === '192.168.1.4');

    const d1 = await bao('192.168.1.11', MAC, '192.168.1.4');
    const x3 = await xem();
    k('S2c IP mới + MAC trùng → đổi NGAY (cau_hinh của chính lần gọi đó) + GET /tram có doi { cu, moi, luc giờ VN }', d1.j.cau_hinh?.ip?.bill === '192.168.1.11'
      && x3.ip?.bill === '192.168.1.11' && x3.ip.tem === '192.168.1.5' && x3.mac?.bill?.doi?.cu === '192.168.1.4' && x3.mac.bill.doi.moi === '192.168.1.11'
      && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(x3.mac.bill.doi.luc || ''), JSON.stringify([d1.j.cau_hinh, x3]));

    // A4 — IP nội bộ: ca ngay ngoài / ngay trong mỗi dải
    let ipNay = '192.168.1.11';
    const xau = ['172.15.255.254', '172.32.0.1', '8.8.8.8', '127.0.0.1', '192.169.0.1', '11.0.0.1', '9.255.255.255', '169.254.1.1', '192.168.1', 'abc', '::1', ''];
    for (const ip of xau) await bao(ip, MAC, ipNay);
    k('S4 IP NGOÀI nội bộ (172.15.x, 172.32.x, 8.8.8.8, 127.x, 192.169.x, 11.x, 9.x, 169.254.x, sai dạng) → POS từ chối, IP giữ nguyên', (await xem()).ip?.bill === ipNay);
    const tot = ['172.16.0.1', '172.31.255.254', '10.0.0.9', '192.168.0.1', '10.255.255.254'];
    const daDi = [];
    for (const ip of tot) { await bao(ip, MAC, ipNay); const n = (await xem()).ip?.bill; daDi.push(n); if (n === ip) ipNay = ip; }
    k('S4b IP NỘI BỘ biên trong (172.16.0.1, 172.31.255.254, 10.x, 192.168.x) + MAC trùng → nhận', JSON.stringify(daDi) === JSON.stringify(tot), JSON.stringify(daDi));
    await bao('192.168.1.30', 'aa-bb-cc-00-11-22', ipNay);
    await bao('192.168.1.31', MAC.toLowerCase(), ipNay);
    k('S4c MAC sai mẫu (gạch / chữ thường — trạm phải chuẩn hoá) → không nhận', (await xem()).ip?.bill === ipNay);
    await bao(['192.168.1.32'], MAC, ipNay);
    await bao({ toString: () => '192.168.1.33' }, MAC, ipNay);
    const e1 = await nhan({ may: {}, dia_chi: { bill: { ip: '192.168.1.34', mac: [MAC], tu: ipNay } } });
    await bao(ipNay, [MAC2], ipNay);
    const x4e = await xem();
    k('S4e sai KIỂU (IP / MAC là mảng, đối tượng thay chuỗi) → không nhận, IP vẫn là chuỗi; trạm vẫn 200', x4e.ip?.bill === ipNay && typeof x4e.ip.bill === 'string'
      && x4e.mac?.bill?.mac === MAC && !x4e.mac.bill.canh && e1.status === 200, JSON.stringify([x4e.ip, x4e.mac?.bill, e1.status]));

    const k1 = await bao('192.168.1.40', MAC, ipNay, 'bill');
    const sai = await nhan({ may: {}, dia_chi: { bill: { ip: '192.168.1.41', mac: MAC, tu: '192.168.1.40' } } }, 'khoa_sai_' + 'x'.repeat(10));
    const khong = await nhan({ may: {}, dia_chi: { bill: { ip: '192.168.1.42', mac: MAC, tu: '192.168.1.40' } } }, null);
    k('S5 không khoá / khoá sai → 401 KHOA_TRAM_SAI, IP không đổi (có khoá thì đổi: đối chứng)', k1.status === 200 && sai.status === 401 && khong.status === 401
      && sai.j.code === 'KHOA_TRAM_SAI' && (await xem()).ip?.bill === '192.168.1.40', [k1, sai, khong].map(moTa).join(' | '));

    // A4 chế độ 2 / 3: máy khác cùng IP cũ đổi theo
    await datTram(2, { bill: '192.168.1.4', tem: '192.168.1.5', pc: '192.168.1.4' });
    const x5 = await xem();
    k('S7 sửa tay (PUT /tram) thắng: IP ghi như cũ, MAC GIỮ nguyên', x5.ip?.bill === '192.168.1.4' && x5.mac?.bill?.mac === MAC, JSON.stringify(x5));
    const cu = await bao('192.168.1.11', MAC, '192.168.1.40');
    k('S7b báo dựa trên IP CŨ (tu = trước khi sửa tay) → bỏ, không ghi đè sửa tay', cu.status === 200 && (await xem()).ip?.bill === '192.168.1.4');
    const so = `ORD-20261207-${crypto.randomBytes(2).toString('hex')}`;
    await A.q(`INSERT INTO pos_orders (code, customer_name, subtotal, total, payment_method, cash_amount, status, payment_status, created_at, created_by)
      VALUES (?, 'Khách lẻ', 30000, 30000, 'cash', 30000, 'completed', 'paid', '2026-12-07T09:00:00', 'thu_ngan')`, [so]);
    const oid = Number((await A.q('SELECT id FROM pos_orders WHERE code = ?', [so]))[0].id);
    await A.q("INSERT INTO pos_lenh_in (order_id, loai, nguon, tao_luc, tao_boi) VALUES (?, 'pha_che', 'quay', '2026-12-07T09:00:00', 'thu_ngan')", [oid]);
    await bao('192.168.1.11', MAC, '192.168.1.4');
    const x6 = await xem();
    const pc = await nhan({ may: { bill: 'san_sang' } });
    k('S6 chế độ 2: bill đổi → pc đang chung IP bill đổi theo, tem giữ; phiếu pha chế giao máy "bill" với cau_hinh.ip.bill MỚI', x6.ip?.bill === '192.168.1.11'
      && x6.ip.pc === '192.168.1.11' && x6.ip.tem === '192.168.1.5' && pc.j.lenh?.loai === 'pha_che' && pc.j.lenh.may === 'bill'
      && pc.j.cau_hinh?.ip?.bill === '192.168.1.11', JSON.stringify([x6.ip, pc.j.lenh?.may, pc.j.cau_hinh?.ip]));

    await datTram(3, { tem: '192.168.1.5', pc: '192.168.1.11' });
    const x7 = await xem();
    await datTram(3, { bill: '192.168.1.11', tem: '192.168.1.5', pc: '192.168.1.11' });
    await bao('192.168.1.11', MAC2, '192.168.1.11');
    const x8 = await xem();
    k('S7c ô IP máy bill để TRỐNG rồi lưu → quên MAC máy bill (học lại được MAC mới khi thay máy in); máy khác giữ', !x7.mac?.bill && !x7.ip?.bill
      && x8.mac?.bill?.mac === MAC2 && !x8.mac.bill.canh, JSON.stringify([x7.mac, x8.mac]));

    // K5 — chủ quán ĐỔI VAI hai máy bằng tay: máy còn cảnh báo / IP mới là của máy khác → KHÔNG tự đổi (sửa tay thắng)
    await datTram(2, {});
    await datTram(2, { bill: '192.168.1.60', tem: '192.168.1.61' });
    await bao('192.168.1.60', MAC, '192.168.1.60');
    await bao('192.168.1.61', MAC2, '192.168.1.61', 'tem');
    await datTram(2, { bill: '192.168.1.61', tem: '192.168.1.60' });
    await bao('192.168.1.61', MAC2, '192.168.1.61');
    const x9 = await xem();
    await bao('192.168.1.62', MAC, '192.168.1.61');
    const x9b = await xem();
    k('S8 đổi vai bằng tay → máy bill có cảnh báo (MAC khác ở IP mới gán); còn cảnh báo thì MAC cũ thấy ở IP khác → KHÔNG tự đổi', x9.mac?.bill?.canh?.mac === MAC2
      && x9b.ip?.bill === '192.168.1.61' && x9b.ip.tem === '192.168.1.60', JSON.stringify([x9.mac, x9b.ip]));
    await datTram(2, { tem: '192.168.1.60' });
    await datTram(2, { bill: '192.168.1.70', tem: '192.168.1.60' });
    await bao('192.168.1.70', MAC, '192.168.1.70');
    await bao('192.168.1.60', MAC, '192.168.1.70');
    const x10 = await xem();
    await bao('192.168.1.71', MAC, '192.168.1.70');
    const x10b = await xem();
    k('S8b không cảnh báo, nhưng IP mới đang là IP lưu của máy KHÁC (máy tem) → KHÔNG tự đổi; IP trống → đổi (đối chứng)', x10.ip?.bill === '192.168.1.70'
      && x10.ip.tem === '192.168.1.60' && x10b.ip?.bill === '192.168.1.71', JSON.stringify([x10.ip, x10b.ip]));

    // Việc phụ không kéo đổ đường chính: cột mac hỏng (bước nâng cấp chưa chạy) → trạm vẫn nhận lệnh in
    const so2 = `ORD-20261207-${crypto.randomBytes(2).toString('hex')}`;
    await A.q(`INSERT INTO pos_orders (code, customer_name, subtotal, total, payment_method, cash_amount, status, payment_status, created_at, created_by)
      VALUES (?, 'Khách lẻ', 30000, 30000, 'cash', 30000, 'completed', 'paid', '2026-12-07T09:00:00', 'thu_ngan')`, [so2]);
    const oid2 = Number((await A.q('SELECT id FROM pos_orders WHERE code = ?', [so2]))[0].id);
    await A.q("INSERT INTO pos_lenh_in (order_id, loai, nguon, tao_luc, tao_boi) VALUES (?, 'bill', 'quay', '2026-12-07T09:00:00', 'thu_ngan')", [oid2]);
    await A.q('ALTER TABLE pos_tram_in DROP COLUMN mac');
    const h9 = await nhan({ may: { bill: 'san_sang' }, dia_chi: { bill: { ip: '192.168.1.71', mac: MAC, tu: '192.168.1.71' } } });
    k('S9 cột mac hỏng → học địa chỉ lỗi chỉ ghi log; trạm vẫn 200 + nhận lệnh bill', h9.status === 200 && h9.j.lenh?.loai === 'bill',
      moTa(h9));
  });
}

// ═══ E · trạm thật ═══
function mayGia(host, cong) {
  const lenh = [];
  const sv = net.createServer((s) => {
    const phan = [];
    s.on('data', (d) => {
      if (d[0] === 0x10 && d[1] === 0x04) return s.write(Buffer.from([0x12, 0x12, 0x12]));
      if (d[0] === 0x1b && d[1] === 0x21 && d[2] === 0x3f) return s.write(Buffer.from([0]));
      phan.push(d);
      return undefined;
    });
    s.on('end', () => { if (phan.length) lenh.push(Buffer.concat(phan)); s.end(); });
    s.on('error', () => {});
  });
  return new Promise((r, loi) => { sv.on('error', loi); sv.listen(cong, host, () => r({ sv, cong: sv.address().port, lenh, dong: () => new Promise((x) => sv.close(x)) })); });
}

async function phanE() {
  muc('[E] Trạm thật: học MAC, tìm lại khi IP đổi, bật lên là chạy, trần dò (A1, A2, A3)');
  if (!fs.existsSync(CHROMIUM) || !fs.existsSync(path.join(DIST, 'index.html'))) {
    console.log(`  … CHƯA KIỂM [E]: không có ${fs.existsSync(CHROMIUM) ? 'client/dist' : CHROMIUM}`);
    return;
  }
  const { pathToFileURL } = require('url');
  const HD = await import(pathToFileURL(path.join(GOC, 'client', 'src', 'utils', 'hoaDon.js')).href);
  const P = await import(pathToFileURL(path.join(GOC, 'client', 'src', 'utils', 'inPhieu.js')).href);
  const duLieu = { order: { ...P.DON_MAU, id: 7, status: 'completed' }, hoa_don: HD.HOA_DON_MAU_LE, settings: {}, nhom: P.NHOM_MAU };
  const lenhBill = (id) => ({ id, loai: 'bill', may: 'bill', to_so: 0, so_lien: 1, lan: 1, in_lai: false, du_lieu: duLieu });

  const KHOA = 'tram_mac_thu';
  const tepArp = path.join(THU_MUC, 'arp.txt');
  const tepMang = path.join(THU_MUC, 'mang.txt');
  fs.writeFileSync(tepMang, '127.0.0.2/24\n');
  const viet = (dong) => fs.writeFileSync(tepArp, `\r\nInterface: 127.0.0.2 --- 0x5\r\n  Internet Address      Physical Address      Type\r\n${dong.map(([ip, m]) => `  ${ip}           ${m}     dynamic`).join('\r\n')}\r\n`);
  // POS giả: cùng luật hocDiaChi của máy chủ (rút gọn) — trạm thật nói chuyện với nó như với POS thật
  let cau = { che_do: 2, ip: { bill: '127.0.0.4' }, mac: {}, nhip_giay: 1 };
  const nhan = [];
  const xong = [];
  const hang = [];
  const loai = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };
  let tuChoi = false;   // POS từ chối mọi báo địa chỉ (như máy chủ thật khi máy còn cảnh báo / chủ quán vừa sửa tay / lỗi kho)
  let chan = null;   // giữ MỘT lượt trả lời /may/nhan: trạm đứng chờ → đổi mạng / dời máy in đúng giữa hai lượt hỏi (không đua nhịp)
  const giuMotLuot = async (viec) => {
    let den, mo;
    const coDen = new Promise((r) => { den = r; });
    chan = { den, mo: new Promise((r) => { mo = r; }) };
    await coDen;
    await viec();
    mo();
  };
  const pos = http.createServer((req, res) => {
    let than = '';
    req.on('data', (d) => { than += d; });
    req.on('end', async () => {
      if (req.url === '/api/pos/in/may/nhan' && chan) { const c = chan; chan = null; c.den(); await c.mo; }
      if (req.url.startsWith('/api/pos/in/may/')) {
        if (req.headers.authorization !== `Tram ${KHOA}`) { res.writeHead(401); return res.end('{}'); }
        const b = JSON.parse(than || '{}');
        if (req.url === '/api/pos/in/may/nhan') {
          nhan.push({ luc: Date.now(), may: b.may || {}, dia_chi: b.dia_chi || null });
          const d = b.dia_chi?.bill;
          if (d && d.tu === cau.ip.bill && !tuChoi) {
            if (d.ip === cau.ip.bill && !cau.mac.bill) cau = { ...cau, mac: { bill: d.mac } };
            else if (d.ip !== cau.ip.bill && d.mac === cau.mac.bill) cau = { ...cau, ip: { ...cau.ip, bill: d.ip } };
          }
          const l = b.may?.bill === 'san_sang' ? hang.shift() || null : null;
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ success: true, cau_hinh: cau, lenh: l }));
        }
        xong.push({ id: Number(req.url.split('/').pop()), ...JSON.parse(than || '{}') });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end('{"success":true}');
      }
      if (req.url.startsWith('/api/')) { res.writeHead(404); return res.end('{}'); }
      const p = path.join(DIST, path.normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^([/\\])+/, ''));
      const tepDung = p.startsWith(DIST) && fs.existsSync(p) && fs.statSync(p).isFile() ? p : path.join(DIST, 'index.html');
      res.writeHead(200, { 'Content-Type': loai[path.extname(tepDung)] || 'application/octet-stream' });
      return res.end(fs.readFileSync(tepDung));
    });
  });
  await new Promise((r) => pos.listen(0, '127.0.0.1', r));
  const goc = `http://127.0.0.1:${pos.address().port}`;
  const tram = [];
  const chayTram = () => {
    const thuMuc = fs.mkdtempSync(path.join(THU_MUC, 'tram_'));
    const p = spawn(process.execPath, [path.join(TRAM, 'tram_in.js'), goc, thuMuc, `--cong-may=${may4.cong}`, `--edge=${CHROMIUM}`, '--khong-hop-cat',
      `--arp=${tepArp}`, `--mang=${tepMang}`], { stdio: ['pipe', 'ignore', 'pipe'] });
    let loi = '';
    p.stderr.on('data', (d) => { loi += d; });
    p.stdin.end(`${KHOA}\n`);
    tram.push(p);
    return { p, loi: () => loi };
  };
  const tatTram = async (t) => { t.p.kill('SIGTERM'); await doi(() => t.p.exitCode !== null || t.p.signalCode !== null, 5000); };
  /** Lượt (tính từ lượt thứ `tu`) trạm báo POS máy bill ĐỔI sang `ip` — và số thứ tự của nó trong `nhan`. */
  const luotDoi = (tu, ip) => {
    const i = nhan.slice(tu).findIndex((x) => x.dia_chi?.bill?.ip === ip && x.dia_chi.bill.tu !== ip);
    return i < 0 ? -1 : tu + i;
  };
  /** Số lượt báo mất kết nối máy bill liền trước lượt báo đổi sang `ip` (tính từ lượt thứ `tu`). */
  const matTruoc = (tu, ip) => {
    const ds = nhan.slice(tu);
    const i = luotDoi(tu, ip) - tu;
    if (i < 0) return -1;
    let n = 0;
    for (let j = i - 1; j >= 0 && ds[j].may.bill === 'mat_ket_noi'; j--) n++;
    return n;
  };

  let may4 = await mayGia('127.0.0.4', 0);
  let may11 = null;
  let may12 = null;
  let chung = null;
  try {
    viet([['127.0.0.1', 'a0-b1-c2-d3-e4-f5'], ['127.0.0.4', '6c-c1-47-55-0d-54']]);
    const t1 = chayTram();
    await doi(() => !!cau.mac.bill, 15000);
    const bao1 = nhan.find((x) => x.dia_chi?.bill);
    k('E1 trạm đọc ARP (dạng gạch) của IP máy bill đang trả lời → báo POS { ip, mac chuẩn HOA, tu = IP đang lưu }; chỉ máy in của trạm (không danh sách mạng)',
      bao1?.dia_chi?.bill?.ip === '127.0.0.4' && bao1.dia_chi.bill.mac === MAC && bao1.dia_chi.bill.tu === '127.0.0.4'
      && Object.keys(bao1.dia_chi).join() === 'bill' && Object.keys(bao1.dia_chi.bill).sort().join() === 'ip,mac,tu', JSON.stringify(bao1) + t1.loi());

    hang.push(lenhBill(1));
    await doi(() => xong.some((x) => x.id === 1), 30000);
    k('E2a in lệnh 1 ở máy cũ 127.0.0.4', xong.find((x) => x.id === 1)?.ok === true && may4.lenh.length === 1, JSON.stringify(xong));

    // máy in bị modem cấp IP khác: tắt ở .4, bật ở .11 cùng cổng; ARP thấy MAC đó ở .11
    await giuMotLuot(async () => {
      await may4.dong();
      may11 = await mayGia('127.0.0.11', may4.cong);
      viet([['127.0.0.4', '6c-c1-47-55-0d-54'], ['127.0.0.11', '6c-c1-47-55-0d-54']]);   // Windows còn giữ mục cũ .4 ĐỨNG TRƯỚC
    });
    const moc = nhan.length;
    await doi(() => cau.ip.bill === '127.0.0.11', 20000);
    hang.push(lenhBill(2));   // sau khi POS đã nhận IP mới — lượt bị giữ (hỏi trước khi dời) không được nhận lệnh này
    await doi(() => xong.some((x) => x.id === 2), 40000);
    k('E2 máy in dời .4 → .11 giữa chừng → trạm tìm lại theo MAC, POS nhận IP mới, lệnh kế in ra ở máy MỚI (đúng một lần)', xong.find((x) => x.id === 2)?.ok === true
      && cau.ip.bill === '127.0.0.11' && may11.lenh.length === 1 && may4.lenh.length === 1, JSON.stringify([xong, cau.ip, may11.lenh.length]) + t1.loi());
    k('E2b tìm lại ở lượt mất thứ MAT_LIEN_TIEP = 2: đúng 1 lượt báo mất trước lượt báo đổi IP (lượt mất đầu không dò)', matTruoc(moc, '127.0.0.11') === 1,
      JSON.stringify(nhan.slice(moc).map((x) => x.may.bill)));
    const i2 = luotDoi(moc, '127.0.0.11');
    k('E2c lượt báo đổi IP: máy bill vẫn báo MẤT (POS chưa nhận IP mới thì không được giao lệnh) · POS nhận → trạm hỏi lại NGAY (< 600 ms, nhịp 1 s) và sẵn sàng ở IP mới',
      i2 > 0 && nhan[i2].may.bill === 'mat_ket_noi' && nhan[i2 + 1]?.may.bill === 'san_sang' && nhan[i2 + 1].luc - nhan[i2].luc < 600,
      JSON.stringify(nhan.slice(Math.max(i2, 0), i2 + 2).map((x) => [x.may.bill, x.luc - nhan[i2].luc])));

    await tatTram(t1);

    // POS TỪ CHỐI IP mới (máy còn cảnh báo / chủ quán vừa sửa tay / lỗi kho) đúng lúc có lệnh chờ → lệnh nằm CHỜ, không in vào IP cũ, không thành lỗi
    // (trạm mới bật: lần dò ở E2 vừa dùng khung DO_LAI_MS)
    const moc6a = nhan.length;
    const t6 = chayTram();
    await doi(() => nhan.slice(moc6a).some((x) => x.may.bill === 'san_sang'), 20000);
    tuChoi = true;
    await giuMotLuot(async () => {
      await may11.dong();
      may12 = await mayGia('127.0.0.12', may4.cong);
      viet([['127.0.0.12', '6c-c1-47-55-0d-54']]);
    });
    const moc6 = nhan.length;
    await doi(() => nhan.slice(moc6).some((x) => x.may.bill === 'mat_ket_noi'), 10000);
    hang.push(lenhBill(3));   // sau lượt bị giữ (lượt đó hỏi lúc máy còn ở .11 — sẵn sàng)
    await doi(() => luotDoi(moc6, '127.0.0.12') >= 0, 20000);
    const moc6b = nhan.length;
    await doi(() => nhan.length >= moc6b + 2, 10000);
    k('E6 POS từ chối IP mới .12 khi có lệnh chờ → trạm không báo sẵn sàng ở IP POS chưa nhận → lệnh 3 vẫn CHỜ (không gửi vào IP cũ .11, không thành lỗi)',
      luotDoi(moc6, '127.0.0.12') >= 0 && !xong.some((x) => x.id === 3) && hang.length === 1 && may12.lenh.length === 0 && cau.ip.bill === '127.0.0.11',
      JSON.stringify([xong.filter((x) => x.id === 3), hang.length, nhan.slice(moc6).map((x) => x.may.bill)]) + t6.loi());
    await tatTram(t6);
    tuChoi = false;
    hang.length = 0;
    await may12.dong();
    may11 = await mayGia('127.0.0.11', may4.cong);
    viet([['127.0.0.11', '6c-c1-47-55-0d-54']]);

    // A3: bật trạm khi máy in ĐÃ ở IP mới mà POS còn lưu IP cũ → dò ngay vòng đầu có cấu hình
    cau = { ...cau, ip: { bill: '127.0.0.4' } };
    const moc3 = nhan.length;
    const t3 = chayTram();
    await doi(() => cau.ip.bill === '127.0.0.11' && nhan.slice(moc3).some((x) => x.may.bill === 'san_sang'), 20000);
    k('E3 bật lên là chạy: trạm khởi động, máy in đã đổi IP → dò ngay lượt đầu hỏi IP cũ (1 lượt mất: lượt chưa có cấu hình; không chờ đủ 2 lượt)',
      cau.ip.bill === '127.0.0.11' && matTruoc(moc3, '127.0.0.11') === 1, JSON.stringify(nhan.slice(moc3).map((x) => x.may.bill)) + t3.loi());
    await tatTram(t3);

    // A3: máy Dell đổi mạng (địa chỉ của chính nó đổi) cùng lúc máy in đổi IP → dò ngay lượt mất đầu tiên
    await may11.dong();
    may4 = await mayGia('127.0.0.4', may4.cong);
    viet([['127.0.0.4', '6c-c1-47-55-0d-54']]);
    cau = { ...cau, ip: { bill: '127.0.0.4' } };
    const moc5 = nhan.length;
    const t5 = chayTram();
    await doi(() => nhan.slice(moc5).some((x) => x.may.bill === 'san_sang'), 20000);
    await giuMotLuot(async () => {
      await may4.dong();
      may11 = await mayGia('127.0.0.11', may4.cong);
      viet([['127.0.0.11', '6c-c1-47-55-0d-54']]);
      fs.writeFileSync(tepMang, '127.0.0.3/24\n');
    });
    const moc5b = nhan.length;
    await doi(() => cau.ip.bill === '127.0.0.11' && nhan.slice(moc5b).some((x) => x.may.bill === 'san_sang'), 20000);
    k('E5 máy Dell đổi mạng + máy in đổi IP → dò ngay ở lượt mất đầu tiên (0 lượt báo mất trước lượt báo đổi IP)',
      cau.ip.bill === '127.0.0.11' && matTruoc(moc5b, '127.0.0.11') === 0, JSON.stringify(nhan.slice(moc5).map((x) => x.may.bill)) + t5.loi());

    // Máy Dell MẤT mạng một lượt (rút dây / modem khởi động lại: không còn card mạng nội bộ) rồi có mạng mới → dò ngay khi có mạng,
    // lần dò trên dải rỗng không được dùng hết khung DO_LAI_MS (cùng trạm t5: lần dò ở E5 vừa xong)
    await giuMotLuot(async () => {
      await may11.dong();
      may4 = await mayGia('127.0.0.4', may4.cong);
      viet([['127.0.0.4', '6c-c1-47-55-0d-54']]);
      fs.writeFileSync(tepMang, '');
    });
    const moc5c = nhan.length;
    await doi(() => nhan.length >= moc5c + 2, 10000);
    fs.writeFileSync(tepMang, '127.0.0.2/24\n');
    await doi(() => cau.ip.bill === '127.0.0.4', 8000);
    k('E5b máy Dell mất mạng một lượt rồi có mạng mới → dò ngay khi có mạng (đổi mạng đặt lại khung 60 s: không chờ sau lần dò trên dải rỗng / mạng cũ)', cau.ip.bill === '127.0.0.4',
      JSON.stringify([cau.ip, nhan.slice(moc5c).map((x) => x.may.bill)]) + t5.loi());
    await tatTram(t5);

    // Trần dò: máy in tắt hẳn; máy chứng nghe trong dải (MAC khác) đếm số lần bị dò
    for (const s of [may4, may11]) if (s) await s.dong();
    may11 = null;
    let soDo = 0;
    chung = await new Promise((r, loi) => { const s = net.createServer((c) => { soDo++; c.destroy(); }); s.on('error', loi); s.listen(may4.cong, '127.0.0.200', () => r(s)); });
    viet([['127.0.0.200', 'aa-bb-cc-00-11-22']]);
    cau = { ...cau, ip: { bill: '127.0.0.4' } };
    const moc4 = nhan.length;
    const t4 = chayTram();
    await doi(() => nhan.slice(moc4).length >= 8, 20000);
    k('E4 máy in tắt hẳn: 8 lượt mất liên tục → dò ĐÚNG MỘT lần (DO_LAI_MS 60 s); máy MAC khác trong dải KHÔNG được nhận', soDo === 1
      && cau.ip.bill === '127.0.0.4' && !nhan.slice(moc4).some((x) => x.dia_chi?.bill), `dò ${soDo} lần · ${JSON.stringify(cau.ip)}` + t4.loi());
    const cach = nhan.slice(moc4, moc4 + 8).slice(1).map((x, i) => x.luc - nhan[moc4 + i].luc);
    k('E4b lượt không in, không báo IP mới → trạm CHỜ đủ nhịp (1 s) mới hỏi lại: 7 khoảng giữa 8 lượt đều ≥ 800 ms (không hỏi dồn dập)',
      cach.length === 7 && Math.min(...cach) >= 800, JSON.stringify(cach));
    await tatTram(t4);
  } finally {
    for (const p of tram) { try { p.kill('SIGKILL'); } catch { /* đã tắt */ } }
    pos.close();
    for (const s of [may4, may11, may12]) if (s) s.sv.close();
    if (chung) chung.close();
  }
}

// ═══ R · đua trong máy chủ: chen MỘT lần ghi đúng GIỮA câu đọc và câu ghi của hocDiaChi (nạp hangDoiIn thật, kho tệp tạm) ═══
async function phanR() {
  muc('[R] Đua: chủ quán Lưu / một lượt báo khác chen giữa lúc POS đọc và ghi địa chỉ (câu ghi có điều kiện ip + mac)');
  const FILE = path.join(THU_MUC, 'kho_dua.db');
  const kn = require.resolve(path.join(SV, 'ketNoiKho.js'));
  require.cache[kn] = { id: kn, filename: kn, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE } }), diaChiSX: () => '', FILE_THU: FILE } };
  const db = require(path.join(SV, 'database.js'));
  const im = [console.log, console.error, console.warn];
  console.log = console.error = console.warn = () => {};
  try { await db.initDatabase(); } finally { [console.log, console.error, console.warn] = im; }
  const docGoc = db.queryOne;
  let chen = null;
  db.queryOne = async (sql, ts) => {
    const r = await docGoc(sql, ts);
    if (chen && /SELECT ip, mac FROM pos_tram_in/.test(sql)) { const c = chen; chen = null; await c(); }
    return r;
  };
  const H = require(path.join(SV, 'utils', 'hangDoiIn.js'));
  const datLai = async (mac) => { await H.luuCauHinh(2, { bill: '192.168.1.4' }); await db.run('UPDATE pos_tram_in SET mac = ? WHERE id = 1', [JSON.stringify(mac)]); };
  const bao = { bill: { ip: '192.168.1.11', mac: MAC, tu: '192.168.1.4' } };
  const doc2 = async () => { const r = await docGoc('SELECT ip, mac FROM pos_tram_in WHERE id = 1'); return [JSON.parse(r.ip), JSON.parse(r.mac)]; };

  await datLai({ bill: { mac: MAC } });
  await H.tramNhan({}, bao);
  const [ip0, mac0] = await doc2();
  k('R0 đối chứng: không ai chen → IP mới .11 được nhận, có doi', ip0.bill === '192.168.1.11' && mac0.bill?.doi?.moi === '192.168.1.11', JSON.stringify([ip0, mac0]));

  await datLai({ bill: { mac: MAC } });
  chen = () => H.luuCauHinh(2, { bill: '192.168.1.20' });
  await H.tramNhan({}, bao);
  const [ip1, mac1] = await doc2();
  k('R1 chủ quán Lưu IP .20 chen giữa lúc POS đọc và ghi → sửa tay thắng (ip .20, MAC giữ, không doi)', chen === null && ip1.bill === '192.168.1.20'
    && mac1.bill?.mac === MAC && !mac1.bill?.doi, JSON.stringify([ip1, mac1]));

  await datLai({ bill: { mac: MAC } });
  const canh = { mac: MAC2, ip: '192.168.1.4', luc: '2026-12-07T09:00:00' };
  chen = () => db.run('UPDATE pos_tram_in SET mac = ? WHERE id = 1', [JSON.stringify({ bill: { mac: MAC, canh } })]);
  await H.tramNhan({}, bao);
  const [ip2, mac2] = await doc2();
  k('R2 cảnh báo MAC khác được ghi chen giữa (IP không đổi) → KHÔNG tự đổi IP, cảnh báo còn nguyên', chen === null && ip2.bill === '192.168.1.4'
    && mac2.bill?.canh?.mac === MAC2 && !mac2.bill?.doi, JSON.stringify([ip2, mac2]));
}

// ═══ C · màn Trạm in ═══
/** Dựng client/src/pages/TramIn/MayInMac.jsx THẬT (esbuild, React thật) rồi vẽ ra chuỗi HTML — thử hành vi, không dò mã. */
async function dungMayInMac() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({
    stdin: { contents: `export * from ${JSON.stringify(path.join(CS, 'pages', 'TramIn', 'MayInMac.jsx'))};
      export { renderToStaticMarkup } from 'react-dom/server'; export { createElement } from 'react';`, resolveDir: CS, loader: 'jsx' },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', jsx: 'automatic', loader: { '.jsx': 'jsx', '.js': 'jsx' },
    nodePaths: [path.join(GOC, 'client', 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' },
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

async function phanC() {
  muc('[C] Màn Trạm in (A5) — vẽ thật MayInMac.jsx');
  const V = await dungMayInMac();
  const ve = (m) => V.renderToStaticMarkup(V.createElement(V.MacMayIn, { m }));
  const doiLuc = { mac: MAC, doi: { cu: '192.168.1.4', moi: '192.168.1.11', luc: '2026-12-07T14:30:05' } };
  const h1 = ve({ mac: MAC });
  k('C1 đã học MAC → một dòng chữ nhỏ (12 px, xám) "MAC 6C:C1:…"; chưa học / không có → không vẽ gì', /^<div style="font-size:12px;color:var\(--phu\)">MAC 6C:C1:47:55:0D:54<\/div>$/.test(h1)
    && ve(undefined) === '' && ve({}) === '' && ve(null) === '', h1);
  const h2 = ve(doiLuc);
  k('C2 dòng tự đổi gần nhất: "tự đổi 192.168.1.4 → 192.168.1.11 lúc 14:30 07/12"', h2.includes('MAC 6C:C1:47:55:0D:54 · tự đổi 192.168.1.4 → 192.168.1.11 lúc 14:30 07/12'), h2);
  const h3 = ve({ ...doiLuc, canh: { mac: MAC2, ip: '192.168.1.11', luc: '2026-12-07T15:00:00' } });
  k('C3 cảnh báo đỏ khi máy KHÁC ở IP đã lưu: MAC lạ + IP; không có nút', /<div style="font-size:12px;color:var\(--do\)">⚠ Máy khác \(MAC AA:BB:CC:00:11:22\) đang ở 192\.168\.1\.11/.test(h3)
    && !h2.includes('var(--do)') && !/<button/.test(h3), h3);
  const goc = { bill: '192.168.1.4', tem: '192.168.1.5' };
  const moi = { bill: '192.168.1.11', tem: '192.168.1.5', pc: '192.168.1.11' };
  const g1 = V.gopIpKhiLuu({ ...goc }, goc, moi);
  const g2 = V.gopIpKhiLuu({ bill: '192.168.1.20', tem: '192.168.1.5' }, goc, moi);
  const g3 = V.gopIpKhiLuu({ bill: '', tem: '192.168.1.5' }, goc, moi);
  k('C6 Lưu: ô KHÔNG sửa → IP mới nhất của POS (trạm vừa tự đổi không bị ghi ngược); ô ĐÃ sửa → giá trị sửa (sửa tay thắng); ô xoá trống → trống',
    g1.bill === '192.168.1.11' && g1.pc === '192.168.1.11' && g2.bill === '192.168.1.20' && g2.tem === '192.168.1.5' && g3.bill === '', JSON.stringify([g1, g2, g3]));
  const man = doc(path.join(CS, 'pages', 'TramIn', 'index.jsx'));
  const oIp = /const oIp = [\s\S]*?\n {2}\);\n/.exec(man)?.[0] || '';
  k('C7 màn gắn đúng: trong ô IP vẽ <MacMayIn m={t.mac?.[k]} />; nút Lưu gửi gopIpKhiLuu(ip, goc, IP đọc lại từ POS); goc = IP lúc tải',
    /^ {6}<MacMayIn m=\{t\.mac\?\.\[k\]\} \/>$/m.test(oIp) && /await inTramApi\.luuTram\(cheDo, gopIpKhiLuu\(ip, goc, \(await inTramApi\.tram\(\)\)\.data\.ip \|\| \{\}\)\);/.test(man)
    && /setIp\(r\.data\.ip \|\| \{\}\);\n {6}setGoc\(r\.data\.ip \|\| \{\}\);/.test(man), oIp.slice(-120));
  k('C4 TRAM-MAC-1 không thêm nút; màn có đúng 10 <button (12 trước TAM-DUNG-BH-2: 11 như main sau IN-THU-1 + "Học lại khổ tem" của TRAM-GON-1; nút tạm dừng / in tiếp — 2 <button — chuyển sang NutTamDungTram.jsx, chủ quán duyệt 12.12)', (man.match(/<button/g) || []).length === 10, (man.match(/<button/g) || []).length);
  const inJs = doc(path.join(SV, 'routes', 'in.js'));
  k('C5 GET /tram trả thêm mac (chủ quán xem); tệp tải về có tim_may.js', /data: \{ co_khoa: !!t\.ma_bam, [^}]*mac: t\.mac \}/.test(inJs) && /'tim_may\.js'/.test(inJs));
}

async function main() {
  await doan('U', phanU);
  await doan('S', phanS);
  await doan('E', phanE);
  await doan('R', phanR);
  await doan('C', phanC);
}

main().catch((e) => { k('bài sập', false, e.stack); }).finally(() => {
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
});
