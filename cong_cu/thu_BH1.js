#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ BH-1 — màn Bán hàng mới (đợt 1): phép tính thuần client/src/pages/BanHang/tinh.js + cấu trúc
 * ═══════════════════════════════════════════════════════════════════════════
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_BH1.js [--goc <thư mục>]     (in "n đạt · 0 hỏng")
 *  --goc: chạy trên bản sao cây kho (đột biến, viec/BH-1/dot_bien.py).
 *
 *  tinh.js là ES module không phụ thuộc React → nạp bằng import() trực tiếp (không dựng giả lập).
 *  Phần cấu trúc đọc file nguồn: BanHang/ không `fetch` trần, không tạo khách ở quầy, không Ghi nợ / Chưa thu, localStorage trong try;
 *  thân màn gửi máy chủ (TM1–TM6, thanTinhThu). BO-MAN-CU-1: màn cũ + dungDonHang đã xoá; công tắc → kiểu bố cục. Tên I1–I11 cũ KHÔNG dùng lại.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const BH = path.join(GOC, 'client', 'src', 'pages', 'BanHang');
const DOC = (...p) => fs.readFileSync(path.join(GOC, ...p), 'utf8');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log(`\n${t}`);
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Mọi file .js/.jsx trong BanHang/ (trừ tinh.js khi cần) → { tên: nội dung } */
function docBanHang() {
  const o = {};
  if (!fs.existsSync(BH)) return o;
  for (const f of fs.readdirSync(BH)) if (/\.(jsx?|css)$/.test(f)) o[f] = fs.readFileSync(path.join(BH, f), 'utf8');
  return o;
}

async function main() {
  let T = null;
  try { T = await import(pathToFileURL(path.join(BH, 'tinh.js')).href); } catch (e) { T = null; var loiNap = e.message; }
  k('H · nạp được BanHang/tinh.js', !!T, loiNap || '');
  const f = (ten) => (T && typeof T[ten] === 'function' ? T[ten] : () => { throw new Error('thiếu hàm ' + ten); });
  const thu = (ten, fn) => { try { k(ten, !!fn()); } catch (e) { k(ten, false, e.message); } };

  muc('F · trả lại / còn thiếu');
  thu('F1 trả lại 100.000 cho đơn 86.400 = 13.600', () => f('traLai')(86400, 100000) === 13600);
  thu('F2 đưa đúng tiền → trả lại 0, còn thiếu 0', () => f('traLai')(86400, 86400) === 0 && f('conThieu')(86400, 86400) === 0);
  thu('F3 đưa thiếu 1 đồng → còn thiếu 1, trả lại 0', () => f('conThieu')(86400, 86399) === 1 && f('traLai')(86400, 86399) === 0);
  thu('F4 chưa nhập gì (0 / NaN / undefined) → còn thiếu = phải trả', () =>
    f('conThieu')(50000, 0) === 50000 && f('conThieu')(50000, NaN) === 50000 && f('conThieu')(50000, undefined) === 50000);
  thu('F5 duDuoc: true khi đưa ≥ phải trả (kể cả đơn 0đ), false khi thiếu 1 đồng', () =>
    f('duDuoc')(50000, 50000) === true && f('duDuoc')(50000, 49999) === false && f('duDuoc')(0, 0) === true && f('duDuoc')(50000, 0) === false);

  muc('F · dãy tờ');
  const ds = (n) => f('danhSachTo')(n);
  thu('F6 phải trả 86.400 → Đúng tiền, 100.000, 200.000, 500.000 (đủ 4)', () => bang(ds(86400).map((t) => t.dua), [86400, 100000, 200000, 500000]));
  thu('F7 mỗi tờ ghi sẵn trả lại', () => bang(ds(86400).map((t) => t.traLai), [0, 13600, 113600, 413600]));
  thu('F8 chỉ tờ LỚN HƠN số phải trả: 50.000 → không có tờ 50.000', () => bang(ds(50000).map((t) => t.dua), [50000, 100000, 200000, 500000]));
  thu('F9 49.999 → có tờ 50.000 (ngay dưới ngưỡng)', () => bang(ds(49999).map((t) => t.dua), [49999, 50000, 100000, 200000]));
  thu('F10 tối đa 4 nút (Đúng tiền + 3 tờ)', () => ds(1000).length === 4);
  thu('F11 phải trả 500.000 → chỉ còn Đúng tiền', () => bang(ds(500000).map((t) => t.dua), [500000]));
  thu('F12 phải trả 0 hoặc âm → không có nút nào', () => ds(0).length === 0 && ds(-5).length === 0);
  thu('F13 nút đầu đánh dấu dungTien', () => ds(86400)[0].dungTien === true && !ds(86400)[1].dungTien);

  muc('B · tách trang theo độ rộng');
  const tt = (r, kieu) => f('tachTrang')(r, kieu);
  thu('B1 599 px tự động → hai trang', () => tt(599, 'tudong') === 'hai-trang');
  thu('B2 600 px tự động → hai cột (hẹp HƠN 600 mới tách trang)', () => tt(600, 'tudong') === 'hai-cot');
  thu('B3 601 px tự động → hai cột', () => tt(601, 'tudong') === 'hai-cot');
  thu('B4 kiểu Điện thoại ép hai trang dù rộng 1200', () => tt(1200, 'dienthoai') === 'hai-trang');
  thu('B5 kiểu Máy tính bảng ép hai cột dù rộng 320', () => tt(320, 'maytinhbang') === 'hai-cot');
  // BH-GON-1: từ 769 px có thanh bên 240 px — so phần còn lại với cùng ngưỡng 600
  thu('B7 768 px (chưa có thanh bên) → hai cột; 769 px (còn 529) → hai trang', () => tt(768, 'tudong') === 'hai-cot' && tt(769, 'tudong') === 'hai-trang');
  thu('B8 iPad đứng 820 / 834 → hai trang; ngay biên 839 (còn 599) hai trang, 840 (còn 600) hai cột', () => bang([820, 834, 839, 840].map((r) => tt(r, 'tudong')), ['hai-trang', 'hai-trang', 'hai-trang', 'hai-cot']));
  thu('B9 (K5) iPad ngang 1024 / 1180, máy tính 1280 → vẫn hai cột', () => [1024, 1180, 1280].every((r) => tt(r, 'tudong') === 'hai-cot'));
  thu('B6 kiểu lạ / thiếu → coi như Tự động', () => tt(500, 'xyz') === 'hai-trang' && tt(900, undefined) === 'hai-cot');

  // BO-MAN-CU-1 (chủ quán 11.11): không còn công tắc màn cũ / mới — máy chỉ nhớ KIỂU bố cục (docKieu / ghiKieu).
  muc('A · kiểu bố cục theo máy (localStorage, hỏng thì Tự động)');
  const kho = () => { const m = {}; return { getItem: (a) => (a in m ? m[a] : null), setItem: (a, v) => { m[a] = String(v); }, m }; };
  const khoHong = { getItem: () => { throw new Error('bị chặn'); }, setItem: () => { throw new Error('bị chặn'); } };
  thu('A1 kho trống → Tự động (mặc định)', () => f('docKieu')(kho()) === 'tudong');
  thu('A2 ghi Máy tính bảng rồi đọc lại', () => { const s = kho(); f('ghiKieu')(s, 'maytinhbang'); return f('docKieu')(s) === 'maytinhbang'; });
  thu('A3 ghi Điện thoại rồi Tự động → đọc lại Tự động', () => { const s = kho(); f('ghiKieu')(s, 'dienthoai'); f('ghiKieu')(s, 'tudong'); return f('docKieu')(s) === 'tudong'; });
  thu('A4 kho ném lỗi khi đọc → Tự động, không ném', () => f('docKieu')(khoHong) === 'tudong');
  thu('A5 kho ném lỗi khi ghi → không ném', () => { f('ghiKieu')(khoHong, 'tudong'); return true; });
  thu('A6 không có kho (undefined) → Tự động', () => f('docKieu')(undefined) === 'tudong');
  thu('A7 giá trị lạ trong kho → Tự động; ghi kiểu lạ → lưu Tự động', () => {
    const a = kho(); a.setItem(T.KHOA_KIEU, 'tuyet-voi');
    const b = kho(); f('ghiKieu')(b, 'xyz');
    return f('docKieu')(a) === 'tudong' && b.m[T.KHOA_KIEU] === 'tudong';
  });
  thu('A8 (BO-MAN-CU-1) không còn công tắc màn cũ: tinh.js không xuất docCongTac / ghiCongTac / KHOA_CONG_TAC', () => !('docCongTac' in T)
    && !('ghiCongTac' in T) && !('KHOA_CONG_TAC' in T));

  muc('D · giá hạng hiển thị / giỏ');
  thu('D1 giaHang 96.000 hạng 10% → 86.400 và coGiam', () => { const g = f('giaHang')(96000, 10); return g.goc === 96000 && g.hang === 86400 && g.coGiam === true; });
  thu('D2 không hạng (0%) → giá = gốc, không gạch', () => { const g = f('giaHang')(96000, 0); return g.hang === 96000 && g.coGiam === false; });
  thu('D3 làm tròn: 25.000 giảm 7% = 23.250', () => f('giaHang')(25000, 7).hang === 23250);
  thu('D4 % quá lớn bị chặn ở 90: 100.000 @ 120% → 10.000', () => f('giaHang')(100000, 120).hang === 10000);
  thu('D5 % âm / NaN → coi 0', () => f('giaHang')(100000, -5).hang === 100000 && f('giaHang')(100000, NaN).hang === 100000);
  thu('D6 phanTramHang: nhóm đặc biệt lấy special_discount_percent', () =>
    f('phanTramHang')({ usable: true, discount_percent: 10, special_discount_percent: 5 }, true) === 5 &&
    f('phanTramHang')({ usable: true, discount_percent: 10, special_discount_percent: 5 }, false) === 10);
  thu('D7 phanTramHang: hạng hết hạn (usable false) / không có → 0', () =>
    f('phanTramHang')({ usable: false, discount_percent: 10 }, false) === 0 && f('phanTramHang')(null, false) === 0);

  const sp = (id, gia, dacBiet = false) => ({ sx_product_type: 'juice', sx_product_id: id, unit_price: gia, quantity: 1, is_special_group: dacBiet });
  const hang10 = { usable: true, discount_percent: 10, special_discount_percent: 5 };
  thu('D8 tinhGio khách lẻ: 2 ly 35.000 → tổng 70.000', () => {
    const g = f('tinhGio')([{ ...sp(1, 35000), quantity: 2 }], {});
    return g.tamTinh === 70000 && g.giamHang === 0 && g.tong === 70000;
  });
  thu('D9 tinhGio hạng 10%: 96.000 → giamHang 9.600, tổng 86.400', () => {
    const g = f('tinhGio')([sp(1, 96000)], { hang: hang10 });
    return g.giamHang === 9600 && g.tong === 86400;
  });
  thu('D10 tinhGio: mỗi dòng có giaHang (cho gạch ngang)', () => {
    const g = f('tinhGio')([sp(1, 96000), sp(2, 25000, true)], { hang: hang10 });
    return bang(g.dong.map((d) => d.giaHang), [86400, 23750]);
  });
  thu('D11 tinhGio Flash đang chạy trên món → hạng KHÔNG cộng (đúng máy chủ)', () => {
    const flash = { is_flash_now: true, percent: 20, product_keys: ['juice_1'] };
    const g = f('tinhGio')([sp(1, 100000), sp(2, 50000)], { hang: hang10, flash });
    return g.giamFlash === 20000 && g.giamHang === 0 && g.tong === 130000;
  });
  thu('D12 tinhGio Flash không đang chạy → không giảm', () => {
    const flash = { is_flash_now: false, percent: 20, product_keys: ['juice_1'] };
    return f('tinhGio')([sp(1, 100000)], { flash }).tong === 100000;
  });
  // KHACH-CK-1 (chủ quán 29.10): bỏ chiết khấu riêng từng khách — tinhGio không còn nhận khachGiam.
  thu('D13 khachGiam 10 % truyền vào (kiểu cũ) bị bỏ qua: tổng 100.000', () => f('tinhGio')([sp(1, 100000)], { khachGiam: { loai: 'percent', gia_tri: 10 } }).tong === 100000);
  thu('D14 khachGiam cố định 50.000 (kiểu cũ) bị bỏ qua: tổng 30.000, không còn khoá giamKhach', () => { const g = f('tinhGio')([sp(1, 30000)], { khachGiam: { loai: 'fixed', gia_tri: 50000 } }); return g.tong === 30000 && !('giamKhach' in g); });
  thu('D15 giỏ trống → mọi số 0', () => { const g = f('tinhGio')([], {}); return g.tamTinh === 0 && g.tong === 0; });

  muc('E · thêm vào giỏ / ghi chú nhanh');
  const sanPham = (o = {}) => ({ name: 'Trà', price: 25000, stock_quantity: 5, khong_quan_kho: false, ...o });
  thu('E1 sản phẩm chưa có giá (null / 0) → báo "chưa có giá bán"', () =>
    /chưa có giá bán/.test(f('kiemTraThem')(sanPham({ price: null }), 0, 1) || '') && /chưa có giá bán/.test(f('kiemTraThem')(sanPham({ price: 0 }), 0, 1) || ''));
  thu('E2 hết hàng (tồn 0) → báo hết hàng', () => /hết hàng/.test(f('kiemTraThem')(sanPham({ stock_quantity: 0 }), 0, 1) || ''));
  thu('E3 đang có 4 + thêm 1 với tồn 5 → được (ngay dưới)', () => f('kiemTraThem')(sanPham(), 4, 1) === null);
  thu('E4 đang có 5 + thêm 1 với tồn 5 → không đủ hàng (ngay trên)', () => /Không đủ hàng/.test(f('kiemTraThem')(sanPham(), 5, 1) || ''));
  thu('E5 khong_quan_kho: bỏ qua tồn', () => f('kiemTraThem')(sanPham({ khong_quan_kho: true, stock_quantity: 0 }), 99, 3) === null);
  // TOPPING-1 (chủ quán duyệt bỏ ghiChuMacDinh.js — ghi chú nhanh + topping cài theo TỪNG món): E6 cũ thử bộ viết cứng theo nhóm, nay thay bằng E8–E13.
  thu('E8 coTuyChon: món có topping hoặc ghi chú nhanh → mở khung; không có cả hai → chạm là vào giỏ', () =>
    f('coTuyChon')({ topping: [3] }) && f('coTuyChon')({ ghi_chu_nhanh: ['Ít đá'] }) && !f('coTuyChon')({ topping: [], ghi_chu_nhanh: [] }) && !f('coTuyChon')({}));
  const tpA = (so_phan) => ({ product_id: 9, sx_product_type: 'pos', sx_product_id: 9, unit_price: 10000, so_phan });
  thu('E9 khoaGop: cùng món + cùng topping (khác thứ tự) + cùng ghi chú → cùng khoá; khác phần / ghi chú → khác', () => {
    const g = f('khoaGop'), b = { product_id: 5, note: 'Ít đá' };
    return g({ ...b, topping: [tpA(2), { ...tpA(1), product_id: 8 }] }) === g({ ...b, topping: [{ ...tpA(1), product_id: 8 }, tpA(2)] })
      && g({ ...b, topping: [tpA(2)] }) !== g({ ...b, topping: [tpA(1)] }) && g({ ...b, topping: [] }) !== g({ ...b, note: '', topping: [] });
  });
  thu('E10 tinhGio: 2 ly 45.000 + 2 phần topping 10.000 → 130.000 (tính tay); hạng 10 % giảm cả topping → 117.000', () =>
    f('tinhGio')([{ product_id: 5, unit_price: 45000, quantity: 2, topping: [tpA(2)] }], {}).tong === 130000
    && f('tinhGio')([{ product_id: 5, unit_price: 45000, quantity: 2, topping: [tpA(2)] }], { hang: { usable: true, discount_percent: 10 } }).tong === 117000);
  thu('E11 tpCanTrongGio: topping trong ly × số ly + dòng bán riêng, bỏ dòng đang sửa', () => {
    const gio = [{ key: 1, product_id: 5, quantity: 2, topping: [tpA(3)] }, { key: 2, product_id: 9, quantity: 1 }, { key: 3, product_id: 6, quantity: 1, topping: [tpA(1)] }];
    return f('tpCanTrongGio')(gio, 9) === 8 && f('tpCanTrongGio')(gio, 9, 1) === 2;
  });
  thu('E12 viTriMayChu / soDongMayChu: dòng topping máy chủ ghi ngay sau món, thẻ cuối', () => {
    const gio = [{ product_id: 5, quantity: 1, topping: [tpA(1), { ...tpA(1), product_id: 8 }] }, { the: { tier_id: 1 } }, { product_id: 6, quantity: 1 }];
    return bang(f('viTriMayChu')(gio), [0, 4, 3]) && f('soDongMayChu')(gio) === 5;
  });
  thu('E13 thanTinhThu gửi topping { product_id, khoá SX, so_phan } — KHÔNG gửi giá; dòng không topping không có khoá topping', () => {
    const t = f('thanTinhThu')([{ product_id: 5, sx_product_type: 'pos', sx_product_id: 5, quantity: 2, unit_price: 45000, topping: [tpA(2)] },
      { product_id: 6, sx_product_type: 'pos', sx_product_id: 6, quantity: 1, unit_price: 20000 }], null, '');
    return bang(t.items[0].topping, [{ product_id: 9, sx_product_type: 'pos', sx_product_id: 9, so_phan: 2 }]) && !('topping' in t.items[1]);
  });
  thu('E7 ghép ghi chú: bật / tắt từng nhãn + ô tự gõ, bỏ trùng, cắt 200 ký tự', () => {
    const g = f('ghepGhiChu');
    return g(['Ít đá', 'Ít ngọt'], ' ít đá ') === 'Ít đá, Ít ngọt' && g([], '') === '' && g(['a'], 'x'.repeat(300)).length === 200;
  });

  // BO-MAN-CU-1 (soát vòng 2): bỏ dungDonHang (thân POST /orders thẳng — màn không gọi, máy chủ nay chặn ví / CK / nợ / gói ở đường đó).
  // Phần TM khoá ĐÚNG thân màn gửi: thanTinhThu = thân tinh-thu = phần `don` của phiên thu (tinh.js thanPhien).
  muc('TM · thân màn gửi máy chủ (thanTinhThu)');
  const gio = [{ product_id: 7, sx_product_type: 'juice', sx_product_id: 3, quantity: 2, unit_price: 35000, note: '  Ít đá ' }];
  const khach = { phone: '0912345678', name: 'Chị Hoa', balance: 50000 };
  const than = (o = {}) => f('thanTinhThu')(o.gio || gio, 'khach' in o ? o.khach : khach, o.ma || '');
  const TIEN = ['payment_method', 'cash_amount', 'cash_received', 'change_amount', 'transfer_amount', 'balance_amount', 'parent_balance_amount', 'debt_amount'];
  thu('TM1 khách lẻ: customer_phone null, customer_name "Khách lẻ"; không trường tiền nào (máy chủ tự tính, phiên quyết cách trả)', () => {
    const d = than({ khach: null });
    return d.customer_phone === null && d.customer_name === 'Khách lẻ' && TIEN.every((x) => !(x in d));
  });
  thu('TM2 khách quen: gửi SĐT + tên, vẫn không trường tiền nào', () => { const d = than(); return d.customer_phone === '0912345678' && d.customer_name === 'Chị Hoa' && TIEN.every((x) => !(x in d)); });
  thu('TM3 món: from_package false, ghi chú cắt khoảng trắng; không gói (package_buy / customer_package_id), không thẻ', () => {
    const d = than();
    const it = d.items[0];
    return d.items.length === 1 && it.from_package === false && it.note === 'Ít đá' && it.quantity === 2 && it.product_id === 7
      && !('package_buy' in d) && !('customer_package_id' in d) && !('membership_buy' in d);
  });
  thu('TM4 khách hồ sơ cũ có mức 10 % → KHÔNG gửi chiết khấu riêng (discount / discount_type / discount_value / discount_reason) — KHACH-CK-1', () => {
    const d = than({ khach: { ...khach, discount_type: 'percent', discount_value: 10 } });
    return ['discount', 'discount_type', 'discount_value', 'discount_reason'].every((x) => !(x in d));
  });
  thu('TM5 mã gõ thường có khoảng trắng → discount_code chữ hoa đã cắt; không mã → null', () => than({ ma: ' giam10 ' }).discount_code === 'GIAM10'
    && than().discount_code === null);
  thu('TM6 (BO-MAN-CU-1) tinh.js không còn dungDonHang (thân đơn POST /orders thẳng)', () => !('dungDonHang' in T));
  muc('Cấu trúc nguồn');
  const F = docBanHang();
  const tenFile = Object.keys(F);
  k('S1 thư mục BanHang/ có file giao diện (.jsx)', tenFile.some((n) => n.endsWith('.jsx')));
  const jsx = Object.entries(F).filter(([n]) => /\.jsx?$/.test(n));
  const sach = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  k('S2 BanHang/ không `fetch(` trần (chỉ qua utils/api.js)', jsx.every(([, s]) => !/\bfetch\s*\(/.test(sach(s))), jsx.filter(([, s]) => /\bfetch\s*\(/.test(sach(s))).map(([n]) => n).join(','));
  k('S3 mọi `localStorage` / `sessionStorage` nằm trong try (hoặc qua kho truyền vào tinh.js)',
    jsx.every(([, s]) => { const c = sach(s); return !/\b(localStorage|sessionStorage)\b/.test(c) || /try\s*\{[^}]*\b(localStorage|sessionStorage)\b/.test(c); }));
  k('S4 không tạo khách ở quầy (luật 6): không gọi registrations / "Thêm khách"', jsx.every(([, s]) => !/registrations|Thêm khách/i.test(sach(s))));
  k('S5 không Ghi nợ / Chưa thu / mang ra bàn (mục 1.1 DAC_TA_BAN_HANG_2410)', jsx.every(([, s]) => !/Ghi nợ|Chưa thu|mang ra bàn/i.test(s)));
  k('S6 dùng chữ "trả lại", không "thối"', jsx.every(([, s]) => !/\bthối\b/i.test(s)) && jsx.some(([, s]) => /Trả lại/.test(s)));
  k('S7 gọi QrScanModal + InvoicePrint sẵn có', jsx.some(([, s]) => /QrScanModal/.test(s)) && jsx.some(([, s]) => /InvoicePrint/.test(s)));
  const app = DOC('client', 'src', 'App.jsx');
  k('S8 App.jsx: route trang chủ trỏ TrangChu (chọn màn theo công tắc)', /<Route index element=\{<TrangChu\s*\/>\}\s*\/>/.test(app));
  k('S9 App.jsx: không còn `<Sales />` làm route trang chủ', !/<Route index element=\{<Sales\s*\/>\}/.test(app));
  k('S10 (BO-MAN-CU-1) màn cũ đã xoá: không còn pages/Sales.jsx', !fs.existsSync(path.join(GOC, 'client', 'src', 'pages', 'Sales.jsx')));
  const kiem = DOC('kiem_tra_truoc_khi_giao.js');
  k('S11 kiem_tra_truoc_khi_giao.js chạy thu_BH1.js', /'cong_cu\/thu_BH1\.js'[,\]][^\n]*chayBaiThat\(bai\)/.test(kiem));
  k('S12 kết thúc: lưới món khoá (bh-khoa) khi xong && !daIn', jsx.some(([, s]) => /xong && !daIn \? ' bh-khoa'/.test(s)));
  k('S13 chống bấm đôi: dangGuiRef chặn trong thu() + nút Đã nhận tiền disabled theo dangGui', jsx.some(([, s]) => /if \(dangGuiRef\.current \|\|/.test(s)) && jsx.some(([, s]) => /disabled=\{dangGui \|\| !duDuoc/.test(s)));

  console.log(`\nBH-1: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { console.error('thu_BH1 sập:', e); process.exit(2); });
