#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ BAO-1a — thông báo nổi chung cho mọi màn ngoài Cài đặt
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có ThongBao.jsx, Layout chưa gắn, còn alert( ở Orders / Refunds / InvoicePrint).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_BAO1a.js [--goc <thư mục gốc bản sao>]      (in "n đạt · m hỏng")
 *  [A] kho thông báo thuần (components/thongBaoKho.js, nạp bằng import()): xanh tự ẩn, đỏ KHÔNG tự ẩn, tối đa 3, nút đóng.
 *  [B] thành phần ThongBao.jsx: role status / alert, nút đóng ≥ 44px, nổi cố định; Layout gắn MỘT lần.
 *  [C] lyDoLoi: lấy câu máy chủ; không có / chữ kỹ thuật → câu chung.
 *  [D] bánh cóc `alert(` trong client/src; màn đã rà không còn alert( và nối ThongBao.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const SRC = path.join(GOC, 'client', 'src');
const DOC = (...p) => { try { return fs.readFileSync(path.join(SRC, ...p), 'utf8'); } catch { return ''; } };
const sach = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const SX = (...p) => sach(DOC(...p));

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doi = (ms) => new Promise((r) => setTimeout(r, ms));

// Bánh cóc: số `alert(` còn lại trong client/src (chỉ được giảm; đã dọn hết ngoài Cài đặt).
const NGUONG_ALERT = 0;
// Màn đã rà BAO-1a: nối ThongBao, không còn alert(.
// file → số lời GỌI baoXong/baoLoi/baoLoiTu tối thiểu (mỗi nút ghi một cặp xong/lỗi). Gỡ lời gọi mà giữ import thì D2 đỏ.
const MAN_DA_RA = {
  'pages/Orders.jsx': 9,   // DON-GOP-1: + Nhận / Xong đơn App (doiBuoc: một lời xong, một lời lỗi — chữ theo bước) chuyển từ DonApp.jsx sang đây; Q4 (chủ quán 06.12): gỡ cửa sổ thu nợ → bớt 3 lời gọi (12 → 9)
  'pages/Refunds.jsx': 4,
  'components/InvoicePrint.jsx': 2,
  'pages/Customers.jsx': 8,   // DOI-DIEM-1: khối đổi quà (2 lời gọi) chuyển sang components/DoiQua.jsx
  'components/DoiQua.jsx': 6,   // DOI-DIEM-1: tải kho quà · đổi xong / đã ghi rồi / lỗi đổi · giao xong / lỗi giao
  'pages/Orders/ThanhDonApp.jsx': 1,   // DON-GOP-1: Thử chuông (DonApp.jsx đã gộp vào mục Đơn)
  'pages/DonThu.jsx': 5,
  'pages/DiscountCodes.jsx': 11,
  'pages/InvoiceSettings.jsx': 11,
  'pages/Reports.jsx': 4,
  'pages/GiaoHang/index.jsx': 3,
  'components/ViKhach.jsx': 2,
  'components/CapHang.jsx': 3,
  'components/DoiSoat.jsx': 5,
  'components/ThongTinMon.jsx': 2,
  'components/MaDangNhapApp.jsx': 1,
  'components/Layout.jsx': 2,
  'pages/Kho/DatHang.jsx': 2,
  'pages/Kho/DinhMuc.jsx': 2,
  'pages/Kho/NguyenLieu.jsx': 2,   // KHO-THE-1: thêm / sửa / xoá chuyển vào thẻ — còn Nhóm nguyên liệu (KHO-SUA-LOAT-1: nhà cung cấp sang NhaCungCap.jsx)
  'pages/Kho/TheNguyenLieu.jsx': 9,   // KHO-THE-1: thêm · sửa tại chỗ · ngừng dùng · xoá · nhập lô · xuất (mỗi nút một cặp xong / lỗi)
  'pages/Kho/NhaCungCap.jsx': 4,   // KHO-SUA-LOAT-1: thêm · sửa / ngừng / xoá (hộp lý do)
  'pages/Kho/SuaLoat.jsx': 2,   // KHO-SUA-LOAT-1: Lưu bảng sửa loạt
  'pages/Kho/NhanHang.jsx': 2,
  'pages/Kho/PhaChe.jsx': 2,
  'pages/Kho/PhatSinh.jsx': 2,
  'pages/Kho/SanPham.jsx': 2,
  'pages/Kho/XemPhieu.jsx': 2,
};
// Nút ghi phải khoá khi đang xử lý (D): file → cờ đang xử lý phải có và phải đi kèm disabled.
const KHOA_NUT = {   // file → [cờ, số chỗ disabled={…cờ…} tối thiểu = số nút ghi hiện có]
  'pages/DiscountCodes.jsx': ['dangXuLy', 2],
  'pages/Reports.jsx': ['dangKetThuc', 1],
  'pages/Kho/DinhMuc.jsx': ['dang', 3],   // KHO-SUA-LOAT-1 B2: công tắc xuất kho rời màn này (về "Ai được làm gì") — còn 3 nút Lưu
  'pages/Kho/NhaCungCap.jsx': ['dang', 4],   // KHO-SUA-LOAT-1: Thêm · Lưu · Ngừng dùng · Xoá hẳn
  'pages/Kho/HopLyDo.jsx': ['dang', 2],   // KHO-SUA-LOAT-1: Quay lại · Lưu
  'pages/Kho/NguyenLieu.jsx': ['dangGhi', 1],   // KHO-THE-1: còn nút Thêm của Nhóm nguyên liệu
  'pages/Kho/TheNguyenLieu.jsx': ['dang', 6],   // KHO-THE-1: Lưu (thêm) · Lưu / Ngừng dùng / Xoá hẳn (sửa) · Ghi xuất · Lưu lô mới
  'pages/Kho/SanPham.jsx': ['dang', 1],
  'pages/Orders.jsx': ['deleting', 2],
  'pages/Customers.jsx': ['submitting', 2],
  'pages/DonThu.jsx': ['dangChay', 2],
  'pages/Orders/DanhSachDon.jsx': ['dangBam', 2],   // DON-GOP-1: Nhận · → Xong trên dòng đơn (trước: Đang làm · Xong ở DonApp.jsx)
  'components/CapHang.jsx': ['dangGui', 2],
  'components/ViKhach.jsx': ['dang', 1],
  'components/DoiSoat.jsx': ['dangGhi', 3],
  'pages/Kho/XemPhieu.jsx': ['dangGhi', 7],
};

function duyet(thuMuc, ra = []) {
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const f = path.join(thuMuc, e.name);
    if (e.isDirectory()) duyet(f, ra); else if (/\.jsx?$/.test(e.name)) ra.push(f);
  }
  return ra;
}

(async () => {
  let T;
  try { T = await import(pathToFileURL(path.join(SRC, 'components', 'thongBaoKho.js')).href); } catch (e) { T = { loiNap: e.message }; }

  muc('A · kho thông báo');
  k('A0 nạp được components/thongBaoKho.js', !T.loiNap, T.loiNap || '');
  if (!T.loiNap) {
    const ghi = () => T.laySnapshot();
    const don = () => { for (const t of [...ghi()]) T.bo(t.id); };
    don();
    T.baoLoi('Chưa lưu khách được', 'Số điện thoại đã có');
    k('A1 baoLoi hiện ngay, loại loi, có tiêu đề + lý do', ghi().length === 1 && ghi()[0].loai === 'loi' && ghi()[0].tieuDe === 'Chưa lưu khách được' && ghi()[0].lyDo === 'Số điện thoại đã có');
    T.baoXong('Đã lưu khách Nguyễn Thị Hoa');
    k('A2 baoXong hiện ngay, loại xong (TB-XEP-1: giữa dưới chỉ MỘT — cái mới thay cái cũ)', ghi().length === 1 && ghi()[0].loai === 'xong' && ghi()[0].tieuDe === 'Đã lưu khách Nguyễn Thị Hoa');
    k('A3 TG_TU_AN trong khoảng 3–5 giây', T.TG_TU_AN >= 3000 && T.TG_TU_AN <= 5000, String(T.TG_TU_AN));
    await doi(T.TG_TU_AN + 300);
    k('A4 xanh TỰ ẨN sau ~4 giây', !ghi().some((t) => t.loai === 'xong'));
    T.baoLoi('Lỗi đứng'); await doi(T.TG_TU_AN + 300);
    k('A5 đỏ KHÔNG tự ẩn (đứng quá TG_TU_AN)', ghi().some((t) => t.loai === 'loi'));
    don();
    k('A6 giữa dưới chỉ MỘT thông báo (TOI_DA = 1; cái mới thay cái cũ — TB-XEP-1)', (() => { for (let i = 0; i < 6; i++) T.baoLoi('Lỗi ' + i); return T.TOI_DA === 1 && ghi().length === 1 && ghi()[0].tieuDe === 'Lỗi 5'; })());
    don();
    T.baoLoi('A');
    T.bo(ghi()[0].id);
    k('A7 bo(id) đóng thông báo đang hiện', ghi().length === 0);
    let goi = 0; const huy = T.dangKy(() => goi++);
    T.baoXong('x'); T.baoXong('x2'); await doi(5);
    k('A8a dangKy báo cho màn vẽ khi đổi (gộp trong cùng lượt, không báo giữa lúc đang vẽ màn khác)', goi === 1, String(goi));
    huy(); T.baoXong('y'); await doi(5);
    k('A8b huỷ đăng ký thì thôi', goi === 1, String(goi));
    don();
    T.baoLoi('Hết hàng'); T.baoLoi('Hết hàng'); T.baoLoi('Hết hàng');
    k('A10 cùng một câu lỗi đang hiện thì không chất thêm', ghi().length === 1);
    don();
    T.baoXong('x1'); T.baoXong('x2'); T.baoXong('x3'); T.baoXong('x4');
    k('A9 xanh thứ 4 thay xanh thứ 3 (chỉ còn MỘT — TB-XEP-1)', ghi().length === 1 && ghi()[0].tieuDe === 'x4');
    don();
    T.baoLoi('Lỗi đỏ chưa đọc'); T.baoXong('x1'); T.baoXong('x2'); T.baoXong('x3');
    k('A11 xanh mới thay đỏ cũ ở giữa dưới (đỏ cũ xem lại ở 🔔 — thu_TBXEP1 D3)', ghi().length === 1 && ghi()[0].tieuDe === 'x3');
    don();
    T.baoLoi('d1'); T.baoLoi('d2'); T.baoLoi('d3'); T.baoLoi('d4');
    k('A12 toàn đỏ: chỉ còn đỏ mới nhất', ghi().length === 1 && ghi()[0].tieuDe === 'd4');
    don();
    T.baoLoi('d1'); T.baoLoi('d2'); T.baoLoi('d3'); T.baoXong('Đã thu tiền đơn 1');
    k('A13 đang có đỏ mà có xanh MỚI thì xanh mới vẫn hiện (thu tiền xong phải thấy "Đã thu…")',
      ghi().length === 1 && ghi()[0].loai === 'xong' && ghi()[0].tieuDe === 'Đã thu tiền đơn 1');
    don();

    muc('C · câu lỗi dễ hiểu');
    const chung = 'Thử lại; vẫn lỗi thì báo chủ quán.';
    k('C1 lấy câu error của máy chủ', T.lyDoLoi({ error: 'Số dư ví không đủ' }) === 'Số dư ví không đủ');
    k('C2 lấy message của Error', T.lyDoLoi(new Error('Khách này đã bị khoá')) === 'Khách này đã bị khoá');
    k('C3 không có câu → câu chung', T.lyDoLoi({}) === chung && T.lyDoLoi(null) === chung && T.lyDoLoi('') === chung);
    k('C4 chữ kỹ thuật (HTTP 500, Failed to fetch, stack) → câu chung',
      T.lyDoLoi(new Error('HTTP 502 (phản hồi không phải JSON)')) === chung && T.lyDoLoi(new TypeError('Failed to fetch')) === chung && T.lyDoLoi(new Error('x\n    at foo (a.js:1:1)')) === chung);
    T.baoLoiTu('lưu khách', new Error('HTTP 500'));
    k('C5 baoLoiTu: "Chưa <việc> được" + câu chung', ghi()[0]?.tieuDe === 'Chưa lưu khách được' && ghi()[0]?.lyDo === chung);
    don();
  }

  muc('B · thành phần + Layout');
  const tb = SX('components', 'ThongBao.jsx');
  k('B1 có components/ThongBao.jsx', tb.length > 0);
  k('B2 role="alert" cho đỏ, role="status" cho xanh', /role=\{[^}]*'alert'[^}]*'status'[^}]*\}/.test(tb));
  k('B3 nút đóng có aria-label và gọi bo()', /aria-label="Đóng thông báo"/.test(tb) && /onClick=\{\(\) => bo\(/.test(tb));
  k('B2b ThongBao.jsx thật sự vẽ danh sách: chỉ trả null khi rỗng, có ds.map(', /if \(!ds\.length\) return null;/.test(tb) && /\bds\.map\(/.test(tb) && (tb.match(/return null/g) || []).length === 1);
  const kho = SX('components', 'thongBaoKho.js');
  k('B4 thongBaoKho.js export baoXong / baoLoi / baoLoiTu', /export const baoXong/.test(kho) && /export const baoLoi\b/.test(kho) && /export const baoLoiTu/.test(kho));
  k('B4b ThongBao.jsx chỉ export thành phần (không re-export hàm — lint fast refresh)', !/^export \{/m.test(tb) && /export default function ThongBao/.test(tb));
  const css = sach(DOC('index.css'));
  k('B5 CSS nổi cố định góc trên phải', /\.thong-bao-khung\s*\{[^}]*position:\s*fixed[^}]*top:[^}]*right:/.test(css));
  k('B6 nút đóng ≥ 44px', /\.thong-bao-dong\s*\{[^}]*min-width:\s*44px[^}]*min-height:\s*44px/.test(css));
  const lay = SX('components', 'Layout.jsx');
  k('B7 Layout gắn <ThongBao /> đúng MỘT lần', (lay.match(/<ThongBao\s*\/>/g) || []).length === 1 && /import ThongBao(, \{[^}]*\})? from '\.\/ThongBao'/.test(lay));   // TB-XEP-1: cùng một import còn lấy DaiMang, NutChuong
  k('B7b Layout gắn <ThongBao /> vô điều kiện (không sau && / ? / :)', !/(&&|\?|:)\s*\(?\s*<ThongBao\s*\/>/.test(lay));
  // BO-MAN-CU-1: màn cũ Sales.jsx (và CustomerSearch.jsx chỉ nó dùng) đã xoá — C6 chuyển sang màn Bán hàng: lỗi tính giá qua loiTinhGia.
  k('C6 màn Bán hàng: lỗi tính giá đi qua loiTinhGia (mất kết nối → câu ngắn, không chữ kỹ thuật)', /setLoiTinh\(loiTinhGia\(e\)\)/.test(SX('pages', 'BanHang', 'BanHangMoi.jsx')));
  k('C6b (BO-MAN-CU-1) không còn pages/Sales.jsx, components/CustomerSearch.jsx', !fs.existsSync(path.join(SRC, 'pages', 'Sales.jsx'))
    && !fs.existsSync(path.join(SRC, 'components', 'CustomerSearch.jsx')));
  k('C6c (GIAO-DIEN-2) không còn pages/Registrations.jsx (bảng đếm không liệt kê nữa)', !fs.existsSync(path.join(SRC, 'pages', 'Registrations.jsx')));
  const gan = fs.existsSync(SRC) ? duyet(SRC).filter((f) => /<ThongBao\s*\/>/.test(sach(fs.readFileSync(f, 'utf8'))) && !/ThongBao\.jsx$/.test(f)) : [];
  k('B8 chỉ MỘT file gắn <ThongBao />', gan.length === 1, gan.map((f) => path.relative(SRC, f)).join(', '));

  muc('D · bánh cóc alert( và màn đã rà');
  const co = [];
  for (const f of duyet(SRC)) {
    const n = (sach(fs.readFileSync(f, 'utf8')).match(/(^|[^.\w])alert\(/gm) || []).length;
    if (n) co.push(`${path.relative(SRC, f)}×${n}`);
  }
  const tong = co.reduce((a, s) => a + Number(s.split('×')[1]), 0);
  k(`D1 alert( trong client/src ≤ ${NGUONG_ALERT}`, tong <= NGUONG_ALERT, `đếm ${tong}: ${co.join(', ')}`);
  if (tong < NGUONG_ALERT) console.log(`  – đã dọn bớt → HẠ NGUONG_ALERT xuống ${tong}`);
  for (const [f, toiThieu] of Object.entries(MAN_DA_RA)) {
    const s = SX(...f.split('/'));
    const goi = (s.match(/\bbao(?:Xong|Loi|LoiTu)\(/g) || []).length;
    k(`D2 ${f}: gọi ≥ ${toiThieu} lần`, goi >= toiThieu, `chỉ ${goi} lời gọi`);
    k(`D2 ${f}: nối ThongBao, không alert(`, /from ['"](\.\.\/)+components\/thongBaoKho\.js['"]|from ['"]\.\/thongBaoKho\.js['"]/.test(s) && !/(^|[^.\w])alert\(/m.test(s));
  }

  // KHO-MON-1 E (chủ quán 29.11): màn Nhập từ SX bỏ hẳn — dòng của nó rời danh sách rà; file không được quay lại
  k('D2z pages/Kho/NhapSx.jsx đã bỏ (Nhập từ SX) — không còn trong client/src', !fs.existsSync(path.join(SRC, 'pages', 'Kho', 'NhapSx.jsx')));
  // KHO-SUA-LOAT-1 B2 (chủ quán duyệt 02.12): công tắc "Nhân viên xuất kho không cần duyệt" rời Định mức → số nút khoá ở D4 còn 3, không phải gỡ nhầm nút
  k('D2y pages/Kho/DinhMuc.jsx không còn công tắc xuất kho (dời về "Ai được làm gì")', !/kho_px_nv_can_duyet|nv_can_duyet/.test(SX('pages', 'Kho', 'DinhMuc.jsx')));

  muc('D · nút đang xử lý mờ + không bấm hai lần');
  k('D3 CSS: .btn:disabled mờ đi', /\.btn:disabled[^{]*\{[^}]*opacity:\s*0?\.\d+/.test(css));
  for (const [f, [co, toiThieu]] of Object.entries(KHOA_NUT)) {
    const t = SX(...f.split('/'));
    const n = (t.match(new RegExp(`disabled=\\{[^}]*\\b${co}\\b`, 'g')) || []).length;
    k(`D4 ${f}: cờ ${co} khoá ≥ ${toiThieu} nút (disabled={…${co}…})`, n >= toiThieu, `chỉ ${n} chỗ`);
  }

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
