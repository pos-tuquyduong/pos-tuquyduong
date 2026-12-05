#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ TRAM-2MAY-1 — chế độ 2 máy: phiếu pha chế in ra máy BILL (không chặn cả lệnh in); chế độ 3 máy giữ nguyên.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_TRAM2MAY1.js [--goc <thư mục có server/ + client/src/ (bản sao đột biến)>]
 *  Mở máy chủ THẬT (server/index.js) trên kho TẠM; đơn dựng thẳng bằng SQL; trạm giả = gọi /may/nhan bằng khoá trạm. Số mong đợi viết TAY.
 *  Phần in thật ra giấy (máy bill nhận phiếu pha chế) chỉ thử tay được — viec/TRAM-2MAY-1 A5.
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_t2m1_'));
process.env.JWT_SECRET = 'thu_t2m1_' + crypto.randomBytes(8).toString('hex');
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
  const rNv = await A.goi('POST', '/api/pos/users', { ve: A.vePos, body: { username: 'nv_t2m1', password: 'matkhau1', display_name: 'NV t2m1', role: 'staff' } });
  const veNv = jwt.sign({ userId: rNv.j.user?.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const gioNay = () => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 19);
  const taoDon = async (ly = 2) => {
    const code = `ORD-20261205-${String(++soMa).padStart(3, '0')}`;
    await A.q(`INSERT INTO pos_orders (code, customer_name, subtotal, total, payment_method, cash_amount, status, payment_status, created_at, created_by)
      VALUES (?, 'Khách lẻ', ?, ?, 'cash', ?, 'completed', 'paid', ?, 'thu_ngan')`, [code, 30000 * ly, 30000 * ly, 30000 * ly, gioNay()]);
    const id = Number((await A.q('SELECT id FROM pos_orders WHERE code = ?', [code]))[0].id);
    await A.q(`INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, notes)
      VALUES (?, 1, 'EP-CAM', 'Nước ép cam', ?, 30000, ?, 'Ít đường')`, [id, ly, 30000 * ly]);
    return id;
  };
  const taoDonApp = async () => {
    const id = await taoDon(1);
    const ph = await A.q(`INSERT INTO pos_phien_thanh_toan (than, tong, con_lai, cach, trang_thai, het_han, order_id, nguoi_tao, tao_luc, luc_chot)
      VALUES ('{}', 30000, 30000, 'payos', 'da_thu', ?, ?, 'app', ?, ?) RETURNING id`, [gioNay(), id, gioNay(), gioNay()]);
    await A.q(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, xong, tao_luc) VALUES (?, '0912000111', ?, 'b', '{}', ?, 1, ?)`,
      ['A' + crypto.randomBytes(4).toString('hex'), crypto.randomBytes(6).toString('hex'), ph[0].id, gioNay()]);
    return id;
  };
  const lenhCua = (orderId) => A.q('SELECT * FROM pos_lenh_in WHERE order_id = ? ORDER BY id', [orderId]);
  const loaiCua = async (orderId) => (await lenhCua(orderId)).map((l) => l.loai).join();
  const guiIn = (body) => A.goi('POST', IN + '/lenh', { ve: veNv, body });
  let KHOA = '';
  const nhan = (may) => A.goi('POST', IN + '/may/nhan', { headers: { Authorization: 'Tram ' + KHOA }, body: { may } });
  const xong = (id, ok, maLoi) => A.goi('POST', `${IN}/may/xong/${id}`, { headers: { Authorization: 'Tram ' + KHOA }, body: { ok, ma_loi: maLoi } });
  const datTram = (cheDo, ip) => A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: cheDo, ip } });
  const TAT_CA = { bill: 'san_sang', tem: 'san_sang', pc: 'san_sang' };
  /** Tháo sạch hàng chờ: mọi máy sẵn sàng, in xong hết (cho ca sau bắt đầu từ hàng trống). */
  const thaoHet = async () => { for (let i = 0; i < 40; i++) { const r = await nhan(TAT_CA); if (!r.j.lenh) return; await xong(r.j.lenh.id, true); } };
  const tomTat = () => A.goi('GET', IN + '/tom-tat', { ve: veNv });

  muc('[A] Chế độ 2 máy: phiếu pha chế ra máy BILL (A1)');
  await doan('A', async () => {
    KHOA = String((await A.goi('POST', IN + '/tram/khoa', { ve: A.vePos, body: { pin: PIN } })).j.khoa || '');
    const cd = await datTram(2, { bill: '192.168.1.4', tem: '192.168.1.5' });
    k('A0 chủ quán lưu 2 máy (bill + tem) → 200', cd.status === 200, moTa(cd));

    const o1 = await taoDon(2);
    const g1 = await guiIn({ order_id: o1, loai: ['bill', 'tem', 'pha_che'], so_lien: 1 });
    k('A1 2 máy: quầy gửi bill + tem + phiếu pha chế → 200, ba lệnh bill,tem,pha_che (không còn 400 KHONG_CO_MAY_PHA_CHE)',
      g1.status === 200 && g1.j.ids?.length === 3 && (await loaiCua(o1)) === 'bill,tem,pha_che', `${moTa(g1)} · ${await loaiCua(o1)}`);

    const b1 = await nhan({ bill: 'san_sang' });
    await xong(b1.j.lenh?.id, true);
    const b2 = await nhan({ bill: 'san_sang' });
    k('A2 máy bill sẵn sàng → nhận bill rồi PHIẾU PHA CHẾ, cả hai mang may = "bill" (trạm in vào địa chỉ máy bill)',
      b1.j.lenh?.loai === 'bill' && b1.j.lenh.may === 'bill' && b2.j.lenh?.loai === 'pha_che' && b2.j.lenh.may === 'bill', JSON.stringify([b1.j.lenh?.loai, b1.j.lenh?.may, b2.j.lenh?.loai, b2.j.lenh?.may]));
    await xong(b2.j.lenh?.id, true);
    const b3 = await nhan({ bill: 'san_sang' });
    k('A3 tem KHÔNG đi máy bill: còn lệnh tem chờ mà chỉ máy bill sẵn sàng → không nhận', b3.j.lenh === null, JSON.stringify(b3.j.lenh));
    const t1 = await nhan({ tem: 'san_sang' });
    k('A3b máy tem sẵn sàng → nhận tem, may = "tem"', t1.j.lenh?.loai === 'tem' && t1.j.lenh.may === 'tem', JSON.stringify(t1.j.lenh || {}).slice(0, 100));
    await xong(t1.j.lenh?.id, true);
    await thaoHet();

    const app = await taoDonApp();
    await nhan({});
    k('A4 đơn App ở 2 máy cũng có lệnh phiếu pha chế (Cài đặt in bật mặc định): bill,tem,pha_che', (await loaiCua(app)) === 'bill,tem,pha_che', await loaiCua(app));
    await thaoHet();

    // Máy bill hết giấy: bill VÀ phiếu pha chế cùng chờ — không mất lệnh, quầy thấy MỘT máy bill chặn 2 lệnh
    const o2 = await taoDon(1);
    await guiIn({ order_id: o2, loai: ['bill', 'pha_che'] });
    const hg = await nhan({ bill: 'het_giay', tem: 'san_sang' });
    const tt = await tomTat();
    k('A5 máy bill hết giấy: trạm không nhận lệnh nào; hai lệnh (bill + phiếu pha chế) còn "cho"; may_chan = [{ bill, het_giay, so 2 }] (một dòng theo MÁY)',
      !hg.j.lenh && (await lenhCua(o2)).every((l) => l.trang_thai === 'cho') && JSON.stringify(tt.j.may_chan) === JSON.stringify([{ may: 'bill', tt: 'het_giay', so: 2 }]), JSON.stringify([tt.j.may_chan, (await lenhCua(o2)).map((l) => l.trang_thai)]));
    const sau = await nhan({ bill: 'san_sang' });
    k('A5b có giấy lại → lệnh nằm chờ được in (bill trước), không mất', sau.j.lenh?.loai === 'bill', JSON.stringify(sau.j.lenh || {}).slice(0, 80));

    // Máy báo lỗi khi in phiếu pha chế: lệnh "loi", KHÔNG tự in lại (luật 5)
    await xong(sau.j.lenh?.id, true);
    const pc = await nhan({ bill: 'san_sang' });
    await xong(pc.j.lenh?.id, false, 'ket_giay');
    const lai = await nhan({ bill: 'san_sang' });
    const dsPc = (await lenhCua(o2)).filter((l) => l.loai === 'pha_che');
    k('A6 phiếu pha chế in lỗi trên máy bill → lệnh "loi" (mã ket_giay); trạm hỏi tiếp KHÔNG nhận lại nó, không có lệnh mới tự sinh',
      pc.j.lenh?.loai === 'pha_che' && !lai.j.lenh && dsPc.length === 1 && dsPc[0].trang_thai === 'loi' && dsPc[0].ma_loi === 'ket_giay', JSON.stringify([dsPc, lai.j.lenh]));
    await thaoHet();

    // K5: luồng hợp lệ ở 2 máy vẫn chạy; loại lạ vẫn bị chặn
    const o3 = await taoDon(1);
    const rB = await guiIn({ order_id: o3, loai: ['bill'] });
    const rT = await guiIn({ order_id: o3, loai: ['tem'] });
    const rPc = await guiIn({ order_id: o3, loai: ['pha_che'] });
    const rX = await guiIn({ order_id: o3, loai: ['xyz'] });
    const rR = await guiIn({ order_id: o3, loai: [] });
    k('A7 K5: 2 máy chỉ bill / chỉ tem / chỉ phiếu pha chế → 200, mỗi lần đúng một lệnh đúng loại; loại lạ / rỗng vẫn 400 LOAI_TO_SAI',
      rB.status === 200 && rT.status === 200 && rPc.status === 200 && (await loaiCua(o3)) === 'bill,tem,pha_che' && rX.j.code === 'LOAI_TO_SAI' && rR.j.code === 'LOAI_TO_SAI', [rB, rT, rPc, rX, rR].map(moTa).join(' | '));
    await thaoHet();
  });

  muc('[B] Chế độ 3 máy giữ nguyên (A2)');
  await doan('B', async () => {
    const cd = await datTram(3, { bill: '192.168.1.4', tem: '192.168.1.5', pc: '192.168.1.4' });   // cấu hình cũ: IP máy pha chế = IP máy bill
    const nc = await nhan({});
    k('B0 cấu hình cũ "3 máy, IP pha chế = IP bill": lưu 200; trạm nhận che_do 3 + ip.pc = ip.bill',
      cd.status === 200 && nc.j.cau_hinh?.che_do === 3 && nc.j.cau_hinh.ip?.pc === '192.168.1.4' && nc.j.cau_hinh.ip.bill === '192.168.1.4', JSON.stringify(nc.j.cau_hinh));
    const o4 = await taoDon(1);
    await guiIn({ order_id: o4, loai: ['bill', 'pha_che'] });
    const x1 = await nhan({ bill: 'san_sang', tem: 'san_sang' });
    await xong(x1.j.lenh?.id, true);
    const x2 = await nhan({ bill: 'san_sang', tem: 'san_sang' });
    k('B1 3 máy: máy bill sẵn sàng chỉ nhận bill (may = "bill"); phiếu pha chế KHÔNG đi máy bill — chờ máy "pc"',
      x1.j.lenh?.loai === 'bill' && x1.j.lenh.may === 'bill' && x2.j.lenh === null, JSON.stringify([x1.j.lenh?.loai, x2.j.lenh]));
    const tt = await tomTat();
    k('B1b 3 máy, trạm chưa báo máy pc: may_chan = [{ pc, mat_ket_noi, so 1 }] (đúng như trước)', JSON.stringify(tt.j.may_chan) === JSON.stringify([{ may: 'pc', tt: 'mat_ket_noi', so: 1 }]), JSON.stringify(tt.j.may_chan));
    const x3 = await nhan({ pc: 'san_sang' });
    k('B2 máy pc sẵn sàng → nhận phiếu pha chế, may = "pc"; mỗi tờ đúng MỘT lệnh (cấu hình trùng IP không sinh lệnh trùng)',
      x3.j.lenh?.loai === 'pha_che' && x3.j.lenh.may === 'pc' && (await loaiCua(o4)) === 'bill,pha_che', JSON.stringify([x3.j.lenh?.may, await loaiCua(o4)]));
    await xong(x3.j.lenh?.id, true);
    const app = await taoDonApp();
    await nhan({});
    k('B3 3 máy: đơn App vào hàng đủ bill,tem,pha_che (như cũ)', (await loaiCua(app)) === 'bill,tem,pha_che', await loaiCua(app));
    await thaoHet();

    // Đổi chế độ khi còn lệnh phiếu pha chế chờ: lệnh KHÔNG mất, đi theo chế độ mới
    const o5 = await taoDon(1);
    await guiIn({ order_id: o5, loai: ['pha_che'] });
    await datTram(2, { bill: '192.168.1.4', tem: '192.168.1.5' });
    const y1 = await nhan({ bill: 'san_sang' });
    k('B4 đổi 3 → 2 máy khi còn phiếu pha chế chờ: máy bill nhận nó (may = "bill"), không mất lệnh', y1.j.lenh?.loai === 'pha_che' && y1.j.lenh.may === 'bill', JSON.stringify(y1.j.lenh || {}).slice(0, 80));
    await xong(y1.j.lenh?.id, true);
    const o6 = await taoDon(1);
    await guiIn({ order_id: o6, loai: ['pha_che'] });
    await datTram(3, { bill: '192.168.1.4', tem: '192.168.1.5', pc: '192.168.1.6' });
    const y2 = await nhan({ bill: 'san_sang' });
    const y3 = await nhan({ pc: 'san_sang' });
    k('B4b đổi 2 → 3 máy khi còn phiếu pha chế chờ: máy bill KHÔNG nhận, máy pc nhận (may = "pc")', y2.j.lenh === null && y3.j.lenh?.loai === 'pha_che' && y3.j.lenh.may === 'pc', JSON.stringify([y2.j.lenh, y3.j.lenh?.may]));
    await xong(y3.j.lenh?.id, true);
  });

  muc('[C] Màn Trạm in (A3)');
  await doan('C', async () => {
    const man = doc(path.join(CS, 'pages', 'TramIn', 'index.jsx'));
    k('C1 màn Trạm in: dòng "Phiếu pha chế in ra máy bill" hiện CHỈ khi chọn 2 máy (cheDo === 2) — đúng MỘT dòng JSX nguyên vẹn (không nằm trong comment / display:none / && false)', /^ *\{cheDo === 2 && <div style=\{\{ marginTop: 6, fontSize: 14 \}\}>Phiếu pha chế in ra máy bill<\/div>\}$/m.test(man), 'không thấy dòng gắn với cheDo === 2');
    k('C2 màn Trạm in: ô địa chỉ máy phiếu pha chế vẫn chỉ ở 3 máy (không đổi)', /\{cheDo === 3 && oIp\('pc'/.test(man));
  });
}

main().catch((e) => { k('bài sập', false, e.stack); }).finally(() => {
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
});
