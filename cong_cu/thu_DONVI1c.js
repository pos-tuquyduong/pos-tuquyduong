#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DONVI-1c — số theo hộ: mọi báo cáo + màn Đơn của hộ ĐANG bán, tab Thuế + sổ doanh thu Excel, hai nút đếm két.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_DONVI1c.js [--goc <thư mục server của bản TRƯỚC khi vá>] [--hat <số>]
 *  --goc: quán MỘT hộ — so từng BYTE câu trả lời của mọi cửa báo cáo / Đơn giữa bản cũ và bản đang thử, trên CÙNG kho (K5).
 *  --hat: chạy lại đúng bộ đơn ngẫu nhiên của một lần trước (hạt in ở mục S).
 *
 *  Kho TẠM (ketNoiKho giả), express riêng, giờ giả 26.12.2026. Ba lớp chứng minh, không chép công thức máy chủ:
 *    1. Σ hai hộ = cả quán TỪNG LÁ SỐ của câu trả lời (mục S) — số nào không cộng được / của cả quán phải có tên trong danh sách ngoại lệ.
 *    2. Xoá HẲN dữ liệu hộ 1 khỏi kho rồi đọc như quán một hộ = đúng những gì hộ 2 đã thấy (mục X).
 *    3. Một tháng riêng với số TÍNH TAY (mục C, T).
 *  "Đang bán hộ n" = hộ mặc định n, không lịch.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const giaTri = (ten) => { const i = process.argv.indexOf(ten); return i > 0 ? process.argv[i + 1] : null; };
const MAY_CHU = path.join(GOC, 'server');
const BAN_CU = giaTri('--goc') ? path.resolve(giaTri('--goc')) : null;
const HAT = Number(giaTri('--hat')) || crypto.randomInt(1, 2 ** 31);
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_donvi1c_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const khoGia = { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO };
for (const m of [MAY_CHU, BAN_CU].filter(Boolean)) {
  const f = require.resolve(path.join(m, 'ketNoiKho.js'));
  require.cache[f] = { id: f, filename: f, loaded: true, exports: khoGia };
}
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = 'thu_dv1c_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_dv1c_kh_' + ngauNhien();
const PIN = '2468';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 700) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
let lang = 0;   // yêu cầu chồng nhau: im tới khi yêu cầu cuối xong
const imLang = () => { lang++; console.log = console.error = console.warn = () => {}; };
const noiLai = () => { if (--lang > 0) return; lang = 0; console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x));
const bang = (a, b) => J(a) === J(b);
const thuTai = (f) => { try { return require(path.join(MAY_CHU, f)); } catch { return null; } };   // tệp mới của việc: bản gốc chưa có → ca đỏ, bài không sập

const DateGoc = Date;
const datGio = (luc) => {
  const lech = DateGoc.parse(`${luc}+07:00`) - DateGoc.now();
  global.Date = class extends DateGoc {
    constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); }
    static now() { return DateGoc.now() + lech; }
  };
};
const D = (n, thang = '2026-12') => `${thang}-${String(n).padStart(2, '0')}`;
const HOM_NAY = D(26);
let hat = HAT;
const R = (n) => { hat = (hat + 0x6D2B79F5) | 0; let t = Math.imul(hat ^ (hat >>> 15), 1 | hat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n); };

// ─── Trải phẳng một câu trả lời: 'đường.dẫn' → số. Mảng dòng khoá theo chính dòng đó (ngày, món, mã…), không theo thứ tự. ───
const DINH_DANH = ['ky_tu', 'kenh_id', 'period', 'thang', 'date', 'product_id', 'product_code', 'co_ma', 'staff', 'discount_code', 'code', 'nguon', 'dot_id', 'chuong_trinh_id', 'customer_phone', 'id',
  'ma_don', 'luc', 'ngay', 'bat_bien', 'mo_ta', 'ten'];
function trai(x, duong = '', ra = new Map()) {
  if (Array.isArray(x)) {
    const dem = new Map();
    for (const d of x) {
      const khoa = d && typeof d === 'object' ? DINH_DANH.filter((c) => d[c] !== undefined).map((c) => d[c]).join('|') : String(d);
      const lan = (dem.get(khoa) || 0) + 1; dem.set(khoa, lan);
      trai(d, `${duong}[${khoa}${lan > 1 ? '#' + lan : ''}]`, ra);
    }
  } else if (x && typeof x === 'object') {
    for (const [c, v] of Object.entries(x)) if (!DINH_DANH.includes(c)) trai(v, duong ? `${duong}.${c}` : c, ra);
  } else if (typeof x === 'number') ra.set(duong, x);
  return ra;
}
/** Σ hai hộ so với cả quán từng lá: `caQuan` (mẫu) = số của cả quán, hai hộ phải thấy y hệt; `khongCong` (mẫu) = trung bình / chia tròn, bỏ qua. → { so: số lá đã so, lech: [...] } */
function soTong(ca, h1, h2, { caQuan = /$^/, khongCong = /$^/ } = {}) {
  const [c, a, b] = [ca, h1, h2].map((x) => trai(x)), lech = [];
  let so = 0;
  for (const d of new Set([...c.keys(), ...a.keys(), ...b.keys()])) {
    if (khongCong.test(d)) continue;
    const [x, y, z] = [c, a, b].map((m) => m.get(d) ?? 0);
    so++;
    if (caQuan.test(d) ? !(x === y && x === z) : x !== y + z) lech.push(`${d}: cả quán ${x}, hộ 1 ${y}, hộ 2 ${z}`);
  }
  return { so, lech };
}

async function main() {
  imLang();
  datGio(`${HOM_NAY}T07:00:00`);
  const nm = (m) => require(path.join(GOC, 'node_modules', m));
  const express = nm('express'), jwt = nm('jsonwebtoken'), bcrypt = nm('bcryptjs'), XLSX = nm('xlsx');
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const q = (sql, a = []) => db.query(sql, a);
  const mot = (sql, a = []) => db.queryOne(sql, a);
  const ghi = async (sql, a = []) => Number((await db.run(sql, a)).lastInsertRowid);
  const dem = async (sql, a = []) => Number((await mot(sql, a))?.n ?? -1);

  const app = express();
  app.use(express.json());
  const gan = (dau, m) => {
    for (const [duong, f] of [['orders', 'routes/don-mo-rong.js'], ['orders', 'routes/orders.js'], ['reports', 'routes/reports.js'], ['packages', 'routes/packages.js'],
      ['damages', 'routes/damages.js'], ['kenh', 'kenh/duong.js'], ['hoan', 'hoan/duong.js'], ['ho', 'ho/duong.js']]) app.use(`${dau}/${duong}`, require(path.join(m, f)));
  };
  gan('/moi', MAY_CHU);
  if (BAN_CU) { await require(path.join(BAN_CU, 'database.js')).initDatabase(); gan('/cu', BAN_CU); }
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}`;
  noiLai();

  const datCaiDat = (khoa, v) => db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [khoa, String(v)]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'], ['store_ten_ho_kd', 'Hộ Một Thử'],
    ['store_ma_so_thue', '0101010101'], ['ho_lich', '[]'], ['ho_mac_dinh', '1']]) await datCaiDat(a, b);
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', ?)", [bcrypt.hashSync(PIN, 4), getNow()]);
  const the = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '90d' });
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const themNguoi = async (ten, vai, quyen = '') => {
    const id = await ghi('INSERT INTO pos_users (username, password, display_name, role, is_active, created_at) VALUES (?, ?, ?, ?, 1, ?)', [ten, 'x', ten, vai, getNow()]);
    if (vai === 'manager') await db.run('UPDATE pos_users SET quyen_them = ? WHERE id = ?', [quyen, id]);
    return the(id);
  };
  const tkChu = the(chu.id), tkNv = await themNguoi('nv_1c', 'staff'), tkQl = await themNguoi('ql_1c', 'manager'), tkQlHo = await themNguoi('ql_ho_1c', 'manager', 'qt_don_ho_khac');
  await db.run("DELETE FROM pos_permissions WHERE role = 'staff' AND permission = 'view_reports'");
  await db.run("INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES ('manager', 'view_reports', 1, ?) ON CONFLICT(role, permission) DO UPDATE SET allowed = 1", [getNow()]);

  const goi = async (method, url, body, { tk = tkChu, dau = '/moi', tho = false } = {}) => {
    imLang();
    try {
      const r = await fetch(goc + dau + url, { method, headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), Authorization: 'Bearer ' + tk },
        body: body !== undefined ? JSON.stringify(body) : undefined });
      const buf = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(buf.toString('utf8')); } catch { /* không phải JSON */ }
      return { status: r.status, j, ...(tho ? { buf, dauTra: r.headers } : {}) };
    } finally { noiLai(); }
  };
  const lay = async (url, them) => (await goi('GET', url, undefined, them)).j;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { lang = 0; noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' ')); } finally { datGio(`${HOM_NAY}T15:00:00`); } };

  // ── hộ ──
  const banHo = (n) => datCaiDat('ho_mac_dinh', n);
  const motHo = async (viec) => {   // đọc như quán MỘT hộ: cất dòng pos_ho_kd, đọc, trả lại
    const cat = await q('SELECT * FROM pos_ho_kd');
    await db.run('DELETE FROM pos_ho_kd');
    try { return await viec(); } finally {
      for (const h of cat) await db.run(`INSERT INTO pos_ho_kd (${Object.keys(h).join(', ')}) VALUES (${Object.keys(h).map(() => '?').join(', ')})`, Object.values(h));
    }
  };
  const themHo2 = () => db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, ma_so_thue, dang_dung, tao_luc) VALUES (2, 'Hộ Hai Thử', '0202020202', 1, '2026-01-01T08:00:00')");

  // ── gieo thẳng (đủ mọi loại dòng tiền, mọi tháng) ──
  let soDon = 0, soPhu = 0;
  // top_products của báo cáo ngày cắt ở 10 dòng → giữ ≤ 10 mặt hàng (chỉ món đầu có cỡ L), không thì Σ hai hộ lệch vì bị cắt chứ không vì tiền
  const spDau = await q('SELECT id, sx_product_type, sx_product_id FROM pos_products ORDER BY id LIMIT 6');
  const mon6 = spDau.map((x) => Number(x.id)), maMon = Object.fromEntries(spDau.map((x) => [x.id, `${x.sx_product_type}_${x.sx_product_id}`]));
  const SDT = Array.from({ length: 8 }, (_, i) => '093782010' + i);
  for (const s of SDT) { await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [s, 'Khách Giả', '2026-01-01T08:00:00']); await db.run('INSERT OR IGNORE INTO pos_wallets (phone, balance) VALUES (?, 0)', [s]); }
  const P1 = await ghi("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES ('DV1CG', 'Gói thử', 90000, 'ly', 9, 1)");
  const kenh = await q('SELECT id, tien_to FROM pos_kenh ORDER BY id LIMIT 2');
  /** Một đơn. cot: cột ghi đè; dong: [[product_id, sl, giá, cột thêm]]. tong = Σ dòng − giảm + phí ship. */
  const don = async (luc, ho, dong, cot = {}) => {
    const tien = dong.reduce((s, d) => s + d[1] * d[2], 0), tong = tien - (cot.discount || 0) + (cot.shipping_fee || 0);
    const chia = ['cash_amount', 'transfer_amount', 'balance_amount', 'parent_balance_amount', 'debt_amount', 'san_tra'].some((c) => cot[c] !== undefined);
    const g = { customer_name: 'Khách Giả', subtotal: tien, discount: 0, shipping_fee: 0, total: tong, payment_method: 'cash', cash_amount: chia ? 0 : tong, transfer_amount: 0, balance_amount: 0,
      status: 'completed', payment_status: 'paid', created_by: ['chu', 'nv_1c'][soDon % 2], ...cot, created_at: luc, ho_id: ho };
    const id = await ghi(`INSERT INTO pos_orders (code, ${Object.keys(g).join(', ')}) VALUES (?, ${Object.keys(g).map(() => '?').join(', ')})`, [`DV1C-${++soDon}`, ...Object.values(g)]);
    for (const [p, sl, gia, them = {}] of dong) {
      const c = { order_id: id, product_id: p, product_code: maMon[p] || `MA${p}`, product_name: `Món ${p}`, quantity: sl, unit_price: gia, total_price: sl * gia, ...them };
      await db.run(`INSERT INTO pos_order_items (${Object.keys(c).join(', ')}) VALUES (${Object.keys(c).map(() => '?').join(', ')})`, Object.values(c));
    }
    return id;
  };
  const maDon = async (id) => (await mot('SELECT code FROM pos_orders WHERE id = ?', [id])).code;
  const vi = (sdt, loai, tien, luc, o = {}) => db.run(`INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, thuong, qua, order_id, payment_method, ho_id, created_at)
    VALUES (?, 'Khách Giả', ?, ?, ?, ?, ?, ?, ?, ?)`, [sdt, loai, tien, o.thuong ?? 0, o.qua ?? 0, o.don ?? null, o.cach ?? null, o.ho ?? null, luc]);
  const thuNo = (d, cach, tien, luc) => db.run("INSERT INTO pos_order_log (order_id, loai, noi_dung, chi_tiet, nguoi, luc) VALUES (?, 'thu', 'Thu nợ', ?, 'chu', ?)", [d, J({ cach, so_tien: tien }), luc]);
  const hoanDuyet = async (d, cach, tien, luc) => db.run('INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [d, 9000 + (++soPhu), await maDon(d), luc.slice(0, 10), SDT[0], tien, cach, 'chu', luc]);
  const hoanMat = (d, cach, tien, luc) => db.run("INSERT INTO pos_hoan_tien_mat (order_id, so_tien, ly_do_ma, ly_do, nguoi, luc, cach) VALUES (?, ?, 'khac', 'thử', 'chu', ?, ?)", [d, tien, luc, cach]);
  const theGiao = (d, tt, them = {}) => { const c = { order_id: d, ten_nhan: 'Người Giả', sdt_nhan: '0900000000', dia_chi: 'Phố Giả', loai_xe: 'xe_may', trang_thai: tt, tao_luc: '2026-12-01T08:00:00', ...them };
    return db.run(`INSERT INTO pos_giao_chuyen (${Object.keys(c).join(', ')}) VALUES (${Object.keys(c).map(() => '?').join(', ')})`, Object.values(c)); };
  const donSan = async (d, i, gia, ve) => db.run(`INSERT INTO pos_don_kenh (order_id, kenh_id, ma_san, ma_san_chuan, tong_gia_kenh, giam_quan, phi_pn, thue_pn, phi, thue, du_kien_ve, luc)
    VALUES (?, ?, ?, ?, ?, 1000, 250, 45, ?, ?, ?, ?)`, [d, kenh[i].id, `S${d}`, `S${d}`, gia, gia - ve, 0, ve, getNow()]);
  const donApp = async (d, tienTrinh, luc) => {
    const p = await ghi("INSERT INTO pos_phien_thanh_toan (than, tong, con_lai, cach, trang_thai, het_han, order_id, nguoi_tao, tao_luc) VALUES ('{}', 1000, 1000, 'payos', 'da_thu', ?, ?, 'app', ?)", [luc, d, luc]);
    await db.run("INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, tien_trinh_quay, tao_luc) VALUES (?, ?, ?, 'x', '{}', ?, ?, ?)", [`A${d}`, SDT[1], `kg${d}`, p, tienTrinh, luc]);
  };
  const muaGoi = async (luc, ho, sdt, daLay = 0) => {
    const d = await don(luc, ho, [[-P1, 1, 90000]], { customer_phone: sdt });
    const g = await ghi("INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, created_at) VALUES (?, ?, ?, 9, ?, 'active', ?)", [sdt, P1, d, daLay, luc]);
    return { d, g };
  };

  // ── mọi cửa báo cáo theo hộ đang bán (cùng một danh sách cho mục S, X, --goc) ──
  const CHUNG = '/reports/';
  const KY = 'from=2026-11-01&to=2026-12-31';
  const CUA = {
    ngay5: CHUNG + 'daily?date=2026-12-05', ngay11: CHUNG + 'daily?date=2026-12-11', ngay26: CHUNG + 'daily?date=2026-12-26',
    ngay_khoang: CHUNG + 'daily?tu=2026-12-01&den=2026-12-26',   // ghép BAOCAO-KHOANG-1: cả khoảng cũng theo hộ
    ban_ngay: CHUNG + `sales?${KY}`, ban_tuan: CHUNG + `sales?${KY}&group_by=week`, ban_thang: CHUNG + `sales?${KY}&group_by=month`,
    san_pham: CHUNG + `products?${KY}&limit=1000`, nhan_vien: CHUNG + `staff?${KY}`, chiet_khau: CHUNG + `discounts?${KY}`,
    so_sach: CHUNG + 'so-sach?tu=2026-11-01&den=2026-12-26', so_sach_ngay: CHUNG + 'so-sach?tu=2026-12-11&den=2026-12-11',
    doi_soat_ngay: CHUNG + 'doi-soat?kieu=ngay&ngay=2026-12-11', doi_soat_tuan: CHUNG + 'doi-soat?kieu=tuan&ngay=2026-12-11', doi_soat_thang: CHUNG + 'doi-soat?kieu=thang&ngay=2026-12-11',
    kenh_ngay: '/kenh/bao-cao?nhom=ngay&tu=2026-11-01&den=2026-12-31', kenh_tuan: '/kenh/bao-cao?nhom=tuan&tu=2026-11-01&den=2026-12-31', kenh_thang: '/kenh/bao-cao?nhom=thang&tu=2026-11-01&den=2026-12-31',
  };
  /** Số của CẢ QUÁN (không chia được theo hộ — màn ghi chữ "cả quán"). */
  const CA_QUAN = { so_sach: /^giu_ho\./, so_sach_ngay: /^giu_ho\./,
    doi_soat: /^(tien\.(diem|gift_card|xoa_tk|quan_tang)\.|tien\.gioi_thieu\.da_phat$|so_luong\.|so_hd|san_tuan\[.*\]\.(da_chuyen|lech|du_kien_ve)$)/, kenh: /^lech_to_do$|\.(da_chuyen|lech)$/ };
  const KHONG_CONG = { chiet_khau: /avg_discount_per_order$/, kenh: /\.ve_ca_quan$/,   // cột chỉ có khi hai hộ — mục D6 kiểm
    doi_soat: /^(tien\.diem_he_so\.diem_uoc$|(do|can_xem|cu|da_xu_ly)\[|bat_bien\[|cach_xu_ly)/ };
  const locCua = (ten) => { const nhom = ten.startsWith('doi_soat') ? 'doi_soat' : ten.startsWith('kenh') ? 'kenh' : ten; return { caQuan: CA_QUAN[nhom], khongCong: KHONG_CONG[nhom] }; };
  const docHet = async (them = {}, ds = CUA) => { const ra = {}; for (const [ten, url] of Object.entries(ds)) ra[ten] = await lay(url, them); return ra; };

  // ═════════════════════════════════════════════════════════════════════════
  muc(`[S] Σ hai hộ = cả quán từng đồng, mọi cửa (hạt ${HAT})`);
  const luu = {};
  await chay('S', async () => {
    const TT = ['completed', 'completed', 'completed', 'completed', 'cancelled', 'refunded'];
    for (let i = 0; i < 260; i++) {
      const ho = [1, 2, 2, 1, null][R(5)], ngay = R(6) ? D(1 + R(26)) : D(1 + R(30), '2026-11'), luc = `${ngay}T${String(7 + R(13)).padStart(2, '0')}:${String(R(60)).padStart(2, '0')}:00`;
      const kieu = R(16), sdt = R(3) ? SDT[R(8)] : null, m = () => { const p = mon6[R(6)]; return [p, 1 + R(3), 1000 * (10 + R(40)) + (R(4) ? 0 : 300), p !== mon6[0] || R(3) ? {} : { co_ma: 'L' }]; }, dong = [m(), ...(R(2) ? [m()] : [])];
      const tong = dong.reduce((s, d) => s + d[1] * d[2], 0), status = TT[R(6)];
      const huy = status === 'cancelled' ? { cancelled_at: `${D(20 + R(7))}T1${R(9)}:00:00`, ...(R(2) ? { huy_ly_do_ma: R(4) ? 'khach_doi_y' : 'don_thu' } : {}) } : {};
      let id;
      if (kieu === 0) id = await don(luc, ho, dong, { customer_phone: sdt, cash_amount: 0, transfer_amount: tong, status, ...huy });
      else if (kieu === 1) { const v = Math.floor(tong / 3); id = await don(luc, ho, dong, { customer_phone: SDT[2], balance_amount: v, parent_balance_amount: 1000, cash_amount: tong - v - 1000, status, ...huy }); await vi(SDT[2], 'purchase', -v, luc, { don: id, thuong: -Math.min(v, 700), qua: -200 }); }
      else if (kieu === 2) { id = await don(luc, ho, dong, { customer_phone: sdt, cash_amount: tong - 4000, debt_amount: 4000, payment_status: 'partial' }); }
      else if (kieu === 3) { id = await don(luc, ho, dong, { customer_phone: sdt }); await thuNo(id, R(2) ? 'cash' : 'transfer', 3000, `${D(20 + R(6))}T10:00:00`); }
      else if (kieu === 4) id = await don(luc, ho, dong, { lam_tron: R(2) ? 700 : -300, tien_le_trang_thai: ['vao_vi', 'cho', 'da_nhan'][R(3)] });
      else if (kieu === 5) id = await don(luc, ho, dong, { tien_thoi: 7000, tien_thoi_trang_thai: ['vao_vi', 'cho', 'da_nhan', 'huy'][R(4)], tien_thoi_het_han: `${D(R(2) ? 10 : 30)}T10:00:00`, status, ...huy });
      else if (kieu === 6) { id = await don(luc, ho, dong, { payment_method: 'san', san_tra: tong, status: status === 'refunded' ? 'completed' : status, ...huy }); await donSan(id, R(2), tong, tong - 5000); }
      else if (kieu === 7) id = await don(luc, ho, dong, { discount: 5000, discount_code: ['GIAM5', 'GIAM9'][R(2)], customer_phone: sdt });
      else if (kieu === 8) { id = await don(luc, ho, dong, { shipping_fee: 15000, giam_ship: 5000, customer_phone: sdt }); await theGiao(id, 'xong', { lay_hang_luc: luc, xong_luc: luc, phi_khach: 15000, phi_that: 18000, giam_aha: 1000 }); }
      else if (kieu === 9) { const g = await muaGoi(luc, ho, SDT[R(8)], 1); id = await don(luc, [1, 2][R(2)], [[mon6[0], 1, 0]], { customer_package_id: g.g, customer_phone: SDT[3] }); }
      else if (kieu === 10) id = await don(luc, ho, [[-2000001, 1, 100000]], { customer_phone: SDT[4] });
      else if (kieu === 11) { id = await don(luc, ho, [[-3000001, 1, 50000]], { cash_amount: 20000, transfer_amount: 30000 }); await db.run("INSERT INTO pos_gift_card (ma, menh_gia_id, ten, khach_tra, vao_tk, order_id, mua_luc, het_han_nhap) VALUES (?, 1, 'KM', 50000, 55000, ?, ?, '2027-12-01')", [`G${id}`, id, luc]); }
      else if (kieu === 12) { id = await don(luc, ho, [[...dong[0].slice(0, 3), { dot_unit_price: dong[0][2] - 2000, dot_id: 7, ten_dot: 'Đợt thử', tich_diem: 2 }]]); await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, created_at) VALUES (?, 'earn', 3, ?, ?)", [SDT[5], id, luc]); }
      else if (kieu === 13) { id = await don(luc, ho, [[mon6[1], 1, 20000, { combo_so: 1 }], [mon6[2], 1, 15000, { combo_so: 1 }]]); await db.run("INSERT INTO pos_don_combo (order_id, combo_so, chuong_trinh_id, ten, so_luong, gia, chenh, gia_le, luc) VALUES (?, 1, 3, 'Combo thử', 1, 33000, 2000, 40000, ?)", [id, luc]); }
      else if (kieu === 14) { id = await don(luc, ho, dong, { discount: 3000 }); await db.run("INSERT INTO pos_don_ct (order_id, chuong_trinh_id, ten_ct, ky, tien_mien, tien_giam, luc) VALUES (?, 4, 'CT thử', '2026', 2000, 1000, ?)", [id, luc]); await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, granted_at, used_order_id, nguon, so_tien_giam) VALUES (?, ?, ?, ?, ?, 3000)", [`V${i}`, SDT[6], luc, id, R(2) ? 'gioi_thieu' : 'mau']); }
      else id = await don(luc, ho, dong, { status, ...huy });
      if (R(6) === 0 && kieu < 9) await hoanDuyet(id, ['tien_mat', 'chuyen_khoan', 'vao_vi'][R(3)], 1000 * (1 + R(5)), `${D(18 + R(9))}T16:00:00`);
      if (R(12) === 0) await hoanMat(id, ['tien_mat', 'chuyen_khoan'][R(2)], 2000, `${D(18 + R(9))}T17:00:00`);
      if (R(9) === 0) await vi(SDT[7], R(2) ? 'refund' : 'compensation', 1500, `${D(18 + R(9))}T18:00:00`, { don: id, thuong: 500, qua: 100 });
    }
    for (const n of [5, 11, 26]) for (const ho of [1, 2]) await don(`${D(n)}T07:30:00`, ho, [[mon6[1], ho, 31000]]);   // mỗi ngày đang soi chắc có đơn của cả hai hộ
    for (const [ho, sdt] of [[1, SDT[1]], [2, SDT[1]], [null, SDT[2]], [2, SDT[2]], [2, SDT[3]]]) await muaGoi(`${D(11)}T08:00:00`, ho, sdt, 1);   // chắc có gói ở cả hai hộ, một khách giữ gói của hai hộ
    for (let i = 0; i < 24; i++) await vi(SDT[R(8)], 'topup', 1000 * (20 + R(80)), `${D(1 + R(26))}T09:3${R(10)}:00`, { cach: [null, 'cash', 'transfer'][R(3)], ho: [1, 2, null][R(3)], thuong: R(2) ? 1000 : 0 });
    await vi(SDT[0], 'xoa_tai_khoan', -500, `${D(11)}T12:00:00`, { ho: 2 });
    for (const [t, i, n] of [['2026-12-07', 0, 480000], ['2026-12-07', 1, 90000], ['2026-11-30', 0, 5000]]) await db.run("INSERT INTO pos_kenh_chuyen (kenh_id, tuan_tu, so_tien, nguoi, luc) VALUES (?, ?, ?, 'chu', ?)", [kenh[i].id, t, n, `${D(15)}T09:00:00`]);
    const mocs = await dem('SELECT COUNT(*) AS n FROM pos_orders WHERE ho_id = 2') > 60 && await dem('SELECT COUNT(*) AS n FROM pos_orders WHERE ho_id IS NULL') > 20;
    k('S0 bộ đơn đủ lớn: > 60 đơn hộ 2, > 20 đơn cũ chưa ghi hộ', mocs);

    const mot1 = await docHet();   // chưa có hộ thứ hai
    if (BAN_CU) {
      const lech = [];
      for (const url of [...Object.values(CUA), '/orders?from=2026-12-01&to=2026-12-26&limit=500&cho_cu=1', '/orders?date=2026-12-11&limit=30', '/orders?limit=20&status=cancelled', `/orders?customer_phone=${SDT[2]}`, '/orders/cho-thu',
        '/packages/customer-packages/all', ...['dang_dung', 'lau', 'xong'].map((l) => `/packages/customer-packages/theo-khach?loc=${l}`), '/reports/balance']) {
        const [a, b] = [await goi('GET', url, undefined, { dau: '/cu', tho: true }), await goi('GET', url, undefined, { tho: true })];
        if (a.status !== 200 || !a.buf.equals(b.buf)) lech.push(url + ' ' + a.status + ' ' + a.buf.length + '/' + b.buf.length);
      }
      k('S1g quán MỘT hộ: mọi cửa báo cáo + Đơn trả lời giống TỪNG BYTE bản trước khi vá', lech.length === 0, lech.join(' · '));
    }
    const KHOA_CU = { ngay5: 'date,thuc_thu,order_stats,hoan_tra,doanh_thu_thuan,package_stats,balance_stats,top_products,orders', ban_ngay: 'from,to,group_by,sales,totals',
      chiet_khau: 'from,to,summary,by_code,by_voucher,by_date', so_sach: 'tu,den,tien_vao,ban_hang,giu_ho', kenh_tuan: 'nhom,tu,den,lech_to_do,dong',
      doi_soat_ngay: 'ket_qua,kieu,tu,den,hom_nay,bat_bien,tien,so_hd,ket,do,can_xem,cu,da_xu_ly,cach_xu_ly,so_luong',
      doi_soat_tuan: 'ket_qua,kieu,tu,den,hom_nay,bat_bien,tien,sao_ke,san_tuan,do,can_xem,cu,da_xu_ly,cach_xu_ly,so_luong' };
    k('S1 quán MỘT hộ: khoá của từng câu trả lời đúng NGUYÊN danh sách cũ, đúng thứ tự (không thêm `ho`)', Object.entries(KHOA_CU).every(([t, ds]) => Object.keys(mot1[t] || {}).join(',') === ds) && Array.isArray(mot1.san_pham) && Array.isArray(mot1.nhan_vien),
      Object.entries(KHOA_CU).filter(([t, ds]) => Object.keys(mot1[t] || {}).join(',') !== ds).map(([t]) => `${t}: ${Object.keys(mot1[t] || {})}`).join(' | '));

    await themHo2();
    luu.ca = mot1;
    await banHo(1); luu.h1 = await docHet();
    await banHo(2); luu.h2 = await docHet();
    const ca2 = await motHo(() => docHet());
    k('S2 đọc lại cả quán sau khi thêm hộ 2 vẫn đúng số cũ (thêm hộ không đổi dữ liệu)', Object.keys(CUA).filter((t) => t !== 'doi_soat_ngay').every((t) => bang(ca2[t], mot1[t])));
    for (const ten of Object.keys(CUA)) {
      const r = soTong(luu.ca[ten], luu.h1[ten], luu.h2[ten], locCua(ten));
      const khac = !bang(luu.h1[ten], luu.h2[ten]);
      k(`S3 ${ten}: Σ hai hộ = cả quán, ${r.so} số`, r.so > 3 && khac && r.lech.length === 0, `${khac ? '' : 'hai hộ thấy y hệt nhau · '}${r.lech.length} lệch: ${r.lech.slice(0, 3).join(' ; ')}`);
    }
    k('S4 hai hộ: câu trả lời ghi rõ số của hộ nào (id + tên)', ['ngay5', 'ban_ngay', 'chiet_khau', 'so_sach', 'doi_soat_ngay', 'kenh_tuan'].every((t) => bang(luu.h2[t]?.ho, { id: 2, ten: 'Hộ Hai Thử' }) && bang(luu.h1[t]?.ho, { id: 1, ten: 'Hộ Một Thử' })),
      J(Object.fromEntries(Object.keys(CUA).map((t) => [t, luu.h2[t]?.ho]))));
    // gói: mỗi gói đúng một hộ (hộ của đơn MUA gói), không gói nào rơi mất
    const goiCua = async () => (await lay('/packages/customer-packages/all')).data.map((g) => g.id).sort((a, b) => a - b);
    const g2 = await goiCua(); await banHo(1); const g1 = await goiCua();
    const tay = async (ho) => (await q('SELECT cp.id FROM pos_customer_packages cp JOIN pos_orders o ON o.id = cp.order_id WHERE COALESCE(o.ho_id, 1) = ? ORDER BY cp.id', [ho])).map((x) => x.id);
    k('S5 Gói SP (mọi gói): hộ 1 và hộ 2 thấy đúng gói bán ở đơn của mình', g1.length > 2 && g2.length > 2 && bang(g1, await tay(1)) && bang(g2, await tay(2)), `${g1.length} ${g2.length}`);
    const theoKhach = async (them = '') => { const ra = []; for (const l of ['dang_dung', 'xong']) for (const c of (await lay(`/packages/customer-packages/theo-khach?loc=${l}${them}`)).data || []) for (const v of Object.values(c)) if (Array.isArray(v)) for (const g of v) ra.push(g.id); return [...new Set(ra)].sort((a, b) => a - b); };
    const t1 = await theoKhach(), t1g = await theoKhach(`&goi=${P1}`); await banHo(2); const t2 = await theoKhach();
    k('S6 Gói SP theo khách: cũng vậy; lọc theo loại gói (?goi=) vẫn theo hộ', bang(t1, await tay(1)) && bang(t2, await tay(2)) && bang(t1g, t1), `${t1} | ${t2} | ${t1g}`);
    const haiBen = (await q(`SELECT cp.customer_phone AS s FROM pos_customer_packages cp JOIN pos_orders o ON o.id = cp.order_id GROUP BY cp.customer_phone HAVING COUNT(DISTINCT COALESCE(o.ho_id, 1)) = 2`))[0]?.s;
    const cuaKhach = await theoKhach(`&phone=${haiBen}`), tayKhach = (await q('SELECT id FROM pos_customer_packages WHERE customer_phone = ? ORDER BY id', [haiBen])).map((x) => x.id);
    k('S7 mở gói của MỘT khách (?phone=) → đủ gói của khách ở cả hai hộ (không giấu gói khách đang giữ)', !!haiBen && bang(cuaKhach, tayKhach), `${haiBen} ${cuaKhach} | ${tayKhach}`);
    // Chi Mai: cùng ngày, cùng hộ, đường khác hẳn (gom theo cột ho)
    const { DOC } = require(path.join(MAY_CHU, 'chimai', 'duLieu.js'));
    const tienCM = await DOC['/tien'](db, { tu: D(1), den: D(26) }), dtCM = await DOC['/doanh-thu'](db, { tu: D(1), den: D(26) });
    const lechCM = []; let soCM = 0;
    for (const ho of [1, 2]) {
      await banHo(ho);
      for (const n of [2, 5, 11, 19, 20, 22, 24, 26]) {
        const [ngay, ds] = [await lay(CHUNG + `daily?date=${D(n)}`), (await lay(CHUNG + `doi-soat?kieu=ngay&ngay=${D(n)}`)).tien];
        const dt = dtCM.find((x) => x.ngay === D(n) && x.ho === ho) || {}, s = (x) => Number(x || 0);
        for (const [c, o] of [['tien_mat', 'tien_mat'], ['chuyen_khoan', 'chuyen_khoan']]) {
          const t = tienCM.find((x) => x.ngay === D(n) && x.ho === ho && x.cach === c) || {};
          soCM++; if (!bang([s(t.rong), s(t.thu_no), s(t.tra_ra)], [ds[o].rong, ds[o].thu_no, ds[o].tra_ra])) lechCM.push(`/tien ${D(n)} hộ ${ho} ${c}`);
        }
        soCM++; if (!bang([dt.doanh_thu, dt.hoan, dt.tien_mat, dt.chuyen_khoan, dt.con_no, dt.phi_ship, dt.lam_tron].map(s), [ngay.order_stats.total_revenue, ngay.hoan_tra.tong, ngay.order_stats.cash_revenue, ngay.order_stats.transfer_revenue,
          ngay.order_stats.debt_revenue, ngay.order_stats.total_shipping, ngay.order_stats.lam_tron_revenue].map(s))) lechCM.push(`/doanh-thu ${D(n)} hộ ${ho}`);
      }
    }
    k('S8 bằng cửa Chi Mai /tien và /doanh-thu cùng ngày, cùng hộ (8 ngày × 2 hộ)', soCM === 48 && lechCM.length === 0, lechCM.slice(0, 6).join(' · '));
    // tắt hộ 2 giữa năm: tiền hộ 2 không được nhập vào hộ 1
    await banHo(1);
    await db.run('UPDATE pos_ho_kd SET dang_dung = 0');
    const tat = await lay(CUA.ban_ngay);
    await db.run('UPDATE pos_ho_kd SET dang_dung = 1');
    k('S9 tắt hộ 2 → báo cáo hộ 1 giữ nguyên số của hộ 1 (không gộp doanh thu hai hộ)', bang(tat.totals, luu.h1.ban_ngay.totals) && !bang(tat.totals, luu.ca.ban_ngay.totals), J(tat.totals));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] số TÍNH TAY: hai hộ một ngày, hoàn / đền sau khi đổi hộ, nạp tay');
  await chay('C', async () => {
    const N = '2026-10-10', ngay = CHUNG + `daily?date=${N}`, dsTien = async () => (await lay(CHUNG + `doi-soat?kieu=ngay&ngay=${N}`)).tien;
    // hộ 1: 100.000 tiền mặt + đơn cũ không ghi hộ 40.000 tiền mặt; hộ 2: 70.000 (50.000 CK, 20.000 nợ), 30.000 tiền mặt tròn lên 300
    const a = await don(`${N}T09:00:00`, 1, [[mon6[0], 1, 100000]]);
    await don(`${N}T09:10:00`, null, [[mon6[0], 1, 40000]]);
    const b = await don(`${N}T14:00:00`, 2, [[mon6[1], 1, 70000]], { transfer_amount: 50000, debt_amount: 20000 });
    await don(`${N}T14:10:00`, 2, [[mon6[1], 1, 30000]], { lam_tron: 300 });
    await vi(SDT[0], 'topup', 60000, `${N}T15:00:00`, { cach: 'cash', ho: 2 });
    await vi(SDT[0], 'topup', 5000, `${N}T15:10:00`);
    // đơn hộ 1 hoàn 12.000 tiền mặt lúc hộ 2 đang bán; đơn hộ 2 thu nợ 8.000 CK lúc hộ 1 đang bán
    await hoanDuyet(a, 'tien_mat', 12000, `${N}T16:00:00`);
    await thuNo(b, 'transfer', 8000, `${N}T10:00:00`);
    await banHo(1);
    const h1 = await lay(ngay), t1 = await dsTien();
    await banHo(2);
    const h2 = await lay(ngay), t2 = await dsTien();
    const so1 = [h1.order_stats.total_orders, h1.order_stats.total_revenue, h1.hoan_tra.tong, h1.doanh_thu_thuan, h1.thuc_thu], so2 = [h2.order_stats.total_orders, h2.order_stats.total_revenue, h2.hoan_tra.tong, h2.doanh_thu_thuan, h2.thuc_thu];
    // hộ 1 thực thu: 140.000 + nạp tay cũ 5.000 − 12.000 = 133.000 · hộ 2: tiền mặt 30.300 + nạp 60.000 + CK 50.000 (đơn đã gồm? thu nợ 8.000 ghi thêm vế thu, vế bán trừ lại) = 140.300
    k('C1 hộ 1: 2 đơn (có đơn cũ chưa ghi hộ), bán 140.000, hoàn 12.000, thuần 128.000, thực thu 133.000', bang(so1, [2, 140000, 12000, 128000, 133000]), J(so1));
    k('C2 hộ 2: 2 đơn, bán 100.000, KHÔNG dính khoản hoàn của bill hộ 1, thực thu 140.300', bang(so2, [2, 100000, 0, 100000, 140300]), J(so2));
    k('C3 nạp tay về hộ ghi trên dòng ví, không ghi → hộ 1; thu nợ về hộ của bill', bang([t1.tien_mat.nap_vi, t2.tien_mat.nap_vi, t1.chuyen_khoan.thu_no, t2.chuyen_khoan.thu_no], [5000, 60000, 0, 8000]), J([t1.tien_mat, t2.tien_mat, t1.chuyen_khoan, t2.chuyen_khoan]));
    k('C4 danh sách đơn trong báo cáo ngày cũng của hộ đang bán', h1.orders.length === 2 && h2.orders.length === 2 && h2.orders.every((o) => o.ho_id === 2), J(h2.orders.map((o) => o.ho_id)));
    // đường THẬT: hoàn + đền đơn hộ 1 trong lúc hộ 2 đang bán
    datGio('2026-12-26T11:00:00');
    const c = await don('2026-12-26T09:00:00', 1, [[mon6[0], 1, 50000]], { customer_phone: SDT[1], cash_amount: 50000 });
    const doc = async (ho) => { await banHo(ho); return [await lay(CUA.ngay26), (await lay(CHUNG + 'doi-soat?kieu=ngay&ngay=2026-12-26')).tien, await lay(CHUNG + 'so-sach?tu=2026-12-26&den=2026-12-26')]; };
    const [d1, s1] = await doc(1), [d2, s2] = await doc(2);
    const r1 = await goi('POST', '/hoan', { order_id: c, so_tien: 9000, cach: 'tien_mat', ly_do: 'khách trả lại', ma_gui: 'dv1c-' + ngauNhien(), pin: PIN });
    const r2 = await goi('POST', '/damages', { order_id: c, product_code: maMon[mon6[0]], quantity: 1, reason: 'quality', action: 'refund', refund_amount: 3000, ma_gui: 'dv1c-den-' + ngauNhien(), pin: PIN });
    const [e2, u2] = await doc(2), [e1, u1] = await doc(1);
    k('C5 hoàn 9.000 đơn hộ 1 bằng đường thật lúc hộ 2 đang bán → báo cáo + Đối soát HỘ 1 trừ đúng 9.000, hộ 2 không đổi một đồng', la(r1, 200) && la(r2, 200) && e1.hoan_tra.tong - d1.hoan_tra.tong === 9000 && u1.tien_mat.tra_ra - s1.tien_mat.tra_ra === 9000
      && e2.hoan_tra.tong === d2.hoan_tra.tong && u2.tien_mat.tra_ra === s2.tien_mat.tra_ra && e2.thuc_thu === d2.thuc_thu, `${moTa(r1)} ${moTa(r2)} ${e1.hoan_tra.tong - d1.hoan_tra.tong} ${u1.tien_mat.tra_ra - s1.tien_mat.tra_ra}`);
    // tiền đền vào tài khoản khách không trừ ở báo cáo nào (luật có sẵn) — dòng ví phải thuộc hộ của bill, và không số nào của hộ kia nhúc nhích
    let kinh = null; try { kinh = require(path.join(MAY_CHU, 'ho', 'loc.js')).kinhHo; } catch { /* bản gốc chưa có */ }
    const denCua = async (ho) => (kinh ? Number((await kinh(q, ho)("SELECT COALESCE(SUM(amount), 0) AS n FROM pos_balance_transactions WHERE type = 'compensation' AND order_id = ?", [c]))[0].n) : null);
    k('C5b đền 3.000 đơn hộ 1 lúc hộ 2 đang bán → dòng ví thuộc HỘ 1; cả báo cáo ngày, Đối soát của hộ 2 không đổi số nào', bang([await denCua(1), await denCua(2)], [3000, 0]) && bang([...trai([e2, u2])], [...trai([d2, s2])]), J([await denCua(1), await denCua(2)]));
    const tongC = soTong(await motHo(() => lay(CUA.ngay26)), e1, e2);
    k('C6 thu / hoàn / đền xong, Σ hai hộ vẫn = cả quán ở ngày đó', tongC.lech.length === 0, tongC.lech.slice(0, 4).join(' ; '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] Đối soát: bất biến chạy cả quán, dòng lệch ghi rõ hộ');
  await chay('D', async () => {
    const N = '2026-10-12';
    const x = await don(`${N}T14:00:00`, 2, [[mon6[2], 1, 45000]], { cash_amount: 50000 });   // ghi 50.000 cho đơn 45.000 → lệch thật
    const y = await don(`${N}T09:00:00`, 1, [[mon6[2], 1, 21000]], { cash_amount: 26000 });
    const [mx, my] = [await maDon(x), await maDon(y)];
    const doc = () => lay(CHUNG + `doi-soat?kieu=ngay&ngay=${N}`), dong = (kq, ma) => (kq.do || []).filter((l) => l.mo_ta.includes(ma + ':') || l.mo_ta.includes(ma + ' '));
    await banHo(1); const h1 = await doc();
    await banHo(2); const h2 = await doc();
    const ca = await motHo(doc);
    k('D1 dòng lệch của CẢ hai hộ hiện dù đang bán hộ nào; số dòng = quán một hộ', dong(h1, mx).length > 0 && dong(h1, my).length > 0 && bang(h1.so_luong, ca.so_luong) && bang(h2.so_luong, ca.so_luong) && h1.do.length === ca.do.length, `${J(h1.so_luong)} ${J(ca.so_luong)}`);
    k('D2 mỗi dòng lệch của một đơn ghi rõ hộ của đơn đó', dong(h1, mx).every((l) => bang(l.ho, { id: 2, ten: 'Hộ Hai Thử' })) && dong(h1, my).every((l) => bang(l.ho, { id: 1, ten: 'Hộ Một Thử' })) && dong(h1, mx).length > 0, J([...dong(h1, mx), ...dong(h1, my)]));
    // mỗi kiểu mô tả một dòng có thật trong kho: dòng của hộ 2 → hộ 2, của hộ 1 → hộ 1
    const { ganHo } = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
    const phien = (ho, ma) => ghi("INSERT INTO pos_phien_thanh_toan (than, tong, con_lai, cach, ma_payos, trang_thai, het_han, nguoi_tao, tao_luc, ho_id) VALUES ('{}', 1000, 1000, 'payos', ?, 'huy', ?, 'chu', ?, ?)", [ma, `${N}T10:00:00`, `${N}T10:00:00`, ho]);
    const bao = (khoa, ma, ketQua, lyDo) => ghi('INSERT INTO pos_payos_su_kien (khoa, ma_payos, so_tien, ket_qua, ly_do, luc) VALUES (?, ?, 77000, ?, ?, ?)', [khoa, ma, ketQua, lyDo, `${N}T10:05:00`]);
    const ph = { 1: await phien(1, 990001), 2: await phien(2, 990002) };
    const mauDong = async (ho) => {
      const goi = (await mot(`SELECT cp.id FROM pos_customer_packages cp JOIN pos_orders o ON o.id = cp.order_id WHERE COALESCE(o.ho_id, 1) = ${ho} LIMIT 1`)).id;
      const viDong = (await mot(`SELECT id FROM pos_balance_transactions WHERE order_id IS NULL AND COALESCE(ho_id, 1) = ${ho} LIMIT 1`)).id;
      const viDon = (await mot(`SELECT t.id FROM pos_balance_transactions t JOIN pos_orders o ON o.id = t.order_id WHERE COALESCE(o.ho_id, 1) = ${ho} LIMIT 1`)).id;
      const id = ho === 1 ? y : x, ma = ho === 1 ? my : mx;
      return [`đơn #${id}, ví: lệch`, `gói #${goi} đã giao quá`, `ví 09: điều chỉnh tay (sổ ví #${viDong})`, `ví 09: điều chỉnh tay (sổ ví #${viDon})`, `phiên #${ph[ho]} (mã 1): ghi tiền 2 lần`, `đơn mua gói ${ma} lấy ngay`, `đơn mua thẻ ${ma}: lệch`,
        `ví 09: điều chỉnh tay +1.000đ "bù đơn ${ho === 1 ? mx : my}" (sổ ví #${viDong})`,   // chữ người gõ nhắc đơn hộ kia → vẫn theo hộ của dòng ví / đơn / phiên của chính dòng đó
        `đơn ${ma}: xác nhận tay chuyển khoản 1.000đ bởi chu — gộp với đơn ${ho === 1 ? mx : my} (phiên #${ph[ho]})`, `đơn ${ma}: Đổi tiền mặt → CK · giống đơn ${ho === 1 ? mx : my} — bởi chu (nhật ký #1)`,
        `đơn null: xác nhận tay chuyển khoản 1.000đ bởi chu — gộp với đơn ${ho === 1 ? mx : my} (phiên #${ph[ho]})`,   // đơn đã xoá hẳn: còn phiên biết hộ
        `dòng mua thẻ #1 của đơn #${id} đã huỷ`, `yêu cầu hoàn #1 (đơn #${id}): gắn dòng sổ (không có), hoàn 1`, `sổ chương trình #1: đơn #${id} không còn`,
        `phiếu bán #1 của đơn #${id} không còn`, `mã ABC đã dùng trên đơn ${ma} (completed)`];
    };
    const saiMau = [];
    for (const ho of [1, 2]) for (const mo_ta of await mauDong(ho)) { const d = { mo_ta }; await ganHo([d]); if (d.ho?.id !== ho) saiMau.push(`hộ ${ho} · ${mo_ta} → ${J(d.ho)}`); }
    for (const mo_ta of [`đơn null: Đổi tiền mặt → CK · giống đơn ${mx} — bởi chu (nhật ký #1)`, `đơn null: Đổi · giống đơn #${x}, gói #1, phiên #1 — bởi chu (nhật ký #1)`]) { const d = { mo_ta }; await ganHo([d]); if (d.ho) saiMau.push(`đơn đã xoá · ${mo_ta} → ${J(d.ho)}`); }
    k('D2b mọi kiểu mô tả (đơn #, gói #, sổ ví #, phiên #, đơn mua gói, đơn mua thẻ) đều tra ra đúng hộ', saiMau.length === 0, saiMau.join(' ; '));
    const bc = [await bao('990002:r1', 990002, 'khong_phien', null), await bao('tingee:ho2:DV1C', null, 'khong_phien', null), await bao('tingee:DV1C', null, 'khong_phien', null), await bao('tingee:tin-la:0a1b2c', null, 'khong_phien', 'Tingee: tin không có mã giao dịch'), await bao('sepay:9', null, 'khong_phien', null)];
    // chủ quán "Mở lại", ghi chú nhắc đơn của hộ kia → vẫn theo tài khoản nhận tiền
    const moLai = async (khoa, ma) => { const id = await bao(khoa, null, 'khong_phien', null); await db.run("INSERT INTO pos_tien_ve_xu_ly (su_kien_id, hanh_dong, cach, ghi_chu, nguoi, luc) VALUES (?, 'mo_lai', NULL, ?, 'chu', ?)", [id, `ghi nhầm vào đơn ${ma}`, `${N}T10:06:00`]); return id; };
    bc.push(await moLai('tingee:ho2:DV1CGC', my), await moLai('tingee:tin-la:9f9f', mx));
    const coBao = await doc(), hoBao = bc.map((id) => { const d = [...coBao.do, ...coBao.can_xem].find((l) => l.su_kien === id); return d ? d.ho?.id ?? 'cả quán' : 'không thấy dòng'; });
    k('D2c báo tiền về: của phiên → hộ của phiên; Tingee không thuộc phiên nào → hộ có khoá ký tin; tin không có mã giao dịch / cổng không ghi hộ → không gán bừa', bang(hoBao, [2, 2, 1, 'cả quán', 'cả quán', 2, 'cả quán']), J(hoBao));
    await db.run('DELETE FROM pos_tien_ve_xu_ly'); await db.run(`DELETE FROM pos_payos_su_kien WHERE id IN (${bc.join(',')})`); await db.run('DELETE FROM pos_phien_thanh_toan WHERE ma_payos IN (990001, 990002)');
    k('D3 quán một hộ: dòng lệch không có ô hộ', ca.do.length > 0 && ca.do.every((l) => !('ho' in l)));
    for (const id of [x, y]) await db.run('UPDATE pos_orders SET cash_amount = total WHERE id = ?', [id]);   // gỡ lệch đã cài
    // số của cả quán (điểm, gift card…) đọc được giống nhau dù đang bán hộ nào, và không báo gift card lệch giả
    k('D4 gift card, điểm: số cả quán y hệt ở hai hộ; đối chiếu gift card không lệch giả', bang(luu.h1.doi_soat_thang.tien.gift_card, luu.ca.doi_soat_thang.tien.gift_card) && bang(luu.h2.doi_soat_thang.tien.gift_card, luu.ca.doi_soat_thang.tien.gift_card)
      && luu.ca.doi_soat_thang.tien.gift_card.doi_chieu.khop_tien === true && luu.h2.doi_soat_thang.tien.gift_card.doi_chieu.khop_tien === true, J(luu.h2.doi_soat_thang?.tien?.gift_card?.doi_chieu));
    k('D5 sàn tuần: dự kiến về so với số sàn đã chuyển (cả quán) — lệch y hệt quán một hộ, không vì đổi hộ mà đỏ', luu.ca.doi_soat_tuan.san_tuan.length > 0 && bang(luu.h1.doi_soat_tuan.san_tuan, luu.ca.doi_soat_tuan.san_tuan) && bang(luu.h2.doi_soat_tuan.san_tuan, luu.ca.doi_soat_tuan.san_tuan), J(luu.h2.doi_soat_tuan?.san_tuan));
    const lech = (kq) => kq.dong.filter((d) => d.da_chuyen !== null).map((d) => [d.ky_tu, d.kenh_id, d.da_chuyen, d.lech, d.do, d.ve_ca_quan]);
    const mau = lech(luu.ca.kenh_tuan).map((d) => d.slice(0, 5));
    k('D6 Kênh bán tuần: "sàn đã chuyển" và lệch là số cả quán (kèm dự kiến về cả quán), giống quán một hộ', mau.length >= 3 && [luu.h1, luu.h2].every((h) => bang(lech(h.kenh_tuan).map((d) => d.slice(0, 5)), mau) && lech(h.kenh_tuan).every((d) => d[2] - d[5] === d[3])), J([lech(luu.h2.kenh_tuan), mau]));
    // hộ không có đơn sàn trong tuần vẫn phải có dòng để ghi số sàn đã chuyển (số sàn là của cả quán)
    const hang = (kq) => kq.dong.map((d) => `${d.ky_tu}|${d.kenh_id}`).sort();
    const san1 = await don('2026-08-04T09:00:00', 1, [[mon6[0], 1, 50000]], { customer_phone: null });
    const kenh1 = await mot('SELECT id FROM pos_kenh ORDER BY id LIMIT 1');
    const cot = (await q('PRAGMA table_info(pos_don_kenh)')).map((c) => c.name).filter((c) => !['id', 'order_id', 'kenh_id', 'ma_san', 'ma_san_chuan'].includes(c));
    await db.run(`INSERT INTO pos_don_kenh (order_id, kenh_id, ma_san, ma_san_chuan, ${cot.join(', ')}) SELECT ?, ?, 'DV1C-RIENG', 'DV1CRIENG', ${cot.join(', ')} FROM pos_don_kenh LIMIT 1`, [san1, kenh1.id]);
    const tuanRieng = CHUNG.replace('reports/', '') + 'kenh/bao-cao?nhom=tuan&tu=2026-08-03&den=2026-08-09';
    await banHo(1); const kr1 = await lay(tuanRieng); await banHo(2); const kr2 = await lay(tuanRieng);
    k('D6b tuần chỉ hộ 1 có đơn sàn: hộ 2 đang bán vẫn có dòng (0 đơn, chưa ghi) để nhập số sàn đã chuyển', hang(kr1).length === 1 && bang(hang(kr2), hang(kr1)) && kr2.dong[0].so_don === 0 && kr2.dong[0].du_kien_ve === 0 && kr2.dong[0].chua_ghi === true && kr1.dong[0].so_don === 1, J([kr1.dong, kr2.dong]));
    await db.run('DELETE FROM pos_don_kenh WHERE order_id = ?', [san1]); await db.run('DELETE FROM pos_order_items WHERE order_id = ?', [san1]); await db.run('DELETE FROM pos_orders WHERE id = ?', [san1]);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[O] màn Đơn: chỉ đơn hộ đang bán, việc còn chờ của hộ kia không biến mất');
  await chay('O', async () => {
    const N = '2026-09-15', m = [[mon6[0], 1, 10000]];
    const o = {};
    o.h1 = await don(`${N}T09:00:00`, 1, m); o.cu = await don(`${N}T09:05:00`, null, m); o.h2 = await don(`${N}T14:00:00`, 2, m);
    o.choThu = await don(`${N}T14:05:00`, 2, m, { payment_method: 'cho_thu', payment_status: 'pending', debt_amount: 10000 });
    o.choThuXong = await don(`${N}T14:06:00`, 2, m, { payment_method: 'cho_thu', payment_status: 'paid' });
    o.choThuHuy = await don(`${N}T14:07:00`, 2, m, { payment_method: 'cho_thu', payment_status: 'pending', status: 'cancelled', cancelled_at: `${N}T15:00:00` });
    o.appLam = await don(`${N}T14:10:00`, 2, m); await donApp(o.appLam, 'dang_lam', `${N}T14:10:00`);
    o.appXong = await don(`${N}T14:11:00`, 2, m); await donApp(o.appXong, 'xong', `${N}T14:11:00`);
    o.giao = await don(`${N}T14:20:00`, 2, m); await theGiao(o.giao, 'dang_tim');
    o.giaoXong = await don(`${N}T14:21:00`, 2, m); await theGiao(o.giaoXong, 'xong');
    o.giaoHuy = await don(`${N}T14:22:00`, 2, m, { status: 'cancelled', cancelled_at: `${N}T15:00:00` }); await theGiao(o.giaoHuy, 'dang_tim');
    const xem = async (them = '', tk = tkNv) => { const r = await goi('GET', `/orders?date=${N}&limit=100${them}`, undefined, { tk }); return { ...r, ids: (r.j.orders || []).map((x) => x.id).sort((a, b) => a - b) }; };
    const ten = (ids) => Object.keys(o).filter((t) => ids.includes(o[t])).sort().join(',');
    await banHo(1);
    const a = await xem();
    k('O1 đang bán hộ 1: thấy đơn hộ 1 (cả đơn cũ chưa ghi hộ); KHÔNG thấy đơn đã xong của hộ 2', a.ids.includes(o.h1) && a.ids.includes(o.cu) && ['h2', 'choThuXong', 'choThuHuy', 'appXong', 'giaoXong', 'giaoHuy'].every((t) => !a.ids.includes(o[t])), ten(a.ids));
    k('O2 bill CHƯA THU, đơn App đang làm, đơn giao đang chờ của hộ 2 VẪN hiện', ['choThu', 'appLam', 'giao'].every((t) => a.ids.includes(o[t])), ten(a.ids));
    const nhan = Object.fromEntries((a.j.orders || []).map((x) => [x.id, x.ten_ho_khac]));
    k('O3 đơn hộ kia có nhãn tên hộ, đơn của hộ đang bán thì không', nhan[o.choThu] === 'Hộ Hai Thử' && nhan[o.giao] === 'Hộ Hai Thử' && nhan[o.h1] === undefined && nhan[o.cu] === undefined, J(nhan));
    k('O4 số đếm / tổng của trang = đơn hộ 1 thôi (2 đơn, 20.000)', a.j.todayStats?.order_count === 2 && a.j.todayStats?.total_revenue === 20000, J(a.j.todayStats));
    k('O5 nhân viên không có quyền: không nhận danh sách hộ để chọn; xin xem hộ khác → 403', a.j.cac_ho === undefined && bang(a.j.ho, { id: 1, ten: 'Hộ Một Thử' }) && la(await xem('&ho=2'), 403, 'KHONG_DUOC_XEM_HO_KHAC') && la(await xem('&ho=2', tkQl), 403, 'KHONG_DUOC_XEM_HO_KHAC'), J([a.j.ho, a.j.cac_ho]));
    k('O5b … xin đúng hộ đang bán thì không bị chặn (K5)', bang((await xem('&ho=1')).ids, a.ids));
    o.h1Cho = await don(`${N}T10:00:00`, 1, m, { payment_method: 'cho_thu', payment_status: 'pending', debt_amount: 10000 });   // bill chờ của hộ 1: chọn xem hộ 2 thì KHÔNG lẫn vào
    const c = await xem('&ho=2', tkQlHo), c0 = await xem('', tkQlHo);
    k('O6 người có quyền "đơn hộ khác": nhận danh sách hộ, chọn hộ 2 → thấy đúng mọi đơn hộ 2, có nhãn hộ', bang(c0.j.cac_ho, [{ id: 1, ten: 'Hộ Một Thử' }, { id: 2, ten: 'Hộ Hai Thử' }]) && ten(c.ids) === ten(Object.keys(o).filter((t) => !['h1', 'cu', 'h1Cho'].includes(t)).map((t) => o[t])) && c.j.orders.every((x) => x.ten_ho_khac === 'Hộ Hai Thử'), `${J(c0.j.cac_ho)} ${ten(c.ids)}`);
    k('O6b … hộ không có → 400; chữ lạ → 400', la(await xem('&ho=9', tkChu), 400, 'HO_KHONG_CO') && la(await xem('&ho=1%20OR%201', tkChu), 400, 'HO_KHONG_CO'));
    await banHo(2);
    const b = await xem();
    k('O7 đổi về hộ 2 → thấy lại đủ đơn hộ 2, không thấy đơn đã xong của hộ 1 (chỉ còn bill chờ của hộ 1, có nhãn)', ten(b.ids) === ten([...c.ids, o.h1Cho]) && b.j.todayStats?.order_count === 9 && b.j.orders.every((x) => x.ten_ho_khac === (x.id === o.h1Cho ? 'Hộ Một Thử' : undefined)), `${ten(b.ids)} ${J(b.j.todayStats)}`);
    await banHo(1);
    const cuTr = (await lay('/orders?date=2026-12-26&limit=200&cho_cu=1', { tk: tkNv })).orders || [];
    k('O8 "Hôm nay" kéo theo đơn App / giao còn dở từ hôm trước của CẢ hai hộ, có nhãn hộ', cuTr.some((x) => x.id === o.appLam && x.ten_ho_khac === 'Hộ Hai Thử' && x.tu_truoc) && cuTr.some((x) => x.id === o.giao));
    const kh = await don(`${N}T18:00:00`, 2, m, { customer_phone: '0937820199' });
    k('O9 lịch sử đơn của MỘT khách (thẻ khách) → đủ đơn cả hai hộ', (await lay('/orders?customer_phone=0937820199')).orders.some((x) => x.id === kh));
    const ct = (await lay('/orders/cho-thu', { tk: tkNv })).data || [];
    k('O10 cửa bill chờ thu (/orders/cho-thu): bill hộ kia vẫn có, kèm tên hộ', ct.find((x) => x.id === o.choThu)?.ten_ho_khac === 'Hộ Hai Thử', J(ct.map((x) => [x.id, x.ten_ho_khac])));
    const motM = await motHo(async () => [await xem(), await lay('/orders/cho-thu', { tk: tkNv })]);
    k('O11 quán một hộ: đủ mọi đơn, không khoá mới nào (ho, cac_ho, ten_ho_khac)', motM[0].ids.length >= 11 && !('ho' in motM[0].j) && !('cac_ho' in motM[0].j) && ![...motM[0].j.orders, ...motM[1].data].some((x) => 'ten_ho_khac' in x) && Object.keys(motM[0].j).join() === 'orders,todayStats', J(Object.keys(motM[0].j)));
    for (const id of Object.values(o)) await db.run('DELETE FROM pos_giao_chuyen WHERE order_id = ?', [id]);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T] tab Thuế + sổ doanh thu Excel');
  await chay('T', async () => {
    const thueCua = async (nam = 2026, tk = tkChu) => (await goi('GET', `/reports/thue?nam=${nam}`, undefined, { tk }));
    // tháng 3/2026, hộ 2 (tính tay): tiền mặt 100.000 (thu 100.300 — tròn 300 không phải doanh thu) + 200.000 CK + 50.000 trừ tài khoản + 80.000 sàn + 30.000 nợ + gói 90.000 tiền mặt, khách để lại 5.000 tiền thừa ở đơn tiền mặt
    const T3 = (n) => `2026-03-${String(n).padStart(2, '0')}T14:00:00`;
    await don(T3(2), 2, [[mon6[0], 1, 100000]], { lam_tron: 300, tien_thoi: 5000, tien_thoi_trang_thai: 'cho', tien_thoi_het_han: '2026-03-04T14:00:00' });
    const ck = await don(T3(3), 2, [[mon6[0], 1, 200000]], { transfer_amount: 200000 });
    await don(T3(3), 2, [[mon6[0], 1, 50000]], { balance_amount: 50000 });
    await don(T3(4), 2, [[mon6[0], 1, 80000]], { san_tra: 80000 });
    await don(T3(4), 2, [[mon6[0], 1, 30000]], { debt_amount: 30000 });
    await muaGoi(T3(5), 2, SDT[0]);
    await don(T3(6), 2, [[-2000001, 1, 500000]]);                                  // bán gói nạp: tiền nhận trước, không doanh thu
    await vi(SDT[0], 'topup', 70000, T3(6), { cach: 'transfer', ho: 2 });            // nạp tay
    await don(T3(7), 2, [[-3000001, 1, 40000]]);                                     // gift card: tiền nhận trước
    await don(T3(8), 2, [[mon6[0], 1, 60000]], { status: 'cancelled', cancelled_at: T3(8), huy_ly_do_ma: 'khach_doi_y' });
    await don(T3(8), 1, [[mon6[0], 1, 999000]]);                                     // hộ 1 — không được lẫn
    await hoanDuyet(ck, 'chuyen_khoan', 25000, '2026-04-02T10:00:00');               // hoàn THÁNG 4 → trừ tháng 4
    await banHo(2);
    const r = await thueCua(), th = (x, m) => (x.j.thang || []).find((t) => t.thang === m) || {};
    const t3 = th(r, '2026-03'), t4 = th(r, '2026-04');
    const COT = ['tien_mat', 'chuyen_khoan', 'tru_tai_khoan', 'san', 'con_no', 'tong_ban', 'hoan_tra', 'doanh_thu'];
    k('T1 tháng 3 hộ 2: 190.000 tiền mặt (không gồm tròn 300, tiền thừa 5.000) · 200.000 CK · 50.000 trừ tài khoản · 80.000 sàn · 30.000 nợ = 550.000; không gói nạp, gift, đơn huỷ, đơn hộ 1', la(r, 200) && bang(COT.map((c) => t3[c]), [190000, 200000, 50000, 80000, 30000, 550000, 0, 550000]), `${moTa(r)} ${J(t3)}`);
    k('T2 hoàn 25.000 của đơn tháng 3 làm ở tháng 4 → trừ vào THÁNG 4 (−25.000), như Báo cáo', bang(COT.map((c) => t4[c]), [0, 0, 0, 0, 0, 0, 25000, -25000]), J(t4));
    k('T3 trong đó bán gói trả trước 90.000; tiền nhận trước trong tháng: nạp ví 570.000, gift card 40.000 (ghi riêng, không vào doanh thu)', t3.trong_do_goi === 90000 && bang(t3.nhan_truoc, { nap: 570000, gift: 40000 }), J([t3.trong_do_goi, t3.nhan_truoc]));
    k('T4 ghi rõ hộ + mã số thuế; đủ 12 dòng tháng 1–12 của năm hiện tại, tháng sau rỗng', bang(r.j.ho, { id: 2, ten: 'Hộ Hai Thử', ma_so_thue: '0202020202' }) && (r.j.thang || []).map((t) => t.thang).join() === Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, '0')}`).join(), J([r.j.ho, (r.j.thang || []).length]));
    const lt = (await lay(CHUNG + 'sales?from=2026-01-01&to=2026-12-31&group_by=month'));
    k('T5 từng tháng bằng Báo cáo › Doanh thu theo tháng của cùng hộ; cộng cả năm = dòng tổng', lt.sales.length > 3 && lt.sales.every((s) => th(r, s.period).tong_ban === s.revenue && th(r, s.period).doanh_thu === s.doanh_thu_thuan) && r.j.tong?.doanh_thu === lt.totals.total_doanh_thu_thuan
      && COT.every((c) => r.j.tong[c] === r.j.thang.reduce((s, t) => s + t[c], 0)) && [...r.j.thang, r.j.tong].every((t) => t.tien_mat + t.chuyen_khoan + t.tru_tai_khoan + t.san + t.con_no === t.tong_ban && t.tong_ban - t.hoan_tra === t.doanh_thu), J(r.j.tong));
    await banHo(1); const r1 = await thueCua();
    const caNam = await motHo(() => thueCua());
    k('T6 Σ hai hộ = cả quán từng tháng, từng cột (kể cả gói, tiền nhận trước)', soTong({ t: caNam.j.thang, s: caNam.j.tong }, { t: r1.j.thang, s: r1.j.tong }, { t: r.j.thang, s: r.j.tong }).lech.length === 0 && r1.j.tong?.doanh_thu > 0 && la(caNam, 200),
      soTong({ t: caNam.j.thang, s: caNam.j.tong }, { t: r1.j.thang, s: r1.j.tong }, { t: r.j.thang, s: r.j.tong }).lech.slice(0, 4).join(' ; '));
    k('T7 tiền đang giữ trong ví khách là số cả quán, bằng Sổ sách', r1.j.giu_ho_ca_quan === r.j.giu_ho_ca_quan && r.j.giu_ho_ca_quan === (await lay(CHUNG + 'so-sach')).giu_ho.tong && r.j.giu_ho_ca_quan !== 0, `${r.j.giu_ho_ca_quan}`);
    // ngưỡng (năm 2025 chỉ có một đơn hộ 2 — đổi đúng một đồng)
    await banHo(2);
    const lon = await don('2025-06-10T10:00:00', 2, [[mon6[0], 1, 1000]]);
    const muc1 = async (n) => { await db.run('UPDATE pos_orders SET total = ?, cash_amount = ? WHERE id = ?', [n, n, lon]); const x = (await thueCua(2025)).j; return [x.muc, x.phan_tram]; };
    k('T8 ngưỡng 1.000.000.000: 799.999.999 → chưa nhắc 79,9 % · 800.000.000 → sắp tới 80 % · 1.000.000.000 → vẫn "sắp tới" 100 % · 1.000.000.001 → vượt',
      bang([await muc1(799999999), await muc1(800000000), await muc1(1000000000), await muc1(1000000001)], [['binh_thuong', 79.9], ['sap_toi', 80], ['sap_toi', 100], ['vuot', 100]]), J([await muc1(799999999), await muc1(800000000), await muc1(1000000000), await muc1(1000000001)]));
    await banHo(1);
    k('T8b hộ 1 không bị tính vào ngưỡng của hộ 2 (không bù trừ, không cộng dồn hai hộ)', bang([(await thueCua(2025)).j.tong?.doanh_thu, (await thueCua(2025)).j.muc], [0, 'binh_thuong']));
    k('T9 máy trả ngưỡng + căn cứ để màn ghi "chủ quán xác nhận với kế toán"', r.j.nguong === 1000000000 && r.j.nhac_tu === 80 && /141\/2026/.test(r.j.can_cu || ''), J([r.j.nguong, r.j.nhac_tu, r.j.can_cu]));
    k('T10 không có quyền xem báo cáo → 403 ở cả hai cửa; năm sai → 400', (await thueCua(2026, tkNv)).status === 403 && (await goi('GET', '/reports/thue/xuat?thang=2026-03', undefined, { tk: tkNv })).status === 403
      && la(await goi('GET', '/reports/thue?nam=20x6'), 400, 'NAM_SAI') && la(await goi('GET', '/reports/thue?nam=2027'), 400, 'NAM_SAI'));
    k('T11 tháng sai / tương lai → 400', la(await goi('GET', '/reports/thue/xuat?thang=2026-13'), 400, 'THANG_SAI') && la(await goi('GET', '/reports/thue/xuat?thang=2027-01'), 400, 'THANG_SAI') && la(await goi('GET', '/reports/thue/xuat'), 400, 'THANG_SAI'));
    // Excel
    const mo = async (thang) => {
      const x = await goi('GET', `/reports/thue/xuat?thang=${thang}`, undefined, { tho: true });
      const dong = x.status === 200 ? XLSX.utils.sheet_to_json(Object.values(XLSX.read(x.buf, { type: 'buffer' }).Sheets)[0], { header: 1, blankrows: false }) : [];
      const i = dong.findIndex((d) => d[0] === 'Ngày');
      const than = dong.slice(i + 1);
      return { x, dau: dong.slice(0, i).flat().join(' | '), tieuDe: dong[i] || [], ngay: than.filter((d) => /^\d/.test(String(d[0]))), tong: than.find((d) => /^Tổng/.test(String(d[0]))) || [] };
    };
    await banHo(2);
    const f3 = await mo('2026-03'), f12 = await mo('2026-12');
    k('T12 tệp tháng 3: 31 dòng ngày + dòng tổng; tên hộ, MST, tháng ở đầu; tải về đúng loại Excel', f3.ngay.length === 31 && /Hộ Hai Thử/.test(f3.dau) && /0202020202/.test(f3.dau) && /03\/2026/.test(f3.dau) && /spreadsheetml/.test(f3.x.dauTra?.get('content-type') || '') && /\.xlsx/.test(f3.x.dauTra?.get('content-disposition') || ''), `${moTa(f3.x)} ${f3.ngay.length} ${f3.dau}`);
    // cột: Ngày | Tiền mặt | Chuyển khoản | Trừ tài khoản khách | Sàn thu hộ | Còn nợ | Tổng bán | Hoàn trả | Doanh thu tính thuế
    k('T13 mở lại đọc ra đúng tổng 550.000 và đúng từng cột như tab Thuế', bang(f3.tong.slice(1), [190000, 200000, 50000, 80000, 30000, 550000, 0, 550000]) && f3.tieuDe.length === 9, J([f3.tieuDe, f3.tong]));
    const cong = (f, c) => f.ngay.reduce((s, d) => s + Number(d[c]), 0);
    k('T14 Σ các dòng ngày = dòng tổng, từng cột (tháng 3 và tháng 12); ngày 3.3 có 250.000', [f3, f12].every((f) => f.ngay.length > 0 && [1, 2, 3, 4, 5, 6, 7, 8].every((c) => cong(f, c) === f.tong[c])) && f3.ngay[2]?.[8] === 250000, J([f12.tong, f3.ngay[2]]));
    const m12 = th(await thueCua(), '2026-12');
    k('T15 tháng 12 (tháng đang chạy): dòng ngày chỉ tới hôm nay 26, tổng = tab Thuế', f12.ngay.length === 26 && bang(f12.tong.slice(1), COT.map((c) => m12[c])) && f12.tong[8] !== 0, `${f12.ngay.length} ${J(f12.tong)} ${J(m12)}`);
    const mot1 = await motHo(async () => [await thueCua(), await mo('2026-03')]);
    k('T16 quán MỘT hộ vẫn dùng được tab Thuế và tệp Excel (cả quán = hộ 1)', la(mot1[0], 200) && mot1[0].j.ho?.ten === 'Hộ Một Thử' && th(mot1[0], '2026-03').doanh_thu === 550000 + 999000 && mot1[1].tong[8] === 1549000, J([mot1[0].j.ho, mot1[1].tong]));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[X] xoá hẳn dữ liệu hộ 1 → quán một hộ đọc ra đúng những gì hộ 2 đã thấy');
  await chay('X', async () => {
    datGio(`${HOM_NAY}T15:00:00`);
    const ds = { ...CUA, thue: '/reports/thue?nam=2026' };
    await banHo(2);
    const truoc = await docHet({}, ds);
    const H1 = 'SELECT id FROM pos_orders WHERE COALESCE(ho_id, 1) <> 2';
    const cat = await q('SELECT id FROM pos_orders WHERE COALESCE(ho_id, 1) <> 2');
    k('X0 có dữ liệu hộ 1 để xoá', cat.length > 80);
    await db.run('PRAGMA foreign_keys = OFF');
    await db.run(`DELETE FROM pos_balance_transactions WHERE CASE WHEN order_id IS NULL THEN COALESCE(ho_id, 1) <> 2 ELSE order_id IN (${H1}) END`);
    for (const b of ['pos_order_items', 'pos_order_log', 'pos_hoan_tien', 'pos_hoan_tien_mat', 'pos_customer_packages', 'pos_giao_chuyen', 'pos_don_kenh', 'pos_don_ct', 'pos_don_combo']) await db.run(`DELETE FROM ${b} WHERE order_id IN (${H1})`);
    await db.run(`DELETE FROM pos_orders WHERE COALESCE(ho_id, 1) <> 2`);
    const sau = await motHo(() => docHet({}, ds));
    for (const ten of Object.keys(ds)) {
      const { caQuan = /$^/ } = locCua(ten), bo = (x) => { const m = trai(x); for (const d of m.keys()) if (caQuan.test(d) || /^(do|can_xem|cu|da_xu_ly|bat_bien|ket)\b|cach_xu_ly|giu_ho_ca_quan|du_kien_ve_ca|ve_ca_quan/.test(d) || !m.get(d)) m.delete(d); return J([...m].sort((a, b) => (a[0] < b[0] ? -1 : 1))); };
      const a = bo(truoc[ten]), b = bo(sau[ten]);
      k(`X1 ${ten}: hộ 2 qua bộ lọc = quán chỉ có hộ 2`, a === b && a.length > 40, `${a.slice(0, 300)} ≠ ${b.slice(0, 300)}`);
    }
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q] két: hai nút "Sửa số vừa đếm" / "Đếm lần mới"');
  await chay('Q', async () => {
    const N = '2027-01-05', T = (g) => datGio(`${N}T${g}:00`);
    await banHo(1);
    const doiHo = async (ho) => { const r = await goi('POST', '/ho/doi-tay', { ho, pin: PIN }); if (r.status !== 200) throw new Error('không đổi được hộ: ' + moTa(r)); };
    for (const [ho, i] of [[1, ''], [2, '_HO2']]) for (const [d, v] of [['CLIENT_ID', 'c'], ['SECRET_TOKEN', 's' + ho], ['SO_TK', '9990001' + ho], ['BIN', '97000' + ho]]) process.env[`TINGEE${i}_${d}`] = v;
    T('06:00'); require(path.join(MAY_CHU, 'ho', 'nhip.js')).khoiDong(Date.now() - 3600000);
    const dem1 = (so, deLai, them = {}) => goi('POST', '/reports/doi-soat/ghi', { loai: 'ket', ky: N, khay: 1, so_tien: so, de_lai: deLai, ...them });
    const khay = async (ho = 1, ngay = N) => (((await lay(`/reports/doi-soat?kieu=ngay&ngay=${ngay}`)).ket_ho || []).find((x) => x.ho === ho)) || { cac_ca: [], lich_su: [] };
    const chenh = async () => (await khay()).cac_ca.map((c) => c.chenh), idCuoi = async () => (await khay()).lich_su[0]?.id;
    // một khay trước đã: gửi kèm lựa chọn cũng không ghi (quán một khay tính như cũ)
    const mk = await goi('POST', '/reports/doi-soat/ghi', { loai: 'ket', ky: '2027-01-04', so_tien: 1000000, de_lai: 1000000, lan_dem: 'moi' });
    k('Q0 quán MỘT khay: đếm như cũ, không ghi lựa chọn', la(mk, 201) && ((await mot('SELECT * FROM pos_doi_soat_ghi ORDER BY id DESC LIMIT 1')).lan_dem ?? null) === null, moTa(mk));
    T('06:30'); await doiHo(2); T('06:40'); await doiHo(1);
    T('07:00'); await dem1(1000000, 1000000, { lan_dem: 'moi' });
    // thừa 50.000 rồi mất đúng 50.000
    T('09:00'); await dem1(1050000, 1050000, { lan_dem: 'moi' });
    T('09:30'); const m1 = await dem1(1000000, 1000000, { lan_dem: 'moi' });
    k('Q1 thừa 50.000 rồi mất đúng 50.000, chọn "Đếm lần mới" → HAI dòng lệch +50.000 và −50.000 cùng còn, ngày báo lệch', la(m1, 201) && bang(await chenh(), [0, 50000, -50000]) && (await khay()).trang_thai === 'lech', J(await chenh()));
    // sửa số vừa đếm: gõ nhầm 100.000 (thật 1.000.000), rồi mới bán 30.000, rồi sửa
    T('10:00'); await dem1(100000, 100000, { lan_dem: 'moi' });
    const nham = await idCuoi();
    T('10:05'); await don(`${N}T10:05:00`, 1, [[mon6[0], 1, 30000]]);
    T('10:10'); const s1 = await dem1(1000000, 1000000, { lan_dem: 'sua', sua_lan: nham });
    const k2 = await khay();
    k('Q2 "Sửa số vừa đếm": số mới THAY số gõ nhầm, tính tới đúng lúc đã đếm (30.000 bán sau đó không lẫn vào) → khớp; dòng nhầm còn trong lịch sử', la(s1, 201) && bang(k2.cac_ca.map((c) => c.chenh), [0, 50000, -50000, 0]) && k2.lich_su.some((x) => x.id === nham && x.so_tien === 100000), `${moTa(s1)} ${J(k2.cac_ca)}`);
    k('Q3 … và 30.000 bán sau lần đếm không rơi mất: khay giờ phải có 1.030.000', k2.sau_dem === 1030000, J(k2.sau_dem));
    T('10:20'); await dem1(1030000, 500000, { lan_dem: 'moi' });
    k('Q4 đếm lần mới 1.030.000 (cất 530.000) → khớp', bang(await chenh(), [0, 50000, -50000, 0, 0]), J(await chenh()));
    // sửa hai lần liền
    T('10:30'); await dem1(400000, 400000, { lan_dem: 'moi' });
    T('10:31'); await dem1(450000, 450000, { lan_dem: 'sua', sua_lan: await idCuoi() });
    T('10:32'); await dem1(490000, 490000, { lan_dem: 'sua', sua_lan: await idCuoi() });
    k('Q5 sửa hai lần liền → MỘT dòng, theo số cuối (thiếu 10.000)', bang(await chenh(), [0, 50000, -50000, 0, 0, -10000]), J(await chenh()));
    // số trùng tình cờ sổ cũ: lựa chọn thắng phép đoán
    T('10:40'); await dem1(500000, 500000, { lan_dem: 'moi' });
    k('Q6 "Đếm lần mới" ra đúng số sổ cũ (500.000) → vẫn là dòng mới +10.000, dòng −10.000 không bị xoá (máy không đoán nữa)', bang(await chenh(), [0, 50000, -50000, 0, 0, -10000, 10000]), J(await chenh()));
    // chặn
    const n0 = await dem('SELECT COUNT(*) AS n FROM pos_doi_soat_ghi'), cu = (await khay()).lich_su[2].id;
    const sai = [await dem1(1, 1, { lan_dem: 'sua', sua_lan: cu }), await dem1(1, 1, { lan_dem: 'sua' }), await goi('POST', '/reports/doi-soat/ghi', { loai: 'ket', ky: N, khay: 2, so_tien: 1, de_lai: 1, lan_dem: 'sua', sua_lan: await idCuoi() }), await dem1(1, 1, { lan_dem: 'gi_do' })];
    k('Q7 sửa lần đếm KHÔNG phải lần mới nhất của khay (người khác vừa đếm), không nói lần nào, khay chưa đếm → 409 LAN_DEM_DA_KHAC; chữ lạ → 400; không ghi gì', sai.slice(0, 3).every((r) => la(r, 409, 'LAN_DEM_DA_KHAC')) && la(sai[3], 400, 'LAN_DEM_SAI') && (await dem('SELECT COUNT(*) AS n FROM pos_doi_soat_ghi')) === n0, sai.map(moTa).join(' | '));
    const chung = await idCuoi(), haiNguoi = await Promise.all([501000, 502000].map((n) => dem1(n, n, { lan_dem: 'sua', sua_lan: chung })));
    k('Q8 hai người cùng bấm "Sửa" một lần đếm → đúng MỘT người ghi được, người kia 409', bang(haiNguoi.map((r) => r.status).sort(), [201, 409]), haiNguoi.map(moTa).join(' | '));
    // dòng cũ (NULL) giữ cách tính 1b: thừa rồi đếm lại không tiền ở giữa → sửa lần trước
    const N2 = '2027-01-06', demCu = (so) => goi('POST', '/reports/doi-soat/ghi', { loai: 'ket', ky: N2, khay: 1, so_tien: so, de_lai: so });
    datGio(`${N2}T08:00:00`); await demCu(600000); datGio(`${N2}T08:10:00`); await demCu(550000);
    const kc = await khay(1, N2);
    k('Q9 dòng không có lựa chọn (dữ liệu trước việc này, màn cũ) → tính y như 1b: đếm lại không có tiền ở giữa = sửa', kc.cac_ca.length === 1 && kc.cac_ca[0].so_dem === 550000, J(kc.cac_ca));
    datGio(`${N2}T09:00:00`); await goi('POST', '/reports/doi-soat/ghi', { loai: 'ket', ky: N2, khay: 1, so_tien: 540000, de_lai: 540000, lan_dem: 'moi' });
    const kd = await khay(1, N2);
    k('Q9b … rồi "Đếm lần mới" cùng ngày → dòng cũ giữ nguyên, thêm dòng −10.000', kd.cac_ca.length === 2 && kd.cac_ca[0].so_dem === 550000 && kd.cac_ca[1].chenh === -10000, J(kd.cac_ca));
    k('Q10 màn biết khay thời một-khay để giữ một nút "Lưu"', (await khay()).mot_khay === false && (await khay(1, '2027-01-04')).mot_khay === true, J([(await khay()).mot_khay, (await khay(1, '2027-01-04')).mot_khay]));
    // khay đã rút: đếm trước lúc rút rồi "sửa" sau lúc rút — không được coi là đã đếm sau khi rút
    datGio(`${N2}T10:00:00`); await goi('POST', '/reports/doi-soat/ghi', { loai: 'ket', ky: N2, khay: 1, so_tien: 54000, de_lai: 54000, lan_dem: 'moi' });
    await don(`${N2}T10:30:00`, 1, [[mon6[0], 1, 20000]]);
    datGio(`${N2}T11:00:00`); await doiHo(2);
    datGio(`${N2}T11:10:00`); await goi('POST', '/reports/doi-soat/ghi', { loai: 'ket', ky: N2, khay: 1, so_tien: 540000, de_lai: 540000, lan_dem: 'sua', sua_lan: (await khay(1, N2)).lich_su[0].id });
    const rut = ((await lay(`/reports/doi-soat?kieu=ngay&ngay=${N2}`)).khay_rut || []).find((x) => x.ho === 1) || {};
    k('Q11 sửa số của lần đếm TRƯỚC khi rút khay → khay vẫn "chờ đếm", phải có 560.000 (gồm 20.000 bán giữa chừng)', rut.cho_dem === true && rut.so_hien_tai === 560000 && rut.ket_may !== null, J(rut));

    // giả lập nhiều ngày: tiền thật trong khay, có gõ nhầm rồi sửa, có mất tiền — Σ chênh phải ĐÚNG BẰNG số mất
    const ket = thuTai('ho/ket.js');
    const Dg = '2027-01-10', gio = (m) => `${Dg}T${String(7 + Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00`;
    let tien = [], dong = [], sai2 = 0, coMat = 0, coSua = 0; const vd = [];
    const doc = async (sql, a) => {
      if (sql.startsWith('SELECT * FROM pos_doi_soat_ghi')) return dong.map((g) => ({ ...g })).reverse();
      const [tu, den] = a.slice(-3), x = tien.filter((y) => y.luc >= tu && y.luc < den);
      return [{ n: x.reduce((s, y) => s + y.n, 0), dong: x.length }];
    };
    for (let v = 0; v < 3000; v++) {
      let that = 1000, m = 0, mat = 0;
      tien = []; dong = [{ id: 1, loai: 'ket', ky: '2027-01-09', luc: '2027-01-09T21:00:00', so_tien: 1000, de_lai: 1000, lan_dem: 'moi' }];
      const them = (so, deLai, lan) => dong.push({ id: dong.length + 1, loai: 'ket', ky: Dg, luc: gio(m), so_tien: so, de_lai: deLai, lan_dem: lan });
      const mua = () => { for (let i = R(3); i > 0; i--) { m += 1 + R(5); const x = 5 * (1 + R(30)) * (R(5) ? 1 : -1); that += x; tien.push({ luc: gio(m), n: x }); } };
      for (let c = 2 + R(3); c > 0; c--) {
        mua();
        if (R(3) === 0) { const x = 5 * (1 + R(12)); that -= x; mat += x; coMat++; }
        m += 1; const dung = that, deLai = R(3) ? dung : Math.floor(dung / 2);
        if (R(3) === 0) { const x = [Math.floor(dung / 10), dung * 10, dung + 90][R(3)]; them(x, x, 'moi'); that = deLai; mua(); m += 1; them(dung, deLai, 'sua'); coSua++; } else { them(dung, deLai, 'moi'); that = deLai; }
      }
      const kq = await ket.ketHo(doc, { ho: 1, ky: Dg, moc: '2027-01-05T06:30:00' }), tong = kq.cac_ca.reduce((s, c) => s + c.chenh, 0);
      if (tong !== -mat || (kq.trang_thai === 'khop') !== !mat) { sai2++; vd.push(`mất ${mat}: ${J(kq.cac_ca.map((c) => [c.so_dem, c.so_theo_so]))}`); }
    }
    k('Q12 3.000 ngày giả lập (gõ nhầm rồi bấm Sửa sau khi đã bán thêm, mất tiền giữa ca, cất tiền): tổng chênh = đúng số mất, mất là báo lệch, không báo oan', coMat > 1000 && coSua > 1000 && sai2 === 0, `${sai2} ngày sai · ${vd.slice(0, 2).join(' ; ')}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K] một chỗ quyết "hộ nào đang được xem", kính lọc hộ');
  await chay('K', async () => {
    const loc = thuTai('ho/loc.js') || {};
    const d = async () => [];
    k('K1 quán một hộ: kính trả CHÍNH hàm đọc cũ (câu SQL cũ y nguyên)', loc.kinhHo?.(d, null) === d);
    const nem = (f) => { try { f(); return false; } catch { return true; } };
    k('K2 hộ không phải số nguyên dương → ném lỗi, không ghép vào SQL', ['2', 0, -1, 1.5, '1 OR 1=1', undefined].every((x) => nem(() => loc.kinhHo(d, x))) && !nem(() => loc.kinhHo(d, 2)));
    let loi = false; try { await loc.kinhHo(d, 2)('WITH a AS (SELECT 1) SELECT * FROM a'); } catch (e) { loi = /WITH/.test(e.message); }
    k('K3 câu mở đầu bằng WITH → báo lỗi rõ, không âm thầm bỏ lọc', loi);
    const chimai = fs.readFileSync(path.join(MAY_CHU, 'chimai', 'duLieu.js'), 'utf8'), ketJs = fs.readFileSync(path.join(MAY_CHU, 'ho', 'ket.js'), 'utf8');
    k('K4 biểu thức "hộ của dòng tiền" chỉ viết ở ho/loc.js (Chi Mai, két gọi lại, không chép)', !/h\.ho_id FROM pos_orders h/.test(chimai) && !/COALESCE\((o\.)?ho_id, 1\)/.test(chimai + ketJs) && /ho\/loc/.test(chimai) && /\.\/loc/.test(ketJs));
    const cot = (await q('PRAGMA table_info(pos_doi_soat_ghi)')).map((c) => c.name);
    k('K5 bước nâng cấp 122 đã chạy: cột lan_dem có, dòng cũ để trống', cot.includes('lan_dem'), J(cot));
  });

  sv.close();
}

main().then(() => {
  console.log(`\nDONVI-1c: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}).catch((e) => { noiLai(); console.error('Bài thử sập:', e); console.log(`DONVI-1c: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
