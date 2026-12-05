#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ VI-QUA-2 — /api/kh báo phần trả bằng Quà chào mừng: báo giá `qua_chao_mung_dung_duoc`, POST /don + GET /don/:ma `tra_qua_chao_mung`
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có hai trường). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_VIQUA2.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/VI-QUA-2/dot_bien.py).
 *  Khuôn thu_KHMUA1.js: database.js thật + libsql thật trên kho TẠM, payOS giả, gọi HTTP /api/kh như App. Ca B1…B17 ánh xạ bảng ca của
 *  viec/VI-QUA-2/ke_hoach.md (A1 báo giá · A2 đơn · A4 báo giá = đơn thật). Số tiền so với SỐ TÍNH TAY, không chép công thức máy chủ.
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_viqua2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_viqua2_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_viqua2_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.viqua2.local/tra-ve';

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

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);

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
  app.use('/api/pos/orders', require(R('orders.js')));
  const vi = require(R('wallets.js'));
  app.use('/api/pos/wallets', vi);
  app.use('/api/pos/refunds', require(R('refunds.js')));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/payos/webhook', tt.webhook);
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', '10000'], ['flash_enabled', 'false'], ['signup_enabled', '0'],
    ['thanh_toan_payos_bat_buoc', '0'], ['gio_hd_lich', '']]) await datCaiDat(a, b);
  const sps = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 25000 WHERE id = ?', [sps[0].id]);
  await db.run("UPDATE kho_san_pham SET kieu = 'pha_tai_cho', cho_ban_thieu = 1 WHERE pos_product_id = ?", [sps[0].id]);
  const MA = `${sps[0].sx_product_type}_${sps[0].sx_product_id}`;
  const HANG = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, cach_co, goi)
    VALUES ('Vàng thử', 0, 10, 0, 61, 1, 'ban', ?)`, [JSON.stringify([{ so_thang: 1, gia: 100000, bat: true }])])).lastInsertRowid);
  const GOI = Number((await db.run(`INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by)
    VALUES ('Nạp thử', 100000, 105000, 1, 0, ?, ?, 'thu')`, [getNow(), getNow()])).lastInsertRowid);

  const goi = async (method, url, body, tk) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''} ${r.tho.slice(0, 160)}`;
  const so = async (sql, p = []) => Number((await db.queryOne(sql, p))?.n ?? -1);
  const PIN = '1357';
  let soSdt = 0;
  // Khách: nạp `napVi` (tiền nạp) rồi được tặng `qua` hạn `han` (mặc định 30 ngày sau) — quà vào ví qua ghiVi như phatQua (quaChaoMung.js).
  const khach = async (napVi = 0, qua = 0, han = null) => {
    const sdt = '09' + String(42000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    if (napVi) await goi('POST', '/pos/wallets/topup', { phone: sdt, amount: napVi }, tkChu);
    if (qua) {
      const hetHan = han || new Date(Date.parse(getNow() + 'Z') + 30 * 86400000).toISOString().slice(0, 19);
      await vi.trongGiaoDich((tx) => vi.ghiVi(tx, { phone: sdt, loai: 'qua_chao_mung', soTien: qua, qua, quaHetHan: hetHan, cachTra: 'qua',
        ghiChu: 'Quà chào mừng', nguoi: 'thu' }));
    }
    await goi('POST', '/pos/thanh-toan/pin', { phone: sdt, pin: PIN, pin_lai: PIN }, tkChu);
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const ly = (n) => ({ mon: [{ ma: MA, so_luong: n }], cach_nhan: 'tai_quan' });   // n ly × 25.000
  const baoGia = (kh, than) => goi('POST', '/kh/gio/bao-gia', than, kh.tk);
  let soKhoa = 0;
  const khoaMoi = () => 'khoa-viqua2-' + String(++soKhoa).padStart(6, '0') + '-' + ngauNhien().slice(0, 6);
  const datDon = async (kh, than, cachTra, khoa = khoaMoi()) => {
    const tong = (await baoGia(kh, than)).j.tong;
    return goi('POST', '/kh/don', { ...than, khoa_gui: khoa, cach_tra: cachTra, tong_da_xem: tong, pin: PIN }, kh.tk);
  };
  const xemDon = (kh, ma) => goi('GET', '/kh/don/' + encodeURIComponent(ma), undefined, kh.tk);
  const donThat = async (maDon) => db.queryOne(`SELECT o.* FROM pos_orders o JOIN pos_phien_thanh_toan p ON p.order_id = o.id
    JOIN pos_don_app a ON a.phien_id = p.id WHERE a.ma = ?`, [maDon]);
  const phienCua = (maDon) => db.queryOne('SELECT p.* FROM pos_phien_thanh_toan p JOIN pos_don_app a ON a.phien_id = p.id WHERE a.ma = ?', [maDon]);
  let soRef = 0;
  const webhook = (p) => {
    const data = { orderCode: p.ma_payos, amount: p.con_lai, description: p.noi_dung || 'x', accountNumber: '12345678', reference: 'REF' + (++soRef),
      transactionDateTime: getNow().replace('T', ' '), currency: 'VND', paymentLinkId: 'pl_' + p.ma_payos, code: '00', desc: 'success',
      counterAccountBankId: '', counterAccountName: null };
    return goi('POST', '/payos/webhook', { code: '00', desc: 'success', success: true, data, signature: hmac(chuoiKy(data)) });
  };
  const nguyen = (x) => Number.isInteger(x);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };

  // Báo giá → đặt `vi` → so ba số với số TÍNH TAY: báo giá, pos_orders.qua_amount (số ghiVi thật trừ), POST /don, GET /don/:ma.
  const caDatVi = async (ten, kh, n, mong) => {
    const bg = await baoGia(kh, ly(n));
    const d = await datDon(kh, ly(n), 'vi');
    const o = d.status === 200 ? await donThat(d.j.ma_don) : null;
    const x = d.status === 200 ? await xemDon(kh, d.j.ma_don) : { status: 0, j: {} };
    k(`${ten}: báo giá ${mong} = qua_amount đơn thật = POST /don = GET /don/:ma`, bg.status === 200 && bg.j.qua_chao_mung_dung_duoc === mong
      && d.status === 200 && Number(o?.qua_amount) === mong && d.j.tra_qua_chao_mung === mong && x.j.don?.tra_qua_chao_mung === mong,
    `báo giá ${bg.j.qua_chao_mung_dung_duoc} · đơn ${o?.qua_amount} · POST ${d.j.tra_qua_chao_mung} · GET ${x.j.don?.tra_qua_chao_mung} · ${moTa(d)}`);
    return { d, o };
  };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A1] POST /gio/bao-gia — qua_chao_mung_dung_duoc');
  await chay('B1', async () => {
    const kh = await khach();
    const bg = await baoGia(kh, ly(2));
    k('B1 khách không ví / không quà → có trường, = 0 (số nguyên)', bg.status === 200 && bg.j.qua_chao_mung_dung_duoc === 0, moTa(bg));
    const kh2 = await khach(100000);
    const bg2 = await baoGia(kh2, ly(2));
    k('B1b khách có tiền nạp, không quà → 0', bg2.status === 200 && bg2.j.qua_chao_mung_dung_duoc === 0, moTa(bg2));
  });
  await chay('B2', async () => caDatVi('B2 quà 30.000 < tổng 50.000, nạp đủ', await khach(100000, 30000), 2, 30000));
  await chay('B3', async () => caDatVi('B3 quà 49.999 = tổng − 1', await khach(100000, 49999), 2, 49999));
  await chay('B4', async () => caDatVi('B4 quà 50.000 = tổng', await khach(100000, 50000), 2, 50000));
  await chay('B5', async () => caDatVi('B5 quà 50.001 = tổng + 1 → chỉ trừ 50.000', await khach(100000, 50001), 2, 50000));
  await chay('B5b', async () => caDatVi('B5b chỉ có quà 60.000 (không nạp), tổng 50.000', await khach(0, 60000), 2, 50000));
  await chay('B7', async () => {
    const kh = await khach(100000, 30000, getNow());   // đúng mốc hạn = HẾT
    const bg = await baoGia(kh, ly(2));
    k('B7 quà đúng mốc hạn (đã hết) → 0', bg.status === 200 && bg.j.qua_chao_mung_dung_duoc === 0, moTa(bg));
    const kh2 = await khach(100000, 30000, '2000-01-01T00:00:00');
    const bg2 = await baoGia(kh2, ly(2));
    k('B7b quà hết hạn từ lâu → 0', bg2.status === 200 && bg2.j.qua_chao_mung_dung_duoc === 0, moTa(bg2));
  });
  await chay('B8', async () => {
    const kh = await khach(200000, 30000);
    const bThe = await baoGia(kh, { mon: [{ loai: 'the', hang_id: HANG, so_thang: 1 }], cach_nhan: 'tai_quan' });
    k('B8 giỏ chỉ thẻ (khách có quà) → 0', bThe.status === 200 && bThe.j.qua_chao_mung_dung_duoc === 0 && bThe.j.tong > 0, moTa(bThe));
    const bNap = await baoGia(kh, { mon: [{ loai: 'nap', ma_goi: GOI }], cach_nhan: 'tai_quan' });
    k('B8b giỏ chỉ nạp (khách có quà) → 0', bNap.status === 200 && bNap.j.qua_chao_mung_dung_duoc === 0 && bNap.j.tong > 0, moTa(bNap));
    const bTron = await baoGia(kh, { mon: [{ ma: MA, so_luong: 1 }, { loai: 'the', hang_id: HANG, so_thang: 1 }], cach_nhan: 'tai_quan' });
    k('B15 giỏ trộn món + thẻ → 0 (luật quà áp cả đơn)', bTron.status === 200 && bTron.j.qua_chao_mung_dung_duoc === 0, moTa(bTron));
    const bMon = await baoGia(kh, ly(1));
    k('B8c đối chứng: cùng khách, giỏ chỉ món 25.000 → 25.000', bMon.status === 200 && bMon.j.qua_chao_mung_dung_duoc === 25000, moTa(bMon));
  });
  await chay('B9', async () => {
    // Chỉ có quà 20.000, giỏ 50.000: vi_qr giữ 20.000 tài khoản (toàn quà), QR 30.000.
    const kh = await khach(0, 20000);
    const bg = await baoGia(kh, ly(2));
    k('B9 ví (chỉ quà 20.000) ít hơn tổng 50.000 → 20.000', bg.status === 200 && bg.j.qua_chao_mung_dung_duoc === 20000, moTa(bg));
    const d = await datDon(kh, ly(2), 'vi_qr');
    k('B9b POST /don vi_qr (chưa có đơn thật) → tra_qua_chao_mung = 0', d.status === 200 && d.j.tra_qua_chao_mung === 0 && d.j.giu_vi === 20000, moTa(d));
    const w = d.status === 200 ? await webhook(await phienCua(d.j.ma_don)) : { status: 0 };
    const o = await donThat(d.j.ma_don);
    const x = await xemDon(kh, d.j.ma_don);
    k('B9c QR về → qua_amount đơn thật 20.000 = số báo giá = GET /don/:ma', w.status === 200 && Number(o?.qua_amount) === 20000
      && x.j.don?.tra_qua_chao_mung === 20000, `webhook ${w.status} · đơn ${o?.qua_amount} · GET ${x.j.don?.tra_qua_chao_mung}`);
    // Phần ví đang giữ cho phiên khác: quà 30.000 + nạp 20.000 (= 50.000), phiên vi_qr 2 ly đang giữ 50.000 → báo giá 1 ly: khả dụng 0 → 0.
    const kh2 = await khach(25000, 30000);   // 55.000
    const d2 = await datDon(kh2, ly(3), 'vi_qr');   // 75.000 → giữ 55.000
    const giu = (await phienCua(d2.j.ma_don))?.giu_vi;
    const bg2 = await baoGia(kh2, ly(1));
    k('B9d phiên khác đang giữ 55.000 / 55.000 → khả dụng 0 → 0', giu === 55000 && bg2.status === 200 && bg2.j.qua_chao_mung_dung_duoc === 0,
      `giữ ${giu} · ${moTa(bg2)}`);
    const kh3 = await khach(25000, 30000);   // 55.000
    const d3 = await datDon(kh3, ly(2), 'vi');   // trả 50.000 (quà 30.000) — hết quà
    const kh4 = await khach(0, 30000);
    const d4 = await datDon(kh4, { mon: [{ ma: MA, so_luong: 1 }], cach_nhan: 'tai_quan' }, 'qr');   // QR thuần: không giữ ví
    const bg4 = await baoGia(kh4, ly(2));
    k('B9e đối chứng: phiên QR thuần đang chờ không giữ ví → vẫn 30.000; đơn trả hết quà → báo giá sau = 0',
      d4.status === 200 && bg4.j.qua_chao_mung_dung_duoc === 30000 && d3.status === 200 && (await baoGia(kh3, ly(1))).j.qua_chao_mung_dung_duoc === 0,
      `${moTa(d4)} · ${bg4.j.qua_chao_mung_dung_duoc}`);
    // Giữ một phần: quà 30.000 + nạp 30.000 (= 60.000), phiên vi_qr 3 ly giữ HẾT 60.000 (vi_qr đủ tiền thì CACH_KHONG_KHOP), rồi nạp thêm 10.000
    // → khả dụng 10.000 < quà 30.000 → báo giá 2 ly = 10.000.
    const kh5 = await khach(30000, 30000);
    const d5 = await datDon(kh5, ly(3), 'vi_qr');
    await goi('POST', '/pos/wallets/topup', { phone: kh5.sdt, amount: 10000 }, tkChu);
    const bg5 = await baoGia(kh5, ly(2));
    k('B9f phiên khác giữ 60.000, nạp thêm 10.000 → khả dụng 10.000 → 10.000', d5.status === 200 && d5.j.giu_vi === 60000
      && bg5.j.qua_chao_mung_dung_duoc === 10000, `${moTa(d5)} · ${bg5.j.qua_chao_mung_dung_duoc}`);
  });
  await chay('B10', async () => {
    const kh = await khach(100000, 30000);
    const chup = async () => [await so('SELECT COUNT(*) AS n FROM pos_wallets'), await so('SELECT COUNT(*) AS n FROM pos_balance_transactions'),
      await so('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan'), await so('SELECT COUNT(*) AS n FROM pos_orders'),
      JSON.stringify(await db.queryOne('SELECT balance, thuong, qua, qua_het_han FROM pos_wallets WHERE phone = ?', [kh.sdt]))].join('/');
    const truoc = await chup();
    const bg = await baoGia(kh, ly(2));
    const bg2 = await baoGia(kh, ly(2));
    const sau = await chup();
    k('B10 báo giá không ghi gì (ví, sổ ví, phiên, đơn trước = sau), báo hai lần cùng số', bg.j.qua_chao_mung_dung_duoc === 30000
      && bg2.j.qua_chao_mung_dung_duoc === 30000 && truoc === sau, `${truoc} → ${sau}`);
    // Quà ĐÃ hết hạn trong ví: báo giá (đường đọc) không tự chốt hết hạn (không ghi dòng qua_het_han).
    const kh2 = await khach(100000, 30000, '2000-01-01T00:00:00');
    const t2 = await so('SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ?', [kh2.sdt]);
    const b3 = await baoGia(kh2, ly(2));
    const s2 = await so('SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ?', [kh2.sdt]);
    k('B10b quà hết hạn: báo giá không ghi dòng sổ (không chốt hết hạn)', b3.status === 200 && t2 === s2, `${t2} → ${s2}`);
  });

  muc('[A2] POST /don, GET /don/:ma — tra_qua_chao_mung');
  await chay('B11', async () => {
    const kh = await khach(100000, 0);
    const d = await datDon(kh, ly(1), 'vi');
    const x = await xemDon(kh, d.j.ma_don);
    k('B11 đơn trả tài khoản, không quà → POST = GET = 0', d.status === 200 && d.j.tra_qua_chao_mung === 0 && x.j.don?.tra_qua_chao_mung === 0, moTa(d));
    const kh2 = await khach(0, 30000);
    const q = await datDon(kh2, ly(1), 'qr');
    const w = q.status === 200 ? await webhook(await phienCua(q.j.ma_don)) : { status: 0 };
    const x2 = await xemDon(kh2, q.j.ma_don);
    const o2 = await donThat(q.j.ma_don);
    k('B11b đơn QR thuần (khách có quà) → không trừ quà, GET = 0', w.status === 200 && o2 && Number(o2.qua_amount || 0) === 0 && x2.j.don?.tra_qua_chao_mung === 0,
      `webhook ${w.status} · GET ${x2.j.don?.tra_qua_chao_mung}`);
    // Xem theo mã bill (cột qua_amount NOT NULL DEFAULT 0 — nang_cap/061 — đơn cũ đã là 0, không có NULL để dựng).
    const x3 = await xemDon(kh2, o2.code);
    k('B11c xem theo mã bill → 0', x3.status === 200 && x3.j.don?.tra_qua_chao_mung === 0, moTa(x3));
    // Gửi lại cùng khoá gửi → trung: true, cùng số.
    const kh3 = await khach(100000, 30000);
    const khoa = khoaMoi();
    const d1 = await datDon(kh3, ly(2), 'vi', khoa);
    const d2 = await datDon(kh3, ly(2), 'vi', khoa);
    k('B11d gửi lại cùng khoá → trung, cùng tra_qua_chao_mung 30.000', d1.j.tra_qua_chao_mung === 30000 && d2.status === 200 && d2.j.trung === true
      && d2.j.tra_qua_chao_mung === 30000, `${moTa(d1)} · ${moTa(d2)}`);
  });
  await chay('B12', async () => {
    const kh = await khach(100000, 30000);
    const { d, o } = await caDatVi('B12a (nền) đơn trả quà 30.000', kh, 2, 30000);
    const h = await goi('PUT', `/pos/orders/${o.id}/cancel`, { ly_do_ma: 'pha_nham' }, tkChu);
    const x = await xemDon(kh, d.j.ma_don);
    k('B12 huỷ đơn → GET /don/:ma vẫn 30.000, tien_trinh da_huy', h.status === 200 && x.j.don?.tien_trinh === 'da_huy' && x.j.don?.tra_qua_chao_mung === 30000,
      `${moTa(h)} · ${x.j.don?.tien_trinh} · ${x.j.don?.tra_qua_chao_mung}`);
  });
  await chay('B17', async () => {
    const kh = await khach(100000, 30000);
    const { d, o } = await caDatVi('B17a (nền) đơn trả quà 30.000', kh, 2, 30000);
    const yc = await goi('POST', '/pos/refunds', { order_id: o.id, reason: 'thử VI-QUA-2' }, tkChu);
    const id = (await db.queryOne('SELECT id FROM pos_refund_requests WHERE order_id = ?', [o.id]))?.id;
    const dy = id ? await goi('POST', `/pos/refunds/${id}/approve`, {}, tkChu) : { status: 0, j: {}, tho: '' };
    const x = await xemDon(kh, d.j.ma_don);
    k('B17 duyệt hoàn đơn → GET /don/:ma vẫn 30.000', yc.status < 300 && dy.status === 200 && x.j.don?.tra_qua_chao_mung === 30000,
      `${moTa(yc)} · ${moTa(dy)} · ${x.j.don?.tra_qua_chao_mung}`);
  });

  muc('[A4] hai đơn liên tiếp · khách khác');
  await chay('B13', async () => {
    const kh = await khach(100000, 30000);
    await caDatVi('B13a đơn 1 (1 ly 25.000) lấy 25.000 quà', kh, 1, 25000);
    await caDatVi('B13b đơn 2 (2 ly) báo giá = quà còn 5.000 = số trừ thật', kh, 2, 5000);
    const tong = await so(`SELECT COALESCE(SUM(qua_amount), 0) AS n FROM pos_orders WHERE customer_phone = ?`, [kh.sdt]);
    k('B13c tổng quà hai đơn = quà gốc 30.000', tong === 30000, String(tong));
  });
  await chay('B14', async () => {
    const a = await khach(100000, 30000), b = await khach(100000, 0);
    const d = await datDon(a, ly(2), 'vi');
    const xa = await xemDon(a, d.j.ma_don);
    const xb = await xemDon(b, d.j.ma_don);
    const o = await donThat(d.j.ma_don);
    const xb2 = await xemDon(b, o.code);
    k('B14 khách B đọc đơn A (mã App / mã bill) → 404 KHONG_THAY_DON, không lộ tra_qua_chao_mung', xa.j.don?.tra_qua_chao_mung === 30000
      && xb.status === 404 && xb.j.code === 'KHONG_THAY_DON' && xb2.status === 404 && !/tra_qua_chao_mung/.test(xb.tho + xb2.tho), `${moTa(xb)} · ${moTa(xb2)}`);
    k('B14b kiểu trường: số nguyên ở báo giá / POST / GET', nguyen(d.j.tra_qua_chao_mung) && nguyen(xa.j.don?.tra_qua_chao_mung)
      && nguyen((await baoGia(b, ly(1))).j.qua_chao_mung_dung_duoc));
  });

  sv.close(); svGia.close();
  console.log(`\nVI-QUA-2: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI THỬ SẬP:', e); process.exit(2); });
