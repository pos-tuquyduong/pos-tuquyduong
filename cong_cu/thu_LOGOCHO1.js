#!/usr/bin/env node
/**
 * THỬ LOGO-CHO-1 — tải logo không bao giờ làm treo màn (hạn chờ 8 giây, huỷ yêu cầu, rơi về logo trong bộ nhớ tạm).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_LOGOCHO1.js
 *  Bản đột biến:         node cong_cu/thu_LOGOCHO1.js --goc <thư mục có client/src>   (viec/LOGO-CHO-1/dot_bien.py dùng)
 *
 *  GỌI THẲNG client/src/utils/logoCache.js (import động, không chép logic). Giả `localStorage` + `fetch` (tôn trọng `signal` như trình duyệt
 *  thật) + hẹn giờ: hạn 8000 ms của lời gọi KHÔNG truyền đối số được bắt lại và rút còn 60 ms — bài không chờ 8 giây thật.
 *  [A] hạn mặc định · [B] máy chủ treo · [C] bộ nhớ tạm · [D] lỗi → '' · [E] đường thường · [F] thử lại · [G] luồng hợp lệ (K5)
 *  [H] tĩnh (K4): ai gọi getLogo, ai tự tải store_logo.   Không đụng mạng, kho, máy chủ.
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : path.join(__dirname, '..');
const SRC = path.join(GOC, 'client', 'src');

let dat = 0;
let hong = 0;
function ca(ten, dung, chiTiet) {
  if (dung) { dat++; return; }
  hong++;
  console.log(`  ✗ ${ten}${chiTiet === undefined ? '' : ' — ' + JSON.stringify(chiTiet)}`);
}

// ── Đồng hồ thật giữ lại cho chính bài thử; hẹn giờ toàn cục bị bọc để ghi lại + rút hạn 8000 ms ──
const THAT = { setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
const HAN_MAC_DINH = 8000;
let hen = [];
globalThis.setTimeout = (fn, ms, ...a) => {
  const o = { ms, huy: false, chay: false };
  o.h = THAT.setTimeout(() => { o.chay = true; fn(...a); }, ms === HAN_MAC_DINH ? 60 : ms);
  hen.push(o);
  return o.h;
};
globalThis.clearTimeout = (h) => { const o = hen.find((x) => x.h === h); if (o) o.huy = true; THAT.clearTimeout(h); };
const doi = (ms) => new Promise((r) => THAT.setTimeout(r, ms));
const TREO = Symbol('treo');
const ganh = (p, ms = 1000) => Promise.race([p, doi(ms).then(() => TREO)]);

// ── localStorage + fetch giả ──
console.warn = () => {};   // client/src ghi console.warn khi lỗi — không in stack làm lẫn dòng ✗
const KEY = 'pos_invoice_settings_cache';
const kho = new Map();
globalThis.localStorage = {
  getItem: (k) => (kho.has(k) ? kho.get(k) : null),
  setItem: (k, v) => { kho.set(k, String(v)); },
  removeItem: (k) => { kho.delete(k); },
};
let goi = [];
const loiHuy = () => Object.assign(new Error('The operation was aborted.'), { name: 'AbortError' });
const treoDenKhiHuy = (signal) => new Promise((_, tu) => { if (signal) signal.addEventListener('abort', () => tu(loiHuy())); });
// kieu: 'treo' | 'than-treo' | 'mang-dut' | { status, body } (body 'HONG' = JSON hỏng) | hàm (opts) => Promise
function dungFetch(kieu) {
  goi = [];
  globalThis.fetch = (url, opts = {}) => {
    goi.push({ url, opts });
    if (typeof kieu === 'function') return kieu(opts);
    if (kieu === 'treo') return treoDenKhiHuy(opts.signal);
    if (kieu === 'mang-dut') return Promise.reject(new TypeError('Failed to fetch'));
    if (kieu === 'than-treo') return Promise.resolve({ ok: true, status: 200, json: () => treoDenKhiHuy(opts.signal) });
    const { status, body } = kieu;
    // như fetch thật: trả lời không tức khắc; signal đã huỷ trước lúc đó → bị từ chối
    return doi(5).then(() => {
      if (opts.signal?.aborted) throw loiHuy();
      return {
        ok: status >= 200 && status < 300, status,
        json: () => (body === 'HONG' ? Promise.reject(new SyntaxError('Unexpected token < in JSON')) : Promise.resolve(body)),
      };
    });
  };
}
function moi({ token = 'tk', cache = null } = {}) {
  kho.clear(); hen = [];
  if (token) kho.set('pos_token', token);
  if (cache) kho.set(KEY, JSON.stringify(cache));
}
const cacheLogo = () => { try { return JSON.parse(kho.get(KEY) || 'null')?.logo; } catch { return 'HONG'; } };
const gio = (h) => Date.now() - h * 3600 * 1000;
const OK = (value) => ({ status: 200, body: { success: true, data: { value } } });

async function main() {
  const M = await import(pathToFileURL(path.join(SRC, 'utils', 'logoCache.js')).href);
  const { getLogo } = M;
  // gọi getLogo: không ném, không treo quá `ms`
  const chay = async (...a) => {
    const t0 = Date.now();
    try { const v = await ganh(getLogo(...a)); return { v, treo: v === TREO, ms: Date.now() - t0 }; } catch (e) { return { nem: String(e) }; }
  };

  // ── A · hạn mặc định ──
  ca('A1 hằng số HAN_CHO_LOGO_MS = 8000 (export, có tên)', M.HAN_CHO_LOGO_MS === HAN_MAC_DINH, M.HAN_CHO_LOGO_MS);
  moi(); dungFetch('treo');
  let r = await chay();   // KHÔNG truyền hạn (K3: mặc định là hành vi)
  ca('A2 không truyền hạn · máy chủ treo → trả "" (không treo, không ném)', r.v === '', r);
  ca('A2b hẹn giờ mặc định đúng 8000 ms', hen.some((h) => h.ms === HAN_MAC_DINH), hen.map((h) => h.ms));
  ca('A2c yêu cầu bị HUỶ (signal.aborted)', goi.length === 1 && goi[0].opts.signal?.aborted === true, goi.map((g) => g.opts.signal?.aborted));

  // ── B · máy chủ treo (hạn nhỏ truyền qua tham số) ──
  moi(); dungFetch('treo');
  r = await chay(30);
  ca('B1 treo hẳn (không bao giờ trả lời) → "" ≤ hạn', r.v === '' && r.ms < 800, r);
  ca('B1b yêu cầu bị huỷ, gọi đúng đường store_logo kèm Bearer', goi.length === 1 && goi[0].opts.signal?.aborted === true
    && goi[0].url === '/api/pos/settings/store_logo' && goi[0].opts.headers?.Authorization === 'Bearer tk', goi.map((g) => [g.url, g.opts.headers]));
  moi(); dungFetch('than-treo');
  r = await chay(30);
  ca('B2 đã có đầu trả lời nhưng thân không về → "" ≤ hạn, đã huỷ', r.v === '' && r.ms < 800 && goi[0]?.opts.signal?.aborted === true, r);

  // ── C · bộ nhớ tạm ──
  moi({ cache: { logo: 'L1', timestamp: gio(1) } }); dungFetch('treo');
  r = await chay(30);
  ca('C1 cache còn mới → trả cache, KHÔNG gọi mạng', r.v === 'L1' && goi.length === 0, [r, goi.length]);
  moi({ cache: { logo: 'L2', timestamp: gio(25) } }); dungFetch('treo');
  r = await chay(30);
  const daHuySom = goi[0]?.opts.signal?.aborted;
  ca('C2 cache cũ (≥ 24 giờ) + máy chủ treo → trả cache NGAY, không chờ mạng', r.v === 'L2' && goi.length === 1 && daHuySom === false, [r, goi.length, daHuySom]);
  await doi(120);
  ca('C2b refresh ngầm bị huỷ đúng hạn, cache KHÔNG bị xoá', goi[0]?.opts.signal?.aborted === true && cacheLogo() === 'L2', [goi[0]?.opts.signal?.aborted, cacheLogo()]);
  moi({ cache: { config: { a: 1 }, timestamp: gio(1) } }); dungFetch('treo');
  r = await chay(30);
  ca('C3 cache có cấu hình nhưng không có logo + treo → ""', r.v === '' && r.ms < 800, r);
  moi(); dungFetch((o) => { kho.set(KEY, JSON.stringify({ logo: 'L4', timestamp: Date.now() })); return treoDenKhiHuy(o.signal); });
  r = await chay(30);
  ca('C4 quá hạn nhưng lúc chờ đã có logo trong cache (lời gọi khác xong trước) → trả logo cache', r.v === 'L4', r);

  // ── D · lỗi → "" ──
  const loi = [
    ['D1 HTTP 404 {success:false}', { status: 404, body: { success: false } }],
    ['D2 HTTP 500 thân rỗng', { status: 500, body: {} }],
    ['D3 HTTP 500 mà thân JSON hợp lệ có logo → vẫn ""', { status: 500, body: { success: true, data: { value: 'LX' } } }],
    ['D4 HTTP 200 nhưng JSON hỏng', { status: 200, body: 'HONG' }],
    ['D5 mạng đứt (fetch ném)', 'mang-dut'],
    ['D6 HTTP 200 nhưng logo rỗng', OK('')],
    ['D7 HTTP 200 thân null', { status: 200, body: null }],
  ];
  for (const [ten, kieu] of loi) {
    moi(); dungFetch(kieu);
    r = await chay(30);
    ca(`${ten} → "", không ném, không ghi cache`, r.v === '' && cacheLogo() === undefined, [r, cacheLogo()]);
  }
  moi({ token: '' }); dungFetch(OK('LX'));
  r = await chay(30);
  ca('D8 chưa đăng nhập (không có token) → "", không gọi mạng', r.v === '' && goi.length === 0, [r, goi.length]);

  // ── E · đường thường ──
  moi(); dungFetch(OK('LOGO_OK'));
  r = await chay(30);
  ca('E1 HTTP 200 → trả logo', r.v === 'LOGO_OK', r);
  ca('E1b logo được GHI vào cache', cacheLogo() === 'LOGO_OK', cacheLogo());
  ca('E2 xong thì dọn hẹn giờ hạn (không để chạy rơi)', hen.filter((h) => h.ms === 30).length === 1 && hen.filter((h) => h.ms === 30).every((h) => h.huy), hen.map((h) => [h.ms, h.huy]));

  // ── F · không "nhớ" thất bại ──
  moi(); dungFetch('treo');
  const f1 = await chay(30);
  dungFetch(OK('LOGO_LAI'));
  const f2 = await chay(30);
  ca('F1 treo một lần, lần gọi sau (máy chủ khoẻ lại) vẫn thử lại → logo thật', f1.v === '' && f2.v === 'LOGO_LAI' && goi.length === 1, [f1, f2, goi.length]);

  // ── G · luồng hợp lệ phải KHÔNG bị chặn (K5) ──
  moi({ cache: { logo: 'CU', timestamp: gio(30) } }); dungFetch(OK('MOI'));
  r = await chay(30);
  ca('G1 cache cũ + máy chủ khoẻ → trả cache cũ ngay', r.v === 'CU', r);
  await doi(60);
  ca('G1b ...và refresh ngầm ghi logo mới vào cache', cacheLogo() === 'MOI', cacheLogo());

  // Lời gọi THẬT của các màn là getLogo() KHÔNG đối số: nhánh làm mới ngầm cũng phải mang hạn mặc định xuống (K3 — hạn mất → huỷ ngay, cache không bao giờ làm mới)
  moi({ cache: { logo: 'CU3', timestamp: gio(30) } }); dungFetch(OK('MOI3'));
  r = await chay();
  ca('G3 cache cũ, KHÔNG truyền hạn → trả cache cũ ngay', r.v === 'CU3', r);
  await doi(80);
  ca('G3b ...refresh ngầm KHÔNG bị huỷ oan, cache được làm mới', goi[0]?.opts.signal?.aborted === false && cacheLogo() === 'MOI3', [goi[0]?.opts.signal?.aborted, cacheLogo()]);

  // máy chủ chậm nhưng CHƯA quá hạn (Render vừa ngủ dậy, logo nặng) vẫn phải ra logo — ngay dưới ngưỡng (K3/K5)
  moi(); dungFetch(async () => { await doi(100); return { ok: true, status: 200, json: async () => OK('LOGO_CHAM').body }; });
  r = await chay(400);
  ca('G2 máy chủ trả lời chậm 100 ms, hạn 400 ms → vẫn ra logo + ghi cache', r.v === 'LOGO_CHAM' && cacheLogo() === 'LOGO_CHAM', [r, cacheLogo()]);

  // ── H · tĩnh (K4): mọi chỗ gọi getLogo + mọi chỗ tự tải store_logo ──
  const boGhiChu = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const cacTep = (d, ra = []) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== 'node_modules') cacTep(p, ra); } else if (/\.(js|jsx)$/.test(e.name)) ra.push(p);
    }
    return ra;
  };
  const goiGetLogo = [];
  const tuTai = [];
  for (const p of cacTep(SRC)) {
    const t = boGhiChu(fs.readFileSync(p, 'utf8'));
    const rel = path.relative(SRC, p).split(path.sep).join('/');
    if (/\bgetLogo\s*\(/.test(t) && rel !== 'utils/logoCache.js') goiGetLogo.push(rel);
    if (/settings\/store_logo/.test(t) && rel !== 'utils/logoCache.js') tuTai.push(rel);
  }
  const DA_RA = ['pages/BanHang/BanHangMoi.jsx', 'pages/InvoiceSettings.jsx', 'pages/Orders.jsx', 'pages/TramIn/index.jsx'];
  ca('H1 đúng 4 màn gọi getLogo (đã rà K4 — màn mới mọc ra phải rà hạn chờ rồi thêm vào đây)', JSON.stringify(goiGetLogo.sort()) === JSON.stringify(DA_RA), goiGetLogo);
  ca('H2 không file nào ngoài logoCache.js tự tải /settings/store_logo (đường tải không hạn)', tuTai.length === 0, tuTai);
}

main().then(() => {
  console.log(`  ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}, (e) => {
  console.log('Bài thử sập: ' + (e && e.stack || e));
  process.exit(2);
});
