#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ QUET-2 — màn khách hiện voucher của khách TRƯỚC lúc thu: khách tự chạm chọn / nhân viên chọn hộ, MỘT nguồn sự thật ở máy chủ
 *  (bộ nhớ theo máy quầy), khoá khi thu, ẩn mã voucher trên màn khách (chủ quán 05.12 câu 4).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có /quay/gio, /voucher…; màn thu còn hiện "Voucher <MÃ>"). Xanh ngay từ đầu = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_QUET2.js
 *  Khuôn thu_MANKHACH1.js: database.js + libsql thật trên kho TẠM, chỉ thay ketNoiKho (P8), SX tắt, payOS giả trên 127.0.0.1.
 *  "Quầy hết sống" = lùi mốc trong bộ nhớ (boNhoChonVc), không ngủ. Chỉ ngủ 350 ms ở chỗ thử giới hạn nhịp chạm (300 ms).
 *  So HTTP status + `code`, không dò lời báo. Phần GIAO DIỆN (quầy / màn khách) chờ mẫu — thử ở đợt sau.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');   // đột biến: chạy trên bản chép server/ (viec/QUET-2/dot_bien.py)
const MAY_CHU = iMC > 0 && process.argv[iMC + 1] ? path.resolve(process.argv[iMC + 1]) : path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_quet2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU,'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_quet2_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_quet2_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.quet2.local/tra-ve';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const chuoiKy = (d) => Object.keys(d).sort().map((x) => `${x}=${d[x] == null ? '' : d[x]}`).join('&');
const hmac = (s) => crypto.createHmac('sha256', KHOA.ck).update(s).digest('hex');
const H_KHOA = 'X-Man-Khach-Khoa';
const ngu = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU,'database.js'));
  const { getNow } = require(path.join(MAY_CHU,'utils', 'helpers.js'));
  const vc = require(path.join(MAY_CHU,'utils', 'voucherCode.js'));
  const mk = require(path.join(MAY_CHU,'utils', 'manKhach.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const sx = require(path.join(MAY_CHU,'utils', 'sxApi.js'));
  sx.checkStock = async () => ({ sufficient: true });

  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_GIA_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: hmac(chuoiKy(data)) });
  });
  gia.post(/\/v2\/payment-requests\/.*\/cancel/, (req, res) => res.json({ code: '00', desc: 'success', data: {}, signature: hmac(chuoiKy({})) }));
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;

  const R = (f) => path.join(MAY_CHU,'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/thanh-toan', require(R('thanh-toan.js')));
  app.use('/api/pos/loyalty', require(R('loyalty.js')));
  app.use('/api/pos/man-khach', require(R('man-khach.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  // ── Dữ liệu nền ──
  const nvId = Number((await db.run(`INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_quet2', 'x', 'NV thử', 'staff', 1)`)).lastInsertRowid);
  const tkNv = jwt.sign({ userId: nvId }, KHOA_NV, { expiresIn: '1h' });
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['voucher_toi_da', '2']]) await datCaiDat(a, b);
  const sps = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 2');
  await db.run('UPDATE pos_products SET price = 25000, ton_gan_nhat = NULL WHERE id = ?', [sps[0].id]);
  const mon = (i, sl = 1) => ({ product_id: sps[i].id, sx_product_type: sps[i].sx_product_type, sx_product_id: sps[i].sx_product_id, quantity: sl });
  const SDT_A = '0912000111', SDT_B = '0912000222', SDT_C = '0912000333';
  for (const [s, t] of [[SDT_A, 'Khách A'], [SDT_B, 'Khách B'], [SDT_C, 'Khách C']]) await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [s, t, getNow()]);
  const phat = async (sdt, kieu, giaTri) => {
    const tx = await db.beginTransaction();
    try {
      const r = await vc.phatVoucher(tx, { ten: `Q2 ${kieu} ${giaTri}`, kieu, gia_tri: giaTri, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', han_ngay: 30, chinh_chu: 0 }, sdt, 'tay', {});
      await tx.commit(); return r.code.toUpperCase();
    } catch (e) { await tx.rollback(); throw e; }
  };
  const V1 = await phat(SDT_A, 'tien', 5000), V2 = await phat(SDT_A, 'phan_tram', 10), V3 = await phat(SDT_A, 'phan_tram', 20);
  const VB = await phat(SDT_B, 'tien', 7000);
  const gid = async (code) => Number((await db.queryOne('SELECT id FROM pos_voucher_grants WHERE UPPER(code) = ?', [code])).id);
  const ID = { V1: await gid(V1), V2: await gid(V2), V3: await gid(V3), VB: await gid(VB) };
  const MA_THEO_ID = { [ID.V1]: V1, [ID.V2]: V2, [ID.V3]: V3, [ID.VB]: VB };

  const goi = async (method, url, body, tk, them = {}) => {
    const headers = { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...them };
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const mt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const tapBang = (a, b) => JSON.stringify([...(a || [])].map(String).sort()) === JSON.stringify([...(b || [])].map(String).sort());

  const moQuay = async (id) => (await goi('POST', '/man-khach/quay/mo', id ? { quay_id: id } : {}, tkNv)).j;
  const ghep = async (ma, ten) => (await goi('POST', '/man-khach/ghep', { ma, ten })).j.khoa;
  const q1 = await moQuay(), q2 = await moQuay();
  const g1 = await ghep(q1.ma, 'Màn 1'), g2 = await ghep(q2.ma, 'Màn 2');
  const than = (sdt, vouchers = [], items = [mon(0, 2)]) => ({ customer_phone: sdt, customer_name: 'Khách', items, discount_code: null, ...(vouchers.length ? { vouchers } : {}) });
  const baoGio = (thanGio, quayId = q1.quay_id, tk = tkNv) => goi('POST', '/man-khach/quay/gio', { quay_id: quayId, than: thanGio }, tk);
  const hoiChon = (quayId = q1.quay_id, tk = tkNv) => goi('GET', `/man-khach/quay/voucher?quay_id=${quayId}`, undefined, tk);
  const latQuay = (ma, quayId = q1.quay_id, tk = tkNv) => goi('POST', '/man-khach/quay/voucher-lat', { quay_id: quayId, ma }, tk);
  const chot = (chon, quayId = q1.quay_id, tk = tkNv) => goi('POST', '/man-khach/quay/chot-voucher', { quay_id: quayId, chon }, tk);
  let lanLatMan = 0;
  const latMan = async (id, khoa = g1) => { const cho = 350 - (Date.now() - lanLatMan); if (cho > 0) await ngu(cho); lanLatMan = Date.now();
    return goi('POST', '/man-khach/voucher', { id }, null, khoa ? { [H_KHOA]: khoa } : {}); };
  const tt = (khoa = g1) => goi('GET', '/man-khach/trang-thai', undefined, null, { [H_KHOA]: khoa });
  const cv = (r) => r.j.chon_voucher || {};
  const chonMan = (r) => (cv(r).the || []).filter((t) => t.chon).map((t) => MA_THEO_ID[t.id]);
  const coMa = (tho) => [V1, V2, V3, VB].some((c) => tho.toUpperCase().includes(c));

  // ═════════════ A1. Màn khách chuyển chon_voucher ═════════════
  muc('A1. Quầy báo giỏ → màn khách hiện voucher');
  const b0 = await baoGio(than(SDT_A));
  k('T0 có cửa POST /man-khach/quay/gio (quầy báo giỏ) → 200', la(b0, 200), mt(b0));
  const t1 = await tt();
  const the1 = cv(t1).the || [];
  const dsVi = (await goi('GET', `/loyalty/vouchers/${SDT_A}`, undefined, tkNv)).j.data || [];
  k('T1 màn khách → che_do chon_voucher, 3 thẻ đúng id + mo_ta của ví (máy chủ dựng), món + tạm tính, 0/2, cho chạm',
    t1.j.che_do === 'chon_voucher' && the1.length === 3 && tapBang(the1.map((t) => t.id), [ID.V1, ID.V2, ID.V3])
      && the1.every((t) => dsVi.some((v) => v.id === t.id && v.mo_ta === t.mo_ta)) && (cv(t1).mon || []).length === 1 && cv(t1).tam_tinh === 50000
      && cv(t1).so_chon === 0 && cv(t1).toi_da === 2 && cv(t1).cho_cham === true, t1.tho.slice(0, 300));
  k('T1a màn khách KHÔNG nhận mã voucher, SĐT khách', t1.status === 200 && !coMa(t1.tho) && !t1.tho.includes(SDT_A), t1.tho.slice(0, 200));
  const rong = [];
  for (const [ten, th] of [['khách không voucher', than(SDT_C)], ['giỏ rỗng', than(SDT_A, [], [])], ['không khách', than(null)], ['không giỏ', null],
    ['giỏ nạp', { customer_phone: SDT_A, items: [], goi_nap_id: 1 }]]) {
    const b = await baoGio(th);
    rong.push(`${ten}:${b.status}/${(await tt()).j.che_do}`);
  }
  // MANKHACH-3 (chủ quán duyệt C1 — LUAT §6.8): giỏ hiện TỪ MÓN ĐẦU cho mọi khách → khách không voucher / không khách = màn giỏ; giỏ rỗng / không giỏ / giỏ nạp vẫn RẢNH
  const moiMan = { 'khách không voucher': 'chon_voucher', 'không khách': 'chon_voucher' };
  k('T1b khách không voucher / không khách → 200 + màn GIỎ (chon_voucher); giỏ rỗng / không giỏ / giỏ nạp → 200 + màn RẢNH',
    rong.length === 5 && rong.every((x) => x === `${x.split(':')[0]}:200/${moiMan[x.split(':')[0]] || 'ranh'}`), rong.join(' | '));
  await baoGio(than(SDT_A));

  // ═════════════ A2. Hai phía chọn, một nguồn ═════════════
  muc('A2. Khách chạm / nhân viên chạm — một nguồn sự thật');
  const h0 = await hoiChon();
  const l1 = await latMan(ID.V1);
  const h1 = await hoiChon();
  k('T2 khách chạm V1 trên màn khách → 200; quầy hỏi thấy V1 trong chon, lan tăng', la(l1, 200) && tapBang(h1.j.chon, [V1]) && h1.j.lan > (h0.j.lan ?? -1), `${mt(l1)} ${JSON.stringify(h1.j)}`);
  const bCu = await baoGio(than(SDT_A));   // quầy báo bản cũ (chưa có V1) — máy chủ giữ lựa chọn của khách
  k('T2a quầy báo giỏ bản cũ (không voucher) cùng khách → máy chủ GIỮ V1, trả chon cho quầy chép', la(bCu, 200) && tapBang(bCu.j.chon, [V1]) && tapBang((await hoiChon()).j.chon, [V1]),
    JSON.stringify(bCu.j));
  const l2 = await latQuay(V2);
  const t3 = await tt();
  k('T3 nhân viên chạm chip V2 ở quầy → màn khách thấy V1 + V2 đang chọn, 2/2', la(l2, 200) && tapBang(chonMan(t3), [V1, V2]) && cv(t3).so_chon === 2, `${mt(l2)} ${t3.tho.slice(0, 200)}`);
  const giam3 = cv(t3).giam || [];
  k('T3a dòng giảm trên màn khách có 2 voucher, KHÔNG hiện mã', giam3.filter((g) => /voucher/i.test(g.ten)).length === 2 && !coMa(t3.tho), JSON.stringify(giam3));

  // ═════════════ A3/B1. Tối đa N, giá do máy chủ tính, voucher hỏng ═════════════
  muc('A3. Tối đa N · voucher hỏng · giá máy chủ');
  const l3 = await latMan(ID.V3);
  // MANKHACH-3 C7 (§6.8 — luật VOUCHER-3 chủ quán duyệt): đủ N thì voucher còn lại đã "mờ" (S.mo, tính lúc dựng giỏ) → máy chủ trả ĐÚNG mã mờ
  // VUOT_SO_VOUCHER (mã chung với orders.js / hợp đồng /api/kh), không còn QUA_SO_VOUCHER riêng của màn khách
  k('T6 đủ N=2 rồi khách chạm thêm V3 → 409 VUOT_SO_VOUCHER, chon giữ nguyên', la(l3, 409, 'VUOT_SO_VOUCHER') && tapBang((await hoiChon()).j.chon, [V1, V2]), mt(l3));
  const l3q = await latQuay(V3);
  k('T6a nhân viên chạm thêm V3 khi đủ N → 409 VUOT_SO_VOUCHER', la(l3q, 409, 'VUOT_SO_VOUCHER'), mt(l3q));
  await latMan(ID.V2);
  const l4 = await latMan(ID.V3);
  k('T6b ca ngay dưới: bỏ V2 (1/2) → chạm V3 được', la(l4, 200) && tapBang((await hoiChon()).j.chon, [V1, V3]), mt(l4));
  await datCaiDat('voucher_toi_da', '3');
  await baoGio(than(SDT_A));   // MANKHACH-3 C7: lý do "mờ" tính lúc dựng giỏ → quầy báo lại giỏ (giữ chon) để máy chủ xét lại với N = 3
  const l5 = await latMan(ID.V2);   // V3 (%) đang chọn → V2 (% thứ hai) đã mờ: máy chủ KHÔNG cho chọn, trả lý do
  const h5 = await hoiChon(), t5 = await tt();
  const theV2 = (cv(t5).the || []).find((t) => t.id === ID.V2) || {};
  k('T5 voucher % thứ hai (VOUCHER-3: mờ sẵn) → 409 VOUCHER_PHAN_TRAM_HAI, chon giữ [V1, V3] + lý do ở nguồn chung (quầy và màn khách cùng thấy)',
    la(l5, 409, 'VOUCHER_PHAN_TRAM_HAI') && tapBang(h5.j.chon, [V1, V3]) && /một voucher giảm %/.test((h5.j.ly_do || {})[V2] || '') && theV2.chon === false
      && /một voucher giảm %/.test(theV2.loi || '') && !coMa(t5.tho),
    `${mt(l5)} ${JSON.stringify(h5.j)} ${JSON.stringify(theV2)}`);
  const tinh = await goi('POST', '/orders/tinh-thu', than(SDT_A, [V1, V3]), tkNv);
  const soVc = ((tinh.j.chiTiet || tinh.j).vouchers || tinh.j.vouchers || []).map((v) => v.so_tien).filter((x) => x > 0).sort();
  const soMan = (cv(t5).giam || []).filter((g) => /voucher/i.test(g.ten)).map((g) => g.tien).sort();
  k('T5a số giảm + "tạm tính sau giảm" trên màn khách = số POST /orders/tinh-thu với đúng voucher đang chọn (máy chủ tính)',
    soVc.length === 2 && JSON.stringify(soVc) === JSON.stringify(soMan) && Number.isFinite(tinh.j.total) && cv(t5).tong === Math.round(tinh.j.total),
    `tinh-thu ${JSON.stringify(soVc)} tổng ${tinh.j.total} · màn ${JSON.stringify(soMan)} tổng ${cv(t5).tong}`);
  await datCaiDat('voucher_toi_da', '2');

  // ═════════════ A2 (hai người cùng bấm) ═════════════
  muc('A2+. Hai người cùng bấm');
  const truoc = (await hoiChon()).j;
  const [r1, r2] = await Promise.all([latMan(ID.V1), latQuay(V3)]);
  const sau = (await hoiChon()).j, tSau = await tt();
  const soDoi = [r1, r2].filter((r) => r.status === 200).length;
  k('T4 khách bỏ V1 + nhân viên bỏ V3 cùng lúc → cả hai được tính, lan tăng đúng số lần đổi, quầy = màn khách',
    soDoi === 2 && tapBang(sau.chon, []) && sau.lan === truoc.lan + 2 && tapBang(chonMan(tSau), sau.chon) && !(cv(tSau).giam || []).some((g) => /voucher/i.test(g.ten)),
    `${mt(r1)} / ${mt(r2)} · ${JSON.stringify(truoc)} → ${JSON.stringify(sau)}`);

  // ═════════════ A4. Khoá lúc thu ═════════════
  muc('A4. Đã bấm thu → màn khách không đổi được');
  await latMan(ID.V1);
  const cLech = await chot([]);
  k('T15 quầy bấm thu với danh sách cũ (khách vừa chọn V1) → 409 VOUCHER_VUA_DOI + chon mới', la(cLech, 409, 'VOUCHER_VUA_DOI') && tapBang(cLech.j.chon, [V1]), `${mt(cLech)} ${cLech.tho.slice(0, 120)}`);
  const cKhop = await chot([V1.toLowerCase()]);
  const lKhoa = await latMan(ID.V3), tKhoa = await tt();
  k('T15a danh sách khớp → 200; từ lúc đó khách chạm → 409 DANG_THU; màn khách cho_cham = false', la(cKhop, 200) && la(lKhoa, 409, 'DANG_THU') && cv(tKhoa).cho_cham === false,
    `${mt(cKhop)} / ${mt(lKhoa)} / ${tKhoa.j.che_do}`);
  const lKhoaQ = await latQuay(V3);
  k('T15b đang thu → nhân viên chạm chip cũng 409 DANG_THU', la(lKhoaQ, 409, 'DANG_THU'), mt(lKhoaQ));
  await baoGio(than(SDT_A, [V1]));
  const lMo = await latMan(ID.V3);
  k('T15c thu hỏng / huỷ → quầy báo lại giỏ → mở khoá, khách chạm được', la(lMo, 200), mt(lMo));
  const cTrung = await chot([V1, V1]);   // máy chủ đang [V1, V3]: [V1, V1] cùng độ dài, mọi phần tử "có trong" — vẫn là LỆCH
  k('T15d quầy gửi [V1, V1] khi máy chủ giữ [V1, V3] → 409 VOUCHER_VUA_DOI (không khoá)', la(cTrung, 409, 'VOUCHER_VUA_DOI') && tapBang(cTrung.j.chon, [V1, V3]),
    `${mt(cTrung)} ${cTrung.tho.slice(0, 120)}`);
  // soát vòng 2: bấm thu khi quầy đã lâu không hỏi nhịp (S quá 10 giây) → vẫn phải KHOÁ; nhịp hỏi sau đó không được mở lại cho khách chạm
  const sHet = mk.boNhoChonVc && mk.boNhoChonVc.get(q1.quay_id);
  if (sHet) sHet.luc -= 11000;
  const cHet = await chot([V1, V3]);
  await hoiChon();
  const lHet = await latMan(ID.V3);
  k('T15h quầy lâu không hỏi nhịp rồi bấm thu (khớp) → 200 + KHOÁ; nhịp hỏi tiếp theo không mở khoá → khách chạm 409 DANG_THU',
    !!sHet && la(cHet, 200) && la(lHet, 409, 'DANG_THU'), `${mt(cHet)} / ${mt(lHet)}`);
  await baoGio(than(SDT_A, [V1]));   // thu xong / huỷ → quầy báo lại giỏ = mở khoá
  await latMan(ID.V3);
  const p = (await goi('POST', '/thanh-toan/phien', { cach: 'payos', don: than(SDT_A, [V1]) }, tkNv)).j.phien;
  await goi('POST', '/man-khach/quay/phien', { quay_id: q1.quay_id, phien_id: p?.id }, tkNv);
  const tThu = await tt(), lThu = await latMan(ID.V3);
  k('T7 có phiên QR đang chờ → màn khách "thu"; khách chạm → 409 DANG_THU', tThu.j.che_do === 'thu' && la(lThu, 409, 'DANG_THU'), `${tThu.j.che_do} / ${mt(lThu)}`);
  const giamThu = (tThu.j.thu || {}).giam || [];
  k('T7a (câu 4) màn THU có dòng voucher nhưng KHÔNG hiện mã voucher', giamThu.some((g) => /voucher/i.test(g.ten) && g.tien === 5000) && !coMa(tThu.tho), JSON.stringify(giamThu));
  await goi('POST', `/thanh-toan/phien/${p?.id}/huy`, {}, tkNv);
  const tHuy = await tt();
  k('T7b huỷ phiên → màn khách về chon_voucher', tHuy.j.che_do === 'chon_voucher', tHuy.j.che_do);
  // soát vòng 1: voucher gõ ở Ô MÃ (đường cũ) → đơn ghi discount_code = mã voucher → dòng "Mã <MÃ>" — đường song song của câu 4
  const pOMa = (await goi('POST', '/thanh-toan/phien', { cach: 'payos', don: { ...than(SDT_A), discount_code: V1.toLowerCase() } }, tkNv)).j.phien;
  await goi('POST', '/man-khach/quay/phien', { quay_id: q1.quay_id, phien_id: pOMa?.id }, tkNv);
  const tOMa = await tt();
  await goi('POST', `/thanh-toan/phien/${pOMa?.id}/huy`, {}, tkNv);
  await baoGio({ ...than(SDT_A), discount_code: V1 });
  const tOMaChon = await tt();
  await baoGio(than(SDT_A));
  const giamOMa = [...((tOMa.j.thu || {}).giam || []), ...(cv(tOMaChon).giam || [])];
  k('T7c voucher gõ ở ô mã → màn THU và màn chọn voucher có dòng "Voucher" 5.000đ, KHÔNG hiện mã',
    tOMa.j.che_do === 'thu' && tOMaChon.j.che_do === 'chon_voucher' && giamOMa.filter((g) => /voucher/i.test(g.ten) && g.tien === 5000).length === 2
      && !coMa(tOMa.tho) && !coMa(tOMaChon.tho), JSON.stringify(giamOMa));
  // soát vòng 3: đơn giao — "Tạm tính sau giảm" đã cộng phí giao → màn khách phải có dòng "Phí giao" để các dòng cộng ra đúng tổng
  const MA_BP = crypto.randomBytes(16).toString('hex');
  await db.run('INSERT INTO pos_giao_bao_phi (ma, dia_chi, km, loai_xe, phi, het_han, nguoi_tao, tao_luc) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [MA_BP, 'Số 1 Phố Thử', 3, 'bike', 25000, '2099-01-01T00:00:00', 'nv_quet2', getNow()]);
  const giaoThu = { ma_bao_phi: MA_BP, ten: 'Chị Nhận', sdt: '0988000111', ghi_chu: '' };
  await baoGio({ ...than(SDT_A), giao: giaoThu });
  const tGiao = await tt();
  const cg = cv(tGiao);
  const congRa = (h) => h.tam_tinh - (h.giam || []).reduce((s, g) => s + g.tien, 0) + (h.phi_giao || 0);
  const pGiao = (await goi('POST', '/thanh-toan/phien', { cach: 'payos', don: { ...than(SDT_A), giao: giaoThu } }, tkNv)).j.phien;
  await goi('POST', '/man-khach/quay/phien', { quay_id: q1.quay_id, phien_id: pGiao?.id }, tkNv);
  const tGiaoThu = await tt();
  const th = tGiaoThu.j.thu || {};
  await goi('POST', `/thanh-toan/phien/${pGiao?.id}/huy`, {}, tkNv);
  await baoGio(than(SDT_A));
  k('T17 đơn giao: màn chọn voucher + màn THU có phi_giao = 25.000; tạm tính − giảm + phí giao = "Tạm tính sau giảm" / tổng phiên',
    tGiao.j.che_do === 'chon_voucher' && cg.phi_giao === 25000 && congRa(cg) === cg.tong && tGiaoThu.j.che_do === 'thu' && th.phi_giao === 25000 && congRa(th) === th.tong,
    `chọn ${JSON.stringify({ t: cg.tam_tinh, g: cg.giam, p: cg.phi_giao, tong: cg.tong })} · thu ${JSON.stringify({ t: th.tam_tinh, g: th.giam, p: th.phi_giao, tong: th.tong })}`);

  // ═════════════ A5. Chỉ voucher của khách đang chọn ═════════════
  muc('A5. Chỉ voucher của khách đang chọn');
  const lB = await latMan(ID.VB);
  k('T8 màn khách chạm id voucher của khách KHÁC → 403 VOUCHER_KHONG_CUA_KHACH', la(lB, 403, 'VOUCHER_KHONG_CUA_KHACH'), mt(lB));
  const lBq = await latQuay(VB);
  k('T8a quầy chạm mã voucher của khách KHÁC → 403 VOUCHER_KHONG_CUA_KHACH', la(lBq, 403, 'VOUCHER_KHONG_CUA_KHACH'), mt(lBq));
  const viKhoa = await goi('GET', `/loyalty/vouchers/${SDT_B}`, undefined, null, { [H_KHOA]: g1 });
  k('T8b khoá màn khách gọi ví voucher /loyalty/vouchers/:phone → 401', la(viKhoa, 401), mt(viKhoa));
  const tQ2 = await tt(g2), lQ2 = await latMan(ID.V1, g2);
  k('T8c màn của quầy 2 (quầy 2 chưa báo giỏ) → rảnh, chạm voucher khách quầy 1 → 409 KHONG_CON_GIO', tQ2.j.che_do === 'ranh' && la(lQ2, 409, 'KHONG_CON_GIO') && !coMa(tQ2.tho),
    `${tQ2.j.che_do} / ${mt(lQ2)}`);
  const bB = await baoGio(than(SDT_B, [V1]));
  const tB = await tt();
  k('T8d quầy đổi sang khách B → chon của A bị xoá (không mang V1 sang), thẻ chỉ còn voucher của B',
    la(bB, 200) && tapBang((await hoiChon()).j.chon, []) && tapBang((cv(tB).the || []).map((t) => t.id), [ID.VB]), `${JSON.stringify(bB.j)} ${tB.tho.slice(0, 160)}`);
  const lA = await latMan(ID.V1);
  k('T8e sau khi đổi khách, chạm id voucher của khách A cũ → 403', la(lA, 403, 'VOUCHER_KHONG_CUA_KHACH'), mt(lA));
  const bLa = await baoGio(than(SDT_A), 'quay_khong_ton_tai');
  k('T8f quay_id lạ → 404 KHONG_THAY_QUAY (không tạo mục trong bộ nhớ)', la(bLa, 404, 'KHONG_THAY_QUAY') && !(mk.boNhoChonVc && mk.boNhoChonVc.has('quay_khong_ton_tai')), mt(bLa));
  await baoGio(null);
  k('T8g đơn mới / thu xong (quầy báo giỏ rỗng) → màn rảnh, quầy hỏi → không còn chọn', (await tt()).j.che_do === 'ranh' && !((await hoiChon()).j.chon || []).length);

  // ═════════════ A6. Công tắc ═════════════
  muc('A6. Công tắc "Cho khách tự chọn voucher"');
  await baoGio(than(SDT_A));
  await latQuay(V1);
  await datCaiDat('man_khach_chon_voucher', '0');
  const tTat = await tt(), lTat = await latMan(ID.V2), lTatQ = await latQuay(V2);
  k('T9 tắt → cho_cham false, màn chỉ còn thẻ ĐANG áp (V1)', cv(tTat).cho_cham === false && tapBang((cv(tTat).the || []).map((t) => t.id), [ID.V1]), tTat.tho.slice(0, 200));
  k('T9a tắt → khách chạm 403 TAT_CHON_VOUCHER; nhân viên vẫn chạm được ở quầy', la(lTat, 403, 'TAT_CHON_VOUCHER') && la(lTatQ, 200), `${mt(lTat)} / ${mt(lTatQ)}`);
  await db.run("DELETE FROM pos_settings WHERE key = 'man_khach_chon_voucher'");
  k('T9b thiếu dòng cài đặt → mặc định BẬT', cv(await tt()).cho_cham === true);
  const putSai = await goi('PUT', '/settings', { settings: { man_khach_chon_voucher: '2' } }, tkChu);
  const putDung = await goi('PUT', '/settings', { settings: { man_khach_chon_voucher: '0' } }, tkChu);
  k('T9c PUT /settings man_khach_chon_voucher "2" → 400; "0" → 200', la(putSai, 400) && la(putDung, 200), `${mt(putSai)} / ${mt(putDung)}`);
  await db.run("DELETE FROM pos_settings WHERE key = 'man_khach_chon_voucher'");

  // ═════════════ Sống / nhịp / cổng ═════════════
  muc('Sống · nhịp chạm · cổng');
  const S = mk.boNhoChonVc && mk.boNhoChonVc.get(q1.quay_id);
  if (S) S.luc -= 11000;
  const tChet = await tt();
  await hoiChon();
  const tSong = await tt();
  k('T10 quầy không còn báo quá 10 giây → màn rảnh; quầy hỏi nhịp lại → chon_voucher', !!S && tChet.j.che_do === 'ranh' && tSong.j.che_do === 'chon_voucher', `${tChet.j.che_do} → ${tSong.j.che_do}`);
  mk.boNhoChonVc && mk.boNhoChonVc.delete(q1.quay_id);   // giả máy chủ khởi động lại: bộ nhớ trống
  const hMat = await hoiChon();
  await baoGio(than(SDT_A));
  const hLai = await hoiChon();
  k('T10a máy chủ mất bộ nhớ → quầy hỏi nhịp nhận chua_co_gio (để báo lại giỏ); báo lại xong → hết dấu', la(hMat, 200) && hMat.j.chua_co_gio === true
    && la(hLai, 200) && !hLai.j.chua_co_gio && (await tt()).j.che_do === 'chon_voucher', `${JSON.stringify(hMat.j)} → ${JSON.stringify(hLai.j)}`);
  // soát vòng 3: giỏ ở máy chủ QUÁ HẠN nhưng còn (quầy hỏi nhịp hỏng > 10 giây) — nhân viên chạm chip là quầy còn sống → lật được, không mất
  // lần chạm; khách chạm (màn khách đang rảnh) vẫn 409 KHONG_CON_GIO
  const sCu = mk.boNhoChonVc && mk.boNhoChonVc.get(q1.quay_id);
  const truocHan = (await hoiChon()).j.chon || [];
  if (sCu) sCu.luc -= 11000;
  await ngu(350);
  const lHanMan = await latMan(ID.V2);
  const lHanQuay = await latQuay(V2);
  const sauHan = (await hoiChon()).j.chon || [];
  k('T18 giỏ máy chủ quá hạn mà còn: khách chạm → 409 KHONG_CON_GIO; nhân viên chạm chip → 200, lật đúng V2 (không mất lần chạm)',
    !!sCu && la(lHanMan, 409, 'KHONG_CON_GIO') && la(lHanQuay, 200) && truocHan.includes(V2) !== sauHan.includes(V2),
    `${mt(lHanMan)} / ${mt(lHanQuay)} · ${JSON.stringify(truocHan)} → ${JSON.stringify(sauHan)}`);
  if (la(lHanQuay, 200)) await latQuay(V2);   // trả về như trước
  await ngu(350);
  const n1 = await goi('POST', '/man-khach/voucher', { id: ID.V2 }, null, { [H_KHOA]: g1 });
  const n2 = await goi('POST', '/man-khach/voucher', { id: ID.V2 }, null, { [H_KHOA]: g1 });
  lanLatMan = Date.now();
  k('T16 khách chạm hai lần trong 300 ms → lần hai 429 CHAM_QUA_NHANH', la(n1, 200) && la(n2, 429, 'CHAM_QUA_NHANH'), `${mt(n1)} / ${mt(n2)}`);
  const cong = [await goi('POST', '/man-khach/voucher', { id: ID.V1 }), await goi('POST', '/man-khach/voucher', { id: ID.V1 }, null, { [H_KHOA]: 'khoa-la' }),
    await baoGio(than(SDT_A), q1.quay_id, null), await hoiChon(q1.quay_id, null), await latQuay(V1, q1.quay_id, null), await chot([], q1.quay_id, null)];
  k('T11 không khoá / khoá lạ → 401 (màn); không JWT → 401 cho /quay/gio · /quay/voucher · /quay/voucher-lat · /quay/chot-voucher', cong.every((r) => r.status === 401),
    cong.map(mt).join(' | '));
  const mayG1 = await db.queryOne("SELECT id FROM pos_man_khach_may WHERE ten = 'Màn 1'");
  await db.run('UPDATE pos_man_khach_may SET thu_hoi_luc = ? WHERE id = ?', [getNow(), mayG1.id]);
  const lThuHoi = await latMan(ID.V1);
  k('T11a màn đã bị thu hồi → 401 KHOA_THU_HOI', la(lThuHoi, 401, 'KHOA_THU_HOI'), mt(lThuHoi));

  sv.close(); svGia.close();
  return ket();
}

function ket() {
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.stack || e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
