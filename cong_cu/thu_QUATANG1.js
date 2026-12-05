#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ QUA-TANG-1 — Gift card: mệnh giá + cài đặt (chủ quán + PIN), bán ở quầy / App qua taoDon, mã một lần, trần thẻ khuyến mãi / tháng,
 *  nhập mã (App + quầy) vào tài khoản, huỷ mã, Đối soát, cửa /api/kh (hợp đồng v33)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (gốc chưa có route / bảng / trường gift_card). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_QUATANG1.js   [--may-chu <bản sao server/>]  (đột biến viec/QUA-TANG-1/dot_bien.py)
 *  Khuôn thu_KHNAP1.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8), payOS giả trên 127.0.0.1, webhook ký trong bài.
 *  Mỗi mục [A]…[K] ánh xạ mục Nghiệm thu cùng tên của viec/QUA-TANG-1/phieu.md (bảng ca ở ke_hoach.md mục 4 + 8).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const { donCu } = require('./gia_lap/donCu');   // BO-MAN-CU-1: đơn trừ tài khoản dựng bằng thân taoDonGoc (đường thẳng nay chặn)
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_quatang1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_qt1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_qt1_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.qt1.local/tra-ve';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const chuoiKy = (d) => Object.keys(d).sort().map((x) => `${x}=${d[x] == null ? '' : d[x]}`).join('&');
const hmac = (s) => crypto.createHmac('sha256', KHOA.ck).update(s).digest('hex');
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const thuNap = (ten) => { try { return require(path.join(MAY_CHU, ...ten)); } catch { return null; } };   // gốc chưa có file → ca đỏ, bài không sập
const MAU_MA = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{12}$/;   // phiếu B3: ≥ 10 ký tự, bỏ ký tự dễ nhầm (0 O 1 I L)

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const PIN = '2468';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')",
    [require(path.join(GOC, 'node_modules', 'bcryptjs')).hashSync(PIN, 4)]);
  await require('./gia_lap/monThu').dungMonThu(db);
  // Hai lệnh chồng nhau TẤT ĐỊNH (khuôn thu_NAP1): mocTruocTx chạy TRỌN một lệnh khác ngay trước khi giao dịch kế tiếp mở.
  const co = { mocTruocTx: null };
  const txGoc = db.beginTransaction;
  db.beginTransaction = async (...a) => { const moc = co.mocTruocTx; co.mocTruocTx = null; if (moc) await moc(); return txGoc(...a); };

  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_GIA_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: hmac(chuoiKy(data)) });
  });
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;

  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'refunds', 'damages']) app.use('/api/pos/' + r, require(R(r + '.js')));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/payos/webhook', tt.webhook);
  app.use('/api/pos/goi-nap', require(R('goi-nap.js')));
  const giftRoute = thuNap(['routes', 'gift-card.js']);
  if (giftRoute) app.use('/api/pos/gift-card', giftRoute);
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const G = thuNap(['utils', 'giftCard.js']) || {};
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  noiLai();

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '1h' });
  const nguoi = async (ten, vai) => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)",
    [ten, ten, vai])).lastInsertRowid);
  const tkChu = ky(chu.id), tkNv = ky(await nguoi('nv_qt1', 'staff')), tkQl = ky(await nguoi('ql_qt1', 'manager'));
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', '10000'], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['signup_enabled', '1'], ['nhandiem_enabled', '1'], ['thanh_toan_payos_bat_buoc', '0']]) await datCaiDat(a, b);
  const sps = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 2');
  for (const [i, g] of [[0, 25000], [1, 30000]]) await db.run('UPDATE pos_products SET price = ?, ton_gan_nhat = NULL WHERE id = ?', [g, sps[i].id]);
  const monQuay = (i, sl = 1) => ({ product_id: sps[i].id, sx_product_type: sps[i].sx_product_type, sx_product_id: sps[i].sx_product_id, quantity: sl });
  const maMon = (i) => `${sps[i].sx_product_type}_${sps[i].sx_product_id}`;
  const G1 = Number((await db.run(`INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by)
    VALUES ('Nạp 100k', 100000, 105000, 1, 0, ?, ?, 'thu')`, [getNow(), getNow()])).lastInsertRowid);

  const goi = async (method, url, body, tk, ip) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
    if (tk) headers.Authorization = 'Bearer ' + tk;
    if (ip) headers['cf-connecting-ip'] = ip;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho) || {}; } catch { /* không phải JSON */ }   // thân "null" → {} (đột biến BV-TIEN-THAT-GIFT làm bài sập ở đây)
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const so = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);
  const vi = async (sdt) => { const w = await db.queryOne('SELECT balance, thuong, total_topup FROM pos_wallets WHERE phone = ?', [sdt]);
    return { so_du: Number(w?.balance || 0), thuong: Number(w?.thuong || 0), nap: Number(w?.total_topup || 0) }; };
  const theCua = (oid) => db.query('SELECT * FROM pos_gift_card WHERE order_id = ? ORDER BY id', [oid]).catch(() => []);
  const maDau = async (r) => (r.j.order ? (await theCua(r.j.order.id))[0]?.ma : undefined);   // vòng sửa 4: kết quả đơn không còn mã — đọc ở bảng thẻ
  const coMa = (j, ds) => ds.some((t) => t?.ma && JSON.stringify(j).includes(t.ma));
  const diemDon = (oid) => so('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE order_id = ?', [oid]);
  let soSdt = 0;
  const khach = async (pin = '1357') => {
    const sdt = '09' + String(51000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    if (pin) await goi('POST', '/pos/thanh-toan/pin', { phone: sdt, pin, pin_lai: pin }, tkChu);
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const quay = (than, tk = tkChu) => goi('POST', '/pos/orders', { customer_name: 'K', items: [], payment_method: 'cash', ...than }, tk);
  const ban = (menhGia, sl, sdt, tien) => quay({ ...(sdt ? { customer_phone: sdt } : {}), gift_card: { menh_gia_id: menhGia, so_luong: sl }, cash_amount: tien });
  let soKhoa = 0;
  const khoaMoi = () => 'khoa-qt1-' + String(++soKhoa).padStart(8, '0') + '-' + ngauNhien().slice(0, 6);
  const gift = (mg, them = {}) => ({ loai: 'gift', ma_menh_gia: mg, ...them });
  const gio = (dong, them = {}) => ({ mon: dong, cach_nhan: 'tai_quan', ...them });
  const baoGia = (kh, than) => goi('POST', '/kh/gio/bao-gia', than, kh.tk);
  const dat1 = async (kh, than, them = {}) => {
    const tong = them.tong_da_xem ?? (await baoGia(kh, than)).j.tong ?? 0;
    return goi('POST', '/kh/don', { ...than, khoa_gui: khoaMoi(), cach_tra: 'qr', tong_da_xem: tong, ...them }, kh.tk);
  };
  const phienCua = async (maDon) => { const a = await db.queryOne('SELECT * FROM pos_don_app WHERE ma = ?', [maDon]).catch(() => null);
    return a?.phien_id ? db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [a.phien_id]) : null; };
  let soRef = 0;
  const webhook = (p) => {
    const data = { orderCode: p.ma_payos, amount: p.con_lai, description: p.noi_dung || 'x', accountNumber: '12345678', reference: 'REFQ' + (++soRef),
      transactionDateTime: getNow().replace('T', ' '), currency: 'VND', paymentLinkId: 'pl_' + p.ma_payos, code: '00', desc: 'success',
      counterAccountBankId: '', counterAccountName: null };
    return goi('POST', '/payos/webhook', { code: '00', desc: 'success', success: true, data, signature: hmac(chuoiKy(data)) });
  };
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
  const mg = (than, tk = tkChu) => goi('POST', '/pos/gift-card/menh-gia', { pin: PIN, thu_tu: 0, ...than }, tk);
  const caiDat = (than, tk = tkChu) => goi('PUT', '/pos/gift-card/cai-dat', { pin: PIN, ...than }, tk);
  const nhapApp = (kh, ma, ip = '10.0.0.1') => goi('POST', '/kh/gift-card/nhap', { ma }, kh.tk, ip);
  const nhapQuay = (sdt, ma, tk = tkChu) => goi('POST', '/pos/gift-card/nhap', { ma, phone: sdt }, tk);
  let KM = 0, THUONG = 0, TAT = 0;   // mã mệnh giá: KM 95.000 → 100.000 · THUONG 100.000 → 100.000 · TAT (đã tắt)

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] A1 Cài đặt › Gift card — chỉ chủ quán + PIN, không xoá cứng, hạn mặc định 12 tháng');
  await chay('A', async () => {
    const nv = await mg({ ten: 'NV', khach_tra: 95000, vao_tk: 100000 }, tkNv), ql = await mg({ ten: 'QL', khach_tra: 95000, vao_tk: 100000 }, tkQl);
    k('A1 nhân viên / quản lý thêm mệnh giá → 403 CHI_CHU_QUAN', la(nv, 403, 'CHI_CHU_QUAN') && la(ql, 403, 'CHI_CHU_QUAN'), `${moTa(nv)} / ${moTa(ql)}`);
    const saiPin = await mg({ ten: 'Sai PIN', khach_tra: 95000, vao_tk: 100000, pin: '0000' });
    const am = await mg({ ten: 'Âm', khach_tra: 100000, vao_tk: 95000 }), le = await mg({ ten: 'Lẻ', khach_tra: 9500.5, vao_tk: 100000 });
    k('A1 sai PIN → 4xx; vao_tk < khach_tra / số lẻ → 400 GIFT_MENH_GIA_KHONG_HOP_LE; không dòng nào được ghi', saiPin.status >= 400 && saiPin.status < 500
      && la(am, 400, 'GIFT_MENH_GIA_KHONG_HOP_LE') && la(le, 400, 'GIFT_MENH_GIA_KHONG_HOP_LE')
      && (await so('SELECT COUNT(*) AS n FROM pos_gift_card_menh_gia')) === 0, `${moTa(saiPin)} / ${moTa(am)} / ${moTa(le)}`);
    const a = await mg({ ten: 'Gift 100k KM', khach_tra: 95000, vao_tk: 100000 }), b = await mg({ ten: 'Gift 100k', khach_tra: 100000, vao_tk: 100000, thu_tu: 1 });
    const c = await mg({ ten: 'Gift tắt', khach_tra: 50000, vao_tk: 50000, is_active: 0 });
    KM = a.j.data?.id; THUONG = b.j.data?.id; TAT = c.j.data?.id;
    const ds = await goi('GET', '/pos/gift-card/menh-gia', undefined, tkNv), tatCa = await goi('GET', '/pos/gift-card/menh-gia/tat-ca', undefined, tkChu);
    k('A1 chủ quán + PIN thêm 95.000 → 100.000: quầy (nhân viên) thấy 2 mệnh giá đang bật, đúng thứ tự; tat-ca thấy cả mệnh giá tắt',
      la(a, 200) && !!KM && bang((ds.j.data || []).map((x) => [x.id, x.khach_tra, x.vao_tk]), [[KM, 95000, 100000], [THUONG, 100000, 100000]])
      && (tatCa.j.data || []).length === 3, `${moTa(a)} · ${JSON.stringify(ds.j.data)}`);
    const sua = await goi('PUT', `/pos/gift-card/menh-gia/${TAT}`, { ten: 'Gift tắt sửa', pin: PIN }, tkChu);
    const xoa = await goi('DELETE', `/pos/gift-card/menh-gia/${TAT}`, undefined, tkChu);
    k('A1 sửa mệnh giá có PIN → 200; không có cửa xoá (DELETE → 404), dòng vẫn còn', la(sua, 200) && sua.j.data?.ten === 'Gift tắt sửa' && xoa.status === 404
      && (await so('SELECT COUNT(*) AS n FROM pos_gift_card_menh_gia WHERE id = ?', [TAT])) === 1, `${moTa(sua)} / ${moTa(xoa)}`);
    const chuoi0 = await goi('PUT', `/pos/gift-card/menh-gia/${TAT}`, { is_active: '0', pin: PIN }, tkChu);
    k('A1 (soát vòng 1) is_active chuỗi "0" → mệnh giá vẫn TẮT (chỉ 1 / true là bật)', la(chuoi0, 200) && chuoi0.j.data?.is_active === 0, `${moTa(chuoi0)} · ${JSON.stringify(chuoi0.j.data)}`);
    const cd0 = await goi('GET', '/pos/gift-card/cai-dat', undefined, tkNv);
    k('A1 chưa cài: hạn nhận mã MẶC ĐỊNH 12 tháng, trần thẻ KM 0 (không bán thẻ KM)', la(cd0, 200) && cd0.j.han_thang === 12 && cd0.j.km_toi_da_thang === 0,
      `${moTa(cd0)} · ${JSON.stringify(cd0.j)}`);
    const cdNv = await caiDat({ han_thang: 6, km_toi_da_thang: 2 }, tkQl), cdSai = await caiDat({ han_thang: 0, km_toi_da_thang: 2 });
    k('A1 cài đặt: quản lý → 403 CHI_CHU_QUAN; hạn 0 tháng → 400', la(cdNv, 403, 'CHI_CHU_QUAN') && la(cdSai, 400), `${moTa(cdNv)} / ${moTa(cdSai)}`);
  });

  muc('[B] B1 Bán ở quầy — chỉ tiền thật, không mã / voucher / điểm, đơn riêng; B3 mã ngẫu nhiên; hạn theo cài đặt');
  let kA = null, maA = [];
  await chay('B', async () => {
    kA = await khach();
    const r = await ban(THUONG, 2, kA.sdt, 200000);
    const ds = r.j.order ? await theCua(r.j.order.id) : [];
    maA = ds.map((x) => x.ma);
    k('B1 bán 2 thẻ 100.000 tiền mặt cho khách có SĐT → 200, tổng 200.000 (giá máy chủ), 2 mã thuộc người mua', la(r, 200)
      && r.j.order.total === 200000 && ds.length === 2 && ds.every((x) => x.mua_sdt === kA.sdt && x.vao_tk === 100000 && x.khach_tra === 100000),
    `${moTa(r)} · ${JSON.stringify(ds)}`);
    k('B1 (vòng sửa 4) kết quả POST /orders KHÔNG có mã (không trường gift_card, không chuỗi mã nào) — chỉ báo so_gift_card 2; mã đầy đủ chỉ ra ở POST /gift-card/in',
      la(r, 200) && ds.length === 2 && r.j.order.so_gift_card === 2 && !('gift_card' in r.j.order) && !coMa(r.j, ds), JSON.stringify(r.j.order?.gift_card ?? r.j.order?.so_gift_card));
    k('B1 đơn mua gift: 0 điểm, không mã bill; ví người mua KHÔNG đổi lúc bán', (await diemDon(r.j.order?.id)) === 0 && !r.j.order?.signup_code
      && (await vi(kA.sdt)).so_du === 0, `${await diemDon(r.j.order?.id)} · ${r.j.order?.signup_code}`);
    const hanDung = (x) => x.het_han_nhap === new Date(Date.UTC(+x.mua_luc.slice(0, 4), +x.mua_luc.slice(5, 7) - 1 + 12, +x.mua_luc.slice(8, 10),
      +x.mua_luc.slice(11, 13), +x.mua_luc.slice(14, 16), +x.mua_luc.slice(17, 19))).toISOString().slice(0, 19);
    k('B3 mã 12 ký tự trong bảng 31 ký tự (bỏ 0 O 1 I L); hạn nhận = mua + 12 tháng (mặc định)', ds.length === 2 && ds.every((x) => MAU_MA.test(x.ma) && hanDung(x)),
      JSON.stringify(ds.map((x) => [x.ma, x.mua_luc, x.het_han_nhap])));
    const le = await ban(THUONG, 1, null, 100000);
    const dsLe = le.j.order ? await theCua(le.j.order.id) : [];
    k('B1 khách lẻ (không SĐT) mua thẻ thường → 200, mã không thuộc ai (mua_sdt NULL); kết quả không mã, so_gift_card 1 (in qua POST /in)', la(le, 200)
      && dsLe.length === 1 && dsLe[0].mua_sdt === null && le.j.order.so_gift_card === 1 && !coMa(le.j, dsLe), `${moTa(le)} · ${JSON.stringify(dsLe)}`);
    await caiDat({ han_thang: 12, km_toi_da_thang: 9 });   // soát vòng 2: trần CÒN suất — ca chỉ vi phạm đúng phép "thẻ KM cần khách"
    const kmLe = await ban(KM, 1, null, 95000);
    await caiDat({ han_thang: 12, km_toi_da_thang: 0 });
    k('B1 / Q3a thẻ khuyến mãi cho khách lẻ → 400 GIFT_KM_CAN_KHACH', la(kmLe, 400, 'GIFT_KM_CAN_KHACH'), moTa(kmLe));
    const lech = await quay({ customer_phone: kA.sdt, gift_card: { menh_gia_id: THUONG, so_luong: 1, khach_tra: 1000, vao_tk: 999999 }, cash_amount: 1000 });
    const giaMayChu = await quay({ customer_phone: kA.sdt, gift_card: { menh_gia_id: THUONG, so_luong: 1, khach_tra: 1000, vao_tk: 999999 }, cash_amount: 100000 });
    const dsGia = giaMayChu.j.order ? await theCua(giaMayChu.j.order.id) : [];
    k('B1 giá / số vào tài khoản máy khách gửi bị bỏ qua: trả 1.000 → 400; trả 100.000 → 200, thẻ 100.000', lech.status === 400 && la(giaMayChu, 200)
      && dsGia[0]?.vao_tk === 100000, `${moTa(lech)} / ${moTa(giaMayChu)}`);
    const truoc = await so('SELECT COUNT(*) AS n FROM pos_gift_card');
    const sai = [[{ gift_card: { menh_gia_id: THUONG, so_luong: 0 }, cash_amount: 0 }, 'GIFT_CARD_KHONG_HOP_LE', 'số lượng 0'],
      [{ gift_card: { menh_gia_id: THUONG, so_luong: 11 }, cash_amount: 1100000 }, 'GIFT_CARD_KHONG_HOP_LE', 'số lượng 11'],
      [{ gift_card: { menh_gia_id: THUONG, so_luong: 1.5 }, cash_amount: 150000 }, 'GIFT_CARD_KHONG_HOP_LE', 'số lượng lẻ'],
      [{ gift_card: { menh_gia_id: TAT, so_luong: 1 }, cash_amount: 50000 }, 'GIFT_KHONG_BAN', 'mệnh giá tắt'],
      [{ gift_card: { menh_gia_id: THUONG, so_luong: 1 }, items: [monQuay(0)], cash_amount: 125000 }, 'GIFT_KHONG_GOP', 'gộp món'],
      [{ gift_card: { menh_gia_id: THUONG, so_luong: 1 }, goi_nap_id: G1, cash_amount: 200000 }, 'GIFT_KHONG_GOP', 'gộp gói nạp'],
      [{ gift_card: { menh_gia_id: THUONG, so_luong: 1 }, discount_code: 'BATKY', cash_amount: 100000 }, 'GIFT_TRA_TIEN_THAT', 'mã giảm'],
      [{ gift_card: { menh_gia_id: THUONG, so_luong: 1 }, vouchers: ['VCBATKY'], cash_amount: 100000 }, 'GIFT_TRA_TIEN_THAT', 'voucher']];
    for (const [than, code, ten] of sai) {
      const x = await quay({ customer_phone: kA.sdt, ...than });
      k(`B1 ${ten} → 400 ${code}`, la(x, 400, code), moTa(x));
    }
    const tv = await donCu(MAY_CHU, { customer_phone: kA.sdt, customer_name: 'K', items: [], gift_card: { menh_gia_id: THUONG, so_luong: 1 },
      payment_method: 'balance', balance_amount: 100000 });
    const ptk = await goi('POST', '/pos/thanh-toan/phien', { cach: 'tai_khoan', tru_tai_khoan: true, pin: '1357',
      don: { customer_phone: kA.sdt, items: [], gift_card: { menh_gia_id: THUONG, so_luong: 1 } } }, tkChu);
    const pqv = await goi('POST', '/pos/thanh-toan/phien', { cach: 'payos', tru_tai_khoan: true, pin: '1357',
      don: { customer_phone: kA.sdt, items: [], gift_card: { menh_gia_id: THUONG, so_luong: 1 } } }, tkChu);
    k('B1 trả bằng tài khoản: đơn trừ ví (taoDonGoc) · phiên tai_khoan · QR + trừ tài khoản → 400 GIFT_TRA_TIEN_THAT', tv.status === 400 && tv.body?.code === 'GIFT_TRA_TIEN_THAT'
      && la(ptk, 400, 'GIFT_TRA_TIEN_THAT') && la(pqv, 400, 'GIFT_TRA_TIEN_THAT'), `${tv.status} ${tv.body?.code} / ${moTa(ptk)} / ${moTa(pqv)}`);
    k('B1 mọi 4xx ở trên: không thẻ nào được ghi (bảng thẻ phải có — chưa có bảng không tính là "không ghi")', truoc >= 0
      && (await so('SELECT COUNT(*) AS n FROM pos_gift_card')) === truoc, `${truoc}`);
    // B1 QR ở quầy: phiên payos (giuCho.taoPhien mang trường gift_card) → tiền về → đơn + mã
    const kq = await khach();
    const pq = await goi('POST', '/pos/thanh-toan/phien', { cach: 'payos', don: { customer_phone: kq.sdt, items: [], gift_card: { menh_gia_id: THUONG, so_luong: 1 } } }, tkChu);
    const pDb = pq.j.phien ? await db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [pq.j.phien.id]) : null;
    if (pDb) await webhook(pDb);
    const oq = await db.queryOne('SELECT id FROM pos_orders WHERE customer_phone = ?', [kq.sdt]).catch(() => null);
    k('B1 quầy bán gift trả QR (phiên payos) → tiền về → đơn 100.000 + 1 mã của khách', la(pq, 200) && pq.j.phien?.con_lai === 100000 && !!oq
      && (await theCua(oq.id)).length === 1 && (await theCua(oq.id))[0].mua_sdt === kq.sdt, `${moTa(pq)} · ${JSON.stringify(oq)}`);
    // A1 hạn sửa được: đổi 12 → 6 tháng → thẻ bán SAU hạn 6 tháng, thẻ bán trước giữ hạn cũ
    const cd = await caiDat({ han_thang: 6, km_toi_da_thang: 0 });
    const r6 = await ban(THUONG, 1, kA.sdt, 100000);
    const t6 = r6.j.order ? (await theCua(r6.j.order.id))[0] : null;
    const cu = await db.queryOne('SELECT * FROM pos_gift_card WHERE ma = ?', [maA[0]]).catch(() => null);
    const sau6 = t6 && new Date(Date.UTC(+t6.mua_luc.slice(0, 4), +t6.mua_luc.slice(5, 7) - 1 + 6, +t6.mua_luc.slice(8, 10), +t6.mua_luc.slice(11, 13),
      +t6.mua_luc.slice(14, 16), +t6.mua_luc.slice(17, 19))).toISOString().slice(0, 19);
    k('A1 chủ quán + PIN đổi hạn nhận 6 tháng → thẻ bán sau hạn = mua + 6 tháng; thẻ bán trước vẫn 12 tháng', la(cd, 200) && !!t6 && t6.het_han_nhap === sau6
      && cu?.het_han_nhap > t6.het_han_nhap, `${moTa(cd)} · ${t6?.het_han_nhap} / ${cu?.het_han_nhap}`);
    await caiDat({ han_thang: 12, km_toi_da_thang: 0 });
    const ma = new Set();
    for (let i = 0; i < 2000 && G.sinhMa; i++) ma.add(G.sinhMa());
    k('B3 2.000 mã sinh liên tiếp: không trùng, mọi mã đúng mẫu', ma.size === 2000 && [...ma].every((x) => MAU_MA.test(x)), String(ma.size));
  });

  muc('[T] B3 Trần thẻ khuyến mãi / khách / tháng (chặn ở MÁY CHỦ) — ngay dưới · bằng · ngay trên, tháng trước, thẻ huỷ, hai đơn cùng lúc');
  await chay('T', async () => {
    const km0 = await ban(KM, 1, (await khach()).sdt, 95000);
    k('B3 trần chưa cài (0) → thẻ KM 400 GIFT_KM_HET_LUOT', la(km0, 400, 'GIFT_KM_HET_LUOT'), moTa(km0));
    await caiDat({ han_thang: 12, km_toi_da_thang: 2 });
    const x = await khach();
    const x1 = await ban(KM, 1, x.sdt, 95000), x2 = await ban(KM, 1, x.sdt, 95000), x3 = await ban(KM, 1, x.sdt, 95000);
    k('B3 trần 2: thẻ KM thứ 1 (dưới) → 200, thứ 2 (bằng) → 200, thứ 3 (trên) → 400 GIFT_KM_HET_LUOT', la(x1, 200) && la(x2, 200) && la(x3, 400, 'GIFT_KM_HET_LUOT'),
      `${moTa(x1)} / ${moTa(x2)} / ${moTa(x3)}`);
    const xt = await ban(THUONG, 3, x.sdt, 300000);
    k('B3 thẻ thường không tính vào trần (đã đủ 2 KM vẫn mua 3 thẻ thường) → 200', la(xt, 200), moTa(xt));
    const y = await khach();
    await ban(KM, 1, y.sdt, 95000);
    const y2 = await ban(KM, 2, y.sdt, 190000), y1 = await ban(KM, 1, y.sdt, 95000);
    k('B3 đã 1, mua 2 cùng đơn (= 3) → 400; mua 1 (= 2) → 200', la(y2, 400, 'GIFT_KM_HET_LUOT') && la(y1, 200), `${moTa(y2)} / ${moTa(y1)}`);
    const z = await khach();
    const z1 = await ban(KM, 2, z.sdt, 190000);
    const thangTruoc = (() => { const n = getNow(); const t = new Date(Date.UTC(+n.slice(0, 4), +n.slice(5, 7) - 2, 15)); return t.toISOString().slice(0, 10) + 'T10:00:00'; })();
    await db.run('UPDATE pos_gift_card SET mua_luc = ? WHERE order_id = ?', [thangTruoc, z1.j.order?.id || 0]).catch(() => {});
    const z2 = await ban(KM, 2, z.sdt, 190000);
    k('B3 2 thẻ KM của THÁNG TRƯỚC không tính → mua 2 thẻ KM tháng này → 200', la(z1, 200) && la(z2, 200), `${moTa(z1)} / ${moTa(z2)}`);
    const huy = z2.j.order ? (await theCua(z2.j.order.id))[0] : null;
    const h = huy ? await goi('POST', `/pos/gift-card/${huy.id}/huy`, { pin: PIN, ly_do: 'Khách đổi ý — hoàn tay' }, tkChu) : { status: 0, j: {} };
    const z3 = await ban(KM, 1, z.sdt, 95000);
    k('B3 thẻ KM đã huỷ không tính → huỷ 1 rồi mua lại 1 → 200', la(h, 200) && la(z3, 200), `${moTa(h)} / ${moTa(z3)}`);
    const w = await khach();
    await ban(KM, 1, w.sdt, 95000);
    let trong = null;
    co.mocTruocTx = async () => { trong = await ban(KM, 1, w.sdt, 95000); };   // đơn B chạy TRỌN ngay trước khi giao dịch của đơn A mở
    const ngoai = await ban(KM, 1, w.sdt, 95000);
    k('B3 hai đơn KM cùng lúc khi còn 1 suất → đúng một đơn 200, đơn kia 400 GIFT_KM_HET_LUOT; khách có đúng 2 thẻ KM', !!trong && la(trong, 200)
      && la(ngoai, 400, 'GIFT_KM_HET_LUOT') && (await so('SELECT COUNT(*) AS n FROM pos_gift_card WHERE mua_sdt = ? AND khuyen_mai = 1', [w.sdt])) === 2,
    `${trong && moTa(trong)} / ${moTa(ngoai)}`);
    const v = await khach();
    await ban(KM, 2, v.sdt, 190000);
    const bg = await baoGia(v, gio([gift(KM)]));
    k('B3 App báo giá thẻ KM khi đã đủ trần → 400 GIFT_KM_HET_LUOT (báo sớm, chưa tạo phiên)', la(bg, 400, 'GIFT_KM_HET_LUOT'), moTa(bg));
  });

  muc('[P] B2 App — dòng { loai: "gift", ma_menh_gia, so_luong? } qua /gio/bao-gia + /don, mã vào "Quà đã mua" của người mua');
  let kApp = null;
  await chay('P', async () => {
    kApp = await khach();
    const b = await baoGia(kApp, gio([gift(KM, { so_luong: 2 })]));
    const d0 = b.j.dong?.[0];
    k('B2 báo giá 2 thẻ KM → 200, tong 190.000; dòng đúng 6 trường { loai "gift", ma_menh_gia, ma null, so_luong 2, don_gia 95.000, thanh_tien }; giam[] rỗng',
      la(b, 200) && b.j.tong === 190000 && !!d0 && bang(Object.keys(d0).sort(), ['don_gia', 'loai', 'ma', 'ma_menh_gia', 'so_luong', 'thanh_tien'])
      && d0.loai === 'gift' && d0.ma_menh_gia === KM && d0.ma === null && d0.so_luong === 2 && d0.don_gia === 95000 && d0.thanh_tien === 190000
      && bang(b.j.giam, []), `${moTa(b)} · ${JSON.stringify(b.j)}`);
    const sai = await Promise.all([gift(KM, { so_luong: 11 }), gift(KM, { so_luong: 0 }), gift(0), gift(KM, { gia: 1 }), { loai: 'gift' }]
      .map((x) => baoGia(kApp, gio([x]))));
    k('B2 so_luong 11 / 0 · ma_menh_gia 0 · khoá lạ · thiếu mã → 400 YEU_CAU_KHONG_HOP_LE', sai.every((r) => la(r, 400, 'YEU_CAU_KHONG_HOP_LE')), sai.map(moTa).join(' / '));
    const gop = await baoGia(kApp, gio([gift(KM), { ma: maMon(0), so_luong: 1 }]));
    const viTra = await dat1(kApp, gio([gift(THUONG)]), { cach_tra: 'vi', pin: '1357', tong_da_xem: 100000 });
    k('B2 gift + món → 400 GIFT_KHONG_GOP; trả bằng tài khoản → 400 GIFT_TRA_TIEN_THAT (nguyên mã)', la(gop, 400, 'GIFT_KHONG_GOP') && la(viTra, 400, 'GIFT_TRA_TIEN_THAT'),
      `${moTa(gop)} / ${moTa(viTra)}`);
    const d = await dat1(kApp, gio([gift(KM, { so_luong: 2 })]));
    const p = d.j.ma_don ? await phienCua(d.j.ma_don) : null;
    if (p) await webhook(p);
    const dm = await goi('GET', '/kh/gift-card/da-mua', undefined, kApp.tk);
    const xem = d.j.ma_don ? await goi('GET', `/kh/don/${d.j.ma_don}`, undefined, kApp.tk) : { j: {} };
    k('B2 đặt đơn QR → tiền về → 2 mã "chua_nhap" trong /gift-card/da-mua của người mua, mã đầy đủ', la(d, 200) && (dm.j.data || []).length === 2
      && dm.j.data.every((x) => x.trang_thai === 'chua_nhap' && /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(x.ma_the)), `${moTa(d)} · ${JSON.stringify(dm.j)}`);
    k('B2 GET /don/:ma: dòng loai "gift"', xem.j.don?.mon?.[0]?.loai === 'gift', JSON.stringify(xem.j.don?.mon));
    // Tiền QR về MUỘN (phiên hết hạn) của đơn App chỉ-gift → máy tự chốt đơn như đơn chỉ-nạp (thanh-toan.js chiTheNap)
    const km = await khach();
    const dl = await dat1(km, gio([gift(THUONG)]));
    const pl = dl.j.ma_don ? await phienCua(dl.j.ma_don) : null;
    if (pl) {
      await db.run("UPDATE pos_phien_thanh_toan SET het_han = strftime('%Y-%m-%dT%H:%M:%S', het_han, '-700 seconds') WHERE id = ?", [pl.id]);
      await webhook(await db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [pl.id]));
    }
    k('B2 tiền QR về muộn của đơn App chỉ-gift → đơn + 1 mã, ví người mua KHÔNG cộng', !!pl
      && (await so('SELECT COUNT(*) AS n FROM pos_gift_card WHERE mua_sdt = ?', [km.sdt])) === 1 && (await vi(km.sdt)).so_du === 0, String((await vi(km.sdt)).so_du));
  });

  muc('[C] C1 Nhập mã — App + quầy, một lần, hết hạn, sai mã, giới hạn thử SĐT + IP; C2 tiêu tiền gift có điểm');
  await chay('C', async () => {
    const kB = await khach();
    const r = await ban(KM, 1, kA.sdt, 95000).then(async (x) => (x.status === 200 ? x : (await caiDat({ han_thang: 12, km_toi_da_thang: 9 }), ban(KM, 1, kA.sdt, 95000))));
    const maKm = await maDau(r);
    const n = await nhapApp(kB, maKm);
    const v = await vi(kB.sdt);
    const so1 = await db.queryOne("SELECT * FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'gift_card'", [kB.sdt]).catch(() => null);
    k('C1 App: người nhận (KHÁC người mua) nhập mã KM → 200 { success, vao_tk 100.000, so_du_vi 100.000 }', la(n, 200) && n.j.success === true
      && n.j.vao_tk === 100000 && n.j.so_du_vi === 100000 && n.j.da_nhap_truoc === false
      && bang(Object.keys(n.j).sort(), ['da_nhap_truoc', 'so_du_vi', 'success', 'vao_tk']), `${moTa(n)} · ${JSON.stringify(n.j)}`);
    k('C1 / Q2 ví +100.000: ngăn thưởng 5.000 (chênh thẻ KM), sổ ví loại gift_card, KHÔNG cộng tổng nạp', v.so_du === 100000 && v.thuong === 5000 && v.nap === 0
      && Number(so1?.amount) === 100000 && Number(so1?.thuong) === 5000 && so1?.order_id === null, `${JSON.stringify(v)} · ${JSON.stringify(so1)}`);
    const lai = await nhapApp(kB, maKm), khac = await nhapApp(await khach(), maKm);
    k('C1 (thư App 05.12) CHÍNH người đã nhập nhập lại → 200 da_nhap_truoc true, so_du_vi 100.000; ví KHÔNG cộng lần hai, sổ ví đúng 1 dòng',
      la(lai, 200) && lai.j.da_nhap_truoc === true && lai.j.vao_tk === 100000 && lai.j.so_du_vi === 100000 && (await vi(kB.sdt)).so_du === 100000
      && (await so("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'gift_card'", [kB.sdt])) === 1,
      `${moTa(lai)} · ${JSON.stringify(lai.j)}`);
    k('C1 NGƯỜI KHÁC nhập mã đã dùng → 409 GIFT_DA_NHAP, ví người nhập trước không đổi', la(khac, 409, 'GIFT_DA_NHAP') && (await vi(kB.sdt)).so_du === 100000,
      moTa(khac));
    // Soát vòng 1 — chốt "một lần" TẤT ĐỊNH: giao dịch thấy thẻ "chưa nhập" (đọc cũ — người khác vừa nhập xong) → câu UPDATE có điều kiện + kiểm changes
    // vẫn phải chặn: 409 GIFT_DA_NHAP, người thứ hai KHÔNG được cộng ví, thẻ vẫn của người nhập trước.
    const kCu = await khach();
    let docCu = null;
    if (G.giaoDich && G.nhapMa && maKm) {
      docCu = await G.giaoDich((tx) => {
        let dau = true;
        const txCu = { run: (...a) => tx.run(...a), query: (...a) => tx.query(...a), queryOne: async (...a) => {
          const x = await tx.queryOne(...a);
          if (dau && x && 'tt' in x) { dau = false; return { ...x, tt: 'chua_nhap', nhap_sdt: null }; }
          return x;
        } };
        return G.nhapMa(txCu, { ma: maKm, sdt: kCu.sdt, nguoi: 'thu' });
      });
    }
    const chuThe = await db.queryOne('SELECT nhap_sdt FROM pos_gift_card WHERE ma = ?', [maKm || '']).catch(() => null);
    k('C1 (soát vòng 1) đọc cũ "chưa nhập" trong giao dịch → UPDATE có điều kiện chặn: 409 GIFT_DA_NHAP, người thứ hai ví 0, sổ ví 0 dòng, thẻ vẫn của người trước',
      bang(docCu?.loi, [409, 'GIFT_DA_NHAP', 'Mã gift card đã được nhập']) && (await vi(kCu.sdt)).so_du === 0 && chuThe?.nhap_sdt === kB.sdt
      && (await so("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'gift_card'", [kCu.sdt])) === 0,
      `${JSON.stringify(docCu)} · ${JSON.stringify(chuThe)}`);
    // Quầy nhập ở hồ sơ khách (gõ chữ thường, có gạch, khoảng trắng)
    const kC = await khach();
    const go = maA[0] ? `  ${maA[0].slice(0, 4).toLowerCase()}-${maA[0].slice(4, 8)} ${maA[0].slice(8)} ` : '';
    const q = await nhapQuay(kC.sdt, go);
    k('C1 quầy nhập mã (gõ thường / gạch / khoảng trắng) vào khách → 200 vao_tk 100.000 (thẻ thường: thưởng 0)', la(q, 200) && q.j.vao_tk === 100000
      && (await vi(kC.sdt)).so_du === 100000 && (await vi(kC.sdt)).thuong === 0, `${moTa(q)} · ${JSON.stringify(await vi(kC.sdt))}`);
    // Hai người cùng nhập một mã: lệnh B chạy TRỌN ngay trước khi giao dịch của lệnh A mở → đúng một thành công, ví cộng một lần
    const kD = await khach(), kE = await khach();
    let trong = null;
    co.mocTruocTx = async () => { trong = await nhapApp(kE, maA[1], '10.0.0.2'); };
    const ngoai = await nhapApp(kD, maA[1], '10.0.0.2');
    const cong = await so("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE type = 'gift_card' AND customer_phone IN (?, ?)", [kD.sdt, kE.sdt]);
    k('C1 hai người cùng nhập một mã → đúng 1 × 200 + 1 × 409 GIFT_DA_NHAP; sổ ví đúng MỘT dòng', !!trong && la(trong, 200) && la(ngoai, 409, 'GIFT_DA_NHAP')
      && cong === 1, `${trong && moTa(trong)} / ${moTa(ngoai)} · ${cong}`);
    // Hết hạn: đúng mốc = hết; ngay trước mốc → nhập được (gọi hàm thật với `luc` cố định — tất định)
    const rh = await ban(THUONG, 2, kA.sdt, 200000);
    const [h1, h2] = rh.j.order ? await theCua(rh.j.order.id) : [];
    const nhapLuc = async (ma, sdt, luc) => {
      const tx = await db.beginTransaction();
      try { const kq = await G.nhapMa(tx, { ma, sdt, nguoi: 'thu', luc }); if (kq.loi) await tx.rollback(); else await tx.commit(); return kq; } catch (e) { await tx.rollback(); throw e; }
    };
    const truoc1 = (s) => new Date(Date.parse(s + 'Z') - 1000).toISOString().slice(0, 19);
    const kF = await khach();
    const hd = h1 && G.nhapMa ? await nhapLuc(h1.ma, kF.sdt, h1.het_han_nhap) : null;
    const ht = h2 && G.nhapMa ? await nhapLuc(h2.ma, kF.sdt, truoc1(h2.het_han_nhap)) : null;
    k('C1 nhập ĐÚNG mốc hạn → GIFT_HET_HAN (400); trước mốc 1 giây → nhập được', hd?.loi?.[1] === 'GIFT_HET_HAN' && hd.loi[0] === 400 && !ht?.loi && ht?.vao_tk === 100000,
      `${JSON.stringify(hd)} / ${JSON.stringify(ht)}`);
    if (h1) await db.run("UPDATE pos_gift_card SET het_han_nhap = '2000-01-01T00:00:00' WHERE id = ?", [h1.id]);
    const hh = await nhapApp(kF, h1?.ma);
    k('C1 App nhập mã quá hạn → 400 GIFT_HET_HAN', la(hh, 400, 'GIFT_HET_HAN'), moTa(hh));
    // Sai mã + giới hạn thử
    const kG = await khach();
    const sai1 = await nhapApp(kG, 'ABCD-EFGH-JKMN', '10.0.1.1');
    k('C1 sai mã → 404 GIFT_KHONG_CO', la(sai1, 404, 'GIFT_KHONG_CO'), moTa(sai1));
    const rg = await ban(THUONG, 1, kA.sdt, 100000), maG = await maDau(rg);
    for (let i = 0; i < 3; i++) await nhapApp(kG, 'ZZZZ-ZZZZ-ZZZ' + (i + 2), '10.0.1.1');
    const lan5 = await nhapApp(kG, maG, '10.0.1.1');
    k('C1 4 lần sai rồi lần 5 gõ ĐÚNG → 200 (giữ lượt trước khi so, lần đúng không bị chặn)', la(lan5, 200), moTa(lan5));
    // Nhập lại mã CỦA MÌNH (200 da_nhap_truoc) KHÔNG xoá đếm sai — không thì dò 4 lần, nhập lại mã cũ, dò tiếp mãi
    const kR = await khach(), maR = await maDau(await ban(THUONG, 1, kA.sdt, 100000));
    await nhapApp(kR, maR, '10.0.4.1');
    for (let i = 0; i < 4; i++) await nhapApp(kR, 'RRRR-RRRR-RRR' + (i + 2), '10.0.4.1');
    const lapR = await nhapApp(kR, maR, '10.0.4.1'), sai5 = await nhapApp(kR, 'RRRR-RRRR-RRR7', '10.0.4.1'), lan6R = await nhapApp(kR, 'RRRR-RRRR-RRR8', '10.0.4.1');
    k('C1 4 lần sai → nhập lại mã của mình 200 da_nhap_truoc → lần sai thứ 5 vẫn 404 → lần 6 429 (nhập lại không xoá đếm)', la(lapR, 200)
      && lapR.j.da_nhap_truoc === true && la(sai5, 404, 'GIFT_KHONG_CO') && la(lan6R, 429, 'QUA_NHIEU_LAN'), `${moTa(lapR)} / ${moTa(sai5)} / ${moTa(lan6R)}`);
    // Quầy quét QR phiếu in = link …/nhanqua?ma=<mã> → nhận như mã trần
    const kL = await khach(), maL = await maDau(await ban(THUONG, 1, kA.sdt, 100000));
    const qLink = await nhapQuay(kL.sdt, `https://tuquyduong.com/nhanqua?ma=${maL}`);
    k('C1 quầy quét link QR phiếu (https://tuquyduong.com/nhanqua?ma=<mã>) → 200 vao_tk 100.000', la(qLink, 200) && qLink.j.vao_tk === 100000
      && (await vi(kL.sdt)).so_du === 100000, `${moTa(qLink)} · ${maL}`);
    const kH = await khach();
    for (let i = 0; i < 5; i++) await nhapApp(kH, 'YYYY-YYYY-YYY' + (i + 2), '10.0.2.1');
    const lan6 = await nhapApp(kH, maG, '10.0.2.1');
    const ipKhac = await nhapApp(kH, 'YYYY-YYYY-YYYY', '10.0.2.99');
    k('C1 5 lần sai cùng SĐT + IP → lần 6 429 QUA_NHIEU_LAN (cả mã đúng); IP khác chưa bị khoá → 404', la(lan6, 429, 'QUA_NHIEU_LAN') && la(ipKhac, 404, 'GIFT_KHONG_CO'),
      `${moTa(lan6)} / ${moTa(ipKhac)}`);
    const ds20 = [];
    for (let i = 0; i < 20; i++) ds20.push(await khach(null));
    for (const x of ds20) await nhapApp(x, 'XXXX-XXXX-XXX2', '10.0.3.1');
    const lan21 = await nhapApp(await khach(null), 'XXXX-XXXX-XXX3', '10.0.3.1');
    k('C1 20 lần sai rải 20 SĐT cùng IP → lần 21 (SĐT mới) 429 QUA_NHIEU_LAN', la(lan21, 429, 'QUA_NHIEU_LAN'), moTa(lan21));
    const kQ = await khach();
    for (let i = 0; i < 5; i++) await nhapQuay(kQ.sdt, 'WWWW-WWWW-WWW' + (i + 2));
    const q6 = await nhapQuay(kQ.sdt, 'WWWW-WWWW-WWWW'), qKhac = await nhapQuay((await khach(null)).sdt, 'WWWW-WWWW-WWWW');
    k('C1 quầy: 5 lần sai cho một khách → lần 6 429; cùng người, khách khác vẫn thử được (404)', la(q6, 429, 'QUA_NHIEU_LAN') && la(qKhac, 404, 'GIFT_KHONG_CO'),
      `${moTa(q6)} / ${moTa(qKhac)}`);
    const nv = await nhapQuay(kQ.sdt, 'WWWW-WWWW-WWW2', tkNv), ql = await nhapQuay(kQ.sdt, 'WWWW-WWWW-WWW2', tkQl);
    k('C1 quầy nhập cần quyền nạp tiền (topup_balance — hôm nay chỉ chủ quán): nhân viên / quản lý → 403', nv.status === 403 && ql.status === 403,
      `${moTa(nv)} / ${moTa(ql)}`);
    // C2: tiêu tiền gift card (nằm trong ví) có điểm như tiền nạp — so với số tính tay: 50.000 / 10.000 = 5 điểm
    const ph = await goi('POST', '/pos/thanh-toan/phien', { cach: 'tai_khoan', tru_tai_khoan: true, pin: '1357', don: { customer_phone: kC.sdt, items: [monQuay(0, 2)] } }, tkChu);
    const ch = ph.j.phien ? await goi('POST', `/pos/thanh-toan/phien/${ph.j.phien.id}/chot`, {}, tkChu) : { status: 0, j: {} };
    const oid = ch.j.order?.id;
    k('C2 khách tiêu 50.000 tiền gift card bằng tài khoản → 5 điểm (tính tay 50.000 / 10.000), ví còn 50.000', la(ch, 200) && (await diemDon(oid)) === 5
      && (await vi(kC.sdt)).so_du === 50000, `${moTa(ph)} / ${moTa(ch)} · ${await diemDon(oid)}`);
  });

  muc('[H] C3 Huỷ mã chưa nhập (chủ quán + PIN + lý do) — không hoàn tiền tự động; đơn mua gift không huỷ / hoàn được');
  await chay('H', async () => {
    const r = await ban(THUONG, 3, kA.sdt, 300000);
    const [t1, t2, t3] = r.j.order ? await theCua(r.j.order.id) : [];
    const huy = (t, than = {}, tk = tkChu) => goi('POST', `/pos/gift-card/${t?.id}/huy`, { pin: PIN, ly_do: 'Khách trả lại — hoàn tay', ...than }, tk);
    const viTruoc = await vi(kA.sdt);
    const nv = await huy(t1, {}, tkQl), sp = await huy(t1, { pin: '0000' }), kl = await huy(t1, { ly_do: '  ' });
    k('C3 quản lý → 403 CHI_CHU_QUAN; sai PIN → 4xx; thiếu lý do → 400 — thẻ vẫn chưa nhập', la(nv, 403, 'CHI_CHU_QUAN') && sp.status >= 400 && sp.status < 500
      && kl.status === 400 && (await db.queryOne('SELECT huy_luc FROM pos_gift_card WHERE id = ?', [t1?.id || 0]).catch(() => ({ huy_luc: 'x' })))?.huy_luc === null,
    `${moTa(nv)} / ${moTa(sp)} / ${moTa(kl)}`);
    const ok = await huy(t1);
    const sauHuy = await db.queryOne('SELECT status FROM pos_orders WHERE id = ?', [r.j.order?.id || 0]);
    k('C3 chủ quán + PIN + lý do huỷ thẻ chưa nhập → 200; ví người mua KHÔNG đổi, đơn mua vẫn completed (hoàn tay ngoài hệ thống)', la(ok, 200)
      && bang(await vi(kA.sdt), viTruoc) && sauHuy?.status === 'completed', `${moTa(ok)} · ${sauHuy?.status}`);
    const lai = await huy(t1), nhapHuy = await nhapApp(await khach(), t1?.ma, '10.0.9.1');
    k('C3 / Q5 huỷ lại → 409 GIFT_DA_HUY; nhập thẻ đã huỷ → 409 GIFT_DA_HUY', la(lai, 409, 'GIFT_DA_HUY') && la(nhapHuy, 409, 'GIFT_DA_HUY'), `${moTa(lai)} / ${moTa(nhapHuy)}`);
    await nhapApp(await khach(), t2?.ma, '10.0.9.2');
    const daNhap = await huy(t2);
    k('C3 thẻ đã nhập → huỷ 409 GIFT_DA_NHAP (không hoàn, không đổi tiền mặt)', la(daNhap, 409, 'GIFT_DA_NHAP'), moTa(daNhap));
    const oid = r.j.order?.id;
    const c = await goi('PUT', `/pos/orders/${oid}/cancel`, { reason: 'thử huỷ' }, tkChu), x = await goi('DELETE', `/pos/orders/${oid}`, undefined, tkChu);
    const h = await goi('POST', '/pos/refunds', { order_id: oid, reason: 'thử hoàn' }, tkChu);
    const s = await goi('POST', '/pos/damages', { order_id: oid, product_code: `GIFT-${THUONG}`, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 1000 }, tkChu);
    k('C3 / Q8 đơn mua gift: huỷ / xoá / xin hoàn → 400 NAP_KHONG_HOAN, báo sự cố → 400 DON_NAP_KHONG_SU_CO (thừa hưởng dải nạp); thẻ thứ 3 vẫn nhập được',
      la(c, 400, 'NAP_KHONG_HOAN') && la(x, 400, 'NAP_KHONG_HOAN') && la(h, 400, 'NAP_KHONG_HOAN') && la(s, 400, 'DON_NAP_KHONG_SU_CO')
      && la(await nhapApp(await khach(), t3?.ma, '10.0.9.3'), 200), [c, x, h, s].map(moTa).join(' / '));
  });

  muc('[D] D1 Đối soát gift card — MỘT hàm chung, số khớp tính tay + phương trình đầu / cuối kỳ');
  await chay('D', async () => {
    await caiDat({ han_thang: 12, km_toi_da_thang: 9 });
    const kd = await khach();
    const the = async (mgId, tien) => (await theCua((await ban(mgId, 1, kd.sdt, tien)).j.order?.id || 0))[0];
    const [a, b, c, d, e] = [await the(KM, 95000), await the(THUONG, 100000), await the(THUONG, 100000), await the(THUONG, 100000), await the(THUONG, 100000)];
    const dat = async (t, cot) => {   // ngày đơn đi CÙNG ngày mua (soát vòng 1: đối chiếu tiền đơn gift theo ngày đơn)
      await db.run(`UPDATE pos_gift_card SET ${Object.keys(cot).map((x) => x + ' = ?').join(', ')} WHERE id = ?`, [...Object.values(cot), t.id]);
      if (cot.mua_luc) await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [cot.mua_luc, t.order_id]);
    };
    // Kỳ 2025-03: a bán 05 nhập 10 · b bán 06 còn hạn · c bán 07 huỷ 08 · d bán 2024-02 hết hạn 15/03 · e bán 2025-02 nhập 20/03
    await dat(a, { mua_luc: '2025-03-05T09:00:00', het_han_nhap: '2026-03-05T09:00:00', nhap_luc: '2025-03-10T09:00:00', nhap_sdt: kd.sdt });
    await dat(b, { mua_luc: '2025-03-06T09:00:00', het_han_nhap: '2026-03-06T09:00:00' });
    await dat(c, { mua_luc: '2025-03-07T09:00:00', het_han_nhap: '2026-03-07T09:00:00', huy_luc: '2025-03-08T09:00:00', huy_boi: 'thu', huy_ly_do: 'thu' });
    await dat(d, { mua_luc: '2024-02-01T09:00:00', het_han_nhap: '2025-03-15T09:00:00' });
    await dat(e, { mua_luc: '2025-02-10T09:00:00', het_han_nhap: '2026-02-10T09:00:00', nhap_luc: '2025-03-20T09:00:00', nhap_sdt: kd.sdt });
    const s = G.soLieu ? await G.soLieu('2025-03-01', '2025-03-31') : {};
    const dau = G.soLieu ? (await G.soLieu('2025-02-01', '2025-02-28')).chua_nhap : {};
    k('D1 Bán gift card: 3 thẻ · 295.000 (tiền thật thu) · vào TK 300.000', bang(s.ban, { so_the: 3, khach_tra: 295000, vao_tk: 300000 }), JSON.stringify(s.ban));
    k('D1 (soát vòng 1) chưa nhập ĐẦU KỲ do máy chủ trả: 2 thẻ · 200.000 = chưa nhập cuối kỳ trước', bang(s.dau_ky, { so_the: 2, vao_tk: 200000 })
      && bang(s.dau_ky, { so_the: dau?.so_the, vao_tk: dau?.vao_tk }), `${JSON.stringify(s.dau_ky)} · ${JSON.stringify(dau)}`);
    k('D1 (soát vòng 1) đối chiếu tiền THẬT: tiền mặt + CK của đơn gift theo ngày đơn 295.000 = bán · khách trả', s.doi_chieu?.tien_don === 295000
      && s.ban?.khach_tra === 295000, JSON.stringify(s.doi_chieu));
    k('D1 (soát vòng 2) kỳ 2025-03: thẻ "đã nhập" dựng tay KHÔNG có dòng sổ ví → vi_nhap 0 ≠ đã nhập 200.000: khop_vi false; tiền + phương trình khớp (cuối 100.000)',
      s.doi_chieu?.vi_nhap === 0 && s.doi_chieu.khop_vi === false && s.doi_chieu.khop_tien === true && s.doi_chieu.khop_phuong_trinh === true
      && s.doi_chieu.cuoi_tinh === 100000, JSON.stringify(s.doi_chieu));
    if (b) await db.run('UPDATE pos_gift_card SET khach_tra = 1 WHERE id = ?', [b.id]);
    const s2 = G.soLieu ? await G.soLieu('2025-03-01', '2025-03-31') : {};
    if (b) await db.run('UPDATE pos_gift_card SET khach_tra = 100000 WHERE id = ?', [b.id]);
    k('D1 (soát vòng 2) dòng thẻ lệch tiền đơn (khach_tra sửa tay còn 1đ) → bán 195.001, tiền đơn VẪN 295.000 (đọc từ pos_orders), khop_tien false',
      s2.ban?.khach_tra === 195001 && s2.doi_chieu?.tien_don === 295000 && s2.doi_chieu.khop_tien === false, `${JSON.stringify(s2.ban)} · ${JSON.stringify(s2.doi_chieu)}`);
    k('D1 Gift card đã nhập (tiền vào ví): 2 thẻ · 200.000', bang(s.da_nhap, { so_the: 2, vao_tk: 200000 }), JSON.stringify(s.da_nhap));
    k('D1 Gift card chưa nhập cuối kỳ (nợ quán): 1 thẻ · vào TK 100.000 · khách trả 100.000', bang(s.chua_nhap, { so_the: 1, vao_tk: 100000, khach_tra: 100000 }),
      JSON.stringify(s.chua_nhap));
    k('D1 Gift card hết hạn không nhập: 1 thẻ · 100.000', bang(s.het_han, { so_the: 1, vao_tk: 100000 }), JSON.stringify(s.het_han));
    k('D1 Gift card huỷ (tiền phải hoàn tay): 1 thẻ · khách trả 100.000 · vào TK 100.000', bang(s.da_huy, { so_the: 1, khach_tra: 100000, vao_tk: 100000 }),
      JSON.stringify(s.da_huy));
    k('D1 phương trình: chưa nhập đầu kỳ 200.000 + bán 300.000 − nhập 200.000 − hết hạn 100.000 − huỷ 100.000 = chưa nhập cuối 100.000',
      dau?.vao_tk === 200000 && dau.vao_tk + 300000 - s.da_nhap?.vao_tk - s.het_han?.vao_tk - s.da_huy?.vao_tk === s.chua_nhap?.vao_tk, JSON.stringify(dau));
    const ss = await doiSoat.soSach(getNow().slice(0, 10), getNow().slice(0, 10));
    const tienGift = await so(`SELECT COALESCE(SUM(o.cash_amount + o.transfer_amount), 0) AS n FROM pos_orders o WHERE DATE(o.created_at) = ?
      AND o.id IN (SELECT order_id FROM pos_order_items WHERE product_id <= -3000000)`, [getNow().slice(0, 10)]);
    k('D1 Sổ sách: tiền bán gift tách riêng trong_do_gift, KHÔNG lẫn vào trong_do_nap', tienGift > 0 && ss.tien_vao?.trong_do_gift === tienGift
      && ss.tien_vao.trong_do_nap === await so(`SELECT COALESCE(SUM(o.cash_amount + o.transfer_amount), 0) AS n FROM pos_orders o WHERE DATE(o.created_at) = ?
        AND o.id IN (SELECT order_id FROM pos_order_items WHERE product_id <= -2000000 AND product_id > -3000000)`, [getNow().slice(0, 10)]),
    `${JSON.stringify(ss.tien_vao)} · ${tienGift}`);
    const napHn = await goi('POST', '/pos/wallets/topup', { phone: kd.sdt, amount: 50000 }, tkChu);   // dòng ví KHÁC loại cùng ngày — không được lẫn vào vi_nhap
    const hn = getNow().slice(0, 10), sh = G.soLieu ? await G.soLieu(hn, hn) : {};
    const viHn = await so("SELECT COALESCE(SUM(amount), 0) AS n FROM pos_balance_transactions WHERE type = 'gift_card' AND DATE(created_at) = ?", [hn]);
    k('D1 (soát vòng 1) đối chiếu SỔ VÍ: Σ sổ ví gift_card hôm nay = vi_nhap = đã nhập hôm nay (> 0); nạp tay 50.000 cùng ngày không lẫn vào',
      la(napHn, 200) && viHn > 0 && sh.doi_chieu?.vi_nhap === viHn && sh.doi_chieu.khop_vi === true
      && sh.da_nhap?.vao_tk === viHn, `${viHn} · ${JSON.stringify(sh.doi_chieu)} · ${JSON.stringify(sh.da_nhap)}`);
    const ngoai = [];
    for (const f of ['routes', 'utils', 'kho']) {
      for (const tep of fs.readdirSync(path.join(MAY_CHU, f), { recursive: true })) {
        const p = path.join(MAY_CHU, f, String(tep));
        if (!p.endsWith('.js') || ['utils/giftCard.js', 'routes/backup.js'].some((x) => p.endsWith(x))) continue;
        if (fs.readFileSync(p, 'utf8').includes('pos_gift_card')) ngoai.push(path.relative(MAY_CHU, p));
      }
    }
    const ds = fs.readFileSync(path.join(MAY_CHU, 'utils', 'doiSoat.js'), 'utf8');
    k('D1 một hàm chung: doiSoat.js gọi giftCard.soLieu; không file route / util nào khác viết SQL trên pos_gift_card', /soLieu\(/.test(ds) && !ngoai.length && !!G.soLieu,
      ngoai.join(', '));
  });

  muc('[K] D2 /api/kh — GET /gift-card, /gift-card/da-mua (token, che mã), /gift-card/nhap; GET /vi loai gift_card');
  await chay('K', async () => {
    const m = await goi('GET', '/kh/gift-card');
    k('D2 GET /gift-card (không token) → menh_gia[] đúng 4 trường { ma, ten, khach_tra, vao_tk }, chỉ mệnh giá bật', la(m, 200) && m.j.success === true
      && bang((m.j.menh_gia || []).map((x) => Object.keys(x).sort()), [['khach_tra', 'ma', 'ten', 'vao_tk'], ['khach_tra', 'ma', 'ten', 'vao_tk']])
      && bang(m.j.menh_gia.map((x) => x.ma), [KM, THUONG]), `${moTa(m)} · ${JSON.stringify(m.j)}`);
    const kA2 = await khach(), kB2 = await khach();
    const r = await ban(THUONG, 3, kA2.sdt, 300000);
    const [t1, t2, t3] = r.j.order ? await theCua(r.j.order.id) : [];
    const rB2 = await ban(THUONG, 1, kB2.sdt, 100000);
    await nhapApp(kB2, t2?.ma, '10.0.8.1');
    if (t3) await db.run("UPDATE pos_gift_card SET het_han_nhap = '2000-01-01T00:00:00' WHERE id = ?", [t3.id]);
    const dm = await goi('GET', '/kh/gift-card/da-mua', undefined, kA2.tk);
    const theo = (t) => (dm.j.data || []).find((x) => x.ma_the.replace(/-/g, '').slice(0, 4) === t?.ma.slice(0, 4) && x.ma_the.slice(-4) === t.ma.slice(-4));
    const d1 = theo(t1), d2 = theo(t2), d3 = theo(t3);
    k('D2 da-mua: đúng 5 trường { ma_the, menh_gia, mua_luc, trang_thai, het_han_nhap }; chỉ 3 thẻ của chính khách', la(dm, 200) && (dm.j.data || []).length === 3
      && dm.j.data.every((x) => bang(Object.keys(x).sort(), ['het_han_nhap', 'ma_the', 'menh_gia', 'mua_luc', 'trang_thai'])), `${moTa(dm)} · ${JSON.stringify(dm.j)}`);
    k('D2 da-mua: chưa nhập → mã đầy đủ XXXX-XXXX-XXXX; đã nhập / hết hạn → che giữa; trang_thai chua_nhap / da_nhap / het_han; menh_gia = 100.000',
      d1?.ma_the === `${t1.ma.slice(0, 4)}-${t1.ma.slice(4, 8)}-${t1.ma.slice(8)}` && d1.trang_thai === 'chua_nhap' && d1.menh_gia === 100000
      && d2?.ma_the === `${t2.ma.slice(0, 4)}-****-${t2.ma.slice(8)}` && d2.trang_thai === 'da_nhap'
      && d3?.ma_the === `${t3.ma.slice(0, 4)}-****-${t3.ma.slice(8)}` && d3.trang_thai === 'het_han', JSON.stringify([d1, d2, d3]));
    const lach = await goi('GET', `/kh/gift-card/da-mua?sdt=${kA2.sdt}&phone=${kA2.sdt}&mua_sdt=${kA2.sdt}`, undefined, kB2.tk);
    k('D2 / Q7 khách B gửi SĐT của A trong tham số → vẫn chỉ thấy đúng 1 thẻ của B, không thấy mã của A', la(lach, 200) && (lach.j.data || []).length === 1
      && !JSON.stringify(lach.j).includes(t1?.ma.slice(4, 8) || '@@'), JSON.stringify(lach.j));
    const khongTk = await goi('GET', '/kh/gift-card/da-mua'), nhapKhongTk = await goi('POST', '/kh/gift-card/nhap', { ma: t1?.ma });
    k('D2 da-mua / nhap không token → 401', khongTk.status === 401 && nhapKhongTk.status === 401, `${moTa(khongTk)} / ${moTa(nhapKhongTk)}`);
    const v = await goi('GET', '/kh/vi', undefined, kB2.tk);
    const dong = (v.j.data || []).find((x) => x.loai === 'gift_card');
    k('D2 GET /vi: dòng loai "gift_card" (+100.000, ghi_chu "Nhập gift card", ma_don null)', la(v, 200) && dong?.so_tien === 100000 && dong.ghi_chu === 'Nhập gift card'
      && dong.ma_don === null, JSON.stringify(v.j.data));
    const qk = await goi('GET', `/pos/gift-card/khach/${kA2.sdt}`, undefined, tkNv);
    k('D2 / M3 quầy xem "Quà đã mua" của khách → 3 thẻ (id, trạng thái) cho màn hồ sơ khách', la(qk, 200) && (qk.j.data || []).length === 3
      && qk.j.data.every((x) => x.id && x.trang_thai), `${moTa(qk)} · ${JSON.stringify(qk.j)}`);
    k('D2 / M3 danh sách ở quầy CHE mã (không trường ma; ma_the dạng XXXX-****-XXXX) — mã đầy đủ chỉ ra ở phiếu in', la(qk, 200)
      && (qk.j.data || []).length > 0 && qk.j.data.every((x) => !('ma' in x) && /^[A-Z2-9]{4}-\*{4}-[A-Z2-9]{4}$/.test(x.ma_the)), JSON.stringify(qk.j.data));
    // Soát vòng 2: quyền in theo NGƯỜI GỌI — nhân viên chỉ in LẦN ĐẦU thẻ do chính mình bán; in lại / thẻ người khác bán → chủ quán + PIN.
    // Đơn r (khách A2) do CHỦ QUÁN bán (quay mặc định tkChu).
    const inP = (id, ngu = { phone: kA2.sdt }, tk = tkChu) => goi('POST', '/pos/gift-card/in', { ids: [id], ...ngu }, tk);
    const lanIn = (t) => so('SELECT lan_in AS n FROM pos_gift_card WHERE id = ?', [t?.id || 0]);
    const maDu = (t) => `${t.ma.slice(0, 4)}-${t.ma.slice(4, 8)}-${t.ma.slice(8)}`;
    // Kẻ dò: nhân viên KHÔNG bán đơn r dùng đúng các cửa đọc sẵn có (GET /don → id + order_id) rồi xin in theo đơn / theo khách
    const docDon = await goi('GET', `/pos/gift-card/don/${r.j.order?.id}`, undefined, tkNv);
    const the1 = (docDon.j.data || []).find((x) => x.id === t1?.id);
    const do1 = await inP(the1?.id, { order_id: the1?.order_id }, tkNv), do2 = await inP(the1?.id, { phone: kA2.sdt }, tkNv);
    k('M3 (soát vòng 2) nhân viên KHÔNG bán đơn: dò id + order_id qua GET /don rồi xin in (theo đơn / theo khách) → 409 GIFT_KHONG_IN_DUOC, không lộ mã, lan_in 0',
      la(docDon, 200) && !!the1 && la(do1, 409, 'GIFT_KHONG_IN_DUOC') && la(do2, 409, 'GIFT_KHONG_IN_DUOC')
      && !JSON.stringify([do1.j, do2.j]).includes(t1?.ma.slice(4, 8) || '@@') && await lanIn(t1) === 0, `${moTa(docDon)} / ${moTa(do1)} / ${moTa(do2)}`);
    const in1 = await inP(t1?.id), inNhap = await inP(t2?.id, { phone: kA2.sdt, pin: PIN });
    k('M3 / Q4 người bán in LẦN ĐẦU thẻ chưa nhập → lan_in 1 + mã đầy đủ + link_qr …/nhanqua?ma=<mã>; thẻ đã nhập (kể cả chủ quán + PIN) → 409 GIFT_KHONG_IN_DUOC',
      la(in1, 200) && in1.j.data?.[0]?.lan_in === 1 && in1.j.data[0].ma_the === maDu(t1)
      && in1.j.data[0].link_qr === `https://tuquyduong.com/nhanqua?ma=${t1.ma}` && la(inNhap, 409, 'GIFT_KHONG_IN_DUOC'), `${moTa(in1)} / ${moTa(inNhap)}`);
    const lai0 = await inP(t1?.id), laiNv = await inP(t1?.id, { phone: kA2.sdt }, tkNv), laiNvPin = await inP(t1?.id, { phone: kA2.sdt, pin: PIN }, tkNv);
    const laiSai = await inP(t1?.id, { phone: kA2.sdt, pin: '0000' });
    k('M3 (soát vòng 2) IN LẠI không PIN → 409 (kể cả người bán); nhân viên gửi PIN → 403 CHI_CHU_QUAN; chủ quán PIN sai → 4xx; lan_in vẫn 1, không lộ mã',
      la(lai0, 409, 'GIFT_KHONG_IN_DUOC') && la(laiNv, 409, 'GIFT_KHONG_IN_DUOC') && la(laiNvPin, 403, 'CHI_CHU_QUAN') && laiSai.status >= 400 && laiSai.status < 500
      && !JSON.stringify([lai0.j, laiNv.j, laiNvPin.j, laiSai.j]).includes(t1?.ma.slice(4, 8) || '@@') && await lanIn(t1) === 1,
      `${moTa(lai0)} / ${moTa(laiNv)} / ${moTa(laiNvPin)} / ${moTa(laiSai)}`);
    const in2 = await inP(t1?.id, { phone: kA2.sdt, pin: PIN });
    k('M3 (soát vòng 2) chủ quán + PIN in lại → 200, lan_in 2, mã đầy đủ (tờ in "IN LẠI · LẦN 2")', la(in2, 200) && in2.j.data?.[0]?.lan_in === 2
      && in2.j.data[0].ma_the === maDu(t1), moTa(in2));
    // Soát vòng 1: ngữ cảnh — chủ quán + PIN để ca chỉ vi phạm đúng phép ngữ cảnh
    const n0 = await lanIn(t1);
    const tron = await goi('POST', '/pos/gift-card/in', { ids: [t1?.id], pin: PIN }, tkChu), hai = await inP(t1?.id, { phone: kA2.sdt, order_id: r.j.order?.id, pin: PIN });
    k('M3 (soát vòng 1) in KHÔNG nêu ngữ cảnh / nêu cả đơn lẫn khách → 400 GIFT_CARD_KHONG_HOP_LE, lan_in không đổi', la(tron, 400, 'GIFT_CARD_KHONG_HOP_LE')
      && la(hai, 400, 'GIFT_CARD_KHONG_HOP_LE') && await lanIn(t1) === n0, `${moTa(tron)} / ${moTa(hai)}`);
    const khacKh = await inP(t1?.id, { phone: kB2.sdt, pin: PIN }), khacDon = await inP(t1?.id, { order_id: rB2.j.order?.id || 0, pin: PIN });
    k('M3 (soát vòng 1) thẻ chưa nhập của khách A in theo SĐT khách B / theo đơn của B → 409 GIFT_KHONG_IN_DUOC, không lộ mã, lan_in không đổi',
      la(khacKh, 409, 'GIFT_KHONG_IN_DUOC') && la(khacDon, 409, 'GIFT_KHONG_IN_DUOC') && !JSON.stringify([khacKh.j, khacDon.j]).includes(t1?.ma.slice(4, 8) || '@@')
      && await lanIn(t1) === n0, `${moTa(khacKh)} / ${moTa(khacDon)}`);
    // K5: nhân viên in lần đầu thẻ CHÍNH MÌNH bán (màn kết thúc) — phải KHÔNG bị chặn; ghi người in
    const rNv = await quay({ customer_phone: kA2.sdt, gift_card: { menh_gia_id: THUONG, so_luong: 1 }, cash_amount: 100000 }, tkNv);
    const [tNv] = rNv.j.order ? await theCua(rNv.j.order.id) : [];
    const theoDon = await inP(tNv?.id, { order_id: rNv.j.order?.id }, tkNv);
    const ghiIn = await db.queryOne('SELECT lan_in, in_boi, in_luc FROM pos_gift_card WHERE id = ?', [tNv?.id || 0]).catch(() => null);
    k('M2 (soát vòng 2) NHÂN VIÊN in lần đầu thẻ do chính mình bán (theo đơn) → 200, mã đầy đủ, lan_in 1; ghi in_boi = nhân viên + lúc in', la(rNv, 200)
      && la(theoDon, 200) && theoDon.j.data?.[0]?.ma_the === maDu(tNv) && ghiIn?.lan_in === 1 && ghiIn.in_boi === 'nv_qt1'
      && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(ghiIn.in_luc || ''), `${moTa(rNv)} / ${moTa(theoDon)} · ${JSON.stringify(ghiIn)}`);
    const rLe = await ban(THUONG, 1, null, 100000), [tLe] = rLe.j.order ? await theCua(rLe.j.order.id) : [];
    const inLe = await inP(tLe?.id, { order_id: rLe.j.order?.id });
    k('M2 / K5 (soát vòng 2) khách lẻ (không SĐT): người bán in phiếu theo đơn → 200, mã đầy đủ', la(rLe, 200) && la(inLe, 200)
      && inLe.j.data?.[0]?.ma_the === maDu(tLe), `${moTa(rLe)} / ${moTa(inLe)}`);
    // Vòng sửa 4 (chủ quán Q-S4): người bán = người TẠO phiên thanh toán (không phải người xác nhận tay / chốt); đơn App → không nhân viên nào in lần đầu.
    const giftThan = (sdt) => ({ customer_phone: sdt, customer_name: 'K', items: [], gift_card: { menh_gia_id: THUONG, so_luong: 1 } });
    const donPhien = async (p) => (p ? (await db.queryOne('SELECT order_id FROM pos_phien_thanh_toan WHERE id = ?', [p.id]))?.order_id || 0 : 0);
    const pQr = (await goi('POST', '/pos/thanh-toan/phien', { cach: 'payos', don: giftThan(kA2.sdt) }, tkNv)).j.phien;
    if (pQr) await webhook(await db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [pQr.id]));
    const oQr = await donPhien(pQr), [tQr] = oQr ? await theCua(oQr) : [];
    const inQr = await inP(tQr?.id, { order_id: oQr }, tkNv);
    k('M2 / K5 (vòng sửa 4) nhân viên bán QR → tiền về (webhook) → nhân viên in lần đầu theo đơn → 200, mã đầy đủ', !!tQr && la(inQr, 200)
      && inQr.j.data?.[0]?.ma_the === maDu(tQr), `${pQr ? 'phiên ' + pQr.id : 'không tạo được phiên'} / ${moTa(inQr)}`);
    const pTm = (await goi('POST', '/pos/thanh-toan/phien', { cach: 'tien_mat', don: giftThan(kA2.sdt) }, tkNv)).j.phien;
    const chTm = pTm ? await goi('POST', `/pos/thanh-toan/phien/${pTm.id}/chot`, { cash_received: 100000 }, tkNv) : { status: 0, j: {} };
    const tTm = chTm.j.order ? await theCua(chTm.j.order.id) : [];
    k('M2 (vòng sửa 4) kết quả CHỐT PHIÊN (tiền mặt) KHÔNG có mã — chỉ so_gift_card 1', la(chTm, 200) && tTm.length === 1 && chTm.j.order.so_gift_card === 1
      && !('gift_card' in chTm.j.order) && !coMa(chTm.j, tTm), `${moTa(chTm)} · ${JSON.stringify(chTm.j.order?.gift_card ?? chTm.j.order?.so_gift_card)}`);
    const pCk = (await goi('POST', '/pos/thanh-toan/phien', { cach: 'ck_tay', don: giftThan(kA2.sdt) }, tkNv)).j.phien;
    const xCk = pCk ? await goi('POST', `/pos/thanh-toan/phien/${pCk.id}/xac-nhan-tay`, { ly_do: 'Khách chuyển khoản mua thẻ' }, tkQl) : { status: 0, j: {} };
    const oCk = xCk.j.order?.id || 0, tCkDs = oCk ? await theCua(oCk) : [], [tCk] = tCkDs;
    k('M2 (vòng sửa 4) kết quả XÁC NHẬN TAY KHÔNG có mã — chỉ so_gift_card 1', la(xCk, 200) && tCkDs.length === 1 && xCk.j.order.so_gift_card === 1
      && !('gift_card' in xCk.j.order) && !coMa(xCk.j, tCkDs), `${moTa(xCk)} · ${JSON.stringify(xCk.j.order?.gift_card ?? xCk.j.order?.so_gift_card)}`);
    const xemNv = await goi('GET', `/pos/gift-card/don/${oCk}`, undefined, tkNv), xemQl = await goi('GET', `/pos/gift-card/don/${oCk}`, undefined, tkQl);
    const xemChu = await goi('GET', `/pos/gift-card/don/${oCk}`, undefined, tkChu);
    k('M3 (vòng sửa 4) danh sách báo in_lan_dau theo NGƯỜI XEM: nhân viên tạo phiên 1; quản lý xác nhận tay 0; chủ quán (không bán) 0 → màn hiện "In (PIN)"',
      xemNv.j.data?.[0]?.in_lan_dau === 1 && xemQl.j.data?.[0]?.in_lan_dau === 0 && xemChu.j.data?.[0]?.in_lan_dau === 0,
      `${JSON.stringify(xemNv.j.data?.[0]?.in_lan_dau)} / ${JSON.stringify(xemQl.j.data?.[0]?.in_lan_dau)} / ${JSON.stringify(xemChu.j.data?.[0]?.in_lan_dau)}`);
    // Soát vòng 4 (lỗi 1): hồ sơ khách (GET /khach) cũng báo cờ theo người xem — mỗi route một ca
    const coKhach = async (tk) => ((await goi('GET', `/pos/gift-card/khach/${kA2.sdt}`, undefined, tk)).j.data || []).find((x) => x.id === tCk?.id)?.in_lan_dau;
    const khNv = await coKhach(tkNv), khQl = await coKhach(tkQl);
    k('M3 (soát vòng 4) hồ sơ khách (GET /khach) báo in_lan_dau theo NGƯỜI XEM: nhân viên tạo phiên 1; quản lý xác nhận tay 0', !!tCk && khNv === 1 && khQl === 0,
      `${JSON.stringify(khNv)} / ${JSON.stringify(khQl)}`);
    const ckQl = await inP(tCk?.id, { order_id: oCk }, tkQl), ckNv = await inP(tCk?.id, { order_id: oCk }, tkNv);
    k('M3 (vòng sửa 4) phiên CK nhân viên TẠO, quản lý XÁC NHẬN TAY: quản lý in → 409 GIFT_KHONG_IN_DUOC, không lộ mã; nhân viên tạo phiên in lần đầu → 200',
      !!tCk && la(ckQl, 409, 'GIFT_KHONG_IN_DUOC') && !coMa(ckQl.j, tCkDs) && la(ckNv, 200) && ckNv.j.data?.[0]?.ma_the === maDu(tCk),
      `${moTa(ckQl)} / ${moTa(ckNv)}`);
    const kApp = await khach(), dApp = await dat1(kApp, gio([gift(THUONG)])), pApp = dApp.j.ma_don ? await phienCua(dApp.j.ma_don) : null;
    const xApp = pApp ? await goi('POST', `/pos/thanh-toan/phien/${pApp.id}/xac-nhan-tay`, { ly_do: 'Khách báo đã chuyển khoản' }, tkQl) : { status: 0, j: {} };
    const oApp = await donPhien(pApp), tAppDs = oApp ? await theCua(oApp) : [], [tApp] = tAppDs;
    const appQl = await inP(tApp?.id, { order_id: oApp }, tkQl), appChu = await inP(tApp?.id, { order_id: oApp });
    const appMay = G.giaoDich && tApp ? await G.giaoDich((tx) => G.ghiLanIn(tx, [tApp.id], { orderId: oApp, nguoi: 'app_kh' })) : null;
    k('M3 (vòng sửa 4) đơn App: người gọi trùng tên máy tạo phiên ("app_kh") cũng KHÔNG in lần đầu không PIN → GIFT_KHONG_IN_DUOC, lan_in 0',
      appMay?.loi?.[1] === 'GIFT_KHONG_IN_DUOC' && await lanIn(tApp) === 0, JSON.stringify(appMay?.loi || appMay));
    const appPin = await inP(tApp?.id, { order_id: oApp, pin: PIN });
    k('M3 (vòng sửa 4) đơn App (QR, quản lý xác nhận tay): quản lý in → 409; chủ quán KHÔNG PIN → 409 (không lộ mã); chủ quán + PIN → 200 mã đầy đủ',
      la(xApp, 200) && !coMa(xApp.j, tAppDs) && !!tApp && la(appQl, 409, 'GIFT_KHONG_IN_DUOC') && la(appChu, 409, 'GIFT_KHONG_IN_DUOC')
      && !coMa([appQl.j, appChu.j], tAppDs) && la(appPin, 200) && appPin.j.data?.[0]?.ma_the === maDu(tApp),
      `${moTa(dApp)} / ${moTa(xApp)} / ${moTa(appQl)} / ${moTa(appChu)} / ${moTa(appPin)}`);
    const hd = fs.existsSync(path.join(MAY_CHU, '..', 'HOP_DONG_API_KH.md')) ? fs.readFileSync(path.join(MAY_CHU, '..', 'HOP_DONG_API_KH.md'), 'utf8') : '';
    k('D2 hợp đồng: PHIEN_BAN 35, ba cửa gift-card trong bảng, dòng { loai: "gift" … }, loai gift_card', /^PHIEN_BAN: 35$/m.test(hd)
      && /`GET \/gift-card`/.test(hd) && /`GET \/gift-card\/da-mua`/.test(hd) && /`POST \/gift-card\/nhap`/.test(hd) && /loai: "gift", ma_menh_gia/.test(hd)
      && /gift_card/.test(hd));
  });

  muc('[L] K5 — luồng hợp lệ KHÔNG bị chặn');
  await chay('L', async () => {
    const kn = await khach();
    const nap = await quay({ customer_phone: kn.sdt, goi_nap_id: G1, cash_amount: 100000 });
    k('K5 đơn nạp quầy tiền mặt vẫn 200, ví 105.000 (thưởng 5.000)', la(nap, 200) && (await vi(kn.sdt)).so_du === 105000 && (await vi(kn.sdt)).thuong === 5000, moTa(nap));
    const mon = await quay({ customer_phone: kn.sdt, items: [monQuay(0)], cash_amount: 25000 });
    k('K5 đơn món thường tiền mặt vẫn 200 và có điểm', la(mon, 200) && (await diemDon(mon.j.order?.id)) > 0, moTa(mon));
    const ph = await goi('POST', '/pos/thanh-toan/phien', { cach: 'tai_khoan', tru_tai_khoan: true, pin: '1357', don: { customer_phone: kn.sdt, items: [monQuay(1)] } }, tkChu);
    const ch = ph.j.phien ? await goi('POST', `/pos/thanh-toan/phien/${ph.j.phien.id}/chot`, {}, tkChu) : { status: 0, j: {} };
    k('K5 đơn món trả tài khoản (phiên + PIN) vẫn 200', la(ch, 200), `${moTa(ph)} / ${moTa(ch)}`);
    const kl = await quay({ gift_card: { menh_gia_id: THUONG, so_luong: 1 }, cash_amount: 100000 });
    k('K5 khách lẻ mua thẻ thường vẫn 200', la(kl, 200), moTa(kl));
  });

  muc('[G] M2 / M5 giao diện quầy — phép tính thuần BanHang/tinh.js (giỏ gift) + phiếu in components/phieuGiftCard.js');
  await chay('G', async () => {
    const { pathToFileURL } = require('url');
    const SRC = iMC > 0 ? path.join(MAY_CHU, '..', 'client', 'src') : path.join(GOC, 'client', 'src');
    const T0 = await import(pathToFileURL(path.join(SRC, 'pages', 'BanHang', 'tinh.js')).href);
    const T = new Proxy(T0, { get: (o, p) => (p in o ? o[p] : () => ({})) });   // gốc thiếu hàm → hàm rỗng: từng ca đỏ riêng, bài không sập
    const kt = (ten, f, them = '') => { let ok = false, l = ''; try { ok = !!f(); } catch (e) { l = e.message; } k(ten, ok, l || them); };
    const P = await import(pathToFileURL(path.join(SRC, 'components', 'phieuGiftCard.js')).href).catch(() => ({ toGiftCard: () => '' }));   // gốc chưa có file → ca M5 đỏ
    const mgKm = { id: 7, ten: 'Gift 100k KM', khach_tra: 95000, vao_tk: 100000 }, mgTh = { id: 8, ten: 'Gift 50k', khach_tra: 50000, vao_tk: 50000 };
    const kh = { phone: '0901234567', name: 'An' };
    const mon = [{ key: 1, product_id: 5, product_name: 'Trà', unit_price: 25000, quantity: 1 }];
    const g1 = T.chamGift(mon, kh, mgTh, 9);
    k('M2 chạm mệnh giá khi giỏ có món → báo "Giỏ đang có món", giỏ không đổi', g1.loi === 'Giỏ đang có món — thu xong hoặc xoá giỏ rồi bán gift card' && !g1.gio, JSON.stringify(g1));
    const g2 = T.chamGift([], null, mgKm, 9), g3 = T.chamGift([], null, mgTh, 9);
    k('M2 thẻ khuyến mãi không có khách → báo chọn khách; thẻ thường khách lẻ → một dòng (Q3a)', /Thẻ khuyến mãi cần chọn khách/.test(g2.loi || '') && !g2.gio
      && g3.gio?.length === 1 && g3.gio[0].gift_id === 8 && g3.gio[0].product_id === -3000008 && g3.gio[0].quantity === 1 && g3.gio[0].unit_price === 50000,
    `${JSON.stringify(g2)} / ${JSON.stringify(g3)}`);
    const g4 = T.chamGift(g3.gio, kh, mgTh, 10), g5 = T.chamGift(g4.gio, kh, mgKm, 11);
    k('M2 chạm lại cùng mệnh giá → 2 thẻ; mệnh giá khác → THAY dòng (một mệnh giá một đơn), 1 thẻ', g4.gio?.length === 1 && g4.gio[0].quantity === 2
      && g5.gio?.length === 1 && g5.gio[0].gift_id === 7 && g5.gio[0].quantity === 1 && g5.gio[0].khuyen_mai === true, `${JSON.stringify(g4.gio)} / ${JSON.stringify(g5.gio)}`);
    const mau = { key: 9, gift_id: 8, khuyen_mai: false, product_id: -3000008, product_name: 'Gift 50k', unit_price: 50000, vao_tk: 50000, note: '' };   // dòng giỏ dựng tay (gốc chưa có chamGift)
    const dong = (n) => [{ ...mau, quantity: n }];
    kt('M2 − / +: 9 + 1 = 10 · 10 + 1 vẫn 10 (trần 10 thẻ) · 2 − 1 = 1 · 1 − 1 → bỏ dòng', () => T.doiSoGift(dong(9), 1)[0].quantity === 10 && T.doiSoGift(dong(10), 1)[0].quantity === 10
      && T.doiSoGift(dong(2), -1)[0].quantity === 1 && T.doiSoGift(dong(1), -1).length === 0);
    const than = T.thanTinhThu(dong(3), kh, 'GIAM10', { ma_bao_phi: 'x' }, ['VC1']);
    k('M2 thân gửi máy chủ: ĐÚNG { customer_phone, customer_name, items: [], gift_card: { menh_gia_id, so_luong } } — không giá, không mã / voucher / giao',
      bang(than, { customer_phone: kh.phone, customer_name: 'An', items: [], gift_card: { menh_gia_id: 8, so_luong: 3 } }), JSON.stringify(than));
    const tg = T.tinhGio(dong(2), { hang: { usable: true, discount_percent: 10, special_discount_percent: 10 } });
    k('M2 giỏ gift không nhận giảm hạng khi hiện giá (máy chủ cũng không giảm): 2 × 50.000 = 100.000', tg.tong === 100000 && tg.dong[0].giaHang === 50000, `tong ${tg.tong}`);
    kt('M2 đổi số thẻ → đổi khoá hỏi giá (máy chủ tính lại)', () => T.khoaTinh(dong(2), kh, '') !== T.khoaTinh(dong(3), kh, ''));
    kt('M2 giỏ gift là đơn riêng: chạm gói nạp / gói thẻ bị chặn; layDonRieng nhận ra', () => !!T0.layDonRieng(dong(1)) && !!T.kiemTraNap(dong(1), kh)
      && T.kiemTraThe(dong(1), kh, null, { cach_co: 'ban', name: 'Vàng' }) === 'Giỏ đang là gift card — thu xong hoặc xoá giỏ rồi mới bán thẻ' && !T0.layDonRieng(mon));
    const bh = fs.readFileSync(path.join(SRC, 'pages', 'BanHang', 'BanHangMoi.jsx'), 'utf8');
    const tt = fs.readFileSync(path.join(SRC, 'pages', 'BanHang', 'ThuTien.jsx'), 'utf8');
    k('M2 màn Bán hàng: tab Gift card chỉ khi có mệnh giá bật (GET /gift-card/menh-gia); giỏ gift ẩn ô mã, voucher, giao; nút trừ tài khoản mờ với lý do gift',
      /api\.get\('\/gift-card\/menh-gia'\)/.test(bh) && /\{dsGift\.length > 0 && <button[^\n]*NHOM_GIFT/.test(bh) && /nhom === NHOM_GIFT && dsGift\.map/.test(bh)
      && /\{!donRieng && <ChipVoucher/.test(bh) && /\{!donRieng && <KhungGiao/.test(bh) && /chiTienThat = laNap \|\| laThe \|\| laGift/.test(bh)
      && /laGift \? KHONG_TRU_GIFT : lyDoKhongTru/.test(tt) && T.KHONG_TRU_GIFT === 'Gift card chỉ trả tiền mặt hoặc chuyển khoản');
    // Soát vòng 4 (lỗi 2): bỏ MỌI chú thích trước khi dò — dòng chú thích chép đúng mẫu (marker suông) không làm ca xanh được
    const gk = fs.readFileSync(path.join(SRC, 'components', 'GiftCardKhach.jsx'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');
    k('M3 (vòng sửa 4) màn gift card: "In phiếu" chỉ khi máy chủ báo in_lan_dau; nút PIN ("In (PIN)" / "In lại") chỉ chủ quán; in hàng loạt chỉ thẻ in_lan_dau',
      /t\.in_lan_dau === 1 && <button[^\n]*inThe\(\[t\.id\]\)[^\n]*In phiếu/.test(gk) && /t\.in_lan_dau !== 1 && laChu && <button[^\n]*inPin\(t\)[^\n]*'In \(PIN\)'/.test(gk)
      && /chuaIn = chuaNhap\.filter\(\(t\) => t\.in_lan_dau === 1\)/.test(gk) && !/lan_in === 0 && <button/.test(gk));
    const the = { ma_the: 'ABCD-EFGH-JKMN', vao_tk: 100000, het_han_nhap: '2027-12-05T10:00:00', lan_in: 1, link_qr: 'https://tuquyduong.com/nhanqua?ma=ABCDEFGHJKMN' };
    const to1 = P.toGiftCard(the, 'Tứ <b>Quý</b>'), to2 = P.toGiftCard({ ...the, lan_in: 2 }, 'Q');
    k('M5 phiếu: mã đầy đủ, "100.000đ", hạn 05/12/2027, có QR (svg), tên quán thoát HTML; lần 1 KHÔNG có "IN LẠI"; lần 2 có "IN LẠI · LẦN 2"',
      to1.includes('ABCD-EFGH-JKMN') && to1.includes('100.000đ') && to1.includes('05/12/2027') && /<svg[^>]*viewBox/.test(to1) && to1.includes('Tứ &lt;b&gt;Quý&lt;/b&gt;')
      && !to1.includes('IN LẠI') && to2.includes('IN LẠI · LẦN 2'), to1.slice(0, 120));
    const qrLink = P.toGiftCard(the, 'Q'), qrMa = P.toGiftCard({ ...the, link_qr: 'ABCDEFGHJKMN' }, 'Q');
    k('M5 QR mã hoá đúng link_qr máy chủ trả (link …/nhanqua?ma=<mã> khác QR mã trần)', qrLink !== qrMa);
  });

  noiLai();
  console.log(`\nQUA-TANG-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca`);
  sv.close(); svGia.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✖ Bài thử sập:', e.stack || e.message); process.exit(2); });
