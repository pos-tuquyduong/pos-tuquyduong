#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ LOGO-TAI-1 — tải logo lên luôn xong hoặc báo lỗi rõ · thu nhỏ ảnh trước khi gửi · máy chủ không đọc lại cả dòng logo
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có utils/thuNhoAnh.js, chưa có logoApi, POST /logo còn đọc lại cả dòng). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_LOGOTAI1.js        Bản đột biến: --goc <thư mục gốc kho> (viec/LOGO-TAI-1/dot_bien.py)
 *
 *  [A] hàm thuần client/src/utils/thuNhoAnh.js (tỉ lệ, cạnh 400, ngay trên/dưới, chọn bản nén) — GỌI THẲNG, không chép logic
 *  [B] taiLogo(): không bao giờ ném / im lặng — lời thường cho từng kiểu lỗi
 *  [C] api.js THẬT (esbuild) + fetch giả: máy chủ treo / JSON hỏng / 413 / 502 / mạng đứt → báo trong hạn; hạn mặc định 20000
 *  [D] máy chủ THẬT (routes/settings.js + database.js + libsql file tạm): quyền, trần 60 KB ngay trên/dưới, KHÔNG đọc lại cột value, ghi mất → lỗi
 *  [E] màn InvoiceSettings.jsx: .jsx không chạy được trong Node → QUÉT CẤU TRÚC mã (ghi rõ ở tên ca)
 *  Hằng số phiếu chốt (400 px · 40 KB · 20 giây · 60 KB) là số cứng Ở ĐÂY cố ý: bài khoá đúng con số chủ quán chốt, không đọc lại từ code.
 *  Không đụng mạng thật, Turso, production.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : path.join(__dirname, '..');
const SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_logotai1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_logotai1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_logotai1';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; logGoc(`  ${C.do}✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 200) : ''}${C.het}`); }
};
const muc = (t) => logGoc(`\n${C.dam}${t}${C.het}`);
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

const KB = 1024;
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
// chỉ bỏ chú thích JSX {/* … */} và `// …` (có khoảng trắng trước + sau): InvoiceSettings.jsx có chuỗi mà bỏ mọi /* … */ sẽ nuốt cả đoạn mã
const boChuThich = (s) => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/(^|\s)\/\/\s.*$/gm, '');
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const THAT = { setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
const doi = (ms) => new Promise((r) => THAT.setTimeout(r, ms));
const anBase64 = (b) => b.toString('base64');

async function main() {
  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Hàm thuần utils/thuNhoAnh.js — tỉ lệ, cạnh dài 400, chọn bản nén');
  let T = {};
  try { T = await import(pathToFileURL(path.join(SRC, 'utils', 'thuNhoAnh.js')).href); } catch (e) { k('A0 nạp được client/src/utils/thuNhoAnh.js', false, e.message.split('\n')[0]); }
  const goi = (ten, ...a) => { try { return T[ten](...a); } catch (e) { return 'LỖI: ' + (typeof T[ten] === 'function' ? e.message : 'chưa có hàm ' + ten); } };
  k('A1 hằng số: cạnh dài 400 px · mục tiêu 40 KB (phiếu chốt)', T.CANH_DAI_TOI_DA === 400 && T.MUC_TIEU_BYTE === 40 * KB, `${T.CANH_DAI_TOI_DA} · ${T.MUC_TIEU_BYTE}`);
  const kt = (w, h) => { const r = goi('tinhKichThuoc', w, h); return r && typeof r === 'object' ? [r.rong, r.cao] : String(r); };
  k('A1 ảnh ngang 2000×1000 → 400×200 (giữ tỉ lệ)', bang(kt(2000, 1000), [400, 200]), JSON.stringify(kt(2000, 1000)));
  k('A1 ảnh dọc 1000×2000 → 200×400 (cạnh DÀI mới là 400)', bang(kt(1000, 2000), [200, 400]), JSON.stringify(kt(1000, 2000)));
  k('A1 vuông 800×800 → 400×400', bang(kt(800, 800), [400, 400]), JSON.stringify(kt(800, 800)));
  k('A1 ngay TRÊN ngưỡng: 401×401 → 400×400 · 401×100 → 400×100', bang(kt(401, 401), [400, 400]) && bang(kt(401, 100), [400, 100]), `${JSON.stringify(kt(401, 401))} ${JSON.stringify(kt(401, 100))}`);
  k('A1 ngay TRÊN ngưỡng (dọc): 100×401 → 100×400', bang(kt(100, 401), [100, 400]), JSON.stringify(kt(100, 401)));
  k('A1 đúng ngưỡng: 400×300 giữ nguyên cỡ', bang(kt(400, 300), [400, 300]), JSON.stringify(kt(400, 300)));
  k('A1 ngay DƯỚI ngưỡng: 399×300 giữ nguyên cỡ', bang(kt(399, 300), [399, 300]), JSON.stringify(kt(399, 300)));
  k('A1 ảnh nhỏ hơn 400 KHÔNG bị phóng to: 300×200 · 50×50 · 1×1 giữ nguyên', bang(kt(300, 200), [300, 200]) && bang(kt(50, 50), [50, 50]) && bang(kt(1, 1), [1, 1]),
    `${JSON.stringify(kt(300, 200))} ${JSON.stringify(kt(50, 50))} ${JSON.stringify(kt(1, 1))}`);
  k('A1 ảnh dẹt cực đoan 4000×10 → 400×1 · 10000×1 → 400×1 (cạnh ngắn không về 0)', bang(kt(4000, 10), [400, 1]) && bang(kt(10000, 1), [400, 1]), `${JSON.stringify(kt(4000, 10))} ${JSON.stringify(kt(10000, 1))}`);
  k('A1 tham số cạnh dài đổi được: (1000,500, 200) → 200×100', (() => { const r = goi('tinhKichThuoc', 1000, 500, 200); return r && r.rong === 200 && r.cao === 100; })());
  {
    const BAC = [0.85, 0.7, 0.55, 0.4];
    const DEM = (kich) => { const g = { n: 0, bac: [] }; g.veRa = async (b) => { g.bac.push(b); return { size: kich[g.n++] }; }; return g; };
    const ranh = 40 * KB;
    let g = DEM([30000, 20000, 10000, 5000]);
    let r = await goi('chonBanNen', g.veRa, BAC);
    k('A1 bậc đầu đã ≤ 40 KB → dùng ngay, chỉ vẽ 1 lần', r && r.size === 30000 && g.n === 1, `${JSON.stringify(r)} · ${g.n} lần`);
    g = DEM([ranh, 1, 1, 1]);
    r = await goi('chonBanNen', g.veRa, BAC);
    k('A1 đúng 40 KB (40960) vẫn đạt (≤, không <)', r && r.size === ranh && g.n === 1, `${JSON.stringify(r)} · ${g.n}`);
    g = DEM([ranh + 1, ranh, 1, 1]);
    r = await goi('chonBanNen', g.veRa, BAC);
    k('A1 40 KB + 1 byte → hạ chất lượng xuống bậc kế, vẽ 2 lần', r && r.size === ranh && g.n === 2 && bang(g.bac, [0.85, 0.7]), `${JSON.stringify(r)} · ${JSON.stringify(g.bac)}`);
    g = DEM([90000, 80000, 70000, 50000]);
    r = await goi('chonBanNen', g.veRa, BAC);
    k('A1 hết bậc vẫn > 40 KB → null (để báo "quá chi tiết"), đã thử đủ 4 bậc', r === null && g.n === 4, `${JSON.stringify(r)} · ${g.n}`);
    g = DEM([ranh + 1]);
    r = await goi('chonBanNen', g.veRa, [0.5], 100);
    k('A1 mục tiêu đổi được qua tham số (100 byte): 40961 byte > 100 → null', r === null, JSON.stringify(r));
    g = DEM([ranh + 1, 1, 1, 1]);
    r = await goi('chonBanNen', g.veRa, BAC);
    k('A1 mục tiêu MẶC ĐỊNH (không truyền đối số) = 40 KB: 40961 không đạt, bậc sau đạt', r && r.size === 1 && g.n === 2, JSON.stringify(r));
    const rgba = (...a) => Uint8ClampedArray.from(a.flat());
    k('A1 nền trong suốt: có một điểm alpha < 255 → true (ra PNG)', goi('coTrongSuot', rgba([10, 10, 10, 255], [1, 2, 3, 254], [9, 9, 9, 255])) === true && goi('coTrongSuot', rgba([0, 0, 0, 0])) === true);
    k('A1 điểm trong suốt chỉ ở CUỐI ảnh (các điểm đầu đặc) vẫn nhận ra → PNG, không ra JPEG nền đen', goi('coTrongSuot', rgba(...Array.from({ length: 50 }, () => [5, 5, 5, 255]), [0, 0, 0, 10])) === true);
    k('A1 ảnh đặc (mọi alpha = 255) → false (ra JPEG) · ảnh rỗng → false', goi('coTrongSuot', rgba([10, 10, 10, 255], [1, 2, 3, 255])) === false && goi('coTrongSuot', rgba()) === false);
    k('A1 PNG trong suốt nén bằng cách thu cạnh (quality không có tác dụng với PNG): các bậc cạnh giảm dần, bậc đầu = 400', Array.isArray(T.BAC_CANH_PNG) && T.BAC_CANH_PNG[0] === 400 && T.BAC_CANH_PNG.length >= 2 && T.BAC_CANH_PNG.every((x, i, a) => i === 0 || x < a[i - 1]), JSON.stringify(T.BAC_CANH_PNG));
    k('A1 các bậc chất lượng JPEG giảm dần, ≥ 3 bậc, trong (0,1]', Array.isArray(T.BAC_CHAT_LUONG) && T.BAC_CHAT_LUONG.length >= 3 && T.BAC_CHAT_LUONG.every((x, i, a) => x > 0 && x <= 1 && (i === 0 || x < a[i - 1])), JSON.stringify(T.BAC_CHAT_LUONG));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] taiLogo() — không bao giờ ném, không bao giờ im lặng, lời thường');
  const anhGia = { blob: { size: 1234, type: 'image/jpeg' }, dataUrl: 'data:image/jpeg;base64,QUJD' };
  const taiLogo = async (...a) => { try { return await T.taiLogo(...a); } catch (e) { return { nem: e.message }; } };
  {
    let guiGoi = 0;
    let r = await taiLogo({}, { thuNho: async () => { throw Object.assign(new Error('x'), { code: 'KHONG_DOC_DUOC' }); }, gui: async () => { guiGoi++; return { success: true }; } });
    k('A1 ảnh không đọc được (HEIC, hỏng) → "Chỉ nhận JPG, PNG, GIF", KHÔNG gửi gì lên máy chủ', r.ok === false && r.lyDo === 'Chỉ nhận JPG, PNG, GIF' && guiGoi === 0, JSON.stringify(r));
    r = await taiLogo({}, { thuNho: async () => { throw Object.assign(new Error('x'), { code: 'QUA_CHI_TIET' }); }, gui: async () => { guiGoi++; return { success: true }; } });
    k('A1 nén hết bậc vẫn > 40 KB → "Ảnh quá chi tiết, chọn ảnh đơn giản hơn", không gửi', r.ok === false && r.lyDo === 'Ảnh quá chi tiết, chọn ảnh đơn giản hơn' && guiGoi === 0, JSON.stringify(r));
    r = await taiLogo({}, { thuNho: async () => { throw new Error('lỗi lạ'); }, gui: async () => { guiGoi++; return { success: true }; } });
    k('A1 lỗi lạ khi thu nhỏ cũng KHÔNG im lặng: ok:false + có lời', r.ok === false && !!r.lyDo && guiGoi === 0, JSON.stringify(r));
    let nhan;
    r = await taiLogo({}, { thuNho: async () => anhGia, gui: async (b) => { nhan = b; return { success: true, message: 'ok' }; } });
    k('A2 thành công → ok:true + ảnh đã thu nhỏ để quầy hiện (không cần máy chủ trả base64); gửi ĐÚNG bản đã thu nhỏ', r.ok === true && r.dataUrl === anhGia.dataUrl && nhan === anhGia.blob, JSON.stringify(r));
    {
      let goiThuNho = 0, nhanLai;
      r = await taiLogo({}, { thuNho: async () => { goiThuNho++; return { blob: { size: 9 }, dataUrl: 'x' }; }, anh: anhGia, gui: async (b) => { nhanLai = b; return { success: true }; } });
      k('A2 "Thử lại" có ảnh đã thu nhỏ sẵn → KHÔNG đọc / nén lại (thuNho không được gọi), gửi ĐÚNG ảnh đó', r.ok === true && goiThuNho === 0 && nhanLai === anhGia.blob && r.dataUrl === anhGia.dataUrl, `${goiThuNho} · ${JSON.stringify(r)}`);
    }
    r = await taiLogo({}, { thuNho: async () => anhGia, gui: async () => ({ error: 'HTTP 200 (phản hồi không phải JSON)', khong_json: true }) });
    k('A2 JSON hỏng (200 mà không phải JSON) → ok:false, lời không chứa "HTTP"', r.ok === false && !!r.lyDo && !/HTTP/.test(r.lyDo), JSON.stringify(r));
    r = await taiLogo({}, { thuNho: async () => anhGia, gui: async () => ({}) });
    k('A2 máy chủ trả {} (không success) → ok:false, không báo xong oan', r.ok === false && !!r.lyDo, JSON.stringify(r));
    r = await taiLogo({}, { thuNho: async () => anhGia, gui: async () => ({ success: false, error: 'Không lưu được' }) });
    k('A2 success:false → ok:false', r.ok === false, JSON.stringify(r));
    r = await taiLogo({}, { thuNho: async () => anhGia, gui: async () => { throw Object.assign(new Error('Máy chủ trả lời quá lâu — thử lại sau'), { code: 'QUA_HAN' }); } });
    k('A2 quá hạn → ok:false + đúng câu "Máy chủ trả lời quá lâu — thử lại sau"', r.ok === false && r.lyDo === 'Máy chủ trả lời quá lâu — thử lại sau', JSON.stringify(r));
    r = await taiLogo({}, { thuNho: async () => anhGia, gui: async () => { throw new TypeError('Failed to fetch'); } });
    k('A2 mạng đứt (TypeError) → ok:false, KHÔNG lộ chữ kỹ thuật "Failed to fetch"', r.ok === false && !!r.lyDo && !/Failed to fetch|TypeError/.test(r.lyDo), JSON.stringify(r));
    r = await taiLogo({}, { thuNho: async () => anhGia, gui: () => { throw new Error('ném đồng bộ'); } });
    k('A2 gui ném ĐỒNG BỘ cũng không thoát ra ngoài (ok:false)', r.ok === false && !r.nem, JSON.stringify(r));
    r = await taiLogo({}, { thuNho: async () => anhGia, gui: async () => { throw Object.assign(new Error('Logo quá lớn (tối đa 60 KB) — chọn ảnh nhỏ hơn.'), { status: 413, code: 'LOGO_QUA_TO' }); } });
    k('A2 máy chủ 413 → hiện NGUYÊN câu lời thường của máy chủ', r.ok === false && r.lyDo === 'Logo quá lớn (tối đa 60 KB) — chọn ảnh nhỏ hơn.', JSON.stringify(r));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] Quầy: client/src/utils/api.js THẬT (esbuild) + fetch giả — treo / JSON hỏng / 413 / 502 / mạng đứt');
  let A = {};
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const kq = await esbuild.build({
      stdin: { contents: "export * from './utils/api.js'; export * from './utils/thuNhoAnh.js';", resolveDir: SRC, loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', define: { 'import.meta.env': '{}' },
    });
    globalThis.localStorage = { getItem: (x) => (x === 'pos_token' ? 'tk_thu' : null), setItem() {}, removeItem() {} };
    globalThis.window = { location: { pathname: '/', href: '' }, URL };
    const m = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
    A = m.exports;
  } catch (e) { k('C0 gói được api.js + thuNhoAnh.js', false, String(e.message).split('\n')[0]); }
  const fetchThat = globalThis.fetch;
  const F = { kieu: 'ok', goi: [] };
  const loiHuy = () => Object.assign(new Error('The operation was aborted.'), { name: 'AbortError' });
  globalThis.fetch = async (u, o = {}) => {
    if (typeof u !== 'string' || !u.startsWith('/api/')) return fetchThat(u, o);
    F.goi.push({ u, method: o.method || 'GET', headers: o.headers || {}, body: o.body, signal: o.signal });
    const kieu = F.kieu;
    if (kieu === 'treo') return new Promise((_, tu) => { if (o.signal) o.signal.addEventListener('abort', () => tu(loiHuy())); });
    if (kieu === 'mang-dut') throw new TypeError('Failed to fetch');
    if (kieu === 'than-treo') return { ok: true, status: 200, text: () => new Promise((_, tu) => { if (o.signal) o.signal.addEventListener('abort', () => tu(loiHuy())); }) };   // đã có đầu trả lời, thân không bao giờ về
    if (kieu === 'json-hong') return new Response('<html>oops</html>', { status: 200, headers: { 'content-type': 'text/html' } });
    if (kieu === '413') return new Response(JSON.stringify({ success: false, error: 'Logo quá lớn (tối đa 60 KB) — chọn ảnh nhỏ hơn.', code: 'LOGO_QUA_TO' }), { status: 413 });
    if (kieu === '500') return new Response(JSON.stringify({ success: false, error: 'Lỗi máy chủ' }), { status: 500 });
    if (kieu === '502') return new Response('<html>Bad gateway</html>', { status: 502, headers: { 'content-type': 'text/html' } });
    return new Response(JSON.stringify({ success: true, message: 'ok' }), { status: 200 });
  };
  const L = A.logoApi || {};
  const blobAnh = new Blob([Buffer.alloc(100, 1)], { type: 'image/jpeg' });
  const anhThat = { blob: blobAnh, dataUrl: anhGia.dataUrl };   // blob THẬT: logoApi.tai dựng FormData
  const TREO = { code: 'BAI_THU_TREO' };
  const ganh = (p) => Promise.race([p, doi(1500).then(() => { throw TREO; })]);   // hạn không chạy → bài báo đỏ, không treo
  const tai = async (kieu, han) => { F.kieu = kieu; F.goi = []; const t0 = Date.now(); imLang(); try { return { kq: await ganh(L.tai(blobAnh, han)), ms: Date.now() - t0 }; } catch (e) { return { loi: e, ms: Date.now() - t0 }; } finally { noiLai(); } };
  const ghepTai = async (kieu, han) => {
    F.kieu = kieu; F.goi = []; const t0 = Date.now(); imLang();
    try { const r = await ganh(T.taiLogo({}, { thuNho: async () => anhThat, gui: (b) => L.tai(b, han) })); return { ...r, ms: Date.now() - t0 }; } catch (e) { return { nem: e.message || e.code, ms: Date.now() - t0 }; } finally { noiLai(); }
  };
  k('C0 có logoApi.tai / logoApi.xoa trong utils/api.js', typeof L.tai === 'function' && typeof L.xoa === 'function', Object.keys(L).join(','));
  {
    let r = await tai('treo', 80);
    k('A2 máy chủ KHÔNG trả lời → quầy báo QUA_HAN trong ≤ hạn (hạn nhỏ 80 ms qua tham số, không chờ 20 giây)', r.loi?.code === 'QUA_HAN' && r.ms < 1000, `${r.loi?.code} · ${r.ms} ms`);
    k('A2 yêu cầu treo bị HUỶ thật (signal.aborted)', F.goi[0]?.signal?.aborted === true, String(F.goi[0]?.signal?.aborted));
    r = await ghepTai('treo', 80);
    k('A4a máy chủ giả không trả lời → taiLogo báo lỗi lời thường trong ≤ hạn (không treo)', r.ok === false && /quá lâu/.test(r.lyDo || '') && r.ms < 1000, `${JSON.stringify(r)}`);
    r = await tai('than-treo', 80);
    k('A2 máy chủ trả ĐẦU rồi treo giữa THÂN → vẫn QUA_HAN trong ≤ hạn (hạn phủ cả lúc đọc thân, không chỉ lúc gửi)', r.loi?.code === 'QUA_HAN' && r.ms < 1000, `${r.loi?.code} · ${r.ms} ms`);
    r = await ghepTai('json-hong', 80);
    k('A4b JSON hỏng (200 text/html) → taiLogo báo lỗi, không báo "xong"', r.ok === false && !!r.lyDo && !/HTTP/.test(r.lyDo), JSON.stringify(r));
    r = await ghepTai('413', 80);
    k('A3 máy chủ 413 LOGO_QUA_TO → quầy hiện đúng câu máy chủ', r.ok === false && r.lyDo === 'Logo quá lớn (tối đa 60 KB) — chọn ảnh nhỏ hơn.', JSON.stringify(r));
    r = await ghepTai('500', 80);
    k('A2 HTTP 500 → báo lỗi (ok:false) có lời', r.ok === false && r.lyDo === 'Lỗi máy chủ', JSON.stringify(r));
    r = await tai('502', 80);
    k('A2 trang 502 của Render (không JSON) → MAT_KET_NOI, lời tiếng Việt', r.loi?.code === 'MAT_KET_NOI' && /Mất kết nối/.test(r.loi?.message || ''), `${r.loi?.code} ${r.loi?.message}`);
    r = await tai('mang-dut', 80);
    k('A2 mạng đứt → MAT_KET_NOI và gửi ĐÚNG 1 lần (lệnh ghi không tự gửi lại)', r.loi?.code === 'MAT_KET_NOI' && F.goi.length === 1, `${r.loi?.code} · ${F.goi.length} lần`);
    r = await ghepTai('ok', 80);
    k('K5 đường hợp lệ: máy chủ trả success → ok:true + ảnh để hiện', r.ok === true && r.dataUrl === anhGia.dataUrl, JSON.stringify(r));
    const g = F.goi[0] || {};
    const tenHeader = Object.keys(g.headers || {}).map((x) => x.toLowerCase());
    k('K5 gửi qua api.js: POST /api/pos/settings/logo, kèm Bearer, thân FormData có phần "logo"', g.u === '/api/pos/settings/logo' && g.method === 'POST' && g.headers?.Authorization === 'Bearer tk_thu'
      && g.body instanceof FormData && g.body.get('logo') instanceof Blob, `${g.u} ${g.method} ${JSON.stringify(g.headers)} ${g.body && g.body.constructor?.name}`);
    k('K5 upload KHÔNG gửi Content-Type: application/json (để trình duyệt tự đặt ranh giới multipart)', !tenHeader.includes('content-type'), tenHeader.join(','));
    const gt = []; globalThis.setTimeout = (fn, ms, ...a) => { gt.push(ms); return THAT.setTimeout(fn, ms, ...a); };
    F.kieu = 'ok'; imLang(); try { await L.tai(blobAnh); await L.xoa(); } catch { /* ghi nhận ở dưới */ } noiLai();
    globalThis.setTimeout = THAT.setTimeout;
    k('A2 hạn MẶC ĐỊNH (không truyền đối số) = 20000 ms cho cả tải lên lẫn xoá (2 hẹn giờ)', gt.filter((x) => x === 20000).length === 2, JSON.stringify(gt));
    F.kieu = 'ok'; F.goi = []; imLang(); try { await L.xoa(); } catch { /* */ } noiLai();
    k('A2 xoá logo qua api.js: DELETE /api/pos/settings/logo kèm Bearer', F.goi[0]?.u === '/api/pos/settings/logo' && F.goi[0]?.method === 'DELETE' && F.goi[0]?.headers?.Authorization === 'Bearer tk_thu', JSON.stringify(F.goi[0] && { u: F.goi[0].u, m: F.goi[0].method }));
    r = await (async () => { F.kieu = 'treo'; imLang(); const t0 = Date.now(); try { await ganh(L.xoa(80)); return { ms: Date.now() - t0 }; } catch (e) { return { loi: e, ms: Date.now() - t0 }; } finally { noiLai(); } })();
    k('A2 xoá logo cũng có hạn: máy chủ treo → QUA_HAN trong ≤ hạn', r.loi?.code === 'QUA_HAN' && r.ms < 1000, `${r.loi?.code} · ${r.ms}`);
  }
  globalThis.fetch = fetchThat;

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] Máy chủ THẬT: POST /logo — quyền · trần 60 KB ngay trên/dưới · KHÔNG đọc lại cột value · ghi mất → lỗi');
  {
    const express = require(path.join(GOC, 'node_modules', 'express'));
    const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
    imLang();
    const db = require(path.join(GOC, 'server', 'database.js'));
    await db.initDatabase();
    // Nghe MỌI câu SQL ở lớp thấp nhất (execute của client kho) — kể cả câu đọc trong route
    const client = db.getDb();
    const exe = client.execute.bind(client);
    const S = { cau: [], nuotGhi: false, catGhi: false, nem: null };
    client.execute = async (st) => {
      S.cau.push(typeof st === 'string' ? st : st.sql);
      return exe(st);
    };
    // NHATKY-CAIDAT-1: câu ghi logo đi trong GIAO DỊCH cùng nhật ký Cài đặt → giả lỗi / nuốt / cắt ở execute của giao dịch (đường ghi thật)
    const txGoc = client.transaction.bind(client);
    client.transaction = async (...a) => {
      const t = await txGoc(...a);
      const te = t.execute.bind(t);
      t.execute = async (st) => {
        const sql = typeof st === 'string' ? st : st.sql;
        S.cau.push(sql);
        if (S.nem && /INSERT INTO pos_settings/i.test(sql) && /store_logo/.test(sql)) throw S.nem;
        if (S.catGhi && /INSERT INTO pos_settings/i.test(sql) && /store_logo/.test(sql)) return te({ sql, args: [String(st.args[0]).slice(0, 300), ...st.args.slice(1)] });
        if (S.nuotGhi && /INSERT INTO pos_settings/i.test(sql) && /store_logo/.test(sql)) return { rows: [], columns: [], rowsAffected: 1, lastInsertRowid: 0n };
        return te(st);
      };
      return t;
    };
    const app = express();
    app.use(express.json());
    app.use('/api/pos/settings', require(path.join(GOC, 'server', 'routes', 'settings.js')));
    const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
    const goc = `http://127.0.0.1:${sv.address().port}/api/pos/settings`;
    const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
    const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
    await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('ql_thu', 'x', 'QL', 'manager', 1)");
    const ql = await db.queryOne("SELECT id FROM pos_users WHERE username = 'ql_thu'");
    const tkQl = jwt.sign({ userId: ql.id }, KHOA_NV, { expiresIn: '1h' });
    // QUYEN-RA-1 (chủ quán duyệt "khoá logo trong việc này"): đổi / xoá logo cần manage_settings như PUT /settings — quản lý THIẾU quyền → 403, có quyền → qua
    await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 0)");
    const ql0 = await (async () => { const fd = new FormData(); fd.append('logo', new Blob([Buffer.alloc(1024, 1)], { type: 'image/png' }), 'l.png');
      return fetch(goc + '/logo', { method: 'POST', headers: { Authorization: 'Bearer ' + tkQl }, body: fd }); })();
    k('A3q quản lý KHÔNG có quyền Cài đặt (manage_settings) đổi logo → 403 (QUYEN-RA-1)', ql0.status === 403, String(ql0.status));
    if (ql0.status === 200) await fetch(goc + '/logo', { method: 'DELETE', headers: { Authorization: 'Bearer ' + tkChu } });   // bản gốc lọt qua → dọn để ca sau đo đúng
    await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
    await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_thu', 'x', 'NV', 'staff', 1)");
    const nv = await db.queryOne("SELECT id FROM pos_users WHERE username = 'nv_thu'");
    const tkNv = jwt.sign({ userId: nv.id }, KHOA_NV, { expiresIn: '1h' });
    const guiLogo = async (token, byte, loai = 'image/png', truong = 'logo') => {
      const fd = new FormData();
      fd.append(truong, new Blob([crypto.randomBytes(byte)], { type: loai }), 'logo.' + (loai.split('/')[1] || 'bin'));
      S.cau = [];
      const t0 = Date.now();
      const r = await fetch(goc + '/logo', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: fd });
      const txt = await r.text();
      let j = {}; try { j = JSON.parse(txt); } catch { /* không JSON */ }
      return { status: r.status, j, bytes: Buffer.byteLength(txt), ms: Date.now() - t0, cau: [...S.cau] };
    };
    const docLogo = async () => (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'store_logo'"))?.value;
    const docQua = async (tk) => { const r = await fetch(goc + '/store_logo', { headers: { Authorization: 'Bearer ' + tk } }); return { status: r.status, j: await r.json().catch(() => ({})) }; };

    const nv403 = await guiLogo(tkNv, 1000);
    const sauNv = await docLogo();
    const ql200 = await guiLogo(tkQl, 59 * KB);
    const doc59 = await docLogo();
    const tran = await guiLogo(tkChu, 60 * KB);                // đúng 61440 byte
    const doc60 = await docLogo();
    const quaTran = await guiLogo(tkChu, 60 * KB + 1);         // 61441 byte
    const docSauQuaTran = await docLogo();
    const gif = await guiLogo(tkChu, 5 * KB, 'image/gif');
    const jpg = await guiLogo(tkChu, 5 * KB, 'image/jpeg');
    const lac = await guiLogo(tkChu, 5 * KB, 'text/plain');
    const docSauLac = await docLogo();
    const to = await guiLogo(tkChu, 600 * KB);                 // quá trần multer 500 KB
    const docSauTo = await docLogo();
    const oDocQua = await docQua(tkChu);
    const tatCa = await (await fetch(goc, { headers: { Authorization: 'Bearer ' + tkChu } })).json();
    const doViec = await guiLogo(tkChu, 59 * KB);
    // ghi mất: INSERT bị nuốt → không được báo xong
    await db.run("UPDATE pos_settings SET value = '' WHERE key = 'store_logo'");
    S.nuotGhi = true;
    const mat = await guiLogo(tkChu, 5 * KB);
    S.nuotGhi = false;
    const docSauMat = await docLogo();
    // ghi LỆCH (chỉ lưu 300 ký tự đầu, độ dài khác 0): không được báo xong
    S.catGhi = true;
    const cat = await guiLogo(tkChu, 5 * KB);
    S.catGhi = false;
    // lỗi bất ngờ ở kho: không lộ lỗi nội bộ, có code; mất kết nối kho giữ câu tiếng Việt của kho
    S.nem = new Error('boom chi tiet noi bo xyz');
    const nem = await guiLogo(tkChu, 5 * KB);
    S.nem = Object.assign(new Error('Mất kết nối tới kho dữ liệu — thử lại'), { code: 'KHO_MAT_KET_NOI' });
    const nemKho = await guiLogo(tkChu, 5 * KB);
    S.nem = null;
    const truongLa = await guiLogo(tkChu, 5 * KB, 'image/png', 'khac');   // multer: LIMIT_UNEXPECTED_FILE
    // DELETE
    await guiLogo(tkChu, 5 * KB);
    S.cau = [];
    const xoaNv = await fetch(goc + '/logo', { method: 'DELETE', headers: { Authorization: 'Bearer ' + tkNv } });
    const xoaChu = await fetch(goc + '/logo', { method: 'DELETE', headers: { Authorization: 'Bearer ' + tkChu } });
    const cauXoa = [...S.cau];
    const docSauXoa = await docLogo();
    sv.close();
    noiLai();

    logGoc(`  ĐO (A0, kho file cục bộ — KHÔNG qua mạng nên không dựng lại được cảnh treo của Turso): POST ảnh 59 KB → HTTP ${doViec.status}, trả về ${doViec.bytes} byte, ${doViec.ms} ms; số câu SQL: ${doViec.cau.length} (${doViec.cau.map((c) => (/store_logo/.test(c) ? (/INSERT/i.test(c) ? 'GHI' : /length\(/i.test(c) ? 'LENGTH' : 'ĐỌC-DÒNG') : 'khác')).join(' ')})`);
    const docCotValue = (cau) => cau.filter((c) => /store_logo/.test(c) && /^\s*SELECT/i.test(c) && /\bvalue\b/i.test(c.replace(/length\(\s*value\s*\)/gi, '')));
    k('A3 nhân viên thường → 403, logo không đổi', nv403.status === 403 && !sauNv, `${nv403.status} · ${sauNv?.length}`);
    k('A3 quản lý có quyền Cài đặt tải được 59 KB → 200 (K5: không chỉ chủ)', ql200.status === 200 && ql200.j.success === true, `${ql200.status} ${JSON.stringify(ql200.j).slice(0, 80)}`);
    k('A4d ngay DƯỚI trần: 59 KB → 200 và đã lưu đúng', ql200.status === 200 && typeof doc59 === 'string' && doc59.startsWith('data:image/png;base64,') && doc59.length > 59 * KB, `${doc59?.length}`);
    k('A4d đúng trần 60 KB (61440 byte) → vẫn 200', tran.status === 200 && doc60?.length > 60 * KB, `${tran.status}`);
    k('A4d ngay TRÊN trần: 61441 byte → 413 + code LOGO_QUA_TO', quaTran.status === 413 && quaTran.j.code === 'LOGO_QUA_TO', `${quaTran.status} ${JSON.stringify(quaTran.j)}`);
    k('A3 413 theo mẫu { error, code } + câu lời thường (có "60 KB")', typeof quaTran.j.error === 'string' && /60 KB/.test(quaTran.j.error), JSON.stringify(quaTran.j));
    k('A3 bị 413 thì KHÔNG ghi đè logo đang có', docSauQuaTran === doc60, `${docSauQuaTran?.length} vs ${doc60?.length}`);
    k('A3 KHÔNG đọc lại cột value của dòng store_logo (chỉ SELECT length / đếm) trong lúc POST', tran.cau.some((c) => /store_logo/.test(c)) && docCotValue(tran.cau).length === 0, JSON.stringify(docCotValue(tran.cau).map((c) => c.slice(0, 80))));
    k('A3 có kiểm đã lưu bằng SELECT length(value) (không mất bước kiểm)', tran.cau.some((c) => /SELECT\s+length\(\s*value\s*\)/i.test(c) && /store_logo/.test(c)), JSON.stringify(tran.cau.map((c) => c.slice(0, 60))));
    k('A3 KHÔNG trả base64 về: câu trả lời nhỏ (< 1 KB) và không có trường logo', tran.bytes < 1024 && !('logo' in (tran.j.data || {})), `${tran.bytes} byte · ${JSON.stringify(Object.keys(tran.j.data || {}))}`);
    k('A3 ghi MẤT (INSERT bị nuốt) → 500 code LOGO_KHONG_LUU, không báo thành công oan', mat.status === 500 && mat.j.code === 'LOGO_KHONG_LUU' && mat.j.success === false && docSauMat === '', `${mat.status} ${JSON.stringify(mat.j)} · ${docSauMat?.length}`);
    k('A3 ghi LỆCH (độ dài khác nhưng không phải 0) → 500 LOGO_KHONG_LUU, không báo xong oan', cat.status === 500 && cat.j.code === 'LOGO_KHONG_LUU', `${cat.status} ${JSON.stringify(cat.j)}`);
    k('A3 lỗi bất ngờ → 500 + code LOGO_LOI_MAY_CHU, KHÔNG lộ chữ lỗi nội bộ', nem.status === 500 && nem.j.code === 'LOGO_LOI_MAY_CHU' && !/boom|xyz/.test(JSON.stringify(nem.j)) && typeof nem.j.error === 'string', `${nem.status} ${JSON.stringify(nem.j)}`);
    k('A3 mất kết nối kho → giữ code KHO_MAT_KET_NOI + câu tiếng Việt của kho (quầy báo đúng "mất kết nối")', nemKho.j.code === 'KHO_MAT_KET_NOI' && /Mất kết nối/.test(nemKho.j.error || ''), JSON.stringify(nemKho.j));
    k('K4 lỗi multer khác (trường tệp lạ) KHÔNG bị nuốt thành 4xx của logo — chuyển cho bộ xử lý lỗi chung', truongLa.status === 500, `${truongLa.status} ${JSON.stringify(truongLa.j)}`);
    k('K5 GIF và JPEG vẫn nhận (200)', gif.status === 200 && jpg.status === 200, `${gif.status}/${jpg.status}`);
    k('K5 loại lạ (text/plain) bị chặn 400 LOGO_SAI_LOAI (lời có mã, không còn "Internal server error") và không đụng logo', lac.status === 400 && lac.j.code === 'LOGO_SAI_LOAI' && typeof lac.j.error === 'string' && docSauLac?.startsWith('data:image/jpeg;base64,'), `${lac.status} ${JSON.stringify(lac.j)}`);
    k('K5 tệp > 500 KB (trần multer cũ giữ nguyên) → 413 LOGO_QUA_TO, không đụng logo', to.status === 413 && to.j.code === 'LOGO_QUA_TO' && docSauTo === docSauLac, `${to.status} ${JSON.stringify(to.j)}`);
    k('K5 GET /settings/store_logo (LOGO-CHO-1 / logoCache đọc) vẫn trả đúng ảnh vừa lưu', oDocQua.status === 200 && oDocQua.j.data?.value === docSauLac && oDocQua.j.success === true, `${oDocQua.status} ${String(oDocQua.j.data?.value).slice(0, 22)}`);
    k('K5 GET /settings vẫn KHÔNG trả store_logo (nặng)', tatCa.success === true && !('store_logo' in (tatCa.data || {})), Object.keys(tatCa.data || {}).includes('store_logo') ? 'có store_logo' : '');
    k('K4 DELETE /logo: nhân viên thường 403 · chủ xoá được, logo về rỗng, không đọc cột value', xoaNv.status === 403 && xoaChu.status === 200 && docSauXoa === '' && docCotValue(cauXoa).length === 0, `${xoaNv.status}/${xoaChu.status} · ${docSauXoa?.length}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] Màn InvoiceSettings.jsx — QUÉT CẤU TRÚC mã (.jsx không chạy được trong Node; bắt theo hành vi viết trong nguồn)');
  {
    const tho = doc('client/src/pages/InvoiceSettings.jsx');
    const m = boChuThich(tho);
    const so = (re) => (m.match(re) || []).length;
    k('E1 hết `fetch(` trần cho logo (không còn fetch tới /settings/logo)', !/fetch\s*\(\s*["'`]\/api\/pos\/settings\/logo/.test(m));
    k('E1 InvoiceSettings.jsx hết `fetch(` trần (loadAll, saveConfig đi fetchCoHan có hạn chờ — HAN-CHO-1) — bánh cóc NGUONG_FETCH hạ theo', so(/\bfetch\s*\(/g) === 0, String(so(/\bfetch\s*\(/g)));
    k('E2 màn tải logo qua taiLogo() + logoApi (không còn api.uploadLogo cục bộ)', /\btaiLogo\s*\(/.test(m) && /\blogoApi\./.test(m) && !/uploadLogo/.test(m), '');
    k('E2 xoá logo qua logoApi.xoa (hết api.deleteLogo cục bộ)', /logoApi\.xoa\s*\(/.test(m) && !/deleteLogo/.test(m));
    k('E2 nút tải KHOÁ trong lúc gửi: có state dangTaiLogo, ô chọn tệp disabled theo nó', /\[dangTaiLogo,\s*setDangTaiLogo\]/.test(m) && /<input[^>]*type="file"[^>]*disabled=\{dangTaiLogo\}[^>]*>/.test(m));
    k('E2 hiện chữ "Đang tải…" khi đang gửi', /dangTaiLogo\s*\?\s*["']Đang tải…["']/.test(m) || /dangTaiLogo[\s\S]{0,80}Đang tải…/.test(m));
    k('E2 gỡ khoá trong finally (kể cả khi lỗi) — setDangTaiLogo(false) nằm trong khối finally', /finally\s*\{[^}]*setDangTaiLogo\(false\)/.test(m));
    k('E2 lỗi → hộp báo lỗi lời thường có nút "Thử lại" (state loiLogo)', /\[loiLogo,\s*setLoiLogo\]/.test(m) && /loiLogo\s*&&/.test(m) && /Thử lại/.test(m));
    k('E2 "Thử lại" gửi lại ĐÚNG ảnh đã thu nhỏ (không bắt chọn lại): hộp lỗi giữ ảnh', /taiLogoLen\(\s*loiLogo\.file,\s*loiLogo\.anh\s*\)/.test(m));
    k('E2 taiLogoLen: gỡ hộp lỗi cũ TRƯỚC khi gửi lại (setLoiLogo(null) rồi mới gọi taiLogo)', /setLoiLogo\(null\);\s*try \{\s*const r = await taiLogo\(/.test(m));
    k('E2 "Thử lại" truyền ảnh đã thu nhỏ vào taiLogo (anh) — không bắt đọc / nén lại', /taiLogo\(\s*file,\s*\{[^}]*\banh\b[^}]*\}\s*\)/.test(m));
    k('E2 lỗi → hộp lỗi GIỮ ảnh đã thu nhỏ (anh: { blob, dataUrl }) để Thử lại dùng', /anh:\s*r\.blob\s*\?\s*\{\s*blob:\s*r\.blob,\s*dataUrl:\s*r\.dataUrl\s*\}\s*:\s*null/.test(m));
    k('E2 thành công → hiện ngay ảnh đã thu nhỏ (setLogo(r.dataUrl)) + báo "Đã tải logo lên"', /setLogo\(r\.dataUrl\)/.test(m) && /baoXong\("Đã tải logo lên"\)/.test(m));
    k('E2 chọn lại CÙNG tệp được: ô chọn tệp được xoá giá trị sau mỗi lần chọn (e.target.value = "")', /handleLogoUpload[\s\S]{0,200}e\.target\.value\s*=\s*""/.test(m));
    k('E2 lỗi bất ngờ ngoài taiLogo cũng báo (catch có baoLoiTu "tải logo lên"), không nuốt', /catch \(err\) \{\s*baoLoiTu\("tải logo lên", err\)/.test(m));
    k('K6 bài thử này được đăng ký chayBaiThat trong kiem_tra_truoc_khi_giao.js (npm test / --day-du chạy nó sau khi merge)', /chayBaiThat\('cong_cu\/thu_LOGOTAI1\.js'\)/.test(doc('kiem_tra_truoc_khi_giao.js')));
    k('A1 màn không còn chặn theo cỡ tệp GỐC 500 KB (ảnh gốc to vẫn thu nhỏ được)', !/file\.size\s*>\s*500\s*\*\s*1024/.test(m));
  }

  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.log(`  ${C.do}✗ bài thử sập — ${e.stack || e.message}${C.het}`); console.log(`${dat} đạt · ${hong + 1} hỏng`); process.exit(2); });
