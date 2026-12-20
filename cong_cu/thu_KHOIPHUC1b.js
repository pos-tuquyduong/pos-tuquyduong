#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KHOIPHUC-1b — kiểm sổ của khôi phục chạy ĐỦ các nhóm ĐỎ của màn Đối soát (MỘT danh sách phép) + mã khách không bị cấp lại
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KHOIPHUC1b.js [--may-chu <thư mục server>]
 *  Khuôn thu_KHOIPHUC1.js: database.js thật + libsql thật trên kho TẠM, route backup thật. Máy A sổ nhỏ SẠCH (bài tự kiểm: Đối soát ngày / tuần / tháng
 *  không dòng ĐỎ nào). Mỗi ca: chèn vào A đúng MỘT nhóm lệch → màn Đối soát THẬT của A (chayDoiSoat) xếp nhóm đó → /export-all → gỡ khỏi A →
 *  khôi phục tệp vào máy TRỐNG B. Ca: viec/KHOIPHUC-1b/ke_hoach.md mục 4 (chủ quán duyệt Q1 b, Q2 a, Q3 a).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khoiphuc1b_'));
const express = require(path.join(GOC, 'node_modules', 'express'));
const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
process.env.JWT_SECRET = 'thu_khoiphuc1b_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_khoiphuc1b_kh_' + Date.now();   // khác khoá quầy (khachAuth.khoaKhach)

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`.slice(0, 300);
const PIN_A = '1111', PIN_B = '2468';
const NGAY = '2026-12-10';   // sau mọi mốc AP_DUNG_TU: lệch ở ngày này là ĐỎ
const KHOANG = 1000000;      // chủ quán Q3 a: đẩy bộ đếm mã khách lên 1.000.000 trong lượt khôi phục sổ tiền
const t = (gio, ngay = NGAY) => `${ngay}T${gio}`;
const J = JSON.stringify;

/** Một máy chủ trên kho tạm riêng (khuôn thu_KHOIPHUC1.dungMay) + cửa thử token App (xacThucKhach thật). */
let soMay = 0;
async function dungMay(ten) {
  const file = path.join(THU_MUC, `${ten}_${++soMay}.db`);
  for (const m of Object.keys(require.cache)) if (m.startsWith(MAY_CHU + path.sep)) delete require.cache[m];
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + file } }), diaChiSX: () => '', FILE_THU: file } };
  imLang();
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const kh = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const app = express();
  app.use(express.json());
  app.use('/api/pos/backup', require(path.join(MAY_CHU, 'routes', 'backup.js')));
  app.get('/api/thu-kh', kh.xacThucKhach, (req, res) => res.json({ id: Number(req.khach.id) }));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const xoaTK = require(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js'));
  const { mayTrong } = require(path.join(MAY_CHU, 'utils', 'khoiPhuc.js'));
  noiLai();
  const goc = `http://127.0.0.1:${sv.address().port}`;
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const the = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET);
  const goi = async (method, url, body, token = the) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers: { Authorization: 'Bearer ' + token }, body });
      if (!(r.headers.get('content-type') || '').includes('json')) return { status: r.status, tep: Buffer.from(await r.arrayBuffer()) };
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const gui = (tep, pin = PIN_B) => {
    const f = new FormData();
    f.append('file', new Blob([tep]), 'POS-backup-2026-12-10.xlsx');
    f.append('pin', pin);
    return goi('POST', '/api/pos/backup/restore', f);
  };
  const bam = async () => {
    const h = crypto.createHash('sha1');
    for (const { name } of await db.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")) {
      h.update(name + J(await db.query(`SELECT * FROM ${name} ORDER BY rowid`)));
    }
    return h.digest('hex');
  };
  await db.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chu', ?)
    ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [bcrypt.hashSync(ten === 'a' ? PIN_A : PIN_B, 4), t('08:00:00')]);
  const ds = async (kieu, ngay = NGAY) => { imLang(); try { return await doiSoat.chayDoiSoat({ kieu, ngay }); } finally { noiLai(); } };
  return { ten, db, sv, goi, gui, bam, ds, doiSoat, xoaTK, kh, trong: () => mayTrong(db.query) };
}

/** Máy A — sổ nhỏ ĐÚNG luật: khách K có ví nạp + một đơn có điểm; đơn vãng lai ngày NGAY và 16.10 (để gắn mã bill). */
async function dungDuLieuA(A) {
  const r = (sql, a = []) => A.db.run(sql, a);
  await r("UPDATE pos_settings SET value = 'true' WHERE key = 'loyalty_enabled'");
  await r("UPDATE pos_settings SET value = '10000' WHERE key = 'loyalty_earn_per_amount'");
  const kId = Number((await r("INSERT INTO pos_customers (phone, name, created_at) VALUES ('0901000001', 'Khách Một', ?)", [t('08:00:00')])).lastInsertRowid);
  await r(`INSERT INTO pos_wallets (phone, balance, total_topup, total_spent, created_at, updated_at, thuong, qua) VALUES ('0901000001', 50000, 50000, 0, ?, ?, 0, 0)`,
    [t('09:00:00'), t('09:00:00')]);
  await r(`INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, balance_before, balance_after, payment_method, created_by, created_at, thuong, qua)
    VALUES ('0901000001', 'Khách Một', 'topup', 50000, 0, 50000, 'cash', 'chu', ?, 0, 0)`, [t('09:00:00')]);
  const don = async (code, luc, tong, sdt = null) => Number((await r(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, discount, total,
      payment_method, cash_amount, transfer_amount, balance_amount, status, payment_status, debt_amount, created_by, created_at)
    VALUES (?, ?, ?, ?, 0, ?, 'cash', ?, 0, 0, 'completed', 'paid', 0, 'chu', ?)`, [code, sdt, sdt ? 'Khách Một' : null, tong, tong, tong, luc])).lastInsertRowid);
  const d = {
    b1: await don('KPB-1', t('10:00:00'), 45000),
    b5: await don('KPB-5', t('10:30:00'), 25000),
    b2: await don('KPB-2', t('11:00:00'), 30000, '0901000001'),
    c1: await don('KPB-C1', t('10:00:00', '2026-10-16'), 20000),
    c2: await don('KPB-C2', t('10:10:00', '2026-10-16'), 20000),
  };
  await r("INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, created_by, created_at) VALUES ('0901000001', 'earn', 3, ?, 'chu', ?)", [d.b2, t('11:00:00')]);
  return { kId, d };
}

/** Dòng lệch của từng nhóm: lam() chèn vào A, bo() gỡ — A trở lại sạch. */
function nhomLech(A, d) {
  const r = (sql, a = []) => A.db.run(sql, a);
  const chen = async (bang, cot, a) => Number((await r(`INSERT INTO ${bang} (${cot}) VALUES (${cot.split(',').map(() => '?').join(', ')})`, a)).lastInsertRowid);
  const xoa = (bang, ids) => r(`DELETE FROM ${bang} WHERE id IN (${ids.join(',')})`);
  const ma = (code, order, luc, sdt) => chen('pos_signup_codes', 'code, order_id, issued_at, claimed_at, claimed_phone', [code, order, luc, luc.replace(/:00$/, ':05'), sdt]);
  const suKien = (khoa, maP, ketQua, lyDo, luc) => chen('pos_payos_su_kien', 'khoa, ma_payos, so_tien, ket_qua, ly_do, luc', [khoa, maP, 50000, ketQua, lyDo, luc]);
  const phien = (maP, nguon, tt, order) => chen('pos_phien_thanh_toan', 'than, tong, con_lai, cach, ma_payos, trang_thai, het_han, order_id, nguon, ly_do, nguoi_xac_nhan, luc_chot, nguoi_tao, tao_luc',
    ['{}', 25000, 25000, 'payos', maP, tt, t('10:40:00'), order, nguon, nguon === 'tay' ? 'khách chuyển khoản (thử)' : null, nguon === 'tay' ? 'chu' : null, t('10:31:00'), 'chu', t('10:29:00')]);
  let ids = [];
  const gom = async (ham) => { ids = await ham(); };
  return {
    // D1 — hai mã bill cùng claimed_phone, ngày NGAY (≥ mốc 17.10) → ĐỎ
    D1: { kieu: 'thang', lam: () => gom(async () => [await ma('KPD1A', d.b1, t('10:00:00'), '0903000009'), await ma('KPD1B', d.b5, t('10:30:00'), '0903000009')]),
      bo: () => xoa('pos_signup_codes', ids) },
    // D1 cũ — 16.10, NGAY DƯỚI mốc 17.10 → LỆCH CŨ (K5: vẫn khôi phục)
    D1_CU: { kieu: 'thang', ngay: '2026-10-16', lam: () => gom(async () => [await ma('KPD1C', d.c1, t('10:00:00', '2026-10-16'), '0903000008'),
      await ma('KPD1D', d.c2, t('10:10:00', '2026-10-16'), '0903000008')]), bo: () => xoa('pos_signup_codes', ids) },
    // CK — tiền về QR chưa khớp đơn (lệch số) → ĐỎ
    CK: { kieu: 'thang', lam: () => gom(async () => [await suKien('p:9001', 9001, 'chua_khop', 'số tiền lệch (thử)', t('12:00:00'))]), bo: () => xoa('pos_payos_su_kien', ids) },
    // CK cũ (05.01) — màn chỉ hiện ở kỳ tháng 1; khôi phục kiểm CẢ sổ → vẫn chặn
    CK_CU: { kieu: 'thang', ngay: '2026-01-05', lam: () => gom(async () => [await suKien('p:9002', 9002, 'chua_khop', 'số tiền lệch (thử)', t('12:00:00', '2026-01-05'))]),
      bo: () => xoa('pos_payos_su_kien', ids) },
    // CK nhánh "ghi tiền vượt khoản thật": phiên payOS có báo khớp (payOS) + báo vào ví (SePay) = ghi 2 lần, mỗi cổng báo 1
    CK_VUOT: { kieu: 'thang', lam: async () => { const p = await phien(9003, null, 'da_thu', d.b5);
      ids = [p, await suKien('p:9003', 9003, 'khop', null, t('10:31:00')), await suKien('sepay:9003', 9003, 'vao_vi', 'tiền về sau khi phiên đã thu (thử)', t('10:32:00'))]; },
    bo: async () => { await xoa('pos_phien_thanh_toan', [ids[0]]); await xoa('pos_payos_su_kien', ids.slice(1)); } },
    // CK cần xem — tiền về không thuộc phiên nào
    CK_XEM: { kieu: 'thang', lam: () => gom(async () => [await suKien('p:9004', 9004, 'khong_phien', null, t('12:10:00'))]), bo: () => xoa('pos_payos_su_kien', ids) },
    // DEN — đền tiền cho khách lẻ (đơn không SĐT) → CẦN XEM
    DEN: { kieu: 'thang', lam: () => gom(async () => [await chen('pos_damage_logs', 'order_id, order_code, customer_phone, product_code, product_name, quantity, unit_price, damage_value, reason, action, refund_amount, created_at',
      [d.b1, 'KPB-1', '', 'SP1', 'Món thử', 1, 5000, 5000, 'do_vo', 'refund', 5000, t('13:00:00')])]), bo: () => xoa('pos_damage_logs', ids) },
    // XNT — đơn chuyển khoản xác nhận tay → CẦN XEM
    XNT: { kieu: 'thang', lam: () => gom(async () => [await phien(9005, 'tay', 'da_thu', d.b5)]), bo: () => xoa('pos_phien_thanh_toan', ids) },
    // DC — điều chỉnh ví tay (sổ ví 'adjust' + số dư / tổng nạp theo, bất biến I4 / I18 vẫn đúng) → CẦN XEM
    DC: { kieu: 'thang', lam: async () => {
      ids = [await chen('pos_balance_transactions', 'customer_phone, customer_name, type, amount, balance_before, balance_after, payment_method, notes, created_by, created_at, thuong, qua',
        ['0901000001', 'Khách Một', 'adjust', 10000, 50000, 60000, 'cash', 'bù tay (thử)', 'chu', t('14:00:00'), 0, 0])];
      await r("UPDATE pos_wallets SET balance = 60000, total_topup = 60000 WHERE phone = '0901000001'"); },
    bo: async () => { await xoa('pos_balance_transactions', ids); await r("UPDATE pos_wallets SET balance = 50000, total_topup = 50000 WHERE phone = '0901000001'"); } },
    // SO — số hoá đơn trống không lý do (không phiên, không đơn) → ĐỎ ở Đối soát ngày (chủ quán Q1 b: chặn)
    SO: { kieu: 'ngay', lam: () => gom(async () => [await chen('pos_so_hoa_don', 'ngay, so, kenh, phien_id, order_id, luc', [NGAY, 7, 'HD', null, null, t('15:00:00')])]),
      bo: () => xoa('pos_so_hoa_don', ids) },
    // KET — két đếm tay lệch sổ → ĐỎ ở Đối soát ngày (Q1 b: KHÔNG chặn khôi phục)
    KET: { kieu: 'ngay', lam: () => gom(async () => [await chen('pos_doi_soat_ghi', 'loai, ky, so_tien, de_lai, nguoi, luc', ['ket', '2026-12-09', 0, 0, 'chu', t('22:00:00', '2026-12-09')]),
      await chen('pos_doi_soat_ghi', 'loai, ky, so_tien, de_lai, nguoi, luc', ['ket', NGAY, 999, 0, 'chu', t('22:00:00')])]), bo: () => xoa('pos_doi_soat_ghi', ids) },
    // SAN — sàn chuyển về mà tuần không có đơn sàn → lệch → ĐỎ ở Đối soát tuần (Q1 b: KHÔNG chặn)
    SAN: { kieu: 'tuan', lam: async () => { const kenh = await A.db.queryOne('SELECT id FROM pos_kenh ORDER BY id LIMIT 1')
        || { id: await chen('pos_kenh', 'ten, tien_to, mau, bat, luc_tao', ['Sàn thử', 'ST', '#00aa00', 1, t('07:00:00')]) };
      ids = [await chen('pos_kenh_chuyen', 'kenh_id, tuan_tu, so_tien, nguoi, luc', [kenh.id, '2026-12-07', 50000, 'chu', t('16:00:00')])]; }, bo: () => xoa('pos_kenh_chuyen', ids) },
    // I4 — số dư ví lệch sổ ví (bất biến — chặn như KHOIPHUC-1, canh hồi quy)
    I4: { kieu: 'thang', lam: () => r("UPDATE pos_wallets SET balance = 50001 WHERE phone = '0901000001'"),
      bo: () => r("UPDATE pos_wallets SET balance = 50000 WHERE phone = '0901000001'") },
  };
}

const nhom = (ds, n) => [...new Set((ds[n] || []).map((l) => l.bat_bien))].sort().join(',');

async function main() {
  console.log('\nTHỬ KHOIPHUC-1b — kiểm sổ khôi phục = mọi nhóm ĐỎ của màn Đối soát; mã khách không cấp lại');
  const A = await dungMay('a');
  const { kId, d } = await dungDuLieuA(A);
  const L = nhomLech(A, d);
  let B = await dungMay('b');
  const bTrong = async () => { if (!(await B.trong())) B = await dungMay('b'); return B; };   // máy trống cho mỗi ca chặn (gốc: lần trước có thể đã chép)

  muc('[A0] máy A sạch ở MỌI kỳ Đối soát dùng trong bài (điều kiện để mỗi ca chỉ vi phạm đúng một nhóm)');
  const KY = [['thang', NGAY], ['ngay', NGAY], ['tuan', NGAY], ['thang', '2026-10-16'], ['thang', '2026-01-05']];
  const sachA = [];
  for (const [kieu, ngay] of KY) { const x = await A.ds(kieu, ngay); if (x.do.length) sachA.push(`${kieu} ${ngay}: ${x.do.map((l) => l.bat_bien + ' ' + l.mo_ta).join(' | ')}`); }
  k('A0 Đối soát A (tháng 12, ngày 10.12, tuần 07.12, tháng 10, tháng 1): 0 dòng ĐỎ', !sachA.length, sachA.join(' || ').slice(0, 400));

  /** Ca chặn: dòng lệch của nhóm `n` → màn Đối soát của A ĐỎ đúng nhóm n → tệp → máy trống → 400 KHOI_PHUC_SO_LECH có n, máy vẫn trống, không đổi gì. */
  const caChan = async (ma, n, moTaCa) => {
    const x = L[n];
    await x.lam();
    const ds = await A.ds(x.kieu, x.ngay || NGAY);
    const tep = (await A.goi('GET', '/api/pos/backup/export-all')).tep;
    await x.bo();
    const b = await bTrong();
    const truoc = await b.bam();
    const kq = await b.gui(tep);
    const lech = [...new Set((kq.lech || []).map((l) => l.bat_bien))].join(',');
    k(`${ma} ${moTaCa}: Đối soát A (${x.kieu}) ĐỎ đúng nhóm ${n} → khôi phục 400 KHOI_PHUC_SO_LECH, lệch = ${n}, máy B vẫn trống, không đổi gì`,
      nhom(ds, 'do') === n && kq.status === 400 && kq.code === 'KHOI_PHUC_SO_LECH' && lech === n && (await b.trong()) && (await b.bam()) === truoc,
      `Đối soát ĐỎ [${nhom(ds, 'do')}] · ${moTa(kq)} · lệch [${lech}]`);
  };

  muc('[R] nhóm ĐỎ của màn Đối soát → khôi phục bị chặn như ĐỎ bất biến (nghiệm thu 2)');
  await caChan('R1', 'D1', 'D1 hai mã bill cùng SĐT nhận ngày 10.12');
  await caChan('R2', 'CK', 'CK tiền về QR chưa khớp đơn ngày 10.12');
  // CK cũ: màn chỉ hiện ở kỳ tháng 1 — khôi phục kiểm toàn sổ, không lọc kỳ
  L.CK = L.CK_CU; await caChan('R2b', 'CK', 'CK chưa khớp ngày 05.01 (cũ)');
  L.CK = L.CK_VUOT; await caChan('R2c', 'CK', 'CK phiên ghi tiền 2 lần vượt khoản thật (đơn + cộng ví)');
  // R2x (GOP-DOISOAT-XULY-1): dòng CK chủ quán đã bấm "Đã xử lý" → kiểm sổ khôi phục (lechToanSo) xếp nhóm da_xu_ly, KHÔNG ĐỎ — CÙNG vị từ với màn
  // Đối soát (chủ quán chốt: một vị từ cho mọi nơi đọc nhóm ĐỎ). Gọi thẳng lechToanSo trên A vì sổ đã xử lý không đi theo tệp (BANG_KHONG_KHOI_PHUC).
  {
    const sk = Number((await A.db.run('INSERT INTO pos_payos_su_kien (khoa, ma_payos, so_tien, ket_qua, ly_do, luc) VALUES (?, ?, ?, ?, ?, ?)',
      ['p:9091', 9091, 50000, 'chua_khop', 'số tiền lệch (thử)', t('12:20:00')])).lastInsertRowid);
    const so1 = await A.doiSoat.lechToanSo(A.db.query);
    const xl = Number((await A.db.run("INSERT INTO pos_tien_ve_xu_ly (su_kien_id, hanh_dong, cach, ghi_chu, nguoi, luc) VALUES (?, 'xu_ly', 'hoan_ngoai_may', 'đã hoàn ngoài máy (thử)', 'chu', ?)",
      [sk, t('12:30:00')])).lastInsertRowid);
    const so2 = await A.doiSoat.lechToanSo(A.db.query);
    await A.db.run('DELETE FROM pos_tien_ve_xu_ly WHERE id = ?', [xl]);
    await A.db.run('DELETE FROM pos_payos_su_kien WHERE id = ?', [sk]);
    const ck = (s, n) => (s[n] || []).filter((l) => l.bat_bien === 'CK').length;
    k('R2x CK chưa khớp: kiểm sổ khôi phục ĐỎ 1 dòng; chủ quán đánh dấu "Đã xử lý" → kiểm sổ 0 dòng CK ĐỎ, 1 dòng ở nhóm đã xử lý (cùng vị từ màn Đối soát)',
      ck(so1, 'do') === 1 && ck(so2, 'do') === 0 && ck(so2, 'da_xu_ly') === 1,
      `trước: đỏ ${ck(so1, 'do')} · sau đánh dấu: đỏ ${ck(so2, 'do')} · đã xử lý ${ck(so2, 'da_xu_ly')}`);
  }
  await caChan('R6', 'SO', 'SO số hoá đơn trống không lý do (Đối soát ngày)');
  // R6b (soát vòng 1): SO dời từ khối kỳ ngày sang danh sách chung — mỗi kỳ hiện ĐÚNG một dòng (không đếm hai lần ở kỳ ngày, có ở tuần / tháng)
  await L.SO.lam();
  const soMoiKy = [];
  for (const kieu of ['ngay', 'tuan', 'thang']) soMoiKy.push((await A.ds(kieu, NGAY)).do.filter((l) => l.bat_bien === 'SO').length);
  await L.SO.bo();
  k('R6b một số hoá đơn trống → Đối soát ngày / tuần / tháng mỗi kỳ ĐÚNG 1 dòng ĐỎ SO', soMoiKy.join(',') === '1,1,1', `ngày,tuần,tháng = ${soMoiKy.join(',')}`);
  await caChan('R9', 'I4', 'I4 số dư ví lệch sổ ví (bất biến — như KHOIPHUC-1)');

  // R1c (kế hoạch mục ca R1c + luồng hợp lệ 1; soát vòng 2): chủ quán cho nhận điểm nhiều lần → hai dòng diem_nhan_phone cùng SĐT là CẦN XEM, không chặn
  await A.db.run("UPDATE pos_settings SET value = '0' WHERE key = 'nhandiem_chi_lan_dau'");
  const r1c = [];
  for (const [code, don, luc] of [['KPD1E', null, '11:00:00'], ['KPD1F', null, '11:30:00']]) {   // không gắn đơn: I8 (điểm đơn) không dính vào ca
    r1c.push(Number((await A.db.run('INSERT INTO pos_signup_codes (code, order_id, issued_at, diem_nhan_phone, diem_nhan_luc) VALUES (?, ?, ?, ?, ?)',
      [code, don, t(luc), '0903000007', t(luc).replace(/:00$/, ':05')])).lastInsertRowid));
  }
  const dsR1c = await A.ds('thang');
  const tepR1c = (await A.goi('GET', '/api/pos/backup/export-all')).tep;
  await A.db.run(`DELETE FROM pos_signup_codes WHERE id IN (${r1c.join(',')})`);
  await A.db.run("UPDATE pos_settings SET value = '1' WHERE key = 'nhandiem_chi_lan_dau'");
  const kqR1c = await (await bTrong()).gui(tepR1c);
  const xemR1c = (kqR1c.so_sach?.can_xem || []).filter((l) => l.bat_bien === 'D1').length;
  k('R1c cài đặt cho nhận điểm nhiều lần + 2 dòng nhận điểm cùng SĐT: Đối soát A CẦN XEM D1 (không ĐỎ) → khôi phục 200, so_sach 0 đỏ, cần xem có D1',
    nhom(dsR1c, 'can_xem').split(',').includes('D1') && !nhom(dsR1c, 'do').includes('D1') && kqR1c.status === 200 && kqR1c.so_sach?.do === 0 && xemR1c === 1,
    `A xem [${nhom(dsR1c, 'can_xem')}] đỏ [${nhom(dsR1c, 'do')}] · ${moTa(kqR1c)} · cần xem D1 ${xemR1c}`);

  muc('[K5] nhóm CẦN XEM / LỆCH CŨ / KET / SAN → vẫn khôi phục, liệt kê như màn (chủ quán Q1 b; KHOIPHUC-1 Q1 b)');
  const k5 = ['D1_CU', 'CK_XEM', 'DEN', 'XNT', 'DC', 'KET', 'SAN'];
  for (const n of k5) await L[n].lam();
  const dsT12 = await A.ds('thang'), dsT10 = await A.ds('thang', '2026-10-16'), dsNg = await A.ds('ngay'), dsTu = await A.ds('tuan');
  k('K0 Đối soát A: tháng 12 CẦN XEM [CK,DC,DEN,XNT] không ĐỎ · tháng 10 LỆCH CŨ [D1] · ngày 10.12 ĐỎ chỉ [KET] · tuần 07.12 ĐỎ chỉ [SAN]',
    nhom(dsT12, 'can_xem') === 'CK,DC,DEN,XNT' && nhom(dsT12, 'do') === '' && nhom(dsT10, 'cu') === 'D1' && nhom(dsNg, 'do') === 'KET' && nhom(dsTu, 'do') === 'SAN',
    `T12 xem [${nhom(dsT12, 'can_xem')}] đỏ [${nhom(dsT12, 'do')}] · T10 cũ [${nhom(dsT10, 'cu')}] · ngày đỏ [${nhom(dsNg, 'do')}] · tuần đỏ [${nhom(dsTu, 'do')}]`);
  // X3 (kế hoạch ca X4 / luồng hợp lệ 6; soát vòng 3): khách K CÓ TRONG TỆP — ví lúc sao lưu + token App ký trên A trước giờ sao lưu (pv = phien_so)
  const viA = Number((await A.db.queryOne("SELECT balance FROM pos_wallets WHERE phone = '0901000001'"))?.balance);
  const tokenKA = A.kh.kyTokenKhach(kId, { pv: (await A.db.queryOne('SELECT phien_so FROM pos_customers WHERE id = ?', [kId]))?.phien_so });
  const tepK5 = (await A.goi('GET', '/api/pos/backup/export-all')).tep;
  for (const n of k5) await L[n].bo();
  const maxKhach = Number((await A.db.queryOne('SELECT MAX(id) AS m FROM pos_customers')).m);
  // SAU giờ sao lưu, trên máy A: khách K tự xoá tài khoản; một khách MỚI đăng ký (mã kế tiếp) — token App của họ còn trên điện thoại
  const kRow = await A.db.queryOne('SELECT * FROM pos_customers WHERE id = ?', [kId]);
  imLang(); const xoaA = await A.xoaTK.xoaTaiKhoan(kRow).finally(noiLai);
  const moiA = Number((await A.db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES ('0901000777', 'Khách sau giờ sao lưu', ?)", [t('20:00:00')])).lastInsertRowid);
  const tokenMoiA = A.kh.kyTokenKhach(moiA);

  const B2 = await bTrong();
  const kq = await B2.gui(tepK5);
  const ss = kq.so_sach || {};
  const xem = [...new Set((ss.can_xem || []).map((l) => l.bat_bien))].sort().join(','), cu = [...new Set((ss.cu || []).map((l) => l.bat_bien))].sort().join(',');
  k('K1 khôi phục 200; so_sach: 0 đỏ · cần xem đúng [CK,DC,DEN,XNT] · lệch cũ đúng [D1] (KET, SAN không chặn, không liệt kê — như Q1 b)',
    kq.status === 200 && ss.do === 0 && xem === 'CK,DC,DEN,XNT' && cu === 'D1', `${moTa(kq)} · xem [${xem}] · cũ [${cu}]`);
  const dsB = await B2.ds('ngay'), dsBt = await B2.ds('tuan');
  k('K2 màn Đối soát máy B sau khôi phục vẫn hiện như máy A: ngày 10.12 ĐỎ [KET], tuần 07.12 ĐỎ [SAN]', nhom(dsB, 'do') === 'KET' && nhom(dsBt, 'do') === 'SAN',
    `ngày [${nhom(dsB, 'do')}] · tuần [${nhom(dsBt, 'do')}]`);

  muc('[X] khách sau giờ sao lưu (nghiệm thu 3 + chủ quán Q3 a)');
  const kB = await B2.db.queryOne('SELECT * FROM pos_customers WHERE id = ?', [kId]);
  const tkKA = await B2.goi('GET', '/api/thu-kh', undefined, tokenKA);
  const viB = Number((await B2.db.queryOne("SELECT balance FROM pos_wallets WHERE phone = '0901000001'"))?.balance);
  k(`X3 K5: khách K có trong tệp dùng App bình thường trên máy B — token ký trên A trước giờ sao lưu → 200 đúng mã ${kId}; ví B = ví A lúc sao lưu (${viA}đ) — khôi phục không đổi mã / phiên của khách cũ (Q3 a)`,
    tkKA.status === 200 && tkKA.id === kId && viA > 0 && viB === viA, `${moTa(tkKA)} id ${tkKA.id} · ví B ${viB}`);
  k('X1a khách K xoá tài khoản trên A SAU giờ sao lưu → máy B (tệp cũ) có lại K với SĐT thật — đúng như hướng dẫn 5 bước ghi (máy không biết lần xoá đó)',
    xoaA?.daXoa === true && kB?.phone === '0901000001', `xoá A ${J(xoaA)} · B ${kB?.phone}`);
  imLang(); const xoaB = kB ? await B2.xoaTK.xoaTaiKhoan(kB).finally(noiLai) : (noiLai(), null);   // K1 bị chặn → B không có K: ca đỏ, không sập
  const kB2 = await B2.db.queryOne('SELECT phone FROM pos_customers WHERE id = ?', [kId]);
  const soB = await B2.doiSoat.lechToanSo(B2.db.query);
  k('X1b khách xoá lại trên máy B (cùng hàm xoaTaiKhoan mà cửa xoá tài khoản của App gọi — cửa route không đi qua ở đây) → ẩn danh XOA-, kiểm sổ B 0 ĐỎ', xoaB?.daXoa === true && String(kB2?.phone).startsWith('XOA-') && !soB.do.length,
    `${J(xoaB)} · ${kB2?.phone} · đỏ ${J(soB.do).slice(0, 200)}`);
  const moiB = Number((await B2.db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES ('0901000888', 'Khách mới máy B', ?)", [t('09:00:00', '2026-12-19')])).lastInsertRowid);
  k(`X2a khách mới trên máy B sau khôi phục: mã ≥ mã lớn nhất của tệp (${maxKhach}) + ${KHOANG} — không trùng mã ${moiA} của khách A tạo sau giờ sao lưu`,
    moiB >= maxKhach + KHOANG && moiB !== moiA, `mã mới ${moiB}`);
  const tk = await B2.goi('GET', '/api/thu-kh', undefined, tokenMoiA);
  k('X2b token App của khách tạo trên A sau giờ sao lưu → 401 trên máy B (không đọc được dữ liệu người mới)', tk.status === 401, `${moTa(tk)} id ${tk.id}`);
  const tkK = await B2.goi('GET', '/api/thu-kh', undefined, B2.kh.kyTokenKhach(moiB));
  k('X4 K5: token ký trên máy B cho khách mới của B → 200 đúng mã', tkK.status === 200 && tkK.id === moiB, moTa(tkK));

  const seq = async (M) => Number((await M.db.queryOne("SELECT seq FROM sqlite_sequence WHERE name = 'pos_customers'"))?.seq);
  const s0 = await seq(A);
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const wb = XLSX.read(tepK5, { type: 'buffer' });
  wb.SheetNames = wb.SheetNames.filter((s) => ['_Metadata', 'Sản phẩm', 'Cài đặt'].includes(s));
  const x5 = await A.gui(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }), PIN_A);
  k('X5 K5: khôi phục danh mục trên máy đang bán (không chế độ sổ tiền) → 200, bộ đếm mã khách KHÔNG bị đẩy', x5.status === 200 && (await seq(A)) === s0,
    `${moTa(x5)} · seq ${s0} → ${await seq(A)}`);

  // tệp có sổ tiền mà CHƯA có khách nào (sao lưu trước khách đầu tiên) — bộ đếm mã khách chưa có dòng, vẫn phải đẩy
  const A2 = await dungMay('a');
  await A2.db.run(`INSERT INTO pos_orders (code, subtotal, discount, total, payment_method, cash_amount, transfer_amount, balance_amount, status, payment_status,
    debt_amount, created_by, created_at) VALUES ('KPB-X6', 20000, 0, 20000, 'cash', 20000, 0, 0, 'completed', 'paid', 0, 'chu', ?)`, [t('10:00:00')]);
  const kh0 = Number((await A2.db.queryOne('SELECT COUNT(*) AS n FROM pos_customers')).n);
  const B3 = await dungMay('b');
  const x6 = await B3.gui((await A2.goi('GET', '/api/pos/backup/export-all')).tep);
  const moi6 = Number((await B3.db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES ('0901000999', 'Khách đầu tiên máy B', ?)", [t('09:00:00', '2026-12-19')])).lastInsertRowid);
  k(`X6 tệp sổ tiền chưa có khách nào → khôi phục 200, khách đầu tiên của máy B mang mã > ${KHOANG}`, kh0 === 0 && x6.status === 200 && moi6 > KHOANG,
    `khách trong tệp ${kh0} · ${moTa(x6)} · mã ${moi6}`);
  for (const m of [A2, B3]) m.sv.close();

  muc('[S] MỘT danh sách phép cho màn Đối soát và khôi phục (không chép danh sách)');
  const nguon = fs.readFileSync(path.join(MAY_CHU, 'utils', 'doiSoat.js'), 'utf8');
  const than = (ten) => { const i = nguon.indexOf(`async function ${ten}(`); return i < 0 ? '' : nguon.slice(i, nguon.indexOf('\n}\n', i)); };
  k('S1 doiSoat.js kê phepD1 / phepTienVe / phepSoTrong đúng MỘT lần (danh sách PHEP_THEM); chayLuot và lechToanSo cùng gọi chayPhepThem',
    (nguon.match(/\['D1', phepD1\]/g) || []).length === 1 && (nguon.match(/\['CK', phepTienVe\]/g) || []).length === 1 && (nguon.match(/\['SO', phepSoTrong\]/g) || []).length === 1
    && /chayPhepThem\(/.test(than('chayLuot')) && /chayPhepThem\(/.test(than('lechToanSo')),
    `D1 ${(nguon.match(/\['D1', phepD1\]/g) || []).length} · chayLuot ${/chayPhepThem\(/.test(than('chayLuot'))} · lechToanSo ${/chayPhepThem\(/.test(than('lechToanSo'))}`);

  for (const m of [A, B, B2]) m.sv.close();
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
