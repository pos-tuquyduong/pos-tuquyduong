#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ CHONG-TRUNG-1 — mã lượt bấm cho lệnh GHI TIỀN ở quầy: nạp ví, điều chỉnh số dư, đền bù sự cố
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Xanh ngay từ đầu = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_CHONGTRUNG1.js   [--may-chu <bản sao server/>]  (đột biến viec/CHONG-TRUNG-1/dot_bien.py)
 *
 *  Khuôn thu_KETNOI1.js: database.js + libsql thật trên kho TẠM (thay ketNoiKho — P8), Express riêng mount wallets / damages / orders.
 *  Móc kho: `anMa` = n → n câu đọc `pos_chong_trung WHERE ma = ?` kế tiếp không thấy gì (giả kho KHÔNG xếp hàng giao dịch — Turso CHƯA KIỂM).
 *  Quầy: gói client/src/utils/api.js THẬT bằng esbuild, `fetch` giả chuyển yêu cầu tới máy chủ thử rồi (tuỳ ca) vứt câu trả; sessionStorage giả.
 *  Số đúng = SỐ TÍNH TAY: nạp 10.000 · chỉnh +5.000 · đền 20.000. So status + `code`, không dò lời báo.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const SRC = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_chongtrung1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_ct1_nv_' + crypto.randomBytes(12).toString('hex');

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ${C.xanh}✓${C.het} ${ten}`); }
  else { hong++; logGoc(`  ${C.do}✗ ${ten}${them ? '  — ' + String(them).slice(0, 220) : ''}${C.het}`); }
};
const muc = (t) => logGoc(`\n${C.dam}${t}${C.het}`);
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
/** Một nhóm ca: nhóm ném lỗi (vd code gốc chưa có module / bảng) → MỘT dòng ✗, bài đi tiếp (không sập). */
const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten} chạy được (không ném lỗi)`, false, e.message); } };
const ma = () => crypto.randomBytes(12).toString('hex');   // 24 ký tự hợp mẫu
const PIN = '2468';
const ngu = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const D = require(path.join(MAY_CHU, 'database.js'));
  const { getNow, getToday } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await D.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(D);
  await D.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')",
    [require(path.join(GOC, 'node_modules', 'bcryptjs')).hashSync(PIN, 4)]);

  // ── Móc kho: che câu tra mã (giả kho không xếp hàng giao dịch) ──
  const M = { anMa: 0, ghiSo: 0 };   // ghiSo: số câu INSERT sổ ví đã chạy (kể cả bị rollback)
  const traSql = (st) => (typeof st === 'string' ? st : st.sql);
  const che = (st) => { if (/INSERT INTO pos_balance_transactions/.test(traSql(st))) M.ghiSo++; if (M.anMa > 0 && /FROM pos_chong_trung WHERE ma = \?/.test(traSql(st))) { M.anMa--; return { sql: traSql(st), args: ['__ct1_khong_co__'] }; } return st; };
  const moc = () => {
    const c = D.getDb();
    if (c.__ct1) return;
    c.__ct1 = true;
    const exe = c.execute.bind(c), txGoc = c.transaction.bind(c);
    c.execute = async (st) => exe(che(st));
    c.transaction = async (...a) => { const t = await txGoc(...a); const te = t.execute.bind(t); t.execute = async (st) => te(che(st)); return t; };
  };
  moc();

  const app = express();
  app.use(express.json());
  for (const [u, f] of [['orders', 'orders.js'], ['wallets', 'wallets.js'], ['damages', 'damages.js'], ['thanh-toan', 'thanh-toan.js']]) app.use('/api/pos/' + u, require(path.join(MAY_CHU, 'routes', f)));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const cong = sv.address().port;
  const goc = `http://127.0.0.1:${cong}/api/pos`;
  const chu = await D.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const taoNguoi = async (ten, vaiTro) => Number((await D.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const TK = { chu: ky(chu.id), chu2: ky(await taoNguoi('chu2_ct1', 'owner')), nv: ky(await taoNguoi('nv_ct1', 'staff')) };
  const goi = async (method, url, body, tk = TK.chu) => {
    const r = await fetch(goc + url, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => ({})) };
  };
  const moTa = (...r) => r.map((x) => `${x.status}${x.j?.code ? ' ' + x.j.code : ''}${x.j?.trung ? ' trung' : ''}`).join(' · ');
  const dem = async (sql, p = []) => Number((await D.queryOne(sql, p)).n);
  const soVi = (sdt) => dem('SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ?', [sdt]);
  const viCon = async (sdt) => Number((await D.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]))?.balance || 0);
  const boTrung = (j) => { const { trung, ...x } = j || {}; return JSON.stringify(x); };
  const { chayDoiSoat } = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const lechDo = async () => new Set((await chayDoiSoat({ kieu: 'ngay', ngay: getToday() })).do.map((l) => `${l.bat_bien} ${l.mo_ta}`));
  const doTruoc = await lechDo();
  noiLai();

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T] POST /wallets/topup — nạp tay');
  const nap = (phone, them = {}) => ({ phone, amount: 10000, customer_name: 'Thử', notes: 'thử', payment_method: 'cash', ...them });
  await chay('T', async () => {
    let s = '0902000001', m = ma();
    const t1 = await goi('POST', '/wallets/topup', nap(s, { ma_gui: m }));
    const so1 = M.ghiSo;
    const t2 = await goi('POST', '/wallets/topup', nap(s, { ma_gui: m }));
    k('X1 nạp: lần gửi lại tra mã ĐẦU giao dịch → không chạy câu ghi sổ nào (kể cả bị huỷ)', M.ghiSo === so1, `${M.ghiSo - so1} câu ghi sổ`);
    k('X1 nạp: cùng mã gửi 2 lần → MỘT dòng sổ, ví 10.000 (tính tay), lần 2 = 200 trung + thân lần 1', t1.status === 200 && t2.status === 200 && t2.j.trung === true
      && !t1.j.trung && boTrung(t2.j) === boTrung(t1.j) && await soVi(s) === 1 && await viCon(s) === 10000, `${moTa(t1, t2)} · ${await soVi(s)} dòng · ví ${await viCon(s)}`);
    s = '0902000002';
    const t3 = await goi('POST', '/wallets/topup', nap(s, { ma_gui: ma() })), t4 = await goi('POST', '/wallets/topup', nap(s, { ma_gui: ma() }));
    k('X2 nạp: KHÁC mã (bấm hai lần có chủ ý) → HAI dòng, ví 20.000', t3.status === 200 && t4.status === 200 && !t4.j.trung && await soVi(s) === 2 && await viCon(s) === 20000,
      `${moTa(t3, t4)} · ${await soVi(s)} dòng`);
    s = '0902000003';
    const t5 = await goi('POST', '/wallets/topup', nap(s)), t6 = await goi('POST', '/wallets/topup', nap(s));
    k('X3 nạp: KHÔNG mã (màn cũ) → như hôm nay: HAI dòng, ví 20.000', t5.status === 200 && t6.status === 200 && await soVi(s) === 2 && await viCon(s) === 20000, `${moTa(t5, t6)} · ${await soVi(s)} dòng`);
    s = '0902000004'; m = ma();
    const [t7, t8] = await Promise.all([goi('POST', '/wallets/topup', nap(s, { ma_gui: m })), goi('POST', '/wallets/topup', nap(s, { ma_gui: m }))]);
    k('X4 nạp: cùng mã, HAI yêu cầu SONG SONG → MỘT dòng, ví 10.000, một lần trung', t7.status === 200 && t8.status === 200 && [t7, t8].filter((x) => x.j.trung).length === 1
      && await soVi(s) === 1 && await viCon(s) === 10000, `${moTa(t7, t8)} · ${await soVi(s)} dòng`);
    s = '0902000005'; m = ma();
    const t9 = await goi('POST', '/wallets/topup', nap(s, { ma_gui: m }));
    M.anMa = 1;
    const t10 = await goi('POST', '/wallets/topup', nap(s, { ma_gui: m }));
    const conChe = M.anMa; M.anMa = 0;
    k('X5 nạp: câu tra mã trong giao dịch bị che (kho không xếp hàng) → đụng khoá chính → 200 trung, MỘT dòng (không 500)', t9.status === 200 && t10.status === 200
      && t10.j.trung === true && conChe === 0 && await soVi(s) === 1 && await viCon(s) === 10000, `${moTa(t9, t10)} · che còn ${conChe} · ${await soVi(s)} dòng`);
    s = '0902000006'; m = ma();
    const a = await goi('POST', '/wallets/topup', nap(s, { ma_gui: m }));
    const b = await goi('POST', '/wallets/topup', nap(s, { ma_gui: m, amount: 20000 }));
    const c = await goi('POST', '/wallets/topup', nap('0902000016', { ma_gui: m }));
    k('X6 nạp: cùng mã, KHÁC số tiền / KHÁC SĐT → 409 KHOA_GUI_DA_DUNG, không thêm dòng', a.status === 200 && b.status === 409 && b.j.code === 'KHOA_GUI_DA_DUNG'
      && c.status === 409 && c.j.code === 'KHOA_GUI_DA_DUNG' && await soVi(s) === 1 && await soVi('0902000016') === 0 && await viCon(s) === 10000, `${moTa(a, b, c)} · ${await soVi(s)} dòng`);
    s = '0902000007'; m = ma();
    const d = await goi('POST', '/wallets/topup', nap(s, { ma_gui: m })), e = await goi('POST', '/wallets/topup', nap(s, { ma_gui: m }), TK.chu2);
    k('X7 nạp: cùng mã, KHÁC nhân viên → 409 KHOA_GUI_DA_DUNG, không thêm dòng', d.status === 200 && e.status === 409 && e.j.code === 'KHOA_GUI_DA_DUNG' && await soVi(s) === 1,
      `${moTa(d, e)} · ${await soVi(s)} dòng`);
    s = '0902000008';
    const sai = [];
    for (const x of ['a'.repeat(7), 'a'.repeat(65), 'abcd$efgh', 12345678, '']) sai.push(await goi('POST', '/wallets/topup', nap(s, { ma_gui: x })));
    k('X8 mã 7 ký tự · 65 ký tự · ký tự lạ · số · rỗng → 400 KHOA_GUI_SAI, không ghi', sai.every((x) => x.status === 400 && x.j.code === 'KHOA_GUI_SAI') && await soVi(s) === 0,
      `${moTa(...sai)} · ${await soVi(s)} dòng`);
    const n8 = await goi('POST', '/wallets/topup', nap(s, { ma_gui: 'a'.repeat(8) })), n64 = await goi('POST', '/wallets/topup', nap(s, { ma_gui: 'b'.repeat(64) }));
    const n8b = await goi('POST', '/wallets/topup', nap(s, { ma_gui: 'a'.repeat(8) }));
    k('X8 mã 8 và 64 ký tự (ngay trong ngưỡng) → nhận (200); gửi lại mã 8 ký tự → trung, tổng HAI dòng', n8.status === 200 && n64.status === 200 && n8b.j.trung === true
      && await soVi(s) === 2, `${moTa(n8, n64, n8b)} · ${await soVi(s)} dòng`);
    s = '0902000009';
    const q1 = await goi('POST', '/wallets/topup', nap(s, { ma_gui: ma() }), TK.nv), q2 = await goi('POST', '/wallets/topup', nap(s), TK.nv);
    k('A3a nạp: nhân viên không quyền topup_balance → 403 PERMISSION_DENIED (có mã hay không), không ghi', q1.status === 403 && q2.status === 403
      && q1.j.code === 'PERMISSION_DENIED' && q2.j.code === 'PERMISSION_DENIED' && await soVi(s) === 0, `${moTa(q1, q2)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] POST /wallets/adjust — điều chỉnh số dư (PIN chủ quán)');
  const dc = (phone, them = {}) => ({ phone, amount: 5000, customer_name: 'Thử', reason: 'thử bấm hai lần', pin: PIN, ...them });
  await chay('A', async () => {
    let s = '0902000101', m = ma();
    const a1 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: m })), a2 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: m }));
    k('X1 chỉnh: cùng mã gửi 2 lần → MỘT dòng, ví 5.000 (tính tay), lần 2 = 200 trung + thân lần 1', a1.status === 200 && a2.status === 200 && a2.j.trung === true
      && boTrung(a2.j) === boTrung(a1.j) && await soVi(s) === 1 && await viCon(s) === 5000, `${moTa(a1, a2)} · ${await soVi(s)} dòng · ví ${await viCon(s)}`);
    s = '0902000102';
    const a3 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: ma() })), a4 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: ma() }));
    k('X2 chỉnh: KHÁC mã → HAI dòng, ví 10.000', a3.status === 200 && a4.status === 200 && await soVi(s) === 2 && await viCon(s) === 10000, `${moTa(a3, a4)} · ${await soVi(s)} dòng`);
    s = '0902000103';
    const a5 = await goi('POST', '/wallets/adjust', dc(s)), a6 = await goi('POST', '/wallets/adjust', dc(s));
    k('X3 chỉnh: KHÔNG mã → như hôm nay: HAI dòng', a5.status === 200 && a6.status === 200 && await soVi(s) === 2, moTa(a5, a6));
    s = '0902000104'; m = ma();
    const [a7, a8] = await Promise.all([goi('POST', '/wallets/adjust', dc(s, { ma_gui: m })), goi('POST', '/wallets/adjust', dc(s, { ma_gui: m }))]);
    k('X4 chỉnh: cùng mã SONG SONG → MỘT dòng, ví 5.000', a7.status === 200 && a8.status === 200 && await soVi(s) === 1 && await viCon(s) === 5000, `${moTa(a7, a8)} · ${await soVi(s)} dòng`);
    s = '0902000105'; m = ma();
    const a9 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: m, pin: '0000' }));
    const a10 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: m }));
    k('X9 chỉnh: lần 1 PIN sai (không ghi, KHÔNG giữ mã) → lần 2 cùng mã đúng PIN → ghi MỘT dòng (không trung)', a9.status >= 400 && a9.status < 500 && a10.status === 200
      && !a10.j.trung && await soVi(s) === 1 && await viCon(s) === 5000, `${moTa(a9, a10)} · ${await soVi(s)} dòng`);
    s = '0902000106'; m = ma();
    const b1 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: m, amount: -5000 }));
    await goi('POST', '/wallets/topup', nap(s));
    const b2 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: m, amount: -5000 }));
    k('X9 chỉnh: lần 1 thiếu số dư (400 SO_DU_KHONG_DU, không giữ mã) → nạp rồi cùng mã → 200 ghi, ví 10.000 − 5.000 = 5.000', b1.status === 400 && b1.j.code === 'SO_DU_KHONG_DU'
      && b2.status === 200 && !b2.j.trung && await viCon(s) === 5000 && await soVi(s) === 2, `${moTa(b1, b2)} · ví ${await viCon(s)}`);
    s = '0902000107'; m = ma();
    const c1 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: m })), c2 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: m, reason: 'lý do khác hẳn' }));
    const c3 = await goi('POST', '/wallets/topup', nap(s, { ma_gui: m, amount: 5000 }));
    k('X6 chỉnh: cùng mã, KHÁC lý do → 409; cùng mã dùng cho NẠP (khác đường) → 409; không thêm dòng', c1.status === 200 && c2.status === 409 && c2.j.code === 'KHOA_GUI_DA_DUNG'
      && c3.status === 409 && c3.j.code === 'KHOA_GUI_DA_DUNG' && await soVi(s) === 1, `${moTa(c1, c2, c3)} · ${await soVi(s)} dòng`);
    s = '0902000108';
    const p1 = await goi('POST', '/wallets/adjust', dc(s, { ma_gui: ma(), pin: undefined })), p2 = await goi('POST', '/wallets/adjust', dc(s, { pin: undefined }));
    k('A3a chỉnh: thiếu PIN → cùng mã lỗi như không mã, không ghi', p1.status === p2.status && p1.status >= 400 && p1.j.code === p2.j.code && await soVi(s) === 0, moTa(p1, p2));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] POST /damages — đền bù sự cố (đơn tiền mặt 2 ly × 25.000)');
  const sp = await D.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await D.run('UPDATE pos_products SET price = 25000 WHERE id = ?', [sp.id]);
  const taoDon = async (phone) => {
    const r = await goi('POST', '/orders', { customer_phone: phone, customer_name: 'Đền', payment_method: 'cash', cash_amount: 50000, cash_received: 50000,
      items: [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 2 }] });
    if (r.status !== 200) throw new Error('tạo đơn thử hỏng: ' + JSON.stringify(r.j).slice(0, 120));
    const id = Number(r.j.order?.id || r.j.id);
    return { id, maSp: (await D.queryOne('SELECT product_code FROM pos_order_items WHERE order_id = ? LIMIT 1', [id])).product_code };
  };
  const den = (don, them = {}) => ({ order_id: don.id, product_code: don.maSp, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 20000, ...them });
  const soHong = (id) => dem('SELECT COUNT(*) AS n FROM pos_damage_logs WHERE order_id = ?', [id]);
  const soDiem = (sdt) => dem('SELECT COUNT(*) AS n FROM pos_point_transactions WHERE customer_phone = ?', [sdt]);
  const tongDiem = async (sdt) => Number((await D.queryOne('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [sdt])).n);
  await chay('D', async () => {
    let s = '0902000201';
    let don = await taoDon(s);
    const m = ma();
    const d1 = await goi('POST', '/damages', den(don, { ma_gui: m }));
    const diem1 = [await soDiem(s), await tongDiem(s)];
    const d2 = await goi('POST', '/damages', den(don, { ma_gui: m }));
    k('X11 đền: cùng mã gửi 2 lần → MỘT dòng ví (+20.000), MỘT dòng hàng hỏng, điểm trừ MỘT lần, lần 2 = 200 trung + thân lần 1', d1.status === 200 && d2.status === 200
      && d2.j.trung === true && boTrung(d2.j) === boTrung(d1.j) && await soVi(s) === 1 && await viCon(s) === 20000 && await soHong(don.id) === 1
      && await soDiem(s) === diem1[0] && await tongDiem(s) === diem1[1], `${moTa(d1, d2)} · ví ${await viCon(s)} · ${await soHong(don.id)} hỏng · điểm ${diem1} → ${await soDiem(s)},${await tongDiem(s)}`);
    s = '0902000202'; don = await taoDon(s);
    const d3 = await goi('POST', '/damages', den(don, { ma_gui: ma(), refund_amount: 10000 })), d4 = await goi('POST', '/damages', den(don, { ma_gui: ma(), refund_amount: 10000 }));
    k('X2 đền: KHÁC mã (hai ly hỏng thật) → HAI dòng hàng hỏng, ví 20.000', d3.status === 200 && d4.status === 200 && await soHong(don.id) === 2 && await viCon(s) === 20000, moTa(d3, d4));
    s = '0902000203'; don = await taoDon(s);
    const d5 = await goi('POST', '/damages', den(don, { refund_amount: 10000 })), d6 = await goi('POST', '/damages', den(don, { refund_amount: 10000 }));
    k('X3 đền: KHÔNG mã → như hôm nay: HAI dòng', d5.status === 200 && d6.status === 200 && await soHong(don.id) === 2, moTa(d5, d6));
    s = '0902000204'; don = await taoDon(s);
    const m2 = ma();
    const [d7, d8] = await Promise.all([goi('POST', '/damages', den(don, { ma_gui: m2 })), goi('POST', '/damages', den(don, { ma_gui: m2 }))]);
    k('X4 đền: cùng mã SONG SONG → MỘT dòng hàng hỏng, ví 20.000', d7.status === 200 && d8.status === 200 && await soHong(don.id) === 1 && await viCon(s) === 20000,
      `${moTa(d7, d8)} · ${await soHong(don.id)} hỏng`);
    s = '0902000205'; don = await taoDon(s);
    const m3 = ma();
    const d9 = await goi('POST', '/damages', den(don, { ma_gui: m3 })), d10 = await goi('POST', '/damages', den(don, { ma_gui: m3, refund_amount: 15000 }));
    k('X6 đền: cùng mã, KHÁC số tiền → 409 KHOA_GUI_DA_DUNG, không thêm dòng', d9.status === 200 && d10.status === 409 && d10.j.code === 'KHOA_GUI_DA_DUNG'
      && await soHong(don.id) === 1 && await viCon(s) === 20000, moTa(d9, d10));
    s = '0902000206'; don = await taoDon(s);
    const d11 = await goi('POST', '/damages', den(don, { ma_gui: ma(), refund_amount: 25001 }));
    const d12 = await goi('POST', '/damages', den(don, { refund_amount: 25001 }));
    const d13 = await goi('POST', '/damages', den(don, { ma_gui: ma(), refund_amount: 25000 }));
    k('A3b đền: trần tiền giữ nguyên — 25.001 (trên trần một ly 25.000) có mã hay không đều 400 VUOT_GIA; 25.000 (đúng trần) có mã → 200', d11.status === 400
      && d11.j.code === 'VUOT_GIA' && d12.j.code === 'VUOT_GIA' && d13.status === 200 && await soHong(don.id) === 1 && await viCon(s) === 25000, moTa(d11, d12, d13));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S] Bảng mã: không SĐT / PIN thô, dọn mã quá hạn');
  await chay('S', async () => {
    const ds = await D.query('SELECT * FROM pos_chong_trung');
    const tho = JSON.stringify(ds);
    k('X12 bảng mã có dòng; không chứa SĐT khách, PIN, chữ "pin"', ds.length > 0 && !/090200/.test(tho) && !tho.includes(PIN) && !/"pin"/.test(tho), `${ds.length} dòng · ${tho.slice(0, 120)}`);
    const CT = require(path.join(MAY_CHU, 'utils', 'chongTrung.js'));
    const mx = ma(), lamThu = async () => ({ status: 200, body: { ok: 1 } });
    const u1 = await CT.motLan({ ma: mx, duong: 'thu_a', nguoi: 'thu', than: { a: 1 } }, lamThu);
    const u2 = await CT.motLan({ ma: mx, duong: 'thu_b', nguoi: 'thu', than: { a: 1 } }, lamThu);
    k('X6b cùng mã, CÙNG thân + người nhưng KHÁC đường → 409 KHOA_GUI_DA_DUNG', u1.status === 200 && u2.status === 409 && u2.body.code === 'KHOA_GUI_DA_DUNG', `${u1.status} · ${u2.status}`);
    k('X10 hạn dọn mã là hằng có tên HAN_MA_GUI_NGAY = 7 (so bằng)', CT.HAN_MA_GUI_NGAY === 7, String(CT.HAN_MA_GUI_NGAY));
    const luc = '2026-12-08T10:00:00';
    for (const [m, t] of [['ct1_cu_hon_han1', '2026-12-01T09:59:59'], ['ct1_dung_moc_han', '2026-12-01T10:00:00'], ['ct1_tre_hon_han1', '2026-12-01T10:00:01']]) {
      await D.run("INSERT INTO pos_chong_trung (ma, duong, nguoi, than, ket_qua, tao_luc) VALUES (?, 'thu', 'thu', 'x', '{}', ?)", [m, t]);
    }
    await CT.donMaCu(D, luc);
    const con = (await D.query("SELECT ma FROM pos_chong_trung WHERE ma LIKE 'ct1_%' ORDER BY ma")).map((x) => x.ma).join(',');
    k('X10 dọn: cũ hơn hạn 1 giây → dọn; ĐÚNG mốc hạn và trẻ hơn 1 giây → còn', con === 'ct1_dung_moc_han,ct1_tre_hon_han1', con);
    await D.run("INSERT INTO pos_chong_trung (ma, duong, nguoi, than, ket_qua, tao_luc) VALUES ('ct1_rat_cu_0001', 'thu', 'thu', 'x', '{}', '2020-01-01T00:00:00')");
    const r = await goi('POST', '/wallets/topup', nap('0902000301', { ma_gui: ma() }));
    k('X10 ghi tiền có mã → mã quá hạn được dọn cùng giao dịch', r.status === 200 && await dem("SELECT COUNT(*) AS n FROM pos_chong_trung WHERE ma = 'ct1_rat_cu_0001'") === 0, moTa(r));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q] Quầy: client/src/utils/api.js THẬT (esbuild) — mã lượt bấm cho lời ghi tiền');
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kho = new Map();
  globalThis.sessionStorage = { getItem: (x) => (kho.has(x) ? kho.get(x) : null), setItem: (x, v) => kho.set(x, String(v)), removeItem: (x) => kho.delete(x) };
  globalThis.localStorage = { getItem: (x) => (x === 'pos_token' ? TK.chu : null), setItem() {}, removeItem() {} };
  globalThis.window = { location: { pathname: '/', href: '' }, URL, crypto: globalThis.crypto };
  let banGoi = '';
  const napApi = () => { const m = { exports: {} }; new Function('module', 'exports', 'require', banGoi)(m, m.exports, require); return m.exports; };
  const fetchThat = globalThis.fetch;
  const F = { goi: [], truoc: 0, sau: 0, gia: [] };
  globalThis.fetch = async (u, o = {}) => {
    if (typeof u !== 'string' || !u.startsWith('/api/')) return fetchThat(u, o);
    F.goi.push({ u, method: o.method || 'GET', body: o.body });
    if (F.truoc > 0) { F.truoc--; throw new TypeError('Failed to fetch'); }
    const g = F.gia.shift();
    if (g && g.treo) return new Promise(() => {});
    if (g) return new Response(JSON.stringify(g.than), { status: g.status, headers: { 'content-type': 'application/json' } });
    const r = await fetchThat(`http://127.0.0.1:${cong}${u}`, o);
    if (F.sau > 0) { F.sau--; await r.text(); throw new TypeError('Failed to fetch'); }
    return r;
  };
  const goiApi = async (fn) => { F.goi = []; imLang(); try { return { kq: await fn() }; } catch (e) { return { loi: e }; } finally { noiLai(); } };
  const maCua = (i) => { try { return JSON.parse(F.goi[i].body).ma_gui; } catch { return undefined; } };
  const MAU = /^[A-Za-z0-9_-]{8,64}$/;
  await chay('Q', async () => {
    const kq = await esbuild.build({ entryPoints: [path.join(SRC, 'utils', 'api.js')], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent',
      define: { 'import.meta.env': '{}' } });
    banGoi = kq.outputFiles[0].text;
    let A = napApi(), W = A.walletsApi;
    let s = '0902000401';
    let r = await goiApi(() => W.topup(nap(s)));
    const m1 = maCua(0);
    r = await goiApi(() => W.adjust(dc(s)));
    const m2 = maCua(0);
    k('Q1 walletsApi.topup / adjust gửi ma_gui hợp mẫu, hai thao tác hai mã', [m1, m2].every((x) => typeof x === 'string' && MAU.test(x)) && m1 !== m2 && !r.loi, `${m1} · ${m2} · ${r.loi?.code || ''}`);
    s = '0902000402';
    r = await goiApi(() => { F.sau = 1; return W.topup(nap(s)); });
    const q2a = maCua(0), loi2 = r.loi?.code;
    r = await goiApi(() => W.topup(nap(s)));
    k('Q2 lần 1 máy chủ GHI rồi mất câu trả (MAT_KET_NOI) → bấm lại cùng thân → CÙNG mã → 200 trung, MỘT dòng, ví 10.000', loi2 === 'MAT_KET_NOI' && q2a && maCua(0) === q2a
      && r.kq?.trung === true && await soVi(s) === 1 && await viCon(s) === 10000, `${loi2} · ${q2a} / ${maCua(0)} · ${r.loi?.code || ''} · ${await soVi(s)} dòng`);
    s = '0902000403';
    await goiApi(() => W.topup(nap(s)));
    const q3a = maCua(0);
    r = await goiApi(() => W.topup(nap(s)));
    k('Q3 lần 1 thành công → bấm lại cùng thân (có chủ ý) → mã MỚI, HAI dòng', q3a && maCua(0) && maCua(0) !== q3a && !r.kq?.trung && await soVi(s) === 2, `${q3a} / ${maCua(0)} · ${await soVi(s)}`);
    r = await goiApi(() => W.topup(nap(s, { amount: 0 })));
    const q3b = maCua(0), loi3 = r.loi?.status;
    r = await goiApi(() => W.topup(nap(s, { amount: 0 })));
    k('Q3 lần 1 lỗi 400 (máy chủ báo rõ chưa ghi) → bấm lại → mã MỚI', loi3 === 400 && q3b && maCua(0) && maCua(0) !== q3b, `${loi3} · ${q3b} / ${maCua(0)}`);
    s = '0902000404';
    r = await goiApi(() => { F.sau = 1; return W.adjust(dc(s)); });
    const q4a = maCua(0);
    A = napApi(); W = A.walletsApi;   // "F5": nạp lại module, sessionStorage còn
    r = await goiApi(() => W.adjust(dc(s)));
    const tho = JSON.stringify([...kho.entries()]);
    k('Q4 mất mạng rồi tải lại trang (F5) → bấm lại cùng thân → CÙNG mã, MỘT dòng', q4a && maCua(0) === q4a && r.kq?.trung === true && await soVi(s) === 1, `${q4a} / ${maCua(0)} · ${await soVi(s)}`);
    r = await goiApi(() => { F.sau = 1; return W.adjust(dc('0902000405')); });
    const tho2 = JSON.stringify([...kho.entries()]);
    k('Q4 sessionStorage có mã đang giữ nhưng KHÔNG chứa PIN / chữ "pin"', tho2.length > 4 && !tho2.includes(PIN) && !/pin/i.test(tho2) && !tho.includes(PIN), tho2.slice(0, 160));
    r = await goiApi(() => { F.truoc = 1; return W.topup(nap('0902000406')); });
    k('Q5 lời ghi tiền rớt mạng → ĐÚNG MỘT lần fetch (không tự gửi lại — Cấm K7)', r.loi?.code === 'MAT_KET_NOI' && F.goi.length === 1, `${r.loi?.code} · ${F.goi.length}`);
    r = await goiApi(() => { F.truoc = 1; return A.api.get('/wallets/0902000401'); });
    const getLan = F.goi.length;
    r = await goiApi(() => { F.truoc = 1; F.gia = [{ status: 200, than: { success: true, phien: { id: 1 } } }]; return A.thanhToanApi.taoPhien({ cach: 'tien_mat', ma_gui: 'thu_q6_ma_0001', don: {} }); });
    k('Q6 GET rớt mạng vẫn tự gửi lại (2 lần); taoPhien (thuLai co_ma) vẫn gửi lại NGUYÊN thân', getLan === 2 && F.goi.length === 2 && F.goi[0].body === F.goi[1].body && !r.loi,
      `${getLan} · ${F.goi.length} · ${r.loi?.code || ''}`);
    // Q7 / Q8 (soát lần 1, lỗi 1): lần 1 đã GHI mà mất câu trả → lỗi 4xx của lần bấm LẠI không được làm mất mã
    s = '0902000407';
    await goiApi(() => { F.sau = 1; return W.adjust(dc(s)); });
    const q7a = maCua(0);
    r = await goiApi(() => W.adjust(dc(s, { pin: '0000' })));
    const q7b = maCua(0), loi7 = r.loi?.status;
    r = await goiApi(() => W.adjust(dc(s)));
    k('Q7 chỉnh: lần 1 ghi rồi mất câu trả → lần 2 PIN SAI (4xx) → lần 3 đúng PIN → CÙNG mã, trung, MỘT dòng, ví 5.000', q7a && q7b === q7a && loi7 >= 400 && loi7 < 500
      && maCua(0) === q7a && r.kq?.trung === true && await soVi(s) === 1 && await viCon(s) === 5000, `${q7a} / ${q7b} / ${maCua(0)} · ${loi7} · ${await soVi(s)} dòng · ví ${await viCon(s)}`);
    s = '0902000408';
    await goiApi(() => { F.sau = 1; return W.topup(nap(s)); });
    const q8a = maCua(0);
    r = await goiApi(() => { F.gia = [{ status: 409, than: { error: 'bận', code: 'KHO_BAN' } }]; return W.topup(nap(s)); });
    const loi8 = r.loi?.code;
    r = await goiApi(() => W.topup(nap(s)));
    k('Q8 nạp: lần 1 ghi rồi mất câu trả → lần 2 gặp 409 KHO_BAN → lần 3 CÙNG mã, trung, MỘT dòng, ví 10.000', q8a && loi8 === 'KHO_BAN' && maCua(0) === q8a
      && r.kq?.trung === true && await soVi(s) === 1 && await viCon(s) === 10000, `${q8a} / ${maCua(0)} · ${loi8} · ${await soVi(s)} dòng`);
    s = '0902000409';
    await goiApi(() => { F.truoc = 1; return W.topup(nap(s)); });
    const q9a = maCua(0);
    r = await goiApi(() => { F.gia = [{ status: 409, than: { error: 'đã dùng', code: 'KHOA_GUI_DA_DUNG' } }]; return W.topup(nap(s)); });
    const q9b = maCua(0);
    r = await goiApi(() => W.topup(nap(s)));
    k('Q9 mã đang "chưa rõ" gặp 409 KHOA_GUI_DA_DUNG → bỏ mã, lần sau mã MỚI (không kẹt mãi)', q9a && q9b === q9a && maCua(0) && maCua(0) !== q9a && !r.loi,
      `${q9a} / ${q9b} / ${maCua(0)} · ${r.loi?.code || ''}`);
    s = '0902000410';
    F.goi = []; F.gia = [{ treo: true }];
    W.topup(nap(s)).catch(() => {});   // lần 1 còn đang gửi (không bao giờ trả) thì tải lại trang
    await ngu(50);
    const q10a = maCua(0);
    W = napApi().walletsApi;
    r = await goiApi(() => { F.gia = [{ status: 400, than: { error: 'PIN sai', code: 'PIN_CHU_QUAN_SAI' } }]; return W.topup(nap(s)); });
    const q10b = maCua(0);
    r = await goiApi(() => W.topup(nap(s)));
    k('Q10 F5 khi lần 1 còn đang gửi → lần 2 lỗi 4xx → lần 3 vẫn CÙNG mã (đang gửi = chưa rõ)', q10a && q10b === q10a && maCua(0) === q10a, `${q10a} / ${q10b} / ${maCua(0)}`);
    // Q1 màn Đơn hàng: soi mã ĐÃ BIÊN DỊCH (esbuild bỏ chú thích — chú thích không làm ca xanh oan). Mỗi chỗ nhắc "/damages" xét tới dấu ; kế tiếp.
    const bd = (await esbuild.transform(fs.readFileSync(path.join(SRC, 'pages', 'Orders.jsx'), 'utf8'), { loader: 'jsx', jsx: 'automatic' })).code;
    const quanh = [...bd.matchAll(/\/damages["'`]/g)].map((x) => bd.slice(Math.max(0, x.index - 40), bd.indexOf(';', x.index)));
    k("Q1 màn Đơn hàng: ĐÚNG MỘT lời api.ghiTien('/damages', …); không chỗ nào POST thẳng / api.post tới /damages", quanh.filter((x) => /api\.ghiTien\(\s*["']\/damages["']/.test(x)).length === 1
      && !quanh.some((x) => /method:\s*["']POST["']|api\.post\(/.test(x)), quanh.map((x) => x.slice(0, 70)).join(' | '));
  });
  globalThis.fetch = fetchThat;

  // ═════════════════════════════════════════════════════════════════════════
  muc('[DS] Đối soát');
  await chay('DS', async () => {
    imLang();
    const sau = await lechDo();
    noiLai();
    const moi = [...sau].filter((x) => !doTruoc.has(x));
    k('D1 đối soát ngày sau mọi ca: không thêm dòng lệch ĐỎ nào', moi.length === 0, moi.slice(0, 3).join(' | '));
  });

  noiLai();
  logGoc(`\n${hong ? C.do : C.xanh}${C.dam}CHONG-TRUNG-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca${C.het}`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✖ Bài thử sập:', e.stack || e.message); process.exit(2); });
