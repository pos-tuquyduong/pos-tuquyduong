#!/usr/bin/env node
/**
 * kiem_tra_truoc_khi_giao.js — POS Tứ Quý Đường
 * TẦNG 2 của bộ khung chất lượng (tầng 1 là CHECKLIST_CODE.md cùng thư mục).
 *
 * Máy tự kiểm thay vì người nhớ. Chạy MỘT lệnh, in bảng PASS/FAIL.
 *
 *   node kiem_tra_truoc_khi_giao.js          # kiểm nhanh (mặc định)
 *   node kiem_tra_truoc_khi_giao.js --day-du # kiểm thêm phần chậm (build lại)
 *
 * Git hook gọi bản nhanh. Trước khi push nên chạy --day-du một lần.
 *
 * NGUYÊN TẮC KHI THÊM PHÉP KIỂM MỚI:
 *  - Mỗi phép kiểm phải soi CODE THẬT, không đọc ghi chú (quy tắc số 0).
 *  - Bỏ dòng ghi chú trước khi soi (E2) — dùng bỏGhiChú().
 *  - ĐỪNG dò chữ trong thông báo do CHÍNH MÌNH viết ra (E12) — đã đẻ báo động
 *    giả 3 lần. Kiểm cấu trúc/kiểu, đừng kiểm câu chữ.
 *  - ĐẾM số phép kiểm, đừng đoán (E4) — script tự đếm ở cuối.
 *  - Phép kiểm ngưỡng chỉ được SIẾT, không được nới (bánh cóc).
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawnSync } = require('child_process');
const os = require('os');

const GOC = __dirname;
const DAY_DU = process.argv.includes('--day-du');

let PASS = 0, FAIL = 0, CANH_BAO = 0;
const dong = [];

function pass(ten, ghi) {
  PASS++;
  dong.push(`  ✓ ${ten}${ghi ? '  — ' + ghi : ''}`);
}
function fail(ten, ghi) {
  FAIL++;
  dong.push(`  ✗ ${ten}${ghi ? '  → ' + ghi : ''}`);
}
function canhBao(ten, ghi) {
  CANH_BAO++;
  dong.push(`  ! ${ten}${ghi ? '  — ' + ghi : ''}`);
}
function chac(ten, dieuKien, ghiKhiSai) {
  if (dieuKien) pass(ten); else fail(ten, ghiKhiSai);
}
function nhom(ten) {
  dong.push('');
  dong.push(`── ${ten}`);
}

/** Đọc file, trả '' nếu không có. */
function doc(p) {
  try { return fs.readFileSync(path.join(GOC, p), 'utf8'); } catch { return ''; }
}
function co(p) {
  try { fs.accessSync(path.join(GOC, p)); return true; } catch { return false; }
}

/** Liệt kê file theo đuôi, bỏ node_modules / dist / .git / attached_assets. */
function liet(thuMuc, duoi) {
  const kq = [];
  const bo = new Set(['node_modules', 'dist', '.git', 'attached_assets', '.local', '.cache']);
  (function di(d) {
    let ds;
    try { ds = fs.readdirSync(path.join(GOC, d), { withFileTypes: true }); } catch { return; }
    for (const e of ds) {
      if (bo.has(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) di(p);
      else if (duoi.some((x) => e.name.endsWith(x))) kq.push(p);
    }
  })(thuMuc);
  return kq;
}

/**
 * Bỏ GHI CHÚ trước khi soi code (checklist E2). Đã bị báo động giả 2 lần vì
 * soi trúng dòng ghi chú.
 *
 * ⚠ CHỈ bỏ ghi chú, KHÔNG bỏ chuỗi. Cố ý: bóc chuỗi cho đúng cần một bộ phân
 * tích cú pháp thật, thêm nhiều code để đổi lấy rất ít. Hệ quả phải biết: nếu
 * có chuỗi chứa đúng mẫu đang tìm thì sẽ báo động giả. Chưa gặp ca nào.
 */
function boGhiChu(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');
}

// ═══════════════════════════════════════════════════════════════════════════
nhom('A · KÝ TỰ & CÚ PHÁP');

// A1 — ký tự hỏng mã (F8). Đã thấy 4 chỗ thật ở SX.
{
  const files = [...liet('client/src', ['.js', '.jsx']), ...liet('server', ['.js'])];
  const hong = files.filter((f) => doc(f).includes('\uFFFD'));
  chac(`Ký tự hỏng mã U+FFFD = 0 (${files.length} file)`,
    hong.length === 0, hong.join(', '));
}

// A2 — cú pháp. server dùng node --check; client/jsx dùng esbuild của vite nếu có.
{
  const loi = [];
  for (const f of liet('server', ['.js'])) {
    try { execSync(`node --check "${path.join(GOC, f)}"`, { stdio: 'pipe' }); }
    catch (e) { loi.push(f); }
  }
  chac(`Cú pháp server/*.js`, loi.length === 0, loi.join(', '));

  const esb = path.join(GOC, 'client/node_modules/.bin/esbuild');
  if (fs.existsSync(esb)) {
    const loiC = [];
    for (const f of liet('client/src', ['.js', '.jsx'])) {
      try {
        execSync(`"${esb}" "${path.join(GOC, f)}" --loader:.js=jsx --loader:.jsx=jsx ` +
                 `--format=esm --outfile=/dev/null`, { stdio: 'pipe' });
      } catch { loiC.push(f); }
    }
    chac('Cú pháp client/src/*.jsx', loiC.length === 0, loiC.join(', '));
  } else {
    canhBao('Cú pháp client — bỏ qua', 'chưa cài client/node_modules');
  }
}

// ═══════════════════════════════════════════════════════════════════════════
nhom('B · XỬ LÝ LỖI GIAO DIỆN (hồi quy POS-ERRHANDLING-v1)');

const apiSrc = doc('client/src/utils/api.js');
const apiCode = boGhiChu(apiSrc);

// B1 — không được quay lại response.json() trần trong bộ chặn (bẫy SyntaxError
// khi proxy trả trang HTML 502).
chac('api.js không có response.json() trần',
  !/await\s+response\.json\(\)/.test(apiCode),
  'còn response.json() trần — trang HTML 502 sẽ ném SyntaxError che mất status');

// B2 — chỉ ĐÚNG MỘT chỗ đá về /login, và nó phải nằm trong handleSessionExpired.
{
  const n = (apiCode.match(/window\.location\.href\s*=\s*['"]\/login['"]/g) || []).length;
  chac('api.js chỉ có 1 chỗ đá về /login', n === 1, `đếm được ${n}`);
  chac('api.js có handleSessionExpired()',
    /handleSessionExpired\s*\(/.test(apiCode), 'đã bị gỡ?');
  chac('api.js có cờ chặn request song song',
    /sessionExpiredHandled/.test(apiCode), 'thiếu cờ → 9 request là 9 lần điều hướng');
  chac('api.js không đá đi khi đang ở sẵn /login',
    /window\.location\.pathname\s*!==\s*['"]\/login['"]/.test(apiCode),
    'thiếu chốt này thì sinh vòng lặp tải lại trang');
}

// B3 — danh sách mã phiên chết phải ĐÚNG, và phải là danh sách CHO PHÉP.
{
  const phaiCo = ['NO_TOKEN', 'INVALID_TOKEN', 'TOKEN_EXPIRED', 'USER_NOT_FOUND', 'USER_INACTIVE'];
  const camCo = ['SERVICE_AUTH_NOT_CONFIGURED', 'INVALID_SERVICE_KEY'];
  const m = apiCode.match(/SESSION_DEAD_CODES\s*=\s*\[([^\]]*)\]/);
  if (!m) {
    fail('api.js có SESSION_DEAD_CODES', 'không tìm thấy');
  } else {
    const ds = m[1];
    const thieu = phaiCo.filter((c) => !ds.includes(c));
    const thua = camCo.filter((c) => ds.includes(c));
    chac('SESSION_DEAD_CODES đủ 5 mã phiên chết', thieu.length === 0, 'thiếu ' + thieu.join(','));
    chac('SESSION_DEAD_CODES KHÔNG chứa mã cấu hình service',
      thua.length === 0,
      'có ' + thua.join(',') + ' → server thiếu cấu hình sẽ đá đăng xuất = vòng lặp');
  }
}

// B4 — ErrorBoundary phải tồn tại VÀ được nối vào đúng 2 chỗ.
{
  chac('ErrorBoundary.jsx tồn tại', co('client/src/components/ErrorBoundary.jsx'));
  const eb = doc('client/src/components/ErrorBoundary.jsx');
  chac('ErrorBoundary có getDerivedStateFromError',
    /getDerivedStateFromError/.test(eb), 'không phải boundary thật');

  const main = boGhiChu(doc('client/src/main.jsx'));
  chac('main.jsx bọc <App/> bằng ErrorBoundary',
    /ErrorBoundary/.test(main), 'lưới đỡ ngoài cùng đã bị gỡ');

  const layout = boGhiChu(doc('client/src/components/Layout.jsx'));
  chac('Layout.jsx bọc <Outlet/> bằng ErrorBoundary',
    /ErrorBoundary/.test(layout), 'lưới đỡ trong đã bị gỡ');
  chac('Layout.jsx dùng key={location.pathname}',
    /key=\{location\.pathname\}/.test(layout),
    'thiếu key → vỡ 1 lần là kẹt màn báo lỗi mãi dù đã chuyển tab');
}

// B5 — thẻ <a href="/api/ KHÔNG gắn được token (checklist A1).
{
  const xau = [];
  for (const f of liet('client/src', ['.js', '.jsx'])) {
    const c = boGhiChu(doc(f));
    if (/href\s*=\s*["'`]\/api\//.test(c) || /window\.open\(\s*["'`]\/api\//.test(c)) xau.push(f);
  }
  chac('Không có <a href="/api/ hay window.open("/api/', xau.length === 0, xau.join(', '));
}

// B6 — HỒ SƠ TỰ KIỂM MÌNH. Thay cho việc ghi nhãn "✓ CHỐT" trong hồ sơ, vốn
// đã lệch thực tế 6/8 mục (xem quy tắc số 0). Mục nào đóng thì để lệnh ở đây.
{
  let n = 0;
  for (const f of liet('server', ['.js'])) {
    n += (boGhiChu(doc(f))
      .match(/req\.query\.(api_key|apikey|token|key|service_key)\b/g) || []).length;
  }
  chac('POS-5 đóng: khoá/token KHÔNG nhận qua query string', n === 0,
    `đếm được ${n} chỗ — khoá trong URL lọt vào log server và lịch sử trình duyệt`);

  let m = 0;
  for (const f of liet('client/src', ['.js', '.jsx'])) {
    m += (boGhiChu(doc(f)).match(/\bloginTime\b/g) || []).length;
  }
  chac('POS-6 đóng: client KHÔNG giữ bộ đếm phiên riêng', m === 0,
    `đếm được ${m} chỗ — sinh cửa sổ lệch hạn phiên như SX (8h vs 24h)`);
}

// ═══════════════════════════════════════════════════════════════════════════
nhom('C · BÁNH CÓC — chỉ được siết, không được nới');

// C1 — fetch trần ngoài api.js. NGƯỠNG CHỈ ĐƯỢC GIẢM.
// Dọn xong một file thì hạ số này xuống, không bao giờ tăng.
const NGUONG_FETCH = 1; // 17 -> 1: HAN-CHO-1 doi 16 cho sang fetchCoHan (utils/api.js, co han cho); con 1 cho logo (logoCache.js co han rieng 8 s); 19 -> 17: LOGO-TAI-1 uploadLogo + deleteLogo (InvoiceSettings.jsx) doi qua logoApi trong utils/api.js; 20 -> 19: DOI-DIEM-1 bo loyaltyApi (fetch tran) o Customers.jsx, doi qua qua utils/api.js; 21 -> 20: GIAO-DIEN-2 xoa Registrations.jsx + CustomerInput.jsx; 22 -> 21: TIEN-KHOA-2 thu no Orders.jsx qua ordersApi.payDebt (31 -> 22: BO-MAN-CU-1 xoa Sales.jsx + CustomerSearch.jsx)
{
  let n = 0;
  const theoFile = {};
  for (const f of liet('client/src', ['.js', '.jsx'])) {
    if (f.endsWith(path.join('utils', 'api.js'))) continue;
    const k = (boGhiChu(doc(f)).match(/\bfetch\s*\(/g) || []).length;
    if (k) { theoFile[f] = k; n += k; }
  }
  if (n > NGUONG_FETCH) {
    fail(`fetch trần ngoài api.js ≤ ${NGUONG_FETCH}`,
      `đếm được ${n} — MỌC THÊM. ` + JSON.stringify(theoFile));
  } else if (n < NGUONG_FETCH) {
    pass(`fetch trần ngoài api.js = ${n}`,
      `đã dọn bớt ${NGUONG_FETCH - n} chỗ → HẠ NGUONG_FETCH xuống ${n} trong file này`);
  } else {
    pass(`fetch trần ngoài api.js = ${n}`, 'đúng ngưỡng, chưa dọn thêm');
  }
}

// C2 — HAN-CHO-1: không lời gọi nào chờ mãi. (a) quầy: api.js có ĐÚNG MỘT fetch( — trong goiFetch, có bộ huỷ hẹn giờ; (b) máy chủ: dùng lối có
// hạn của KHO-CHAM-1 (gốc duy nhất) — client libsql chỉ tạo qua taoKetNoi (fetch: fetchKho); fetchKho LUÔN gửi kèm tín hiệu huỷ (tín hiệu của coHan,
// không có thì AbortSignal.timeout); coHan huỷ thật khi hết hạn; mọi execute / commit trong query, run, beginTransaction đi qua chayKho.
{
  const api = boGhiChu(doc('client/src/utils/api.js'));
  const goi = (api.match(/async function goiFetch\([^)]*\) \{[\s\S]*?\n\}/) || [''])[0];
  const soFetch = (api.match(/\bfetch\s*\(/g) || []).length;
  if (soFetch === 1 && /\bfetch\s*\(/.test(goi) && /setTimeout\(\(\) => huy\.abort\(\), han\)/.test(goi) && /signal: huy\.signal/.test(goi)) {
    pass('api.js: một fetch duy nhất, trong goiFetch có hạn chờ', 'HAN-CHO-1');
  } else {
    fail('api.js: một fetch duy nhất, trong goiFetch có hạn chờ', `fetch( trong api.js: ${soFetch}; goiFetch ${goi ? 'thiếu hẹn giờ huỷ / signal' : 'không thấy'} — mọi lời gọi phải qua goiFetch (HAN-CHO-1)`);
  }
  const kho = boGhiChu(doc('server/database.js'));
  const than = (dau) => { const i = kho.indexOf(dau); return i < 0 ? '' : kho.slice(i, kho.indexOf('\n}', i)); };
  const loi = [];
  const tao = kho.match(/\bcreateClient\s*\(/g) || [];
  if (tao.length !== 1 || !/const taoKetNoi = \(cauHinh\) => createClient\(\{ \.\.\.cauHinh, fetch: fetchKho \}\)/.test(kho)) loi.push(`createClient( ${tao.length} chỗ — chỉ được trong taoKetNoi (fetch: fetchKho)`);
  const fk = than('async function fetchKho(');
  if (!/const signal = tin && !tin\.aborted \? tin : AbortSignal\.timeout\(/.test(fk) || !/fetchGoc\([^;]*\bsignal\b/.test(fk)) loi.push('fetchKho không luôn gửi tín hiệu huỷ (tín hiệu coHan hoặc AbortSignal.timeout)');
  const ch = than('function coHan(');
  if (!/setTimeout\(\(\) => \{[^}]*huy\.abort\(\)/.test(ch) || !/tinHieuKho\.run\(huy\.signal/.test(ch)) loi.push('coHan không huỷ yêu cầu khi hết hạn');
  for (const ham of ['async function query(', 'async function run(', 'async function beginTransaction(']) {
    const t = than(ham);
    const goiKho = t.match(/\b(db|tx)\.(execute|commit|batch|executeMultiple)\s*\(/g) || [];
    const coHanCau = t.match(/chayKho\(\(\) => (db|tx)\.(execute|commit)\s*\(/g) || [];
    if (!t || !goiKho.length || goiKho.length !== coHanCau.length) loi.push(`${ham.replace('async function ', '').replace('(', '')}: ${goiKho.length} câu tới kho, ${coHanCau.length} qua chayKho`);
  }
  const ten = 'database.js: mọi câu tới kho qua lối có hạn (taoKetNoi → fetchKho, chayKho → coHan)';
  if (loi.length) fail(ten, loi.join(' · ') + ' (HAN-CHO-1 · KHO-CHAM-1)'); else pass(ten, 'HAN-CHO-1 · KHO-CHAM-1');
}

// ═══════════════════════════════════════════════════════════════════════════
nhom('D · BẢN DỰNG (dist nằm trong git — quên build là lỗi ÂM THẦM)');

// D1 — build script phải ép NODE_ENV=production.
// .replit đặt NODE_ENV=development cho cả workspace → Vite lấy nhánh dev của
// react-dom, bundle phình từ 673 KB lên 1.143 KB mà KHÔNG có thông báo nào.
{
  let sc = '';
  try { sc = JSON.parse(doc('client/package.json')).scripts.build || ''; } catch {}
  chac('client build script ép NODE_ENV=production',
    /NODE_ENV\s*=\s*production/.test(sc), `hiện là: "${sc}"`);
}

// D2 — bundle đã commit không được là bản DEV của React.
{
  const thuMuc = path.join(GOC, 'client/dist/assets');
  let js = [];
  try { js = fs.readdirSync(thuMuc).filter((f) => f.endsWith('.js')); } catch {}
  if (!js.length) {
    fail('Có bundle trong client/dist/assets', 'không thấy file .js nào');
  } else {
    const dev = js.filter((f) =>
      fs.readFileSync(path.join(thuMuc, f), 'utf8').includes('Download the React DevTools'));
    chac('Bundle KHÔNG phải bản dev của React', dev.length === 0,
      dev.join(', ') + ' — chạy lại: cd client && npm run build');

    // D3 — index.html phải trỏ tới file CÓ THẬT (bắt trường hợp commit thiếu).
    const html = doc('client/dist/index.html');
    const ten = [...html.matchAll(/assets\/([^"']+\.js)/g)].map((m) => m[1]);
    const mat = ten.filter((t) => !js.includes(t));
    chac('index.html trỏ tới bundle CÓ THẬT trong dist/assets',
      ten.length > 0 && mat.length === 0,
      mat.length ? 'thiếu file: ' + mat.join(', ') : 'index.html không trỏ tới .js nào');

    // D4 — bundle phải chứa dấu vết bản vá xử lý lỗi (bắt "quên build" sau khi sửa src)
    const hienDung = ten.filter((t) => js.includes(t));
    if (hienDung.length) {
      const noiDung = fs.readFileSync(path.join(thuMuc, hienDung[0]), 'utf8');
      chac('Bundle có dấu vết POS-ERRHANDLING-v1',
        noiDung.includes('sessionExpiredHandled'),
        'src đã vá nhưng dist CHƯA build lại → production vẫn chạy mã cũ');
    }
  }
}

// D5 (chậm, chỉ khi --day-du) — build lại vào thư mục tạm, so tên băm.
// ĐIỂM MÙ (E6): thay đổi src mà vite tree-shake mất (biến không dùng, ghi chú)
// thì bundle không đổi nên phép kiểm báo xanh. Đúng, không phải sót: bundle
// không đổi nghĩa là dist ĐANG khớp. Chỉ đừng dùng nó để suy ra "src không đổi".
// Vite băm theo NỘI DUNG: src không đổi thì tên băm phải TRÙNG. Lệch tên =
// quên build. Đã kiểm chứng thực tế 24.08: build lại ra đúng index-BmhZeVG9.js.
if (DAY_DU) {
  if (!fs.existsSync(path.join(GOC, 'client/node_modules'))) {
    canhBao('So bản dựng — bỏ qua', 'chưa cài client/node_modules');
  } else {
    // Build ra NGOÀI repo: bản đầu ghi vào client/dist_kiemtra_tam — không nằm
    // trong .gitignore, nên build lỗi giữa chừng là thư mục rác ở lại trong repo
    // và có thể lọt vào commit (nhất là khi agent Replit gõ `git add -A`).
    // Dọn trong finally để lỗi kiểu gì cũng không để lại rác.
    const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'pos-kiemtra-'));
    try {
      execSync(`npm run build -- --outDir "${tam}" --emptyOutDir`,
        { cwd: path.join(GOC, 'client'), stdio: 'pipe' });
      const moi = fs.readdirSync(path.join(tam, 'assets'))
        .filter((f) => f.endsWith('.js')).sort();
      const cu = fs.readdirSync(path.join(GOC, 'client/dist/assets'))
        .filter((f) => f.endsWith('.js')).sort();
      chac('dist đã commit KHỚP với src hiện tại',
        JSON.stringify(moi) === JSON.stringify(cu),
        `dist có ${cu.join(',')} nhưng src build ra ${moi.join(',')} → CHẠY npm run build`);
    } catch (e) {
      fail('So bản dựng', 'build lỗi: ' + String(e.message).slice(0, 200));
    } finally {
      fs.rmSync(tam, { recursive: true, force: true });
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
nhom('E · ĐƯỜNG TIỀN (server là nguồn sự thật duy nhất)');

const ordersSrc = doc('server/routes/orders.js');
const ordersCode = boGhiChu(ordersSrc);

// E1 — server PHẢI tự tra giá, TUYỆT ĐỐI không tính tiền theo giá client gửi.
// \b thay vì \s+WHERE: chịu được alias ("FROM pos_products p WHERE ...")
chac('orders.js tự tra giá từ pos_products',
  /FROM\s+pos_products\b/.test(ordersCode),
  'không thấy câu tra giá — server có đang tin giá client gửi không?');
chac('orders.js KHÔNG tính tiền theo item.unit_price',
  !/=\s*item\.unit_price/.test(ordersCode),
  'đang lấy giá từ body request — client sửa được giá');
chac('orders.js chặn sản phẩm chưa có giá',
  /product\.price\s*<=\s*0/.test(ordersCode),
  'mất chốt chặn giá 0');

// E2 — 3 trường đặc quyền chưa xác thực (hạng mục 4 sẽ vá).
//
// HAI BẢN TRƯỚC ĐỀU SAI, ghi lại vì đây là bài học E12 lặp lại lần thứ tư:
//   Bản 1 khớp TÊN HÀM /vaiTroNhanVien|laNhanVien|isStaff/ — đặt tên khác là
//     phép kiểm im lặng báo sai mãi mãi.
//   Bản 2 đòi "có so sánh req.user.role ở đâu đó trong file" — orders.js ĐÃ CÓ
//     SẴN `req.user.role !== "owner"` ở dòng 1356 cho một route KHÁC, nên chỉ
//     cần thêm marker là xanh dù cổng chưa hề đóng. Kiểm chứng bằng cách phá
//     thử: nhánh "marker suông" đáng lẽ đỏ thì lại xanh.
//
// Bản này kiểm SỰ VẮNG MẶT CỦA MẪU NGUY HIỂM — không phụ thuộc cách đặt tên,
// và chỉ chuyển sang xanh khi code thật sự đổi:
//   `item.from_package ? 0 : ...`  =  cờ THÔ từ req.body quyết định thẳng giá 0.
// Sau khi vá, giá trị này phải đi qua cổng phân quyền trước, nên mẫu thô biến mất.
{
  const coMarker = /POS-AUTHZ-v1/.test(ordersSrc);   // bản THÔ: marker là ghi chú
  const conCoThoTuGoi = /item\.from_package\s*\?\s*0/.test(ordersCode);

  if (!conCoThoTuGoi && coMarker) {
    pass('POST /orders có cổng phân quyền cho trường đặc quyền');
  } else if (coMarker && conCoThoTuGoi) {
    fail('POST /orders có cổng phân quyền',
      'có marker POS-AUTHZ-v1 nhưng `item.from_package ? 0` VẪN CÒN — cờ thô từ ' +
      'body vẫn quyết định thẳng giá 0. Marker suông, cổng chưa đóng');
  } else if (!coMarker && !conCoThoTuGoi) {
    canhBao('POST /orders — mẫu thô đã mất nhưng THIẾU marker',
      'thêm ghi chú POS-AUTHZ-v1 vào orders.js để phép kiểm chốt được');
  } else {
    canhBao('POST /orders CHƯA có cổng phân quyền',
      'from_package · discount_type/value · customer_package_id lấy thẳng từ ' +
      'body. CHẶN App KH — xem hạng mục 4 và mục P3 trong CHECKLIST_CODE.md');
  }
}

// ⚠ ĐIỀU PHÉP KIỂM NÀY KHÔNG BAO PHỦ (E6): chỉ canh được `from_package`.
// `discount_type`/`discount_value` không có mẫu thô đặc trưng để kiểm vắng mặt
// — chúng chỉ là biến đọc từ body rồi dùng thẳng. Phải tự soi bằng mắt, mục G.

// E7 — POS-NEN-v1: pay-debt phải chặn thu hai lần. Gỡ điều kiện debt_amount khỏi
// WHERE là hai lệnh thu cùng lúc cùng cộng tiền (đã chứng minh với độ trễ Turso).
{
  const src = boGhiChu(doc('server/routes/orders.js'));
  const a = src.indexOf('"/:id/pay-debt"');
  const khoi = a < 0 ? '' : src.slice(a, src.indexOf('router.', a + 20));
  chac('pay-debt chặn thu hai lần (WHERE … debt_amount = ? + kiểm số dòng đổi)',
    /WHERE id = \? AND debt_amount = \?/.test(khoi) && /changes !== 1/.test(khoi),
    'bấm đúp hoặc webhook gọi hai lần sẽ cộng tiền hai lần');
}

// E8 — POS-NEN-v1: mọi bảng tạo trong database.js phải có trong danh sách sao lưu.
// Đợt 17.09 phát hiện sao lưu thiếu 15/29 bảng — khôi phục là mất điểm, gói, tài khoản.
{
  const db = doc('server/database.js'), bk = doc('server/routes/backup.js');
  const tao = [...new Set([...db.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)/g)].map(m => m[1]))];
  const i = bk.indexOf('BACKUP_TABLES');
  const sl = i < 0 ? '' : bk.slice(i, bk.indexOf('];', i));
  const thieu = tao.filter(t => !new RegExp(`name:\\s*'${t}'`).test(sl));
  chac(`mọi bảng đều được sao lưu (${tao.length} bảng)`, tao.length > 0 && thieu.length === 0,
    'thiếu trong BACKUP_TABLES: ' + thieu.join(', '));
}

// E9 — POS-P20-v1: mã in trên bill chỉ dùng được khi bill ĐÃ THANH TOÁN.
// Bill "mang ra bàn chưa thu" vẫn in mã; /claim từng không đọc đơn (đơn huỷ vẫn
// đổi được voucher), /nhan-diem không kiểm payment_status. Mỗi đường dùng mã
// phải gọi kiemDonCuaMa TRƯỚC lệnh ghi đầu tiên, và hàm đó phải chặn đơn huỷ +
// đơn chưa 'paid'. Bài chạy thật: node cong_cu/thu_P20.js
{
  const src = boGhiChu(doc('server/routes/signup-codes.js'));
  const khoi = (ten) => {
    const a = src.indexOf(`router.post('${ten}'`);
    return a < 0 ? '' : src.slice(a, src.indexOf('router.', a + 20));
  };
  for (const ten of ['/claim', '/nhan-diem']) {
    const k = khoi(ten);
    const goi = k.indexOf('kiemDonCuaMa(');
    const ghi = [k.indexOf('beginTransaction('), k.indexOf('UPDATE pos_signup_codes')].filter((i) => i >= 0);
    const ghiDau = ghi.length ? Math.min(...ghi) : Infinity;
    chac(`${ten}: kiểm đơn của mã (chưa huỷ, đã thanh toán) TRƯỚC lệnh ghi`,
      k !== '' && goi >= 0 && goi < ghiDau,
      'khách dùng được mã in trên bill khi bill chưa trả tiền hoặc đã huỷ');
  }
  const a = src.indexOf('function kiemDonCuaMa');
  const than = a < 0 ? '' : src.slice(a, src.indexOf('\n}', a));
  // POS-P20-v2: siết. Bản v1 chỉ soi `status === 'cancelled'` (khớp cả
  // payment_status) và chỉ soi CÓ GỌI hàm — bỏ qua kết quả vẫn xanh, đơn
  // 'refunded' vẫn lọt. Nay: danh sách TRẮNG + kết quả phải được dùng.
  const hang = src.match(/const TRANG_THAI_DUNG_MA\s*=\s*\{\s*status:\s*'(\w+)',\s*payment_status:\s*'(\w+)'\s*\}/);
  chac('kiemDonCuaMa: hằng TRANG_THAI_DUNG_MA (nếu dùng) đúng completed + paid',
    !/TRANG_THAI_DUNG_MA/.test(than) || (hang && hang[1] === 'completed' && hang[2] === 'paid'),
    'hằng danh sách trắng bị đổi: ' + (hang ? hang[1] + ' · ' + hang[2] : '(không đọc được)'));
  const traDon = than.match(/return\s*\{\s*don\s*\}/g) || [];
  chac('kiemDonCuaMa là DANH SÁCH TRẮNG: chỉ trả { don } khi status completed VÀ payment_status paid',
    traDon.length === 1 &&
      /if\s*\(\s*don\.status\s*===\s*(?:TRANG_THAI_DUNG_MA\.status|'completed')\s*&&\s*don\.payment_status\s*===\s*(?:TRANG_THAI_DUNG_MA\.payment_status|'paid')\s*\)\s*\{\s*return\s*\{\s*don\s*\}/.test(than),
    'đơn hoàn tiền / trạng thái lạ vẫn dùng được mã (danh sách đen để lọt)');
  for (const ten of ['/claim', '/nhan-diem']) {
    const k = khoi(ten);
    const m = k.match(/const\s+(\w+)\s*=\s*await\s+kiemDonCuaMa\(/);
    const ghi = [k.indexOf('beginTransaction('), k.indexOf('UPDATE pos_signup_codes')].filter((i) => i >= 0);
    const ghiDau = ghi.length ? Math.min(...ghi) : Infinity;
    const chan = m ? k.search(new RegExp(`if\\s*\\(\\s*${m[1]}\\.loi\\s*\\)\\s*\\{?\\s*return\\b`)) : -1;
    chac(`${ten}: DÙNG kết quả kiemDonCuaMa (if (X.loi) return) TRƯỚC lệnh ghi`,
      chan >= 0 && chan < ghiDau,
      'gọi hàm kiểm nhưng bỏ qua kết quả — mã vẫn dùng được');
  }
  {
    const k = khoi('/claim');
    const m = k.match(/const\s+(\w+)\s*=\s*await\s+tx\.run\(\s*['`]UPDATE pos_signup_codes SET claimed_at[^'`]*\bAND\s+claimed_at\s+IS\s+NULL\s*['`]/);
    // POS-P20-v3: siết. Chỉ đòi chữ `X.changes` có mặt thì `if (X && X.changes > 5)`
    // vẫn xanh (agent soát 26.09 chứng minh). Nay đòi ĐÚNG dạng chặn, và nó phải
    // nằm giữa lệnh UPDATE chiếm mã và lệnh phát voucher (INSERT, hoặc phatVoucher(tx, …) trong CÙNG giao dịch).
    const sauUpdate = m ? m.index + m[0].length : -1;
    const chan = m ? k.slice(sauUpdate).search(new RegExp(
      `if\\s*\\(\\s*!\\s*${m[1]}\\s*\\|\\|\\s*${m[1]}\\.changes\\s*!==\\s*1\\s*\\)\\s*\\{\\s*await\\s+tx\\.rollback\\(\\s*\\)\\s*;\\s*return\\b`)) : -1;
    const chenVoucher = m ? k.slice(sauUpdate).search(/INSERT INTO pos_discount_codes|phatVoucher\(\s*tx\s*,/) : -1;   // VOUCHER-2 Q15
    chac('/claim: chiếm mã bằng UPDATE ... AND claimed_at IS NULL rồi if (!X || X.changes !== 1) { rollback; return } TRƯỚC khi phát voucher',
      !!m && chan >= 0 && chenVoucher >= 0 && chan < chenVoucher,
      'hai người claim cùng lúc cùng qua phép kiểm ngoài giao dịch');
  }
  {
    // POS-P20-v4: đường song song của /claim. Agent soát 26.09 xoá `AND
    // diem_nhan_luc IS NULL` → thu_P20 và bộ kiểm vẫn xanh. Đòi đúng dạng chặn
    // (changes === 0 hoặc !== 1), nằm giữa UPDATE chiếm mã và lệnh cộng điểm.
    const k = khoi('/nhan-diem');
    const m = k.match(/const\s+(\w+)\s*=\s*await\s+tx\.run\(\s*['`]UPDATE pos_signup_codes SET diem_nhan_luc[^'`]*\bAND\s+diem_nhan_luc\s+IS\s+NULL\s*['`]/);
    const sauUpdate = m ? m.index + m[0].length : -1;
    const chan = m ? k.slice(sauUpdate).search(new RegExp(
      `if\\s*\\(\\s*!\\s*${m[1]}\\s*\\|\\|\\s*${m[1]}\\.changes\\s*(?:===\\s*0|!==\\s*1)\\s*\\)\\s*\\{\\s*await\\s+tx\\.rollback\\(\\s*\\)\\s*;\\s*return\\b`)) : -1;
    const congDiem = m ? k.slice(sauUpdate).indexOf('INSERT INTO pos_point_transactions') : -1;
    chac('/nhan-diem: chiếm mã bằng UPDATE ... AND diem_nhan_luc IS NULL rồi if (!X || X.changes === 0) { rollback; return } TRƯỚC khi cộng điểm',
      !!m && chan >= 0 && congDiem >= 0 && chan < congDiem,
      'hai người nhận điểm cùng một mã cùng lúc đều được cộng điểm');
  }
}

// E9b — LAM-TRON-1b: cửa App POST /api/kh/nhap-ma-bill (điểm + tiền thừa từ mã bill 8 số). Cùng khuôn E9: kiểm đơn của mã TRƯỚC lệnh ghi,
// chốt mã bằng UPDATE ... AND nhap_luc IS NULL + kiểm changes TRƯỚC khi cộng ví / điểm, tiền thừa chỉ cộng khi chuyển ĐÚNG từ 'cho'.
// Mã bill sinh bằng crypto.randomInt (không đoán được — LUAT_XAY_APP §4). Bài chạy thật: node cong_cu/thu_LAMTRON1b.js
{
  const k = boGhiChu(doc('server/routes/kh/nhapMaBill.js'));
  const m = k.match(/const\s+(\w+)\s*=\s*await\s+kiemDonCuaMa\(/);
  const ghiDau = k.indexOf('beginTransaction(');
  const chan = m ? k.search(new RegExp(`if\\s*\\(\\s*${m[1]}\\.loi\\s*\\)\\s*\\{?\\s*return\\b`)) : -1;
  chac('kh/nhap-ma-bill: DÙNG kết quả kiemDonCuaMa (if (X.loi) return) TRƯỚC lệnh ghi',
    k !== '' && ghiDau >= 0 && chan >= 0 && chan < ghiDau, 'khách nhập mã của bill chưa trả tiền / đã huỷ vẫn nhận điểm + tiền thừa');
  const c = k.match(/const\s+(\w+)\s*=\s*await\s+tx\.run\(\s*['`]UPDATE pos_signup_codes SET nhap_luc[^'`]*\bAND\s+nhap_luc\s+IS\s+NULL\b/);
  const sau = c ? c.index + c[0].length : -1;
  const chanChot = c ? k.slice(sau).search(new RegExp(
    `if\\s*\\(\\s*!\\s*${c[1]}\\s*\\|\\|\\s*${c[1]}\\.changes\\s*(?:===\\s*0|!==\\s*1)\\s*\\)\\s*\\{\\s*await\\s+tx\\.rollback\\(\\s*\\)\\s*;\\s*return\\b`)) : -1;
  const ghiTien = c ? [k.slice(sau).indexOf('ghiVi('), k.slice(sau).indexOf('ghiDiemMaBill(')] : [-1];
  chac('kh/nhap-ma-bill: chốt mã UPDATE ... AND nhap_luc IS NULL rồi if (!X || X.changes !== 1) { rollback; return } TRƯỚC khi cộng ví / điểm',
    !!c && chanChot >= 0 && ghiTien.every((i) => i >= 0 && chanChot < i), 'hai người nhập cùng một mã cùng lúc đều được cộng');
  chac("kh/nhap-ma-bill: tiền thừa chỉ cộng khi UPDATE ... tien_le_trang_thai = 'cho' đổi đúng 1 dòng",
    /UPDATE pos_orders SET tien_le_trang_thai = 'da_nhan' WHERE id = \? AND tien_le_trang_thai = 'cho'[^"]*"[^)]*\);\s*if\s*\(\s*(\w+)\.changes\s*===\s*1\s*\)\s*\{\s*await\s+ghiVi\(/.test(k),
    'tiền thừa đã vào ví / đã huỷ vẫn cộng lần nữa');
  // TIEN-THUA-2: cùng khuôn cho tiền trả lại khách để lại (quầy không đủ tiền trả lại) — cộng ví chỉ khi chuyển 'cho' → 'da_nhan' đổi đúng 1 dòng
  chac("kh/nhap-ma-bill: tiền trả lại chỉ cộng khi UPDATE ... tien_thoi_trang_thai = 'cho' (đơn completed) đổi đúng 1 dòng",
    /UPDATE pos_orders SET tien_thoi_trang_thai = 'da_nhan' WHERE id = \? AND tien_thoi_trang_thai = 'cho' AND status = 'completed'[^"]*"[^)]*\);\s*if\s*\(\s*(\w+)\.changes\s*===\s*1\s*\)\s*\{\s*await\s+ghiVi\(/.test(k),
    'tiền trả lại đã vào ví / đã đóng (huỷ, hoàn) vẫn cộng lần nữa');
  const mb = boGhiChu(doc('server/utils/maBill.js'));
  chac('maBill.js: mã bill sinh bằng crypto.randomInt, không Math.random', /crypto\.randomInt\(/.test(mb) && !/Math\.random/.test(mb),
    'mã bill đoán được — người lạ dò mã nhận tiền thừa của khách');
}

// E11 — POS-P20-v2: bài thử CHẠY THẬT trong bộ kiểm (cũng là pre-commit và
// hook Stop). Phép tĩnh chỉ soi chữ; bài thật tạo đơn, huỷ, hoàn tiền rồi gọi
// route. Hết giờ hoặc sập = hỏng. canhGan (HOC-2b C3: giả lập + thu_gia_lap; TU-CHAY-7 A1: + thu_cong): xanh mà quá 80 % hạn → CẢNH BÁO
// (không chặn) — để thấy trước khi bài chạm hạn. Bài thử: cong_cu/thu_gia_lap.js [C3] cắt chính hàm này ra chạy.
function chayBaiThat(bai, env, han = 120000, canhGan = false) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [path.join(GOC, bai)], { cwd: GOC, encoding: 'utf8', timeout: han, env });
  const giay = ((Date.now() - t0) / 1000).toFixed(1);
  const ra = String(r.stdout || '') + String(r.stderr || '');
  const tho = ra.replace(/\x1b\[[0-9;]*m/g, '');
  const hong = tho.split('\n').filter((l) => /[✗✖]/.test(l)).map((l) => l.trim());
  // TU-CHAY-8 A4: thoát 0 mà KHÔNG in dòng tổng = không chứng minh gì → FAIL. Ba dạng soCa của tu_chay/cong.js + dòng giả lập (Q2).
  const tong = /\d+ đạt · \d+ hỏng|\d+ phép · \d+ chỗ hỏng|\d+\/\d+ ca người gác[^·\n]*· \d+ phép khác|Giả lập: \d+ kịch bản · \d+ bất biến/.test(tho);
  const xanh = r.status === 0 && !r.error && tong;
  chac(`bài chạy thật ${bai} xanh (${giay} s)`, xanh,
    r.error ? String(r.error.message) : r.status === 0 ? 'bài không in dòng tổng' : (hong.join(' | ') || `thoát mã ${r.status}`));
  if (xanh && canhGan && Date.now() - t0 > han * 0.8) {
    canhBao(`bài chạy thật ${bai} gần hạn`, `chạy ${giay} s > 80 % hạn ${han / 1000} s — báo chủ quán, KHÔNG nới hạn`);
  }
  return ra;
}
for (const bai of ['cong_cu/thu_P20.js', 'cong_cu/thu_P21.js', 'cong_cu/thu_P26a.js', 'cong_cu/thu_P26b.js', 'cong_cu/thu_P26c.js', 'cong_cu/thu_GOI1.js', 'cong_cu/thu_KH1.js', 'cong_cu/thu_P2223.js', 'cong_cu/thu_P24.js', 'cong_cu/thu_BH1.js', 'cong_cu/thu_BH2.js', 'cong_cu/thu_DIEMTHAT1.js', 'cong_cu/thu_KHAPI2.js', 'cong_cu/thu_KHAPI3.js', 'cong_cu/thu_HOPDONG_KH.js', 'cong_cu/thu_P3.js']) chayBaiThat(bai);
chayBaiThat('cong_cu/thu_KHNHANHPOS1.js');   // KH-NHANH-POS-1: CORS maxAge 7200 cho preflight (máy chủ thật, OPTIONS)
chayBaiThat('cong_cu/thu_BH3.js');   // BH-3: giá từng hạng ở trang món (route gia-hang + GiaTheoHang.jsx) + bản xem trước Bán hàng = máy chủ
chayBaiThat('cong_cu/thu_UUDAI1.js');   // UUDAI-1: mã giảm & giá hạng, tinh-thu
chayBaiThat('cong_cu/thu_BHCKTAY1.js');   // BH-CKTAY-1: màn Bán hàng cũ bỏ ô giảm tay
chayBaiThat('cong_cu/thu_KHACHCK1.js');   // KHACH-CK-1: bỏ chiết khấu riêng từng khách (máy chủ, cửa ghi, nâng cấp 004, màn hình)
chayBaiThat('cong_cu/thu_KHMUA1.js');   // KH-MUA-1: App KH đặt đơn nhận tại quán (báo giá, tạo đơn qua phiên thanh toán, chống trùng, tiến trình, quầy)
chayBaiThat('cong_cu/thu_KHMUA2.js');   // KH-MUA-2: App KH đặt giao Ahamove (gợi ý địa chỉ, báo phí gắn khách, phí máy chủ, một báo phí một đơn, khối giao, quầy Nhận đơn = Đang làm)
chayBaiThat('cong_cu/thu_HD1.js');   // HD-1: hoá đơn bố cục mới + QR + chữ tuỳ chỉnh (dòng riêng: thu_P3 neo mảng bài, đòi P3 đứng cuối)
chayBaiThat('cong_cu/thu_HDKH1.js');   // HD-KH-1: App KH xem hoá đơn đúng mẫu quầy + cach_tra / giu_vi / con_lai của đơn App
chayBaiThat('cong_cu/thu_SAOLUU2.js');   // SAOLUU-2: khôi phục sao lưu tất cả hoặc không + phép chốt mọi bảng (database.js + nang_cap/) đều sao lưu
chayBaiThat('cong_cu/thu_VIME1.js');   // VI-ME-1: chỉ trừ / giữ tài khoản mẹ khi khách đúng là con của mẹ đó (một hàm kiemTraMe)
chayBaiThat('cong_cu/thu_NGHILE1.js');   // NGHI-LE-1: nghỉ từ–đến, ngày giờ đặc biệt, báo trước N ngày (máy chủ + màn + hợp đồng)
chayBaiThat('cong_cu/thu_GIOVN1.js');   // GIO-VN-1: mọi giờ ghi / so / trả ra là giờ VN — quét chặn tái phạm, bước nâng cấp 012, so giờ quanh 00:00 / 07:00
chayBaiThat('cong_cu/thu_SEPAY1.js');   // SEPAY-1: QR qua SePay (VietQR tự dựng + webhook HMAC-SHA256), công tắc CONG_QR, payOS dự phòng
chayBaiThat('cong_cu/thu_CKNOIDUNG1.js');   // CK-NOIDUNG-1: nội dung CK mang số hoá đơn, giữ số lúc hiện QR, mã GD, tiền về muộn
chayBaiThat('cong_cu/thu_TINGEE1.js');   // TINGEE-1: cổng QR Tingee (VietQR tới số VA + Webhook HMAC-SHA512), công tắc CONG_QR=tingee
chayBaiThat('cong_cu/thu_CT1a.js');   // CT-1a: chương trình đặc biệt + ngày sinh (nhập một lần; sửa ở quầy cần quyền + lý do + sổ) — chat gộp 04.11 thêm
chayBaiThat('cong_cu/thu_HANG1.js');   // HANG-1: hạng thẻ, gói, cấp hạng + PIN chủ quán (Cài đặt hạng, đổi PIN cần PIN cũ), trang hạng không khôi phục bằng file
chayBaiThat('cong_cu/thu_GIAODIEN1.js');   // GIAO-DIEN-1: dải Đơn App, Số dư gộp Khách hàng, ô Khách và tiền, nạp tay chỉ chủ quán (018), thẻ QR thương hiệu
chayBaiThat('cong_cu/thu_GIAO1.js');   // GIAO-1: giao Ahamove ở quầy — phí ship do máy chủ báo, gọi xe một lần, tin báo về, huỷ theo bước, Đối soát
chayBaiThat('cong_cu/thu_GIAO2.js');   // GIAO-2: tin báo Ahamove trả lời ngay, xử lý sau; đọc lại dự phòng cập nhật được thẻ; nút Tải lại hỏi Ahamove ngay
chayBaiThat('cong_cu/thu_GIAO3.js');   // GIAO-3: lý do giao thất bại + hàng trả về quán, phí Ahamove không về 0, Đối soát có hạn chờ, Thực thu do máy chủ tính, hộp lý do
chayBaiThat('cong_cu/thu_GIAO4.js');   // GIAO-4: Ahamove báo phí 0đ / âm → chặn ở Tính phí (502 AHAMOVE_PHI_0), không lưu báo phí; gọi xe không đổi
chayBaiThat('cong_cu/thu_GIAOTOADO1.js');   // GIAO-TOA-DO-1: báo phí trả toa_do = cặp toạ độ đã lưu (khung VN, null nếu thiếu), quầy + App, log [GIAO] toa_do co|khong
chayBaiThat('cong_cu/thu_SODIACHI1.js');   // SO-DIA-CHI-1: sổ địa chỉ khách — trần 5, một mặc định, vị trí-hoặc-chữ (App + quầy một hàm), theo token, nâng cấp 077, giao về, xoá TK / sao lưu
chayBaiThat('cong_cu/thu_SODIACHI1_GD.js');   // SO-DIA-CHI-1: màn quầy — thẻ khách gọn dùng chung, khung giao chọn từ sổ, không hiện mã vị trí, bill "Giao về"
chayBaiThat('cong_cu/thu_GIAOMADAU1.js');   // GIAO-MA-DAU-1: máy chủ tự đưa mã vị trí (Plus Code) lên đầu chữ địa chỉ giao (cách 2) — gửi Ahamove = lưu = trả; gợi ý ở ô quầy
chayBaiThat('cong_cu/thu_DIACHIHN1.js');   // DIA-CHI-HN-1: máy chủ nối ", Hà Nội" vào địa chỉ GỬI Ahamove khi thiếu (chữ lưu giữ nguyên) + cách gợi ý địa chỉ đã bỏ
chayBaiThat('cong_cu/thu_GIAOLOI1.js');   // GIAO-LOI-1: lỗi Ahamove đúng nguyên nhân — 5xx / 429 / 408 / hết giờ = "Máy chủ Ahamove đang bận…", 4xx khác = "không nhận địa chỉ", màn "Cách quán X km"
chayBaiThat('cong_cu/thu_DOISOATNHANH.js');   // DOISOAT-NHANH: Đối soát log từng bước, hạn mỗi câu + cả lượt (không treo), dừng khi khách bỏ, [CHAM] đang chờ k câu
chayBaiThat('cong_cu/thu_HANCHO1.js');   // HAN-CHO-1 (chạy riêng ~39 s): mọi câu kho + lời gọi quầy có hạn chờ, ghi quá hạn "chưa biết đã ghi", màn "Máy chủ chậm — Thử lại", luồng dài không bị chặn
chayBaiThat('cong_cu/thu_NAP1.js');   // NAP-1: gói nạp ở quầy, ví hai ngăn (tiền nạp / thưởng nạp), điểm khi tiêu ví, sổ sách tiền nạp
chayBaiThat('cong_cu/thu_DIEMMON1.js');   // DIEM-MON-1: tích điểm theo món / gói / hạng — chỉ cộng phần dòng bật, trừ theo dòng (CÁCH 2), I8
chayBaiThat('cong_cu/thu_KHTHE1.js');   // KH-THE-1: App KH mua thẻ hạng chung giỏ, hạng lên lúc đã thu, giỏ không pha bán mọi giờ, quyền lợi hạng (023)
chayBaiThat('cong_cu/thu_KHNAP1.js');   // KH-NAP-1: nạp trên App (dòng nạp đơn App), thẻ / nạp chỉ trả tiền thật, tiền về muộn đủ quyền lợi, /goi-nap, /vi
chayBaiThat('cong_cu/thu_VIQUA2.js');   // VI-QUA-2: /api/kh báo phần trả bằng Quà chào mừng — báo giá qua_chao_mung_dung_duoc = số đơn thật trừ, đơn tra_qua_chao_mung
chayBaiThat('cong_cu/thu_BAO1a.js');   // BAO-1a: thông báo nổi chung (xanh tự ẩn, đỏ có nút đóng), bánh cóc alert(, nút ghi khoá khi đang xử lý
chayBaiThat('cong_cu/thu_TBXEP1.js');   // TB-XEP-1: thông báo mỗi loại một chỗ (giữa dưới chỉ 1 · thẻ góc ≤ 3 + "+n" · dải trên cùng 1 + "(+n)" · 🔔 sổ hôm nay), đơn App → thẻ, ship → thẻ
chayBaiThat('cong_cu/thu_CHUONGKEO1.js');   // CHUONG-KEO-1: nút 🔔 nổi điện thoại kéo được (chạm nhẹ vẫn mở sổ), hít mép, nhớ chỗ trên máy; phần Chromium ngoài dòng tổng
chayBaiThat('cong_cu/thu_KETNOI1.js');   // KET-NOI-1: đọc tự thử lại khi rớt kết nối kho, mã lượt bấm thu tiền (một phiên / một đơn), lỗi mạng 503 dễ hiểu, đo chậm
chayBaiThat('cong_cu/thu_CHONGTRUNG1.js');   // CHONG-TRUNG-1: mã lượt bấm ghi tiền ở quầy (nạp / điều chỉnh ví, đền bù) — bấm lại cùng mã ghi MỘT lần, khác mã / không mã ghi như cũ
chayBaiThat('cong_cu/thu_KHOCHAM1.js');   // KHO-CHAM-1: trả lời kho > 64 KiB không treo (fetch Node), hạn mọi câu kho + huỷ thật, 503 đúng lời đọc / ghi, [CHAM] cỡ trả lời
chayBaiThat('cong_cu/thu_BOMANCU1.js');   // BO-MAN-CU-1: một màn Bán hàng; đường tạo đơn thẳng chỉ tiền mặt (ví / mẹ / CK / nợ qua phiên); tạm ngưng gói mọi lối
chayBaiThat('cong_cu/thu_TIENKHOA2.js');   // TIEN-KHOA-2: bỏ trừ tay ví; điều chỉnh ví cần PIN chủ quán; chặn đổi tiền mặt → CK; thu nợ chỉ tiền mặt
chayBaiThat('cong_cu/thu_SAOLUUDEM1.js');   // SAOLUU-DEM-1: cửa sao lưu tự động /api/pos/backup/tu-dong — khoá posk_ chỉ đọc, không lộ ở Cài đặt / tệp xuất, khôi phục giữ nguyên khoá
chayBaiThat('cong_cu/thu_NDAPI1.js');   // ND-API-1: kho nội dung App KH /api/nd (nhà riêng server/nd/, vé riêng, CORS riêng, 409, xuất / nhập, khoá sao lưu)
chayBaiThat('cong_cu/thu_NDHEN1.js');   // ND-HEN-1: hẹn giờ đăng nội dung App — cap-nhat có luc, /hen, nhịp đăng bù, tranh nhau, xuất / nhập lịch
chayBaiThat('cong_cu/thu_XOAHOAN1.js');   // XOA-HOAN-1: đơn đã hoàn tiền không xoá hẳn (chủ quán T10)
chayBaiThat('cong_cu/thu_HUY1.js');   // HUY-1: huỷ đơn hoàn toàn bộ vào tài khoản (khách lẻ: tiền mặt từ két), lý do có mã, quyền theo ngày, Đối soát, App v14
chayBaiThat('cong_cu/thu_HUYLIEN2.js');   // HUY-LIEN-2: một hàm cachHuyDon cho hộp Huỷ đơn lẫn cổng huỷ (thẻ giao theo trạng thái) · hoàn ngoài máy chỉ chủ quán + PIN, sổ ghi cách tiền mặt / CK · Đối soát + két tách theo cách · chuỗi huỷ chuyến → huỷ đơn · Xử lý sự cố
chayBaiThat('cong_cu/thu_DONTHU2.js');   // DON-THU-2: đánh dấu đơn thử (chủ quán + PIN) đi đường huỷ — ví / điểm / gói / kho như huỷ, tiền mặt / CK coi như chưa bán, ra khỏi Đối soát + báo cáo, phí Ahamove giữ, chặn tiền qua cổng
chayBaiThat('cong_cu/thu_KHCO2.js');   // KH-CO-2: giá App hiện cho cỡ (co[].uu_dai) = đơn giá máy chủ ghi khi đặt đơn App cỡ L (đợt / Giờ vàng / cả hai / không) + mon[].co ở /don/:ma
chayBaiThat('cong_cu/thu_BAO1b.js');   // BAO-1b: Cài đặt báo rõ mọi thao tác — hết chữ báo đầu trang, lỗi dưới ô, thanh "Có thay đổi chưa lưu", hỏi PIN lúc bấm Lưu
chayBaiThat('cong_cu/thu_QCAPP1.js');   // QC-APP-1: thẻ Quảng cáo trên App — PIN chủ quán, máy chủ tự kiểm luật, cửa /api/kh/quang-cao lọc theo ngày, Giờ vàng tự động, bảng 028, giao diện
chayBaiThat('cong_cu/thu_DONDEP1.js');   // DON-DEP-1: khởi động bớt lượt gọi kho (không ALTER / INSERT bước thừa), bài cũ dùng kiemSoBuoc, giả lập hết đỏ oan vì data/
chayBaiThat('cong_cu/thu_BUOCKHOA1.js');   // BUOC-KHOA-1: bộ chạy nâng cấp chặn trùng số / sai mẫu / số đã chạy tên khác (không bỏ qua im lặng)

// BUOC-KHOA-1 — hai bước nâng cấp cùng số: khoá pos_nang_cap là SỐ nên tệp sau bị BỎ QUA IM LẶNG (02.12 lặp 4 lần với 044). Chặn trước khi gộp,
// cùng một hàm với bộ chạy (server/nang_cap/chay.js kiemSoBuoc). cong_cu/thu_BUOCKHOA1.js [C13] cắt đúng khối giữa hai dấu dưới đây chạy với GOC giả.
// BUOC-KHOA-1 khối bước nâng cấp — đầu
{
  const loiBuoc = require(path.join(__dirname, 'server', 'nang_cap', 'chay.js')).kiemSoBuoc(fs.readdirSync(path.join(GOC, 'server', 'nang_cap')));
  chac('bước nâng cấp server/nang_cap: không trùng số, đúng mẫu NNN_ten.js (BUOC-KHOA-1)', !loiBuoc.length, loiBuoc.join(' · '));
}
// BUOC-KHOA-1 khối bước nâng cấp — hết

// E12 — P26b (F2): MỌI lệnh ghi pos_wallets trong server/routes/ đi qua ghiVi (wallets.js): đọc số dư TRONG giao dịch
// ghi, cộng TƯƠNG ĐỐI. Ngoại lệ duy nhất: reconcileWallet (đối soát = ghi tuyệt đối có chủ đích), thân chạy trong
// trongGiaoDich (wallets.js — mở beginTransaction).
// Trước P26b: 18 lệnh ghi ở 12 chỗ đọc số dư NGOÀI giao dịch rồi `SET balance = ?` → hai người bấm gần nhau mất một khoản.
// Bài chạy thật: thu_P26b.js; chồng nhau thật: giả lập KB14–KB18.
{
  const thanHam = (src, mau) => { const a = src.indexOf(mau); return a < 0 ? '' : src.slice(a, src.indexOf('\n}', a)); };
  const vi = boGhiChu(doc('server/routes/wallets.js'));
  const ghiVi = thanHam(vi, 'async function ghiVi(');
  const doiSoat = thanHam(vi, 'async function reconcileWallet(');
  const sai = [];
  for (const f of fs.readdirSync(path.join(GOC, 'server', 'routes')).filter((x) => x.endsWith('.js')).sort()) {
    let src = boGhiChu(doc('server/routes/' + f));
    if (f === 'wallets.js') src = src.replace(ghiVi, '').replace(doiSoat, '');
    // Không phân biệt hoa thường; bắt cả UPDATE OR …, INSERT OR … INTO, REPLACE INTO, tên bảng trong ngoặc (soát vòng 1).
    const GHI_VI = /\b(?:UPDATE(?:\s+OR\s+\w+)?|INSERT(?:\s+OR\s+\w+)?\s+INTO|REPLACE\s+INTO)\s+["`'\[]?pos_wallets\b[^`'"]{0,60}/gi;
    for (const m of src.matchAll(GHI_VI)) sai.push(`${f}: ${m[0].replace(/\s+/g, ' ')}`);
  }
  chac('ví: mọi lệnh ghi pos_wallets trong server/routes/ nằm trong ghiVi hoặc reconcileWallet', !!ghiVi && sai.length === 0,
    (ghiVi ? '' : 'không thấy async function ghiVi( trong wallets.js · ') + sai.join(' · '));
  chac('ví: ghiVi đọc số dư bằng tx.queryOne và cộng tương đối (balance = balance + ?), không SET balance = ?',
    /tx\.queryOne\(\s*['`"]SELECT balance FROM pos_wallets/.test(ghiVi) && /balance\s*=\s*balance\s*\+\s*\?/.test(ghiVi)
      && !/SET\s+balance\s*=\s*\?/.test(ghiVi), 'số dư trước/sau lấy ngoài giao dịch hoặc ghi tuyệt đối → mất khoản khi bấm chồng');
  chac('ví: đối soát (reconcileWallet) đọc tổng sổ và ghi trong CÙNG một giao dịch',
    /trongGiaoDich\(async \(tx\) =>/.test(doiSoat) && /async function trongGiaoDich[^}]*beginTransaction\(\)/.test(vi)
      && /tx\.queryOne\([^;]*SUM\(amount\)/.test(doiSoat) && /tx\.run\(\s*`UPDATE pos_wallets SET balance = \?/.test(doiSoat),
    'bán đơn xen giữa lúc đọc tổng sổ và lúc ghi → mất khoản trừ');
}

// E14 — TU-CHAY-6 A2 (GOI-2 Phát hiện: packages.js:194 GET nắn Q3 ghi ngoài giao dịch, catch 500 thay 409). Phép TĨNH, không chạy route.
// (a) route GET có lệnh ghi (thân có `run(` và UPDATE / INSERT INTO / REPLACE INTO / DELETE FROM) → MỘT cảnh báo gộp — mở màn là ghi sổ;
//     miễn khi `// GET-ghi: <lý do>` đứng trên dòng từ khoá, dòng `run(` của lệnh đó, hoặc dòng ngay trên `run(`.
// (b) route ghi mà thân không gọi `loiGhi(` (wallets.js:97 — kho bận → 409 KHO_BAN thay 500) → BÁNH CÓC cảnh báo: ngưỡng chỉ được giảm.
// Thân route = từ `router.<m>(` đầu dòng tới dòng đóng `});` hoặc `);` ở cột 0 (orders.js:1357 đóng bằng `},\n);`), chặn ở `router.`
// kế tiếp — hàm phụ đứng giữa hai route (wallets.js:60–119 ghiVi…) KHÔNG thuộc route trước.
// Chú thích bỏ nhưng GIỮ xuống dòng (boGhiChu gộp dòng → số dòng trôi). Bài thử: cong_cu/thu_TOCDO1.js mục R cắt đúng hai hàm dưới.
// GIỚI HẠN (soát TU-CHAY-6): chỉ thấy lệnh ghi NẰM TRONG thân route; ghi qua hàm phụ (vd taoKhach của utils/khachMoi.js — KHACH-APP-1
// đã bỏ đường GET customers-v2.js ghi pos_customers qua bộ đệm SX) không bắt — đúng chữ phiếu A2.
const NGUONG_ROUTE_GHI_KHONG_LOIGHI = 47;   // bánh cóc: hạ 50 → 49 → 47 (KHACH-APP-1: route tạo / ghi khách + PUT / DELETE /registrations qua loiGhi, đếm 54 → 47 — 07.11)
function xetBanhCoc(n, nguong) { // 'canh' = mọc thêm · 'ha' = đã dọn, hạ ngưỡng · 'dung' = đúng ngưỡng
  return n > nguong ? 'canh' : n < nguong ? 'ha' : 'dung';
}
function quetRouteGhi(docFile, tenFile) { // → { getGhi: ['file:dòng'], khongLoiGhi: ['file:dòng METHOD'] }
  const GHI = /\b(?:UPDATE(?:\s+OR\s+\w+)?|INSERT(?:\s+OR\s+\w+)?\s+INTO|REPLACE\s+INTO|DELETE\s+FROM)\b/i;
  const MIEN = /\/\/\s*GET-ghi:\s*\S/;
  const getGhi = [], khongLoiGhi = [];
  for (const f of tenFile) {
    const tho = String(docFile(f)).split('\n');
    const sach = tho.join('\n').replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:])\/\/[^\n]*/g, '$1 ').split('\n');
    const moc = [];
    sach.forEach((d, i) => { const m = /^router\.(get|post|put|patch|delete)\(/.exec(d); if (m) moc.push({ i, m: m[1] }); });
    moc.forEach((r, k) => {
      let cuoi = k + 1 < moc.length ? moc[k + 1].i : sach.length;
      for (let i = r.i + 1; i < cuoi; i++) if (/^\}?\);\s*$/.test(sach[i])) { cuoi = i + 1; break; }
      const tim = (re) => { for (let i = r.i; i < cuoi; i++) if (re.test(sach[i])) return i; return -1; };
      const iGhi = tim(GHI);
      if (iGhi < 0 || tim(/\brun\(/) < 0) return;
      let iRun = iGhi;
      while (iRun > r.i && !/\brun\(/.test(sach[iRun])) iRun--; // dòng run( của lệnh nhiều dòng, hoặc chính dòng từ khoá
      if (r.m === 'get' && ![iGhi, iRun, iRun - 1].some((i) => i >= r.i && MIEN.test(tho[i]))) getGhi.push(`${f}:${iGhi + 1}`);
      if (tim(/\bloiGhi\(/) < 0) khongLoiGhi.push(`${f}:${r.i + 1} ${r.m.toUpperCase()}`);
    });
  }
  return { getGhi, khongLoiGhi };
}
{
  const ten = fs.readdirSync(path.join(GOC, 'server', 'routes')).filter((x) => x.endsWith('.js')).sort();
  const { getGhi, khongLoiGhi } = quetRouteGhi((f) => doc('server/routes/' + f), ten);
  if (getGhi.length) canhBao(`route GET có lệnh ghi (${getGhi.length})`, getGhi.join(', ') + ' — đổi method, hoặc ghi `// GET-ghi: <lý do>` ngay trên lệnh');
  else pass('route GET không có lệnh ghi (hoặc đã ghi lý do `// GET-ghi:`)');
  const n = khongLoiGhi.length, xet = xetBanhCoc(n, NGUONG_ROUTE_GHI_KHONG_LOIGHI);
  if (xet === 'canh') canhBao(`route ghi không qua loiGhi ≤ ${NGUONG_ROUTE_GHI_KHONG_LOIGHI}`, `đếm được ${n} — MỌC THÊM (kho bận trả 500 thay 409 KHO_BAN): ${khongLoiGhi.join(', ')}`);
  else if (xet === 'ha') pass(`route ghi không qua loiGhi = ${n}`, `đã dọn bớt ${NGUONG_ROUTE_GHI_KHONG_LOIGHI - n} chỗ → HẠ NGUONG_ROUTE_GHI_KHONG_LOIGHI xuống ${n} trong file này`);
  else pass(`route ghi không qua loiGhi = ${n}`, 'đúng ngưỡng, chưa dọn thêm');
}

// E15 — TU-CHAY-7 A3 (đề xuất BAN-HANG-1): chú thích trỏ số dòng cứng — dạng "(" + ":N)" hoặc ":N–M" — trôi sau mỗi patch (K1: chú thích
// là khẳng định). Bánh cóc theo DÒNG: mọc → CẢNH BÁO liệt kê, giảm → nhắc hạ; không FAIL. Vùng: server/**, client/src/**, cong_cu/thu_*.js,
// tu_chay/*.js. Chú thích = phần sau // hoặc /*, hoặc dòng mở bằng *. Bài thử: cong_cu/thu_TOCDO1.js mục D cắt từ hằng tới hết khối gọi.
const NGUONG_DONG_CUNG = 5;   // 4 → 5 TẠM (chủ quán duyệt 18.10, TU-CHAY-8 Q7b): MA-GIAM-1 / LUOI-4 thêm 5 chú thích; việc sau xoá chúng rồi HẠ lại 4
function quetDongCung(docFile, tenFile) { // → ['file:dòng']
  const VUNG = /^(server\/.+\.js|client\/src\/.+\.jsx?|cong_cu\/thu_[^/]+\.js|tu_chay\/[^/]+\.js)$/;
  const SO = /\(:\d+\)|:\d+[–-]\d+/;
  const ra = [];
  for (const f of tenFile.filter((x) => VUNG.test(x))) {
    String(docFile(f)).split('\n').forEach((d, i) => {
      const m = /\/[/*](.*)$|^\s*\*(.*)$/.exec(d);
      if (m && SO.test(m[1] ?? m[2])) ra.push(`${f}:${i + 1}`);
    });
  }
  return ra;
}
{
  const ds = quetDongCung(doc, [...liet('server', ['.js']), ...liet('client/src', ['.js', '.jsx']), ...liet('cong_cu', ['.js']), ...liet('tu_chay', ['.js'])]);
  if (ds.length > NGUONG_DONG_CUNG) {
    canhBao(`chú thích trỏ số dòng cứng ≤ ${NGUONG_DONG_CUNG}`, `đếm được ${ds.length} — MỌC THÊM (ghi tên hàm / mẫu grep thay số dòng): ${ds.join(', ')}`);
  } else if (ds.length < NGUONG_DONG_CUNG) {
    pass(`chú thích trỏ số dòng cứng = ${ds.length}`, `đã dọn bớt ${NGUONG_DONG_CUNG - ds.length} chỗ → HẠ NGUONG_DONG_CUNG xuống ${ds.length} trong file này`);
  } else pass(`chú thích trỏ số dòng cứng = ${ds.length}`, 'đúng ngưỡng, chưa dọn thêm');
}

// KHO-THE-1 (soát vòng 1–2, K7): chú thích dán vào CUỐI dòng có sẵn đã NUỐT mã hai lần — `kieu: …,   // C3: … han_ngay: sp?.han_ngay …` làm mất
// han_ngay / me_ra của món làm sẵn (âm thầm xoá hạn + mẻ khi lưu). Dấu hiệu: phần chú thích cuối dòng chứa `khoá: ` VÀ dạng mã JS (?. ?? await String( Number( =>).
// Chỉ quét server/ và client/src/ (chuỗi trong bài thử hay chứa mẫu này). Ca đỏ: chính hai dòng lỗi thật — phép tự kiểm phải bắt cả hai.
function quetChuThichNuotMa(docFile, tenFile) { // → ['file:dòng']
  const VUNG = /^(server\/.+\.js|client\/src\/.+\.jsx?)$/;
  const nuot = (d) => {
    const j = d.indexOf('//');
    if (j < 0 || /^\s*(\/\/|\*|\/\*)/.test(d) || /https?:$/.test(d.slice(0, j))) return false;
    const c = d.slice(j);
    return /\b[a-z_]{2,}: /.test(c) && /\?\.|\?\?|\bawait |\bString\(|\bNumber\(|=> /.test(c);
  };
  const ra = [];
  for (const f of tenFile.filter((x) => VUNG.test(x))) String(docFile(f)).split('\n').forEach((d, i) => { if (nuot(d)) ra.push(`${f}:${i + 1}`); });
  return ra;
}
{
  const LOI_THAT = { 'client/src/a.js': "    kieu: sp ? sp.kieu ?? 'chua_dinh_luong' : 'pha_tai_cho',   // KHO-THE-1 C3: món mới mặc định Pha khi có đơn han_ngay: sp?.han_ngay == null ? '' : String(sp.han_ngay),",
    'server/b.js': "    don_vi_chon: dv.don_vi_chon || [], co_du_lieu: await daDung(csdl, id),   // CÙNG vị từ máy chủ chặn đổi đơn vị anh: (await anhNguyenLieu.phienBan(csdl)).get(id) ?? null }," };
  const tu = quetChuThichNuotMa((f) => LOI_THAT[f] || '', Object.keys(LOI_THAT));
  const ds = quetChuThichNuotMa(doc, [...liet('server', ['.js']), ...liet('client/src', ['.js', '.jsx'])]);
  chac('chú thích cuối dòng KHÔNG nuốt mã (phép tự kiểm bắt cả 2 lỗi thật KHO-THE-1)', tu.length === 2 && ds.length === 0,
    tu.length !== 2 ? `phép dò hỏng: chỉ bắt ${tu.length}/2 ca đỏ` : `chú thích cuối dòng chứa mã ở: ${ds.join(', ')} — đưa chú thích lên dòng riêng`);
}
// QUAN-TT-1 (soát vòng 4): cùng khuôn ở BÀI THỬ — chú thích chèn giữa chuỗi `&&` của một ca nuốt mất phép `.test(` sau nó: phép chết mà bài vẫn
// xanh (thu_TBXEP1 G17 mất phép nút × của viên). Quét cong_cu/*.js: dòng có mã rồi ` // ` mà phần sau còn `.test(` → đỏ.
function quetChuThichNuotPhep(docFile, tenFile) { // → ['file:dòng']
  const ra = [];
  for (const f of tenFile) String(docFile(f)).split('\n').forEach((d, i) => {
    const j = d.search(/\s\/\/\s/);
    if (j > 0 && /\S/.test(d.slice(0, j)) && /\.test\(/.test(d.slice(j))) ra.push(`${f}:${i + 1}`);
  });
  return ra;
}
{
  const MAU = { 'cong_cu/do.js': "    && /onClick=\\{moChuong\\}/.test(tb)   // QUAN-TT-1: viên đi qua moTheHoi (hỏi khi còn chưa lưu) && /onClick=\\{\\(\\) => boThe\\(the\\.id\\)\\}>×/.test(tb)",
    'cong_cu/xanh.js': "  k('C5 …', /a/.test(st));   // chú thích sau dấu đóng — không nuốt gì\n  k('A3c', la(r, 200) && x === 'https://maps.app.goo.gl/AbCd', mt(r));\n    // ghi chú dòng riêng" };
  const tu = quetChuThichNuotPhep((f) => MAU[f] || '', Object.keys(MAU));
  const ds = quetChuThichNuotPhep(doc, liet('cong_cu', ['.js']));
  chac('bài thử cong_cu: chú thích cuối dòng KHÔNG nuốt phép .test( (phép tự kiểm bắt đúng dòng lỗi thật QUAN-TT-1 vòng 3, tha 3 dòng sạch)',
    tu.length === 1 && tu[0] === 'cong_cu/do.js:1' && ds.length === 0,
    tu.length !== 1 || tu[0] !== 'cong_cu/do.js:1' ? `phép dò hỏng: bắt ${JSON.stringify(tu)}` : `phép bị chú thích nuốt ở: ${ds.join(', ')} — đưa chú thích lên dòng riêng`);
}

// E10 — POS-P21-v1: đối soát ví (/:phone/reconcile, /reconcile-all) chỉ cộng các loại dòng làm đổi số dư ví.
// Hai route này chưa có nút trên màn hình — chỉ gọi thẳng API với quyền adjust_balance.
// pay-debt ghi 'debt_payment' số DƯƠNG (tiền mặt/chuyển khoản trả nợ); SUM mọi
// dòng thì ví được cộng khống đúng số nợ đã trả. Danh sách TRẮNG, chủ quán duyệt
// 25.09.2026 — loại mới mặc định KHÔNG tính. Bài chạy thật: node cong_cu/thu_P21.js
{
  const src = boGhiChu(doc('server/routes/wallets.js'));
  const m = src.match(/const LOAI_TINH_VAO_VI\s*=\s*\[([^\]]*)\]/);
  const ds = m ? [...m[1].matchAll(/'(\w+)'/g)].map((x) => x[1]).sort().join(',') : '';
  chac('ví: danh sách trắng LOAI_TINH_VAO_VI đúng 11 loại đã duyệt (VI-QUA-1 thêm qua_chao_mung, qua_het_han; QUA-TANG-1 thêm gift_card; XOA-TK-1 Q1 01.12 thêm xoa_tai_khoan; LAM-TRON-1 X10 16.12 thêm tien_le, tien_thua), không có debt_payment',
    ds === 'adjust,compensation,gift_card,purchase,qua_chao_mung,qua_het_han,refund,tien_le,tien_thua,topup,xoa_tai_khoan',
    'danh sách đang là: ' + (ds || '(không có)'));
  const a = src.indexOf('async function reconcileWallet');
  const than = a < 0 ? '' : src.slice(a, src.indexOf('\n}', a));
  const b = src.indexOf("router.post('/reconcile-all'");
  const tatCa = b < 0 ? '' : src.slice(b, src.indexOf('router.', b + 20));
  chac('ví: đối soát (1 khách + toàn bộ) chỉ đọc dòng thuộc danh sách trắng',
    /SUM\(amount\)[^`]*\$\{DK_LOAI_VI\}/.test(than) && /DISTINCT customer_phone[^`]*\$\{DK_LOAI_VI\}/.test(tatCa),
    'gọi API đối soát ví (/:phone/reconcile, /reconcile-all) sẽ cộng tiền thu nợ vào ví khách');
}

// ═══════════════════════════════════════════════════════════════════════════
nhom('T · TỰ CHẠY — người gác (TU-CHAY-1)');

// T1 — bài phá thử người gác CHẠY THẬT: ~400 ca đúng mã luật, đột biến từng
// luật, tiến trình thật (stdin treo, nhật ký), cài đặt trên kho tạm + pre-push.
chayBaiThat('tu_chay/thu_nguoi_gac.js');
// T1b — TU-CHAY-2: xem_thu.sh, cai_thu_vien.sh, mẫu phiếu, skill (kho tạm + remote bare, npm giả)
chayBaiThat('tu_chay/thu_cong_cu.js');
// T1c — TU-CHAY-3: cổng PR cong.js (kho tạm, đột biến A6–A14) + file workflow cong_github.yml (B1–B6)
// TOC-DO-1: thu_cong.js (67 s chạy riêng, 150–325 s khi máy bận) chỉ kiểm bộ khung cổng. Chạy khi --day-du, khi đổi tu_chay/ .claude/
// .github/ so với gốc chung với origin/main (đã commit · vùng chờ · cây làm việc · file mới), hoặc khi không xác định được (an toàn).
// Bài thử: cong_cu/thu_TOCDO1.js cắt đúng khối này (từ function lyDoChayThuCong( tới dòng "bỏ qua thu_cong.js") chạy trên kho git tạm
// (mục T), với đầu ra giả của các phần (mục P, TU-CHAY-8).
function lyDoChayThuCong() {
  if (DAY_DU) return '--day-du';
  const KHUNG = ['tu_chay', '.claude', '.github'];
  const g = (...a) => spawnSync('git', ['--no-optional-locks', ...a], { cwd: GOC, encoding: 'utf8', timeout: 30000 });
  const mb = g('merge-base', 'HEAD', 'origin/main');
  if (mb.status !== 0) return 'không xác định được gốc chung với origin/main';
  const da = g('diff', '--name-only', mb.stdout.trim(), 'HEAD', '--', ...KHUNG);     // đã commit trên nhánh
  const dang = g('status', '--porcelain', '--untracked-files=all', '--', ...KHUNG); // vùng chờ + cây làm việc + file mới (đè cấu hình)
  if (da.status !== 0 || dang.status !== 0) return 'git hỏng';
  const f = (da.stdout + dang.stdout).trim().split('\n')[0];
  return f ? 'đổi ' + f : null;
}
// TU-CHAY-8 A1 (Q3): thu_cong.js gọi không đối số = điều phối n phần `--phan i/n` chạy CÙNG LÚC. Bộ kiểm không tin dòng tổng của điều
// phối — tự đếm dòng "thu_cong phần i/n: a/T đơn vị" của từng phần: đủ phần 1..n, cùng n, cùng T, Σa = T (mỗi đơn vị chạy đúng một lần).
// Q6 bánh cóc: T (tổng đơn vị = lời gọi ca() + khối riêng + bài nhỏ) chỉ được HẠ khi chủ quán duyệt; thêm ca thì NÂNG ngưỡng.
const NGUONG_THU_CONG_DON_VI = 149;   // CONG-IN-LOI-1: 149 (+1 ca) · TU-CHAY-8: 126 đơn vị (17.10) · TU-CHAY-10: 142 đơn vị = 391 phép (3 phần, chat đếm 02.11, sổ v53) · KHUNG-GIO-2: 148 (+5 ca, +1 khối quá trần)
function kiemPhanThuCong(ra) { // → null | lý do thiếu phép
  const ph = [...String(ra || '').replace(/\x1b\[[0-9;]*m/g, '').matchAll(/^thu_cong phần (\d+)\/(\d+): (\d+)\/(\d+) đơn vị · \d+ phép/gm)]
    .map((m) => m.slice(1, 5).map(Number));
  if (!ph.length) return 'không thấy dòng "thu_cong phần i/n: a/T đơn vị" nào';
  const [, n, , T] = ph[0];
  if (ph.some((p) => p[1] !== n || p[3] !== T)) return 'các phần lệch n / T: ' + ph.map((p) => `${p[0]}/${p[1]} T=${p[3]}`).join(', ');
  const so = ph.map((p) => p[0]).sort((x, y) => x - y).join();
  if (so !== Array.from({ length: n }, (_, i) => i + 1).join()) return `phần đã chạy ${so}, cần 1..${n}`;
  const tong = ph.reduce((s, p) => s + p[2], 0);
  if (tong !== T) return `Σ đơn vị các phần ${tong} ≠ ${T}`;
  if (T < NGUONG_THU_CONG_DON_VI) return `${T} đơn vị < NGUONG_THU_CONG_DON_VI ${NGUONG_THU_CONG_DON_VI} — bớt ca phải có chủ quán duyệt`;
  if (T > NGUONG_THU_CONG_DON_VI) dong.push(`  – thu_cong.js: ${T} đơn vị → NÂNG NGUONG_THU_CONG_DON_VI lên ${T} trong file này`);
  return null;
}
const lyDoThuCong = lyDoChayThuCong();
if (lyDoThuCong) {
  dong.push(`  – chạy thu_cong.js: ${lyDoThuCong}`);
  const thieu = kiemPhanThuCong(chayBaiThat('tu_chay/thu_cong.js', undefined, 120000, true));
  chac('thu_cong.js đủ phép: đủ mọi phần, Σ đơn vị = T ≥ NGUONG_THU_CONG_DON_VI', !thieu, 'thu_cong.js thiếu phép: ' + thieu);
} else dong.push('  – bỏ qua thu_cong.js — không đổi tu_chay/.claude/.github');
// KHUNG-GIO-2: cổng A13 (tu_chay/cong.js) chỉ chạy `node kiem_tra_truoc_khi_giao.js --day-du`, bỏ chạy trùng `npm test` — đúng khi --day-du
// chỉ THÊM phép. Các dòng code nhắc tên cờ, chuỗi cờ hay argv phải ĐÚNG danh sách trắng, cả số lần; thêm dòng (vd `if (!cờ)` gọi thêm
// một bài, đọc thẳng argv, thêm một khối `if (cờ) {`) → ĐỎ, xét lại cổng. Soi TỪNG DÒNG thô, không qua boGhiChu (soát vòng 2: chuỗi
// `server/*.js` làm boGhiChu nuốt cả vùng chú thích giả ~550 dòng). Giới hạn: dòng bắt đầu bằng `//`, `/*`, `*` coi là chú thích; `else`
// đứng riêng dòng sau `if (cờ) {` và lách cố ý (ghép chữ, `const { argv } = process`) không thấy.
{
  const co = 'DAY' + '_DU', cd = '--day' + '-du', ar = 'process' + '.argv';   // tách chữ: chính khối này không tự khớp
  const DUOC = [`const ${co} = ${ar}.includes('${cd}');`, `if (${co}) {`, `if (${co}) {`, `if (${co}) return '${cd}';`,
    `(${co} ? '  [đầy đủ]' : '  [nhanh]'));`, `if (!${co}) console.log('  (chạy ${cd} để kiểm thêm: dist có khớp src không, giả lập quầy)');`].sort();
  const dongCo = (src) => src.split('\n').map((d) => d.trim()).filter((d) => !/^(\/\/|\/\*|\*)/.test(d))
    .map((d) => d.replace(/\s+\/\/\s.*$/, '')).filter((d) => [co, cd, ar].some((x) => d.includes(x))).sort();
  const lech = (src) => JSON.stringify(dongCo(src)) !== JSON.stringify(DUOC);
  const src = fs.readFileSync(__filename, 'utf8');
  chac('bản đầy đủ chỉ THÊM phép (cổng A13 bỏ chạy trùng npm test): dòng nhắc cờ / argv ĐÚNG danh sách trắng, cả số lần', !lech(src),
    'thấy: ' + dongCo(src).join(' | '));
  // tự đột biến theo VẾ (soát vòng 3): mỗi dòng chèn chỉ chứa ĐÚNG một vế (tên cờ / chuỗi cờ / argv), thêm một ca đếm số lần → đều phải lệch
  const lot = [`if (!${co}) ${'chay' + 'BaiThat'}('x');`, `const x = '${cd}';`, `if (${ar}.length > 2) return;`, `if (${co}) {`]
    .filter((d) => !lech(src + '\n' + d + '\n'));
  chac('khoá bản đầy đủ: mỗi vế (tên cờ, chuỗi cờ, argv) và số lần đều bắt được dòng chèn (tự đột biến)', !lot.length, 'lọt: ' + lot.join(' | '));
}

// T2 — bản đã cài .claude/tu_chay/ phải khớp TỪNG BYTE với nguồn tu_chay/
// (trừ cai_dat.*, trình cài không chép sang). Lệch = hook đang chạy mã khác
// mã đã thử → CẢNH BÁO, chủ quán chạy lại bash tu_chay/cai_dat.sh.
// Giữ CẢNH BÁO, không nâng FAIL (chủ quán chốt 1b, HOC-2b): máy sửa tu_chay/ trên nhánh thì bản cài chắc chắn lệch tới khi
// chủ quán chạy cai_dat.sh; cổng A8 đã chặn cứng ở PR — FAIL ở đây là chặn commit của chính việc đang sửa tu_chay/.
{
  const daCai = path.join(GOC, '.claude', 'tu_chay');
  if (!fs.existsSync(daCai)) {
    pass('.claude/tu_chay/ chưa cài — bỏ qua so byte với tu_chay/');
  } else {
    // HOC-1: chỉ so FILE, bỏ thư mục con — cùng khuôn cai_dat.js (chỉ chép file) và cổng A8
    const tep = (d) => fs.readdirSync(d).filter((f) => { try { return fs.statSync(path.join(d, f)).isFile(); } catch { return true; } });
    // statSync như cai_dat.js:97: symlink tới file = file; symlink treo vẫn tính (báo lệch/thừa), không làm sập bộ kiểm
    const nguon = tep(path.join(GOC, 'tu_chay')).filter((f) => !/^cai_dat\./.test(f)).sort();
    const coSan = tep(daCai).sort();
    const lech = nguon.filter((f) => {
      try { return Buffer.compare(fs.readFileSync(path.join(GOC, 'tu_chay', f)), fs.readFileSync(path.join(daCai, f))) !== 0; } catch { return true; }
    });
    const thua = coSan.filter((f) => !nguon.includes(f));
    if (lech.length || thua.length) {
      canhBao('.claude/tu_chay/ khớp từng byte với tu_chay/',
        `lệch: ${lech.join(', ') || '-'} · thừa: ${thua.join(', ') || '-'} — chủ quán chạy lại: bash tu_chay/cai_dat.sh`);
    } else {
      pass(`.claude/tu_chay/ khớp từng byte với tu_chay/ (${nguon.length} file)`);
    }
  }
}
// T3 — TU-CHAY-2: skill đã cài .claude/skills/lam-viec/SKILL.md khớp từng byte nguồn tu_chay/skill_lam_viec.md
// Giữ CẢNH BÁO — cùng lý do T2 (chốt 1b).
{
  const daCai = path.join(GOC, '.claude', 'skills', 'lam-viec', 'SKILL.md');
  if (!fs.existsSync(daCai)) {
    pass('.claude/skills/lam-viec/SKILL.md chưa cài — bỏ qua so byte');
  } else if (Buffer.compare(fs.readFileSync(daCai), fs.readFileSync(path.join(GOC, 'tu_chay', 'skill_lam_viec.md'))) !== 0) {
    canhBao('.claude/skills/lam-viec/SKILL.md khớp từng byte với tu_chay/skill_lam_viec.md',
      'lệch — chủ quán chạy lại: bash tu_chay/cai_dat.sh');
  } else {
    pass('.claude/skills/lam-viec/SKILL.md khớp từng byte với tu_chay/skill_lam_viec.md');
  }
}

// T4 — TU-CHAY-3: bản cài trong ban_cai của tu_chay/cau_hinh.json (/ra-soat, cổng GitHub; skill đã có T3) khớp
// từng byte nguồn trong tu_chay/ (lệch → CẢNH BÁO, như T3). Giữ CẢNH BÁO — cùng lý do T2 (chốt 1b).
for (const [nguon, dich] of JSON.parse(doc('tu_chay/cau_hinh.json')).ban_cai.filter(([n]) => n !== 'skill_lam_viec.md')) {
  const daCai = path.join(GOC, dich);
  if (!fs.existsSync(daCai)) {
    canhBao(`${dich} khớp từng byte với tu_chay/${nguon}`, 'chưa cài — chủ quán chạy: bash tu_chay/cai_dat.sh');
  } else if (Buffer.compare(fs.readFileSync(daCai), fs.readFileSync(path.join(GOC, 'tu_chay', nguon))) !== 0) {
    canhBao(`${dich} khớp từng byte với tu_chay/${nguon}`, 'lệch — chủ quán chạy lại: bash tu_chay/cai_dat.sh');
  } else {
    pass(`${dich} khớp từng byte với tu_chay/${nguon}`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
nhom('F · VỆ SINH REPO');

// F1 — .gitignore phải chặn attached_assets/ (checklist F3).
chac('.gitignore có attached_assets/',
  /^attached_assets\/?\s*$/m.test(doc('.gitignore')),
  'file thả vào chat agent sẽ lọt vào commit');

// F1b — dist PHẢI nằm trong git. Ai đó thêm nó vào .gitignore thì Render serve
// bản cũ vĩnh viễn mà không có thông báo nào (ràng buộc H5 + P1).
{
  const gi = doc('.gitignore');
  chac('.gitignore KHÔNG chặn client/dist',
    !/^\s*(client\/)?dist\/?\s*$/m.test(gi),
    'dist bị bỏ khỏi git → Render sẽ serve bản cũ mãi mãi');
}

// F2 — file .js lạc ở gốc repo. Giữ CẢNH BÁO (chủ quán chốt 1b, HOC-2b): người gác chặn tạo .js ở gốc trong phiên việc;
// file lạc cũ không làm hỏng quầy.
//
// Bản đầu cắm cứng ['fix.js','test-xlsx.js'] — vừa phải sửa tay mỗi lần có file
// mới, vừa gộp nhầm hai thứ khác hẳn nhau: fix.js là rác thật (ALTER TABLE trên
// một file sqlite local KHÔNG TỒN TẠI — POS chạy Turso), còn test-xlsx.js là
// công cụ kiểm có ích, chỉ nằm sai chỗ.
//
// Quy tắc tổng quát, tự bảo trì: gốc repo chỉ nên có script kiểm này. Công cụ
// dùng lại được thì cho vào cong_cu/; dùng một lần xong thì xoá.
{
  const cho = ['kiem_tra_truoc_khi_giao.js'];
  let lac = [];
  try {
    lac = fs.readdirSync(GOC)
      .filter((f) => f.endsWith('.js') && !cho.includes(f));
  } catch {}
  if (lac.length) {
    canhBao('File .js lạc ở gốc repo', lac.join(', ') +
      ' — dùng một lần thì xoá, dùng lại được thì chuyển vào cong_cu/');
  } else {
    pass('Gốc repo sạch, không có .js lạc');
  }
}

// F3 — npm test phải trỏ vào thứ CÓ THẬT.
{
  let sc = '';
  try { sc = JSON.parse(doc('package.json')).scripts.test || ''; } catch {}
  // Mọi file được nhắc tới trong script đều phải CÓ THẬT. Script không nhắc
  // file nào (ví dụ "node --test") thì không kết luận được — cho qua kèm ghi chú,
  // thay vì FAIL oan như bản đầu.
  const nhac = [...sc.matchAll(/(\S+\.(?:sh|js|mjs|cjs))/g)].map((x) => x[1]);
  const thieu = nhac.filter((f) => !co(f));
  if (!sc.trim()) {
    fail('npm test có định nghĩa', 'chưa có script test nào');
  } else if (!nhac.length) {
    canhBao('npm test không trỏ tới file nào', `script: "${sc}" — tự kiểm bằng tay`);
  } else {
    chac('npm test trỏ vào file có thật', thieu.length === 0,
      `script: "${sc}" → thiếu ${thieu.join(', ')}`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════════
chayBaiThat('cong_cu/thu_DOISOAT1.js');   // DOI-SOAT-1: màn Đối soát (bất biến trên dữ liệu thật, chỉ đọc)
chayBaiThat('cong_cu/thu_DOISOATXULY1.js');   // DOISOAT-XULY-1: nút Đã xử lý / Mở lại dòng tiền về (chủ quán + PIN, chỉ ghi nhận), tách điểm trừ, P25 không đẻ ví 0đ
chayBaiThat('cong_cu/thu_KHO1.js');   // KHO-1: bảng kho, nâng cấp dữ liệu đánh số, nhập SX, đường /api/pos/kho
chayBaiThat('cong_cu/thu_KHO2a.js');   // KHO-2a: pha chế, phiếu xuất có duyệt, thành phẩm vào kho, tồn, danh sách phiếu
chayBaiThat('cong_cu/thu_KHO2b.js');   // KHO-2b: đặt hàng có hạn mức, nhận hàng người khác duyệt, xử lý phát sinh, tồn
chayBaiThat('cong_cu/thu_KHO2c.js');   // KHO-2c: sửa phiếu khi lô đã dùng bớt (còn = mới − đã dùng), lô đã dùng không huỷ
chayBaiThat('cong_cu/thu_KHO3a.js');   // KHO-3a: menu từ POS, bán trừ kho POS cùng giao dịch, giữ hàng, lưới an toàn, gỡ SX
chayBaiThat('cong_cu/thu_KHOGON1.js');   // KHO-GON-1: việc hôm nay, kiểm kê tối đếm mù / bàn giao sáng (phiếu KK), chỉnh tồn tay, diễn biến
chayBaiThat('cong_cu/thu_KHOGON2.js');   // KHO-GON-2: pha chế theo kho (tối đa, chặn thiếu, món nồi, trừ lô gói), ảnh hoá đơn phiếu nhận, thẻ nguyên liệu, nhận cộng ngay
chayBaiThat('cong_cu/thu_NHOMMON1.js');   // NHOM-MON-1: nhóm món dùng chung (chat bàn 41 gắn khi ghép — máy NHOM-MON-1 chưa gắn)
chayBaiThat('cong_cu/thu_TOPPING1.js');   // TOPPING-1: topping theo món, bán riêng, tiền / kho / sự cố / hoá đơn / tem / App KH
chayBaiThat('cong_cu/thu_TOPPING2.js');   // TOPPING-2: số phần tối đa mỗi topping theo Cài đặt (mặc định 10, trần 20), PUT, menu quầy + App, đơn
chayBaiThat('cong_cu/thu_KHOMON1.js');   // KHO-MON-1: nhóm Topping cố định khoá ở máy chủ, topping ⇔ nhóm, lưu món một lần (quyền từng phần), % lệch theo nhóm món, bỏ Nhập từ SX, Kho hai tầng
chayBaiThat('cong_cu/thu_KHSP1.js');   // KH-SP-1: thông tin ngắn của món (bước 005, cửa ghi, /api/kh/menu)
chayBaiThat('cong_cu/thu_ANHMON1.js');   // ANH-MON-1: ảnh nhỏ cho món (bước 037, tải / xoá / đọc ảnh, menu có anh, ô ảnh quầy, hợp đồng v21)
chayBaiThat('cong_cu/thu_ANHMON2.js');   // ANH-MON-2: ảnh món 1000 × 1000 ≤ 200 KB (không phóng, tự hạ chất lượng) + co_pin ở GET /api/kh/toi (hợp đồng v24)
chayBaiThat('cong_cu/thu_ANHTAI1.js');   // ANH-TAI-1: nút "Tải ảnh về" ở màn sửa món — chỉ khi có ảnh, byte y nguyên, tên không dấu + đuôi theo loại thật, khoá khi đang tải, lỗi báo rõ
chayBaiThat('cong_cu/thu_ANHXEM1.js');   // ANH-XEM-1: mọi ảnh ở màn quản lý — bấm ảnh nhỏ = xem to (components/XemAnh), Tải ảnh về đúng byte (utils/anh.js), ô ảnh thẻ: Đổi ảnh là nút riêng
chayBaiThat('cong_cu/thu_KHQUAY2.js');   // KH-QUAY-2: ô mã App cho số mới, hoá đơn khách chỉ còn khổ nhiệt
chayBaiThat('cong_cu/thu_KHOIN1.js');   // KHO-IN-1: cài đặt in phiếu kho (80mm / A5 / A4, số bản), ô khổ hoá đơn mặc định ghi đúng khoá
chayBaiThat('cong_cu/thu_MANKHACH1.js');   // MANKHACH-1: màn khách — ghép máy, khoá riêng, QR + món lúc thu, nội dung rảnh, cài đặt, thu hồi
chayBaiThat('cong_cu/thu_MANKHACHMENU1.js');   // MAN-KHACH-MENU-1: trang Thực đơn màn khách — tên nhóm (không mã), ảnh, bỏ topping, ẩn món hết hàng, 8 món / trang
chayBaiThat('cong_cu/thu_MANKHACH2a.js');   // MANKHACH-2a: màn khách lúc rảnh — danh sách phát ảnh (tải lên) / video YouTube (tắt tiếng), xen kẽ với trang cũ, chỉ chủ quán tải / xoá ảnh
chayBaiThat('cong_cu/thu_MANKHACH2b.js');   // MANKHACH-2b: màn khách lúc thu — tiền mặt theo số máy chủ làm tròn, trả lại, tiền thừa (không mã), tài khoản chỉ "mời nhập PIN", Cảm ơn
chayBaiThat('cong_cu/thu_MANKHACH2c.js');   // MANKHACH-2c: khách gõ PIN trên màn khách — máy chủ giữ một lần (≤ 60 s, đúng quầy / lượt / người), quầy lấy rồi gửi kèm phiên như cũ
chayBaiThat('cong_cu/thu_MANKHACH3.js');   // MANKHACH-3: màn khách demo bản 4 — giỏ từ món đầu, chào tên + hạng, điểm chính xác, gợi ý ăn kèm, cảm ơn QR khách lẻ, Cài đặt 5 mục
chayBaiThat('cong_cu/thu_AOMANKHACH1.js');   // AO-MANKHACH-1: đổi áo ở App → màn khách cùng áo, cùng ngày; áo hỏng thì màn khách như ngày thường
chayBaiThat('cong_cu/thu_KHSDT1.js');   // KH-SDT-1: công cụ dọn dữ liệu thử (chỉ chủ quán, một giao dịch, giữ ví ≠ 0 / phiên / đơn hôm nay)
chayBaiThat('cong_cu/thu_KHTOMTAT1.js');   // KH-TOMTAT-1: tóm tắt cho App KH
chayBaiThat('cong_cu/thu_GIAMCHO1.js');   // GIAM-CHO-1: đơn App chưa trả (và huỷ trước khi trả) có `giam` = số đã giảm của báo giá — món + topping + phí giao khách trả − tong; mã Ahamove / voucher ship không tính; thiếu số → null
chayBaiThat('cong_cu/thu_KHACHAPP1.js');   // KHACH-APP-1: khách MỘT nguồn pos_customers, một hàm tạo khách, bước chép 020 / 022, màn Đăng ký sửa / xoá
chayBaiThat('cong_cu/thu_QUAYUI1.js');   // QUAY-UI-1: màn Bán hàng / Lịch sử đơn theo bản mẫu đã chốt
chayBaiThat('cong_cu/thu_VOUCHER2.js');   // VOUCHER-2: mẫu voucher, nhiều voucher một đơn + mã chung, voucher ship, không áp lên thẻ / gói / nạp, trả voucher khi huỷ
chayBaiThat('cong_cu/thu_DANGNHAP2.js');   // DANG-NHAP-2: đăng nhập POS giới hạn 5 lần sai / 15 phút theo cặp (tên + IP), 20 lần theo IP, câu báo chung
chayBaiThat('cong_cu/thu_BAOMATPOS2.js');   // BAO-MAT-POS-2: chỉ gieo admin khi pos_users rỗng, khởi động không in mật khẩu mặc định, tham số SQL kiểu lạ → THAM_SO_SQL_SAI thay vì sập
chayBaiThat('cong_cu/thu_BAOMATPOS3.js');   // BAO-MAT-POS-3: vai trò quản trị chỉ chủ quán trao / đặt lại / tắt / xoá, không tự đặt lại mật khẩu mình qua đường quản trị, 8 chỗ lỗi 500 không lộ, màn ẩn nút
chayBaiThat('cong_cu/thu_BAOMATPOS1.js');   // BAO-MAT-POS-1: đổi mật khẩu / PIN chủ quán 5 lần sai / 15 phút theo tài khoản, chỉ chủ quán chạm tài khoản chủ quán, số phiên nhân viên, sao lưu không mang băm mật khẩu
chayBaiThat('cong_cu/thu_GIAODIEN2.js');   // GIAO-DIEN-2: Quản lý 6 nhóm + tìm nhanh, nút mở thẳng đúng màn, gỡ chữ / trang SX, Khách hàng gọn, Hạng thành viên, chữ Thực thu
chayBaiThat('cong_cu/thu_GIAODIEN3.js');   // GIAO-DIEN-3: màn vừa khít mọi thiết bị — .main-content min-width 0, iPhone không tự phóng chữ, hàng tab Kho xuống dòng ở máy tính
chayBaiThat('cong_cu/thu_GIAODIEN4b.js');   // GIAO-DIEN-4b: Kho theo mẫu (chip đỏ, thẻ giấy, biến màu), vai trò tiếng Việt một bảng, hàng nhóm món một dòng vuốt ngang ở điện thoại, hết emoji ở màn hay dùng
chayBaiThat('cong_cu/thu_MATKHAU1.js');   // MATKHAU-1: App đăng nhập mật khẩu (băm, cùng lời sai, 5 / SĐT · 20 / IP), phiên hết khi đổi / quầy xoá, đổi PIN cần PIN cũ hoặc vừa xác minh mã, token 90 ngày
chayBaiThat('cong_cu/thu_DONGY1.js');   // DONG-Y-1: sổ đồng ý Chính sách riêng tư chỉ-thêm, dong_y_chinh_sach ở xac-minh, /toi dong_y_phien_ban, POST /toi/dong-y, sao lưu chặn khôi phục
chayBaiThat('cong_cu/thu_DONGY2.js');   // DONG-Y-2: bắt buộc đồng ý Chính sách (Cài đặt dong_y_bat_buoc, 0 = tắt): khách mới đăng ký + 5 cửa App (đơn, nhận điểm, nhận mã bill, đổi quà, nhập gift card) → 403 CHUA_DONG_Y, MỘT câu; khách cũ xem / đăng nhập, quầy không chặn
chayBaiThat('cong_cu/thu_GIAODIEN4.js');   // GIAO-DIEN-4: đỏ · vàng · kem sơn mài + bill giấy, icon thay emoji, khẩu hiệu thanh bên, hình ly vẽ khi chưa ảnh, khối in giữ nguyên
chayBaiThat('cong_cu/thu_KHODONVI1.js');   // KHO-DON-VI-1: chọn đơn vị khi gõ số kho (g / kg · ml / lít · gói…) + quy cách đóng gói — máy chủ tự đổi, giá giữ đ / đơn vị lưu
chayBaiThat('cong_cu/thu_GONMENU1.js');   // GON-MENU-1: Quản lý còn 5 khối; Nhóm & giá bán + In phiếu kho về Kho › Thiết lập; lối cũ chuyển; xoá nhóm rỗng / Topping cố định; xếp nhóm theo bán chạy 30 ngày
chayBaiThat('cong_cu/thu_AMTHANH1.js');   // AM-THANH-1: tiếng báo ở quầy (tải lên ≤ 100 KB · 12 tiếng · kiểm byte đầu, gán cho việc, xoá thì về Ding, chuông cũ giữ khoá, màn Âm thanh, tiếng tiền CK về)
chayBaiThat('cong_cu/thu_AMTHANHSUA1.js');   // AM-THANH-SUA-1: tải tiếng lên báo đúng lỗi — nặng quá (KB + mp3/m4a) ≠ dài quá; mỗi câu một chỗ
chayBaiThat('cong_cu/thu_GONMENU2.js');   // GON-MENU-2: nhóm món chỉ ở Món & công thức; Quản lý 4 khối, ô tìm không trỏ sang Kho; /settings trần → /quan-ly; Kho hai tầng (Thiết lập ⇄ Việc hằng ngày)
chayBaiThat('cong_cu/thu_GIAODIEN5.js');   // GIAO-DIEN-5: nút ← chung (NutLui) ở màn con; thanh dưới điện thoại có nút tròn Bán hàng ở giữa; hàng trên Bán hàng; menu Thêm; bỏ dải trống phía dưới Bán hàng
chayBaiThat('cong_cu/thu_DTDINH1.js');   // DT-DINH-1: iPhone — dải cố định nền đặc phủ vùng giờ / pin (z-index 40: trên nội dung trong trang, dưới mọi lớp phủ toàn màn; ẩn ở màn khách), luật padding body còn
chayBaiThat('cong_cu/thu_DTLUI1.js');   // DT-LUI-1: điện thoại — màn không nằm trên thanh dưới (Kho · Quản lý · Đơn App · Trạm in · Báo cáo mở ở /reports) có nút ← quay lại; mọi ô nhập ≥ 16 px (iPhone không tự phóng to), không khoá phóng tay
chayBaiThat('cong_cu/thu_HAOHUT1.js');   // HAO-HUT-1: kiểm kê tối — lệch trong % hao hụt cho phép (của lượng đã dùng) không báo, vượt mới báo; bảng Hao hụt quy ra tiền (giá lúc kiểm)
chayBaiThat('cong_cu/thu_KHOTHE1.js');   // KHO-THE-1: thẻ nguyên liệu — thêm + nhập một giao dịch, giá theo đơn vị → đ/kg ở máy chủ, số lô theo nguyên liệu, đơn vị / nhà cung cấp thêm một lần, trạng thái món = vị từ quầy, ảnh nguyên liệu
chayBaiThat('cong_cu/thu_WALLET2.js');   // WALLET-2: GET /api/kh/toi khach.the_vi = công tắc bật VÀ chứng chỉ dùng được (cùng hàm theViDungDuoc với /the-vi), không tốn lượt, hợp đồng v44
chayBaiThat('cong_cu/thu_WALLET1.js');   // WALLET-1: GET /api/kh/the-vi trả .pkpass đã ký (chứng chỉ GIẢ) — manifest SHA-1, chữ ký PKCS#7, QR = khach.qr, không SĐT / điểm / số dư, công tắc, 503, 429
chayBaiThat('cong_cu/thu_KHOSUALOAT1.js');   // KHO-SUA-LOAT-1: một đường sửa nguyên liệu / nhà cung cấp (lý do + so giá trị cũ + một giao dịch + nhật ký), quyền kho ở "Ai được làm gì", chỉ chủ quán lưu phân quyền, lô 0 đ không kéo giá về 0, ảnh nguyên liệu tự hạ chất lượng
chayBaiThat('cong_cu/thu_KHOSUALOAT2.js');   // KHO-SUA-LOAT-2: "Đang có" sửa hàng loạt (chỉnh tồn nhiều dòng CÙNG giao dịch với ô thông tin, quyền chỉnh tay, 409 tồn đổi kèm id, chống bấm đôi), chọn tất cả dòng đang hiện, bấm "Tên" A→Z / Z→A
chayBaiThat('cong_cu/thu_P17.js');   // P17: hàng đợi in + khoá trạm (chủ quán, chỉ giữ băm) + tạm dừng đơn App + in lại bất kỳ + thanh đỏ / vàng ở mọi màn
chayBaiThat('tram_in/thu_tram.js');   // P17: trạm in Windows — byte ESC/POS / TSPL, trạng thái máy, chỉ gọi ra ngoài, trọn vòng với trình duyệt thật (không có → CHƯA KIỂM)
chayBaiThat('cong_cu/thu_DANHGIA1.js');   // DANH-GIA-1: mời đánh giá Google (mặc định TẮT) — link Google, công tắc cần link, mời sau N giờ, 90 ngày / đã mở link không mời lại, thẻ tới "đã đánh giá", nhật ký chỉ chủ quán
chayBaiThat('cong_cu/thu_TRAMKHOA1.js');   // TRAM-KHOA-1: khay.ps1 đọc khoá chịu CRLF + bộ cài đọc lại + lý do vào trang_thai.json (dò chuỗi PowerShell có đột biến; tram_in.js chạy thật)
chayBaiThat('cong_cu/thu_TRAMINTEM1.js');   // TRAM-IN-TEM-1: khổ tem cài được (mặc định 50 × 30, khe 2) — đọc / kiểm giới hạn, TSPL SIZE · GAP, hết số cứng 40 × 30 khắp client/src · tram_in · server
chayBaiThat('cong_cu/thu_LOGOTAI1.js');   // LOGO-TAI-1: thu nhỏ logo ở máy (400 px · 40 KB), tải có hạn 20 giây qua api.js, không bao giờ im lặng, máy chủ trần 60 KB + không đọc lại cả dòng
chayBaiThat('cong_cu/thu_LOGOCHO1.js');   // LOGO-CHO-1: getLogo có hạn chờ 8 giây + huỷ yêu cầu, lỗi / treo → logo trong cache hoặc "", bốn màn gọi getLogo không treo
chayBaiThat('cong_cu/thu_TRAM2MAY1.js');   // TRAM-2MAY-1: 2 máy — phiếu pha chế ra máy BILL (một hàm mayCuaTo), không chặn cả lệnh in; 3 máy giữ nguyên
chayBaiThat('cong_cu/thu_TRAMMAC1.js');   // TRAM-MAC-1: trạm tự tìm lại máy in theo MAC khi IP đổi (ARP, dải mạng của máy, trần dò) + POS nhận IP mới chỉ khi khoá trạm · IP nội bộ · MAC trùng
chayBaiThat('cong_cu/thu_QUYENRA1.js');   // QUYEN-RA-1: danh sách quyền MỘT nguồn (danhSachQuyen.js) — khoá máy chủ / màn ⊆ danh sách, ô không chết, bước 069 chép quyền, nút khớp cổng máy chủ
chayBaiThat('cong_cu/thu_PHACHEGON1.js');   // PHA-CHE-GON-1: Kho › Pha chế theo việc cần làm, công thức & cách pha nhân theo số phần, Sổ cách pha
chayBaiThat('cong_cu/thu_HUONGDANPHA1.js');   // HUONG-DAN-PHA-1: cách pha của món (cột 064, ghi + nhật ký, GET xem nhanh, nút ở quầy · Đơn App · Pha chế, không ra khách / bill)
chayBaiThat('cong_cu/thu_DONGOP1.js');   // DON-GOP-1: 📦 Đơn = đơn quầy + đơn App + đơn giao một danh sách (GET /orders gắn nguồn / bước / giao ≤ 2 truy vấn, lọc, tổng, nút Nhận, /don-app chuyển hướng, không nút thu)
chayBaiThat('cong_cu/thu_KHODONVI2.js');   // KHO-DON-VI-2: khối lượng hiện g / thể tích hiện ml (bước 065, đường thêm, khôi phục sao lưu) + ô số thông minh ("1,5kg", "1.500", rời ô hiện "10.000 g", Xem lại & lưu theo đơn vị hiện)
chayBaiThat('cong_cu/thu_KHOTOPPINGHIEN1.js');   // KHO-TOPPING-HIEN-1: màn sửa món — khối Topping hiện sẵn, "Bán riêng trong nhóm Topping", nhắc nhập giá, nhắc tắt Đang bán
chayBaiThat('cong_cu/thu_LAMMOI1.js');   // LAM-MOI-1: màn Bán hàng + dải "Bán không kiểm kho" tự làm mới khi quay lại tab / theo nhịp 60 giây (một hook), không giật màn, lỗi ngầm không báo
chayBaiThat('cong_cu/thu_BANTHU1.js');   // BAN-THU-1: công tắc tạm "Bán không kiểm kho" (chỉ chủ quán, 0/1) — menu sáng, bán được, kho không trừ; tắt y như cũ; dải vàng
chayBaiThat('cong_cu/thu_ANHTHE1.js');   // ANH-THE-1: ảnh gói nạp / mệnh giá gift / hạng / nhóm (bước 071, chủ quán ghi, đọc công khai, danh sách có anh, ô ảnh + thẻ Bán hàng)
chayBaiThat('cong_cu/thu_NHUCAU1.js');   // NHU-CAU-1: nhu cầu món là dữ liệu (068, chỉ chủ quán ghi + nhật ký, ảnh 23 KB, /api/kh/menu nhu_cau_ds + moi, màn danh sách + bảng tick)
chayBaiThat('cong_cu/thu_NHANMON1.js');   // NHAN-MON-1: nhãn món là dữ liệu (085, Cài đặt danh sách + ẩn / xoá, tích ở màn món, chip quầy, /api/kh/menu nhan[] { ma, ten, mau, mau_chu })
chayBaiThat('cong_cu/thu_TRAMGON1.js');   // TRAM-GON-1: Trạm in "Đã xong gần đây" một đơn một dòng (gom theo đơn, 5 đơn + Xem tất cả, máy chủ trả theo 30 đơn) + nút Học lại khổ tem (lệnh thử hoc_kho, chỉ trạm báo ho_tro, TSPL GAPDETECT); màn thật Chromium ngoài dòng tổng
chayBaiThat('cong_cu/thu_GIAODIEN6.js');   // GIAO-DIEN-6: tab Quản lý → Cài đặt (vai trò "Quản lý" giữ), nút "Thông tin quán & giờ mở cửa", nút ↔ tiêu đề trang, bảng nhu cầu đứng yên tiêu đề khi kéo cả trang (Chromium)
chayBaiThat('cong_cu/thu_ANHO2.js');   // ANH-O-2: ảnh 5 nhóm đặc biệt Menu App (O_CO_DINH 8 mã, /api/kh/menu o_co_dinh 8 khoá), ô ảnh ở Nhãn món + ô số ngày Mới, hai nút Nhãn món / Nhu cầu món ở Cài đặt, hợp đồng v58, dist
chayBaiThat('cong_cu/thu_NHUCAUBANG1.js');   // NHU-CAU-BANG-1: bảng Gắn nhu cầu — lọc nhóm, 4 kiểu xếp, chỉ món chưa gắn, số món mỗi cột, tô hàng–cột, thay đổi chưa lưu còn khi lọc; Chromium đo đầu cột / cột tên dính, 390 px
chayBaiThat('cong_cu/thu_TRAMHOC2.js');   // TRAM-HOC-2: học khổ tem nhiều cách (danh sách trắng gapdetect_so · gapdetect · autodetect ở trạm / máy chủ / màn, mặc định MỘT hằng số máy chủ, trạm cũ không nhận cách) + dòng gập "Thử cách khác"; Chromium ngoài dòng tổng
chayBaiThat('cong_cu/thu_THONGBAOPOS1.js');   // THONG-BAO-POS-1: tin báo về điện thoại nhân viên — máy chỉ của mình, Cần duyệt đúng người duyệt, đơn App mới, một sự kiện một tin, móc quét trước mọi route /api, sw.js push / chạm tin (vm)
chayBaiThat('cong_cu/thu_KHOIN2.js');   // KHO-IN-2: tờ in phiếu kho mới (đầu phiếu, bảng cột, ô ký có tên, mỗi liên một tờ, chữ in đen, lô phiếu xuất), giá CHỈ phiếu nhận — số máy chủ, nhân viên bị gỡ
chayBaiThat('cong_cu/thu_INTHU1.js');   // IN-THU-1: nút In thử từng loại tờ (lệnh order 0 / nguon thu — không đơn, không tiền, không số HD; tối đa 1 lệnh chờ / loại, hạn 300 s; thử xếp sau lệnh thật) + In thử A5 / A4 phiếu kho; vẽ thật bằng Chromium
chayBaiThat('cong_cu/thu_THONGTINMON1.js');   // THONG-TIN-MON-1: giới thiệu dài + link YouTube (073, PUT /thong-tin, GET /:id/thong-tin, /api/kh/menu v42), khối Kho, trang Giá bán gỡ form
chayBaiThat('cong_cu/thu_QUANTT1.js');   // QUAN-TT-1: hộp Thông tin quán (6 ô, email / link Google Maps / trần, tích web → /api/kh/quan v45, tích hoá đơn = cờ ẩn bill, chữ riêng bill), hộp hỏi chưa lưu
chayBaiThat('cong_cu/thu_NHANRO1.js');   // NHAN-RO-1: chữ trên màn nói rõ mục đích — "Mô tả hiển thị trên web" + gợi ý từng ô, bảng chữ rà soát Kho / Cài đặt, không đụng màn bản mẫu đã chốt
chayBaiThat('cong_cu/thu_HUYLIEN1.js');   // HUY-LIEN-1: hộp Huỷ đơn (HopHuyDon thật) — gõ lý do khi chưa chọn ô nào tự chọn "Khác", nút sáng ngay; đã chọn ô khác thì chỉ ghi thêm; khoảng trắng không tính; xoá chữ giữ "Khác", nút mờ; một vị từ cho nút + gửi
// KHO-2a (bài học, K3): vị từ async trong every / some / filter / find của bài thử LUÔN đúng (Promise là truthy) — ca xanh oan. Bản đầu
// thu_KHO2a.js (715a7e7) có `['so_lan_in', 'ma_gui'].every(async (c) => …)` ở ca E6.
const MAU_VI_TU_ASYNC = /\.(every|some|filter|find|findIndex)\(\s*async\b/;
const viTuAsync = fs.readdirSync(path.join(GOC, 'cong_cu')).filter((f) => /^thu_.*\.js$/.test(f) && MAU_VI_TU_ASYNC.test(doc('cong_cu/' + f)));
chac('bài thử cong_cu/thu_*.js không dùng vị từ async trong every / some / filter / find (luôn đúng — K3)', !viTuAsync.length, viTuAsync.join(', '));
nhom('K · KHO THỬ — Replit KHÔNG được chạm dữ liệu thật (POS-KHOTHU-v2)');

// K1 — chỉ ketNoiKho.js được đọc 2 biến kết nối. Kiểm MẪU NGUY HIỂM VẮNG MẶT
// ở MỌI file (E13) — bắt được cả biến trung gian lẫn cách viết khác, vì mọi
// đường nối vào kho thật đều phải đi qua việc đọc biến môi trường.
{
  const cam = [
    /process\.env\.(TURSO_DATABASE_URL|SX_API_URL)\b/,
    /process\.env\[\s*['"`](TURSO_DATABASE_URL|SX_API_URL)['"`]\s*\]/,
    /\{[^}]*\b(TURSO_DATABASE_URL|SX_API_URL)\b[^}]*\}\s*=\s*process\.env/,
  ];
  const cho = path.join('server', 'ketNoiKho.js');
  const vi = [];
  for (const f of [...liet('server', ['.js']), ...liet('cong_cu', ['.js'])]) {
    if (f === cho) continue;
    const src = boGhiChu(doc(f));
    if (cam.some((re) => re.test(src))) vi.push(f);
  }
  chac('chỉ server/ketNoiKho.js đọc biến kết nối kho thật',
    vi.length === 0, 'tự đọc biến kết nối: ' + vi.join(', '));
}

// K2 — CHẠY THẬT ketNoiKho.js qua 4 ca môi trường. Kiểm HÀNH VI, không kiểm
// câu chữ: bản vá có vô số cách viết, hành vi đúng chỉ có một (E12, E13).
{
  const p = path.join(GOC, 'server', 'ketNoiKho.js');
  if (!co('server/ketNoiKho.js')) {
    fail('server/ketNoiKho.js tồn tại', 'thiếu file');
  } else {
    const BIEN = ['REPL_ID', 'REPL_SLUG', 'REPLIT', 'TURSO_DATABASE_URL',
                  'TURSO_AUTH_TOKEN', 'SX_API_URL', 'SX_API_URL_THU'];
    const giu = {};
    for (const k of BIEN) giu[k] = process.env[k];
    const dat = (o) => { for (const k of BIEN) delete process.env[k]; Object.assign(process.env, o); };
    const nap = () => { delete require.cache[require.resolve(p)]; return require(p); };
    const sai = [];
    try {
      // KHO-3a: POS ngắt hẳn SX — ketNoiKho KHÔNG còn đưa địa chỉ SX ra (đặt đủ biến SX vẫn không có đường nào tới SX).
      const coSX = (m) => typeof m.diaChiSX === 'function' || Object.keys(m).some((x) => /sx/i.test(x));
      // Ca 1 — Replit, có ĐỦ biến production → PHẢI dùng file, không có SX
      dat({ REPL_ID: 'x', TURSO_DATABASE_URL: 'libsql://that', TURSO_AUTH_TOKEN: 't', SX_API_URL: 'https://that' });
      let m = nap(); let c = m.cauHinhTurso();
      if (!c.laMayThu || !String(c.cauHinh.url).startsWith('file:')) sai.push('ca 1: Replit không dùng file');
      if (c.cauHinh.authToken) sai.push('ca 1: Replit vẫn mang authToken');
      if (coSX(m)) sai.push('ca 1: ketNoiKho vẫn đưa địa chỉ SX ra');
      // Ca 2 — Replit + SX_API_URL_THU → vẫn không có SX
      dat({ REPL_SLUG: 'x', SX_API_URL: 'https://that', SX_API_URL_THU: 'https://thu' });
      m = nap();
      if (coSX(m)) sai.push('ca 2: ketNoiKho vẫn đưa địa chỉ SX thử ra');
      // Ca 3 — không phải Replit → Turso, không có SX
      dat({ TURSO_DATABASE_URL: 'libsql://that', TURSO_AUTH_TOKEN: 't', SX_API_URL: 'https://that' });
      m = nap(); c = m.cauHinhTurso();
      if (c.laMayThu || c.cauHinh.url !== 'libsql://that' || c.cauHinh.authToken !== 't') sai.push('ca 3: production không dùng Turso');
      if (coSX(m)) sai.push('ca 3: production vẫn có SX');
      // Ca 4 — không phải Replit, thiếu URL → PHẢI từ chối (B5)
      dat({});
      m = nap(); let nem = false;
      try { m.cauHinhTurso(); } catch { nem = true; }
      if (!nem) sai.push('ca 4: thiếu URL mà không từ chối');
    } catch (e) {
      sai.push('lỗi khi chạy: ' + e.message);
    } finally {
      for (const k of BIEN) {
        if (giu[k] === undefined) delete process.env[k]; else process.env[k] = giu[k];
      }
      delete require.cache[require.resolve(p)];
    }
    chac('ketNoiKho.js chạy đúng cả 4 ca môi trường', sai.length === 0, sai.join(' · '));
  }
}

// K4 — KHO-3a: POS ngắt hẳn SX. Kiểm MẪU NGUY HIỂM VẮNG MẶT (E13) ở mọi file server/ (bỏ chú thích): không còn lời gọi trừ / hoàn / kiểm
// kho SX, không còn đọc danh sách món SX, không còn hỏi "SX có cấu hình không". Bán trừ kho POS: server/kho/banHang.js (bài thu_KHO3a.js).
{
  const mauSX = /\b(outStockFIFO|inStockReturn|checkStock|isSxConfigured|diaChiSX)\b|products-with-stock|\/api\/pos\/stock\/(out|in|return)/;
  const conSX = liet('server', ['.js']).filter((f) => mauSX.test(boGhiChu(doc(f))));
  chac('server/ không còn lời gọi kho / món SX (KHO-3a — bán trừ kho POS)', conSX.length === 0, 'còn: ' + conSX.join(', '));
}

// K3 — kho thử không được lọt vào git
chac('.gitignore chặn thư mục data/', /^data\/\s*$/m.test(doc('.gitignore')),
  'thêm dòng "data/" vào .gitignore');

// ═══════════════════════════════════════════════════════════════════════════
nhom('S · GIẢ LẬP QUẦY (TU-CHAY-4) — một ngày bán hàng trên máy chủ thật, kho tạm');

// S1 — giả lập chạy với môi trường ĐÃ LỌC SẠCH (chủ quán chốt 02.10.2026): nó không bao giờ cầm khoá
// thật, kể cả trên Replit có Secrets. Chạy tay mà môi trường có khoá thì giả lập tự từ chối (A1).
// S2 — bánh cóc: số kịch bản / bất biến chỉ được TĂNG (trừ lần hạ có chủ quán chốt). Việc sau thêm kịch bản mới, không
// xoá kịch bản cũ.
const MT_SACH = Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(PATH|HOME|TMPDIR|LANG|LC_ALL|SYSTEMROOT)$/.test(k)));
chayBaiThat('cong_cu/tu_thu/thu_tu_thu.js', MT_SACH);   // TU-THU-1: khung bộ tự thử (KHÔNG mở trình duyệt) — gia_lap trao máy main({ thuMuc }), khoá mạng, Ahamove / ngân hàng giả, báo cáo; bộ trình duyệt chạy tay
chayBaiThat('cong_cu/thu_DONHOP1.js', MT_SACH);   // DON-HOP-1: iPhone — hộp nổi nằm TRÊN thanh dưới (.bottom-nav z-index 45: dưới mọi lớp phủ, trên nội dung · dvh) · nút Mở Huỷ đơn ở hộp Xoá hẳn (một vị từ huyDuoc) · dòng Phí giao ở chi tiết đơn (cùng hàm phiGiaoCuaHoaDon với tờ in); phần đo Chromium chạy khi có trình duyệt
chayBaiThat('cong_cu/thu_CHUKHACH1.js');   // CHU-KHACH-1: chữ gửi khách trong Cài đặt — danh mục một nguồn, mặc định = chữ cũ, cửa PUT / xem trước (thẻ · trần · luật CK + đọc ngược webhook), quyền sua_chu_khach, PUT /settings song song chặn
chayBaiThat('cong_cu/thu_INCHU1.js', MT_SACH);   // IN-CHU-1: màn Cài đặt hoá đơn — 7 tiêu đề khối "… — in trên bill" (hết HEADER / FOOTER), đuôi không gãy dòng ở 390 px; Chromium đo khi có trình duyệt
chayBaiThat('cong_cu/thu_HIENTHI1.js', MT_SACH);   // HIEN-THI-1: điện thoại — màn Bán hàng co giãn (khung chính cột flex cao đúng màn, .bh lấy phần còn lại): thanh "Xem giỏ" / khung giỏ / nút cuối nằm trọn trên thanh đáy + nút tròn dù có 0 / 1 / 2 dải phía trên; tấm chọn món chừa vạch Home; phần đo Chromium chạy khi có trình duyệt
chayBaiThat('cong_cu/thu_CANDUYET2.js', MT_SACH);   // CAN-DUYET-2: chỉnh ví · cấp / thu hồi Kim Cương · huỷ gift card qua Cần duyệt (một yêu cầu chờ, duyệt một lần, kiểm lại lúc duyệt, quản lý mật khẩu khi cài ql)
chayBaiThat('cong_cu/thu_LAMTRON1.js', MT_SACH);   // LAM-TRON-1: tiền mặt làm tròn 1.000đ — bảng viết tay, phiên + POST /orders, ví lẻ cùng giao dịch, mã bill trong giao dịch, huỷ / đơn thử, két + khối đối soát, I21
chayBaiThat('cong_cu/thu_KHOIPHUC1.js', MT_SACH);   // KHOIPHUC-1: khôi phục sổ tiền CHỈ vào máy trống (một vị từ đo trong giao dịch) — PIN chủ quán, tất cả hoặc không, kiểm sổ bất biến chặn nhóm ĐỎ, không hồi sinh máy cũ / phiên / khách đã xoá, nhật ký Cài đặt; diễn tập A → B ở --day-du
chayBaiThat('cong_cu/thu_KHOIPHUC1b.js', MT_SACH);   // KHOIPHUC-1b: kiểm sổ của khôi phục chạy MỌI phép ĐỎ của màn Đối soát (MỘT danh sách PHEP_THEM: D1, CK, SO … chặn; cần xem / lệch cũ / KET / SAN không chặn) + mã khách mới đẩy xa sau khôi phục sổ tiền (chủ quán Q3 a)
chayBaiThat('cong_cu/thu_LAMLAI1.js', MT_SACH);   // LAM-LAI-1: làm lại ly — kho như bán (phiếu lam_lai, cỡ + topping), tiền đơn không đổi, in LÀM LẠI (to_so âm), hạn mức nội bộ CHUNG + người duyệt được chọn, trần số ly, huỷ đơn không trả phần làm lại, Đối soát Hao hụt
chayBaiThat('cong_cu/thu_KENH1b.js', MT_SACH);   // KENH-1b: báo cáo từng sàn (ngày / tuần / tháng), sổ "sàn đã chuyển" chỉ thêm + ma_gui, lệch > 1.000đ đỏ, Đối soát tuần; I6 cộng san_tra + I22 trên đơn sàn thật; ô tiền nhận dấu ngàn (soDong / docGiaRieng); tem có số nội bộ; đơn sàn luôn 2 tờ; nhãn Sàn — MT_SACH vì Đối soát nạp bất biến của giả lập
chayBaiThat('cong_cu/thu_HOANTIEN2.js', MT_SACH);   // HOAN-TIEN-2: hoàn tiền mặt / CK / vào tài khoản có duyệt — trần hoàn, người duyệt được chọn, điểm không âm, trả lượt mã theo id, két + Đối soát, doanh thu theo ngày hoàn (Q13 B), App KH hoan_ngoai, bất biến I8 · I19 · I1
chayBaiThat('cong_cu/thu_DONVI1a.js', MT_SACH);   // DONVI-1a: nhiều hộ kinh doanh — hộ 1 = Thông tin quán, thêm hộ / lịch / đổi tay chỉ chủ quán + PIN, khung [Từ, Đến), mọi tiền vào gắn hộ (đơn, phiên lúc tạo, sàn, nạp tay, tiền về muộn vào ví), khoá QR hộ chưa có cổng
chayBaiThat('cong_cu/thu_LICHHO2.js', MT_SACH);   // LICH-HO-2: lịch chuyển hộ theo thứ + ngày cụ thể (ngày thắng thứ, cả ngày hộ mặc định), lịch cũ y như trước từng phút, không theo TZ, đổi tay theo khung của ngày, dọn ngày qua, màn gọn hai hộ
chayBaiThat('cong_cu/thu_DONVI1b.js', MT_SACH);   // DONVI-1b: tới giờ đổi hộ nhưng chờ giỏ dở, hai khay két theo hộ của bill (Σ = cả quán), huỷ / xoá / hoàn / đền / kết thúc gói đơn hộ khác cần quyền + PIN, dòng hộ trên bill theo đơn
chayBaiThat('cong_cu/thu_DONVI1bUI.js', MT_SACH);   // DONVI-1b (màn): tông màu đủ tương phản, dải tên hộ, nhịp giỏ, ô PIN đơn hộ khác, gửi duyệt đích danh, két hai khay, thẻ hộ, bill
chayBaiThat('cong_cu/thu_DONVI1c.js', MT_SACH);   // DONVI-1c: báo cáo / Đơn / Đối soát theo hộ đang bán, Σ hai hộ = cả quán, tab Thuế + Excel, đếm két hai nút
chayBaiThat('cong_cu/thu_DONVI1cUI.js', MT_SACH);   // DONVI-1c (màn): "Số của" / "cả quán", ô chọn hộ, tab Thuế, hai nút đếm két
chayBaiThat('cong_cu/thu_THUEMAU1.js', MT_SACH);   // THUE-MAU-1: doanh thu tính thuế theo ngày × tại chỗ / sàn × món, gói tính khi khách lấy; so từng ngày với Báo cáo
chayBaiThat('cong_cu/thu_SOTHUE1.js', MT_SACH);   // THUE-MAU-1: chốt sổ tháng, điều chỉnh sau chốt (Σ sổ = Σ đơn), mã đối chiếu, loại hình, luật theo năm, đánh dấu nộp
chayBaiThat('cong_cu/thu_SOTHUE1UI.js', MT_SACH);   // THUE-MAU-1 (màn): gõ vào eTax, sổ doanh thu, loại hình; PIN, tìm ngày, in / lưu
chayBaiThat('cong_cu/thu_CONGHO1.js', MT_SACH);   // CONG-HO-1: mỗi hộ một tài khoản Tingee (biến TINGEE_HO<n>_…) — QR theo hộ của phiên, tin nhận hộ bằng khoá ký + số nhận, lẫn hộ không chốt (CẦN XEM), khoá chống trùng theo hộ, coCongQr, dòng Cổng QR từng hộ
chayBaiThat('cong_cu/thu_KHACHTQ1.js', MT_SACH);   // KHACH-TQ-1: tab Khách — cửa danh sách không trả tiền cho người không xem báo cáo, số trên ô = số dòng, tin mang tên từng người, chọn khách rồi mới đọc ví, nhắn Zalo chỉ mở máy đang bấm
chayBaiThat('cong_cu/thu_SAOLUUNHE1.js', MT_SACH);   // SAOLUU-NHE-1: tệp sao lưu nén ghi dần (theo mốc, không OFFSET) = tệp Excel từng ô, ảnh gửi dần không lỡ tấm nào, khôi phục đọc cả hai dạng cùng cổng chặn, trễ 36 giờ báo chủ quán
chayBaiThat('cong_cu/thu_THUVIEN1.js');   // THU-VIEN-1: khoá thư viện không lùi về bản có lỗ hổng đã công bố
chayBaiThat('cong_cu/thu_CUAMO1.js', MT_SACH);   // THU-VIEN-1: gõ mọi cửa không vé — cửa mở phải có tên trong danh sách; tệp khôi phục chặn trước khi nhận
chayBaiThat('cong_cu/thu_BANTHAT1.js', MT_SACH);   // BAN-THAT-1: lúc test quầy làm trên bản sao, kho thật không đổi một dòng
chayBaiThat('cong_cu/thu_BANTHAT2.js', MT_SACH);   // BAN-THAT-2: xoá số liệu thử — đơn, khách được giữ còn nguyên từng dòng, mọi bảng phải được xếp loại
chayBaiThat('cong_cu/thu_TEMLY2.js', MT_SACH);   // TEM-LY-2: tem dán ly — gọi "Chị Lan", số ly cả đơn, dòng cuối tự cài, tem xấu nhất không tràn khổ
chayBaiThat('cong_cu/thu_BAOCAOMON1.js', MT_SACH);   // BAOCAO-MON-1: báo cáo món, khung giờ, người bán khớp tab Hàng ngày; người bán chỉ gửi chủ quán
chayBaiThat('cong_cu/thu_BAOCAOKM1.js', MT_SACH);   // BAOCAO-KM-1: tự sửa khung giờ (chỉ chủ quán), khuyến mãi có hiệu quả không, ba cửa Linh Mai khớp màn
chayBaiThat('cong_cu/thu_BANMOI1.js');   // BAN-MOI-1: trang mở lâu tự lên bản mới lúc an toàn
chayBaiThat('cong_cu/thu_CAIDATGON1.js', MT_SACH);   // CAI-DAT-GON-1: trang Cài đặt 8 nhóm, mỗi mục nói đang đặt thế nào; hộ kinh doanh + Linh Mai là mục kín
chayBaiThat('cong_cu/thu_KHOGON3.js', MT_SACH);   // KHO-GON-3: màn Kho một trang bốn nhóm, mỗi mục một màn, mũi tên lùi đúng một bước; cửa đọc /kho/tom-tat phân vai
chayBaiThat('cong_cu/thu_NHATKYCAIDAT1.js', MT_SACH);   // NHATKY-CAIDAT-1 (đưa vào bộ kiểm ở DONVI-1a): mọi cửa ghi Cài đặt có nhật ký đúng số lần, file cửa tự ghi pos_settings phải có trong bảng cửa, cột bộ chụp có tên — trước đây đỏ (T1j, rồi T1o) mà --day-du vẫn xanh
chayBaiThat('cong_cu/thu_TANGTAY1.js', MT_SACH);   // TANG-TAY-1: tặng điểm / voucher tay — chủ quán PIN · quản lý có quyền mật khẩu · người khác xin chủ quán duyệt; lý do, trần Cài đặt, chống bấm hai lần, một giao dịch, Đối soát Quán tặng, khách thấy Quán tặng, I8
chayBaiThat('cong_cu/thu_KHOPTIEN1.js', MT_SACH);   // KHOP-TIEN-1: trọng tài tiền tính tay (mỗi luật một ca, có phân số lẻ) + khung so / in / thoát / an toàn / bộ sinh theo hạt / rút gọn; tầng nhanh 43 đơn và tầng đầy đủ là lệnh riêng (node cong_cu/khop/chay.js) — chưa vào bộ kiểm (Q1 = B)
chayBaiThat('cong_cu/thu_SUATIEN1.js', MT_SACH);   // SUA-TIEN-1: hạng theo từng ly + làm tròn số giảm (C1), báo cáo ngày Σ cột = doanh thu, két dọn thử = két Đối soát, App don_gia gốc, phiên QR theo giờ tạo, điểm dự kiến trừ quà
chayBaiThat('cong_cu/thu_QUYENTHEM1.js', MT_SACH);   // QUYEN-THEM-1: quyền thêm đích danh (chỉ chủ quán trao / thấy) · PIN duyệt 6 số của quản lý · mỗi chỗ "chỉ chủ quán" mở đúng một mã · mục 7 luôn chỉ chủ quán · luật 9 (thấy mình + cấp dưới) · luật 12 (xin in gift đích danh)
chayBaiThat('cong_cu/thu_QUYENTHEM2.js', MT_SACH);   // QUYEN-THEM-2: phiếu kho chờ duyệt + xin huỷ đơn giao khách chưa tài khoản gửi ĐÍCH DANH một người duyệt (mặc định chủ quán) · người khác 403 · không thấy / không được báo
chayBaiThat('cong_cu/thu_QUYENTHEM2_pin.js', MT_SACH);   // QUYEN-THEM-2 lượt 3: duyệt phiếu kho hỏi PIN (chủ quán PIN chủ quán · quản lý PIN duyệt) ở máy chủ + hai nút Duyệt · thẻ ghi "<Tên> nhờ bạn / <Người> duyệt"
chayBaiThat('cong_cu/thu_NHATKY1.js', MT_SACH);   // NHAT-KY-1: màn Nhật ký hoạt động — chỉ chủ quán (không trao được) · gom 12 sổ có sẵn + sổ mới (sửa khách 9 cửa, đăng nhập) · chỉ đọc · che bí mật · trang 50 dòng có con trỏ · ẩn danh / sao lưu / dọn thử
chayBaiThat('cong_cu/thu_OTPQUAY2.js', MT_SACH);   // OTP-QUAY-2: mã đăng nhập App ở quầy — số đã có tài khoản: nhân viên 403 (dòng chặn), quản lý / chủ quán PIN; trần 30 / người cấp · 5 / SĐT mỗi ngày (Cài đặt chỉ chủ quán), chủ quán không trần; vượt → xin chủ quán, một duyệt = một mã; gửi dồn; báo khách hộp tin + tin đẩy
chayBaiThat('cong_cu/thu_KHOPTIEN2.js', MT_SACH);   // KHOP-TIEN-2a: danh sách trắng — mọi lá câu trả lời ở mọi nơi đọc (W8 khoá danh sách tên) phải xếp (so trọng tài / bỏ có lý do / chờ đợt sau), trường mới chưa xếp = HỎNG; L4; W7 chạy thật 9 đơn (tiến trình con kế thừa MT_SACH) + W10 nhích từng lá đang đọc
chayBaiThat('cong_cu/thu_KHOPTIEN2B.js', MT_SACH);   // KHOP-TIEN-2b: khớp tiền vòng hai — đơn sàn (trọng tài riêng), đơn còn thiếu, số tiền trong mã QR, sáu nơi đọc mới; chạy thật CẢ tầng nhanh 109 đơn PHẢI 0 chỗ hỏng
chayBaiThat('cong_cu/thu_COMBO1a.js', MT_SACH);   // COMBO-1a (đưa vào bộ kiểm ở COMBO-1c): cấu hình combo, chia giá vào từng ô, hạng / điểm / mã / voucher, phiên giữ bản chụp, sổ pos_don_combo
chayBaiThat('cong_cu/thu_COMBO1b.js', MT_SACH);   // COMBO-1b (đưa vào bộ kiểm ở COMBO-1c): khung chọn combo, giỏ, bill / tem gom một dòng, báo cáo, form Chương trình — chạy hàm thật của màn
chayBaiThat('cong_cu/thu_COMBO1c.js', MT_SACH);   // COMBO-1c: combo trên App (/menu combo[], báo giá, đặt đơn, đọc lại, bill) = đơn quầy từng dòng · trọng tài + số tính tay ở mọi nơi · vòng đời, sao lưu, gửi sai
chayBaiThat('cong_cu/thu_COMBO1d.js', MT_SACH);   // COMBO-1d: combo bán trên sàn — công tắc + giá riêng từng sàn, chia giá sàn, sửa giá cả combo, kho, hoá đơn, báo cáo kênh = số tính tay; màn hiện đúng số máy chủ ghi
chayBaiThat('cong_cu/thu_KHTHEMTT2.js', MT_SACH);   // KH-THEM-TT-2: App thấy hoàn một phần vào tài khoản, tiền đền, đã trả thực — số tính tay = App = sổ, đủ loại đơn
chayBaiThat('cong_cu/thu_DOCBAOCAO1.js', MT_SACH);   // DOC-BAO-CAO-1: cửa chỉ đọc /api/chimai (khoá cmk_ băm, 401 / 404 không cửa ghi / 429, nhật ký) · Xuất sang Chi Mai (lô còn hạn, không vào hao hụt) · số bằng Báo cáo · Cài đặt riêng chỉ chủ quán + PIN
chayBaiThat('cong_cu/thu_DOCBAOCAO2.js', MT_SACH);   // DOC-BAO-CAO-2: cửa Chi Mai bản 2 — /pha-che, /goi, phí giao · giảm sàn · tiền gói, tiền thật vào / ra ví để hai hộ bù trừ
chayBaiThat('cong_cu/thu_DOCBAOCAO3.js', MT_SACH);   // DOC-BAO-CAO-3: cửa Chi Mai bản 3 — /tien theo hộ (bằng Đối soát từng đồng, 300+ đơn ngẫu nhiên), /san-ve, /giu-khach, /mon-bo
chayBaiThat('cong_cu/thu_CT1b.js', MT_SACH);   // CT-1b: máy chủ đơn chương trình — phép tính, lượt SĐT, phiên thu, in, huỷ / hoàn / đền, Đối soát (CT-1c đăng ký — trước đó bài có mà bộ kiểm không chạy)
chayBaiThat('cong_cu/thu_CT1c.js', MT_SACH);   // CT-1c: nút chương trình đặc biệt, giỏ hai phần (vị trí dòng = máy chủ thật), thân gửi, voucher, bill 8 dòng Q12, chi tiết đơn, màn khách; phiên chờ chốt theo bản chụp
chayBaiThat('cong_cu/thu_BAOCAOKHOANG1.js', MT_SACH);   // BAOCAO-KHOANG-1: Báo cáo › Hàng ngày theo khoảng — số tính tay, cộng từng ngày = cả khoảng, cách gọi cũ y nguyên
chayBaiThat('viec/TU-THU-1/thu_khoa_mt.js');   // TU-THU-1 (soát vòng 3): bài thử của phép MT_SACH dưới đây chạy kèm — phép đổi thì bài thấy ngay
// TU-THU-1 (soát vòng 1): bài NẠP cong_cu/gia_lap/chay.js chạy với môi trường máy (Replit có Secrets) → A1 của gia_lap TỪ CHỐI, npm test đỏ oan.
// Trên MỖI DÒNG có chữ chayBaiThat — gọi thẳng, mảng của vòng for cùng dòng, … — bài nằm dưới cong_cu/ · tu_chay/ · viec/ (nháy đơn, kép
// hoặc huyền) mà require gia_lap/chay.js hoặc tu_thu/chay.js phải là đối số đầu, đối số hai là MT_SACH — dạng khác là FAIL. GIỚI HẠN: dòng
// không có chữ chayBaiThat — phép tĩnh đọc file, mảng bài xuống dòng — không xét; không theo hàm phụ, không theo nạp lồng quá một tầng.
// Phép KHÔNG đặt trong hàm chạy bài: cong_cu/thu_gia_lap.js [C3] cắt nguyên hàm đó ra chạy; [C3f] đếm mọi chữ "chayBaiThat" + "(" của
// file này là một lời gọi — chú thích / chuỗi ở đây KHÔNG viết liền hai chữ đó. Bài thử: viec/TU-THU-1/thu_khoa_mt.js (cắt hàm giữa hai mốc).
// MT-SACH-KHOA: bat
function thieuMtSach(nguon, goc) {
  // require THẬT: không có dấu nháy nào đứng trước nó trên dòng (chữ require trong chuỗi dữ liệu giả của một bài thử không tính)
  const napGiaLap = (bai) => { try { return /^[^'"`\n]*\brequire\([^\n]*(gia_lap|tu_thu)[^\n]*chay(\.js)?['"]/m.test(fs.readFileSync(path.join(goc, bai), 'utf8')); } catch { return false; } };
  const goi = 'chayBaiThat' + '(';
  return nguon.split('\n').filter((dong) => dong.includes('chayBaiThat')).flatMap((dong) =>
    [...dong.matchAll(/(['"`])((?:cong_cu|tu_chay|viec)\/[^'"`\n]+\.js)\1/g)]
      .filter((m) => napGiaLap(m[2]) && !(dong.slice(m.index - goi.length, m.index) === goi && /^(['"`])[^'"`]+\1,\s*MT_SACH\b/.test(dong.slice(m.index))))
      .map((m) => m[2]));
}
// MT-SACH-KHOA: het
{
  const thieu = thieuMtSach(fs.readFileSync(__filename, 'utf8'), GOC);
  chac('bài nạp gia_lap/chay.js chạy với môi trường sạch MT_SACH', !thieu.length, 'thiếu MT_SACH: ' + thieu.join(', '));
}
const NGUONG_KICH_BAN = 32;   // 18 → 27: LUOI-1 thêm KB19–KB27 (đổi điểm, mã, gói, thẻ, nợ kho SX); 27 → 29: TACH-GL thêm KB28–KB29; 29 → 32: P26c thêm KB30–KB32
const NGUONG_BAT_BIEN = 18;   // 10 → 16: LUOI-1 thêm I12–I17; 16 → 18: P26c thêm I18–I19. (11 → 10 ở HOC-2b: bỏ I10, I10 ⊂ I11 — chủ quán chốt 2a.)
// S4 — đo CHẠY RIÊNG trên máy mây 4 lõi. LUOI-1 (09.10): 27 KB nối tiếp — giả lập 80–85 s, thu_gia_lap 90–94 s (sát ngưỡng).
// TACH-GL (10.10): chia 4 lượt chạy cùng lúc (chay.js cha/con, LUOT trong kich_ban.js) + KB28–29 → giả lập 24,3–24,4 s (3 lần),
// thu_gia_lap 36,9–38,4 s (5 lần; CPU cả tiến trình con 36,5–39,7 s = sàn thời gian trên máy 1 lõi). CHỈ chạy ở --day-du (cổng cong-chay
// chạy --day-du); hạn 120 s, xanh mà quá 80 % (96 s) → CẢNH BÁO (HOC-2b C3). Thêm kịch bản thì đo lại, vượt → hỏi chủ quán, KHÔNG nới.
{
  if (DAY_DU) {
    const ra = chayBaiThat('cong_cu/gia_lap/chay.js', MT_SACH, 120000, true);
    const m = ra.match(/Giả lập: (\d+) kịch bản · (\d+) bất biến/);
    chac(`bánh cóc giả lập: ≥ ${NGUONG_KICH_BAN} kịch bản, ≥ ${NGUONG_BAT_BIEN} bất biến`,
      !!m && +m[1] >= NGUONG_KICH_BAN && +m[2] >= NGUONG_BAT_BIEN, m ? m[0] : 'không thấy dòng tổng của giả lập');
    chayBaiThat('cong_cu/thu_gia_lap.js', MT_SACH, 120000, true);
    // KHOIPHUC-1 (chủ quán nghiệm thu 9): máy A bán thật 4 lượt giả lập → tệp → máy B trống → khôi phục → sổ sạch + từng trang bằng A
    chayBaiThat('cong_cu/thu_KHOIPHUC1_dien_tap.js', MT_SACH);
    // KHOIPHUC-1b (nghiệm thu 1): đơn sàn, hoàn TM / CK + ảnh, mã bill qua App, đơn App, tặng, hệ số, Giờ vàng, đổi cách trả → B = A, Đối soát B = A
    chayBaiThat('cong_cu/thu_KHOIPHUC1b_dien_tap.js', MT_SACH);
    // THU-VIEN-1: hỏi thêm npm có lỗ hổng MỚI công bố không (cần mạng; mất mạng chỉ nhắc, không chặn)
    chayBaiThat('cong_cu/thu_THUVIEN1.js', { ...process.env, HOI_LO_HONG: '1' });
  }
  // S3 — I4/I5 chép danh sách trắng ví (wallets.js không export): hai bản phải đi cùng nhau
  const dsVi = (p) => {
    const x = boGhiChu(doc(p)).match(/const LOAI_TINH_VAO_VI\s*=\s*\[([^\]]*)\]/);
    return x ? [...x[1].matchAll(/'(\w+)'/g)].map((y) => y[1]).sort().join(',') : '';
  };
  const viGl = dsVi('cong_cu/gia_lap/bat_bien.js');
  chac('giả lập: danh sách trắng ví trong bat_bien.js khớp wallets.js', !!viGl && viGl === dsVi('server/routes/wallets.js'),
    `bat_bien.js: ${viGl || '(không có)'} · wallets.js: ${dsVi('server/routes/wallets.js')}`);
}

console.log('');
console.log('╔══════════════════════════════════════════════════════════════╗');
console.log('  KIỂM TRA TRƯỚC KHI GIAO — POS Tứ Quý Đường' +
            (DAY_DU ? '  [đầy đủ]' : '  [nhanh]'));
console.log('╚══════════════════════════════════════════════════════════════╝');
console.log(dong.join('\n'));
console.log('');
console.log(`  ĐẾM (không đoán):  PASS ${PASS}  ·  FAIL ${FAIL}  ·  CẢNH BÁO ${CANH_BAO}`);
console.log(`  Tổng phép kiểm:    ${PASS + FAIL}`);
if (!DAY_DU) console.log('  (chạy --day-du để kiểm thêm: dist có khớp src không, giả lập quầy)');
console.log('');

if (FAIL > 0) {
  console.log('  ✗ CÓ LỖI — sửa xong rồi commit. Đọc CHECKLIST_CODE.md.');
  process.exit(1);
}
console.log('  ✓ Qua hết. Vẫn phải tự đọc mục G trong CHECKLIST_CODE.md —');
console.log('    phần lớn dạng lỗi KHÔNG kiểm tự động được.');
process.exit(0);
