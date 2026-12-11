#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIAO-MA-1 — kho mã giảm phí Ahamove: dán danh sách (1 lượt / mã) hoặc một mã nhiều lượt; tự gắn cho đơn GIAO khi tiền món khách thật
 *  trả ≥ ngưỡng; giữ mã cho phiên thanh toán; "cho khách" / "quán giữ"; mã hỏng → mã kế; hỏng lúc gọi xe → quán bù; nhả mã khi huỷ / xoá.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (9efbd48 + ghép main: chưa có bảng mã, chưa có /giao-hang/ma-aha, ahamove.js chưa gửi promo_code).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_GIAOMA1.js
 *
 *  Khuôn thu_GIAOTOADO1.js: database.js + libsql thật trên kho TẠM; Ahamove là máy chủ GIẢ (AHAMOVE_BASE_URL). Số mong đợi viết TAY (K1).
 *  Máy giả hiểu `promo_code` (CHƯA KIỂM trên Ahamove thật — phiếu: hành vi thật chủ quán thử tay sau khi gộp). Bảng A.promo: mã → cách trả lời.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_giaoma1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_gm1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_gm1_kh_' + ngauNhien();
const BI_MAT = { api: 'ahk_' + ngauNhien(), token: 'aht_' + ngauNhien() };
process.env.AHAMOVE_API_KEY = BI_MAT.api;
process.env.AHAMOVE_SDT = '0900000091';
delete process.env.AHAMOVE_DIA_CHI_URL;
delete process.env.AHAMOVE_DIA_CHI_KHOA;
delete process.env.AHAMOVE_MOI_TRUONG;

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
const logGoc = console.log;
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; logGoc(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => logGoc(`\n${C.dam}${t}${C.het}`);
const nhatKy = [];
console.log = console.error = console.warn = console.info = (...a) => nhatKy.push(a.map(String).join(' '));
const J = (x) => String(JSON.stringify(x) ?? 'undefined');

// ─── Ahamove GIẢ ─────────────────────────────────────────────────────────
// A.promo[mã] = { gia: số tiền giảm } | { cach: 'tu_choi' | 'ban' | 'thieu_so' | 'muon' (báo phí nhận, tạo chuyến từ chối) | 'tao_ban' (báo phí nhận, tạo chuyến gặp Ahamove bận 503) | 'lech', gia, thuc (phí thật khi tạo) }
const A = { baoPhi: [], tao: [], phi: 25000, promo: {}, so: 0 };
function dungAhamoveGia(express) {
  const g = express();
  g.use(express.json());
  g.post('/v3/accounts/token', (req, res) => (req.body.api_key === BI_MAT.api ? res.json({ token: BI_MAT.token }) : res.status(401).json({})));
  g.post('/v3/orders/estimates', (req, res) => {
    A.baoPhi.push(req.body);
    const id = req.body.services?.[0]?._id, ma = req.body.promo_code, p = ma ? A.promo[ma] : null;
    if (ma && (!p || p.cach === 'tu_choi')) return res.status(400).json({ code: 'PROMO_INVALID' });
    if (p?.cach === 'ban') return res.status(503).json({});
    if (p?.cach === 'thieu_so') return res.json([{ _id: id, data: { distance: 3 } }]);
    res.json([{ _id: id, data: { distance: 3, total_price: A.phi - (p?.gia || 0), total_fee: A.phi } }]);
  });
  g.post('/v3/orders', (req, res) => {
    A.tao.push(req.body);
    const ma = req.body.promo_code, p = ma ? A.promo[ma] : null;
    if (ma && (!p || ['tu_choi', 'muon'].includes(p.cach))) return res.status(400).json({ code: 'PROMO_INVALID' });
    if (p?.cach === 'tao_ban') return res.status(503).json({});
    const phi = p?.cach === 'lech' ? p.thuc : A.phi - (p?.gia || 0);
    res.json({ order_id: 'AHA' + (++A.so), status: 'IDLE', order: { total_price: phi } });
  });
  g.get('/v3/orders/tracks/:ma', (req, res) => res.status(404).json({}));
  return g;
}

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow, truGiay } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const giaoHang = require(path.join(GOC, 'server', 'utils', 'giaoHang.js'));
  const vc = require(path.join(GOC, 'server', 'utils', 'voucherCode.js'));
  const svAha = await new Promise((ok) => { const s = dungAhamoveGia(express).listen(0, '127.0.0.1', () => ok(s)); });
  process.env.AHAMOVE_BASE_URL = `http://127.0.0.1:${svAha.address().port}`;
  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'settings', 'refunds', 'thanh-toan', 'hoaDon', 'wallets']) app.use('/api/pos/' + (r === 'hoaDon' ? 'hoa-don' : r), require(R(r + '.js')));
  app.use('/api/pos/giao-hang', require(R('giao-hang.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(GOC, 'server', 'middleware', 'khachAuth.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;

  const owner = (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id;
  const nguoi = { owner };
  for (const v of ['manager', 'staff']) nguoi[v] = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['gm1_' + v, 'gm1_' + v, v])).lastInsertRowid);
  const tk = Object.fromEntries(Object.entries(nguoi).map(([v, id]) => [v, jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '1h' })]));
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'], ['giao_gio_nhan', ''],
    ['giao_km_toi_da', '10'], ['giao_sdt_quan', '0900000777'], ['giao_diem_lay', J({ dia_chi: 'Quán thử, Hà Nội', lat: 21.02, lng: 105.82 })]]) await datCaiDat(a, b);
  const SDT = '0911000091';
  await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách Mã', ?)", [SDT, getNow()]);
  const idKhach = Number((await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [SDT])).id);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  const datGia = (gia) => db.run('UPDATE pos_products SET price = ?, ton_gan_nhat = NULL WHERE id = ?', [gia, sp.id]);
  const mon = (sl = 1) => ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl });

  const goi = async (method, url, body, token = tk.owner) => {
    const r = await fetch(goc + url, { method, headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined });
    const tho = await r.text();
    let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
    return { status: r.status, j, tho };
  };
  const dbq = (sql, p) => db.queryOne(sql, p).catch(() => null);
  const dbs = (sql, p) => db.query(sql, p).catch(() => []);
  const HAN = '2099-12-31';
  const xoaKho = async () => { await db.run('DELETE FROM pos_ma_ahamove_dung').catch(() => {}); await db.run('DELETE FROM pos_ma_ahamove').catch(() => {}); };
  const caiMa = async (o = {}) => { for (const [a, b] of Object.entries({ giao_ma_bat: '1', giao_ma_nguong: '100000', giao_ma_che_do: 'cho_khach', ...o })) await datCaiDat(a, b); };
  const dan = (ds, o = {}, token = tk.manager) => goi('POST', '/pos/giao-hang/ma-aha/dan', { danh_sach: ds.join('\n'), han: HAN, kieu_giam: 'dong', gia_tri: 5000, ...o }, token);
  const nhieuLuot = (ma, luot, o = {}, token = tk.manager) => goi('POST', '/pos/giao-hang/ma-aha/nhieu-luot', { ma, luot, han: HAN, kieu_giam: 'dong', gia_tri: 5000, ...o }, token);
  const kho = (token = tk.owner) => goi('GET', '/pos/giao-hang/ma-aha', undefined, token);
  const maRow = (ma) => dbq('SELECT * FROM pos_ma_ahamove WHERE ma = ?', [ma]);
  const dungCua = (orderId) => dbs('SELECT * FROM pos_ma_ahamove_dung WHERE order_id = ?', [orderId]);
  const soDung = async (ma) => Number((await dbq(`SELECT COUNT(*) AS n FROM pos_ma_ahamove_dung d JOIN pos_ma_ahamove m ON m.id = d.ma_id WHERE m.ma = ? AND d.trang_thai <> 'tra'`, [ma]))?.n ?? -1);
  const chuyenCua = (orderId) => dbq('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [orderId]);
  const baoPhi = () => goi('POST', '/pos/giao-hang/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' });
  const bpRow = (ma) => dbq('SELECT * FROM pos_giao_bao_phi WHERE ma = ?', [ma]);
  const NHAN = { ten: 'Chị Nhận', sdt: '0988000111', ghi_chu: 'Tầng 3' };
  const tinh = (ma, them = {}) => goi('POST', '/pos/orders/tinh-thu', { customer_phone: SDT, customer_name: 'Khách Mã', items: [mon(1)], giao: { ma_bao_phi: ma }, ...them });
  /** Một đơn giao tiền mặt qua đường thẳng POST /orders: báo phí → tính thử → thu đúng số máy chủ tính. */
  async function donGiao({ gia = 120000, them = {}, bao = null } = {}) {
    await datGia(gia);
    const b = bao || await baoPhi();
    const t = await tinh(b.j.ma_bao_phi, them);
    const tong = Number(t.j.total || 0);
    const r = await goi('POST', '/pos/orders', { customer_phone: SDT, customer_name: 'Khách Mã', items: [mon(1)], payment_method: 'cash', cash_amount: tong, cash_received: tong,
      giao: { ma_bao_phi: b.j.ma_bao_phi, ...NHAN }, ...them });
    return { b, t, r, tong, id: r.j.order?.id, bp: await bpRow(b.j.ma_bao_phi) };
  }
  const phien = (ma, gia = 120000) => goi('POST', '/pos/thanh-toan/phien', { cach: 'tien_mat', don: { customer_phone: SDT, customer_name: 'Khách Mã', items: [mon(1)], giao: { ma_bao_phi: ma, ...NHAN } } });
  A.promo = { NLB: { gia: 5000 }, P5: { gia: 5000 }, P5B: { gia: 5000 }, P5C: { gia: 5000 }, P8: { gia: 8000 }, BAD: { cach: 'tu_choi' }, BAN: { cach: 'ban' }, KHAI: { cach: 'thieu_so' }, MUON: { cach: 'muon', gia: 5000 },
    TBAN: { cach: 'tao_ban', gia: 5000 }, HNAY: { gia: 5000 },
    LECH: { cach: 'lech', gia: 5000, thuc: 22000 }, BLUE: { gia: 0 } };

  // ═══ A · cài đặt + kho mã ═════════════════════════════════════════════════
  muc('[A] Cài đặt, hai kiểu mã, nhắc sắp hết, che mã');
  {
    const cd0 = (await goi('GET', '/pos/giao-hang/cai-dat')).j.cai_dat || {};
    k('A1 mặc định: tắt · ngưỡng 100.000 · chế độ cho khách', cd0.ma_bat === 0 && cd0.ma_nguong === 100000 && cd0.ma_che_do === 'cho_khach', J([cd0.ma_bat, cd0.ma_nguong, cd0.ma_che_do]));
    const sai = [['giao_ma_nguong', 'abc'], ['giao_ma_nguong', '-5'], ['giao_ma_che_do', 'khac'], ['giao_ma_bat', '2']];
    const rs = [];
    for (const [a, b] of sai) rs.push((await goi('PUT', '/pos/settings', { settings: { [a]: b } })).status);
    const dung = await goi('PUT', '/pos/settings', { settings: { giao_ma_nguong: '150000', giao_ma_che_do: 'quan_giu', giao_ma_bat: '1' } });
    const cd1 = (await goi('GET', '/pos/giao-hang/cai-dat')).j.cai_dat || {};
    k('A1 giá trị sai → 400 (4 ca); giá trị đúng → 200, đọc lại được', J(rs) === J([400, 400, 400, 400]) && dung.status === 200 && cd1.ma_nguong === 150000 && cd1.ma_che_do === 'quan_giu' && cd1.ma_bat === 1,
      J([rs, dung.status, cd1.ma_nguong, cd1.ma_che_do, cd1.ma_bat]));
    await caiMa();
    const nv = await dan(['ZZZ1'], {}, tk.staff);
    k('A2 nhân viên thường dán mã → 403', nv.status === 403, nv.status + ' ' + nv.tho.slice(0, 80));
    const d1 = await dan(['AAA111', 'BBB222', '', '  CCC333 '], { han: HAN });
    const l1 = await kho();
    k('A2 dán 3 mã (bỏ dòng rỗng, cắt khoảng trắng) → them 3; kho báo còn 3', d1.status === 200 && d1.j.them === 3 && l1.j.con === 3, J([d1.status, d1.j, l1.j.con]));
    const d2 = await dan(['AAA111', 'DDD444', 'x y']);
    k('A2 dán trùng AAA111 + dòng sai "x y" → them 1, trùng [AAA111], sai ["x y"]; còn 4', d2.status === 200 && d2.j.them === 1 && J(d2.j.trung) === J(['AAA111']) && J(d2.j.sai) === J(['x y']) && (await kho()).j.con === 4, J(d2.j));
    const thieuKieu = await goi('POST', '/pos/giao-hang/ma-aha/dan', { danh_sach: 'EEE555', han: HAN }, tk.manager);
    const pt0 = await dan(['EEE555'], { kieu_giam: 'phan_tram', gia_tri: 10 });
    const gt0 = await dan(['EEE555'], { gia_tri: 0 });
    const hanCu = await dan(['EEE555'], { han: '2020-01-01' });
    k('A2 thiếu kiểu giảm / % không có trần / giảm 0 / hạn đã qua → 400 hết, không ghi', thieuKieu.status === 400 && pt0.status === 400 && gt0.status === 400 && hanCu.status === 400 && !(await maRow('EEE555')),
      J([thieuKieu.status, pt0.status, gt0.status, hanCu.status]));
    const nl = await nhieuLuot('NL5', 5);
    const nl0 = await nhieuLuot('NL0', 0);
    const l2 = await kho();
    const hang = (l2.j.ds || []).find((x) => x.ma === 'NL5');
    k('A2 mã nhiều lượt 5 lượt → thêm; lượt 0 → 400; bảng hiện kiểu "nhieu_luot", còn 5, hạn; tổng còn 9', nl.status === 200 && nl0.status === 400 && hang?.kieu === 'nhieu_luot' && hang?.con === 5 && hang?.han === HAN && l2.j.con === 9, J([nl.status, nl0.status, hang, l2.j.con]));
    k('A2 còn 9 > 5 → không nhắc sắp hết', l2.j.sap_het === false, J(l2.j.sap_het));
    await db.run("UPDATE pos_ma_ahamove SET han = '2020-01-01' WHERE ma IN ('AAA111', 'BBB222')").catch(() => {});   // hết hạn → không tính vào còn
    const l3 = await kho();
    k('A2 hai mã hết hạn không tính còn: còn 7, ngay trên ngưỡng 5 → chưa nhắc', l3.j.con === 7 && l3.j.sap_het === false, J([l3.j.con, l3.j.sap_het]));
    await db.run("UPDATE pos_ma_ahamove SET han = '2020-01-01' WHERE ma IN ('CCC333', 'DDD444')").catch(() => {});
    const l4 = await kho();
    k('A2 còn đúng 5 (NL5) → nhắc sắp hết (bằng 5); thêm 1 mã → 6 → hết nhắc', l4.j.con === 5 && l4.j.sap_het === true && (await dan(['FFF666']), (await kho()).j.sap_het === false), J([l4.j.con, l4.j.sap_het]));
    await caiMa();
    const ls = await kho(tk.staff);
    const lm = await kho(tk.manager);
    k('A3 nhân viên thường thấy mã che giữa (không thấy mã đủ trong cả thân trả lời); quản lý và chủ quán thấy đủ',
      ls.status === 200 && !/FFF666|NL5|AAA111/.test(ls.tho) && (ls.j.ds || []).length > 0 && /FFF666/.test(lm.tho) && /FFF666/.test((await kho(tk.owner)).tho), ls.tho.slice(0, 160));
  }

  // ═══ B · gắn mã ════════════════════════════════════════════════════════════
  muc('[B] Gắn mã: ngưỡng, đơn tự lấy, hai đơn cùng lúc, lượt, thứ tự hạn, phiên, nhả');
  await xoaKho();
  await caiMa();
  await nhieuLuot('NLB', 50, { han: HAN });
  {
    const NG = [[99999, false], [100000, true], [100001, true]];
    for (const [gia, co] of NG) {
      const d = await donGiao({ gia });
      const c = d.id ? await chuyenCua(d.id) : null;
      k(`B1 tiền món ${gia} (${co ? '≥' : '<'} ngưỡng 100000) → ${co ? 'gắn mã, phí khách 20.000, tổng ' + (gia + 20000) : 'không mã, phí 25.000, tổng ' + (gia + 25000)}`,
        d.r.status === 200 && (co ? c?.ma_aha_id > 0 && c.giam_aha === 5000 && d.tong === gia + 20000 : !c?.ma_aha_id && d.tong === gia + 25000), J([d.r.status, d.tong, c?.ma_aha_id, c?.giam_aha, d.r.tho.slice(0, 80)]));
    }
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, is_active, usage_limit, used_count) VALUES ('GM1G10', 'percent', 10, 1, 0, 0)");
    const dc = await donGiao({ gia: 110000, them: { discount_code: 'GM1G10' } });
    const cc = dc.id ? await chuyenCua(dc.id) : null;
    k('B1 ngưỡng tính trên tiền món SAU giảm mã: 110.000 giảm 10% = 99.000 < 100.000 → không gắn; tổng 99.000 + 25.000', dc.r.status === 200 && !cc?.ma_aha_id && dc.tong === 124000, J([dc.r.status, dc.tong, cc?.ma_aha_id]));
    await datGia(120000);
    const tq = await goi('POST', '/pos/orders', { customer_phone: SDT, items: [mon(1)], payment_method: 'cash', cash_amount: 120000, cash_received: 120000 });
    k('B1 đơn tự đến lấy (không giao) → không đụng kho mã (không dòng dùng)', tq.status === 200 && (await dungCua(tq.j.order?.id)).length === 0, J([tq.status]));
  }
  // thứ tự hết hạn trước dùng trước + mã 1 lượt: hai đơn cùng lúc chỉ một đơn lấy
  await xoaKho();
  await dan(['XA1'], { han: '2090-01-01' });
  await dan(['XB1'], { han: '2080-01-01' });
  A.promo.XA1 = { gia: 5000 }; A.promo.XB1 = { gia: 5000 };
  {
    const d1 = await donGiao();
    const c1 = await chuyenCua(d1.id);
    const m1 = c1?.ma_aha_id ? await dbq('SELECT ma FROM pos_ma_ahamove WHERE id = ?', [c1.ma_aha_id]) : null;
    k('B1 hết hạn trước dùng trước: đơn đầu lấy XB1 (hạn 2080) chứ không phải XA1 (2090)', m1?.ma === 'XB1', J(m1));
    await datGia(120000);
    const [b1, b2] = [await baoPhi(), await baoPhi()];
    const lay = async (b) => { const t = await tinh(b.j.ma_bao_phi); const tong = Number(t.j.total); return goi('POST', '/pos/orders', { customer_phone: SDT, items: [mon(1)], payment_method: 'cash', cash_amount: tong, cash_received: tong, giao: { ma_bao_phi: b.j.ma_bao_phi, ...NHAN } }); };
    const [r1, r2] = await Promise.all([lay(b1), lay(b2)]);
    const tt = [r1.status, r2.status].sort();
    const thua = [r1, r2].find((x) => x.status !== 200);
    k('B1 hai đơn cùng lúc tranh mã 1 lượt cuối (XA1): đúng MỘT đơn 200, đơn kia 409 MA_AHA_DA_HET (không đổi tổng giữa chừng); mã dùng đúng 1 lượt',
      J(tt) === J([200, 409]) && thua?.j.code === 'MA_AHA_DA_HET' && (await soDung('XA1')) === 1, J([r1.status, r2.status, thua?.j.code, await soDung('XA1')]));
    const sauHet = await baoPhi();
    const rowH = await bpRow(sauHet.j.ma_bao_phi);
    k('B1 kho hết mã dùng được → báo phí không gắn mã (ma_aha_id NULL), đơn chạy như hôm nay', !rowH?.ma_aha_id && sauHet.j.giam_aha == null, J([rowH?.ma_aha_id, sauHet.j.giam_aha]));
  }
  // mã nhiều lượt trừ đúng lượt
  await xoaKho();
  await nhieuLuot('NL2', 2);
  A.promo.NL2 = { gia: 5000 };
  {
    const a = await donGiao(), b = await donGiao(), c = await donGiao();
    const cs = [await chuyenCua(a.id), await chuyenCua(b.id), await chuyenCua(c.id)];
    k('B1 mã nhiều lượt 2: đơn 1 và 2 lấy, đơn 3 không mã; mã dùng đúng 2 lượt; kho còn 0', !!cs[0]?.ma_aha_id && !!cs[1]?.ma_aha_id && !cs[2]?.ma_aha_id && (await soDung('NL2')) === 2 && (await kho()).j.con === 0,
      J([cs.map((x) => x?.ma_aha_id), await soDung('NL2')]));
  }
  // phiên: giữ, huỷ phiên nhả, chốt → thuộc đơn
  await xoaKho();
  await dan(['PH1']);
  A.promo.PH1 = { gia: 5000 };
  {
    await datGia(120000);
    const b = await baoPhi();
    const p = await phien(b.j.ma_bao_phi);
    const id = p.j.phien?.id;
    const giu = await dbs("SELECT * FROM pos_ma_ahamove_dung WHERE phien_id = ?", [id]);
    k('B1 tạo phiên thanh toán → giữ mã cho phiên (tổng phiên 140.000 = 120.000 + 20.000)', p.status === 200 && giu.length === 1 && giu[0].trang_thai === 'giu' && Number(p.j.phien?.tong) === 140000, J([p.status, p.j.phien?.tong, giu.map((x) => x.trang_thai)]));
    const b2 = await baoPhi();
    const r2 = await bpRow(b2.j.ma_bao_phi);
    k('B1 trong lúc phiên giữ, đơn khác báo phí → KHÔNG thấy mã (đang giữ)', !r2?.ma_aha_id, J(r2?.ma_aha_id));
    const huy = await goi('POST', `/pos/thanh-toan/phien/${id}/huy`, {});
    const b3 = await baoPhi();
    const r3 = await bpRow(b3.j.ma_bao_phi);
    k('B1 huỷ phiên → mã nhả: báo phí kế lấy lại được PH1', huy.status === 200 && r3?.ma_aha_id > 0, J([huy.status, r3?.ma_aha_id]));
    const p2 = await phien(b3.j.ma_bao_phi);
    const chot = await goi('POST', `/pos/thanh-toan/phien/${p2.j.phien?.id}/chot`, { cash_received: 140000 });
    const oid = chot.j.order?.id;
    const du = oid ? await dungCua(oid) : [];
    k('B1 thanh toán xong → mã thuộc đơn (dòng dùng trạng thái "dung" gắn order_id); chuyến mang mã + giảm 5.000',
      chot.status === 200 && du.length === 1 && du[0].trang_thai === 'dung' && (await chuyenCua(oid))?.giam_aha === 5000, J([chot.status, du.map((x) => x.trang_thai)]));
    // hai phiên cùng lúc cùng mã cuối (đụng tiền: hai người cùng bấm)
    await xoaKho(); await dan(['PH2']); A.promo.PH2 = { gia: 5000 };
    const [bx, by] = [await baoPhi(), await baoPhi()];
    const [px, py] = await Promise.all([phien(bx.j.ma_bao_phi), phien(by.j.ma_bao_phi)]);
    k('B1 hai phiên cùng lúc tranh mã 1 lượt: đúng MỘT phiên tạo được (200), phiên kia 409 MA_AHA_DA_HET; mã chỉ một dòng giữ',
      J([px.status, py.status].sort()) === J([200, 409]) && [px, py].some((x) => x.j.code === 'MA_AHA_DA_HET') && (await soDung('PH2')) === 1, J([px.status, py.status, await soDung('PH2')]));
  }
  // nhả khi huỷ / xoá / hoàn trước gọi xe; KHÔNG nhả khi chuyến đã có mã Ahamove
  await xoaKho();
  await nhieuLuot('NLH', 10);
  A.promo.NLH = { gia: 5000 };
  {
    const a = await donGiao();
    const huy = await goi('PUT', `/pos/orders/${a.id}/cancel`, { reason: 'khách đổi ý', do_da_pha: 'dung_lai' }, tk.manager);
    const sau = await dungCua(a.id);
    k('B1 huỷ đơn trước khi gọi xe → mã nhả (dòng dùng chuyển "tra"); còn lại 10', huy.status === 200 && sau.length === 1 && sau[0].trang_thai === 'tra' && (await kho()).j.con === 10, J([huy.status, sau.map((x) => x.trang_thai), (await kho()).j.con]));
    const x = await donGiao();
    const xoa = await goi('DELETE', `/pos/orders/${x.id}`, undefined, tk.owner);
    k('B1 xoá đơn trước khi gọi xe → mã nhả (xoá đơn không làm mất lượt)', xoa.status === 200 && (await kho()).j.con === 10, J([xoa.status, xoa.tho.slice(0, 100), (await kho()).j.con]));
    const h = await donGiao();
    const txh = await db.beginTransaction();
    await giaoHang.dongChuyenKhiHoan(txh, h.id, getNow());
    await txh.commit();
    const sauH = await dungCua(h.id);
    k('B1 hoàn tiền đơn giao CHƯA gọi xe → mã nhả (dòng "tra"), kho còn 10', sauH.length === 1 && sauH[0].trang_thai === 'tra' && (await kho()).j.con === 10, J([sauH.map((y) => y.trang_thai), (await kho()).j.con]));
    const g = await donGiao();
    const rg = await goi('POST', `/pos/giao-hang/${g.id}/goi-xe`, {}, tk.staff);
    const tx = await db.beginTransaction();
    await tx.run("UPDATE pos_giao_chuyen SET trang_thai = 'chuyen_huy' WHERE order_id = ?", [g.id]);
    await giaoHang.dongChuyenKhiHoan(tx, g.id, getNow());
    await tx.commit();
    const cg = await dungCua(g.id);
    k('B1 chuyến ĐÃ gọi xe (đã có mã Ahamove) rồi đóng khi hoàn → mã KHÔNG nhả (Ahamove đã nhận mã)', rg.status === 200 && cg.length === 1 && cg[0].trang_thai === 'dung', J([rg.status, cg.map((y) => y.trang_thai)]));
  }

  // ═══ B2 · mã hỏng / bận / thiếu số ═════════════════════════════════════════
  muc('[B2] Gửi mã cho Ahamove: promo_code, mã hỏng → mã kế, hết mã → như hôm nay');
  await xoaKho();
  await dan(['BAD', 'P5'], { han: '2070-01-01' });
  await dan(['ZZ9'], { han: '2090-01-01' });
  A.promo.ZZ9 = { cach: 'tu_choi' };
  {
    A.baoPhi.length = 0; A.tao.length = 0;
    const b = await baoPhi();
    const row = await bpRow(b.j.ma_bao_phi);
    const bad = await maRow('BAD');
    k('B2 BAD bị Ahamove từ chối (4xx) → đánh dấu hỏng; thử mã kế P5 → gắn P5, giảm 5.000 (nguồn "ahamove"); estimates gửi promo_code đúng mã',
      bad?.hong === 1 && row?.giam_aha === 5000 && row?.nguon_giam === 'ahamove' && A.baoPhi.some((x) => x.promo_code === 'BAD') && A.baoPhi.some((x) => x.promo_code === 'P5')
      && A.baoPhi.some((x) => !('promo_code' in x)), J([bad?.hong, row?.giam_aha, row?.nguon_giam, A.baoPhi.map((x) => x.promo_code)]));
    A.tao.length = 0;
    const d = await donGiao({ bao: b });
    const rg = await goi('POST', `/pos/giao-hang/${d.id}/goi-xe`, {}, tk.staff);
    k('B2 gọi xe: tạo chuyến gửi promo_code của đơn (P5) và phí thật 20.000 ghi lên chuyến', rg.status === 200 && A.tao.length === 1 && A.tao[0].promo_code === 'P5' && (await chuyenCua(d.id))?.phi_that === 20000, J([rg.status, A.tao.map((x) => x.promo_code), (await chuyenCua(d.id))?.phi_that]));
    await xoaKho(); await dan(['BAN'], { han: '2060-01-01' });
    const bBan = await baoPhi();
    const rBan = await bpRow(bBan.j.ma_bao_phi);
    k('B2 Ahamove BẬN (503) lúc báo phí có mã → vẫn báo phí được (200), không gắn mã, mã KHÔNG bị đánh dấu hỏng', bBan.status === 200 && !rBan?.ma_aha_id && (await maRow('BAN'))?.hong === 0, J([bBan.status, rBan?.ma_aha_id, (await maRow('BAN'))?.hong]));
    await xoaKho(); await dan(['BAD', 'ZZ9'], { han: '2060-01-01' });
    const bHet = await baoPhi();
    const rHet = await bpRow(bHet.j.ma_bao_phi);
    const dHet = await donGiao({ bao: bHet });
    k('B2 hết mã dùng được (cả hai bị từ chối) → đơn chạy không mã như hôm nay: báo phí 200, tổng = tiền món + 25.000', bHet.status === 200 && !rHet?.ma_aha_id && dHet.r.status === 200 && dHet.tong === 145000, J([bHet.status, dHet.r.status, dHet.tong]));
    await xoaKho();
    for (const m of ['BAD1', 'BAD2', 'BAD3', 'OK4']) { A.promo[m] = m === 'OK4' ? { gia: 5000 } : { cach: 'tu_choi' }; await dan([m], { han: '20' + (60 + ['BAD1', 'BAD2', 'BAD3', 'OK4'].indexOf(m)) + '-01-01' }); }
    const b4 = await baoPhi();
    k('B2 thử tối đa 3 mã mỗi báo phí: 3 mã hỏng đứng trước → dừng, KHÔNG gắn OK4 (mã thứ 4)', !(await bpRow(b4.j.ma_bao_phi))?.ma_aha_id && (await maRow('OK4'))?.hong === 0 && (await maRow('BAD3'))?.hong === 1, J([(await bpRow(b4.j.ma_bao_phi))?.ma_aha_id]));
  }

  // ═══ B3 · cho khách / quán giữ / nguồn khai ════════════════════════════════
  muc('[B3] Số giảm: chênh Ahamove (A) hoặc số chủ quán khai (B); cho khách / quán giữ; thứ tự trừ');
  const mot = async (maMa, o = {}, cd = {}) => {
    await xoaKho(); await caiMa(cd);
    await dan([maMa], { han: HAN, ...o });
    return donGiao({ gia: 120000 });
  };
  {
    A.promo.KD = { cach: 'thieu_so' }; A.promo.KP = { cach: 'thieu_so' }; A.promo.KP2 = { cach: 'thieu_so' }; A.promo.KL = { cach: 'thieu_so' };
    const a = await mot('P8', { gia_tri: 1000 });
    k('B3 (A) chênh Ahamove > 0 thắng số khai: Ahamove giảm 8.000 (khai 1.000) → giảm 8.000 nguồn "ahamove"; phí khách 17.000, tổng 137.000', a.bp?.giam_aha === 8000 && a.bp?.nguon_giam === 'ahamove' && a.tong === 137000, J([a.bp?.giam_aha, a.bp?.nguon_giam, a.tong]));
    const z = await mot('BLUE', { gia_tri: 7000 });
    k('B3 (B) chênh = 0 → số khai CỐ ĐỊNH 7.000 nguồn "khai"; phí khách 18.000, tổng 138.000', z.bp?.giam_aha === 7000 && z.bp?.nguon_giam === 'khai' && z.tong === 138000, J([z.bp?.giam_aha, z.bp?.nguon_giam, z.tong]));
    const p1 = await mot('KP', { kieu_giam: 'phan_tram', gia_tri: 20, tran: 3000 });
    k('B3 (B) khai 20% tối đa 3.000 trên phí 25.000 (=5.000) → chạm trần: giảm 3.000', p1.bp?.giam_aha === 3000 && p1.bp?.nguon_giam === 'khai', J([p1.bp?.giam_aha]));
    const p2 = await mot('KP2', { kieu_giam: 'phan_tram', gia_tri: 10, tran: 9000 });
    k('B3 (B) khai 10% tối đa 9.000 trên 25.000 (=2.500) → dưới trần: giảm 2.500', p2.bp?.giam_aha === 2500, J([p2.bp?.giam_aha]));
    const p3 = await mot('KD', { gia_tri: 90000 });
    k('B3 (B) khai cố định 90.000 > phí gốc 25.000 → giảm không vượt phí gốc: 25.000, phí khách 0, tổng 120.000', p3.bp?.giam_aha === 25000 && p3.tong === 120000, J([p3.bp?.giam_aha, p3.tong]));
    const saveP = A.phi; A.phi = 3000;
    const p4 = await mot('KL', { gia_tri: 5000 });
    A.phi = saveP;
    k('B3 (B) phí gốc 3.000 < khai 5.000 → giảm 3.000 (không âm, không vượt phí gốc); tổng 120.000', p4.bp?.giam_aha === 3000 && p4.tong === 120000, J([p4.bp?.giam_aha, p4.tong]));

    // thứ tự: mã Ahamove TRƯỚC rồi mới voucher ship 50% (trần 20.000)
    await xoaKho(); await caiMa(); await dan(['P8'], { han: HAN });
    const tx = await db.beginTransaction();
    const vsc = await vc.phatVoucher(tx, { ten: 'ship 50', kieu: 'ship_phan_tram', gia_tri: 50, tran: 20000, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null, han_ngay: 30, chinh_chu: 0, id: null }, SDT, 'tay', {});
    await tx.commit();
    const dv = await donGiao({ gia: 120000, them: { vouchers: [vsc.code] } });
    const ov = dv.id ? await dbq('SELECT shipping_fee, giam_ship, total FROM pos_orders WHERE id = ?', [dv.id]) : null;
    k('B3 thứ tự trừ: phí gốc 25.000 − mã Ahamove 8.000 = 17.000, rồi voucher ship 50% = 8.500 → khách trả phí 8.500, giam_ship 8.500, tổng 128.500 (nếu voucher trước: 12.500 − 8.000 = 4.500 ≠ 8.500)',
      !!ov && Number(ov.shipping_fee) === 8500 && Number(ov.giam_ship) === 8500 && Number(ov.total) === 128500, J([ov, dv.r.status, dv.r.tho.slice(0, 100)]));
    const gr = await dbq('SELECT so_tien_giam FROM pos_voucher_grants WHERE code = ?', [vsc.code]);
    k('B3 sổ voucher ship ghi đúng số voucher thật giảm = 8.500 (không phải 12.500 tính trên phí gốc) — sổ voucher / báo cáo voucher đọc cột này', Number(gr?.so_tien_giam) === 8500, J(gr));
    const hd = dv.id ? await goi('GET', `/pos/hoa-don/${dv.id}`) : { j: {}, tho: '' };
    k('B3 bill: có số giảm mã Ahamove 8.000 (giam_aha) để vẽ dòng "Mã Ahamove −8.000"', /"giam_aha":8000/.test(hd.tho), hd.tho.slice(0, 160));
    // chủ quán chốt (A) 05.12: tờ in của quầy (client/src/utils/hoaDon.js) vẽ phí giao GỐC, dòng "Mã Ahamove −X", rồi "Giảm phí giao" — cộng lại đúng tổng
    let to = null;
    try { to = (await import(pathToFileURL(path.join(GOC, 'client', 'src', 'utils', 'hoaDon.js')).href)).dungHoaDon(hd.j.hoa_don, {}, { lien: 'khach' }); } catch { /* chưa dựng được */ }
    const dt = to?.tien || [];
    const gt = (kh) => dt.find((x) => x.khoa === kh);
    const khoaTho = dt.map((x) => x.khoa);
    k('B3 tờ in: phí giao gốc +25.000, "Mã Ahamove" −8.000, "Giảm phí giao" −8.500, đúng thứ tự, tổng 128.500',
      gt('phi_giao')?.tien === '+25.000đ' && gt('ma_ahamove')?.tien === '−8.000đ' && gt('ma_ahamove')?.ten === 'Mã Ahamove' && gt('giam_ship')?.tien === '−8.500đ' && gt('tong')?.tien === '128.500đ'
      && khoaTho.indexOf('phi_giao') < khoaTho.indexOf('ma_ahamove') && khoaTho.indexOf('ma_ahamove') < khoaTho.indexOf('giam_ship'), J(dt));
    // xem đơn của App (GET /api/kh/don/:ma → hoa_don[]) dựng bằng CÙNG hàm tờ in quầy (utils/dongHoaDon.js) → dòng mới tự có mặt, loai = "ma_ahamove"
    let dkh = [];
    try { dkh = dv.id ? await require(path.join(GOC, 'server', 'utils', 'dongHoaDon.js')).dongHoaDonKhach(await dbq('SELECT * FROM pos_orders WHERE id = ?', [dv.id])) : []; } catch { /* bản gốc chưa có hoặc chưa dựng được → ca đỏ, không sập bài */ }
    const dma = dkh.find((x) => x.loai === 'ma_ahamove');
    k('B3 xem đơn App: hoa_don[] có dòng loai "ma_ahamove" (trai "Mã Ahamove", phai "−8.000đ") nằm giữa phi_giao và giam_ship',
      dma?.trai === 'Mã Ahamove' && dma?.phai === '−8.000đ' && dkh.findIndex((x) => x.loai === 'phi_giao') < dkh.indexOf(dma) && dkh.indexOf(dma) < dkh.findIndex((x) => x.loai === 'giam_ship'), J(dkh.filter((x) => /phi_giao|ma_ahamove|giam_ship|tong/.test(x.loai))));

    // cho khách: tinh-thu cho dòng giảm; quán giữ: không
    await xoaKho(); await caiMa(); await dan(['P5']);
    const bk = await baoPhi();
    const tk1 = await tinh(bk.j.ma_bao_phi, { items: [mon(1)] });
    await datGia(120000);
    const tk2 = await tinh(bk.j.ma_bao_phi);
    k('B3 cho khách: tính thử trả giam_aha 5.000 và shipping_fee 20.000', tk2.j.giam_aha === 5000 && tk2.j.shipping_fee === 20000, J([tk2.j.giam_aha, tk2.j.shipping_fee, tk1.status]));
    await caiMa({ giao_ma_che_do: 'quan_giu' });
    const tg = await tinh(bk.j.ma_bao_phi);
    k('B3 quán giữ: khách trả đủ phí 25.000, tổng 145.000, KHÔNG có dòng giảm cho khách (giam_aha 0 / null)', tg.j.shipping_fee === 25000 && Number(tg.j.total) === 145000 && !tg.j.giam_aha, J([tg.j.shipping_fee, tg.j.total, tg.j.giam_aha]));
    const ngayQ = getNow().slice(0, 10);
    const gk0 = (await giaoHang.doiSoatGiao((sql, p) => db.query(sql, p), ngayQ, ngayQ)).ma_aha?.giam_khach ?? 0;   // các ca trước đã có đơn "cho khách" xong cùng ngày: so theo CHÊNH
    const dq = await donGiao({ gia: 120000, bao: bk });
    const cq = await chuyenCua(dq.id);
    k('B3 quán giữ: chuyến ghi che_do "quan_giu" + giam_aha 5.000 (phần quán được giảm); khách trả 145.000', cq?.che_do_aha === 'quan_giu' && cq?.giam_aha === 5000 && dq.tong === 145000, J([cq?.che_do_aha, cq?.giam_aha, dq.tong]));
    const rg = await goi('POST', `/pos/giao-hang/${dq.id}/goi-xe`, {}, tk.staff);
    await db.run("UPDATE pos_giao_chuyen SET xong_luc = ? WHERE order_id = ?", [getNow(), dq.id]);
    const ngay = getNow().slice(0, 10);
    const ds = await giaoHang.doiSoatGiao((sql, p) => db.query(sql, p), ngay, ngay);
    k('B3 Đối soát quán giữ: phí Ahamove thật 20.000; "quán được Ahamove giảm" 5.000; khách KHÔNG được tính giảm (giam_khach không tăng); quan_du KHÔNG lẫn phần giảm (0)', rg.status === 200 && ds.phi_that === 20000 && ds.ma_aha?.quan_duoc_giam === 5000 && (ds.ma_aha?.giam_khach ?? -1) - gk0 === 0 && ds.quan_du === 0 && ds.quan_bu === 0,
      J([rg.status, ds.phi_that, ds.ma_aha, ds.quan_du, ds.quan_bu]));
  }

  // ═══ B4 · mã hỏng LÚC GỌI XE ═══════════════════════════════════════════════
  muc('[B4] Gọi xe: mã bị Ahamove từ chối → khách không trả thêm, quán bù, Đối soát ghi "quán bù mã"');
  {
    await xoaKho(); await caiMa(); await dan(['MUON']);
    const ngay0 = getNow().slice(0, 10);
    const giamKhach0 = (await giaoHang.doiSoatGiao((sql, p) => db.query(sql, p), ngay0, ngay0)).ma_aha?.giam_khach ?? 0;   // các ca trước đã có đơn xong cùng ngày: so theo CHÊNH
    const d = await donGiao({ gia: 120000 });
    const oTruoc = await dbq('SELECT shipping_fee, total FROM pos_orders WHERE id = ?', [d.id]);
    A.tao.length = 0;
    const rg = await goi('POST', `/pos/giao-hang/${d.id}/goi-xe`, {}, tk.staff);
    const c = await chuyenCua(d.id), oSau = await dbq('SELECT shipping_fee, total FROM pos_orders WHERE id = ?', [d.id]);
    k('B4 báo phí nhận mã nhưng tạo chuyến bị từ chối → thử lại KHÔNG mã (một chuyến thành công), ma_hong = 1, phí thật 25.000, chênh +5.000 (quán bù); đơn / tiền khách KHÔNG đổi',
      rg.status === 200 && c?.ma_hong === 1 && c?.phi_that === 25000 && c?.chenh === 5000 && J(oTruoc) === J(oSau) && A.tao.length === 2 && A.tao[0].promo_code === 'MUON' && !('promo_code' in A.tao[1]),
      J([rg.status, c?.ma_hong, c?.phi_that, c?.chenh, A.tao.map((x) => x.promo_code)]));
    k('B4 mã bị đánh dấu hỏng (không dùng cho đơn khác)', (await maRow('MUON'))?.hong === 1);
    await db.run('UPDATE pos_giao_chuyen SET xong_luc = ? WHERE order_id = ?', [getNow(), d.id]);
    const ngay = getNow().slice(0, 10);
    const ds = await giaoHang.doiSoatGiao((sql, p) => db.query(sql, p), ngay, ngay);
    k('B4 Đối soát: dòng "quán bù mã" = 5.000 (nằm TRONG quan_bu 5.000); khách được giảm mã 5.000 (giam_khach)', ds.ma_aha?.quan_bu_ma === 5000 && (ds.ma_aha?.giam_khach ?? -1) - giamKhach0 === 5000 && ds.quan_bu === 5000, J([ds.ma_aha, ds.quan_bu]));
    // lệch số: Ahamove tính 22.000 thay vì 20.000
    await xoaKho(); await caiMa(); await dan(['LECH']);
    const l = await donGiao({ gia: 120000 });
    const rl = await goi('POST', `/pos/giao-hang/${l.id}/goi-xe`, {}, tk.staff);
    const cl = await chuyenCua(l.id);
    await db.run('UPDATE pos_giao_chuyen SET xong_luc = ? WHERE order_id = ?', [getNow(), l.id]);
    const ds2 = await giaoHang.doiSoatGiao((sql, p) => db.query(sql, p), getNow().slice(0, 10), getNow().slice(0, 10));
    k('B4 lệch số: khách trả theo giá có mã (phí 20.000), Ahamove tính 22.000 → khách không trả thêm, chênh +2.000; mã không hỏng; Đối soát "quán bù mã" cộng 2.000 (tổng ngày 7.000)',
      rl.status === 200 && cl?.phi_that === 22000 && cl?.chenh === 2000 && cl?.ma_hong === 0 && ds2.ma_aha?.quan_bu_ma === 7000, J([rl.status, cl?.phi_that, cl?.chenh, cl?.ma_hong, ds2.ma_aha]));
    // Ahamove BẬN (503) lúc tạo chuyến: KHÔNG thử lại không mã (chỉ TỪ CHỐI mới thử lại), mã chưa hỏng
    await xoaKho(); await caiMa(); await dan(['TBAN']);
    const tb = await donGiao({ gia: 120000 });
    A.tao.length = 0;
    const rtb = await goi('POST', `/pos/giao-hang/${tb.id}/goi-xe`, {}, tk.staff);
    const ctb = await chuyenCua(tb.id);
    k('B4 Ahamove BẬN lúc tạo chuyến có mã → KHÔNG thử lại không mã (đúng một lần gọi, có promo_code), chuyến chưa gọi được, mã chưa hỏng, chuyến còn mã',
      rtb.status !== 200 && A.tao.length === 1 && A.tao[0].promo_code === 'TBAN' && !ctb?.ma_ahamove && ctb?.ma_hong === 0 && !!ctb?.ma_aha_id && (await maRow('TBAN'))?.hong === 0,
      J([rtb.status, A.tao.map((x) => x.promo_code), ctb?.ma_ahamove, ctb?.ma_hong, (await maRow('TBAN'))?.hong]));
  }

  // ═══ soát vòng 1: chốt phiên không đọc lại cài đặt · phiên hết hạn nhả · mã hỏng không thử lại · chốt muộn mất mã ═══
  muc('[S1] Chốt phiên giữ nguyên mã đã giữ dù cài đặt đổi; phiên hết hạn nhả; mã hỏng; chốt muộn');
  {
    const phienCK = (ma) => goi('POST', '/pos/thanh-toan/phien', { cach: 'ck_tay', don: { customer_phone: SDT, customer_name: 'Khách Mã', items: [mon(1)], giao: { ma_bao_phi: ma, ...NHAN } } });
    // (a) đổi công tắc / ngưỡng / chế độ giữa lúc phiên chờ → chốt vẫn đúng số đã tính cho khách
    for (const [ten, doi] of [['tắt công tắc', { giao_ma_bat: '0' }], ['nâng ngưỡng lên 500.000', { giao_ma_nguong: '500000' }], ['đổi sang "quán giữ"', { giao_ma_che_do: 'quan_giu' }]]) {
      await xoaKho(); await caiMa(); await datGia(120000); A.promo.CT1 = { gia: 5000 }; await dan(['CT1']);
      const b = await baoPhi(), pp = await phien(b.j.ma_bao_phi);
      for (const [a1, b1] of Object.entries(doi)) await datCaiDat(a1, b1);
      const ch = await goi('POST', `/pos/thanh-toan/phien/${pp.j.phien?.id}/chot`, { cash_received: 140000 });
      const oid = ch.j.order?.id, c = oid ? await chuyenCua(oid) : null, o = oid ? await dbq('SELECT total, shipping_fee FROM pos_orders WHERE id = ?', [oid]) : null;
      k(`S1 phiên tạo xong rồi ${ten} → chốt vẫn 200, đơn đúng 140.000, mã thuộc đơn, chuyến vẫn "cho khách" giảm 5.000`,
        pp.status === 200 && Number(pp.j.phien?.tong) === 140000 && ch.status === 200 && Number(o?.total) === 140000 && c?.che_do_aha === 'cho_khach' && c?.giam_aha === 5000 && (await dungCua(oid)).length === 1,
        J([pp.status, pp.j.phien?.tong, ch.status, ch.tho.slice(0, 120), o, c?.che_do_aha, c?.giam_aha]));
      await caiMa();
    }
    {   // chiều ngược: phiên tạo lúc "quán giữ" (khách trả đủ 145.000), đổi sang "cho khách" rồi chốt → vẫn "quán giữ", đơn 145.000
      await xoaKho(); await caiMa({ giao_ma_che_do: 'quan_giu' }); await datGia(120000); A.promo.CT2 = { gia: 5000 }; await dan(['CT2']);
      const b = await baoPhi(), pp = await phien(b.j.ma_bao_phi);
      await datCaiDat('giao_ma_che_do', 'cho_khach');
      const ch = await goi('POST', `/pos/thanh-toan/phien/${pp.j.phien?.id}/chot`, { cash_received: 145000 });
      const oid = ch.j.order?.id, c = oid ? await chuyenCua(oid) : null, o = oid ? await dbq('SELECT total FROM pos_orders WHERE id = ?', [oid]) : null;
      k('S1 phiên tạo lúc "quán giữ" (145.000) rồi đổi sang "cho khách" → chốt vẫn đúng 145.000, chuyến "quan_giu" giảm 5.000',
        pp.status === 200 && Number(pp.j.phien?.tong) === 145000 && ch.status === 200 && Number(o?.total) === 145000 && c?.che_do_aha === 'quan_giu' && c?.giam_aha === 5000, J([pp.status, pp.j.phien?.tong, ch.status, ch.tho.slice(0, 100), o, c?.che_do_aha]));
      await caiMa();
    }
    // (b) phiên hết hạn → lượt nhả: đơn khác lấy được mã; (c) chốt muộn của phiên cũ: đơn VẪN tạo theo giá đã thu, mất mã, quán bù, KHÔNG dùng vượt lượt
    await xoaKho(); await caiMa(); await datGia(120000); A.promo.CM1 = { gia: 5000 }; await dan(['CM1']);
    const bm = await baoPhi(), pm = await phienCK(bm.j.ma_bao_phi);
    const idm = pm.j.phien?.id;
    await db.run("UPDATE pos_phien_thanh_toan SET het_han = '2000-01-01T00:00:00' WHERE id = ?", [idm]);
    const dd = await donGiao({ gia: 120000 }), cd = dd.id ? await chuyenCua(dd.id) : null;
    k('S1 phiên hết hạn → lượt mã nhả: đơn khác lấy được CM1 (giảm 5.000)', pm.status === 200 && dd.r.status === 200 && !!cd?.ma_aha_id && cd?.giam_aha === 5000, J([pm.status, dd.r.status, cd?.ma_aha_id]));
    const xn = await goi('POST', `/pos/thanh-toan/phien/${idm}/xac-nhan-tay`, { ly_do: 'khách chuyển khoản muộn sau khi QR hết hạn' });
    const oidm = xn.j.order?.id || xn.j.don?.id, cm = oidm ? await chuyenCua(oidm) : null, om = oidm ? await dbq('SELECT total FROM pos_orders WHERE id = ?', [oidm]) : null;
    k('S1 chốt MUỘN phiên đã mất mã: đơn vẫn tạo đúng số đã thu 140.000, chuyến ma_hong = 1 + không còn ma_aha_id (quán bù), mã chỉ một lượt "dung" (đơn kia)',
      xn.status === 200 && !!oidm && Number(om?.total) === 140000 && cm?.ma_hong === 1 && !cm?.ma_aha_id && (await soDung('CM1')) === 1, J([xn.status, xn.tho.slice(0, 160), om, cm?.ma_hong, cm?.ma_aha_id, await soDung('CM1')]));
    // (d) mã hỏng KHÔNG được thử lại ở báo phí sau
    await xoaKho(); await caiMa(); A.promo.HG1 = { cach: 'tu_choi' }; await dan(['HG1']);
    await baoPhi();
    A.baoPhi.length = 0;
    await baoPhi();
    k('S1 mã đã hỏng không được thử lại ở báo phí sau: chỉ MỘT lần hỏi Ahamove (không mã), không gửi HG1', A.baoPhi.length === 1 && !A.baoPhi.some((x) => x.promo_code), J(A.baoPhi.map((x) => x.promo_code)));
    // (h) mã của đơn bị đánh hỏng (đơn khác bị Ahamove từ chối) TRƯỚC lúc gọi xe → gọi không mã, ma_hong = 1, quán bù (thẻ không nói "cho khách")
    await xoaKho(); await caiMa(); A.promo.HM1 = { gia: 5000 }; await dan(['HM1']);
    const hm = await donGiao({ gia: 120000 });
    await db.run("UPDATE pos_ma_ahamove SET hong = 1 WHERE ma = 'HM1'").catch(() => null);   // gốc chưa có bảng: để ca đỏ, không sập
    A.tao.length = 0;
    const rhm = await goi('POST', `/pos/giao-hang/${hm.id}/goi-xe`, {}, tk.staff);
    const chm = await chuyenCua(hm.id);
    k('S1 mã của đơn bị đánh hỏng trước lúc gọi xe → gọi xe KHÔNG mã, chuyến ma_hong = 1 (thẻ báo "quán bù"), chênh +5.000', rhm.status === 200 && A.tao.length === 1 && !('promo_code' in A.tao[0]) && chm?.ma_hong === 1 && chm?.chenh === 5000, J([rhm.status, A.tao.map((x) => x.promo_code), chm?.ma_hong, chm?.chenh]));
    // (e) địa chỉ quá km bị chặn TRƯỚC khi thử mã: không hỏi Ahamove có mã, mã không bị đánh hỏng
    await xoaKho(); await caiMa(); A.promo.QK1 = { cach: 'tu_choi' }; await dan(['QK1']);
    await datCaiDat('giao_km_toi_da', '1');
    A.baoPhi.length = 0;
    const qk = await baoPhi();
    await datCaiDat('giao_km_toi_da', '10');
    k('S1 địa chỉ quá km → 400 QUA_KHOANG_CACH, KHÔNG thử mã (một lần hỏi Ahamove, không promo_code), mã chưa hỏng', qk.status === 400 && qk.j.code === 'QUA_KHOANG_CACH' && A.baoPhi.length === 1 && (await maRow('QK1'))?.hong === 0, J([qk.status, qk.j.code, A.baoPhi.length, (await maRow('QK1'))?.hong]));
    // (f) kho hơn 1000 dòng: "còn" tính cả kho, không cắt ở 1000 dòng của bảng
    await xoaKho(); await caiMa();
    for (let i = 0; i < 1001; i++) if (!(await db.run("INSERT INTO pos_ma_ahamove (ma, kieu, kieu_giam, gia_tri, luot_tong, han, hong, tao_luc) VALUES (?, 'mot_lan', 'dong', 5000, 1, '2000-01-01', 0, ?)", ['CU' + i, getNow()]).catch(() => null))) break;   // gốc chưa có bảng: thôi, ca dưới đỏ
    await dan(['MOI1'], { han: '2099-01-01' });
    const k1001 = await kho(), lg1001 = await goi('GET', '/pos/giao-hang');
    k('S1 kho 1.002 dòng (1.001 mã hết hạn + 1 mã mới): còn = 1 (không bị cắt ở 1.000 dòng) — cả màn Cài đặt lẫn dải sắp hết ở màn Giao hàng', k1001.j.con === 1 && lg1001.j.ma_aha?.con === 1, J([k1001.j.con, k1001.j.sap_het, lg1001.j.ma_aha]));
    // (g) mã quá ngắn che hết; hai người cùng thêm một mã nhiều lượt → một 200, một 409 (không 500)
    await xoaKho(); await caiMa(); await dan(['AB', 'ABCDEF1234']);
    const ds2 = ((await kho(tk.staff)).j.ds || []).map((x) => x.ma).sort();
    k('S1 mã ngắn (≤ 4 ký tự) che hết, mã dài che giữa; nhân viên thường không thấy mã ngắn đủ', J(ds2) === J(['**', 'AB******34']) || J(ds2) === J(['**', 'AB******34'].sort()), J(ds2));
    const [n1, n2] = await Promise.all([nhieuLuot('TRANH1', 3), nhieuLuot('TRANH1', 3)]);
    k('S1 hai người cùng thêm một mã nhiều lượt → một 200, một 409 MA_DA_CO (không 500)', J([n1.status, n2.status].sort()) === J([200, 409]) && [n1, n2].some((x) => x.j.code === 'MA_DA_CO'), J([n1.status, n2.status, n1.tho.slice(0, 80), n2.tho.slice(0, 80)]));
  }

  // ═══ công tắc tắt giữa chừng + hạn đúng hôm nay ═══
  {
    const homNay = getNow().slice(0, 10);
    await xoaKho(); await caiMa(); await dan(['HNAY'], { han: homNay });
    const lh = await kho();
    const bh = await baoPhi();
    k('B1 mã hạn ĐÚNG hôm nay vẫn dùng được (hạn tính hết ngày): kho còn 1, báo phí gắn mã giảm 5.000', lh.j.con === 1 && bh.j.giam_aha === 5000, J([lh.j.con, bh.j.giam_aha]));
    await datCaiDat('giao_ma_bat', '0');
    const dt = await donGiao({ gia: 120000, bao: bh });
    const ct = dt.id ? await chuyenCua(dt.id) : null;
    k('K5 báo phí lúc công tắc BẬT, tắt công tắc rồi mới đặt → không gắn mã, tổng 145.000, không dòng dùng', dt.r.status === 200 && dt.tong === 145000 && !ct?.ma_aha_id && (await dungCua(dt.id)).length === 0, J([dt.r.status, dt.tong, ct?.ma_aha_id]));
    await caiMa();
  }

  // ═══ C · App KH ════════════════════════════════════════════════════════════
  muc('[C] /api/kh: báo phí trả thêm giam_ma_ahamove (số | null); mã không lộ');
  {
    await xoaKho(); await caiMa(); await dan(['P5']);
    const tkKh = kyTokenKhach(idKhach);
    const goiKh = async (url, body) => { const r = await fetch(goc + url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tkKh }, body: JSON.stringify(body) }); const tho = await r.text(); let j = {}; try { j = JSON.parse(tho); } catch { /* */ } return { status: r.status, j, tho }; };
    const a = await goiKh('/kh/giao/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' });
    k('C1 báo phí App: có trường giam_ma_ahamove = 5.000 (số nguyên); phi = 25.000 (phí gốc); câu trả không chứa mã (bản hẹn App KH 04.12)', a.status === 200 && a.j.giam_ma_ahamove === 5000 && a.j.phi === 25000 && !/P5/.test(a.tho), J([a.status, a.j.giam_ma_ahamove, a.j.phi]));
    await caiMa({ giao_ma_che_do: 'quan_giu' });
    const q = await goiKh('/kh/giao/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' });
    k('C1 quán giữ → giam_ma_ahamove = null (App không hiện dòng giảm); trường VẪN có mặt', q.status === 200 && Object.prototype.hasOwnProperty.call(q.j, 'giam_ma_ahamove') && q.j.giam_ma_ahamove === null, J([q.status, q.j.giam_ma_ahamove]));
    await xoaKho(); await caiMa();
    const k0 = await goiKh('/kh/giao/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' });
    k('C1 không có mã → giam_ma_ahamove = null', k0.status === 200 && k0.j.giam_ma_ahamove === null, J([k0.status, k0.j.giam_ma_ahamove]));
  }

  // ═══ S2 · soát vòng 2: đường App báo giá + đặt đơn có mã, dải "sắp hết", dọn đơn thử, Đối soát cho khách ═══
  muc('[S2] App: báo giá + đặt đơn có mã; dải sắp hết; dọn đơn thử; Đối soát giam_khach');
  {
    const donThu = require(path.join(GOC, 'server', 'utils', 'donThu.js'));
    const MAP = `${sp.sx_product_type}_${sp.sx_product_id}`;
    let soKh = 0;
    const khachApp = async () => {
      const sdt = '09110010' + String(10 + (++soKh)), id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách App ' + soKh, getNow()])).lastInsertRowid);
      await goi('POST', '/pos/wallets/topup', { phone: sdt, amount: 1000000 }, tk.owner);
      await goi('POST', '/pos/thanh-toan/pin', { phone: sdt, pin: '1357', pin_lai: '1357' }, tk.owner);
      return { sdt, id, tk: kyTokenKhach(id) };
    };
    const goiA = async (kh, method, url, body) => { const r = await fetch(goc + url, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + kh.tk }, body: body ? JSON.stringify(body) : undefined });
      const tho = await r.text(); let j = {}; try { j = JSON.parse(tho); } catch { /* */ } return { status: r.status, j, tho }; };
    let soKhoa = 0;
    const datA = (kh, gio, tong, them = {}) => goiA(kh, 'POST', '/kh/don', { ...gio, khoa_gui: 'khoa-gm1-' + String(++soKhoa).padStart(6, '0') + '-' + ngauNhien().slice(0, 6), cach_tra: 'vi', tong_da_xem: tong, pin: '1357', ...them });
    const gioG = (bp) => ({ mon: [{ ma: MAP, so_luong: 1 }], cach_nhan: 'giao', giao: { ma_bao_phi: bp, ...NHAN } });
    const baoPhiA = (kh) => goiA(kh, 'POST', '/kh/giao/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' });
    // (a) báo giá App: dòng giảm ma_ahamove (không có mã), phi_giao giữ phí GỐC, tong = tam_tinh − Σ giảm + phi_giao; đặt đơn → 200, đơn giao
    await xoaKho(); await caiMa(); await datGia(120000); A.promo.AP1 = { gia: 5000 }; await dan(['AP1']);
    const kA = await khachApp();
    const bpA = await baoPhiA(kA);
    const bg = await goiA(kA, 'POST', '/kh/gio/bao-gia', gioG(bpA.j.ma_bao_phi));
    const dm = (bg.j.giam || []).find((x) => x.loai === 'ma_ahamove');
    const tongGiam = (bg.j.giam || []).reduce((t, x) => t + Number(x.so_tien || 0), 0);
    k('S2 App báo giá giao có mã: giam[] có dòng ma_ahamove 5.000 (KHÔNG có trường mã), phi_giao = 25.000 (phí gốc), tong 140.000 = tam_tinh − Σ giảm + phi_giao',
      bg.status === 200 && dm?.so_tien === 5000 && !('ma' in (dm || {})) && bg.j.phi_giao === 25000 && bg.j.tong === 140000 && bg.j.tong === bg.j.tam_tinh - tongGiam + bg.j.phi_giao && !/AP1/.test(bg.tho),
      J([bg.status, bg.j.giam, bg.j.phi_giao, bg.j.tong, bg.j.tam_tinh]));
    const dA = await datA(kA, gioG(bpA.j.ma_bao_phi), 140000);
    const dsA = await goiA(kA, 'GET', '/kh/don');
    const rowA = (dsA.j.data || []).find((x) => x.ma === dA.j.ma_don);
    k('S2 App đặt đơn giao có mã → 200, đơn nhận "giao" (thẻ "cach_nhan")', dA.status === 200 && rowA?.cach_nhan === 'giao', J([dA.status, dA.tho.slice(0, 120), rowA?.cach_nhan, Object.keys(dsA.j)]));
    // (b) mã giảm HẾT phí giao (phí khách trả 0): đơn vẫn "giao", không bị coi là nhận tại quán
    await xoaKho(); A.promo.AP2 = { gia: 25000 }; await dan(['AP2'], { gia_tri: 25000 });
    const bp2 = await baoPhiA(kA);
    const d2 = await datA(kA, gioG(bp2.j.ma_bao_phi), 120000);
    const ds2a = await goiA(kA, 'GET', '/kh/don');
    const row2 = (ds2a.j.data || []).find((x) => x.ma === d2.j.ma_don);
    k('S2 mã giảm hết phí giao (khách trả 0 đồng phí) → đơn App vẫn là "giao" (cach_nhan)', bp2.j.giam_ma_ahamove === 25000 && d2.status === 200 && row2?.cach_nhan === 'giao', J([bp2.j.giam_ma_ahamove, d2.status, d2.tho.slice(0, 100), row2?.cach_nhan]));
    // (c1) mã cuối bị đơn quầy lấy trước khi khách đặt → giá đổi (+5.000) → 409 GIA_DA_DOI, không tạo đơn, khách không mất tiền
    await xoaKho(); A.promo.AP3 = { gia: 5000 }; await dan(['AP3']);
    const bp3 = await baoPhiA(kA);
    const dq = await donGiao({ gia: 120000 });
    const soDonTruoc = Number((await dbq('SELECT COUNT(*) AS n FROM pos_orders'))?.n);
    const d3 = await datA(kA, gioG(bp3.j.ma_bao_phi), 140000);
    k('S2 App: mã cuối bị đơn quầy lấy trước → đặt đơn 409 GIA_DA_DOI (khách thấy giá mới), không tạo đơn',
      dq.r.status === 200 && d3.status === 409 && d3.j.code === 'GIA_DA_DOI' && Number((await dbq('SELECT COUNT(*) AS n FROM pos_orders'))?.n) === soDonTruoc, J([dq.r.status, d3.status, d3.j]));
    // (c2) cuộc đua thật (hai yêu cầu cùng giữ lượt cuối) không ép được từ ngoài → giả lập: giữ lượt báo hết → đường App trả MA_AHA_DA_HET (mã + lời của /api/kh)
    await xoaKho(); A.promo.AP4 = { gia: 5000 }; await dan(['AP4']);
    const bp4 = await baoPhiA(kA);
    const soPhienTruoc = Number((await dbq('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan'))?.n);
    const giuGoc = giaoHang.giuMaChoPhien;
    giaoHang.giuMaChoPhien = async () => false;
    let d4;
    try { d4 = await datA(kA, gioG(bp4.j.ma_bao_phi), 140000); } finally { giaoHang.giuMaChoPhien = giuGoc; }
    k('S2 App: giữ lượt mã báo hết → đặt đơn 409 MA_AHA_DA_HET + lời "tính phí giao lại", không có phiên / đơn mồ côi',
      d4.status === 409 && d4.j.code === 'MA_AHA_DA_HET' && /tính phí giao lại/i.test(d4.j.error || '') && Number((await dbq('SELECT COUNT(*) AS n FROM pos_orders'))?.n) === soDonTruoc && Number((await dbq('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan'))?.n) === soPhienTruoc && (await dbs("SELECT 1 FROM pos_ma_ahamove_dung WHERE trang_thai = 'giu'")).length === 0, J([d4.status, d4.j]));
    // (d) dải "sắp hết" ở màn Giao hàng: GET /giao-hang trả ma_aha { con, sap_het } khi bật, null khi tắt
    await xoaKho(); await caiMa(); await dan(['SH1', 'SH2']);
    const lg = await goi('GET', '/pos/giao-hang');
    k('S2 màn Giao hàng: ma_aha = { con: 2, sap_het: true } khi bật (còn ≤ 5), không có mã nào trong thân', lg.j.ma_aha?.con === 2 && lg.j.ma_aha?.sap_het === true && !/SH1|SH2/.test(lg.tho), J([lg.status, lg.j.ma_aha]));
    await datCaiDat('giao_ma_bat', '0');
    const lg0 = await goi('GET', '/pos/giao-hang');
    k('S2 màn Giao hàng: công tắc tắt → ma_aha null', lg0.j.ma_aha === null, J(lg0.j.ma_aha));
    await caiMa();
    // (f) đơn "cho khách" có chuyến xong nhưng đơn bị huỷ → khách không được giảm (giam_khach chỉ tính đơn hoàn tất)
    await xoaKho(); await caiMa(); A.promo.HK1 = { gia: 5000 }; await dan(['HK1']);
    const ngayF = getNow().slice(0, 10), gkF0 = (await giaoHang.doiSoatGiao((sql, p) => db.query(sql, p), ngayF, ngayF)).ma_aha?.giam_khach ?? 0;
    const df = await donGiao({ gia: 120000 });
    await goi('PUT', `/pos/orders/${df.id}/cancel`, { reason: 'khách đổi ý', do_da_pha: 'dung_lai' }, tk.manager);
    await db.run('UPDATE pos_giao_chuyen SET xong_luc = ? WHERE order_id = ?', [getNow(), df.id]);
    const dsF = await giaoHang.doiSoatGiao((sql, p) => db.query(sql, p), ngayF, ngayF);
    k('S2 Đối soát: đơn cho khách đã huỷ → giam_khach không tăng', (await dbq('SELECT status FROM pos_orders WHERE id = ?', [df.id]))?.status !== 'completed' && (dsF.ma_aha?.giam_khach ?? -1) - gkF0 === 0, J([dsF.ma_aha, gkF0]));
    // (e) dọn dữ liệu thử: xoá đơn thử thì lượt mã dùng cho đơn đó cũng đi (mã dùng lại được)
    await xoaKho(); A.promo.DT1 = { gia: 5000 }; await dan(['DT1']);
    const sdtT = '0911009999';
    await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách dọn', ?)", [sdtT, getNow()]);
    const dt = await donGiao({ gia: 120000, them: { customer_phone: sdtT } });
    const truoc = dt.id ? (await dungCua(dt.id)).length : -1;
    await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [truGiay(2 * 86400), dt.id]);   // đơn HÔM NAY không được dọn (donThu.js chiaGiu) — lùi hai ngày
    const lk = await donThu.lietKe({ sdt: [sdtT] });
    const kq = await donThu.donDuLieuThu({ sdt: [sdtT], go_xac_nhan: donThu.CHU_XAC_NHAN, ma_xac_nhan: lk.ma_xac_nhan }, 'thu_giaoma1');
    k('S2 dọn đơn thử: đơn giao có mã bị xoá → dòng dùng mã đi theo (không còn), mã còn lượt dùng lại', truoc === 1 && kq.da_don > 0 && (await dbs('SELECT * FROM pos_ma_ahamove_dung WHERE order_id = ?', [dt.id])).length === 0 && (await kho()).j.con === 1, J([truoc, kq, (await kho()).j.con, lk.giu_lai]));
  }

  // ═══ S3 · soát vòng 3: ngưỡng theo TỪNG thành phần giảm; quyền /nhieu-luot; quán giữ + voucher ship; nguồn giảm; hạn không có thật ═══
  muc('[S3] ngưỡng sau hạng / voucher món / flash; quyền; quán giữ + voucher ship; nguồn giảm ở chuyến + Đối soát; hạn ngày không có thật');
  {
    const q = (sql, p) => db.query(sql, p);
    const ngayS = getNow().slice(0, 10);
    // (a) ngưỡng tính trên tiền món SAU MỌI khoản giảm: hạng, voucher món, flash (mã giảm % đã có ở B1) — mỗi thành phần một ca "dưới ngưỡng" + một ca đối chứng "trên ngưỡng"
    const hangV = Number((await db.run("INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, goi) VALUES ('Vàng GM1', 100000, 10, 20, 98, 1, json_array(json_object('so_thang', 3, 'gia', 100000, 'bat', json('true'))))")).lastInsertRowid);
    const sdtV = '0911008801';
    await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách Vàng', ?)", [sdtV, getNow()]);
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Vàng GM1', 100000, NULL, datetime('now', '+7 hours', '-30 days'), datetime('now', '+7 hours', '+300 days'))`, [sdtV, hangV]);
    await xoaKho(); await caiMa(); A.promo.TH1 = { gia: 5000 }; A.promo.TH2 = { gia: 5000 }; await dan(['TH1', 'TH2']);
    const hv = await donGiao({ gia: 108000, them: { customer_phone: sdtV } });
    const chv = hv.id ? await chuyenCua(hv.id) : null;
    k('S3 ngưỡng sau HẠNG: 108.000 giảm hạng 10% = 97.200 < 100.000 → không gắn mã; tổng 97.200 + 25.000', hv.r.status === 200 && !chv?.ma_aha_id && hv.tong === 122200, J([hv.r.status, hv.tong, chv?.ma_aha_id, hv.r.tho.slice(0, 80)]));
    const hc = await donGiao({ gia: 108000 });
    const chc = hc.id ? await chuyenCua(hc.id) : null;
    k('S3 đối chứng: cùng 108.000 khách thường (không hạng) → gắn mã, tổng 128.000', hc.r.status === 200 && chc?.ma_aha_id > 0 && hc.tong === 128000, J([hc.r.status, hc.tong, chc?.ma_aha_id]));

    await xoaKho(); await caiMa(); A.promo.TV1 = { gia: 5000 }; await dan(['TV1']);
    const maV = 'GM1VCH' + ngauNhien().slice(0, 6).toUpperCase();
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, is_active, discount_scope)
      VALUES (?, 'fixed', 12000, 0, 0, 1, 0, 1, 'order')`, [maV]);
    await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, expires_at) VALUES (?, ?, 'available', ?, '2099-12-31')", [maV, SDT, getNow()]);
    const vm = await donGiao({ gia: 110000, them: { vouchers: [maV] } });
    const cvm = vm.id ? await chuyenCua(vm.id) : null;
    k('S3 ngưỡng sau VOUCHER MÓN: 110.000 − voucher 12.000 = 98.000 < 100.000 → không gắn mã; tổng 98.000 + 25.000', vm.r.status === 200 && !cvm?.ma_aha_id && vm.tong === 123000, J([vm.r.status, vm.tong, cvm?.ma_aha_id, vm.r.tho.slice(0, 80)]));
    const vc0 = await donGiao({ gia: 110000 });
    const cvc0 = vc0.id ? await chuyenCua(vc0.id) : null;
    k('S3 đối chứng: cùng 110.000 không voucher → gắn mã, tổng 130.000', vc0.r.status === 200 && cvc0?.ma_aha_id > 0 && vc0.tong === 130000, J([vc0.r.status, vc0.tong, cvc0?.ma_aha_id]));

    await xoaKho(); await caiMa(); A.promo.TF1 = { gia: 5000 }; await dan(['TF1']);
    const gioVN = Number(new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(11, 13));
    for (const [key, v] of [['flash_enabled', 'true'], ['flash_start', `${String(gioVN).padStart(2, '0')}:00`], ['flash_end', `${String((gioVN + 2) % 24).padStart(2, '0')}:00`], ['flash_percent', 20],
      ['flash_product_keys', JSON.stringify([`${sp.sx_product_type}_${sp.sx_product_id}`])]]) await datCaiDat(key, v);
    let fl, cfl;
    try { fl = await donGiao({ gia: 120000 }); cfl = fl.id ? await chuyenCua(fl.id) : null; } finally { await datCaiDat('flash_enabled', 'false'); }
    k('S3 ngưỡng sau FLASH: 120.000 giảm flash 20% = 96.000 < 100.000 → không gắn mã; tổng 96.000 + 25.000', fl.r.status === 200 && !cfl?.ma_aha_id && fl.tong === 121000, J([fl.r.status, fl.tong, cfl?.ma_aha_id, fl.r.tho.slice(0, 80)]));

    // (b) /ma-aha/nhieu-luot cũng chỉ quản lý / chủ quán (khuôn song song với /dan); A1: nhân viên thường không sửa cài đặt mã
    await xoaKho();
    const nl = await nhieuLuot('S3NL', 5, {}, tk.staff);
    k('S3 nhân viên thường thêm "một mã nhiều lượt" → 403, kho không có mã', nl.status === 403 && !(await maRow('S3NL')), J([nl.status, nl.tho.slice(0, 100)]));
    await caiMa();
    const ps = await goi('PUT', '/pos/settings', { settings: { giao_ma_bat: '0' } }, tk.staff);
    k('S3 A1 nhân viên thường đổi công tắc mã → 403, cài đặt không đổi', ps.status === 403 && (await goi('GET', '/pos/giao-hang/cai-dat')).j.cai_dat?.ma_bat === 1, J([ps.status, ps.tho.slice(0, 100)]));

    // (c) quán giữ + voucher ship: chênh thường của Đối soát / thẻ Giao hàng = chênh + phần quán được mã giảm (chenhRieng), nguồn giảm ghi lên chuyến
    await xoaKho(); await caiMa({ giao_ma_che_do: 'quan_giu' }); A.promo.QV1 = { gia: 5000 }; await dan(['QV1']);
    const tx2 = await db.beginTransaction();
    const vs2 = await vc.phatVoucher(tx2, { ten: 'ship 50 S3', kieu: 'ship_phan_tram', gia_tri: 50, tran: 20000, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null, han_ngay: 30, chinh_chu: 0, id: null }, SDT, 'tay', {});
    await tx2.commit();
    const ds0 = await giaoHang.doiSoatGiao(q, ngayS, ngayS);
    const dv2 = await donGiao({ gia: 120000, them: { vouchers: [vs2.code] } });
    const rg2 = await goi('POST', `/pos/giao-hang/${dv2.id}/goi-xe`, {}, tk.staff);
    const c2 = await chuyenCua(dv2.id);
    const lg2 = await goi('GET', '/pos/giao-hang');
    const th2 = (lg2.j.chuyen || []).find((x) => x.order_id === dv2.id);
    await db.run('UPDATE pos_giao_chuyen SET xong_luc = ? WHERE order_id = ?', [getNow(), dv2.id]);
    const ds1 = await giaoHang.doiSoatGiao(q, ngayS, ngayS);
    const dl = (f) => f(ds1) - f(ds0);
    k('S3 quán giữ + voucher ship 50%: khách trả 12.500, Ahamove thật 20.000 → chênh thô +7.500, chênh THƯỜNG 12.500 (cộng phần quán được mã 5.000): thẻ Giao hàng + Đối soát quan_bu +12.500, quan_du 0, quán được giảm +5.000',
      rg2.status === 200 && c2?.phi_khach === 12500 && c2?.phi_that === 20000 && c2?.chenh === 7500 && th2?.chenh === 12500 && dl((d) => d.quan_bu) === 12500 && dl((d) => d.quan_du) === 0 && dl((d) => d.ma_aha?.quan_duoc_giam) === 5000,
      J([rg2.status, c2?.phi_khach, c2?.phi_that, c2?.chenh, th2?.chenh, dl((d) => d.quan_bu), dl((d) => d.quan_du), dl((d) => d.ma_aha?.quan_duoc_giam)]));
    k('S3 nguồn giảm: chuyến ghi "ahamove" (Ahamove giảm 5.000 so với phí gốc) và Đối soát đếm theo_ahamove +1, theo_khai +0',
      c2?.nguon_giam === 'ahamove' && dl((d) => d.ma_aha?.theo_ahamove) === 1 && dl((d) => d.ma_aha?.theo_khai) === 0, J([c2?.nguon_giam, dl((d) => d.ma_aha?.theo_ahamove), dl((d) => d.ma_aha?.theo_khai)]));
    await xoaKho(); await caiMa(); A.promo.QK1 = { cach: 'thieu_so' }; await dan(['QK1'], { gia_tri: 7000 });
    const ds2k = await giaoHang.doiSoatGiao(q, ngayS, ngayS);
    const dk = await donGiao({ gia: 120000 });
    const ck = dk.id ? await chuyenCua(dk.id) : null;
    const ds3k = await giaoHang.doiSoatGiao(q, ngayS, ngayS);
    k('S3 nguồn giảm: số chủ quán khai → chuyến ghi "khai", Đối soát theo_khai +1, theo_ahamove +0',
      ck?.nguon_giam === 'khai' && ds3k.ma_aha?.theo_khai - ds2k.ma_aha?.theo_khai === 1 && ds3k.ma_aha?.theo_ahamove - ds2k.ma_aha?.theo_ahamove === 0, J([ck?.nguon_giam, ds2k.ma_aha, ds3k.ma_aha]));

    // (d) hạn là ngày KHÔNG CÓ THẬT (đúng mẫu YYYY-MM-DD) → 400 HAN_MA_SAI, không 500
    const hs = await dan(['S3HAN'], { han: '2099-13-45' });
    k('S3 hạn "2099-13-45" (đúng mẫu, ngày không có thật) → 400 HAN_MA_SAI (không 500), không thêm mã', hs.status === 400 && hs.j.code === 'HAN_MA_SAI' && !(await maRow('S3HAN')), J([hs.status, hs.tho.slice(0, 100)]));
  }

  // ═══ S4 · chủ quán chốt (C): ngưỡng chỉ tính tiền MÓN — không tính gói / thẻ / nạp / phí giao ═══
  // Hôm nay gói bị cửa chặn chung (GOI_TAM_DUNG) và gói nạp không gộp với món (NAP_KHONG_GOP) — chỉ THẺ hội viên đi cùng đơn giao được; dòng gói / nạp vẫn bị loại
  // khỏi ngưỡng bằng cùng một biểu thức (tienMonThuong, loại cả ba loại dòng) nên mở lại gói không đổi hành vi.
  muc('[S4] ngưỡng mã chỉ tính tiền món (thẻ hội viên không được cộng vào)');
  {
    const sdtG = '0911008802';
    await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách Thẻ S4', ?)", [sdtG, getNow()]);
    const hangS4 = Number((await db.run("INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, goi) VALUES ('Thẻ S4', 150000, 0, 0, 97, 1, json_array(json_object('so_thang', 3, 'gia', 150000, 'bat', json('true'))))")).lastInsertRowid);
    const mocMa = async (ten) => { await xoaKho(); await caiMa(); A.promo[ten] = { gia: 5000 }; await dan([ten]); };
    const the = (gia) => donGiao({ gia, them: { customer_phone: sdtG, membership_buy: { tier_id: hangS4, so_thang: 3 } } });
    // tiền món 60.000 + thẻ 150.000 (tổng hàng 210.000 ≥ 100.000 nhưng món < ngưỡng) → KHÔNG gắn mã
    await mocMa('S4T');
    const t = await the(60000);
    const ct = t.id ? await chuyenCua(t.id) : null;
    k('S4 mua THẺ 150.000 + món 60.000 (tổng hàng 210.000, món < ngưỡng) → KHÔNG gắn mã, khách trả đủ 60.000 + 150.000 + 25.000', t.r.status === 200 && !ct?.ma_aha_id && t.tong === 235000, J([t.r.status, t.tong, ct?.ma_aha_id, t.r.tho.slice(0, 120)]));
    // K5: luồng hợp lệ "mua thẻ rồi lấy hàng ngay" — món ≥ ngưỡng thì VẪN được mã
    await mocMa('S4K');
    const kg = await the(120000);
    const ck = kg.id ? await chuyenCua(kg.id) : null;
    k('S4 đối chứng K5: mua thẻ 150.000 + món 120.000 (món ≥ ngưỡng) → VẪN gắn mã, tổng 120.000 + 150.000 + 25.000 − 5.000 = 290.000', kg.r.status === 200 && ck?.ma_aha_id > 0 && kg.tong === 290000, J([kg.r.status, kg.tong, ck?.ma_aha_id, kg.r.tho.slice(0, 120)]));
    // ngưỡng đúng bằng + thẻ → gắn mã (≥); ngay dưới 99.999 + thẻ → không
    await mocMa('S4E');
    const eg = await the(100000);
    const ce = eg.id ? await chuyenCua(eg.id) : null;
    k('S4 món đúng 100.000 (bằng ngưỡng) + thẻ → gắn mã (≥)', eg.r.status === 200 && ce?.ma_aha_id > 0, J([eg.r.status, eg.tong, ce?.ma_aha_id]));
    await mocMa('S4D');
    const dg = await the(99999);
    const cd = dg.id ? await chuyenCua(dg.id) : null;
    k('S4 món 99.999 (ngay dưới ngưỡng) + thẻ → KHÔNG gắn mã', dg.r.status === 200 && !cd?.ma_aha_id, J([dg.r.status, dg.tong, cd?.ma_aha_id]));
  }

  muc('[S5] GIAM-DOT-1: ngưỡng mã tính trên tiền món SAU đợt giảm giá (khách thường, không Giờ vàng)');
  {
    const mocMa = async (ten) => { await xoaKho(); await caiMa(); A.promo[ten] = { gia: 5000 }; await dan([ten]); };
    const ngay = getNow().slice(0, 10);
    let dotS5 = null;
    try {
      dotS5 = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, tao_luc) VALUES ('S5', ?, ?, 'ca_hai', 1, ?)", [ngay, ngay, getNow()])).lastInsertRowid);
      await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, 10, 1)', [dotS5, sp.id]);
    } catch { /* chưa có bảng đợt (bản trước GIAM-DOT-1) → hai ca dưới đỏ */ }
    // 111.110 đợt 10 % = 99.999 (ngay DƯỚI ngưỡng 100.000) → KHÔNG gắn; giá gốc 111.110 ≥ ngưỡng — nền mã mà quên trừ đợt sẽ gắn nhầm
    await mocMa('S5D');
    const d5 = await donGiao({ gia: 111110 });
    const c5 = d5.id ? await chuyenCua(d5.id) : null;
    k('S5 món 111.110 đợt 10 % = 99.999 (< ngưỡng, giá gốc ≥ ngưỡng) → KHÔNG gắn mã, tổng 99.999 + 25.000 = 124.999', d5.r.status === 200 && !c5?.ma_aha_id
      && d5.tong === 124999, J([d5.r.status, d5.tong, c5?.ma_aha_id, d5.r.tho.slice(0, 120)]));
    // 111.111 đợt 10 % = round(99.999,9) = 100.000 (đúng bằng ngưỡng) → gắn mã (K5: đợt không chặn oan đơn đủ ngưỡng)
    await mocMa('S5B');
    const b5 = await donGiao({ gia: 111111 });
    const cb5 = b5.id ? await chuyenCua(b5.id) : null;
    k('S5 món 111.111 đợt 10 % = 100.000 (bằng ngưỡng) → gắn mã, tổng 100.000 + 25.000 − 5.000 = 120.000', b5.r.status === 200 && cb5?.ma_aha_id > 0
      && b5.tong === 120000, J([b5.r.status, b5.tong, cb5?.ma_aha_id, b5.r.tho.slice(0, 120)]));
    if (dotS5) await db.run('UPDATE pos_dot_giam SET bat = 0 WHERE id = ?', [dotS5]);
  }

  // ═══ K5 · luồng hợp lệ không bị chặn ═══════════════════════════════════════
  muc('[K5] Công tắc tắt / kho trống: đơn giao chạy y như hôm nay');
  {
    await xoaKho(); await caiMa(); await dan(['P5']);
    await caiMa({ giao_ma_bat: '0' });
    const t = await donGiao({ gia: 120000 });
    const c = await chuyenCua(t.id);
    k('K5 công tắc TẮT dù kho có mã → phí 25.000, không mã, không gửi promo_code; tổng 145.000', t.r.status === 200 && t.tong === 145000 && !c?.ma_aha_id && Number(c?.giam_aha || 0) === 0, J([t.r.status, t.tong, c?.ma_aha_id]));
    A.baoPhi.length = 0;
    await baoPhi();
    k('K5 công tắc TẮT → báo phí chỉ hỏi Ahamove MỘT lần, không promo_code', A.baoPhi.length === 1 && !('promo_code' in A.baoPhi[0]), J(A.baoPhi.map((x) => x.promo_code)));
    await caiMa({ giao_ma_bat: '1' });
    await xoaKho();
    A.baoPhi.length = 0;
    const e = await donGiao({ gia: 120000 });
    k('K5 kho TRỐNG (bật) → như hôm nay, báo phí chỉ một lần hỏi Ahamove', e.r.status === 200 && e.tong === 145000 && A.baoPhi.length === 1, J([e.r.status, e.tong, A.baoPhi.length]));
    const hd = e.id ? await goi('GET', `/pos/hoa-don/${e.id}`) : { tho: '' };
    k('K5 đơn không mã: bill không có số giảm mã (giam_aha 0 / vắng)', !/"giam_aha":[1-9]/.test(hd.tho), hd.tho.slice(0, 100));
    let to0 = null;
    try { to0 = (await import(pathToFileURL(path.join(GOC, 'client', 'src', 'utils', 'hoaDon.js')).href)).dungHoaDon(hd.j.hoa_don, {}, { lien: 'khach' }); } catch { /* chưa dựng được */ }
    k('K5 đơn không mã: tờ in KHÔNG có dòng "Mã Ahamove", phí giao in đúng 25.000', !!to0 && !(to0.tien || []).some((x) => x.khoa === 'ma_ahamove') && (to0.tien || []).find((x) => x.khoa === 'phi_giao')?.tien === '+25.000đ', J(to0?.tien));
  }

  muc('[Q] Mã không rò ra nhật ký');
  k('Q1 nhật ký máy chủ không chứa mã (P5, NL5…) cũng không khoá Ahamove', !nhatKy.some((l) => /\bP5\b|NL5|AAA111|MUON|LECH/.test(l) || l.includes(BI_MAT.api) || l.includes(BI_MAT.token)), nhatKy.filter((l) => /\bP5\b|NL5|MUON|LECH/.test(l)).slice(0, 2).join(' | '));

  logGoc(`\n${hong ? C.do : C.xanh}${C.dam}GIAO-MA-1: ${dat} đạt · ${hong} hỏng${C.het}`);
  sv.closeAllConnections?.(); svAha.closeAllConnections?.();
  return hong;
}

main().then((h) => { fs.rmSync(THU_MUC, { recursive: true, force: true }); process.exit(h ? 1 : 0); },
  (e) => { logGoc('SẬP: ' + (e.stack || e)); fs.rmSync(THU_MUC, { recursive: true, force: true }); process.exit(2); });
