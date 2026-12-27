#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════════
 *  THỬ CT-1b(1) — đơn chương trình đặc biệt ở quầy (máy chủ): tính tiền, món đầu, lượt theo SĐT + kỳ, điểm, phiên, hoàn, Đối soát,
 *  khuôn chung (ảnh, không thời hạn, kênh, 3 công tắc), /api/kh/chuong-trinh v67, công tắc món "không vào chương trình".
 * ════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_CT1b.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/CT-1b/dot_bien.py). cong_cu/gia_lap + HOP_DONG_API_KH.md nạp từ <may-chu>/../
 *
 *  Khuôn thu_DIEMHESO3.js: database.js thật + libsql thật trên kho TẠM, SX giả. Mã ca = viec/CT-1b/ke_hoach.md mục 4, 9.7, 10.
 *  Số tay ghi thẳng trong tên ca — KHÔNG chép công thức máy chủ (KHUON_LOI bổ sung 11.11).
 *  Món: A 30.000 · B 25.000 · C 40.000 · T topping 5.000 (của A) · F 12.345 · X 20.000 (bật "không vào chương trình").
 *  Chương trình HSG: miễn 1 món ≤ 35.000, giảm 50 % phần còn lại, cần xem giấy khen, 1 lượt / năm / SĐT. Sinh nhật: giảm 50 % cả đơn.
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_ct1b_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = 'thu_ct1b_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_ct1b_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => JSON.stringify(x);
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

  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 6');
  const [A, B, C, T, F, X] = sp;
  for (const [p, g] of [[A, 30000], [B, 25000], [C, 40000], [T, 5000], [F, 12345], [X, 20000]]) {
    await db.run("UPDATE pos_products SET price = ?, is_special_group = 0, category = 'tra', la_topping = 0 WHERE id = ?", [g, p.id]);
  }
  await db.run("UPDATE pos_products SET category = 'topping', la_topping = 1 WHERE id = ?", [T.id]);
  // Soát vòng 4: topping thứ hai T2 6.000 cho A — ly miễn có HAI loại topping; topping tự bật công tắc (chủ quán 24.12 câu 1 = a)
  const idT2 = Number((await db.run("INSERT INTO pos_products (code, name, category, price, is_active, la_topping, created_at) VALUES ('ct1b_t2', 'Topping hai CT', 'topping', 6000, 1, 1, '2026-01-01T00:00:00')")).lastInsertRowid);
  const T2 = await db.queryOne('SELECT * FROM pos_products WHERE id = ?', [idT2]);
  await db.run('UPDATE pos_products SET topping_cho_mon = ? WHERE id = ?', [J([T.id, T2.id]), A.id]);
  await require('./gia_lap/monThu').dungMonThu(db);

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'products', 'flash', 'chuong-trinh', 'thanh-toan', 'damages', 'signup-codes', 'wallets']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh', 'loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const { BAT_BIEN } = require(path.join(KHO_GOC, 'cong_cu', 'gia_lap', 'bat_bien.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const giuCho = require(path.join(MAY_CHU, 'utils', 'giuCho.js'));
  const tienDaTra = require(path.join(MAY_CHU, 'utils', 'tienDaTra.js'));
  const { getNow, addDaysToDateString } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  noiLai();
  const HOM_NAY = getNow().slice(0, 10);
  const HOM_QUA = addDaysToDateString(HOM_NAY, -1);

  const mot = async (sql, a = []) => db.queryOne(sql, a);
  const q = (sql, a) => db.query(sql, a);
  const so = async (sql, a = []) => { try { return Number(Object.values((await mot(sql, a)) || { x: NaN })[0]); } catch { return NaN; } };
  const nguoi = async (ten, vai) => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)",
    [ten, ten, vai])).lastInsertRowid);
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_promotions', 1)");
  const THE_CHU = ky(chu.id), THE_QL = ky(await nguoi('ql_ct1b', 'manager')), THE_NV = ky(await nguoi('nv_ct1b', 'staff'));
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

  const mon = (p, sl = 1, tp) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl,
    ...(tp ? { topping: tp.map(([t, n]) => ({ product_id: t.id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, so_phan: n })) } : {}) });
  let soSdt = 0;
  const sdtMoi = () => '0936' + String(700000 + (++soSdt));
  const VANG = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, goi)
    VALUES ('Vàng thử CT', 100000, 10, 10, 97, 1, json_array(json_object('so_thang', 3, 'gia', 100000, 'bat', json('true'))))`)).lastInsertRowid);
  const khachVang = async () => {
    const s = sdtMoi();
    await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?)', [s, 'Khách CT ' + s]);
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Vàng thử CT', 100000, NULL, '2026-01-01T00:00:00', '2099-12-31T23:59:59')`, [s, VANG]);
    return s;
  };
  const tinh = (body) => goi('POST', '/pos/orders/tinh-thu', body);
  // Bán: tính thử rồi trả đúng tổng máy chủ báo (màn hình thật cũng thế) — số đúng / sai khoá bằng số TAY trong từng ca.
  const ban = async (items, body = {}, the = THE_CHU) => {
    const than = { customer_name: 'Khách CT-1b', items, payment_method: 'cash', ...body };
    const t = await tinh(than);
    return goi('POST', '/pos/orders', { ...than, cash_amount: t.total ?? 0 }, the);
  };
  const dongDon = (o) => (o?.id ? q('SELECT product_id, quantity, unit_price, gia_ct, ct_phan, tier_unit_price FROM pos_order_items WHERE order_id = ? ORDER BY id', [o.id]) : []);
  const giaCt = async (r) => (await thu(() => dongDon(r?.order))).map?.((d) => d.gia_ct) ?? 'lỗi đọc';
  const donCt = (o) => (o?.id ? thu(() => mot('SELECT * FROM pos_don_ct WHERE order_id = ?', [o.id])) : null);
  const diemDon = (o) => so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [o?.id ?? -1]);

  // Chương trình: tạo (TẮT) → tải ảnh → bật. Trả id hoặc null.
  const taoCt = async (than) => {
    const r = await goi('POST', '/pos/chuong-trinh', { ...than, dang_bat: false });
    const id = r.chuong_trinh?.id;
    if (!id) return { id: null, r };
    const a = await goi('PUT', `/pos/chuong-trinh/${id}/anh`, null, THE_CHU, PNG);
    const b = than.dang_bat === false ? r : await goi('PUT', `/pos/chuong-trinh/${id}`, { dang_bat: true });
    return { id, r, a, b };
  };
  const HSG = { ten: 'Học sinh giỏi thử', loai: 'hoc_sinh_gioi', mien_so_mon: 1, mien_gia_toi_da: 35000, giam_pt: 50, ten_nguoi: 'Học sinh', giay_to: 'giấy khen',
    can_xem_giay_to: true, gioi_han_ky: 'nam', gioi_han_so: 1, mien_nhom: [], mien_mon: [], khong_thoi_han: true };
  let hsg = { id: null }, sn = { id: null };
  const theoCt = (id, them = {}) => ({ chuong_trinh_id: id, da_xem_giay_to: true, ...them });

  console.log('\nTHỬ CT-1b — đơn chương trình đặc biệt ở quầy (máy chủ) + khuôn chung');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[O · P28] Bước 102 — cột / bảng mới, dữ liệu cũ');
  await chay('O', async () => {
    const cot = async (bang) => (await q(`PRAGMA table_info(${bang})`)).map((c) => c.name);
    const ct = await cot('pos_chuong_trinh');
    k('O1 server/nang_cap/102_chuong_trinh_don.js có; pos_chuong_trinh thêm giam_pt, mien_nhom, mien_mon, ten_nguoi, giay_to, kieu, kenh, cong_hang, hang_pt, tich_diem, cho_voucher',
      fs.existsSync(path.join(MAY_CHU, 'nang_cap', '102_chuong_trinh_don.js'))
      && ['giam_pt', 'mien_nhom', 'mien_mon', 'ten_nguoi', 'giay_to', 'kieu', 'kenh', 'cong_hang', 'hang_pt', 'tich_diem', 'cho_voucher'].every((c) => ct.includes(c)), J(ct));
    k('O2 pos_orders.giam_ct · pos_order_items.gia_ct + ct_phan · pos_phien_thanh_toan.ct_chup · pos_products.khong_vao_ct · bảng pos_don_ct',
      (await cot('pos_orders')).includes('giam_ct') && (await cot('pos_order_items')).includes('gia_ct')
      && (await cot('pos_order_items')).includes('ct_phan') && (await cot('pos_phien_thanh_toan')).includes('ct_chup')
      && (await cot('pos_products')).includes('khong_vao_ct') && (await cot('pos_don_ct')).includes('order_id'));
    const mau = await q("SELECT loai, giam_pt, kieu, kenh, cong_hang, tich_diem, cho_voucher FROM pos_chuong_trinh WHERE loai IN ('hoc_sinh_gioi', 'sinh_nhat') ORDER BY loai");
    k('O3 dữ liệu cũ: Học sinh giỏi (giảm còn lại 50) → giam_pt 50 · Sinh nhật (giảm cả đơn 50) → giam_pt 50; kieu nguoi, kenh quay, 3 công tắc 0',
      mau.length === 2 && mau.every((r) => Number(r.giam_pt) === 50 && r.kieu === 'nguoi' && r.kenh === 'quay'
        && Number(r.cong_hang) === 0 && Number(r.tich_diem) === 0 && Number(r.cho_voucher) === 0), J(mau));
    k('O4 mọi món cũ khong_vao_ct = 0', await so('SELECT COUNT(*) FROM pos_products WHERE COALESCE(khong_vao_ct, -1) <> 0') === 0);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[I · P16–P25] Cài đặt › Chương trình — trường mới, ảnh bắt buộc, không thời hạn, kênh, quyền');
  await chay('I', async () => {
    const r0 = await goi('POST', '/pos/chuong-trinh', { ...HSG, dang_bat: true });
    k('I1 (P16) tạo chương trình BẬT mà chưa có ảnh → 400 CT_THIEU_ANH', r0.status === 400 && r0.code === 'CT_THIEU_ANH', moTa(r0));
    hsg = await taoCt(HSG);
    const c = hsg.b?.chuong_trinh || {};
    k('I2 (P17) tạo tắt → tải ảnh (chủ quán) → bật: 200; trả giam_pt 50, ten_nguoi, giay_to, kieu nguoi, kenh quay, khong_thoi_han true, anh có đường dẫn',
      hsg.id && hsg.a?.status === 200 && hsg.b?.status === 200 && c.dang_bat === true && c.giam_pt === 50 && c.ten_nguoi === 'Học sinh' && c.giay_to === 'giấy khen'
      && c.kieu === 'nguoi' && c.kenh === 'quay' && c.khong_thoi_han === true && c.ket_thuc === null && /\/anh\/\d+\/[0-9a-f]+$/.test(c.anh || ''),
      `${moTa(hsg.r)} · ${moTa(hsg.a)} · ${moTa(hsg.b)} · ${J(c).slice(0, 300)}`);
    const xa = await goi('DELETE', `/pos/chuong-trinh/${hsg.id}/anh`);
    k('I3 (P18) xoá ảnh khi chương trình đang bật → 400 CT_THIEU_ANH', xa.status === 400 && xa.code === 'CT_THIEU_ANH', moTa(xa));
    const anhQl = await goi('PUT', `/pos/chuong-trinh/${hsg.id}/anh`, null, THE_QL, PNG);
    k('I4 (P19) quản lý (có manage_promotions) tải ảnh → 403 (chỉ chủ quán)', anhQl.status === 403, moTa(anhQl));
    const suaNv = await goi('PUT', `/pos/chuong-trinh/${hsg.id}`, { giam_pt: 90 }, THE_NV);
    const dsNv = await goi('GET', '/pos/chuong-trinh/dang-chay', null, THE_NV);
    const hienNv = (dsNv.data || []).find((x) => x.id === hsg.id);
    k('I5 nhân viên sửa → 403; GET /dang-chay nhân viên → 200, có chương trình đang bật kèm mức (miễn 1, ≤ 35.000, 50 %)',
      suaNv.status === 403 && dsNv.status === 200 && hienNv?.mien_so_mon === 1 && hienNv?.mien_gia_toi_da === 35000 && hienNv?.giam_pt === 50, `${moTa(suaNv)} · ${moTa(dsNv)} · ${J(hienNv)}`);
    const k1 = await goi('POST', '/pos/chuong-trinh', { ...HSG, khong_thoi_han: false, ket_thuc: null });
    const k2 = await goi('POST', '/pos/chuong-trinh', { ...HSG, kenh: 'app' });
    const k3 = await goi('POST', '/pos/chuong-trinh', { ...HSG, kieu: 'combo' });
    const k4 = await goi('POST', '/pos/chuong-trinh', { ...HSG, giam_pt: 0, mien_so_mon: 0 });
    k('I6 (P22) tắt "không thời hạn" mà thiếu ngày kết thúc → CHUONG_TRINH_SAI · (P24) kiểu người bán App → CHUONG_TRINH_SAI · (P25 → COMBO-1a) combo thiếu giá / ô → CHUONG_TRINH_SAI · không ưu đãi nào → CHUONG_TRINH_SAI',
      k1.code === 'CHUONG_TRINH_SAI' && k2.code === 'CHUONG_TRINH_SAI' && k3.code === 'CHUONG_TRINH_SAI' && k4.code === 'CHUONG_TRINH_SAI', [k1, k2, k3, k4].map(moTa).join(' | '));
    const k5 = await goi('POST', '/pos/chuong-trinh', { ...HSG, cong_hang: true, hang_pt: { [VANG]: 91 } });
    k('I7 (P5) % hạng của chương trình > 90 → CHUONG_TRINH_SAI', k5.code === 'CHUONG_TRINH_SAI', moTa(k5));
    sn = await taoCt({ ten: 'Sinh nhật thử', loai: 'sinh_nhat', mien_so_mon: 0, giam_pt: 50, ten_nguoi: 'Người sinh nhật', giay_to: 'căn cước',
      can_xem_giay_to: true, gioi_han_ky: 'nam', gioi_han_so: 5, khong_thoi_han: true });
    k('I8 tạo chương trình Sinh nhật (miễn 0, giảm 50 %) — 200', sn.b?.status === 200, moTa(sn.b));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A · NT1] Tiền do MÁY CHỦ tính — miễn món đầu, giảm 50 % phần còn lại');
  await chay('A', async () => {
    const a1 = await ban([mon(A), mon(B)], theoCt(hsg.id));
    const d1 = await donCt(a1.order);
    k('A1 A 30.000 (miễn) + B 25.000 (−50 % → 12.500) = 12.500; giá dòng [0, 12.500]; giam_ct 42.500; pos_don_ct miễn 30.000 / giảm 12.500',
      a1.status === 200 && a1.order?.total === 12500 && J(await giaCt(a1)) === '[0,12500]' && await so('SELECT giam_ct FROM pos_orders WHERE id = ?', [a1.order?.id]) === 42500
      && Number(d1?.tien_mien) === 30000 && Number(d1?.tien_giam) === 12500 && d1?.ten_nguoi === 'Học sinh', `${moTa(a1)} · ${a1.order?.total} · ${J(await giaCt(a1))} · ${J(d1)}`);
    const t2 = await tinh({ items: [{ ...mon(A), unit_price: 1 }, { ...mon(B), unit_price: 1 }], ...theoCt(hsg.id), giam_pt: 100, mien_so_mon: 5, gia_ct: [0, 0] });
    k('A2 màn hình gửi giá / % / số món miễn tự khai → bỏ qua, vẫn 12.500', t2.total === 12500, `${moTa(t2)} · ${t2.total}`);
    const a3 = await tinh({ items: [mon(A), mon(B)], chuong_trinh_id: hsg.id });
    k('A3 chương trình cần xem giấy tờ mà không gửi da_xem_giay_to → 400 CT_CHUA_XEM_GIAY_TO', a3.status === 400 && a3.code === 'CT_CHUA_XEM_GIAY_TO', moTa(a3));
    const a3b = [await tinh({ items: [mon(A), mon(B)], chuong_trinh_id: hsg.id, da_xem_giay_to: 'true' }), await tinh({ items: [mon(A), mon(B)], chuong_trinh_id: hsg.id, da_xem_giay_to: 1 })];
    k('A3b "đã xem giấy tờ" phải đúng true: chữ "true" / số 1 → 400 CT_CHUA_XEM_GIAY_TO', a3b.every((r) => r.status === 400 && r.code === 'CT_CHUA_XEM_GIAY_TO'), a3b.map(moTa).join(' | '));
    const a2b = await ban([{ ...mon(A), unit_price: 1 }, { ...mon(B), unit_price: 1 }], theoCt(hsg.id, { giam_pt: 100, mien_so_mon: 5, mien_gia_toi_da: 999999 }));
    k('A2b ghi đơn thật (POST /orders) kèm giá / % / số món / tối đa tự khai → bỏ qua, 12.500', a2b.status === 200 && a2b.order?.total === 12500, `${moTa(a2b)} · ${a2b.order?.total}`);
    const tat = await taoCt({ ...HSG, ten: 'Tắt thử', dang_bat: false });
    const het = await taoCt({ ...HSG, ten: 'Hết hạn thử', khong_thoi_han: false, bat_dau: HOM_QUA, ket_thuc: HOM_QUA });
    const a4 = [await tinh({ items: [mon(A)], ...theoCt(tat.id) }), await tinh({ items: [mon(A)], ...theoCt(het.id) }), await tinh({ items: [mon(A)], ...theoCt(987654) })];
    k('A4 chương trình đang tắt / hết hạn hôm qua / không có → 400 CT_KHONG_HOP_LE', a4.every((r) => r.status === 400 && r.code === 'CT_KHONG_HOP_LE'), a4.map(moTa).join(' | '));
    // Kế hoạch §5 / P21–P23 (soát vòng 2): ngày bắt đầu / kết thúc tính CẢ ngày đó — bắt đầu và kết thúc HÔM NAY → chạy; bắt đầu NGÀY MAI → chưa chạy
    const MAI = addDaysToDateString(HOM_NAY, 1);
    const nayCt = await taoCt({ ...HSG, ten: 'Chỉ hôm nay', khong_thoi_han: false, bat_dau: HOM_NAY, ket_thuc: HOM_NAY });
    const maiCt = await taoCt({ ...HSG, ten: 'Từ ngày mai', khong_thoi_han: false, bat_dau: MAI, ket_thuc: MAI });
    const a4b = [await tinh({ items: [mon(A)], ...theoCt(nayCt.id) }), await tinh({ items: [mon(A)], ...theoCt(maiCt.id) })];
    k('A4b bắt đầu + kết thúc HÔM NAY → chạy (0đ); bắt đầu NGÀY MAI → 400 CT_KHONG_HOP_LE', !!nayCt.id && !!maiCt.id && a4b[0].status === 200 && a4b[0].total === 0
      && a4b[1].code === 'CT_KHONG_HOP_LE', `${nayCt.id}/${maiCt.id} · ` + a4b.map((r) => `${moTa(r)}·${r.total}`).join(' | '));
    // Kế hoạch K2: POST /orders tự khai bản chụp `ct_chup` (giam_pt 100, miễn 5) → bỏ qua — bản chụp chỉ đi qua tham số phiên
    const a10 = await ban([mon(A), mon(B)], theoCt(hsg.id, { ct_chup: { id: hsg.id, giam_pt: 100, mien_so_mon: 5, mien_gia_toi_da: null, mien_nhom: [], mien_mon: [],
      gioi_han_so: 99, ky: 'x' } }));
    k('A10 thân đơn tự khai ct_chup → bỏ qua, vẫn 12.500', a10.status === 200 && a10.order?.total === 12500, `${moTa(a10)} · ${a10.order?.total}`);
    const a5 = await ban([mon(A), mon(B)], theoCt(sn.id));
    k('A5 Sinh nhật (miễn 0, giảm 50 %): 15.000 + 12.500 = 27.500', a5.status === 200 && a5.order?.total === 27500 && J(await giaCt(a5)) === '[15000,12500]',
      `${moTa(a5)} · ${a5.order?.total}`);
    const a6 = await ban([mon(F), mon(F)], theoCt(hsg.id));
    k('A6 F 12.345 miễn + F 12.345 −50 %: số giảm 6.172,5 → 6.173 (C1 — làm tròn SỐ GIẢM nửa lên, SUA-TIEN-1) → giá 6.172 · tổng 6.172', a6.status === 200 && a6.order?.total === 6172,`${moTa(a6)} · ${a6.order?.total}`);
    const n1 = await ban([mon(A), mon(B)]);
    k('A7 (K5 đối chứng) đơn THƯỜNG cùng giỏ: 55.000, không pos_don_ct, gia_ct NULL, giam_ct NULL',
      n1.status === 200 && n1.order?.total === 55000 && !(await donCt(n1.order)) && J(await giaCt(n1)) === '[null,null]'
      && (await mot('SELECT giam_ct FROM pos_orders WHERE id = ?', [n1.order?.id]))?.giam_ct == null, `${moTa(n1)} · ${n1.order?.total} · ${J(await giaCt(n1))}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B · NT2 · Q1 · Q2] Món đầu = món người được miễn; topping trong giá tối đa; dòng số lượng 2');
  await chay('B', async () => {
    const b1 = await tinh({ items: [mon(C), mon(A)], ...theoCt(hsg.id) });
    k('B1 món đầu C 40.000 > tối đa 35.000 → 400 CT_MON_DAU_KHONG_HOP_LE', b1.status === 400 && b1.code === 'CT_MON_DAU_KHONG_HOP_LE', moTa(b1));
    const b2 = await ban([mon(B), mon(C)], theoCt(hsg.id));
    k('B2 B 25.000 miễn + C 40.000 −50 % = 20.000', b2.status === 200 && b2.order?.total === 20000, `${moTa(b2)} · ${b2.order?.total}`);
    const b3 = await ban([mon(A, 1, [[T, 1]]), mon(B)], theoCt(hsg.id));
    k('B3 (Q1 đổi) A 30.000 + topping 5.000 = 35.000 ≤ tối đa → cả hai MIỄN; B 12.500 → tổng 12.500 (topping −50 % thì ra 15.000)',
      b3.status === 200 && b3.order?.total === 12500, `${moTa(b3)} · ${b3.order?.total} · ${J(await giaCt(b3))}`);
    const b4 = await ban([mon(A, 1, [[T, 2]]), mon(B)], theoCt(hsg.id));
    k('B4 (Q1) A + 2 phần topping = 40.000 > 35.000 → khách trả phần vượt 5.000 + B 12.500 = 17.500 (topping miễn hết thì ra 12.500)',
      b4.status === 200 && b4.order?.total === 17500, `${moTa(b4)} · ${b4.order?.total} · ${J(await giaCt(b4))}`);
    // Soát vòng 3 (K3 — chia rồi làm tròn phải có bộ số LẺ, so số TÍNH TAY): A 30.000 + topping 5.000 × 3 = 45.000, tối đa 35.000 → phần vượt 10.000 chia 3 phần
    // topping → 3.333 / phần (làm tròn XUỐNG, nghiêng về khách) → topping 9.999 + B 12.500 = 22.499 (làm tròn lên thì 3.334 → 22.502)
    const b4b = await ban([mon(A, 1, [[T, 3]]), mon(B)], theoCt(hsg.id));
    k('B4b topping chia lẻ: A + 3 phần topping → phần vượt 10.000 / 3 = 3.333 mỗi phần (xuống), tổng 9.999 + 12.500 = 22.499',
      b4b.status === 200 && b4b.order?.total === 22499 && J(await giaCt(b4b)) === '[0,3333,12500]', `${moTa(b4b)} · ${b4b.order?.total} · ${J(await giaCt(b4b))}`);
    // Soát vòng 4 (K3): phần tối đa còn lại trừ DẦN qua từng loại topping — A 30.000 + T 5.000 + T2 6.000, tối đa 35.000 → A 0, T 0 (hết 5.000), T2 trả đủ 6.000;
    // + B 12.500 = 18.500 (mỗi topping lại thấy đủ 5.000 còn lại thì T2 chỉ 1.000 → 13.500)
    const b14 = await ban([mon(A, 1, [[T, 1], [T2, 1]]), mon(B)], theoCt(hsg.id));
    k('B14 ly miễn HAI loại topping: A + T 5.000 + T2 6.000, tối đa 35.000 → [0, 0, 6.000, 12.500], tổng 18.500',
      b14.status === 200 && b14.order?.total === 18500 && J(await giaCt(b14)) === '[0,0,6000,12500]', `${moTa(b14)} · ${b14.order?.total} · ${J(await giaCt(b14))}`);
    // Chủ quán 24.12 câu 1 = a: topping đã bật "Không cho vào các chương trình" → LUÔN giá thường, kể cả trên ly miễn / giảm; không ăn vào phần tối đa của ly.
    // T2 bật, đặt TRƯỚC T: T2 6.000 thường, T vẫn được 5.000 còn lại → 0 → 6.000 + 12.500 = 18.500. Theo ly (code cũ) TỔNG cũng 18.500 nhưng từng dòng sai
    // (T2 1.000, T 5.000) → so cả [gia_ct, ct_phan] từng dòng; T2 giá thường mà vẫn ăn phần tối đa → T 5.000 → 23.500. Ly người đi cùng: B miễn + A 15.000
    // + T2 6.000 (không −50 %) = 21.000 (theo ly thì 3.000 → 18.000).
    await db.run('UPDATE pos_products SET khong_vao_ct = 1 WHERE id = ?', [T2.id]);
    const b15 = [await ban([mon(A, 1, [[T2, 1], [T, 1]]), mon(B)], theoCt(hsg.id)), await ban([mon(B), mon(A, 1, [[T2, 1]])], theoCt(hsg.id))];
    const d15 = [await thu(() => dongDon(b15[0].order)), await thu(() => dongDon(b15[1].order))];
    await db.run('UPDATE pos_products SET khong_vao_ct = 0 WHERE id = ?', [T2.id]);
    k('B15 (chủ quán 24.12 câu 1 = a) topping T2 bật công tắc: trên ly miễn → 6.000 thường, không ăn phần tối đa (T vẫn 0) → 18.500; trên ly giảm → 6.000 (không −50 %) → 21.000',
      b15[0].status === 200 && b15[0].order?.total === 18500 && J(d15[0].map?.((d) => [d.gia_ct, d.ct_phan])) === '[[0,"mien"],[6000,"thuong"],[0,"mien"],[12500,"giam"]]'
      && b15[1].status === 200 && b15[1].order?.total === 21000 && J(d15[1].map?.((d) => [d.gia_ct, d.ct_phan])) === '[[0,"mien"],[15000,"giam"],[6000,"thuong"]]',
      `${b15.map((r) => `${moTa(r)}·${r.order?.total}`).join(' | ')} · ${J(d15)}`);
    const b5 = await ban([mon(A, 2)], theoCt(hsg.id));
    const d5 = await thu(() => dongDon(b5.order));
    k('B5 một dòng A × 2, miễn 1 → máy chủ tách 2 dòng: [0, 15.000], tổng 15.000', b5.status === 200 && b5.order?.total === 15000
      && J(d5.map?.((d) => [d.quantity, d.gia_ct])) === '[[1,0],[1,15000]]', `${moTa(b5)} · ${b5.order?.total} · ${J(d5)}`);
    const b6 = await ban([mon(A)], theoCt(hsg.id));
    k('B6 giỏ một món của người được miễn → tổng 0đ, đơn vẫn ghi', b6.status === 200 && b6.order?.total === 0, `${moTa(b6)} · ${b6.order?.total}`);
    const b9 = await ban([mon(B), mon(A, 1, [[T, 1]])], theoCt(hsg.id));
    k('B9 (Q1) topping của người đi cùng cũng −50 %: B miễn + A 15.000 + topping 2.500 = 17.500 (topping giá thường thì ra 20.000)',
      b9.status === 200 && b9.order?.total === 17500, `${moTa(b9)} · ${b9.order?.total} · ${J(await giaCt(b9))}`);
    await db.run("INSERT INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', 40000, 1.4)", [A.id]);
    const b10 = await ban([{ ...mon(A), co: 'lon' }, mon(B)], theoCt(hsg.id));
    await db.run("DELETE FROM pos_mon_co WHERE san_pham_id = ? AND co_ma = 'lon'", [A.id]);
    k('B10 (bảng lỗi: cỡ ly) món đầu cỡ Lớn 40.000 (cỡ Thường 30.000 ≤ tối đa) → miễn tới 35.000, khách trả 5.000 + B 12.500 = 17.500',
      b10.status === 200 && b10.order?.total === 17500, `${moTa(b10)} · ${b10.order?.total} · ${J(await giaCt(b10))}`);
    const toiDa = await taoCt({ ...HSG, ten: 'Tối đa đúng 30.000', mien_gia_toi_da: 30000 });
    const b7 = [await tinh({ items: [mon(A)], ...theoCt(toiDa.id) }), await tinh({ items: [mon(F), mon(A)], ...theoCt(toiDa.id) })];
    k('B7 (ngưỡng) món đầu giá = tối đa 30.000 → qua (0đ); tối đa 30.000 với F 12.345 đầu → qua, A sau −50 % = 15.000',
      b7[0].total === 0 && b7[1].total === 15000, b7.map((r) => `${moTa(r)}·${r.total}`).join(' | '));
    const nhom = await taoCt({ ...HSG, ten: 'Chỉ món B', mien_mon: [B.id] });
    const b8 = [await tinh({ items: [mon(A)], ...theoCt(nhom.id) }), await tinh({ items: [mon(B), mon(A)], ...theoCt(nhom.id) })];
    k('B8 món được miễn chỉ B: A đầu → CT_MON_DAU_KHONG_HOP_LE; B đầu → 0 + A 15.000', b8[0].code === 'CT_MON_DAU_KHONG_HOP_LE' && b8[1].total === 15000,
      b8.map((r) => `${moTa(r)}·${r.total}`).join(' | '));
    // Bảng lỗi phiếu: "miễn 2 món mà chỉ 1 món hợp lệ" — món miễn THỨ HAI cũng phải hợp lệ; giỏ ít món hơn số miễn vẫn qua (K5)
    const hai = await taoCt({ ...HSG, ten: 'Miễn hai', mien_so_mon: 2, gioi_han_so: 9 });
    const b11 = [await tinh({ items: [mon(A), mon(C)], ...theoCt(hai.id) }), await tinh({ items: [mon(A), mon(X), mon(B)], ...theoCt(hai.id) }),
      await tinh({ items: [mon(A), mon(B), mon(C)], ...theoCt(hai.id) }), await tinh({ items: [mon(A)], ...theoCt(hai.id) })];
    await db.run('UPDATE pos_products SET khong_vao_ct = 1 WHERE id = ?', [X.id]);
    const b11x = await tinh({ items: [mon(A), mon(X), mon(B)], ...theoCt(hai.id) });
    await db.run('UPDATE pos_products SET khong_vao_ct = 0 WHERE id = ?', [X.id]);
    k('B11 miễn 2: [A, C 40.000 > tối đa] → CT_MON_DAU_KHONG_HOP_LE (món THỨ HAI); [A, X, B] → 0 + 0 + 12.500; X bật "không vào chương trình" ở vị trí 2 → chặn;'
      + ' [A, B, C] → 0 + 0 + 20.000; giỏ 1 món [A] → 0 (qua)', b11[0].code === 'CT_MON_DAU_KHONG_HOP_LE' && b11[1].total === 12500 && b11x.code === 'CT_MON_DAU_KHONG_HOP_LE'
      && b11[2].total === 20000 && b11[3].status === 200 && b11[3].total === 0, [...b11, b11x].map((r) => `${moTa(r)}·${r.total}`).join(' | '));
    // Kế hoạch B9 / bảng lỗi: giá tối đa TRỐNG = miễn hết (món đắt mấy cũng 0đ)
    const trong = await taoCt({ ...HSG, ten: 'Tối đa trống', mien_so_mon: 2, mien_gia_toi_da: null, gioi_han_so: 9 });
    const b12 = await tinh({ items: [mon(C), mon(A, 1, [[T, 2]]), mon(B)], ...theoCt(trong.id) });
    k('B12 giá tối đa trống (miễn hết): C 40.000 → 0; A 30.000 + 2 phần topping → 0; B 25.000 → 12.500; tổng 12.500',
      !!trong.id && b12.status === 200 && b12.total === 12500, `id ${trong.id} · ${moTa(b12)}·${b12.total}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C · luật a · P1–P4 · P9–P14] Một ưu đãi; ba công tắc; không gộp; chỉ tại quầy');
  await chay('C', async () => {
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('CTTIEN5', 'fixed', 5000, 0, 0, 1)");
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('CTPT10', 'percent', 10, 0, 0, 1)");
    const c1 = await tinh({ items: [mon(A), mon(B)], ...theoCt(hsg.id), discount_code: 'CTTIEN5' });
    k('C1 (P9) công tắc voucher TẮT + mã tiền → 400 CT_MOT_UU_DAI', c1.status === 400 && c1.code === 'CT_MOT_UU_DAI', moTa(c1));
    const vang = await khachVang();
    const c2 = await ban([mon(A), mon(B)], theoCt(hsg.id, { customer_phone: vang }));
    k('C2 (P1) khách Vàng 10 %, công tắc hạng TẮT → vẫn 12.500 (không hạng)', c2.status === 200 && c2.order?.total === 12500, `${moTa(c2)} · ${c2.order?.total}`);
    const tatHang = await taoCt({ ...HSG, ten: 'Hạng tắt còn % cũ', gioi_han_so: 9, cong_hang: false, hang_pt: { [VANG]: 5 } });
    const c2b = await ban([mon(A), mon(B)], theoCt(tatHang.id, { customer_phone: vang }));
    k('C2b (P1) công tắc hạng TẮT mà chương trình còn lưu % hạng (5 %) → vẫn 12.500 (công tắc thắng)', c2b.status === 200 && c2b.order?.total === 12500,
      `${moTa(c2b)} · ${c2b.order?.total}`);
    const gv = Number(new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(11, 13));
    for (const [key, v] of [['flash_enabled', 'true'], ['flash_start', `${String(gv).padStart(2, '0')}:00`], ['flash_end', `${String((gv + 2) % 24).padStart(2, '0')}:00`],
      ['flash_percent', 20], ['flash_product_keys', J([A, B].map((p) => `${p.sx_product_type}_${p.sx_product_id}`))]]) await datCaiDat(key, v);
    const c3 = await tinh({ items: [mon(A), mon(B)], ...theoCt(hsg.id) });
    const c3n = await tinh({ items: [mon(A), mon(B)] });
    await datCaiDat('flash_enabled', 'false');
    k('C3 Giờ vàng 20 % đang chạy: đơn chương trình vẫn 12.500; đối chứng đơn thường 44.000', c3.total === 12500 && c3n.total === 44000, `${c3.total} · ${c3n.total}`);
    const c4 = [await tinh({ items: [mon(A)], ...theoCt(hsg.id), gift_card: { menh_gia_id: 1, so_luong: 1 }, customer_phone: vang }),
      await tinh({ items: [mon(A)], ...theoCt(hsg.id), membership_buy: { tier_id: VANG, so_thang: 3 }, customer_phone: vang })];
    k('C4 đơn chương trình gộp gift card / mua thẻ → 400 CT_KHONG_GOP (mua gói đã chặn sẵn GOI_TAM_DUNG ở cửa taoDon)', c4.every((r) => r.status === 400 && r.code === 'CT_KHONG_GOP'), c4.map(moTa).join(' | '));
    const c5 = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [mon(A)], ...theoCt(hsg.id) } }, chu.username, { kenh: 'APP' }));
    k('C5 (luật d) phiên kênh App mang chương trình → 400 CT_CHI_TAI_QUAN', c5?.status === 400 && c5?.body?.code === 'CT_CHI_TAI_QUAN', J(c5).slice(0, 200));
    const mo = await taoCt({ ...HSG, ten: 'Cộng hạng + voucher', gioi_han_so: 9, cong_hang: true, hang_pt: { [VANG]: 5 }, cho_voucher: true, tich_diem: true });
    const c6 = await ban([mon(A, 1, [[T, 2]]), mon(B)], theoCt(mo.id, { customer_phone: vang }));
    const d6 = await thu(() => dongDon(c6.order));
    k('C6 (P2) công tắc hạng BẬT, Vàng 5 % của chương trình: vượt 5.000 → 4.750; B 12.500 → 11.875; ly miễn 0 → tổng 16.625 (5 % trên giá chương trình)',
      c6.status === 200 && c6.order?.total === 16625, `${moTa(c6)} · ${c6.order?.total} · ${J(d6)}`);
    const c7 = await ban([mon(A), mon(B)], theoCt(mo.id, { customer_phone: vang, discount_code: 'CTTIEN5' }));
    k('C7 (P10) công tắc voucher BẬT + mã tiền 5.000 cả đơn: 12.500 → hạng 5 % 11.875 → − 5.000 = 6.875', c7.status === 200 && c7.order?.total === 6875,
      `${moTa(c7)} · ${c7.order?.total}`);
    const c8 = await tinh({ items: [mon(A), mon(B)], ...theoCt(mo.id), discount_code: 'CTPT10' });
    k('C8 (P11) mã % → 400 CT_KHONG_VOUCHER_PT (mã % không bao giờ áp lên chương trình)', c8.status === 400 && c8.code === 'CT_KHONG_VOUCHER_PT', moTa(c8));
    const c9 = await ban([mon(A)], theoCt(mo.id, { discount_code: 'CTTIEN5' }));
    k('C9 (P13) mã tiền trên đơn 0đ (chỉ món miễn) → mã không tiêu, đơn 0đ', c9.status === 200 && c9.order?.total === 0
      && await so("SELECT used_count FROM pos_discount_codes WHERE code = 'CTTIEN5'") === 1, `${moTa(c9)} · ${c9.order?.total}`);
    // Soát vòng 2 (K3): /tinh-thu lọc thân theo danh sách trắng (orders.js TRUONG_TINH_THU) nên công tắc tự khai không bao giờ tới cửa chương trình —
    // thử ở đường ghi đơn thật POST /orders (nhận nguyên thân); số tiền mặt = 12.500 nên máy chủ tính khác là lộ ở tổng đơn.
    const c10 = await goi('POST', '/pos/orders', { customer_name: 'Tự khai công tắc', items: [mon(A), mon(B)], payment_method: 'cash', cash_amount: 12500,
      ...theoCt(hsg.id), customer_phone: await khachVang(), cong_hang: true, hang_pt: { [VANG]: 50 }, tich_diem: true, cho_voucher: true });
    k('C10 (P14) POST /orders tự khai công tắc / % hạng → bỏ qua, đơn 12.500, 0 điểm', c10.status === 200 && c10.order?.total === 12500
      && await diemDon(c10.order) === 0, `${moTa(c10)} · ${c10.order?.total} · điểm ${await diemDon(c10.order)}`);
    // P4 (đã duyệt): đơn chương trình LUÔN cộng dồn hạng + mã — cài đặt "mã tiền không dùng chung với giá hạng" (uudai_chung_hang_fixed = 0) không đổi gì
    await datCaiDat('uudai_chung_hang_fixed', '0');
    const c11 = await ban([mon(A), mon(B)], theoCt(mo.id, { customer_phone: vang, discount_code: 'CTTIEN5' }));
    const c11n = await tinh({ items: [mon(B)], customer_phone: vang, discount_code: 'CTTIEN5' });
    await datCaiDat('uudai_chung_hang_fixed', '1');
    k('C11 (P4) cài đặt mã tiền "không dùng chung với hạng": đơn chương trình vẫn 12.500 → 11.875 → − 5.000 = 6.875; đối chứng đơn thường chỉ một ưu đãi (20.000)',
      c11.status === 200 && c11.order?.total === 6875 && c11n.total === 20000, `${moTa(c11)} · ${c11.order?.total} · thường ${c11n.total}`);
    // I20 (trọng tài voucher): cột discount của đơn chương trình gồm giam_ct — phân rã discount − flash − hạng phải trừ cả giam_ct (K4: hoaDon / tienDaTra / I20)
    const vc = require(path.join(MAY_CHU, 'utils', 'voucherCode.js'));
    const sV = sdtMoi();
    const tV = await db.beginTransaction();
    let maV = null;
    try { maV = (await vc.phatVoucher(tV, { ten: 'CT ví 5k', kieu: 'tien', gia_tri: 5000, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null, han_ngay: 30,
      chinh_chu: 0, id: null }, sV, 'tay', {})).code; await tV.commit(); } catch (e) { await tV.rollback(); maV = 'lỗi ' + e.message; }
    const c12 = await ban([mon(A), mon(B)], theoCt(mo.id, { customer_phone: sV, vouchers: [maV] }));
    const lechV = await thu(() => BAT_BIEN.I20(q, {}));
    k('C12 (K4) đơn chương trình + voucher ví 5.000: 12.500 − 5.000 = 7.500, voucher tiêu; I20 KHÔNG báo đơn này', c12.status === 200 && c12.order?.total === 7500
      && await so('SELECT COUNT(*) FROM pos_voucher_grants WHERE code = ? AND used_order_id = ?', [maV, c12.order?.id ?? -1]) === 1
      && Array.isArray(lechV) && !lechV.some((x) => x.includes(c12.order?.code)), `${moTa(c12)} · ${c12.order?.total} · ${J(lechV).slice(0, 200)}`);
    // Kế hoạch P13 (soát vòng 2): voucher ví LỚN hơn phần còn lại → kẹp (12.500, không âm); đơn 0đ (chỉ món miễn) → voucher KHÔNG tiêu
    const phat = async (s, giaTri) => {
      const t = await db.beginTransaction();
      try { const m = (await vc.phatVoucher(t, { ten: 'CT ví ' + giaTri, kieu: 'tien', gia_tri: giaTri, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null,
        han_ngay: 30, chinh_chu: 0, id: null }, s, 'tay', {})).code; await t.commit(); return m; } catch (e) { await t.rollback(); return 'lỗi ' + e.message; }
    };
    const sK = sdtMoi(), maK = await phat(sK, 20000), ma0 = await phat(sK, 20000);
    const c13 = await ban([mon(A), mon(B)], theoCt(mo.id, { customer_phone: sK, vouchers: [maK] }));
    const c13b = await ban([mon(A)], theoCt(mo.id, { customer_phone: sK, vouchers: [ma0] }));
    // đơn 0đ + voucher: đường voucher dùng chung (orders.js tienMonThuong theo gia_ct = 0) từ chối 400 MA_KHONG_AP_MON_THUONG — voucher KHÔNG tiêu (Phát hiện: chữ lỗi)
    k('C13 (P13) voucher 20.000 trên phần còn 12.500 → tổng 0, voucher ghi giảm 12.500 (kẹp); đơn 0đ chỉ món miễn + voucher → 400, voucher KHÔNG tiêu',
      c13.status === 200 && c13.order?.total === 0 && await so('SELECT so_tien_giam FROM pos_voucher_grants WHERE code = ? AND used_order_id = ?', [maK, c13.order?.id ?? -1]) === 12500
      && c13b.status === 400 && c13b.code === 'MA_KHONG_AP_MON_THUONG' && await so('SELECT COUNT(*) FROM pos_voucher_grants WHERE code = ? AND used_order_id IS NOT NULL', [ma0]) === 0,
      `${moTa(c13)} · ${c13.order?.total} · ${moTa(c13b)} · ${c13b.order?.total}`);
    // Kế hoạch P3: hạng Vàng HẾT HẠN → % hạng của chương trình là 0 (12.500, không 11.875)
    const sH = sdtMoi();
    await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?)', [sH, 'Khách hết hạng ' + sH]);
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Vàng thử CT', 100000, NULL, '2025-01-01T00:00:00', '2025-04-01T00:00:00')`, [sH, VANG]);
    const c14 = await tinh({ items: [mon(A), mon(B)], ...theoCt(mo.id), customer_phone: sH });
    k('C14 (P3) khách Vàng đã hết hạn + chương trình cộng hạng 5 % → 0 %: 12.500', c14.status === 200 && c14.total === 12500, `${moTa(c14)} · ${c14.total}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D · NT4 · P5–P8] Điểm — tắt: 0 mọi đường; bật: theo luật điểm trên tiền thật');
  await chay('D', async () => {
    const s = sdtMoi();
    const d1 = await ban([mon(A), mon(B), mon(C)], theoCt(hsg.id, { customer_phone: s }));
    k('D1 tích điểm TẮT, có SĐT, đơn 32.500 → 0 điểm; tien_hang_diem 0', d1.status === 200 && await diemDon(d1.order) === 0
      && await so('SELECT tien_hang_diem FROM pos_orders WHERE id = ?', [d1.order?.id]) === 0, `${moTa(d1)} · ${await diemDon(d1.order)}`);
    const t1 = await tinh({ items: [mon(A), mon(B), mon(C)], ...theoCt(hsg.id), customer_phone: sdtMoi() });
    k('D2 báo giá đơn chương trình tắt điểm: diem_du_kien 0', t1.chiTiet ? t1.chiTiet.diem_du_kien === 0 : t1.diem_du_kien === 0, J(t1).slice(0, 200));
    const bat = await taoCt({ ...HSG, ten: 'Có tích điểm', gioi_han_so: 9, tich_diem: true });
    const d3 = await ban([mon(A), mon(B), mon(C)], theoCt(bat.id, { customer_phone: sdtMoi() }));
    k('D3 tích điểm BẬT: 12.500 + 20.000 = 32.500 → 3 điểm (1 điểm / 10.000đ, tiền thật sau chương trình)', d3.status === 200 && d3.order?.total === 32500
      && await diemDon(d3.order) === 3, `${moTa(d3)} · ${d3.order?.total} · ${await diemDon(d3.order)}`);
    const lech = await thu(() => BAT_BIEN.I23(q, {}));
    k('D4 I23 (bất biến mới) sạch sau các đơn trên', Array.isArray(lech) && lech.length === 0, J(lech).slice(0, 300));
    if (d1.order?.id) await db.run('UPDATE pos_orders SET tien_hang_diem = 32500 WHERE id = ?', [d1.order.id]);
    const lech2 = await thu(() => BAT_BIEN.I23(q, {}));
    if (d1.order?.id) await db.run('UPDATE pos_orders SET tien_hang_diem = 0 WHERE id = ?', [d1.order.id]);
    k('D5 cài tay tien_hang_diem 32.500 cho đơn tắt điểm → I23 báo lệch đúng đơn đó', Array.isArray(lech2) && lech2.some((x) => x.includes(d1.order?.code)), J(lech2).slice(0, 300));
    // Kế hoạch 9.2: tích điểm BẬT = như đơn thường — đợt NHÂN ĐIỂM (DIEM-HESO-3) vẫn áp (khác đợt GIẢM GIÁ: luật a không áp)
    const dotD = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, he_so_diem, tao_luc) VALUES ('Nhân điểm CT', ?, ?, 'ca_hai', 1, 2, ?)",
      [HOM_NAY, HOM_NAY, getNow()])).lastInsertRowid);
    await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, 0, 1)', [dotD, C.id]);
    const d6 = await ban([mon(A), mon(B), mon(C)], theoCt(bat.id, { customer_phone: sdtMoi() }));
    await db.run('DELETE FROM pos_dot_giam_mon WHERE dot_id = ?', [dotD]);
    await db.run('DELETE FROM pos_dot_giam WHERE id = ?', [dotD]);
    k('D6 (9.2) tích điểm BẬT + đợt nhân điểm ×2 cho C: tổng 32.500; điểm (12.500 + 20.000 × 2) = 52.500 → 5 điểm (không đợt: 3)', d6.status === 200
      && d6.order?.total === 32500 && await diemDon(d6.order) === 5, `${moTa(d6)} · ${d6.order?.total} · ${await diemDon(d6.order)}`);
    // Soát vòng 2 (thay ca dò chữ L7): trọng tài I8 chạy THẬT trên đơn chương trình bật điểm + ly nhân điểm ×2 có topping + đền. Ly A cỡ Lớn 40.000 (cỡ
    // Thường 30.000 ≤ tối đa 35.000) → ly trả 5.000 (gia_ct), topping 5.000 giá thường → tỉ lệ giá ly / (ly + topping) theo giá chương trình 5/10 khác theo
    // giá gốc 40/45: trọng tài đọc sai giá thì lệch.
    const bat7 = await taoCt({ ...HSG, ten: 'Điểm + đền', gioi_han_so: 9, tich_diem: true });
    const dot7 = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, he_so_diem, tao_luc) VALUES ('Nhân điểm A', ?, ?, 'ca_hai', 1, 2, ?)",
      [HOM_NAY, HOM_NAY, getNow()])).lastInsertRowid);
    await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, 0, 1)', [dot7, A.id]);
    await db.run("INSERT INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', 40000, 1.4)", [A.id]);
    const d7 = await ban([{ ...mon(A, 1, [[T, 1]]), co: 'lon' }, mon(B)], theoCt(bat7.id, { customer_phone: sdtMoi() }));
    await db.run("DELETE FROM pos_mon_co WHERE san_pham_id = ? AND co_ma = 'lon'", [A.id]);
    await db.run('DELETE FROM pos_dot_giam_mon WHERE dot_id = ?', [dot7]);
    await db.run('DELETE FROM pos_dot_giam WHERE id = ?', [dot7]);
    const den7 = await goi('POST', '/pos/damages', { order_id: d7.order?.id ?? -1, product_code: A.code, co_ma: 'lon', quantity: 1, reason: 'damaged', action: 'refund',
      refund_amount: 8000 });
    const dong7 = await thu(() => dongDon(d7.order));
    const lech7 = await thu(() => BAT_BIEN.I8(q, {}));
    const lechDon7 = Array.isArray(lech7) ? lech7.filter((x) => String(x).includes(d7.order?.code)) : lech7;
    k('D7 (I8 chạy thật) đơn bật điểm, ly A cỡ Lớn miễn tới 35.000 (gia_ct 5.000) + topping 5.000, B 12.500, A nhân điểm ×2, đền A 8.000 → I8 KHÔNG lệch ở đơn này',
      d7.status === 200 && d7.order?.total === 22500 && den7.status === 200 && J(dong7.map?.((d) => d.gia_ct)) === '[5000,5000,12500]'
      && Array.isArray(lechDon7) && lechDon7.length === 0, `${moTa(d7)} · ${d7.order?.total} · ${moTa(den7)} · ${J(dong7)} · ${J(lechDon7).slice(0, 240)}`);
    // Soát vòng 3 (vế thứ hai của ca dò chữ L7 cũ — K3): trọng tài GIỮ 0đ của ly miễn (không NULLIF về giá gốc). Ly A 30.000 miễn hẳn (gia_ct 0) + topping 5.000 × 4
    // (vượt 15.000 → 3.750 / phần) + B 12.500 = 27.500 → 2 điểm; A nhân điểm ×2; đền A 9.000. Trừ điểm = trần(2 × đền quy đổi / 27.500): giữ 0đ → phần nhân thêm
    // 0 → trần(2 × 9.000 / 27.500 = 0,65) = 1; NULLIF → + round(9.000 × 30.000 / 45.000) = 6.000 → trần(2 × 15.000 / 27.500 = 1,09) = 2 → lệch. (Bản 2 topping
    // 1 điểm: trần luôn ra 1 — bậc điểm che lỗi, đột biến SỐNG; số chọn để hai cách rơi hai bậc, K3.)
    const dot7b = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, he_so_diem, tao_luc) VALUES ('Nhân điểm A 2', ?, ?, 'ca_hai', 1, 2, ?)",
      [HOM_NAY, HOM_NAY, getNow()])).lastInsertRowid);
    await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, 0, 1)', [dot7b, A.id]);
    const d7b = await ban([mon(A, 1, [[T, 4]]), mon(B)], theoCt(bat7.id, { customer_phone: sdtMoi() }));
    await db.run('DELETE FROM pos_dot_giam_mon WHERE dot_id = ?', [dot7b]);
    await db.run('DELETE FROM pos_dot_giam WHERE id = ?', [dot7b]);
    const den7b = await goi('POST', '/pos/damages', { order_id: d7b.order?.id ?? -1, product_code: A.code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 9000 });
    const dong7b = await thu(() => dongDon(d7b.order));
    const lech7b = await thu(() => BAT_BIEN.I8(q, {}));
    const lechDon7b = Array.isArray(lech7b) ? lech7b.filter((x) => String(x).includes(d7b.order?.code)) : lech7b;
    k('D7b (I8 giữ 0đ ly miễn) ly A miễn hẳn (gia_ct 0) + 4 topping 3.750, A nhân điểm ×2, đền A 9.000 → I8 KHÔNG lệch ở đơn này',
      d7b.status === 200 && d7b.order?.total === 27500 && den7b.status === 200 && J(dong7b.map?.((d) => d.gia_ct)) === '[0,3750,12500]'
      && Array.isArray(lechDon7b) && lechDon7b.length === 0, `${moTa(d7b)} · ${d7b.order?.total} · ${moTa(den7b)} · ${J(dong7b)} · ${J(lechDon7b).slice(0, 240)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E · NT3] Lượt theo SĐT + kỳ, trong giao dịch ghi đơn; huỷ trả lượt');
  await chay('E', async () => {
    const s = sdtMoi();
    const e1 = await ban([mon(A), mon(B)], theoCt(hsg.id, { customer_phone: s }));
    const e2 = await tinh({ items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: ` ${s.slice(0, 4)} ${s.slice(4)} ` });
    const e2b = await goi('POST', '/pos/orders', { items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: s, payment_method: 'cash', cash_amount: 12500 });
    k('E1 lượt 1 / năm: đơn 1 qua; đơn 2 cùng SĐT (viết có khoảng trắng) → 400 CT_HET_LUOT ở tính thử lẫn ghi', e1.status === 200 && e2.code === 'CT_HET_LUOT'
      && e2b.status === 400 && e2b.code === 'CT_HET_LUOT', [e1, e2, e2b].map(moTa).join(' | '));
    // Soát vòng 3 (K3/K4 — chiều ngược): SĐT viết LẠ ở đơn GHI trước → sổ lượt lưu SĐT chuẩn; đơn sau viết chuẩn vẫn bị chặn
    const sL = sdtMoi();
    const e1c = await ban([mon(A), mon(B)], theoCt(hsg.id, { customer_phone: ` ${sL.slice(0, 4)} ${sL.slice(4)} ` }));
    const e1d = await goi('POST', '/pos/orders', { items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: sL, payment_method: 'cash', cash_amount: 12500 });
    k('E1b đơn 1 viết " 0936 7xxxxx " qua, sổ lượt lưu SĐT chuẩn; đơn 2 viết liền → 400 CT_HET_LUOT', e1c.status === 200 && e1d.status === 400
      && e1d.code === 'CT_HET_LUOT' && await so('SELECT COUNT(*) FROM pos_don_ct WHERE sdt = ?', [sL]) === 1, [e1c, e1d].map(moTa).join(' | '));
    const e3 = [await ban([mon(A)], theoCt(hsg.id)), await ban([mon(A)], theoCt(hsg.id))];
    k('E2 không SĐT → không đếm lượt (hai đơn đều qua)', e3.every((r) => r.status === 200), e3.map(moTa).join(' | '));
    const h = e1.order ? await goi('PUT', `/pos/orders/${e1.order.id}/cancel`, { ly_do_ma: 'pha_nham' }) : e1;
    const e4 = await ban([mon(A), mon(B)], theoCt(hsg.id, { customer_phone: s }));
    k('E3 (Q3) huỷ đơn 1 → lượt trả lại, đơn mới cùng SĐT qua', h.status === 200 && e4.status === 200, `${moTa(h)} · ${moTa(e4)}`);
    const s2 = sdtMoi();
    const than = { customer_name: 'Đua', items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: s2, payment_method: 'cash', cash_amount: 12500 };
    const dua = await Promise.all([goi('POST', '/pos/orders', than), goi('POST', '/pos/orders', than)]);
    k('E4 hai quầy cùng bấm lượt cuối một SĐT → đúng 1 đơn qua, đơn kia CT_HET_LUOT; sổ lượt 1 dòng', dua.filter((r) => r.status === 200).length === 1
      && dua.some((r) => r.code === 'CT_HET_LUOT') && await so('SELECT COUNT(*) FROM pos_don_ct WHERE sdt = ?', [s2]) === 1, dua.map(moTa).join(' | '));
    const qua = dua.find((r) => r.status === 200);
    const xoa = qua?.order ? await goi('DELETE', `/pos/orders/${qua.order.id}`) : qua;
    const e5 = await ban([mon(A), mon(B)], theoCt(hsg.id, { customer_phone: s2 }));
    k('E5 (K4 — đường song song của huỷ) chủ quán XOÁ đơn → dòng sổ lượt đi theo (không mồ côi), đơn mới cùng SĐT qua', xoa.status === 200 && e5.status === 200
      && await so('SELECT COUNT(*) FROM pos_don_ct WHERE order_id = ?', [qua?.order?.id ?? -1]) === 0, `${moTa(xoa)} · ${moTa(e5)}`);
    // E6 — đua TẤT ĐỊNH (kho thử chạy tuần tự nên E4 không ép được hai bước kiểm trước chồng nhau): bài giữ khoá ghi, cài một lượt CHƯA commit cho SĐT s3;
    // đơn s3 qua bước kiểm trước (đọc bản đã commit: 0 lượt) rồi đứng chờ khoá; bài commit → câu ghi sổ lượt CÓ ĐIỀU KIỆN phải thấy lượt đó và từ chối.
    const s3 = sdtMoi();
    const thuong = await ban([mon(A)], {});
    const ky = (await mot('SELECT ky FROM pos_don_ct WHERE chuong_trinh_id = ? LIMIT 1', [hsg.id]))?.ky;
    const T = await db.beginTransaction();
    await T.run("INSERT INTO pos_don_ct (order_id, chuong_trinh_id, ten_ct, sdt, ky, luc) VALUES (?, ?, 'cài tay', ?, ?, '2026-01-01T00:00:00')", [thuong.order?.id ?? -1, hsg.id, s3, ky]);
    let veTruoc = false;
    const p6 = goi('POST', '/pos/orders', { customer_name: 'Đua 2', items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: s3, payment_method: 'cash', cash_amount: 12500 });
    p6.then(() => { veTruoc = true; }, () => { veTruoc = true; });
    await new Promise((r) => setTimeout(r, 300));
    const choKhoa = !veTruoc;
    await T.commit();
    const e6 = await p6;
    k('E6 (NT3) đơn đã qua kiểm trước, đứng chờ khoá ghi; lượt cuối bị dùng ngay trước khi ghi → 400 CT_HET_LUOT, sổ s3 chỉ 1 dòng (cài tay)', choKhoa
      && e6.status === 400 && e6.code === 'CT_HET_LUOT' && await so('SELECT COUNT(*) FROM pos_don_ct WHERE sdt = ?', [s3]) === 1, `chờ khoá ${choKhoa} · ${moTa(e6)}`);
    await db.run("DELETE FROM pos_don_ct WHERE sdt = ? AND ten_ct = 'cài tay'", [s3]);   // dòng cài tay nằm trên đơn thường — dọn để I23 (H2) sạch
    // Soát vòng 4 (K3 — mỗi vế của câu đếm lượt chuongTrinh.SQL_LUOT một ca; K5 — đều là luồng hợp lệ "phải KHÔNG bị chặn"): vế nào bị nới thành luôn đúng
    // thì khách hợp lệ bị CT_HET_LUOT oan. Phiên tạo bằng giuCho.taoPhien (đường quầy thật — client/src/utils/api.js tạo đơn qua phiên).
    const phienCt = (ct, sdt) => thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { customer_name: 'Giữ lượt', items: [mon(A), mon(B)], ...theoCt(ct.id),
      customer_phone: sdt } }, chu.username));
    const banLai = (ct, sdt) => ban([mon(A), mon(B)], theoCt(ct.id, { customer_phone: sdt }));
    const s7 = sdtMoi();
    const e7a = await banLai(hsg, s7);
    await db.run("UPDATE pos_don_ct SET ky = '2000' WHERE order_id = ?", [e7a.order?.id ?? -1]);
    const e7 = await banLai(hsg, s7);
    k('E7 (vế kỳ) lượt đã dùng ở KỲ trước (sổ ghi kỳ 2000) → đơn kỳ này cùng SĐT qua, 12.500', e7a.status === 200 && e7.status === 200 && e7.order?.total === 12500,
      `${moTa(e7a)} · ${moTa(e7)}`);
    const khac = await taoCt({ ...HSG, ten: 'Chương trình khác' });
    const s8 = sdtMoi();
    const e8 = [await banLai(hsg, s8), await banLai(khac, s8)];
    k('E8 (vế chương trình) SĐT đã dùng hết lượt Học sinh giỏi → chương trình khác (giới hạn 1) cùng SĐT vẫn qua', !!khac.id && e8.every((r) => r.status === 200),
      e8.map(moTa).join(' | '));
    const s9 = [sdtMoi(), sdtMoi()];
    const p9 = [await phienCt(hsg, s9[0]), await phienCt(hsg, s9[1])];
    await db.run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy' WHERE id = ?", [p9[0]?.body?.phien?.id ?? -1]);
    await db.run("UPDATE pos_phien_thanh_toan SET trang_thai = 'loi' WHERE id = ?", [p9[1]?.body?.phien?.id ?? -1]);
    const e9 = [await banLai(hsg, s9[0]), await banLai(hsg, s9[1])];
    k('E9 (vế trạng thái phiên) phiên QR đã HUỶ / LỖI (còn trong 10 phút) không giữ lượt → bán lại cùng SĐT qua', p9.every((p) => !!p?.body?.phien)
      && e9.every((r) => r.status === 200), `${p9.map((p) => J(p).slice(0, 80)).join(' | ')} · ${e9.map(moTa).join(' | ')}`);
    const s10 = [sdtMoi(), sdtMoi()];
    const p10 = [await phienCt(khac, s10[0]), await phienCt(hsg, s10[1])];
    await db.run("UPDATE pos_phien_thanh_toan SET ct_chup = json_set(ct_chup, '$.ky', '2000') WHERE id = ?", [p10[1]?.body?.phien?.id ?? -1]);
    const e10 = [await banLai(hsg, s10[0]), await banLai(hsg, s10[1])];
    for (const p of p10) await db.run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy' WHERE id = ?", [p?.body?.phien?.id ?? -1]);   // dọn phiên chờ
    k('E10 (vế bản chụp phiên) phiên đang chờ của chương trình KHÁC / của KỲ khác không giữ lượt Học sinh giỏi → cùng SĐT qua', p10.every((p) => !!p?.body?.phien)
      && e10.every((r) => r.status === 200), `${p10.map((p) => J(p).slice(0, 80)).join(' | ')} · ${e10.map(moTa).join(' | ')}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[F · Q8 · Q9 · P15] Phiên thanh toán: chụp cài đặt, giữ lượt');
  await chay('F', async () => {
    const s = sdtMoi();
    const p = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { customer_name: 'Phiên', items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: s } }, chu.username));
    k('F1 tạo phiên đơn chương trình: tổng 12.500, ct_chup do máy chủ ghi', p?.body?.phien?.tong === 12500
      && !!(await mot('SELECT ct_chup FROM pos_phien_thanh_toan WHERE id = ?', [p?.body?.phien?.id ?? -1]))?.ct_chup, J(p).slice(0, 200));
    const chen = await tinh({ items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: s });
    k('F2 phiên đang chờ giữ lượt: đơn khác cùng SĐT → CT_HET_LUOT', chen.code === 'CT_HET_LUOT', moTa(chen));
    await goi('PUT', `/pos/chuong-trinh/${hsg.id}`, { giam_pt: 10 });
    const ch = p?.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p.body.phien.id]), 'tien_mat',
      { khachDua: 20000, nguoi: chu.username })) : { loi: 'không phiên' };
    await goi('PUT', `/pos/chuong-trinh/${hsg.id}`, { giam_pt: 50 });
    const o = ch?.body?.order;
    k('F3 chủ quán đổi 50 % → 10 % lúc phiên chờ → chốt vẫn 12.500 theo bản chụp (không 22.500)', o?.total === 12500, J(ch).slice(0, 240));
    // Q14 (kế hoạch K4): chốt muộn — QR hết hạn, trong lúc đó SĐT dùng lượt cuối ở đơn khác, rồi tiền về → xác nhận tay: đơn VẪN ghi + nhật ký vượt lượt
    const s4 = sdtMoi();
    const p4 = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { customer_name: 'Chốt muộn', items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: s4 } }, chu.username));
    await db.run("UPDATE pos_phien_thanh_toan SET het_han = '2000-01-01T00:00:00' WHERE id = ?", [p4?.body?.phien?.id ?? -1]);
    const f4a = await ban([mon(A), mon(B)], theoCt(hsg.id, { customer_phone: s4 }));
    const f4 = p4?.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p4.body.phien.id]), 'tay',
      { muon: true, nguoi: chu.username, lyDo: 'tiền về muộn' })) : { loi: 'không phiên' };
    const o4 = f4?.body?.order;
    k('F4 (Q14) chốt muộn khi lượt đã hết (phiên hết hạn, SĐT vừa dùng lượt ở đơn khác) → đơn VẪN ghi 12.500, sổ 2 dòng, nhật ký đơn "ct_vuot_luot"',
      f4a.status === 200 && f4?.status === 200 && await so('SELECT total FROM pos_orders WHERE id = ?', [o4?.id ?? -1]) === 12500
      && await so('SELECT COUNT(*) FROM pos_don_ct WHERE sdt = ?', [s4]) === 2
      && await so("SELECT COUNT(*) FROM pos_order_log WHERE order_id = ? AND loai = 'ct_vuot_luot'", [o4?.id ?? -1]) === 1, `${moTa(f4a)} · ${J(f4).slice(0, 240)}`);
    // Soát vòng 2 — cặp "phải KHÔNG": chốt muộn khi CÒN lượt và chốt thường (F3) → KHÔNG ghi nhật ký vượt lượt
    const s4b = sdtMoi();
    const p4b = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { customer_name: 'Chốt muộn còn lượt', items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: s4b } },
      chu.username));
    await db.run("UPDATE pos_phien_thanh_toan SET het_han = '2000-01-01T00:00:00' WHERE id = ?", [p4b?.body?.phien?.id ?? -1]);
    const f4b = p4b?.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p4b.body.phien.id]), 'tay',
      { muon: true, nguoi: chu.username, lyDo: 'tiền về muộn' })) : { loi: 'không phiên' };
    const o4b = f4b?.body?.order;
    const vuot = (id) => so("SELECT COUNT(*) FROM pos_order_log WHERE order_id = ? AND loai = 'ct_vuot_luot'", [id ?? -1]);
    k('F4b chốt muộn khi CÒN lượt → đơn ghi 12.500, KHÔNG nhật ký "ct_vuot_luot"; đơn chốt thường F3 cũng KHÔNG',
      f4b?.status === 200 && await so('SELECT total FROM pos_orders WHERE id = ?', [o4b?.id ?? -1]) === 12500 && await vuot(o4b?.id) === 0
      && !!o?.id && await vuot(o.id) === 0, J(f4b).slice(0, 240));
    // Soát vòng 2 (nghi ngờ "vượt lượt quyết từ số đếm đọc TRƯỚC giao dịch") — đua TẤT ĐỊNH theo khuôn E6: chốt muộn qua bước kiểm (0 lượt) rồi chờ khoá
    // ghi; bài commit một lượt của CÙNG SĐT ngay trước → đơn vẫn ghi (Q14) và PHẢI có nhật ký "ct_vuot_luot" (lượt thật đã hết lúc ghi).
    const s4c = sdtMoi();
    const p4c = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { customer_name: 'Chốt muộn đua', items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: s4c } },
      chu.username));
    await db.run("UPDATE pos_phien_thanh_toan SET het_han = '2000-01-01T00:00:00' WHERE id = ?", [p4c?.body?.phien?.id ?? -1]);
    const don4c = await ban([mon(A)], {});
    const ky4c = (await mot('SELECT ky FROM pos_don_ct WHERE chuong_trinh_id = ? LIMIT 1', [hsg.id]))?.ky;
    const phien4c = await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p4c?.body?.phien?.id ?? -1]);
    const T4c = await db.beginTransaction();
    await T4c.run("INSERT INTO pos_don_ct (order_id, chuong_trinh_id, ten_ct, sdt, ky, luc) VALUES (?, ?, 'cài tay', ?, ?, '2026-01-01T00:00:00')", [don4c.order?.id ?? -1, hsg.id, s4c, ky4c]);
    let ve4c = false;
    const ch4c = thu(() => giuCho.chotPhien(phien4c, 'tay', { muon: true, nguoi: chu.username, lyDo: 'tiền về muộn' }));
    ch4c.then(() => { ve4c = true; }, () => { ve4c = true; });
    await new Promise((r) => setTimeout(r, 300));
    const cho4c = !ve4c;
    await T4c.commit();
    const f4c = await ch4c;
    const o4c = f4c?.body?.order;
    k('F4c chốt muộn đã qua kiểm (còn lượt), lượt cuối bị dùng ngay trước khi ghi → đơn VẪN ghi 12.500 + nhật ký "ct_vuot_luot"', cho4c && f4c?.status === 200
      && await so('SELECT total FROM pos_orders WHERE id = ?', [o4c?.id ?? -1]) === 12500 && await vuot(o4c?.id) === 1, `chờ khoá ${cho4c} · ${J(f4c).slice(0, 200)}`);
    await db.run("DELETE FROM pos_don_ct WHERE sdt = ? AND ten_ct = 'cài tay'", [s4c]);   // dòng cài tay nằm trên đơn thường — dọn để I23 (H2) sạch
    // Kế hoạch K4 / NT1 (soát vòng 2): màn khách dựng giỏ của phiên theo CÙNG bản chụp — chủ quán đổi % lúc khách đang chờ QR, màn khách vẫn hiện
    // đủ món + tổng 12.500 + dòng chương trình (không bản chụp thì tổng lệch phiên → mất danh sách món)
    const manKhach = require(path.join(MAY_CHU, 'utils', 'manKhach.js'));
    const p5 = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { customer_name: 'Màn khách', items: [mon(A), mon(B)], ...theoCt(hsg.id) } }, chu.username));
    await goi('PUT', `/pos/chuong-trinh/${hsg.id}`, { giam_pt: 10 });
    const quay = await thu(() => manKhach.moQuay());
    const b5k = p5?.body?.phien && quay?.quay_id ? await thu(() => manKhach.baoPhien(quay.quay_id, p5.body.phien.id, chu.username)) : { loi: 'không phiên / quầy' };
    await goi('PUT', `/pos/chuong-trinh/${hsg.id}`, { giam_pt: 50 });
    const hien = await thu(async () => JSON.parse((await mot('SELECT hien FROM pos_man_khach_quay WHERE id = ?', [quay.quay_id])).hien));
    k('F5 màn khách lúc chủ quán đổi 50 % → 10 %: đủ 2 món, tổng 12.500, dòng giảm "Học sinh giỏi thử" 42.500 (theo bản chụp)',
      b5k?.ok === true && hien?.mon?.length === 2 && hien?.tong === 12500 && hien?.giam?.some?.((g) => g.ten === HSG.ten && g.tien === 42500),
      `${J(b5k)} · ${J(hien).slice(0, 240)}`);
    // Kế hoạch P15: chủ quán TẮT công tắc tích điểm lúc phiên chờ → chốt theo bản chụp (bật) → đơn 12.500 vẫn 1 điểm
    const ctDiem = await taoCt({ ...HSG, ten: 'Công tắc phiên', gioi_han_so: 9, tich_diem: true });
    const p6 = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { customer_name: 'Công tắc', items: [mon(A), mon(B)], ...theoCt(ctDiem.id),
      customer_phone: sdtMoi() } }, chu.username));
    await goi('PUT', `/pos/chuong-trinh/${ctDiem.id}`, { tich_diem: false });
    const f6 = p6?.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p6.body.phien.id]), 'tien_mat',
      { khachDua: 20000, nguoi: chu.username })) : { loi: 'không phiên' };
    k('F6 (P15) tắt tích điểm lúc phiên chờ → chốt theo bản chụp: 12.500, 1 điểm', f6?.body?.order?.total === 12500 && await diemDon(f6.body.order) === 1,
      `${J(f6).slice(0, 200)} · điểm ${await diemDon(f6?.body?.order)}`);
    // Soát vòng 3 (K5 — luồng hợp lệ "phải KHÔNG bị chặn", phiếu bảng tình huống dòng 2): chủ quán TẮT / XOÁ chương trình lúc khách đang chờ QR → khách đã trả,
    // chốt theo bản chụp vẫn ghi 12.500 (không CT_KHONG_HOP_LE, phiên không thành 'loi'); phiên Sinh nhật tạo 23:58 hôm qua, chốt hôm nay → xét ngày TẠO phiên.
    const chotCho = async (ct, sdt, sauTao) => {
      const p = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { customer_name: 'Chờ QR', items: [mon(A), mon(B)], ...theoCt(ct.id), customer_phone: sdt } },
        chu.username));
      await sauTao(p?.body?.phien?.id ?? -1);
      return p?.body?.phien ? thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p.body.phien.id]), 'tien_mat',
        { khachDua: 50000, nguoi: chu.username })) : { loi: 'không phiên ' + J(p).slice(0, 160) };
    };
    const ctTat = await taoCt({ ...HSG, ten: 'Tắt giữa phiên', gioi_han_so: 9 });
    const f7 = await chotCho(ctTat, sdtMoi(), async () => { await goi('PUT', `/pos/chuong-trinh/${ctTat.id}`, { dang_bat: false }); });
    const ctXoa = await taoCt({ ...HSG, ten: 'Xoá giữa phiên', gioi_han_so: 9 });
    let xoa7 = null;
    const f7b = await chotCho(ctXoa, sdtMoi(), async () => { xoa7 = await goi('DELETE', `/pos/chuong-trinh/${ctXoa.id}`); });
    k('F7 chủ quán TẮT chương trình lúc phiên chờ → chốt theo bản chụp, đơn 12.500 (không CT_KHONG_HOP_LE)', f7?.status === 200 && f7?.body?.order?.total === 12500,
      J(f7).slice(0, 220));
    k('F7b chủ quán XOÁ chương trình lúc phiên chờ (xoá 200) → chốt theo bản chụp, đơn 12.500, sổ lượt ghi tên lúc bán', xoa7?.status === 200 && f7b?.status === 200
      && f7b?.body?.order?.total === 12500 && (await mot('SELECT ten_ct FROM pos_don_ct WHERE order_id = ?', [f7b?.body?.order?.id ?? -1]))?.ten_ct === 'Xoá giữa phiên',
      `${moTa(xoa7)} · ${J(f7b).slice(0, 220)}`);
    const sSn = sdtMoi();
    await db.run('INSERT INTO pos_customers (phone, name, ngay_sinh) VALUES (?, ?, ?)', [sSn, 'Khách SN nửa đêm', '2000-' + HOM_NAY.slice(5)]);
    const f8 = await chotCho(sn, sSn, async (id) => {
      await db.run('UPDATE pos_phien_thanh_toan SET tao_luc = ? WHERE id = ?', [HOM_QUA + 'T23:58:00', id]);
      await db.run('UPDATE pos_customers SET ngay_sinh = ? WHERE phone = ?', ['2000-' + HOM_QUA.slice(5), sSn]);   // sinh nhật = ngày TẠO phiên, không phải hôm nay
    });
    k('F8 phiên Sinh nhật tạo 23:58 hôm qua (đúng sinh nhật), chốt hôm nay → vẫn ghi 27.500 (xét ngày tạo phiên, không CT_KHONG_DUNG_NGAY_SINH)',
      f8?.status === 200 && f8?.body?.order?.total === 27500, J(f8).slice(0, 220));
    // Soát vòng 3 (phiếu bảng tình huống dòng 9 "bấm In hai lần / mất mạng"): quầy gửi lại CÙNG mã lượt bấm (KET-NOI-1) cho đơn chương trình có SĐT, lượt 1 →
    // lần 2 trả đúng phiên cũ ở ĐƯỜNG NHANH giuCho.taoPhien (`if (daCo) return daCo;` — trả về TRƯỚC khi tính / đếm lượt; gỡ đường nhanh thì câu đếm tính
    // phiên lần 1 đang chờ → CT_HET_LUOT, đột biến BV-CT-IN-HAI-LAN-BO-DUONG-NHANH), chốt → MỘT đơn, MỘT dòng sổ lượt.
    const s9 = sdtMoi(), ma9 = 'ctin2lan' + ngauNhien();
    const tao9 = () => thu(() => giuCho.taoPhien({ cach: 'tien_mat', ma_gui: ma9, don: { customer_name: 'In hai lần', items: [mon(A), mon(B)], ...theoCt(hsg.id),
      customer_phone: s9 } }, chu.username));
    const p9a = await tao9(), p9b = await tao9();
    const f9 = p9a?.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p9a.body.phien.id]), 'tien_mat',
      { khachDua: 20000, nguoi: chu.username })) : { loi: 'không phiên' };
    k('F9 bấm In hai lần (cùng mã lượt bấm) → lần 2 trả đúng phiên cũ; chốt → 1 đơn 12.500, sổ lượt SĐT đúng 1 dòng, 1 phiên',
      !!p9a?.body?.phien?.id && p9b?.body?.phien?.id === p9a.body.phien.id && f9?.body?.order?.total === 12500
      && await so('SELECT COUNT(*) FROM pos_don_ct WHERE sdt = ?', [s9]) === 1 && await so('SELECT COUNT(*) FROM pos_phien_thanh_toan WHERE ma_gui = ?', [ma9]) === 1,
      `${J(p9a).slice(0, 120)} · ${J(p9b).slice(0, 160)} · ${J(f9).slice(0, 120)}`);
    // Soát vòng 4 (K4 — bảng tình huống dòng 6 trên ĐƯỜNG QUẦY THẬT: quầy tạo đơn qua phiên, client/src/utils/api.js): đua TẤT ĐỊNH theo khuôn E6 cho
    // giuCho.taoPhien — phiên qua bước tính thử (0 lượt đã commit) rồi chờ khoá ghi; bài commit một lượt của CÙNG SĐT → câu đếm lại TRONG giao dịch phải
    // thấy và không tạo phiên (không thì hai QR cùng lượt cuối, khách thứ hai trả tiền rồi chốt gặp CT_HET_LUOT).
    const s10 = sdtMoi();
    const don10 = await ban([mon(A)], {});
    const ky10 = (await mot('SELECT ky FROM pos_don_ct WHERE chuong_trinh_id = ? LIMIT 1', [hsg.id]))?.ky;
    const T10 = await db.beginTransaction();
    await T10.run("INSERT INTO pos_don_ct (order_id, chuong_trinh_id, ten_ct, sdt, ky, luc) VALUES (?, ?, 'cài tay', ?, ?, '2026-01-01T00:00:00')", [don10.order?.id ?? -1, hsg.id, s10, ky10]);
    let ve10 = false;
    const tao10 = thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { customer_name: 'Đua phiên', items: [mon(A), mon(B)], ...theoCt(hsg.id), customer_phone: s10 } },
      chu.username));
    tao10.then(() => { ve10 = true; }, () => { ve10 = true; });
    await new Promise((r) => setTimeout(r, 300));
    const cho10 = !ve10;
    await T10.commit();
    const f10 = await tao10;
    k('F10 hai quầy cùng lượt cuối trên đường PHIÊN: phiên đã qua tính thử, chờ khoá ghi; lượt bị dùng ngay trước → 400 CT_HET_LUOT, không tạo phiên', cho10
      && f10?.status === 400 && f10?.body?.code === 'CT_HET_LUOT' && await so('SELECT COUNT(*) FROM pos_phien_thanh_toan WHERE phone = ?', [s10]) === 0,
      `chờ khoá ${cho10} · ${J(f10).slice(0, 200)}`);
    await db.run("DELETE FROM pos_don_ct WHERE sdt = ? AND ten_ct = 'cài tay'", [s10]);   // dọn như E6 — I23 (H2) sạch
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[P · bù ca kế hoạch — soát vòng 1] Phiên QR / tài khoản · tiền mặt / ví · sinh nhật · kỳ · đợt · hoàn · đền · quyền · +84 · mã bill · bước 102');
  await chay('P', async () => {
    const ctMod = await thu(() => require(path.join(MAY_CHU, 'utils', 'chuongTrinh.js')));   // gốc chưa có file → P6 / P7 đỏ riêng, các ca khác vẫn chạy
    const pc = await taoCt({ ...HSG, ten: 'Bù ca', gioi_han_so: 9 });   // tắt điểm (mặc định)
    const khachVi = async (nap = 0) => {
      const s = sdtMoi();
      await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [s, 'Khách ví ' + s, getNow()]);
      if (nap) await goi('POST', '/pos/wallets/topup', { phone: s, amount: nap });
      await goi('POST', '/pos/thanh-toan/pin', { phone: s, pin: '1357', pin_lai: '1357' });
      return s;
    };
    const soDu = async (s) => Number((await mot('SELECT balance FROM pos_wallets WHERE phone = ?', [s]))?.balance || 0);
    const phien = (cach, don, them = {}) => goi('POST', '/pos/thanh-toan/phien', { cach, don: { customer_name: 'Bù ca', ...don }, ...them });
    const chot = (p, than = {}) => goi('POST', `/pos/thanh-toan/phien/${p.phien?.id ?? 0}/chot`, than);
    const donCua = (c) => mot('SELECT id, code, total, cash_amount, balance_amount, lam_tron, tien_le_trang_thai FROM pos_orders WHERE id = ?', [c?.order?.id ?? -1]);

    // A1–A6 (một hàm): cùng giỏ → tính thử = phiên QR tĩnh (xác nhận tay) = phiên trả bằng tài khoản
    const s1 = await khachVi(50000);
    const gio = { items: [mon(A), mon(B)], ...theoCt(pc.id), customer_phone: s1 };
    const t1 = await tinh(gio);
    const pq = await phien('ck_tay', gio);
    const cq = pq.phien ? await goi('POST', `/pos/thanh-toan/phien/${pq.phien.id}/xac-nhan-tay`, { ly_do: 'Khách CK, đã thấy tiền về' }) : pq;
    const pt = await phien('tai_khoan', gio, { tru_tai_khoan: true, pin: '1357' });
    const ctk = pt.phien ? await chot(pt) : pt;
    k('P1 (A1–A6 một hàm) cùng giỏ: tính thử 12.500 = phiên QR tĩnh 12.500 (đơn 12.500) = phiên tài khoản 12.500 (ví 50.000 → 37.500)', t1.total === 12500
      && pq.phien?.tong === 12500 && (await donCua(cq))?.total === 12500 && pt.phien?.tong === 12500 && (await donCua(ctk))?.total === 12500 && await soDu(s1) === 37500,
      `${t1.total} · ${pq.phien?.tong} ${moTa(cq)} · ${pt.phien?.tong} ${moTa(ctk)} · ví ${await soDu(s1)}`);

    // J1–J3: F 12.345 miễn + F −50 % = 12.345 − 6.173 = 6.172 (số tay, C1); làm tròn PHẦN tiền mặt như đơn thường
    const gioF = (s) => ({ items: [mon(F), mon(F)], ...theoCt(pc.id), ...(s ? { customer_phone: s } : {}) });
    const j1 = await chot(await phien('tien_mat', gioF()));
    const o1 = await donCua(j1);
    k('P2 (J1) vãng lai tiền mặt 6.172 → lẻ 172 ≤ 500 tròn XUỐNG: lam_tron −172, total 6.172', o1?.total === 6172 && o1?.lam_tron === -172,`${moTa(j1)} ${J(o1)}`);
    const s2 = await khachVi();
    const j2 = await chot(await phien('tien_mat', gioF(s2)));
    const o2 = await donCua(j2);
    k('P3 (J2) khách có tài khoản: tròn LÊN 7.000, phần lẻ 828 vào ví (tien_le), điểm 0', o2?.total === 6172 && o2?.lam_tron === 828 && o2?.tien_le_trang_thai === 'vao_vi'
      && await so("SELECT COALESCE(SUM(amount), 0) FROM pos_balance_transactions WHERE order_id = ? AND type = 'tien_le'", [o2?.id ?? -1]) === 828
      && await diemDon(o2) === 0, `${moTa(j2)} ${J(o2)}`);
    const s3 = await khachVi(2000);
    const p3 = await phien('tien_mat', gioF(s3), { tru_tai_khoan: true, pin: '1357' });
    const j3 = p3.phien ? await chot(p3) : p3;
    const o3 = await donCua(j3);
    k('P4 (J3) ví 2.000 + tiền mặt: giữ ví 2.000, còn 4.172 → tròn 5.000 (lẻ 828 vào ví); total 6.172, balance_amount 2.000', p3.phien?.giu_vi === 2000
      && p3.phien?.con_lai === 4172 && o3?.total === 6172 && o3?.balance_amount === 2000 && o3?.lam_tron === 828 && await soDu(s3) === 828,`${J(p3.phien)} · ${J(o3)}`);

    // L1–L3 (Q6) sinh nhật
    const khachSinh = async (ngaySinh) => {
      const s = sdtMoi();
      await db.run('INSERT INTO pos_customers (phone, name, ngay_sinh) VALUES (?, ?, ?)', [s, 'Khách SN ' + s, ngaySinh]);
      return s;
    };
    const l1 = await ban([mon(A), mon(B)], theoCt(sn.id, { customer_phone: await khachSinh('2000-' + HOM_NAY.slice(5)) }));
    const l2 = await tinh({ items: [mon(A), mon(B)], ...theoCt(sn.id), customer_phone: await khachSinh('2000-' + addDaysToDateString(HOM_NAY, 1).slice(5)) });
    k('P5 (L1–L2) sinh nhật đúng hôm nay → 27.500; sinh ngày mai → 400 CT_KHONG_DUNG_NGAY_SINH', l1.status === 200 && l1.order?.total === 27500
      && l2.code === 'CT_KHONG_DUNG_NGAY_SINH', `${moTa(l1)} ${l1.order?.total} · ${moTa(l2)}`);
    const ls = (n, d) => ctMod.laSinhNhat?.(n, d);
    k('P6 (L3) sinh 29.02: năm thường 28.02 là sinh nhật, 01.03 không; năm nhuận 29.02 là, 28.02 không; sinh 28.02 năm nhuận chỉ 28.02',
      ls('2000-02-29', '2027-02-28') === true && ls('2000-02-29', '2027-03-01') === false && ls('2000-02-29', '2028-02-29') === true
      && ls('2000-02-29', '2028-02-28') === false && ls('2001-02-28', '2028-02-28') === true && ls('2001-02-28', '2028-02-29') === false,
      J([ls('2000-02-29', '2027-02-28'), ls('2000-02-29', '2027-03-01'), ls('2000-02-29', '2028-02-29'), ls('2000-02-29', '2028-02-28')]));
    const ky = (l, d) => ctMod.kyCua?.(l, d);
    k('P7 (Q5) kỳ năm học: 31.08.2026 → nh2025, 01.09.2026 → nh2026 (ngay dưới / ngay trên mốc); năm 2026; ngày; mỗi khách một lần', ky('nam_hoc', '2026-08-31') === 'nh2025'
      && ky('nam_hoc', '2026-09-01') === 'nh2026' && ky('nam', '2026-12-31') === '2026' && ky('ngay', '2026-12-31') === '2026-12-31' && ky('moi_khach', '2026-12-31') === 'tat_ca',
      J([ky('nam_hoc', '2026-08-31'), ky('nam_hoc', '2026-09-01'), ky('nam', '2026-12-31')]));

    // I3 luật a: đợt GIẢM GIÁ không áp lên đơn chương trình
    const dotG = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, tao_luc) VALUES ('Đợt 20 CT', ?, ?, 'ca_hai', 1, ?)",
      [HOM_NAY, HOM_NAY, getNow()])).lastInsertRowid);
    await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, 20, 1)', [dotG, B.id]);
    const i3 = await ban([mon(A), mon(B)], theoCt(pc.id));
    const i3n = await tinh({ items: [mon(B)] });
    await db.run('DELETE FROM pos_dot_giam_mon WHERE dot_id = ?', [dotG]);
    await db.run('DELETE FROM pos_dot_giam WHERE id = ?', [dotG]);
    k('P8 (I3) đợt giảm 20 % cho B đang chạy: đơn chương trình vẫn 12.500 (không 10.000), giam_dot 0; đối chứng đơn thường B 20.000', i3.order?.total === 12500
      && await so('SELECT COALESCE(giam_dot, 0) FROM pos_orders WHERE id = ?', [i3.order?.id ?? -1]) === 0 && i3n.total === 20000, `${moTa(i3)} ${i3.order?.total} · thường ${i3n.total}`);

    // C6: hoàn hết (duyệt hoàn đổi đơn sang 'refunded') KHÔNG trả lượt — chỉ huỷ trả lượt (Q3)
    const mot1 = await taoCt({ ...HSG, ten: 'Hoàn không trả lượt', gioi_han_so: 1 });
    const s6 = sdtMoi();
    const c6 = await ban([mon(A), mon(B)], theoCt(mot1.id, { customer_phone: s6 }));
    await db.run("UPDATE pos_orders SET status = 'refunded' WHERE id = ?", [c6.order?.id ?? -1]);   // như refunds.js duyệt hoàn cả đơn
    const c6b = await tinh({ items: [mon(A), mon(B)], ...theoCt(mot1.id), customer_phone: s6 });
    k('P9 (C6) đơn đã hoàn hết (refunded) vẫn giữ lượt: đơn mới cùng SĐT → 400 CT_HET_LUOT', c6.status === 200 && c6b.code === 'CT_HET_LUOT', `${moTa(c6)} · ${moTa(c6b)}`);

    // E1–E2 đền qua đường thật: trần = giá chương trình. Có SĐT (tiền mặt tròn LÊN, lẻ vào ví) — vãng lai 12.500 tròn XUỐNG 12.000 thì trần là 12.000 tiền thật.
    const e = await ban([mon(A), mon(B)], theoCt(pc.id, { customer_phone: sdtMoi() }));
    const den = (p, tien) => goi('POST', '/pos/damages', { order_id: e.order?.id ?? -1, product_code: p.code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: tien });
    const [dA, dB1, dB2] = [await den(A, 1000), await den(B, 12501), await den(B, 12500)];
    k('P10 (E1–E2) đền món miễn A 1.000 → VUOT_GIA (trần 0); đền B 12.501 → VUOT_GIA; đền B 12.500 (giá đã giảm) → 200', dA.code === 'VUOT_GIA'
      && dB1.code === 'VUOT_GIA' && dB2.status === 200, [dA, dB1, dB2].map(moTa).join(' | '));

    // G2: nhân viên KHÔNG có quyền chương trình vẫn bán được đơn chương trình
    const nv = await ban([mon(A), mon(B)], theoCt(pc.id), THE_NV);
    k('P11 (G2 · K5) nhân viên bán đơn chương trình → 200, 12.500', nv.status === 200 && nv.order?.total === 12500, `${moTa(nv)} ${nv.order?.total}`);

    // C2: SĐT dạng +84 là CÙNG khách
    const mot2 = await taoCt({ ...HSG, ten: 'SĐT +84', gioi_han_so: 1 });
    const s12 = sdtMoi();
    const c12a = await ban([mon(A), mon(B)], theoCt(mot2.id, { customer_phone: s12 }));
    const c12b = await tinh({ items: [mon(A), mon(B)], ...theoCt(mot2.id), customer_phone: '+84' + s12.slice(1) });
    k('P12 (C2) đơn 1 SĐT 0936…; đơn 2 viết +84936… → 400 CT_HET_LUOT (một khách)', c12a.status === 200 && c12b.code === 'CT_HET_LUOT', `${moTa(c12a)} · ${moTa(c12b)}`);

    // D: đơn vãng lai (tắt điểm) — nhập mã bill ở quầy (/nhan-diem) và ở App (/kh/nhap-ma-bill) → 0 điểm
    const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
    const maCua = async (o) => (await mot('SELECT code FROM pos_signup_codes WHERE order_id = ? ORDER BY id LIMIT 1', [o?.id ?? -1]))?.code;
    const d1 = await ban([mon(A), mon(B), mon(C)], theoCt(pc.id));
    const d2 = await ban([mon(A), mon(B), mon(C)], theoCt(pc.id));
    await datCaiDat('nhandiem_enabled', 1);   // cửa quầy chỉ chạy khi bật — tắt thì "0 điểm" là xanh oan (K3)
    const d0 = await ban([mon(C)], {});
    const nd0 = await goi('POST', '/pos/signup-codes/nhan-diem', { code: await maCua(d0.order), phone: sdtMoi() });
    const nd = await goi('POST', '/pos/signup-codes/nhan-diem', { code: await maCua(d1.order), phone: sdtMoi() });
    const sK = sdtMoi();
    const idK = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sK, 'Khách App ' + sK, getNow()])).lastInsertRowid);
    const nk = await goi('POST', '/kh/nhap-ma-bill', { ma: await maCua(d2.order) }, kyTokenKhach(idK));
    await datCaiDat('nhandiem_enabled', 0);
    k('P13 (D) đơn chương trình tắt điểm 32.500, vãng lai: mã bill ở quầy và ở App → 400 DON_KHONG_DU_DIEM, không dòng điểm nào; đối chứng đơn thường C nhập mã ở quầy → có điểm',
      nd0.status === 200 && Number(nd0.diem_cong) > 0 && nd.code === 'DON_KHONG_DU_DIEM' && nk.code === 'DON_KHONG_DU_DIEM'
      && await diemDon(d1.order) === 0 && await diemDon(d2.order) === 0, `thường ${moTa(nd0)} ${nd0.diem_cong} · ${moTa(nd)} · ${moTa(nk)}`);

    // G3 (Q4) bước 102 trên dữ liệu cũ — gọi THẲNG chay() trên kho phụ (bộ chạy bỏ qua bước đã ghi)
    const { DatabaseSync } = require('node:sqlite');
    const kp = new DatabaseSync(':memory:');
    const tx = { query: async (sql, a = []) => kp.prepare(sql).all(...a), queryOne: async (sql, a = []) => kp.prepare(sql).get(...a), run: async (sql, a = []) => kp.prepare(sql).run(...a) };
    const themCot = async (bang, c) => { if (!kp.prepare(`PRAGMA table_info(${bang})`).all().some((x) => x.name === c.split(' ')[0])) kp.exec(`ALTER TABLE ${bang} ADD COLUMN ${c}`); };
    kp.exec('CREATE TABLE pos_chuong_trinh (id INTEGER PRIMARY KEY, dang_bat INTEGER, giam_ca_don_pt INTEGER, giam_con_lai_pt INTEGER)');
    kp.exec('INSERT INTO pos_chuong_trinh VALUES (1, 1, 0, 50), (2, 1, 50, 0), (3, 1, 30, 50), (4, 1, 0, 0)');
    const b102 = require(path.join(MAY_CHU, 'nang_cap', '102_chuong_trinh_don.js'));
    const sau1 = await thu(async () => { await b102.chay(tx, { themCot }); return kp.prepare('SELECT id, giam_pt, dang_bat FROM pos_chuong_trinh ORDER BY id').all(); });
    kp.exec('UPDATE pos_chuong_trinh SET giam_pt = 70, dang_bat = 1 WHERE id = 3');   // chủ quán xem lại, sửa
    const sau2 = await thu(async () => { await b102.chay(tx, { themCot }); return kp.prepare('SELECT id, giam_pt, dang_bat FROM pos_chuong_trinh ORDER BY id').all(); });
    const rut = (r) => (Array.isArray(r) ? J(r.map((x) => [x.giam_pt, x.dang_bat])) : J(r));
    k('P14 (G3 · Q4) bước 102: (0, 50) → 50 bật · (50, 0) → 50 bật · (30, 50) → 50 + TẮT · (0, 0) → 0; chạy lại không đổi chỗ chủ quán đã sửa',
      rut(sau1) === '[[50,1],[50,1],[50,0],[0,1]]' && rut(sau2) === '[[50,1],[50,1],[70,1],[0,1]]', `${rut(sau1)} · ${rut(sau2)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[M · in lại] Dữ liệu bill của đơn chương trình — chữ lúc bán (pos_don_ct), phần vẽ ở CT-1b2');
  await chay('M', async () => {
    const { dungHoaDon } = require(path.join(MAY_CHU, 'routes', 'hoaDon.js'));
    const mb = await taoCt({ ...HSG, ten: 'Bill thử', ten_nguoi: 'Học sinh A', giay_to: 'giấy khen', gioi_han_so: 9 });
    const m1 = await ban([mon(A), mon(B)], theoCt(mb.id));
    await goi('PUT', `/pos/chuong-trinh/${mb.id}`, { ten: 'Đã đổi tên', ten_nguoi: 'Người khác', giay_to: 'thẻ khác' });
    const oM = await mot('SELECT * FROM pos_orders WHERE id = ?', [m1.order?.id ?? -1]);
    const hd = oM ? await thu(() => dungHoaDon(oM)) : null;
    const k3 = hd?.chuong_trinh;
    k('M3 đổi tên / người / giấy tờ sau khi bán → dữ liệu bill vẫn chữ lúc bán: "Bill thử" · "Học sinh A" · "giấy khen", NV, miễn 30.000 + giảm 12.500 = 42.500',
      k3?.ten === 'Bill thử' && k3?.ten_nguoi === 'Học sinh A' && k3?.giay_to === 'giấy khen' && k3?.nv === chu.username && k3?.tien_mien === 30000
      && k3?.tien_giam === 12500 && k3?.giam === 42500 && hd?.tien?.giam_ma === 0 && hd?.tien?.tong === 12500, J(k3) + ' · ' + J(hd?.tien));
    k('M3b dòng món mang giá + phần chương trình: [[0, "mien"], [12.500, "giam"]]', J(hd?.mon?.map((m) => [m.gia_ct, m.ct_phan])) === '[[0,"mien"],[12500,"giam"]]',
      J(hd?.mon?.map((m) => [m.gia_ct, m.ct_phan])));
    const oT = await mot('SELECT * FROM pos_orders WHERE id = ?', [(await ban([mon(B)], {})).order?.id ?? -1]);
    const hdT = oT ? await thu(() => dungHoaDon(oT)) : null;
    k('M3c (K5) đơn thường: bill KHÔNG có khối chuong_trinh, dòng không có gia_ct / ct_phan (bố cục cũ y nguyên)', !!hdT && !('chuong_trinh' in hdT)
      && !('giam_ct' in (hdT.tien || {})) && hdT.mon.every((m) => !('gia_ct' in m) && !('ct_phan' in m)), J(hdT?.mon));
    // M4 (chỗ ghép main 25.12 — SUA-TIEN-1 P3 v67 + CT-1b): App xem đơn chương trình đã trả (GET /api/kh/don/:ma = donApp.chiTietDon) → don_gia GỐC từng dòng,
    // phần miễn / giảm chương trình nằm trong `giam`; số tay: Σ thanh_tien 30.000 + 25.000 = 55.000 − giam 42.500 = tong 12.500
    const sApp = sdtMoi();
    await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?)', [sApp, 'Khách xem App ' + sApp]);
    const mApp = await ban([mon(A), mon(B)], theoCt(mb.id, { customer_phone: sApp }));
    const { chiTietDon } = require(path.join(MAY_CHU, 'utils', 'donApp.js'));
    const xem = mApp.order?.code ? await thu(() => chiTietDon(sApp, mApp.order.code)) : null;
    const tienMon = xem?.mon?.map?.((m) => [m.don_gia, m.so_luong, m.thanh_tien]);
    k('M4 App xem đơn chương trình đã trả: don_gia GỐC [[30.000, 1, 30.000], [25.000, 1, 25.000]], giam 42.500 (gồm chương trình), tong 12.500 = Σ − giam',
      J(tienMon) === '[[30000,1,30000],[25000,1,25000]]' && xem?.giam === 42500 && xem?.tong === 12500, `${J(tienMon)} · giam ${xem?.giam} · tong ${xem?.tong} · ${moTa(mApp)}`);
    // Nhãn ×k (đợt nhân điểm) trên bill: chương trình TẮT điểm → không nhãn (đơn không có điểm); BẬT điểm → có như đơn thường
    const mDiem = await taoCt({ ...HSG, ten: 'Bill có điểm', gioi_han_so: 9, tich_diem: true });
    const dotM = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, he_so_diem, tao_luc) VALUES ('Nhân điểm bill', ?, ?, 'ca_hai', 1, 2, ?)",
      [HOM_NAY, HOM_NAY, getNow()])).lastInsertRowid);
    await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, 0, 1)', [dotM, C.id]);
    const sM = sdtMoi();
    const [mTat, mBat] = [await ban([mon(A), mon(B), mon(C)], theoCt(mb.id, { customer_phone: sM })), await ban([mon(A), mon(B), mon(C)], theoCt(mDiem.id, { customer_phone: sM }))];
    await db.run('DELETE FROM pos_dot_giam_mon WHERE dot_id = ?', [dotM]);
    await db.run('DELETE FROM pos_dot_giam WHERE id = ?', [dotM]);
    const hsBill = async (r) => { const o = await mot('SELECT * FROM pos_orders WHERE id = ?', [r.order?.id ?? -1]); const h = o ? await thu(() => dungHoaDon(o)) : null;
      return h?.mon ? h.mon.map((m) => m.he_so_diem ?? 1) : h; };
    const [hTat, hBat] = [await hsBill(mTat), await hsBill(mBat)];
    k('M3d đợt nhân điểm ×2 cho C: bill đơn chương trình TẮT điểm không nhãn ×k [1, 1, 1]; BẬT điểm có ×2 ở C [1, 1, 2]', J(hTat) === '[1,1,1]' && J(hBat) === '[1,1,2]',
      `${J(hTat)} · ${J(hBat)}`);
    // M5 / M6 (soát phần chat ghép 25.12, lỗi 1): tờ bill giao khách — cùng dòng App nhận ở hoa_don[] (utils/dongHoaDon.js dẹt tờ của client/src/utils/hoaDon.js).
    // M5 số tay (đơn M4): Giá gốc 55.000 − dòng chương trình 42.500 = TỔNG 12.500 (= tong của App); không dòng nào → TỔNG "trên trời" so với giá gốc.
    const soTo = (s) => (String(s).trim().startsWith('−') ? -1 : 1) * Number(String(s).replace(/[^\d]/g, ''));
    const hdApp = xem?.hoa_don || [];
    const iGoc = hdApp.findIndex((d) => d.loai === 'gia_goc'), iTong = hdApp.findIndex((d) => d.loai === 'tong');
    const sigma = iGoc >= 0 && iTong > iGoc ? hdApp.slice(iGoc, iTong).reduce((s, d) => s + soTo(d.phai), 0) : null;
    const dCt = hdApp.find((d) => d.loai === 'ct_giam');
    k('M5 bill App đơn chương trình (M4): có dòng "Chương trình <tên>" −42.500; Σ dòng tiền từ Giá gốc tới trước TỔNG = 12.500 = TỔNG = tong',
      !!dCt && soTo(dCt.phai) === -42500 && dCt.trai.includes(String(mb.ten || '')) && sigma === 12500 && iTong >= 0 && soTo(hdApp[iTong].phai) === 12500 && xem?.tong === 12500,
      `${J(hdApp.slice(Math.max(0, iGoc), iTong + 1).map((d) => [d.loai, d.trai, d.phai]))} · Σ ${sigma}`);
    const { dongHoaDonKhach } = require(path.join(MAY_CHU, 'utils', 'dongHoaDon.js'));
    const toCua = async (r) => { const o = await mot('SELECT * FROM pos_orders WHERE id = ?', [r?.order?.id ?? -1]); return o ? (await thu(() => dongHoaDonKhach(o))) || [] : []; };
    const loaiTo = (ds) => ds.map((d) => d.loai);
    const [tTat, tBat, tThuong] = [await toCua(mTat), await toCua(mBat), await toCua(await ban([mon(B)], { customer_phone: sM }))];
    const coDiem = (ds) => loaiTo(ds).includes('diem_co') || loaiTo(ds).includes('diem_truoc');
    k('M6 chương trình TẮT điểm: bill có dòng "ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM", KHÔNG khối ĐIỂM THƯỞNG (Điểm trước đơn / Điểm hiện có)',
      loaiTo(tTat).includes('ct_khong_diem') && tTat.some((d) => d.loai === 'ct_khong_diem' && /KHÔNG TÍCH ĐIỂM/.test(d.trai)) && !coDiem(tTat), J(loaiTo(tTat)));
    k('M6b (K5) chương trình BẬT điểm + đơn thường cùng SĐT: vẫn khối ĐIỂM THƯỞNG, KHÔNG dòng "không tích điểm"; đơn thường không dòng ct_giam',
      coDiem(tBat) && !loaiTo(tBat).includes('ct_khong_diem') && loaiTo(tBat).includes('ct_giam') && coDiem(tThuong) && !loaiTo(tThuong).some((l) => l.startsWith('ct_')),
      `${J(loaiTo(tBat))} · ${J(loaiTo(tThuong))}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G · NT5] Hoàn / đền theo số ĐÃ TRẢ từng dòng — món miễn 0đ');
  await chay('G', async () => {
    // có SĐT: phần lẻ tiền mặt tròn LÊN vào ví (không bớt tiền hàng) — số đã trả từng dòng không bị phần làm tròn che
    const g1 = await ban([mon(A), mon(B)], theoCt(sn.id, { customer_phone: sdtMoi() }));
    const g2 = await ban([mon(A), mon(B)], theoCt(hsg.id, { customer_phone: sdtMoi() }));
    const o1 = await mot('SELECT * FROM pos_orders WHERE id = ?', [g1.order?.id ?? -1]);
    const o2 = await mot('SELECT * FROM pos_orders WHERE id = ?', [g2.order?.id ?? -1]);
    const t1 = o1 ? (await tienDaTra.tienDaTraTheoDong(db, o1)).map((d) => d.da_tra) : [];
    const t2 = o2 ? (await tienDaTra.tienDaTraTheoDong(db, o2)).map((d) => d.da_tra) : [];
    k('G1 tiền đã trả từng dòng: Sinh nhật [15.000, 12.500]; HSG [0, 12.500] (món miễn hoàn 0đ)', J(t1) === '[15000,12500]' && J(t2) === '[0,12500]', `${J(t1)} · ${J(t2)}`);
    // K4 (soát vòng 1): nhánh "mã theo món" phân rã cột discount (discount − flash − hạng − đợt) — đơn chương trình phải trừ cả giam_ct (giá dòng đã là gia_ct)
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, discount_scope, usage_limit, used_count, is_active) VALUES ('CTMONX', 'fixed', 3000, 'item', 0, 0, 1)");
    const o2m = o2 ? { ...o2, discount_code: 'CTMONX', discount: Number(o2.discount) + 3000, total: Number(o2.total) - 3000 } : null;
    const t2m = o2m ? (await tienDaTra.tienDaTraTheoDong(db, o2m, true)).map((d) => d.da_tra) : [];
    k('G2 (K4) đơn HSG giả có mã 3.000 theo món: tiền đã trả [0, 9.500] (giam_ct không bị trừ lần hai)', J(t2m) === '[0,9500]', J(t2m));
    // G9 (chỗ ghép main 25.12 — LUAT §9.6 (a)): MỘT hàm giá dòng giaHang.tienDong có gia_ct cho CẢ tiền đã trả (hoàn / đền) lẫn tiền tính điểm. Đơn HSG A miễn
    // (gia_ct 0) + B 12.500, tiền hàng 12.500. Số tay: tienDong [0, 12.500]; điểm khi chỉ B bật = 12.500 (cả phần B), chỉ A bật = 0 (món miễn không điểm).
    // Hàm chung quên gia_ct (giá gốc 30.000 / 25.000) → chỉ B bật = 12.500 × 25.000 / 55.000 = 5.681.
    const { tienDong } = require(path.join(MAY_CHU, 'utils', 'giaHang.js'));
    const { tienHangDiem } = require(path.join(MAY_CHU, 'utils', 'diemThat.js'));
    const d2 = o2 ? await db.query('SELECT * FROM pos_order_items WHERE order_id = ? ORDER BY id', [o2.id]) : [];
    const bat = (heSo) => d2.map((d, i) => ({ ...d, tich_diem: heSo[i] }));
    const g9 = [J(d2.map(tienDong)), o2 ? tienHangDiem(bat([0, 1]), Number(o2.total)) : null, o2 ? tienHangDiem(bat([1, 0]), Number(o2.total)) : null];
    k('G9 (chỗ ghép) dòng chương trình qua giaHang.tienDong: [0, 12.500]; tiền tính điểm chỉ B bật 12.500, chỉ A (miễn) bật 0; tiền đã trả [0, 12.500] (G1)',
      g9[0] === '[0,12500]' && g9[1] === 12500 && g9[2] === 0 && J(t2) === '[0,12500]', J(g9));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[H · NT6] Đối soát — mỗi chương trình một dòng; đơn huỷ không tính');
  await chay('H', async () => {
    const ds = await taoCt({ ...HSG, ten: 'Đối soát thử', gioi_han_so: 9 });
    const h1 = await ban([mon(A), mon(B)], theoCt(ds.id));
    const h2 = await ban([mon(B), mon(C)], theoCt(ds.id));
    const h3 = await ban([mon(A), mon(B)], theoCt(ds.id));
    if (h3.order) await goi('PUT', `/pos/orders/${h3.order.id}/cancel`, { ly_do_ma: 'pha_nham' });
    const th = await thu(() => doiSoat.tongHop(HOM_NAY, HOM_NAY));
    const dong = (th?.ct || []).find((x) => x.ten === 'Đối soát thử');
    k('H1 Đối soát: "Đối soát thử" 2 đơn, đã miễn 30.000 + 25.000 = 55.000, đã giảm 12.500 + 20.000 = 32.500 (đơn huỷ không tính)',
      h1.status === 200 && h2.status === 200 && dong?.so_don === 2 && dong?.tien_mien === 55000 && dong?.tien_giam === 32500, J(dong ?? th?.loi ?? Object.keys(th || {})));
    const lech = await thu(() => BAT_BIEN.I23(q, {}));
    k('H2 I23 sạch', Array.isArray(lech) && lech.length === 0, J(lech).slice(0, 200));
    if (h1.order?.id) await db.run('UPDATE pos_order_items SET gia_ct = gia_ct + 1000 WHERE order_id = ? AND ct_phan = ?', [h1.order.id, 'giam']);
    const lech2 = await thu(() => BAT_BIEN.I23(q, {}));
    k('H3 sửa tay giá dòng của đơn chương trình → I23 báo lệch đúng đơn', Array.isArray(lech2) && lech2.some((x) => x.includes(h1.order?.code)), J(lech2).slice(0, 200));
    if (h1.order?.id) await db.run('UPDATE pos_order_items SET gia_ct = gia_ct - 1000 WHERE order_id = ? AND ct_phan = ?', [h1.order.id, 'giam']);
    const ma = doc('server', 'utils', 'doiSoat.js');
    k('H4 doiSoat.js: KHOA.I23 + AP_DUNG_TU.I23 có', /\bI23:\s*\[/.test(ma) && /\bI23:\s*null/.test(ma));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[J · P26 · P27] /api/kh/chuong-trinh thêm 5 trường (danh sách trắng) + hợp đồng v67');
  await chay('J', async () => {
    const r = await goi('GET', '/kh/chuong-trinh', null, null);
    const x = (r.data || []).find((c) => c.ten === 'Học sinh giỏi thử');
    k('J1 đủ ĐÚNG 10 trường: ma, ten, mo_ta, loai, dang_bat, kieu, kenh, anh, bat_dau, ket_thuc; không lộ mức / công tắc; ket_thuc null = không thời hạn',
      r.status === 200 && x && J(Object.keys(x).sort()) === J(['anh', 'bat_dau', 'dang_bat', 'kenh', 'ket_thuc', 'kieu', 'loai', 'ma', 'mo_ta', 'ten'])
      && x.ket_thuc === null && x.kenh === 'quay' && /\/anh\//.test(x.anh || ''), J(x));
    const hd = doc('HOP_DONG_API_KH.md');
    k('J2 HOP_DONG_API_KH.md: PHIEN_BAN 75 (CT-1b v69 ghép sau SUA-TIEN-1 v67, KHOA-KH-1 v68; KH-THEM-TT-1 v70 + FACEID-1 v71 + TIEN-THUA-2 v72 + OTP-QUAY-2 v73 + COMBO-1c v74 + KH-THEM-TT-2 v75 sau đó), khối JSON có data[].kieu, data[].kenh, data[].anh, data[].ket_thuc', /^PHIEN_BAN: 75$/m.test(hd)
      && ['"data[].kieu"', '"data[].kenh"', '"data[].anh"', '"data[].ket_thuc"', '"data[].bat_dau"'].every((t) => hd.includes(t)), (hd.match(/^PHIEN_BAN: \d+$/m) || [''])[0]);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K · P6 A · Q1–Q7 mục 10] Công tắc món "Không cho vào các chương trình khuyến mãi khác"');
  await chay('K', async () => {
    const r1 = await goi('PUT', `/pos/kho/mon/${X.id}`, { khong_vao_ct: 1 });
    const r2 = await goi('PUT', `/pos/kho/mon/${X.id}`, { khong_vao_ct: 7 });
    k('K1 (Q5) lưu món: bật → khong_vao_ct 1; giá trị lạ → 400', r1.status === 200 && await so('SELECT khong_vao_ct FROM pos_products WHERE id = ?', [X.id]) === 1
      && r2.status === 400, `${moTa(r1)} · ${moTa(r2)}`);
    const k2 = await tinh({ items: [mon(X), mon(A)], ...theoCt(hsg.id) });
    k('K2 (Q2) món bật đứng đầu → 400 CT_MON_DAU_KHONG_HOP_LE', k2.status === 400 && k2.code === 'CT_MON_DAU_KHONG_HOP_LE', moTa(k2));
    const k3 = await ban([mon(A), mon(X), mon(B)], theoCt(hsg.id));
    k('K3 (Q1) A miễn + X 20.000 GIÁ THƯỜNG + B 12.500 = 32.500', k3.status === 200 && k3.order?.total === 32500, `${moTa(k3)} · ${k3.order?.total}`);
    const k4 = await tinh({ items: [mon(A), { ...mon(X), khong_vao_ct: 0 }, mon(B)], ...theoCt(hsg.id), khong_vao_ct: 0 });
    k('K4 (Q3) màn hình khai khong_vao_ct 0 → vẫn giá thường, 32.500', k4.total === 32500, `${moTa(k4)} · ${k4.total}`);
    const k5 = await tinh({ items: [mon(X), mon(A)] });
    k('K5 (Q6 đối chứng) đơn thường có X: 50.000 như cũ', k5.total === 50000, `${moTa(k5)} · ${k5.total}`);
    const chiX = await taoCt({ ...HSG, ten: 'Chỉ món X', mien_mon: [X.id] });
    const k6 = await tinh({ items: [mon(X)], ...theoCt(chiX.id) });
    k('K6 (Q7) món bật dù có trong danh sách được miễn → vẫn CT_MON_DAU_KHONG_HOP_LE', k6.code === 'CT_MON_DAU_KHONG_HOP_LE', moTa(k6));
    const form = doc('client', 'src', 'pages', 'Kho', 'SanPham.jsx');
    k('K7 form món Kho có công tắc chữ đúng "Không cho vào các chương trình khuyến mãi khác" ngay sau "Đang bán"',
      /Đang bán[\s\S]{0,600}Không cho vào các chương trình khuyến mãi khác/.test(form));
    // MT2 (chủ quán duyệt 23.12, phiếu): dòng chữ nhỏ NGAY DƯỚI công tắc, trong CÙNG nhãn công tắc (không lạc sang khối khác) — đúng nguyên văn
    const nhanCt = (form.match(/<label className="kho-cong-tac" id="kho-o-khong-vao-ct">[\s\S]*?<\/label>/) || [''])[0];
    k('K7b (MT2) dưới công tắc có dòng nhỏ đúng nguyên văn "Giờ vàng, đợt giảm giá và giá hạng vẫn áp bình thường" (trong nhãn công tắc)',
      /<small>Giờ vàng, đợt giảm giá và giá hạng vẫn áp bình thường<\/small>/.test(nhanCt), nhanCt.replace(/\s+/g, ' ').slice(-200));
    const fCt = doc('client', 'src', 'pages', 'CaiDat', 'ChuongTrinh.jsx').replace(/\/\/.*$/gm, '');
    k('K8 (Q7) form Cài đặt › Chương trình: danh sách "món được miễn" bỏ món đã bật công tắc (lọc khong_vao_ct cùng chỗ lọc topping)',
      /const mon = \([^\n]*\)\.filter\(\(p\) => !p\.la_topping\);/.test(fCt) && /[ {]mon: mon\.filter\(\(p\) => !Number\(p\.khong_vao_ct\)\)/.test(fCt)
      && /\{nguon\.mon\.map\(/.test(fCt) && !/nguon\.monCombo\.map/.test(fCt));   // COMBO-1b: danh sách của combo (monCombo) giữ cả món đã bật → khoá cả nơi TẠO lẫn nơi VẼ nút
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[L] Sao lưu · xoá tài khoản · nhật ký Cài đặt · đường song song giá dòng (K4)');
  await chay('L', async () => {
    const bk = doc('server', 'routes', 'backup.js').replace(/\/\/.*$/gm, '');   // bỏ chú thích: dòng bị comment đi không được tính là có
    const dsBk = (bk.match(/const BACKUP_TABLES = \[[\s\S]*?\];/) || [''])[0], dsKkp = (bk.match(/const BANG_KHONG_KHOI_PHUC = \[[\s\S]*?\];/) || [''])[0];
    k('L1 backup.js: pos_don_ct trong BACKUP_TABLES và BANG_KHONG_KHOI_PHUC', dsBk.includes("'pos_don_ct'") && dsKkp.includes("'pos_don_ct'"));
    const dsBo = (bk.match(/const LUON_BO_SO_TIEN = \[[\s\S]*?\];/) || [null])[0];
    k('L6 (M2) chế độ sổ tiền (máy trống) chép pos_don_ct: có trong BANG_KHONG_KHOI_PHUC, KHÔNG trong LUON_BO_SO_TIEN (BANG_TIEN_CHEP = danh sách trừ danh sách bỏ)',
      dsKkp.includes("'pos_don_ct'") && dsBo !== null && !dsBo.includes("'pos_don_ct'") && /const BANG_TIEN_CHEP = BANG_KHONG_KHOI_PHUC\.filter\(\(b\) => !LUON_BO_SO_TIEN\.includes\(b\)\);/.test(bk),
      String(dsBo).slice(0, 200));
    const dt = require(path.join(MAY_CHU, 'utils', 'donThu.js'));
    k('L5 (K4 — đường song song: dọn đơn thử) donThu: pos_don_ct trong THU_TU_XOA (đi theo đơn), KHÔNG ở BANG_KHONG_DON',
      (dt.THU_TU_XOA || []).includes('pos_don_ct') && !(dt.BANG_KHONG_DON || []).includes('pos_don_ct'), J(dt.THU_TU_XOA));
    const xt = doc('server', 'utils', 'xoaTaiKhoan.js');
    k("L2 xoaTaiKhoan.js BANG_AN_DANH có { bang: 'pos_don_ct', sdt: ['sdt'] }", /bang:\s*'pos_don_ct',\s*sdt:\s*\['sdt'\]/.test(xt));
    const nk = require(path.join(MAY_CHU, 'utils', 'nhatKyCaiDat.js'));
    k('L3 nhatKyCaiDat TEN_COT có nhãn cho cột mới (giam_pt, ten_nguoi, giay_to, kenh, cong_hang, tich_diem, cho_voucher)',
      ['giam_pt', 'ten_nguoi', 'giay_to', 'kenh', 'cong_hang', 'tich_diem', 'cho_voucher'].every((c) => typeof nk.TEN_COT?.[c] === 'string'), J(Object.keys(nk.TEN_COT || {}).length));
    const tho = ['utils/tienDaTra.js', 'utils/diemThat.js', 'utils/donApp.js'].map((f) => [f, doc('server', ...f.split('/')).split('\n')
      .filter((d) => /flash_unit_price \|\| [a-z.]*tier_unit_price/.test(d)).length]);   // hàm chung ở giaHang.js (không quét)
    k('L4 (K4) không còn chỗ đọc giá dòng kiểu `flash || tier || unit` ở tienDaTra / diemThat / donApp (dùng giaHang.giaDong / tienDong — chat ghép 25.12)', tho.every(([, n]) => n === 0), J(tho));
    // L4b (soát phần chat ghép 25.12, lỗi 2): màn quầy (client/src) — mọi dòng đọc giá dòng đơn đã lưu (flash + hạng) phải có gia_ct như giaHang.giaDong.
    // Ngoại lệ ghi rõ: BanHang/BanHangMoi.jsx (giá hiện ở giỏ màn Bán hàng — vùng CT-1b2, Phát hiện) — đổi tên / thêm file → ca này tự quét.
    const NGOAI_LE_L4B = ['pages/BanHang/BanHangMoi.jsx'];
    const quetSrc = (thu) => fs.readdirSync(path.join(KHO_GOC, 'client', 'src', thu), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? quetSrc(path.join(thu, e.name))
      : /\.(jsx?|tsx?)$/.test(e.name) ? [path.join(thu, e.name).split(path.sep).join('/')] : []));
    const thieuCt = quetSrc('').filter((f) => !NGOAI_LE_L4B.includes(f)).flatMap((f) => doc('client', 'src', ...f.split('/')).split('\n')
      .map((d, i) => [f, i + 1, d]).filter(([, , d]) => /flash_unit_price/.test(d) && /tier_unit_price/.test(d) && !/gia_ct/.test(d)).map(([f2, n]) => `${f2}:${n}`));
    k('L4b (K4) client/src: không dòng nào đọc giá dòng `flash … tier …` mà thiếu gia_ct (Orders.jsx giá đã trả = cùng thứ tự giaHang.giaDong)', thieuCt.length === 0, J(thieuCt));
    // L7 (trọng tài đọc giá chương trình) — soát vòng 2: thay ca dò chữ bằng ca chạy thật D7 (I8 trên đơn đền)
  });

  noiLai();
  sv.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI THỬ SẬP:', e.stack); process.exit(2); });
