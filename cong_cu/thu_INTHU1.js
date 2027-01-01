#!/usr/bin/env node
/**
 * THỬ IN-THU-1 — nút "In thử" cho từng loại tờ (bill · tem · phiếu pha chế) + In thử A5 / A4 phiếu kho. Lệnh thử đi CÙNG hàng đợi như lệnh thật
 * nhưng KHÔNG tạo đơn, không đụng tiền / kho / điểm / số hoá đơn.
 *
 *  Chạy ở GỐC kho POS:  node cong_cu/thu_INTHU1.js [--goc <thư mục có server/ + client/src/ (bản sao đột biến)>]
 *  Mở máy chủ THẬT (server/index.js) trên kho TẠM; đơn thật dựng thẳng bằng SQL. Số mong đợi viết TAY.
 *  [T] lệnh thử từng loại · dạng dữ liệu khớp lệnh đơn thật · [N] không đổi dữ liệu thật · [G] giới hạn chờ · [L] lỗi máy · [Q] quyền
 *  [K] K5: lệnh đơn thật vẫn chạy y cũ · [C] phần quầy (tĩnh, có đột biến) · [V] vẽ thật bằng Chromium (không có → CHƯA KIỂM)
 */
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC_THU = iG > 0 ? path.resolve(process.argv[iG + 1]) : GOC;
const SV = path.join(GOC_THU, 'server');
const CS = path.join(GOC_THU, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_inthu1_'));
process.env.JWT_SECRET = 'thu_inthu1_' + crypto.randomBytes(8).toString('hex');
const nm = (m) => require(path.join(GOC, 'node_modules', m));
const jwt = nm('jsonwebtoken');
const bcrypt = nm('bcryptjs');
const { createClient } = nm('@libsql/client');

let dat = 0, hong = 0, chuaKiem = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doan = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten} — sập`, false, e.stack ? e.stack.split('\n').slice(0, 2).join(' ') : e); } };
const doc = (...p) => { try { return fs.readFileSync(path.join(GOC_THU, ...p), 'utf8'); } catch { return ''; } };
const moTa = (r) => `HTTP ${r?.status}${r?.j?.code ? ' · ' + r.j.code : ''}${r?.j?.error ? ' · ' + r.j.error : ''}`;
const giayTruoc = (s) => new Date(Date.now() + 7 * 3600000 - s * 1000).toISOString().slice(0, 19);   // giờ VN, cùng dạng getNow
const CHU = 'IN THỬ — KHÔNG PHẢI ĐƠN';

function goiTho(cong, method, duong, { headers = {}, body } = {}) {
  return new Promise((ok, loi) => {
    const buf = body === undefined ? null : Buffer.from(JSON.stringify(body));
    const h = { ...headers };
    if (buf) { h['Content-Length'] = buf.length; h['Content-Type'] = 'application/json'; }
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers: h }, (res) => {
      const ph = [];
      res.on('data', (d) => ph.push(d));
      res.on('end', () => { const b = Buffer.concat(ph).toString('utf8'); let j = null; try { j = JSON.parse(b); } catch { /* không phải JSON */ } ok({ status: res.statusCode, b, j: j && typeof j === 'object' ? j : {} }); });
    });
    yc.on('error', loi);
    if (buf) yc.write(buf);
    yc.end();
  });
}
const congTrong = () => new Promise((ok, loi) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); s.on('error', loi); });

async function moMay() {
  const cong = await congTrong();
  const fileKho = path.join(THU_MUC, 'kho.db');
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(cong), JWT_SECRET: process.env.JWT_SECRET, TURSO_DATABASE_URL: 'file:' + fileKho, NODE_ENV: 'production' };
  const con = spawn(process.execPath, [path.join(SV, 'index.js')], { cwd: THU_MUC, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  con.stdout.on('data', (d) => { log = (log + d).slice(-100000); });
  con.stderr.on('data', (d) => { log = (log + d).slice(-100000); });
  process.on('exit', () => { try { con.kill(); } catch { /* đã thoát */ } });
  const han = Date.now() + 60000;
  for (;;) {
    if (con.exitCode !== null) throw new Error('máy thoát sớm: ' + log.slice(-400));
    try { if ((await goiTho(cong, 'GET', '/api/pos/health')).status === 200) break; } catch { /* chưa nghe */ }
    if (Date.now() > han) throw new Error('máy không lên trong 60 s: ' + log.slice(-400));
    await new Promise((r) => setTimeout(r, 200));
  }
  const db = createClient({ url: 'file:' + fileKho });
  await db.execute('PRAGMA busy_timeout = 5000');
  const q = async (sql, a = []) => (await db.execute({ sql, args: a })).rows.map((r) => ({ ...r }));
  let ipDem = 10;
  const goi = (method, duong, { ve, body, headers = {} } = {}) => goiTho(cong, method, duong, {
    body, headers: { ...headers, 'cf-connecting-ip': `10.17.0.${++ipDem % 250 + 1}`, ...(ve ? { Authorization: 'Bearer ' + ve } : {}) } });
  const ownerId = Number((await q("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1"))[0].id);
  return { cong, q, goi, vePos: jwt.sign({ userId: ownerId }, process.env.JWT_SECRET, { expiresIn: '1h' }) };
}

const IN = '/api/pos/in';
const LOAI = ['bill', 'tem', 'pha_che'];
const SAN = { bill: 'san_sang', tem: 'san_sang', pc: 'san_sang' };
const BANG_TIEN = ['pos_orders', 'pos_order_items', 'pos_invoice_logs', 'pos_balance_transactions', 'pos_point_transactions', 'pos_wallets', 'pos_customer_packages',
  'pos_stock_pending', 'pos_order_log', 'pos_signup_codes', 'pos_refund_requests', 'pos_so_hoa_don'];

async function main() {
  const A = await moMay();
  const PIN = '4821';
  await A.q("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'admin', '2026-11-14T08:00:00')", [bcrypt.hashSync(PIN, 4)]);
  const taoNv = async (ten, role) => {
    const r = await A.goi('POST', '/api/pos/users', { ve: A.vePos, body: { username: ten, password: 'matkhau1', display_name: 'NV ' + ten, role } });
    return jwt.sign({ userId: r.j.user?.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  };
  const veQly = await taoNv('qly_inthu', 'manager');
  const veNv = await taoNv('nv_inthu', 'staff');
  let soMa = 0;
  const taoDon = async (ly = 2) => {
    const code = `ORD-20261207-${String(++soMa).padStart(3, '0')}`;
    await A.q(`INSERT INTO pos_orders (code, customer_name, subtotal, total, payment_method, cash_amount, status, payment_status, created_at, created_by)
      VALUES (?, 'Khách lẻ', ?, ?, 'cash', ?, 'completed', 'paid', ?, 'thu_ngan')`, [code, 30000 * ly, 30000 * ly, 30000 * ly, giayTruoc(0)]);
    const id = Number((await A.q('SELECT id FROM pos_orders WHERE code = ?', [code]))[0].id);
    await A.q(`INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, notes)
      VALUES (?, 1, 'EP-CAM', 'Nước ép cam', ?, 30000, ?, 'Ít đường')`, [id, ly, 30000 * ly]);
    return id;
  };
  const guiIn = (body, ve = veNv) => A.goi('POST', IN + '/lenh', { ve, body });
  const thu = (loai, ve = veNv) => A.goi('POST', IN + '/thu', { ve, body: { loai } });
  let KHOA = '';
  const nhan = (may = SAN) => A.goi('POST', IN + '/may/nhan', { headers: { Authorization: 'Tram ' + KHOA }, body: { may } });
  const xong = (id, ok, maLoi) => A.goi('POST', `${IN}/may/xong/${id}`, { headers: { Authorization: 'Tram ' + KHOA }, body: { ok, ma_loi: maLoi } });
  const hangThu = () => A.q("SELECT * FROM pos_lenh_in WHERE nguon = 'thu' ORDER BY id").catch(() => []);
  const donThu = () => A.q("UPDATE pos_lenh_in SET trang_thai = 'da_in' WHERE nguon = 'thu' AND trang_thai IN ('cho', 'dang_in', 'loi')");

  // ═══ T · lệnh thử từng loại, dạng khớp lệnh đơn thật ═══
  muc('[T] In thử từng loại: cùng hàng đợi → trạm, dữ liệu đúng dạng lệnh đơn thật, có chữ IN THỬ');
  await doan('T', async () => {
    const r0 = await thu('bill');
    k('T0 trạm chưa bật → 409 TRAM_CHUA_BAT (như POST /lenh — quầy in qua trình duyệt)', r0.status === 409 && r0.j.code === 'TRAM_CHUA_BAT', moTa(r0));
    KHOA = String((await A.goi('POST', IN + '/tram/khoa', { ve: A.vePos, body: { pin: PIN } })).j.khoa || '');
    await A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: 2, ip: {} } });
    const P = await import(pathToFileURL(path.join(CS, 'utils', 'inPhieu.js')).href);
    const don = await taoDon(2);
    for (const loai of LOAI) {
      await guiIn({ order_id: don, loai: [loai] });
      const that = (await nhan()).j.lenh;
      if (that) await xong(that.id, true);
      const r = await thu(loai);
      const t = (await nhan()).j.lenh;
      k(`T1 ${loai}: POST /thu → 200 + đúng một lệnh; trạm nhận được lệnh thử (loai, máy như lệnh thật)`, r.status === 200 && r.j.ids?.length === 1 && t?.loai === loai && t?.may === that?.may, `${moTa(r)} ${JSON.stringify(t)?.slice(0, 120)}`);
      if (!t || !that) continue;
      const ks = (o) => Object.keys(o || {}).sort().join();
      const dl = t.du_lieu || {};
      const thuaThu = Object.keys(dl).filter((x) => !(x in that.du_lieu));
      k(`T2 ${loai}: lệnh cùng bộ khoá với lệnh thật; du_lieu = khoá của lệnh thật + "thu: true"; không "IN LẠI"`,
        ks(t) === ks(that) && ks(Object.fromEntries(Object.entries(dl).filter(([x]) => x !== 'thu'))) === ks(that.du_lieu) && thuaThu.join() === 'thu' && dl.thu === true
        && t.in_lai === false && t.so_lan_in === null, `${ks(t)} | ${ks(dl)}`);
      k(`T3 ${loai}: hoa_don đủ khoá như hoá đơn thật; order / món chỉ dùng khoá có trong đơn thật`,
        ks(dl.hoa_don) === ks(that.du_lieu.hoa_don) && Object.keys(dl.order || {}).every((x) => x in that.du_lieu.order)
        && (dl.order?.items || []).every((m) => Object.keys(m).every((x) => x in that.du_lieu.order.items[0])), `${ks(dl.hoa_don)} | ${ks(dl.order)}`);
      const items = dl.order?.items || [];
      const ly = items.filter((m) => m.dong_cha_id == null);
      const viec = P.dungBoIn(dl.order, dl.settings || {}, { nhomTheoMa: dl.nhom || {}, loai: [loai] })[0];
      const trang = viec?.trang || [];
      const coGhi = loai === 'bill' ? (dl.hoa_don?.mon || []).some((m) => m.ghi_chu) && (dl.hoa_don?.mon || []).some((m) => m.topping_cua != null)
        : trang.some((x) => (loai === 'tem' ? x.ghiChu && x.topping : x.dong?.some((d) => d.ghiChu && d.topping)));
      k(`T4 ${loai}: đơn mẫu 1–2 món, có ghi chú + topping, đi qua dungBoIn của quầy ra tờ in được`, ly.length >= 1 && ly.length <= 2 && items.some((m) => m.dong_cha_id != null) && coGhi
        && (loai === 'bill' || trang.length >= 1), JSON.stringify(trang[0] || dl.hoa_don?.mon)?.slice(0, 200));
      const tong = (dl.hoa_don?.mon || []).reduce((s, m) => s + m.thanh_tien, 0);
      k(`T5 ${loai}: giá mẫu cân — tổng các dòng = tổng hoá đơn = khách đưa; thanh toán cân tổng`, tong > 0 && tong === dl.hoa_don.tien.tong && dl.hoa_don.thanh_toan.reduce((s, x) => s + x.so_tien, 0) === tong, tong);
      await xong(t.id, true);
    }
    // chế độ 3 máy: phiếu pha chế ra máy riêng; 2 máy: ra máy bill
    await A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: 3, ip: {} } });
    await thu('pha_che');
    const t3 = (await nhan()).j.lenh;
    await xong(t3?.id, true);
    await A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: 2, ip: {} } });
    await thu('pha_che');
    const t2 = (await nhan()).j.lenh;
    await xong(t2?.id, true);
    k('T6 chế độ 3 máy: phiếu pha chế thử ra máy "pc"; chế độ 2 máy: ra máy "bill" (cùng mayCuaTo như lệnh thật)', t3?.may === 'pc' && t2?.may === 'bill', `${t3?.may} ${t2?.may}`);
    const dsLenh = await A.goi('GET', IN + '/lenh', { ve: veNv });
    const lt = (dsLenh.j.lenh || []).filter((l) => l.nguon === 'thu');
    k('T7 danh sách lệnh: lệnh thử mang nguon "thu", order_id 0, không mã đơn, không "in lại"', lt.length >= 3 && lt.every((l) => l.order_id === 0 && !l.code && l.in_lai === false), JSON.stringify(lt[0]));
  });

  // ═══ N · không đổi dữ liệu thật ═══
  muc('[N] In thử không tạo đơn, không đụng tiền / kho / điểm / số hoá đơn');
  await doan('N', async () => {
    const don = await taoDon(1);
    const dem = async () => {
      const r = {};
      for (const b of BANG_TIEN) r[b] = Number((await A.q(`SELECT COUNT(*) AS n FROM ${b}`).catch(() => [{ n: -1 }]))[0].n);
      r.so_hd = (await A.goi('GET', `/api/pos/hoa-don/${don}`, { ve: A.vePos })).j.hoa_don?.so_lan_in;
      const bc = await A.goi('GET', '/api/pos/reports/daily', { ve: A.vePos });   // doanh thu trong ngày
      const ds = await A.goi('GET', '/api/pos/reports/doi-soat', { ve: A.vePos });   // đối soát
      r.bao_cao = [bc.status, bc.b, ds.status];   // thân đối soát có giờ chạy (getNow) nên chỉ so mã trạng thái
      r.don_lenh = Number((await A.q('SELECT COUNT(*) AS n FROM pos_lenh_in WHERE order_id <> 0'))[0].n);
      return JSON.stringify(r);
    };
    const truoc = await dem();
    const trangThaiXong = [];
    for (const loai of LOAI) { await thu(loai); const t = (await nhan()).j.lenh; if (t) trangThaiXong.push((await xong(t.id, true)).status); }
    const sau = await dem();
    const dsDon = await A.goi('GET', '/api/pos/orders', { ve: A.vePos });
    k('N1 3 lệnh thử in xong (bill ghi OK): số dòng pos_orders / món / nhật ký hoá đơn / ví / điểm / gói / kho chờ / sổ đơn / hoàn tiền / lệnh in của đơn thật + "IN LẠI" của đơn thật KHÔNG đổi; trạm báo xong → 200 cả ba (không 500 vì ghi nhật ký hoá đơn của đơn không có)',
      truoc === sau && trangThaiXong.join() === '200,200,200' && JSON.parse(truoc).bao_cao[0] === 200 && JSON.parse(truoc).bao_cao[2] === 200, `báo cáo ngày/đối soát: ${JSON.parse(truoc).bao_cao[0]}/${JSON.parse(truoc).bao_cao[2]} | xong: ${trangThaiXong} | ${truoc} → ${sau}`);
    k('N2 Lịch sử đơn (GET /orders) không có đơn nào của lệnh thử; lệnh thử không gắn đơn nào trong pos_orders', dsDon.status === 200 && !/IN[- ]TH/i.test(dsDon.b)
      && Number((await A.q("SELECT COUNT(*) AS n FROM pos_lenh_in l JOIN pos_orders o ON o.id = l.order_id WHERE l.nguon = 'thu'"))[0].n) === 0, moTa(dsDon));
  });

  // ═══ G · giới hạn chờ ═══
  muc('[G] Chống bấm liên tục: tối đa một lệnh thử đang chờ / loại — ca ngay dưới và ngay trên');
  await doan('G', async () => {
    await donThu();
    const a = await thu('tem');
    const b = await thu('tem');
    const c = await thu('bill');
    k('G1 chưa có lệnh chờ → 200; bấm thêm cùng loại → 409 DANG_CHO_IN_THU; loại khác vẫn 200 (K5)', a.status === 200 && b.status === 409 && b.j.code === 'DANG_CHO_IN_THU' && c.status === 200, [a, b, c].map(moTa).join(' | '));
    const n = await nhan();
    const dangIn = await thu(n.j.lenh?.loai || 'tem');
    k('G2 lệnh đã giao trạm (đang in) vẫn tính là đang chờ → 409', dangIn.status === 409 && dangIn.j.code === 'DANG_CHO_IN_THU', moTa(dangIn));
    await xong(n.j.lenh?.id, true);
    const sau = await thu(n.j.lenh?.loai || 'tem');
    k('G3 lệnh đó in xong → bấm lại được (200)', sau.status === 200, moTa(sau));
    await donThu();
    const song = await Promise.all([thu('pha_che'), thu('pha_che')]);
    const nCho = (await hangThu()).filter((l) => l.loai === 'pha_che' && l.trang_thai === 'cho').length;
    k('G4 hai người bấm CÙNG LÚC → đúng một lệnh chờ (200 + 409), không đẻ hai lệnh', song.map((r) => r.status).sort().join() === '200,409' && nCho === 1, `${song.map(moTa).join(' | ')} cho=${nCho}`);
    await donThu();
    await thu('tem');
    await A.q("UPDATE pos_lenh_in SET tao_luc = ? WHERE nguon = 'thu' AND trang_thai = 'cho'", [giayTruoc(290)]);
    const chua = await thu('tem');
    k('G5 lệnh thử chờ 290 s (< 300 s hạn) → còn nguyên, bấm thêm vẫn 409', chua.status === 409, moTa(chua));
    await A.q("UPDATE pos_lenh_in SET tao_luc = ? WHERE nguon = 'thu' AND trang_thai = 'cho'", [giayTruoc(310)]);
    const qua = await thu('tem');
    const cu = (await hangThu()).filter((l) => l.ma_loi === 'THU_QUA_HAN');
    k('G6 lệnh thử chờ 310 s (> 300 s, trạm tắt) → bỏ (THU_QUA_HAN), bấm lại được 200 — tờ thử không nằm chờ rồi tự ra giấy', qua.status === 200 && cu.length === 1 && cu[0].trang_thai === 'bo', `${moTa(qua)} ${JSON.stringify(cu.map((l) => l.trang_thai))}`);
    const sai = [await thu('xyz'), await A.goi('POST', IN + '/thu', { ve: veNv, body: {} })];
    k('G7 loại lạ / thiếu loại → 400 LOAI_TO_SAI', sai.every((r) => r.status === 400 && r.j.code === 'LOAI_TO_SAI'), sai.map(moTa).join(' | '));
  });

  // ═══ L · lỗi máy ═══
  muc('[L] Máy in lỗi: báo lỗi như lệnh thường, KHÔNG tự in lại (luật 5)');
  await doan('L', async () => {
    await donThu();
    await thu('bill');
    const n = (await nhan()).j.lenh;
    await xong(n?.id, false, 'het_giay');
    const l1 = (await hangThu()).find((l) => l.id === n?.id);
    await new Promise((r) => setTimeout(r, 600));
    const n2 = await nhan();
    const dem = (await hangThu()).length;
    k('L1 trạm báo hết giấy → lệnh thử "loi" mã het_giay; trạm hỏi tiếp KHÔNG nhận lại; không tự thêm lệnh', l1?.trang_thai === 'loi' && l1?.ma_loi === 'het_giay' && n2.j.lenh === null && (await hangThu()).length === dem, JSON.stringify(l1));
    const ir = await A.goi('POST', `${IN}/lenh/${n?.id}/in-lai`, { ve: veNv });
    const rows = await hangThu();
    const hang = await A.q('SELECT * FROM pos_lenh_in WHERE order_id <> 0 OR in_lai = 1');
    k('L2 bấm "In lại" trên lệnh thử lỗi → thêm LỆNH THỬ mới (nguon thu, order 0, không in_lai); không sinh lệnh đơn thật nào', ir.status === 200 && rows.length === dem + 1 && rows.at(-1).nguon === 'thu' && Number(rows.at(-1).in_lai) === 0
      && hang.every((l) => l.nguon !== 'thu') && Number(rows.at(-1).order_id) === 0, `${moTa(ir)} ${hang.length}`);
    const ngay = await A.goi('POST', `${IN}/lenh/${n?.id}/in-lai`, { ve: veNv });
    k('L3 bấm In lại lần hai trên lệnh lỗi đó → 409 (không nhân đôi)', ngay.status === 409, moTa(ngay));
  });

  // ═══ Q · quyền ═══
  muc('[Q] Quyền: cùng cổng với màn Trạm in (đăng nhập quầy) — vé trạm / không vé không mở được');
  await doan('Q', async () => {
    await donThu();
    const kq = [];
    kq.push(await A.goi('POST', IN + '/thu', { body: { loai: 'bill' } }));
    kq.push(await A.goi('POST', IN + '/thu', { headers: { Authorization: 'Tram ' + KHOA }, body: { loai: 'bill' } }));
    k('Q1 không vé → 401; khoá trạm → 401 (khoá trạm chỉ mở /may/nhan, /may/xong)', kq.every((r) => r.status === 401), kq.map(moTa).join(' | '));
    const vai = [];
    for (const [ve, loai] of [[veNv, 'bill'], [veQly, 'tem'], [A.vePos, 'pha_che']]) vai.push(await thu(loai, ve));
    k('Q2 nhân viên · quản lý · chủ quán (ai mở được màn Trạm in) → đều 200', vai.every((r) => r.status === 200), vai.map(moTa).join(' | '));
  });

  // ═══ K · K5: đường đơn thật y cũ ═══
  muc('[K] K5 — lệnh đơn thật vẫn chạy như cũ');
  await doan('K', async () => {
    await donThu();
    const o = await taoDon(2);
    await thu('tem');
    const g = await guiIn({ order_id: o, loai: ['bill', 'tem', 'pha_che'], so_lien: 2 });
    k('K1 POST /lenh đơn thật: bill 2 liên + tem + phiếu pha chế → 200, 3 lệnh', g.status === 200 && g.j.ids?.length === 3, moTa(g));
    const thuTu = [];
    for (let i = 0; i < 4; i++) { const l = (await nhan()).j.lenh; if (l) { thuTu.push(l.du_lieu?.thu ? 'thu' : 'that'); await xong(l.id, true); } }
    k('K2 thứ tự nhận: lệnh thử (vào hàng TRƯỚC) luôn nhận SAU 3 lệnh đơn thật — thử không chen khách', thuTu.join() === 'that,that,that,thu', thuTu.join());
    await thu('bill');
    const l1 = (await nhan()).j.lenh;
    await xong(l1?.id, true);   // đã có lệnh thử "da_in" — lệnh thử sau KHÔNG được coi là "đơn đang in dở" để nhảy lên trước đơn thật
    await thu('bill');
    const o2 = await taoDon(1);
    await guiIn({ order_id: o2, loai: ['tem'] });
    const n3 = (await nhan()).j.lenh;
    k('K3 thử bill xong rồi thử tiếp + có tem đơn thật chờ → trạm nhận tem đơn thật trước', n3?.du_lieu?.thu !== true && n3?.loai === 'tem', JSON.stringify(n3 && { loai: n3.loai, thu: n3.du_lieu?.thu }));
    await xong(n3?.id, true);
    const il = await A.goi('POST', `${IN}/lenh/${(await A.q('SELECT id FROM pos_lenh_in WHERE order_id = ? ORDER BY id LIMIT 1', [o]))[0].id}/in-lai`, { ve: veNv });
    const lai = await A.q('SELECT * FROM pos_lenh_in WHERE order_id = ? AND in_lai = 1', [o]);
    k('K4 "In lại" lệnh đơn thật → vẫn tạo lệnh in_lai = 1, nguon quay (lan 2)', il.status === 200 && lai.length === 1 && lai[0].nguon === 'quay' && Number(lai[0].lan) === 2, `${moTa(il)} ${lai.length}`);
    await A.q("INSERT INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, tao_luc, tao_boi) VALUES (999999, 'bill', 0, 1, 1, 0, 'quay', ?, 'x')", [giayTruoc(0)]);
    await thu('pha_che');
    await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    const mo = await A.q('SELECT trang_thai, ma_loi FROM pos_lenh_in WHERE order_id = 999999');
    const cho = (await hangThu()).filter((l) => l.loai === 'pha_che' && l.trang_thai === 'cho').length;
    // tạm dừng đơn App: lệnh thử KHÔNG bị giữ như lệnh App; lệnh App vẫn chờ
    await A.q("UPDATE pos_lenh_in SET trang_thai = 'da_in' WHERE trang_thai IN ('cho', 'dang_in', 'loi')");
    await A.goi('POST', IN + '/tam-dung-app', { ve: veNv, body: { tam_dung: true } });
    const oApp = await taoDon(1);
    await A.q("INSERT INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, tao_luc, tao_boi) VALUES (?, 'tem', 0, 1, 1, 0, 'app', ?, 'Đơn App')", [oApp, giayTruoc(0)]);
    await thu('bill');
    const nApp = (await nhan()).j.lenh;
    const lenhApp = (await A.q('SELECT trang_thai FROM pos_lenh_in WHERE order_id = ?', [oApp]))[0];
    await xong(nApp?.id, true);
    await A.goi('POST', IN + '/tam-dung-app', { ve: veNv, body: { tam_dung: false } });
    const nApp2 = (await nhan()).j.lenh;
    k('K6 đang tạm dừng đơn App: lệnh thử vẫn được nhận, lệnh App vẫn CHỜ; bỏ tạm dừng → lệnh App được nhận', nApp?.du_lieu?.thu === true && lenhApp?.trang_thai === 'cho' && nApp2?.loai === 'tem' && nApp2?.du_lieu?.thu !== true, JSON.stringify([nApp?.loai, lenhApp, nApp2?.loai]));
    await xong(nApp2?.id, true);
    // In lại trên lệnh thử đã in khi đã có lệnh thử CHỜ cùng loại → 409 như nút In thử (không báo 200 mà không có lệnh)
    await thu('tem');
    const t7 = (await nhan()).j.lenh;
    await xong(t7?.id, true);
    await thu('tem');
    const truocIn = (await hangThu()).length;
    const il7 = await A.goi('POST', `${IN}/lenh/${t7?.id}/in-lai`, { ve: veNv });
    k('K7 In lại một lệnh thử đã in khi lệnh thử cùng loại đang chờ → 409 DANG_CHO_IN_THU, không thêm lệnh', il7.status === 409 && il7.j.code === 'DANG_CHO_IN_THU' && (await hangThu()).length === truocIn, moTa(il7));
    k('K5 lệnh của đơn ĐÃ XOÁ vẫn bị bỏ (DON_DA_XOA); lệnh thử (không có đơn) KHÔNG bị bỏ oan', mo[0]?.trang_thai === 'bo' && mo[0]?.ma_loi === 'DON_DA_XOA' && cho === 1, `${JSON.stringify(mo)} cho=${cho}`);
  });

  // ═══ C · phần quầy (tĩnh) ═══
  muc('[C] Phần quầy: nút In thử ở màn Trạm in, chữ IN THỬ ở trang vẽ, In thử A5 / A4 phiếu kho');
  await doan('C', async () => {
    const tram = doc('client', 'src', 'pages', 'TramIn', 'index.jsx');
    const ve = doc('client', 'src', 'pages', 'TramIn', 'VeTrang.jsx');
    const api = doc('client', 'src', 'utils', 'api.js');
    const xem = doc('client', 'src', 'pages', 'Kho', 'XemPhieu.jsx');
    const cd = doc('client', 'src', 'pages', 'CaiDat', 'InPhieu.jsx');
    const inp = doc('client', 'src', 'utils', 'inPhieu.js');
    k('C1 api.js: inTramApi.thu gọi POST /in/thu', /inTramApi\s*=\s*\{[\s\S]*?\bthu:\s*\(\w+\)\s*=>\s*api\.post\('\/in\/thu'/.test(api));
    k('C2 màn Trạm in: khối "In thử" lặp đúng danh sách TEN_LOAI (không viết cứng ba loại ở hai nơi) và gọi inTramApi.thu', /Object\.(keys|entries)\(TEN_LOAI\)\.map\([\s\S]{0,400}inTramApi\.thu\(/.test(tram) && /In thử/.test(tram));
    k('C3 màn Trạm in: lệnh thử hiện "In thử" thay mã đơn; không mời "In bằng máy này" cho lệnh thử (đơn 0 không có)', /nguon === 'thu'[^\n]{0,80}In thử/.test(tram) && /nguon !== 'thu'/.test(tram), '');
    k('C4 trang vẽ: lệnh thử (du_lieu.thu) → chữ IN THỬ cho bill (khung đầu mỗi liên), tem (dòng đầu `dau`), phiếu pha chế (dòng mã tờ `ma`)',
      /d\.thu === true/.test(ve) && ve.includes(`const CHU_IN_THU = '${CHU}'`) && /class="lien">\$\{khung\}/.test(ve) && /\.dau = CHU_IN_THU/.test(ve) && /\.ma = CHU_IN_THU/.test(ve));
    k('C5 XemPhieu có prop `mau`: không gọi POST /kho/phieu/:id/in (không đếm lần in) khi in mẫu; nạp CSS in của phiếu kho', /\bmau\b/.test(xem) && /onClick=\{\(\) => \(mau \? setKho\(k\) : inRa\(k\)\)\}/.test(xem) && /import '\.\/inPhieuKho\.css'/.test(xem)
      && !/NutLui|ThanhLui/.test(xem));   // KHO-GON-3: mũi tên ở đầu màn Kho, phiếu mẫu không có nút lùi nào
    k('C6 Cài đặt › In phiếu: hai nút "In thử A5" / "In thử A4", vẽ bằng XemPhieu (không chép khuôn) với PHIEU_MAU', /<XemPhieu [^>]*\bmau=\{PHIEU_MAU\}/.test(cd) && /NHAN_NUT_THU = \{ a5: 'In thử A5', a4: 'In thử A4' \}/.test(xem));
    const P = await import(pathToFileURL(path.join(CS, 'utils', 'inPhieu.js')).href);
    const m = P.PHIEU_MAU;
    k('C7 PHIEU_MAU: đúng dạng phiếu kho (phieu / tong / theo_mon), tên có chữ IN THỬ, đã duyệt (để hiện nút in), loại PX', !!m && /IN THỬ/.test(m.phieu?.so_phieu || '') && m.phieu?.trang_thai === 'da_duyet' && m.phieu?.loai === 'PX'
      && Array.isArray(m.tong) && m.tong.length > 0 && Array.isArray(m.theo_mon) && m.theo_mon.length > 0 && !('id' in m.phieu && m.phieu.id > 0), JSON.stringify(m)?.slice(0, 160));
    // chủ quán 07.12: "In bằng máy này" là đường xử lý KHẨN CẤP → xanh lá, lấy từ biến màu thành công của index.css (không mã màu cứng)
    const nutMay = tram.split('\n').filter((d) => />In bằng máy này<\/button>/.test(d));
    k('C10 nút "In bằng máy này" (đúng một nút) tô bằng biến màu thành công var(--success) có sẵn trong index.css, KHÔNG mã màu cứng',
      nutMay.length === 1 && /background: 'var\(--success\)'/.test(nutMay[0]) && !/#[0-9a-fA-F]{3,8}\b/.test(nutMay[0]) && /--success:\s*#/.test(doc('client', 'src', 'index.css')), nutMay.map((d) => d.trim().slice(0, 120)).join(' | '));
    const maLoi = [...doc('server', 'utils', 'hangDoiIn.js').matchAll(/ma_loi = '([A-Z_]+)'/g)].map((x) => x[1]);
    k('C9 MỌI mã lỗi hàng đợi gán trong hangDoiIn.js (MAT_KET_NOI, DON_DA_XOA, THU_QUA_HAN…) có nhãn tiếng Việt ở TEN_LOI của màn Trạm in', maLoi.length >= 3 && maLoi.every((m) => new RegExp(`\\b${m}:`).test(tram)), maLoi.join());
    k('C8 không thêm fetch trần ở các file IN-THU-1 đụng tới', ![tram, ve, xem, cd, inp].some((s) => /\bfetch\(/.test(s)));
  });

  // ═══ V · vẽ thật ═══
  muc('[V] Trang vẽ thật (Chromium): tờ thử có chữ IN THỬ ở ĐẦU tờ; tờ đơn thật KHÔNG có');
  await doan('V', async () => {
    let pw = null;
    try { pw = nm('playwright'); } catch { /* không có */ }
    const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
    let trinhDuyet = null;
    try { trinhDuyet = pw ? await pw.chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--no-sandbox'] }) : null; } catch { /* không mở được */ }
    if (!trinhDuyet) { chuaKiem++; console.log('  ⚠ CHƯA KIỂM: không có Chromium — bỏ qua phần vẽ thật (không đếm là đạt)'); return; }
    try {
      const trang = await trinhDuyet.newPage();
      await trang.goto(`http://127.0.0.1:${A.cong}/tram-in/ve`);
      await trang.waitForFunction(() => window.veTrang, null, { timeout: 15000 });
      const ve = (lenh) => trang.evaluate(async (l) => {
        const v = await window.veTrang.ve(l);
        const f = document.querySelector('iframe.ve');
        const to = Array.from(f.contentDocument.querySelectorAll(l.loai === 'bill' ? '.lien' : '.trang')).map((e) => e.innerText);
        return { so: v.length, to };
      }, lenh);
      await A.q("UPDATE pos_lenh_in SET trang_thai = 'da_in' WHERE trang_thai IN ('cho', 'dang_in', 'loi')");   // dọn lệnh còn sót của các mục trên
      const o = await taoDon(1);
      for (const loai of LOAI) {
        await guiIn({ order_id: o, loai: [loai] });
        const that = (await nhan()).j.lenh;
        const rThat = await ve(that);
        await xong(that.id, true);
        await thu(loai);
        const t = (await nhan()).j.lenh;
        if (!t) { k(`V ${loai}: không có lệnh thử để vẽ`, false); continue; }
        const r = await ve(t);
        await xong(t.id, true);
        k(`V ${loai}: MỌI tờ thử có "${CHU}" TRONG vùng tờ, ở 200 ký tự đầu; tờ đơn thật không có chữ IN THỬ`, r.so >= 1 && r.to.length === r.so && r.to.every((x) => x.replace(/\s+/g, ' ').slice(0, 200).includes(CHU))
          && rThat.to.length >= 1 && rThat.to.every((x) => !/IN THỬ/.test(x)), JSON.stringify([r.so, r.to.map((x) => x.slice(0, 60)), rThat.to.length]));
      }
      // A4: Kho › Cài đặt › In phiếu — "In thử A5 / A4" mở hộp in với phiếu mẫu, KHÔNG gọi POST /kho/phieu/:id/in (không đếm lần in)
      const ngc = await trinhDuyet.newContext();
      await ngc.addInitScript((t) => { localStorage.setItem('pos_token', t); window.__inSo = 0; window.print = () => { window.__inSo++; }; }, A.vePos);
      const m = await ngc.newPage();
      const loiTrang = [];
      const goiIn = [];
      m.on('pageerror', (e) => loiTrang.push(String(e).slice(0, 120)));
      m.on('request', (r) => { if (/\/kho\/phieu\/[^/]+\/in$/.test(r.url())) goiIn.push(r.method()); });
      await m.goto(`http://127.0.0.1:${A.cong}/settings?the=inPhieu`);
      await m.waitForURL(/\/kho\?muc=inphieu/, { timeout: 8000 }).catch(() => {});   // KHO-GON-3: dấu trang cũ của Cài đặt → mục In phiếu kho
      await m.getByRole('button', { name: /In thử A5/ }).first().waitFor({ timeout: 8000 }).catch(() => {});
      const chu = (await m.innerText('body')).replace(/\s+/g, ' ');
      const nutA5 = m.getByRole('button', { name: /In thử A5/ }).first();
      const co = (await nutA5.count()) > 0 && (await m.getByRole('button', { name: /In thử A4/ }).count()) > 0;
      if (co) { await nutA5.click(); await m.waitForTimeout(800); }
      const daIn = await m.evaluate(() => window.__inSo);
      k('V4 Kho › In phiếu kho (mở bằng dấu trang cũ): có "In thử A5" + "In thử A4" và chữ IN THỬ của phiếu mẫu; bấm A5 → hộp in mở đúng 1 lần; KHÔNG gọi POST /in; trang không lỗi',
        co && /IN THỬ — KHÔNG PHẢI PHIẾU/.test(chu) && daIn === 1 && goiIn.length === 0 && loiTrang.length === 0, `${co} ${daIn} ${goiIn} ${loiTrang} | ${chu.slice(0, 200)}`);
    } finally { await trinhDuyet.close(); }
  });
}

main().catch((e) => { k('bài sập', false, e.stack); }).finally(() => {
  console.log(`\n${dat} đạt · ${hong} hỏng${chuaKiem ? ` · ${chuaKiem} CHƯA KIỂM` : ''}`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
});
