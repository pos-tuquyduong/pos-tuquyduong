#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DOC-BAO-CAO-1 — cửa CHỈ ĐỌC /api/chimai/* cho máy chủ app Chi Mai · khoá riêng `cmk_` (băm, thu hồi, nhật ký, trần lượt) ·
 *  lý do phát sinh "Xuất sang Chi Mai" (chia lô như phiếu xuất, không vào hao hụt) · màn Cài đặt riêng (chủ quán + PIN).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_DOCBAOCAO1.js [--goc <thư mục có server/ + client/src/ (bản sao đột biến)>]
 *  Mở máy chủ THẬT (server/index.js) trên kho TẠM; gieo dữ liệu thẳng vào kho tạm, đọc qua HTTP. Số mong đợi viết TAY.
 *  Ngày gieo đơn: N1 = 2026-12-01, N2 = 2026-12-02; phiếu kho tạo qua cửa thật rơi vào HÔM NAY (giờ VN của máy chủ).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const GOC = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC_THU = iG > 0 ? path.resolve(process.argv[iG + 1]) : GOC;
const SV = path.join(GOC_THU, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_docbaocao1_'));
process.env.JWT_SECRET = 'thu_docbaocao1_' + crypto.randomBytes(8).toString('hex');
const nm = (m) => require(path.join(GOC, 'node_modules', m));
const jwt = nm('jsonwebtoken');
const bcrypt = nm('bcryptjs');
const XLSX = nm('xlsx');
const { createClient } = nm('@libsql/client');

// ── danh sách trắng viết TAY (so BẰNG với câu trả lời thật, với /vao và với khối máy đọc của HOP_DONG_CHI_MAI.md) ──
const TRUONG = {
  '/nguyen-lieu': ['ma', 'ma_nl', 'ten', 'don_vi_luu', 'nhom', 'dang_dung'],
  '/cong-thuc': ['ma', 'mon_id', 'mon', 'co', 'ma_nl', 'luong'],
  '/tieu-hao': ['ma', 'ngay', 'ho', 'ma_nl', 'loai', 'luong'],
  '/pha-che': ['ma', 'so_phieu', 'ngay', 'mon_id', 'mon', 'so_ra', 'ma_nl', 'tp_mon_id', 'luong'],   // DOC-BAO-CAO-2: chín cửa (số của cửa / trường mới: thu_DOCBAOCAO2.js)
  '/ban': ['ma', 'ngay', 'ho', 'mon_id', 'mon', 'co', 'kenh', 'so_ly', 'doanh_thu', 'he_so_co'],
  '/doanh-thu': ['ma', 'ngay', 'ho', 'so_don', 'don_huy', 'doanh_thu', 'giam', 'phi_ship', 'hoan', 'tien_mat', 'chuyen_khoan', 'tru_tai_khoan', 'san', 'con_no', 'lam_tron', 'tien_thoi',
    'phi_giao_that', 'phi_huy_giao', 'giam_san', 'tien_goi'],
  '/goi': ['ma', 'ngay', 'ho', 'ho_ban', 'loai', 'so_luot', 'gia_tri'],
  '/phieu-nhap': ['ma', 'so_phieu', 'ngay', 'ma_nl', 'so_luong', 'don_vi', 'gia'],
  '/vi': ['ma', 'ngay', 'ho', 'nap', 'tieu', 'vao_that', 'ra_that'],
  '/tien': ['ma', 'ngay', 'ho', 'cach', 'ban', 'thu_no', 'nap', 'tra_ra', 'rong'],   // DOC-BAO-CAO-3: mười ba cửa (số của bốn cửa mới: thu_DOCBAOCAO3.js)
  '/san-ve': ['ma', 'kenh', 'tuan_tu', 'tuan_den', 'so_tien', 'ngay_ghi'],
  '/giu-khach': ['ma', 'ngay', 'tien_nap', 'thuong_nap', 'qua', 'gift_chua_nhap', 'goi_chua_lay'],
  '/mon-bo': ['ma', 'ngay', 'mon_id', 'mon', 'loai', 'so_phan'],
  '/khung-gio': ['ma', 'thu_tu', 'ten', 'tu', 'den'],   // BAOCAO-KM-1: mười sáu cửa (số của ba cửa mới: thu_BAOCAOKM1.js)
  '/ban-gio': ['ma', 'ngay', 'ho', 'gio', 'so_ly', 'tien_mon'],
  '/khuyen-mai': ['ma', 'ho', 'loai', 'ten', 'gio_tu', 'gio_den', 'tu_ngay', 'den_ngay', 'dang_chay', 'ket_luan', 'ly_do', 'so_ngay_so', 'ly_truoc', 'ly_sau', 'ly_ngay_truoc', 'ly_ngay_sau', 'tien_ngay_truoc', 'tien_ngay_sau', 'da_giam', 'so_don', 'khach_tra', 'khach_moi'],
};
const CUA_NGAY = ['/tieu-hao', '/pha-che', '/ban', '/doanh-thu', '/goi', '/phieu-nhap', '/vi', '/tien', '/san-ve', '/mon-bo', '/ban-gio'];
const LOAI_TH = ['ban', 'hao_hut', 'kiem_ke', 'pha_che', 'xuat_chi_mai'];
const NGOAI = ['con_nua', 'data', 'success', 'trang'];
const N1 = '2026-12-01', N2 = '2026-12-02', N3 = '2026-12-03';   // N3: dữ liệu cũ (đơn chưa có hộ), ngày chỉ có hoàn — vòng sửa 4
const SDT = '0912345678', TEN_KHACH = 'Khách Bí Mật Thử';
const PIN = '4821';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 400) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doan = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten} — sập`, false, e.stack ? e.stack.split('\n').slice(0, 2).join(' ') : e); } };
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const moTa = (r) => `HTTP ${r?.status}${r?.j?.code ? ' · ' + r.j.code : ''}${r?.j?.error ? ' · ' + r.j.error : ''}`;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const gan = (a, b) => Math.abs(Number(a) - Number(b)) < 1e-6;
const xep = (a) => JSON.stringify([...a].sort());

function goiTho(cong, method, duong, { headers = {}, body } = {}) {
  return new Promise((ok, loi) => {
    const buf = body === undefined ? null : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    const h = { ...headers };
    if (buf) { h['Content-Length'] = buf.length; if (!h['Content-Type']) h['Content-Type'] = 'application/json'; }
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers: h }, (res) => {
      const ph = [];
      res.on('data', (d) => ph.push(d));
      res.on('end', () => {
        const b = Buffer.concat(ph);
        let j = null; try { j = JSON.parse(b.toString('utf8')); } catch { /* không phải JSON */ }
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
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(cong), JWT_SECRET: process.env.JWT_SECRET, TURSO_DATABASE_URL: 'file:' + fileKho, NODE_ENV: 'production' };
  const con = spawn(process.execPath, [path.join(SV, 'index.js')], { cwd: THU_MUC, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  con.stdout.on('data', (d) => { log = (log + d).slice(-300000); });
  con.stderr.on('data', (d) => { log = (log + d).slice(-300000); });
  process.on('exit', () => { try { con.kill(); } catch { /* đã thoát */ } });
  const han = Date.now() + 60000;
  let hom = null;
  for (;;) {
    if (con.exitCode !== null) throw new Error('máy thoát sớm: ' + log.slice(-400));
    try { const r = await goiTho(cong, 'GET', '/api/pos/health'); if (r.status === 200) { hom = String(r.j.timestamp).slice(0, 10); break; } } catch { /* chưa nghe */ }
    if (Date.now() > han) throw new Error('máy không lên trong 60 s: ' + log.slice(-400));
    await new Promise((r) => setTimeout(r, 200));
  }
  const db = createClient({ url: 'file:' + fileKho });
  await db.execute('PRAGMA busy_timeout = 5000');
  const q = async (sql, a = []) => (await db.execute({ sql, args: a })).rows.map((r) => ({ ...r }));
  const ghi = async (sql, a = []) => Number((await db.execute({ sql, args: a })).lastInsertRowid);
  let ipDem = 10;
  const ipMoi = () => `10.8.${Math.floor(++ipDem / 200)}.${ipDem % 200 + 1}`;
  const goi = (method, duong, { ve, body, ip = ipMoi(), headers = {} } = {}) => goiTho(cong, method, duong, {
    body, headers: { ...headers, 'cf-connecting-ip': ip, ...(ve ? { Authorization: 'Bearer ' + ve } : {}) } });
  const ownerId = Number((await q("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1"))[0].id);
  const vePos = jwt.sign({ userId: ownerId }, process.env.JWT_SECRET, { expiresIn: '1h' });
  return { q, ghi, goi, ipMoi, vePos, hom, cong, log: () => log };
}

const ngayCong = (ngay, n) => { const d = new Date(`${ngay}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Khối máy đọc của hợp đồng: JSON giữa hai dấu HOP_DONG_MAY_DOC. Không có / hỏng → null. */
function khoiMayDoc() {
  const md = doc(path.join(GOC_THU, 'HOP_DONG_CHI_MAI.md'));
  const m = md.match(/<!-- HOP_DONG_MAY_DOC:BAT_DAU -->\s*```json\s*([\s\S]*?)```\s*<!-- HOP_DONG_MAY_DOC:HET -->/);
  try { return m ? JSON.parse(m[1]) : null; } catch { return null; }
}

async function main() {
  const M = await moMay();
  const { q, ghi, goi, vePos } = M;
  const HOM = M.hom;
  await q("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'admin', '2026-11-14T08:00:00')", [bcrypt.hashSync(PIN, 4)]);
  const taoNguoi = async (ten, role) => {
    const r = await goi('POST', '/api/pos/users', { ve: vePos, body: { username: ten, password: 'matkhau1', display_name: ten, role } });
    return { id: r.j.user?.id, ve: jwt.sign({ userId: r.j.user?.id }, process.env.JWT_SECRET, { expiresIn: '1h' }) };
  };
  const QL = await taoNguoi('ql_dbc', 'manager');
  const NV = await taoNguoi('nv_dbc', 'staff');
  // quản lý được trao ĐỦ quyền thêm (QUYEN-THEM-1) — vẫn không vào được Cài đặt riêng (mục 7: không trao)
  await q("UPDATE pos_users SET quyen_them = 'qt_thong_bao,qt_may_in,qt_giao_viec,qt_khoi_phuc,qt_tai_khoan,qt_hoa_don,qt_lam_lai,qt_hoan_tien,qt_giam_gia,qt_qua,qt_goi_nap,qt_ban_khong_kiem,qt_ho_kenh,qt_xoa_tk_khach' WHERE id = ?", [QL.id]).catch(() => null);
  const RIENG = '/api/pos/cai-dat-rieng';
  const vao = (ve, pin) => goi('POST', `${RIENG}/vao`, { ve, body: pin === undefined ? {} : { pin } });
  const taoKhoa = (ve = vePos, pin = PIN) => goi('POST', `${RIENG}/chimai/khoa`, { ve, body: { pin } });
  const thuHoi = (ve = vePos, pin = PIN) => goi('POST', `${RIENG}/chimai/khoa/thu-hoi`, { ve, body: { pin } });
  const sai = async () => Number((await q('SELECT sai FROM pos_pin_chu_quan WHERE id = 1'))[0]?.sai);
  const demKhoa = async () => { try { return Number((await q('SELECT COUNT(*) AS n FROM pos_chimai_khoa'))[0].n); } catch { return -1; } };
  const keo = (khoa, cua, qs = '', o = {}) => goi('GET', `/api/chimai${cua}${qs}`, { headers: khoa === null ? {} : { Authorization: 'Bearer ' + khoa }, ...o });
  const KHOANG = `?tu=${N1}&den=${HOM}`;

  // ═══ F · màn Cài đặt riêng: chủ quán + PIN ═══
  muc('[F] Cài đặt riêng — chủ quán + PIN mỗi lần vào');
  let vaoDung = null;
  await doan('F', async () => {
    const f1a = await vao(vePos);
    const f1b = await vao(vePos, '0000');
    k('F1 /vao không PIN · PIN sai → 400 PIN_CHU_QUAN_SAI, không có dữ liệu thẻ', f1a.status === 400 && f1a.j.code === 'PIN_CHU_QUAN_SAI' && f1b.status === 400
      && f1b.j.code === 'PIN_CHU_QUAN_SAI' && f1a.j.the === undefined && f1b.j.the === undefined, `${moTa(f1a)} | ${moTa(f1b)}`);
    const truoc = await demKhoa();
    const f2a = await taoKhoa(vePos, '1111');
    const f2b = await thuHoi(vePos, '1111');
    k('F2 tạo / thu hồi khoá với PIN sai → 400 PIN_CHU_QUAN_SAI, bảng khoá không đổi (và bảng có — bước 112 đã chạy)', f2a.status === 400 && f2a.j.code === 'PIN_CHU_QUAN_SAI'
      && f2b.status === 400 && f2b.j.code === 'PIN_CHU_QUAN_SAI' && truoc === 0 && (await demKhoa()) === 0 && f2a.j.khoa === undefined, `${moTa(f2a)} | ${moTa(f2b)} | khoá ${truoc}`);
    vaoDung = await vao(vePos, PIN);
    const cm = vaoDung.j.the?.chimai;
    k('F4 chủ quán + PIN đúng → 200, thẻ chimai có trạng thái (chưa có khoá), nhật ký (mảng), loại dữ liệu; PIN đúng đặt lại bộ đếm sai về 0',
      vaoDung.status === 200 && vaoDung.j.success === true && cm?.trang_thai?.co_khoa === false && Array.isArray(cm?.nhat_ky) && Array.isArray(cm?.loai_du_lieu)
      && (await sai()) === 0, `${moTa(vaoDung)} ${JSON.stringify(vaoDung.j).slice(0, 200)}`);
    const ds = cm?.loai_du_lieu || [];
    k('F5 loại dữ liệu cửa trả (một nguồn với cửa) = ĐÚNG 16 cửa, trường mỗi cửa BẰNG danh sách tay, mỗi cửa có tên lời thường',
      xep(ds.map((d) => d.cua)) === xep(Object.keys(TRUONG)) && ds.every((d) => JSON.stringify(d.truong) === JSON.stringify(TRUONG[d.cua]) && typeof d.ten === 'string' && d.ten.length > 3),
      JSON.stringify(ds).slice(0, 300));
    const ketQua = [];
    for (const [ai, ve] of [['quản lý (đủ 14 quyền thêm)', QL.ve], ['nhân viên', NV.ve]]) {
      for (const [ten, r] of [['vào', await vao(ve, PIN)], ['tạo', await taoKhoa(ve)], ['thu hồi', await thuHoi(ve)]]) ketQua.push([ai, ten, r.status, r.j.code, r.j.the, r.j.khoa]);
    }
    k('F3 quản lý (kể cả được trao đủ quyền thêm) / nhân viên: vào · tạo · thu hồi → 403 CHI_CHU_QUAN, không dữ liệu, KHÔNG tốn lượt PIN (sai vẫn 0), không khoá nào',
      ketQua.every((x) => x[2] === 403 && x[3] === 'CHI_CHU_QUAN' && x[4] === undefined && x[5] === undefined) && (await sai()) === 0 && (await demKhoa()) === 0, JSON.stringify(ketQua));
  });

  // ═══ A · khoá: tạo, băm, thu hồi, 401 ═══
  muc('[A] Khoá riêng cmk_ — 401 / 200 / thu hồi / băm');
  let K = null;
  await doan('A', async () => {
    const t1 = await taoKhoa();
    const k1 = t1.j.khoa;
    k('A0 tạo khoá → 200, khoá dạng cmk_ + 43 ký tự base64url (32 byte), hiện trong câu trả lời tạo', t1.status === 200 && /^cmk_[A-Za-z0-9_-]{43}$/.test(String(k1)), moTa(t1));
    let dong = [];
    try { dong = await q('SELECT * FROM pos_chimai_khoa'); } catch { /* chưa có bảng */ }
    k('H1 bảng khoá chỉ giữ băm: một dòng đang dùng, ma_bam = sha256(khoá) (64 hex), KHÔNG cột nào chứa chuỗi khoá', dong.length === 1 && dong[0].ma_bam === sha(String(k1))
      && dong[0].thu_hoi_luc === null && !JSON.stringify(dong).includes(String(k1).slice(4)), JSON.stringify(dong).slice(0, 200));
    const v2 = await vao(vePos, PIN);
    k('B3 câu trả lời /vao sau khi có khoá: co_khoa true, có tao_luc / tao_boi, KHÔNG có ma_bam, không chuỗi khoá', v2.j.the?.chimai?.trang_thai?.co_khoa === true
      && v2.j.the.chimai.trang_thai.tao_boi === 'admin' && !/ma_bam/.test(v2.b.toString()) && !v2.b.toString().includes(String(k1).slice(4)) && !v2.b.toString().includes(sha(String(k1))),
      v2.b.toString().slice(0, 300));
    const posk = (await goi('POST', '/api/pos/backup/khoa-tu-dong', { ve: vePos, body: { pin: PIN } })).j.khoa;
    const a = [
      ['A1 không tiêu đề', await keo(null, '/nguyen-lieu')],
      ['A2 Bearer rỗng', await goi('GET', '/api/chimai/nguyen-lieu', { headers: { Authorization: 'Bearer ' } })],
      ['A3 khoá sai đúng tiền tố', await keo('cmk_' + 'A'.repeat(43), '/nguyen-lieu')],
      ['A4 vé JWT chủ quán', await keo(vePos, '/nguyen-lieu')],
      ['A5 khoá sao lưu posk_', await keo(String(posk), '/nguyen-lieu')],
      ['A5b khoá đúng nhưng thiếu chữ Bearer', await goi('GET', '/api/chimai/nguyen-lieu', { headers: { Authorization: String(k1) } })],
    ];
    k('A1–A5 không khoá / khoá sai / vé nhân viên / khoá sao lưu → 401 CHUA_DANG_NHAP, không có data', a.every(([, r]) => r.status === 401 && r.j.code === 'CHUA_DANG_NHAP' && r.j.data === undefined),
      a.map(([t, r]) => `${t}: ${moTa(r)}`).join(' | '));
    const a8 = [];
    for (const cua of Object.keys(TRUONG)) a8.push([cua, await keo(k1, cua, CUA_NGAY.includes(cua) ? KHOANG : '')]);
    k('A8 khoá đúng → cả 16 cửa 200 success: true, data là mảng', a8.every(([, r]) => r.status === 200 && r.j.success === true && Array.isArray(r.j.data)),
      a8.map(([c, r]) => `${c}: ${moTa(r)}`).join(' | '));
    const t2 = await taoKhoa();
    const k2 = t2.j.khoa;
    const a7a = await keo(k1, '/nguyen-lieu');
    const a7b = await keo(k2, '/nguyen-lieu');
    k('A7 tạo khoá 2 → khoá 1 = 401 ngay, khoá 2 = 200', a7a.status === 401 && a7b.status === 200 && k2 !== k1, `${moTa(a7a)} | ${moTa(a7b)}`);
    const th = await thuHoi();
    const a6 = await keo(k2, '/nguyen-lieu');
    const th2 = await thuHoi();
    let conDung = -1;
    try { conDung = Number((await q('SELECT COUNT(*) AS n FROM pos_chimai_khoa WHERE thu_hoi_luc IS NULL'))[0].n); } catch { /* chưa có bảng */ }
    k('A6 thu hồi → 200; khoá vừa thu hồi = 401 ngay; thu hồi lần nữa → 404 KHONG_TIM_THAY; dòng cũ giữ lại (lịch sử), không dòng nào đang dùng', th.status === 200
      && a6.status === 401 && a6.j.code === 'CHUA_DANG_NHAP' && th2.status === 404 && th2.j.code === 'KHONG_TIM_THAY' && (await demKhoa()) === 2 && conDung === 0,
      `${moTa(th)} | ${moTa(a6)} | ${moTa(th2)} | đang dùng ${conDung}`);
    // A6b: tạo k1, tạo k2, thu hồi → Nhật ký Cài đặt ĐÚNG 3 dòng của cửa khoa_chi_mai, kiểu bí mật, chỉ "đã đổi / đã xoá" (không băm, không khoá); thu hồi lần 2 (404) không ghi
    const nkcd = await q("SELECT man, khoa, cu, moi, kieu, ai FROM pos_nhat_ky_cai_dat WHERE cua = 'khoa_chi_mai' ORDER BY id").catch(() => []);
    const bamDa = (await q('SELECT ma_bam FROM pos_chimai_khoa').catch(() => [])).map((d) => d.ma_bam);
    k('A6b Nhật ký Cài đặt: tạo · tạo · thu hồi khoá = ĐÚNG 3 dòng cửa khoa_chi_mai (màn Cài đặt riêng, kiểu bi_mat, cũ trống, mới "đã đổi" · "đã đổi" · "đã xoá"), không băm / khoá',
      JSON.stringify(nkcd.map((d) => d.moi)) === JSON.stringify(['đã đổi', 'đã đổi', 'đã xoá']) && nkcd.every((d) => d.kieu === 'bi_mat' && d.cu === null && d.man === 'Cài đặt riêng'
      && d.ai === 'admin') && bamDa.length === 2 && !bamDa.some((b) => JSON.stringify(nkcd).includes(b)) && ![k1, k2].some((x) => JSON.stringify(nkcd).includes(String(x).slice(4))),
      JSON.stringify(nkcd).slice(0, 300));
    // H6: hai lần Tạo cùng lúc → đúng MỘT khoá đang dùng, và khoá còn dùng được là khoá của MỘT câu trả lời 200
    const [h6a, h6b] = await Promise.all([taoKhoa(), taoKhoa()]);
    let dangDung = [];
    try { dangDung = await q('SELECT ma_bam FROM pos_chimai_khoa WHERE thu_hoi_luc IS NULL'); } catch { /* chưa có bảng */ }
    const thang = [h6a, h6b].filter((r) => r.status === 200 && dangDung.some((d) => d.ma_bam === sha(String(r.j.khoa))));
    k('H6 hai lần Tạo cùng lúc → đúng MỘT khoá đang dùng; đó là khoá của một câu trả lời 200', dangDung.length === 1 && thang.length === 1, `${moTa(h6a)} | ${moTa(h6b)} | ${dangDung.length}`);
    K = thang[0]?.j.khoa || null;
    let loiH7 = null;
    try { await q("INSERT INTO pos_chimai_khoa (ma_bam, tao_luc, tao_boi) VALUES ('x', '2026-12-01T00:00:00', 'thu')"); } catch (e) { loiH7 = e; }
    k('H7 chèn thẳng dòng khoá đang dùng thứ hai vào CSDL → CSDL từ chối (UNIQUE — chỉ mục một phần "tối đa một khoá đang dùng")', !!loiH7 && /UNIQUE/i.test(String(loiH7.message)),
      loiH7 ? loiH7.message : 'chèn được');
  });

  // ═══ gieo dữ liệu ═══
  const id = {};
  await doan('gieo', async () => {
    const nhom = await ghi("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Trái cây', 1)");
    const themNL = (ten) => ghi(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc) VALUES (?, ?, ?, 'g', 'g', 1, 10, '2026-11-01T00:00:00')`,
      [ten, ten.toLowerCase(), nhom]);
    id.A = await themNL('Cam DBC'); id.B = await themNL('Trà DBC'); id.C = await themNL('Đường DBC');
    const themSP = (code, ten) => ghi("INSERT INTO pos_products (code, name, category, price, is_active) VALUES (?, ?, 'tea', 30000, 1)", [code, ten]);
    id.PHA = await themSP('DBC1', 'Trà pha DBC'); id.SAN = await themSP('DBC2', 'Nước làm sẵn DBC');
    const sp1 = await goi('PUT', `/api/pos/kho/san-pham/${id.PHA}`, { ve: vePos, body: { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: id.B, luong: 20 }] } });
    const sp2 = await goi('PUT', `/api/pos/kho/san-pham/${id.SAN}`, { ve: vePos, body: { kieu: 'lam_san', han_ngay: 1, cong_thuc: [{ nguyen_lieu_id: id.C, luong: 30 }] } });
    await q("INSERT INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', 40000, 1.4)", [id.PHA]);
    if (sp1.status !== 200 || sp2.status !== 200) throw new Error(`lưu công thức: ${moTa(sp1)} | ${moTa(sp2)}`);
    // đơn: (ngày giờ, hộ, trạng thái, dòng [[món, cỡ, sl, đơn giá]], tiền)
    let soDon = 0;
    const don = async (luc, ho, status, dong, t = {}) => {
      const tong = dong.reduce((s, d) => s + d[2] * d[3], 0);
      const oid = await ghi(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, discount, total, shipping_fee, payment_method, cash_amount, transfer_amount,
        balance_amount, san_tra, status, payment_status, created_at, ho_id) VALUES (?, ?, ?, ?, ?, ?, 0, 'cash', ?, ?, ?, ?, ?, 'paid', ?, ?)`, [`DBC-${++soDon}`, SDT, TEN_KHACH, tong,
        t.giam || 0, tong - (t.giam || 0), t.tm || 0, t.ck || 0, t.vi || 0, t.san || 0, status, luc, ho]);
      for (const [mon, co, sl, gia] of dong) {
        await q('INSERT INTO pos_order_items (order_id, product_id, product_name, quantity, unit_price, total_price, co_ma) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [oid, mon, mon === id.PHA ? 'Trà pha DBC' : mon === id.SAN ? 'Nước làm sẵn DBC' : 'Gói nạp', sl, gia, sl * gia, co]);
      }
      return oid;
    };
    id.o1 = await don(`${N1}T10:00:00`, 1, 'completed', [[id.PHA, 'thuong', 2, 30000]], { giam: 5000, tm: 55000 });
    await q('UPDATE pos_orders SET tien_thoi = 12000 WHERE id = ?', [id.o1]);   // ghép TIEN-THUA-2: khách để lại 12.000 tiền thừa
    id.o2 = await don(`${N1}T11:00:00`, 2, 'completed', [[id.PHA, 'lon', 1, 40000]], { vi: 40000 });
    id.o3 = await don(`${N1}T12:00:00`, 1, 'cancelled', [[id.PHA, 'thuong', 5, 30000]], { tm: 150000 });
    id.o4 = await don(`${N1}T13:00:00`, null, 'completed', [[-2000001, null, 1, 100000]], { tm: 100000 });
    id.o5 = await don(`${N1}T14:00:00`, 1, 'completed', [[id.SAN, null, 1, 25000]], { san: 25000 });
    id.o6 = await don(`${N1}T15:00:00`, 1, 'refunded', [[id.PHA, 'thuong', 1, 30000]], { tm: 30000 });
    id.o7 = await don(`${N2}T09:00:00`, 2, 'completed', [[id.PHA, 'thuong', 3, 30000]], { ck: 90000 });
    id.o8 = await don(`${N2}T16:00:00`, 1, 'cancelled', [[id.PHA, 'thuong', 1, 30000]], { vi: 30000 });   // E6b: đơn huỷ trả bằng ví — không là "tiêu ví" (Đối soát)
    // soát vòng 2 — mỗi vế công thức ví / kênh có dữ liệu khác 0 (ngày N2, hộ 2: không đụng số tay N1 và hộ 1 N2 của E9 / E10)
    id.o9 = await don(`${N2}T11:00:00`, 2, 'completed', [[id.PHA, 'thuong', 1, 30000]], { vi: 10000 });
    await q('UPDATE pos_orders SET parent_balance_amount = 20000 WHERE id = ?', [id.o9]);   // E6b / E6c: 10.000 ví + 20.000 ví người thân
    id.o10 = await don(`${N2}T12:00:00`, 2, 'completed', [[-2000001, null, 1, 50000]], { tm: 50000 });   // đơn nạp của hộ 2
    await q("INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, order_id, created_at) VALUES (?, ?, 'topup', 50000, ?, ?)", [SDT, TEN_KHACH, id.o10, `${N2}T12:00:00`]);
    await q("INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, order_id, created_at) VALUES (?, ?, 'refund', 15000, ?, ?)", [SDT, TEN_KHACH, id.o9, `${N2}T13:00:00`]);   // hoàn ví ≠ nạp
    id.o11 = await don(`${N2}T14:00:00`, 2, 'completed', [[id.PHA, 'thuong', 1, 30000]], { ck: 30000 });   // E1c: đơn App (phiên đã thu + đơn App)
    const phienApp = await ghi(`INSERT INTO pos_phien_thanh_toan (than, tong, con_lai, cach, trang_thai, het_han, order_id, nguon, nguoi_tao, tao_luc)
      VALUES ('{}', 30000, 0, 'chuyen_khoan', 'da_thu', ?, ?, 'app', 'app', ?)`, [`${N2}T14:15:00`, id.o11, `${N2}T14:00:00`]);
    await q("INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, xong, tao_luc) VALUES ('DBC-APP-1', ?, 'k_dbc', 'b_dbc', '{}', ?, 1, ?)", [SDT, phienApp, `${N2}T14:00:00`]);
    // vòng sửa 4 (soát vòng 3): N3 — đơn CŨ chưa có hộ (ho_id NULL) có món + tiền hoàn → hộ 1; hộ 2 ngày N3 không đơn nào, chỉ có tiền hoàn (của đơn N2);
    // N2 — nạp tay của hộ 2 không gắn đơn (t.ho_id = 2)
    id.o12 = await don(`${N3}T10:00:00`, null, 'refunded', [[id.PHA, 'thuong', 1, 30000]], { tm: 30000 });
    await q(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc) VALUES (?, 2, 'DBC-12', ?, ?, 30000, 'tien_mat', 'admin', ?)`,
      [id.o12, N3, SDT, `${N3}T15:00:00`]);
    await q(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc) VALUES (?, 3, 'DBC-7', ?, ?, 20000, 'tien_mat', 'admin', ?)`,
      [id.o7, N2, SDT, `${N3}T16:00:00`]);
    await q("INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, order_id, ho_id, created_at) VALUES (?, ?, 'topup', 20000, NULL, 2, ?)", [SDT, TEN_KHACH, `${N2}T15:00:00`]);
    await q("INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, order_id, created_at) VALUES (?, ?, 'topup', 100000, ?, ?)", [SDT, TEN_KHACH, id.o4, `${N1}T13:00:00`]);
    await q(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc) VALUES (?, 1, 'DBC-6', ?, ?, 30000, 'tien_mat', 'admin', ?)`,
      [id.o6, N1, SDT, `${N2}T10:00:00`]);
    const kenh = (await q('SELECT id, tien_to FROM pos_kenh ORDER BY id LIMIT 1'))[0];
    id.tienTo = kenh.tien_to;
    await q(`INSERT INTO pos_don_kenh (order_id, kenh_id, ma_san, ma_san_chuan, ten_khach, tong_gia_kenh, phi_pn, thue_pn, phi, thue, du_kien_ve, luc) VALUES (?, ?, 'S1', 'S1', ?, 25000, 0, 0, 0, 0, 25000, ?)`,
      [id.o5, kenh.id, TEN_KHACH, `${N1}T14:00:00`]);
    await q("INSERT INTO pos_kenh_chuyen (kenh_id, tuan_tu, so_tien, ghi_chu, nguoi, luc) VALUES (?, '2026-12-07', 20000, ?, 'admin', '2026-12-14T09:00:00')", [kenh.id, `${TEN_KHACH} ${SDT}`]);   // DOC-BAO-CAO-3: /san-ve
    // DOC-BAO-CAO-2: gói mua ngày 20.11 (ngoài mọi khoảng có số tay), kết thúc N1 → /goi có một dòng
    const goiSp = await ghi("INSERT INTO pos_packages (code, name, price, total_qty) VALUES ('DBCG', 'Gói DBC', 70000, 7)");
    const oGoi = await don('2026-11-20T10:00:00', 1, 'completed', [[-goiSp, null, 1, 70000]], { tm: 70000 });
    await q(`INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, created_at, updated_at)
      VALUES (?, ?, ?, 7, 0, 'cancelled', '2026-11-20T10:00:00', ?)`, [SDT, goiSp, oGoi, `${N1}T10:00:00`]);
    // phiếu kho gieo thẳng (đã duyệt): bán · đồ pha bỏ của đơn huỷ · pha chế · kiểm kê · nhận hàng (kèm lô) · làm lại qua 0 giờ · phiếu huỷ
    let soP = 0;
    const phieu = async (loai, tt, taoLuc, duyetLuc, o = {}) => ghi(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc, su_co, don_hang_id, ghi_chu)
      VALUES (?, ?, ?, 'admin', ?, 'admin', ?, ?, ?, ?)`, [loai, `DBC-${loai}-${++soP}`, tt, taoLuc, duyetLuc, o.suCo ?? null, o.don ?? null, o.ghiChu ?? null]);
    const dong = (pid, cot, ma, so, loai, lo = null, gia = null) => ghi(`INSERT INTO kho_phieu_dong (phieu_id, ${cot}, lo_id, so_luong, don_gia, loai, nguoi, luc) VALUES (?, ?, ?, ?, ?, ?, 'admin', '2026-12-01T00:00:00')`,
      [pid, ma, lo, so, gia, loai]);
    const pBan = await phieu('PS', 'da_duyet', `${N1}T11:00:00`, `${N1}T11:00:00`, { suCo: 'ban_hang', don: id.o2, ghiChu: `Đơn #${id.o2}` });
    await dong(pBan, 'nguyen_lieu_id', id.B, -28, 'ban');
    const pBo = await phieu('PS', 'da_duyet', `${N1}T12:00:00`, `${N1}T12:00:00`, { suCo: 'ban_hang', don: id.o3, ghiChu: `Đơn #${id.o3} · hao hụt: huỷ đơn — đồ đã pha bỏ đi` });
    await dong(pBo, 'nguyen_lieu_id', id.B, -100, 'ban');
    const pPx = await phieu('PX', 'da_duyet', `${N1}T08:00:00`, `${N1}T08:00:00`);
    await dong(pPx, 'san_pham_id', id.SAN, 10, 'thanh_pham');
    await dong(pPx, 'nguyen_lieu_id', id.C, -50, 'xuat');
    const pKk = await phieu('KK', 'da_duyet', `${N1}T21:00:00`, `${N1}T21:00:00`);
    await dong(pKk, 'nguyen_lieu_id', id.C, -5, 'kiem_ke');
    await dong(pKk, 'nguyen_lieu_id', id.B, 3, 'kiem_ke');
    const pHuy = await phieu('PS', 'huy', `${N1}T09:00:00`, `${N1}T09:00:00`, { suCo: 'hong' });
    await dong(pHuy, 'nguyen_lieu_id', id.A, -999, 'phat_sinh');
    const pLl = await phieu('PS', 'da_duyet', `${N1}T23:50:00`, `${N2}T00:10:00`, { suCo: 'lam_lai', ghiChu: 'Làm lại đơn DBC-7' });
    await dong(pLl, 'nguyen_lieu_id', id.B, -20, 'phat_sinh');
    await q("INSERT INTO kho_lam_lai (don_hang_id, ma_don, trang_thai, phieu_id, nguoi, luc, nguoi_duyet, duyet_luc) VALUES (?, 'DBC-7', 'da_lam', ?, 'nv_dbc', ?, 'admin', ?)",
      [id.o7, pLl, `${N1}T23:50:00`, `${N2}T00:10:00`]);
    const pBan3 = await phieu('PS', 'da_duyet', `${N3}T10:00:00`, `${N3}T10:00:00`, { suCo: 'ban_hang', don: id.o12, ghiChu: `Đơn #${id.o12}` });   // phiếu bán của đơn chưa có hộ
    await dong(pBan3, 'nguyen_lieu_id', id.C, -15, 'ban');
    const pTp = await phieu('PS', 'da_duyet', `${N3}T11:00:00`, `${N3}T11:00:00`, { suCo: 'hong' });   // hỏng thành phẩm: dòng KHÔNG nguyên liệu
    await dong(pTp, 'san_pham_id', id.SAN, -1, 'phat_sinh');
    // nhận hàng N1: lô Cam — quá hạn (hôm qua), hạn gần (+5), hạn xa (+30), không hạn; lô Trà / Đường không hạn
    const pPnCu = await phieu('PN', 'huy', `${N1}T06:00:00`, `${N1}T06:00:00`);   // soát vòng 2: phiếu nhận đã SỬA — bản cũ huỷ, không vào nhận lẫn tồn (E11, E14)
    await dong(pPnCu, 'nguyen_lieu_id', id.A, 77, 'nhap', null, 10);
    id.pPn = await phieu('PN', 'da_duyet', `${N1}T07:00:00`, `${N1}T07:00:00`);
    const lo = async (nl, so, han) => {
      const l = await ghi('INSERT INTO kho_lo (nguyen_lieu_id, so_luong, han_dung, gia_von, phieu_id, tao_luc) VALUES (?, ?, ?, 10, ?, ?)', [nl, so, han, id.pPn, `${N1}T07:00:00`]);
      await dong(id.pPn, 'nguyen_lieu_id', nl, so, 'nhap', l, 10);
      return l;
    };
    id.loQH = await lo(id.A, 100, `${ngayCong(HOM, -1)}T08:00:00`);
    id.loXa = await lo(id.A, 200, `${ngayCong(HOM, 30)}T08:00:00`);
    id.loGan = await lo(id.A, 150, `${ngayCong(HOM, 5)}T08:00:00`);
    id.loKH = await lo(id.A, 500, null);
    await lo(id.B, 1000, null);
    await lo(id.C, 1000, null);
  });

  // ═══ D · Xuất sang Chi Mai ═══
  muc('[D] Phát sinh "Xuất sang Chi Mai" — như phiếu xuất (lô còn hạn, hạn gần trước), không vào hao hụt');
  const ton = async (nl) => Number(((await goi('GET', '/api/pos/kho/ton', { ve: vePos })).j.nguyen_lieu || []).find((x) => x.id === nl)?.ton);
  const taoPS = (ve, than) => goi('POST', '/api/pos/kho/phieu-phat-sinh', { ve, body: { ...than, ma_gui: 'dbc-' + crypto.randomBytes(6).toString('hex') } });
  const dongCua = (pid) => q("SELECT lo_id, so_luong, loai FROM kho_phieu_dong WHERE phieu_id = ? ORDER BY id", [pid || 0]);
  const haoHut = async () => (await goi('GET', `/api/pos/reports/doi-soat/hao-hut?tu=${HOM}&den=${HOM}`, { ve: vePos })).j;
  const thHom = async () => ((await keo(K, '/tieu-hao', `?tu=${HOM}&den=${HOM}`)).j.data || []);
  let pCm = null;
  await doan('D', async () => {
    const gy = await goi('GET', '/api/pos/kho/phat-sinh/goi-y?su_co=chi_mai', { ve: vePos });
    const mucGy = gy.j.muc || [];
    k('D0 gợi ý "món nào" cho Xuất sang Chi Mai: chỉ nguyên liệu (không thành phẩm), có Cam', gy.status === 200 && mucGy.length > 0 && mucGy.every((m) => m.nguyen_lieu_id && !m.san_pham_id)
      && mucGy.some((m) => m.nguyen_lieu_id === id.A), `${moTa(gy)} ${JSON.stringify(mucGy).slice(0, 200)}`);
    const sp = await taoPS(vePos, { su_co: 'chi_mai', muc: [{ san_pham_id: id.SAN, luong: 1 }] });
    const loR = await taoPS(vePos, { su_co: 'chi_mai', muc: [{ lo_id: id.loXa, luong: 1 }] });
    k('D0b Xuất sang Chi Mai chỉ nguyên liệu: dòng thành phẩm / dòng chọn lô → 400 DONG_SAI', sp.status === 400 && sp.j.code === 'DONG_SAI' && loR.status === 400 && loR.j.code === 'DONG_SAI',
      `${moTa(sp)} | ${moTa(loR)}`);
    const t0 = await ton(id.A);
    const hh0 = await haoHut();
    const d1 = await taoPS(vePos, { su_co: 'chi_mai', muc: [{ nguyen_lieu_id: id.A, luong: 300 }] });
    pCm = d1.j.phieu?.id ?? d1.j.id;
    const t1 = await ton(id.A);
    const dCm = await dongCua(pCm);
    k('D1 chủ quán tạo Xuất sang Chi Mai 300 g Cam → 200, tự duyệt, tồn Cam giảm ĐÚNG 300', d1.status === 200 && gan(t0 - t1, 300), `${moTa(d1)} tồn ${t0} → ${t1}`);
    const theoLo = Object.fromEntries(dCm.map((d) => [Number(d.lo_id), -Number(d.so_luong)]));
    k('D1a chia lô ĐÚNG luật phiếu xuất: lô còn hạn, hạn gần trước → lô +5 ngày 150 g, lô +30 ngày 150 g; KHÔNG lô quá hạn, KHÔNG lô không hạn',
      dCm.length === 2 && gan(theoLo[id.loGan], 150) && gan(theoLo[id.loXa], 150) && dCm.every((d) => d.loai === 'phat_sinh'), JSON.stringify(dCm));
    const hh1 = await haoHut();
    k('D2 Đối soát › Hao hụt: khối phát sinh KHÔNG có chi_mai; tổng giá vốn phát sinh không đổi sau phiếu', hh1.phat_sinh && !hh1.phat_sinh.some((p) => p.su_co === 'chi_mai')
      && JSON.stringify(hh1.phat_sinh) === JSON.stringify(hh0.phat_sinh), JSON.stringify([hh0.phat_sinh, hh1.phat_sinh]));
    const th = await thHom();
    const cm = th.filter((d) => d.ma_nl === id.A && d.loai === 'xuat_chi_mai');
    k('D4 cửa /tieu-hao: dòng loai xuat_chi_mai Cam 300 g, hộ null (kho chung); KHÔNG có ở hao_hut', cm.length === 1 && gan(cm[0].luong, 300) && cm[0].ho === null
      && !th.some((d) => d.ma_nl === id.A && d.loai === 'hao_hut'), JSON.stringify(th));
    // đối chứng: phiếu hỏng 10 g Cam CÓ vào hao hụt, và trừ lô theo luật phát sinh (FEFO kể cả quá hạn → lô quá hạn)
    const hg = await taoPS(vePos, { su_co: 'hong', muc: [{ nguyen_lieu_id: id.A, luong: 10 }] });
    const dHg = await dongCua(hg.j.phieu?.id ?? hg.j.id);
    const hh2 = await haoHut();
    k('D2b đối chứng: phiếu Hỏng 10 g Cam → khối phát sinh có hong (giá vốn 100 đ); trừ lô quá hạn như cũ (luật phát sinh KHÔNG đổi)', hg.status === 200
      && (hh2.phat_sinh || []).some((p) => p.su_co === 'hong' && p.gia_von === 100) && dHg.length === 1 && Number(dHg[0].lo_id) === id.loQH, `${moTa(hg)} ${JSON.stringify(hh2.phat_sinh)} ${JSON.stringify(dHg)}`);
    const th2 = await thHom();
    k('D4b sau phiếu Hỏng: Cam có hao_hut 10 g và xuat_chi_mai vẫn 300 g (hai loại tách)', th2.some((d) => d.ma_nl === id.A && d.loai === 'hao_hut' && gan(d.luong, 10))
      && th2.some((d) => d.ma_nl === id.A && d.loai === 'xuat_chi_mai' && gan(d.luong, 300)), JSON.stringify(th2));
    // D1b: nhân viên, quyền "xuất không cần duyệt" tắt → chờ duyệt; duyệt xong mới trừ + mới ra cửa
    await q("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'kho_xuat_khong_duyet', 0)");
    const tA = await ton(id.A);
    const nv = await taoPS(NV.ve, { su_co: 'chi_mai', muc: [{ nguyen_lieu_id: id.A, luong: 20 }] });
    const pNv = nv.j.phieu?.id ?? nv.j.id;
    const tt = (await q('SELECT trang_thai FROM kho_phieu WHERE id = ?', [pNv || 0]))[0]?.trang_thai;
    const truocDuyet = (await thHom()).find((d) => d.ma_nl === id.A && d.loai === 'xuat_chi_mai')?.luong;
    const dy = await goi('POST', `/api/pos/kho/phieu/${pNv}/duyet`, { ve: vePos, body: { pin: PIN } });   // QUYEN-THEM-2 (ghép 26.12): phiếu gửi đích danh chủ quán, duyệt hỏi PIN
    const sauDuyet = (await thHom()).find((d) => d.ma_nl === id.A && d.loai === 'xuat_chi_mai')?.luong;
    k('D1b nhân viên tạo Xuất sang Chi Mai 20 g → chờ duyệt, chưa trừ tồn, cửa đọc vẫn 300; chủ quán duyệt + PIN → tồn −20, cửa đọc 320', nv.status === 200 && tt === 'cho_duyet'
      && gan(await ton(id.A), tA - 20) && gan(truocDuyet, 300) && dy.status === 200 && gan(sauDuyet, 320), `${moTa(nv)} ${tt} ${moTa(dy)} ${truocDuyet} → ${sauDuyet}`);
    // D1c: chủ quán sửa phiếu 300 → 200 (giữ lý do)
    const tB = await ton(id.A);
    const sua = await goi('POST', `/api/pos/kho/phieu/${pCm}/sua`, { ve: vePos, body: { ly_do: 'gửi ít hơn', muc: [{ nguyen_lieu_id: id.A, luong: 200 }] } });
    const pMoi = sua.j.phieu?.id ?? sua.j.id;
    const suCoMoi = (await q('SELECT su_co FROM kho_phieu WHERE id = ?', [pMoi || 0]))[0]?.su_co;
    const sauSua = (await thHom()).find((d) => d.ma_nl === id.A && d.loai === 'xuat_chi_mai')?.luong;
    const hh3 = await haoHut();
    k('D1c chủ quán sửa phiếu Xuất sang Chi Mai 300 → 200: phiếu mới giữ su_co chi_mai, tồn +100, cửa đọc 220, Hao hụt vẫn không có chi_mai', sua.status === 200 && suCoMoi === 'chi_mai'
      && gan(await ton(id.A), tB + 100) && gan(sauSua, 220) && !(hh3.phat_sinh || []).some((p) => p.su_co === 'chi_mai'), `${moTa(sua)} ${suCoMoi} ${sauSua}`);
    // D5 / D6 / D7 — K5: lý do cũ như cũ
    const kq = [];
    for (const [suCo, than] of [['do_vo', { muc: [{ nguyen_lieu_id: id.B, luong: 5 }] }], ['noi_bo', { muc: [{ nguyen_lieu_id: id.B, luong: 5 }] }],
      ['khac', { muc: [{ nguyen_lieu_id: id.B, luong: 5 }], ghi_chu: 'thử' }], ['het_han', { muc: [{ lo_id: id.loQH, luong: 5 }] }]]) {
      const r = await taoPS(vePos, { su_co: suCo, ...than });
      kq.push([suCo, r.status, (await q('SELECT trang_thai FROM kho_phieu WHERE id = ?', [r.j.phieu?.id ?? r.j.id ?? 0]))[0]?.trang_thai]);
    }
    const hh4 = await haoHut();
    k('D5 lý do cũ (đổ vỡ, nội bộ, khác, hết hạn — hỏng ở D2b) tạo được, tự duyệt, và vào khối phát sinh của Hao hụt như cũ', kq.every((x) => x[1] === 200 && x[2] === 'da_duyet')
      && ['do_vo', 'noi_bo', 'khac', 'het_han', 'hong'].every((s) => (hh4.phat_sinh || []).some((p) => p.su_co === s)), JSON.stringify([kq, hh4.phat_sinh]));
    const vuot = await taoPS(QL.ve, { su_co: 'noi_bo', muc: [{ nguyen_lieu_id: id.B, luong: 6000 }] });
    k('D6 dùng nội bộ vượt hạn mức (6000 g × 10 đ > 50.000) → vẫn chờ duyệt', vuot.status === 200
      && (await q('SELECT trang_thai FROM kho_phieu WHERE id = ?', [vuot.j.phieu?.id ?? vuot.j.id ?? 0]))[0]?.trang_thai === 'cho_duyet', moTa(vuot));
    const t8 = await ton(id.B);
    const d8 = await Promise.all([taoPS(vePos, { su_co: 'chi_mai', muc: [{ nguyen_lieu_id: id.B, luong: 100 }] }), taoPS(vePos, { su_co: 'chi_mai', muc: [{ nguyen_lieu_id: id.B, luong: 100 }] })]);
    const ok8 = d8.filter((r) => r.status === 200).length;
    k('D8 hai phiếu Xuất sang Chi Mai cùng lúc (cùng nguyên liệu) → tồn giảm đúng 100 × số phiếu thành công (không trừ đôi / mất)', ok8 >= 1 && gan(t8 - (await ton(id.B)), 100 * ok8),
      d8.map(moTa).join(' | '));
    const dongCm = await q("SELECT DISTINCT d.loai FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id WHERE p.su_co = 'chi_mai'");
    // D3 động (soát vòng 2 — như kế hoạch): chạy ĐÚNG hàm kiểm kê tối dùng lúc chốt (haoHut.choKiemKe) trên CSDL thử, mốc = phiếu mới nhất
    const csdlThu = { query: q, queryOne: async (s, a2 = []) => (await q(s, a2))[0] };
    const mocMoi = Number((await q('SELECT MAX(id) AS n FROM kho_phieu'))[0].n);
    const hhKk = await require(path.join(SV, 'kho', 'haoHut.js')).choKiemKe(csdlThu, mocMoi);
    const dd = (nl) => Number(hhKk.daDung.get(nl) || 0);
    k("D3 'đã dùng' của kiểm kê tối (haoHut.choKiemKe) không tính Xuất sang Chi Mai: Cam 0 g dù đã xuất 220 g sang Chi Mai; đối chứng Trà = 128 g dòng bán (28 + 100), không cộng 100 g × "
      + `${ok8} phiếu Chi Mai; dòng phiếu chi_mai là 'phat_sinh'`, JSON.stringify(dongCm.map((d) => d.loai)) === '["phat_sinh"]' && gan(dd(id.A), 0) && gan(dd(id.B), 128),
      `${JSON.stringify(dongCm)} Cam ${dd(id.A)} · Trà ${dd(id.B)}`);
  });

  // ═══ E · số khớp báo cáo + số tay ═══
  muc('[E] Số bán / doanh thu / tiêu hao / ví — khớp báo cáo cùng ngày và số tính tay');
  await doan('E', async () => {
    const ban = (await keo(K, '/ban', `?tu=${N1}&den=${N1}`)).j.data || [];
    const sp = (await goi('GET', `/api/pos/reports/products?from=${N1}&to=${N1}&limit=1000`, { ve: vePos })).j;
    const gop = new Map();
    for (const d of ban) { const g = gop.get(`${d.mon_id}|${d.co ?? ''}`) || { sl: 0, dt: 0 }; g.sl += d.so_ly; g.dt += d.doanh_thu; gop.set(`${d.mon_id}|${d.co ?? ''}`, g); }
    k('E1 Σ /ban theo món · cỡ ngày N1 == Báo cáo › Sản phẩm (from = to = N1, limit 1000) — cùng tập, cùng số ly, cùng doanh thu', Array.isArray(sp) && sp.length === gop.size && sp.length === 3
      && sp.every((p) => gan(gop.get(`${p.product_id}|${p.co_ma ?? ''}`)?.sl, p.total_quantity) && gan(gop.get(`${p.product_id}|${p.co_ma ?? ''}`)?.dt, p.total_revenue)),
      JSON.stringify([ban, sp]).slice(0, 400));
    const dong = (mon, co, ho, kenh) => ban.find((d) => d.mon_id === mon && (d.co ?? null) === co && d.ho === ho && d.kenh === kenh);
    k('E1b số tay N1: Trà pha cỡ thường hộ 1 quầy 3 ly 90.000 (đơn 1 + đơn hoàn tiền vẫn ở ngày bán) · cỡ lớn hộ 2 quầy 1 ly 40.000 · làm sẵn hộ 1 kênh sàn 1 ly 25.000',
      ban.length === 3 && gan(dong(id.PHA, 'thuong', 1, 'QUAY')?.so_ly, 3) && gan(dong(id.PHA, 'thuong', 1, 'QUAY')?.doanh_thu, 90000) && gan(dong(id.PHA, 'lon', 2, 'QUAY')?.so_ly, 1)
      && gan(dong(id.SAN, null, 1, id.tienTo)?.doanh_thu, 25000), JSON.stringify(ban));
    k('E1d CHIMAI-4 hệ số cỡ: Trà pha cỡ thường 1 · cỡ lớn 1,4 (đang cài ở món) · món làm sẵn một cỡ 1', gan(dong(id.PHA, 'thuong', 1, 'QUAY')?.he_so_co, 1) && gan(dong(id.PHA, 'lon', 2, 'QUAY')?.he_so_co, 1.4)
      && gan(dong(id.SAN, null, 1, id.tienTo)?.he_so_co, 1), JSON.stringify(ban));
    const ban2 = (await keo(K, '/ban', `?tu=${N2}&den=${N2}`)).j.data || [];
    const dong2 = (kenh) => ban2.find((d) => d.mon_id === id.PHA && d.co === 'thuong' && d.ho === 2 && d.kenh === kenh);
    k("E1c kênh N2 hộ 2 Trà pha cỡ thường: đơn App (phiên đã thu + đơn App) → dòng kenh 'APP' 1 ly; đơn quầy → dòng 'QUAY' 4 ly (3 + 1, đơn nạp không vào)",
      gan(dong2('APP')?.so_ly, 1) && gan(dong2('QUAY')?.so_ly, 4), JSON.stringify(ban2));
    k('E2 đơn huỷ (5 ly) và đơn nạp không vào /ban', !ban.some((d) => d.so_ly === 5 || d.mon_id < 0), JSON.stringify(ban));
    const dt = (await keo(K, '/doanh-thu', `?tu=${N1}&den=${N3}`)).j.data || [];
    const MAP = { so_don: (r) => r.order_stats.total_orders, don_huy: (r) => r.order_stats.cancelled_orders, doanh_thu: (r) => r.order_stats.total_revenue,
      giam: (r) => r.order_stats.total_discount, phi_ship: (r) => r.order_stats.total_shipping, hoan: (r) => r.hoan_tra.tong, tien_mat: (r) => r.order_stats.cash_revenue,
      chuyen_khoan: (r) => r.order_stats.transfer_revenue, tru_tai_khoan: (r) => r.order_stats.balance_revenue, san: (r) => r.order_stats.san_revenue,
      con_no: (r) => r.order_stats.debt_revenue, lam_tron: (r) => r.order_stats.lam_tron_revenue, tien_thoi: (r) => r.order_stats.tien_thoi_revenue };
    const lech = [];
    for (const ngay of [N1, N2, N3]) {
      const rp = (await goi('GET', `/api/pos/reports/daily?date=${ngay}`, { ve: vePos })).j;
      for (const [truong, lay] of Object.entries(MAP)) {
        const tong = dt.filter((d) => d.ngay === ngay).reduce((s, d) => s + Number(d[truong]), 0);
        if (!rp.order_stats || !gan(tong, Number(lay(rp) || 0))) lech.push(`${ngay}.${truong}: cửa ${tong} ≠ báo cáo ${lay(rp || {})}`);
      }
    }
    k('E8 /doanh-thu: từng ngày, Σ mọi hộ BẰNG Báo cáo › Hàng ngày ở MỌI trường (số đơn, huỷ, doanh thu, giảm, ship, hoàn, 6 cách trả, tiền khách để lại)', dt.length > 0 && !lech.length, lech.join(' | ') || JSON.stringify(dt));
    const r1 = dt.find((d) => d.ngay === N1 && d.ho === 1), r2 = dt.find((d) => d.ngay === N1 && d.ho === 2), h2 = dt.find((d) => d.ngay === N2 && d.ho === 1);
    k('E9 số tay: N1 hộ 1 doanh thu 110.000 (55.000 + 25.000 + 30.000 đơn hoàn tiền), 4 đơn (kể cả đơn huỷ), giảm 5.000, sàn 25.000; hộ 2 40.000 trừ tài khoản; mã dt:<ngày>:<hộ>',
      gan(r1?.doanh_thu, 110000) && gan(r1?.so_don, 4) && gan(r1?.giam, 5000) && gan(r1?.san, 25000) && gan(r2?.doanh_thu, 40000) && gan(r2?.tru_tai_khoan, 40000)
      && r1?.ma === `dt:${N1}:1`, JSON.stringify(dt));
    k('E9b chỗ ghép TIEN-THUA-2: khách để lại 12.000 ở đơn 55.000 tiền mặt → tien_thoi 12.000, tien_mat 97.000 (55.000 + 12.000 + 30.000 đơn hoàn), doanh thu vẫn 110.000; hộ 2 để lại 0',
      gan(r1?.tien_thoi, 12000) && gan(r1?.tien_mat, 97000) && gan(r1?.doanh_thu, 110000) && r2?.tien_thoi === 0, JSON.stringify(dt));
    k('E10 đơn hoàn ở NGÀY KHÁC ngày bán: hoàn 30.000 nằm ở N2 hộ 1 (doanh thu 0), N1 không trừ', gan(h2?.hoan, 30000) && gan(h2?.doanh_thu, 0) && gan(r1?.hoan, 0), JSON.stringify(h2));
    const ban3 = (await keo(K, '/ban', `?tu=${N3}&den=${N3}`)).j.data || [], th3 = (await keo(K, '/tieu-hao', `?tu=${N3}&den=${N3}`)).j.data || [];
    const d31 = dt.find((d) => d.ngay === N3 && d.ho === 1), d32 = dt.find((d) => d.ngay === N3 && d.ho === 2);
    k('E15 dữ liệu cũ (hợp đồng): đơn chưa có hộ (ho_id NULL) → hộ 1 ở /ban (1 ly 30.000), /doanh-thu (doanh thu 30.000, hoàn 30.000), /tieu-hao (Đường bán 15 g); '
      + 'hộ 2 ngày N3 không đơn nào vẫn có dòng dt chỉ có hoàn 20.000; phiếu hỏng thành phẩm không ra dòng tiêu hao nguyên liệu trống',
      ban3.length === 1 && ban3[0].ho === 1 && gan(ban3[0].so_ly, 1) && gan(ban3[0].doanh_thu, 30000) && gan(d31?.doanh_thu, 30000) && gan(d31?.hoan, 30000)
      && gan(d32?.hoan, 20000) && gan(d32?.so_don, 0) && gan(d32?.doanh_thu, 0) && d32?.ma === `dt:${N3}:2`
      && th3.length === 1 && th3[0].ho === 1 && th3[0].ma_nl === id.C && th3[0].loai === 'ban' && gan(th3[0].luong, 15), JSON.stringify([ban3, d31, d32, th3]));
    const th = (await keo(K, '/tieu-hao', `?tu=${N1}&den=${N2}`)).j.data || [];
    const t = (ngay, ho, nl, loai) => th.filter((d) => d.ngay === ngay && d.ho === ho && d.ma_nl === nl && d.loai === loai);
    k('E4 tiêu hao bán: N1 hộ 2 Trà ban 28 g (phiếu bán của đơn hộ 2), một dòng, mã th:<ngày>:<hộ>:<nl>:ban', t(N1, 2, id.B, 'ban').length === 1 && gan(t(N1, 2, id.B, 'ban')[0].luong, 28)
      && t(N1, 2, id.B, 'ban')[0].ma === `th:${N1}:2:${id.B}:ban`, JSON.stringify(th));
    k('E5 tiêu hao khác: đồ pha bỏ của đơn huỷ = hao_hut 100 g (hộ 1, không phải ban) · pha chế Đường 50 g (hộ null) · kiểm kê thiếu Đường 5 g, dư Trà −3 g · phiếu nhận / phiếu huỷ không vào',
      gan(t(N1, 1, id.B, 'hao_hut')[0]?.luong, 100) && !t(N1, 1, id.B, 'ban').length && gan(t(N1, null, id.C, 'pha_che')[0]?.luong, 50) && gan(t(N1, null, id.C, 'kiem_ke')[0]?.luong, 5)
      && gan(t(N1, null, id.B, 'kiem_ke')[0]?.luong, -3) && !th.some((d) => d.ma_nl === id.A && d.ngay === N1) && th.every((d) => LOAI_TH.includes(d.loai)), JSON.stringify(th));
    k('E7 làm lại xin 23:50 N1, duyệt 00:10 N2 → hao_hut Trà 20 g ở ngày DUYỆT (N2), hộ của đơn (2); N1 không có', gan(t(N2, 2, id.B, 'hao_hut')[0]?.luong, 20) && !t(N1, 2, id.B, 'hao_hut').length,
      JSON.stringify(th));
    const vi = (await keo(K, '/vi', `?tu=${N1}&den=${N2}`)).j.data || [];
    const rpN1 = (await goi('GET', `/api/pos/reports/daily?date=${N1}`, { ve: vePos })).j;
    k('E6 ví: N1 nạp 100.000 (đơn nạp không hộ → hộ 1) = Báo cáo › Hàng ngày tổng nạp; tiêu 40.000 ở hộ 2 (trừ tài khoản đơn hoàn thành); mã vi:<ngày>:<hộ>',
      gan(vi.filter((d) => d.ngay === N1).reduce((s, d) => s + d.nap, 0), Number(rpN1.balance_stats?.total_topup)) && gan(vi.find((d) => d.ngay === N1 && d.ho === 1)?.nap, 100000)
      && gan(vi.find((d) => d.ngay === N1 && d.ho === 2)?.tieu, 40000) && vi.some((d) => d.ma === `vi:${N1}:2`), JSON.stringify(vi));
    // E6b: ví theo ngày = Đối soát (tongHop vi.nap / vi.chi) của CHÍNH ngày đó — cùng định nghĩa, ai đổi một bên thì đỏ
    const lechVi = [];
    for (const ngay of [N1, N2]) {
      const ds = (await goi('GET', `/api/pos/reports/doi-soat?kieu=ngay&ngay=${ngay}`, { ve: vePos })).j;
      const nap = vi.filter((d) => d.ngay === ngay).reduce((s, d) => s + d.nap, 0), tieu = vi.filter((d) => d.ngay === ngay).reduce((s, d) => s + d.tieu, 0);
      if (!ds.tien?.vi || !gan(nap, ds.tien.vi.nap) || !gan(tieu, ds.tien.vi.chi)) lechVi.push(`${ngay}: cửa ${nap}/${tieu} ≠ đối soát ${JSON.stringify(ds.tien?.vi ?? ds.code)}`);
    }
    k('E6b /vi: từng ngày Σ nạp · Σ tiêu mọi hộ BẰNG Đối soát (tiền › ví: nạp · chi) cùng ngày', vi.length > 0 && !lechVi.length, lechVi.join(' | ') || JSON.stringify(vi));
    const v2 = (ho) => vi.find((d) => d.ngay === N2 && d.ho === ho);
    k('E6c số tay N2: hộ 2 nạp 70.000 (50.000 gắn đơn nạp của hộ 2 + 20.000 nạp tay ghi hộ 2) · tiêu 30.000 (10.000 ví + 20.000 ví người thân); hoàn ví 15.000 không là nạp; hộ 1 không nạp (đơn huỷ trả ví không tính)',
      gan(v2(2)?.nap, 70000) && gan(v2(2)?.tieu, 30000) && !v2(1)?.nap && !v2(1)?.tieu, JSON.stringify(vi));
    // E14: tồn kho POS (GET /kho/ton) = Σ nhận (/phieu-nhap) − Σ tiêu hao (/tieu-hao) — cùng tập phiếu đã duyệt; phiếu chờ duyệt / huỷ không ở bên nào
    const keoHet = async (cua) => {
      const ra = [];
      for (const [tu, den] of [[N1, N3], [HOM, HOM]]) {
        for (let trang = 1; trang < 50; trang++) {
          const r = (await keo(K, cua, `?tu=${tu}&den=${den}&trang=${trang}`)).j;
          ra.push(...(r.data || []));
          if (!r.con_nua) break;
        }
      }
      return [...new Map(ra.map((d) => [d.ma, d])).values()];
    };
    const nhan = await keoHet('/phieu-nhap'), tieuHet = await keoHet('/tieu-hao');
    const lechTon = [];
    for (const nlId of [id.A, id.B, id.C]) {
      const tinhRa = nhan.filter((d) => d.ma_nl === nlId).reduce((s, d) => s + d.so_luong, 0) - tieuHet.filter((d) => d.ma_nl === nlId).reduce((s, d) => s + d.luong, 0);
      const tonPos = await ton(nlId);
      if (!gan(tinhRa, tonPos)) lechTon.push(`nl ${nlId}: nhận − tiêu hao ${tinhRa} ≠ tồn ${tonPos}`);
    }
    k('E14 với Cam · Trà · Đường: Σ nhận − Σ tiêu hao (mọi loại, mọi hộ) BẰNG tồn kho POS (/kho/ton) — cửa đọc không sót / không thừa phiếu kho nào', nhan.length > 0
      && tieuHet.length > 0 && !lechTon.length, lechTon.join(' | '));
    const pn = (await keo(K, '/phieu-nhap', `?tu=${N1}&den=${N1}`)).j.data || [];
    k('E11 /phieu-nhap: 6 dòng nhận N1 (4 lô Cam + Trà + Đường), giá POS 10 đ / g, đơn vị lưu g, mã pn:<id dòng>', pn.length === 6 && pn.every((d) => d.gia === 10 && d.don_vi === 'g'
      && /^pn:\d+$/.test(d.ma)) && gan(pn.filter((d) => d.ma_nl === id.A).reduce((s, d) => s + d.so_luong, 0), 950), JSON.stringify(pn).slice(0, 300));
    const ct = (await keo(K, '/cong-thuc')).j.data || [];
    const ctPha = ct.filter((d) => d.mon_id === id.PHA);
    k('E12 /cong-thuc: Trà pha cỡ thường 20 g Trà, cỡ lớn 28 g (× 1,4); món làm sẵn không ra dòng nguyên liệu', ctPha.length === 2 && gan(ctPha.find((d) => d.co === 'thuong')?.luong, 20)
      && gan(ctPha.find((d) => d.co === 'lon')?.luong, 28) && !ct.some((d) => d.mon_id === id.SAN) && ctPha.every((d) => d.ma_nl === id.B), JSON.stringify(ct));
    const nl = (await keo(K, '/nguyen-lieu')).j.data || [];
    k("E13 /nguyen-lieu: Cam có ma_nl = id POS, nhóm 'Trái cây', đơn vị lưu g, dang_dung 1, mã nl:<id>", nl.some((d) => d.ma_nl === id.A && d.nhom === 'Trái cây' && d.don_vi_luu === 'g'
      && d.dang_dung === 1 && d.ma === `nl:${id.A}`), JSON.stringify(nl).slice(0, 300));
  });

  // ═══ B · danh sách trắng + không lộ ═══
  muc('[B] Danh sách trắng (so BẰNG) · không lộ dữ liệu cá nhân');
  await doan('B', async () => {
    const hd = khoiMayDoc();
    k('B1a HOP_DONG_CHI_MAI.md có khối máy đọc bản 5; trường mỗi cửa BẰNG danh sách tay', hd && hd.phien_ban === 5 && xep(Object.keys(hd.cua || {})) === xep(Object.keys(TRUONG))
      && Object.entries(TRUONG).every(([c, t]) => JSON.stringify(hd.cua[c]) === JSON.stringify(t)), JSON.stringify(hd).slice(0, 200));
    const loaiCo = new Set();
    await q("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, tao_luc) VALUES ('Đợt thử', ?, ?, 'ca_hai', 1, 'x')", [ngayCong(HOM, -9), HOM]).catch(() => []);   // BAOCAO-KM-1: cửa /khuyen-mai có dòng để đo
    for (const cua of Object.keys(TRUONG)) {
      const r = await keo(K, cua, CUA_NGAY.includes(cua) ? KHOANG : '');
      const data = r.j.data || [];
      if (cua === '/tieu-hao') data.forEach((d) => loaiCo.add(d.loai));
      const lech = data.filter((d) => xep(Object.keys(d)) !== xep(TRUONG[cua]));
      k(`B1 ${cua}: ≥ 1 dòng; tầng ngoài ĐÚNG {success, data, trang, con_nua}; mỗi dòng ĐÚNG ${TRUONG[cua].length} trường của danh sách`, r.status === 200 && data.length > 0
        && xep(Object.keys(r.j)) === xep(NGOAI) && !lech.length, `${moTa(r)} ngoài ${xep(Object.keys(r.j))} lệch ${JSON.stringify(lech[0] || {})}`);
      const than = r.b.toString('utf8');
      k(`B2 ${cua}: thân trả không có SĐT, tên khách, PIN, băm / chuỗi khoá`, !than.includes(SDT) && !than.includes(TEN_KHACH) && !than.includes('Bí Mật') && !/"(phone|customer_phone|customer_name|pin|ma_bam)"/.test(than)
        && !than.includes(String(K).slice(4)), than.slice(0, 200));
    }
    k('B0 tiêu hao trong khoảng có ĐỦ 5 loại (ban, pha_che, hao_hut, kiem_ke, xuat_chi_mai) — thiếu loại nào thì B1 không chứng minh gì', xep(loaiCo) === xep(LOAI_TH), xep(loaiCo));
  });

  // ═══ C · mã ổn định + phân trang ═══
  muc('[C] Kéo lại không cộng đôi · phân trang 500 dòng');
  await doan('C', async () => {
    const a = (await keo(K, '/tieu-hao', KHOANG)).j.data || [];
    const b = (await keo(K, '/tieu-hao', KHOANG)).j.data || [];
    k('C1 kéo 2 lần cùng khoảng → cùng tập mã, mỗi mã đúng một lần, cùng số', a.length > 0 && JSON.stringify(a) === JSON.stringify(b) && new Set(a.map((d) => d.ma)).size === a.length);
    const cu = (await keo(K, '/ban', `?tu=${N1}&den=${N1}`)).j.data || [];
    const oid = await ghi(`INSERT INTO pos_orders (code, subtotal, discount, total, shipping_fee, payment_method, cash_amount, status, payment_status, created_at, ho_id)
      VALUES ('DBC-C3', 30000, 0, 30000, 0, 'cash', 30000, 'completed', 'paid', ?, 1)`, [`${N1}T16:00:00`]);
    await q("INSERT INTO pos_order_items (order_id, product_id, product_name, quantity, unit_price, total_price, co_ma) VALUES (?, ?, 'Nước làm sẵn DBC', 1, 40000, 40000, 'lon')", [oid, id.SAN]);
    const moi = (await keo(K, '/ban', `?tu=${N1}&den=${N1}`)).j.data || [];
    const giu = cu.every((d) => JSON.stringify(moi.find((x) => x.ma === d.ma)) === JSON.stringify(d));
    const them = moi.filter((d) => !cu.some((x) => x.ma === d.ma));
    k('C3 thêm đơn mới (món làm sẵn cỡ lớn, hộ 1, quầy — mã xếp GIỮA các mã cũ) rồi kéo lại → mọi dòng cũ giữ NGUYÊN mã + số; đúng 1 dòng mới 1 ly 40.000, cỡ món không còn bán → hệ số 1; tổng = cũ + 40.000',
      giu && them.length === 1 && them[0].so_ly === 1 && gan(them[0].doanh_thu, 40000) && them[0].he_so_co === 1 && gan(moi.reduce((s, d) => s + d.doanh_thu, 0), cu.reduce((s, d) => s + d.doanh_thu, 0) + 40000)
      && moi.map((d) => d.ma).indexOf(them[0].ma) > 0 && moi.map((d) => d.ma).indexOf(them[0].ma) < moi.length - 1, JSON.stringify([cu.map((d) => d.ma), them]));
    const coSan = Number((await q('SELECT COUNT(*) AS n FROM kho_nguyen_lieu'))[0].n);
    for (let i = coSan; i < 500; i++) await q("INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, he_so_doi, tao_luc) VALUES (?, ?, 'g', 1, '2026-11-01T00:00:00')", [`NL thử ${i}`, `nl thu ${i}`]);
    const d1 = await keo(K, '/nguyen-lieu');
    const d2 = await keo(K, '/nguyen-lieu', '?trang=2');
    k('C2a ĐÚNG 500 nguyên liệu (ngay dưới) → trang 1: 500 dòng, con_nua false; trang 2 rỗng', coSan < 500 && (d1.j.data || []).length === 500 && d1.j.con_nua === false
      && (d2.j.data || []).length === 0 && d2.j.con_nua === false, `${coSan} ${(d1.j.data || []).length} ${d1.j.con_nua} ${(d2.j.data || []).length}`);
    await q("INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, he_so_doi, tao_luc) VALUES ('NL thử 500', 'nl thu 500', 'g', 1, '2026-11-01T00:00:00')");
    const t1 = await keo(K, '/nguyen-lieu');
    const t2 = await keo(K, '/nguyen-lieu', '?trang=2');
    const t3 = await keo(K, '/nguyen-lieu', '?trang=3');
    const ma = [...(t1.j.data || []), ...(t2.j.data || [])].map((d) => d.ma);
    k('C2 501 nguyên liệu (ngay trên) → trang 1: 500 dòng, con_nua true; trang 2: ĐÚNG 1 dòng, con_nua false; trang 3 rỗng; mã không trùng giữa hai trang', (t1.j.data || []).length === 500
      && t1.j.trang === 1 && t1.j.con_nua === true && (t2.j.data || []).length === 1 && t2.j.trang === 2 && t2.j.con_nua === false && (t3.j.data || []).length === 0 && new Set(ma).size === 501,
      `${(t1.j.data || []).length} ${t1.j.con_nua} | ${(t2.j.data || []).length} ${t2.j.con_nua}`);
    const sai = [await keo(K, '/nguyen-lieu', '?trang=0'), await keo(K, '/nguyen-lieu', '?trang=x'), await keo(K, '/tieu-hao'), await keo(K, '/tieu-hao', `?tu=${N2}&den=${N1}`),
      await keo(K, '/ban', `?tu=2025-01-01&den=2026-12-31`), await keo(K, '/vi', '?tu=2026-02-30&den=2026-03-01')];
    k('C4 tham số sai: trang 0 / chữ → 400 TRANG_SAI; thiếu ngày, tu > den, > 366 ngày, ngày không có thật → 400 NGAY_SAI', sai[0].j.code === 'TRANG_SAI' && sai[1].j.code === 'TRANG_SAI'
      && sai.slice(2).every((r) => r.status === 400 && r.j.code === 'NGAY_SAI') && sai[0].status === 400, sai.map(moTa).join(' | '));
  });

  // ═══ H · cửa ghi, CORS, trần lượt, nhật ký, sao lưu ═══
  muc('[H] Không cửa ghi · không CORS · trần 60 / phút · nhật ký · sao lưu không mang khoá');
  await doan('H', async () => {
    const demBang = async () => {
      const ra = {};
      for (const b of ['kho_phieu', 'kho_phieu_dong', 'kho_nguyen_lieu', 'pos_orders', 'pos_chimai_khoa', 'pos_chimai_nhat_ky']) {
        try { ra[b] = Number((await q(`SELECT COUNT(*) AS n FROM ${b}`))[0].n); } catch { ra[b] = -1; }
      }
      return ra;
    };
    const truoc = await demBang();
    const ghiR = [];
    for (const cua of [...Object.keys(TRUONG), '/la', '/khoa', '/']) {
      for (const m of ['POST', 'PUT', 'DELETE', 'PATCH']) ghiR.push([`${m} ${cua}`, await goi(m, `/api/chimai${cua}`, { headers: { Authorization: 'Bearer ' + K }, body: { ten: 'x', so_luong: 1 } })]);
    }
    ghiR.push(['GET /la', await keo(K, '/la')]);
    k('A9 POST / PUT / DELETE / PATCH lên mọi đường (+ đường lạ) có khoá đúng → 404 KHONG_CO_CUA; GET đường lạ → 404', ghiR.every(([, r]) => r.status === 404 && r.j.code === 'KHONG_CO_CUA'),
      ghiR.filter(([, r]) => !(r.status === 404 && r.j.code === 'KHONG_CO_CUA')).map(([t, r]) => `${t}: ${moTa(r)}`).slice(0, 5).join(' | '));
    k('A9b CSDL không đổi sau các lần gọi ghi (đếm dòng 6 bảng; nhật ký đọc không thêm dòng cho lần gọi hỏng)', JSON.stringify(await demBang()) === JSON.stringify(truoc) && truoc.pos_chimai_nhat_ky > 0,
      JSON.stringify([truoc, await demBang()]));
    const ok = await keo(K, '/nguyen-lieu', '', { headers: { Authorization: 'Bearer ' + K, Origin: 'https://phat-tai-phat-loc.io.vn' } });
    const op = await goi('OPTIONS', '/api/chimai/nguyen-lieu', { headers: { Origin: 'https://phat-tai-phat-loc.io.vn', 'Access-Control-Request-Method': 'GET' } });
    k('H5 cửa Chi Mai KHÔNG có tiêu đề CORS (cả GET lẫn OPTIONS) — trình duyệt không gọi được, chỉ máy chủ Chi Mai', ok.status === 200 && ok.h['access-control-allow-origin'] === undefined
      && op.h['access-control-allow-origin'] === undefined && op.status !== 204, `${ok.status} ${ok.h['access-control-allow-origin']} | ${op.status} ${op.h['access-control-allow-origin']}`);
    const ipH4 = '203.0.113.47';
    const nk0 = await demBang();
    const h4 = await keo(K, '/tieu-hao', `?tu=${N1}&den=${N2}`, { ip: ipH4 });
    let nk = [];
    try { nk = await q('SELECT * FROM pos_chimai_nhat_ky WHERE ip = ? ORDER BY id', [ipH4]); } catch { /* chưa có bảng */ }
    k('H4 mỗi lần đọc thành công đúng 1 dòng nhật ký: cửa, tu, den, trang, số dòng trả, IP thật (cf-connecting-ip), lúc giờ VN, mã khoá', h4.status === 200 && nk.length === 1
      && (await demBang()).pos_chimai_nhat_ky === nk0.pos_chimai_nhat_ky + 1 && nk[0].cua === '/tieu-hao' && nk[0].tu === N1 && nk[0].den === N2 && Number(nk[0].trang) === 1
      && Number(nk[0].so_dong) === (h4.j.data || []).length && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(String(nk[0].luc)) && Number(nk[0].khoa_id) > 0, JSON.stringify(nk));
    const vNk = await vao(vePos, PIN);
    const dongNk = vNk.j.the?.chimai?.nhat_ky || [];
    k('H4b thẻ Kết nối Chi Mai thấy nhật ký gần nhất (mới trước, ≤ 50 dòng), dòng H4 đứng đầu, không lộ mã khoá', dongNk.length > 0 && dongNk.length <= 50 && dongNk[0].ip === ipH4
      && dongNk[0].cua === '/tieu-hao' && dongNk[0].khoa_id === undefined, JSON.stringify(dongNk.slice(0, 2)));
    const ipH3 = '198.51.100.23';
    const h3 = [];
    for (let i = 0; i < 61; i++) h3.push(await keo(K, '/nguyen-lieu', '', { ip: ipH3 }));
    const khac = await keo(K, '/nguyen-lieu', '', { ip: '198.51.100.24' });
    const saiKhoa = await keo('cmk_sai', '/nguyen-lieu', '', { ip: ipH3 });
    k('H3 trần 60 lần / phút / IP: 60 lần đầu 200, lần 61 → 429 QUA_NHIEU_LAN; IP khác vẫn 200; khoá sai từ IP đã quá trần cũng 429 (đếm trước khi so khoá)',
      h3.slice(0, 60).every((r) => r.status === 200) && h3[60].status === 429 && h3[60].j.code === 'QUA_NHIEU_LAN' && khac.status === 200 && saiKhoa.status === 429,
      `${h3.filter((r) => r.status === 200).length} lần 200 · lần 61 ${moTa(h3[60])} · khác ${khac.status} · sai ${saiKhoa.status}`);
    const ipH3b = '198.51.100.99';
    const h3b = [];
    for (let i = 0; i < 61; i++) h3b.push(await keo('cmk_' + 'B'.repeat(43), '/nguyen-lieu', '', { ip: ipH3b }));
    k('H3b trần đếm cả lần SAI: 60 lần khoá sai → 401, lần 61 → 429', h3b.slice(0, 60).every((r) => r.status === 401) && h3b[60].status === 429, `${h3b[59].status} ${h3b[60].status}`);
    const ex = await goi('GET', '/api/pos/backup/export-all', { ve: vePos });
    let chu = '';
    try { const wb = XLSX.read(ex.b, { type: 'buffer' }); chu = JSON.stringify(wb.SheetNames.map((s) => XLSX.utils.sheet_to_json(wb.Sheets[s], { defval: null }))); } catch { /* không đọc được */ }
    const bam = (await q('SELECT ma_bam FROM pos_chimai_khoa').catch(() => [])).map((d) => d.ma_bam);
    k('H2 tệp "Sao lưu toàn bộ" không mang băm / chuỗi khoá Chi Mai (cột ma_bam bỏ) nhưng vẫn có nhật ký đọc', ex.status === 200 && chu.length > 1000 && bam.length > 0
      && bam.every((b) => !chu.includes(b)) && !chu.includes(String(K).slice(4)) && !/"ma_bam"/.test(chu) && chu.includes(ipH4), `${moTa(ex)} ${chu.length}`);
    // H2b: khôi phục tệp mang trang khoá / trang nhật ký Chi Mai vào máy đang bán → 400 KHOI_PHUC_TRANG_TIEN_BI_CHAN, hai bảng không đổi (mỗi trang một lần gửi)
    let trangEx = [];
    try { trangEx = XLSX.read(ex.b, { type: 'buffer' }).SheetNames; } catch { /* không đọc được */ }
    const khoiPhuc = async (trang, dong) => {
      const tep = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(tep, XLSX.utils.json_to_sheet(dong), trang || 'thiếu trang');
      const f = new FormData();
      f.append('file', new Blob([XLSX.write(tep, { type: 'buffer', bookType: 'xlsx' })]), 'sl.xlsx');
      const r = await fetch(`http://127.0.0.1:${M.cong}/api/pos/backup/restore`, { method: 'POST', body: f, headers: { Authorization: 'Bearer ' + vePos, 'cf-connecting-ip': M.ipMoi() } });
      let j = {};
      try { j = await r.json(); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    };
    const chup2 = async () => JSON.stringify([await q('SELECT * FROM pos_chimai_khoa ORDER BY id').catch(() => null), await q('SELECT * FROM pos_chimai_nhat_ky ORDER BY id').catch(() => null)]);
    const truocKp = await chup2();
    const tKhoa = trangEx.find((s) => /Chi Mai - Khoá/.test(s)), tNk = trangEx.find((s) => /Chi Mai - Nhật ký/.test(s));
    const kp1 = await khoiPhuc(tKhoa, [{ id: 900, ma_bam: sha('cmk_gia'), tao_luc: '2026-12-01T08:00:00', tao_boi: 'gia', thu_hoi_luc: null, thu_hoi_boi: null }]);
    const kp2 = await khoiPhuc(tNk, [{ id: 900, luc: '2026-12-01T08:00:00', khoa_id: 1, cua: '/ban', tu: N1, den: N1, trang: 1, so_dong: 0, ip: '1.2.3.4' }]);
    k('H2b khôi phục tệp có trang "Chi Mai - Khoá đọc" (khoá đang dùng giả) / trang "Chi Mai - Nhật ký đọc" → mỗi lần 400 KHOI_PHUC_TRANG_TIEN_BI_CHAN; hai bảng không đổi',
      !!tKhoa && !!tNk && [kp1, kp2].every((r) => r.status === 400 && r.j.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN') && (await chup2()) === truocKp,
      `${tKhoa} ${moTa(kp1)} | ${tNk} ${moTa(kp2)}`);
    const infoQl = await goi('GET', '/api/pos/backup/info', { ve: QL.ve }), infoChu = await goi('GET', '/api/pos/backup/info', { ve: vePos });
    const soBangCm = (r) => (r.j?.tables || []).filter((b) => ['pos_chimai_khoa', 'pos_chimai_nhat_ky'].includes(b.name)).length;
    k('H2c Quản lý › Sao lưu (quyền export_data): quản lý KHÔNG thấy tên / số dòng 2 bảng Chi Mai; chủ quán thấy cả 2', infoQl.status === 200 && soBangCm(infoQl) === 0
      && infoChu.status === 200 && soBangCm(infoChu) === 2, `${moTa(infoQl)} ${soBangCm(infoQl)} | ${moTa(infoChu)} ${soBangCm(infoChu)}`);
    // ĐO (chủ quán Q5): cỡ một lần kéo 7 ngày (đủ 16 cửa, trang 1) và cỡ một dòng nhật ký — byte thật. Đơn gieo ở đầu tháng, phiếu kho ở hôm nay → mỗi cửa đo tuần CÓ dòng
    let co = 0;
    const doRong = [], coMoi = [];
    for (const cua of Object.keys(TRUONG)) {
      const lan = [];
      for (const thamSo of CUA_NGAY.includes(cua) ? [`?tu=${N1}&den=${ngayCong(N1, 6)}`, `?tu=${ngayCong(HOM, -6)}&den=${HOM}`] : ['']) lan.push(await keo(K, cua, thamSo));
      const kq = lan.sort((a, b) => b.b.length - a.b.length)[0], soDong = (kq.j?.data || []).length;
      co += kq.b.length; coMoi.push(`${cua} ${soDong} dòng ${kq.b.length}`);
      if (!soDong) doRong.push(cua);
    }
    const dongNk1 = (await q('SELECT * FROM pos_chimai_nhat_ky ORDER BY id DESC LIMIT 1').catch(() => []))[0];
    const coNk = dongNk1 ? Object.values(dongNk1).reduce((s, v) => s + (v == null ? 1 : Buffer.byteLength(String(v))), 0) : 0;
    console.log(`  · ĐO: một lần kéo 7 ngày (16 cửa, trang 1, gồm 501 nguyên liệu thử) = ${co} byte JSON; một dòng nhật ký ≈ ${coNk} byte dữ liệu cột`);
    console.log(`  · ĐO từng cửa (byte): ${coMoi.join(' · ')}`);
    k('H8 phép đo có thật: cả 16 cửa trong lần đo đều có ≥ 1 dòng', Object.keys(TRUONG).length === 16 && !doRong.length, doRong.join(' '));
    k('H9 đo được cỡ một dòng nhật ký (> 0 byte, < 300 byte — không lưu bản sao dữ liệu đã trả)', coNk > 0 && coNk < 300, String(coNk));
  });

  // ═══ G · tĩnh: gắn cửa, giao diện, bộ kiểm ═══
  muc('[G] Gắn cửa · giao diện · bộ kiểm (tĩnh)');
  {
    const ix = doc(path.join(SV, 'index.js'));
    const iCm = ix.indexOf("app.use('/api/chimai', require('./chimai/duong'))");
    k("G1 index.js: /api/chimai đo bằng doYeuCau và gắn TRƯỚC cors chung (không CORS), sau middleware IP thật; /api/pos/cai-dat-rieng gắn", iCm > 0
      && ix.indexOf("app.use('/api/chimai', doYeuCau)") > 0 && ix.indexOf("app.use('/api/chimai', doYeuCau)") < iCm && iCm < ix.indexOf('app.use(cors(')
      && iCm > ix.indexOf('ipKhach(req)') && /app\.use\('\/api\/pos\/cai-dat-rieng', require\('\.\/chimai\/caiDat'\)\)/.test(ix));
    const cg = doc(path.join(GOC_THU, 'client', 'src', 'pages', 'Kho', 'chung.js'));
    k("G2 Kho/chung.js: SU_CO có chi_mai: 'Xuất sang Linh Mai' (danh sách chọn của Phát sinh + thẻ nguyên liệu); tinh.js máy chủ có 'chi_mai' trong SU_CO",
      /export const SU_CO = \{[^}]*chi_mai: 'Xuất sang Linh Mai'[^}]*\}/.test(cg) && /const SU_CO_CHI_MAI = 'chi_mai';[\s\S]*const SU_CO = \[[^\]]*\bSU_CO_CHI_MAI\b[^\]]*\]/.test(doc(path.join(SV, 'kho', 'tinh.js'))));
    const pc = doc(path.join(GOC_THU, 'client', 'src', 'pages', 'CaiDat', 'PinChuQuan.jsx'));
    const cr = doc(path.join(GOC_THU, 'client', 'src', 'pages', 'CaiDat', 'CaiDatRieng.jsx'));
    const kn = doc(path.join(GOC_THU, 'client', 'src', 'pages', 'CaiDat', 'KetNoiChiMai.jsx'));
    k('G3 PinChuQuan.jsx có ô "Cài đặt riêng" mở HoiPin (hỏi PIN mỗi lần vào), chỉ chủ quán; CaiDatRieng.jsx gọi /cai-dat-rieng/vao và gắn <KetNoiChiMai',
      /Cài đặt riêng/.test(pc) && /<HoiPin /.test(pc) && /<CaiDatRieng\b/.test(pc) && /user\?\.role === 'owner'/.test(pc) && /\/cai-dat-rieng\/vao/.test(cr) && /<KetNoiChiMai\b/.test(cr));
    const stg = doc(path.join(GOC_THU, 'client', 'src', 'pages', 'Settings.jsx'));
    k('G3b chuyển hộ (chủ quán 26.12): CaiDatRieng.jsx gắn <HoKinhDoanh />; Cài đặt › Thông tin quán chỉ vẽ cho người KHÔNG phải chủ quán mà ĐƯỢC TRAO quyền hộ (CAI-DAT-GON-1: mục kín — không nhắc tên cho ai khác, không còn dòng chỉ đường)',
      /<HoKinhDoanh \/>/.test(cr) && (stg.match(/<HoKinhDoanh\b/g) || []).length === 1 && /\{toi\?\.role !== 'owner' && hasPermission\('qt_ho_kenh'\) && <HoKinhDoanh \/>\}/.test(stg) && !/Hộ kinh doanh/.test(stg.replace(/\{\/\*[\s\S]*?\*\/\}|\/\/[^\n]*/g, '')));
    const hk = doc(path.join(GOC_THU, 'client', 'src', 'pages', 'CaiDat', 'HoKinhDoanh.jsx'));
    // LICH-HO-2: hai hộ gọn được → <LichHo> (lịch theo thứ + ngày); MỌI trường hợp khác → khối "Lịch chuyển hộ theo giờ". Điều kiện duy nhất là `gon` → luôn thấy đúng một lịch.
    const lichNgoai = /\n {6}\{!gon && <div style=\{\{ marginTop: '1rem' \}\}>\n {8}<div style=[^\n]*Lịch chuyển hộ theo giờ<\/div>\n/.test(hk) && /\n {6}\{gon \? <LichHo /.test(hk);
    k('G3c (chủ quán 26.12 "chưa thấy cài đặt lịch chuyển") mục lịch luôn thấy: màn gọn (hai hộ) HOẶC "Lịch chuyển hộ theo giờ", không theo điều kiện nào khác; dưới 2 hộ có câu nói cần gì',
      lichNgoai && /dangDung\.length < 2 \? 'Thêm hộ thứ hai/.test(hk), `${lichNgoai}`);
    k('G4 thẻ Kết nối Chi Mai: Tạo khoá, Thu hồi, Chép, nhật ký đọc, loại dữ liệu; không localStorage / sessionStorage / console.log / fetch trần',
      ['Tạo khoá', 'Thu hồi', 'Chép', 'Nhật ký đọc', 'Loại dữ liệu'].every((s) => kn.includes(s)) && /<HoiPin /.test(kn)
      && ![cr, kn].some((s) => /localStorage|sessionStorage|console\.log|\bfetch\(/.test(s)) && cr !== '');
    k("G5 kiem_tra_truoc_khi_giao.js chạy bài này (chayBaiThat('cong_cu/thu_DOCBAOCAO1.js'))", /chayBaiThat\('cong_cu\/thu_DOCBAOCAO1\.js'/.test(doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'))));
    k('G6 máy chủ không ghi khoá ra log: log máy chủ không chứa chuỗi khoá Chi Mai đang dùng', !!K && !M.log().includes(String(K).slice(4)));
  }
}

main().catch((e) => { k('bài sập', false, e.stack); }).finally(() => {
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
});
