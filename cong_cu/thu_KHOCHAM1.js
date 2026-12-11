#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-CHAM-1 — kho Turso không treo: trả lời > 64 KiB · hạn MỌI câu kho, huỷ thật · 503 đúng lời đọc / ghi · [CHAM] cỡ trả lời
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Xanh ngay từ đầu = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_KHOCHAM1.js   [--may-chu <bản sao server/>]  (đột biến viec/KHO-CHAM-1/dot_bien.py)
 *
 *  Giả lập: database.js + @libsql/client THẬT trên kho file tạm (thay ketNoiKho — P8); bắt cấu hình createClient của database.js.
 *  Máy hrana v2 GIẢ (127.0.0.1) chạy câu trên CÙNG kho file, trả JSON hrana từng khúc 16 KB như mạng thật; `execute` của client kho chuyển
 *  qua một client HTTP THẬT (@libsql/client + `fetch` lấy từ cấu hình database.js) → đi ĐÚNG đường Turso: hrana-client → fetch → đọc thân.
 *  Hạn của bài rút (đọc 300 ms, ghi 600 ms) SAU ca so bằng hằng số thật. Không gọi Turso thật.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khocham1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), FILE_THU: FILE_KHO } };
const KHOA_NV = 'thu_kc1_' + crypto.randomBytes(12).toString('hex');
const KHOA_KHO = 'thu_kc1_kho_' + crypto.randomBytes(12).toString('hex');   // máy giả đòi Authorization: Bearer <khoá> như Turso (thiếu → 401)
process.env.JWT_SECRET = KHOA_NV;

// Bắt cấu hình createClient của database.js (phải gắn TRƯỚC khi nạp database.js — nó lấy createClient lúc nạp)
const lib = require(require.resolve('@libsql/client', { paths: [MAY_CHU] }));
const taoGoc = lib.createClient;
const CFG = [];
lib.createClient = (cfg) => { CFG.push(cfg); return taoGoc(cfg); };

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ${C.xanh}✓${C.het} ${ten}`); }
  else { hong++; logGoc(`  ${C.do}✗ ${ten}${them ? '  — ' + String(them).slice(0, 240) : ''}${C.het}`); }
};
const muc = (t) => logGoc(`\n${C.dam}${t}${C.het}`);
const nhatKy = [];
const imLang = () => { console.log = console.error = console.warn = (...a) => nhatKy.push(a.map(String).join(' ')); };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const ngu = (ms) => new Promise((ok) => setTimeout(ok, ms));
const J = (x) => { try { return JSON.stringify(x); } catch { return String(x); } };
const HAN_NGOAI_MS = 3000;   // "treo" = quá hạn ngoài của bài (bản chưa vá treo mãi ở đây)
const coHanNgoai = (p, ms = HAN_NGOAI_MS) => Promise.race([Promise.resolve(p).then((kq) => ({ kq }), (loi) => ({ loi })), ngu(ms).then(() => ({ treo: true }))]);
const CAU_DOC = 'Mất kết nối máy chủ — thử lại sau vài giây';
const CAU_GHI = 'Mất kết nối máy chủ — chưa biết đã ghi chưa, xem lại trước khi bấm lại';
const bam = (b) => crypto.createHash('sha256').update(b).digest('hex');
const DOC = 300, GHI = 600;   // hạn rút của bài

// ── Giá trị hrana JSON ⇄ JS ──
const V = (v) => (v == null ? { type: 'null' } : typeof v === 'bigint' || (typeof v === 'number' && Number.isInteger(v)) ? { type: 'integer', value: String(v) }
  : typeof v === 'number' ? { type: 'float', value: v } : v instanceof ArrayBuffer || ArrayBuffer.isView(v) ? { type: 'blob', base64: Buffer.from(v).toString('base64') }
    : { type: 'text', value: String(v) });
const tuV = (x) => (x.type === 'null' ? null : x.type === 'integer' ? Number(x.value) : x.type === 'float' ? x.value : x.type === 'blob' ? Buffer.from(x.base64, 'base64') : x.value);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const D = require(path.join(MAY_CHU, 'database.js'));
  await D.initDatabase();
  const khoFile = taoGoc({ url: 'file:' + FILE_KHO });   // kết nối riêng của máy giả tới CÙNG kho file

  // ── Máy hrana v2 giả. S.luat(sql, lan) → 'treo' | 'dut' | số ms chậm | undefined. S.gui: mỗi yêu cầu { sql, luc, dong } (dong = lúc khách đóng). ──
  const S = { luat: () => undefined, gui: [], coKhoa: 0, thieuKhoa: 0 };
  const mayGia = http.createServer((req, res) => {
    const b = [];
    req.on('data', (c) => b.push(c));
    req.on('end', async () => {
      if (req.headers.authorization !== 'Bearer ' + KHOA_KHO) {   // như Turso: không khoá → 401 trang chữ
        S.thieuKhoa++;
        res.writeHead(401, { 'content-type': 'text/plain' });
        return res.end('Unauthorized');
      }
      S.coKhoa++;
      const than = JSON.parse(Buffer.concat(b).toString() || '{}');
      const ex = (than.requests || []).find((r) => r.type === 'execute');
      const sql = ex ? ex.stmt.sql : '';
      const coDong = (than.requests || []).some((r) => r.type === 'close');
      const ghi = { sql, luc: Date.now(), dong: null, chiDong: coDong && !ex };
      S.gui.push(ghi);
      res.on('close', () => { if (!res.writableEnded) ghi.dong = Date.now(); });
      const l = S.luat(sql, S.gui.filter((x) => x.sql === sql).length);
      if (l === 'treo') return;
      if (l === '502') {   // Turso / Cloudflare trả trang 502 chữ thường
        res.writeHead(502, { 'content-type': 'text/plain' });
        return res.end('Bad Gateway');
      }
      if (typeof l === 'number') await ngu(l);
      const results = [];
      for (const r of than.requests || []) {
        if (r.type === 'close') { results.push({ type: 'ok', response: { type: 'close' } }); continue; }
        if (r.type !== 'execute') { results.push({ type: 'error', error: { message: 'may gia khong ho tro ' + r.type } }); continue; }
        try {
          const kq = await khoFile.execute({ sql: r.stmt.sql, args: (r.stmt.args || []).map(tuV) });
          results.push({ type: 'ok', response: { type: 'execute', result: { cols: kq.columns.map((name) => ({ name })),
            rows: kq.rows.map((row) => kq.columns.map((_, i) => V(row[i]))), affected_row_count: kq.rowsAffected,
            last_insert_rowid: kq.lastInsertRowid == null ? null : String(kq.lastInsertRowid) } } });
        } catch (e) { results.push({ type: 'error', error: { message: e.message, code: e.code } }); }
      }
      // luồng còn mở (chưa có lệnh đóng) → trả baton như Turso: hrana giữ luồng, gửi lệnh đóng khi luồng hỏng
      const out = Buffer.from(JSON.stringify({ baton: coDong ? null : 'baton_' + S.gui.length, base_url: null, results }));
      if (l === 'dut') {   // đứt giữa thân: gửi nửa rồi cắt kết nối
        res.writeHead(200, { 'content-type': 'application/json', 'content-length': out.length });
        res.write(out.subarray(0, out.length >> 1));
        return setTimeout(() => res.socket.destroy(), 30);
      }
      res.setHeader('content-type', 'application/json');
      for (let i = 0; i < out.length; i += 16384) { res.write(out.subarray(i, i + 16384)); await ngu(1); }
      res.end();
    });
  });
  const congGia = await new Promise((ok) => mayGia.listen(0, '127.0.0.1', () => ok(mayGia.address().port)));
  const URL_GIA = `http://127.0.0.1:${congGia}`;
  const cfgDb = CFG[0] || {};
  const httpKho = taoGoc({ url: URL_GIA, authToken: KHOA_KHO, ...(cfgDb.fetch ? { fetch: cfgDb.fetch } : {}) });   // đường Turso THẬT của database.js

  // ── Client kho của database.js: execute → qua HTTP (M.http); giao dịch ở kho file, câu / commit treo theo cờ ──
  const c = D.getDb();
  const exeFile = c.execute.bind(c), txGoc = c.transaction.bind(c);
  const M = { http: false, treoTx: null, treoCommit: false, ham: null, soTreo: 0 };   // soTreo: số câu giao dịch đã bị giữ treo (T14 — gửi 1 lần)
  c.execute = (st) => (M.ham ? M.ham(st) : M.http ? httpKho.execute(st) : exeFile(st));
  c.transaction = async (...a) => {
    const t = await txGoc(...a);
    const te = t.execute.bind(t), tc = t.commit.bind(t);
    t.execute = (st) => (M.treoTx && M.treoTx.test(String(st.sql || st)) ? (M.soTreo++, new Promise(() => {})) : te(st));
    t.commit = () => (M.treoCommit ? new Promise(() => {}) : tc());
    return t;
  };
  const datLai = (luat = () => undefined) => { S.luat = luat; S.gui = []; nhatKy.length = 0; };
  const soGui = (mau) => S.gui.filter((x) => mau.test(x.sql)).length;

  // ── Dữ liệu: ảnh món 200 KB, ảnh phiếu 200 KB, người dùng (token) ──
  const ANH = crypto.randomBytes(200 * 1024);
  const PB = bam(ANH).slice(0, 12);
  await D.run('INSERT INTO pos_anh_mon (product_id, kieu, du_lieu, co, phien_ban, sua_luc) VALUES (?, ?, ?, ?, ?, ?)',
    [9001, 'image/webp', ANH.toString('base64'), ANH.length, PB, '2026-12-06T10:00:00']);
  const idAnhPhieu = Number((await D.run("INSERT INTO kho_anh_phieu (phieu_id, kieu, du_lieu, co, nguoi, tao_luc) VALUES (9002, 'image/jpeg', ?, ?, 'thu', '2026-12-06T10:00:00')",
    [ANH.toString('base64'), ANH.length])).lastInsertRowid);
  const chu = await D.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tk = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });

  // ── Express: đúng thứ tự index.js (doYeuCau, mocLoiKho trước route) + route thử [CHAM] ──
  const app = express();
  app.use(express.json());   // như index.js (bộ đọc thân chung trước doYeuCau)
  app.use('/api', D.doYeuCau);
  app.use('/api/pos', D.mocLoiKho);
  app.get('/api/pos/thu-cham', async (req, res) => {
    try {
      await D.query('SELECT du_lieu FROM pos_anh_mon WHERE product_id = ?', [9001]);
      await D.query("SELECT 'nho' AS x");
      await ngu(2100);
      res.json({ ok: 1 });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });
  app.use('/api/pos/products', require(path.join(MAY_CHU, 'routes', 'products.js')));
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const cong = sv.address().port;
  const goi = (duong, them = {}, than = null) => new Promise((ok) => {
    const t = Date.now();
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method: than ? 'PUT' : 'GET',
      headers: { Authorization: 'Bearer ' + tk, ...(than ? { 'Content-Type': 'application/json' } : {}), ...them } }, (r) => {
      const ds = []; r.on('data', (x) => ds.push(x));
      r.on('end', () => { const b = Buffer.concat(ds); let j = {}; try { j = JSON.parse(b); } catch { /* ảnh */ } ok({ status: r.statusCode, b, j, ms: Date.now() - t }); });
    });
    yc.on('error', () => ok({ status: 0, b: Buffer.alloc(0), j: {}, ms: Date.now() - t }));
    yc.end(than ? JSON.stringify(than) : undefined);
  });
  const DUONG_ANH = `/api/pos/products/anh/9001/${PB}`;
  noiLai();

  // ═════════════════════════════════════════════════════════════════════════
  muc('[H] Hằng số hạn (so bằng — giá trị thật) rồi rút cho bài');
  const H = D.HAN_KHO || {};
  k('H1 HAN_KHO = { doc: 9000, ghi: 15000 }', H.doc === 9000 && H.ghi === 15000 && Object.keys(H).length === 2, J(H));
  k('H2 đọc tối đa 2 lần + chờ đọc lại đầu < 20 s của quầy; ghi < 20 s', 2 * H.doc + (D.CHO_DOC_MS || [])[0] < 20000 && H.ghi < 20000, `${J(H)} · ${J(D.CHO_DOC_MS)}`);
  if (D.HAN_KHO) { D.HAN_KHO.doc = DOC; D.HAN_KHO.ghi = GHI; }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N] A1 — trả lời > 64 KiB không treo (nguyên nhân gốc)');
  datLai();
  const doiChung = await coHanNgoai(taoGoc({ url: URL_GIA, authToken: KHOA_KHO }).execute({ sql: 'SELECT du_lieu FROM pos_anh_mon WHERE product_id = ?', args: [9001] }), 2000);
  k('N0 đối chứng: @libsql/client MẶC ĐỊNH (node-fetch + shim isomorphic-fetch) đọc ảnh 200 KB qua máy giả → TREO (giả lập tái hiện đúng lỗi)', !!doiChung.treo, J(doiChung.kq ? 'ra kết quả' : doiChung.loi?.message));
  k('N1 database.js tạo client kho với `fetch` riêng (tuỳ chọn có sẵn của createClient 0.4.3)', CFG.length >= 1 && typeof cfgDb.fetch === 'function', J(CFG.map((x) => Object.keys(x))));
  M.http = true;
  imLang(); datLai();
  let r = await coHanNgoai(goi(DUONG_ANH));
  noiLai();
  k('N2 GET ảnh món 200 KB qua đường Turso (máy giả) → 200, đủ byte (SHA-256 khớp), < 2 s', r.kq?.status === 200 && bam(r.kq.b) === bam(ANH) && r.kq.ms < 2000,
    r.treo ? 'TREO' : `${r.kq?.status} · ${r.kq?.b.length} B · ${r.kq?.ms} ms`);
  datLai();
  const nhieu = await coHanNgoai(D.query("WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 1500) SELECT x, printf('%060d', x) AS s FROM c"));
  k('N3 1.500 dòng nhỏ (thân trả lời > 64 KiB) → đủ 1.500 dòng, dòng cuối đúng', nhieu.kq?.length === 1500 && nhieu.kq[1499].s === String(1500).padStart(60, '0'), nhieu.treo ? 'TREO' : J(nhieu.loi?.message || nhieu.kq?.length));
  const ANH2 = crypto.randomBytes(200 * 1024);
  datLai();
  const ghiLon = await coHanNgoai(D.run('UPDATE pos_anh_mon SET du_lieu = ? WHERE product_id = ?', [ANH2.toString('base64'), 9001]));
  const docLai = await coHanNgoai(D.queryOne('SELECT du_lieu FROM pos_anh_mon WHERE product_id = ?', [9001]));
  k('N4 (K5) ghi ảnh 270 KB base64 qua run → 1 dòng đổi, gửi 1 lần; đọc lại đủ byte', ghiLon.kq?.changes === 1 && soGui(/^UPDATE pos_anh_mon/) === 1
    && docLai.kq && bam(Buffer.from(docLai.kq.du_lieu, 'base64')) === bam(ANH2), ghiLon.treo || docLai.treo ? 'TREO' : J(ghiLon.loi?.message || ghiLon.kq));
  if (docLai.kq) await D.run('UPDATE pos_anh_mon SET du_lieu = ? WHERE product_id = ?', [ANH.toString('base64'), 9001]);
  // N5 (bàn 47 câu a) — ĐỐI CHỨNG giả lập như N0 (chỉ đo thư viện, xanh cả gốc lẫn HEAD — không canh mã POS); kẹp ngưỡng giữa thân ~60 KB và ~72 KB.
  // Thư viện MẶC ĐỊNH, MỘT ô 60.000 B (thân < 64 KiB) → ra; 50 dòng × 1.400 B (KHÔNG ô nào lớn, thân > 64 KiB) → TREO.
  // Ngưỡng nằm ở CỠ THÂN TRẢ LỜI (bộ đệm 65.536 B của shim isomorphic-fetch), không ở cỡ một ô → sửa gốc ở fetch, không cần đọc theo khúc.
  datLai();
  const macDinh = taoGoc({ url: URL_GIA, authToken: KHOA_KHO });
  const duoi = await coHanNgoai(macDinh.execute("SELECT printf('%060000d', 7) AS s"), 2000);
  const tren = await coHanNgoai(macDinh.execute("WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 50) SELECT printf('%01400d', x) AS s FROM c"), 2000);
  k('N5 ĐỐI CHỨNG kẹp ngưỡng (thư viện mặc định): 1 ô 60.000 B → ra kết quả; 50 dòng × 1.400 B (thân > 64 KiB, không ô nào lớn) → TREO',
    duoi.kq?.rows?.[0]?.s?.length === 60000 && !!tren.treo, `dưới: ${duoi.treo ? 'TREO' : duoi.kq?.rows?.[0]?.s?.length} · trên: ${tren.treo ? 'TREO' : 'ra kết quả'}`);
  // N6 (bàn 47 câu b — các ô lớn trong log Render) qua client kho của database.js: logo 80 KB base64 bằng ĐÚNG câu duLieuVe (hangDoiIn.js:117),
  // BLOB 500 KB (nd_anh), chữ 1 MB (nd_ban) → đủ byte.
  const LOGO = crypto.randomBytes(60 * 1024).toString('base64');
  datLai();
  await coHanNgoai(D.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('store_logo', ?)", [LOGO]));
  const st = await coHanNgoai(D.query("SELECT key, value FROM pos_settings WHERE key LIKE 'invoice\\_%' ESCAPE '\\' OR key LIKE 'store\\_%' ESCAPE '\\'"));
  const blob = await coHanNgoai(D.query('SELECT randomblob(512000) AS b'));
  const chu1mb = await coHanNgoai(D.query('SELECT hex(randomblob(524288)) AS s'));
  const logoDoc = (st.kq || []).find((x) => x.key === 'store_logo');
  k('N6 logo 80 KB (câu settings của trạm in) · BLOB 500 KB · chữ 1 MB qua client kho → đủ byte, không treo',
    !!logoDoc && bam(logoDoc.value) === bam(LOGO) && blob.kq?.[0]?.b?.byteLength === 512000 && chu1mb.kq?.[0]?.s?.length === 1048576,
    `logo ${st.treo ? 'TREO' : logoDoc?.value?.length} · blob ${blob.treo ? 'TREO' : blob.kq?.[0]?.b?.byteLength} · 1 MB ${chu1mb.treo ? 'TREO' : chu1mb.kq?.[0]?.s?.length}`);
  await coHanNgoai(D.run("DELETE FROM pos_settings WHERE key = 'store_logo'"));   // dọn không được ném (đột biến bỏ header → 401) — bài sập ≠ BẮT

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T] A2 — mọi câu kho có hạn; quá hạn huỷ thật; đọc lại 1 lần; ghi không gửi lại');
  const ANH_SQL = /FROM pos_anh_mon WHERE product_id = \? AND phien_ban/;
  imLang(); datLai((sql) => (ANH_SQL.test(sql) ? 'treo' : undefined));
  r = await coHanNgoai(goi(DUONG_ANH));
  noiLai();
  const g1 = S.gui.filter((x) => ANH_SQL.test(x.sql));
  k('T1 GET ảnh, kho không trả lời → 503 KHO_MAT_KET_NOI lời ĐỌC', r.kq?.status === 503 && r.kq.j.code === 'KHO_MAT_KET_NOI' && r.kq.j.error === CAU_DOC,
    r.treo ? 'TREO' : `${r.kq?.status} ${r.kq?.b.toString().slice(0, 120)}`);
  k('T1 đọc lại ĐÚNG 1 lần (máy giả nhận 2 yêu cầu), kết thúc trong [2 × hạn đọc, 2 × hạn đọc + 600 ms]', g1.length === 2 && r.kq?.ms >= 2 * DOC && r.kq?.ms <= 2 * DOC + 600,
    `${g1.length} yêu cầu · ${r.kq?.ms} ms`);
  await ngu(50);
  k('T1 HUỶ THẬT: mỗi yêu cầu treo bị đóng phía khách trong hạn đọc + 150 ms', g1.length === 2 && g1.every((x) => x.dong && x.dong - x.luc <= DOC + 150),
    J(g1.map((x) => (x.dong ? x.dong - x.luc : 'không đóng'))));
  imLang(); datLai((sql, lan) => (ANH_SQL.test(sql) && lan === 1 ? 'treo' : undefined));
  r = await coHanNgoai(goi(DUONG_ANH));
  noiLai();
  k('T2 treo lần 1 → đọc lại ra ảnh 200 đủ byte (2 yêu cầu)', r.kq?.status === 200 && bam(r.kq.b) === bam(ANH) && soGui(ANH_SQL) === 2,
    r.treo ? 'TREO' : `${r.kq?.status} · ${soGui(ANH_SQL)}`);
  datLai((sql) => (/thu_kc1_duoi/.test(sql) ? DOC - 120 : undefined));
  let q = await coHanNgoai(D.query("SELECT 'thu_kc1_duoi' AS x"));
  k('T2 (K5) câu đọc chậm ngay DƯỚI hạn → ra kết quả, gửi 1 lần', q.kq?.[0]?.x === 'thu_kc1_duoi' && soGui(/thu_kc1_duoi/) === 1, q.treo ? 'TREO' : J(q.loi?.message || soGui(/thu_kc1_duoi/)));
  imLang(); datLai((sql, lan) => (/thu_kc1_tren/.test(sql) && lan === 1 ? DOC + 150 : undefined));
  q = await coHanNgoai(D.query("SELECT 'thu_kc1_tren' AS x"));
  noiLai();
  k('T2 câu đọc chậm ngay TRÊN hạn ở lần 1 → đọc lại, ra kết quả, gửi 2 lần', q.kq?.[0]?.x === 'thu_kc1_tren' && soGui(/thu_kc1_tren/) === 2, q.treo ? 'TREO' : J(q.loi?.message || soGui(/thu_kc1_tren/)));

  imLang(); datLai((sql) => (/thu_kc1_ghi/.test(sql) ? 'treo' : undefined));
  let t0 = Date.now();
  q = await coHanNgoai(D.run("UPDATE pos_settings SET value = value WHERE key = 'thu_kc1_ghi'"));
  let ms = Date.now() - t0;
  noiLai();
  await ngu(50);
  const g3 = S.gui.filter((x) => /thu_kc1_ghi/.test(x.sql));
  k('T3 run() treo → KHO_MAT_KET_NOI lời GHI sau ≈ hạn ghi [600, 900] ms', q.loi?.code === 'KHO_MAT_KET_NOI' && q.loi.message === CAU_GHI && ms >= GHI && ms <= GHI + 300,
    q.treo ? 'TREO' : `${q.loi?.code} · ${q.loi?.message} · ${ms} ms`);
  k('T3 câu ghi KHÔNG gửi lại (1 yêu cầu) và yêu cầu bị huỷ thật', g3.length === 1 && !!g3[0].dong && g3[0].dong - g3[0].luc <= GHI + 150, J(g3.map((x) => (x.dong ? x.dong - x.luc : 'không đóng'))));
  imLang(); datLai((sql) => (/thu_kc1_ins/.test(sql) ? 'treo' : undefined));
  t0 = Date.now();
  q = await coHanNgoai(D.query("INSERT INTO pos_settings (key, value) VALUES ('thu_kc1_ins', '1') RETURNING key"));
  ms = Date.now() - t0;
  noiLai();
  k('T4 câu GHI qua query() (INSERT … RETURNING) treo → lời GHI sau ≈ hạn GHI [600, 900] ms, gửi 1 lần',
    q.loi?.code === 'KHO_MAT_KET_NOI' && q.loi.message === CAU_GHI && ms >= GHI && ms <= GHI + 300 && soGui(/thu_kc1_ins/) === 1,
    q.treo ? 'TREO' : `${q.loi?.code} · ${q.loi?.message} · ${ms} ms · ${soGui(/thu_kc1_ins/)}`);
  datLai((sql, lan) => (/thu_kc1_dut/.test(sql) && lan === 1 ? 'dut' : undefined));
  imLang();
  q = await coHanNgoai(D.query("SELECT 'thu_kc1_dut' AS x, printf('%040000d', 1) AS dem"));
  noiLai();
  k('T7 kết nối đứt giữa thân trả lời (fetch Node: "terminated" / UND_ERR_SOCKET) → nhận là lỗi mạng, đọc lại ra kết quả', q.kq?.[0]?.x === 'thu_kc1_dut' && soGui(/thu_kc1_dut/) === 2,
    q.treo ? 'TREO' : `${q.loi?.name}: ${q.loi?.message} · ${soGui(/thu_kc1_dut/)}`);
  const L = typeof D.laLoiMang === 'function' ? D.laLoiMang : () => false;
  const loiUndici = (msg, code) => Object.assign(new TypeError(msg), { cause: Object.assign(new Error('other side closed'), { name: 'SocketError', code }) });
  k('T8 laLoiMang: TypeError "terminated" cause UND_ERR_SOCKET → mạng; TypeError lạ không mã → KHÔNG', L(loiUndici('terminated', 'UND_ERR_SOCKET')) && !L(new TypeError('x is not a function')));

  M.http = false;
  imLang();   // dòng [KET-NOI] của ca giao dịch vào nhật ký (dòng ✓ / ✗ in thẳng)
  M.treoTx = /thu_kc1_tx1/;
  t0 = Date.now();
  let tx = await D.beginTransaction();
  q = await coHanNgoai(tx.run("UPDATE pos_settings SET value = value WHERE key = 'thu_kc1_tx1'"));
  ms = Date.now() - t0;
  await tx.rollback();
  k('T5 câu ĐẦU trong giao dịch treo → lời GHI sau ≈ hạn ghi', q.loi?.code === 'KHO_MAT_KET_NOI' && q.loi.message === CAU_GHI && ms >= GHI && ms <= GHI + 300,
    q.treo ? 'TREO' : `${q.loi?.code} · ${ms} ms`);
  M.treoTx = /thu_kc1_tx2/;
  tx = await D.beginTransaction();
  await tx.run("UPDATE pos_settings SET value = value WHERE key = 'thu_kc1_tx_dau'");
  q = await coHanNgoai(tx.queryOne("SELECT 'thu_kc1_tx2' AS x"));
  await tx.rollback();
  k('T5 câu THỨ HAI trong giao dịch (kể cả SELECT) treo → lời GHI, không đọc lại', q.loi?.code === 'KHO_MAT_KET_NOI' && q.loi.message === CAU_GHI, q.treo ? 'TREO' : J(q.loi?.code || q.kq));
  M.treoTx = null; M.treoCommit = true;
  tx = await D.beginTransaction();
  await tx.run("UPDATE pos_settings SET value = value WHERE key = 'thu_kc1_cm'");
  q = await coHanNgoai(tx.commit());
  M.treoCommit = false;
  await tx.rollback();
  k('T6 COMMIT treo → lời GHI ("chưa biết đã ghi chưa")', q.loi?.code === 'KHO_MAT_KET_NOI' && q.loi.message === CAU_GHI, q.treo ? 'TREO' : J(q.loi?.code || 'xong'));

  M.http = true;
  datLai(() => 'treo');
  t0 = Date.now();
  q = await coHanNgoai(httpKho.execute("SELECT 'thu_kc1_tran' AS x"));
  ms = Date.now() - t0;
  k('T9 lời gọi kho NGOÀI query/run (client.execute trần — như tạo bảng / rollback) treo → kết thúc ở hạn GHI [600, 900] ms', !!q.loi && ms >= GHI && ms <= GHI + 300,
    q.treo ? 'TREO' : `${q.loi ? q.loi.name : 'ra kết quả'} · ${ms} ms`);
  // T12: luồng hrana có baton (như giao dịch Turso), câu thứ hai treo → huỷ → hrana gửi lệnh ĐÓNG luồng từ ngữ cảnh yêu cầu vừa huỷ;
  // lệnh đóng phải TỚI máy (Turso trả khoá ghi), không được mang lại tín hiệu đã huỷ.
  const hrana = require(require.resolve('@libsql/hrana-client', { paths: [MAY_CHU] }));
  const hc = hrana.openHttp(URL_GIA, KHOA_KHO, cfgDb.fetch);
  M.ham = async () => { const st = hc.openStream(); await st.query("SELECT 'thu_kc1_mo' AS x"); return st.query("SELECT 'thu_kc1_baton' AS x"); };
  imLang(); datLai((sql) => (/thu_kc1_baton/.test(sql) ? 'treo' : undefined));
  q = await coHanNgoai(D.query("SELECT 'thu_kc1_baton_ngoai' AS x"));
  await ngu(200);
  noiLai();
  M.ham = null;
  const dongLuong = S.gui.filter((x) => x.chiDong).length;
  k('T12 luồng có baton, câu treo bị huỷ → 503 lời ĐỌC và lệnh ĐÓNG luồng tới được máy (mỗi lần gửi một lệnh đóng: 2)', q.loi?.code === 'KHO_MAT_KET_NOI'
    && soGui(/thu_kc1_baton/) === 2 && dongLuong === 2, q.treo ? 'TREO' : `${q.loi?.code} · gửi ${soGui(/thu_kc1_baton/)} · lệnh đóng tới máy ${dongLuong}`);

  datLai();
  if (D.HAN_KHO) D.HAN_KHO.doc = 0;
  imLang();
  q = await coHanNgoai(D.query("SELECT 'thu_kc1_het' AS x"));
  noiLai();
  if (D.HAN_KHO) D.HAN_KHO.doc = DOC;
  k('T10 hết hạn TRƯỚC khi gửi (hạn đọc 0) → KHO_MAT_KET_NOI lời ĐỌC, không gửi câu', q.loi?.code === 'KHO_MAT_KET_NOI' && q.loi.message === CAU_DOC && soGui(/thu_kc1_het/) === 0,
    q.treo ? 'TREO' : `${q.loi?.code} · ${q.loi?.message} · ${soGui(/thu_kc1_het/)}`);
  imLang(); datLai((sql) => (/FROM kho_anh_phieu WHERE id/.test(sql) ? 'treo' : undefined));
  r = await coHanNgoai(goi(`/api/pos/kho/phieu/9002/anh/${idAnhPhieu}`));
  noiLai();
  k('T11 GET ảnh phiếu kho, kho không trả lời → 503 KHO_MAT_KET_NOI lời ĐỌC', r.kq?.status === 503 && r.kq.j.code === 'KHO_MAT_KET_NOI' && r.kq.j.error === CAU_DOC,
    r.treo ? 'TREO' : `${r.kq?.status} ${r.kq?.b.toString().slice(0, 120)}`);
  imLang(); datLai();
  r = await coHanNgoai(goi(`/api/pos/kho/phieu/9002/anh/${idAnhPhieu}`));
  noiLai();
  k('T11 (K5) ảnh phiếu 200 KB qua đường Turso → 200, đủ byte', r.kq?.status === 200 && bam(Buffer.from(r.kq.j.du_lieu || '', 'base64')) === bam(ANH), r.treo ? 'TREO' : `${r.kq?.status}`);

  // T13 (K4): MỖI catch đọc của kho/duong.js (loiMayChu) là một chỗ vá — kho treo mọi câu trừ câu đăng nhập / quyền → 503 lời ĐỌC
  for (const [ten, duong] of [['danh sách phiếu (doc)', '/api/pos/kho/phieu'], ['một phiếu', '/api/pos/kho/phieu/9002'],
    ['triển khai công thức', '/api/pos/kho/san-pham/1/trien-khai?so_phan=1'], ['thẻ nguyên liệu', '/api/pos/kho/nguyen-lieu/1/the']]) {
    imLang(); datLai((sql) => (/pos_users|pos_permissions/.test(sql) ? undefined : 'treo'));
    r = await coHanNgoai(goi(duong));
    noiLai();
    k(`T13 kho ${ten}: kho không trả lời → 503 KHO_MAT_KET_NOI lời ĐỌC`, r.kq?.status === 503 && r.kq.j.code === 'KHO_MAT_KET_NOI' && r.kq.j.error === CAU_DOC,
      r.treo ? 'TREO' : `${r.kq?.status} ${r.kq?.b.toString().slice(0, 120)}`);
  }

  // T14 (K4): route GHI cùng khuôn "catch → 500 cố định" trong products.js — câu ghi treo → 503 lời GHI, không gửi lại.
  // NHATKY-CAIDAT-1: câu ghi đi trong GIAO DỊCH cùng nhật ký Cài đặt → treo ở execute của giao dịch (đường ghi thật), đếm số lần câu đó được gửi.
  imLang(); datLai(); M.soTreo = 0; M.treoTx = /^UPDATE pos_products SET/;
  r = await coHanNgoai(goi('/api/pos/products/thong-tin', {}, { sx_product_type: 'tea', sx_product_id: 77, mo_ta: 'thử KHO-CHAM-1' }));
  M.treoTx = null;
  noiLai();
  k('T14 PUT /products/thong-tin, câu ghi (trong giao dịch) treo → 503 KHO_MAT_KET_NOI lời GHI, gửi 1 lần', r.kq?.status === 503 && r.kq.j.code === 'KHO_MAT_KET_NOI'
    && r.kq.j.error === CAU_GHI && M.soTreo === 1, r.treo ? 'TREO' : `${r.kq?.status} ${r.kq?.b.toString().slice(0, 120)} · ${M.soTreo}`);

  // T16: Turso trả trang 502 (chữ thường) ở lần 1 → fetchKho phải giữ MÃ trạng thái (SERVER_ERROR cause.status 502 = lỗi mạng KET-NOI-1) → đọc lại ra kết quả
  imLang(); datLai((sql, lan) => (/thu_kc1_502/.test(sql) && lan === 1 ? '502' : undefined));
  q = await coHanNgoai(D.query("SELECT 'thu_kc1_502' AS x"));
  noiLai();
  k('T16 kho trả 502 ở lần 1 → nhận là lỗi mạng (giữ mã trạng thái), đọc lại ra kết quả, gửi 2 lần', q.kq?.[0]?.x === 'thu_kc1_502' && soGui(/thu_kc1_502/) === 2,
    q.treo ? 'TREO' : `${q.loi?.code || ''} ${q.loi?.message || J(q.kq)} · ${soGui(/thu_kc1_502/)}`);
  // T15: khoá kho (Authorization) đi theo MỌI yêu cầu của client kho (fetchKho chuyển tiếp header) — máy giả không khoá trả 401 như Turso
  k('T15 mọi yêu cầu tới máy giả mang khoá kho (Authorization: Bearer); không yêu cầu nào bị 401', S.coKhoa > 0 && S.thieuKhoa === 0, `có khoá ${S.coKhoa} · thiếu ${S.thieuKhoa}`);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] Dòng [CHAM] có cỡ trả lời lớn nhất (byte)');
  imLang(); datLai();
  r = await coHanNgoai(goi('/api/pos/thu-cham'), 5000);
  await ngu(80);
  const cham = nhatKy.filter((x) => x.includes('[CHAM]'));
  noiLai();
  const mc = /^\[CHAM\] GET \/api\/pos\/thu-cham · \d+ ms · kho 2 câu \/ \d+ ms · ngoài \d+ ms · đang chờ 0 câu · trả lời lớn nhất (\d+) B$/.exec(cham[0] || '');
  const lon = Number(mc?.[1]);
  k('C1 yêu cầu 2,1 s có câu ảnh 200 KB rồi câu nhỏ → MỘT dòng [CHAM] "… · trả lời lớn nhất <n> B", n = cỡ câu LỚN (≥ 270.000, < 300.000)',
    r.kq?.status === 200 && cham.length === 1 && lon >= 270000 && lon < 300000, J(cham));
  k('C1 dòng [CHAM] không có SQL / dữ liệu', cham.length === 1 && !/SELECT|pos_anh_mon|nho/.test(cham[0]), J(cham));

  console.log(`\n${hong ? C.do : C.xanh}${C.dam}KHO-CHAM-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca${C.het}`);
  sv.close(); mayGia.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✖ Bài thử sập:', e.stack || e.message); process.exit(2); });
