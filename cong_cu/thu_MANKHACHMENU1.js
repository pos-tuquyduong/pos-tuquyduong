#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ MAN-KHACH-MENU-1 — trang "Thực đơn" của màn khách lúc rảnh: tên nhóm (không mã) · ảnh · bỏ topping · ẩn món hết hàng · 8 món / trang
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (menu còn trả mã nhóm, không ảnh, còn topping + món hết; chưa có chiaTrang.js). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_MANKHACHMENU1.js [--may-chu <thư mục server>]
 *  Máy chủ: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho, P8), gọi GET /man-khach/noi-dung qua HTTP với khoá màn khách thật.
 *  Giao diện: dựng chiaTrang.js + TrangRanh.jsx THẬT bằng esbuild rồi vẽ ra HTML (khoá NHÁNH VẼ, K3) — không chỉ dò chuỗi.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const MK = path.join(CLIENT, 'pages', 'ManKhach');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_mankhachmenu1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_mankhachmenu1_nv_' + crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_mankhachmenu1_kh_' + crypto.randomBytes(12).toString('hex');

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const doc = (duong) => { try { return fs.readFileSync(duong, 'utf8'); } catch { return ''; } };
const js = (x) => JSON.stringify(x);

/** Dựng một tệp client THẬT bằng esbuild → module (react-dom/server có sẵn để vẽ HTML). `them` = mã nối thêm cuối bó. */
function dungClient(tep, them = '') {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = esbuild.buildSync({
    stdin: { contents: `export * from ${js(tep)}; ${them}`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
    define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);   // KHO-3a: món thử có công thức + lô
  const app = express();
  app.use(express.json());
  app.use('/api/pos/man-khach', require(path.join(MAY_CHU, 'routes', 'man-khach.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const nv = Number((await db.run(`INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_thu', 'x', 'NV thử', 'staff', 1)`)).lastInsertRowid);
  const tkNv = jwt.sign({ userId: nv }, KHOA_NV, { expiresIn: '1h' });
  const goi = async (method, url, body, tk, them = {}) => {
    const headers = { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...them };
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const quay = (await goi('POST', '/man-khach/quay/mo', {}, tkNv)).j;
  const khoa = (await goi('POST', '/man-khach/ghep', { ma: quay.ma, ten: 'Màn thử' })).j.khoa;
  const noiDung = () => goi('GET', '/man-khach/noi-dung', undefined, null, { 'X-Man-Khach-Khoa': khoa });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['flash_enabled', 'false'], ['loyalty_enabled', 'false']]) await datCaiDat(a, b);

  // ── Dữ liệu: 8 món có sẵn của kho thử (đều "juice", giá 0) ──
  const sps = await db.query('SELECT id, name, sx_product_type, sx_product_id FROM pos_products WHERE is_active = 1 ORDER BY id');
  const [p1, p2, p3, p4, p5, p6, p7, p8] = sps;
  const dat1 = (p, cot) => db.run(`UPDATE pos_products SET ${Object.keys(cot).map((c) => c + ' = ?').join(', ')} WHERE id = ?`, [...Object.values(cot), p.id]);
  await dat1(p1, { category: 'juice', price: 25000, sort_order: 10 });
  await dat1(p2, { category: 'juice', price: 30000, sort_order: 5 });                         // sort_order NHỎ hơn p1 nhưng tên đứng SAU (Hồng < Lục): thứ tự trong nhóm phải theo sort_order, không theo tên
  await dat1(p3, { category: 'juice', price: 20000, sort_order: 15 });                       // sẽ HẾT HÀNG
  await dat1(p4, { category: 'tea', price: 28000, sort_order: 1 });                          // sort_order nhỏ nhất nhưng nhóm Trà đứng SAU Nước ép
  await dat1(p5, { category: 'topping', la_topping: 1, gia_ban_rieng: 15000, price: 10000 }); // topping BÁN RIÊNG
  await dat1(p6, { category: 'nm_89b7qs', price: 22000, sort_order: 40 });                    // nhóm do chủ quán tạo (mã dạng thật)
  await dat1(p7, { category: 'juice', price: 0, sort_order: 50 });                            // chưa có giá → không bán
  await dat1(p8, { category: 'khong_co_nhom', price: 35000, sort_order: 30 });                // mã lạ, không có dòng nhóm
  await db.run("INSERT INTO pos_nhom_mon (ma, ten, thu_tu, tao_luc) VALUES ('nm_89b7qs', 'Trà sữa', 4, ?)", [getNow()]);
  await db.run("INSERT INTO pos_anh_mon (product_id, kieu, du_lieu, co, phien_ban, sua_luc) VALUES (?, 'image/jpeg', 'x', 1, 'abc123def456', ?)", [p1.id, getNow()]);
  const hetLo = (p, han) => db.run('UPDATE kho_lo SET han_dung = ? WHERE san_pham_id = ?', [han, p.id]);   // KHO-3a: "tồn 0" = hết lô còn hạn
  await hetLo(p3, '2000-01-01T00:00:00');

  // ═════════════ A1. Máy chủ ═════════════
  muc('A1. Máy chủ — /man-khach/noi-dung');
  const n1 = await noiDung();
  const menu = n1.j.menu || [];
  const ten = menu.map((m) => m.ten);
  k('M0 gọi được /noi-dung bằng khoá màn khách', n1.status === 200 && Array.isArray(menu), `HTTP ${n1.status}`);
  k('M1 mỗi món CHỈ có ten · gia · nhom · anh (không lộ tồn / giá vốn / cờ nội bộ / mã nhóm)', menu.length > 0 && menu.every((m) => Object.keys(m).sort().join(',') === 'anh,gia,nhom,ten'), js(menu[0]));
  k('M2 `nhom` là TÊN từ bảng nhóm — không còn mã (juice / tea / nm_…)', menu.length > 0 && !menu.some((m) => /^(juice|tea|topping|nm_|khong_co_nhom)/.test(m.nhom)) && menu.find((m) => m.ten === p1.name)?.nhom === 'Nước ép'
    && menu.find((m) => m.ten === p4.name)?.nhom === 'Trà' && menu.find((m) => m.ten === p6.name)?.nhom === 'Trà sữa', js(menu.map((m) => m.nhom)));
  k('M3 món thuộc mã nhóm lạ (không có dòng nhóm) → nhom rỗng, KHÔNG lộ mã', menu.find((m) => m.ten === p8.name)?.nhom === '', js(menu.find((m) => m.ten === p8.name)));
  k('M4 `anh` = đường dẫn ảnh của docAnhMon cho món có ảnh; món chưa có ảnh = null (đúng null, không rỗng / undefined)',
    menu.find((m) => m.ten === p1.name)?.anh === `/api/pos/products/anh/${p1.id}/abc123def456` && menu.find((m) => m.ten === p2.name)?.anh === null, js(menu.slice(0, 2)));
  k('M5 BỎ topping — kể cả topping bán riêng (có giá bán riêng 15.000)', !ten.includes(p5.name) && !menu.some((m) => m.gia === 15000 || m.gia === 10000), js(ten));
  k('M6 BỎ món hết hàng (ẩn hẳn)', !ten.includes(p3.name), js(ten));
  k('M7 món chưa có giá (không bán được) không hiện', !ten.includes(p7.name));
  k('M8 thứ tự theo NHÓM như quầy (Nước ép → Trà → Trà sữa → mã lạ), trong nhóm theo sort_order',
    js(ten) === js([p2.name, p1.name, p4.name, p6.name, p8.name]), js(ten));
  await db.run("UPDATE pos_nhom_mon SET thu_tu = 10 WHERE ma = 'juice'");   // thứ tự do chủ quán xếp (thu_tu) NGƯỢC thứ tự tạo (id): Nước ép xuống sau Trà / Trà sữa
  const tenXep = ((await noiDung()).j.menu || []).map((m) => m.ten);
  await db.run("UPDATE pos_nhom_mon SET thu_tu = 1 WHERE ma = 'juice'");
  k('M8b chủ quán xếp lại thứ tự nhóm (thu_tu đảo so với id) → màn khách theo thu_tu: Trà → Trà sữa → Nước ép → mã lạ', js(tenXep) === js([p4.name, p6.name, p2.name, p1.name, p8.name]), js(tenXep));
  await db.run("UPDATE pos_nhom_mon SET ten = 'Nước ép tươi' WHERE ma = 'juice'");
  const nDoi = (await noiDung()).j.menu || [];
  k('M9 chủ quán đổi tên nhóm → màn khách theo tên MỚI ngay lượt sau', nDoi.find((m) => m.ten === p1.name)?.nhom === 'Nước ép tươi', js(nDoi.slice(0, 1)));
  await db.run("UPDATE pos_nhom_mon SET ten = 'Nước ép' WHERE ma = 'juice'");

  // K5 — luồng hợp lệ KHÔNG được bị chặn oan
  muc('K5. Luồng hợp lệ vẫn hiện');
  await hetLo(p3, null);
  const nLai = (await noiDung()).j.menu || [];
  k('K1 nhập hàng lại (lô còn hạn) → món hết hàng QUAY LẠI thực đơn ở lượt làm mới sau', nLai.some((m) => m.ten === p3.name), js(nLai.map((m) => m.ten)));
  await hetLo(p3, '2000-01-01T00:00:00');
  await db.run("UPDATE kho_san_pham SET kieu = 'pha_tai_cho', cho_ban_thieu = 1 WHERE pos_product_id = ?", [p8.id]);   // chỉ món pha tại chỗ mới có cờ này (kho/banHang.js tonMenu)
  await hetLo(p8, '2000-01-01T00:00:00');
  const nThieu = (await noiDung()).j.menu || [];
  k('K2 món bật "cho bán thiếu" (không quản kho) dù lô hết hạn vẫn HIỆN — chỉ ẩn món THẬT SỰ hết hàng', nThieu.some((m) => m.ten === p8.name), js(nThieu.map((m) => m.ten)));
  await hetLo(p8, null);
  await datCaiDat('flash_enabled', 'true'); await datCaiDat('flash_start', '00:00'); await datCaiDat('flash_end', '23:59');
  await datCaiDat('flash_percent', '20'); await datCaiDat('flash_product_keys', js([`${p3.sx_product_type}_${p3.sx_product_id}`, `${p1.sx_product_type}_${p1.sx_product_id}`]));
  const nGv = (await noiDung()).j;
  k('K3 Giờ vàng giữ NGUYÊN: vẫn kể đủ tên món trong chương trình (cả món đang hết hàng) — chỉ trang Thực đơn ẩn món hết',
    nGv.flash?.dang_chay === true && nGv.flash.phan_tram === 20 && nGv.flash.mon.includes(p3.name) && nGv.flash.mon.includes(p1.name), js(nGv.flash));
  await datCaiDat('flash_enabled', 'false');
  k('K4 các trường khác của /noi-dung giữ nguyên (trang · dia_chi_app · flash)', Array.isArray(nGv.trang) && typeof nGv.dia_chi_app === 'string' && !!nGv.flash, Object.keys(nGv).join(','));
  await db.run('ALTER TABLE pos_anh_mon RENAME TO pos_anh_mon_hong');
  const nHong = await noiDung();
  await db.run('ALTER TABLE pos_anh_mon_hong RENAME TO pos_anh_mon');
  k('A4a kho ảnh hỏng → menu VẪN trả (200), mọi món anh = null — không sập màn khách', nHong.status === 200 && (nHong.j.menu || []).length === 5 && nHong.j.menu.every((m) => m.anh === null), `HTTP ${nHong.status} ` + js((nHong.j.menu || []).slice(0, 1)));

  // ═════════════ A2–A4. Giao diện ═════════════
  muc('A2–A4. Giao diện (dựng chiaTrang.js + TrangRanh.jsx thật)');
  let cc = null, loiCc = '';
  try { cc = dungClient(path.join(MK, 'chiaTrang.js')); } catch (e) { loiCc = e.message.split('\n')[0]; }
  k('U0 dựng được chiaTrang.js (hàm thuần chia trang)', !!cc && typeof cc.dungDanhSach === 'function', loiCc);
  if (!cc) cc = { MON_MOI_TRANG: null, dungDanhSach: () => [] };   // không dựng được → các ca U dưới ĐỎ (không bị bỏ qua): SỐ CA gốc = SỐ CA bản vá (K3, tiền lệ thu_GIAODIEN4b)
  const mon = (n, nhom, anh = null) => Array.from({ length: n }, (_, i) => ({ ten: `${nhom} số ${i + 1}`, gia: 20000 + i * 1000, nhom, anh: i === 0 ? anh : null }));
  const cauHinh = { trang: [{ loai: 'menu', giay: 15, tieu_de: '', noi_dung: '' }], flash: { dang_chay: false }, dia_chi_app: '' };
  {
    const nd = { ...cauHinh, menu: [...mon(10, 'Nước ép', '/api/pos/products/anh/1/abc'), ...mon(3, 'Trà')] };
    const ds = cc.dungDanhSach(nd);
    k('U1 hằng số MỖI TRANG = 8 món (một chỗ có tên)', cc.MON_MOI_TRANG === 8, String(cc.MON_MOI_TRANG));
    k('U2 nhóm 10 món + nhóm 3 món → 3 trang: 8 + 2 (cùng nhóm Nước ép) rồi 3 (Trà) — mỗi trang một nhóm, tiêu đề = tên nhóm',
      ds.length === 3 && js(ds.map((t) => t.mon.length)) === '[8,2,3]' && js(ds.map((t) => t.nhom)) === js(['Nước ép', 'Nước ép', 'Trà']), js(ds.map((t) => [t.nhom, t.mon.length])));
    k('U3 đúng 8 món là ĐỦ một trang (không sinh trang trống) và 9 món → 2 trang', cc.dungDanhSach({ ...cauHinh, menu: mon(8, 'A') }).length === 1 && cc.dungDanhSach({ ...cauHinh, menu: mon(9, 'A') }).length === 2);
    const xen = cc.dungDanhSach({ ...cauHinh, menu: [mon(1, 'A')[0], mon(1, 'B')[0], { ...mon(2, 'A')[1] }] });
    k('U4 món cùng nhóm nằm xen kẽ → vẫn dồn về MỘT trang của nhóm đó (không trộn nhóm)', xen.length === 2 && xen[0].nhom === 'A' && xen[0].mon.length === 2 && xen[1].nhom === 'B', js(xen.map((t) => [t.nhom, t.mon.length])));
    k('U5 menu rỗng (hết hàng hết) → không có trang menu — bỏ qua như hôm nay', cc.dungDanhSach({ ...cauHinh, menu: [] }).length === 0);
    const khongNhom = cc.dungDanhSach({ ...cauHinh, menu: mon(2, '') });
    k('U6 nhóm rỗng → trang vẫn hiện (nhom rỗng)', khongNhom.length === 1 && khongNhom[0].nhom === '' && khongNhom[0].mon.length === 2);
    const nhieu = cc.dungDanhSach({ trang: [{ loai: 'chu', giay: 12, tieu_de: 'Chào', noi_dung: 'x' }, { loai: 'menu', giay: 20 }, { loai: 'flash', giay: 8 }, { loai: 'qr_app', giay: 10 }, { loai: 'chu', giay: 5, tieu_de: '', noi_dung: '' }],
      menu: mon(2, 'A'), flash: { dang_chay: false }, dia_chi_app: '' });
    k('U7 các loại trang khác giữ nguyên: Giờ vàng không chạy / chưa có địa chỉ App / chữ rỗng bị bỏ; số giây theo từng trang',
      js(nhieu.map((t) => t.loai)) === js(['chu', 'menu']) && nhieu[0].giay === 12 && nhieu[1].giay === 20, js(nhieu.map((t) => [t.loai, t.giay])));
    const day = cc.dungDanhSach({ trang: [{ loai: 'flash', giay: 8 }, { loai: 'qr_app', giay: 9 }], menu: [], flash: { dang_chay: true, phan_tram: 20, mon: ['x'], den: '' }, dia_chi_app: 'https://app.example' });
    k('U8 Giờ vàng đang chạy + có địa chỉ App → hai trang vẫn có, đúng thứ tự cài', js(day.map((t) => t.loai)) === js(['flash', 'qr_app']), js(day.map((t) => t.loai)));
  }
  let ve = null, loiVe = '';
  try {
    const tr = dungClient(path.join(MK, 'TrangRanh.jsx'), "import { renderToStaticMarkup as rts } from 'react-dom/server'; import { createElement as ce } from 'react'; import TR from "
      + js(path.join(MK, 'TrangRanh.jsx')) + "; export const ve = (p) => rts(ce(TR, p));");
    ve = tr.ve;
  } catch (e) { loiVe = e.message.split('\n')[0]; }
  k('U9 dựng được TrangRanh.jsx để vẽ thử', typeof ve === 'function', loiVe);
  if (typeof ve !== 'function') ve = () => '';   // như trên: các ca V ĐỎ, không biến mất
  {
    const nd = { ...cauHinh, menu: [...mon(10, 'Nước ép', '/api/pos/products/anh/1/abc'), ...mon(3, 'Trà')] };
    const h = ve({ nd });
    const dem = (re) => (h.match(re) || []).length;
    k('V1 trang đầu vẽ ĐÚNG 8 ô món (không phải 10, không phải danh sách chữ)', dem(/class="mk-mon"/g) === 8, `${dem(/class="mk-mon"/g)} ô`);
    k('V2 tiêu đề trang = tên nhóm "Nước ép" (không còn chữ cứng "Thực đơn" khi có tên nhóm)', /class="mk-to"[^>]*>Nước ép</.test(h) && !/>Thực đơn</.test(h), h.slice(0, 160));
    k('V3 ô có ảnh: <img> đúng đường dẫn, tải lười, vừa khung (object-fit trong CSS)', dem(/<img /g) === 1 && /<img[^>]*src="\/api\/pos\/products\/anh\/1\/abc"/.test(h) && /<img[^>]*loading="lazy"/.test(h), h.slice(0, 300));
    k('V4 ô chưa có ảnh: KHÔNG <img>, hiện CHỮ CÁI ĐẦU của tên món (7 ô) — không ô trống', dem(/class="mk-mon-chu"/g) === 7 && /class="mk-mon-chu"[^>]*>N</.test(h), `${dem(/class="mk-mon-chu"/g)} ô chữ`);
    const h5 = ve({ nd: { ...cauHinh, menu: [{ ten: 'đào tiên', gia: 1000, nhom: 'X', anh: null }, { ten: '  mơ', gia: 2000, nhom: 'X', anh: null }, { ten: 'Ép', gia: 3000, nhom: 'X', anh: null }] } });
    k('V4b chữ cái đầu: tên viết thường → VIẾT HOA có dấu ("đào" → Đ), bỏ khoảng trắng đầu ("  mơ" → M), tên đã hoa giữ nguyên', />Đ<\/span>/.test(h5) && />M<\/span>/.test(h5) && />É<\/span>/.test(h5), h5.slice(0, 200));
    k('V5 mỗi ô có tên + giá (8 tên, 8 giá định dạng vi-VN)', dem(/class="mk-mon-ten"/g) === 8 && dem(/class="mk-mon-gia"/g) === 8 && /20\.000đ/.test(h), h.slice(0, 120));
    k('V6 chân màn không còn mã nhóm / chữ "Hết hàng" / dòng danh sách cũ', !/nm_|juice|Hết hàng|mk-het|mk-menu/.test(h) && !/class="mk-mo"/.test(h));
    const h2 = ve({ nd: { ...nd, trang: [{ loai: 'menu', giay: 15 }], menu: mon(3, '') } });
    k('V7 nhóm rỗng → tiêu đề dự phòng "Thực đơn", vẫn 3 ô', /class="mk-to"[^>]*>Thực đơn</.test(h2) && (h2.match(/class="mk-mon"/g) || []).length === 3, h2.slice(0, 120));
    const h3 = ve({ nd: { ...cauHinh, menu: [] } });
    k('V8 không còn món nào → rơi về lời chào, không vỡ trang', /Xin chào quý khách/.test(h3) && !/mk-mon"/.test(h3), h3.slice(0, 100));
    const h4 = ve({ nd: { trang: [{ loai: 'chu', giay: 10, tieu_de: 'Chào mừng', noi_dung: 'Nước ép nguyên chất' }], menu: [] } });
    k('V9 trang chữ quán cài vẽ như cũ', /Chào mừng/.test(h4) && /Nước ép nguyên chất/.test(h4));
  }

  // ── Mã nguồn: các khoá tĩnh (bổ trợ — nhánh vẽ đã khoá ở trên) ──
  muc('A3. Mã nguồn / CSS');
  const tr = doc(path.join(MK, 'TrangRanh.jsx')), css = doc(path.join(MK, 'manKhach.css')), mc = doc(path.join(MK, 'ManChay.jsx'));
  k('S1 bỏ TEN_NHOM viết cứng (không còn juice / tea trong TrangRanh.jsx)', !/TEN_NHOM|\bjuice\b|\btea\b/.test(tr), '');
  k('S2 ảnh lỗi → chữ cái đầu: ô ảnh có onError đặt cờ hỏng (không vỡ trang)', /onError\s*=\s*\{[^}]*set\w+\(true\)/.test(tr) && /m\.anh\s*&&\s*!hong/.test(tr) && /loading="lazy"/.test(tr));
  const luat = css.split('\n').filter((d) => /\.mk-mon\b|\.mk-mon-|\.mk-luoi|\.mk-trang-menu/.test(d));
  k('S3 CSS lưới: ngang 4 cột × 2 hàng, dọc (portrait) 2 × 4; ảnh object-fit: cover; luật lưới có đủ dòng', /\.mk-luoi\s*\{[^}]*repeat\(4[^}]*repeat\(2/.test(css)
    && /@media \(orientation: portrait\)\s*\{\s*\.mk-luoi\s*\{[^}]*repeat\(2[^}]*repeat\(4/.test(css) && /\.mk-mon-anh img\s*\{[^}]*object-fit:\s*cover/.test(css) && luat.length >= 6, luat.length + ' dòng');
  k('S4 CSS ô món chỉ dùng biến màu quán — không mã hex mới', luat.length >= 6 && luat.every((d) => !/#[0-9a-fA-F]{3,8}\b/.test(d)) && /var\(--kem\)/.test(css) && /var\(--do\)/.test(css), luat.filter((d) => /#[0-9a-fA-F]{3,8}\b/.test(d)).join(' | ').slice(0, 160));
  const bieuThucKey = (tr.match(/<OMon key=\{(`[^`]*`)\}/) || [])[1] || '';
  k('S6 ô món theo ĐỊNH DANH món (tên + ảnh), KHÔNG kèm số thứ tự: cờ ảnh lỗi không kẹt khi danh sách làm mới / dồn món',
    /m\.ten/.test(bieuThucKey) && /m\.anh/.test(bieuThucKey) && !/\b(j|i|idx|index)\b/.test(bieuThucKey) && !/\.map\(\(m, \w+\) => <OMon/.test(tr), bieuThucKey);
  k('S7 khung đều: tên chiếm đúng 2 dòng (min-height 2.4em + line-clamp 2) và trang menu có lớp mk-trang-menu (tiêu đề màu vàng)',
    /\.mk-mon-ten\s*\{[^}]*min-height:\s*2\.4em[^}]*-webkit-line-clamp:\s*2\b/.test(css) && /mk-trang mk-trang-menu/.test(tr) && /\.mk-trang-menu \.mk-to\s*\{[^}]*var\(--vang\)/.test(css));
  k('S5 màn đang thu (ManChay.jsx) vẫn nhận <TrangRanh nd> như cũ và không đụng ghép máy / thu', /<TrangRanh nd=\{nd\} \/>/.test(mc) && /<ManThu thu=\{tt\.thu\}/.test(mc));

  sv.close();
  return ket();
}

function ket() {
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
