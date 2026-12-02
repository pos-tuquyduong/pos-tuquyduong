#!/usr/bin/env node
/**
 * THỬ AM-THANH-SUA-1 — tải tiếng lên: lỗi NẶNG báo "nặng quá" (kèm KB + cách sửa), lỗi DÀI báo "dài quá"; mỗi câu một chỗ.
 * Chạy ở GỐC kho POS:   node cong_cu/thu_AMTHANHSUA1.js [--may-chu <thư mục server>]   (--may-chu: bản sao đột biến, giao diện đọc <may-chu>/../client/src)
 * Quầy: dựng AmThanh.jsx THẬT bằng esbuild (react · api · lucide… thay bằng khối giả) rồi đo hành vi. Máy chủ: đọc utils/amThanh.js thật.
 * Số 100 KB · 6.000 ms · 5 giây là số cứng Ở ĐÂY cố ý: bài khoá đúng con số chủ quán chốt (phiếu 02.12), không đọc lại từ code.
 * Câu 413 / 400 qua đường HTTP thật nằm ở thu_AMTHANH1.js A7 / A17 (cần kho tạm); bài này khoá hàm dựng câu + cấu trúc "mỗi câu một chỗ".
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);

const KB = 1024;
const TRAN = 100 * KB;
const MS_TOI_DA = 6000;
const GH = { byte: TRAN, thoi_luong_ms: MS_TOI_DA, so_tieng: 12, ten: 40 };
const CAU_DAI = 'Tiếng dài quá — cắt còn dưới 5 giây rồi tải lại';

/** Dựng một tệp .jsx của quầy THẬT thành module; mọi import thay bằng khối giả (khuôn thu_AMTHANH1.js). */
async function dungModul(tep) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({
    entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.js': 'jsx', '.jsx': 'jsx' },
    plugins: [{ name: 'gia', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (a.kind === 'entry-point' ? undefined : { path: a.path, namespace: 'gia' }));
      b.onLoad({ filter: /.*/, namespace: 'gia' }, () => ({
        loader: 'js',
        contents: 'module.exports = new Proxy(function () {}, { get: (_, p) => (p === "__esModule" ? false : (p === "useState" ? (v) => [typeof v === "function" ? v() : v, () => {}] : () => null)) });',
      }));
    } }],
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

const dem = (chuoi, mau) => (chuoi.match(mau) || []).length;

async function main() {
  const tepAm = path.join(CLIENT, 'pages', 'CaiDat', 'AmThanh.jsx');
  const nguon = fs.readFileSync(tepAm, 'utf8');
  const A = await dungModul(tepAm);
  const f = A.kiemTepTruocKhiGui;
  const U = require(path.join(MAY_CHU, 'utils', 'amThanh.js'));

  muc('[A] Quầy — tệp NẶNG quá (kiểm byte, trước khi gửi)');
  k('A1 AmThanh.jsx xuất kiemTepTruocKhiGui', typeof f === 'function');
  const nang = f(175632, 1990, GH);
  k('A2 tệp WAV 175.632 byte của chủ quán → "Tệp nặng 172 KB, tối đa 100 KB — …"', /^Tệp nặng 172 KB, tối đa 100 KB — /.test(nang), nang);
  k('A3 câu nặng-quá chỉ cách sửa: nhắc .wav thường nặng, dùng .mp3 hoặc .m4a, iPhone ra .m4a',
    /tệp \.wav thường nặng, hãy dùng \.mp3 hoặc \.m4a \(ghi âm trên iPhone ra \.m4a là vừa\)$/.test(nang), nang);
  k('A4 câu nặng-quá KHÔNG nói về thời lượng ("giây", "dài")', !/giây|dài/.test(nang), nang);
  const bien1 = f(TRAN + 1, 1000, GH);
  k('A5 biên: đúng 100 KB + 1 byte → nặng-quá, làm tròn LÊN "101 KB" (không in số ≤ giới hạn cho tệp vượt giới hạn)', /^Tệp nặng 101 KB, tối đa 100 KB — /.test(bien1), bien1);
  const so = (s) => Number((/nặng (\d+) KB/.exec(s) || [])[1]);
  k('A6 mọi tệp vượt giới hạn: số KB in ra luôn > 100 (102.401 · 102.912 · 175.632 · 1.048.576 byte)',
    [102401, 102912, 175632, 1048576].every((b) => so(f(b, 1000, GH)) > 100));
  k('A7 làm tròn LÊN khi lẻ: 105.472 byte (103 KB đúng) → 103 KB; 105.473 byte → 104 KB', so(f(105472, 1000, GH)) === 103 && so(f(105473, 1000, GH)) === 104);
  k('A8 số KB giới hạn lấy từ gioi_han máy chủ trả (không số cứng): giới hạn 50 KB → "tối đa 50 KB"', /tối đa 50 KB/.test(f(60 * KB, 1000, { ...GH, byte: 50 * KB })));
  k('A9 thứ tự giữ: byte trước thời lượng — tệp vừa nặng vừa dài → câu NẶNG', /^Tệp nặng /.test(f(TRAN + 1, MS_TOI_DA + 1, GH)));
  k('A10 byte vượt thì không cần đọc thời lượng (NaN vẫn ra câu nặng-quá, không ra câu "không đọc được")', /^Tệp nặng /.test(f(TRAN + 1, NaN, GH)));

  muc('[B] Quầy — tệp DÀI quá + luồng hợp lệ (K5: phải KHÔNG bị chặn)');
  const dai = f(24809, MS_TOI_DA + 1, GH);
  k('B1 6.001 ms → đúng câu "Tiếng dài quá — cắt còn dưới 5 giây rồi tải lại"', dai === CAU_DAI, dai);
  k('B2 câu dài-quá KHÔNG nhắc KB / .mp3', !/KB|mp3|m4a/.test(dai), dai);
  k('B3 số giây trong câu dài-quá lấy từ gioi_han.thoi_luong_ms (8.000 ms → "dưới 7 giây"), không số cứng', /dưới 7 giây/.test(f(1000, 8001, { ...GH, thoi_luong_ms: 8000 })));
  k('B4 K5: tệp mp3 của chủ quán sau khi đổi — 24.809 byte, 1.990 ms → qua', f(24809, 1990, GH) === '');
  k('B5 K5: đúng 100 KB + đúng 6.000 ms → qua (biên trên của CẢ HAI giới hạn)', f(TRAN, MS_TOI_DA, GH) === '');
  k('B6 K5: tệp nhỏ 1 KB, 100 ms → qua', f(KB, 100, GH) === '');
  k('B7 giữ: không đọc được thời lượng (NaN / null) → câu "Máy này không đọc được tiếng đó…"', /không đọc được tiếng đó/.test(f(KB, NaN, GH)) && /không đọc được tiếng đó/.test(f(KB, null, GH)));

  muc('[C] Máy chủ — hàm dựng câu (MỘT chỗ) và đồng bộ với quầy');
  k('C1 utils/amThanh.js xuất loiQuaLon · loiQuaDai', typeof U.loiQuaLon === 'function' && typeof U.loiQuaDai === 'function');
  if (typeof U.loiQuaLon === 'function' && typeof U.loiQuaDai === 'function') {
    const l413 = U.loiQuaLon();
    k('C2 413: "Tệp nặng quá, tối đa 100 KB — hãy dùng .mp3 hoặc .m4a" (máy chủ chưa đọc hết thân → không có số KB của tệp)', l413 === 'Tệp nặng quá, tối đa 100 KB — hãy dùng .mp3 hoặc .m4a', l413);
    k('C3 413 không nói về thời lượng', !/giây|dài/.test(l413), l413);
    k('C4 400: câu dài-quá của máy chủ đúng nguyên văn', U.loiQuaDai() === CAU_DAI, U.loiQuaDai());
    k('C5 ĐỒNG BỘ: câu dài-quá của quầy (B1) = của máy chủ', dai === U.loiQuaDai());
  }

  muc('[D] Mỗi câu MỘT chỗ — hết đường dựng câu thứ hai (K4)');
  const rt = fs.readFileSync(path.join(MAY_CHU, 'routes', 'am-thanh.js'), 'utf8');
  const ut = fs.readFileSync(path.join(MAY_CHU, 'utils', 'amThanh.js'), 'utf8');
  k('D1 quầy: chữ "dài quá" đúng MỘT chỗ trong AmThanh.jsx (tên cũ LOI_DAI không còn)', dem(nguon, /dài quá/g) === 1 && !/\bLOI_DAI\b/.test(nguon), `${dem(nguon, /dài quá/g)} chỗ`);
  k('D2 máy chủ: route không còn chuỗi câu riêng (LOI_QUA_DAI / "dài quá" / "nặng quá")', !/LOI_QUA_DAI/.test(rt) && !/dài quá|nặng quá/.test(rt));
  k('D3 máy chủ: câu dựng ở utils/amThanh.js đúng một chỗ mỗi câu ("dài quá" 1, "nặng quá" 1)', dem(ut, /dài quá/g) === 1 && dem(ut, /nặng quá/g) === 1, `${dem(ut, /dài quá/g)} / ${dem(ut, /nặng quá/g)}`);
  k('D4 route: 413 dùng loiQuaLon(), 400 thời lượng dùng loiQuaDai(), đúng code', /'AM_THANH_QUA_LON',\s*loiQuaLon\(\)/.test(rt) && /'AM_THANH_QUA_DAI',\s*loiQuaDai\(\)/.test(rt));
  const iCh = nguon.indexOf('const chonTep'), iXoa = nguon.indexOf('const xoa =');
  const chon = iCh >= 0 && iXoa > iCh ? nguon.slice(iCh, iXoa) : '';
  k('D5 chonTep không tự dựng câu (không chuỗi tiếng Việt báo lỗi nào, không tên LOI_*) — kiểm byte qua hàm chung', chon.length > 0 && !/LOI_|dài quá|nặng/.test(chon) && /kiemByte\(/.test(chon), chon.length ? '' : 'không tìm thấy thân chonTep');
  k('D5b chonTep kiểm byte TRƯỚC khi đọc cả tệp vào bộ nhớ (kiemByte đứng trước arrayBuffer)', chon.indexOf('kiemByte(') >= 0 && chon.indexOf('arrayBuffer(') > chon.indexOf('kiemByte('), `kiemByte@${chon.indexOf('kiemByte(')} arrayBuffer@${chon.indexOf('arrayBuffer(')}`);
  const iKt = nguon.indexOf('export function kiemTepTruocKhiGui'), thanKt = iKt >= 0 ? nguon.slice(iKt, nguon.indexOf('\n}\n', iKt)) : '';
  k('D6 kiemTepTruocKhiGui gọi chính kiemByte TRONG thân nó, không tự so byte (một vị từ cho cả hai đường)', /kiemByte\(/.test(thanKt) && !/gioiHan\.byte/.test(thanKt), thanKt ? '' : 'không tìm thấy thân hàm');

  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  process.exit(2);
});
