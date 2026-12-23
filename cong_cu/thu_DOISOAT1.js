#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DOI-SOAT-1 — màn "Đối soát": bất biến sổ sách chạy trên dữ liệu thật (CHỈ ĐỌC), ngày / tuần / tháng
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_DOISOAT1.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/DOI-SOAT-1/dot_bien.py). Bản sao phải nằm cạnh cong_cu/ của nó
 *  (doiSoat.js nạp ../../cong_cu/gia_lap/bat_bien.js — quyết định 3).
 *
 *  Khuôn thu_P26c.js: database.js thật + libsql thật trên kho TẠM, route thật. Đồng hồ GIẢ (bọc Date) để ngày / tuần / tháng
 *  và "hôm nay" cố định. SX giả luôn nhận. Ba người: chủ (owner), quản lý (manager), nhân viên (staff).
 *  Lệch cấy bằng INSERT / UPDATE trực tiếp rồi hoàn lại; cuối bài dữ liệu phải XANH lại (bắt hoàn sai).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const { donCu, laDonCu } = require('./gia_lap/donCu');   // BO-MAN-CU-1: dựng đơn cũ (ví / CK / nợ / gói) bằng thân taoDonGoc
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_doisoat1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: {
    laMayThu: () => true,
    cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }),
    diaChiSX: () => '',
    FILE_THU: FILE_KHO,
  },
};
process.env.JWT_SECRET = 'thu_doisoat1_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_doisoat1';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (duong) => { try { return fs.readFileSync(duong, 'utf8'); } catch { return ''; } };   // file chưa có = chuỗi rỗng → ca ✗, không sập
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

// Đồng hồ giả: `new Date()` và `Date.now()` trả `gio`; mặc định 12:00 giờ VN thứ 4 04.11.2026.
const DateGoc = Date;
let gio = DateGoc.UTC(2026, 10, 4, 5, 0, 0);
global.Date = class extends DateGoc {
  constructor(...a) { if (a.length === 0) super(gio); else super(...a); }
  static now() { return gio; }
};
const datGio = (y, m, d, gioUTC = 5, phut = 0) => { gio = DateGoc.UTC(y, m - 1, d, gioUTC, phut, 0); };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);   // KHO-3a (Câu 1): món thử có công thức + lô — bán trừ kho POS

  // Ghi lại MỌI câu SQL + số dòng trả về — bọc TRƯỚC khi nạp route / doiSoat.js (module destructure lúc nạp thì bọc muộn không chặn được).
  const ghi = { bat: false, sql: [], dong: 0 };
  for (const ten of ['query', 'queryOne', 'run']) {
    const goc = db[ten];
    db[ten] = async (...a) => {
      const r = await goc(...a);
      if (ghi.bat) { ghi.sql.push(String(a[0])); if (Array.isArray(r)) ghi.dong += r.length; }
      return r;
    };
  }

  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxOk = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxOk, inStockReturn: sxOk, callSxApi: sxOk };

  const app = express();
  app.use(express.json());
  for (const r of ['don-mo-rong', 'orders', 'refunds', 'wallets', 'packages', 'rewards', 'loyalty', 'discount-codes', 'reports', 'damages']) {
    app.use('/api/pos/' + (r === 'don-mo-rong' ? 'orders' : r), require(path.join(MAY_CHU, 'routes', r + '.js')));
  }
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const mot = async (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chu.id };
  for (const [ten, vaiTro] of [['ql_ds1', 'manager'], ['nv_ds1', 'staff']]) {
    nguoi[vaiTro] = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)",
      [ten, ten, vaiTro])).lastInsertRowid);
  }
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '3650d' })]));
  const goiAi = async (ai, method, url, body) => {
    // BO-MAN-CU-1: đơn ví / mẹ / CK / nợ / gói = ĐƠN CŨ (đường thẳng nay chặn) → dựng bằng thân taoDonGoc, như dữ liệu đang có trên quầy.
    if (method === 'POST' && url === '/orders' && laDonCu(body)) return donCu(MAY_CHU, body, { username: ai || 'chu' }).then((x) => ({ ...x.body, status: x.status }));
    imLang();
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (ai) headers.Authorization = 'Bearer ' + the[ai];
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined, headers });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const goi = (method, url, body) => goiAi('chu', method, url, body);
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;

  // ── dữ liệu nền ──
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 4');
  for (const [i, g] of [25000, 20000, 50000, 30000].entries()) await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, sp[i].id]);
  const mon = (i, sl = 1, tuGoi = false) => ({ product_id: sp[i].id, sx_product_type: sp[i].sx_product_type,
    sx_product_id: sp[i].sx_product_id, quantity: sl, from_package: tuGoi });
  const datCai = (khoa, giaTri) => db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [khoa, giaTri]);
  await datCai('loyalty_enabled', 'true');
  await datCai('loyalty_earn_per_amount', '1000');
  let soSdt = 0;
  const sdtMoi = () => '0937' + String(100000 + (++soSdt));
  const nap = async (sdt, tien) => {
    const r = await goi('POST', '/wallets/topup', { phone: sdt, amount: tien, customer_name: 'Khách DS1', payment_method: 'cash' });
    if (r.status !== 200) throw new Error('không nạp được ví: ' + moTa(r));
  };
  const taoDon = async (body) => {
    const r = await goi('POST', '/orders', { customer_name: 'Khách DS1', ...body });
    if (!r.success) throw new Error('không tạo được đơn: ' + moTa(r));
    return r.order.id;
  };
  const huy = (id) => goi('PUT', `/orders/${id}/cancel`, { reason: 'thử DS1' });
  const maDon = (id) => mot('SELECT code FROM pos_orders WHERE id = ?', [id]).then((r) => r.code);
  let soGoi = 0;
  const taoGoi = async (gia, luot) => Number((await db.run(`INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active)
    VALUES (?, 'Gói DS1', ?, 'ly', ?, 1)`, [`GOI_DS1_${++soGoi}`, gia, luot])).lastInsertRowid);
  const muaGoi = (sdt, goiId, tra, them = {}) => goi('POST', '/orders', { customer_phone: sdt, customer_name: 'Khách DS1',
    items: [], package_buy: { package_id: goiId, total_qty: 10, pkg_qty: 1 }, payment_method: 'cash', cash_amount: 0, ...tra, ...them });
  const ds = async (ai, kieu, ngay) => ({ do: [], can_xem: [], cu: [], bat_bien: [],   // 404 (chưa vá) → mảng rỗng, ca ✗ chứ không sập
    ...(await goiAi(ai, 'GET', `/reports/doi-soat?kieu=${kieu}${ngay ? '&ngay=' + ngay : ''}`)) });
  const ghiDS = (ai, body) => goiAi(ai, 'POST', '/reports/doi-soat/ghi', body);
  const tom = (r) => `HTTP ${r.status} · ${r.ket_qua} · đỏ: ${(r.do || []).slice(0, 3).map((l) => l.bat_bien + ' ' + l.mo_ta).join(' | ')}`;
  const bam = async () => {   // băm NỘI DUNG mọi bảng pos_* (trừ bảng của việc này) — đếm hàng không bắt được UPDATE
    const h = crypto.createHash('sha1');
    const bang = await db.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'pos_%' AND name <> 'pos_doi_soat_ghi' ORDER BY name");
    for (const b of bang) h.update(b.name + JSON.stringify(await db.query(`SELECT * FROM ${b.name} ORDER BY rowid`)));
    return h.digest('hex');
  };

  console.log('\nTHỬ DOI-SOAT-1 — màn Đối soát');
  let doiSoat = {};
  try { doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js')); } catch (e) { k('A0 server/utils/doiSoat.js nạp được', false, e.message); }
  const BAT_BIEN = doiSoat.BAT_BIEN || {};
  const goiHam = async (ten, ...a) => {
    if (typeof doiSoat[ten] !== 'function') return { do: [], loi: 'thiếu hàm ' + ten };
    try { return await doiSoat[ten](...a); } catch (e) { return { do: [], loi: e.message }; }   // hàm ném lỗi = ca ✗, không sập cả bài
  };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B0] dữ liệu SẠCH dựng bằng luồng thật → XANH ở cả ba kỳ (K5: mỗi luồng hợp lệ một dòng)');
  datGio(2026, 11, 4);   // thứ 4 04.11.2026 12:00 VN
  const f = {};
  f.tm = await taoDon({ items: [mon(0)], payment_method: 'cash', cash_amount: 25000 });
  k('B0a đơn tiền mặt thường tạo được', f.tm > 0);
  const sNo = sdtMoi();
  f.no = await taoDon({ customer_phone: sNo, items: [mon(0)], payment_method: 'debt', debt_amount: 25000 });
  const thuNo = await goi('POST', `/orders/${f.no}/pay-debt`, { payment_method: 'cash', amount: 25000 });
  k('B0b đơn nợ rồi thu sau bằng pay-debt → 200', thuNo.status === 200, moTa(thuNo));
  f.huy = await taoDon({ items: [mon(0)], payment_method: 'cash', cash_amount: 25000 });
  const h1 = await huy(f.huy);
  k('B0c huỷ đơn tiền mặt → 200', h1.status === 200, moTa(h1));
  const sBal = sdtMoi();
  await nap(sBal, 25000);
  f.bal = await taoDon({ customer_phone: sBal, items: [mon(0)], payment_method: 'balance', balance_amount: 25000 });
  const yc = await goi('POST', '/refunds', { order_id: f.bal, reason: 'thử DS1' });
  const dy = await goi('POST', `/refunds/${yc.refund_id}/approve`, {});
  k('B0d đơn trả bằng ví → yêu cầu hoàn → duyệt → 200', yc.status === 200 && dy.status === 200, `${moTa(yc)} / ${moTa(dy)}`);
  await db.run("UPDATE pos_membership_tiers SET goi = json_array(json_object('so_thang', 3, 'gia', CAST(card_price AS INTEGER), 'bat', json('true')))");   // HANG-1: mua thẻ theo GÓI — gói 3 tháng giá = giá thẻ cũ
  const hang = await mot('SELECT id, card_price FROM pos_membership_tiers WHERE is_active = 1 ORDER BY sort_order LIMIT 1');
  f.the = await taoDon({ customer_phone: sdtMoi(), items: [], membership_buy: { tier_id: hang.id, so_thang: 3 }, payment_method: 'cash', cash_amount: Number(hang.card_price) });
  k('B0e mua thẻ hội viên bằng tiền mặt tạo được', f.the > 0);
  const sG = sdtMoi();
  const goiA = await taoGoi(300000, 10);
  const m1 = await muaGoi(sG, goiA, { cash_amount: 300000 });
  const cp = await mot('SELECT id FROM pos_customer_packages WHERE order_id = ?', [m1.order?.id]);
  const lay = await goi('POST', '/orders', { customer_phone: sG, customer_name: 'Khách DS1', items: [mon(0, 1, true)], customer_package_id: cp?.id,
    payment_method: 'cash', cash_amount: 0 });
  k('B0f mua gói 300.000 rồi lấy 1 ly từ gói → 200', m1.success && lay.status === 200, `${moTa(m1)} / ${moTa(lay)}`);
  const fTm = await taoDon({ items: [mon(0)], payment_method: 'cash', cash_amount: 25000 });
  const dcTm = await goi('POST', `/orders/${fTm}/doi-cach-tra`, { sang: 'transfer', ly_do: 'thử DS1' });
  f.doi = await taoDon({ items: [mon(0)], payment_method: 'transfer', transfer_amount: 25000 });   // đơn CK kiểu cũ (thân taoDonGoc)
  const dc = await goi('POST', `/orders/${f.doi}/doi-cach-tra`, { sang: 'cash', ly_do: 'thử DS1' });
  k('B0g đổi cách trả chuyển khoản → tiền mặt cùng ngày → 200; tiền mặt → CK → 409 DOI_SANG_CK_PHAI_QUA_QR (TIEN-KHOA-2)', dc.status === 200
    && dcTm.status === 409 && dcTm.code === 'DOI_SANG_CK_PHAI_QUA_QR', `${moTa(dc)} / ${moTa(dcTm)}`);
  const sDiem = sdtMoi();
  await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_at) VALUES (?, 'earn', 10, 'thử DS1', ?)", [sDiem, '2026-11-04T09:00:00']);
  const qua = await goi('POST', '/rewards', { name: 'Quà DS1', points_cost: 3, discount_type: 'fixed', discount_value: 5000, valid_days: 30 });
  // DOI-DIEM-1: đổi ở quầy qua cửa mới, khách nhập PIN (nhân viên gọi /redeem cũ không PIN → 400 — chủ quán Q2 03.12)
  await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?) ON CONFLICT(phone) DO NOTHING', [sDiem, 'Khách DS1']);
  await require(path.join(MAY_CHU, 'utils', 'pinKhach.js')).datPin(sDiem, '1357', '1357', { lanDau: true, viec: 'dat_quay', nguoi: 'thu' });
  const doiDiem = await goi('POST', '/loyalty/doi-qua', { phone: sDiem, reward_id: qua.id, pin: '1357', ma_bam: 'ds1-b0h' });
  k('B0h đổi điểm lấy quà ở quầy (khách nhập PIN) → 200', doiDiem.status === 200, moTa(doiDiem));
  const mgd = await muaGoi(sdtMoi(), goiA, { cash_amount: 300000 }, { items: [mon(0, 1, true)] });
  const diemMgd = await so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [mgd.order?.id]);
  k('B0i mua gói rồi lấy ngay → 200', mgd.success, moTa(mgd));
  // Hai luồng hợp lệ mà bản "rút gọn" (dữ liệu thật không có số quầy tự đếm) phải KHÔNG báo đỏ oan:
  await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, created_at) VALUES ('DS_KQ', 'fixed', 1000, 5, 0, '2026-11-04T09:00:00')");
  const tang = await goi('POST', `/discount-codes/${await so("SELECT id FROM pos_discount_codes WHERE code = 'DS_KQ'")}/increment-usage`, {});
  k('B0j tăng lượt dùng mã tay (/increment-usage) → 200 (used_count 1, chưa đơn nào áp)', tang.status === 200, moTa(tang));
  await db.run('UPDATE pos_customer_packages SET delivered_qty = delivered_qty + 2 WHERE id = ?', [cp?.id]);   // dữ liệu cũ: giao tay trước khi /deliver bị bỏ (P26c A4)
  k('B0k gói có "đã giao" lớn hơn số đơn lấy từ gói (giao tay thời trước) tồn tại', (await so('SELECT delivered_qty FROM pos_customer_packages WHERE id = ?', [cp?.id])) === 3);
  // TIEN-KHOA-2 (chủ quán 19.11): mỗi lần đổi cách trả là MỘT dòng CẦN XEM "DC" — chủ ý, không phải nhiễu. Ngoài đúng dòng đó: không gì.
  const maDoiB0 = await maDon(f.doi);
  for (const kieu of ['ngay', 'tuan', 'thang']) {
    const r = await ds('chu', kieu, '2026-11-04');
    k(`B0 ${kieu}: dữ liệu sạch → XANH; CẦN XEM chỉ ĐÚNG MỘT dòng DC của lần đổi cách trả B0g, không LỆCH CŨ (luồng hợp lệ không được gây nhiễu)`,
      r.status === 200 && r.ket_qua === 'XANH' && r.can_xem.length === 1 && r.can_xem[0].bat_bien === 'DC'
        && r.can_xem[0].mo_ta.startsWith(`đơn ${maDoiB0}: `) && r.cu.length === 0,
      tom(r) + ` · cần xem ${r.can_xem.map((l) => l.mo_ta).join(' | ')} · cũ ${r.cu.map((l) => l.mo_ta).join(' | ')}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] dùng lại bất biến, MỘT bản, CHỈ ĐỌC');
  {
    const r = await ds('chu', 'thang', '2026-11-04');
    const ten = (r.bat_bien || []).map((b) => b.ten).filter((t) => /^I\d+$/.test(t)).sort();
    const goc = Object.keys(BAT_BIEN).sort();
    const chay = (r.bat_bien || []).filter((b) => /^I\d+$/.test(b.ten) && b.trang_thai !== 'bo').length;
    const bo = (r.bat_bien || []).filter((b) => b.trang_thai === 'bo').map((b) => b.ten + ':' + (b.ly_do ? 'có lý do' : 'THIẾU lý do'));
    k('A1 danh sách = Object.keys(BAT_BIEN) (22 — VOUCHER-3 thêm I20, LAM-TRON-1 thêm I21, KENH-1b thêm I22, CT-1b thêm I23); chạy 21, bỏ I7 có lý do', ten.join() === goc.join() && goc.length === 22 && chay === 21 && bo.join() === 'I7:có lý do',
      `${ten.length}/${goc.length} · chạy ${chay} · bỏ ${bo.join()}`);
    const truoc = await bam();
    ghi.bat = true; ghi.sql = []; ghi.dong = 0;
    for (const kieu of ['ngay', 'tuan', 'thang']) await ds('chu', kieu, '2026-11-04');
    ghi.bat = false;
    const khongDoc = ghi.sql.filter((s) => !/^\s*(SELECT|WITH)\b/i.test(s));
    k('A2 mọi câu SQL của ba lượt chạy bắt đầu SELECT|WITH', ghi.sql.length > 30 && khongDoc.length === 0, `${ghi.sql.length} câu · ngoài lệ: ${khongDoc.slice(0, 2).join(' | ')}`);
    k('A3 băm nội dung mọi bảng pos_* (trừ bảng của việc này) trước = sau', truoc === await bam());
    let nem = false;
    try { await doiSoat.chayDoiSoat({ kieu: 'ngay', ngay: '2026-11-04' }, { IW: async (q) => { await q('UPDATE pos_settings SET value = value'); return []; } }); }
    catch { nem = typeof doiSoat.chayDoiSoat === 'function'; }   // thiếu hàm không được tính là "bị chặn" (K3)
    k('A2b bất biến giả có UPDATE → bị chặn (ném lỗi), nội dung bảng không đổi', nem && truoc === await bam());
    let nemWith = false;   // SQLite chạy lệnh ghi mở đầu bằng WITH — chặn theo tiền tố SELECT|WITH là để lọt
    try { await doiSoat.chayDoiSoat({ kieu: 'ngay', ngay: '2026-11-04' }, { IW: async (q) => { await q("WITH x AS (SELECT 1) UPDATE pos_settings SET value = value || 'x' WHERE key = 'loyalty_enabled'"); return []; } }); }
    catch { nemWith = typeof doiSoat.chayDoiSoat === 'function'; }
    k('A2c bất biến giả `WITH … UPDATE` → bị chặn (ném lỗi), nội dung bảng không đổi', nemWith && truoc === await bam());
    await datCai('loyalty_enabled', 'true');   // lọt thì trả lại ngay — ca này không được kéo đỏ dây chuyền ca khác (K3)
    const chuGhi = await goiHam('chayDoiSoat', { kieu: 'ngay', ngay: '2026-11-04' }, { IW: async (q) => { await q("SELECT 'update; drop' AS x"); return []; } });
    k("A2d (K5) câu SELECT có chữ 'update; drop' trong CHUỖI → KHÔNG bị chặn", !chuGhi.loi && !!chuGhi.ket_qua, chuGhi.loi || '');
    let nemDinhDanh = false;   // tên trong ngoặc kép chứa dấu ' làm bộ tách chuỗi nuốt mất phần lệnh ghi phía sau
    try { await doiSoat.chayDoiSoat({ kieu: 'ngay', ngay: '2026-11-04' }, { IW: async (q) => { await q(`WITH x AS (SELECT 1 AS "a'") UPDATE pos_settings SET value = value || 'x' WHERE key = 'loyalty_enabled'`); return []; } }); }
    catch { nemDinhDanh = typeof doiSoat.chayDoiSoat === 'function'; }
    k('A2e bất biến giả `WITH x AS (SELECT 1 AS "a\'") UPDATE …` → bị chặn, nội dung bảng không đổi', nemDinhDanh && truoc === await bam());
    await datCai('loyalty_enabled', 'true');
    const chuChuThich = await goiHam('chayDoiSoat', { kieu: 'ngay', ngay: '2026-11-04' }, { IW: async (q) => { await q('/* đọc */ SELECT 1 AS x -- update sau'); return []; } });
    k('A2f (K5) câu SELECT mở đầu bằng chú thích, chú thích có chữ "update" → KHÔNG bị chặn', !chuChuThich.loi && !!chuChuThich.ket_qua, chuChuThich.loi || '');
    const ma = doc(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
    const ngoaiGhi = ma.replace(/\/\/ <ghi-moi>[\s\S]*?\/\/ <\/ghi-moi>/, '');
    k('A4 doiSoat.js: không reconcile; INSERT|UPDATE|DELETE chỉ trong khối ghiMoi', /<ghi-moi>/.test(ma) && !/reconcile/i.test(ma) && !/\b(INSERT|UPDATE|DELETE)\b/.test(ngoaiGhi));
    k('A6 doiSoat.js nạp bat_bien.js LƯỜI (trong hàm, không ở đầu file): thiếu cong_cu/ chỉ hỏng màn Đối soát, không sập máy chủ; bản sao đột biến của giả lập chỉ chép server/',
      /batBien = \(\) => require\('\.\.\/\.\.\/cong_cu\/gia_lap\/bat_bien\.js'\)/.test(ma) && !/^(const|let|var) [^=\n]*= require\([^)]*bat_bien/m.test(ma));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] kỳ ngày / tuần (thứ 2 → CN) / tháng theo GIỜ VN');
  {
    // Đơn chuyển khoản dựng ở ngày 04.11 rồi đặt created_at. Tuần 16→22.11: trong 20.000 (T2 00:00:00) · 50.000 (T4) · 25.000 (CN 23:59:59);
    // ngoài 30.000 (CN trước 23:59:59) · 45.000 (T2 sau 00:00:00). Tháng 11 ngoài: 31.10 23:59:59 và 01.12 00:00:00.
    const ck = async (dsMon, luc) => {
      const tong = dsMon.reduce((t, m) => t + [25000, 20000, 50000, 30000][sp.findIndex((s) => s.id === m.product_id)] * m.quantity, 0);
      const id = await taoDon({ items: dsMon, payment_method: 'transfer', transfer_amount: tong });
      await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [luc, id]);
    };
    await ck([mon(1)], '2026-11-16T00:00:00'); await ck([mon(2)], '2026-11-18T12:00:00'); await ck([mon(0)], '2026-11-22T23:59:59');
    await ck([mon(3)], '2026-11-15T23:59:59'); await ck([mon(0), mon(1)], '2026-11-23T00:00:00');
    await ck([mon(1)], '2026-10-31T23:59:59'); await ck([mon(0)], '2026-12-01T00:00:00');
    const ngay = await ds('chu', 'ngay', '2026-11-18');
    const tuan = await ds('chu', 'tuan', '2026-11-18');
    const thang = await ds('chu', 'thang', '2026-11-18');
    const rong = (r) => r.tien?.chuyen_khoan?.rong;
    k('B1 ngày 18.11: CK theo sổ = 50.000, không lẫn ngày khác', rong(ngay) === 50000 && ngay.tu === '2026-11-18' && ngay.den === '2026-11-18', `${rong(ngay)} · ${ngay.tu}→${ngay.den}`);
    k('B2 tuần 16→22.11 (T2 00:00:00 trong, CN 23:59:59 trong, CN trước và T2 sau ngoài): CK = 95.000', rong(tuan) === 95000 && tuan.tu === '2026-11-16' && tuan.den === '2026-11-22', `${rong(tuan)} · ${tuan.tu}→${tuan.den}`);
    k('B3 tháng 11 (31.10 23:59:59 và 01.12 00:00:00 ngoài): CK = 170.000 (đơn CK 25.000 của B0g đã đổi sang tiền mặt — TIEN-KHOA-2)', rong(thang) === 170000 && thang.tu === '2026-11-01' && thang.den === '2026-11-30', `${rong(thang)} · ${thang.tu}→${thang.den}`);
    const ky = (kieu, ngayX) => (typeof doiSoat.tinhKy === 'function' ? doiSoat.tinhKy(kieu, ngayX) : {});
    k('B3b tuần vắt tháng / năm: 01.10.2026 → 28.09–04.10; 01.01.2027 → 28.12–03.01', ky('tuan', '2026-10-01').tu === '2026-09-28' && ky('tuan', '2026-10-01').den === '2026-10-04'
      && ky('tuan', '2027-01-01').tu === '2026-12-28' && ky('tuan', '2027-01-01').den === '2027-01-03');
    k('B3c tháng 2: 2028 (nhuận) → 29, 2027 → 28', ky('thang', '2028-02-10').den === '2028-02-29' && ky('thang', '2027-02-10').den === '2027-02-28');
    // Lọc kỳ áp cho cả DÒNG LỆCH (không chỉ tiền): lệch I6 của đơn ngày 04.11
    await db.run('UPDATE pos_orders SET total = total + 5 WHERE id = ?', [f.tm]);
    const thay = async (kieu, ngayX) => (await ds('chu', kieu, ngayX)).do.some((l) => l.bat_bien === 'I6');
    k('B1b lệch của đơn 04.11: thấy ở ngày 04.11 · tuần 02–08.11 · tháng 11; KHÔNG thấy ở ngày 05.11 · tuần 09–15.11 · tháng 12',
      await thay('ngay', '2026-11-04') && await thay('tuan', '2026-11-05') && await thay('thang', '2026-11-30')
      && !await thay('ngay', '2026-11-05') && !await thay('tuan', '2026-11-10') && !await thay('thang', '2026-12-04'));
    await db.run('UPDATE pos_orders SET total = total - 5 WHERE id = ?', [f.tm]);
    gio = DateGoc.UTC(2026, 9, 18, 18, 30, 0);   // 18:30 UTC thứ 7 = 01:30 giờ VN THỨ 2 19.10.2026
    const m = await ds('chu', 'tuan');
    k('B4 đồng hồ 18:30 UTC (= 01:30 T2 19.10 VN), không truyền ngày → hôm nay 19.10, tuần 19→25.10 (UTC sẽ ra 18.10 / 12→18)',
      m.hom_nay === '2026-10-19' && m.tu === '2026-10-19' && m.den === '2026-10-25', `${m.hom_nay} · ${m.tu}→${m.den}`);
    datGio(2026, 11, 4);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] dữ liệu cũ trước ngày áp dụng → vàng; lệch cấy từng bất biến → đúng nhóm, có ngày; không rõ ngày → đỏ');
  {
    const maTm = await maDon(f.tm), maNo = await maDon(f.no), maDoi = await maDon(f.doi);
    const goiHong = await taoGoi(1000, 2);
    const L = 'toan_so', K = 'ky';
    // [bất biến, [SQL cấy], [SQL hoàn], mẫu mô tả, nhóm, phạm vi, có ngày?]
    const cay = [
      ['I1', [`INSERT INTO pos_signup_codes (code, order_id, issued_at, claimed_at, claimed_phone) VALUES ('DS_I1', ${f.huy}, '2026-11-04T10:00:00', '2026-11-04T23:00:00', '0900000001')`], ["DELETE FROM pos_signup_codes WHERE code = 'DS_I1'"], /mã DS_I1 đã dùng/, 'do', K, true],
      ['I2', ["INSERT INTO pos_signup_codes (code, order_id, issued_at) VALUES ('DS_I2', 999991, '2026-11-04T10:00:00')"], ["DELETE FROM pos_signup_codes WHERE code = 'DS_I2'"], /mã DS_I2 mồ côi/, 'do', L, true],
      ['I3', [`UPDATE pos_orders SET payment_status = 'la' WHERE id = ${f.tm}`], [`UPDATE pos_orders SET payment_status = 'paid' WHERE id = ${f.tm}`], new RegExp(`đơn ${maTm}: completed · la`), 'do', K, true],
      ['I4', [`UPDATE pos_wallets SET balance = balance + 7 WHERE phone = '${sBal}'`], [`UPDATE pos_wallets SET balance = balance - 7 WHERE phone = '${sBal}'`], new RegExp(`ví ${sBal}: số dư`), 'do', L, true],
      ['I5', [`INSERT INTO pos_balance_transactions (customer_phone, type, amount, created_at, notes) VALUES ('${sBal}', 'la_hoac', 1, '2026-11-04T10:00:00', 'DS_I5')`], ["DELETE FROM pos_balance_transactions WHERE notes = 'DS_I5'"], /loại dòng ví lạ "la_hoac"/, 'do', L, false],
      ['I6', [`UPDATE pos_orders SET total = total + 5 WHERE id = ${f.tm}`], [`UPDATE pos_orders SET total = total - 5 WHERE id = ${f.tm}`], new RegExp(`đơn ${maTm}: đã ghi`), 'do', K, true],
      ['I8', [`INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, reason, created_at) VALUES ('${sBal}', 'earn', 3, ${f.tm}, 'DS_I8', '2026-11-04T10:00:00')`], ["DELETE FROM pos_point_transactions WHERE reason = 'DS_I8'"], new RegExp(`đơn ${maTm}: 3 điểm`), 'do', K, true],
      ['I8', [`INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_at) VALUES ('${sBal}', 'la', 1, 'DS_I8b', '2026-11-04T10:00:00')`], ["DELETE FROM pos_point_transactions WHERE reason = 'DS_I8b'"], /loại dòng điểm lạ "la"/, 'do', L, false],
      ['I9', [`INSERT INTO pos_balance_transactions (customer_phone, type, amount, order_id, created_at, notes) VALUES ('${sNo}', 'debt_payment', 1, ${f.no}, '2026-11-04T10:00:00', 'DS_I9')`], ["DELETE FROM pos_balance_transactions WHERE notes = 'DS_I9'"], new RegExp(`đơn ${maNo}: 2 dòng sổ debt_payment`), 'do', K, true],
      ['I11', [`INSERT INTO pos_balance_transactions (customer_phone, type, amount, order_id, created_at, notes) VALUES ('${sBal}', 'refund', 500, ${f.tm}, '2026-11-04T10:00:00', 'DS_I11')`], ["DELETE FROM pos_balance_transactions WHERE notes = 'DS_I11'"], new RegExp(`đơn #${f.tm}, ví ${sBal}`), 'do', K, true],
      ['I12', [`INSERT INTO pos_voucher_grants (code, customer_phone, granted_at, status) VALUES ('DS_I12', '${sBal}', '2026-11-04T10:00:00', 'available')`], ["DELETE FROM pos_voucher_grants WHERE code = 'DS_I12'"], /quà #\d+ mã DS_I12/, 'can_xem', K, true],
      ['I13', ["INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, created_at) VALUES ('DS_I13', 'fixed', 1000, 2, 3, '2026-11-04T10:00:00')"], ["DELETE FROM pos_discount_codes WHERE code = 'DS_I13'"], /mã DS_I13: đã dùng 3\/2/, 'can_xem', L, true],
      ['I14', [`INSERT INTO pos_customer_packages (customer_phone, package_id, total_qty, delivered_qty, status, notes, created_at, updated_at) VALUES ('${sBal}', ${goiHong}, 2, 5, 'active', 'DS_I14', '2026-11-04T10:00:00', '2026-11-04T10:00:00')`], ["DELETE FROM pos_customer_packages WHERE notes = 'DS_I14'"], /gói #\d+: đã giao 5 > tổng 2/, 'can_xem', K, true],
      ['I15', ["INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at) VALUES ('0900000002', 1, 'DS_I15', 0, 888881, '2026-11-04T10:00:00', '2027-11-04T10:00:00')"], ["DELETE FROM pos_membership_purchases WHERE tier_name = 'DS_I15'"], /dòng mua thẻ #\d+ của đơn #888881 không còn/, 'do', K, true],
      ['I16', [`UPDATE pos_orders SET cash_amount = 1 WHERE id = ${f.doi}`], [`UPDATE pos_orders SET cash_amount = 25000 WHERE id = ${f.doi}`], new RegExp(`đơn ${maDoi}: nhật ký đổi sang`), 'do', K, true],
      ['I17', [`INSERT INTO pos_refund_requests (order_id, customer_phone, refund_amount, status, requested_at, processed_at, reason) VALUES (${f.tm}, '${sBal}', 100, 'approved', '2026-11-04T10:00:00', '2026-11-04T10:00:00', 'DS_I17')`], ["DELETE FROM pos_refund_requests WHERE reason = 'DS_I17'"], new RegExp(`yêu cầu hoàn #\\d+ \\(đơn #${f.tm}\\)`), 'do', K, true],
      ['I18', [`UPDATE pos_wallets SET total_topup = total_topup + 9 WHERE phone = '${sBal}'`], [`UPDATE pos_wallets SET total_topup = total_topup - 9 WHERE phone = '${sBal}'`], new RegExp(`ví ${sBal}: tổng nạp`), 'do', L, true],
      ['I19', [`INSERT INTO pos_wallets (phone, balance) VALUES ('0900000003', 99999)`, `INSERT INTO pos_balance_transactions (customer_phone, type, amount, order_id, created_at, notes) VALUES ('0900000003', 'compensation', 99999, ${f.tm}, '2026-11-04T10:00:00', 'DS_I19')`],
        ["DELETE FROM pos_balance_transactions WHERE notes = 'DS_I19'", "DELETE FROM pos_wallets WHERE phone = '0900000003'"], new RegExp(`đơn ${maTm}: khách nhận lại`), 'do', K, true],
      // VOUCHER-3 I20: đơn 04.11 (trước mốc 15.11 của I20 — VOUCHER-2 gộp) giảm phí giao mà không voucher ship → nhóm "cũ", có ngày, lọc theo kỳ.
      ['I20', [`UPDATE pos_orders SET giam_ship = 7 WHERE id = ${f.tm}`], [`UPDATE pos_orders SET giam_ship = 0 WHERE id = ${f.tm}`], new RegExp(`đơn ${maTm}: giảm phí giao 7đ không có voucher ship`), 'cu', K, true],
      // KENH-1b I22: lý do "Sàn huỷ" gắn lên đơn quầy 04.11 → vế (d); mốc null (áp dụng mọi dữ liệu) → nhóm đỏ, có ngày, lọc theo kỳ.
      ['I22', [`UPDATE pos_orders SET huy_ly_do_ma = 'san_huy' WHERE id = ${f.tm}`], [`UPDATE pos_orders SET huy_ly_do_ma = NULL WHERE id = ${f.tm}`], new RegExp(`đơn ${maTm}: lý do "Sàn huỷ" trên đơn không phải đơn sàn`), 'do', K, true],
      ['D1', ["INSERT INTO pos_signup_codes (code, issued_at, claimed_at, claimed_phone) VALUES ('DS_D1A', '2026-11-04T10:00:00', '2026-11-04T10:00:00', '0911111111')", "INSERT INTO pos_signup_codes (code, issued_at, claimed_at, claimed_phone) VALUES ('DS_D1B', '2026-11-04T10:00:00', '2026-11-04T10:00:00', '0911111111')"],
        ["DELETE FROM pos_signup_codes WHERE code LIKE 'DS_D1%'"], /0911111111: 2 dòng claimed_phone/, 'do', K, true],
    ];
    const sach = async () => (await ds('chu', 'thang', '2026-11-04')).ket_qua === 'XANH';
    for (const [bb, setup, hoan, mau, nhom, pv, coNgay] of cay) {
      for (const s of setup) await db.run(s);
      const r = await ds('chu', 'thang', '2026-11-04');
      const dong = (r[nhom] || []).find((l) => l.bat_bien === bb && mau.test(l.mo_ta));
      k(`C4 ${bb} ${mau.source.slice(0, 40)}: dòng ở nhóm ${nhom}, phạm vi ${pv}, ${coNgay ? 'có ngày' : 'không ngày'}`,
        !!dong && dong.pham_vi === pv && (coNgay ? !!dong.ngay : !dong.ngay), dong ? JSON.stringify(dong) : `không thấy; đỏ: ${(r.do || []).slice(0, 2).map((l) => l.mo_ta).join(' | ')}`);
      const xa2 = await ds('chu', 'ngay', '2026-12-20');   // kỳ không liên quan tới ngày 04.11
      const thayXa = (xa2[nhom] || []).some((l) => l.bat_bien === bb && mau.test(l.mo_ta));
      k(`C4b ${bb} ${mau.source.slice(0, 30)}: ở ngày 20.12 ${pv === L ? 'VẪN hiện (toàn sổ, không lọc kỳ)' : 'KHÔNG hiện (lọc theo kỳ)'}`, pv === L ? thayXa : !thayXa);
      for (const s of hoan) await db.run(s);
    }
    k('C4z hoàn lại hết lệch cấy → XANH', await sach());

    // Ngưỡng ngày áp dụng: I19 áp dụng từ 2026-10-14. Dòng của đơn ngày 13.10 23:59:59 → vàng; 14.10 00:00:00 → đỏ.
    const cayI19 = async () => {
      await db.run("INSERT INTO pos_wallets (phone, balance) VALUES ('0900000004', 99999)");
      await db.run(`INSERT INTO pos_balance_transactions (customer_phone, type, amount, order_id, created_at, notes) VALUES ('0900000004', 'compensation', 99999, ${f.tm}, '2026-10-13T08:00:00', 'DS_C')`);
    };
    const hoanI19 = async () => {
      await db.run("DELETE FROM pos_balance_transactions WHERE notes = 'DS_C'"); await db.run("DELETE FROM pos_wallets WHERE phone = '0900000004'");
      await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', ['2026-11-04T12:00:00', f.tm]);
    };
    await cayI19();
    await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', ['2026-10-13T23:59:59', f.tm]);
    const c1 = await ds('chu', 'thang', '2026-10-15');
    k('C1 đơn 13.10 23:59:59 (trước ngày áp dụng I19) → nhóm vàng "cũ", kết quả XANH', c1.cu.some((l) => l.bat_bien === 'I19') && !c1.do.some((l) => l.bat_bien === 'I19') && c1.ket_qua === 'XANH', tom(c1));
    await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', ['2026-10-14T00:00:00', f.tm]);
    const c2 = await ds('chu', 'thang', '2026-10-15');
    k('C2 đơn 14.10 00:00:00 (đúng ngày áp dụng) → ĐỎ', c2.do.some((l) => l.bat_bien === 'I19') && c2.ket_qua === 'DO', tom(c2));
    await hoanI19();
    // Sự việc MỚI trên đối tượng CŨ: ngày của dòng lệch = sự việc mới nhất, không phải ngày tạo (K4: mọi bất biến khoá theo đơn / gói).
    await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', ['2026-10-13T10:00:00', f.tm]);
    await db.run("INSERT INTO pos_wallets (phone, balance) VALUES ('0900000005', 99999)");
    await db.run(`INSERT INTO pos_balance_transactions (customer_phone, type, amount, order_id, created_at, notes) VALUES ('0900000005', 'compensation', 99999, ${f.tm}, '2026-11-04T10:00:00', 'DS_C6')`);
    const c6 = await ds('chu', 'ngay', '2026-11-04'), c6cu = await ds('chu', 'thang', '2026-10-15');
    k('C6 đơn tạo 13.10 (trước mốc I19), đền 04.11 vượt số đã trả → ĐỎ ở ngày 04.11 (ngày sự việc), không thành "LỆCH CŨ" tháng 10',
      c6.do.some((l) => l.bat_bien === 'I19' && l.ngay === '2026-11-04') && c6.ket_qua === 'DO' && !c6cu.cu.some((l) => l.bat_bien === 'I19'),
      `${tom(c6)} · cũ T10: ${c6cu.cu.map((l) => l.mo_ta).join(' | ')}`);
    await db.run("DELETE FROM pos_balance_transactions WHERE notes = 'DS_C6'"); await db.run("DELETE FROM pos_wallets WHERE phone = '0900000005'");
    await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', ['2026-11-04T12:00:00', f.tm]);
    // Gói tạo 10.10 lệch sẵn; updated_at bị route GET Báo cáo → Gói SP ghi lại bằng giờ UTC (packages.js) — KHÔNG phải sự việc của gói.
    const goiC6 = Number((await db.run(`INSERT INTO pos_customer_packages (customer_phone, package_id, total_qty, delivered_qty, status, notes, created_at, updated_at)
      VALUES ('${sBal}', ${goiHong}, 2, 5, 'active', 'DS_C6b', '2026-10-10T10:00:00', '2026-11-04T03:00:00.000Z')`)).lastInsertRowid);
    const c6c = await ds('chu', 'ngay', '2026-11-04'), c6cCu = await ds('chu', 'thang', '2026-10-15');
    k('C6c (K4) gói tạo 10.10 chỉ bị đổi updated_at ngày 04.11 (route GET ghi giờ UTC) → vẫn "LỆCH CŨ" tháng 10, không nhảy sang ngày 04.11',
      c6cCu.cu.some((l) => l.bat_bien === 'I14' && l.ngay === '2026-10-10') && !c6c.can_xem.some((l) => l.bat_bien === 'I14'),
      `cũ T10: ${c6cCu.cu.map((l) => l.mo_ta + ' ' + l.ngay).join(' | ')} · cần xem 04.11: ${c6c.can_xem.map((l) => l.mo_ta + ' ' + l.ngay).join(' | ')}`);
    await db.run(`INSERT INTO pos_orders (code, subtotal, total, payment_method, status, payment_status, customer_package_id, created_at)
      VALUES ('DS_C6B', 0, 0, 'cash', 'completed', 'paid', ?, '2026-11-04T10:00:00')`, [goiC6]);   // đơn lấy từ gói ngày 04.11 = sự việc mới
    const c6b = await ds('chu', 'ngay', '2026-11-04'), c6bCu = await ds('chu', 'thang', '2026-10-15');
    k('C6b gói tạo 10.10 (trước mốc I14), có đơn lấy từ gói 04.11 → ở ngày 04.11 (cần xem), không thành "LỆCH CŨ" tháng 10',
      c6b.can_xem.some((l) => l.bat_bien === 'I14' && l.ngay === '2026-11-04') && !c6bCu.cu.some((l) => l.bat_bien === 'I14'),
      `${c6b.can_xem.map((l) => l.mo_ta + ' ' + l.ngay).join(' | ')} · cũ T10: ${c6bCu.cu.map((l) => l.mo_ta).join(' | ')}`);
    await db.run("DELETE FROM pos_orders WHERE code = 'DS_C6B'"); await db.run("DELETE FROM pos_customer_packages WHERE notes = 'DS_C6b'");
    // Từng nguồn "sự việc mới nhất" (K3: mỗi vế một ca + một đột biến). Đơn tạo 01.10 có lệch I6 cấy sẵn; thêm MỘT sự việc ngày 04.11.
    const dCu = await taoDon({ items: [mon(0)], payment_method: 'cash', cash_amount: 25000 });
    const maCu = await maDon(dCu);
    await db.run("UPDATE pos_orders SET created_at = '2026-10-01T10:00:00', total = total + 5 WHERE id = ?", [dCu]);
    const o0411 = async () => (await ds('chu', 'ngay', '2026-11-04')).do.some((l) => l.bat_bien === 'I6' && l.mo_ta.includes(maCu) && l.ngay === '2026-11-04');
    const chuaCo = !(await o0411());   // chưa có sự việc mới → dòng mang ngày 01.10, không ở 04.11
    for (const [ten, them, bo] of [
      ['huỷ (cancelled_at)', "UPDATE pos_orders SET cancelled_at = '2026-11-04T10:00:00' WHERE id = ?", 'UPDATE pos_orders SET cancelled_at = NULL WHERE id = ?'],
      ['nhật ký đơn', "INSERT INTO pos_order_log (order_id, loai, noi_dung, luc) VALUES (?, 'ghi_chu', 'DS_C7', '2026-11-04T10:00:00')", "DELETE FROM pos_order_log WHERE order_id = ? AND noi_dung = 'DS_C7'"],
      ['dòng điểm', "INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, reason, created_at) VALUES ('0900000007', 'earn', 0, ?, 'DS_C7', '2026-11-04T10:00:00')", "DELETE FROM pos_point_transactions WHERE order_id = ? AND reason = 'DS_C7'"],
    ]) {
      await db.run(them, [dCu]);
      const thay = await o0411();
      await db.run(bo, [dCu]);
      k(`C7 đơn tạo 01.10 lệch sẵn, thêm ${ten} ngày 04.11 → dòng lệch mang ngày 04.11 (sự việc mới nhất)`, chuaCo && thay);
    }
    await db.run('UPDATE pos_orders SET total = total - 5 WHERE id = ?', [dCu]);
    const dMua = await taoDon({ items: [mon(0)], payment_method: 'cash', cash_amount: 25000 });
    await db.run("UPDATE pos_orders SET cancelled_at = '2026-11-04T10:00:00' WHERE id = ?", [dMua]);
    await db.run(`INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, notes, created_at, updated_at)
      VALUES ('${sBal}', ${goiHong}, ?, 2, 5, 'active', 'DS_C7d', '2026-10-10T10:00:00', '2026-10-10T10:00:00')`, [dMua]);
    const c7d = await ds('chu', 'ngay', '2026-11-04');
    k('C7d gói tạo 10.10 lệch sẵn, đơn MUA gói bị huỷ 04.11 → dòng I14 mang ngày 04.11', c7d.can_xem.some((l) => l.bat_bien === 'I14' && l.ngay === '2026-11-04'),
      c7d.can_xem.map((l) => l.mo_ta + ' ' + l.ngay).join(' | '));
    await db.run("DELETE FROM pos_customer_packages WHERE notes = 'DS_C7d'"); await db.run('UPDATE pos_orders SET cancelled_at = NULL WHERE id = ?', [dMua]);
    await db.run(`INSERT INTO pos_signup_codes (code, order_id, issued_at, claimed_at, claimed_phone, diem_nhan_luc, diem_nhan_phone)
      VALUES ('DS_C7E', ${f.huy}, '2026-11-04T10:00:00', '2026-11-04T23:00:00', '0900000008', '2026-11-05T10:00:00', '0900000008')`);
    const c7e = await ds('chu', 'ngay', '2026-11-05');
    k('C7e mã nhận bill 04.11 23:00 rồi nhận điểm 05.11 trên đơn đã huỷ → dòng I1 mang ngày 05.11 (lần dùng MỚI NHẤT)',
      c7e.do.some((l) => l.bat_bien === 'I1' && /DS_C7E/.test(l.mo_ta) && l.ngay === '2026-11-05'), c7e.do.map((l) => l.mo_ta + ' ' + l.ngay).join(' | '));
    await db.run("DELETE FROM pos_signup_codes WHERE code = 'DS_C7E'");
    const ap = doiSoat.AP_DUNG_TU || {};
    const thieu = Object.keys(BAT_BIEN).filter((t) => t !== 'I7' && !Object.prototype.hasOwnProperty.call(ap, t));
    k('C3 AP_DUNG_TU có khoá cho mọi bất biến chạy (trừ I7) và D1', thieu.length === 0 && Object.prototype.hasOwnProperty.call(ap, 'D1'), `thiếu: ${thieu.join()}`);
    const xa = await goiHam('chayDoiSoat', { kieu: 'ngay', ngay: '2030-01-01' },{ ...BAT_BIEN, I99: async () => ['dòng lạ không có khoá'] });
    const la = (xa.do || []).find((l) => l.bat_bien === 'I99');
    k('C5 dòng không phân giải được ngày → ĐỎ ở kỳ bất kỳ (kỳ 2030 không có đơn nào)', !!la && !la.ngay && xa.ket_qua === 'DO', JSON.stringify(la));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] SĐT nhận ≥ 2 lần (D1); điểm đơn mua thẻ / gói (D2 = I8)');
  {
    const ins = (ma, phone, luc, cot = 'claimed') => (cot === 'claimed'
      ? db.run('INSERT INTO pos_signup_codes (code, issued_at, claimed_at, claimed_phone) VALUES (?, ?, ?, ?)', [ma, luc, luc, phone])
      : db.run('INSERT INTO pos_signup_codes (code, issued_at, diem_nhan_luc, diem_nhan_phone) VALUES (?, ?, ?, ?)', [ma, luc, luc, phone]));
    const xoa = () => db.run("DELETE FROM pos_signup_codes WHERE code LIKE 'DS_D1%'");
    await ins('DS_D1A', '0922222222', '2026-10-10T10:00:00'); await ins('DS_D1B', '0922222222', '2026-10-10T11:00:00');
    let r = await ds('chu', 'thang', '2026-10-15');
    k('D1a SĐT 2 lần `claimed_phone` trước P20c (ngày < 17.10) → vàng, không đỏ', r.cu.some((l) => l.bat_bien === 'D1' && /0922222222/.test(l.mo_ta)) && !r.do.some((l) => l.bat_bien === 'D1'), tom(r));
    await xoa();
    await ins('DS_D1A', '0922222222', '2026-11-04T10:00:00'); await ins('DS_D1B', '0922222222', '2026-11-04T11:00:00');
    r = await ds('chu', 'thang', '2026-11-04');
    k('D1b cùng SĐT, ngày sau P20c → ĐỎ', r.do.some((l) => l.bat_bien === 'D1' && /0922222222/.test(l.mo_ta)) && r.ket_qua === 'DO', tom(r));
    await xoa();
    await ins('DS_D1C', '0933333333', '2026-11-04T10:00:00', 'diem'); await ins('DS_D1D', '0933333333', '2026-11-04T11:00:00', 'diem');
    await datCai('nhandiem_chi_lan_dau', '1');
    r = await ds('chu', 'thang', '2026-11-04');
    k('D1c `diem_nhan_phone` ×2 khi cài đặt "chỉ lần đầu" bật → ĐỎ', r.do.some((l) => l.bat_bien === 'D1' && /diem_nhan_phone/.test(l.mo_ta)), tom(r));
    await datCai('nhandiem_chi_lan_dau', '0');
    r = await ds('chu', 'thang', '2026-11-04');
    k('D1d (K5) cùng dữ liệu, cài đặt cho nhận nhiều lần → CẦN XEM (vàng), không đỏ', r.can_xem.some((l) => l.bat_bien === 'D1') && !r.do.some((l) => l.bat_bien === 'D1') && r.ket_qua === 'XANH', tom(r));
    await datCai('nhandiem_chi_lan_dau', '1'); await xoa();
    // Vòng sửa 4 (chủ quán 13a): ngưỡng "≥ 2 lần" — ca NGAY DƯỚI: mỗi SĐT nhận đúng 1 lần (cả hai cột) → không dòng D1 nào (K5: luồng nhận mã thường ngày)
    await ins('DS_D1E', '0944444444', '2026-11-04T10:00:00'); await ins('DS_D1F', '0955555555', '2026-11-04T11:00:00', 'diem');
    r = await ds('chu', 'thang', '2026-11-04');
    const d1Mot = [...r.do, ...r.can_xem, ...r.cu].filter((l) => l.bat_bien === 'D1' && /0944444444|0955555555/.test(l.mo_ta));
    k('D1e (K5) SĐT nhận bill đúng 1 lần + SĐT nhận điểm đúng 1 lần → KHÔNG có dòng D1 nào, kết quả XANH', d1Mot.length === 0 && r.ket_qua === 'XANH',
      `${d1Mot.map((l) => l.mo_ta).join(' | ')} · ${tom(r)}`);
    await xoa();

    const diemThe = await so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [f.the]);
    const tongThe = await so('SELECT total FROM pos_orders WHERE id = ?', [f.the]);
    k('D2a mua thẻ: điểm = floor(total/1000), đúng tiền mua', diemThe === Math.floor(tongThe / 1000) && diemThe > 0, `${diemThe} điểm / tổng ${tongThe}`);
    await db.run("UPDATE pos_point_transactions SET points = points + 100 WHERE order_id = ? AND type = 'earn'", [f.the]);
    r = await ds('chu', 'thang', '2026-11-04');
    const l2 = r.do.find((l) => l.bat_bien === 'I8' && l.nhan === 'D2');
    k('D2a2 cấy +100 điểm trên đơn mua thẻ → ĐỎ "đúng luật là N", nhãn D2', !!l2 && new RegExp(`${diemThe + 100} điểm, đúng luật là ${diemThe}`).test(l2.mo_ta), l2 ? l2.mo_ta : tom(r));
    await db.run("UPDATE pos_point_transactions SET points = points - 100 WHERE order_id = ? AND type = 'earn'", [f.the]);
    const idLay = lay.order?.id;
    await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, reason, created_at) VALUES (?, 'earn', 5, ?, 'DS_D2b', '2026-11-04T10:00:00')", [sG, idLay]);
    r = await ds('chu', 'thang', '2026-11-04');
    k('D2b đơn lấy-từ-gói (tổng 0) được cộng 5 điểm → ĐỎ', r.do.some((l) => l.bat_bien === 'I8' && l.nhan === 'D2' && /5 điểm, đúng luật là 0/.test(l.mo_ta)), tom(r));
    await db.run("DELETE FROM pos_point_transactions WHERE reason = 'DS_D2b'");
    const maThuong = await maDon(f.tm);
    await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, reason, created_at) VALUES (?, 'earn', 4, ?, 'DS_D2e', '2026-11-04T10:00:00')", [sBal, f.tm]);
    r = await ds('chu', 'thang', '2026-11-04');
    const l2e = r.do.find((l) => l.bat_bien === 'I8' && l.mo_ta.includes(maThuong));
    k('D2e (K5) đơn bán THƯỜNG cộng sai 4 điểm → ĐỎ I8 nhưng KHÔNG mang nhãn D2', !!l2e && !l2e.nhan, l2e ? JSON.stringify(l2e) : tom(r));
    await db.run("DELETE FROM pos_point_transactions WHERE reason = 'DS_D2e'");
    k('D2c (K5) mua gói rồi lấy ngay: điểm theo tiền mua (300), không cộng thêm → XANH', diemMgd === 300 && (await ds('chu', 'thang', '2026-11-04')).ket_qua === 'XANH', `${diemMgd} điểm`);
    // P22-23 (chủ quán chốt 22.10): mua thẻ phải thu đủ — đơn thẻ còn nợ không tạo được nữa (trước: tạo được, điểm theo total).
    const sNo2 = sdtMoi();
    const soDon = () => so('SELECT COUNT(*) FROM pos_orders');
    const truocNo = await soDon();
    const theNo = await goi('POST', '/orders', { customer_name: 'Khách DS1', customer_phone: sNo2, items: [], membership_buy: { tier_id: hang.id, so_thang: 3 },
      payment_method: 'debt', debt_amount: Number(hang.card_price) });
    k('D2d mua thẻ GHI NỢ → 400 GOI_THE_CHUA_THU_DU, không thêm đơn; Đối soát vẫn XANH', theNo.status === 400 && theNo.code === 'GOI_THE_CHUA_THU_DU'
      && await soDon() === truocNo && (await ds('chu', 'thang', '2026-11-04')).ket_qua === 'XANH', moTa(theNo));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] ô két (đếm cuối ngày + để lại cho mai) — tiền mặt thật vào két = bán + nạp ví + thu nợ theo NGÀY THU − trả ra');
  datGio(2027, 1, 5);   // thứ 3 05.01.2027
  const sB = sdtMoi();
  await taoDon({ items: [mon(0)], payment_method: 'cash', cash_amount: 25000 });
  const dNo = await taoDon({ customer_phone: sB, items: [mon(2)], payment_method: 'debt', debt_amount: 50000 });
  let r0 = await ds('chu', 'ngay', '2027-01-05');
  k('E1 chưa đếm két → "chưa đếm két", kết quả XANH', r0.ket_qua === 'XANH' && r0.ket?.trang_thai === 'chua_dem' && r0.tien?.tien_mat?.rong === 25000, `${tom(r0)} · ${r0.ket?.trang_thai} · ${r0.tien?.tien_mat?.rong}`);
  const g1 = await ghiDS('chu', { loai: 'ket', ky: '2027-01-05', so_tien: 125000, de_lai: 100000 });
  r0 = await ds('chu', 'ngay', '2027-01-05');
  k('E1b ngày đầu có đếm nhưng chưa có số để lại của ngày trước → "chưa có mốc" (vàng, XANH)', g1.status === 201 && r0.ket?.trang_thai === 'chua_co_moc' && r0.ket_qua === 'XANH', `${moTa(g1)} · ${r0.ket?.trang_thai}`);
  datGio(2027, 1, 6);   // thứ 4 06.01.2027
  await taoDon({ items: [mon(1)], payment_method: 'cash', cash_amount: 20000 });
  const thu2 = await goi('POST', `/orders/${dNo}/pay-debt`, { payment_method: 'cash', amount: 50000 });
  await nap(sB, 30000);
  const dHuy = await taoDon({ items: [mon(0)], payment_method: 'cash', cash_amount: 25000 });
  await huy(dHuy);
  const goiB = await taoGoi(300000, 10);
  const mB = await muaGoi(sdtMoi(), goiB, { cash_amount: 300000 });
  await huy(mB.order?.id);
  await taoDon({ items: [mon(2)], payment_method: 'transfer', transfer_amount: 50000 });
  const e2 = await ds('chu', 'ngay', '2027-01-06');
  const tm = e2.tien?.tien_mat || {};
  k('E0 tiền mặt vào két 06.01: bán 345.000 (20.000 + 25.000 huỷ + 300.000 gói huỷ) · thu nợ 50.000 (thu ngày 06, đơn tạo ngày 05) · nạp ví 30.000 · trả ra 25.000 (huỷ đơn thường; huỷ gói KHÔNG ra) → ròng 400.000',
    thu2.status === 200 && tm.ban === 345000 && tm.thu_no === 50000 && tm.nap_vi === 30000 && tm.tra_ra === 25000 && tm.rong === 400000, JSON.stringify(tm));
  const d1Sau = await ds('chu', 'ngay', '2027-01-05');
  k('E0c ngày 05.01 sau khi đơn nợ được thu ở ngày 06: tiền mặt vẫn 25.000 (thu nợ tính ở NGÀY THU, không quay về ngày tạo đơn)',
    d1Sau.tien?.tien_mat?.rong === 25000 && d1Sau.tien?.tien_mat?.thu_no === 0, JSON.stringify(d1Sau.tien?.tien_mat));
  k('E0b sổ két 06.01 = để lại 05.01 (100.000) + 400.000 = 500.000; chưa đếm → vàng', e2.ket?.so_theo_so === 500000 && e2.ket?.trang_thai === 'chua_dem' && e2.ket_qua === 'XANH', JSON.stringify(e2.ket));
  const g2 = await ghiDS('chu', { loai: 'ket', ky: '2027-01-06', so_tien: 500000, de_lai: 150000 });
  const e3 = await ds('chu', 'ngay', '2027-01-06');
  k('E2 đếm 500.000 = sổ → chênh 0, XANH', g2.status === 201 && e3.ket?.chenh === 0 && e3.ket?.trang_thai === 'khop' && e3.ket_qua === 'XANH', `${moTa(g2)} · ${JSON.stringify(e3.ket)}`);
  await ghiDS('chu', { loai: 'ket', ky: '2027-01-06', so_tien: 500001, de_lai: 150000 });
  const e4 = await ds('chu', 'ngay', '2027-01-06');
  k('E3 đếm 500.001 (sổ 500.000) → ĐỎ đúng "+1đ" và hai số', e4.ket_qua === 'DO' && e4.do.some((l) => l.bat_bien === 'KET' && /\+1đ/.test(l.mo_ta) && /500\.001/.test(l.mo_ta) && /500\.000/.test(l.mo_ta)), tom(e4));
  const dong = await db.query("SELECT * FROM pos_doi_soat_ghi WHERE loai = 'ket' AND ky = '2027-01-06' ORDER BY id").catch(() => []);   // bảng chưa có → [] → ca ✗
  k('E4 ghi lần 2 là THÊM dòng (2 dòng), có người + giờ; màn lấy dòng mới; lịch sử có cả hai',
    dong.length === 2 && dong.every((d) => d.nguoi && d.luc) && e4.ket?.so_dem === 500001 && e4.ket?.lich_su?.length === 2, `${dong.length} dòng · ${JSON.stringify(e4.ket)}`);
  await ghiDS('chu', { loai: 'ket', ky: '2027-01-06', so_tien: 500000, de_lai: 150000 });
  const ghiSai = async (b) => (await ghiDS('chu', { loai: 'ket', ky: '2027-01-06', so_tien: 1000, de_lai: 0, ...b }));
  const sai = [['âm', { so_tien: -1 }], ['lẻ', { so_tien: 100.5 }], ['chuỗi', { so_tien: '1000' }], ['trên trần', { so_tien: 1000000001 }], ['để lại âm', { de_lai: -1 }]];
  const kqSai = await Promise.all(sai.map(async ([, b]) => (await ghiSai(b))));
  k('E5 số tiền âm / lẻ / chuỗi / trên trần 1.000.000.000 / để lại âm → 400 DOI_SOAT_SO_TIEN_SAI', kqSai.every((x) => x.status === 400 && x.code === 'DOI_SOAT_SO_TIEN_SAI'), kqSai.map(moTa).join(' ; '));
  const bien = [await ghiSai({ so_tien: 0, de_lai: 0 }), await ghiSai({ so_tien: 1000000000, de_lai: 0 })];
  k('E5b (K5) sát biên: 0 và đúng 1.000.000.000 → 201', bien.every((x) => x.status === 201), bien.map(moTa).join(' ; '));
  const deLaiLon = await ghiSai({ so_tien: 1000, de_lai: 1001 });
  k('E5c để lại lớn hơn số đếm → 400 DOI_SOAT_DE_LAI_SAI; bằng → 201', deLaiLon.status === 400 && deLaiLon.code === 'DOI_SOAT_DE_LAI_SAI' && (await ghiSai({ so_tien: 1000, de_lai: 1000 })).status === 201, moTa(deLaiLon));
  await ghiDS('chu', { loai: 'ket', ky: '2027-01-06', so_tien: 500000, de_lai: 150000 });   // trả về số khớp cho các bước sau
  const tl = await ghiDS('chu', { loai: 'ket', ky: '2027-01-07', so_tien: 1000, de_lai: 0 });
  const dang = await ghiDS('chu', { loai: 'ket', ky: '06/01/2027', so_tien: 1000, de_lai: 0 });
  k('E6 ngày tương lai / sai dạng → 400 DOI_SOAT_KY_SAI', tl.status === 400 && tl.code === 'DOI_SOAT_KY_SAI' && dang.status === 400 && dang.code === 'DOI_SOAT_KY_SAI', `${moTa(tl)} ; ${moTa(dang)}`);

  muc('[F] tuần: CK theo sổ + đã so sao kê; tháng: 4 nhóm + nhắc kiểm kê kho');
  {
    const t = await ds('chu', 'tuan', '2027-01-06');
    k('F1 tuần 04→10.01.2027: CK theo sổ = 50.000; chưa so sao kê → vàng, XANH', t.tien?.chuyen_khoan?.rong === 50000 && t.sao_ke == null && t.ket_qua === 'XANH', `${t.tien?.chuyen_khoan?.rong} · ${tom(t)}`);
    const s1 = await ghiDS('chu', { loai: 'sao_ke', ky: '2027-01-04', da_so: 1, ghi_chu: 'khớp sao kê' });
    const s2 = await ghiDS('chu', { loai: 'sao_ke', ky: '2027-01-04', da_so: 0, ghi_chu: 'bỏ đánh dấu' });
    const t2 = await ds('chu', 'tuan', '2027-01-06');
    const n = await so("SELECT COUNT(*) FROM pos_doi_soat_ghi WHERE loai = 'sao_ke' AND ky = '2027-01-04'").catch(() => NaN);
    k('F2 đánh dấu rồi bỏ đánh dấu: 2 dòng, màn lấy dòng mới nhất', s1.status === 201 && s2.status === 201 && n === 2 && t2.sao_ke?.da_so === 0 && t2.sao_ke?.ghi_chu === 'bỏ đánh dấu', `${n} · ${JSON.stringify(t2.sao_ke)}`);
    await ghiDS('chu', { loai: 'sao_ke', ky: '2027-01-04', da_so: 1, ghi_chu: 'khớp sao kê' });
    const t3 = await ds('chu', 'tuan', '2027-01-06');
    const lech = await ghiDS('chu', { loai: 'sao_ke', ky: '2027-01-06', da_so: 1 });
    k('F2b đánh dấu lại → da_so 1; `ky` sao kê không phải thứ 2 → 400 DOI_SOAT_KY_SAI', t3.sao_ke?.da_so === 1 && lech.status === 400 && lech.code === 'DOI_SOAT_KY_SAI', `${JSON.stringify(t3.sao_ke)} ; ${moTa(lech)}`);
    const loaiSai = await ghiDS('chu', { loai: 'xx', ky: '2027-01-04', da_so: 1 });
    const daSoSai = [await ghiDS('chu', { loai: 'sao_ke', ky: '2027-01-04', da_so: 2 }), await ghiDS('chu', { loai: 'sao_ke', ky: '2027-01-04', da_so: '1' })];
    k('F2c loại ghi lạ → 400 DOI_SOAT_LOAI_SAI; da_so 2 / chuỗi "1" → 400 DOI_SOAT_DA_SO_SAI (không ghi dòng nào)',
      loaiSai.status === 400 && loaiSai.code === 'DOI_SOAT_LOAI_SAI' && daSoSai.every((x) => x.status === 400 && x.code === 'DOI_SOAT_DA_SO_SAI')
        && await so("SELECT COUNT(*) FROM pos_doi_soat_ghi WHERE loai = 'sao_ke' AND ky = '2027-01-04'").catch(() => NaN) === 3,
      `${moTa(loaiSai)} ; ${daSoSai.map(moTa).join(' ; ')}`);
    const th = await ds('chu', 'thang', '2027-01-06');
    const tp = th.tien || {};
    k('F3 tháng 01.2027: tiền mặt 425.000 · CK 50.000 · ví nạp 30.000, chi 0 · điểm cộng 350 trừ 300 (P24: huỷ đơn mua gói trừ lại 300) · nhắc kiểm kê kho',
      tp.tien_mat?.rong === 425000 && tp.chuyen_khoan?.rong === 50000 && tp.vi?.nap === 30000 && tp.vi?.chi === 0 && tp.diem?.cong === 350 && tp.diem?.tru === 300
        && typeof th.nhac_kho === 'string' && /kiểm kê kho/i.test(th.nhac_kho), JSON.stringify(tp));
    // QUA-TANG-1 (D1): tổng hợp đối soát có khối gift card do MÁY CHỦ tính (một hàm giftCard.soLieu) — tháng không bán thẻ: mọi số 0, ba phép so khớp
    const gc = tp.gift_card || {};
    k('F3 (QUA-TANG-1 D1) tổng hợp tháng có khối gift_card: bán / đầu kỳ / chưa nhập 0 thẻ · 0đ; doi_chieu khop_tien, khop_vi, khop_phuong_trinh đều true',
      gc.ban?.so_the === 0 && gc.ban?.khach_tra === 0 && gc.dau_ky?.so_the === 0 && gc.chua_nhap?.vao_tk === 0
        && gc.doi_chieu?.khop_tien === true && gc.doi_chieu?.khop_vi === true && gc.doi_chieu?.khop_phuong_trinh === true, JSON.stringify(tp.gift_card));
    const idMe = Number((await db.run(`INSERT INTO pos_orders (code, subtotal, total, payment_method, balance_amount, parent_balance_amount, status, payment_status, created_at)
      VALUES ('DS_F3B', 9000, 9000, 'balance', 2000, 7000, 'completed', 'paid', '2027-01-20T10:00:00')`)).lastInsertRowid);
    const f3b = await ds('chu', 'thang', '2027-01-06');
    k('F3b đơn trả 2.000 ví khách + 7.000 ví mẹ → ví chi tháng 01.2027 = 9.000 (gồm phần ví mẹ)', f3b.tien?.vi?.chi === 9000, JSON.stringify(f3b.tien?.vi));
    await db.run('DELETE FROM pos_orders WHERE id = ?', [idMe]);
    await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_at) VALUES ('0900000006', 'redeem', -3, 'DS_F3C', '2027-01-20T10:00:00')");
    const f3c = await ds('chu', 'thang', '2027-01-06');
    k('F3c dòng đổi điểm −3 trong tháng 01.2027 → điểm trừ 303 (300 huỷ gói + 3; cộng giữ 350)', f3c.tien?.diem?.tru === 303 && f3c.tien?.diem?.cong === 350, JSON.stringify(f3c.tien?.diem));
    await db.run("DELETE FROM pos_point_transactions WHERE reason = 'DS_F3C'");
    const idHuyVi = Number((await db.run(`INSERT INTO pos_orders (code, subtotal, total, payment_method, balance_amount, status, payment_status, created_at)
      VALUES ('DS_F3D', 4000, 4000, 'balance', 4000, 'cancelled', 'paid', '2027-01-20T10:00:00')`)).lastInsertRowid);
    const f3d = await ds('chu', 'thang', '2027-01-06');
    k('F3d đơn trả ví 4.000 đã HUỶ trong tháng → ví chi chỉ tính đơn completed: chi 0', f3d.tien?.vi?.chi === 0, JSON.stringify(f3d.tien?.vi));
    await db.run('DELETE FROM pos_orders WHERE id = ?', [idHuyVi]);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[DEN] đền TIỀN cho khách lẻ không SĐT: quán không làm (chủ quán chốt 19.10, câu 10 = C) → CẦN XEM, két không tính');
  {
    const ketTruoc = (await ds('chu', 'ngay', '2027-01-07')).tien?.tien_mat;
    const dLe = await taoDon({ items: [mon(0)], payment_method: 'cash', cash_amount: 25000 });
    const dCo = await taoDon({ customer_phone: sdtMoi(), items: [mon(0)], payment_method: 'cash', cash_amount: 25000 });
    const den = (id) => goi('POST', '/damages', { order_id: id, product_code: sp[0].code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 10000 });
    const [rLe, rCo] = [await den(dLe), await den(dCo)];
    // created_at = datetime('now') của SQLite (UTC, giờ THẬT — không theo đồng hồ giả) → đặt 17:30 UTC 06.01 = 00:30 giờ VN 07.01
    await db.run("UPDATE pos_damage_logs SET created_at = '2027-01-06 17:30:00' WHERE order_id IN (?, ?)", [dLe, dCo]);
    const maLe = await maDon(dLe), maCo = await maDon(dCo);
    const n7 = await ds('chu', 'ngay', '2027-01-07'), n6 = await ds('chu', 'ngay', '2027-01-06');
    const thay = (r, ma) => [...r.do, ...r.can_xem, ...r.cu].filter((l) => l.mo_ta.includes(ma));
    k('DEN1 đền 10.000 cho đơn KHÔNG SĐT (route thật) → CẦN XEM ở ngày 07.01 (00:30 giờ VN), có số tiền; không đỏ, kết quả XANH',
      rLe.status === 200 && n7.can_xem.some((l) => l.bat_bien === 'DEN' && l.mo_ta.includes(maLe) && /10\.000/.test(l.mo_ta) && l.ngay === '2027-01-07')
        && !n7.do.some((l) => l.bat_bien === 'DEN') && n7.ket_qua === 'XANH', `${moTa(rLe)} · ${tom(n7)} · cần xem: ${n7.can_xem.map((l) => l.mo_ta + ' ' + l.ngay).join(' | ')}`);
    k('DEN2 cùng khoản đền KHÔNG hiện ở ngày 06.01 (cột ghi giờ UTC phải đổi sang giờ VN)', thay(n6, maLe).length === 0, thay(n6, maLe).map((l) => l.mo_ta).join(' | '));
    k('DEN3 (K5) đền cho đơn CÓ SĐT (tiền vào ví khách) → không có dòng nào', rCo.status === 200 && thay(n7, maCo).length === 0 && thay(n6, maCo).length === 0,
      `${moTa(rCo)} · ${[...thay(n7, maCo), ...thay(n6, maCo)].map((l) => l.mo_ta).join(' | ')}`);
    k('DEN4 tiền mặt vào két 07.01 không tính khoản đền (trước = sau)', !!ketTruoc && JSON.stringify(n7.tien?.tien_mat) === JSON.stringify(ketTruoc),
      `${JSON.stringify(ketTruoc)} → ${JSON.stringify(n7.tien?.tien_mat)}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E·2] két: mốc = ngày CÓ ghi GẦN NHẤT trước ngày xem, dòng MỚI NHẤT của ngày đó; trả ra theo NGÀY HUỶ');
  {
    datGio(2027, 1, 9);   // thứ 7 09.01.2027
    const k1 = await ghiDS('chu', { loai: 'ket', ky: '2027-01-08', so_tien: 200000, de_lai: 50000 });
    const k2 = await ghiDS('chu', { loai: 'ket', ky: '2027-01-08', so_tien: 200000, de_lai: 80000 });
    const dHuy2 = await taoDon({ items: [mon(0)], payment_method: 'cash', cash_amount: 25000 });   // tạo 09.01, huỷ 10.01
    const dNoCk = await taoDon({ customer_phone: sdtMoi(), items: [mon(2)], payment_method: 'debt', debt_amount: 50000 });   // nợ 09.01, thu CK 10.01
    const k9 = await ds('chu', 'ngay', '2027-01-09');
    k('E7 sổ két 09.01: mốc = 08.01 (ngày ghi gần nhất, không phải 05.01 / 06.01), để lại = 80.000 (dòng MỚI NHẤT, không phải 50.000) + tiền mặt 25.000',
      k1.status === 201 && k2.status === 201 && k9.ket?.moc?.ky === '2027-01-08' && k9.ket?.moc?.de_lai === 80000 && k9.ket?.so_theo_so === 105000,
      JSON.stringify(k9.ket?.moc) + ' · ' + k9.ket?.so_theo_so);
    datGio(2027, 1, 10);   // CN 10.01.2027
    const h2 = await huy(dHuy2);
    const chanCk = await goi('POST', `/orders/${dNoCk}/pay-debt`, { payment_method: 'transfer', amount: 50000 });
    // Dữ liệu CŨ: đã thu CK 20.000 ngày 10.01 trước TIEN-KHOA-2 (pay-debt cũ ghi cột + nhật ký 'thu') — dựng thẳng như dòng sổ cũ.
    await db.run("UPDATE pos_orders SET transfer_amount = COALESCE(transfer_amount, 0) + 20000, debt_amount = debt_amount - 20000, payment_status = 'partial' WHERE id = ?", [dNoCk]);
    await db.run(`INSERT INTO pos_order_log (order_id, loai, noi_dung, chi_tiet, nguoi, luc) VALUES (?, 'thu', 'Thu Chuyển khoản 20.000đ (dữ liệu cũ)',
      '{"cach":"transfer","so_tien":20000,"con_no":30000}', 'chu', '2027-01-10T09:00:00')`, [dNoCk]);
    const thuCk = await goi('POST', `/orders/${dNoCk}/pay-debt`, { payment_method: 'cash', amount: 30000 });
    const n9 = await ds('chu', 'ngay', '2027-01-09'), n10 = await ds('chu', 'ngay', '2027-01-10');
    k('E8 đơn tạo 09.01, huỷ 10.01: "trả ra" 25.000 nằm ở ngày HUỶ 10.01, ngày 09.01 bán 25.000 trả ra 0',
      h2.status === 200 && n9.tien?.tien_mat?.ban === 25000 && n9.tien?.tien_mat?.tra_ra === 0 && n10.tien?.tien_mat?.tra_ra === 25000,
      `${moTa(h2)} · 09: ${JSON.stringify(n9.tien?.tien_mat)} · 10: ${JSON.stringify(n10.tien?.tien_mat)}`);
    k('E10 nợ 09.01: thu CK → 400 THU_NO_CK_PHAI_QR (TIEN-KHOA-2); 10.01 CK cũ 20.000 + tiền mặt 30.000 → CK thu nợ 20.000, tiền mặt thu nợ 30.000, CK bán 09.01 = 0',
      chanCk.status === 400 && chanCk.code === 'THU_NO_CK_PHAI_QR' && thuCk.status === 200 && n10.tien?.tien_mat?.thu_no === 30000
        && n10.tien?.chuyen_khoan?.thu_no === 20000 && n9.tien?.chuyen_khoan?.ban === 0,
      `${moTa(chanCk)} / ${moTa(thuCk)} · 10 CK ${JSON.stringify(n10.tien?.chuyen_khoan)} · 10 TM ${JSON.stringify(n10.tien?.tien_mat)} · 09 CK ${JSON.stringify(n9.tien?.chuyen_khoan)}`);
    datGio(2027, 1, 12);   // thứ 3 12.01.2027
    const kT2 = await ghiDS('chu', { loai: 'ket', ky: '2027-01-11', so_tien: 100000, de_lai: 70000 });
    const sT2 = await ghiDS('chu', { loai: 'sao_ke', ky: '2027-01-11', da_so: 1 });   // cùng ky, ghi SAU (id lớn hơn)
    const k12 = await ds('chu', 'ngay', '2027-01-12');
    k('E11 két thứ 2 11.01 rồi sao kê tuần cùng ngày 11.01 ghi sau → mốc két 12.01 vẫn là 11.01, để lại 70.000 (dòng mới nhất của LOẠI két)',
      kT2.status === 201 && sT2.status === 201 && k12.ket?.moc?.ky === '2027-01-11' && k12.ket?.moc?.de_lai === 70000, JSON.stringify(k12.ket?.moc));
    // Vòng sửa 4 (chủ quán 13a): ngày thứ 2 có CẢ dòng két lẫn dòng sao kê — xem lại CHÍNH ngày đó, và tuần sau khi két ghi lại
    const k11 = await ds('chu', 'ngay', '2027-01-11');
    k('E12 xem chính ngày thứ 2 11.01 (sao kê ghi SAU két): két lấy dòng KÉT — đếm 100.000, lịch sử 1 dòng, không "đếm 0đ"',
      k11.ket?.so_dem === 100000 && k11.ket?.lich_su?.length === 1 && !k11.do.some((l) => l.bat_bien === 'KET' && /đếm 0đ/.test(l.mo_ta)),
      JSON.stringify({ so_dem: k11.ket?.so_dem, lich_su: k11.ket?.lich_su?.length, do: k11.do.filter((l) => l.bat_bien === 'KET').map((l) => l.mo_ta) }));
    const kT2b = await ghiDS('chu', { loai: 'ket', ky: '2027-01-11', so_tien: 100000, de_lai: 70000 });   // két ghi LẠI sau sao kê
    const t11 = await ds('chu', 'tuan', '2027-01-11');
    k('E13 két 11.01 ghi lại SAU sao kê → ô sao kê tuần 11→17.01 vẫn lấy dòng SAO KÊ (đã so = 1), không phải dòng két',
      kT2b.status === 201 && t11.sao_ke?.loai === 'sao_ke' && t11.sao_ke?.da_so === 1, JSON.stringify(t11.sao_ke));
    // Vòng sửa 4: huỷ đơn THẺ hội viên trả tiền mặt — dòng thẻ product_id = −1.000.000 − tier.id (không phải dòng gói) → tiền trả tận tay
    // HUY-1 (chủ quán 05.11): khách CÓ SĐT → huỷ hoàn toàn bộ vào tài khoản khách → két KHÔNG trả ra; Đối soát có dòng "hoàn vào tài khoản"
    const sdtThe = sdtMoi();
    const dThe = await taoDon({ customer_phone: sdtThe, items: [], membership_buy: { tier_id: hang.id, so_thang: 3 }, payment_method: 'cash', cash_amount: Number(hang.card_price) });
    const hThe = await huy(dThe);
    const n12 = await ds('chu', 'ngay', '2027-01-12');
    const viThe = Number((await db.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [sdtThe]))?.balance || 0);
    k(`E14 khách có SĐT mua thẻ ${Number(hang.card_price).toLocaleString('vi-VN')} tiền mặt rồi huỷ cùng ngày 12.01 → ví khách + giá thẻ, két "trả ra" 0, ròng = giá thẻ`,
      hThe.status === 200 && n12.tien?.tien_mat?.ban === Number(hang.card_price) && n12.tien?.tien_mat?.tra_ra === 0 && n12.tien?.tien_mat?.rong === Number(hang.card_price)
      && viThe === Number(hang.card_price) && n12.tien?.huy_don?.hoan_tai_khoan === Number(hang.card_price),
      `${moTa(hThe)} · ${JSON.stringify(n12.tien?.tien_mat)} · ví ${viThe} · ${JSON.stringify(n12.tien?.huy_don)}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] quyền view_reports: máy chủ kiểm; màn ẩn nút');
  {
    const lay1 = (ai) => ds(ai, 'ngay', '2027-01-06');
    const [gNv, gQl, gKhong, gChu] = [await lay1('staff'), await lay1('manager'), await lay1(null), await lay1('chu')];
    k('G1 nhân viên GET → 403', gNv.status === 403, moTa(gNv));
    const soSaoKe = () => so("SELECT COUNT(*) FROM pos_doi_soat_ghi WHERE loai = 'sao_ke'").catch(() => NaN);
    const truocNv = await soSaoKe();
    const pNv = await ghiDS('staff', { loai: 'sao_ke', ky: '2027-01-04', da_so: 1 });
    k('G1b nhân viên POST → 403 (và không ghi gì)', pNv.status === 403 && truocNv > 0 && await soSaoKe() === truocNv, moTa(pNv));
    const pQl = await ghiDS('manager', { loai: 'sao_ke', ky: '2027-01-04', da_so: 1 });
    k('G2 quản lý (có view_reports) GET 200, POST 201', gQl.status === 200 && pQl.status === 201, `${moTa(gQl)} ; ${moTa(pQl)}`);
    k('G3 không token → 401 (GET và POST)', gKhong.status === 401 && (await ghiDS(null, { loai: 'sao_ke', ky: '2027-01-04', da_so: 1 })).status === 401, moTa(gKhong));
    k('G4 chủ GET → 200', gChu.status === 200, moTa(gChu));
    const man = doc(path.join(GOC, 'client', 'src', 'components', 'DoiSoat.jsx'));
    const trang = doc(path.join(GOC, 'client', 'src', 'pages', 'Reports.jsx'));
    k("G5 màn: DoiSoat.jsx ẩn nút ghi theo hasPermission('view_reports') và Reports.jsx dựng <DoiSoat", /hasPermission\('view_reports'\)/.test(man) && /<DoiSoat\b/.test(trang));
    const bi = await ds('chu', 'xx', '2027-01-06');
    k('G6 kiểu kỳ sai → 400 DOI_SOAT_KIEU_SAI', bi.status === 400 && bi.code === 'DOI_SOAT_KIEU_SAI', moTa(bi));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Z] cuối bài: mọi lệch cấy đã hoàn → XANH ở dữ liệu sạch; hiệu năng ba kỳ trên dữ liệu nhiều');
  datGio(2026, 11, 4);
  {
    const z = await ds('chu', 'thang', '2026-11-04');
    k('Z1 sau mọi cấy + hoàn, tháng 11 → XANH', z.ket_qua === 'XANH', tom(z));
    // N đơn KÈM dòng điểm, ví, mã bill, món — các cột order_id không có chỉ mục (I8, I15, I19): chi phí gần tích N × M, không tuyến tính.
    const iN = process.argv.indexOf('--h-n');   // đo tay cỡ lớn hơn: --h-n 20000 (mặc định 3000 cho npm test)
    const N = iN > 0 ? Number(process.argv[iN + 1]) : 3000;
    const bangDon = [];
    for (let i = 0; i < N; i++) bangDon.push(`('DSHN${i}', '09${String(40000000 + i)}', 25000, 25000, 'cash', 25000, 'completed', 'paid', '2026-11-${String(1 + (i % 28)).padStart(2, '0')}T10:00:00')`);
    for (let i = 0; i < N; i += 500) {
      await db.run(`INSERT INTO pos_orders (code, customer_phone, subtotal, total, payment_method, cash_amount, status, payment_status, created_at) VALUES ${bangDon.slice(i, i + 500).join(',')}`);
    }
    const dau = await so("SELECT MIN(id) FROM pos_orders WHERE code = 'DSHN0'");
    for (let i = 0; i < N; i += 500) {
      const id = (j) => dau + j;
      const hang = (fn, n) => Array.from({ length: Math.min(500, N - i) }, (_, j) => fn(id(i + j), i + j)).join(',');
      await db.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, created_at) VALUES ${hang((d, j) => `('09${40000000 + j}', 'earn', 25, ${d}, '2026-11-02T10:00:00')`)}`);
      await db.run(`INSERT INTO pos_balance_transactions (customer_phone, type, amount, order_id, created_at) VALUES ${hang((d, j) => `('09${40000000 + j}', 'topup', 0, ${d}, '2026-11-02T10:00:00')`)}`);
      await db.run(`INSERT INTO pos_order_items (order_id, product_id, quantity, unit_price, total_price) VALUES ${hang((d) => `(${d}, ${sp[0].id}, 1, 25000, 25000)`)}`);
      await db.run(`INSERT INTO pos_signup_codes (code, order_id, issued_at) VALUES ${hang((d, j) => `('DSHM${j}', ${d}, '2026-11-02T10:00:00')`)}`);
    }
    ghi.bat = true; ghi.sql = []; ghi.dong = 0;
    const t0 = process.hrtime.bigint();
    const lon = await ds('chu', 'thang', '2026-11-04');
    const giay = Number(process.hrtime.bigint() - t0) / 1e9;
    ghi.bat = false;
    logGoc(`      H1: ${N} đơn kèm điểm / ví / mã bill / món → ${giay.toFixed(2)} s · ${ghi.sql.length} câu SQL · ${ghi.dong} dòng trả về (Turso thật còn cộng trễ mạng mỗi câu — CHƯA KIỂM)`);
    k('H1 tháng trên dữ liệu nhiều: trả lời 200 trong < 10 s (kho cục bộ = cận dưới)', lon.status === 200 && giay < 10, `${moTa(lon)} · ${giay.toFixed(2)} s`);
    // Đường đắt: mỗi dòng lệch phải gắn ngày. Dữ liệu cũ nhiều lệch không được làm số câu SQL tăng theo số dòng (Turso: mỗi câu một lượt mạng).
    const sach = ghi.sql.length;
    await db.run('UPDATE pos_point_transactions SET points = 26 WHERE order_id >= ?', [dau]);   // mọi đơn của H1 thành lệch I8
    ghi.bat = true; ghi.sql = []; ghi.dong = 0;
    const t1 = process.hrtime.bigint();
    const lech = await ds('chu', 'thang', '2026-11-04');
    const giay2 = Number(process.hrtime.bigint() - t1) / 1e9;
    ghi.bat = false;
    // Trần TUYỆT ĐỐI (không tính từ lượt sạch — lượt sạch lỡ có lệch thì trần nới theo, K3): ~40 câu nền + lô 400 khoá tra ngày + lô 400 nhãn D2.
    // Nền 50 → 52 (chat bàn 45, 04.12): DOI-DIEM-1 và VI-QUA-1 mỗi việc thêm 1 câu CỐ ĐỊNH vào đối soát (lượt sạch 57 → 59) — ghép hai việc ra 68 > 66;
    // không phải câu theo dòng (cùng 3000 dòng, mỗi nhánh riêng vẫn 66).
    // Nền 52 → 53 (QUA-TANG-1, 05.12): tongHop thêm 1 câu CỐ ĐỊNH (giftCard.soLieu — đối soát gift card, D1); vẫn không câu theo dòng.
    // Nền 53 → 54 (VOUCHER-3 I20, 11.12): bất biến I20 là 1 câu SELECT CỐ ĐỊNH (lượt sạch 60 → 61, lệch 69 → 70); không câu theo dòng.
    // Nền 54 → 57 (LAM-TRON-1 I21 + đọc hạn nhận tiền thừa: 2 câu CỐ ĐỊNH; KENH-1b I22: 1 câu CỐ ĐỊNH — 17.12, chat ghép): không câu theo dòng.
    // Nền 57 → 58 (KHOIPHUC-1b, chủ quán Q1 b, 19.12): SO (số hoá đơn trống) vào danh sách phép chung — 1 câu CỐ ĐỊNH ở mọi kỳ; không câu theo dòng.
    // Nền 58 → 60 (CT-1b I23, 23.12): bất biến I23 = 2 câu SELECT CỐ ĐỊNH (soát đơn chương trình + dòng sổ mồ côi) — đo: gốc sạch 65 / lệch 74, vá sạch 67 / lệch 76
    // (cùng 3000 dòng, tăng đúng 2 ở cả hai lượt); thẻ Đối soát chương trình là câu con trong câu tổng hợp có sẵn, không thêm câu.
    const tran = 60 + 2 * Math.ceil(N / 400);
    logGoc(`      H2: ${N} dòng lệch I8 → ${giay2.toFixed(2)} s · ${ghi.sql.length} câu SQL (sạch ${sach}, trần ${tran})`);
    k(`H2 cùng dữ liệu, ${N} dòng lệch I8: 200 trong < 10 s, đủ ${N} dòng đỏ, số câu SQL ≤ ${tran} (không một câu mỗi dòng)`,
      lech.status === 200 && giay2 < 10 && lech.so_luong?.do >= N && ghi.sql.length <= tran, `${moTa(lech)} · ${giay2.toFixed(2)} s · ${ghi.sql.length} câu · ${lech.so_luong?.do} đỏ`);
    // KHOIPHUC-1b: câu nền thêm ở trên là ĐÚNG câu SO — kỳ tháng (trước chỉ kỳ ngày) đọc số hoá đơn trống, đúng một lần
    const cauSo = ghi.sql.filter((s) => /FROM pos_so_hoa_don WHERE phien_id IS NULL AND order_id IS NULL/.test(s)).length;
    k('H2b kỳ tháng đọc số hoá đơn trống (SO) đúng một câu — một danh sách phép cho mọi kỳ (chủ quán Q1 b)', cauSo === 1, `${cauSo} câu`);
    await db.run('UPDATE pos_point_transactions SET points = 25 WHERE order_id >= ?', [dau]);
  }

  // H3 (VI-QUA-1, chat bàn 45 04.12): sổ sách tách ngăn quà chào mừng — giữ hộ = tiền nạp + thưởng nạp + quà; doanh thu thật = bán − thưởng − quà đã dùng.
  // Gốc chưa có ngăn quà → hai trường quà không có → ĐỎ.
  {
    const ss = await require(path.join(MAY_CHU, 'utils', 'doiSoat.js')).soSach('2026-10-01', '2026-11-30');
    const g = ss.giu_ho || {}, b = ss.ban_hang || {};
    k('H3 sổ sách có ngăn quà chào mừng: giu_ho.tong = tien_nap + thuong_nap + qua_chao_mung; doanh_thu_that = tong_ban − thuong_nap_da_dung − qua_chao_mung_da_dung',
      Number.isInteger(g.qua_chao_mung) && Number.isInteger(b.qua_chao_mung_da_dung) && g.tong === g.tien_nap + g.thuong_nap + g.qua_chao_mung
      && b.doanh_thu_that === b.tong_ban - b.thuong_nap_da_dung - b.qua_chao_mung_da_dung, JSON.stringify({ g, b }));
  }

  sv.close();
  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n✖ Bài thử sập: ${e.stack || e.message}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
