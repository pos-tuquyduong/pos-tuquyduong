#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ LAM-TRON-1b — khách vãng lai nhập mã 8 chữ số in trên bill vào App (POST /api/kh/nhap-ma-bill): nhận CÙNG LÚC điểm của đơn × hệ số
 *  (Cài đặt › Nhân điểm từ mã bill) + tiền thừa làm tròn (501–999đ, trạng thái `cho`) vào ví. Hạn 24 giờ kể từ lúc in. Một mã một lần.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có utils/maBill.js, cửa nhap-ma-bill, cột nhap_luc / nhap_phone / nhap_kq, bước 095). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_LAMTRON1b.js [--may-chu <thư mục server>]
 *  Khuôn thu_LAMTRON1.js (máy chủ thật, libsql trên kho TẠM, SX giả) + thu_DONGY2.js (/api/kh, token khách). ĐỒNG HỒ GIẢ (Date đứng yên, chỉnh tay)
 *  để thử đúng giây hết hạn và số giây chờ 429. Mọi số mong đợi viết TAY (42.501 → +499 chờ, 42 điểm × 2 = 84 …) — không chép công thức (K3).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

// ── Đồng hồ giả: `new Date()` / `Date.now()` trả `dongHo` (đứng yên). getNow (helpers.js) đọc `new Date()` → giờ VN theo đồng hồ này.
const DateGoc = Date;
let dongHo = DateGoc.UTC(2026, 11, 17, 3, 5, 30);   // = 2026-12-17T10:05:30 giờ VN
global.Date = class extends DateGoc { constructor(...a) { if (a.length) super(...a); else super(dongHo); } static now() { return dongHo; } };
const datGio = (vn) => { dongHo = DateGoc.parse(vn + 'Z') - 7 * 3600e3; };

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_lamtron1b_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(8).toString('hex');
const KHOA_NV = 'thu_lamtron1b_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_lamtron1b_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const khong = (...ten) => ten.forEach((t) => k(`${t} (không có hàm / đơn để soi)`, false));
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const PIN = '4826';
const nap = async (p) => { try { return await import(pathToFileURL(p).href); } catch (e) { return { loiNap: e.message }; } };
const napCjs = (p) => { try { return require(p); } catch (e) { return { loiNap: e.message }; } };
const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
const docTep = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };

async function main() {
  // ── [A] utils/maBill.js — MỘT chỗ cho luật mã ──
  muc('[A] maBill.js — mã 8 chữ số ngẫu nhiên an toàn, chuẩn hoá, dạng mã, hạn');
  const MB = napCjs(path.join(MAY_CHU, 'utils', 'maBill.js'));
  if (typeof MB.sinhMaBill === 'function') {
    k('A1 MA_BILL = { do_dai: 8, nhom: [4, 4] }', J(MB.MA_BILL) === J({ do_dai: 8, nhom: [4, 4] }), J(MB.MA_BILL));
    const ds = Array.from({ length: 300 }, () => MB.sinhMaBill());
    k('A2 300 mã sinh ra đều đúng 8 chữ số (đệm 0 đầu)', ds.every((m) => /^\d{8}$/.test(m)), ds.find((m) => !/^\d{8}$/.test(m)));
    const nguon = docTep(path.join(MAY_CHU, 'utils', 'maBill.js'));
    k('A3 sinh bằng crypto.randomInt, không Math.random', /crypto\.randomInt\(/.test(nguon) && !/Math\.random/.test(nguon));
    const chuan = ['4821-7730', ' 4821 7730 ', '4821 - 7730', 'abc234'].map((s) => MB.chuanMa(s));
    k('A4 chuanMa bỏ dấu cách / gạch, chữ hoa', J(chuan) === J(['48217730', '48217730', '48217730', 'ABC234']), J(chuan));
    const dang = ['48217730', '00000001', 'ABC234', 'HJKMNP', '1234567', '123456789', 'ABCDEFGH', 'ABCDE1', 'ABCDIO', ''].map((s) => MB.dangMa(s));
    k('A5 dangMa: 8 số MỚI, 6 ký tự bảng cũ (không I O L 0 1) — 7 / 9 số, 8 chữ, ký tự lạ, rỗng → sai',
      J(dang) === J([true, true, true, true, false, false, false, false, false, false]), J(dang));
    k('A6 hetHanMa("2026-12-17T10:05:30", 24) = "2026-12-18T10:05:30" (cả dạng cũ có dấu cách)', MB.hetHanMa('2026-12-17T10:05:30', 24) === '2026-12-18T10:05:30'
      && MB.hetHanMa('2026-12-17 10:05:30', 24) === '2026-12-18T10:05:30', J([MB.hetHanMa('2026-12-17T10:05:30', 24), MB.hetHanMa('2026-12-17 10:05:30', 24)]));
    const han = ['2026-12-18T10:05:29', '2026-12-18T10:05:30', '2026-12-18T10:05:31'].map((b) => MB.conHanMa('2026-12-17T10:05:30', 24, b));
    k('A7 conHanMa: 23:59:59 còn, đúng 24:00:00 còn, 24:00:01 hết', J(han) === J([true, true, false]), J(han));
    // ghiMaBill(q) — q giả: mã trùng với N mã đầu tiên nhìn thấy
    const qGia = (n, chiGiam = false) => {
      const thay = new Set(), cau = [], ghi = [];
      return { cau, ghi, queryOne: async (sql, a) => { cau.push(sql); thay.add(a[0]); return (!chiGiam || /pos_discount_codes/.test(sql)) && thay.size <= n ? { id: 1 } : null; },
        run: async (sql, a) => { ghi.push(a); return { changes: 1 }; }, thay };
    };
    if (typeof MB.ghiMaBill === 'function') {
      const q4 = qGia(4), m4 = await MB.ghiMaBill(q4, 7, null, '2026-12-17T10:05:30');
      const q5 = qGia(5), m5 = await MB.ghiMaBill(q5, 7, null, '2026-12-17T10:05:30');
      k('A8 ghiMaBill: trùng 4 lần → lần 5 ghi (mã thứ 5); trùng 5 lần → null, không ghi', /^\d{8}$/.test(m4 || '') && q4.ghi.length === 1 && q4.thay.size === 5
        && m5 === null && q5.ghi.length === 0, J([m4, q4.ghi.length, q4.thay.size, m5, q5.ghi.length]));
      const qG = qGia(1, true), mG = await MB.ghiMaBill(qG, 7, null, '2026-12-17T10:05:30');
      k('A9 ghiMaBill kiểm trùng cả mã giảm giá (pos_discount_codes): trùng mã giảm lần 1 → ghi mã thứ 2', /^\d{8}$/.test(mG || '') && qG.thay.size === 2 && qG.ghi.length === 1,
        J([mG, qG.thay.size, qG.cau.filter((c) => /discount/.test(c)).length]));
    } else khong('A8', 'A9');
  } else khong('A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9');

  // ── Dựng máy chủ thật trên kho tạm ──
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };
  // Đua THẬT, tất định (khuôn thu_P20.js): Promise.all trên kho cục bộ chạy tuần tự — người sau luôn bị phép ĐỌC chặn, không bao giờ tới câu ghi.
  // Móc chạy MỘT lần ngay trước beginTransaction kế tiếp rồi tự gỡ: người thứ hai làm TRỌN yêu cầu sau khi người thứ nhất đã đọc xong, trước khi nó ghi.
  // Gắn TRƯỚC khi nạp route (kh/nhapMaBill.js, orders.js lấy beginTransaction lúc nạp).
  let mocTruocTx = null;
  const txGoc = db.beginTransaction;
  db.beginTransaction = async (...thamSo) => {
    const moc = mocTruocTx; mocTruocTx = null;
    if (moc) await moc();
    return txGoc(...thamSo);
  };
  /** Chen `chen()` vào giữa đọc và ghi của `chinh()` → [kq chinh, kq chen] (kq chen null = móc không chạy → ca đỏ). */
  const chenGiua = async (chinh, chen) => {
    let rChen = null;
    mocTruocTx = async () => { rChen = await chen(); };
    try { return [await chinh(), rChen]; } finally { mocTruocTx = null; }
  };
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  for (const [u, f] of [['orders', 'orders'], ['wallets', 'wallets'], ['hoa-don', 'hoaDon'], ['signup-codes', 'signup-codes']]) app.use('/api/pos/' + u, require(R(f + '.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number((await mot(sql, a))?.n ?? 0);
  const tk = {};
  const kyNv = (id) => jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '30d' });
  tk.owner = kyNv((await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id);
  for (const v of ['manager', 'staff']) {
    tk[v] = kyNv(Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['lt1b_' + v, 'lt1b_' + v, v])).lastInsertRowid));
  }
  await db.run(`INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', ?)`, [await bcrypt.hash(PIN, 4), getNow()]);
  let soIp = 0;
  const ipMoi = () => `10.9.${(++soIp >> 8) & 255}.${soIp & 255}`;
  const goi = async (method, url, body, the, ip) => {
    imLang();
    try {
      const h = { 'Content-Type': 'application/json', 'X-Forwarded-For': ip || ipMoi() };
      if (the) h.Authorization = 'Bearer ' + the;
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined, headers: h });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const datCai = async (o) => { for (const [key, v] of Object.entries(o)) await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, v]); };
  await datCai({ loyalty_enabled: 'true', loyalty_earn_per_amount: '1000', flash_enabled: 'false', thanh_toan_payos_bat_buoc: '0', nhandiem_enabled: '1',
    nhandiem_he_so: '2', nhandiem_han_gio: '24', nhandiem_chi_lan_dau: '1', dong_y_bat_buoc: '0', invoice_kh_url: 'https://tuquyduong.com/tai?ma={ma}' });
  const sp = await mot('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  const mon = () => [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }];
  let soSdt = 0;
  /** Khách có tài khoản: hồ sơ quầy + token App. */
  const khach = async () => {
    const sdt = '0938' + String(100000 + (++soSdt));
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  /** Bán một ly giá g tiền mặt (POST /orders), khách đưa 50.000. sdt → đơn có tài khoản. → { r, order, ma }. */
  const ban = async (g, sdt) => {
    await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, sp.id]);
    const r = await goi('POST', '/pos/orders', { customer_name: 'Khách 1b', ...(sdt ? { customer_phone: sdt } : {}), items: mon(), payment_method: 'cash', cash_amount: g,
      cash_received: 50000 }, tk.staff);
    const id = r.order?.id;
    return { r, id, order: id ? await mot('SELECT * FROM pos_orders WHERE id = ?', [id]) : null, ma: id ? (await mot('SELECT code FROM pos_signup_codes WHERE order_id = ?', [id]))?.code : null };
  };
  const soDu = async (sdt) => Number((await mot('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]))?.balance || 0);
  const diem = (sdt) => so('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [sdt]);
  const tt = async (id) => (await mot('SELECT tien_le_trang_thai AS t FROM pos_orders WHERE id = ?', [id]))?.t;
  const nhap = (kh, ma, ip) => goi('POST', '/kh/nhap-ma-bill', { ma }, kh?.tk, ip);
  const dongMa = (ma) => mot('SELECT * FROM pos_signup_codes WHERE code = ?', [ma]);
  const soHd = (o) => String(o?.code || '').split('-').pop();

  // ── [B] Bán + bill — lúc in 2026-12-17T10:05:30 ──
  muc('[B] Bán: mọi mã mới 8 chữ số; bill + POST /orders báo giờ hết hạn; QR không mang mã');
  const tamMuoi = [];
  for (let i = 0; i < 10; i++) {
    const kA = await khach();
    tamMuoi.push(await ban(42501), await ban(42000), await ban(42501, kA.sdt));
  }
  const dsMa = tamMuoi.map((b) => b.ma);
  k('B1 30 đơn (vãng lai có / không tiền thừa, có tài khoản) → 30 mã, đều ^\\d{8}$, không trùng', dsMa.length === 30 && dsMa.every((m) => /^\d{8}$/.test(m || ''))
    && new Set(dsMa).size === 30, J(dsMa.slice(0, 4)));
  const v = await ban(42501);
  k('B2 đơn vãng lai 42.501 → +499 chờ nhận, mã trong lời POST /orders = mã đã ghi', v.order?.lam_tron === 499 && v.order?.tien_le_trang_thai === 'cho'
    && v.r.order?.signup_code === v.ma, J([v.order?.lam_tron, v.order?.tien_le_trang_thai, v.r.order?.signup_code, v.ma]));
  k('B3 POST /orders: ma_bill_het_han "2026-12-18T10:05:30"; signup_nhan "MÃ NHẬN ĐIỂM"; câu "Nhập mã trong App trước 10:05 18/12 · Tiền thừa +499đ"',
    v.r.order?.ma_bill_het_han === '2026-12-18T10:05:30' && v.r.order?.signup_nhan === 'MÃ NHẬN ĐIỂM'
    && /Nhập mã trong App trước 10:05 18\/12/.test(v.r.order?.signup_loi || '') && /Tiền thừa \+499đ/.test(v.r.order?.signup_loi || ''),
    J([v.r.order?.ma_bill_het_han, v.r.order?.signup_nhan, v.r.order?.signup_loi]));
  const kS7 = await khach(), b7 = await ban(42501, kS7.sdt);
  k('B4 (S7) đơn có tài khoản: POST /orders KHÔNG trả mã (tờ dự phòng không in ô mã) — mã vẫn ghi trong kho', b7.r.status === 200 && !b7.r.order?.signup_code
    && /^\d{8}$/.test(b7.ma || ''), J([moTa(b7.r), b7.r.order?.signup_code, b7.ma]));
  const H = await nap(path.join(CLIENT, 'utils', 'hoaDon.js'));
  const hd = async (id) => (await goi('GET', `/pos/hoa-don/${id}`, undefined, tk.staff)).hoa_don || {};
  const to = (h, caiDat = { invoice_kh_url: 'https://tuquyduong.com/tai?ma={ma}' }) => (typeof H.dungHoaDon === 'function' ? H.dungHoaDon(h, caiDat, { lien: 'khach' }) : null);
  const dongTT = (t, khoa) => [...(t?.tien || []), ...(t?.thanh_toan || [])].find((d) => d.khoa === khoa);
  {   // B3c (soát v3, K4): tờ dự phòng (POST /orders) dùng CÙNG vị từ ô mã với bill chính — không hứa điểm khi đơn dưới mức tích điểm
    const n0 = await ban(500), n1 = await ban(501);   // 500đ: không điểm, không tiền thừa · 501đ: không điểm, tiền thừa 499
    const t0 = to(await hd(n0.id)), t1 = to(await hd(n1.id));
    k('B3c đơn 500đ (dưới mức tích điểm, không tiền thừa): bill chính KHÔNG ô mã → tờ dự phòng cũng không (mã vẫn trả trong signup_code; không signup_nhan / signup_loi → tờ không in ô, I1d)',
      n0.r.status === 200 && !t0?.ma_diem && n0.r.order?.signup_code === n0.ma && !n0.r.order?.signup_nhan && !n0.r.order?.signup_loi,
      J([t0?.ma_diem, n0.r.order?.signup_code, n0.r.order?.signup_nhan, n0.r.order?.signup_loi]));
    k('B3d đơn 501đ (không điểm, tiền thừa 499): bill chính "MÃ NHẬN TIỀN THỪA +499đ" → tờ dự phòng "MÃ NHẬN TIỀN THỪA", câu có "Tiền thừa +499đ"',
      n1.r.status === 200 && t1?.ma_diem?.chu === 'MÃ NHẬN TIỀN THỪA +499đ' && n1.r.order?.signup_code === n1.ma && n1.r.order?.signup_nhan === 'MÃ NHẬN TIỀN THỪA'
      && /^Nhập mã trong App trước 10:05 18\/12 · Tiền thừa \+499đ$/.test(n1.r.order?.signup_loi || ''),
      J([t1?.ma_diem, n1.r.order?.signup_nhan, n1.r.order?.signup_loi]));
  }
  {
    const h = await hd(v.id), t = to(h);
    k('B5 máy chủ: ma_nhan_diem { ma 8 số, diem 84, tien_thua 499, het_han_luc "2026-12-18T10:05:30" }', h.ma_nhan_diem?.ma === v.ma && h.ma_nhan_diem?.diem === 84
      && h.ma_nhan_diem?.tien_thua === 499 && h.ma_nhan_diem?.het_han_luc === '2026-12-18T10:05:30', J(h.ma_nhan_diem));
    k('B6 tờ: ô mã "MÃ NHẬN ĐIỂM +84 điểm" + mã 2 nhóm "xxxx xxxx" + dòng riêng "Nhập mã trong App trước 10:05 18/12" (mỗi dòng ≤ 42 ký tự)',
      /^\d{4} \d{4}$/.test(t?.ma_diem?.ma || '') && t.ma_diem.ma.replace(' ', '') === v.ma && t.ma_diem.chu === 'MÃ NHẬN ĐIỂM +84 điểm'
      && t.ma_diem.han === 'Nhập mã trong App trước 10:05 18/12', J(t?.ma_diem));
    const tc = to(h, { invoice_kh_url: 'https://tuquyduong.com/tai', invoice_chu_ma_diem: 'Mã +{diem} · {het_han}' });
    k('B6b chữ ô mã chủ quán tự gõ có {het_han} → điền "trước 10:05 18/12"', tc?.ma_diem?.chu === 'Mã +84 · trước 10:05 18/12', J(tc?.ma_diem));
    const mau = (kh) => (H.MAU_XEM_TRUOC || []).find((x) => x.khoa === kh);
    const tLe = mau('le') ? to(mau('le').hd, {}) : null, tFl = mau('flash') ? to(mau('flash').hd, {}) : null;
    k('B6c (soát v2) mẫu xem trước ở Cài đặt: khách lẻ in mã 8 số "4821 7730" + "Nhập mã trong App trước 09:30 02/01"; đơn Flash không ô ưu đãi (đã tắt)',
      tLe?.ma_diem?.chu === 'MÃ NHẬN ĐIỂM +7 điểm' && tLe.ma_diem.ma === '4821 7730' && tLe.ma_diem.han === 'Nhập mã trong App trước 09:30 02/01'
      && !!tFl && tFl.ma_diem === null, J([tLe?.ma_diem, tFl?.ma_diem]));
    k('B7 tờ: dòng "Tiền thừa +499đ — nhập mã bill trong App trước 10:05 18/12", không chữ "voucher"',
      /Tiền thừa \+499đ/.test(dongTT(t, 'tien_thua')?.ten || '') && /nhập mã bill trong App trước 10:05 18\/12/.test(dongTT(t, 'tien_thua')?.ten || '')
      && !/voucher/i.test(dongTT(t, 'tien_thua')?.ten || ''), dongTT(t, 'tien_thua')?.ten);
    k('B8 tờ: QR = đường dẫn tải App KHÔNG mang mã (mẫu có {ma} vẫn bỏ), chữ cạnh QR mặc định "Quét để tải App Tứ Quý Đường"',
      t?.dau?.qr === 'https://tuquyduong.com/tai' && t?.dau?.chu_qr === 'Quét để tải App Tứ Quý Đường', J([t?.dau?.qr, t?.dau?.chu_qr]));
  }
  await datCai({ nhandiem_enabled: '0' });
  {
    const h = await hd(v.id), t = to(h);
    k('B9 (S6) nhân điểm tắt → bill vẫn hứa điểm ×1 (42), cùng hệ số cửa nhập mã', h.ma_nhan_diem?.diem === 42 && /\+42 điểm/.test(t?.ma_diem?.chu || ''), J([h.ma_nhan_diem, t?.ma_diem]));
  }
  await datCai({ nhandiem_enabled: '1' });
  const vF = await ban(42501);
  await db.run('UPDATE pos_orders SET flash_discount = 1000 WHERE id = ?', [vF.id]);
  {
    const t = to(await hd(vF.id));
    k('B10 đơn Flash có tiền thừa (0 điểm): ô mã chữ tiền thừa không "VOUCHER", có giờ hết hạn', /tiền thừa \+499đ/i.test(t?.ma_diem?.chu || '') && !/VOUCHER/i.test(t?.ma_diem?.chu || '')
      && t?.ma_diem?.han === 'Nhập mã trong App trước 10:05 18/12' && t.ma_diem.chu.length <= 42, J(t?.ma_diem));
  }

  // ── Đơn dùng cho các ca nhận (in lúc 10:05:30) ──
  const don = {};
  for (const ten of ['chinh', 'tat', 'lanHai', 'flash', 'gach', 'cach', 'h1', 'h2', 'h3', 'dua1', 'dua2', 'huyDua', 'cuS4', 'cuNguoc', 'thu', 'thuDua', 'xoa', 'cu6', 'cu6Het', 'ds', 'hoan', 'huy', 'donThu']) {
    don[ten] = await ban(42501);
  }
  don.flash0 = await ban(42000);
  don.chan = await ban(42000);   // C1c (K5): tiền mặt chẵn — không tiền thừa, chỉ có điểm
  don.huySau = await ban(42501);   // C14b: khách nhận tiền thừa qua mã RỒI quầy huỷ thật
  {   // C1d (K5): đơn chuyển khoản (dựng bằng thân taoDonGoc như đơn CK qua QR đã ghi) — không tiền thừa, chỉ có điểm
    await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [42000, sp.id]);
    const { donCu } = require(path.join(GOC, 'cong_cu', 'gia_lap', 'donCu.js'));
    const r = await donCu(MAY_CHU, { customer_name: 'Khách 1b', items: mon(), payment_method: 'transfer', transfer_amount: 42000 }).catch((e) => ({ loi: e.message }));
    const id = r.body?.order?.id;
    don.ck = { r, id, ma: id ? (await mot('SELECT code FROM pos_signup_codes WHERE order_id = ?', [id]))?.code : null };
  }
  await db.run('UPDATE pos_orders SET flash_discount = 1000 WHERE id IN (?, ?)', [don.flash.id, don.flash0.id]);
  const kCoTK = await khach();
  don.coTK = await ban(42501, kCoTK.sdt);
  don.duaFlash = await ban(42501);   // C13c: đơn 0 điểm (Flash) chỉ có tiền thừa — đua chỉ còn khoá đôi chốt mã + cổng 'cho' chặn
  await db.run('UPDATE pos_orders SET flash_discount = 1000 WHERE id IN (?, ?)', [don.duaFlash.id, don.xoa.id]);   // G3: đơn xoá cũng 0 điểm — mã chỉ còn giữ nhờ nhap_luc
  datGio('2026-12-17T09:00:00');
  don.bien = await ban(42501);   // đơn in lúc 09:00:00 — ranh giới đối soát
  datGio('2026-12-17T12:00:00');

  // ── [C] Cửa nhập mã ──
  muc('[C] POST /api/kh/nhap-ma-bill — điểm × hệ số + tiền thừa vào ví, một mã một lần');
  const k1 = await khach();
  const ds0 = await doiSoat.tongHop('2026-12-17', '2026-12-17').catch((e) => ({ loi: e.message }));
  const c1 = await nhap(k1, don.chinh.ma);
  k('C1 vãng lai 42.501 nhập trong hạn → 200 { tien_thua 499, diem 84, he_so 2, ly_do_diem null, so_du_vi 499, tong_diem 84, het_han_luc, da_nhan_truoc false, ma_don }',
    c1.status === 200 && c1.success === true && c1.tien_thua === 499 && c1.diem === 84 && c1.he_so === 2 && c1.ly_do_diem === null && c1.so_du_vi === 499
    && c1.tong_diem === 84 && c1.het_han_luc === '2026-12-18T10:05:30' && c1.da_nhan_truoc === false && c1.ma_don === don.chinh.order?.code, moTa(c1) + ' ' + J(c1));
  const dongVi = await db.query("SELECT type, amount, order_id FROM pos_balance_transactions WHERE customer_phone = ? ORDER BY id", [k1.sdt]);
  k('C1b ví +499 (MỘT dòng tien_thua gắn đơn), điểm 84, đơn cho → da_nhan, mã ghi nhap_phone', (await soDu(k1.sdt)) === 499 && dongVi.length === 1
    && dongVi[0].type === 'tien_thua' && dongVi[0].amount === 499 && dongVi[0].order_id === don.chinh.id && (await diem(k1.sdt)) === 84
    && (await tt(don.chinh.id)) === 'da_nhan' && (await dongMa(don.chinh.ma))?.nhap_phone === k1.sdt, J([await soDu(k1.sdt), dongVi, await diem(k1.sdt), await tt(don.chinh.id)]));
  for (const [ten, d, mo] of [['C1c', don.chan, 'tiền mặt chẵn 42.000'], ['C1d', don.ck, 'chuyển khoản 42.000']]) {   // K5: phần tiền thừa vắng không chặn phần điểm
    const kk = await khach();
    const rr = await nhap(kk, d.ma);
    k(`${ten} (K5) vãng lai ${mo} (không tiền thừa) nhập mã → 200 chỉ điểm: diem 84, tien_thua 0, ví 0, điểm khách 84`, rr.status === 200 && rr.diem === 84
      && rr.tien_thua === 0 && (await soDu(kk.sdt)) === 0 && (await diem(kk.sdt)) === 84, moTa(rr) + ' ' + J([d.ma, d.r?.loi || d.r?.status]));
  }
  const c2 = await nhap(k1, don.chinh.ma);
  k('C2 cùng khách gửi lại → 200 y số lần trước + da_nhan_truoc true; ví / điểm không đổi', c2.status === 200 && c2.tien_thua === 499 && c2.diem === 84 && c2.he_so === 2
    && c2.da_nhan_truoc === true && (await soDu(k1.sdt)) === 499 && (await diem(k1.sdt)) === 84, moTa(c2) + ' ' + J(c2));
  const k2 = await khach();
  const c3 = await nhap(k2, don.chinh.ma);
  k('C3 khách khác nhập mã đã nhận → 409 MA_DA_DUNG, không ghi gì', c3.status === 409 && c3.code === 'MA_DA_DUNG' && (await soDu(k2.sdt)) === 0 && (await diem(k2.sdt)) === 0, moTa(c3));
  const ds1 = await doiSoat.tongHop('2026-12-17', '2026-12-17').catch((e) => ({ loi: e.message }));
  k('C3b đối soát: "chờ nhận" −499, "đã nhận" +499, tổng làm tròn không đổi', ds1.lam_tron?.cho - ds0.lam_tron?.cho === -499 && ds1.lam_tron?.da_nhan - ds0.lam_tron?.da_nhan === 499
    && ds1.lam_tron?.tong === ds0.lam_tron?.tong, J([ds0.loi || ds0.lam_tron, ds1.lam_tron]));
  const k3 = await khach();
  const c4 = await nhap(k3, don.gach.ma.slice(0, 4) + '-' + don.gach.ma.slice(4));
  const c4b = await nhap(k3, ' ' + don.cach.ma.slice(0, 4) + ' ' + don.cach.ma.slice(4) + ' ');
  k('C4 mã gõ "xxxx-xxxx" và " xxxx xxxx " → nhận như mã liền (tiền thừa 499 mỗi mã)', c4.status === 200 && c4.tien_thua === 499 && c4b.status === 200 && c4b.tien_thua === 499
    && (await soDu(k3.sdt)) === 998, moTa(c4) + ' ' + moTa(c4b));
  const k4 = await khach();
  const sai = await Promise.all(['1234567', '123456789', 'ABCDEFGH'].map((m) => nhap(k4, m)));
  let khongCo = '00000000';
  while (await dongMa(khongCo)) khongCo = String(Number(khongCo) + 1).padStart(8, '0');
  const c5b = await nhap(k4, khongCo);
  k('C5 7 số · 9 số · "ABCDEFGH" → 400 MA_SAI_DANG "Mã gồm 8 chữ số in trên bill"; 8 số không có → 404 MA_KHONG_TON_TAI',
    sai.every((r) => r.status === 400 && r.code === 'MA_SAI_DANG' && r.error === 'Mã gồm 8 chữ số in trên bill') && c5b.status === 404 && c5b.code === 'MA_KHONG_TON_TAI',
    sai.map(moTa).join(' | ') + ' | ' + moTa(c5b));
  // hạn: in 10:05:30 ngày 17 — 18T10:05:29 còn, 18T10:05:30 còn (ranh giới), 18T10:05:31 hết
  const k5 = await khach();
  datGio('2026-12-18T10:05:29'); const h1 = await nhap(k5, don.h1.ma);
  datGio('2026-12-18T10:05:30'); const h2 = await nhap(k5, don.h2.ma);
  datGio('2026-12-18T10:05:31'); const h3 = await nhap(k5, don.h3.ma);
  datGio('2026-12-17T12:00:00');
  k('C6 hạn 24 giờ: 23:59:59 sau in → 200; đúng 24:00:00 → 200 (ranh giới)', h1.status === 200 && h1.tien_thua === 499 && h2.status === 200 && h2.tien_thua === 499, moTa(h1) + ' | ' + moTa(h2));
  k('C6b 24:00:01 → 400 MA_HET_HAN "Mã đã hết hạn lúc 10:05 18/12"; mã không tiêu, đơn còn cho, ví chỉ có 2 lần trên', h3.status === 400 && h3.code === 'MA_HET_HAN'
    && h3.error === 'Mã đã hết hạn lúc 10:05 18/12' && !(await dongMa(don.h3.ma))?.nhap_luc && (await tt(don.h3.id)) === 'cho' && (await soDu(k5.sdt)) === 998, moTa(h3));
  await datCai({ nhandiem_enabled: '0' });
  const k6 = await khach();
  const c7 = await nhap(k6, don.tat.ma);
  await datCai({ nhandiem_enabled: '1' });
  k('C7 nhân điểm TẮT → 200 diem 42, he_so 1, ly_do_diem NHANDIEM_DANG_TAT; tiền thừa 499 vẫn vào', c7.status === 200 && c7.diem === 42 && c7.he_so === 1
    && c7.ly_do_diem?.code === 'NHANDIEM_DANG_TAT' && !!c7.ly_do_diem?.error && c7.tien_thua === 499 && (await diem(k6.sdt)) === 42, moTa(c7) + ' ' + J(c7));
  const c8 = await nhap(k1, don.lanHai.ma);
  k('C8 chỉ-lần-đầu: khách đã nhận ×2 nhập mã thứ hai → 200 diem 42, he_so 1, SDT_DA_NHAN; tiền thừa vẫn vào (ví 998)', c8.status === 200 && c8.diem === 42 && c8.he_so === 1
    && c8.ly_do_diem?.code === 'SDT_DA_NHAN' && c8.tien_thua === 499 && (await soDu(k1.sdt)) === 998 && (await diem(k1.sdt)) === 126, moTa(c8) + ' ' + J(c8));
  k('C8b (S1) lần ×1 vì đã nhận KHÔNG ghi diem_nhan_phone → SĐT chỉ một dòng diem_nhan_phone (Đối soát D1 không báo oan)',
    (await so('SELECT COUNT(*) AS n FROM pos_signup_codes WHERE diem_nhan_phone = ?', [k1.sdt])) === 1,
    String(await so('SELECT COUNT(*) AS n FROM pos_signup_codes WHERE diem_nhan_phone = ?', [k1.sdt])));
  const k7 = await khach();
  const c9 = await nhap(k7, don.flash.ma);
  k('C9 đơn Flash có tiền thừa → 200 diem 0, DON_FLASH_KHONG_DIEM, tiền thừa 499 vào', c9.status === 200 && c9.diem === 0 && c9.ly_do_diem?.code === 'DON_FLASH_KHONG_DIEM'
    && c9.tien_thua === 499 && (await soDu(k7.sdt)) === 499 && (await diem(k7.sdt)) === 0, moTa(c9) + ' ' + J(c9));
  const c10 = await nhap(k7, don.flash0.ma), c10b = await nhap(k7, don.flash0.ma);
  k('C10 đơn Flash không tiền thừa → 400 DON_FLASH_KHONG_DIEM, mã không tiêu (nhập lại cùng lỗi)', c10.status === 400 && c10.code === 'DON_FLASH_KHONG_DIEM'
    && c10b.code === 'DON_FLASH_KHONG_DIEM' && !(await dongMa(don.flash0.ma))?.nhap_luc, moTa(c10) + ' | ' + moTa(c10b));
  const kCoTKApp = { ...kCoTK };
  const c11 = await nhap(kCoTKApp, don.coTK.ma), c11b = await nhap(k7, don.coTK.ma);
  k('C11 đơn của khách có tài khoản: chính chủ → 409 DON_DA_TICH_DIEM "Đơn này đã tích điểm vào tài khoản lúc mua"; người khác → 400 BILL_SDT_KHAC',
    c11.status === 409 && c11.code === 'DON_DA_TICH_DIEM' && c11.error === 'Đơn này đã tích điểm vào tài khoản lúc mua' && c11b.status === 400 && c11b.code === 'BILL_SDT_KHAC',
    moTa(c11) + ' | ' + moTa(c11b));
  await goi('PUT', `/pos/orders/${don.huy.id}/cancel`, { ly_do_ma: 'khach_doi_y' }, tk.manager);
  await goi('PUT', `/pos/orders/${don.donThu.id}/don-thu`, { pin: PIN }, tk.owner);
  await db.run("UPDATE pos_orders SET status = 'refunded' WHERE id = ?", [don.hoan.id]);
  const k8 = await khach();
  const c12 = await Promise.all([don.huy, don.donThu, don.hoan].map((d) => nhap(k8, d.ma)));
  k('C12 đơn huỷ / đơn thử / đơn duyệt hoàn → 400 DON_DA_HUY / DON_DA_HUY / DON_DA_HOAN, không cộng gì',
    J(c12.map((r) => r.status + ' ' + r.code)) === J(['400 DON_DA_HUY', '400 DON_DA_HUY', '400 DON_DA_HOAN']) && (await soDu(k8.sdt)) === 0 && (await diem(k8.sdt)) === 0,
    c12.map(moTa).join(' | '));
  // đua
  const k9 = await khach(), k10 = await khach(), k11 = await khach();
  const d1 = await chenGiua(() => nhap(k9, don.dua1.ma), () => nhap(k9, don.dua1.ma));
  const soDong = async (id, type) => so('SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE order_id = ? AND type = ?', [id, type]);
  const soEarn = async (id) => so("SELECT COUNT(*) AS n FROM pos_point_transactions WHERE order_id = ? AND type = 'earn'", [id]);
  k('C13 đua: 2 lần cùng khách (lần 2 chen giữa đọc và ghi của lần 1) → cả hai 200 (một da_nhan_truoc), đúng MỘT dòng ví +499, MỘT dòng điểm', d1.every((r) => r?.status === 200)
    && d1.filter((r) => r?.da_nhan_truoc === true).length === 1 && (await soDong(don.dua1.id, 'tien_thua')) === 1 && (await soEarn(don.dua1.id)) === 1
    && (await soDu(k9.sdt)) === 499, d1.map(moTa).join(' | '));
  const d2 = await chenGiua(() => nhap(k10, don.dua2.ma), () => nhap(k11, don.dua2.ma));
  k('C13b đua 2 khách khác nhau (chen giữa đọc và ghi) → một 200, một 409 MA_DA_DUNG; tổng ví hai người = 499', J(d2.map((r) => r?.status).sort()) === J([200, 409])
    && (await soDu(k10.sdt)) + (await soDu(k11.sdt)) === 499 && (await soDong(don.dua2.id, 'tien_thua')) === 1, d2.map(moTa).join(' | '));
  const k10b = await khach(), k11b = await khach();
  const d3 = await chenGiua(() => nhap(k10b, don.duaFlash.ma), () => nhap(k11b, don.duaFlash.ma));
  k('C13c đua 2 khách khác nhau trên đơn 0 điểm (chỉ tiền thừa) → một 200, một 409 MA_DA_DUNG; tổng ví = 499, MỘT dòng tien_thua',
    J(d3.map((r) => r?.status).sort()) === J([200, 409]) && (await soDu(k10b.sdt)) + (await soDu(k11b.sdt)) === 499
    && (await soDong(don.duaFlash.id, 'tien_thua')) === 1, d3.map(moTa).join(' | '));
  const k12 = await khach();
  const [nhapR, huyR] = await chenGiua(() => nhap(k12, don.huyDua.ma), () => goi('PUT', `/pos/orders/${don.huyDua.id}/cancel`, { ly_do_ma: 'khach_doi_y' }, tk.manager));
  const hoanTM = await so("SELECT COALESCE(SUM(so_tien), 0) AS n FROM pos_hoan_tien_mat WHERE order_id = ? AND cach = 'tien_mat'", [don.huyDua.id]);
  k('C14 đua huỷ đơn ↔ nhập mã → khách có lại đúng 43.000 (tiền mặt hoàn + ví)', huyR?.status === 200 && hoanTM + (await soDu(k12.sdt)) === 43000,
    `${moTa(huyR)} | ${moTa(nhapR)} | hoàn TM ${hoanTM} + ví ${await soDu(k12.sdt)}`);
  {   // C14b (soát v2): thứ tự ngược C14 — nhập mã TRƯỚC (499 vào ví, 'da_nhan'), quầy huỷ thật SAU → tiền mặt hoàn = tiền mặt khách đưa − phần đã vào ví
    const k16 = await khach();
    const n16 = await nhap(k16, don.huySau.ma);
    const h16 = await goi('PUT', `/pos/orders/${don.huySau.id}/cancel`, { ly_do_ma: 'khach_doi_y' }, tk.manager);
    const tm16 = await so("SELECT COALESCE(SUM(so_tien), 0) AS n FROM pos_hoan_tien_mat WHERE order_id = ? AND cach = 'tien_mat'", [don.huySau.id]);
    k('C14b khách nhập mã (499 vào ví) RỒI quầy huỷ thật → hoàn tiền mặt 42.501, ví giữ 499 (khách có lại đúng 43.000, không 43.499)', n16.status === 200
      && n16.tien_thua === 499 && h16?.status === 200 && tm16 === 42501 && (await soDu(k16.sdt)) === 499,
      `${moTa(n16)} | ${moTa(h16)} | hoàn TM ${tm16} + ví ${await soDu(k16.sdt)}`);
  }
  // cửa cũ /nhan-diem ↔ cửa mới
  const k13 = await khach(), k14 = await khach();
  const cu1 = await goi('POST', '/kh/nhan-diem', { ma: String(don.cuS4.ma).slice(0, 4) + ' ' + String(don.cuS4.ma).slice(4) }, k13.tk);   // App cũ gửi đúng chữ in
  const c15 = await nhap(k14, don.cuS4.ma);
  k('C15 (S4) A nhận điểm qua cửa cũ (gửi đúng chữ in "xxxx xxxx" — soát v2), B (SĐT khác) nhập cửa mới → 409 MA_DA_DUNG, B không nhận tiền thừa, đơn còn cho', cu1.status === 200 && c15.status === 409
    && c15.code === 'MA_DA_DUNG' && (await soDu(k14.sdt)) === 0 && (await tt(don.cuS4.id)) === 'cho', moTa(cu1) + ' | ' + moTa(c15));
  const c16 = await nhap(k13, don.cuS4.ma);
  k('C16 A (đã nhận điểm cửa cũ) nhập cửa mới → 200 diem 0 + MA_DA_NHAN_DIEM, tiền thừa 499 vào; tổng điểm đúng MỘT lần (84)', c16.status === 200 && c16.diem === 0
    && c16.ly_do_diem?.code === 'MA_DA_NHAN_DIEM' && c16.tien_thua === 499 && (await diem(k13.sdt)) === 84 && (await soDu(k13.sdt)) === 499, moTa(c16) + ' ' + J(c16));
  const k15 = await khach();
  const c17a = await nhap(k15, don.cuNguoc.ma);
  const c17 = await goi('POST', '/kh/nhan-diem', { ma: don.cuNguoc.ma }, k15.tk);
  const c17q = await goi('POST', '/pos/signup-codes/nhan-diem', { code: don.cuNguoc.ma, phone: k15.sdt }, tk.staff);
  k('C17 nhận qua cửa mới rồi /nhan-diem cũ (App + quầy) cùng mã → 400 MA_DA_NHAN_DIEM; điểm vẫn 84', c17a.status === 200 && c17.status === 400
    && c17.code === 'MA_DA_NHAN_DIEM' && c17q.code === 'MA_DA_NHAN_DIEM' && (await diem(k15.sdt)) === 84, `${moTa(c17a)} | ${moTa(c17)} | ${moTa(c17q)}`);
  // S8: mã chỉ nhận tiền thừa qua cửa mới (đơn Flash ở C9 — không có diem_nhan_luc) → cửa cũ vẫn nhận ra "đã nhận" nhờ nhap_luc, không rơi xuống lời Flash
  const c17f = await goi('POST', '/kh/nhan-diem', { ma: don.flash.ma }, k7.tk);
  k('C17b mã đơn 0 điểm đã nhận tiền thừa qua cửa mới → /nhan-diem cũ 400 MA_DA_NHAN_DIEM (theo nhap_luc, không phải lời Flash)', c17f.status === 400
    && c17f.code === 'MA_DA_NHAN_DIEM', moTa(c17f));
  const c18 = await goi('POST', '/kh/nhan-ma-bill', { ma: don.ds.ma }, k15.tk);
  const c18q = await goi('POST', '/pos/signup-codes/claim', { code: don.ds.ma, phone: k15.sdt }, tk.staff);
  k('C18 ưu đãi khách mới đã tắt (bước 095): /nhan-ma-bill App + /claim quầy → 400 UU_DAI_DANG_TAT, không 500', c18.status === 400 && c18.code === 'UU_DAI_DANG_TAT'
    && c18q.status === 400 && c18q.code === 'UU_DAI_DANG_TAT', moTa(c18) + ' | ' + moTa(c18q));
  const c19 = await goi('POST', '/kh/nhap-ma-bill', { ma: don.ds.ma });
  await datCai({ dong_y_bat_buoc: '9' });
  const k16 = await khach();
  const luot0 = await so('SELECT COUNT(*) AS n FROM pos_kh_lan_thu WHERE sdt = ?', [k16.sdt]);
  const c19b = await nhap(k16, don.ds.ma);
  const luot1 = await so('SELECT COUNT(*) AS n FROM pos_kh_lan_thu WHERE sdt = ?', [k16.sdt]);
  await datCai({ dong_y_bat_buoc: '0' });
  k('C19 không token → 401; chưa đồng ý chính sách → 403 CHUA_DONG_Y, không giữ lượt, mã không tiêu', c19.status === 401 && c19b.status === 403 && c19b.code === 'CHUA_DONG_Y'
    && luot1 === luot0 && !(await dongMa(don.ds.ma))?.nhap_luc, `${moTa(c19)} | ${moTa(c19b)} | lượt ${luot0}→${luot1}`);
  // mã cũ 6 ký tự (in trước 1b) — còn hạn nhận được; quá hạn → MA_HET_HAN
  await db.run('UPDATE pos_signup_codes SET code = ? WHERE id = ?', ['ABC234', (await dongMa(don.cu6.ma)).id]);
  await db.run("UPDATE pos_signup_codes SET code = ?, issued_at = '2026-12-16T09:00:00' WHERE id = ?", ['XYZ789', (await dongMa(don.cu6Het.ma)).id]);
  const k17 = await khach();
  const c20 = await nhap(k17, 'abc234'), c20b = await nhap(k17, 'XYZ789');
  k('C20 mã cũ 6 ký tự còn hạn ("abc234") → 200 tiền thừa 499; mã cũ quá hạn → 400 MA_HET_HAN', c20.status === 200 && c20.tien_thua === 499 && c20b.status === 400
    && c20b.code === 'MA_HET_HAN', moTa(c20) + ' | ' + moTa(c20b));

  // ── [D] Giới hạn lượt ──
  muc('[D] 429 QUA_NHIEU_LAN + thu_lai_sau_giay (lượt cũ nhất + 3600 − bây giờ)');
  {
    datGio('2026-12-17T13:00:00');
    const kL = await khach();
    for (let i = 0; i < 10; i++) await nhap(kL, khongCo);
    datGio('2026-12-17T13:10:00');
    const r11 = await nhap(kL, khongCo);
    const rCu = await goi('POST', '/kh/nhan-diem', { ma: khongCo }, kL.tk);
    k('D1 cùng SĐT lần 11 trong giờ → 429 QUA_NHIEU_LAN, thu_lai_sau_giay = 3000 (13:00:00 + 3600 − 13:10:00)', r11.status === 429 && r11.code === 'QUA_NHIEU_LAN'
      && r11.thu_lai_sau_giay === 3000, moTa(r11) + ' ' + J(r11.thu_lai_sau_giay));
    k('D2 cửa cũ /nhan-diem cũng trả thu_lai_sau_giay (chung trần)', rCu.status === 429 && rCu.thu_lai_sau_giay === 3000, moTa(rCu) + ' ' + J(rCu.thu_lai_sau_giay));
    const kIp = [await khach(), await khach(), await khach(), await khach()];
    const kq = [];
    for (let i = 0; i < 31; i++) kq.push(await nhap(kIp[i % 4], khongCo, '10.77.0.1'));
    k('D3 cùng IP, khác SĐT: 30 lần đầu không 429, lần 31 → 429 thu_lai_sau_giay 3600', kq.slice(0, 30).every((r) => r.status === 404) && kq[30].status === 429
      && kq[30].thu_lai_sau_giay === 3600, kq.slice(28).map((r) => moTa(r) + ' ' + r.thu_lai_sau_giay).join(' | '));
    datGio('2026-12-17T12:00:00');
  }

  // ── [E] Cấu hình + lịch sử ──
  muc('[E] GET /quan ma_bill; GET /vi, /diem câu "Đơn #<số bill>"');
  const quan = await goi('GET', '/kh/quan');
  k('E1 GET /api/kh/quan → ma_bill { do_dai: 8, nhom: [4, 4] }', J(quan.ma_bill) === J({ do_dai: 8, nhom: [4, 4] }), moTa(quan) + ' ' + J(quan.ma_bill));
  const vi1 = await goi('GET', '/kh/vi', undefined, k1.tk);
  const dongThua = (vi1.data || []).filter((d) => d.loai === 'tien_thua');
  k('E2 /vi: dòng loai tien_thua "Tiền thừa đơn #<số bill>", +499', dongThua.length === 2 && dongThua.some((d) => d.ghi_chu === `Tiền thừa đơn #${soHd(don.chinh.order)}`)
    && dongThua.every((d) => d.so_tien === 499), J(vi1.data));
  const viTK = await goi('GET', '/kh/vi', undefined, kCoTK.tk);
  k('E3 /vi khách có tài khoản: "Tiền lẻ đơn #<số bill>"', (viTK.data || []).some((d) => d.loai === 'tien_le' && d.ghi_chu === `Tiền lẻ đơn #${soHd(don.coTK.order)}`), J(viTK.data));
  const diem1 = await goi('GET', '/kh/diem', undefined, k1.tk);
  const lyDo = (diem1.history || []).map((x) => x.reason || x.ly_do || x.mo_ta || '');
  k('E4 /diem: "Điểm đơn #<số bill> (×2)" và lần ×1 "(×1)"', lyDo.includes(`Điểm đơn #${soHd(don.chinh.order)} (×2)`) && lyDo.includes(`Điểm đơn #${soHd(don.lanHai.order)} (×1)`), J(lyDo));

  // ── [F] Đối soát + bất biến ──
  muc('[F] Đối soát — ranh giới hạn cùng vị từ cửa nhận; đơn duyệt hoàn không đếm chờ; I8 + I21');
  {
    const tong = async () => (await doiSoat.tongHop('2026-12-16', '2026-12-18').catch((e) => ({ loi: e.message }))).lam_tron || {};
    datGio('2026-12-18T09:00:00'); const a = await tong();
    datGio('2026-12-18T09:00:01'); const b = await tong();
    datGio('2026-12-17T12:00:00');
    k('F1 đơn in 09:00:00: đúng 24:00:00 vẫn "chờ" (cửa còn cho nhận); 24:00:01 → "hết hạn" (chờ −499, hết hạn +499)', b.cho - a.cho === -499 && b.het_han - a.het_han === 499,
      J([a, b]));
    const c0 = await tong();
    await db.run("UPDATE pos_orders SET status = 'refunded' WHERE id = ?", [don.ds.id]);
    const c1b = await tong();
    k('F2 (X9) đơn vãng lai "chờ" bị duyệt hoàn → không còn đếm "chờ nhận"', c1b.cho - c0.cho === -499 && c1b.het_han === c0.het_han, J([c0, c1b]));
    const BB = napCjs(path.join(GOC, 'cong_cu', 'gia_lap', 'bat_bien.js')).BAT_BIEN || {};
    const q = (sql, a = []) => db.query(sql, a);
    const i8 = typeof BB.I8 === 'function' ? await BB.I8(q, {}).catch((e) => ['lỗi ' + e.message]) : ['không có I8'];
    const i21 = typeof BB.I21 === 'function' ? await BB.I21(q, {}).catch((e) => ['lỗi ' + e.message]) : ['không có I21'];
    k('F3 bất biến I8 (luật điểm, nhận ×1 / ×2 / 0) + I21 (làm tròn ↔ dòng ví) sạch trên toàn bộ đơn của bài', i8.length === 0 && i21.length === 0, J([i8.slice(0, 3), i21.slice(0, 3)]));
  }

  // ── [G] Đường song song: đơn thử, xoá đơn, ẩn danh ──
  muc('[G] K4 — đơn thử thu hồi tiền thừa đã nhận; xoá đơn giữ mã đã nhận; xoá tài khoản ẩn danh nhap_phone');
  {
    const kT = await khach();
    const n1 = await nhap(kT, don.thu.ma);
    const r = await goi('PUT', `/pos/orders/${don.thu.id}/don-thu`, { pin: PIN }, tk.owner);
    const dl = await db.query("SELECT amount FROM pos_balance_transactions WHERE order_id = ? AND type = 'tien_thua' ORDER BY id", [don.thu.id]);
    k('G1 đơn thử có tiền thừa ĐÃ nhận → dòng tien_thua −499 vào ví người nhận (ví 0), đơn huy', n1.status === 200 && r.status === 200 && J(dl.map((d) => d.amount)) === J([499, -499])
      && (await soDu(kT.sdt)) === 0 && (await tt(don.thu.id)) === 'huy', moTa(n1) + ' | ' + moTa(r) + ' ' + J(dl));
    const kTD = await khach();
    const [nT, rT] = await chenGiua(() => nhap(kTD, don.thuDua.ma), () => goi('PUT', `/pos/orders/${don.thuDua.id}/don-thu`, { pin: PIN }, tk.owner));
    k('G2 đua: đánh dấu thử chen giữa lúc khách đọc mã và lúc ghi → lần nhập thua (không 200), ví 0, đơn huy', rT?.status === 200 && nT?.status !== 200
      && (await soDu(kTD.sdt)) === 0 && (await tt(don.thuDua.id)) === 'huy',
      `${moTa(rT)} | ${moTa(nT)} | ví ${await soDu(kTD.sdt)} · ${await tt(don.thuDua.id)}`);
    const kX = await khach();
    await nhap(kX, don.xoa.ma);
    const rX = await goi('DELETE', `/pos/orders/${don.xoa.id}`, undefined, tk.owner);
    k('G3 xoá đơn 0 điểm có mã đã nhận tiền thừa qua cửa mới (không diem_nhan_luc) → dòng mã còn (vết)', rX.status === 200 && !!(await dongMa(don.xoa.ma)), moTa(rX));
    {   // G3b: đối soát thật chạy BAT_BIEN (server/utils/doiSoat.js) — mã chỉ nhận qua cửa mới (nhap_luc) là mã ĐÃ dùng, không mồ côi (I2), có lúc dùng (I1)
      const BBx = napCjs(path.join(GOC, 'cong_cu', 'gia_lap', 'bat_bien.js')).BAT_BIEN || {};
      const qx = (sql, a = []) => db.query(sql, a);
      const bb = async (ten) => (typeof BBx[ten] === 'function' ? BBx[ten](qx, {}).catch((e) => ['lỗi ' + e.message]) : ['không có ' + ten]);
      const dX = await dongMa(don.xoa.ma);
      const vuong = [...(await bb('I1')), ...(await bb('I2'))].filter((d) => !dX || d.includes(dX.code) || d.startsWith('lỗi') || d.startsWith('không có'));
      k('G3b bất biến I1 + I2 (đối soát) không báo mã đã nhận tiền thừa của đơn bị xoá là mồ côi / dùng sai', !!dX && vuong.length === 0, J([dX?.code, vuong.slice(0, 3)]));
      // G3c: I1 tính lúc dùng theo nhap_luc — mã chỉ nhập qua App, đơn (tạm) huỷ TRƯỚC lúc nhập → báo; huỷ SAU lúc nhập → không báo. Trả đơn về như cũ.
      const m = await mot(`SELECT s.code, o.id, o.status, o.cancelled_at FROM pos_signup_codes s JOIN pos_orders o ON o.id = s.order_id
        WHERE s.nhap_luc IS NOT NULL AND s.claimed_at IS NULL AND s.diem_nhan_luc IS NULL AND o.payment_status = 'paid' ORDER BY s.id LIMIT 1`).catch(() => null);
      const i1Co = async (luc) => {
        await db.run("UPDATE pos_orders SET status = 'cancelled', cancelled_at = ? WHERE id = ?", [luc, m.id]);
        return (await bb('I1')).some((d) => d.includes(m.code) || d.startsWith('lỗi') || d.startsWith('không có'));
      };
      const truoc = m ? await i1Co('2000-01-01T00:00:00') : null;
      // G3d (soát v2): đối soát thật (chayDoiSoat) tra NGÀY của dòng I1 theo nhap_luc — kỳ chứa ngày nhập có dòng, kỳ khác không (không "trôi" mọi kỳ)
      const nhapNgay = m ? String((await mot('SELECT nhap_luc FROM pos_signup_codes WHERE code = ?', [m.code]))?.nhap_luc || '').slice(0, 10) : '';
      const dongI1 = async (ngay) => {
        const kq = await doiSoat.chayDoiSoat({ kieu: 'ngay', ngay }, { I1: BBx.I1 }).catch((e) => ({ loi: e.message }));
        const ra = [];
        const tim = (o) => {
          if (Array.isArray(o)) o.forEach(tim);
          else if (o && typeof o === 'object') { if (o.bat_bien === 'I1' && String(o.mo_ta).includes(m.code)) ra.push(o); Object.values(o).forEach(tim); }
        };
        tim(kq);
        return { loi: kq.loi, ra };
      };
      const dTrong = m && nhapNgay ? await dongI1(nhapNgay) : null;
      const dNgoai = m ? await dongI1('2026-12-01') : null;
      k('G3d đối soát: dòng I1 của mã chỉ nhập qua App mang NGÀY nhập — kỳ chứa ngày nhập có dòng, kỳ 01.12 không', !!dTrong && !dTrong.loi && dTrong.ra.length >= 1
        && dTrong.ra.every((d) => d.ngay === nhapNgay) && !!dNgoai && !dNgoai.loi && dNgoai.ra.length === 0, J([nhapNgay, dTrong, dNgoai]).slice(0, 400));
      const sau = m ? await i1Co('2999-01-01T00:00:00') : null;
      if (m) await db.run('UPDATE pos_orders SET status = ?, cancelled_at = ? WHERE id = ?', [m.status, m.cancelled_at, m.id]);
      k('G3c bất biến I1 với mã chỉ nhập qua App: đơn huỷ trước lúc nhập → báo; huỷ sau lúc nhập → không báo', !!m && truoc === true && sau === false, J([m?.code, truoc, sau]));
    }
    const XT = napCjs(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js'));
    imLang();
    const xr = typeof XT.xoaTaiKhoan === 'function' ? await XT.xoaTaiKhoan({ id: k3.id, phone: k3.sdt }).catch((e) => ({ loi: e.message })) : { loi: 'không có hàm' };
    noiLai();
    const conSdt = () => so('SELECT COUNT(*) AS n FROM pos_signup_codes WHERE nhap_phone = ?', [k3.sdt]).catch(() => -1);   // gốc chưa có cột → -1, không sập
    const daNhap = await so('SELECT COUNT(*) AS n FROM pos_signup_codes WHERE nhap_luc IS NOT NULL AND order_id IN (?, ?)', [don.gach.id, don.cach.id]).catch(() => -1);
    k('G4 (S2) xoá tài khoản người đã nhập 2 mã → 2 dòng mã còn, nhap_phone ẩn danh (không còn SĐT)', !xr?.loi && daNhap === 2 && (await conSdt()) === 0,
      J(xr?.loi || '') + ` mã đã nhập ${daNhap}, còn SĐT ${await conSdt()}`);
    const dt = docTep(path.join(MAY_CHU, 'utils', 'donThu.js'));
    k('G5 (S2) dọn dữ liệu thử biết cột nhap_phone (BANG_THEO_SDT + DONG_CON_CO_SDT)', /\['pos_signup_codes', \[[^\]]*'nhap_phone'[^\]]*\]/.test(dt)
      && /\['pos_signup_codes', 'nhap_phone'\]/.test(dt));
  }

  // ── [H] Bước nâng cấp 095 ──
  muc('[H] Bước 095 — tắt ưu đãi khách mới, QR tải App, chữ QR (chỉ khi chủ quán chưa sửa)');
  {
    const B = napCjs(path.join(MAY_CHU, 'nang_cap', '095_nhap_ma_bill.js'));
    const cot = (await db.query("SELECT name FROM pragma_table_info('pos_signup_codes')")).map((c) => c.name);
    k('H1 pos_signup_codes có nhap_luc, nhap_phone, nhap_kq', ['nhap_luc', 'nhap_phone', 'nhap_kq'].every((c) => cot.includes(c)), J(cot));
    const chay = async (o) => {
      await datCai(o);
      const tx = await db.beginTransaction();
      try { await B.chay(tx, { themCot: async () => {} }); await tx.commit(); } catch (e) { await tx.rollback(); return { loi: e.message }; }
      return Object.fromEntries((await db.query("SELECT key, value FROM pos_settings WHERE key IN ('signup_enabled', 'invoice_kh_url', 'invoice_chu_chu_qr', 'invoice_chu_ma_diem')")).map((r) => [r.key, r.value]));
    };
    if (typeof B.chay === 'function') {
      const a = await chay({ signup_enabled: '1', invoice_kh_url: '', invoice_chu_chu_qr: 'Quét để đăng ký tài khoản — mã điểm điền sẵn',
        invoice_chu_ma_diem: 'MÃ NHẬN ĐIỂM · +{diem} điểm (nhập trong {gio} giờ)' });
      k('H2 ô trống + chữ mặc định cũ → signup_enabled 0, URL https://tuquyduong.com/tai, chữ "Quét để tải App Tứ Quý Đường", ô mã "MÃ NHẬN ĐIỂM +{diem} điểm" (giờ in dòng riêng)',
        a.signup_enabled === '0' && a.invoice_kh_url === 'https://tuquyduong.com/tai' && a.invoice_chu_chu_qr === 'Quét để tải App Tứ Quý Đường'
        && a.invoice_chu_ma_diem === 'MÃ NHẬN ĐIỂM +{diem} điểm', J(a));
      const b = await chay({ invoice_kh_url: 'https://abc.vn/dk?ma={ma}' });
      const c = await chay({ invoice_kh_url: 'https://abc.vn/app', invoice_chu_chu_qr: 'Quét mã của quán', invoice_chu_ma_diem: 'Mã điểm của quán ({gio} giờ)' });
      k('H3 URL còn {ma} → .../tai; URL chủ quán gõ khác + chữ đã sửa (QR, ô mã) → giữ nguyên', b.invoice_kh_url === 'https://tuquyduong.com/tai' && c.invoice_kh_url === 'https://abc.vn/app'
        && c.invoice_chu_chu_qr === 'Quét mã của quán' && c.invoice_chu_ma_diem === 'Mã điểm của quán ({gio} giờ)', J([b, c]));
      k('H4 đổi dữ liệu có bảng sao lưu _sao_luu_095_pos_settings', (await so("SELECT COUNT(*) AS n FROM sqlite_master WHERE name = '_sao_luu_095_pos_settings'")) === 1);
    } else khong('H2', 'H3', 'H4');
  }

  // ── [I] Màn quầy ──
  muc('[I] Quầy — tờ dự phòng nhóm mã; Cài đặt bỏ thẻ "Ưu đãi khách mới"; Thêm khách bỏ ô mã bill');
  {
    const veThat = async (tep, ten = 'default') => {
      try {
        const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
        const kqb = await esbuild.build({ stdin: { resolveDir: path.join(CLIENT, '..'), loader: 'js', contents: `import * as M from ${J(tep)}; const C = M[${J(ten)}];
          import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (p) => renderToStaticMarkup(createElement(C, p));` },
          bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
          define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty' } });
        const mo = { exports: {} };
        globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
        new Function('module', 'exports', 'require', kqb.outputFiles[0].text)(mo, mo.exports, require);
        return mo.exports.ve;
      } catch (e) { console.log(`  (không vẽ được ${path.basename(tep)} — ${String(e.message).split('\n')[0]})`); return null; }
    };
    const veIP = await veThat(path.join(CLIENT, 'components', 'InvoicePrint.jsx'));
    if (veIP) {
      const h = veIP({ order: { id: 1, code: 'ORD-20261217-HD0001', created_at: '2026-12-17T10:05:30', created_by: 'nv', customer_name: 'Khách lẻ', items: [{ product_name: 'Trà', quantity: 1, unit_price: 42501 }],
        subtotal: 42501, total: 42501, payment_method: 'cash', cash_amount: 42501, lam_tron: 499, tien_le_trang_thai: 'cho', cash_received: 50000, change_amount: 7000,
        signup_code: '48217730', signup_nhan: 'MÃ NHẬN ĐIỂM', signup_loi: 'Nhập mã trong App trước 10:05 18/12 · Tiền thừa +499đ', ma_bill_het_han: '2026-12-18T10:05:30' }, settings: {} });
      k('I1 tờ dự phòng (InvoicePrint → InvoicePreview): mã in "4821 7730" + câu giờ hết hạn', h.includes('4821 7730') && !h.includes('48217730') && h.includes('trước 10:05 18/12'),
        (h.match(/.{0,40}4821.{0,60}/) || [''])[0]);
      const h0 = veIP({ order: { id: 2, code: 'ORD-20261217-HD0002', created_at: '2026-12-17T10:05:30', created_by: 'nv', customer_name: 'Khách lẻ',
        items: [{ product_name: 'Trà', quantity: 1, unit_price: 42000 }], subtotal: 42000, total: 42000, payment_method: 'cash', cash_amount: 42000,
        signup_code: '48217731', signup_nhan: 'MÃ ĐƠN HÀNG', signup_loi: null }, settings: {} });
      k('I1c (soát v2) tờ dự phòng đơn không điểm, không tiền thừa (signup_loi null): KHÔNG in câu hứa "ưu đãi" (chương trình đã tắt)', h0.includes('4821 7731')
        && !/ưu đãi/i.test(h0), (h0.match(/.{0,40}ưu đãi.{0,20}/i) || ['(không có)'])[0]);
      // I1d (soát v3): máy chủ gửi mã nhưng KHÔNG gửi chữ ô (đơn không có gì để nhận — cùng vị từ bill chính) → tờ dự phòng KHÔNG in ô mã
      const h1 = veIP({ order: { id: 3, code: 'ORD-20261217-HD0003', created_at: '2026-12-17T10:05:30', created_by: 'nv', customer_name: 'Khách lẻ',
        items: [{ product_name: 'Trà', quantity: 1, unit_price: 500 }], subtotal: 500, total: 500, payment_method: 'cash', cash_amount: 500,
        signup_code: '48217732', ma_bill_het_han: '2026-12-18T10:05:30' }, settings: {} });
      k('I1d (soát v3) tờ dự phòng: có mã mà không có chữ ô (không gì để nhận) → KHÔNG in ô mã (như bill chính)', !!h1 && !h1.includes('4821 7732')
        && !h1.includes('48217732') && !/ưu đãi/i.test(h1), (h1.match(/.{0,40}4821.{0,40}/) || ['(không có)'])[0]);
    } else khong('I1', 'I1c', 'I1d');
    const veTo = await veThat(path.join(CLIENT, 'components', 'InvoicePreview.jsx'), 'HoaDonTo');
    if (veTo) {   // tờ thật (in khi đọc được hoá đơn máy chủ): dòng "Nhập mã trong App trước …" nằm dưới mã
      const h = veTo({ to: to(await hd(v.id)) });
      k('I1b tờ thật (HoaDonTo): ô mã in "4821 7730"-dạng 2 nhóm + dòng "Nhập mã trong App trước 10:05 18/12" SAU mã', /\d{4} \d{4}.*Nhập mã trong App trước 10:05 18\/12/s.test(h),
        (h.match(/.{0,60}Nhập mã trong App.{0,30}/s) || ['(không có dòng)'])[0]);
    } else khong('I1b');
    const st = docTep(path.join(CLIENT, 'pages', 'Settings.jsx')), kh = docTep(path.join(CLIENT, 'pages', 'Customers.jsx'));
    k('I2 Cài đặt: thẻ cũ không còn chữ "Ưu đãi khách mới" và không còn công tắc signup_enabled (không chỗ bật lại)', !!st && !/Ưu đãi khách mới/.test(st)
      && !/signup_enabled/.test(st), (st.match(/.{0,40}Ưu đãi khách mới.{0,20}/) || [''])[0]);
    k('I3 Thêm khách không còn ô mã bill (không gọi /signup-codes/claim)', !!kh && !/signup-codes\/claim/.test(kh), (kh.match(/.{0,40}signup-codes\/claim.{0,20}/) || [''])[0]);
  }

  sv.close();
  console.log(`\nSỐ CA thu_LAMTRON1b: ${dat + hong}`);
  console.log(`LAM-TRON-1b: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('  ✗ bài thử sập: ' + (e && e.stack || e)); console.log(`LAM-TRON-1b: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
