#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DONG-Y-1 — khách đồng ý Chính sách riêng tư (NĐ 356/2025): sổ CHỈ THÊM pos_kh_dong_y · dong_y_chinh_sach ở xac-minh ·
 *  dong_y_phien_ban ở GET /toi · POST /toi/dong-y · sao lưu có bảng, khôi phục bằng file bị chặn.
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ trên code chưa vá (chưa có bảng, trường, cửa). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho:  node cong_cu/thu_DONGY1.js   — đột biến: --may-chu <bản sao>/server (viec/DONG-Y-1/dot_bien.py).
 *  Khuôn thu_MATKHAU1.js: database.js thật + libsql trên file kho TẠM; chỉ thay ketNoiKho (P8). TZ=UTC (Render chạy UTC).
 *  Luật một cho ba cửa (chủ quán 02.12 Q1): chỉ ghi khi số bản LỚN HƠN số đang lưu.
 *  T2g / T2h: bọc beginTransaction TRƯỚC khi nạp route (maKhach.js lấy hàm lúc nạp) — commit ném một lần → không được còn dòng nào.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_dongy1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_dongy1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_dongy1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_dongy1';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const thu = async (ten, f) => { try { await f(); } catch (e) { noiLai(); k(`${ten} (bài sập giữa chừng)`, false, e.message); } };
const DANG_GIO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/;
const BANG = 'pos_kh_dong_y';

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  // T2g / T2h: commit hỏng MỘT lần theo cờ — bọc trước khi route / maKhach.js nạp hàm
  // T2i: câu ghi sổ đồng ý BÊN TRONG giao dịch ném một lần — bản ghi ngoài giao dịch / SAU commit không đi qua tx.run nên khách vẫn được tạo → ĐỎ
  // (soát vòng 1: chỉ làm hỏng commit thì bản "ghi sau commit" SỐNG).
  const hongCommit = { bat: false, da: 0 };
  const hongGhiSo = { bat: false, da: 0 };
  // T3f: quầy tạo khách CÙNG SĐT ngay lúc App mở giao dịch (sau khi xacMinhMa đã đọc "chưa là khách") → taoKhach trả trung → phải ghi dang_nhap
  const chenTrung = { sdt: null };
  const btGoc = db.beginTransaction;
  db.beginTransaction = async (...a) => {
    if (chenTrung.sdt) {
      const sdt = chenTrung.sdt; chenTrung.sdt = null;
      await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Quầy Tạo Cùng Lúc', getNow()]);
    }
    const tx = await btGoc(...a);
    if (hongCommit.bat) {
      hongCommit.bat = false;
      tx.commit = async () => { hongCommit.da++; throw new Error('commit hỏng (giả)'); };
    }
    const runGoc = tx.run;
    tx.run = async (sql, args) => {
      if (hongGhiSo.bat && /INSERT INTO pos_kh_dong_y\b/.test(sql)) { hongGhiSo.bat = false; hongGhiSo.da++; throw new Error('ghi sổ hỏng (giả)'); }
      return runGoc.call(tx, sql, args);
    };
    return tx;
  };
  // T4c: RÀO tất định — đang bật thì MỌI câu đọc chạm sổ (`FROM pos_kh_dong_y`, qua queryOne lẫn query — không bám câu SQL của bản vá) chờ tới khi
  // đủ `can` câu cùng chờ (hoặc 3 s) rồi mới chạy. Code đúng (điều kiện nằm trong câu INSERT, đi qua run) không đọc trước khi ghi; code "đọc rồi mới
  // ghi" thì cả 10 lượt đều thấy số cũ → 10 dòng. Kho thử cục bộ chạy yêu cầu nối nhau — không rào thì khe đua không lộ (K3). Bọc trước khi route nạp hàm.
  const rao = { bat: false, can: 10, cho: [] };
  const choRao = async (sql) => {
    if (!rao.bat || !/\bFROM\s+pos_kh_dong_y\b/i.test(sql)) return;
    await new Promise((ok) => {
      rao.cho.push(ok);
      if (rao.cho.length >= rao.can) { rao.cho.forEach((f) => f()); rao.cho = []; }
      setTimeout(ok, 3000);
    });
  };
  const qoGoc = db.queryOne, qGoc = db.query;
  db.queryOne = async (sql, a) => { await choRao(sql); return qoGoc(sql, a); };
  db.query = async (sql, a) => { await choRao(sql); return qGoc(sql, a); };
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/pos/customers', require(R('customers.js')));
  app.use('/api/pos/v2/customers', require(R('customers-v2.js')));
  app.use('/api/pos/backup', require(R('backup.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  let soSdt = 0, soIp = 0;
  const sdtMoi = () => '09' + String(52000000 + (++soSdt)).padStart(8, '0');
  const goi = async (method, url, body, o = {}) => {
    const headers = { 'X-Forwarded-For': o.ip || `10.7.${Math.floor(++soIp / 250)}.${soIp % 250 + 1}` };
    let than;
    if (body instanceof FormData) than = body;
    else if (body !== undefined) { headers['Content-Type'] = 'application/json'; than = JSON.stringify(body); }
    if (o.tk) headers.Authorization = 'Bearer ' + o.tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: than });
      const tho = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(tho.toString('utf8')); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  // OTP-QUAY-2: chủ quán cấp mã cho số đã có tài khoản phải nhập PIN chủ quán → mã thử lấy qua bước ghi của chủ quán (không kiểm); luật mới khoá ở ca T0
  const capMa = async (sdt) => String((await require(path.join(GOC, 'server', 'utils', 'maKhach.js')).capMaQuay(sdt, 'chu_thu', '127.0.0.1')).ma);
  const xacMinh = (than) => goi('POST', '/kh/dang-nhap/xac-minh', than);
  const khach = (sdt) => db.queryOne('SELECT * FROM pos_customers WHERE phone = ?', [sdt]);
  const maCuoi = (sdt) => db.queryOne('SELECT so_lan_thu, dung_luc FROM pos_kh_ma_dang_nhap WHERE sdt = ? ORDER BY id DESC LIMIT 1', [sdt]);
  // Câu đọc sổ: database.js in lỗi "no such table" trên gốc — tắt tiếng trong lúc đọc
  const imDoc = async (f) => { imLang(); try { return await f(); } finally { noiLai(); } };
  const dong = (id) => imDoc(() => db.query(`SELECT * FROM ${BANG} WHERE khach_id = ? ORDER BY id`, [id]).catch(() => null));   // null = chưa có bảng
  const demTat = async () => Number((await imDoc(() => db.queryOne(`SELECT COUNT(*) AS n FROM ${BANG}`).catch(() => ({ n: -1 })))).n);
  const toi = async (tk) => goi('GET', '/kh/toi', undefined, { tk });
  const dongY = (tk, than) => goi('POST', '/kh/toi/dong-y', than, { tk });
  const MOI = { ten: 'Khách Đồng Ý', xung_ho: 'chi' };
  // Khách MỚI qua mã quầy; them = trường thêm của thân xac-minh → { sdt, r, kh, tk }
  const dangKy = async (them = {}, sdt = sdtMoi()) => {
    const r = await xacMinh({ sdt, ma: await capMa(sdt), ...MOI, ...them });
    return { sdt, r, kh: await khach(sdt), tk: r.j.token };
  };
  const dangNhap = async (sdt, them = {}) => xacMinh({ sdt, ma: await capMa(sdt), ...them });
  const lechGiay = async (t) => Number((await db.queryOne("SELECT ABS(strftime('%s', ?) - strftime('%s', ?)) AS d", [t, getNow()])).d);
  const tom = (ds) => (ds === null ? 'chưa có bảng' : JSON.stringify(ds.map((d) => [d.phien_ban, d.nguon])));

  muc('[T1] bảng sổ chỉ-thêm (A1) + một nơi ghi (A2)');
  await thu('T1a', async () => {
    const cot = (await db.query(`PRAGMA table_info(${BANG})`)).map((c) => c.name).sort();
    const dsCm = await db.query(`PRAGMA index_list(${BANG})`);
    let coCm = false;
    for (const cm of dsCm) {
      const c = (await db.query(`PRAGMA index_info(${cm.name})`)).map((x) => x.name);
      if (c.length === 1 && c[0] === 'khach_id') coCm = true;
    }
    k('T1a bảng có ĐÚNG 5 cột id · khach_id · luc · nguon · phien_ban (không SĐT / tên) + chỉ mục theo khach_id',
      JSON.stringify(cot) === '["id","khach_id","luc","nguon","phien_ban"]' && coCm, `${cot.join(',')} · chỉ mục khach_id: ${coCm}`);
    const chen = (pb, ng) => imDoc(() => db.run(`INSERT INTO ${BANG} (khach_id, phien_ban, luc, nguon) VALUES (?, ?, ?, ?)`, [999999, pb, getNow(), ng]).then(() => 'qua', () => 'chan'));
    const kq = [await chen(0, 'dang_ky'), await chen(10000, 'dang_ky'), await chen(3, 'la'), await chen(1, 'dang_ky'), await chen(9999, 'cua_dong_y')];
    await imDoc(() => db.run(`DELETE FROM ${BANG} WHERE khach_id = 999999`).catch(() => {}));   // dọn dòng thử của bài (không phải code máy chủ)
    k('T1a CHECK: phien_ban 0 / 10000 và nguon lạ bị CSDL chặn; 1 / 9999 qua', kq.join(',') === 'chan,chan,chan,qua,qua', kq.join(','));
  });
  await thu('T1b', async () => {
    const ds = [];
    const di = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== 'node_modules') di(p); } else if (e.name.endsWith('.js')) ds.push(p);
    } };
    di(MAY_CHU);
    const cam = /(UPDATE\s+pos_kh_dong_y\b|DELETE\s+FROM\s+pos_kh_dong_y\b|REPLACE\s+INTO\s+pos_kh_dong_y\b|DROP\s+TABLE\s+(IF\s+EXISTS\s+)?pos_kh_dong_y\b)/i;
    const viPham = ds.filter((p) => cam.test(fs.readFileSync(p, 'utf8'))).map((p) => path.relative(MAY_CHU, p));
    const nhac = ds.filter((p) => fs.readFileSync(p, 'utf8').includes(BANG)).map((p) => path.relative(MAY_CHU, p)).sort();
    const CHO = ['ban_that/bang.js', 'nang_cap/048_dong_y_chinh_sach.js', 'routes/backup.js', 'utils/dongY.js'];
    const dongYJs = path.join(MAY_CHU, 'utils', 'dongY.js');
    const coGhi = fs.existsSync(dongYJs) && /INSERT INTO pos_kh_dong_y\b/.test(fs.readFileSync(dongYJs, 'utf8'));
    k('T1b không câu UPDATE / DELETE / REPLACE / DROP nào vào pos_kh_dong_y trong server/', viPham.length === 0, viPham.join(', '));
    k('T1b tên bảng CHỈ ở bước 048, backup.js, danh sách GIỮ của nút Bán thật (ban_that/bang.js), utils/dongY.js (routes/kh + maKhach.js gọi hàm chung) và dongY.js có câu INSERT',
      JSON.stringify(nhac) === JSON.stringify(CHO) && coGhi, nhac.join(', '));
  });

  muc('[T2] đăng ký khách MỚI qua xac-minh (B1)');
  let A = null;
  await thu('T2a', async () => {
    A = await dangKy({ dong_y_chinh_sach: 3 });
    const ds = await dong(A.kh?.id);
    k('T2a SĐT mới + dong_y_chinh_sach 3 → 200, ĐÚNG 1 dòng { phien_ban 3, nguon dang_ky }', la(A.r, 200) && ds?.length === 1 && ds[0].phien_ban === 3 && ds[0].nguon === 'dang_ky',
      `${moTa(A.r)} · ${tom(ds)}`);
    k('T2a luc dạng getNow (YYYY-MM-DDTHH:mm:ss, giờ VN) lệch ≤ 5 s', !!ds?.length && DANG_GIO.test(ds[0].luc) && await lechGiay(ds[0].luc) <= 5, ds?.[0]?.luc);
    const t = await toi(A.tk);
    k('T2a GET /toi → dong_y_phien_ban 3', la(t, 200) && t.j.khach?.dong_y_phien_ban === 3, `${moTa(t)} · ${t.j.khach?.dong_y_phien_ban}`);
  });
  await thu('T2b', async () => {
    const B = await dangKy();
    const ds = await dong(B.kh?.id);
    const t = await toi(B.tk);
    k('T2b SĐT mới KHÔNG gửi trường (App cũ) → 200, tạo khách, 0 dòng, /toi dong_y_phien_ban null (có khoá)', la(B.r, 200) && !!B.kh && ds?.length === 0
      && la(t, 200) && 'dong_y_phien_ban' in (t.j.khach || {}) && t.j.khach.dong_y_phien_ban === null, `${moTa(B.r)} · ${tom(ds)} · ${JSON.stringify(t.j.khach?.dong_y_phien_ban)}`);
  });
  await thu('T2c', async () => {
    const sdt = sdtMoi(), ma = await capMa(sdt);
    const SAI = ['1', 0, 10000, 1.5, -1, null, {}, [], true];
    const kq = [];
    for (const v of SAI) kq.push(await xacMinh({ sdt, ma, ...MOI, dong_y_chinh_sach: v }));
    const m = await maCuoi(sdt);
    k(`T2c SĐT mới + mã đúng + ${SAI.length} giá trị sai ("1", 0, 10000, 1.5, -1, null, {}, [], true) → mỗi lần 400 YEU_CAU_KHONG_HOP_LE`,
      kq.every((r) => la(r, 400, 'YEU_CAU_KHONG_HOP_LE')), kq.map(moTa).join(' | '));
    k('T2c sau các lần sai: KHÔNG có khách, mã KHÔNG tốn lượt (so_lan_thu 0), chưa dùng', !(await khach(sdt)) && Number(m?.so_lan_thu) === 0 && m?.dung_luc === null,
      JSON.stringify(m));
    const r = await xacMinh({ sdt, ma, ...MOI, dong_y_chinh_sach: 2 });
    const ds = await dong((await khach(sdt))?.id);
    k('T2c gửi lại CÙNG mã với số đúng → 200, 1 dòng dang_ky 2 (luồng hợp lệ không bị chặn)', la(r, 200) && ds?.length === 1 && ds[0].phien_ban === 2, `${moTa(r)} · ${tom(ds)}`);
  });
  await thu('T2d', async () => {
    const sdt = sdtMoi(), ma = await capMa(sdt), truoc = await demTat();
    const r = await xacMinh({ sdt, ma, dong_y_chinh_sach: 4 });
    k('T2d SĐT mới + số đúng nhưng thiếu tên → CAN_TEN, chưa có khách, sổ không thêm dòng', la(r, 400, 'CAN_TEN') && !(await khach(sdt)) && truoc >= 0
      && await demTat() === truoc, `${moTa(r)} · dòng ${truoc} → ${await demTat()}`);
  });
  await thu('T2e', async () => {
    const sdt = sdtMoi(), ma = await capMa(sdt);
    const r = await xacMinh({ sdt, ma: ma === '000000' ? '111111' : '000000', ...MOI, dong_y_chinh_sach: 'x' });
    k('T2e SĐT mới + mã SAI + số sai kiểu → MA_SAI (400 mới chỉ người cầm mã đúng thấy)', la(r, 400, 'MA_SAI'), moTa(r));
  });
  await thu('T2f', async () => {
    const P = await dangKy({ dong_y_chinh_sach: 1 }), Q = await dangKy({ dong_y_chinh_sach: 9999 });
    const dp = await dong(P.kh?.id), dq = await dong(Q.kh?.id);
    k('T2f ngưỡng: 1 và 9999 qua (mỗi khách 1 dòng đúng số)', la(P.r, 200) && la(Q.r, 200) && dp?.length === 1 && dp[0].phien_ban === 1 && dq?.length === 1 && dq[0].phien_ban === 9999,
      `${moTa(P.r)} ${tom(dp)} · ${moTa(Q.r)} ${tom(dq)}`);
  });
  await thu('T2g', async () => {
    const sdt = sdtMoi(), ma = await capMa(sdt), truoc = await demTat();
    hongCommit.bat = true; hongCommit.da = 0;
    const r = await xacMinh({ sdt, ma, ...MOI, dong_y_chinh_sach: 6 });
    hongCommit.bat = false;
    k('T2g giao dịch tạo khách hỏng lúc commit → 500, KHÔNG có khách VÀ sổ KHÔNG thêm dòng (bản "ghi SAU commit" do T2i bắt)',
      r.status === 500 && hongCommit.da === 1 && !(await khach(sdt)) && truoc >= 0 && await demTat() === truoc, `${moTa(r)} · commit hỏng ${hongCommit.da} · dòng ${truoc} → ${await demTat()}`);
  });

  await thu('T2i', async () => {
    const sdt = sdtMoi(), ma = await capMa(sdt), truoc = await demTat();
    hongGhiSo.bat = true; hongGhiSo.da = 0;
    const r = await xacMinh({ sdt, ma, ...MOI, dong_y_chinh_sach: 6 });
    hongGhiSo.bat = false;
    const m = await maCuoi(sdt);
    k('T2i câu ghi sổ TRONG giao dịch hỏng → 500, KHÔNG có khách, mã chưa dùng, sổ không thêm dòng (ghi cùng giao dịch tạo khách, không phải sau commit)',
      r.status === 500 && hongGhiSo.da === 1 && !(await khach(sdt)) && m?.dung_luc === null && truoc >= 0 && await demTat() === truoc,
      `${moTa(r)} · lần ghi sổ trong giao dịch ${hongGhiSo.da} · khách ${!!(await khach(sdt))} · ${JSON.stringify(m)}`);
  });

  muc('[T3] khách CŨ đăng nhập bằng mã (B1)');
  await thu('T0', async () => {
    const B = await dangKy();
    const r = await goi('POST', '/pos/kh/cap-ma', { sdt: B.sdt }, { tk: tkChu });
    k('T0 OTP-QUAY-2: chủ quán cấp mã cho khách CŨ không kèm PIN → 400 CAN_PIN (pin: chu_quan), không có mã',
      la(B.r, 200) && la(r, 400, 'CAN_PIN') && r.j.pin === 'chu_quan' && r.j.ma === undefined, `${moTa(B.r)} · ${moTa(r)} · ${r.j.pin}`);
  });
  await thu('T3a', async () => {
    const B = await dangKy();
    const r1 = await dangNhap(B.sdt, { dong_y_chinh_sach: 5 });
    const d1 = await dong(B.kh?.id);
    k('T3a khách cũ + mã đúng + 5 → 200, thêm 1 dòng { 5, dang_nhap }', la(r1, 200) && d1?.length === 1 && d1[0].phien_ban === 5 && d1[0].nguon === 'dang_nhap', `${moTa(r1)} · ${tom(d1)}`);
    const r2 = await dangNhap(B.sdt, { dong_y_chinh_sach: 5 }), r3 = await dangNhap(B.sdt, { dong_y_chinh_sach: 3 });
    const d2 = await dong(B.kh?.id);
    k('T3a đăng nhập lại gửi CÙNG số / số NHỎ hơn → 200, không thêm dòng (Q1: chỉ ghi khi lớn hơn)', la(r2, 200) && la(r3, 200) && d2?.length === 1, `${moTa(r2)} ${moTa(r3)} · ${tom(d2)}`);
    const r4 = await dangNhap(B.sdt, { dong_y_chinh_sach: 6 });
    const d3 = await dong(B.kh?.id);
    k('T3a đăng nhập gửi số LỚN hơn (6) → thêm dòng { 6, dang_nhap }', la(r4, 200) && d3?.length === 2 && d3[1].phien_ban === 6 && d3[1].nguon === 'dang_nhap', tom(d3));
  });
  await thu('T3b', async () => {
    const B = await dangKy({ dong_y_chinh_sach: 2 });
    const rs = [await dangNhap(B.sdt, { dong_y_chinh_sach: 'x' }), await dangNhap(B.sdt, { dong_y_chinh_sach: null }), await dangNhap(B.sdt, { dong_y_chinh_sach: 10000 })];
    const ds = await dong(B.kh?.id);
    k('T3b khách cũ gửi sai kiểu ("x", null, 10000) → vẫn 200 + token, không thêm dòng', rs.every((r) => la(r, 200) && !!r.j.token) && ds?.length === 1,
      `${rs.map(moTa).join(' ')} · ${tom(ds)}`);
  });
  await thu('T3c', async () => {
    const B = await dangKy({ abc: 1, dong_y: 5 });
    const ds = await dong(B.kh?.id);
    k('T3c trường lạ khác (abc, dong_y) → bỏ qua như hôm nay: 200, 0 dòng', la(B.r, 200) && ds?.length === 0, `${moTa(B.r)} · ${tom(ds)}`);
  });
  await thu('T2h', async () => {
    const B = await dangKy({ dong_y_chinh_sach: 1 });
    const ma = await capMa(B.sdt);
    hongCommit.bat = true; hongCommit.da = 0;
    const r = await xacMinh({ sdt: B.sdt, ma, dong_y_chinh_sach: 7 });
    hongCommit.bat = false;
    const ds = await dong(B.kh?.id), m = await maCuoi(B.sdt);
    k('T2h khách cũ: giao dịch chiếm mã hỏng lúc commit → 500, mã chưa dùng, KHÔNG thêm dòng dang_nhap',
      r.status === 500 && hongCommit.da === 1 && m?.dung_luc === null && ds?.length === 1, `${moTa(r)} · ${tom(ds)} · ${JSON.stringify(m)}`);
  });
  await thu('T3d', async () => {
    const sdt = sdtMoi();
    const q = await goi('POST', '/pos/customers', { phone: sdt, name: 'Khách Quầy Tạo' }, { tk: tkChu });
    const kh = await khach(sdt);
    const tk = jwt.sign({ loai: 'kh', id: kh?.id }, process.env.KH_JWT_SECRET, { expiresIn: '1h' });
    const t = await toi(tk);
    k('T3d khách quầy tạo hộ (POST /api/pos/customers — taoKhach chung) → /toi dong_y_phien_ban null, sổ 0 dòng', (q.status === 200 || q.status === 201) && !!kh && la(t, 200)
      && 'dong_y_phien_ban' in (t.j.khach || {}) && t.j.khach.dong_y_phien_ban === null && (await dong(kh?.id))?.length === 0, `${moTa(q)} · ${moTa(t)} · ${JSON.stringify(t.j.khach?.dong_y_phien_ban)}`);
    const r = await dangNhap(sdt, { dong_y_chinh_sach: 2 });
    const ds = await dong(kh?.id);
    k('T3d lần đầu đăng nhập App gửi 2 → dòng { 2, dang_nhap } (không phải dang_ky)', la(r, 200) && ds?.length === 1 && ds[0].phien_ban === 2 && ds[0].nguon === 'dang_nhap', `${moTa(r)} · ${tom(ds)}`);
  });

  await thu('T3e', async () => {
    // phiếu D1 "khách quầy tạo (customers-v2)": customers-v2 không có cửa tạo riêng — tạo khách qua chacCoKhach khi quầy sửa địa chỉ SĐT chưa là khách
    const sdt = sdtMoi();
    const q = await goi('PUT', `/pos/v2/customers/${sdt}/address`, { address: 'Số 2 Phố Quầy' }, { tk: tkChu });
    const kh = await khach(sdt);
    const tk = jwt.sign({ loai: 'kh', id: kh?.id }, process.env.KH_JWT_SECRET, { expiresIn: '1h' });
    const t = await toi(tk);
    k('T3e khách tạo qua customers-v2 (quầy sửa địa chỉ SĐT mới) → /toi dong_y_phien_ban null, sổ 0 dòng', q.status === 200 && !!kh && la(t, 200)
      && 'dong_y_phien_ban' in (t.j.khach || {}) && t.j.khach.dong_y_phien_ban === null && (await dong(kh?.id))?.length === 0, `${moTa(q)} · ${moTa(t)}`);
  });

  await thu('T3f', async () => {
    const sdt = sdtMoi(), ma = await capMa(sdt);
    chenTrung.sdt = sdt;
    const r = await xacMinh({ sdt, ma, ...MOI, dong_y_chinh_sach: 3 });
    chenTrung.sdt = null;
    const kh = await khach(sdt), ds = await dong(kh?.id);
    k('T3f quầy tạo CÙNG SĐT lúc App đang đăng ký (taoKhach trả trùng) → 200, đăng nhập vào khách quầy, dòng { 3, dang_nhap } (không phải dang_ky)',
      la(r, 200) && kh?.name === 'Quầy Tạo Cùng Lúc' && ds?.length === 1 && ds[0].phien_ban === 3 && ds[0].nguon === 'dang_nhap', `${moTa(r)} · ${kh?.name} · ${tom(ds)}`);
  });

  muc('[T4] POST /toi/dong-y (B3)');
  await thu('T4a', async () => {
    const B = await dangKy({ dong_y_chinh_sach: 2 });
    const r1 = await dongY(B.tk, { phien_ban: 4 });
    const d1 = await dong(B.kh?.id);
    k('T4a lớn hơn (4 > 2) → 200 { success, dong_y_phien_ban 4 }, thêm dòng { 4, cua_dong_y }', la(r1, 200) && r1.j.success === true && r1.j.dong_y_phien_ban === 4
      && d1?.length === 2 && d1[1].phien_ban === 4 && d1[1].nguon === 'cua_dong_y', `${moTa(r1)} · ${JSON.stringify(r1.j)} · ${tom(d1)}`);
    const r2 = await dongY(B.tk, { phien_ban: 4 }), r3 = await dongY(B.tk, { phien_ban: 3 });
    const d2 = await dong(B.kh?.id);
    k('T4a bằng (4) / nhỏ hơn (3) → 200, trả số đang lưu 4, không thêm dòng', la(r2, 200) && r2.j.dong_y_phien_ban === 4 && la(r3, 200) && r3.j.dong_y_phien_ban === 4 && d2?.length === 2,
      `${moTa(r2)} ${r2.j.dong_y_phien_ban} · ${moTa(r3)} ${r3.j.dong_y_phien_ban} · ${tom(d2)}`);
    const t = await toi(B.tk);
    k('T4a /toi → 4', t.j.khach?.dong_y_phien_ban === 4, JSON.stringify(t.j.khach?.dong_y_phien_ban));
  });
  await thu('T4b', async () => {
    const B = await dangKy();
    const SAI = [{ phien_ban: '2' }, { phien_ban: 0 }, { phien_ban: 10000 }, { phien_ban: 1.5 }, { phien_ban: null }, { phien_ban: [] }, {}, undefined];
    const rs = [];
    for (const than of SAI) rs.push(await dongY(B.tk, than));
    k(`T4b sai kiểu / ngoài khoảng / thiếu (${SAI.length} thân) → 400 YEU_CAU_KHONG_HOP_LE, 0 dòng`, rs.every((r) => la(r, 400, 'YEU_CAU_KHONG_HOP_LE'))
      && (await dong(B.kh?.id))?.length === 0, rs.map(moTa).join(' | '));
    const r = await dongY(B.tk, { phien_ban: 1 }), r2 = await dongY(B.tk, { phien_ban: 9999 });
    k('T4b ngưỡng 1 rồi 9999 qua → 9999', la(r, 200) && r.j.dong_y_phien_ban === 1 && la(r2, 200) && r2.j.dong_y_phien_ban === 9999, `${moTa(r)} ${moTa(r2)}`);
  });
  await thu('T4c', async () => {
    const B = await dangKy();
    rao.bat = true;
    const rs = await Promise.all(Array.from({ length: 10 }, () => dongY(B.tk, { phien_ban: 8 }))).finally(() => { rao.bat = false; });
    const ds = await dong(B.kh?.id);
    k('T4c 10 lần gửi SONG SONG cùng số 8 → mọi lần 200 trả 8, đúng 1 dòng', rs.every((r) => la(r, 200) && r.j.dong_y_phien_ban === 8) && ds?.length === 1,
      `${[...new Set(rs.map(moTa))].join(' ')} · ${tom(ds)}`);
  });
  await thu('T4d', async () => {
    const r1 = await dongY(null, { phien_ban: 1 }), r2 = await dongY('sai.token.x', { phien_ban: 1 });
    k('T4d không token / token sai → 401 KH_TOKEN_SAI', la(r1, 401, 'KH_TOKEN_SAI') && la(r2, 401, 'KH_TOKEN_SAI'), `${moTa(r1)} · ${moTa(r2)}`);
  });
  await thu('T4e', async () => {
    const P = await dangKy(), Q = await dangKy();
    const r = await dongY(P.tk, { phien_ban: 4, khach_id: Q.kh?.id, id: Q.kh?.id, sdt: Q.sdt, phone: Q.sdt });
    const dp = await dong(P.kh?.id), dq = await dong(Q.kh?.id);
    const tq = await toi(Q.tk);
    k('T4e khách A gửi kèm khach_id / sdt của B → dòng ghi cho A; B không có dòng, /toi của B vẫn null', la(r, 200) && dp?.length === 1 && dq?.length === 0
      && tq.j.khach?.dong_y_phien_ban === null, `${moTa(r)} · A ${tom(dp)} · B ${tom(dq)}`);
  });
  await thu('T4f', async () => {
    // chiều ĐỌC (LUAT §4, soát vòng 2): A đã đồng ý 4, B đồng ý 7 — A gửi khach_id / id / sdt / phone của B trên query → /toi vẫn trả số của A
    const P = await dangKy({ dong_y_chinh_sach: 4 }), Q = await dangKy({ dong_y_chinh_sach: 7 });
    const q = new URLSearchParams({ khach_id: String(Q.kh?.id), id: String(Q.kh?.id), sdt: Q.sdt, phone: Q.sdt });
    const t = await goi('GET', `/kh/toi?${q}`, undefined, { tk: P.tk });
    k('T4f khách A đọc /toi kèm khach_id / id / sdt / phone của B trên query → dong_y_phien_ban của A (4), không phải của B (7)',
      la(t, 200) && t.j.khach?.dong_y_phien_ban === 4 && t.j.khach?.sdt === P.sdt, `${moTa(t)} · ${JSON.stringify(t.j.khach?.dong_y_phien_ban)}`);
  });

  muc('[T5] trả ra (B2)');
  await thu('T5a', async () => {
    const B = await dangKy({ dong_y_chinh_sach: 3 });
    const s = await goi('PUT', '/kh/toi', { ten: 'Khách Sửa Tên' }, { tk: B.tk });
    k('T5a xac-minh và PUT /toi KHÔNG có dong_y_phien_ban (hoSo không đổi)', la(B.r, 200) && la(s, 200) && !('dong_y_phien_ban' in (B.r.j.khach || {}))
      && !('dong_y_phien_ban' in (s.j.khach || {})), `${Object.keys(B.r.j.khach || {})} · ${Object.keys(s.j.khach || {})}`);
  });

  muc('[T6] sao lưu (C1)');
  await thu('T6a', async () => {
    const x = await goi('GET', '/pos/backup/export-all', undefined, { tk: tkChu });
    const wb = x.status === 200 ? XLSX.read(x.tho, { type: 'buffer' }) : null;
    const trang = wb ? wb.SheetNames.find((s) => /đồng ý/i.test(s)) : null;
    k('T6a "Sao lưu toàn bộ" có trang sổ đồng ý (bảng pos_kh_dong_y)', !!trang && XLSX.utils.sheet_to_json(wb.Sheets[trang]).length > 0, `${moTa(x)} · ${trang}`);
    const truoc = await demTat();
    const tep = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(tep, XLSX.utils.json_to_sheet([{ id: 1, khach_id: 1, phien_ban: 1, luc: getNow(), nguon: 'dang_ky' }]), trang || 'Sổ đồng ý chính sách App');
    const f = new FormData();
    f.append('file', new Blob([XLSX.write(tep, { type: 'buffer', bookType: 'xlsx' })]), 'sl.xlsx');
    // KHOIPHUC-1: trang tiền chỉ vào máy TRỐNG — ca này là máy ĐANG BÁN (một đơn), như nó vốn ngầm định; gỡ đơn sau ca
    const donBan = "INSERT INTO pos_orders (code, total, payment_method, status, payment_status, created_at) VALUES ('DY1-BAN', 0, 'cash', 'completed', 'paid', '2026-12-01T00:00:00')";
    await imDoc(() => db.run(donBan));
    const r = await goi('POST', '/pos/backup/restore', f, { tk: tkChu });
    await imDoc(() => db.run("DELETE FROM pos_orders WHERE code = 'DY1-BAN'"));
    k('T6a khôi phục file có trang sổ đồng ý (có dòng) → 400 KHOI_PHUC_TRANG_TIEN_BI_CHAN, số dòng trong sổ không đổi', la(r, 400, 'KHOI_PHUC_TRANG_TIEN_BI_CHAN')
      && truoc > 0 && await demTat() === truoc, `${moTa(r)} · dòng ${truoc} → ${await demTat()}`);
    const r2 = await goi('POST', '/pos/backup/restore', f, { tk: tkChu });
    k('T6b (KHOIPHUC-1) cùng tệp, máy TRỐNG → 400 KHOI_PHUC_TEP_KHONG_DU (sổ tiền chỉ từ tệp "Sao lưu toàn bộ"), số dòng trong sổ không đổi',
      la(r2, 400, 'KHOI_PHUC_TEP_KHONG_DU') && await demTat() === truoc, `${moTa(r2)} · dòng ${truoc} → ${await demTat()}`);
  });

  muc('[T7] luồng hợp lệ (K5)');
  await thu('T7', async () => {
    const B = await dangKy({ dong_y_chinh_sach: 1 });
    const r = await dangNhap(B.sdt);
    k('T7 khách cũ đăng nhập mã KHÔNG gửi trường → 200 + token, không thêm dòng', la(r, 200) && !!r.j.token && (await dong(B.kh?.id))?.length === 1, moTa(r));
  });

  sv.close();
  ket();
}

function ket() {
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
