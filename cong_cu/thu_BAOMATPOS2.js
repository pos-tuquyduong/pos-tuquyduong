#!/usr/bin/env node
/**
 * THỬ BAO-MAT-POS-2 — (S) máy chủ không tự tạo lại chủ quán admin / admin123 trên kho đã có người dùng; lúc khởi động không in mật khẩu mặc định.
 *                      (T/K) tham số SQL kiểu lạ (object, mảng, hàm, symbol) bị từ chối có code THAM_SO_SQL_SAI thay vì làm SẬP tiến trình;
 *                      kiểu hợp lệ (chuỗi, số, null, boolean, bigint, Date, Buffer / Uint8Array / ArrayBuffer) vẫn ghi được.
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_BAOMATPOS2.js
 *  S / T2: server/index.js THẬT trong tiến trình con (khuôn thu_KETNOI1.js [G]) — kho file TẠM thay ketNoiKho bằng tệp nạp trước. "Khởi động lại" =
 *  chạy lại index.js trên cùng tệp kho. Mỗi ca một bản chép của kho mẫu (đã gieo một lần), nên ca này không làm bẩn ca kia.
 *  T1 / K: tiến trình con `--con-kieu` gọi thẳng query / run / giao dịch của database.js — kiểu lạ làm libsql SIGABRT nên phải chạy riêng.
 *  Bản đột biến: viec/BAO-MAT-POS-2/dot_bien.py chép server/ + cong_cu/ + bộ kiểm ra thư mục tạm rồi chạy bài trong đó.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn, spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_baomatpos2_'));

/** Thay ketNoiKho (P8) trỏ vào tệp kho TẠM — dùng cho cả tiến trình con --con-kieu lẫn tệp nạp trước của index.js. */
const maThayKho = () => `const p = require.resolve(${JSON.stringify(path.join(MAY_CHU, 'ketNoiKho.js'))});
require.cache[p] = { id: p, filename: p, loaded: true, exports: { laMayThu: () => true,
  cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + process.argv[process.argv.indexOf('--kho') + 1] } }), diaChiSX: () => '', FILE_THU: '' } };
`;
const NAP_TRUOC = path.join(THU_MUC, 'nap_truoc.js');
fs.writeFileSync(NAP_TRUOC, maThayKho());

// ═══ Tiến trình con T1 / K: gọi thẳng database.js ═══
if (process.argv.includes('--con-kieu')) {
  require(NAP_TRUOC);
  (async () => {
    const db = require(path.join(MAY_CHU, 'database.js'));
    const logGoc = console.log;
    console.log = () => {};
    await db.initDatabase();
    console.log = logGoc;
    await db.run('CREATE TABLE t_kieu (ten TEXT, x)');
    const kq = { chan: {}, ghi: {} };
    const phan = process.argv[process.argv.indexOf('--con-kieu') + 1];   // 'la' (T1) | 'tot' (K) — hai tiến trình: T1 sập trên gốc không kéo K đỏ theo
    // T1 — mỗi kiểu lạ × ba đường (query, run, giao dịch)
    if (phan === 'la' || phan === 'la2' || phan === 'la3' || phan === 'la4') {
    // la2 (T1b): TypedArray khác Uint8Array + DataView — libsql cũng SIGABRT (soát vòng 1 đo); chỉ Buffer / Uint8Array / ArrayBuffer được qua
    // la3 (T1c): vật GIẢ mượn khuôn mẫu Uint8Array / Proxy bọc Uint8Array — qua được `instanceof` mà libsql SIGABRT (soát vòng 2 đo)
    const LA = phan === 'la' ? { obj: { a: 1 }, rong: {}, mang: [], mang1: [1], ham: () => 1, sym: Symbol('x') }
      : phan === 'la2' ? { f64: new Float64Array([1]), i16: new Int16Array([1]), dv: new DataView(new ArrayBuffer(2)) }
        : phan === 'la3' ? { gia: Object.create(Uint8Array.prototype), proxy: new Proxy(new Uint8Array([1]), {}), mangGia: Object.setPrototypeOf([1], Uint8Array.prototype) }
          // la4 (T1d): Date / ArrayBuffer THẬT nhưng khuôn mẫu lạ / valueOf bị đè / tạo ở vm khác — libsql phân loại bằng instanceof + valueOf()
          // (node_modules/@libsql/client/lib-cjs/sqlite3.js, hàm valueToSql) nên SIGABRT (soát vòng 3 đo). Sau vá: ghi được (số / blob), không sập.
          : { ngayValueOf: Object.assign(new Date(5), { valueOf: () => ({}) }), ngayLopCon: new (class extends Date { valueOf() { return [1]; } })(5),
            ngayKhuonNull: Object.setPrototypeOf(new Date(5), null), ngayKhuonObj: Object.setPrototypeOf(new Date(5), Object.prototype),
            ngayVm: require('vm').runInNewContext('new Date(5)'), abVm: require('vm').runInNewContext('new ArrayBuffer(2)'),
            abKhuonNull: Object.setPrototypeOf(new ArrayBuffer(2), null) };
    for (const [ten, v] of Object.entries(LA)) {
      for (const duong of ['query', 'run', 'tx']) {
        let code = 'KHONG_NEM';
        try {
          if (duong === 'query') await db.query('SELECT ? AS x', [v]);
          else if (duong === 'run') await db.run('INSERT INTO t_kieu (ten, x) VALUES (?, ?)', ['la', v]);
          else { const tx = await db.beginTransaction(); try { await tx.run('INSERT INTO t_kieu (ten, x) VALUES (?, ?)', ['la', v]); await tx.commit(); } catch (e) { await tx.rollback(); throw e; } }
        } catch (e) { code = `${e.code || 'KHONG_CODE'} ${e.status || ''}`.trim(); }
        kq.chan[`${ten}/${duong}`] = code;
      }
    }
    kq.la_khong_ghi = (await db.queryOne("SELECT COUNT(*) AS n FROM t_kieu WHERE ten = 'la'")).n;
    }
    // K1 / K2 — kiểu hợp lệ: ghi bằng run rồi đọc lại (typeof trong SQLite + giá trị)
    if (phan === 'tot') {
    const TOT = { chuoi: 'Trà sen', so: 12500, am: -3, khong: 0, thuc: 1.5, nul: null, undef: undefined, dung: true, sai: false, big: 5n,
      ngay: new Date('2026-12-03T08:00:00Z'), ngayHong: new Date('ngay-hong'), buf: Buffer.from([1, 2, 3]), u8: new Uint8Array([4, 5]), ab: new Uint8Array([6, 7]).buffer };
    for (const [ten, v] of Object.entries(TOT)) {
      try {
        await db.run('INSERT INTO t_kieu (ten, x) VALUES (?, ?)', [ten, v]);
        const r = await db.queryOne('SELECT typeof(x) AS k, CASE WHEN typeof(x) = \'blob\' THEN hex(x) ELSE x END AS x FROM t_kieu WHERE ten = ?', [ten]);
        kq.ghi[ten] = `${r.k}:${r.x}`;
      } catch (e) { kq.ghi[ten] = 'LOI ' + (e.code || e.message); }
    }
    // giao dịch + đọc cũng nhận kiểu hợp lệ (đường tx / query)
    try {
      const tx = await db.beginTransaction();
      await tx.run('INSERT INTO t_kieu (ten, x) VALUES (?, ?)', ['tx_buf', Buffer.from([9])]);
      await tx.commit();
      kq.ghi.tx_buf = (await db.queryOne('SELECT hex(x) AS h FROM t_kieu WHERE ten = ? AND x = ?', ['tx_buf', Buffer.from([9])]) || {}).h || 'KHONG_THAY';
    } catch (e) { kq.ghi.tx_buf = 'LOI ' + (e.code || e.message); }
    // K2 — ảnh thật qua server/nd/duLieu.js luuAnh / docAnh (Buffer xuống thẳng tham số SQL)
    try {
      const nd = require(path.join(MAY_CHU, 'nd', 'duLieu.js'));
      const anh = Buffer.concat([Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]), Buffer.from('anh-thu-bmp2')]);
      const luu = await nd.luuAnh(anh, 'image/png');
      const doc = await nd.docAnh(luu.ma);
      kq.ghi.anh = doc && Buffer.compare(doc.buf, anh) === 0 ? 'DUNG' : 'SAI';
    } catch (e) { kq.ghi.anh = 'LOI ' + (e.code || e.message); }
    }
    console.log('KQ_KIEU ' + JSON.stringify(kq));
    try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
    process.exit(0);
  })().catch((e) => { console.log('KQ_KIEU_SAP ' + (e && e.message)); process.exit(3); });
  return;
}

let dat = 0, hong = 0;
const ca = (ten, dung, them) => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them === undefined ? '' : '  — ' + JSON.stringify(them).slice(0, 400)}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const ngu = (ms) => new Promise((ok) => setTimeout(ok, ms));
const congTrong = () => new Promise((ok) => { const t = require('net').createServer().listen(0, '127.0.0.1', () => { const x = t.address().port; t.close(() => ok(x)); }); });
const LO_NOI_BO = /libsql|sqlite|unsupported|pos_users|select |insert |update |stack|at \w+ \(/i;

function hoi(cong, method, duong, than, ve) {
  return new Promise((ok) => {
    const body = than === undefined ? '' : JSON.stringify(than);
    const headers = { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) };
    if (ve) headers.Authorization = 'Bearer ' + ve;
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers }, (res) => {
      let t = ''; res.on('data', (x) => { t += x; });
      res.on('end', () => { let j = {}; try { j = JSON.parse(t); } catch { /* không phải JSON */ } ok({ status: res.statusCode, j, t }); });
    });
    yc.on('error', (e) => ok({ status: 0, j: {}, t: String(e.code) }));
    yc.end(body);
  });
}

/** Chạy server/index.js THẬT trên tệp kho; chờ /api/pos/health 200. Trả { cong, log(), thoat(), tat() }. */
async function batMayChu(fileKho) {
  const cong = await congTrong();
  const con = spawn(process.execPath, ['-r', NAP_TRUOC, path.join(MAY_CHU, 'index.js'), '--kho', fileKho], {
    cwd: GOC, env: { ...process.env, PORT: String(cong), JWT_SECRET: 'thu_baomatpos2_' + Date.now(), REPL_ID: '', REPL_SLUG: '', REPLIT: '' },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '', thoat = null;
  con.stdout.on('data', (x) => { log += x; });
  con.stderr.on('data', (x) => { log += x; });
  con.on('exit', (c, s) => { thoat = `${c} ${s}`; });
  let h = { status: 0 };
  for (let i = 0; i < 150 && h.status !== 200 && thoat === null; i++) { h = await hoi(cong, 'GET', '/api/pos/health'); if (h.status !== 200) await ngu(100); }
  await ngu(150);   // dòng log sau listen
  return {
    cong, log: () => log, thoat: () => thoat, songLuc: h.status === 200,
    tat: () => new Promise((ok) => { if (thoat !== null) return ok(); con.on('exit', () => ok()); con.kill(); }),
  };
}

/** Đọc / ghi tệp kho khi máy chủ ĐÃ TẮT (libsql thật, không qua database.js). */
async function voiKho(fileKho, fn) {
  const { createClient } = require(require.resolve('@libsql/client', { paths: [MAY_CHU] }));
  const c = createClient({ url: 'file:' + fileKho });
  try { return await fn(async (sql, args = []) => (await c.execute({ sql, args })).rows.map((r) => ({ ...r }))); } finally { c.close(); }
}
const dsNguoi = (f) => voiKho(f, (x) => x('SELECT username, role, is_active, password FROM pos_users ORDER BY id'));
const chepKho = (tu, den) => { for (const duoi of ['', '-wal', '-shm']) if (fs.existsSync(tu + duoi)) fs.copyFileSync(tu + duoi, den + duoi); return den; };

async function main() {
  const bcrypt = require(require.resolve('bcryptjs', { paths: [MAY_CHU] }));
  const KHO_MAU = path.join(THU_MUC, 'mau.db');

  // ═══ S — gieo tài khoản đầu ═══
  muc('S — chỉ gieo tài khoản đầu khi pos_users RỖNG; khởi động không in mật khẩu mặc định');
  {
    const m = await batMayChu(KHO_MAU);
    const dn = await hoi(m.cong, 'POST', '/api/pos/auth/login', { username: 'admin', password: 'admin123' });
    const log = m.log();
    await m.tat();
    const ds = await dsNguoi(KHO_MAU);
    ca('S1 K5 máy mới tinh (kho rỗng) → đúng MỘT tài khoản admin / owner / bật, đăng nhập admin / admin123 → 200',
      m.songLuc && ds.length === 1 && ds[0].username === 'admin' && ds[0].role === 'owner' && Number(ds[0].is_active) === 1 && dn.status === 200 && !!dn.j.token,
      [m.songLuc, ds.map((u) => u.username + '/' + u.role), dn.status]);
    ca('S1b kho rỗng: log lần gieo có đúng MỘT dòng nhắc mật khẩu mặc định (lời của chính lần gieo) kèm "đổi mật khẩu"',
      log.split('\n').filter((l) => /admin123/.test(l)).length === 1 && /admin123.*đổi mật khẩu|đổi mật khẩu.*admin123/i.test(log),
      log.split('\n').filter((l) => /admin123/.test(l)));
  }
  const khoiDongLai = async (ten, doi) => {
    const f = chepKho(KHO_MAU, path.join(THU_MUC, ten + '.db'));
    await voiKho(f, doi);
    const truoc = await dsNguoi(f);
    const m = await batMayChu(f);
    const log = m.log();
    await m.tat();
    return { truoc, sau: await dsNguoi(f), log, song: m.songLuc };
  };
  const bamMoi = bcrypt.hashSync('mk_khac_123', 4);
  {
    const r = await khoiDongLai('s2', async (x) => {
      await x("INSERT INTO pos_users (username, password, display_name, role, is_active, created_at) VALUES ('chu2', ?, 'Chủ 2', 'owner', 1, '2026-12-01T08:00:00')", [bamMoi]);
      await x("DELETE FROM pos_users WHERE username = 'admin'");
    });
    ca('S2 có chủ quán khác, XOÁ admin → khởi động lại → KHÔNG có admin mới, số dòng không đổi (1)',
      r.song && !r.sau.some((u) => u.username === 'admin') && r.sau.length === r.truoc.length && r.truoc.length === 1, r.sau.map((u) => u.username + '/' + u.role));
    ca('S2b khởi động kho đã có người dùng → log KHÔNG chứa "admin123" (index.js không in mật khẩu mặc định)', r.song && !/admin123/.test(r.log),
      r.log.split('\n').filter((l) => /admin123/.test(l)));
  }
  {
    const r = await khoiDongLai('s3', (x) => x("UPDATE pos_users SET username = 'chuquan' WHERE username = 'admin'"));
    ca('S3 ĐỔI TÊN admin → chuquan → khởi động lại → không thêm dòng, không có admin', r.song && r.sau.length === 1 && r.sau[0].username === 'chuquan',
      r.sau.map((u) => u.username + '/' + u.role));
  }
  {
    const r = await khoiDongLai('s4', async (x) => {
      await x("INSERT INTO pos_users (username, password, display_name, role, is_active, created_at) VALUES ('nv1', ?, 'NV', 'staff', 1, '2026-12-01T08:00:00')", [bamMoi]);
      await x("DELETE FROM pos_users WHERE username = 'admin'");
    });
    ca('S4 chỉ còn nhân viên (không owner) → khởi động lại → không thêm owner (đếm CẢ bảng, không theo vai trò)',
      r.song && r.sau.length === 1 && r.sau[0].username === 'nv1' && !r.sau.some((u) => u.role === 'owner'), r.sau.map((u) => u.username + '/' + u.role));
  }
  {
    const r = await khoiDongLai('s5', async () => {});
    ca('S5 K5 quầy hiện tại: admin còn nguyên → khởi động lại → 1 dòng, băm mật khẩu KHÔNG đổi',
      r.song && r.sau.length === 1 && r.sau[0].username === 'admin' && r.sau[0].password === r.truoc[0].password, [r.sau.length, r.sau[0]?.username]);
  }

  // ═══ T1 / K — gọi thẳng database.js ═══
  muc('T1 / K — sanitizeArgs: kiểu lạ bị từ chối (THAM_SO_SQL_SAI), kiểu hợp lệ vẫn ghi (tiến trình con)');
  {
    const chayCon = (phan) => {
      const con = spawnSync(process.execPath, [__filename, '--con-kieu', phan, '--kho', path.join(THU_MUC, `kieu_${phan}.db`)], { cwd: GOC, encoding: 'utf8', timeout: 120000 });
      return { con, kq: JSON.parse((String(con.stdout).match(/KQ_KIEU (.*)/) || [])[1] || 'null') || { chan: {}, ghi: {} } };
    };
    const { con, kq } = chayCon('la');
    const chan = Object.entries(kq.chan);
    ca('T1 object / {} / [] / [1] / hàm / Symbol × query, run, giao dịch → lỗi code THAM_SO_SQL_SAI status 400, tiến trình KHÔNG sập, không dòng nào được ghi',
      con.status === 0 && chan.length === 18 && chan.every(([, c]) => c === 'THAM_SO_SQL_SAI 400') && Number(kq.la_khong_ghi) === 0,
      [con.status, con.signal, chan.filter(([, c]) => c !== 'THAM_SO_SQL_SAI 400').slice(0, 6), kq.la_khong_ghi, String(con.stderr).slice(-160)]);
    const la2 = chayCon('la2');
    const chan2 = Object.entries(la2.kq.chan);
    ca('T1b Float64Array / Int16Array / DataView × query, run, giao dịch → THAM_SO_SQL_SAI, tiến trình KHÔNG sập, không dòng nào được ghi',
      la2.con.status === 0 && chan2.length === 9 && chan2.every(([, c]) => c === 'THAM_SO_SQL_SAI 400') && Number(la2.kq.la_khong_ghi) === 0,
      [la2.con.status, la2.con.signal, chan2.filter(([, c]) => c !== 'THAM_SO_SQL_SAI 400').slice(0, 6), la2.kq.la_khong_ghi, String(la2.con.stderr).slice(-160)]);
    const la3 = chayCon('la3');
    const chan3 = Object.entries(la3.kq.chan);
    ca('T1c vật giả khuôn mẫu Uint8Array / Proxy Uint8Array / mảng đổi khuôn mẫu × query, run, giao dịch → THAM_SO_SQL_SAI, tiến trình KHÔNG sập',
      la3.con.status === 0 && chan3.length === 9 && chan3.every(([, c]) => c === 'THAM_SO_SQL_SAI 400') && Number(la3.kq.la_khong_ghi) === 0,
      [la3.con.status, la3.con.signal, chan3.filter(([, c]) => c !== 'THAM_SO_SQL_SAI 400').slice(0, 6), la3.kq.la_khong_ghi, String(la3.con.stderr).slice(-160)]);
    const la4 = chayCon('la4');
    const chan4 = Object.entries(la4.kq.chan);
    ca('T1d Date / ArrayBuffer thật mà khuôn mẫu lạ · valueOf bị đè · tạo ở vm khác (7 kiểu) × query, run, giao dịch → ghi được, tiến trình KHÔNG sập (14 dòng)',
      la4.con.status === 0 && chan4.length === 21 && chan4.every(([, c]) => c === 'KHONG_NEM') && Number(la4.kq.la_khong_ghi) === 14,
      [la4.con.status, la4.con.signal, chan4.filter(([, c]) => c !== 'KHONG_NEM').slice(0, 6), la4.kq.la_khong_ghi, String(la4.con.stderr).slice(-160)]);
    const tot = chayCon('tot');
    const g = tot.kq.ghi;
    ca('K0 tiến trình con kiểu hợp lệ thoát 0', tot.con.status === 0, [tot.con.status, tot.con.signal, String(tot.con.stderr).slice(-160)]);
    ca('K1 K5 chuỗi · số · âm · 0 · thực · null · undefined→null · true→1 · false→0 · bigint ghi + đọc lại đúng',
      // libsql gửi số JS thành REAL (đo trên gốc 03.12) — bigint mới thành INTEGER; khoá đúng hành vi hôm nay, không đổi
      g.chuoi === 'text:Trà sen' && g.so === 'real:12500' && g.am === 'real:-3' && g.khong === 'real:0' && g.thuc === 'real:1.5'
      && g.nul === 'null:null' && g.undef === 'null:null' && g.dung === 'real:1' && g.sai === 'real:0' && g.big === 'integer:5', g);
    ca('K1b K5 Date ghi được (thành số mili-giây như hôm nay); ngày hỏng → NULL như hôm nay (không ném)',
      g.ngay === `real:${Date.parse('2026-12-03T08:00:00Z')}` && g.ngayHong === 'null:null', [g.ngay, g.ngayHong]);
    ca('K2 K5 Buffer · Uint8Array · ArrayBuffer ghi BLOB đúng byte; Buffer qua giao dịch + làm tham số SELECT', g.buf === 'blob:010203' && g.u8 === 'blob:0405'
      && g.ab === 'blob:0607' && g.tx_buf === '09', [g.buf, g.u8, g.ab, g.tx_buf]);
    ca('K2b K5 ảnh thật qua server/nd/duLieu.js luuAnh → docAnh trả đúng byte', g.anh === 'DUNG', g.anh);
  }

  // ═══ T2 — route thật trước đây làm SẬP máy chủ ═══
  muc('T2 — gửi object / mảng vào route thật (server/index.js): máy chủ SỐNG, trả lỗi chung, yêu cầu sau 200');
  // T2a–c: route công khai đã kiểm kiểu từ trước (trên gốc KHÔNG sập — dò 03.12: cả /api/kh/dang-nhap/* lẫn /api/pos/auth/login) — giữ làm ca
  // "vẫn trả lỗi chung, không sập" sau vá. T2d–e: thêm khách ở quầy (registrations.js POST — notes / requested_product đi thẳng xuống tx.run) — gốc SIGABRT.
  const ROUTE = [
    ['T2a POST /api/kh/dang-nhap/mat-khau mat_khau = {} (công khai)', 'POST', '/api/kh/dang-nhap/mat-khau', { sdt: '0901234567', mat_khau: {} }],
    ['T2b POST /api/kh/dang-nhap/xac-minh ten = {a:1} (công khai)', 'POST', '/api/kh/dang-nhap/xac-minh', { sdt: '0901234567', ma: '123456', ten: { a: 1 } }],
    ['T2c POST /api/pos/auth/login username = [] (công khai)', 'POST', '/api/pos/auth/login', { username: [], password: 'x' }],
    ['T2d POST /api/pos/registrations notes = {a:1} (thêm khách ở quầy)', 'POST', '/api/pos/registrations', { phone: '0901234567', name: 'Khách', notes: { a: 1 } }, true],
    ['T2e POST /api/pos/registrations requested_product = [] (thêm khách ở quầy)', 'POST', '/api/pos/registrations', { phone: '0901234568', name: 'Khách', requested_product: [] }, true],
  ];
  for (const [ten, method, duong, than, canVe] of ROUTE) {
    const f = chepKho(KHO_MAU, path.join(THU_MUC, 't2_' + ROUTE.findIndex((r) => r[0] === ten) + '.db'));
    const m = await batMayChu(f);
    const ve = canVe ? (await hoi(m.cong, 'POST', '/api/pos/auth/login', { username: 'admin', password: 'admin123' })).j.token : null;
    const r = await hoi(m.cong, method, duong, than, ve);
    await ngu(200);
    const sau = await hoi(m.cong, 'POST', '/api/pos/auth/login', { username: 'admin', password: 'admin123' });
    const thoat = m.thoat();
    await m.tat();
    ca(`${ten} → lỗi ≥ 400 không lộ nội bộ, máy chủ sống, đăng nhập sau đó 200`,
      thoat === null && r.status >= 400 && r.status < 600 && !LO_NOI_BO.test(r.t) && sau.status === 200, [r.status, r.t.slice(0, 120), sau.status, thoat]);
  }

  // ═══ I — nối vào bộ kiểm ═══
  muc('I — nối vào bộ kiểm');
  ca('I1 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_BAOMATPOS2\.js'\)/.test(doc('kiem_tra_truoc_khi_giao.js')));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { console.log('✗ sập: ' + (e && e.stack || e)); try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* */ } process.exit(2); });
