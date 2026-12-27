#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ HỢP ĐỒNG /api/kh — HOP_DONG_API_KH.md khớp code (từ KH-API-2, dùng cho MỌI việc sau đổi cửa /api/kh)
 * ═══════════════════════════════════════════════════════════════════════════
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_HOPDONG_KH.js
 *
 *  1. Đọc khối JSON giữa <!-- HOP_DONG_MAY_DOC --> và <!-- HET HOP_DONG_MAY_DOC -->.
 *  2. Gọi TỪNG cửa trên kho thử (khuôn thu_KH1.js: database.js thật, kho tạm, chỉ thay ketNoiKho) với khách mẫu có hạng + ví + điểm
 *     + đơn + mã bill: 200 và mỗi đường `tra` có mặt (`a.b` · `x[].y` = mảng KHÔNG rỗng, mọi phần tử có y). Cửa token: true gọi không token
 *     → 401 KH_TOKEN_SAI; token: false → không 401; token: "tuy_chon" (KH-API-3) → gọi CÓ token và KHÔNG token đều 200 + đủ `tra`, token SAI
 *     → 401 KH_TOKEN_SAI. Giá trị token khác ba giá trị này → ĐỎ.
 *  3. Mọi `code` thấy trong mọi câu trả lời (kể cả các ca lỗi dò thêm) ∈ ma_loi.
 *  4. Quét tĩnh server/routes/kh/index.js: route không có trong hợp đồng → ĐỎ; cửa hợp đồng không có route → ĐỎ. Bắt mọi `router.<x>(`
 *     (get/post/…/all/use/route, mọi kiểu nháy); đường không phải chữ viết thẳng → ĐỎ; router.use không đường chỉ nhận hàm mũi tên tại
 *     chỗ hoặc tên lấy từ server/middleware/ (router con không đường → ĐỎ) — GIỚI HẠN: chỉ xét ký tự đầu, nên hàm mũi tên gọi router con
 *     bên trong, hay `(require(…))` bọc ngoặc, vẫn lọt (phải cố tình; soát người đọc). Chỉ file index.js — router con gắn từ
 *     file khác (router.use('/x', require(…))) hiện thành cửa "USE /x" → ĐỎ cho tới khi hợp đồng ghi; không theo vào file con.
 *  5. Quét tĩnh mã lỗi trả ra được qua /api/kh ∈ ma_loi. GIỚI HẠN (K4 TU-CHAY-6): chỉ các nguồn liệt kê ở NGUON_MA — không theo hàm phụ
 *     khác; thêm hàm phụ trả `code` cho /api/kh thì thêm nó vào NGUON_MA.
 *  6. Phần chữ: PHIEN_BAN = phien_ban, nhật ký có dòng vN, mỗi cửa một dòng bảng, mỗi mã lỗi có trong mục Mã lỗi.
 *  routes/kh/quay.js gắn ở /api/pos/kh (cửa nhân viên) — KHÔNG thuộc hợp đồng.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_hopdong_kh_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_hopdong_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_hopdong_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_hopdong';
process.env.GUI_MA_KHACH = 'gia';
// v5 (KH-MUA-1): POST /don cách qr cần payOS — máy giả trên 127.0.0.1 (khuôn thu_P3.js), khoá thử sinh lúc chạy.
const KHOA_PAYOS = 'ck_hopdong_' + Date.now();
process.env.PAYOS_CLIENT_ID = 'id_hopdong'; process.env.PAYOS_API_KEY = 'api_hopdong'; process.env.PAYOS_CHECKSUM_KEY = KHOA_PAYOS;
process.env.PAYOS_RETURN_URL = 'https://thu.hopdong.local/tra-ve';
// v23 (KH-MUA-2): POST /giao/bao-phi cần Ahamove — máy giả trên 127.0.0.1 (khuôn thu_GIAO1.js, KHÔNG gọi Ahamove thật), khoá thử sinh lúc chạy.
const KHOA_AHA = { api: 'aha_hopdong_' + Date.now(), token: 'aht_hopdong_' + Date.now() };
process.env.AHAMOVE_API_KEY = KHOA_AHA.api; process.env.AHAMOVE_SDT = '0900000002';
delete process.env.AHAMOVE_MOI_TRUONG; delete process.env.AHAMOVE_DIA_CHI_URL; delete process.env.AHAMOVE_DIA_CHI_KHOA;
// Câu luật 4xx chủ quán duyệt 31.10 — hợp đồng phải ghi NGUYÊN câu.
const CAU_LUAT_4XX = 'Trả lời 4xx của POST /don không giữ khoá gửi — gửi lại cùng khoa_gui được xử lý như lần đầu.';

const { mayGia } = require('./may_passkey_gia');   // v71 (FACEID-1)
const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const doc = (...p) => fs.readFileSync(path.join(GOC, ...p), 'utf8');
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const cat = (s, tu, den) => { const a = s.indexOf(tu); if (a < 0) return ''; const b = den ? s.indexOf(den, a + tu.length) : -1; return s.slice(a, b < 0 ? undefined : b); };
const tim = (s, re) => [...s.matchAll(re)].map((m) => m[1]);

// Nguồn mã lỗi trả ra được qua /api/kh (mục 5). [file, cắt từ, cắt tới (null = hết file), biểu thức lấy mã]
const NGUON_MA = [
  ['server/routes/kh/loi.js', 'const LOI = {', '};', /^\s+([A-Z][A-Z0-9_]+): \[/gm],
  ['server/routes/kh/loi.js', 'function loiMayChu', null, /code: '([A-Z][A-Z0-9_]+)'/g],
  ['server/routes/kh/index.js', '', null, /(?:bao\(res, |code: )'([A-Z][A-Z0-9_]+)'/g],
  ['server/middleware/khachAuth.js', '', null, /code: '([A-Z][A-Z0-9_]+)'/g],
  ['server/utils/maKhach.js', '', null, /loi: '([A-Z][A-Z0-9_]+)'/g],
  ['server/utils/pinKhach.js', 'function kiemDangPin', 'async function kiemPin', /loi\('([A-Z][A-Z0-9_]+)'\)/g],
  // v22 (MATKHAU-1): PUT /pin đổi PIN qua kiemPin (PIN_SAI, PIN_DANG_KHOA, CHUA_CO_PIN); cửa mật khẩu ở routes/kh/matKhau.js + utils/matKhauKhach.js.
  ['server/utils/pinKhach.js', 'async function kiemPin', 'async function', /loi\('([A-Z][A-Z0-9_]+)'\)/g],
  ['server/routes/kh/matKhau.js', '', null, /bao\(res, '([A-Z][A-Z0-9_]+)'/g],
  ['server/utils/matKhauKhach.js', '', null, /loi: '([A-Z][A-Z0-9_]+)'/g],
  ['server/routes/wallets.js', 'function loiGhi', 'function ', /code: '([A-Z][A-Z0-9_]+)'/g],
  // v5 (KH-MUA-1): đặt đơn — mã của donApp.js + mã taoPhien / chotPhien giữ nguyên (GIU_MA); mã khác bị đổi thành DON_KHONG_HOP_LE.
  ['server/utils/donApp.js', '', null, /thanLoi\('([A-Z][A-Z0-9_]+)'/g],
  ['server/utils/donApp.js', 'const GIU_MA', ';', /'([A-Z][A-Z0-9_]+)'/g],
  // v23 (KH-MUA-2): cửa giao — mã của routes/kh/giao.js + mã giaoHang.js trả nguyên qua cửa (địa chỉ, gợi ý, báo phí: từ phanGiaiDiaChi tới hết taoBaoPhi).
  ['server/routes/kh/giao.js', '', null, /(?:bao\(res, |code: )'([A-Z][A-Z0-9_]+)'/g],
  ['server/utils/giaoHang.js', 'async function phanGiaiDiaChi', '// ─── Nối đường tạo đơn', /loi\(\d+, '([A-Z][A-Z0-9_]+)'/g],
  // v6 (CT-1a): PUT /toi nhận ngay_sinh qua datNgaySinh (routes/chuong-trinh.js) — mã lỗi dùng chung với quầy nằm ở bảng LOI_NGAY_SINH (trả nguyên cho /api/kh).
  ['server/routes/chuong-trinh.js', 'const LOI_NGAY_SINH = {', '};', /^\s+([A-Z][A-Z0-9_]+): \[/gm],
  // nhan-ma-bill / nhan-diem gọi hàm quầy: từ đầu file tới route quầy đầu tiên SAU hai hàm (GET / danh sách mã — không thuộc /api/kh).
  ['server/routes/signup-codes.js', '', "router.get('/', authenticate", /code: '([A-Z][A-Z0-9_]+)'/g],
  // v31 (DOI-DIEM-1): cửa quà gọi utils/doiQua.js — mã ở bảng LOI của file đó (trừ QUA_KHONG_GIAO_DUOC: cửa giao quà chỉ ở quầy; PIN_KHONG_HOP_LE có sẵn).
  ['server/utils/doiQua.js', 'const LOI = {', '  QUA_KHONG_GIAO_DUOC', /^\s+([A-Z][A-Z0-9_]+): \[/gm],
  // v37 (THONG-BAO-1 — viết v27, máy ghi tạm v37 khi ghép main ed47b492): cửa máy nhận thông báo — handler ở routes/kh/thietBi.js (mã qua bao(res, …))
  ['server/routes/kh/thietBi.js', '', null, /bao\(res, '([A-Z][A-Z0-9_]+)'/g],
];

async function main() {
  const md = doc('HOP_DONG_API_KH.md');
  let HD = null;
  try { HD = JSON.parse(cat(md, '<!-- HOP_DONG_MAY_DOC -->', '<!-- HET HOP_DONG_MAY_DOC -->').replace(/^[\s\S]*?```json/, '').replace(/```[\s\S]*$/, '')); } catch { HD = null; }
  console.log('\nTHỬ HỢP ĐỒNG /api/kh — HOP_DONG_API_KH.md khớp code');
  k('đọc được khối HOP_DONG_MAY_DOC (JSON có phien_ban, cua[], ma_loi[])', !!HD && Number.isInteger(HD.phien_ban) && Array.isArray(HD.cua) && Array.isArray(HD.ma_loi));
  if (!HD) return ket(null);
  const MA = new Set(HD.ma_loi);
  const ten = (c) => `${c.pt} ${c.duong}`;

  // ── 6. Phần chữ ────────────────────────────────────────────────────────
  muc('[H] phần chữ khớp phần máy đọc');
  const pb = (md.match(/^PHIEN_BAN: (\d+)$/m) || [])[1];
  k(`PHIEN_BAN: ${pb} = phien_ban ${HD.phien_ban}`, Number(pb) === HD.phien_ban);
  k(`nhật ký có dòng "- v${HD.phien_ban} ·"`, new RegExp(`^- v${HD.phien_ban} ·`, 'm').test(cat(md, '## Nhật ký')));
  // v61 (LAM-TRON-1b): cửa nhập mã bill 8 số có ở CẢ code lẫn khối máy đọc (cùng hai mã lỗi mới) — bài sửa thường: đỏ trên gốc v59
  k('v61: cửa POST /nhap-ma-bill có trong kh/index.js và khối máy đọc; ma_loi có MA_SAI_DANG, DON_DA_TICH_DIEM',
    doc('server/routes/kh/index.js').includes("router.post('/nhap-ma-bill'") && HD.cua.some((c) => ten(c) === 'POST /nhap-ma-bill')
    && ['MA_SAI_DANG', 'DON_DA_TICH_DIEM'].every((m) => HD.ma_loi.includes(m)), String(HD.phien_ban));
  {   // v61b (soát v2 — NT4): mỗi (code, câu) cửa /nhap-ma-bill trả — lấy từ code — có trong "Ghi chú v61" (dồn khoảng trắng), không chỉ mã
    const docTry = (f) => { try { return doc(f); } catch { return ''; } };
    const nb = docTry('server/routes/kh/nhapMaBill.js'), sc = docTry('server/routes/signup-codes.js'), nd = docTry('server/utils/nhanDiem.js');
    const cap = [];
    const lay = (src, re, iMa, iCau) => { for (const m of src.matchAll(re)) cap.push([m[iMa], m[iCau]]); };
    lay(nb, /loi\(\d+, '([A-Z_]+)', '([^']+)'\)/g, 1, 2);
    lay(nb, /error: '([^']+)', code: '([A-Z_]+)'/g, 2, 1);
    lay(nd, /loi\(\d+, '([A-Z_]+)', '([^']+)'\)/g, 1, 2);
    // soát v3: câu viết bằng template literal (MA_HET_HAN `... ${gio}`) — so phần chữ TRƯỚC ${ }, cả hai phía dồn khoảng trắng
    for (const src of [nb, nd]) for (const m of src.matchAll(/loi\(\d+, '([A-Z_]+)', `([^`]+)`\)/g)) cap.push([m[1], m[2].split('${')[0].trim()]);
    // mọi lời gọi loi(<số>, '<MÃ>', ...) của hai file phải đã được bắt ở trên — câu viết kiểu khác không lọt khỏi phép so
    const soGoi = [nb, nd].reduce((n, src) => n + [...src.matchAll(/loi\(\d+, '[A-Z_]+', /g)].length, 0);
    const soBat = [nb, nd].reduce((n, src) => n + [...src.matchAll(/loi\(\d+, '[A-Z_]+', (?:'[^']+'|`[^`]+`)\)/g)].length, 0);
    const ham = sc.slice(sc.indexOf('async function kiemDonCuaMa'), sc.indexOf('\n}\n', sc.indexOf('async function kiemDonCuaMa')));
    lay(ham, /code: '([A-Z_]+)', error: '([^']+)'/g, 1, 2);
    lay(sc.slice(sc.indexOf('const LY_DO_DIEM = {'), sc.indexOf('};', sc.indexOf('const LY_DO_DIEM = {'))), /^ {2}([A-Z_]+): '([^']+)'/gm, 1, 2);
    lay(sc, /LOI_RONG_AM = \{ error: '([^']+)', code: '([A-Z_]+)'/g, 2, 1);
    const v61 = cat(md, '### Ghi chú v61', '- **429').replace(/\s+/g, ' ');
    const thieu = cap.filter(([ma, cau]) => !v61.includes('`' + ma + '`') || !v61.includes(cau.replace(/\s+/g, ' ')));
    k(`v61b: mọi (mã, câu) của /nhap-ma-bill trong code có trong Ghi chú v61 (${cap.length} cặp, ≥ 20)`, cap.length >= 20 && thieu.length === 0 && soGoi === soBat,
      `gọi ${soGoi} · bắt ${soBat} · ` + thieu.map(([m, c]) => m + ' "' + c + '"').join(' · ').slice(0, 300));
  }
  const bangChu = cat(md, '## Các cửa', '## Mã lỗi');
  const thieuDong = HD.cua.filter((c) => !bangChu.includes('`' + ten(c) + '`'));
  k(`mỗi cửa của khối máy đọc có một dòng trong bảng chữ (${HD.cua.length} cửa)`, thieuDong.length === 0, thieuDong.map(ten).join(', '));
  const chuMa = cat(md, '## Mã lỗi', '## Đã hẹn');
  const thieuMa = HD.ma_loi.filter((m) => !chuMa.includes('`' + m + '`'));
  k(`mỗi mã của ma_loi có trong mục chữ "Mã lỗi" (${HD.ma_loi.length} mã)`, thieuMa.length === 0, thieuMa.join(', '));
  k('không còn dòng "Lỗi đã biết (sửa ở KH-API-2)"', !md.includes('Lỗi đã biết (sửa ở KH-API-2)'));
  k('v5: hợp đồng ghi NGUYÊN câu luật 4xx của POST /don (chủ quán duyệt 31.10)', md.includes(CAU_LUAT_4XX));
  k('v5: hợp đồng ghi dạng 409 GIA_DA_DOI có bao_gia', /`\{ error, code: "GIA_DA_DOI", bao_gia: \{/.test(md));
  // v6 (HD-KH-1): khối máy đọc ghi đủ trường mới của /don và /don/:ma (bài thử cửa chỉ kiểm trường đã ghi CÓ mặt, không kiểm ghi thiếu)
  const traCua = (duong) => HD.cua.find((c) => c.duong === duong)?.tra || [];
  const thieuV6 = [...['cach_tra', 'giu_vi', 'con_lai'].flatMap((f) => [['/don', 'data[].' + f], ['/don/:ma', 'don.' + f]]),
    ...['loai', 'trai', 'phai', 'dam', 'gach', 'ghi_chu'].map((f) => ['/don/:ma', 'don.hoa_don[].' + f])].filter(([d, f]) => !traCua(d).includes(f));
  k('v6: khối máy đọc ghi đủ cach_tra / giu_vi / con_lai (cả /don, /don/:ma) và hoa_don[] 6 trường', thieuV6.length === 0, thieuV6.map((x) => x.join(' ')).join(', '));
  // v12 (KH-TOMTAT-1): khối máy đọc ghi đủ 6 trường tóm tắt (cả /don, /don/:ma) + hợp đồng có mục chữ "Ghi chú v12"
  const thieuV12 = ['kenh', 'cach_nhan', 'tra', 'so_mon', 'mon_dau', 'giam'].flatMap((f) => [['/don', 'data[].' + f], ['/don/:ma', 'don.' + f]]).filter(([d, f]) => !traCua(d).includes(f));
  k('v12: khối máy đọc ghi đủ kenh / cach_nhan / tra / so_mon / mon_dau / giam (cả /don, /don/:ma)', thieuV12.length === 0, thieuV12.map((x) => x.join(' ')).join(', '));
  // v14 (HUY-1): đơn bị huỷ — số đã hoàn vào tài khoản + nhãn lý do (cả /don, /don/:ma) + mục chữ "Ghi chú v14"
  const thieuV14 = ['hoan_vao_tai_khoan', 'ly_do_huy'].flatMap((f) => [['/don', 'data[].' + f], ['/don/:ma', 'don.' + f]]).filter(([d, f]) => !traCua(d).includes(f));
  k('v14: khối máy đọc ghi đủ hoan_vao_tai_khoan / ly_do_huy (cả /don, /don/:ma) + mục "Ghi chú v14"', thieuV14.length === 0
    && /### Ghi chú v14/.test(md) && ['hoan_vao_tai_khoan', 'ly_do_huy'].every((f) => (md.split('### Ghi chú v14')[1] || '').slice(0, 1500).includes('`' + f)),
  thieuV14.map((x) => x.join(' ')).join(', '));
  k('v12: hợp đồng có mục "Ghi chú v12" ghi đủ 6 trường',/### Ghi chú v12/.test(md) && ['kenh', 'cach_nhan', 'tra[]', 'so_mon', 'mon_dau', 'giam'].every((f) => cat(md, '### Ghi chú v12', '### Ghi chú v11').includes('`' + f)));
  // v16 (QC-APP-1): cửa /quang-cao — khối máy đọc ghi đủ 10 trường + bay_gio, mục chữ "Ghi chú v16" nhắc từng trường, nhật ký có dòng v16
  const thieuV16 = ['bay_gio', ...['id', 'chu_dai', 'tieu_de', 'phu', 'chu_nut', 'dich', 'ma_mon', 'tu_gio', 'den_gio', 'uu_tien'].map((f) => 'data[].' + f)].filter((f) => !traCua('/quang-cao').includes(f));
  const ghiV16 = cat(md, '### Ghi chú v16', '### Ghi chú v14');
  k('v16: khối máy đọc ghi đủ bay_gio + 10 trường của data[] (/quang-cao), token: false; mục "Ghi chú v16" nhắc từng trường + "gio_vang"',
    thieuV16.length === 0 && HD.cua.find((c) => c.duong === '/quang-cao')?.token === false && ghiV16.length > 0
    && ['chu_dai', 'tieu_de', 'phu', 'chu_nut', 'dich', 'ma_mon', 'tu_gio', 'den_gio', 'uu_tien', 'gio_vang'].every((f) => ghiV16.includes('`' + f) || ghiV16.includes(f + '`') || ghiV16.includes('"' + f + '"'))
    && /^- v16 ·/m.test(cat(md, '## Nhật ký')), thieuV16.join(', '));
  // v17 (KH-NAP-1): cửa /goi-nap (không token, 4 trường) + /vi (có token, 8 trường), mục chữ "Ghi chú v17", nhật ký có dòng v17
  const thieuV17 = [...['ma', 'ten', 'tra', 'vao'].map((f) => ['/goi-nap', 'data[].' + f]),
    ...['trang', 'con_nua', ...['ngay', 'loai', 'so_tien', 'thuong', 'ma_don', 'ghi_chu'].map((f) => 'data[].' + f)].map((f) => ['/vi', f])].filter(([d, f]) => !traCua(d).includes(f));
  k('v17: khối máy đọc ghi đủ /goi-nap (token: false, 4 trường) + /vi (token: true, 8 trường); có mục "Ghi chú v17" + dòng nhật ký v17',
    thieuV17.length === 0 && HD.cua.find((c) => c.duong === '/goi-nap')?.token === false && HD.cua.find((c) => c.duong === '/vi')?.token === true
    && /### Ghi chú v17/.test(md) && /^- v17 ·/m.test(cat(md, '## Nhật ký')), thieuV17.map((x) => x.join(' ')).join(', '));
  // v41 (WALLET-1 — viết v27, máy ghi tạm v37; chat bàn 47 gộp sau XOA-TK-1 v40 → v41): cửa trả TỆP — khối máy đọc ghi `GET /the-vi` (token: true, tep = kiểu .pkpass, tra rỗng), mã THE_VI_CHUA_CAI trong ma_loi,
  // có mục "Ghi chú v41" + dòng nhật ký v41 + PHIEN_BAN ≥ 41, và WALLET-1 không còn ở "Đã hẹn". ĐỎ trên hợp đồng gốc (v40 chưa có cửa này).
  const cuaTheVi = HD.cua.find((c) => c.pt === 'GET' && c.duong === '/the-vi');
  k('v41: khối máy đọc ghi GET /the-vi (token: true, tep application/vnd.apple.pkpass, tra rỗng) + THE_VI_CHUA_CAI trong ma_loi; có "Ghi chú v41" + dòng nhật ký v41; PHIEN_BAN ≥ 41; "Đã hẹn" hết WALLET-1',
    cuaTheVi?.token === true && cuaTheVi?.tep === 'application/vnd.apple.pkpass' && (cuaTheVi?.tra || []).length === 0 && HD.ma_loi.includes('THE_VI_CHUA_CAI')
    && /### Ghi chú v41 — thẻ hội viên/.test(md) && /^- v41 · [^\n]*WALLET-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 41 && !/WALLET-1 — thẻ hội viên/.test(cat(md, '## Đã hẹn', '## Phần máy đọc')), JSON.stringify(cuaTheVi || null));
  // v43 (ANH-APP-1): `anh` ở /hang, /goi-nap, /qua; /menu thêm nhom_ds[] + o_co_dinh; cửa mới GET /quan (token: false, 5 trường); "Ghi chú v43" mang NGUYÊN TẮC
  // chủ quán ("App tự thấy, KHÔNG cần App sửa code"); dòng nhật ký v43 ANH-APP-1; PHIEN_BAN ≥ 43. ĐỎ trên hợp đồng gốc (v41).
  const thieuV43 = [['/hang', 'data[].anh'], ['/goi-nap', 'data[].anh'], ['/qua', 'data[].anh'], ...['ma', 'ten', 'anh', 'thu_tu'].map((f) => ['/menu', 'nhom_ds[].' + f]),
    ...['tat_ca', 'nap', 'the'].map((f) => ['/menu', 'o_co_dinh.' + f]), ...['ten', 'dia_chi', 'dien_thoai', 'zalo', 'email'].map((f) => ['/quan', f])].filter(([d, f]) => !traCua(d).includes(f));
  k('v43: khối máy đọc ghi anh (/hang, /goi-nap, /qua), nhom_ds[] + o_co_dinh (/menu), GET /quan token: false 5 trường; "Ghi chú v43" có NGUYÊN TẮC chủ quán; nhật ký v43 ANH-APP-1; PHIEN_BAN ≥ 43',
    thieuV43.length === 0 && HD.cua.find((c) => c.duong === '/quan')?.token === false && /### Ghi chú v43 — [^\n]*\n\*\*NGUYÊN TẮC[^\n]*KHÔNG cần App sửa code/.test(md)
    && /^- v43 · [^\n]*ANH-APP-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 43, thieuV43.map((x) => x.join(' ')).join(', '));
  // v45 (QUAN-TT-1): GET /quan thêm ban_do (khối máy đọc + dòng bảng); "Ghi chú v45" nói ban_do + tích "Hiện trên web"; nhật ký v45 QUAN-TT-1; PHIEN_BAN ≥ 45.
  // ĐỎ trên hợp đồng gốc (v44). Cửa thật trả đủ ban_do: ca I2 "GET /quan → 200, đủ 6 trường" (tự gọi theo khối máy đọc).
  const dongQuan = (md.split('\n').find((l) => l.startsWith('| `GET /quan`')) || '');
  const ghiV45 = cat(md, '### Ghi chú v45 —', '\n### ');
  k('v45: khối máy đọc GET /quan có ban_do; dòng bảng /quan nhắc ban_do; "Ghi chú v45" nói ban_do + "Hiện trên web"; nhật ký v45 QUAN-TT-1; PHIEN_BAN ≥ 45',
    traCua('/quan').includes('ban_do') && /ban_do/.test(dongQuan) && ghiV45.includes('`ban_do`') && ghiV45.includes('Hiện trên web')
    && /^- v45 · [^\n]*QUAN-TT-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 45, `${JSON.stringify(traCua('/quan'))} · v${HD.phien_ban}`);
  // v46 (XOA-TB-1): GET /toi/truoc-khi-xoa thêm qua_hien_vat_cho_nhan (khối máy đọc + dòng bảng); "Ghi chú v46" nói trường + xoá tài khoản xoá mọi máy
  // nhận thông báo; câu DELETE /thiet-bi của "Ghi chú v38" nhắc điều đó; nhật ký v46 XOA-TB-1; PHIEN_BAN ≥ 46. ĐỎ trên hợp đồng gốc (v45). Cửa thật trả đủ trường:
  // ca tự gọi theo khối máy đọc (mục I).
  const dongTruocXoa = (md.split('\n').find((l) => l.startsWith('| `GET /toi/truoc-khi-xoa`')) || '');
  const ghiV46 = cat(md, '### Ghi chú v46 —', '\n### ');
  k('v46: khối máy đọc + dòng bảng /toi/truoc-khi-xoa có qua_hien_vat_cho_nhan; "Ghi chú v46" nói trường + "máy nhận thông báo"; Ghi chú v38 nhắc xoá tài khoản;'
    + ' nhật ký v46 XOA-TB-1; PHIEN_BAN ≥ 46',
  traCua('/toi/truoc-khi-xoa').includes('qua_hien_vat_cho_nhan') && dongTruocXoa.includes('qua_hien_vat_cho_nhan') && ghiV46.includes('`qua_hien_vat_cho_nhan`')
    && ghiV46.includes('máy nhận thông báo') && /xoá tài khoản/.test(cat(md, '### Ghi chú v38', '\n### ')) && /^- v46 · [^\n]*XOA-TB-1/m.test(cat(md, '## Nhật ký'))
    && HD.phien_ban >= 46, `${JSON.stringify(traCua('/toi/truoc-khi-xoa'))} · v${HD.phien_ban}`);
  // v47 (QUAN-TT-2; đánh lại từ v46 lúc gộp, sau XOA-TB-1): GET /quan thêm 6 ô pháp lý (khối máy đọc + dòng bảng); "Ghi chú v47" nhắc từng trường + null; nhật ký v47 QUAN-TT-2; PHIEN_BAN ≥ 47.
  // ĐỎ trên hợp đồng gốc (v46). Cửa thật trả đủ: I2 tự gọi /quan theo khối máy đọc.
  const PHAP_LY_V47 = ['ten_ho_kd', 'so_dkhkd', 'ngay_cap_dkhkd', 'noi_cap_dkhkd', 'ma_so_thue', 'nguoi_dai_dien'];
  const ghiV47 = cat(md, '### Ghi chú v47 —', '\n### ');
  const thieuV47 = PHAP_LY_V47.filter((f) => !traCua('/quan').includes(f) || !dongQuan.includes(f) || !ghiV47.includes('`' + f + '`'));
  k('v47: khối máy đọc + dòng bảng GET /quan + "Ghi chú v47" có đủ 6 ô pháp lý; ghi chú nói null; nhật ký v47 QUAN-TT-2; PHIEN_BAN ≥ 47',
    thieuV47.length === 0 && ghiV47.includes('`null`') && /^- v47 · [^\n]*QUAN-TT-2/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 47,
    `thiếu: ${thieuV47.join(', ')} · v${HD.phien_ban}`);
  // v49 (THONG-BAO-KM-1 bước 1; viết v48, chốt v49 lúc gộp 11.12): ba cửa hộp tin đúng token (/thong-bao có, /chung + /:id/cham không) + `tra` chốt; "Ghi chú v49" đủ ý (hai công tắc,
  // khuyen_mai ngoài aps, mo lạ → Trang chủ, 404 khi công tắc quán tắt, chung trần /menu); nhật ký v49 THONG-BAO-KM-1; PHIEN_BAN ≥ 49. ĐỎ trên hợp đồng gốc (v48).
  const cuaHop = { '/thong-bao': ['GET', true, 'data[].mo'], '/thong-bao/chung': ['GET', false, 'data[].mo'], '/thong-bao/:id/cham': ['POST', false, null] };
  const thieuHop = Object.entries(cuaHop).filter(([d, [pt, tk, f]]) => { const c = HD.cua.find((x) => x.duong === d && x.pt === pt); return !c || c.token !== tk || (f && !c.tra?.includes(f)); }).map(([d]) => d);
  const ghiV49 = cat(md, '### Ghi chú v49 —', '\n### ');
  const thieuChuV49 = ['uu_dai', 'don_hang', 'nen_tang', '"khuyen_mai"', 'NGOÀI `aps`', 'mở Trang chủ', 'KHONG_TIM_THAY', 'QUA_NHIEU_LAN', '`/menu`'].filter((f) => !ghiV49.includes(f));
  k('v49: ba cửa hộp tin đúng token + `tra`; "Ghi chú v49" đủ ý (hai công tắc, khuyen_mai ngoài aps, mo lạ → Trang chủ, 404, trần /menu); nhật ký v49 THONG-BAO-KM-1; PHIEN_BAN ≥ 48',
    thieuHop.length === 0 && thieuChuV49.length === 0 && /^- v49 · [^\n]*THONG-BAO-KM-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 49,
    `${[...thieuHop, ...thieuChuV49].join(', ')} · v${HD.phien_ban}`);
  // v52 (NHAN-MON-1; viết v48, chat đánh lại v52 lúc gộp 11.12): GET /menu mỗi món thêm nhan[] { ma, ten, mau, mau_chu } (khối máy đọc + dòng bảng); "Ghi chú v52" nói
  // tối đa 2 + Mới tự động + giữ `moi`; nhật ký v52 NHAN-MON-1; PHIEN_BAN ≥ 52. ĐỎ trên hợp đồng gốc (v51). Cửa thật trả nhan: I2 tự gọi /menu theo khối máy đọc.
  const dongMenu = (md.split('\n').find((l) => l.startsWith('| `GET /menu`')) || '');
  const ghiV52 = cat(md, '### Ghi chú v52 —', '\n### ');
  // Bổ sung 11.12 (thư App KH 11.12b): nhan[] có `ma` cố định — Ghi chú v52 kê đủ 4 mã + `ma: null` cho nhãn tự thêm + đổi tên không đổi `ma`.
  k('v52: khối máy đọc + dòng bảng GET /menu có nhan[] { ma, ten, mau, mau_chu }; "Ghi chú v52" nói tối đa 2, "Mới" tự động, giữ `moi`, 4 mã cố định'
    + ' moi / hot / ban_chay / dac_biet, `ma: null`, đổi tên không đổi `ma`; nhật ký v52 NHAN-MON-1; PHIEN_BAN ≥ 52',
  traCua('/menu').includes('data[].nhan') && dongMenu.includes('nhan[] { ma, ten, mau, mau_chu }') && /tối đa 2/.test(ghiV52) && ghiV52.includes('"Mới" tự động')
    && ghiV52.includes('`moi`') && ['moi', 'hot', 'ban_chay', 'dac_biet'].every((m) => ghiV52.includes('`"' + m + '"`')) && ghiV52.includes('`ma: null`')
    && /đổi tên hiển thị KHÔNG đổi `ma`/.test(ghiV52) && /^- v52 · [^\n]*NHAN-MON-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 52,
  `${JSON.stringify(traCua('/menu'))} · v${HD.phien_ban}`);
  // v53 (THONG-BAO-KM-2; viết v50, chat đánh lại v53 lúc gộp 11.12): cửa mã săn sale KHÔNG token + `tra` đúng 4 trường; "Ghi chú v53" đủ ý (ma:<MÃ>, không mã riêng, ma_giam, con_luot null,
  // trần /menu); nhật ký v53 THONG-BAO-KM-2; PHIEN_BAN ≥ 53. ĐỎ trên hợp đồng gốc (v52).
  const cuaSan = HD.cua.find((x) => x.duong === '/ma-san-sale' && x.pt === 'GET');
  const ghiV53 = cat(md, '### Ghi chú v53 —', '\n### ');
  const thieuChuV53 = ['`ma:<MÃ>`', 'mã riêng', '`ma_giam`', '`null`', 'QUA_NHIEU_LAN', '`/menu`', 'hộp tin'].filter((f) => !ghiV53.includes(f));
  k('v53: GET /ma-san-sale không token, `tra` đúng 4 trường; "Ghi chú v53" đủ ý; nhật ký v53 THONG-BAO-KM-2; PHIEN_BAN ≥ 53',
    !!cuaSan && cuaSan.token === false && JSON.stringify(cuaSan.tra) === JSON.stringify(['data[].ma', 'data[].mo_ta', 'data[].het_han', 'data[].con_luot'])
    && thieuChuV53.length === 0 && /^- v53 · [^\n]*THONG-BAO-KM-2/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 53,
    `${JSON.stringify(cuaSan)} · thiếu: ${thieuChuV53.join(', ')} · v${HD.phien_ban}`);
  // v55 (CO-LY-1; viết v48, chat đánh lại v55 lúc gộp 11.12): /menu thêm data[].co, báo giá thêm dong[].co (khối máy đọc + dòng bảng), mã CO_KHONG_BAN (ma_loi + mục chữ);
  // "Ghi chú v55" nói co null cho món một cỡ + cỡ Thường đứng đầu; nhật ký v55 CO-LY-1; PHIEN_BAN ≥ 55. ĐỎ trên hợp đồng gốc (v54). Cửa thật trả đủ: mục I tự gọi.
  const ghiV55 = cat(md, '### Ghi chú v55 —', '\n### ');
  const dongMenuCo = (md.split('\n').find((l) => l.startsWith('| `GET /menu`')) || '');
  const dongBaoGia = (md.split('\n').find((l) => l.startsWith('| `POST /gio/bao-gia`')) || '');
  k('v55: khối máy đọc /menu có data[].co + bao-gia có dong[].co; dòng bảng /menu nhắc `co`, bao-gia nhận `co?`; CO_KHONG_BAN trong ma_loi; "Ghi chú v55" nói'
    + ' `co: null` + cỡ Thường đầu; nhật ký v55 CO-LY-1; PHIEN_BAN ≥ 55',
  traCua('/menu').includes('data[].co') && traCua('/gio/bao-gia').includes('dong[].co') && dongMenuCo.includes('`co`') && dongBaoGia.includes('co?')
    && HD.ma_loi.includes('CO_KHONG_BAN') && ghiV55.includes('`co: null`') && ghiV55.includes('`CO_KHONG_BAN`') && /Thường[\s\S]{0,40}ĐẦU/.test(ghiV55)
    && /^- v55 · [^\n]*CO-LY-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 55, `${JSON.stringify(traCua('/gio/bao-gia'))} · v${HD.phien_ban}`);
  // v56 (KH-CO-2): /don/:ma thêm don.mon[].co (khối máy đọc + dòng bảng); /menu co[].uu_dai ghi bằng chữ (co null ở món một cỡ — không vào `tra`, phép
  // "mảng không rỗng" của mục I sẽ đỏ oan); "Ghi chú v56" nói gia_hang KHÔNG gồm Giờ vàng + pt so với giá cỡ; nhật ký v56 KH-CO-2. ĐỎ trên hợp đồng gốc (v55).
  const ghiV56 = cat(md, '### Ghi chú v56 —', '\n### ');
  const dongDonMa = (md.split('\n').find((l) => l.startsWith('| `GET /don/:ma`')) || '');
  const thieuChuV56 = ['`co[].uu_dai`', '`co[].gia_hang`', 'KHÔNG gồm Giờ vàng', '`pt`', '`co[].gia`', '`mon[]`', '`null`', '`topping[]`'].filter((f) => !ghiV56.includes(f));
  k('v56: khối máy đọc /don/:ma có don.mon[].co; dòng bảng /menu nhắc co[].uu_dai, /don/:ma có `co` trong mon[]; "Ghi chú v56" đủ ý; nhật ký v56 KH-CO-2; PHIEN_BAN ≥ 56',
    traCua('/don/:ma').includes('don.mon[].co') && dongMenuCo.includes('`co[].uu_dai`') && dongDonMa.includes('mon[] { ma, ten, co,') && thieuChuV56.length === 0
    && /^- v56 · [^\n]*KH-CO-2/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 56, `thiếu: ${thieuChuV56.join(', ')} · v${HD.phien_ban}`);
  // v56 bổ sung (thư App KH 12.12 — GHI THÊM trường CÓ SẴN, không đổi hành vi): khối máy đọc ghi đúng tên trường của /voucher data[], /diem history[],
  // /nhan-ma-bill data, /menu topping_toi_da_phan, /toi khach.hoa_don (mục I gọi cửa thật → trường ghi mà code không trả thì ĐỎ); KHÔNG ghi data[].valid_to
  // của /voucher (diemKhach.js bỏ valid_to khỏi dòng — chỉ ma_khach_moi[] có); câu pos_kh_dong_y.phien_ban + lời CHUA_DONG_Y mới. ĐỎ trên hợp đồng gốc.
  const canV56b = [...['code', 'reward_name', 'discount_type', 'discount_value', 'expires_at', 'status', 'min_order', 'giam_ship'].map((f) => ['/voucher', 'data[].' + f]),
    ...['id', 'type', 'points', 'order_id', 'expires_at', 'reason', 'created_at'].map((f) => ['/diem', 'history[].' + f]),   // soát vòng 2: đủ 7 cột diemKhach.js đọc
    ...['voucher_code', 'discount_type', 'discount_value', 'mo_ta'].map((f) => ['/nhan-ma-bill', 'data.' + f]), ['/menu', 'topping_toi_da_phan'], ['/toi', 'khach.hoa_don']];
  const thieuV56b = canV56b.filter(([d, f]) => !traCua(d).includes(f)).map((x) => x.join(' '));
  const CAU_DONG_Y_MOI = 'Để tiếp tục, bạn cần đọc và đồng ý Chính sách riêng tư và Điều kiện giao dịch chung của quán';
  k('v56 bổ sung: khối máy đọc có /voucher data[] 8 trường, /diem history[] 7 trường, /nhan-ma-bill data 4 trường, /menu topping_toi_da_phan, /toi khach.hoa_don;'
    + ' KHÔNG có /voucher data[].valid_to; "Ghi chú v56" có câu `pos_kh_dong_y.phien_ban` MỘT số chung; lời CHUA_DONG_Y mới trong hợp đồng, không còn lời cũ',
  thieuV56b.length === 0 && !traCua('/voucher').includes('data[].valid_to') && ghiV56.includes('`pos_kh_dong_y.phien_ban` là MỘT số chung cho Chính sách riêng tư + Điều kiện giao dịch chung')
    && md.includes(CAU_DONG_Y_MOI) && !md.includes('"Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán"'), `thiếu: ${thieuV56b.join(', ')}`);
  // v70 (KH-THEM-TT-1 — số ghép lúc gộp: SUA-TIEN-1 v67, KHOA-KH-1 v68, CT-1b v69): khối máy đọc có /menu data[].uu_dai_dot, /voucher data[].nguon, /don/:ma don.da_tra_sau_hoan
  // (mục I gọi cửa thật → ghi mà code không trả thì ĐỎ); co[].uu_dai_dot + giao.nguoi_nhan / sdt_nhan_che ghi bằng chữ (null hợp lệ / giao null ở đơn không giao);
  // dòng bảng /menu + /don/:ma nhắc trường mới; "Ghi chú v70" đủ ý; nhật ký v70 KH-THEM-TT-1; PHIEN_BAN ≥ 70. ĐỎ trên hợp đồng gốc (v66).
  const ghiV67 = cat(md, '### Ghi chú v70 —', '\n### ');
  const dongMenuV67 = (md.split('\n').find((l) => l.startsWith('| `GET /menu`')) || '');
  const dongDonMaV67 = (md.split('\n').find((l) => l.startsWith('| `GET /don/:ma`')) || '');
  const thieuV67 = [...[['/menu', 'data[].uu_dai_dot'], ['/voucher', 'data[].nguon'], ['/don/:ma', 'don.da_tra_sau_hoan']].filter(([d, f]) => !traCua(d).includes(f)).map((x) => x.join(' ')),
    ...['`uu_dai_dot`', '`co[].uu_dai_dot`', 'KHÔNG BAO GIỜ là Giờ vàng', '`giao.nguoi_nhan`', '`giao.sdt_nhan_che`', '`096****555`', '`da_tra_sau_hoan`', '`hoan_ngoai[]`',
      '`diem_thu_hoi`', '`diem_co`', '`nhan_uu_dai`', 'giá lưu trong đơn', '`nguon`',
      // soát vòng 1: da_tra_sau_hoan trừ MỌI cách hoàn có duyệt (hoanNgoaiDaGhi không lọc cach) — hoan_ngoai[] bỏ vao_vi, phần đó ở hoan_vao_tai_khoan
      'MỌI khoản hoàn có duyệt', 'vào tài khoản', '`hoan_vao_tai_khoan`',
      // chủ quán 25.12: ghi chú dòng diem_thu_hoi đúng chữ này (App KH hiện nguyên)
      'ghi_chu: "Đã trừ sẵn trong số Cộng đơn này"'].filter((f) => !ghiV67.includes(f)),
    ...(dongMenuV67.includes('`uu_dai_dot`') ? [] : ['dòng bảng /menu']), ...(['da_tra_sau_hoan', 'nguoi_nhan', 'sdt_nhan_che', 'nhan_uu_dai'].every((f) => dongDonMaV67.includes(f)) ? [] : ['dòng bảng /don/:ma'])];
  k('v70: khối máy đọc /menu uu_dai_dot, /voucher nguon, /don/:ma da_tra_sau_hoan; dòng bảng /menu + /don/:ma có trường mới; "Ghi chú v70" đủ ý; nhật ký v70 KH-THEM-TT-1; PHIEN_BAN ≥ 70',
    thieuV67.length === 0 && /^- v70 · [^\n]*KH-THEM-TT-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 70, `thiếu: ${thieuV67.join(', ')} · v${HD.phien_ban}`);
  // v71 (FACEID-1): 6 cửa Face ID / vân tay đúng token, 5 mã lỗi, "Ghi chú v71" nói dùng một lần + giữ khi đổi mật khẩu + TK_BI_KHOA; nhật ký. ĐỎ trên hợp đồng gốc.
  const cuaPk = { 'POST /dang-nhap/passkey/bat-dau': false, 'POST /dang-nhap/passkey/xong': false, 'POST /passkey/dang-ky/bat-dau': true, 'POST /passkey/dang-ky/xong': true, 'GET /passkey': true, 'DELETE /passkey/:id': true };
  const thieuPk = [...Object.entries(cuaPk).filter(([t, tk0]) => HD.cua.find((c) => ten(c) === t)?.token !== tk0).map(([t]) => t),
    ...['PASSKEY_HET_HAN', 'PASSKEY_SAI', 'PASSKEY_KHONG_CON', 'PASSKEY_KHONG_CO', 'PASSKEY_QUA_SO'].filter((m) => !MA.has(m)),
    ...['MỘT lần', 'GIỮ nguyên', '`TK_BI_KHOA`', 'https://tuquyduong.com'].filter((x) => !cat(md, '### Ghi chú v71', '\n### ').includes(x))];
  k('v71: 6 cửa Face ID / vân tay đúng token, 5 mã PASSKEY_*, "Ghi chú v71" đủ ý, nhật ký FACEID-1', thieuPk.length === 0 && /· FACEID-1/.test(cat(md, '## Nhật ký')), thieuPk.join(', '));
  // v74 (COMBO-1c): khoá `combo` của /menu, dạng dòng `chon` ở báo giá / đặt đơn, `thanh_phan` khi đọc lại, 6 mã COMBO_*, trả lời hai câu của App (cỡ · topping).
  const ghiV74 = cat(md, '### Ghi chú v74 —', '\n### '), dong74 = (d) => md.split('\n').find((l) => l.startsWith(`| \`${d}\` `)) || '';
  const thieuCb = [...(traCua('/menu').includes('combo') ? [] : ['khối máy đọc /menu combo']), ...['GET /menu', 'GET /don', 'GET /don/:ma', 'POST /gio/bao-gia'].filter((d) => !dong74(d).includes('Ghi chú v74')),
    ...['COMBO_KHONG_HOP_LE', 'COMBO_THIEU_O', 'COMBO_MON_KHONG_DOI', 'COMBO_MON_NGUNG', 'COMBO_KHONG_GOP', 'COMBO_CHI_VOUCHER_TIEN'].filter((m) => !MA.has(m)),
    ...['`GET /menu` → `combo[]`', 'gia_le', 'mac_dinh', 'chenh', 'gia_hang', 'het_hang', 'mua_kem', '"chon"', 'thanh_phan[]', 'co_ten', 'tich_diem', 'cỡ CỐ ĐỊNH', 'topping_toi_da_phan', 'COMBO_CHI_VOUCHER_TIEN', 'KHÔNG bao giờ có combo', 'món đó trả `co: "thuong"`', '(luôn có trong `data[]`)'].filter((c) => !ghiV74.includes(c))];
  k('v74: /menu có khoá combo, bốn dòng bảng dẫn "Ghi chú v74", 6 mã COMBO_*, ghi chú đủ trường + hai câu trả lời App, nhật ký COMBO-1c; tin đăng nhập tại quầy ghi đúng v73',
    thieuCb.length === 0 && /^- v74 · [^\n]*COMBO-1c/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 74 && /"tai_khoan"` —\n\s+v73, xem "Ghi chú v73"/.test(md), `thiếu: ${thieuCb.join(', ')} · v${HD.phien_ban}`);
  // v75 (KH-THEM-TT-2): hai trường số ở /don + /don/:ma, da_tra_sau_hoan trừ thêm phần đền; ghi chú có ví dụ số, nói rõ đơn huỷ / ví mẹ / kết thúc gói. ĐỎ trên hợp đồng gốc (v74).
  const ghiV75 = cat(md, '### Ghi chú v75 —', '\n### ');
  const thieuV75 = [...[['/don', 'data[].'], ['/don/:ma', 'don.']].flatMap(([d, t]) => ['hoan_vao_tai_khoan_mot_phan', 'den_bu'].filter((f) => !traCua(d).includes(t + f)).map((f) => `khối máy đọc ${d} ${f}`)),
    ...['GET /don', 'GET /don/:ma'].filter((d) => !['`hoan_vao_tai_khoan_mot_phan`', '`den_bu`', 'Ghi chú v75'].every((c) => dong74(d).includes(c))).map((d) => `dòng bảng ${d}`),
    ...['`hoan_vao_tai_khoan_mot_phan`', '`den_bu`', '`da_tra_sau_hoan`', 'CHƯA huỷ', 'ví mẹ', 'kết thúc gói', '55.000', '10.000', 'không âm'].filter((c) => !ghiV75.includes(c)),
    ...(/trừ thêm phần đền[^\n]*"Ghi chú v75"/.test(ghiV67) ? [] : ['Ghi chú v70 chưa trỏ sang v75']),
    // soát vòng 1 (K4): câu CŨ ở v60 / v70 thành sai từ v75 phải được SỬA, không chỉ nối thêm câu trỏ
    ...(ghiV67.includes('chưa có khoản hoàn nào → bằng') || !ghiV67.includes('chưa có khoản hoàn nào và chưa được đền → bằng') ? ['Ghi chú v70 còn câu "chưa có khoản hoàn nào → bằng da_tra"'] : []),
    ...(cat(md, '### Ghi chú v60 —', '\n### ').includes('`hoan_vao_tai_khoan_mot_phan`') ? [] : ['Ghi chú v60 chưa nhắc hoan_vao_tai_khoan_mot_phan'])];
  k('v75: /don + /don/:ma có hoan_vao_tai_khoan_mot_phan, den_bu (khối máy đọc + dòng bảng); "Ghi chú v75" đủ ý + ví dụ số; Ghi chú v70 trỏ v75; nhật ký KH-THEM-TT-2; PHIEN_BAN ≥ 75',
    thieuV75.length === 0 && /^- v75 · [^\n]*KH-THEM-TT-2/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 75, `thiếu: ${thieuV75.join(', ')} · v${HD.phien_ban}`);
  // v23 (KH-MUA-2): 3 cửa giao (cai-dat không token; dia-chi, bao-phi có token), `giao` trong /don + /don/:ma, CHUA_GIAO bỏ khỏi ma_loi,
  // mục chữ "Ghi chú v23" nhắc từng trạng thái giao + chu_khong_hoan, nhật ký có dòng v23
  const cuaGiao = { '/giao/cai-dat': false, '/giao/dia-chi': true, '/giao/bao-phi': true };
  const thieuV22 = [...Object.entries(cuaGiao).filter(([d, t]) => HD.cua.find((c) => c.duong === d)?.token !== t).map(([d]) => d),
    ...[['/don', 'data[].giao'], ['/don/:ma', 'don.giao']].filter(([d, f]) => !traCua(d).includes(f)).map((x) => x.join(' ')),
    ...(MA.has('CHUA_GIAO') ? ['ma_loi còn CHUA_GIAO'] : [])];
  const ghiV22 = cat(md, '### Ghi chú v23', '### Ghi chú v20');
  const thieuChuV22 = ['cho_tra', 'cho_quan_nhan', 'dang_pha', 'tim_tai_xe', 'co_tai_xe', 'dang_giao', 'da_giao', 'giao_loi', 'da_huy', 'chu_khong_hoan', 'ma_bao_phi']
    .filter((f) => !ghiV22.includes('`' + f));
  k('v23: 3 cửa giao đúng token, `giao` ở /don + /don/:ma, ma_loi không còn CHUA_GIAO; "Ghi chú v23" nhắc đủ trạng thái giao; nhật ký có dòng v23',
    thieuV22.length === 0 && thieuChuV22.length === 0 && /^- v23 ·/m.test(cat(md, '## Nhật ký')), [...thieuV22, ...thieuChuV22].join(', '));
  // v25 (ANH-MON-2): `khach.co_pin` ở GET /toi (khối máy đọc + dòng bảng chữ + mục "Ghi chú v25"), cỡ ảnh món mới ở "Ghi chú v21", nhật ký có dòng v25
  const ghiV25 = cat(md, '### Ghi chú v25', '### Ghi chú v22');
  const ghiV21 = cat(md, '### Ghi chú v21', '### Ghi chú v4');
  const dongToi = bangChu.split('\n').find((l) => l.includes('`GET /toi`')) || '';
  k('v25: /toi ghi khach.co_pin (khối máy đọc + dòng bảng chữ) và KHÔNG ghi pin_code / băm; nhật ký có dòng v25; PHIEN_BAN ≥ 25',
    traCua('/toi').includes('khach.co_pin') && dongToi.includes('co_pin') && !traCua('/toi').some((d) => /pin_code|pin_sai|pin_khoa/.test(d)) && /^- v25 ·/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 25,
    `${traCua('/toi').includes('khach.co_pin')} · ${dongToi.includes('co_pin')} · v${HD.phien_ban}`);
  // v40 (XOA-TK-1 — viết v27, máy ghép tạm v37, chat bàn 47 gộp sau DONG-Y-1 v39 → v40): hai cửa xoá tài khoản đúng tên chốt + 3 mã lỗi + "Ghi chú v40" + nhật ký; mục "Đã hẹn" không còn khối XOA-TK-1 chi tiết
  const ghiV40 = cat(md, '### Ghi chú v40', '### Ghi chú v39');
  const cuaV40 = ['GET /toi/truoc-khi-xoa', 'POST /toi/xoa-tai-khoan'].filter((c) => !HD.cua.some((x) => `${x.pt} ${x.duong}` === c && x.token === true));
  k('v40: cửa GET /toi/truoc-khi-xoa + POST /toi/xoa-tai-khoan (token) có trong khối máy đọc; ma_loi có XAC_NHAN_SAI / CON_DON_DANG_LAM / TK_GIA_DINH; "Ghi chú v40" nhắc'
    + ' xac_nhan, mat_khau, ma, chan; nhật ký có dòng v40; PHIEN_BAN ≥ 40',
  !cuaV40.length && ['XAC_NHAN_SAI', 'CON_DON_DANG_LAM', 'TK_GIA_DINH'].every((m) => MA.has(m)) && ['`xac_nhan`', '`mat_khau`', '`ma`', '`chan`'].every((f) => ghiV40.includes(f))
    && /^- v40 · [^\n]*XOA-TK-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 40, `thiếu cửa: ${cuaV40.join(', ') || '—'} · v${HD.phien_ban}`);
  k('v25: "Ghi chú v25" nhắc `co_pin` + ảnh món 1000 × 1000 / 200 KB; "Ghi chú v21" ghi cỡ mới và không còn "≤ 120 KB"',
    ghiV25.includes('`co_pin`') && /1000 × 1000/.test(ghiV25) && /200 KB/.test(ghiV25) && /1000 × 1000/.test(ghiV21) && /200 KB/.test(ghiV21) && !/≤ 120 KB/.test(ghiV21),
    `${ghiV25.length} · ${ghiV21.length}`);
  // v29 (DANH-GIA-1 — viết v27, đánh lại v29 khi ghép sau NGHI-LE-1 v27 + GIAO-MA-TAI-1 v28): 3 cửa đánh giá Google (token: true, đủ trường), mục "Ghi chú v29", nhật ký có dòng v29, tên cũ ở "Đã hẹn" đã bỏ
  const cuaDG = { 'GET /danh-gia': ['moi.link', 'moi.cau_moi', 'moi.moi_luc', 'moi.het_han', 'moi.da_mo'], 'POST /danh-gia/mo': ['link'], 'POST /danh-gia/da-danh-gia': [] };
  const thieuV27 = Object.entries(cuaDG).flatMap(([t, tra]) => {
    const c = HD.cua.find((x) => ten(x) === t);
    return !c ? [t] : [...(c.token !== true ? [t + ' token'] : []), ...tra.filter((f) => !(c.tra || []).includes(f)).map((f) => `${t} ${f}`)];
  });
  k('v29: 3 cửa đánh giá Google đúng token + đủ trường; có mục "Ghi chú v29" + dòng nhật ký v29 DANH-GIA-1; "Đã hẹn" không còn tên loi-moi-danh-gia; PHIEN_BAN ≥ 29',
    thieuV27.length === 0 && /### Ghi chú v29 — mời đánh giá/.test(md) && /^- v29 · [^\n]*DANH-GIA-1/m.test(cat(md, '## Nhật ký')) && !cat(md, '## Đã hẹn').includes('loi-moi-danh-gia') && HD.phien_ban >= 29, thieuV27.join(', '));
  // v32 (VI-QUA-1 — viết v27, đánh lại v32 khi ghép sau v27–v31): `qua_chao_mung` ở /toi (khach.) và /vi (cấp ngoài) — khối máy đọc + dòng bảng chữ + "Ghi chú v32" (hai loại dòng mới), QUA-1 rời "Đã hẹn"
  const ghiV32 = cat(md, '### Ghi chú v32', '### Ghi chú v26');
  const dongVi = bangChu.split('\n').find((l) => l.includes('`GET /vi`')) || '';
  const thieuV32 = [['/toi', 'khach.qua_chao_mung.so_tien'], ['/toi', 'khach.qua_chao_mung.het_han'], ['/vi', 'qua_chao_mung.so_tien'], ['/vi', 'qua_chao_mung.het_han']]
    .filter(([d, f]) => !traCua(d).includes(f)).map((x) => x.join(' '));
  k('v32: /toi + /vi ghi qua_chao_mung (khối máy đọc + dòng bảng chữ); "Ghi chú v32" nhắc `qua_chao_mung` + `qua_het_han` + `so_du_vi`; "Đã hẹn" không còn mục QUA-1 chưa làm; nhật ký v32 VI-QUA-1',
    thieuV32.length === 0 && dongToi.includes('qua_chao_mung') && dongVi.includes('qua_chao_mung') && ['`qua_chao_mung`', '`qua_het_han`', '`so_du_vi`'].every((x) => ghiV32.includes(x))
    && !/^  - QUA-1 — /m.test(cat(md, '## Đã hẹn')) && /^- v32 · [^\n]*VI-QUA-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 32,
    `${thieuV32.join(', ')} · ${dongToi.includes('qua_chao_mung')} · ${dongVi.includes('qua_chao_mung')} · ${ghiV32.length}`);
  // v33 (QUA-TANG-1): 3 cửa gift card đúng token + đủ trường, 8 mã GIFT_* trong ma_loi, "Ghi chú v33" + dòng nhật ký v33
  const canV33 = [['/gift-card', false, ['menh_gia[].ma', 'menh_gia[].ten', 'menh_gia[].khach_tra', 'menh_gia[].vao_tk']],
    ['/gift-card/da-mua', true, ['data[].ma_the', 'data[].menh_gia', 'data[].mua_luc', 'data[].trang_thai', 'data[].het_han_nhap']], ['/gift-card/nhap', true, ['vao_tk', 'so_du_vi']]];
  const thieuV33 = [...canV33.filter(([d, t, f]) => HD.cua.find((c) => c.duong === d)?.token !== t || f.some((x) => !traCua(d).includes(x))).map(([d]) => d),
    ...['GIFT_KHONG_GOP', 'GIFT_KHONG_BAN', 'GIFT_TRA_TIEN_THAT', 'GIFT_KM_HET_LUOT', 'GIFT_KHONG_CO', 'GIFT_DA_NHAP', 'GIFT_DA_HUY', 'GIFT_HET_HAN']
      .filter((m) => !MA.has(m))];
  k('v35 (máy ghi tạm v33): 3 cửa gift card đúng token + đủ trường; 8 mã GIFT_* trong ma_loi; có "Ghi chú v35" (dòng `loai: "gift"`) + nhật ký v35 QUA-TANG-1; PHIEN_BAN ≥ 35',
    thieuV33.length === 0 && /### Ghi chú v35 — gift card/.test(md) && md.includes('{ loai: "gift", ma_menh_gia, so_luong? }')
    && /^- v35 · [^\n]*QUA-TANG-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 35, thieuV33.join(', '));
  // v38 (THONG-BAO-1 — viết v27, máy ghi tạm v37, chat bàn 47 gộp sau NHU-CAU-1 v37 → v38): ba cửa /thiet-bi đều token: true, đúng `tra` chốt; "Ghi chú v38" nhắc công tắc + 10 máy + dạng tin; nhật ký v38; "Đã hẹn" không còn đặc tả cửa
  const cuaTb = { '/thiet-bi/khoa-web': ['GET', 'khoa_cong_khai'], '/thiet-bi': ['POST', 'id'], '/thiet-bi/:id': ['DELETE', 'da_xoa'] };
  const thieuTb = Object.entries(cuaTb).filter(([d, [pt, f]]) => { const c = HD.cua.find((x) => x.duong === d && x.pt === pt); return !c || c.token !== true || !c.tra?.includes(f); }).map(([d]) => d);
  const ghiTb = cat(md, '### Ghi chú v38', '### Ghi chú v37');
  const thieuChuTb = ['KHONG_TIM_THAY', 'webpush', 'p256dh', 'auth', 'ten_may', 'cho_phep', 'don_san_sang', 'aps', 'tieu_de', 'noi_dung', 'ma_don'].filter((f) => !ghiTb.includes(f));
  k('v38: ba cửa /thiet-bi token: true đúng `tra`; "Ghi chú v38" đủ ý (công tắc 404, khoá máy, tối đa 10, dạng tin); nhật ký v38 THONG-BAO-1; PHIEN_BAN ≥ 38; "Đã hẹn" hết đặc tả /thiet-bi',
    thieuTb.length === 0 && thieuChuTb.length === 0 && /10 máy/.test(ghiTb) && /^- v38 · [^\n]*THONG-BAO-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 38 && !cat(md, '## Đã hẹn', '## Phần máy đọc').includes('`POST /thiet-bi` (token)'),
    [...thieuTb, ...thieuChuTb].join(', '));
  // v39 (DONG-Y-1 — viết v27, máy ghép tạm v37, chat bàn 47 gộp sau THONG-BAO-1 v38 → v39): dong_y_phien_ban ở /toi (máy đọc + bảng chữ), dòng bảng xac-minh có dong_y_chinh_sach, "Ghi chú v39"
  // + câu giữ dòng đồng ý khi xoá tài khoản, nhật ký có dòng v39. DONG-Y-2 (v50, chủ quán duyệt 10.12): CHUA_DONG_Y đã bật → rời "Đã hẹn" lên ma_loi — ca v50 dưới.
  const ghiV37 = cat(md, '### Ghi chú v39', '### Ghi chú v38');
  const daHen = cat(md, '## Đã hẹn', '## Phần máy đọc');
  const dongXm = bangChu.split('\n').find((l) => l.includes('`POST /dang-nhap/xac-minh`')) || '';
  const thieuV37 = [
    ...(traCua('/toi').includes('khach.dong_y_phien_ban') && dongToi.includes('dong_y_phien_ban') ? [] : ['/toi dong_y_phien_ban']),
    ...(dongXm.includes('dong_y_chinh_sach') ? [] : ['xac-minh dong_y_chinh_sach']),
    ...(ghiV37.includes('`dong_y_chinh_sach`') && ghiV37.includes('`POST /toi/dong-y`') && /LỚN HƠN/.test(ghiV37) ? [] : ['Ghi chú v39']),
    ...(/GIỮ các dòng đồng ý/.test(ghiV37) ? [] : ['Ghi chú v39 giữ dòng đồng ý khi xoá tài khoản']),
    ...(/^- v39 · [^\n]*DONG-Y-1/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 39 ? [] : ['nhật ký / PHIEN_BAN v39'])];
  k('v39: /toi + bảng chữ có dong_y_phien_ban, xac-minh ghi dong_y_chinh_sach, "Ghi chú v39" + giữ dòng đồng ý khi xoá tài khoản, nhật ký v39',
    thieuV37.length === 0, thieuV37.join(', '));
  // v50 (DONG-Y-2, chủ quán duyệt 10.12): CHUA_DONG_Y bật — ma_loi + mục chữ "Mã lỗi" (ca chung ở trên), dòng bảng xac-minh + POST /don có CHUA_DONG_Y, "Ghi chú v50" nhắc
  // khoá Cài đặt dong_y_bat_buoc + 403 + hai cửa phần 1 (xac-minh, POST /don — 4 cửa phần 2 ở ca dưới), "Đã hẹn" hết CHUA_DONG_Y, nhật ký v50. ĐỎ trên hợp đồng gốc v44 (CHUA_DONG_Y còn ở "Đã hẹn").
  const ghiV50 = cat(md, '### Ghi chú v50', '\n### ');
  const dongDon = bangChu.split('\n').find((l) => l.includes('`POST /don`')) || '';
  const thieuV50 = [
    ...(MA.has('CHUA_DONG_Y') ? [] : ['ma_loi CHUA_DONG_Y']),
    ...(dongXm.includes('`CHUA_DONG_Y`') && dongDon.includes('`CHUA_DONG_Y`') ? [] : ['dòng bảng xac-minh / POST /don']),
    ...(['`dong_y_bat_buoc`', '403', '`POST /don`', '`POST /dang-nhap/xac-minh`', '`POST /toi/dong-y`', '`CAN_TEN`'].every((x) => ghiV50.includes(x)) ? [] : ['Ghi chú v50']),
    ...(!daHen.includes('CHUA_DONG_Y') ? [] : ['Đã hẹn còn CHUA_DONG_Y']),
    ...(/^- v50 · [^\n]*DONG-Y-2/m.test(cat(md, '## Nhật ký')) && HD.phien_ban >= 50 ? [] : ['nhật ký / PHIEN_BAN v50'])];
  k('v50: CHUA_DONG_Y trong ma_loi; dòng bảng xac-minh + POST /don có CHUA_DONG_Y; "Ghi chú v50" (dong_y_bat_buoc, 403, xac-minh + POST /don, CAN_TEN trước); "Đã hẹn" hết CHUA_DONG_Y; nhật ký v50',
    thieuV50.length === 0, thieuV50.join(', '));
  // DONG-Y-2 soát vòng 1: cổng CHUA_DONG_Y đứng TRƯỚC chỗ tìm đơn cũ theo khoa_gui → gửi lại khoá của đơn ĐÃ tạo vẫn 403 → "Luật 4xx" phải kể 403
  // CHUA_DONG_Y trong ngoại lệ ("4xx = chưa tạo đơn" sai cho ca này), Ghi chú v50 trỏ Luật 4xx; dòng v39 dong_y_chinh_sach không còn "TUỲ CHỌN" trần.
  const luat4xx = md.split('\n').find((l) => l.startsWith('- **Luật 4xx:**')) || '';
  const dongDyV39 = cat(md, '### Ghi chú v39', '### Ghi chú v38').split('\n').find((l) => l.includes('nhận thêm `dong_y_chinh_sach`')) || '';
  const thieuV50b = [
    ...(/TRỪ[^.]*403 `CHUA_DONG_Y`/.test(luat4xx) ? [] : ['Luật 4xx thiếu 403 CHUA_DONG_Y']),
    ...(ghiV50.includes('Luật 4xx') ? [] : ['Ghi chú v50 không trỏ Luật 4xx']),
    ...(dongDyV39 && !dongDyV39.includes('(TUỲ CHỌN,') ? [] : ['v39 dong_y_chinh_sach còn "TUỲ CHỌN" trần'])];
  k('v50: Luật 4xx kể 403 CHUA_DONG_Y là ngoại lệ (có thể đã có đơn); Ghi chú v50 trỏ Luật 4xx; v39 dong_y_chinh_sach hết "TUỲ CHỌN" trần',
    thieuV50b.length === 0, thieuV50b.join(', '));
  // DONG-Y-2 phần 2 (chủ quán 10.12 18:52): CHUA_DONG_Y chặn thêm 4 cửa + MỘT câu giải thích. Dòng bảng của 4 cửa có `CHUA_DONG_Y`; Ghi chú v50 kể 4 cửa,
  // chép ĐÚNG câu của loi.js (đọc nguồn, không viết lại), dặn App làm lại thao tác; dòng "Mọi cửa khác" hết 4 cửa; mục chữ "Mã lỗi" dòng v50 kể 4 cửa.
  const CUA4 = ['POST /nhan-diem', 'POST /nhan-ma-bill', 'POST /qua/:id/doi', 'POST /gift-card/nhap'];
  const cauLoi = (doc('server', 'routes', 'kh', 'loi.js').match(/^\s+CHUA_DONG_Y: \[403, '([^']+)'\]/m) || [])[1] || '';
  // CẢ gạch "- Mọi cửa khác" (mọi dòng nối tiếp tới gạch kế), bỏ vế "Quầy không đổi (… tại quầy …)" — soát vòng 1 phần 2: trước chỉ đọc dòng đầu.
  const khoiKhac = (ghiV50.split('\n- ').find((g) => g.startsWith('Mọi cửa khác')) || '').split('\n### ')[0];
  const dongKhac = khoiKhac.split('Quầy không đổi')[0];
  const dongMaV50 = cat(md, '## Mã lỗi', '## Đã hẹn').split('\n').find((l) => l.startsWith('Bắt buộc đồng ý Chính sách (v50)')) || '';
  const thieuV50c = [
    ...CUA4.filter((c) => !(bangChu.split('\n').find((l) => l.includes('`' + c + '`')) || '').includes('`CHUA_DONG_Y`')).map((c) => `dòng bảng ${c}`),
    ...CUA4.filter((c) => !ghiV50.includes('`' + c + '`')).map((c) => `Ghi chú v50 thiếu ${c}`),
    ...(cauLoi && ghiV50.includes(cauLoi) ? [] : [`Ghi chú v50 không chép câu loi.js "${cauLoi}"`]),
    ...(/làm lại/.test(ghiV50) ? [] : ['Ghi chú v50 không dặn "làm lại" thao tác']),
    ...(dongKhac && !/nhận điểm|nhận mã bill|đổi quà|nhập gift card/.test(dongKhac) ? [] : ['dòng "Mọi cửa khác" còn kể cửa đã chặn']),
    ...CUA4.filter((c) => !dongMaV50.includes('`' + c + '`')).map((c) => `mục Mã lỗi v50 thiếu ${c}`)];
  k('v50 phần 2: dòng bảng 4 cửa (nhận điểm, nhận mã bill, đổi quà, nhập gift card) có CHUA_DONG_Y; Ghi chú v50 kể 4 cửa + câu loi.js + "làm lại"; "Mọi cửa khác" hết 4 cửa; mục Mã lỗi kể 4 cửa',
    thieuV50c.length === 0, thieuV50c.join(', '));
  const dongGv = bangChu.split('\n').find((l) => l.includes('`GET /gio-vang`')) || '';
  k('cửa /gio-vang ghi rõ "không có suất"', /không có suất/i.test(dongGv), dongGv.slice(0, 80));

  // ── 4. Quét tĩnh route ───────────────────────────────────────────────────
  muc('[I4] route của server/routes/kh/index.js = cửa của hợp đồng');
  const src = boChuThich(doc('server', 'routes', 'kh', 'index.js'));
  // Mọi lời gọi router.<x>( — có đường chữ (mọi kiểu nháy) thì thành cửa (all / use / route cũng là cửa, phải có trong hợp đồng mới qua);
  // router.use(<hàm>) không đường (middleware, bắt 404 cuối) được phép; còn lại (đường là biến…) → cửa không đọc được → ĐỎ.
  const goiRouter = [...src.matchAll(/router\.(\w+)\(\s*(?:(['"`])([^'"`]+)\2)?/g)];
  const route = new Set(goiRouter.filter((m) => m[3]).map((m) => `${m[1].toUpperCase()} ${m[3]}`));
  // router.use không đường chỉ nhận: hàm mũi tên viết tại chỗ, hoặc tên lấy từ server/middleware/ — router con (require(...), biến) → ĐỎ.
  const laMiddleware = (ten) => new RegExp(`const \\{[^}]*\\b${ten}\\b[^}]*\\} = require\\('\\.\\./\\.\\./middleware/`).test(src);
  const useHopLe = (m) => { const a = src.slice(m.index + m[0].length).match(/^(\(|async\s*\(|([A-Za-z_]\w*)\s*\))/); return !!a && (!a[2] || laMiddleware(a[2])); };
  const khongDoc = goiRouter.filter((m) => !m[3] && !(m[1] === 'use' && useHopLe(m)));
  k('mọi router.<x>( của kh/index.js đọc được đường (chỉ router.use(<middleware | hàm mũi tên>) được không đường)', khongDoc.length === 0,
    khongDoc.map((m) => src.slice(m.index, m.index + 40)).join(' | '));
  const cua = new Set(HD.cua.map(ten));
  const la = [...route].filter((r) => !cua.has(r)), mat = [...cua].filter((c) => !route.has(c));
  k(`mọi route dưới /api/kh (${route.size}) có trong hợp đồng`, route.size > 0 && la.length === 0, la.join(', '));
  k(`mọi cửa hợp đồng có route (${cua.size})`, mat.length === 0, mat.join(', '));

  // ── 5. Quét tĩnh mã lỗi ──────────────────────────────────────────────────
  muc('[I5] mã lỗi trả ra được qua /api/kh ∈ ma_loi (nguồn: NGUON_MA)');
  for (const [f, tu, den, re] of NGUON_MA) {
    const khoi = cat(fs.existsSync(path.join(GOC, f)) ? doc(f) : '', tu, den);   // file nguồn chưa có (code gốc) → ✗ "không thấy mã nào", không sập
    const ds = [...new Set(tim(boChuThich(khoi), re))];
    const ngoai = ds.filter((m) => !MA.has(m));
    k(`${f}${tu ? ` (${tu.slice(0, 28)}…)` : ''}: ${ds.length} mã đều trong ma_loi`, ds.length > 0 && ngoai.length === 0, ngoai.join(', ') || 'không thấy mã nào — nguồn đổi chỗ?');
  }

  // ── 2–3. Gọi thật ───────────────────────────────────────────────────────
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);   // KHO-3a (Câu 1): món thử có công thức + lô — bán trừ kho POS
  // v7 (HANG-1): mọi hạng một gói 3 tháng có giá — `data[].goi[].so_thang` đòi mảng KHÔNG rỗng ở mọi hạng (gói chưa giá không hiện)
  const giaGoi = () => db.run("UPDATE pos_membership_tiers SET goi = json_array(json_object('so_thang', 3, 'gia', CAST(card_price AS INTEGER), 'bat', json('true')))");
  await giaGoi();
  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const guiMa = require(path.join(GOC, 'server', 'utils', 'guiMaKhach.js'));
  const crypto = require('crypto');
  const ky = (d) => crypto.createHmac('sha256', KHOA_PAYOS).update(Object.keys(d).sort().map((x) => `${x}=${d[x] == null ? '' : d[x]}`).join('&')).digest('hex');
  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_GIA_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: ky(data) });
  });
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;
  // v23: Ahamove giả — lấy token + báo phí 2 km / 25.000 (đủ cho POST /giao/bao-phi → 200)
  const aha = express();
  aha.use(express.json());
  aha.post('/v3/accounts/token', (req, res) => (req.body.api_key === KHOA_AHA.api ? res.json({ token: KHOA_AHA.token }) : res.status(401).json({})));
  aha.post('/v3/orders/estimates', (req, res) => (req.headers.authorization === 'Bearer ' + KHOA_AHA.token
    ? res.json([{ _id: req.body.services?.[0]?._id, data: { distance: 2, total_price: 25000 } }]) : res.status(401).json({})));
  const svAha = await new Promise((ok) => { const s = aha.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.AHAMOVE_BASE_URL = `http://127.0.0.1:${svAha.address().port}`;
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const maThay = [];   // mọi `code` thấy trong câu trả lời /api/kh
  const goi = async (method, url, body, tk) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      if (url.startsWith('/kh') && j.code) maThay.push(`${j.code} (${method} ${url})`);
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [a, b] of [['signup_enabled', '1'], ['signup_discount_type', 'percent'], ['signup_discount_value', '10'], ['nhandiem_enabled', '1'],
    ['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', '10000'], ['flash_enabled', 'false'],
    ['giao_diem_lay', JSON.stringify({ dia_chi: 'Quán mẫu, Hà Nội', lat: 21.02, lng: 105.82 })],   // v23: điểm lấy hàng để báo phí được
    ['tb_bat', '1']]) await datCaiDat(a, b);   // v37 (THONG-BAO-1): công tắc thông báo — tắt thì ba cửa /thiet-bi 404
  // v32 (VI-QUA-1): bật quà chào mừng → khách mẫu đăng ký mới (xac-minh) nhận quà THẬT qua đường đăng ký, /toi + /vi có `qua_chao_mung` khác null để thử đủ trường
  for (const [a, b] of [['qua_chao_mung_bat', '1'], ['qua_chao_mung_so_tien', '30000'], ['qua_chao_mung_so_ngay', '14']]) await datCaiDat(a, b);
  await db.run("UPDATE pos_chuong_trinh SET dang_bat = 1 WHERE ma = 'sinh_nhat'");   // v6: GET /chuong-trinh phải có ít nhất một mục để thử đủ trường
  // v17 (KH-NAP-1): GET /goi-nap phải có ít nhất một gói đang bật để thử đủ trường
  await db.run("INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by) VALUES ('Nạp mẫu', 100000, 105000, 1, 0, ?, ?, 'thu')", [getNow(), getNow()]);
  // v16: GET /quang-cao phải có ít nhất một dòng để thử đủ trường (data[].x đòi mảng KHÔNG rỗng)
  await db.run("INSERT INTO pos_quang_cao (chu_dai, tieu_de, phu, chu_nut, dich, ma_mon, kieu_ngay, cac_thu, tu_ngay, den_ngay, tu_gio, den_gio, uu_tien, bat, created_at, updated_at) VALUES ('Giảm 10% trà sáng', '', '', '', 'menu', NULL, 'hang_ngay', '', NULL, NULL, NULL, NULL, 1, 1, ?, ?)", [getNow(), getNow()]);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 50000 WHERE id = ?', [sp.id]);
  const don = async (sdt) => (await goi('POST', '/pos/orders', { items: [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }],
    payment_method: 'cash', cash_amount: 50000, ...(sdt ? { customer_phone: sdt, customer_name: 'Khách mẫu' } : {}) }, tkChu)).j.order || {};

  // Khách mẫu: đăng nhập thật qua hai cửa đầu (lấy ở vòng gọi), rồi có hạng + ví + điểm + đơn + mã bill.
  const SDT = '0936123456';
  const MAT_KHAU_MAU = 'mat-khau-mau-hop-dong';
  let tk = null, maBill = null, maDiem = null, maNhap = null, maDon = null, maDonApp = null, idQua = null, idQuaHienVat = null, maGift = null, idThietBi = null, idDiaChi = null, idTinKm = null, idPasskey = null;
  // v5: giỏ mẫu của báo giá / đặt đơn (món sp, mã = `ma` của /menu); POST /don lấy tong_da_xem từ báo giá ngay trước, cách qr → cho_tra (huỷ được).
  const gioMau = () => ({ mon: [{ ma: `${sp.sx_product_type}_${sp.sx_product_id}`, so_luong: 1, ghi_chu: 'ít đá' }], cach_nhan: 'tai_quan' });
  const datMau = async () => ({ ...gioMau(), cach_tra: 'qr', khoa_gui: 'khoa-hop-dong-' + Date.now(),
    tong_da_xem: (await goi('POST', '/kh/gio/bao-gia', gioMau(), tk)).j.tong });
  const THAN = {
    'POST /dang-nhap/xin-ma': () => ({ sdt: SDT }),
    'POST /dang-nhap/xac-minh': () => ({ sdt: SDT, ma: guiMa.layMaGiaCuoi()?.ma, ten: 'Khách mẫu', xung_ho: 'chi', dia_chi: 'Số 1 Phố Mẫu' }),
    'PUT /toi': () => ({ ten: 'Khách mẫu' }),
    'POST /toi/dong-y': () => ({ phien_ban: 1 }),   // v39 (DONG-Y-1)
    'POST /nhan-ma-bill': () => ({ ma: maBill }),
    'POST /nhan-diem': () => ({ ma: maDiem }),
    'POST /nhap-ma-bill': () => ({ ma: maNhap }),   // v61 (LAM-TRON-1b): mã 8 số của một đơn vãng lai riêng (chuanBi)
    'PUT /pin': () => ({ pin: '1234', pin_lai: '1234' }),
    'POST /gio/bao-gia': gioMau,
    'POST /don': datMau,
    'POST /don/:ma/huy': () => ({}),
    'POST /giao/bao-phi': () => ({ dia_chi: 'Số 1 Phố Mẫu, Hà Nội' }),   // v23 (KH-MUA-2)
    // v48 (SO-DIA-CHI-1; viết v46, đánh lại lúc gộp): sổ đã có "Nhà" từ lúc đăng ký → thêm "Cơ quan", sửa, rồi xoá chính nó (sổ còn "Nhà" nên dia_chi_ds[] không rỗng)
    'POST /toi/dia-chi': () => ({ ten: 'Cơ quan', chu: 'Số 9 Phố Mẫu, Hà Nội', ghi_chu: 'Để ở lễ tân' }),
    'PUT /toi/dia-chi/:id': () => ({ ghi_chu: 'Gọi trước khi tới' }),
    'POST /qua/:id/doi': () => ({ ma_bam: 'hop-dong-' + Date.now() }),   // v31 (DOI-DIEM-1)
    'POST /gift-card/nhap': () => ({ ma: maGift }),   // v33 (QUA-TANG-1): mã thẻ khách mẫu đã mua (chuanBi)
    'POST /thiet-bi': () => ({ loai: 'apns', token: 'ab'.repeat(32), ten_may: 'iPhone mẫu' }),   // v37 (THONG-BAO-1)
    'POST /thong-bao/:id/cham': () => ({ nen_tang: 'ios', tu: 'hop' }),   // v49 (THONG-BAO-KM-1)
    // v22 (MATKHAU-1): khách mẫu đặt mật khẩu lần đầu (cửa đứng SAU mọi cửa token — đặt xong token cũ hết hạn), rồi đăng nhập bằng chính mật khẩu đó.
    'PUT /mat-khau': () => ({ mat_khau_moi: MAT_KHAU_MAU }),
    'POST /dang-nhap/mat-khau': () => ({ sdt: SDT, mat_khau: MAT_KHAU_MAU }),
    // v71 (FACEID-1): máy giả ký thật — cửa đăng nhập cần một máy đã bật; cửa bật dùng máy thứ hai
    'POST /dang-nhap/passkey/xong': async () => {
      const may = mayGia();
      idPasskey = (await goi('POST', '/kh/passkey/dang-ky/xong', { tra_loi: may.tao((await goi('POST', '/kh/passkey/dang-ky/bat-dau', {}, tk)).j.tuy_chon || {}) }, tk)).j.passkey?.id || null;
      return { tra_loi: may.vao((await goi('POST', '/kh/dang-nhap/passkey/bat-dau', {})).j.tuy_chon || {}) };
    },
    'POST /passkey/dang-ky/xong': async () => ({ tra_loi: mayGia().tao((await goi('POST', '/kh/passkey/dang-ky/bat-dau', {}, tk)).j.tuy_chon || {}) }),
    'POST /toi/xoa-tai-khoan': () => ({ xac_nhan: 'XOA', mat_khau: MAT_KHAU_MAU }),   // v40 (XOA-TK-1): xoá khách RIÊNG (khachXoa) — khách mẫu còn cho [I3]
  };
  // v40: khách bỏ đi cho cửa xoá — đăng ký bằng mã App (gửi giả), đặt cùng mật khẩu mẫu → token mới
  const SDT_XOA = '0936123457';
  const khachXoa = async () => {
    await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: SDT_XOA });
    const t = (await goi('POST', '/kh/dang-nhap/xac-minh', { sdt: SDT_XOA, ma: guiMa.layMaGiaCuoi()?.ma, ten: 'Khách xoá mẫu', xung_ho: 'anh' })).j.token;
    return (await goi('PUT', '/kh/mat-khau', { mat_khau_moi: MAT_KHAU_MAU }, t)).j.token;
  };
  const coDuong = (o, phan) => {
    if (!phan.length) return true;
    const [dau, ...con] = phan;
    if (o === null || typeof o !== 'object') return false;
    if (dau.endsWith('[]')) { const a = o[dau.slice(0, -2)]; return Array.isArray(a) && a.length > 0 && a.every((x) => coDuong(x, con)); }
    return dau in o && (!con.length || coDuong(o[dau], con));
  };
  const chuanBi = async () => {
    maDon = (await don(SDT)).code;   // đơn TRƯỚC khi có hạng: tiền gửi = giá gốc
    const hang = Number((await db.run("INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active) VALUES ('Mẫu', 1000, 10, 5, 9, 1)")).lastInsertRowid);
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Mẫu', 1000, NULL, ?, datetime('now', '+7 hours', '+300 days'))`, [SDT, hang, getNow()]);
    await giaGoi();
    const viSauDangKy = await db.queryOne('SELECT * FROM pos_wallets WHERE phone = ?', [SDT]);   // * : kho gốc chưa có cột qua → đỏ, không sập
    k('v32: khách mẫu đăng ký mới qua xac-minh (quà chào mừng bật 30.000) → ví có đúng 30.000 toàn quà', Number(viSauDangKy?.balance) === 30000
      && Number(viSauDangKy?.qua) === 30000, JSON.stringify(viSauDangKy || null));
    await db.run('INSERT INTO pos_wallets (phone, balance) VALUES (?, 80000) ON CONFLICT(phone) DO UPDATE SET balance = balance + 80000', [SDT]);   // v32: ví đã có quà
    // v17 (KH-NAP-1): GET /vi phải có ít nhất một dòng sổ ví để thử đủ trường (data[].x đòi mảng KHÔNG rỗng)
    await db.run(`INSERT INTO pos_balance_transactions (customer_phone, type, amount, thuong, balance_before, balance_after, order_id, payment_method, notes, created_by,
      created_at) VALUES (?, 'topup', 80000, 0, 0, 80000, NULL, 'cash', NULL, 'thu', ?)`, [SDT, getNow()]);
    maBill = (await don()).signup_code;
    maDiem = (await don()).signup_code;
    maNhap = (await don()).signup_code;
    // VOUCHER-2 Q11(a) (chủ quán Q2 11.11 + Q9 12.11): nhận mã bill phát voucher theo MẪU (y cấu hình trên: 10 % cả đơn) và chỉ cho tài khoản tạo SAU
    // lúc in bill — khách mẫu đăng nhập trước khi có bill, nên ghi giờ in của mã bill mẫu = giờ tạo tài khoản (cùng giây vẫn nhận).
    await datCaiDat('signup_mau_voucher_id', Number((await db.run(`INSERT INTO pos_mau_voucher (ten, kieu, gia_tri, tran, don_toi_thieu, ap_dung, han_ngay,
      chinh_chu, bat, tao_luc) VALUES ('Khách mới mẫu', 'phan_tram', 10, 0, 0, 'tat_ca', 30, 0, 1, ?)`, [getNow()])).lastInsertRowid));
    await db.run('UPDATE pos_signup_codes SET issued_at = (SELECT created_at FROM pos_customers WHERE phone = ?) WHERE code = ?', [SDT, maBill]);
    // v31 (DOI-DIEM-1): kho quà có một voucher + một quà hiện vật, khách mẫu đủ điểm đổi voucher → GET /qua, POST /qua/:id/doi, GET /qua-da-doi đủ trường
    idQua = Number((await db.run("INSERT INTO pos_reward_catalog (name, points_cost, discount_type, discount_value, max_discount, valid_days, is_active, loai) VALUES ('Voucher mẫu', 10, 'fixed', 5000, 0, 30, 1, 'voucher')")).lastInsertRowid);
    idQuaHienVat = Number((await db.run("INSERT INTO pos_reward_catalog (name, points_cost, discount_type, discount_value, max_discount, valid_days, is_active, loai, con) VALUES ('Ly mẫu', 10, 'fixed', 0, 0, 30, 1, 'hien_vat', 3)")).lastInsertRowid);
    await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_by, created_at) VALUES (?, 'earn', 50, 'hợp đồng', 'thu', ?)", [SDT, getNow()]);
    // v29 (DANH-GIA-1): GET /danh-gia đòi `moi` có thật → bật mời đánh giá + lùi đơn mẫu 3 giờ (quá "mời sau N giờ" mặc định 2)
    await datCaiDat('danh_gia_bat', '1'); await datCaiDat('danh_gia_link', 'https://g.page/r/hop-dong/review');
    await datCaiDat('hoa_don_hien', '1');   // v56 bổ sung (KH-CO-2): GET /toi có khach.hoa_don chỉ khi công tắc "Hiện thông tin xuất hoá đơn" bật (hoSoKhach.js)
    // v33 (QUA-TANG-1): một mệnh giá đang bán (GET /gift-card) + khách mẫu mua 1 thẻ ở quầy (GET /gift-card/da-mua; POST /gift-card/nhap nhập chính mã đó).
    // Kho gốc chưa có bảng → bỏ qua (cửa không có thì ca đủ trường tự đỏ).
    const mg = await db.run("INSERT INTO pos_gift_card_menh_gia (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at) VALUES ('Gift mẫu', 100000, 100000, 1, 0, ?, ?)",
      [getNow(), getNow()]).catch(() => null);
    const donGift = mg ? (await goi('POST', '/pos/orders', { items: [], gift_card: { menh_gia_id: Number(mg.lastInsertRowid), so_luong: 1 }, payment_method: 'cash',
      cash_amount: 100000, customer_phone: SDT, customer_name: 'Khách mẫu' }, tkChu)).j.order : null;
    // QUA-TANG-1 vòng sửa 4: kết quả đơn không còn mã (chỉ so_gift_card) — mã đọc ở bảng thẻ
    if (donGift?.id) maGift = (await db.queryOne('SELECT ma FROM pos_gift_card WHERE order_id = ?', [donGift.id]).catch(() => null))?.ma || null;
    await db.run('UPDATE pos_orders SET created_at = ? WHERE code = ?', [new Date(Date.parse(getNow() + 'Z') - 3 * 3600000).toISOString().slice(0, 19), maDon]);
    // v49 (THONG-BAO-KM-1): một tin "Tất cả khách" đã gửi + khách mẫu có trong danh sách nhận → GET /thong-bao, /thong-bao/chung đủ trường; cham đúng tin đó.
    // Kho gốc chưa có bảng → bỏ qua (cửa không có thì ca đủ trường tự đỏ).
    const tinKm = await db.run(`INSERT INTO tb_km_tin (loai, nhom, tieu_de, noi_dung, mo, gui_cho, hen_luc, trang_thai, bat_dau_luc, xong_luc, tao_boi, tao_luc)
      VALUES ('mon_moi', 'uu_dai', 'Món mới', 'Trà mẫu đã có', 'menu', 'tat_ca', ?, 'xong', ?, ?, 'thu', ?)`, [getNow(), getNow(), getNow(), getNow()]).catch(() => null);
    if (tinKm) {
      idTinKm = Number(tinKm.lastInsertRowid);
      await db.run("INSERT INTO tb_km_nhan (tin_id, khach_id, luc, trang_thai) SELECT ?, id, ?, 'hop' FROM pos_customers WHERE phone = ?", [idTinKm, getNow(), SDT]);
    }
    // v53 (THONG-BAO-KM-2): một mã chung bật "Hiện trên App" → GET /ma-san-sale đủ 4 trường. Kho gốc chưa có cột hien_app → bỏ qua (ca đủ trường tự đỏ).
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active, hien_app, created_at)
      VALUES ('SANSALE10', 'percent', 10, 5, 1, 1, 1, ?)`, [getNow()]).catch(() => null);
  };

  muc('[I2] gọi TỪNG cửa: 200 + đủ trường `tra`; token: true thiếu token → 401 KH_TOKEN_SAI');
  for (const c of HD.cua) {
    if (c.token && !tk) { k('khách mẫu đăng nhập được qua hai cửa đăng nhập (có token)', false); break; }
    const url = '/kh' + c.duong.replace(':ma', encodeURIComponent((c.duong.endsWith('/huy') ? maDonApp : maDon) || 'x')).replace(':id', String(c.duong.startsWith('/passkey/') ? idPasskey || 'x' : c.duong.startsWith('/thiet-bi/') ? idThietBi || 'x' : c.duong.startsWith('/toi/dia-chi/') ? idDiaChi || 'x' : c.duong.startsWith('/thong-bao/') ? idTinKm || 0 : idQua || 0));
    const than = THAN[ten(c)] ? await THAN[ten(c)]() : undefined;
    const tkCua = ten(c) === 'POST /toi/xoa-tai-khoan' ? await khachXoa() : tk;   // v27: cửa xoá dùng khách RIÊNG
    const r = await goi(c.pt, url, than, c.token ? tkCua : null);
    if (ten(c) === 'POST /don') maDonApp = r.j.ma_don || null;
    if (ten(c) === 'POST /toi/dia-chi') idDiaChi = Math.max(0, ...(r.j.dia_chi_ds || []).map((d) => d.id)) || null;   // v48: PUT/DELETE /toi/dia-chi/:id đụng đúng địa chỉ vừa thêm
    if (ten(c) === 'POST /thiet-bi') idThietBi = r.j.id || null;   // v37: DELETE /thiet-bi/:id gỡ đúng máy vừa đăng ký
    if (ten(c) === 'PUT /mat-khau' && r.j.token) tk = r.j.token;   // v22: đặt mật khẩu → mọi token cũ 401, dùng token mới cho các lượt sau
    if (ten(c) === 'POST /nhan-ma-bill') {   // v15 (VOUCHER-2 Q2): data.voucher_code = mã MỚI trong ví (không còn là mã in bill) + data.mo_ta
      k('nhan-ma-bill v15: data.voucher_code là mã MỚI (≠ mã in bill) + data.mo_ta là chuỗi', !!r.j.data?.voucher_code && r.j.data.voucher_code !== maBill
        && typeof r.j.data?.mo_ta === 'string', JSON.stringify(r.j.data || null));
    }
    if (c.tep) {   // WALLET-1 (v41): cửa trả TỆP, không JSON — công tắc mặc định TẮT nên ở đây là 404 KHONG_TIM_THAY; tệp thật + chữ ký thử ở cong_cu/thu_WALLET1.js
      k(`${ten(c)} cửa trả tệp: khối máy đọc ghi \`tep\` là kiểu nội dung (chuỗi) + \`tra\` rỗng`, typeof c.tep === 'string' && /^[a-z]+\/[a-z.+-]+$/.test(c.tep) && (c.tra || []).length === 0);
      k(`${ten(c)} công tắc mặc định TẮT → 404 KHONG_TIM_THAY`, r.status === 404 && r.j.code === 'KHONG_TIM_THAY', `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`);
      const ktTep = await goi(c.pt, url, than);
      k(`${ten(c)} không token → 401 KH_TOKEN_SAI`, ktTep.status === 401 && ktTep.j.code === 'KH_TOKEN_SAI', `HTTP ${ktTep.status}`);
      continue;
    }
    const thieu = (c.tra || []).filter((d) => !coDuong(r.j, d.split('.')));
    k(`${ten(c)} → 200, đủ ${(c.tra || []).length} trường`, r.status === 200 && r.j.success === true && thieu.length === 0,
      `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${thieu.length ? ' · thiếu ' + thieu.join(', ') : ''}`);
    if (ten(c) === 'POST /dang-nhap/xac-minh') {
      // v3 (KH-API-3): khách MỚI đăng ký với xưng hô + địa chỉ → câu trả lời mang ĐÚNG giá trị đã gửi (không chỉ có tên trường).
      k('xác minh khách mẫu mới: khach.xung_ho / khach.dia_chi = đúng giá trị gửi', r.j.khach?.xung_ho === 'chi' && r.j.khach?.dia_chi === 'Số 1 Phố Mẫu',
        JSON.stringify(r.j.khach || null));
      tk = r.j.token || null; if (tk) await chuanBi();
    }
    const kt = await goi(c.pt, url, than);
    if (c.token === 'tuy_chon') {
      const thieuK = (c.tra || []).filter((d) => !coDuong(kt.j, d.split('.')));
      k(`${ten(c)} (token tuy_chon) không token → 200, đủ ${(c.tra || []).length} trường`, kt.status === 200 && kt.j.success === true && thieuK.length === 0,
        `HTTP ${kt.status}${kt.j.code ? ' · ' + kt.j.code : ''}${thieuK.length ? ' · thiếu ' + thieuK.join(', ') : ''}`);
      const sai = await goi(c.pt, url, than, 'khong.phai.token');
      k(`${ten(c)} (token tuy_chon) token SAI → 401 KH_TOKEN_SAI`, sai.status === 401 && sai.j.code === 'KH_TOKEN_SAI', `HTTP ${sai.status}`);
    } else {
      k(`${ten(c)} token: ${JSON.stringify(c.token)} là true / false / "tuy_chon"`, c.token === true || c.token === false);
      k(`${ten(c)} không token → ${c.token ? '401 KH_TOKEN_SAI' : 'không 401'}`, c.token ? kt.status === 401 && kt.j.code === 'KH_TOKEN_SAI' : kt.status !== 401, `HTTP ${kt.status}`);
    }
  }
  // v48 (SO-DIA-CHI-1; viết v46, đánh lại lúc gộp): ca GIÁ TRỊ không theo khối máy đọc — khách mẫu đăng ký kèm "Số 1 Phố Mẫu" → sổ có "Nhà" mặc định, khach.dia_chi = dia_chi của nó
  const toiSo = await goi('GET', '/kh/toi', undefined, tk);
  const nhaMau = (toiSo.j.khach?.dia_chi_ds || []).find((d) => d.mac_dinh === true);
  k('v48 GET /toi: khach.dia_chi_ds có "Nhà" mặc định = địa chỉ lúc đăng ký, khach.dia_chi = dia_chi của nó', toiSo.status === 200 && nhaMau?.ten === 'Nhà'
    && nhaMau.chu === 'Số 1 Phố Mẫu' && toiSo.j.khach.dia_chi === nhaMau.dia_chi, JSON.stringify(toiSo.j.khach?.dia_chi_ds ?? null));

  muc('[I3] mọi `code` trả về (kể cả các ca lỗi dò thêm) ∈ ma_loi');
  for (const [pt, url, than] of [['POST', '/kh/dang-nhap/xin-ma', { sdt: 'abc' }], ['POST', '/kh/dang-nhap/xac-minh', { sdt: SDT, ma: '000000' }],
    ['GET', '/kh/don/KHONG-CO'], ['POST', '/kh/nhan-ma-bill', { ma: 'KHONGCO1' }], ['POST', '/kh/nhan-diem', { ma: '' }], ['POST', '/kh/nhan-ma-bill', { ma: maBill }],
    ['PUT', '/kh/pin', { pin: '12', pin_lai: '12' }], ['PUT', '/kh/toi', { ten: '' }], ['GET', '/kh/khong-co-duong'],
    // v5: đặt đơn
    ['POST', '/kh/gio/bao-gia', { ...gioMau(), cach_nhan: 'giao' }], ['POST', '/kh/gio/bao-gia', { ...gioMau(), ma_giam: 'KHONGCO' }],
    ['POST', '/kh/don', { ...gioMau(), khoa_gui: 'ngan' }], ['POST', '/kh/don', { ...gioMau(), cach_tra: 'qr', khoa_gui: 'khoa-hop-dong-gia-doi', tong_da_xem: 1 }],
    ['POST', '/kh/don', { ...gioMau(), cach_tra: 'vi', pin: '0000', khoa_gui: 'khoa-hop-dong-pin-sai', tong_da_xem: 45000 }],
    ['POST', '/kh/don/KHONGCO/huy', {}],
    // v23: giao (KH-MUA-2)
    ['POST', '/kh/giao/bao-phi', { dia_chi: 'ab' }],
    ['POST', '/kh/gio/bao-gia', { ...gioMau(), cach_nhan: 'giao', giao: { ma_bao_phi: 'khongco', ten: 'A', sdt: '0988000111' } }],
    ['POST', '/kh/gio/bao-gia', { ...gioMau(), cach_nhan: 'giao', giao: { ma_bao_phi: 'khongco', ten: '', sdt: '1' } }],
    // v22: mật khẩu + đổi PIN
    ['POST', '/kh/dang-nhap/mat-khau', { sdt: SDT, mat_khau: 'khong-dung-dau' }], ['PUT', '/kh/mat-khau', { mat_khau_moi: '12' }],
    ['PUT', '/kh/mat-khau', { mat_khau_moi: SDT }], ['PUT', '/kh/mat-khau', { mat_khau_moi: 'mat-khau-moi-hon' }],
    ['PUT', '/kh/pin', { pin: '4321', pin_lai: '4321' }], ['PUT', '/kh/pin', { pin: '4321', pin_lai: '4321', pin_cu: '0000' }],
    // v31: đổi quà — không có, hiện vật (đổi tại quầy), bấm đôi cùng ma_bam, không đủ điểm (voucher mẫu 10 điểm, khách còn 40 → đổi 4 lần rồi hết)
    ['POST', '/kh/qua/999999/doi', {}], ['POST', `/kh/qua/${idQuaHienVat}/doi`, {}],
    ['POST', `/kh/qua/${idQua}/doi`, { ma_bam: 'hop-dong-doi' }], ['POST', `/kh/qua/${idQua}/doi`, { ma_bam: 'hop-dong-doi' }],
    // v37 (THONG-BAO-1): máy nhận thông báo
    ['POST', '/kh/thiet-bi', { loai: 'web' }], ['DELETE', '/kh/thiet-bi/999999'],
    ...[1, 2, 3, 4].map(() => ['POST', `/kh/qua/${idQua}/doi`, {}])]) await goi(pt, url, than, tk);
  const ngoai = maThay.filter((m) => !MA.has(m.split(' ')[0]));
  k(`${maThay.length} mã thấy trong câu trả lời đều thuộc ma_loi`, maThay.length >= 8 && ngoai.length === 0, ngoai.join(' | '));
  sv.close(); svGia.close(); svAha.close();
  return ket();
}

function ket() {
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
