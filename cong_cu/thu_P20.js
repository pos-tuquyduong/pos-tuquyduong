#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ P20 — mã trên bill chỉ dùng được khi bill ĐÃ THANH TOÁN
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ POS-P20-v1. Xanh ngay từ đầu = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_P20.js
 *
 *  CHẠY THẬT, không stub tầng dữ liệu: database.js thật + libsql thật trên một
 *  file kho TẠM (thư mục tạm của hệ điều hành, xoá khi xong). Chỉ thay
 *  ketNoiKho (nơi DUY NHẤT quyết định kết nối — P8) để trỏ vào file tạm, và
 *  tắt SX. Không đụng data/pos_thu.db, không đụng Turso.
 *
 *  Đơn được tạo qua POST /orders THẬT → payment_status là của máy chủ tự tính,
 *  không phải do bài thử tự đặt. Bill chờ thu được thu qua pay-debt THẬT.
 *
 *  Chỉ so HTTP status và `code` — không dò chữ trong lời báo (E12).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const { donCu, laDonCu } = require('./gia_lap/donCu');   // BO-MAN-CU-1: dựng đơn cũ (ví / CK / nợ / gói) bằng thân taoDonGoc
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_p20_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

// ── Thay ketNoiKho TRƯỚC khi bất kỳ module nào require nó ─────────────────
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: {
    laMayThu: () => true,
    cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }),
    diaChiSX: () => '',          // SX tắt → checkStock/outStock chạy chế độ degraded
    FILE_THU: FILE_KHO,
  },
};
process.env.JWT_SECRET = 'thu_p20_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_p20';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', mo: '\x1b[2m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); }
  else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);

// Log của máy chủ (tạo đơn, SX tắt…) không phải kết quả thử — gom lại cho gọn.
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);   // KHO-3a (Câu 1): món thử có công thức + lô — bán trừ kho POS

  // POS-P20-v3 — MÓC giữa "phép kiểm ngoài giao dịch" và "mở giao dịch", để dựng
  // lại race claim cho CHẮC CHẮN (Promise.all trên kho cục bộ luôn chạy tuần tự,
  // người thứ hai bị phép kiểm claimed_at chặn trước, không tới UPDATE). Phải gắn
  // TRƯỚC khi require các route vì signup-codes.js lấy beginTransaction lúc nạp.
  // Móc chạy MỘT lần rồi tự gỡ; bình thường là null → đi thẳng hàm gốc.
  let mocTruocTx = null;
  const txGoc = db.beginTransaction;
  db.beginTransaction = async (...thamSo) => {
    const moc = mocTruocTx; mocTruocTx = null;
    if (moc) await moc();
    return txGoc(...thamSo);
  };

  const app = express();
  app.use(express.json());
  app.use('/api/pos/orders', require(path.join(GOC, 'server', 'routes', 'orders.js')));
  app.use('/api/pos/signup-codes', require(path.join(GOC, 'server', 'routes', 'signup-codes.js')));
  app.use('/api/pos/refunds', require(path.join(GOC, 'server', 'routes', 'refunds.js')));
  app.use('/api/pos/discount-codes', require(path.join(GOC, 'server', 'routes', 'discount-codes.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const token = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const datCaiDat = async (key, value) => db.run(
    `INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, value]);
  await datCaiDat('signup_enabled', '1');
  await datCaiDat('signup_discount_type', 'percent');
  await datCaiDat('signup_discount_value', '10');
  await datCaiDat('nhandiem_enabled', '1');
  await datCaiDat('loyalty_enabled', 'true');
  await datCaiDat('loyalty_earn_per_amount', '10000');
  await datCaiDat('flash_enabled', 'false');
  // VOUCHER-2 Q11(a) (chủ quán Q2 11.11): /claim phát voucher theo MẪU chọn ở Cài đặt → Voucher — mẫu y cấu hình cũ ở trên (giảm 10 % cả đơn,
  // hạn 30 ngày, ai cầm mã cũng dùng), để mọi ca dưới giữ nguyên số tiền.
  const getNow = require(path.join(GOC, 'server', 'utils', 'helpers.js')).getNow;
  const mauKM = await db.run(`INSERT INTO pos_mau_voucher (ten, kieu, gia_tri, tran, don_toi_thieu, ap_dung, han_ngay, chinh_chu, bat, tao_luc)
    VALUES ('Khách mới P20', 'phan_tram', 10, 0, 0, 'tat_ca', 30, 0, 1, ?)`, [getNow()]);
  await datCaiDat('signup_mau_voucher_id', String(Number(mauKM.lastInsertRowid)));

  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 25000 WHERE id = ?', [sp.id]);
  const mon = (sl = 1, tuGoi = false) =>
    ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl, from_package: tuGoi });

  let soSdt = 0;
  const sdtMoi = () => '09' + String(10000000 + (++soSdt)).padStart(8, '0');
  const napVi = async (phone, soTien) => db.run(
    `INSERT INTO pos_wallets (phone, balance, total_topup, total_spent, created_at, updated_at)
     VALUES (?, ?, ?, 0, datetime('now'), datetime('now'))`, [phone, soTien, soTien]);

  const goi = async (method, url, body, dichVu = false) => {
    const headers = { 'Content-Type': 'application/json' };
    if (dichVu) headers['X-Service-Key'] = process.env.POS_SERVICE_API_KEY;
    else headers.Authorization = 'Bearer ' + token;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
      let j = {}; try { j = await r.json(); } catch { /* body không phải JSON */ }
      return { status: r.status, ...j };
    } finally { noiLai(); }
  };

  // Tạo đơn qua POST /orders thật. Trả { id, ma, trangThaiTien } đọc lại từ DB. BO-MAN-CU-1: đơn chờ thu / nợ / ví / CK = ĐƠN CŨ (đường thẳng
  // nay chặn) → dựng bằng thân taoDonGoc (cong_cu/gia_lap/donCu.js), như dữ liệu đang có trên quầy.
  const taoDon = async (ten, body) => {
    const r = laDonCu(body) ? await donCu(path.join(GOC, 'server'), body).then((x) => ({ status: x.status, ...x.body })) : await goi('POST', '/orders', body);
    if (!r.success) throw new Error(`Không tạo được đơn "${ten}": ${r.status} ${r.error || ''}`);
    const o = await db.queryOne('SELECT id, payment_status, status FROM pos_orders WHERE id = ?', [r.order.id]);
    // LAM-TRON-1b (S7, chủ quán duyệt): đơn có SĐT — POST /orders KHÔNG trả mã (tờ dự phòng không in ô mã); mã vẫn ghi trong kho → đọc từ kho.
    const m = await db.queryOne('SELECT code FROM pos_signup_codes WHERE order_id = ? ORDER BY id LIMIT 1', [o.id]);
    if (!m) throw new Error(`Đơn "${ten}" không được phát mã in bill`);
    return { id: o.id, ma: m.code, trangThaiTien: o.payment_status, traMa: r.order.signup_code ?? null };
  };
  // VOUCHER-2 Q11(a) (Q2 + Q9 12.11): chỉ SĐT có tài khoản tạo SAU lúc in bill mới nhận được — tạo hồ sơ khách ngay trước khi nhận (mọi bill
  // của bài đã in trước đó). Phép đang thử của từng ca không đổi; ca "tài khoản có trước bill" nằm ở thu_VOUCHER2 [Q2].
  const claim = async (ma, phone = sdtMoi()) => {
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?) ON CONFLICT(phone) DO NOTHING', [phone, 'Khách ' + phone, getNow()]);
    return goi('POST', '/signup-codes/claim', { code: ma, phone }, true);
  };
  // VOUCHER-2 Q11(b): voucher của lần nhận là mã MỚI (grant khach_moi nối dòng mã bill) — không còn mang chữ mã bill. Đếm voucher của MỘT mã
  // bill = voucher mới qua grant + voucher kiểu cũ cùng chữ (dữ liệu trước VOUCHER-2). vcCua: mã voucher hiện có của mã bill.
  const hoaMa = (ma) => String(ma).toUpperCase();
  const demVoucherBill = async (ma) => Number((await db.queryOne(`SELECT (SELECT COUNT(*) FROM pos_voucher_grants g JOIN pos_discount_codes d
      ON UPPER(d.code) = UPPER(g.code) JOIN pos_signup_codes s ON s.id = g.nguon_id WHERE g.nguon = 'khach_moi' AND UPPER(s.code) = ?)
    + (SELECT COUNT(*) FROM pos_discount_codes WHERE UPPER(code) = ?) AS n`, [hoaMa(ma), hoaMa(ma)])).n);
  const vcCua = async (ma) => (await db.queryOne(`SELECT g.code FROM pos_voucher_grants g JOIN pos_signup_codes s ON s.id = g.nguon_id
    WHERE g.nguon = 'khach_moi' AND UPPER(s.code) = ? ORDER BY g.id DESC LIMIT 1`, [hoaMa(ma)]))?.code || ma;
  // Ca hoàn tác của DỮ LIỆU CŨ (voucher cùng chữ mã bill, không grant — còn trên production): đưa lần nhận vừa làm về đúng dạng cũ.
  const veDangCu = async (ma) => {
    const vc = await vcCua(ma);
    await db.run('UPDATE pos_discount_codes SET code = ? WHERE UPPER(code) = UPPER(?)', [hoaMa(ma), vc]);
    await db.run("DELETE FROM pos_voucher_grants WHERE nguon = 'khach_moi' AND UPPER(code) = UPPER(?)", [vc]);
  };
  const nhanDiem = (ma, phone = sdtMoi()) => goi('POST', '/signup-codes/nhan-diem', { code: ma, phone }, true);
  // KH-API-1 Q11: bill ghi SĐT khách thì chỉ SĐT đó nhận được mã. Bill không ghi SĐT → undefined → claim/nhanDiem dùng SĐT mới.
  const sdtTrenBill = async (ma) =>
    (await db.queryOne('SELECT order_customer_phone AS p FROM pos_signup_codes WHERE code = ?', [ma])).p || undefined;
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Bill CHƯA thanh toán → phải bị chặn, mã BILL_CHUA_THANH_TOAN');
  {
    const d1 = await taoDon('chờ thu 1', { items: [mon()], payment_method: 'cho_thu', debt_amount: 25000 });
    k(`đơn "mang ra bàn chưa thu" có payment_status = pending (máy chủ tự tính)`, d1.trangThaiTien === 'pending', d1.trangThaiTien);
    const r1 = await claim(d1.ma);
    k('/claim với bill chờ thu → 400 BILL_CHUA_THANH_TOAN', r1.status === 400 && r1.code === 'BILL_CHUA_THANH_TOAN', moTa(r1));

    const d2 = await taoDon('chờ thu 2', { items: [mon()], payment_method: 'cho_thu', debt_amount: 25000 });
    const r2 = await nhanDiem(d2.ma);
    k('/nhan-diem với bill chờ thu → 400 BILL_CHUA_THANH_TOAN', r2.status === 400 && r2.code === 'BILL_CHUA_THANH_TOAN', moTa(r2));

    const sdt3 = sdtMoi(); await napVi(sdt3, 10000);
    const d3 = await taoDon('kết hợp còn nợ', {
      customer_phone: sdt3, customer_name: 'Khách nợ', items: [mon()], payment_method: 'debt',
      balance_amount: 10000, debt_amount: 15000 });
    k('đơn trả kết hợp còn nợ có payment_status = partial', d3.trangThaiTien === 'partial', d3.trangThaiTien);
    k('(LAM-TRON-1b S7) đơn có SĐT: POST /orders không trả signup_code, mã vẫn ghi trong kho', d3.traMa === null && !!d3.ma, String(d3.traMa));
    const r3 = await claim(d3.ma);
    k('/claim với đơn kết hợp còn nợ → 400 BILL_CHUA_THANH_TOAN', r3.status === 400 && r3.code === 'BILL_CHUA_THANH_TOAN', moTa(r3));

    const sdt4 = sdtMoi();
    const d4 = await taoDon('ghi nợ khách quen', {
      customer_phone: sdt4, customer_name: 'Khách quen', items: [mon()], payment_method: 'debt', debt_amount: 25000 });
    const r4 = await nhanDiem(d4.ma);
    k('/nhan-diem với đơn ghi nợ → 400 BILL_CHUA_THANH_TOAN', r4.status === 400 && r4.code === 'BILL_CHUA_THANH_TOAN', moTa(r4));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] Đơn ĐÃ HUỶ → /claim phải chặn (trước đây /claim không đọc đơn)');
  {
    const d = await taoDon('sẽ huỷ', { items: [mon()], payment_method: 'cash', cash_amount: 25000 });
    const h = await goi('PUT', `/orders/${d.id}/cancel`, { reason: 'thử P20' });
    k('huỷ đơn qua PUT /cancel thật', h.status === 200, moTa(h));
    const r = await claim(d.ma);
    k('/claim với đơn đã huỷ → 400 DON_DA_HUY', r.status === 400 && r.code === 'DON_DA_HUY', moTa(r));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B2] Đơn ĐÃ HOÀN TIỀN (status refunded, payment_status vẫn paid) → phải chặn DON_DA_HOAN');
  {
    // Hoàn tiền qua đúng đường thật: POST /refunds rồi POST /refunds/:id/approve
    // (refunds.js ghi status='refunded', KHÔNG đổi payment_status → vẫn 'paid').
    const hoanTien = async (ten) => {
      const sdt = sdtMoi(); await napVi(sdt, 100000);
      const d = await taoDon(ten, { customer_phone: sdt, customer_name: 'Khách hoàn', items: [mon()], payment_method: 'balance', balance_amount: 25000 });
      const yc = await goi('POST', '/refunds', { order_id: d.id, reason: 'thử P20-v2' });
      k(`${ten}: POST /refunds → 200, refund_id là số`, yc.status === 200 && typeof yc.refund_id === 'number', moTa(yc));
      const duyet = await goi('POST', `/refunds/${yc.refund_id}/approve`, {});
      k(`${ten}: duyệt hoàn tiền qua route thật → 200`, duyet.status === 200, moTa(duyet));
      const o = await db.queryOne('SELECT status, payment_status FROM pos_orders WHERE id = ?', [d.id]);
      k(`${ten}: DB status = refunded, payment_status = paid`, o.status === 'refunded' && o.payment_status === 'paid',
        `${o.status} · ${o.payment_status}`);
      return d;
    };
    const d1 = await hoanTien('hoàn tiền 1');
    const r1 = await claim(d1.ma);
    k('/claim với đơn đã hoàn tiền → 400 DON_DA_HOAN', r1.status === 400 && r1.code === 'DON_DA_HOAN', moTa(r1));
    const d2 = await hoanTien('hoàn tiền 2');
    const r2 = await nhanDiem(d2.ma);
    k('/nhan-diem với đơn đã hoàn tiền → 400 DON_DA_HOAN', r2.status === 400 && r2.code === 'DON_DA_HOAN', moTa(r2));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] Race: người khác claim CÙNG MÃ lúc mình đã qua phép kiểm ngoài giao dịch → 409 MA_DA_DUNG, đúng 1 voucher');
  {
    const d = await taoDon('claim tranh nhau', { items: [mon()], payment_method: 'cash', cash_amount: 25000 });
    const sdtChen = sdtMoi(), sdtSau = sdtMoi();
    let nguoiChen = null;
    // Người đến sau đã qua mọi phép kiểm (mã chưa claim) và sắp mở giao dịch thì
    // người chen vào claim trọn vẹn xong. UPDATE của người sau phải thấy 0 dòng.
    //
    // PHÉP PHÂN BIỆT BẢN VÁ: "người đến sau → 409 MA_DA_DUNG" — đỏ trên v1 và trên
    // đột biến `chiem.changes > 5` (cả hai ra 500 vì vỡ UNIQUE). Hai phép "đúng 1
    // voucher" và "đúng SĐT" là phép CANH BẤT BIẾN: xanh cả trên v1 nhờ
    // UNIQUE(pos_discount_codes.code) + rollback (mã voucher = mã in bill); sẽ đỏ
    // nếu ai bỏ ràng buộc đó hoặc đổi cách sinh mã voucher. Chủ quán duyệt 26.09.2026.
    mocTruocTx = async () => { nguoiChen = await claim(d.ma, sdtChen); imLang(); };
    const r = await claim(d.ma, sdtSau);
    mocTruocTx = null;
    k('móc chạy: người chen vào claim được → 200',
      nguoiChen !== null && nguoiChen.status === 200, nguoiChen ? moTa(nguoiChen) : 'móc không chạy');
    k('người đến sau → 409 MA_DA_DUNG', r.status === 409 && r.code === 'MA_DA_DUNG', moTa(r));
    const v = { n: await demVoucherBill(d.ma) };   // VOUCHER-2 Q11(b): voucher mới nối mã bill qua grant
    k('đúng 1 voucher trong pos_discount_codes', Number(v.n) === 1, `có ${v.n}`);
    const m = await db.queryOne('SELECT claimed_phone FROM pos_signup_codes WHERE UPPER(code) = ?', [String(d.ma).toUpperCase()]);
    const sdtGhi = m ? m.claimed_phone : '(không có dòng)';
    k(`mã ghi đúng SĐT người chen vào (${sdtChen}), không bị người sau (${sdtSau}) ghi đè`,
      sdtGhi === sdtChen, String(sdtGhi));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[F] Race: người khác nhận điểm CÙNG MÃ lúc mình đã qua phép kiểm ngoài giao dịch → 400 MA_DA_NHAN_DIEM, đúng 1 dòng điểm');
  {
    const d = await taoDon('nhận điểm tranh nhau', { items: [mon()], payment_method: 'cash', cash_amount: 25000 });
    const sdtChen = sdtMoi(), sdtSau = sdtMoi();
    let nguoiChen = null;
    // POS-P20-v4 — đường song song của ca [E]: /nhan-diem cũng kiểm diem_nhan_luc
    // NGOÀI giao dịch rồi mới chiếm mã. Agent soát 26.09 xoá `AND diem_nhan_luc
    // IS NULL` mà thu_P20 và bộ kiểm vẫn xanh.
    //
    // PHÉP PHÂN BIỆT: "người đến sau → 400 MA_DA_NHAN_DIEM" — bỏ `AND diem_nhan_luc
    // IS NULL` thì UPDATE luôn được 1 dòng, người sau ra 200. Hai phép "đúng 1 dòng
    // điểm" và "đúng SĐT" là phép CANH: pos_point_transactions không có UNIQUE nào
    // đỡ (database.js), nên bỏ điều kiện đó thì cả hai cũng đỏ. Chủ quán duyệt 26.09.2026.
    mocTruocTx = async () => { nguoiChen = await nhanDiem(d.ma, sdtChen); imLang(); };
    const r = await nhanDiem(d.ma, sdtSau);
    mocTruocTx = null;
    k('móc chạy: người chen vào nhận điểm được → 200',
      nguoiChen !== null && nguoiChen.status === 200, nguoiChen ? moTa(nguoiChen) : 'móc không chạy');
    k('người đến sau → 400 MA_DA_NHAN_DIEM', r.status === 400 && r.code === 'MA_DA_NHAN_DIEM', moTa(r));
    const p = await db.queryOne('SELECT COUNT(*) AS n FROM pos_point_transactions WHERE order_id = ?', [d.id]);
    k('đúng 1 dòng pos_point_transactions của đơn', Number(p.n) === 1, `có ${p.n}`);
    const m = await db.queryOne('SELECT diem_nhan_phone FROM pos_signup_codes WHERE UPPER(code) = ?', [String(d.ma).toUpperCase()]);
    const sdtGhi = m ? m.diem_nhan_phone : '(không có dòng)';
    k(`mã ghi đúng SĐT người chen vào (${sdtChen}), không bị người sau (${sdtSau}) ghi đè`,
      sdtGhi === sdtChen, String(sdtGhi));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] Mã KHÔNG gắn đơn → /claim phải chặn như /nhan-diem vẫn chặn');
  {
    await db.run(`INSERT INTO pos_signup_codes (code, order_id, issued_at) VALUES ('P20KHONGDON', NULL, ?)`,
      [require(path.join(GOC, 'server', 'utils', 'helpers.js')).getNow()]);
    const r = await claim('P20KHONGDON');
    k('/claim với mã order_id NULL → 400 MA_KHONG_GAN_DON', r.status === 400 && r.code === 'MA_KHONG_GAN_DON', moTa(r));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q11] Bill ghi SĐT khách → SĐT KHÁC nhận mã bị chặn BILL_SDT_KHAC (KH-API-1)');
  {
    const sdt = sdtMoi(); await napVi(sdt, 100000);
    const d = await taoDon('ví Q11', { customer_phone: sdt, customer_name: 'Khách ví Q11', items: [mon()], payment_method: 'balance', balance_amount: 25000 });
    const r = await claim(d.ma);
    k('/claim bill ví bằng SĐT khác SĐT trên bill → 400 BILL_SDT_KHAC', r.status === 400 && r.code === 'BILL_SDT_KHAC', moTa(r));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] K5 — luồng HỢP LỆ phải KHÔNG bị chặn (cả /claim lẫn /nhan-diem)');
  const phaiQua = async (ten, d, nhanDiemMongDoi = 200) => {
    k(`${ten}: payment_status = paid`, d.trangThaiTien === 'paid', d.trangThaiTien);
    const sdt = await sdtTrenBill(d.ma);
    const a = await claim(d.ma, sdt);
    k(`${ten}: /claim → 200`, a.status === 200 && a.success === true, moTa(a));
    const b = await nhanDiem(d.ma, sdt);
    if (nhanDiemMongDoi === 200) k(`${ten}: /nhan-diem → 200`, b.status === 200 && b.success === true, moTa(b));
    else k(`${ten}: /nhan-diem → ${nhanDiemMongDoi} (luật CŨ, không phải P20)`, b.code === nhanDiemMongDoi, moTa(b));
  };
  {
    await phaiQua('thu ngay tiền mặt',
      await taoDon('tiền mặt', { items: [mon()], payment_method: 'cash', cash_amount: 25000, cash_received: 50000 }));
    await phaiQua('thu ngay chuyển khoản',
      await taoDon('chuyển khoản', { items: [mon()], payment_method: 'transfer', transfer_amount: 25000 }));

    const sdtVi = sdtMoi(); await napVi(sdtVi, 100000);
    await phaiQua('ví 10.000 + tiền mặt 15.000',
      await taoDon('ví', { customer_phone: sdtVi, customer_name: 'Khách ví', items: [mon()], payment_method: 'cash', balance_amount: 10000, cash_amount: 15000 }));
    // NAP-1 (đổi DIEM-THAT-1, chủ quán 01.11): đơn trả TRỌN bằng ví CÓ điểm như tiền mặt → /nhan-diem 200; voucher (/claim) vẫn qua (K5).
    const sdtViTron = sdtMoi(); await napVi(sdtViTron, 25000);
    const dViTron = await taoDon('ví trọn', { customer_phone: sdtViTron, customer_name: 'Khách ví', items: [mon()], payment_method: 'balance', balance_amount: 25000 });
    const cViTron = await claim(dViTron.ma, sdtViTron);
    const diemDonVi = async () => Number((await db.queryOne('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE order_id = ?', [dViTron.id])).n);
    const diemTruocNhan = await diemDonVi();
    const nViTron = await nhanDiem(dViTron.ma, sdtViTron);
    k('trả trọn bằng ví: /claim → 200; /nhan-diem → 200 (NAP-1: phần trả bằng ví có điểm)', cViTron.status === 200
      && nViTron.status === 200 && diemTruocNhan > 0 && await diemDonVi() > diemTruocNhan,   // có điểm lúc bán VÀ /nhan-diem bù thêm
      `${moTa(cViTron)} / ${moTa(nViTron)}`);

    // Đơn có giảm: máy chủ không nhận mức giảm client gửi, và từ KHACH-CK-1 (chủ quán 29.10) cũng không còn chiết khấu riêng
    // trong hồ sơ khách — đơn có giảm dựng bằng mã giảm tiền 5.000 (bản cũ dựng bằng hồ sơ fixed 5000).
    const sdtCK = sdtMoi();
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('P20_GIAM5K', 'fixed', 5000, 0, 0, 1)`);
    await phaiQua('có chiết khấu',
      await taoDon('chiết khấu', { customer_phone: sdtCK, customer_name: 'Khách CK', items: [mon()], payment_method: 'cash', cash_amount: 20000, discount_code: 'P20_GIAM5K' }));
    // KHACH-CK-1: hồ sơ dữ liệu cũ fixed 5000, mua KHÔNG mã, trả đủ 25.000 → đơn qua, tổng KHÔNG giảm (gốc tự giảm 5.000 → 400 không khớp).
    const sdtHoSo = sdtMoi();
    await db.run(`INSERT INTO pos_customers (phone, name, discount_type, discount_value) VALUES (?, 'Khách hồ sơ cũ', 'fixed', 5000)`, [sdtHoSo]);
    const rHoSo = await goi('POST', '/orders', { customer_phone: sdtHoSo, customer_name: 'Khách hồ sơ cũ', items: [mon()], payment_method: 'cash', cash_amount: 25000 });
    k('hồ sơ cũ fixed 5.000, không mã, trả 25.000 → 200, tổng 25.000 (chiết khấu riêng đã bỏ — KHACH-CK-1)', rHoSo.status === 200
      && Number(rHoSo.order?.total) === 25000, `${moTa(rHoSo)} · tổng ${rHoSo.order?.total}`);

    const sdtKH = sdtMoi(); await napVi(sdtKH, 10000);
    await phaiQua('trả kết hợp đủ tiền (ví + tiền mặt)',
      await taoDon('kết hợp đủ', { customer_phone: sdtKH, customer_name: 'Khách KH', items: [mon()], payment_method: 'mixed',
        balance_amount: 10000, cash_amount: 15000 }));

    // Lấy từ gói 0đ — gói thật trong pos_customer_packages.
    const sdtGoi = sdtMoi();
    const pk = await db.run(`INSERT INTO pos_packages (code, name, price, is_active) VALUES ('GOI_P20', 'Gói thử P20', 0, 1)`);
    const cp = await db.run(
      `INSERT INTO pos_customer_packages (customer_phone, package_id, status, total_qty, delivered_qty, created_at)
       VALUES (?, ?, 'active', 10, 0, datetime('now'))`, [sdtGoi, Number(pk.lastInsertRowid)]);
    await phaiQua('lấy từ gói 0đ',
      await taoDon('từ gói', { customer_phone: sdtGoi, customer_name: 'Khách gói', items: [mon(1, true)], payment_method: 'cash',
        customer_package_id: Number(cp.lastInsertRowid) }),
      'DON_KHONG_DU_DIEM');   // đơn 0đ không có điểm để nhân — luật có từ trước P20

    // Bill chờ thu → thu qua pay-debt THẬT → dùng được.
    const dCho = await taoDon('chờ thu rồi thu', { items: [mon()], payment_method: 'cho_thu', debt_amount: 25000 });
    const t = await goi('POST', `/orders/${dCho.id}/pay-debt`, { payment_method: 'cash' });
    k('pay-debt bill chờ thu → 200', t.status === 200, moTa(t));
    dCho.trangThaiTien = (await db.queryOne('SELECT payment_status FROM pos_orders WHERE id = ?', [dCho.id])).payment_status;
    await phaiQua('bill chờ thu SAU KHI pay-debt thu đủ', dCho);

    // Đơn kết hợp còn nợ → thu nốt → dùng được.
    const sdtNo = sdtMoi(); await napVi(sdtNo, 10000);
    const dNo = await taoDon('còn nợ rồi thu nốt', {
      customer_phone: sdtNo, customer_name: 'Khách nợ 2', items: [mon()], payment_method: 'debt', balance_amount: 10000, debt_amount: 15000 });
    const t2ck = await goi('POST', `/orders/${dNo.id}/pay-debt`, { payment_method: 'transfer' });
    k('pay-debt chuyển khoản → 400 THU_NO_CK_PHAI_QR (TIEN-KHOA-2: thu nợ chỉ tiền mặt)', t2ck.status === 400 && t2ck.code === 'THU_NO_CK_PHAI_QR', moTa(t2ck));
    const t2 = await goi('POST', `/orders/${dNo.id}/pay-debt`, { payment_method: 'cash' });   // TIEN-KHOA-2: thu nợ chỉ tiền mặt
    k('pay-debt thu nốt đơn kết hợp → 200', t2.status === 200, moTa(t2));
    dNo.trangThaiTien = (await db.queryOne('SELECT payment_status FROM pos_orders WHERE id = ?', [dNo.id])).payment_status;
    await phaiQua('đơn kết hợp SAU KHI thu nốt nợ', dNo);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] P20b — voucher sinh từ mã bill chỉ dùng được ở POST /orders khi đơn gốc còn completed + paid');
  {
    // Dùng mã ở POST /orders THẬT. Phép đối chiếu tiền của orders.js đòi cash_amount = tổng SAU giảm: mã 10 % trên
    // món 25.000 → 22.500. Cổng P20b trả 400 TRƯỚC phép đối chiếu, nên ca chặn không phụ thuộc số tiền gửi.
    const MA_LOI = 'MA_DON_GOC_KHONG_HOP_LE';
    const dungMa = (ma, tien) => goi('POST', '/orders', { items: [mon()], payment_method: 'cash', cash_amount: tien, discount_code: ma });
    const soDon = async () => Number((await db.queryOne('SELECT COUNT(*) AS n FROM pos_orders')).n);
    const luotDung = async (ma) => {
      const r = await db.queryOne('SELECT used_count FROM pos_discount_codes WHERE UPPER(code) = ?', [String(ma).toUpperCase()]);
      return r ? Number(r.used_count) : null;
    };
    const maTay = (ma) => db.run(
      `INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES (?, 'percent', 10, 0, 0, 1)`, [ma]);
    // Đơn gốc đã thanh toán, claim xong → voucher THẬT mang đúng mã bill.
    const donDaClaim = async (ten, body) => {
      const d = await taoDon(ten, body);
      const c = await claim(d.ma, await sdtTrenBill(d.ma));
      k(`${ten}: claim → 200`, c.status === 200, moTa(c));
      d.voucher = c.data?.voucher_code;   // VOUCHER-2 Q11(b): voucher là mã MỚI trả về, không còn là mã bill
      k(`${ten}: voucher là mã MỚI (≠ mã bill) — Q2`, !!d.voucher && d.voucher !== d.ma, `${d.voucher} / ${d.ma}`);
      return d;
    };
    // MA-GIAM-1 A2: /validate qua CÙNG cổng đơn gốc — màn Bán hàng báo hỏng ngay lúc kiểm mã, không đợi tạo đơn.
    const kiemMa = (ma) => goi('POST', '/discount-codes/validate', { code: ma, order_subtotal: 25000, items: [] });
    const phaiChan = async (ten, d) => {
      const v = await kiemMa(d.voucher);
      k(`${ten}: /validate → 400 ${MA_LOI}`, v.status === 400 && v.code === MA_LOI, moTa(v));
      const truoc = await soDon();
      const r = await dungMa(d.voucher, 22500);
      k(`${ten}: dùng voucher → 400 ${MA_LOI}`, r.status === 400 && r.code === MA_LOI, moTa(r));
      const sau = await soDon();
      k(`${ten}: không có đơn mới`, sau === truoc, `trước ${truoc} · sau ${sau}`);
      const n = await luotDung(d.voucher);
      k(`${ten}: used_count voucher = 0`, n === 0, String(n));
    };
    const phaiGiam = async (ten, ma) => {
      const v = await kiemMa(ma);
      k(`${ten}: /validate → 200 hợp lệ`, v.status === 200 && v.valid === true, moTa(v));
      const r = await dungMa(ma, 22500);
      k(`${ten}: dùng mã → 200`, r.status === 200 && r.success === true, moTa(r));
      const o = r.order ? await db.queryOne('SELECT discount_code, total FROM pos_orders WHERE id = ?', [r.order.id]) : null;
      k(`${ten}: đơn ghi mã, total 22.500`,
        !!o && String(o.discount_code).toUpperCase() === String(ma).toUpperCase() && Number(o.total) === 22500,
        o ? `${o.discount_code} · ${o.total}` : '(không có đơn)');
      const n = await luotDung(ma);
      k(`${ten}: used_count = 1`, n === 1, String(n));
    };

    // G1 — đơn gốc bị HUỶ sau khi claim.
    const g1 = await donDaClaim('G1 gốc tiền mặt', { items: [mon()], payment_method: 'cash', cash_amount: 25000 });
    const h = await goi('PUT', `/orders/${g1.id}/cancel`, { reason: 'thử P20b' });
    k('G1: huỷ đơn gốc → 200', h.status === 200, moTa(h));
    await phaiChan('G1 đơn gốc đã huỷ', g1);

    // G2 — đơn gốc HOÀN TIỀN qua route thật (status refunded, payment_status vẫn paid).
    const sdtG2 = sdtMoi(); await napVi(sdtG2, 100000);
    const g2 = await donDaClaim('G2 gốc trả ví',
      { customer_phone: sdtG2, customer_name: 'Khách G2', items: [mon()], payment_method: 'balance', balance_amount: 25000 });
    const yc = await goi('POST', '/refunds', { order_id: g2.id, reason: 'thử P20b' });
    const duyet = typeof yc.refund_id === 'number' ? await goi('POST', `/refunds/${yc.refund_id}/approve`, {}) : { status: 0 };
    k('G2: tạo + duyệt hoàn tiền → 200', yc.status === 200 && duyet.status === 200, `${moTa(yc)} / ${moTa(duyet)}`);
    await phaiChan('G2 đơn gốc đã hoàn', g2);

    // G3 — trạng thái lạ: payment_status rời khỏi paid (không route nào làm vậy — đặt thẳng trong DB).
    const g3 = await donDaClaim('G3 gốc tiền mặt', { items: [mon()], payment_method: 'cash', cash_amount: 25000 });
    await db.run("UPDATE pos_orders SET payment_status = 'pending' WHERE id = ?", [g3.id]);
    await phaiChan('G3 đơn gốc payment_status ≠ paid', g3);

    // G4 — K5: đơn gốc còn completed + paid → giảm đúng như trước.
    const g4 = await donDaClaim('G4 gốc tiền mặt', { items: [mon()], payment_method: 'cash', cash_amount: 25000 });
    await phaiGiam('G4 đơn gốc hợp lệ', g4.voucher);

    // G5 — K5: mã chủ quán tạo tay, không có dòng pos_signup_codes.
    await maTay('P20BTAY');
    await phaiGiam('G5 mã tay', 'P20BTAY');

    // G7 — K5: mã tay TRÙNG CHỮ với mã bill CHƯA claim của đơn chờ thu (ba nguồn mã chỉ kiểm trùng trong bảng mình).
    const g7 = await taoDon('G7 chờ thu', { items: [mon()], payment_method: 'cho_thu', debt_amount: 25000 });
    await maTay(g7.ma);
    await phaiGiam('G7 mã tay trùng chữ mã bill chưa claim', g7.ma);

    // G8 — MA-GIAM-1 A4 (AU4-1): voucher của đơn gốc ĐÃ HUỶ, gửi kèm khoảng trắng hai đầu → cổng vẫn tra bằng mã CHUẨN (codeRecord.code).
    const g8 = await donDaClaim('G8 gốc tiền mặt', { items: [mon()], payment_method: 'cash', cash_amount: 25000 });
    const h8 = await goi('PUT', `/orders/${g8.id}/cancel`, { reason: 'thử MA-GIAM-1' });
    k('G8: huỷ đơn gốc → 200', h8.status === 200, moTa(h8));
    {
      const truoc = await soDon();
      const v = await kiemMa('  ' + g8.voucher + '  ');
      k(`G8 mã có khoảng trắng, đơn gốc đã huỷ: /validate → 400 ${MA_LOI}`, v.status === 400 && v.code === MA_LOI, moTa(v));
      const r = await dungMa('  ' + g8.voucher + '  ', 22500);
      k(`G8 mã có khoảng trắng, đơn gốc đã huỷ: dùng voucher → 400 ${MA_LOI}`, r.status === 400 && r.code === MA_LOI, moTa(r));
      const sau = await soDon();
      k('G8: không có đơn mới', sau === truoc, `trước ${truoc} · sau ${sau}`);
    }

    // G9 / G10 — MA-GIAM-1 A3: mã bị xoá / vô hiệu GIỮA phép kiểm (ngoài giao dịch) và giao dịch → 400 MA_GIAM_KHONG_CON, không đơn.
    const maMatGiuaChung = async (ten, ma, lamMat) => {
      await maTay(ma);
      const truoc = await soDon();
      let mocChay = false;
      mocTruocTx = async () => { mocChay = true; await lamMat(); };
      const r = await dungMa(ma, 22500);
      mocTruocTx = null;
      k(`${ten}: móc chạy`, mocChay);
      k(`${ten}: dùng mã → 400 MA_GIAM_KHONG_CON`, r.status === 400 && r.code === 'MA_GIAM_KHONG_CON', moTa(r));
      const sau = await soDon();
      k(`${ten}: không có đơn mới`, sau === truoc, `trước ${truoc} · sau ${sau}`);
    };
    await maMatGiuaChung('G9 mã bị xoá giữa chừng', 'MG1XOA', () => db.run("DELETE FROM pos_discount_codes WHERE code = 'MG1XOA'"));
    await maMatGiuaChung('G10 mã bị vô hiệu giữa chừng', 'MG1TAT', () => db.run("UPDATE pos_discount_codes SET is_active = 0 WHERE code = 'MG1TAT'"));

    // G11 — K5 (A3): mã hết lượt giữa chừng vẫn trả mã lỗi CŨ (giả lập KB20 không phủ nhánh này — kich_ban.js:384–386).
    {
      await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active)
        VALUES ('MG1HETLUOT', 'percent', 10, 1, 0, 1)`);
      const truoc = await soDon();
      mocTruocTx = () => db.run("UPDATE pos_discount_codes SET used_count = 1 WHERE code = 'MG1HETLUOT'");
      const r = await dungMa('MG1HETLUOT', 22500);
      mocTruocTx = null;
      k('G11 mã hết lượt giữa chừng → 400 DISCOUNT_CODE_LIMIT_REACHED', r.status === 400 && r.code === 'DISCOUNT_CODE_LIMIT_REACHED', moTa(r));
      const sau = await soDon();
      k('G11: không có đơn mới', sau === truoc, `trước ${truoc} · sau ${sau}`);
    }

    // G12–G14 — MA-GIAM-1 A8: voucher mã bill KHÔNG đổi tên được (đổi tên = lách cổng P20b, cổng tra theo chữ mã).
    const dongGiam = (ma) => db.queryOne('SELECT id, code, is_active, discount_value FROM pos_discount_codes WHERE UPPER(code) = ?',
      [String(ma).toUpperCase()]);
    const g12 = await donDaClaim('G12 gốc tiền mặt', { items: [mon()], payment_method: 'cash', cash_amount: 25000 });
    const v12 = await dongGiam(g12.voucher);
    {
      const r = await goi('PUT', `/discount-codes/${v12.id}`, { code: 'MG1DOITEN' });
      k('G12 voucher mã bill: PUT đổi tên → 400 MA_BILL_KHONG_DOI_TEN', r.status === 400 && r.code === 'MA_BILL_KHONG_DOI_TEN', moTa(r));
      const sau = await db.queryOne('SELECT code FROM pos_discount_codes WHERE id = ?', [v12.id]);
      k('G12 voucher mã bill: code không đổi', sau.code === v12.code, `${v12.code} → ${sau.code}`);
    }
    {
      // K5: màn hình gửi lại ĐÚNG mã cùng các trường khác — tắt rồi bật lại + đổi giá trị vẫn như cũ.
      const tat = await goi('PUT', `/discount-codes/${v12.id}`, { code: v12.code, is_active: 0 });
      const bat = await goi('PUT', `/discount-codes/${v12.id}`, { code: v12.code, is_active: 1, discount_value: 15 });
      const d = await db.queryOne('SELECT is_active, discount_value FROM pos_discount_codes WHERE id = ?', [v12.id]);
      k('G13 voucher mã bill: PUT giữ mã, tắt rồi bật lại + đổi giá trị → 200, 200',
        tat.status === 200 && bat.status === 200 && Number(d.is_active) === 1 && Number(d.discount_value) === 15,
        `${moTa(tat)} / ${moTa(bat)} · ${JSON.stringify(d)}`);
    }
    {
      await maTay('P20BDOITEN');
      const v = await dongGiam('P20BDOITEN');
      const r = await goi('PUT', `/discount-codes/${v.id}`, { code: 'P20BTENMOI' });
      const sau = await db.queryOne('SELECT code FROM pos_discount_codes WHERE id = ?', [v.id]);
      k('G14 mã tay đổi tên → 200, mã mới', r.status === 200 && sau.code === 'P20BTENMOI', `${moTa(r)} · ${sau.code}`);
    }
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[H] P20c — một SĐT một lần (kiểm TRONG câu chiếm mã) · hoàn tác không xoá voucher đang dùng · mã lỗi thống nhất');
  {
    // Đua dựng bằng MÓC mocTruocTx (như [E], [F]) — Promise.all trên kho cục bộ chạy tuần tự, người sau bị phép
    // kiểm SĐT ngoài giao dịch chặn trước, ca xanh cả trên gốc (K3). Móc chạy GIỮA phép kiểm sớm và giao dịch.
    const donThu = (ten) => taoDon(ten, { items: [mon()], payment_method: 'cash', cash_amount: 25000 });
    const hoa = (ma) => String(ma).toUpperCase();
    const so = async (sql, ts) => Number((await db.queryOne(sql, ts)).n);
    const demClaim = (p) => so('SELECT COUNT(*) AS n FROM pos_signup_codes WHERE claimed_phone = ?', [p]);
    const demVoucher = demVoucherBill;   // VOUCHER-2 Q11(b)
    const demEarn = (p) => so("SELECT COUNT(*) AS n FROM pos_point_transactions WHERE customer_phone = ? AND type = 'earn'", [p]);
    const tongDiem = (p) => so("SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ? AND type = 'earn'", [p]);
    const dongMa = (ma) => db.queryOne('SELECT id, claimed_at FROM pos_signup_codes WHERE UPPER(code) = ?', [hoa(ma)]);
    const reset = async (ma) => goi('POST', `/signup-codes/${(await dongMa(ma)).id}/reset`);

    // H1 — A1: cùng SĐT, hai mã khác nhau, chồng nhau ở /claim.
    {
      const b1 = await donThu('H1 bill 1'), b2 = await donThu('H1 bill 2');
      const P = sdtMoi(); let chen = null;
      mocTruocTx = async () => { chen = await claim(b2.ma, P); imLang(); };
      const r = await claim(b1.ma, P);
      mocTruocTx = null;
      k('H1 móc chạy: claim mã thứ hai cùng SĐT → 200', chen !== null && chen.status === 200, chen ? moTa(chen) : 'móc không chạy');
      k('H1 người đến sau (cùng SĐT, mã khác) → 400 SDT_DA_NHAN', r.status === 400 && r.code === 'SDT_DA_NHAN', moTa(r));
      const n = await demClaim(P);
      k('H1 SĐT có đúng 1 dòng claimed', n === 1, `có ${n}`);
      const v = await demVoucher(b1.ma);
      k('H1 mã bill 1 không có voucher', v === 0, `có ${v}`);
    }

    // H2 — A2: cùng SĐT, hai mã khác nhau, chồng nhau ở /nhan-diem, chiLanDau BẬT (mặc định database.js).
    {
      const b1 = await donThu('H2 bill 1'), b2 = await donThu('H2 bill 2');
      const P = sdtMoi(); let chen = null;
      mocTruocTx = async () => { chen = await nhanDiem(b2.ma, P); imLang(); };
      const r = await nhanDiem(b1.ma, P);
      mocTruocTx = null;
      k('H2 móc chạy: nhận điểm mã thứ hai cùng SĐT → 200', chen !== null && chen.status === 200, chen ? moTa(chen) : 'móc không chạy');
      k('H2 người đến sau (cùng SĐT, mã khác) → 400 SDT_DA_NHAN', r.status === 400 && r.code === 'SDT_DA_NHAN', moTa(r));
      const n = await demEarn(P);
      k('H2 SĐT có đúng 1 dòng earn', n === 1, `có ${n}`);
      const d = await tongDiem(P);
      k('H2 điểm của SĐT = đúng một lần cộng', chen !== null && d === Number(chen.diem_cong), `tổng ${d} · một lần ${chen && chen.diem_cong}`);
    }

    // H2b — A2 · K5: chiLanDau TẮT → hai mã cùng SĐT đều nhận điểm như cũ.
    {
      await datCaiDat('nhandiem_chi_lan_dau', '0');
      const b1 = await donThu('H2b bill 1'), b2 = await donThu('H2b bill 2');
      const P = sdtMoi(); let chen = null;
      mocTruocTx = async () => { chen = await nhanDiem(b2.ma, P); imLang(); };
      const r = await nhanDiem(b1.ma, P);
      mocTruocTx = null;
      await datCaiDat('nhandiem_chi_lan_dau', '1');
      k('H2b chiLanDau tắt: móc → 200', chen !== null && chen.status === 200, chen ? moTa(chen) : 'móc không chạy');
      k('H2b chiLanDau tắt: người đến sau → 200', r.status === 200 && r.success === true, moTa(r));
      const n = await demEarn(P);
      k('H2b chiLanDau tắt: SĐT có 2 dòng earn', n === 2, `có ${n}`);
    }

    // H3 — A3: voucher được dùng ở POST /orders THẬT giữa phép kiểm sớm của /reset và giao dịch của nó.
    {
      const b = await donThu('H3 bill');
      const c = await claim(b.ma);
      k('H3 claim → 200', c.status === 200, moTa(c));
      let dung = null;
      const vc = await vcCua(b.ma);   // VOUCHER-2 Q11(b)
      mocTruocTx = async () => {
        dung = await goi('POST', '/orders', { items: [mon()], payment_method: 'cash', cash_amount: 22500, discount_code: vc });
        imLang();
      };
      const r = await reset(b.ma);
      mocTruocTx = null;
      k('H3 móc chạy: dùng voucher ở POST /orders → 200', dung !== null && dung.status === 200, dung ? moTa(dung) : 'móc không chạy');
      k('H3 hoàn tác voucher vừa được dùng → 400', r.status === 400, moTa(r));
      const v = await db.queryOne('SELECT used_count FROM pos_discount_codes WHERE UPPER(code) = ?', [hoa(vc)]);
      k('H3 voucher còn, used_count = 1', !!v && Number(v.used_count) === 1, v ? String(v.used_count) : '(voucher bị xoá)');
      const m = await dongMa(b.ma);
      k('H3 dòng mã vẫn claimed', !!m.claimed_at, String(m.claimed_at));
    }

    // H3b — A3 · K5: voucher chưa dùng → hoàn tác được, SĐT claim lại được chính mã đó.
    {
      const b = await donThu('H3b bill'); const P = sdtMoi();
      const c = await claim(b.ma, P);
      k('H3b claim → 200', c.status === 200, moTa(c));
      const r = await reset(b.ma);
      k('H3b hoàn tác voucher chưa dùng → 200', r.status === 200 && r.success === true, moTa(r));
      const v = await demVoucher(b.ma), m = await dongMa(b.ma);
      k('H3b voucher bị xoá, dòng mã hết claimed', v === 0 && !m.claimed_at, `voucher ${v} · claimed_at ${m.claimed_at}`);
      const c2 = await claim(b.ma, P);
      k('H3b claim lại cùng mã, cùng SĐT → 200', c2.status === 200, moTa(c2));
    }

    // H3c — A3 · K5: dòng đã claim mà KHÔNG còn voucher CÙNG MÃ (xoá tay ở màn Mã chiết khấu; claim trước 09.08 phát voucher mã khác) → hoàn tác được.
    {
      const b = await donThu('H3c bill');
      const c = await claim(b.ma);
      k('H3c claim → 200', c.status === 200, moTa(c));
      await veDangCu(b.ma);   // VOUCHER-2 Q11: ca của dữ liệu cũ (voucher cùng chữ mã bill)
      await db.run('DELETE FROM pos_discount_codes WHERE UPPER(code) = ?', [hoa(b.ma)]);
      const r = await reset(b.ma);
      k('H3c hoàn tác khi không còn voucher → 200', r.status === 200 && r.success === true, moTa(r));
      // MA-GIAM-1 A5 (P20c Phát hiện 10): ngoại lệ E12 — ở đây chính lời báo là thứ được sửa. Không voucher thì không báo "voucher cũ đã xoá".
      k('H3c lời báo không nhắc voucher', !String(r.message).includes('voucher'), String(r.message));
      const m = await dongMa(b.ma);
      k('H3c dòng mã hết claimed', !m.claimed_at, String(m.claimed_at));
    }

    // H3d — A3 (soát vòng 1, Z1): hoàn tác B đã qua phép kiểm sớm; chen giữa: hoàn tác A xong, khách P2 claim LẠI cùng mã.
    // B phải dừng — không được gỡ claim / xoá voucher của lần claim mới. Soát vòng 2: getNow() chỉ tới giây — ÉP claimed_at của lần
    // claim mới bằng giá trị cũ (cùng giây, TẤT ĐỊNH) để chỉ còn vế claimed_phone phân biệt.
    {
      const b = await donThu('H3d bill'); const P2 = sdtMoi();
      const c = await claim(b.ma);
      k('H3d claim lần đầu → 200', c.status === 200, moTa(c));
      const luc0 = (await dongMa(b.ma)).claimed_at;
      let rA = null, c2 = null;
      mocTruocTx = async () => {
        rA = await reset(b.ma); c2 = await claim(b.ma, P2); imLang();
        await db.run('UPDATE pos_signup_codes SET claimed_at = ? WHERE UPPER(code) = ?', [luc0, hoa(b.ma)]);
      };
      const rB = await reset(b.ma);
      mocTruocTx = null;
      k('H3d móc chạy: hoàn tác A → 200, claim lại → 200', !!rA && rA.status === 200 && !!c2 && c2.status === 200,
        `${rA ? moTa(rA) : 'móc không chạy'} / ${c2 ? moTa(c2) : '-'}`);
      k('H3d hoàn tác B (lần claim cũ đã bị hoàn tác) → 409', rB.status === 409, moTa(rB));
      const v = await demVoucher(b.ma);
      const m = await db.queryOne('SELECT claimed_phone FROM pos_signup_codes WHERE UPPER(code) = ?', [hoa(b.ma)]);
      k(`H3d voucher của lần claim mới còn, mã vẫn ghi ${P2}`, v === 1 && !!m && m.claimed_phone === P2,
        `voucher ${v} · claimed_phone ${m && m.claimed_phone}`);
    }

    // H3g — A3 (soát vòng 2, X1): như H3d nhưng CÙNG SĐT claim lại (đúng mục đích nút hoàn tác), claimed_at ép KHÁC giá trị cũ —
    // chỉ còn vế claimed_at phân biệt. Soát vòng 3 (K3, phép so bằng): ép CẢ hai phía — MUỘN hơn (thực tế: claim lại luôn sau) và SỚM hơn.
    // Soát vòng 4: ép NGAY trên / NGAY dưới theo đơn vị nhỏ nhất của cột (giây — getNow) quanh một mốc GHIM cố định T0 (không dùng giờ
    // thật + 1 giây: rơi vào giây :59 thì đổi phút, ca thất thường). Giá trị cực xa (2099 / 2000) chỉ giết `>=` / `<=`, để lọt so tới phút.
    const T0 = '2026-10-16T10:00:00';
    const hoanTacChongCungSdt = async (phia, lucEp) => {
      const b = await donThu(`H3g ${phia} bill`); const P = sdtMoi();
      const c = await claim(b.ma, P);
      k(`H3g ${phia}: claim lần đầu → 200`, c.status === 200, moTa(c));
      await db.run('UPDATE pos_signup_codes SET claimed_at = ? WHERE UPPER(code) = ?', [T0, hoa(b.ma)]);
      let rA = null, c2 = null;
      mocTruocTx = async () => {
        rA = await reset(b.ma); c2 = await claim(b.ma, P); imLang();
        await db.run('UPDATE pos_signup_codes SET claimed_at = ? WHERE UPPER(code) = ?', [lucEp, hoa(b.ma)]);
      };
      const rB = await reset(b.ma);
      mocTruocTx = null;
      k(`H3g ${phia}: móc chạy: hoàn tác A → 200, cùng SĐT claim lại → 200`, !!rA && rA.status === 200 && !!c2 && c2.status === 200,
        `${rA ? moTa(rA) : 'móc không chạy'} / ${c2 ? moTa(c2) : '-'}`);
      k(`H3g ${phia}: hoàn tác B (lần claim cũ, cùng SĐT) → 409`, rB.status === 409, moTa(rB));
      const v = await demVoucher(b.ma), m = await dongMa(b.ma);
      k(`H3g ${phia}: voucher của lần claim mới còn, mã vẫn claimed`, v === 1 && !!m.claimed_at, `voucher ${v} · claimed_at ${m.claimed_at}`);
    };
    await hoanTacChongCungSdt('muộn hơn 1 giây', '2026-10-16T10:00:01');
    await hoanTacChongCungSdt('sớm hơn 1 giây', '2026-10-16T09:59:59');

    // H3h — A3 · K5 (soát vòng 2): dòng có claimed_at mà claimed_phone NULL (dữ liệu lạ, màn hình không liệt kê) → hoàn tác được như gốc.
    {
      const b = await donThu('H3h bill');
      const c = await claim(b.ma);
      k('H3h claim → 200', c.status === 200, moTa(c));
      await db.run('UPDATE pos_signup_codes SET claimed_phone = NULL WHERE UPPER(code) = ?', [hoa(b.ma)]);
      const r = await reset(b.ma);
      k('H3h hoàn tác dòng claimed_phone NULL → 200', r.status === 200 && r.success === true, moTa(r));
      k('H3h lời báo không in "null" (ngoại lệ E12 — lời báo là thứ được sửa)', !String(r.message).includes('null'), String(r.message));
    }

    // H3i — A3 · GIỚI HẠN ĐÃ BIẾT (soát vòng 4, ca Z; chủ quán chọn b1 — giữ hành vi): voucher CHƯA dùng bị xoá tay (màn Mã chiết khấu)
    // đúng giữa phép kiểm sớm của /reset và giao dịch → 400 "vừa được dùng" (lời báo sai, dữ liệu đúng: không gỡ claim). Ca này KHOÁ hành vi
    // đã chấp nhận — muốn đổi sang hoàn tác được (b2) thì sửa ca này cùng lúc với code, có chủ quán duyệt.
    {
      const b = await donThu('H3i bill');
      const c = await claim(b.ma);
      k('H3i claim → 200', c.status === 200, moTa(c));
      await veDangCu(b.ma);   // VOUCHER-2 Q11: ca của dữ liệu cũ (voucher cùng chữ mã bill)
      mocTruocTx = async () => { await db.run('DELETE FROM pos_discount_codes WHERE UPPER(code) = ?', [hoa(b.ma)]); };
      const r = await reset(b.ma);
      mocTruocTx = null;
      k('H3i voucher bị xoá tay giữa phép kiểm và giao dịch → 400 (giới hạn đã biết, b1)', r.status === 400, moTa(r));
      const m = await dongMa(b.ma);
      k('H3i dòng mã vẫn claimed (không gỡ nửa chừng)', !!m.claimed_at, String(m.claimed_at));
    }

    // H3j — MA-GIAM-1 A5 (P20c Phát hiện 11): như H3g nhưng CÙNG giây, CÙNG SĐT — câu gỡ claim không phân biệt được, nhưng voucher đã là
    // của lần claim MỚI (id khác) → xoá theo id voucher đọc lúc kiểm được 0 dòng → 400, không gỡ claim, voucher mới còn.
    {
      const b = await donThu('H3j bill'); const P = sdtMoi();
      const c = await claim(b.ma, P);
      k('H3j claim lần đầu → 200', c.status === 200, moTa(c));
      await db.run('UPDATE pos_signup_codes SET claimed_at = ? WHERE UPPER(code) = ?', [T0, hoa(b.ma)]);
      let rA = null, c2 = null;
      mocTruocTx = async () => {
        rA = await reset(b.ma); c2 = await claim(b.ma, P); imLang();
        await db.run('UPDATE pos_signup_codes SET claimed_at = ? WHERE UPPER(code) = ?', [T0, hoa(b.ma)]);
      };
      const rB = await reset(b.ma);
      mocTruocTx = null;
      k('H3j móc chạy: hoàn tác A → 200, cùng SĐT claim lại → 200 (cùng giây)', !!rA && rA.status === 200 && !!c2 && c2.status === 200,
        `${rA ? moTa(rA) : 'móc không chạy'} / ${c2 ? moTa(c2) : '-'}`);
      k('H3j hoàn tác B (cùng giây, cùng SĐT) → 400', rB.status === 400, moTa(rB));
      const v = await demVoucher(b.ma), m = await dongMa(b.ma);
      k('H3j voucher của lần claim mới còn, mã vẫn claimed', v === 1 && !!m.claimed_at, `voucher ${v} · claimed_at ${m.claimed_at}`);
    }

    // H3k — MA-GIAM-1 A5: không có voucher lúc kiểm → bỏ bước xoá nhưng vẫn gỡ claim. Voucher cùng chữ chen vào giữa chừng (không thuộc
    // lần claim này) phải còn nguyên.
    {
      const b = await donThu('H3k bill');
      const c = await claim(b.ma);
      k('H3k claim → 200', c.status === 200, moTa(c));
      await veDangCu(b.ma);   // VOUCHER-2 Q11: ca của dữ liệu cũ (voucher cùng chữ mã bill)
      await db.run('DELETE FROM pos_discount_codes WHERE UPPER(code) = ?', [hoa(b.ma)]);
      mocTruocTx = () => db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active)
        VALUES (?, 'percent', 10, 0, 0, 1)`, [hoa(b.ma)]);
      const r = await reset(b.ma);
      mocTruocTx = null;
      const m = await dongMa(b.ma);
      k('H3k không voucher lúc kiểm → hoàn tác 200, mã hết claimed', r.status === 200 && !m.claimed_at, `${moTa(r)} · claimed_at ${m.claimed_at}`);
      const v = await demVoucher(b.ma);
      k('H3k voucher chen vào giữa chừng còn nguyên', v === 1, `có ${v}`);
    }

    // H3l — MA-GIAM-1 A5 (P20c Phát hiện 8): voucher ĐÃ DÙNG mang mã khác hoa thường → vẫn nhận ra, hoàn tác 400, không gỡ claim.
    {
      const b = await donThu('H3l bill');
      const c = await claim(b.ma);
      k('H3l claim → 200', c.status === 200, moTa(c));
      await veDangCu(b.ma);   // VOUCHER-2 Q11: ca của dữ liệu cũ (voucher cùng chữ mã bill)
      // LAM-TRON-1b: mã mới chỉ có số (LOWER không đổi gì) → dựng mã DẠNG CŨ có chữ cho cả dòng mã lẫn voucher, như dữ liệu cũ trên quầy
      const cu = 'HLCU-' + b.ma.slice(0, 4);
      await db.run('UPDATE pos_signup_codes SET code = ? WHERE UPPER(code) = ?', [cu, hoa(b.ma)]);
      await db.run('UPDATE pos_discount_codes SET code = ? WHERE UPPER(code) = ?', [cu, hoa(b.ma)]);
      b.ma = cu;
      await db.run('UPDATE pos_discount_codes SET code = LOWER(code), used_count = 1 WHERE UPPER(code) = ?', [hoa(b.ma)]);
      const tho = await db.queryOne('SELECT code FROM pos_discount_codes WHERE UPPER(code) = ?', [hoa(b.ma)]);
      k('H3l dữ liệu nền: mã voucher khác hoa thường mã bill', !!tho && tho.code !== hoa(b.ma), tho ? tho.code : '(không voucher)');
      const r = await reset(b.ma);
      k('H3l hoàn tác voucher đã dùng (khác hoa thường) → 400', r.status === 400, moTa(r));
      const m = await dongMa(b.ma);
      k('H3l dòng mã vẫn claimed', !!m.claimed_at, String(m.claimed_at));
    }

    // H3e — A3 (soát vòng 1, Z2): hai lần hoàn tác chồng nhau, voucher chưa ai dùng → lần sau 409 "vừa hoàn tác", không phải 400 "đã dùng".
    {
      const b = await donThu('H3e bill');
      const c = await claim(b.ma);
      k('H3e claim → 200', c.status === 200, moTa(c));
      let rA = null;
      mocTruocTx = async () => { rA = await reset(b.ma); imLang(); };
      const rB = await reset(b.ma);
      mocTruocTx = null;
      k('H3e móc chạy: hoàn tác A → 200', !!rA && rA.status === 200, rA ? moTa(rA) : 'móc không chạy');
      k('H3e hoàn tác B chồng lên → 409', rB.status === 409, moTa(rB));
    }

    // H3f — A3 · K5 (soát vòng 1, Z3): voucher used_count NULL — phép kiểm sớm `used_count > 0` coi là CHƯA dùng; vế trong giao dịch phải cùng nghĩa.
    {
      const b = await donThu('H3f bill');
      const c = await claim(b.ma);
      k('H3f claim → 200', c.status === 200, moTa(c));
      await veDangCu(b.ma);   // VOUCHER-2 Q11: ca của dữ liệu cũ (voucher cùng chữ mã bill)
      await db.run('UPDATE pos_discount_codes SET used_count = NULL WHERE UPPER(code) = ?', [hoa(b.ma)]);
      const r = await reset(b.ma);
      k('H3f hoàn tác voucher used_count NULL → 200', r.status === 200 && r.success === true, moTa(r));
      const v = await demVoucher(b.ma);
      k('H3f voucher bị xoá', v === 0, `có ${v}`);
    }

    // H4 — A4: mã lỗi (tuần tự, không đua).
    {
      const b1 = await donThu('H4 bill 1'), b2 = await donThu('H4 bill 2'), b3 = await donThu('H4 bill 3'), b4 = await donThu('H4 bill 4');
      const P = sdtMoi(), Q = sdtMoi();
      const c = await claim(b1.ma, P);
      const n = await nhanDiem(b3.ma, Q);
      k('H4 dữ liệu nền: claim + nhận điểm → 200, 200', c.status === 200 && n.status === 200, `${moTa(c)} / ${moTa(n)}`);
      const r1 = await claim(b1.ma);
      k('H4 /claim mã đã claim → 409 MA_DA_DUNG', r1.status === 409 && r1.code === 'MA_DA_DUNG', moTa(r1));
      const r2 = await claim(b2.ma, P);
      k('H4 /claim bằng SĐT đã claim → 400 SDT_DA_NHAN', r2.status === 400 && r2.code === 'SDT_DA_NHAN', moTa(r2));
      const r3 = await nhanDiem(b4.ma, Q);
      k('H4 /nhan-diem bằng SĐT đã nhận → 400 SDT_DA_NHAN', r3.status === 400 && r3.code === 'SDT_DA_NHAN', moTa(r3));
      const r4 = await nhanDiem(b3.ma);
      k('H4 /nhan-diem mã đã nhận điểm → 400 MA_DA_NHAN_DIEM (chủ quán giữ, kich_ban.js:192)',
        r4.status === 400 && r4.code === 'MA_DA_NHAN_DIEM', moTa(r4));
    }

    // H4b — K5 (soát vòng 1): MỘT SĐT dùng hai cửa với hai mã khác nhau — chặn SĐT chỉ soi cột của chính cửa đó.
    {
      const b1 = await donThu('H4b bill 1'), b2 = await donThu('H4b bill 2'), b3 = await donThu('H4b bill 3'), b4 = await donThu('H4b bill 4');
      const P = sdtMoi(), Q = sdtMoi();
      const n1 = await nhanDiem(b1.ma, P), c1 = await claim(b2.ma, P);
      k('H4b cùng SĐT: nhận điểm mã A → 200, rồi claim mã B → 200', n1.status === 200 && c1.status === 200, `${moTa(n1)} / ${moTa(c1)}`);
      const c2 = await claim(b3.ma, Q), n2 = await nhanDiem(b4.ma, Q);
      k('H4b cùng SĐT: claim mã A → 200, rồi nhận điểm mã B → 200', c2.status === 200 && n2.status === 200, `${moTa(c2)} / ${moTa(n2)}`);
    }

    // H6 — A1 (soát vòng 1): dòng mã bị xoá giữa phép kiểm và giao dịch (P26c xoá mã chưa dùng khi xoá đơn, orders.js:1621) → 404, không 500.
    {
      const b = await donThu('H6 bill');
      mocTruocTx = async () => { await db.run('DELETE FROM pos_signup_codes WHERE UPPER(code) = ?', [hoa(b.ma)]); };
      const r = await claim(b.ma);
      mocTruocTx = null;
      k('H6 /claim khi dòng mã vừa bị xoá → 404', r.status === 404, moTa(r));
      // Soát vòng 2 (K4): mỗi chỗ gọi baoChiemHong là một chỗ vá riêng — /nhan-diem cũng phải có ca.
      const b2 = await donThu('H6 bill 2');
      mocTruocTx = async () => { await db.run('DELETE FROM pos_signup_codes WHERE UPPER(code) = ?', [hoa(b2.ma)]); };
      const r2 = await nhanDiem(b2.ma);
      mocTruocTx = null;
      k('H6 /nhan-diem khi dòng mã vừa bị xoá → 404', r2.status === 404, moTa(r2));
    }

    // H5 — GHI CHÚ [c] · K5: mã trỏ tới đơn không còn → 404 KHONG_THAY_DON ở cả hai cửa.
    {
      await db.run(`INSERT INTO pos_signup_codes (code, order_id, issued_at) VALUES ('P20CMATDON', 99999999, ?)`,
        [require(path.join(GOC, 'server', 'utils', 'helpers.js')).getNow()]);
      const r1 = await claim('P20CMATDON');
      k('H5 /claim mã trỏ đơn không còn → 404 KHONG_THAY_DON', r1.status === 404 && r1.code === 'KHONG_THAY_DON', moTa(r1));
      const r2 = await nhanDiem('P20CMATDON');
      k('H5 /nhan-diem mã trỏ đơn không còn → 404 KHONG_THAY_DON', r2.status === 404 && r2.code === 'KHONG_THAY_DON', moTa(r2));
    }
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
