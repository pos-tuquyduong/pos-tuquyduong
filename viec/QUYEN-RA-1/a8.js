#!/usr/bin/env node
/**
 * QUYEN-RA-1 A8 — máy chủ GỐC so máy chủ MỚI: không ai mất / thêm việc ngoài dòng chủ quán duyệt (ke_hoach.md §3.2).
 *
 *   python3 cong_cu/ban_sao_goc.py 3848f804^ <nháp>/goc_a8      (bản sao server/ của code gốc, ngoài kho)
 *   node viec/QUYEN-RA-1/a8.js <nháp>/goc_a8/server               → so GỐC với MỚI (server/ của kho)
 *   node viec/QUYEN-RA-1/a8.js <nháp>/goc_a8/server --doi-chung   → ĐỐI CHỨNG: GỐC so GỐC, phải 0 khác
 *   node viec/QUYEN-RA-1/a8.js <gốc>/server --moi <bản sao đột biến>/server   (dot_bien.py dùng)
 *
 * Chạy tay, KHÔNG vào npm test (so với commit gốc cố định — sau gộp sẽ cũ; về sau A7 của thu_QUYENRA1 canh).
 * Đường: `python3 viec/QUYEN-RA-1/ra_quyen.py --json`, chỉ /api/pos, `:tham_so` = 1; thân {} cho đường ghi; GET trước, DELETE sau cùng.
 * Mỗi (cấu hình, vai) một kho chép MỚI cho mỗi bản; cấu hình đặt lên kho của GỐC TRƯỚC khi bản MỚI khởi động (069 chạy như nâng cấp thật).
 * So: (1) "403 hay không" từng (đường, vai, cấu hình); (2) bảng pos_permissions sau khởi động (vai quản lý / nhân viên).
 * Đỏ khi: khác ngoài DUYET · có ô 401 (vé sai) · bảng quyền lệch. Ô 500 / hết giờ in ra để đọc (cùng ở hai bản thì không tính khác).
 * Giới hạn: đường bị chặn TRƯỚC cổng (404 / 400 vì :id = 1) không thấy cổng; quyền dùng trong thân hàm sau phép kiểm dữ liệu cũng không thấy.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

const KHO = path.join(__dirname, '..', '..');
const VAI = ['owner', 'manager', 'staff'];
const CAU_HINH = ['moi', 'bat_het', 'tat_het', 'chi_users', 'chi_settings'];
// Khác biệt chủ quán DUYỆT (06.12): Q5 xem cài đặt tích điểm theo manage_promotions; logo hoá đơn gác manage_settings.
const DUYET = new Set(['GET /api/pos/loyalty/tich-diem', 'POST /api/pos/settings/logo', 'DELETE /api/pos/settings/logo']);
const HET_GIO = 6000;
// Mọi khoá quyền của code GỐC (users.js GET allPermissions + khoá kho / nd / ô chết) — cấu hình đặt ĐỦ cho cả hai vai
const KHOA_CU = ['view_customer_balance', 'topup_balance', 'adjust_balance', 'view_reports', 'manage_products', 'manage_users', 'approve_refund',
  'export_data', 'import_data', 'cancel_order', 'view_all_orders', 'manage_promotions', 'manage_permissions', 'manage_settings', 'manage_orders',
  'refund_package', 'xac_nhan_ck_tay', 'xoa_pin_khach', 'cap_hang', 'sua_ngay_sinh', 'kho_sua_nguyen_lieu', 'kho_chinh_tay', 'kho_xuat_khong_duyet',
  'nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap'];

// ───────────────────────── tiến trình CON: một máy chủ, một kho, một vai ─────────────────────────
async function con() {
  const [, , , sv, fileKho, vai, cong, cauHinh, cheDo] = process.argv;
  const kn = require.resolve(path.join(sv, 'ketNoiKho.js'));
  require.cache[kn] = { id: kn, filename: kn, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + fileKho } }), diaChiSX: () => '', FILE_THU: fileKho } };
  const db = require(path.join(sv, 'database.js'));
  if (cheDo === 'gieo') {   // chỉ dựng kho bằng code GỐC rồi đặt cấu hình quyền
    await db.initDatabase();
    // ĐỦ dòng cho mọi khoá cũ (kho gốc không gieo sẵn manage_settings / manage_orders / nd_* … — chỉ có khi chủ quán tick)
    const bat = (k) => (cauHinh === 'bat_het' ? 1 : cauHinh === 'chi_users' ? Number(k === 'manage_users') : cauHinh === 'chi_settings' ? Number(k === 'manage_settings') : 0);
    for (const k of KHOA_CU) for (const r of ['manager', 'staff']) {
      await db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, '2026-12-06T00:00:00')
        ON CONFLICT(role, permission) DO UPDATE SET allowed = excluded.allowed`, [r, k, bat(k)]);
    }
    process.stdout.write(JSON.stringify({ ok: true }) + '\n');
    process.exit(0);
  }
  process.env.PORT = cong;
  console.log = () => {}; console.warn = () => {}; console.info = () => {};
  require(path.join(sv, 'index.js'));
  const goc = `http://127.0.0.1:${cong}/api/pos`;
  let len = false;
  for (let i = 0; i < 300 && !len; i++) {
    try { len = (await fetch(goc + '/health')).ok; } catch { /* chưa lên */ }
    if (!len) await new Promise((ok) => setTimeout(ok, 100));
  }
  if (!len) throw new Error(`máy chủ ${sv} không lên ở cổng ${cong} sau 30 s`);
  const bang = await db.query("SELECT role, permission, allowed FROM pos_permissions WHERE role IN ('manager', 'staff') ORDER BY role, permission");
  await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', ['a8_' + vai, 'x', 'a8', vai]);
  const u = await db.queryOne('SELECT id FROM pos_users WHERE username = ?', ['a8_' + vai]);
  const jwt = require(path.join(KHO, 'node_modules', 'jsonwebtoken'));
  const ve = jwt.sign({ userId: u.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const duong = JSON.parse(fs.readFileSync(0, 'utf8'));
  const kq = {};
  for (const d of duong) {
    const url = goc + d.duong.replace(/^\/api\/pos/, '').replace(/:\w+/g, '1');
    const ac = new AbortController(); const h = setTimeout(() => ac.abort(), HET_GIO);
    try {
      const r = await fetch(url, { method: d.pp, signal: ac.signal, headers: { Authorization: 'Bearer ' + ve, 'Content-Type': 'application/json' },
        body: d.pp === 'GET' ? undefined : '{}' });
      kq[`${d.pp} ${d.duong}`] = r.status;
      await r.arrayBuffer().catch(() => {});
    } catch { kq[`${d.pp} ${d.duong}`] = 'het_gio'; } finally { clearTimeout(h); }
  }
  process.stdout.write('\n@@A8@@' + JSON.stringify({ bang, kq }) + '\n');
  process.exit(0);
}

// ───────────────────────── tiến trình CHA ─────────────────────────
function chayCon(args, vao) {
  return new Promise((ok, hong) => {
    const p = spawn(process.execPath, [__filename, '--con', ...args], { cwd: KHO, env: { ...process.env, JWT_SECRET: 'a8_khoa_thu_' + process.pid, NODE_ENV: 'test' } });
    let ra = '', loi = '';
    p.stdout.on('data', (b) => { ra += b; });
    p.stderr.on('data', (b) => { loi += b; });
    const h = setTimeout(() => p.kill('SIGKILL'), 600000);
    p.on('close', (c) => {
      clearTimeout(h);
      const i = ra.lastIndexOf('@@A8@@');
      if (args[5] === 'gieo') return c === 0 ? ok(null) : hong(new Error('gieo hỏng: ' + loi.slice(-300)));
      if (i < 0) return hong(new Error(`con sập (thoát ${c}): ${loi.slice(-400)}`));
      ok(JSON.parse(ra.slice(i + 6).split('\n')[0]));
    });
    p.stdin.end(vao || '');
  });
}

async function chaChay() {
  const svGoc = path.resolve(process.argv[2] || '');
  if (!fs.existsSync(path.join(svGoc, 'index.js'))) { console.error('cách dùng: node viec/QUYEN-RA-1/a8.js <gốc>/server [--doi-chung | --moi <server>]'); process.exit(2); }
  const iM = process.argv.indexOf('--moi');
  const svMoi = process.argv.includes('--doi-chung') ? svGoc : path.resolve(iM > 0 ? process.argv[iM + 1] : path.join(KHO, 'server'));
  const duong = JSON.parse(execFileSync('python3', [path.join(__dirname, 'ra_quyen.py'), '--json'], { cwd: KHO, encoding: 'utf8' }))
    .filter((d) => d.duong.startsWith('/api/pos/') && !d.duong.startsWith('/api/pos/auth'));
  const thu = { GET: 0, POST: 1, PUT: 1, PATCH: 1, DELETE: 2 };
  duong.sort((a, b) => thu[a.pp] - thu[b.pp]);
  const vao = JSON.stringify(duong);
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'a8_quyenra1_'));
  console.log(`A8: ${duong.length} đường × ${VAI.length} vai × ${CAU_HINH.length} cấu hình · GỐC ${svGoc} · MỚI ${svMoi}`);
  let cong = 42000 + (process.pid % 500) * 20;
  const viec = [];
  for (const ch of CAU_HINH) {
    let mau = null;
    if (ch !== 'moi') { mau = path.join(tam, `mau_${ch}.db`); await chayCon([svGoc, mau, 'owner', '0', ch, 'gieo']); }
    for (const vai of VAI) {
      for (const ban of ['goc', 'moi']) {
        const f = path.join(tam, `${ch}_${vai}_${ban}.db`);
        if (mau) fs.copyFileSync(mau, f);
        viec.push({ ch, vai, ban, args: [ban === 'goc' ? svGoc : svMoi, f, vai, String(cong++), ch, 'chay'] });
      }
    }
  }
  const kq = new Map();
  for (let i = 0; i < viec.length; i += 6) {
    const lo = viec.slice(i, i + 6);
    const r = await Promise.all(lo.map((v) => chayCon(v.args, vao)));
    lo.forEach((v, j) => kq.set(`${v.ch}|${v.vai}|${v.ban}`, r[j]));
  }
  fs.rmSync(tam, { recursive: true, force: true });

  const khac = [], khacDuyet = [], o401 = [], o500 = [], lechBang = [];
  const thay = new Set(), khoaRieng = new Set();
  const dangNhap = new Set(duong.filter((d) => d.cong.includes('đăng nhập')).map((d) => `${d.pp} ${d.duong}`));
  for (const ch of CAU_HINH) for (const vai of VAI) {
    const g = kq.get(`${ch}|${vai}|goc`), m = kq.get(`${ch}|${vai}|moi`);
    for (const k of Object.keys(g.kq)) {
      const a = g.kq[k], b = m.kq[k];
      // 401 ở đường dùng khoá riêng (trạm in, màn khách, sao lưu tự động — ra_quyen không ghi "đăng nhập") là đúng thiết kế: chỉ tính khi hai bản khác nhau
      if ((a === 401 || b === 401) && (dangNhap.has(k) || a !== b)) o401.push(`${ch}/${vai} ${k}: ${a} → ${b}`);
      else if (a === 401) khoaRieng.add(k);
      if ((a === 500 || a === 'het_gio' || b === 500 || b === 'het_gio') && a !== b) o500.push(`${ch}/${vai} ${k}: ${a} → ${b}`);
      if (ch === 'tat_het' && vai === 'staff' && b === 403) thay.add(k);
      if ((a === 403) !== (b === 403)) (DUYET.has(k) ? khacDuyet : khac).push(`${ch}/${vai} ${k}: ${a} → ${b}`);
    }
    if (vai !== 'owner') continue;   // bảng quyền giống nhau ở cả ba vai của một cấu hình — so một lần
    const gia = (bg, r, p) => bg.find((x) => x.role === r && x.permission === p)?.allowed;
    for (const x of g.bang) {
      if (Number(gia(m.bang, x.role, x.permission)) !== Number(x.allowed)) lechBang.push(`${ch}: ${x.role}.${x.permission} ${x.allowed} → ${gia(m.bang, x.role, x.permission)}`);
    }
    if (ch !== 'moi' && svMoi !== svGoc) {
      for (const [moi, cu] of [['sua_khach', 'manage_users'], ['sua_mon_gia', 'manage_settings']]) for (const r of ['manager', 'staff']) {
        if (Number(gia(m.bang, r, moi)) !== Number(gia(g.bang, r, cu))) lechBang.push(`${ch}: ${r}.${moi} = ${gia(m.bang, r, moi)} ≠ ${cu} gốc ${gia(g.bang, r, cu)} (069)`);
      }
    }
  }
  const inDs = (ten, ds, toiDa = 40) => { console.log(`${ten}: ${ds.length}`); ds.slice(0, toiDa).forEach((s) => console.log('   ' + s)); if (ds.length > toiDa) console.log(`   … ${ds.length - toiDa} dòng nữa`); };
  inDs('KHÁC ngoài dòng duyệt (phải 0)', khac);
  inDs('KHÁC trong dòng chủ quán duyệt (Q5, logo)', khacDuyet);
  inDs('ô 401 (vé sai — phải 0)', o401);
  inDs('bảng pos_permissions lệch (phải 0)', lechBang);
  inDs('đường khoá riêng, 401 ở cả hai bản (không phải vé nhân viên — không so được cổng)', [...khoaRieng]);
  inDs('ô 500 / hết giờ chỉ ở một bản (đọc)', o500, 15);
  console.log(`cổng THẤY được (nhân viên, "tắt hết" → 403 ở bản MỚI): ${thay.size}/${duong.length} đường`);
  const dat = !khac.length && !o401.length && !lechBang.length;
  console.log(`A8 ${svMoi === svGoc ? 'ĐỐI CHỨNG' : ''}: ${dat ? 'ĐẠT' : 'KHÔNG ĐẠT'} — ${khac.length} khác · ${o401.length} ô 401 · ${lechBang.length} lệch bảng`);
  process.exit(dat ? 0 : 1);
}

if (process.argv[2] === '--con') con().catch((e) => { process.stderr.write(String(e && e.stack)); process.exit(3); });
else chaChay().catch((e) => { console.error('A8 sập: ' + e.message); process.exit(2); });
