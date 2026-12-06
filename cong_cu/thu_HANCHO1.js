#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ HAN-CHO-1 — không lời gọi nào chờ mãi: máy chủ → kho (database.js) và quầy → máy chủ (utils/api.js), màn không quay mãi.
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (S1–S6, S1c, S3r, S8b, S9, S9b, S9c, R1, R2, Q1–Q4, QG0–QG4, KQ7, T1, M1–M5, K7).   Chạy ở GỐC kho POS:   node cong_cu/thu_HANCHO1.js
 *
 *  Khuôn thu_DOISOATNHANH.js + thu_GIAO3.js: database.js + libsql THẬT trên kho TẠM (chỉ thay ketNoiKho — P8); @libsql/client bọc để mỗi
 *  client (cả client thay mới) đi qua luật thử: 'treo' = không bao giờ trả lời. "Đồng hồ giả" = rút hạn: HAN_KHO ÷20 (database.js xuất ra),
 *  phía quầy setTimeout ≥ 15 s ÷100 — không chờ thật 10 s. Màn thật gói esbuild cùng api.js THẬT, React thay bằng bộ chạy hook tối giản.
 *  Ca K* = luồng HỢP LỆ dài phải KHÔNG bị chặn (K5).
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
const LOI_CHAM = 'Kho dữ liệu trả lời quá lâu — thử lại sau';
const LOI_GHI = 'Mất kết nối máy chủ — chưa biết đã ghi chưa, xem lại trước khi bấm lại';
const HAN = { DOC_MS: 500, DOC_TONG_MS: 900, GHI_MS: 750, KHOI_DONG_MS: 1500, HTTP_THEM_MS: 250 };   // thật ÷20 (khởi động rút riêng)
const soGui = (mau, kieu) => G.gui.filter((x) => mau.test(x.sql) && (!kieu || x.kieu === kieu)).length;

async function main() {
  const db = require(path.join(GOC, 'server', 'database.js'));
  if (db.HAN_KHO) Object.assign(db.HAN_KHO, HAN);

  muc('[S6 · K3] Khởi động: câu tạo bảng treo → initDatabase ném trong hạn khởi động; câu chậm 2 × hạn đọc vẫn khởi động được');
  G.luat = (sql) => (/CREATE TABLE IF NOT EXISTS pos_settings\b/.test(sql) ? 'treo' : undefined);
  const s6 = await doi(db.initDatabase(), 4000);
  k('S6 initDatabase câu treo → ném (không treo mãi), ≤ hạn khởi động + 1 s', !!s6.loi && s6.ms <= HAN.KHOI_DONG_MS + 1000, mo(s6));
  G.luat = (sql) => (/CREATE TABLE IF NOT EXISTS pos_settings\b/.test(sql) || /^SELECT COUNT\(\*\) as count FROM pos_users$/.test(sql) ? 2 * HAN.DOC_MS : undefined);
  const k3 = await doi(db.initDatabase(), 20000);
  k('K3 khởi động có câu GHI và câu ĐỌC chậm 2 × hạn đọc (nâng cấp UPDATE cả bảng) → vẫn xong', !!k3.kq, mo(k3));
  G.luat = () => undefined;
  if (!k3.kq && !(await doi(db.initDatabase(), 20000)).kq) { ra(`${C.do}✗ không khởi động được kho thử — dừng${C.het}`); process.exit(1); }   // K3 đỏ: dựng lại kho không luật, chạy tiếp

  const datLai = (luat) => { G.luat = luat; G.gui = []; };
  const viecGd = async (khoa, cuoi) => {   // đúng khuôn route: run…, commit; lỗi → rollback rồi ném
    const tx = await db.beginTransaction();
    try {
      await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)', [khoa + '_1', 'a', '2026-12-06T10:00:00']);
      await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)', [khoa + '_2', 'b', '2026-12-06T10:00:00']);
      if (cuoi) await cuoi(tx);
      await tx.commit();
    } catch (e) { await tx.rollback(); throw e; }
  };
  const coDong = async (mau) => (await db.query('SELECT COUNT(*) AS n FROM pos_settings WHERE key LIKE ?', [mau]))[0].n;
  muc('[K1, K2, K5, K6] Luồng hợp lệ dài phải KHÔNG bị chặn (hạn theo TỪNG câu, không theo cả việc)');
  datLai((sql) => (/thu_hc1_k1/.test(sql) ? Math.round(0.6 * HAN.DOC_MS) : undefined));
  const k1 = await doi((async () => { for (let i = 0; i < 6; i++) await db.query(`SELECT 'thu_hc1_k1' AS x, ${i} AS i`); return true; })(), 8000);
  k('K1 sao lưu theo trang: 6 câu đọc liên tiếp, mỗi câu chậm 0,6 × hạn đọc (cả lượt > hạn cả câu) → xong, mỗi câu gửi 1 lần', !!k1.kq && soGui(/thu_hc1_k1/) === 6, `${mo(k1)} · ${soGui(/thu_hc1_k1/)}`);
  datLai((sql, kieu) => (kieu === 'tx' ? Math.round(0.6 * HAN.GHI_MS) : undefined));
  const k2 = await doi((async () => { const tx = await db.beginTransaction(); try { for (let i = 0; i < 4; i++) await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)', [`thu_hc1_k2_${i}`, 'v', '2026-12-06T10:00:00']); await tx.commit(); } catch (e) { await tx.rollback(); throw e; } return true; })(), 8000);
  datLai(() => undefined);
  k('K2 khôi phục: giao dịch 4 câu ghi, mỗi câu chậm 0,6 × hạn ghi (cả giao dịch > hạn ghi) → commit được, đủ 4 dòng', !!k2.kq && (await coDong('thu_hc1_k2%')) === 4, mo(k2));
  const anh = 'data:image/png;base64,' + crypto.randomBytes(200 * 1024).toString('base64');
  const k5 = await doi((async () => { await db.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)', ['thu_hc1_k5', anh, '2026-12-06T10:00:00']); return db.queryOne("SELECT value FROM pos_settings WHERE key = 'thu_hc1_k5'"); })());
  k('K5 ảnh 200 KB (ảnh món / ảnh App) ghi rồi đọc lại đủ', k5.kq?.value === anh, mo(k5));
  const k6 = await doi(Promise.all([viecGd('thu_hc1_k6a'), viecGd('thu_hc1_k6b')]), 6000);
  k('K6 hai giao dịch cùng lúc (hai quầy cùng bấm), không câu nào chậm → cả hai ghi đủ', !!k6.kq && (await coDong('thu_hc1_k6%')) === 4, mo(k6));

  muc('[S1–S5] Câu đọc / ghi / giao dịch treo');
  datLai((sql) => (/thu_hc1_s1/.test(sql) ? 'treo' : undefined));
  const s1 = await doi(db.query("SELECT value FROM pos_settings WHERE key = 'thu_hc1_s1'"));
  k('S1 câu ĐỌC treo → 503 KHO_QUA_HAN, lời "Kho dữ liệu trả lời quá lâu", trong ≤ hạn cả câu + 0,4 s, đọc lại (≥ 2 lần gửi)',
    s1.loi?.code === 'KHO_QUA_HAN' && s1.loi.status === 503 && s1.loi.message === LOI_CHAM && s1.ms <= HAN.DOC_TONG_MS + 400 && soGui(/thu_hc1_s1/) >= 2, `${mo(s1)} · ${soGui(/thu_hc1_s1/)} lần gửi`);
  datLai((sql) => (/thu_hc1_s1c/.test(sql) ? 'treo' : undefined));
  globalThis.setTimeout = (fn, ms, ...a) => setTimeoutGoc(fn, ms === (db.CHO_DOC_MS || [])[0] ? ms + 400 : ms, ...a);   // đồng hồ trễ: chờ đọc lại xong thì đã quá mốc
  const s1c = await doi(db.query("SELECT value FROM pos_settings WHERE key = 'thu_hc1_s1c'"));
  globalThis.setTimeout = setTimeoutGoc;
  k('S1c hết mốc TRƯỚC lần đọc lại (đồng hồ trễ) → vẫn 503 KHO_QUA_HAN lời "quá lâu" (không lỗi thô → 500)',
    s1c.loi?.code === 'KHO_QUA_HAN' && s1c.loi.status === 503 && s1c.loi.message === LOI_CHAM, mo(s1c));
  datLai((sql) => (/thu_hc1_s2/.test(sql) ? 'treo' : undefined));
  const s2 = await doi(db.run("UPDATE pos_settings SET value = 'x' WHERE key = 'thu_hc1_s2'"));
  k('S2 run() GHI treo → 503 KHO_MAT_KET_NOI lời "chưa biết đã ghi", ≤ hạn ghi + 0,4 s, gửi ĐÚNG 1 lần (không tự gửi lại — K7)',
    s2.loi?.code === 'KHO_MAT_KET_NOI' && s2.loi.status === 503 && s2.loi.message === LOI_GHI && s2.ms <= HAN.GHI_MS + 400 && soGui(/thu_hc1_s2/) === 1, `${mo(s2)} · ${soGui(/thu_hc1_s2/)} lần gửi`);
  datLai((sql) => (/thu_hc1_s2b/.test(sql) ? 'treo' : undefined));
  const s2b = await doi(db.query("UPDATE pos_settings SET value = 'x' WHERE key = 'thu_hc1_s2b' RETURNING key"));
  k('S2b câu GHI đi qua query() treo → KHO_MAT_KET_NOI lời "chưa biết đã ghi" (không phải KHO_QUA_HAN), gửi 1 lần',
    s2b.loi?.code === 'KHO_MAT_KET_NOI' && s2b.loi.message === LOI_GHI && soGui(/thu_hc1_s2b/) === 1, `${mo(s2b)} · ${soGui(/thu_hc1_s2b/)} lần gửi`);

  datLai((sql, kieu) => (kieu === 'tx' && G.gui.filter((x) => x.kieu === 'tx').length === 2 ? 'treo' : undefined));   // câu thứ 2 của giao dịch treo
  const s3 = await doi(viecGd('thu_hc1_s3'));
  k('S3 câu thứ 2 trong giao dịch treo → route trả lỗi KHO_MAT_KET_NOI "chưa biết đã ghi" (rollback không treo theo), ≤ hạn ghi + 0,6 s',
    s3.loi?.code === 'KHO_MAT_KET_NOI' && s3.loi.message === LOI_GHI && s3.ms <= HAN.GHI_MS + 600, mo(s3));
  datLai(() => undefined);
  const s3n = await doi(coDong('thu_hc1_s3%'));
  k('S3 giao dịch bị đóng → kho KHÔNG có dòng nào của nó (câu 1 đã chạy cũng bị huỷ)', s3n.kq === 0, mo(s3n) + ' · ' + J(s3n.kq));
  const s5 = await doi(viecGd('thu_hc1_s5'), 6000);
  const s5n = await coDong('thu_hc1_s5%');
  k('S5 hai người cùng bấm: giao dịch ngay sau giao dịch bị đóng vẫn ghi được (khoá ghi đã nhả)', !s5.loi && !s5.treo && s5n === 2, `${mo(s5)} · ${s5n} dòng`);
  datLai((sql, kieu) => (kieu === 'rollback' ? 'treo' : undefined));   // câu lỗi THƯỜNG (bảng không có) rồi ROLLBACK không trả lời
  const s3r = await doi(viecGd('thu_hc1_s3r', (tx) => tx.run('INSERT INTO bang_khong_co_hc1 (x) VALUES (1)')));
  datLai(() => undefined);
  const s3rn = await doi(viecGd('thu_hc1_s3r_sau'), 3000);
  k('S3r câu lỗi thường rồi ROLLBACK treo → route vẫn nhận lỗi gốc trong ≤ hạn ghi + 0,6 s, giao dịch sau ghi được (khoá nhả)',
    !!s3r.loi && !s3r.treo && /bang_khong_co_hc1/.test(s3r.loi.message) && s3r.ms <= HAN.GHI_MS + 600 && !s3rn.loi && !s3rn.treo, `${mo(s3r)} · sau: ${mo(s3rn)}`);
  datLai((sql, kieu) => (kieu === 'commit' ? 'treo' : undefined));
  const s4 = await doi(viecGd('thu_hc1_s4'));
  k('S4 commit treo → KHO_MAT_KET_NOI "chưa biết đã ghi", ≤ hạn ghi + 0,6 s, commit gửi ĐÚNG 1 lần', s4.loi?.code === 'KHO_MAT_KET_NOI' && s4.loi.message === LOI_GHI
    && s4.ms <= HAN.GHI_MS + 600 && soGui(/^COMMIT$/, 'commit') === 1, `${mo(s4)} · commit ${soGui(/^COMMIT$/, 'commit')} lần`);
  datLai(() => undefined);

  muc('[S9] Tầng 2: fetch riêng của client Turso huỷ THẬT yêu cầu HTTP treo');
  let soDong = 0;
  const svTreo = http.createServer((req) => { req.socket.on('close', () => { soDong++; }); });
  await new Promise((ok) => svTreo.listen(0, '127.0.0.1', ok));
  const s9 = typeof db.fetchKho === 'function' ? await doi(db.fetchKho(`http://127.0.0.1:${svTreo.address().port}/v2/pipeline`, { method: 'POST', body: '{}' })) : { treo: true, ms: 0 };
  await ngu(100);
  k('S9 fetchKho tới máy chủ treo → ném trong ≤ hạn ghi + hạn thêm HTTP + 0,5 s, ổ cắm bị đóng', !!s9.loi && s9.ms <= HAN.GHI_MS + HAN.HTTP_THEM_MS + 500 && soDong >= 1,
    typeof db.fetchKho !== 'function' ? 'chưa có fetchKho' : `${mo(s9)} · đóng ${soDong}`);
  svTreo.close();
  const svThan = http.createServer((req, res) => { req.resume(); res.writeHead(200, { 'Content-Type': 'application/json' }); res.write('{"a":'); });
  await new Promise((ok) => svThan.listen(0, '127.0.0.1', ok));
  const s9b = typeof db.fetchKho === 'function' ? await doi(db.fetchKho(`http://127.0.0.1:${svThan.address().port}/v2/pipeline`, { method: 'POST', body: '{}' }).then((r) => r.text())) : { treo: true, ms: 0 };
  k('S9b fetchKho: máy chủ trả dòng đầu rồi treo giữa THÂN → vẫn ném trong ≤ hạn ghi + hạn thêm HTTP + 0,5 s (hạn phủ cả lúc đọc thân)',
    !!s9b.loi && s9b.ms <= HAN.GHI_MS + HAN.HTTP_THEM_MS + 500, typeof db.fetchKho !== 'function' ? 'chưa có fetchKho' : mo(s9b));
  svThan.close();
  k('S9c client Turso THẬT (initDatabase) dùng fetchKho — không phải fetch mặc định không hạn', !!G.cauHinh && typeof db.fetchKho === 'function' && G.cauHinh.fetch === db.fetchKho,
    G.cauHinh ? 'fetch: ' + (G.cauHinh.fetch ? G.cauHinh.fetch.name || 'hàm khác' : 'không có') : 'chưa tạo client');

  muc('[R1 · S8] Route thật: GET /api/pos/settings/:key kho treo → 503 KHO_QUA_HAN; [CHAM]');
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const app = express();
  app.use(express.json());
  app.use('/api', db.doYeuCau);
  app.use('/api/pos', db.mocLoiKho);
  app.use('/api/pos/settings', require(path.join(GOC, 'server', 'routes', 'settings.js')));
  app.use('/api/pos/backup', require(path.join(GOC, 'server', 'routes', 'backup.js')));   // K8
  app.get('/api/pos/thu-hc1-r2', async (req, res, next) => { try { res.json(await db.query("SELECT 'thu_hc1_r2' AS x")); } catch (e) { next(e); } });   // khuôn route ném lỗi cho bộ bắt chung (auth.js, index.js)
  app.use((err, req, res, next) => { if (db.traLoiKho(res, err)) return; res.status(500).json({ error: 'x' }); });   // khuôn index.js
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const cong = sv.address().port;
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tk = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET);
  const goi = (duong) => new Promise((xong, hong_) => http.get({ host: '127.0.0.1', port: cong, path: duong, headers: { Authorization: 'Bearer ' + tk } }, (res) => {
    let t = ''; res.on('data', (c) => { t += c; }); res.on('end', () => { try { xong({ status: res.statusCode, than: JSON.parse(t) }); } catch (e) { hong_(e); } });
  }).on('error', hong_));
  datLai((sql) => (/WHERE key = \?/.test(sql) && /pos_settings/.test(sql) ? 'treo' : undefined));
  const r1 = await doi(goi('/api/pos/settings/thu_hc1_r1'));
  k('R1 kho treo → máy chủ TRẢ LỜI 503 { code: KHO_QUA_HAN, error: "Kho dữ liệu trả lời quá lâu…" } trong ≤ hạn cả câu + 0,6 s',
    r1.kq?.status === 503 && r1.kq.than.code === 'KHO_QUA_HAN' && r1.kq.than.error === LOI_CHAM && r1.ms <= HAN.DOC_TONG_MS + 600, r1.treo ? mo(r1) : J(r1.kq) + ' ' + r1.ms + ' ms');
  datLai((sql) => (/thu_hc1_r2/.test(sql) ? 'treo' : undefined));
  const r2 = await doi(goi('/api/pos/thu-hc1-r2'));
  k('R2 lỗi quá hạn đi tới bộ bắt lỗi chung (traLoiKho — auth.js / index.js) → 503 { code: KHO_QUA_HAN, error: "Kho dữ liệu trả lời quá lâu…" }',
    r2.kq?.status === 503 && r2.kq.than.code === 'KHO_QUA_HAN' && r2.kq.than.error === LOI_CHAM, r2.treo ? mo(r2) : J(r2.kq));
  datLai((sql) => (/WHERE key = \?/.test(sql) && /pos_settings/.test(sql) ? 'treo' : undefined));
  if (db.HAN_KHO) Object.assign(db.HAN_KHO, { DOC_MS: 1300, DOC_TONG_MS: 2300 });
  nhatKy.length = 0;
  const s8 = await doi(goi('/api/pos/settings/thu_hc1_s8'), 5000);
  await ngu(100);
  if (db.HAN_KHO) Object.assign(db.HAN_KHO, HAN);
  k('S8 yêu cầu quá hạn (> 2 s) in đúng MỘT dòng [CHAM] khi trả lời', s8.kq?.status === 503 && nhatKy.filter((l) => l.startsWith('[CHAM]')).length === 1, mo(s8) + ' · ' + J(nhatKy.filter((l) => l.startsWith('[CHAM]'))));
  const cham8 = nhatKy.find((l) => l.startsWith('[CHAM]')) || '';
  const treo8 = soGui(/WHERE key = \?/);   // mỗi lần gửi câu đọc (lần đầu + đọc lại) đều treo ở kho tới khi trả 503
  k('S8b dòng [CHAM] của yêu cầu trả 503 vì câu kho treo: "đang chờ <số lần gửi còn treo> câu" (đếm theo lời gọi gốc, không theo hạn)',
    treo8 >= 2 && cham8.endsWith(` · đang chờ ${treo8} câu`), `${treo8} lần gửi · ${J(cham8)}`);

  // [K8] A6 theo ĐƯỜNG THẬT (soát lần 3): xuất toàn bộ /export-all (cùng hàm dungTepSaoLuu với cửa đêm /tu-dong) và khôi phục /restore từ tệp đó
  muc('[K8] Route thật: xuất toàn bộ + khôi phục khi từng câu chậm (cả lượt > hạn) → phải KHÔNG bị chặn');
  const goiTep = (duong, them = {}) => fetch(`http://127.0.0.1:${cong}${duong}`, { ...them, headers: { Authorization: 'Bearer ' + tk } })
    .then(async (r) => ({ status: r.status, kieu: r.headers.get('content-type') || '', buf: Buffer.from(await r.arrayBuffer()) }));
  try {   // kho còn khoá (đột biến giao dịch không đóng) → ca K8 ĐỎ, bài không sập
  await db.run("DELETE FROM pos_settings WHERE key = 'thu_hc1_k5'");   // ảnh 200 KB của K5 vượt ô Excel 32.767 ký tự → /export-all 500 (Phát hiện, ngoài Phạm vi)
  const BANG_CHAM = /^\s*SELECT[\s\S]*FROM (pos_settings|pos_products|pos_customers|pos_users)\b/i;
  datLai((sql) => (BANG_CHAM.test(sql) ? Math.round(0.6 * HAN.DOC_MS) : undefined));
  const k8a = await doi(goiTep('/api/pos/backup/export-all'), 15000);
  const camK8a = soGui(BANG_CHAM);
  k('K8a GET /export-all: ≥ 4 câu đọc, mỗi câu chậm 0,6 × hạn đọc (cả lượt > hạn cả câu) → 200 tệp xlsx',
    k8a.kq?.status === 200 && /spreadsheetml/.test(k8a.kq.kieu) && k8a.kq.buf.subarray(0, 2).toString() === 'PK' && camK8a >= 4 && k8a.ms > HAN.DOC_TONG_MS,
    k8a.treo ? mo(k8a) : `${k8a.kq?.status} ${k8a.kq?.kieu} · ${camK8a} câu chậm · ${k8a.ms} ms ${J(nhatKy.filter((l) => /LOI/.test(l)).slice(-1))}`);
  if (k8a.kq?.status === 200) {
    const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
    const wb = XLSX.read(k8a.kq.buf, { type: 'buffer' });
    const tep = XLSX.utils.book_new();
    for (const s of ['Cài đặt', '_Metadata']) if (wb.Sheets[s]) XLSX.utils.book_append_sheet(tep, wb.Sheets[s], s);
    const truoc = await coDong('%');
    let chamGhi = 0;
    datLai((sql, kieu) => (kieu === 'tx' && /pos_settings/.test(sql) && chamGhi++ < 4 ? Math.round(0.6 * HAN.GHI_MS) : undefined));
    const fd = new FormData();
    fd.append('file', new Blob([XLSX.write(tep, { type: 'buffer', bookType: 'xlsx' })]), 'sao_luu.xlsx');
    const k8b = await doi(goiTep('/api/pos/backup/restore', { method: 'POST', body: fd }), 15000);
    const than = k8b.kq ? (() => { try { return JSON.parse(k8b.kq.buf.toString()); } catch { return {}; } })() : {};
    datLai(() => undefined);
    const sau = await coDong('%');
    k('K8b POST /restore (một giao dịch, 4 câu ghi chậm 0,6 × hạn ghi — cả giao dịch > hạn ghi) → 200 khôi phục xong, số dòng Cài đặt giữ nguyên',
      k8b.kq?.status === 200 && than.success === true && chamGhi >= 4 && k8b.ms > HAN.GHI_MS && sau === truoc,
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
    if (u.pathname.endsWith('/cham503')) return tra(503, { error: LOI_CHAM, code: 'KHO_QUA_HAN' });   // máy chủ cắt câu kho ở 18 s, TRƯỚC hạn 20 s của quầy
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
  for (const code of ['QUA_HAN', 'KHO_QUA_HAN']) {
    const t1 = await T.xuLyThuHong({ loi: { code }, phienId: null, hoi: async () => null, huy: async () => null });
    k(`T1 tạo phiên hỏng vì ${code} → bao_chua_biet (không phải bao_loi)`, t1.viec === 'bao_chua_biet', J(t1));
  }
  k('T1b chưa biết đã ghi KHÔNG lan sang lỗi nghiệp vụ: 400 HET_HANG → bao_loi', (await T.xuLyThuHong({ loi: { code: 'HET_HANG', status: 400 }, phienId: null })).viec === 'bao_loi');

  muc('[M1–M5] Màn: máy chủ treo → "Máy chủ chậm — bấm Thử lại", bấm lại gọi lại (không quay mãi)');
  const M = khungManHinh();
  const thuMan = async (ten, rel, props, duong, moTruoc, tenRieng) => {
    soYc = {};
    const Goc = await M.nap(rel, props, tenRieng);
    const man = M.dung(Goc);
    if (moTruoc) { await man.doi(() => !!man.nut(moTruoc), 1000); man.nut(moTruoc)?.props.onClick(M.ev()); }
    const hien = await man.doi(() => /Máy chủ chậm/.test(man.toan()) && !!man.nut('Thử lại'), 2500);
    k(`${ten} sau hạn: hiện "Máy chủ chậm" + nút "Thử lại", hết chữ "Đang tải"`, hien && !/Đang tải/.test(man.toan()), man.toan().slice(0, 160));
    if (!hien) return;
    const truoc = soYc[duong] || 0;
    man.nut('Thử lại').props.onClick(M.ev());
    const goiLai = await man.doi(() => (soYc[duong] || 0) > truoc, 1500);
    k(`${ten} bấm "Thử lại" → gửi lại ${duong}`, goiLai, `${truoc} → ${soYc[duong] || 0}`);
  };
  for (const [kieu, dich] of [['', 'treo'], [' · máy chủ trả 503 KHO_QUA_HAN', 'cham503']]) {   // quầy tự hết hạn · máy chủ hết hạn trước quầy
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
    'react-router-dom': 'module.exports = { useSearchParams: () => [new URLSearchParams(globalThis.__HC1_TIM || ""), () => {}], Link: () => null, useNavigate: () => () => {} };',   // Settings ?the=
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
