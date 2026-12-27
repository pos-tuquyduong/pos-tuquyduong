#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-TOPPING-HIEN-1 — màn sửa món (Kho › Món & công thức): khối Topping hiện sẵn, chữ "Bán riêng trong nhóm Topping",
 *  nhắc nhập giá khi bật bán riêng mà giá trống / 0, nhắc khi tắt "Đang bán" của món đã lưu.
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KHOTOPPINGHIEN1.js [--may-chu <thư mục server>]
 *  Máy chủ KHÔNG đổi (phiếu Cấm) → không dựng route. Màn THẬT SuaMon (SanPham.jsx) + ToppingMon.jsx + chung.js dựng bằng esbuild, chạy với bộ hook
 *  tối giản (khuôn chayMan của thu_HUONGDANPHA1.js, nhưng MỞ cả thành phần con thành cây thuần để đọc chữ / bấm ô). Thành phần ngoài việc này
 *  (công thức, cách pha, thanh Lưu, hộp hỏi, ảnh) thay bằng khối giả CHỈ GHI LẠI props nhận được.
 *  Thân gửi đi (than()) đo bằng chính nút Lưu: api.put giả ghi lại body. Số mong đợi TÍNH TAY, ghi cạnh từng ca.
 * ════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const KHO_SRC = path.join(CLIENT, 'pages', 'Kho');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const js = (x) => JSON.stringify(x);

// ── Dựng màn thật ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const GIA = {
  'utils/api': `export const api = { get: async () => ({ ban_duoc: true, ly_do: [] }), put: async (u, b) => { globalThis.__THU.goi.push(['PUT', u, b]); return {}; },
    post: async (u, b) => { globalThis.__THU.goi.push(['POST', u, b]); return { id: 99 }; }, request: async () => ({}) };
    export const productsApi = { chepNhom: async () => ({ so_mon: 0 }) };`,
  'thongBaoKho.js': 'export const baoXong = () => {}; export const baoLoiTu = () => {}; export const baoLoi = () => {};',
  'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });',
  // khối giả: ghi lại props nhận được (tên → props lần vẽ gần nhất), không vẽ gì
  '/DanhSachMon': 'export default function DanhSachMon() { return null; }',
  '/KhoiCongThuc': 'export const dongGui = () => []; export default function KhoiCongThuc(p) { globalThis.__THU.cap.KhoiCongThuc = p; return null; }',
  '/KhoiCachPha': 'export default function KhoiCachPha() { return globalThis.__THU.R.jsx("section", { "data-khoi": "cach-pha" }); }',
  '/ThanhLui': 'export default function ThanhLui() { return null; }',
  '/ThongTinKhach': 'export default function ThongTinKhach(p) { globalThis.__THU.cap.ThongTinKhach = p; return null; }',   // THONG-TIN-MON-1 (bài cũ sửa — bộ giả chưa biết khối mới)
  '/Kenh/BanTrenSan': 'export const useBanSan = (loai, id) => ({ loai, id, san: [], loi: "", coDoi: false, kiem: () => "", luu: async () => {}, bo() {}, doi() {} }); export const PinBanSan = () => null; export default function BanTrenSan(p) { globalThis.__THU.cap.BanTrenSan = p; return null; }',   // COMBO-1d
  '/HopHoi': 'export default function HopHoi() { return null; }',
  '/AnhMon': 'export default function AnhMon() { return null; }',
  components_ThanhLuu: '',
  '/anh': 'export const thuNhoAnh = async () => null; export const ANH_MON = 1000; export const CO_ANH = 1000; export const kb = (x) => x;',
  'components/ThanhLuu': 'export default function ThanhLuu(p) { globalThis.__THU.cap.ThanhLuu = p; return globalThis.__THU.R.jsx("section", { "data-khoi": "thanh-luu" }); }',
};
delete GIA.components_ThanhLuu;

async function dungMan() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id',
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { s.cl?.(); const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__THU = { R, goi: [], cap: {} };
  const vo = { ...GIA, react: 'module.exports = globalThis.__THU.R;', 'react/jsx-runtime': 'module.exports = globalThis.__THU.R;' };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const tepSanPham = path.join(KHO_SRC, 'SanPham.jsx');
  const kq = await esbuild.build({
    stdin: { contents: `export { SuaMon as default } from ${js(tepSanPham)};`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
      // SanPham.jsx không xuất SuaMon (chỉ default = SanPham) → bài thử thêm MỘT dòng xuất vào bản dựng, file thật không đổi
      b.onLoad({ filter: /SanPham\.jsx$/ }, (a) => ({ contents: fs.readFileSync(a.path, 'utf8') + '\nexport { SuaMon };\n', loader: 'jsx', resolveDir: path.dirname(a.path) }));
    } }],
  });
  globalThis.window = { crypto: require('crypto').webcrypto, addEventListener() {}, removeEventListener() {} };
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const SuaMon = mo.exports.default;
  if (typeof SuaMon !== 'function') throw new Error('không dựng được SuaMon');

  // mở mọi thành phần hàm thành cây thuần (thứ tự gọi cố định → khe hook ổn định)
  const mở = (x) => {
    if (Array.isArray(x)) return x.map(mở);
    if (x && typeof x === 'object' && x.props) {
      if (typeof x.type === 'function') return mở(x.type(x.props));
      return { ...x, props: { ...x.props, children: mở(x.props.children) } };
    }
    return x;
  };
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  const chu = (x) => (Array.isArray(x) ? x.map(chu).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && typeof x === 'object' && x.props ? chu(x.props.children) : '');

  return (props) => {
    const khe = [];   // khe hook RIÊNG của màn này — nhiều màn dựng song song không dẫm lên nhau
    const ve = () => { H.s = khe; H.fx = []; H.i = 0; globalThis.__THU.cap = {}; const c = mở(SuaMon(props)); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve(); ve();   // lần 1: effect chụp "giá trị gốc" (useThayDoi); lần 2: vẽ theo state đã chụp
    const cay = () => ve();
    const tim = (f) => duyet(cay(), f);
    const nhan = (re) => tim((e) => e.type === 'label' && re.test(chu(e.props.children)))[0];
    const oVao = (lb, f) => duyet(lb, (e) => e.type === 'input' && (!f || f(e)))[0];
    return {
      tim, nhan, oVao, chu: () => chu(cay()),
      // thứ tự vẽ các khối đã đánh dấu + khối Topping (nhận ra bằng tiêu đề h3 đầu của nó), theo thứ tự trong cây
      thuTu: () => { const ra = []; const di = (x) => { if (Array.isArray(x)) x.forEach(di); else if (x && typeof x === 'object' && x.props) { if (x.props['data-khoi']) ra.push(x.props['data-khoi']); else if (x.type === 'h3' && /^Topping/.test(chu(x.props.children)) && !ra.includes('topping')) ra.push('topping'); di(x.props.children); } }; di(cay()); return ra; },
      tick: (re, dung) => oVao(nhan(re)).props.onChange({ target: { checked: dung } }),   // bấm ô tick trong nhãn khớp re
      go: (re, giaTri) => oVao(nhan(re), (e) => e.props.type === 'number').props.onChange({ target: { value: giaTri } }),
      kct: () => { cay(); return globalThis.__THU.cap.KhoiCongThuc; },
      luu: async () => { cay(); globalThis.__THU.goi = []; await globalThis.__THU.cap.ThanhLuu.onLuu(); return globalThis.__THU.goi; },
    };
  };
}

// ── Dữ liệu giả (tính tay) ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const NHOM = [{ ma: 'tea', ten: 'Trà' }, { ma: 'topping', ten: 'Topping', co_dinh: true }];
const dl = (san_pham) => ({ nhom_mon: NHOM, san_pham, don_vi_ban: ['ly', 'phần'], gioi_han_cach_pha: {} });
const TAO = { id: 5, name: 'Táo đỏ', category: 'topping', price: 3000, unit: 'phần', is_active: 1, la_topping: true, topping_cho_mon: [], gia_ban_rieng: null, kieu: 'pha_tai_cho', cong_thuc: [], ghi_chu_nhanh: [] };
const TRA = { id: 7, name: 'Trà đào', category: 'tea', price: 30000, unit: 'ly', is_active: 1, la_topping: false, topping_cho_mon: [], gia_ban_rieng: null, kieu: 'chua_dinh_luong', cong_thuc: [], ghi_chu_nhanh: [] };
const THACH = { ...TAO, id: 6, name: 'Thạch', gia_ban_rieng: 8000 };
const mon = (sp, ...them) => ({ sp, dl: dl([sp, ...them]), nl: [], chuQuan: true, tai: async () => null, taiNL: async () => null, dong: () => {}, moMon: () => {} });
const MOI = () => ({ sp: null, dl: dl([TAO, TRA]), nl: [], chuQuan: true, tai: async () => null, taiNL: async () => null, dong: () => {}, moMon: () => {} });

const RE_BAN_RIENG = /Bán riêng trong nhóm Topping/;
const NHAC_GIA = 'Nhập giá thì món mới hiện ở tab Topping quầy và App';
const NHAC_TAT = 'Lưu thì món ẩn khỏi quầy và App';

async function main() {
  const mo = await dungMan();
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, (e.stack || String(e)).split('\n').slice(0, 2).join(' | ')); } };

  muc('A1 · khối Topping luôn hiện, không cần bấm "Thêm chi tiết"');
  await chay('A1', async () => {
    const a = mo(mon(TAO));
    k('T1a món nhóm Topping mới (chưa bật gì) thấy công tắc "Bán riêng trong nhóm Topping" mà KHÔNG bấm Thêm chi tiết', RE_BAN_RIENG.test(a.chu()) && /Thêm chi tiết/.test(a.chu()), 'chữ có công tắc + nút gập còn');
    const b = mo(mon(TRA));
    k('T1b món thường thấy khối topping không bấm nút: công tắc "Cho thêm topping" + "Ghi chú nhanh"', /Cho thêm topping/.test(b.chu()) && /Ghi chú nhanh/.test(b.chu()));
    k('T1c món thường, nhóm chưa có topping nào → dòng mờ "Chưa có topping — thêm món vào nhóm Topping ở đây"', b.chu().includes('Chưa có topping — thêm món vào nhóm Topping ở đây'));
    k('T1d khối của món thường có tiêu đề "Topping của món này"', b.tim((e) => e.type === 'h3' && chu1(e) === 'Topping của món này').length === 1);
    const c = mo(mon(TRA, TAO));
    k('T1e món thường, nhóm có topping → thấy chip "Táo đỏ", KHÔNG còn dòng "Chưa có topping"', c.chu().includes('Táo đỏ') && !c.chu().includes('Chưa có topping'));
  });

  muc('A1b · chữ công tắc + chú thích');
  await chay('A1b', async () => {
    const a = mo(mon(TAO));
    const t = a.chu();
    k('T2a công tắc đúng chữ "Bán riêng trong nhóm Topping"', RE_BAN_RIENG.test(t));
    k('T2b chú thích "Khách mua lẻ món này ở tab Topping (quầy và App), không cần kèm ly"', t.includes('Khách mua lẻ món này ở tab Topping (quầy và App), không cần kèm ly'));
    k('T2c không còn chữ cũ "Bán riêng như một món"', !/Bán riêng như một món/.test(t));
    a.tick(RE_BAN_RIENG, true);
    k('T2d bật công tắc → ô "Giá bán riêng (đồng / phần)" hiện (chữ giữ nguyên)', a.chu().includes('Giá bán riêng (đồng / phần)'));
  });

  muc('A2 · "Thêm chi tiết" chỉ còn gập 4 thứ; thứ đang bật vẫn mở sẵn (K5)');
  await chay('A2', async () => {
    const a = mo(mon(TRA));
    const nut = a.tim((e) => e.type === 'button' && /Thêm chi tiết/.test(chu1(e)))[0];
    const mt = nut ? chu1(nut) : '';
    k('T3a mô tả nút còn "bán theo · làm sẵn theo lô · hạn · cho bán khi thiếu"', mt.includes('bán theo · làm sẵn theo lô · hạn · cho bán khi thiếu'), mt);
    k('T3b mô tả nút KHÔNG còn "bán riêng" / "món được thêm" / "ghi chú nhanh"', !!nut && !/bán riêng|món được thêm|ghi chú nhanh/i.test(mt), mt);
    k('T3c món trơn: KhoiCongThuc nhận chiTiet = false (gập)', a.kct().chiTiet === false, js(a.kct().chiTiet));
    // luồng hợp lệ: thứ đang bật không bị giấu
    const ls = mo(mon({ ...TRA, kieu: 'lam_san' }));
    k('T3d món làm sẵn → mở sẵn: không còn nút gập, KhoiCongThuc nhận chiTiet = true', !/Thêm chi tiết/.test(ls.chu()) && ls.kct().chiTiet === true);
    const bt = mo(mon({ ...TRA, kieu: 'pha_tai_cho', cho_ban_thieu: 1 }));
    k('T3e món "cho bán khi thiếu" → mở sẵn', !/Thêm chi tiết/.test(bt.chu()) && bt.kct().chiTiet === true);
    const dv = mo(mon({ ...TRA, unit: 'chai' }));
    k('T3f món bán theo đơn vị lạ ("chai") → mở sẵn', !/Thêm chi tiết/.test(dv.chu()) && dv.kct().chiTiet === true);
    // thứ chỉ thuộc khối Topping không còn mở nút gập
    const co = mo(mon({ ...TRA, topping_cho_mon: [5] }, TAO));
    k('T3g món đã bật topping (co_tp) → nút gập VẪN còn, KhoiCongThuc chiTiet = false', /Thêm chi tiết/.test(co.chu()) && co.kct().chiTiet === false);
    const gc = mo(mon({ ...TRA, ghi_chu_nhanh: ['Ít đá'] }));
    k('T3h món có ghi chú nhanh → nút gập VẪN còn, chiTiet = false', /Thêm chi tiết/.test(gc.chu()) && gc.kct().chiTiet === false);
    const br = mo(mon({ ...TAO, gia_ban_rieng: 8000 }));
    k('T3i topping đã bán riêng → nút gập VẪN còn, chiTiet = false', /Thêm chi tiết/.test(br.chu()) && br.kct().chiTiet === false);
    const them = mo(mon(TAO, { ...TRA, topping_cho_mon: [5] }));
    k('T3j topping có món được thêm → nút gập VẪN còn, chiTiet = false', /Thêm chi tiết/.test(them.chu()) && them.kct().chiTiet === false);
    // bấm nút gập → mở chi tiết, khối Topping vẫn một khối (không nhân đôi)
    const nutBam = a.tim((e) => e.type === 'button' && /Thêm chi tiết/.test(chu1(e)))[0];
    nutBam.props.onClick();
    k('T3l vị trí (phiếu A1): khối Topping SAU Cách pha, TRƯỚC thanh Lưu — cả món thường lẫn món nhóm Topping', js(a.thuTu()) === js(['cach-pha', 'topping', 'thanh-luu'])
      && js(mo(mon(TAO)).thuTu()) === js(['cach-pha', 'topping', 'thanh-luu']), js([a.thuTu(), mo(mon(TAO)).thuTu()]));
    k('T3k bấm "Thêm chi tiết" → nút mất, KhoiCongThuc chiTiet = true, khối Topping vẫn đúng MỘT (h3 "Topping của món này")', !/Thêm chi tiết/.test(a.chu()) && a.kct().chiTiet === true
      && a.tim((e) => e.type === 'h3' && chu1(e) === 'Topping của món này').length === 1);
  });

  muc('A3 · bật bán riêng mà giá trống / 0 → dòng nhắc đỏ');
  await chay('A3', async () => {
    const trong = mo(mon(TAO));
    trong.tick(RE_BAN_RIENG, true);
    k('T4a bật bán riêng, giá trống → có dòng nhắc', trong.chu().includes(NHAC_GIA));
    const khong = mo(mon({ ...TAO, gia_ban_rieng: 0 }));
    k('T4b giá bán riêng 0 → có dòng nhắc', khong.chu().includes(NHAC_GIA));
    const co = mo(mon({ ...TAO, gia_ban_rieng: 15000 }));
    k('T4c giá 15000 → KHÔNG có dòng nhắc', !co.chu().includes(NHAC_GIA));
    const tat = mo(mon(TAO));
    k('T4d chưa bật bán riêng → KHÔNG có dòng nhắc', !tat.chu().includes(NHAC_GIA));
    trong.go(/Giá bán riêng/, '1000');
    k('T4e gõ giá 1000 vào ô → dòng nhắc mất (nhắc chạy theo ô đang gõ)', !trong.chu().includes(NHAC_GIA));
    trong.go(/Giá bán riêng/, '');
    k('T4f xoá giá → dòng nhắc quay lại', trong.chu().includes(NHAC_GIA));
    const dong = trong.tim((e) => e.props && e.props.children === NHAC_GIA)[0];
    k('T4g dòng nhắc dùng lớp đỏ có sẵn kho-loi (kho.css), không style trực tiếp', !!dong && /\bkho-loi\b/.test(dong.props.className || '') && !dong.props.style, js(dong?.props));
    trong.go(/Giá bán riêng/, '1');
    k('T4i giá 1 đồng (ngay trên 0) → KHÔNG nhắc: nhắc chỉ cho trống / 0', !trong.chu().includes(NHAC_GIA));
    k('T4h món thường (không phải topping) → không có dòng nhắc giá', !mo(mon(TRA)).chu().includes(NHAC_GIA));
  });

  muc('A4 · tắt "Đang bán" của món đã lưu → dòng cam');
  await chay('A4', async () => {
    const a = mo(mon(TRA));
    k('T5a món đã lưu đang bán, chưa đụng → KHÔNG có dòng nhắc', !a.chu().includes(NHAC_TAT));
    a.tick(/Đang bán/, false);
    k('T5b bỏ tick "Đang bán" → có dòng "Lưu thì món ẩn khỏi quầy và App"', a.chu().includes(NHAC_TAT));
    const dong = a.tim((e) => e.props && e.props.children === NHAC_TAT)[0];
    k('T5c dòng nhắc dùng lớp cam có sẵn (kho-thieu)', !!dong && /kho-thieu/.test(dong.props.className || ''), js(dong?.props?.className));
    a.tick(/Đang bán/, true);
    k('T5d tick lại → dòng mất', !a.chu().includes(NHAC_TAT));
    const moiMon = mo(MOI());
    moiMon.tick(/Đang bán/, false);
    k('T5e món MỚI (chưa lưu) bỏ tick → KHÔNG có dòng nhắc', !moiMon.chu().includes(NHAC_TAT));
    const tat = mo(mon({ ...TRA, is_active: 0 }));
    k('T5f món vốn đã tắt (is_active = 0) → KHÔNG có dòng nhắc', !tat.chu().includes(NHAC_TAT));
    tat.tick(/Đang bán/, true);
    tat.tick(/Đang bán/, false);
    k('T5g món vốn tắt, bật rồi tắt lại → vẫn KHÔNG nhắc (vì lưu không đổi gì so với đã lưu)', !tat.chu().includes(NHAC_TAT));
    const tp = mo(mon(TAO));
    tp.tick(/Đang bán/, false);
    k('T5h món nhóm Topping đã lưu đang bán, bỏ tick → có dòng nhắc (cùng luật mọi món)', tp.chu().includes(NHAC_TAT));
  });

  muc('A5 · thân gửi đi khi Lưu KHÔNG đổi (số tính tay)');
  await chay('A5', async () => {
    const tp = mo(mon(TAO));
    tp.tick(RE_BAN_RIENG, true); tp.go(/Giá bán riêng/, '15000');
    const g1 = await tp.luu();
    k('T6a topping: bật bán riêng + giá 15000 → PUT /kho/mon/5 body {gia_ban_rieng:15000}', js(g1) === js([['PUT', '/kho/mon/5', { gia_ban_rieng: 15000 }]]), js(g1));
    const th = mo(mon(TRA, TAO));
    th.tick(/Cho thêm topping/, true);
    const chip = th.tim((e) => e.type === 'button' && e.props.className === 'kho-chip' && /Táo đỏ/.test(chu1(e)))[0];
    chip.props.onClick();
    const g2 = await th.luu();
    k('T6b món thường: bật "Cho thêm topping" + tick Táo đỏ → body {topping_cho_mon:[5]}', js(g2) === js([['PUT', '/kho/mon/7', { topping_cho_mon: [5] }]]), js(g2));
    const an = mo(mon(TRA));
    an.tick(/Đang bán/, false);
    const g3 = await an.luu();
    k('T6c tắt Đang bán → body {is_active:0} (dòng nhắc chỉ là chữ, không thêm trường)', js(g3) === js([['PUT', '/kho/mon/7', { is_active: 0 }]]), js(g3));
    const gc = mo(mon(TRA));
    const oGc = () => gc.oVao(gc.tim((e) => e.type === 'div')[0], (e) => e.props.placeholder && /ghi chú nhanh/i.test(e.props.placeholder));
    oGc().props.onChange({ target: { value: 'Ít đá' } });
    oGc().props.onKeyDown({ key: 'Enter' });   // lấy lại ô sau khi gõ — closure của lần vẽ trước còn ô trống
    const g4 = await gc.luu();
    k('T6d món thường: thêm ghi chú nhanh "Ít đá" → body {ghi_chu_nhanh:["Ít đá"]}', js(g4) === js([['PUT', '/kho/mon/7', { ghi_chu_nhanh: ['Ít đá'] }]]), js(g4));
    const ten = mo(mon(TRA));
    ten.oVao(ten.nhan(/Tên món/)).props.onChange({ target: { value: 'Trà đào cam' } });
    const g5 = await ten.luu();
    k('T6e luồng hợp lệ: chỉ đổi tên → body {name} (không kéo theo trường topping nào)', js(g5) === js([['PUT', '/kho/mon/7', { name: 'Trà đào cam' }]]), js(g5));
    const khong = mo(mon(TAO));
    khong.tick(RE_BAN_RIENG, true);
    khong.tick(RE_BAN_RIENG, false);
    k('T6f bật rồi tắt bán riêng (về đúng như đã lưu) → thanh Lưu không có gì để gửi: body {}', js(await khong.luu()) === js([['PUT', '/kho/mon/5', {}]]));
  });

  muc('A7 · THONG-TIN-MON-1 — màn sửa món gắn khối "Thông tin cho khách (App)" đúng props');
  await chay('A7', async () => {
    mo(mon(TRA)).chu();
    const p = globalThis.__THU.cap.ThongTinKhach;
    k('T7a món đã lưu: SuaMon vẽ ThongTinKhach với sp = món đang sửa, duocSua = true', !!p && p.sp?.id === 7 && p.duocSua === true, js(p && { id: p.sp?.id, duocSua: p.duocSua }));
    mo({ ...mon(TRA), duocSua: false }).chu();
    const q = globalThis.__THU.cap.ThongTinKhach;
    k('T7b không có quyền sửa món → duocSua false (khối chỉ xem)', !!q && q.duocSua === false, js(q && q.duocSua));
    mo(MOI()).chu();
    const t = globalThis.__THU.cap.ThongTinKhach;
    k('T7c "Thêm món" (chưa lưu) → sp null (khối báo lưu món trước)', !!t && t.sp === null, js(t && t.sp));
  });

  muc('A8 · COMBO-1d — phần "Bán trên sàn" trong màn sửa món');
  await chay('A8', async () => {
    const cap = (p) => { mo(p).chu(); return globalThis.__THU.cap.BanTrenSan; };
    const a = cap({ ...mon(TRA), hasPermission: (q) => q === 'qt_ho_kenh' });
    k('T8a món đã lưu: đúng món, giá quầy đang gõ, được sửa khi có quyền kênh', !!a && a.bs.loai === 'mon' && a.bs.id === 7 && Number(a.giaQuay) === Number(TRA.price) && a.duocSua === true, js(a && [a.bs.id, a.giaQuay, a.duocSua]));
    k('T8b không có quyền kênh → chỉ xem', cap(mon(TRA))?.duocSua === false);
    k('T8c "Thêm món" → id 0 (món mới tick sẵn)', cap(MOI())?.bs.id === 0);
  });

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

// chữ trong một phần tử (chỉ dùng ở dòng kiểm — cùng cách mở với dungMan)
function chu1(x) { return Array.isArray(x) ? x.map(chu1).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && typeof x === 'object' && x.props ? chu1(x.props.children) : ''; }

main().catch((e) => { console.error('Bài thử sập:', e.stack || e); process.exit(2); });
