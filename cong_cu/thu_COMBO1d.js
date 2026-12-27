#!/usr/bin/env node
/**
 *  THỬ COMBO-1d — combo bán trên sàn: cài (công tắc + giá riêng từng sàn, PIN, nhật ký), bảng giá, ghi đơn, ✎ sửa giá cả combo, kho, hoá đơn, báo cáo kênh,
 *  Đối soát, huỷ; màn quầy (kenh.js, KhungCombo, GioKenh); mục "Bán trên sàn" (BanTrenSan.jsx, POST /kenh/ban-san). ĐỎ trên code gốc (đơn sàn từ chối mọi combo).
 *      node cong_cu/thu_COMBO1d.js [--goc <thư mục kho>]      --goc: chạy trên bản sao (viec/COMBO-1d/dot_bien.py)
 *  Khuôn thu_COMBO1b.js: libsql thật trên kho TẠM, express thật. Số mong đợi viết TAY — không gọi hàm của code.
 *  Món: A Trà 30.000 (cỡ L 35.000) · B Bánh 25.000 · C 40.000 · T topping 5.000 (của A) · M 20.000. Combo CB 50.000: ô Trà (A · đổi A L +5.000), ô Bánh (B · đổi C +3.000).
 *  GrabFood +25% · phí 25% · thuế 4,5%, tròn 1.000 (nửa lên): CB 62.500 → 63.000 · chênh 5.000 → 6.250 → 6.000 · 3.000 → 3.750 → 4.000 · topping 6.250 → 6.000 · M 25.000.
 *  Chia 63.000 theo giá lẻ quầy 30.000 : 25.000 → B ⌊63.000 × 25 ÷ 55⌋ = 28.636, A = 34.364.
 */
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { pathToFileURL } = require('url');
const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server'), SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_combo1d_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_combo1d_' + crypto.randomBytes(12).toString('hex');

let dat = 0, hong = 0;
const J = (x) => String(JSON.stringify(x));
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 420) : ''}`); } };
const bang = (ten, co, mong) => k(ten, J(co) === J(mong), `có ${J(co)} · mong ${J(mong)}`);
const muc = (t) => console.log('\n' + t);
const log0 = console.log, err0 = console.error, warn0 = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = log0; console.error = err0; console.warn = warn0; };
const nap = async (...p) => { try { return await import(pathToFileURL(path.join(SRC, ...p)).href); } catch (e) { return { loiNap: e.message }; } };
/** Dựng thành phần .jsx thật → { ve(props) }. */
function dung(...p) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = esbuild.buildSync({ stdin: { contents: `import C from ${J(path.join(SRC, ...p))}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
      export * from ${J(path.join(SRC, ...p))}; import * as TAT from ${J(path.join(SRC, ...p))};
      export const ve = (p) => renderToStaticMarkup(createElement(C, p)); export const veTp = (ten, p) => renderToStaticMarkup(createElement(TAT[ten], p));`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent', loader: { '.css': 'empty', '.png': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl', '.webp': 'dataurl' } });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', 'localStorage', kq.outputFiles[0].text)(mo, mo.exports, require, { getItem: () => null, setItem() {}, removeItem() {} });
  return mo.exports;
}
const chu = (h) => String(h).replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '|').replace(/\|+/g, '|');

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express')), jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken')), bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const { getNow, getToday, addDaysToDateString } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const [A, B, C, T, M] = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 5');
  for (const [p, g, ten] of [[A, 30000, 'Trà A'], [B, 25000, 'Bánh B'], [C, 40000, 'Bánh C'], [T, 5000, 'Topping T'], [M, 20000, 'Món M']]) {
    await db.run("UPDATE pos_products SET price = ?, name = ?, is_special_group = 0, category = 'tra', la_topping = 0, topping_cho_mon = NULL WHERE id = ?", [g, ten, p.id]);
  }
  await db.run("UPDATE pos_products SET category = 'topping', la_topping = 1 WHERE id = ?", [T.id]);
  await db.run('UPDATE pos_products SET topping_cho_mon = ? WHERE id = ?', [J([T.id]), A.id]);
  await db.run("INSERT OR REPLACE INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', 35000, 1.4)", [A.id]);
  await require(path.join(GOC, 'cong_cu', 'gia_lap', 'monThu')).dungMonThu(db);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/kenh', require(path.join(MAY_CHU, 'kenh', 'duong.js')));
  for (const r of ['orders', 'chuong-trinh', 'reports', 'backup']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/pos/hoa-don', require(path.join(MAY_CHU, 'routes', 'hoaDon.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();
  const mot = (sql, a = []) => db.queryOne(sql, a);
  const chuQ = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const PIN = '4829';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', ?)", [bcrypt.hashSync(PIN, 4), getNow()]);
  await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_thu', 'x', 'nv_thu', 'staff', 1)");
  const nv = await mot("SELECT id FROM pos_users WHERE username = 'nv_thu'");
  const the = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const goi = async (method, url, body, t = the(chuQ.id)) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? J(body) : undefined, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t } });
      let j = {}; try { j = await r.json(); } catch { /* không JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status} · ${r?.code || ''} · ${r?.error || ''}`;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: chạy hết mục`, false, e.stack?.split('\n').slice(0, 3).join(' | ')); } };

  // ── dữ liệu ──
  const themCombo = async (ma, ten, gia, o, them = {}) => {
    const f = { kieu: 'combo', kenh: 'quay', dang_bat: 1, cho_voucher: 0, tich_diem: 1, ...them };
    return Number((await db.run(`INSERT INTO pos_chuong_trinh (ma, ten, loai, kieu, kenh, dang_bat, cho_voucher, tich_diem, gia, o, mua_kem, bat_dau, ket_thuc, tao_luc)
      VALUES (?, ?, 'khac', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [ma, ten, f.kieu, f.kenh, f.dang_bat, f.cho_voucher, f.tich_diem, gia, J(o), J([M.id]), f.bat_dau || null, f.ket_thuc || null, getNow()])).lastInsertRowid);
  };
  const O = [{ ten: 'Trà', mac_dinh: { mon: A.id, co: null }, doi: [{ mon: A.id, co: 'lon', chenh: 5000 }] }, { ten: 'Bánh', mac_dinh: { mon: B.id, co: null }, doi: [{ mon: C.id, co: null, chenh: 3000 }] }];
  const CB = await themCombo('cb_1', 'Combo Sáng', 50000, O), CB2 = await themCombo('cb_2', 'Combo App', 60000, O, { kenh: 'app' });
  const CB_TAT = await themCombo('cb_3', 'Combo Tắt', 50000, O, { dang_bat: 0 }), CB_HET = await themCombo('cb_4', 'Combo Hết Hạn', 50000, O, { ket_thuc: addDaysToDateString(getToday(), -1) });
  await db.run("UPDATE pos_kenh SET bat = 1, cong_pn = 250, phi_pn = 250, thue_pn = 45 WHERE tien_to = 'GF'");
  await db.run("UPDATE pos_kenh SET bat = 1, cong_pn = 250, phi_pn = 230, thue_pn = 45 WHERE tien_to = 'SF'");
  const GF = await mot("SELECT * FROM pos_kenh WHERE tien_to = 'GF'"), SF = await mot("SELECT * FROM pos_kenh WHERE tien_to = 'SF'");
  const c = (o, p, co, tp) => ({ o, product_id: p.id, ...(co ? { co } : {}), ...(tp ? { topping: [{ product_id: T.id, so_phan: tp }] } : {}) });
  const MD = () => [c(0, A), c(1, B)];
  const cb = (id, chon, sl = 1, them = {}) => ({ combo_id: id, quantity: sl, chon, ...them });
  let soMa = 0;
  const ban = (items, them = {}, t) => goi('POST', '/kenh/don', { kenh_id: GF.id, ma_san: `CB-${++soMa}`, items, ma_gui: crypto.randomUUID(), ...them }, t);
  const dong = (id) => db.query('SELECT product_id, quantity, unit_price, total_price, gia_kenh, sua_gia_boi, combo_so, dong_cha_id, co_ma, tich_diem, notes FROM pos_order_items WHERE order_id = ? ORDER BY id', [id]);
  const dk = (id) => mot('SELECT tong_gia_kenh, giam_quan, phi, thue, du_kien_ve FROM pos_don_kenh WHERE order_id = ?', [id]);
  const demDon = async () => Number((await mot('SELECT COUNT(*) AS n FROM pos_orders')).n);
  const luuNhieu = (ds, them = {}, t) => goi('POST', '/kenh/ban-san', { ds, pin: PIN, ...them }, t);
  const luuSan = (loai, id, san, them, t) => luuNhieu([{ loai, id, san }], them, t);
  const caiCombo = (kenh, id, { pin, ...b }, them = {}, t) => luuSan('combo', id, [{ kenh_id: kenh.id, ban: true, gia: null, ...b }], pin ? { pin } : them, t);
  const bangSan = async (kenh) => (await goi('GET', '/kenh/tat-ca')).data.find((x) => x.id === kenh.id).bang_gia;

  muc('── A · Cài đặt: công tắc + giá riêng từng sàn ──');
  await chay('A', async () => {
    k('A1 bước 132: có bảng pos_combo_kenh, chưa dòng nào (mặc định KHÔNG bán); chạy lại không lỗi', Number((await mot('SELECT COUNT(*) AS n FROM pos_combo_kenh').catch(() => ({ n: -1 }))).n) === 0
      && await require(path.join(MAY_CHU, 'nang_cap', '132_combo_kenh.js')).chay(db, {}).then(() => true, () => false));
    const r0 = await ban([cb(CB, MD())]);
    k('A2 combo chưa bật ở sàn → 400 COMBO_KHONG_HOP_LE, không đơn nào', r0.status === 400 && r0.code === 'COMBO_KHONG_HOP_LE' && await demDon() === 0, moTa(r0));
    const nvThu = await caiCombo(GF, CB, {}, {}, the(nv.id));
    k('A3 nhân viên thường không cài được → 403 ngay ở cửa quyền (chưa hỏi PIN)', nvThu.status === 403 && /Chỉ chủ quán thêm \/ sửa kênh bán/.test(nvThu.error), moTa(nvThu));
    const saiPin = await caiCombo(GF, CB, { pin: '000000' });
    k('A4 sai PIN → từ chối, không ghi', saiPin.status >= 400 && Number((await mot('SELECT COUNT(*) AS n FROM pos_combo_kenh')).n) === 0, moTa(saiPin));
    for (const [ten, b] of [['giá 1đ (ít hơn số món)', { gia: 1 }], ['giá lẻ', { gia: 60000.5 }], ['giá chữ', { gia: '60000' }], ['giá quá 10 triệu', { gia: 10000001 }], ['thiếu giá', { gia: undefined }], ['ban không phải đúng / sai', { ban: 1 }], ['khoá lạ', { chuong_trinh_id: 99999 }]]) {
      const r = await caiCombo(GF, CB, b); k(`A5 ${ten} → 400 BAN_SAN_SAI`, r.status === 400 && r.code === 'BAN_SAN_SAI', moTa(r));
    }
    const r2 = await caiCombo(GF, CB, { gia: 2 }); k('A5b giá đúng bằng số món (2đ) → nhận (ngay trên ngưỡng)', r2.status === 200, moTa(r2));
    const ok = await caiCombo(GF, CB, {}), bgGF = await bangSan(GF);
    k('A6 bật bán, giá theo % → 200; combo ở bảng giá sàn: 63.000, quầy 50.000, chênh 6.000 / 4.000, giá lẻ sàn 38.000 + 31.000 = 69.000', ok.status === 200
      && J((bgGF.combo || []).filter((x) => x.id === CB).map((x) => [x.gia, x.gia_quay, x.gia_rieng, x.ban, x.o.map((o) => o.doi[0].chenh), x.gia_le])) === J([[63000, 50000, null, true, [6000, 4000], 69000]]), J(bgGF.combo));
    const nk = await db.query("SELECT khoa, cu, moi FROM pos_nhat_ky_cai_dat WHERE cua = 'kenh' AND khoa IN ('ban_san', 'gia_rieng') ORDER BY id").catch(() => []);
    k('A7 nhật ký Cài đặt ghi bật bán + giá riêng', nk.some((x) => x.khoa === 'ban_san') && nk.some((x) => x.khoa === 'gia_rieng'), J(nk));
    await caiCombo(SF, CB, { gia: 59000 });
    const quay = await goi('GET', '/kenh', null, the(nv.id));
    const gia = (kn) => (quay.data || []).find((x) => x.id === kn.id)?.bang_gia?.combo?.map((x) => [x.id, x.gia]);
    k('A8 quầy: mỗi sàn chỉ thấy combo bật ở CHÍNH sàn đó — Grab 63.000, Shopee giá riêng 59.000', J([gia(GF), gia(SF)]) === J([[[CB, 63000]], [[CB, 59000]]]), J([gia(GF), gia(SF)]));
    k('A9 thực đơn quầy (/chuong-trinh/dang-chay) giữ giá quầy 50.000', (await goi('GET', '/chuong-trinh/dang-chay')).combo?.find((x) => x.id === CB)?.gia === 50000);
  });

  muc('── B · Ghi đơn ──');
  let don1 = null;
  await chay('B', async () => {
    const r = await ban([cb(CB, MD(), 1, { note: 'ít đá' })]); don1 = r.order;
    k('B1 bán combo mặc định → 200', r.status === 200, moTa(r));
    const d = await dong(r.order.id);
    bang('B2 hai dòng món thật 34.364 + 28.636 = 63.000, cùng combo số 1, không tích điểm, không người sửa', d.map((x) => [x.product_id, x.unit_price, x.gia_kenh, x.combo_so, x.tich_diem, x.sua_gia_boi]), [[A.id, 34364, 34364, 1, 0, null], [B.id, 28636, 28636, 1, 0, null]]);
    bang('B3 phí 25% = 15.750 · thuế 4,5% = 2.835 · dự kiến về 44.415', Object.values(await dk(r.order.id)), [63000, 0, 15750, 2835, 44415]);
    const o = await mot('SELECT total, subtotal, san_tra, cash_amount, transfer_amount, balance_amount, payment_method, customer_phone FROM pos_orders WHERE id = ?', [r.order.id]);
    bang('B4 không vào két: tiền mặt / CK / ví = 0, sàn thu hộ = 63.000', [o.total, o.subtotal, o.san_tra, o.cash_amount, o.transfer_amount, o.balance_amount, o.payment_method, o.customer_phone], [63000, 63000, 63000, 0, 0, 0, 'san', null]);
    const s = await mot('SELECT combo_so, chuong_trinh_id, ten, so_luong, gia, chenh, tich_diem FROM pos_don_combo WHERE order_id = ?', [r.order.id]);
    bang('B5 sổ combo ghi giá BÁN THẬT 63.000 (không phải 50.000 của quầy)', s && Object.values(s), [1, CB, 'Combo Sáng', 1, 63000, 0, 0]);
    // 2 combo: A cỡ L (+6.000) kèm 2 phần topping, C (+4.000); thêm món lẻ M 25.000
    const r2 = await ban([cb(CB, [c(1, C), c(0, A, 'lon', 2)], 2), { product_id: M.id, quantity: 1 }], { giam_quan: 10000 });
    k('B6 combo ×2 đổi món + topping + món lẻ → 200', r2.status === 200, moTa(r2));
    const d2 = await dong(r2.order.id);
    bang('B7 A L 34.364 + 6.000 = 40.364 ×2 · topping 6.000 ×4 (gắn dòng cha) · C 28.636 + 4.000 = 32.636 ×2 · M 25.000 (dòng lẻ)', d2.map((x) => [x.product_id, x.co_ma, x.unit_price, x.quantity, x.combo_so, x.dong_cha_id != null]),
      [[A.id, 'lon', 40364, 2, 1, false], [T.id, null, 6000, 4, 1, true], [C.id, null, 32636, 2, 1, false], [M.id, null, 25000, 1, null, false]]);
    bang('B8 tổng 80.728 + 24.000 + 65.272 + 25.000 = 195.000; giảm quán 10.000; phí 48.750; thuế 8.775; về 127.475', Object.values(await dk(r2.order.id)), [195000, 10000, 48750, 8775, 127475]);
    bang('B9 sổ combo: 63.000 + chênh 10.000, ×2', Object.values(await mot('SELECT so_luong, gia, chenh FROM pos_don_combo WHERE order_id = ?', [r2.order.id])), [2, 63000, 10000]);
    const r3 = await ban([cb(CB, MD())], { kenh_id: SF.id });
    bang('B10 Shopee giá riêng 59.000 → B ⌊59.000 × 25/55⌋ = 26.818, A 32.182', (await dong(r3.order.id)).map((x) => x.unit_price), [32182, 26818]);
    const r4 = await ban([cb(CB, MD()), cb(CB, [c(0, A), c(1, C)])]);
    bang('B11 hai combo khác lựa chọn trong một đơn → số 1 và 2, tổng 63.000 + 67.000', [(await dong(r4.order.id)).map((x) => x.combo_so), (await dk(r4.order.id)).tong_gia_kenh], [[1, 1, 2, 2], 130000]);
  });

  muc('── C · Từ chối rõ, không bán lẻ ngầm ──');
  await chay('C', async () => {
    const truoc = await demDon();
    for (const [ten, id] of [['chưa bật ở sàn này', CB2], ['đang tắt', CB_TAT], ['hết hạn', CB_HET]]) {
      if (id !== CB2) await db.run('INSERT OR REPLACE INTO pos_combo_kenh (kenh_id, chuong_trinh_id, ban_san) VALUES (?, ?, 1)', [GF.id, id]);
      const r = await ban([cb(id, MD())]); k(`C1 combo ${ten} → COMBO_KHONG_HOP_LE`, r.status === 400 && r.code === 'COMBO_KHONG_HOP_LE' && /GrabFood/.test(r.error), moTa(r));
    }
    await db.run('INSERT OR REPLACE INTO pos_combo_kenh (kenh_id, chuong_trinh_id, ban_san) VALUES (?, ?, 1)', [SF.id, CB2]);
    k('C1b combo chỉ bật ở Shopee → Grab vẫn từ chối, thực đơn Grab không có', (await ban([cb(CB2, MD())])).code === 'COMBO_KHONG_HOP_LE'
      && !(await goi('GET', '/kenh')).data?.find((x) => x.id === GF.id)?.bang_gia?.combo?.some((x) => x.id === CB2));
    await db.run('INSERT OR REPLACE INTO pos_combo_kenh (kenh_id, chuong_trinh_id, ban_san) VALUES (?, ?, 0)', [GF.id, CB2]);
    k('C2 có dòng cài nhưng ban_san = 0 → vẫn từ chối', (await ban([cb(CB2, MD())])).code === 'COMBO_KHONG_HOP_LE');
    const r1 = await ban([cb(CB, [c(0, A)])]); k('C3 thiếu một ô → COMBO_THIEU_O', r1.code === 'COMBO_THIEU_O', moTa(r1));
    const r2 = await ban([cb(CB, [c(0, C), c(1, B)])]); k('C4 món không có trong ô → COMBO_MON_KHONG_DOI', r2.code === 'COMBO_MON_KHONG_DOI', moTa(r2));
    for (const [ten, them] of [['giá', { unit_price: 1 }], ['dấu nội bộ combo_gia', { combo_gia: 1 }], ['product_id', { product_id: M.id }], ['topping ở dòng combo', { topping: [] }]]) {
      const r = await ban([cb(CB, MD(), 1, them)]); k(`C5 dòng combo gửi kèm ${ten} → KENH_KHONG_NHAN`, r.code === 'KENH_KHONG_NHAN', moTa(r));
    }
    const r3 = await ban([{ product_id: M.id, quantity: 1, chon: MD() }]); k('C6 dòng món lẻ gửi `chon` → KENH_KHONG_NHAN', r3.code === 'KENH_KHONG_NHAN', moTa(r3));
    for (const sl of [0, 1.5, -1]) { const r = await ban([cb(CB, MD(), sl)]); k(`C7 số lượng combo ${sl} → SL_KHONG_HOP_LE`, r.code === 'SL_KHONG_HOP_LE', moTa(r)); }
    await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [B.id]);
    const r4 = await ban([cb(CB, [c(0, A), c(1, C)])]); k('C8 món mặc định ngừng bán → COMBO_MON_NGUNG', r4.code === 'COMBO_MON_NGUNG', moTa(r4));
    k('C8b bảng giá quầy: combo đó het_hang', (await goi('GET', '/kenh')).data?.find((x) => x.id === GF.id)?.bang_gia?.combo?.find((x) => x.id === CB)?.het_hang === true);
    await db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [B.id]);
    k('C9 mọi lần bị từ chối không để lại đơn nào', await demDon() === truoc, `${truoc} → ${await demDon()}`);
    await db.run('INSERT OR REPLACE INTO pos_combo_kenh (kenh_id, chuong_trinh_id, ban_san) VALUES (?, ?, 1)', [GF.id, CB2]);
    k('C10 (K5) combo cài "bán trên App" nhưng bật ở sàn → bán được: công tắc của sàn quyết', (await ban([cb(CB2, MD())])).status === 200);
  });

  muc('── D · ✎ sửa giá cả combo ──');
  let donSua = null;
  await chay('D', async () => {
    const r = await ban([cb(CB, [c(0, A, null, 1), c(1, C)], 2, { gia_sua: 55000 })], {}, the(nv.id)); donSua = r.order;
    k('D1 nhân viên sửa giá combo 67.000 → 55.000 → 200', r.status === 200, moTa(r));
    const d = await dong(r.order.id);
    bang('D2 chia 55.000 theo 30 : 25 = 30.000 + 25.000; giá sàn cũ giữ 34.364 / 32.636; topping 6.000 không đổi', d.map((x) => [x.unit_price, x.gia_kenh, x.sua_gia_boi]), [[30000, 34364, 'nv_thu'], [6000, 6000, null], [25000, 32636, 'nv_thu']]);
    bang('D3 tổng (55.000 + 6.000) × 2 = 122.000, phí 30.500, thuế 5.490', Object.values(await dk(r.order.id)), [122000, 0, 30500, 5490, 86010]);
    bang('D4 sổ combo ghi giá đã sửa 55.000, chênh 0 (Σ dòng món = 55.000)', Object.values(await mot('SELECT gia, chenh, thanh_phan FROM pos_don_combo WHERE order_id = ?', [r.order.id])).slice(0, 2), [55000, 0]);
    for (const [g, ma] of [[1, 'GIA_SUA_SAI'], [0, 'GIA_SUA_SAI'], [-5, 'GIA_SUA_SAI'], [1.5, 'GIA_SUA_SAI'], ['55000', 'GIA_SUA_SAI'], [10000001, 'GIA_SUA_SAI']]) { const x = await ban([cb(CB, MD(), 1, { gia_sua: g })]); k(`D5 giá sửa ${J(g)} → ${ma}`, x.status === 400 && x.code === ma, moTa(x)); }
    const r2 = await ban([cb(CB, MD()), cb(CB, MD(), 1, { gia_sua: 44000, note: 'km' })]);
    bang('D6 chỉ combo THỨ HAI sửa giá: 63.000 giữ nguyên, 44.000 = 24.000 + 20.000', (await dong(r2.order.id)).map((x) => [x.unit_price, x.sua_gia_boi]), [[34364, null], [28636, null], [24000, chuQ.username], [20000, chuQ.username]]);
  });

  muc('── E · Kho, hoá đơn, báo cáo, Đối soát, huỷ ──');
  await chay('E', async () => {
    // Cùng bộ món bán LẺ (A L + 2 phần T, C, ×2) phải trừ kho y như combo của D-F: so tổng từng nguyên liệu của phiếu bán
    const tru = (id) => db.query("SELECT COALESCE('n' || d.nguyen_lieu_id, 'l' || d.lo_id) AS x, ROUND(SUM(d.so_luong), 6) AS sl FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id WHERE p.don_hang_id = ? AND p.su_co = 'ban_hang' GROUP BY 1 ORDER BY 1", [id]);
    const cbk = await ban([cb(CB, [c(0, A, 'lon', 2), c(1, C)], 2)]);
    const lek = await ban([{ product_id: A.id, quantity: 2, co: 'lon', topping: [{ product_id: T.id, so_phan: 2 }] }, { product_id: C.id, quantity: 2 }]);
    const [x1, x2] = [await tru(cbk.order.id), await tru(lek.order.id)];
    k('E1 combo trừ kho đúng như bán lẻ cùng món, cỡ, topping, số lượng', x1.length > 0 && J(x1) === J(x2), `${J(x1)} · ${J(x2)}`);
    const hd = (await goi('GET', `/hoa-don/${donSua.id}`)).hoa_don;
    bang('E2 hoá đơn: MỘT dòng sửa giá cho cả combo 67.000 → 55.000 (nv_thu)', hd?.kenh?.dong_sua, [{ ten: 'Combo Sáng', gia_kenh: 67000, gia: 55000, nguoi: 'nv_thu' }]);
    const HD = await nap('utils', 'hoaDon.js');
    const to = HD.danhSachTo(hd, {}, { soTo: 2 });
    const mon = (t) => t.mon.map((m) => [m.ten, m.tien]);
    bang('E3 bill túi: combo một dòng 110.000đ, món bên trong không tiền, topping 12.000đ, KHÔNG dòng "không tích điểm"', mon(to[0]).map(([a, b]) => [a.trim(), b.replace(/\s/g, '')]), [['Combo Sáng', '110.000đ'], ['Trà A (M)', ''], ['+ Topping T', '12.000đ'], ['Bánh C', '']]);
    k('E4 luôn hai tờ: bill túi + bill nội bộ có dự kiến về', to.length === 2 && J(to[1].kenh?.noi_bo).includes('86.010'));
    const bc = await goi('GET', `/kenh/bao-cao?nhom=ngay&tu=${getToday()}&den=${getToday()}&kenh_id=${GF.id}`);
    const x = (bc.data || bc.dong || [])[0];
    k('E5 báo cáo kênh: sửa giá đếm theo COMBO — 2 dòng, chênh 2 × 12.000 + 19.000 = 43.000', J(x?.sua_gia) === J({ so_dong: 2, chenh: 43000 }), J(x || bc).slice(0, 300));
    const tay = await mot("SELECT SUM(o.total) AS t FROM pos_orders o JOIN pos_don_kenh d ON d.order_id = o.id WHERE d.kenh_id = ? AND o.status = 'completed'", [GF.id]);
    const tuDong = await mot("SELECT SUM(i.unit_price * i.quantity) AS t FROM pos_order_items i JOIN pos_don_kenh d ON d.order_id = i.order_id WHERE d.kenh_id = ?", [GF.id]);
    k('E6 Σ dòng món = Σ tổng đơn + giảm quán (10.000) = tổng của báo cáo', Number(tuDong.t) === Number(tay.t) + 10000 && Number(x?.tong) === Number(tay.t), J([tuDong, tay, x?.tong]));
    const lech = await db.query(`SELECT c.order_id, c.combo_so FROM pos_don_combo c WHERE (c.gia + c.chenh) <> (SELECT SUM(i.unit_price) FROM pos_order_items i WHERE i.order_id = c.order_id AND i.combo_so = c.combo_so AND i.dong_cha_id IS NULL)`);
    bang('E7 mọi combo: giá + chênh trong sổ = Σ dòng món chính, đúng từng đồng', lech, []);
    const h = await goi('PUT', `/orders/${don1.id}/cancel`, { ly_do_ma: 'san_huy' });
    const o = await mot('SELECT status FROM pos_orders WHERE id = ?', [don1.id]);
    k('E8 huỷ đơn sàn có combo (Sàn huỷ) → phiếu bán huỷ, hàng về kho; không dòng ví', o.status === 'cancelled' && (await mot("SELECT trang_thai AS t FROM kho_phieu WHERE don_hang_id = ? AND su_co = 'ban_hang'", [don1.id]))?.t === 'huy' && Number((await mot('SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE order_id = ?', [don1.id])).n) === 0, `${moTa(h)} | ${o.status}`);
    const src = fs.readFileSync(path.join(MAY_CHU, 'routes', 'backup.js'), 'utf8');
    k('E9 pos_combo_kenh + pos_mon_ngung_kenh có trong sao lưu VÀ trong danh sách không khôi phục đè', /name: 'pos_combo_kenh'/.test(src) && /'pos_gia_kenh', 'pos_combo_kenh', 'pos_mon_ngung_kenh', 'pos_don_kenh'/.test(src) && /name: 'pos_mon_ngung_kenh'/.test(src));
  });

  muc('── F · Màn quầy (số hiện = số máy chủ ghi) ──');
  await chay('F', async () => {
    const KN = await nap('pages', 'BanHang', 'kenh.js'), CM = await nap('pages', 'BanHang', 'combo.js');
    const kenh = (await goi('GET', '/kenh')).data.find((x) => x.id === GF.id), bg = kenh.bang_gia, ct = bg.combo.find((x) => x.id === CB);
    const tp = [{ product_id: T.id, name: 'Topping T', so_phan: 2 }];
    const d = { key: 1, combo_id: CB, combo: ct, product_name: ct.ten, quantity: 2, note: '', topping: [], chon: [{ ...CM.chonMonO(0, CM.luaChonO(ct.o[0])[1]), topping: tp }, CM.chonMonO(1, CM.luaChonO(ct.o[1])[1])] };
    bang('F1 dòng giỏ: 63.000 + 6.000 + 4.000 = 73.000 một combo; ×2 + topping 6.000 ×4 = 170.000', KN.dongKenh(bg, d), { gia: 73000, giaDung: 73000, tien: 170000 });
    k('F2 câu nền xanh', KN.cauComboKenh(bg, d) === '2 × (Combo 63.000đ + chênh 10.000đ + topping 12.000đ) → 170.000đ', KN.cauComboKenh(bg, d));
    const than = KN.thanDonKenh({ kenh, gio: [d], maSan: 'F-1', tenKhach: '', giamGo: '' });
    bang('F3 thân gửi: combo + lựa chọn, KHÔNG giá, KHÔNG chênh', than.items[0], { combo_id: CB, quantity: 2, note: null, chon: [{ o: 0, product_id: A.id, co: 'lon', topping: [{ product_id: T.id, so_phan: 2 }] }, { o: 1, product_id: C.id, co: null, topping: [] }] });
    const r = await goi('POST', '/kenh/don', { ...than, ma_gui: crypto.randomUUID() });
    k('F4 máy chủ ghi ĐÚNG số màn hiện (170.000)', r.status === 200 && (await dk(r.order.id)).tong_gia_kenh === 170000, moTa(r));
    const s = { ...d, gia_sua: 60000, sua_boi: 'x' };
    k('F5 đã sửa giá: 60.000 ×2 + 24.000 = 144.000; thân gửi gia_sua', KN.dongKenh(bg, s).tien === 144000 && KN.thanDonKenh({ kenh, gio: [s], maSan: 'F', tenKhach: '', giamGo: '' }).items[0].gia_sua === 60000);
    const HD = await nap('utils', 'hoaDon.js');
    const xem = KN.monXemTruoc(bg, [d, { key: 2, product_id: M.id, product_name: 'Món M', quantity: 1, topping: [] }]);
    const kn = { ten: 'GrabFood', o_so: 'GF 1', giam_quan: 0, tong_gia_kenh: 195000, phi_pn: 250, thue_pn: 45, phi: 1, thue: 1, du_kien_ve: 1, dong_sua: [] };
    const to = HD.danhSachTo({ don: {}, khach: {}, tien: { tong: 195000 }, thanh_toan: [], kenh: kn, ...xem }, {}, { soTo: 2 })[0].mon.map((m) => [m.ten, m.tien.replace(/\s/g, '')]);
    bang('F6 xem trước: combo 146.000đ một dòng, chênh ghi ở món, topping 24.000đ, món lẻ 25.000đ', to, [['Combo Sáng', '146.000đ'], [`${ct.o[0].doi[0].ten} (+6.000đ)`, ''], ['+ Topping T x2', '24.000đ'], ['Bánh C (+4.000đ)', ''], ['Món M', '25.000đ']]);
    const mat = { ...bg, combo: [] };
    k('F7 combo vừa bị tắt ở sàn: dòng không có giá, nút In khoá (kể cả đã sửa giá), xem trước không sập', KN.dongKenh(mat, d).gia === null && !KN.ghiDuocKenh(mat, [s], 'MA1', '') && KN.ghiDuocKenh(bg, [s], 'MA1', '') && !!KN.monXemTruoc(mat, [s]).combo);
    k('F8 gộp dòng: cùng lựa chọn cộng số lượng; dòng đã sửa giá KHÔNG gộp với dòng chưa sửa', CM.datCombo([d], { ...d, key: 9, quantity: 1 }).length === 1 && CM.datCombo([s], { ...d, key: 9 }).length === 2);
    k('F9 in bảng giá: chỉ combo đang bán + đang chạy, giá sàn', /Combo Sáng<\/td><td[^>]*>63\.000đ/.test(KN.bangGiaIn({ ...kenh, bang_gia: { ...bg, combo: [...bg.combo, { ...ct, ten: 'Combo Không Bán', ban: false }] } }, [])) && !/Không Bán/.test(KN.bangGiaIn({ ...kenh, bang_gia: { ...bg, combo: [{ ...ct, ten: 'Combo Không Bán', ban: false }] } }, [])));
    const K = dung('pages', 'BanHang', 'KhungCombo.jsx');
    const sp = [[A, 30000], [B, 25000], [C, 40000], [T, 5000], [M, 20000]].map(([p, g]) => ({ ...p, id: Number(p.id), price: g, stock_quantity: 50, la_topping: p === T, topping_cho_mon: p === A ? [T.id] : [] }));
    const ve = chu(K.ve({ combo: ct, sp, gio: [], khach: null, hang: null, giaMon: (p) => KN.giaMonKenh(bg, p.id), giaTopping: (t) => KN.giaTpKenh(bg, t.id), kenh: { bang: bg, ten: 'GrabFood' }, onLuu() {}, onXoa() {}, onMuaKem() {}, onDong() {} }));
    k('F10 khung chọn ở sàn: Combo 63.000đ → 63.000đ, chênh +6.000đ / +4.000đ, mua kèm giá GrabFood 25.000đ, không câu "Đang hỏi máy chủ"', ve.includes('Combo 63.000đ → 63.000đ') && ve.includes('+6.000đ') && ve.includes('+4.000đ') && ve.includes('giá GrabFood như món lẻ') && ve.includes('25.000đ') && !ve.includes('Đang hỏi'), ve);
    const Q = chu(K.ve({ combo: { ...ct, gia: 50000 }, sp, gio: [], khach: null, hang: null, giaMon: (p) => p.price, giaTopping: (t) => t.price, onLuu() {}, onXoa() {}, onMuaKem() {}, onDong() {} }));
    k('F11 (K5) khung chọn ở quầy vẫn hỏi máy chủ như cũ', Q.includes('Đang hỏi máy chủ giá') && Q.includes('giá thường như món lẻ'), Q.slice(0, 300));
    const BS = dung('pages', 'Kenh', 'BanTrenSan.jsx');
    const monMan = [[A, 30000, 'Trà A', [{ ma: 'thuong' }, { ma: 'lon' }]], [B, 25000, 'Bánh B'], [M, 0, 'Món M'], [T, 5000, 'Topping T']].map(([p, g, ten, co]) => ({ id: Number(p.id), name: ten, price: g, co, la_topping: p === T ? 1 : 0, gia_ban_rieng: null }));
    const dsKn = (await goi('GET', '/kenh/tat-ca')).data, dsM = KN.dsBanSan(dsKn, monMan);
    k('F12 danh sách: combo trước rồi món có giá (món chưa có giá, topping không bán riêng không hiện); đủ MỌI sàn, cả sàn đang tắt (chọn món, đặt giá trước rồi mới bật)', J(dsM.map((x) => x.khoa)) === J([CB, CB2, CB_TAT, CB_HET].map((x) => `combo:${x}`).concat([`mon:${A.id}`, `mon:${B.id}`]))
      && dsKn.length === 4 && dsM.every((x) => J(x.san.map((y) => y.kenh_id)) === J(dsKn.map((y) => y.id))), J(dsM.map((x) => x.khoa)));
    k('F12a món ở nhóm ẩn khỏi quầy không vào danh sách (màn Bán hàng cũng không có)', !KN.dsBanSan(dsKn, monMan.map((m) => ({ ...m, nhom_hien_quay: m.id === Number(B.id) ? 0 : 1 }))).some((x) => x.id === Number(B.id) && x.loai === 'mon'));
    const mA = dsM.find((x) => x.khoa === `mon:${A.id}`), mB = dsM.find((x) => x.khoa === `mon:${B.id}`), mCb = dsM.find((x) => x.khoa === `combo:${CB}`), o = (d, kenh2) => d.san.find((x) => x.kenh_id === kenh2.id);
    k('F12b số đang bán đúng máy chủ: combo Shopee giá riêng 59.000; món tick sẵn, giá tự tính 38.000', o(mCb, SF).ban === true && o(mCb, SF).gia_rieng === 59000 && mA.san.every((x) => x.ban && x.gia_rieng === null) && BS.dangGo(mA, o(mA, GF)).gia === 38000, J([mCb.san, mA.san]));
    const sa = { [mA.khoa]: { [GF.id]: { go: '41.000' }, [SF.id]: { ban: false } }, [mCb.khoa]: { [SF.id]: { go: '59.000' }, [GF.id]: { ban: o(mCb, GF).ban } } };
    k('F12c thân lưu: chỉ gửi món + sàn CÓ đổi (gõ lại đúng số cũ = không đổi), "41.000" → 41000', J(BS.thanLuu(dsM, sa)) === J({ ds: [{ loai: 'mon', id: Number(A.id), san: [{ kenh_id: GF.id, ban: true, gia: 41000 }, { kenh_id: SF.id, ban: false, gia: null }] }] }), J(BS.thanLuu(dsM, sa)));
    k('F12c2 gõ lại cùng số nhưng khác cách viết ("59000" thay "59.000") → không coi là đổi', J(BS.thanLuu(dsM, { [mCb.khoa]: { [SF.id]: { go: '59000' } } })) === J({ ds: [] }), J(BS.thanLuu(dsM, { [mCb.khoa]: { [SF.id]: { go: '59000' } } })));
    const dsNg = KN.dsBanSan(dsKn.map((x) => (x.id === GF.id ? { ...x, bang_gia: { ...x.bang_gia, ngung: [Number(A.id)] } } : x)), monMan).find((x) => x.khoa === mA.khoa);
    k('F12c3 món đã bỏ bán ở Grab → không tick ở Grab, vẫn tick ở Shopee', o(dsNg, GF).ban === false && o(dsNg, SF).ban === true, J(dsNg.san));
    k('F12d ô giá gõ sai → câu lỗi có tên món + sàn, không gửi gì', BS.thanLuu(dsM, { [mA.khoa]: { [GF.id]: { go: '41,5' } } }).loi?.startsWith('Trà A, GrabFood: Giá riêng là số đồng nguyên') && !BS.thanLuu(dsM, { [mA.khoa]: { [GF.id]: { go: '41,5' } } }).ds);
    const kG = dsKn.find((x) => x.id === GF.id);
    bang('F12d1 % đang gõ: chưa gõ = 25; "26,5" → 265; "4,55" / "101" / "" → sai; "100" → 1000', [undefined, '26,5', '4,55', '101', '', '100'].map((v) => BS.ptDang(kG, v).pn), [250, 265, null, null, null, 1000]);
    k('F12d2 đổi % → chỉ gửi sàn có đổi; gõ lại đúng số cũ = không đổi; gõ sai → câu lỗi có tên sàn', J(BS.kenhLuu(dsKn, { [GF.id]: '26,5', [SF.id]: '25' })) === J({ kenh: [{ id: GF.id, cong_pn: 265 }] }) && BS.kenhLuu(dsKn, { [SF.id]: '101' }).loi?.startsWith('ShopeeFood: phần trăm từ 0 tới 100'), J(BS.kenhLuu(dsKn, { [GF.id]: '26,5', [SF.id]: '25' })));
    bang('F12d3 đổi % (chưa lưu): món theo % đổi giá ngay 30.000 +30% → 39.000; món giá tự gõ 41.000 giữ nguyên; xoá trống → về theo %', [BS.dangGo(mA, o(mA, GF), {}, 300), BS.dangGo(mA, o(mA, GF), { go: '41.000' }, 300), BS.dangGo(mCb, o(mCb, SF), { go: '' }, 250)].map((x) => [x.gia, x.rieng]), [[39000, false], [41000, true], [63000, false]]);
    const chep = BS.chepSan(dsM, { [mA.khoa]: { [GF.id]: { go: '41.000' } }, [mB.khoa]: { [GF.id]: { ban: false } } }, GF.id, dsKn[2].id);
    k('F12d4 "Chọn món và giá giống GrabFood": chép tick + giá tự gõ ĐANG THẤY (cả phần chưa lưu), không đụng GrabFood', J([chep[mA.khoa][dsKn[2].id], chep[mB.khoa][dsKn[2].id]]) === J([{ ban: true, go: '41.000' }, { ban: false, go: '' }]) && chep[mA.khoa][GF.id]?.go === '41.000', J(chep));
    const nhom = KN.gomNhomSan([...dsM.filter((x) => x.loai === 'mon').map((x, i) => ({ ...x, nhom: { ma: `n${i}`, ten: `Nhóm ${i}`, tt: 9 - i } })), ...dsM.filter((x) => x.loai === 'combo')]);
    bang('F12d5 gom nhóm: Combo đứng đầu rồi theo thứ tự nhóm của quán', nhom.map((x) => [x.ten, x.mon.length]), [['Combo', 4], ['Nhóm 1', 1], ['Nhóm 0', 1]]);
    const xemBs = (them) => BS.ve({ kenh: dsKn, mon: monMan, duocSua: true, laChu: true, xemBaoCao: true, tai() {}, ...them }), v1 = xemBs();
    const cV = chu(v1).replace(/\|/g, '');
    k('F12e màn mở ra: bốn sàn, GrabFood đang bật, ba phần, đếm món đã chọn; chưa sửa gì thì không có thanh Lưu', cV.includes('GrabFoodđang bánShopeeFoodđang bán') && cV.includes('đang tắt') && cV.includes('GrabFood đang bật') && cV.includes('1. Món (') && cV.includes('2. Mức giá3. Báo cáo') && /role="switch" aria-checked="true"/.test(v1) && !cV.includes('Có thay đổi'), cV.slice(0, 700));
    k('F12e2 không có quyền xem báo cáo → không có phần 3', !xemBs({ xemBaoCao: false }).includes('3. Báo cáo'));
    const xemSan = (sua, pn) => (d) => BS.dangGo(d, o(d, GF), sua[d.khoa]?.[GF.id], pn), nMon = KN.gomNhomSan(dsM.filter((x) => x.loai === 'mon'));
    const vMon = (them) => BS.veTp('ChonMon', { nhom: nMon, xem: xemSan({ [mB.khoa]: { [GF.id]: { ban: false } } }, 250), mo: { [nMon[0].ma]: true }, setMo() {}, doi() {}, duocSua: true, ...them });
    k('F12g phần Món: nhóm mở ra có ô tick từng món, đếm đúng 1/2, món bỏ tick không đánh dấu', chu(vMon()).replace(/\|/g, '').includes('1/2 món') && (vMon().match(/type="checkbox"/g) || []).length === 3 && (vMon().match(/checked=""/g) || []).length === 1 && !vMon({ mo: {} }).includes('Trà A'), vMon());
    const vGia = (them) => BS.veTp('MucGia', { ten: 'GrabFood', ds: [mA, mB], xem: xemSan({ [mA.khoa]: { [GF.id]: { go: '41.000' } } }, 300), pt: { chu: '30', pn: 300 }, doiPt() {}, doi() {}, duocSua: true, ...them }), cG = chu(vGia()).replace(/\|/g, '');
    k('F12g2 phần Mức giá: MÓN NÀO cũng có ô giá gõ được — tự gõ 41.000 (có nút trả về), theo % 25.000 +30% → 33.000 (có sẵn số, không phải ô trống)', (vGia().match(/inputMode="numeric"/g) || []).length === 2 && vGia().includes('value="41.000"') && vGia().includes('value="33.000"') && cG.includes('giá tự gõ · cỡ thường') && (cG.match(/Trả về giá nhân 30%/g) || []).length === 1 && cG.includes('quầy 25.000đ · nhân 30%'), vGia());
    k('F12h không có quyền: ô, nút, công tắc khoá hết', (vMon({ duocSua: false }).match(/disabled=""/g) || []).length === 3 && (vGia({ duocSua: false }).match(/disabled=""/g) || []).length === 5 && !vGia({ duocSua: false }).includes('Trả về') && /class="ban-san-gat"[^>]*disabled=""/.test(xemBs({ duocSua: false })) && xemBs({ duocSua: false }).includes('Chủ quán mới đổi được'));
    k('F12i mọi sàn đang tắt → vẫn vào chọn món được, công tắc ở nấc tắt', /aria-checked="false"/.test(xemBs({ kenh: dsKn.map((x) => ({ ...x, bat: 0 })) })) && xemBs({ kenh: dsKn.map((x) => ({ ...x, bat: 0 })) }).includes('Bật là hiện ở màn Bán hàng ngay'));
    const BC = dung('pages', 'Kenh', 'BaoCaoSan.jsx');
    bang('F14 kỳ báo cáo: hôm nay · tuần này · tuần trước (lùi 7 ngày, vắt năm) · tháng này', ['ngay', 'tuan', 'tuan_truoc', 'thang'].map((x) => BC.thamSoKy(x, '2027-01-03')), [['ngay', '2027-01-03'], ['tuan', '2027-01-03'], ['tuan', '2026-12-27'], ['thang', '2027-01-03']].map(([n, d]) => ({ nhom: n, tu: d, den: d })));
    const dBc = { so_don: 23, so_huy: 1, tong_gia_kenh: 1610000, giam_quan: 40000, phi: 402500, thue: 72450, du_kien_ve: 1095050 };
    k('F14b số hiện đúng số máy chủ (không tự cộng trừ); không giảm giá thì không có dòng giảm', chu(BC.veTp('SoSan', { d: { ...dBc, du_kien_ve: 7 } })).replace(/\|/g, '') === 'Số đơn23 (huỷ 1)Tổng bán theo giá sàn1.610.000đGiảm quán chịu−40.000đPhí sàn−402.500đThuế sàn trừ−72.450đDự kiến sàn trả về7đ' && !BC.veTp('SoSan', { d: { ...dBc, giam_quan: 0 } }).includes('Giảm quán'), chu(BC.veTp('SoSan', { d: dBc })));
    bang('F14c câu khớp / lệch', [{ chua_ghi: true }, { da_chuyen: 1095050, lech: 0 }, { da_chuyen: 1000000, lech: -95050 }, { da_chuyen: 1100000, lech: 4950 }].map(BC.cauLech), ['Chưa ghi số sàn chuyển.', 'Đã ghi 1.095.050đ. Khớp, không lệch đồng nào.', 'Đã ghi 1.000.000đ. Lệch thiếu 95.050đ.', 'Đã ghi 1.100.000đ. Lệch thừa 4.950đ.']);
    const doc = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');
    k('F12k một chỗ sửa: chỉ BanTrenSan.jsx gọi cửa lưu giá sàn; trang chứa nó không gửi % / bật tắt của sàn có sẵn', ['pages/Kho/SanPham.jsx', 'pages/CaiDat/ChuongTrinh.jsx', 'pages/Kenh/CaiDatKenh.jsx'].every((f) => !/luuBanSan|gia-rieng|giaRieng\(/.test(doc(...f.split('/')))) && (doc('pages', 'Kenh', 'BanTrenSan.jsx').match(/luuBanSan\(/g) || []).length === 1
      && /\.\.\.\(form\.id \? \{\} : \{ cong_pn: raPn\(form\.cong\) \}\)/.test(doc('pages', 'Kenh', 'CaiDatKenh.jsx')) && (doc('pages', 'Kenh', 'CaiDatKenh.jsx').match(/cong_pn/g) || []).length === 1 && (doc('pages', 'Kenh', 'CaiDatKenh.jsx').match(/\bbat:/g) || []).length === 1);
    let lechTt = 0; const tinhMc = require(path.join(MAY_CHU, 'kenh', 'tinh.js'));
    for (let g = 1; g <= 60000; g += 7) for (const pn of [0, 45, 230, 250, 335]) if (KN.giaSanTuTinh(g, pn) !== tinhMc.giaKenh(g, pn)) lechTt++;
    k('F12f giá tự tính hiện ở form = giá máy chủ trên 42.860 bộ số; chưa có giá → không hiện số', lechTt === 0 && KN.giaSanTuTinh('', 250) === null && KN.giaSanTuTinh(0, 250) === null, `lệch ${lechTt}`);
    const src = fs.readFileSync(path.join(SRC, 'pages', 'BanHang', 'BanHangMoi.jsx'), 'utf8');
    k('F13 màn Bán hàng: lưới combo lấy theo sàn đang chọn, khung chọn nhận bảng giá sàn', /const comboHien = kenh \? bang\.combo \|\| \[\] : dsCombo;/.test(src) && /kenh=\{kenh \? \{ bang, ten: kenh\.ten \} : null\}/.test(src) && !/dsCombo\.map/.test(src));
  });

  muc('── H · Món: tick bán / không bán từng sàn, một lần lưu ──');
  await chay('H', async () => {
    const san = async (loai, id) => (await goi('GET', '/kenh/tat-ca')).data.filter((x) => x.bat).map(({ id: kid, bang_gia: b }) => (loai === 'combo' ? [kid, b.combo.find((c) => c.id === id).ban, b.combo.find((c) => c.id === id).gia_rieng] : [kid, !b.ngung.includes(id), b.rieng[id] ?? null]));
    const g0 = GF.id, s0 = SF.id, CBM = await themCombo('cb_moi', 'Combo Mới', 60000, O);
    bang('H1 món chưa cài gì: bán mọi sàn đang bật, giá tự tính (dữ liệu cũ không đổi); combo mới thì chưa bán', [await san('mon', A.id), await san('combo', CBM)], [[[g0, true, null], [s0, true, null]], [[g0, false, null], [s0, false, null]]]);
    const luu = await luuSan('mon', A.id, [{ kenh_id: g0, ban: false, gia: 41000 }, { kenh_id: s0, ban: true, gia: 45000 }]);
    bang('H2 một lần lưu cho cả hai sàn: Grab bỏ tick (giữ giá riêng đã gõ), Shopee giá 45.000', [luu.status, await san('mon', A.id)], [200, [[g0, false, 41000], [s0, true, 45000]]]);
    const nkM = await db.query("SELECT khoa, cu, moi FROM pos_nhat_ky_cai_dat WHERE cua = 'kenh' ORDER BY id DESC LIMIT 3").catch(() => []);
    k('H2b nhật ký ghi bỏ bán + giá riêng', nkM.some((x) => x.khoa === 'ban_san') && nkM.filter((x) => x.khoa === 'gia_rieng').length === 2, J(nkM));
    const truoc = await demDon(), r1 = await ban([{ product_id: A.id, quantity: 1 }]), rL = await ban([{ product_id: A.id, quantity: 1, co: 'lon' }]);
    k('H3 bán món đã bỏ tick (cả cỡ lớn) → 400 MON_KHONG_BAN_KENH, không đơn nào', [r1, rL].every((r) => r.status === 400 && r.code === 'MON_KHONG_BAN_KENH') && await demDon() === truoc, moTa(r1) + ' | ' + moTa(rL));
    const r2 = await ban([{ product_id: A.id, quantity: 2 }], { kenh_id: SF.id });
    k('H4 sàn kia vẫn bán, đúng giá riêng 45.000 × 2', r2.status === 200 && (await dk(r2.order.id)).tong_gia_kenh === 90000, moTa(r2));
    const bg = await bangSan(GF), bs = await bangSan(SF);
    k('H5 bảng giá Grab bỏ món đó (cả cỡ lớn), ghi vào `ngung`; Shopee còn đủ', bg.mon[A.id] === undefined && bg.co[`${A.id}:lon`] === undefined && J(bg.ngung) === J([A.id]) && bs.mon[A.id] === 45000 && bs.co[`${A.id}:lon`] === 44000 && !bs.ngung.length, J([bg.ngung, bs.mon[A.id], bs.co]));
    const r3 = await ban([cb(CB, MD())]);
    k('H6 combo có món đó vẫn bán ở Grab (công tắc của combo quyết), giá và giá lẻ như trước', r3.status === 200 && (await dk(r3.order.id)).tong_gia_kenh === bg.combo.find((x) => x.id === CB).gia && bg.combo.find((x) => x.id === CB).gia_le === 41000 + 31000, moTa(r3) + J(bg.combo.map((x) => x.gia_le)));
    const q = await goi('POST', '/orders/tinh-thu', { items: [{ product_id: A.id, quantity: 1 }] });
    k('H7 bán tại quầy không đụng: vẫn 30.000đ', q.status === 200 && q.total === 30000, moTa(q) + q.total);
    const mo = await luuSan('mon', A.id, [{ kenh_id: g0, ban: true, gia: null }]);
    k('H8 tick lại, xoá ô giá → về giá tự tính 38.000; sàn không gửi giữ nguyên 45.000', mo.status === 200 && J(await san('mon', A.id)) === J([[g0, true, null], [s0, true, 45000]]) && (await bangSan(GF)).mon[A.id] === 38000, moTa(mo));
    const D1 = { kenh_id: g0, ban: true, gia: null };
    for (const [ten, ds] of [['loại lạ', [{ loai: 'goi', id: A.id, san: [D1] }]], ['loại __proto__', [{ loai: '__proto__', id: A.id, san: [D1] }]], ['món không có', [{ loai: 'mon', id: 999999, san: [D1] }]], ['mã món là chữ', [{ loai: 'mon', id: String(A.id), san: [D1] }]],
      ['combo không có', [{ loai: 'combo', id: 999999, san: [D1] }]], ['danh sách rỗng', []], ['món không sàn', [{ loai: 'mon', id: A.id, san: [] }]], ['sàn lạ', [{ loai: 'mon', id: A.id, san: [{ ...D1, kenh_id: 999 }] }]],
      ['một sàn hai lần', [{ loai: 'mon', id: A.id, san: [D1, { ...D1, ban: false }] }]], ['một món hai lần', [{ loai: 'mon', id: A.id, san: [D1] }, { loai: 'mon', id: A.id, san: [D1] }]], ['giá 0', [{ loai: 'mon', id: A.id, san: [{ ...D1, gia: 0 }] }]]]) {
      const r = await luuNhieu(ds); k(`H9 ${ten} → 400 BAN_SAN_SAI`, r.status === 400 && r.code === 'BAN_SAN_SAI', moTa(r));
    }
    const nua = await luuNhieu([{ loai: 'mon', id: B.id, san: [{ kenh_id: g0, ban: false, gia: null }] }, { loai: 'mon', id: A.id, san: [{ ...D1, gia: 0 }] }]);
    k('H9b món thứ hai sai → không ghi cả món thứ nhất', nua.status === 400 && (await san('mon', B.id))[0][1] === true, moTa(nua));
    const nkT = Number((await mot("SELECT COALESCE(MAX(id), 0) AS n FROM pos_nhat_ky_cai_dat")).n);
    const nhieu = await luuNhieu([{ loai: 'mon', id: B.id, san: [{ kenh_id: g0, ban: false, gia: null }] }, { loai: 'mon', id: C.id, san: [{ kenh_id: g0, ban: true, gia: 52000 }] }, { loai: 'combo', id: CBM, san: [{ kenh_id: s0, ban: true, gia: null }] }]);
    const nkS = await db.query('SELECT * FROM pos_nhat_ky_cai_dat WHERE id > ? ORDER BY id', [nkT]);
    k('H11 ba món / combo, MỘT lần lưu, MỘT PIN: ghi đủ cả ba', nhieu.status === 200 && J([(await san('mon', B.id))[0], (await san('mon', C.id))[0], (await san('combo', CBM))[1]]) === J([[g0, false, null], [g0, true, 52000], [s0, true, null]]), moTa(nhieu));
    k('H11b nhật ký: đúng ba dòng, mỗi món một dòng, có tên sàn + tên món', nkS.length === 3 && ['GrabFood › Bánh B', 'GrabFood › Bánh C', 'ShopeeFood › Combo Mới'].every((x) => J(nkS).includes(x)), J(nkS).slice(0, 500));
    await luuNhieu([{ loai: 'mon', id: B.id, san: [D1] }, { loai: 'mon', id: C.id, san: [D1] }, { loai: 'combo', id: CBM, san: [{ kenh_id: s0, ban: false, gia: null }] }]);
    const nvP = await luuSan('mon', A.id, [{ kenh_id: g0, ban: false, gia: null }], {}, the(nv.id)), pin = await luuSan('mon', A.id, [{ kenh_id: g0, ban: false, gia: null }], { pin: '000000' });
    // bảng điều khiển sàn (chủ quán 27.12 20:40): % + bật / tắt đi cùng lần lưu món
    const dKe = async (id) => { const x = await mot('SELECT ten, tien_to, mau, bat, cong_pn, phi_pn, thue_pn, thu_tu FROM pos_kenh WHERE id = ?', [id]); return { ...x }; };
    const BE = Number((await mot("SELECT id FROM pos_kenh WHERE bat = 0 ORDER BY id LIMIT 1")).id), beCu = await dKe(BE), gfCu = await dKe(g0);
    const nkB = Number((await mot('SELECT COALESCE(MAX(id), 0) AS n FROM pos_nhat_ky_cai_dat')).n);
    const batBe = await luuNhieu([{ loai: 'mon', id: B.id, san: [{ kenh_id: BE, ban: false, gia: null }] }], { kenh: [{ id: BE, bat: 1, cong_pn: 300 }] });
    k('H12 bật sàn đang tắt + % 30 + món, MỘT lần lưu: đúng hai cột đổi, tên / phí / thuế giữ nguyên; món A bán ngay giá 39.000', batBe.status === 200 && J(await dKe(BE)) === J({ ...beCu, bat: 1, cong_pn: 300 }) && (await bangSan({ id: BE })).mon[A.id] === 39000 && (await bangSan({ id: BE })).ngung.includes(B.id) && J(await dKe(g0)) === J(gfCu), moTa(batBe) + J(await dKe(BE)));
    const nkBe = await db.query('SELECT khoa, cu, moi FROM pos_nhat_ky_cai_dat WHERE id > ? ORDER BY id', [nkB]);
    k('H12b nhật ký: bật, % và món bỏ bán — ba dòng', J(nkBe.map((x) => x.khoa).sort()) === J(['ban_san', 'bat', 'cong_pn']), J(nkBe));
    const chiPt = await luuNhieu([], { kenh: [{ id: BE, cong_pn: 0 }] }), tat = await luuNhieu([], { kenh: [{ id: BE, bat: 0 }] });
    k('H12c chỉ đổi % (về 0 — số 0 vẫn ghi) rồi chỉ tắt: không cần kèm món; tắt giữ nguyên % và món đã chọn', chiPt.status === 200 && tat.status === 200 && J(await dKe(BE)) === J({ ...beCu, bat: 0, cong_pn: 0 }) && (await goi('GET', '/kenh/tat-ca')).data.find((x) => x.id === BE).bang_gia.ngung.includes(B.id), J(await dKe(BE)));
    for (const [ten, kenh2] of [['% âm', [{ id: g0, cong_pn: -1 }]], ['% quá 100', [{ id: g0, cong_pn: 1001 }]], ['% lẻ', [{ id: g0, cong_pn: 25.5 }]], ['% là chữ', [{ id: g0, cong_pn: '250' }]], ['bật = 2', [{ id: g0, bat: 2 }]], ['sàn lạ', [{ id: 999, bat: 1 }]],
      ['sàn hai lần', [{ id: g0, bat: 1 }, { id: g0, bat: 0 }]], ['khoá lạ (phí)', [{ id: g0, bat: 1, phi_pn: 0 }]], ['không có gì để đổi', [{ id: g0 }]], ['không phải danh sách', { id: g0, bat: 0 }]]) {
      const x = await luuNhieu([{ loai: 'mon', id: A.id, san: [{ kenh_id: g0, ban: false, gia: null }] }], { kenh: kenh2 });
      k(`H13 phần sàn sai (${ten}) → 400, không ghi cả món đi kèm`, x.status === 400 && x.code === 'BAN_SAN_SAI' && (await san('mon', A.id))[0][1] === true && J(await dKe(g0)) === J(gfCu), moTa(x));
    }
    const bien = await luuNhieu([], { kenh: [{ id: BE, cong_pn: 1000 }] }); k('H13b đúng 100% → nhận', bien.status === 200 && Number((await dKe(BE)).cong_pn) === 1000, moTa(bien));
    const nvK = await luuNhieu([], { kenh: [{ id: g0, bat: 0 }] }, the(nv.id)), pinK = await luuNhieu([], { kenh: [{ id: g0, bat: 0 }], pin: '000000' });
    k('H14 nhân viên / sai PIN không đổi được sàn', nvK.status === 403 && pinK.status >= 400 && J(await dKe(g0)) === J(gfCu), moTa(nvK) + moTa(pinK));
    k('H10 nhân viên không sửa được (403); sai PIN không ghi', nvP.status === 403 && pin.status >= 400 && (await san('mon', A.id))[0][1] === true, moTa(nvP) + moTa(pin));
  });

  muc('── G · Đối chiếu công thức viết riêng (số nguyên lớn, không số thực) ──');
  await chay('G', async () => {
    const tinh = require(path.join(MAY_CHU, 'kenh', 'tinh.js')), combo = require(path.join(MAY_CHU, 'utils', 'combo.js'));
    let hat = 20261227; const nn = (a, b) => { hat = (hat * 1103515245 + 12345) % 2147483648; return a + (hat % (b - a + 1)); };
    const lamTron = (g, pn) => { const t = BigInt(g) * BigInt(1000 + pn); return Number((t + 500000n) / 1000000n) * 1000; };   // tròn 1.000, nửa lên
    let sai = 0; const N = 200000;
    for (let i = 0; i < N; i++) {
      const n = nn(1, 8), pn = nn(0, 1000), gia = nn(n, 1000000), le = Array.from({ length: n }, () => nn(1, 400) * 500), chenh = nn(0, 60) * 500;
      const rieng = i % 3 ? null : nn(n, 1000000);
      const x = tinh.comboGiaKenh({ gia, o: [{ doi: [{ chenh }] }] }, rieng, pn);
      const mong = rieng ?? lamTron(gia, pn);
      if (x.gia !== mong || x.o[0].doi[0].chenh !== lamTron(chenh, pn)) { sai++; continue; }
      const phan = combo.chiaGiaCombo(x.gia, le), tong = le.reduce((a, b) => a + BigInt(b), 0n);
      const day = le.map((v) => Number(BigInt(mong) * BigInt(v) / tong)); day[le.indexOf(Math.max(...le))] += mong - day.reduce((a, b) => a + b, 0);
      if (J(phan) !== J(day) || phan.reduce((a, b) => a + b, 0) !== mong) sai++;
    }
    k(`G1 ${N.toLocaleString('vi-VN')} bộ số ngẫu nhiên: giá sàn, chênh, chia vào món — sai 0`, sai === 0, `sai ${sai}`);
  });

  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  sv.close();
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.log('✗ bài sập:', e.stack); process.exit(2); });
