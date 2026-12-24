#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DANH-GIA-1 — mời đánh giá Google: cài đặt (link Google, công tắc, N giờ, N ngày) · lời mời lười khi App đọc · thẻ tới khi "đã đánh giá" · nhật ký quầy
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có bước 063, chưa có cửa /danh-gia, chưa có thẻ Cài đặt). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DANHGIA1.js [--may-chu <thư mục server>]
 *  (--may-chu: bản sao đột biến của viec/DANH-GIA-1/dot_bien.py; giao diện đọc <may-chu>/../client/src)
 *
 *  Khuôn thu_HOPDONG_KH.js: database.js thật + libsql thật trên file kho TẠM, chỉ thay ketNoiKho. Chỉ nói chuyện qua HTTP và bảng pos_danh_gia_moi.
 *  Con số ở ĐÂY là số cứng CỐ Ý (phiếu: mặc định 2 giờ · 90 ngày; biên 1–168 giờ · 1–365 ngày; câu ≤ 200): bài khoá đúng điều chủ quán chốt.
 *  Mốc "ngay trước / ngay sau" lệch 30 giây. Phía quầy: hàm thuần của menu.js / theCaiDat.js dựng bằng esbuild; riêng Settings.jsx và
 *  DanhGiaGoogle.jsx cần React nên QUÉT CẤU TRÚC mã (ghi rõ ở tên ca).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_danhgia1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_danhgia1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_danhgia1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_danhgia1';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

const LINK = 'https://g.page/r/CaBcDeFgH/review';
const LINK2 = 'https://search.google.com/local/writereview?placeid=ChIJabc123';
const GIO = 3600, NGAY = 86400, LECH = 30;   // giây
const MAU_GIO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/;
const KHOA_HOP_LE = ['danh_gia_bat', 'danh_gia_link', 'danh_gia_sau_gio', 'danh_gia_cach_ngay', 'danh_gia_cau_moi'];

/** Dựng một tệp .js của quầy THẬT thành module (hàm thuần — mọi import bên ngoài thay bằng khối rỗng). */
async function dungModul(tep) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({ entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.js': 'jsx', '.jsx': 'jsx' } });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const nguoi = async (ten, vaiTro) => {
    await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro]);
    return jwt.sign({ userId: (await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten])).id }, KHOA_NV, { expiresIn: '1h' });
  };
  const chuQuan = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chuQuan.id }, KHOA_NV, { expiresIn: '1h' });
  const tkQl = await nguoi('thu_ql_danhgia1', 'manager');
  await db.run("DELETE FROM pos_permissions WHERE role = 'manager' AND permission = 'manage_settings'");
  await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");

  const goi = async (method, url, body, tk) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const put = (settings, tk = tkChu) => goi('PUT', '/pos/settings', { settings }, tk);
  const kho = async () => Object.fromEntries((await db.query("SELECT key, value FROM pos_settings WHERE key LIKE 'danh_gia_%'")).map((r) => [r.key, r.value]));
  const xoaCaiDat = () => db.run("DELETE FROM pos_settings WHERE key LIKE 'danh_gia_%'");
  const dong = async (sql, p = []) => { try { return await db.query(sql, p); } catch { return null; } };   // bảng chưa có (code gốc) → null, KHÔNG sập bài
  const ghi = async (sql, p = []) => { try { return await db.run(sql, p); } catch { return null; } };   // bảng chưa có (code gốc) → bỏ qua, ca kiểm báo ✗
  const soMoi = async (khachId) => { const r = await dong('SELECT COUNT(*) AS n FROM pos_danh_gia_moi' + (khachId ? ' WHERE khach_id = ?' : ''), khachId ? [khachId] : []); return r ? Number(r[0].n) : -1; };
  const moiCua = async (khachId) => (await dong('SELECT * FROM pos_danh_gia_moi WHERE khach_id = ? ORDER BY id', [khachId])) || [];
  const luiGiay = (giay) => new Date(Date.parse(getNow() + 'Z') - giay * 1000).toISOString().slice(0, 19);

  let dem = 0;
  const khach = async (ten) => {
    const sdt = '09110' + String(10000 + (++dem));
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, ten, getNow()]);
    const id = (await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt])).id;
    return { id, sdt, tk: jwt.sign({ loai: 'kh', id, pv: 0 }, process.env.KH_JWT_SECRET, { expiresIn: '1h' }) };
  };
  /** Đơn mẫu: `tuoi` giây trước. o: { status, pay, sdt } — sdt === null → đơn không SĐT. */
  const don = async (kh, tuoi, o = {}) => {
    const code = 'DG-' + (++dem);
    await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, total, payment_method, status, payment_status, created_at)
      VALUES (?, ?, 'Khách thử', 50000, 50000, 'cash', ?, ?, ?)`, [code, o.sdt === null ? null : (o.sdt || kh.sdt), o.status || 'completed', o.pay || 'paid', luiGiay(tuoi)]);
    return (await db.queryOne('SELECT id FROM pos_orders WHERE code = ?', [code])).id;
  };
  const bat = (them = {}) => put({ danh_gia_bat: '1', danh_gia_link: LINK, ...them });
  const doc = (kh) => goi('GET', '/kh/danh-gia', undefined, kh.tk);
  const mo = (kh, than) => goi('POST', '/kh/danh-gia/mo', than ?? {}, kh.tk);
  const da = (kh, than) => goi('POST', '/kh/danh-gia/da-danh-gia', than ?? {}, kh.tk);
  const coThe = (r) => r.status === 200 && r.j.success === true && !!r.j.moi && typeof r.j.moi === 'object';
  const khongThe = (r) => r.status === 200 && r.j.success === true && r.j.moi === null;

  // ═══ S · cài đặt (A1, A5) ═══════════════════════════════════════════════════
  muc('[S] cài đặt: link Google, công tắc, N giờ, N ngày, câu mời — chỉ chủ quán');
  let r = await put({ danh_gia_bat: '1' });
  k('S1 bật khi chưa có link → 400 CAI_DAT_KHONG_HOP_LE, không ghi khoá nào', r.status === 400 && r.j.code === 'CAI_DAT_KHONG_HOP_LE' && !Object.keys(await kho()).length, `HTTP ${r.status} ${r.j.code}`);
  r = await put({ danh_gia_bat: '1', danh_gia_link: '' });
  k('S1b bật cùng yêu cầu với link rỗng → 400', r.status === 400 && !Object.keys(await kho()).length);
  const LINK_XAU = ['http://g.page/r/CaBc/review', 'https://evil.com/g.page/r/CaBc', 'https://g.page.evil.com/r/CaBc', 'https://evil.com/?u=https://g.page/r/CaBc',
    'https://g.page@evil.com/r/CaBc', 'https://g.page', 'https://g.page/', 'https://g.page:8443/r/CaBc', 'https://g.page/r/Ca Bc', 'javascript:alert(1)',
    'https://evilg.page/r/CaBc', 'https://search.google.com/maps', 'https://search.google.com/local/writereviewX?placeid=1', 'https://evil.com/search.google.com/local/writereview', 'https://g.page/' + 'a'.repeat(300)];
  const lot = [];
  for (const l of LINK_XAU) { const x = await put({ danh_gia_link: l }); if (x.status !== 400 || (await kho()).danh_gia_link) lot.push(l.slice(0, 50)); }
  k(`S2 ${LINK_XAU.length} link lạ (http · host khác · nằm giữa chuỗi · userinfo · cổng · khoảng trắng · quá dài · tiền tố writereview) → 400, không ghi`, lot.length === 0, lot.join(' | '));
  r = await put({ danh_gia_link: LINK });
  const r2 = await put({ danh_gia_link: LINK2 });
  k('S3 link g.page và search.google.com/local/writereview HỢP LỆ → 200 và lưu (K5)', r.status === 200 && r2.status === 200 && (await kho()).danh_gia_link === LINK2, `${r.status} ${r2.status}`);
  r = await put({ danh_gia_bat: '1', danh_gia_link: LINK });
  k('S4a bật cùng yêu cầu với link hợp lệ → 200', r.status === 200 && (await kho()).danh_gia_bat === '1');
  r = await put({ danh_gia_link: '' });
  k('S4b đang bật mà xoá link → 400, link và công tắc giữ nguyên', r.status === 400 && (await kho()).danh_gia_link === LINK && (await kho()).danh_gia_bat === '1');
  r = await put({ danh_gia_bat: '0', danh_gia_link: '' });
  k('S4c tắt rồi xoá link cùng lúc → 200', r.status === 200 && (await kho()).danh_gia_link === '');
  await xoaCaiDat();
  r = await put({ danh_gia_bat: '1' });
  k('S4d xoá cài đặt, chỉ gửi bat=1 (kho không link) → 400', r.status === 400);
  await put({ danh_gia_link: LINK });
  r = await put({ danh_gia_bat: '1' });
  k('S4e kho đã có link, chỉ gửi bat=1 → 200 (kiểm trên giá trị GỘP kho + yêu cầu)', r.status === 200 && (await kho()).danh_gia_bat === '1');
  const seri = async (khoa, xau, tot) => {
    const sai = [];
    for (const v of xau) { const x = await put({ [khoa]: v }); if (x.status !== 400) sai.push(`${JSON.stringify(v)}→${x.status}`); }
    for (const v of tot) { const x = await put({ [khoa]: v }); if (x.status !== 200 || (await kho())[khoa] !== String(v)) sai.push(`${JSON.stringify(v)}→${x.status}`); }
    return sai;
  };
  let sai = await seri('danh_gia_sau_gio', ['0', '169', '-1', '1.5', 'abc', '', 1e9], ['1', '168', 24]);
  k('S5a "mời sau N giờ": 0 · 169 · -1 · 1.5 · chữ · rỗng · quá lớn → 400; 1 · 168 · 24 → 200', sai.length === 0, sai.join(' | '));
  sai = await seri('danh_gia_cach_ngay', ['0', '366', '-5', '2.5', 'x', ''], ['1', '365', 90]);
  k('S5b "tối đa 1 lần / N ngày": 0 · 366 · -5 · 2.5 · chữ · rỗng → 400; 1 · 365 · 90 → 200', sai.length === 0, sai.join(' | '));
  sai = await seri('danh_gia_bat', ['2', 'true', 'yes', ''], ['0', '1']);
  k('S5c công tắc chỉ nhận 0 / 1', sai.length === 0, sai.join(' | '));
  r = await put({ danh_gia_cau_moi: 'a'.repeat(201) });
  const r3 = await put({ danh_gia_cau_moi: 'a'.repeat(200) });
  k('S6 câu mời: 200 ký tự → 200; 201 → 400 (A5)', r.status === 400 && r3.status === 200, `${r.status} ${r3.status}`);
  r = await put({ danh_gia_la: '1' });
  k('S7 khoá danh_gia_* lạ → 400 (danh sách trắng 5 khoá)', r.status === 400 && !(await kho()).danh_gia_la);
  await xoaCaiDat();
  const SACH = [{ danh_gia_link: ' ' + LINK }, { danh_gia_link: LINK + '\n' }, { danh_gia_bat: '1 ' }, { danh_gia_sau_gio: ' 2' }, { danh_gia_cach_ngay: '90 ' }, { danh_gia_link: null }, { danh_gia_bat: null }, { danh_gia_cau_moi: ' xin chào' }, { danh_gia_link: ['a'] }, { danh_gia_cau_moi: null }, { danh_gia_sau_gio: [24] }];
  const bam = [];
  for (const cd of SACH) { const x = await put(cd); if (x.status !== 400 || Object.keys(await kho()).length) bam.push(JSON.stringify(cd).slice(0, 40)); }
  k('S9 giá trị có khoảng trắng đầu / cuối, null, mảng → 400, không ghi khoá nào (cổng kiểm và chỗ ghi cùng một giá trị — K4)', bam.length === 0, bam.join(' | '));
  r = await put({ danh_gia_bat: '1', danh_gia_link: LINK, danh_gia_sau_gio: 24, danh_gia_cach_ngay: '30', danh_gia_cau_moi: 'Cảm ơn bạn' });
  k('S9b giá trị sạch (chữ, số) → 200 và ghi nguyên (K5)', r.status === 200 && (await kho()).danh_gia_sau_gio === '24' && (await kho()).danh_gia_link === LINK, `HTTP ${r.status}`);
  r = await put({ danh_gia_bat: '1 ' });
  k('S9c kho ĐÃ có link hợp lệ: công tắc "1 " (thừa dấu cách) → 400, không ghi (mã cũ ghi "1 " rồi tắt im lặng)', r.status === 400 && (await kho()).danh_gia_bat === '1', `HTTP ${r.status}`);
  await xoaCaiDat();
  r = await put({ danh_gia_link: LINK }, tkQl);
  k('S8 người quản lý (không phải chủ quán) sửa danh_gia_* → 403 CHI_CHU_QUAN, không ghi', r.status === 403 && r.j.code === 'CHI_CHU_QUAN' && !Object.keys(await kho()).length, `HTTP ${r.status} ${r.j.code}`);
  r = await put({ gio_hd_thong_bao: 'Nghỉ lễ' }, tkQl);
  k('S8b người quản lý vẫn lưu cài đặt KHÁC → 200 (K5, không chặn oan)', r.status === 200, `HTTP ${r.status}`);

  // ═══ T · đang TẮT (A2) ═════════════════════════════════════════════════════
  muc('[T] đang TẮT: App không thấy gì');
  await xoaCaiDat();
  const t1 = await khach('Khách tắt');
  await don(t1, 3 * GIO);
  r = await doc(t1);
  k('T1 tắt (chưa cài gì) + có đơn quá giờ: GET /danh-gia → 200, moi null', khongThe(r), `HTTP ${r.status} ${r.tho.slice(0, 80)}`);
  k('T2 tắt: KHÔNG ghi dòng lời mời nào', (await soMoi()) === 0, String(await soMoi()));
  const m0 = await mo(t1), d0 = await da(t1);
  k('T3 tắt: POST mo / da-danh-gia → 404 KHONG_TIM_THAY', m0.status === 404 && d0.status === 404 && m0.j.code === 'KHONG_TIM_THAY' && d0.j.code === 'KHONG_TIM_THAY', `${m0.status} ${d0.status}`);
  await put({ danh_gia_bat: '0', danh_gia_link: LINK });
  r = await doc(t1);
  k('T4 link đã lưu nhưng công tắc 0 → vẫn không mời', khongThe(r) && (await soMoi()) === 0);
  const chu = async (x) => (await goi('GET', x, undefined, t1.tk)).tho;
  const bai = (await chu('/kh/toi')) + (await chu('/kh/don')) + (await chu('/kh/voucher')) + (await chu('/kh/diem'));
  k('T5 tắt: /toi · /don · /voucher · /diem không có chữ "đánh giá" / "danh_gia" / "google"', !/đánh giá|danh_gia|google/i.test(bai));
  r = await goi('GET', '/kh/danh-gia');
  const r4 = await goi('POST', '/kh/danh-gia/mo', {});
  const r5 = await goi('POST', '/kh/danh-gia/da-danh-gia', {});
  k('T6 ba cửa không token → 401 KH_TOKEN_SAI', [r, r4, r5].every((x) => x.status === 401 && x.j.code === 'KH_TOKEN_SAI'), [r, r4, r5].map((x) => x.status).join(','));

  // ═══ M · mời khi BẬT (A3) ══════════════════════════════════════════════════
  muc('[M] đang BẬT: đơn hoàn tất sau N giờ → lời mời; thẻ tới khi "đã đánh giá" hoặc hết N ngày');
  r = await bat();
  k('M0 bật (mặc định 2 giờ / 90 ngày — KHÔNG gửi hai số này)', r.status === 200 && (await kho()).danh_gia_sau_gio === undefined && (await kho()).danh_gia_cach_ngay === undefined);
  const a = await khach('Khách A'), b = await khach('Khách B');
  const dA = await don(a, 2 * GIO - LECH);
  r = await doc(a);
  k('M1 mặc định: đơn ngay TRƯỚC 2 giờ → chưa mời, chưa ghi dòng', khongThe(r) && (await soMoi(a.id)) === 0, `HTTP ${r.status}`);
  await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [luiGiay(2 * GIO + LECH), dA]);
  r = await doc(a);
  const moiA = r.j.moi || {};
  k('M2 mặc định: đơn ngay SAU 2 giờ → có lời mời', coThe(r), `HTTP ${r.status} ${r.tho.slice(0, 80)}`);
  k('M3 lời mời có link · câu mời · mời lúc (giờ VN dạng T) · hạn = mời lúc + 90 ngày · chưa mở', moiA.link === LINK && typeof moiA.cau_moi === 'string' && moiA.cau_moi.length > 0 && MAU_GIO.test(moiA.moi_luc)
    && Date.parse(moiA.het_han + 'Z') - Date.parse(moiA.moi_luc + 'Z') === 90 * NGAY * 1000 && moiA.da_mo === false, JSON.stringify(moiA));
  const hangA = (await moiCua(a.id))[0] || {};
  k('M4 ghi đúng MỘT dòng bảng lời mời: khách A · đúng đơn · mời lúc khớp · chưa mở · chưa đánh giá', (await soMoi(a.id)) === 1 && hangA.don_id === dA && hangA.moi_luc === moiA.moi_luc && hangA.mo_luc == null && hangA.da_danh_gia_luc == null);
  const song = await Promise.all(Array.from({ length: 8 }, () => doc(a)));
  k('M5 đọc lại + 8 lượt đọc SONG SONG → vẫn đúng một dòng, cùng mời lúc', (await soMoi(a.id)) === 1 && song.every((x) => coThe(x) && x.j.moi.moi_luc === moiA.moi_luc));
  const dua = await khach('Khách đua');
  await don(dua, 3 * GIO);
  await Promise.all(Array.from({ length: 8 }, () => doc(dua)));
  k('M5b 8 lượt đọc song song NGAY LẦN ĐẦU (chưa có dòng) → đúng một dòng', (await soMoi(dua.id)) === 1, String(await soMoi(dua.id)));

  const x = await khach('Khách không đủ');
  await don(x, 5 * GIO, { status: 'cancelled' });
  await don(x, 5 * GIO, { status: 'refunded' });
  await don(x, 5 * GIO, { pay: 'unpaid' });
  await don(x, 5 * GIO, { sdt: b.sdt });
  await don(x, 5 * GIO, { sdt: null });
  r = await doc(x);
  k('M6 đơn huỷ · hoàn · chưa thu · của khách khác · không SĐT → không mời', khongThe(r) && (await soMoi(x.id)) === 0, `HTTP ${r.status}`);
  r = await doc(b);
  k('M6b đơn mang SĐT của B (đặt qua khách X) là đơn CỦA B: B được mời đúng một lần, X thì không', coThe(r) && (await moiCua(b.id)).length === 1);
  const y = await khach('Khách cũ');
  const dCu = await don(y, 90 * NGAY + LECH);
  r = await doc(y);
  k('M7 đơn quá 90 ngày (ngay SAU mốc) → không mời', khongThe(r));
  await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [luiGiay(90 * NGAY - LECH), dCu]);
  r = await doc(y);
  k('M7b đơn ngay TRƯỚC mốc 90 ngày → mời', coThe(r));

  // N giờ chủ quán đổi
  await put({ danh_gia_sau_gio: '5' });
  const n = await khach('Khách 5 giờ');
  const dN = await don(n, 5 * GIO - LECH);
  const t5a = await doc(n);
  await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [luiGiay(5 * GIO + LECH), dN]);
  const t5b = await doc(n);
  k('M8 đổi N = 5: ngay TRƯỚC 5 giờ không mời, ngay SAU có mời', khongThe(t5a) && coThe(t5b));
  await put({ danh_gia_sau_gio: '2' });

  // trong hạn không mời lại / thẻ còn tới "đã đánh giá"
  const dMoi2 = await don(a, 3 * GIO);
  r = await doc(a);
  k('M9 đã mời, có thêm đơn mới trong 90 ngày → vẫn lời mời cũ, không dòng thứ hai', coThe(r) && r.j.moi.moi_luc === moiA.moi_luc && (await soMoi(a.id)) === 1);
  await ghi('UPDATE pos_danh_gia_moi SET mo_luc = ? WHERE khach_id = ?', ['2000-01-01T00:00:00', a.id]);
  r = await mo(a);
  const hangA2 = (await moiCua(a.id))[0] || {};
  k('M10 mo: 200 + link; mo_luc đã có thì KHÔNG bị ghi đè', r.status === 200 && r.j.success === true && r.j.link === LINK && hangA2.mo_luc === '2000-01-01T00:00:00', `${r.status} ${JSON.stringify(r.j)}`);
  await ghi('UPDATE pos_danh_gia_moi SET mo_luc = NULL WHERE khach_id = ?', [a.id]);
  r = await mo(a);
  const hangA3 = (await moiCua(a.id))[0] || {};
  const sauMo = await doc(a);
  k('M11 mo lần đầu ghi mo_luc (giờ VN); thẻ VẪN CÒN và da_mo = true (Google không báo đã đánh giá)', MAU_GIO.test(hangA3.mo_luc || '') && sauMo.j.moi && sauMo.j.moi.da_mo === true);
  r = await da(a);
  const hangA4 = (await moiCua(a.id))[0] || {};
  k('M12 da-danh-gia: 200, ghi giờ, thẻ ẩn', r.status === 200 && r.j.success === true && MAU_GIO.test(hangA4.da_danh_gia_luc || '') && khongThe(await doc(a)), `${r.status}`);
  await don(a, 3 * GIO);
  k('M13 đã đánh giá + có đơn mới trong hạn → không mời lại, vẫn một dòng', khongThe(await doc(a)) && (await soMoi(a.id)) === 1);

  // mốc 90 ngày của lời mời
  const e = await khach('Khách 90 ngày');
  await don(e, 3 * GIO);
  await doc(e);
  await ghi('UPDATE pos_danh_gia_moi SET moi_luc = ? WHERE khach_id = ?', [luiGiay(90 * NGAY - LECH), e.id]);
  k('M14 lời mời ngay TRƯỚC mốc 90 ngày → thẻ còn', coThe(await doc(e)));
  await ghi('UPDATE pos_danh_gia_moi SET moi_luc = ? WHERE khach_id = ?', [luiGiay(90 * NGAY + LECH), e.id]);
  k('M14b ngay SAU mốc 90 ngày, chưa có đơn mới → thẻ ẩn, không dòng mới', khongThe(await doc(e)) && (await soMoi(e.id)) === 1);
  await don(e, 3 * GIO);
  r = await doc(e);
  k('M15 quá 90 ngày, CHƯA mở link, có đơn mới → mời lại (dòng thứ hai) (K5)', coThe(r) && (await soMoi(e.id)) === 2, `${await soMoi(e.id)}`);
  const f = await khach('Khách đã mở');
  await don(f, 3 * GIO);
  await doc(f);
  await mo(f);
  await ghi('UPDATE pos_danh_gia_moi SET moi_luc = ? WHERE khach_id = ?', [luiGiay(91 * NGAY), f.id]);
  await don(f, 3 * GIO);
  k('M16 đã mở link → quá 90 ngày + đơn mới vẫn KHÔNG mời lại', khongThe(await doc(f)) && (await soMoi(f.id)) === 1);
  const g = await khach('Khách đã đánh giá');
  await don(g, 3 * GIO);
  await doc(g);
  await da(g);
  await ghi('UPDATE pos_danh_gia_moi SET moi_luc = ? WHERE khach_id = ?', [luiGiay(91 * NGAY), g.id]);
  await don(g, 3 * GIO);
  k('M17 đã bấm "đã đánh giá" → quá 90 ngày + đơn mới vẫn KHÔNG mời lại', khongThe(await doc(g)) && (await soMoi(g.id)) === 1);

  // đơn đổi sau khi mời / công tắc đổi
  const h = await khach('Khách hoàn');
  const dH = await don(h, 3 * GIO);
  await doc(h);
  await db.run("UPDATE pos_orders SET status = 'cancelled' WHERE id = ?", [dH]);
  k('M18 đơn bị HUỶ sau khi mời → thẻ ẩn, không dòng mới', khongThe(await doc(h)) && (await soMoi(h.id)) === 1);
  await db.run("UPDATE pos_orders SET status = 'refunded' WHERE id = ?", [dH]);
  k('M18b đơn bị HOÀN sau khi mời → thẻ ẩn', khongThe(await doc(h)));
  await don(h, 3 * GIO);
  k('M18c đã mời trong 90 ngày (đơn sau đó bị hoàn) + có đơn mới đủ điều kiện → KHÔNG mời lần hai ("tối đa 1 lần / N ngày")', khongThe(await doc(h)) && (await soMoi(h.id)) === 1, String(await soMoi(h.id)));
  await put({ danh_gia_bat: '0' });
  const ma = await mo(e), da2 = await da(e);
  k('M19 công tắc về 0: GET moi null; mo / da-danh-gia → 404; dòng cũ còn nguyên', khongThe(await doc(e)) && ma.status === 404 && da2.status === 404 && (await soMoi(e.id)) === 2);
  await put({ danh_gia_bat: '1' });
  k('M20 bật lại trong hạn → thẻ cũ hiện lại', coThe(await doc(e)));
  await db.run("UPDATE pos_settings SET value = 'https://evil.com/g.page/r/x' WHERE key = 'danh_gia_link'");
  const nBan = await soMoi();
  k('M21 link bẩn nằm sẵn trong kho (khôi phục sao lưu) → không mời, không lộ link, không ghi dòng', khongThe(await doc(e)) && (await soMoi()) === nBan);
  await put({ danh_gia_link: LINK });

  // câu mời (A5)
  const cau = (await doc(e)).j.moi?.cau_moi || '';
  k('M22 câu mời mặc định có chữ, ≤ 200 ký tự, không viết sẵn nội dung đánh giá (sao / khen)', cau.length > 0 && cau.length <= 200 && !/\d\s*sao|tuyệt vời|xuất sắc|rất ngon|năm sao/i.test(cau), cau);
  await put({ danh_gia_cau_moi: 'Cảm ơn bạn đã ghé Tứ Quý Đường!' });
  k('M23 chủ quán sửa câu mời → thẻ đã có hiện câu mới', (await doc(e)).j.moi?.cau_moi === 'Cảm ơn bạn đã ghé Tứ Quý Đường!');
  await put({ danh_gia_link: LINK2 });
  k('M24 đổi link → thẻ đã có và cửa mo trả link MỚI', (await doc(e)).j.moi?.link === LINK2 && (await mo(e)).j.link === LINK2);
  await put({ danh_gia_link: LINK });

  // ═══ C · khách A không đụng khách B (LUAT §4) ═════════════════════════════
  muc('[C] khách A nhắm khách B: không đổi dòng của B');
  const p = await khach('Khách P'), q = await khach('Khách Q');
  await don(p, 3 * GIO);
  await doc(p);
  const hangP = (await moiCua(p.id))[0] || {};
  const nhamP = { sdt: p.sdt, phone: p.sdt, khach_id: p.id, id: hangP.id, don_id: hangP.don_id };
  k('C1 Q chưa có lời mời: GET của Q không thấy lời mời của P', khongThe(await doc(q)));
  k('C1b Q chưa có lời mời: GET của Q kèm SĐT + id của P trên query vẫn không thấy lời mời của P', khongThe(await goi('GET', `/kh/danh-gia?sdt=${p.sdt}&phone=${p.sdt}&id=${p.id}&khach_id=${p.id}`, undefined, q.tk)));
  const cm = await goi('POST', `/kh/danh-gia/mo?sdt=${p.sdt}&id=${hangP.id}`, nhamP, q.tk);
  const cd = await goi('POST', `/kh/danh-gia/da-danh-gia?sdt=${p.sdt}&id=${hangP.id}`, nhamP, q.tk);
  const sauP = (await moiCua(p.id))[0] || {};
  k('C2 Q gọi mo / da-danh-gia kèm SĐT + id của P (thân + query) → 404 KHONG_TIM_THAY, dòng P không đổi', cm.status === 404 && cd.status === 404 && cm.j.code === 'KHONG_TIM_THAY'
    && sauP.mo_luc == null && sauP.da_danh_gia_luc == null, `${cm.status} ${cd.status}`);
  await don(q, 3 * GIO);
  await doc(q);
  const hangQ = (await moiCua(q.id))[0] || {};
  await goi('POST', `/kh/danh-gia/mo?sdt=${p.sdt}`, nhamP, q.tk);
  await goi('POST', '/kh/danh-gia/da-danh-gia', nhamP, q.tk);
  const sauP2 = (await moiCua(p.id))[0] || {}, sauQ = (await moiCua(q.id))[0] || {};
  k('C3 Q có lời mời riêng, gọi kèm SĐT / id của P → chỉ dòng của Q đổi (mở + đã đánh giá), dòng P nguyên', sauP2.mo_luc == null && sauP2.da_danh_gia_luc == null
    && MAU_GIO.test(sauQ.mo_luc || '') && MAU_GIO.test(sauQ.da_danh_gia_luc || '') && sauQ.id === hangQ.id);
  r = await doc(p);
  k('C4 thẻ của P vẫn còn, của Q đã ẩn', coThe(r) && khongThe(await doc(q)));

  // ═══ Q · nhật ký quầy (A4) ═════════════════════════════════════════════════
  muc('[Q] nhật ký lời mời ở quầy: chỉ chủ quán');
  r = await goi('GET', '/pos/kh/danh-gia/nhat-ky', undefined, tkChu);
  const ds = Array.isArray(r.j.data) ? r.j.data : [];
  const dongQ = ds.find((d) => d.sdt === q.sdt) || {};
  k('Q1 chủ quán: 200, có dòng khách Q với tên · mời lúc · mở · đã đánh giá khớp bảng', r.status === 200 && r.j.success === true && dongQ.ten === 'Khách Q' && dongQ.moi_luc === sauQ.moi_luc
    && dongQ.mo_luc === sauQ.mo_luc && dongQ.da_danh_gia_luc === sauQ.da_danh_gia_luc, `HTTP ${r.status} ${JSON.stringify(dongQ)}`);
  k('Q2 mỗi dòng đúng danh sách trắng trường (ten, sdt, ma_don, moi_luc, mo_luc, da_danh_gia_luc) — không id khách, không giá', ds.length > 0
    && ds.every((d) => Object.keys(d).sort().join() === 'da_danh_gia_luc,ma_don,mo_luc,moi_luc,sdt,ten'));
  k('Q3 mới nhất trước', ds.length > 1 && ds.every((d, i) => i === 0 || ds[i - 1].moi_luc >= d.moi_luc));
  const kq1 = await goi('GET', '/pos/kh/danh-gia/nhat-ky', undefined, tkQl), kq2 = await goi('GET', '/pos/kh/danh-gia/nhat-ky');
  k('Q4 người quản lý → 403; không token → 401', kq1.status === 403 && kq2.status === 401, `${kq1.status} ${kq2.status}`);

  // ═══ B · bước 063, sao lưu ════════════════════════════════════════════════
  muc('[B] bước 063 (chỉ THÊM, lặp lại được), sao lưu');
  const tep063 = path.join(MAY_CHU, 'nang_cap', '063_danh_gia.js');
  const cot = (await dong('PRAGMA table_info(pos_danh_gia_moi)')) || [];
  k('B1 bước 063 tạo pos_danh_gia_moi (id, khach_id, don_id, moi_luc, mo_luc, da_danh_gia_luc)', fs.existsSync(tep063) && ['id', 'khach_id', 'don_id', 'moi_luc', 'mo_luc', 'da_danh_gia_luc'].every((c) => cot.some((x) => x.name === c)));
  let lan2 = 'khong co';
  if (fs.existsSync(tep063)) { try { const truoc = await soMoi(); await require(tep063).chay({ run: db.run, query: db.query, queryOne: db.queryOne }, {}); lan2 = (await soMoi()) === truoc ? 'ok' : 'đổi dữ liệu'; } catch (er) { lan2 = er.message; } }
  k('B2 chạy lại bước 063 → không lỗi, không đổi dòng nào', lan2 === 'ok', lan2);
  let trung = 'khong loi';
  imLang();
  try { await db.run('INSERT INTO pos_danh_gia_moi (khach_id, don_id, moi_luc) VALUES (?, ?, ?)', [a.id, hangA.don_id, getNow()]); } catch { trung = 'loi'; }
  noiLai();
  k('B3 don_id UNIQUE: một đơn chỉ một lời mời (có bảng, chèn đơn thứ hai của cùng đơn bị từ chối)', cot.length > 0 && hangA.don_id != null && trung === 'loi');
  const backup = fs.readFileSync(path.join(MAY_CHU, 'routes', 'backup.js'), 'utf8');
  k('B4 pos_danh_gia_moi có trong BACKUP_TABLES (sao lưu)', /name:\s*'pos_danh_gia_moi'/.test(backup));

  // ═══ G · quầy (A1, A8) ═════════════════════════════════════════════════════
  muc('[G] quầy: thẻ Cài đặt "Đánh giá Google" chỉ chủ quán');
  const menu = fs.existsSync(path.join(CLIENT, 'pages', 'QuanLy', 'menu.js')) ? await dungModul(path.join(CLIENT, 'pages', 'QuanLy', 'menu.js')) : {};
  const theo = await dungModul(path.join(CLIENT, 'pages', 'CaiDat', 'theCaiDat.js'));
  const nut = (coQuyen) => (menu.luoiQuanLy ? menu.luoiQuanLy(coQuyen) : []).flatMap((gr) => gr.nut).find((z) => z.ten === 'Đánh giá Google');
  k('G1 menu: chủ quán thấy nút "Đánh giá Google" → /settings?the=danhGia', nut(() => true)?.to === '/settings?the=danhGia');
  // QUYEN-THEM-1: nút + thẻ mở bằng quyền thêm qt_hoa_don (chủ quán luôn có — hasPermission của chủ quán trả true cho mọi mã)
  k('G2 menu: người không phải chủ quán và KHÔNG được trao qt_hoa_don KHÔNG thấy nút', !nut((qn) => qn !== 'chi_chu_quan' && qn !== 'qt_hoa_don') && !!nut(() => true));
  k('G2b menu: quản lý được trao qt_hoa_don (không phải chủ quán) THẤY nút', !!nut((qn) => qn === 'qt_hoa_don'));
  k('G3 theCaiDat: danhGia = qt_hoa_don, và là thẻ hợp lệ', theo.QUYEN_THE?.danhGia === 'qt_hoa_don' && theo.laTheCaiDat?.('danhGia') === true);
  const st = fs.readFileSync(path.join(CLIENT, 'pages', 'Settings.jsx'), 'utf8');
  k('G4 Settings.jsx (QUÉT CẤU TRÚC): tên thẻ danhGia + nhánh tab === \'danhGia\' dựng <DanhGiaGoogle />', /danhGia:\s*'Đánh giá Google'/.test(st) && /tab === 'danhGia'\s*\?\s*\(\s*<DanhGiaGoogle\s*\/>/.test(st));
  const tepTrang = path.join(CLIENT, 'pages', 'CaiDat', 'DanhGiaGoogle.jsx'), tepHam = path.join(CLIENT, 'pages', 'CaiDat', 'danhGia.js');
  const jsx = fs.existsSync(tepTrang) ? fs.readFileSync(tepTrang, 'utf8') : '';
  const ham = fs.existsSync(tepHam) ? await dungModul(tepHam) : {};
  k('G5 chiBatDuoc(link): rỗng / toàn khoảng trắng → false; có link → true (công tắc khoá khi link trống)', ham.chiBatDuoc?.('') === false && ham.chiBatDuoc?.('   ') === false && ham.chiBatDuoc?.(LINK) === true && ham.chiBatDuoc?.(undefined) === false);
  k('G6 DanhGiaGoogle.jsx (QUÉT CẤU TRÚC): công tắc disabled={!bat && !chiBatDuoc(link)} (đang bật thì luôn tắt được); lưu qua api.put(\'/settings\'); nhật ký qua /kh/danh-gia/nhat-ky; không fetch trần',
    /disabled=\{!bat && !chiBatDuoc\(link\)\}/.test(jsx) && /api\.put\('\/settings'/.test(jsx) && /\/kh\/danh-gia\/nhat-ky/.test(jsx) && !/\bfetch\(/.test(jsx));
  k('G7 DanhGiaGoogle.jsx gửi đúng 5 khoá danh_gia_*', KHOA_HOP_LE.every((kh) => jsx.includes(kh)) && (jsx.match(/\bdanh_gia_\w+/g) || []).every((kh) => KHOA_HOP_LE.includes(kh)));
  k('G8 DanhGiaGoogle.jsx (QUÉT CẤU TRÚC): Lưu gửi danh_gia_bat: bat ? \'1\' : \'0\', link và câu mời đã trim, giờ / ngày dạng chuỗi đã trim',
    /danh_gia_bat:\s*bat \? '1' : '0'/.test(jsx) && /danh_gia_link:\s*link\.trim\(\)/.test(jsx) && /danh_gia_sau_gio:\s*String\(sauGio\)\.trim\(\)/.test(jsx)
    && /danh_gia_cach_ngay:\s*String\(cachNgay\)\.trim\(\)/.test(jsx) && /danh_gia_cau_moi:\s*cauMoi\.trim\(\)/.test(jsx));

  sv.close();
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
