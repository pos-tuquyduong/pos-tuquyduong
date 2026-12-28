#!/usr/bin/env node
/**
 * THỬ AO-MANKHACH-1 — đổi áo MỘT chỗ (bảng "Áo App" trong cài đặt App khách) → màn khách ở quầy tự mặc cùng áo, cùng ngày.
 * BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:   node cong_cu/thu_AOMANKHACH1.js
 * Kho TẠM, đồng hồ giả; đăng bằng CHÍNH hàm của /api/nd; đọc qua HTTP bằng khoá màn khách thật; giao diện dựng từ tệp thật rồi vẽ ra HTML.
 */
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const GOC = path.join(__dirname, '..'), MAY_CHU = path.join(GOC, 'server'), MK = path.join(GOC, 'client', 'src', 'pages', 'ManKhach');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_aomk1_')), FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const fKho = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[fKho] = { id: fKho, filename: fKho, loaded: true, exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_' + crypto.randomBytes(12).toString('hex'); process.env.KH_JWT_SECRET = 'thu_kh_' + crypto.randomBytes(12).toString('hex');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 600) : ''}`); } };
const J = (x) => JSON.stringify(x), bang = (ten, a, b) => k(ten, J(a) === J(b), `${J(a)} ≠ ${J(b)}`), muc = (t) => console.log('\n' + t);
const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' ')); } };
const thuTai = (f) => { try { return require(path.join(MAY_CHU, f)); } catch { return {}; } };
const DateGoc = Date, datGio = (luc) => { const lech = DateGoc.parse(`${luc}+07:00`) - DateGoc.now(); global.Date = class extends DateGoc { constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); } static now() { return DateGoc.now() + lech; } }; };
const cu = [console.log, console.error, console.warn], im = () => { console.log = console.error = console.warn = () => {}; }, noi = () => { [console.log, console.error, console.warn] = cu; };
function dungClient(tep, them = '') {
  const kq = require(path.join(GOC, 'client', 'node_modules', 'esbuild')).buildSync({ stdin: { contents: `export * from ${J(tep)}; ${them}`, resolveDir: path.join(GOC, 'client'), loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
    nodePaths: [path.join(GOC, 'client', 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent' });
  const mo = { exports: {} }; new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require); return mo.exports;
}

async function main() {
  const { aoTheo } = thuTai('ao/aoHomNay.js'), CHEP = path.join(MAY_CHU, 'ao', 'chep');
  const ma = async (gt, ngay) => (await aoTheo(gt, ngay))?.ma ?? null;

  muc('[A] luật áo là mã của App, sinh ra chứ không viết lại');
  await chay('A', async () => {
    const [dau, ...than] = fs.readFileSync(path.join(MAY_CHU, 'ao', 'aoApp.gen.js'), 'utf8').split('\n');
    bang('A1 tệp sinh từ App không bị sửa tay: mã băm khớp dòng đầu', crypto.createHash('sha256').update(than.join('\n')).digest('hex'), /sha256 ([0-9a-f]{64})$/.exec(dau)?.[1]);
    k('A2 mã của App không gọi mạng, không đụng trình duyệt lúc nạp', !/\bfetch\(|\bXMLHttpRequest\b/.test(than.join('')));
  });

  muc('[B] hôm nay mặc áo nào (bảng viết tay)');
  await chay('B', async () => {
    const bangNgay = [['2026-12-29T23:59:59', null], ['2026-12-30T00:00:00', 'duongLich'], ['2027-01-02T23:59:59', 'duongLich'], ['2027-01-03T00:00:00', null], ['2027-01-29', 'ongTao'], ['2027-01-30', 'ongTao'], ['2027-01-31', 'tet'], ['2027-02-15', 'tet'], ['2027-02-17', null],
      ['2027-03-03', null], ['2027-05-07', null], ['2027-05-08', 'ngayMe'], ['2027-05-09', 'ngayMe'], ['2027-05-10', null], ['2027-09-02', 'quocKhanh'], ['2027-09-15', 'trungThu'], ['2027-12-22', 'quanDoi'], ['2027-12-25', 'noel']], ra = [];
    for (const [d] of bangNgay) ra.push([d, await ma({}, d)]);
    bang('B1 đúng áo, đúng ngày đầu và ngày cuối; ngoài dịp thì không áo; ngày sale mặc định tắt', ra, bangNgay);
    const hg = await aoTheo({}, '2026-12-30'), G = 'https://tuquyduong.com/anh/';
    bang('B2 áo Hồ Gươm: hình ngang + dọc + góc + hình bay, chữ, nền sáng', hg, { ma: 'duongLich', trang_chao: true, chuc: 'Chúc Mừng Năm Mới', nho: 'Bình an, khoẻ mạnh', mau: 'do', toi: false, giua: false, cd: 'lap', bang_ron: null,
      anh_nen: G + 'dip/duong_lich_ngang.webp', anh_doc: G + 'dip/duong_lich_mo.webp', anh_goc: G + 'dip/duong_lich_goc.webp', anh_roi: G + 'dip/duong_lich_khac.webp', logo: G + 'logo-bieu-tuong.webp', chu: G + 'logo-chu.webp' });
    const son = await aoTheo({ 'dip.duongLich.hoGuom': false }, '2026-12-30'), tet = await aoTheo({}, '2027-02-05'), tao = await aoTheo({}, '2027-01-29'), qk = await aoTheo({}, '2027-09-02');
    bang('B3 tắt Hồ Gươm → áo đỏ son, chữ giữa, nền tối; Tết như vậy; hình bay theo từng áo', [[son.anh_nen, son.toi, son.giua, son.nho, son.anh_roi], [tet.anh_nen, tet.toi, tet.giua], tao.anh_roi, qk.anh_roi],
      [[G + 'tet/man_mo_b_ngang.webp', true, true, '', G + 'tet/canh.webp'], [G + 'tet/man_mo_b_ngang.webp', true, true], G + 'dip/ong_tao_nha.webp', G + 'dip/le_304_khac.webp']);
    bang('B4 chủ quán tắt / mặc ngay / đổi ngày / bật sale (điền số ngày)', [await ma({ 'hien.dip.duongLich': false }, '2026-12-30'), await ma({ 'dip.macNgay': 'noel' }, '2026-12-28'), await ma({ 'dip.tet.batNgay': true }, '2026-12-28'),
      await ma({ 'dip.duongLich.dat': [{ tu: '2026-12-28', den: '2026-12-31', lap: '1' }] }, '2026-12-28'), await ma({ 'dip.duongLich.dat': [{ tu: '2026-12-28', den: '2026-12-31', lap: '1' }] }, '2027-01-01'), (await aoTheo({ 'hien.dip.sale': true }, '2027-03-03')).chuc],
    [null, 'noel', 'tet', 'duongLich', null, 'Ngày sale 3.3']);
    const kho = '/api/nd/anh/' + 'a'.repeat(64), rieng = { ten: 'Khai trương', tu: '2027-01-10', den: '2027-01-12', lap: '1', che: 'lich', chuc: 'Mừng khai trương', nho: 'Mời ghé quán', mau: 'cam', nen: 'toi', anhMo: kho, anhKhach: kho, anhGoc: '', anhRoi: '', cd: 'dung', bangRon: 'do', anhThe: '', xen: 'ngan' };
    const r = await aoTheo({ 'dip.ds': [rieng] }, '2027-01-11');
    bang('B5 áo chủ quán tự làm: ảnh ở kho ảnh máy chủ này, băng rôn, nền tối, đứng yên', [r.chuc, r.nho, r.mau, r.toi, r.cd, r.bang_ron, r.giua, r.anh_nen, r.anh_goc, await ma({ 'dip.ds': [rieng] }, '2027-01-13')], ['Mừng khai trương', 'Mời ghé quán', 'cam', true, '', { kieu: 'do', anh: G + 'dip/bang_ron_do.webp', duoi: 'Đông Y Dưỡng Thể' }, false, kho, '', null]);
    bang('B6 áo tự làm chưa có hình màn khách: dùng hình máy tính; chưa có cả hai: để trống cho màn vẽ hình dọc', [(await aoTheo({ 'dip.ds': [{ ...rieng, anhKhach: '' }] }, '2027-01-11')).anh_nen, (await aoTheo({ 'dip.ds': [{ ...rieng, anhKhach: '', anhNgang: kho }] }, '2027-01-11')).anh_nen], ['', kho]);
    const la = ['https://la.example/x.png', 'javascript:alert(1)', '//la.example/x.webp', '/anh/../api/x.webp', '/api/nd/anh/zz', '/anh/a.webp") , url("x'], xau = [];
    for (const u of la) xau.push((await aoTheo({ 'dip.duongLich.anhGoc': u }, '2026-12-30')).anh_goc);
    bang('B7 địa chỉ ảnh lạ không bao giờ ra màn: về hình mặc định', xau, la.map(() => G + 'dip/duong_lich_goc.webp'));
    const dat = (o) => [{ tu: '', den: '', lap: '', truoc: '', uu: '', mau: '', nen: '', cd: '', bangRon: '', hinh: '', ...o }], hinh = (o) => ({ ten: 'M', nen: 'toi', anhMo: '', anhNgang: '', anhLon: '', anhKhach: '', anhGoc: '', anhThe: '', anhNha: '', anhKhac: '', ...o }), k2 = '/api/nd/anh/' + 'b'.repeat(64);
    const mau = async (h) => aoTheo({ 'dip.noel.mauThem': [hinh(h)], 'dip.noel.dat': dat({ hinh: '1' }) }, '2027-12-24'), du = await mau({ anhMo: kho, anhNgang: kho, anhKhach: k2, anhGoc: k2 }), rong = await mau({}), chiKhach = await mau({ anhKhach: k2 }), chiDoc = await mau({ anhMo: kho });
    bang('B8 mẫu hình chủ quán thêm: đủ hình thì mặc; còn trống (App chưa mặc) thì màn khách cũng giữ mẫu gốc; chỉ có hình dọc thì dùng hình dọc', [[du.anh_nen, du.anh_doc, du.anh_goc, du.toi], rong.anh_nen, chiKhach.anh_nen, [chiDoc.anh_nen, chiDoc.anh_doc, chiDoc.trang_chao]],
      [[k2, kho, k2, true], G + 'dip/noel_ngang.webp', G + 'dip/noel_ngang.webp', ['', kho, true]]);
    const T = '2027-02-05', tA = await aoTheo({ 'dip.tet.mauA': true }, T), tTat = await aoTheo({ 'hien.dip.tet.manMo': false, 'hien.dip.tet.goc': false, 'hien.dip.tet.roi': false }, T), tDoi = await aoTheo({ 'dip.tet.anhManMo': kho }, T);
    bang('B9 công tắc áo Tết của App: mẫu nền ngà · tắt màn mở, cành mai, cánh rơi · thay hình dọc mà chưa thay hình ngang', [[tA.anh_nen, tA.anh_doc, tA.toi], [tTat.trang_chao, tTat.anh_goc, tTat.cd], [tDoi.anh_nen, tDoi.anh_doc]], [['', G + 'tet/man_mo_a.webp', false], [false, '', ''], ['', kho]]);
    const hong_ = []; for (const g of [{ 'dip.duongLich.chuc': 'x'.repeat(50) }, { 'dip.duongLich.chuc': 5 }, { 'dip.ds': [null] }, { 'dip.ds': 'a' }, { 'hien.dip.duongLich': 'co' }, { 'dip.duongLich.dat': null }, null]) hong_.push((await aoTheo(g, '2026-12-30')).chuc);
    bang('B10 giá trị sai kiểu, chữ quá dài: về mặc định như App, không mất áo, không lỗi', hong_, hong_.map(() => 'Chúc Mừng Năm Mới'));
    bang('B11 sale mặc ngay ngoài ngày: số mẫu 3.3 như App; mặc sớm 2 ngày: số của ngày sale sắp tới', [(await aoTheo({ 'dip.macNgay': 'sale' }, '2026-12-28')).chuc, (await aoTheo({ 'hien.dip.sale': true, 'dip.sale.dat': dat({ truoc: '2' }) }, '2027-04-02')).chuc], ['Ngày sale 3.3', 'Ngày sale 4.4']);
  });

  muc('[C] đăng ở App → màn khách đổi (kho thật, HTTP thật)');
  await chay('C', async () => {
    datGio('2026-12-30T09:00:00'); im();
    const db = require(path.join(MAY_CHU, 'database.js')), nd = require(path.join(MAY_CHU, 'nd', 'duLieu.js')); await db.initDatabase(); await require('./gia_lap/monThu').dungMonThu(db); await db.run('UPDATE pos_products SET price = 25000');
    const nm = (m) => require(path.join(GOC, 'node_modules', m)), app = nm('express')(); app.use(nm('express').json()); app.use('/mk', require(path.join(MAY_CHU, 'routes', 'man-khach.js')));
    const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); }), nv = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv', 'x', 'NV', 'staff', 1)")).lastInsertRowid);
    const chuQ = (await db.queryOne("SELECT username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).username, tk = nm('jsonwebtoken').sign({ userId: nv }, process.env.JWT_SECRET, { expiresIn: '3650d' });
    const goi = async (m, u, b, h = {}) => { im(); try { const r = await fetch(`http://127.0.0.1:${sv.address().port}/mk${u}`, { method: m, headers: { 'Content-Type': 'application/json', ...h }, body: b && J(b) }); return { ma: r.status, b: await r.json() }; } finally { noi(); } };
    const q = await goi('POST', '/quay/mo', {}, { Authorization: 'Bearer ' + tk }), kh = await goi('POST', '/ghep', { ma: q.b.ma, ten: 'Màn' }), khoa = { 'X-Man-Khach-Khoa': kh.b.khoa }, noiDung = async () => (await goi('GET', '/noi-dung', null, khoa));
    const dang = async (o) => { im(); try { const so = await nd.soBanDangChay(); for (const [k_, v] of Object.entries(o)) await nd.luuNhap(chuQ, k_, v, so); return await nd.capNhat(chuQ, so, null); } finally { noi(); } };
    const n0 = await noiDung(); bang('C1 chưa ai đăng gì: áo mặc định đúng ngày 30/12', [n0.ma, n0.b.ao?.ma, n0.b.menu.length > 0], [200, 'duongLich', true]);
    await dang({ 'dip.duongLich.chuc': 'Năm mới bình an' }); const n1 = (await noiDung()).b.ao; await dang({ 'hien.dip.duongLich': false }); const n2 = (await noiDung()).b;
    im(); await nd.quayLai(chuQ, 1, await nd.soBanDangChay(), null); noi(); const n3 = (await noiDung()).b.ao; bang('C2 đăng chữ mới · tắt áo · quay lại bản trước: lần hỏi kế là theo ngay, không cần chạm quầy', [n1?.chuc, n2.ao, n3?.chuc], ['Năm mới bình an', null, 'Năm mới bình an']);
    im(); const so0 = await nd.soBanDangChay(); await nd.luuNhap(chuQ, 'dip.duongLich.chuc', 'Đăng theo giờ hẹn', so0); const hen = await nd.capNhat(chuQ, so0, null, '2026-12-30T10:00:00'); noi();
    const truoc = (await noiDung()).b.ao?.chuc; datGio('2026-12-30T10:01:00'); im(); await require(path.join(MAY_CHU, 'nd', 'hen.js')).chayNhip(); noi(); bang('C3 hẹn giờ đăng: trước giờ còn chữ cũ, tới giờ thì đổi', [!hen.loi, truoc, (await noiDung()).b.ao?.chuc], [true, 'Năm mới bình an', 'Đăng theo giờ hẹn']);
    datGio('2027-01-03T00:00:05'); bang('C4 qua ngày cuối: tự cởi áo lúc 0 giờ', (await noiDung()).b.ao, null); datGio('2026-12-31T09:00:00');
    let doc = 0; const goc = nd.banDangChay; nd.banDangChay = (...a) => { doc++; return goc(...a); };
    for (let i = 0; i < 5; i++) await noiDung(); const nhe = doc; nd.banDangChay = () => { throw new Error('kho hỏng'); }; await dang({ 'dip.duongLich.nho': 'x' }).catch(() => {}); nd.soBanDangChay = async () => { throw new Error('kho hỏng'); };
    const h = await noiDung(); bang('C5 năm lần hỏi mà bản không đổi: không đọc lại bản nội dung nặng; đọc áo hỏng: không áo, mọi thứ khác y nguyên', [nhe, h.ma, h.b.ao, J({ ...h.b, ao: 0 }) === J({ ...n0.b, ao: 0 })], [0, 200, null, true]);
    k('C6 lúc thu / hỏi trạng thái: câu trả lời không dính gì tới áo', !/anh_nen|duongLich/.test(J((await goi('GET', '/trang-thai', null, khoa)).b))); sv.close();
  });

  muc('[D] giao diện thật vẽ ra HTML');
  await chay('D', async () => {
    const cc = dungClient(path.join(MK, 'chiaTrang.js')), U = dungClient(path.join(MK, 'TrangRanh.jsx'), "export { default as Trang } from './src/pages/ManKhach/TrangRanh.jsx'; export * as Ao from './src/pages/ManKhach/AoDip.jsx'; export { renderToStaticMarkup as ve } from 'react-dom/server'; export { createElement as h } from 'react';");
    const ao = await aoTheo({}, '2026-12-30'), nd_ = { trang: [{ loai: 'menu', giay: 15 }, { loai: 'chu', giay: 8, tieu_de: 'Chào', noi_dung: '' }], menu: [{ ten: 'Trà', gia: 30000, nhom: 'Trà', anh: null }], ten_quan: 'Quán Thử' }, ve = (nd2) => U.ve(U.h(U.Trang, { nd: nd2 }));
    bang('D1 có áo: trang chào đứng ĐẦU vòng, các trang khác giữ thứ tự; không áo: y như trước', [cc.dungDanhSach({ ...nd_, ao }).map((t) => t.loai), cc.dungDanhSach(nd_).map((t) => t.loai), cc.dungDanhSach({ ...nd_, ao: null }).map((t) => t.loai), cc.dungDanhSach({ ...nd_, ao })[0].giay], [['chao', 'menu', 'chu'], ['menu', 'chu'], ['menu', 'chu'], 10]);
    const c = ve({ ...nd_, ao }); k('D2 trang chào có nền ngang, hình dọc cho màn dựng đứng, logo, lời chúc, dòng nhỏ', [ao.anh_nen, `srcSet="${ao.anh_doc}"`, ao.logo, 'Chúc Mừng Năm Mới', 'Bình an, khoẻ mạnh'].every((x) => c.includes(x)), c);
    k('D3 nền sáng: chữ màu của áo; nền tối: chữ vàng', !/mk-chao-toi/.test(c) && /mk-chao-toi/.test(ve({ ...nd_, ao: { ...ao, toi: true } })) && /data-ao="lam"/.test(ve({ ...nd_, ao: { ...ao, mau: 'lam' } })));
    const thucDon = (a) => U.ve(U.h(U.Ao.HinhGoc, { ao: a })); k('D4 trang Thực đơn: có áo thì có hình góc, không áo thì không thêm gì', thucDon(ao).includes(ao.anh_goc) && thucDon(null) === '' && !/mk-goc|data-ao/.test(ve(nd_)));
    const chiGoc = ve({ ...nd_, ao: { ...ao, trang_chao: false } }); k('D4b tắt trang chào: vòng bắt đầu ngay bằng Thực đơn, trang đó có hình góc + màu tiêu đề của áo', /mk-trang-menu" data-ao="do"/.test(chiGoc) && chiGoc.includes(ao.anh_goc) && !/mk-chao/.test(chiGoc), chiGoc);
    const BR = { kieu: 'do', anh: 'https://tuquyduong.com/anh/dip/bang_ron_do.webp', duoi: 'Đông Y Dưỡng Thể' }, br = ve({ ...nd_, ao: { ...ao, bang_ron: BR, chuc: 'Mừng khai trương' } }), dai = ve({ ...nd_, ao: { ...ao, bang_ron: BR, chuc: 'Mừng khai trương quán trà thảo mộc' } });
    k('D5 băng rôn: chữ nằm trên lụa, dưới là khẩu hiệu; chữ quá 28 ký tự thì về chữ thường', /mk-bang/.test(br) && />Mừng khai trương<\/textPath>/.test(br) && br.includes('Đông Y Dưỡng Thể') && !br.includes('Bình an') && !/mk-bang/.test(dai) && dai.includes('Mừng khai trương quán'), br);
    bang('D5b cỡ chữ trên băng co theo bề rộng ĐO được, không bao giờ rộng quá lòng băng (490 / 460)', [[8, 'do'], [9.3, 'do'], [12, 'do'], [16, 'vang']].map(([r1, kieu]) => { const c1 = U.Ao.coChuBang('x', kieu, r1); return [c1, c1 * r1 <= (kieu === 'do' ? 490 : 460)]; }), [[60, true], [52, true], [40, true], [28, true]]);
    k('D5c áo chưa có hình ngang: hình dọc ở giữa + hai bên mờ, chữ giữa', /mk-chao-chidoc/.test(ve({ ...nd_, ao: { ...ao, anh_nen: '' } })) && /mk-chao-mo"/.test(ve({ ...nd_, ao: { ...ao, anh_nen: '' } })) && /mk-chao-giuahinh"/.test(ve({ ...nd_, ao: { ...ao, anh_nen: '' } })) && /mk-chao-giua/.test(ve({ ...nd_, ao: { ...ao, anh_nen: '' } })) && !/mk-chao-giua|chidoc/.test(c) && /mk-chao-giua/.test(ve({ ...nd_, ao: { ...ao, giua: true } })));
    k('D6 kiểu bay: có hình thì bay, "đứng yên" thì không; tuyết không cần hình', /mk-bay-lap/.test(c) && !/mk-bay/.test(ve({ ...nd_, ao: { ...ao, cd: '' } })) && /mk-bay-tuyet/.test(ve({ ...nd_, ao: { ...ao, cd: 'tuyet', anh_roi: '' } })) && !/mk-bay/.test(ve({ ...nd_, ao: { ...ao, anh_roi: '' } })));
    const css = fs.readFileSync(path.join(MK, 'aoDip.css'), 'utf8'), dip = fs.readFileSync(path.join(MK, 'AoDip.jsx'), 'utf8');
    k('D8 tệp kiểu được nạp; đủ bảy màu; giảm chuyển động thì ẩn hình bay; cỡ tuyết / khói không bị luật màn dựng đứng đè; ảnh hỏng thì bỏ ảnh và đổi màu chữ', /import '\.\/aoDip\.css'/.test(fs.readFileSync(path.join(MK, 'index.jsx'), 'utf8')) && ['hong', 'xanh', 'lam', 'cam', 'tim', 'dong'].every((m) => css.includes(`[data-ao=${m}]`))
      && /prefers-reduced-motion: reduce\) \{ \.mk-bay \{ display: none/.test(css) && !/orientation: portrait[\s\S]*\.mk-bay i \{/.test(css) && /onError=\{\(\) => \{ setLoi\(true\); hong\?\.\(\); \}\}/.test(dip) && /ao\.toi && !nenHong/.test(dip) && /hong=\{\(\) => setNenHong\(true\)\}/.test(dip));
    const man = fs.readFileSync(path.join(MK, 'ManChay.jsx'), 'utf8'), cd = fs.readFileSync(path.join(GOC, 'client', 'src', 'pages', 'CaiDat', 'ManKhach.jsx'), 'utf8');
    k('D7 áo chỉ đi vào trang lúc rảnh; Cài đặt chỉ đường sang App, không có ô chọn áo', !/\bao\b/.test(man.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '').replace(/bao/g, '')) && /Áo dịp lễ: đổi ở App khách hàng/.test(cd) && !/man_khach_ao/.test(cd));
  });
  console.log(`\nAO-MANKHACH-1: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noi(); console.error(e); process.exit(1); });
