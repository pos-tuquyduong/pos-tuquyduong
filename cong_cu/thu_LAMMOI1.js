#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ LAM-MOI-1 — màn Bán hàng tự làm mới món còn / hết (không phải bấm tải lại)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_LAMMOI1.js
 *  Dựng THẬT bằng esbuild: client/src/utils/lamMoiKhiQuayLai.js (hook + napDanhSach) và CaiDat/BanKhongKiemKho.jsx (dải vàng dùng hook thật).
 *  React là bộ hook tối giản (useEffect có so deps, useState); document / window / setInterval là GIẢ có đếm — đo được nghe gì, dọn gì.
 *  Màn BanHangMoi.jsx quá nhiều phụ thuộc để dựng → phần nối dây ở màn kiểm bằng dò đúng khối (CHƯA KIỂM vẽ thật — ghi ở báo cáo).
 *  Số mong đợi tính tay ghi cạnh từng ca.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');   // bản sao đột biến: <tmp>/server → <tmp>/client/src
const CLIENT = iMC > 0 ? path.join(path.resolve(process.argv[iMC + 1]), '..', 'client', 'src') : path.join(GOC, 'client', 'src');
const TEP_HOOK = path.join(CLIENT, 'utils', 'lamMoiKhiQuayLai.js');
const doc = (...p) => { try { return fs.readFileSync(path.join(CLIENT, ...p), 'utf8'); } catch { return ''; } };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doi = () => new Promise((r) => setImmediate(r));
const xong = async () => { for (let i = 0; i < 4; i++) await doi(); };

// ── Môi trường GIẢ: document / window có đếm người nghe, setInterval có đếm ──
const dichSuKien = () => {
  const m = {};
  return { addEventListener: (t, f) => { (m[t] = m[t] || new Set()).add(f); }, removeEventListener: (t, f) => { m[t] && m[t].delete(f); },
    phat: (t) => { [...(m[t] || [])].forEach((f) => f({ type: t })); }, nghe: (t) => (m[t] ? m[t].size : 0), tong: () => Object.values(m).reduce((a, s) => a + s.size, 0) };
};
const goc = { setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval, document: globalThis.document, window: globalThis.window };
let hen = [];
let cuaSo, taiLieu;
function datMoiTruong() {
  hen = [];
  taiLieu = Object.assign(dichSuKien(), { visibilityState: 'visible' });
  cuaSo = Object.assign(dichSuKien(), { confirm: () => true });
  globalThis.document = taiLieu; globalThis.window = cuaSo;
  globalThis.setInterval = (fn, ms) => { const t = { fn, ms, bi: false }; hen.push(t); return t; };
  globalThis.clearInterval = (t) => { if (t) t.bi = true; };
}
function traMoiTruong() {
  globalThis.setInterval = goc.setInterval; globalThis.clearInterval = goc.clearInterval;
  if (goc.document === undefined) delete globalThis.document; else globalThis.document = goc.document;
  if (goc.window === undefined) delete globalThis.window; else globalThis.window = goc.window;
}
const nhipDangChay = () => hen.filter((t) => !t.bi);
const toiNhip = async () => { for (const t of nhipDangChay()) t.fn(); await xong(); };   // không đợi kết quả nhịp: lời hứa tải đang treo thì bài treo theo (Node thoát mã 0, không dòng tổng)
let toiCuoi = false;
process.on('exit', () => { if (!toiCuoi) { console.log('BÀI KHÔNG CHẠY TỚI CUỐI (lời hứa treo) — coi là hỏng'); process.exitCode = 3; } });

// ── Dựng bằng esbuild với React giả ──
async function dung(tepVao, vo = {}) {
  if (!fs.existsSync(tepVao)) return null;
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx,
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { s.cl && s.cl(); const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; } });
  globalThis.__LM = { R };
  const voDay = { react: 'module.exports = globalThis.__LM.R;', 'react/jsx-runtime': 'module.exports = globalThis.__LM.R;', ...vo };
  const khop = (p) => Object.keys(voDay).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({ entryPoints: [tepVao], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: voDay[a.path], loader: 'js' }));
    } }] });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  /** Gắn một thành phần: vẽ + chạy effect, trả { xem, huy } — huy = gỡ mọi effect (rời màn). */
  const gan = async (Comp, props = {}) => {
    const khe = []; H.s = khe; H.i = 0; H.fx = [];
    const ve = () => { H.s = khe; H.i = 0; H.fx = []; const c = Comp(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve(); await xong();
    return { xem: () => ve(), huy: () => khe.forEach((x) => x && x.cl && x.cl()), duyet };
  };
  return { M: mo.exports, gan, duyet };
}

const san = (ma) => ({ id: ma, name: 'Món ' + ma, price: 25000, stock_quantity: 5, khong_quan_kho: 0 });

async function main() {
  // ═══ H · hook useLamMoiKhiQuayLai ═══
  muc('H · hook useLamMoiKhiQuayLai — gọi khi trang hiện lại + theo nhịp, dọn khi rời màn');
  const D = await dung(TEP_HOOK);
  k('H0 dựng được client/src/utils/lamMoiKhiQuayLai.js, xuất useLamMoiKhiQuayLai · taoBoNap · CHU_KY_LAM_MOI_MS',
    !!D && typeof D.M.useLamMoiKhiQuayLai === 'function' && typeof D.M.taoBoNap === 'function' && D.M.CHU_KY_LAM_MOI_MS === 60000,
    D ? Object.keys(D.M).join(',') : 'chưa có file');
  if (D) {
    const { M } = D;
    const may = async (lamMoi, nhip) => { datMoiTruong(); const dem = { n: 0 }; const goi = lamMoi ? () => { dem.n++; return lamMoi(); } : () => { dem.n++; };
      const g = await D.gan(() => { M.useLamMoiKhiQuayLai(goi, nhip); return null; }); await xong(); return { g, dem }; };

    // H1 — quay lại tab / lấy lại tiêu điểm: mỗi sự kiện một lần gọi (A1a)
    { const { g, dem } = await may(); const truoc = dem.n;
      taiLieu.phat('visibilitychange'); await xong(); const saukhi1 = dem.n;
      cuaSo.phat('focus'); await xong();
      k('H1 trang hiện lại (visibilitychange → visible) gọi 1 lần; focus gọi thêm 1 lần', truoc === 0 && saukhi1 === 1 && dem.n === 2, JSON.stringify([truoc, saukhi1, dem.n]));
      g.huy(); traMoiTruong(); }

    // H2 — đang ẩn: không gọi dù sự kiện hay nhịp (A4 "ẩn → không gọi"); rồi hiện lại → gọi
    { const { g, dem } = await may(); taiLieu.visibilityState = 'hidden';
      taiLieu.phat('visibilitychange'); cuaSo.phat('focus'); await toiNhip();
      const khiAn = dem.n;
      taiLieu.visibilityState = 'visible'; taiLieu.phat('visibilitychange'); await xong();
      k('H2 tab ẩn: visibilitychange · focus · nhịp đều KHÔNG gọi (0); hiện lại → gọi (1)', khiAn === 0 && dem.n === 1, JSON.stringify([khiAn, dem.n]));
      g.huy(); traMoiTruong(); }

    // H3 — đúng MỘT bộ hẹn giờ, 60 000 ms; tới nhịp thì gọi (A1b); đối số nhịp riêng được truyền
    { const { g, dem } = await may(); const nhip = nhipDangChay(); await toiNhip();
      k('H3 đúng MỘT setInterval, 60000 ms (mặc định không truyền đối số), tới nhịp gọi 1 lần', nhip.length === 1 && nhip[0].ms === 60000 && dem.n === 1, JSON.stringify([nhip.length, nhip[0] && nhip[0].ms, dem.n]));
      g.huy(); traMoiTruong();
      const h2 = await may(null, 5000);
      k('H3b truyền nhịp 5000 → setInterval 5000 (không số cứng trong hook)', nhipDangChay().length === 1 && nhipDangChay()[0].ms === 5000, JSON.stringify(nhipDangChay().map((t) => t.ms)));
      h2.g.huy(); traMoiTruong(); }

    // H4 — đang tải thì bỏ lượt (A1 "gọi chồng nhau thì bỏ lượt"); tải xong gọi lại được
    { let xongTai; const treo = new Promise((ok) => { xongTai = ok; });
      const { g, dem } = await may(() => treo);
      taiLieu.phat('visibilitychange'); taiLieu.phat('visibilitychange'); cuaSo.phat('focus'); await toiNhip();
      const khiTai = dem.n;
      xongTai(); await xong();
      taiLieu.phat('visibilitychange'); await xong();
      k('H4 đang tải: 2 × visibilitychange + focus + nhịp → 1 lần gọi (không chồng); tải xong → gọi lại được (2)', khiTai === 1 && dem.n === 2, JSON.stringify([khiTai, dem.n]));
      g.huy(); traMoiTruong(); }

    // H5 — rời màn: gỡ cả hẹn giờ, visibilitychange lẫn focus; sau đó không gọi nữa
    { const { g, dem } = await may();
      const coTruoc = [nhipDangChay().length, taiLieu.nghe('visibilitychange'), cuaSo.nghe('focus')];
      g.huy();
      const sau = [nhipDangChay().length, taiLieu.nghe('visibilitychange'), cuaSo.nghe('focus')];
      taiLieu.phat('visibilitychange'); cuaSo.phat('focus'); await toiNhip();
      k('H5 rời màn: hẹn giờ 1→0, visibilitychange 1→0, focus 1→0, sau đó không gọi (0)', JSON.stringify(coTruoc) === '[1,1,1]' && JSON.stringify(sau) === '[0,0,0]' && dem.n === 0, JSON.stringify([coTruoc, sau, dem.n]));
      traMoiTruong(); }

    // H6 — hàm lỗi không ném ra ngoài, không kẹt "đang tải"
    { const canhGoc = console.warn; console.warn = () => {};
      let lan = 0; const { g, dem } = await may(() => { lan++; return lan === 1 ? Promise.reject(new Error('mạng hỏng (thử)')) : Promise.resolve(); });
      let nem = null; try { taiLieu.phat('visibilitychange'); await xong(); taiLieu.phat('visibilitychange'); await xong(); } catch (e) { nem = e; }
      console.warn = canhGoc;
      k('H6 lượt 1 lỗi → không ném, lượt 2 vẫn gọi (2) — không kẹt cờ đang tải', nem === null && dem.n === 2, JSON.stringify([nem && nem.message, dem.n]));
      g.huy(); traMoiTruong(); }

    // H7 — đổi hàm gọi (deps) → gỡ hẹn giờ cũ, chỉ còn MỘT (không rò nhịp)
    { datMoiTruong(); let a = 0, b = 0; const goiA = () => { a++; }, goiB = () => { b++; };
      let dung = goiA; const g = await D.gan(() => { M.useLamMoiKhiQuayLai(dung); return null; });
      dung = goiB; g.xem(); await xong(); await toiNhip();
      k('H7 đổi hàm gọi → hẹn giờ cũ gỡ, còn đúng 1, và nhịp gọi hàm MỚI (a=0, b=1)', nhipDangChay().length === 1 && a === 0 && b === 1 && taiLieu.nghe('visibilitychange') === 1, JSON.stringify([nhipDangChay().length, a, b, taiLieu.nghe('visibilitychange')]));
      g.huy(); traMoiTruong(); }

    // H8 — lỗi soát lần 1: lời gọi TREO MÃI không được khoá màn vĩnh viễn (cờ đang tải hết hạn sau 2 nhịp)
    { const dnGoc = Date.now; let t = 1e12; Date.now = () => t;
      try {
        const { g, dem } = await may(() => new Promise(() => {}));
        taiLieu.phat('visibilitychange'); await xong(); const luc0 = dem.n;
        t += 119999; taiLieu.phat('visibilitychange'); await xong(); const truocHan = dem.n;
        t += 2; taiLieu.phat('visibilitychange'); await xong();
        k('H8 lời gọi treo mãi: ngay trước hạn (2 × 60 000 ms − 1) vẫn bỏ lượt (1); qua hạn → gọi lại được (2)', luc0 === 1 && truocHan === 1 && dem.n === 2, JSON.stringify([luc0, truocHan, dem.n]));
        g.huy();
      } finally { Date.now = dnGoc; traMoiTruong(); } }

    // H9 — lượt treo cũ về MUỘN (sau khi lượt mới đã bắt đầu) không được mở khoá lượt mới đang tải
    { const dnGoc = Date.now; let t = 1e12; Date.now = () => t;
      try {
        let lan = 0, xongA, xongB; const pa = new Promise((ok) => { xongA = ok; }), pb = new Promise((ok) => { xongB = ok; });
        const { g, dem } = await may(() => (++lan === 1 ? pa : pb));
        taiLieu.phat('visibilitychange'); await xong();                      // lượt 1: treo
        t += 120001; taiLieu.phat('visibilitychange'); await xong();         // quá hạn → lượt 2 bắt đầu (treo, đang tải)
        xongA(); await xong(); taiLieu.phat('visibilitychange'); await xong();   // lượt 1 xong muộn; lượt 2 CHƯA xong → không gọi chồng
        const khiCu = dem.n;
        xongB(); await xong(); taiLieu.phat('visibilitychange'); await xong();   // lượt 2 xong → gọi được
        k('H9 lượt treo cũ xong muộn không mở khoá lượt mới: gọi 2 lần rồi đứng (2); lượt mới xong → gọi tiếp (3)', khiCu === 2 && dem.n === 3, JSON.stringify([khiCu, dem.n]));
        g.huy();
      } finally { Date.now = dnGoc; traMoiTruong(); } }

    // ═══ D · taoBoNap — bộ nạp danh sách: so nội dung, lỗi ngầm, bản về muộn, trạng thái chỉ do lượt còn hạn ghi ═══
    muc('D · taoBoNap — chỉ cập nhật khi nội dung đổi; lỗi ngầm không báo; bản về muộn bỏ; khoá không lùi');
    const treo = () => { let ok, loi; const p = new Promise((a, b) => { ok = a; loi = b; }); return { p, ok, loi }; };
    const lap = (lay0) => { const ra = { ds: [], loi: [], lay: lay0 };
      return { ra, nap: M.taoBoNap({ lay: () => ra.lay(), datDs: (x) => ra.ds.push(x), baoLoi: (e) => ra.loi.push(e.message) }) }; };
    const ds1 = [san(1), san(2)];
    const A = [san(1), san(2)], B = [san(1), { ...san(2), stock_quantity: 0 }];
    const b1 = lap(async () => ds1);
    await b1.nap();
    k('D1 lần đầu (2 món) → datDs 1 lần với đúng danh sách', b1.ra.ds.length === 1 && b1.ra.ds[0] === ds1, JSON.stringify([b1.ra.ds.length]));
    b1.ra.lay = async () => JSON.parse(JSON.stringify(ds1)); await b1.nap(true);
    k('D2 cùng nội dung (bản sao khác đối tượng) → KHÔNG datDs thêm (vẫn 1)', b1.ra.ds.length === 1, JSON.stringify([b1.ra.ds.length]));
    b1.ra.lay = async () => B; await b1.nap(true);
    k('D3 món 2 còn 5 → hết (stock_quantity 0) → datDs thêm 1 lần (2)', b1.ra.ds.length === 2 && b1.ra.ds[1] === B, JSON.stringify([b1.ra.ds.length]));
    b1.ra.lay = async () => [san(1), { ...san(2), stock_quantity: 0, khong_quan_kho: 1 }]; await b1.nap(true);
    k('D3b cờ khong_quan_kho 0 → 1 → datDs thêm 1 lần (3)', b1.ra.ds.length === 3, JSON.stringify([b1.ra.ds.length]));
    b1.ra.lay = async () => [san(1), { ...san(2), stock_quantity: 0, khong_quan_kho: 1, price: 30000 }]; await b1.nap(true);
    k('D3c giá 25000 → 30000 → datDs thêm 1 lần (4)', b1.ra.ds.length === 4, JSON.stringify([b1.ra.ds.length]));
    b1.ra.lay = async () => []; await b1.nap(true);
    k('D3d danh sách rút còn rỗng (khác bản cũ có 2 món) → datDs thêm 1 lần với [] (5)', b1.ra.ds.length === 5 && b1.ra.ds[4].length === 0, JSON.stringify([b1.ra.ds.length]));
    b1.ra.lay = async () => { throw new Error('mạng hỏng (thử)'); }; await b1.nap(true);
    const saiLoi = b1.ra.ds.length; b1.ra.lay = async () => []; await b1.nap(true);
    k('D4 lỗi lúc làm mới ngầm → không baoLoi, không datDs; sau đó dữ liệu giống bản trước → vẫn không datDs (khoá giữ)', b1.ra.loi.length === 0 && saiLoi === 5 && b1.ra.ds.length === 5, JSON.stringify([b1.ra.loi, saiLoi, b1.ra.ds.length]));
    const b2 = lap(async () => { throw new Error('mạng hỏng (thử)'); });
    await b2.nap();   // không đối số = lần tải đầu: màn gọi napSanPham() trần và PHẢI báo lỗi (giá trị mặc định là hành vi)
    k('D5 lỗi lần tải đầu (không ngầm, gọi không đối số) → baoLoi đúng 1 lần với lời lỗi, không datDs', b2.ra.loi.length === 1 && b2.ra.loi[0] === 'mạng hỏng (thử)' && b2.ra.ds.length === 0, JSON.stringify(b2.ra.loi));
    // D6 — hai lượt chồng: lượt 1 chậm, lượt 2 nhanh; bản chậm về sau phải bị bỏ
    const b3 = lap(async () => A); await b3.nap(true);
    const cham = treo(); b3.ra.lay = () => cham.p; const l1 = b3.nap(true);
    b3.ra.lay = async () => B; await b3.nap(true);
    cham.ok(A); await l1;
    k('D6 bản về muộn (lượt 1 chậm về SAU lượt 2) → bỏ: danh sách vẫn là B, tổng datDs 2 (A rồi B)', b3.ra.ds.length === 2 && b3.ra.ds[1] === B, JSON.stringify([b3.ra.ds.length, b3.ra.ds[1] === B]));
    // D9 — lỗi soát lần 1: sau D6, dữ liệu thật QUAY VỀ A → phải datDs (khoá không được lùi về A khi hiển thị B)
    b3.ra.lay = async () => JSON.parse(JSON.stringify(A)); await b3.nap(true);
    k('D9 sau D6 dữ liệu quay lại A (nhập lại kho / tắt công tắc) → datDs thêm 1 lần (3) với đúng A — không kẹt ở B', b3.ra.ds.length === 3 && JSON.stringify(b3.ra.ds[2]) === JSON.stringify(A), JSON.stringify([b3.ra.ds.length]));
    // D7 — K5: hai lượt TUẦN TỰ (không chồng) đều được nhận
    const b4 = lap(async () => A); await b4.nap(true); b4.ra.lay = async () => B; await b4.nap(true);
    k('D7 hai lượt tuần tự khác nội dung → cả hai datDs (2): không chặn oan luồng bình thường', b4.ra.ds.length === 2, JSON.stringify([b4.ra.ds.length]));
    // D8 — lỗi của lượt cũ khi đã có lượt mới hơn → không báo
    const b5 = lap(null); const treoLoi = treo(); b5.ra.lay = () => treoLoi.p; const l5 = b5.nap(false);
    b5.ra.lay = async () => A; await b5.nap(true); treoLoi.loi(new Error('lượt cũ lỗi muộn')); await l5;
    k('D8 lỗi lần đầu về muộn khi đã có lượt mới hơn → không báo lỗi của lượt cũ, danh sách của lượt mới còn', b5.ra.loi.length === 0 && b5.ra.ds.length === 1, JSON.stringify([b5.ra.loi, b5.ra.ds.length]));
    // D10 — lỗi soát lần 2 (KB1): lượt cũ HỢP LỆ (đơn xong, dữ liệu mới) về muộn; lượt mới hơn (nhịp) LỖI NGẦM → dữ liệu của lượt cũ vẫn phải hiện
    const b6 = lap(async () => A); await b6.nap();
    const chamB = treo(); b6.ra.lay = () => chamB.p; const l6a = b6.nap(true);
    b6.ra.lay = async () => { throw new Error('nhịp lỗi (thử)'); }; await b6.nap(true);
    chamB.ok(B); await l6a;
    k('D10 lượt 2 (nhịp) lỗi ngầm trong khi lượt 1 (đơn xong) về muộn với dữ liệu mới → vẫn datDs B (2: A rồi B), không báo lỗi', b6.ra.ds.length === 2 && b6.ra.ds[1] === B && b6.ra.loi.length === 0, JSON.stringify([b6.ra.ds.length, b6.ra.loi]));
    // D11 — (KB2) lần tải đầu còn bay, lượt ngầm chồng lên rồi lỗi → lần tải đầu về sau vẫn phải hiện, không để lưới trống
    const b7 = lap(null); const dau = treo(); b7.ra.lay = () => dau.p; const l7 = b7.nap();
    b7.ra.lay = async () => { throw new Error('nhịp lỗi (thử)'); }; await b7.nap(true);
    dau.ok(A); await l7;
    k('D11 lần tải đầu còn bay, lượt ngầm lỗi → lần tải đầu về sau vẫn datDs A (1), không báo lỗi', b7.ra.ds.length === 1 && b7.ra.ds[0] === A && b7.ra.loi.length === 0, JSON.stringify([b7.ra.ds.length, b7.ra.loi]));
    // D12 — (KB3) lần tải đầu LỖI, lượt ngầm chồng lên cũng lỗi → lỗi lần đầu vẫn phải báo (không ai đã ghi gì)
    const b8 = lap(null); const dauLoi = treo(); b8.ra.lay = () => dauLoi.p; const l8 = b8.nap();
    b8.ra.lay = async () => { throw new Error('nhịp lỗi (thử)'); }; await b8.nap(true);
    dauLoi.loi(new Error('tải đầu lỗi (thử)')); await l8;
    k('D12 lần tải đầu lỗi + lượt ngầm cũng lỗi (chưa lượt nào ghi) → baoLoi đúng 1 lần với lỗi của lần tải đầu', b8.ra.loi.length === 1 && b8.ra.loi[0] === 'tải đầu lỗi (thử)' && b8.ra.ds.length === 0, JSON.stringify(b8.ra.loi));
    // D13 — lỗi soát lần 3: lượt mới hơn TRÙNG nội dung đang hiện vẫn tính là đã ghi (daGhi tăng) → lượt cũ chậm có nội dung khác về sau bị bỏ
    const b9 = lap(async () => A); await b9.nap();
    const chamX = treo(); b9.ra.lay = () => chamX.p; const l9 = b9.nap(true);
    b9.ra.lay = async () => JSON.parse(JSON.stringify(A)); await b9.nap(true);
    chamX.ok(B); await l9;
    k('D13 lượt 2 chậm (nội dung B) về SAU lượt 3 nhanh trùng nội dung đang hiện (A) → B bị bỏ: datDs vẫn 1 lần (A), không báo lỗi', b9.ra.ds.length === 1 && b9.ra.ds[0] === A && b9.ra.loi.length === 0, JSON.stringify([b9.ra.ds.length, b9.ra.loi]));
  } else {
    for (const ten of ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8', 'H9', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13']) k(`${ten} (chưa có file hook để thử)`, false);
  }

  // ═══ B · dải vàng dùng hook thật (CaiDat/BanKhongKiemKho.jsx dựng thật) ═══
  muc('B · dải "Bán không kiểm kho" — đọc lại khi trang hiện lại, đúng một nhịp 60 000 ms, rời màn thì dọn');
  datMoiTruong();
  const T = { goi: [], caiDat: {} };
  globalThis.__LM_T = T;
  const DB = D && await dung(path.join(CLIENT, 'pages', 'CaiDat', 'BanKhongKiemKho.jsx'), {
    'utils/api': 'export const api = { get: async (u) => { globalThis.__LM_T.goi.push(u); return { success: true, data: globalThis.__LM_T.caiDat }; }, put: async () => ({ success: true }) };',
    'thongBaoKho.js': 'export const baoXong = () => {}; export const baoLoiTu = () => {}; export const baoLoi = () => {};',
    // QUYEN-THEM-1: thẻ bật / tắt tự đọc quyền qua useAuth (module dùng chung với dải vàng) — bản giả để dựng được
    'contexts/AuthContext': 'export const useAuth = () => ({ user: { role: "owner" }, hasPermission: () => true });',
  });
  // QUYEN-THEM-1 (chủ quán duyệt 23.12): nút Bật / Tắt theo quyền thêm qt_ban_khong_kiem đọc qua useAuth — không nhận vai từ nơi gọi
  k('B0b BanKhongKiemKho.jsx: nút Bật / Tắt theo useAuth().hasPermission(\'qt_ban_khong_kiem\'), không còn prop chuQuan',
    /const chuQuan = useAuth\(\)\.hasPermission\('qt_ban_khong_kiem'\);/.test(fs.readFileSync(path.join(CLIENT, 'pages', 'CaiDat', 'BanKhongKiemKho.jsx'), 'utf8'))
    && !/export default function BanKhongKiemKho\(\{ chuQuan \}\)/.test(fs.readFileSync(path.join(CLIENT, 'pages', 'CaiDat', 'BanKhongKiemKho.jsx'), 'utf8')));
  if (!DB) k('B0 dựng được BanKhongKiemKho.jsx với hook thật', false, D ? 'không dựng được' : 'chưa có file hook');
  else {
    const dai = await DB.gan(DB.M.DaiBanKhongKiem);
    const luc0 = T.goi.length;
    T.caiDat = { ban_khong_kiem_kho: '1' };
    taiLieu.phat('visibilitychange'); await xong();
    const hien = dai.xem();
    k('B1 mở màn đọc 1 lần; máy khác bật; quay lại tab → đọc lại và dải hiện ngay (không đợi 60 giây)', luc0 === 1 && T.goi.length === 2 && hien && hien.props.className === 'dai-ban-khong-kiem', JSON.stringify([luc0, T.goi.length, hien && hien.props.className]));
    T.caiDat = { ban_khong_kiem_kho: '0' };
    taiLieu.visibilityState = 'hidden'; taiLieu.phat('visibilitychange'); await toiNhip();
    const anVan = dai.xem();
    k('B2 tab ẩn: không đọc lại (số lần đọc vẫn 2), dải còn nguyên', T.goi.length === 2 && anVan && anVan.props.className === 'dai-ban-khong-kiem', JSON.stringify([T.goi.length]));
    taiLieu.visibilityState = 'visible'; cuaSo.phat('focus'); await xong();
    k('B3 hiện lại (focus) → đọc lại, công tắc đã tắt → dải ẩn', T.goi.length === 3 && dai.xem() === null, JSON.stringify([T.goi.length]));
    k('B4 dải có đúng MỘT hẹn giờ 60000 ms (khoá T28 của BAN-THU-1 còn đúng)', JSON.stringify(nhipDangChay().map((t) => t.ms)) === '[60000]', JSON.stringify(nhipDangChay().map((t) => t.ms)));
    dai.huy();
    k('B5 rời màn: hẹn giờ 0 · visibilitychange 0 · focus 0', nhipDangChay().length === 0 && taiLieu.tong() === 0 && cuaSo.tong() === 0, JSON.stringify([nhipDangChay().length, taiLieu.tong(), cuaSo.tong()]));
  }
  traMoiTruong();

  // ═══ W · nối dây ở màn Bán hàng (dò ĐÚNG khối — màn quá nặng để dựng) ═══
  muc('W · nối dây BanHangMoi.jsx / BanKhongKiemKho.jsx');
  const bh = doc('pages', 'BanHang', 'BanHangMoi.jsx');
  const dai = doc('pages', 'CaiDat', 'BanKhongKiemKho.jsx');
  const khoi = (nguon, dau, cuoi) => { const a = nguon.indexOf(dau); if (a < 0) return ''; const b = nguon.indexOf(cuoi, a + dau.length); return b < 0 ? nguon.slice(a) : nguon.slice(a, b); };
  const kNap = khoi(bh, 'const boNapSp = useRef(', 'const napFlash = useCallback(');
  const kFlash = khoi(bh, 'const napFlash = useCallback(', 'const datLaiCach');
  const kHoanTat = khoi(bh, 'const hoanTat = async (', 'hoanTatRef.current = hoanTat');
  k('W1 BanHangMoi nhập useLamMoiKhiQuayLai + taoBoNap từ utils/lamMoiKhiQuayLai và gọi hook với một hàm đã nhớ (lamMoiNgam)',
    /import \{[^}]*\buseLamMoiKhiQuayLai\b[^}]*\btaoBoNap\b[^}]*\} from '\.\.\/\.\.\/utils\/lamMoiKhiQuayLai'|import \{[^}]*\btaoBoNap\b[^}]*\buseLamMoiKhiQuayLai\b[^}]*\} from '\.\.\/\.\.\/utils\/lamMoiKhiQuayLai'/.test(bh)
    && /useLamMoiKhiQuayLai\(lamMoiNgam\)/.test(bh));
  k('W2 napSanPham đi qua MỘT bộ nạp taoBoNap (khoá + lượt nằm trong bộ nạp, không ref rời): lấy món có tồn, datDs: setSp, napSanPham(ngam) gọi bộ nạp; không còn setSp(await …) / khoaSp / luotSp',
    /boNapSp\.current = taoBoNap\(/.test(kNap) && /lay: \(\) => productsApi\.list\(\{ with_stock: 'true' \}\)/.test(kNap) && /datDs: setSp\b/.test(kNap) && /boNapSp\.current\(ngam\)/.test(kNap)
    && !/setSp\(\s*await/.test(kNap) && !/khoaSp|luotSp/.test(kNap), kNap.slice(0, 200));
  k('W3 napSanPham KHÔNG đụng giỏ / khách / ô tìm (A3: món trong giỏ không tự xoá) — không có setGio · setKhach · setTim · setNhom', kNap.length > 0 && !/\b(setGio|setKhach|setTim|setNhom|setLoi\(\s*''\s*\))/.test(kNap), kNap.slice(0, 200));
  k('W4 MỘT bộ hẹn giờ: không còn setInterval(napFlash …) / CHU_KY_FLASH_MS; hàm làm mới ngầm gọi CẢ napSanPham(true) lẫn napFlash()',
    !/setInterval\(\s*napFlash/.test(bh) && !/CHU_KY_FLASH_MS/.test(bh) && /const lamMoiNgam = useCallback\([^\n]*napSanPham\(true\)[^\n]*napFlash\(\)/.test(bh), 'thiếu lamMoiNgam / còn nhịp Flash riêng');
  k('W5 lần tải đầu khi mở màn vẫn báo lỗi (napSanPham() không cờ ngầm trong khối effect mở màn)', /\n\s*napSanPham\(\);\s*\n\s*napFlash\(\);/.test(bh), 'không thấy napSanPham(); napFlash(); ở effect mở màn');
  k('W6 đơn hoàn tất → làm mới ngầm: hoanTat gọi napSanPham(true)', /napSanPham\(true\)/.test(kHoanTat), kHoanTat.slice(-160));
  k('W7 không thêm số rải: BanHangMoi · BanKhongKiemKho không có 60000 (nhịp nằm ở một hằng số của hook)', !/\b60000\b/.test(bh) && !/\b60000\b/.test(dai) && !/NHIP_DOC_MS/.test(dai), 'còn số 60000 / NHIP_DOC_MS');
  k('W8 BanKhongKiemKho dùng hook chung, không còn setInterval riêng', /useLamMoiKhiQuayLai\(/.test(dai) && !/setInterval\(/.test(dai) && /lamMoiKhiQuayLai'/.test(dai));
  k('W9 hạn chế khối napFlash: lỗi Flash vẫn nuốt có chủ ý (không chặn bán) — còn catch + chú thích', /catch \{ \/\* lỗi mạng/.test(kFlash), kFlash.slice(0, 160));

  console.log(`\nLAM-MOI-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca`);
  toiCuoi = true;
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { toiCuoi = true; traMoiTruong(); console.log('LỖI CHẠY BÀI:', e.stack); console.log(`\nLAM-MOI-1: ${dat} đạt · ${hong + 1} hỏng · tổng ${dat + hong + 1} ca`); process.exit(2); });
