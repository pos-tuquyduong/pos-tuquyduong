#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════════
 *  THỬ COMBO-1a — chương trình kiểu Combo ở MÁY CHỦ: Cài đặt nhận kiểu combo, tính tiền trong ĐÚNG đường tạo đơn (chia giá combo vào từng món),
 *  hạng / Giờ vàng / đợt / mã / voucher / điểm, giữ hàng của phiên, bản chụp phiên, kho, hoá đơn, Đối soát, sao lưu, đơn sàn.
 * ════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_COMBO1a.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/COMBO-1/dot_bien.py).
 *
 *  Khuôn thu_CT1b.js: database.js thật + libsql thật trên kho TẠM, SX giả. Mã ca = viec/COMBO-1/ke_hoach.md mục 6 (+ duyệt 26.12 trong phieu.md).
 *  Số tay ghi thẳng trong tên ca — KHÔNG chép công thức máy chủ (KHUON_LOI bổ sung 11.11).
 *  Món: A Trà 30.000 (cỡ L 35.000) · B Bánh 25.000 · C 40.000 (đổi cho ô Bánh +3.000) · T topping 5.000 (của A) · M mua kèm 20.000
 *       D1 D2 D3 10.000 · G 12.000 (làm sẵn, kho còn 1) · Z 1.000.000.
 *  CB1 "Combo Trà Bánh" 50.000: ô Trà (A · đổi A cỡ L +5.000) + ô Bánh (B · đổi C +3.000), mua kèm M, hạng Vàng 5 % (hạng thường Vàng 10 %),
 *  bật cả ba công tắc. Chia giá: 50.000 × 30.000 / 55.000 = 27.272,7 → 27.272 · 50.000 × 25.000 / 55.000 = 22.727,2 → 22.727 · dư 1 vào ô đắt nhất
 *  → A 27.273 + B 22.727.
 * ════════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const KHO_GOC = path.join(MAY_CHU, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_combo1a_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = 'thu_combo1a_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_combo1a_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x));
const doc = (...p) => { try { return fs.readFileSync(path.join(KHO_GOC, ...p), 'utf8'); } catch { return ''; } };
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), crypto.randomBytes(64)]);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();

  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia,
    callSxApi: async (url, ...a) => { if (/products-with-stock/.test(url)) throw new Error('SX giả: menu lấy từ POS'); return sxGia(url, ...a); } };

  const { getNow, addDaysToDateString } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 5');
  const [A, B, C, T, M] = sp;
  for (const [p, g] of [[A, 30000], [B, 25000], [C, 40000], [T, 5000], [M, 20000]]) {
    await db.run("UPDATE pos_products SET price = ?, is_special_group = 0, category = 'tra', la_topping = 0, topping_cho_mon = NULL WHERE id = ?", [g, p.id]);
  }
  await db.run("UPDATE pos_products SET category = 'topping', la_topping = 1 WHERE id = ?", [T.id]);
  await db.run('UPDATE pos_products SET topping_cho_mon = ? WHERE id = ?', [J([T.id]), A.id]);
  await db.run("INSERT OR REPLACE INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', 35000, 1.4)", [A.id]);
  const themMon = async (ma, ten, gia) => {
    const id = Number((await db.run("INSERT INTO pos_products (code, name, category, price, is_active, la_topping, created_at) VALUES (?, ?, 'tra', ?, 1, 0, '2026-01-01T00:00:00')",
      [ma, ten, gia])).lastInsertRowid);
    return db.queryOne('SELECT * FROM pos_products WHERE id = ?', [id]);
  };
  const D1 = await themMon('cb_d1', 'Món D1', 10000), D2 = await themMon('cb_d2', 'Món D2', 10000), D3 = await themMon('cb_d3', 'Món D3', 10000);
  const Z = await themMon('cb_z', 'Món Z', 1000000);
  await require('./gia_lap/monThu').dungMonThu(db);
  // G: làm sẵn, kho CHỈ 1 phần (C9 hai quầy cùng giữ) — cùng đường pha chế thật như monThu, số phần riêng.
  const G = await themMon('cb_g', 'Bánh G', 12000);
  {
    const duLieu = require(path.join(MAY_CHU, 'kho', 'duLieu.js'));
    const luc = getNow();
    const tx = await db.beginTransaction();
    try {
      const nl = await tx.queryOne("SELECT id FROM kho_nguyen_lieu WHERE ten_chuan = 'nl thử'");
      await duLieu.luuSanPham(tx, G.id, 'lam_san', null, [{ nguyen_lieu_id: Number(nl.id), luong: 0.001 }], luc);
      const kq = await duLieu.taoPhieuXuat(tx, { mon: [{ san_pham_id: G.id, so_phan: 1 }], nguoi: 'thu', tuDuyet: true, luc, lucLam: luc });
      if (kq.loi) throw new Error(J(kq.loi));
      await tx.commit();
    } catch (e) { await tx.rollback(); throw e; }
  }

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'products', 'flash', 'chuong-trinh', 'thanh-toan', 'damages', 'signup-codes', 'wallets']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const giuCho = require(path.join(MAY_CHU, 'utils', 'giuCho.js'));
  const orders = require(path.join(MAY_CHU, 'routes', 'orders.js'));
  const vc = require(path.join(MAY_CHU, 'utils', 'voucherCode.js'));
  noiLai();
  const HOM_NAY = getNow().slice(0, 10);
  const HOM_QUA = addDaysToDateString(HOM_NAY, -1);

  const mot = async (sql, a = []) => db.queryOne(sql, a);
  const q = (sql, a) => db.query(sql, a);
  const so = async (sql, a = []) => { try { return Number(Object.values((await mot(sql, a)) || { x: NaN })[0]); } catch { return NaN; } };
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const THE_CHU = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const goi = async (method, url, body, the = THE_CHU, tho = null) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: tho || (body ? JSON.stringify(body) : undefined),
        headers: { 'Content-Type': tho ? 'image/png' : 'application/json', ...(the ? { Authorization: 'Bearer ' + the } : {}) } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return Array.isArray(j) ? { data: j, status: r.status } : { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const thu = async (f) => { imLang(); try { return await f(); } catch (e) { return { loi: e.message }; } finally { noiLai(); } };
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 10000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['thanh_toan_payos_bat_buoc', '0']]) await datCaiDat(key, v);

  const mon = (p, sl = 1, co, tp) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl, ...(co ? { co } : {}),
    ...(tp ? { topping: tp.map(([t, n]) => ({ product_id: t.id, so_phan: n })) } : {}) });
  const c = (o, p, co, tp) => ({ o, product_id: p.id, ...(co ? { co } : {}), ...(tp ? { topping: tp.map(([t, n]) => ({ product_id: t.id, so_phan: n })) } : {}) });
  const cb = (id, chon, sl = 1, them = {}) => ({ combo_id: id, quantity: sl, chon, ...them });
  const MD = () => [c(0, A), c(1, B)];   // CB1 mặc định
  let soSdt = 0;
  const sdtMoi = () => '0937' + String(700000 + (++soSdt));
  const khach = async () => { const s = sdtMoi(); await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?)', [s, 'Khách CB ' + s]); return s; };
  const VANG = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, goi)
    VALUES ('Vàng thử CB', 100000, 10, 10, 97, 1, json_array(json_object('so_thang', 3, 'gia', 100000, 'bat', json('true'))))`)).lastInsertRowid);
  const khachVang = async () => {
    const s = await khach();
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Vàng thử CB', 100000, NULL, '2026-01-01T00:00:00', '2099-12-31T23:59:59')`, [s, VANG]);
    return s;
  };
  const tinh = (body) => goi('POST', '/pos/orders/tinh-thu', body);
  const ban = async (items, body = {}) => {
    const than = { customer_name: 'Khách COMBO-1a', items, payment_method: 'cash', ...body };
    const t = await tinh(than);
    return goi('POST', '/pos/orders', { ...than, cash_amount: t.total ?? 0 });
  };
  // POST thật với số tiền TAY (không hỏi tinh-thu) — ca "bị chặn" so đúng mã lỗi, không bị lệch tiền che.
  const banTay = (items, tien, body = {}) => goi('POST', '/pos/orders', { customer_name: 'Khách COMBO-1a', items, payment_method: 'cash', cash_amount: tien, ...body });
  const dongDon = (o) => (o?.id ? thu(() => q('SELECT * FROM pos_order_items WHERE order_id = ? ORDER BY id', [o.id])) : []);
  const giaDong = async (r) => { const d = await dongDon(r?.order); return Array.isArray(d) ? d.map((x) => x.unit_price) : d; };
  const taoCt = async (than) => {
    const r = await goi('POST', '/pos/chuong-trinh', { ...than, dang_bat: false });
    const id = r.chuong_trinh?.id;
    if (!id) return { id: null, r };
    const a = await goi('PUT', `/pos/chuong-trinh/${id}/anh`, null, THE_CHU, PNG);
    const b = than.dang_bat === false ? r : await goi('PUT', `/pos/chuong-trinh/${id}`, { dang_bat: true });
    return { id, r, a, b };
  };
  const O1 = () => [{ ten: 'Trà', mac_dinh: { mon: A.id, co: null }, doi: [{ mon: A.id, co: 'lon', chenh: 5000 }] },
    { ten: 'Bánh', mac_dinh: { mon: B.id, co: null }, doi: [{ mon: C.id, co: null, chenh: 3000 }] }];
  const COMBO = (them = {}) => ({ ten: 'Combo Trà Bánh', kieu: 'combo', kenh: 'quay', gia: 50000, o: O1(), mua_kem: [M.id], cong_hang: true, hang_pt: { [VANG]: 5 },
    tich_diem: true, cho_voucher: true, khong_thoi_han: true, ...them });

  // ════════════════════════════════════════════════════════════════════════
  muc('C16 / K7 — Cài đặt nhận kiểu combo (kiểm khi lưu)');
  let CB1 = null, CBOFF = null, CB3 = null, CBAPP = null, CBCA = null, CBHET = null, CBTAT = null, CB9 = null, CB28 = null;
  await chay('C16', async () => {
    const t1 = await taoCt(COMBO());
    CB1 = t1.id;
    k('C16a lưu combo hợp lệ (2 ô, mua kèm, 3 công tắc) → 200; trả gia 50.000, gia_le 55.000, o 2 ô, mua_kem [M]', t1.r.status === 200 && t1.b?.status === 200
      && t1.b?.chuong_trinh?.gia === 50000 && t1.b?.chuong_trinh?.gia_le === 55000 && t1.b?.chuong_trinh?.o?.length === 2 && J(t1.b?.chuong_trinh?.mua_kem) === J([M.id]),
    `${moTa(t1.r)} · ${J(t1.b?.chuong_trinh || t1.b).slice(0, 200)}`);
    CBOFF = (await taoCt(COMBO({ ten: 'Combo tắt công tắc', cong_hang: false, tich_diem: false, cho_voucher: false }))).id;
    CB3 = (await taoCt({ ...COMBO({ ten: 'Combo ba ô', gia: 20000, mua_kem: [] }), o: [D1, D2, D3].map((p, i) => ({ ten: 'Ô ' + i, mac_dinh: { mon: p.id, co: null }, doi: [] })) })).id;
    CBAPP = (await taoCt(COMBO({ ten: 'Combo chỉ App', kenh: 'app' }))).id;
    CBCA = (await taoCt(COMBO({ ten: 'Combo cả hai', kenh: 'ca_hai' }))).id;
    CBHET = (await taoCt(COMBO({ ten: 'Combo hết hạn', khong_thoi_han: false, bat_dau: addDaysToDateString(HOM_NAY, -5), ket_thuc: HOM_QUA }))).id;
    CBTAT = (await taoCt(COMBO({ ten: 'Combo đang tắt', dang_bat: false }))).id;
    CB9 = (await taoCt({ ...COMBO({ ten: 'Combo G', gia: 10000, mua_kem: [] }), o: [{ ten: 'Bánh G', mac_dinh: { mon: G.id, co: null }, doi: [] }] })).id;
    CB28 = (await taoCt({ ...COMBO({ ten: 'Combo lệch giá', gia: 3, mua_kem: [] }),
      o: [{ ten: 'Z', mac_dinh: { mon: Z.id, co: null }, doi: [] }, { ten: 'D1', mac_dinh: { mon: D1.id, co: null }, doi: [] }] })).id;
    k('C16b các combo thử đều lưu được', [CBOFF, CB3, CBAPP, CBCA, CBHET, CBTAT, CB9, CB28].every(Boolean), J([CBOFF, CB3, CBAPP, CBCA, CBHET, CBTAT, CB9, CB28]));
    const sai = async (ten, than) => {
      const r = await goi('POST', '/pos/chuong-trinh', { ...COMBO({ ten }), ...than, dang_bat: false });
      return r.status === 400 && r.code === 'CHUONG_TRINH_SAI' ? null : `${ten}: ${moTa(r)}`;
    };
    const ds = [await sai('giá < số ô', { gia: 1 }), await sai('chênh âm', { o: [O1()[0], { ...O1()[1], doi: [{ mon: C.id, co: null, chenh: -1000 }] }] }),
      await sai('món không có', { o: [O1()[0], { ten: 'X', mac_dinh: { mon: 99999999, co: null }, doi: [] }] }),
      await sai('cỡ không có', { o: [O1()[0], { ten: 'X', mac_dinh: { mon: B.id, co: 'lon' }, doi: [] }] }),
      await sai('ô rỗng', { o: [] }), await sai('topping làm ô', { o: [O1()[0], { ten: 'X', mac_dinh: { mon: T.id, co: null }, doi: [] }] }),
      await sai('mua kèm không có', { mua_kem: [99999999] }), await sai('thiếu giá', { gia: null })].filter(Boolean);
    k('C16c cấu hình sai → 400 CHUONG_TRINH_SAI: giá < số ô · chênh âm · món / cỡ không có · ô rỗng · topping làm ô · mua kèm không có · thiếu giá', ds.length === 0, ds.join(' | '));
    const bat = await goi('POST', '/pos/chuong-trinh', { ...COMBO({ ten: 'Bật khi chưa ảnh' }), dang_bat: true });
    k('C16d bật combo khi chưa có ảnh → 400 CT_THIEU_ANH (luật ảnh có sẵn)', bat.status === 400 && bat.code === 'CT_THIEU_ANH', moTa(bat));
    const n = await goi('POST', '/pos/chuong-trinh', { ten: 'Người thử K7', loai: 'khac', giam_pt: 10, dang_bat: false });
    k('K7 kiểu người lưu như cũ (thân không có gia / o) → 200, gia null, o [] , mua_kem []', n.status === 200 && n.chuong_trinh?.kieu === 'nguoi'
      && n.chuong_trinh?.gia === null && J(n.chuong_trinh?.o) === '[]' && J(n.chuong_trinh?.mua_kem) === '[]', `${moTa(n)} · ${J(n.chuong_trinh).slice(0, 160)}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('NT1 — tiền (số tính tay)');
  await chay('C1', async () => {
    const r = await ban([cb(CB1, MD())]);
    k('C1a CB1 mặc định: tổng 50.000; dòng A 27.273 + B 22.727 (dư 1 vào ô đắt nhất)', r.status === 200 && r.order?.total === 50000
      && J(await giaDong(r)) === J([27273, 22727]), `${moTa(r)} · ${r.order?.total} · ${J(await giaDong(r))}`);
    const r3 = await ban([cb(CB3, [c(0, D1), c(1, D2), c(2, D3)])]);
    k('C1b ba ô 10.000 giá 20.000: 6.666 mỗi ô, dư 2 vào ô ĐỨNG TRƯỚC (bằng nhau) → 6.668 / 6.666 / 6.666, tổng 20.000', r3.order?.total === 20000
      && J(await giaDong(r3)) === J([6668, 6666, 6666]), `${moTa(r3)} · ${J(await giaDong(r3))}`);
    const d = await dongDon(r.order);
    k('C1c mọi dòng món combo mang combo_so = 1 (dòng thật, không dòng 0đ)', Array.isArray(d) && d.length === 2 && d.every((x) => x.combo_so === 1 && x.unit_price > 0), J(d));
  });
  await chay('C2', async () => {
    const r = await ban([cb(CB1, [c(0, A, 'lon'), c(1, B)])]);
    k('C2a đổi Trà → Trà L +5.000: dòng A = 27.273 + 5.000 = 32.273; dòng B 22.727 không đổi; tổng 55.000', r.order?.total === 55000
      && J(await giaDong(r)) === J([32273, 22727]), `${moTa(r)} · ${J(await giaDong(r))}`);
    const r2 = await ban([cb(CB1, [c(0, A, 'lon'), c(1, C)])]);
    k('C2b đổi cả hai (+5.000 · Bánh → C +3.000): 32.273 + 25.727 = 58.000', r2.order?.total === 58000 && J(await giaDong(r2)) === J([32273, 25727]), `${moTa(r2)} · ${J(await giaDong(r2))}`);
  });
  await chay('C3', async () => {
    const r = await ban([cb(CB1, [c(0, A, null, [[T, 2]]), c(1, B)])]);
    const d = await dongDon(r.order);
    k('C3a topping T 2 phần trên ly Trà trong combo: dòng topping 5.000 × 2 = 10.000 (giá topping thường), combo_so 1; tổng 60.000', r.order?.total === 60000
      && Array.isArray(d) && d.some((x) => x.product_id === T.id && x.unit_price === 5000 && x.quantity === 2 && x.combo_so === 1 && x.dong_cha_id === d[0].id),
    `${moTa(r)} · ${J(d)}`);
    const r2 = await ban([cb(CB1, [c(0, A, null, [[T, 1]]), c(1, B)], 2)]);
    k('C3b hai combo, topping 1 phần / ly: A 27.273 × 2 + B 22.727 × 2 + T 5.000 × 2 = 110.000', r2.order?.total === 110000, `${moTa(r2)} · ${r2.order?.total}`);
  });
  await chay('C4', async () => {
    const r = await ban([cb(CB1, MD()), mon(M)]);
    k('C4a mua kèm M giá lẻ 20.000 (dòng thường, không combo_so): tổng 70.000', r.order?.total === 70000
      && (await dongDon(r.order)).some?.((x) => x.product_id === M.id && x.combo_so == null && x.unit_price === 20000), `${moTa(r)} · ${r.order?.total}`);
    const gv = Number(new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(11, 13));
    for (const [key, v] of [['flash_enabled', 'true'], ['flash_start', `${String(gv).padStart(2, '0')}:00`], ['flash_end', `${String((gv + 2) % 24).padStart(2, '0')}:00`],
      ['flash_percent', 20], ['flash_product_keys', J([A, M].map((p) => `${p.sx_product_type}_${p.sx_product_id}`))]]) await datCaiDat(key, v);
    const g1 = await tinh({ items: [cb(CB1, MD()), mon(M)] });
    const g2 = await tinh({ items: [cb(CB1, MD()), mon(M)], customer_phone: await khachVang() });
    const g3 = await tinh({ items: [mon(A)] });
    await datCaiDat('flash_enabled', 'false');
    k('C4b Giờ vàng 20 % cho A và M: mua kèm M 16.000, món A trong combo KHÔNG Giờ vàng → 50.000 + 16.000 = 66.000', g1.total === 66000, `${moTa(g1)} · ${g1.total}`);
    k('C4c cùng giỏ, khách Vàng: đơn dính Giờ vàng → tắt hạng CẢ đơn (cả combo) → vẫn 66.000', g2.total === 66000, `${moTa(g2)} · ${g2.total}`);
    k('C4d đối chứng: A lẻ trong Giờ vàng 20 % → 24.000', g3.total === 24000, `${moTa(g3)} · ${g3.total}`);
  });
  await chay('C5', async () => {
    const r = await ban([cb(CB1, MD()), mon(M)], { customer_phone: await khachVang() });
    k('C5a hạng Vàng, combo bật "cộng giảm hạng" 5 %: A 27.273 − 1.364 = 25.909 · B 22.727 − 1.136 = 21.591 · M hạng thường 10 % 18.000 → 65.500',
      r.order?.total === 65500, `${moTa(r)} · ${r.order?.total} · ${J(await dongDon(r.order))}`);
    const r2 = await ban([cb(CBOFF, MD()), mon(M)], { customer_phone: await khachVang() });
    k('C5b combo TẮT công tắc hạng (vẫn lưu 5 %): món combo 0 %, M 10 % → 50.000 + 18.000 = 68.000', r2.order?.total === 68000, `${moTa(r2)} · ${r2.order?.total}`);
  });
  await chay('C7', async () => {
    const s1 = await khach(), s2 = await khach();
    const r = await ban([cb(CB1, MD()), mon(M)], { customer_phone: s1 });
    const r2 = await ban([cb(CBOFF, MD()), mon(M)], { customer_phone: s2 });
    const hd = async (x) => so('SELECT tien_hang_diem FROM pos_orders WHERE id = ?', [x.order?.id ?? -1]);
    const diem = async (x) => so("SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ? AND type = 'earn'", [x.order?.id ?? -1]);
    k('C7a combo bật tích điểm: tiền hàng tính điểm 70.000 (gồm combo) → 7 điểm', await hd(r) === 70000 && await diem(r) === 7, `${moTa(r)} · ${await hd(r)} · ${await diem(r)}`);
    k('C7b combo TẮT tích điểm: chỉ M 20.000 → 2 điểm; món combo tich_diem 0', await hd(r2) === 20000 && await diem(r2) === 2
      && (await dongDon(r2.order)).filter?.((x) => x.combo_so === 1).every((x) => Number(x.tich_diem) === 0), `${moTa(r2)} · ${await hd(r2)} · ${await diem(r2)}`);
  });
  await chay('C8', async () => {
    const than = [cb(CB1, [{ ...c(0, A, 'lon'), chenh: 0, unit_price: 1, gia: 1 }, { ...c(1, B), unit_price: 1 }], 1, { unit_price: 1000, gia: 1000, total_price: 1000, chenh: 0 })];
    const t = await tinh({ items: than });
    const r = await banTay(than, 55000);
    k('C8 máy chủ KHÔNG tin số màn hình (unit_price / gia / chenh sai trong dòng combo + chon) → tính thử 55.000, đơn 55.000', t.total === 55000 && r.status === 200
      && r.order?.total === 55000, `${moTa(t)} ${t.total} · ${moTa(r)} ${r.order?.total}`);
  });
  await chay('C9', async () => {
    const p1 = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [cb(CB9, [c(0, G)])] } }, chu.username));
    const p2 = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [cb(CB9, [c(0, G)])] } }, chu.username));
    k('C9 hai quầy cùng giữ combo có Bánh G (kho còn 1): phiên 1 giữ (10.000), phiên 2 → 400 HET_HANG', p1?.status === 200 && p1.body?.phien?.tong === 10000
      && p2?.status === 400 && p2.body?.code === 'HET_HANG', `${J(p1).slice(0, 120)} · ${J(p2).slice(0, 160)}`);
    if (p1?.body?.phien) await db.run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy' WHERE id = ?", [p1.body.phien.id]);
  });
  await chay('C10', async () => {
    const p = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [cb(CB1, MD())] } }, chu.username));
    const chup = p?.body?.phien ? await so("SELECT json_extract(combo_chup, '$[0].gia') FROM pos_phien_thanh_toan WHERE id = ?", [p.body.phien.id]) : NaN;
    await goi('PUT', `/pos/chuong-trinh/${CB1}`, { gia: 60000 });
    const ch = p?.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p.body.phien.id]), 'tien_mat',
      { khachDua: 50000, nguoi: chu.username })) : { loi: 'không phiên' };
    const sau = await tinh({ items: [cb(CB1, MD())] });
    await goi('PUT', `/pos/chuong-trinh/${CB1}`, { gia: 50000 });
    k('C10a phiên chụp combo lúc tạo (combo_chup giá 50.000); chủ quán đổi 50.000 → 60.000 lúc phiên chờ → chốt vẫn 50.000 theo bản chụp', chup === 50000
      && ch?.body?.order?.total === 50000, `${chup} · ${J(ch).slice(0, 200)}`);
    k('C10b đối chứng: giỏ mới sau khi đổi giá → 60.000', sau.total === 60000, `${moTa(sau)} · ${sau.total}`);
  });
  await chay('C27', async () => {
    const items = [cb(CB1, [c(0, A, 'lon', [[T, 1]]), c(1, C)]), mon(M)];
    const t = await tinh({ items });
    const p = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items } }, chu.username));
    const ch = p?.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p.body.phien.id]), 'tien_mat',
      { khachDua: 100000, nguoi: chu.username })) : { loi: 'không phiên' };
    const tong = await so('SELECT total FROM pos_orders WHERE id = ?', [ch?.body?.order?.id ?? -1]);
    k('C27 cùng giỏ (combo đổi 2 ô + topping + mua kèm): tính thử = phiên = đơn ghi = 58.000 + 5.000 + 20.000 = 83.000', t.total === 83000
      && p?.body?.phien?.tong === 83000 && tong === 83000, `${t.total} · ${p?.body?.phien?.tong} · ${tong}`);
  });
  await chay('C23-C25', async () => {
    const sV = await khachVang();
    const tV = await db.beginTransaction();
    let maV = null;
    try { maV = (await vc.phatVoucher(tV, { ten: 'CB ví 5k', kieu: 'tien', gia_tri: 5000, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null, han_ngay: 30,
      chinh_chu: 0, id: null }, sV, 'tay', {})).code; await tV.commit(); } catch (e) { await tV.rollback(); maV = 'lỗi ' + e.message; }
    const r = await ban([cb(CB1, MD()), mon(M)], { customer_phone: sV, vouchers: [maV] });
    k('C23 tổ hợp: Vàng + combo hạng 5 % + M + voucher tiền 5.000 → 65.500 − 5.000 = 60.500; % combo trên món combo, % thường trên M', r.order?.total === 60500
      && J((await dongDon(r.order)).map?.((x) => x.tier_unit_price)) === J([25909, 21591, 18000]), `${moTa(r)} · ${r.order?.total} · ${J(await dongDon(r.order))}`);
    const dot = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, he_so_diem, tao_luc) VALUES ('Đợt CB 20', ?, ?, 'ca_hai', 1, NULL, ?)",
      [HOM_NAY, HOM_NAY, getNow()])).lastInsertRowid);
    for (const p of [A, M]) await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, 20, 0)', [dot, p.id]);
    const d24 = await tinh({ items: [cb(CB1, MD()), mon(M)] });
    await db.run('DELETE FROM pos_dot_giam_mon WHERE dot_id = ?', [dot]);
    await db.run('DELETE FROM pos_dot_giam WHERE id = ?', [dot]);
    k('C24 đợt giảm 20 % cho A và M: món A trong combo KHÔNG lấy đợt, mua kèm M 16.000 → 66.000', d24.total === 66000, `${moTa(d24)} · ${d24.total}`);
    const dd = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, he_so_diem, tao_luc) VALUES ('Nhân điểm CB', ?, ?, 'ca_hai', 1, 2, ?)",
      [HOM_NAY, HOM_NAY, getNow()])).lastInsertRowid);
    await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, 0, 1)', [dd, A.id]);
    const r25 = await ban([cb(CB1, MD()), mon(M)], { customer_phone: await khach() });
    const r25b = await ban([cb(CBOFF, MD()), mon(M)], { customer_phone: await khach() });
    await db.run('DELETE FROM pos_dot_giam_mon WHERE dot_id = ?', [dd]);
    await db.run('DELETE FROM pos_dot_giam WHERE id = ?', [dd]);
    const hd = async (x) => so('SELECT tien_hang_diem FROM pos_orders WHERE id = ?', [x.order?.id ?? -1]);
    k('C25a đợt nhân điểm ×2 cho A, combo bật điểm: 27.273 × 2 + 22.727 + 20.000 = 97.273', await hd(r25) === 97273, `${moTa(r25)} · ${await hd(r25)}`);
    k('C25b cùng đợt, combo TẮT điểm: món combo vẫn 0 (không ×2 lên) → chỉ M 20.000', await hd(r25b) === 20000, `${moTa(r25b)} · ${await hd(r25b)}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('Q6 (duyệt 26.12 — 4c) — mã / voucher trên đơn có combo');
  await chay('C21-C22', async () => {
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, usage_limit, used_count, is_active) VALUES ('CBT5', 'fixed', 5000, 50000, 0, 0, 1)");
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('CBPT10', 'percent', 10, 0, 0, 1)");
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, discount_scope, usage_limit, used_count, is_active) VALUES ('CBMON', 'fixed', 3000, 'item', 0, 0, 1)");
    const r = await ban([cb(CB1, MD())], { discount_code: 'CBT5' });
    k('C21a mã TIỀN cả đơn 5.000 (tối thiểu 50.000 — tính cả combo) + combo bật voucher → 45.000, mã tiêu', r.order?.total === 45000
      && await so("SELECT used_count FROM pos_discount_codes WHERE code = 'CBT5'") === 1, `${moTa(r)} · ${r.order?.total}`);
    const pt = await banTay([cb(CB1, MD())], 45000, { discount_code: 'CBPT10' });
    const mon1 = await banTay([cb(CB1, MD())], 47000, { discount_code: 'CBMON' });
    const tat = await banTay([cb(CBOFF, MD())], 45000, { discount_code: 'CBT5' });
    k('C21b mã % → POST 400 COMBO_CHI_VOUCHER_TIEN, lời nói rõ vì sao + làm gì ("voucher giảm tiền", "tách")', pt.status === 400 && pt.code === 'COMBO_CHI_VOUCHER_TIEN'
      && /giảm tiền/.test(pt.error || '') && /tách/.test(pt.error || ''), moTa(pt));
    k('C21c mã giảm THEO MÓN → POST 400 COMBO_CHI_VOUCHER_TIEN', mon1.status === 400 && mon1.code === 'COMBO_CHI_VOUCHER_TIEN', moTa(mon1));
    k('C21d combo TẮT công tắc voucher + mã tiền → POST 400 COMBO_CHI_VOUCHER_TIEN, lời KHÁC lời mã %', tat.status === 400 && tat.code === 'COMBO_CHI_VOUCHER_TIEN'
      && tat.error && tat.error !== pt.error, `${moTa(tat)} · ${pt.error}`);
    const tPt = await tinh({ items: [cb(CB1, MD())], discount_code: 'CBPT10' });
    const tTat = await tinh({ items: [cb(CBOFF, MD())], discount_code: 'CBT5' });
    k('C21e tính thử MỀM: mã % bị loại (ma_loi_code COMBO_CHI_VOUCHER_TIEN) và tổng đúng khi BỎ mã = 50.000', tPt.status === 200 && tPt.total === 50000
      && tPt.ma_loi_code === 'COMBO_CHI_VOUCHER_TIEN' && tPt.discount_code === null, `${moTa(tPt)} · ${tPt.total} · ${tPt.ma_loi_code}`);
    k('C21f tính thử MỀM: combo tắt voucher + mã tiền → loại mã, tổng 50.000', tTat.status === 200 && tTat.total === 50000 && tTat.ma_loi_code === 'COMBO_CHI_VOUCHER_TIEN',
      `${moTa(tTat)} · ${tTat.total} · ${tTat.ma_loi_code}`);
    // C22 — voucher ví
    const s = await khach();
    const phat = async (kieu, gt) => {
      const tx = await db.beginTransaction();
      try { const v = await vc.phatVoucher(tx, { ten: 'CB ' + kieu, kieu, gia_tri: gt, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null, han_ngay: 30,
        chinh_chu: 0, id: null }, s, 'tay', {}); await tx.commit(); return v.code; } catch (e) { await tx.rollback(); return 'lỗi ' + e.message; }
    };
    const vTien = await phat('tien', 5000), vPt = await phat('phan_tram', 10);
    const tv = await tinh({ items: [cb(CB1, MD())], customer_phone: s, vouchers: [vTien, vPt] });
    k('C22a tính thử MỀM: voucher % bị loại (voucher_loi có đúng mã đó + COMBO_CHI_VOUCHER_TIEN), voucher tiền giữ → 50.000 − 5.000 = 45.000', tv.status === 200
      && tv.total === 45000 && (tv.voucher_loi || []).some((l) => l.ma === vPt && l.code === 'COMBO_CHI_VOUCHER_TIEN')
      && !(tv.voucher_loi || []).some((l) => l.ma === vTien), `${moTa(tv)} · ${tv.total} · ${J(tv.voucher_loi)}`);
    const pv = await banTay([cb(CB1, MD())], 40000, { customer_phone: s, vouchers: [vTien, vPt] });
    k('C22b POST với voucher % → 400 COMBO_CHI_VOUCHER_TIEN (kèm mã), không đơn', pv.status === 400 && pv.code === 'COMBO_CHI_VOUCHER_TIEN' && pv.ma === vPt, moTa(pv));
    const trangThai = (ma) => mot('SELECT status FROM pos_voucher_grants WHERE code = ?', [ma]).then((x) => x?.status);
    k('C22c voucher bị gỡ KHÔNG bị tính là đã dùng (cả hai vẫn available)', await trangThai(vPt) === 'available' && await trangThai(vTien) === 'available',
      `${await trangThai(vPt)} · ${await trangThai(vTien)}`);
    const rv = await ban([cb(CB1, MD())], { customer_phone: s, vouchers: [vTien] });
    const rPt = await ban([mon(A)], { customer_phone: s, vouchers: [vPt] });
    k('C22d voucher tiền trên combo → 45.000 (tiêu); voucher % vừa gỡ vẫn dùng được cho đơn thường (A 30.000 − 10 % = 27.000)', rv.order?.total === 45000
      && rPt.order?.total === 27000 && await trangThai(vPt) === 'used', `${moTa(rv)} ${rv.order?.total} · ${moTa(rPt)} ${rPt.order?.total}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('Chặn — mỗi ca chỉ vi phạm đúng một phép, so đúng code');
  await chay('C11-C15', async () => {
    const ma = async (items, tien = 50000, body = {}) => (await banTay(items, tien, body)).code;
    const c11 = [await ma([cb(CBTAT, MD())]), await ma([cb(CBHET, MD())]), await ma([cb(CBAPP, MD())]), await ma([cb(99999999, MD())])];
    k('C11a combo đang tắt · hết hạn · chỉ App (quầy gửi) · không có → COMBO_KHONG_HOP_LE', c11.every((x) => x === 'COMBO_KHONG_HOP_LE'), J(c11));
    const gomApp = giuCho.gomRes ? giuCho.gomRes() : null;
    const app1 = gomApp ? await thu(() => orders.taoDon({ body: { items: [cb(CB1, MD())] }, user: { username: chu.username } }, gomApp, { chiTinh: true, tinhThu: true, kenh: 'app' })) : null;
    const gomCa = giuCho.gomRes ? giuCho.gomRes() : null;
    const app2 = gomCa ? await thu(() => orders.taoDon({ body: { items: [cb(CBCA, MD())] }, user: { username: chu.username } }, gomCa, { chiTinh: true, tinhThu: true, kenh: 'app' })) : null;
    k('C11b đơn kênh App gửi combo chỉ tại quầy → COMBO_KHONG_HOP_LE; combo "cả hai" ở kênh App → 50.000', gomApp?.body?.code === 'COMBO_KHONG_HOP_LE'
      && gomCa?.body === undefined && app2?.total === 50000, `${J(gomApp?.body)} · ${J(gomCa?.body)} · ${app2?.total} ${J(app1).slice(0, 60)}`);
    const c12 = [await ma([cb(CB1, [c(0, A)])]), await ma([cb(CB1, [c(0, A), c(1, B), c(2, C)])]), await ma([cb(CB1, [c(0, A), c(0, B)])]), await ma([cb(CB1, null)])];
    k('C12 chon thiếu ô · thừa ô · một ô chọn hai lần · không có chon → COMBO_THIEU_O', c12.every((x) => x === 'COMBO_THIEU_O'), J(c12));
    const c13 = [await ma([cb(CB1, [c(0, C), c(1, B)])]), await ma([cb(CB1, [c(0, A), c(1, B, 'lon')])]), await ma([cb(CB3, [c(0, D1, 'lon'), c(1, D2), c(2, D3)])])];
    k('C13 món không trong danh sách ô · cỡ không trong ô → COMBO_MON_KHONG_DOI', c13.every((x) => x === 'COMBO_MON_KHONG_DOI'), J(c13));
    await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [C.id]);
    const c14 = await ma([cb(CB1, [c(0, A), c(1, C)])], 53000);
    const c14b = await ma([cb(CB1, MD())]);
    await db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [C.id]);
    await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [B.id]);
    const c14c = await ma([cb(CB1, [c(0, A), c(1, C)])], 53000);
    await db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [B.id]);
    k('C14 món đổi đã ngừng bán → COMBO_MON_NGUNG (mặc định vẫn bán được: K5); món MẶC ĐỊNH ngừng bán → COMBO_MON_NGUNG dù khách chọn món đổi', c14 === 'COMBO_MON_NGUNG'
      && c14b === undefined && c14c === 'COMBO_MON_NGUNG', J([c14, c14b, c14c]));
    const c15 = await ma([cb(CB1, MD())], 50000, { chuong_trinh_id: 99999999, da_xem_giay_to: true });
    k('C15 combo trong đơn mang chuong_trinh_id → COMBO_KHONG_GOP', c15 === 'COMBO_KHONG_GOP', J(c15));
    const c28 = await banTay([cb(CB28, [c(0, Z), c(1, D1)])], 3);
    k('C28 phần chia ra 0đ lúc bán (giá 3đ: Z 1.000.000 + D1 10.000 → D1 floor(3 × 10.000 / 1.010.000) = 0) → 400 COMBO_KHONG_HOP_LE, không ghi đơn',
      c28.status === 400 && c28.code === 'COMBO_KHONG_HOP_LE' && !c28.order, moTa(c28));
    const c26 = await banTay([cb(CB1, [{ ...c(0, A), from_package: true, unit_price: 0 }, c(1, B)])], 50000);
    k('C26 chon mang from_package / unit_price → bị bỏ (danh sách trắng): đơn 50.000, không dòng 0đ', c26.status === 200 && c26.order?.total === 50000
      && (await giaDong(c26)).every?.((g) => g > 0), `${moTa(c26)} · ${J(await giaDong(c26))}`);
  });
  await chay('C31', async () => {
    const kd = require(path.join(MAY_CHU, 'kenh', 'duLieu.js'));
    const r = await thu(() => kd.dungDong(db, { kenh: { id: 999, cong_pn: 0 }, items: [cb(CB1, MD())], nguoi: chu.username }));
    k('C31 (duyệt Q14) đơn sàn gửi combo → từ chối rõ: COMBO_KHONG_HOP_LE (tới khi COMBO-1d)', r?.loi?.body?.code === 'COMBO_KHONG_HOP_LE', J(r).slice(0, 200));
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('NT3 phần máy chủ — kho, hoá đơn, Đối soát, làm lại / huỷ, xoá đơn');
  await chay('C17-C20', async () => {
    const r = await ban([cb(CB1, [c(0, A, 'lon', [[T, 1]]), c(1, C)])]);
    const kho = await thu(() => q(`SELECT d.san_pham_id, ROUND(SUM(d.so_luong), 3) AS sl FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
      WHERE p.don_hang_id = ? AND d.san_pham_id IS NOT NULL GROUP BY d.san_pham_id`, [r.order?.id ?? -1]));
    const theo = (id) => (Array.isArray(kho) ? kho.find((x) => x.san_pham_id === id)?.sl : undefined);
    k('C17 kho trừ ĐÚNG món đã chọn: A cỡ L × 1,4 · C × 1 · T × 1; KHÔNG trừ B (món mặc định đã đổi)', theo(A.id) === -1.4 && theo(C.id) === -1 && theo(T.id) === -1
      && theo(B.id) === undefined, J(kho));
    const { dungHoaDon } = require(path.join(MAY_CHU, 'routes', 'hoaDon.js'));
    const o = await mot('SELECT * FROM pos_orders WHERE id = ?', [r.order?.id ?? -1]);
    const hd = o ? await thu(() => dungHoaDon(o)) : null;
    const tenA = (await mot('SELECT product_name FROM pos_order_items WHERE order_id = ? AND product_id = ?', [o?.id ?? -1, A.id]))?.product_name;
    const cbHd = hd?.combo?.[0];
    k('C18a hoá đơn: MỘT mục combo (tên lúc bán, số lượng 1, giá 50.000, chênh 8.000, giá lẻ 55.000) + thành phần đúng món đã chọn, chênh, topping',
      hd?.combo?.length === 1 && cbHd.so === 1 && cbHd.ten === 'Combo Trà Bánh' && cbHd.so_luong === 1 && cbHd.gia === 50000 && cbHd.chenh === 8000 && cbHd.gia_le === 55000
      && cbHd.thanh_phan?.[0]?.ten === tenA && cbHd.thanh_phan?.[0]?.chenh === 5000 && J(cbHd.thanh_phan?.[0]?.topping) === J([{ ten: T.name, so_phan: 1 }])
      && cbHd.thanh_phan?.[1]?.ten === C.name && cbHd.thanh_phan?.[1]?.chenh === 3000, J(hd?.combo || hd).slice(0, 300));
    k('C18b mon[] giữ nguyên khoá cũ, mỗi dòng combo thêm combo_so = 1 (3 dòng: A L, T, C)', (hd?.mon || []).filter((m) => m.combo_so === 1).length === 3
      && hd?.mon?.every((m) => 'thanh_tien' in m && 'ten' in m), J(hd?.mon).slice(0, 300));
    await goi('PUT', `/pos/chuong-trinh/${CB1}`, { ten: 'Combo đổi tên' });
    const hd2 = o ? await thu(() => dungHoaDon(o)) : null;
    await goi('PUT', `/pos/chuong-trinh/${CB1}`, { ten: 'Combo Trà Bánh' });
    k('C18c in lại sau khi đổi tên combo: hoá đơn giữ chữ LÚC BÁN', hd2?.combo?.[0]?.ten === 'Combo Trà Bánh', J(hd2?.combo));
    const so18 = await thu(() => mot('SELECT thanh_phan FROM pos_don_combo WHERE order_id = ?', [o?.id ?? -1]));   // gốc chưa có bảng → không sập khung
    let tp18 = null; try { tp18 = JSON.parse(so18?.thanh_phan); } catch { tp18 = null; }
    k('C18d (soát 2) sổ pos_don_combo.thanh_phan đúng danh sách khoá: [{ ten, chenh, topping: [{ ten, so_phan }] }, { ten, chenh }] (khoá dạng thanh_phan)',
      J((tp18 || []).map((x) => Object.keys(x).sort())) === J([['chenh', 'ten', 'topping'], ['chenh', 'ten']])
      && J(Object.keys(tp18?.[0]?.topping?.[0] || {}).sort()) === J(['so_phan', 'ten']), J(tp18));
    // G1 — chỗ GHÉP với TIEN-THUA-2 (chat ghép 26.12): đơn combo + quầy không đủ tiền trả lại. Đối soát thêm một câu con mỗi việc → lệch thứ tự tham số thì số sai.
    const sG = await khach();
    const gA = await thu(() => doiSoat.tongHop(HOM_NAY, HOM_NAY));
    const rG = await goi('POST', '/pos/orders', { customer_name: 'Khách COMBO-1a', customer_phone: sG, items: [cb(CB1, MD())], payment_method: 'cash', cash_amount: 50000, cash_received: 60000, giu_tien_thoi: true });
    const rGc = await goi('POST', '/pos/orders', { customer_name: 'Khách lẻ', items: [cb(CB1, MD())], payment_method: 'cash', cash_amount: 50000, cash_received: 57000, giu_tien_thoi: true });
    const gB = await thu(() => doiSoat.tongHop(HOM_NAY, HOM_NAY));
    const oG = await mot('SELECT * FROM pos_orders WHERE id = ?', [rG.order?.id ?? -1]);
    const hdG = oG ? await thu(() => dungHoaDon(oG)) : null;
    const cbG = (th) => (th?.combo || []).find((d) => d.chuong_trinh_id === CB1) || { so_combo: 0, tien: 0 };
    k('G1a đơn combo 50.000, khách đưa 60.000, để lại 10.000: tổng đơn 50.000, tien_thoi 10.000 vào ví khách; hoá đơn có CẢ mục combo lẫn tiền trả lại', rG.status === 200 && oG?.total === 50000
      && oG?.tien_thoi === 10000 && await so('SELECT balance FROM pos_wallets WHERE phone = ?', [sG]) === 10000 && hdG?.combo?.length === 1 && !!hdG?.tien_thoi, `${moTa(rG)} · ${J(hdG?.tien_thoi)}`);
    k('G1b Đối soát hai đơn đó (đơn sau khách lẻ để lại 7.000 chờ nhận): combo +2 · 100.000; tiền trả lại vào ví +10.000 · chờ nhận +7.000; đã nhận / hết hạn / đã đóng + các dòng làm tròn không đổi',
      rGc.status === 200 && cbG(gB).so_combo - cbG(gA).so_combo === 2 && cbG(gB).tien - cbG(gA).tien === 100000
      && gB?.tien_thoi?.vao_vi - gA?.tien_thoi?.vao_vi === 10000 && gB?.tien_thoi?.cho - gA?.tien_thoi?.cho === 7000
      && ['da_nhan', 'het_han', 'da_dong'].every((x) => gB?.tien_thoi?.[x] === gA?.tien_thoi?.[x]) && J(gB?.lam_tron) === J(gA?.lam_tron), `${moTa(rGc)} · ${J(gA?.tien_thoi)} → ${J(gB?.tien_thoi)}`);
    const ds0 = await thu(() => doiSoat.tongHop(HOM_NAY, HOM_NAY));
    const dongCb = (th) => (th?.combo || []).find((d) => d.chuong_trinh_id === CB1) || { so_combo: 0, tien: 0 };
    const s19 = await khach();
    const r19 = await ban([cb(CB1, MD(), 2)], { customer_phone: s19 });
    const diem19 = () => so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [r19.order?.id ?? -1]);
    const ds1 = await thu(() => doiSoat.tongHop(HOM_NAY, HOM_NAY));
    k('C19a Đối soát: dòng combo CB1 tăng đúng 2 combo · 100.000 sau một đơn 2 combo mặc định', dongCb(ds1).so_combo - dongCb(ds0).so_combo === 2
      && dongCb(ds1).tien - dongCb(ds0).tien === 100000, `${J(dongCb(ds0))} → ${J(dongCb(ds1))}`);
    // C20 (duyệt 4a): làm lại một món trong combo → trừ kho đúng món, tiền + điểm đơn không đổi; huỷ cả đơn → trả đủ, Đối soát bớt
    const d19 = await dongDon(r19.order);
    const diemTruoc = await diem19();
    const ll = await goi('POST', '/pos/kho/lam-lai', { ma_gui: 'cb1a_ll_' + ngauNhien(), order_id: r19.order?.id, dong: [{ dong_id: d19[0]?.id, so_ly: 1, ly_do: 'pha_nham' }] });
    const tongSau = await so('SELECT total FROM pos_orders WHERE id = ?', [r19.order?.id ?? -1]);
    const lamLai = await so("SELECT ROUND(SUM(d.so_luong), 3) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id WHERE p.su_co = 'lam_lai' AND d.san_pham_id = ?", [A.id]);
    const diemSau = await diem19();
    k('C20a làm lại 1 ly Trà trong combo: 200, kho trừ A × 1 (phiếu làm lại), tổng đơn vẫn 100.000, điểm đơn vẫn 10 (100.000 / 10.000)', ll.status === 200
      && lamLai === -1 && tongSau === 100000 && diemTruoc === 10 && diemSau === 10, `${moTa(ll)} · ${lamLai} · ${tongSau} · điểm ${diemTruoc} → ${diemSau}`);
    // huỷ trả kho = phiếu BÁN của đơn chuyển trạng thái 'huy' (banHang.huyPhieuBan) — đếm dòng bán còn hiệu lực (trừ phiếu làm lại), trước / sau
    const khoBan = () => thu(() => q(`SELECT d.san_pham_id, ROUND(SUM(d.so_luong), 3) AS sl FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
      WHERE p.don_hang_id = ? AND d.san_pham_id IS NOT NULL AND p.trang_thai = 'da_duyet' AND COALESCE(p.su_co, '') <> 'lam_lai' GROUP BY d.san_pham_id ORDER BY d.san_pham_id`,
    [r19.order?.id ?? -1]));
    const khoTruoc = await khoBan();
    const h = await goi('PUT', `/pos/orders/${r19.order?.id}/cancel`, { ly_do_ma: 'pha_nham' });
    const ds2 = await thu(() => doiSoat.tongHop(HOM_NAY, HOM_NAY));
    const khoHuy = await khoBan();
    k('C20b huỷ cả đơn combo → 200, đơn cancelled, trả đủ: tiền 100.000 về tài khoản khách, điểm đơn 10 → 0, kho bán A −2 · B −2 → không còn dòng bán; Đối soát bớt lại 2 combo · 100.000',
      h.status === 200 && h.hoan?.tai_khoan === 100000 && h.hoan?.tien_mat === 0
      && await mot('SELECT status FROM pos_orders WHERE id = ?', [r19.order?.id ?? -1]).then((x) => x?.status) === 'cancelled' && await diem19() === 0
      && J(khoTruoc) === J([{ san_pham_id: A.id, sl: -2 }, { san_pham_id: B.id, sl: -2 }]) && J(khoHuy) === '[]'
      && dongCb(ds2).so_combo === dongCb(ds0).so_combo && dongCb(ds2).tien === dongCb(ds0).tien,
    `${moTa(h)} · hoàn ${J(h.hoan)} · điểm ${await diem19()} · kho ${J(khoTruoc)} → ${J(khoHuy)} · ${J(dongCb(ds2))}`);
    const rx = await ban([cb(CB1, MD())]);
    const truoc = await so('SELECT COUNT(*) FROM pos_don_combo WHERE order_id = ?', [rx.order?.id ?? -1]);
    const x = await goi('DELETE', `/pos/orders/${rx.order?.id}`);
    const sau = await so('SELECT COUNT(*) FROM pos_don_combo WHERE order_id = ?', [rx.order?.id ?? -1]);
    k('C20c (K4) đơn combo ghi pos_don_combo (1 dòng); xoá đơn → dòng sổ combo đi theo (0)', truoc === 1 && x.status === 200 && sau === 0, `${truoc} · ${moTa(x)} · ${sau}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('NT2 — K5 "phải KHÔNG đổi" + đường song song');
  await chay('K', async () => {
    const k1 = await ban([mon(A, 1, 'lon', [[T, 1]]), mon(B)]);
    k('K1 đơn thường (A cỡ L + topping + B): 35.000 + 5.000 + 25.000 = 65.000, không dòng nào combo_so', k1.order?.total === 65000
      && (await dongDon(k1.order)).every?.((x) => x.combo_so == null), `${moTa(k1)} · ${k1.order?.total}`);
    const dc = await goi('GET', '/pos/chuong-trinh/dang-chay');
    k('K8 /dang-chay: data giữ chương trình kiểu người như cũ (không lẫn combo); combo quầy ở khoá riêng `combo` (CB1, CBCA — không CBAPP / CBTAT / CBHET), kèm gia_le + tên món',
      dc.status === 200 && Array.isArray(dc.data) && dc.data.every((x) => !('gia' in x) || x.gia == null) && Array.isArray(dc.combo)
      && dc.combo.some((x) => x.id === CB1 && x.gia_le === 55000 && x.o?.[0]?.mac_dinh?.ten) && dc.combo.some((x) => x.id === CBCA)
      && !dc.combo.some((x) => [CBAPP, CBTAT, CBHET].includes(x.id)), J(dc).slice(0, 300));
    const ctr = require(path.join(MAY_CHU, 'routes', 'chuong-trinh.js'));
    const ds = await thu(() => ctr.dsCongKhai());
    k('C29 App GET /chuong-trinh (dsCongKhai): KHÔNG trả combo trong 1a (hợp đồng v69 chưa có) — danh sách y như trước', Array.isArray(ds)
      && !ds.some((x) => x.kieu === 'combo'), J(ds).slice(0, 200));
    const bk = doc('server', 'routes', 'backup.js');
    const dsBk = (bk.match(/const BACKUP_TABLES = \[[\s\S]*?\];/) || [''])[0], dsKkp = (bk.match(/const BANG_KHONG_KHOI_PHUC = \[[\s\S]*?\];/) || [''])[0];
    k('C30 sao lưu: pos_don_combo trong BACKUP_TABLES và BANG_KHONG_KHOI_PHUC (khôi phục không chép đè sổ combo)', dsBk.includes("'pos_don_combo'") && dsKkp.includes("'pos_don_combo'"));
    const dt = doc('server', 'utils', 'donThu.js');
    k('C30b (K4) dọn đơn thử: pos_don_combo đi theo đơn (BANG_THEO_DON)', /BANG_THEO_DON = \[[\s\S]*?'pos_don_combo'[\s\S]*?\];/.test(dt));
    const nk = require(path.join(MAY_CHU, 'utils', 'nhatKyCaiDat.js'));
    k('C30c nhật ký Cài đặt có nhãn cho cột mới (gia, o, mua_kem)', ['gia', 'o', 'mua_kem'].every((x) => typeof nk.TEN_COT?.[x] === 'string'), J(['gia', 'o', 'mua_kem'].map((x) => nk.TEN_COT?.[x])));
    const mk = require(path.join(MAY_CHU, 'utils', 'manKhach.js'));
    const p = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [cb(CB1, MD())] } }, chu.username));
    await goi('PUT', `/pos/chuong-trinh/${CB1}`, { gia: 60000 });
    const hien = p?.body?.phien && mk.dungHien ? await thu(async () => mk.dungHien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p.body.phien.id]), chu.username)) : null;
    await goi('PUT', `/pos/chuong-trinh/${CB1}`, { gia: 50000 });
    if (p?.body?.phien) await db.run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy' WHERE id = ?", [p.body.phien.id]);
    k('C32 (K4) màn khách của phiên combo dùng CÙNG bản chụp với lúc chốt: đổi giá sau khi tạo phiên → màn khách vẫn hiện combo MỘT dòng 50.000 + 2 món bên trong (COMBO-1b), tổng 50.000',
      hien?.tong === 50000 && J(hien?.mon?.map((m) => [!!m.con, m.thanh_tien ?? null])) === J([[false, 50000], [true, null], [true, null]]), J(hien).slice(0, 300));
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('Soát 1 — khoá nội bộ (K4), voucher ví (Q6), món ngừng bán (Q13), gói (K5), điểm (C25)');
  await chay('X', async () => {
    const lau = (them) => [{ ...mon(A), ...them }];
    const GIA_1 = { combo_so: 1, combo_gia: 1, combo_ct: { tich_diem: true } };
    const x1 = await tinh({ items: lau(GIA_1) });
    k('X1 (soát 1, K4) dòng THƯỜNG mang combo_so / combo_gia / combo_ct → máy chủ bỏ, giá lẻ A 30.000 (không 1đ)', x1.status === 200 && x1.total === 30000
      && J((x1.items || []).map((x) => x.unit_price)) === J([30000]), `${moTa(x1)} · ${x1.total} · ${J((x1.items || []).map((x) => x.unit_price))}`);
    const x2 = await tinh({ items: lau({ combo_so: 1 }) });
    k('X2 dòng thường chỉ mang combo_so (không combo_ct) → 200, giá lẻ 30.000 (không 500)', x2.status === 200 && x2.total === 30000, `${moTa(x2)} · ${x2.total}`);
    const sV = await khachVang();
    const x3 = await tinh({ items: lau({ combo_so: 1, combo_gia: 30000, combo_ct: { cong_hang: true, hang_pt: { [VANG]: 90 }, tich_diem: true } }), customer_phone: sV });
    k('X3 dòng thường mang combo_ct giả (hạng 90 %) → khách Vàng chỉ giảm hạng THƯỜNG 10 %: 30.000 − 3.000 = 27.000', x3.status === 200 && x3.total === 27000,
      `${moTa(x3)} · ${x3.total}`);
    const x4 = await ban(lau(GIA_1));
    k('X4 POST thật: dòng thường mang combo_gia 1 → đơn 30.000, dòng 30.000, combo_so NULL', x4.status === 200 && x4.order?.total === 30000
      && J(await giaDong(x4)) === J([30000]) && (await dongDon(x4.order)).every?.((x) => x.combo_so == null), `${moTa(x4)} · ${x4.order?.total} · ${J(await giaDong(x4))}`);
    const ng = await taoCt({ ten: 'Người thử X5', loai: 'khac', mien_so_mon: 0, giam_pt: 10, ten_nguoi: 'Khách', giay_to: 'không', can_xem_giay_to: false,
      gioi_han_ky: 'nam', gioi_han_so: 99, mien_nhom: [], mien_mon: [], khong_thoi_han: true });
    const x5dc = await tinh({ items: [mon(A)], chuong_trinh_id: ng.id });
    const x5 = await tinh({ items: lau(GIA_1), chuong_trinh_id: ng.id });
    if (ng.id) await goi('PUT', `/pos/chuong-trinh/${ng.id}`, { dang_bat: false });
    k('X5 (K4) đơn chương trình người: dòng mang khoá combo → tổng BẰNG đơn không khoá (đối chứng 200, > 1.000đ)', x5dc.status === 200 && x5dc.total > 1000
      && x5.status === 200 && x5.total === x5dc.total, `${moTa(x5dc)} ${x5dc.total} · ${moTa(x5)} ${x5.total} · tạo ${moTa(ng.r)} bật ${moTa(ng.b)}`);

    const phat = async (s, kieu, gt) => {
      const tx = await db.beginTransaction();
      try { const v = await vc.phatVoucher(tx, { ten: 'X ' + kieu, kieu, gia_tri: gt, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null, han_ngay: 30,
        chinh_chu: 0, id: null }, s, 'tay', {}); await tx.commit(); return v.code; } catch (e) { await tx.rollback(); return 'lỗi ' + e.message; }
    };
    const sx = await khach();
    const vTien = await phat(sx, 'tien', 5000), vPt = await phat(sx, 'phan_tram', 10);
    const xet = async (items) => {
      const r = await tinh({ items, customer_phone: sx });
      return { r, m: new Map((r.vouchers_xet || []).map((v) => [String(v.ma).toUpperCase(), v])) };
    };
    const la = (o, ma) => o.m.get(String(ma).toUpperCase());
    const v1 = await xet([cb(CB1, MD())]), v2 = await xet([cb(CBOFF, MD())]), v3 = await xet([mon(A)]);
    k('V1 (soát 1, Q6 / 4c) vouchers_xet giỏ combo: voucher % CHƯA chọn → mờ (COMBO_CHI_VOUCHER_TIEN), voucher tiền → dùng được',
      la(v1, vPt)?.dung_duoc === false && la(v1, vPt)?.code === 'COMBO_CHI_VOUCHER_TIEN' && la(v1, vTien)?.dung_duoc === true, J(v1.r.vouchers_xet));
    k('V2 combo TẮT công tắc voucher: voucher tiền cũng mờ, lời nêu tên combo', la(v2, vTien)?.dung_duoc === false && la(v2, vTien)?.code === 'COMBO_CHI_VOUCHER_TIEN'
      && String(la(v2, vTien)?.ly_do).includes('Combo tắt công tắc') && la(v2, vPt)?.dung_duoc === false, J(v2.r.vouchers_xet));
    k('V3 (K5) giỏ KHÔNG combo: cả hai voucher dùng được như cũ', la(v3, vPt)?.dung_duoc === true && la(v3, vTien)?.dung_duoc === true, J(v3.r.vouchers_xet));

    const cbCua = (r) => (r.combo || []).find((x) => x.id === CB1);
    await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [C.id]);
    const q1 = await goi('GET', '/pos/chuong-trinh/dang-chay');
    await db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [C.id]);
    await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [B.id]);
    const q2 = await goi('GET', '/pos/chuong-trinh/dang-chay');
    await db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [B.id]);
    const q3 = await goi('GET', '/pos/chuong-trinh/dang-chay');
    k('Q13a (soát 1) /dang-chay: món ĐỔI ngừng bán → ô đổi tự bỏ món đó (ô Bánh không còn C), combo vẫn bán (het_hang false)',
      cbCua(q1)?.o?.[1]?.doi?.length === 0 && cbCua(q1)?.het_hang === false, J(cbCua(q1)?.o?.[1]) + ' · ' + cbCua(q1)?.het_hang);
    k('Q13b món MẶC ĐỊNH ngừng bán → combo het_hang true; bán lại → false, ô đổi có lại C', cbCua(q2)?.het_hang === true && cbCua(q3)?.het_hang === false
      && cbCua(q3)?.o?.[1]?.doi?.length === 1, `${cbCua(q2)?.het_hang} · ${cbCua(q3)?.het_hang} · ${J(cbCua(q3)?.o?.[1]?.doi)}`);

    const g1 = await banTay([cb(CB1, MD()), { ...mon(M), from_package: true }], 50000);
    const g0 = await banTay([{ ...mon(M), from_package: true }], 0);
    k('K5g cửa gói tạm ngưng vẫn chặn TRƯỚC đường combo: đơn combo kèm dòng lấy từ gói → 400 GOI_TAM_DUNG như đơn không combo (đường gói + combo: CHƯA KIỂM)', g1.status === 400
      && g1.code === 'GOI_TAM_DUNG' && g0.code === 'GOI_TAM_DUNG', `${moTa(g1)} · ${moTa(g0)}`);

    const hdCua = (x) => so('SELECT tien_hang_diem FROM pos_orders WHERE id = ?', [x.order?.id ?? -1]);
    const tdB = (await mot('SELECT tich_diem FROM pos_products WHERE id = ?', [B.id]))?.tich_diem ?? null;
    await db.run('UPDATE pos_products SET tich_diem = 0 WHERE id = ?', [B.id]);
    const r25c = await ban([cb(CB1, MD())], { customer_phone: await khach() });
    await db.run('UPDATE pos_products SET tich_diem = ? WHERE id = ?', [tdB, B.id]);
    k('C25c món B TẮT điểm trong combo BẬT điểm → chỉ phần A 27.273 tính điểm (B 0)', r25c.order?.total === 50000 && await hdCua(r25c) === 27273,
      `${moTa(r25c)} · ${await hdCua(r25c)}`);
    const cbd = await taoCt(COMBO({ ten: 'Combo tắt điểm', tich_diem: false }));
    const sD = await khach();
    const vD = await phat(sD, 'tien', 5000);
    const r25d = await ban([cb(cbd.id, MD()), mon(M)], { customer_phone: sD, vouchers: [vD] });
    if (cbd.id) await goi('PUT', `/pos/chuong-trinh/${cbd.id}`, { dang_bat: false });
    k('C25d combo TẮT điểm (voucher bật) + voucher tiền 5.000: tổng 65.000; tiền hàng điểm = floor(20.000 × 65.000 / 70.000) = 18.571', r25d.order?.total === 65000
      && await hdCua(r25d) === 18571, `${moTa(r25d)} · ${r25d.order?.total} · ${await hdCua(r25d)}`);
  });

  noiLai();
  sv.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI THỬ SẬP:', e.stack); process.exit(2); });
