#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ QUET-2 (giao diện) — quầy đồng bộ chip voucher với máy chủ + màn khách "chọn voucher" + công tắc Cài đặt.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có thanBaoGio / nhanChonMayChu, chưa có ManChonVoucher.jsx). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_QUET2b.js   [--client <thư mục client/src thay thế — đột biến>]
 *  - Hàm thuần BanHang/tinh.js nạp bằng import() (khuôn thu_BH1.js).
 *  - ManChonVoucher.jsx dựng THẬT bằng esbuild + react-dom/server rồi vẽ ra HTML (khuôn thu_ANHMON1.js H7) — khoá nhánh vẽ, không chỉ dò chuỗi.
 *  - Chỗ nối ở BanHangMoi.jsx / MaGhep.jsx / ManChay.jsx / CaiDat/ManKhach.jsx: dò chuỗi (có ghi giới hạn) — đường thật thử tay B2.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iCl = process.argv.indexOf('--client');
const SRC = iCl > 0 && process.argv[iCl + 1] ? path.resolve(process.argv[iCl + 1]) : path.join(GOC, 'client', 'src');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log(`\n${t}`);
const doc = (...p) => { try { return fs.readFileSync(path.join(SRC, ...p), 'utf8'); } catch { return ''; } };
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function dung(tep) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = esbuild.buildSync({
    stdin: { contents: `import C from ${JSON.stringify(tep)}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (p) => renderToStaticMarkup(createElement(C, p));`,
      resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
    define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent', loader: { '.css': 'empty', '.png': 'dataurl' },
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports.ve;
}

async function main() {
  // ═════════════ T12/T13 — hàm thuần quầy ═════════════
  muc('T12/T13. Hàm thuần quầy (BanHang/tinh.js)');
  let T = {};
  try { T = await import(pathToFileURL(path.join(SRC, 'pages', 'BanHang', 'tinh.js')).href); } catch (e) { k('nạp tinh.js', false, e.message); }
  const f = (ten) => (typeof T[ten] === 'function' ? T[ten] : () => { throw new Error('thiếu hàm ' + ten); });
  const thu = (ten, fn) => { try { const r = fn(); k(ten, r === true, r === true ? '' : String(r)); } catch (e) { k(ten, false, e.message); } };
  const gio = [{ product_id: 7, sx_product_type: 'tra', sx_product_id: 3, quantity: 2 }];
  const khach = { phone: '0912000111', name: 'Khách A' };
  thu('T13 thanBaoGio: có khách + món → đúng thân tinh-thu (cùng thanTinhThu, kèm voucher)', () =>
    bang(f('thanBaoGio')({ gio, khach, ma: '', vouchers: ['AB'] }), f('thanTinhThu')(gio, khach, '', null, ['AB'])) || JSON.stringify(f('thanBaoGio')({ gio, khach, ma: '', vouchers: ['AB'] })));
  // MANKHACH-3 (chủ quán duyệt C1 — LUAT §6.8): giỏ hiện từ món đầu cho MỌI khách → "không khách" / "khách không SĐT" KHÔNG còn null
  thu('T13a thanBaoGio → null: giỏ rỗng / giỏ nạp / đang mở QR (đơn mới, thu xong → máy chủ xoá chọn) — có khách lẫn không khách', () => [
    f('thanBaoGio')({ gio: [], khach, ma: '' }), f('thanBaoGio')({ gio: [], khach: null, ma: '' }),
    f('thanBaoGio')({ gio: [{ product_id: -2000001, quantity: 1, goi_nap_id: 1 }], khach, ma: '' }), f('thanBaoGio')({ gio, khach, ma: '', qr: { id: 1 } }),
    f('thanBaoGio')({ gio, khach: null, ma: '', qr: { id: 1 } }),
  ].every((x) => x === null) || 'có ca không null');
  thu('T13b thanBaoGio: không khách / khách không SĐT + món → thân tinh-thu khách lẻ (customer_phone null)', () =>
    (bang(f('thanBaoGio')({ gio, khach: null, ma: '' }), f('thanTinhThu')(gio, null, '', null, []))
      && f('thanBaoGio')({ gio, khach: { name: 'Lẻ' }, ma: '' })?.customer_phone === null) || JSON.stringify(f('thanBaoGio')({ gio, khach: null, ma: '' })));
  thu('T12 nhanChonMayChu: lan MỚI hơn → nhận chon + lý do + lan', () => bang(f('nhanChonMayChu')(5, { chon: ['X'], ly_do: { Y: 'hỏng' }, lan: 6 }), { chon: ['X'], loi: { Y: 'hỏng' }, lan: 6 }));
  thu('T12a nhanChonMayChu: lan BẰNG / CŨ hơn → null (bản về muộn không ghi đè)', () => f('nhanChonMayChu')(6, { chon: ['X'], lan: 6 }) === null && f('nhanChonMayChu')(7, { chon: [], lan: 6 }) === null);
  thu('T12b nhanChonMayChu: kết quả rỗng / không có chon → null', () => f('nhanChonMayChu')(0, null) === null && f('nhanChonMayChu')(0, { lan: 9 }) === null);
  // soát vòng 1: quyết định lúc bấm thu + báo lại giỏ nằm trong hàm thuần (trước là dò chuỗi N3 — xanh oan với `if (false && …)`)
  thu('T15e canChotVoucher: có màn khách + giỏ thường → hỏi khoá; không màn khách / giỏ nạp → không', () =>
    f('canChotVoucher')(true, false) === true && f('canChotVoucher')(false, false) === false && f('canChotVoucher')(true, true) === false || 'sai một nhánh');
  const vuaDoi = { loi: { code: 'VOUCHER_VUA_DOI', chon: ['A1'], ly_do: { B2: 'hỏng' }, lan: 7 } };
  thu('T15f xetChotVoucher: 409 VOUCHER_VUA_DOI → DỪNG (không tạo phiên), mang danh sách + lý do + lan của máy chủ, lời "Khách vừa đổi voucher"', () =>
    bang(f('xetChotVoucher')(vuaDoi), { chon: ['A1'], loi: { B2: 'hỏng' }, lan: 7, bao: 'Khách vừa đổi voucher — kiểm lại rồi thu' }) || JSON.stringify(f('xetChotVoucher')(vuaDoi)));
  thu('T15g xetChotVoucher: khớp (ok) / mất mạng / lỗi khác → null (thu tiếp — màn khách hỏng không chặn bán)', () =>
    [{ kq: { ok: true } }, { mang: true }, { loi: { code: 'KHONG_THAY_QUAY' } }, null].every((r) => f('xetChotVoucher')(r) === null) || 'có ca không null');
  // soát vòng 2: hai chiều đồng bộ quầy ↔ máy chủ là hàm thuần (trước: N4/N5 dò chuỗi — `if (true)` / xoá nhánh nhận vẫn xanh)
  thu('T12c latQuaMayChu: có màn khách ghép → chạm chip đi máy chủ; không → lật tại chỗ', () =>
    f('latQuaMayChu')(true) === true && f('latQuaMayChu')(false) === false || 'sai một nhánh');
  thu('T12d xetLatVoucher: có kq → nhan · KHONG_CON_GIO → tai_cho_bao_lai · mất mạng / chưa có quầy → tai_cho · lỗi khác (QUA_SO_VOUCHER…) → bao_loi', () => {
    const x = f('xetLatVoucher');
    const ra = [x({ kq: { chon: [], lan: 1 } }), x({ loi: { code: 'KHONG_CON_GIO' } }), x({ mang: true }), x({ loi: { code: 'QUA_SO_VOUCHER', message: 'tối đa' } }),
      x({ loi: { code: 'DANG_THU' } })];
    return bang(ra, ['nhan', 'tai_cho_bao_lai', 'tai_cho', 'bao_loi', 'bao_loi']) || JSON.stringify(ra);
  });
  thu('T12e xetHoiNhip: chua_co_gio → bao_lai · có kq → nhan (khách chạm trên màn khách → quầy nhận) · mất mạng / lỗi → null', () => {
    const x = f('xetHoiNhip');
    const ra = [x({ kq: { chon: [], lan: 0, chua_co_gio: true } }), x({ kq: { chon: ['A'], lan: 3 } }), x({ mang: true }), x({ loi: { code: 'X' } })];
    return bang(ra, ['bao_lai', 'nhan', null, null]) || JSON.stringify(ra);
  });
  // soát vòng 3: MỘT cổng nhận danh sách máy chủ (lượt khách + số lan) — cả nhánh 409 lúc thu cũng đi qua cổng này
  thu('T12g nhanTraLoi: lượt khách cũ → null (kể cả ép); lan cũ → null; lan cũ + ép (409 lúc thu: máy chủ thắng) → nhận; lan mới → nhận', () => {
    const x = f('nhanTraLoi');
    const kq = { chon: ['A'], ly_do: {}, lan: 5 };
    const ra = [x({ luot: 1, luotHienTai: 2, lanDaBiet: 0, kq }), x({ luot: 1, luotHienTai: 2, lanDaBiet: 0, kq, ep: true }),
      x({ luot: 2, luotHienTai: 2, lanDaBiet: 5, kq }), x({ luot: 2, luotHienTai: 2, lanDaBiet: 9, kq, ep: true }), x({ luot: 2, luotHienTai: 2, lanDaBiet: 4, kq })];
    return bang(ra, [null, null, null, { chon: ['A'], loi: {}, lan: 5 }, { chon: ['A'], loi: {}, lan: 5 }]) || JSON.stringify(ra);
  });
  thu('T12f nhịp hỏi voucher của quầy = 1500 ms (khách chạm → chip quầy đổi trong ≤ 2 giây)', () => T.NHIP_HOI_VC_MS === 1500 || String(T.NHIP_HOI_VC_MS));
  thu('T10b canBaoLaiGio: máy chủ báo chua_co_gio → true (quầy báo lại giỏ); trả lời thường / rỗng → false', () =>
    f('canBaoLaiGio')({ chon: [], lan: 0, chua_co_gio: true }) === true && f('canBaoLaiGio')({ chon: [], lan: 0 }) === false && f('canBaoLaiGio')(null) === false || 'sai một nhánh');

  // ═════════════ A1/A6 — màn khách chọn voucher (vẽ thật) ═════════════
  muc('A1/A6. Màn khách — ManChonVoucher.jsx (vẽ thật)');
  let ve = null;
  try { ve = dung(path.join(SRC, 'pages', 'ManKhach', 'ManChonVoucher.jsx')); } catch (e) { k('T14 dựng được ManChonVoucher.jsx để vẽ thử', false, e.message.slice(0, 160)); }
  if (ve) {
    const cv = { mon: [{ ten: 'Hồng Tân Sinh', so_luong: 2, thanh_tien: 50000 }], tam_tinh: 50000, tong: 44000,   // tổng máy chủ CỐ Ý khác 50.000 − 5.000: màn tự trừ thì đỏ
      giam: [{ ten: 'Voucher giảm 5.000đ', tien: 5000 }],
      ten_khach: null, the: [{ id: 11, mo_ta: 'Giảm 5.000đ · HSD 04/01/2027', chon: true, loi: null }, { id: 12, mo_ta: 'Giảm 10% · HSD 04/01/2027', chon: false, loi: 'Mỗi đơn chỉ dùng một voucher giảm %' },
        { id: 13, mo_ta: 'Giảm 20% · HSD 04/01/2027', chon: false, loi: null }], so_chon: 1, toi_da: 2, cho_cham: true };
    const h = ve({ cv, onCham: () => {} });
    const nut = h.match(/<button[^>]*>.*?<\/button>/g) || [];
    k('T14 vẽ 3 thẻ (nút chạm) với câu mo_ta máy chủ dựng, hiện nguyên', nut.length === 3 && ['Giảm 5.000đ · HSD 04/01/2027', 'Giảm 10% · HSD 04/01/2027', 'Giảm 20% · HSD 04/01/2027'].every((m) => h.includes(m)), h.slice(0, 300));
    k('T14a thẻ đang chọn nổi rõ (lớp mk-vc-chon + dấu ✓), thẻ chưa chọn không', /class="[^"]*mk-vc-chon[^"]*"[^>]*>[^]*?✓[^]*?Giảm 5\.000đ/.test(nut[0] || '') && !/mk-vc-chon/.test((nut[1] || '') + (nut[2] || '')), nut.join(' | ').slice(0, 300));
    k('T14b "đã chọn 1 / 2" + tiêu đề "Voucher của bạn"', /đã chọn 1 \/ 2/.test(h) && /Voucher của bạn/.test(h), h.slice(0, 200));
    k('T14c thẻ máy chủ báo hỏng: hiện lý do (lớp mk-vc-loi)', /mk-vc-loi[^>]*>Mỗi đơn chỉ dùng một voucher giảm %/.test(nut[1] || ''), (nut[1] || '').slice(0, 200));
    k('T14d bên phải: món, Tạm tính, dòng giảm, "Tạm tính sau giảm" = ĐÚNG số máy chủ (44.000đ — không tự trừ)', /2 × Hồng Tân Sinh/.test(h) && /Tạm tính<\/span><span>50\.000đ/.test(h)
      && /Voucher giảm 5\.000đ<\/span><span>−5\.000đ/.test(h) && /Tạm tính sau giảm<\/span><span[^>]*>44\.000đ/.test(h), h.slice(-400));
    k('T14e không nút thu, không QR', !/thanh toán|QR|Thu tiền/i.test(h.replace(/Tạm tính sau giảm/, '')));
    const day = ve({ cv: { ...cv, the: cv.the.map((t, i) => ({ ...t, chon: i < 2, loi: null })), so_chon: 2 }, onCham: () => {} });
    const nutDay = day.match(/<button[^>]*>/g) || [];
    k('T14f đủ N: thẻ CHƯA chọn bị tắt (disabled), thẻ đã chọn vẫn chạm được để bỏ', nutDay.length === 3 && !/disabled/.test(nutDay[0]) && !/disabled/.test(nutDay[1]) && /disabled/.test(nutDay[2]), nutDay.join(' | '));
    const tat = ve({ cv: { ...cv, the: [cv.the[0]], cho_cham: false }, onCham: () => {} });
    k('T14g công tắc tắt (cho_cham false): tiêu đề "Voucher đang áp", không nút chạm, vẫn hiện thẻ đang áp', /Voucher đang áp/.test(tat) && !/<button/.test(tat) && /Giảm 5\.000đ · HSD/.test(tat) && !/Chạm để chọn/.test(tat), tat.slice(0, 300));
    const cho = ve({ cv, onCham: () => {}, dang: 13 });
    k('T14h thẻ đang chờ máy chủ trả lời: lớp mk-vc-dang (nhấp nháy nhẹ)', /class="[^"]*mk-vc-dang[^"]*"[^>]*>[^]*?Giảm 20%/.test((cho.match(/<button[^>]*>.*?<\/button>/g) || [])[2] || ''), cho.slice(0, 200));
    const bao = ve({ cv, onCham: () => {}, bao: 'Mỗi đơn dùng tối đa 2 voucher' });
    k('T14i chạm bị từ chối → dải vàng với lời máy chủ (lớp mk-vang-bao)', /mk-vang-bao[^>]*>Mỗi đơn dùng tối đa 2 voucher/.test(bao), bao.slice(0, 200));
    const ten = ve({ cv: { ...cv, ten_khach: 'Khách A' }, onCham: () => {} });
    const giao = ve({ cv: { ...cv, phi_giao: 25000, giam: [...cv.giam, { ten: 'Voucher giảm phí giao 10.000đ', tien: 10000 }], tong: 59000 }, onCham: () => {} });
    k('T14k đơn giao: có dòng "Phí giao 25.000đ" (trước các dòng giảm); không giao → không dòng Phí giao',
      /Tạm tính<\/span><span>50\.000đ<\/span><\/div><div[^>]*><span>Phí giao<\/span><span>25\.000đ/.test(giao) && !/Phí giao<\/span>/.test(h), giao.slice(-500));
    k('T14j có tên khách (chủ quán bật hiện tên) → "Khách: Khách A"; không có → không dòng Khách', /Khách: Khách A/.test(ten) && !/Khách:/.test(h));
  }

  let veThu = null;
  try { veThu = dung(path.join(SRC, 'pages', 'ManKhach', 'ManThu.jsx')); } catch (e) { k('T14l dựng được ManThu.jsx', false, e.message.slice(0, 160)); }
  if (veThu) {
    const thuGoc = { qr: 'QR_GIA', noi_dung: 'TQD1', con_lai: 74000, con_giay: 300, tru_tai_khoan: 0, mon: [{ ten: 'Hồng Tân Sinh', so_luong: 2, thanh_tien: 50000 }], tam_tinh: 50000,
      giam: [{ ten: 'Voucher giảm 1.000đ', tien: 1000 }], ten_khach: null };
    const a = veThu({ thu: { ...thuGoc, phi_giao: 25000 }, nhanLuc: 0 }), b = veThu({ thu: thuGoc, nhanLuc: 0 });
    k('T14l màn THU đơn giao: có dòng "Phí giao 25.000đ"; không giao → không có', /Phí giao<\/span><span>25\.000đ/.test(a) && !/Phí giao/.test(b), a.slice(-500));
  }

  // ═════════════ A2/A4 — chỗ nối (dò chuỗi — giới hạn: không chạy React thật) ═════════════
  muc('A2/A4. Chỗ nối quầy · màn khách · Cài đặt (dò chuỗi)');
  const bh = doc('pages', 'BanHang', 'BanHangMoi.jsx'), mg = doc('pages', 'ManKhach', 'MaGhep.jsx'), mc = doc('pages', 'ManKhach', 'ManChay.jsx');
  const cd = doc('pages', 'CaiDat', 'ManKhach.jsx'), api = doc('utils', 'api.js');
  k('N1 api.js: manKhachApi có baoGio · hoiVoucher · latVoucher · chotVoucher (quầy) · chonVoucher (màn khách, khoá ở header)',
    /baoGio:.*\/man-khach\/quay\/gio/.test(api) && /hoiVoucher:.*\/man-khach\/quay\/voucher\?quay_id=/.test(api) && /latVoucher:.*\/man-khach\/quay\/voucher-lat/.test(api)
      && /chotVoucher:.*\/man-khach\/quay\/chot-voucher/.test(api) && /chonVoucher:.*\/man-khach\/voucher'.*tieuDeKhoa\(khoa\)/.test(api));
  k('N1a api.js: lỗi máy chủ mang theo chon + lan (409 VOUCHER_VUA_DOI → quầy nhận danh sách mới)', /err\.chon = data && data\.chon/.test(api) && /err\.lan = data && data\.lan/.test(api));
  k('N2 MaGhep.jsx useQuayManKhach trả baoGio · hoiVoucher · latVoucher · chotVoucher · baoThu (MANKHACH-2b) · moPin · layPin · dongPin (MANKHACH-2c) (lỗi mạng nuốt im — không chặn bán)',
    /return \{ q, lamMoi, baoPhien, baoGio, hoiVoucher, latVoucher, chotVoucher, baoThu, moPin, layPin, dongPin \}/.test(mg));
  const chay = (bh.match(/const chayPhien = async[^]*?thanhToanApi\.taoPhien/) || [''])[0];
  k('N3 BanHangMoi chayPhien: canChotVoucher → xetChotVoucher(chotVoucher) TRƯỚC taoPhien; có kết quả → báo + return (quyết định: T15e–T15g)',
    /if \(canChotVoucher\(coManKhach, donRieng\)\) \{[^\n]*\n\s*const luotThu = luotVc\.current;\s*const d = xetChotVoucher\(await manKhach\.chotVoucher\(vcChon\)\);\s*if \(d\) \{\s*nhanVc\(luotThu, \{ chon: d\.chon, ly_do: d\.loi, lan: d\.lan \}, true\);[^\n]*\n\s*setHoiPin\(null\); setLoi\(d\.bao\);\s*return;/.test(chay)
      && !/setVcChon\(d\./.test(chay), chay.slice(-600));
  k('N4 BanHangMoi latVoucher: latQuaMayChu → manKhach.latVoucher → xetLatVoucher quyết (nhan / bao_loi / tại chỗ + báo lại giỏ) — quyết định: T12c, T12d',
    /if \(!latQuaMayChu\(coManKhach\)\) \{ latTaiCho\(code\); return; \}/.test(bh) && /const r = await manKhach\.latVoucher\(code\);\s*const viec = xetLatVoucher\(r\);\s*if \(viec === 'nhan'\) nhanVc\(luot, r\.kq\);\s*else if \(viec === 'bao_loi'\) setLoi\(r\.loi\.message\);\s*else \{[^\n]*\n\s*latTaiCho\(code\);\s*if \(viec === 'tai_cho_bao_lai'\) setLanBaoGio\(/.test(bh));
  k('N5 BanHangMoi: báo giỏ qua thanBaoGio; hỏi nhịp mỗi NHIP_HOI_VC_MS (lấy từ tinh.js) → xetHoiNhip quyết (báo lại giỏ / nhận) — quyết định: T12e, T12f',
    /manKhach\.baoGio\(thanBaoGio\(/.test(bh) && /const r = await manKhach\.hoiVoucher\(\);\s*const viec = xetHoiNhip\(r\);\s*if \(viec === 'bao_lai'\) setLanBaoGio\([^\n]*\n\s*else if \(viec === 'nhan'\) nhanVc\(luot, r\.kq\);\s*\}, NHIP_HOI_VC_MS\)/.test(bh)
      && !/const NHIP_HOI_VC_MS/.test(bh));
  k('N5a BanHangMoi: không hỏi nhịp với giỏ nạp / gift (đơn riêng — ghép QUA-TANG-1) / lúc đang QR (không thì báo / hỏi vòng tròn)', /const canHoiVc = [^;]*&& !qr && !layDonRieng\(gio\);/.test(bh));
  k('N8 BanHangMoi boVoucher (đổi / chọn lại / bỏ khách, đơn mới) → báo lại giỏ: chọn lại CÙNG khách thì khoá giỏ không đổi, hai màn vẫn phải khớp',
    /const boVoucher = \(\) => \{ luotVc\.current\+\+; [^\n]*setLanBaoGio\(\(n\) => n \+ 1\); \};/.test(bh));
  k('N9 BanHangMoi báo giỏ: nhận trả lời qua nhanVc; báo lại khi khoá giỏ / QR / ghép màn / lanBaoGio / kênh đổi (đủ 5 phụ thuộc — KENH-1a thêm kenhId)',
    /const r = await manKhach\.baoGio\(thanBaoGio\([^\n]*\n\s*if \(r\.kq\) nhanVc\(luot, r\.kq\);/.test(bh) && /\}, \[khoaGio, !!qr, coManKhach, lanBaoGio, kenhId\]\);/.test(bh));
  k('N10 BanHangMoi nhanVc đi qua MỘT cổng nhanTraLoi (lượt + lan); chayPhien finally báo lại giỏ (thu hỏng / nhập PIN → mở khoá màn khách)',
    /const nhanVc = \(luot, kq, ep = false\) => \{\s*const n = nhanTraLoi\(\{ luot, luotHienTai: luotVc\.current, lanDaBiet: lanVc\.current, kq, ep \}\);/.test(bh)
      && /\} finally \{\s*dangGuiRef\.current = false; setDangGui\(false\); setLanBaoGio\(\(n\) => n \+ 1\);/.test(bh));
  k('N1b api.js: lỗi máy chủ mang theo ly_do (lý do voucher bị bỏ khi 409)', /err\.ly_do = data && data\.ly_do/.test(api));
  k('N6 ManChay.jsx: che_do chon_voucher → <ManChonVoucher>, chạm gửi manKhachApi.chonVoucher', /che_do === 'chon_voucher'/.test(mc) && /<ManChonVoucher/.test(mc) && /manKhachApi\.chonVoucher\(khoa,/.test(mc)
    && /setDang\(null\); hoiNgay\.current\(\);/.test(mc));
  k('N7 Cài đặt › Màn khách: ô "Cho khách tự chọn voucher" lưu man_khach_chon_voucher (thiếu = bật)', /man_khach_chon_voucher: choChon \? '1' : '0'/.test(cd)
    && /s\.man_khach_chon_voucher !== '0'/.test(cd) && /Cho khách tự chọn voucher/.test(cd));

  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { console.error(`\n✖ Bài thử sập: ${e.stack || e.message}\n`); process.exit(2); });
