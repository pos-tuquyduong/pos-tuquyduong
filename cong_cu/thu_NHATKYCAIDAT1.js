#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ NHATKY-CAIDAT-1 — nhật ký Cài đặt: ai · lúc · màn › mục: cũ → mới, CÙNG giao dịch; xem có quyền; khôi phục qua CHÍNH cửa cũ
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có utils/nhatKyCaiDat.js, bảng, cửa xem). Xanh ngay từ đầu = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_NHATKYCAIDAT1.js   [--may-chu <bản sao server/>]  (đột biến viec/NHATKY-CAIDAT-1/dot_bien.py)
 *
 *  Khuôn thu_CHONGTRUNG1.js: database.js + libsql thật trên kho TẠM (thay ketNoiKho — P8), Express riêng mount các cửa Cài đặt.
 *  [T1] TĨNH — bảng cửa: MỌI router.put/post/delete trong các file cửa Cài đặt phải xếp loại (GHI nhật ký / L không cần — có lý do).
 *       Cửa GHI: câu route có dấu nhật ký (nk.ghi / nk.boc / NK_… / nkXxx( / ghiNk( / hàm phụ trong bảng HAM_PHU).
 *       GIỚI HẠN: phép quét KHÔNG theo hàm phụ (K4 TU-CHAY-6) — hàm phụ ghi qua `q.run` / tx truyền vào (ca động phủ một phần):
 *       luuMon / ghiKho / ghiVaTra / quaGiaoDich (kho/duong.js) · anhThe.gan · giaoHang.datDiemLay / danMa / nhieuLuotMa · pinChuQuan.datPinChuQuan
 *       · khoaTramIn.taoKhoa / thuHoiKhoa · khoaSaoLuuPos.taoKhoa / thuHoiKhoa · hangDoiIn.luuCauHinh · manKhach.thuHoiMay · giftCard.luuMenhGia / luuCaiDat.
 *  Số đúng = SỐ TÍNH TAY: giá 25.000 → 27.000 → khôi phục 25.000.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const SRC = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_nhatkycaidat1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_nk1_' + crypto.randomBytes(12).toString('hex');

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ${C.xanh}✓${C.het} ${ten}`); }
  else { hong++; logGoc(`  ${C.do}✗ ${ten}${them ? '  — ' + String(them).slice(0, 260) : ''}${C.het}`); }
};
const muc = (t) => logGoc(`\n${C.dam}${t}${C.het}`);
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten} chạy được (không ném lỗi)`, false, e.message); } };
const doc = (...p) => { try { return fs.readFileSync(path.join(MAY_CHU, ...p), 'utf8'); } catch { return ''; } };
const js = JSON.stringify;
const PIN = '2468';
const MK_CHU = 'ChuQuanThu#2468';

// ── [T1] bảng cửa: 'M /đường' → loại. GHI = phải có dấu nhật ký; L = không ghi nhật ký (lý do ở kế hoạch, bảng kê) ──
const CUA = {
  'routes/settings.js': { ghi: ['PUT /', 'POST /logo', 'DELETE /logo'], L: ['POST /invoice/log', 'DELETE /invoice/logs/:id', 'DELETE /invoice/logs'] },
  'routes/tiers.js': { ghi: ['PUT /', 'DELETE /:id'] },
  'routes/goi-nap.js': { ghi: ['POST /', 'PUT /:id'] },
  'routes/gift-card.js': { ghi: ['POST /menh-gia', 'PUT /menh-gia/:id', 'PUT /cai-dat'], L: ['POST /nhap', 'POST /in', 'POST /:id/huy'] },
  'routes/rewards.js': { ghi: ['POST /mau', 'PUT /mau/:id', 'POST /', 'PUT /:id', 'DELETE /:id'], L: ['POST /mau/mo-ta'] },
  'routes/loyalty.js': { ghi: ['PUT /tich-diem'], L: ['POST /redeem', 'POST /doi-qua', 'POST /qua-da-doi/:id/giao'] },
  'routes/chuong-trinh.js': { ghi: ['PUT /khoang-tuoi', 'POST /', 'PUT /:id', 'DELETE /:id'] },
  'routes/discount-codes.js': { ghi: ['POST /', 'PUT /:id', 'DELETE /:id'], L: ['POST /validate', 'POST /:id/increment-usage'] },
  'routes/product-groups.js': { ghi: ['PUT /:code/members'] },
  'routes/quang-cao.js': { ghi: ['PUT /'] },
  'routes/reports.js': { ghi: ['PUT /khung-gio'], L: ['POST /doi-soat/ghi', 'POST /doi-soat/xu-ly'] },   // BAOCAO-KM-1: khung giờ báo cáo (chỉ chủ quán)
  'routes/am-thanh.js': { ghi: ['POST /', 'DELETE /:id'] },
  'routes/in.js': { ghi: ['PUT /tram', 'POST /tram/khoa', 'POST /tram/khoa/thu-hoi'],
    L: ['POST /may/nhan', 'POST /may/xong/:id', 'POST /lenh', 'POST /thu', 'POST /lenh/:id/in-lai', 'POST /in-tay', 'POST /tam-dung-app'] },
  'routes/giao-hang.js': { ghi: ['POST /diem-lay', 'POST /ma-aha/dan', 'POST /ma-aha/nhieu-luot'],
    L: ['POST /bao-phi', 'POST /:id/nhan', 'POST /:id/goi-xe', 'POST /:id/huy-chuyen', 'POST /:id/dong-the', 'POST /:id/in-tem'] },
  'routes/man-khach.js': { ghi: ['POST /may/:id/thu-hoi'],
    L: ['POST /quay/mo', 'POST /quay/doi-ma', 'POST /quay/phien', 'POST /quay/gio', 'POST /quay/voucher-lat', 'POST /quay/chot-voucher', 'POST /ghep', 'POST /voucher', 'POST /quay/thu', 'POST /quay/pin-mo', 'POST /quay/pin-lay', 'POST /quay/pin-dong', 'POST /pin'] },   // + MANKHACH-2c (ghép main 19.12): lượt PIN màn khách trong bộ nhớ — không ghi Cài đặt   // MANKHACH-2b (ghép main 18.12): quầy báo bước thu cho màn khách — không ghi Cài đặt
  'routes/backup.js': { ghi: ['POST /khoa-tu-dong', 'POST /khoa-tu-dong/thu-hoi', 'POST /restore'], L: ['POST /preview-restore'] },
  'routes/membership.js': { ghi: ['POST /pin-chu-quan'], L: ['POST /cap', 'POST /thu-hoi'] },
  // QUYEN-THEM-1: trao quyền thêm + đặt / đặt lại PIN duyệt ghi nhật ký RIÊNG pos_quyen_them_nk (chỉ chủ quán) — KHÔNG qua Nhật ký Cài đặt vì quản lý có
  // ô xem_nhat_ky_cai_dat đọc được nhật ký đó, mà phần trao quyền chỉ chủ quán thấy (phiếu luật 2); thu_QUYENTHEM1 A2 + C10 canh nhật ký riêng
  'routes/users.js': { ghi: ['POST /', 'PUT /:id', 'PUT /:id/password', 'PUT /permissions/:role', 'DELETE /:id'],
    L: ['PUT /:id/quyen-them', 'DELETE /:id/pin-duyet', 'POST /toi/pin-duyet'] },
  'routes/auth.js': { ghi: ['PUT /password'], L: ['POST /login', 'POST /logout'] },
  'routes/packages.js': { ghi: ['POST /', 'PUT /:id', 'DELETE /:id'], L: ['PUT /customer-packages/:id/cancel'] },
  'ho/duong.js': { ghi: ['POST /', 'PUT /lich', 'PUT /:id', 'POST /doi-tay', 'PUT /tuy-chinh'],   // DONVI-1a: hộ kinh doanh · lịch · đổi tay (cửa ho_kd) · DONVI-1b: tông, tiền đầu két, dòng hộ trên bill
    L: ['POST /nhip'] },   // DONVI-1b: nhịp quầy (giỏ trống / có món) — không phải Cài đặt; đổi hộ có sổ riêng pos_ho_doi
  'routes/products.js': { ghi: ['POST /', 'PUT /:id', 'POST /:id/chep-nhom', 'PUT /price', 'PUT /batch/prices', 'PUT /thong-tin', 'POST /nhom', 'PUT /nhom-thu-tu',
    'PUT /nhom/:ma/thu-tu-mon', 'PUT /nhom/:ma', 'DELETE /nhom/:ma', 'PUT /:id/anh', 'DELETE /:id/anh'],
  L: ['POST /:id/xoa', 'POST /:id/khoi-phuc', 'POST /sync-from-sx', 'PUT /nhu-cau', 'PUT /nhu-cau/bang', 'DELETE /nhu-cau/:ma', 'PUT /nhu-cau/:ma/anh', 'DELETE /nhu-cau/:ma/anh',
    'PUT /nhan-mon', 'DELETE /nhan-mon/:id'] },   // NHAN-MON-1 (ghép nối đuôi 11.12): nhãn món đi CÙNG khuôn nhu cầu (ghiNhuCau, nhật ký riêng) — không phải Cài đặt
  'kho/duong.js': { ghi: ['POST /${duong}', 'PUT /${duong}/:id', 'PUT /san-pham/:id', 'POST /mon', 'PUT /mon/:id', 'PUT /dinh-muc', 'POST /viec-mau', 'PUT /viec-mau/:id',
    'POST /viec-mau/:id/len', 'POST /viec-mau/:id/xuong', 'DELETE /viec-mau/:id', 'PUT /cai-dat-viec', 'PUT /nguong'],
  L: ['POST /nguyen-lieu', 'PUT /nguyen-lieu', 'PUT /nguyen-lieu/:id', 'DELETE /nguyen-lieu/:id', 'PUT /nha-cung-cap/:id', 'DELETE /nha-cung-cap/:id', 'POST /san-pham/:id/trien-khai',
    'POST /${duong}#2', 'POST /phieu-xuat', 'POST /phieu/:id/in', 'POST /phieu/:id/duyet', 'POST /phieu/:id/tu-choi', 'POST /phieu/:id/ket-qua', 'POST /phieu/:id/huy', 'POST /phieu/:id/sua',
    'POST /phieu/:id/anh', 'POST /viec/hom-nay', 'POST /viec', 'POST /viec/:id/xong', 'POST /viec/:id/mo-lai', 'POST /kiem-ke', 'POST /chinh-tay', 'POST /dien-bien/da-xem'] },
  'kho/duongHaoHut.js': { ghi: ['PUT /hao-hut'] },
  'kho/duongQuyCach.js': { ghi: ['POST /quy-cach', 'PUT /quy-cach/:id'] },
  // POST /yeu-cau#2 (HUY-LIEN-2 B6 xin duyệt huỷ đơn — ghép nối đuôi 11.12): yêu cầu duyệt, không phải Cài đặt
  // giao việc (GIAO-VIEC-1, ghép main 11.12) là VIỆC, không phải Cài đặt: mẫu lặp của người giao có nguoi_giao — màn Việc mẫu Kho chỉ đụng nguoi_giao IS NULL
  // POST /yeu-cau#3 (TANG-TAY-1 — ghép main 18.12): làm thẳng / xin việc có quyền (tặng tay) — nhật ký là dòng pos_yeu_cau, không phải Cài đặt
  'viec/duong.js': { ghi: ['PUT /cai-dat'], L: ['POST /yeu-cau', 'POST /yeu-cau#2', 'POST /yeu-cau#3', 'POST /yeu-cau/:id/duyet', 'POST /yeu-cau/:id/tu-choi', 'POST /giao', 'POST /giao/:id/xong',
    'POST /giao/:id/kiem', 'DELETE /giao/:id/lap'] },
  'routes/chu-khach.js': { ghi: ['PUT /'], L: ['POST /xem-truoc'] },   // CHU-KHACH-1 (ghép main): chữ gửi khách là Cài đặt; xem trước không ghi
  'thong_bao_nv/duong.js': { L: ['POST /may', 'DELETE /may/:id'] },   // THONG-BAO-POS-1: máy RIÊNG của nhân viên nhận tin — không phải Cài đặt quán
};
// 8 cửa "Khôi phục" (chủ quán duyệt 10.12, Q2): cửa → mã cửa của choKhoiPhuc
const CUA_K = { 'routes/settings.js PUT /': 'cai_dat', 'routes/tiers.js PUT /': 'tiers', 'routes/goi-nap.js PUT /:id': 'goi_nap',
  'routes/gift-card.js PUT /menh-gia/:id': 'menh_gia', 'routes/rewards.js PUT /mau/:id': 'mau_voucher', 'routes/users.js PUT /permissions/:role': 'quyen',
  'routes/products.js PUT /batch/prices': 'gia_loat', 'kho/duong.js PUT /mon/:id': 'mon' };
// hàm phụ đứng thay thân route (câu route chỉ có tên hàm) → thân hàm phải gọi nk.ghi
const HAM_PHU = { luuMenhGia: ['routes/gift-card.js', 'const luuMenhGia = '], luuMon: ['kho/duong.js', 'const luuMon = '] };
// Thân hàm phụ = từ dòng khai báo tới ngoặc nhọn đóng cân bằng của khối { … } đầu tiên (không cửa sổ ký tự — K3); không thấy → '' (T1b đỏ).
const thanHam = (tep, khai) => {
  const src = boChuThich(doc(...tep.split('/')));
  const i = src.indexOf(khai), mo = i < 0 ? -1 : src.indexOf('{', i);
  const het = mo < 0 ? -1 : dongNgoac(src, mo);
  return het < 0 ? '' : src.slice(i, het + 1);
};
// Dấu = LỜI GỌI ghi nhật ký (không tính chỗ chỉ ĐỊNH NGHĨA bộ chụp — K3: định nghĩa còn mà lời gọi mất vẫn phải đỏ): nk.ghi( · nk.boc( · ghiNk(
// · bộ chụp truyền làm đối số cuối cho ghiKho / ghiVaTra (`}, { cua: '…` · `), NK_…))` — `ghiNk(req, NK_…))` chỉ đếm một lần · `() => nkBang(null)))` — câu route cắt ở ngoặc đóng, không kèm `;`).
const DAU_NK = /\bnk\.(ghi|boc)\(|\bghiNk\(|\}, \{ cua: '|\), NK_[A-Z_]+\)\)|, \(\) => nkBang\(null\)\)\)/;
// Làm sạch mã bằng MỘT bộ đọc (không dò chuỗi): bỏ MỌI chú thích /* */ và // (ở đâu cũng vậy — K3: dấu trong chú thích giữa dòng không tính);
// `chuoi` = true thì xoá luôn NỘI DUNG chuỗi '…' "…" và phần chữ của template (giữ dấu nháy, giữ mã trong ${…}) — dấu nhật ký nằm trong chuỗi không
// tính. Biểu thức chính quy /…/ giữ nguyên. Độ dài giữ nguyên (thay bằng khoảng trắng) để vị trí không lệch.
const TRUOC_RE = new Set('(,=:[!&|?{};+-*%<>~^'.split(''));
const laRe = (src, i) => {
  let j = i - 1;
  while (j >= 0 && /\s/.test(src[j])) j--;
  return j < 0 || TRUOC_RE.has(src[j]) || /\breturn$/.test(src.slice(Math.max(0, j - 5), j + 1));
};
function lamSach(src, chuoi = false) {
  const ra = src.split('');
  const xoa = (a, b) => { for (let k = a; k < b; k++) if (ra[k] !== '\n') ra[k] = ' '; };
  const quaCode = (i, dungNgoac) => {   // đọc mã từ i; dungNgoac: dừng ở '}' cân bằng (thân ${…}) → trả vị trí '}'
    let sau = 0;
    for (; i < src.length; i++) {
      const c = src[i], d = src[i + 1];
      if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); const het = e < 0 ? src.length : e + 2; xoa(i, het); i = het - 1; continue; }
      if (c === '/' && d === '/') { let e = src.indexOf('\n', i); if (e < 0) e = src.length; xoa(i, e); i = e - 1; continue; }
      if (c === "'" || c === '"') { let j = i + 1; for (; j < src.length && src[j] !== c && src[j] !== '\n'; j++) if (src[j] === '\\') j++; if (chuoi) xoa(i + 1, j); i = j; continue; }
      if (c === '`') { i = quaTemplate(i); continue; }
      if (c === '/' && laRe(src, i)) {
        let lop = false, j = i + 1;
        for (; j < src.length && (src[j] !== '/' || lop) && src[j] !== '\n'; j++) { if (src[j] === '\\') j++; else if (src[j] === '[') lop = true; else if (src[j] === ']') lop = false; }
        i = j; continue;
      }
      if (dungNgoac) { if (c === '{') sau++; else if (c === '}' && sau-- === 0) return i; }
    }
    return i;
  };
  const quaTemplate = (i) => {
    let j = i + 1, dau = j;
    for (; j < src.length && src[j] !== '`'; j++) {
      if (src[j] === '\\') { j++; continue; }
      if (src[j] === '$' && src[j + 1] === '{') { if (chuoi) xoa(dau, j); j = quaCode(j + 2, true); dau = j + 1; }
    }
    if (chuoi) xoa(dau, j);
    return j;
  };
  quaCode(0, false);
  return ra.join('');
}
const boChuThich = (s) => lamSach(s, false);

// Cắt câu route ở NGOẶC ĐÓNG cân bằng của router.xxx( … ) — không nuốt hàm phụ định nghĩa giữa hai route (K3: dấu của hàm khác không tính).
// Bỏ qua ngoặc trong chuỗi '…' "…", template `…${…}…` và biểu thức chính quy /…/. Không cân bằng → -1 (T1k đỏ, không lùi về cách cắt cũ).
function dongNgoac(src, i0) {
  const mo = '([{', dong = ')]}';
  let sau = 0;
  for (let i = i0; i < src.length; i++) {
    const c = src[i];
    if (c === "'" || c === '"') { for (i++; i < src.length && src[i] !== c; i++) if (src[i] === '\\') i++; continue; }
    if (c === '`') {
      for (i++; i < src.length && src[i] !== '`'; i++) {
        if (src[i] === '\\') i++;
        else if (src[i] === '$' && src[i + 1] === '{') { i = dongNgoac(src, i + 1); if (i < 0) return -1; }
      }
      continue;
    }
    if (c === '/') {
      if (laRe(src, i)) {
        let lop = false;
        for (i++; i < src.length && (src[i] !== '/' || lop) && src[i] !== '\n'; i++) {
          if (src[i] === '\\') i++; else if (src[i] === '[') lop = true; else if (src[i] === ']') lop = false;
        }
        continue;
      }
    }
    if (mo.includes(c)) sau++;
    else if (dong.includes(c) && --sau === 0) return i;
  }
  return -1;
}
function quetNguon(nguon) {
  const src = boChuThich(nguon);
  const dem = {};   // cùng 'M /đường' lặp lại trong file (vòng lặp kho/duong.js: nhóm / NCC và phiếu) → lần 2 mang hậu tố #2
  return [...src.matchAll(/\brouter\.(put|post|delete|patch)\(\s*(['`])([^'`]*)\2/g)].map((x) => {
    const ma = `${x[1].toUpperCase()} ${x[3]}`;
    dem[ma] = (dem[ma] || 0) + 1;
    const het = dongNgoac(src, src.indexOf('(', x.index));
    return { ma: dem[ma] > 1 ? `${ma}#${dem[ma]}` : ma, cau: het < 0 ? null : src.slice(x.index, het + 1) };
  });
}
const quetCua = (tep) => quetNguon(doc(...tep.split('/')));
// Số LỜI GỌI ghi nhật ký của từng cửa nhiều nhánh (mỗi nhánh ghi một lời gọi — gỡ một nhánh phải đỏ, K4). Cửa không có ở đây = đúng 1.
const SO_DAU = { 'routes/packages.js DELETE /:id': 2, 'routes/backup.js POST /restore': 2 };   // restore: nhánh sổ tiền (return) / nhánh danh mục — loại trừ nhau
const demDau = (cau) => (lamSach(cau, true).match(new RegExp(DAU_NK.source, 'g')) || []).length;
// Cột mà các bộ chụp (nk.chupDong) đọc: mỗi SELECT (cả UNION ALL) → các mục ở độ sâu ngoặc 0 trước FROM; tên = bí danh AS hoặc tên cột cuối.
// Bỏ _id / _ten, mục ${…} (danh sách cột viết thành hằng — T15 đọc riêng), '*', và chữ trong chú thích.
function cotChup(nguon) {
  const src = boChuThich(nguon), ra = [];
  for (const m of src.matchAll(/\bchupDong\(\s*\w+,\s*([`'"])/g)) {   // đối số câu SQL viết thẳng (chuỗi / template); câu trong biến: bỏ qua
    const q = m[1], dau0 = m.index + m[0].length;
    let i0 = dau0;
    for (; i0 < src.length && src[i0] !== q; i0++) {
      if (src[i0] === '\\') i0++;
      else if (q === '`' && src[i0] === '$' && src[i0 + 1] === '{') { i0 = dongNgoac(src, i0 + 1); if (i0 < 0) break; }
    }
    const cau = i0 < 0 ? '' : src.slice(dau0, i0);
    for (const mm of cau.matchAll(/\bSELECT\b/gi)) {
      if (/\(\s*$/.test(cau.slice(0, mm.index))) continue;   // SELECT con trong ( … ): không phải mục chụp
      let sau = 0, dau = mm.index + mm[0].length, i = dau;
      const muc = [];
      for (; i < cau.length; i++) {
        const c = cau[i];
        if (c === '(') sau++;
        else if (c === ')') { if (--sau < 0) break; }
        else if (sau === 0 && c === ',') { muc.push(cau.slice(dau, i)); dau = i + 1; }
        else if (sau === 0 && /^FROM\b/i.test(cau.slice(i, i + 5)) && /\s/.test(cau[i - 1])) break;
      }
      muc.push(cau.slice(dau, i));
      const viTri = muc.some((x) => /\bAS\s+_id\s*$/i.test(x.trim())) ? 0 : 2;   // nhánh UNION ALL: cột theo VỊ TRÍ — hai mục đầu là _id, _ten
      for (let x of muc.slice(viTri)) {
        x = x.trim();
        if (!x || x.includes('${') || x === '*' || x === '?') continue;
        const as = x.match(/\bAS\s+(\w+)$/i);
        const t = as ? as[1] : (x.match(/(?:^|\.)(\w+)$/) || [])[1];
        if (t && !t.startsWith('_') && !/^\d/.test(t) && !ra.includes(t)) ra.push(t);
      }
    }
  }
  return ra;
}
// Câu ghi SQL viết thẳng trong câu route của cửa GHI phải đi qua tx (giao dịch có nhật ký) — `run(…)` / `x.run(…)` / `require(…).run(…)` khác tx → lọt
// nhật ký (K4). GIỚI HẠN: chỉ câu SQL viết thẳng là chuỗi; câu SQL trong biến / hàm phụ không theo (xem đầu bài).
const ghiNgoaiTx = (cau) => [...cau.matchAll(/(\S{0,4})\b(run|query|queryOne)\(\s*[`'"]\s*(INSERT|UPDATE|DELETE|REPLACE)\b/gi)].filter((m) => !/(^|[^\w])tx\.$/.test(m[1])).length;

async function main() {
  // ═════════════════════════════════════════════════════════════════════════
  muc('[T1] TĨNH — mọi cửa ghi Cài đặt gọi hàm nhật ký (quét câu route, KHÔNG theo hàm phụ — xem đầu bài)');
  const lac = [], thieu = [], khongCo = [], khongCat = [], lechSo = [], ngoaiTx = [];
  for (const [tep, { ghi = [], L = [] }] of Object.entries(CUA)) {
    const ds = quetCua(tep);
    for (const { ma, cau } of ds) {
      if (cau === null) { khongCat.push(`${tep} ${ma}`); continue; }
      if (L.includes(ma)) continue;
      if (!ghi.includes(ma)) { lac.push(`${tep} ${ma}`); continue; }
      const phu = Object.keys(HAM_PHU).find((h) => new RegExp(`\\b${h}\\b`).test(cau));
      const so = demDau(cau) + (phu && demDau(thanHam(...HAM_PHU[phu])) === 1 ? 1 : 0);
      if (!so) thieu.push(`${tep} ${ma}`);
      else if (so !== (SO_DAU[`${tep} ${ma}`] ?? 1)) lechSo.push(`${tep} ${ma}: ${so}`);
      if (ghiNgoaiTx(cau) + (phu ? ghiNgoaiTx(thanHam(...HAM_PHU[phu])) : 0)) ngoaiTx.push(`${tep} ${ma}`);
    }
    for (const ma of [...ghi, ...L]) if (!ds.some((d) => d.ma === ma)) khongCo.push(`${tep} ${ma}`);
  }
  k('T1a mọi router.put/post/delete trong 24 file cửa Cài đặt đã xếp loại (cửa mới chưa xếp → đỏ)', lac.length === 0, lac.join(' · '));
  k('T1b mọi cửa GHI (~80) có dấu nhật ký trong câu route hoặc hàm phụ ghi qua nk.ghi', thieu.length === 0, `${thieu.length} thiếu: ${thieu.join(' · ')}`);
  k('T1c bảng không trỏ cửa ma (mọi dòng bảng có thật trong file)', khongCo.length === 0, khongCo.join(' · '));
  k('T1j cửa nhiều nhánh: số lời gọi nhật ký BẰNG bảng SO_DAU (packages DELETE /:id = 2 nhánh xoá cứng / ngừng bán; backup POST /restore = 2 nhánh sổ tiền / danh mục); cửa khác đúng 1', lechSo.length === 0
    && Object.keys(SO_DAU).every((c) => { const [t, ...r] = c.split(' '); return quetCua(t).some((d) => d.ma === r.join(' ')); }), lechSo.join(' · '));
  const bk = boChuThich(doc('routes', 'backup.js'));
  const dsSaoLuu = (bk.split('const BACKUP_TABLES = [')[1] || '').split('];')[0];
  const mienExcel = (bk.match(/const BANG_KHONG_XUAT_EXCEL = \[([^\]]*)\]/) || [])[1] || '';
  k('T1m sổ chỉ-thêm pos_nhat_ky_cai_dat KHÔNG vào tệp sao lưu (kế hoạch §3.1: không trong BACKUP_TABLES, có trong BANG_KHONG_XUAT_EXCEL) — tệp không ghi đè / chèn dòng',
    dsSaoLuu.length > 0 && !/pos_nhat_ky_cai_dat/.test(dsSaoLuu) && /'pos_nhat_ky_cai_dat'/.test(mienExcel), `sao lưu ${/pos_nhat_ky_cai_dat/.test(dsSaoLuu)} · miễn ${mienExcel}`);
  k('T1k mọi câu route cắt được ở ngoặc đóng cân bằng (không lùi về cắt tới route kế)', khongCat.length === 0, khongCat.join(' · '));
  const mau = quetNguon(`router.put('/a', async (req, res) => { const s = \`)\${f(')')}\`; const r = /[)(]\\)/; x(s, r, ')'); });
const phu = () => nk.ghi(req, nkX, lam);
router.put('/b', async (req, res) => nk.ghi(req, nkB, (tx) => tx.run('x')));
router.put('/d', async (req, res) => trongGiaoDich(/* nk.ghi( */ (tx) => tx.run('nk.ghi(req'), "ghiNk(", \`\${x} nk.ghi(\`));
router.post('/c', (req, res) => { if (a) {`);
  k('T1l tự kiểm phép cắt: dấu trong hàm phụ GIỮA hai route không thuộc route trước · ngoặc trong chuỗi / template / regex không làm lệch · dấu trong chú thích giữa dòng / chuỗi / template không tính · thiếu ngoặc đóng → null',
    mau.length === 4 && demDau(mau[0].cau) === 0 && mau[0].cau.endsWith("')'); })") && demDau(mau[1].cau) === 1 && mau[1].cau.endsWith("tx.run('x')))")
    && demDau(mau[2].cau) === 0 && mau[3].cau === null, js(mau));
  k('T1n cửa GHI: câu SQL ghi viết thẳng trong câu route / hàm phụ đều qua tx (không run / require(…).run / q.run ngoài giao dịch)', ngoaiTx.length === 0
    && ghiNgoaiTx("await run('UPDATE a SET b = 1')") === 1 && ghiNgoaiTx("require('../database').run(`INSERT INTO x`)") === 1 && ghiNgoaiTx("await tx.run('DELETE FROM x')") === 0
    && ghiNgoaiTx("ctx.run('UPDATE a')") === 1, ngoaiTx.join(' · '));
  // T1o: file có cửa ghi (router.put/post/delete) mà TỰ ghi pos_settings phải nằm trong bảng CUA — T1a chỉ quét file ĐÃ có trong bảng, nên file cửa
  // Cài đặt MỚI lọt (ghép main 11.12: routes/chu-khach.js). Quét mọi .js dưới server/ (trừ node_modules, nang_cap); câu ghi phải viết thẳng trong file.
  const ghiCaiDat = (src) => /\brouter\.(put|post|delete)\(/.test(src) && /\b(INSERT|UPDATE|DELETE)\b[^;`]{0,60}\bpos_settings\b/.test(boChuThich(src));
  const ngoaiBang = fs.readdirSync(MAY_CHU, { recursive: true }).map((f) => String(f).split(path.sep).join('/'))
    .filter((f) => f.endsWith('.js') && !/(^|\/)(node_modules|nang_cap)\//.test(f) && !CUA[f] && ghiCaiDat(doc(...f.split('/'))));
  k('T1o mọi file cửa TỰ ghi pos_settings đều có trong bảng cửa (file cửa Cài đặt mới chưa xếp → đỏ); tự kiểm: router.put + INSERT INTO pos_settings → có',
    ngoaiBang.length === 0 && ghiCaiDat("router.put('/', h); tx.run(`INSERT INTO pos_settings (key) VALUES (?)`)") && !ghiCaiDat("router.put('/', h); SELECT value FROM pos_settings")
    && !ghiCaiDat("tx.run('UPDATE pos_settings SET value = 1')"), ngoaiBang.join(' · '));
  const kSai = Object.entries(CUA_K).filter(([cua, ma]) => {
    const [tep, ...r] = cua.split(' ');
    const c = quetCua(tep).find((d) => d.ma === r.join(' '));
    return !c || !c.cau.includes(`nk.choKhoiPhuc('${ma}')`);
  }).map(([c]) => c);
  k('T1d đúng 8 cửa Khôi phục có nk.choKhoiPhuc(<mã cửa>) trong chuỗi route', kSai.length === 0, kSai.join(' · '));
  const nkTep = doc('utils', 'nhatKyCaiDat.js');
  const soChoK = Object.keys(CUA).map((t) => (boChuThich(doc(...t.split('/'))).match(/nk\.choKhoiPhuc\(/g) || []).length).reduce((a, b) => a + b, 0);
  k('T1e KHÔNG cửa nào khác có choKhoiPhuc (chỉ 8 cửa chủ quán duyệt)', soChoK === 8, `${soChoK}`);
  k('T1f anhThe.gan: PUT và DELETE ảnh đều qua nk.ghi(req, nkAnh(…))', (boChuThich(doc('utils', 'anhThe.js')).match(/nk\.ghi\(req, nkAnh\(/g) || []).length === 2);
  k('T1g cửa L "đã có sổ kho" vẫn ghi kho_nhat_ky_sua (xoá / khôi phục món, nhu cầu)', /kho_nhat_ky_sua/.test(doc('kho', 'mon.js')) && /kho_nhat_ky_sua/.test(doc('utils', 'nhuCau.js')));
  k('T1h bước 082 chỉ THÊM: CREATE … IF NOT EXISTS, không DROP / ALTER / DELETE / UPDATE', /CREATE TABLE IF NOT EXISTS pos_nhat_ky_cai_dat/.test(doc('nang_cap', '082_nhat_ky_cai_dat.js'))
    && !/\b(DROP|ALTER|DELETE|UPDATE)\b/i.test(boChuThich(doc('nang_cap', '082_nhat_ky_cai_dat.js'))));
  k('T1i ghi nhật ký TRONG giao dịch của cửa (boc nhận tx, ghi bằng tx.run) — không câu ghi ngoài tx', /async function boc\(tx,/.test(nkTep) && /await tx\.run\(`INSERT INTO \$\{BANG\}/.test(nkTep)
    && !/\b(?<!tx\.)run\(`INSERT INTO \$\{BANG\}/.test(nkTep.replace(/tx\.run/g, '')));

  // ── máy chủ thử ──
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const D = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await D.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(D);
  await D.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')", [bcrypt.hashSync(PIN, 4)]);
  // móc lỗi câu ghi TRONG giao dịch (các cửa nạp beginTransaction lúc require → móc TRƯỚC khi nạp route)
  const M = { hong: null };
  const btGoc = D.beginTransaction;
  D.beginTransaction = (...a) => {
    const tx = btGoc(...a);
    const moc = (t) => { const r = t.run.bind(t); t.run = async (sql, p) => { if (M.hong && M.hong.test(sql)) throw new Error('nk1_hong_thu'); return r(sql, p); }; return t; };
    return tx && typeof tx.then === 'function' ? tx.then(moc) : moc(tx);
  };
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  const daGan = [];
  for (const [u, f] of [['settings', 'routes/settings'], ['products', 'routes/products'], ['kho', 'kho/duong'], ['users', 'routes/users'], ['auth', 'routes/auth'],
    ['tiers', 'routes/tiers'], ['goi-nap', 'routes/goi-nap'], ['gift-card', 'routes/gift-card'], ['rewards', 'routes/rewards'], ['membership', 'routes/membership'],
    ['in', 'routes/in'], ['backup', 'routes/backup'], ['nhat-ky-cai-dat', 'routes/nhat-ky-cai-dat']]) {
    try { app.use('/api/pos/' + u, require(path.join(MAY_CHU, ...f.split('/')))); daGan.push(u); } catch (e) { /* bản gốc thiếu cửa → ca dưới đỏ */ }
  }
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const taoNguoi = async (ten, vaiTro, mk = 'x') => Number((await D.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)",
    [ten, mk === 'x' ? 'x' : bcrypt.hashSync(mk, 4), ten, vaiTro])).lastInsertRowid);
  const ID = { chu: await taoNguoi('chu_nk1', 'owner', MK_CHU), ql: await taoNguoi('ql_nk1', 'manager'), nv: await taoNguoi('nv_nk1', 'staff'), nv2: await taoNguoi('nv2_nk1', 'staff') };
  const ky = async (id) => jwt.sign({ userId: id, pv: Number((await D.queryOne('SELECT phien_so FROM pos_users WHERE id = ?', [id]))?.phien_so || 0) },
    process.env.JWT_SECRET, { expiresIn: '1h' });
  const TK = { chu: await ky(ID.chu), ql: await ky(ID.ql), nv: await ky(ID.nv) };
  const goi = async (method, url, body, tk = TK.chu) => {
    const r = await fetch(goc + url, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: body ? js(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => ({})) };
  };
  const moTa = (...r) => r.map((x) => `${x.status}${x.j?.code ? ' ' + x.j.code : ''}`).join(' · ');
  const nk = (() => { try { return require(path.join(MAY_CHU, 'utils', 'nhatKyCaiDat.js')); } catch { return null; } })();
  const coBang = !!(await D.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_nhat_ky_cai_dat'"));
  const dong = async (them = '', p = []) => (coBang ? D.query(`SELECT * FROM pos_nhat_ky_cai_dat ${them} ORDER BY id`, p) : []);
  const soDong = async () => (coBang ? Number((await D.queryOne('SELECT COUNT(*) AS n FROM pos_nhat_ky_cai_dat')).n) : -1);
  const sauId = async (id) => dong('WHERE id > ?', [id]);
  const maxId = async () => (coBang ? Number((await D.queryOne('SELECT COALESCE(MAX(id), 0) AS n FROM pos_nhat_ky_cai_dat')).n) : 0);
  const mon = await D.queryOne("SELECT id, name, sx_product_type, sx_product_id, is_special_group FROM pos_products ORDER BY id LIMIT 1");
  const mon2 = await D.queryOne("SELECT id, sx_product_type, sx_product_id, is_special_group FROM pos_products WHERE id > ? AND sx_product_type IS NOT NULL ORDER BY id LIMIT 1", [mon.id]);
  const giaCua = async (m) => Number((await D.queryOne('SELECT price FROM pos_products WHERE id = ?', [m.id])).price);
  const giaMon = async () => Number((await D.queryOne('SELECT price FROM pos_products WHERE id = ?', [mon.id])).price);
  await D.run('UPDATE pos_products SET price = 25000 WHERE id = ?', [mon.id]);
  const datGia = (price, them = {}, tk) => goi('PUT', '/products/batch/prices', { products: [{ ...mon, id: undefined, name: undefined, price }], ...them }, tk);
  noiLai();
  k('T0 máy chủ thử: gắn được cửa xem nhật ký + bảng pos_nhat_ky_cai_dat có (bước 082)', daGan.includes('nhat-ky-cai-dat') && coBang && !!nk, `gắn: ${daGan.join(',')} · bảng ${coBang}`);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T2] N1 + N5 — đổi giá món 25.000 → 27.000: đúng MỘT dòng, đủ trường');
  let dongGia = null;
  await chay('T2', async () => {
    const truoc = await maxId();
    const r = await datGia(27000);
    const ds = await sauId(truoc);
    dongGia = ds[0];
    k('T2a 200, giá 27.000 (tính tay), đúng MỘT dòng nhật ký', r.status === 200 && await giaMon() === 27000 && ds.length === 1, `${moTa(r)} · ${ds.length} dòng`);
    const d = ds[0] || {};
    k('T2b dòng: ai chu_nk1 · vai owner · màn "Kho › Giá bán" · cửa gia_loat · đối tượng mon:<id> · khoá price · mục "<tên món> · giá" · cũ 25000 → mới 27000 · kiểu tien · không khôi phục',
      d.ai === 'chu_nk1' && d.vai_tro === 'owner' && d.man === 'Kho › Giá bán' && d.cua === 'gia_loat' && d.doi_tuong === `mon:${mon.id}` && d.khoa === 'price'
      && d.ten_muc === `${mon.name} · giá`
      && d.cu === '25000' && d.moi === '27000' && d.kieu === 'tien' && d.khoi_phuc_tu === null, js(d));
    k('T2c lúc = giờ VN getNow, dạng YYYY-MM-DDTHH:mm:ss không hậu tố (cùng phút với getNow)', /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(d.luc || '')
      && String(d.luc).slice(0, 15) === getNow().slice(0, 15), d.luc);
  });

  muc('[T3] không đổi gì → KHÔNG dòng; JSON khác thứ tự khoá / khoảng trắng = không đổi');
  await chay('T3', async () => {
    const n = await soDong();
    const r = await datGia(27000);
    k('T3a lưu lại đúng giá đang có → 200, KHÔNG thêm dòng', r.status === 200 && await soDong() === n, `${moTa(r)} · ${await soDong() - n}`);
    const s = await goi('PUT', '/settings', { settings: { flash_percent: '50', flash_enabled: 'false' } });
    k('T3b PUT /settings lưu lại đúng giá trị cũ (cả màn Giờ vàng) → KHÔNG thêm dòng', s.status === 200 && await soDong() === n, `${moTa(s)} · ${await soDong() - n}`);
    k('T3c gon(): JSON khác thứ tự khoá + khoảng trắng → cùng chữ gọn; khác giá trị → khác', nk && nk.gon('{"b":1, "a":[2,{"d":1,"c":2}]}') === nk.gon({ a: [2, { c: 2, d: 1 }], b: 1 })
      && nk.gon('{"a":1}') !== nk.gon('{"a":2}') && nk.gon(null) === null && nk.gon(25000) === '25000');
    const kh = nk ? nk.khac({ x: { ten: 'X', cot: { a: '{"p":1,"q":2}', price: 5 } } }, { x: { ten: 'X', cot: { a: '{"q":2,"p":1}', price: 6 } } }, 'M') : [];
    k('T3d khac(): chỉ mục THẬT đổi (price 5 → 6), mục JSON đổi thứ tự không ra dòng', kh.length === 1 && kh[0].khoa === 'price' && kh[0].cu === '5' && kh[0].moi === '6' && kh[0].ten_muc === 'X · giá',
      js(kh));
    const kt = nk ? nk.khac({ g: { ten: 'G', cot: { vao_tk: 100000, khach_tra: 90000 } } }, { g: { ten: 'G', cot: { vao_tk: 115000, khach_tra: 100000 } } }, 'M') : [];
    k('T3e tiền nạp: vào tài khoản / khách trả → kiểu tien (màn định dạng 115.000)', kt.length === 2 && kt.every((x) => x.kieu === 'tien'), js(kt));
  });

  muc('[T4] bí mật (mật khẩu, PIN, khoá trạm in) — chỉ "đã đổi", KHÔNG giá trị / băm');
  await chay('T4', async () => {
    const truoc = await maxId();
    const MK_NV = 'MatKhauNvMoi#135';
    const a = await goi('PUT', `/users/${ID.nv2}/password`, { new_password: MK_NV });
    const b = await goi('PUT', '/auth/password', { current_password: MK_CHU, new_password: MK_CHU + 'x' });
    TK.chu = await ky(ID.chu);
    const c = await goi('POST', '/membership/pin-chu-quan', { mat_khau: MK_CHU + 'x', pin: '1357', pin_lai: '1357', pin_cu: PIN });
    const pinMoi = c.status === 200 ? '1357' : PIN;
    const d = await goi('POST', '/in/tram/khoa', { pin: pinMoi });
    const ds = await sauId(truoc);
    const chu = js(ds);
    const bimat = ds.filter((x) => ['password', 'pin_bam', 'ma_bam'].includes(x.khoa));
    k('T4a bốn cửa bí mật 200 và mỗi cửa MỘT dòng bí mật: password (nv2) · password (của mình) · pin_bam · ma_bam', [a, b, c, d].every((x) => x.status === 200)
      && js(bimat.map((x) => `${x.cua}:${x.khoa}`).sort()) === js(['mat_khau_cua_minh:password', 'nhan_vien:password', 'pin_chu_quan:pin_bam', 'tram_in:ma_bam'].sort()),
    `${moTa(a, b, c, d)} · ${js(bimat.map((x) => `${x.cua}:${x.khoa}`))}`);
    k('T4b dòng bí mật: cũ = NULL, mới = "đã đổi", kiểu bi_mat', bimat.length === 4 && bimat.every((x) => x.cu === null && x.moi === 'đã đổi' && x.kieu === 'bi_mat'), js(bimat));
    k('T4c KHÔNG dòng nào chứa mật khẩu / PIN / khoá trạm / chuỗi băm $2', ![MK_NV, MK_CHU, '1357', d.j.khoa || '§'].some((s) => chu.includes(s)) && !/\$2[aby]\$/.test(chu), chu.slice(0, 200));
    if (c.status === 200) await D.run('UPDATE pos_pin_chu_quan SET pin_bam = ? WHERE id = 1', [bcrypt.hashSync(PIN, 4)]);
    // T4d–e: cửa bí mật còn lại — tạo nhân viên (dòng "thêm mới" mang cả dòng: bỏ cột mật khẩu), thu hồi khoá trạm, tạo / thu hồi khoá sao lưu tự động
    const t2 = await maxId();
    const MK_MOI = 'NvMoiTao#2468';
    const e = await goi('POST', '/users', { username: 'nv3_nk1', password: MK_MOI, display_name: 'NV ba', role: 'staff' });
    const tao = (await sauId(t2)).filter((x) => x.cua === 'nhan_vien');
    const chuTao = js(tao);
    k('T4d tạo nhân viên → 201 + MỘT dòng "thêm mới" (_tao) mục = tên đăng nhập, vai staff, KHÔNG mật khẩu / chuỗi băm $2 / cột password', e.status === 201 && tao.length === 1
      && tao[0].khoa === '_tao' && tao[0].ten_muc === 'nv3_nk1' && tao[0].moi?.includes('vai trò: staff') && tao[0].moi?.includes('tên hiển thị: NV ba') && !/"role"|display_name/.test(tao[0].moi)
      && !chuTao.includes(MK_MOI) && !/\$2[aby]\$/.test(chuTao) && !/password|mật khẩu/.test(tao[0].moi || ''), `${moTa(e)} · ${chuTao.slice(0, 260)}`);
    // T4g: XOÁ nhân viên → MỘT dòng "xoá" (_xoa) mang cả dòng cũ ĐỜI THƯỜNG, bỏ cột mật khẩu (chuỗi băm $2 không bao giờ vào sổ)
    const t2b = await maxId();
    const nv3 = await D.queryOne("SELECT id FROM pos_users WHERE username = 'nv3_nk1'");
    const xoa = await goi('DELETE', `/users/${nv3?.id}`);
    const dsXoa = (await sauId(t2b)).filter((x) => x.cua === 'nhan_vien');
    const chuXoa = js(dsXoa);
    k('T4g xoá nhân viên → 200 + MỘT dòng "xoá" (_xoa): cũ = cả dòng đời thường (vai trò: staff), mới trống; KHÔNG chuỗi băm $2 / mật khẩu', xoa.status === 200
      && dsXoa.length === 1 && dsXoa[0].khoa === '_xoa' && dsXoa[0].ten_muc === 'nv3_nk1' && dsXoa[0].moi === null && /vai trò: staff/.test(dsXoa[0].cu || '')
      && !/\$2[aby]\$/.test(chuXoa) && !/password|mật khẩu/.test(chuXoa) && !chuXoa.includes(MK_MOI), `${moTa(xoa)} · ${chuXoa.slice(0, 260)}`);
    const t3 = await maxId();
    const f = await goi('POST', '/in/tram/khoa/thu-hoi', { pin: PIN });
    const g = await goi('POST', '/backup/khoa-tu-dong', { pin: PIN });
    const h = await goi('POST', '/backup/khoa-tu-dong/thu-hoi', { pin: PIN });
    const ds2 = await sauId(t3);
    const chu2 = js(ds2);
    k('T4e thu hồi khoá trạm → ma_bam "đã xoá" · tạo khoá sao lưu → khoa_sao_luu_pos "đã đổi" · thu hồi → "đã xoá"; cũ NULL, kiểu bi_mat; KHÔNG chứa mã khoá trả về',
      [f, g, h].every((x) => x.status === 200) && js(ds2.map((x) => `${x.cua}:${x.khoa}:${x.cu}:${x.moi}:${x.kieu}`)) === js(['tram_in:ma_bam:null:đã xoá:bi_mat',
        'khoa_sao_luu:khoa_sao_luu_pos:null:đã đổi:bi_mat', 'khoa_sao_luu:khoa_sao_luu_pos:null:đã xoá:bi_mat'])
      && !chu2.includes(g.j.khoa || '§') && !/\$2[aby]\$/.test(chu2), `${moTa(f, g, h)} · ${chu2.slice(0, 260)}`);
    k('T4h dòng khoá sao lưu mang MÀN CỦA CỬA "Sao lưu" (không phải màn suy theo tên khoá "Cài đặt chung")',
      ds2.filter((x) => x.cua === 'khoa_sao_luu').length === 2 && ds2.filter((x) => x.cua === 'khoa_sao_luu').every((x) => x.man === 'Sao lưu'), js(ds2.map((x) => `${x.cua}|${x.man}`)));
    const t4 = await maxId();
    const z = await goi('PUT', '/settings', { settings: { zalo_access_token: 'zalo_tok_bi_mat_9137', email_smtp_pass: 'smtp_mk_bi_mat_4471' } });
    const ds4 = await sauId(t4);
    k('T4f khoá bí mật có sẵn trong Cài đặt (zalo_access_token, email_smtp_pass) → mỗi khoá MỘT dòng "đã đổi" kiểu bi_mat, KHÔNG giá trị', z.status === 200
      && js(ds4.map((x) => `${x.khoa}:${x.cu}:${x.moi}:${x.kieu}`).sort()) === js(['email_smtp_pass:null:đã đổi:bi_mat', 'zalo_access_token:null:đã đổi:bi_mat'])
      && !/zalo_tok_bi_mat_9137|smtp_mk_bi_mat_4471/.test(js(await dong())), `${moTa(z)} · ${js(ds4)}`);
  });

  muc('[T5] CÙNG giao dịch — câu ghi nhật ký hỏng → cả lượt huỷ, giá KHÔNG đổi');
  await chay('T5', async () => {
    const n = await soDong();
    M.hong = /INSERT INTO pos_nhat_ky_cai_dat/;
    const r = await datGia(31000);
    M.hong = null;
    k('T5a lỗi ở câu ghi nhật ký → 5xx, giá vẫn 27.000, không dòng nào', r.status >= 500 && await giaMon() === 27000 && await soDong() === n, `${moTa(r)} · giá ${await giaMon()}`);
    M.hong = /^UPDATE pos_products SET price/;
    const r2 = await datGia(31000);
    M.hong = null;
    k('T5b lỗi ở câu ghi giá → 5xx, KHÔNG dòng nhật ký mồ côi', r2.status >= 500 && await soDong() === n && await giaMon() === 27000, `${moTa(r2)}`);
  });

  muc('[T6] giữ 12 tháng — ca ngay trên / ngay dưới mốc (một ngày)');
  await chay('T6', async () => {
    const now = getNow();
    const moc = async (lech) => (await D.queryOne(`SELECT strftime('%Y-%m-%dT%H:%M:%S', ?, '-12 months', ?) AS t`, [now, lech])).t;
    const chen = async (luc, ten) => D.run(`INSERT INTO pos_nhat_ky_cai_dat (luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi) VALUES (?, 'cu', 'owner', 'Cũ', 'cu', ?, 'x', 'x', '1', '2')`, [luc, ten]);
    await chen(await moc('-1 day'), 'qua_han');
    await chen(await moc('+1 day'), 'con_han');
    const n = await soDong();
    await datGia(28000);
    const con = (await dong("WHERE cua = 'cu'")).map((x) => x.doi_tuong);
    k('T6a ghi một dòng mới → dòng cũ hơn 12 tháng + 1 ngày bị xoá, dòng 12 tháng − 1 ngày còn', js(con) === js(['con_han']) && await soDong() === n, `${js(con)} · ${await soDong() - n}`);
    k('T6b GIU_THANG = 12 (hằng số có tên, không rải số)', nk && nk.GIU_THANG === 12);
    await datGia(27000);
  });

  muc('[T7] màn theo khoá Cài đặt — PUT /settings dùng chung nhiều màn');
  await chay('T7', async () => {
    const f = nk ? nk.manCuaKhoa : () => '';
    k('T7a flash_* → Giờ vàng · store_name → Thông tin quán · store_logo → In bill & tem · gio_hd_* → Giờ mở cửa · khoá lạ → Cài đặt chung',
      f('flash_percent') === 'Giờ vàng' && f('store_name') === 'Thông tin quán' && f('store_logo') === 'In bill & tem' && f('gio_hd_thu2') === 'Giờ mở cửa' && f('zz_la') === 'Cài đặt chung');
    const truoc = await maxId();
    const r = await goi('PUT', '/settings', { settings: { flash_percent: '40', store_name: 'Quán thử NK' } });
    const ds = await sauId(truoc);
    k('T7b PUT /settings 2 khoá đổi → 2 dòng, mỗi dòng đúng màn của khoá (Giờ vàng · Thông tin quán), cửa cai_dat, mục đời thường (% giảm Giờ vàng · tên quán)', r.status === 200
      && js(ds.map((x) => `${x.khoa}|${x.man}|${x.cua}|${x.cu}|${x.moi}|${x.ten_muc}`).sort()) === js(['flash_percent|Giờ vàng|cai_dat|50|40|% giảm Giờ vàng',
        `store_name|Thông tin quán|cai_dat|${ds.find((x) => x.khoa === 'store_name')?.cu}|Quán thử NK|tên quán`].sort()),
    `${moTa(r)} · ${js(ds.map((x) => `${x.khoa}|${x.man}`))}`);
  });

  muc('[T8] xem nhật ký — chủ quán; quản lý chỉ khi có quyền (mặc định TẮT); nhân viên không bao giờ; lọc màn / người / ngày');
  await chay('T8', async () => {
    const q0 = await goi('GET', '/nhat-ky-cai-dat', null, TK.ql);
    k('T8a quản lý mặc định (chưa bật xem_nhat_ky_cai_dat) → 403', q0.status === 403, moTa(q0));
    await D.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'xem_nhat_ky_cai_dat', 1)");
    const nv = await goi('GET', '/nhat-ky-cai-dat', null, TK.nv);
    k('T8b nhân viên → 403 KỂ CẢ khi bảng quyền bị sửa tay bật', nv.status === 403, moTa(nv));
    const truoc = await maxId();
    const bat = await goi('PUT', '/users/permissions/manager', { permissions: { xem_nhat_ky_cai_dat: true } });
    const dq = (await sauId(truoc)).find((x) => x.cua === 'quyen') || {};
    k('T8c chủ quán bật quyền cho quản lý → 200 + dòng "quyen": manager.xem_nhat_ky_cai_dat 0 → 1, màn "Ai được làm gì", mục "Quản lý · Xem nhật ký Cài đặt · cho phép"', bat.status === 200 && dq.doi_tuong === 'manager.xem_nhat_ky_cai_dat'
      && dq.khoa === 'allowed' && dq.cu === '0' && dq.moi === '1' && dq.man === 'Ai được làm gì' && dq.ten_muc === 'Quản lý · Xem nhật ký Cài đặt · cho phép', `${moTa(bat)} · ${js(dq)}`);
    const ql = await goi('GET', '/nhat-ky-cai-dat', null, TK.ql);
    const ch = await goi('GET', '/nhat-ky-cai-dat', null, TK.chu);
    const cg = (x) => (x.j.data || []).find((d) => d.id === dongGia?.id);
    k('T8d quản lý có quyền → 200 nhưng KHÔNG dòng nào khôi phục được; chủ quán → dòng giá khôi phục được', ql.status === 200 && ql.j.data.length > 0
      && ql.j.data.every((d) => d.khoi_phuc_duoc === false) && ch.status === 200 && cg(ch)?.khoi_phuc_duoc === true, `${moTa(ql, ch)} · ${js(cg(ch))}`);
    k('T8e mới trước (id giảm dần) + danh sách màn / người cho ô lọc', ch.j.data.every((d, i, a) => !i || a[i - 1].id > d.id) && ch.j.man.includes('Kho › Giá bán') && ch.j.ai.includes('chu_nk1'));
    const lm = await goi('GET', `/nhat-ky-cai-dat?man=${encodeURIComponent('Giờ vàng')}`, null, TK.chu);
    const la = await goi('GET', '/nhat-ky-cai-dat?ai=ql_nk1', null, TK.chu);
    k('T8f lọc màn "Giờ vàng" → chỉ dòng Giờ vàng (≥ 1) · lọc người ql_nk1 (chưa đổi gì) → 0 dòng', lm.j.data?.length >= 1 && lm.j.data.every((d) => d.man === 'Giờ vàng') && la.j.data?.length === 0,
      `${lm.j.data?.length} · ${la.j.data?.length}`);
    for (const [luc, ten] of [['2026-03-09T23:59:59', 'truoc'], ['2026-03-10T00:00:00', 'dau'], ['2026-03-10T23:59:59', 'cuoi'], ['2026-03-11T00:00:00', 'sau']]) {
      await D.run(`INSERT INTO pos_nhat_ky_cai_dat (luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi) VALUES (?, 'ngay', 'owner', 'Ngày', 'ngay', ?, 'x', 'x', '1', '2')`, [luc, ten]);
    }
    const ln = await goi('GET', '/nhat-ky-cai-dat?ai=ngay&tu=2026-03-10&den=2026-03-10', null, TK.chu);
    k('T8g lọc ngày 10/03 → đúng 2 dòng 00:00:00 và 23:59:59 (ngay trước / ngay sau mốc không lọt)', js((ln.j.data || []).map((d) => d.doi_tuong).sort()) === js(['cuoi', 'dau']), js(ln.j.data?.map((d) => d.doi_tuong)));
    await D.run("DELETE FROM pos_nhat_ky_cai_dat WHERE cua IN ('ngay')");
    const tat = (await goi('GET', '/nhat-ky-cai-dat', null, TK.chu)).j.data || [];
    const moc = tat[1]?.id;
    const tr = await goi('GET', `/nhat-ky-cai-dat?truoc_id=${moc}`, null, TK.chu);
    k('T8i "Xem thêm": truoc_id=<id dòng thứ 2> → chỉ dòng id NHỎ HƠN (không lặp dòng mốc), mới trước', moc > 0 && tr.j.data?.length > 0
      && tr.j.data.every((d) => d.id < moc) && tr.j.data[0].id === tat[2]?.id, `${moc} · ${js(tr.j.data?.slice(0, 2).map((d) => d.id))}`);
    const kp = await goi('GET', `/nhat-ky-cai-dat/${dongGia?.id}/khoi-phuc`, null, TK.ql);
    k('T8h quản lý (có quyền xem) xin yêu cầu khôi phục → 403 CHI_CHU_QUAN', kp.status === 403 && kp.j.code === 'CHI_CHU_QUAN', moTa(kp));
  });

  muc('[T9] N3 + N5 — khôi phục giá 27.000 → 25.000: chủ quán + PIN, qua CHÍNH cửa cũ, thêm một dòng');
  const khoiPhuc = async (id, pin, tk = TK.chu, sua = (b) => b) => {
    const y = await goi('GET', `/nhat-ky-cai-dat/${id}/khoi-phuc`);
    if (y.status !== 200) return { y, r: y };
    return { y, r: await goi(y.j.method, y.j.url, sua({ ...y.j.body, pin, khoi_phuc_tu: id }), tk) };
  };
  await chay('T9', async () => {
    const id = dongGia?.id;
    const y = await goi('GET', `/nhat-ky-cai-dat/${id}/khoi-phuc`);
    k('T9a máy chủ dựng yêu cầu của CHÍNH cửa cũ: PUT /products/batch/prices, món đó, price 25000', y.status === 200 && y.j.method === 'PUT' && y.j.url === '/products/batch/prices'
      && y.j.body?.products?.[0]?.sx_product_id === mon.sx_product_id && y.j.body.products[0].price === 25000, js(y.j));
    const n = await soDong();
    const k1 = await khoiPhuc(id, undefined), k2 = await khoiPhuc(id, '0000');
    await D.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'sua_mon_gia', 1)");   // qua được cổng cửa → chỉ choKhoiPhuc chặn (K3: một phép)
    const k3 = await khoiPhuc(id, PIN, TK.ql);
    k('T9b không PIN → từ chối · PIN sai → PIN_CHU_QUAN_SAI · quản lý → 403 CHI_CHU_QUAN; giá vẫn 27.000, không dòng', k1.r.status >= 400 && k2.r.j.code === 'PIN_CHU_QUAN_SAI'
      && k3.r.status === 403 && k3.r.j.code === 'CHI_CHU_QUAN' && await giaMon() === 27000 && await soDong() === n, `${moTa(k1.r, k2.r, k3.r)} · ${await giaMon()}`);
    await D.run('UPDATE pos_pin_chu_quan SET sai = 0, khoa_den = NULL WHERE id = 1');
    const ok = await khoiPhuc(id, PIN);
    const moi = (await sauId(id)).filter((d) => d.khoi_phuc_tu !== null);
    k('T9c chủ quán + PIN → 200, giá về 25.000 (tính tay), MỘT dòng mới khoi_phuc_tu = dòng gốc, 27000 → 25000', ok.r.status === 200 && await giaMon() === 25000 && moi.length === 1
      && moi[0].khoi_phuc_tu === id && moi[0].cu === '27000' && moi[0].moi === '25000' && moi[0].cua === 'gia_loat', `${moTa(ok.r)} · ${js(moi)}`);
    const lai = await khoiPhuc(id, PIN);
    k('T9d khôi phục LẦN HAI cùng dòng (giá đã là 25.000, khác "mới" 27.000) → 409 DA_DOI_SAU, không dòng', lai.r.status === 409 && lai.r.j.code === 'DA_DOI_SAU' && await soDong() === n + 1,
      moTa(lai.r));
  });

  muc('[T10] hai người cùng bấm Khôi phục — chỉ MỘT lần được ghi');
  await chay('T10', async () => {
    const truoc = await maxId();
    await datGia(27000);
    const id = (await sauId(truoc))[0]?.id;
    const y = await goi('GET', `/nhat-ky-cai-dat/${id}/khoi-phuc`);
    const gui = () => goi(y.j.method, y.j.url, { ...y.j.body, pin: PIN, khoi_phuc_tu: id });
    const kq = await Promise.all([gui(), gui()]);
    const kp = (await sauId(id)).filter((d) => d.khoi_phuc_tu === id);
    k('T10a hai yêu cầu song song → đúng MỘT 200, cái kia 409 DA_DOI_SAU; MỘT dòng khôi phục; giá 25.000', kq.filter((x) => x.status === 200).length === 1
      && kq.filter((x) => x.status === 409 && x.j.code === 'DA_DOI_SAU').length === 1 && kp.length === 1
      && await giaMon() === 25000, `${moTa(...kq)} · ${kp.length} dòng`);
  });

  muc('[T11] khôi phục sai chỗ / sai giá trị / dòng bí mật → từ chối; cửa không có Khôi phục bỏ qua trường');
  await chay('T11', async () => {
    const n = await soDong();
    const gia = (await dong("WHERE cua = 'gia_loat' AND khoi_phuc_tu IS NULL"))[0];
    const mk = (await dong("WHERE khoa = 'password'"))[0];
    const a = await goi('PUT', '/settings', { settings: { flash_percent: '40' }, pin: PIN, khoi_phuc_tu: gia.id });
    const b = await goi('PUT', '/users/permissions/manager', { permissions: { view_reports: true }, pin: PIN, khoi_phuc_tu: mk.id });
    const c = await goi('GET', `/nhat-ky-cai-dat/${mk.id}/khoi-phuc`);
    k('T11a dòng của cửa khác gửi vào PUT /settings · dòng mật khẩu gửi vào cửa quyền → 400 KHONG_KHOI_PHUC_DUOC; xin yêu cầu cho dòng mật khẩu → 400',
      a.status === 400 && a.j.code === 'KHONG_KHOI_PHUC_DUOC' && b.status === 400 && b.j.code === 'KHONG_KHOI_PHUC_DUOC' && c.status === 400 && await soDong() === n, moTa(a, b, c));
    await datGia(27000);
    const id = (await dong("WHERE cua = 'gia_loat'")).pop()?.id;
    const n2 = await soDong();
    const sai = await khoiPhuc(id, PIN, TK.chu, (b2) => ({ ...b2, products: [{ ...b2.products[0], price: 30000 }] }));
    k('T11b khôi phục gửi GIÁ KHÁC giá cũ (30.000) → 400 KHOI_PHUC_SAI, giá vẫn 27.000, không dòng', sai.r.status === 400 && sai.r.j.code === 'KHOI_PHUC_SAI' && await giaMon() === 27000
      && await soDong() === n2, `${moTa(sai.r)} · ${await giaMon()}`);
    const p = await goi('PUT', '/products/price', { sx_product_type: mon.sx_product_type, sx_product_id: mon.sx_product_id, price: 26000, khoi_phuc_tu: id });
    const dp = (await sauId(id)).filter((d) => d.cua === 'gia_mon');
    k('T11c cửa KHÔNG có Khôi phục (PUT /products/price) nhận khoi_phuc_tu → lưu như thường, dòng KHÔNG ghi là khôi phục', p.status === 200 && await giaMon() === 26000
      && dp.length === 1 && dp[0].khoi_phuc_tu === null, `${moTa(p)} · ${js(dp)}`);
    // T11d: dòng của ĐÚNG cửa K (cai_dat, khoá flash_ khôi phục được) — mỗi dòng vi phạm MỘT vế: cũ trống · kiểu bí mật · kiểu ảnh
    const dangFlash = String((await D.queryOne("SELECT value FROM pos_settings WHERE key = 'flash_percent'")).value);
    const chen = async (cu, kieu) => Number((await D.run(`INSERT INTO pos_nhat_ky_cai_dat (luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi, kieu)
      VALUES (?, 'ql_nk1', 'manager', 'Giờ vàng', 'cai_dat', 'flash_percent', 'flash_percent', 'flash_percent', ?, ?, ?)`, [getNow(), cu, dangFlash, kieu])).lastInsertRowid);
    const tu = [await chen(null, null), await chen('30', 'bi_mat'), await chen('30', 'anh')];
    const xin = await Promise.all(tu.map((id) => goi('GET', `/nhat-ky-cai-dat/${id}/khoi-phuc`)));
    const gui = await Promise.all(tu.map((id) => goi('PUT', '/settings', { settings: { flash_percent: '30' }, pin: PIN, khoi_phuc_tu: id })));
    k('T11d cửa cai_dat: dòng cũ trống · dòng kiểu bi_mat · dòng kiểu anh → xin yêu cầu 400 và gửi thẳng vào cửa 400 KHONG_KHOI_PHUC_DUOC; Giờ vàng không đổi',
      xin.every((x) => x.status === 400) && gui.every((x) => x.status === 400 && x.j.code === 'KHONG_KHOI_PHUC_DUOC')
      && String((await D.queryOne("SELECT value FROM pos_settings WHERE key = 'flash_percent'")).value) === dangFlash, `${moTa(...xin)} | ${moTa(...gui)}`);
    await D.run('DELETE FROM pos_nhat_ky_cai_dat WHERE id IN (?, ?, ?)', tu);
    // T11e–f: thân khôi phục bị sửa — mỗi ca vi phạm MỘT vế của "sau khi ghi CHỈ đúng mục đó đổi và bằng cũ"
    const t0 = await maxId();
    await datGia(27000);   // 26.000 → 27.000 (T11c để 26.000)
    const id2 = (await sauId(t0)).find((d) => d.cua === 'gia_loat')?.id;
    const g2 = await giaCua(mon2);
    const n3 = await soDong();
    const them = await khoiPhuc(id2, PIN, TK.chu, (b2) => ({ ...b2, products: [b2.products[0], { ...mon2, id: undefined, price: g2 + 1000 }] }));
    k('T11e thân khôi phục đổi ĐÚNG mục + THÊM giá món khác → 400 KHOI_PHUC_SAI, cả lượt huỷ: hai giá như cũ (27.000 · món kia), không dòng',
      them.r.status === 400 && them.r.j.code === 'KHOI_PHUC_SAI' && await giaMon() === 27000 && await giaCua(mon2) === g2 && await soDong() === n3, `${moTa(them.r)} · ${await giaMon()} · ${await giaCua(mon2)}`);
    const khac = await khoiPhuc(id2, PIN, TK.chu, (b2) => ({ ...b2, products: [{ ...mon2, id: undefined, price: 26000 }] }));
    k('T11f thân khôi phục đổi món KHÁC về đúng giá cũ 26.000 (mục khác, giá trị trùng) → 400 KHOI_PHUC_SAI, không đổi, không dòng',
      g2 !== 26000 && khac.r.status === 400 && khac.r.j.code === 'KHOI_PHUC_SAI' && await giaCua(mon2) === g2 && await giaMon() === 27000 && await soDong() === n3, `${moTa(khac.r)} · ${await giaCua(mon2)}`);
    // T11g: mục NGOÀI danh sách khôi phục của đúng cửa K (Q3: Giờ vàng chỉ flash_* · giá loạt chỉ price · món chỉ giá / giá bán riêng · hạng: không is_active)
    const dangGio = (await D.queryOne("SELECT value FROM pos_settings WHERE key = 'gio_hd_thu2'"))?.value ?? null;
    const chen2 = async (cua, dt, khoa, cu, moi) => Number((await D.run(`INSERT INTO pos_nhat_ky_cai_dat (luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi)
      VALUES (?, 'ql_nk1', 'manager', 'M', ?, ?, ?, ?, ?, ?)`, [getNow(), cua, dt, khoa, khoa, cu, moi])).lastInsertRowid);
    const tier = await D.queryOne('SELECT id FROM pos_membership_tiers WHERE is_active = 1 ORDER BY id LIMIT 1');
    const ngoai = [
      [await chen2('cai_dat', 'gio_hd_thu2', 'gio_hd_thu2', '06:00', dangGio), 'PUT', '/settings', { settings: { gio_hd_thu2: '06:00' } }],
      [await chen2('gia_loat', `mon:${mon.id}`, 'is_special_group', '1', String(mon.is_special_group ?? 0)), 'PUT', '/products/batch/prices',
        { products: [{ ...mon, id: undefined, name: undefined, price: 27000, is_special_group: 1 }] }],
      [await chen2('mon', `mon:${mon.id}`, 'name', 'Tên cũ NK', mon.name), 'PUT', `/kho/mon/${mon.id}`, { name: 'Tên cũ NK' }],
      [await chen2('tiers', `tier:${tier?.id}`, 'is_active', '0', '1'), 'PUT', '/tiers', { tiers: [] }],
      [await chen2('tiers', 'tier_round_to', 'tier_round_to', '1000', '500'), 'PUT', '/tiers', { tiers: [] }],
    ];
    const n4 = await soDong();
    const xin2 = await Promise.all(ngoai.map(([id]) => goi('GET', `/nhat-ky-cai-dat/${id}/khoi-phuc`)));
    const gui2 = [];
    for (const [id, m, u, b] of ngoai) gui2.push(await goi(m, u, { ...b, pin: PIN, khoi_phuc_tu: id }));
    k('T11g mục ngoài danh sách khôi phục: Giờ mở cửa (gio_hd_*) · nhóm đặc biệt (giá loạt) · tên món · hạng is_active · làm tròn hạng (tier_round_to) → xin 400 và gửi vào cửa 400 KHONG_KHOI_PHUC_DUOC, không đổi',
      xin2.every((x) => x.status === 400) && gui2.every((x) => x.status === 400 && x.j.code === 'KHONG_KHOI_PHUC_DUOC') && await soDong() === n4
      && ((await D.queryOne("SELECT value FROM pos_settings WHERE key = 'gio_hd_thu2'"))?.value ?? null) === dangGio
      && (await D.queryOne('SELECT name FROM pos_products WHERE id = ?', [mon.id])).name === mon.name, `${moTa(...xin2)} | ${moTa(...gui2)}`);
    await D.run(`DELETE FROM pos_nhat_ky_cai_dat WHERE id IN (${ngoai.map(() => '?').join(', ')})`, ngoai.map(([id]) => id));
    // T11h: giá trị cũ trả về đúng KIỂU của cửa — tên gói "2024" vẫn là chữ (cửa đòi tên là chuỗi), tiền là số
    const yc = nk ? await Promise.all([{ khoa: 'ten', cu: '2024' }, { khoa: 'vao_tk', cu: '115000' }].map((x) => nk.yeuCauKhoiPhuc({ cua: 'goi_nap', doi_tuong: '1', ...x }, D))) : [];
    const ycHang = nk ? await nk.yeuCauKhoiPhuc({ cua: 'tiers', doi_tuong: String(tier?.id), khoa: 'quyen_loi', cu: '2024' }, D) : null;
    k('T11h yêu cầu khôi phục gói nạp: tên "2024" → chữ "2024" · vào tài khoản "115000" → số 115000 · quyền lợi hạng "2024" → chữ "2024"', yc[0]?.body?.ten === '2024'
      && yc[1]?.body?.vao_tk === 115000 && ycHang?.body?.tiers?.[0]?.quyen_loi === '2024', `${js(yc)} · ${js(ycHang)}`);
  });

  muc('[T12] 8 cửa Khôi phục — yêu cầu máy chủ dựng đi qua CHÍNH cửa đó, giá trị về đúng "cũ", thêm một dòng');
  await chay('T12', async () => {
    const luc = getNow();
    await D.run("INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at) VALUES ('Nạp 100k', 100000, 110000, 1, 0, ?, ?)", [luc, luc]);
    await D.run("INSERT INTO pos_gift_card_menh_gia (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at) VALUES ('Thẻ 200k', 200000, 220000, 1, 0, ?, ?)", [luc, luc]);
    await D.run("INSERT INTO pos_mau_voucher (ten, kieu, gia_tri, tran, don_toi_thieu, ap_dung, han_ngay, chinh_chu, bat, tao_luc) VALUES ('Giảm 10k', 'tien', 10000, 0, 50000, 'tat_ca', 30, 0, 1, ?)", [luc]);
    await D.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'view_reports', 1)");
    await D.run('UPDATE pos_products SET gia_ban_rieng = 2000 WHERE id = ?', [mon.id]);   // có giá trị đang dùng (dòng "cũ = trống" không khôi phục được — T11)
    const lay = async (sql) => String((await D.queryOne(sql))?.v);
    // [cửa, đối tượng, khoá, cũ (khôi phục về), câu đọc giá trị thật]
    const CA = [
      ['cai_dat', 'flash_percent', 'flash_percent', '35', "SELECT value AS v FROM pos_settings WHERE key = 'flash_percent'"],
      ['tiers', '1', 'discount_percent', '7', 'SELECT discount_percent AS v FROM pos_membership_tiers WHERE id = 1'],
      ['goi_nap', '1', 'vao_tk', '105000', 'SELECT vao_tk AS v FROM pos_goi_nap WHERE id = 1'],
      ['menh_gia', '1', 'vao_tk', '210000', 'SELECT vao_tk AS v FROM pos_gift_card_menh_gia WHERE id = 1'],
      ['mau_voucher', '1', 'don_toi_thieu', '40000', 'SELECT don_toi_thieu AS v FROM pos_mau_voucher WHERE id = 1'],
      ['quyen', 'manager.view_reports', 'allowed', '0', "SELECT allowed AS v FROM pos_permissions WHERE role = 'manager' AND permission = 'view_reports'"],
      ['gia_loat', `mon:${mon.id}`, 'price', '24000', `SELECT price AS v FROM pos_products WHERE id = ${mon.id}`],
      ['mon', `mon:${mon.id}`, 'gia_ban_rieng', '3000', `SELECT gia_ban_rieng AS v FROM pos_products WHERE id = ${mon.id}`],
    ];
    const ket = [];
    for (const [cua, dt, khoa, cu, sql] of CA) {
      const dang = await lay(sql);
      const id = Number((await D.run(`INSERT INTO pos_nhat_ky_cai_dat (luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi, kieu) VALUES (?, 'ql_nk1', 'manager', 'Thử', ?, ?, ?, ?, ?, ?, NULL)`,
        [getNow(), cua, dt, khoa, khoa, cu, dang])).lastInsertRowid);
      const r = await khoiPhuc(id, PIN);
      const them = (await sauId(id)).filter((d) => d.khoi_phuc_tu === id);
      ket.push(`${cua}: ${moTa(r.r)} ${dang}→${await lay(sql)} ${them.length}d`);
      k(`T12 ${cua}: ${r.y.j?.method} ${r.y.j?.url} → 200, ${khoa} ${dang} → ${cu}, MỘT dòng khoi_phuc_tu (cùng cửa ${cua})`, r.r.status === 200 && await lay(sql) === cu && them.length === 1
        && them[0].cua === cua && them[0].moi === cu, ket[ket.length - 1]);
    }
  });

  muc('[T13] luồng hợp lệ KHÔNG bị chặn (K5) — màn cũ gửi như trước, không khoi_phuc_tu');
  await chay('T13', async () => {
    const a = await goi('PUT', '/settings', { settings: { flash_percent: '45' } });
    const b = await goi('PUT', '/users/permissions/manager', { permissions: { view_reports: true } });
    const c = await goi('PUT', `/kho/mon/${mon.id}`, { price: 25000 });
    const d = await goi('PUT', '/goi-nap/1', { vao_tk: 115000, pin: PIN });
    k('T13a PUT /settings · quyền · /kho/mon/:id · /goi-nap/:id (có PIN như màn) KHÔNG có khoi_phuc_tu → 200 như trước (không đòi PIN mới)', [a, b, c, d].every((x) => x.status === 200), moTa(a, b, c, d));
    await D.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
    const n = await soDong();
    const ql = await goi('PUT', '/settings', { settings: { flash_percent: '46' } }, TK.ql);
    const dq = (await dong()).pop() || {};
    k('T13b quản lý có manage_settings lưu Giờ vàng như trước (không đòi chủ quán / PIN) → 200 + MỘT dòng ai ql_nk1 vai manager', ql.status === 200 && await soDong() === n + 1
      && dq.ai === 'ql_nk1' && dq.vai_tro === 'manager' && dq.cu === '45' && dq.moi === '46', `${moTa(ql)} · ${js(dq)}`);
    // T13c: lưu món với "bán theo" đơn vị MỚI → món đổi unit + danh sách đơn vị quán thêm (pos_settings kho_don_vi_ban) cùng ghi — cả hai có dòng
    const t = await maxId();
    const dv = await goi('PUT', `/kho/mon/${mon.id}`, { unit: 'hũ nk' });
    const ds = await sauId(t);
    k('T13c lưu món bán theo "hũ nk" (đơn vị mới) → 200 + dòng "bán theo" của món + dòng danh sách đơn vị quán thêm (kho_don_vi_ban), MÀN CỦA CỬA Kho › Món & công thức',
      dv.status === 200 && ds.some((x) => x.doi_tuong === `mon:${mon.id}` && x.khoa === 'unit' && x.moi === 'hũ nk')
      && ds.some((x) => x.doi_tuong === 'kho_don_vi_ban' && x.man === 'Kho › Món & công thức' && String(x.moi).includes('hũ nk')), `${moTa(dv)} · ${js(ds.map((x) => `${x.doi_tuong}|${x.khoa}|${x.man}|${x.moi}`))}`);
    // T13d: sắp lại thứ tự món một nhóm → mỗi món đổi chỗ có dòng sort_order (bộ chụp chỉ đọc món của nhóm đó — vòng sửa 1)
    const nhom = (await D.queryOne('SELECT category FROM pos_products WHERE id = ?', [mon.id])).category;
    const trongNhom = (await D.query('SELECT id FROM pos_products WHERE category = ? AND COALESCE(da_xoa, 0) = 0 ORDER BY sort_order, id', [nhom])).map((r) => Number(r.id));
    const t5 = await maxId();
    const tt = await goi('PUT', `/products/nhom/${encodeURIComponent(nhom)}/thu-tu-mon`, { id: [...trongNhom].reverse() });
    const ds5 = await sauId(t5);
    k('T13d sắp ngược thứ tự món một nhóm (≥ 2 món) → 200 + có dòng sort_order, mọi dòng là món của nhóm đó, cửa thu_tu_mon', trongNhom.length >= 2 && tt.status === 200
      && ds5.length >= 1 && ds5.every((x) => x.cua === 'thu_tu_mon' && x.khoa === 'sort_order' && trongNhom.includes(Number(String(x.doi_tuong).split(':')[1]))),
    `${moTa(tt)} · ${trongNhom.length} món · ${js(ds5.map((x) => `${x.doi_tuong}|${x.khoa}`))}`);
  });

  muc('[T14] màn quầy — chữ một dòng "Ai · lúc · Màn › Mục: cũ → mới" (hàm thuần dong.js)');
  await chay('T14', async () => {
    const f = path.join(SRC, 'pages', 'NhatKyCaiDat', 'dong.js');
    const m = fs.existsSync(f) ? await import(pathToFileURL(f).href) : {};
    const s = m.chuDong ? m.chuDong({ ai: 'chu_nk1', luc: '2026-12-10T16:05:09', man: 'Kho › Giá bán', ten_muc: 'Hồng Tân Sinh · giá', khoa: 'price', cu: '25000', moi: '27000', kieu: 'tien' }) : '';
    k('T14a "chu_nk1 · 10/12 16:05 · Kho › Giá bán › Hồng Tân Sinh · giá: 25.000 → 27.000"', s === 'chu_nk1 · 10/12 16:05 · Kho › Giá bán › Hồng Tân Sinh · giá: 25.000 → 27.000', s);
    const b = m.chuDong ? m.chuDong({ ai: 'chu_nk1', luc: '2026-12-10T16:05:09', man: 'Tài khoản', ten_muc: 'nv · mật khẩu', khoa: 'password', cu: null, moi: 'đã đổi', kieu: 'bi_mat', khoi_phuc_tu: null }) : '';
    k('T14b dòng bí mật: "(trống) → đã đổi"', b.endsWith('nv · mật khẩu: (trống) → đã đổi'), b);
    const app = fs.existsSync(path.join(SRC, 'App.jsx')) ? fs.readFileSync(path.join(SRC, 'App.jsx'), 'utf8') : '';
    k('T14c route /nhat-ky-cai-dat gác đúng quyền máy chủ (CanQuyen xem_nhat_ky_cai_dat)', /path="nhat-ky-cai-dat" element=\{<CanQuyen quyen="xem_nhat_ky_cai_dat">/.test(app));
  });

  muc('[T15] tên đời thường PHỦ MỌI CỘT bộ chụp đọc (theo đối tượng: dò mọi chupDong + danh sách cột viết thành hằng + mọi dòng sinh ra trong bài)');
  await chay('T15', async () => {
    const ten = nk?.TEN_COT || {};
    const tep = [];
    const di = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== 'node_modules') di(p); } else if (p.endsWith('.js')) tep.push(p); } };
    di(MAY_CHU);
    const cot = new Set();
    for (const p of tep) for (const c of cotChup(fs.readFileSync(p, 'utf8'))) cot.add(c);
    // cột viết thành hằng rồi nối vào câu (${…}) + pos_nhom_mon (SELECT *)
    for (const [f, re] of [['routes/chuong-trinh.js', /const CAC_COT = \[([^\]]*)\]/], ['routes/rewards.js', /const COT_MAU = \[([^\]]*)\]/],
      ['utils/thongTinMon.js', /const COT_THONG_TIN = \[([^\]]*)\]/], ['ho/duLieu.js', /const TRUONG_HO = \[([^\]]*)\]/], ['kho/duong.js', /for \(const \[duong, bang, cot\] of (\[[\s\S]*?\]\]\]\))/]]) {
      const m = doc(...f.split('/')).match(re);
      if (!m) { cot.add(`<không thấy ${f}>`); continue; }
      for (const q of m[1].matchAll(/'(\w+)'/g)) if (!/^(nhom|nha-cung-cap|kho_nhom_nguyen_lieu|kho_nha_cung_cap)$/.test(q[1])) cot.add(q[1]);
    }
    for (const r of await D.query("SELECT name FROM pragma_table_info('pos_nhom_mon')")) cot.add(r.name);
    for (const d of await dong()) if (!['cai_dat', 'ngay', 'cu'].includes(d.cua) && !String(d.khoa).startsWith('_')) cot.add(d.khoa);   // 'ngay' / 'cu': dòng giả của T6 / T8g
    const thieuTen = [...cot].filter((c) => !ten[c]).sort();
    k('T15a mọi cột bộ chụp đọc (≥ 100 cột, có price · cach_co · display_name · tong_luot) đều có tên đời thường trong TEN_COT — cột mới thiếu tên → đỏ',
      cot.size >= 100 && ['price', 'cach_co', 'display_name', 'tong_luot', 'mien_so_mon', 'nhu_cau', 'hien_app', 'sdt'].every((c) => cot.has(c)) && thieuTen.length === 0,
      `${cot.size} cột · thiếu: ${thieuTen.join(', ')}`);
    const mau = cotChup("x = nk.chupDong(tx, `SELECT 'a:' || t.id AS _id, t.ten AS _ten, t.gia, COALESCE(x, 0) AS so_ma, (SELECT 1 FROM b) AS con, ${c.join(', ')} FROM t\n"
      + "  UNION ALL SELECT 'b:' || id, ten, han FROM u`, [1]); // nk.chupDong(tx, 'SELECT chu_thich FROM v')");
    k('T15b tự kiểm phép dò cột: t.gia · AS so_ma · (SELECT … FROM) AS con · nhánh UNION ALL; bỏ _id/_ten, ${…}, chú thích', js(mau) === js(['gia', 'so_ma', 'con', 'han']), js(mau));
  });

  muc('[T16] màn của cửa · bước 082 trên kho cũ · khôi phục sao lưu thật (vòng sửa 4)');
  await chay('T16', async () => {
    // T16a: cửa % hao hụt chụp khoá pos_settings → dòng mang màn CỦA CỬA, không màn suy theo tên khoá (Kho › Thiết lập)
    const t = await maxId();
    const hh = await goi('PUT', '/kho/hao-hut', { mac_dinh: 7 });
    const ds = await sauId(t);
    k('T16a % hao hụt mặc định → 200 + dòng kho_hao_hut_mac_dinh màn "Kho › % hao hụt" (màn của cửa)', hh.status === 200
      && ds.length >= 1 && ds.some((x) => x.khoa === 'kho_hao_hut_mac_dinh') && ds.every((x) => x.man === 'Kho › % hao hụt'), `${moTa(hh)} · ${js(ds.map((x) => `${x.khoa}|${x.man}`))}`);
    // T16b: bước 082 qua bộ chạy thật (chay.js) trên KHO CŨ (chưa có bảng, sổ nâng cấp tới 081) → tạo bảng; chạy LẦN HAI không đổi gì, dữ liệu giữ nguyên
    const { createClient } = require(path.join(GOC, 'node_modules', '@libsql', 'client'));
    const cu = createClient({ url: 'file:' + path.join(THU_MUC, 'kho_cu.db') });
    const q = async (sql, p = []) => (await cu.execute({ sql, args: p })).rows;
    const bt = async () => { const t2 = await cu.transaction('write'); return { run: (sql, p = []) => t2.execute({ sql, args: p }), commit: () => t2.commit(), rollback: () => t2.rollback() }; };
    await q('CREATE TABLE pos_nang_cap (so INTEGER PRIMARY KEY, ten TEXT NOT NULL, luc TEXT NOT NULL)');
    await q("INSERT INTO pos_nang_cap (so, ten, luc) VALUES (81, '081_cu', '2026-12-01T08:00:00')");
    const thuMucBuoc = path.join(THU_MUC, 'buoc076'); fs.mkdirSync(thuMucBuoc, { recursive: true });
    const tep = path.join(MAY_CHU, 'nang_cap', '082_nhat_ky_cai_dat.js');
    if (fs.existsSync(tep)) fs.copyFileSync(tep, path.join(thuMucBuoc, '082_nhat_ky_cai_dat.js'));
    const chayBuoc = () => require(path.join(MAY_CHU, 'nang_cap', 'chay.js')).chayNangCap({ beginTransaction: bt, query: q }, thuMucBuoc).catch((e) => ({ hong: e.message }));
    imLang(); const l1 = await chayBuoc(); noiLai();
    const coBangCu = (await q("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'pos_nhat_ky_cai_dat'")).length === 1;
    if (coBangCu) await q("INSERT INTO pos_nhat_ky_cai_dat (luc, man, cua, doi_tuong, khoa) VALUES ('2026-12-10T10:00:00', 'Giờ vàng', 'cai_dat', 'flash_percent', 'flash_percent')");
    imLang(); const l2 = await chayBuoc(); noiLai();
    const so = (await q('SELECT so FROM pos_nang_cap ORDER BY so')).map((r) => Number(r.so));
    const giu = coBangCu ? Number((await q('SELECT COUNT(*) AS n FROM pos_nhat_ky_cai_dat'))[0].n) : -1;
    k('T16b bước 082 trên kho cũ: lần một tạo bảng + ghi sổ số 82 · lần hai không hỏng, không đổi gì (dòng đã có còn nguyên)', !l1.hong && !l2.hong && coBangCu
      && js(so) === js([81, 82]) && giu === 1, `${js(l1)} · ${js(l2)} · ${js(so)} · ${giu}`);
    cu.close();
    // T16c–d: khôi phục sao lưu qua cửa thật (POST /backup/restore) → MỘT dòng "Sao lưu"; tệp không trang nào được chép → không dòng
    const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
    const tep2 = (coTrang) => { const wb = XLSX.utils.book_new();
      if (coTrang) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ id: 990101, phone: '0938000101', name: 'ĐK NK1', status: 'pending', created_at: '2026-12-01T08:00:00' }]), 'Đăng ký mới');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ backup_date: '2026-12-01T08:00:00', system: 'POS Tứ Quý Đường' }]), '_Metadata');
      return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }); };
    const khoiPhucTep = async (buf) => { const f = new FormData(); f.append('file', new Blob([buf]), 'sl.xlsx'); imLang();
      try { const r = await fetch(goc + '/backup/restore', { method: 'POST', headers: { Authorization: 'Bearer ' + TK.chu }, body: f }); return { status: r.status, j: await r.json().catch(() => ({})) }; } finally { noiLai(); } };
    const n0 = await soDong();
    const t3 = await maxId();
    const r1 = await khoiPhucTep(tep2(true));
    const ds3 = await sauId(t3);
    k('T16c khôi phục sao lưu (trang Đăng ký mới) → 200 + MỘT dòng cửa khoi_phuc_sao_luu màn "Sao lưu", người chu_nk1; sổ cũ còn nguyên (không nằm trong tệp)', r1.status === 200
      && ds3.length === 1 && ds3[0].cua === 'khoi_phuc_sao_luu' && ds3[0].man === 'Sao lưu' && ds3[0].ai === 'chu_nk1' && ds3[0].moi === 'đã thay toàn bộ bằng tệp sao lưu'
      && await soDong() === n0 + 1, `${moTa(r1)} · ${js(ds3)}`);
    const r2 = await khoiPhucTep(tep2(false));
    k('T16d tệp không có trang nào được chép → 200, KHÔNG dòng nhật ký', r2.status === 200 && await soDong() === n0 + 1, `${moTa(r2)} · ${await soDong()} / ${n0 + 1}`);
  });

  muc('[T17] cửa Cài đặt mới của main (ghép 11.12) — Chữ gửi khách (PUT /settings/chu-khach)');
  await chay('T17', async () => {
    const t = await maxId();
    const r1 = await goi('PUT', '/settings/chu-khach', { chu: { khach_le: 'Khách quen NK' } });
    const d1 = await sauId(t);
    k('T17a đổi chữ "Tên dòng khách khi khách lẻ" → 200 + MỘT dòng cửa chu_khach màn "Chữ gửi khách": cũ = chữ mặc định đang dùng "Khách lẻ" → "Khách quen NK"',
      r1.status === 200 && d1.length === 1 && d1[0].cua === 'chu_khach' && d1[0].man === 'Chữ gửi khách' && d1[0].doi_tuong === 'chu_khach_khach_le'
      && d1[0].ten_muc === 'Hoá đơn · Tên dòng khách khi khách lẻ · chữ' && d1[0].cu === 'Khách lẻ' && d1[0].moi === 'Khách quen NK' && d1[0].ai === 'chu_nk1',
    `${moTa(r1)} · ${js(d1)}`);
    const t2 = await maxId();
    const r2 = await goi('PUT', '/settings/chu-khach', { chu: { khach_le: 'Khách quen NK' } });
    const r3 = await goi('PUT', '/settings/chu-khach', { chu: { khach_le: '' } });
    const d3 = await sauId(t2);
    k('T17b lưu lại đúng chữ đang dùng → không dòng · xoá ô (về mặc định) → MỘT dòng "Khách quen NK" → "Khách lẻ"', r2.status === 200 && r3.status === 200
      && d3.length === 1 && d3[0].cu === 'Khách quen NK' && d3[0].moi === 'Khách lẻ', `${moTa(r2, r3)} · ${js(d3)}`);
  });

  sv.close();
  logGoc(`\n${hong ? C.do : C.xanh}${C.dam}NHATKY-CAIDAT-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca${C.het}`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); logGoc(`${C.do}SẬP: ${e.stack}${C.het}`); process.exit(2); });
