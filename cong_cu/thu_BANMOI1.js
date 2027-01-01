#!/usr/bin/env node
/**
 * BAN-MOI-1 — quầy mở liền nhiều ngày tự lên bản mới ở lúc an toàn. node cong_cu/thu_BANMOI1.js [--goc <kho>]
 * BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (máy chủ không nói bản, trang không bao giờ tải lại).
 */
const fs = require('fs'), path = require('path');
const GOC = path.join(__dirname, '..'), i = process.argv.indexOf('--goc');
const GT = path.resolve(i > 0 ? process.argv[i + 1] : GOC), SRC = path.join(GT, 'client', 'src');
let dat = 0, hong = 0;
const k = (ten, ok, ct = '') => { if (ok) { dat++; console.log('  ✓ ' + ten); } else { hong++; console.log('  ✗ ' + ten + (ct === '' ? '' : '  — ' + String(typeof ct === 'string' ? ct : JSON.stringify(ct)).slice(0, 300))); } };
const muc = async (ten, f) => { console.log('\n' + ten); try { await f(); } catch (e) { k(`${ten}: mục chạy hết`, false, String(e.message).replace(/\n/g, ' | ')); } };
const doc = (p) => fs.readFileSync(path.join(GT, p), 'utf8');
const PHUT = 60 * 1000;

(async () => {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const nap = async (noiDung, vo = {}) => {
    const kq = await esbuild.build({ stdin: { contents: noiDung, resolveDir: GOC }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent', define: { 'import.meta.env': '{}' },
      plugins: [{ name: 'vo', setup(b) { b.onResolve({ filter: /.*/ }, (x) => (vo[x.path] ? { path: x.path, namespace: 'vo' } : undefined)); b.onLoad({ filter: /.*/, namespace: 'vo' }, (x) => ({ contents: vo[x.path], loader: 'js' })); } }] });
    const m = { exports: {} }; new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require); return m.exports;
  };
  const js = (p) => JSON.stringify(path.join(SRC, p));
  const kho = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x) }; };
  const trangCu = { querySelectorAll: () => [{ src: 'https://x/assets/index-CU_1-a.js' }] };
  const tl = (ban) => ({ headers: { get: (t) => (t === 'X-Ban' ? ban : null) } });

  await muc('A. Máy chủ nói bản quầy đang phục vụ', async () => {
    const B = require(path.join(GT, 'server', 'utils', 'banQuay.js'));
    const that = B.banDangChay();
    k('A1 đọc đúng tệp mã chính của client/dist', !!that && fs.existsSync(path.join(GT, 'client', 'dist', 'assets', `${that}.js`)) && doc('client/dist/index.html').includes(that), that);
    const goi = (ban) => { const d = {}; let n = 0; B.noiBan(ban)({}, { set: (a, b) => { d[a] = b; } }, () => { n++; }); return [d, n]; };
    k('A2 gắn tiêu đề rồi đi tiếp', JSON.stringify(goi('index-x')) === '[{"X-Ban":"index-x"},1]', goi('index-x'));
    k('A3 không đọc được bản: không gắn gì, vẫn đi tiếp', B.banDangChay('/khong/co') === null && JSON.stringify(goi(null)) === '[{},1]', goi(null));
    const s = doc('server/index.js');
    k('A4 đứng trước mọi route của quầy (cả cửa bị từ chối cũng có tiêu đề)', s.indexOf('noiBan()') > 0 && s.indexOf('noiBan()') < s.indexOf("chonKho)"));
  });

  await muc('B. Trang biết mình cũ', async () => {
    globalThis.document = trangCu; globalThis.sessionStorage = kho();
    const M = () => nap(`export * from ${js('utils/banMoi.js')}`);
    let m = await M();
    k('B1 đọc đúng bản của trang', m.banCuaTrang() === 'index-CU_1-a', m.banCuaTrang());
    m.xetBan(tl('index-CU_1-a'), 0); k('B2 cùng bản: không cũ', !m.coBanMoi(99 * PHUT));
    m.xetBan(tl('index-moi'), 10 * PHUT);
    k('B3 khác bản nhưng mới thấy: chờ đủ một phút', !m.coBanMoi(11 * PHUT - 1) && m.coBanMoi(11 * PHUT));
    m.xetBan(tl('index-moi'), 10.9 * PHUT); k('B4 đếm từ lần thấy ĐẦU, không lùi mốc', m.coBanMoi(11 * PHUT));
    m.xetBan(tl('index-CU_1-a'), 11 * PHUT); k('B5 máy chủ đang đổi bản, lại thấy bản của mình: đếm lại từ đầu', !m.coBanMoi(99 * PHUT));
    m.xetBan(tl(null), 0); m.xetBan({}, 0); m.xetBan(null, 0); k('B6 trả lời không có tiêu đề: bỏ qua', !m.coBanMoi(99 * PHUT));
    globalThis.document = { querySelectorAll: () => [{ src: 'http://localhost/src/main.jsx' }] }; m = await M();
    m.xetBan(tl('index-moi'), 0); k('B7 chạy lúc phát triển (không có tệp dựng): không bao giờ coi là cũ', m.banCuaTrang() === null && !m.coBanMoi(99 * PHUT));
    globalThis.document = trangCu;
  });

  await muc('C. Lúc nào được tải lại', async () => {
    const m = await nap(`export * from ${js('utils/banMoi.js')}`);
    const nen = { moi: true, ban: false, chuaLuu: false, hop: false, go: false, doiMan: false, nghi: 3 * PHUT, duong: '/orders' };
    const t = (x) => m.nenTai({ ...nen, ...x });
    k('C1 rảnh đủ ba phút: tải', t({}) === true);
    k('C2 chưa đủ ba phút: chưa', t({ nghi: 3 * PHUT - 1 }) === false);
    k('C3 vừa chuyển màn: tải ngay, không cần rảnh', t({ doiMan: true, nghi: 0 }) === true && t({ doiMan: true, nghi: 0, go: true }) === true);
    k('C4 đang gõ dở ở màn này: rảnh bao lâu cũng không', t({ go: true, nghi: 999 * PHUT }) === false);
    k('C4b máy kêu chuông đơn App: không tự tải lúc vắng người (tải xong chưa ai chạm thì chuông câm), chỉ tải lúc có người chuyển màn', t({ chuong: true, nghi: 999 * PHUT }) === false && t({ chuong: true, doiMan: true, nghi: 0 }) === true);
    for (const [ten, x] of [['còn giỏ / đang phục vụ khách', { ban: true }], ['còn thay đổi chưa lưu', { chuaLuu: true }], ['hộp đang mở', { hop: true }], ['trang trạm in vẽ tờ in', { duong: '/tram-in/ve' }], ['chưa có bản mới', { moi: false }]])
      k(`C5 ${ten}: không tải lại, dù rảnh hay vừa chuyển màn`, t(x) === false && t({ ...x, doiMan: true }) === false);
    k('C6 màn Trạm in (không phải trang vẽ) vẫn được', t({ duong: '/tram-in' }) === true);
    let n = 0; const tai = () => { n++; };
    globalThis.sessionStorage = kho();
    k('C7 tải một lần, mười phút sau mới được lần nữa', m.taiBanMoi(100 * PHUT, tai) && !m.taiBanMoi(110 * PHUT - 1, tai) && n === 1 && m.taiBanMoi(110 * PHUT, tai) && n === 2, n);
    globalThis.sessionStorage = { getItem: () => null, setItem: () => { throw new Error('chặn'); } };
    k('C8 máy chặn lưu: không tự tải lại (không nhớ được mốc thì có thể tải mãi)', !m.taiBanMoi(200 * PHUT, tai) && n === 2);
    globalThis.sessionStorage = { getItem: () => null, setItem: () => {} };
    k('C8b máy giả vờ lưu: cũng không', !m.taiBanMoi(200 * PHUT, tai) && n === 2);
    m.datBan('a', true); m.datBan('b', true); m.datBan('a', false); const con = m.dangBan(); m.datBan('b', false);
    k('C9 bận theo từng chỗ: còn một chỗ bận là bận', con === true && m.dangBan() === false);
  });

  await muc('D. Gắn vào quầy thật', async () => {
    const nghe = {}, hen = []; let tai = 0, hop = null, luc = 1000 * PHUT; const gocNow = Date.now; Date.now = () => luc;
    globalThis.__D = { duong: '/orders', o: [], n: 0, hieu: [], chuaLuu: false };
    globalThis.document = { ...trangCu, querySelector: () => hop }; globalThis.sessionStorage = kho(); globalThis.localStorage = kho();
    globalThis.window = { addEventListener: (t, f) => { nghe[t] = f; }, removeEventListener: (t) => { delete nghe[t]; }, location: { get pathname() { return globalThis.__D.duong; }, reload: () => { tai++; } } };
    const goc = [globalThis.setInterval, globalThis.clearInterval]; globalThis.setInterval = (f) => { hen.push(f); return hen.length; }; globalThis.clearInterval = () => {};
    const vo = {
      react: 'const D = globalThis.__D; export const useRef = (d) => { const i = D.n++; D.o[i] ||= { current: d }; return D.o[i]; }; export const useState = (d) => [d, () => {}]; export const useEffect = (f, deps) => { const i = D.n++; const c = D.o[i]; if (!c || !deps || deps.some((x, j) => x !== c[j])) { D.o[i] = deps; D.hieu.push(f); } };',
      'react-router-dom': 'export const useLocation = () => ({ pathname: globalThis.__D.duong, search: "" });', './thayDoiKho.js': 'export const coChuaLuu = () => globalThis.__D.chuaLuu;' };
    try {
      const M = await nap(`export { default as C } from ${js('components/TuCapNhat.jsx')}; export * from ${js('utils/banMoi.js')}; export { datCoGio } from ${js('components/hoQuay.js')}; export { api } from ${js('utils/api.js')};`, vo);
      const D = globalThis.__D, ve = () => { D.n = 0; M.C(); D.hieu.splice(0).forEach((f) => f()); };
      ve();
      let ban = 'index-moi'; globalThis.fetch = async () => new Response('{"success":true}', { status: 200, headers: { 'X-Ban': ban } });
      await M.api.get('/x'); luc += 2 * PHUT; hen[0]();
      k('D1 mọi lời gọi của quầy đều xét bản; chưa rảnh đủ thì chưa tải', M.coBanMoi() && tai === 0, tai);
      nghe.pointerdown(); luc += 2 * PHUT; hen[0](); k('D2 có người chạm máy: đếm rảnh lại từ đầu', tai === 0);
      M.datCoGio(true); luc += 9 * PHUT; hen[0](); k('D3 giỏ còn món: rảnh bao lâu cũng không tải lại', tai === 0); M.datCoGio(false);
      hop = {}; hen[0](); k('D4 hộp đang mở: không', tai === 0); hop = null;
      D.chuaLuu = true; hen[0](); k('D5 còn thay đổi chưa lưu: không', tai === 0); D.chuaLuu = false;
      nghe.input(); luc += 9 * PHUT; hen[0](); k('D6 đã gõ ở màn này: không', tai === 0);
      D.duong = '/khach'; ve(); k('D6b máy kêu chuông: vắng người không tải', tai === 1 && (tai = 0, globalThis.localStorage.setItem('may_o_quan', '1'), globalThis.sessionStorage.removeItem('ban_moi_luc'), luc += 9 * PHUT, hen[0](), tai === 0), tai);
      globalThis.localStorage.setItem('may_o_quan', '0');
      ve(); k('D7 vẽ lại mà không đổi màn: không tải', tai === 0);
      D.duong = '/kho'; ve(); k('D8 chuyển sang màn khác: tải lại một lần, vào thẳng bản mới', tai === 1, tai);
      D.duong = '/orders'; ve(); k('D9 chuyển màn tiếp ngay sau đó: không tải dồn', tai === 1, tai);
    } finally { Date.now = gocNow; [globalThis.setInterval, globalThis.clearInterval] = goc; }
    const app = doc('client/src/App.jsx'), man = doc('client/src/pages/ManKhach/ManChay.jsx');
    k('D10 gắn ở gốc App (cả màn đăng nhập, màn khách)', /<AuthProvider>\s*<AppRoutes \/>\s*<TuCapNhat \/>/.test(app));
    k('D11 màn khách báo bận lúc đang phục vụ, gỡ khi rời màn', /datBan\('man-khach', r\.che_do !== 'ranh'\)/.test(man) && /datBan\('man-khach', false\)/.test(man));
  });

  await muc('E. Chỉnh giao diện sau khi rà các cỡ máy', async () => {
    const css = doc('client/src/index.css'), cham = css.split('@media (pointer: coarse)').slice(1).map((x) => x.slice(0, x.indexOf('\n}'))).join('\n');
    k('E1 màn cảm ứng: nút lớp chung cao ít nhất 40 px (iPad rộng hơn 768 px không có luật của điện thoại)', /\.btn, \.dg-nut-loc, \.preset-btn, \.dai-in button, select\.form-input \{ min-height: 40px; \}/.test(cham));
    k('E2 Giờ vàng: ba hàng được xuống dòng, không tràn ngang', (doc('client/src/pages/CaiDat/GioVang.jsx').match(/className="gv-hang"/g) || []).length === 3 && /\.gv-hang \{[^}]*flex-wrap: wrap/.test(css));
    const bh = doc('client/src/pages/BanHang/banHang.css');
    k('E3 hàng trên màn Bán hàng: chữ 11 px', /\.bh-nut-bd \{[^}]*font-size: 11px/.test(bh) && /\.bh-td2 \{ font-size: 11px/.test(bh));
    const boChu = (x) => x.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/ .*$/gm, '');
    const man = ['client/src/pages/CaiDat/KetNoiChiMai.jsx', 'client/src/pages/CaiDat/PinChuQuan.jsx', 'client/src/pages/Kho/chung.js', 'server/kho/phatSinh.js', 'server/chimai/tinh.js', 'server/utils/nhatKyCaiDat.js'];
    const con = man.filter((p) => /Chi Mai/.test(boChu(doc(p))));
    k('E4 chữ hiện ra màn / phiếu in là "Linh Mai", không còn "Chi Mai"', con.length === 0, con);
    k('E5 K5 tên trang trong tệp sao lưu GIỮ (tệp cũ đối chiếu theo tên này), đường /api/chimai GIỮ', /label: 'Chi Mai - Khoá đọc'/.test(doc('server/routes/backup.js')) && /\/api\/chimai/.test(doc('server/index.js')));
  });

  console.log(`\n  ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
