#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ LOI-NHO-1 — năm lỗi giao diện từ thử bản sao 21.12:
 *   A màn khách: quầy thấy màn vừa ghép trong ≤ 5 s (không tải lại) · B "Flash" → "Giờ vàng" ở chữ người nhìn thấy ·
 *   C số tiền một kiểu "107.750đ" (máy en-US) · D báo cáo theo đơn vị món, không "túi" cứng · E tặng điểm vượt trần báo trước PIN.
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho:  node cong_cu/thu_LOINHO1.js   (viec/LOI-NHO-1/dot_bien.py chạy bản chép của chính file này)
 *  CÁCH KIỂM (nói thẳng):
 *   A, E — dựng MaGhep.jsx / TangKhach.jsx THẬT bằng esbuild, chạy trên bộ hook tối giản (useState / useEffect CÓ dọn / useCallback / useRef) + đồng hồ GIẢ
 *          (setInterval, Date.now) — đo số lần gọi máy chủ theo thời gian và chữ / nút vẽ ra. KHÔNG dựng React thật, KHÔNG đo máy tính bảng thật.
 *   B, C — nạp THẬT client/src/utils/hoaDon.js (dungHoaDon, docChu, dinhDangTien) + quét nguồn client/src đã bỏ chú thích (mẫu nguy hiểm phải BIẾN MẤT — E11).
 *   D    — máy chủ THẬT (database.js + libsql trên kho tạm, route reports.js) + quét nguồn Reports.jsx.
 *   B9–B13 (Câu hỏi 1 duyệt 22.12) — quét chuỗi server/, đọc câu + mã trong orders.js / nhanDiem.js / HOP_DONG_API_KH.md, chạy THẬT tinhDiemNhanMa và
 *          LY_DO_NGAN (donApp.js, cắt nguyên khối code — không chép công thức).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const SRC = path.join(GOC, 'client', 'src');
const MAY_CHU = path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_loinho1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const KHOA_NV = 'thu_loinho1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_loinho1_kh_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const DOC = (...p) => { try { return fs.readFileSync(path.join(SRC, ...p), 'utf8'); } catch { return ''; } };
// bỏ chú thích khối, dòng, và chú thích cuối dòng (không đụng "https://") — khuôn thu_GIAODIEN6.js
// soát vòng 2: "/*" chỉ là chú thích khi đứng đầu dòng / sau khoảng trắng hay dấu code — chuỗi 'image/*', '*/*' không nuốt cả đoạn code sau nó (ca S1);
// chú thích khối thay bằng đúng số dòng trống (giữ số dòng)
const sach = (s) => s.replace(/(^|[\s;,{}()=[])\/\*[\s\S]*?\*\//g, (m, truoc) => truoc + m.slice(truoc.length).replace(/[^\n]/g, ''))
  .replace(/^\s*\/\/.*$/gm, '').replace(/(^|[ \t;,{}()])\/\/.*$/gm, '$1');
const tepNguon = (thu = SRC, ra = []) => {
  for (const d of fs.readdirSync(thu, { withFileTypes: true })) {
    const p = path.join(thu, d.name);
    if (d.isDirectory()) tepNguon(p, ra); else if (/\.(js|jsx)$/.test(d.name)) ra.push(p);
  }
  return ra;
};
const tuongDoi = (p) => path.relative(SRC, p);

// ── Dựng giao diện thật bằng esbuild, import thay bằng khối giả (khuôn thu_ANHO2.js) ──
async function dung(tep, vo) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: `export * from ${JSON.stringify(tep)}; export { default } from ${JSON.stringify(tep)};`, resolveDir: GOC, loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent', loader: { '.js': 'jsx' },
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }],
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

/** Bộ hook tối giản: effect chạy sau mỗi lượt vẽ khi deps đổi, CÓ hàm dọn (dọn cũ trước khi chạy lại; tháo = dọn hết).
 *  MỘT đối tượng R (module đã dựng giữ nó) — mỗi lần dựng (taoHook) chỉ đổi bộ nhớ hook HIỆN TẠI mà R đọc. */
let H = null;
function taoHook() {
  const cua = { s: [], i: 0, fx: [] };
  H = cua;
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, {
    jsxs: R.jsx,
    useRef: (d) => slot(() => ({ current: d })),
    useCallback(f, deps) { const s = slot(() => ({})); if (!('f' in s) || khac(s.deps, deps)) { s.f = f; s.deps = deps; } return s.f; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useEffect(fn, deps) {
      const s = slot(() => ({}));
      if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) {
        s.deps = deps;
        H.fx.push(() => { if (s.don) s.don(); const d = fn(); s.don = typeof d === 'function' ? d : null; });
      }
    },
  });
  return {
    R,
    ve(f) { H = cua; H.i = 0; const c = f(); for (const fn of H.fx.splice(0)) fn(); return c; },
    thao() { for (const s of cua.s) if (s && s.don) { s.don(); s.don = null; } },
  };
}
const duyet = (x, f, ra = []) => {
  if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra));
  else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); }
  return ra;
};
const chuCay = (x) => (Array.isArray(x) ? x.map(chuCay).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && x.props ? chuCay(x.props.children) : '');
const xa = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };
const LUCIDE = 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });';

// ═══════════════════════════════════════════════════════════════════════════
//  A · màn khách — nhịp hỏi khi chờ ghép
// ═══════════════════════════════════════════════════════════════════════════
async function phanA() {
  muc('A · màn khách: ghép xong quầy biết trong ≤ 5 s, không tải lại; nhịp tắt khi rời màn; đã ghép thì về nhịp cũ');
  const hk = taoHook();
  globalThis.__LN = { R: hk.R };
  const M = await dung(path.join(SRC, 'pages', 'ManKhach', 'MaGhep.jsx'), {
    react: 'module.exports = globalThis.__LN.R;', 'react/jsx-runtime': 'module.exports = globalThis.__LN.R;', 'lucide-react': LUCIDE,
    'utils/api': `const g = (ten) => (...a) => globalThis.__LN.api(ten, ...a);
      export const manKhachApi = new Proxy({}, { get: (_, p) => g(p) });`,
    '/luu': 'export const docQuayId = () => globalThis.__LN.quay || ""; export const ghiQuayId = (v) => { globalThis.__LN.quay = v; };',
  });
  // đồng hồ giả: setInterval / clearInterval / Date.now (setTimeout của bài để nguyên)
  const DH = { now: 0, ds: new Map(), id: 0 };
  const thatSI = globalThis.setInterval, thatCI = globalThis.clearInterval, thatNow = Date.now;
  globalThis.setInterval = (f, ms) => { const id = ++DH.id; DH.ds.set(id, { f, ms, next: DH.now + ms }); return id; };
  globalThis.clearInterval = (id) => { DH.ds.delete(id); };
  Date.now = () => DH.now;
  try {
    /** Một lần dựng: máy chủ giả trả `ghep` (danh sách màn) — đổi được giữa chừng. */
    const lan = async ({ ghep = [], moKhi } = {}) => {
      const h = taoHook();
      globalThis.__LN.R = h.R;   // module đọc globalThis.__LN.R lúc gọi hook
      Object.assign(DH, { now: 0, ds: new Map() });
      const goi = [];
      const S = { ghep, moKhi };
      globalThis.__LN.quay = '';
      globalThis.__LN.api = async (ten, ...a) => {
        goi.push({ ten, t: DH.now, a });
        return { success: true, quay_id: 'q1', ma: ten === 'doiMa' ? '654321' : '123456', ma_het_han: '2026-12-21T10:10:00', may: S.ghep.map((t, i) => ({ id: i + 1, ten: t })) };
      };
      const Vo = () => { const mk = M.useQuayManKhach(); return M.default({ q: mk.q, lamMoi: mk.lamMoi, moKhi: S.moKhi }); };
      let cay = h.ve(Vo);
      const lai = async () => { await xa(); cay = h.ve(Vo); await xa(); cay = h.ve(Vo); };
      await lai();
      const tien = async (ms) => {   // chạy đồng hồ tới DH.now + ms, mỗi nhịp xong thì vẽ lại (effect đổi nhịp như React thật)
        const den = DH.now + ms;
        for (;;) {
          let sm = null;
          for (const [id, t] of DH.ds) if (t.next <= den && (!sm || t.next < sm[1].next)) sm = [id, t];
          if (!sm) break;
          DH.now = sm[1].next; sm[1].next += sm[1].ms;
          sm[1].f();
          await lai();
        }
        DH.now = den;
        await lai();
      };
      const nut = () => duyet(cay, (e) => e.type === 'button' && e.props['aria-label'] === 'Ghép màn khách')[0];
      const bam = async (e) => { e.props.onClick(); await lai(); };
      return {
        S, goi, tien, lai, bam, nut,
        hoi: (tu, den) => goi.filter((g) => g.ten === 'moQuay' && g.t > tu && g.t <= den).length,
        chu: () => chuCay(cay),
        huyHieu: () => chuCay(duyet(cay, (e) => e.type === 'i' && /bh-nut-bd-so/.test(e.props.className || ''))),
        nutChu: (t) => duyet(cay, (e) => e.type === 'button' && chuCay(e) === t)[0],
        nhip: () => DH.ds.size,
        thao: () => h.thao(),
        gio: () => DH.now,
      };
    };

    // A1 khung MỞ, máy tính bảng ghép lúc 3 s → tới 5 s quầy hiện "Đã ghép" + huy hiệu, không tải lại
    {
      const x = await lan();
      await x.bam(x.nut());
      await x.tien(3000); x.S.ghep = ['Máy A']; await x.tien(2000);
      k('A1 khung mã đang mở, ghép lúc 3 s → tới 5 s quầy hiện "Đã ghép: Máy A" + huy hiệu 1 (hỏi lại máy chủ, không tải lại)',
        /Đã ghép: Máy A/.test(x.chu()) && x.huyHieu() === '1' && x.hoi(0, 5000) >= 1, `hỏi trong 5 s: ${x.hoi(0, 5000)} · huy hiệu "${x.huyHieu()}" · ${x.chu().slice(-40)}`);
      x.thao();
      k('A3 rời màn khi khung đang mở (đang hỏi mau) → không còn nhịp nào chạy (không rò setInterval)', x.nhip() === 0, `còn ${x.nhip()} nhịp`);
    }
    // A2 đóng khung TRƯỚC khi ghép (đọc mã xong đóng lại) → vẫn biết trong ≤ 5 s
    {
      const x = await lan();
      await x.bam(x.nut()); await x.tien(1000); await x.bam(x.nut());
      const dong = !/Ghép màn khách/.test(x.chu().replace('Màn khách', ''));
      await x.tien(19000); x.S.ghep = ['Máy B']; await x.tien(5000);
      k('A2 mở khung, đóng lại lúc 1 s (chưa ghép), máy tính bảng ghép lúc 20 s → tới 25 s huy hiệu 1', dong && x.huyHieu() === '1',
        `khung đóng: ${dong} · huy hiệu "${x.huyHieu()}" · hỏi 20–25 s: ${x.hoi(20000, 25000)}`);
      x.thao();
      k('A3b rời màn khi đã đóng khung → 0 nhịp', x.nhip() === 0, `còn ${x.nhip()} nhịp`);
    }
    // A4 đã ghép sẵn, khung đóng, không ai mở: không hỏi thêm (không tăng tải)
    {
      const x = await lan({ ghep: ['Máy A'] });
      await x.tien(230000);
      k('A4 đã ghép, khung đóng: 3 phút 50 s KHÔNG hỏi thêm máy chủ (chỉ lần mở màn)', x.hoi(0, 230000) === 0 && x.goi.length === 1, `hỏi: ${x.hoi(0, 230000)} · tổng gọi ${x.goi.length}`);
      x.thao();
    }
    // A5 đã ghép: mở rồi đóng khung → về nhịp cũ ngay
    {
      const x = await lan({ ghep: ['Máy A'] });
      await x.bam(x.nut()); await x.tien(1000); await x.bam(x.nut());
      const t = x.gio();
      await x.tien(60000);
      k('A5 đã ghép, mở rồi đóng khung → 60 s sau đóng KHÔNG hỏi thêm (về nhịp 4 phút)', x.hoi(t, t + 60000) === 0, `hỏi: ${x.hoi(t, t + 60000)}`);
      x.thao();
    }
    // A6 đóng khung khi chưa ghép: hỏi mau tối đa 10 phút (= hạn mã) rồi thôi
    {
      const x = await lan();
      await x.bam(x.nut()); await x.bam(x.nut());
      await x.tien(60000);
      const dau = x.hoi(0, 60000);
      await x.tien(600000 - 60000 + 10000);   // tới 10 phút 10 s
      const t = x.gio();
      await x.tien(100000);                   // 10:10 → 11:50 (nhịp 4 phút rơi vào 8:00 và 12:00 — ngoài khoảng)
      k('A6 đóng khung lúc chưa ghép: phút đầu vẫn hỏi mau (≥ 10 lần) · quá 10 phút (hạn mã) thì thôi: 10:10 → 11:50 không hỏi',
        dau >= 10 && x.hoi(t, t + 100000) === 0, `phút đầu ${dau} lần · sau 10 phút ${x.hoi(t, t + 100000)} lần`);
      x.thao();
    }
    // A7 (K5) chưa ghép, không ai mở khung: không hỏi mau
    {
      const x = await lan();
      await x.tien(230000);
      k('A7 chưa từng mở khung (quầy bán bình thường, chưa ghép): 3 phút 50 s không hỏi mau', x.hoi(0, 230000) === 0, `hỏi ${x.hoi(0, 230000)} lần`);
      x.thao();
    }
    // A8 (K5) nhịp 4 phút cũ vẫn còn (mã hết hạn tự đổi)
    {
      const x = await lan({ ghep: ['Máy A'] });
      await x.tien(240000);
      k('A8 nhịp 4 phút cũ còn nguyên: đúng lúc 4:00 hỏi lại (mã còn hạn / tự đổi khi hết hạn)', x.hoi(239999, 240000) === 1, `lúc 4:00: ${x.hoi(239999, 240000)}`);
      x.thao();
    }
    // A9 (K5) nút Đổi mã
    {
      const x = await lan();
      await x.bam(x.nut());
      const n = x.nutChu('Đổi mã');
      if (n) await x.bam(n);
      const d = x.goi.filter((g) => g.ten === 'doiMa');
      k('A9 "Đổi mã" vẫn gọi doiMa(quay_id) đúng một lần, hiện mã mới', !!n && d.length === 1 && d[0].a[0] === 'q1' && /654321/.test(x.chu()), `nút ${!!n} · doiMa ${JSON.stringify(d.map((g) => g.a))}`);
      x.thao();
    }
    // A10 menu "Thêm › Màn khách" (moKhi) mở khung → cũng hỏi mau
    {
      const x = await lan({ moKhi: 1 });
      await x.tien(2000); x.S.ghep = ['Máy C']; await x.tien(3000);
      k('A10 menu Thêm › Màn khách mở sẵn khung → ghép lúc 2 s, tới 5 s thấy "Đã ghép: Máy C"', /Đã ghép: Máy C/.test(x.chu()), `hỏi 0–5 s: ${x.hoi(0, 5000)}`);
      x.thao();
    }
    // A11 (soát vòng 1) khung để MỞ cả ca khi đã ghép: hỏi mau tối đa 10 phút từ lần mở (= hạn mã) rồi về nhịp 4 phút — không 900 lần / giờ
    {
      const x = await lan({ ghep: ['Máy A'] });
      await x.bam(x.nut());
      await x.tien(60000);
      const dau = x.hoi(0, 60000);
      await x.tien(600000 - 60000 + 10000);   // tới 10:10, khung vẫn mở
      const t = x.gio();
      await x.tien(100000);                   // 10:10 → 11:50 (nhịp 4 phút ở 8:00 và 12:00 — ngoài khoảng)
      k('A11 đã ghép, khung để MỞ: phút đầu hỏi mau (≥ 10 lần) · quá 10 phút thì thôi: 10:10 → 11:50 không hỏi, chỉ còn nhịp 4 phút, khung vẫn hiện mã',
        dau >= 10 && x.hoi(t, t + 100000) === 0 && x.nhip() === 1 && /123456/.test(x.chu()), `phút đầu ${dau} lần · sau 10 phút ${x.hoi(t, t + 100000)} lần · ${x.nhip()} nhịp`);
      x.thao();
    }
  } finally {
    globalThis.setInterval = thatSI; globalThis.clearInterval = thatCI; Date.now = thatNow;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
//  B · "Flash" → "Giờ vàng" · C · một kiểu số tiền
// ═══════════════════════════════════════════════════════════════════════════
async function phanBC() {
  const HD = await import(pathToFileURL(path.join(SRC, 'utils', 'hoaDon.js')).href);
  muc('B · chữ người nhìn thấy gọi là "Giờ vàng" (tên khoá / cột / mã lỗi nội bộ giữ nguyên)');
  k('B1 chữ mặc định dòng giảm trên bill: "Giảm Giờ vàng" (khoá invoice_chu_giam_flash giữ tên)', HD.CHU_MAC_DINH.giam_flash === 'Giảm Giờ vàng', JSON.stringify(HD.CHU_MAC_DINH.giam_flash));
  const tinBill = (st) => JSON.stringify(HD.dungHoaDon(HD.MAU_XEM_TRUOC.find((m) => m.khoa === 'flash').hd, st));
  const b2 = tinBill({});
  k('B2 tờ in THẬT (dungHoaDon, mẫu đơn Giờ vàng, Cài đặt trống): có "Giảm Giờ vàng", không chữ "Flash"', b2.includes('Giảm Giờ vàng') && !/Flash/.test(b2), (b2.match(/[^"]*Flash[^"]*/) || [''])[0]);
  const nhan = HD.NHOM_CHU.flatMap(([, ds]) => ds).find(([kk]) => kk === 'giam_flash');
  const mau = HD.MAU_XEM_TRUOC.find((m) => m.khoa === 'flash');
  k('B3 Cài đặt › In bill: nhãn ô "Dòng giảm Giờ vàng", mẫu xem trước "Đơn Giờ vàng"', nhan?.[1] === 'Dòng giảm Giờ vàng' && mau?.nhan === 'Đơn Giờ vàng', `${nhan?.[1]} · ${mau?.nhan}`);
  // B4 quét chữ: chuỗi trong nháy + chữ JSX (giữa > và <, kể cả đứng cạnh biểu thức {…} — soát vòng 1) có "Flash" — sau khi bỏ chú thích
  const lo = [];
  const chuFlash = (t) => /(^|[^A-Za-z0-9_$])Flash/.test(t);   // chữ "Flash" đứng riêng — tên biến kiểu laFlash không tính
  for (const p of tepNguon()) {
    // ngoại lệ DUY NHẤT: dòng hằng CHU_MAC_DINH_CU (hoaDon.js) — chữ mặc định CŨ để SO và đổi sang chữ mới, không bao giờ hiện ra (B5 khoá hành vi)
    const s = sach(fs.readFileSync(p, 'utf8')).replace(/^export const CHU_MAC_DINH_CU = \{ giam_flash: 'Giảm Flash sale' \};[ \t]*$/m, '');
    for (const m of s.matchAll(/'[^'\n]*'|"[^"\n]*"|`[^`\n]*`/g)) if (chuFlash(m[0].replace(/\$\{[^}]*\}/g, ''))) lo.push(`${tuongDoi(p)}: ${m[0].slice(0, 40)}`);
    const jsx = s.replace(/'[^'\n]*'|"[^"\n]*"|`[^`\n]*`/g, "''").replace(/\{[^{}\n]*\}/g, ' ');   // bỏ chuỗi (đã quét) + biểu thức {…} trong chữ JSX
    for (const m of jsx.matchAll(/>[^<>{}\n]*</g)) if (chuFlash(m[0])) lo.push(`${tuongDoi(p)}: ${m[0].slice(0, 40)}`);
  }
  k('B4 client/src: không còn chữ "Flash" người nhìn thấy (chuỗi / chữ JSX, đã bỏ chú thích)', lo.length === 0, `${lo.length} chỗ: ${lo.join(' | ')}`);
  const bm = HD.dungHoaDon(mau.hd, { invoice_chu_giam_flash: 'Giảm Flash sale' });
  k('B5 quầy đã LƯU đúng chữ mặc định cũ "Giảm Flash sale" → bill in "Giảm Giờ vàng" (docChu đọc thành chữ mới; Cài đặt hiện chữ mới)',
    JSON.stringify(bm).includes('Giảm Giờ vàng') && !/Flash/.test(JSON.stringify(bm)) && HD.docChu({ invoice_chu_giam_flash: 'Giảm Flash sale' }).chu.giam_flash === 'Giảm Giờ vàng',
    HD.docChu({ invoice_chu_giam_flash: 'Giảm Flash sale' }).chu.giam_flash);
  const giu = ['KM giờ trưa', 'Giảm Flash 20%', 'giảm flash sale', 'Giảm Flash sale '].map((v) => HD.docChu({ invoice_chu_giam_flash: v }).chu.giam_flash);
  k('B6 (K5) chữ chủ quán TỰ gõ khác mặc định cũ → giữ nguyên (kể cả có chữ Flash, khác hoa thường / dấu cách)',
    JSON.stringify(giu) === JSON.stringify(['KM giờ trưa', 'Giảm Flash 20%', 'giảm flash sale', 'Giảm Flash sale ']), JSON.stringify(giu));
  const od = fs.readFileSync(path.join(MAY_CHU, 'routes', 'orders.js'), 'utf8');
  k('B7 máy chủ: câu lỗi lệch tổng tiền ở quầy (chỉ quầy thấy — App nhận câu rút gọn "không khớp tổng") ghi "đang áp dụng Giờ vàng", không còn "áp dụng Flash sale"',
    od.includes("' — đang áp dụng Giờ vàng, vui lòng tải lại giỏ hàng rồi thử lại.'") && !/áp dụng Flash sale/.test(od) && od.includes('không khớp tổng đơn hàng thật'),
    (od.match(/đang áp dụng [^,]*/) || [''])[0]);
  // B9 (Câu hỏi 1 duyệt 22.12) quét server/: chuỗi có khoảng trắng chứa chữ "flash" đứng riêng (flash_… là tên cột) — câu người dùng / App có thể thấy
  const loMC = [];
  for (const p of tepNguon(MAY_CHU).filter((f) => !f.split(path.sep).includes('node_modules'))) {
    sach(fs.readFileSync(p, 'utf8')).split('\n').forEach((dong, i) => {
      if (/console\.(log|error|warn|info)\(/.test(dong)) return;   // log máy chủ — người dùng không thấy
      if (dong.trim() === "['invoice_chu_giam_flash', 'Giảm Flash sale'],") return;   // chữ gieo sẵn database.js (ngoài Phạm vi) — B5/B8: bill đọc thành chữ mới
      for (const m of dong.matchAll(/'[^'\n]*'|"[^"\n]*"|`[^`\n]*`/g)) {
        if (/\s/.test(m[0]) && /(^|[^A-Za-z0-9_$])flash(?![A-Za-z0-9_])/i.test(m[0])) loMC.push(`${path.relative(MAY_CHU, p)}: ${m[0].slice(0, 50)}`);
      }
    });
  }
  k('B9 server/: không còn chữ "flash" trong câu người dùng / App thấy (đã bỏ chú thích; trừ log và chữ gieo sẵn cũ của database.js)', loMC.length === 0,
    `${loMC.length} chỗ: ${loMC.join(' | ')}`);
  k('B10 máy chủ: câu voucher % lúc Giờ vàng ở POST /orders và ở xét voucher (mã VOUCHER_PHAN_TRAM_FLASH giữ nguyên) ghi "Đang Giờ vàng"',
    od.includes('error: "Đang Giờ vàng — chỉ dùng được voucher/giảm giá kiểu TIỀN, không dùng kiểu %."')
    && od.includes('["VOUCHER_PHAN_TRAM_FLASH", "Đang Giờ vàng — chỉ dùng được voucher giảm tiền, không dùng voucher %"]'),
    (od.match(/"Đang [^"]*voucher[^"]*"/g) || []).join(' | '));
  const hdKH = fs.readFileSync(path.join(GOC, 'HOP_DONG_API_KH.md'), 'utf8');
  const cauDiem = (fs.readFileSync(path.join(MAY_CHU, 'utils', 'nhanDiem.js'), 'utf8').match(/loi\(400, 'DON_FLASH_KHONG_DIEM', '([^']+)'\)/) || [])[1];
  k('B11 hợp đồng /api/kh: PHIEN_BAN 75 (dòng đầu + khối máy đọc — SUA-TIEN-1 v67 + KHOA-KH-1 v68 + CT-1b v69 + KH-THEM-TT-1 v70 + FACEID-1 v71 + TIEN-THUA-2 v72 + OTP-QUAY-2 v73 + COMBO-1c v74 + KH-THEM-TT-2 v75 tăng sau v66), nhật ký v66 ghi LOI-NHO-1, câu DON_FLASH_KHONG_DIEM chép ĐÚNG câu code "… Giờ vàng …", hết câu cũ',
    /^PHIEN_BAN: 75$/m.test(hdKH) && /"phien_ban": 75,/.test(hdKH) && /^- v66 · [^\n]*LOI-NHO-1/m.test(hdKH)
    && cauDiem === 'Đơn có giảm Giờ vàng không được cộng điểm.' && hdKH.includes('`DON_FLASH_KHONG_DIEM` "' + cauDiem + '"') && !/Flash sale không được cộng điểm/.test(hdKH),
    `${(hdKH.match(/^PHIEN_BAN: \d+$/m) || [''])[0]} · code: ${cauDiem}`);
  // S1 (soát vòng 2) chính hàm bỏ chú thích của bài này: chuỗi có "/*" ('image/*') KHÔNG được nuốt đoạn code sau nó — B4 / B9 / C1 / C4 / C5 quét trên kết quả hàm này
  const s1 = sach("const a = 'image/*'; const b = 'Đang flash sale';\nconst c = '*/*';\n/* chú\nthích */ const d = 1; // đuôi\n  {/* jsx */}");
  k('S1 hàm sach của bài: giữ chuỗi \'image/*\' và code sau nó, bỏ chú thích khối / dòng, giữ số dòng',
    s1.includes("'Đang flash sale'") && s1.includes("const c = '*/*';") && !/chú|thích|đuôi|jsx/.test(s1) && s1.includes('const d = 1;') && s1.split('\n').length === 5, JSON.stringify(s1));

  muc('C · số tiền / số điểm: MỘT kiểu "107.750đ" dù máy đặt ngôn ngữ nào');
  const sai = [];
  for (const p of tepNguon()) {
    const s = sach(fs.readFileSync(p, 'utf8'));
    for (const m of s.matchAll(/(toLocaleString|Intl\.NumberFormat)\(([^)]*)\)/g)) if (!/^\s*['"]vi-VN['"]/.test(m[2])) sai.push(`${tuongDoi(p)}: ${m[0]}`);
  }
  k('C1 client/src: 0 lời gọi toLocaleString / Intl.NumberFormat KHÔNG truyền "vi-VN" (theo máy người dùng → "107,750đ")', sai.length === 0, `${sai.length} chỗ: ${sai.join(' | ')}`);
  const saiMc = [];   // C4 (soát vòng 1): câu máy chủ trả ra màn hình cũng theo vi-VN — Node không đặt ngôn ngữ thì toLocaleString() ra "107,750"
  for (const p of tepNguon(MAY_CHU)) {
    const s = sach(fs.readFileSync(p, 'utf8'));
    // nguy hiểm = KHÔNG truyền ngôn ngữ (theo máy chạy). Ngôn ngữ cố định khác vi-VN ('sv-SE' + múi giờ: ngày giờ dạng ISO — helpers.getNow) là chủ ý
    for (const m of s.matchAll(/(toLocaleString|Intl\.NumberFormat)\(([^)]*)\)/g)) if (!/^\s*['"][a-z]{2}-[A-Z]{2}['"]/.test(m[2])) saiMc.push(`${path.relative(MAY_CHU, p)}: ${m[0]}`);
  }
  k('C4 server/: 0 lời gọi toLocaleString / Intl.NumberFormat KHÔNG truyền ngôn ngữ (theo máy → "107,750đ" ở câu lỗi / báo xong: số dư, đền, hoàn, mã giảm)', saiMc.length === 0,
    `${saiMc.length} chỗ: ${saiMc.join(' | ')}`);
  const goc = Number.prototype.toLocaleString;
  Number.prototype.toLocaleString = function (loc, o) { return goc.call(this, loc === undefined ? 'en-US' : loc, o); };   // máy đặt en-US
  let c2;
  try { c2 = [HD.dinhDangTien(107750), HD.dinhDangTien(1234567), HD.dinhDangTien(0), HD.dinhDangTien(-5000)]; } finally { Number.prototype.toLocaleString = goc; }
  k('C2 máy đặt en-US: hàm chung dinhDangTien(107750) = "107.750đ" (1.234.567đ · 0đ · −5.000đ)', JSON.stringify(c2) === JSON.stringify(['107.750đ', '1.234.567đ', '0đ', '−5.000đ']), JSON.stringify(c2));
  // mỗi file: import từ utils/hoaDon + ĐÚNG chỗ từng tự định dạng nay là hàm chung (biến cũ gán thẳng dinhDangTien / gọi thẳng) — không còn hàm "+ 'đ'" riêng
  const TEP_C = { 'pages/Orders.jsx': /const formatPrice = dinhDangTien;/, 'pages/Refunds.jsx': /const formatPrice = dinhDangTien;/,
    'pages/Customers.jsx': /const formatMoney = dinhDangTien;/, 'pages/DiscountCodes.jsx': /const formatPrice = dinhDangTien;/,
    'pages/Reports.jsx': /const formatPrice = dinhDangTien;/, 'pages/Settings.jsx': /\{dinhDangTien\(pkg\.price\)\}/,
    'components/ViKhach.jsx': /const tien = dinhDangTien;[\s\S]*\$\{tien\(so\)\}[\s\S]*\$\{tien\(r\.balance\)\}[\s\S]*\$\{tien\(parseInt\(nhap\.amount/,
    'utils/api.js': /Số dư: \$\{dinhDangTien\(soDu\)\}/ };
  const khong = Object.entries(TEP_C).filter(([f, mau]) => { const s = sach(DOC(f));
    return !/import\s*\{[^}]*\bdinhDangTien\b[^}]*\}\s*from\s*['"]\.{1,2}\/(utils\/)?hoaDon(\.js)?['"]/.test(s) || !mau.test(s); }).map(([f]) => f);
  k('C3 tám file từng gọi toLocaleString() dùng LẠI dinhDangTien của utils/hoaDon.js ở đúng chỗ đó (không viết hàm thứ hai)', khong.length === 0, khong.join(', '));
  // C5–C7 (soát vòng 2) số ĐIỂM cũng "1.250" — phiếu C: "mọi số tiền / số điểm … dấu chấm hàng nghìn", MỘT hàm chung (dinhDangSo; dinhDangTien = dinhDangSo + "đ")
  const tranDiem = [];
  for (const p of tepNguon()) {
    for (const m of sach(fs.readFileSync(p, 'utf8')).matchAll(/\$?\{([^{}\n]+)\}\s*điểm/g)) {
      const t = m[1].trim();
      if (/^dinhDangSo\(.*\)$/.test(t) || /\.toLocaleString\('vi-VN'\)$/.test(t)) continue;
      if (tuongDoi(p) === path.join('utils', 'hoaDon.js') && t === 'diem') continue;   // chỗ trống {diem} của mẫu chữ bill — điền bằng soDiem (C7)
      if (tuongDoi(p) === path.join('pages', 'Settings.jsx') && t === 'String(tranTang).trim()') continue;   // nhắc lại ĐÚNG chữ chủ quán vừa gõ ở ô
      tranDiem.push(`${tuongDoi(p)}: ${m[0].slice(0, 50)}`);
    }
    // vòng sửa 4 (soát vòng 3): TRƯỜNG điểm in ra kèm đơn vị TIỀN "đ" (Settings › Kho quà từng in "{r.points_cost} đ") — số điểm vừa trần vừa sai đơn vị
    for (const m of sach(fs.readFileSync(p, 'utf8')).matchAll(/\{([^{}\n]*\b(?:points_cost|points|so_diem|diem)\b[^{}\n]*)\}\s*đ(?![\p{L}])/gu)) {
      tranDiem.push(`${tuongDoi(p)}: ${m[0].slice(0, 50)} (số điểm gắn "đ")`);
    }
  }
  k('C5 client/src: số đứng NGAY trước chữ "điểm" ("{…} điểm" / "${…} điểm") qua dinhDangSo, và không trường điểm (points/diem/so_diem/points_cost) nào in kèm "đ"'
    + ' — KHÔNG phủ: nhãn đứng trước số (ô Điểm thẻ khách canh riêng ở C6), biểu thức có ngoặc nhọn lồng', tranDiem.length === 0,
    `${tranDiem.length} chỗ: ${tranDiem.join(' | ')}`);
  // C5b (vòng sửa 4): gọi dinhDangSo thì phải import từ utils/hoaDon — một hàm "dinhDangSo" tự viết trong file là marker suông, C5 không phân biệt được
  const khongNhap = tepNguon().filter((p) => tuongDoi(p) !== path.join('utils', 'hoaDon.js')).filter((p) => {
    const s = sach(fs.readFileSync(p, 'utf8'));
    return /\bdinhDangSo\(/.test(s) && !/import\s*\{[^}]*\bdinhDangSo\b[^}]*\}\s*from\s*['"](\.{1,2}\/)+(utils\/)?hoaDon(\.js)?['"]/.test(s);
  }).map(tuongDoi);
  const coGoiSo = tepNguon().filter((p) => /\bdinhDangSo\(/.test(sach(fs.readFileSync(p, 'utf8')))).length;
  k('C5b client/src: mọi file gọi dinhDangSo đều import nó từ utils/hoaDon (không file nào tự viết hàm cùng tên)', khongNhap.length === 0 && coGoiSo >= 9,
    `thiếu import: ${khongNhap.join(', ')} · ${coGoiSo} file gọi`);
  k('C8 Cài đặt › Kho quà: cột "Giá điểm" in dinhDangSo(r.points_cost) + " điểm" (trước: "{r.points_cost} đ" — số trần, đơn vị tiền)',
    /\{dinhDangSo\(r\.points_cost\)\} điểm<\/td>/.test(sach(DOC('pages', 'Settings.jsx'))) && !/\{r\.points_cost\} đ/.test(sach(DOC('pages', 'Settings.jsx'))));
  k('C6 Khách › thẻ khách: ô "Điểm" hiện dinhDangSo(kh.points) (trước: {kh.points || 0} số trần)', /\{dinhDangSo\(kh\.points\)\}<\/b>/.test(sach(DOC('pages', 'Customers.jsx'))),
    (sach(DOC('pages', 'Customers.jsx')).match(/nhanO\}>Điểm<\/div><b[^>]*>[^<]*/) || [''])[0].slice(-40));
  const c7so = typeof HD.dinhDangSo === 'function' ? [1250, -1250, 0, 999, 1234567.4, '12a'].map((n) => HD.dinhDangSo(n)) : null;
  const xem = (khoa) => HD.MAU_XEM_TRUOC.find((x) => x.khoa === khoa).hd;
  const c7q = JSON.stringify(HD.dungHoaDon({ ...xem('quen'), diem: { truoc: 1300, doi_qua: 0, cong: -50, hien_co: 1250 } }, {}));
  const c7l = JSON.stringify(HD.dungHoaDon({ ...xem('le'), ma_nhan_diem: { ...xem('le').ma_nhan_diem, diem: 1500 } }, {}));
  k('C7 dinhDangSo: 1.250 · −1.250 · 0 · 999 · 1.234.567 · 0; bill: điểm trước 1.300 · cộng -50 (dấu trừ cũ) · hiện có 1.250 · ô mã "+1.500 điểm"',
    JSON.stringify(c7so) === JSON.stringify(['1.250', '−1.250', '0', '999', '1.234.567', '0'])
    && ['"1.300"', '"-50"', '"1.250"', '+1.500 điểm'].every((x) => c7q.includes(x) || c7l.includes(x)) && !/1250|1500/.test(c7q + c7l),
    `${JSON.stringify(c7so)} · ${(c7q.match(/"tien":"[-+]?[\d.]+"/g) || []).join(' ')} · ${(c7l.match(/[^"]*điểm[^"]*/) || [''])[0]}`);
}

// ═══════════════════════════════════════════════════════════════════════════
//  D · báo cáo theo đơn vị món
// ═══════════════════════════════════════════════════════════════════════════
async function phanD() {
  muc('D · Báo cáo › Sản phẩm bán chạy: đơn vị của món (ly / hũ…), không "túi" cứng');
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  let sv;
  try {
    await db.initDatabase();
    const app = express();
    app.use(express.json());
    app.use('/api/pos/reports', require(path.join(MAY_CHU, 'routes', 'reports.js')));
    app.use('/api/pos/rewards', require(path.join(MAY_CHU, 'routes', 'rewards.js')));   // E8
    sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
    const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
    const tk = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
    const NGAY = '2026-12-20';
    const don = async (code, dong) => {
      await db.run(`INSERT INTO pos_orders (code, status, payment_status, payment_method, subtotal, total, cash_amount, created_at)
        VALUES (?, 'completed', 'paid', 'cash', ?, ?, ?, ?)`, [code, 1, 1, 1, NGAY + 'T09:00:00']);
      const o = await db.queryOne('SELECT id FROM pos_orders WHERE code = ?', [code]);
      for (const [pid, ten, sl, dv] of dong) {
        await db.run(`INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, unit)
          VALUES (?, ?, ?, ?, ?, 1000, ?, ?)`, [o.id, pid, 'M' + pid, ten, sl, sl * 1000, dv]);
      }
    };
    await don('LN1-A', [[9001, 'Trà sen', 3, 'ly'], [9002, 'Mật ong', 2, 'hũ']]);
    await don('LN1-B', [[9001, 'Trà sen', 1, 'ly']]);
    const r = await fetch(`http://127.0.0.1:${sv.address().port}/api/pos/reports/daily?date=${NGAY}`, { headers: { Authorization: 'Bearer ' + tk } });
    const j = await r.json();
    noiLai();
    const top = (j.top_products || []).map((p) => [p.product_name, Number(p.total_quantity), p.unit]);
    k('D1 máy chủ GET /reports/daily: top_products mang `unit` của dòng bán — Trà sen 4 ly · Mật ong 2 hũ (trường cũ giữ nguyên)',
      r.status === 200 && JSON.stringify(top) === JSON.stringify([['Trà sen', 4, 'ly'], ['Mật ong', 2, 'hũ']]), `HTTP ${r.status} · ${JSON.stringify(top)}`);
    // E8 (soát vòng 1) trần màn Tặng đọc = trần cổng tặng dùng (tranTang): chưa cài → mặc định, giá trị lạ → mặc định, giá trị đúng → giá trị đó
    const { tranTang } = require(path.join(MAY_CHU, 'viec', 'tangTay.js'));
    const e8 = [];
    for (const v of [null, '50', '50.0']) {
      await db.run("DELETE FROM pos_settings WHERE key = 'tang_tay_diem_toi_da'");
      if (v != null) await db.run("INSERT INTO pos_settings (key, value) VALUES ('tang_tay_diem_toi_da', ?)", [v]);
      const rm = await fetch(`http://127.0.0.1:${sv.address().port}/api/pos/rewards/mau`, { headers: { Authorization: 'Bearer ' + tk } });
      e8.push([v, rm.status, (await rm.json()).tran_diem, await tranTang({ queryOne: db.queryOne })]);
    }
    await db.run("DELETE FROM pos_settings WHERE key = 'tang_tay_diem_toi_da'");
    noiLai();
    k('E8 máy chủ GET /rewards/mau trả tran_diem = trần cổng tặng chặn (tranTang): chưa cài → 100 · "50" → 50 · "50.0" (dữ liệu cũ) → 100',
      JSON.stringify(e8.map((x) => [x[1], x[2]])) === JSON.stringify([[200, 100], [200, 50], [200, 100]]) && e8.every((x) => x[2] === x[3]), JSON.stringify(e8));
    // B8 (soát vòng 1) bill App KH (server/utils/dongHoaDon.js nạp THẲNG client/src/utils/hoaDon.js) — Cài đặt còn chữ gieo sẵn cũ (database.js) → "Giảm Giờ vàng"
    imLang();
    await db.run(`INSERT INTO pos_orders (code, status, payment_status, payment_method, subtotal, total, cash_amount, flash_discount, created_at)
      VALUES ('LN1-F', 'completed', 'paid', 'cash', 10000, 9000, 9000, 1000, ?)`, [NGAY + 'T10:00:00']);
    const of = await db.queryOne("SELECT * FROM pos_orders WHERE code = 'LN1-F'");
    await db.run(`INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, unit)
      VALUES (?, 9001, 'M9001', 'Trà sen', 1, 10000, 10000, 'ly')`, [of.id]);
    // quầy thật: chữ gieo sẵn cũ (database.js) đã nằm trong Cài đặt — kho thử có thể chưa gieo, nên GHI hẳn vào (không thử nhầm chữ mặc định)
    await db.run("DELETE FROM pos_settings WHERE key = 'invoice_chu_giam_flash'");
    await db.run("INSERT INTO pos_settings (key, value) VALUES ('invoice_chu_giam_flash', 'Giảm Flash sale')");
    const seedCu = (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'invoice_chu_giam_flash'"))?.value;
    const bill = JSON.stringify(await require(path.join(MAY_CHU, 'utils', 'dongHoaDon.js')).dongHoaDonKhach(of));
    noiLai();
    k('B8 bill App KH (dongHoaDonKhach — cùng hàm dựng bill quầy), Cài đặt còn chữ gieo sẵn cũ → dòng "Giảm Giờ vàng", không chữ "Flash"',
      seedCu === 'Giảm Flash sale' && bill.includes('Giảm Giờ vàng') && !/Flash/.test(bill), `Cài đặt: ${seedCu} · ${(bill.match(/[^"]*Giảm[^"]*/g) || []).join(' | ')}`);
    // B13 (Câu hỏi 1 duyệt 22.12) nhận điểm bằng mã bill — hàm THẬT /nhan-diem + /nhap-ma-bill + bill cùng gọi: đơn Giờ vàng 0 điểm, mã giữ, câu mới
    const b13 = require(path.join(MAY_CHU, 'utils', 'nhanDiem.js')).tinhDiemNhanMa({ don: { flash_discount: 1000 }, tienDiem: 9000, ch: { heSo: 1 },
      loy: { loyalty_enabled: '1', loyalty_earn_per_amount: '1000' }, daCong: false });
    k('B13 tinhDiemNhanMa: đơn Giờ vàng → 400, mã DON_FLASH_KHONG_DIEM giữ nguyên, câu "Đơn có giảm Giờ vàng không được cộng điểm."',
      JSON.stringify(b13 && b13.loi) === JSON.stringify({ status: 400, code: 'DON_FLASH_KHONG_DIEM', error: 'Đơn có giảm Giờ vàng không được cộng điểm.' }), JSON.stringify(b13));
    // B12 (K5) lời ngắn cho khách khi phiên App hỏng: donApp.js lyDoNgan (THẬT) phân loại câu lỗi theo CHỮ ("voucher") — câu mới vẫn đúng loại
    const { lyDoNgan } = require(path.join(MAY_CHU, 'utils', 'donApp.js'));
    const cau871 = (fs.readFileSync(path.join(MAY_CHU, 'routes', 'orders.js'), 'utf8').match(/flashApplied && finalDiscountType === "percent"[\s\S]{0,200}?error: "([^"]+)"/) || [])[1];
    noiLai();
    k('B12 (K5) câu voucher % lúc Giờ vàng (POST /orders) — phiên App hỏng vì câu này vẫn báo khách "vì mã giảm giá không còn dùng được" (lyDoNgan thật)',
      !!cau871 && typeof lyDoNgan === 'function' && lyDoNgan(cau871) === 'vì mã giảm giá không còn dùng được', `${cau871} → ${typeof lyDoNgan === 'function' && lyDoNgan(cau871)}`);
  } catch (e) {
    noiLai();
    k('D1 máy chủ GET /reports/daily chạy được', false, 'ném: ' + (e && e.message));
  } finally {
    noiLai();
    if (sv) sv.close();
  }
  const rp = sach(DOC('pages', 'Reports.jsx'));
  const tui = (rp.match(/>[^<>]*\btúi\b[^<>]*<|\}\s*túi\b|['"`][^'"`\n]*\btúi\b[^'"`\n]*['"`]/g) || []);
  k('D2 Reports.jsx: không còn "túi" viết cứng (bán chạy, Gói › Còn lại, mỗi khách)', tui.length === 0, `${tui.length}: ${tui.join(' | ')}`);
  k('D3 Bán chạy hiện đơn vị của món, thiếu đơn vị thì "phần"', /\{p\.total_quantity\}\s*\{p\.unit\s*\|\|\s*'phần'\}/.test(rp), (rp.match(/p\.total_quantity[^\n]{0,40}/) || [''])[0]);
}

// ═══════════════════════════════════════════════════════════════════════════
//  E · tặng điểm vượt trần — báo trước PIN
// ═══════════════════════════════════════════════════════════════════════════
async function phanE() {
  muc('E · Khách › Tặng: vượt trần báo ngay dưới ô, khoá nút — trước khi gõ PIN (máy chủ vẫn chặn)');
  const hk = taoHook();
  globalThis.__LE = { R: hk.R };
  const T = await dung(path.join(SRC, 'components', 'TangKhach.jsx'), {
    react: 'module.exports = globalThis.__LE.R;', 'react/jsx-runtime': 'module.exports = globalThis.__LE.R;',
    'utils/api': `export const api = { get: (...a) => globalThis.__LE.get(...a) };
      export const viecApi = { lamThang: async (...a) => { globalThis.__LE.ghi.push(['lamThang', ...a]); return {}; } };
      export const cauDaGhi = async () => '';`,
    'thongBaoKho.js': 'export const baoXong = (t) => globalThis.__LE.ghi.push(["xong", t]); export const baoLoiTu = (t) => globalThis.__LE.ghi.push(["loi", t]);',
    './HoiPin': 'export default function HoiPin() { return null; }',
    './xinDuyet': 'export const useCachLam = () => globalThis.__LE.cach; export const guiXin = async (...a) => { globalThis.__LE.ghi.push(["xin", ...a]); };',
  });
  const lan = async ({ cach = 'pin', tran = 50, docLoi = false } = {}) => {
    const h = taoHook();
    const ghi = [], hoi = [];
    Object.assign(globalThis.__LE, { R: h.R, cach, ghi,
      get: async (u) => { hoi.push(u); if (docLoi) throw Object.assign(new Error('mạng'), { status: 0 });
        return u === '/rewards/mau' ? { success: true, data: [], tran_diem: tran } : {}; } });   // máy chủ: tran_diem = tranTang (E8)
    const Vo = () => T.default({ khach: { phone: '0901234567', name: 'Lan' }, onDoi: () => {} });
    let cay = h.ve(Vo);
    const lai = async () => { await xa(); cay = h.ve(Vo); await xa(); cay = h.ve(Vo); };
    await lai();
    const o = () => duyet(cay, (e) => e.type === 'input' && e.props.type === 'number')[0];
    return {
      ghi, hoi,
      go: async (v) => { o().props.onChange({ target: { value: v } }); await lai(); },
      kieu: async (t) => { duyet(cay, (e) => e.type === 'button' && chuCay(e) === t)[0].props.onClick(); await lai(); },
      nut: () => duyet(cay, (e) => e.type === 'button' && e.props.type === 'submit')[0],
      gui: async () => { duyet(cay, (e) => e.type === 'form')[0].props.onSubmit({ preventDefault() {} }); await lai(); },
      pinMo: () => !!duyet(cay, (e) => typeof e.type === 'function' && e.type.name === 'HoiPin')[0]?.props.mo,
      chu: () => chuCay(cay) + duyet(cay, (e) => typeof e.type === 'function' && e.type.name === 'LoiO').map((e) => e.props.loi || '').join(''),   // LoiO: chữ đỏ dưới ô (thành phần con không bung)
      thao: () => h.thao(),
    };
  };
  {
    const x = await lan();
    await x.go('60');
    const n = x.nut();
    await x.gui();
    k('E1 trần 50, gõ 60 → chữ đỏ "tối đa 50 điểm" ngay dưới ô + nút Tặng KHOÁ + bấm gửi (Enter) KHÔNG mở hộp PIN',
      /tối đa 50 điểm/.test(x.chu()) && n?.props.disabled === true && !x.pinMo(), `chữ: ${/tối đa 50/.test(x.chu())} · khoá: ${n?.props.disabled} · PIN mở: ${x.pinMo()}`);
    k('E4 màn lấy trần từ máy chủ (tran_diem của GET /rewards/mau — cửa hộp Tặng vốn gọi), không đọc khoá Cài đặt nào', JSON.stringify(x.hoi) === '["/rewards/mau"]',
      JSON.stringify(x.hoi));
    await x.go('50');
    const n2 = x.nut();
    await x.gui();
    k('E2 (K5) ngay trần: 50 → không chữ đỏ, nút mở, gửi → mở hộp PIN như cũ', !/tối đa 50 điểm/.test(x.chu()) && !n2?.props.disabled && x.pinMo(), `khoá ${n2?.props.disabled} · PIN ${x.pinMo()}`);
    x.thao();
  }
  {
    const x = await lan({ cach: 'xin' });
    await x.go('51');
    const n = x.nut();
    await x.gui();
    k('E5 nhân viên (Gửi chủ quán duyệt): 51 > 50 → nút "Gửi chủ quán duyệt" KHOÁ, gửi không tạo yêu cầu',
      /tối đa 50 điểm/.test(x.chu()) && n?.props.disabled === true && !x.ghi.some((g) => g[0] === 'xin'), `khoá ${n?.props.disabled} · ${JSON.stringify(x.ghi)}`);
    await x.kieu('Voucher');
    k('E6 (K5) chuyển sang Voucher (số điểm cũ 51 còn trong ô ẩn) → không báo trần, nút không khoá vì trần', !/tối đa 50 điểm/.test(x.chu()) && !x.nut()?.props.disabled, `khoá ${x.nut()?.props.disabled}`);
    x.thao();
  }
  {
    const x = await lan({ docLoi: true });
    await x.go('60');
    const n = x.nut();
    await x.gui();
    k('E3 (K5) không đọc được trần (mạng) → màn KHÔNG khoá (máy chủ vẫn chặn VUOT_TRAN), gửi mở hộp PIN', !n?.props.disabled && x.pinMo(), `khoá ${n?.props.disabled} · PIN ${x.pinMo()}`);
    x.thao();
  }
  {
    const x = await lan({ tran: 80 });
    await x.go('60');
    k('E7 trần đổi ở Cài đặt (80) → mở lại hộp Tặng: 60 được, không báo', !/tối đa/.test(x.chu()) && !x.nut()?.props.disabled, x.chu().slice(0, 60));
    x.thao();
  }
}

async function main() {
  const phan = [['A', phanA], ['B·C', phanBC], ['D', phanD], ['E', phanE]];
  for (const [ten, f] of phan) {
    try { await f(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết phần`, false, 'ném: ' + (e && e.stack ? e.stack.split('\n').slice(0, 2).join(' ') : e)); }
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong ? 1 : 0);
}
main();
