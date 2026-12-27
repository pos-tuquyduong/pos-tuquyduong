#!/usr/bin/env node
/**
 * ═════════════════════════════════════════════════════════════════
 *  THỬ KHOP-TIEN-1 — bộ kiểm "một số tiền mọi nơi" (cong_cu/khop/): trọng tài tính tay đúng TỪNG luật tiền của sổ quyết định, và khung so / in /
 *  thoát / an toàn / bộ sinh theo hạt / rút gọn làm đúng việc. Tầng nhanh (43 đơn) và tầng đầy đủ (500 đơn) là LỆNH RIÊNG, không chạy ở đây (Q1 = B).
 * ═════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (gốc chưa có cong_cu/khop/). Chạy ở GỐC kho POS:   node cong_cu/thu_KHOPTIEN1.js
 *  [T] trọng tài — mỗi số mong đợi viết TAY trong tên ca (không chép công thức, K3); có bộ số đi qua phân số lẻ để bắt lỗi làm tròn.
 *  [K] khung — K1 an toàn (biến máy thật → từ chối, thoát 3, không dựng kho) · K2 dòng lệch đúng dạng · K3 dòng tổng + mã thoát · K4 so chéo hai nơi ·
 *      K5 luồng hợp lệ không bị báo lệch (một đơn thật trên máy chủ tạm) · K6 cùng hạt → cùng đơn · K7 rút gọn giữ đúng chỗ lệch, bỏ phần thừa ·
 *      K8 gói mẫu cho App KH (thư mục không rỗng → từ chối; số phải hiện lấy từ trọng tài kèm tên tiếng Việt) ·
 *      K9 nơi / số BẮT BUỘC vắng → hỏng (không im lặng bỏ qua); số đọc được mà không khai báo → hỏng · K10 ca CHẶN chỉ đúng khi 4xx + đúng mã lỗi
 *      của luật · K11 có lệch → thoát 1 · K12 nơi dựng tay (thao tác sau bán) số vắng → hỏng.
 * ═════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
const KHOP = path.join(GOC, 'cong_cu', 'khop');
let dat = 0, hong = 0;
const ca = (ten, dung, chiTiet = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${chiTiet ? ' — ' + chiTiet : ''}`); }
};
const bang = (ten, thuc, mong) => ca(ten, JSON.stringify(thuc) === JSON.stringify(mong), `ra ${JSON.stringify(thuc)}, mong ${JSON.stringify(mong)}`);
const chon = (o, khoa) => Object.fromEntries(khoa.map((k) => [k, o[k]]));

function trongTai() {
  console.log('[T] trọng tài');
  const T = require(path.join(KHOP, 'trong_tai.js'));
  const mon = (gia, sl, them = {}) => ({ gia, sl, loai: 'mon', h: 0, he_so: 1, gv: null, dot: null, ...them });

  // T1 · một phép %, nửa lên tới 1đ (Q2)
  bang('T1 15% của 38.250 = 5.737,5 → 5.738 (nửa lên)', T.pt(38250, 15), 5738);
  bang('T1 50% của 1.001 = 500,5 → 501', T.pt(1001, 50), 501);
  bang('T1 7% của 50.149 = 3.510,43 → 3.510', T.pt(50149, 7), 3510);

  // T2 · giá Giờ vàng
  bang('T2 Giờ vàng 20% của 38.250 → 30.600', T.giaGioVang(38250, { pt: 20 }), 30600);
  bang('T2 Giờ vàng "giá còn lại" trừ 8.000 trên 49.500 → 41.500', T.giaGioVang(49500, { tru: 8000 }), 41500);
  bang('T2 Giờ vàng trừ hết giá (≤ 0) → không có Giờ vàng', T.giaGioVang(30000, { tru: 30000 }), null);
  bang('T2 không mức → không có Giờ vàng', T.giaGioVang(38250, null), null);

  // T3 · luật B (đợt + hạng), giảm hạng làm tròn TỪNG LY rồi nhân số lượng (SUA-TIEN-1 Q4, chủ quán 23.12 — KHOP-TIEN-2b đổi từ theo dòng)
  bang('T3 hạng 15% từng ly 38.250: 5.737,5 → 5.738 × 3 = 17.214 (theo dòng sẽ ra 17.213)', T.giaLuatB(38250, 3, 15, null), { nen: 38250, dungDot: false, giamHang: 17214 });
  bang('T3 đợt 15% "+ Hạng" 7%: 29.500 → 25.075; hạng từng ly 1.755,25 → 1.755 × 2 = 3.510', T.giaLuatB(29500, 2, 7, { pt: 15, cong_hang: true }),
    { nen: 25075, dungDot: true, giamHang: 3510 });
  bang('T3 không tích "+ Hạng", đợt 30% (31.500) lợi hơn hạng 15% (38.250) → đợt', T.giaLuatB(45000, 1, 15, { pt: 30, cong_hang: false }), { nen: 31500, dungDot: true, giamHang: 0 });
  bang('T3 không tích "+ Hạng", hạng 15% (38.250) lợi hơn đợt 5% (42.750) → hạng', T.giaLuatB(45000, 1, 15, { pt: 5, cong_hang: false }), { nen: 45000, dungDot: false, giamHang: 6750 });
  bang('T3 không tích "+ Hạng", bằng nhau 38.250 = 38.250 → đợt', T.giaLuatB(45000, 1, 15, { pt: 15, cong_hang: false }), { nen: 38250, dungDot: true, giamHang: 0 });

  // T4 · giá từng dòng: Giờ vàng một dòng tắt hạng cả đơn; đợt và Giờ vàng — giá thấp hơn
  const k4 = T.giaCacDong([mon(38250, 1, { h: 15, gv: { pt: 20 } }), mon(45000, 1, { h: 15 })]);
  bang('T4 Giờ vàng dòng 1 → dòng 2 mất hạng: cuối 30.600 + 45.000, giảm hạng 0', k4.map((r) => [r.cuoi, r.giamHang, r.flash]), [[30600, 0, true], [45000, 0, true]]);
  bang('T4 đợt 15% (25.075) thấp hơn Giờ vàng trừ 2.000 (27.500) → đợt, không flash',
    T.giaCacDong([mon(29500, 1, { gv: { tru: 2000 }, dot: { pt: 15, cong_hang: true } })]).map((r) => [r.cuoi, r.giamDot, r.flash]), [[25075, 4425, false]]);
  bang('T4 Giờ vàng 20% (23.600) thấp hơn đợt 15% (25.075) → Giờ vàng',
    T.giaCacDong([mon(29500, 1, { gv: { pt: 20 }, dot: { pt: 15, cong_hang: true } })]).map((r) => [r.cuoi, r.giamGv, r.flash]), [[23600, 5900, true]]);
  bang('T4 dòng thẻ / nạp: đủ giá', T.giaCacDong([{ gia: 500000, sl: 1, loai: 'nap', h: 15 }]).map((r) => r.cuoi), [500000]);

  // T5 · mã hay hạng — lợi hơn cho khách; bằng nhau giữ hạng; dùng chung → cả hai
  const hai = [mon(38250, 2, { h: 15 })];   // hạng 15% của 76.500 = 11.475
  bang('T5 mã 10% (7.650) kém hạng (11.475) → giữ hạng, mã 0', chon(T.chonMaHayHang(hai, { loai: 'percent', gia_tri: 10 }), ['coHang', 'giamMa']), { coHang: true, giamMa: 0 });
  bang('T5 mã 20.000đ hơn hạng 11.475 → bỏ hạng, mã 20.000', chon(T.chonMaHayHang(hai, { loai: 'fixed', gia_tri: 20000 }), ['coHang', 'giamMa']), { coHang: false, giamMa: 20000 });
  bang('T5 mã 11.475đ bằng hạng → giữ hạng', chon(T.chonMaHayHang(hai, { loai: 'fixed', gia_tri: 11475 }), ['coHang', 'giamMa']), { coHang: true, giamMa: 0 });
  bang('T5 mã 10% dùng chung: trên 76.500 − 5.738 × 2 = 65.024 → 6.502,4 → 6.502', chon(T.chonMaHayHang(hai, { loai: 'percent', gia_tri: 10, dung_chung: true }), ['coHang', 'giamMa']),
    { coHang: true, giamMa: 6502 });
  bang('T5 mã 10% trần 5.000 (không hạng): 7.650 → 5.000', T.chonMaHayHang([mon(38250, 2)], { loai: 'percent', gia_tri: 10, tran: 5000 }).giamMa, 5000);

  // T6 · mã một món: ly giá cao nhất trong các dòng đủ điều kiện, trên giá MỘT ly đã giảm
  bang('T6 mã 20% một món, ứng viên 38.250 và 45.000 × 2 → ly 45.000 → 9.000',
    T.chonMaHayHang([mon(38250, 1), mon(45000, 2)], { loai: 'percent', gia_tri: 20, mot_mon: [0, 1] }).giamMa, 9000);
  bang('T6 mã 20% một món dùng chung với hạng 15%: ly 38.250 − 5.738 = 32.512 → 6.502,4 → 6.502',
    T.chonMaHayHang([mon(38250, 1, { h: 15 })], { loai: 'percent', gia_tri: 20, mot_mon: [0], dung_chung: true }).giamMa, 6502);
  bang('T6 mã 50.000đ một món, dòng 2 ly 38.250 (còn 76.500) → chỉ MỘT ly 38.250', T.chonMaHayHang([mon(38250, 2)], { loai: 'fixed', gia_tri: 50000, mot_mon: [0] }).giamMa, 38250);
  bang('T6 mã một món, giỏ chỉ có topping → chặn', T.tinhDon({ dong: [{ ...mon(5000, 1), loai: 'topping' }], ma: { loai: 'percent', gia_tri: 20, mot_mon: [0] } }).chan, 'ma_khong_co_mon');

  // T7 · voucher: tiền trước rồi %, theo món chỉ trên món đó, ship sau Ahamove
  bang('T7 [10%, 10.000đ] trên 50.005: 10.000 trước, rồi 10% của 40.005 = 4.000,5 → 4.001',
    T.apVoucher([{ loai: 'percent', gia_tri: 10 }, { loai: 'fixed', gia_tri: 10000 }], 50005, [50005], 0), { tung: [4001, 10000], giamMon: 14001, giamShip: 0 });
  bang('T7 voucher 30.000đ theo món dòng 2 (còn 20.000) → 20.000', T.apVoucher([{ loai: 'fixed', gia_tri: 30000, dong: [1] }], 50000, [30000, 20000], 0).tung, [20000]);
  bang('T7 voucher ship 15.000đ, phí sau Ahamove 12.000 → 12.000', T.apVoucher([{ loai: 'fixed', gia_tri: 15000, ship: true }], 50000, [50000], 12000),
    { tung: [12000], giamMon: 0, giamShip: 12000 });
  bang('T7 voucher ship 50% của 12.345 = 6.172,5 → 6.173', T.apVoucher([{ loai: 'percent', gia_tri: 50, ship: true }], 0, [], 12345).giamShip, 6173);

  // T8 · làm tròn tiền mặt (ngưỡng 500 / 501)
  bang('T8 có tài khoản 42.750 → lên 43.000, 250 vào ví', T.lamTron(42750, true), { lamTron: 250, tienLe: 'vao_vi' });
  bang('T8 vãng lai lẻ 500 (42.500) → xuống 42.000', T.lamTron(42500, false), { lamTron: -500, tienLe: null });
  bang('T8 vãng lai lẻ 501 (42.501) → lên 43.000, 499 chờ mã bill', T.lamTron(42501, false), { lamTron: 499, tienLe: 'cho' });
  bang('T8 tròn sẵn 43.000 → 0', T.lamTron(43000, true), { lamTron: 0, tienLe: null });
  bang('T8 đơn nạp / gift không làm tròn', T.lamTron(42750, true, true), { lamTron: 0, tienLe: null });

  // T9 · chia trả: tài khoản trước, quà trừ trước trong ví, ví mẹ sau ví mình; đơn có thẻ / nạp không trừ số dư
  bang('T9 100.000, ví 30.000 (quà 10.000) → trừ 30.000, quà 10.000, còn 70.000',
    T.chiaTra(100000, { kha_dung: 30000, qua: 10000 }, { tru_vi: true }, false), { truVi: 30000, truViMe: 0, quaDung: 10000, conLai: 70000 });
  bang('T9 ví 30.000 + ví mẹ 200.000 → mẹ trả 70.000, còn 0',
    T.chiaTra(100000, { kha_dung: 30000, kha_dung_me: 200000 }, { tru_vi: true, tru_vi_me: true }, false), { truVi: 30000, truViMe: 70000, quaDung: 0, conLai: 0 });
  bang('T9 đơn có thẻ → không trừ số dư', T.chiaTra(100000, { kha_dung: 30000 }, { tru_vi: true }, true), { truVi: 0, truViMe: 0, quaDung: 0, conLai: 100000 });
  bang('T9 đơn có thẻ mà đòi trừ tài khoản → chặn', T.tinhDon({ dong: [{ gia: 200000, sl: 1, loai: 'the', h: 0 }], khach: { tk: true, kha_dung: 300000 }, tra: { cach: 'tien_mat', tru_vi: true } }).chan,
    'don_chi_tien_that');

  // T10 · điểm: tiền trả thật, theo giá dòng × hệ số, làm tròn xuống MỘT lần
  const cac = [{ cuoi: 30000 }, { cuoi: 20000 }];
  const dong2 = [mon(30000, 1), mon(20000, 1, { he_so: 2 })];
  bang('T10 30.000 × 1 + 20.000 × 2, 10.000đ = 1 điểm → 7', T.diemDon({ cac, dong: dong2, tong: 50000, phiKhach: 0, quaDung: 0, per: 10000, flash: false }), 7);
  bang('T10 trừ quà 7.000: 43/50 × 7 = 6,02 → 6 (làm tròn từng dòng sẽ ra 5)', T.diemDon({ cac, dong: dong2, tong: 50000, phiKhach: 0, quaDung: 7000, per: 10000, flash: false }), 6);
  bang('T10 hệ số 1,5 trên 10.000 → 1,5 → 1', T.diemDon({ cac: [{ cuoi: 10000 }], dong: [mon(10000, 1, { he_so: 1.5 })], tong: 10000, phiKhach: 0, quaDung: 0, per: 10000, flash: false }), 1);
  bang('T10 phí giao không tính điểm: tổng 60.000 có phí 10.000 → 5', T.diemDon({ cac: [{ cuoi: 50000 }], dong: [mon(50000, 1)], tong: 60000, phiKhach: 10000, quaDung: 0, per: 10000, flash: false }), 5);
  bang('T10 đơn Giờ vàng → 0 điểm', T.diemDon({ cac, dong: dong2, tong: 50000, phiKhach: 0, quaDung: 0, per: 10000, flash: true }), 0);

  // T11 · cả đơn
  const t11a = T.tinhDon({ dong: [mon(38250, 1)], tra: { cach: 'tien_mat', khach_dua: 50000 } });
  bang('T11 vãng lai 38.250 tiền mặt, đưa 50.000 → tròn xuống −250, thu 38.000, trả lại 12.000',
    chon(t11a, ['tong', 'lam_tron', 'tien_le', 'tien_mat_thu', 'tra_lai', 'diem']), { tong: 38250, lam_tron: -250, tien_le: null, tien_mat_thu: 38000, tra_lai: 12000, diem: 0 });
  const t11b = T.tinhDon({ dong: [mon(38250, 3, { h: 15 })], khach: { tk: true, kha_dung: 0 }, tra: { cach: 'tien_mat' }, diem: { per: 10000 } });
  bang('T11 Kim Cương 3 × 38.250: giảm 17.214 → 97.536, tròn lên 464 vào ví, thu 98.000, 9 điểm',
    chon(t11b, ['giam_hang', 'tong', 'lam_tron', 'tien_le', 'tien_mat_thu', 'diem']), { giam_hang: 17214, tong: 97536, lam_tron: 464, tien_le: 'vao_vi', tien_mat_thu: 98000, diem: 9 });
  const t11c = T.tinhDon({ dong: [mon(45000, 1)], giao: { phi: 20000, giam_aha: 5000 }, vouchers: [{ loai: 'fixed', gia_tri: 10000, ship: true }], tra: { cach: 'ck' }, diem: { per: 10000 } });
  bang('T11 giao: phí 20.000 − Ahamove 5.000 − voucher ship 10.000 → khách trả phí 5.000, tổng 50.000 CK, 4 điểm (không tính phí)',
    chon(t11c, ['phi_khach', 'giam_ship', 'tong', 'chuyen_khoan', 'lam_tron', 'diem']), { phi_khach: 5000, giam_ship: 10000, tong: 50000, chuyen_khoan: 50000, lam_tron: 0, diem: 4 });
  bang('T11 Giờ vàng + mã % → chặn', T.tinhDon({ dong: [mon(38250, 1, { gv: { pt: 20 } })], ma: { loai: 'percent', gia_tri: 10 } }).chan, 'ma_phan_tram_trong_gio_vang');
  bang('T11 Giờ vàng + voucher % → chặn', T.tinhDon({ dong: [mon(38250, 1, { gv: { pt: 20 } })], vouchers: [{ loai: 'percent', gia_tri: 10 }] }).chan, 'voucher_phan_tram_trong_gio_vang');
  bang('T11 hai voucher % → chặn', T.tinhDon({ dong: [mon(38250, 1)], vouchers: [{ loai: 'percent', gia_tri: 10 }, { loai: 'percent', gia_tri: 5 }] }).chan, 'hai_voucher_phan_tram');
  bang('T11 [K5] đơn không giảm gì: tổng = tạm tính, không chặn', chon(T.tinhDon({ dong: [mon(29500, 2)], tra: { cach: 'ck' } }), ['tong', 'giam_hang', 'giam_ma', 'chan']),
    { tong: 59000, giam_hang: 0, giam_ma: 0, chan: undefined });

  // T12 · App xét voucher mềm
  const t12 = T.tinhDonMem({ dong: [mon(50000, 1)], vouchers: [{ loai: 'percent', gia_tri: 10 }, { loai: 'percent', gia_tri: 5 }], tra: { cach: 'ck' } });
  bang('T12 App hai voucher % → giữ cái đầu: giảm 5.000, tổng 45.000', [t12.voucher_tung, t12.tong], [[5000], 45000]);
  bang('T12 App Giờ vàng + mã % → bỏ mã, vẫn đặt: 30.600', T.tinhDonMem({ dong: [mon(38250, 1, { gv: { pt: 20 } })], ma: { loai: 'percent', gia_tri: 10 }, tra: { cach: 'ck' } }).tong, 30600);
  // soát vòng 3 (S307): hai luật mềm XẾP CHỒNG — bỏ mã % rồi bỏ voucher %, không quay lại mã. 38.250 × 80% = 30.600, không chặn
  bang('T12 App Giờ vàng + mã % + voucher % → bỏ cả hai, vẫn đặt: 30.600, không chặn', chon(T.tinhDonMem({ dong: [mon(38250, 1, { gv: { pt: 20 } })],
    ma: { loai: 'percent', gia_tri: 10 }, vouchers: [{ loai: 'percent', gia_tri: 10 }], tra: { cach: 'ck' } }), ['tong', 'giam_ma', 'giam_voucher', 'chan']),
    { tong: 30600, giam_ma: 0, giam_voucher: 0, chan: undefined });

  // T13–T15 · sau bán
  bang('T13 mã bill: 7 điểm × hệ số 1,5 → 10,5 → 10', T.diemMaBill(7, 1.5), 10);
  bang('T13 mã bill hệ số 1 → giữ 7', T.diemMaBill(7), 7);
  bang('T14 hoàn 60.000 / 121.500 của 10 điểm = 4,94 → thu 5 (làm tròn lên)', T.diemThuKhiHoan(10, 60000, 121500, 10), 5);
  bang('T14 [K5] điểm đang có 3 < 5 → thu 3, không âm', T.diemThuKhiHoan(10, 60000, 121500, 3), 3);
  bang('T14 hoàn hết 121.500 → thu đủ 10', T.diemThuKhiHoan(10, 121500, 121500, 10), 10);
  bang('T15 huỷ đơn có tài khoản: ví 20.000 + tiền mặt 43.000 (250 đã vào ví) → vào TK 62.750',
    T.tienHuy({ truVi: 20000, truViMe: 0, tienMatThu: 43000, lamTron: 250, tienLe: 'vao_vi', chuyenKhoan: 0, coTk: true }), { vaoTk: 62750, tienMat: 0 });
  bang('T15 huỷ đơn vãng lai đã thu 38.000 (tròn xuống) → trả tiền mặt 38.000',
    T.tienHuy({ truVi: 0, truViMe: 0, tienMatThu: 38000, lamTron: -250, tienLe: null, chuyenKhoan: 0, coTk: false }), { vaoTk: 0, tienMat: 38000 });
}

function khung() {
  console.log('[K] khung so / in / sinh');
  const S = require(path.join(KHOP, 'so.js'));
  // K2 · dòng lệch đúng dạng, đọc được
  const k2 = S.soMong('D07 quầy', { 'giỏ quầy': { tong: 45000 }, 'tờ in quầy': { tong: 45500 } }, { tong: 45000 });
  bang('K2 một dòng lệch: "✗ D07 quầy · Tổng phải trả · giỏ quầy 45.000đ · tờ in quầy 45.500đ · trọng tài 45.000đ", 2 phép', k2,
    { phep: 2, hong: ['✗ D07 quầy · Tổng phải trả · giỏ quầy 45.000đ · tờ in quầy 45.500đ · trọng tài 45.000đ'] });
  bang('K2 số âm và điểm: "−250đ", "7 điểm"', [S.donVi('lam_tron', -250), S.donVi('diem', 7)], ['−250đ', '7 điểm']);
  bang('K2 nơi KHÔNG có khoá đại lượng → không so (0 phép); có khoá mà vắng số → hỏng (K12)', S.soMong('X', { 'bill': {} }, { tong: 1, diem: 1 }), { phep: 0, hong: [] });
  bang('K2 nơi in chữ không phải số → HỎNG', S.soMong('X', { 'bill': { tong: 'abc' } }, { tong: 1 }).hong.length, 1);
  // K4 · hai nơi khớp nhau nhưng lệch trọng tài vẫn hỏng; khớp hết thì không
  bang('K4 hai nơi cùng 101 mà trọng tài 100 → hỏng', S.soMong('X', { a: { tong: 101 }, b: { tong: 101 } }, { tong: 100 }).hong.length, 1);
  bang('K4 [K5] mọi nơi = trọng tài → 0 dòng lệch', S.soMong('X', { a: { tong: 100, diem: 3 }, b: { tong: 100 } }, { tong: 100, diem: 3 }), { phep: 3, hong: [] });
  bang('K4 số mong suy từ trọng tài: thanh toán = tổng + làm tròn; ví đổi = −trừ ví + lẻ vào ví',
    chon(S.mong({ tong: 42750, lam_tron: 250, tien_le: 'vao_vi', tru_vi: 20000, dong: [{ cuoi: 62750 }] }, null), ['thanh_toan', 'vi_doi', 'tien_mon', 'phi_goc']),
    { thanh_toan: 43000, vi_doi: -19750, tien_mon: 62750, phi_goc: 0 });
  // K9 · nơi / số bắt buộc: vắng thì HỎNG (soát vòng 1 — bill App rỗng từng xanh)
  const bb = (noi) => Object.defineProperty(noi, '_batBuoc', { value: { 'bill trong App': ['tong', 'tien_mon'] }, enumerable: false });
  bang('K9 nơi bắt buộc vắng → "✗ X · Thiếu nơi · bill trong App không đọc được"', S.soMong('X', bb({}), { tong: 100 }).hong,
    ['✗ X · Thiếu nơi · bill trong App không đọc được']);
  // K9 · KHAI BÁO (soát vòng 2): số / nơi đọc được mà không khai = HỎNG; "k?" bắt buộc khi trọng tài mong ≠ 0
  bang('K9 nơi đọc được mà không khai → "Chưa khai báo · a: (cả nơi)"', S.soMong('X', bb({ 'bill trong App': { tong: 100, tien_mon: 90 }, a: { tong: 100 } }),
    { tong: 100, tien_mon: 90 }).hong, ['✗ X · Chưa khai báo · a: (cả nơi) (doc_noi.js batBuoc)']);
  bang('K9 số đọc được mà không khai → "Chưa khai báo · bill trong App: diem"', S.soMong('X', bb({ 'bill trong App': { tong: 100, tien_mon: 90, diem: 3 } }),
    { tong: 100, tien_mon: 90, diem: 3 }).hong, ['✗ X · Chưa khai báo · bill trong App: diem (doc_noi.js batBuoc)']);
  const bq = (noi) => Object.defineProperty(noi, '_batBuoc', { value: { 'màn khách cảm ơn': ['tru_vi', 'tra_lai?'] }, enumerable: false });
  bang('K9 "tra_lai?" vắng khi trọng tài mong trả lại 21.000đ → "Thiếu số · màn khách cảm ơn: Trả lại khách"',
    S.soMong('X', bq({ 'màn khách cảm ơn': { tru_vi: 0 } }), { tru_vi: 0, tra_lai: 21000 }).hong, ['✗ X · Thiếu số · màn khách cảm ơn: Trả lại khách']);
  bang('K9 [K5] "tra_lai?" vắng khi trọng tài mong 0 (chuyển khoản, đưa vừa đủ) → không hỏng, 1 phép bắt buộc',
    S.soMong('X', bq({ 'màn khách cảm ơn': { tru_vi: 0 } }), { tru_vi: 0, tra_lai: 0 }), { phep: 2, hong: [] });
  const bv = (noi) => Object.defineProperty(noi, '_batBuoc', { value: { 'tờ in quầy': ['tong', 'vi_doi?tien_le_vi'] }, enumerable: false });
  bang('K9 "vi_doi?tien_le_vi" vắng khi trọng tài mong tiền lẻ vào ví 250đ → "Thiếu số · tờ in quầy: Ví đổi"',
    S.soMong('X', bv({ 'tờ in quầy': { tong: 100 } }), { tong: 100, vi_doi: -19750, tien_le_vi: 250 }).hong, ['✗ X · Thiếu số · tờ in quầy: Ví đổi']);
  bang('K9 [K5] "vi_doi?tien_le_vi" vắng khi trả ví mà KHÔNG có tiền lẻ (ví đổi ≠ 0, tiền lẻ 0) → không hỏng',
    S.soMong('X', bv({ 'tờ in quầy': { tong: 100 } }), { tong: 100, vi_doi: -20000, tien_le_vi: 0 }), { phep: 2, hong: [] });
  // K12 · nơi DỰNG TAY (không _batBuoc — thao tác sau bán): số đã đặt mà vắng = HỎNG (soát vòng 3: trả lời nhập mã bỏ tien_thua vẫn xanh)
  bang('K12 nơi dựng tay có số vắng → "✗ X · Thiếu số · trả lời nhập mã: Tiền vào ví"',
    S.soMong('X', { 'trả lời nhập mã': { tien_ve_vi: undefined, diem_doi: 3 } }, { tien_ve_vi: 500, diem_doi: 3 }).hong, ['✗ X · Thiếu số · trả lời nhập mã: Tiền vào ví']);
  bang('K12 [K5] nơi dựng tay đủ số, khớp → 0 dòng lệch', S.soMong('X', { 'trả lời nhập mã': { tien_ve_vi: 0, diem_doi: 3 } }, { tien_ve_vi: 0, diem_doi: 3 }).hong, []);
  const TU = require(path.join(KHOP, 'doc_noi.js')).tuTo;
  bang('K9 tờ in: "Tiền lẻ cộng vào ví +250đ" → 250 · "Số dư ví sau đơn 30.250đ" − ví trước 50.000 → ví đổi −19.750 · "Tiền thừa +500đ — nhập mã…" → 500 · vắng → 0',
    [chon(TU([{ khoa: 'tien_le_vi', tien: '+250đ' }, { khoa: 'so_du_vi', tien: '30.250đ' }], 50000), ['tien_le_vi', 'vi_doi', 'tien_thua']),
      chon(TU([{ khoa: 'tien_thua', ten: 'Tiền thừa +500đ — nhập mã bill trong App trước 10:05', tien: '' }]), ['tien_le_vi', 'vi_doi', 'tien_thua'])],
    [{ tien_le_vi: 250, vi_doi: -19750, tien_thua: 0 }, { tien_le_vi: 0, vi_doi: undefined, tien_thua: 500 }]);
  const DT = require(path.join(KHOP, 'doc_noi.js')).diemTo;
  bang('K9 điểm tờ in: khách "Cộng đơn này +8" → 8; có mục mà không dòng cộng → 0; không mục → vắng; vãng lai ô mã "+1.250 điểm" → 1250; không ô → vắng',
    [DT({ diem: [{ khoa: 'tieu_de_diem', tien: '' }, { khoa: 'diem_cong', tien: '+8' }] }, {}), DT({ diem: [{ khoa: 'tieu_de_diem', tien: '' }] }, {}), DT({ diem: [] }, {}),
      DT({ ma_diem: { chu: 'MÃ NHẬN ĐIỂM +1.250 điểm' } }, null), DT({ ma_diem: null }, null)], [8, 0, undefined, 1250, undefined]);
  bang('K9 số bắt buộc vắng → "✗ X · Thiếu số · bill trong App: Tiền món (sau giảm từng dòng)"',
    S.soMong('X', bb({ 'bill trong App': { tong: 100, tien_mon: undefined } }), { tong: 100 }).hong, ['✗ X · Thiếu số · bill trong App: Tiền món (sau giảm từng dòng)']);
  bang('K9 [K5] đủ nơi đủ số, khớp → 0 dòng lệch, 2 phép bắt buộc + 2 phép so', S.soMong('X', bb({ 'bill trong App': { tong: 100, tien_mon: 90 } }), { tong: 100, tien_mon: 90 }),
    { phep: 4, hong: [] });
  const B = require(path.join(KHOP, 'doc_noi.js')).batBuoc;
  const bApp = B({ ma: 'A1', tinh: null }, { sdt: '1' }), bLe = B({ tinh: {} }, null);
  ca('K9 đơn App có khách: bắt buộc đủ năm nơi App + sổ ví + sổ điểm + tờ in + báo cáo',
    ['báo giá App', 'đặt đơn App', 'danh sách đơn App', 'bill trong App', 'món trong App', 'sổ ví', 'sổ điểm', 'tờ in quầy', 'hoá đơn máy chủ', 'báo cáo ngày', 'đơn đã ghi'].every((n) => bApp[n])
    && bApp['bill trong App'].includes('diem') && bApp['đơn đã ghi'].includes('giam_tong'));
  ca('K9 đơn quầy khách lẻ: không đòi sổ ví / sổ điểm / nơi App, giỏ không đòi điểm', !bLe['sổ ví'] && !bLe['bill trong App'] && !bLe['giỏ quầy'].includes('diem'));
  // K10 · chặn đúng = đúng mã lỗi của luật (500 / hết kho / mã khác KHÔNG tính là chặn đúng)
  ca('K10 VOUCHER_PHAN_TRAM_HAI đúng mã → chặn đúng', S.chanDung(S.MA_CHAN.hai_voucher_phan_tram, { status: 400, code: 'VOUCHER_PHAN_TRAM_HAI' }));
  ca('K10 mã khác (HET_KHO) → KHÔNG phải chặn đúng', !S.chanDung(S.MA_CHAN.hai_voucher_phan_tram, { status: 400, code: 'HET_KHO' }));
  ca('K10 lỗi 500 không mã → KHÔNG phải chặn đúng', !S.chanDung(S.MA_CHAN.hai_voucher_phan_tram, { status: 500, error: 'Lỗi máy chủ' }));
  ca('K10 lỗi cũ chưa có mã: đúng câu "Giờ vàng … kiểu %" → chặn đúng; câu khác → không',
    S.chanDung(S.MA_CHAN.ma_phan_tram_trong_gio_vang, { error: 'Đang Giờ vàng — chỉ dùng được voucher/giảm giá kiểu TIỀN, không dùng kiểu %.' })
    && !S.chanDung(S.MA_CHAN.ma_phan_tram_trong_gio_vang, { error: 'Lỗi máy chủ' }));
  ca('K10 luật chưa biết mã (null) → không bao giờ tính là chặn đúng', !S.chanDung(S.MA_CHAN.don_chi_tien_that, { status: 400, code: 'GIFT_TRA_TIEN_THAT' }));
  // K3 · dòng tổng đúng mẫu bộ kiểm đọc
  const tong = S.dongTong(43, 4325, 0, 12.34);
  bang('K3 dòng tổng', tong, 'Khớp tiền: 43 đơn · 4325 phép · 0 chỗ hỏng · 12.3 s');
  ca('K3 dòng tổng khớp mẫu bộ kiểm "<n> phép · <k> chỗ hỏng"', /\d+ phép · \d+ chỗ hỏng/.test(tong));
  bang('K3 đại lượng của dòng lệch (khoá rút gọn)', S.daiLuong('✗ D07 quầy · Tổng phải trả · giỏ quầy 45.000đ · trọng tài 45.000đ'), 'Tổng phải trả');

  // K6 · cùng hạt → cùng đơn (máy nào cũng vậy); khác hạt → khác
  const G = require(path.join(KHOP, 'sinh.js'));
  const r = G.boSo(7);
  bang('K6 mulberry32 hạt 7: ba số đầu cố định', [r(), r(), r()].map((x) => Math.floor(x * 1e6)), [11704, 61958, 976907]);
  const a = JSON.stringify(G.sinh(40, 7).map((d) => d.chon)), b = JSON.stringify(G.sinh(40, 7).map((d) => d.chon));
  ca('K6 sinh(40, hạt 7) hai lần → y hệt', a === b);
  ca('K6 hạt 8 → khác hạt 7', JSON.stringify(G.sinh(40, 8).map((d) => d.chon)) !== a);
  const ds = G.sinh(300, 7).map((d) => d.chon);
  ca('K6 300 đơn có đủ tổ hợp hiếm: Giờ vàng + đợt + voucher cùng đơn, ví + quà, mã một món, cả hai kênh',
    ds.some((c) => c.gv && c.dot && c.vc) && ds.some((c) => c.vi && c.qua) && ds.some((c) => c.ma && c.ma.mot_mon) && ds.some((c) => c.kenh === 'ca_hai'));
  // K8 · gói mẫu App KH
  const X = require(path.join(KHOP, 'xuat_mau_app.js'));
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khoptien1_xuat_'));
  fs.writeFileSync(path.join(thuMuc, 'cu.json'), '{}');
  let tuChoi = false;
  try { X.chuanBi(thuMuc); } catch { tuChoi = true; }
  ca('K8 thư mục xuất đã có file → từ chối (không trộn mẫu cũ)', tuChoi);
  fs.rmSync(thuMuc, { recursive: true, force: true });
  bang('K8 số phải hiện: tong 42.750 "Tổng phải trả", dòng 1 cuối 42.750', (({ tong, dong }) => ({ tong, dong }))(X.phaiHien({ tong: 42750, dong: [{ goc: 45000, gv: null, dot: null, giam_hang: 2250, cuoi: 42750 }] })),
    { tong: { ten: 'Tổng phải trả', so: 42750 }, dong: [{ goc: 45000, gia_gio_vang: null, gia_dot: null, giam_hang: 2250, cuoi: 42750 }] });
  ca('K6 mã một món luôn có món đó trong giỏ', ds.every((c) => !(c.ma && c.ma.mot_mon) || c.gio.some((g) => g.mon === c.ma.mot_mon)));
}

async function rutGon() {
  // K7 · rút gọn: "lệch" giả = giỏ có ly B kèm topping; bản nhỏ nhất phải còn đúng thứ đó, bỏ mọi ưu đãi / dòng / số lượng thừa
  const G = require(path.join(KHOP, 'sinh.js'));
  const to = { gio: [{ mon: 'A', sl: 3, co: 1 }, { mon: 'B', sl: 2, tp: 'T2', phan: 2 }, { mon: 'C', sl: 2 }], kenh: 'ca_hai', khach: 'co', hang: 'kc', vi: 50000, qua: 10000,
    cachQuay: 'tien_mat', dua: 500000, cachApp: 'vi_qr', gv: { pt: 20 }, dot: { pt: 15, cong_hang: true }, ma: { loai: 'fixed', gia_tri: 15000 }, vc: [{ loai: 'fixed', gia_tri: 10000 }] };
  let lan = 0;
  const nho = await G.rutGon(to, async (d) => { lan++; return d.gio.some((g) => g.mon === 'B' && g.topping); });
  bang('K7 rút gọn còn đúng ly B (1 ly) + topping, bỏ Giờ vàng / đợt / mã / voucher / quà / hạng / tiền đưa, một kênh',
    { gio: nho.gio, bo: ['gv', 'dot', 'ma', 'vc', 'qua', 'hang', 'dua'].filter((k) => nho[k]), haiKenh: nho.kenh === 'ca_hai' },
    { gio: [{ mon: 'B', sl: 1, tp: 'T2', phan: 2 }], bo: [], haiKenh: false });
  const giuNguyen = await G.rutGon(to, async () => false);
  ca('K7 [K5] không bản nhỏ nào còn lệch → giữ nguyên đơn', JSON.stringify(giuNguyen) === JSON.stringify(to));
  ca('K7 rút gọn có trần số lần thử (không chạy mãi)', lan > 0 && lan < 400, `${lan} lần`);
}

function chayLenh(thamSo, env) {
  return spawnSync(process.execPath, [path.join(KHOP, 'chay.js'), ...thamSo], { cwd: GOC, encoding: 'utf8', timeout: 120000, env });
}

function anToanVaThoat() {
  console.log('[K] chạy thật (một máy chủ tạm mỗi lệnh)');
  // K1 · biến của máy thật → từ chối TRƯỚC khi dựng gì (không thư mục kho tạm mới), thoát 3
  const rieng = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khoptien1_k1_'));   // thư mục tạm RIÊNG của tiến trình con — lần chạy song song không làm lệch đếm
  const truoc = 0;
  const k1 = chayLenh([], { ...process.env, TMPDIR: rieng, TURSO_DATABASE_URL: 'libsql://khong-phai-may-that.invalid' });
  const sau = fs.readdirSync(rieng).length;
  fs.rmSync(rieng, { recursive: true, force: true });
  ca('K1 biến máy thật → TỪ CHỐI, thoát 3', k1.status === 3 && /TỪ CHỐI/.test(k1.stdout + k1.stderr), `thoát ${k1.status}: ${(k1.stdout + k1.stderr).slice(0, 200)}`);
  ca('K1 từ chối thì không tạo kho tạm', sau === truoc, `${truoc} → ${sau}`);
  // K3 · sập → thoát 2 + dòng "SẬP"
  const k3 = chayLenh(['--chon', '{hong'], process.env);
  ca('K3 sập (bộ chọn hỏng) → thoát 2, in "Khớp tiền: SẬP"', k3.status === 2 && /Khớp tiền: SẬP/.test(k3.stdout), `thoát ${k3.status}: ${k3.stdout.slice(-200)}`);
  // K5 · một đơn hợp lệ không ưu đãi (vãng lai, chuyển khoản) → mọi nơi khớp trọng tài, thoát 0
  const k5 = chayLenh(['--chon', JSON.stringify({ gio: [{ mon: 'C', sl: 1 }], kenh: 'quay', khach: 'le', cachQuay: 'payos', cachApp: 'qr' })], process.env);
  const m = /Khớp tiền: 1 đơn · (\d+) phép · 0 chỗ hỏng/.exec(k5.stdout);
  ca('K5 đơn quầy vãng lai 29.500 chuyển khoản → 0 chỗ hỏng, thoát 0', k5.status === 0 && !!m, `thoát ${k5.status}: ${k5.stdout.slice(-300)}`);
  ca('K5 đơn đó thật sự được so (≥ 40 phép: mọi nơi + 21 bất biến)', !!m && Number(m[1]) >= 40, m ? `${m[1]} phép` : 'không có dòng tổng');
  // K11 · CÙNG đơn, trọng tài cố ý lệch 1đ (--thu-lech 1) → dòng ✗ "Tổng phải trả … trọng tài 29.501đ" + thoát 1 (có lệch mà thoát 0 = xanh oan)
  const k11 = chayLenh(['--chon', JSON.stringify({ gio: [{ mon: 'C', sl: 1 }], kenh: 'quay', khach: 'le', cachQuay: 'payos', cachApp: 'qr' }), '--thu-lech', '1'], process.env);
  ca('K11 có lệch → dòng "✗ … · Tổng phải trả · … trọng tài 29.501đ" và thoát 1', k11.status === 1 && /✗ [^\n]*· Tổng phải trả · [^\n]*trọng tài 29\.501đ/.test(k11.stdout),
    `thoát ${k11.status}: ${k11.stdout.slice(-300)}`);
}

(async () => {
  if (!fs.existsSync(path.join(KHOP, 'trong_tai.js'))) {
    console.log('  ✗ chưa có cong_cu/khop/ (trọng tài, khung so, bộ sinh)');
    console.log(`\nKHOP-TIEN-1: 0 đạt · 1 hỏng`);
    process.exit(1);
  }
  trongTai();
  khung();
  await rutGon();
  anToanVaThoat();
  console.log(`\nKHOP-TIEN-1: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.log('  ✗ bài thử sập: ' + (e && e.stack || e)); console.log(`\nKHOP-TIEN-1: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
