#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DIEM-HESO-2 — hệ số điểm theo món ×1 … ×5 (ô "Hệ số điểm" ở Kho › Món; điểm đơn = Σ tiền dòng × hệ số, làm tròn MỘT lần ở cuối)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_DIEMHESO2.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/DIEM-HESO-2/dot_bien.py). bat_bien.js nạp từ <may-chu>/../cong_cu/gia_lap.
 *
 *  Khuôn thu_DIEMMON1.js: database.js thật + libsql thật trên kho TẠM, SX giả. Mã ca = bảng ca của viec/DIEM-HESO-2/ke_hoach.md mục 4
 *  (H · D · M · A · O). Số tay ghi thẳng trong tên ca — KHÔNG chép công thức máy chủ (KHUON_LOI bổ sung 11.11).
 *  Cài đặt: 1 điểm / 10.000đ, hệ số mã bill 2. Món A 30.000 ×1 · B 25.000 ×3 · C 40.000 TẮT điểm ×5 · T topping 5.000 ×2.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const { donCu, laDonCu } = require('./gia_lap/donCu');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_diemheso2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = 'thu_dhs2_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_dhs2_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => JSON.stringify(x);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();

  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia,
    callSxApi: async (url, ...a) => { if (/products-with-stock/.test(url)) throw new Error('SX giả: menu lấy từ POS'); return sxGia(url, ...a); } };

  const PIN = '2468';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')",
    [bcrypt.hashSync(PIN, 4)]);

  // Món: A, B, C thường; T topping (nhóm cố định 'topping') của A. Giá + cờ đặt TRƯỚC dungMonThu (món thử có công thức + lô — bán trừ kho POS).
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 5');
  const [A, B, C, T, E] = sp;
  for (const [p, g] of [[A, 30000], [B, 25000], [C, 40000], [T, 5000], [E, 20000]]) await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, p.id]);
  await db.run("UPDATE pos_products SET category = 'topping', la_topping = 1 WHERE id = ?", [T.id]);
  await db.run('UPDATE pos_products SET topping_cho_mon = ? WHERE id = ?', [J([T.id]), A.id]);
  await require('./gia_lap/monThu').dungMonThu(db);

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'signup-codes', 'refunds', 'damages', 'packages', 'loyalty', 'products']) {
    app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  }
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  app.use('/api/pos/hoan', require(path.join(MAY_CHU, 'hoan', 'duong.js')));
  app.use('/api/pos/hoa-don', require(path.join(MAY_CHU, 'routes', 'hoaDon.js')));
  app.use('/api/pos/thanh-toan', require(path.join(MAY_CHU, 'routes', 'thanh-toan.js')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh', 'loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const { BAT_BIEN } = require(path.join(MAY_CHU, '..', 'cong_cu', 'gia_lap', 'bat_bien.js'));
  const diemThat = require(path.join(MAY_CHU, 'utils', 'diemThat.js'));
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  noiLai();

  const mot = async (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => { try { return Number(Object.values((await mot(sql, a)) || { x: NaN })[0]); } catch { return NaN; } };
  const nguoi = async (ten, vai) => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)",
    [ten, ten, vai])).lastInsertRowid);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const THE_CHU = ky(chu.id), THE_NV = ky(await nguoi('nv_dhs2', 'staff'));
  const goi = async (method, url, body, the = THE_CHU) => {
    if (method === 'POST' && url === '/pos/orders' && laDonCu(body)) return donCu(MAY_CHU, body).then((x) => ({ ...x.body, status: x.status }));
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', ...(the ? { Authorization: 'Bearer ' + the } : {}) } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return Array.isArray(j) ? { data: j, status: r.status } : { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 10000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['nhandiem_enabled', 1], ['nhandiem_he_so', 2], ['thanh_toan_payos_bat_buoc', '0']]) await datCaiDat(key, v);

  const mon = (p, sl = 1, tp) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl,
    ...(tp ? { topping: tp.map(([t, n]) => ({ product_id: t.id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, so_phan: n })) } : {}) });
  const maCua = (p) => `${p.sx_product_type}_${p.sx_product_id}`;
  const AB = [mon(A), mon(B)];
  let soSdt = 0;
  const sdtMoi = () => '0936' + String(400000 + (++soSdt));
  const khach = async () => {
    const sdt = sdtMoi();
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const ban = (body) => goi('POST', '/pos/orders', { customer_name: 'Khách DIEM-HESO-2', items: AB, payment_method: 'cash', cash_amount: 55000, ...body });
  const diemDon = (id) => so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [id]);
  const diemCua = async (r) => (r.order ? diemDon(r.order.id) : NaN);
  const hsMon = (p) => so('SELECT he_so_diem FROM pos_products WHERE id = ?', [p.id]);
  const suaKho = (p, than, the = THE_CHU) => goi('PUT', `/pos/kho/mon/${p.id}`, than, the);
  const datHs = (p, n) => suaKho(p, { he_so_diem: n });
  const maBill = async (o) => (await mot('SELECT code FROM pos_signup_codes WHERE order_id = ? ORDER BY id LIMIT 1', [o?.id]))?.code;
  const den = (o, p, tien) => goi('POST', '/pos/damages', { order_id: o.id, product_code: p.code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: tien });
  const hoanVaoVi = (o, tien) => goi('POST', '/pos/hoan', { order_id: o.id, so_tien: tien, cach: 'vao_vi', ly_do: 'Khách trả lại', ma_gui: 'dhs2-' + ngauNhien().slice(0, 16), pin: PIN });
  const q = (sql, a) => db.query(sql, a);
  const lechI8 = async () => { try { return await BAT_BIEN.I8(q, {}); } catch (e) { return [`I8 sập: ${e.message}`]; } };
  const trongFlash = async (f) => {
    const gio = Number(new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(11, 13));
    for (const [key, v] of [['flash_enabled', 'true'], ['flash_start', `${String(gio).padStart(2, '0')}:00`],
      ['flash_end', `${String((gio + 2) % 24).padStart(2, '0')}:00`], ['flash_percent', 20], ['flash_product_keys', J([maCua(B)])]]) await datCaiDat(key, v);
    try { return await f(); } finally { await datCaiDat('flash_enabled', 'false'); }
  };

  console.log('\nTHỬ DIEM-HESO-2 — hệ số điểm theo món ×1 … ×5');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[O · D8] Bước 097: pos_products.he_so_diem INTEGER NOT NULL DEFAULT 1, món cũ = 1; dữ liệu cũ (cờ dòng NULL / 1) = ×1');
  await chay('O1', async () => {
    const c = (await q('PRAGMA table_info(pos_products)')).find((x) => x.name === 'he_so_diem');
    k('O1a cột he_so_diem: kiểu INTEGER, NOT NULL, mặc định 1', !!c && /INT/i.test(c.type) && Number(c.notnull) === 1 && String(c.dflt_value) === '1', J(c));
    k('O1b mọi món sẵn có (trước bước) đọc ra 1', await so('SELECT COUNT(*) FROM pos_products WHERE he_so_diem IS NOT 1') === 0,
      String(await so('SELECT COUNT(*) FROM pos_products WHERE he_so_diem IS NOT 1')));
    k('O1c bước nằm ở server/nang_cap/097_he_so_diem.js', fs.existsSync(path.join(MAY_CHU, 'nang_cap', '097_he_so_diem.js')));
    const d = (gia, co) => ({ unit_price: gia, quantity: 1, tich_diem: co });
    // dòng cũ: cờ NULL (trước DIEM-MON-1) / 1 → ×1; dòng mới ×3 → nhân. Số tay: 30.000 + 25.000 = 55.000; 30.000 + 75.000 = 105.000.
    const cu = diemThat.tienHangDiem([d(30000, null), d(25000, null)], 55000), cu1 = diemThat.tienHangDiem([d(30000, 1), d(25000, 1)], 55000);
    const moi = diemThat.tienHangDiem([d(30000, 1), d(25000, 3)], 55000), tat = diemThat.tienHangDiem([d(30000, 1), d(40000, 0)], 70000);
    k('D8 tienHangDiem: cờ dòng NULL → 55.000 · cờ 1 → 55.000 (y cũ) · A×1 + B×3 → 105.000 · B tắt (0) → 30.000', cu === 55000 && cu1 === 55000 && moi === 105000 && tat === 30000,
      J([cu, cu1, moi, tat]));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[H] Ô "Hệ số điểm" ở Kho › Món & công thức — 1 … 5, quyền sửa món & giá, ghi nhật ký Cài đặt');
  await chay('H', async () => {
    const h1 = await datHs(B, 3);
    k('H1 PUT /kho/mon/:id { he_so_diem: 3 } (chủ quán) → 200, món B đọc 3', h1.status === 200 && await hsMon(B) === 3, `${moTa(h1)} · ${await hsMon(B)}`);
    const h2 = await goi('PUT', `/pos/products/${E.id}`, { he_so_diem: 2 });
    k('H2 PUT /products/:id (cửa song song, cùng hàm kiemMon) { he_so_diem: 2 } → 200, đọc 2', h2.status === 200 && await hsMon(E) === 2, `${moTa(h2)} · ${await hsMon(E)}`);
    const sai = [];
    for (const v of [0, 10.5, 11, 2.3, 0.5, '3', null, true, -1]) {   // DIEM-HESO-3: trần 10, bước 0,5 (6, 2,5 nay hợp lệ)
      const r = await datHs(B, v);
      const r2 = await goi('PUT', `/pos/products/${B.id}`, { he_so_diem: v });
      sai.push([v, r.status, r.code, r2.status, r2.code]);
    }
    k('H3a 0 / 10,5 / 11 / 2,3 / 0,5 / "3" / null / true / −1 → 400 HE_SO_DIEM_SAI ở CẢ hai cửa; B vẫn 3',
      sai.every(([, s, c, s2, c2]) => s === 400 && c === 'HE_SO_DIEM_SAI' && s2 === 400 && c2 === 'HE_SO_DIEM_SAI') && await hsMon(B) === 3, J(sai));
    const b5 = await datHs(E, 10), e5 = await hsMon(E), bl = await datHs(E, 1.5), el = await hsMon(E), b1 = await datHs(E, 1), e1 = await hsMon(E);
    k('H3b ngay biên (DIEM-HESO-3): 10 → 200 (đọc 10) · 1,5 → 200 (đọc 1,5) · 1 → 200 (đọc 1)', b5.status === 200 && e5 === 10 && bl.status === 200 && el === 1.5
      && b1.status === 200 && e1 === 1, J([moTa(b5), e5, moTa(bl), el, moTa(b1), e1]));
    const h4b = await goi('PUT', `/pos/products/${B.id}`, { he_so_diem: 1 }, THE_NV);
    const h4c = await suaKho(B, { he_so_diem: 1 }, THE_NV);
    k('H4 nhân viên không quyền sửa món & giá → 403 ở cả hai cửa, B vẫn 3', h4b.status === 403 && h4c.status === 403 && await hsMon(B) === 3,
      J([moTa(h4b), moTa(h4c), await hsMon(B)]));
    const nk = await q("SELECT khoa, ten_muc, cu, moi, doi_tuong FROM pos_nhat_ky_cai_dat WHERE khoa = 'he_so_diem' AND doi_tuong = ? ORDER BY id", [`mon:${B.id}`]).catch(() => []);
    k('H5 nhật ký Cài đặt có dòng hệ số điểm của B: 1 → 3, tên mục "hệ số điểm"', nk.length === 1 && String(nk[0].cu) === '1' && String(nk[0].moi) === '3'
      && /hệ số điểm/.test(nk[0].ten_muc || ''), J(nk));
    const ds = await goi('GET', '/pos/kho/san-pham');
    const theo = (p) => (ds.san_pham || []).find((x) => x.id === p.id)?.he_so_diem;
    const h6 = await suaKho(B, { sort_order: 7 });
    k('H6 GET /kho/san-pham có he_so_diem (B 3, A 1, món chưa đụng 1); sửa món KHÔNG gửi khoá → 200, hệ số giữ 3 (K5)',
      theo(B) === 3 && theo(A) === 1 && theo(sp[4]) === 1 && h6.status === 200 && await hsMon(B) === 3, J([theo(B), theo(A), theo(sp[4]), moTa(h6), await hsMon(B)]));
    const p7 = await goi('POST', '/pos/products', { name: 'Món H7 cửa cũ', category: 'juice', price: 10000, he_so_diem: 3 });
    const k7 = await goi('POST', '/pos/kho/mon', { name: 'Món H7 kho', category: 'juice', price: 10000, he_so_diem: 3 });
    const hs7a = await so('SELECT he_so_diem FROM pos_products WHERE id = ?', [p7.product?.id]), hs7b = await so('SELECT he_so_diem FROM pos_products WHERE id = ?', [k7.id]);
    k('H7 cửa cũ POST /products gửi he_so_diem 3 → 200, món ×1 (chủ ý — không nhận hệ số); POST /kho/mon kèm 3 → 200, món ×3',
      p7.status === 200 && hs7a === 1 && k7.status === 200 && hs7b === 3, J([moTa(p7), hs7a, moTa(k7), hs7b]));
    // H8: ô của màn Kho — gọi THẬT oCua (chung.js, JS thuần; cùng cách thu_KHOMON1) + dò thân gửi của SanPham.jsx (chỉ gửi khi đổi)
    let ch = {};
    try { ch = await import(require('url').pathToFileURL(path.join(MAY_CHU, '..', 'client', 'src', 'pages', 'Kho', 'chung.js')).href); } catch { /* chưa có */ }
    const dlGia = { san_pham: [], nhom_mon: [{ ma: 'juice', ten: 'Nước ép' }] };
    const o = (sp) => (typeof ch.oCua === 'function' ? ch.oCua(sp, dlGia).he_so_diem : undefined);
    const spx = fs.readFileSync(path.join(MAY_CHU, '..', 'client', 'src', 'pages', 'Kho', 'SanPham.jsx'), 'utf8');
    const tran = require(path.join(MAY_CHU, 'utils', 'diemThat.js')).HE_SO_DIEM_TOI_DA;
    k('H8 ô Kho: oCua đọc hệ số món (3 → 3 · món cũ thiếu trường → 1 · món mới → 1); ô chọn đúng ×1 … ×10 bước 0,5 = trần máy chủ (DIEM-HESO-3); thân lưu gửi he_so_diem khi đổi',
      o({ name: 'B', category: 'juice', he_so_diem: 3 }) === 3 && o({ name: 'Cũ', category: 'juice' }) === 1 && o(undefined) === 1
      && J(ch.HE_SO_DIEM) === J(Array.from({ length: 19 }, (_, i) => 1 + i / 2)) && tran === 10 && /id="kho-o-he-so-diem"/.test(spx) && /if \(khac\('he_so_diem'\)\) b\.he_so_diem = f\.he_so_diem;/.test(spx),
      J([o({ name: 'B', category: 'juice', he_so_diem: 3 }), o({ name: 'Cũ', category: 'juice' }), o(undefined), ch.HE_SO_DIEM, tran]));
  });

  // Hệ số dùng cho mọi ca sau: B ×3, C TẮT ×5, T ×2, A ×1.
  await datHs(B, 3);
  await datHs(C, 5);
  await datHs(T, 2);
  await goi('PUT', '/pos/loyalty/tich-diem', { loai: 'mon', ids: [C.id], bat: false });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] Điểm đơn = Σ tiền dòng × hệ số, làm tròn MỘT lần (1 điểm / 10.000đ)');
  await chay('D', async () => {
    const d1 = await ban({ customer_phone: sdtMoi() });
    const cot = d1.order ? await q('SELECT product_id, tich_diem FROM pos_order_items WHERE order_id = ? ORDER BY id', [d1.order.id]) : [];
    const thd = await so('SELECT tien_hang_diem FROM pos_orders WHERE id = ?', [d1.order?.id]);
    k('D1 A ×1 30.000 + B ×3 25.000 → (30.000 + 75.000) / 10.000 = 10,5 → 10 điểm; tien_hang_diem 105.000; dòng đơn ghi cờ A 1 · B 3',
      d1.status === 200 && await diemCua(d1) === 10 && thd === 105000 && J(cot.map((x) => Number(x.tich_diem))) === '[1,3]',
      `${moTa(d1)} · ${await diemCua(d1)} · ${thd} · ${J(cot)}`);
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('DHS2GIAM10', 'percent', 10, 0, 0, 1)");
    const d2 = await ban({ customer_phone: sdtMoi(), cash_amount: 49500, discount_code: 'DHS2GIAM10' });
    k('D2 mã 10% cả đơn: 27.000 + 22.500 × 3 = 94.500 → 9,45 → 9 điểm (làm tròn TỪNG dòng ra 2 + 6 = 8)', d2.status === 200 && d2.order?.total === 49500
      && await diemCua(d2) === 9, `${moTa(d2)} · ${d2.order?.total} · ${await diemCua(d2)}`);
    const d3 = await ban({ customer_phone: sdtMoi(), items: [mon(A), mon(C)], cash_amount: 70000 });
    k('D3 A ×1 30.000 + C TẮT ×5 40.000 → 3 điểm (dòng tắt vẫn 0)', d3.status === 200 && await diemCua(d3) === 3, `${moTa(d3)} · ${await diemCua(d3)}`);
    const d4 = await trongFlash(() => ban({ customer_phone: sdtMoi(), cash_amount: 50000 }));
    k('D4 Flash / Giờ vàng 20% trên B ×3 → đơn 50.000, 0 điểm (luật hiện có)', d4.status === 200 && d4.order?.total === 50000 && await diemCua(d4) === 0,
      `${moTa(d4)} · ${d4.order?.total} · ${await diemCua(d4)}`);
    const goiP = Number((await db.run("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES ('DHS2P', 'Gói P thử', 100000, 'ly', 10, 1)")).lastInsertRowid);
    await db.run("INSERT INTO pos_product_groups (id, code, name, created_at) VALUES (772, 'DHS2NHOM', 'Nhóm thử DIEM-HESO-2', ?)", [getNow()]);
    await db.run('INSERT INTO pos_product_group_members (group_id, sx_product_type, sx_product_id, created_at) VALUES (772, ?, ?, ?)', [B.sx_product_type, B.sx_product_id, getNow()]);
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active, discount_scope, applicable_group_id)
      VALUES ('DHS2MON5K', 'fixed', 5000, 0, 0, 1, 'item', 772)`);
    const d5 = await ban({ customer_phone: sdtMoi(), items: [mon(B)], package_buy: { package_id: goiP }, discount_code: 'DHS2MON5K', cash_amount: 120000 });
    k('D5 nhánh gói (Q22): gói 100.000 (đủ giá, ×1) + B ×3 25.000 giảm món 5.000 → 100.000 + 20.000 × 3 = 160.000 → 16 điểm',
      d5.status === 200 && d5.order?.total === 120000 && await diemCua(d5) === 16, `${moTa(d5)} · ${d5.order?.total} · ${await diemCua(d5)}`);
    const d6 = await ban({ customer_phone: sdtMoi(), items: [mon(A, 1, [[T, 1]])], cash_amount: 35000 });
    k('D6 topping tính hệ số của chính topping: ly A ×1 30.000 + T ×2 5.000 → 30.000 + 10.000 = 40.000 → 4 điểm (ăn theo ly: 3)',
      d6.status === 200 && d6.order?.total === 35000 && await diemCua(d6) === 4, `${moTa(d6)} · ${d6.order?.total} · ${await diemCua(d6)}`);
    const d7 = await ban({ customer_phone: sdtMoi(), payment_method: 'debt', debt_amount: 55000, cash_amount: 0 });
    const d7a = await diemCua(d7);
    await db.run('UPDATE pos_products SET he_so_diem = 1 WHERE id = ?', [B.id]).catch(() => {});   // đổi hệ số SAU khi bán (đường tay, không qua cửa) — đơn giữ số lúc bán
    const thu7 = d7.order ? await goi('POST', `/pos/orders/${d7.order.id}/pay-debt`, { payment_method: 'cash' }) : d7;
    await db.run('UPDATE pos_products SET he_so_diem = 3 WHERE id = ?', [B.id]).catch(() => {});
    k('D7 · M8 đơn nợ A + B ×3: lúc tạo 0; đổi B về ×1 rồi thu đủ nợ → vẫn 10 (hệ số lúc bán)', d7.status === 200 && d7a === 0 && thu7.status === 200
      && await diemCua(d7) === 10, `${moTa(d7)} · tạo ${d7a} · ${moTa(thu7)} · ${await diemCua(d7)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[M] Mọi đường dùng điểm đơn đi cùng hàm: App · mã bill cũ + /nhap-ma-bill · đền · hoàn · huỷ · hoá đơn · I8');
  await chay('M', async () => {
    const kApp = await khach();
    await goi('POST', '/pos/wallets/topup', { phone: kApp.sdt, amount: 100000, customer_name: 'Khách App DHS2', payment_method: 'cash' });
    await goi('POST', '/pos/thanh-toan/pin', { phone: kApp.sdt, pin: '1357', pin_lai: '1357' });
    const gio = { mon: [A, B].map((p) => ({ ma: maCua(p), so_luong: 1 })), cach_nhan: 'tai_quan' };
    const bg = await goi('POST', '/kh/gio/bao-gia', gio, kApp.tk);
    const m1 = await goi('POST', '/kh/don', { ...gio, khoa_gui: 'khoa-dhs2-0000000001', cach_tra: 'vi', pin: '1357', tong_da_xem: bg.tong }, kApp.tk);
    const don1 = await mot('SELECT id FROM pos_orders WHERE customer_phone = ? ORDER BY id DESC LIMIT 1', [kApp.sdt]);
    k('M1 đơn App (ví) cùng giỏ A + B ×3 → 10 điểm', m1.status === 200 && !!don1 && await diemDon(don1?.id) === 10, `${moTa(bg)} ${bg.tong} · ${moTa(m1)} · ${don1 ? await diemDon(don1.id) : 'không đơn'}`);

    const m2 = await ban({});
    const hd = m2.order ? (await goi('GET', `/pos/hoa-don/${m2.order.id}`)).hoa_don?.ma_nhan_diem : null;
    const n2 = m2.order ? await goi('POST', '/pos/signup-codes/nhan-diem', { code: await maBill(m2.order), phone: sdtMoi() }) : m2;
    k('M10 hoá đơn (đơn không SĐT) báo mã được 20 điểm', hd?.diem === 20, J(hd));
    k('M2 mã bill cửa cũ ×2 trên đơn có B ×3, chưa cộng lúc bán → 10 × 2 = 20', n2.status === 200 && n2.diem_cong === 20 && await diemCua(m2) === 20,
      `${moTa(n2)} cộng ${n2.diem_cong} · ${await diemCua(m2)}`);

    const m3 = await ban({});
    const n3 = m3.order ? await goi('POST', '/kh/nhap-ma-bill', { ma: await maBill(m3.order) }, (await khach()).tk) : m3;
    k('M3 /nhap-ma-bill ×2 (đơn không SĐT) → 10 × 2 = 20', n3.status === 200 && n3.diem === 20 && await diemCua(m3) === 20,
      `${moTa(n3)} ${n3.diem} · ${await diemCua(m3)}`);
    // Đơn đã cộng lúc bán: /nhap-ma-bill từ chối (409 DON_DA_TICH_DIEM — kh/nhapMaBill.js, luật có sẵn); cửa cũ /nhan-diem cùng SĐT cộng BÙ ×(2 − 1).
    const s3 = sdtMoi();
    const m3b = await ban({ customer_phone: s3 });
    const d3a = await diemCua(m3b);
    const n3b = m3b.order ? await goi('POST', '/pos/signup-codes/nhan-diem', { code: await maBill(m3b.order), phone: s3 }) : m3b;
    k('M3b mã bill cửa cũ trên đơn đã cộng lúc bán: 10 lúc bán + 10 bù = 20', m3b.status === 200 && d3a === 10 && n3b.status === 200 && n3b.diem_cong === 10
      && await diemCua(m3b) === 20, `${moTa(m3b)} · ${d3a} · ${moTa(n3b)} ${n3b.diem_cong} · ${await diemCua(m3b)}`);

    const m4 = await ban({});
    const [k4a, k4b] = [await khach(), await khach()];
    const ma4 = await maBill(m4.order);
    const dua = await Promise.all([k4a, k4b].map((kh) => goi('POST', '/kh/nhap-ma-bill', { ma: ma4 }, kh.tk)));
    const thanh = dua.filter((r) => r.status === 200 && r.diem > 0);
    k('M4 hai người cùng nhập MỘT mã bill → đúng một người được 20 điểm, đơn tổng 20', thanh.length === 1 && thanh[0].diem === 20 && await diemCua(m4) === 20,
      J(dua.map((r) => [r.status, r.code, r.diem])) + ` · ${await diemCua(m4)}`);

    const coTk = async () => { const kh = await khach(); return ban({ customer_phone: kh.sdt }); };
    const m5 = await coTk(); const r5 = await den(m5.order, B, 25000);
    k('M5 đền ĐỦ món B ×3 25.000 vào tài khoản → trừ ceil(10 × 75.000 / 105.000) = 8 → còn 2', r5.status === 200 && await diemCua(m5) === 2, `${moTa(r5)} · ${await diemCua(m5)}`);
    const m5b = await coTk(); const r5b = await den(m5b.order, B, 10000);
    k('M5b đền MỘT PHẦN B 10.000 → 30.000 quy đổi → trừ ceil(10 × 30.000 / 105.000) = 3 → còn 7', r5b.status === 200 && await diemCua(m5b) === 7, `${moTa(r5b)} · ${await diemCua(m5b)}`);
    const m6 = await coTk(); const r6 = await den(m6.order, A, 30000);
    k('M6 đền món A ×1 30.000 → trừ ceil(10 × 30.000 / 105.000) = 3 → còn 7', r6.status === 200 && await diemCua(m6) === 7, `${moTa(r6)} · ${await diemCua(m6)}`);
    const m7 = await coTk(); const r7 = await hoanVaoVi(m7.order, 25000);
    k('M7 hoàn có duyệt 25.000 vào tài khoản (theo SỐ TIỀN) → trừ ceil(10 × 25.000 / 55.000) = 5 → còn 5', r7.status === 200 && await diemCua(m7) === 5, `${moTa(r7)} · ${await diemCua(m7)}`);
    const m7b = await coTk(); const r7a = await den(m7b.order, B, 25000), r7c = await hoanVaoVi(m7b.order, 25000);
    k('M7b đền B 25.000 RỒI hoàn 25.000 cùng đơn (cộng dồn): ceil(10 × (75.000 + 25.000) / 105.000) = 10 → còn 0', r7a.status === 200 && r7c.status === 200
      && await diemCua(m7b) === 0, `${moTa(r7a)} · ${moTa(r7c)} · ${await diemCua(m7b)}`);

    const m9 = await coTk();
    const h9 = m9.order ? await goi('PUT', `/pos/orders/${m9.order.id}/cancel`, { ly_do_ma: 'pha_nham' }) : m9;
    k('M9 huỷ đơn A + B ×3 (10 điểm) → điểm đơn về 0', h9.status === 200 && await diemCua(m9) === 0, `${moTa(h9)} · ${await diemCua(m9)}`);

    const l = await lechI8();
    k('M11a I8 (trọng tài, cũng là phép Đối soát chạy) trên toàn kho sau mọi ca: 0 lệch', l.length === 0, J(l.slice(0, 4)));
    const m11 = await ban({ customer_phone: sdtMoi() });
    const dong = await mot("SELECT id FROM pos_point_transactions WHERE order_id = ? AND type = 'earn'", [m11.order?.id]);
    await db.run('UPDATE pos_point_transactions SET points = 5 WHERE id = ?', [dong?.id]);   // ghi như "quên hệ số": 5 thay 10
    const l2 = await lechI8();
    await db.run('UPDATE pos_point_transactions SET points = 10 WHERE id = ?', [dong?.id]);
    // M11c · M11d (soát 1): quy tắc đối soát riêng của hệ số — cờ dòng ngoài 0 / 1 … 10 bước 0,5, tiền tính điểm vượt ×10 tiền hàng (DIEM-HESO-3) (ngay trên / ngay biên)
    const dongB = await mot('SELECT id FROM pos_order_items WHERE order_id = ? AND tich_diem = 3', [m11.order?.id]);
    await db.run('UPDATE pos_order_items SET tich_diem = 10.5 WHERE id = ?', [dongB?.id]);
    const l3 = await lechI8();
    await db.run('UPDATE pos_order_items SET tich_diem = 3 WHERE id = ?', [dongB?.id]);
    k('M11c dòng B ghi hệ số 10,5 (ngoài 0 / 1 … 10 bước 0,5) → I8 báo đúng đơn đó', !!dongB && l3.length === 1 && l3[0].includes(m11.order?.code) && /ngoài 0 \/ 1 … 10 bước 0,5$/.test(l3[0]), J(l3));
    const thdLa = async (v) => { await db.run('UPDATE pos_orders SET tien_hang_diem = ? WHERE id = ?', [v, m11.order?.id]); return lechI8(); };
    const l4 = await thdLa(550001), l5 = await thdLa(550000);
    await thdLa(105000);
    k('M11d tiền tính điểm 550.001 > ×10 tiền hàng 55.000 → I8 báo vượt; 550.000 (ngay biên) → không báo vượt (báo lệch điểm 55)',
      l4.length === 1 && /vượt ×10 tiền hàng 55000$/.test(l4[0]) && l5.length === 1 && !/vượt/.test(l5[0]) && /đúng luật là 55$/.test(l5[0])
      && (await lechI8()).length === 0, J([l4, l5]));
    const nguonI8 = fs.readFileSync(path.join(MAY_CHU, '..', 'cong_cu', 'gia_lap', 'bat_bien.js'), 'utf8');
    const tranI8 = Number((nguonI8.match(/const HE_SO_DIEM_TRAN = (\d+);/) || [])[1]);
    const tranMc = require(path.join(MAY_CHU, 'utils', 'diemThat.js')).HE_SO_DIEM_TOI_DA;
    k('M11e trần hệ số của trọng tài I8 (chép riêng) = trần máy chủ HE_SO_DIEM_TOI_DA (nâng trần một bên → đỏ)', tranI8 === tranMc && tranMc === 10, J([tranI8, tranMc]));
    k('M11b ghi tay đơn A + B ×3 thành 5 điểm (bỏ hệ số) → I8 báo đúng đơn đó "đúng luật là 10"', l2.length === 1 && l2[0].includes(m11.order?.code) && /đúng luật là 10$/.test(l2[0]), J(l2));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] /api/kh: /menu thêm he_so_diem (1–5); báo giá thêm diem_du_kien (máy chủ tính); chỉ THÊM, PHIEN_BAN 62');
  await chay('A', async () => {
    const kh = await khach();
    const menu = await goi('GET', '/kh/menu', null, kh.tk);
    const tim = (p) => (menu.data || []).find((x) => x.ma === maCua(p));
    const hs = [A, B, C, E].map((p) => tim(p)?.he_so_diem);
    k('A1 /menu: A 1 · B 3 · C (TẮT điểm, ×5) trả 1 · E 1; số nguyên', J(hs) === '[1,3,1,1]' && hs.every(Number.isInteger), J(hs));
    const gio = { mon: [A, B].map((p) => ({ ma: maCua(p), so_luong: 1 })), cach_nhan: 'tai_quan' };
    const truoc = await so('SELECT COUNT(*) FROM pos_point_transactions');
    const a2 = await goi('POST', '/kh/gio/bao-gia', gio, kh.tk);
    const a2f = await trongFlash(() => goi('POST', '/kh/gio/bao-gia', gio, kh.tk));
    const a2c = await goi('POST', '/kh/gio/bao-gia', { mon: [{ ma: maCua(A), so_luong: 1 }, { ma: maCua(C), so_luong: 1 }], cach_nhan: 'tai_quan' }, kh.tk);
    const goiNap = Number((await db.run(`INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at)
      VALUES ('Nạp DHS2', 100000, 105000, 1, 0, ?, ?)`, [getNow(), getNow()])).lastInsertRowid);
    const a2n = await goi('POST', '/kh/gio/bao-gia', { mon: [{ loai: 'nap', ma_goi: goiNap }], cach_nhan: 'tai_quan' }, kh.tk);
    await datCaiDat('loyalty_enabled', 'false');
    const a2t = await goi('POST', '/kh/gio/bao-gia', gio, kh.tk);
    await datCaiDat('loyalty_enabled', 'true');
    k('A2 diem_du_kien: A + B ×3 → 10 · cùng giỏ trong Flash → 0 · A + C tắt → 3 · nạp → 0 · tích điểm tắt → 0',
      a2.status === 200 && a2.diem_du_kien === 10 && a2f.diem_du_kien === 0 && a2c.diem_du_kien === 3 && a2n.status === 200 && a2n.diem_du_kien === 0
      && a2t.diem_du_kien === 0, J([moTa(a2), a2.diem_du_kien, a2f.diem_du_kien, a2c.diem_du_kien, moTa(a2n), a2n.diem_du_kien, a2t.diem_du_kien]));
    // A2b (soát 1): từng vế còn lại của vị từ donCoDiem — giỏ gift → 0; quầy tính thử cùng giỏ: không SĐT → 0, có SĐT → 10
    const mg = Number((await db.run(`INSERT INTO pos_gift_card_menh_gia (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at)
      VALUES ('Gift DHS2', 100000, 100000, 1, 0, ?, ?)`, [getNow(), getNow()])).lastInsertRowid);
    const a2g = await goi('POST', '/kh/gio/bao-gia', { mon: [{ loai: 'gift', ma_menh_gia: mg }], cach_nhan: 'tai_quan' }, kh.tk);
    const quay = (sdt) => goi('POST', '/pos/orders/tinh-thu', { items: AB, ...(sdt ? { customer_phone: sdt } : {}) });
    const a2q0 = await quay(null), a2q1 = await quay(sdtMoi());
    k('A2b diem_du_kien: giỏ gift 100.000 → 0 · quầy tính thử A + B ×3 không SĐT → 0, có SĐT → 10',
      a2g.status === 200 && a2g.diem_du_kien === 0 && a2q0.status === 200 && a2q0.diem_du_kien === 0 && a2q1.status === 200 && a2q1.diem_du_kien === 10,
      J([moTa(a2g), a2g.diem_du_kien, moTa(a2q0), a2q0.diem_du_kien, moTa(a2q1), a2q1.diem_du_kien]));
    k('A3 báo giá không ghi dòng điểm nào', await so('SELECT COUNT(*) FROM pos_point_transactions') === truoc);
    // A5 (soát 2): lúc bán đi CÙNG vị từ donCoDiem với báo giá — mỗi vế còn lại một đơn thật, tạo được (K5) mà 0 dòng điểm
    const b0 = await ban({});
    const bn = await ban({ customer_phone: sdtMoi(), items: [], goi_nap_id: goiNap, cash_amount: 100000 });
    const bg = await ban({ customer_phone: sdtMoi(), items: [], gift_card: { menh_gia_id: mg, so_luong: 1 }, cash_amount: 100000 });
    const dongDiem = (r) => so('SELECT COUNT(*) FROM pos_point_transactions WHERE order_id = ?', [r.order?.id ?? -1]);
    const a5 = [b0, bn, bg].map((r) => moTa(r));
    const a5d = [await dongDiem(b0), await dongDiem(bn), await dongDiem(bg)];
    k('A5 lúc bán: A + B ×3 không SĐT · nạp 100.000 · gift 100.000 (có SĐT) → tạo được (200), mỗi đơn 0 dòng điểm',
      [b0, bn, bg].every((r) => r.status === 200 && r.order?.id) && J(a5d) === '[0,0,0]', J([a5, a5d]));
    const hd = fs.readFileSync(path.join(MAY_CHU, '..', 'HOP_DONG_API_KH.md'), 'utf8');
    k('A4 HOP_DONG_API_KH.md: PHIEN_BAN 75 (DIEM-HESO-3 v65, LOI-NHO-1 v66, SUA-TIEN-1 v67 + KHOA-KH-1 v68 + CT-1b v69 + KH-THEM-TT-1 v70 + FACEID-1 v71 + TIEN-THUA-2 v72 + OTP-QUAY-2 v73 + COMBO-1c v74 + KH-THEM-TT-2 v75 tăng sau v64), có he_so_diem và diem_du_kien', /^PHIEN_BAN: 75$/m.test(hd) && /he_so_diem/.test(hd) && /diem_du_kien/.test(hd),
      (hd.match(/^PHIEN_BAN: \d+$/m) || [''])[0]);
  });

  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  sv.close();
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('SẬP:', e.stack || e.message); process.exit(2); });
