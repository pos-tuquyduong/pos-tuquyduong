#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ CONG-HO-1 — mỗi hộ kinh doanh một tài khoản nhận chuyển khoản Tingee riêng
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (hộ 2 bị chặn QR, khoá ký hộ 2 bị 401, chưa có coCongQr / cac_ho). Xanh ngay từ đầu = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_CONGHO1.js
 *
 *  Khuôn thu_TINGEE1.js: database.js + libsql thật trên kho TẠM (ketNoiKho giả, P8), express riêng mount ĐÚNG đường như index.js (thân THÔ cho
 *  webhook trước express.json). Khoá giả sinh ngẫu nhiên lúc chạy, KHÔNG gọi Tingee thật. Hộ 1 = biến TINGEE_* (tên cũ), hộ 2 = TINGEE_HO2_*.
 *  Hộ đang bán đổi bằng khoá Cài đặt ho_mac_dinh (lịch rỗng → hộ mặc định — server/ho/tinh.js hoTheoGio), không cần giờ giả.
 *  Chữ ký viết RIÊNG trong bài: HMAC-SHA512(khoá, "<x-request-timestamp>:<thân>") hex (viec/TINGEE-1/tai_lieu_tingee.md mục 2).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_congho1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_congho1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_congho1_kh_' + ngauNhien();
const SP = { bin: '970000', soTk: '9990001234', khoa: 'sp_' + ngauNhien() };
process.env.SEPAY_BIN = SP.bin; process.env.SEPAY_SO_TK = SP.soTk; process.env.SEPAY_KHOA_WEBHOOK = SP.khoa;
// Hộ 1: tên biến cũ. Hộ 2: TINGEE_HO2_* — ngân hàng khác (BIN khác) để QR phân biệt được.
const TG1 = { id: 'tg1id_' + ngauNhien(), khoa: 'tg1khoa_' + ngauNhien(), soTk: 'VQRHOMOT0001', bin: '970422' };
const TG2 = { id: 'tg2id_' + ngauNhien(), khoa: 'tg2khoa_' + ngauNhien(), soTk: 'VQRHOHAI0002', bin: '970436' };
const DUOI = { id: 'CLIENT_ID', khoa: 'SECRET_TOKEN', soTk: 'SO_TK', bin: 'BIN' };
const tenBien = (ho, duoi) => (ho === 1 ? `TINGEE_${duoi}` : `TINGEE_HO${ho}_${duoi}`);
const datHo = (ho, o) => { for (const [k, d] of Object.entries(DUOI)) { if (o?.[k] === undefined) delete process.env[tenBien(ho, d)]; else process.env[tenBien(ho, d)] = o[k]; } };
datHo(1, TG1); datHo(2, TG2);
process.env.CONG_QR = 'tingee';
const datCong = (ten) => { process.env.CONG_QR = ten; };
const TEN_HO2 = 'Sami 15';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const nhatKy = [];
const imLang = () => { console.log = console.error = console.warn = (...a) => nhatKy.push(a.join(' ')); };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const js = (x) => JSON.stringify(x);

const kyTingee = (than, ts, khoa) => crypto.createHmac('sha512', khoa).update(`${ts}:${than}`, 'utf8').digest('hex');
const kySepay = (than, ts) => 'sha256=' + crypto.createHmac('sha256', SP.khoa).update(`${ts}.${than}`).digest('hex');
const tsTingee = (ms = Date.now()) => new Date(ms + 7 * 3600e3).toISOString().replace(/[-:T.Z]/g, '').slice(0, 17);   // yyyyMMddHHmmssSSS
const ngayTingee = (s) => s.replace(/[-:T]/g, '');
// VietQR TLV viết riêng: id 2 số + độ dài 2 số. QR → { bin, soTk } của trường 38.01.
const tlv = (s) => { const o = {}; let i = 0; while (i + 4 <= s.length) { const n = Number(s.slice(i + 2, i + 4)); o[s.slice(i, i + 2)] = s.slice(i + 4, i + 4 + n); i += 4 + n; } return o; };
const tkCuaQr = (q) => { const m = tlv(tlv(tlv(String(q || ''))['38'] || '')['01'] || ''); return { bin: m['00'], soTk: m['01'] }; };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);

  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use('/api/sepay/webhook', express.raw({ type: '*/*', limit: '100kb' }));
  app.use('/api/tingee/webhook', express.raw({ type: '*/*', limit: '100kb' }));
  app.use(express.json());
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/wallets', require(R('wallets.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/sepay/webhook', tt.webhookSepay);
  app.use('/api/tingee/webhook', tt.webhookTingee);
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(GOC, 'server', 'middleware', 'khachAuth.js'));
  const { chayDoiSoat } = require(path.join(GOC, 'server', 'utils', 'doiSoat.js'));
  const congQr = require(path.join(GOC, 'server', 'utils', 'congQr.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['store_ten_ho_kd', 'Tứ Quý Đường'], ['ho_lich', '[]'], ['ho_mac_dinh', '1']]) await datCaiDat(a, b);
  await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (2, ?, 1, ?)", [TEN_HO2, getNow()]);
  const hoBan = (ho) => datCaiDat('ho_mac_dinh', ho);   // hộ đang bán (lịch rỗng → hộ mặc định)
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 25000, ton_gan_nhat = NULL WHERE id = ?', [sp.id]);
  const mon = (sl = 1) => ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl });

  const traVe = [];   // mọi thân trả về — phép X1
  const goi = async (method, url, body, tk = tkChu, them = {}) => {
    const headers = { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...them.headers };
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: them.tho ?? (body !== undefined ? JSON.stringify(body) : undefined) });
      const tho = await r.text();
      traVe.push(tho);
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status} · ${r.tho.replace(/\s+/g, ' ').slice(0, 160)}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const dem = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);
  const soDon = () => dem('SELECT COUNT(*) AS n FROM pos_orders');
  const soPhien = () => dem('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan');
  const soSuKien = () => dem('SELECT COUNT(*) AS n FROM pos_payos_su_kien');
  const dongPhien = (id) => db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [id]).catch(() => null);
  const hoDonPhien = async (id) => { const p = await dongPhien(id); return p?.order_id ? Number((await db.queryOne('SELECT ho_id FROM pos_orders WHERE id = ?', [p.order_id]))?.ho_id) : null; };
  const suKienCuoi = async (id) => (await db.query('SELECT * FROM pos_payos_su_kien WHERE ma_payos = ? ORDER BY id DESC LIMIT 1', [id]).catch(() => []))[0] || {};
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } finally { await hoBan(1); datHo(1, TG1); datHo(2, TG2); datCong('tingee'); } };

  const taoPhien = (o = {}) => goi('POST', '/pos/thanh-toan/phien', {
    don: { items: [mon(o.sl || 1)], ...(o.sdt ? { customer_phone: o.sdt, customer_name: 'K' } : {}) }, cach: o.cach || 'payos' });
  const phienHo = async (ho, o) => { await hoBan(ho); const r = await taoPhien(o); await hoBan(1); return r.j.phien || {}; };
  let soFt = 0;
  const maMoi = () => 'FT2660' + String(++soFt).padStart(10, '0');
  const baoT = (p, them = {}) => ({ clientId: TG1.id, transactionCode: maMoi(), amount: p.con_lai, content: `HOMOT ${p.noi_dung} Ma giao dich Trace1`, bank: 'MB',
    accountNumber: '0123456789', vaAccountNumber: TG1.soTk, transactionDate: ngayTingee(getNow()), type: 'credit', ...them });
  const guiT = (b, khoa) => {
    const tho = JSON.stringify(b), ts = tsTingee();
    return goi('POST', '/tingee/webhook', undefined, null, { headers: { 'Content-Type': 'application/json', 'x-request-timestamp': ts, 'x-signature': kyTingee(tho, ts, khoa) }, tho });
  };
  // Tin của hộ h: ký khoá hộ h, tiền vào số VA hộ h (them ghi đè).
  const tinHo = (h, p, them = {}) => { const t = h === 1 ? TG1 : TG2; return guiT(baoT(p, { clientId: t.id, vaAccountNumber: t.soTk, ...them }), them.khoa || t.khoa); };
  const nhan = (r, code = '00') => r.status === 200 && r.j.code === code;
  let soGd = 860000;
  const guiS = (p) => {
    const b = { id: ++soGd, gateway: 'MB', transactionDate: getNow().replace('T', ' '), accountNumber: SP.soTk, subAccount: '', code: p.noi_dung, content: p.noi_dung,
      transferType: 'in', description: 'x', transferAmount: p.con_lai, accumulated: 0, referenceCode: 'FTS' + soGd };
    const tho = JSON.stringify(b), ts = String(Math.floor(Date.now() / 1000));
    return goi('POST', '/sepay/webhook', undefined, null, { headers: { 'Content-Type': 'application/json', 'X-SePay-Timestamp': ts, 'X-SePay-Signature': kySepay(tho, ts) }, tho });
  };
  const laTkKhac = (sk) => sk.ket_qua === 'chua_khop' && String(sk.ly_do || '').startsWith('tiền vào tài khoản khác');
  let soSdt = 0;
  const khach = async () => {
    const sdt = '09' + String(66000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    await goi('POST', '/pos/thanh-toan/pin', { phone: sdt, pin: '1357', pin_lai: '1357' });
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const gio = { mon: [{ ma: `${sp.sx_product_type}_${sp.sx_product_id}`, so_luong: 1 }], cach_nhan: 'tai_quan' };
  const datApp = async (kh) => {
    const tong = (await goi('POST', '/kh/gio/bao-gia', gio, kh.tk)).j.tong;
    return goi('POST', '/kh/don', { ...gio, khoa_gui: `khoa-congho1-${++soFt}-${ngauNhien().slice(0, 8)}`, tong_da_xem: tong, cach_tra: 'qr' }, kh.tk);
  };
  const phienCuaDonApp = async (ma) => { const a = await db.queryOne('SELECT phien_id FROM pos_don_app WHERE ma = ?', [ma]).catch(() => null); return a ? dongPhien(a.phien_id) : null; };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N1·N7·N9·K5] tạo QR theo hộ của phiên — hộ 2 trỏ tài khoản hộ 2; hộ 2 thiếu biến / trùng số → 503; hộ 1 y cũ');
  await chay('N1', async () => {
    await hoBan(2);
    const r2 = await taoPhien();
    await hoBan(1);
    const q2 = tkCuaQr(r2.j.phien?.qr), p2 = await dongPhien(r2.j.phien?.id);
    k('N1 hộ 2 đang bán tạo phiên QR → 200, QR trỏ BIN + số VA của HỘ 2, phiên ho_id = 2', la(r2, 200) && q2.bin === TG2.bin && q2.soTk === TG2.soTk && Number(p2?.ho_id) === 2,
      `${moTa(r2)} · ${js(q2)}`);
    const r1 = await taoPhien();
    const q1 = tkCuaQr(r1.j.phien?.qr);
    k('N1 hộ 1 đang bán → QR trỏ số VA của hộ 1 (K5: hộ 1 y cũ)', la(r1, 200) && q1.bin === TG1.bin && q1.soTk === TG1.soTk, `${moTa(r1)} · ${js(q1)}`);

    for (const [ten, kh] of Object.entries(DUOI)) {
      datHo(2, { ...TG2, [ten]: undefined });
      const truoc = await soPhien();
      await hoBan(2);
      const r = await taoPhien();
      await hoBan(1);
      const r1b = await taoPhien();
      datHo(2, TG2);
      k(`N7 hộ 2 thiếu TINGEE_HO2_${kh} → 503 PAYOS_CHUA_CAU_HINH, lời nêu tên hộ "${TEN_HO2}" + thu tiền mặt, không thêm phiên; hộ 1 vẫn 200`,
        la(r, 503, 'PAYOS_CHUA_CAU_HINH') && String(r.j.error).includes(TEN_HO2) && /tiền mặt/.test(r.j.error || '') && la(r1b, 200) && await soPhien() === truoc + 1,
        `${moTa(r)} | hộ 1 ${r1b.status}`);
    }

    datHo(2, { ...TG2, soTk: TG1.soTk.toLowerCase() });
    const r9 = await phienHo(2);
    const r9b = await taoPhien();
    const g9 = await goi('GET', '/pos/settings');
    datHo(2, TG2);
    const h9 = (g9.j.cong_qr?.cac_ho || []).find((h) => h.id === 2) || {};
    k('N9 hai hộ dán CÙNG số tài khoản (khác hoa thường) → hộ 2 không ra QR (503), hộ 1 vẫn 200', !r9.id && la(r9b, 200), `${js(r9).slice(0, 80)} | ${moTa(r9b)}`);
    k("N9 GET /settings cac_ho: hộ 2 da_cai false, loi 'trung_so', trung_voi = tên hộ 1", h9.da_cai === false && h9.loi === 'trung_so' && h9.trung_voi === 'Tứ Quý Đường', js(g9.j.cong_qr));

    datHo(1, { ...TG1, khoa: undefined });
    const r5 = await taoPhien();
    datHo(1, TG1);
    k('K5a hộ 1 thiếu khoá → 503 với ĐÚNG câu cũ "Chưa cài cổng QR chuyển khoản — dùng QR tĩnh của quán (xác nhận tay)"', la(r5, 503, 'PAYOS_CHUA_CAU_HINH')
      && r5.j.error === 'Chưa cài cổng QR chuyển khoản — dùng QR tĩnh của quán (xác nhận tay)', moTa(r5));

    // Kế hoạch chủ quán duyệt 26.12 (ke_hoach.md §2): chặn sớm theo hộ 1 GIỮ NGUYÊN — hộ 1 chưa cài thì MỌI hộ báo chưa cài (đóng an toàn), câu cũ.
    // Phiên hộ 2 đã tạo trước đó vẫn nhận tiền (webhook không phụ thuộc biến hộ 1 ngoài khoá ký).
    const p21 = await phienHo(2);
    datHo(1, { ...TG1, soTk: undefined });
    await hoBan(2);
    const r21b = await taoPhien();
    await hoBan(1);
    const r21c = p21.id ? await tinHo(2, p21) : { status: 0, j: {}, tho: 'không có phiên' };
    datHo(1, TG1);
    k('N21 hộ 1 cài thiếu (mất TINGEE_SO_TK) → hộ 2 tạo phiên mới cũng 503 câu cũ "Chưa cài cổng QR…" (đóng an toàn, như kế hoạch); phiên hộ 2 tạo trước vẫn chốt',
      !!p21.id && la(r21b, 503, 'PAYOS_CHUA_CAU_HINH') && r21b.j.error === 'Chưa cài cổng QR chuyển khoản — dùng QR tĩnh của quán (xác nhận tay)'
      && nhan(r21c) && (await dongPhien(p21.id))?.trang_thai === 'da_thu', `${js(p21).slice(0, 80)} · ${moTa(r21b)} · ${moTa(r21c)}`);

    // Soát v3: kế hoạch §2 "kể cả thứ tự trước kiểm PIN" — đo DẤU VẾT của kiemPin (bộ đếm pin_sai), không chỉ mã lỗi.
    const kh23 = await khach();
    datHo(1, { ...TG1, khoa: undefined });
    const r23 = await goi('POST', '/pos/thanh-toan/phien', { don: { items: [mon()], customer_phone: kh23.sdt, customer_name: 'K' }, cach: 'payos', tru_tai_khoan: true, pin: '0000' });
    datHo(1, TG1);
    const sai23 = await dem('SELECT COALESCE(pin_sai, 0) AS n FROM pos_customers WHERE phone = ?', [kh23.sdt]);
    k('N23 hộ 1 chưa cài cổng + trừ tài khoản với PIN SAI → 503 câu cũ, bộ đếm PIN sai KHÔNG tăng (chặn sớm đứng trước kiểm PIN, như kế hoạch)',
      la(r23, 503, 'PAYOS_CHUA_CAU_HINH') && r23.j.error === 'Chưa cài cổng QR chuyển khoản — dùng QR tĩnh của quán (xác nhận tay)' && sai23 === 0, `${moTa(r23)} · pin_sai ${sai23}`);
  });

  muc('[N2·N6·N3·N4·N5] webhook — tin của hộ nào nhận ra bằng khoá ký + số nhận; lẫn hộ → không chốt, CẦN XEM');
  await chay('N2', async () => {
    const p2 = await phienHo(2);
    const b2 = baoT(p2, { clientId: TG2.id, vaAccountNumber: TG2.soTk });
    const nd = await soDon();
    const r2 = await guiT(b2, TG2.khoa);
    const sk2 = await suKienCuoi(p2.id);
    k('N2 tin ký khoá hộ 2, tiền vào số hộ 2 → "00", phiên da_thu, đơn ho_id = 2', nhan(r2) && (await dongPhien(p2.id))?.trang_thai === 'da_thu' && await hoDonPhien(p2.id) === 2
      && await soDon() === nd + 1, `${moTa(r2)} · ${js(sk2).slice(0, 160)}`);
    k(`N2 dòng báo khoá 'tingee:ho2:<mã>' (khoá chống trùng theo hộ), ket_qua khop`, sk2.khoa === `tingee:ho2:${b2.transactionCode}` && sk2.ket_qua === 'khop', js(sk2).slice(0, 160));
    const ns = await soSuKien();
    const r6 = await guiT(b2, TG2.khoa);
    k('N6 Tingee gửi lại y hệt tin N2 → "02", không thêm dòng, không thêm đơn', nhan(r6, '02') && await soSuKien() === ns && await soDon() === nd + 1, moTa(r6));
    const p6 = await phienHo(2);
    const b6 = baoT(p6, { clientId: TG2.id, vaAccountNumber: TG2.soTk });
    const nd6 = await soDon(), ns6 = await soSuKien();
    const [x, y] = await Promise.all([guiT(b6, TG2.khoa), guiT(b6, TG2.khoa)]);
    k('N6b hai bản tin hộ 2 GIỐNG HỆT tới CÙNG LÚC → MỘT đơn, MỘT dòng báo', [x, y].every((r) => r.status === 200 && ['00', '02'].includes(r.j.code))
      && await soDon() === nd6 + 1 && await soSuKien() === ns6 + 1, `${moTa(x)} / ${moTa(y)}`);

    const p3 = await phienHo(1);
    const r3a = await tinHo(2, p3);
    const sk3a = await suKienCuoi(p3.id);
    k('N3a tin ký khoá hộ 2 vào số hộ 2 mà nội dung là phiên HỘ 1 → "00", KHÔNG chốt, chua_khop "tiền vào tài khoản khác"', nhan(r3a) && laTkKhac(sk3a)
      && (await dongPhien(p3.id))?.trang_thai === 'cho', `${moTa(r3a)} · ${js(sk3a).slice(0, 200)}`);
    const r3b = await tinHo(2, p3, { vaAccountNumber: TG1.soTk });
    const sk3b = await suKienCuoi(p3.id);
    k('N3b tin ký khoá hộ 2 nhưng ghi số nhận của hộ 1 (đúng nội dung phiên hộ 1) → KHÔNG chốt (khoá hộ B không chốt phiên hộ A), chua_khop tài khoản khác',
      nhan(r3b) && laTkKhac(sk3b) && (await dongPhien(p3.id))?.trang_thai === 'cho', `${moTa(r3b)} · ${js(sk3b).slice(0, 200)}`);

    const p4 = await phienHo(2);
    const r4 = await tinHo(1, p4);
    const sk4 = await suKienCuoi(p4.id);
    imLang();
    const ds = await chayDoiSoat({ kieu: 'ngay' }).finally(noiLai);
    k('N4 tiền vào số HỘ 1 (khoá hộ 1) cho phiên HỘ 2 → "00", KHÔNG chốt, chua_khop "tiền vào tài khoản khác"', nhan(r4) && laTkKhac(sk4)
      && (await dongPhien(p4.id))?.trang_thai === 'cho', `${moTa(r4)} · ${js(sk4).slice(0, 200)}`);
    k('N4 Đối soát xếp dòng đó vào CẦN XEM (không ĐỎ)', ds.can_xem.some((l) => l.mo_ta.includes(`(báo #${sk4.id})`)) && !ds.do.some((l) => l.mo_ta.includes(`(báo #${sk4.id})`)),
      [...ds.do, ...ds.can_xem].filter((l) => l.mo_ta.includes(`báo #${sk4.id}`)).map((l) => l.mo_ta).join(' | '));
    const r4b = await tinHo(2, p4);
    k('N4b sau đó tin đúng hộ 2 cho phiên đó vẫn chốt (dòng lẫn hộ không khoá phiên), đơn ho_id = 2', nhan(r4b) && await hoDonPhien(p4.id) === 2, moTa(r4b));

    const p5 = await phienHo(2);
    const ns5 = await soSuKien();
    const r5a = await guiT(baoT(p5, { vaAccountNumber: TG2.soTk }), 'khoa_la_' + ngauNhien());
    const r5b = await guiT(baoT(p5, { vaAccountNumber: TG2.soTk }), TG1.khoa + 'x');
    k('N5 ký bằng khoá không thuộc hộ nào → 401 {"code":"09"}, không ghi dòng, phiên vẫn cho', la(r5a, 401, '09') && la(r5b, 401, '09') && await soSuKien() === ns5
      && (await dongPhien(p5.id))?.trang_thai === 'cho', `${moTa(r5a)} / ${moTa(r5b)}`);
  });

  muc('[N8·N10·N13·N14·N18·N19] một tài khoản Tingee hai số; hộ của phiên không theo giờ chốt; khoá chống trùng theo hộ; hộ 1 chỉ so VA');
  await chay('N8', async () => {
    datHo(2, { ...TG2, khoa: TG1.khoa });   // một tài khoản Tingee, hai số nhận
    const p8 = await phienHo(2);
    const r8 = await tinHo(1, p8, { vaAccountNumber: TG2.soTk });
    k('N8 hai hộ CHUNG khoá khác số: tin vào số hộ 2 → chốt phiên hộ 2, đơn ho_id = 2', nhan(r8) && await hoDonPhien(p8.id) === 2, moTa(r8));
    const p8b = await phienHo(2);
    const r8b = await tinHo(1, p8b);
    k('N8 chung khoá: tin vào số hộ 1 cho phiên hộ 2 → KHÔNG chốt, tài khoản khác', nhan(r8b) && laTkKhac(await suKienCuoi(p8b.id)) && (await dongPhien(p8b.id))?.trang_thai === 'cho', moTa(r8b));
    const p8c = await phienHo(1);
    const r8c = await tinHo(1, p8c);
    k('N8 chung khoá: tin vào số hộ 1 cho phiên hộ 1 → chốt, khoá dạng cũ tingee:<mã>', nhan(r8c) && await hoDonPhien(p8c.id) === 1
      && /^tingee:FT/.test((await suKienCuoi(p8c.id)).khoa || ''), moTa(r8c));
    datHo(2, TG2);

    const p10 = await phienHo(2);   // tạo lúc hộ 2 bán; phienHo trả về hộ 1 trước khi tiền về
    const r10 = await tinHo(2, p10);
    k('N10 phiên tạo lúc hộ 2 bán, đổi về hộ 1 rồi mới về tiền (vào số hộ 2) → chốt, đơn VẪN ho_id = 2', nhan(r10) && await hoDonPhien(p10.id) === 2, moTa(r10));

    const ma = maMoi();
    const p13a = await phienHo(1), p13b = await phienHo(2);
    const r13a = await tinHo(1, p13a, { transactionCode: ma }), r13b = await tinHo(2, p13b, { transactionCode: ma });
    k('N13 CÙNG mã giao dịch ở hai tài khoản (hộ 1, hộ 2) → CẢ HAI chốt (khoá tingee:<mã> và tingee:ho2:<mã>)', nhan(r13a) && nhan(r13b)
      && (await dongPhien(p13a.id))?.trang_thai === 'da_thu' && (await dongPhien(p13b.id))?.trang_thai === 'da_thu', `${moTa(r13a)} / ${moTa(r13b)}`);

    const ma14 = maMoi();
    await db.run("INSERT INTO pos_payos_su_kien (khoa, ma_payos, so_tien, ket_qua, ly_do, du_lieu, luc) VALUES (?, NULL, 1000, 'khop', NULL, '{}', ?)", [`tingee:${ma14}`, getNow()]);
    const p14 = await phienHo(1);
    const r14 = await tinHo(1, p14, { transactionCode: ma14 });
    k('N14 K5 dòng cũ khoá tingee:<mã> đã có, tin hộ 1 cùng mã (Tingee gửi lại giao dịch cũ) → "02", không cộng, phiên vẫn cho', nhan(r14, '02')
      && (await dongPhien(p14.id))?.trang_thai === 'cho', moTa(r14));

    const p18 = await phienHo(1);
    const r18 = await tinHo(1, p18, { vaAccountNumber: '', accountNumber: TG1.soTk });
    k('N18 hộ 1: VA rỗng, accountNumber = TINGEE_SO_TK → KHÔNG chốt (hộ 1 chỉ so VA — chủ quán 06.11)', nhan(r18) && (await dongPhien(p18.id))?.trang_thai === 'cho', moTa(r18));
    const p18b = await phienHo(2);
    const r18b = await tinHo(2, p18b, { vaAccountNumber: '', accountNumber: TG2.soTk });
    k('N18 hộ 2 dùng số gốc: VA rỗng, accountNumber = số hộ 2 → chốt, ho_id = 2', nhan(r18b) && await hoDonPhien(p18b.id) === 2, moTa(r18b));
    const p18c = await phienHo(2);
    const r18c = await tinHo(2, p18c, { vaAccountNumber: 'VQRKHAC0009', accountNumber: TG2.soTk });
    k('N18 hộ 2: VA có giá trị KHÁC số hộ 2 (accountNumber trùng số hộ 2) → KHÔNG chốt (VA thắng)', nhan(r18c) && (await dongPhien(p18c.id))?.trang_thai === 'cho', moTa(r18c));

    const ma19 = maMoi();
    const p19 = await phienHo(1);
    const r19a = await tinHo(2, p19, { transactionCode: ma19, vaAccountNumber: 'VQRLA0019' });
    const kh19 = await dem('SELECT COUNT(*) AS n FROM pos_payos_su_kien WHERE khoa = ?', [`tingee:ho2:${ma19}`]);
    const r19b = await tinHo(1, p19, { transactionCode: ma19 });
    k('N19 tin ký khoá hộ 2 vào số lạ → khoá tingee:ho2:<mã> (không chiếm khoá hộ 1); sau đó tin thật hộ 1 cùng mã → chốt phiên hộ 1', nhan(r19a) && kh19 === 1 && nhan(r19b)
      && (await dongPhien(p19.id))?.trang_thai === 'da_thu', `${moTa(r19a)} · khoá ho2 ${kh19} · ${moTa(r19b)}`);
  });

  muc('[N11·N12] phiên App hộ 2 — QR tài khoản hộ 2; tiền về muộn vào ví ghi hộ 2');
  await chay('N11', async () => {
    const kh = await khach();
    await hoBan(2);
    const r = await datApp(kh);
    await hoBan(1);
    const q = tkCuaQr(r.j.qr?.chuoi), p = await phienCuaDonApp(r.j.ma_don);
    k('N11 App đặt đơn QR lúc hộ 2 bán → 200, QR trỏ số hộ 2, phiên ho_id = 2', la(r, 200) && q.soTk === TG2.soTk && Number(p?.ho_id) === 2, `${moTa(r)} · ${js(q)}`);
    const r11 = p ? await tinHo(2, p) : { status: 0, j: {}, tho: 'không có phiên' };
    k('N11 tin hộ 2 về → đơn App chốt, ho_id = 2', nhan(r11) && p && await hoDonPhien(p.id) === 2, moTa(r11));

    const kh2 = await khach();
    await hoBan(2);
    const r2 = await datApp(kh2);
    await hoBan(1);
    const p2 = await phienCuaDonApp(r2.j.ma_don);
    await goi('POST', `/kh/don/${r2.j.ma_don}/huy`, {}, kh2.tk);
    const r12 = p2 ? await tinHo(2, p2) : { status: 0, j: {}, tho: 'không có phiên' };
    const gd = await db.queryOne("SELECT ho_id, amount FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'topup' ORDER BY id DESC LIMIT 1", [kh2.sdt]).catch(() => null);
    k('N12 đơn App hộ 2 đã huỷ, tiền hộ 2 về muộn → vao_vi, dòng ví ho_id = 2, đúng số tiền', nhan(r12) && p2 && (await suKienCuoi(p2.id)).ket_qua === 'vao_vi'
      && Number(gd?.ho_id) === 2 && Number(gd?.amount) === p2.con_lai, `${moTa(r12)} · ${js(gd)}`);

    // Soát v1: vế chặn lẫn hộ phải đứng trước nhánh vào ví (phiên có SĐT) — N4 chỉ dùng phiên không SĐT.
    const kh3 = await khach();
    await hoBan(2);
    const r3 = await datApp(kh3);
    await hoBan(1);
    const p3 = await phienCuaDonApp(r3.j.ma_don);
    await goi('POST', `/kh/don/${r3.j.ma_don}/huy`, {}, kh3.tk);
    const vi0 = await dem('SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ?', [kh3.sdt]);
    const r22 = p3 ? await tinHo(1, p3) : { status: 0, j: {}, tho: 'không có phiên' };
    const sk22 = p3 ? await suKienCuoi(p3.id) : {};
    const vi1 = await dem('SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ?', [kh3.sdt]);
    k('N22 đơn App hộ 2 đã huỷ, tiền vào tài khoản HỘ 1 → "00", chua_khop tài khoản khác, KHÔNG cộng ví', nhan(r22) && !!p3 && laTkKhac(sk22) && vi0 >= 0 && vi1 === vi0,
      `${moTa(r22)} · ${js(sk22).slice(0, 160)} · ví ${vi0}→${vi1}`);
  });

  muc('[N20] hộ 2 cài thiếu biến lúc tiền về — không nhận tiền tự động cho hộ đó (CẦN XEM), như khi tạo QR');
  await chay('N20', async () => {
    const p = await phienHo(2);
    datHo(2, { ...TG2, bin: undefined });
    const r = p.id ? await tinHo(2, p) : { status: 0, j: {}, tho: 'không có phiên' };
    const sk = p.id ? await suKienCuoi(p.id) : {};
    datHo(2, TG2);
    k('N20 phiên hộ 2 tạo lúc đủ biến, sau đó mất TINGEE_HO2_BIN, tin ký khoá hộ 2 vào số hộ 2 → "00", KHÔNG chốt, chua_khop tài khoản khác',
      nhan(r) && laTkKhac(sk) && (await dongPhien(p.id))?.trang_thai === 'cho', `${moTa(r)} · ${js(sk).slice(0, 160)}`);

    // Soát v2: vế con "không trùng số" của daCauHinh trong khopSo (khoá riêng mỗi hộ).
    const pb = await phienHo(2);
    datHo(2, { ...TG2, soTk: TG1.soTk });
    const rb = pb.id ? await tinHo(2, pb, { vaAccountNumber: TG1.soTk }) : { status: 0, j: {}, tho: 'không có phiên' };
    const skb = pb.id ? await suKienCuoi(pb.id) : {};
    datHo(2, TG2);
    k('N20b phiên hộ 2 tạo lúc khác số, sau đó TINGEE_HO2_SO_TK bị đổi TRÙNG số hộ 1; tin ký khoá hộ 2 vào số trùng → "00", KHÔNG chốt, chua_khop tài khoản khác',
      nhan(rb) && laTkKhac(skb) && (await dongPhien(pb.id))?.trang_thai === 'cho', `${moTa(rb)} · ${js(skb).slice(0, 160)}`);
  });

  muc('[N15] payOS / SePay chỉ hộ 1 — tin SePay (tài khoản hộ 1) không chốt phiên hộ 2; SePay không ra QR cho hộ 2');
  await chay('N15', async () => {
    const p = await phienHo(2);
    datCong('sepay');
    const r = await guiS(p);
    const sk = await suKienCuoi(p.id);
    k('N15 phiên Tingee hộ 2, đổi CONG_QR=sepay, tin SePay (vào TK hộ 1) đúng nội dung → KHÔNG chốt, chua_khop tài khoản khác', r.status === 200 && laTkKhac(sk)
      && (await dongPhien(p.id))?.trang_thai === 'cho', `${moTa(r)} · ${js(sk).slice(0, 200)}`);
    await hoBan(2);
    const r2 = await taoPhien();
    await hoBan(1);
    const r1 = await taoPhien();
    k('N15 CONG_QR=sepay: hộ 2 tạo QR → 503 (chỉ Tingee nhiều hộ); hộ 1 → 200 QR SePay (K5)', la(r2, 503, 'PAYOS_CHUA_CAU_HINH') && la(r1, 200)
      && tkCuaQr(r1.j.phien?.qr).soTk === SP.soTk, `${moTa(r2)} | ${moTa(r1)}`);
    const p1 = (r1.j.phien) || {};
    const rs = await guiS(p1);
    k('N15 K5 phiên SePay hộ 1, tin SePay → chốt như cũ', rs.status === 200 && (await dongPhien(p1.id))?.trang_thai === 'da_thu', moTa(rs));
  });

  muc('[N16·N17·M1] coCongQr(ho) + dòng Cổng QR ở Cài đặt');
  await chay('N17', async () => {
    const co = typeof congQr.coCongQr === 'function' ? congQr.coCongQr : () => 'chưa có';
    k('N17 coCongQr: Tingee đủ biến → hộ 1 true, hộ 2 true; hộ chưa có biến (5) false', co(1) === true && co(2) === true && co(5) === false, `${co(1)} ${co(2)} ${co(5)}`);
    datHo(2, { ...TG2, bin: undefined });
    const thieu = co(2);
    datHo(2, TG2);
    datCong('sepay');
    const s1 = co(1), s2 = co(2);
    datCong('tingee');
    datHo(3, { id: 'h3_' + ngauNhien(), khoa: 'h3k_' + ngauNhien(), soTk: 'VQRHOBA0003', bin: '970415' });
    const h3 = co(3);
    datHo(3, undefined);
    k('N17 hộ 2 thiếu BIN → false; CONG_QR=sepay → hộ 1 true, hộ 2 false; thêm hộ 3 chỉ bằng biến TINGEE_HO3_* → true (không sửa code)',
      thieu === false && s1 === true && s2 === false && h3 === true, `${thieu} ${s1} ${s2} ${h3}`);
    // Hộ 3 trọn đường: QR + webhook ký khoá hộ 3 → đơn ho_id 3 (tên biến quét từ môi trường, không danh sách viết cứng).
    const TG3 = { id: 'h3_' + ngauNhien(), khoa: 'h3k_' + ngauNhien(), soTk: 'VQRHOBA0003', bin: '970415' };
    await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (3, 'Hộ ba', 1, ?)", [getNow()]);
    datHo(3, TG3);
    const p3 = await phienHo(3);
    const r3 = await guiT(baoT(p3, { clientId: TG3.id, vaAccountNumber: TG3.soTk }), TG3.khoa);
    datHo(3, undefined);
    await db.run('UPDATE pos_ho_kd SET dang_dung = 0 WHERE id = 3');
    k('N17b hộ 3 chỉ thêm biến TINGEE_HO3_*: QR trỏ số hộ 3, tin ký khoá hộ 3 → chốt, đơn ho_id = 3', tkCuaQr(p3.qr).soTk === TG3.soTk && nhan(r3)
      && await hoDonPhien(p3.id) === 3, `${js(tkCuaQr(p3.qr))} · ${moTa(r3)}`);

    const g = await goi('GET', '/pos/settings');
    const cac = g.j.cong_qr?.cac_ho;
    k("M1 hai hộ đang dùng → cong_qr.cac_ho = [hộ 1 'Tứ Quý Đường' đã cài, hộ 2 'Sami 15' đã cài], top-level ten/da_cai giữ như cũ", la(g, 200) && g.j.cong_qr?.ten === 'Tingee'
      && g.j.cong_qr?.da_cai === true && js((cac || []).map((h) => [h.id, h.ten, h.da_cai, h.loi])) === js([[1, 'Tứ Quý Đường', true, null], [2, TEN_HO2, true, null]]), js(g.j.cong_qr));
    datHo(2, { ...TG2, soTk: undefined });
    const g2 = await goi('GET', '/pos/settings');
    datHo(2, TG2);
    k('M1 cong_qr.dang_ban = hộ đang bán (màn Cài đặt chỉ nói về hộ này)', g.j.cong_qr?.dang_ban === 1, js(g.j.cong_qr));
    const h2 = (g2.j.cong_qr?.cac_ho || []).find((h) => h.id === 2) || {};
    k("M1 hộ 2 thiếu số TK → cac_ho hộ 2 da_cai false, loi 'chua_cai'", h2.da_cai === false && h2.loi === 'chua_cai', js(g2.j.cong_qr));
    k('M1 cong_qr không chứa số tài khoản / khoá / Client ID của hộ nào (kể cả 4 số cuối)', ![TG1.soTk, TG2.soTk, TG1.khoa, TG2.khoa, TG1.id, TG2.id, TG2.soTk.slice(-4), TG1.soTk.slice(-4)]
      .some((x) => js(g.j.cong_qr).includes(x) || js(g2.j.cong_qr).includes(x)), js(g.j.cong_qr));
    await db.run('UPDATE pos_ho_kd SET dang_dung = 0 WHERE id = 2');
    const g16 = await goi('GET', '/pos/settings');
    await db.run('UPDATE pos_ho_kd SET dang_dung = 1 WHERE id = 2');
    k('N16 quán một hộ (hộ 2 tắt) → cong_qr đúng { ten, da_cai } như cũ, không có cac_ho', la(g16, 200) && js(g16.j.cong_qr) === js({ ten: 'Tingee', da_cai: true }), js(g16.j.cong_qr));

    // Khoá NHÁNH VẼ (K3): dựng CongQr.jsx thật bằng esbuild, vẽ phần thuần DongCongQr ra HTML (khuôn thu_ANHMON1.js H7).
    let ve = null;
    try {
      const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
      const nguon = path.join(GOC, 'client', 'src', 'pages', 'CaiDat', 'CongQr.jsx');
      const kq = esbuild.buildSync({
        stdin: { contents: `import { DongCongQr as C } from ${js(nguon)}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (p) => renderToStaticMarkup(createElement(C, p));`,
          resolveDir: path.join(GOC, 'client'), loader: 'js' },
        bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
        define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent',   // utils/api.js đọc import.meta.env của Vite
      });
      const mo = { exports: {} };
      global.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };   // utils/api.js đọc localStorage lúc nạp
      new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
      ve = mo.exports.ve;
    } catch (e) { k('M2 dựng được CongQr.jsx (DongCongQr) để vẽ thử', false, e.message.slice(0, 160)); }
    if (ve) {
      const chu = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, (m) => (/lucide-check/.test(m) ? '✓' : /lucide-x/.test(m) ? '✗' : '?')).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      const hai = (dang_ban) => chu(ve({ cong: { ten: 'Tingee', da_cai: true, dang_ban, cac_ho: [{ id: 1, ten: 'Tứ Quý Đường', da_cai: true, loi: null }, { id: 2, ten: TEN_HO2, da_cai: false, loi: 'chua_cai' }] } }));
      // BAN-MOI-1 (chủ quán 01.01.2027: "cảnh báo hộ nào thì khi vào hộ đó mới hiện"): chỉ nói về hộ đang bán
      // CAI-DAT-GON-1: cài xong thì KHÔNG hiện gì; có lỗi mới hiện một dòng vàng, không nêu tên hộ
      const CHUA = 'Cổng QR chưa càiKhách chưa quét mã trả tiền được (Tingee)', bo = (x) => x.replace(/^\?/, '');
      k('M2 đang bán hộ 1 (đã cài): không hiện gì, không nhắc hộ 2 chưa cài', hai(1) === '', hai(1));
      k('M2 đang bán hộ 2 (chưa cài): dòng "Cổng QR chưa cài", không nêu tên hộ nào', bo(hai(2)) === CHUA, hai(2));
      k('M2 không biết hộ nào đang bán → xét cả danh sách, không giấu lỗi', bo(hai(undefined)) === CHUA, hai(undefined));
      const trung = bo(chu(ve({ cong: { ten: 'Tingee', da_cai: true, dang_ban: 2, cac_ho: [{ id: 1, ten: 'Tứ Quý Đường', da_cai: true, loi: null },
        { id: 2, ten: TEN_HO2, da_cai: false, loi: 'trung_so', trung_voi: 'Tứ Quý Đường' }] } })));
      k('M2 trùng số: nói rõ trùng số tài khoản, không nêu tên hộ', trung === 'Cổng QR: số tài khoản nhận tiền đang trùng với hộ khácKhách chưa quét mã trả tiền được (Tingee)', trung);
      const mot = chu(ve({ cong: { ten: 'Tingee', da_cai: true } })), motChua = bo(chu(ve({ cong: { ten: 'Tingee', da_cai: false } })));
      k('M2 quán một hộ: cài rồi → không hiện; chưa cài → dòng vàng', mot === '' && motChua === CHUA, `${mot} | ${motChua}`);
    }
  });

  muc('[X·T·F] khoá không lộ; bộ kiểm chạy bài này; hướng dẫn chủ quán');
  {
    const bi = [TG1.khoa, TG1.id, TG2.khoa, TG2.id];
    const lo = [...nhatKy, ...traVe].filter((l) => bi.some((x) => l.includes(x)));
    k('X1 log máy chủ + mọi thân trả về (tạo phiên quầy / App, webhook, /settings, /api/kh) không chứa khoá / Client ID của hai hộ', lo.length === 0, String(lo[0]).slice(0, 120));
    // Kế hoạch §6 X1: số TK đầy đủ hộ 2 cũng không có trong log / thân trả về — trừ thân có QR (QR mang số TK là bắt buộc).
    const loSo = [...nhatKy, ...traVe.filter((t) => !/"qr"\s*:/.test(t))].filter((l) => l.includes(TG2.soTk));
    k('X1b log + thân trả về không có QR → không chứa số TK đầy đủ của hộ 2', traVe.length > 20 && loSo.length === 0, String(loSo[0]).slice(0, 120));
    const bang = (await db.query("SELECT name FROM sqlite_master WHERE type = 'table'").catch(() => [])).map((x) => x.name);
    const loBang = [];
    for (const b of bang) {
      const ds = await db.query(`SELECT * FROM "${b}"`).catch(() => []);
      if (ds.some((d) => bi.some((x) => js(d).includes(x)))) loBang.push(b);
    }
    k(`X2 dò MỌI bảng (${bang.length}) trong kho thử: không bảng nào chứa khoá / Client ID của hai hộ`, bang.length > 20 && loBang.length === 0, loBang.join(', '));
    const kt = fs.readFileSync(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), 'utf8');
    k("T1 kiem_tra_truoc_khi_giao.js chạy 'cong_cu/thu_CONGHO1.js' với môi trường sạch (MT_SACH)", /^chayBaiThat\('cong_cu\/thu_CONGHO1\.js', MT_SACH\);/m.test(kt));
    let hd = '';
    try { hd = fs.readFileSync(path.join(GOC, 'viec', 'CONG-HO-1', 'HUONG_DAN_CAI.md'), 'utf8'); } catch { /* chưa có */ }
    k('F1 HUONG_DAN_CAI.md đủ: 4 biến TINGEE_HO<số>_…, địa chỉ webhook dùng chung có www, Render, Cài đặt, Cổng QR, 2.000, ngoài giờ bán, không dán khoá vào chat',
      ['_CLIENT_ID', '_SECRET_TOKEN', '_SO_TK', '_BIN', 'TINGEE_HO2_', 'https://www.pos-tuquyduong.io.vn/api/tingee/webhook', 'Render', 'Cài đặt', 'Cổng QR', '2.000',
        'ngoài giờ bán', 'không dán vào chat'].every((x) => hd.includes(x)), ['_CLIENT_ID', 'TINGEE_HO2_', 'không dán vào chat'].filter((x) => !hd.includes(x)).join(', '));
    k('F1 HUONG_DAN_CAI.md không chứa dãy ≥ 8 chữ số liền (số tài khoản / khoá) và không hứa hiện 4 số cuối', hd.length > 0 && !/\d{8,}/.test(hd) && !/4 số cuối/.test(hd));
  }

  sv.close();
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
