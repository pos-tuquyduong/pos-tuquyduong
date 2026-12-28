#!/usr/bin/env node
/**
 * AO-MANKHACH-1 — chép luật áo của App khách sang máy chủ POS: đóng CHÍNH mã App (components/DipLe.jsx `dipHienTai` + noiDung/nd.js) thành một tệp server/ao/aoApp.gen.js.
 * Chạy lại mỗi khi App đổi luật áo hoặc bộ áo có sẵn:   node cong_cu/chep_ao_app.js <thư mục kho APP-KH>
 * Không viết lại luật nào ở POS. Thứ của trình duyệt (React, CSS, đồng hồ, giờ mở cửa) thay bằng hàm rỗng; "bây giờ" do người gọi đặt qua datGio().
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const GOC = path.join(__dirname, '..'), RA = path.join(GOC, 'server', 'ao', 'aoApp.gen.js');

async function dong(kho) {
  const K = path.join(kho, 'src');
  const thay = { name: 'thay', setup(b) {
    b.onLoad({ filter: /[/\\]bayGio\.js$/ }, () => ({ contents: 'let g = ""; export const datGio = (x) => { g = x; }; export const bayGio = () => g;' }));
    b.onLoad({ filter: /[/\\](gioHoatDong|kho)\.js$/ }, () => ({ contents: 'export const khoGioHoatDong = {}; export const dungKho = () => {};' }));
    b.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' }));
    b.onResolve({ filter: /^react(\/jsx-runtime)?$/ }, () => ({ path: 'react', namespace: 'rong' }));
    b.onLoad({ filter: /.*/, namespace: 'rong' }, () => ({ contents: 'export const useEffect = () => {}, jsx = () => null, jsxs = () => null;' }));
  } };
  const o = await require(path.join(GOC, 'client', 'node_modules', 'esbuild')).build({ stdin: { contents: "export { dipHienTai, tetCo } from './components/DipLe.jsx'; export { datBanNoiDung, nd, ndAnh, ndDs } from './noiDung/nd.js'; export { datGio } from './bayGio.js';", resolveDir: K, loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', target: 'node18', jsx: 'automatic', charset: 'utf8', legalComments: 'none', minifyWhitespace: true, treeShaking: true, plugins: [thay], define: { 'import.meta.env': '{"DEV":false}' }, logLevel: 'error' });
  return o.outputFiles[0].text;
}
module.exports = { dong, RA };
if (require.main === module) dong(path.resolve(process.argv[2] || '')).then((ma) => {
  const nguon = execFileSync('git', ['-C', process.argv[2], 'rev-parse', '--short=8', 'HEAD'], { encoding: 'utf8' }).trim();
  fs.writeFileSync(RA, `// TỆP SINH TỰ ĐỘNG từ kho APP-KH bản ${nguon} bằng cong_cu/chep_ao_app.js — KHÔNG sửa tay. sha256 ${crypto.createHash('sha256').update(ma).digest('hex')}\n${ma}`);
  console.log(`${path.relative(GOC, RA)}: ${Math.round(ma.length / 1024)} kB, App ${nguon}`);
});
