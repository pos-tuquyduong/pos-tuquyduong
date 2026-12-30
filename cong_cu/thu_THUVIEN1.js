#!/usr/bin/env node
/**
 * THỬ THU-VIEN-1 — khoá thư viện không lùi về bản có lỗ hổng đã công bố (npm audit 30.12.2026).
 * Chạy ở GỐC kho: node cong_cu/thu_THUVIEN1.js [--goc <thư mục có package-lock.json + client/>]
 * Phần A chỉ đọc khoá bản (không cần mạng). Phần B chạy khi HOI_LO_HONG=1 (bộ kiểm --day-du, tức cổng PR): hỏi npm xem có lỗ hổng MỚI công bố không.
 * B chỉ ĐỎ khi thư viện CHẠY THẬT có lỗ hổng cao / nghiêm trọng VÀ đã có bản vá không phải bản lớn. Mất mạng / chưa có bản vá → chỉ in dòng nhắc, không chặn oan.
 * Đỏ thì: `npm audit fix` ở gốc (hoặc client/ rồi dựng lại dist), chạy hết bài thử — bản vá cũng đổi hành vi (multer 2.5, CHECKLIST B8).
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC_THU = iG > 0 ? path.resolve(process.argv[iG + 1]) : GOC;
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const doc = (p) => JSON.parse(fs.readFileSync(path.join(GOC_THU, p), 'utf8'));
const so = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
// thấp nhất KHÔNG còn lỗ hổng (bản vá ghi ở thông báo GitHub từng mục)
const MUC = {
  'package-lock.json': { 'proxy-addr': '2.0.8', 'body-parser': '2.4.0', multer: '2.5.0', qs: '6.16.1', joi: '17.13.9', 'node-forge': '1.5.0', semver: '7.8.6', ws: '8.23.0' },
  'client/package-lock.json': { vite: '7.3.8', zod: '4.6.6', 'source-map-js': '1.3.0', axios: '1.23.0', 'react-router': '7.18.5' },
};
for (const [tep, muc] of Object.entries(MUC)) {
  const goi = doc(tep).packages;
  for (const [ten, thap] of Object.entries(muc)) {
    const co = Object.entries(goi).filter(([p]) => p.endsWith('node_modules/' + ten)).map(([, g]) => g.version);   // mọi bản, kể cả bản lồng trong thư viện khác
    k(`${tep}: ${ten} ≥ ${thap} ở mọi chỗ`, co.length > 0 && co.every((v) => so(v, thap) >= 0), co.join(', ') || 'không thấy');
  }
}
const x = doc('package-lock.json').packages['node_modules/xlsx'];
k('xlsx giữ nguồn chính thức của SheetJS và có băm kiểm', /^https:\/\/cdn\.sheetjs\.com\//.test(x?.resolved || '') && /^sha512-/.test(x?.integrity || ''), JSON.stringify(x));
const PA = require(path.join(GOC, 'node_modules', 'proxy-addr'));
k('proxy-addr đang cài: tin mạng nội bộ viết kiểu IPv6 KHÔNG còn thành tin mọi địa chỉ trên mạng', PA.compile('::ffff:10.0.0.0/104')('10.1.2.3') === true && PA.compile('::ffff:10.0.0.0/104')('1.2.3.4') === false && PA.compile('::ffff:10.0.0.0/8')('1.2.3.4') === false);

/** Đọc báo cáo `npm audit --json`: { chan: [phải nâng ngay], nhac: [chưa có bản vá an toàn] }, hoặc null khi npm không trả báo cáo. */
function docBaoCao(chu) {
  let b; try { b = JSON.parse(chu); } catch { return null; }
  if (!b || !b.vulnerabilities || !b.metadata) return null;
  const nang = Object.values(b.vulnerabilities).filter((v) => v.severity === 'high' || v.severity === 'critical');
  const vaDuoc = (v) => v.fixAvailable === true || (!!v.fixAvailable && !v.fixAvailable.isSemVerMajor);
  return { chan: nang.filter(vaDuoc).map((v) => v.name), nhac: nang.filter((v) => !vaDuoc(v)).map((v) => v.name) };
}
const mau = (severity, fixAvailable) => JSON.stringify({ metadata: {}, vulnerabilities: { x: { name: 'x', severity, fixAvailable } } });
const la = (chu, chan, nhac) => { const r = docBaoCao(chu); return !!r && r.chan.length === chan && r.nhac.length === nhac; };
k('đọc báo cáo npm: nghiêm trọng / cao có bản vá → chặn', la(mau('critical', true), 1, 0) && la(mau('high', { isSemVerMajor: false }), 1, 0));
k('đọc báo cáo npm: chưa có bản vá, hoặc phải nâng bản lớn → chỉ nhắc', la(mau('critical', false), 0, 1) && la(mau('high', { isSemVerMajor: true }), 0, 1));
k('đọc báo cáo npm: mức vừa / thấp → không chặn; npm báo lỗi mạng → không có kết luận', la(mau('moderate', true), 0, 0) && docBaoCao('{"error":{}}') === null && docBaoCao('') === null);
if (process.env.HOI_LO_HONG === '1') {
  for (const noi of ['.', 'client']) {
    const r = spawnSync('npm', ['audit', '--omit=dev', '--package-lock-only', '--json', '--fetch-retries=1', '--fetch-timeout=15000'], { cwd: path.join(GOC_THU, noi), encoding: 'utf8', timeout: 40000 });
    const kq = docBaoCao(r.stdout || '');
    const ten = noi === '.' ? 'máy chủ' : 'giao diện quầy';
    if (!kq) { console.log(`  – ${ten}: chưa hỏi được npm (mất mạng?) — không kết luận`); continue; }
    if (kq.nhac.length) console.log(`  – ${ten}: có lỗ hổng chưa có bản vá an toàn, theo dõi: ${kq.nhac.join(', ')}`);
    k(`hỏi npm hôm nay: thư viện ${ten} không còn lỗ hổng cao / nghiêm trọng đã có bản vá`, !kq.chan.length, kq.chan.join(', '));
  }
}
console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
process.exit(hong || !dat ? 1 : 0);
