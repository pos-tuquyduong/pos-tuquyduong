#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ ND-HEN-1 — hẹn giờ đăng nội dung App (/api/nd bản 2): POST /cap-nhat có `luc`, GET / DELETE /hen, nhịp server/nd/hen.js, bước 116,
 *  nhật ký, xuất / nhập, sao lưu, hợp đồng v2.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_NDHEN1.js [--goc <thư mục có server/ (bản sao đột biến)>]
 *  Máy chủ THẬT (server/index.js, TZ=UTC như Render) trên kho TẠM; nhịp chạy trong tiến trình bài thử với đồng hồ TRUYỀN VÀO, cùng tệp kho đó
 *  (hai tiến trình thật tranh nhau). Lịch hẹn cách nhiều ngày nên nhịp thật 60 giây của máy chủ không chạm; riêng [B] tắt / bật máy chủ thật.
 *  Các ca P1 phải XANH cả trên gốc: không gửi `luc` thì trả lời giống từng byte (chuỗi viết tay chép từ gốc).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const GOC = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const SV = path.join(iG > 0 ? path.resolve(process.argv[iG + 1]) : GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_ndhen1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.env.JWT_SECRET = 'thu_ndhen1_' + crypto.randomBytes(8).toString('hex');
const nm = (m) => require(path.join(GOC, 'node_modules', m));
const jwt = nm('jsonwebtoken');
const XLSX = nm('xlsx');
const { createClient } = nm('@libsql/client');

let dat = 0, hong = 0;
const logGoc = console.log;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ✓ ${ten}`); } else { hong++; logGoc(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 400) : ''}`); }
};
const muc = (t) => logGoc('\n' + t);
const doan = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten} — sập`, false, e.stack ? e.stack.split('\n').slice(0, 2).join(' ') : e); } };
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const s = (x) => JSON.stringify(x);
const moTa = (r) => `HTTP ${r?.status}${r?.j?.code ? ' · ' + r.j.code : ''}${r?.j?.error ? ' · ' + r.j.error : ''}`;
const cho = (ms) => new Promise((r) => setTimeout(r, ms));

// ── giờ Việt Nam tính TAY (UTC + 7 giờ), không dùng hàm của máy chủ ──
const NGAY = 86400;
const gioVn = (giay = 0) => new Date(Date.now() + 7 * 3600e3 + giay * 1000).toISOString().slice(0, 19);
const cong = (luc, giay) => new Date(Date.parse(luc + 'Z') + giay * 1000).toISOString().slice(0, 19);
const MAI = cong(gioVn(3 * NGAY).slice(0, 10) + 'T08:00:00', 0);   // 08:00 ba ngày nữa — mốc hẹn chung

function goi(may, method, duong, { ve, body, headers = {} } = {}) {
  return new Promise((ok, loi) => {
    const buf = body === undefined ? null : Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body));
    const h = { ...headers, ...(ve ? { Authorization: 'Bearer ' + ve } : {}) };
    if (buf) { h['Content-Length'] = buf.length; if (!h['Content-Type']) h['Content-Type'] = 'application/json'; }
    const yc = http.request({ host: '127.0.0.1', port: may.cong, path: duong, method, headers: h }, (res) => {
      const ph = [];
      res.on('data', (d) => ph.push(d));
      res.on('end', () => {
        const b = Buffer.concat(ph);
        let j = null; try { j = JSON.parse(b.toString('utf8')); } catch { /* không phải JSON */ }
        ok({ status: res.statusCode, h: res.headers, b, chu: b.toString('utf8'), j: j && typeof j === 'object' ? j : {} });
      });
    });
    yc.on('error', loi);
    if (buf) yc.write(buf);
    yc.end();
  });
}
const congTrong = () => new Promise((ok, loi) => {
  const m = net.createServer().listen(0, '127.0.0.1', () => { const p = m.address().port; m.close(() => ok(p)); });
  m.on('error', loi);
});
const dangMo = new Set();
process.on('exit', () => { for (const c of dangMo) try { c.kill('SIGKILL'); } catch { /* đã thoát */ } });
async function moMay(tz) {
  const may = { cong: await congTrong(), log: '' };
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(may.cong), JWT_SECRET: process.env.JWT_SECRET,
    TURSO_DATABASE_URL: 'file:' + FILE_KHO, NODE_ENV: 'production', TZ: tz };
  may.con = spawn(process.execPath, [path.join(SV, 'index.js')], { cwd: THU_MUC, env, stdio: ['ignore', 'pipe', 'pipe'] });
  dangMo.add(may.con);
  for (const l of [may.con.stdout, may.con.stderr]) l.on('data', (d) => { may.log = (may.log + d).slice(-4000); });
  const han = Date.now() + 60000;
  for (;;) {
    if (may.con.exitCode !== null) throw new Error('máy chủ thoát sớm: ' + may.log.slice(-400));
    try { if ((await goi(may, 'GET', '/api/pos/health')).status === 200) return may; } catch { /* chưa nghe */ }
    if (Date.now() > han) throw new Error('máy chủ không lên trong 60 s: ' + may.log.slice(-400));
    await cho(150);
  }
}
const tatMay = (may) => new Promise((ok) => { may.con.on('exit', () => { dangMo.delete(may.con); ok(); }); may.con.kill('SIGKILL'); });

/** Một "máy chủ thứ hai" trong tiến trình này: bản nạp riêng của database.js + server/nd (kết nối riêng tới cùng tệp kho). */
async function napMay() {
  for (const f of Object.keys(require.cache)) if (f.startsWith(SV + path.sep)) delete require.cache[f];
  const kn = require.resolve(path.join(SV, 'ketNoiKho.js'));   // P8: thay ketNoiKho — tiến trình này LUÔN vào kho tạm, kể cả trên Replit
  require.cache[kn] = { id: kn, filename: kn, loaded: true, exports: { laMayThu: () => false, cauHinhTurso: () => ({ laMayThu: false, cauHinh: { url: 'file:' + FILE_KHO } }) } };
  const db = require(path.join(SV, 'database.js'));
  console.log = console.warn = () => {};
  try { await db.initDatabase(); } finally { console.log = logGoc; }
  let H = null;
  try { H = require(path.join(SV, 'nd', 'hen.js')); } catch { /* gốc chưa có */ }
  return { db, H, D: require(path.join(SV, 'nd', 'duLieu.js')), T: require(path.join(SV, 'nd', 'tinh.js')) };
}

async function main() {
  const ND = '/api/nd';
  let A = await moMay('UTC');
  const kho = createClient({ url: 'file:' + FILE_KHO });
  await kho.execute('PRAGMA busy_timeout = 5000');
  const q = async (sql, a = []) => (await kho.execute({ sql, args: a })).rows.map((r) => ({ ...r }));
  const so = async (sql, a) => Number(Object.values((await q(sql, a))[0])[0]);
  const M1 = await napMay();
  const M2 = await napMay();
  const { T, D } = M2;
  const loiNhip = [];
  /** Chạy một nhịp lúc `luc` (giờ VN truyền vào). console.error của nhịp gom lại, không in. */
  const nhip = async (luc, may = M2) => {
    if (!may.H) throw new Error('chưa có server/nd/hen.js');
    const loiGoc = console.error; console.error = (...a) => loiNhip.push(a.join(' '));
    try { return await may.H.chayNhip(() => luc); } finally { console.error = loiGoc; }
  };
  const vePos = jwt.sign({ userId: await so("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1") }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const dangNhap = async (ten, mk) => (await goi(A, 'POST', ND + '/dang-nhap', { body: { ten_dang_nhap: ten, mat_khau: mk } })).j.ve;
  await goi(A, 'POST', '/api/pos/users', { ve: vePos, body: { username: 'qly_hen', password: 'matkhau1', display_name: 'Quản lý hẹn', role: 'manager' } });
  const veChu = await dangNhap('admin', 'admin123');
  const veQly = await dangNhap('qly_hen', 'matkhau1');
  const datQuyen = async (o) => { for (const [p, v] of Object.entries(o)) await q("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed, created_at) VALUES ('manager', ?, ?, '2026-12-26T08:00:00')", [p, v]); };
  const luu = (khoa, gia_tri, ve = veChu) => goi(A, 'PUT', ND + '/nhap', { ve, body: { khoa, gia_tri, ban_goc: 0 } });
  const boNhap = (khoa) => goi(A, 'DELETE', ND + '/nhap/' + khoa, { ve: veChu });
  const banNay = async () => (await goi(A, 'GET', ND + '/ban-dang-chay')).j;
  const capNhat = async (them = {}, ve = veChu) => goi(A, 'POST', ND + '/cap-nhat', { ve, body: { ban_goc: (await banNay()).so_ban, ...them } });
  const hen = async (luc, ghi_chu, ve) => { const r = await capNhat({ luc, ghi_chu }, ve); return r.j.hen ? Number(r.j.hen.id) : Promise.reject(new Error(`không hẹn được: ${moTa(r)}`)); };
  const nhapNay = async () => Object.fromEntries((await q('SELECT khoa, gia_tri FROM nd_nhap ORDER BY khoa')).map((r) => [r.khoa, r.gia_tri]));
  const henNay = async (id) => (await q('SELECT * FROM nd_hen WHERE id = ?', [id]))[0];
  const soBan = () => so('SELECT COUNT(*) FROM nd_ban');
  const nk = async (viec) => (await q('SELECT nguoi, luc, viec, so_ban, so_khoa FROM nd_nhat_ky_hen WHERE viec = ? ORDER BY id', [viec])).map((r) => ({ ...r }));
  const coHen = (await q("SELECT name FROM sqlite_master WHERE name = 'nd_hen'")).length === 1;
  /** Kho nội dung về trống (mỗi đoạn một kho sạch). */
  const don = async () => { for (const t of ['nd_ban', 'nd_nhap', 'nd_anh', 'nd_nhat_ky', ...(coHen ? ['nd_hen', 'nd_nhat_ky_hen'] : [])]) await q(`DELETE FROM ${t}`); };
  /** Kho có bản 1 = { nen: 'cũ', chung: 'cũ' }, không nháp. */
  const dungNen = async () => { await don(); await luu('nen', 'cũ'); await luu('chung', 'cũ'); await capNhat(); };

  // ═══ P · không gửi `luc` (XANH cả trên gốc) ═══
  muc('[P] Không gửi `luc` → giống hôm nay từng byte (App bản cũ)');
  await doan('P', async () => {
    await don();
    await luu('p.a', 'một'); await luu('p.b', { x: 1 });
    const p409 = await goi(A, 'POST', ND + '/cap-nhat', { ve: veChu, body: { ban_goc: 7 } });
    const p1 = await goi(A, 'POST', ND + '/cap-nhat', { ve: veChu, body: { ban_goc: 0, ghi_chu: 'đăng ngay' } });
    const p400 = await goi(A, 'POST', ND + '/cap-nhat', { ve: veChu, body: { ban_goc: 1 } });
    const sai = await goi(A, 'POST', ND + '/cap-nhat', { ve: veChu, body: {} });
    k('P1 bốn câu trả lời của cap-nhat (đúng / bản cũ / không nháp / thiếu ban_goc) giống TỪNG BYTE', p1.status === 200 && p1.chu === '{"success":true,"so_ban":1,"tu_ban":null,"so_khoa":2}'
      && p409.status === 409 && p409.chu === '{"error":"Đã có bản mới hơn (người khác vừa cập nhật) — tải lại rồi làm tiếp","code":"CO_BAN_MOI_HON"}'
      && p400.status === 400 && p400.chu === '{"error":"Chưa có thay đổi nào đã lưu để cập nhật","code":"KHONG_CO_NHAP"}'
      && sai.status === 400 && sai.chu === '{"error":"Cần ban_goc (số nguyên ≥ 0); ghi_chu tối đa 500 ký tự","code":"DU_LIEU_KHONG_HOP_LE"}', [p1, p409, p400, sai].map((r) => r.chu).join(' | '));
    const b = (await q('SELECT * FROM nd_ban'))[0];
    const nkc = await q('SELECT nguoi, viec, so_ban, so_khoa FROM nd_nhat_ky ORDER BY id DESC LIMIT 1');
    k('P1b dòng bản + nhật ký cap_nhat + nháp đã xoá như cũ', s([b.so_ban, b.gia_tri, b.ghi_chu, b.tom_tat, b.nguoi, b.tu_ban, b.dang_chay]) === s([1, '{"p.a":"một","p.b":{"x":1}}', 'đăng ngay', '2 chỗ: p.a, p.b', 'admin', null, 1])
      && s(nkc[0]) === s({ nguoi: 'admin', viec: 'cap_nhat', so_ban: 1, so_khoa: 2 }) && s(await nhapNay()) === '{}' && Math.abs(Date.parse(b.luc + 'Z') - Date.parse(gioVn() + 'Z')) < 60000, s(b) + s(nkc[0]));
  });

  // ═══ N · bước nâng cấp ═══
  muc('[N] Bước 116 — chỉ THÊM');
  await doan('N', async () => {
    const cot = async (t) => (await q(`PRAGMA table_info(${t})`)).map((c) => c.name).sort().join();
    k('N1 nd_hen đủ cột theo phiếu', (await cot('nd_hen')) === ['id', 'luc', 'gia_tri', 'so_muc', 'ghi_chu', 'nguoi', 'tao_luc', 'trang_thai', 'so_ban', 'xong_luc', 'ly_do'].sort().join(), await cot('nd_hen'));
    const cau = (await q("SELECT sql FROM sqlite_master WHERE name = 'nd_nhat_ky'"))[0].sql;
    k('N2 nd_nhat_ky của kho MỚI vẫn CHECK đúng 6 việc như máy thật (không giấu lỗi "máy thật từ chối việc mới"); nhật ký hẹn ở bảng riêng cùng cột',
      /viec IN \('luu', 'bo_nhap', 'cap_nhat', 'quay_lai', 'xuat', 'nhap'\)/.test(cau) && (await cot('nd_nhat_ky_hen')) === (await cot('nd_nhat_ky')), cau);
    const db2 = createClient({ url: 'file:' + path.join(THU_MUC, 'rieng.db') });
    const tx = { run: (c, a) => db2.execute({ sql: c, args: a || [] }) };
    const buoc = require(path.join(SV, 'nang_cap', '116_nd_hen.js'));
    await buoc.chay(tx, {});
    await db2.execute("INSERT INTO nd_hen (luc, gia_tri, so_muc, tao_luc) VALUES ('2030-01-01T08:00:00', '{}', 1, '2029-01-01T08:00:00')");
    let lan2 = '';
    try { await buoc.chay(tx, {}); } catch (e) { lan2 = e.message; }
    const d = (await db2.execute('SELECT trang_thai FROM nd_hen')).rows;
    let tuChoi = '';
    try { await db2.execute("UPDATE nd_hen SET trang_thai = 'khac'"); } catch (e) { tuChoi = e.message; }
    k('N3 bước chạy lại được trên kho chưa có bảng nào khác, dữ liệu còn; trạng thái mặc định "cho", chỉ nhận cho / xong / huy / loi', lan2 === '' && d.length === 1 && d[0].trang_thai === 'cho' && /CHECK/i.test(tuChoi), lan2 + s(d) + tuChoi);
    k('N4 bước 116 đã ghi sổ nâng cấp, kho không hỏng bước nào', (await so('SELECT COUNT(*) FROM pos_nang_cap WHERE so = 116')) === 1 && !M2.db.layNangCapHong(), M2.db.layNangCapHong());
    const ix = doc(path.join(SV, 'index.js')).split('\n');
    const iG2 = ix.findIndex((d2) => /require\('\.\/thong_bao\/gui'\)\.batNhip\(\);/.test(d2)), iH = ix.findIndex((d2) => /require\('\.\/nd\/hen'\)\.batNhip\(\);/.test(d2));
    k('N5 index.js bật nhịp đúng MỘT dòng, ngay cạnh dòng thong_bao/gui (sau initDatabase)', iG2 > 0 && Math.abs(iH - iG2) === 1 && ix.filter((d2) => d2.includes('nd/hen')).length === 1, `${iG2} ${iH}`);
  });

  // ═══ G · giờ hẹn ═══
  muc('[G] Giờ hẹn');
  await doan('G', async () => {
    const B = '2026-12-26T20:55:00';
    const duoc = (luc) => { try { return T.gioHenDuoc(luc, B); } catch (e) { return 'ném: ' + e.message; } };
    k('G1 ngay trước / đúng / ngay sau bây giờ → không / không / được', !duoc('2026-12-26T20:54:59') && !duoc(B) && duoc('2026-12-26T20:55:01') === true);
    k('G2 đúng 366 ngày → được; thêm một giây → không', duoc('2027-12-27T20:55:00') === true && !duoc('2027-12-27T20:55:01'));
    const XAU = [null, '', 0, 1798000000000, true, {}, ['2027-01-01T08:00:00'], 'mai', '2027-01-01', '2027-01-01 08:00:00', '2027-01-01T08:00', '2027-01-01T08:00:00Z', '2027-01-01T08:00:00+07:00',
      '2027-01-01T08:00:00.000', '2027-02-30T08:00:00', '2027-13-01T08:00:00', '2027-01-01T24:00:00', '2027-01-01T08:60:00', ' 2027-01-01T08:00:00', '2027-01-01T08:00:00\n'];
    k('G3 sai dạng (20 kiểu, kể cả null, ngày không có thật, có múi giờ) → không', XAU.every((x) => !duoc(x)), s(XAU.filter(duoc)));
    k('G3b (K5) dạng đúng → được: nửa đêm, cuối ngày, 29/02 năm nhuận', duoc('2026-12-27T00:00:00') === true && duoc('2026-12-26T23:59:59') === true && T.gioHenDuoc('2028-02-29T08:00:00', '2027-12-01T08:00:00') === true);
    await dungNen();
    await luu('nen', 'mới');
    const truoc = s([await q('SELECT * FROM nd_ban'), await q('SELECT * FROM nd_nhap')]);
    const kq = [];
    for (const luc of [null, '', 'mai', 12345, '2027-02-30T08:00:00', gioVn(-1), gioVn(367 * NGAY)]) kq.push(await capNhat({ luc }));
    k('G4 cửa thật: có trường `luc` mà sai (kể cả null / rỗng) → 400 GIO_HEN_SAI, KHÔNG lặng lẽ đăng ngay, không tạo lịch', kq.every((r) => r.status === 400 && r.j.code === 'GIO_HEN_SAI' && r.j.error)
      && truoc === s([await q('SELECT * FROM nd_ban'), await q('SELECT * FROM nd_nhap')]) && (await so('SELECT COUNT(*) FROM nd_hen')) === 0, kq.map(moTa).join(' | '));
    const z1 = await capNhat({ luc: gioVn(-300) }), z2 = await capNhat({ luc: gioVn(300) });
    k('Z1 máy chủ chạy múi giờ UTC: 5 phút TRƯỚC giờ Việt Nam → 400; 5 phút SAU → nhận', z1.status === 400 && z1.j.code === 'GIO_HEN_SAI' && z2.status === 200, `${moTa(z1)} / ${moTa(z2)}`);
  });

  // ═══ H · tạo lịch ═══
  muc('[H] POST /cap-nhat có `luc` → tạo lịch');
  await doan('H', async () => {
    await dungNen();
    await luu('nen', 'mới'); await luu('them', [1, 2]);
    const nhapTruoc = await nhapNay();
    const r = await capNhat({ luc: MAI, ghi_chu: 'Tết' });
    const h = await henNay(Number(r.j.hen?.id) || 0);
    k('H1 trả đúng { success, hen: { id, luc, so_muc } }', r.status === 200 && r.chu === `{"success":true,"hen":{"id":${r.j.hen?.id},"luc":"${MAI}","so_muc":2}}`, r.chu);
    k('H2 lịch chụp giá trị nháp lúc hẹn, kèm người / ghi chú / giờ tạo VN, đang chờ', s([h?.luc, h?.gia_tri, h?.so_muc, h?.ghi_chu, h?.nguoi, h?.trang_thai, h?.so_ban, h?.xong_luc, h?.ly_do])
      === s([MAI, '{"nen":"mới","them":[1,2]}', 2, 'Tết', 'admin', 'cho', null, null, null]) && Math.abs(Date.parse(h.tao_luc + 'Z') - Date.parse(gioVn() + 'Z')) < 60000, s(h));
    k('H3 không tạo bản, nháp giữ nguyên, khách chưa thấy gì', (await soBan()) === 1 && s(await nhapNay()) === s(nhapTruoc) && s((await banNay()).gia_tri) === s({ chung: 'cũ', nen: 'cũ' }));
    k('H4 nhật ký "hen": người, bản đang chạy lúc hẹn, số mục', s((await nk('hen')).map(({ luc, ...x }) => x)) === s([{ nguoi: 'admin', viec: 'hen', so_ban: 1, so_khoa: 2 }]), s(await nk('hen')));
    const cu = await goi(A, 'POST', ND + '/cap-nhat', { ve: veChu, body: { ban_goc: 0, luc: MAI } });
    const gc = await capNhat({ luc: MAI, ghi_chu: 'g'.repeat(501) });
    await boNhap('nen'); await boNhap('them');
    const kn = await capNhat({ luc: MAI });
    k('H5 kiểm như đăng ngay: ban_goc cũ → 409; ghi chú 501 → 400; không nháp → 400 KHONG_CO_NHAP; không thêm lịch', cu.status === 409 && cu.j.code === 'CO_BAN_MOI_HON' && gc.status === 400
      && gc.j.code === 'DU_LIEU_KHONG_HOP_LE' && kn.status === 400 && kn.j.code === 'KHONG_CO_NHAP' && (await so('SELECT COUNT(*) FROM nd_hen')) === 1, [cu, gc, kn].map(moTa).join(' | '));
    // tổng = bản đang chạy + nháp, đo byte UTF-8: đúng 1.048.576 được, thêm 1 → 413 (nháp chèn thẳng kho để không vướng phép của PUT /nhap)
    const nen = Buffer.byteLength(s({ chung: 'cũ', nen: 'cũ', to: '' }));
    const chuoi = 'ệ'.repeat(Math.floor((1048576 - nen) / 3)) + 'a'.repeat((1048576 - nen) % 3);
    const datTo = (v) => q("INSERT OR REPLACE INTO nd_nhap (khoa, gia_tri, nguoi, luc, ban_goc) VALUES ('to', ?, 'admin', ?, 1)", [s(v), gioVn()]);
    await datTo(chuoi + 'a');
    const qua = await capNhat({ luc: MAI });
    await datTo(chuoi);
    const vua = await capNhat({ luc: MAI });
    k('H6 tổng đúng 1.048.576 byte → hẹn được; thêm 1 byte → 413 QUA_LON', qua.status === 413 && qua.j.code === 'QUA_LON' && vua.status === 200, `${moTa(qua)} / ${moTa(vua)}`);
    await dungNen(); await luu('nen', 'mới');
    const ds = [];
    for (let i = 0; i < 20; i++) ds.push(await capNhat({ luc: cong(MAI, i) }));
    const h21 = await capNhat({ luc: MAI });
    await goi(A, 'DELETE', `${ND}/hen/${ds[0].j.hen?.id}`, { ve: veChu });
    const h21b = await capNhat({ luc: MAI });
    k('H7 lịch chờ thứ 20 được, thứ 21 → 400 QUA_NHIEU_HEN; huỷ một lịch thì hẹn tiếp được (chỉ đếm lịch đang chờ)', ds.every((x) => x.status === 200) && h21.status === 400 && h21.j.code === 'QUA_NHIEU_HEN'
      && h21b.status === 200, `${ds.filter((x) => x.status !== 200).length} · ${moTa(h21)} / ${moTa(h21b)}`);
  });

  // ═══ T · tới giờ ═══
  muc('[T] Tới giờ');
  await doan('T1', async () => {
    await dungNen();
    await luu('nen', 'mới'); await luu('them', { __proto__x: 1 });
    const id = await hen(MAI, 'Tết');
    await nhip(cong(MAI, -1));
    k('T1 trước giờ một giây: chưa đăng', (await soBan()) === 1 && (await henNay(id)).trang_thai === 'cho');
    await nhip(MAI);
    const b = (await q('SELECT * FROM nd_ban WHERE so_ban = 2'))[0] || {};
    const h = await henNay(id);
    k('T2 đúng giờ: MỘT bản mới = bản đang chạy + các khoá của lịch, đủ ghi chú / tóm tắt / người hẹn / giờ đăng', (await soBan()) === 2 && s([b.gia_tri, b.ghi_chu, b.tom_tat, b.nguoi, b.luc, b.tu_ban, b.dang_chay])
      === s(['{"chung":"cũ","nen":"mới","them":{"__proto__x":1}}', 'Tết', '2 chỗ: nen, them', 'admin', MAI, null, 1]) && (await so('SELECT COUNT(*) FROM nd_ban WHERE dang_chay = 1')) === 1, s(b));
    k('T2b lịch "xong" ghi số bản + giờ; nhật ký "dang_hen" kèm người hẹn; khách thấy bản mới', s([h.trang_thai, h.so_ban, h.xong_luc, h.ly_do]) === s(['xong', 2, MAI, null])
      && s(await nk('dang_hen')) === s([{ nguoi: 'admin', luc: MAI, viec: 'dang_hen', so_ban: 2, so_khoa: 2 }]) && (await banNay()).so_ban === 2, s(h) + s(await nk('dang_hen')));
    await nhip(cong(MAI, 60)); await nhip(cong(MAI, NGAY));
    k('T3 các nhịp sau không đăng lại', (await soBan()) === 2);
  });
  await doan('T4', async () => {
    await dungNen();
    await luu('nen', 'hẹn'); await hen(MAI);
    await boNhap('nen');
    await luu('chung', 'đổi sau lúc hẹn'); await luu('moi.sau', 1); await capNhat();
    await nhip(MAI);
    k('T4 bản đang chạy đổi sau lúc hẹn → thay đổi đó còn nguyên, chỉ khoá trong lịch bị ghi đè', s((await banNay()).gia_tri) === s({ chung: 'đổi sau lúc hẹn', nen: 'hẹn', 'moi.sau': 1 }), s((await banNay()).gia_tri));
  });
  await doan('T5', async () => {
    await dungNen();
    await luu('a', 1); await luu('b', 'cũ'); await luu('c', { x: [1, 'ệ'] });
    await hen(MAI);
    await luu('b', 'sửa tiếp'); await luu('d', 'thêm sau'); await luu('__proto__', {});
    await nhip(MAI);
    k('T5 nháp giống hệt giá trị vừa đăng → xoá (a, c); nháp sửa tiếp / thêm sau lúc hẹn → còn nguyên (b, d, __proto__)', s(await nhapNay()) === s(Object.fromEntries([['__proto__', '{}'], ['b', '"sửa tiếp"'], ['d', '"thêm sau"']])), s(await nhapNay()));
    const g = (await banNay()).gia_tri;
    k('T5b bản đăng dùng giá trị LÚC HẸN, không lấy nháp mới', g.b === 'cũ' && g.d === undefined && g.a === 1, s(g));
  });
  await doan('T6', async () => {
    await dungNen();
    await luu('nen', 'sáng'); const h1 = await hen(MAI, 'sáng');
    await luu('nen', 'chiều'); const h2 = await hen(cong(MAI, 6 * 3600), 'chiều');
    await nhip(MAI);
    const g1 = (await banNay()).gia_tri.nen, tt = (await henNay(h2)).trang_thai, nhapGiua = (await nhapNay()).nen;
    await nhip(cong(MAI, 6 * 3600));
    k('T6 hai lịch cùng khoá khác giờ: tới giờ nào chạy lịch đó', g1 === 'sáng' && tt === 'cho' && nhapGiua === '"chiều"' && (await banNay()).gia_tri.nen === 'chiều' && (await henNay(h1)).so_ban === 2 && (await henNay(h2)).so_ban === 3);
  });
  await doan('T7', async () => {
    await dungNen();
    for (const [gc, giay] of [['3', 120], ['1', 0], ['2a', 60], ['2b', 60]]) { await luu('nen', gc); await hen(cong(MAI, giay), gc); }
    await nhip(cong(MAI, NGAY));
    k('T7 nhiều lịch quá giờ (máy ngủ dậy): chạy lần lượt theo giờ hẹn rồi số lịch; bản cuối là lịch muộn nhất', s((await q('SELECT ghi_chu FROM nd_ban WHERE so_ban > 1 ORDER BY so_ban')).map((x) => x.ghi_chu)) === s(['1', '2a', '2b', '3'])
      && (await banNay()).gia_tri.nen === '3', s(await q('SELECT so_ban, ghi_chu FROM nd_ban')));
  });
  await doan('T8', async () => {
    await dungNen();
    await luu('nen', 'hẹn'); const id = await hen(MAI);
    await luu('chung', 'bản 2'); await capNhat();
    const truoc = s(await henNay(id));
    const r = await goi(A, 'POST', ND + '/quay-lai', { ve: veChu, body: { so: 1, ban_goc: 2 } });
    k('T8 quay lại bản cũ không đụng lịch', r.status === 200 && truoc === s(await henNay(id)));
    await nhip(MAI);
    k('T8b tới giờ: ghi lên bản vừa quay lại', (await banNay()).so_ban === 4 && s((await banNay()).gia_tri) === s({ chung: 'cũ', nen: 'hẹn' }), s(await banNay()));
  });

  // ═══ D · tranh nhau ═══
  muc('[D] Tranh nhau');
  await doan('D1', async () => {
    await dungNen();
    for (let i = 0; i < 5; i++) { await luu('k' + i, i); await hen(MAI, 'lịch ' + i); await boNhap('k' + i); }
    await Promise.all([nhip(MAI, M1), nhip(MAI, M2), nhip(MAI, M1)]);
    k('D1 ba nhịp cùng lúc trên hai kết nối, 5 lịch → đúng 5 bản, mỗi lịch một bản', (await soBan()) === 6 && s((await q('SELECT ghi_chu FROM nd_ban WHERE so_ban > 1 ORDER BY ghi_chu')).map((x) => x.ghi_chu))
      === s([0, 1, 2, 3, 4].map((i) => 'lịch ' + i)) && (await nk('dang_hen')).length === 5 && (await so("SELECT COUNT(*) FROM nd_hen WHERE trang_thai = 'xong'")) === 5, s(await q('SELECT so_ban, ghi_chu FROM nd_ban')));
    await luu('nen', 'lần nữa'); const id = await hen(cong(MAI, 60));
    const d1 = await M1.D.dangHen(id, MAI), d2 = await M2.D.dangHen(id, MAI);
    k('D1b (tất định) đăng cùng một lịch lần hai → không làm gì, không ghi đè số bản', d1.so_ban === 7 && d2.loi === 'KHONG_TIM_THAY' && (await soBan()) === 7 && (await henNay(id)).so_ban === 7, s([d1, d2]));
  });
  await doan('D2', async () => {
    const sai = [];
    let huyThang = 0;
    for (let i = 0; i < 8; i++) {
      await dungNen(); await luu('nen', 'hẹn'); const id = await hen(MAI);
      const xoa = () => goi(A, 'DELETE', `${ND}/hen/${id}`, { ve: veChu });
      const [r] = i % 2 ? await Promise.all([xoa(), nhip(MAI)]) : (await Promise.all([nhip(MAI), xoa()])).slice(1);
      const h = await henNay(id), n = await soBan();
      const huy = r.status === 200 && h.trang_thai === 'huy' && n === 1 && h.so_ban === null, dang = r.status === 404 && h.trang_thai === 'xong' && n === 2;
      if (huy === dang) sai.push(`${r.status} ${h.trang_thai} ${n}`);
      if (huy) huyThang++;
    }
    k('D2 huỷ đúng lúc tới giờ (8 lượt): luôn đúng một bên thắng', sai.length === 0, `${sai.join(' · ')} (huỷ thắng ${huyThang}/8)`);
    await dungNen(); await luu('nen', 'hẹn'); const id = await hen(MAI);
    await goi(A, 'DELETE', `${ND}/hen/${id}`, { ve: veChu });
    const d = await D.dangHen(id, MAI);
    k('D2b (tất định) nhịp đã đọc danh sách rồi lịch mới bị huỷ → không đăng', d.loi === 'KHONG_TIM_THAY' && (await soBan()) === 1 && (await henNay(id)).trang_thai === 'huy', s(d));
  });

  // ═══ L · không đăng được ═══
  muc('[L] Không đăng được');
  const lyDo = async (id) => { const h = await henNay(id); return `${h.trang_thai} · ${h.ly_do} · ${h.xong_luc}`; };
  await doan('L1', async () => {
    const thu = async (chinh, tra) => {
      await dungNen(); await datQuyen({ nd_xem: 1, nd_sua: 1, nd_cap_nhat: 1 });
      await luu('cua.qly', 1); const h1 = await hen(MAI, 'của quản lý', veQly); await boNhap('cua.qly');
      await luu('cua.chu', 1); const h2 = await hen(cong(MAI, 1), 'của chủ quán');
      if (chinh) await chinh();
      await nhip(cong(MAI, 5));
      if (tra) await tra();
      return { h1, h2, l1: await lyDo(h1), hen1: await henNay(h1), hen2: await henNay(h2), ban: (await q('SELECT ghi_chu FROM nd_ban WHERE so_ban > 1 ORDER BY so_ban')).map((x) => x.ghi_chu) };
    };
    const doiKhoa = (v) => q('UPDATE pos_users SET is_active = ? WHERE username = ?', [v, 'qly_hen']);
    const kt = (r) => r.hen1.trang_thai === 'loi' && r.hen1.xong_luc === cong(MAI, 5) && r.hen1.so_ban === null && r.hen2.trang_thai === 'xong' && s(r.ban) === s(['của chủ quán']);
    const a = await thu(() => doiKhoa(0), () => doiKhoa(1));
    k('L1 người hẹn đã bị khoá → lịch "loi" có lý do lời thường, KHÔNG đăng; lịch của người khác vẫn đăng', kt(a) && /tài khoản/i.test(a.hen1.ly_do), a.l1 + s(a.ban));
    k('L1b nhật ký "hen_loi" kèm người hẹn', s(await nk('hen_loi')) === s([{ nguoi: 'qly_hen', luc: cong(MAI, 5), viec: 'hen_loi', so_ban: null, so_khoa: 1 }]), s(await nk('hen_loi')));
    await nhip(cong(MAI, 600));
    k('L1c mở khoá lại → lịch đã "loi" không tự đăng', (await soBan()) === 2);
    const b = await thu(() => datQuyen({ nd_cap_nhat: 0 }));
    k('L2 người hẹn mất quyền nd_cap_nhat → "loi", không đăng', kt(b) && /quyền/i.test(b.hen1.ly_do), b.l1 + s(b.ban));
    const c = await thu(() => q("UPDATE pos_users SET username = 'da_xoa' WHERE username = 'qly_hen'"), () => q("UPDATE pos_users SET username = 'qly_hen' WHERE username = 'da_xoa'"));
    k('L2b tài khoản người hẹn không còn → "loi", không đăng', kt(c), c.l1 + s(c.ban));
    await q("DELETE FROM pos_permissions WHERE role = 'owner' AND permission = 'nd_cap_nhat'");
    const d = await thu();
    k('L2c (K5) còn đủ quyền → cả hai đăng; chủ quán không cần dòng quyền', d.hen1.trang_thai === 'xong' && s(d.ban) === s(['của quản lý', 'của chủ quán']), d.l1 + s(d.ban));
    await dungNen();
    await luu('nen', 'hẹn'); await luu('khac', 1); const giu = s(await nhapNay()), h5 = await hen(MAI, 'giữ nháp', veQly);
    await doiKhoa(0); await nhip(MAI); await doiKhoa(1);
    k('L1d lịch "loi" → nháp y nguyên (còn cái để hẹn lại)', (await henNay(h5)).trang_thai === 'loi' && giu.includes('hẹn') && s(await nhapNay()) === giu, s(await nhapNay()));
  });
  await doan('L3', async () => {
    await dungNen();
    await luu('to', 'ệ'.repeat(200000)); const h1 = await hen(MAI); await boNhap('to');
    await luu('nho', 1); const h2 = await hen(MAI);
    await q('UPDATE nd_ban SET gia_tri = ? WHERE so_ban = 1', [s({ nen: 'ệ'.repeat(200000) })]);
    await nhip(MAI);
    const g = await henNay(h1);
    k('L3 lúc đăng gộp lại quá 1 MB → "loi" (lý do nói 1 MB), bản đang chạy còn nguyên; lịch sau vẫn đăng', g.trang_thai === 'loi' && /1 MB/.test(g.ly_do) && g.so_ban === null && (await henNay(h2)).trang_thai === 'xong'
      && (await soBan()) === 2 && (await banNay()).gia_tri.nho === 1 && (await so('SELECT COUNT(*) FROM nd_ban WHERE dang_chay = 1')) === 1, await lyDo(h1));
  });
  await doan('L4', async () => {
    await dungNen();
    await luu('x', 'sớm'); const h1 = await hen(MAI, 'hỏng'); await boNhap('x');
    await luu('x', 'muộn'); await luu('y', 'muộn'); const h2 = await hen(cong(MAI, 1), 'trùng khoá'); await boNhap('x'); await boNhap('y');
    await luu('y', 'muộn hơn'); const h3 = await hen(cong(MAI, 2), 'trùng khoá với lịch đang chờ'); await boNhap('y');
    await luu('z', 1); const h4 = await hen(cong(MAI, 3), 'không trùng'); await boNhap('z');
    // lỗi kho THẬT giữa giao dịch (sau khi đã giành lịch): câu ghi bản bị huỷ
    await q("CREATE TRIGGER thu_hong BEFORE INSERT ON nd_ban WHEN NEW.ghi_chu = 'hỏng' BEGIN SELECT RAISE(ABORT, 'mat mang gia'); END");
    loiNhip.length = 0;
    await nhip(cong(MAI, 5));
    const tt = async () => (await Promise.all([h1, h2, h3, h4].map(henNay))).map((h) => h.trang_thai).join();
    const sau1 = await tt(), ban1 = await soBan();
    k('L4 lỗi kho lúc đăng → lịch vẫn "cho" (không mất), ghi log; lịch không liên quan vẫn đăng', sau1.startsWith('cho,') && sau1.endsWith(',xong') && ban1 === 2 && loiNhip.some((l) => /mat mang gia/.test(l)), `${sau1} · ${ban1} · ${loiNhip.join('|')}`);
    k('L4b lịch SAU trùng khoá cũng chờ (đăng trước thì lần thử lại đè giá trị cũ lên)', sau1 === 'cho,cho,cho,xong', sau1);
    await q('DROP TRIGGER thu_hong');
    await nhip(cong(MAI, 65));
    const g = (await banNay()).gia_tri;
    k('L4c nhịp sau thử lại đúng thứ tự: giá trị cuối là của lịch muộn nhất', (await tt()) === 'xong,xong,xong,xong' && g.x === 'muộn' && g.y === 'muộn hơn' && g.z === 1 && (await soBan()) === 5, `${await tt()} ${s(g)}`);
    // rớt mạng ở câu ĐỌC đầu tiên của lịch (người hẹn, quyền) — không được hiểu nhầm là "tài khoản bị khoá"
    const cn = require(path.join(SV, 'nd', 'cauNoi.js')), kqDoc = [];
    for (const ham of ['timNguoiDung', 'coQuyen']) {
      await dungNen(); await datQuyen({ nd_xem: 1, nd_sua: 1, nd_cap_nhat: 1 });
      await luu('nen', ham); const id = await hen(MAI, ham, veQly);
      const that = cn[ham];
      cn[ham] = async () => { throw new Error('rot mang gia'); };
      try { await nhip(MAI); } finally { cn[ham] = that; }
      const giua = (await henNay(id)).trang_thai;
      await nhip(cong(MAI, 60));
      kqDoc.push(`${ham} ${giua} ${(await henNay(id)).trang_thai} ${await soBan()}`);
    }
    k('L6 lỗi kho lúc ĐỌC người hẹn / quyền → lịch vẫn "cho", không thành "loi"; nhịp sau đăng', s(kqDoc) === s(['timNguoiDung cho xong 2', 'coQuyen cho xong 2']), s(kqDoc));
    let nem = '';
    try { await M2.H.chayNhip.call(null, () => { throw new Error('đồng hồ hỏng'); }); } catch (e) { nem = e.message; }
    k('L5 cả nhịp hỏng → không ném ra ngoài (máy chủ quầy không sập)', nem === '', nem);
  });

  // ═══ X · danh sách + huỷ ═══
  muc('[X] GET /hen, DELETE /hen/:id');
  await doan('X', async () => {
    await dungNen();
    await luu('b.2', 'x'); await luu('a.1', 'x');
    const muon = await hen(cong(MAI, 60), 'muộn'), som = await hen(MAI, 'sớm');
    const chen = (tt, xong) => q("INSERT INTO nd_hen (luc, gia_tri, so_muc, nguoi, tao_luc, trang_thai, xong_luc, ly_do) VALUES ('2026-01-01T08:00:00', '{\"cu\":1}', 1, 'admin', '2026-01-01T07:00:00', ?, ?, 'vì sao')", [tt, xong]);
    await chen('loi', gioVn(-7 * NGAY + 120)); await chen('loi', gioVn(-7 * NGAY - 120)); await chen('xong', gioVn(-60)); await chen('huy', gioVn(-60));
    const r = await goi(A, 'GET', ND + '/hen', { ve: veChu });
    const ds = r.j.data || [];
    k('X1 lịch đang chờ (sớm trước) rồi lịch lỗi trong 7 ngày; không có lịch đã đăng / đã huỷ / lỗi cũ hơn', r.status === 200 && r.j.success === true && ds.map((x) => x.trang_thai).join() === 'cho,cho,loi' && ds[0].id === som && ds[1].id === muon, r.chu);
    k('X2 đúng các trường của hợp đồng, khoa[] liệt kê khoá, KHÔNG kèm giá trị', s(ds[0]) === s({ id: som, luc: MAI, nguoi: 'admin', so_muc: 2, khoa: ['a.1', 'b.2'], ghi_chu: 'sớm', trang_thai: 'cho', ly_do: null }) && ds[2]?.ly_do === 'vì sao', s(ds[0]));
    const nhapTruoc = s(await nhapNay());
    const xoa = (id, ve = veChu) => goi(A, 'DELETE', `${ND}/hen/${id}`, { ve });
    await datQuyen({ nd_xem: 1, nd_sua: 1, nd_cap_nhat: 1 });
    const x1 = await xoa(som, veQly), x2 = await xoa(som);
    const h = await henNay(som);
    k('X3 huỷ lịch đang chờ → 200 { id }, trạng thái huy + giờ, nháp vẫn còn; huỷ lần nữa → 404', x1.status === 200 && x1.chu === `{"success":true,"id":${som}}` && h.trang_thai === 'huy' && Math.abs(Date.parse(h.xong_luc + 'Z') - Date.parse(gioVn() + 'Z')) < 60000
      && s(await nhapNay()) === nhapTruoc && nhapTruoc.includes('a.1') && x2.status === 404 && x2.j.code === 'KHONG_TIM_THAY', `${x1.chu} / ${moTa(x2)} / ${s(h)}`);
    k('X3b nhật ký "huy_hen" ghi người HUỶ', s((await nk('huy_hen')).map(({ luc, ...x }) => x)) === s([{ nguoi: 'qly_hen', viec: 'huy_hen', so_ban: null, so_khoa: 2 }]), s(await nk('huy_hen')));
    await nhip(cong(MAI, 5));
    k('X3c lịch đã huỷ không bao giờ đăng', (await soBan()) === 1);
    const idLoi = await so("SELECT id FROM nd_hen WHERE trang_thai = 'loi' LIMIT 1"), idXong = await so("SELECT id FROM nd_hen WHERE trang_thai = 'xong' LIMIT 1");
    const ds4 = await Promise.all([idLoi, idXong, 999999, 0, 'abc', '1%20OR%201=1'].map((x) => xoa(x)));
    k('X4 lịch lỗi / đã đăng / không có / số lạ → 404 KHONG_TIM_THAY', ds4.every((x) => x.status === 404 && x.j.code === 'KHONG_TIM_THAY') && (await henNay(muon)).trang_thai === 'cho', ds4.map(moTa).join(' | '));
  });

  muc('[Q] Quyền');
  await doan('Q', async () => {
    await dungNen(); await luu('nen', 'mới'); const id = await hen(MAI);
    const thu = async (quyen, ve = veQly) => {
      await datQuyen({ nd_xem: 0, nd_sua: 0, nd_cap_nhat: 0, nd_xuat_nhap: 0, ...quyen });
      return [await goi(A, 'GET', ND + '/hen', { ve }), await capNhat({ luc: MAI }, ve), await goi(A, 'DELETE', `${ND}/hen/${id}`, { ve })].map((r) => `${r.status}${r.j.code || ''}`).join();
    };
    const C = '403KHONG_DU_QUYEN', K0 = '401CHUA_DANG_NHAP';
    const a = await thu({ nd_xem: 1, nd_sua: 1, nd_xuat_nhap: 1 }), b = await thu({}, null), c = await thu({ nd_sua: 1, nd_cap_nhat: 1 });
    k('Q1 thiếu nd_cap_nhat: xem được, hẹn / huỷ 403; không vé 401; thiếu nd_xem: danh sách 403, hẹn / huỷ được', a === `200,${C},${C}` && b === `${K0},${K0},${K0}` && c === `${C},200,200`, `${a} / ${b} / ${c}`);
    await q("INSERT INTO nd_khoa_sao_luu (ten, ma_bam, tao_luc) VALUES ('thử', ?, ?)", [crypto.createHash('sha256').update('ndk_thu').digest('hex'), gioVn()]);
    const d = await thu({}, 'ndk_thu');
    k('Q2 khoá sao lưu chỉ đọc không chạm được lịch', d === `${C},${C},${C}`, d);
  });

  // ═══ K · xuất / nhập / sao lưu ═══
  muc('[K] Xuất / nhập toàn bộ, sao lưu, dọn thử');
  await doan('K', async () => {
    await dungNen();
    const nhapTb = (body) => goi(A, 'POST', ND + '/nhap-toan-bo', { ve: veChu, body });
    const xuat = async () => (await goi(A, 'GET', ND + '/xuat', { ve: veChu })).j;
    await luu('nen', 'đã đăng'); await hen(MAI); await nhip(MAI);
    await luu('nen', 'huỷ'); await goi(A, 'DELETE', `${ND}/hen/${await hen(MAI)}`, { ve: veChu });
    await luu('nen', 'lỗi'); await D.henLoi(await hen(MAI), 'thử', MAI);
    await luu('nen', 'chờ 1'); await luu('them', [1]); await hen(cong(MAI, NGAY), 'lịch 1');
    await luu('nen', 'chờ 2'); await hen(cong(MAI, 2 * NGAY), 'lịch 2');
    const tep = await xuat();
    const tao = (await q("SELECT tao_luc FROM nd_hen WHERE trang_thai = 'cho' ORDER BY id")).map((x) => x.tao_luc);
    const HEN = [{ luc: cong(MAI, NGAY), gia_tri: { nen: 'chờ 1', them: [1] }, ghi_chu: 'lịch 1', nguoi: 'admin', tao_luc: tao[0] },
      { luc: cong(MAI, 2 * NGAY), gia_tri: { nen: 'chờ 2', them: [1] }, ghi_chu: 'lịch 2', nguoi: 'admin', tao_luc: tao[1] }];
    k('K1 tệp Xuất có hen[] = CHỈ lịch đang chờ; các phần cũ giữ nguyên thứ tự khoá', s(tep.hen) === s(HEN) && Object.keys(tep).join() === 'dinh_dang,xuat_luc,ban,nhap,anh,nhat_ky,hen', s(tep.hen) + Object.keys(tep));
    const viec = new Set((tep.nhat_ky || []).map((n) => n.viec));
    k('K2 nhật ký trong tệp có cả việc cũ và 4 việc hẹn', ['luu', 'cap_nhat', 'hen', 'huy_hen', 'dang_hen', 'hen_loi'].every((v) => viec.has(v)), [...viec].join());
    const lai = await nhapTb(tep);
    k('K3 kho đang có dữ liệu → 409', lai.status === 409);
    await don();
    const tepK4 = { ...tep, hen: [HEN[0], { ...HEN[1], nguoi: 'qly_hen', tao_luc: '2026-01-02T03:04:05' }] };   // người hẹn ≠ người nhập
    const n1 = await nhapTb(tepK4);
    const tep2 = await xuat();
    k('K4 nhập lại vào kho trống: đủ lịch chờ, trả so_hen, nhật ký có việc mới nhập được; xuất ra lại y hệt', n1.status === 200 && n1.j.so_hen === 2 && n1.j.so_nhat_ky === tep.nhat_ky.length && s(tep2.hen) === s(tepK4.hen) && s(tep2.ban) === s(tep.ban)
      && s(tep2.nhat_ky.filter((n) => /hen/.test(n.viec))) === s(tep.nhat_ky.filter((n) => /hen/.test(n.viec))), moTa(n1) + n1.chu.slice(0, 200));
    await nhip(cong(MAI, NGAY));
    k('K4b lịch nhập vào vẫn đăng đúng giờ', (await banNay()).gia_tri.nen === 'chờ 1');
    await don();
    const n2 = await nhapTb({ ...tep, hen: [{ ...HEN[0], nguoi: 'qly_hen', luc: gioVn(-5) }, HEN[1]] });
    const h2 = await q('SELECT * FROM nd_hen ORDER BY id');
    await nhip(gioVn(60));
    k('K5 lịch trong tệp đã qua giờ → "loi" có lý do + giờ, KHÔNG tự đăng; lịch còn hạn vẫn chờ', n2.status === 200 && s(h2.map((h) => h.trang_thai)) === s(['loi', 'cho']) && /tệp/.test(h2[0].ly_do) && !!h2[0].xong_luc && h2[1].ly_do === null && h2[1].xong_luc === null
      && (await soBan()) === tep.ban.length && s((await nk('hen_loi')).slice(-1).map(({ luc, ...x }) => x)) === s([{ nguoi: 'qly_hen', viec: 'hen_loi', so_ban: null, so_khoa: 2 }]), s(h2.map((h) => [h.trang_thai, h.ly_do, h.xong_luc])));
    // giờ hẹn ĐÚNG BẰNG lúc nhập: nhập thẳng trong tiến trình này, chỉ nhận lượt mà đồng hồ không sang giây giữa chừng
    let bang = null;
    for (let i = 0; i < 20 && !bang; i++) {
      await don();
      const luc = gioVn();
      await D.nhapToanBo('admin', T.kiemTepNhap({ ...tep, hen: [{ ...HEN[0], luc }] }).du_lieu);
      if (gioVn() === luc) bang = (await q('SELECT trang_thai FROM nd_hen'))[0];
    }
    k('K5b lịch trong tệp có giờ ĐÚNG BẰNG lúc nhập → "loi", không tự đăng', bang?.trang_thai === 'loi', s(bang));
    await don();
    const { hen: _bo, ...tepCu } = tep;   // eslint-disable-line no-unused-vars
    const n3 = await nhapTb({ ...tepCu, nhat_ky: tep.nhat_ky.filter((n) => !/hen/.test(n.viec)) });
    k('K6 (K5) tệp CŨ không có hen → nhập được, so_hen 0', n3.status === 200 && n3.j.so_hen === 0 && (await soBan()) === tep.ban.length, moTa(n3));
    await don();
    await q("INSERT INTO nd_hen (luc, gia_tri, so_muc, tao_luc) VALUES (?, '{\"a\":1}', 1, ?)", [MAI, gioVn()]);
    const n4 = await nhapTb(tep);
    const conCho = await so("SELECT COUNT(*) FROM nd_hen WHERE trang_thai = 'cho'");
    await q("UPDATE nd_hen SET trang_thai = 'huy'");
    const n5 = await nhapTb(tep);
    k('K7 kho chỉ có lịch CHỜ → 409 KHO_DA_CO_DU_LIEU, không đụng lịch; kho chỉ còn lịch đã huỷ → nhập được (K5)', n4.status === 409 && n4.j.code === 'KHO_DA_CO_DU_LIEU' && conCho === 1 && n5.status === 200, `${moTa(n4)} / ${moTa(n5)}`);
    await don();
    const m = HEN[0], xau = { 'không phải danh sách': {}, 'dòng null': [null], 'giờ sai': [{ ...m, luc: '2027-02-30T08:00:00' }], 'giá trị mảng': [{ ...m, gia_tri: [1] }], 'không khoá nào': [{ ...m, gia_tri: {} }],
      'khoá sai mẫu': [{ ...m, gia_tri: { 'a b': 1 } }], 'giá trị null': [{ ...m, gia_tri: { a: null } }], 'người là số': [{ ...m, nguoi: 5 }], 'ghi chú là số': [{ ...m, ghi_chu: 5 }], 'thiếu giờ tạo': [{ ...m, tao_luc: undefined }] };
    const kq = [];
    for (const [ten, h] of Object.entries(xau)) { const r = await nhapTb({ ...tep, hen: h }); if (r.status !== 400 || r.j.code !== 'DU_LIEU_KHONG_HOP_LE') kq.push(`${ten}: ${moTa(r)}`); }
    const to = await nhapTb({ ...tep, hen: [{ ...m, gia_tri: { a: 'ệ'.repeat(349526) } }] }), n21 = await nhapTb({ ...tep, hen: Array(21).fill(m) });
    k('K8 lịch trong tệp sai (10 kiểu) → 400; quá 1 MB → 413; 21 lịch → 400 QUA_NHIEU_HEN; kho vẫn trống', kq.length === 0 && to.status === 413 && to.j.code === 'QUA_LON' && n21.status === 400 && n21.j.code === 'QUA_NHIEU_HEN' && (await soBan()) === 0
      && (await so('SELECT COUNT(*) FROM nd_hen')) === 0, kq.join(' · ') + ` / ${moTa(to)} / ${moTa(n21)}`);
    const n20 = await nhapTb({ ...tep, hen: Array(20).fill(m) });
    k('K8b (K5) đúng 20 lịch → nhập được', n20.status === 200 && n20.j.so_hen === 20, moTa(n20));
    await don();
    const vua1 = await nhapTb({ ...tep, hen: [{ ...m, gia_tri: { a: 'a'.repeat(1048576 - 8) } }] });   // {"a":""} = 8 byte
    k('K8c (K5) lịch trong tệp đúng 1.048.576 byte → nhập được', vua1.status === 200 && vua1.j.so_hen === 1, moTa(vua1));
    await don(); await nhapTb({ ...tep, hen: Array(20).fill(m) });
    const ex = await goi(A, 'GET', '/api/pos/backup/export-all', { ve: vePos });
    const wb = XLSX.read(ex.b, { type: 'buffer' });
    let tepEx = {};
    try { tepEx = JSON.parse(XLSX.utils.sheet_to_json(wb.Sheets['Nội dung App (JSON)']).map((d2) => d2.du_lieu).join('')); } catch { /* đỏ dưới */ }
    const nhan = [...doc(path.join(SV, 'routes', 'backup.js')).matchAll(/name: '(nd_hen|nd_nhat_ky_hen)', label: '([^']+)', key: '\w+', nd: true/g)].map((x) => x[2]);
    k('K9 sao lưu Excel: lịch nằm trong trang "Nội dung App (JSON)", không trang thô; hai bảng khai nd: true', nhan.length === 2 && (tepEx.hen || []).length === 20 && !nhan.some((n) => wb.SheetNames.includes(n)), `${nhan} ${(tepEx.hen || []).length}`);
    const dt = require(path.join(SV, 'utils', 'donThu.js'));
    k('K10 dọn dữ liệu thử không đụng hai bảng', ['nd_hen', 'nd_nhat_ky_hen'].every((t) => dt.BANG_KHONG_DON.includes(t) && !dt.THU_TU_XOA.includes(t)));
    // Xuất chen giữa lúc nhịp đăng: lịch đọc TRƯỚC bản → không bao giờ rơi khỏi cả hai
    const cau = [];
    const M3db = { ...M2.db, query: (c, a) => { cau.push(c); return M2.db.query(c, a); }, queryOne: (c, a) => { cau.push(c); return M2.db.queryOne(c, a); } };
    const dDb = path.join(SV, 'database.js'), dDl = path.join(SV, 'nd', 'duLieu.js'), giu = [require.cache[dDb], require.cache[dDl]];
    delete require.cache[dDl]; require.cache[dDb] = { id: dDb, filename: dDb, loaded: true, exports: M3db };
    try { await require(dDl).xuat(); } finally { [require.cache[dDb], require.cache[dDl]] = giu; }
    const iHen = cau.findIndex((c) => /FROM nd_hen/.test(c)), iBan = cau.findIndex((c) => /FROM nd_ban/.test(c));
    k('K11 xuất đọc lịch TRƯỚC bản (lịch đăng chen giữa vẫn còn trong tệp)', iHen >= 0 && iHen < iBan, `${iHen} ${iBan}`);
  });

  // ═══ B · máy ngủ dậy ═══
  muc('[B] Máy chủ tắt qua giờ hẹn, bật lại đăng bù (máy chủ thật)');
  await doan('B', async () => {
    await dungNen();
    await luu('nen', 'đăng bù'); const id = await hen(MAI);
    await tatMay(A);
    await q('UPDATE nd_hen SET luc = ? WHERE id = ?', [gioVn(-7200), id]);
    const doi = async () => { for (let i = 0; i < 60 && (await henNay(id)).trang_thai === 'cho'; i++) await cho(150); };
    A = await moMay('America/Los_Angeles');
    await doi();
    const h = await henNay(id);
    k('B1 bật lại → tự đăng bù ngay (không chờ phút sau), đúng một bản, giờ đăng là giờ Việt Nam lúc bật', h.trang_thai === 'xong' && (await soBan()) === 2 && (await banNay()).gia_tri.nen === 'đăng bù'
      && Math.abs(Date.parse(h.xong_luc + 'Z') - Date.parse(gioVn() + 'Z')) < 60000, s(h));
    await luu('nen', 'lần hai');
    const z = [await capNhat({ luc: gioVn(-300) }), await capNhat({ luc: gioVn(300) })];
    k('Z2 máy chủ ở múi giờ khác (Los Angeles): 5 phút trước → 400; 5 phút sau → nhận', z[0].status === 400 && z[1].status === 200, z.map(moTa).join(' / '));
    await tatMay(A);
    A = await moMay('UTC');
    await cho(500);
    k('B1b bật lại lần nữa → không đăng lần hai; lịch chưa tới giờ vẫn chờ', (await soBan()) === 2 && (await henNay(Number(z[1].j.hen?.id)))?.trang_thai === 'cho');
    const hen0 = [];
    const goc = global.setInterval;
    let chay = 0;
    const qGoc = M1.D.henToiGio;
    M1.D.henToiGio = async () => { chay++; return []; };
    global.setInterval = (fn, ms) => { hen0.push([fn, ms]); return 1; };
    try { M1.H.batNhip(); M1.H.batNhip(); } finally { global.setInterval = goc; }
    await cho(20);
    const ngay = chay;
    hen0[0]?.[0](); await cho(20);
    k('B2 batNhip: chạy ngay một lần, rồi mỗi 60 giây; gọi hai lần vẫn một nhịp', hen0.length === 1 && hen0[0][1] === 60000 && ngay === 1 && chay === 2, `${hen0.map((x) => x[1])} ${ngay} ${chay}`);
    M1.D.henToiGio = qGoc;
  });

  // ═══ V · hợp đồng ═══
  muc('[V] Hợp đồng + bộ kiểm');
  {
    const hd = doc(path.join(GOC, 'HOP_DONG_API_ND.md'));
    let may = {};
    try { may = JSON.parse((hd.match(/```json HOP_DONG_ND_MAY_DOC\n([\s\S]*?)\n```/) || [])[1]); } catch { /* đỏ */ }
    k('V1 PHIEN_BAN 2, hai cửa mới + hai mã lỗi trong khối máy đọc, ghi rõ trễ khoảng một phút, có nhật ký v2', /^PHIEN_BAN: 2$/m.test(hd) && may.phien_ban === 2 && (may.cua || []).some((c) => c.phuong_thuc === 'GET' && c.duong === '/hen' && c.quyen === 'nd_xem')
      && may.cua.some((c) => c.phuong_thuc === 'DELETE' && c.duong === '/hen/:id' && c.quyen === 'nd_cap_nhat') && may.ma_loi?.GIO_HEN_SAI === 400 && may.ma_loi?.QUA_NHIEU_HEN === 400
      && /trễ tối đa khoảng một phút/.test(hd) && /^- v2 \(/m.test(hd));
    k('V2 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_NDHEN1\.js'/.test(doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'))));
  }
}

main().catch((e) => { k('bài sập', false, e.stack); }).finally(() => {
  logGoc(`\nND-HEN-1: ${dat} đạt · ${hong} hỏng`);
  for (const c of dangMo) try { c.kill('SIGKILL'); } catch { /* đã thoát */ }
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
});
