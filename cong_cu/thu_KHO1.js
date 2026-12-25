#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-1 — kho trong POS phần 1: bảng kho, nâng cấp dữ liệu đánh số, nhập danh mục từ SX, đường /api/pos/kho
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KHO1.js [--may-chu <thư mục server>]
 *  Khuôn thu_DOISOAT1.js: database.js thật + libsql thật trên kho TẠM, route thật, SX giả (đếm lệnh trừ kho).
 *  File SX mẫu bài TỰ DỰNG đúng cấu trúc phiếu ("Cấu trúc SX"), đủ các ca trùng tên của bảng tên chính thức.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_kho1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: {
    laMayThu: () => true,
    cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }),
    diaChiSX: () => '',
    FILE_THU: FILE_KHO,
  },
};
process.env.JWT_SECRET = 'thu_kho1_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (duong) => { try { return fs.readFileSync(duong, 'utf8'); } catch { return ''; } };
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const nap = (ten) => { try { return require(path.join(MAY_CHU, ten)); } catch (e) { return { loiNap: e.message }; } };
const gan = (a, b) => Math.abs(a - b) < 1e-9;

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();

  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const demSX = { tru: 0 };
  const sxOk = async () => ({ ok: true });
  // SX nối thật (đường chính ở quầy + /api/kh/menu) chỉ bật khi đo menu; còn lại SX tắt → menu dự phòng.
  let sxBat = false;
  const MON_SX = [['juice', 1, 'Hồng Tân Sinh', 'juice'], ['juice', 2, 'Lục Tân Khí', 'juice'], ['tea', 1, 'Dưỡng Nhan Lộ', 'tea'], ['caphe', 5, 'Bạc xỉu', 'caphe']]
    .map(([t, id, name, category]) => ({ sx_product_type: t, sx_product_id: id, name, category, stock_quantity: 5 }));
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => sxBat, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: async () => { demSX.tru++; return { ok: true }; }, inStockReturn: sxOk,
    callSxApi: async (duong) => (sxBat && /products-with-stock/.test(duong) ? MON_SX.map((m) => ({ ...m })) : { ok: true }) };

  const app = express();
  app.use(express.json());
  for (const r of ['don-mo-rong', 'orders', 'backup', 'products']) {
    app.use('/api/pos/' + (r === 'don-mo-rong' ? 'orders' : r), require(path.join(MAY_CHU, 'routes', r + '.js')));
  }
  const kho = nap('kho/duong.js');
  if (typeof kho === 'function') app.use('/api/pos/kho', kho);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  // Bảng chưa có (code gốc) → câu đọc / ghi trả rỗng, ca ✗ chứ không sập cả bài.
  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a).catch(() => null);
  const mot = async (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const coBang = async (ten) => (await so("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = ?", [ten])) === 1;
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chu.id };
  for (const [ten, vaiTro] of [['ql_kho1', 'manager'], ['nv_kho1', 'staff'], ['la_kho1', 'la']]) {
    nguoi[vaiTro] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)",
      [ten, ten, vaiTro])).lastInsertRowid);
  }
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '3650d' })]));
  const goiAi = async (ai, method, url, body) => {
    imLang();
    try {
      const headers = { Authorization: 'Bearer ' + the[ai] };
      if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body instanceof FormData ? body : (body ? JSON.stringify(body) : undefined) });
      const kieu = r.headers.get('content-type') || '';
      if (!kieu.includes('json')) return { status: r.status, tep: Buffer.from(await r.arrayBuffer()) };
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const goi = (method, url, body) => goiAi('chu', method, url, body);
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;
  const dem = async (bang) => ((await coBang(bang)) ? so(`SELECT COUNT(*) FROM ${bang}`) : NaN);

  console.log('\nTHỬ KHO-1 — kho trong POS phần 1');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] cấu trúc theo mục nghiệp vụ');
  for (const f of ['duong.js', 'tinh.js', 'duLieu.js', 'mon.js']) k(`A1 server/kho/${f} có`, fs.existsSync(path.join(MAY_CHU, 'kho', f)));
  k('A1b KHO-MON-1 E: Nhập từ SX bỏ — server/kho/nhapSx.js không còn', !fs.existsSync(path.join(MAY_CHU, 'kho', 'nhapSx.js')));
  const index = doc(path.join(MAY_CHU, 'index.js'));
  k('A2 index.js mount /api/pos/kho đúng MỘT lần', (index.match(/app\.use\(\s*['"]\/api\/pos\/kho['"]/g) || []).length === 1);
  const tinhSrc = doc(path.join(MAY_CHU, 'kho', 'tinh.js')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  k('A3 tinh.js THUẦN: không require, không Date / getNow', tinhSrc.length > 0 && !/require\(|\bDate\b|getNow/.test(tinhSrc));
  k('A5 trang Kho có ở client/src/pages/Kho/ + route /kho trong App.jsx + đúng một mục /kho trong Layout.jsx',
    fs.existsSync(path.join(GOC, 'client', 'src', 'pages', 'Kho', 'index.jsx'))
    && /path="kho"/.test(doc(path.join(GOC, 'client', 'src', 'App.jsx')))
    && (doc(path.join(GOC, 'client', 'src', 'components', 'Layout.jsx')).match(/to: '\/kho'/g) || []).length === 1);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] phép tính thuần (tinh.js)');
  const t = nap('kho/tinh.js');
  const fn = (ten) => (typeof t[ten] === 'function' ? t[ten] : () => { throw new Error('thiếu hàm ' + ten); });
  const thu = (f) => { try { return { kq: f() }; } catch (e) { return { loi: e }; } };
  const bangCT = {
    10: [{ nguyen_lieu_id: 1, luong: 0.07 }, { thanh_phan_id: 20, luong: 0.5 }],
    20: [{ nguyen_lieu_id: 2, luong: 0.01 }, { thanh_phan_id: 30, luong: 2 }],
    30: [{ nguyen_lieu_id: 1, luong: 0.001 }],
  };
  const tk = thu(() => fn('trienKhai')({ goc: 10, bang: bangCT }, 3));
  const lay = (ds, id) => (ds || []).find((d) => d.nguyen_lieu_id === id)?.luong;
  k('E1 trienKhai lồng 2 tầng × 3 phần: NL1 = 3×(0.07 + 0.5×2×0.001), NL2 = 3×0.5×0.01',
    !tk.loi && gan(lay(tk.kq, 1), 3 * (0.07 + 0.001)) && gan(lay(tk.kq, 2), 0.015) && tk.kq.length === 2, tk.loi?.message || JSON.stringify(tk.kq));
  const kc = thu(() => fn('trienKhai')({ goc: 1, bang: { 1: [{ thanh_phan_id: 2, luong: 1 }, { thanh_phan_id: 3, luong: 1 }],
    2: [{ nguyen_lieu_id: 9, luong: 1 }], 3: [{ thanh_phan_id: 2, luong: 1 }] } }, 1));
  k('E2 hình kim cương A→B, A→C→B KHÔNG phải vòng — NL9 = 2', !kc.loi && gan(lay(kc.kq, 9), 2), kc.loi?.message);
  const v1 = thu(() => fn('trienKhai')({ goc: 5, bang: { 5: [{ thanh_phan_id: 5, luong: 1 }] } }, 1));
  k('E3 vòng A→A → ném CONG_THUC_VONG_LAP, chuỗi [5,5]', v1.loi?.code === 'CONG_THUC_VONG_LAP' && JSON.stringify(v1.loi.chuoi) === '[5,5]',
    v1.loi ? `${v1.loi.code} ${JSON.stringify(v1.loi.chuoi)}` : 'không ném');
  const v2 = thu(() => fn('trienKhai')({ goc: 5, bang: { 5: [{ thanh_phan_id: 6, luong: 1 }], 6: [{ thanh_phan_id: 5, luong: 1 }] } }, 1));
  k('E4 vòng A→B→A → ném, chuỗi [5,6,5]', v2.loi?.code === 'CONG_THUC_VONG_LAP' && JSON.stringify(v2.loi.chuoi) === '[5,6,5]');
  const v3 = thu(() => fn('trienKhai')({ goc: 5, bang: { 5: [{ thanh_phan_id: 6, luong: 1 }], 6: [{ nguyen_lieu_id: 1, luong: 1 }] } }, 2));
  k('E5 A→B không vòng → không ném, NL1 = 2', !v3.loi && gan(lay(v3.kq, 1), 2));
  k('E6 doiDonVi 0.0125 kg → 12.5 g (hệ số 0.001) và 12.5 g → 0.0125 kg',
    !thu(() => fn('doiDonVi')(1, 1)).loi && gan(fn('doiDonVi')(0.0125, 0.001), 12.5) && gan(fn('doiDonVi')(12.5, 0.001, true), 0.0125));
  const ch = thu(() => [fn('chuanHoaTen')('  Trần   Bì '), fn('chuanHoaTen')('Táo tươi'), fn('chuanTenHienThi')('lá  DỨA')]);
  k('E7 chuanHoaTen gộp khoảng trắng + thường, GIỮ dấu; chuanTenHienThi viết hoa chữ đầu',
    !ch.loi && ch.kq[0] === 'trần bì' && ch.kq[1] === 'táo tươi' && ch.kq[2] === 'Lá dứa', JSON.stringify(ch.kq || ch.loi?.message));
  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] nâng cấp dữ liệu đánh số');
  const cauTruc = async () => JSON.stringify(await q("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY name"));
  const ctLan1 = await cauTruc();
  const nc1 = (await coBang('pos_nang_cap')) ? await q('SELECT so, ten FROM pos_nang_cap ORDER BY so') : [];
  // Số bước = số file NNN_*.js thật trong server/nang_cap (KHO-2a thêm 002) — không đếm cứng. Bước xuất `truoc` (KHACH-APP-1: chép khách SX)
  // được HOÃN khi kho thử không có SX → không có dòng; các bước còn lại phải có ĐÚNG một dòng mỗi bước (so BẰNG tập `so`).
  const tepNNN = fs.existsSync(path.join(MAY_CHU, 'nang_cap')) ? fs.readdirSync(path.join(MAY_CHU, 'nang_cap')).filter((f) => /^\d{3}_[a-z0-9_]+\.js$/.test(f)).sort() : [];
  const coTruoc = (f) => typeof nap('nang_cap/' + f).truoc === 'function';
  const soCanCo = tepNNN.filter((f) => !coTruoc(f)).map((f) => Number(f.slice(0, 3)));
  const tepTruoc = tepNNN.filter(coTruoc);
  const soBuoc = soCanCo.length;
  // DON-DEP-1 A1: trùng số / tên sai mẫu do hàm của BUOC-KHOA-1 kiểm (tập `tepNNN` ở trên chỉ để LẤY danh sách bước cần có).
  const loiSoBuoc = tepNNN.length ? nap('nang_cap/chay.js').kiemSoBuoc(fs.readdirSync(path.join(MAY_CHU, 'nang_cap'))) : [];
  const tapSo = (ds) => JSON.stringify(ds.map((r) => Number(r.so)).sort((a, b) => a - b));
  k('B1 khởi động lần 1: pos_nang_cap đủ mọi bước không HOÃN được, bước 1 là 001_kho; không trùng số / sai mẫu', soBuoc >= 1 && !loiSoBuoc.length && nc1.length === soBuoc
    && tapSo(nc1) === JSON.stringify(soCanCo) && Number(nc1[0].so) === 1 && nc1[0].ten === '001_kho', loiSoBuoc.join(' · ') || JSON.stringify(nc1));
  // Danh sách miễn HOÃN CỐ ĐỊNH, có tên — bước mới lỡ thêm `truoc` thì ĐỎ ở đây (không tự được miễn).
  k('B1c bước có truoc ĐÚNG [020_chep_khach_sx.js] và nó KHÔNG có dòng pos_nang_cap khi SX không cấu hình',
    JSON.stringify(tepTruoc) === JSON.stringify(['020_chep_khach_sx.js']) && !nc1.some((r) => tepTruoc.some((f) => Number(f.slice(0, 3)) === Number(r.so))),
    `bước có truoc: ${tepTruoc.join(', ') || 'không có'} · ${JSON.stringify(nc1.map((r) => r.so))}`);
  imLang(); await db.initDatabase(); noiLai();
  k('B2 khởi động lần 2: cấu trúc CSDL y hệt, pos_nang_cap không thêm dòng', (await cauTruc()) === ctLan1 && (await dem('pos_nang_cap')) === soBuoc
    && tapSo(await q('SELECT so FROM pos_nang_cap')) === JSON.stringify(soCanCo));
  const chay = nap('nang_cap/chay.js');
  const chayNC = (csdl, thuMuc) => (typeof chay.chayNangCap === 'function' ? chay.chayNangCap(csdl, thuMuc) : Promise.resolve({ hong: 'thiếu chayNangCap' }));
  const dirBuoc = (ten, tep) => {
    const d = path.join(THU_MUC, ten); fs.mkdirSync(d);
    for (const [f, than] of Object.entries(tep)) fs.writeFileSync(path.join(d, f), than);
    return d;
  };
  const dHong = dirBuoc('buoc_hong', {
    '901_a.js': "module.exports.chay = async (tx) => { await tx.run('CREATE TABLE thu_a (x)'); };",
    '902_hong.js': "module.exports.chay = async (tx) => { await tx.run('CREATE TABLE thu_b (x)'); throw new Error('cố ý hỏng'); };",
    '903_c.js': "module.exports.chay = async (tx) => { await tx.run('CREATE TABLE thu_c (x)'); };",
    'ghichu.txt': 'không phải bước',
  });
  imLang(); const kqHong = await chayNC(db, dHong); noiLai();
  const daChay = (await coBang('pos_nang_cap')) ? (await q('SELECT so FROM pos_nang_cap WHERE so > 900')).map((r) => Number(r.so)) : [];
  k('B3 bước 901 chạy + đánh dấu; 902 hỏng KHÔNG đánh dấu; 903 KHÔNG chạy', JSON.stringify(daChay) === '[901]'
    && (await coBang('thu_a')) && !(await coBang('thu_c')), JSON.stringify(daChay));
  k('B4 bước hỏng rollback cả bước (thu_b không còn) + kết quả nêu "902_hong"', !(await coBang('thu_b')) && /902_hong/.test(String(kqHong?.hong)), String(kqHong?.hong));
  await ghiDb('CREATE TABLE thu_co_dong (x)'); await ghiDb('INSERT INTO thu_co_dong VALUES (1), (2)'); await ghiDb('CREATE TABLE thu_rong (x)');
  const dCot = dirBuoc('buoc_cot', {
    '904_cot.js': "module.exports.chay = async (tx, { themCot }) => { await themCot('thu_co_dong', 'moi TEXT'); await themCot('thu_rong', 'moi TEXT');"
      + " await themCot('thu_co_dong', 'moi TEXT'); };",
  });
  imLang(); const kqCot = await chayNC(db, dCot); noiLai();
  k('B5 themCot vào bảng CÓ dòng → _sao_luu_904_thu_co_dong đủ 2 dòng, cột mới có', !kqCot?.hong && (await dem('_sao_luu_904_thu_co_dong')) === 2
    && (await q('PRAGMA table_info(thu_co_dong)')).some((c) => c.name === 'moi'), String(kqCot?.hong));
  k('B6 themCot vào bảng rỗng → KHÔNG tạo bảng sao lưu; gọi lại cột đã có → không lỗi', !(await coBang('_sao_luu_904_thu_rong'))
    && (await q('PRAGMA table_info(thu_rong)')).some((c) => c.name === 'moi'));
  const tepBuoc = fs.existsSync(path.join(MAY_CHU, 'nang_cap')) ? fs.readdirSync(path.join(MAY_CHU, 'nang_cap')).filter((f) => f.endsWith('.js') && f !== 'chay.js') : [];
  const viPham = tepBuoc.filter((f) => /\b(ALTER\s+TABLE|DROP\s+(TABLE|INDEX|VIEW)|DELETE\s+FROM|RENAME\s)/i.test(doc(path.join(MAY_CHU, 'nang_cap', f))));
  k('B7 bước nâng cấp chỉ THÊM: không ALTER/DROP/DELETE/RENAME viết thẳng (≥ 1 bước để quét)', tepBuoc.length >= 1 && !viPham.length, viPham.join(', '));
  // Hai máy chủ khởi động cùng lúc: bản database.js thứ hai (kết nối riêng) cùng chạy một thư mục bước chậm.
  const duongDB = require.resolve(path.join(MAY_CHU, 'database.js'));
  const dbGoc = require.cache[duongDB];
  delete require.cache[duongDB];
  const db2 = require(duongDB);
  require.cache[duongDB] = dbGoc;
  imLang(); await db2.initDatabase(); noiLai();
  await ghiDb('CREATE TABLE thu_dem (buoc INTEGER)');
  const cham = (n) => `module.exports.chay = async (tx) => { await tx.run('INSERT INTO thu_dem VALUES (${n})'); await new Promise((r) => setTimeout(r, 150)); };`;
  const dSS = dirBuoc('buoc_song_song', { '905_cham.js': cham(905), '906_cham.js': cham(906) });
  imLang(); const ss = await Promise.all([chayNC(db, dSS), chayNC(db2, dSS)]); noiLai();
  k('B8 hai bộ chạy song song cùng CSDL: mỗi bước đúng 1 lần, không bên nào báo hỏng',
    (await dem('thu_dem')) === 2 && (await so('SELECT COUNT(*) FROM pos_nang_cap WHERE so IN (905, 906)')) === 2 && !ss[0]?.hong && !ss[1]?.hong,
    `thu_dem ${await dem('thu_dem')} · ${ss.map((x) => x?.hong).join(' | ')}`);
  const layHong = db.layNangCapHong;
  db.layNangCapHong = () => '902_hong: cố ý hỏng';
  const r503 = await goiAi('staff', 'GET', '/kho/nguyen-lieu');
  db.layNangCapHong = layHong;
  k('B9 bước hỏng → đường kho trả 503 NANG_CAP_HONG nêu tên bước', r503.status === 503 && r503.code === 'NANG_CAP_HONG' && /902_hong/.test(r503.error || ''), moTa(r503));
  k('B10 bình thường layNangCapHong() = null', typeof layHong === 'function' && layHong() === null);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] bảng kho');
  const BANG_KHO = ['kho_nhom_nguyen_lieu', 'kho_nha_cung_cap', 'kho_nguyen_lieu', 'kho_nhom_cong_thuc', 'kho_san_pham', 'kho_cong_thuc',
    'kho_dinh_muc', 'kho_phieu', 'kho_lo', 'kho_phieu_dong'];
  const thieu = []; for (const b of BANG_KHO) if (!(await coBang(b))) thieu.push(b);
  k('C1 đủ 10 bảng kho_*', !thieu.length, 'thiếu ' + thieu.join(', '));
  const nem = async (sql, a = []) => { try { await db.run(sql, a); return false; } catch { return true; } };
  k('C2 CHECK: kiểu sản phẩm lạ bị từ chối', (await coBang('kho_san_pham')) && await nem("INSERT INTO kho_san_pham (pos_product_id, kieu) VALUES (1, 'la')"));
  k('C3 CHECK: loại phiếu lạ bị từ chối', (await coBang('kho_phieu')) && await nem("INSERT INTO kho_phieu (loai, so_phieu, nguoi_tao, tao_luc) VALUES ('XX', 'T1', 'a', 'b')"));
  k('C4 CHECK: dòng công thức có CẢ nguyên liệu lẫn thành phần bị từ chối',
    (await coBang('kho_cong_thuc')) && await nem('INSERT INTO kho_cong_thuc (san_pham_id, nguyen_lieu_id, thanh_phan_id, luong) VALUES (1, 1, 2, 1)'));
  let cotTon = [];
  for (const b of BANG_KHO) if (await coBang(b)) cotTon = cotTon.concat((await q(`PRAGMA table_info(${b})`)).filter((c) => /^ton($|_)/.test(c.name) && c.name !== 'ton_toi_thieu').map((c) => b + '.' + c.name));
  k('C5 tồn KHÔNG là ô sửa tay: không cột ton* nào trong bảng kho (trừ ton_toi_thieu)', (await coBang('kho_nguyen_lieu')) && !cotTon.length, cotTon.join(', '));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D/K] một món một dòng — pos_products và menu không đổi');
  const COT_SP = 'id,code,name,category,price,unit,description,image_url,is_active,sort_order,sx_product_type,sx_product_id,is_special_group,created_at,updated_at,ton_gan_nhat,ton_luc,nhu_cau,the_chat,mo_ta,cong_dung,thanh_phan,tich_diem,la_topping,gia_ban_rieng,ghi_chu_nhanh,topping_cho_mon,da_xoa,xoa_luc,xoa_boi,gioi_thieu,youtube,nhan,he_so_diem,khong_vao_ct';   // CT-1b (LUAT 6.7): bước 102 thêm khong_vao_ct · DIEM-HESO-2 (LUAT 6.7): bước 097 thêm he_so_diem · NHAN-MON-1 (LUAT §6.7): bước nâng cấp nhãn món thêm nhan · DIEM-MON-1 (LUAT §6.7): bước 024 thêm tich_diem; TOPPING-1: bước 036 thêm 4 cột; XOA-MON-1: bước 066 thêm 3 cột; THONG-TIN-MON-1: bước 073 thêm 2 cột
  k('D1 pos_products KHÔNG thêm cột', (await q('PRAGMA table_info(pos_products)')).map((c) => c.name).join(',') === COT_SP);
  await ghiDb("UPDATE pos_products SET price = 25000 WHERE code IN ('CT1', 'CT2')");
  const { layMenuQuay } = require(path.join(MAY_CHU, 'routes', 'products.js'));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[F/G] dữ liệu nền — KHO-MON-1 E: Nhập từ SX bỏ; dựng bằng SQL ĐÚNG trạng thái một lần nhập (12 nguyên liệu, 3 nhóm công thức, 2 món, 8 dòng)');
  const nhomNL = {};
  for (const ten of ['Dược liệu', 'Rau củ quả']) nhomNL[ten] = Number((await ghiDb('INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES (?, 0)', [ten]))?.lastInsertRowid);
  // [tên, nhóm, giá nhập, hạn ngày, tối thiểu, sx_id] — Rau củ quả hiện kg, Dược liệu hiện g (như nhập cũ); giá 0 / < 1.000 → NULL
  for (const [ten, nhom, gia, han, toiThieu, sxId] of [['Cam', 'Rau củ quả', null, null, null, 1], ['Củ dền', 'Rau củ quả', 20000, null, null, 2],
    ['Gừng', 'Rau củ quả', 45000, null, null, 5], ['Lá dứa', 'Rau củ quả', 15000, 3, 0.5, 7], ['Táo tươi', 'Rau củ quả', 40000, null, null, 8],
    ['Cẩu tích', 'Dược liệu', 120000, null, null, 9], ['Kỷ tử', 'Dược liệu', 90000, null, null, 10], ['Mè đen rang', 'Dược liệu', null, null, null, 11],
    ['Mẹ thuốc', 'Dược liệu', 100000, null, null, 12], ['Táo đỏ', 'Dược liệu', 80000, null, null, 13], ['Trần bì', 'Dược liệu', 150000, null, null, 14],
    ['Đỗ đen rang', 'Dược liệu', 60000, null, null, 15]]) {
    const g = nhom === 'Dược liệu';
    await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, han_ngay, ton_toi_thieu, sx_id, tao_luc)
      VALUES (?, ?, ?, 'kg', ?, ?, ?, ?, ?, ?, '2026-10-28T00:00:00')`, [ten, ten.toLowerCase(), nhomNL[nhom], g ? 'g' : 'kg', g ? 0.001 : 1, gia, han, toiThieu, sxId]);
  }
  const nhomCTId = {};
  for (const ten of ['Cà phê', 'Nước ép', 'Trà thảo mộc']) nhomCTId[ten] = Number((await ghiDb('INSERT INTO kho_nhom_cong_thuc (ten, thu_tu) VALUES (?, 0)', [ten]))?.lastInsertRowid);
  for (const [code, ten, cat, dv, loai, maSx] of [['DNL', 'Dưỡng Nhan Lộ', 'tea', 'gói', 'tea', 1], ['CF02', 'Bạc xỉu', 'caphe', 'túi', 'caphe', 5]]) {
    await ghiDb(`INSERT INTO pos_products (code, name, category, price, unit, is_active, sx_product_type, sx_product_id, created_at, updated_at)
      VALUES (?, ?, ?, NULL, ?, 1, ?, ?, '2026-10-28T00:00:00', '2026-10-28T00:00:00')`, [code, ten, cat, dv, loai, maSx]);
  }
  const ctNen = { CT1: ['Nước ép', [['Cam', 0.07], ['Củ dền', 0.13], ['Gừng', 0.002], ['Táo tươi', 0.09]]],
    DNL: ['Trà thảo mộc', [['Táo đỏ', 0.0042], ['Kỷ tử', 0.005], ['Trần bì', 0.003]]], CF02: ['Cà phê', [['Táo tươi', 0.01]]] };
  for (const [code, [nhom, dong]] of Object.entries(ctNen)) {
    const spId = Number((await mot('SELECT id FROM pos_products WHERE code = ?', [code]))?.id);
    await ghiDb("INSERT INTO kho_san_pham (pos_product_id, kieu, nhom_id, sua_luc) VALUES (?, 'lam_san', ?, '2026-10-28T00:00:00')", [spId, nhomCTId[nhom]]);
    for (const [ten, luong] of dong) {
      await ghiDb('INSERT INTO kho_cong_thuc (san_pham_id, nguyen_lieu_id, luong) VALUES (?, (SELECT id FROM kho_nguyen_lieu WHERE ten = ?), ?)', [spId, ten, luong]);
    }
  }
  k('F0 dữ liệu nền: 12 nguyên liệu, 8 dòng công thức, 3 món có kiểu', (await dem('kho_nguyen_lieu')) === 12 && (await dem('kho_cong_thuc')) === 8 && (await dem('kho_san_pham')) === 3);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[I/E/H] đường /api/pos/kho — quyền, công thức, thiếu thông tin');
  const ds = await goiAi('staff', 'GET', '/kho/nguyen-lieu');
  k('I1 staff XEM nguyên liệu → 200 (kèm nhóm, nhà cung cấp)', ds.status === 200 && Array.isArray(ds.nguyen_lieu) && ds.nguyen_lieu.length === 12
    && Array.isArray(ds.nhom) && Array.isArray(ds.nha_cung_cap), moTa(ds));
  k('I16 nhân viên KHÔNG thấy giá nhập (giá vốn)', (ds.nguyen_lieu || []).length > 0 && ds.nguyen_lieu.every((r) => !('gia_nhap' in r)));
  const dsLa = await goiAi('la', 'GET', '/kho/nguyen-lieu');
  k('I18 vai trò lạ (không phải chủ / quản lý) cũng KHÔNG thấy giá nhập — danh sách cho phép, không danh sách cấm',
    dsLa.status === 200 && (dsLa.nguyen_lieu || []).length > 0 && dsLa.nguyen_lieu.every((r) => !('gia_nhap' in r)), moTa(dsLa));
  const dsQL = await goiAi('manager', 'GET', '/kho/nguyen-lieu');
  const nlDs = (ten) => (dsQL.nguyen_lieu || []).find((r) => r.ten === ten) || {};
  k('H1 "Thiếu thông tin": Cam thiếu giá / hạn / tối thiểu (null), Gừng có giá', nlDs('Cam').gia_nhap === null && nlDs('Cam').han_ngay === null
    && nlDs('Cam').ton_toi_thieu === null && Number(nlDs('Gừng').gia_nhap) > 0);
  const moiNL = { ten: 'Lá chanh', nhom_id: ds.nhom?.[0]?.id, don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001, gia_nhap: 80000 };
  k('I2 staff thêm nguyên liệu → 403', (await goiAi('staff', 'POST', '/kho/nguyen-lieu', moiNL)).status === 403);
  const qlThem = await goiAi('manager', 'POST', '/kho/nguyen-lieu', moiNL);
  k('I3 manager thêm nguyên liệu → 200', qlThem.status === 200 && qlThem.id > 0, moTa(qlThem));
  const trung = await goiAi('manager', 'POST', '/kho/nguyen-lieu', { ...moiNL, ten: '  lá   CHANH ' });
  k('I4 thêm trùng tên (khác hoa / khoảng trắng) → 409 TEN_TRUNG', trung.status === 409 && trung.code === 'TEN_TRUNG', moTa(trung));
  const idCam = nlDs('Cam').id;
  // KHO-SUA-LOAT-1 (chủ quán duyệt 02.12): sửa / xoá nguyên liệu cần quyền kho_sua_nguyen_lieu (quản lý mặc định TẮT — chủ quán tick ở "Ai được làm gì") + lý do;
  // thân sửa = { thay_doi: { <trường>: { cu, moi } }, ly_do }. Quản lý chưa được cấp → 403 (I5z), cấp rồi chạy các ca như cũ.
  const qlChuaCap = await goiAi('manager', 'PUT', `/kho/nguyen-lieu/${idCam}`, { thay_doi: { gia_nhap: { cu: null, moi: 1 } }, ly_do: 'thử' });
  k('I5z quản lý CHƯA được chủ quán cấp quyền sửa nguyên liệu → 403, giá không đổi', qlChuaCap.status === 403
    && (await mot('SELECT gia_nhap FROM kho_nguyen_lieu WHERE id = ?', [idCam]))?.gia_nhap == null, moTa(qlChuaCap));
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'kho_sua_nguyen_lieu', 1)");
  const suaTrung = await goiAi('manager', 'PUT', `/kho/nguyen-lieu/${idCam}`, { thay_doi: { ten: { cu: 'Cam', moi: 'Lá Chanh' } }, ly_do: 'thử' });
  k('I5 SỬA thành tên trùng nguyên liệu khác → 409 TEN_TRUNG', suaTrung.status === 409 && suaTrung.code === 'TEN_TRUNG', moTa(suaTrung));
  const sua = await goiAi('manager', 'PUT', `/kho/nguyen-lieu/${idCam}`, { thay_doi: { gia_nhap: { cu: null, moi: 30000 }, dang_dung: { cu: 1, moi: 0 } }, ly_do: 'thử' });
  k('I6 manager sửa giá + ngừng dùng → 200, ghi đúng', sua.status === 200 && Number((await mot('SELECT gia_nhap FROM kho_nguyen_lieu WHERE id = ?', [idCam]))?.gia_nhap) === 30000
    && Number((await mot('SELECT dang_dung FROM kho_nguyen_lieu WHERE id = ?', [idCam]))?.dang_dung) === 0, moTa(sua));
  k('I7 staff sửa nguyên liệu → 403', (await goiAi('staff', 'PUT', `/kho/nguyen-lieu/${idCam}`, { thay_doi: { gia_nhap: { cu: 30000, moi: 1 } }, ly_do: 'thử' })).status === 403);
  const xoaDung = await goiAi('manager', 'DELETE', `/kho/nguyen-lieu/${idCam}`, { ly_do: 'thử' });
  k('I8 xoá nguyên liệu NẰM trong công thức → 409 NGUYEN_LIEU_DANG_DUNG', xoaDung.status === 409 && xoaDung.code === 'NGUYEN_LIEU_DANG_DUNG', moTa(xoaDung));
  k('I9 xoá nguyên liệu không ai dùng → 200, mất dòng', (await goiAi('manager', 'DELETE', `/kho/nguyen-lieu/${qlThem.id}`, { ly_do: 'thử' })).status === 200
    && (await so('SELECT COUNT(*) FROM kho_nguyen_lieu WHERE id = ?', [qlThem.id || 0])) === 0);
  for (const [duong, than] of [['/kho/nhom', { ten: 'Gia vị' }], ['/kho/nha-cung-cap', { ten: 'Chợ Long Biên', sdt: '0900' }]]) {
    k(`I10 staff POST ${duong} → 403`, (await goiAi('staff', 'POST', duong, than)).status === 403);
    const r = await goiAi('manager', 'POST', duong, than);
    const suaPut = duong === '/kho/nhom' ? { ...than, ten: than.ten + ' 2' } : { thay_doi: { ten: { cu: than.ten, moi: than.ten + ' 2' } }, ly_do: 'thử' };   // NCC: KHO-SUA-LOAT-1 E2
    k(`I11 manager POST ${duong} → 200; sửa PUT → 200`, r.status === 200 && (await goiAi('manager', 'PUT', `${duong}/${r.id}`, suaPut)).status === 200, moTa(r));
  }
  k('I12 staff xem sản phẩm & công thức → 403', (await goiAi('staff', 'GET', '/kho/san-pham')).status === 403);
  const sp = await goiAi('manager', 'GET', '/kho/san-pham');
  k('I13 manager xem sản phẩm & công thức → 200, CT1 có 4 dòng công thức', sp.status === 200
    && (sp.san_pham || []).find((s) => s.code === 'CT1')?.cong_thuc?.length === 4, moTa(sp));
  const spMa = (code) => (sp.san_pham || []).find((s) => s.code === code) || {};
  k('H2 "Thiếu thông tin" món: danh sách sản phẩm trả giá — món nhập chưa có giá là null (DNL, CF02), món có giá giữ số (CT1 25.000)',
    spMa('DNL').price === null && spMa('CF02').price === null && Number(spMa('CT1').price) === 25000,
    JSON.stringify(['DNL', 'CF02', 'CT1'].map((c) => spMa(c).price)));
  const idSP = async (code) => Number((await mot('SELECT id FROM pos_products WHERE code = ?', [code]))?.id);
  const [ct1, ct2, ct3] = [await idSP('CT1'), await idSP('CT2'), await idSP('CT3')];
  const nlId = async (ten) => Number((await mot('SELECT id FROM kho_nguyen_lieu WHERE ten = ?', [ten]))?.id);
  const congThucCT2 = { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: await nlId('Gừng'), luong: 0.0125 }, { thanh_phan_id: ct3, luong: 0.5 }] };
  k('I14 staff sửa công thức → 403', (await goiAi('staff', 'PUT', `/kho/san-pham/${ct2}`, congThucCT2)).status === 403);
  k('I15 manager sửa công thức → 403', (await goiAi('manager', 'PUT', `/kho/san-pham/${ct2}`, congThucCT2)).status === 403);
  const chuSua = await goiAi('chu', 'PUT', `/kho/san-pham/${ct2}`, congThucCT2);
  k('E10 chủ quán lưu công thức lồng (CT2 dùng CT3) → 200; lượng lưu số thật 0.0125', chuSua.status === 200
    && Number((await mot('SELECT luong FROM kho_cong_thuc WHERE san_pham_id = ? AND nguyen_lieu_id IS NOT NULL', [ct2]))?.luong) === 0.0125, moTa(chuSua));
  await goiAi('chu', 'PUT', `/kho/san-pham/${ct3}`, { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: await nlId('Táo tươi'), luong: 0.2 }] });
  const tinhN = await goiAi('staff', 'GET', `/kho/san-pham/${ct2}/trien-khai?so_phan=4`);
  k('E11 staff "Tính cho N phần" → 403', tinhN.status === 403);
  const tinh4 = await goiAi('manager', 'GET', `/kho/san-pham/${ct2}/trien-khai?so_phan=4`);
  const l4 = (ten) => (tinh4.nguyen_lieu || []).find((r) => r.ten === ten)?.luong;
  k('E12 "Tính cho 4 phần" CT2: Gừng 0.05 kg, Táo tươi 4×0.5×0.2 = 0.4 kg (lồng)', tinh4.status === 200 && gan(l4('Gừng'), 0.05) && gan(l4('Táo tươi'), 0.4), moTa(tinh4));
  const tuThan = await goiAi('chu', 'PUT', `/kho/san-pham/${ct3}`, { kieu: 'lam_san', cong_thuc: [{ thanh_phan_id: ct3, luong: 1 }] });
  k('E13 lưu vòng A→A → 400 CONG_THUC_VONG_LAP', tuThan.status === 400 && tuThan.code === 'CONG_THUC_VONG_LAP', moTa(tuThan));
  const vong = await goiAi('chu', 'PUT', `/kho/san-pham/${ct3}`, { kieu: 'lam_san', cong_thuc: [{ thanh_phan_id: ct2, luong: 1 }] });
  k('E14 lưu vòng A→B→A → 400, lời báo nêu chuỗi tên (Cam Tân Dưỡng → Lục Tân Khí → Cam Tân Dưỡng)', vong.status === 400 && vong.code === 'CONG_THUC_VONG_LAP'
    && (vong.error || '').includes('Cam Tân Dưỡng → Lục Tân Khí → Cam Tân Dưỡng'), moTa(vong));
  k('E15 lưu vòng bị chặn thì công thức cũ giữ nguyên', (await so('SELECT COUNT(*) FROM kho_cong_thuc WHERE san_pham_id = ? AND thanh_phan_id IS NULL', [ct3])) === 1);
  const nhomRac = await goiAi('chu', 'PUT', `/kho/san-pham/${ct3}`, { kieu: 'lam_san', nhom_id: 987654, cong_thuc: [{ nguyen_lieu_id: await nlId('Táo tươi'), luong: 0.2 }] });
  k('E18 nhóm không có thật → 400, không lưu nhóm rác', nhomRac.status === 400 && (await mot('SELECT nhom_id FROM kho_san_pham WHERE pos_product_id = ?', [ct3]))?.nhom_id !== 987654, moTa(nhomRac));
  const kieuSai = await goiAi('chu', 'PUT', `/kho/san-pham/${ct3}`, { kieu: 'bay_mau', cong_thuc: [] });
  k('E16 kiểu lạ → 400 KIEU_SAI', kieuSai.status === 400 && kieuSai.code === 'KIEU_SAI', moTa(kieuSai));
  const ct4 = await idSP('CT4'), ct5 = await idSP('CT5');
  const cheo = await Promise.all([goiAi('chu', 'PUT', `/kho/san-pham/${ct4}`, { kieu: 'lam_san', cong_thuc: [{ thanh_phan_id: ct5, luong: 1 }] }),
    goiAi('chu', 'PUT', `/kho/san-pham/${ct5}`, { kieu: 'lam_san', cong_thuc: [{ thanh_phan_id: ct4, luong: 1 }] })]);
  const ma = cheo.map((r) => r.status).sort().join(',');
  k('E17 hai người lưu chéo cùng lúc (CT4 dùng CT5, CT5 dùng CT4) → đúng một 200, một 400 vòng', ma === '200,400' && cheo.some((r) => r.code === 'CONG_THUC_VONG_LAP'), cheo.map(moTa).join(' | '));
  const ct6 = await idSP('CT6');
  const macDinh = (sp.san_pham || []).find((s) => s.id === ct6);
  k('D2 món chưa có dòng kho_san_pham → kiểu chua_dinh_luong (mặc định)', macDinh?.kieu === 'chua_dinh_luong', JSON.stringify(macDinh));
  const nhomSP = Number((await mot('SELECT id FROM kho_nhom_cong_thuc ORDER BY id LIMIT 1'))?.id);
  await goi('PUT', `/kho/san-pham/${ct6}`, { kieu: 'pha_tai_cho', nhom_id: nhomSP, cong_thuc: [] });
  const boNhom = await goi('PUT', `/kho/san-pham/${ct6}`, { kieu: 'pha_tai_cho', nhom_id: null, cong_thuc: [] });
  k('I17 chọn "—" (nhom_id null) → bỏ món khỏi nhóm thật', boNhom.status === 200 && nhomSP > 0
    && (await mot('SELECT nhom_id FROM kho_san_pham WHERE pos_product_id = ?', [ct6]))?.nhom_id === null, moTa(boNhom));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[J] sao lưu + khôi phục');
  const xuat = await goi('GET', '/backup/export-all');
  const wb = xuat.tep ? XLSX.read(xuat.tep, { type: 'buffer' }) : { SheetNames: [], Sheets: {} };
  const sheetKho = wb.SheetNames.filter((s) => /kho|nâng cấp/i.test(s));
  k('J1 xuất sao lưu có đủ 11 trang mới (pos_nang_cap + 10 bảng kho_*)', sheetKho.length >= 11, wb.SheetNames.join(' | '));
  const backupSrc = doc(path.join(MAY_CHU, 'routes', 'backup.js'));
  const vt = (ten) => backupSrc.indexOf(`'${ten}'`);
  k('J2 BACKUP_TABLES cha trước con: nguyên liệu → công thức; phiếu, lô → dòng phiếu', vt('kho_nguyen_lieu') > 0 && vt('kho_cong_thuc') > vt('kho_nguyen_lieu')
    && vt('kho_phieu_dong') > vt('kho_lo') && vt('kho_lo') > vt('kho_phieu') && vt('kho_san_pham') > vt('kho_nhom_cong_thuc'));
  // SUA-SL-1 (chat 05.11): HANG-1 chặn khôi phục trang "Hạng thành viên" (chỉ sửa ở Cài đặt có PIN) — bỏ trang đó khỏi file trước khi khôi phục.
  // KENH-1a: bước 089 gieo 4 kênh → trang "Kênh bán" luôn có dòng, cũng bị chặn (chỉ chủ quán + PIN sửa) — bỏ cùng chỗ (cả hai trang kênh còn lại).
  const TRANG_CHAN = ['Hạng thành viên', 'Kênh bán', 'Giá riêng theo kênh', 'Đơn sàn'];
  const boHang = (tep) => {
    if (!tep || !tep.length) return Buffer.alloc(0);
    const w = XLSX.read(tep, { type: 'buffer' });
    if (!w.SheetNames.some((s) => TRANG_CHAN.includes(s))) return tep;
    const m = XLSX.utils.book_new();
    for (const s of w.SheetNames) if (!TRANG_CHAN.includes(s)) XLSX.utils.book_append_sheet(m, w.Sheets[s], s);
    return XLSX.write(m, { type: 'buffer', bookType: 'xlsx' });
  };
  const tepKP = boHang(xuat.tep);
  {   // KENH-1a: file NGUYÊN (chưa bỏ trang) bị chặn và lời báo nêu cả trang "Kênh bán" — lý do phải bỏ trang trước khi khôi phục
    const f = new FormData(); f.append('file', new Blob([xuat.tep || Buffer.alloc(0)]), 'sl.xlsx');
    // KHOIPHUC-1: tệp nguyên chỉ vào máy TRỐNG — ca này là máy ĐANG BÁN (một đơn), như nó vốn ngầm định; gỡ đơn sau ca
    await ghiDb("INSERT INTO pos_orders (code, total, payment_method, status, payment_status, created_at) VALUES ('KHO1-BAN', 0, 'cash', 'completed', 'paid', '2026-12-01T00:00:00')");
    const kp0 = await goi('POST', '/backup/restore', f);
    await ghiDb("DELETE FROM pos_orders WHERE code = 'KHO1-BAN'");
    k('J2b khôi phục file nguyên → 400 KHOI_PHUC_TRANG_TIEN_BI_CHAN, nêu "Hạng thành viên" + "Kênh bán" (KENH-1a)', kp0.status === 400
      && kp0.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN' && ['Hạng thành viên', 'Kênh bán'].every((t) => (kp0.bang || []).includes(t)), `${moTa(kp0)} · ${JSON.stringify(kp0.bang)}`);
    const kp0b = await goi('POST', '/backup/restore', f);
    k('J2c (KHOIPHUC-1) cùng tệp nguyên, máy TRỐNG, chưa đặt PIN chủ quán → 400 CHUA_CO_PIN_CHU_QUAN (cổng PIN), không ghi gì',
      kp0b.status === 400 && kp0b.code === 'CHUA_CO_PIN_CHU_QUAN' && (await q('SELECT COUNT(*) AS n FROM pos_orders'))[0]?.n === 0, moTa(kp0b));
  }
  const khoiPhuc = async () => { const f = new FormData(); f.append('file', new Blob([tepKP]), 'sl.xlsx'); return goi('POST', '/backup/restore', f); };
  await ghiDb("INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, tao_luc) VALUES ('Sau sao lưu', 'sau sao lưu', 'kg', 'x')").catch(() => {});
  await ghiDb("INSERT INTO pos_nang_cap (so, ten, luc) VALUES (999, '999_sau_sao_luu', 'x')").catch(() => {});
  const bamChiKho = async () => { const h = crypto.createHash('sha1'); for (const b of BANG_KHO) if (await coBang(b)) h.update(JSON.stringify(await q(`SELECT * FROM ${b} ORDER BY rowid`))); return h.digest('hex'); };
  const bamTruoc = await bamChiKho();
  const kp1 = await khoiPhuc();
  k('J3 kho ĐANG có dữ liệu: khôi phục BỎ QUA bảng kho (không đổi một dòng), báo rõ', kp1.status === 200 && (await bamChiKho()) === bamTruoc
    && (kp1.results || []).some((r) => /^kho_/.test(r.table) && r.status === 'skipped' && r.code === 'KHO_CO_DU_LIEU'), moTa(kp1));
  k('J4 pos_nang_cap KHÔNG BAO GIỜ khôi phục (dòng 999 thêm sau sao lưu vẫn còn)', (await so('SELECT COUNT(*) FROM pos_nang_cap WHERE so = 999')) === 1);
  const nlSL = (XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames.find((s) => s === 'Kho - Nguyên liệu') || '_'] || {})).length;
  for (const b of [...BANG_KHO].reverse()) if (await coBang(b)) await ghiDb(`DELETE FROM ${b}`);
  const kp2 = await khoiPhuc();
  k('J5 kho TRỐNG: khôi phục đủ nguyên liệu từ file', kp2.status === 200 && nlSL > 0 && (await dem('kho_nguyen_lieu')) === nlSL, `${moTa(kp2)} · file ${nlSL}`);
  // Nâng cấp hỏng giữa chừng = thiếu bảng kho: sao lưu / khôi phục (việc cần nhất lúc đó) vẫn phải chạy.
  await ghiDb('ALTER TABLE kho_phieu RENAME TO kho_phieu_tam');
  const info = await goi('GET', '/backup/info');
  const xuat2 = await goi('GET', '/backup/export-all');
  const kp3 = await khoiPhuc();
  await ghiDb('ALTER TABLE kho_phieu_tam RENAME TO kho_phieu');
  k('J6 thiếu một bảng kho (nâng cấp hỏng): /backup/info, /export-all, /restore vẫn 200', info.status === 200 && xuat2.status === 200 && kp3.status === 200,
    [info, xuat2, kp3].map(moTa).join(' | '));
  k('J7 đếm kho lỗi → bỏ qua bảng kho với lý do ĐÚNG (không đếm được), không báo "kho có dữ liệu"',
    (kp3.results || []).some((r) => /^kho_/.test(r.table) && r.code === 'KHO_KHONG_DEM_DUOC') && !(kp3.results || []).some((r) => r.code === 'KHO_CO_DU_LIEU'));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K] đường bán — KHO-3a: trừ kho POS trong cùng giao dịch, không gửi SX');
  for (const m of await db.query("SELECT pos_product_id AS id FROM kho_san_pham WHERE kieu = 'lam_san'")) {   // như chủ quán pha chế trước khi bán: mỗi món làm sẵn một lô 100
    const ph = Number((await db.run(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc) VALUES ('PX', ?, 'da_duyet', 'thu', '2026-11-18T00:00:00', 'thu', '2026-11-18T00:00:00')`,
      [`KHO1-LO-${m.id}`])).lastInsertRowid);
    const lo = Number((await db.run("INSERT INTO kho_lo (san_pham_id, so_luong, phieu_id, tao_luc) VALUES (?, 100, ?, '2026-11-18T00:00:00')", [m.id, ph])).lastInsertRowid);
    await db.run("INSERT INTO kho_phieu_dong (phieu_id, san_pham_id, lo_id, so_luong, loai) VALUES (?, ?, ?, 100, 'thanh_pham')", [ph, m.id, lo]);
  }
  const truoc = demSX.tru;
  const don = await goi('POST', '/orders', { customer_name: 'Khách KHO1', items: [{ product_id: ct1, sx_product_type: 'juice', sx_product_id: 1, quantity: 1 }],
    payment_method: 'cash', cash_amount: 25000 });
  const phieuBan = await so("SELECT COUNT(*) FROM kho_phieu WHERE su_co = 'ban_hang' AND don_hang_id = ?", [don.order?.id || 0]);
  k('K2 tạo đơn 200, KHÔNG gửi lệnh nào sang SX, trừ kho POS (một phiếu bán)', don.success === true && demSX.tru === truoc && phieuBan === 1,
    `${moTa(don)} · trừ SX ${demSX.tru - truoc} · phiếu bán ${phieuBan}`);
  // Món SX tạo từ nhập (phiếu mục 7): quầy hiện "Chưa có giá"; đặt giá ở màn giá như mọi khi là bán được ngay — không thêm bước nào.
  const dnlId = await idSP('DNL');
  const donDnl = () => goi('POST', '/orders', { customer_name: 'Khách KHO1', items: [{ product_id: dnlId, sx_product_type: 'tea', sx_product_id: 1, quantity: 1 }],
    payment_method: 'cash', cash_amount: 30000 });
  const tea1 = (ds) => ds.find((m) => m.unique_id === 'tea_1');
  const menuHai = async () => { imLang(); const duPhong = await layMenuQuay(); noiLai(); sxBat = true; imLang();
    try { return { duPhong, sx: await layMenuQuay() }; } finally { noiLai(); sxBat = false; } };
  const truocGia = await menuHai();
  const donSom = await donDnl();
  k('K4 món tạo từ nhập, CHƯA đặt giá: menu dự phòng + menu SX có tea_1, sellable false; tạo đơn → 400', tea1(truocGia.duPhong)?.sellable === false
    && tea1(truocGia.sx)?.sellable === false && donSom.status === 400, `${JSON.stringify([tea1(truocGia.duPhong), tea1(truocGia.sx)].map((m) => m && m.sellable))} | ${moTa(donSom)}`);
  const datGia = await goi('PUT', '/products/price', { sx_product_type: 'tea', sx_product_id: 1, price: 30000 });
  const sauGia = await menuHai();
  const donSau = await donDnl();
  k('K5 đặt giá (PUT /products/price) → menu dự phòng + menu SX sellable true VÀ tạo đơn món đó 200', datGia.status === 200 && tea1(sauGia.duPhong)?.sellable === true
    && tea1(sauGia.sx)?.sellable === true && donSau.success === true, `${moTa(datGia)} | ${moTa(donSau)}`);
  // Bất biến: món nào menu (dự phòng lẫn SX nối thật) báo bán được thì tạo đơn — đúng thân quầy gửi (BanHang/tinh.js) — phải nhận.
  const batBien = async (ten, menu, toiThieu) => {
    const tuChoi = [];
    for (const [nguon, ds] of [['dự phòng', menu.duPhong], ['SX', menu.sx]]) {
      for (const m of ds.filter((x) => x.sellable && (x.khong_quan_kho || x.stock_quantity > 0))) {   // KHO-3a: bán được + còn hàng
        const r = await goi('POST', '/orders', { customer_name: 'Khách KHO1', items: [{ product_id: m.id, sx_product_type: m.sx_product_type,
          sx_product_id: m.sx_product_id, quantity: 1 }], payment_method: 'cash', cash_amount: m.price });
        if (r.success !== true) tuChoi.push(`${nguon} ${m.unique_id}: ${moTa(r)}`);
      }
    }
    const conBan = (x) => x.sellable && (x.khong_quan_kho || x.stock_quantity > 0);
    const soBan = menu.duPhong.filter(conBan).length + menu.sx.filter(conBan).length;
    k(`${ten} bất biến: mọi món menu báo bán được (dự phòng + SX) → POST /orders nhận`, soBan >= toiThieu && !tuChoi.length, `${soBan} món · ${tuChoi.join(' | ')}`);
  };
  await batBien('K6 (sau PUT /products/price)', sauGia, 4);
  // Màn giá thật (Cài đặt › Sản phẩm, Settings.jsx savePrices): đọc GET /products rồi gửi LẠI CẢ danh sách qua PUT /products/batch/prices.
  // SX tắt → danh sách là menu dự phòng, có món tạo từ nhập. Mọi món đổi giá, không món nào sót, không sinh dòng rác.
  const dsGia = await goi('GET', '/products?active=');
  const menuGia = Object.values(dsGia).filter((m) => m && typeof m === 'object' && m.unique_id);
  const giaMoi = (i) => 41000 + i * 1000;
  const soDongTruoc = await so('SELECT COUNT(*) FROM pos_products');
  const luuLo = await goi('PUT', '/products/batch/prices', { products: menuGia.map((p, i) => ({ sx_product_type: p.sx_product_type,
    sx_product_id: p.sx_product_id, code: p.code, name: p.name, price: giaMoi(i), is_special_group: !!p.is_special_group })) });
  const sot = [];
  for (const [i, p] of menuGia.entries()) {
    const r = await mot('SELECT price FROM pos_products WHERE sx_product_type = ? AND sx_product_id = ?', [p.sx_product_type, p.sx_product_id]);
    if (Number(r?.price) !== giaMoi(i)) sot.push(`${p.unique_id}=${r?.price}`);
  }
  k('K8 màn giá lưu hàng loạt (PUT /products/batch/prices, đúng danh sách GET /products ở menu dự phòng, có món tạo từ nhập) → 200, mọi món đổi giá, không thêm dòng',
    luuLo.status === 200 && Number(luuLo.updated) === menuGia.length && menuGia.some((m) => m.unique_id === 'caphe_5') && !sot.length
    && (await so('SELECT COUNT(*) FROM pos_products')) === soDongTruoc, `${moTa(luuLo)} · ${menuGia.length} món · sót ${sot.join(', ')}`);
  await batBien('K9 (sau PUT /products/batch/prices)', await menuHai(), 6);
  const batBo = await goi('PUT', `/kho/san-pham/${dnlId}/bat-ban`);
  // KHO-2a (phiếu I): đường lạ dưới /api/pos/kho → 403 DUONG_LA thay cho 404 — ý nghĩa giữ: đường "Bật bán" không còn
  k('K7 đường "Bật bán" đã bỏ (đường lạ → 403 DUONG_LA) — không còn bước thứ hai', batBo.status === 403 && batBo.code === 'DUONG_LA', moTa(batBo));
  const fileTrong = path.join(THU_MUC, 'trong.db');
  delete require.cache[duongDB];
  const db3 = require(duongDB);
  require.cache[duongDB] = dbGoc;
  require.cache[duongKN].exports.cauHinhTurso = () => ({ laMayThu: true, cauHinh: { url: 'file:' + fileTrong } });
  imLang(); let loi3 = null; try { await db3.initDatabase(); } catch (e) { loi3 = e; } noiLai();
  k('K3 khởi động trên kho trống → tự tạo bảng kho + pos_nang_cap', !loi3 && (await db3.queryOne("SELECT COUNT(*) AS n FROM sqlite_master WHERE name LIKE 'kho_%' AND type = 'table'"))?.n >= 10
    && typeof db3.layNangCapHong === 'function' && db3.layNangCapHong() === null, loi3?.message);

  sv.close();
  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n✖ Bài thử sập: ${e.stack || e.message}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
