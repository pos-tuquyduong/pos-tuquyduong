#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIAM-DOT-1 — đợt giảm giá: Cài đặt đợt, MỘT hàm quyết giá (luật B), Giờ vàng (Q1), ghi đơn / bill / điểm / hoàn, đối soát, menu quầy + App
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_GIAMDOT1.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/GIAM-DOT-1/dot_bien.py); client/src đọc từ <may-chu>/../client/src.
 *  Khuôn thu_UUDAI1.js: database.js thật + libsql thật trên kho TẠM, SX giả. Số tính TAY ghi ngay trong tên ca (KHUON_LOI 11.11).
 *  Món: Trà 35.000 · Nước ép 27.000 · topping Thạch 7.000 (topping của Trà). Hạng Kim Cương 10 %. Đợt mặc định "Thử": Trà 20 %, tích "+ Hạng thẻ".
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_giamdot1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_giamdot1_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_giamdot1_kh_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const thu = async (f) => { try { return await f(); } catch (e) { return { loi: e.message }; } };

// Giờ giả (khuôn thu_CKNOIDUNG1): getNow / new Date() của máy chủ đọc lúc gọi.
const DateGoc = Date;
const datGio = (ms) => {
  if (ms == null) { global.Date = DateGoc; return; }
  const lech = ms - DateGoc.now();
  global.Date = class extends DateGoc {
    constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); }
    static now() { return DateGoc.now() + lech; }
  };
};
const mocVN = (ngay, gio) => DateGoc.parse(`${ngay}T${gio}+07:00`);
const congNgay = (ngay, n) => new DateGoc(DateGoc.parse(ngay + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));

  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };

  const co = { mocTruocTx: null };
  const txGoc = db.beginTransaction;
  db.beginTransaction = async (...a) => {
    const moc = co.mocTruocTx; co.mocTruocTx = null;
    if (moc) await moc();
    return txGoc(...a);
  };

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'settings', 'flash', 'products', 'damages']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/pos/hoa-don', require(path.join(MAY_CHU, 'routes', 'hoaDon.js')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh', 'index.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}`;
  const giuCho = require(path.join(MAY_CHU, 'utils', 'giuCho.js'));
  const donApp = require(path.join(MAY_CHU, 'utils', 'donApp.js'));
  const { tienDaTraTheoDong } = require(path.join(MAY_CHU, 'utils', 'tienDaTra.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const giaHang = require(path.join(MAY_CHU, 'utils', 'giaHang.js'));
  noiLai();

  const mot = async (sql, a = []) => { try { return await db.queryOne(sql, a); } catch (e) { return { loi: e.message }; } };   // cột / bảng mới chưa có (bản gốc) → ca đỏ, không sập
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['thanh_toan_payos_bat_buoc', '0'], ['uudai_chung_hang_percent', '1']]) await datCaiDat(key, v);

  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nv = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_gd1', 'x', 'nv', 'staff', 1)")).lastInsertRowid);
  const ql = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('ql_gd1', 'x', 'ql', 'manager', 1)")).lastInsertRowid);
  await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '3650d' })   // B12 dời giờ sang 2027 — thẻ 1 giờ sẽ hết hạn;
  const the = { chu: ky(chu.id), nv: ky(nv), ql: ky(ql) };
  const goiAi = async (ai, method, url, body) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', ...(ai ? { Authorization: 'Bearer ' + the[ai] } : {}) } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return Array.isArray(j) ? { data: j, status: r.status } : { ...j, status: r.status };   // GET /products trả mảng trần
    } finally { noiLai(); }
  };
  const goi = (method, url, body) => goiAi('chu', method, url, body);
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;

  // ── Món + hạng ──
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 4');
  const [TRA, NE, THACH, KHAC] = sp;
  await db.run('UPDATE pos_products SET price = 35000, is_special_group = 0, topping_cho_mon = ? WHERE id = ?', [JSON.stringify([THACH.id]), TRA.id]);
  await db.run('UPDATE pos_products SET price = 27000, is_special_group = 0 WHERE id = ?', [NE.id]);
  await db.run("UPDATE pos_products SET price = 7000, la_topping = 1, category = 'topping', is_special_group = 0 WHERE id = ?", [THACH.id]);
  await db.run('UPDATE pos_products SET price = 20000, is_special_group = 0 WHERE id = ?', [KHAC.id]);
  const uid = (p) => `${p.sx_product_type}_${p.sx_product_id}`;
  const dong = (p, sl = 1, them = {}) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl, ...them });
  const KC = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, goi)
    VALUES ('Kim Cương', 100000, 10, 20, 98, 1, json_array(json_object('so_thang', 3, 'gia', 100000, 'bat', json('true'))))`)).lastInsertRowid);
  let soSdt = 0;
  const sdtMoi = () => '0938' + String(510000 + (++soSdt));
  const khachKC = async () => {
    const s = sdtMoi();
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Kim Cương', 100000, NULL, ?, '2099-12-31T23:59:59')`, [s, KC, getNow()]);
    return s;
  };
  let soMa = 0;
  const taoMa = async (loai, giaTri, o = {}) => {
    const ma = 'GD1_' + (++soMa);
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, is_active,
      discount_scope, applicable_group_id) VALUES (?, ?, ?, 0, 0, 0, 0, 1, ?, ?)`, [ma, loai, giaTri, o.motMon ? 'item' : 'order', o.motMon ? 92 : null]);
    return ma;
  };
  await db.run("INSERT INTO pos_product_groups (id, code, name) VALUES (92, 'NHOM_GD1', 'Nhóm thử GIAM-DOT-1')");
  await db.run('INSERT INTO pos_product_group_members (group_id, sx_product_type, sx_product_id) VALUES (92, ?, ?)', [TRA.sx_product_type, TRA.sx_product_id]);

  // ── Đợt ──
  const HOM_NAY = getNow().slice(0, 10);
  const tatHet = () => thu(() => db.run('UPDATE pos_dot_giam SET bat = 0'));
  const dotThan = (mon, o = {}) => ({ ten: o.ten || 'Thử', tu_ngay: o.tu || HOM_NAY, den_ngay: o.den || HOM_NAY, kenh: o.kenh || 'ca_hai', bat: o.bat ?? true, mon });
  const mon = (p, pt, congHang = true) => ({ product_id: p.id, pt, cong_hang: congHang });
  const taoDot = (mon_, o = {}, ai = 'chu') => goiAi(ai, 'POST', '/api/pos/flash/dot', dotThan(mon_, o));
  const chiDot = async (mon_, o = {}) => { await tatHet(); return taoDot(mon_, o); };
  const tinh = (body) => goi('POST', '/api/pos/orders/tinh-thu', body);
  const gv = async (pt, ds) => {   // Giờ vàng cả ngày (chừa phút 23:59)
    for (const [key, v] of [['flash_enabled', ds ? 'true' : 'false'], ['flash_start', '00:00'], ['flash_end', '23:59'], ['flash_percent', pt || 0],
      ['flash_product_keys', JSON.stringify((ds || []).map(uid))]]) await datCaiDat(key, v);
  };
  const ban = async (body) => {   // POST /orders tiền mặt đúng tổng tinh-thu
    const t = await tinh(body);
    return goi('POST', '/api/pos/orders', { ...body, payment_method: 'cash', cash_amount: t.total, cash_received: t.total });
  };

  muc('[A] Cài đặt đợt — lưu, kiểm, quyền, trạng thái, cảnh báo trùng, hai người cùng lưu');
  {
    const a1 = await chiDot([mon(TRA, 20)]);
    const ds = await goi('GET', '/api/pos/flash/dot');
    const d1 = (ds.data || []).find((d) => d.id === a1.dot?.id);
    k('A1 tạo đợt hợp lệ → 200; GET thấy trạng thái dang_chay, 1 món, "+ Hạng thẻ" đã tích', a1.status === 200 && d1?.trang_thai === 'dang_chay' && d1?.so_mon === 1
      && d1?.mon?.[0]?.cong_hang === true && d1?.mon?.[0]?.pt === 20 && Array.isArray(ds.mon_ban), moTa(a1));
    const kMacDinh = await goi('POST', '/api/pos/flash/dot', { ...dotThan([]), mon: [{ product_id: NE.id, pt: 15 }], bat: false });
    k('A1b KHÔNG gửi cong_hang → mặc định tích (true); không gửi bat được hiểu đúng giá trị gửi (false)', kMacDinh.status === 200
      && kMacDinh.dot?.mon?.[0]?.cong_hang === true && kMacDinh.dot?.bat === false, moTa(kMacDinh));
    for (const [ten, pt] of [['0', 0], ['91', 91], ['12.5', 12.5], ['"20" chuỗi', '20'], ['thiếu', undefined], ['-5', -5]]) {
      const r = await taoDot([{ product_id: TRA.id, pt, cong_hang: true }]);
      k(`A2 % ${ten} → 400 DOT_PT_SAI`, r.status === 400 && r.code === 'DOT_PT_SAI', moTa(r));
    }
    const r1 = await taoDot([mon(TRA, 1)]), r90 = await taoDot([mon(TRA, 90)]);
    k('A2b % 1 và % 90 (hai biên hợp lệ) → 200', r1.status === 200 && r90.status === 200, `${moTa(r1)} · ${moTa(r90)}`);
    const rNgay = await taoDot([mon(TRA, 20)], { tu: HOM_NAY, den: congNgay(HOM_NAY, -1) });
    const rNgay2 = await taoDot([mon(TRA, 20)], { tu: '2026-13-01', den: '2026-13-02' });
    const rNgay3 = await taoDot([mon(TRA, 20)], { tu: HOM_NAY, den: HOM_NAY.replace(/-/g, '/') });
    k('A2c ngày đến < ngày từ / tháng 13 / sai dạng → 400 DOT_NGAY_SAI', [rNgay, rNgay2, rNgay3].every((r) => r.status === 400 && r.code === 'DOT_NGAY_SAI'),
      [rNgay, rNgay2, rNgay3].map(moTa).join(' · '));
    const rKenh = await taoDot([mon(TRA, 20)], { kenh: 'web' });
    k('A2d kênh lạ → 400 DOT_KENH_SAI', rKenh.status === 400 && rKenh.code === 'DOT_KENH_SAI', moTa(rKenh));
    const rMon = await taoDot([mon(TRA, 20), mon(TRA, 30)]), rMon2 = await taoDot([{ product_id: 999999, pt: 20, cong_hang: true }]);
    k('A2e món lặp / món không có → 400 DOT_MON_SAI (món lặp báo đúng câu "một lần")', rMon.code === 'DOT_MON_SAI' && rMon2.code === 'DOT_MON_SAI' && rMon.status === 400
      && /một lần/.test(rMon.error || ''), `${moTa(rMon)} · ${moTa(rMon2)}`);
    const rTen = await goi('POST', '/api/pos/flash/dot', { ...dotThan([mon(TRA, 20)]), ten: '   ' });
    k('A2f tên rỗng → 400 DOT_TEN_SAI', rTen.status === 400 && rTen.code === 'DOT_TEN_SAI', moTa(rTen));
    const rTp = await taoDot([mon(THACH, 50)]);
    k('A2g topping vào đợt được (Q2 = CÓ) → 200', rTp.status === 200, moTa(rTp));

    // A3 chỉ vi phạm ĐÚNG phép quyền: vai trò quản lý (qua cổng vai trò) nhưng bị gỡ manage_settings
    await db.run("UPDATE pos_permissions SET allowed = 0 WHERE role = 'manager' AND permission = 'manage_settings'");
    const aNv = await taoDot([mon(TRA, 20)], {}, 'ql');
    await db.run("UPDATE pos_permissions SET allowed = 1 WHERE role = 'manager' AND permission = 'manage_settings'");
    k('A3 quản lý bị gỡ quyền manage_settings → 403', aNv.status === 403, moTa(aNv));
    await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'manage_settings', 1)");
    const aNv2 = await taoDot([mon(TRA, 20)], {}, 'nv');
    await db.run("DELETE FROM pos_permissions WHERE role = 'staff' AND permission = 'manage_settings'");
    k('A3b vai trò staff dù có quyền manage_settings → 403 (cùng cổng Giờ vàng: chỉ owner / manager)', aNv2.status === 403, moTa(aNv2));
    const aQl = await taoDot([mon(TRA, 20)], {}, 'ql');
    const aNvDoc = await goiAi('nv', 'GET', '/api/pos/flash/dot');
    k('A3c quản lý có quyền → 200 (K5); nhân viên đọc danh sách → 403', aQl.status === 200 && aNvDoc.status === 403, `${moTa(aQl)} · ${moTa(aNvDoc)}`);

    await tatHet();
    const g1 = await taoDot([mon(TRA, 20), mon(NE, 10)], { ten: 'Gốc' });
    const trung = await taoDot([mon(TRA, 30)], { ten: 'Trùng' });
    const khacKenh = await goi('POST', '/api/pos/flash/dot', dotThan([mon(TRA, 30)], { ten: 'KhácNgày', tu: congNgay(HOM_NAY, 3), den: congNgay(HOM_NAY, 4) }));
    k('A4 lưu món trùng đợt BẬT khác giao ngày + kênh → 200 + canh_bao đúng món / đợt', trung.status === 200 && trung.canh_bao?.length === 1
      && trung.canh_bao[0].product_id === TRA.id && trung.canh_bao[0].dot_id === g1.dot?.id, JSON.stringify(trung.canh_bao));
    k('A4b trùng món nhưng KHÔNG giao ngày → không cảnh báo', khacKenh.status === 200 && (khacKenh.canh_bao || []).length === 0, JSON.stringify(khacKenh.canh_bao));
    await tatHet();
    const gQ = await taoDot([mon(TRA, 20)], { ten: 'Q', kenh: 'quay' });
    const gA = await taoDot([mon(TRA, 20)], { ten: 'A', kenh: 'app' });
    const gC = await taoDot([mon(TRA, 20)], { ten: 'C', kenh: 'ca_hai' });
    k('A4c quầy vs app → không cảnh báo; cả hai vs (quầy, app) → cảnh báo 2 đợt', gQ.status === 200 && (gA.canh_bao || []).length === 0 && gC.canh_bao?.length === 2,
      `${JSON.stringify(gA.canh_bao)} · ${JSON.stringify(gC.canh_bao)}`);

    await tatHet();
    const tt = async (o) => { const r = await taoDot([mon(TRA, 20)], o); return r.dot?.trang_thai; };
    const t1 = await tt({ bat: false }), t2 = await tt({ tu: congNgay(HOM_NAY, 1), den: congNgay(HOM_NAY, 2) });
    const t3 = await tt({ tu: congNgay(HOM_NAY, -3), den: congNgay(HOM_NAY, -1) }), t4 = await tt({ tu: congNgay(HOM_NAY, -1), den: congNgay(HOM_NAY, 1) });
    k('A5 trạng thái: tắt → tat; mai mới chạy → sap_chay; hôm qua hết → da_het; đang trong khoảng → dang_chay',
      t1 === 'tat' && t2 === 'sap_chay' && t3 === 'da_het' && t4 === 'dang_chay', `${t1} ${t2} ${t3} ${t4}`);

    const g6 = await chiDot([mon(TRA, 20)], { ten: 'HaiNguoi' });
    const id6 = g6.dot?.id;
    const lan2 = dotThan([mon(NE, 25), mon(KHAC, 15)], { ten: 'Lan2' });
    co.mocTruocTx = async () => { await goi('PUT', `/api/pos/flash/dot/${id6}`, lan2); };
    const lan1 = await goi('PUT', `/api/pos/flash/dot/${id6}`, dotThan([mon(TRA, 40), mon(NE, 5)], { ten: 'Lan1' }));
    co.mocTruocTx = null;
    const cuoi = (await goi('GET', '/api/pos/flash/dot')).data?.find((d) => d.id === id6);
    const dsCuoi = (cuoi?.mon || []).map((m) => `${m.product_id}:${m.pt}`).sort().join(',');
    k('A6 hai người cùng lưu một đợt (lần 2 chen TRỌN trước giao dịch lần 1) → danh sách cuối là ĐÚNG MỘT bản (lần 1), không trộn',
      lan1.status === 200 && cuoi?.ten === 'Lan1' && dsCuoi === [`${TRA.id}:40`, `${NE.id}:5`].sort().join(','), `${moTa(lan1)} · ${cuoi?.ten} · ${dsCuoi}`);
    const r404 = await goi('PUT', '/api/pos/flash/dot/987654', dotThan([mon(TRA, 20)]));
    k('A6b sửa đợt không có → 404 DOT_KHONG_CO', r404.status === 404 && r404.code === 'DOT_KHONG_CO', moTa(r404));

    // A2h (K5): món trong đợt đã ngừng bán → bấm Tắt (gửi lại cả đợt, bat false) vẫn lưu được; Bật lại thì bị chặn (món không còn bán)
    const g7 = await chiDot([mon(TRA, 20), mon(KHAC, 15)], { ten: 'NgừngBán' });
    await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [KHAC.id]);
    const tat7 = await goi('PUT', `/api/pos/flash/dot/${g7.dot?.id}`, dotThan([mon(TRA, 20), mon(KHAC, 15)], { ten: 'NgừngBán', bat: false }));
    const bat7 = await goi('PUT', `/api/pos/flash/dot/${g7.dot?.id}`, dotThan([mon(TRA, 20), mon(KHAC, 15)], { ten: 'NgừngBán', bat: true }));
    await db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [KHAC.id]);
    k('A2h đợt có món đã ngừng bán: Tắt → 200 (bat false, giữ 2 món); Bật lại → 400 DOT_MON_SAI', tat7.status === 200 && tat7.dot?.bat === false
      && tat7.dot?.so_mon === 2 && bat7.status === 400 && bat7.code === 'DOT_MON_SAI', `${moTa(tat7)} · ${moTa(bat7)}`);
  }

  muc('[B] Luật B — một hàm quyết giá ở mọi đường');
  {
    const kc = await khachKC();
    await gv(0, null);
    await chiDot([mon(TRA, 20)]);
    const b1 = await tinh({ items: [dong(TRA)] });
    k('B1 khách lẻ, đợt 20 % tích → 35.000 → 28.000 (giảm đợt 7.000, dot[] Thử 7.000)', b1.total === 28000 && b1.giam_dot === 7000
      && b1.dot?.[0]?.ten === 'Thử' && b1.dot?.[0]?.so_tien === 7000 && b1.items?.[0]?.dot_unit_price === 28000, `${b1.total} ${b1.giam_dot} ${moTa(b1)}`);
    const b2 = await tinh({ customer_phone: kc, items: [dong(TRA)] });
    k('B2 Kim Cương, tích → 28.000 × 0,9 = 25.200 (đợt 7.000 + hạng 2.800)', b2.total === 25200 && b2.giam_dot === 7000 && b2.tier_discount === 2800
      && b2.items?.[0]?.tier_unit_price === 25200, `${b2.total} ${b2.giam_dot} ${b2.tier_discount}`);
    await chiDot([mon(TRA, 20, false)]);
    const b3 = await tinh({ customer_phone: kc, items: [dong(TRA)] });
    await chiDot([mon(TRA, 5, false)]);
    const b3b = await tinh({ customer_phone: kc, items: [dong(TRA)] });
    k('B3 Kim Cương KHÔNG tích: đợt 20 % → 28.000 (đợt thấp hơn giá hạng 31.500)', b3.total === 28000 && b3.giam_dot === 7000 && b3.tier_discount === 0, `${b3.total} ${b3.giam_dot} ${b3.tier_discount}`);
    k('B3b Kim Cương KHÔNG tích: đợt 5 % (33.250) → giá hạng 31.500, không ghi đợt', b3b.total === 31500 && b3b.giam_dot === 0 && b3b.tier_discount === 3500
      && (b3b.dot || []).length === 0, `${b3b.total} ${b3b.giam_dot} ${b3b.tier_discount}`);
    await chiDot([mon(TRA, 20, false)]);
    const b4 = await tinh({ items: [dong(TRA)] });
    await chiDot([mon(TRA, 10, false)]);
    const b4b = await tinh({ customer_phone: kc, items: [dong(TRA)] });
    k('B4 khách lẻ không tích → 28.000; Kim Cương không tích đợt 10 % = hạng 10 % (31.500 bằng nhau) → giữ ĐỢT', b4.total === 28000 && b4b.total === 31500
      && b4b.giam_dot === 3500 && b4b.tier_discount === 0, `${b4.total} ${b4b.total} ${b4b.giam_dot} ${b4b.tier_discount}`);

    await db.run('UPDATE pos_products SET price = 33333 WHERE id = ?', [TRA.id]);
    await chiDot([mon(TRA, 15)]);
    const b5 = await tinh({ customer_phone: kc, items: [dong(TRA, 3)] });
    await chiDot([mon(TRA, 10)]);
    const b5b = await tinh({ items: [dong(TRA, 3)] });
    await db.run('UPDATE pos_products SET price = 35000 WHERE id = ?', [TRA.id]);
    k('B5b giá đợt tính theo LY rồi nhân SL: 33.333 đợt 10 % → 30.000/ly (round 29.999,7), 3 ly = 90.000, giảm đợt 9.999 (không phải round(99.999 × 10 %) = 10.000)',
      b5b.total === 90000 && b5b.giam_dot === 9999, `${b5b.total} ${b5b.giam_dot}`);
    k('B5 số lẻ SL 3: 33.333 đợt 15 % → 28.333 (giảm 15.000); hạng round(84.999 × 0,1) = 8.500 → 76.499', b5.total === 76499 && b5.giam_dot === 15000
      && b5.tier_discount === 8500, `${b5.total} ${b5.giam_dot} ${b5.tier_discount}`);

    await chiDot([mon(TRA, 20)]);
    await gv(30, [TRA]);
    const b6 = await tinh({ items: [dong(TRA)] });
    k('B6 Giờ vàng 30 % (24.500) thấp hơn đợt 28.000, khách lẻ → 24.500, đơn dính Flash, không ghi đợt', b6.total === 24500 && b6.flash_discount === 10500
      && b6.giam_dot === 0, `${b6.total} ${b6.flash_discount} ${b6.giam_dot}`);
    const maPt = await taoMa('percent', 10);
    const b6b = await ban({ items: [dong(TRA)], discount_code: maPt });
    k('B6b đơn dính Flash (GV thắng) → mã % bị chặn như luật cũ (400)', b6b.status === 400, moTa(b6b));
    await gv(20, [TRA]);
    const b6c = await tinh({ items: [dong(TRA)] });
    k('B6c Giờ vàng 20 % = đợt 20 % (cùng 28.000), khách lẻ → giữ ĐỢT (GV chỉ thắng khi THẤP hơn hẳn), không dính Flash', b6c.total === 28000
      && b6c.flash_discount === 0 && b6c.giam_dot === 7000, `${b6c.total} ${b6c.flash_discount} ${b6c.giam_dot}`);
    await gv(10, [TRA]);
    const b7 = await tinh({ customer_phone: kc, items: [dong(TRA)] });
    const b7b = await ban({ customer_phone: kc, items: [dong(TRA)], discount_code: maPt });
    k('B7 Giờ vàng 10 % (31.500) cao hơn đợt+hạng 25.200, Kim Cương → 25.200, KHÔNG dính Flash', b7.total === 25200 && b7.flash_discount === 0
      && b7.tier_discount === 2800, `${b7.total} ${b7.flash_discount} ${b7.tier_discount}`);
    k('B7b đơn không dính Flash → mã % 10 vẫn dùng được: 25.200 − 2.520 = 22.680', b7b.status === 200 && b7b.order?.total === 22680, `${moTa(b7b)} ${b7b.order?.total}`);
    await gv(25, [TRA]);
    const b7c = await tinh({ customer_phone: kc, items: [dong(TRA)] });
    k('B7c Giờ vàng 25 % (26.250) nằm GIỮA đợt+hạng 25.200 và đợt 28.000, Kim Cương → so với giá CÓ hạng → 25.200, không dính Flash', b7c.total === 25200
      && b7c.flash_discount === 0, `${b7c.total} ${b7c.flash_discount}`);
    await gv(25, [TRA, NE]);
    const b8 = await tinh({ customer_phone: kc, items: [dong(TRA), dong(NE)] });
    k('B8 Q1 bước hai: Nước ép (không đợt) lấy GV → tắt hạng → Trà xét lại: GV 26.250 < đợt 28.000 → GV; flash 15.500, tổng 46.500',
      b8.total === 46500 && b8.flash_discount === 15500 && b8.tier_discount === 0 && b8.giam_dot === 0, `${b8.total} ${b8.flash_discount} ${b8.tier_discount} ${b8.giam_dot}`);
    await gv(0, null);

    const b9 = await tinh({ items: [dong(TRA)], discount_code: maPt });
    const maTien = await taoMa('fixed', 5000);
    const b9b = await tinh({ items: [dong(TRA)], discount_code: maTien });
    k('B9 mã % 10 sau đợt: 28.000 − 2.800 = 25.200; mã tiền 5.000 sau đợt → 23.000', b9.total === 25200 && b9b.total === 23000, `${b9.total} ${b9b.total}`);
    const b20 = await tinh({ items: [dong(TRA)], discount_code: await taoMa('fixed', 40000) });
    k('B20 mã tiền 40.000 > giá sau đợt 28.000 → mã chỉ trừ 28.000 (trần = phần còn lại SAU đợt), tổng 0', b20.total === 0 && b20.discount_amount === 28000
      && b20.giam_dot === 7000, `${b20.total} ${b20.discount_amount} ${b20.giam_dot}`);
    const sv1 = await khachKC();
    const vc = 'GD1V' + Date.now().toString(36).toUpperCase();
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, valid_to, is_active)
      VALUES (?, 'percent', 10, 0, 0, 1, 0, '2099-12-31', 1)`, [vc]);
    await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, expires_at) VALUES (?, ?, 'available', ?, '2099-12-31')", [vc, sv1, getNow()]);
    const b9c = await tinh({ customer_phone: sv1, items: [dong(TRA)], vouchers: [vc] });
    const sv2 = sdtMoi(), vc2 = 'GD1W' + Date.now().toString(36).toUpperCase();
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, valid_to, is_active, ap_dung, ap_dung_ids)
      VALUES (?, 'percent', 10, 0, 0, 1, 0, '2099-12-31', 1, 'mon', ?)`, [vc2, JSON.stringify([TRA.id])]);
    await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, expires_at) VALUES (?, ?, 'available', ?, '2099-12-31')", [vc2, sv2, getNow()]);
    const b9d = await tinh({ customer_phone: sv2, items: [dong(TRA), dong(NE)], vouchers: [vc2] });
    k('B9d voucher % 10 THEO MÓN (chỉ Trà) trong giỏ Trà + Nước ép: 10 % × 28.000 (giá dòng SAU đợt) = 2.800 → 28.000 + 27.000 − 2.800 = 52.200',
      b9d.total === 52200 && b9d.vouchers?.[0]?.so_tien === 2800, `${b9d.total} ${JSON.stringify(b9d.vouchers)} ${JSON.stringify(b9d.voucher_loi)}`);
    k('B9c voucher % 10 sau đợt + hạng (Kim Cương): 25.200 − 2.520 = 22.680', b9c.total === 22680 && b9c.vouchers?.[0]?.so_tien === 2520, `${b9c.total} ${JSON.stringify(b9c.vouchers)} ${JSON.stringify(b9c.voucher_loi)}`);
    await datCaiDat('uudai_chung_hang_percent', '0');
    const ma15 = await taoMa('percent', 15);
    const b10 = await tinh({ customer_phone: kc, items: [dong(TRA)], discount_code: ma15 });
    await datCaiDat('uudai_chung_hang_percent', '1');
    k('B10 Q4 mã không dùng chung: (đợt 7.000 + mã 4.200 = 11.200) > (đợt 7.000 + hạng 2.800) → chọn mã: 23.800', b10.total === 23800 && b10.cach === 'ma'
      && b10.tier_discount === 0 && b10.giam_dot === 7000, `${b10.total} ${b10.cach} ${b10.tier_discount} ${b10.giam_dot}`);

    const t = async (o) => { await chiDot([mon(TRA, 20)], o); return (await tinh({ items: [dong(TRA)] })).total; };
    const b11 = [await t({ tu: congNgay(HOM_NAY, 1), den: congNgay(HOM_NAY, 2) }), await t({ tu: congNgay(HOM_NAY, -2), den: congNgay(HOM_NAY, -1) }),
      await t({ bat: false }), await t({ kenh: 'app' })];
    k('B11 đợt chưa tới / đã hết / tắt / chỉ App (bán ở quầy) → 35.000', b11.every((x) => x === 35000), b11.join(' '));
    const b11b = await t({ kenh: 'quay' });
    k('B11b đợt chỉ Quầy, bán ở quầy → 28.000', b11b === 28000, String(b11b));

    await chiDot([mon(TRA, 20)], { tu: '2027-03-10', den: '2027-03-12' });
    const tai = async (ngay, gio) => { datGio(mocVN(ngay, gio)); try { return (await tinh({ items: [dong(TRA)] })).total; } finally { datGio(null); } };
    const b12 = [await tai('2027-03-10', '00:00:00'), await tai('2027-03-12', '23:59:59'), await tai('2027-03-13', '00:00:00'), await tai('2027-03-09', '23:59:59')];
    k('B12 biên giờ VN: ngày đầu 00:00:00 → 28.000; ngày cuối 23:59:59 → 28.000; ngày sau 00:00:00 → 35.000; ngày trước 23:59:59 → 35.000',
      b12.join() === '28000,28000,35000,35000', b12.join(' '));

    await tatHet();
    await taoDot([mon(TRA, 15)], { ten: 'Mười lăm' });
    await taoDot([mon(TRA, 25)], { ten: 'Hai lăm' });
    const b13 = await tinh({ items: [dong(TRA)] });
    await tatHet();
    await taoDot([mon(TRA, 20)], { ten: 'Đầu' });
    await taoDot([mon(TRA, 20)], { ten: 'Sau' });
    const b13b = await tinh({ items: [dong(TRA)] });
    k('B13 hai đợt trùng món 15 % / 25 % → 26.250 (đợt Hai lăm); bằng % → đợt tạo trước (Đầu)', b13.total === 26250 && b13.dot?.[0]?.ten === 'Hai lăm'
      && b13b.total === 28000 && b13b.dot?.[0]?.ten === 'Đầu', `${b13.total} ${b13.dot?.[0]?.ten} ${b13b.total} ${b13b.dot?.[0]?.ten}`);

    await chiDot([mon(TRA, 20)]);
    const b14 = await tinh({ items: [{ ...dong(TRA), unit_price: 1000, price: 1000, total_price: 1000 }], discount_type: 'fixed', discount_value: 30000, discount: 30000 });
    const b14b = await goi('POST', '/api/pos/orders', { items: [{ ...dong(TRA), unit_price: 1000 }], payment_method: 'cash', cash_amount: 1000, cash_received: 1000 });
    k('B14 máy khách gửi giá 1.000 / giảm tay → tổng máy chủ vẫn 28.000; trả 1.000 → 400 (không ghi đơn)', b14.total === 28000 && b14b.status === 400,
      `${b14.total} ${moTa(b14b)}`);

    const VANG = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, goi)
      VALUES ('Vàng thử', 100000, 5, 5, 97, 1, json_array(json_object('so_thang', 3, 'gia', 100000, 'bat', json('true'))))`)).lastInsertRowid);
    const b15 = await tinh({ customer_phone: sdtMoi(), items: [dong(TRA)], membership_buy: { tier_id: VANG, so_thang: 3 } });
    const dThe = (b15.items || []).find((x) => Number(x.product_id) < 0);
    k('B15 dòng thẻ hạng cùng giỏ không giảm đợt: 28.000 + 100.000 = 128.000, dòng thẻ không giá đợt', b15.total === 128000 && b15.giam_dot === 7000
      && dThe && dThe.dot_unit_price == null, `${b15.total} ${b15.giam_dot} ${moTa(b15)}`);
    const u19 = await thu(() => require(path.join(MAY_CHU, 'utils', 'uuDai.js')).tinhUuDai({ ma: null, dungChung: false, dong: [
      { unit_price: 100000, quantity: 1, ti_le_hang: 0, dot_pt: 20, khong_giam: true }, { unit_price: 0, quantity: 2, ti_le_hang: 0, dot_pt: 20 },
      { unit_price: 35000, quantity: 1, ti_le_hang: 0, dot_pt: 20 }] }));
    k('B19 tinhUuDai: dòng thẻ / gói / nạp (khong_giam) mang dot_pt → KHÔNG giá đợt', u19?.gia_dot?.[0] === null, JSON.stringify(u19?.gia_dot));
    k('B19b dòng 0đ (lấy từ gói) mang dot_pt → KHÔNG giá đợt; dòng thường cùng đơn vẫn 28.000, giam_dot 7.000', u19?.gia_dot?.[1] === null
      && u19?.gia_dot?.[2] === 28000 && u19?.giam_dot === 7000, JSON.stringify(u19?.gia_dot) + ' ' + u19?.giam_dot);

    await chiDot([mon(THACH, 50)]);
    const b16 = await tinh({ items: [dong(TRA, 1, { topping: [{ product_id: THACH.id, so_phan: 1 }] })] });
    await chiDot([mon(NE, 50)]);
    const b16b = await tinh({ items: [dong(TRA, 1, { topping: [{ product_id: THACH.id, so_phan: 1 }] })] });
    k('B16 Q2 topping Thạch trong đợt 50 % → ly 35.000 + 3.500 = 38.500; topping không trong đợt → 42.000', b16.total === 38500 && b16.giam_dot === 3500
      && b16b.total === 42000, `${b16.total} ${b16.giam_dot} ${b16b.total} ${moTa(b16)}`);

    // B17: mọi đường cùng số (đợt cả hai kênh, Kim Cương tích)
    await chiDot([mon(TRA, 20)]);
    const kc2 = await khachKC();
    const than = { customer_phone: kc2, customer_name: 'KC', items: [dong(TRA)] };
    const tt = await tinh(than);
    const p = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: than }, 'ql_gd1'));
    const c = p.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p.body.phien.id]), 'tien_mat', { khachDua: 25200, nguoi: 'ql_gd1' })) : {};
    const oc = c.body?.order?.id ? await mot('SELECT total, giam_dot FROM pos_orders WHERE id = ?', [c.body.order.id]) : null;
    const bg = await thu(() => donApp.baoGiaKhach({ id: 1, phone: kc2 }, { cach_nhan: 'tai_quan', mon: [{ ma: uid(TRA), so_luong: 1 }] }));
    k('B17 cùng 25.200 ở: tinh-thu · tạo phiên quầy · chốt phiên (ghi đơn, giam_dot 7.000) · báo giá App (đợt cả hai kênh)',
      tt.total === 25200 && p.body?.phien?.tong === 25200 && oc?.total === 25200 && Number(oc?.giam_dot) === 7000 && bg.body?.tong === 25200,
      `${tt.total} · ${JSON.stringify(p.body?.phien?.tong ?? p)} · ${JSON.stringify(oc)} · ${JSON.stringify(bg.body?.tong ?? bg)}`);
    await chiDot([mon(TRA, 20)], { kenh: 'quay' });
    const bgQ = await thu(() => donApp.baoGiaKhach({ id: 1, phone: kc2 }, { cach_nhan: 'tai_quan', mon: [{ ma: uid(TRA), so_luong: 1 }] }));
    await chiDot([mon(TRA, 20)], { kenh: 'app' });
    const bgA = await thu(() => donApp.baoGiaKhach({ id: 1, phone: kc2 }, { cach_nhan: 'tai_quan', mon: [{ ma: uid(TRA), so_luong: 1 }] }));
    const pA = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: than }, 'app_kh', { kenh: 'APP' }));
    k('B17b đợt chỉ Quầy → báo giá App 31.500 (giá hạng); đợt chỉ App → báo giá App 25.200, phiên kênh APP 25.200', bgQ.body?.tong === 31500
      && bgA.body?.tong === 25200 && pA.body?.phien?.tong === 25200, `${bgQ.body?.tong} ${bgA.body?.tong} ${JSON.stringify(pA.body?.phien?.tong ?? pA)}`);
    // Chốt phiên App (có dòng pos_don_app) do NHÂN VIÊN xác nhận tay → vẫn kênh App (không đọc tên người)
    let cA = {};
    if (pA.body?.phien?.id) {
      await db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, tao_luc) VALUES (?, ?, 'k', 'b', '{}', ?, ?)`,
        ['GD1APP' + Date.now(), kc2, pA.body.phien.id, getNow()]);
      cA = await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [pA.body.phien.id]), 'tien_mat',
        { khachDua: 25200, nguoi: 'ql_gd1' }));
    }
    k('B17c chốt phiên App (nhân viên chốt) → đơn 25.200 (kênh App theo dòng đơn App, không theo tên người chốt)', cA.status === 200 && cA.body?.order?.id
      && (await mot('SELECT total FROM pos_orders WHERE id = ?', [cA.body.order.id]))?.total === 25200, JSON.stringify(cA.body || cA).slice(0, 200));

    // B18 Q3: phiên tạo 23:59:50 ngày cuối, chốt 00:00:10 hôm sau → vẫn giá đợt
    await chiDot([mon(TRA, 20)], { tu: '2027-04-01', den: '2027-04-02' });
    datGio(mocVN('2027-04-02', '23:59:50'));
    const p18 = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [dong(TRA)] } }, 'ql_gd1'));
    datGio(mocVN('2027-04-03', '00:00:10'));
    const c18 = p18.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p18.body.phien.id]), 'tien_mat',
      { khachDua: 28000, nguoi: 'ql_gd1' })) : {};
    datGio(null);
    const ph18 = p18.body?.phien ? await mot('SELECT trang_thai FROM pos_phien_thanh_toan WHERE id = ?', [p18.body.phien.id]) : null;
    k('B18 Q3 chốt qua nửa đêm ngày cuối đợt → đơn 28.000, phiên da_thu (đợt xét theo giờ TẠO phiên)', p18.body?.phien?.tong === 28000 && c18.status === 200
      && ph18?.trang_thai === 'da_thu', `${JSON.stringify(p18.body?.phien?.tong ?? p18)} · ${c18.status} · ${ph18?.trang_thai}`);
  }

  muc('[C] Ghi đơn, bill, điểm, hoàn');
  let donThu = null;
  {
    await gv(0, null);
    await chiDot([mon(TRA, 20)]);
    const kc = await khachKC();
    const o = await ban({ customer_phone: kc, customer_name: 'KC', items: [dong(TRA)] });
    donThu = o.order?.id;
    const r = donThu ? await mot('SELECT * FROM pos_orders WHERE id = ?', [donThu]) : {};
    const it = donThu ? await mot('SELECT * FROM pos_order_items WHERE order_id = ?', [donThu]) : {};
    k('C1 dòng đơn ghi dot_unit_price 28.000 · dot_id · ten_dot "Thử"; đơn giam_dot 7.000; subtotal − discount + ship = total (35.000 − 9.800 = 25.200)',
      o.status === 200 && Number(it?.dot_unit_price) === 28000 && it?.ten_dot === 'Thử' && Number(it?.dot_id) > 0 && Number(r?.giam_dot) === 7000
      && Number(r?.discount) === 9800 && Number(r.subtotal) - Number(r.discount) + Number(r.shipping_fee || 0) === Number(r.total) && Number(r.total) === 25200,
      `${moTa(o)} · ${JSON.stringify({ d: it?.dot_unit_price, t: it?.ten_dot, g: r?.giam_dot, disc: r?.discount, tot: r?.total })}`);
    const hd = await goi('GET', `/api/pos/hoa-don/${donThu}`);
    const t = hd.hoa_don?.tien || {};
    k('C2 /hoa-don: tien.dot = [Thử 7.000]; giam_hang 2.800; giam_ma 0 (đợt KHÔNG lẫn vào mã); dòng món giá cuối 25.200; % hạng in 10',
      JSON.stringify(t.dot) === JSON.stringify([{ ten: 'Thử', so_tien: 7000 }]) && t.giam_hang === 2800 && t.giam_ma === 0 && hd.hoa_don?.mon?.[0]?.gia_hang === 25200
      && hd.hoa_don?.khach?.phan_tram === 10, JSON.stringify({ t, m: hd.hoa_don?.mon?.[0], p: hd.hoa_don?.khach?.phan_tram }));
    const hoaDonQuay = await thu(() => import(pathToFileURL(path.join(CLIENT, 'utils', 'hoaDon.js')).href));
    const to = hoaDonQuay.dungHoaDon ? hoaDonQuay.dungHoaDon(hd.hoa_don, {}) : null;
    const dongDot = (to?.tien || []).find((x) => x.khoa === 'uu_dai_dot');
    const to2 = hoaDonQuay.dungHoaDon ? hoaDonQuay.dungHoaDon(hd.hoa_don, { chu_khach_dot: 'KM {ten}' }) : null;
    k('C3 tờ bill (client/src/utils/hoaDon.js) có dòng "Ưu đãi Thử  −7.000đ"; chữ cài đặt chu_khach_dot "KM {ten}" → "KM Thử"', dongDot?.ten === 'Ưu đãi Thử'
      && /7\.000/.test(dongDot?.tien || '') && (to2?.tien || []).find((x) => x.khoa === 'uu_dai_dot')?.ten === 'KM Thử', JSON.stringify(dongDot));
    const diem = await mot('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE order_id = ?', [donThu]);
    k('C4 điểm theo tiền thật trả: 25.200 → 25 điểm; tien_hang_diem 25.200', Number(diem?.n) === 25 && Number(r?.tien_hang_diem) === 25200,
      `${diem?.n} ${r?.tien_hang_diem}`);
    const tx = { query: db.query, queryOne: db.queryOne };
    const daTra = await thu(() => tienDaTraTheoDong(tx, r));
    k('C5 tienDaTraTheoDong (hàm chung duyệt hoàn / đền dùng) — đã trả của dòng = 25.200 (giá sau đợt + hạng)', Array.isArray(daTra) && daTra[0]?.da_tra === 25200,
      JSON.stringify(daTra));
    // C7 đền qua ĐƯỜNG THẬT POST /api/pos/damages (trần theo đã trả + trừ điểm bằng truDiemHoan — cùng hàm duyệt hoàn gọi, refunds.js)
    const maSp = donThu ? (await mot('SELECT product_code FROM pos_order_items WHERE order_id = ?', [donThu]))?.product_code : null;
    const den = (soTien) => goi('POST', '/api/pos/damages', { order_id: donThu, product_code: maSp, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: soTien });
    const den1 = await den(25201), den2 = await den(25200);
    const dieu = donThu ? await mot("SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE order_id = ? AND type = 'adjust'", [donThu]) : null;
    k('C7 đền món có đợt (đường thật): trần = đã trả 25.200 → 25.201 bị chặn 400 VUOT_GIA, 25.200 qua 200; trừ điểm khi đền hết → −25 (hết 25 điểm đã cộng)',
      den1.status === 400 && den1.code === 'VUOT_GIA' && den2.status === 200 && Number(dieu?.n) === -25, `${moTa(den1)} · ${moTa(den2)} · điểm ${dieu?.n}`);
    const ma1 = await taoMa('fixed', 3000, { motMon: true });
    const o8 = await ban({ items: [dong(TRA)], discount_code: ma1 });
    const r8 = o8.order?.id ? await mot('SELECT * FROM pos_orders WHERE id = ?', [o8.order.id]) : null;
    const daTra8 = r8 ? await thu(() => tienDaTraTheoDong(tx, r8, true)) : null;
    k('C8 mã 1 món 3.000 + đợt: 28.000 − 3.000 = 25.000; đã trả dòng (chặn trên) = 25.000', o8.order?.total === 25000 && daTra8?.[0]?.da_tra === 25000,
      `${moTa(o8)} ${o8.order?.total} ${JSON.stringify(daTra8)}`);
    const tdp = hoaDonQuay.tienDuPhong ? [hoaDonQuay.tienDuPhong(r), r8 && hoaDonQuay.tienDuPhong(r8)] : [];
    k('C12 bill dự phòng (tienDuPhong ← InvoicePreview): đơn đợt + hạng → Tiền hàng 25.200, Chiết khấu 0 (đợt KHÔNG lẫn vào Chiết khấu); đơn đợt + mã 3.000 → 28.000, Chiết khấu 3.000',
      tdp[0]?.tienHang === 25200 && tdp[0]?.chietKhau === 0 && tdp[1]?.tienHang === 28000 && tdp[1]?.chietKhau === 3000, JSON.stringify(tdp));
    // C12b nối dây (JSX không chạy được ở đây — E11: mẫu tự tính BIẾN MẤT + đủ chỗ gọi): InvoicePreview không còn tự trừ từ data.subtotal / data.discount,
    // gọi tienDuPhong(data) ở cả 3 chỗ; InvoicePrint chép giam_dot của đơn sang dữ liệu bill.
    const docNguon = (...p) => { try { return fs.readFileSync(path.join(CLIENT, ...p), 'utf8'); } catch { return ''; } };
    const ip = docNguon('components', 'InvoicePreview.jsx'), ipr = docNguon('components', 'InvoicePrint.jsx');
    k('C12b InvoicePreview: 0 chỗ tự trừ "data.subtotal −" / "data.discount −", 3 chỗ tienDuPhong(data); InvoicePrint chép giam_dot: order.giam_dot',
      ip.length > 0 && !/data\.(subtotal|discount)\s*-/.test(ip) && (ip.match(/tienDuPhong\(data\)/g) || []).length === 3
      && /giam_dot:\s*order\.giam_dot\b/.test(ipr), `${(ip.match(/tienDuPhong\(data\)/g) || []).length} · ${/data\.(subtotal|discount)\s*-/.test(ip)}`);
    const c8b = await tinh({ items: [dong(TRA), dong(NE)], discount_code: await taoMa('percent', 10, { motMon: true }) });
    k('C8b mã % 10 MỘT MÓN (Trà) + đợt, giỏ Trà + Nước ép: 10 % × 28.000 = 2.800 → 28.000 + 27.000 − 2.800 = 52.200', c8b.total === 52200
      && c8b.discount_amount === 2800, `${c8b.total} ${c8b.discount_amount} ${moTa(c8b)}`);
    const kcApp = await khachKC();
    const bg = await thu(() => donApp.baoGiaKhach({ id: 1, phone: kcApp }, { cach_nhan: 'tai_quan', mon: [{ ma: uid(TRA), so_luong: 1 }] }));
    const gDot = (bg.body?.giam || []).find((g) => g.loai === 'dot');
    k('C9 báo giá App giam[] có { loai: "dot", so_tien: 7.000, ten: "Thử" }', gDot?.so_tien === 7000 && gDot?.ten === 'Thử', JSON.stringify(bg.body?.giam ?? bg));
    const dhd = await thu(() => require(path.join(MAY_CHU, 'utils', 'dongHoaDon.js')).dongHoaDonKhach(r));
    const lDot = Array.isArray(dhd) ? dhd.find((x) => x.loai === 'uu_dai_dot') : null;
    k('C10 hoá đơn App (hoa_don[]) có dòng loai "uu_dai_dot" "Ưu đãi Thử"', lDot?.trai === 'Ưu đãi Thử', JSON.stringify(lDot ?? dhd).slice(0, 200));
    const p11 = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [dong(TRA)] } }, 'ql_gd1'));
    await db.run("INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, tao_luc) VALUES ('GD1Q', '000000', ?, ?)", [getNow(), getNow()]);
    const bp = await thu(() => require(path.join(MAY_CHU, 'utils', 'manKhach.js')).baoPhien('GD1Q', p11.body?.phien?.id, 'ql_gd1'));
    const hien = JSON.parse((await mot("SELECT hien FROM pos_man_khach_quay WHERE id = 'GD1Q'"))?.hien || '{}');
    k('C11 màn khách có dòng giảm "Ưu đãi Thử" 7.000 (và dòng hạng không gộp đợt)', (hien.giam || []).some((g) => g.ten === 'Ưu đãi Thử' && g.tien === 7000),
      JSON.stringify(hien.giam ?? bp));
  }

  muc('[D] Đối soát — tổng giảm theo đợt');
  {
    await chiDot([mon(NE, 10)], { ten: 'ĐS' });
    const th0 = await thu(() => doiSoat.tongHop(HOM_NAY, HOM_NAY));
    const o1 = await ban({ items: [dong(NE, 2)] });
    const o2 = await ban({ items: [dong(NE)] });
    const huy = o2.order?.id ? await goi('PUT', `/api/pos/orders/${o2.order.id}/cancel`, { ly_do_ma: 'khac', ghi_them: 'thử GIAM-DOT-1' }) : {};
    const hoanTM = o2.order?.id ? await mot('SELECT COALESCE(SUM(so_tien), 0) AS n FROM pos_hoan_tien_mat WHERE order_id = ?', [o2.order.id]) : null;
    k('C6 huỷ đơn có đợt qua ĐƯỜNG THẬT (PUT /orders/:id/cancel, khách lẻ tiền mặt) → hoàn tiền mặt đúng số đã thu 24.300 (giá sau đợt, không phải 27.000)',
      o2.order?.total === 24300 && huy.status === 200 && Number(hoanTM?.n) === 24300, `${o2.order?.total} · ${moTa(huy)} · ${hoanTM?.n}`);
    const th = await thu(() => doiSoat.tongHop(HOM_NAY, HOM_NAY));
    const lech = (f) => (th.tien_mat && th0.tien_mat ? th.tien_mat[f] - th0.tien_mat[f] : null);
    k('D1b tổng thu không lệch: tiền mặt bán +72.900 (48.600 + 24.300), trả ra +24.300 (đơn huỷ), ròng +48.600 = đúng tổng đơn còn hiệu lực; hoàn tiền mặt khách lẻ +24.300',
      lech('ban') === 72900 && lech('tra_ra') === 24300 && lech('rong') === 48600 && th.huy_don?.hoan_tien_mat - th0.huy_don?.hoan_tien_mat === 24300,
      `${lech('ban')} ${lech('tra_ra')} ${lech('rong')} ${th.huy_don?.hoan_tien_mat - th0.huy_don?.hoan_tien_mat}`);
    const ds = (th.dot || []).find((d) => d.ten === 'ĐS');
    k('D1 Đối soát ngày: đợt "ĐS" = 2 × 2.700 = 5.400 (đơn huỷ không tính), 1 dòng; đợt "Thử" tách riêng', o1.order?.total === 48600 && ds?.so_tien === 5400
      && ds?.so_dong === 1 && (th.dot || []).some((d) => d.ten === 'Thử'), `${o1.order?.total} ${JSON.stringify(th.dot ?? th)}`);
    const DS = await thu(() => import(pathToFileURL(path.join(CLIENT, 'components', 'doiSoatDot.js')).href));
    const dongDS = DS.dongDot ? DS.dongDot([{ ten: 'ĐS', so_tien: 5400, so_dong: 1 }]) : null;
    k('D2 màn Đối soát vẽ bảng đợt: "ĐS — 5.400đ (1 dòng)"; không đợt → không bảng', Array.isArray(dongDS) && dongDS[0] === 'ĐS — 5.400đ (1 dòng)'
      && DS.dongDot([]).length === 0, JSON.stringify(dongDS ?? DS));
  }

  muc('[E] Quầy — danh sách món có đợt');
  {
    // E1 bản mẫu (CLAUDE.md §9 — bản mẫu TRƯỚC). Người gác chặn tạo ban_mau_pos/thu/thu_dot.js (G-LUAT: Phạm vi chỉ ghi glob) → ca ở đây,
    // chạy y khuôn ban_mau_pos/thu/*.js (script của bản mẫu trong một ngữ cảnh riêng, document giả).
    const vm = require('vm');
    const html = await thu(() => fs.readFileSync(path.join(MAY_CHU, '..', 'ban_mau_pos', 'ban_mau_pos.html'), 'utf8'));
    const nut = {};
    const ctx = { document: { getElementById: (id) => nut[id] || (nut[id] = { innerHTML: '', textContent: '', style: {}, className: '' }), addEventListener() {} },
      setTimeout: () => 1, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, console: { log() {}, error() {}, warn() {} } };
    const A = typeof html === 'string' ? await thu(() => vm.runInNewContext(html.split('<script>')[1].split('</script>')[0] + ';({ S, ve, them, tongGio })', ctx)) : {};
    let veOk = false;
    if (A.S) { A.S.gio = []; A.S.tab = 'tatca'; A.S.buoc = 'chon'; A.S.ve = 'moi'; veOk = !(await thu(() => { A.ve(); return null; }))?.loi; }
    const app = () => nut.app?.innerHTML || '';
    const the = (ma) => (app().match(new RegExp(`<div class="sp[^"]*" onclick="them\\('${ma}'\\)">[\\s\\S]*?</div></div>`)) || [''])[0];
    k('E1 bản mẫu: Ngọc Thanh Lộ (đợt 20 %) có chip "−20%", giá gốc 35.000đ gạch + 28.000đ', veOk && the('NTL').includes('<span class="nhan-dot">−20%</span>')
      && /<s class="goc">35\.000đ<\/s> 28\.000đ/.test(the('NTL')), the('NTL').slice(0, 200) || JSON.stringify(A.loi || html.loi || 'không vẽ được'));
    k('E1b bản mẫu: món không đợt (Dưỡng Nhan Lộ) không chip, giá 30.000đ; chỉ đúng MỘT thẻ có chip', veOk && !the('DNL').includes('nhan-dot')
      && the('DNL').includes('<div class="gi">30.000đ</div>') && (app().match(/class="nhan-dot"/g) || []).length === 1, the('DNL').slice(0, 160));
    if (veOk) { A.them('NTL'); A.them('NTL'); }
    k('E1c bản mẫu: vào giỏ theo giá sau đợt — 2 × 28.000 = 56.000đ', veOk && A.S.gio[0]?.gia === 28000 && A.tongGio() === 56000, JSON.stringify(A.S?.gio?.[0]));
  }
  {
    await chiDot([mon(TRA, 20)], { kenh: 'quay' });
    const ds = await goi('GET', '/api/pos/products');
    const tra = (Array.isArray(ds) ? ds : ds.data || []).find((p) => p.id === TRA.id);
    const ne = (Array.isArray(ds) ? ds : ds.data || []).find((p) => p.id === NE.id);
    k('E2 GET /products: Trà có dot { ten Thử, pt 20, cong_hang } + gia_dot 28.000; Nước ép dot null', tra?.dot?.pt === 20 && tra?.dot?.ten === 'Thử'
      && tra?.gia_dot === 28000 && ne?.dot === null, JSON.stringify({ d: tra?.dot, g: tra?.gia_dot, n: ne?.dot }));
    await chiDot([mon(TRA, 20)], { kenh: 'app' });
    const ds2 = await goi('GET', '/api/pos/products');
    const tra2 = (Array.isArray(ds2) ? ds2 : ds2.data || []).find((p) => p.id === TRA.id);
    k('E2b đợt chỉ App → quầy thấy dot null', tra2 && tra2.dot === null, JSON.stringify(tra2?.dot));
    const tinhQ = await thu(() => import(pathToFileURL(path.join(CLIENT, 'pages', 'BanHang', 'tinh.js')).href));
    const xem = tinhQ.tinhGio ? tinhQ.tinhGio([{ ...dong(TRA), unit_price: 35000, dot: { pt: 20, cong_hang: true }, gia_dot: 28000 }],
      { flash: null, hang: { usable: true, discount_percent: 10, special_discount_percent: 20 } }) : null;
    k('E3 xem trước ở quầy (tinh.js) — Trà đợt 20 % tích, Kim Cương → 25.200 (khớp máy chủ)', xem?.tong === 25200, JSON.stringify(xem && { t: xem.tong }));
    // E4 màn Bán hàng (BanHangMoi / KhungChonMon gọi các hàm này): món từ GET /products mang đợt → dòng giỏ, topping, chip, dòng Ưu đãi
    const T = tinhQ;
    const dg4 = T.dongGioMoi ? T.dongGioMoi({ ...tra, la_topping: 0 }, 7, { note: '', quantity: 2, topping: [] }) : null;
    const dgNe = T.dongGioMoi ? T.dongGioMoi(ne, 8, { note: '', quantity: 1, topping: [] }) : null;
    const tp4 = T.toppingMoi ? T.toppingMoi({ ...THACH, price: 7000, dot: { ten: 'Thử', pt: 50, cong_hang: false } }) : null;
    k('E4 dòng giỏ mang đợt của món (Trà: pt 20; Nước ép: null) và giỏ xem trước theo đợt: 2 Trà → 56.000; topping chọn trong khung mang đợt pt 50',
      dg4?.dot?.pt === 20 && dg4?.key === 7 && dg4?.unit_price === 35000 && dgNe && dgNe.dot === null && T.tinhGio([dg4], {}).tong === 56000
      && tp4?.dot?.pt === 50 && tp4?.so_phan === 1, JSON.stringify({ dg4, dgNe: dgNe?.dot, tp4 }));
    const nhan = T.nhanDot ? [T.nhanDot(tra), T.nhanDot(ne), T.nhanDot({ dot: { pt: 0 } })] : [];
    const uu = T.dongUuDaiDot ? [T.dongUuDaiDot({ dot: [{ ten: 'Thử', so_tien: 7000 }, { ten: 'B', so_tien: 500 }] }), T.dongUuDaiDot({})] : [];
    k('E4b chip "−20%" cho món trong đợt, rỗng cho món không đợt / % 0; tiền giỏ có từng dòng "Ưu đãi <tên>" theo dot[] máy chủ, không dot → không dòng',
      nhan.join('|') === '−20%||' && JSON.stringify(uu[0]) === JSON.stringify([{ ten: 'Ưu đãi Thử', tien: 7000 }, { ten: 'Ưu đãi B', tien: 500 }])
      && uu[1]?.length === 0, JSON.stringify({ nhan, uu }));
    // E4c nối dây (E11): màn Bán hàng / khung chọn món gọi đúng các hàm trên, không còn tự dựng dòng giỏ / topping / chip / dòng Ưu đãi
    const src = (...p) => { try { return fs.readFileSync(path.join(CLIENT, ...p), 'utf8'); } catch { return ''; } };
    const bh = src('pages', 'BanHang', 'BanHangMoi.jsx'), kc = src('pages', 'BanHang', 'KhungChonMon.jsx');
    k('E4c BanHangMoi gọi dongGioMoi( · nhanDot(s) · dongUuDaiDot(mayChu) · giá thẻ món giaLuatB(…, s.dot); không còn "mayChu.dot ||" / "s.dot &&"; KhungChonMon thêm topping bằng toppingMoi(t), không tự dựng { product_id: t.id',
      /const moi = dongGioMoi\(s,/.test(bh) && /giaLuatB\(s\.price \?\? s\.unit_price, phanTramHang\(hang, dacBiet\), s\.dot\)/.test(bh) && /\{nhanDot\(s\) &&/.test(bh) && /dongUuDaiDot\(mayChu\)\.map/.test(bh) && !/mayChu\.dot \|\|/.test(bh)
      && !/\{s\.dot &&/.test(bh) && /\[\.\.\.ds, toppingMoi\(t\)\]/.test(kc) && !/\{ product_id: t\.id/.test(kc), `${bh.length} ${kc.length}`);
    const dg = await thu(() => import(pathToFileURL(path.join(CLIENT, 'pages', 'CaiDat', 'dotGiamTinh.js')).href));
    k('A7 màn đợt: thêm món → "+ Hạng thẻ" đã tích; % 40 → có dòng nhắc, % 39 → không', dg.monMoi?.(TRA)?.cong_hang === true && !!dg.canNhac?.(40) && !dg.canNhac?.(39),
      JSON.stringify(Object.keys(dg)));
  }

  muc('[F] App — /api/kh/menu');
  {
    await gv(30, [NE]);
    await chiDot([mon(TRA, 20), mon(THACH, 50, false)], { kenh: 'ca_hai' });
    const m = await goiAi(null, 'GET', '/api/kh/menu');
    const tra = (m.data || []).find((x) => x.ma === uid(TRA)), ne = (m.data || []).find((x) => x.ma === uid(NE)), kh = (m.data || []).find((x) => x.ma === uid(KHAC));
    const gKC = (arr) => (arr || []).find((h) => h.hang_id === KC);
    k('F1 Trà: dot { ten Thử, pt 20, cong_hang true, den } · gia_dot 28.000 · gia_hang Kim Cương 25.200', tra?.dot?.ten === 'Thử' && tra?.dot?.pt === 20
      && tra?.dot?.cong_hang === true && tra?.dot?.den === HOM_NAY && tra?.gia_dot === 28000 && gKC(tra?.gia_hang)?.gia === 25200,
      JSON.stringify({ d: tra?.dot, g: tra?.gia_dot, h: tra?.gia_hang }));
    k('F1b uu_dai Trà: khách thường 28.000 (20 %), Kim Cương 25.200 (28 %)', tra?.uu_dai?.gia === 28000 && tra?.uu_dai?.pt === 20
      && gKC(tra?.uu_dai?.hang)?.gia === 25200 && gKC(tra?.uu_dai?.hang)?.pt === 28, JSON.stringify(tra?.uu_dai));
    k('F1c Nước ép (không đợt, Giờ vàng 30 % đang chạy): uu_dai 18.900 (30 %) cả Kim Cương (GV không cộng hạng); gia_hang Kim Cương giữ 24.300 như cũ',
      ne?.dot === null && ne?.uu_dai?.gia === 18900 && ne?.uu_dai?.pt === 30 && gKC(ne?.uu_dai?.hang)?.gia === 18900 && gKC(ne?.gia_hang)?.gia === 24300,
      JSON.stringify({ u: ne?.uu_dai, h: ne?.gia_hang, d: ne?.dot }));
    k('F1d món không đợt, không Giờ vàng → dot null, gia_dot null, uu_dai null', kh && kh.dot === null && kh.gia_dot === null && kh.uu_dai === null,
      JSON.stringify(kh && { d: kh.dot, g: kh.gia_dot, u: kh.uu_dai }));
    const tp = (tra?.topping || []).find((x) => x.ma === uid(THACH));
    k('F1e topping Thạch trong đợt 50 % không tích: dot pt 50, gia_dot 3.500, gia_hang Kim Cương 3.500 (min với hạng 6.300)', tp?.dot?.pt === 50
      && tp?.gia_dot === 3500 && gKC(tp?.gia_hang)?.gia === 3500, JSON.stringify(tp));
    await gv(0, null);
    await chiDot([mon(TRA, 20)], { kenh: 'quay' });
    const m2 = await goiAi(null, 'GET', '/api/kh/menu');
    const tra2 = (m2.data || []).find((x) => x.ma === uid(TRA));
    k('F2 đợt chỉ Quầy → App: dot null, gia_dot null, uu_dai null, gia_hang Kim Cương 31.500 như cũ', tra2 && tra2.dot === null && tra2.gia_dot === null
      && tra2.uu_dai === null && gKC(tra2.gia_hang)?.gia === 31500, JSON.stringify(tra2 && { d: tra2.dot, u: tra2.uu_dai, h: tra2.gia_hang }));
    const gm = await thu(() => giaHang.giaHangMon(35000, 10, { pt: 20, cong_hang: true }));
    k('F3 giaHangMon(35.000, 10 %, đợt 20 % tích) = 25.200 — menu App gọi CÙNG hàm với đơn', gm === 25200, JSON.stringify(gm));
  }

  muc('[K5] Đơn KHÔNG có món trong đợt — số y như trước (đối chứng đo trên gốc)');
  {
    await tatHet();
    await gv(0, null);
    const kc = await khachKC();
    const k1 = await tinh({ items: [dong(TRA)] });
    const k2 = await tinh({ customer_phone: kc, items: [dong(TRA)] });
    const k3 = await tinh({ customer_phone: kc, items: [dong(TRA, 3), dong(NE, 2)] });
    const maPt = await taoMa('percent', 10);
    const k4 = await tinh({ customer_phone: kc, items: [dong(TRA)], discount_code: maPt });
    await gv(30, [NE]);
    const k5 = await tinh({ customer_phone: kc, items: [dong(TRA), dong(NE)] });
    await gv(0, null);
    await chiDot([mon(KHAC, 30)]);
    const k6 = await tinh({ customer_phone: kc, items: [dong(TRA), dong(NE)] });
    k('K1 khách lẻ 35.000 · Kim Cương 31.500 · KC 3 Trà + 2 Nước ép 105.000+54.000 − 15.900 = 143.100 · mã 10 % 31.500 − 3.150 = 28.350 · GV Nước ép: 35.000 + 18.900 = 53.900 (hạng tắt) · có đợt món KHÁC: 31.500 + 24.300 = 55.800',
      [k1.total, k2.total, k3.total, k4.total, k5.total, k6.total].join() === '35000,31500,143100,28350,53900,55800',
      [k1.total, k2.total, k3.total, k4.total, k5.total, k6.total].join(' '));
  }

  await tatHet();
  sv.close();
  console.log(`\n  ${dat} đạt · ${hong} hỏng`);
  console.log(`  Tổng ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('SẬP:', e); process.exit(2); });
