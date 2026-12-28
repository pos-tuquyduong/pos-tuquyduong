#!/usr/bin/env node
/**
 * AO-MANKHACH-1 — chép luật áo của App khách sang máy chủ POS: đóng CHÍNH mã App (components/DipLe.jsx `dipHienTai` + noiDung/nd.js) thành một tệp server/ao/aoApp.gen.js.
 * Chạy lại mỗi khi App đổi luật áo hoặc bộ áo có sẵn:   node cong_cu/chep_ao_app.js <thư mục kho APP-KH>
 * Danh mục nội dung chỉ giữ các mục áo dùng tới (dip.*, hien.dip.*, splash.*, brand.*) — chữ khác của App không theo sang.
 * Không viết lại luật nào ở POS. Thứ của trình duyệt (React, CSS, đồng hồ, giờ mở cửa) thay bằng hàm rỗng; "bây giờ" do người gọi đặt qua datGio().
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const GOC = path.join(__dirname, '..'), RA = path.join(GOC, 'server', 'ao', 'aoApp.gen.js');

const MUC_AO = /^(hien\.)?dip\.|^splash\.|^brand\./;

async function dong(kho) {
  const K = path.join(kho, 'src'), esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const dm = { exports: {} };
  new Function('module', 'exports', (await esbuild.build({ entryPoints: [path.join(K, 'noiDung', 'nd', 'index.js')], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'error' })).outputFiles[0].text)(dm, dm.exports);
  const danhMuc = dm.exports.DANH_MUC.filter((m) => MUC_AO.test(m.khoa));
  const thay = { name: 'thay', setup(b) {
    b.onLoad({ filter: /[/\\]bayGio\.js$/ }, () => ({ contents: 'let g = ""; export const datGio = (x) => { g = x; }; export const bayGio = () => g;' }));
    b.onLoad({ filter: /[/\\](gioHoatDong|kho)\.js$/ }, () => ({ contents: 'export const khoGioHoatDong = {}; export const dungKho = () => {};' }));
    b.onLoad({ filter: /[/\\]nd[/\\]index\.js$/ }, () => ({ contents: `export const DANH_MUC = ${JSON.stringify(danhMuc)}; export const DICH = ${JSON.stringify(dm.exports.DICH)};` }));
    b.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' }));
    b.onResolve({ filter: /^react(\/jsx-runtime)?$/ }, () => ({ path: 'react', namespace: 'rong' }));
    b.onLoad({ filter: /.*/, namespace: 'rong' }, () => ({ contents: 'export const useEffect = () => {}, jsx = () => null, jsxs = () => null;' }));
  } };
  const o = await esbuild.build({ stdin: { contents: "export { dipHienTai, tetCo } from './components/DipLe.jsx'; export { datBanNoiDung, nd, ndAnh, ndDs } from './noiDung/nd.js'; export { datGio } from './bayGio.js';", resolveDir: K, loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', target: 'node18', jsx: 'automatic', charset: 'utf8', legalComments: 'none', minifyWhitespace: true, treeShaking: true, plugins: [thay], define: { 'import.meta.env': '{"DEV":false}' }, logLevel: 'error' });
  return o.outputFiles[0].text;
}
module.exports = { dong, RA };
if (require.main === module) dong(path.resolve(process.argv[2] || '')).then((ma) => {
  const nguon = execFileSync('git', ['-C', process.argv[2], 'rev-parse', '--short=8', 'HEAD'], { encoding: 'utf8' }).trim();
  fs.writeFileSync(RA, `// TỆP SINH TỰ ĐỘNG từ kho APP-KH bản ${nguon} bằng cong_cu/chep_ao_app.js — KHÔNG sửa tay. sha256 ${crypto.createHash('sha256').update(ma).digest('hex')}\n${ma}`);
  console.log(`${path.relative(GOC, RA)}: ${Math.round(ma.length / 1024)} kB, App ${nguon}`);
});
