#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  GIẢ LẬP QUẦY POS (TU-CHAY-4) — "một ngày bán hàng trong vài chục giây"
 * ═══════════════════════════════════════════════════════════════════════════
 *  Chạy ở GỐC kho:  node cong_cu/gia_lap/chay.js [--may-chu <thư mục server>] [--den-kb <n>]
 *                   [--cau-hinh <cau_hinh.json>] [--chi-kiem-an-toan]
 *
 *  Bật NGUYÊN server/index.js thật (đúng route, middleware, thứ tự mount như
 *  production) trên một file kho TẠM, trỏ SX vào một SX giả ghi lại vân tay,
 *  thêm trễ ~40 ms vào MỌI lệnh tới kho trong lúc chạy kịch bản (bài học P19),
 *  chạy kich_ban.js như nhân viên bấm, và sau MỖI kịch bản kiểm bat_bien.js
 *  (SQL chỉ đọc, KHÔNG cộng trễ — LUOI-1 A1: kiểm sổ đọc tuần tự, không có gì
 *  chồng nhau). Trễ bật lại và SX giả hết lỗi TRƯỚC mỗi kịch bản.
 *
 *  AN TOÀN (A1, A2): thấy biến môi trường của máy thật → TỪ CHỐI, thoát 3.
 *  Không đọc .env, không chạm data/, không nối Turso (DON-DEP-1: thư mục tạm / --kho nằm trong data/ của kho thật, hay --kho đã có kho.db
 *  → TỪ CHỐI, thoát 3). Kho tạm xoá khi xong,
 *  kể cả khi sập. File này giữ phần an toàn — kịch bản và bất biến nằm ở
 *  file riêng để việc sau sửa chúng mà không mở được phần này (F3).
 *
 *  CHIA LƯỢT (TACH-GL): kịch bản chia thành các lượt (LUOT trong kich_ban.js). Tiến trình CHA sinh mọi lượt CÙNG LÚC, mỗi
 *  lượt một tiến trình con (--luot k: kho tạm, máy chủ, SX giả riêng) — thời gian chủ yếu là CHỜ trễ, không tốn CPU.
 *
 *  Thoát: 0 ĐẠT · 1 KHÔNG ĐẠT (lệch bất biến / HTTP / chia lượt) · 2 sập (một lượt sập, cha bị SIGTERM) · 3 từ chối chạy.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..');
const thamSo = (ten, macDinh) => { const i = process.argv.indexOf(ten); return i > 0 ? process.argv[i + 1] : macDinh; };
const CAU_HINH = path.resolve(thamSo('--cau-hinh', path.join(GOC, 'tu_chay', 'cau_hinh.json')));
const DEN_KB = Number(thamSo('--den-kb', 1e9));
const TRE_MS = 40;
const viet = (s) => process.stdout.write(s + '\n');

// ── A1 · trước MỌI require của máy chủ ──────────────────────────────────────
const BIEN_MAY_THAT = /^(TURSO_.*|DATABASE_URL|SX_API_URL|SX_API_URL_THU|SX_API_KEY|JWT_SECRET|POS_SERVICE_API_KEY)$/;
function kiemAnToan() {
  let mien = null;
  try { mien = JSON.parse(fs.readFileSync(CAU_HINH, 'utf8')).ten_mien_production; } catch { /* hỏng = từ chối */ }
  if (!Array.isArray(mien) || !mien.length || mien.some((m) => typeof m !== 'string' || !m)) {
    return `không đọc được ten_mien_production trong ${CAU_HINH}`;
  }
  const bien = process.env;
  const xau = Object.keys(bien).filter((t) => BIEN_MAY_THAT.test(t) || mien.some((m) => String(bien[t]).toLowerCase().includes(m.toLowerCase())));
  return xau.length ? `môi trường có biến của máy thật: ${xau.join(', ')} (không in giá trị)` : '';
}
const lyDo = kiemAnToan();
if (lyDo) { viet(`Giả lập: TỪ CHỐI chạy — ${lyDo}`); process.exit(3); }
// ── DON-DEP-1 · KHOÁ kho thật: thư mục tạm của giả lập (os.tmpdir(); --kho của lượt thì kiểm ở dưới) mà nằm TRONG hoặc TRÙNG `data/` của kho
// thật → TỪ CHỐI trước khi tạo bất cứ gì (thư mục, kho, máy chủ). `data/` canh: của cây chứa file này + của máy chủ đang chạy (--may-chu →
// `../data`, đúng nơi ketNoiKho.js trỏ file kho thử `pos_thu.db`). So theo realpath từng thư mục — TMPDIR đặt vào data/, hay liên kết
// `gia_lap_xxxxxx → data/`, đều bị bắt; thư mục CẠNH data/ (tiền tố tên giống) thì không.
const duongThat = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
function khoTamTrongKhoThat(duong) {
  const may = duongThat(path.resolve(thamSo('--may-chu', '') || path.join(GOC, 'server')));   // thiếu giá trị → như không truyền (main() sập thoát 2 như cũ)
  const tam = duongThat(duong);
  for (const kho of [path.join(duongThat(GOC), 'data'), path.join(may, '..', 'data')].map(duongThat)) {
    if ((tam + path.sep).startsWith(kho + path.sep)) return kho;   // cả hai đã realpath: bằng hoặc bên trong; `data_ke_ben` cạnh data/ không khớp
  }
  return '';
}
const trongKho = khoTamTrongKhoThat(os.tmpdir());
if (trongKho) { viet(`Giả lập: TỪ CHỐI chạy — thư mục tạm nằm trong data/ của kho thật: ${trongKho}`); process.exit(3); }
if (process.argv.includes('--chi-kiem-an-toan')) { viet('Giả lập: an toàn: qua'); process.exit(0); }

// ── TACH-GL · chế độ: CÓ --luot = tiến trình lượt (con), KHÔNG = cha — theo SỰ CÓ MẶT, không theo giá trị (giá trị hỏng mà rơi về
// cha thì cha tự sinh lại chính nó mãi — soát vòng 3). --luot phải là số nguyên ≥ 1. --kho chỉ dành cho lượt: cha nhận --kho từ
// người gọi thì TỪ CHỐI (cha chuyển nguyên đối số xuống con, thamSo lấy lần ĐẦU → --kho lạ sẽ đè kho cha tạo rồi bị xoá).
const LA_CON = process.argv.includes('--luot');
const LUOT_K = LA_CON ? Number(thamSo('--luot', '')) : 0;
if (LA_CON && !/^[1-9]\d*$/.test(String(thamSo('--luot', '')))) { viet(`Giả lập: TỪ CHỐI chạy — --luot phải là số nguyên ≥ 1: ${thamSo('--luot') ?? '(thiếu)'}`); process.exit(3); }
// --luot vượt số lượt (chat soát thay vòng 4): LUOT[k - 1] không có → không được chạy (kich_ban.js không require gì — nạp sớm an toàn).
// Nạp hỏng (cú pháp, thiếu LUOT) = SẬP thoát 2 như mọi lỗi nạp khác — KHÔNG để văng thô (node thoát 1 = nhầm thành KHÔNG ĐẠT).
let SO_LUOT = 0;
try { SO_LUOT = require('./kich_ban.js').LUOT.length; } catch (e) { viet(`Giả lập: SẬP — nạp kich_ban.js: ${String(e && e.message).split('\n')[0]}`); process.exit(2); }
if (LA_CON && LUOT_K > SO_LUOT) { viet(`Giả lập: TỪ CHỐI chạy — --luot ${LUOT_K} vượt số lượt (${SO_LUOT})`); process.exit(3); }
if (!LA_CON && process.argv.includes('--kho')) { viet('Giả lập: TỪ CHỐI chạy — --kho chỉ dành cho tiến trình lượt (cha tự tạo kho cho từng lượt)'); process.exit(3); }

// ── TACH-GL · CHA (không có --luot): không nạp máy chủ; tạo kho tạm cho từng lượt và dọn lúc thoát. Sinh MỌI lượt (LUOT, kich_ban.js) CÙNG LÚC — mỗi lượt một
// tiến trình = chính file này + --luot k, nên A1 ở trên chạy lại trong con TRƯỚC mọi require máy chủ. --den-kb n: chỉ lượt chứa
// KB n, tới KB n (mọi phụ thuộc của một KB nằm trong lượt của nó, ở KB nhỏ hơn — viec/TACH-GL/ke_hoach.md mục 2, 6). Gộp: dòng
// lệch của con (SỐ GỐC), mỗi KB phải chạy đúng một lần, số bất biến lấy từ con; dòng CUỐI luôn là dòng kết luận (thu_gia_lap đọc
// dòng cuối). Cha bị SIGTERM/SIGINT hoặc một lượt sập → SIGTERM mọi lượt còn chạy (con dọn kho), chờ, quá 10 s thì SIGKILL.
async function cha() {
  const { spawn } = require('child_process');
  const { KICH_BAN, LUOT } = require('./kich_ban.js');
  const rut = DEN_KB <= KICH_BAN.length;
  // --den-kb 0 (hay âm): lượt RỖNG — một lượt chỉ khởi động + dựng dữ liệu, 0 kịch bản (đo khởi động; giữ nghĩa trước chia lượt).
  const chon = DEN_KB < 1 ? LUOT.slice(0, 1) : rut ? LUOT.filter((l) => l.includes(DEN_KB)) : LUOT;
  const phai = DEN_KB < 1 ? [] : rut ? [...new Set([DEN_KB, ...chon.flat().filter((n) => n <= DEN_KB)])] : KICH_BAN.map((_, i) => i + 1);
  const kq = [];
  // Kho tạm của từng lượt: CHA tạo, CHA xoá lúc thoát (con vẫn tự xoá khi cha chết — T5). Con bị SIGKILL (không đáp SIGTERM trong
  // 10 s lúc máy tải nặng — đang trong khối đồng bộ nạp máy chủ) hay chết trước khi cài xử lý tín hiệu thì không tự dọn được.
  const khoCon = [];
  process.on('exit', () => khoCon.forEach((d) => { try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* bỏ qua */ } }));
  let ket = null;   // dừng sớm: { dong: dòng kết luận, ma: mã thoát }
  const dungHet = (dong, ma) => {
    if (ket) return;
    ket = { dong, ma };
    for (const r of kq) if (r.ma === undefined) r.con.kill('SIGTERM');
    setTimeout(() => kq.forEach((r) => r.ma === undefined && r.con.kill('SIGKILL')), 10000).unref();
  };
  for (const tin of ['SIGTERM', 'SIGINT']) process.on(tin, () => dungHet(`Giả lập: SẬP — cha nhận ${tin}, đã dừng mọi lượt`, 2));
  const mo = (luot) => new Promise((xong) => {
    const k = LUOT.indexOf(luot) + 1;
    const kho = fs.mkdtempSync(path.join(os.tmpdir(), 'gia_lap_'));
    khoCon.push(kho);
    const con = spawn(process.execPath, [__filename, ...process.argv.slice(2), '--luot', String(k), '--kho', kho], { stdio: ['ignore', 'pipe', 'pipe', 'ipc'] });
    const r = { k, con, ra: '' };
    kq.push(r);
    viet(`  lượt ${k}/${LUOT.length} pid ${con.pid} · KB ${luot.join(',')}`);
    con.stdout.setEncoding('utf8');   // khúc 64 KB không cắt giữa ký tự nhiều byte (→, ✗, Lượt) — mất dòng lệch thì đột biến ra LẠC
    con.stderr.setEncoding('utf8');
    con.stdout.on('data', (d) => { r.ra += d; });
    con.stderr.on('data', (d) => { r.ra += d; });
    // Không sinh được con (vd EAGAIN lúc máy tải nặng): vẫn kết thúc bằng dòng SẬP — lỗi phát qua sự kiện, cha().catch không bắt.
    con.on('error', (e) => { if (r.ma === undefined) r.ma = 'loi'; dungHet(`Giả lập: SẬP — không sinh được lượt ${k}: ${e.message}`, 2); xong(); });
    con.on('close', (ma, tin) => {
      r.ma = ma ?? tin;
      viet(`  lượt ${k} đóng: ${r.ma}`);
      const cuoiCon = r.ra.trim().split('\n').pop();
      if (ma === 3) dungHet(cuoiCon, 3);
      else if (ma !== 0 && ma !== 1) dungHet(/^Giả lập: SẬP/.test(cuoiCon) ? cuoiCon : `Giả lập: SẬP — lượt ${k} ${ma === null ? 'chết vì ' + tin : 'thoát ' + ma}`, 2);
      xong();
    });
  });
  await Promise.all(chon.map(mo));
  if (ket) {   // dừng sớm: vẫn in dòng lệch của các lượt đã xong (chẩn đoán), dòng kết luận ở CUỐI
    kq.forEach((r) => r.ra.split('\n').filter((l) => /^\s*✗ /.test(l)).forEach((l) => viet('  ' + l.trim())));
    viet(ket.dong);
    process.exit(ket.ma);
  }
  const lech = [];
  const dem = new Map(phai.map((n) => [n, 0]));
  const bb = new Set();
  for (const r of kq) {
    const t = r.ra.match(/^Lượt \d+: KB ([\d,]*) · (\d+) bất biến.*$/m);
    if (t) viet(t[0]);
    r.ra.split('\n').filter((l) => /^\s*✗ /.test(l)).forEach((l) => lech.push(l.trim().slice(2)));
    if (!t || (r.ma === 1 && !/^\s*✗ /m.test(r.ra))) { lech.push(`chia lượt → lượt ${r.k} thoát ${r.ma} không kèm kết quả`); continue; }
    for (const n of t[1].split(',').filter(Boolean)) dem.set(+n, (dem.get(+n) || 0) + 1);
    bb.add(+t[2]);
  }
  for (const [n, c] of dem) if (c !== 1) lech.push(`chia lượt → KB${n} chạy ${c} lần`);
  if (bb.size > 1) lech.push(`chia lượt → số bất biến các lượt khác nhau: ${[...bb].join(', ')}`);
  const tongCha = `Giả lập: ${[...dem.values()].reduce((s, c) => s + c, 0)} kịch bản · ${[...bb][0] ?? 0} bất biến`;
  lech.forEach((l) => viet('  ✗ ' + l));
  viet(lech.length ? `${tongCha} · KHÔNG ĐẠT (${lech.length} lệch)` : `${tongCha} · ĐẠT`);
  process.exit(lech.length ? 1 : 0);
}

// ── A2 · kho tạm (chỉ tiến trình lượt), xoá kể cả khi sập ──────────────────
// Kho do cha tạo (--kho) — chỉ nhận thư mục `gia_lap_xxxxxx` nằm NGAY trong thư mục tạm (sẽ bị xoá lúc thoát: không bao giờ nhận
// đường khác). Chạy thẳng `--luot k` không có --kho (công cụ đo) thì tự tạo. Cài xử lý tín hiệu TRƯỚC khi tạo kho (không khe).
const KHO = thamSo('--kho', '');
// TU-CHAY-5 D1: --kho chỉ từ CHA (sinh lượt có kênh IPC — process.send). Gọi thẳng `--luot k --kho <kho của giả lập khác>` thì kho đó
// bị xoá lúc thoát → TỪ CHỐI. Dòng riêng: neo đột biến TACH-GL đọc nguyên dòng dưới. `--luot k` không --kho (công cụ đo) vẫn chạy.
if (KHO && !process.send) { viet('Giả lập: TỪ CHỐI chạy — --kho chỉ nhận từ tiến trình cha (kênh IPC)'); process.exit(3); }
if (KHO && !(path.dirname(path.resolve(KHO)) === path.resolve(os.tmpdir()) && /^gia_lap_\w{6}$/.test(path.basename(KHO))
  && fs.statSync(KHO, { throwIfNoEntry: false })?.isDirectory())) { viet(`Giả lập: TỪ CHỐI chạy — --kho không phải kho tạm gia_lap_ của thư mục tạm: ${KHO}`); process.exit(3); }
if (KHO && khoTamTrongKhoThat(KHO)) { viet(`Giả lập: TỪ CHỐI chạy — --kho nằm trong data/ của kho thật: ${KHO}`); process.exit(3); }
if (KHO && fs.lstatSync(path.join(KHO, 'kho.db'), { throwIfNoEntry: false })) { viet(`Giả lập: TỪ CHỐI chạy — --kho đã có kho.db (kho tạm của cha luôn là thư mục mới, rỗng): ${KHO}`); process.exit(3); }
if (LA_CON) {
  for (const tin of ['SIGTERM', 'SIGINT']) process.on(tin, () => process.exit(2));   // cha / bộ kiểm hết giờ gửi SIGTERM → vẫn dọn
  process.on('disconnect', () => process.exit(2));   // TACH-GL: cha chết (kể cả SIGKILL) → kênh IPC đứt → tự thoát + dọn kho
}
const THU_MUC = LA_CON ? KHO || fs.mkdtempSync(path.join(os.tmpdir(), 'gia_lap_')) : '';
if (LA_CON) process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const sap = (e) => { viet(`Giả lập: SẬP — ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' · ') : e}`); process.exit(2); };

// TU-THU-1: main(moThu) — moThu = { thuMuc } (cong_cu/tu_thu) → dựng máy + dữ liệu mẫu trên kho TẠM đó rồi TRẢ máy, không chạy kịch bản.
async function main(moThu) {
  const MAY_CHU = fs.realpathSync(path.resolve(thamSo('--may-chu', path.join(GOC, 'server'))));
  const tim = (ten) => require.resolve(ten, { paths: [MAY_CHU] });
  const datCache = (p, exports) => { require.cache[p] = { id: p, filename: p, loaded: true, exports }; };
  // Log của máy chủ (mỗi request một dòng) không phải kết quả — tắt; kết quả in bằng viet().
  console.log = () => {}; console.warn = () => {}; console.error = () => {};

  // B2 · KHO-3a: POS ngắt hẳn SX — không còn SX giả; bán trừ kho POS trong cùng giao dịch đơn (bất biến I7 soát phiếu bán).

  // A2 · kho qua ketNoiKho (nơi DUY NHẤT quyết định kết nối — P8), như cong_cu/thu_P20.js.
  const FILE_KHO = path.join(moThu ? moThu.thuMuc : THU_MUC, 'kho.db');
  datCache(path.join(MAY_CHU, 'ketNoiKho.js'), {
    laMayThu: () => true,
    cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }),
    FILE_THU: FILE_KHO,
  });
  datCache(tim('dotenv'), { config: () => ({ parsed: {} }) });   // .env của máy KHÔNG bao giờ được nạp

  // B3 · trễ mạng: bọc client libsql; đo thời gian thật của từng lệnh để tự kiểm trễ đang bật.
  let treMs = 0;
  const doLenh = [];
  const tre = (f) => async (...a) => {
    if (!treMs) return f(...a);
    const t0 = Date.now();
    await new Promise((ok) => setTimeout(ok, treMs));
    try { return await f(...a); } finally { doLenh.push(Date.now() - t0); }
  };
  const boc = (doi, ten) => new Proxy(doi, {
    get(t, k) {
      const v = t[k];
      if (typeof v !== 'function') return v;
      if (ten.includes(k)) return tre(v.bind(t));
      return v.bind(t);
    },
  });
  const libsql = require(tim('@libsql/client'));
  datCache(tim('@libsql/client'), { ...libsql, createClient: (ch) => {
    const c = libsql.createClient(ch);
    const tx = c.transaction.bind(c);
    return new Proxy(boc(c, ['execute', 'batch']), {
      get(t, k) { return k === 'transaction' ? tre(async (...a) => boc(await tx(...a), ['execute', 'commit', 'rollback'])) : t[k]; },
    });
  } });

  // Khoá GIẢ — chỉ đặt SAU phép kiểm A1.
  const bienGia = process.env;
  bienGia.JWT_SECRET = 'gia_lap_' + crypto.randomBytes(16).toString('hex');   // ngẫu nhiên: giả lập song song không trùng khoá
  bienGia.POS_SERVICE_API_KEY = 'khoa_dich_vu_gia_lap';
  // Cổng 0: hệ điều hành cấp cổng lúc index.js listen; bắt đúng máy chủ đó để đọc cổng THẬT. Không "mượn cổng rồi đóng"
  // (TOCTOU — soát vòng 2 bắt: giả lập song song lấy mất cổng, yêu cầu rơi sang máy khác → 401).
  bienGia.PORT = '0';
  const listenGoc = http.Server.prototype.listen;
  let mayPos = null;
  http.Server.prototype.listen = function (...a) { mayPos = mayPos || this; return listenGoc.apply(this, a); };

  // Móc trước giao dịch (KB11): vá database.js TRƯỚC khi route lấy beginTransaction (orders.js:13).
  const db = require(path.join(MAY_CHU, 'database.js'));
  const txGoc = db.beginTransaction;
  const moc = { truocTx: null };
  db.beginTransaction = async (...a) => { const m = moc.truocTx; moc.truocTx = null; if (m) await m(); return txGoc(...a); };

  // B1 · máy chủ THẬT: nạp nguyên index.js (tự initDatabase rồi mới listen).
  require(path.join(MAY_CHU, 'index.js'));
  for (let i = 0; !mayPos?.listening; i++) {
    if (i > 100) throw new Error('máy chủ không lên sau 10 s');
    await new Promise((ok) => setTimeout(ok, 100));
  }
  http.Server.prototype.listen = listenGoc;
  const goc = `http://127.0.0.1:${mayPos.address().port}/api/pos`;
  if (!(await fetch(goc + '/health')).ok) throw new Error('máy chủ của giả lập không trả lời /health');

  const jwt = require(tim('jsonwebtoken'));
  const q = async (sql, a = []) => db.query(sql, a);
  const ctx = { db, q, moc, doLenh, soQuay: { thu: new Map(), doi: new Map(), tangMa: new Map(), giaoGoi: new Map() }, http: [] };
  const goi = async (ai, method, url, body) => {
    const headers = { 'Content-Type': 'application/json' };
    if (ai === 'dv') headers['X-Service-Key'] = bienGia.POS_SERVICE_API_KEY;
    else headers.Authorization = 'Bearer ' + ctx.token[ai];
    const r = await fetch(goc + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    let j = {};
    try { j = await r.json(); } catch { /* không phải JSON */ }
    return { ...j, status: r.status };
  };
  ctx.goi = goi;
  ctx.mong = (ten, dung, nhan) => { if (!dung) ctx.http.push(`${ten}: ${nhan}`); return dung; };

  const { KICH_BAN, dungDuLieu, LUOT } = require('./kich_ban.js');
  const { BAT_BIEN } = require('./bat_bien.js');
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nv = await db.run(`INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_gia_lap', 'x', 'Nhân viên 2', 'staff', 1)`);
  ctx.token = { chu: jwt.sign({ userId: chu.id }, bienGia.JWT_SECRET), nv: jwt.sign({ userId: Number(nv.lastInsertRowid) }, bienGia.JWT_SECRET) };
  const { dungMonThu } = require('./monThu.js');   // KHO-3a (Câu 1): món có kiểu + công thức + lô qua đường pha chế thật
  await dungMonThu(db);
  await dungDuLieu(ctx);   // B4 — tự khẳng định, sai thì ném lỗi → sập
  await dungMonThu(db);   // món dựng thêm trong dungDuLieu (món không mã SX)
  if (moThu) return { goc, ctx, db };

  const lech = [];
  const daThay = new Set();
  const tenBB = Object.keys(BAT_BIEN);
  const luot = LUOT[LUOT_K - 1];
  const daChay = [];
  for (const [i, kb] of KICH_BAN.entries()) {
    if (i + 1 > DEN_KB) break;
    if (!luot.includes(i + 1)) continue;   // TACH-GL: chỉ KB của lượt này, giữ SỐ GỐC i + 1
    daChay.push(i + 1);
    treMs = TRE_MS;   // A1: trễ bật lại TRƯỚC mỗi kịch bản
    ctx.http = [];
    try { await kb.chay(ctx); } catch (e) { ctx.http.push('SẬP giữa kịch bản: ' + e.message); }
    treMs = 0;   // A1: bất biến không cộng trễ
    for (const h of ctx.http) lech.push(`KB${i + 1} → HTTP: ${h}`);
    for (const ten of tenBB) {
      for (const l of await BAT_BIEN[ten](q, ctx)) {
        if (daThay.has(ten + l)) continue;
        daThay.add(ten + l);
        lech.push(`KB${i + 1} → ${ten}: ${l}`);
      }
    }
  }
  const tong = `Lượt ${LUOT_K}: KB ${daChay.join(',')} · ${tenBB.length} bất biến`;   // cha gộp các lượt thành dòng tổng
  if (lech.length) { lech.forEach((l) => viet('  ✗ ' + l)); viet(`${tong} · KHÔNG ĐẠT (${lech.length} lệch)`); process.exit(1); }
  viet(`${tong} · ĐẠT`);
  process.exit(0);
}

// TU-THU-1: được require (cong_cu/tu_thu) → phép A1 ở đầu file ĐÃ chạy; chỉ trao main, không tự chạy gì.
if (require.main !== module) module.exports = { main };
else if (LA_CON) main().catch(sap);
else cha().catch(sap);
