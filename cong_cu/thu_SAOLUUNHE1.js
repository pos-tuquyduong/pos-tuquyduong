#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ SAOLUU-NHE-1 — tệp sao lưu nén ghi dần, ảnh gửi dần tấm mới, khôi phục đọc cả hai dạng tệp, báo khi sao lưu trễ
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_SAOLUUNHE1.js [--goc <thư mục có server/ + client/src/ (bản sao đột biến)>]
 *  [M] gọi thẳng module trên kho tạm · [C] máy chủ THẬT (server/index.js) trên kho tạm. Chép vào máy TRỐNG (số dòng, tiền khớp từng ô) nằm ở
 *  thu_KHOIPHUC1_dien_tap.js — chạy cả tệp Excel lẫn tệp nén. Tệp nén đọc bằng bộ đọc RIÊNG của bài này, không dùng docTep đang thử.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { spawn } = require('child_process');

const GOC = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC_THU = iG > 0 ? path.resolve(process.argv[iG + 1]) : GOC;
const SV = path.join(GOC_THU, 'server');
const CUA = '/api/pos/backup/tu-dong';
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_saoluunhe1_'));
process.env.JWT_SECRET = 'thu_saoluunhe1_' + crypto.randomBytes(8).toString('hex');
process.env.TMPDIR = THU_MUC;   // tệp tạm của module (cả trong máy chủ con) nằm ở đây → đếm được tệp sót
const nm = (m) => require(path.join(GOC, 'node_modules', m));
const jwt = nm('jsonwebtoken');
const bcrypt = nm('bcryptjs');
const XLSX = nm('xlsx');
const { createClient } = nm('@libsql/client');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 400) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doan = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten} — sập`, false, e.stack ? e.stack.split('\n').slice(0, 3).join(' ') : e); } };
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const moTa = (r) => `HTTP ${r?.status}${r?.j?.code ? ' · ' + r.j.code : ''}${r?.j?.error ? ' · ' + r.j.error : ''}`;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const js = JSON.stringify;
const soTam = () => fs.readdirSync(THU_MUC).filter((f) => f.startsWith('tqd_sao_luu_')).length;

/** Trọng tài: đọc tệp nén theo đúng mô tả dạng tệp. → { dau, trang: { <trang>: { bang, cot, dong: [object] } }, thuTu, cuoi } */
function docNen(buf) {
  const ds = zlib.gunzipSync(buf).toString('utf8').trimEnd().split('\n').map((s) => JSON.parse(s));
  const ra = { dau: ds[0], trang: {}, thuTu: [], cuoi: ds[ds.length - 1], soDong: 0 };
  let t = null;
  for (const d of ds.slice(1, -1)) {
    if (Array.isArray(d)) { t.dong.push(Object.fromEntries(t.cot.map((c, i) => [c, d[i]]))); ra.soDong++; } else { t = { bang: d.bang, cot: d.cot, dong: [] }; ra.trang[d.trang] = t; ra.thuTu.push(d.trang); }
  }
  return ra;
}
const nenTay = (dong) => zlib.gzipSync(dong.map((d) => js(d)).join('\n') + '\n');
const DAU = { dinh_dang: 'tqd-sao-luu', ban: 1, loai: 'toan_bo', backup_date: '2026-12-29T03:00:00', system: 'POS', version: '1.0', tables: 'pos_settings' };

function goiTho(cong, method, duong, { headers = {}, body } = {}) {
  return new Promise((ok, loi) => {
    const buf = body === undefined ? null : Buffer.isBuffer(body) ? body : Buffer.from(js(body));
    const h = { ...headers };
    if (buf) { h['Content-Length'] = buf.length; if (!h['Content-Type']) h['Content-Type'] = 'application/json'; }
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers: h }, (res) => {
      const ph = [];
      res.on('data', (d) => ph.push(d));
      res.on('end', () => { const b = Buffer.concat(ph); let j = null; try { j = JSON.parse(b.toString('utf8')); } catch { /* không phải JSON */ } ok({ status: res.statusCode, h: res.headers, b, j: j && typeof j === 'object' ? j : {} }); });
    });
    yc.on('error', loi);
    if (buf) yc.write(buf);
    yc.end();
  });
}
const congTrong = () => new Promise((ok, loi) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); s.on('error', loi); });
function multipart(ten, buf, them = {}) {
  const r = '----sl' + crypto.randomBytes(8).toString('hex');
  const o = Object.entries(them).map(([n, v]) => `--${r}\r\nContent-Disposition: form-data; name="${n}"\r\n\r\n${v}\r\n`).join('');
  return { body: Buffer.concat([Buffer.from(`${o}--${r}\r\nContent-Disposition: form-data; name="file"; filename="${ten}"\r\nContent-Type: application/octet-stream\r\n\r\n`), buf, Buffer.from(`\r\n--${r}--\r\n`)]), type: 'multipart/form-data; boundary=' + r };
}
async function moMay() {
  const cong = await congTrong(), fileKho = path.join(THU_MUC, 'kho.db');
  const con = spawn(process.execPath, [path.join(SV, 'index.js')], { cwd: THU_MUC, stdio: ['ignore', 'pipe', 'pipe'],
    env: { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: THU_MUC, PORT: String(cong), JWT_SECRET: process.env.JWT_SECRET, TURSO_DATABASE_URL: 'file:' + fileKho, NODE_ENV: 'production' } });
  let log = '';
  for (const s of [con.stdout, con.stderr]) s.on('data', (d) => { log = (log + d).slice(-300000); });
  process.on('exit', () => { try { con.kill(); } catch { /* đã thoát */ } });
  const han = Date.now() + 60000;
  for (;;) {
    if (con.exitCode !== null) throw new Error('máy thoát sớm: ' + log.slice(-400));
    try { if ((await goiTho(cong, 'GET', '/api/pos/health')).status === 200) break; } catch { /* chưa nghe */ }
    if (Date.now() > han) throw new Error('máy không lên trong 60 s: ' + log.slice(-400));
    await new Promise((r) => setTimeout(r, 200));
  }
  const db = createClient({ url: 'file:' + fileKho });
  await db.execute('PRAGMA busy_timeout = 5000');
  await db.execute('PRAGMA journal_mode = WAL');   // kho file: người đọc không bị người ghi khoá (Turso vốn vậy) — ca V1 nạp ví trong lúc máy đang đọc
  const q = async (sql, a = []) => (await db.execute({ sql, args: a })).rows.map((r) => ({ ...r }));
  const lo = (ds) => db.batch(ds, 'write');
  let ipDem = 10;
  const ipMoi = () => `10.8.${Math.floor(++ipDem / 200)}.${ipDem % 200 + 1}`;
  const goi = (method, duong, { ve, body, ip = ipMoi(), headers = {} } = {}) => goiTho(cong, method, duong, { body, headers: { ...headers, 'cf-connecting-ip': ip, ...(ve ? { Authorization: 'Bearer ' + ve } : {}) } });
  const id = Number((await q("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1"))[0].id);
  return { q, lo, cong, goi, ipMoi, vePos: jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' }), log: () => log };
}

// ═══ M · module trên kho tạm ═══
async function phanModule() {
  const N = require(path.join(SV, 'utils', 'saoLuuNen.js'));
  const db = createClient({ url: 'file:' + path.join(THU_MUC, 'm.db') });
  const cau = [];
  const q = async (sql, a = []) => { const r = (await db.execute({ sql, args: a })).rows.map((x) => ({ ...x })); cau.push({ sql, n: r.length, co: js(r).length }); return r; };
  const gom = async (g) => { const ra = []; for await (const t of g) ra.push(...t); return ra; };
  muc('[M] Đọc theo mốc, ghi tệp, đọc lại');
  await q('CREATE TABLE a (id INTEGER PRIMARY KEY, ten TEXT, bi_mat TEXT)');
  await q('CREATE TABLE b (id INTEGER PRIMARY KEY, a_id INTEGER)');
  await q('CREATE TABLE chu (key TEXT PRIMARY KEY, value TEXT)');
  await q("WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM s WHERE i < 1003) INSERT INTO a SELECT i * 3, 'món ' || i, 'x' FROM s");
  await q('INSERT INTO b SELECT id, id FROM a LIMIT 5');
  await q("INSERT INTO chu VALUES ('k1', 'v1'), ('k2', 'v2')");
  const A = { name: 'a', key: 'id', boCot: ['bi_mat'] }, B = { name: 'b', key: 'id' }, CH = { name: 'chu', key: 'key' };
  await doan('M', async () => {
    cau.length = 0;
    const da = await gom(N.docTheoMoc(q, A));
    k('M1 đọc đủ 1.003 dòng (mã thưa), đúng thứ tự, không lặp; cột bỏ + cột mốc không ra ngoài', da.length === 1003 && da.every((d, i) => Number(d.id) === (i + 1) * 3 && js(Object.keys(d)) === '["id","ten"]'), `${da.length} ${js(da[0])}`);
    k('M2 không câu nào dùng OFFSET; kho quét đúng số dòng đọc ra (không tăng bình phương); trang nhẹ thì đọc dày lên', cau.every((c) => !/OFFSET/i.test(c.sql)) && cau.filter((c) => !/pragma_table_info/.test(c.sql)).reduce((s, c) => s + c.n, 0) === 1003 && cau.length < 20, `${cau.length} câu`);
    k('M3 bảng có đúng số dòng bằng một lần đọc (5) và bảng trống', (await gom(N.docTheoMoc(q, B))).length === 5 && (await gom(N.docTheoMoc(q, B, { b: null }))).length === 0);
    await q('CREATE TABLE nang (id INTEGER PRIMARY KEY, anh TEXT)');
    await q("WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM s WHERE i < 60) INSERT INTO nang SELECT i, CASE WHEN i > 20 THEN hex(zeroblob(100000)) ELSE '' END FROM s");
    cau.length = 0;
    const dn = await gom(N.docTheoMoc(q, { name: 'nang', key: 'id' }));
    k('M4 gặp dòng nặng (ảnh 200 KB) thì đọc ít lại: đủ 60 dòng, hết đoạn đầu không câu trả lời nào quá 4 MB, các câu cuối ≤ 2 MB', dn.length === 60 && Math.max(...cau.map((c) => c.co)) < 5 * 1024 * 1024 && cau.slice(-3).every((c) => c.co <= 2 * 1024 * 1024), cau.map((c) => `${c.n}:${Math.round(c.co / 1024)}K`).join(' '));
    await q('CREATE TABLE bien_lai (id INTEGER PRIMARY KEY, tien INTEGER, anh BLOB)');
    await q('WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM s WHERE i < 50) INSERT INTO bien_lai SELECT i, i, zeroblob(100000) FROM s');
    cau.length = 0;
    const bl = await gom(N.docTheoMoc(q, { name: 'bien_lai', key: 'id', boCot: ['anh'] }));
    k('M4b cột bỏ (ảnh biên lai) không bị kéo khỏi kho: câu đọc không nhắc tới nó, đủ 50 dòng', bl.length === 50 && js(Object.keys(bl[0])) === '["id","tien"]' && cau.every((c) => /pragma_table_info/.test(c.sql) || !/\*|anh/.test(c.sql)), cau.map((c) => c.sql).slice(0, 2).join(' | '));
    // đơn chen giữa: chụp mốc → đọc a → bán thêm (a + b) → đọc b: dòng con của đơn mới KHÔNG được ra tệp
    const moc = await N.mocCuoi(q, [A, B, CH]);
    const a1 = await gom(N.docTheoMoc(q, A, moc));
    await q("INSERT INTO a VALUES (9001, 'chen', 'x')"); await q('INSERT INTO b VALUES (9001, 9001)');
    const b1 = await gom(N.docTheoMoc(q, B, moc));
    k('M5 đơn bán chen giữa lúc đọc: dòng con của nó không ra tệp (không mồ côi)', a1.length === 1003 && b1.length === 5 && !b1.some((d) => Number(d.a_id) === 9001), js(b1.slice(-1)));
    await q("INSERT OR REPLACE INTO chu VALUES ('k1', 'moi')");   // REPLACE đổi rowid của bảng khoá chữ
    const c1 = await gom(N.docTheoMoc(q, CH, moc));
    k('M6 bảng khoá chữ bị ghi REPLACE giữa chừng: dòng đó KHÔNG mất khỏi tệp', c1.length === 2 && c1.some((d) => d.key === 'k1' && d.value === 'moi'), js(c1));

    const t = await N.ghiTep('toan_bo', { backup_date: 'x' }, [{ trang: 'Trang A', bang: 'a', dong: N.docTheoMoc(q, A, moc) }, { trang: 'Trống', bang: 'z', dong: N.docTheoMoc(q, B, { b: null }) }]);
    const buf = fs.readFileSync(t.tep), n = docNen(buf);
    k('M7 tệp ghi ra: đúng dạng, cỡ + SHA-256 + số dòng khớp tệp thật, chỉ chủ máy đọc được (0600)', n.dau.dinh_dang === 'tqd-sao-luu' && n.dau.loai === 'toan_bo' && n.trang['Trang A'].dong.length === 1003 && n.trang['Trống'].dong.length === 0 && t.co === buf.length && t.sha256 === sha(buf)
      && t.dong === 1003 && n.cuoi.het === true && n.cuoi.dong === 1003 && (fs.statSync(t.tep).mode & 0o777) === 0o600, js(n.cuoi));
    fs.rmSync(t.tep);
    const truoc = soTam();
    const l1 = await N.ghiTep('x', {}, [{ trang: 'T', bang: 't', dong: (async function* () { yield [{ a: 1 }]; throw new Error('kho đứt'); }()) }]).then(() => 'qua', (e) => e.message);
    const l2 = await N.ghiTep('x', {}, [{ trang: 'T', bang: 't', dong: (async function* () { yield [{ a: new ArrayBuffer(3) }]; }()) }]).then(() => 'qua', (e) => e.message);
    k('M8 kho đứt giữa chừng → ném, không để sót tệp tạm; cột nhị phân → ném (không ghi {} im lặng)', l1 === 'kho đứt' && /nhị phân/.test(l2) && soTam() === truoc, `${l1} | ${l2} | sót ${soTam() - truoc}`);

    const wb = N.docTep(buf);
    k('M9 đọc lại: trang, dòng, thông tin tệp như sổ Excel; __rowNum__ đếm như Excel (dòng dữ liệu đầu = dòng 2)', js(wb.SheetNames) === js(['Trang A', 'Trống', '_Metadata']) && js(wb.Sheets['Trang A'].dongSan) === js(da) && wb.Sheets['Trang A'].dongSan[0].__rowNum__ + 1 === 2
      && wb.Sheets._Metadata.dongSan[0].backup_date === 'x' && wb.loai === 'toan_bo');
    const thu = (b) => { try { N.docTep(b); return 'nhận'; } catch (e) { return e.code; } };
    const dong = zlib.gunzipSync(buf).toString().trimEnd().split('\n').map((s) => JSON.parse(s));
    k('M10 tệp hỏng đều bị từ chối TEP_SAO_LUU_HONG: đứt đuôi nén · thiếu dòng cuối · mất một dòng giữa · dòng lệch cột · còn dòng sau dòng cuối · định dạng lạ · loại lạ · bản mới hơn · hai trang trùng tên',
      [buf.subarray(0, buf.length - 20), nenTay(dong.slice(0, -1)), nenTay([...dong.slice(0, 5), ...dong.slice(6)]), nenTay([DAU, { trang: 'T', bang: 't', cot: ['a', 'b'] }, [1], { het: true, dong: 1 }]),
        nenTay([DAU, { het: true, dong: 0 }, { trang: 'T', bang: 't', cot: [] }]), nenTay([{ khac: 1 }, { het: true, dong: 0 }]), nenTay([{ ...DAU, ban: 2 }, { het: true, dong: 0 }]), nenTay([{ ...DAU, loai: 'khac' }, { het: true, dong: 0 }]),
        nenTay([DAU, { trang: 'T', bang: 't', cot: [] }, { trang: 'T', bang: 't', cot: [] }, { het: true, dong: 0 }]), zlib.gzipSync('chữ thường')].every((b) => thu(b) === 'TEP_SAO_LUU_HONG')
      && thu(nenTay([DAU, { het: true, dong: 0 }])) === 'nhận');
  });

  await doan('D', async () => {
    const f1 = path.join(THU_MUC, 'tqd_sao_luu_999999999_x.gz'), f2 = path.join(THU_MUC, `tqd_sao_luu_${process.ppid}_x.gz`), chay = (tmp) => require('child_process').spawnSync(process.execPath, ['-e', `require(${js(path.join(SV, 'utils', 'saoLuuNen.js'))})`], { env: { ...process.env, TMPDIR: tmp }, encoding: 'utf8' });
    fs.writeFileSync(f1, 'x'); fs.writeFileSync(f2, 'x');
    const r1 = chay(THU_MUC), con = [f1, f2].map((f) => fs.existsSync(f)); fs.rmSync(f2, { force: true });
    const r2 = chay('/khong/co/thu/muc');
    k('M11 khởi động dọn tệp tạm của tiến trình đã chết, giữ tệp của tiến trình đang chạy; thư mục tạm hỏng → quầy VẪN mở được', r1.status === 0 && js(con) === '[false,true]' && r2.status === 0, js([r1.status, con, r2.status, r2.stderr.slice(0, 200)]));
  });

  muc('[T] Báo sao lưu trễ (module)');
  await doan('T', async () => {
    const kn = require.resolve(path.join(SV, 'ketNoiKho.js')), tep = path.join(THU_MUC, 't.db');   // thay module kết nối trong bộ nhớ (khuôn thu_KHOIPHUC1_dien_tap.js)
    require.cache[kn] = { id: kn, filename: kn, loaded: true, exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + tep } }), diaChiSX: () => '', FILE_THU: tep } };
    const im = console.log; console.log = () => {};
    const kho = require(path.join(SV, 'database.js')); await kho.initDatabase(); console.log = im;
    const K = require(path.join(SV, 'utils', 'khoaSaoLuuPos.js')), D = require(path.join(SV, 'thong_bao_nv', 'duLieu.js')), T = require(path.join(SV, 'thong_bao_nv', 'tinh.js')), { truGiay } = require(path.join(SV, 'utils', 'helpers.js'));
    const sk = async (luc) => (await D.suKien(luc, luc)).filter((s) => s.loai === 'sao_luu').map((s) => s.ma).join();
    const dat1 = (o) => kho.run(`UPDATE pos_settings SET value = json_set(value, '$.tao_luc', ?, '$.lay_luc', ?) WHERE key = ?`, [o.tao, o.lay ?? null, K.KHOA_CAI_DAT]);
    const G = '2026-12-30T09:00:00', gio = (h) => truGiay(h * 3600);
    const kq = { chua: await sk(G) };
    await K.taoKhoa('chu'); kq.moi = await sk(G);
    await dat1({ tao: gio(100), lay: gio(35.9) }); kq.g359 = [await sk(G), (await K.trangThai()).tre];
    await dat1({ tao: gio(100), lay: gio(36.1) }); kq.g361 = [await sk(G), (await K.trangThai()).tre]; kq.dem = await sk('2026-12-30T07:59:59'); kq.sang = await sk('2026-12-30T08:00:00');
    await dat1({ tao: gio(36.1) }); kq.chuaLay = await sk(G);
    const anh = async (h) => { await dat1({ tao: gio(100), lay: gio(1) }); await kho.run(`UPDATE pos_settings SET value = json_set(value, '$.lay_anh_luc', ?) WHERE key = ?`, [h === null ? null : gio(h), K.KHOA_CAI_DAT]); return (await K.trangThai()).tre; };
    const ka = [await anh(null), await anh(35.9), await anh(36.1)];
    k('T1b cửa ảnh: chưa từng lấy (script cũ) → không kêu; đã từng lấy mà quá 36 giờ → trễ', js(ka) === '[false,false,true]', js(ka));
    k('T1 không khoá / khoá vừa tạo / lấy 35 giờ 54 phút trước → không báo; 36 giờ 6 phút → báo một mã theo ngày, thẻ Cài đặt có cờ trễ; chưa lấy lần nào thì tính từ lúc tạo khoá',
      kq.chua === '' && kq.moi === '' && js(kq.g359) === '["",false]' && js(kq.g361) === '["sl:2026-12-30",true]' && kq.chuaLay === 'sl:2026-12-30', js(kq));
    k('T2 trước 8 giờ sáng không báo, từ 8 giờ thì báo', kq.dem === '' && kq.sang === 'sl:2026-12-30', js(kq));
    const s = { ma: 'sl:x', loai: 'sao_luu' };
    k('T3 chỉ máy CHỦ QUÁN đã bật báo (loại nào cũng được) nhận; quản lý, nhân viên, máy chủ quán tắt hết → không; tin mở đúng thẻ Sao lưu',
      T.nhanDuoc(s, ['don_app'], undefined, 'owner') && T.nhanDuoc(s, ['can_duyet'], undefined, 'owner') && !T.nhanDuoc(s, [], undefined, 'owner') && !T.nhanDuoc(s, ['can_duyet'], undefined, 'manager') && !T.nhanDuoc(s, ['don_app'], undefined, 'staff')
      && T.noiDung(s).url === '/settings?the=backup' && T.noiDung(s).tieu_de === 'Sao lưu');
    k('T4 tin cũ không đổi: đơn App chỉ máy bật "Đơn App mới"; cần duyệt chỉ khi nằm trong danh sách của chính người đó', T.nhanDuoc({ loai: 'don_app' }, ['don_app'], null, 'staff') && !T.nhanDuoc({ loai: 'don_app' }, ['can_duyet'], null, 'owner')
      && T.nhanDuoc({ loai: 'can_duyet', nhom: 'cho_ids', id: 1 }, ['can_duyet'], { cho_ids: [1] }, 'manager') && !T.nhanDuoc({ loai: 'can_duyet', nhom: 'cho_ids', id: 2 }, ['can_duyet'], { cho_ids: [1] }, 'owner'));
    k('T5 duong.js đưa vai trò của chủ máy vào nhanDuoc', /nhanDuoc\(s, m\.loai_tin, tt\.get\(m\.user_id\), m\.role\)/.test(doc(path.join(SV, 'thong_bao_nv', 'duong.js'))));
  });
}

// ═══ C · máy chủ thật ═══
async function phanMay() {
  const A = await moMay();
  const PIN = '4821';
  await A.q("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'admin', '2026-11-14T08:00:00')", [bcrypt.hashSync(PIN, 4)]);
  const r0 = await A.goi('POST', '/api/pos/users', { ve: A.vePos, body: { username: 'qly_nhe', password: 'matkhau1', display_name: 'qly', role: 'manager' } });
  const veQly = jwt.sign({ userId: r0.j.user?.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const khoa = (await A.goi('POST', '/api/pos/backup/khoa-tu-dong', { ve: A.vePos, body: { pin: PIN } })).j.khoa;
  const tu = (duoi = '', o = {}) => A.goi('GET', CUA + duoi, { headers: { Authorization: 'Bearer ' + (o.khoa ?? khoa) }, ...o });
  await A.q("INSERT INTO pos_customers (phone, name, created_at) VALUES ('0900000001', 'Khách \"thử\"\nhai dòng', '2026-12-01T08:00:00')");
  await A.q("INSERT INTO pos_products (code, name, price, is_active) VALUES ('NHE1', 'Trà thử', 45000, 1)").catch(() => {});
  await A.q("INSERT INTO pos_orders (code, total, payment_method, status, created_at) VALUES ('DH-NHE-1', 45000, 'cash', 'completed', '2026-12-01T09:00:00')");
  await A.q("INSERT INTO pos_nhat_ky_cai_dat (luc, ai, man, cua, doi_tuong, khoa) VALUES ('2026-12-01T08:00:00', 'admin', 'Thử', 'thu', 'x', 'y')");

  muc('[C] Tệp nén qua cửa tự động');
  let tepToan = null;
  await doan('C', async () => {
    const nen = await tu('?dang=nen'), xl = await tu();
    tepToan = nen.b;
    const n = docNen(nen.b), wb = XLSX.read(xl.b, { type: 'buffer' });
    k('C1 ?dang=nen → 200 gzip, tên .jsonl.gz, Content-Length + X-TQD-SHA256 + X-TQD-Dong khớp thân, không cho lưu đệm', nen.status === 200 && nen.h['content-type'] === 'application/gzip' && /^attachment; filename="POS-backup-\d{4}-\d\d-\d\d\.jsonl\.gz"$/.test(nen.h['content-disposition'])
      && Number(nen.h['content-length']) === nen.b.length && nen.h['x-tqd-sha256'] === sha(nen.b) && Number(nen.h['x-tqd-dong']) === n.soDong && n.cuoi.dong === n.soDong && nen.h['cache-control'] === 'no-store', moTa(nen) + js(nen.h));
    k('C2 không tham số → VẪN Excel như trước (script Drive bản cũ); dang lạ → 400 DANG_SAI', xl.status === 200 && /spreadsheetml/.test(xl.h['content-type']) && await tu('?dang=zip').then((r) => r.status === 400 && r.j.code === 'DANG_SAI'), moTa(xl));
    const boGio = (ds) => { try { const o = JSON.parse(ds.map((r) => r.du_lieu).join('')); delete o.xuat_luc; delete o.nhat_ky; return js(o); } catch { return js(ds); } };
    const xt = wb.SheetNames.filter((s) => s !== '_Metadata'), ndT = 'Nội dung App (JSON)';
    const lech = xt.filter((s) => { const x = XLSX.utils.sheet_to_json(wb.Sheets[s], { defval: null }), y = n.trang[s]?.dong; if (!y) return true;
      if (s === ndT) return boGio(x) !== boGio(y);
      return js(x) !== js(y); });
    k('C3 CÙNG mọi trang và từng ô với tệp Excel; tệp nén chỉ hơn đúng trang Nhật ký Cài đặt', xt.length > 60 && !lech.length && js(n.thuTu.filter((s) => !xt.includes(s))) === js(['Nhật ký Cài đặt']) && n.trang['Nhật ký Cài đặt'].dong.length > 0, `${xt.length} trang · lệch ${lech.join(', ')} · hơn ${n.thuTu.filter((s) => !xt.includes(s))}`);
    const chu = zlib.gunzipSync(nen.b).toString(), bamNv = (await A.q('SELECT password FROM pos_users')).map((d) => d.password);
    k('C4 tệp nén không mang bí mật: băm mật khẩu nhân viên, băm PIN, khoá sao lưu (và băm của nó); chữ khách có xuống dòng, dấu nháy giữ nguyên', bamNv.length > 0 && bamNv.every((b) => !chu.includes(b)) && !chu.includes(sha(khoa)) && !chu.includes(khoa) && !/\$2[aby]\$/.test(chu)
      && n.trang['Khách hàng'].dong.some((d) => d.name === 'Khách "thử"\nhai dòng') && !('password' in n.trang['Tài khoản nhân viên'].dong[0]));
    const tt = await A.goi('GET', '/api/pos/backup/khoa-tu-dong', { ve: A.vePos });
    await tu('?dang=nen'); await new Promise((r) => setTimeout(r, 200));
    const t2 = await A.goi('GET', '/api/pos/backup/khoa-tu-dong', { ve: A.vePos });
    k('C5 lấy tệp nén ghi "lần Google lấy gần nhất" (giờ + cỡ đúng tệp nén), không còn trễ; không sót tệp tạm; log không có khoá', tt.j.data?.lay_luc && Math.abs(t2.j.data?.lay_co - nen.b.length) < 4096 && t2.j.data?.tre === false && soTam() === 0 && !A.log().includes(khoa.slice(5)), js(t2.j.data) + ' sót ' + soTam());
    // bên nhận bỏ giữa chừng (Google hết giờ chờ) → KHÔNG tính là đã lấy, ở cả hai dạng; máy vẫn sống, không sót tệp
    const bo = [];
    for (const d of ['', '?dang=nen']) {
      await A.q("UPDATE pos_settings SET value = json_set(value, '$.lay_luc', 'cu') WHERE key = 'khoa_sao_luu_pos'");
      await new Promise((ok) => { const y = http.request({ agent: false, host: '127.0.0.1', port: A.cong, path: CUA + d, headers: { Authorization: 'Bearer ' + khoa, 'cf-connecting-ip': A.ipMoi() } }); y.on('error', ok); y.end(); y.on('socket', (s) => s.on('connect', () => setTimeout(() => { y.destroy(); ok(); }, 8))); });
      await new Promise((r) => setTimeout(r, 2500));
      bo.push((await A.goi('GET', '/api/pos/backup/khoa-tu-dong', { ve: A.vePos })).j.data?.lay_luc);
    }
    await tu(); await new Promise((r) => setTimeout(r, 300));
    const du = (await A.goi('GET', '/api/pos/backup/khoa-tu-dong', { ve: A.vePos })).j.data?.lay_luc;
    k('C7 bên nhận bỏ giữa chừng → "lần lấy" KHÔNG đổi ở cả Excel lẫn tệp nén (báo trễ không bị mù); lấy đủ thì đổi; không sót tệp tạm', js(bo) === '["cu","cu"]' && /^\d{4}-/.test(du) && soTam() === 0, js([bo, du, soTam()]));
    const cam = [await tu('?dang=nen', { khoa: 'posk_' + 'A'.repeat(43) }), await A.goi('GET', CUA + '?dang=nen', { ve: A.vePos }), await A.goi('GET', CUA + '?dang=nen'), await tu('/anh', { khoa: 'posk_' + 'A'.repeat(43) }), await A.goi('GET', CUA + '/anh', { ve: A.vePos }), await A.goi('GET', CUA + '/anh')];
    k('C6 khoá sai / vé POS / không khoá → 401 CHUA_DANG_NHAP ở cả hai cửa', cam.every((r) => r.status === 401 && r.j.code === 'CHUA_DANG_NHAP'), cam.map(moTa).join(' | '));
  });

  muc('[V] Khách nạp ví đúng lúc đang dựng tệp');
  await doan('V', async () => {
    const V = "SELECT COALESCE(SUM(balance), 0) AS n FROM pos_wallets", S = "SELECT COALESCE(SUM(amount), 0) AS n FROM pos_balance_transactions";
    await A.q("INSERT INTO pos_wallets (phone, balance) VALUES ('0900000001', 0)").catch(() => {});
    // nhiều dòng cho lượt dựng kéo dài, rồi nạp ví liên tục 1 giây đầu (cộng ví + ghi sổ trong một lô như ghiVi)
    await A.q("WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM s WHERE i < 15000) INSERT INTO pos_sync_logs (type, status) SELECT 't', 'success' FROM s");
    const cho = tu('?dang=nen');
    let n = 0;
    for (; n < 6; n++) { await A.lo(["UPDATE pos_wallets SET balance = balance + 1000 WHERE phone = '0900000001'", "INSERT INTO pos_balance_transactions (customer_phone, type, amount, balance_before, balance_after, created_at) VALUES ('0900000001', 'topup', 1000, 0, 0, '2026-12-01T10:00:00')"]); await new Promise((r) => setTimeout(r, 40)); }
    const tl = await cho;
    if (tl.status !== 200) return k('V1 — không lấy được tệp', false, moTa(tl) + A.log().split('\n').filter((l) => /LOI|rror/.test(l)).slice(-4).join(' / '));
    const t = docNen(tl.b), vi = t.trang['Số dư'].dong.reduce((s, d) => s + d.balance, 0), so = t.trang['Giao dịch số dư'].dong.reduce((s, d) => s + d.amount, 0);
    k('V1 số dư ví trong tệp BẰNG tổng sổ ví trong tệp dù có 6 lần nạp chen giữa (tệp khôi phục được)', n === 6 && vi === so && vi === Number((await A.q(V))[0].n) && so === Number((await A.q(S))[0].n), `ví ${vi} · sổ ${so}`);
    // quán đông: nạp ví suốt lúc dựng → hết lượt vẫn đưa tệp nhưng đánh dấu, KHÔNG tính là đã có bản sao
    const nap = () => A.lo(["UPDATE pos_wallets SET balance = balance + 1000 WHERE phone = '0900000001'", "INSERT INTO pos_balance_transactions (customer_phone, type, amount, balance_before, balance_after, created_at) VALUES ('0900000001', 'topup', 1000, 0, 0, '2026-12-01T10:00:00')"]);
    const lanLay = async () => (await A.goi('GET', '/api/pos/backup/khoa-tu-dong', { ve: A.vePos })).j.data?.lay_luc;
    const datCu = () => A.q("UPDATE pos_settings SET value = json_set(value, '$.lay_luc', 'cu') WHERE key = 'khoa_sao_luu_pos'");
    const soDung = () => (A.log().match(/\[sao-luu-nen\]/g) || []).length;
    await datCu();
    let xong = false; const c2 = tu('?dang=nen').then((r) => { xong = true; return r; });
    while (!xong) { await nap(); await new Promise((r) => setTimeout(r, 15)); }
    const t2 = await c2; await new Promise((r) => setTimeout(r, 200));
    k('V2 sổ ví đổi suốt lúc dựng → vẫn đưa tệp kèm X-TQD-Dang-Doi, nhưng "lần lấy" KHÔNG đổi (36 giờ sau vẫn báo)', t2.status === 200 && t2.h['x-tqd-dang-doi'] === '1' && await lanLay() === 'cu', `${moTa(t2)} ${t2.h['x-tqd-dang-doi']} ${await lanLay()}`);
    const d0 = soDung(); xong = false; const c3 = tu('?dang=nen').then((r) => { xong = true; return r; });
    while (!xong) { await A.q("INSERT INTO pos_nhat_ky_hoat_dong (luc, ai, loai) VALUES ('2026-12-01T08:00:00', 'x', 'dang_nhap')").catch((e) => { throw new Error('gieo nhật ký: ' + e.message); }); await new Promise((r) => setTimeout(r, 15)); }
    const t3 = await c3; await new Promise((r) => setTimeout(r, 200));
    k('V3 chỉ sổ phụ đổi (nhật ký hoạt động) → dựng đúng MỘT lần, tính là đã có bản sao', t3.status === 200 && !t3.h['x-tqd-dang-doi'] && soDung() - d0 === 1 && await lanLay() !== 'cu', `${soDung() - d0} lần`);
    k('V4 khách tự xoá tài khoản (đổi SĐT ở mọi bảng) nằm trong các sổ làm dựng lại', /const SO_PHAI_YEN = \[[^\]]*'pos_xoa_tai_khoan'\]/.test(doc(path.join(SV, 'routes', 'backup.js'))));
    await A.q('DELETE FROM pos_sync_logs'); await A.q("DELETE FROM pos_balance_transactions"); await A.q("UPDATE pos_wallets SET balance = 0");
  });

  muc('[A] Ảnh gửi dần');
  await doan('A', async () => {
    const T0 = '2026-12-01T08:00:00';
    // 62 ảnh món cùng MỘT giây + 1 ảnh hoá đơn nhập cùng giây + 1 tiếng báo sau đó + 1 ảnh vừa ghi (chưa qua một phút)
    await A.q("WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM s WHERE i < 62) INSERT INTO pos_anh_mon (product_id, kieu, du_lieu, co, phien_ban, sua_luc) SELECT i + 900, 'image/webp', 'anh' || i, 100, 'v1', ? FROM s", [T0]);
    await A.q("INSERT INTO kho_anh_phieu (phieu_id, kieu, du_lieu, co, nguoi, tao_luc) VALUES (7, 'image/jpeg', 'hoadon', 100, 'chu', ?)", [T0]);
    await A.q("INSERT INTO pos_am_thanh (ten, loai, du_lieu, phien_ban, kich_thuoc, tao_luc) VALUES ('ding', 'audio/mpeg', 'tieng', 'v1', 100, '2026-12-02T08:00:00')");
    const nay = new Date(Date.now() + 7 * 3600e3 - 5000).toISOString().slice(0, 19);
    await A.q("INSERT INTO pos_anh_the (loai, ma, kieu, du_lieu, co, phien_ban, sua_luc) VALUES ('nap', 1, 'image/webp', 'vua', 100, 'v1', ?)", [nay]);
    const lay = async (sau) => { const r = await tu('/anh' + (sau ? '?sau=' + encodeURIComponent(sau) : '')); return { r, n: r.status === 200 ? docNen(r.b) : null }; };
    const gop = (ls) => ls.flatMap((x) => Object.values(x.n?.trang || {}).flatMap((t) => t.dong.map((d) => `${t.bang}:${d.product_id ?? d.id}:${d.du_lieu}`)));
    const datA = async () => (await A.goi('GET', '/api/pos/backup/khoa-tu-dong', { ve: A.vePos })).j.data?.lay_anh_luc;
    const l1 = await lay(); await new Promise((r) => setTimeout(r, 100));
    const giuaChung = await datA();
    const l2 = await lay(l1.r.h['x-tqd-moc']), l3 = await lay(l2.r.h['x-tqd-moc']);
    const tat = gop([l1, l2]);
    k('A1 lần đầu 60 tấm, còn nữa = 1; lần sau nốt 4 tấm, còn nữa = 0; KHÔNG lỡ, không lặp tấm nào dù 63 tấm cùng một giây; rồi 204', l1.r.status === 200 && gop([l1]).length === 60 && l1.r.h['x-tqd-con'] === '1' && gop([l2]).length === 4 && l2.r.h['x-tqd-con'] === '0'
      && tat.length === 64 && new Set(tat).size === 64 && tat.some((s) => s.endsWith(':hoadon')) && tat.some((s) => s.endsWith(':tieng')) && l3.r.status === 204 && l3.r.b.length === 0, `${gop([l1]).length}/${gop([l2]).length} ${moTa(l3.r)}`);
    k('A1b còn tấm chưa gửi thì thẻ chưa nói "đã cất tới"; gửi hết mới nói', giuaChung === null && /^\d{4}-/.test(await datA() || ''), giuaChung);
    k('A2 tấm ghi chưa qua một phút chưa gửi (tấm cùng giây sau mốc không bị lỡ); tệp ảnh tự khai loai = anh, SHA-256 khớp', !tat.some((s) => s.endsWith(':vua')) && l1.n.dau.loai === 'anh' && l1.r.h['x-tqd-sha256'] === sha(l1.r.b));
    await A.q("UPDATE pos_anh_mon SET du_lieu = 'doi', sua_luc = '2026-12-03T08:00:00' WHERE product_id = 905");
    const l4 = await lay(l2.r.h['x-tqd-moc']);
    k('A3 đổi ảnh một món → lần sau gửi đúng tấm đó', js(gop([l4])) === js(['pos_anh_mon:905:doi']), js(gop([l4])));
    await A.q("INSERT INTO pos_anh_mon (product_id, kieu, du_lieu, co, phien_ban, sua_luc) VALUES (2001, 'image/webp', 'to1', 9000000, 'v1', '2026-12-04T08:00:00'), (2002, 'image/webp', 'to2', 10, 'v1', '2026-12-04T08:00:01')");
    const l5 = await lay(l4.r.h['x-tqd-moc']), l6 = await lay(l5.r.h['x-tqd-moc']);
    k('A4 tấm lớn hơn trần cỡ vẫn đi một mình (không kẹt), tấm sau ở lần kế', js(gop([l5])) === js(['pos_anh_mon:2001:to1']) && l5.r.h['x-tqd-con'] === '1' && js(gop([l6])) === js(['pos_anh_mon:2002:to2']), js([gop([l5]), gop([l6])]));
    const sai = await Promise.all(['abc', '2026-12-01~1~1', "2026-12-01T08:00:00~0~1' OR 1=1", '2026-12-01T08:00:00~0'].map((s) => tu('/anh?sau=' + encodeURIComponent(s))));
    k('A5 mốc sai dạng → 400 SAU_SAI', sai.every((r) => r.status === 400 && r.j.code === 'SAU_SAI'), sai.map(moTa).join(' | '));
    const ip = A.ipMoi(), dem = [];
    for (let i = 0; i < 7; i++) dem.push((await tu('/anh?sau=2027-01-01T00:00:00~0~1', { ip })).status);
    k('A6 cửa ảnh đếm lượt RIÊNG: lần 7 cùng IP → 429, nhưng cửa dữ liệu của IP đó vẫn 200', dem.join() === '204,204,204,204,204,204,429' && (await tu('?dang=nen', { ip })).status === 200, dem.join());

    // khôi phục ảnh
    const gui = (duong, buf, ve = A.vePos) => { const m = multipart('anh.jsonl.gz', buf); return A.goi('POST', '/api/pos/backup/' + duong, { ve, body: m.body, headers: { 'Content-Type': m.type } }); };
    await A.q('DELETE FROM pos_anh_mon WHERE product_id IN (901, 902)');
    const xem = await gui('preview-restore', l1.r.b);
    const qly = [await gui('preview-restore', l1.r.b, veQly), await gui('restore', l1.r.b, veQly)];
    const truoc = (await A.q('SELECT COUNT(*) AS n FROM pos_anh_mon'))[0].n;
    const kp = await gui('restore', l1.r.b);
    const sau = (await A.q('SELECT COUNT(*) AS n FROM pos_anh_mon'))[0].n, d905 = (await A.q('SELECT du_lieu FROM pos_anh_mon WHERE product_id = 905'))[0].du_lieu, d901 = (await A.q('SELECT du_lieu, sua_luc FROM pos_anh_mon WHERE product_id = 901'))[0];
    k('A7 khôi phục tệp ảnh trên máy đang bán: thêm đúng 2 tấm thiếu, tấm đã đổi (mới hơn tệp) GIỮ bản mới; xem trước báo là tệp ảnh; quản lý → 403', xem.status === 200 && xem.j.tep_anh === true && xem.j.preview?.[0]?.fileRows === 60 && qly.every((r) => r.status === 403)
      && kp.status === 200 && Number(sau) === Number(truoc) + 2 && d905 === 'doi' && d901?.du_lieu === 'anh1' && d901.sua_luc === T0 && kp.j.results?.[0]?.rows === 2 && kp.j.results[0].total === 60, `${truoc}→${sau} ${d905} ${moTa(kp)} ${js(kp.j.results)}`);
    k('A8 ghi một dòng Nhật ký Cài đặt', (await A.q("SELECT moi FROM pos_nhat_ky_cai_dat WHERE cua = 'khoi_phuc_anh'")).map((d) => d.moi).join() === 'đã chép 2 tấm từ tệp ảnh', js(await A.q("SELECT * FROM pos_nhat_ky_cai_dat WHERE cua = 'khoi_phuc_anh'")));
    await A.q("UPDATE pos_anh_mon SET du_lieu = 'cu', sua_luc = '2026-11-01T00:00:00' WHERE product_id = 905");
    const kp4 = await gui('restore', l4.r.b), sau4 = (await A.q('SELECT du_lieu, sua_luc FROM pos_anh_mon WHERE product_id = 905'))[0];
    await gui('restore', l1.r.b);
    const cuoi4 = (await A.q('SELECT du_lieu FROM pos_anh_mon WHERE product_id = 905'))[0].du_lieu;
    k('A7b tấm trong tệp MỚI HƠN tấm đang có → thay; chép tiếp tệp đêm cũ hơn → KHÔNG quay lại ảnh cũ (thứ tự nào cũng ra ảnh cuối)', kp4.j.results?.[0]?.rows === 1 && js(sau4) === js({ du_lieu: 'doi', sua_luc: '2026-12-03T08:00:00' }) && cuoi4 === 'doi', js([sau4, cuoi4]));
    // máy dựng lại đánh số ảnh từ 1: cùng id mà là ảnh của phiếu khác → KHÔNG đè, KHÔNG bỏ; chép lại lần hai không nhân đôi
    await A.q("INSERT INTO kho_anh_phieu (id, phieu_id, kieu, du_lieu, co, tao_luc) VALUES (500, 77, 'image/jpeg', 'cua77', 5, '2026-12-05T08:00:00')");
    const tepAp = nenTay([{ ...DAU, loai: 'anh' }, { trang: 'Ảnh hoá đơn nhập', bang: 'kho_anh_phieu', cot: ['id', 'phieu_id', 'kieu', 'du_lieu', 'co', 'nguoi', 'tao_luc'] },
      [500, 5, 'image/jpeg', 'cua5', 4, 'chu', '2026-12-20T08:00:00'], [501, 6, 'image/jpeg', 'cua6', 4, 'chu', '2026-11-01T08:00:00'], { het: true, dong: 2 }]);
    const ap1 = await gui('restore', tepAp), ap2 = await gui('restore', tepAp);
    const ap = (await A.q("SELECT id, phieu_id, du_lieu FROM kho_anh_phieu WHERE phieu_id IN (5, 6, 77) ORDER BY phieu_id")).map((d) => [d.phieu_id, d.du_lieu, d.phieu_id === 77 ? d.id : d.id !== 500]);
    k('A7d ảnh hoá đơn trùng số id với phiếu khác: tấm đang có nguyên, hai tấm trong tệp đều vào; chép lại lần hai không thêm gì', js(ap) === js([[5, 'cua5', true], [6, 'cua6', true], [77, 'cua77', 500]]) && ap1.j.results?.[0]?.rows === 2 && ap2.j.results?.[0]?.rows === 0, js([ap, ap1.j.results, ap2.j.results]));
    await A.q('DELETE FROM kho_anh_phieu WHERE phieu_id IN (5, 6, 77)');
    const thieu = await gui('restore', nenTay([{ ...DAU, loai: 'anh' }, { trang: 'Ảnh món', bang: 'pos_anh_mon', cot: ['kieu'] }, ['x'], { het: true, dong: 1 }]));
    k('A7c tệp ảnh thiếu cột → 400 câu rõ, không phải lỗi máy chủ', thieu.status === 400 && thieu.j.code === 'TEP_SAO_LUU_HONG', moTa(thieu));
    const AP = require(path.join(SV, 'kho', 'anhPhieu.js'));
    await AP.chepAnh({ run: (s, a) => A.q(s, a) }, 7, 8);   // chủ quán sửa phiếu nhận = phiếu mới + chép ảnh
    await A.q("UPDATE kho_anh_phieu SET tao_luc = strftime('%Y-%m-%dT%H:%M:%S', tao_luc, '-2 minutes') WHERE phieu_id = 8");   // như đã qua hai phút
    const l7 = await lay(l6.r.h['x-tqd-moc']);
    k('A10 sửa phiếu nhận: ảnh hoá đơn của phiếu MỚI được gửi ở lần lấy sau (không nằm sau mốc cũ)', gop([l7]).some((s) => s.startsWith('kho_anh_phieu:') && s.endsWith(':hoadon')), js(gop([l7])));
    const tt = (await A.goi('GET', '/api/pos/backup/khoa-tu-dong', { ve: A.vePos })).j.data;
    k('A11 thẻ Sao lưu biết ảnh đã cất tới lúc nào', /^\d{4}-\d\d-\d\dT/.test(tt?.lay_anh_luc || '') && tt.tre === false, js(tt));
    const la = nenTay([{ ...DAU, loai: 'anh' }, { trang: 'Ảnh món', bang: 'pos_users', cot: ['id', 'username'] }, [999, 'ke_gian'], { het: true, dong: 1 }]);
    const kl = await gui('restore', la);
    k('A9 tệp ảnh khai bảng ngoài danh sách ảnh (pos_users) → không ghi gì vào bảng đó', kl.status === 200 && js(kl.j.results) === '[]' && !(await A.q("SELECT id FROM pos_users WHERE username = 'ke_gian'")).length, moTa(kl));
  });

  muc('[K] Khôi phục bằng tệp nén — cùng cổng với Excel');
  await doan('K', async () => {
    const gui = (duong, buf, ve = A.vePos) => { const m = multipart('sl.jsonl.gz', buf); return A.goi('POST', '/api/pos/backup/' + duong, { ve, body: m.body, headers: { 'Content-Type': m.type } }); };
    const [p1, p2, q1] = [await gui('preview-restore', tepToan), await gui('restore', tepToan), await gui('restore', tepToan, veQly)];
    k('K1 máy đang bán + tệp có trang tiền → 400 KHOI_PHUC_TRANG_TIEN_BI_CHAN ở cả xem trước lẫn khôi phục; quản lý → 403', [p1, p2].every((r) => r.status === 400 && r.j.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN') && q1.status === 403, [p1, p2, q1].map(moTa).join(' | '));
    const cat = await gui('restore', tepToan.subarray(0, tepToan.length >> 1)), la = await gui('preview-restore', zlib.gzipSync('x'));
    k('K2 tệp tải dở / tệp nén lạ → 400 TEP_SAO_LUU_HONG, câu dễ hiểu', cat.status === 400 && cat.j.code === 'TEP_SAO_LUU_HONG' && /tải lại/.test(cat.j.error) && la.status === 400 && la.j.code === 'TEP_SAO_LUU_HONG', [cat, la].map(moTa).join(' | '));
    const cd = (dong, cot = ['key', 'value', 'updated_at']) => nenTay([DAU, { trang: 'Cài đặt', bang: 'pos_settings', cot }, ...dong, { het: true, dong: dong.length }]);
    const kp = await gui('restore', cd([['thu_nhe', 'từ tệp nén', '2026-12-01T00:00:00'], ['thu_rong', '', null]]));
    const s = await A.q("SELECT key, value FROM pos_settings WHERE key LIKE 'thu_%' ORDER BY key");
    k('K3 tệp nén chỉ có danh mục → khôi phục được, chữ rỗng khác trống; khoá sao lưu đang dùng vẫn sống', kp.status === 200 && js(s) === js([{ key: 'thu_nhe', value: 'từ tệp nén' }, { key: 'thu_rong', value: '' }]) && (await tu('?dang=nen')).status === 200, moTa(kp) + js(s));
    const hong = await gui('restore', cd([['thu_a', '1', null], ['thu_a', '2', null]]));
    k('K4 dòng hỏng: báo đúng trang + dòng 3 như Excel, không đổi gì', hong.status === 400 && hong.j.code === 'KHOI_PHUC_DONG_HONG' && hong.j.trang === 'Cài đặt' && hong.j.dong === 3 && js(await A.q("SELECT key, value FROM pos_settings WHERE key LIKE 'thu_%' ORDER BY key")) === js(s), moTa(hong));
  });

  muc('[E] Tải tay "Tải tất cả" theo cỡ kho');
  await doan('E', async () => {
    const tay = () => A.goi('GET', '/api/pos/backup/export-all', { ve: A.vePos });
    const nho = await tay();
    const them = async (n) => { await A.q('DELETE FROM pos_sync_logs'); await A.q("DELETE FROM sqlite_sequence WHERE name = 'pos_sync_logs'"); if (n) await A.q(`WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM s WHERE i < ${n}) INSERT INTO pos_sync_logs (id, type, status) SELECT i, 't', 'success' FROM s`); };
    await them(20001);
    const lon = await tay(), qly = await A.goi('GET', '/api/pos/backup/export-all', { ve: veQly });
    k('E1 kho nhỏ → Excel như cũ; quá 20.000 dòng → tệp nén đủ dòng; quản lý vẫn 403', nho.status === 200 && /spreadsheetml/.test(nho.h['content-type']) && lon.status === 200 && lon.h['content-type'] === 'application/gzip' && docNen(lon.b).trang['Nhật ký đồng bộ'].dong.length === 20001 && qly.status === 403, `${nho.h['content-type']} → ${lon.h['content-type']} ${moTa(lon)}`);
    k('E2 cửa tự động không tham số vẫn Excel kể cả kho lớn (script cũ)', /spreadsheetml/.test((await tu()).h['content-type']));
    await them(0);
    const api = doc(path.join(GOC_THU, 'client/src/utils/api.js')), cd = doc(path.join(GOC_THU, 'client/src/pages/Settings.jsx')), th = doc(path.join(GOC_THU, 'client/src/pages/CaiDat/KhoaSaoLuuPos.jsx'));
    const m = /export const tenTepTai = (.+);\n/.exec(api);
    const ten = m ? new Function(`return ${m[1]}`)() : () => '';
    const kieu = (t) => ({ headers: { get: () => t } });
    k('E3 tên tệp tải về theo đúng loại nhận được (nén → .jsonl.gz, Excel giữ .xlsx) ở cả Cài đặt lẫn api.download (màn Dọn dữ liệu thử)', ten('POS-backup-2026.xlsx', kieu('application/gzip')) === 'POS-backup-2026.jsonl.gz' && ten('POS-backup-2026.xlsx', kieu('application/vnd…')) === 'POS-backup-2026.xlsx' && ten('a.pdf', kieu(null)) === 'a.pdf'
      && /a\.download = tenTepTai\(`POS-backup-/.test(cd) && /link\.download = tenTepTai\(/.test(api));
    k('E4 màn Sao lưu nhận tệp .gz, tệp ảnh nói rõ không xoá ảnh nào; thẻ tự động báo đỏ khi trễ và nói ảnh đã cất chưa', /accept="\.xlsx,\.gz"/.test(cd) && /\\\.\(xlsx\|gz\)\$\/i\.test\(file\.name\)/.test(cd) && /laTepAnh \? 'Tệp ảnh: thêm ảnh còn thiếu hoặc mới hơn, không xoá ảnh nào/.test(cd) && /tt\.lay_anh_luc \? /.test(th) && /<LoiO loi=\{tt\?\.tre && /.test(th));
  });
}

(async () => {
  console.log('THỬ SAOLUU-NHE-1 — tệp sao lưu nén, ảnh gửi dần, báo trễ');
  await doan('Module', phanModule);
  await doan('Máy chủ', phanMay);
  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong || !dat ? 1 : 0);
})();
