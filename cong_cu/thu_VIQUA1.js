#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ VI-QUA-1 — quà chào mừng trong ví: phát MỘT lần khi đăng ký App lần đầu, có hạn, trừ TRƯỚC, hoàn theo tỷ lệ,
 *  không tích điểm phần quà, không mua gói bằng quà, đối soát riêng, App thấy quà
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_VIQUA1.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/VI-QUA-1/dot_bien.py). bat_bien.js nạp từ <may-chu>/../cong_cu/gia_lap.
 *  Khuôn thu_NAP1.js: database.js thật + libsql thật trên kho TẠM, SX giả; đơn trừ ví dựng bằng donCu (thân taoDonGoc — quầy thật trừ ví
 *  qua phiên có PIN, cùng thân). co.mocTruocTx chạy TRỌN một lệnh khác trước khi giao dịch kế tiếp mở (hai người bấm chồng TẤT ĐỊNH).
 *  Mục [A]…[E] ánh xạ mục Nghiệm thu cùng tên của viec/VI-QUA-1/phieu.md; số tiền so với số TÍNH TAY (ke_hoach.md mục 4).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const { donCu } = require('./gia_lap/donCu');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_viqua1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_viqua1_nv_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_viqua1_kh_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const thu = async (ten, f) => { try { await f(); } catch (e) { noiLai(); k(`${ten} (bài sập giữa chừng)`, false, e.message); } };
// Giờ VN dạng 'YYYY-MM-DDTHH:mm:ss' ± n giây (so chuỗi như cột) — đọc / ghi như giờ không hậu tố.
const doiGiay = (s, n) => new Date(new Date(s + 'Z').getTime() + n * 1000).toISOString().slice(0, 19);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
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
  for (const r of ['orders', 'wallets', 'refunds', 'reports', 'settings', 'signup-codes']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh', 'index.js')));
  app.use('/api/pos/thanh-toan', require(path.join(MAY_CHU, 'routes', 'thanh-toan.js')));   // G1: phiên thanh toán giữ ví (giuCho.taoPhien)
  app.use('/api/pos/v2/customers', require(path.join(MAY_CHU, 'routes', 'customers-v2.js')));   // G2: số dư quầy (docKhach)
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const vi_ = require(path.join(MAY_CHU, 'routes', 'wallets.js'));
  const { capMaQuay } = require(path.join(MAY_CHU, 'utils', 'maKhach.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const { BAT_BIEN } = require(path.join(MAY_CHU, '..', 'cong_cu', 'gia_lap', 'bat_bien.js'));
  const { getNow, getToday, addDaysToDateString } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => { try { return Number(Object.values((await mot(sql, a)) || { x: NaN })[0]); } catch { return NaN; } };
  const nguoi = async (ten, vai) => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)",
    [ten, ten, vai])).lastInsertRowid);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const THE_CHU = ky(chu.id), THE_QL = ky(await nguoi('ql_viqua1', 'manager'));
  const PIN = '1357';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu_viqua1', ?)",
    [require(path.join(GOC, 'node_modules', 'bcryptjs')).hashSync(PIN, 4), getToday() + 'T00:00:00']);
  const goi = async (method, url, body, the = THE_CHU) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', ...(the ? { Authorization: 'Bearer ' + the } : {}) } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false']]) await datCaiDat(key, v);
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 21000 WHERE id = ?', [sp[0].id]);
  const mon = () => ({ product_id: sp[0].id, sx_product_type: sp[0].sx_product_type, sx_product_id: sp[0].sx_product_id, quantity: 1 });
  let soSdt = 0;
  const sdtMoi = () => '0939' + String(500000 + (++soSdt));
  // Đơn trừ ví (đơn quầy trả tài khoản — cùng thân taoDonGoc mà chốt phiên có PIN đi qua).
  const banVi = async (sdt, viTra, tienMat = 21000 - viTra, them = {}) => {
    imLang();
    try {
      const x = await donCu(MAY_CHU, { customer_phone: sdt, customer_name: 'Khách VI-QUA-1', items: [mon()], payment_method: tienMat > 0 ? 'cash' : 'balance',
        cash_amount: tienMat, balance_amount: viTra, ...them });
      return { ...x.body, status: x.status };
    } finally { noiLai(); }
  };
  const vi = async (sdt) => {
    try { const w = await mot('SELECT balance, thuong, qua, qua_het_han FROM pos_wallets WHERE phone = ?', [sdt]);
      return { so_du: Number(w?.balance || 0), thuong: Number(w?.thuong || 0), qua: Number(w?.qua || 0), het_han: w?.qua_het_han ?? null }; }
    catch { const w = await mot('SELECT balance, thuong FROM pos_wallets WHERE phone = ?', [sdt]); return { so_du: Number(w?.balance || 0), thuong: Number(w?.thuong || 0), qua: NaN, het_han: null }; }
  };
  const viChu = (v) => `số dư ${v.so_du} · thưởng ${v.thuong} · quà ${v.qua} · hạn ${v.het_han}`;
  const ghi = (o) => vi_.trongGiaoDich((tx) => vi_.ghiVi(tx, { nguoi: 'thu_viqua1', ten: 'Khách VI-QUA-1', ...o }));
  // Dựng ví: tiền nạp (nạp tay), thưởng (dòng nạp có thưởng như bán gói nạp), quà (dòng phát quà — luật của bản vá: loai 'qua_chao_mung' + qua + hạn).
  const dungVi = async (sdt, { nap = 0, thuong = 0, qua = 0, han = doiGiay(getNow(), 14 * 86400) } = {}) => {
    imLang();
    try {
      if (nap || thuong) await ghi({ phone: sdt, loai: 'topup', soTien: nap + thuong, thuong, cot: 'total_topup', soCot: nap + thuong });
      if (qua) await ghi({ phone: sdt, loai: 'qua_chao_mung', soTien: qua, qua, quaHetHan: han });
    } finally { noiLai(); }
  };
  const dongSo = (sdt, loai) => db.query('SELECT type, amount, thuong, qua, order_id, notes FROM pos_balance_transactions WHERE customer_phone = ? AND type = ? ORDER BY id', [sdt, loai])
    .catch(() => []);
  const diemDon = (id) => so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [id]);
  const q = (sql, a) => db.query(sql, a);
  const lechBB = async () => {
    const ra = [];
    for (const t of ['I4', 'I5', 'I6', 'I11']) { try { ra.push(...(await BAT_BIEN[t](q, {})).map((x) => `${t} ${x}`)); } catch (e) { ra.push(`${t} sập: ${e.message}`); } }
    return ra;
  };
  // Đăng ký App: quầy cấp mã → App xác minh (khách MỚI phải gửi tên + xưng hô).
  const dangKy = async (sdt) => {
    const { ma } = await capMaQuay(sdt, 'thu_viqua1', '127.0.0.1');
    return goi('POST', '/kh/dang-nhap/xac-minh', { sdt, ma, ten: 'Khách App ' + sdt.slice(-3), xung_ho: 'chi' }, null);
  };
  const caiDat = (o, the = THE_CHU) => goi('PUT', '/pos/settings', { settings: o }, the);

  console.log('\nTHỬ VI-QUA-1 — quà chào mừng trong ví');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[M] Bước nâng cấp 061: ngăn quà của ví + sổ, phần quà của đơn, bảng dấu đã nhận (không lưu SĐT)');
  await thu('M', async () => {
    const cot = async (bang) => (await db.query(`PRAGMA table_info(${bang})`)).map((c) => c.name);
    k('M1 có pos_wallets.qua + qua_het_han, pos_balance_transactions.qua, pos_orders.qua_amount, bảng pos_qua_da_nhan',
      (await cot('pos_wallets')).includes('qua') && (await cot('pos_wallets')).includes('qua_het_han') && (await cot('pos_balance_transactions')).includes('qua')
        && (await cot('pos_orders')).includes('qua_amount') && (await so("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'pos_qua_da_nhan'")) === 1);
    const { chayNangCap } = require(path.join(MAY_CHU, 'nang_cap', 'chay.js'));
    imLang(); const lai = await chayNangCap(db); noiLai();
    k('M2 chạy lại bộ nâng cấp → không hỏng, bước 061 một lần', !lai.hong && (await so("SELECT COUNT(*) FROM pos_nang_cap WHERE ten = '061_qua_chao_mung'")) === 1, JSON.stringify(lai));
    const src = fs.readFileSync(path.join(MAY_CHU, 'routes', 'backup.js'), 'utf8');
    const iKP = src.indexOf('const BANG_KHONG_KHOI_PHUC'), khongKP = iKP >= 0 ? src.slice(iKP, src.indexOf('];', iKP)) : '';
    k('M3 pos_qua_da_nhan trong sao lưu và KHÔNG khôi phục bằng file (file cũ không xoá được dấu đã nhận)',
      /name: 'pos_qua_da_nhan'/.test(src) && khongKP.includes("'pos_qua_da_nhan'"));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A1] Cài đặt: mặc định trống + tắt; chưa đủ số thì không bật; chỉ chủ quán đổi');
  await thu('A1', async () => {
    const s0 = sdtMoi();
    const r0 = await dangKy(s0);
    k('A1a mặc định (chưa cài gì) → đăng ký App mới vẫn chạy, ví KHÔNG có quà', r0.status === 200 && (await vi(s0)).so_du === 0, moTa(r0));
    const a = await caiDat({ qua_chao_mung_bat: '1' });
    const b = await caiDat({ qua_chao_mung_bat: '1', qua_chao_mung_so_tien: '30000' });
    const c = await caiDat({ qua_chao_mung_bat: '1', qua_chao_mung_so_tien: '30000', qua_chao_mung_so_ngay: '0' });
    const d = await caiDat({ qua_chao_mung_bat: '1', qua_chao_mung_so_tien: '-5', qua_chao_mung_so_ngay: '14' });
    k('A1b bật khi trống / thiếu số ngày / số ngày 0 / số tiền âm → 400 CAI_DAT_KHONG_HOP_LE, chưa bật',
      [a, b, c, d].every((r) => r.status === 400 && r.code === 'CAI_DAT_KHONG_HOP_LE') && (await so("SELECT COUNT(*) FROM pos_settings WHERE key = 'qua_chao_mung_bat' AND value = '1'")) === 0,
      [a, b, c, d].map(moTa).join(' | '));
    // Quản lý CÓ quyền manage_settings (qua được cổng quyền) — ca chỉ vi phạm đúng phép "chỉ chủ quán" (K3).
    await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
    const e0 = await caiDat({ voucher_toi_da: '3' }, THE_QL);
    const e = await caiDat({ qua_chao_mung_bat: '1', qua_chao_mung_so_tien: '30000', qua_chao_mung_so_ngay: '14' }, THE_QL);
    const e2 = await caiDat({ qua_chao_mung_so_tien: '50000' }, THE_QL);
    k('A1c quản lý (có quyền sửa cài đặt — đối chứng voucher_toi_da 200) đổi bất kỳ khoá qua_chao_mung_* → 403 CHI_CHU_QUAN, không ghi',
      e0.status === 200 && [e, e2].every((r) => r.status === 403 && r.code === 'CHI_CHU_QUAN')
        && (await so("SELECT COUNT(*) FROM pos_settings WHERE key LIKE 'qua_chao_mung_%'")) === 0, [e0, e, e2].map(moTa).join(' | '));
    const f = await caiDat({ qua_chao_mung_bat: '1', qua_chao_mung_so_tien: '30000', qua_chao_mung_so_ngay: '14' });
    const g = await caiDat({ qua_chao_mung_so_tien: '' });
    k('A1d chủ quán bật 30.000 · 14 ngày → 200; đang bật mà xoá số tiền → 400 (không để "bật mà trống")',
      f.status === 200 && g.status === 400 && g.code === 'CAI_DAT_KHONG_HOP_LE', `${moTa(f)} · ${moTa(g)}`);
    // Soát vòng 3 (lỗi 3): mỗi vế kiểm một ca mà CHỈ vế đó vi phạm — đang TẮT (vế "bật mà thiếu số" không kích hoạt).
    const tat = await caiDat({ qua_chao_mung_bat: '0' });
    const h1 = await caiDat({ qua_chao_mung_so_tien: '-5' });
    const h2 = await caiDat({ qua_chao_mung_so_ngay: 'abc' });
    const h3 = await caiDat({ qua_chao_mung_bat: 'true' });
    const h4 = await caiDat({ qua_chao_mung_so_tien: '' });   // K5: đang tắt thì xoá trống được
    const giuNguyen = (await so("SELECT COUNT(*) FROM pos_settings WHERE key = 'qua_chao_mung_so_ngay' AND value = '14'")) === 1
      && (await so("SELECT COUNT(*) FROM pos_settings WHERE key = 'qua_chao_mung_bat' AND value = '0'")) === 1;
    const lai = await caiDat({ qua_chao_mung_bat: '1', qua_chao_mung_so_tien: '30000', qua_chao_mung_so_ngay: '14' });
    k('A1e đang TẮT: số tiền −5 → 400; số ngày "abc" → 400; bật "true" → 400 (chỉ "0" / "1"); xoá trống số tiền → 200; giá trị cũ giữ nguyên',
      tat.status === 200 && [h1, h2, h3].every((r) => r.status === 400 && r.code === 'CAI_DAT_KHONG_HOP_LE') && h4.status === 200 && giuNguyen && lai.status === 200,
      [tat, h1, h2, h3, h4, lai].map(moTa).join(' | '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A2] Ai nhận: khách mới THẬT đăng ký App lần đầu — một lần / SĐT, kể cả xoá tài khoản rồi đăng ký lại');
  const S_MOI = sdtMoi();
  await thu('A2', async () => {
    const truoc = getNow();
    const r = await dangKy(S_MOI);
    const v = await vi(S_MOI), dong = await dongSo(S_MOI, 'qua_chao_mung');
    const hanDung = v.het_han && v.het_han >= doiGiay(truoc, 14 * 86400) && v.het_han <= doiGiay(getNow(), 14 * 86400);
    k('A2a SĐT mới đăng ký App → ví 30.000 toàn quà, hạn = lúc nhận + 14 ngày, MỘT dòng sổ qua_chao_mung',
      r.status === 200 && v.so_du === 30000 && v.qua === 30000 && v.thuong === 0 && hanDung && dong.length === 1 && Number(dong[0].amount) === 30000 && Number(dong[0].qua) === 30000,
      `${moTa(r)} · ${viChu(v)} · ${JSON.stringify(dong)}`);
    const sCu = sdtMoi();
    const dCu = await goi('POST', '/pos/orders', { customer_phone: sCu, customer_name: 'Khách cũ', items: [mon()], payment_method: 'cash', cash_amount: 21000 });
    await db.run('DELETE FROM pos_customers WHERE phone = ?', [sCu]);   // khách mua ở quầy KHÔNG có hồ sơ → hồ sơ App tạo mới nhưng SĐT đã có đơn
    const r2 = await dangKy(sCu);
    k('A2b SĐT đã có đơn (chưa huỷ) trước, hồ sơ tạo mới lúc đăng ký App → KHÔNG quà', dCu.status === 200 && r2.status === 200 && (await vi(sCu)).so_du === 0,
      `${moTa(dCu)} · ${moTa(r2)} · ${viChu(await vi(sCu))}`);
    const sHuy = sdtMoi();
    const dHuy = await goi('POST', '/pos/orders', { customer_phone: sHuy, customer_name: 'Khách huỷ', items: [mon()], payment_method: 'cash', cash_amount: 21000 });
    const h = await goi('PUT', `/pos/orders/${dHuy.order?.id}/cancel`, { ly_do_ma: 'bam_nham' });
    await db.run('DELETE FROM pos_customers WHERE phone = ?', [sHuy]);
    const r3 = await dangKy(sHuy);
    k('A2c (K5) SĐT chỉ có đơn ĐÃ HUỶ → vẫn là khách mới thật, CÓ quà 30.000', h.status === 200 && r3.status === 200 && (await vi(sHuy)).qua === 30000,
      `${moTa(h)} · ${moTa(r3)} · ${viChu(await vi(sHuy))}`);
    const sQuay = sdtMoi();
    await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách quầy', ?)", [sQuay, getNow()]);
    const r4 = await dangKy(sQuay);
    k('A2d khách đã có hồ sơ (quầy tạo) đăng nhập App lần đầu → KHÔNG quà', r4.status === 200 && (await vi(sQuay)).so_du === 0, moTa(r4));
    const sDua = sdtMoi();
    const { ma: maA } = await capMaQuay(sDua, 'thu_viqua1', '127.0.0.1');
    let r5b = null;
    co.mocTruocTx = async () => { r5b = await dangKy(sDua); };   // người thứ hai đăng ký TRỌN giữa lúc người đầu đọc và lúc người đầu ghi
    const r5a = await goi('POST', '/kh/dang-nhap/xac-minh', { sdt: sDua, ma: maA, ten: 'Khách đua', xung_ho: 'anh' }, null);
    co.mocTruocTx = null;
    k('A2e hai lần đăng ký chồng nhau cùng SĐT → đúng MỘT dòng phát quà, ví 30.000',
      r5b?.status === 200 && r5a.status === 200 && (await dongSo(sDua, 'qua_chao_mung')).length === 1 && (await vi(sDua)).so_du === 30000,
      `${r5b && moTa(r5b)} · ${moTa(r5a)} · ${(await dongSo(sDua, 'qua_chao_mung')).length} dòng`);
    // Giả lập xoá tài khoản (XOA-TK-1: ẩn danh hoá — hồ sơ đi, sổ / ví đổi SĐT) rồi đăng ký lại.
    await db.run('DELETE FROM pos_customers WHERE phone = ?', [sDua]);
    const an = 'an_' + (await so('SELECT id FROM pos_wallets WHERE phone = ?', [sDua]));   // ví và sổ cùng một tên ẩn danh (ví = sổ vẫn đúng)
    await db.run('UPDATE pos_balance_transactions SET customer_phone = ? WHERE customer_phone = ?', [an, sDua]);
    await db.run('UPDATE pos_wallets SET phone = ? WHERE phone = ?', [an, sDua]);
    const r6 = await dangKy(sDua);
    k('A2f xoá tài khoản rồi đăng ký lại cùng SĐT → hồ sơ mới nhưng KHÔNG nhận quà lần hai', r6.status === 200 && (await vi(sDua)).so_du === 0, `${moTa(r6)} · ${viChu(await vi(sDua))}`);
    const dau = await db.query('SELECT * FROM pos_qua_da_nhan').catch(() => []);
    const tran = JSON.stringify(dau);
    k('A2g bảng dấu đã nhận có dòng cho mỗi lần phát, KHÔNG chứa SĐT trần', dau.length >= 3 && ![S_MOI, sHuy, sDua].some((s) => tran.includes(s) || tran.includes(s.slice(1))),
      `${dau.length} dòng`);
    await caiDat({ qua_chao_mung_bat: '0' });
    const sTat = sdtMoi();
    const r7 = await dangKy(sTat);
    await caiDat({ qua_chao_mung_bat: '1' });
    k('A2h chủ quán TẮT → SĐT mới đăng ký không quà (bật lại chạy tiếp)', r7.status === 200 && (await vi(sTat)).so_du === 0, moTa(r7));
    // Soát vòng 2: quầy tạo hồ sơ ĐÚNG lúc giữa lần App đọc "chưa có khách" và lần App ghi → taoKhach trả { trung: true, khach } → KHÔNG phải khách mới.
    const sTrung = sdtMoi();
    const { ma: maT } = await capMaQuay(sTrung, 'thu_viqua1', '127.0.0.1');
    co.mocTruocTx = async () => { await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách quầy chen', ?)", [sTrung, getNow()]); };
    const r8 = await goi('POST', '/kh/dang-nhap/xac-minh', { sdt: sTrung, ma: maT, ten: 'Khách App trùng', xung_ho: 'chi' }, null);
    co.mocTruocTx = null;
    k('A2i quầy tạo hồ sơ chen giữa lúc App đọc và ghi (hồ sơ TRÙNG) → đăng nhập 200, KHÔNG quà, không dòng qua_chao_mung',
      r8.status === 200 && (await vi(sTrung)).so_du === 0 && (await dongSo(sTrung, 'qua_chao_mung')).length === 0,
      `${moTa(r8)} · ${viChu(await vi(sTrung))} · ${(await dongSo(sTrung, 'qua_chao_mung')).length} dòng`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B1] Hạn: số dùng được gồm quà CÒN hạn; đúng mốc hạn = hết; hết hạn tự bớt khi đọc, ghi MỘT dòng sổ');
  await thu('B1', async () => {
    const s = sdtMoi(), now = getNow();
    await dungVi(s, { nap: 10000, qua: 30000, han: doiGiay(now, 30) });
    const truoc = await vi_.khaDungVi?.(db, s, { luc: doiGiay(now, 29) });
    const dung = await vi_.khaDungVi?.(db, s, { luc: doiGiay(now, 30) });
    k('B1a khả dụng ngay trước hạn (−1 giây) = 40.000 (gồm quà); đúng mốc hạn = 10.000 (quà hết)', truoc === 40000 && dung === 10000, `${truoc} · ${dung}`);
    await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone = ?', [doiGiay(now, -1), s]).catch(() => {});
    const g1 = await goi('GET', `/pos/wallets/${s}`);
    const g2 = await goi('GET', `/pos/wallets/${s}`);
    const het = await dongSo(s, 'qua_het_han'), v = await vi(s);
    k('B1b đọc ví sau hạn → kha_dung 10.000; ghi MỘT dòng qua_het_han −30.000 "Quà chào mừng hết hạn" (đọc hai lần vẫn một dòng); ví còn 10.000, quà 0',
      g1.kha_dung === 10000 && g2.kha_dung === 10000 && het.length === 1 && Number(het[0].amount) === -30000 && Number(het[0].qua) === -30000
        && /Quà chào mừng hết hạn/.test(het[0].notes || '') && v.so_du === 10000 && v.qua === 0,
      `${g1.kha_dung} · ${g2.kha_dung} · ${JSON.stringify(het)} · ${viChu(v)}`);
    const s2 = sdtMoi();
    await dungVi(s2, { nap: 10000, qua: 30000 });
    await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone = ?', [doiGiay(getNow(), -1), s2]).catch(() => {});
    const b = await banVi(s2, 21000, 0);
    k('B1c trả đơn 21.000 bằng ví có quà đã hết hạn (chưa ai đọc) → 400 SO_DU_KHONG_DU (khả dụng 10.000), quà không bị dùng',
      b.status === 400 && b.code === 'SO_DU_KHONG_DU' && (await dongSo(s2, 'purchase')).length === 0, moTa(b));
    // Ví đủ tiền NẠP nên kiểm đủ trước giao dịch qua; quà đã hết hạn (chưa ai đọc) → ghiVi chốt hết hạn TRƯỚC khi chia: dòng trả đơn không lấy quà.
    const s3 = sdtMoi();
    await dungVi(s3, { nap: 30000, qua: 30000 });
    await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone = ?', [doiGiay(getNow(), -1), s3]).catch(() => {});
    const b3 = await banVi(s3, 21000, 0);
    const d3 = (await dongSo(s3, 'purchase'))[0], h3 = await dongSo(s3, 'qua_het_han'), v3 = await vi(s3);
    k('B1e ví nạp 30.000 + quà 30.000 đã hết hạn (chưa ai đọc) trả 21.000 → 200; dòng qua_het_han −30.000 TRƯỚC, dòng trả đơn quà 0; ví còn 9.000, quà 0',
      b3.status === 200 && Number(d3?.qua) === 0 && h3.length === 1 && Number(h3[0].amount) === -30000 && v3.so_du === 9000 && v3.qua === 0,
      `${moTa(b3)} · ${JSON.stringify(d3)} · ${JSON.stringify(h3)} · ${viChu(v3)}`);
    k('B1d bất biến I4 · I5 · I6 · I11 = 0 lệch (ví = sổ, loại dòng quà là loại đã biết)', (await lechBB()).length === 0, (await lechBB()).join(' | '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B2] Trả đơn: trừ quà TRƯỚC, phần còn lại chia nạp / thưởng như cũ; ví mẹ cũng vậy');
  const S_B2 = sdtMoi();
  let DON_B2 = null;
  await thu('B2', async () => {
    await dungVi(S_B2, { nap: 5000, thuong: 1000, qua: 3000 });
    const b = await banVi(S_B2, 7000, 14000);
    DON_B2 = b.order?.id;
    const v = await vi(S_B2), d = (await dongSo(S_B2, 'purchase'))[0];
    k('B2a ví {quà 3.000 · thưởng 1.000 · nạp 5.000} trả 7.000 → quà −3.000, thưởng −667, nạp −3.333 (tính tay); ví còn 2.000 = thưởng 333 + nạp 1.667',
      b.status === 200 && Number(d?.amount) === -7000 && Number(d?.qua) === -3000 && Number(d?.thuong) === -667 && v.so_du === 2000 && v.qua === 0 && v.thuong === 333,
      `${moTa(b)} · ${JSON.stringify(d)} · ${viChu(v)}`);
    k('B2b đơn ghi qua_amount = 3.000', (await so('SELECT qua_amount FROM pos_orders WHERE id = ?', [DON_B2])) === 3000);
    const s2 = sdtMoi();
    await dungVi(s2, { nap: 10000, qua: 30000 });
    const b2 = await banVi(s2, 5000, 16000);
    const v2 = await vi(s2), d2 = (await dongSo(s2, 'purchase'))[0];
    k('B2c trả 5.000 < quà → chỉ quà giảm (quà 25.000, nạp 10.000 nguyên)', b2.status === 200 && Number(d2?.qua) === -5000 && v2.qua === 25000 && v2.so_du === 35000,
      `${moTa(b2)} · ${viChu(v2)}`);
    const me = sdtMoi(), con = sdtMoi();
    await dungVi(me, { nap: 10000, qua: 8000 });
    await db.run("INSERT INTO pos_customers (phone, name, parent_phone) VALUES (?, 'Con', ?) ON CONFLICT(phone) DO UPDATE SET parent_phone = excluded.parent_phone", [con, me]);
    const b3 = await banVi(con, 0, 9000, { parent_phone: me, parent_balance_amount: 12000 });
    const vm = await vi(me);
    k('B2d ví mẹ {quà 8.000 · nạp 10.000} trả hộ 12.000 → quà mẹ −8.000 trước, nạp −4.000; đơn qua_amount 8.000',
      b3.status === 200 && vm.qua === 0 && vm.so_du === 6000 && (await so('SELECT qua_amount FROM pos_orders WHERE id = ?', [b3.order?.id])) === 8000,
      `${moTa(b3)} · ${viChu(vm)}`);
    const s4 = sdtMoi();
    await dungVi(s4, { nap: 9000, thuong: 1000 });
    const b4 = await banVi(s4, 4000, 17000);
    const d4 = (await dongSo(s4, 'purchase'))[0];
    k('B2e (K5) ví KHÔNG quà trả 4.000 → thưởng −400, nạp −3.600 y luật cũ; đơn qua_amount 0',
      b4.status === 200 && Number(d4?.thuong) === -400 && Number(d4?.qua || 0) === 0 && (await so('SELECT qua_amount FROM pos_orders WHERE id = ?', [b4.order?.id])) === 0,
      `${moTa(b4)} · ${JSON.stringify(d4)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B3] Quà KHÔNG mua gói trả trước (thẻ / nạp đã chỉ tiền thật); tiền nạp vẫn mua gói được');
  await thu('B3', async () => {
    const goiId = Number((await db.run("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES ('VQ1', 'Gói VQ', 20000, 'ly', 10, 1)")).lastInsertRowid);
    const muaGoi = async (sdt) => {
      imLang();
      try {
        const x = await donCu(MAY_CHU, { customer_phone: sdt, customer_name: 'Khách gói', items: [], package_buy: { package_id: goiId, total_qty: 10, pkg_qty: 1 },
          payment_method: 'balance', cash_amount: 0, balance_amount: 20000 });
        return { ...x.body, status: x.status };
      } finally { noiLai(); }
    };
    const s = sdtMoi();
    await dungVi(s, { qua: 30000 });
    const r = await muaGoi(s);
    k('B3a ví chỉ có quà 30.000 mua gói 20.000 bằng ví → 400 SO_DU_KHONG_DU, quà nguyên', r.status === 400 && r.code === 'SO_DU_KHONG_DU' && (await vi(s)).qua === 30000, moTa(r));
    const s2 = sdtMoi();
    await dungVi(s2, { nap: 25000, qua: 30000 });
    const r2 = await muaGoi(s2);
    const v2 = await vi(s2);
    k('B3b (K5) ví nạp 25.000 + quà 30.000 mua gói 20.000 → 200, trừ NẠP, quà nguyên 30.000', r2.status === 200 && v2.qua === 30000 && v2.so_du === 35000, `${moTa(r2)} · ${viChu(v2)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B4] Huỷ / hoàn đơn đã dùng quà: trả phần quà theo tỷ lệ nếu còn hạn; hết hạn thì thôi (ghi dòng hết hạn)');
  await thu('B4', async () => {
    // Đơn B2a: ví trừ 7.000 (quà 3.000, thưởng 667). Cộng lại 5.000 rồi 2.000 theo đơn (khuôn hoàn từng phần — đền bù / duyệt hoàn đi cùng nhánh ghiVi).
    imLang();
    try {
      await ghi({ phone: S_B2, loai: 'compensation', soTien: 5000, orderId: DON_B2 });
      await ghi({ phone: S_B2, loai: 'compensation', soTien: 2000, orderId: DON_B2 });
    } finally { noiLai(); }
    const dd = await dongSo(S_B2, 'compensation'), v = await vi(S_B2);
    k('B4a cộng lại 5.000 → quà +2.143 (5000×3000/7000 = 2142,857…), thưởng +476; cộng nốt 2.000 → quà +857, thưởng +191 (tính tay); ví 9.000 = quà 3.000 + thưởng 667 + nạp',
      dd.length === 2 && Number(dd[0].qua) === 2143 && Number(dd[0].thuong) === 476 && Number(dd[1].qua) === 857 && Number(dd[1].thuong) === 191
        && v.qua === 3000 && v.thuong === 1000 && v.so_du === 9000,
      `${JSON.stringify(dd)} · ${viChu(v)}`);
    const s = sdtMoi();
    await dungVi(s, { nap: 10000, qua: 30000 });
    const b = await banVi(s, 21000, 0);
    const h = await goi('PUT', `/pos/orders/${b.order?.id}/cancel`, { ly_do_ma: 'khach_doi_y' });
    const v2 = await vi(s);
    k('B4b huỷ đơn trả 21.000 (quà 21.000) khi quà còn hạn → quà về đủ 30.000, ví 40.000', b.status === 200 && h.status === 200 && v2.qua === 30000 && v2.so_du === 40000,
      `${moTa(b)} · ${moTa(h)} · ${viChu(v2)}`);
    const s3 = sdtMoi();
    await dungVi(s3, { nap: 10000, qua: 30000 });
    const b3 = await banVi(s3, 21000, 0);
    await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone = ?', [doiGiay(getNow(), -1), s3]).catch(() => {});
    const h3 = await goi('PUT', `/pos/orders/${b3.order?.id}/cancel`, { ly_do_ma: 'khach_doi_y' });
    const v3 = await vi(s3), het = await dongSo(s3, 'qua_het_han'), hoan = await dongSo(s3, 'refund');
    const tongHet = het.reduce((t, d) => t + Number(d.amount), 0);
    k('B4c huỷ sau khi quà hết hạn → dòng hoàn ghi phần quà 21.000; dòng qua_het_han cộng −30.000 (quà còn 9.000 lúc mở + 21.000 vừa trả về); ví = 10.000 tiền nạp',
      b3.status === 200 && h3.status === 200 && hoan.length === 1 && Number(hoan[0].qua) === 21000 && het.length >= 1 && tongHet === -30000
        && v3.so_du === 10000 && v3.qua === 0,
      `${moTa(h3)} · ${JSON.stringify(hoan)} · ${JSON.stringify(het)} · ${viChu(v3)}`);
    // Trần "quà + thưởng ≤ khoản cộng": ví {quà 1.001 · thưởng 1.001 · nạp 0} trả 2.002; cộng lại 1.001 → mỗi ngăn 1001×1001/2002 = 500,5 → làm tròn 501 + 501
    // = 1.002 > 1.001. Đúng: quà 501 (chia trước), thưởng kẹp 1.001 − 501 = 500 (tính tay); ví 1.001 = quà 501 + thưởng 500 + nạp 0 (không âm).
    const s4 = sdtMoi();
    await dungVi(s4, { thuong: 1001, qua: 1001 });
    const b4 = await banVi(s4, 2002, 21000 - 2002);
    imLang();
    try { await ghi({ phone: s4, loai: 'compensation', soTien: 1001, orderId: b4.order?.id }); } finally { noiLai(); }
    const d4 = (await dongSo(s4, 'compensation'))[0], v4 = await vi(s4);
    k('B4d (trần) ví {quà 1.001 · thưởng 1.001} trả 2.002, cộng lại 1.001 → quà +501, thưởng +500 (kẹp, tính tay); ví 1.001 = quà 501 + thưởng 500, tiền nạp không âm',
      b4.status === 200 && Number(d4?.qua) === 501 && Number(d4?.thuong) === 500 && v4.so_du === 1001 && v4.qua === 501 && v4.thuong === 500,
      `${moTa(b4)} · ${JSON.stringify(d4)} · ${viChu(v4)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B5] Điểm: phần trả bằng quà KHÔNG tích điểm, hoàn phần quà KHÔNG trừ điểm');
  await thu('B5', async () => {
    const s = sdtMoi();
    await dungVi(s, { qua: 15000 });
    const b = await banVi(s, 15000, 6000);
    k('B5a đơn 21.000 = quà 15.000 + tiền mặt 6.000 → 6 điểm (như đơn 6.000), không 21', b.status === 200 && (await diemDon(b.order?.id)) === 6, `${moTa(b)} · ${await diemDon(b.order?.id)} điểm`);
    const yc = await goi('POST', '/pos/refunds', { order_id: b.order?.id, reason: 'thử' });
    const dy = await goi('POST', `/pos/refunds/${yc.refund_id}/approve`, {});
    k('B5b duyệt hoàn phần ví (toàn quà 15.000) → KHÔNG trừ điểm (phần tiền mặt giữ 6 điểm); quà về 15.000',
      yc.status === 200 && dy.status === 200 && (await diemDon(b.order?.id)) === 6 && (await vi(s)).qua === 15000, `${moTa(yc)} · ${moTa(dy)} · ${await diemDon(b.order?.id)} điểm`);
    const s2 = sdtMoi();
    await dungVi(s2, { nap: 21000 });
    const b2 = await banVi(s2, 21000, 0);
    k('B5c (K5) đơn 21.000 trả bằng tiền nạp → 21 điểm như hôm nay', b2.status === 200 && (await diemDon(b2.order?.id)) === 21, `${await diemDon(b2.order?.id)} điểm`);
    // Soát vòng 3 (lỗi 1): B5d chạy THẬT đường nhận điểm mã bill (thay ca dò chữ). Nhân điểm ×2: đơn quà 15.000 + tiền mặt 6.000 → điểm gốc 6,
    // nhận mã cộng BÙ tới 6 × 2 = 12 (cộng 6) — tính tay; nếu phần quà bị tính điểm: gốc 21 → 42, cộng 36.
    for (const [key, v] of [['nhandiem_enabled', 1], ['nhandiem_he_so', 2]]) await datCaiDat(key, v);
    const s3 = sdtMoi();
    await dungVi(s3, { qua: 15000 });
    const b3 = await banVi(s3, 15000, 6000);
    const ma3 = b3.order?.signup_code;
    const n3 = ma3 ? await goi('POST', '/pos/signup-codes/nhan-diem', { code: ma3, phone: s3 }) : { status: 'không mã bill' };
    k('B5d nhận điểm bằng mã bill (×2) trên đơn quà 15.000 + tiền mặt 6.000 → cộng bù 6, tổng điểm đơn 12 (tính tay), không 42',
      b3.status === 200 && n3.status === 200 && n3.diem_cong === 6 && (await diemDon(b3.order?.id)) === 12,
      `${moTa(b3)} · mã ${ma3} · ${moTa(n3)} cộng ${n3.diem_cong} · ${await diemDon(b3.order?.id)} điểm`);
    // Soát vòng 3 (lỗi 2): bất biến I8 (điểm đúng theo tiền trả) chạy trên CHÍNH hai đơn có quà — 0 lệch.
    const i8 = (await BAT_BIEN.I8(q, {})).filter((x) => [b.order?.code, b3.order?.code].some((c) => c && x.includes(c)));
    k('B5e bất biến I8 trên hai đơn có quà (đã hoàn quà; đã nhận mã bill) → 0 lệch', !!b.order?.code && !!b3.order?.code && i8.length === 0, i8.join(' | '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B6] Không đổi ra tiền: điều chỉnh âm không lấy phần quà');
  await thu('B6', async () => {
    const s = sdtMoi();
    await dungVi(s, { nap: 10000, qua: 30000 });
    const a = await goi('POST', '/pos/wallets/adjust', { phone: s, amount: -20000, reason: 'thử rút', pin: PIN });
    const b = await goi('POST', '/pos/wallets/adjust', { phone: s, amount: -10000, reason: 'thử trừ', pin: PIN });
    const v = await vi(s);
    k('B6a điều chỉnh −20.000 trên ví nạp 10.000 + quà 30.000 → 400 SO_DU_KHONG_DU; −10.000 → 200, quà nguyên 30.000',
      a.status === 400 && a.code === 'SO_DU_KHONG_DU' && b.status === 200 && v.qua === 30000 && v.so_du === 30000, `${moTa(a)} · ${moTa(b)} · ${viChu(v)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C1] Sổ sách 3 ô: quà đã dùng (không là doanh thu thật), giữ hộ có quà còn hạn; ngày / tuần / tháng');
  await thu('C1', async () => {
    const hn = getToday(), ky = [[hn, hn], [addDaysToDateString(hn, -6), hn], [hn.slice(0, 8) + '01', hn]];
    const doc = async () => Promise.all(ky.map(([tu, den]) => doiSoat.soSach(tu, den)));
    const truoc = await doc();
    const s = sdtMoi();
    await dungVi(s, { qua: 30000 });
    const b = await banVi(s, 15000, 6000);
    const sau = await doc();
    const lech = sau.map((x, i) => ({
      dung: Number(x.ban_hang?.qua_chao_mung_da_dung) - Number(truoc[i].ban_hang?.qua_chao_mung_da_dung),
      dt: x.ban_hang.doanh_thu_that - truoc[i].ban_hang.doanh_thu_that,
      con: Number(x.giu_ho?.qua_chao_mung) - Number(truoc[i].giu_ho?.qua_chao_mung),
      nap: x.giu_ho.tien_nap - truoc[i].giu_ho.tien_nap, tong: x.giu_ho.tong - truoc[i].giu_ho.tong }));
    k('C1a phát 30.000 + đơn 21.000 (quà 15.000): mỗi kỳ ngày / tuần / tháng — quà đã dùng +15.000, doanh thu thật +6.000, giữ hộ quà +15.000, tiền nạp +0',
      b.status === 200 && lech.every((l) => l.dung === 15000 && l.dt === 6000 && l.con === 15000 && l.nap === 0 && l.tong === 15000), JSON.stringify(lech));
    await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone = ?', [doiGiay(getNow(), -1), s]).catch(() => {});
    const hetChuaGhi = await doiSoat.soSach(hn, hn);
    k('C1b quà hết hạn CHƯA ghi dòng (chưa ai đọc ví) → giữ hộ hôm nay đã bớt 15.000 (sổ sách chỉ đọc, không ghi)',
      Number(hetChuaGhi.giu_ho?.qua_chao_mung) === Number(truoc[0].giu_ho?.qua_chao_mung) && hetChuaGhi.giu_ho.tong === truoc[0].giu_ho.tong
        && (await dongSo(s, 'qua_het_han')).length === 0,
      `${hetChuaGhi.giu_ho?.qua_chao_mung} vs ${truoc[0].giu_ho?.qua_chao_mung}`);
    const doi = await goi('POST', `/pos/wallets/${S_MOI}/reconcile`, {});
    k('C1c đối soát một ví (số dư := tổng sổ) giữ ngăn quà = Σ phần quà của sổ', doi.status === 200 && (await vi(S_MOI)).qua === 30000 && (await vi(S_MOI)).so_du === 30000,
      `${moTa(doi)} · ${viChu(await vi(S_MOI))}`);
    // Soát vòng 1: xem lại KỲ CŨ sau khi ví đã chốt hết hạn (dòng qua_het_han mang ngày HÔM NAY, sau `den`) → cùng một số như trước khi chốt.
    const homQua = addDaysToDateString(hn, -1), s5 = sdtMoi();
    await dungVi(s5, { qua: 30000 });
    await db.run('UPDATE pos_balance_transactions SET created_at = ? WHERE customer_phone = ?', [homQua + 'T09:00:00', s5]);
    await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone = ?', [homQua + 'T12:00:00', s5]).catch(() => {});
    const kyCu1 = await doiSoat.soSach(homQua, homQua);
    await goi('GET', `/pos/wallets/${s5}`);   // đọc ví hôm nay → chốt hết hạn (ghi dòng qua_het_han hôm nay)
    const kyCu2 = await doiSoat.soSach(homQua, homQua);
    k('C1e kỳ hôm qua (quà hết hạn 12:00 hôm qua): trước và sau khi ví bị chốt hết hạn hôm nay → giữ hộ (tổng · quà) CÙNG số; dòng qua_het_han đã ghi',
      kyCu1.giu_ho.tong === kyCu2.giu_ho.tong && kyCu1.giu_ho.qua_chao_mung === kyCu2.giu_ho.qua_chao_mung && (await dongSo(s5, 'qua_het_han')).length === 1,
      `${JSON.stringify(kyCu1.giu_ho)} → ${JSON.stringify(kyCu2.giu_ho)}`);
    // Soát vòng 2: số TUYỆT ĐỐI của kỳ cũ (ngày lùi xa, không bài nào khác ghi sổ vào đó) — tính tay, không so trước / sau.
    const ngay = (n) => addDaysToDateString(hn, n);
    const giuKy = async (d) => (await doiSoat.soSach(d, d)).giu_ho;
    const lui = async (sdt, d, han) => {
      await db.run('UPDATE pos_balance_transactions SET created_at = ? WHERE customer_phone = ?', [d + 'T09:00:00', sdt]);
      await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone = ?', [han, sdt]);
    };
    const sNull = sdtMoi(), sCon = sdtMoi(), sGiua = sdtMoi();
    await dungVi(sNull, { qua: 30000 }); await lui(sNull, ngay(-60), null);                       // quà có ngăn nhưng KHÔNG hạn (vd đối soát đẻ ví) = hết hạn
    await dungVi(sCon, { qua: 30000 }); await lui(sCon, ngay(-50), ngay(-47) + 'T12:00:00');       // hạn sau `den` (còn hạn hết ngày −50), nay đã qua
    await dungVi(sGiua, { nap: 10000, qua: 30000 }); await lui(sGiua, ngay(-40), ngay(-40) + 'T12:00:00');   // hết hạn GIỮA kỳ −40
    const chu = (g) => JSON.stringify(g);
    const ky60 = await giuKy(ngay(-60)), ky50 = await giuKy(ngay(-50)), ky40 = await giuKy(ngay(-40));
    k('C1f kỳ cũ −40: nạp 10.000 + quà 30.000 hết hạn 12:00 cùng ngày (chưa ghi dòng hết hạn) → giữ hộ {tổng 10.000 · nạp 10.000 · quà 0} (tính tay)',
      ky40.tong === 10000 && ky40.tien_nap === 10000 && ky40.thuong_nap === 0 && ky40.qua_chao_mung === 0, chu(ky40));
    k('C1g kỳ cũ −50: quà 30.000 hạn −47 (CÒN hạn tới hết ngày −50, nay đã quá) → giữ hộ {tổng 30.000 · quà 30.000} — không bớt theo giờ xem',
      ky50.tong === 30000 && ky50.tien_nap === 0 && ky50.qua_chao_mung === 30000, chu(ky50));
    k('C1h kỳ cũ −60: ngăn quà 30.000 mà hạn TRỐNG (NULL) → coi như hết hạn như quaConHan: giữ hộ {tổng 0 · quà 0}',
      ky60.tong === 0 && ky60.qua_chao_mung === 0, chu(ky60));
    for (const x of [sNull, sCon, sGiua]) await goi('GET', `/pos/wallets/${x}`);   // chốt hết hạn hôm nay (dòng mang ngày HÔM NAY)
    const lai = [await giuKy(ngay(-60)), await giuKy(ngay(-50)), await giuKy(ngay(-40))];
    k('C1f2 sau khi ba ví bị chốt hết hạn hôm nay → ba kỳ cũ ra ĐÚNG cùng số; mỗi ví một dòng qua_het_han −30.000',
      chu(lai) === chu([ky60, ky50, ky40])
        && (await Promise.all([sNull, sCon, sGiua].map((x) => dongSo(x, 'qua_het_han')))).every((d) => d.length === 1 && Number(d[0].qua) === -30000),
      `${chu([ky60, ky50, ky40])} → ${chu(lai)}`);
    // Soát vòng 2 (4): đối soát toàn bộ đếm cả ví chỉ lệch NGĂN QUÀ (số dư, thưởng khớp) và trả quà trước / sau.
    const sLech = sdtMoi();
    await dungVi(sLech, { nap: 10000, qua: 30000 });
    await goi('POST', '/pos/wallets/reconcile-all', {});
    await db.run('UPDATE pos_wallets SET qua = 0 WHERE phone = ?', [sLech]);   // tiền nạp "nuốt" phần quà — số dư 40.000 vẫn khớp sổ
    const tatCa = await goi('POST', '/pos/wallets/reconcile-all', {});
    const dongLech = (tatCa.results || []).find((r) => r.phone === sLech);
    k('C1i đối soát toàn bộ: ví chỉ lệch ngăn quà → fixed 1, kết quả có qua_before 0 · qua_after 30.000; ví về quà 30.000',
      tatCa.status === 200 && tatCa.fixed === 1 && dongLech?.qua_before === 0 && dongLech?.qua_after === 30000 && (await vi(sLech)).qua === 30000,
      `${moTa(tatCa)} · fixed ${tatCa.fixed} · ${JSON.stringify(dongLech)}`);
    // Soát vòng 3 (lỗi 2): phép quà của I4 BẮT được lệch — ngăn quà ≠ sổ (vẫn trong 0…số dư − thưởng, số dư khớp sổ: chỉ vi phạm đúng vế quà).
    const sI4 = sdtMoi();
    await dungVi(sI4, { nap: 10000, qua: 30000 });
    await db.run('UPDATE pos_wallets SET qua = 20000 WHERE phone = ?', [sI4]);
    const i4 = (await BAT_BIEN.I4(q, {})).filter((x) => x.includes(sI4));
    const doiI4 = await goi('POST', `/pos/wallets/${sI4}/reconcile`, {});
    k('C1j ví {nạp 10.000 · quà 30.000} mà ngăn quà bị sửa thành 20.000 → I4 báo ĐÚNG một dòng "quà chào mừng 20.000đ (sổ 30.000đ)"; đối soát xong hết lệch',
      i4.length === 1 && /quà chào mừng 20\.000đ \(sổ 30\.000đ\)/.test(i4[0]) && doiI4.status === 200 && (await BAT_BIEN.I4(q, {})).every((x) => !x.includes(sI4)),
      i4.join(' | '));
    k('C1d bất biến I4 · I5 · I6 · I11 = 0 lệch cuối bài', (await lechBB()).length === 0, (await lechBB()).join(' | '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] Lớp ngoài: phiên thanh toán giữ ví (giuCho.taoPhien — quầy trả tài khoản, App tru_tai_khoan) và số dư màn quầy (docKhach)');
  await thu('G', async () => {
    const khachPin = async (sdt) => {
      await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách G', ?) ON CONFLICT(phone) DO NOTHING", [sdt, getNow()]);
      return goi('POST', '/pos/thanh-toan/pin', { phone: sdt, pin: PIN, pin_lai: PIN });
    };
    const phien = (sdt, cach = 'ck_tay') => goi('POST', '/pos/thanh-toan/phien', { don: { items: [mon()], customer_phone: sdt, customer_name: 'Khách G' },
      cach, tru_tai_khoan: true, pin: PIN });
    const sHet = sdtMoi(), sCon = sdtMoi();
    for (const x of [sHet, sCon]) { await khachPin(x); await dungVi(x, { nap: 10000, qua: 30000 }); }
    await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone = ?', [doiGiay(getNow(), -1), sHet]).catch(() => {});
    const pHet = await phien(sHet), pCon = await phien(sCon, 'tai_khoan');   // đủ trả cả đơn → cách tai_khoan (ck_tay sẽ bị CACH_KHONG_KHOP)
    k('G1a phiên trừ tài khoản (đơn 21.000) trên ví nạp 10.000 + quà 30.000 ĐÃ HẾT HẠN (chưa ai đọc) → giữ đúng 10.000, còn 11.000 chuyển khoản',
      pHet.status === 200 && Number(pHet.phien?.giu_vi) === 10000 && Number(pHet.phien?.con_lai) === 11000, `${moTa(pHet)} · ${JSON.stringify(pHet.phien || null)}`);
    k('G1b (K5) cùng ví nhưng quà CÒN hạn → giữ đủ 21.000 (quà dùng được ở phiên)', pCon.status === 200 && Number(pCon.phien?.giu_vi) === 21000,
      `${moTa(pCon)} · ${JSON.stringify(pCon.phien || null)}`);
    const sQ = sdtMoi(), sQ2 = sdtMoi();
    for (const x of [sQ, sQ2]) { await khachPin(x); await dungVi(x, { nap: 10000, qua: 30000 }); }
    await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone = ?', [doiGiay(getNow(), -1), sQ]).catch(() => {});
    const kq = await goi('GET', `/pos/v2/customers/${sQ}`), kq2 = await goi('GET', `/pos/v2/customers/${sQ2}`);
    k('G2a màn quầy (GET /v2/customers/:sđt) ví nạp 10.000 + quà 30.000 đã hết hạn (chưa ai đọc) → số dư 10.000, không ghi gì',
      kq.status === 200 && Number(kq.balance) === 10000 && (await dongSo(sQ, 'qua_het_han')).length === 0, `${moTa(kq)} · ${kq.balance}`);
    k('G2b (K5) quà còn hạn → số dư màn quầy 40.000 (gồm quà)', kq2.status === 200 && Number(kq2.balance) === 40000, `${moTa(kq2)} · ${kq2.balance}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D1] App KH: /toi.khach.qua_chao_mung + so_du_vi gồm quà; /vi có trường quà và dòng loại quà; chỉ ví của chính khách');
  await thu('D1', async () => {
    const s = sdtMoi();
    const r = await dangKy(s);
    const tk = r.token;
    const toi = await goi('GET', '/kh/toi', null, tk);
    const v = await vi(s);
    k('D1a /toi → so_du_vi 30.000, qua_chao_mung { so_tien 30.000, het_han = hạn ví }',
      toi.status === 200 && toi.khach?.so_du_vi === 30000 && toi.khach?.qua_chao_mung?.so_tien === 30000 && toi.khach?.qua_chao_mung?.het_han === v.het_han,
      `${moTa(toi)} · ${JSON.stringify(toi.khach?.qua_chao_mung)} · ${toi.khach?.so_du_vi}`);
    const ls = await goi('GET', '/kh/vi', null, tk);
    k('D1b /vi → qua_chao_mung như /toi; dòng loại qua_chao_mung "Quà chào mừng" +30.000',
      ls.status === 200 && ls.qua_chao_mung?.so_tien === 30000 && (ls.data || []).some((d) => d.loai === 'qua_chao_mung' && d.so_tien === 30000 && /Quà chào mừng/.test(d.ghi_chu)),
      `${moTa(ls)} · ${JSON.stringify(ls.qua_chao_mung)} · ${JSON.stringify(ls.data)}`);
    const sB = sdtMoi();
    const rB = await dangKy(sB);
    await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone = ?', [doiGiay(getNow(), -1), sB]).catch(() => {});
    const toiB = await goi('GET', '/kh/toi', null, rB.token);
    const lsB = await goi('GET', '/kh/vi', null, rB.token);
    const toiA = await goi('GET', '/kh/toi', null, tk);
    k('D1c khách B quà hết hạn → /toi qua_chao_mung null, so_du_vi 0, /vi có dòng qua_het_han; khách A vẫn thấy quà CỦA MÌNH 30.000',
      toiB.status === 200 && toiB.khach?.qua_chao_mung === null && toiB.khach?.so_du_vi === 0 && (lsB.data || []).some((d) => d.loai === 'qua_het_han' && d.so_tien === -30000)
        && toiA.khach?.qua_chao_mung?.so_tien === 30000,
      `${JSON.stringify(toiB.khach?.qua_chao_mung)} · ${toiB.khach?.so_du_vi} · ${JSON.stringify(lsB.data)} · A ${JSON.stringify(toiA.khach?.qua_chao_mung)}`);
    // Soát vòng 3 (lỗi 4): mỗi chỗ chốt hết hạn một ca gọi RIÊNG nó (gọi /toi trước che chỗ /vi).
    const sC = sdtMoi(), sD = sdtMoi();
    const rC = await dangKy(sC), rD = await dangKy(sD);
    await db.run('UPDATE pos_wallets SET qua_het_han = ? WHERE phone IN (?, ?)', [doiGiay(getNow(), -1), sC, sD]).catch(() => {});
    const lsC = await goi('GET', '/kh/vi', null, rC.token);
    k('D1d App mở THẲNG /vi (chưa gọi /toi) với quà đã hết hạn → /vi có dòng qua_het_han −30.000, qua_chao_mung null',
      lsC.status === 200 && lsC.qua_chao_mung === null && (lsC.data || []).some((d) => d.loai === 'qua_het_han' && d.so_tien === -30000), `${moTa(lsC)} · ${JSON.stringify(lsC.data)}`);
    const toiD = await goi('GET', '/kh/toi', null, rD.token);
    const dD = await dongSo(sD, 'qua_het_han');
    k('D1e chỉ gọi /toi với quà đã hết hạn → sổ có MỘT dòng qua_het_han −30.000 (ghi ngay lúc đọc)',
      toiD.status === 200 && dD.length === 1 && Number(dD[0].amount) === -30000, `${moTa(toiD)} · ${JSON.stringify(dD)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E1] Hai người cùng bấm: hai đơn chồng nhau trên ví chỉ có quà');
  await thu('E1', async () => {
    const s = sdtMoi();
    await dungVi(s, { qua: 30000 });
    let r1 = null;
    co.mocTruocTx = async () => { r1 = await banVi(s, 21000, 0); };
    const r2 = await banVi(s, 21000, 0);
    co.mocTruocTx = null;
    const v = await vi(s);
    k('E1a đơn 1 chốt trọn giữa lúc đơn 2 kiểm và ghi → đơn 1 200, đơn 2 400 SO_DU_KHONG_DU; quà còn 9.000, không âm',
      r1?.status === 200 && r2.status === 400 && r2.code === 'SO_DU_KHONG_DU' && v.qua === 9000 && v.so_du === 9000, `${r1 && moTa(r1)} · ${moTa(r2)} · ${viChu(v)}`);
  });

  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  sv.close();
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('SẬP:', e.stack || e.message); process.exit(2); });
