#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIAO-MA-DAU-1 — máy chủ TỰ đưa mã vị trí (Plus Code) lên ĐẦU chữ địa chỉ giao (cách 2) trước khi hỏi Ahamove (chủ quán 07.12 17:06):
 *   U  hàm thuần server/utils/maViTri.js `maViTriLenDau` — mã cuối / giữa / chữ thường / đã đầu / không mã / hai mã / mã rút gọn / dính chữ.
 *   T  qua taoBaoPhi + datDiemLay THẬT (server/utils/giaoHang.js) với database + ahamove GIẢ trong require.cache: chuỗi gửi Ahamove = chuỗi lưu = chuỗi trả.
 *   M  màn quầy KhungGiao.jsx: M1/M2 dò nguồn đã bỏ chú thích (SO-DIA-CHI-1 bỏ dòng gợi ý dán mã; ô chữ giữ chữ đã gõ sau Tính phí), M3 dist, M4 VẼ THẬT
 *      (esbuild + renderToStaticMarkup) — mã vị trí không hiện ở màn quầy (chủ quán duyệt kế hoạch SO-DIA-CHI-1).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ.   Chạy ở GỐC kho POS:   node cong_cu/thu_GIAOMADAU1.js
 *  GIỚI HẠN: không gọi Ahamove thật (không biết Ahamove có theo mã hay không — đó là thư thử 07.12); không CSDL thật (câu INSERT chỉ đọc tham số);
 *  màn quầy: vẽ tĩnh (không bấm Tính phí thật — setChu chỉ dò nguồn; không đo pixel / điện thoại thật).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const SV = path.join(GOC, 'server');
const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
const ra = (s) => process.stdout.write(s + '\n');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; ra(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; ra(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
console.log = console.warn = console.info = () => {};

// ─── Giả: database / ahamove / damages (giaoHang.js chỉ cần mấy hàm này cho taoBaoPhi + datDiemLay) ───
const gia = (file, exports) => { const p = require.resolve(path.join(SV, file)); require.cache[p] = { id: p, filename: p, loaded: true, exports }; };
const ghi = [];   // tham số các câu run()
let cachMot = false;
const guiAha = [];   // chữ địa chỉ giao gửi aha.baoPhi
gia('database.js', {
  query: async (sql) => (/FROM pos_settings WHERE key LIKE 'giao_%'/.test(sql)
    ? [{ key: 'giao_diem_lay', value: JSON.stringify({ dia_chi: 'Quán, Hà Nội', lat: 21.0, lng: 105.8 }) }, { key: 'giao_sdt_quan', value: '0900000000' }] : []),
  queryOne: async () => null,
  run: async (sql, p) => { ghi.push({ sql, p }); return { changes: 1 }; },
  beginTransaction: async () => { throw new Error('không dùng'); },
});
gia('utils/ahamove.js', {
  daCai: () => true, coGoiY: () => cachMot,
  baoPhi: async ({ giao }) => { guiAha.push(giao.dia_chi); return { km: 3, phi: 21000, lat: 21.01, lng: 105.81, dia_chi: 'Ahamove', phi_tho: {} }; },
  chiTietDiaChi: async () => ({ dia_chi: 'Ahamove gợi ý, Hà Nội, 7pg7xrxq+rc', lat: 21.02, lng: 105.82 }),
});
gia('routes/damages.js', { ghiHangHong: async () => {} });

let maViTriLenDau = null;
try { ({ maViTriLenDau } = require(path.join(SV, 'utils', 'maViTri.js'))); } catch (e) { ra(`  (chưa có server/utils/maViTri.js: ${e.code || e.message})`); }
const gh = require(path.join(SV, 'utils', 'giaoHang.js'));

const MA = '7PG7XRXQ+RC';
const DC = 'Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội';
const U = (ten, vao, mong) => {
  let r; try { r = maViTriLenDau ? maViTriLenDau(vao) : '<không có hàm>'; } catch (e) { r = 'NÉM ' + e.message; }
  k(`${ten}: ${J(vao)} → ${J(mong)}`, r === mong, J(r));
};

async function main() {
  ra(`${C.dam}U — hàm maViTriLenDau${C.het}`);
  U('U1 mã cuối (thư thử 07.12)', `${DC}, ${MA}`, `${MA}, ${DC}`);
  U('U2 mã cuối, ngách / ngõ khác', 'Số 15 ngách 2/11 ngõ 1 Phạm Văn Đồng, Cầu Giấy, Hà Nội, 7PH72MJ6+5V', '7PH72MJ6+5V, Số 15 ngách 2/11 ngõ 1 Phạm Văn Đồng, Cầu Giấy, Hà Nội');
  U('U3 mã cuối không phẩy', 'Số 3 ngách 8 ngõ 30 Láng Hạ, Hà Nội 7PG7XQW9+2F', '7PG7XQW9+2F, Số 3 ngách 8 ngõ 30 Láng Hạ, Hà Nội');
  U('U4 mã giữa, phẩy hai bên (không để ", ,")', `Số 8, ${MA}, Trường Chinh, Hà Nội`, `${MA}, Số 8, Trường Chinh, Hà Nội`);
  U('U4b mã giữa không phẩy', `Số 8 ${MA} Trường Chinh, Hà Nội`, `${MA}, Số 8 Trường Chinh, Hà Nội`);
  U('U4c mã cuối có phẩy cuối (không để phẩy cuối)', `${DC}, ${MA},`, `${MA}, ${DC}`);
  U('U4d mã giữa, phẩy chỉ phía sau (không để " ,")', `Số 8 ${MA}, Trường Chinh, Hà Nội`, `${MA}, Số 8, Trường Chinh, Hà Nội`);
  U('U4e chỉ có phẩy + mã → chỉ mã (không phẩy cuối)', `, ${MA}`, MA);
  U('U4g cùng mã lặp SÁT nhau, phẩy hai bên (không để ", ,")', `Số 8, ${MA} ${MA.toLowerCase()}, Hà Nội`, `${MA}, Số 8, Hà Nội`);
  U('U4h cùng mã lặp SÁT nhau, phẩy giữa (không để hai khoảng trắng)', `Số 8 ${MA}, ${MA.toLowerCase()} Hà Nội`, `${MA}, Số 8, Hà Nội`);
  U('U4f chỉ dọn ĐÚNG chỗ mã — " ," ở chỗ khác giữ nguyên', `Số 8 , ngõ 74, Hà Nội, ${MA}`, `${MA}, Số 8 , ngõ 74, Hà Nội`);
  U('U5 mã chữ thường → in hoa lên đầu', `${DC}, 7pg7xrxq+rc`, `${MA}, ${DC}`);
  U('U6 mã đã đầu → không đổi', `${MA}, ${DC}`, `${MA}, ${DC}`);
  U('U6b mã đầu chữ thường, không phẩy → chỉ in hoa, phần sau giữ nguyên', `7pg7xrxq+rc ${DC}`, `${MA} ${DC}`);
  U('U6d mã ở vị trí 1 (sau một dấu phẩy) → xếp như mã giữa, không cắt sai', `,${MA} Số 8`, `${MA}, Số 8`);
  U('U6c mã ở đầu VÀ lặp lại ở cuối → một mã ở đầu', `${MA}, ${DC}, ${MA.toLowerCase()}`, `${MA}, ${DC}`);
  U('U7 không mã → nguyên văn ("12/34")', 'Số 8 ngõ 12/34 Trường Chinh, Hà Nội', 'Số 8 ngõ 12/34 Trường Chinh, Hà Nội');
  U('U7b số điện thoại +84 → nguyên văn', `${DC}, gọi +84 912 345 678`, `${DC}, gọi +84 912 345 678`);
  U('U7c +84 có số trước dấu + → nguyên văn', `${DC}, ĐT 0912+84 345 678`, `${DC}, ĐT 0912+84 345 678`);
  U('U8 hai mã khác nhau → nguyên văn', `${MA} ${DC}, 7PH72MJ6+5V`, `${MA} ${DC}, 7PH72MJ6+5V`);
  U('U8b cùng một mã hai lần → một mã ở đầu', `${DC}, ${MA}, ${MA.toLowerCase()}`, `${MA}, ${DC}`);
  U('U9 mã rút gọn đã đầu', 'XRXQ+RC Hà Nội', 'XRXQ+RC Hà Nội');
  U('U9b mã rút gọn ở cuối → lên đầu', `${DC}, xrxq+rc`, `XRXQ+RC, ${DC}`);
  U('U9c mã rút gọn 6 ký tự', `${DC}, G7XRXQ+RC`, `G7XRXQ+RC, ${DC}`);
  U('U10 dính chữ trước → không nhận', `${DC}, A${MA}`, `${DC}, A${MA}`);
  U('U10b dính chữ sau (A ngoài bộ chữ; RCX là đuôi 3 ký tự hợp lệ) → không nhận', `${DC}, ${MA}A`, `${DC}, ${MA}A`);
  U('U10c dính chữ có dấu → không nhận', `${DC}, đ${MA}`, `${DC}, đ${MA}`);
  U('U10d dính dấu thanh viết rời (NFD "Hué") → không nhận', `${DC}, Hue\u0301${MA}`, `${DC}, Hue\u0301${MA}`);
  // vòng sửa 4 (soát cuối: bộ chữ chỉ khoá chiều NỚI) — hai mã chép tay phủ ĐỦ 20 chữ của bộ chữ Plus Code (không sinh từ BO_CHU_MA — TU-CHAY-5)
  U('U9e mã phủ 2 3 4 5 6 7 8 9 + C F ở cuối → lên đầu', `${DC}, 23456789+CF`, `23456789+CF, ${DC}`);
  U('U9f mã phủ G H J M P Q R V + W X (chữ thường) ở cuối → lên đầu, in hoa', `${DC}, ghjmpqrv+wx`, `GHJMPQRV+WX, ${DC}`);
  U('U9d mã 11 ký tự (đuôi 3) ở cuối → lên đầu', `${DC}, 7PG7XRXQ+RCX`, `7PG7XRXQ+RCX, ${DC}`);
  U('U10e dấu + sát phía trước → không nhận', `${DC}, +${MA}`, `${DC}, +${MA}`);
  U('U10f dấu + sát phía sau → không nhận', `${DC}, ${MA}+`, `${DC}, ${MA}+`);
  U('U10g dấu thanh viết rời sát phía SAU → không nhận', `${DC}, ${MA}\u0301`, `${DC}, ${MA}\u0301`);
  U('U11e 9 ký tự trước dấu + → không nhận', 'Số 8, 27PG7XRXQ+RC', 'Số 8, 27PG7XRXQ+RC');
  U('U11f gạch nối thay dấu + → không nhận', `${DC}, 7PG7XRXQ-RC`, `${DC}, 7PG7XRXQ-RC`);
  U('U11c 3 ký tự trước dấu + ("ngõ 234+56") → không nhận', 'Số 8 ngõ 234+56, Hà Nội', 'Số 8 ngõ 234+56, Hà Nội');
  U('U11d 1 ký tự sau dấu + → không nhận', `${DC}, 7PG7XRXQ+R`, `${DC}, 7PG7XRXQ+R`);
  U('U11 7 ký tự trước dấu + → không nhận', `${DC}, PG7XRXQ+RC`, `${DC}, PG7XRXQ+RC`);
  U('U11b 4 ký tự sau dấu + → không nhận', `${DC}, ${MA}2F`, `${DC}, ${MA}2F`);
  U('U12 không phải chuỗi → trả nguyên', undefined, undefined);
  U('U12b chuỗi rỗng → rỗng', '', '');
  const d300m = `${DC} `.padEnd(300 - MA.length - 2, 'x') + `, ${MA}`, d301m = `${DC} `.padEnd(301 - MA.length - 2, 'x') + `, ${MA}`;
  U('U13a dài ĐÚNG 300 (trần CHU_TOI_DA) → vẫn xếp', d300m, `${MA}, ${d300m.slice(0, -MA.length - 2)}`);
  U('U13b dài 301 (quá trần) → nguyên văn, KHÔNG chạy biểu thức', d301m, d301m);

  ra(`\n${C.dam}T — qua taoBaoPhi / datDiemLay thật${C.het}`);
  const bao = async (dia_chi) => { ghi.length = 0; guiAha.length = 0; const r = await gh.taoBaoPhi({ dia_chi }, 'thu'); const luu = ghi.find((g) => /INSERT INTO pos_giao_bao_phi/.test(g.sql)); return { r, luu: luu ? luu.p[1] : null, gui: [...guiAha] }; };
  let x = await bao(`  ${DC},   ${MA} `);
  k(`T1 mã cuối → gửi Ahamove = lưu pos_giao_bao_phi = trả ra = "${MA}, ${DC}"`, x.gui.length === 1 && x.gui[0] === `${MA}, ${DC}` && x.luu === x.gui[0] && x.r.dia_chi === x.gui[0], J(x));
  x = await bao(`  ${DC}  `);
  k('T2 không mã → gửi / lưu / trả đúng chữ cũ (chỉ gộp khoảng trắng)', x.gui[0] === DC && x.luu === DC && x.r.dia_chi === DC, J(x));
  const dem = (n, duoi) => `${DC} `.padEnd(n - duoi.length, 'x') + duoi;
  const d200 = dem(200, `, ${MA}`);
  x = await bao(d200);
  k('T3 200 ký tự, mã cuối có phẩy → nhận, lưu 200 ký tự, mã ở đầu', d200.length === 200 && x.luu?.length === 200 && x.luu.startsWith(`${MA}, `) && x.gui[0] === x.luu, J({ dai: x.luu?.length, loi: x.r.loi }));
  x = await bao(dem(201, ''));
  k('T3b 201 ký tự không mã → 400 DIA_CHI_TRONG như cũ', x.r.loi?.body?.code === 'DIA_CHI_TRONG' && !x.luu && x.gui.length === 0, J(x.r));
  const d200b = dem(200, ` ${MA}`);
  x = await bao(d200b);
  k('T3c 200 ký tự, mã cuối KHÔNG phẩy → xếp xong 201 → 400 DIA_CHI_TRONG (kiểm độ dài SAU khi xếp, không lưu, không hỏi Ahamove)',
    d200b.length === 200 && x.r.loi?.body?.code === 'DIA_CHI_TRONG' && !x.luu && x.gui.length === 0, J({ dai: x.luu?.length, loi: x.r.loi }));
  const dai = ', '.repeat(15000) + 'x ' + MA, bd = Date.now();
  x = await bao(dai);
  const ms = Date.now() - bd;
  // kiểm bằng kết quả tất định (soát vòng 3: không đặt ngưỡng thời gian trong bộ kiểm chạy chung); ms chỉ in khi hỏng
  k('T6 chữ 30 k ký tự ", , …x MÃ" → 400 DIA_CHI_TRONG, không hỏi Ahamove, không lưu (biểu thức tìm mã không chạy trên chữ dài — soát vòng 2)',
    x.r.loi?.body?.code === 'DIA_CHI_TRONG' && !x.luu && x.gui.length === 0, J({ ms, loi: x.r.loi, gui: x.gui.length }));
  cachMot = true;
  ghi.length = 0; guiAha.length = 0;
  const r4 = await gh.taoBaoPhi({ ma_goi_y: 'g1', dia_chi: `${DC}, ${MA}` }, 'thu');
  k('T4 (DIA-CHI-HN-1 lật ca) cách gợi ý đã bỏ: `ma_goi_y` bị bỏ qua, chữ vẫn đưa mã lên đầu và gửi Ahamove (không lấy địa chỉ gợi ý)',
    guiAha[0] === `${MA}, ${DC}` && r4.dia_chi === guiAha[0], J({ gui: guiAha, r: r4.dia_chi }));
  cachMot = false;
  ghi.length = 0;
  const r5 = await gh.datDiemLay({ dia_chi: `Số 1 Hàng Bài, Hà Nội, ${MA.toLowerCase()}` });
  const l5 = ghi.find((g) => /INSERT INTO pos_settings/.test(g.sql));
  k(`T5 điểm lấy (Cài đặt) mã cuối → lưu + trả "${MA}, Số 1 Hàng Bài, Hà Nội"`, l5 && JSON.parse(l5.p[0]).dia_chi === `${MA}, Số 1 Hàng Bài, Hà Nội` && r5.diem_lay?.dia_chi === JSON.parse(l5.p[0]).dia_chi, J({ l5: l5?.p, r5 }));

  ra(`\n${C.dam}M — màn quầy${C.het}`);
  const GOI_Y = 'Có mã vị trí (vd 7PG7XRXQ+RC) thì dán vào đâu cũng được — máy tự xếp lên đầu';
  // bỏ chú thích trước khi dò (khuôn boCT — thu_GIAOMATAI1): dòng nằm trong {/* */} hay // không được tính là có
  const boCT = (x) => x.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const nguon = boCT(fs.readFileSync(path.join(GOC, 'client', 'src', 'pages', 'BanHang', 'KhungGiao.jsx'), 'utf8'));
  k('M1 KhungGiao.jsx (bỏ chú thích): KHÔNG còn dòng gợi ý dán mã (SO-DIA-CHI-1: mã vị trí không hiện ở màn quầy)', !nguon.includes('máy tự xếp lên đầu') && !nguon.includes('7PG7XRXQ'));
  k('M2 (bỏ chú thích) Tính phí cách 2 xong: ô chữ GIỮ chữ nhân viên gõ — không setChu(r.dia_chi) (chuỗi máy chủ có mã ĐẦU)',
    nguon.includes('if (r.can_xac_nhan) setCho(r); else gan(r);') && !nguon.includes('setChu(r.dia_chi)'));
  // M4 vẽ THẬT (soát vòng 2–3: dò chuỗi không khoá nhánh vẽ). Khuôn thu_GIAOMATAI1 (esbuild + renderToStaticMarkup). Vẽ tĩnh không chạy useEffect nên
  // `ahamove` luôn null → bài thay lệnh useState ĐẦU TIÊN của KhungGiao (ô `ahamove`, KhungGiao.jsx) bằng giá trị thử. Đổi thứ tự useState thì ca này đỏ (K2: truy nguyên).
  let ve = null;
  try {
    const tep = path.join(GOC, 'client', 'src', 'pages', 'BanHang', 'KhungGiao.jsx');
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const kq = esbuild.buildSync({
      stdin: { contents: `import K from ${JSON.stringify(tep)}; import { renderToStaticMarkup } from 'react-dom/server'; const R = require('react'); const goc = R.useState;
        export const ve = (ahamove, p) => { let i = 0; R.useState = (v) => (i++ === 0 ? [ahamove, () => {}] : goc(v)); try { return renderToStaticMarkup(R.createElement(K, p)); } finally { R.useState = goc; } };`,
        resolveDir: path.join(GOC, 'client'), loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
      define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent', loader: { '.css': 'empty' },
    });
    const mo = { exports: {} };
    globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };   // utils/api.js đọc khi nạp (quầy không gọi API khi vẽ tĩnh)
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    ve = mo.exports.ve;
  } catch (e) { k('M4 dựng được KhungGiao.jsx để vẽ thử', false, String(e.message).slice(0, 200)); }
  if (ve) {
    const p = { bat: true, onBat: () => {}, giao: null, onGiao: () => {}, khach: null };
    const c2 = ve({ da_cai: true, goi_y: false }, p), c1 = ve({ da_cai: true, goi_y: true }, p), chua = ve(null, p), tat = ve({ da_cai: true, goi_y: false }, { ...p, bat: false });
    const O = 'aria-label="Số nhà, ngõ / ngách, tên đường"';
    k('M4a vẽ: cách 2 (đã tải cài đặt) → KHÔNG dòng gợi ý dán mã; ô "Số nhà, ngõ / ngách, tên đường" vẫn vẽ', !c2.includes(GOI_Y) && !c2.includes('máy tự xếp lên đầu') && c2.includes(O), c2.slice(0, 300));
    k('M4b vẽ: cách 1 (gợi ý Ahamove) → KHÔNG có dòng gợi ý; ô địa chỉ vẽ với chữ mờ gợi ý Ahamove', !c1.includes(GOI_Y) && c1.includes('Gõ địa chỉ rồi chọn trong gợi ý Ahamove') && c1.includes(O), c1.slice(0, 300));
    k('M4c vẽ: chưa tải cài đặt (ahamove null) → KHÔNG có dòng gợi ý; ô địa chỉ vẫn vẽ', !chua.includes(GOI_Y) && chua.includes(O), chua.slice(0, 300));
    k('M4d vẽ: chưa bật giao → không có ô địa chỉ, không dòng gợi ý', !tat.includes(GOI_Y) && !tat.includes(O), tat.slice(0, 300));
  }
  const thuMucDist = path.join(GOC, 'client', 'dist', 'assets');
  const js = fs.readdirSync(thuMucDist).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(thuMucDist, f), 'utf8')).join('\n');
  k('M3 dist đã build: KHÔNG còn chữ gợi ý dán mã', !js.includes('máy tự xếp lên đầu') && js.includes('Số nhà, ngõ / ngách, tên đường'));

  ra(`\n${hong ? C.do : C.xanh}${C.dam}GIAO-MA-DAU-1: ${dat} đạt · ${hong} hỏng${C.het}`);
  return hong;
}

main().then((h) => process.exit(h ? 1 : 0), (e) => { ra('SẬP: ' + (e.stack || e)); process.exit(2); });
