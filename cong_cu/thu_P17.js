#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ P17 — trạm in: hàng đợi in ở POS (/api/pos/in), khoá trạm, thứ tự, lỗi không tự in lại, in lại LẦN n, trạm tắt, in bằng máy này,
 *  tạm dừng đơn App, chế độ 2 / 3 máy, sao lưu, nối giao diện. (Phần trạm chạy trên Windows: tram_in/thu_tram.js.)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_P17.js [--goc <thư mục có server/ + client/src/ (bản sao đột biến)>]
 *  Mở máy chủ THẬT (server/index.js) trên kho TẠM. Đơn dựng thẳng bằng SQL (bài này thử hàng đợi in, không thử đường tạo đơn).
 *  Số mong đợi viết TAY.
 * ═══════════════════════════════════════════════════════════════════════════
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_p17_'));
process.env.JWT_SECRET = 'thu_p17_' + crypto.randomBytes(8).toString('hex');
const nm = (m) => require(path.join(GOC, 'node_modules', m));
const jwt = nm('jsonwebtoken');
const bcrypt = nm('bcryptjs');
const { createClient } = nm('@libsql/client');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doan = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten} — sập`, false, e.stack ? e.stack.split('\n').slice(0, 2).join(' ') : e); } };
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const moTa = (r) => `HTTP ${r?.status}${r?.j?.code ? ' · ' + r.j.code : ''}${r?.j?.error ? ' · ' + r.j.error : ''}`;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

function goiTho(cong, method, duong, { headers = {}, body } = {}) {
  return new Promise((ok, loi) => {
    const buf = body === undefined ? null : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    const h = { ...headers };
    if (buf) { h['Content-Length'] = buf.length; h['Content-Type'] = 'application/json'; }
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers: h }, (res) => {
      const ph = [];
      res.on('data', (d) => ph.push(d));
      res.on('end', () => {
        const b = Buffer.concat(ph).toString('utf8');
        let j = null; try { j = JSON.parse(b); } catch { /* không phải JSON */ }
        ok({ status: res.statusCode, h: res.headers, b, j: j && typeof j === 'object' ? j : {} });
      });
    });
    yc.on('error', loi);
    if (buf) yc.write(buf);
    yc.end();
  });
}
const congTrong = () => new Promise((ok, loi) => {
  const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); });
  s.on('error', loi);
});

async function moMay() {
  const cong = await congTrong();
  const fileKho = path.join(THU_MUC, 'kho.db');
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(cong), JWT_SECRET: process.env.JWT_SECRET,
    TURSO_DATABASE_URL: 'file:' + fileKho, NODE_ENV: 'production' };
  const con = spawn(process.execPath, [path.join(SV, 'index.js')], { cwd: THU_MUC, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  con.stdout.on('data', (d) => { log = (log + d).slice(-300000); });
  con.stderr.on('data', (d) => { log = (log + d).slice(-300000); });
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
  const ipMoi = () => `10.17.${Math.floor(++ipDem / 200)}.${ipDem % 200 + 1}`;
  const goi = (method, duong, { ve, body, ip = ipMoi(), headers = {} } = {}) => goiTho(cong, method, duong, {
    body, headers: { ...headers, 'cf-connecting-ip': ip, ...(ve ? { Authorization: 'Bearer ' + ve } : {}) } });
  const ownerId = Number((await q("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1"))[0].id);
  const vePos = jwt.sign({ userId: ownerId }, process.env.JWT_SECRET, { expiresIn: '1h' });
  return { cong, q, goi, ipMoi, vePos, log: () => log };
}

const IN = '/api/pos/in';
let soMa = 0;

async function main() {
  const A = await moMay();
  const PIN = '4821';
  await A.q("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'admin', '2026-11-14T08:00:00')", [bcrypt.hashSync(PIN, 4)]);
  const taoNv = async (ten, role) => {
    const r = await A.goi('POST', '/api/pos/users', { ve: A.vePos, body: { username: ten, password: 'matkhau1', display_name: 'NV ' + ten, role } });
    return jwt.sign({ userId: r.j.user?.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  };
  const veQly = await taoNv('qly_p17', 'manager');
  const veNv = await taoNv('nv_p17', 'staff');
  const gioNay = () => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 19);   // giờ VN, cùng dạng getNow
  const truPhut = (p) => new Date(Date.now() + 7 * 3600000 - p * 60000).toISOString().slice(0, 19);
  /** Đơn quầy dựng thẳng: n ly món EP-CAM (+ món nhóm 'tea'). Trả id. */
  const taoDon = async ({ ly = 2, status = 'completed' } = {}) => {
    const code = `ORD-20261203-${String(++soMa).padStart(3, '0')}`;
    await A.q(`INSERT INTO pos_orders (code, customer_name, subtotal, total, payment_method, cash_amount, status, payment_status, created_at, created_by)
      VALUES (?, 'Khách lẻ', ?, ?, 'cash', ?, ?, 'paid', ?, 'thu_ngan')`, [code, 30000 * ly, 30000 * ly, 30000 * ly, status, gioNay()]);
    const id = Number((await A.q('SELECT id FROM pos_orders WHERE code = ?', [code]))[0].id);
    await A.q(`INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, notes)
      VALUES (?, 1, 'EP-CAM', 'Nước ép cam', ?, 30000, ?, 'Ít đường')`, [id, ly, 30000 * ly]);
    return id;
  };
  /** Đơn App: đơn + phiên + pos_don_app. trangThaiPhien 'da_thu' = đã trả. */
  const taoDonApp = async ({ trangThaiPhien = 'da_thu', lucChot = gioNay(), status = 'completed' } = {}) => {
    const id = await taoDon({ ly: 1, status });
    const ph = await A.q(`INSERT INTO pos_phien_thanh_toan (than, tong, con_lai, cach, trang_thai, het_han, order_id, nguoi_tao, tao_luc, luc_chot)
      VALUES ('{}', 30000, 30000, 'payos', ?, ?, ?, 'app', ?, ?) RETURNING id`, [trangThaiPhien, gioNay(), id, gioNay(), lucChot]);
    await A.q(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, xong, tao_luc) VALUES (?, '0912000111', ?, 'b', '{}', ?, 1, ?)`,
      ['A' + crypto.randomBytes(4).toString('hex'), crypto.randomBytes(6).toString('hex'), ph[0].id, gioNay()]);
    return id;
  };
  const lenhCua = (orderId) => A.q('SELECT * FROM pos_lenh_in WHERE order_id = ? ORDER BY id', [orderId]).catch(() => []);
  const guiIn = (body, ve = veNv) => A.goi('POST', IN + '/lenh', { ve, body });

  // ═══ A · khoá trạm ═══
  muc('[A] Khoá trạm (A1): chỉ chủ quán tạo / thu hồi, chỉ giữ băm, khoá trạm chỉ mở cửa trạm');
  let KHOA = '';
  const nhan = (may, { khoa = KHOA, ip } = {}) => A.goi('POST', IN + '/may/nhan', { headers: { Authorization: 'Tram ' + khoa }, body: { may }, ...(ip ? { ip } : {}) });
  const xong = (id, ok, maLoi) => A.goi('POST', `${IN}/may/xong/${id}`, { headers: { Authorization: 'Tram ' + KHOA }, body: { ok, ma_loi: maLoi } });
  const SAN = { bill: 'san_sang', tem: 'san_sang', pc: 'san_sang' };
  await doan('A', async () => {
    const dTruoc = await taoDon();
    const r0 = await guiIn({ order_id: dTruoc, loai: ['bill'], so_lien: 2 });
    k('A0 chưa bật trạm: POST /lenh → 409 TRAM_CHUA_BAT (quầy in qua trình duyệt như cũ — K5)', r0.status === 409 && r0.j.code === 'TRAM_CHUA_BAT', moTa(r0));
    const t0 = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('A0b chưa bật trạm: /tom-tat → bat = false (quầy không hiện thanh, không đổi đường in)', t0.status === 200 && t0.j.bat === false, moTa(t0));
    const r1 = await A.goi('POST', IN + '/tram/khoa', { ve: veQly, body: { pin: PIN } });
    k('A1 quản lý (không phải chủ quán) tạo khoá trạm → 403 CHI_CHU_QUAN', r1.status === 403 && r1.j.code === 'CHI_CHU_QUAN', moTa(r1));
    const r2 = await A.goi('POST', IN + '/tram/khoa', { ve: A.vePos, body: { pin: '0000' } });
    const dong2 = await A.q('SELECT ma_bam FROM pos_tram_in WHERE id = 1').catch(() => []);
    k('A2 chủ quán sai PIN → từ chối, KHÔNG có khoá', r2.status !== 200 && r2.j.code === 'PIN_CHU_QUAN_SAI' && !dong2[0]?.ma_bam, moTa(r2));
    const r3 = await A.goi('POST', IN + '/tram/khoa', { ve: A.vePos, body: { pin: PIN } });
    KHOA = String(r3.j.khoa || '');
    const dong3 = (await A.q('SELECT * FROM pos_tram_in WHERE id = 1').catch(() => []))[0] || {};
    k('A3 chủ quán đúng PIN → khoá "tram_" + 43 ký tự (32 byte), kho chỉ giữ SHA-256, không giữ khoá trần', r3.status === 200 && /^tram_[A-Za-z0-9_-]{43}$/.test(KHOA)
      && dong3.ma_bam === sha(KHOA) && !JSON.stringify(dong3).includes(KHOA), moTa(r3));
    const g = await A.goi('GET', IN + '/tram', { ve: A.vePos });
    k('A3b GET /tram (chủ quán) có co_khoa, KHÔNG trả băm / khoá', g.status === 200 && g.j.data?.co_khoa === true && !/ma_bam/.test(g.b) && !g.b.includes(KHOA), moTa(g));
    const g2 = await A.goi('GET', IN + '/tram', { ve: veQly });
    k('A3c GET /tram — quản lý → 403', g2.status === 403, moTa(g2));
    const n0 = await A.goi('POST', IN + '/may/nhan', { body: { may: SAN } });
    const n1 = await nhan(SAN, { khoa: 'tram_' + 'x'.repeat(43) });
    const n2 = await A.goi('POST', IN + '/may/nhan', { ve: A.vePos, body: { may: SAN } });
    const n3 = await A.goi('POST', IN + '/may/nhan', { headers: { Authorization: 'Tram ' + A.vePos }, body: { may: SAN } });
    k('A4 cửa trạm: không khoá / khoá sai / vé chủ quán (Bearer) / vé chủ quán dạng "Tram <vé>" → đều 401 KHOA_TRAM_SAI',
      [n0, n1, n2, n3].every((r) => r.status === 401 && r.j.code === 'KHOA_TRAM_SAI'), [n0, n1, n2, n3].map(moTa).join(' | '));
    const n4 = await nhan(SAN);
    k('A5 khoá đúng → 200, có cau_hinh (nhịp báo ≤ 15 s — A3)', n4.status === 200 && Number(n4.j.cau_hinh?.nhip_giay) > 0 && Number(n4.j.cau_hinh?.nhip_giay) <= 15, moTa(n4));
    const cuaKhac = [['GET', IN + '/tom-tat'], ['GET', IN + '/lenh'], ['POST', IN + '/lenh'], ['GET', '/api/pos/orders/' + dTruoc], ['GET', '/api/pos/hoa-don/' + dTruoc],
      ['GET', '/api/pos/customers'], ['GET', '/api/pos/settings'], ['GET', IN + '/tram']];
    const kq = [];
    for (const [m, d] of cuaKhac) for (const h of ['Bearer ' + KHOA, 'Tram ' + KHOA]) kq.push([d, h.split(' ')[0], (await A.goi(m, d, { headers: { Authorization: h }, body: m === 'POST' ? {} : undefined })).status]);
    k('A6 khoá trạm KHÔNG mở cửa nào khác (tom-tat, lenh, đơn, hoá đơn, khách, cài đặt, cấu hình trạm) → 401', kq.every((x) => x[2] === 401), JSON.stringify(kq.filter((x) => x[2] !== 401)));
    const ipSai = '10.200.0.9';
    for (let i = 0; i < 10; i++) await nhan(SAN, { khoa: 'tram_sai' + i, ip: ipSai });
    const c1 = await nhan(SAN, { ip: ipSai });
    const c2 = await nhan(SAN, { ip: '10.200.0.10' });
    k('A7 10 lần sai cùng IP → lần 11 (khoá đúng) 429 QUA_NHIEU_LAN; IP khác vẫn 200 (chỉ đếm lần SAI)', c1.status === 429 && c1.j.code === 'QUA_NHIEU_LAN' && c2.status === 200, `${moTa(c1)} | ${moTa(c2)}`);
    let okLienTuc = true;
    for (let i = 0; i < 15; i++) if ((await nhan(SAN, { ip: '10.200.0.11' })).status !== 200) okLienTuc = false;
    k('A7b trạm hỏi 15 lần liền cùng IP bằng khoá đúng → luôn 200 (không chặn oan trạm thật — K5)', okLienTuc);
  });

  // ═══ B · hàng đợi ═══
  muc('[B] Hàng đợi in (B1–B5, B4b)');
  await doan('B', async () => {
    const pc = await A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: 2, ip: { bill: '192.168.1.87', tem: '192.168.1.88' } } });
    const pcSai = await A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: 2, ip: { bill: '192.168.1' } } });
    const pcCd = await A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: 4, ip: {} } });
    const pcQl = await A.goi('PUT', IN + '/tram', { ve: veQly, body: { che_do: 2, ip: {} } });
    k('B0 chủ quán lưu chế độ 2 máy + địa chỉ máy; địa chỉ sai dạng → 400 IP_SAI; chế độ 4 → 400 CHE_DO_SAI; quản lý → 403',
      pc.status === 200 && pcSai.status === 400 && pcSai.j.code === 'IP_SAI' && pcCd.j.code === 'CHE_DO_SAI' && pcQl.status === 403, [pc, pcSai, pcCd, pcQl].map(moTa).join(' | '));
    const nc = await nhan({});
    k('B0b trạm nhận cấu hình: che_do 2, ip bill / tem đúng như chủ quán lưu', nc.j.cau_hinh?.che_do === 2 && nc.j.cau_hinh?.ip?.bill === '192.168.1.87' && nc.j.cau_hinh?.ip?.tem === '192.168.1.88', JSON.stringify(nc.j.cau_hinh));

    // App trả TRƯỚC lúc bật trạm / chưa trả / đã huỷ → không vào hàng
    const appCu = await taoDonApp({ lucChot: '2026-01-01T08:00:00' });
    const appChuaTra = await taoDonApp({ trangThaiPhien: 'cho' });
    const appHuy = await taoDonApp({ status: 'cancelled' });

    // Kiểm hợp lệ lúc quầy gửi
    const o1 = await taoDon({ ly: 3 });
    const sai = [
      await guiIn({ order_id: o1, loai: ['pha_che'] }), await guiIn({ order_id: o1, loai: ['xyz'] }), await guiIn({ order_id: o1, loai: [] }),
      await guiIn({ order_id: o1, loai: ['bill'], so_lien: 4 }), await guiIn({ order_id: o1, loai: ['tem'], tem: [4] }), await guiIn({ order_id: 999999, loai: ['bill'] }),
    ];
    k('B1 kiểm hợp lệ: phiếu pha chế ở chế độ 2 máy → 200 (ra máy bill, TRAM-2MAY-1); loại lạ / rỗng → 400 LOAI_TO_SAI; 4 liên → 400 SO_LIEN_SAI; tem ly 4 của đơn 3 ly → 400 TEM_SAI; đơn không có → 404',
      sai[0].status === 200 && sai[1].j.code === 'LOAI_TO_SAI' && sai[2].j.code === 'LOAI_TO_SAI' && sai[3].j.code === 'SO_LIEN_SAI'
      && sai[4].j.code === 'TEM_SAI' && sai[5].status === 404 && (await lenhCua(o1)).map((l) => l.loai).join() === 'pha_che', sai.map(moTa).join(' | '));
    await A.q('DELETE FROM pos_lenh_in WHERE order_id = ?', [o1]);   // chỉ để các ca sau (đếm lệnh của o1) giữ nguyên

    // Thứ tự: o1 bill (L1), o2 tem (L2), o1 tem (L3)
    const r1 = await guiIn({ order_id: o1, loai: ['bill'], so_lien: 2 });
    const o2 = await taoDon({ ly: 1 });
    await guiIn({ order_id: o2, loai: ['tem'] });
    await guiIn({ order_id: o1, loai: ['tem'] });
    const l1 = await lenhCua(o1);
    k('B2 quầy gửi bill 2 liên + tem → 2 lệnh: bill so_lien 2, tem cả đơn (to_so 0), lần 1, chưa phải in lại, người tạo = nhân viên',
      r1.status === 200 && l1.length === 2 && l1[0].loai === 'bill' && Number(l1[0].so_lien) === 2 && l1[1].loai === 'tem' && Number(l1[1].to_so) === 0
      && l1.every((l) => Number(l.lan) === 1 && Number(l.in_lai) === 0 && l.trang_thai === 'cho' && l.tao_boi === 'NV nv_p17' && l.nguon === 'quay'), JSON.stringify(l1));
    const b1 = await nhan({ bill: 'san_sang' });
    k('B3 trạm nhận (chỉ máy bill sẵn sàng) → lệnh bill của o1; du_lieu chỉ là đơn o1 (đơn, món, hoá đơn, cài đặt in, nhóm món)',
      b1.j.lenh?.id === Number(l1[0].id) && b1.j.lenh.may === 'bill' && b1.j.lenh.so_lien === 2 && b1.j.lenh.du_lieu?.order?.id === o1
      && b1.j.lenh.du_lieu.order.items?.length === 1 && b1.j.lenh.du_lieu.hoa_don?.don?.id === o1 && typeof b1.j.lenh.du_lieu.settings === 'object', JSON.stringify(b1.j).slice(0, 300));
    const appMoi = await taoDonApp();
    const xb = await xong(b1.j.lenh.id, true);
    const log1 = await A.q('SELECT * FROM pos_invoice_logs WHERE order_id = ?', [o1]);
    const don1 = (await A.q('SELECT invoice_number FROM pos_orders WHERE id = ?', [o1]))[0];
    const yr = gioNay().slice(0, 4);
    k('B4 bill 2 liên in xong → ĐÚNG MỘT dòng nhật ký hoá đơn (như in trình duyệt), số 00001/<năm>, gắn vào đơn, người in = người tạo lệnh',
      xb.status === 200 && log1.length === 1 && log1[0].invoice_number === `00001/${yr}` && don1.invoice_number === `00001/${yr}` && log1[0].printed_by_name === 'NV nv_p17', JSON.stringify(log1));
    const so = await A.goi('GET', '/api/pos/settings/invoice/next-number', { ve: veNv });
    const hd = await A.goi('GET', '/api/pos/hoa-don/' + o1, { ve: veNv });
    k('B4b số hoá đơn kế tiếp = 00002 (không nhảy cóc); hoá đơn của đơn có so_lan_in = 1', so.j.data?.invoiceNumber === `00002/${yr}` && hd.j.hoa_don?.so_lan_in === 1, `${so.j.data?.invoiceNumber} · ${hd.j.hoa_don?.so_lan_in}`);
    const x2 = await xong(b1.j.lenh.id, true);
    k('B4c báo xong lần hai cùng lệnh → 409 LENH_KHONG_DANG_IN, không thêm nhật ký', x2.status === 409 && x2.j.code === 'LENH_KHONG_DANG_IN'
      && (await A.q('SELECT COUNT(*) AS n FROM pos_invoice_logs WHERE order_id = ?', [o1]))[0].n === 1, moTa(x2));
    const t1 = await nhan({ tem: 'san_sang' });
    const l2 = await lenhCua(o2);
    k('B5 thứ tự: đơn ĐANG IN DỞ (o1 tem) trước đơn quầy cũ hơn (o2 tem)', t1.j.lenh?.id === Number(l1[1].id), `nhận ${t1.j.lenh?.id}, mong ${l1[1].id}`);
    await xong(t1.j.lenh.id, true);
    const t2 = await nhan({ tem: 'san_sang' });
    k('B5b kế tiếp: đơn quầy o2 trước đơn App (App vào hàng trước nhưng nguồn App xếp sau)', t2.j.lenh?.id === Number(l2[0].id), `nhận ${t2.j.lenh?.id}`);
    await xong(t2.j.lenh.id, true);
    const la = await lenhCua(appMoi);
    k('B6 đơn App đã trả sau lúc bật trạm → tự vào hàng: bill (2 liên mặc định) + tem, nguồn app, người tạo "Đơn App"; chế độ 2 máy có thêm phiếu pha chế (ra máy bill, TRAM-2MAY-1)',
      la.length === 3 && la.map((l) => l.loai).join() === 'bill,tem,pha_che' && la.every((l) => l.nguon === 'app' && l.tao_boi === 'Đơn App') && Number(la[0].so_lien) === 2, JSON.stringify(la));
    k('B6b đơn App trả TRƯỚC lúc bật trạm / chưa trả / đã huỷ → không vào hàng',
      (await lenhCua(appCu)).length === 0 && (await lenhCua(appChuaTra)).length === 0 && (await lenhCua(appHuy)).length === 0);
    const o3 = await taoDon({ ly: 1 });
    await guiIn({ order_id: o3, loai: ['bill'] });
    const q1 = await nhan({ bill: 'san_sang' });
    k('B7 đơn quầy (vào hàng SAU) vẫn in trước đơn App đang chờ', q1.j.lenh?.id === Number((await lenhCua(o3))[0].id), `nhận ${q1.j.lenh?.id}`);
    await xong(q1.j.lenh.id, true);

    // Hai lượt hỏi cùng lúc
    const appMoi2 = await taoDonApp();
    await Promise.all([nhan({}), nhan({}), A.goi('GET', IN + '/tom-tat', { ve: veNv }), A.goi('GET', IN + '/tom-tat', { ve: veNv })]);
    k('B8 đơn App mới + 4 lượt hỏi / xem cùng lúc → vào hàng đúng một lần (3 lệnh: bill, tem, phiếu pha chế — 2 máy, TRAM-2MAY-1)', (await lenhCua(appMoi2)).length === 3, JSON.stringify(await lenhCua(appMoi2)));
    const dua = await Promise.all([nhan({ bill: 'san_sang' }), nhan({ bill: 'san_sang' }), nhan({ bill: 'san_sang' })]);
    const idDua = dua.map((r) => r.j.lenh?.id).filter(Boolean);
    k('B8b ba lượt nhận cùng lúc (máy bill: 2 bill + 2 phiếu pha chế đang chờ) → 3 lệnh khác nhau, không lệnh nào bị nhận hai lần', idDua.length === 3 && new Set(idDua).size === 3, JSON.stringify(dua.map((r) => r.j.lenh?.id ?? null)));

    // Lỗi → không tự in lại
    const xl = await xong(idDua[0], false, 'het_giay');
    const xlKhac = await xong(idDua[1], true);
    const sau = [await nhan(SAN), await nhan(SAN), await nhan(SAN)];
    const loiRow = (await A.q('SELECT * FROM pos_lenh_in WHERE id = ?', [idDua[0]]))[0];
    k('B9 trạm báo lỗi (hết giấy) → lệnh "loi" mã het_giay; các lần hỏi sau KHÔNG trả lại lệnh đó', xl.status === 200 && xlKhac.status === 200 && loiRow.trang_thai === 'loi'
      && loiRow.ma_loi === 'het_giay' && sau.every((r) => r.j.lenh?.id !== idDua[0]), JSON.stringify(loiRow));
    for (const r of sau) if (r.j.lenh) await xong(r.j.lenh.id, true);
    const ds = await A.goi('GET', IN + '/lenh', { ve: veNv });
    const tt = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B9b màn Trạm in GIỮ lệnh lỗi (GET /lenh có lệnh, trạng thái loi); tóm tắt so_loi = 1 (thanh đỏ)', ds.status === 200
      && ds.j.lenh?.some((l) => l.id === idDua[0] && l.trang_thai === 'loi' && l.so_bill) && tt.j.so_loi === 1, `${moTa(ds)} · so_loi ${tt.j.so_loi}`);
    const il = await A.goi('POST', `${IN}/lenh/${idDua[0]}/in-lai`, { ve: veNv });
    const il2 = await A.goi('POST', `${IN}/lenh/${idDua[0]}/in-lai`, { ve: veNv });
    const sauIl = await lenhCua(loiRow.order_id);
    const moi = sauIl.find((l) => l.loai === loiRow.loai && Number(l.lan) === Number(loiRow.lan) + 1);
    const cu10 = sauIl.find((l) => Number(l.id) === idDua[0]);
    const tt10 = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B10 nhân viên thường bấm "In lại" lệnh lỗi → lệnh cũ VẪN "loi" (ghi người bấm), lệnh mới cùng tờ lần + 1, in_lai = 1; bấm lần hai → 409 DA_XU_LY',
      il.status === 200 && il2.status === 409 && il2.j.code === 'DA_XU_LY' && cu10.trang_thai === 'loi' && cu10.xu_ly_boi === 'NV nv_p17'
      && moi && Number(moi.in_lai) === 1 && moi.trang_thai === 'cho' && Number(moi.to_so) === Number(loiRow.to_so), JSON.stringify(sauIl));
    k('B10a thanh ĐỎ GIỮ tới khi in lại xong (B2): tóm tắt so_loi = 1, so_loi_chua = 0 (đã có người bấm In lại — không kêu thêm)',
      tt10.j.so_loi === 1 && tt10.j.so_loi_chua === 0, JSON.stringify(tt10.j));
    // máy bill hết giấy → lệnh in lại nằm chờ: quầy phải THẤY (A3), không im lặng
    const hg = await nhan({ bill: 'het_giay', tem: 'san_sang' });
    const ttHg = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B10c máy bill báo hết giấy, còn lệnh bill chờ → trạm không nhận; tóm tắt may_chan = [{ may: bill, tt: het_giay, so: 1 }], so_loi vẫn 1',
      !hg.j.lenh && ttHg.j.so_loi === 1 && JSON.stringify(ttHg.j.may_chan) === JSON.stringify([{ may: 'bill', tt: 'het_giay', so: 1 }]), JSON.stringify(ttHg.j));
    const nMoi = await nhan(SAN);
    k('B10b trạm nhận lệnh in lại: in_lai = true, lan = 2 (số đếm lệnh của tờ — chữ "LẦN n" trên giấy theo số lần in bill, D13)', nMoi.j.lenh?.id === Number(moi?.id) && nMoi.j.lenh.in_lai === true && nMoi.j.lenh.lan === 2, JSON.stringify(nMoi.j.lenh || {}).slice(0, 200));
    // in lại cũng hỏng → lệnh cũ "bo", lệnh MỚI thành lỗi chưa ai xử lý (kêu lại)
    await xong(nMoi.j.lenh.id, false, 'ket_giay');
    const ttHong = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    const cuHong = (await A.q('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [idDua[0]]))[0];
    k('B10d lệnh in lại cũng lỗi → lệnh cũ "bo", còn đúng 1 lỗi (lệnh mới) và chưa ai xử lý: so_loi = 1, so_loi_chua = 1; may_chan rỗng',
      cuHong.trang_thai === 'bo' && ttHong.j.so_loi === 1 && ttHong.j.so_loi_chua === 1 && Array.isArray(ttHong.j.may_chan) && ttHong.j.may_chan.length === 0, JSON.stringify([cuHong, ttHong.j]));
    await A.goi('POST', `${IN}/lenh/${nMoi.j.lenh.id}/in-lai`, { ve: veNv });
    const nMoi2 = await nhan(SAN);
    await xong(nMoi2.j.lenh?.id, true);
    const ttXong = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B10e in lại lần hai in xong → hết lỗi: so_loi = 0 (thanh đỏ tắt), lệnh lỗi trước đó "bo"', ttXong.j.so_loi === 0 && ttXong.j.so_loi_chua === 0
      && (await A.q('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [nMoi.j.lenh.id]))[0].trang_thai === 'bo', JSON.stringify(ttXong.j));
    const ilBo = await A.goi('POST', `${IN}/lenh/${idDua[0]}/in-lai`, { ve: veNv });
    k('B10f bấm "In lại" trên lệnh đã "bo" (đã in lại xong) → 409 DA_XU_LY "đã có người in lại", không thêm lệnh', ilBo.status === 409 && ilBo.j.code === 'DA_XU_LY', moTa(ilBo));
    // Hai người bấm In lại ĐUA nhau: người đầu đã ghi tên (xu_ly_boi) mà lệnh mới chưa kịp thêm → người sau phải 409, không xoá dấu người đầu
    const o10g = await taoDon({ ly: 1 });
    await guiIn({ order_id: o10g, loai: ['bill'] });
    const n10g = await nhan(SAN);
    await xong(n10g.j.lenh.id, false, 'het_giay');
    await A.q('UPDATE pos_lenh_in SET xu_ly_boi = ? WHERE id = ?', ['NV dua', n10g.j.lenh.id]);
    const il10g = await A.goi('POST', `${IN}/lenh/${n10g.j.lenh.id}/in-lai`, { ve: veNv });
    const ds10g = await lenhCua(o10g);
    k('B10g lệnh lỗi đã có người ghi tên bấm In lại (lượt đua, lệnh mới chưa thêm) → người sau 409 DA_XU_LY, không thêm lệnh, giữ tên người đầu',
      il10g.status === 409 && il10g.j.code === 'DA_XU_LY' && ds10g.length === 1 && ds10g[0].xu_ly_boi === 'NV dua', JSON.stringify([moTa(il10g), ds10g.length, ds10g[0]?.xu_ly_boi]));
    await A.q('UPDATE pos_lenh_in SET xu_ly_boi = NULL WHERE id = ?', [n10g.j.lenh.id]);
    await A.goi('POST', `${IN}/lenh/${n10g.j.lenh.id}/in-lai`, { ve: veNv });
    for (let i = 0; i < 5; i++) { const r = await nhan(SAN); if (!r.j.lenh) break; await xong(r.j.lenh.id, true); }
    await A.goi('GET', IN + '/tom-tat', { ve: veNv });

    // Đang in quá hạn → lỗi MAT_KET_NOI
    const o4 = await taoDon({ ly: 1 });
    await guiIn({ order_id: o4, loai: ['bill'] });
    const n4 = await nhan({ bill: 'san_sang' });
    await A.q('UPDATE pos_lenh_in SET nhan_luc = ? WHERE id = ?', [truPhut(3), n4.j.lenh.id]);
    await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    const qh = (await A.q('SELECT * FROM pos_lenh_in WHERE id = ?', [n4.j.lenh.id]))[0];
    const sauQh = await nhan(SAN);
    k('B11 lệnh "đang in" mà trạm im 3 phút → lỗi MAT_KET_NOI, KHÔNG trả lại cho trạm (có thể đã ra nửa tờ)', qh.trang_thai === 'loi' && qh.ma_loi === 'MAT_KET_NOI' && sauQh.j.lenh?.id !== n4.j.lenh.id, JSON.stringify(qh));
    const o4b = await taoDon({ ly: 1 });
    await guiIn({ order_id: o4b, loai: ['bill'] });
    const n4b = await nhan({ bill: 'san_sang' });
    await A.q('UPDATE pos_lenh_in SET nhan_luc = ? WHERE id = ?', [truPhut(1), n4b.j.lenh.id]);
    await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B11b lệnh "đang in" mới 1 phút → vẫn đang in (không lỗi oan)', (await A.q('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [n4b.j.lenh.id]))[0].trang_thai === 'dang_in');
    await xong(n4b.j.lenh.id, true);
    if (sauQh.j.lenh) await xong(sauQh.j.lenh.id, true);
    for (let i = 0; i < 10; i++) { const r = await nhan(SAN); if (!r.j.lenh) break; await xong(r.j.lenh.id, true); }

    // Trạm tắt + "In bằng máy này"
    await A.q('UPDATE pos_tram_in SET bao_luc = ? WHERE id = 1', [truPhut(2)]);
    const o5 = await taoDon({ ly: 2 });
    await guiIn({ order_id: o5, loai: ['bill', 'tem'] });
    const tt5 = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B12 trạm im 2 phút → tram_song = false, lệnh mới vẫn nằm chờ (so_cho = 2) — thanh VÀNG', tt5.j.tram_song === false && tt5.j.so_cho === 2, JSON.stringify(tt5.j));
    const it = await A.goi('POST', IN + '/in-tay', { ve: veNv, body: { order_id: o5, lenh_ids: (await lenhCua(o5)).map((l) => Number(l.id)) } });
    const sauIt = await nhan(SAN);
    const l5 = await lenhCua(o5);
    k('B13 "In bằng máy này" → 2 lệnh in_tay (ghi người bấm); trạm bật lại hỏi việc → KHÔNG nhận lệnh của đơn đó', it.j.so_lenh === 2 && l5.every((l) => l.trang_thai === 'in_tay' && l.xu_ly_boi === 'NV nv_p17')
      && !sauIt.j.lenh, `${moTa(it)} · ${JSON.stringify(sauIt.j.lenh)}`);
    const o5c = await taoDon({ ly: 2 });
    await guiIn({ order_id: o5c, loai: ['bill', 'tem'] });
    const l5c = await lenhCua(o5c);
    const o5k = await taoDon({ ly: 1 });
    await guiIn({ order_id: o5k, loai: ['bill'] });
    const lk = (await lenhCua(o5k))[0];
    const it5c = await A.goi('POST', IN + '/in-tay', { ve: veNv, body: { order_id: o5c, lenh_ids: [Number(l5c[0].id), Number(lk.id)] } });
    const sau5c = await lenhCua(o5c);
    k('B13c "In bằng máy này" chỉ in bill (bỏ chọn tem) → CHỈ lệnh bill in_tay, lệnh tem vẫn chờ trạm; id lệnh của đơn KHÁC không bị đụng',
      it5c.status === 200 && it5c.j.so_lenh === 1 && sau5c[0].trang_thai === 'in_tay' && sau5c[1].trang_thai === 'cho'
      && (await lenhCua(o5k))[0].trang_thai === 'cho', JSON.stringify([it5c.j, sau5c.map((l) => l.trang_thai), (await lenhCua(o5k))[0].trang_thai]));
    const it5d = await A.goi('POST', IN + '/in-tay', { ve: veNv, body: { order_id: o5c } });
    k('B13d /in-tay không kèm danh sách lệnh → 400 LENH_SAI, không đánh dấu gì (không bao giờ đánh dấu cả đơn)', it5d.status === 400 && it5d.j.code === 'LENH_SAI'
      && (await lenhCua(o5c))[1].trang_thai === 'cho', moTa(it5d));
    await A.goi('POST', IN + '/in-tay', { ve: veNv, body: { order_id: o5c, lenh_ids: [Number(l5c[1].id)] } });   // dọn: không để lệnh thừa chen vào B14
    await A.goi('POST', IN + '/in-tay', { ve: veNv, body: { order_id: o5k, lenh_ids: [Number(lk.id)] } });
    const tt5b = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B13b trạm hỏi lại → tram_song = true', tt5b.j.tram_song === true);
    const ilTay = await guiIn({ order_id: o5, loai: ['tem'], tem: [2], in_lai: true });
    const l5b = (await lenhCua(o5)).filter((l) => Number(l.to_so) === 2);
    k('B14 in lại bất kỳ (B4b): chọn tem ly 2/2 → đúng một lệnh tem to_so 2, in_lai 1; không có lệnh bill mới', ilTay.status === 200 && l5b.length === 1 && Number(l5b[0].in_lai) === 1
      && (await lenhCua(o5)).filter((l) => l.loai === 'bill').length === 1, JSON.stringify(l5b));
    const r5 = await nhan(SAN);
    k('B14b trạm nhận lệnh tem ly 2: to_so = 2, in_lai = true, lan = 1 (lần đầu QUA TRẠM của tờ này)', r5.j.lenh?.to_so === 2 && r5.j.lenh.in_lai === true && r5.j.lenh.lan === 1, JSON.stringify(r5.j.lenh || {}).slice(0, 200));
    await xong(r5.j.lenh.id, true);
    const ilBill = await guiIn({ order_id: o5, loai: ['bill'], so_lien: 1 });
    const bill5 = (await lenhCua(o5)).filter((l) => l.loai === 'bill');
    k('B14c in lại bill "1 tờ" của đơn → lệnh bill so_lien 1, lan 2 (lớn nhất của tờ + 1, kể cả lần in_tay)', ilBill.status === 200 && bill5.length === 2 && Number(bill5[1].so_lien) === 1 && Number(bill5[1].lan) === 2, JSON.stringify(bill5));
    for (let i = 0; i < 5; i++) { const r = await nhan(SAN); if (!r.j.lenh) break; await xong(r.j.lenh.id, true); }

    // B4b: một lượt in lại bill + tem qua trạm → MỌI tờ cùng một "LẦN n" (chốt lúc tạo lệnh, không đọc lại lúc trạm nhận)
    const o20 = await taoDon({ ly: 1 });
    await guiIn({ order_id: o20, loai: ['bill'] });
    const b20 = await nhan(SAN);
    await xong(b20.j.lenh.id, true);
    await guiIn({ order_id: o20, loai: ['bill', 'tem'], in_lai: true });
    const r20a = await nhan(SAN);
    await xong(r20a.j.lenh?.id, true);
    const r20b = await nhan(SAN);
    await xong(r20b.j.lenh?.id, true);
    const hai = [r20a.j.lenh, r20b.j.lenh];
    k('B20 một lượt in lại bill + tem qua trạm: bill in xong (sổ in lên 2) rồi trạm mới nhận tem — CẢ HAI lệnh mang so_lan_in = 1 (chốt lúc tạo) → cùng "LẦN 2" như đường trình duyệt',
      hai.map((l) => l?.loai).sort().join() === 'bill,tem' && hai.every((l) => l.so_lan_in === 1 && l.in_lai === true)
      && hai.find((l) => l.loai === 'tem').du_lieu?.hoa_don?.so_lan_in === 2, JSON.stringify(hai.map((l) => [l?.loai, l?.so_lan_in, l?.du_lieu?.hoa_don?.so_lan_in])));

    // Lệnh lỗi rồi in lại từ Lịch sử đơn (không qua nút In lại) → không còn nhắc bấm In lại; in xong → lệnh lỗi đóng
    const o21 = await taoDon({ ly: 1 });
    await guiIn({ order_id: o21, loai: ['bill'] });
    const n21 = await nhan(SAN);
    await xong(n21.j.lenh.id, false, 'het_giay');
    const tt21a = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    await guiIn({ order_id: o21, loai: ['bill'], in_lai: true });
    const tt21b = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    const r21 = await nhan(SAN);
    await xong(r21.j.lenh?.id, true);
    const tt21c = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    const loi21 = (await A.q('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [n21.j.lenh.id]))[0];
    k('B21 lệnh bill lỗi, nhân viên in lại bill từ Lịch sử đơn → lúc chờ: lỗi đó KHÔNG còn tính "chưa ai xử lý" (thanh không bảo bấm In lại); in xong → lệnh lỗi "bo", thanh hết đỏ',
      tt21b.j.so_loi_chua === tt21a.j.so_loi_chua - 1 && tt21b.j.so_loi === tt21a.j.so_loi && loi21.trang_thai === 'bo' && tt21c.j.so_loi === tt21a.j.so_loi - 1,
      JSON.stringify([tt21a.j.so_loi, tt21a.j.so_loi_chua, tt21b.j.so_loi, tt21b.j.so_loi_chua, tt21c.j.so_loi, loi21]));
    const o21t = await taoDon({ ly: 2 });
    await guiIn({ order_id: o21t, loai: ['tem'], tem: [1], in_lai: true });
    const n21t = await nhan(SAN);
    await xong(n21t.j.lenh.id, false, 'het_giay');
    await guiIn({ order_id: o21t, loai: ['tem'], tem: [2], in_lai: true });
    const r21t = await nhan(SAN);
    await xong(r21t.j.lenh?.id, true);
    await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B21b lỗi tem ly 1; in lại tem ly 2 (tờ KHÁC) xong → lỗi tem ly 1 GIỮ nguyên (chỉ lệnh cùng tờ hoặc cả đơn mới thay được — K5)',
      (await A.q('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [n21t.j.lenh.id]))[0].trang_thai === 'loi');
    await A.goi('POST', `${IN}/lenh/${n21t.j.lenh.id}/in-lai`, { ve: veNv });
    for (let i = 0; i < 5; i++) { const r = await nhan(SAN); if (!r.j.lenh) break; await xong(r.j.lenh.id, true); }

    // Lệnh lỗi đã được in lại từ Lịch sử đơn → màn Trạm in không mời In lại (cờ co_lenh_sau) + máy chủ chặn In lại (409): MỘT vị từ lenhSauCungTo
    const o22 = await taoDon({ ly: 1 });
    await guiIn({ order_id: o22, loai: ['bill'] });
    const n22 = await nhan(SAN);
    await xong(n22.j.lenh.id, false, 'het_giay');
    const ds22a = await A.goi('GET', IN + '/lenh', { ve: veNv });
    await guiIn({ order_id: o22, loai: ['bill'], in_lai: true });
    const ds22b = await A.goi('GET', IN + '/lenh', { ve: veNv });
    const il22 = await A.goi('POST', `${IN}/lenh/${n22.j.lenh.id}/in-lai`, { ve: veNv });
    const bill22 = (await lenhCua(o22)).filter((l) => l.loai === 'bill');
    const dong22 = (r) => r.j.lenh?.find((l) => l.id === n22.j.lenh.id) || {};
    k('B21c lệnh bill lỗi đã được in lại từ Lịch sử đơn (lệnh sau còn chờ) → GET /lenh báo co_lenh_sau = true (trước đó false); bấm In lại lệnh lỗi → 409 DA_XU_LY, không thêm lệnh (không in trùng)',
      dong22(ds22a).co_lenh_sau === false && dong22(ds22b).co_lenh_sau === true && il22.status === 409 && il22.j.code === 'DA_XU_LY' && bill22.length === 2,
      JSON.stringify([dong22(ds22a).co_lenh_sau, dong22(ds22b).co_lenh_sau, moTa(il22), bill22.length]));
    for (let i = 0; i < 5; i++) { const r = await nhan(SAN); if (!r.j.lenh) break; await xong(r.j.lenh.id, true); }
    // Lệnh tem CẢ ĐƠN in lại xong → đóng lỗi tem một ly (đối xứng B21b)
    const o23 = await taoDon({ ly: 2 });
    await guiIn({ order_id: o23, loai: ['tem'], tem: [1], in_lai: true });
    const n23 = await nhan(SAN);
    await xong(n23.j.lenh.id, false, 'het_giay');
    await guiIn({ order_id: o23, loai: ['tem'], in_lai: true });
    const r23 = await nhan(SAN);
    await xong(r23.j.lenh?.id, true);
    await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    const t23 = (await A.q('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [n23.j.lenh.id]))[0];
    k('B21d lỗi tem ly 1; in lại tem CẢ ĐƠN (to_so 0) xong → lỗi tem ly 1 "bo" (lệnh cả đơn in lại mọi ly — đối xứng B21b)',
      r23.j.lenh?.to_so === 0 && t23.trang_thai === 'bo', JSON.stringify([r23.j.lenh?.to_so, t23]));
    // Nút "In lại" chốt số lần in LÚC BẤM (đường C4 bước 3)
    const o24 = await taoDon({ ly: 1 });
    await guiIn({ order_id: o24, loai: ['bill'] });
    const n24 = await nhan(SAN);
    await xong(n24.j.lenh.id, true);
    const il24 = await A.goi('POST', `${IN}/lenh/${n24.j.lenh.id}/in-lai`, { ve: veNv });
    const r24 = await nhan(SAN);
    await xong(r24.j.lenh?.id, true);
    k('B22 bấm "In lại" trên lệnh bill đã in (sổ in 1 lần) → lệnh mới in_lai, mang so_lan_in = 1 chốt lúc bấm → tờ "IN LẠI · LẦN 2"',
      il24.status === 200 && r24.j.lenh?.in_lai === true && r24.j.lenh.so_lan_in === 1, JSON.stringify([moTa(il24), r24.j.lenh?.in_lai, r24.j.lenh?.so_lan_in]));

    // Tạm dừng đơn App
    const tdNv = await A.goi('POST', IN + '/tam-dung-app', { ve: veNv, body: { tam_dung: true } });
    const app3 = await taoDonApp();
    const o6 = await taoDon({ ly: 1 });
    await guiIn({ order_id: o6, loai: ['bill'] });
    const p1 = await nhan(SAN);
    k('B15 nhân viên thường bấm "Tạm dừng in đơn App" → 200; trạm vẫn nhận đơn QUẦY', tdNv.status === 200 && p1.j.lenh?.id === Number((await lenhCua(o6))[0].id), moTa(tdNv));
    await xong(p1.j.lenh.id, true);
    const p2 = [await nhan(SAN), await nhan(SAN)];
    const ttp = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B15b đang tạm dừng: đơn App KHÔNG được nhận (vẫn trong hàng); tóm tắt: tam_dung_app, so_app_cho = 3 (3 lệnh của đơn App chờ in: bill, tem, phiếu pha chế), không tự bật lại',
      p2.every((r) => !r.j.lenh) && ttp.j.tam_dung_app === true && ttp.j.so_app_cho === 3 && (await lenhCua(app3)).every((l) => l.trang_thai === 'cho'), JSON.stringify(ttp.j));
    const lenhApp = (await A.q("SELECT * FROM pos_lenh_in WHERE nguon = 'app' AND trang_thai = 'da_in' ORDER BY id LIMIT 1"))[0];
    const ilApp = await A.goi('POST', `${IN}/lenh/${lenhApp.id}/in-lai`, { ve: veNv });
    const pApp = await nhan(SAN);
    k('B15e đang tạm dừng: nhân viên bấm "In lại" một lệnh đã in của đơn App → lệnh mới nguồn QUẦY, trạm nhận ngay (như in lại từ Lịch sử đơn)',
      ilApp.status === 200 && pApp.j.lenh?.id === Number(ilApp.j.ids?.[0]) && (await lenhCua(lenhApp.order_id)).find((l) => Number(l.id) === pApp.j.lenh?.id)?.nguon === 'quay', `${moTa(ilApp)} · ${JSON.stringify(pApp.j.lenh || {}).slice(0, 100)}`);
    if (pApp.j.lenh) await xong(pApp.j.lenh.id, true);
    const tt0 = await A.goi('POST', IN + '/tam-dung-app', { ve: veNv, body: { tam_dung: false } });
    const p3 = await nhan(SAN);
    k('B15c "In tiếp" → trạm nhận đơn App lần lượt', tt0.status === 200 && (await lenhCua(app3)).some((l) => Number(l.id) === p3.j.lenh?.id), JSON.stringify(p3.j.lenh || {}).slice(0, 120));
    if (p3.j.lenh) await xong(p3.j.lenh.id, true);
    for (let i = 0; i < 5; i++) { const r = await nhan(SAN); if (!r.j.lenh) break; await xong(r.j.lenh.id, true); }
    const tdSai = await A.goi('POST', IN + '/tam-dung-app', { ve: veNv, body: { tam_dung: 'co' } });
    k('B15d tam_dung không phải true / false → 400', tdSai.status === 400, moTa(tdSai));

    // Chế độ 3 máy
    await A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: 3, ip: { bill: '192.168.1.87', tem: '192.168.1.88', pc: '192.168.1.89' } } });
    const o7 = await taoDon({ ly: 1 });
    const pcOk = await guiIn({ order_id: o7, loai: ['pha_che'] });
    const app4 = await taoDonApp();
    await nhan({});
    k('B16 chế độ 3 máy: quầy gửi riêng phiếu pha chế → một lệnh pha_che, không bill; đơn App vào hàng đủ bill + tem + phiếu pha chế',
      pcOk.status === 200 && (await lenhCua(o7)).map((l) => l.loai).join() === 'pha_che' && (await lenhCua(app4)).map((l) => l.loai).join() === 'bill,tem,pha_che', JSON.stringify(await lenhCua(app4)));
    const pcN = await nhan({ pc: 'san_sang' });
    k('B16b phiếu pha chế chỉ ra máy "pc" (máy bill / tem sẵn sàng không nhận được nó)', pcN.j.lenh?.loai === 'pha_che' && pcN.j.lenh.may === 'pc', JSON.stringify(pcN.j.lenh || {}).slice(0, 120));

    // Cài đặt tắt mọi loại tờ → đơn App trả lúc đó không in; bật lại cũng KHÔNG in bù cả loạt đơn cũ
    await A.q('UPDATE pos_tram_in SET bat_tu = ? WHERE id = 1', [truPhut(5)]);
    await A.q(`INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('invoice_print_set', '{"bill":{"bat":false},"tem":{"bat":false},"pha_che":{"bat":false}}')`);
    const appTat = await taoDonApp({ lucChot: truPhut(1) });
    await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    await A.q("DELETE FROM pos_settings WHERE key = 'invoice_print_set'");
    await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B16c cài đặt tắt mọi loại tờ lúc đơn App trả → không vào hàng; bật lại sau đó → vẫn KHÔNG in bù đơn đó', (await lenhCua(appTat)).length === 0, JSON.stringify(await lenhCua(appTat)));

    // Đơn bị xoá
    const o8 = await taoDon({ ly: 1 });
    await guiIn({ order_id: o8, loai: ['bill'] });
    await A.q('DELETE FROM pos_order_items WHERE order_id = ?', [o8]);
    await A.q('DELETE FROM pos_orders WHERE id = ?', [o8]);
    for (let i = 0; i < 8; i++) { const r = await nhan(SAN); if (!r.j.lenh) break; k(`B17 đơn đã xoá không bao giờ ra trạm (lượt ${i + 1})`, r.j.lenh.du_lieu?.order?.id !== o8 && r.j.lenh.du_lieu !== null); await xong(r.j.lenh.id, true); }
    const l8 = await lenhCua(o8);
    k('B17b lệnh của đơn đã xoá → "bo" mã DON_DA_XOA', l8.length === 1 && l8[0].trang_thai === 'bo' && l8[0].ma_loi === 'DON_DA_XOA', JSON.stringify(l8));
    const o8b = await taoDon({ ly: 1 });
    await guiIn({ order_id: o8b, loai: ['bill'] });
    const n8b = await nhan(SAN);
    await xong(n8b.j.lenh?.id, false, 'het_giay');
    await A.q('DELETE FROM pos_order_items WHERE order_id = ?', [o8b]);
    await A.q('DELETE FROM pos_orders WHERE id = ?', [o8b]);
    await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    const l8b = await lenhCua(o8b);
    k('B17c lệnh LỖI của đơn đã xoá → "bo" mã DON_DA_XOA (thanh đỏ không kẹt mãi vì đơn không còn)', n8b.j.lenh?.id === Number(l8b[0]?.id) && l8b.length === 1
      && l8b[0].trang_thai === 'bo' && l8b[0].ma_loi === 'DON_DA_XOA', JSON.stringify(l8b));

    // Dữ liệu vẽ chỉ có cài đặt in
    await A.q("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('payos_api_key', 'BI_MAT_KHONG_RA_TRAM'), ('invoice_chu_in_lai', 'IN LẠI · LẦN {lan}'), ('store_name', 'TQĐ thử')");
    const o9 = await taoDon({ ly: 1 });
    await guiIn({ order_id: o9, loai: ['bill'] });
    const n9 = await nhan(SAN);
    const st9 = n9.j.lenh?.du_lieu?.settings || {};
    k('B18 du_lieu.settings chỉ có khoá invoice_* / store_* (không lộ khoá khác như payos_api_key); nhom = mã món → nhóm', n9.j.lenh?.du_lieu?.order?.id === o9
      && Object.keys(st9).length > 0 && Object.keys(st9).every((x) => /^(invoice|store)_/.test(x)) && st9.store_name === 'TQĐ thử' && !JSON.stringify(n9.j).includes('BI_MAT_KHONG_RA_TRAM')
      && typeof n9.j.lenh.du_lieu.nhom === 'object', Object.keys(st9).join(','));
    if (n9.j.lenh) await xong(n9.j.lenh.id, true);

    // Thu hồi
    const oDang = await taoDon({ ly: 1 });
    await guiIn({ order_id: oDang, loai: ['bill'] });
    const nDang = await nhan(SAN);
    const oCon = await taoDon({ ly: 1 });
    await guiIn({ order_id: oCon, loai: ['bill'] });
    await A.q('UPDATE pos_tram_in SET bat_tu = ? WHERE id = 1', ['2026-01-01T00:00:00']);   // trạm bật từ lâu (đặt SAU lượt nhận: lượt nhận xếp đơn App theo mốc)
    const th = await A.goi('POST', IN + '/tram/khoa/thu-hoi', { ve: A.vePos, body: { pin: PIN } });
    const sauTh = await nhan(SAN);
    k('B19 thu hồi khoá (chủ quán + PIN) → trạm 401 ngay', th.status === 200 && sauTh.status === 401 && sauTh.j.code === 'KHOA_TRAM_SAI', `${moTa(th)} | ${moTa(sauTh)}`);
    const ttTh = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    k('B19b sau thu hồi: tóm tắt bat = false (quầy quay về in qua trình duyệt)', ttTh.j.bat === false, JSON.stringify(ttTh.j));
    k('B19c sau thu hồi: lệnh còn lại KHÔNG giấu — tóm tắt vẫn có so_cho = 1 (thanh vàng chỉ đường "In bằng máy này")', ttTh.j.so_cho === 1 && typeof ttTh.j.so_loi === 'number', JSON.stringify(ttTh.j));
    await A.q('UPDATE pos_lenh_in SET nhan_luc = ? WHERE id = ?', [truPhut(3), nDang.j.lenh?.id]);
    const ttDang = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
    const rDang = (await A.q('SELECT trang_thai, ma_loi FROM pos_lenh_in WHERE id = ?', [nDang.j.lenh?.id]))[0];
    k('B19f lệnh đang in lúc thu hồi khoá, quá giờ → vẫn thành lỗi MAT_KET_NOI và được đếm (so_loi) — không kẹt "đang in" mãi', nDang.j.lenh?.loai === 'bill'
      && rDang?.trang_thai === 'loi' && rDang.ma_loi === 'MAT_KET_NOI' && ttDang.j.so_loi === ttTh.j.so_loi + 1, JSON.stringify([rDang, ttTh.j.so_loi, ttDang.j.so_loi]));
    const appLucTat = await taoDonApp({ lucChot: truPhut(1) });   // trả lúc trạm đang thu hồi — quầy đã in qua trình duyệt
    const kMoi = await A.goi('POST', IN + '/tram/khoa', { ve: A.vePos, body: { pin: PIN } });
    KHOA = String(kMoi.j.khoa || '');
    await nhan({});
    k('B19d tạo khoá mới sau thu hồi → đơn App trả TRONG LÚC thu hồi KHÔNG vào hàng (không in lại đơn đã phục vụ)', kMoi.status === 200 && (await lenhCua(appLucTat)).length === 0,
      JSON.stringify(await lenhCua(appLucTat)));
    await A.q('UPDATE pos_tram_in SET bat_tu = ? WHERE id = 1', ['2026-01-01T00:00:00']);
    const kThay = await A.goi('POST', IN + '/tram/khoa', { ve: A.vePos, body: { pin: PIN } });
    KHOA = String(kThay.j.khoa || '');
    const batTu = (await A.q('SELECT bat_tu FROM pos_tram_in WHERE id = 1'))[0]?.bat_tu;
    k('B19e THAY khoá đang dùng (cài lại trạm) → giữ mốc bat_tu cũ: đơn App trả lúc trạm tắt vẫn in khi trạm bật lại (K5)', kThay.status === 200 && batTu === '2026-01-01T00:00:00', batTu);
  });

  // ═══ C · tĩnh: sao lưu, tiếng báo, nối giao diện, bộ kiểm ═══
  muc('[C] Sao lưu, tiếng báo, nối giao diện (tĩnh)');
  await doan('C', async () => {
    const bk = doc(path.join(SV, 'routes', 'backup.js'));
    k("C1 backup.js: pos_lenh_in + pos_tram_in có trong danh sách sao lưu; pos_tram_in bỏ cột ma_bam khi xuất",
      /name: 'pos_lenh_in'/.test(bk) && /name: 'pos_tram_in'[^\n]*boCot: \['ma_bam'\]/.test(bk));
    const khongKp = bk.split('BANG_KHONG_KHOI_PHUC')[1]?.split('];')[0] || '';
    k("C1b backup.js: pos_lenh_in + pos_tram_in KHÔNG khôi phục từ file (file cũ làm sống lại lệnh chờ → in lại — luật 5)", /'pos_lenh_in'/.test(khongKp) && /'pos_tram_in'/.test(khongKp));
    k("C2 amThanh.js có việc in_loi (tiếng báo máy in lỗi — B2), bật mặc định", /ma: 'in_loi'[^\n]*batMacDinh: true/.test(doc(path.join(SV, 'utils', 'amThanh.js'))));
    k('C3 utils/donThu.js BANG_THEO_DON có pos_lenh_in', /BANG_THEO_DON = \[[\s\S]*?'pos_lenh_in'[\s\S]*?\];/.test(doc(path.join(SV, 'utils', 'donThu.js'))));
    const lay = doc(path.join(CS, 'components', 'Layout.jsx'));
    k('C4 Layout.jsx gắn <ThanhTramIn /> (thanh đỏ / vàng ở MỌI màn quầy)', /import ThanhTramIn from '\.\/ThanhTramIn'/.test(lay) && /<ThanhTramIn\b/.test(lay));
    const app = doc(path.join(CS, 'App.jsx'));
    const viTriVe = app.indexOf('path="/tram-in/ve"');
    k('C5 App.jsx có route /tram-in/ve NGOÀI ProtectedRoute (trạm vẽ không cần đăng nhập nhân viên)', viTriVe > 0 && viTriVe < app.indexOf('<ProtectedRoute>'));
    const ip = doc(path.join(CS, 'components', 'InvoicePrint.jsx'));
    k('C6 InvoicePrint.jsx: bật trạm (tóm tắt bat + đơn có id) → bấm In gửi /in/lenh rồi DỪNG; không thì vẫn in qua trình duyệt (inQuaIframe) — Cấm bỏ',
      /inTramApi\.gui\(/.test(ip) && /inQuaIframe\(/.test(ip) && /const dungTram = !!tram\?\.bat && !!order\?\.id;/.test(ip)
      && /if \(dungTram\) \{\s*const ok = await guiTram\(\);[\s\S]{0,160}?return;\s*\}/.test(ip) && /useState\(epTrinhDuyet \? null : undefined\)/.test(ip));
    const ve = doc(path.join(CS, 'pages', 'TramIn', 'VeTrang.jsx'));
    k('C7 VeTrang.jsx không gọi máy chủ (không api / fetch) — trạm bơm dữ liệu vào trang', ve !== '' && !/\bfetch\(|utils\/api/.test(ve));
    const hd = doc(path.join(SV, 'utils', 'hangDoiIn.js'));
    k("C9 nhận lệnh = câu ghi CÓ ĐIỀU KIỆN trang_thai = 'cho' + kiểm changes === 1 (B8b đua không tất định — phép tĩnh này khoá đột biến bỏ kiểm)",
      /run\("UPDATE pos_lenh_in SET trang_thai = 'dang_in', nhan_luc = \? WHERE id = \? AND trang_thai = 'cho'", \[getNow\(\), l\.id\]\)\)\.changes !== 1\) continue;/.test(hd));
    k('C10 VeTrang.jsx: MỌI tờ (bill, tem, phiếu) vẽ từ hoaDonCuaLenh(lenh) — "LẦN n" theo số chốt lúc tạo lệnh; không đọc d.hoa_don / lenh.lan trực tiếp',
      /const hd = hoaDonCuaLenh\(lenh\);/.test(ve) && /danhSachTo\(hd, st,/.test(ve) && /lan: lenh\.in_lai \? soLanInLai\(hd\) : null/.test(ve)
      && !/d\.hoa_don/.test(ve) && !/lenh\.lan\b/.test(ve));
    k('C11 InvoicePrint.jsx: LẦN n = soLanInLai(hd); thân lệnh gửi trạm dựng bằng thanGuiTram; gửi trạm lỗi → setTram(null) (bấm In lần nữa in qua trình duyệt)',
      /const lanInLai = inLai \? soLanInLai\(hd\) : null;/.test(ip) && /inTramApi\.gui\(thanGuiTram\(/.test(ip) && /catch \(err\) \{\s*setTram\(null\);/.test(ip));
    const tm = doc(path.join(CS, 'pages', 'TramIn', 'index.jsx'));
    const moHop = tm.split('const inBangMayNay')[1]?.split('\n  });')[0] || '';
    const hop = tm.split('<InvoicePrint')[1]?.split('/>')[0] || '';
    k('C12 "In bằng máy này": mở hộp in TRƯỚC với đúng loại + ly của lệnh chờ; in xong HỎI "đã ra giấy chưa" rồi mới đánh dấu đúng các lệnh đã in (lenhDaIn); màn không hiện số đếm lệnh "lần"',
      moHop !== '' && !/inTay\(/.test(moHop) && /inLai=\{inMay\.inLai\}/.test(hop) && /chiLoai=\{inMay\.loai\}/.test(hop) && /chiLy=\{inMay\.ly\}/.test(hop)
      && /onPrintComplete=\{\(_ma, _kho, daIn\) => setHoiXong\(/.test(hop) && /const ids = lenhDaIn\(hoiXong\.cho, hoiXong\.daIn\);/.test(tm) && /inTramApi\.inTay\(hoiXong\.orderId, ids\)/.test(tm)
      && /Đã ra giấy đủ/.test(tm) && !/lần \$\{l\.lan\}/.test(tm));
    k('C14 màn Trạm in: nút "In lại" và nhãn "đang in lại" theo CÙNG vị từ dangInLai (xu_ly_boi HOẶC co_lenh_sau máy chủ trả) — không tự suy từ một cột',
      /\{dangInLai\(l\) \? ' · đang in lại' : ''\}/.test(tm) && /&& !dangInLai\(l\) && \(/.test(tm) && !/l\.xu_ly_boi\)/.test(tm) && !/&& l\.xu_ly_boi \?/.test(tm));
    k('C12b InvoicePrint.jsx: onPrintComplete báo loại + ly ĐÃ in (cả đường trình duyệt lẫn trạm); chiLy dựng lyBo ban đầu',
      (ip.match(/onPrintComplete\(order\.code, paperSize, \{ loai: viec\.map\(\(v\) => v\.loai\), lyBo \}\)/g) || []).length === 2 && /lyBoTuChiLy\(chiLy, soTemMotBan\)/.test(ip));
    k('C13 VeTrang.jsx: bill qua trạm = các liên × số bản bill của Cài đặt in (docBoIn bill.ban); InvoicePrint chọn sẵn đúng chiLoai khi được truyền',
      /motBan\.repeat\(docBoIn\(st\)\.bill\.ban\)/.test(ve) && /chiLoai \? chiLoai\.includes\(l\) : boIn\[l\]\.bat/.test(ip));
    k("C8 kiem_tra_truoc_khi_giao.js chạy bài này và bài trạm", /chayBaiThat\('cong_cu\/thu_P17\.js'/.test(doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js')))
      && /chayBaiThat\('tram_in\/thu_tram\.js'/.test(doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'))));
  });

  // ═══ D · hàm thuần của quầy ═══
  muc('[D] Thanh trạm in + nhãn IN LẠI · LẦN n (hàm thuần)');
  await doan('D', async () => {
    const T = await import(pathToFileURL(path.join(CS, 'utils', 'tramIn.js')).href);
    const tt = (x) => T.thanhTram({ bat: true, tram_song: true, so_loi: 0, so_cho: 0, so_app_cho: 0, tam_dung_app: false, ...x });
    k('D1 chưa bật trạm → không thanh', T.thanhTram({ bat: false }) === null && T.thanhTram(null) === null);
    k('D2 có lệnh lỗi → ĐỎ, nói số lệnh + "In lại"', tt({ so_loi: 2 })?.mau === 'do' && /2 lệnh in lỗi/.test(tt({ so_loi: 2 }).chu) && /In lại/.test(tt({ so_loi: 2 }).chu), JSON.stringify(tt({ so_loi: 2 })));
    k('D3 trạm tắt + có lệnh chờ → VÀNG "Trạm in đang tắt"; trạm tắt mà không có lệnh chờ → vẫn vàng (không ai biết in sẽ chờ)', tt({ tram_song: false, so_cho: 3 })?.mau === 'vang'
      && /Trạm in đang tắt/.test(tt({ tram_song: false, so_cho: 3 }).chu) && tt({ tram_song: false })?.mau === 'vang', JSON.stringify(tt({ tram_song: false, so_cho: 3 })));
    k('D4 tạm dừng đơn App → "N đơn App chờ in"', tt({ tam_dung_app: true, so_app_cho: 4 })?.mau === 'vang' && /4 đơn App chờ in/.test(tt({ tam_dung_app: true, so_app_cho: 4 }).chu)
      && /4 đơn App chờ in/.test(tt({ tam_dung_app: true, so_app_cho: 4, tram_song: false }).chu), JSON.stringify(tt({ tam_dung_app: true, so_app_cho: 4 })));
    k('D5 lỗi thắng mọi trạng thái khác (đỏ cả khi trạm tắt / tạm dừng)', tt({ so_loi: 1, tram_song: false, tam_dung_app: true, so_app_cho: 2 })?.mau === 'do');
    k('D6 bình thường → không thanh; tạm dừng mà 0 đơn App → vẫn nhắc "đang tạm dừng"', tt({}) === null && /tạm dừng/i.test(tt({ tam_dung_app: true })?.chu || ''));
    k('D7 phatTieng: số lỗi TĂNG → kêu; giữ nguyên / giảm / lần đầu đã có lỗi khi mở màn → kêu đúng một lần ở lần đầu', T.canKeu(0, 1) === true && T.canKeu(1, 1) === false
      && T.canKeu(2, 1) === false && T.canKeu(null, 1) === true && T.canKeu(null, 0) === false);
    const P = await import(pathToFileURL(path.join(CS, 'utils', 'inPhieu.js')).href);
    const don = { ...P.DON_MAU, status: 'completed' };
    const tem = P.dungTem(don, P.NHOM_MAU, P.docBoIn({}), true, { invoice_chu_tem_in_lai: 'IN LẠI' }, 3);
    const pc = P.dungPhieuPhaChe(don, P.NHOM_MAU, P.docBoIn({}), true, 3);
    k('D8 tem + phiếu pha chế in lại có "IN LẠI · LẦN n" khi biết n (chủ quán duyệt Q3)', tem.every((t) => t.chuInLai === 'IN LẠI · LẦN 3') && pc.lan === 3, JSON.stringify([tem[0]?.chuInLai, pc.lan]));
    const temCu = P.dungTem(don, P.NHOM_MAU, P.docBoIn({}), true, { invoice_chu_tem_in_lai: 'IN LẠI' });
    k('D8b không truyền n → tem giữ đúng chữ cũ "IN LẠI" (mặc định là hành vi — K5)', temCu.every((t) => t.chuInLai === 'IN LẠI'), temCu[0]?.chuInLai);
    k('D9 máy không sẵn sàng mà còn lệnh chờ (may_chan) → ĐỎ, nói tên máy + lỗi + số lệnh', tt({ may_chan: [{ may: 'tem', tt: 'het_giay', so: 3 }] })?.mau === 'do'
      && /Máy tem/.test(tt({ may_chan: [{ may: 'tem', tt: 'het_giay', so: 3 }] }).chu) && /hết giấy/.test(tt({ may_chan: [{ may: 'tem', tt: 'het_giay', so: 3 }] }).chu)
      && /3 lệnh/.test(tt({ may_chan: [{ may: 'tem', tt: 'het_giay', so: 3 }] }).chu), JSON.stringify(tt({ may_chan: [{ may: 'tem', tt: 'het_giay', so: 3 }] })));
    k('D10 lỗi đã có người bấm In lại (so_loi 1, so_loi_chua 0) → VẪN ĐỎ, nói "đang in lại"; chưa ai bấm → nhắc bấm "In lại"',
      tt({ so_loi: 1, so_loi_chua: 0 })?.mau === 'do' && /đang in lại/.test(tt({ so_loi: 1, so_loi_chua: 0 }).chu) && !/bấm "In lại"/.test(tt({ so_loi: 1, so_loi_chua: 0 }).chu)
      && /bấm "In lại"/.test(tt({ so_loi: 1, so_loi_chua: 1 })?.chu || ''), JSON.stringify([tt({ so_loi: 1, so_loi_chua: 0 }), tt({ so_loi: 1, so_loi_chua: 1 })]));
    k('D11 trạm đã thu hồi (bat false) mà còn lệnh chờ / lỗi → VÀNG nói số lệnh + "In bằng máy này"; không còn gì → không thanh',
      T.thanhTram({ bat: false, so_cho: 2, so_loi: 0 })?.mau === 'vang' && /2 lệnh/.test(T.thanhTram({ bat: false, so_cho: 2, so_loi: 0 }).chu)
      && /In bằng máy này/.test(T.thanhTram({ bat: false, so_cho: 0, so_loi: 1 })?.chu || '') && T.thanhTram({ bat: false, so_cho: 0, so_loi: 0 }) === null,
      JSON.stringify(T.thanhTram({ bat: false, so_cho: 2, so_loi: 0 })));
    k('D12 soBao (số đưa vào canKeu) = lỗi CHƯA ai xử lý + số máy bị chặn — bấm In lại không kêu, máy mới hỏng thì kêu',
      T.soBao({ bat: true, so_loi: 3, so_loi_chua: 1, may_chan: [{}, {}] }) === 3 && T.soBao({ bat: true, so_loi: 1, so_loi_chua: 0 }) === 0 && T.soBao(null) === 0
      && T.soBao({ bat: false, so_loi: 2, so_loi_chua: 2 }) === 0);
    const H = await import(pathToFileURL(path.join(CS, 'utils', 'hoaDon.js')).href);
    k('D13 soLanInLai — MỘT công thức "LẦN n" cho mọi tờ, mọi đường: max(2, số lần in bill + 1)', H.soLanInLai(undefined) === 2 && H.soLanInLai({ so_lan_in: 0 }) === 2
      && H.soLanInLai({ so_lan_in: 1 }) === 2 && H.soLanInLai({ so_lan_in: 3 }) === 4 && H.dungHoaDon({ so_lan_in: 3 }, {}, { inLai: true }).in_lai?.includes('4'),
      JSON.stringify([H.soLanInLai?.({ so_lan_in: 3 }), H.dungHoaDon?.({ so_lan_in: 3 }, {}, { inLai: true })?.in_lai]));
    const hd15 = { so_lan_in: 2, tien: { tong: 1 } };
    k('D15 hoaDonCuaLenh: lệnh in lại có so_lan_in (chốt lúc tạo) → hoá đơn vẽ dùng số đó; lệnh in lần đầu / thiếu số → hoá đơn nguyên',
      JSON.stringify(T.hoaDonCuaLenh({ in_lai: true, so_lan_in: 1, du_lieu: { hoa_don: hd15 } })) === JSON.stringify({ so_lan_in: 1, tien: { tong: 1 } })
      && T.hoaDonCuaLenh({ in_lai: false, so_lan_in: 1, du_lieu: { hoa_don: hd15 } }) === hd15 && T.hoaDonCuaLenh({ in_lai: true, du_lieu: { hoa_don: hd15 } }) === hd15
      && T.hoaDonCuaLenh({ in_lai: true, so_lan_in: 0, du_lieu: { hoa_don: hd15 } })?.so_lan_in === 0 && T.hoaDonCuaLenh({ in_lai: true, so_lan_in: 1, du_lieu: {} }) === null);
    const cho16 = [{ id: 1, loai: 'bill', to_so: 0 }, { id: 2, loai: 'tem', to_so: 2 }, { id: 3, loai: 'tem', to_so: 0 }, { id: 4, loai: 'pha_che', to_so: 0 }, { id: 5, loai: 'tem', to_so: 1 }];
    k('D16 lenhDaIn: chỉ các lệnh đúng loại ĐÃ in; tem một ly → ly đó không bị bỏ; tem cả đơn → không bỏ ly nào', JSON.stringify(T.lenhDaIn(cho16, { loai: ['bill', 'tem'], lyBo: new Set([1]) })) === '[1,2]'
      && JSON.stringify(T.lenhDaIn(cho16, { loai: ['tem'], lyBo: new Set() })) === '[2,3,5]' && JSON.stringify(T.lenhDaIn(cho16, { loai: ['pha_che'], lyBo: new Set([2]) })) === '[4]'
      && JSON.stringify(T.lenhDaIn(cho16, null)) === '[]', JSON.stringify([T.lenhDaIn(cho16, { loai: ['bill', 'tem'], lyBo: new Set([1]) }), T.lenhDaIn(cho16, { loai: ['tem'], lyBo: new Set() })]));
    k('D17 lyCuaLenh / lyBoTuChiLy: lệnh tem chỉ một số ly → hộp in bỏ sẵn các ly khác; có lệnh tem cả đơn / không có tem → không bỏ ly nào',
      JSON.stringify(T.lyCuaLenh([{ loai: 'tem', to_so: 3 }, { loai: 'bill', to_so: 0 }, { loai: 'tem', to_so: 1 }])) === '[1,3]'
      && T.lyCuaLenh([{ loai: 'tem', to_so: 2 }, { loai: 'tem', to_so: 0 }]) === undefined && T.lyCuaLenh([{ loai: 'bill', to_so: 0 }]) === undefined
      && JSON.stringify([...T.lyBoTuChiLy([1, 3], 4)]) === '[2,4]' && T.lyBoTuChiLy(undefined, 4).size === 0 && T.lyBoTuChiLy([2], 0).size === 0);
    k('D18 dangInLai: lệnh lỗi đã bấm In lại HOẶC đã có lệnh sau cùng tờ (co_lenh_sau) → true; lỗi chưa ai xử lý / lệnh không lỗi → false',
      T.dangInLai({ trang_thai: 'loi', xu_ly_boi: 'NV a' }) === true && T.dangInLai({ trang_thai: 'loi', co_lenh_sau: true }) === true
      && T.dangInLai({ trang_thai: 'loi', xu_ly_boi: null, co_lenh_sau: false }) === false && T.dangInLai({ trang_thai: 'da_in', co_lenh_sau: true }) === false);
    const g1 = T.thanGuiTram({ orderId: 5, loai: ['bill', 'tem'], soLien: 2, soLy: 3, lyBo: new Set([2]), inLai: true });
    const g2 = T.thanGuiTram({ orderId: 6, loai: ['bill'], soLien: 0, soLy: 0, lyBo: new Set(), inLai: false });
    const g3 = T.thanGuiTram({ orderId: 7, loai: ['bill'], soLien: 1, soLy: 2, lyBo: new Set([1]), inLai: true });
    k('D14 thanGuiTram (thân POST /in/lenh của hộp in): tem in lại chỉ các ly còn chọn; không bỏ ly / không có tem → không gửi "tem"; in_lai giữ đúng; số liên tối thiểu 1',
      JSON.stringify(g1) === JSON.stringify({ order_id: 5, loai: ['bill', 'tem'], so_lien: 2, tem: [1, 3], in_lai: true })
      && JSON.stringify(g2) === JSON.stringify({ order_id: 6, loai: ['bill'], so_lien: 1, in_lai: false })
      && JSON.stringify(g3) === JSON.stringify({ order_id: 7, loai: ['bill'], so_lien: 1, in_lai: true }), JSON.stringify([g1, g2, g3]));
  });
}

main().catch((e) => { k('bài sập', false, e.stack); }).finally(() => {
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
});
