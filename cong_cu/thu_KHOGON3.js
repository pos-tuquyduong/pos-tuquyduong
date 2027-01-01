#!/usr/bin/env node
/**
 * KHO-GON-3 — màn Kho một trang bốn nhóm (chủ quán duyệt 01.01.2027: K1 danh sách · K2 tên và nhóm · K3 gộp Tồn kho + Nguyên liệu), mỗi mục một màn, một mũi tên lùi đúng một bước.
 *   node cong_cu/thu_KHOGON3.js [--goc <kho>]
 * BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Máy chủ: database.js thật trên kho TẠM (ketNoiKho giả, P8), route Kho thật. Giao diện: dựng mã thật bằng esbuild, không trình duyệt.
 */
const fs = require('fs'), os = require('os'), path = require('path');
const NHA = path.join(__dirname, '..'), iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : NHA), SRC = path.join(GOC, 'client', 'src'), MAY = path.join(GOC, 'server');
const TAM = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_kg3_')), KHO = path.join(TAM, 'kho.db');
const kn = require.resolve(path.join(MAY, 'ketNoiKho.js'));
require.cache[kn] = { id: kn, filename: kn, loaded: true, exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + KHO } }), diaChiSX: () => '', FILE_THU: KHO } };
process.env.JWT_SECRET = 'thu_kg3_' + process.pid + Date.now(); process.env.KH_JWT_SECRET = process.env.JWT_SECRET + 'k';
let dat = 0, hong = 0;
const ra = console.log.bind(console), loi = [];
console.log = console.warn = () => {}; console.error = (...a) => loi.push(a.join(' '));
const js = JSON.stringify;
const k = (ten, ok, ct = '') => { if (ok) { dat++; ra('  ✓ ' + ten); } else { hong++; ra('  ✗ ' + ten + (ct === '' ? '' : '  — ' + String(typeof ct === 'string' ? ct : js(ct)).slice(0, 320))); } };
const muc = async (ten, f) => { ra('\n' + ten); try { await f(); } catch (e) { k(`${ten}: mục chạy hết`, false, String(e.message).replace(/\n/g, ' | ')); } };
const doc = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');
/** Dựng mã client bằng esbuild; vo = { đuôi đường dẫn: mã thay }. */
async function nap(ma, vo = {}) {
  const esbuild = require(path.join(NHA, 'client', 'node_modules', 'esbuild'));
  const ra2 = path.join(TAM, `m${Math.random().toString(36).slice(2)}.cjs`);
  const khop = (p) => Object.keys(vo).find((x) => p === x || (x.startsWith('/') && p.endsWith(x)));
  await esbuild.build({ stdin: { contents: ma, resolveDir: SRC, loader: 'jsx' }, bundle: true, format: 'cjs', platform: 'node', jsx: 'automatic', outfile: ra2, logLevel: 'silent',
    nodePaths: [path.join(NHA, 'client', 'node_modules')], loader: { '.css': 'empty' },
    plugins: [{ name: 'vo', setup(b) { b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'jsx', resolveDir: SRC })); } }] });
  return require(ra2);
}

(async () => {
  let sv;
  await muc('A. Máy chủ: GET /kho/tom-tat', async () => {
    const express = require(path.join(NHA, 'node_modules', 'express')), jwt = require(path.join(NHA, 'node_modules', 'jsonwebtoken'));
    const db = require(path.join(MAY, 'database.js')); await db.initDatabase();
    const { getNow, addDaysToDateString } = require(path.join(MAY, 'utils', 'helpers.js'));
    const app = express(); app.use(express.json()); app.use('/kho', require(path.join(MAY, 'kho', 'duong.js')));
    sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
    const chu = (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' LIMIT 1")).id;
    const them = async (ten, role) => { await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [ten, 'x', ten, role]); return (await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten])).id; };
    const ql = await them('ql_kg3', 'manager'), nv = await them('nv_kg3', 'staff'), la = await them('la_kg3', 'khach_la');
    const goi = async (id, u = '/tom-tat') => { const r = await fetch(`http://127.0.0.1:${sv.address().port}/kho${u}`, { headers: id ? { Authorization: 'Bearer ' + jwt.sign({ userId: id }, process.env.JWT_SECRET) } : {} });
      const tho = await r.text(); return { st: r.status, tho, d: (() => { try { return JSON.parse(tho).data; } catch { return null; } })() }; };
    const ten = (d) => Object.keys(d || {}).sort().join();
    const NV = ['bg', 'kk', 'nh', 'pc', 'ton', 'tp'], QL = ['bkk', 'dm', 'haohut', 'hhcp', 'inphieu', 'khn', 'ncc', 'sp', 'vcd'];
    let r = await goi(null); k('A1 không đăng nhập → 401; vai lạ → 403', r.st === 401 && (await goi(la)).st === 403, r.st);
    r = await goi(nv); k('A2 nhân viên: đúng 6 phần, KHÔNG có phần của quản lý (Hao hụt có số tiền)', ten(r.d) === NV.join() && !/đ"|7 ngày/.test(r.tho), r.tho);
    r = await goi(ql); k('A3 quản lý: 6 phần chung + 9 phần quản lý', ten(r.d) === [...NV, ...QL].sort().join(), ten(r.d));
    r = await goi(chu); k('A4 chủ quán: như quản lý', ten(r.d) === [...NV, ...QL].sort().join(), ten(r.d));
    k('A5 kho trống: chưa nhận bàn giao tô đỏ; chưa kiểm kê, chưa đặt mức không tô đỏ', js(r.d.bg) === js({ chu: 'Chưa nhận', xau: true }) && r.d.kk === 'Chưa chốt' && r.d.haohut === 'Chưa kiểm kê' && r.d.dm === 'Chưa đặt' && r.d.nh === '' && r.d.tp === 'Hết' && r.d.bkk === 'Đang tắt' && r.d.inphieu === 'A5' && r.d.hhcp === '3%', r.d);

    const luc = getNow(), nay = luc.slice(0, 10);
    const nl = async (t, toi, dung = 1, kiem = 0) => Number((await db.run("INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, ton_toi_thieu, dang_dung, kiem_hang_ngay, tao_luc) VALUES (?, ?, 'kg', 'kg', 1, 77777, ?, ?, ?, ?)", [t, t.toLowerCase(), toi, dung, kiem, luc])).lastInsertRowid);
    const a = await nl('Gừng kg3', 2, 1, 1), b = await nl('Sả kg3', null), c = await nl('Cũ kg3', 5, 0), d = await nl('Đủ kg3', 1); void b; void c;
    const phieu = async (loai, so, tt = 'da_duyet', them2 = '') => Number((await db.run(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc${them2 ? ', don_id' : ''}) VALUES (?, ?, ?, 'chu', ?${them2 ? ', ?' : ''})`, [loai, so, tt, luc, ...(them2 ? [them2] : [])])).lastInsertRowid);
    const dong = (p, loai, id, sl) => db.run('INSERT INTO kho_phieu_dong (phieu_id, loai, nguyen_lieu_id, so_luong) VALUES (?, ?, ?, ?)', [p, loai, id, sl]);
    const pn = await phieu('PN', 'PN-kg3-1'); await dong(pn, 'nhap', d, 1);   // d: tồn 1 = đúng ngưỡng 1 → không tính sắp hết
    const d1 = await phieu('DH', 'DH-kg3-1'); await dong(d1, 'dat', a, 5);
    const d2 = await phieu('DH', 'DH-kg3-2'); await dong(d2, 'dat', a, 1); const p2 = await phieu('PN', 'PN-kg3-2', 'da_duyet', d2); await dong(p2, 'nhap', a, 1);   // nhận đủ → không còn đang về; a: tồn 1 < 2
    const d3 = await phieu('DH', 'DH-kg3-3', 'cho_duyet'); await dong(d3, 'dat', a, 9);   // chờ duyệt → chưa phải đang về
    r = await goi(nv);
    k('A6 sắp hết: đếm thứ dưới ngưỡng; đúng ngưỡng, không đặt ngưỡng, ngừng dùng KHÔNG đếm', js(r.d.ton) === js({ chu: '1 thứ sắp hết', xau: true }), r.d.ton);
    k('A7 đơn đang về: chỉ đơn đã duyệt còn thiếu hàng', r.d.nh === '1 đơn đang về', r.d.nh);
    const gy = JSON.parse((await goi(nv, '/goi-y-nhap')).tho || '{}');
    k('A8 (K5) màn Nhận hàng vẫn nhận danh sách đơn mở như trước: đúng trường, còn lại đúng số', js(gy.don_mo?.map((x) => [Object.keys(x).sort().join(), x.so_phieu, x.con_lai[0].con_lai])) === js([['con_lai,id,nha_cung_cap_id,so_phieu,tao_luc', 'DH-kg3-1', 5]]), gy.don_mo || gy);
    const chot = (che, ngay, gio, anh = []) => db.run('INSERT INTO kho_chot (che_do, ngay, luc, nguoi, anh) VALUES (?, ?, ?, ?, ?)', [che, ngay, `${ngay}T${gio}:00`, 'nv', js(anh)]);
    const qua = addDaysToDateString(nay, -1);
    await chot('bangiao', qua, '08:00'); await chot('kiemke', qua, '21:30');
    r = await goi(chu); k('A9 bàn giao / kiểm kê hôm QUA không tính cho hôm nay', r.d.bg.xau === true && r.d.kk === 'Chưa chốt', r.d);
    await chot('bangiao', nay, '08:05'); await chot('kiemke', nay, '21:10', [{ nguyen_lieu_id: a, lech: -2, da_dung: 10, gia: 50000 }]);
    await chot('kiemke', addDaysToDateString(nay, -6), '21:00', [{ nguyen_lieu_id: a, lech: -1, da_dung: 10, gia: 30000 }]);
    await chot('kiemke', addDaysToDateString(nay, -7), '21:00', [{ nguyen_lieu_id: a, lech: -9, da_dung: 10, gia: 90000 }]);
    r = await goi(chu);
    k('A10 hôm nay đã nhận / đã chốt: nói giờ', r.d.bg === 'Đã nhận 08:05' && r.d.kk === 'Đã chốt 21:10', r.d);
    k('A11 hao hụt 7 ngày = 2×50.000 + 1×30.000 = 130.000đ (ngày thứ 7 tính, thứ 8 không)', r.d.haohut === '7 ngày: 130.000đ', r.d.haohut);
    k('A12 nhân viên vẫn không nhận số tiền nào, kể cả giá nhập', !/130|77777|77\.777|đ"/.test((await goi(nv)).tho));
    const dat2 = (key, v) => db.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, v, luc]);
    await dat2('ban_khong_kiem_kho', '1'); await dat2('in_phieu_dh_kho', 'a4'); await dat2('kho_so_ca', '2'); await dat2('kho_hao_hut_mac_dinh', '2.5');
    r = await goi(chu);
    k('A13 bán không kiểm kho đang bật → tô đỏ; khổ giấy, số ca, % theo cài đặt', js(r.d.bkk) === js({ chu: 'Đang bật', xau: true }) && r.d.inphieu === 'A5 · A4' && / · 2 ca$/.test(r.d.vcd) && r.d.hhcp === '2,5%' && r.d.khn === '1 thứ', r.d);
    await db.run('ALTER TABLE kho_dinh_muc RENAME TO kho_dinh_muc_x'); loi.length = 0;
    r = await goi(chu);
    k('A14 một bảng hỏng: chỉ thiếu phần của bảng đó, còn lại vẫn trả, có ghi log', r.st === 200 && !('pc' in r.d) && !('dm' in r.d) && r.d.kk === 'Đã chốt 21:10' && r.d.bkk.xau === true && loi.some((x) => /Tóm tắt Kho/.test(x)), r.d);
    await db.run('ALTER TABLE kho_dinh_muc_x RENAME TO kho_dinh_muc');
  });
  sv?.close();

  const TATCA = { coQuyenKho: () => true, quanLy: true };
  await muc('B. Bản đồ màn Kho (mucKho.js)', async () => {
    const M = await nap(`export * from ${js(path.join(SRC, 'pages', 'Kho', 'mucKho.js'))}; export { timTrong, nutDuyNhat, duongMoiCuaThe } from ${js(path.join(SRC, 'pages', 'QuanLy', 'menu.js'))};`);
    const ten = (q) => M.luoiKho(q).map((g) => [g.ten, g.nut.map((n) => n.ten)]);
    const DU = [['Làm hằng ngày', ['Nhận bàn giao', 'Pha chế', 'Nhận hàng', 'Phát sinh', 'Đặt hàng', 'Kiểm kê cuối ngày']], ['Xem kho', ['Nguyên liệu', 'Thành phẩm', 'Phiếu kho', 'Hao hụt']],
      ['Món bán', ['Món & công thức', 'Giá bán', 'Mức cần giữ']], ['Cài đặt kho', ['Nhà cung cấp', 'Việc cố định', 'Hao hụt cho phép', 'Kiểm hằng ngày', 'In phiếu kho', 'Bán không kiểm kho']]];
    k('B1 chủ quán: bốn nhóm, 19 mục đúng tên và thứ tự bản duyệt', js(ten(() => true)) === js(DU), ten(() => true));
    const nvq = M.quyenTrongKho(false, () => true);
    k('B2 nhân viên (kể cả được trao mọi quyền lẻ): hai nhóm đầu, không có Hao hụt', js(ten(nvq)) === js([DU[0], ['Xem kho', ['Nguyên liệu', 'Thành phẩm', 'Phiếu kho']]]), ten(nvq));
    const qlq = ten(M.quyenTrongKho(true, () => false)).flatMap((g) => g[1]);
    k('B3 quản lý không có quyền lẻ: mất đúng Giá bán và In phiếu kho', qlq.length === 17 && !qlq.includes('Giá bán') && !qlq.includes('In phiếu kho'), qlq);
    const mo = (s, q = TATCA) => { const u = new URLSearchParams(s); const x = M.docMan((y) => u.get(y), q); return [x.ten, x.cha?.duong ?? null]; };
    const NV = { coQuyenKho: nvq, quanLy: false };
    k('B4 /kho → trang Kho, không có lớp cha', js(mo('')) === js(['Kho', null]));
    k('B5 mọi mục: tiêu đề = tên mục, mũi tên về trang Kho', M.luoiKho(() => true).flatMap((g) => g.nut).every((n) => js(mo(n.to.split('?')[1])) === js([n.ten, '/kho'])));
    k('B6 dấu trang cũ: nl → Nguyên liệu · caidat, mã lạ, tên hàm có sẵn của JS → trang Kho', mo('muc=nl')[0] === 'Nguyên liệu' && ['caidat', 'khonghe', 'constructor', '__proto__', 'toString'].every((m) => mo('muc=' + m)[0] === 'Kho'));
    k('B7 dấu trang mã cũ còn lại mở đúng mục', js(['pc', 'ton', 'nh', 'ps', 'dh', 'phieu', 'sp', 'nhomgia', 'ncc', 'dm', 'haohut', 'kk', 'bg'].map((m) => mo('muc=' + m)[0])) === js(['Pha chế', 'Nguyên liệu', 'Nhận hàng', 'Phát sinh', 'Đặt hàng', 'Phiếu kho', 'Món & công thức', 'Giá bán', 'Nhà cung cấp', 'Mức cần giữ', 'Hao hụt', 'Kiểm kê cuối ngày', 'Nhận bàn giao']));
    k('B8 thẻ nguyên liệu › Xuất: lùi về thẻ, rồi về danh sách', js(mo('muc=ton&the=4&ten=C%E1%BA%A7n&man=xuat')) === js(['Xuất / hao hụt', '/kho?muc=ton&the=4&ten=C%E1%BA%A7n']) && js(mo('muc=ton&the=4&ten=C%E1%BA%A7n')) === js(['Cần', '/kho?muc=ton']));
    k('B9 thẻ mở không qua mục nào (từ mục Việc, ô tìm): lùi về trang Kho; thiếu tên vẫn mở', js(mo('the=4')) === js(['Nguyên liệu', '/kho']));
    k('B10 phiếu: lùi về mục đang đứng (Phiếu kho, Pha chế)', js(mo('muc=phieu&phieu=9')) === js(['Phiếu', '/kho?muc=phieu']) && mo('muc=pc&phieu=9')[1] === '/kho?muc=pc');
    k('B11 món: sửa / thêm; màn con của Nguyên liệu: nhóm, sửa cả loạt', js(mo('muc=sp&mon=3')) === js(['Sửa món', '/kho?muc=sp']) && mo('muc=sp&mon=moi')[0] === 'Thêm món' && js(mo('muc=ton&man=loat')) === js(['Sửa cả loạt', '/kho?muc=ton']) && mo('muc=ton&man=nhom')[0] === 'Nhóm nguyên liệu');
    k('B12 tham số sai: số âm, chữ, màn con của mục khác, tên hàm có sẵn → bỏ qua, không vỡ', mo('muc=ton&the=-1')[0] === 'Nguyên liệu' && mo('muc=ton&the=abc')[0] === 'Nguyên liệu' && mo('muc=pc&mon=3')[0] === 'Pha chế' && mo('muc=pc&man=loat')[0] === 'Pha chế' && mo('muc=ton&the=4&man=toString')[1] === '/kho?muc=ton' && mo('muc=ton&man=constructor')[0] === 'Nguyên liệu');
    k('B13 nhân viên gõ thẳng đường của quản lý → trang Kho; không mở được thêm nguyên liệu, sửa cả loạt', ['sp', 'nhomgia', 'dm', 'ncc', 'vcd', 'hhcp', 'khn', 'inphieu', 'bkk', 'haohut'].every((m) => mo('muc=' + m, NV)[0] === 'Kho') && mo('muc=sp&mon=3', NV)[0] === 'Kho'
      && mo('muc=ton&the=moi', NV)[0] === 'Nguyên liệu' && mo('muc=ton&man=loat', NV)[0] === 'Nguyên liệu' && mo('muc=ton&the=moi')[0] === 'Thêm nguyên liệu');
    const tim = (q, quyen = () => true) => M.timTrong(M.luoiKho(quyen), q).flatMap((g) => g.nut.map((n) => n.ten));
    k('B14 tìm không dấu ra đúng mục; nhân viên không tìm ra mục của quản lý', tim('nhan hang').includes('Nhận hàng') && tim('TỒN KHO').includes('Nguyên liệu') && tim('dinh muc').join() === 'Mức cần giữ' && !tim('hao hut', nvq).length, [tim('dinh muc'), tim('hao hut', nvq)]);
    k('B15 dấu trang cũ của Cài đặt: in phiếu, giá bán', M.duongMoiCuaThe('inPhieu') === '/kho?muc=inphieu' && M.duongMoiCuaThe('products') === '/kho?muc=nhomgia');
  });

  await muc('C. Mũi tên lùi (NutLui.jsx)', async () => {
    // Trình duyệt giả: lịch sử thật (đẩy / thế chỗ / lùi) + hook chạy sau mỗi lần đổi màn như Layout
    const V = await nap(`export { useGhiDuongTruoc, useLui } from ${js(path.join(SRC, 'components', 'NutLui.jsx'))};`, {
      react: 'export const useRef = (x) => (globalThis.__o ??= { current: x }); export const useEffect = (f) => f();',
      'lucide-react': 'export const ArrowLeft = () => null;', 'react-router-dom': `export const useLocation = () => { const [pathname, s] = globalThis.__ls.ds[globalThis.__ls.i].split('?'); return { pathname, search: s ? '?' + s : '' }; };
        export const useNavigate = () => (d, o = {}) => { const L = globalThis.__ls; if (typeof d === 'number') { L.i = Math.max(0, L.i + d); } else if (o.replace) L.ds[L.i] = d; else { L.ds = L.ds.slice(0, L.i + 1); L.ds.push(d); L.i++; } globalThis.__xong(); };`,
      '/utils/chuaLuu': 'export const diHoacHoi = (f) => f();' });
    const mo = (...ds) => { globalThis.__o = undefined; globalThis.__ls = { ds: [ds[0]], i: 0 }; globalThis.window = { history: { get state() { return { idx: globalThis.__ls.i }; } } };
      globalThis.__xong = () => V.useGhiDuongTruoc(); V.useGhiDuongTruoc(); for (const d of ds.slice(1)) { globalThis.__ls.ds.push(d); globalThis.__ls.i++; V.useGhiDuongTruoc(); } };
    const day = () => globalThis.__ls.ds[globalThis.__ls.i];
    const lui = (den, ve = true) => { V.useLui(den, ve)(); return day(); };
    mo('/', '/kho', '/kho?muc=ton', '/kho?muc=ton&the=4', '/kho?muc=ton&the=4&man=xuat');
    k('C1 đi sâu bốn lớp rồi lùi: đúng từng lớp một, về tới màn trước Kho', js([lui('/kho?muc=ton&the=4'), lui('/kho?muc=ton'), lui('/kho'), lui('/')]) === js(['/kho?muc=ton&the=4', '/kho?muc=ton', '/kho', '/']));
    mo('/', '/viec?tab=hom-nay', '/kho?muc=kk');
    k('C2 mở từ mục Việc → lùi về mục Việc', lui('/kho') === '/viec?tab=hom-nay');
    mo('/kho?muc=ton&the=4');
    k('C3 mở thẳng bằng đường dẫn: lùi dần ra ngoài, KHÔNG quay ngược lại màn vừa rời', js([lui('/kho?muc=ton'), lui('/kho'), lui('/')]) === js(['/kho?muc=ton', '/kho', '/']));
    mo('/', '/kho', '/kho?muc=phieu', '/kho?muc=phieu&phieu=5'); globalThis.__o = undefined; V.useGhiDuongTruoc();   // tải lại trang: hook mất trí nhớ, lịch sử trình duyệt còn
    k('C4 tải lại trang giữa chừng: vẫn lùi đúng từng bước', js([lui('/kho?muc=phieu'), lui('/kho'), lui('/')]) === js(['/kho?muc=phieu', '/kho', '/']));
    mo('/', '/orders', '/settings?the=flash');
    k('C5 (K5) màn có đích cố định (không veTruoc): màn trước không phải đích → đi thẳng tới đích', lui('/quan-ly', false) === '/quan-ly');
    mo('/', '/quan-ly', '/settings?the=flash');
    k('C6 (K5) màn trước đúng là đích → lùi một bước, không thêm lịch sử', lui('/quan-ly', false) === '/quan-ly' && globalThis.__ls.i === 1);
    mo('/', '/orders', '/settings?the=flash'); globalThis.__o = undefined; V.useGhiDuongTruoc();
    k('C7 (K5) tải lại trang ở màn có đích cố định → vẫn đi tới đích, không lùi bừa', lui('/quan-ly', false) === '/quan-ly');
    delete globalThis.window;
  });

  await muc('D. Trang Kho vẽ thật', async () => {
    const hook = "let o = [], i = 0; export const batDau = () => { i = 0; }; export const xoa = () => { o = []; i = 0; };"
      + " export const useState = (x) => { const c = i++; if (!(c in o)) o[c] = x; return [o[c], (v) => { o[c] = typeof v === 'function' ? v(o[c]) : v; }]; };"
      + " export const useEffect = (f, d) => { const c = i++; if (!o[c] || JSON.stringify(o[c]) !== JSON.stringify(d)) { o[c] = d; f(); } };";
    const tep = path.join(SRC, 'pages', 'Kho', 'TrangKho.jsx');
    const V = await nap(`import * as h from 'hook'; import { renderToStaticMarkup as v } from 'react-dom/server'; import { MemoryRouter } from 'react-router-dom'; import T from ${js(tep)}; import { quyenTrongKho } from ${js(path.join(SRC, 'pages', 'Kho', 'mucKho.js'))};
      const mot = (p) => { h.batDau(); return v(<MemoryRouter><T {...p} /></MemoryRouter>); };
      export const ve = async (p, tra, go) => { h.xoa(); globalThis.__goi = []; globalThis.__tra = tra; p = { hien: true, soChoDuyet: 0, nhoCho() {}, coQuyenKho: quyenTrongKho(p.quanLy !== false, () => true), ...p }; const ds = [mot(p)]; await new Promise((r) => setTimeout(r, 5)); ds.push(mot(p));
        if (go) { globalThis.__go(go); ds.push(mot(p)); await new Promise((r) => setTimeout(r, 5)); ds.push(mot(p)); } return ds; };`, {
      hook, '/utils/api': 'export const api = { get: async (u) => { globalThis.__goi.push(u); return globalThis.__tra(u); } };', '/components/NutLui': 'export default () => null;', '/CaiDat/BanKhongKiemKho': 'export const DaiBanKhongKiem = () => <i>DAI</i>;',
      '/components/TieuDeMan': 'export default ({ ten }) => <h1>{ten}</h1>;',
      [tep]: fs.readFileSync(tep, 'utf8').replace("from 'react'", "from 'hook'").replace(/from '\.\/(mucKho|chung)'/g, (_, t) => `from ${js(path.join(SRC, 'pages', 'Kho', t + '.js'))}`).replace(/from '\.\.\/QuanLy\/(menu|NhomMuc)'/g, (_, t) => `from ${js(path.join(SRC, 'pages', 'QuanLy', t))}`)
        .replace('onChange={(e) => setChuoi(e.target.value)}', 'onChange={(globalThis.__go = (x) => setChuoi(x)) && (() => {})}') });
    const NL = [{ id: 1, ten: 'Cà rốt', ton_hien: 5.2, don_vi_hien: 'kg', dang_dung: 1 }, { id: 2, ten: 'Cà phê hạt', ton_hien: 0.3, don_vi_hien: 'kg', dang_dung: 1, duoi_toi_thieu: true }, { id: 3, ten: 'Gừng', ton_hien: 1, don_vi_hien: 'kg', dang_dung: 1 }];
    const tra = (u) => (u === '/kho/tom-tat' ? { data: { pc: { chu: '3 món cần làm', xau: true }, nh: '1 đơn đang về', la: 'KHONG_CHO' } } : { nguyen_lieu: NL });
    const so = (s, re) => (s.match(re) || []).length;
    let [a, b] = await V.ve({ soChoDuyet: 2 }, tra);
    k('D1 chưa có trả lời vẫn vẽ đủ 19 mục, mọi biểu tượng có hình thật; gọi đúng một cửa', so(a, /class="ql-nut"/g) === 19 && !/lucide-layout-grid/.test(a) && js(globalThis.__goi) === js(['/kho/tom-tat']), [so(a, /class="ql-nut"/g), globalThis.__goi]);
    k('D2 tình trạng nằm đúng mục; việc đang chờ chữ đỏ', /Pha chế<\/span><span class="ql-tt ql-tt-xau">3 món cần làm/.test(b) && /Nhận hàng<\/span><span class="ql-tt">1 đơn đang về/.test(b) && /Phiếu kho<\/span><span class="ql-tt ql-tt-xau">2 chờ duyệt/.test(b) && /Phát sinh<\/span><span class="ql-tt">Hỏng, đổ, nội bộ/.test(b) && so(b, /class="ql-tt/g) === 4, b.match(/ql-tt[^<]*/g));
    k('D3 hai cột: trái hằng ngày + xem kho, phải món bán + cài đặt', /<div class="ql-luoi kho-nha"><div>(?:(?!Món bán).)*Làm hằng ngày(?:(?!Món bán).)*Xem kho(?:(?!Món bán).)*<\/div><div>(?:(?!Xem kho).)*Món bán.*Cài đặt kho/.test(b));
    [, b] = await V.ve({ quanLy: false }, tra);
    k('D4 nhân viên: 9 mục, một cột, không dòng chờ duyệt', so(b, /class="ql-nut"/g) === 9 && /kho-nha mot-cot/.test(b) && !/chờ duyệt|Hao hụt/.test(b));
    [, b] = await V.ve({}, (u) => { throw new Error('mất mạng ' + u); });
    k('D5 đọc hỏng: vẫn đủ mục, không chữ lỗi', so(b, /class="ql-nut"/g) === 19 && !/mất mạng/.test(b));
    [b] = await V.ve({ hien: false }, tra);
    k('D6 đang ở màn con: trang Kho ẩn và không hỏi máy chủ', /^<div style="display:none">/.test(b) && globalThis.__goi.length === 0, globalThis.__goi);
    let ds = await V.ve({}, tra, 'ca');
    k('D7 gõ tìm: đọc danh sách nguyên liệu một lần, ra cả Cà rốt lẫn Cà phê hạt, bấm là mở thẳng thẻ', js(globalThis.__goi) === js(['/kho/tom-tat', '/kho/ton']) && /href="\/kho\?the=1&amp;ten=C[^"]*"/.test(ds[3]) && /Cà phê hạt<\/span><span class="ql-tt ql-tt-xau">0,3 kg/.test(ds[3]) && !/>Gừng</.test(ds[3]), globalThis.__goi);
    ds = await V.ve({}, tra, 'zzz');
    k('D8 không khớp gì: nói rõ', /Không có mục hay nguyên liệu nào khớp/.test(ds[3]) && !/Không có mục hay nguyên liệu/.test(ds[2]));
  });

  await muc('E. Danh sách nguyên liệu, kiểu dáng, dọn tệp cũ', async () => {
    const C = await nap(`export { sapHet, canHan } from ${js(path.join(SRC, 'pages', 'Kho', 'chung.js'))};`);
    k('E1 "sắp hết" ở màn = phép đếm của máy chủ: dưới ngưỡng hoặc âm, và đang dùng', C.sapHet({ dang_dung: 1, duoi_toi_thieu: true }) && C.sapHet({ dang_dung: 1, am: true }) && !C.sapHet({ dang_dung: 0, duoi_toi_thieu: true }) && !C.sapHet({ dang_dung: 1 }));
    k('E2 cờ hạn: quá hạn nặng hơn sắp hết hạn; lô không cờ / không lô → không', C.canHan([{ han: 'sap_het' }, { han: 'qua_han' }]) === 'qua_han' && C.canHan([{ han: 'sap_het' }]) === 'sap_het' && C.canHan([{ han: null }]) === null && C.canHan(undefined) === null);
    const nl = doc('pages', 'Kho', 'NguyenLieu.jsx'), idx = doc('pages', 'Kho', 'index.jsx'), css = doc('pages', 'Kho', 'kho.css');
    k('E3 nút sửa chỉ cho chủ / quản lý; nhân viên không tải dữ liệu để sửa', /quanLy \? api\.get\('\/kho\/nguyen-lieu'\) : DL_TRONG/.test(nl) && /\{quanLy && !suaLoat && <button className="btn btn-primary" onClick=\{\(\) => moThe\('moi'\)\}/.test(nl) && /quanLy && !suaLoat && dl\.duoc_sua/.test(nl) && /quanLy && !suaLoat && <button className="btn btn-outline" style/.test(nl));
    k('E4 thứ ngừng dùng xuống cuối danh sách', /Number\(b\.dang_dung\) - Number\(a\.dang_dung\)/.test(nl));
    k('E5 tệp cũ đã bỏ, không ai còn gọi', ['TonKho.jsx', 'CaiDatKho.jsx', 'ThanhLui.jsx'].every((f) => !fs.existsSync(path.join(SRC, 'pages', 'Kho', f))) && !/TonKho|CaiDatKho|ThanhLui/.test(idx));
    k('E6 ô gõ số ở Kiểm kê / Nhận bàn giao không bị kéo cao (khung xếp dọc)', /\.kho-dong \.kho-o-so-luong > \.input \{ flex: none; \}/.test(css));
    k('E7 nút dính đáy nằm trên thanh menu dưới của điện thoại', /@media \(max-width: 768px\) \{ \.kho-chan \{ bottom: var\(--chua-duoi\);/.test(css));
    k('E8 đủ các ô của Cài đặt kho cũ: số ca, việc cố định, ba cấp hao hụt, kiểm hằng ngày', /\/kho\/cai-dat-viec/.test(doc('pages', 'Kho', 'ViecCoDinh.jsx')) && /viec-mau/.test(doc('pages', 'Kho', 'ViecCoDinh.jsx')) && /than\.mac_dinh/.test(doc('pages', 'Kho', 'HaoHutChoPhep.jsx')) && /than\.nhom\.push/.test(doc('pages', 'Kho', 'HaoHutChoPhep.jsx')) && /than\.nguyen_lieu\.push/.test(doc('pages', 'Kho', 'HaoHutChoPhep.jsx')) && /\/kho\/nguong/.test(doc('pages', 'Kho', 'KiemHangNgay.jsx')));
    k('E9 rời màn khi còn ô % hoặc dấu tick chưa lưu → được hỏi', /useChuaLuu\('kho-hao-hut', coDoi\)/.test(doc('pages', 'Kho', 'HaoHutChoPhep.jsx')) && /useChuaLuu\('kho-kiem-hang-ngay'/.test(doc('pages', 'Kho', 'KiemHangNgay.jsx')));
    k('E10 mục Việc: thẻ nằm trên đường dẫn nên lùi từ Kho về đúng thẻ', /const tab = tabDau\(timKiem\.get\('tab'\), quanLy\)/.test(doc('pages', 'Viec', 'index.jsx')) && !/useState\(\(\) => tabDau/.test(doc('pages', 'Viec', 'index.jsx')));
    const ps = doc('pages', 'Kho', 'PhatSinh.jsx'), nh = doc('pages', 'Kho', 'NhanHang.jsx');
    k('E12 màn nhiều bước: cùng mũi tên đầu màn về bước trước, không nút "← Quay lại" thứ hai; đang mở phiếu thì mũi tên đóng phiếu', /datLui\(buoc > 1 \? \(\) => setBuoc\(buoc - 1\) : null\); return \(\) => datLui\(null\)/.test(ps) && /datLui\(cheDo \? \(\) => setCheDo\(null\) : null\); return \(\) => datLui\(null\)/.test(nh)
      && !/← Quay lại/.test(ps + nh) && /const coBuoc = !dangMo && luiBuoc;/.test(idx) && /lui=\{coBuoc\}/.test(idx) && /onClick=\{\(\) => \(lui \? lui\(\) : diHoacHoi\(ve\)\)\}/.test(doc('components', 'NutLui.jsx')));
    const kt = fs.readFileSync(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), 'utf8');
    k('E11 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_KHOGON3\.js', MT_SACH\)/.test(kt));
  });

  ra(`\n${dat} đạt · ${hong} hỏng`);
  fs.rmSync(TAM, { recursive: true, force: true }); process.exit(hong ? 1 : 0);
})();
