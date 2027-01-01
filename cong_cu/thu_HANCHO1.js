#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ HAN-CHO-1 — không lời gọi nào chờ mãi: máy chủ → kho (database.js) và quầy → máy chủ (utils/api.js), màn không quay mãi.
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (main 4304155b: C2, Q1–Q4, QG0–QG4, KQ4–KQ7, T1, M1–M5, K7).   Chạy ở GỐC kho POS:   node cong_cu/thu_HANCHO1.js
 *
 *  Máy chủ → kho: hạn của KHO-CHAM-1 (database.js — chayKho / fetchKho, HAN_KHO { doc, ghi }) là gốc DUY NHẤT; hành vi quá hạn do
 *  cong_cu/thu_KHOCHAM1.js canh. Bài này chỉ canh (a) phép khoá C2 của kiem_tra_truoc_khi_giao.js — chạy NGUYÊN khối C2 trên cây đang thử,
 *  (b) luồng HỢP LỆ dài phải KHÔNG bị chặn (K*, K5) trên database.js + libsql THẬT, kho TẠM (chỉ thay ketNoiKho — P8); @libsql/client bọc
 *  để mỗi câu đi qua luật thử (số ms chậm). "Đồng hồ giả" = rút hạn: HAN_KHO ÷20; phía quầy setTimeout ≥ 1 s ÷100 — không chờ thật.
 *  Quầy → máy chủ: api.js THẬT, màn thật gói esbuild, React thay bằng bộ chạy hook tối giản.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_hc1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* đã dọn */ } });   // bài chạy trong npm test mỗi ngày — không để lại thu_hc1_* trong thư mục tạm
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_hc1_nv_' + crypto.randomBytes(12).toString('hex');

// ─── Kho giả: mọi client libsql đi qua G.luat(sql, kieu) → 'treo' | số ms chậm | undefined. kieu: ex · tx · commit ───
const G = { luat: () => undefined, gui: [] };
const duongLib = require.resolve('@libsql/client', { paths: [path.join(GOC, 'server')] });
const lib = require(duongLib);
const theoLuat = (sql, kieu, lam) => {
  G.gui.push({ sql, kieu });
  const l = G.luat(sql, kieu);
  if (l === 'treo') return new Promise(() => {});
  return typeof l === 'number' ? ngu(l).then(lam) : lam();
};
// Giao dịch giả đúng luồng HTTP của libsql (hrana stream.js): câu treo thì mọi lệnh SAU (rollback, commit) xếp hàng sau nó, tới khi luồng ĐÓNG;
// đóng → các lệnh chờ nhận lỗi, lệnh mới bị từ chối ngay. Không đóng = treo theo (và giao dịch thật giữ khoá ghi).
const bocTx = (tx) => {
  let ket = false, dong = false;
  const cho = [];
  const doiDong = () => new Promise((_, loi) => cho.push(loi));
  const daDong = () => Promise.reject(new Error('giao dịch đã đóng'));
  const qua = (sql, kieu, lam) => {
    if (dong) return daDong();
    if (ket) return doiDong();
    G.gui.push({ sql, kieu });
    const l = G.luat(sql, kieu);
    if (l === 'treo') { ket = true; return doiDong(); }
    return typeof l === 'number' ? ngu(l).then(lam) : lam();
  };
  return { execute: (c) => qua(String(c.sql || c), 'tx', () => tx.execute(c)), commit: () => qua('COMMIT', 'commit', () => tx.commit()),
    rollback: () => (dong ? daDong() : ket ? doiDong() : qua('ROLLBACK', 'rollback', () => tx.rollback())),
    close: () => { dong = true; tx.close(); cho.splice(0).forEach((loi) => loi(new Error('giao dịch đã đóng'))); }, get closed() { return dong || tx.closed; } };
};
require.cache[duongLib].exports = { ...lib, createClient: (c) => {
  G.cauHinh = c;
  const k = lib.createClient(c);
  const ex = k.execute.bind(k), tr = k.transaction.bind(k);
  k.execute = (cau) => theoLuat(String(cau.sql || cau), 'ex', () => ex(cau));
  k.transaction = (kieu) => tr(kieu).then(bocTx);
  return k;
} };

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
const ra = (s) => process.stdout.write(s + '\n');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; ra(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; ra(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); } };
const muc = (t) => ra(`\n${C.dam}${t}${C.het}`);
const nhatKy = [];
console.log = console.error = console.warn = console.info = (...a) => nhatKy.push(a.map(String).join(' '));
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const setTimeoutGoc = globalThis.setTimeout;
const ngu = (ms) => new Promise((ok) => setTimeoutGoc(ok, ms));
// chạy p, tối đa ms (quá = TREO); trả { kq | loi | treo, ms }
const doi = async (p, ms = 4000) => { const t = Date.now(); const r = await Promise.race([Promise.resolve(p).then((kq) => ({ kq }), (loi) => ({ loi })), ngu(ms).then(() => ({ treo: true }))]); r.ms = Date.now() - t; return r; };
const mo = (r) => (r.treo ? `TREO ${r.ms} ms` : r.loi ? `${r.loi.status} ${r.loi.code} "${r.loi.message}" ${r.ms} ms` : `xong ${r.ms} ms`);
const LOI_DOC_KHO = 'Mất kết nối máy chủ — thử lại sau vài giây';   // LOI_KHO.doc của database.js — kho quá hạn tới quầy là 503 KHO_MAT_KET_NOI (KHO-CHAM-1)
const HAN = { doc: 450, ghi: 750 };   // HAN_KHO thật { doc: 9000, ghi: 15000 } ÷20
const HAN_TONG_DOC = 2 * HAN.doc + 200;   // cả câu đọc: 2 lần gửi + chờ đọc lại đầu (CHO_DOC_MS[0] = 200, không rút)
const soGui = (mau, kieu) => G.gui.filter((x) => mau.test(x.sql) && (!kieu || x.kieu === kieu)).length;

async function main() {
  muc('[C2] Phép khoá A5a / A5b (kiem_tra_truoc_khi_giao.js nhóm C) chạy trên cây này');
  {   // chạy NGUYÊN khối C2 của bộ kiểm (một quy tắc — một chỗ): đột biến database.js / api.js phải làm nó đỏ
    const kt = fs.readFileSync(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), 'utf8');
    const dau = kt.indexOf('// C2 — HAN-CHO-1'), cuoi = kt.indexOf("nhom('D · BẢN DỰNG");
    const hamBo = (kt.match(/function boGhiChu\(src\) \{[\s\S]*?\n\}/) || [''])[0];
    const ket = [];
    if (dau < 0 || cuoi < dau || !hamBo) k('C2 bộ kiểm có khối C2 (lối có hạn của máy chủ + một fetch ở quầy)', false, 'không thấy khối C2 / boGhiChu');
    else {
      const docF = (p) => { try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return ''; } };
      new Function('doc', 'pass', 'fail', 'liet', `${hamBo}\n${kt.slice(dau, cuoi)}`)(docF, (ten) => ket.push({ ten, dat: true }), (ten, ghi) => ket.push({ ten, dat: false, ghi }), () => []);
      const tim = (mau) => ket.find((x) => mau.test(x.ten));
      const may = tim(/^database\.js/), quay = tim(/^api\.js/);
      k('C2 database.js: mọi câu tới kho qua lối có hạn (taoKetNoi → fetchKho luôn có tín hiệu huỷ · chayKho trong query / run / giao dịch) — ĐẠT', !!may?.dat, J(may));
      k('C2 api.js: một fetch duy nhất, trong goiFetch có hạn chờ — ĐẠT', !!quay?.dat, J(quay));
    }
  }

  const db = require(path.join(GOC, 'server', 'database.js'));
  if (db.HAN_KHO) Object.assign(db.HAN_KHO, HAN);

  muc('[K3] Khởi động: câu tạo bảng và câu đếm người dùng chậm 0,6 × hạn mỗi câu → vẫn khởi động được');
  G.luat = (sql) => (/CREATE TABLE IF NOT EXISTS pos_settings\b/.test(sql) ? Math.round(0.6 * HAN.ghi) : /^SELECT COUNT\(\*\) as count FROM pos_users$/.test(sql) ? Math.round(0.6 * HAN.doc) : undefined);
  const k3 = await doi(db.initDatabase(), 20000);
  k('K3 khởi động có câu GHI chậm 0,6 × hạn ghi và câu ĐỌC chậm 0,6 × hạn đọc → vẫn xong', !!k3.kq, mo(k3));
  G.luat = () => undefined;
  if (!k3.kq && !(await doi(db.initDatabase(), 20000)).kq) { ra(`${C.do}✗ không khởi động được kho thử — dừng${C.het}`); process.exit(1); }   // K3 đỏ: dựng lại kho không luật, chạy tiếp

  const datLai = (luat) => { G.luat = luat; G.gui = []; };
  const viecGd = async (khoa) => {   // đúng khuôn route: run…, commit; lỗi → rollback rồi ném
    const tx = await db.beginTransaction();
    try {
      await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)', [khoa + '_1', 'a', '2026-12-06T10:00:00']);
      await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)', [khoa + '_2', 'b', '2026-12-06T10:00:00']);
      await tx.commit();
    } catch (e) { await tx.rollback(); throw e; }
  };
  const coDong = async (mau) => (await db.query('SELECT COUNT(*) AS n FROM pos_settings WHERE key LIKE ?', [mau]))[0].n;
  muc('[K1, K2, K5, K6] Luồng hợp lệ dài phải KHÔNG bị chặn (hạn theo TỪNG câu, không theo cả việc)');
  datLai((sql) => (/thu_hc1_k1/.test(sql) ? Math.round(0.6 * HAN.doc) : undefined));
  const k1 = await doi((async () => { for (let i = 0; i < 6; i++) await db.query(`SELECT 'thu_hc1_k1' AS x, ${i} AS i`); return true; })(), 8000);
  k('K1 sao lưu theo trang: 6 câu đọc liên tiếp, mỗi câu chậm 0,6 × hạn đọc (cả lượt > hạn cả câu đọc) → xong, mỗi câu gửi 1 lần', !!k1.kq && soGui(/thu_hc1_k1/) === 6, `${mo(k1)} · ${soGui(/thu_hc1_k1/)}`);
  datLai((sql, kieu) => (kieu === 'tx' ? Math.round(0.6 * HAN.ghi) : undefined));
  const k2 = await doi((async () => { const tx = await db.beginTransaction(); try { for (let i = 0; i < 4; i++) await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)', [`thu_hc1_k2_${i}`, 'v', '2026-12-06T10:00:00']); await tx.commit(); } catch (e) { await tx.rollback(); throw e; } return true; })(), 8000);
  datLai(() => undefined);
  k('K2 khôi phục: giao dịch 4 câu ghi, mỗi câu chậm 0,6 × hạn ghi (cả giao dịch > hạn ghi) → commit được, đủ 4 dòng', !!k2.kq && (await coDong('thu_hc1_k2%')) === 4, mo(k2));
  const anh = 'data:image/png;base64,' + crypto.randomBytes(200 * 1024).toString('base64');
  const k5 = await doi((async () => { await db.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)', ['thu_hc1_k5', anh, '2026-12-06T10:00:00']); return db.queryOne("SELECT value FROM pos_settings WHERE key = 'thu_hc1_k5'"); })());
  k('K5 ảnh 200 KB (ảnh món / ảnh App) ghi rồi đọc lại đủ', k5.kq?.value === anh, mo(k5));
  const k6 = await doi(Promise.all([viecGd('thu_hc1_k6a'), viecGd('thu_hc1_k6b')]), 6000);
  k('K6 hai giao dịch cùng lúc (hai quầy cùng bấm), không câu nào chậm → cả hai ghi đủ', !!k6.kq && (await coDong('thu_hc1_k6%')) === 4, mo(k6));

  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const app = express();
  app.use(express.json());
  app.use('/api', db.doYeuCau);
  app.use('/api/pos', db.mocLoiKho);
  app.use('/api/pos/settings', require(path.join(GOC, 'server', 'routes', 'settings.js')));
  app.use('/api/pos/backup', require(path.join(GOC, 'server', 'routes', 'backup.js')));   // K8
  app.use((err, req, res, next) => { if (db.traLoiKho(res, err)) return; res.status(500).json({ error: 'x' }); });   // khuôn index.js
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const cong = sv.address().port;
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tk = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET);
  const goi = (duong) => new Promise((xong, hong_) => http.get({ host: '127.0.0.1', port: cong, path: duong, headers: { Authorization: 'Bearer ' + tk } }, (res) => {
    let t = ''; res.on('data', (c) => { t += c; }); res.on('end', () => { try { xong({ status: res.statusCode, than: JSON.parse(t) }); } catch (e) { hong_(e); } });
  }).on('error', hong_));
  // [K8] A6 theo ĐƯỜNG THẬT (soát lần 3): xuất toàn bộ /export-all (cùng hàm dungTepSaoLuu với cửa đêm /tu-dong) và khôi phục /restore từ tệp đó
  muc('[K8] Route thật: xuất toàn bộ + khôi phục khi từng câu chậm (cả lượt > hạn) → phải KHÔNG bị chặn');
  const goiTep = (duong, them = {}) => fetch(`http://127.0.0.1:${cong}${duong}`, { ...them, headers: { Authorization: 'Bearer ' + tk } })
    .then(async (r) => ({ status: r.status, kieu: r.headers.get('content-type') || '', buf: Buffer.from(await r.arrayBuffer()) }));
  try {   // lỗi bất ngờ → ca K8 ĐỎ, bài không sập
  await db.run("DELETE FROM pos_settings WHERE key = 'thu_hc1_k5'");   // ảnh 200 KB của K5 vượt ô Excel 32.767 ký tự → /export-all 500 (Phát hiện, ngoài Phạm vi)
  const BANG_CHAM = /^\s*SELECT[\s\S]*FROM (pos_settings|pos_products|pos_customers|pos_users)\b/i;
  datLai((sql) => (BANG_CHAM.test(sql) ? Math.round(0.6 * HAN.doc) : undefined));
  const k8a = await doi(goiTep('/api/pos/backup/export-all'), 15000);
  const camK8a = soGui(BANG_CHAM);
  k('K8a GET /export-all: ≥ 4 câu đọc, mỗi câu chậm 0,6 × hạn đọc (cả lượt > hạn cả câu) → 200 tệp xlsx',
    k8a.kq?.status === 200 && /spreadsheetml/.test(k8a.kq.kieu) && k8a.kq.buf.subarray(0, 2).toString() === 'PK' && camK8a >= 4 && k8a.ms > HAN_TONG_DOC,
    k8a.treo ? mo(k8a) : `${k8a.kq?.status} ${k8a.kq?.kieu} · ${camK8a} câu chậm · ${k8a.ms} ms ${J(nhatKy.filter((l) => /LOI/.test(l)).slice(-1))}`);
  if (k8a.kq?.status === 200) {
    const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
    const wb = XLSX.read(k8a.kq.buf, { type: 'buffer' });
    const tep = XLSX.utils.book_new();
    for (const s of ['Cài đặt', '_Metadata']) if (wb.Sheets[s]) XLSX.utils.book_append_sheet(tep, wb.Sheets[s], s);
    const truoc = await coDong('%');
    let chamGhi = 0;
    datLai((sql, kieu) => (kieu === 'tx' && /pos_settings/.test(sql) && chamGhi++ < 4 ? Math.round(0.6 * HAN.ghi) : undefined));
    const fd = new FormData();
    fd.append('file', new Blob([XLSX.write(tep, { type: 'buffer', bookType: 'xlsx' })]), 'sao_luu.xlsx');
    const k8b = await doi(goiTep('/api/pos/backup/restore', { method: 'POST', body: fd }), 15000);
    const than = k8b.kq ? (() => { try { return JSON.parse(k8b.kq.buf.toString()); } catch { return {}; } })() : {};
    datLai(() => undefined);
    const sau = await coDong('%');
    k('K8b POST /restore (một giao dịch, 4 câu ghi chậm 0,6 × hạn ghi — cả giao dịch > hạn ghi) → 200 khôi phục xong, số dòng Cài đặt giữ nguyên',
      k8b.kq?.status === 200 && than.success === true && chamGhi >= 4 && k8b.ms > HAN.ghi && sau === truoc,
      k8b.treo ? mo(k8b) : `${k8b.kq?.status} ${J(than).slice(0, 160)} · ${chamGhi} câu chậm · ${k8b.ms} ms · ${truoc} → ${sau} dòng`);
  } else k('K8b POST /restore → 200 (cần tệp của K8a)', false, 'K8a không ra tệp');
  } catch (e) { k('K8 xuất / khôi phục chạy hết, không ném', false, `${e.code || ''} ${e.message}`); }
  datLai(() => undefined);
  sv.close();

  // ═══ PHÍA QUẦY ═══
  globalThis.setTimeout = (fn, ms, ...a) => setTimeoutGoc(fn, ms >= 1000 ? ms / 100 : ms, ...a);   // MỌI hẹn giờ ≥ 1 s rút ĐỀU ÷100 (không đảo thứ tự hai hạn chồng nhau — soát vòng 1): 20 s → 200 ms · 10 s → 100 ms · 60 s → 600 ms · 5 phút → 3 s
  let soYc = {};
  const svQ = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    soYc[u.pathname] = (soYc[u.pathname] || 0) + 1;
    req.resume();
    const cham = Number(u.searchParams.get('ms') || 0);
    const tra = (st, than) => setTimeoutGoc(() => { res.writeHead(st, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(than)); }, cham);
    if (u.pathname.endsWith('/treo')) return;
    if (u.pathname.endsWith('/treo-than')) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.write('{"a":'); return; }
    if (u.pathname.endsWith('/loi400')) return tra(400, { error: 'sai', code: 'SAI' });
    if (u.pathname.endsWith('/cham503')) return tra(503, { error: LOI_DOC_KHO, code: 'KHO_MAT_KET_NOI' });   // máy chủ cắt câu kho ở 18,2 s (KHO-CHAM-1), TRƯỚC hạn 20 s của quầy
    return tra(200, { success: true, data: [] });
  });
  await new Promise((ok) => svQ.listen(0, '127.0.0.1', ok));
  const congQ = svQ.address().port;
  const fetchGoc = globalThis.fetch;
  globalThis.fetch = (u, o) => fetchGoc(typeof u === 'string' && u.startsWith('/') ? `http://127.0.0.1:${congQ}${u}` : u, o);
  globalThis.window = { innerWidth: 1400, addEventListener() {}, removeEventListener() {}, location: { pathname: '/', href: '' }, URL, crypto };
  globalThis.localStorage = { getItem: (key) => (key === 'pos_token' ? 'tk' : null), setItem() {}, removeItem() {} };
  globalThis.document = { createElement: () => ({ click() {}, remove() {} }), body: { appendChild() {} } };
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const napMo = async (file, them = {}) => {
    const kq = await esbuild.build({ entryPoints: [file], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', define: { 'import.meta.env': '{}' }, ...them });
    const m = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
    return m.exports;
  };
  const A = await napMo(path.join(SRC, 'utils', 'api.js'));
  const yc = (p) => soYc['/api/pos' + p] || 0;

  muc('[Q1–Q4] api.js: hạn MẶC ĐỊNH cho mọi lời gọi');
  soYc = {};
  const q1 = await doi(A.api.get('/treo'), 2500);
  k('Q1 api.get máy chủ treo → QUA_HAN trong ≤ hạn mặc định (rút) + 0,4 s, gửi 1 lần (không gửi lại)', q1.loi?.code === 'QUA_HAN' && q1.ms <= 600 && yc('/treo') === 1, `${mo(q1)} · ${yc('/treo')} yêu cầu`);
  soYc = {};
  const q1b = await doi(A.api.post('/treo', { a: 1 }), 2500);
  k('Q1b api.post máy chủ treo → QUA_HAN, gửi 1 lần', q1b.loi?.code === 'QUA_HAN' && yc('/treo') === 1, `${mo(q1b)} · ${yc('/treo')}`);
  // Chủ quán chọn A (06.12): lời GHI quá hạn nói "chưa biết đã ghi", KHÔNG "thử lại"; lời đọc giữ "thử lại" (K5)
  k('QG0 api.get quá hạn → lời "… thử lại sau" (đọc: bấm lại an toàn)', q1.loi?.message === 'Máy chủ trả lời quá lâu — thử lại sau', J(q1.loi?.message));
  {
    const fetchCu = globalThis.fetch;
    globalThis.fetch = (u, o) => fetchCu('/api/pos/treo', o);
    soYc = {};
    const qg1 = await doi(A.walletsApi.topup({ phone: '0901000001', amount: 100000, payment_method: 'cash' }), 2500);
    await ngu(700);
    const n1 = yc('/treo');   // đủ lâu sau quá hạn: một lần gửi lại (nếu có) đã kịp tới
    const qg2 = typeof A.fetchCoHan === 'function' ? await doi(A.fetchCoHan('/api/pos/damages', { method: 'POST', body: '{}' }), 2500) : { treo: true, ms: 0 };
    soYc = {};
    const qg3 = await doi(A.ordersApi.delete(1), 2500);   // xoá đơn: DELETE KHÔNG thân (soát lần 3: luật theo method, không theo thân / chỉ POST)
    const n3 = yc('/treo');
    const qg4 = await doi(A.customersV2Api.updateDiscount('0901000001', {}), 2500);   // PUT
    globalThis.fetch = fetchCu;
    const ghi = (r) => r.loi?.code === 'QUA_HAN' && /chưa biết đã ghi/.test(r.loi.message) && !/thử lại/.test(r.loi.message);
    k('QG1 nạp ví (walletsApi.topup, không mã chống trùng) quá hạn → QUA_HAN lời "chưa biết đã ghi", không "thử lại", gửi ĐÚNG 1 lần', ghi(qg1) && n1 === 1, `${mo(qg1)} · ${n1} yêu cầu`);
    k('QG2 fetchCoHan POST (ghi hàng hỏng Orders.jsx) quá hạn → lời "chưa biết đã ghi"', ghi(qg2), mo(qg2));
    k('QG3 xoá đơn (ordersApi.delete — DELETE, không thân) quá hạn → lời "chưa biết đã ghi", gửi 1 lần', ghi(qg3) && n3 === 1, `${mo(qg3)} · ${n3} yêu cầu`);
    k('QG4 sửa chiết khấu khách (PUT) quá hạn → lời "chưa biết đã ghi"', ghi(qg4), mo(qg4));
  }
  const q2 = await doi(A.api.upload('/treo', new FormData()), 2500);
  k('Q2 upload máy chủ treo → QUA_HAN trong ≤ hạn tải lên (rút) + 0,5 s', q2.loi?.code === 'QUA_HAN' && q2.ms <= 1100, mo(q2));
  const q2b = await doi(A.api.download('/treo', 'x.csv'), 5000);
  k('Q2b download máy chủ treo → QUA_HAN trong ≤ hạn sao lưu (rút) + 0,6 s', q2b.loi?.code === 'QUA_HAN' && q2b.ms <= 3600, mo(q2b));
  const q3 = await doi(A.api.get('/treo-than'), 2500);
  k('Q3 api.get trả dòng đầu rồi treo giữa THÂN → QUA_HAN (hạn phủ cả lúc đọc thân)', q3.loi?.code === 'QUA_HAN' && q3.ms <= 600, mo(q3));
  const q3b = typeof A.fetchCoHan === 'function' ? await doi(A.fetchCoHan('/api/pos/treo-than', {}).then((r) => r.json()), 2500) : { treo: true, ms: 0 };
  k('Q3b fetchCoHan (lối cho 19 chỗ fetch cũ) treo giữa thân → QUA_HAN', q3b.loi?.code === 'QUA_HAN' && q3b.ms <= 600, typeof A.fetchCoHan !== 'function' ? 'chưa có fetchCoHan' : mo(q3b));
  const q4 = typeof A.fetchCoHan === 'function' ? await doi(A.fetchCoHan('/api/pos/treo', {}), 2500) : { treo: true, ms: 0 };
  k('Q4 fetchCoHan treo trước dòng đầu → QUA_HAN', q4.loi?.code === 'QUA_HAN', typeof A.fetchCoHan !== 'function' ? 'chưa có fetchCoHan' : mo(q4));

  muc('[KQ] Quầy: luồng hợp lệ dài / hành vi cũ phải KHÔNG đổi');
  const kq1 = await doi(A.api.get('/x?ms=120'));
  k('KQ1 api.get trả lời 120 ms (dưới hạn mặc định rút 200 ms) → dữ liệu', kq1.kq?.success === true, mo(kq1));
  const kq2 = await doi(A.api.request('/products/1/anh?ms=400', { method: 'PUT', headers: { 'Content-Type': 'image/webp' }, body: new Blob(['x']) }));
  k('KQ2 gửi ảnh (thân Blob qua api.request — ảnh món / ảnh phiếu / tiếng) 400 ms > hạn mặc định → vẫn xong (hạn tải lên)', kq2.kq?.success === true, mo(kq2));
  for (const [ten, viec] of [['báo cáo tháng (reportsApi.sales)', () => A.reportsApi.sales('2026-11-01', '2026-11-30')], ['gọi xe Ahamove (giaoHangApi.goiXe)', () => A.giaoHangApi.goiXe(1)],
    ['tạo phiên thanh toán QR (thanhToanApi.taoPhien)', () => A.thanhToanApi.taoPhien({})], ['chốt phiên (thanhToanApi.chotPhien)', () => A.thanhToanApi.chotPhien(1, {})]]) {
    const fetchCu = globalThis.fetch;
    globalThis.fetch = (u, o) => fetchCu(String(u) + (String(u).includes('?') ? '&' : '?') + 'ms=400', o);
    const r = await doi(viec());
    globalThis.fetch = fetchCu;
    k(`KQ3 ${ten}: máy chủ trả lời 400 ms > hạn mặc định → vẫn xong (hạn dài)`, r.kq?.success === true, mo(r));
  }
  if (typeof A.fetchCoHan === 'function') {
    const kq4 = await doi(A.fetchCoHan('/api/pos/loi400', {}).then(async (r) => ({ ok: r.ok, st: r.status, j: await r.json() })));
    k('KQ4 fetchCoHan lỗi 400 → KHÔNG ném, trả Response (ok=false, status 400, .json() đọc được) — 19 chỗ cũ giữ cách đọc', kq4.kq?.ok === false && kq4.kq.st === 400 && kq4.kq.j.code === 'SAI', mo(kq4));
    const kq5 = await doi(A.fetchCoHan('/api/pos/x?ms=1500', {}, A.HAN_QUAY?.SAO_LUU_MS).then((r) => r.json()), 5000);
    k('KQ5 fetchCoHan với hạn sao lưu: máy chủ 1,5 s (> hạn mặc định) → vẫn xong', kq5.kq?.success === true, mo(kq5));
    const huy = new AbortController();
    setTimeoutGoc(() => huy.abort(), 50);
    const kq6 = await doi(A.fetchCoHan('/api/pos/treo', { signal: huy.signal }), 2500);
    k('KQ6 tín hiệu RIÊNG của nơi gọi (layByte) vẫn huỷ được → AbortError giữ tên (nơi gọi nhận ra)', kq6.loi?.name === 'AbortError' && kq6.ms < 190, mo(kq6) + ' ' + kq6.loi?.name);
    const fd = new FormData();
    fd.append('file', new Blob(['x']), 'sao_luu.json');
    const kq7 = await doi(A.fetchCoHan('/api/pos/backup/restore?ms=400', { method: 'POST', body: fd }).then((r) => r.json()));
    k('KQ7 fetchCoHan gửi tệp (FormData — xem trước / khôi phục) 400 ms > hạn mặc định → vẫn xong (cùng luật thân tệp với api.request)', kq7.kq?.success === true, mo(kq7));
  } else k('KQ4–KQ7 fetchCoHan', false, 'chưa có fetchCoHan');

  muc('[T1] Thu tiền: quá hạn = "chưa biết đã ghi" (không để nhân viên bấm thu lần hai)');
  const T = await napMo(path.join(SRC, 'pages', 'BanHang', 'tinh.js'));
  for (const code of ['QUA_HAN']) {
    const t1 = await T.xuLyThuHong({ loi: { code }, phienId: null, hoi: async () => null, huy: async () => null });
    k(`T1 tạo phiên hỏng vì ${code} → bao_chua_biet (không phải bao_loi)`, t1.viec === 'bao_chua_biet', J(t1));
  }
  k('T1b chưa biết đã ghi KHÔNG lan sang lỗi nghiệp vụ: 400 HET_HANG → bao_loi', (await T.xuLyThuHong({ loi: { code: 'HET_HANG', status: 400 }, phienId: null })).viec === 'bao_loi');

  muc('[M1–M5] Màn: máy chủ treo → "Máy chủ chậm — bấm Thử lại" (máy chủ trả 503 → lời của máy chủ) + nút Thử lại, bấm lại gọi lại (không quay mãi)');
  const M = khungManHinh();
  let chuCho = { mau: /Máy chủ chậm/, ten: 'Máy chủ chậm' };
  const thuMan = async (ten, rel, props, duong, moTruoc, tenRieng) => {
    soYc = {};
    const Goc = await M.nap(rel, props, tenRieng);
    const man = M.dung(Goc);
    if (moTruoc) { await man.doi(() => !!man.nut(moTruoc), 1000); man.nut(moTruoc)?.props.onClick(M.ev()); }
    const hien = await man.doi(() => chuCho.mau.test(man.toan()) && !!man.nut('Thử lại'), 2500);
    k(`${ten} sau hạn: hiện "${chuCho.ten}" + nút "Thử lại", hết chữ "Đang tải"`, hien && !/Đang tải/.test(man.toan()), man.toan().slice(0, 160));
    if (!hien) return;
    const truoc = soYc[duong] || 0;
    man.nut('Thử lại').props.onClick(M.ev());
    const goiLai = await man.doi(() => (soYc[duong] || 0) > truoc, 1500);
    k(`${ten} bấm "Thử lại" → gửi lại ${duong}`, goiLai, `${truoc} → ${soYc[duong] || 0}`);
  };
  for (const [kieu, dich, cho] of [['', 'treo', chuCho], [' · máy chủ trả 503 KHO_MAT_KET_NOI (kho quá hạn)', 'cham503', { mau: /Mất kết nối máy chủ — thử lại/, ten: LOI_DOC_KHO }]]) {   // quầy tự hết hạn · máy chủ hết hạn trước quầy
    chuCho = cho;
    globalThis.fetch = (u, o) => { soYc[String(u).split('?')[0]] = (soYc[String(u).split('?')[0]] || 0) + 1; return fetchGoc(`http://127.0.0.1:${congQ}/${dich}`, o); };
    await thuMan('M1 CapHang (nhật ký hạng)' + kieu, ['components', 'CapHang.jsx'], { sdt: '0901000001', coQuyen: false }, '/api/pos/membership/nhat-ky/0901000001');
    await thuMan('M2 DoiQua (kho quà)' + kieu, ['components', 'DoiQua.jsx'], { sdt: '0901000001' }, '/api/pos/loyalty/qua/0901000001', '🎫 Đổi quà');
    await thuMan('M3 InvoiceSettings (vụ 05.12, không có bộ nhớ tạm)' + kieu, ['pages', 'InvoiceSettings.jsx'], {}, '/api/pos/settings');
    await thuMan('M5 Kho/XemPhieu ảnh hoá đơn (trước: nuốt lỗi, "Đang tải ảnh…" mãi)' + kieu, ['pages', 'Kho', 'XemPhieu.jsx'],
      { p: { id: 1 }, anh: [{ id: 7 }], duocGan: false, daDoi() {} }, '/api/pos/kho/phieu/1/anh/7', undefined, 'AnhHoaDon');
    // Settings › Giờ vàng: chỉ danh sách SP hỏng (các lời khác trả lời bình thường) — chỗ "Đang tải SP" của taiSP
    globalThis.__HC1_TIM = 'the=flash';
    globalThis.fetch = (u, o) => { const d = String(u).split('?')[0]; soYc[d] = (soYc[d] || 0) + 1;
      return fetchGoc(d === '/api/pos/products' ? `http://127.0.0.1:${congQ}/${dich}` : `http://127.0.0.1:${congQ}${u}`, o); };
    await thuMan('M4 Settings Giờ vàng (danh sách SP)' + kieu, ['pages', 'Settings.jsx'], {}, '/api/pos/products');
  }
  const src = (rel) => fs.readFileSync(path.join(SRC, ...rel), 'utf8');
  k('K7 khôi phục + xem trước khôi phục (quầy) dùng hạn sao lưu, không 20 s mặc định (khôi phục = một giao dịch, mỗi dòng một câu — khoiPhuc.js)',
    ['preview-restore', 'restore'].every((d) => new RegExp(`fetchCoHan\\('/api/pos/backup/${d}', \\{[\\s\\S]{0,200}?\\}, HAN_QUAY\\.SAO_LUU_MS\\)`).test(src(['pages', 'Settings.jsx']))));

  globalThis.fetch = fetchGoc;
  svQ.close();
  k('NL (KHO-GON-3) nút ← nhớ theo từng màn (key của đường dẫn) — vỏ router của bài này phải có useLocation', /const \{ key \} = useLocation\(\);/.test(fs.readFileSync(path.join(__dirname, '..', 'client', 'src', 'components', 'NutLui.jsx'), 'utf8')));
  ra(`\n${C.dam}HAN-CHO-1: ${dat} đạt · ${hong} hỏng${C.het}`);
  process.exit(hong ? 1 : 0);
}

// ─── Khung chạy màn hình thật (rút gọn từ thu_GIAO3.js khungManHinh — kho không có jsdom) ───
function khungManHinh() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const FRAG = Symbol.for('hc1.frag');
  let hien = null, hen = () => {};
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const slot = (dau) => { const i = hien.i++; if (!(i in hien.s)) hien.s[i] = dau(); return hien.s[i]; };
  const tao = (type, props, key) => ({ type, props: props || {}, key });
  const R = { Fragment: FRAG, jsx: tao, jsxs: tao,
    createElement: (type, cfg, ...con) => tao(type, { ...(cfg || {}), ...(con.length ? { children: con.length === 1 ? con[0] : con } : {}) }, cfg?.key),
    useState(dau) { const s = slot(() => ({ v: typeof dau === 'function' ? dau() : dau })); s.set = s.set || ((x) => { const v = typeof x === 'function' ? x(s.v) : x; if (!Object.is(v, s.v)) { s.v = v; hen(); } }); return [s.v, s.set]; },
    useRef: (dau) => slot(() => ({ current: dau })),
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; },
    useCallback: (fn, deps) => R.useMemo(() => fn, deps),
    useEffect(fn, deps) { const s = slot(() => ({})); if (!s.da || khac(s.deps, deps)) { s.da = true; s.deps = deps; s.fn = fn; hien.fx.push(s); } } };
  R.default = R;
  globalThis.__HC1_REACT = R;
  const VO = { AuthContext: 'module.exports = { useAuth: () => ({ hasPermission: () => true, isAdmin: true, user: { role: "owner", username: "chu" } }) };',
    'react-router-dom': 'module.exports = { useSearchParams: () => [new URLSearchParams(globalThis.__HC1_TIM || ""), () => {}], Link: () => null, useNavigate: () => () => {}, useLocation: () => ({ pathname: "/settings", search: "", key: "x" }) };',   // Settings ?the=
    thongBaoKho: 'const b = () => () => {}; module.exports = { baoXong: b(), baoLoi: b(), baoLoiTu: b(), lyDoLoi: (e) => (e && e.message) || "", dangKy: () => () => {}, laySnapshot: () => [], bo: () => {} };' };
  const tenNhap = (file, goi) => {
    const e = goi.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'), ds = new Set();
    for (const m of fs.readFileSync(file, 'utf8').matchAll(new RegExp(`import\\s+([^;]*?)\\s+from\\s+['"]${e}['"]`, 'g'))) {
      const nhom = m[1].match(/\{([^}]*)\}/);
      if (nhom) nhom[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean).forEach((x) => ds.add(x));
    }
    return [...ds];
  };
  const GOI_RONG = (ten) => 'const vo = () => null; const ham = (k) => k.startsWith("use") ? () => () => {} : vo;'
    + ` module.exports = { __esModule: true, default: vo, ${ten.map((t) => `${JSON.stringify(t)}: ham(${JSON.stringify(t)})`).join(', ')} };`;
  const vo = { name: 'hc1', setup(b) {
    b.onResolve({ filter: /\.(css|png|jpe?g|svg|gif|webp)$/ }, () => ({ path: 'css', namespace: 'hc1' }));
    b.onResolve({ filter: /^react(\/jsx-runtime|\/jsx-dev-runtime)?$/ }, () => ({ path: 'react', namespace: 'hc1' }));
    b.onResolve({ filter: /(AuthContext|thongBaoKho(\.js)?|^react-router-dom)$/ }, (a) => ({ path: Object.keys(VO).find((x) => a.path.includes(x)), namespace: 'hc1' }));
    b.onResolve({ filter: /^[^./]/ }, (a) => ({ path: 'goi:' + tenNhap(a.importer, a.path).join(','), namespace: 'hc1' }));
    b.onLoad({ filter: /.*/, namespace: 'hc1' }, (a) => ({ loader: 'js', contents: a.path === 'css' ? '' : a.path === 'react' ? 'module.exports = globalThis.__HC1_REACT;'
      : a.path.startsWith('goi:') ? GOI_RONG(a.path.slice(4).split(',').filter(Boolean)) : VO[a.path] }));
  } };
  // tenRieng: thành phần KHÔNG xuất trong file (vd AnhHoaDon của XemPhieu) — gói file + một dòng xuất thêm, không sửa file thật
  const nap = async (rel, props, tenRieng) => {
    const file = path.join(SRC, ...rel);
    const vao = tenRieng ? { stdin: { contents: fs.readFileSync(file, 'utf8') + `\nexport { ${tenRieng} as __chon };`, resolveDir: path.dirname(file), sourcefile: file, loader: 'jsx' } }
      : { entryPoints: [file] };
    const kq = await esbuild.build({ ...vao, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
      keepNames: true, logLevel: 'silent', define: { 'import.meta.env': '{}' }, plugins: [vo] });
    const m = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
    const Man = tenRieng ? m.exports.__chon : m.exports.default;
    return function Boc() { return tao(Man, props); };
  };
  const dung = (Goc) => {
    const ds = new Map();
    let cay = null, dangVe = false, lai = false;
    const veNut = (el, duong, gap) => {
      if (el == null || typeof el === 'boolean') return [];
      if (Array.isArray(el)) return el.flatMap((c, i) => veNut(c, `${duong}.${c?.key ?? i}`, gap));
      if (typeof el !== 'object') return [String(el)];
      const { type, props: p } = el;
      if (type === FRAG) return veNut(p.children, duong + '~', gap);
      if (typeof type === 'function') {
        const kh = `${duong}/${type.name}`;
        if (!ds.has(kh)) ds.set(kh, { s: [], fx: [] });
        const x = ds.get(kh); gap.add(kh);
        const truoc = hien; hien = x; x.i = 0;
        let r; try { r = type(p); } finally { hien = truoc; }
        return [{ type, props: p, con: veNut(r, kh, gap) }];
      }
      return [{ type, props: p, con: veNut(p.children, `${duong}>${type}`, gap) }];
    };
    const ve = () => {
      dangVe = true;
      try {
        for (let n = 0; n < 60; n++) {
          lai = false;
          const gap = new Set();
          cay = veNut(tao(Goc, {}), '', gap)[0];
          for (const [kh, x] of ds) {
            const fx = x.fx; x.fx = [];
            if (!gap.has(kh)) { ds.delete(kh); continue; }
            for (const s of fx) { if (s.don) s.don(); const d = s.fn(); s.don = typeof d === 'function' ? d : null; }
          }
          if (!lai) break;
        }
      } finally { dangVe = false; }
    };
    hen = () => { lai = true; if (!dangVe) queueMicrotask(() => { if (lai && !dangVe) ve(); }); };
    ve();
    const tat = (n, kq = []) => { if (n && typeof n === 'object') { kq.push(n); n.con.forEach((c) => tat(c, kq)); } return kq; };
    const chu = (n) => (typeof n === 'string' ? n : n ? n.con.map(chu).join('') : '');
    return { toan: () => chu(cay), nut: (ten) => tat(cay).find((n) => n.type === 'button' && chu(n).trim() === ten),
      doi: async (dk, ms = 4000) => { const het = Date.now() + ms; while (Date.now() < het) { if (dk()) return true; await ngu(25); } return !!dk(); } };
  };
  return { nap, dung, ev: () => ({ preventDefault() {}, stopPropagation() {}, target: { value: '' } }) };
}

main().catch((e) => { ra(`${C.do}✗ bài thử sập: ${e.stack}${C.het}`); process.exit(2); });
