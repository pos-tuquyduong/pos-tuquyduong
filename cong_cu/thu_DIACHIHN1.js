#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DIA-CHI-HN-1 — máy chủ tự nối ", Hà Nội" vào địa chỉ GỬI AHAMOVE khi thiếu; dọn mã chờ khoá gợi ý địa chỉ (QUYET_DINH_CHU_QUAN 30.11):
 *   U  hàm thuần `diaChiGuiAhamove` (server/utils/ahamove.js): thiếu → nối; đã có (mọi kiểu viết) → giữ; biên của từ; Plus Code ở ĐẦU (GIAO-MA-DAU-1).
 *   T  ahamove.js THẬT + fetch GIẢ ghi thân yêu cầu (không mạng ngoài): báo phí + tạo chuyến đều gửi `, Hà Nội`; điểm LẤY nguyên; chữ LƯU / TRẢ giữ nguyên
 *      qua taoBaoPhi thật (quầy lẫn App); mọi chỗ dựng `path` trong ahamove.js đi qua MỘT hàm.
 *   C  cách 1 (chờ khoá gợi ý) đã bỏ: server/ không còn dấu vết; đặt hai biến AHAMOVE_DIA_CHI_* vẫn cách 2, không lời gọi nào ra địa chỉ gợi ý.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ.   Chạy ở GỐC kho POS:   node cong_cu/thu_DIACHIHN1.js
 *  GIỚI HẠN: không gọi Ahamove thật — không biết Ahamove có tính km / phí khác đi khi chuỗi có ", Hà Nội" hay không (CHƯA KIỂM thật); không CSDL thật.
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

// ─── Giả: database + damages (giaoHang.js chỉ cần mấy hàm này cho taoBaoPhi / datDiemLay); ahamove.js để THẬT ───
const gia = (file, exports) => { const p = require.resolve(path.join(SV, file)); require.cache[p] = { id: p, filename: p, loaded: true, exports }; };
const ghi = [];   // tham số các câu run()
gia('database.js', {
  query: async (sql) => (/FROM pos_settings WHERE key LIKE 'giao_%'/.test(sql)
    ? [{ key: 'giao_diem_lay', value: JSON.stringify({ dia_chi: 'Quán thử, Hà Nội', lat: 21.0, lng: 105.8 }) }, { key: 'giao_sdt_quan', value: '0900000000' }] : []),
  queryOne: async () => null,
  run: async (sql, p) => { ghi.push({ sql, p }); return { changes: 1 }; },
  beginTransaction: async () => { throw new Error('không dùng'); },
});
gia('routes/damages.js', { ghiHangHong: async () => {} });

// ─── fetch GIẢ: ghi mọi lời gọi (url + thân); Ahamove giả trả báo phí 3 km / 21.000đ và chuyến AH1 ───
const GOC_AHA = 'http://aha.gia';
process.env.AHAMOVE_BASE_URL = GOC_AHA;
process.env.AHAMOVE_API_KEY = 'khoa-gia-cua-bai-thu';
process.env.AHAMOVE_SDT = '0900000001';
delete process.env.AHAMOVE_MOI_TRUONG; delete process.env.AHAMOVE_DIA_CHI_URL; delete process.env.AHAMOVE_DIA_CHI_KHOA;
const goi = [];
globalThis.fetch = async (url, opts = {}) => {
  const than = opts.body ? JSON.parse(opts.body) : null;
  goi.push({ url: String(url), than });
  const tra = (j, status = 200) => new Response(JSON.stringify(j), { status, headers: { 'Content-Type': 'application/json' } });
  if (!String(url).startsWith(GOC_AHA)) return tra({}, 404);
  if (/\/v3\/accounts\/token$/.test(url)) return tra({ token: 'token-gia' });
  if (/\/v3\/orders\/estimates$/.test(url)) return tra({ distance: 3, total_price: 21000, path: [{}, { address: 'Ahamove đọc lại', lat: 21.01, lng: 105.81 }] });
  if (/\/v3\/orders$/.test(url)) return tra({ order_id: 'AH1', total_price: 21000 });
  return tra({}, 404);
};
const duongDen = () => goi.filter((g) => !/\/accounts\/token$/.test(g.url));

const aha = require(path.join(SV, 'utils', 'ahamove.js'));
const gh = require(path.join(SV, 'utils', 'giaoHang.js'));

const MA = '7PG7XRXQ+RC';
const TP = 'Hà Nội';
const DC = 'Số 8 ngách 74/3 ngõ 74 Trường Chinh, Phương Liệt';
const U = (ten, vao, mong) => {
  let r; try { r = typeof aha.diaChiGuiAhamove === 'function' ? aha.diaChiGuiAhamove(vao) : '<không có hàm>'; } catch (e) { r = 'NÉM ' + e.message; }
  k(`${ten}: ${J(vao)} → ${J(mong)}`, r === mong, J(r));
};
const docNguon = (...p) => fs.readFileSync(path.join(SV, ...p), 'utf8');
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const lietKe = (thuMuc) => fs.readdirSync(thuMuc, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lietKe(path.join(thuMuc, e.name)) : e.name.endsWith('.js') ? [path.join(thuMuc, e.name)] : []));

async function main() {
  ra(`${C.dam}U — hàm diaChiGuiAhamove${C.het}`);
  U('U1 thiếu thành phố → nối', DC, `${DC}, ${TP}`);
  U('U1b một dòng ngắn', 'Số 8 ngõ 74 Trường Chinh', `Số 8 ngõ 74 Trường Chinh, ${TP}`);
  U('U2 phẩy cuối → không để ", ,"', `${DC},`, `${DC}, ${TP}`);
  U('U2b chấm cuối → không để ".,"', `${DC}.`, `${DC}, ${TP}`);
  U('U2c phẩy + khoảng trắng cuối', `${DC} , `, `${DC}, ${TP}`);
  U('U3 Plus Code ở đầu (GIAO-MA-DAU-1) → nối ở CUỐI phần chữ', `${MA}, ${DC}`, `${MA}, ${DC}, ${TP}`);
  U('U3b chỉ có mã → "MÃ, Hà Nội"', MA, `${MA}, ${TP}`);
  U('U3c mã đầu, chữ đã có Hà Nội → giữ', `${MA}, ${DC}, ${TP}`, `${MA}, ${DC}, ${TP}`);
  for (const [ten, chu] of [['"Hà Nội"', `${DC}, Hà Nội`], ['"HÀ NỘI"', `${DC}, HÀ NỘI`], ['"hà nội" thường', `${DC}, hà nội`], ['"ha noi" không dấu', `${DC}, ha noi`],
    ['"Hanoi" liền', `${DC}, Hanoi`], ['"hn"', `${DC}, hn`], ['"HN"', `${DC}, HN`], ['hai khoảng trắng "Hà  Nội"', `${DC}, Hà  Nội`],
    ['"TP. Hà Nội."', `${DC}, TP. Hà Nội.`], ['dấu viết rời (NFD)', `${DC}, Hà Nội`], ['"HN" giữa chữ', 'Q. Hai Bà Trưng, HN, số 8'],
    ['"(HN)" trong ngoặc', `${DC} (HN)`], ['"HàNội" dính liền', `${DC}, HàNội`], ['"Hà Nội" ở đầu chữ', `Hà Nội, ${DC}`]]) U(`U4 đã có ${ten} → giữ nguyên`, chu, chu);
  U('U5 "hn" DÍNH chữ trước ("Khn") → vẫn nối', 'Số 8 Khn', `Số 8 Khn, ${TP}`);
  U('U5b "hn" dính số sau ("hn2") → vẫn nối', 'Số 8 hn2', `Số 8 hn2, ${TP}`);
  U('U5c "hn" dính chữ sau ("hna") → vẫn nối', 'Số 8 hna', `Số 8 hna, ${TP}`);
  U('U5d "hanoi" dính chữ trước ("Khanoi") → vẫn nối', 'Số 8 Khanoi', `Số 8 Khanoi, ${TP}`);
  U('U5e "hanoi" dính chữ sau ("hanoia") → vẫn nối', 'Số 8 hanoia', `Số 8 hanoia, ${TP}`);
  U('U5f tỉnh khác ("Hà Nam") → nối', 'Số 8 Phủ Lý, Hà Nam', `Số 8 Phủ Lý, Hà Nam, ${TP}`);
  U('U5g quận khác ("Hà Đông") → nối', 'Số 8 Quang Trung, Hà Đông', `Số 8 Quang Trung, Hà Đông, ${TP}`);
  U('U6 không phải chuỗi → trả nguyên', undefined, undefined);
  U('U6b null → nguyên', null, null);
  U('U6c rỗng → nguyên', '', '');
  U('U6d chỉ khoảng trắng → nguyên', '   ', '   ');

  ra(`\n${C.dam}T — ahamove.js thật + fetch giả${C.het}`);
  const lay = { dia_chi: 'Quán thử, 129 Trương Định', sdt: '0900000000', ten: 'Quán' };
  const giaoThieu = { dia_chi: DC, lat: null, lng: null, ten: 'An', sdt: '0911111111' };
  goi.length = 0;
  await aha.baoPhi({ lay, giao: giaoThieu, loaiXe: 'BIKE' });
  let b = duongDen()[0]?.than;
  k(`T1 baoPhi: thân gửi path[1].address = "${DC}, ${TP}"`, b?.path?.[1]?.address === `${DC}, ${TP}`, J(b?.path));
  k('T1b baoPhi: điểm LẤY (path[0]) giữ NGUYÊN, không nối', b?.path?.[0]?.address === lay.dia_chi, J(b?.path?.[0]));
  goi.length = 0;
  await aha.baoPhi({ lay, giao: giaoThieu, loaiXe: 'BIKE', maKm: 'KM1' });
  b = duongDen()[0]?.than;
  k('T1c baoPhi CÓ mã khuyến mãi (đường thuMa) → cũng có ", Hà Nội"; promo_code vẫn gửi', b?.path?.[1]?.address === `${DC}, ${TP}` && b?.promo_code === 'KM1', J(b));
  goi.length = 0;
  await aha.baoPhi({ lay, giao: { ...giaoThieu, dia_chi: `${DC}, Hà Nội` }, loaiXe: 'BIKE' });
  b = duongDen()[0]?.than;
  k('T1d baoPhi: đã có Hà Nội → gửi NGUYÊN, không nối hai lần', b?.path?.[1]?.address === `${DC}, Hà Nội`, J(b?.path?.[1]));
  goi.length = 0;
  await aha.taoChuyen({ lay, giao: { ...giaoThieu, ma_theo_doi: 'DH1' }, loaiXe: 'BIKE' });
  b = duongDen()[0]?.than;
  k(`T2 taoChuyen: thân gửi path[1].address = "${DC}, ${TP}"; path[0] nguyên; mã theo dõi còn`, b?.path?.[1]?.address === `${DC}, ${TP}` && b?.path?.[0]?.address === lay.dia_chi
    && b?.path?.[1]?.tracking_number === 'DH1', J(b?.path));
  goi.length = 0;
  await aha.taoChuyen({ lay, giao: { ...giaoThieu, dia_chi: `${MA}, ${DC}, hn` }, loaiXe: 'BIKE' });
  b = duongDen()[0]?.than;
  k('T2b taoChuyen: chữ đã có "hn" (mã đầu) → gửi NGUYÊN', b?.path?.[1]?.address === `${MA}, ${DC}, hn`, J(b?.path?.[1]));

  ra(`\n${C.dam}T3 — qua taoBaoPhi thật (quầy + App): gửi có ", Hà Nội", LƯU / TRẢ giữ chữ khách${C.het}`);
  const bao = async (dia_chi, tuy = {}) => {
    ghi.length = 0; goi.length = 0;
    const r = await gh.taoBaoPhi({ dia_chi }, tuy.nguoi || 'thu', tuy.khachId != null ? { khachId: tuy.khachId } : {});
    const luu = ghi.find((g) => /INSERT INTO pos_giao_bao_phi/.test(g.sql));
    return { r, luu: luu ? luu.p[1] : null, gui: duongDen().filter((g) => /estimates$/.test(g.url)).map((g) => g.than?.path?.[1]?.address) };
  };
  let x = await bao(`  ${DC},   ${MA} `);
  k(`T3 quầy, mã cuối → gửi "${MA}, ${DC}, ${TP}" · lưu = trả = "${MA}, ${DC}" (KHÔNG có ", Hà Nội")`,
    x.gui.length === 1 && x.gui[0] === `${MA}, ${DC}, ${TP}` && x.luu === `${MA}, ${DC}` && x.r.dia_chi === x.luu, J(x));
  x = await bao(DC, { nguoi: 'app_kh:7', khachId: 7 });
  k(`T3b App (có khachId) → gửi "${DC}, ${TP}" · lưu = trả = "${DC}"`, x.gui.length === 1 && x.gui[0] === `${DC}, ${TP}` && x.luu === DC && x.r.dia_chi === DC, J(x));
  x = await bao(`${DC}, Hà Nội`);
  k('T3c đã có Hà Nội → gửi / lưu / trả cùng MỘT chữ (không nối hai lần)', x.gui[0] === `${DC}, Hà Nội` && x.luu === `${DC}, Hà Nội` && x.r.dia_chi === x.luu, J(x));
  ghi.length = 0; goi.length = 0;
  const dl = await gh.datDiemLay({ dia_chi: 'Số 1 Hàng Bài' });
  const l5 = ghi.find((g) => /INSERT INTO pos_settings/.test(g.sql));
  k('T3d điểm LẤY hàng (Cài đặt) không bị nối: lưu "Số 1 Hàng Bài"', l5 && JSON.parse(l5.p[0]).dia_chi === 'Số 1 Hàng Bài' && dl.diem_lay?.dia_chi === 'Số 1 Hàng Bài' && duongDen().length === 0, J({ l5: l5?.p, dl, n: duongDen().length }));

  const nguonAha = docNguon('utils', 'ahamove.js');
  const dsPath = nguonAha.match(/path: \[[^\]\n]*\]/g) || [];
  k('T5 tĩnh: ahamove.js có đúng 2 chỗ dựng `path:` (báo phí + tạo chuyến), cả hai dùng MỘT hàm điểm giao — không còn `diem(giao)` trần',
    dsPath.length === 2 && dsPath.every((p) => /diemGiao\(giao\)/.test(p) && !/[^e]diem\(giao\)/.test(p)), J(dsPath));
  const dongHN = (s) => boChuThich(s).split('\n').filter((l) => /['"`][^'"`\n]*Hà Nội/.test(l));
  k('T6 tĩnh: tên thành phố chỉ nằm MỘT chỗ có tên trong ahamove.js; không rải ở giaoHang.js / routes giao',
    dongHN(nguonAha).length === 1 && /THANH_PHO\s*=/.test(dongHN(nguonAha)[0] || '') && dongHN(docNguon('utils', 'giaoHang.js')).length === 0
    && dongHN(docNguon('routes', 'giao-hang.js')).length === 0 && dongHN(docNguon('routes', 'kh', 'giao.js')).length === 0,
    J([dongHN(nguonAha), dongHN(docNguon('utils', 'giaoHang.js'))]));

  ra(`\n${C.dam}C — cách 1 (chờ khoá gợi ý địa chỉ) đã bỏ${C.het}`);
  const dau = lietKe(SV).flatMap((f) => (/coGoiY|goiYDiaChi|chiTietDiaChi|AHAMOVE_DIA_CHI|dplaces|gplaces|DIA_CHI_PHAI_CHON_GOI_Y|GOI_Y_KHONG_CO/.test(fs.readFileSync(f, 'utf8')) ? [path.relative(GOC, f)] : []));
  k('C1 tĩnh: server/ không còn coGoiY / goiYDiaChi / chiTietDiaChi / AHAMOVE_DIA_CHI / dplaces / gplaces / hai mã lỗi chọn-gợi-ý', dau.length === 0, J(dau));
  process.env.AHAMOVE_DIA_CHI_URL = GOC_AHA + '/dia'; process.env.AHAMOVE_DIA_CHI_KHOA = 'khoa-dia-chi-gia';
  goi.length = 0;
  const gy = await gh.goiY('Số 8 Ngõ');
  k('C2 đặt hai biến AHAMOVE_DIA_CHI_*: gh.goiY vẫn { cach: "xac_nhan", goi_y: [] } (App / màn quầy cũ đọc được) và KHÔNG gọi ra ngoài', J(gy) === J({ cach: 'xac_nhan', goi_y: [] }) && goi.length === 0, J({ gy, goi }));
  x = await bao(DC);
  k('C2b vẫn đặt biến: báo phí bằng chữ → 200 (không đòi mã gợi ý), can_xac_nhan: true', !x.r.loi && x.r.can_xac_nhan === true && x.gui.length === 1, J(x));
  ghi.length = 0; goi.length = 0;
  const r3 = await gh.taoBaoPhi({ ma_goi_y: 'G1', dia_chi: DC }, 'thu');
  k('C2c `ma_goi_y` kèm chữ → bị bỏ qua: gửi chữ, KHÔNG gọi địa chỉ gợi ý', !r3.loi && duongDen().every((g) => !/dia\/|dplaces|gplaces/.test(g.url)) && r3.dia_chi === DC, J({ r3, goi }));
  ghi.length = 0; goi.length = 0;
  const r4 = await gh.taoBaoPhi({ ma_goi_y: 'G1' }, 'thu');
  k('C2d chỉ `ma_goi_y`, không chữ → 400 DIA_CHI_TRONG (như cách 2), không lưu, không hỏi Ahamove', r4.loi?.status === 400 && r4.loi?.body?.code === 'DIA_CHI_TRONG'
    && !ghi.some((g) => /INSERT INTO pos_giao_bao_phi/.test(g.sql)) && duongDen().length === 0, J({ r4, goi: goi.length }));
  ghi.length = 0; goi.length = 0;
  const r5 = await gh.datDiemLay({ ma_goi_y: 'LAY' });
  k('C2e điểm lấy: chỉ `ma_goi_y` → 400 DIA_CHI_TRONG, không lưu, không gọi ra ngoài', r5.loi?.status === 400 && r5.loi?.body?.code === 'DIA_CHI_TRONG' && !ghi.some((g) => /INSERT INTO pos_settings/.test(g.sql)) && goi.length === 0, J({ r5, goi: goi.length }));
  delete process.env.AHAMOVE_DIA_CHI_URL; delete process.env.AHAMOVE_DIA_CHI_KHOA;

  ra(`\n${hong ? C.do : C.xanh}${C.dam}DIA-CHI-HN-1: ${dat} đạt · ${hong} hỏng${C.het}`);
  return hong;
}

main().then((h) => process.exit(h ? 1 : 0), (e) => { ra('SẬP: ' + (e.stack || e)); process.exit(2); });
