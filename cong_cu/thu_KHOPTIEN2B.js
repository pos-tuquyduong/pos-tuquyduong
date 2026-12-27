#!/usr/bin/env node
/**
 * ═════════════════════════════════════════════════════════════════
 *  THỬ KHOP-TIEN-2b — khớp tiền vòng hai: đơn sàn (món lẻ, combo, sửa giá, giảm quán, huỷ), đơn còn thiếu của kế hoạch, sáu nơi đọc mới, số tiền trong mã QR.
 * ═════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (gốc chưa có don_2b.js; bộ cũ ra 228 chỗ hỏng). Chạy ở GỐC kho POS:   node cong_cu/thu_KHOPTIEN2B.js
 *  Q  số tiền nằm trong chuỗi QR · S trọng tài đơn sàn, số TÍNH TAY · M số mong mới · C chạy thật cả tầng nhanh: PHẢI 0 chỗ hỏng (từ đợt này không còn "lệch đã biết")
 *  Số ca CỐ ĐỊNH, viết tay.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.resolve(__dirname, '..'), KHOP = path.join(__dirname, 'khop');
let dat = 0, hong = 0;
const ca = (ten, dung, chiTiet = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${chiTiet ? ' — ' + String(chiTiet).slice(0, 700) : ''}`); } };
const bang = (ten, ra, mong) => ca(ten, JSON.stringify(ra) === JSON.stringify(mong), `ra ${JSON.stringify(ra)}, mong ${JSON.stringify(mong)}`);
const CHI = process.argv.includes('--chi') ? process.argv[process.argv.indexOf('--chi') + 1] : null;   // đột biến: chạy ít đơn cho nhanh

function tinh() {
  const { tienTrongQr } = require(path.join(KHOP, 'bang_noi.js'));
  const T = require(path.join(KHOP, 'trong_tai.js')), S = require(path.join(KHOP, 'so.js'));
  const { tinhDonSan, giaSan, phanNghin, chia } = require(path.join(KHOP, 'trong_tai_san.js'));
  // Q — chuỗi QR tự dựng: thẻ 00, 38 (nội dung bên trong có chữ "5405" để bẫy cách tìm bằng regex), 53, 54, 58
  const the = (so, chu) => so + String(chu.length).padStart(2, '0') + chu;
  const qr = (tien) => the('00', '01') + the('38', '0010A00000072754059999912') + the('53', '704') + (tien == null ? '' : the('54', String(tien))) + the('58', 'VN');
  bang('Q1 QR 29.500đ → 29500 (không nhầm "5405…" nằm trong số tài khoản)', tienTrongQr(qr(29500)), 29500);
  bang('Q2 không có QR (null) → 0', tienTrongQr(null), 0);
  ca('Q3 QR không ghi số tiền → NaN = hỏng', Number.isNaN(tienTrongQr(qr(null))));
  ca('Q4 chuỗi hỏng (độ dài không phải số) → NaN', Number.isNaN(tienTrongQr('00xx01')));

  // S — tính tay
  bang('S1 giá sàn +25 %: 38.250 → 47.812,5 → 48.000 · 45.000 → 56.250 → 56.000 · 5.000 → 6.250 → 6.000', [38250, 45000, 5000].map((g) => giaSan(g, 250)), [48000, 56000, 6000]);
  bang('S2 mép nửa nghìn: 1.200 + 25 % = 1.500 → 2.000; 1.199 + 25 % = 1.498,75 → 1.000', [giaSan(1200, 250), giaSan(1199, 250)], [2000, 1000]);
  bang('S3 phí 4,5 % của 111 = 4,995 → 5; 5 % của 10 = 0,5 → 1; 5 % của 9 = 0,45 → 0', [phanNghin(111, 45), phanNghin(10, 50), phanNghin(9, 50)], [5, 1, 0]);
  bang('S4 chia 59.000 cho 35.000 + 25.000 + 10.000: 29.500 + 21.071 + 8.428 = 58.999 → 1đ lẻ vào món đắt nhất', chia(59000, [35000, 25000, 10000]), [29501, 21071, 8428]);
  bang('S5 hai món bằng giá, lẻ 1đ vào món đứng trước', chia(75001, [45000, 45000]), [37501, 37500]);
  const K1 = { gia: 59000, rieng: null, le: [38250, 29500], chenh: [0, 0] };
  const g = tinhDonSan({ cong: 250, phi: 250, thue: 45, giam: 15000, gio: [{ combo: K1, sl: 2, giaSua: null, topping: [[], []] }, { gia: 29500, sl: 1, giaSua: null, topping: [[]] }] });
  bang('S6 combo 74.000 × 2 + món C 37.000 = 185.000; giảm 15.000 → 170.000; phí 46.250; thuế 8.325; về 115.425', [g.kenh, g.tong, g.phi, g.thue, g.ve, g.combo], [185000, 170000, 46250, 8325, 115425, 148000]);
  const s = tinhDonSan({ cong: 250, phi: 250, thue: 45, giam: 0, gio: [{ combo: { ...K1, chenh: [9500, 0] }, sl: 1, giaSua: 60000, topping: [[{ gia: 5000, phan: 2 }], []] }] });
  bang('S7 sửa giá cả combo 60.000: đã gồm chênh (không cộng 12.000 nữa), topping 6.000 × 2 cộng riêng', [s.kenh, s.combo, s.dong.map((d) => d.gia)], [72000, 60000, [33875, 6000, 26125]]);
  const r = tinhDonSan({ cong: 230, phi: 235, thue: 45, giam: 0, gio: [{ combo: { ...K1, rieng: 69000, chenh: [9500, 0] }, sl: 1, giaSua: null, topping: [[], []] }] });
  bang('S8 giá riêng 69.000 giữ nguyên (không cộng %), chênh 9.500 + 23 % = 11.685 → 12.000', [r.kenh, r.phi, r.thue, r.ve], [81000, 19035, 3645, 58320]);

  // M — số mong mới
  const dong = [{ gia: 38250, sl: 1, h: 0, loai: 'mon', he_so: 1 }, { gia: 45000, sl: 1, h: 0, loai: 'mon', he_so: 1 }];
  const kh = { tk: true, kha_dung: 20000, qua: 20000, kha_dung_me: 0 };
  const a = T.tinhDon({ dong, khach: kh, tra: { cach: 'ck' }, diem: { per: 10000 } });
  bang('M1 có quà 20.000, trả chuyển khoản: cộng thật 8 điểm, giỏ hứa 6 (trừ sẵn quà)', [a.diem, a.diem_du_kien], [8, 6]);
  const b = T.tinhDon({ dong, khach: { ...kh, qua: 0, kha_dung: 500000 }, tra: { cach: 'tien_mat', tru_vi: true, khach_dua: 500000 }, diem: { per: 10000 } });
  bang('M2 tài khoản trả đủ → trả lại khách 0 dù có gõ khách đưa', [b.tra_lai, b.con_lai, b.tru_vi], [0, 0, 83250]);
  const c = T.tinhDon({ dong, khach: { ...kh, qua: 0, kha_dung: 10000, kha_dung_me: 50000 }, tra: { cach: 'ck', tru_vi: true, tru_vi_me: true }, diem: { per: 10000 } });
  const mc = S.mong(c, null, { co_kh: true, vi: 10000, cach_man: 'payos' });
  bang('M3 ví con 10.000 + ví mẹ 50.000: báo cáo ghi chung 60.000, QR đòi 23.250, số dư App còn 0', [mc.tru_vi_ca, mc.qr_tien, mc.vi_con], [60000, 23250, 0]);
  bang('M4 trả chuyển khoản tay → không nơi nào được có QR', S.mong(c, null, { co_kh: true, vi: 10000, cach_man: 'ck_tay' }).qr_tien, 0);
  bang('M5 bốn voucher khi tối đa ba → chặn; App bỏ cái thứ tư (khách trả 83.250 − 6.000)', [T.tinhDon({ dong, vouchers: [1, 2, 3, 4].map((x) => ({ loai: 'fixed', gia_tri: x * 1000 })) }).chan,
    T.tinhDonMem({ dong, vouchers: [1, 2, 3, 4].map((x) => ({ loai: 'fixed', gia_tri: x * 1000 })) }).tong], ['qua_so_voucher', 77250]);
  bang('M6 bill trong Giờ vàng in giá niêm yết + một dòng giảm; món trong App luôn giá niêm yết', (() => {
    const t = T.tinhDon({ dong: [{ ...dong[0], gv: { pt: 20 } }, dong[1]], tra: { cach: 'ck' } }), m = S.mong(t, null, {});
    return [m.tien_mon, m._noi?.['cây tờ in']?.tien_mon, m._noi?.['cây tờ lưu']?.tien_mon, m._noi?.['món trong App']?.tien_mon];
  })(), [75600, 83250, 83250, 83250]);
}

function chayThat() {
  const r = spawnSync(process.execPath, [path.join(KHOP, 'chay.js'), ...(CHI ? ['--chi', CHI] : [])], { cwd: GOC, encoding: 'utf8', timeout: 115000, maxBuffer: 1 << 26 });
  const ra = String(r.stdout || ''), t = /Khớp tiền: (\d+) đơn · (\d+) phép · (\d+) chỗ hỏng/.exec(ra);
  const xau = ra.split('\n').filter((l) => l.startsWith('✗'));
  ca(`C1 chạy thật ${CHI ? CHI : 'cả tầng nhanh'} → có dòng tổng, thoát 0, 0 chỗ hỏng`, r.status === 0 && !!t && t[3] === '0', `thoát ${r.status} · ${xau.slice(0, 5).join(' | ') || ra.slice(-300) + String(r.stderr).slice(-300)}`);
  if (!CHI) ca('C2 đủ 109 đơn, ít nhất 47.000 phép (bớt đơn / bớt nơi đọc thì đỏ)', !!t && t[1] === '109' && Number(t[2]) >= 47000, t && t[0]);
}

(async () => {
  if (!fs.existsSync(path.join(KHOP, 'don_2b.js'))) { ca('có cong_cu/khop/don_2b.js', false, 'gốc chưa có KHOP-TIEN-2b'); } else { tinh(); chayThat(); }
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
})();
