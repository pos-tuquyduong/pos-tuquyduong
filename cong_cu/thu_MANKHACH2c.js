#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ MANKHACH-2c — khách gõ PIN trên MÀN KHÁCH: máy chủ giữ trong bộ nhớ MỘT lần, quầy lấy về gửi taoPhien như cũ
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có /pin, /quay/pin-*, BanPhimPin.jsx, choPinManKhach). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_MANKHACH2c.js
 *  [A] tinh.js — xetLayPin · hoiPinMoi · choPinManKhach (vòng chờ của quầy, màn khách giả) · [B] ManPin.jsx THẬT dựng TĨNH (react-dom/server —
 *  KHÔNG chạy useEffect) + chỗ nối BanHangMoi (DÒ CHUỖI — giới hạn: không chạy màn Bán hàng thật) · [B2] ManPin.jsx với React GIẢ: CHẠY hiệu ứng
 *  chờ + bấm nút + vòng đời (vẽ lại so mảng phụ thuộc, hàm dọn, gỡ — giới hạn: không StrictMode, không lịch vẽ thật của React) · [C] BanPhimPin.jsx / ManThu.jsx THẬT · [C2] ManThu → ManChay → manKhachApi.guiPin (React giả) · [D] máy chủ THẬT trên kho tạm
 *  (khuôn thu_MANKHACH2b.js; app express riêng — KHÔNG qua bộ ghi log đường dẫn của index.js: chỉ bắt console của các route).
 *  Luật chủ quán (phiếu "Chat duyệt kế hoạch" 19.12): Q1 phím cố định 1–9, 0 · Q2 đặt PIN lần đầu ở quầy · Q3 "tài khoản mẹ", không tên · Q4 nút "Xác nhận".
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_mankhach2c_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_mk2c_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_mk2c_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.mankhach2c.local/tra-ve';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log(`\n${t}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const nhatKy = [];   // MỌI dòng console của máy chủ trong lúc gọi route — quét tìm PIN (B8)
const imLang = () => { console.log = console.error = console.warn = (...a) => { nhatKy.push(a.map(String).join(' ')); }; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const chuoiKy = (d) => Object.keys(d).sort().map((x) => `${x}=${d[x] == null ? '' : d[x]}`).join('&');
const hmac = (s) => crypto.createHmac('sha256', KHOA.ck).update(s).digest('hex');
const H_KHOA = 'X-Man-Khach-Khoa';
const vn = (n) => n.toLocaleString('vi-VN');
const khongSo = (tho, ...ds) => ds.every((n) => !tho.includes(String(n)) && !tho.includes(vn(n)));
const PIN = '7391';                                   // PIN khách gõ trên màn khách — khác mọi số tiền / id trong bài
const coPin = (s, pin = PIN) => new RegExp(`(^|[^0-9a-f])${pin}([^0-9a-f]|$)`, 'i').test(String(s));   // biên không-hex: khoá / mã lượt hex ngẫu nhiên không báo oan
const cho = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Dựng một thành phần .jsx THẬT bằng esbuild + react-dom/server (khuôn thu_QUET2b.js). ten = tên export. */
function dung(tep, ten = 'default') {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = esbuild.buildSync({
    stdin: { contents: `import * as M from ${JSON.stringify(tep)}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
      export const ve = (p) => renderToStaticMarkup(createElement(M[${JSON.stringify(ten)}], p));`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
    define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent', loader: { '.css': 'empty', '.png': 'dataurl' },
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports.ve;
}
const phimSo = (html) => [...html.matchAll(/<button[^>]*>(\d)<\/button>/g)].map((m) => m[1]).join('');

/** Màn khách giả cho vòng chờ quầy: kịch bản { mo(log), lay(log) } trả đúng dạng useQuayManKhach.goi ({ kq } | { loi } | { mang }). */
function mkGia(kb = {}) {
  const log = [];
  const soMo = () => log.filter((x) => x[0] === 'mo').length;
  return {
    log, soMo,
    moPin: async (b, l) => { log.push(['mo', b, l]); return kb.mo ? kb.mo(log) : { kq: { luot: 'L' + soMo() } }; },
    layPin: async (l) => { log.push(['lay', l]); return kb.lay ? kb.lay(log) : { kq: { cho: true } }; },
    dongPin: async (l) => { log.push(['dong', l]); return { kq: { ok: true } }; },
  };
}

/** React GIẢ để chạy CHỖ NỐI (vòng soát 1): renderToStaticMarkup không chạy useEffect, nên ManPin / ManThu / ManChay / BanPhimPin dựng bằng
 *  React giả — gọi thành phần như hàm; useState lấy giá trị đặt sẵn theo thứ tự (RG.hang), setter ghi vào RG.dat[i]; useEffect gom { fn, deps }
 *  vào RG.hieuUng; phần tử giữ key. Vòng soát 2: gan() chạy vòng đời như React (vẽ lại → so mảng phụ thuộc → hàm dọn cũ rồi hiệu ứng mới; gỡ →
 *  mọi hàm dọn; useRef giữ qua các lần vẽ). thay = { 'mẫu đường dẫn import': 'mã ESM thay thế' } (api, ảnh, thành phần không liên quan). */
const RG = { hang: [], dat: [], hieuUng: [], refs: null, iRef: 0 };
function gan(C) {
  const o = [], refs = [];
  return {
    ve(p) {
      RG.hang = []; RG.dat = []; RG.hieuUng = []; RG.refs = refs; RG.iRef = 0;
      const cay = C(p);
      RG.hieuUng.forEach((h, i) => {
        const cu = o[i];
        if (cu && h.deps && cu.deps && h.deps.length === cu.deps.length && h.deps.every((d, j) => Object.is(d, cu.deps[j]))) return;
        cu?.don?.();
        const r = h.fn();
        o[i] = { deps: h.deps, don: typeof r === 'function' ? r : null };
      });
      RG.refs = null;
      return cay;
    },
    go() { o.forEach((x) => x?.don?.()); o.length = 0; },
  };
}
async function dungGia(tep, thay = {}) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const tao = (type, props, key) => ({ type, props: props || {}, key });
  globalThis.__MK2C_RG = {
    useState: (d) => { const i = RG.dat.length; RG.dat.push([]); return [RG.hang.length ? RG.hang.shift() : (typeof d === 'function' ? d() : d), (x) => RG.dat[i].push(x)]; },
    useEffect: (fn, deps) => { RG.hieuUng.push({ fn, deps }); },
    useRef: (v) => { if (!RG.refs) return { current: v }; const i = RG.iRef++; return (RG.refs[i] ||= { current: v }); },
    useCallback: (f) => f, useMemo: (f) => f(), jsx: tao, jsxs: tao, Fragment: 'frag',
  };
  const plug = { name: 'mk2c-rg', setup(b) {
    b.onResolve({ filter: /^react(\/jsx-runtime)?$/ }, () => ({ path: 'react', namespace: 'rg' }));
    for (const mau of Object.keys(thay)) b.onResolve({ filter: new RegExp(mau) }, () => ({ path: mau, namespace: 'rg-thay' }));
    b.onLoad({ filter: /.*/, namespace: 'rg' }, () => ({ loader: 'js', contents: 'module.exports = globalThis.__MK2C_RG;' }));
    b.onLoad({ filter: /.*/, namespace: 'rg-thay' }, (a) => ({ loader: 'js', contents: thay[a.path] }));
  } };
  try {
    const kq = await esbuild.build({ entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent', plugins: [plug],
      loader: { '.png': 'empty', '.jpg': 'empty', '.svg': 'empty', '.css': 'empty' } });
    const m = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
    return m.exports.default;
  } catch (e) { k(`dựng ${path.basename(tep)} với React giả`, false, e.message.slice(0, 160)); return null; }
}
const chuRG = (n) => (n == null || typeof n === 'boolean' ? '' : Array.isArray(n) ? n.map(chuRG).join('') : typeof n !== 'object' ? String(n) : chuRG(n.props?.children));
const timRG = (n, dk, ra = []) => { if (Array.isArray(n)) n.forEach((x) => timRG(x, dk, ra)); else if (n && typeof n === 'object') { if (dk(n)) ra.push(n); timRG(n.props?.children, dk, ra); } return ra; };

async function main() {
  // ═════════════ [A] Quầy — hàm thuần + vòng chờ ═════════════
  muc('[A] tinh.js — xetLayPin · hoiPinMoi · choPinManKhach (quầy chờ khách gõ trên màn khách)');
  let T = {};
  try { T = await import(pathToFileURL(path.join(SRC, 'pages', 'BanHang', 'tinh.js')).href); } catch (e) { k('nạp tinh.js', false, e.message); }
  const xl = typeof T.xetLayPin === 'function' ? T.xetLayPin : () => 'khong_co_ham';
  k('A1 xetLayPin: { kq: { pin } } → nhan · { kq: { cho } } → cho · { kq: { huy } } → huy',
    xl({ kq: { pin: PIN } }) === 'nhan' && xl({ kq: { cho: true } }) === 'cho' && xl({ kq: { huy: true } }) === 'huy',
    J([xl({ kq: { pin: PIN } }), xl({ kq: { cho: true } }), xl({ kq: { huy: true } })]));
  k('A4 (K5) màn khách / máy chủ không dùng được: { mang } · { loi } · { kq: { het } } · null → tay (quầy nhập trên máy này)',
    xl({ mang: true }) === 'tay' && xl({ loi: { code: 'LOI_MAY_CHU' } }) === 'tay' && xl({ kq: { het: true } }) === 'tay' && xl(null) === 'tay',
    J([xl({ mang: true }), xl({ loi: {} }), xl({ kq: { het: true } }), xl(null)]));
  k('G4 khách Huỷ về muộn khi quầy ĐANG GỬI (đã lấy PIN, đang thu) → cho (không bỏ trừ tài khoản giữa chừng); không truyền dangGui → huy',
    xl({ kq: { huy: true } }, { dangGui: true }) === 'cho' && xl({ kq: { huy: true } }) === 'huy', J([xl({ kq: { huy: true } }, { dangGui: true })]));
  const hm = typeof T.hoiPinMoi === 'function' ? T.hoiPinMoi : (h, m) => m;
  const h1 = hm(null, { cach: 'tien_mat', i: 0, kieu: 'nhap', loi: 'PIN không đúng — nhập lại', sai: true });
  const h2 = hm(h1, { cach: 'tien_mat', i: 0, kieu: 'nhap', loi: 'PIN không đúng — nhập lại', sai: true });
  k('G1 sai PIN hai lần LIỀN (cùng nội dung) → lan khác nhau (1 → 2) — ManPin dựng lại, màn khách có lượt mới', h1.lan === 1 && h2.lan === 2 && h2.loi === h1.loi, J([h1.lan, h2.lan]));

  const cpm = typeof T.choPinManKhach === 'function' ? T.choPinManKhach : null;
  const chay = async (mk, them = {}, ms = 60) => {
    const kq = { nhan: [], huy: 0, tay: 0 };
    if (!cpm) return { kq, dung: () => {} };
    const dung = cpm(mk, { buoc: 'khach', lai: false, nhip: 5, nhan: (p) => kq.nhan.push(p), huy: () => { kq.huy++; }, tay: () => { kq.tay++; }, ...them });
    await cho(ms);
    return { kq, dung };
  };
  {
    const mk = mkGia();
    const { kq, dung } = await chay(mk);
    const soLay = mk.log.filter((x) => x[0] === 'lay').length;
    dung();
    k('A5 màn khách im (cho mãi) → quầy hỏi lặp ĐÚNG lượt L1; "Nhập trên máy này" (dừng) → đóng lượt L1, không nhận / huỷ / tay',
      soLay >= 3 && mk.log.filter((x) => x[0] === 'lay').every((x) => x[1] === 'L1') && J(mk.log[mk.log.length - 1]) === J(['dong', 'L1'])
        && !kq.nhan.length && !kq.huy && !kq.tay && J(mk.log[0]) === J(['mo', 'khach', false]), J(mk.log.slice(0, 3)) + ' … ' + J(mk.log.slice(-1)));
  }
  {
    const mk = mkGia({ mo: () => ({ mang: true }) });
    const { kq, dung } = await chay(mk, {}, 20); dung();
    k('A4b mở lượt hỏng (mất mạng) → tay ngay, không hỏi PIN', kq.tay === 1 && !mk.log.some((x) => x[0] === 'lay'), J(mk.log));
  }
  {
    const mk = mkGia({ lay: () => ({ mang: true }) });
    const { kq, dung } = await chay(mk, {}, 30); dung();
    k('A4c đang chờ thì mất mạng → tay, đóng lượt đang mở (không treo "đang chờ")', kq.tay === 1 && mk.log.some((x) => x[0] === 'dong' && x[1] === 'L1')
      && mk.log.filter((x) => x[0] === 'lay').length === 1, J(mk.log));
  }
  {
    const mk = mkGia({ lay: (log) => (log.filter((x) => x[0] === 'lay').length >= 2 ? { kq: { huy: true } } : { kq: { cho: true } }) });
    const { kq, dung } = await chay(mk); dung();
    k('C4 khách bấm Huỷ trên màn khách → quầy huy (onBo = về chọn cách trả), thôi hỏi', kq.huy === 1 && mk.log.filter((x) => x[0] === 'lay').length === 2 && !kq.nhan.length, J(mk.log));
  }
  {
    let gui = false;
    const mk = mkGia({ lay: () => ({ kq: { pin: PIN } }) });
    const nhan = [];
    const { dung } = await chay(mk, { dangGui: () => gui, nhan: (p) => { nhan.push(p); gui = true; } }, 60);
    dung();
    k('A6b nhận PIN từ màn khách → nhan("7391") MỘT lần, quầy đang thu (dangGui) → không mở lượt lại', J(nhan) === J([PIN]) && mk.soMo() === 1, J(mk.log));
  }
  {
    const mk = mkGia({ lay: (log) => (log.filter((x) => x[0] === 'lay').length === 1 ? { kq: { pin: PIN } } : { kq: { cho: true } }) });
    const { kq, dung } = await chay(mk, {}, 80); dung();
    k('G8 nhận PIN mà quầy KHÔNG bắt đầu thu (thoát im: chờ phí giao…) → đóng L1, mở lượt MỚI (không kẹt "đang chờ")',
      J(kq.nhan) === J([PIN]) && mk.soMo() >= 2 && mk.log.some((x) => x[0] === 'dong' && x[1] === 'L1'), J(mk.log.slice(0, 6)));
  }
  {
    const mk = mkGia({ lay: (log) => (log.filter((x) => x[0] === 'lay').length === 1 ? { kq: { pin: PIN } } : { kq: { cho: true } }) });
    const { dung } = await chay(mk, { lai: true }, 80); dung();
    const mo = mk.log.filter((x) => x[0] === 'mo');
    k('G11 lượt mở lại sau khi thoát im KHÔNG mang cờ "PIN chưa đúng" của lượt trước (lai: true → lượt sau lai false)',
      mo.length >= 2 && mo[0][2] === true && mo[1][2] === false, J(mo));
  }
  {
    // G13 (vòng soát 3): nhận PIN, quầy đang thu LÂU HƠN 2 nhịp rồi thu hỏng (đã nhả phiên — màn PIN vẫn gắn) → vòng chờ vẫn chạy: đóng L1, mở lượt mới
    let gui = true;
    const mk = mkGia({ lay: (log) => (log.filter((x) => x[0] === 'lay').length === 1 ? { kq: { pin: PIN } } : { kq: { cho: true } }) });
    const { kq, dung } = await chay(mk, { dangGui: () => gui }, 40);
    const moKhiGui = mk.soMo();
    gui = false;
    await cho(40); dung();
    k('G13 (K5) quầy thu lâu (> 2 nhịp) rồi thu hỏng, màn PIN còn → KHÔNG treo "Đang chờ khách": đóng L1, mở lượt mới (trong lúc thu không mở)',
      J(kq.nhan) === J([PIN]) && moKhiGui === 1 && mk.soMo() >= 2 && mk.log.some((x) => J(x) === J(['dong', 'L1'])), `${moKhiGui} ${J(mk.log.slice(0, 6))}`);
  }
  {
    // A5b (vòng soát 3): dừng (gỡ / nhập tay) TRƯỚC khi moPin trả lời → lượt mở về muộn bị đóng ngay, không hỏi
    const mk = mkGia({ mo: async () => { await cho(30); return { kq: { luot: 'L1' } }; } });
    const { dung } = await chay(mk, {}, 0);
    dung();
    await cho(50);
    k('A5b dừng trước khi lượt mở xong → lượt mở về muộn bị đóng (màn khách không còn bàn phím mồ côi), không hỏi PIN',
      mk.log.some((x) => J(x) === J(['dong', 'L1'])) && !mk.log.some((x) => x[0] === 'lay'), J(mk.log));
  }
  const h3 = hm({ ...h2, tay: true }, { cach: 'tien_mat', i: 1, kieu: 'nhap', loi: '' });
  const h4 = hm(null, { cach: 'tien_mat', i: 0, kieu: 'nhap', loi: '' });
  k('G10 (K5) nhân viên đã chọn "Nhập trên máy này" → giữ qua mọi lần đặt lại màn PIN (bước mẹ, nhập lại); lượt hỏi mới (từ null) → chưa chọn',
    h3.tay === true && h3.lan === 3 && !h4.tay, J([h3.tay, h3.lan, h4.tay]));

  // ═════════════ [B] ManPin.jsx thật + chỗ nối BanHangMoi ═════════════
  muc('[B] ManPin.jsx thật — có màn khách ghép: "Đang chờ khách nhập PIN trên màn khách" + "Nhập trên máy này"; không có: bàn phím như cũ');
  let vePin = null;
  try { vePin = dung(path.join(SRC, 'pages', 'BanHang', 'ManPin.jsx')); } catch (e) { k('B0 dựng được ManPin.jsx', false, e.message.slice(0, 160)); }
  const mkRong = mkGia();
  const pinCo = { tieuDe: 'PIN của khách', loi: '', kieu: 'nhap', dangGui: false, onXong() {}, onDat() {}, onBo() {}, buoc: 'khach', lai: false };
  const hCo = vePin ? vePin({ ...pinCo, manKhach: mkRong }) : '';
  k('A2 có màn khách + kiểu nhập → "Đang chờ khách nhập PIN trên màn khách" + nút "Nhập trên máy này" + "Bỏ trừ tài khoản", KHÔNG phím số trên máy quầy',
    /Đang chờ khách nhập PIN trên màn khách/.test(hCo) && /Nhập trên máy này/.test(hCo) && /Bỏ trừ tài khoản/.test(hCo) && phimSo(hCo) === '', hCo.slice(0, 300));
  const hKhong = vePin ? vePin({ ...pinCo, manKhach: null }) : '';
  const hDat = vePin ? vePin({ ...pinCo, kieu: 'dat', manKhach: mkRong }) : '';
  k('A3 (K5) không ghép màn khách → bàn phím máy quầy như hôm nay ("Xoay máy cho khách tự nhập", phím 1–9, 0)',
    /Xoay máy cho khách tự nhập/.test(hKhong) && phimSo(hKhong) === '1234567890' && !/Đang chờ khách nhập PIN/.test(hKhong), hKhong.slice(0, 200));
  k('A3b (Q2) khách CHƯA có PIN (kiểu đặt) dù có màn khách → đặt PIN trên máy quầy', /chưa có PIN/.test(hDat) && phimSo(hDat) === '1234567890' && !/Đang chờ khách/.test(hDat), hDat.slice(0, 200));
  const bh = fs.readFileSync(path.join(SRC, 'pages', 'BanHang', 'BanHangMoi.jsx'), 'utf8');
  const nhanhSai = (bh.match(/if \(viecPin === 'nhap_lai'\)[^\n]*/) || [''])[0];
  const nhanhDat = (bh.match(/else if \(viecPin === 'dat_pin'\)[^\n]*/) || [''])[0];
  k('G1b BanHangMoi: key của ManPin có lan (sai hai lần liền vẫn dựng lại) · mọi chỗ đặt hỏi PIN qua hoiPinMoi',
    bh.includes('key={`${hoiPin.kieu}-${hoiPin.i}-${hoiPin.lan}`}') && /hoiPinMoi\(/.test(nhanhSai) && /hoiPinMoi\(/.test(nhanhDat), nhanhSai.slice(0, 160));
  k('G2 lai chỉ từ cờ sai (nhánh PIN_SAI có sai: true; nhánh đặt PIN không) — không suy từ chữ loi ("Đã đặt PIN…")',
    bh.includes('lai={!!hoiPin.sai}') && /sai: true/.test(nhanhSai) && !/sai: true/.test(nhanhDat) && !/lai=\{!!hoiPin\.loi\}/.test(bh), nhanhDat.slice(0, 160));
  k('F2b BanHangMoi truyền ManPin: manKhach chỉ khi có màn khách ghép · buoc theo bước PIN (khach | me)',
    bh.includes('manKhach={coManKhach ? manKhach : null}') && bh.includes('buoc={buocPin[hoiPin.i]}'));
  k('A6 (K5) khách không tài khoản / ví 0 → không hỏi PIN: thu() vẫn chỉ hỏi PIN khi soDuDung + soDuMeDung > 0 (dò chuỗi)',
    /if \(soDuDung \+ soDuMeDung > 0\) \{ setHoiPin\(/.test(bh));
  const nhanhDatXong = (bh.match(/setHoiPin\(\(h\) => hoiPinMoi\(h, \{ \.\.\.h, i: 0, da: \{\}, kieu: thongBao[^\n]*/) || [''])[0];
  const nhanhMe = (bh.match(/if \(hoiPin\.i \+ 1 < buocPin\.length\)[^\n]*/) || [''])[0];
  k('G2b sang bước PIN mẹ → sai: false (màn khách bước mẹ KHÔNG hiện "PIN chưa đúng" của bước trước) · qua hoiPinMoi',
    /hoiPinMoi\(hoiPin, \{ \.\.\.hoiPin, i: hoiPin\.i \+ 1, da, loi: '', sai: false \}\)/.test(nhanhMe), nhanhMe.slice(0, 200));
  k('G12 (K5) BanHangMoi: ManPin nhận nhapTay từ hoiPin.tay + onTay ghi lựa chọn vào hoiPin; đặt PIN lần đầu ở quầy (Q2) xong → bước nhập lại vẫn ở quầy (tay: true)',
    bh.includes('nhapTay={!!hoiPin.tay}') && /onTay=\{\(\) => setHoiPin\(\(h\) => \(h \? \{ \.\.\.h, tay: true \} : h\)\)\}/.test(bh) && /tay: true/.test(nhanhDatXong),
    nhanhDatXong.slice(0, 200));

  // ═════════════ [B2] ManPin chạy HIỆU ỨNG thật (React giả) — chỗ nối vòng chờ ↔ onXong / onBo / nhập tay ═════════════
  muc('[B2] ManPin.jsx thật với React giả — chạy hiệu ứng chờ màn khách, bấm nút (vòng soát 1: renderToStaticMarkup không chạy useEffect)');
  const ManPinG = await dungGia(path.join(SRC, 'pages', 'BanHang', 'ManPin.jsx'));
  // gắn ManPin như React, vẽ lần đầu; trả: goi (callback cha), cay, veLai(them) — cha đổi props (vd nhapTay sau onTay), go() — gỡ ManPin
  const ganMP = (mk, them = {}) => {
    const goi = { xong: [], bo: 0, tay: 0 };
    const g = gan(ManPinG);
    const p0 = { tieuDe: 'PIN của khách', loi: '', kieu: 'nhap', dangGui: false, onXong: (p) => goi.xong.push(p), onDat() {}, onBo: () => { goi.bo++; },
      onTay: () => { goi.tay++; }, manKhach: mk, buoc: 'khach', lai: false, ...them };
    return { goi, cay: g.ve(p0), veLai: (t) => g.ve({ ...p0, ...t }), go: g.go };
  };
  if (ManPinG) {
    const mk1 = mkGia({ lay: () => ({ kq: { pin: PIN } }) });
    const r1 = ganMP(mk1); await cho(40); r1.go();
    k('M1 khách gõ PIN trên màn khách → ManPin gọi onXong("7391") MỘT lần (quầy gửi kèm phiên như cũ), không onBo', J(r1.goi.xong) === J([PIN]) && r1.goi.bo === 0, J(r1.goi));
    const r2 = ganMP(mkGia({ lay: () => ({ kq: { huy: true } }) })); await cho(40); r2.go();
    k('M2 khách bấm Huỷ trên màn khách → ManPin gọi onBo (về chọn cách trả), không onXong', r2.goi.bo === 1 && !r2.goi.xong.length, J(r2.goi));
    const r3 = ganMP(mkGia({ lay: () => ({ mang: true }) })); await cho(40); r3.go();
    k('M3 (K5) màn khách / mạng hỏng giữa chừng → ManPin báo onTay MỘT lần (cha ghi nhapTay → bàn phím quầy)', r3.goi.tay === 1 && !r3.goi.xong.length && !r3.goi.bo, J(r3.goi));
    const mk4 = mkGia();
    const r4 = ganMP(mk4, { nhapTay: true }); await cho(20); r4.go();
    k('M4 (K5) cha đã nhớ "nhập tay" (nhapTay) → ManPin dựng lại hiện bàn phím quầy ngay, KHÔNG mở lượt màn khách',
      !/Đang chờ khách/.test(chuRG(r4.cay)) && timRG(r4.cay, (n) => n.type === 'button' && /^\d$/.test(chuRG(n))).length === 10 && !mk4.log.length,
      J(mk4.log) + ' ' + chuRG(r4.cay).slice(0, 120));
    // M5 (vòng soát 2): bấm nút → cha ghi nhapTay → vẽ lại: hàm dừng ĐÓNG lượt L1 NGAY lúc vẽ lại (ManPin còn gắn — chưa gỡ), quầy hiện bàn phím.
    // (Đóng lượt = vòng chờ dừng — A5; màn khách thôi bàn phím — B1b. Nhịp hỏi thật 1 s nên bài không đếm "thôi hỏi" trong vài chục ms.)
    const mk5 = mkGia();
    const r5 = ganMP(mk5); await cho(30);
    const nutTay = timRG(r5.cay, (n) => n.type === 'button' && chuRG(n) === 'Nhập trên máy này')[0];
    nutTay?.props.onClick();
    const dongTruoc5 = mk5.log.some((x) => x[0] === 'dong');
    const cay5 = r5.goi.tay === 1 ? r5.veLai({ nhapTay: true }) : null;
    const dongSau5 = mk5.log.some((x) => J(x) === J(['dong', 'L1']));
    r5.go();
    k('M5 bấm "Nhập trên máy này" → onTay; cha ghi nhapTay → vẽ lại ĐÓNG lượt L1 ngay (chưa gỡ ManPin), quầy hiện bàn phím',
      !!nutTay && r5.goi.tay === 1 && !dongTruoc5 && dongSau5 && !!cay5 && timRG(cay5, (n) => n.type === 'button' && /^\d$/.test(chuRG(n))).length === 10,
      J(r5.goi) + ' ' + J([dongTruoc5, dongSau5]) + ' ' + J(mk5.log.slice(-3)));
    // M6 (vòng soát 2): gỡ ManPin (sang bước mẹ / bỏ / xong) → hàm dừng đóng lượt (vòng cũ không còn hẹn mở lại đè lượt bước mẹ — A5 / BV-DUNG-KHONG-DONG)
    const mk6 = mkGia();
    const r6 = ganMP(mk6); await cho(30);
    const dongTruoc6 = mk6.log.some((x) => x[0] === 'dong');
    r6.go();
    k('M6 gỡ ManPin → hàm dừng đóng lượt L1 (trước khi gỡ chưa đóng)', !dongTruoc6 && J(mk6.log[mk6.log.length - 1]) === J(['dong', 'L1']), J(mk6.log.slice(-3)));
    // M7 (vòng soát 3): dây "quầy đang thu" — nhận PIN, cha vẽ lại với dangGui true → vòng chờ đọc giá trị MỚI: qua 2 nhịp thật (> 2 s) không đóng / mở lượt
    const mk7 = mkGia({ lay: (log) => (log.filter((x) => x[0] === 'lay').length === 1 ? { kq: { pin: PIN } } : { kq: { cho: true } }) });
    const r7 = ganMP(mk7); await cho(30);
    r7.veLai({ dangGui: true });
    await cho(2300);
    const log7 = J(mk7.log);
    r7.go();
    k('M7 nhận PIN, cha vẽ lại dangGui = true (đang thu) → qua 2 nhịp thật vẫn KHÔNG đóng / mở lại lượt (màn khách giữ "Đang kiểm tra PIN…")',
      J(r7.goi.xong) === J([PIN]) && mk7.soMo() === 1 && !JSON.parse(log7).some((x) => x[0] === 'dong'), log7);
    // M8 (vòng soát 3): vẽ lại với manKhach là object MỚI (useQuayManKhach trả object mới mỗi lần vẽ), tay không đổi → KHÔNG đóng / mở lượt
    const mk8 = mkGia();
    const r8 = ganMP(mk8); await cho(20);
    const truoc8 = J(mk8.log.filter((x) => x[0] !== 'lay'));
    r8.veLai({ manKhach: { ...mk8 } });
    const sau8 = J(mk8.log.filter((x) => x[0] !== 'lay'));
    r8.go();
    k('M8 cha vẽ lại (manKhach object mới, cùng chức năng) → lượt giữ nguyên: không đóng, không mở lượt mới (bàn phím màn khách không xoá số đang gõ)',
      truoc8 === sau8 && truoc8 === J([['mo', 'khach', false]]), `${truoc8} → ${sau8}`);
  } else for (const t of ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8']) k(`${t} (không dựng được ManPin.jsx với React giả)`, false);

  // ═════════════ [C] Màn khách — BanPhimPin.jsx / ManThu.jsx thật ═════════════
  muc('[C] Màn khách — bàn phím PIN (Q1 cố định · Q3 mẹ không tên · Q4 Xác nhận)');
  let veThu = null;
  try { veThu = dung(path.join(SRC, 'pages', 'ManKhach', 'ManThu.jsx')); } catch (e) { k('C0 dựng được ManThu.jsx', false, e.message.slice(0, 160)); }
  const thuGoc = { cach: 'tai_khoan', cho_pin: true, mon: [{ ten: 'Trà thử', so_luong: 1, thanh_tien: 42750 }], tam_tinh: 42750, phi_giao: 0, giam: [], tong: 42750, ten_khach: null };
  const ve = (thu) => (veThu ? veThu({ thu, nhanLuc: 0, onGuiPin() {} }) : '');
  const hK = ve({ ...thuGoc, nhap_pin: { ma_luot: 'm1', buoc: 'khach', lai: false, da_gui: false } });
  k('A1b/C1 nhap_pin → "Mời quý khách nhập PIN" · phím CỐ ĐỊNH theo thứ tự 1…9, 0 · hoá đơn vẫn hiện', /Mời quý khách nhập PIN/.test(hK) && phimSo(hK) === '1234567890' && /Trà thử/.test(hK),
    phimSo(hK) + ' | ' + hK.slice(0, 200));
  k('C3 có Xoá, Huỷ; "Xác nhận" TẮT khi chưa đủ 4 số', /Xoá/.test(hK) && /Huỷ/.test(hK) && /<button[^>]*disabled=""[^>]*>Xác nhận<\/button>/.test(hK), hK.slice(-400));
  const hMe = ve({ ...thuGoc, ten_khach: null, nhap_pin: { ma_luot: 'm2', buoc: 'me', lai: false, da_gui: false } });
  k('F2 (Q3) bước mẹ → "Mời nhập PIN tài khoản mẹ", không tên ai', /Mời nhập PIN tài khoản mẹ/.test(hMe) && !/Mời quý khách nhập PIN/.test(hMe), hMe.slice(0, 200));
  const hLai = ve({ ...thuGoc, nhap_pin: { ma_luot: 'm3', buoc: 'khach', lai: true, da_gui: false } });
  k('G1c lai → "PIN chưa đúng — mời nhập lại" + vẫn có phím; lai sai → không câu đó', /PIN chưa đúng — mời nhập lại/.test(hLai) && phimSo(hLai) === '1234567890' && !/PIN chưa đúng/.test(hK));
  const hGui = ve({ ...thuGoc, nhap_pin: { ma_luot: 'm4', buoc: 'khach', lai: false, da_gui: true } });
  k('C5 đã gửi → "Đang kiểm tra PIN…", không phím', /Đang kiểm tra PIN…/.test(hGui) && phimSo(hGui) === '', hGui.slice(0, 200));
  const hCu = ve(thuGoc);
  k('C6 (K5) không nhap_pin → như MANKHACH-2b: "Thanh toán bằng tài khoản" + "Mời nhập PIN", không phím', /Thanh toán bằng tài khoản/.test(hCu) && /Mời nhập PIN/.test(hCu) && phimSo(hCu) === '');
  const hTrong = ve({ cach: 'tai_khoan', nhap_pin: { ma_luot: 'm5', buoc: 'khach', lai: false, da_gui: false } });
  k('C7 lượt PIN mà chưa có hoá đơn (bước thu chưa báo) → chỉ bàn phím, không "Tổng 0đ"', phimSo(hTrong) === '1234567890' && !/0đ/.test(hTrong), hTrong.slice(0, 200));
  // BanPhimPin với state đặt sẵn (React giả dungGia): chấm thay chữ số, Xác nhận / Huỷ gửi đúng thân
  {
    const Ban = await dungGia(path.join(SRC, 'pages', 'ManKhach', 'BanPhimPin.jsx'));
    const nut = (cay, chuNut) => timRG(cay, (n) => n.type === 'button' && chuRG(n) === chuNut)[0];
    const p = { ma_luot: 'mL', buoc: 'khach', lai: false, da_gui: false };
    if (Ban) {
      RG.hang = ['739', false];
      const c3 = Ban({ p, onGui() {} });
      k('C2 đã gõ 3 số → hiện "●●●", KHÔNG có chữ số đã gõ ("739") trên màn', chuRG(c3).includes('●●●') && !chuRG(c3).includes('739'), chuRG(c3).slice(0, 120));
      const gui = [];
      RG.hang = [PIN, false];
      nut(Ban({ p, onGui: async (t) => { gui.push(t); } }), 'Xác nhận')?.props.onClick();
      RG.hang = ['', false];
      nut(Ban({ p, onGui: async (t) => { gui.push(t); } }), 'Huỷ')?.props.onClick();
      await cho(5);
      k('C2b "Xác nhận" (đủ 4 số) gửi { ma_luot, pin } · "Huỷ" gửi { ma_luot, huy: true } — đúng lượt màn đang thấy',
        J(gui[0]) === J({ ma_luot: 'mL', pin: PIN }) && J(gui[1]) === J({ ma_luot: 'mL', huy: true }), J(gui));
    } else for (const t of ['C2', 'C2b']) k(`${t} (không dựng được BanPhimPin.jsx)`, false);
  }
  const lu = fs.readFileSync(path.join(SRC, 'pages', 'ManKhach', 'luu.js'), 'utf8');
  const bp = fs.existsSync(path.join(SRC, 'pages', 'ManKhach', 'BanPhimPin.jsx')) ? fs.readFileSync(path.join(SRC, 'pages', 'ManKhach', 'BanPhimPin.jsx'), 'utf8') : '';
  k('C8 PIN màn khách không lưu máy / không log: BanPhimPin không localStorage / console; luu.js không chữ pin', bp.length > 0 && !/localStorage|sessionStorage|console\./.test(bp) && !/pin/i.test(lu));
  const api = fs.readFileSync(path.join(SRC, 'utils', 'api.js'), 'utf8');
  k('B8b PIN chỉ đi trong THÂN POST (log máy chủ ghi đường dẫn): guiPin / layPin là POST, không đặt PIN vào đường dẫn',
    /guiPin: \(khoa, than\) => api\.request\('\/man-khach\/pin', \{ method: 'POST', body: JSON\.stringify\(than\)/.test(api)
      && /layPin: \(quayId, luot\) => api\.post\('\/man-khach\/quay\/pin-lay'/.test(api));

  // ═════════════ [C2] Đường gửi PIN của màn khách: ManThu → BanPhimPin.onGui → ManChay → manKhachApi.guiPin (React giả) ═════════════
  muc('[C2] Màn khách — nút bấm đi TRỌN tới api: ManThu nối onGuiPin vào bàn phím · ManChay gọi manKhachApi.guiPin(khoá màn, thân)');
  const ESM_RONG = 'export default function Rong() { return null; }';
  const ManThuG = await dungGia(path.join(SRC, 'pages', 'ManKhach', 'ManThu.jsx'), { 'TheQr$': ESM_RONG });
  if (ManThuG) {
    RG.hang = []; RG.dat = []; RG.hieuUng = [];
    const onGuiPin = async () => {};
    const cay = ManThuG({ thu: { ...thuGoc, nhap_pin: { ma_luot: 'mW', buoc: 'khach', lai: false, da_gui: false } }, nhanLuc: 0, onGuiPin });
    const ban = timRG(cay, (n) => n.props?.p?.ma_luot === 'mW')[0];
    k('W1 ManThu đưa ĐÚNG onGuiPin của ManChay vào bàn phím PIN (p = nhap_pin của máy chủ)', !!ban && ban.props.onGui === onGuiPin, ban ? Object.keys(ban.props).join(',') : 'không thấy bàn phím');
    k('W1b bàn phím mang key = ma_luot (lượt mới → bàn phím mới, số gõ dở của lượt cũ không theo sang)', ban?.key === 'mW', String(ban?.key));
  } else k('W1 (không dựng được ManThu.jsx với React giả)', false);
  const guiApi = [];
  globalThis.__MK2C_GUI = async (...a) => { guiApi.push(a); return { ok: true }; };
  const ManChayG = await dungGia(path.join(SRC, 'pages', 'ManKhach', 'ManChay.jsx'), {
    'utils/api$': 'export const manKhachApi = { guiPin: (...a) => globalThis.__MK2C_GUI(...a), trangThai: async () => ({}), noiDung: async () => ({}), chonVoucher: async () => ({}) };',
    'ManChonVoucher$': ESM_RONG, 'TrangRanh$': ESM_RONG, 'TheQr$': ESM_RONG,
  });
  if (ManChayG) {
    const veMC = (onMatQuyen = () => {}) => {
      RG.hang = [{ che_do: 'thu', thu: { ...thuGoc, nhap_pin: { ma_luot: 'mW', buoc: 'khach', lai: false, da_gui: false } }, nhanLuc: 0 }]; RG.dat = []; RG.hieuUng = [];
      const cay = ManChayG({ khoa: 'khoaW', onMatQuyen });
      return timRG(cay, (n) => typeof n.props?.onGuiPin === 'function')[0];
    };
    const thuEl = veMC();
    await thuEl?.props.onGuiPin({ ma_luot: 'mW', pin: PIN });
    k('W2 ManChay: bấm Xác nhận → manKhachApi.guiPin("khoaW", { ma_luot, pin }) — khoá màn của chính máy này, thân nguyên', J(guiApi) === J([['khoaW', { ma_luot: 'mW', pin: PIN }]]), J(guiApi));
    let matQuyen = 0;
    globalThis.__MK2C_GUI = async () => { const e = new Error('thu hồi'); e.code = 'KHOA_THU_HOI'; throw e; };
    await veMC(() => { matQuyen++; })?.props.onGuiPin({ ma_luot: 'mW', huy: true });
    k('W3 màn khách đã bị thu hồi khi gửi PIN → về màn ghép (onMatQuyen), không kẹt', matQuyen === 1, String(matQuyen));
  } else for (const t of ['W2', 'W3']) k(`${t} (không dựng được ManChay.jsx với React giả)`, false);

  // ═════════════ [D] Máy chủ thật ═════════════
  // Đồng hồ đơn điệu giả (SONG_GIAY 10 s · nhịp chạm 300 ms) + bắt hẹn giờ 60 s xoá PIN (chạy tay — B3b)
  const nowGoc = performance.now.bind(performance);
  let lech = 0;
  performance.now = () => nowGoc() + lech;
  const hen60 = [];
  const stGoc = global.setTimeout, ctGoc = global.clearTimeout;
  global.setTimeout = (fn, ms, ...a) => {
    if (ms === 60000) { const t = { fn, da_xoa: false, unref() { return t; } }; hen60.push(t); return t; }
    return stGoc(fn, ms, ...a);
  };
  global.clearTimeout = (t) => { if (t && typeof t === 'object' && 'da_xoa' in t) { t.da_xoa = true; return undefined; } return ctGoc(t); };

  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const sx = require(path.join(GOC, 'server', 'utils', 'sxApi.js'));
  sx.checkStock = async () => ({ sufficient: true });
  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_GIA_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: hmac(chuoiKy(data)) });
  });
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;
  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/thanh-toan', require(R('thanh-toan.js')));
  app.use('/api/pos/wallets', require(R('wallets.js')));
  app.use('/api/pos/man-khach', require(R('man-khach.js')));
  let pinMk = {};
  try { pinMk = require(path.join(GOC, 'server', 'utils', 'pinManKhach.js')); } catch { /* chưa có — các ca D đỏ riêng */ }
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const chuId = (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id;
  const tkChu = jwt.sign({ userId: chuId }, KHOA_NV, { expiresIn: '1h' });
  const nvId = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_mk2c', 'x', 'NV', 'staff', 1)")).lastInsertRowid);
  const tkNv = jwt.sign({ userId: nvId }, KHOA_NV, { expiresIn: '1h' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['nhandiem_enabled', '0'], ['man_khach_hien_ten', '0']]) await datCaiDat(a, b);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 42750, ton_gan_nhat = NULL WHERE id = ?', [sp.id]);
  const mon = () => [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1, from_package: false }];
  const traLoi = [];   // MỌI câu trả lời của luồng (trừ pin-lay của đúng quầy) — quét tìm PIN (B8)
  const goi = async (method, url, body, tk, them = {}, ghi = true) => {
    const headers = { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...them };
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      if (ghi) traLoi.push(`${url} ${tho}`);
      return { status: r.status, j, tho, h: r.headers };
    } finally { noiLai(); }
  };
  const mt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  let soQuay = 0;
  const capQuay = async () => {
    const q = (await goi('POST', '/man-khach/quay/mo', {}, tkNv)).j;
    const g = (await goi('POST', '/man-khach/ghep', { ma: q.ma, ten: 'Màn ' + (++soQuay) })).j;
    return { id: q.quay_id, khoa: g.khoa };
  };
  const tt = async (q) => { const r = await goi('GET', '/man-khach/trang-thai', undefined, null, { [H_KHOA]: q.khoa }); return { ...r.j, tho: r.tho, status: r.status }; };
  const moPin = (q, buoc = 'khach', lai = false, tk = tkNv) => goi('POST', '/man-khach/quay/pin-mo', { quay_id: q.id, buoc, lai }, tk);
  const layPin = (q, luot, tk = tkNv) => goi('POST', '/man-khach/quay/pin-lay', { quay_id: q.id, luot }, tk, {}, false);
  const dongPin = (q, luot, tk = tkNv) => goi('POST', '/man-khach/quay/pin-dong', { quay_id: q.id, luot }, tk);
  const guiPin = (q, than, khoa = q.khoa) => { lech += 400; return goi('POST', '/man-khach/pin', than, null, { [H_KHOA]: khoa }); };
  const maLuot = async (q) => (await tt(q)).thu?.nhap_pin?.ma_luot;
  let soKhach = 0;
  const khach = async (napVi = 0) => {
    const sdt = '0938' + String(700000 + (++soKhach));
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Tên Bí Mật ' + soKhach, getNow()]);
    if (napVi) await goi('POST', '/wallets/topup', { phone: sdt, amount: napVi }, tkChu);
    await goi('POST', '/thanh-toan/pin', { phone: sdt, pin: '1357', pin_lai: '1357' }, tkNv);
    return sdt;
  };
  const coTK = (sdt) => ({ customer_phone: sdt, customer_name: 'Tên Bí Mật', items: mon() });
  const bangKho = async () => {
    const ds = (await db.query("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")).map((r) => r.name);
    const ra = {};
    for (const t of ds) ra[t] = await db.query(`SELECT * FROM "${t}"`);
    return J(ra);
  };

  muc('[D1] Một lượt PIN: quầy mở → màn khách gõ → quầy lấy MỘT lần');
  const qA = await capQuay();
  const mA = await moPin(qA);
  const luotA = mA.j.luot;
  const sA = await tt(qA);
  k('A1c quầy mở lượt (JWT) → 200 + luot; màn khách: che_do thu, nhap_pin { buoc khach, chưa gửi }, KHÔNG có luot bí mật',
    mA.status === 200 && typeof luotA === 'string' && luotA.length >= 16 && sA.che_do === 'thu' && sA.thu?.nhap_pin?.buoc === 'khach' && sA.thu?.nhap_pin?.da_gui === false
      && !sA.tho.includes(luotA), `${mt(mA)} ${J(sA.thu).slice(0, 200)}`);
  const truocKho = await bangKho();
  const gA = await guiPin(qA, { ma_luot: sA.thu?.nhap_pin?.ma_luot, pin: PIN });
  const sA2 = await tt(qA);
  k('B1a màn khách gửi 4 số → 200 { ok } (KHÔNG trả lại PIN, không đúng / sai); màn khách "đã gửi"', gA.status === 200 && gA.j.ok === true && !coPin(gA.tho)
    && sA2.thu?.nhap_pin?.da_gui === true && !coPin(sA2.tho), `${mt(gA)} ${gA.tho.slice(0, 120)} | ${J(sA2.thu?.nhap_pin)}`);
  const lA = await layPin(qA, luotA);
  k('B1 quầy lấy đúng luot → nhận đúng PIN; câu trả lời Cache-Control: no-store (B9)', lA.status === 200 && lA.j.pin === PIN && /no-store/.test(lA.h.get('cache-control') || ''),
    `${mt(lA)} ${J(lA.j)} cc=${lA.h.get('cache-control')}`);
  const lA2 = await layPin(qA, luotA);
  k('B2 lấy lần 2 → KHÔNG còn PIN', lA2.status === 200 && lA2.j.pin === undefined && !coPin(lA2.tho), lA2.tho.slice(0, 120));
  k('B10 cả lượt (gửi + lấy) KHÔNG ghi gì vào kho (mọi bảng y hệt trước khi gửi)', (await bangKho()) === truocKho);
  const sA3 = await tt(qA);
  k('C5b quầy đã lấy PIN (đang thu) → màn khách "đã gửi" (Đang kiểm tra PIN…), không về bàn phím', sA3.thu?.nhap_pin?.da_gui === true, J(sA3.thu?.nhap_pin));
  await dongPin(qA, luotA);
  k('B1b quầy đóng lượt → màn khách hết bàn phím', !(await tt(qA)).thu?.nhap_pin);
  const luotA2 = (await moPin(qA)).j.luot;
  await guiPin(qA, { ma_luot: await maLuot(qA), pin: PIN });
  await layPin(qA, luotA2);
  lech += 15000;
  const sA5 = await tt(qA);
  lech += 43000;
  const sA6 = await tt(qA);
  lech += 3000;
  const sA7 = await tt(qA);
  k('C5c quầy đã lấy PIN, thu chậm (15 s, 58 s > 10 s nhịp hỏi) → màn khách vẫn "Đang kiểm tra PIN…"; 61 s mà quầy không đóng → lượt tự chết',
    sA5.thu?.nhap_pin?.da_gui === true && sA6.thu?.nhap_pin?.da_gui === true && !sA7.thu?.nhap_pin, J([sA5.thu?.nhap_pin, sA6.thu?.nhap_pin, sA7.thu?.nhap_pin]));
  await dongPin(qA, luotA2);

  muc('[D2] Gắn đúng quầy · đúng lượt · đúng người');
  const qB = await capQuay();
  const qC = await capQuay();
  const luotB = (await moPin(qB)).j.luot;
  const maB = await maLuot(qB);
  const gC = await guiPin(qC, { ma_luot: maB, pin: PIN });
  k('B4 màn khách quầy C gửi (cả khi biết ma_luot của B) → 409, quầy B không nhận PIN', gC.status === 409 && (await layPin(qB, luotB)).j.pin === undefined, mt(gC));
  await guiPin(qB, { ma_luot: maB, pin: PIN });
  const lSai = await layPin(qB, 'luot_sai_' + ngauNhien());
  k('B5 lấy với luot sai (cùng quầy) → het, không PIN', lSai.j.het === true && lSai.j.pin === undefined, J(lSai.j));
  const lNguoi = await layPin(qB, luotB, tkChu);
  k('G6 tài khoản KHÁC (biết đúng luot của quầy B) lấy → het, không PIN', lNguoi.j.het === true && lNguoi.j.pin === undefined, J(lNguoi.j));
  await dongPin(qB, luotB, tkChu);
  k('G6b tài khoản khác đóng lượt → không đóng được (lượt vẫn còn, đúng người vẫn lấy được PIN)', (await layPin(qB, luotB)).j.pin === PIN);
  const luotB2 = (await moPin(qB)).j.luot;
  const maB2 = await maLuot(qB);
  await dongPin(qB, 'luot_sai_' + ngauNhien());
  k('G9 đóng với luot sai → lượt đúng vẫn còn', (await maLuot(qB)) === maB2);
  const luotB3 = (await moPin(qB)).j.luot;
  const gCu = await guiPin(qB, { ma_luot: maB2, pin: PIN });
  k('G7 màn khách gõ cho ma_luot CŨ (lượt đã bị thay) → 409; lượt mới không có PIN', gCu.status === 409 && (await layPin(qB, luotB3)).j.pin === undefined && luotB2 !== luotB3, mt(gCu));
  const khoaSai = await goi('POST', '/man-khach/pin', { ma_luot: await maLuot(qB), pin: PIN }, null, { [H_KHOA]: 'khoa_sai_' + ngauNhien() });
  const khongKhoa = await goi('POST', '/man-khach/pin', { ma_luot: await maLuot(qB), pin: PIN });
  k('B6 khoá màn sai / không khoá → 401', khoaSai.status === 401 && khongKhoa.status === 401, `${mt(khoaSai)} ${mt(khongKhoa)}`);
  await db.run('UPDATE pos_man_khach_may SET thu_hoi_luc = ? WHERE quay_id = ?', [getNow(), qC.id]);
  const thuHoi = await guiPin(qC, { ma_luot: 'x', pin: PIN });
  k('B6b màn khách đã bị thu hồi → 401 KHOA_THU_HOI', thuHoi.status === 401 && thuHoi.j.code === 'KHOA_THU_HOI', mt(thuHoi));
  const kJwt = await Promise.all([goi('POST', '/man-khach/quay/pin-mo', { quay_id: qB.id, buoc: 'khach' }), goi('POST', '/man-khach/quay/pin-lay', { quay_id: qB.id, luot: luotB3 }),
    goi('POST', '/man-khach/quay/pin-dong', { quay_id: qB.id, luot: luotB3 })]);
  k('B7 /quay/pin-mo · pin-lay · pin-dong không JWT → 401', kJwt.every((r) => r.status === 401), kJwt.map(mt).join(' · '));
  const buocLa = await moPin(qB, 'ba');
  k('B7b bước PIN lạ → 400 (không mở lượt)', buocLa.status === 400, mt(buocLa));
  const quayLa = await moPin({ id: 'quay-khong-co' });
  k('B7c mở lượt cho máy quầy KHÔNG có trong kho → 404 KHONG_THAY_QUAY (không nhét lượt lạ vào bộ nhớ)',
    quayLa.status === 404 && quayLa.j.code === 'KHONG_THAY_QUAY' && !pinMk.boNhoPin?.has('quay-khong-co'), mt(quayLa));

  muc('[D3] Dạng PIN · ghi một lần · nhịp chạm · huỷ');
  const qD = await capQuay();
  const luotD = (await moPin(qD)).j.luot;
  const maD = await maLuot(qD);
  const dang = [];
  for (const x of ['12345', '12a4', 1234, '', ' 123']) dang.push((await guiPin(qD, { ma_luot: maD, pin: x })).status);
  k('B12 PIN sai dạng ("12345", "12a4", số 1234, rỗng, " 123") → 400, không ghi', dang.every((s) => s === 400) && (await layPin(qD, luotD)).j.cho === true, J(dang));
  await guiPin(qD, { ma_luot: maD, pin: PIN });
  const ghiDe = await guiPin(qD, { ma_luot: maD, pin: '0000' });
  k('B13 gửi lần 2 (đè) → 409; quầy vẫn nhận PIN lần 1', ghiDe.status === 409 && (await layPin(qD, luotD)).j.pin === PIN, mt(ghiDe));
  const huyMuon = await guiPin(qD, { ma_luot: maD, huy: true });
  k('G3 khách Huỷ SAU khi quầy đã lấy PIN (đang thu) → 409, quầy không nhận huỷ', huyMuon.status === 409 && (await layPin(qD, luotD)).j.huy === undefined, mt(huyMuon));
  const luotD2 = (await moPin(qD)).j.luot;
  const maD2 = await maLuot(qD);
  await guiPin(qD, { ma_luot: maD2, pin: PIN });
  const huyCoPin = await guiPin(qD, { ma_luot: maD2, huy: true });
  k('G3b Huỷ khi PIN đã gửi (chưa lấy) → 409', huyCoPin.status === 409, mt(huyCoPin));
  await layPin(qD, luotD2);
  const luotD3 = (await moPin(qD)).j.luot;
  const maD3 = await maLuot(qD);
  await guiPin(qD, { ma_luot: maD3, pin: PIN });
  const nhanh = await goi('POST', '/man-khach/pin', { ma_luot: maD3, huy: true }, null, { [H_KHOA]: qD.khoa });
  k('B14 chạm < 300 ms → 429 CHAM_QUA_NHANH', nhanh.status === 429 && nhanh.j.code === 'CHAM_QUA_NHANH', mt(nhanh));
  await layPin(qD, luotD3);
  const luotD4 = (await moPin(qD)).j.luot;
  const huy = await guiPin(qD, { ma_luot: await maLuot(qD), huy: true });
  const sHuy = await tt(qD);
  k('C4c khách bấm Huỷ → màn khách thôi bàn phím NGAY (trước cả lần quầy hỏi sau)', huy.status === 200 && !sHuy.thu?.nhap_pin, J(sHuy.thu?.nhap_pin));
  const lHuy = await layPin(qD, luotD4);
  k('C4b khách Huỷ (chưa gửi PIN) → 200; quầy lấy → huy; lượt xoá (màn khách hết bàn phím)', huy.status === 200 && lHuy.j.huy === true && !(await tt(qD)).thu?.nhap_pin,
    `${mt(huy)} ${J(lHuy.j)}`);

  muc('[D4] Hạn: lượt sống 10 s theo nhịp quầy · PIN xoá khỏi bộ nhớ sau 60 s');
  const qE = await capQuay();
  const luotE = (await moPin(qE)).j.luot;
  lech += 11000;
  k('F3 quầy không hỏi > 10 s → màn khách thôi bàn phím (không kẹt)', !(await tt(qE)).thu?.nhap_pin);
  k('F3b … và quầy lấy → het', (await layPin(qE, luotE)).j.het === true);
  // F3c (vòng soát 2 — vế kia của ngưỡng): quầy HỎI ĐỀU mỗi 6 s, khách gõ chậm (18 s > 10 s từ lúc mở) → lượt vẫn sống, quầy vẫn nhận PIN
  const luotEc = (await moPin(qE)).j.luot;
  const doiEc = [];
  for (let i = 0; i < 3; i++) { lech += 6000; doiEc.push((await layPin(qE, luotEc)).j.cho === true); }
  const gEc = await guiPin(qE, { ma_luot: await maLuot(qE), pin: PIN });
  const lEc = await layPin(qE, luotEc);
  k('F3c quầy hỏi đều (mỗi 6 s), khách gõ sau 18 s → lượt vẫn sống (màn khách giữ bàn phím), quầy nhận đúng PIN',
    doiEc.every(Boolean) && gEc.status === 200 && lEc.j.pin === PIN, `${J(doiEc)} ${mt(gEc)} ${J(lEc.j)}`);
  await dongPin(qE, luotEc);
  const luotE2 = (await moPin(qE)).j.luot;
  const daHen = hen60.length;
  await guiPin(qE, { ma_luot: await maLuot(qE), pin: PIN });
  const henE = hen60.slice(daHen);
  k('B3a gửi PIN → hẹn xoá đúng 60 s (một hẹn)', henE.length === 1, String(henE.length));
  for (const t of henE) if (!t.da_xoa) t.fn();
  const boNho = pinMk.boNhoPin instanceof Map ? J([...pinMk.boNhoPin.values()]) : 'không có boNhoPin';
  k('B3b sau 60 s: bộ nhớ máy chủ KHÔNG còn PIN; quầy lấy → không PIN', !coPin(boNho) && boNho !== 'không có boNhoPin' && (await layPin(qE, luotE2)).j.pin === undefined, boNho.slice(0, 200));
  const luotE3 = (await moPin(qE)).j.luot;
  await guiPin(qE, { ma_luot: await maLuot(qE), pin: PIN });
  lech += 61000;
  k('B3 quá 60 s (quầy không lấy) → mất', (await layPin(qE, luotE3)).j.pin === undefined);
  const daHen2 = hen60.length;
  const luotE4 = (await moPin(qE)).j.luot;
  await guiPin(qE, { ma_luot: await maLuot(qE), pin: PIN });
  await layPin(qE, luotE4);
  k('B3c quầy lấy rồi → hẹn 60 s được huỷ (PIN đã xoá ngay lúc lấy)', hen60.slice(daHen2).every((t) => t.da_xoa), String(hen60.slice(daHen2).map((t) => t.da_xoa)));
  await dongPin(qE, luotE4);

  muc('[D5] Đường thật: PIN qua màn khách → taoPhien (kiểm PIN chỗ cũ, cùng giới hạn sai) · Cảm ơn · thứ tự trạng thái');
  const qF = await capQuay();
  const quaMan = async (q, pin, buoc = 'khach') => {
    const luot = (await moPin(q, buoc)).j.luot;
    await guiPin(q, { ma_luot: await maLuot(q), pin });
    const l = await layPin(q, luot);
    return { luot, pin: l.j.pin };
  };
  const sdtF = await khach(31337);
  const taoTM = (sdt, pin) => goi('POST', '/thanh-toan/phien', { cach: 'tien_mat', don: coTK(sdt), tru_tai_khoan: true, pin }, tkNv);
  const dung1 = await quaMan(qF, '1357');
  const p1 = await taoTM(sdtF, dung1.pin);
  await dongPin(qF, dung1.luot);
  k('B11a PIN đúng gõ trên màn khách → taoPhien thật 200 (giữ 31.337 tài khoản)', p1.status === 200 && p1.j.phien?.giu_vi === 31337, `${mt(p1)} ${J(p1.j.phien?.giu_vi)}`);
  if (p1.j.phien?.id) await goi('POST', `/thanh-toan/phien/${p1.j.phien.id}/huy`, {}, tkNv);
  const sai = [];
  for (let i = 0; i < 4; i++) { const x = await quaMan(qF, '0000'); sai.push((await taoTM(sdtF, x.pin)).j.code); await dongPin(qF, x.luot); }
  const saiQuay = (await taoTM(sdtF, '0001')).j.code;
  const x6 = await quaMan(qF, '1357');
  const khoa6 = await taoTM(sdtF, x6.pin);
  await dongPin(qF, x6.luot);
  k('B11 sai 4 lần qua màn khách + 1 lần gõ ở quầy → lần sau (PIN đúng, qua màn khách) 423 PIN_DANG_KHOA — đếm CHUNG giới hạn', J(sai) === J(['PIN_SAI', 'PIN_SAI', 'PIN_SAI', 'PIN_SAI'])
    && saiQuay === 'PIN_SAI' && khoa6.status === 423 && khoa6.j.code === 'PIN_DANG_KHOA', `${J(sai)} ${saiQuay} ${mt(khoa6)}`);

  const qG = await capQuay();
  const sdtG = await khach(100000);
  await goi('POST', '/man-khach/quay/thu', { quay_id: qG.id, than: coTK(sdtG), thu: { cach: 'tai_khoan' } }, tkNv);
  const luotG = (await moPin(qG)).j.luot;
  const sG = await tt(qG);
  k('D1a trước PIN: màn khách có hoá đơn + bàn phím, KHÔNG số trừ / còn lại / số dư (100.000 · 57.250) / SĐT / tên',
    sG.thu?.cach === 'tai_khoan' && sG.thu?.nhap_pin && sG.thu?.tong === 42750 && !('tru_tai_khoan' in (sG.thu || {})) && !('con_lai' in (sG.thu || {}))
      && khongSo(sG.tho, 100000, 57250) && !sG.tho.includes(sdtG) && !sG.tho.includes('Tên Bí Mật'), J(sG.thu).slice(0, 240));
  await guiPin(qG, { ma_luot: sG.thu?.nhap_pin?.ma_luot, pin: '1357' });
  const sG2 = await tt(qG);
  k('D1b PIN đã gửi: vẫn không số trừ / số dư', sG2.thu?.nhap_pin?.da_gui === true && !('tru_tai_khoan' in (sG2.thu || {})) && khongSo(sG2.tho, 100000, 57250), J(sG2.thu).slice(0, 200));
  const pinG = (await layPin(qG, luotG)).j.pin;
  const pG = await goi('POST', '/thanh-toan/phien', { cach: 'tai_khoan', don: coTK(sdtG), tru_tai_khoan: true, pin: pinG }, tkNv);
  await goi('POST', '/man-khach/quay/phien', { quay_id: qG.id, phien_id: pG.j.phien?.id }, tkNv);
  const cG = await goi('POST', `/thanh-toan/phien/${pG.j.phien?.id}/chot`, {}, tkNv);
  await dongPin(qG, luotG);
  await goi('POST', '/man-khach/quay/thu', { quay_id: qG.id, than: null, thu: null }, tkNv);
  const sG3 = await tt(qG);
  k('D1 (NT4) PIN đúng → phiên tài khoản chốt → "Cảm ơn" có Trừ tài khoản 42.750 (chỉ SAU chốt), không số dư',
    pG.status === 200 && cG.status === 200 && sG3.che_do === 'cam_on' && sG3.cam_on?.tru_tai_khoan === 42750 && khongSo(sG3.tho, 100000, 57250), `${mt(pG)} ${mt(cG)} ${sG3.che_do} ${J(sG3.cam_on)}`);
  const luotG2 = (await moPin(qG)).j.luot;
  const sG4 = await tt(qG);
  k('F1 đơn trước còn "Cảm ơn" (< 8 s) mà quầy hỏi PIN đơn sau → bàn phím thắng', sG4.che_do === 'thu' && !!sG4.thu?.nhap_pin, sG4.che_do);
  await dongPin(qG, luotG2);
  const luotMe = (await moPin(qG, 'me')).j.luot;
  const sMe = await tt(qG);
  k('F2c bước mẹ: nhap_pin.buoc "me"; trạng thái không SĐT / tên', sMe.thu?.nhap_pin?.buoc === 'me' && !sMe.tho.includes(sdtG) && !sMe.tho.includes('Tên Bí Mật'), J(sMe.thu?.nhap_pin));
  await dongPin(qG, luotMe);
  const luotLai = (await moPin(qG, 'khach', true)).j.luot;
  k('G1d quầy mở lại sau PIN sai (lai) → màn khách nhap_pin.lai true', (await tt(qG)).thu?.nhap_pin?.lai === true);
  await dongPin(qG, luotLai);

  const qH = await capQuay();
  const pQr = (await goi('POST', '/thanh-toan/phien', { cach: 'payos', don: { customer_name: 'Khách lẻ', items: mon() } }, tkNv)).j.phien;
  await goi('POST', '/man-khach/quay/phien', { quay_id: qH.id, phien_id: pQr?.id }, tkNv);
  const luotH = (await moPin(qH)).j.luot;
  const sH = await tt(qH);
  k('G5 phiên QR đang chờ + lượt PIN sót → màn khách hiện QR (lượt PIN không che mã)', sH.che_do === 'thu' && sH.thu?.qr === pQr?.qr && !sH.thu?.nhap_pin, J(sH.thu).slice(0, 160));
  await dongPin(qH, luotH);
  await goi('POST', `/thanh-toan/phien/${pQr?.id}/huy`, {}, tkNv);

  muc('[D6] PIN không lọt ra ngoài (B8)');
  const loTra = traLoi.filter((t) => coPin(t));
  k('B8 PIN "7391" KHÔNG có trong MỌI câu trả lời của luồng (/pin, trang-thai, /quay/*, thanh-toán) trừ pin-lay của đúng quầy',
    loTra.length === 0 && traLoi.length > 40, `${traLoi.length} câu · lộ: ${loTra.slice(0, 2).join(' | ').slice(0, 200)}`);
  const loLog = nhatKy.filter((t) => coPin(t));
  k('B8c PIN không có trong console máy chủ (mọi dòng log của các route trong bài)', loLog.length === 0, loLog.slice(0, 2).join(' | ').slice(0, 200));

  sv.close(); svGia.close();
  global.setTimeout = stGoc; global.clearTimeout = ctGoc;
}

main().catch((e) => { noiLai(); hong++; console.log('  ✗ BÀI SẬP: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')); })
  .finally(() => {
    noiLai();
    console.log(`\n${dat} đạt · ${hong} hỏng`);
    try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ */ }
    process.exit(hong ? 1 : 0);
  });
