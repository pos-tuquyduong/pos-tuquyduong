#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ MANKHACH-2a — màn khách lúc rảnh: ảnh + video YouTube xen kẽ trong danh sách trang tự cài
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có loại ảnh `mk`, chưa có loại trang `video`, chưa có danhSachPhat.js). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_MANKHACH2a.js [--may-chu <thư mục server>]
 *  Máy chủ: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho, P8); gọi qua HTTP: PUT /settings, PUT/GET/DELETE ảnh, GET /man-khach/noi-dung.
 *  Giao diện: dựng chiaTrang.js + TrangRanh.jsx + manKhachDanhSach.js THẬT bằng esbuild rồi vẽ ra HTML (khoá NHÁNH VẼ, K3).
 *  Mục tiêu phiếu → ca: 1 (cài đặt) = A · L · D · Q · H · C · 2 (xoay vòng) = N · U · V · 3 (lúc thu không đổi) = T · 4 (không tiếng) = V4 · N8.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const MK = path.join(CLIENT, 'pages', 'ManKhach');
const CD = path.join(CLIENT, 'pages', 'CaiDat');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_mankhach2a_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_mankhach2a_nv_' + crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_mankhach2a_kh_' + crypto.randomBytes(12).toString('hex');

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const doc = (duong) => { try { return fs.readFileSync(duong, 'utf8'); } catch { return ''; } };
const js = (x) => JSON.stringify(x);

/** Dựng một tệp client THẬT bằng esbuild → module (react-dom/server có sẵn để vẽ HTML). `them` = mã nối thêm cuối bó. */
function dungClient(tep, them = '') {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = esbuild.buildSync({
    stdin: { contents: `export * from ${js(tep)}; ${them}`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
    define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

// ── Tệp ảnh thử (kiểu theo BYTE ĐẦU, như máy chủ kiểm) ──
const PNG = (ten) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]), Buffer.from('thu-' + ten)]);
const ANH1 = PNG('mot'), ANH2 = PNG('hai-khac-noi-dung'), ANH3 = PNG('ba');
const ANH_QUA_LON = Buffer.concat([PNG('lon'), Buffer.alloc(210 * 1024)]);
const GIA_EXE = Buffer.from('MZ' + 'x'.repeat(60)), GIA_SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>');
const ID = 'dQw4w9WgXcQ';
const LINK_VIDEO = `https://www.youtube.com/watch?v=${ID}`;

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/settings', require(path.join(MAY_CHU, 'routes', 'settings.js')));
  app.use('/api/pos/man-khach', require(path.join(MAY_CHU, 'routes', 'man-khach.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc0 = `http://127.0.0.1:${sv.address().port}`, goc = `${goc0}/api/pos`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const taoNv = async (ten, vaiTro) => jwt.sign({ userId: Number((await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [ten, 'x', ten, vaiTro])).lastInsertRowid) }, KHOA_NV, { expiresIn: '1h' });
  const tkNv = await taoNv('nv_thu', 'staff'), tkQl = await taoNv('ql_thu', 'manager');
  await db.run("DELETE FROM pos_permissions WHERE role = 'manager' AND permission = 'manage_settings'");
  await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");   // quán thật cấp quyền cài đặt cho quản lý; kho thử trắng nên cấp tay
  const so = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);

  const goi = async (method, url, body, tk, them = {}) => {
    const tho = Buffer.isBuffer(body);
    const headers = { ...(body !== undefined ? { 'Content-Type': tho ? 'image/png' : 'application/json' } : {}), ...them };
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const dich = String(url);   // ảnh chưa tải được (bản chưa vá) → url undefined → 404, KHÔNG làm bài sập (số ca gốc = số ca bản vá)
      const r = await fetch((dich.startsWith('/api/') ? goc0 : goc) + dich, { method, headers, body: body === undefined ? undefined : tho ? body : JSON.stringify(body) });
      const buf = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(buf.toString('utf8')); } catch { /* không phải JSON */ }
      return { status: r.status, j, buf, h: r.headers };
    } finally { noiLai(); }
  };
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const mt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const luuTrang = (ds, tk = tkChu) => goi('PUT', '/settings', { settings: { man_khach_trang: JSON.stringify(ds) } }, tk);
  const guiAnh = (ma, buf, tk = tkChu) => goi('PUT', `/man-khach/muc/${ma}/anh`, buf, tk);
  const phien = { khoa: null };
  const quay = (await goi('POST', '/man-khach/quay/mo', {}, tkNv)).j;
  phien.khoa = (await goi('POST', '/man-khach/ghep', { ma: quay.ma, ten: 'Màn thử' })).j.khoa;
  const noiDung = () => goi('GET', '/man-khach/noi-dung', undefined, null, { 'X-Man-Khach-Khoa': phien.khoa });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  const demMan = () => so("SELECT COUNT(*) AS n FROM pos_settings WHERE key LIKE 'man_khach_%'");
  const bangTien = ['pos_orders', 'pos_order_items', 'pos_phien_thanh_toan', 'pos_balance_transactions', 'pos_wallets'];
  const truocTien = []; for (const b of bangTien) truocTien.push(await so(`SELECT COUNT(*) AS n FROM ${b}`));
  k('N0 màn khách ghép được (nền cho các ca N)', typeof phien.khoa === 'string' && phien.khoa.length >= 32);

  // ═════════════ A. Tải / đọc / xoá ảnh (mục tiêu 1) ═════════════
  muc('A. Ảnh của danh sách phát (loại mk, kho ảnh chung)');
  const a1 = await guiAnh('moi', ANH1);
  k('A1 chủ quán tải ảnh mới (ma = moi) → 200, máy chủ cấp số `ma` nguyên ≥ 1 + đường dẫn có phiên bản',
    la(a1, 200) && Number.isInteger(a1.j.ma) && a1.j.ma >= 1 && new RegExp(`^/api/pos/man-khach/muc/anh/${a1.j.ma}/[0-9a-f]{12}$`).test(a1.j.anh || ''), mt(a1) + ' ' + js(a1.j));
  const a2 = await guiAnh('moi', ANH2);
  k('A2 ảnh mới thứ hai → số KHÁC (không đè ảnh một)', la(a2, 200) && a2.j.ma !== a1.j.ma && a2.j.ma >= 1, mt(a2) + ' ' + js(a2.j));
  const a3 = await guiAnh(a1.j.ma, ANH3);
  k('A3 tải lên một số ĐÃ CÓ → thay ảnh: cùng `ma`, phiên bản KHÁC (nội dung khác)', la(a3, 200) && a3.j.ma === a1.j.ma && a3.j.anh && a3.j.anh !== a1.j.anh, mt(a3) + ' ' + js(a3.j));
  const dem = await so("SELECT COUNT(*) AS n FROM pos_anh_the_them WHERE loai = 'mk'");
  k('A3b kho ảnh có đúng 2 dòng loại mk (ảnh thay chỗ, không thêm dòng)', dem === 2, String(dem));
  const aNv = await guiAnh('moi', ANH1, tkNv), aQl = await guiAnh('moi', ANH1, tkQl), aKhong = await guiAnh('moi', ANH1, null);
  k('Q1 CHỈ chủ quán tải ảnh: nhân viên 403 · quản lý 403 · không đăng nhập 401', la(aNv, 403) && la(aQl, 403) && la(aKhong, 401), [aNv, aQl, aKhong].map(mt).join(' | '));
  const aExe = await guiAnh('moi', GIA_EXE), aSvg = await guiAnh('moi', GIA_SVG), aLon = await guiAnh('moi', ANH_QUA_LON);
  k('A4 kiểu ảnh theo BYTE THẬT (tệp .exe / SVG khai là image/png) → 400 ANH_KHONG_HOP_LE; quá 200 KB → 413 ANH_QUA_LON',
    la(aExe, 400, 'ANH_KHONG_HOP_LE') && la(aSvg, 400, 'ANH_KHONG_HOP_LE') && la(aLon, 413, 'ANH_QUA_LON'), [aExe, aSvg, aLon].map(mt).join(' | '));
  const aLa = await guiAnh(99999, ANH1), aChu = await guiAnh('abc', ANH1);
  const xMoi = await goi('DELETE', '/man-khach/muc/moi/anh', undefined, tkChu);
  k('A5 số chưa có ảnh / không phải số → 404 KHONG_THAY (chỉ `moi` mới tạo); XOÁ `moi` cũng 404 (không cấp số, không ghi nhật ký "đã xoá")',
    la(aLa, 404, 'KHONG_THAY') && la(aChu, 404, 'KHONG_THAY') && la(xMoi, 404, 'KHONG_THAY'), mt(aLa) + ' | ' + mt(aChu) + ' | ' + mt(xMoi));
  const g1 = await goi('GET', a3.j.anh);
  k('A6 đọc ảnh CÔNG KHAI (không đăng nhập): đúng byte + kiểu + nosniff + nhớ lâu', g1.status === 200 && g1.buf.equals(ANH3) && g1.h.get('content-type') === 'image/png'
    && g1.h.get('x-content-type-options') === 'nosniff' && /immutable/.test(g1.h.get('cache-control') || ''), `HTTP ${g1.status} ${g1.h.get('content-type')}`);
  const gCu = await goi('GET', a1.j.anh), gSai = await goi('GET', `/api/pos/man-khach/muc/anh/${a2.j.ma}/${'0'.repeat(12)}`), gLa = await goi('GET', '/api/pos/man-khach/muc/anh/abc/ff');
  k('A7 phiên bản cũ (đã thay) / sai phiên bản / số lạ → 404 ANH_KHONG_CO', [gCu, gSai, gLa].every((r) => la(r, 404, 'ANH_KHONG_CO')), [gCu, gSai, gLa].map(mt).join(' | '));
  const nk = await so("SELECT COUNT(*) AS n FROM pos_nhat_ky_cai_dat WHERE cua = 'anh_mk'");
  k('A8 mỗi lần ghi ảnh có một dòng nhật ký Cài đặt (cua = anh_mk, không byte ảnh)', nk === 3 && !/iVBOR|thu-mot/.test(js(await db.query("SELECT * FROM pos_nhat_ky_cai_dat WHERE cua = 'anh_mk'"))), String(nk));

  // ═════════════ L. Link video ═════════════
  muc('L. Link YouTube → mã video (máy chủ rút mã, màn khách chỉ nhận mã)');
  const muc1 = (o) => ({ loai: 'video', bat: true, giay: 30, ...o });
  const KIEU = [[`https://www.youtube.com/watch?v=${ID}&t=5s`, 'watch'], [`https://youtu.be/${ID}?si=abc`, 'youtu.be'], [`https://www.youtube.com/shorts/${ID}`, 'shorts'],
    [`https://www.youtube.com/embed/${ID}`, 'embed'], [`https://m.youtube.com/watch?v=${ID}`, 'm.youtube'], [`https://www.youtube.com/live/${ID}`, 'live'], [`https://youtube.com/watch?v=${ID}`, 'youtube.com']];
  const raMa = [];
  for (const [link, ten] of KIEU) {
    const r = await luuTrang([muc1({ link })]);
    const nd = await noiDung();
    raMa.push([ten, r.status, nd.j.trang?.[0]?.video]);
  }
  k('L1 bảy kiểu link YouTube hợp lệ → lưu 200 và màn khách nhận ĐÚNG mã 11 ký tự', raMa.every(([, s, v]) => s === 200 && v === ID), raMa.map((x) => x.join(':')).join(' | '));
  const nd1 = await noiDung();
  k('L2 màn khách KHÔNG nhận link thô: dòng video chỉ có loai · giay · video (mã)', js(Object.keys(nd1.j.trang?.[0] || {}).sort()) === js(['giay', 'loai', 'video']) && !/youtube\.com|youtu\.be|https?:/.test(js(nd1.j.trang)), js(nd1.j.trang));
  const LINK_SAI = [['Vimeo', 'https://vimeo.com/123456789'], ['javascript:', 'javascript:alert(1)'], ['tên miền giả đuôi', `https://youtube.com.evil.com/watch?v=${ID}`], ['tên miền giả đầu', `https://evilyoutube.com/watch?v=${ID}`],
    ['mã ngắn', 'https://www.youtube.com/watch?v=short'], ['mã dài', `https://www.youtube.com/watch?v=${ID}XYZ`], ['mã gài thuộc tính (đủ 11 ký tự)', 'https://www.youtube.com/watch?v=a"onload=x<'], ['http không mã hoá', `http://youtu.be/${ID}`],
    ['có userinfo', `https://user:pw@youtu.be/${ID}`], ['có cổng', `https://youtu.be:8443/${ID}`], ['có khoảng trắng', `https://youtu.be/${ID} thêm`], ['kênh không có mã', 'https://www.youtube.com/@quan'],
    ['trang chủ', 'https://www.youtube.com/'], ['mã giữ chỗ danh sách phát (videoseries)', 'https://www.youtube.com/embed/videoseries?list=PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG'], ['link rỗng khi BẬT', ''], ['không có link khi BẬT', undefined], ['không phải chuỗi', 12345]];
  const truoc = await demMan();
  const kqSai = [];
  for (const [ten, link] of LINK_SAI) kqSai.push([ten, await luuTrang([{ loai: 'video', bat: true, giay: 30, ...(link === undefined ? {} : { link }) }])]);
  k(`L3 ${LINK_SAI.length} kiểu link sai / không phải YouTube → 400 CAI_DAT_KHONG_HOP_LE`, kqSai.every(([, r]) => la(r, 400, 'CAI_DAT_KHONG_HOP_LE')), kqSai.filter(([, r]) => !la(r, 400, 'CAI_DAT_KHONG_HOP_LE')).map(([t, r]) => `${t}:${mt(r)}`).join(' | '));
  k('L4 sau mọi ca sai, cài đặt cũ còn nguyên (không ghi khoá nào)', await demMan() === truoc && (await noiDung()).j.trang?.[0]?.video === ID, `${truoc}→${await demMan()}`);
  const tat = await luuTrang([muc1({ bat: false, link: '' }), muc1({ bat: false })]);
  k('L5 video TẮT, link rỗng / vắng → lưu được (dòng mới thêm chưa dán link); màn khách bỏ qua', la(tat, 200) && (await noiDung()).j.trang.length === 0, mt(tat));
  const tatSai = await luuTrang([muc1({ bat: false, link: 'https://vimeo.com/1' })]);
  k('L6 video TẮT mà link CÓ GIÁ TRỊ nhưng sai → vẫn 400 (không cất rác)', la(tatSai, 400, 'CAI_DAT_KHONG_HOP_LE'), mt(tatSai));

  // ═════════════ D. Danh sách: thứ tự, trần, biên ═════════════
  muc('D. Lưu danh sách xen kẽ');
  const gioiHan = [muc1({ link: LINK_VIDEO, giay: 45 })];
  const anhMuc = (r, o = {}) => ({ loai: 'anh', bat: true, giay: 12, ma: r.j.ma, anh: r.j.anh, ...o });
  const a1n = await guiAnh(a1.j.ma, ANH1);   // ảnh một đặt lại nội dung ban đầu; lấy đường dẫn mới nhất
  const ds = [{ loai: 'menu', bat: true, giay: 15 }, anhMuc(a1n), gioiHan[0], { loai: 'chu', bat: true, giay: 8, tieu_de: 'Chào', noi_dung: 'Xin chào' },
    anhMuc(a2, { bat: false }), muc1({ bat: false, link: LINK_VIDEO }), { loai: 'chu', bat: false, giay: 9, tieu_de: 'Tắt', noi_dung: 'không hiện' }, { loai: 'qr_app', bat: true, giay: 10 }];
  const dLuu = await luuTrang(ds);
  const nd2 = (await noiDung()).j;
  k('D1 lưu danh sách xen menu · ảnh · video · chữ · ảnh TẮT · QR → 200; màn khách đọc ĐÚNG thứ tự, trang tắt bị bỏ', la(dLuu, 200) && js((nd2.trang || []).map((t) => t.loai)) === js(['menu', 'anh', 'video', 'chu', 'qr_app']), mt(dLuu) + ' ' + js((nd2.trang || []).map((t) => t.loai)));
  k('D2 mục ảnh mang đường dẫn ảnh HIỆN CÓ (phiên bản mới nhất của kho), mục video mang mã, số giây theo từng mục', nd2.trang?.[1]?.anh === a1n.j.anh && nd2.trang?.[1]?.giay === 12 && nd2.trang?.[2]?.video === ID && nd2.trang?.[2]?.giay === 45, js(nd2.trang?.slice(1, 3)));
  const a1x = await guiAnh(a1.j.ma, ANH3);   // ảnh một bị thay nội dung; danh sách đã lưu vẫn giữ đường dẫn CŨ
  const nd2x = (await noiDung()).j;
  k('D2b ảnh trong kho đổi phiên bản mà danh sách không lưu lại → màn khách nhận ngay đường dẫn MỚI (không dính đường dẫn cũ)', la(a1x, 200) && a1x.j.anh !== a1n.j.anh && nd2x.trang?.[1]?.anh === a1x.j.anh, js([a1n.j.anh, a1x.j.anh, nd2x.trang?.[1]?.anh]));
  await guiAnh(a1.j.ma, ANH1);   // đặt lại nội dung ban đầu (cùng nội dung → cùng phiên bản với a1n)
  const dVuot = await luuTrang([...Array.from({ length: 12 }, () => ({ loai: 'menu', bat: true, giay: 10 })), ...Array.from({ length: 20 }, (_, i) => muc1({ link: `https://youtu.be/${ID.slice(0, 10)}${i % 10}` }))]);
  k('D3 đúng 12 trang loại cũ + 20 mục ảnh / video → lưu được (hai trần ĐẾM RIÊNG)', la(dVuot, 200), mt(dVuot));
  const d13 = await luuTrang(Array.from({ length: 13 }, () => ({ loai: 'menu', bat: true, giay: 10 })));
  const d21 = await luuTrang(Array.from({ length: 21 }, () => muc1({ link: LINK_VIDEO })));
  const d13m = await luuTrang([...Array.from({ length: 13 }, () => ({ loai: 'menu', bat: true, giay: 10 })), muc1({ link: LINK_VIDEO })]);
  k('D4 13 trang loại cũ → 400 (kể cả kèm mục phát); 21 mục ảnh / video → 400', la(d13, 400, 'CAI_DAT_KHONG_HOP_LE') && la(d21, 400, 'CAI_DAT_KHONG_HOP_LE') && la(d13m, 400, 'CAI_DAT_KHONG_HOP_LE'), [d13, d21, d13m].map(mt).join(' | '));
  const bien = [3, 120].map((g) => muc1({ link: LINK_VIDEO, giay: g }));
  const dBien = await luuTrang(bien);
  const dGiay = [];
  for (const g of [2, 121, 10.5, '30', null]) dGiay.push(await luuTrang([muc1({ link: LINK_VIDEO, giay: g })]));
  k('D5 số giây của mục phát: 3 và 120 lưu được; 2 · 121 · 10,5 · "30" · null → 400', la(dBien, 200) && dGiay.every((r) => la(r, 400, 'CAI_DAT_KHONG_HOP_LE')), [dBien, ...dGiay].map(mt).join(' | '));
  const anhSai = [['ảnh BẬT không kèm mã', { loai: 'anh', bat: true, giay: 10 }], ['mã 0', anhMuc(a1n, { ma: 0 })], ['mã âm', anhMuc(a1n, { ma: -1 })], ['mã lẻ', anhMuc(a1n, { ma: 1.5 })], ['mã là chuỗi', anhMuc(a1n, { ma: String(a1n.j.ma) })],
    ['đường dẫn ảnh là địa chỉ ngoài', anhMuc(a1n, { anh: 'https://evil.example/x.png' })], ['đường dẫn ảnh javascript:', anhMuc(a1n, { anh: 'javascript:alert(1)' })], ['đường dẫn ảnh của số KHÁC', anhMuc(a1n, { anh: a2.j.anh })],
    ['địa chỉ ngoài đứng TRƯỚC đường dẫn đúng', anhMuc(a1n, { anh: 'https://evil.example' + a1n.j.anh })], ['đuôi thừa SAU đường dẫn đúng', anhMuc(a1n, { anh: a1n.j.anh + '/x' })],
    ['mã 0, không kèm đường dẫn', { loai: 'anh', bat: true, giay: 10, ma: 0 }], ['mã âm, không kèm đường dẫn', { loai: 'anh', bat: true, giay: 10, ma: -1 }],
    ['mã lẻ, không kèm đường dẫn', { loai: 'anh', bat: true, giay: 10, ma: 1.5 }], ['mã là chuỗi, không kèm đường dẫn', { loai: 'anh', bat: true, giay: 10, ma: '7' }],
    ['mã null, không kèm đường dẫn', { loai: 'anh', bat: true, giay: 10, ma: null }], ['ảnh TẮT mà mã 0', { loai: 'anh', bat: false, giay: 10, ma: 0 }]];
  const kqAnh = [];
  for (const [ten, m] of anhSai) kqAnh.push([ten, await luuTrang([m])]);
  k(`D6 ${anhSai.length} kiểu mục ảnh sai → 400 CAI_DAT_KHONG_HOP_LE`, kqAnh.every(([, r]) => la(r, 400, 'CAI_DAT_KHONG_HOP_LE')), kqAnh.filter(([, r]) => !la(r, 400, 'CAI_DAT_KHONG_HOP_LE')).map(([t, r]) => `${t}:${mt(r)}`).join(' | '));
  const trung = await luuTrang([anhMuc(a1n), anhMuc(a1n)]);
  k('D7 hai mục ảnh dùng CHUNG một ảnh → 400 (xoá một dòng sẽ xoá nhầm ảnh của dòng kia)', la(trung, 400, 'CAI_DAT_KHONG_HOP_LE'), mt(trung));
  const cu = await luuTrang([{ loai: 'menu', bat: true, giay: 15 }, { loai: 'flash', bat: false, giay: 8 }, { loai: 'anh', bat: false, giay: 8 }, { loai: 'chu', bat: true, giay: 12, tieu_de: 'Chào mừng', noi_dung: 'x' }, { loai: 'qr_app', bat: true, giay: 10 }]);
  k('D8 K5 danh sách CŨ (kể cả dòng ảnh TẮT không kèm mã, như bài MANKHACH-1 D1) vẫn lưu được; ảnh BẬT không mã bị chặn (D6)', la(cu, 200), mt(cu));
  const ql = await luuTrang([muc1({ link: LINK_VIDEO, giay: 20 }), anhMuc(a1n, { giay: 7, bat: false })], tkQl);
  const nvLuu = await luuTrang([muc1({ link: LINK_VIDEO })], tkNv);
  k('Q2 quản lý VẪN sắp xếp / bật tắt / đổi giây / đổi link (lưu danh sách 200); nhân viên thường 403', la(ql, 200) && la(nvLuu, 403), mt(ql) + ' | ' + mt(nvLuu));

  // ═════════════ N. Màn khách đọc nội dung ═════════════
  muc('N. Nội dung màn khách');
  await luuTrang([{ loai: 'menu', bat: true, giay: 15 }, anhMuc(a1n), anhMuc({ j: { ma: 777, anh: '/api/pos/man-khach/muc/anh/777/abcdef012345' } }, { giay: 9 }), muc1({ link: LINK_VIDEO }), { loai: 'qr_app', bat: true, giay: 10 }]);
  const n3 = (await noiDung()).j;
  k('N1 mục ảnh trỏ ảnh CHƯA TỪNG CÓ trong kho → bị BỎ QUA (không lỗi, không khung trống); các trang khác vẫn chạy', n3.success === true && js(n3.trang.map((t) => t.loai)) === js(['menu', 'anh', 'video', 'qr_app']) && n3.trang.filter((t) => t.loai === 'anh').length === 1, js(n3.trang));
  await goi('DELETE', `/man-khach/muc/${a1n.j.ma}/anh`, undefined, tkChu);
  const n4 = await noiDung();
  k('N2 xoá ảnh khỏi kho → màn khách bỏ mục ấy ngay, vẫn 200 (mất ảnh không làm sập màn)', la(n4, 200) && js(n4.j.trang.map((t) => t.loai)) === js(['menu', 'video', 'qr_app']), mt(n4) + ' ' + js((n4.j.trang || []).map((t) => t.loai)));
  const xNv = await goi('DELETE', `/man-khach/muc/${a2.j.ma}/anh`, undefined, tkNv), xQl = await goi('DELETE', `/man-khach/muc/${a2.j.ma}/anh`, undefined, tkQl), xKhong = await goi('DELETE', `/man-khach/muc/${a2.j.ma}/anh`);
  k('Q3 xoá ảnh CHỈ chủ quán: nhân viên 403 · quản lý 403 · không đăng nhập 401; ảnh còn nguyên', la(xNv, 403) && la(xQl, 403) && la(xKhong, 401) && (await goi('GET', a2.j.anh)).status === 200, [xNv, xQl, xKhong].map(mt).join(' | '));
  const xChu = await goi('DELETE', `/man-khach/muc/${a2.j.ma}/anh`, undefined, tkChu), xLai = await goi('DELETE', `/man-khach/muc/${a2.j.ma}/anh`, undefined, tkChu);
  k('A9 chủ quán xoá ảnh → 200, đường dẫn cũ 404; xoá lần nữa KHÔNG sập (404 KHONG_THAY hoặc 200)', la(xChu, 200) && (await goi('GET', a2.j.anh)).status === 404 && [200, 404].includes(xLai.status), mt(xChu) + ' | ' + mt(xLai));
  const khoa = await goi('GET', '/man-khach/noi-dung'), khoaSai = await goi('GET', '/man-khach/noi-dung', undefined, null, { 'X-Man-Khach-Khoa': 'khoa-la' });
  k('N3 nội dung rảnh vẫn cần khoá màn khách (không khoá / khoá lạ → 401), không lộ danh sách cho người ngoài', la(khoa, 401) && la(khoaSai, 401), mt(khoa) + ' | ' + mt(khoaSai));
  await datCaiDat('man_khach_trang', JSON.stringify([{ loai: 'video', bat: true, giay: 10, link: 'https://vimeo.com/1' }, { loai: 'video', bat: true, giay: 10 }, { loai: 'anh', bat: true, giay: 10 },
    { loai: 'anh', bat: true, giay: 10, ma: 'x' }, { loai: 'chu', bat: true, giay: 5, tieu_de: 'còn', noi_dung: '' }]));
  const n5 = await noiDung();
  k('N4 K5 dữ liệu CŨ / hỏng nằm sẵn trong kho (không qua cổng kiểm): video link lạ / vắng, ảnh không mã / mã chữ → màn khách BỎ QUA từng mục, vẫn 200, trang khác còn', la(n5, 200) && js(n5.j.trang.map((t) => t.loai)) === js(['chu']), js(n5.j.trang));
  const chuoi = js(n3);
  k('N8 mục tiêu 4: nội dung rảnh KHÔNG có trường tiếng / âm lượng nào (máy chủ không có chỗ để bật tiếng)', !/tieng|am_luong|mute|volume|sound/i.test(chuoi), chuoi.slice(0, 200));
  const sauTien = []; for (const b of bangTien) sauTien.push(await so(`SELECT COUNT(*) AS n FROM ${b}`));
  k('T1 mục tiêu 3: toàn bộ thao tác ảnh / video KHÔNG ghi đơn · phiên thanh toán · ví · sổ ví (đếm bảng trước = sau)', js(truocTien) === js(sauTien), js(truocTien) + ' → ' + js(sauTien));

  // ═════════════ U / V. Giao diện (dựng thật) ═════════════
  muc('U / V. Giao diện: chia trang + vẽ (dựng chiaTrang.js, TrangRanh.jsx, manKhachDanhSach.js thật)');
  let cc = null, loiCc = '';
  try { cc = dungClient(path.join(MK, 'chiaTrang.js')); } catch (e) { loiCc = e.message.split('\n')[0]; }
  k('U0 dựng được chiaTrang.js', !!cc && typeof cc.dungDanhSach === 'function', loiCc);
  if (!cc) cc = { dungDanhSach: () => [] };
  const DUONG = '/api/pos/man-khach/muc/anh/5/0123456789ab';
  const monGia = [{ ten: 'Trà đào', gia: 25000, nhom: 'Trà', anh: null }, { ten: 'Cam ép', gia: 30000, nhom: 'Ép', anh: null }];
  const nd = (trang, them = {}) => ({ trang, menu: monGia, flash: { dang_chay: false }, dia_chi_app: '', ...them });
  const A = (o = {}) => ({ loai: 'anh', giay: 10, anh: DUONG, ...o }), V = (o = {}) => ({ loai: 'video', giay: 20, video: ID, ...o });
  const xen = cc.dungDanhSach(nd([{ loai: 'menu', giay: 15 }, A(), V(), { loai: 'chu', giay: 8, tieu_de: 'Chào', noi_dung: '' }]));
  k('U1 xen kẽ: menu (2 nhóm → 2 trang) · ảnh · video · chữ → đúng thứ tự cài, ảnh mang đường dẫn, video mang mã, đúng số giây', js(xen.map((t) => t.loai)) === js(['menu', 'menu', 'anh', 'video', 'chu'])
    && xen[2].anh === DUONG && xen[2].giay === 10 && xen[3].video === ID && xen[3].giay === 20, js(xen.map((t) => [t.loai, t.giay])));
  const dao = cc.dungDanhSach(nd([A(), { loai: 'menu', giay: 15 }, V()], { menu: [monGia[0]] }));
  k('U2 ảnh ĐỨNG TRƯỚC menu, video đứng sau → thứ tự do chủ quán xếp, không dồn ảnh / video về cuối', js(dao.map((t) => t.loai)) === js(['anh', 'menu', 'video']), js(dao.map((t) => t.loai)));
  const thieu = cc.dungDanhSach(nd([A({ anh: null }), V({ video: '' }), A({ anh: undefined }), V({ video: undefined }), { loai: 'chu', giay: 5, tieu_de: 'còn', noi_dung: '' }]));
  k('U3 mục ảnh không có đường dẫn / video không có mã → BỎ QUA (như Giờ vàng chưa chạy), trang khác vẫn hiện', js(thieu.map((t) => t.loai)) === js(['chu']), js(thieu.map((t) => t.loai)));
  const gai = cc.dungDanhSach(nd([A({ anh: 'https://evil.example/x.png' }), A({ anh: 'javascript:alert(1)' }), A({ anh: '/api/pos/products/anh/1/abc' }), V({ video: 'x" onload="alert(1)' }), V({ video: 'https://youtu.be/dQw4w9WgXcQ' }), V({ video: 'short' }), V({ video: 'videoseries' })]));
  k('U4 phòng thủ chiều sâu: màn khách chỉ nhận ảnh từ kho màn khách (/api/pos/man-khach/muc/anh/…) và mã video đúng 11 ký tự — dữ liệu gài (địa chỉ ngoài, javascript:, thuộc tính, link thô) bị bỏ', gai.length === 0, js(gai.map((t) => t.anh || t.video)));
  let ve = null, loiVe = '';
  try {
    const tr = dungClient(path.join(MK, 'TrangRanh.jsx'), "import { renderToStaticMarkup as rts } from 'react-dom/server'; import { createElement as ce } from 'react'; import TR from "
      + js(path.join(MK, 'TrangRanh.jsx')) + "; export const ve = (p) => rts(ce(TR, p));");
    ve = tr.ve;
  } catch (e) { loiVe = e.message.split('\n')[0]; }
  k('U9 dựng được TrangRanh.jsx để vẽ thử', typeof ve === 'function', loiVe);
  if (typeof ve !== 'function') ve = () => '';
  const hA = ve({ nd: nd([A()]) }), hV = ve({ nd: nd([V()]) });
  k('V1 trang ảnh: đúng MỘT <img> trỏ đường dẫn ảnh, trang sát mép (mk-trang-phu), KHÔNG lưới món', (hA.match(/<img /g) || []).length === 1 && hA.includes(`src="${DUONG}"`) && /class="mk-trang mk-trang-phu"/.test(hA) && !/mk-mon"/.test(hA), hA.slice(0, 200));
  k('V2 ảnh hiện TRỌN (không cắt): <img> có lớp mk-phu-anh và CSS dùng object-fit: contain', /<img[^>]*class="mk-phu-anh"/.test(hA) && /\.mk-phu-anh\s*\{[^}]*object-fit:\s*contain/.test(doc(path.join(MK, 'manKhach.css'))), hA.slice(0, 120));
  const src = ((hV.match(/<iframe[^>]*\ssrc="([^"]*)"/) || [])[1] || '').replace(/&amp;/g, '&');
  let u = null; try { u = new URL(src); } catch { /* để u = null */ }
  k('V3 trang video: đúng MỘT <iframe> trỏ https://www.youtube-nocookie.com/embed/<mã> — host CỐ ĐỊNH, mã lấy từ máy chủ', (hV.match(/<iframe /g) || []).length === 1 && !!u && u.origin === 'https://www.youtube-nocookie.com' && u.pathname === `/embed/${ID}`, src);
  const q = (t) => (u ? u.searchParams.get(t) : null);
  k('V4 mục tiêu 4 — LUÔN TẮT TIẾNG: mute=1 + tự chạy + không nút điều khiển + chạy trong khung (playsinline) + lặp lại', q('mute') === '1' && q('autoplay') === '1' && q('controls') === '0' && q('playsinline') === '1' && q('loop') === '1' && q('playlist') === ID, src);
  k('V5 khung video có quyền tự chạy tối thiểu (allow autoplay), hộp cát, tiêu đề, không toàn màn hình; không nhận đường link thô nào khác', /<iframe[^>]*allow="autoplay[^"]*"/.test(hV) && /<iframe[^>]*sandbox="[^"]*allow-scripts[^"]*"/.test(hV) && /<iframe[^>]*title="[^"]+"/.test(hV) && !/fullscreen/i.test(hV) && !/watch\?v=/.test(hV), hV.slice(0, 260));
  const hMenu = ve({ nd: nd([{ loai: 'menu', giay: 15 }], { menu: [monGia[0]] }) });
  k('V6 trang Thực đơn VẪN vẽ như cũ (một ô món, tiêu đề nhóm), không lẫn khung ảnh / video', /class="mk-mon"/.test(hMenu) && !/<iframe|mk-phu-anh/.test(hMenu), hMenu.slice(0, 120));
  const hRong = ve({ nd: nd([A({ anh: null }), V({ video: '' })]) });
  k('V7 chỉ còn mục ảnh / video hỏng → rơi về lời chào, không vỡ trang', /Xin chào quý khách/.test(hRong) && !/<iframe|<img/.test(hRong), hRong.slice(0, 100));

  // ═════════════ C. Cài đặt (quầy): hàm thuần của thẻ Màn khách ═════════════
  muc('C. Cài đặt › Màn khách (manKhachDanhSach.js dựng thật + dò nối vào thẻ)');
  let ds2 = null, loiDs = '';
  try { ds2 = dungClient(path.join(CD, 'manKhachDanhSach.js')); } catch (e) { loiDs = e.message.split('\n')[0]; }
  k('C0 dựng được manKhachDanhSach.js (hàm thuần: làm sạch · kiểm · ảnh bị xoá)', !!ds2 && ['lamSach', 'kiemMuc', 'maAnhBiXoa'].every((t) => typeof ds2[t] === 'function'), loiDs);
  if (!ds2) ds2 = { lamSach: () => [], kiemMuc: () => ({ _hong: 'không dựng được' }), maAnhBiXoa: () => ['không dựng được'] };
  const trangUI = [{ loai: 'menu', bat: true, giay: '15' }, { loai: 'anh', bat: true, giay: '10', ma: 5, anh: DUONG, rac: 'bỏ' }, { loai: 'video', bat: true, giay: 30, link: `  ${LINK_VIDEO}  `, rac: 'bỏ' },
    { loai: 'chu', bat: false, giay: 8, tieu_de: 'Chào', noi_dung: 'xin chào' }, { loai: 'qr_app', bat: true, giay: 10, tieu_de: '', noi_dung: '' }];
  const sach = ds2.lamSach(trangUI);
  k('C1 K4 bấm Lưu KHÔNG làm rơi trường của ảnh / video: ảnh giữ `ma` + `anh`, video giữ `link` (đã cắt khoảng trắng), số giây thành số, trường rác bị bỏ',
    js(sach[1]) === js({ loai: 'anh', bat: true, giay: 10, ma: 5, anh: DUONG }) && js(sach[2]) === js({ loai: 'video', bat: true, giay: 30, link: LINK_VIDEO }) && sach[0].giay === 15, js(sach.slice(0, 3)));
  k('C2 các loại cũ giữ đúng như trước: chữ giữ tiêu đề + nội dung; trang rỗng chữ không thêm khoá', js(sach[3]) === js({ loai: 'chu', bat: false, giay: 8, tieu_de: 'Chào', noi_dung: 'xin chào' }) && js(sach[4]) === js({ loai: 'qr_app', bat: true, giay: 10 }), js(sach.slice(3)));
  const loiMuc = ds2.kiemMuc([{ loai: 'menu', bat: true, giay: 5 }, { loai: 'video', bat: true, giay: 5, link: 'https://vimeo.com/1' }, { loai: 'video', bat: true, giay: 5, link: '' }, { loai: 'video', bat: false, giay: 5, link: '' },
    { loai: 'video', bat: true, giay: 5, link: LINK_VIDEO }, { loai: 'anh', bat: true, giay: 5 }, { loai: 'anh', bat: true, giay: 5, ma: 3 }]);
  k('C3 báo đỏ ĐÚNG dòng: link sai (dòng 1) · link rỗng khi bật (2) · ảnh chưa có (5); video tắt rỗng · link đúng · ảnh có mã → không báo', js(Object.keys(loiMuc).sort()) === js(['anh5', 'link1', 'link2']), js(loiMuc));
  const dungHet = ds2.kiemMuc(KIEU.map(([link]) => ({ loai: 'video', bat: true, giay: 5, link })));
  const saiLink = LINK_SAI.filter(([, l]) => typeof l === 'string' && l);
  const saiHet = ds2.kiemMuc(saiLink.map(([, link]) => ({ loai: 'video', bat: true, giay: 5, link })));
  k(`C3b luật link phía quầy KHỚP máy chủ: ${KIEU.length} kiểu hợp lệ → không báo; ${saiLink.length} kiểu sai → báo đỏ ĐỦ từng dòng`, Object.keys(dungHet).length === 0 && Object.keys(saiHet).length === saiLink.length, js(dungHet) + ' | ' + Object.keys(saiHet).length + '/' + saiLink.length);
  const xoa = ds2.maAnhBiXoa([{ loai: 'anh', ma: 1 }, { loai: 'anh', ma: 2 }, { loai: 'video', link: 'x' }, { loai: 'anh', ma: 3 }], [{ loai: 'anh', ma: 2 }, { loai: 'menu' }]);
  k('C4 sau Lưu thành công chỉ xoá khỏi kho những ảnh ĐÃ BỊ BỎ khỏi danh sách (ảnh 1, 3), không đụng ảnh còn dùng (2) và không đụng video', js([...xoa].sort()) === js([1, 3]), js(xoa));
  const vd = ds2.maAnhBiXoa([], [{ loai: 'anh', ma: 9 }]), cnt = ds2.maAnhBiXoa([{ loai: 'anh', ma: 4 }], [{ loai: 'anh', ma: 4 }]);
  k('C5 ảnh vừa THÊM chưa lưu / ảnh còn nguyên → không có gì để xoá', vd.length === 0 && cnt.length === 0, js([vd, cnt]));
  const cdJsx = doc(path.join(CD, 'ManKhach.jsx'));
  k('C6 thẻ Màn khách gọi lamSach khi Lưu (không còn tự chép 5 trường), kiemMuc trước khi lưu, maAnhBiXoa sau khi lưu xong', /lamSach\(trang\)/.test(cdJsx) && /kiemMuc\(trang\)/.test(cdJsx) && /maAnhBiXoa\(/.test(cdJsx) && !/\.map\(\(t\) => \(\{ loai: t\.loai, bat: !!t\.bat/.test(cdJsx), '');
  k('C7 thẻ có nút + Ảnh và + Video; ảnh tải qua anhTheApi.tai(mk, moi, …) (một đường tải, thu nhỏ ở máy); bộ chọn tệp chỉ nhận ảnh',
    /Ảnh/.test(cdJsx) && /Video/.test(cdJsx) && /anhTheApi\.tai\('mk', [^)]*'moi'[^)]*, tep, true\)/.test(cdJsx) && /accept="image\/\*"/.test(cdJsx));
  k('C8 lỗi xoá ảnh cũ KHÔNG bị nuốt im lặng (không .catch(() => {}) trong thẻ Màn khách): báo "Đã lưu, nhưng n ảnh cũ chưa xoá"', !/\.catch\(\(\)\s*=>\s*\{\s*\}\)/.test(cdJsx) && /allSettled/.test(cdJsx) && /chưa xoá/.test(cdJsx));
  k('C10 thẻ: dòng ảnh cũ chưa có mã đổi ảnh bằng `moi` (không gửi /undefined/); nút ↑ ↓ xoá khoá trong lúc tải (chỉ số dòng không lệch); kết quả ghi vào đúng dòng; chỉ chủ quán thấy nút tải ảnh và gọi xoá ảnh',
    /'mk', i === undefined \|\| trang\[i\]\.ma == null \? 'moi' : trang\[i\]\.ma/.test(cdJsx) && (cdJsx.match(/disabled=\{dangTaiAnh\} aria-label="(Lên|Xuống|Xoá)"/g) || []).length === 3
    && /j === i \? \{ \.\.\.t, ma: r\.ma, anh: r\.anh \}/.test(cdJsx) && /t\.loai === 'anh' && laChu && \(/.test(cdJsx) && /\{laChu && \(\s*<label/.test(cdJsx) && /if \(bo\.length && laChu\)/.test(cdJsx) && /laChu = user\?\.role === 'owner'/.test(cdJsx));
  k('C11 thẻ: danh sách "đã lưu" nạp lại sau mỗi lần tải (daLuu.current = trangMoi); xoá ảnh cũ CHỈ SAU lệnh Lưu (không có anhTheApi.xoa trước api.put); lỗi 404 khi xoá bị bỏ qua, lỗi khác được báo',
    /daLuu\.current = trangMoi/.test(cdJsx) && !/anhTheApi\.xoa[\s\S]*api\.put\('\/settings'/.test(cdJsx) && /anhTheApi\.xoa\('mk'/.test(cdJsx) && /r\.status === 'rejected' && r\.reason\?\.status !== 404/.test(cdJsx));
  const api = doc(path.join(CLIENT, 'utils', 'api.js'));
  k('C9 api.js: đường ảnh mk trỏ /man-khach/muc/<ma>/anh trong DUONG_ANH_THE; anhTheApi.tai nhận cờ giữ khung (mặc định VẪN là ảnh vuông như cũ)', /mk:\s*\(ma\)\s*=>\s*`\/man-khach\/muc\/\$\{ma\}\/anh`/.test(api) && /tai:\s*async\s*\(loai,\s*ma,\s*tep,\s*giuKhung\s*=\s*false\)/.test(api) && /giuKhung\s*\?/.test(api));

  // ═════════════ S. Mã nguồn: các khoá tĩnh bổ trợ ═════════════
  muc('S. Mã nguồn / CSS (bổ trợ — nhánh vẽ đã khoá ở trên)');
  const mc = doc(path.join(MK, 'ManChay.jsx')), css = doc(path.join(MK, 'manKhach.css')), tr = doc(path.join(MK, 'TrangRanh.jsx'));
  const dungTrangRanh = [];
  for (const f of ['index.jsx', 'ManChay.jsx', 'ManThu.jsx', 'ManChonVoucher.jsx', 'MaGhep.jsx']) if (/<TrangRanh\b/.test(doc(path.join(MK, f)))) dungTrangRanh.push(f);
  k('T2 mục tiêu 3: trang rảnh (có ảnh / video) chỉ được vẽ trong ĐÚNG nhánh rảnh của ManChay — thu · cảm ơn · chọn voucher gỡ hẳn khung video', js(dungTrangRanh) === js(['ManChay.jsx']) && /\(!tt \|\| tt\.che_do === 'ranh'\) && <TrangRanh nd=\{nd\} \/>/.test(mc), js(dungTrangRanh));
  k('T3 ManThu.jsx · ManChonVoucher.jsx · MaGhep.jsx không nhắc tới ảnh / video của danh sách phát (Cấm sửa màn lúc thu)', ['ManThu.jsx', 'ManChonVoucher.jsx', 'MaGhep.jsx'].every((f) => !/youtube|mk-phu|iframe/i.test(doc(path.join(MK, f)))));
  k('S1 vòng hẹn giờ của trang rảnh giữ nguyên: phụ thuộc số thứ tự trang, mỗi trang theo số giây riêng (ảnh / video dùng chung vòng này)', /giayRef\.current = cur \? cur\.giay : 0/.test(tr) && /\[coTrang, i\]/.test(tr) && /key=\{i\}/.test(tr));
  k('S2 CSS: trang ảnh / video sát mép, khung video 16:9 theo chiều ngang màn, nền tối, chỉ dùng màu có sẵn', /\.mk-trang-phu\s*\{[^}]*padding:\s*0/.test(css) && /\.mk-phu-video\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*9/.test(css) && !/(mk-trang-phu|mk-phu-)[^{]*\{[^}]*#[0-9a-fA-F]{3,8}\b/.test(css));
  const tvn = doc(path.join(MAY_CHU, 'utils', 'manKhach.js')), tinh = doc(path.join(MAY_CHU, 'utils', 'danhSachPhat.js'));
  k('S3 máy chủ: danhSachPhat.js tồn tại, dùng lại linkYoutube của thongTinMon.js (một quy tắc — một hàm), không chép danh sách tên miền; manKhach.js gọi nó',
    tinh.length > 0 && /require\('\.\/thongTinMon'\)/.test(tinh) && !/youtube\.com['"]/.test(tinh) && /require\('\.\/danhSachPhat'\)/.test(tvn));
  k('S4 máy chủ: trần trang loại cũ vẫn là 12 (hằng số TOI_DA_TRANG) và có hằng số riêng cho mục phát; luật cũ "ảnh BẬT bị chặn vì chưa có chỗ lưu" đã gỡ', /const TOI_DA_TRANG = 12;/.test(tvn) && /TOI_DA_MUC_PHAT/.test(tinh + tvn) && !/Trang ảnh chưa dùng được/.test(tvn));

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
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
