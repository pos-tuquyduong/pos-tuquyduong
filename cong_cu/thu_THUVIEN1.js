#!/usr/bin/env node
/**
 * THỬ THU-VIEN-1 — khoá thư viện không lùi về bản có lỗ hổng đã công bố (npm audit 30.12.2026).
 * Chạy ở GỐC kho: node cong_cu/thu_THUVIEN1.js [--goc <thư mục có package-lock.json + client/>]
 * Chỉ đọc khoá bản (không cần mạng). Lỗ hổng mới sau ngày này: chạy `npm audit`, nâng khoá rồi nâng mức ở đây.
 */
const fs = require('fs');
const path = require('path');
const GOC = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC_THU = iG > 0 ? path.resolve(process.argv[iG + 1]) : GOC;
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const doc = (p) => JSON.parse(fs.readFileSync(path.join(GOC_THU, p), 'utf8'));
const so = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
// thấp nhất KHÔNG còn lỗ hổng (bản vá ghi ở thông báo GitHub từng mục)
const MUC = {
  'package-lock.json': { 'proxy-addr': '2.0.8', 'body-parser': '2.3.1', multer: '2.4.1', qs: '6.16.1', joi: '17.13.9', 'node-forge': '1.4.7', semver: '7.8.6', ws: '8.22.3' },
  'client/package-lock.json': { vite: '7.3.8', zod: '4.6.6', 'source-map-js': '1.3.0' },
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
console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
process.exit(hong || !dat ? 1 : 0);
