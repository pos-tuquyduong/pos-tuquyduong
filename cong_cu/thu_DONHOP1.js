#!/usr/bin/env node
/**
 * ═════════════════════════════════════════════════════════════════
 *  THỬ DON-HOP-1 — điện thoại: hộp nổi nằm TRÊN thanh dưới · nút "Mở Huỷ đơn" · dòng Phí giao trong chi tiết đơn
 * ═════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (thanh dưới z-index 1000 đè hộp, không có nút Mở Huỷ đơn, không có dòng Phí giao).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DONHOP1.js [--goc <thư mục gốc bản sao>] [--anh <thư mục ghi ảnh>]   (in "SỐ CA" và "n đạt · m hỏng")
 *  CÁCH KIỂM (nói thẳng):
 *   A  CSS đã build (client/dist) + nguồn Orders.jsx: thứ tự lớp (z-index) và chiều cao hộp (vh → dvh). Bộ đọc CSS tự viết, KHÔNG mô phỏng cascade.
 *   B  Orders.jsx: vị từ `huyDuoc` TRÍCH từ nguồn rồi chạy thật (bảng ca người huỷ được / không được); phần vẽ nút dò theo nguồn.
 *   C  utils/hoaDon.js nạp thật: `phiGiaoCuaHoaDon` + dòng tờ in, so SỐ TÍNH TAY.
 *   D  Chromium thật trên kho tạm của gia_lap (tiến trình con): 4 bề rộng 360 / 390 / 430 / 800 px — hộp không bị thanh dưới che
 *      (elementFromPoint), dòng Phí giao, nút Mở Huỷ đơn, lời lỗi DON_GIAO_DA_GOI_XE. Ca D in ✓ / ✗ RIÊNG ngoài dòng tổng (số ca tất định dù
 *      máy có Chromium hay không — cổng A16); ca D đỏ vẫn làm bài thoát 1. Không có Chromium / bị từ chối thì in "CHƯA KIỂM", không đỏ.
 *      Phần D đo trên client/dist ĐÃ BUILD của --goc; KHÔNG chạy khi có --goc (bản sao đột biến không có server dựng được) — A / B / C bắt đột biến.
 *  KHÔNG đo trên iPhone Safari thật (thanh địa chỉ co / giãn, dvh thật) — chủ quán thử tay A5.
 *  SỐ CA = ca A + B + C + E (tất định; E1 = bài này có được bộ kiểm gọi). Phần D nằm ngoài.
 *  Hạn của phần D (100 s) nhỏ hơn hạn 120 s của chayBaiThat trong bộ kiểm: quá hạn thì bài tự in CHƯA KIỂM, không để bộ ngoài giết bài rồi báo đỏ.
 * ═════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const { spawnSync } = require('child_process');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const iA = process.argv.indexOf('--anh');
const THU_MUC_ANH = iA > 0 ? path.resolve(process.argv[iA + 1]) : '';
const LA_CON = process.argv.includes('--do-that');
const DOC = (...p) => { try { return fs.readFileSync(path.join(GOC, ...p), 'utf8'); } catch { return ''; } };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);

// ── bộ đọc CSS: [{ dk, chon: [selector…], khai: Map(thuộc tính → giá trị cuối), ds: [[thuộc tính, giá trị]… theo thứ tự] }] ──
const phanTich = (css, dk = '') => {
  const s = css.replace(/\/\*[\s\S]*?\*\//g, ''), ra = [];
  for (let i = 0; i < s.length;) {
    const a = s.indexOf('{', i), cham = s.indexOf(';', i);
    if (a < 0) break;
    if (cham >= 0 && cham < a && /^\s*@/.test(s.slice(i, cham))) { i = cham + 1; continue; }
    let sau = 1, j = a + 1;
    while (j < s.length && sau > 0) { if (s[j] === '{') sau++; else if (s[j] === '}') sau--; j++; }
    const dau = s.slice(i, a).trim(), than = s.slice(a + 1, j - 1);
    if (/^@(media|supports|layer|container)\b/i.test(dau)) ra.push(...phanTich(than, dau.replace(/\s+/g, ' ').toLowerCase()));
    else if (!dau.startsWith('@')) {
      const khai = new Map(), ds = [];
      for (const d of than.split(/;(?![^(]*\))/)) {
        const m = /^\s*([\w-]+)\s*:\s*([\s\S]*?)\s*$/.exec(d);
        if (!m) continue;
        const v = m[2].replace(/\s*!important\s*$/i, '').toLowerCase().replace(/\s+/g, '');
        khai.set(m[1].toLowerCase(), v); ds.push([m[1].toLowerCase(), v]);
      }
      ra.push({ dk, chon: dau.split(',').map((x) => x.trim().replace(/\s*>\s*/g, '>')), khai, ds });
    }
    i = j;
  }
  return ra;
};
const zNum = (r) => (/^-?\d+$/.test(String(r.khai.get('z-index') ?? '').trim()) ? Number(r.khai.get('z-index')) : NaN);
const zCua = (luat, chon) => luat.filter((r) => r.chon.some((c) => c === chon) && Number.isFinite(zNum(r))).map(zNum).at(-1);

// ── mọi file .jsx dưới một thư mục (nội dung) ──
const lietJsx = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lietJsx(path.join(dir, e.name)) : e.name.endsWith('.jsx') ? [fs.readFileSync(path.join(dir, e.name), 'utf8')] : []));

// ── trích một câu `const <ten> = …;` từ nguồn JSX rồi dựng hàm thật ──
const trich = (nguon, ten) => (new RegExp(`const ${ten} = [^;]*;`).exec(nguon) || [''])[0];

const HOM_NAY = '2026-12-07';
const user = (role) => ({ role });
const quyen = (...ds) => (q) => ds.includes(q);

async function main() {
  const cam = DOC('client', 'src', 'pages', 'Orders.jsx');
  const html = DOC('client', 'dist', 'index.html');
  const tenCss = (/href="\/?assets\/([^"]+\.css)"/i.exec(html) || [])[1];
  const css = tenCss ? DOC('client', 'dist', 'assets', tenCss) : '';
  const luat = phanTich(css);

  muc('A · thứ tự lớp + chiều cao hộp (CSS đã build + Orders.jsx)');
  k('A0 dist/index.html trỏ tới một file css có nội dung', css.length > 1000, `file: ${tenCss}`);
  const zNav = zCua(luat, '.bottom-nav'), zLop = zCua(luat, '.modal-overlay'), zPin = zCua(luat, '.hoi-pin-nen'), zBao = zCua(luat, '.thong-bao-giua');
  const khong0 = (v) => /^(0(px)?)+$/.test(String(v ?? '').trim());
  const toanMan = (r) => r.khai.get('position') === 'fixed' && (khong0(r.khai.get('inset')) || ['top', 'left', 'right', 'bottom'].every((t) => khong0(r.khai.get(t))));
  const lopCss = luat.filter((r) => toanMan(r) && Number.isFinite(zNum(r))).map((r) => ({ c: r.chon[0], z: zNum(r) }));
  const thapNhat = Math.min(...lopCss.map((x) => x.z));
  k('A1a thanh dưới (.bottom-nav) z-index NHỎ HƠN MỌI lớp phủ toàn màn trong CSS đã build (hộp thường 1000, hộp Kho 50 / 60, Giao hàng 50 …) — hộp nổi nằm trên thanh dưới', Number.isInteger(zNav) && lopCss.length >= 6 && zNav < thapNhat, `.bottom-nav=${zNav} · lớp phủ thấp nhất=${thapNhat} (${lopCss.filter((x) => x.z === thapNhat).map((x) => x.c).join(',')}) · ${lopCss.length} lớp`);
  // K5: thanh dưới vẫn trên nội dung THẬT của trang (dải giờ 40, thẻ / bảng ≤ 30). Luật z-index ≥ thanh dưới mà không phải lớp phủ phải là luật CHẾT (lớp không còn dùng trong .jsx), vd .cart-panel.
  const jsx = lietJsx(path.join(GOC, 'client', 'src'));
  const dung = (sel) => (sel.match(/\.[\w-]+/g) || []).some((c) => jsx.some((f) => new RegExp(`['"\`\\s]${c.slice(1)}['"\`\\s]`).test(f)));
  const luatNav = luat.find((x) => x.chon.includes('.bottom-nav') && x.khai.has('z-index'));
  const treNav = luat.filter((r) => r !== luatNav && !toanMan(r) && Number.isFinite(zNum(r)) && zNum(r) >= zNav);
  const LOP_NOI = ['.thong-bao-khung', '.thong-bao-giua', '.chuong-ds', '.chuong-noi', '.thanh-luu'];   // lop noi CO Y dat cao hon moi hop (>= 9000): thong bao, chuong, thanh luu
  const laLopNoi = (r) => r.chon.every((c) => LOP_NOI.includes(c)) && zNum(r) >= 9000;
  const song = treNav.filter((r) => r.chon.some((c) => dung(c)) && !laLopNoi(r));
  k('A1b (K5) thanh dưới vẫn TRÊN nội dung thật của trang: mọi luật z-index ≥ thanh dưới (không phải lớp phủ toàn màn) chỉ được là luật chết — nút tròn Bán hàng không bị đè', Number.isInteger(zNav) && song.length === 0, `.bottom-nav=${zNav} · luật sống ≥ thanh dưới: ${song.map((r) => r.chon[0] + '=' + zNum(r)).join(',')} · lớp nổi cố ý: ${treNav.filter(laLopNoi).map((r) => r.chon[0] + '=' + zNum(r)).join(',')} · luật chết: ${treNav.filter((r) => !song.includes(r) && !laLopNoi(r)).map((r) => r.chon[0] + '=' + zNum(r)).join(',')}`);
  // lớp phủ style trực tiếp (.jsx): `position: 'fixed'` + inset 0 / bốn cạnh 0 … `zIndex: N`
  const zJsx = jsx.flatMap((f) => [...f.matchAll(/position: 'fixed',\s*(?:inset: 0|top: 0, left: 0, right: 0, bottom: 0)[\s\S]{0,450}?zIndex: (\d+)/g)].map((m) => Number(m[1])));
  k('A1c thanh dưới z-index nhỏ hơn MỌI lớp phủ toàn màn style trực tiếp trong client/src/**/*.jsx (Orders · Settings · TramIn · QrScanModal · ThongTinMon · HopHuyDon · InvoicePrint …)', zJsx.length >= 8 && zJsx.every((z) => z > zNav), `thanh dưới=${zNav} · ${zJsx.length} lớp phủ: ${zJsx.join(',')}`);
  const hai = (sel) => { const r = luat.filter((x) => x.chon.includes(sel)).flatMap((x) => x.ds.filter(([t]) => t === 'max-height').map(([, v]) => v)); return r.slice(-2).join(' → '); };
  k('A1d .modal: chiều cao tối đa khai 90vh RỒI 90dvh SAU (trình duyệt cũ dùng vh, iPhone dùng dvh — thanh địa chỉ Safari không cắt đáy hộp)', hai('.modal') === '90vh → 90dvh', hai('.modal'));
  k('A1e lớp .hop-vua-man (hộp style trực tiếp của Orders.jsx) khai 90vh RỒI 90dvh SAU', hai('.hop-vua-man') === '90vh → 90dvh', hai('.hop-vua-man'));
  const conVh = (cam.match(/maxHeight: '90vh'/g) || []).length, lop = (cam.match(/className="hop-vua-man"/g) || []).length;
  k('A1f Orders.jsx: không còn `maxHeight: \'90vh\'` trực tiếp (không khai được dự phòng) — cả 3 hộp dùng lớp hop-vua-man', conVh === 0 && lop === 3, `còn maxHeight 90vh: ${conVh} · dùng hop-vua-man: ${lop}`);
  k('A1g (K5) thứ tự lớp vẫn đúng: thanh dưới < hộp thường 1000 < hộp PIN 9500 < thông báo 10000 — hộp không đè PIN / thông báo (TB-XEP-1)', zNav < zLop && zLop < zPin && zPin < zBao && zNav > 40, `40 < ${zNav} < ${zLop} < ${zPin} < ${zBao}`);

  muc('B · nút "Mở Huỷ đơn" (Orders.jsx)');
  const dongHuy = (cam.match(/hienNutHuy\(/g) || []).length;
  const hamHuyDuoc = trich(cam, 'huyDuoc');
  k('B1 vị từ MỘT chỗ: `const huyDuoc` có mặt và `hienNutHuy(` chỉ được gọi đúng 1 lần ở thân màn (không chép biểu thức — K4)', !!hamHuyDuoc && dongHuy === 1, `huyDuoc: ${hamHuyDuoc ? 'có' : 'không'} · số lần gọi hienNutHuy(: ${dongHuy}`);
  k('B1b `huyDuoc` được dùng ≥ 2 chỗ (nút Huỷ của chi tiết + hộp Xoá hẳn) — đúng vị từ cho cả hai', (cam.match(/huyDuoc\(/g) || []).length >= 3, `số chỗ gọi huyDuoc(: ${(cam.match(/huyDuoc\(/g) || []).length}`);
  // vị từ chạy thật: hienNutHuy giả CÙNG luật HopHuyDon.jsx:13 (quyền cancel_order · chủ quán mọi ngày, người khác chỉ đơn hôm nay)
  const dungHuyDuoc = (u, q) => {
    try {
      return new Function('user', 'hasPermission', 'hienNutHuy', `${trich(cam, 'ID_NAP_TU')}\n${trich(cam, 'laDonNap')}\n${hamHuyDuoc}\nreturn huyDuoc;`)(
        u, q, (us, hp, ngay) => hp('cancel_order') && (us?.role === 'owner' || String(ngay || '').slice(0, 10) === HOM_NAY));
    } catch (e) { return () => `LỖI ${e.message}`; }
  };
  const don = (o = {}) => ({ status: 'completed', created_at: HOM_NAY + 'T09:00:00', ...o });
  const NAP = [{ product_id: -2000001 }];
  const ca = [
    ['B2a quản lý có quyền · đơn hôm nay · hoàn tất → THẤY nút (K5)', user('manager'), quyen('cancel_order'), don(), true],
    ['B2b chủ quán · đơn ngày trước → THẤY nút (K5)', user('owner'), quyen('cancel_order'), don({ created_at: '2026-12-01T09:00:00' }), true],
    ['B2c dòng danh sách (không có items, la_don_nap = 0) → THẤY nút (K5: không chặn oan đơn thường)', user('owner'), quyen('cancel_order'), don({ la_don_nap: 0 }), true],
    ['B2d dòng danh sách có la_don_nap là chuỗi "0" → THẤY nút (K5)', user('owner'), quyen('cancel_order'), don({ la_don_nap: '0' }), true],
    ['B2e quản lý · đơn HÔM TRƯỚC → KHÔNG thấy', user('manager'), quyen('cancel_order'), don({ created_at: '2026-12-01T09:00:00' }), false],
    ['B2f không có quyền cancel_order → KHÔNG thấy', user('owner'), quyen(), don(), false],
    ['B2g đơn đã huỷ → KHÔNG thấy', user('owner'), quyen('cancel_order'), don({ status: 'cancelled' }), false],
    ['B2h đơn nạp (theo items) → KHÔNG thấy', user('owner'), quyen('cancel_order'), don({ items: NAP }), false],
    ['B2i đơn nạp (dòng danh sách, la_don_nap = 1, không items) → KHÔNG thấy', user('owner'), quyen('cancel_order'), don({ la_don_nap: 1 }), false],
  ];
  for (const [ten, u, q, d, mong] of ca) { const kq = dungHuyDuoc(u, q)(d); k(ten, kq === mong, `được ${String(kq)}`); }

  const hopXoa = (cam.split('showDeleteModal && deleteOrder && (')[1] || '').split('{huyDon && (')[0];
  const nutTong = (hopXoa.match(/>Mở Huỷ đơn<\/button>/g) || []).length;
  const nutBoc = (hopXoa.match(/huyDuoc\(deleteOrder\) &&[^<]*<button[^>]*>Mở Huỷ đơn<\/button>/g) || []).length;   // điều kiện nằm TRONG CHÍNH biểu thức của nút
  k('B3 hộp Xoá hẳn có nút "Mở Huỷ đơn" (khung Xoá hẳn + khung lời lỗi), MỖI nút bọc ngay bởi `huyDuoc(deleteOrder) &&` (người không huỷ được không thấy)', nutTong >= 2 && nutBoc === nutTong, `số nút: ${nutTong} · có bọc: ${nutBoc}`);
  k('B3b bấm nút → đóng hộp Xoá hẳn và mở hộp Huỷ đơn CỦA ĐƠN ĐÓ (setHuyDon(deleteOrder) — cùng HopHuyDon với nút chi tiết)', /setShowDeleteModal\(false\);\s*setHuyDon\(deleteOrder\)/.test(cam), '');
  // đấu dây: MỖI nút "Mở Huỷ đơn" phải có onClick={moHuyTuHopXoa} (nút chết thì B3 / B3b vẫn xanh — soát độc lập vòng 1)
  const nutNoi = (hopXoa.match(/<button[^>]*onClick=\{moHuyTuHopXoa\}[^>]*>Mở Huỷ đơn<\/button>/g) || []).length;
  k('B3c MỖI nút "Mở Huỷ đơn" (khung Xoá hẳn + khung lời lỗi) gắn onClick={moHuyTuHopXoa} — nút không gắn thì bấm không ra gì', nutTong >= 2 && nutNoi === nutTong, `số nút: ${nutTong} · gắn moHuyTuHopXoa: ${nutNoi}`);
  const catchXoa = (cam.split('ordersApi.delete(deleteOrder.id')[1] || '').slice(0, 700);
  k('B4c DONVI-1b: Xoá hẳn đơn của hộ kinh doanh khác hỏi PIN rồi gửi lại kèm PIN (chayHoKhac)', /chayHoKhac\(\(pin\) => ordersApi\.delete\(deleteOrder\.id, pin\)\)/.test(cam), '');
  k('B4 lỗi DON_GIAO_DA_GOI_XE khi Xoá hẳn → giữ lời lỗi trong hộp (setLoiXoa), các lỗi khác vẫn báo như cũ (baoLoiTu)', /DON_GIAO_DA_GOI_XE/.test(catchXoa) && /setLoiXoa\(/.test(catchXoa) && /baoLoiTu\('xóa đơn'/.test(catchXoa), catchXoa.slice(0, 120).replace(/\s+/g, ' '));

  // phía GHI của đấu dây (soát độc lập vòng 2): đối số của lời gọi, reset state đầu hộp, đơn đích của từng nút, id truyền vào
  const thanMo = (cam.split('const handleOpenDeleteModal')[1] || '').split('};')[0];
  k('B4b lời lỗi: setLoiXoa nhận ĐÚNG lyDoLoi(err) (không chuỗi rỗng), hiển thị {loiXoa} trong khung lỗi, và mở hộp Xoá hẳn thì xoá lời lỗi cũ (setLoiXoa(\'\') — không hiện lại ở đơn khác)', /setLoiXoa\(lyDoLoi\(err\)\)/.test(catchXoa) && /\{loiXoa\}<\/div>/.test(cam) && thanMo.includes("setLoiXoa('')"), `lyDoLoi(err): ${/setLoiXoa\(lyDoLoi\(err\)\)/.test(catchXoa)} · {loiXoa}: ${/\{loiXoa\}<\/div>/.test(cam)} · reset khi mở hộp: ${thanMo.includes("setLoiXoa('')")}`);
  k('B3d nút ở khung Xoá hẳn ẩn khi đang có lời lỗi (đúng MỘT nút có `!loiXoa` — không hiện hai nút "Mở Huỷ đơn")', (hopXoa.match(/huyDuoc\(deleteOrder\) && !loiXoa && <button/g) || []).length === 1, '');
  k('B1c nút Huỷ của chi tiết đơn: bọc `huyDuoc(selectedOrder)` và mở hộp Huỷ đơn CỦA đơn đang xem (setHuyDon(selectedOrder)) — không lẫn với deleteOrder của hộp Xoá hẳn', /huyDuoc\(selectedOrder\) && \(\s*<button onClick=\{\(\) => setHuyDon\(selectedOrder\)\}/.test(cam), '');
  const thanXem = (cam.split('const handleViewDetail')[1] || '').split('} catch (err)')[0];
  k('C5f chi tiết đơn nạp phí giao ĐÚNG đơn: xoá số cũ (setPhiGiao(null)), gọi hoaDonApi.lay(order.id), ghi { id: order.id, ...phiGiaoCuaHoaDon(…) }', thanXem.includes('setPhiGiao(null)') && thanXem.includes('hoaDonApi.lay(order.id)') && thanXem.includes('setPhiGiao({ id: order.id, ...phiGiaoCuaHoaDon('), `xoá số cũ: ${thanXem.includes('setPhiGiao(null)')} · lay(order.id): ${thanXem.includes('hoaDonApi.lay(order.id)')} · id ghi: ${thanXem.includes('setPhiGiao({ id: order.id, ...phiGiaoCuaHoaDon(')}`);

  muc('C · dòng Phí giao (utils/hoaDon.js + chi tiết đơn)');
  let P;
  try { P = await import(pathToFileURL(path.join(GOC, 'client', 'src', 'utils', 'hoaDon.js')).href); } catch (e) { P = { loi: e.message }; }
  const hd = (tien, giao = null) => ({ tien: { gia_goc: 0, giam_hang: 0, giam_flash: 0, giam_ma: 0, ma_giam: null, phi_giao: 0, tong: 0, ...tien }, giao });
  const phi = (h) => { try { return P.phiGiaoCuaHoaDon(h); } catch (e) { return { loi: e.message }; } };
  const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  k('C0 utils/hoaDon.js nạp được và xuất phiGiaoCuaHoaDon', !P.loi && typeof P.phiGiaoCuaHoaDon === 'function', P.loi || 'thiếu hàm phiGiaoCuaHoaDon');
  k('C1a đơn giao thường: khách trả 16.000 → gốc 16.000, không mã, không giảm ship', bang(phi(hd({ phi_giao: 16000, tong: 35000 })), { goc: 16000, giamAha: 0, giamShip: 0 }), JSON.stringify(phi(hd({ phi_giao: 16000 }))));
  k('C1b đơn mã Ahamove + voucher ship: khách trả 16.000 + giảm ship 5.000 + mã Ahamove 3.000 → gốc 24.000', bang(phi(hd({ phi_giao: 16000, giam_ship: 5000 }, { giam_aha: 3000 })), { goc: 24000, giamAha: 3000, giamShip: 5000 }), JSON.stringify(phi(hd({ phi_giao: 16000, giam_ship: 5000 }, { giam_aha: 3000 }))));
  k('C1c đơn không giao → gốc 0 (không dòng mới)', bang(phi(hd({ phi_giao: 0, tong: 19000 })), { goc: 0, giamAha: 0, giamShip: 0 }), JSON.stringify(phi(hd({ tong: 19000 }))));
  k('C1e (K5) voucher MIỄN phí ship: khách trả 0, giảm ship 16.000 → gốc 16.000 (dòng Phí giao vẫn hiện, rồi Giảm phí giao)', bang(phi(hd({ phi_giao: 0, giam_ship: 16000 })), { goc: 16000, giamAha: 0, giamShip: 16000 }), JSON.stringify(phi(hd({ phi_giao: 0, giam_ship: 16000 }))));
  k('C1d số lạ (chữ, âm) không làm hỏng: giam_ship "abc" và giam_aha -5 → 0', bang(phi(hd({ phi_giao: 16000, giam_ship: 'abc' }, { giam_aha: -5 })), { goc: 16000, giamAha: 0, giamShip: 0 }), JSON.stringify(phi(hd({ phi_giao: 16000, giam_ship: 'abc' }, { giam_aha: -5 }))));
  // các dòng cộng đúng Tổng — SỐ TÍNH TAY: 19.000 + 16.000 = 35.000 · 40.000 + 24.000 − 3.000 − 5.000 = 56.000
  const tongDong = (mon, h) => { const x = phi(h); return mon + (x.goc || 0) - (x.giamAha || 0) - (x.giamShip || 0); };
  k('C2a đơn 19.000 + Phí giao 16.000 → các dòng cộng ra 35.000 = Tổng cộng', tongDong(19000, hd({ phi_giao: 16000, tong: 35000 })) === 35000, `tính ra ${tongDong(19000, hd({ phi_giao: 16000 }))}`);
  k('C2b đơn mã Ahamove: 40.000 + 24.000 − 3.000 − 5.000 → 56.000 = Tổng cộng (khách trả 16.000)', tongDong(40000, hd({ phi_giao: 16000, giam_ship: 5000, tong: 56000 }, { giam_aha: 3000 })) === 56000, `tính ra ${tongDong(40000, hd({ phi_giao: 16000, giam_ship: 5000 }, { giam_aha: 3000 }))}`);
  // tờ in vẫn ra y số cũ
  const dongIn = (h) => { try { return P.dungHoaDon(h, {}).tien; } catch (e) { return [{ khoa: 'LỖI', ten: e.message, tien: '' }]; } };
  const rows = dongIn(hd({ gia_goc: 40000, phi_giao: 16000, giam_ship: 5000, tong: 56000 }, { giam_aha: 3000 }));
  const so = (khoa) => String((rows.find((r) => r.khoa === khoa) || {}).tien || '').replace(/[^\d−+-]/g, '');
  k('C3 (K5) tờ in đơn mã Ahamove vẫn ra: Phí giao +24000 · Mã Ahamove −3000 · Giảm phí giao −5000', so('phi_giao') === '+24000' && so('ma_ahamove') === '−3000' && so('giam_ship') === '−5000', ['phi_giao', 'ma_ahamove', 'giam_ship'].map((x) => `${x}=${so(x)}`).join(' '));
  const rowsLe = dongIn(hd({ gia_goc: 19000, phi_giao: 16000, tong: 35000 }));
  k('C3b (K5) tờ in đơn giao thường: Phí giao +16000, không dòng Mã Ahamove / Giảm phí giao', String((rowsLe.find((r) => r.khoa === 'phi_giao') || {}).tien || '').replace(/[^\d+]/g, '') === '+16000' && !rowsLe.some((r) => r.khoa === 'ma_ahamove' || r.khoa === 'giam_ship'), rowsLe.map((r) => r.khoa).join(','));
  const rowsMienPhi = dongIn(hd({ gia_goc: 19000, phi_giao: 0, giam_ship: 16000, tong: 19000 }));
  const soMp = (khoa) => String((rowsMienPhi.find((r) => r.khoa === khoa) || {}).tien || '').replace(/[^\d−+-]/g, '');
  k('C3c (K5) tờ in đơn voucher MIỄN ship: Phí giao +16000 rồi Giảm phí giao −16000 (khách trả 0 vẫn thấy dòng gốc)', soMp('phi_giao') === '+16000' && soMp('giam_ship') === '−16000', `phi_giao=${soMp('phi_giao')} giam_ship=${soMp('giam_ship')}`);
  const nguonHd = DOC('client', 'src', 'utils', 'hoaDon.js');
  const thanDung = (nguonHd.split('export function dungHoaDon')[1] || '').split('\nexport ')[0];
  k('C4 một quy tắc — một hàm: dungHoaDon GỌI phiGiaoCuaHoaDon và không còn tự đọc giam_aha / tien.giam_ship', /phiGiaoCuaHoaDon\(/.test(thanDung) && !/giao\?\.giam_aha/.test(thanDung) && !/tien\.giam_ship/.test(thanDung), `gọi hàm: ${/phiGiaoCuaHoaDon\(/.test(thanDung)} · tự đọc giam_aha: ${/giao\?\.giam_aha/.test(thanDung)} · tự đọc tien.giam_ship: ${/tien\.giam_ship/.test(thanDung)}`);
  k('C5 chi tiết đơn lấy số từ MỘT nguồn với bill in: hoaDonApi.lay (GET /hoa-don/:id) + phiGiaoCuaHoaDon; không tự cộng shipping_fee / giam_ship', /hoaDonApi\.lay\(/.test(cam) && /phiGiaoCuaHoaDon\(/.test(cam) && !/\bshipping_fee\b/.test(cam) && !/\bgiam_ship\b/.test(cam) && !/\bgiam_aha\b/.test(cam), `hoaDonApi.lay: ${/hoaDonApi\.lay\(/.test(cam)} · shipping_fee/giam_ship/giam_aha trong Orders.jsx: ${/\bshipping_fee\b|\bgiam_ship\b|\bgiam_aha\b/.test(cam)}`);
  k('C5b dòng "Phí giao" chỉ hiện khi gốc > 0, và có nhãn Mã Ahamove / Giảm phí giao chỉ khi > 0 (đơn không giao: không dòng mới)', /goc > 0/.test(cam) && /giamAha > 0/.test(cam) && /giamShip > 0/.test(cam), '');
  k('C5c bỏ kết quả của đơn khác: người dùng mở đơn mới trong lúc đơn cũ chưa tải xong thì dòng phí giao + tên chương trình (CT-1c) của đơn cũ không hiện (so id)', (cam.match(/phiGiao\?\.id === selectedOrder\.id/g) || []).length === 4 && /phiGiao\?\.id === selectedOrder\.id && phiGiao\.ct &&/.test(cam), 'ba dòng phí giao + nhãn chương trình đều so id');

  // đấu dây hiển thị: mỗi nhãn đi với ĐÚNG trường và ĐÚNG dấu (đổi `phiGiao.goc` thành `phiGiao.giamAha` thì dòng Phí giao hiện sai số mà các ca trên vẫn xanh)
  const dongPhi = (nhan, dau, truong) => new RegExp(`<span>${nhan}</span>\\s*<span>${dau}\\{formatPrice\\(phiGiao\\.${truong}\\)\\}</span>`).test(cam);
  k('C5d ba dòng hiển thị đúng trường + đúng dấu: "Phí giao:" +phiGiao.goc · "Mã Ahamove:" −phiGiao.giamAha · "Giảm phí giao:" −phiGiao.giamShip', dongPhi('Phí giao:', '\\+', 'goc') && dongPhi('Mã Ahamove:', '-', 'giamAha') && dongPhi('Giảm phí giao:', '-', 'giamShip'), `Phí giao: ${dongPhi('Phí giao:', '\\+', 'goc')} · Mã Ahamove: ${dongPhi('Mã Ahamove:', '-', 'giamAha')} · Giảm phí giao: ${dongPhi('Giảm phí giao:', '-', 'giamShip')}`);
  // mỗi điều kiện "> 0" bọc ĐÚNG dòng của nó (không chỉ có chuỗi `goc > 0` ở đâu đó)
  const bocDong = (truong, nhan) => new RegExp(`phiGiao\\.${truong} > 0 && \\(\\s*<div[^>]*>\\s*<span>${nhan}</span>`).test(cam);
  k('C5e mỗi điều kiện "> 0" bọc đúng dòng của nó: goc → "Phí giao:" · giamAha → "Mã Ahamove:" · giamShip → "Giảm phí giao:"', bocDong('goc', 'Phí giao:') && bocDong('giamAha', 'Mã Ahamove:') && bocDong('giamShip', 'Giảm phí giao:'), `goc: ${bocDong('goc', 'Phí giao:')} · giamAha: ${bocDong('giamAha', 'Mã Ahamove:')} · giamShip: ${bocDong('giamShip', 'Giảm phí giao:')}`);

  // ANH-XEM-1 (chat POS bàn 49): phần D đo lớp phủ ảnh to .xem-anh-nen — cổng GitHub không có Chromium nên phần D "CHƯA KIỂM"; ca tĩnh này giữ cùng phép
  // ở mọi máy: lớp phủ ảnh to là .xem-anh-nen (một hộp chung XemAnh), lớp cũ .kho-anh-to đã bỏ hẳn khỏi index.css
  const cssC6 = DOC('client', 'src', 'index.css');
  k('C6 lớp phủ xem ảnh to: index.css có .xem-anh-nen { … } và không còn .kho-anh-to (phần D đo đúng lớp này trên Chromium)', /\.xem-anh-nen\s*\{/.test(cssC6) && !/\.kho-anh-to\b/.test(cssC6), `xem-anh-nen: ${/\.xem-anh-nen\s*\{/.test(cssC6)} · kho-anh-to còn: ${/\.kho-anh-to\b/.test(cssC6)}`);

  muc('E · bộ kiểm chạy bài này');
  k('E1 kiem_tra_truoc_khi_giao.js (npm test) gọi chayBaiThat(\'cong_cu/thu_DONHOP1.js\', MT_SACH) — bài không chạy thì không canh gì', /^chayBaiThat\('cong_cu\/thu_DONHOP1\.js', MT_SACH\);/m.test(DOC('kiem_tra_truoc_khi_giao.js')), '');
  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`\n${hong ? '✗' : '✓'} ${dat} đạt · ${hong} hỏng`);
  let hongD = 0;
  if (iG < 0 && !LA_CON) hongD = phanD();
  process.exit(hong || hongD ? 1 : 0);
}

// ── D · Chromium thật (tiến trình con, kho tạm, môi trường sạch) ──
function phanD() {
  console.log('\nD · Chromium thật trên kho tạm (4 bề rộng; dòng riêng, ngoài SỐ CA)');
  const env = Object.fromEntries(Object.entries(process.env).filter(([x]) => /^(PATH|HOME|TMPDIR|LANG|LC_ALL|SYSTEMROOT|PLAYWRIGHT_BROWSERS_PATH)$/.test(x)));
  // bộ kiểm (npm test) chạy bài này với môi trường LỌC SẠCH (MT_SACH) nên mất PLAYWRIGHT_BROWSERS_PATH → phần D im lặng thành "CHƯA KIỂM" mà cổng vẫn xanh
  // (soát độc lập vòng 1, lỗi 2). Thiếu biến thì dùng chỗ Chromium cài sẵn của máy mây (/opt/pw-browsers) nếu có.
  if (!env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync('/opt/pw-browsers')) env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
  const r = spawnSync(process.execPath, [__filename, '--do-that', ...(THU_MUC_ANH ? ['--anh', THU_MUC_ANH] : [])], { env, encoding: 'utf8', timeout: 100000 });
  const ra = (r.stdout || '') + (r.stderr ? '\n' + r.stderr.split('\n').slice(0, 3).join('\n') : '');
  const dong = ra.split('\n').filter((x) => /^\s*(✓|✗|CHƯA KIỂM)/.test(x));
  dong.forEach((x) => console.log(x));
  const loi = dong.filter((x) => /^\s*✗/.test(x)).length;
  if (r.status === 3 || r.status === 4 || !dong.length || (r.error && !loi)) { console.log(`  CHƯA KIỂM phần D (${r.error ? 'quá hạn / không chạy được: ' + r.error.code + ' · ' : ''}thoát ${r.status}): ${ra.split('\n').filter(Boolean).slice(-2).join(' · ').slice(0, 220)}`); return 0; }
  if (r.status !== 0 && !loi) { console.log(`  ✗ D sập (thoát ${r.status}): ${ra.slice(-300)}`); return 1; }
  return loi ? 1 : 0;
}

async function doThat() {
  let daIn = 0;
  const ghi = (ok, ten, them = '') => { daIn++; process.stdout.write(`  ${ok ? '✓' : '✗'} ${ten}${!ok && them ? '  — ' + them : ''}\n`); };
  let sap = 0;
  process.on('exit', (m) => { if (!daIn) process.stdout.write(`  CHƯA KIỂM — phần D thoát sớm (mã ${m}), chưa đo được ca nào\n`); });
  try {
    const { main: dungMay } = require('./gia_lap/chay.js');   // phép A1 của gia_lap chạy NGAY ở dòng này (thấy biến máy thật → thoát 3)
    const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'don_hop_'));
    process.on('exit', () => fs.rmSync(thuMuc, { recursive: true, force: true }));
    const may = await dungMay({ thuMuc });
    const goc = may.goc.replace(/\/api\/pos$/, '');
    const bcrypt = require(require.resolve('bcryptjs', { paths: [path.join(GOC, 'server')] }));
    const MK = 'don_hop_1357';
    await may.db.run('UPDATE pos_users SET password = ?', [await bcrypt.hash(MK, 4)]);
    const chu = (await may.db.queryOne("SELECT username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).username;
    const gia = 19000, ship = 16000;
    await may.db.run('UPDATE pos_products SET price = ? WHERE id IN (?, ?)', [gia, may.ctx.sp[0].id, may.ctx.sp[1].id]);
    const tao = (ten, b) => may.ctx.taoDon(ten, { items: [may.ctx.mon(0, 1)], payment_method: 'cash', ...b }, 'nv');
    const dGiao = await tao('đơn giao', { cash_amount: gia + ship, shipping_fee: ship });
    const dLe = await may.ctx.taoDon('đơn không giao', { items: [may.ctx.mon(1, 1)], payment_method: 'cash', cash_amount: gia }, 'nv');
    const dAha = await tao('đơn mã Ahamove, đã gọi xe', { cash_amount: gia + ship, shipping_fee: ship });
    await may.db.run('UPDATE pos_orders SET giam_ship = 5000 WHERE id = ?', [dAha.id]);
    await may.db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, ma_ahamove, phi_khach, tao_luc, che_do_aha, giam_aha)
      VALUES (?, 'Khách thử', '0900000000', '1 Đường thử', 'bike', 'da_giao', 'AHA-THU-1', ?, '2026-12-07T09:00:00', 'cho_khach', 3000)`, [dAha.id, ship]);

    const { chromium } = require('playwright');
    const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
    const tien = (s) => Number(String(s).replace(/[^\d]/g, ''));
    for (const w of [360, 390, 430, 800]) {
      const nc = await trinh.newContext({ viewport: { width: w, height: 780 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
      await nc.route('**/*', (q) => (/^http:\/\/(127\.0\.0\.1|localhost)/.test(q.request().url()) ? q.continue() : q.abort()));
      const tr = await nc.newPage();
      tr.setDefaultTimeout(10000);
      tr.on('dialog', (d) => d.accept());
      const nhan = `[${w}px]`;
      try {
        await tr.goto(goc + '/login');
        await tr.getByPlaceholder('Nhập tên đăng nhập').fill(chu);
        await tr.getByPlaceholder('Nhập mật khẩu').fill(MK);
        await tr.locator('button.login-btn').click();
        await tr.waitForURL((u) => !u.pathname.startsWith('/login'));
        const hop = tr.locator('div[style*="position: fixed"]').filter({ hasText: 'Tổng cộng:' });
        const moDon = async (d) => {
          await tr.goto(goc + '/orders');
          await tr.getByPlaceholder(/Tìm mã đơn/).fill(d.code);
          await tr.getByTitle('Xem chi tiết').first().click();
          await hop.getByText(d.code).first().waitFor();
        };
        // vùng đáy: điểm giữa nút cuối hàng nút KHÔNG nằm dưới thanh dưới; thanh dưới có mặt ở ≤ 768 px, ẩn ở 800 px
        const chamDay = async (loc) => {
          await loc.scrollIntoViewIfNeeded();
          return loc.evaluate((e) => {
            const b = e.getBoundingClientRect();
            // 6 điểm: giữa + SÁT ĐÁY nút (bottom − 3 px) ở trái / giữa / phải — thanh dưới che nửa nút vẫn đỏ
            const diem = [[b.left + b.width / 2, b.top + b.height / 2], ...[0.15, 0.5, 0.85].map((f) => [b.left + b.width * f, b.bottom - 3]), ...[0.15, 0.85].map((f) => [b.left + b.width * f, b.top + b.height / 2])];
            const thay = diem.map(([x, y]) => document.elementFromPoint(x, y));
            const nav = document.querySelector('.bottom-nav');
            return { bao: thay.every((t) => !!t && (t === e || e.contains(t))), duoiNav: thay.some((t) => !!t && !!t.closest('.bottom-nav')), duoi: b.bottom, cao: window.innerHeight,
              nav: nav ? getComputedStyle(nav).display : 'khong-co' };
          });
        };
        await moDon(dGiao);
        const inLai = hop.getByRole('button', { name: 'In lại' });
        const cd = await chamDay(inLai);
        ghi(cd.bao && !cd.duoiNav && cd.duoi <= cd.cao, `D1 ${nhan} hộp chi tiết: nút cuối "In lại" thấy được, KHÔNG bị thanh dưới che (đáy ${Math.round(cd.duoi)} ≤ ${cd.cao})`, JSON.stringify(cd));
        ghi(w <= 768 ? cd.nav === 'flex' : cd.nav === 'none', `D1b ${nhan} thanh dưới ${w <= 768 ? 'có mặt (flex)' : 'ẩn (display none)'} — đo đúng khung`, `display=${cd.nav}`);
        const huy = hop.getByRole('button', { name: 'Huỷ đơn' });
        const ch = await chamDay(huy);
        ghi(ch.bao && !ch.duoiNav, `D2 ${nhan} nút "Huỷ đơn" (chủ quán, đơn hoàn tất) thấy được, không bị che`, JSON.stringify(ch));
        // Hộp mở TRƯỚC, dòng phí vẽ sau khi GET /hoa-don/:id về (Orders.jsx handleViewDetail): đọc ngay thì máy chậm ra -1. Hết hạn chờ → đọc như thường, ca đỏ.
        const dongPhi = hop.locator('div:has(> span:text-is("Phí giao:")) > span').last();
        const choPhi = () => dongPhi.waitFor().catch(() => {});
        await choPhi();
        ghi((await dongPhi.count()) === 1 && tien(await dongPhi.innerText()) === ship, `D3 ${nhan} đơn giao 19.000 + 16.000: có dòng "Phí giao" 16.000đ`, `số dòng: ${await dongPhi.count()}`);
        const tong = hop.locator('div:has(> span:text-is("Tổng cộng:")) > span').last();
        ghi(tien(await tong.innerText()) === gia + ship, `D3b ${nhan} Tổng cộng 35.000đ = 19.000 + 16.000`, await tong.innerText());
        if (THU_MUC_ANH) { fs.mkdirSync(THU_MUC_ANH, { recursive: true }); await tr.screenshot({ path: path.join(THU_MUC_ANH, `chi_tiet_${w}.png`) }); }

        // đếm 0 chỉ có nghĩa khi hộp đã tải xong: hoá đơn của ĐÚNG đơn đã về và trang đã vẽ lại; không về = chưa đo được = đỏ
        const hoaDonVe = tr.waitForResponse((r) => new URL(r.url()).pathname.endsWith(`/hoa-don/${dLe.id}`)).then(async (r) => { await r.finished(); return r.ok(); }).catch(() => false);
        await moDon(dLe);
        const daVe = await hoaDonVe;
        await tr.evaluate(() => new Promise((xong) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(xong)), 100)));
        const soDong = await hop.locator('span:text-is("Phí giao:")').count();
        ghi(daVe && soDong === 0, `D4 ${nhan} đơn không giao: KHÔNG có dòng "Phí giao"`, `hoá đơn đã về: ${daVe} · số dòng: ${soDong}`);
        await tr.getByRole('button', { name: 'Đóng', exact: true }).first().click();

        await moDon(dAha);
        await choPhi();
        const gia3 = async (nhanDong) => { const o = hop.locator(`div:has(> span:text-is("${nhanDong}")) > span`).last(); return (await o.count()) ? tien(await o.innerText()) : -1; };
        const [p3, a3, s3, t3] = [await gia3('Phí giao:'), await gia3('Mã Ahamove:'), await gia3('Giảm phí giao:'), await gia3('Tổng cộng:')];
        ghi(p3 === 24000 && a3 === 3000 && s3 === 5000 && t3 === gia + ship && gia + p3 - a3 - s3 === t3, `D5 ${nhan} đơn mã Ahamove: Phí giao 24.000 · Mã Ahamove −3.000 · Giảm phí giao −5.000 · cộng đúng Tổng 35.000`, `${p3} ${a3} ${s3} ${t3}`);
        await tr.getByRole('button', { name: 'Đóng', exact: true }).first().click();

        // Xoá hẳn (chủ quán) đơn đã gọi xe → lời lỗi + nút Mở Huỷ đơn TRONG hộp
        // (khối riêng: trên code gốc nút chưa có thì D6–D8 dừng, nhưng D10 / D11 vẫn phải đo được — bằng chứng đỏ riêng cho mỗi ca)
        try {
        await tr.goto(goc + '/orders');
        await tr.getByPlaceholder(/Tìm mã đơn/).fill(dAha.code);
        await tr.getByTitle('Xóa hẳn đơn').first().click();
        const hopXoa = tr.locator('div[style*="position: fixed"]').filter({ hasText: 'Xử lý đơn hàng' });
        await hopXoa.waitFor();
        const nutTruoc = hopXoa.getByRole('button', { name: 'Mở Huỷ đơn' });
        ghi((await nutTruoc.count()) >= 1, `D6 ${nhan} hộp "Xoá hẳn" có nút "Mở Huỷ đơn" (chủ quán huỷ được đơn hoàn tất)`, `số nút: ${await nutTruoc.count()}`);
        await hopXoa.getByRole('button', { name: 'Xóa hẳn', exact: true }).last().click();
        await hopXoa.getByText('đã gọi xe Ahamove').first().waitFor();
        const cn = await chamDay(hopXoa.getByRole('button', { name: 'Mở Huỷ đơn' }).last());
        ghi(cn.bao && !cn.duoiNav, `D7 ${nhan} bấm Xoá hẳn đơn đã gọi xe → lời lỗi hiện TRONG hộp, nút "Mở Huỷ đơn" thấy được, không bị thanh dưới che`, JSON.stringify(cn));
        if (THU_MUC_ANH) await tr.screenshot({ path: path.join(THU_MUC_ANH, `xoa_han_loi_${w}.png`) });
        await hopXoa.getByRole('button', { name: 'Mở Huỷ đơn' }).last().click();
        await tr.getByText(`Huỷ đơn ${dAha.code} — lý do (bắt buộc)`).waitFor();
        ghi(true, `D8 ${nhan} bấm "Mở Huỷ đơn" → mở hộp Huỷ đơn đúng đơn ${dAha.code}`);
        } catch (e) { ghi(false, `D0b ${nhan} D6–D8 dừng giữa chừng (hộp Xoá hẳn)`, String(e.message).split('\n')[0].slice(0, 260)); }
        // Xử lý sự cố (hộp thứ ba của Orders.jsx): nút cuối thấy được, không bị thanh dưới che
        await moDon(dAha);
        await hop.getByRole('button', { name: 'Xử lý sự cố' }).click();
        const hopSc = tr.locator('div[style*="position: fixed"]').filter({ hasText: 'Xử lý sự cố -' });
        await hopSc.waitFor();
        const csc = await chamDay(hopSc.getByRole('button', { name: 'Xác nhận', exact: true }));
        ghi(csc.bao && !csc.duoiNav, `D10 ${nhan} hộp "Xử lý sự cố": nút "Xác nhận" thấy được, không bị thanh dưới che`, JSON.stringify(csc));
        if (THU_MUC_ANH) await tr.screenshot({ path: path.join(THU_MUC_ANH, `xu_ly_su_co_${w}.png`) });
        // Kho (.kho-hop-nen z 60 · hộp xem ảnh to .xem-anh-nen 9995, vẽ vào body — ANH-XEM-1 thay .kho-anh-to) và Giao hàng (.gh-nen z 50): CHÈN đúng lớp thật vào trang thật (mở hộp thật cần luồng Kho / chuyến sống) rồi đo vùng đáy
        await tr.goto(goc + '/orders');
        await tr.locator('.bottom-nav').waitFor({ state: 'attached' });   // chờ thanh dưới được vẽ: chưa có nó thì "lớp phủ phủ cả đáy" xanh oan (K3)
        for (const [lop, trong, tenAnh] of [['kho-hop-nen', '<div class="kho-hop"><h4>Hộp Kho thử</h4><p>Nội dung hộp</p><button class="btn">Đóng</button></div>', 'kho'], ['gh-nen', '<div class="gh-chi-tiet"><b>Thẻ Giao hàng thử</b><button class="btn">Đóng</button></div>', 'giao_hang'], ['xem-anh-nen', '<span style="color:#fff">Ảnh hoá đơn thử</span>', 'xem_anh']]) {
          await tr.evaluate(([l, h]) => { const d = document.createElement('div'); d.className = l; d.id = 'thu-lop'; d.innerHTML = h; document.body.appendChild(d); }, [lop, trong]);
          const r = await tr.evaluate(() => {
            const o = document.getElementById('thu-lop');
            const nv = document.querySelector('.bottom-nav');
            if (!nv || getComputedStyle(nv).display === 'none') return null;   // thanh dưới ẩn: ≤ 768 px thì đỏ (không đo được), > 768 px thì đúng (không có gì để che)
            return [[0.5, 0.99], [0.1, 0.97], [0.9, 0.97], [0.5, 0.88]].map(([fx, fy]) => { const t = document.elementFromPoint(innerWidth * fx, innerHeight * fy); return !!t && (t === o || o.contains(t)) && !t.closest('.bottom-nav'); });
          });
          ghi(r ? r.every(Boolean) : w > 768, `D11 ${nhan} lớp .${lop} phủ cả vùng thanh dưới (4 điểm đáy đều thuộc lớp phủ, không điểm nào là thanh dưới)`, JSON.stringify(r));
          if (THU_MUC_ANH && ['kho', 'giao_hang'].includes(tenAnh)) await tr.screenshot({ path: path.join(THU_MUC_ANH, `${tenAnh}_${w}.png`) });
          await tr.evaluate(() => document.getElementById('thu-lop').remove());
        }
        if (w === 390) {   // K5: không có hộp thì thanh dưới bấm được
          await tr.goto(goc + '/orders');
          const g = await tr.locator('.bottom-nav-giua .tron').evaluate((e) => { const b = e.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!t && !!t.closest('.bottom-nav'); });
          ghi(g, `D9 ${nhan} (K5) không có hộp: nút tròn Bán hàng của thanh dưới vẫn bấm được (nằm trên)`, '');
        }
      } catch (e) { ghi(false, `D0 ${nhan} bước dừng giữa chừng`, String(e.message).split('\n')[0].slice(0, 260)); sap = 1; }
      await nc.close();
    }
    await trinh.close();
  } catch (e) {
    if (/Executable doesn't exist|playwright/i.test(String(e.message))) { process.stdout.write('  CHƯA KIỂM — không có Chromium / playwright: ' + String(e.message).split('\n')[0] + '\n'); process.exit(4); }
    ghi(false, 'D sập', String(e.stack || e).split('\n').slice(0, 2).join(' · ')); sap = 1;
  }
  process.exit(sap ? 1 : 0);
}

if (LA_CON) doThat(); else main().catch((e) => { console.error('BÀI THỬ SẬP:', e); process.exit(2); });
