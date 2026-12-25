#!/usr/bin/env node
/**
 * THỬ CT-1b (khôi phục) — phiếu CT-1b, bảng tình huống "sao lưu → khôi phục mang đúng cột mới; đơn chương trình trong file sao lưu khôi phục đúng
 * số tiền / 0 điểm" (soát lần cuối, lỗi 4: L1 / L6 của thu_CT1b.js chỉ dò chữ). Chạy ở GỐC kho POS:
 *     node cong_cu/thu_CT1b_khoiphuc.js [--may-chu <thư mục server>]
 * Khuôn cong_cu/thu_KHOIPHUC1.js (dungMay, lechCua): database.js + route backup THẬT trên kho tạm. Máy A có một đơn chương trình đúng sổ (dựng bằng SQL như
 * đơn quầy ghi — orders.js: discount gồm giam_ct; dòng gia_ct / ct_phan; một dòng pos_don_ct; chương trình tắt tích điểm → 0 điểm) — bài tự kiểm A sạch
 * bất biến (có I23) trước khi dùng; tệp = /export-all THẬT của A; khôi phục chế độ sổ tiền vào máy TRỐNG B (PIN) → so từng dòng + bất biến trên B.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const bcrypt = require('bcryptjs');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_ct1b_khoiphuc_'));
const express = require(path.join(GOC, 'node_modules', 'express'));
const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
process.env.JWT_SECRET = 'thu_ct1b_khoiphuc_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = JSON.stringify;
const thu = async (f) => { try { return await f(); } catch (e) { return 'lỗi: ' + e.message; } };   // máy chưa có cột / bảng CT-1b → ca ĐỎ, không sập
const NGAY = '2026-12-10', PIN_B = '2468';

/** Một máy chủ trên kho tạm riêng (khuôn thu_KHOIPHUC1.dungMay, bỏ phần móc giao dịch không dùng). */
async function dungMay(ten) {
  const file = path.join(THU_MUC, ten + '.db');
  for (const m of Object.keys(require.cache)) if (m.startsWith(MAY_CHU + path.sep)) delete require.cache[m];
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + file } }), diaChiSX: () => '', FILE_THU: file } };
  imLang();
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api/pos/backup', require(path.join(MAY_CHU, 'routes', 'backup.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  noiLai();
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos/backup`;
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const the = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET);
  const goi = async (method, url, body) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers: { Authorization: 'Bearer ' + the }, body });
      if (!(r.headers.get('content-type') || '').includes('json')) return { status: r.status, tep: Buffer.from(await r.arrayBuffer()) };
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const gui = (tep) => {
    const f = new FormData();
    f.append('file', new Blob([tep]), 'POS-backup-2026-12-10.xlsx');
    f.append('pin', PIN_B);
    return goi('POST', '/restore', f);
  };
  return { db, sv, goi, gui, doiSoat };
}

/** Lệch của máy theo ĐÚNG lời gọi của Đối soát (ctx.thuc, bỏ I7) — khuôn thu_KHOIPHUC1.lechCua. */
async function lechCua(M) {
  const BB = M.doiSoat.BAT_BIEN;
  const q = (sql, a = []) => M.db.query(sql, a);
  const ra = [];
  imLang();
  try {
    for (const ten of Object.keys(BB)) if (ten !== 'I7') for (const l of await BB[ten](q, { thuc: true })) ra.push(`${ten}: ${l}`);
  } catch (e) { ra.push('lỗi bất biến: ' + e.message); } finally { noiLai(); }
  return ra;
}

const SDT = '0901000001';
const COT_SO = 'order_id, chuong_trinh_id, ten_ct, ten_nguoi, giay_to, mien_so_mon, giam_pt, sdt, ky, da_xem_giay_to, tich_diem, nv, tien_mien, tien_giam, luc';
const docSo = (M) => thu(() => M.db.query(`SELECT ${COT_SO} FROM pos_don_ct ORDER BY id`));
const docDong = (M) => thu(() => M.db.query("SELECT product_name, unit_price, quantity, gia_ct, ct_phan FROM pos_order_items WHERE order_id = (SELECT id FROM pos_orders WHERE code = 'CT-KP1') ORDER BY id"));
const docDon = (M) => thu(() => M.db.queryOne("SELECT subtotal, discount, total, giam_ct, tien_hang_diem FROM pos_orders WHERE code = 'CT-KP1'"));
const diem = async (M) => Number((await M.db.queryOne('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [SDT])).n);

async function main() {
  console.log('\nTHỬ CT-1b — đơn chương trình qua sao lưu → khôi phục (máy trống, chế độ sổ tiền)');
  const A = await dungMay('a');
  const r = (sql, a = []) => A.db.run(sql, a);
  const t = (gio) => `${NGAY}T${gio}`;
  await r("UPDATE pos_settings SET value = 'true' WHERE key = 'loyalty_enabled'");
  await r("UPDATE pos_settings SET value = '10000' WHERE key = 'loyalty_earn_per_amount'");
  await r('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [SDT, 'Khách CT', t('08:00:00')]);
  const dung = await thu(async () => {
  // Đơn quầy Học sinh giỏi: ly A 30.000 MIỄN (gia_ct 0) + ly B 25.000 giảm 50 % (gia_ct 12.500) → giảm 42.500, khách trả 12.500; tắt tích điểm → 0 điểm
  const o = Number((await r(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, discount, total, payment_method, cash_amount, transfer_amount,
      balance_amount, status, payment_status, debt_amount, created_by, created_at, giam_ct, tien_hang_diem)
    VALUES ('CT-KP1', ?, 'Khách CT', 55000, 42500, 12500, 'cash', 12500, 0, 0, 'completed', 'paid', 0, 'chu', ?, 42500, 0)`, [SDT, t('10:00:00')])).lastInsertRowid);
  for (const [ten, gia, giaCt, phan] of [['Trà A', 30000, 0, 'mien'], ['Trà B', 25000, 12500, 'giam']]) {
    await r(`INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, unit, gia_ct, ct_phan)
      VALUES (?, NULL, ?, ?, 1, ?, ?, 'ly', ?, ?)`, [o, ten, ten, gia, gia, giaCt, phan]);
  }
  await r(`INSERT INTO pos_don_ct (${COT_SO}) VALUES (?, 7, 'Học sinh giỏi', 'Học sinh', 'giấy khen', 1, 50, ?, '2026', 1, 0, 'chu', 30000, 12500, ?)`,
    [o, SDT, t('10:00:00')]);
  return true;
  });

  const lechA = await lechCua(A);
  k('A0 máy A (một đơn chương trình đúng sổ): dựng được + 0 lệch bất biến — có I23 (giảm theo dòng = giam_ct = sổ miễn + giảm; tắt điểm → 0 điểm)',
    dung === true && !lechA.length, `${dung} · ${lechA.join(' | ')}`);
  const xa = await A.goi('GET', '/export-all');
  k('A1 /export-all của A ra tệp', xa.status === 200 && Buffer.isBuffer(xa.tep) && xa.tep.length > 0, `HTTP ${xa.status}`);
  const [soA, dongA, donA] = [await docSo(A), await docDong(A), await docDon(A)];
  A.sv.close();

  const B = await dungMay('b');
  await B.db.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chu', ?)
    ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [bcrypt.hashSync(PIN_B, 4), t('08:00:00')]);
  const x = xa.tep ? await B.gui(xa.tep) : { status: 0 };
  k('K1 máy trống B + tệp của A + PIN → khôi phục 200, kiểm sổ 0 dòng ĐỎ', x.status === 200 && x.success === true && x.so_sach?.do === 0,
    `HTTP ${x.status} · ${x.code || ''} ${x.error || ''} · ${J(x.so_sach)}`);
  const soB = await docSo(B);
  k('K2 sổ lượt pos_don_ct sang B đủ MỌI cột (chương trình, SĐT, kỳ, tiền miễn / giảm, tích điểm…) = A', soB.length === 1 && J(soB) === J(soA), `A ${J(soA)} · B ${J(soB)}`);
  const dongB = await docDong(B);
  k('K3 dòng đơn giữ gia_ct + ct_phan: [Trà A 0 mien, Trà B 12.500 giam] = A', J(dongB) === J(dongA) && J(dongB.map?.((d) => [d.gia_ct, d.ct_phan])) === '[[0,"mien"],[12500,"giam"]]',
    `A ${J(dongA)} · B ${J(dongB)}`);
  const donB = await docDon(B);
  k('K4 đơn giữ số tiền: tạm tính 55.000, giảm 42.500 (giam_ct 42.500), khách trả 12.500, tiền hàng tính điểm 0', J(donB) === J(donA)
    && donB?.total === 12500 && donB?.giam_ct === 42500, `A ${J(donA)} · B ${J(donB)}`);
  k('K5 khách 0 điểm ở B (chương trình tắt tích điểm — khôi phục không sinh điểm)', await diem(B) === 0, String(await diem(B)));
  const lechB = await lechCua(B);
  k('K6 bất biến trên B sau khôi phục (có I23): 0 lệch', !lechB.length, lechB.join(' | '));
  B.sv.close();

  console.log(`\n  TỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n✖ Bài thử sập: ${e.stack || e.message}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
