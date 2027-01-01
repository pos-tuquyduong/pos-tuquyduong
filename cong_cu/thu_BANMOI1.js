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
  const trang = (js_, css) => ({ querySelectorAll: (c) => (/^script/.test(c) ? [{ src: js_ }] : [{ href: 'https://fonts/x.css' }, ...(css ? [{ href: css }] : [])]) });
  const trangCu = trang('https://x/assets/index-CU_1-a.js', 'https://x/assets/index-k9.css'), CU = 'index-CU_1-a+index-k9';
  const tl = (ban) => ({ headers: { get: (t) => (t === 'X-Ban' ? ban : null) } });

  await muc('A. Máy chủ nói bản quầy đang phục vụ', async () => {
    const B = require(path.join(GT, 'server', 'utils', 'banQuay.js'));
    const that = B.banDangChay();
    const [a, b] = String(that).split('+');
    k('A1 đọc đúng tệp mã + tệp kiểu chính của client/dist', fs.existsSync(path.join(GT, 'client', 'dist', 'assets', `${a}.js`)) && fs.existsSync(path.join(GT, 'client', 'dist', 'assets', `${b}.css`)), that);
    const m = await nap(`export * from ${js('utils/banMoi.js')}`), h = doc('client/dist/index.html');
    const lay = (re) => [...h.matchAll(re)].map((x) => ({ src: x[1], href: x[1] }));
    k('A1b trang ghép tên CÙNG cách với máy chủ: mở đúng index.html đang phục vụ thì không thấy mình cũ', m.banCuaTrang({ querySelectorAll: (c) => (/^script/.test(c) ? lay(/<script type="module"[^>]*src="([^"]+)"/g) : lay(/<link rel="stylesheet"[^>]*href="([^"]+)"/g)) }) === that);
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
    k('B1 đọc đúng bản của trang', m.banCuaTrang() === CU, m.banCuaTrang());
    m.xetBan(tl(CU), 0); k('B2 cùng bản: không cũ', !m.coBanMoi(99 * PHUT));
    m.xetBan(tl('index-moi'), 10 * PHUT);
    k('B3 khác bản nhưng mới thấy: chờ đủ một phút', !m.coBanMoi(11 * PHUT - 1) && m.coBanMoi(11 * PHUT));
    m.xetBan(tl('index-moi'), 10.9 * PHUT); k('B4 đếm từ lần thấy ĐẦU, không lùi mốc', m.coBanMoi(11 * PHUT));
    m.xetBan(tl(CU), 11 * PHUT); k('B5 máy chủ đang đổi bản, lại thấy bản của mình: đếm lại từ đầu', !m.coBanMoi(99 * PHUT));
    m.xetBan(tl(null), 0); m.xetBan({}, 0); m.xetBan(null, 0); k('B6 trả lời không có tiêu đề: bỏ qua', !m.coBanMoi(99 * PHUT));
    m = await M(); m.xetBan(tl('index-CU_1-a+index-khac'), 0); k('B6b bản chỉ đổi CSS cũng là bản mới', m.coBanMoi(99 * PHUT));
    globalThis.document = trang('http://localhost/src/main.jsx'); m = await M();
    m.xetBan(tl('index-moi'), 0); k('B7 chạy lúc phát triển (không có tệp dựng): không bao giờ coi là cũ', m.banCuaTrang() === null && !m.coBanMoi(99 * PHUT));
    globalThis.document = trangCu;
  });

  await muc('C. Lúc nào được tải lại', async () => {
    const m = await nap(`export * from ${js('utils/banMoi.js')}`);
    const nen = { moi: true, ban: false, chuaLuu: false, hop: false, cham: false, kemViec: false, chuong: false, doiMan: false, nghi: 3 * PHUT, duong: '/orders' };
    const t = (x) => m.nenTai({ ...nen, ...x }), doi = { doiMan: true, nghi: 0 };
    k('C1 màn để yên đủ ba phút: tải', t({}) === true);
    k('C2 chưa đủ ba phút: chưa', t({ nghi: 3 * PHUT - 1 }) === false);
    k('C3 vừa chuyển màn: tải ngay, không cần chờ', t(doi) === true);
    k('C4 đã chạm hay gõ gì ở màn này: bỏ đó bao lâu cũng không (phiếu kho bấm + / −, đơn vừa thu chờ In)', t({ cham: true, nghi: 999 * PHUT }) === false && t({ ...doi, cham: true }) === false);
    k('C4b máy kêu chuông đơn App: không tự tải lúc vắng người (tải xong chưa ai chạm thì chuông câm), chỉ tải lúc có người chuyển màn', t({ chuong: true, nghi: 999 * PHUT }) === false && t({ ...doi, chuong: true }) === true);
    k('C4c chuyển màn mang theo khách / lệnh: không (tải lại là mất khách đã chọn)', t({ ...doi, kemViec: true }) === false);
    k('C4d màn khách: từng chạm vẫn được, vì lúc bận nó tự báo', t({ cham: true, duong: '/man-khach' }) === true && t({ cham: true, duong: '/man-khach', ban: true }) === false);
    for (const [ten, x] of [['đang bận', { ban: true }], ['còn thay đổi chưa lưu', { chuaLuu: true }], ['hộp đang mở', { hop: true }], ['trang trạm in vẽ tờ in', { duong: '/tram-in/ve' }], ['chưa có bản mới', { moi: false }]])
      k(`C5 ${ten}: không tải lại, dù để yên hay vừa chuyển màn`, t(x) === false && t({ ...x, ...doi }) === false);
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
    const nghe = {}, hen = []; let tai = 0, hop = null, luc = 1000 * PHUT, mang = true, hoi = 0; const gocNow = Date.now; Date.now = () => luc;
    globalThis.__D = { duong: '/orders', state: null, o: [], n: 0, hieu: [], chuaLuu: false };
    globalThis.document = { ...trangCu, querySelector: () => hop }; globalThis.sessionStorage = kho(); globalThis.localStorage = kho();
    globalThis.window = { addEventListener: (t, f) => { nghe[t] = f; }, removeEventListener: (t) => { delete nghe[t]; }, location: { get pathname() { return globalThis.__D.duong; }, reload: () => { tai++; } } };
    const goc = [globalThis.setInterval, globalThis.clearInterval]; globalThis.setInterval = (f) => { hen.push(f); return hen.length; }; globalThis.clearInterval = () => {};
    const vo = {
      react: 'const D = globalThis.__D; export const useRef = (d) => { const i = D.n++; D.o[i] ||= { current: d }; return D.o[i]; }; export const useState = (d) => [d, () => {}]; export const useEffect = (f, deps) => { const i = D.n++; const c = D.o[i]; if (!c || !deps || deps.some((x, j) => x !== c[j])) { D.o[i] = deps; D.hieu.push(f); } };',
      'react-router-dom': 'export const useLocation = () => ({ pathname: globalThis.__D.duong, state: globalThis.__D.state });', './thayDoiKho.js': 'export const coChuaLuu = () => globalThis.__D.chuaLuu;' };
    try {
      const M = await nap(`export { default as C, HOP } from ${js('components/TuCapNhat.jsx')}; export * from ${js('utils/banMoi.js')}; export { datCoGio } from ${js('components/hoQuay.js')}; export { api } from ${js('utils/api.js')};`, vo);
      const D = globalThis.__D, cho = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };
      const ve = async (duong = D.duong, state = null) => { D.duong = duong; D.state = state; D.n = 0; M.C(); D.hieu.splice(0).forEach((f) => f()); await cho(); };
      const nhip = async () => { hen[0](); await cho(); };
      const lai = () => { tai = 0; globalThis.sessionStorage.removeItem('ban_moi_luc'); };
      let ban = 'index-moi', treo = null, treoHoi = false, duongHoi = '';
      globalThis.fetch = async (u) => { if (/health|auth\/me/.test(u)) { hoi++; duongHoi = u; if (treoHoi) await new Promise((r) => { treo = r; }); } if (!mang) throw new TypeError('Failed to fetch'); if (/cham/.test(u)) await new Promise((r) => { treo = r; }); return new Response('{"success":true}', { status: 200, headers: { 'X-Ban': ban } }); };
      await ve(); await M.api.get('/x'); luc += 2 * PHUT; await nhip();
      k('D1 mọi lời gọi của quầy đều xét bản; màn chưa để yên đủ lâu thì chưa tải', M.coBanMoi() && tai === 0 && hoi === 0, [tai, hoi]);
      luc += 2 * PHUT; mang = false; await nhip();
      k('D2 đủ điều kiện nhưng mất mạng: hỏi máy chủ không được → KHÔNG tải (giữ màn, không bị đăng xuất)', hoi === 1 && tai === 0, [hoi, tai]);
      mang = true; M.datCoGio(true); await nhip(); k('D3 giỏ còn món: không', tai === 0); M.datCoGio(false);
      hop = {}; await nhip(); k('D4 hộp đang mở: không', tai === 0); hop = null;
      D.chuaLuu = true; await nhip(); k('D5 còn thay đổi chưa lưu: không', tai === 0); D.chuaLuu = false;
      const gui = M.api.post('/cham', {}); await cho(); await nhip(); k('D5b lời ghi đang gửi: không', tai === 0); treo(); await gui; await cho();
      globalThis.localStorage.setItem('may_o_quan', '1'); await nhip(); k('D5c máy kêu chuông, vắng người: không', tai === 0); globalThis.localStorage.setItem('may_o_quan', '0');
      await nhip(); k('D6 hết bận, có mạng: tải một lần', tai === 1, tai); await nhip(); k('D6b không tải dồn', tai === 1, tai);
      for (const t of ['pointerdown', 'input']) { lai(); nghe[t](); luc += 99 * PHUT; await nhip(); k(`D7 đã ${t} ở màn này: để bao lâu cũng không`, tai === 0); await ve('/m-' + t); k(`D7b rồi chuyển màn: tải`, tai === 1, tai); }
      lai(); await ve('/', { khach: 1 }); k('D8 chuyển màn mang theo khách: không', tai === 0);
      await ve('/'); k('D8b vẽ lại mà không đổi màn: không', tai === 0);
      const g = M.api.get; M.api.get = async (...a) => { const r = await g.apply(M.api, a); nghe.pointerdown(); return r; };
      await ve('/kho'); k('D9 vừa hỏi máy chủ vừa có người chạm: thôi', tai === 0); M.api.get = g;
      lai(); treoHoi = true; await ve('/don-x'); treoHoi = false; const muon = treo; await ve('/', { khach: 2 }); muon(); await cho();
      k('D9b câu hỏi của màn trước về muộn, trong lúc đó đã chuyển sang Bán hàng mang theo khách: thôi', tai === 0, tai);
      k('D9c chưa đăng nhập thì hỏi /health', /\/health$/.test(duongHoi), duongHoi); M.api.setToken('t'); lai(); await ve('/co-phien'); k('D9d có phiên thì hỏi /auth/me (trang mới mở sẽ hỏi đúng câu này, hỏng là bị đăng xuất)', /\/auth\/me$/.test(duongHoi) && tai === 1, [duongHoi, tai]);
      lai(); await ve('/doc'); lai(); luc += 2.9 * PHUT; nghe.wheel(); luc += 2.9 * PHUT; await nhip(); k('D9e đang lăn chuột đọc: chưa coi là bỏ đó', tai === 0);
      lai(); ban = CU; await ve('/khach'); k('D10 hỏi lại thì máy chủ vẫn là bản của mình (đang đổi bản dở): thôi', tai === 0 && !M.coBanMoi());
      // bộ chọn hộp thử trên trang thật bằng tên lớp đang dùng trong mã
      const hopCo = (html) => { const the = /^<(\w+)([^>]*)>/.exec(html), lop = (/class="([^"]*)"/.exec(the[2]) || [])[1] ?? null, kieu = (/style="([^"]*)"/.exec(the[2]) || [])[1] || '';
        return M.HOP.split(', ').some((c) => { const bo = /:not\(img\)$/.test(c); if (bo && the[1] === 'img') return false; c = c.replace(/:not\(img\)$/, '');
          if (c[0] === '.') return (lop || '').split(' ').includes(c.slice(1)); const a = /^\w*\[([a-z]+)(?:([$*]?=)"([^"]*)")?\]$/.exec(c); if (!a) throw new Error('bộ chọn lạ ' + c);
          const gt = a[1] === 'class' ? lop : a[1] === 'style' ? kieu : (new RegExp(`${a[1]}(?:="([^"]*)")?`).exec(the[2]) || [null])[0] && ((new RegExp(`${a[1]}="([^"]*)"`).exec(the[2]) || [])[1] ?? '');
          if (gt === null || gt === undefined) return false; if (!a[2]) return c.startsWith(the[1]); return a[2] === '$=' ? gt.endsWith(a[3]) : a[2] === '*=' ? gt.includes(a[3]) : gt === a[3]; }); };
      for (const h of ['<div class="hoi-pin-nen">', '<div class="modal-overlay kq-nen">', '<div class="modal">', '<div class="bh-lop">', '<div class="kho-hop-nen mo">', '<div style="position: fixed; inset: 0px;">', '<div role="dialog">']) k(`D11 nhận ra hộp ${h}`, hopCo(h));
      for (const h of ['<img class="mk-chao-nen">', '<div class="card">', '<header class="page-header">']) k(`D11 K5 không nhầm là hộp: ${h}`, !hopCo(h));
    } finally { Date.now = gocNow; [globalThis.setInterval, globalThis.clearInterval] = goc; }
    const app = doc('client/src/App.jsx'), man = doc('client/src/pages/ManKhach/ManChay.jsx');
    k('D12 gắn ở gốc App (cả màn đăng nhập, màn khách)', /<AuthProvider>\s*<AppRoutes \/>\s*<TuCapNhat \/>/.test(app));
    k('D13 màn khách báo bận lúc đang phục vụ, gỡ khi rời màn', /datBan\('man-khach', r\.che_do !== 'ranh'\)/.test(man) && /datBan\('man-khach', false\)/.test(man));
  });

  await muc('E. Chỉnh giao diện sau khi rà các cỡ máy', async () => {
    const css = doc('client/src/index.css'), khoi = (m) => css.split(m + ' {').slice(1).map((x) => x.slice(0, x.indexOf('\n}'))).join('\n'), bang = khoi('@media (pointer: coarse) and (min-width: 769px)'), cham = khoi('@media (pointer: coarse)');
    k('E1 máy tính bảng: nút lớp chung cao ít nhất 40 px', /\.btn, \.select, select\.form-input, \.main-content button:not\(\[class\]\), \.main-content select:not\(\[class\]\) \{ min-height: 40px; \}/.test(bang) && /\.dg-nut-loc, \.preset-btn, \.dai-in button \{ min-height: 40px; \}/.test(cham));
    k('E1b K5 điện thoại giữ 44 px: luật 40 px của .btn không nằm trong khối áp cả cho điện thoại', !/\.btn[ ,{]/.test(cham) && /\n  \.btn, \.input, \.select, \.form-input \{ min-height: 44px; \}/.test(css));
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
