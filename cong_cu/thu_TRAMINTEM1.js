#!/usr/bin/env node
/**
 * THỬ TRAM-IN-TEM-1 — khổ tem cài được (mặc định 50 × 30 mm, khe 2 mm), thay số cứng 40 × 30.
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_TRAMINTEM1.js
 *  Bản đột biến:         node cong_cu/thu_TRAMINTEM1.js --goc <thư mục có client/src + tram_in>   (viec/TRAM-IN-TEM-1/dot_bien.py dùng)
 *
 *  GỌI THẲNG client/src/utils/inPhieu.js + tram_in/may_in.js (không chép lại logic). Phần chạy thật trong trình duyệt
 *  (tem vẽ ra 400 × 240 chấm, lệnh TSPL tới máy in giả) nằm ở tram_in/thu_tram.js [E] — cần client/dist đã build.
 *  Không đụng mạng, kho, máy chủ.
 *
 *  [C] đọc cài đặt: mặc định, dữ liệu cũ, từng biên (K3) · [K] kiểm giới hạn của ô nhập · [A] bộ in mang khổ tới tờ tem
 *  [T] lệnh TSPL (SIZE / GAP / BITMAP) · [S] tĩnh: hết số cứng 40 × 30 khắp client/src · tram_in · server (K4)
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : path.join(__dirname, '..');

let dat = 0;
let hong = 0;
function ca(ten, dung, chiTiet) {
  if (dung) { dat++; return; }
  hong++;
  console.log(`  ✗ ${ten}${chiTiet === undefined ? '' : ' — ' + JSON.stringify(chiTiet)}`);
}
const doc = (...p) => fs.readFileSync(path.join(GOC, ...p), 'utf8');
function cacTep(thuMuc, duoi, ra = []) {
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const p = path.join(thuMuc, e.name);
    if (e.name === 'node_modules' || e.name === 'dist') continue;
    if (e.isDirectory()) cacTep(p, duoi, ra);
    else if (duoi.some((d) => e.name.endsWith(d))) ra.push(p);
  }
  return ra;
}

async function main() {
  const P = await import(pathToFileURL(path.join(GOC, 'client', 'src', 'utils', 'inPhieu.js')).href);
  const M = require(path.join(GOC, 'tram_in', 'may_in.js'));
  const { docBoIn, dungTem, dungBoIn, KHOA_BO_IN, KHO_TEM_MAC_DINH } = P;
  // Hàm chưa có (bản chưa vá) → ca báo ✗ chứ không làm cả bài sập (bài sập ≠ bắt được lỗi — K3)
  const kiemKhoTem = P.kiemKhoTem || (() => 'CHUA_CO_HAM');
  const khoGiayTem = P.khoGiayTem || (() => 'CHUA_CO_HAM');
  const luu = (tem) => docBoIn({ [KHOA_BO_IN]: JSON.stringify({ tem }) }).tem;
  const khoDoc = (tem) => { const t = luu(tem); return [t.rong, t.cao, t.khe]; };
  const MD = [50, 30, 2];
  const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // ── C · đọc cài đặt ──
  ca('C1 mặc định chủ quán chốt: 50 × 30, khe 2', bang(KHO_TEM_MAC_DINH, { rong: 50, cao: 30, khe: 2 }), KHO_TEM_MAC_DINH);
  const md = docBoIn({}).tem;
  ca('C2 thiếu khoá: tem rong 50 · cao 30 · khe 2 · kho "50x30"', bang([md.rong, md.cao, md.khe, md.kho], [50, 30, 2, '50x30']), md);
  ca('C3 settings undefined cũng ra mặc định', bang(docBoIn(undefined).tem, md));
  ca('C4 tắt tem (bat:false) không làm mất khổ mặc định', bang(khoDoc({ bat: false }), MD) && luu({ bat: false }).bat === false);
  ca('C5 khổ đã cài 60 × 40 × 3 đọc ra đúng; kho = "60x40"', bang(khoDoc({ rong: 60, cao: 40, khe: 3 }), [60, 40, 3]) && luu({ rong: 60, cao: 40, khe: 3 }).kho === '60x40', luu({ rong: 60, cao: 40, khe: 3 }));
  // dữ liệu cũ trên production: tem.kho = '40x30', không có rong / cao / khe (K5)
  ca('C6 dữ liệu cũ (tem.kho "40x30", không rong/cao/khe) → 50 × 30 × 2', bang(khoDoc({ bat: true, ban: 1, kho: '40x30' }), MD) && luu({ kho: '40x30' }).kho === '50x30', luu({ kho: '40x30' }));
  ca('C7 mục tem thiếu hẳn → mặc định', bang(docBoIn({ [KHOA_BO_IN]: JSON.stringify({ bill: { ban: 2 } }) }).tem.rong, 50));
  ca('C8 JSON hỏng → mặc định', bang(docBoIn({ [KHOA_BO_IN]: '{hỏng' }).tem.kho, '50x30'));
  // biên từng trường: ngay dưới / đúng biên / ngay trên (K3)
  const bien = (truong, vao, ra) => ca(`C9 ${truong} = ${JSON.stringify(vao)} → ${ra}`, luu({ [truong]: vao })[truong] === ra, luu({ [truong]: vao }));
  [[19, 50], [20, 20], [21, 21], [109, 109], [110, 110], [111, 50]].forEach(([v, r]) => bien('rong', v, r));
  [[14, 30], [15, 15], [16, 16], [99, 99], [100, 100], [101, 30]].forEach(([v, r]) => bien('cao', v, r));
  [[-1, 2], [0, 0], [1, 1], [9, 9], [10, 10], [11, 2]].forEach(([v, r]) => bien('khe', v, r));
  // kiểu giá trị
  ca('C10 chuỗi số "55" (ô nhập gửi chuỗi) → 55', luu({ rong: '55' }).rong === 55, luu({ rong: '55' }));
  ca('C11 số lẻ 50.5 → mặc định (số nguyên)', luu({ rong: 50.5 }).rong === 50 && luu({ cao: 15.5 }).cao === 30 && luu({ khe: 0.5 }).khe === 2);
  ca('C12 rác ("abc", null, "", true, [], {}) → mặc định từng trường', ['abc', null, '', true, [], {}].every((v) => bang(khoDoc({ rong: v, cao: v, khe: v }), MD)));
  ca('C13 từng trường độc lập: rong 999 hỏng, cao 40 hợp lệ → 50 × 40 × 2', bang(khoDoc({ rong: 999, cao: 40 }), [50, 40, 2]), khoDoc({ rong: 999, cao: 40 }));
  ca('C14 khe 0 là hợp lệ (không bị coi là "thiếu" rồi về 2)', luu({ khe: 0 }).khe === 0 && luu({ khe: '0' }).khe === 0);
  ca('C15 không sửa chéo: đọc một lần không đổi KHO_TEM_MAC_DINH', (() => { const t = docBoIn({}).tem; t.rong = 99; return docBoIn({}).tem.rong === 50 && KHO_TEM_MAC_DINH?.rong === 50; })());
  ca('C16 khổ bill / phiếu pha chế không bị ảnh hưởng', docBoIn({ [KHOA_BO_IN]: JSON.stringify({ tem: { rong: 60 } }) }).pha_che.kho === '80mm' && docBoIn({}).bill.kho === '80mm');

  // ── K · kiểm ô nhập (Cài đặt hoá đơn gọi trước khi gửi) ──
  const kiem = (rong, cao, khe) => kiemKhoTem({ rong, cao, khe });
  ca('K1 50 × 30 × 2 qua (K5: khổ mặc định không bị chặn oan)', kiem(50, 30, 2) === null, kiem(50, 30, 2));
  ca('K2 ô nhập gửi chuỗi "50" "30" "2" vẫn qua', kiem('50', '30', '2') === null);
  ca('K3 biên dưới + trên của cả ba ô qua: 20 / 110 · 15 / 100 · 0 / 10', [kiem(20, 30, 2), kiem(110, 30, 2), kiem(50, 15, 2), kiem(50, 100, 2), kiem(50, 30, 0), kiem(50, 30, 10)].every((x) => x === null),
    [kiem(20, 30, 2), kiem(110, 30, 2), kiem(50, 15, 2), kiem(50, 100, 2), kiem(50, 30, 0), kiem(50, 30, 10)]);
  const tu = (x) => typeof x === 'string' && x.length > 0;
  ca('K4 rộng 19 và 111 bị từ chối, lời nói rõ "rộng" + khoảng 20–110', tu(kiem(19, 30, 2)) && tu(kiem(111, 30, 2)) && /rộng/.test(kiem(19, 30, 2)) && /20/.test(kiem(19, 30, 2)) && /110/.test(kiem(111, 30, 2)), [kiem(19, 30, 2), kiem(111, 30, 2)]);
  ca('K5 cao 14 và 101 bị từ chối, lời nói rõ "cao" + khoảng 15–100', tu(kiem(50, 14, 2)) && tu(kiem(50, 101, 2)) && /cao/.test(kiem(50, 14, 2)) && /15/.test(kiem(50, 14, 2)) && /100/.test(kiem(50, 101, 2)), [kiem(50, 14, 2), kiem(50, 101, 2)]);
  ca('K6 khe -1 và 11 bị từ chối, lời nói rõ "khe" + khoảng 0–10', tu(kiem(50, 30, -1)) && tu(kiem(50, 30, 11)) && /khe/.test(kiem(50, 30, -1)) && /10/.test(kiem(50, 30, 11)), [kiem(50, 30, -1), kiem(50, 30, 11)]);
  ca('K7 số lẻ / chữ / rỗng / thiếu bị từ chối ở cả ba ô', [kiem(50.5, 30, 2), kiem(50, 30.5, 2), kiem(50, 30, 0.5), kiem('abc', 30, 2), kiem(50, '', 2), kiem(50, 30, null), kiemKhoTem({})].every(tu),
    [kiem(50.5, 30, 2), kiem(50, 30.5, 2), kiem(50, 30, 0.5), kiem('abc', 30, 2), kiem(50, '', 2), kiem(50, 30, null), kiemKhoTem({})]);
  ca('K8 khe 0 qua (không bị coi là rỗng)', kiem(50, 30, 0) === null && kiem(50, 30, '0') === null);

  // ── A · bộ in mang khổ tới từng tờ tem; khổ giấy ──
  const don = { code: 'ORD-20261205-001', created_at: '2026-12-05T09:30:00', customer_name: 'Lan', customer_phone: '0912345678',
    items: [{ product_id: 7, product_code: 'EP-CAM', product_name: 'Nước ép cam', quantity: 2, note: null }] };
  const NHOM = { 'EP-CAM': 'juice' };
  const bo = (tem) => dungBoIn(don, { [KHOA_BO_IN]: JSON.stringify({ tem }) }, { nhomTheoMa: NHOM });
  const jobTem = (tem) => bo(tem).find((j) => j.loai === 'tem');
  ca('A1 mặc định: job tem kho "50x30"; mọi tem mang rong 50 · cao 30', jobTem({}).kho === '50x30' && jobTem({}).trang.length === 2 && jobTem({}).trang.every((t) => t.rong === 50 && t.cao === 30), jobTem({}).trang[0]);
  ca('A2 cài 60 × 40: job tem kho "60x40"; mọi tem mang rong 60 · cao 40', jobTem({ rong: 60, cao: 40 }).kho === '60x40' && jobTem({ rong: 60, cao: 40 }).trang.every((t) => t.rong === 60 && t.cao === 40));
  ca('A3 dungTem trực tiếp mang rong / cao theo cấu hình', (() => { const t = dungTem(don, NHOM, docBoIn({ [KHOA_BO_IN]: JSON.stringify({ tem: { rong: 70, cao: 45 } }) }))[0]; return t.rong === 70 && t.cao === 45; })());
  // lời gọi cũ: cfg chỉ có { khong_pha } (thu_KHTHE1.js, thu_TOPPING1.js) — K6 bổ sung 11.11: thêm tham số thì lời gọi cũ không đổi dạng, không ném
  ca('A3b dungTem với cfg KHÔNG có mục tem → không ném, tem mang khổ mặc định 50 × 30', (() => {
    try { const t = dungTem(don, NHOM, { khong_pha: [] })[0]; return t.rong === 50 && t.cao === 30; } catch { return false; }
  })());
  ca('A4 phiếu pha chế vẫn 80mm khi đổi khổ tem', bo({ rong: 60 }).find((j) => j.loai === 'pha_che').kho === '80mm');
  ca('A5 số bản vẫn nhân số trang (tem 2 ly × 2 bản = 4) khi đổi khổ', jobTem({ ban: 2, rong: 60 }).trang.length === 4);
  ca('A6 khoGiayTem: "50x30" → "50mm 30mm", "60x40" → "60mm 40mm"', khoGiayTem('50x30') === '50mm 30mm' && khoGiayTem('60x40') === '60mm 40mm', [khoGiayTem('50x30'), khoGiayTem('60x40')]);
  ca('A7 khoGiayTem: khổ bill / phiếu / lạ → null (không bị nhận nhầm là tem)', ['58mm', '80mm', 'a5', 'a4', '', 'x', '50x', '50x30x2', null, undefined].every((v) => khoGiayTem(v) === null));

  // ── T · lệnh TSPL ──
  const anh = (rong, cao, khe) => ({ rong, cao, ...(khe === undefined ? {} : { khe }), bits: Buffer.alloc(Math.ceil(rong / 8) * cao, 0xff) });
  const dauTspl = (a) => M.tsplTem(a).subarray(0, 120).toString('ascii').split('PRINT')[0];
  ca('T1 ảnh 400 × 240, khe 2 → SIZE 50 mm,30 mm · GAP 2 mm · BITMAP 50 byte / hàng',
    dauTspl(anh(400, 240, 2)).startsWith('SIZE 50 mm,30 mm\r\nGAP 2 mm,0 mm\r\nDIRECTION 1\r\nCLS\r\nBITMAP 0,0,50,240,0,'), dauTspl(anh(400, 240, 2)));
  ca('T2 ảnh 480 × 320, khe 3 → SIZE 60 mm,40 mm · GAP 3 mm · BITMAP 60 byte × 320 hàng',
    dauTspl(anh(480, 320, 3)).startsWith('SIZE 60 mm,40 mm\r\nGAP 3 mm,0 mm\r\nDIRECTION 1\r\nCLS\r\nBITMAP 0,0,60,320,0,'), dauTspl(anh(480, 320, 3)));
  ca('T3 KHÔNG truyền khe → GAP 2 mm (mặc định, lời gọi cũ không đổi dạng)', dauTspl(anh(400, 240)).includes('GAP 2 mm,0 mm'), dauTspl(anh(400, 240)));
  ca('T4 khe 0 → GAP 0 mm (số 0 không bị nuốt thành mặc định)', dauTspl(anh(400, 240, 0)).includes('GAP 0 mm,0 mm') && !dauTspl(anh(400, 240, 0)).includes('GAP 2'), dauTspl(anh(400, 240, 0)));
  ca('T5 ảnh 320 × 240 (cuộn 40 × 30 nếu chủ quán cài lại) → SIZE 40 mm,30 mm — SIZE đi theo ảnh, không còn số cứng', dauTspl(anh(320, 240, 2)).startsWith('SIZE 40 mm,30 mm\r\n'), dauTspl(anh(320, 240, 2)));
  const hai = M.tsplLenh([anh(400, 240, 2), anh(400, 240, 2)]);
  ca('T6 lệnh hai tem: hai lần SIZE 50 mm + hai PRINT 1,1, độ dài đúng', hai.toString('latin1').split('SIZE 50 mm,30 mm').length === 3 && hai.toString('latin1').split('PRINT 1,1').length === 3
    && hai.length === 2 * M.tsplTem(anh(400, 240, 2)).length);
  ca('T7 bit đảo như cũ: ô trắng 0xFF → 0x00 trong lệnh TSPL (TSPL in chấm ở bit 0)', (() => { const b = M.tsplTem(anh(400, 240, 2)); const dau = b.indexOf('BITMAP 0,0,50,240,0,') + 'BITMAP 0,0,50,240,0,'.length; return b[dau] === 0x00; })());

  // ── S · tĩnh: hết số cứng 40 × 30 (K4: mọi chỗ cùng khuôn) ──
  const CUNG = /40x30|40mm|29\.5|40 ?[×x] ?30|temRong|temCao|rongMm: ?40/;
  const tepClient = cacTep(path.join(GOC, 'client', 'src'), ['.js', '.jsx']);
  const conCung = tepClient.filter((f) => CUNG.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(GOC, f));
  ca('S1 client/src không còn 40x30 · 40mm · 29.5 · temRong · temCao', conCung.length === 0, conCung);
  const tepTram = cacTep(path.join(GOC, 'tram_in'), ['.js']).filter((f) => !f.endsWith('thu_tram.js'));
  const conCungTram = tepTram.filter((f) => CUNG.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(GOC, f));
  ca('S2 tram_in (trừ bài thử) không còn số cứng 40 × 30', conCungTram.length === 0, conCungTram);
  const tepServer = cacTep(path.join(GOC, 'server'), ['.js']);
  const conCungServer = tepServer.filter((f) => /40x30|temRong|rongMm: ?40/.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(GOC, f));
  ca('S3 server không có số cứng khổ tem 40 × 30', conCungServer.length === 0, conCungServer);
  const inPhieuJsx = doc('client', 'src', 'components', 'InPhieu.jsx');
  ca('S4 InPhieu.jsx: tờ tem rộng theo t.rong, cao theo t.cao trừ chừa mép (không viết cứng)', /width: `\$\{t\.rong\}mm`, height: `\$\{t\.cao - CHUA_MEP_TEM_MM\}mm`/.test(inPhieuJsx) && /const CHUA_MEP_TEM_MM = 0\.5;/.test(inPhieuJsx));
  ca('S4b InPhieu.jsx: @page tem suy từ khổ cài (khoGiayTem), lề 0 cho tem — không còn bảng khổ cứng cho tem',
    /size: \$\{KHO_GIAY\[kho\] \|\| khoGiayTem\(kho\) \|\| 'auto'\}; margin: \$\{khoGiayTem\(kho\) \? '0' : '2mm'\}/.test(inPhieuJsx) && /import \{ khoGiayTem,[^}]*\} from '\.\.\/utils\/inPhieu'/.test(inPhieuJsx));
  const veTrang = doc('client', 'src', 'pages', 'TramIn', 'VeTrang.jsx');
  ca('S5 VeTrang.jsx: khổ tem đọc từ docBoIn(st).tem (cài đặt đi cùng lệnh), @page theo viec.kho', /const khoTem = docBoIn\(st\)\.tem;/.test(veTrang) && /taiLieuIn\(`Tem \$\{ma\}`, than, viec\.kho\)/.test(veTrang) && !/'40x30'/.test(veTrang));
  ca('S5b VeTrang.jsx: khung tem = rộng × 8 chấm, cao × 8 chấm (203 dpi), hằng 8', /rong: khoTem\.rong \* CHAM_MOI_MM, cao: khoTem\.cao \* CHAM_MOI_MM/.test(veTrang) && /const CHAM_MOI_MM = 8;/.test(veTrang));
  ca('S5c VeTrang.jsx: khe (mm) đi từ khổ cài tới ve() → trạm (dungTaiLieu trả khe, ve() chuyển khe)', /khe: khoTem\.khe/.test(veTrang) && /\{ taiLieu, chon, rong, cao, khe \} = dungTaiLieu/.test(veTrang) && /h: r\.height, rong, cao, khe \}/.test(veTrang));
  ca('S9 tram_in/ve.js chuyển khe của tờ sang ảnh gửi máy in', /khe: v\.khe/.test(doc('tram_in', 've.js')));
  const caiDat = doc('client', 'src', 'pages', 'InvoiceSettings.jsx');
  ca('S6 Cài đặt hoá đơn: hết KHO_TEM, kiểm khổ tem TRƯỚC khi gửi và dừng khi sai', !/\bKHO_TEM\b/.test(caiDat)
    && /const loiKhoTem = boInDaNap \? kiemKhoTem\(boIn\.tem\) : null;/.test(caiDat) && /if \(loiKhoTem\) \{ baoLoi\("Chưa lưu được", loiKhoTem\); return; \}/.test(caiDat));
  ca('S6b Cài đặt hoá đơn: tem có ba ô số rộng / cao / khe, giới hạn lấy từ KHO_TEM_HAN (min = đầu, max = cuối)',
    /l === "tem" \? \(/.test(caiDat) && /O_KHO_TEM\.map/.test(caiDat) && /min=\{KHO_TEM_HAN\[k\]\[0\]\} max=\{KHO_TEM_HAN\[k\]\[1\]\}/.test(caiDat) && /\['rong', 'rộng'\], \['cao', 'cao'\], \['khe', 'khe'\]/.test(caiDat));
  ca('S6c Cài đặt hoá đơn: lưu số (không lưu chuỗi) cho cả ba trường', /rong: Number\(boIn\.tem\.rong\), cao: Number\(boIn\.tem\.cao\), khe: Number\(boIn\.tem\.khe\)/.test(caiDat) && /saveConfig\(config, boInLuu,/.test(caiDat));
  const tramInJsx = doc('client', 'src', 'pages', 'TramIn', 'index.jsx');
  ca('S7 màn Trạm in: có dòng chỉ xem "sửa ở Cài đặt hoá đơn", KHÔNG có ô nhập khổ tem (một chỗ sửa duy nhất)',
    /Khổ tem: \{khoTem\.rong\} × \{khoTem\.cao\} mm · sửa ở <Link to="\/invoice-settings">Cài đặt hoá đơn<\/Link>/.test(tramInJsx) && !/KHO_TEM_HAN|kiemKhoTem|type="number"/.test(tramInJsx));
  ca('S8 inPhieu.js không còn xuất KHO_TEM (danh sách khổ tem cố định)', !/export const KHO_TEM\b/.test(doc('client', 'src', 'utils', 'inPhieu.js')));
}

main().then(() => {
  console.log(`\n${dat} đạt · ${hong} hỏng\n`);
  process.exit(hong ? 1 : 0);
}).catch((e) => {
  console.error(`\n✖ Bài thử sập: ${e.message}\n`);
  process.exit(2);
});
