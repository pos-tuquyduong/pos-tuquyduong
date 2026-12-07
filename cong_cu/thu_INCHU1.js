#!/usr/bin/env node
/**
 * THỬ IN-CHU-1 — màn Cài đặt hoá đơn: 7 tiêu đề khối nói rõ "— in trên bill" (bỏ chữ tiếng Anh HEADER / FOOTER).
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho:  node cong_cu/thu_INCHU1.js [--goc <thư mục có client/src>]   (viec/IN-CHU-1/dot_bien.py dùng --goc)
 *  A  (SỐ CA, tất định) nguồn InvoiceSettings.jsx: id → title, chú thích JSX; SectionHeader DỰNG THẬT (esbuild + react-dom/server):
 *     chữ vẽ ra, đuôi " — …" nằm trong phần tử không gãy dòng; client/src/**.js + .jsx (bỏ chú thích) hết chữ HEADER / FOOTER.
 *  D  (ngoài SỐ CA) Chromium thật 390 px trên client/dist ĐÃ BUILD (gia_lap, tiến trình con, môi trường lọc sạch): chữ 7 khối, không tràn,
 *     đuôi một dòng. Không chạy với --goc. Không có Chromium / bị từ chối → "CHƯA KIỂM", không đỏ. Đỏ thì bài thoát 1.
 *  S  (ngoài SỐ CA) file của các commit "IN-CHU-1:" chỉ nằm trong danh sách cho phép (chữ in ra giấy không đổi). Không git → CHƯA KIỂM.
 *  Số ca giống nhau có / không Chromium (cổng A16). KHÔNG đo trên điện thoại thật — chủ quán thử tay.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const LA_CON = process.argv.includes('--do-that');
const TEP = path.join(GOC, 'client', 'src', 'pages', 'InvoiceSettings.jsx');
const DOC = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const DUOI = ' — in trên bill';
const KHOI = [['header', 'Đầu bill'], ['order_info', 'Đơn hàng'], ['customer', 'Khách hàng'], ['products', 'Bảng món'],
  ['totals', 'Thanh toán'], ['signatures', 'Chữ ký'], ['footer', 'Cuối bill']];
const TIEU_DE = KHOI.map(([, t]) => t + DUOI);

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};

// SectionHeader dựng thật: nạp NGUYÊN InvoiceSettings.jsx, chỉ thêm dòng xuất SectionHeader (không chép lại mã)
async function dungSectionHeader() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({
    stdin: { contents: `import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; import { SectionHeader } from ${JSON.stringify(TEP)};
      export const ve = (title) => renderToStaticMarkup(createElement(SectionHeader, { id: 'thu', title, expanded: true, onToggle() {} }));`, resolveDir: GOC, loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    nodePaths: [path.join(GOC, 'client', 'node_modules')], define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
    plugins: [{ name: 'xuat', setup(b) {
      b.onLoad({ filter: /InvoiceSettings\.jsx$/ }, (a) => ({ contents: fs.readFileSync(a.path, 'utf8') + '\nexport { SectionHeader };', loader: 'jsx' }));
    } }],
  });
  const mo = { exports: {} };
  globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };   // vài module đọc localStorage lúc nạp
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports.ve;
}
const chu = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<!-- -->/g, '').replace(/<[^>]+>/g, '');
function cacJsx(thuMuc, ra = []) {
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const p = path.join(thuMuc, e.name);
    if (e.isDirectory()) cacJsx(p, ra); else if (/\.jsx?$/.test(e.name)) ra.push(p);
  }
  return ra;
}

async function main() {
  const src = DOC(TEP);
  console.log('A · nguồn + SectionHeader dựng thật');
  const goi = [...src.matchAll(/<SectionHeader\s+id="([^"]+)"\s+title="([^"]*)"/g)].map((m) => [m[1], m[2]]);
  const theoId = new Map(goi);
  KHOI.forEach(([id, t], i) => k(`A1${'abcdefg'[i]} khối ${id}: tiêu đề "${t}${DUOI}"`, theoId.get(id) === t + DUOI, JSON.stringify(theoId.get(id))));
  k('A2 đúng 7 SectionHeader, id (khoá cài đặt) giữ nguyên thứ tự cũ', JSON.stringify(goi.map(([id]) => id)) === JSON.stringify(KHOI.map(([id]) => id)), JSON.stringify(goi.map(([id]) => id)));
  let ve = null;
  try { ve = await dungSectionHeader(); } catch (e) { console.log('  (dựng SectionHeader hỏng: ' + String(e.message).split('\n')[0].slice(0, 200) + ')'); }
  const html = ve ? TIEU_DE.map((t) => ve(t)) : [];
  k('A3a SectionHeader vẽ ra ĐÚNG chữ của 7 tiêu đề', ve && html.every((h, i) => chu(h) === TIEU_DE[i]), ve ? JSON.stringify(html.map(chu)) : 'không dựng được');
  const khongGay = /<span style="white-space:nowrap">([^<]*)<\/span>/;
  k(`A3b đuôi "${DUOI.trim()}" nằm trong một span white-space:nowrap, "<tên> " đứng trước NGOÀI span — dấu cách là chỗ xuống dòng (không gãy "in trên / bill" hay "Đơn / hàng")`,
    ve && html.every((h, i) => (khongGay.exec(h.replace(/<!-- -->/g, '')) || [])[1] === DUOI.trim() && chu(h.split('<span style="white-space:nowrap">')[0]) === KHOI[i][1] + ' '),
    html[0] || 'không dựng được');
  const tron = ve ? ve('Mẫu thử') : '';
  k('A3c (K5) tiêu đề không có " — " vẽ nguyên chữ, không span đuôi rỗng / "undefined"', ve && chu(tron) === 'Mẫu thử' && !/nowrap/.test(tron), tron);
  const conCu = cacJsx(path.join(GOC, 'client', 'src')).flatMap((p) => {
    const bo = DOC(p).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
    return bo.split('\n').filter((d) => /\b(HEADER|FOOTER)\b/.test(d)).map((d) => `${path.relative(GOC, p)}: ${d.trim()}`);
  });
  k('A4 client/src/**/*.js + *.jsx (bỏ chú thích) không còn chữ HEADER / FOOTER trên màn', conCu.length === 0, conCu.join(' | '));
  const chuThich = [...src.matchAll(/\{\/\*([\s\S]*?)\*\/\}/g)].map((m) => m[1]);
  const cu = chuThich.filter((c) => /^\s*(HEADER|ORDER INFO|CUSTOMER|PRODUCTS|TOTALS|SIGNATURES|FOOTER) Section\s*$/.test(c));
  k('A5a hết 7 chú thích JSX tiếng Anh cũ ("HEADER Section" …)', cu.length === 0, cu.join(' | '));
  const thieu = KHOI.filter(([, t]) => !chuThich.some((c) => c.includes(`Khối ${t}`))).map(([, t]) => t);
  k('A5b mỗi khối có chú thích JSX "Khối <tên mới>"', thieu.length === 0, 'thiếu: ' + thieu.join(', '));
  k('A6 bộ kiểm (kiem_tra_truoc_khi_giao.js) gọi bài này', DOC(path.join(GOC, 'kiem_tra_truoc_khi_giao.js')).includes("chayBaiThat('cong_cu/thu_INCHU1.js'"));

  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`\n${hong ? '✗' : '✓'} ${dat} đạt · ${hong} hỏng`);
  const hongD = iG < 0 ? phanD() : 0;
  const hongS = iG < 0 ? phanS() : 0;
  process.exit(hong || hongD || hongS ? 1 : 0);
}

// ── S · phạm vi theo commit "IN-CHU-1:" (sau khi gộp vẫn đúng: chỉ đọc commit của việc này) ──
function phanS() {
  console.log('\nS · file đổi bởi commit "IN-CHU-1:" (dòng riêng, ngoài SỐ CA)');
  const r = spawnSync('git', ['log', '--format=', '--name-only', '--grep=^IN-CHU-1:'], { cwd: GOC, encoding: 'utf8' });
  const tep = [...new Set(String(r.stdout || '').split('\n').filter(Boolean))];
  if (r.status !== 0 || !tep.length) { console.log(`  CHƯA KIỂM S — không đọc được lịch sử git hoặc chưa có commit IN-CHU-1: (thoát ${r.status})`); return 0; }
  const cho = (p) => p.startsWith('viec/IN-CHU-1/') || p.startsWith('client/dist/') || ['client/src/pages/InvoiceSettings.jsx', 'cong_cu/thu_INCHU1.js', 'kiem_tra_truoc_khi_giao.js'].includes(p);
  const ngoai = tep.filter((p) => !cho(p));
  console.log(`  ${ngoai.length ? '✗' : '✓'} S1 ${tep.length} file, không file nào ngoài danh sách (InvoicePreview / chữ in ra giấy không đổi)${ngoai.length ? '  — ' + ngoai.join(', ') : ''}`);
  return ngoai.length ? 1 : 0;
}

// ── D · Chromium thật 390 px (tiến trình con, môi trường lọc sạch như thu_DONHOP1.js) ──
function phanD() {
  console.log('\nD · Chromium thật 390 px trên client/dist (dòng riêng, ngoài SỐ CA)');
  const env = Object.fromEntries(Object.entries(process.env).filter(([x]) => /^(PATH|HOME|TMPDIR|LANG|LC_ALL|SYSTEMROOT|PLAYWRIGHT_BROWSERS_PATH)$/.test(x)));
  if (!env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync('/opt/pw-browsers')) env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
  const r = spawnSync(process.execPath, [__filename, '--do-that'], { env, encoding: 'utf8', timeout: 90000 });
  const ra = (r.stdout || '') + (r.stderr ? '\n' + r.stderr.split('\n').slice(0, 3).join('\n') : '');
  const dong = ra.split('\n').filter((x) => /^\s*(✓|✗|CHƯA KIỂM)/.test(x));
  dong.forEach((x) => console.log(x));
  const loi = dong.filter((x) => /^\s*✗/.test(x)).length;
  if (r.status === 3 || r.status === 4 || !dong.length || (r.error && !loi)) { console.log(`  CHƯA KIỂM phần D (thoát ${r.status}${r.error ? ' · ' + r.error.code : ''}): ${ra.split('\n').filter(Boolean).slice(-2).join(' · ').slice(0, 220)}`); return 0; }
  if (r.status !== 0 && !loi) { console.log(`  ✗ D sập (thoát ${r.status}): ${ra.slice(-300)}`); return 1; }
  return loi ? 1 : 0;
}

async function doThat() {
  const ghi = (ok, ten, them = '') => process.stdout.write(`  ${ok ? '✓' : '✗'} ${ten}${!ok && them ? '  — ' + them : ''}\n`);
  try {
    const { main: dungMay } = require('./gia_lap/chay.js');   // phép an toàn của gia_lap chạy ngay ở dòng này (biến máy thật → thoát 3)
    const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'in_chu_'));
    process.on('exit', () => fs.rmSync(thuMuc, { recursive: true, force: true }));
    const may = await dungMay({ thuMuc });
    const goc = may.goc.replace(/\/api\/pos$/, '');
    const bcrypt = require(require.resolve('bcryptjs', { paths: [path.join(GOC, 'server')] }));
    const MK = 'in_chu_1357';
    await may.db.run('UPDATE pos_users SET password = ?', [await bcrypt.hash(MK, 4)]);
    const ten = (await may.db.queryOne("SELECT username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).username;
    const { chromium } = require('playwright');
    const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
    const nc = await trinh.newContext({ viewport: { width: 390, height: 780 }, locale: 'vi-VN' });
    await nc.route('**/*', (q) => (/^http:\/\/(127\.0\.0\.1|localhost)/.test(q.request().url()) ? q.continue() : q.abort()));
    const tr = await nc.newPage();
    tr.setDefaultTimeout(15000);
    await tr.goto(goc + '/login');
    await tr.getByPlaceholder('Nhập tên đăng nhập').fill(ten);
    await tr.getByPlaceholder('Nhập mật khẩu').fill(MK);
    await tr.locator('button.login-btn').click();
    await tr.waitForURL((u) => !u.pathname.startsWith('/login'));
    await tr.goto(goc + '/invoice-settings');
    await tr.locator('.section-title').first().waitFor();
    const kq = await tr.evaluate(() => [...document.querySelectorAll('.section-header')].map((h) => {
      const s = h.querySelector('.section-title span'), duoi = s && s.querySelector('span'), nut = h.querySelector('.align-buttons');
      const dong = (rs) => new Set([...rs].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size;   // số DÒNG (mỗi đoạn chữ một ô; cùng dòng = cùng top)
      const ten = document.createRange(); if (s && s.firstChild) ten.selectNodeContents(s.firstChild);
      return { chu: s ? s.textContent : '', tran: h.scrollWidth > h.clientWidth, chamNut: !!nut && s.getBoundingClientRect().right > nut.getBoundingClientRect().left,
        dongDuoi: duoi ? dong(duoi.getClientRects()) : 0, dongTen: s && s.firstChild ? dong(ten.getClientRects()) : 0 };
    }));
    ghi(JSON.stringify(kq.map((x) => x.chu)) === JSON.stringify(TIEU_DE), 'D1 [390px] 7 khối hiện đúng chữ mới (client/dist đã build)', JSON.stringify(kq.map((x) => x.chu)));
    ghi(kq.length === 7 && kq.every((x) => !x.tran && !x.chamNut), 'D2 [390px] không khối nào tràn ngang / chữ đè nút căn lề', JSON.stringify(kq));
    ghi(kq.length === 7 && kq.every((x) => x.dongDuoi === 1), `D3 [390px] đuôi "${DUOI.trim()}" của mọi khối nằm trên MỘT dòng`, JSON.stringify(kq.map((x) => x.dongDuoi)));
    ghi(kq.length === 7 && kq.every((x) => x.dongTen === 1), 'D3b [390px] tên khối ("Đơn hàng", "Chữ ký"…) nằm liền MỘT dòng — không gãy "Đơn / hàng"', JSON.stringify(kq.map((x) => x.dongTen)));
    ghi(await tr.evaluate(() => document.documentElement.scrollWidth <= 390), 'D4 [390px] trang không cuộn ngang');
    await trinh.close();
  } catch (e) {
    if (/Executable doesn't exist|Cannot find module 'playwright'/i.test(String(e.message))) { process.stdout.write('  CHƯA KIỂM — không có Chromium / playwright\n'); process.exit(4); }
    ghi(false, 'D sập', String(e.stack || e).split('\n').slice(0, 2).join(' · '));
    process.exit(1);
  }
  process.exit(0);
}

if (LA_CON) doThat(); else main().catch((e) => { console.error('BÀI THỬ SẬP:', e); process.exit(2); });
