#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ P26a — mã dòng vừa ghi (lastInsertRowid) trả ra JSON là SỐ, không BigInt
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3): kho trả BigInt → res.json ném lỗi →
 *  route GHI XONG rồi mới báo 500.
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_P26a.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến A5), như gia_lap/chay.js.
 *
 *  CHẠY THẬT như thu_P20.js: database.js thật + libsql thật trên file kho TẠM.
 *  Chỉ thay ketNoiKho (P8) để trỏ vào file tạm, tắt SX. Không đụng Turso.
 *  Chỉ so HTTP status, kiểu và id trong kho — không dò chữ (E12).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const { donCu } = require('./gia_lap/donCu');   // BO-MAN-CU-1: dựng đơn cũ (ví) bằng thân taoDonGoc
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_p26a_'));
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
process.env.JWT_SECRET = 'thu_p26a_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_p26a';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const laSo = (v) => typeof v === 'number' && Number.isInteger(v);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);   // KHO-3a (Câu 1): món thử có công thức + lô — bán trừ kho POS
  // MA-GIAM-1 (A1): MÓC chạy một lần ngay TRƯỚC câu `DELETE FROM pos_discount_codes` của route — dựng tất định cảnh "đơn vừa dùng mã"
  // chen giữa phép kiểm và câu xoá. NHATKY-CAIDAT-1: câu xoá đi trong GIAO DỊCH cùng nhật ký Cài đặt → móc ở tx.run của giao dịch, và câu
  // "đơn dùng mã" chạy trong CHÍNH giao dịch đó (giao dịch ghi giữ khoá — câu ngoài sẽ phải chờ). Bình thường null → đi thẳng hàm gốc.
  let mocXoaMa = null;
  const moTx = db.beginTransaction;
  db.beginTransaction = async (...a) => {
    const tx = await moTx(...a);
    const runGoc = tx.run.bind(tx);
    tx.run = async (sql, ...thamSo) => {
      if (mocXoaMa && /^\s*DELETE FROM pos_discount_codes/.test(sql)) { const m = mocXoaMa; mocXoaMa = null; await m(runGoc); }
      return runGoc(sql, ...thamSo);
    };
    return tx;
  };
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'refunds', 'discount-codes', 'settings', 'packages', 'rewards', 'loyalty', 'tiers']) {
    app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  }
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const token = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const nv = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_p26a', 'x', 'NV P26a', 'staff', 1)")).lastInsertRowid);
  const tokenNv = jwt.sign({ userId: nv }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const goi = async (method, url, body, tk = token) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { status: r.status, ...j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.error ? ' · ' + r.error : ''}`;
  // DOI-DIEM-1 (Q2, chủ quán duyệt 03.12): nhân viên đổi quà ở quầy phải có PIN khách — khách có hồ sơ + PIN thử (đã có PIN → bỏ qua).
  const PIN_KHACH = '1357';
  const doiQuaQuay = async (sdt, rewardId) => {
    await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?) ON CONFLICT(phone) DO NOTHING', [sdt, 'Khách thử']);
    await require(path.join(MAY_CHU, 'utils', 'pinKhach.js')).datPin(sdt, PIN_KHACH, PIN_KHACH, { lanDau: true, viec: 'dat_quay', nguoi: 'thu' });
    return goi('POST', '/loyalty/redeem', { phone: sdt, reward_id: rewardId, pin: PIN_KHACH });
  };
  const idKho = async (sql, a) => (await db.queryOne(sql, a))?.id;
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 25000 WHERE id = ?', [sp.id]);
  const SDT = '0926000001';
  await db.run(`INSERT INTO pos_wallets (phone, balance, total_topup, total_spent, created_at, updated_at)
    VALUES (?, 100000, 100000, 0, datetime('now'), datetime('now'))`, [SDT]);
  // Bảng trống thì id = 1 = rowsAffected → "đúng dòng" không phân biệt được (soát vòng 3). Đẩy id mỗi bảng đi một khác.
  for (const [i, bang] of ['pos_refund_requests', 'pos_discount_codes', 'pos_invoice_logs', 'pos_customer_packages',
    'pos_reward_catalog', 'pos_voucher_grants'].entries()) await db.run('INSERT INTO sqlite_sequence (name, seq) VALUES (?, ?)', [bang, 100 * (i + 1)]);

  console.log('\nTHỬ P26a — id trả ra JSON là số, đúng dòng vừa ghi');
  console.log('\n[A1] bốn route đưa thẳng lastInsertRowid vào res.json');
  // BO-MAN-CU-1: đơn trả bằng ví ngoài phiên = ĐƠN CŨ (đường thẳng nay chặn) → dựng bằng thân taoDonGoc (bài này thử các route GHI sau đơn).
  const don = await donCu(MAY_CHU, { customer_phone: SDT, customer_name: 'Khách P26a', payment_method: 'balance', balance_amount: 25000,
    items: [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }] }).then((x) => ({ status: x.status, ...x.body }));
  if (!don.success) throw new Error('không tạo được đơn trả bằng ví: ' + moTa(don));
  const c1 = await goi('POST', '/refunds', { order_id: don.order.id, reason: 'thử P26a' });
  const id1 = await idKho('SELECT id FROM pos_refund_requests WHERE order_id = ?', [don.order.id]);
  k('C1 POST /refunds → 200, refund_id là số, đúng dòng trong kho', c1.status === 200 && laSo(c1.refund_id) && c1.refund_id === id1,
    `${moTa(c1)} · refund_id ${c1.refund_id} · kho ${id1}`);
  const c2 = await goi('POST', '/discount-codes', { code: 'P26A_MA', discount_type: 'fixed', discount_value: 5000 });
  const id2 = await idKho('SELECT id FROM pos_discount_codes WHERE code = ?', ['P26A_MA']);
  k('C2 POST /discount-codes → 200, id là số, đúng dòng trong kho', c2.status === 200 && laSo(c2.id) && c2.id === id2,
    `${moTa(c2)} · id ${c2.id} · kho ${id2}`);
  const c3 = await goi('POST', '/settings/invoice/log', { order_id: don.order.id, order_code: don.order.code, invoice_number: 'HD-P26A' });
  const id3 = await idKho('SELECT id FROM pos_invoice_logs WHERE invoice_number = ?', ['HD-P26A']);
  k('C3 POST /settings/invoice/log → 200, data.id là số, đúng dòng trong kho', c3.status === 200 && laSo(c3.data?.id) && c3.data.id === id3,
    `${moTa(c3)} · id ${c3.data?.id} · kho ${id3}`);
  const goiId = Number((await db.run(`INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active)
    VALUES ('GOI_P26A', 'Gói P26a', 300000, 'ly', 10, 1)`)).lastInsertRowid);
  // P26b (D): route đã BỎ — không màn hình nào gọi, gói bán qua đơn hàng có thu tiền (KB9 giả lập).
  const dem4 = () => idKho('SELECT COUNT(*) AS id FROM pos_customer_packages WHERE customer_phone = ?', [SDT]);
  const truoc4 = await dem4();
  const c4 = await goi('POST', '/packages/buy', { customer_phone: SDT, package_id: goiId, total_qty: 10 });
  k('C4 POST /packages/buy → 404, không thêm dòng pos_customer_packages', c4.status === 404 && await dem4() === truoc4,
    `${moTa(c4)} · ${truoc4} → ${await dem4()} dòng`);

  console.log('\n[A1] đường trong giao dịch: beginTransaction().run');
  const tx = await db.beginTransaction();
  const r5 = await tx.run("INSERT INTO pos_settings (key, value, updated_at) VALUES ('thu_p26a', '1', datetime('now'))");
  await tx.commit();
  const id5 = Number((await db.queryOne("SELECT rowid AS id FROM pos_settings WHERE key = 'thu_p26a'")).id);
  k('C5 tx.run(INSERT) → lastInsertRowid là số, đúng dòng trong kho', laSo(r5.lastInsertRowid) && r5.lastInsertRowid === id5,
    `${typeof r5.lastInsertRowid} ${r5.lastInsertRowid} · kho ${id5}`);

  console.log('\n[A2] route đã tự bọc Number() — phải KHÔNG hỏng (K5)');
  const c7 = await goi('POST', '/rewards', { name: 'Quà P26a', points_cost: 10, discount_type: 'fixed', discount_value: 5000 });
  const id7 = await idKho('SELECT id FROM pos_reward_catalog WHERE name = ?', ['Quà P26a']);
  k('C7 POST /rewards → 200, id là số, đúng dòng trong kho', c7.status === 200 && laSo(c7.id) && c7.id === id7, `${moTa(c7)} · id ${c7.id} · kho ${id7}`);
  await db.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, expires_at, reason, created_by, created_at)
    VALUES (?, 'earn', 50, NULL, 'thử P26a', 'thu', datetime('now'))`, [SDT]);
  // DOI-DIEM-1 (Q2): nhân viên gọi /loyalty/redeem KHÔNG PIN khách → 400, chưa ghi voucher (gốc: 200).
  const c8a = await goi('POST', '/loyalty/redeem', { phone: SDT, reward_id: id7 });
  k('C8a (DOI-DIEM-1 Q2) /loyalty/redeem không PIN khách → 400, 0 voucher', c8a.status === 400
    && !(await idKho('SELECT id FROM pos_voucher_grants WHERE customer_phone = ?', [SDT])), moTa(c8a));
  const c8 = await doiQuaQuay(SDT, id7);
  const id8 = await idKho('SELECT id FROM pos_voucher_grants WHERE customer_phone = ? AND reward_id = ?', [SDT, id7]);
  k('C8 POST /loyalty/redeem → 200, grant_id là số, đúng dòng trong kho', c8.status === 200 && laSo(c8.data?.grant_id) && c8.data.grant_id === id8,
    `${moTa(c8)} · grant_id ${c8.data?.grant_id} · kho ${id8}`);
  const hang = await goi('GET', '/tiers');
  // SUA-C9-1 (chat 04.11): HANG-1 đòi PIN chủ quán cho mọi lần lưu hạng. Có bảng pos_pin_chu_quan → đặt sẵn PIN thử; luôn gửi `pin`
  // (máy chủ chưa có khoá PIN bỏ qua trường lạ). Điều C9 canh giữ nguyên: lưu lại hạng có sẵn → 200.
  if (await db.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_pin_chu_quan'")) {
    const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
    await db.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu_P26a', '2026-11-04T00:00:00')
      ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [bcrypt.hashSync('2468', 4)]);
  }
  const c9 = await goi('PUT', '/tiers', { ...hang.data, tiers: hang.data?.tiers, pin: '2468' });
  k('C9 PUT /tiers lưu lại hạng có sẵn → 200', hang.status === 200 && c9.status === 200, `${moTa(hang)} / ${moTa(c9)}`);

  console.log('\n[MA-GIAM-1 A1] DELETE /discount-codes/:id — "đã dùng hay chưa" chốt trong CÙNG câu xoá');
  const taoMa = async (code, daDung) => Number((await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit,
    used_count, is_active) VALUES (?, 'fixed', 5000, 0, ?, 1)`, [code, daDung])).lastInsertRowid);
  const dongMaGiam = (id) => db.queryOne('SELECT is_active, used_count FROM pos_discount_codes WHERE id = ?', [id]);
  {
    const id = await taoMa('MG1_DUA', 0);
    let mocChay = false;
    mocXoaMa = async (runGoc) => { mocChay = true; await runGoc('UPDATE pos_discount_codes SET used_count = 1 WHERE id = ?', [id]); };
    const r = await goi('DELETE', `/discount-codes/${id}`);
    mocXoaMa = null;
    const d = await dongMaGiam(id);
    k('M1 móc chạy: đơn dùng mã chen giữa phép kiểm và câu xoá', mocChay);
    k('M1 xoá mã vừa được dùng → 200, mã CÒN, is_active = 0', r.status === 200 && !!d && Number(d.is_active) === 0 && Number(d.used_count) === 1,
      `${moTa(r)} · ${d ? `is_active ${d.is_active} · used ${d.used_count}` : 'mã bị xoá cứng'}`);
  }
  {
    const id = await taoMa('MG1_CHUA', 0);
    const r = await goi('DELETE', `/discount-codes/${id}`);
    k('M2 xoá mã chưa dùng → 200, dòng mất (K5)', r.status === 200 && !(await dongMaGiam(id)), moTa(r));
    const id3 = await taoMa('MG1_NULL', null);
    const r3 = await goi('DELETE', `/discount-codes/${id3}`);
    k('M3 xoá mã used_count NULL → 200, dòng mất (như gốc)', r3.status === 200 && !(await dongMaGiam(id3)), moTa(r3));
    const id4 = await taoMa('MG1_DADUNG', 1);
    const r4 = await goi('DELETE', `/discount-codes/${id4}`);
    const d4 = await dongMaGiam(id4);
    k('M4 xoá mã đã dùng → 200, mã còn, is_active = 0', r4.status === 200 && !!d4 && Number(d4.is_active) === 0, `${moTa(r4)} · ${JSON.stringify(d4)}`);
    const r5 = await goi('DELETE', '/discount-codes/99999999');
    k('M5 xoá id không có → 404', r5.status === 404, moTa(r5));
  }

  console.log('\n[MA-GIAM-1 A6] POST /discount-codes/:id/increment-usage cần quyền manage_promotions');
  {
    const id = await taoMa('MG1_TANG', 0);
    const r6 = await goi('POST', `/discount-codes/${id}/increment-usage`, {}, tokenNv);
    const d6 = await dongMaGiam(id);
    k('M6 nhân viên (staff) tăng lượt → 403, used_count không đổi', r6.status === 403 && Number(d6.used_count) === 0, `${moTa(r6)} · used ${d6.used_count}`);
    const r7 = await goi('POST', `/discount-codes/${id}/increment-usage`, {});
    const d7 = await dongMaGiam(id);
    k('M7 chủ tăng lượt → 200, used_count tăng đúng 1 (K5, giả lập KB20)', r7.status === 200 && Number(d7.used_count) === Number(d6.used_count) + 1,
      `${moTa(r7)} · used ${d6.used_count} → ${d7.used_count}`);
  }

  sv.close();
  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n✖ Bài thử sập: ${e.message}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
