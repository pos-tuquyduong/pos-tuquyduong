#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ ANH-TAI-1 — nút "Tải ảnh về" ở màn sửa món (Kho › Sản phẩm)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có nút, chưa có api.taiTep). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_ANHTAI1.js [--may-chu <thư mục server>]   (bản sao đột biến: viec/ANH-TAI-1/dot_bien.py)
 *
 *  Dựng màn THẬT: esbuild gói client/src/pages/Kho/SanPham.jsx (utils/api.js + thongBaoKho.js THẬT), chỉ thay react bằng bản giả tối giản
 *  (useState + vẽ lại) và fetch / document / URL bằng bản giả ghi lại lời gọi. AnhMonSua không export → plugin nối thêm một dòng export vào BẢN GÓI
 *  (không sửa file nguồn). Mọi ca bấm đi qua onClick thật của nút — không dò chuỗi mã, trừ B3 / B14 (cấu trúc).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const doi = (ms = 5) => new Promise((r) => setTimeout(r, ms));

// ── react giả tối giản: useState giữ ô theo thứ tự gọi, setState vẽ lại ngay ──
let H = null;
const REACT = {
  useState: (khoiTao) => {
    const h = H, i = h.i++;
    if (!(i in h.s)) h.s[i] = typeof khoiTao === 'function' ? khoiTao() : khoiTao;
    return [h.s[i], (v) => { h.s[i] = typeof v === 'function' ? v(h.s[i]) : v; h.lai(); }];
  },
  useEffect() {}, useLayoutEffect() {}, useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }),
  createContext: () => ({ Provider: null, Consumer: null }), memo: (f) => f, forwardRef: (f) => f, Fragment: 'Fragment',
};
const JSX = { Fragment: 'Fragment', jsx: (type, props) => ({ type, props: props || {} }), jsxs: (type, props) => ({ type, props: props || {} }) };
const BO_RONG = new Proxy({}, { get: (_, ten) => (ten === '__esModule' ? false : () => null) });   // gói ngoài khác: chỉ cần nạp được

const kids = (el) => (el == null || typeof el === 'boolean' ? [] : Array.isArray(el) ? el.flatMap(kids) : [el]);
const tat = (el, kq = []) => { for (const n of kids(el)) if (typeof n === 'object') { kq.push(n); tat(n.props.children, kq); } return kq; };
const chu = (el) => kids(el).map((n) => (typeof n === 'object' ? chu(n.props.children) : String(n))).join('');

async function dungGoi() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const sp = path.join(CLIENT, 'pages', 'Kho', 'SanPham.jsx');
  const nguon = `import * as ANH from ${JSON.stringify(path.join(CLIENT, 'pages', 'Kho', 'anh.js'))};
import * as TB from ${JSON.stringify(path.join(CLIENT, 'components', 'thongBaoKho.js'))};
export { AnhMonSua__thu as AnhMonSua } from ${JSON.stringify(sp)};
import * as CH from ${JSON.stringify(path.join(CLIENT, 'pages', 'Kho', 'chung.js'))};
export { ANH, TB, CH };`;
  const kq = await esbuild.build({
    stdin: { contents: nguon, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', packages: 'external', keepNames: true, logLevel: 'silent',
    loader: { '.css': 'empty' }, define: { 'import.meta.env': '{}' },
    plugins: [{ name: 'xuat-anh-mon-sua', setup(b) {
      b.onLoad({ filter: /pages[\\/]Kho[\\/]SanPham\.jsx$/ }, (a) => ({ loader: 'jsx', contents: fs.readFileSync(a.path, 'utf8') + '\nexport { AnhMonSua as AnhMonSua__thu };\n' }));
    } }],
  });
  const mo = { exports: {} };
  const nap = (ten) => (ten === 'react' ? REACT : ten === 'react/jsx-runtime' || ten === 'react/jsx-dev-runtime' ? JSX : BO_RONG);
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, nap);
  return mo.exports;
}

// ── trình duyệt giả ──
const dom = { neo: [], canvas: 0, tao: [], thuHoi: [], gan: [] };
const hen = { ms: 0, giu: null, nhanh: null };   // giu: hẹn giờ thu hồi URL bị giữ lại (bài tự chạy); nhanh: hạn tải 10 s rút về 0 để bài không chờ
const mang = { goi: [], tra: null };
function datMoi() {
  dom.neo = []; dom.canvas = 0; dom.tao = []; dom.thuHoi = []; dom.gan = []; mang.goi = []; mang.tra = null;
  hen.giu = { ms: hen.ms, ds: [] }; hen.nhanh = null;
}
const stGoc = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms, ...a) => {
  if (hen.giu && ms === hen.giu.ms) { hen.giu.ds.push(fn); return 0; }
  return stGoc(fn, ms === hen.nhanh ? 0 : ms, ...a);
};
globalThis.window = { location: { pathname: '/', href: '' } };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = {
  body: { appendChild: (n) => dom.gan.push(n) },
  createElement: (loai) => {
    if (loai === 'canvas') { dom.canvas++; return { width: 0, height: 0, getContext: () => ({ drawImage() {} }), toBlob: (cb, kieu) => cb({ type: kieu, size: 1000 }) }; }
    const a = { click() { dom.neo.push({ href: a.href, download: a.download, trongDom: dom.gan.includes(a) }); }, remove() {} };
    return a;
  },
};
globalThis.createImageBitmap = async () => ({ width: 640, height: 480, close() {} });
URL.createObjectURL = (b) => { dom.tao.push(b); return `blob:thu/${dom.tao.length}`; };
URL.revokeObjectURL = (u) => { dom.thuHoi.push(u); };
globalThis.fetch = (url, opt) => { mang.goi.push({ url, opt }); return mang.tra(url, opt); };
const dap = (kieu, blob, ok = true, status = 200, chuoi = '') => ({ ok, status, headers: { get: (h) => (String(h).toLowerCase() === 'content-type' ? kieu : null) }, blob: async () => blob, text: async () => chuoi });

function dungMan(AnhMonSua, props) {
  const man = { cay: null };
  const H1 = { s: {}, i: 0, lai: null };
  const ve = () => { H1.i = 0; H = H1; try { man.cay = AnhMonSua(props); } finally { H = null; } };
  H1.lai = ve; ve();
  return man;
}
const nutTai = (man) => tat(man.cay).find((n) => n.type === 'button' && /^(Tải ảnh về|Đang tải…)/.test(chu(n.props.children)));
const nutXoa = (man) => tat(man.cay).find((n) => n.type === 'button' && chu(n.props.children) === 'Xoá ảnh');
const SP = (them = {}) => ({ id: 5, name: 'Trà Hoa Cúc', anh: '/api/pos/products/anh/5/abc123def456', ...them });

async function main() {
  const M = await dungGoi();
  const { AnhMonSua, TB, CH } = M;
  hen.ms = CH.TRE_THU_HOI_MS;
  const bao = () => TB.laySnapshot().slice();
  const xoaBao = () => bao().forEach((t) => TB.bo(t.id));
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, e.stack.split('\n').slice(0, 2).join(' ')); } };

  /** Mở món `sp`, trả blob `blob` (loại `kieu`), bấm Tải ảnh về → { man, nut, p } sau khi xong. */
  const taiThu = async (sp, kieu, blob = { size: 777, type: kieu }) => {
    datMoi(); xoaBao();
    mang.tra = async () => dap(kieu, blob);
    const man = dungMan(AnhMonSua, { sp, onDoi() {} });
    const nut = nutTai(man);
    if (!nut) return { man, nut, blob };
    await nut.props.onClick();
    return { man, nut, blob };
  };

  muc('[A1] Nút chỉ hiện khi món ĐÃ có ảnh, ai mở màn cũng thấy');
  await chay('A1', async () => {
    datMoi();
    const co = dungMan(AnhMonSua, { sp: SP(), onDoi() {} });
    k('B1 món có ảnh → có nút "Tải ảnh về"', !!nutTai(co) && chu(nutTai(co).props.children) === 'Tải ảnh về');
    for (const anh of [null, '']) {
      const khong = dungMan(AnhMonSua, { sp: SP({ anh }), onDoi() {} });
      k(`B2 món không ảnh (${JSON.stringify(anh)}) → KHÔNG nút; vẫn có "Chọn / chụp ảnh"`, !nutTai(khong) && /Chọn \/ chụp ảnh/.test(chu(khong.cay)));
    }
    const nguon = fs.readFileSync(path.join(CLIENT, 'pages', 'Kho', 'SanPham.jsx'), 'utf8');
    const dong = nguon.split('\n').filter((d) => d.includes('<AnhMonSua'));
    k('B3 AnhMonSua không nhận quyền; chỗ gắn không bọc chuQuan / quanLy (chỉ đọc — ai mở màn cũng thấy)', dong.length === 1 && !/chuQuan|quanLy|hasPermission/.test(dong[0]) && /function AnhMonSua\(\{ sp, onDoi \}\)/.test(nguon), dong.join(' | '));
  });

  muc('[A2] Bấm → lưu đúng tệp POS đang giữ, tên + đuôi đúng');
  await chay('A2a', async () => {
    const r = await taiThu(SP(), 'image/jpeg');
    const g = mang.goi[0];
    k('B4 bấm → MỘT lần fetch đúng đường ảnh của món, công khai (không Authorization)', mang.goi.length === 1 && g.url === SP().anh && !(g.opt && g.opt.headers && g.opt.headers.Authorization), JSON.stringify(mang.goi.map((x) => x.url)));
    k('B5 tệp lưu = ĐÚNG khối byte máy chủ trả (không vẽ lại / nén lại: không tạo canvas); thẻ <a> trỏ blob đó và đã nằm trong trang lúc bấm', dom.tao.length === 1 && dom.tao[0] === r.blob && dom.canvas === 0 && dom.neo.length === 1 && dom.neo[0].href === 'blob:thu/1' && dom.neo[0].trongDom === true,
      `tao ${dom.tao.length} · canvas ${dom.canvas} · neo ${JSON.stringify(dom.neo)}`);
    k('B6 "Trà Hoa Cúc" + image/jpeg → tra-hoa-cuc.jpg', dom.neo[0] && dom.neo[0].download === 'tra-hoa-cuc.jpg', JSON.stringify(dom.neo));
    const cho = hen.giu.ds.slice(), ngay = dom.thuHoi.length;
    k('B13 URL tạm KHÔNG thu hồi ngay sau bấm (Safari / Firefox cũ), hẹn ≥ 1 giây; tới hẹn thì thu hồi đúng URL đó', ngay === 0 && cho.length === 1 && CH.TRE_THU_HOI_MS >= 1000 && (cho[0](), dom.thuHoi.length === 1 && dom.thuHoi[0] === 'blob:thu/1'), `ngay ${ngay} · hẹn ${cho.length} · ${CH.TRE_THU_HOI_MS} ms · ${JSON.stringify(dom.thuHoi)}`);
  });
  await chay('A2b', async () => {
    const ten = async (name, kieu) => { await taiThu(SP({ name }), kieu); return dom.neo[0] && dom.neo[0].download; };
    const bay = [await ten('Trà Hoa Cúc', 'image/webp'), await ten('Trà Hoa Cúc', 'image/png'), await ten('Trà Hoa Cúc', 'image/webp; charset=binary'), await ten('Trà Hoa Cúc', 'IMAGE/WEBP')];
    await taiThu(SP(), '', { size: 5, type: 'image/png' });   // máy chủ không gửi Content-Type → dùng loại của khối ảnh
    bay.push(dom.neo[0] && dom.neo[0].download);
    k('B7 đuôi theo loại thật: webp → .webp · png → .png · "image/webp; charset=…" → .webp · IMAGE/WEBP (chữ hoa) → .webp · không có Content-Type, khối image/png → .png', JSON.stringify(bay) === JSON.stringify(['tra-hoa-cuc.webp', 'tra-hoa-cuc.png', 'tra-hoa-cuc.webp', 'tra-hoa-cuc.webp', 'tra-hoa-cuc.png']), JSON.stringify(bay));
    const tn = [await ten('Đá  Xay Matcha', 'image/webp'), await ten('Cà phê (đá)/nóng', 'image/jpeg'), await ten('Đại Đường Đỏ', 'image/png'), await ten('茶', 'image/jpeg')];
    k('B8 tên: 2 khoảng trắng → MỘT "-" · ký tự lạ → "-" · đ/Đ bỏ dấu · tên toàn ký tự lạ → anh-mon',
      JSON.stringify(tn) === JSON.stringify(['da-xay-matcha.webp', 'ca-phe-da-nong.jpg', 'dai-duong-do.png', 'anh-mon.jpg']), JSON.stringify(tn));
  });

  muc('[A2c] Đang tải → nút khoá; lỗi → báo rõ, không im lặng');
  await chay('A2c', async () => {
    datMoi(); xoaBao();
    const blob = { size: 9, type: 'image/jpeg' }, cho = []; let mo = false;
    mang.tra = () => (mo ? Promise.resolve(dap('image/jpeg', blob)) : new Promise((r) => cho.push(r)));   // chưa mở: treo; mở rồi: trả ngay (đột biến gọi thêm cũng không treo bài)
    const man = dungMan(AnhMonSua, { sp: SP(), onDoi() {} });
    const p = nutTai(man).props.onClick();
    await doi();
    const n1 = nutTai(man);
    k('B9a đang tải: nút "Đang tải…" + disabled', !!n1 && !!n1.props.disabled && chu(n1.props.children) === 'Đang tải…', n1 ? `${chu(n1.props.children)} · disabled=${n1.props.disabled}` : 'không có nút');
    const p2 = n1.props.onClick();   // bấm đè khi đang tải
    await doi();
    k('B9b bấm đè khi đang tải → vẫn MỘT lần fetch', mang.goi.length === 1, `fetch ${mang.goi.length} lần`);
    k('B9c nút "Xoá ảnh" KHÔNG bị khoá chéo (không đổi việc đã có)', !!nutXoa(man) && !nutXoa(man).props.disabled);
    mo = true; cho.forEach((r) => r(dap('image/jpeg', blob)));
    await Promise.all([p, p2]);
    const n2 = nutTai(man);
    k('B9d xong → nút mở lại "Tải ảnh về", tệp đã lưu một lần', !!n2 && !n2.props.disabled && chu(n2.props.children) === 'Tải ảnh về' && dom.neo.length === 1, n2 ? chu(n2.props.children) : 'không có nút');
  });
  await chay('A2d', async () => {
    datMoi(); xoaBao();
    mang.tra = async () => dap('text/html', { size: 1, type: 'text/html' }, false, 404);
    let man = dungMan(AnhMonSua, { sp: SP(), onDoi() {} });
    await nutTai(man).props.onClick();
    let b = bao();
    k('B10 máy chủ 404 → báo đỏ "Chưa tải ảnh về được", KHÔNG lưu tệp, nút mở lại', b.length === 1 && b[0].loai === 'loi' && b[0].tieuDe === 'Chưa tải ảnh về được' && dom.neo.length === 0 && dom.tao.length === 0 && !nutTai(man).props.disabled,
      JSON.stringify(b) + ` · neo ${dom.neo.length}`);
    datMoi(); xoaBao();
    mang.tra = async () => { throw new TypeError('Failed to fetch'); };
    man = dungMan(AnhMonSua, { sp: SP(), onDoi() {} });
    await nutTai(man).props.onClick();
    b = bao();
    k('B11 mất mạng → báo đỏ nói rõ mất kết nối, không lưu tệp, nút mở lại', b.length === 1 && b[0].loai === 'loi' && b[0].tieuDe === 'Chưa tải ảnh về được' && /Mất kết nối/.test(b[0].lyDo) && dom.neo.length === 0 && !nutTai(man).props.disabled, JSON.stringify(b));
  });

  muc('[A2f] Mạng treo quá hạn → lời tiếng Việt, nút mở lại');
  await chay('A2f', async () => {
    const dut = (opt) => new Promise((_, tu) => opt.signal.addEventListener('abort', () => tu(Object.assign(new Error('The operation was aborted'), { name: 'AbortError' }))));
    for (const [ten, loai] of [['B16 fetch treo', 'fetch'], ['B17 thân ảnh treo giữa chừng', 'than']]) {
      datMoi(); xoaBao(); hen.nhanh = 10000;   // 10000 = HAN_TAI_BYTE_MS của api.js (số cứng cố ý) — rút về 0 để bài không chờ 10 giây
      mang.tra = (u, opt) => (loai === 'fetch' ? dut(opt) : Promise.resolve({ ok: true, status: 200, headers: { get: () => 'image/jpeg' }, blob: () => dut(opt) }));
      const man = dungMan(AnhMonSua, { sp: SP(), onDoi() {} });
      await Promise.race([nutTai(man).props.onClick(), doi(400)]);
      hen.nhanh = null;
      const b = bao();
      k(`${ten} → quá hạn: báo đỏ "Chưa tải ảnh về được" bằng lời tiếng Việt (không chữ Anh), không lưu tệp, nút mở lại`,
        b.length === 1 && b[0].loai === 'loi' && b[0].tieuDe === 'Chưa tải ảnh về được' && /quá lâu/.test(b[0].lyDo) && dom.neo.length === 0 && !!nutTai(man) && !nutTai(man).props.disabled, JSON.stringify(b));
    }
  });

  muc('[A2e] Sau "Đổi ảnh" tải đúng ảnh MỚI');
  await chay('A2e', async () => {
    datMoi(); xoaBao();
    const moi = '/api/pos/products/anh/5/moi456moi456';
    mang.tra = async (url, opt) => (opt && opt.method === 'PUT' ? dap('application/json', null, true, 200, JSON.stringify({ anh: moi, co: 1000 })) : dap('image/webp', { size: 5, type: 'image/webp' }));
    const man = dungMan(AnhMonSua, { sp: SP(), onDoi() {} });
    const chon = tat(man.cay).find((n) => n.type === 'input' && n.props.type === 'file');
    await chon.props.onChange({ target: { files: [{ name: 'a.png' }], value: 'x' } });
    const sauDoi = mang.goi.length;
    dom.canvas = 0;
    await nutTai(man).props.onClick();
    k('B12 đổi ảnh xong → tải theo đường MỚI (không phải sp.anh cũ)', mang.goi.length === sauDoi + 1 && mang.goi[sauDoi].url === moi && dom.neo.length === 1 && dom.canvas === 0, JSON.stringify(mang.goi.map((x) => x.url)));
  });

  muc('[A3] Dòng nhỏ: bản POS đang lưu, không phải ảnh gốc');
  await chay('A3', async () => {
    datMoi();
    const co = dungMan(AnhMonSua, { sp: SP(), onDoi() {} });
    const khong = dungMan(AnhMonSua, { sp: SP({ anh: null }), onDoi() {} });
    const GHI = 'Bản POS đang lưu (tối đa 1000×1000)';
    k('B15 có nút → nút mang title VÀ có dòng nhỏ "' + GHI + '"; không ảnh → không có dòng đó', chu(co.cay).includes(GHI) && nutTai(co).props.title === GHI && !chu(khong.cay).includes('Bản POS đang lưu'), chu(co.cay).slice(0, 160));
  });

  muc('[K6] Không fetch trần ngoài utils/api.js');
  await chay('K6', async () => {
    const doc = (...p) => fs.readFileSync(path.join(CLIENT, ...p), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    k('B14 SanPham.jsx, anh.js và chung.js không có fetch( trần', ['SanPham.jsx', 'anh.js', 'chung.js'].every((f) => !/\bfetch\s*\(/.test(doc('pages', 'Kho', f))));
  });

  ket();
}

let xongBai = false;
process.on('exit', () => { if (!xongBai) { console.error(`\n${C.do}✖ Bài thử sập: dừng giữa chừng (một lời gọi treo, không tới dòng tổng)${C.het}\n`); process.exitCode = 2; } });

function ket() {
  xongBai = true;
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  console.error(`\n${C.do}✖ Bài thử sập: ${e.stack}${C.het}\n`);
  process.exit(2);
});
