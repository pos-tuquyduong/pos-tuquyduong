#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DON-GOP-1 — mục "📦 Đơn": đơn quầy + đơn App + đơn giao MỘT danh sách (GET /api/pos/orders trả nguồn + bước; phép tính thuần của màn; menu; chuyển hướng /don-app)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho POS: node cong_cu/thu_DONGOP1.js
 *  --goc <thư mục>: chạy trên bản sao cây kho (đột biến — viec/DON-GOP-1/dot_bien.py; bằng chứng đỏ). Mặc định: cây chứa file này.
 *  Kho thử libsql thật; hàng đơn / phiên / đơn App / thẻ giao ghi THẲNG vào kho (số mong đợi viết cứng, không đọc lại từ hàm đang thử).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_dongop1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_dongop1_nv_' + crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = KHOA_NV;

let dat = 0, hong = 0, soCa = 0;
const k = (ten, dung, them = '') => {
  soCa++;
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const js = (x) => JSON.stringify(x);
const CL = (...p) => path.join(GOC, 'client', 'src', ...p);
const doc = (...p) => { try { return fs.readFileSync(CL(...p), 'utf8'); } catch { return ''; } };
const nap = async (...p) => { try { return await import(pathToFileURL(CL(...p)).href); } catch (e) { return { loiNap: e.message }; } };

// ═══ D · giao diện: dựng THÀNH PHẦN THẬT (react thật → HTML tĩnh) — khoá nhánh vẽ, không chỉ dò chuỗi (K3, BAO-1a) ═══
async function giaoDien() {
  muc('D · giao diện thật: dòng đơn · nút · tổng · khung bước · Theo dõi giao');
  let U;
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const kq = await esbuild.build({
      stdin: { resolveDir: path.join(GOC, 'client'), loader: 'js', contents: `import DanhSachDon from ${js(CL('pages', 'Orders', 'DanhSachDon.jsx'))}; import { KhungBuoc, ThanhBuoc } from ${js(CL('pages', 'Orders', 'PhanBuoc.jsx'))};
        import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
        export const ve = (C, p) => renderToStaticMarkup(createElement(C, p)); export { DanhSachDon, KhungBuoc, ThanhBuoc };` },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
      define: { 'process.env.NODE_ENV': '"production"' },
    });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    U = mo.exports;
  } catch (e) { U = null; k('D0 dựng được DanhSachDon.jsx + PhanBuoc.jsx (react thật)', false, String(e.message).split('\n')[0]); return; }
  k('D0 dựng được DanhSachDon.jsx + PhanBuoc.jsx (react thật)', true);
  const ve = (C, p) => { try { return U.ve(C, p); } catch (e) { return 'LỖI: ' + e.message; } };
  const dem = (h, re) => (h.match(re) || []).length;
  const o = (id, so, them) => ({ id, code: 'ORD-20261206-' + so, status: 'completed', payment_status: 'paid', payment_method: 'cash', nguon: 'quay', total: 10000, created_at: '2026-12-06T10:00:00', customer_name: null, customer_phone: null, la_don_nap: 0, giao: null, tien_trinh_quay: null, ...them });
  const DS = [
    o(1, 'HD0001', { total: 50000 }),
    o(2, 'HD0002', { payment_status: 'pending', total: 30000 }),
    o(3, 'APP0003', { nguon: 'app', tien_trinh_quay: '', app_id: 3, total: 40000 }),
    o(4, 'APP0004', { nguon: 'app', tien_trinh_quay: 'dang_lam', app_id: 4, total: 20000, luc_lam: '2026-12-06T10:05:00', nguoi_lam: 'minh' }),
    o(5, 'APP0005', { nguon: 'app', tien_trinh_quay: 'dang_lam', app_id: 5, total: 25000, giao: { buoc: 'cho_quan_nhan', dia_chi: 'Số 1 Hà Nội', ten_nhan: 'An', sdt_nhan: '0901111111', tai_xe: null, moc: {} } }),
    o(6, 'HD0006', { status: 'cancelled', total: 99000 }),
    o(7, 'HD0007', { total: 35000, giao: { buoc: 'dang_giao', dia_chi: 'Số 9 Hà Nội', ten_nhan: 'Bình', sdt_nhan: '0902222222', tai_xe: { ten: 'Tài Xế Thử', sdt: '0905555555', bien_so: '29A-123.45' }, moc: { nhan_luc: '2026-12-06T10:02:00', goi_luc: '2026-12-06T10:10:00', co_xe_luc: '2026-12-06T10:15:00', lay_hang_luc: '2026-12-06T10:20:00' } } }),
  ];
  const khong = () => {};
  const pr = (them = {}) => ({ orders: DS, loading: false, loc: 'tatca', doiLoc: khong, chiCho: false, doiChiCho: khong, tim: '', doiTim: khong, nhieuNgay: false, tt: { bat: true, tam_dung_app: false },
    dangBam: null, nhan: khong, xong: khong, moBanHang: khong, mo: khong, xoa: null, ...them });
  const h = ve(U.DanhSachDon, pr());
  k('D1 mỗi đơn MỘT dòng (7 đơn → 7 dòng .dg-dong), số hoá đơn in to (cuối mã đơn)', dem(h, /class="dg-dong/g) === 7 && h.includes('>APP0003<') && h.includes('>HD0001<'), h.slice(0, 160));
  k('D2 đơn App CHỜ nhận (2: App lấy chưa nhận + App giao chờ quán nhận) tô đỏ .dg-cho và mỗi dòng nút "Nhận + In" (trạm đang tự in); App Đang làm → nút "→ Xong" (1)', dem(h, /dg-dong dg-cho/g) === 2 && dem(h, />Nhận \+ In</g) === 2 && dem(h, />→ Xong</g) === 1, `${dem(h, /dg-dong dg-cho/g)} · ${dem(h, />Nhận \+ In</g)} · ${dem(h, />→ Xong</g)}`);
  const htd = ve(U.DanhSachDon, pr({ tt: { bat: true, tam_dung_app: true } }));
  k('D3 trạm TẠM DỪNG in đơn App → nút chỉ "Nhận" (không "+ In") và mỗi dòng chờ có dòng nhỏ giải thích', dem(htd, />Nhận \+ In</g) === 0 && dem(htd, />Nhận</g) === 2 && dem(htd, /Đang tạm dừng in đơn App/g) === 2);
  const htt = ve(U.DanhSachDon, pr({ tt: null }));
  k('D3b chưa tải được trạm in → nút "Nhận" thường, KHÔNG dòng nhỏ (không chặn màn)', dem(htt, />Nhận</g) === 2 && dem(htt, /Đang tạm dừng/g) === 0 && dem(htt, />Nhận \+ In</g) === 0);
  const nhanNut = (html) => [...html.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1].replace(/<[^>]*>/g, '').trim());
  const duocPhep = /^(|Nhận|Nhận \+ In|→ Xong|Mở ở Bán hàng|(Tất cả|🏪 Quầy|📱 App|🛵 Giao) \(\d+\))$/;   // nút trống = nút biểu tượng (xem / xoá)
  k('D4 MỌI nút trên danh sách nằm trong tập cho phép (Nhận · Nhận + In · → Xong · Mở ở Bán hàng · 4 nút lọc · nút biểu tượng); bill CHƯA THU đúng 1 "Mở ở Bán hàng"; KHÔNG nút nào khác (luật 3: thu bill chỉ ở màn Bán hàng)',
    nhanNut(h).every((t) => duocPhep.test(t)) && nhanNut(h).filter((t) => t === 'Mở ở Bán hàng').length === 1 && nhanNut(h).length > 7, js(nhanNut(h).filter((t) => !duocPhep.test(t))));
  k('D5 dòng tổng "7 đơn · 200.000đ (không tính đơn huỷ)": đơn huỷ 99.000đ KHÔNG cộng', /id="tong-don"[^>]*>7 đơn · 200\.000đ/.test(h) && /không tính đơn huỷ/.test(h), (/id="tong-don"[\s\S]{0,120}/.exec(h) || [''])[0]);
  k('D6 bốn nút nguồn kèm số đếm: Tất cả (7) · Quầy (4) · App (3) · Giao (2), nút Tất cả đang chọn', /Tất cả \(7\)/.test(h) && /🏪 Quầy \(4\)/.test(h) && /📱 App \(3\)/.test(h) && /🛵 Giao \(2\)/.test(h) && /dg-nut-loc bat" data-loc="tatca"|data-loc="tatca" class="dg-nut-loc bat"/.test(h));
  k('D5b đơn QUẦY đã thu hiện cách trả nhỏ dưới nhãn bước ("Tiền mặt") — đúng 1 chỗ (HD0001); đơn Chưa thu / App / giao / huỷ không có', dem(h, />Tiền mặt</g) === 1 && /Đã thu[\s\S]{0,160}Tiền mặt/.test(h), String(dem(h, />Tiền mặt</g)));
  const hApp = ve(U.DanhSachDon, pr({ loc: 'app' }));
  k('D7 bấm lọc 📱 App → 3 dòng (kể cả App giao), nút App được chọn, tổng chỉ cộng 3 đơn App (85.000đ)', dem(hApp, /class="dg-dong/g) === 3 && /3 đơn · 85\.000đ/.test(hApp) && /class="dg-nut-loc bat"[^>]*data-loc="app"|data-loc="app"[^>]*class="dg-nut-loc bat"/.test(hApp));
  const hCho = ve(U.DanhSachDon, pr({ chiCho: true }));
  k('D8 "Chỉ đơn đang chờ": còn App chờ + App Đang làm + App giao chờ + quầy giao đang giao + bill Chưa thu (5), mất đơn đã thu / đã huỷ', dem(hCho, /class="dg-dong/g) === 5 && !hCho.includes('>HD0001<') && !hCho.includes('>HD0006<'), `${dem(hCho, /class="dg-dong/g)}`);
  const hTim = ve(U.DanhSachDon, pr({ tim: 'bình' }));
  k('D8b ô tìm chạy cùng lúc: "bình" (tên người nhận không phải tên khách) không khớp đơn nào; tìm mã "app0004" → đúng 1 dòng', dem(hTim, /class="dg-dong/g) === 0 && dem(ve(U.DanhSachDon, pr({ tim: 'app0004' })), /class="dg-dong/g) === 1);
  const hTai = ve(U.DanhSachDon, pr({ orders: [], loading: true }));
  k('D9 đang tải → "Đang tải…", không dòng; hết đơn → "Không có đơn nào"', /Đang tải/.test(hTai) && dem(hTai, /class="dg-dong/g) === 0 && /Không có đơn nào/.test(ve(U.DanhSachDon, pr({ orders: [] }))));
  const hGiao = ve(U.KhungBuoc, { d: DS[6] });
  k('D10 chi tiết đơn GIAO: 6 bước, giờ ĐÚNG bước (Đang pha 10:02 · Tìm tài xế 10:10 · Có tài xế 10:15 · Đang giao 10:20), bước "Đang giao" đang tới (.nay), khung 🛵 Theo dõi giao có tên · biển số · SĐT và liên kết gọi tel:', dem(hGiao, /dg-xbuoc/g) === 6 && /Đang pha<small> · 10:02/.test(hGiao) && /Tìm tài xế<small> · 10:10/.test(hGiao) && /Có tài xế<small> · 10:15/.test(hGiao) && /Đang giao<small> · 10:20/.test(hGiao) && /dg-xbuoc nay">● Đang giao/.test(hGiao)
    && hGiao.includes('Theo dõi giao') && hGiao.includes('Tài Xế Thử') && hGiao.includes('29A-123.45') && hGiao.includes('href="tel:0905555555"'), hGiao.slice(0, 200));
  const giaoLoi = o(10, 'HD0010', { nguon: 'app', tien_trinh_quay: 'dang_lam', app_id: 10, giao: { buoc: 'giao_loi', dia_chi: 'Số 5 Hà Nội', ten_nhan: 'Chi', sdt_nhan: '0903333333', loi: 'Tài xế huỷ giữa đường', tai_xe: { ten: 'Xe Lỗi', sdt: '0906666666', bien_so: '30B-999.99' }, moc: {} } });
  const hLoi = ve(U.KhungBuoc, { d: giaoLoi });
  k('D17 chi tiết đơn GIAO LỖI vẫn có khung 🛵 Theo dõi giao (địa chỉ · tài xế · biển số · 📞 tel: · lý do lỗi) và KHÔNG khung 6 bước', hLoi.includes('Theo dõi giao') && hLoi.includes('Số 5 Hà Nội') && hLoi.includes('Xe Lỗi') && hLoi.includes('30B-999.99') && hLoi.includes('href="tel:0906666666"') && hLoi.includes('Tài xế huỷ giữa đường') && dem(hLoi, /dg-xbuoc/g) === 0, hLoi.slice(0, 160));
  const hHuyChuyen = ve(U.KhungBuoc, { d: o(11, 'HD0011', { giao: { buoc: 'da_huy', dia_chi: 'Số 7 Hà Nội', ten_nhan: 'Dũng', sdt_nhan: '0904444444', tai_xe: null, moc: {} } }) });
  k('D17b chuyến giao ĐÃ HUỶ: vẫn có khung Theo dõi giao (địa chỉ · người nhận), không liên kết gọi (chưa có tài xế), không khung 6 bước', hHuyChuyen.includes('Theo dõi giao') && hHuyChuyen.includes('Số 7 Hà Nội') && !hHuyChuyen.includes('tel:') && dem(hHuyChuyen, /dg-xbuoc/g) === 0, hHuyChuyen.slice(0, 160));
  const hLoiTai = ve(U.DanhSachDon, pr({ loiTai: { luc: '10:15' } }));
  k('D18 tải lại hỏng (mất mạng): dải vàng "Không tải được — đang xem dữ liệu lúc 10:15" ngay trên danh sách, danh sách CŨ vẫn hiện; tải ổn → không dải', /id="loi-tai"[^>]*>[^<]*Không tải được[^<]*10:15/.test(hLoiTai) && dem(hLoiTai, /class="dg-dong/g) === 7 && !h.includes('loi-tai'), (/id="loi-tai"[\s\S]{0,120}/.exec(hLoiTai) || [''])[0]);
  const hMon = ve(U.DanhSachDon, pr({ orders: [o(12, 'APP0012', { nguon: 'app', tien_trinh_quay: '', app_id: 12, mon_tom: '2× Cà phê sữa (ít đá), 1× Bạc xỉu' })] }));
  k('D19 dòng đơn hiện MÓN + ghi chú ly (mon_tom) — việc của người pha (màn Đơn App cũ có); đơn không có món (nạp) không để trống lạ', /class="dg-mon"[^>]*>2× Cà phê sữa \(ít đá\), 1× Bạc xỉu</.test(hMon) && !h.includes('dg-mon'), (/dg-mon[\s\S]{0,80}/.exec(hMon) || [''])[0]);
  const hChoXe = ve(U.KhungBuoc, { d: DS[4] });
  k('D11 đơn App giao chờ quán nhận: khung Theo dõi giao hiện "Chưa gọi xe", KHÔNG liên kết tel:', hChoXe.includes('Chưa gọi xe') && !hChoXe.includes('tel:'));
  const hLay = ve(U.KhungBuoc, { d: DS[3] });
  k('D12 chi tiết đơn App ĐẾN LẤY: 3 bước, bước "Đang làm" đang tới kèm giờ 10:05 + người làm, KHÔNG khung Theo dõi giao', dem(hLay, /dg-xbuoc/g) === 3 && /dg-xbuoc nay">● Đang làm/.test(hLay) && hLay.includes('10:05') && hLay.includes('minh') && !hLay.includes('Theo dõi giao'));
  k('D13 đơn quầy thường / đơn huỷ: KHÔNG khung bước', ve(U.KhungBuoc, { d: DS[0] }) === '' && ve(U.KhungBuoc, { d: DS[5] }) === '');
  const hTb = ve(U.ThanhBuoc, { d: DS[3] });
  k('D14 thanh bước trên dòng: App Đang làm → nhãn "Đang làm", 3 ô, 2 ô đã tới', /Đang làm/.test(hTb) && dem(hTb, /<i /g) + dem(hTb, /<i>/g) === 3 && dem(hTb, /<i class="da"/g) === 2, hTb);
  const tdApp = doc('pages', 'Orders', 'ThanhDonApp.jsx');
  k('D15 ThanhDonApp.jsx giữ "Máy ở quán" + "Thử chuông" (keuViec don_app thu) + báo vao_vi của màn Đơn App cũ', /Máy ở quán/.test(tdApp) && /Thử chuông/.test(tdApp) && /keuViec\('don_app', \{ thu: true \}\)/.test(tdApp) && /'vao_vi'/.test(tdApp));
  const ordSrc = doc('pages', 'Orders.jsx');
  k('D20 Orders.jsx NỐI các phần của màn: khung bước trong chi tiết (<KhungBuoc d={selectedOrder} />) · nút Nhận / → Xong / Mở ở Bán hàng ở chân chi tiết (hanhDong(selectedOrder)) · xin đơn chờ cũ CHỈ khi khoảng có hôm nay · báo lỗi tải ngầm (setLoiTai + loiTai={loiTai}) · bỏ dải khi tải lại được',
    /<KhungBuoc d=\{selectedOrder\} \/>/.test(ordSrc) && /hanhDong\(selectedOrder\)\.map\(/.test(ordSrc) && /if \(dateFrom <= today && today <= dateTo\) params\.cho_cu = 1;/.test(ordSrc)
    && /loiTai=\{loiTai\}/.test(ordSrc) && /setLoiTai\(\{ luc:/.test(ordSrc) && /setLoiTai\(null\)/.test(ordSrc));
  k('D21 Orders.jsx NỐI dây của màn cha (soát lần 2: bài xanh trọn dù gỡ từng dây): chi tiết giữ nguon / bước / giao của dòng ({ ...order, ...data }) · tải lại mỗi 15 giây · limit 500 (dòng tổng đủ đơn) · tải lại sau Nhận / Xong · lấy tóm tắt trạm in (chữ "Nhận + In") · ghi giờ lần tải ổn',
    /setSelectedOrder\(\{ \.\.\.order, \.\.\.data \}\)/.test(ordSrc) && /setInterval\(\(\) => loadOrders\(true\), 15000\)/.test(ordSrc) && /params\.limit = 500;/.test(ordSrc)
    && /finally \{ setDangBam\(null\); loadOrders\(true\); \}/.test(ordSrc) && /inTramApi\.tomTat\(\)\.then\(setTt\)/.test(ordSrc) && /gioTaiOk\.current = hienGio\(/.test(ordSrc));
  k('D22 Q4 (chủ quán 06.12): khung chi tiết đơn KHÔNG còn nút thu nào — gỡ "Xác nhận TT" + cửa sổ thu nợ + lời gọi payDebt (thu bill chỉ ở màn Bán hàng, luật 3); số "Còn …đ" của đơn nợ CŨ vẫn hiện đúng dữ liệu',
    !/Xác nhận TT/.test(ordSrc) && !/payDebt/.test(ordSrc) && !/PayDebt/.test(ordSrc) && !/pay-debt/.test(ordSrc) && !/Xác nhận đã thanh toán/.test(ordSrc) && /selectedOrder\.debt_amount > 0 && \(/.test(ordSrc) && /Còn/.test(ordSrc));
  k('D16 Orders.jsx: Nhận / Xong đi ĐÚNG route cũ /kh/don-app/:id/(dang-lam|xong); "Mở ở Bán hàng" chỉ chuyển sang "/" (không gọi ghi); lọc đọc ?loc=; xin đơn chờ từ hôm trước (cho_cu)',
    /\/kh\/don-app\/\$\{o\.app_id\}\/\$\{buoc\}/.test(ordSrc) && /nhan=\{\(o\) => doiBuoc\(o, 'dang-lam'\)\}/.test(ordSrc) && /xong=\{\(o\) => doiBuoc\(o, 'xong'\)\}/.test(ordSrc) && /moBanHang=\{\(\) => navigate\('\/'\)\}/.test(ordSrc) && /searchParams\.get\('loc'\)/.test(ordSrc) && /params\.cho_cu = 1/.test(ordSrc));
}

async function main() {
  // ═══ A · phép tính thuần của màn (client/src/pages/Orders/donGop.js) ═══
  muc('A · phép tính thuần: bước · lọc · đếm · tổng · chữ nút Nhận');
  const G = await nap('pages', 'Orders', 'donGop.js');
  k('A0 nạp được pages/Orders/donGop.js', !G.loiNap, G.loiNap || '');
  const f = (ten) => (typeof G[ten] === 'function' ? G[ten] : () => { throw new Error('thiếu hàm ' + ten); });
  const thu = (ten, fn) => { try { k(ten, !!fn()); } catch (e) { k(ten, false, e.message); } };
  const don = (o) => ({ id: 1, code: 'T001', status: 'completed', payment_status: 'paid', payment_method: 'cash', nguon: 'quay', total: 50000, la_don_nap: 0, giao: null, tien_trinh_quay: null, ...o });
  const giaoCua = (buoc, them = {}) => ({ buoc, dia_chi: 'x', tai_xe: null, moc: {}, ...them });
  const appLay = (tt) => don({ nguon: 'app', tien_trinh_quay: tt, app_id: 5 });
  const appGiao = (b) => don({ nguon: 'app', tien_trinh_quay: 'dang_lam', app_id: 6, giao: giaoCua(b) });
  const quayGiao = (b) => don({ giao: giaoCua(b) });

  thu('A1 App đến lấy 3 bước: "" → Chờ quầy làm (1/3) · dang_lam → Đang làm (2/3) · xong → Xong (3/3)', () => {
    const b = ['', 'dang_lam', 'xong'].map((t) => f('buocCua')(appLay(t)));
    return js(b.map((x) => [x.nhan, x.i, x.n])) === js([['Chờ quầy làm', 0, 3], ['Đang làm', 1, 3], ['Xong', 2, 3]]);
  });
  thu('A2 giao 6 bước đủ 6 chữ của thẻ (cho_quan_nhan · dang_pha · tim_tai_xe · co_tai_xe · dang_giao · da_giao)', () => {
    const b = ['cho_quan_nhan', 'dang_pha', 'tim_tai_xe', 'co_tai_xe', 'dang_giao', 'da_giao'].map((t) => f('buocCua')(appGiao(t)));
    return js(b.map((x) => [x.nhan, x.i, x.n])) === js([['Chờ quán nhận', 0, 6], ['Đang pha', 1, 6], ['Tìm tài xế', 2, 6], ['Có tài xế', 3, 6], ['Đang giao', 4, 6], ['Đã giao', 5, 6]]);
  });
  thu('A3 quầy giao dùng CÙNG 6 bước (bắt đầu ở Đang pha), đơn App giao cũng dùng bước của thẻ, không dùng tien_trinh_quay', () =>
    f('buocCua')(quayGiao('dang_pha')).nhan === 'Đang pha' && f('buocCua')(appGiao('dang_giao')).nhan === 'Đang giao');
  thu('A4 thẻ giao lỗi / chuyến huỷ có nhãn RIÊNG, không nằm trong 6 bước (n = 0)', () => {
    const l = f('buocCua')(appGiao('giao_loi')), h = f('buocCua')(appGiao('da_huy'));
    return l.nhan === 'Giao lỗi' && l.n === 0 && h.nhan === 'Chuyến đã huỷ' && h.n === 0;
  });
  thu('A5 đơn quầy KHÔNG có bước pha: chỉ Đã thu / Chưa thu / Nợ (n = 0)', () => {
    const b = [don({}), don({ payment_status: 'pending' }), don({ payment_status: 'partial' })].map((d) => f('buocCua')(d));
    return js(b.map((x) => [x.nhan, x.n])) === js([['Đã thu', 0], ['Chưa thu', 0], ['Nợ', 0]]);
  });
  thu('A6 đơn huỷ = "Đã huỷ" (kể cả đơn App đã huỷ); hoàn tiền có nhãn riêng', () =>
    f('buocCua')(don({ status: 'cancelled' })).nhan === 'Đã huỷ' && f('buocCua')(appLay('dang_lam')).nhan === 'Đang làm' && f('buocCua')({ ...appLay(''), status: 'cancelled' }).nhan === 'Đã huỷ'
    && f('buocCua')(don({ status: 'refunded' })).nhan === 'Đã hoàn tiền');
  thu('A7 đơn đang chờ: App chưa xong · giao chưa Đã giao (kể cả giao lỗi) · bill Chưa thu; KHÔNG chờ: quầy đã thu · App xong · đã giao · đơn huỷ', () => {
    const c = f('dangCho');
    return [appLay(''), appLay('dang_lam'), appGiao('dang_giao'), appGiao('giao_loi'), quayGiao('dang_pha'), don({ payment_status: 'pending' })].every(c)
      && ![don({}), appLay('xong'), appGiao('da_giao'), appGiao('da_huy'), don({ status: 'cancelled', payment_status: 'pending' })].some(c);
  });
  thu('A7b thẻ giao lỗi ĐÃ ĐÓNG (giao.dong) KHÔNG còn chờ và nhãn ghi "Giao lỗi · đã đóng"; giao lỗi CHƯA đóng vẫn chờ (nhãn "Giao lỗi"); cờ dong chỉ có nghĩa với giao_loi', () => {
    const dong = (b, dg) => don({ nguon: 'app', tien_trinh_quay: 'dang_lam', app_id: 6, giao: giaoCua(b, { dong: dg }) });
    return !f('dangCho')(dong('giao_loi', true)) && f('dangCho')(dong('giao_loi', false)) && f('dangCho')(dong('dang_giao', false))
      && f('buocCua')(dong('giao_loi', true)).nhan === 'Giao lỗi · đã đóng' && f('buocCua')(dong('giao_loi', false)).nhan === 'Giao lỗi';
  });
  thu('A8 lọc nguồn CHỒNG NHAU: App = mọi đơn nguon app (kể cả giao); Giao = mọi đơn có thẻ giao; Quầy = mọi đơn không phải App', () => {
    const ds = [don({ id: 1 }), appLay(''), appGiao('dang_pha'), quayGiao('dang_pha')].map((d, i) => ({ ...d, id: i + 1 }));
    const ids = (loc) => f('locDon')(ds, { loc }).map((d) => d.id).join(',');
    return ids('tatca') === '1,2,3,4' && ids('quay') === '1,4' && ids('app') === '2,3' && ids('giao') === '3,4';
  });
  thu('A9 đếm từng nút: { tatca, quay, app, giao, san } = 5 · 2 · 2 · 2 · 1 (KENH-1a: đơn sàn KHÔNG vào Quầy, chỉ ở Sàn); loc lạ → tất cả', () => {
    const ds = [don({}), appLay(''), appGiao('dang_pha'), quayGiao('dang_pha'), don({ nguon: 'san', kenh: { ten: 'GrabFood', tien_to: 'GF', ma_san: 'GF-1' } })].map((d, i) => ({ ...d, id: i + 1 }));
    return js(f('demLoc')(ds)) === js({ tatca: 5, quay: 2, app: 2, giao: 2, san: 1 }) && f('locHopLe')('app') === 'app' && f('locHopLe')('san') === 'san' && f('locHopLe')('xyz') === 'tatca' && f('locHopLe')(null) === 'tatca';
  });
  thu('A9b cột cách trả của đơn sàn = "Qua GrabFood"; đơn sàn đã huỷ → trống (KENH-1a)', () => {
    const san = { ...don({ nguon: 'san', kenh: { ten: 'GrabFood', tien_to: 'GF', ma_san: 'GF-1' } }), payment_method: 'san', payment_status: 'paid' };
    return f('cachTra')(san) === 'Qua GrabFood' && f('cachTra')({ ...san, status: 'cancelled' }) === '';
  });
  thu('A10 "Chỉ đơn đang chờ" + ô tìm (mã / SĐT / tên) chạy CÙNG lúc với lọc nguồn', () => {
    const ds = [don({ id: 1, code: 'AB1' }), { ...appLay(''), id: 2, code: 'CD2', customer_phone: '0912000111', customer_name: 'Lan' }, { ...appLay('xong'), id: 3, code: 'CD3', customer_phone: '0912000111' }];
    const ids = (o) => f('locDon')(ds, o).map((d) => d.id).join(',');
    return ids({ loc: 'tatca', chiCho: true }) === '2' && ids({ loc: 'tatca', tim: '0912000111' }) === '2,3' && ids({ loc: 'tatca', tim: 'cd' }) === '2,3'
      && ids({ loc: 'tatca', tim: 'lan' }) === '2' && ids({ loc: 'tatca', tim: '0912000111', chiCho: true }) === '2' && ids({ loc: 'quay', tim: '0912000111' }) === '' && ids({ loc: 'tatca', tim: '  ' }) === '1,2,3';
  });
  thu('A11 nút Nhận: CHỈ đơn App còn ở bước đầu (App lấy "" · App giao cho_quan_nhan); quầy giao / đã nhận / đã huỷ / đơn quầy → không', () => {
    const n = f('choNhan');
    return n(appLay('')) && n(appGiao('cho_quan_nhan')) && !n(appLay('dang_lam')) && !n(appGiao('dang_pha')) && !n(quayGiao('cho_quan_nhan')) && !n(don({}))
      && !n({ ...appLay(''), status: 'cancelled' });
  });
  thu('A12 chữ nút: trạm bật + đang in đơn App → "Nhận + In"; tam_dung_app → "Nhận" + dòng nhỏ; trạm tắt / chưa tải → "Nhận" (không dòng nhỏ)', () => {
    const c = f('chuNutNhan');
    return js(c({ bat: true, tam_dung_app: false })) === js({ chu: 'Nhận + In', ghiChu: null })
      && js(c({ bat: true, tam_dung_app: true })) === js({ chu: 'Nhận', ghiChu: 'Đang tạm dừng in đơn App (Trạm in)' })
      && js(c({ bat: false })) === js({ chu: 'Nhận', ghiChu: null }) && js(c(null)) === js({ chu: 'Nhận', ghiChu: null }) && js(c({ bat: true, tam_dung_app: true })) !== js(c({ bat: true }));
  });
  thu('A13 hành động trên dòng: App chờ → [nhan]; App lấy Đang làm → [xong]; Chưa thu → [mo_ban_hang] (KHÔNG có "thu" — luật 3); đơn thường → []', () => {
    const h = (d) => js(f('hanhDong')(d));
    return h(appLay('')) === '["nhan"]' && h(appLay('dang_lam')) === '["xong"]' && h(don({ payment_status: 'pending' })) === '["mo_ban_hang"]' && h(don({})) === '[]'
      && h(appGiao('dang_giao')) === '[]' && ![appLay(''), appLay('dang_lam'), don({ payment_status: 'pending' }), don({ payment_status: 'partial' }), appGiao('cho_quan_nhan')].some((d) => f('hanhDong')(d).includes('thu'));
  });
  thu('A15 cách trả của đơn QUẦY đã thu: cash → Tiền mặt · transfer → Chuyển khoản · balance → Ví; đơn App / giao / huỷ / chưa thu / nợ / cách lạ → không hiện', () => {
    const c = (o) => f('cachTra')(don(o));
    return c({ payment_method: 'cash' }) === 'Tiền mặt' && c({ payment_method: 'transfer' }) === 'Chuyển khoản' && c({ payment_method: 'balance' }) === 'Ví'
      && f('cachTra')(appLay('')) === '' && f('cachTra')(quayGiao('dang_pha')) === '' && c({ status: 'cancelled' }) === '' && c({ payment_status: 'pending' }) === ''
      && c({ payment_status: 'partial', payment_method: 'cash' }) === '' && c({ payment_method: 'debt' }) === '' && c({ payment_method: 'la' }) === '';
  });
  thu('A14 dòng tổng: không cộng đơn huỷ, đơn nạp / gift, đơn mang từ hôm trước; đếm đơn hôm nay + "k đơn từ hôm trước" riêng', () => {
    const ds = [don({ total: 30000 }), don({ total: 20000, status: 'cancelled' }), don({ total: 100000, la_don_nap: 1 }), don({ total: 40000, tu_truoc: true }), don({ total: 5000 })];
    return js(f('tongHien')(ds)) === js({ n: 4, tien: 35000, tuTruoc: 1 });
  });

  // ═══ B · menu + chuyển hướng ═══
  muc('B · menu một mục "Đơn" · số đỏ · /don-app chuyển hướng');
  const M = await nap('pages', 'QuanLy', 'menu.js');
  k('B0 nạp được QuanLy/menu.js', !M.loiNap, M.loiNap || '');
  const tatCa = () => true;
  const dm = M.dungMenu ? M.dungMenu(tatCa) : { mayTinh: [], dienThoai: [], them: [] };
  const tenMt = dm.mayTinh.map((m) => m.ten), duongMt = dm.mayTinh.map((m) => m.to);
  k('B1 máy tính: Bán hàng · Hôm nay · Đơn · Việc · Khách hàng · Kho · Cài đặt (7 mục — VIEC-DUYET-1 thêm "Việc"; MỘT mục "Đơn" → /orders, không còn "Đơn hàng" / "Đơn App")',
    js(tenMt) === js(['Bán hàng', 'Hôm nay', 'Đơn', 'Việc', 'Khách hàng', 'Kho', 'Cài đặt']) && dm.mayTinh.find((m) => m.ten === 'Đơn')?.to === '/orders' && !duongMt.includes('/don-app'), js(tenMt));
  k('B2 điện thoại: thanh dưới giữ "Đơn" (/orders); ngăn "Thêm" BỎ "Đơn App" (còn Việc & duyệt · Kho · Giao hàng · Màn khách · Cài đặt — VIEC-DUYET-1 thêm mục đầu)',
    dm.dienThoai.some((m) => m.to === '/orders' && m.ten === 'Đơn') && js(dm.them.map((m) => m.ten)) === js(['Việc & duyệt', 'Kho', 'Giao hàng', 'Màn khách', 'Cài đặt']), js(dm.them.map((m) => m.ten)));
  const sd = M.soDo || (() => 'thiếu');
  k('B3 số đỏ nằm ở "Đơn" (/orders) = soMoi; /don-app không còn số; 0 / thiếu → 0', sd('/orders', { donApp: 3 }) === 3 && sd('/orders', { donApp: 0 }) === 0 && sd('/orders', {}) === 0 && sd('/don-app', { donApp: 3 }) === 0 && sd('/kho', { donApp: 3 }) === 0);
  const app = doc('App.jsx');
  k('B4 App.jsx: /don-app chuyển về /orders?loc=app (link cũ, nút cũ, thông báo cũ không gãy) và không còn nạp DonApp.jsx',
    /path="don-app"[^\n]*Navigate to="\/orders\?loc=app" replace/.test(app) && !/import DonApp\b/.test(app) && !fs.existsSync(CL('pages', 'DonApp.jsx')));

  // ═══ C · máy chủ: GET /api/pos/orders ═══
  muc('C · máy chủ: nguồn + bước + đơn chờ từ hôm trước + không N+1 + khách không lẫn');
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  await db.initDatabase();
  let soTruyVan = 0;
  const queryGoc = db.query;
  db.query = (...a) => { soTruyVan++; return queryGoc(...a); };   // đếm TRƯỚC khi các module server nạp (chúng lấy `query` lúc nạp)
  const R = (x) => path.join(GOC, 'server', 'routes', x);
  const app2 = express();
  app2.use(express.json());
  app2.use('/api/pos/orders', require(R('orders.js')));
  app2.use('/api/pos/kh', require(R('kh/quay.js')));
  const sv = await new Promise((ok) => { const s = app2.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tk = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const goi = async (method, url, body, token = tk) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };

  const HOM_NAY = '2026-12-06', HOM_QUA = '2026-12-05';
  let so = 0;
  const run = (s, p) => db.run(s, p);
  // ghi một đơn thật + (tuỳ) phiên đã thu + dòng đơn App + thẻ giao. Trả { oid, appId }.
  async function ghiDon({ ngay = HOM_NAY, status = 'completed', phone = null, app = null, giao = null, nap = false, mon = false }) {
    so++;
    const code = 'DG' + String(so).padStart(3, '0');
    const oid = Number((await run(`INSERT INTO pos_orders (code, customer_phone, customer_name, total, payment_method, status, payment_status, created_at)
      VALUES (?, ?, ?, ?, 'cash', ?, 'paid', ?)`, [code, phone, phone ? 'Khách ' + phone : null, 50000, status, ngay + 'T10:00:00'])).lastInsertRowid);
    if (nap) await run('INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price) VALUES (?, -2000001, \'NAP\', \'Nạp\', 1, 50000, 50000)', [oid]);
    if (mon) {   // hai dòng món (một có ghi chú ly) + một dòng topping con (không vào dòng tóm tắt)
      const cha = Number((await run('INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, notes) VALUES (?, 1, \'CF\', \'Cà phê sữa\', 2, 20000, 40000, \'ít đá\')', [oid])).lastInsertRowid);
      await run('INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price) VALUES (?, 2, \'BX\', \'Bạc xỉu\', 1, 10000, 10000)', [oid]);
      await run('INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, dong_cha_id) VALUES (?, 3, \'TC\', \'Trân châu\', 1, 0, 0, ?)', [oid, cha]);
    }
    let appId = null;
    if (app || giao) {   // đơn có phiên đã thu (App) — thẻ giao của đơn quầy không cần phiên
      if (app) {
        const pid = Number((await run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, con_lai, cach, trang_thai, het_han, order_id, nguoi_tao, tao_luc, luc_chot)
          VALUES ('{}', 50000, ?, 50000, 'payos', 'da_thu', ?, ?, 'thu', ?, ?)`, [phone, ngay + 'T11:00:00', oid, ngay + 'T10:00:00', ngay + 'T10:00:00'])).lastInsertRowid);
        appId = Number((await run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, xong, tien_trinh_quay, nguoi_lam, luc_lam, tao_luc)
          VALUES (?, ?, ?, 'b', '{"dong":[]}', ?, 1, ?, ?, ?, ?)`, ['A' + code, phone || '0900000000', 'khoa-' + code, pid, app.tien, app.nguoiLam || null, app.lucLam || null, ngay + 'T10:00:00'])).lastInsertRowid);
      }
      if (giao) await run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, lat, lng, loai_xe, trang_thai, tai_xe_ten, tai_xe_sdt, tai_xe_bien_so, phi_that, nhan_luc, co_xe_luc, tao_luc)
        VALUES (?, 'Người nhận', '0911222333', '1 Đường Thử', 10.5, 106.5, 'bike', ?, ?, ?, ?, 12345, ?, ?, ?)`,
      [oid, giao.tt, giao.xe ? 'Anh Xe' : null, giao.xe ? '0988777666' : null, giao.xe ? '59A1-111.11' : null, giao.nhan || null, giao.coXe || null, ngay + 'T10:00:00']);
    }
    return { oid, code, appId };
  }
  const lay = async (qs) => (await goi('GET', '/pos/orders?' + qs)).j.orders || [];
  const theoMa = (ds, o) => ds.find((x) => x.id === o.oid);

  const dQuay = await ghiDon({});
  const dNap = await ghiDon({ nap: true });
  const dAppCho = await ghiDon({ phone: '0911000001', app: { tien: '' }, mon: true });
  const dAppLam = await ghiDon({ phone: '0911000002', app: { tien: 'dang_lam', nguoiLam: 'thu_ngan', lucLam: HOM_NAY + 'T10:05:00' } });
  const dAppXong = await ghiDon({ phone: '0911000003', app: { tien: 'xong' } });
  const dAppGiao = await ghiDon({ phone: '0911000004', app: { tien: '' }, giao: { tt: 'moi' } });
  const dQuayGiao = await ghiDon({ giao: { tt: 'dang_pha', nhan: HOM_NAY + 'T10:02:00' } });
  const dCoXe = await ghiDon({ giao: { tt: 'doi_tai_xe', xe: true, nhan: HOM_NAY + 'T10:02:00', coXe: HOM_NAY + 'T10:20:00' } });
  const dGiaoDong = await ghiDon({ giao: { tt: 'da_dong' } });   // thẻ giao lỗi ĐÃ ĐÓNG cùng ngày: chữ buoc 'giao_loi' (chung với App KH) nhưng giao.dong = true
  const dTimXe = await ghiDon({ giao: { tt: 'tim_xe', xe: true } });   // dữ liệu lạ: có tên tài xế mà chưa tới bước có tài xế → không lộ
  const ds = await lay('date=' + HOM_NAY + '&limit=500');
  const r = (o) => theoMa(ds, o) || {};

  k('C1 đơn quầy thường: nguon "quay", không dòng App, không thẻ giao', r(dQuay).nguon === 'quay' && r(dQuay).app_id === null && r(dQuay).ma_app === null && r(dQuay).giao === null, js(r(dQuay)));
  k('C2 đơn App chờ quầy làm: nguon "app", ma_app + app_id, tien_trinh_quay "" , không giao', r(dAppCho).nguon === 'app' && r(dAppCho).ma_app === 'A' + dAppCho.code && r(dAppCho).app_id === dAppCho.appId && r(dAppCho).tien_trinh_quay === '' && r(dAppCho).giao === null);
  k('C3 đơn App Đang làm: tien_trinh_quay "dang_lam" + người làm + giờ làm', r(dAppLam).tien_trinh_quay === 'dang_lam' && r(dAppLam).nguoi_lam === 'thu_ngan' && r(dAppLam).luc_lam === HOM_NAY + 'T10:05:00');
  k('C4 đơn App xong: tien_trinh_quay "xong"', r(dAppXong).tien_trinh_quay === 'xong');
  k('C5 đơn App GIAO: nguon "app" + giao.buoc "cho_quan_nhan" (chữ thẻ chung với App KH) + địa chỉ + người nhận', r(dAppGiao).nguon === 'app' && r(dAppGiao).giao?.buoc === 'cho_quan_nhan' && r(dAppGiao).giao?.dia_chi === '1 Đường Thử' && r(dAppGiao).giao?.ten_nhan === 'Người nhận', js(r(dAppGiao).giao));
  k('C6 đơn QUẦY giao: nguon "quay" + giao.buoc "dang_pha" + mốc nhận giờ', r(dQuayGiao).nguon === 'quay' && r(dQuayGiao).giao?.buoc === 'dang_pha' && r(dQuayGiao).giao?.moc?.nhan_luc === HOM_NAY + 'T10:02:00');
  k('C7 thẻ có tài xế: giao.tai_xe đủ tên · SĐT · biển số; mốc có xe', js(r(dCoXe).giao?.tai_xe) === js({ ten: 'Anh Xe', sdt: '0988777666', bien_so: '59A1-111.11' }) && r(dCoXe).giao?.moc?.co_xe_luc === HOM_NAY + 'T10:20:00' && r(dCoXe).giao?.buoc === 'co_tai_xe');
  k('C8 chưa tới bước có tài xế (tim_xe) → tai_xe null dù cột có chữ (như App)', r(dTimXe).giao?.buoc === 'tim_tai_xe' && r(dTimXe).giao?.tai_xe === null);
  const khoa = (x) => js(Object.keys(x || {}).sort());
  k('C9 khối giao CHỈ có danh sách trắng (buoc · cach_huy (HUY-LIEN-2) · dia_chi · dong · giao_ve (SO-DIA-CHI-1) · loi · moc · sdt_nhan · tai_xe · ten_nhan; tài xế: ten · sdt · bien_so; mốc: 6 giờ) — không id chuyến, không toạ độ, không phí thật',
    khoa(r(dCoXe).giao) === js(['buoc', 'cach_huy', 'dia_chi', 'dong', 'giao_ve', 'loi', 'moc', 'sdt_nhan', 'tai_xe', 'ten_nhan']) && khoa(r(dCoXe).giao?.tai_xe) === js(['bien_so', 'sdt', 'ten'])
    && khoa(r(dCoXe).giao?.moc) === js(['co_xe_luc', 'goi_luc', 'huy_luc', 'lay_hang_luc', 'nhan_luc', 'xong_luc']), khoa(r(dCoXe).giao));
  k('C10 cờ la_don_nap: đơn nạp = 1 (không là doanh thu), đơn thường = 0', Number(r(dNap).la_don_nap) === 1 && Number(r(dQuay).la_don_nap) === 0 && Number(r(dAppCho).la_don_nap) === 0);

  k('C27 mon_tom: "2× Cà phê sữa (ít đá), 1× Bạc xỉu" (số lượng · tên · ghi chú ly; dòng topping con KHÔNG vào); đơn không món → rỗng', r(dAppCho).mon_tom === '2× Cà phê sữa (ít đá), 1× Bạc xỉu' && !r(dQuay).mon_tom, js(r(dAppCho).mon_tom));
  k('C28 giao.dong: thẻ giao_loi ĐÃ ĐÓNG (da_dong) = true; thẻ đang giao / có xe / mới = false', r(dGiaoDong).giao?.dong === true && r(dGiaoDong).giao?.buoc === 'giao_loi' && r(dCoXe).giao?.dong === false && r(dAppGiao).giao?.dong === false, js(r(dGiaoDong).giao));

  // đơn của ngày trước
  const cAppCho = await ghiDon({ ngay: HOM_QUA, phone: '0911000005', app: { tien: '' }, mon: true });
  const cAppLam = await ghiDon({ ngay: HOM_QUA, phone: '0911000006', app: { tien: 'dang_lam' } });
  const cAppXong = await ghiDon({ ngay: HOM_QUA, phone: '0911000007', app: { tien: 'xong' } });
  const cAppHuy = await ghiDon({ ngay: HOM_QUA, status: 'cancelled', phone: '0911000008', app: { tien: '' } });
  const cGiaoDi = await ghiDon({ ngay: HOM_QUA, giao: { tt: 'dang_giao', xe: true } });
  const cGiaoXong = await ghiDon({ ngay: HOM_QUA, giao: { tt: 'xong', xe: true } });
  const cGiaoLoi = await ghiDon({ ngay: HOM_QUA, giao: { tt: 'giao_loi', xe: true } });
  const cGiaoDong = await ghiDon({ ngay: HOM_QUA, giao: { tt: 'da_dong' } });
  const cAppGiaoXong = await ghiDon({ ngay: HOM_QUA, phone: '0911000009', app: { tien: 'dang_lam' }, giao: { tt: 'xong', xe: true } });   // tien_trinh_quay dừng ở dang_lam mãi — thẻ đã Đã giao
  const cQuay = await ghiDon({ ngay: HOM_QUA });
  const khongCho = await lay('date=' + HOM_NAY + '&limit=500');   // SAU khi hôm qua đã có đơn chưa xong — ca này mới thật sự thử "không gửi cho_cu thì không có đơn cũ"
  k('C11 KHÔNG gửi cho_cu → không có đơn mang từ hôm trước dù hôm qua còn đơn chưa xong; danh sách y như trước', khongCho.length === ds.length && khongCho.every((d) => !d.tu_truoc), `${khongCho.length} / ${ds.length}`);
  const hn = await lay('date=' + HOM_NAY + '&limit=500&cho_cu=1');
  const co = (o) => hn.some((d) => d.id === o.oid);
  k('C12 cho_cu=1: đơn App CHƯA XONG của hôm qua (chờ quầy · đang làm) hiện ở "Hôm nay", đánh tu_truoc', co(cAppCho) && co(cAppLam) && hn.find((d) => d.id === cAppCho.oid)?.tu_truoc === true && hn.find((d) => d.id === cAppCho.oid)?.nguon === 'app');
  k('C13 cho_cu=1: đơn giao chưa xong (đang giao) và giao LỖI chưa đóng thẻ vẫn hiện', co(cGiaoDi) && co(cGiaoLoi));
  k('C14 cho_cu=1: KHÔNG hiện đơn đã xong / đã huỷ / thẻ giao đã Đã giao hay đã đóng / đơn quầy thường của hôm qua', !co(cAppXong) && !co(cAppHuy) && !co(cGiaoXong) && !co(cGiaoDong) && !co(cQuay));
  k('C15 đơn App GIAO đã giao xong nhưng tien_trinh_quay còn "dang_lam" → KHÔNG tính là chờ (bước lấy từ thẻ giao)', !co(cAppGiaoXong));
  k('C16b đơn mang từ hôm trước cũng mang mon_tom (người pha thấy món + ghi chú ly) và cờ giao.dong', hn.find((d) => d.id === cAppCho.oid)?.mon_tom === '2× Cà phê sữa (ít đá), 1× Bạc xỉu' && hn.find((d) => d.id === cGiaoDi.oid)?.giao?.dong === false && hn.find((d) => d.id === cGiaoLoi.oid)?.giao?.dong === false);
  k('C16 đơn mang từ hôm trước mang đủ nguồn + giao (thẻ giao hôm qua có tai_xe)', hn.find((d) => d.id === cGiaoDi.oid)?.giao?.buoc === 'dang_giao' && !!hn.find((d) => d.id === cGiaoDi.oid)?.giao?.tai_xe);
  k('C17 đơn của hôm nay vẫn đủ và không trùng khi gửi cho_cu=1', hn.filter((d) => !d.tu_truoc).length === ds.length && new Set(hn.map((d) => d.id)).size === hn.length, `${hn.length} / ${ds.length}`);
  const hq = await lay('date=' + HOM_QUA + '&limit=500&cho_cu=1');
  k('C18 xem NGÀY HÔM QUA với cho_cu=1: không thêm đơn trước hôm qua (chỉ đơn tạo trước ngày đang xem) và đơn của hôm qua không bị đánh dấu', hq.length >= 10 && hq.every((d) => !d.tu_truoc) && hq.some((d) => d.id === cAppXong.oid));
  const hk = await lay('from=' + HOM_QUA + '&to=' + HOM_NAY + '&limit=500&cho_cu=1');
  k('C19 khoảng ngày (from/to) cũng nhận cho_cu: không trùng đơn nằm trong khoảng', new Set(hk.map((d) => d.id)).size === hk.length && hk.length === ds.length + 10);

  await giaoDien();

  // không N+1
  const orders = await lay('date=' + HOM_NAY + '&limit=500');
  let ganThongTinDon = async () => { throw new Error('chưa có server/utils/donQuay.js'); };   // bản gốc chưa có tệp: ca đỏ, bài không sập
  try { ({ ganThongTinDon } = require(path.join(GOC, 'server', 'utils', 'donQuay.js'))); } catch { /* ca C20 đỏ bên dưới */ }
  let ba = -1, nhieu = -1;
  try {
    soTruyVan = 0; await ganThongTinDon(orders.slice(0, 3).map((o) => ({ id: o.id })));
    ba = soTruyVan;
    soTruyVan = 0; await ganThongTinDon(orders.map((o) => ({ id: o.id })));
    nhieu = soTruyVan;
  } catch { /* ba / nhieu giữ -1 → C20 đỏ */ }
  k(`C20 gắn thông tin cho cả trang bằng ≤ 2 truy vấn dù 3 đơn hay ${orders.length} đơn (không N+1)`, ba === 2 && nhieu === 2, `${ba} / ${nhieu}`);

  // nhận đơn qua đúng route cũ
  const tamKhach = await goi('POST', '/pos/kh/don-app/' + dAppCho.appId + '/dang-lam', {});
  const saunhan = (await lay('date=' + HOM_NAY + '&limit=500')).find((d) => d.id === dAppCho.oid);
  k('C21 bấm Nhận (route cũ POST /kh/don-app/:id/dang-lam) → 200, danh sách đọc ra "dang_lam" + người làm', tamKhach.status === 200 && saunhan?.tien_trinh_quay === 'dang_lam' && saunhan?.nguoi_lam === (await db.queryOne('SELECT username FROM pos_users WHERE id = ?', [chu.id])).username, js(saunhan));
  const lanHai = await goi('POST', '/pos/kh/don-app/' + dAppCho.appId + '/dang-lam', {});
  k('C22 bấm Nhận lần hai → 409 DA_DOI_TIEN_TRINH như cũ', lanHai.status === 409 && lanHai.j.code === 'DA_DOI_TIEN_TRINH', js(lanHai));
  const nhanGiao = await goi('POST', '/pos/kh/don-app/' + dAppGiao.appId + '/dang-lam', {});
  const sauGiao = (await lay('date=' + HOM_NAY + '&limit=500')).find((d) => d.id === dAppGiao.oid);
  k('C23 đơn App GIAO: Nhận đi nhánh nhận đơn giao → thẻ moi → dang_pha (bước 2 / 6); bấm trùng → 409', nhanGiao.status === 200 && sauGiao?.giao?.buoc === 'dang_pha' && (await goi('POST', '/pos/kh/don-app/' + dAppGiao.appId + '/dang-lam', {})).status === 409, js(sauGiao?.giao));

  // khách A / B không lẫn
  const ra = await lay('date=' + HOM_NAY + '&limit=500&customer_phone=0911000002');
  k('C24 lọc theo SĐT khách A: chỉ đơn của A, mang ma_app của A, không lẫn ma_app / app_id của khách B', ra.length === 1 && ra[0].ma_app === 'A' + dAppLam.code && !js(ra).includes('A' + dAppXong.code) && !js(ra).includes('0911000003'));
  k('C25 đơn App của khách B không mang SĐT / tên của khách A (mỗi dòng chỉ có chính khách của nó)', ds.filter((d) => d.nguon === 'app').every((d) => d.customer_phone === (d.id === dAppCho.oid ? '0911000001' : d.id === dAppLam.oid ? '0911000002' : d.id === dAppXong.oid ? '0911000003' : '0911000004')));
  const khongToken = await goi('GET', '/pos/orders?date=' + HOM_NAY, undefined, '');
  k('C26 không đăng nhập → 401 (không có đường tạm mở)', khongToken.status === 401);
  // K5 — luồng hợp lệ vẫn đủ
  k('K5a số đơn hôm nay đủ (10 đơn: quầy · nạp · App×3 · App giao · quầy giao · có xe · giao lỗi đã đóng · tìm xe) — bắt đầu đủ, không mất đơn quầy thường', ds.length === 10, String(ds.length));
  k('K5b xếp theo giờ: máy chủ trả mới nhất trước (đơn có created_at lớn đứng trước)', ds.every((d, i) => i === 0 || String(ds[i - 1].created_at) >= String(d.created_at)));

  logGoc(`\nSỐ CA: ${soCa}`);
  logGoc(`\n${hong ? '✗' : '✓'} ${dat} đạt · ${hong} hỏng`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error('BÀI THỬ SẬP:', e); process.exit(2); });
