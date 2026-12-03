#!/usr/bin/env node
process.env.TZ = 'UTC';   // như Render: mọi giờ trả ra vẫn phải là giờ VN
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ NGHI-LE-1 — giờ mở cửa: nghỉ "từ ngày – đến ngày", "ngày giờ đặc biệt", báo trước N ngày
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho POS:   node cong_cu/thu_NGHILE1.js
 *
 *  [A] dangMo / traGioHoatDong thuần (file gioHoatDong của server) — lịch cố định: Hai–Sáu mở 07h đóng 22h, Bảy 18h → 02h, Chủ nhật nghỉ.
 *      Lịch tháng 11.2026: 02 = Thứ Hai … 07 = Thứ Bảy, 08 = Chủ nhật.
 *  [B] kiemCaiDat — máy chủ nhận / từ chối   [C] kho tạm thật: khoá seed + PUT /settings + GET /kh/gio-hoat-dong
 *  [D] dữ liệu màn hình (client/src/pages/CaiDat/gioHoatDongDuLieu.js, dựng bằng esbuild) — nạp rồi lưu KHÔNG làm mất dòng; màn có hai khối
 *  [E] hợp đồng /api/kh ghi trường mới + tăng PHIEN_BAN
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_nghile1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_nghile1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_nghile1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_nghile1';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
/** `dung` là giá trị HOẶC hàm không đối số: hàm ném lỗi → ca này hỏng riêng (kèm "SẬP: …"), không kéo sập cả mục (đột biến làm sập phải đỏ ĐÚNG ca, không chỉ "không chạy được"). */
const k = (ten, dung, them = '') => {
  if (typeof dung === 'function') { try { dung = dung(); } catch (e) { dung = false; them = 'SẬP: ' + e.message; } }
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Một ca có thể sập (module / hàm chưa có ở code gốc) → ghi hỏng riêng, không sập cả bài. */
const chay = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} không chạy được`, false, e.message); } };

const LICH = { 2: { mo: '07:00', dong: '22:00' }, 3: { mo: '07:00', dong: '22:00' }, 4: { mo: '07:00', dong: '22:00' }, 5: { mo: '07:00', dong: '22:00' },
  6: { mo: '07:00', dong: '22:00' }, 7: { mo: '18:00', dong: '02:00' }, 8: { nghi: true } };
const J = JSON.stringify;

async function main() {
  const HD = require(path.join(GOC, 'server', 'utils', 'gioHoatDong.js'));
  console.log('\nTHỬ NGHI-LE-1 — nghỉ từ–đến, ngày giờ đặc biệt, báo trước N ngày');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] dangMo / traGioHoatDong thuần');
  await chay('A', async () => {
    const cd = (them = {}, lich = true) => HD.docCaiDat({ ...(lich ? { gio_hd_lich: J(LICH) } : {}), gio_hd_thong_bao: 'Mở lại lúc {gio_mo_lai}', ...them });
    const ca = (ten, bayGio, c, mong) => {
      const r = HD.dangMo(bayGio, c);
      const lech = Object.keys(mong).filter((kk) => !bang(r[kk], mong[kk]));
      k(`${ten} (${bayGio})`, lech.length === 0, lech.map((kk) => `${kk}=${J(r[kk])}`).join(' · '));
    };
    // ── A1 nghỉ từ–đến: Thứ Ba 03 → Thứ Năm 05
    const ky = cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-03', den: '2026-11-05', ly_do: 'Giỗ' }]) });
    ca('A1 ngày liền trước kỳ nghỉ, trong giờ → mở', '2026-11-02T10:00:00', ky, { dang_mo: true });
    ca('A1 tối trước kỳ nghỉ, sau giờ đóng → đóng, mở lại Thứ Sáu 06', '2026-11-02T23:00:00', ky, { dang_mo: false, mo_lai_luc: '2026-11-06T07:00:00' });
    ca('A1 ĐẦU kỳ nghỉ → đóng', '2026-11-03T10:00:00', ky, { dang_mo: false, hom_nay: null, mo_lai_luc: '2026-11-06T07:00:00', thong_bao: 'Mở lại lúc 07:00 06/11' });
    ca('A1 GIỮA kỳ nghỉ → đóng', '2026-11-04T10:00:00', ky, { dang_mo: false, nhan_don: false });
    ca('A1 CUỐI kỳ nghỉ, 23:59:59 → đóng', '2026-11-05T23:59:59', ky, { dang_mo: false });
    ca('A1 NGÀY SAU kỳ nghỉ, trước giờ mở 1 giây → đóng, mở lại 07:00', '2026-11-06T06:59:59', ky, { dang_mo: false, mo_lai_luc: '2026-11-06T07:00:00' });
    ca('A1 NGÀY SAU kỳ nghỉ, đúng giờ mở → mở', '2026-11-06T07:00:00', ky, { dang_mo: true, nhan_don: true });
    const mot = cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-03', den: '2026-11-03', ly_do: '' }]) });
    ca('A1 kỳ nghỉ tu = den (một ngày): ngày đó đóng', '2026-11-03T10:00:00', mot, { dang_mo: false, mo_lai_luc: '2026-11-04T07:00:00' });
    ca('A1 kỳ nghỉ tu = den: ngày sau mở', '2026-11-04T10:00:00', mot, { dang_mo: true });
    // dữ liệu cũ { ngay } y nguyên nghĩa + trộn với dòng mới
    const tron = cd({ gio_hd_ngay_nghi: J([{ ngay: '2026-11-03', ly_do: 'Giỗ' }, { tu: '2026-11-04', den: '2026-11-05', ly_do: 'Tết' }]) });
    ca('A1 dữ liệu cũ { ngay } đóng đúng ngày đó', '2026-11-03T10:00:00', tron, { dang_mo: false });
    ca('A1 trộn { ngay } + { tu, den }: ngày trong kỳ mới đóng, mở lại ngày kế', '2026-11-04T10:00:00', tron, { dang_mo: false, mo_lai_luc: '2026-11-06T07:00:00' });
    ca('A1 dữ liệu cũ { ngay }: ngày kế mở bình thường', '2026-11-04T10:00:00', cd({ gio_hd_ngay_nghi: J([{ ngay: '2026-11-03', ly_do: 'x' }]) }), { dang_mo: true });
    // hai dòng chồng nhau + cuối tuần nghỉ → mở lại Thứ Hai
    const chong = cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-03', den: '2026-11-05', ly_do: 'a' }, { tu: '2026-11-04', den: '2026-11-07', ly_do: 'b' }]) });
    ca('A1 hai dòng chồng nhau (tới Thứ Bảy 07) + Chủ nhật nghỉ → mở lại Thứ Hai 09', '2026-11-06T10:00:00', chong, { dang_mo: false, mo_lai_luc: '2026-11-09T07:00:00' });
    // dòng hỏng khi đọc (tu > den): bỏ — quán KHÔNG bị đóng oan
    ca('A1 dòng nhập tay tu > den → bỏ dòng, quán không đóng oan', '2026-11-04T10:00:00',
      cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-05', den: '2026-11-03', ly_do: 'x' }]) }), { dang_mo: true });
    // qua nửa đêm: Thứ Bảy 07 18:00 → 02:00 Chủ nhật 08
    const dem = cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-08', den: '2026-11-09', ly_do: 'x' }]) });
    ca('A1 qua nửa đêm: ca Thứ Bảy bắt đầu TRƯỚC kỳ nghỉ vẫn mở tới 02:00 ngày đầu kỳ nghỉ', '2026-11-08T01:00:00', dem, { dang_mo: true });
    ca('A1 qua nửa đêm: 03:00 ngày đầu kỳ nghỉ → đóng, mở lại Thứ Ba 10', '2026-11-08T03:00:00', dem, { dang_mo: false, mo_lai_luc: '2026-11-10T07:00:00' });
    ca('A1 qua nửa đêm: ca Thứ Bảy bắt đầu TRONG kỳ nghỉ bị bỏ (01:00 đóng)', '2026-11-08T01:00:00',
      cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-07', den: '2026-11-07', ly_do: 'x' }]) }), { dang_mo: false });
    // ── A2 ngày giờ đặc biệt: Thứ Ba 03 mở 10:00 → 20:00 (lịch thường 07:00 → 22:00)
    const db = (ds, them = {}, lich = true) => cd({ gio_hd_ngay_dac_biet: J(ds), ...them }, lich);
    const muon = db([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: 'Mở muộn' }]);
    const hom3 = { mo: '2026-11-03T10:00:00', dong: '2026-11-03T20:00:00' };
    ca('A2 mở muộn: 09:59:59 (lịch thường đã mở) → đóng, mở lại 10:00', '2026-11-03T09:59:59', muon, { dang_mo: false, mo_lai_luc: '2026-11-03T10:00:00', hom_nay: hom3 });
    ca('A2 mở muộn: 10:00 → mở, hom_nay đúng giờ đặc biệt', '2026-11-03T10:00:00', muon, { dang_mo: true, hom_nay: hom3 });
    ca('A2 đóng sớm: 19:59:59 → mở', '2026-11-03T19:59:59', muon, { dang_mo: true });
    ca('A2 đóng sớm: 20:00 (lịch thường còn mở) → đóng, mở lại Thứ Tư 04 07:00', '2026-11-03T20:00:00', muon, { dang_mo: false, mo_lai_luc: '2026-11-04T07:00:00' });
    ca('A2 ngày kế không dính giờ đặc biệt: Thứ Tư 04 08:00 → mở', '2026-11-04T08:00:00', muon, { dang_mo: true });
    const nhan = db([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: '' }], { gio_hd_ngung_truoc_phut: '30' });
    ca('A3 ngừng nhận đơn trước giờ đóng đặc biệt 30 phút: 19:29 còn nhận', '2026-11-03T19:29:59', nhan, { dang_mo: true, nhan_don: true });
    ca('A3 ngừng nhận đơn: 19:30 mở nhưng KHÔNG nhận đơn (đo theo 20:00 đặc biệt, không phải 22:00)', '2026-11-03T19:30:00', nhan, { dang_mo: true, nhan_don: false });
    const qdem = db([{ ngay: '2026-11-03', mo: '18:00', dong: '01:00', ly_do: '' }]);
    ca('A2 qua nửa đêm (18:00 → 01:00): 00:30 hôm sau còn mở, hom_nay dong = hôm sau', '2026-11-04T00:30:00', qdem,
      { dang_mo: true, hom_nay: { mo: '2026-11-03T18:00:00', dong: '2026-11-04T01:00:00' } });
    ca('A2 qua nửa đêm: 01:00 hôm sau → đóng, mở lại 07:00', '2026-11-04T01:00:00', qdem, { dang_mo: false, mo_lai_luc: '2026-11-04T07:00:00' });
    const chuNhat = db([{ ngay: '2026-11-08', mo: '09:00', dong: '12:00', ly_do: '' }]);
    ca('A2 đặc biệt mở trong ngày lịch tuần NGHỈ (Chủ nhật): 10:00 mở', '2026-11-08T10:00:00', chuNhat, { dang_mo: true });
    ca('A2 … 12:00 đóng, mở lại Thứ Hai 09 07:00', '2026-11-08T12:00:00', chuNhat, { dang_mo: false, mo_lai_luc: '2026-11-09T07:00:00' });
    ca('A2 nghỉ THẮNG đặc biệt (cùng ngày): đóng', '2026-11-03T12:00:00',
      db([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: '' }], { gio_hd_ngay_nghi: J([{ tu: '2026-11-03', den: '2026-11-03', ly_do: 'x' }]) }), { dang_mo: false });
    ca('A2 nghỉ (dạng cũ { ngay }) THẮNG đặc biệt: đóng', '2026-11-03T12:00:00',
      db([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: '' }], { gio_hd_ngay_nghi: J([{ ngay: '2026-11-03', ly_do: 'x' }]) }), { dang_mo: false });
    const kLich = db([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: '' }], {}, false);
    ca('A2 chưa cài lịch tuần: ngày đặc biệt vẫn có hiệu lực (08:00 đóng)', '2026-11-03T08:00:00', kLich, { dang_mo: false, mo_lai_luc: '2026-11-03T10:00:00', hom_nay: hom3 });
    ca('A2 chưa cài lịch tuần: ngày khác mở cả ngày, hom_nay null', '2026-11-05T08:00:00', kLich, { dang_mo: true, hom_nay: null });
    ca('A2 dữ liệu đặc biệt hỏng (giờ sai) → bỏ dòng, theo lịch tuần', '2026-11-03T08:00:00', db([{ ngay: '2026-11-03', mo: '25:00', dong: '20:00', ly_do: '' }]), { dang_mo: true });
    ca('A2 dữ liệu đặc biệt nhập tay mo = dong → bỏ dòng (đọc cũng từ chối như lưu), theo lịch tuần', '2026-11-03T08:00:00', db([{ ngay: '2026-11-03', mo: '10:00', dong: '10:00', ly_do: '' }]), { dang_mo: true });
    // vòng sửa 4: hằng số tìm kiếm SO_NGAY_DO phải ≥ trần 60 ngày của một dòng nghỉ; ngày đặc biệt đóng 00:00 mà ngày kế mở liền (chưa cài lịch) → "ngừng trước N phút" đo theo giờ đóng THẬT
    ca('A1 kỳ nghỉ dài ĐÚNG 60 ngày (03/11/2026 → 01/01/2027): mở lại Thứ Bảy 02/01 18:00 (tìm giờ mở lại phải với tới ngày thứ 61)', '2026-11-03T10:00:00',
      cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-03', den: '2027-01-01', ly_do: 'Dài' }]) }), { dang_mo: false, mo_lai_luc: '2027-01-02T18:00:00' });
    ca('A2 đặc biệt đóng 00:00 + ngày kế mở liền (chưa cài lịch): 23:45 còn NHẬN đơn dù ngừng trước 30 phút (giờ đóng thật ở xa, không phải 00:00)', '2026-11-03T23:45:00',
      db([{ ngay: '2026-11-03', mo: '18:00', dong: '00:00', ly_do: '' }], { gio_hd_ngung_truoc_phut: '30' }, false), { dang_mo: true, nhan_don: true });
    ca('A2 dữ liệu đặc biệt nhập tay THIẾU ly_do → vẫn áp dụng (đường đọc không khắt như đường lưu): 08:00 đóng', '2026-11-03T08:00:00', db([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00' }]), { dang_mo: false, mo_lai_luc: '2026-11-03T10:00:00' });

    // ── A3 dạng trả (traGioHoatDong): trường cũ giữ, ngay_nghi bung từng ngày dạng cũ
    const tra = HD.traGioHoatDong('2026-11-04T10:00:00', ky);
    k('A3 trả ĐỦ trường cũ (bay_gio, dang_mo, nhan_don, hom_nay, mo_lai_luc, thong_bao, lich_tuan, ngay_nghi)',
      ['bay_gio', 'dang_mo', 'nhan_don', 'hom_nay', 'mo_lai_luc', 'thong_bao', 'lich_tuan', 'ngay_nghi'].every((kk) => kk in tra), Object.keys(tra).join(','));
    k('A3 kỳ nghỉ bung TỪNG NGÀY dạng cũ { ngay, ly_do } từ hôm nay (04, 05), không còn ngày đã qua (03)',
      bang(tra.ngay_nghi, [{ ngay: '2026-11-04', ly_do: 'Giỗ' }, { ngay: '2026-11-05', ly_do: 'Giỗ' }]), J(tra.ngay_nghi));
    k('A3 dữ liệu cũ { ngay } vẫn ra đúng một ngày', bang(HD.traGioHoatDong('2026-11-02T10:00:00', cd({ gio_hd_ngay_nghi: J([{ ngay: '2026-11-03', ly_do: 'Giỗ' }]) })).ngay_nghi,
      [{ ngay: '2026-11-03', ly_do: 'Giỗ' }]));
    k('A3 hai dòng chồng nhau: ngày trùng chỉ ra MỘT lần, xếp theo ngày',
      bang(HD.traGioHoatDong('2026-11-02T10:00:00', cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-04', den: '2026-11-05', ly_do: 'b' }, { tu: '2026-11-03', den: '2026-11-04', ly_do: 'a' }]) })).ngay_nghi.map((d) => d.ngay),
        ['2026-11-03', '2026-11-04', '2026-11-05']));

    // ── A4 báo trước: kỳ nghỉ Thứ Ba 10 → Thứ Năm 12 (ly_do Tết)
    const bt = (hom, them = {}, ds = [{ tu: '2026-11-10', den: '2026-11-12', ly_do: 'Tết' }]) =>
      HD.traGioHoatDong(`${hom}T08:00:00`, cd({ gio_hd_ngay_nghi: J(ds), ...them })).bao_nghi;
    const CAU = 'Quán nghỉ Tết từ 10/11 đến 12/11 — hẹn gặp lại!';
    k('A4 mặc định (không truyền N) = 3: đúng 3 ngày trước → có câu báo mặc định', bt('2026-11-07') === CAU, J(bt('2026-11-07')));
    k('A4 mặc định: 4 ngày trước → KHÔNG báo (rỗng)', bt('2026-11-06') === '', J(bt('2026-11-06')));
    k('A4 đầu ngày 00:00:00 của ngày thứ 3 cũng báo (tính theo ngày, không theo giờ)', HD.traGioHoatDong('2026-11-07T00:00:00', cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-10', den: '2026-11-12', ly_do: 'Tết' }]) })).bao_nghi === CAU);
    k('A4 cuối ngày thứ 4 (23:59:59) vẫn KHÔNG báo', HD.traGioHoatDong('2026-11-06T23:59:59', cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-10', den: '2026-11-12', ly_do: 'Tết' }]) })).bao_nghi === '');
    k('A4 còn 1 ngày → báo', bt('2026-11-09') === CAU);
    k('A4 ngày kỳ nghỉ BẮT ĐẦU → không báo trùng (câu ngoài giờ lo)', bt('2026-11-10') === '');
    k('A4 đang giữa kỳ nghỉ → không báo', bt('2026-11-11') === '');
    k('A4 kỳ nghỉ đã qua → không báo', bt('2026-11-13') === '');
    k('A4 N = 1: còn 1 ngày báo · còn 2 ngày không', bt('2026-11-09', { gio_hd_bao_truoc_ngay: '1' }) === CAU && bt('2026-11-08', { gio_hd_bao_truoc_ngay: '1' }) === '');
    k('A4 N = 0 → tắt (còn 1 ngày cũng không báo)', bt('2026-11-09', { gio_hd_bao_truoc_ngay: '0' }) === '');
    k('A4 N = 30: còn 30 ngày báo · còn 31 ngày không', bt('2026-10-11', { gio_hd_bao_truoc_ngay: '30' }) === CAU && bt('2026-10-10', { gio_hd_bao_truoc_ngay: '30' }) === '');
    for (const xau of ['31', '-1', 'abc', '', '1.5']) {
      k(`A4 N hỏng "${xau}" (nhập tay) → dùng mặc định 3`, bt('2026-11-07', { gio_hd_bao_truoc_ngay: xau }) === CAU && bt('2026-11-06', { gio_hd_bao_truoc_ngay: xau }) === '');
    }
    k('A4 câu sửa được: {tu} {den} {ly_do} tự điền (cả khi dùng nhiều lần)',
      bt('2026-11-07', { gio_hd_cau_bao_nghi: '{ly_do}: {tu}-{den} ({ly_do})' }) === 'Tết: 10/11-12/11 (Tết)');
    k('A4 câu dùng {tu} và {den} MỖI CÁI HAI LẦN → điền cả hai lần (cờ g của từng biến)', bt('2026-11-07', { gio_hd_cau_bao_nghi: '{tu} {tu} | {den} {den}' }) === '10/11 10/11 | 12/11 12/11',
      J(bt('2026-11-07', { gio_hd_cau_bao_nghi: '{tu} {tu} | {den} {den}' })));
    k('A4 câu có ba dấu cách liền sau khi {ly_do} rỗng hai lần → gộp thành MỘT ("a {ly_do} {ly_do} b" → "a b")', bt('2026-11-07', { gio_hd_cau_bao_nghi: 'a {ly_do} {ly_do} b' }, [{ tu: '2026-11-10', den: '2026-11-12', ly_do: '' }]) === 'a b',
      J(bt('2026-11-07', { gio_hd_cau_bao_nghi: 'a {ly_do} {ly_do} b' }, [{ tu: '2026-11-10', den: '2026-11-12', ly_do: '' }])));
    k('A4 lý do rỗng → câu không thừa khoảng trắng', bt('2026-11-07', {}, [{ tu: '2026-11-10', den: '2026-11-12', ly_do: '' }]) === 'Quán nghỉ từ 10/11 đến 12/11 — hẹn gặp lại!',
      J(bt('2026-11-07', {}, [{ tu: '2026-11-10', den: '2026-11-12', ly_do: '' }])));
    k('A4 câu để trống → không báo', bt('2026-11-07', { gio_hd_cau_bao_nghi: '' }) === '');
    k('A4 dòng cũ { ngay } cũng báo', bt('2026-11-08', {}, [{ ngay: '2026-11-10', ly_do: 'Giỗ' }]) === 'Quán nghỉ Giỗ từ 10/11 đến 10/11 — hẹn gặp lại!');
    k('A4 nhiều kỳ CÁCH NHAU: báo kỳ BẮT ĐẦU sớm nhất trong N ngày (dù xếp sau)',
      bt('2026-11-07', { gio_hd_bao_truoc_ngay: '5' }, [{ tu: '2026-11-11', den: '2026-11-13', ly_do: 'B' }, { tu: '2026-11-09', den: '2026-11-09', ly_do: 'A' }])
        === 'Quán nghỉ A từ 09/11 đến 09/11 — hẹn gặp lại!');
    // dữ liệu cũ THẬT ở production: mỗi ngày một dòng { ngay } — Tết 10/11 → 16/11 nhập 7 dòng liền nhau phải báo MỘT kỳ
    const bayDong = [10, 11, 12, 13, 14, 15, 16].map((n) => ({ ngay: `2026-11-${n}`, ly_do: 'Tết' }));
    k('A4 7 dòng cũ { ngay } liền nhau = MỘT kỳ: "từ 10/11 đến 16/11" (không phải "từ 10/11 đến 10/11")', bt('2026-11-07', {}, bayDong) === 'Quán nghỉ Tết từ 10/11 đến 16/11 — hẹn gặp lại!', J(bt('2026-11-07', {}, bayDong)));
    k('A4 kỳ chồng nhau / liền kề gộp thành một; lý do lấy của dòng ĐẦU; ngày cuối lấy xa nhất',
      bt('2026-11-07', {}, [{ tu: '2026-11-11', den: '2026-11-12', ly_do: 'B' }, { tu: '2026-11-09', den: '2026-11-13', ly_do: 'A' }, { tu: '2026-11-14', den: '2026-11-14', ly_do: 'C' }, { tu: '2026-11-10', den: '2026-11-10', ly_do: 'D' }])
        === 'Quán nghỉ A từ 09/11 đến 14/11 — hẹn gặp lại!');
    k('A4 ba dòng CÙNG ngày bắt đầu, khác lý do: lý do lấy của dòng đứng ĐẦU trong danh sách (hoà khoá sắp xếp giữ thứ tự gốc)',
      bt('2026-11-07', {}, ['DONG1', 'DONG2', 'DONG3'].map((x) => ({ tu: '2026-11-10', den: '2026-11-11', ly_do: x }))) === 'Quán nghỉ DONG1 từ 10/11 đến 11/11 — hẹn gặp lại!');
    k('A4 hai kỳ cách nhau đúng 1 ngày mở (13 → 15) KHÔNG gộp: báo kỳ đầu', bt('2026-11-08', {}, [{ tu: '2026-11-10', den: '2026-11-13', ly_do: 'A' }, { tu: '2026-11-15', den: '2026-11-16', ly_do: 'B' }])
      === 'Quán nghỉ A từ 10/11 đến 13/11 — hẹn gặp lại!');
    // gộp qua ranh tháng / năm (phép cộng ngày phải theo lịch, không cộng chuỗi): 30/11→01/12 · 31/12→01/01 · năm nhuận 28/02→29/02→01/03
    k('A4 gộp qua ranh THÁNG: 30/11 + 01/12 → "từ 30/11 đến 01/12"', bt('2026-11-27', {}, [{ ngay: '2026-11-30', ly_do: 'Lễ' }, { ngay: '2026-12-01', ly_do: 'Lễ' }]) === 'Quán nghỉ Lễ từ 30/11 đến 01/12 — hẹn gặp lại!');
    k('A4 gộp qua ranh NĂM: 31/12 + 01/01 + 02/01 → "từ 31/12 đến 02/01"', HD.traGioHoatDong('2026-12-28T08:00:00', cd({ gio_hd_ngay_nghi: J([{ ngay: '2026-12-31', ly_do: 'Tết' }, { ngay: '2027-01-01', ly_do: 'Tết' }, { ngay: '2027-01-02', ly_do: 'Tết' }]) })).bao_nghi
      === 'Quán nghỉ Tết từ 31/12 đến 02/01 — hẹn gặp lại!');
    k('A4 gộp qua tháng 2 năm NHUẬN 2028: 28/02 + 29/02 + 01/03 → "từ 28/02 đến 01/03"', HD.traGioHoatDong('2028-02-25T08:00:00', cd({ gio_hd_ngay_nghi: J([{ ngay: '2028-02-28', ly_do: 'x' }, { ngay: '2028-02-29', ly_do: 'x' }, { ngay: '2028-03-01', ly_do: 'x' }]) })).bao_nghi
      === 'Quán nghỉ x từ 28/02 đến 01/03 — hẹn gặp lại!');
    k('A4 QUYẾT ĐỊNH: ngày nghỉ liền nhau gộp thành MỘT kỳ dù lý do khác — lý do lấy của dòng ĐẦU ("Giỗ" 10/11 liền "Tết" 11–16/11 → "Quán nghỉ Giỗ từ 10/11 đến 16/11")',
      bt('2026-11-08', {}, [{ tu: '2026-11-11', den: '2026-11-16', ly_do: 'Tết' }, { tu: '2026-11-10', den: '2026-11-10', ly_do: 'Giỗ' }]) === 'Quán nghỉ Giỗ từ 10/11 đến 16/11 — hẹn gặp lại!');
    k('A4 lý do có ký tự đặc biệt chèn NGUYÊN VĂN: "a$&b" và "{den}" không bị diễn giải', bt('2026-11-07', {}, [{ tu: '2026-11-10', den: '2026-11-12', ly_do: 'a$&b' }]) === 'Quán nghỉ a$&b từ 10/11 đến 12/11 — hẹn gặp lại!'
      && bt('2026-11-07', {}, [{ tu: '2026-11-10', den: '2026-11-12', ly_do: '{den}' }]) === 'Quán nghỉ {den} từ 10/11 đến 12/11 — hẹn gặp lại!');
    const dsGoc = [{ tu: '2026-11-11', den: '2026-11-12', ly_do: 'B' }, { tu: '2026-11-09', den: '2026-11-10', ly_do: 'A' }], cdGoc = cd({ gio_hd_ngay_nghi: J(dsGoc) }), truocDoi = J(cdGoc.ngayNghi);
    HD.traGioHoatDong('2026-11-07T08:00:00', cdGoc);
    k('A4 baoNghi KHÔNG đổi danh sách nghỉ của cài đặt (gộp trên bản sao)', J(cdGoc.ngayNghi) === truocDoi);
    k('A4 kỳ đã bắt đầu (đang nghỉ 08–09) nối liền kỳ sau (10–12) → cả cụm đã bắt đầu từ 08 nên KHÔNG báo',
      bt('2026-11-09', {}, [{ tu: '2026-11-08', den: '2026-11-09', ly_do: 'A' }, { tu: '2026-11-10', den: '2026-11-12', ly_do: 'B' }]) === '');
    k('A4 dòng thiếu ly_do (nhập tay) → câu không in "undefined"', bt('2026-11-07', {}, [{ tu: '2026-11-10', den: '2026-11-12' }]) === 'Quán nghỉ từ 10/11 đến 12/11 — hẹn gặp lại!', J(bt('2026-11-07', {}, [{ tu: '2026-11-10', den: '2026-11-12' }])));
    k('A4 câu "{ly_do} nghỉ" mà lý do rỗng → "nghỉ" (không dấu cách đầu)', bt('2026-11-07', { gio_hd_cau_bao_nghi: '{ly_do} nghỉ' }, [{ tu: '2026-11-10', den: '2026-11-12', ly_do: '' }]) === 'nghỉ');
    k('A3 hai dòng chồng ngày: ngày trùng giữ LÝ DO của dòng ĐẦU',
      bang(HD.traGioHoatDong('2026-11-02T10:00:00', cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-03', den: '2026-11-04', ly_do: 'a' }, { tu: '2026-11-04', den: '2026-11-05', ly_do: 'b' }]) })).ngay_nghi,
        [{ ngay: '2026-11-03', ly_do: 'a' }, { ngay: '2026-11-04', ly_do: 'a' }, { ngay: '2026-11-05', ly_do: 'b' }]));
    k('A3 dòng nghỉ thiếu ly_do (nhập tay) → ngay_nghi ra ly_do "" (không undefined)', bang(HD.traGioHoatDong('2026-11-02T10:00:00', cd({ gio_hd_ngay_nghi: J([{ tu: '2026-11-03', den: '2026-11-03' }]) })).ngay_nghi,
      [{ ngay: '2026-11-03', ly_do: '' }]));
    k('A4 qua năm: 28/12 → 03/01 chọn đúng', HD.traGioHoatDong('2026-12-26T08:00:00', cd({ gio_hd_ngay_nghi: J([{ tu: '2026-12-28', den: '2027-01-03', ly_do: 'Tết dương' }]) })).bao_nghi
      === 'Quán nghỉ Tết dương từ 28/12 đến 03/01 — hẹn gặp lại!');
    k('A4 ngày đặc biệt KHÔNG sinh câu báo nghỉ', bt('2026-11-07', {}, []) === '' && HD.traGioHoatDong('2026-11-07T08:00:00', db([{ ngay: '2026-11-09', mo: '10:00', dong: '20:00', ly_do: '' }])).bao_nghi === '');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] kiemCaiDat — máy chủ nhận / từ chối');
  await chay('B', async () => {
    const loi = (khoa, v) => HD.kiemCaiDat({ [khoa]: typeof v === 'string' ? v : J(v) });
    const nghi = (d) => loi('gio_hd_ngay_nghi', d), dbiet = (d) => loi('gio_hd_ngay_dac_biet', d);
    k('B1 nhận dạng cũ { ngay, ly_do }', nghi([{ ngay: '2026-11-03', ly_do: 'x' }]) === null);
    k('B1 nhận dạng mới { tu, den, ly_do }, tu = den cũng được', nghi([{ tu: '2026-11-03', den: '2026-11-05', ly_do: 'x' }, { tu: '2026-11-07', den: '2026-11-07', ly_do: '' }]) === null);
    k('B1 nhận 60 ngày (01/11 → 30/12, gồm hai đầu)', nghi([{ tu: '2026-11-01', den: '2026-12-30', ly_do: 'x' }]) === null);
    k('B1 từ chối 61 ngày (01/11 → 31/12)', typeof nghi([{ tu: '2026-11-01', den: '2026-12-31', ly_do: 'x' }]) === 'string');
    k('B1 từ chối tu > den', typeof nghi([{ tu: '2026-11-05', den: '2026-11-03', ly_do: 'x' }]) === 'string');
    k('B1 từ chối ngày không có thật (30/02) ở tu hoặc den', typeof nghi([{ tu: '2026-02-30', den: '2026-03-02', ly_do: 'x' }]) === 'string'
      && typeof nghi([{ tu: '2026-02-26', den: '2026-02-30', ly_do: 'x' }]) === 'string');
    k('B1 từ chối thiếu den · thiếu tu', typeof nghi([{ tu: '2026-11-03', ly_do: 'x' }]) === 'string' && typeof nghi([{ den: '2026-11-03', ly_do: 'x' }]) === 'string');
    k('B1 từ chối dòng pha hai dạng { ngay, tu, den }', typeof nghi([{ ngay: '2026-11-03', tu: '2026-11-03', den: '2026-11-04', ly_do: 'x' }]) === 'string');
    k('B1 từ chối dòng pha { ngay, tu } hoặc { ngay, den } (chỉ một trong hai) — vế "||" của phép chặn', typeof nghi([{ ngay: '2026-11-03', tu: '2026-11-03', ly_do: 'x' }]) === 'string'
      && typeof nghi([{ ngay: '2026-11-03', den: '2026-11-04', ly_do: 'x' }]) === 'string');
    k('B1 từ chối lý do 201 ký tự ở dòng CŨ { ngay } (phép 200 áp cho cả hai dạng)', typeof nghi([{ ngay: '2026-11-03', ly_do: 'x'.repeat(201) }]) === 'string');
    k('B1 từ chối lý do > 200 ký tự (dòng mới)', typeof nghi([{ tu: '2026-11-03', den: '2026-11-04', ly_do: 'x'.repeat(201) }]) === 'string');
    k('B1 NHẬN lý do đúng 200 ký tự (dòng mới và dòng cũ)', nghi([{ tu: '2026-11-03', den: '2026-11-04', ly_do: 'x'.repeat(200) }, { ngay: '2026-11-07', ly_do: 'x'.repeat(200) }]) === null);
    k('B1 từ chối dòng thiếu ly_do (màn luôn gửi, kể cả rỗng)', typeof nghi([{ tu: '2026-11-03', den: '2026-11-04' }]) === 'string' && typeof nghi([{ ngay: '2026-11-03' }]) === 'string');
    k('B2 NHẬN lý do đúng 200 ký tự · từ chối thiếu ly_do', dbiet([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: 'x'.repeat(200) }]) === null
      && typeof dbiet([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00' }]) === 'string');
    k('B2 từ chối khi không phải danh sách / có phần tử null (cả hai khoá)', () => typeof dbiet({ ngay: '2026-11-03' }) === 'string' && typeof dbiet([null]) === 'string' && typeof nghi([null]) === 'string');
    const khongSap = [['{"a":1}'], ['[null]'], ['"x"'], ['{hỏng']];
    k('B5 dữ liệu nhập tay hỏng (không phải danh sách / phần tử null) → docCaiDat KHÔNG sập, coi như chưa cài (quán không đóng oan)', () => khongSap.every(([x]) => {
      const c = HD.docCaiDat({ gio_hd_lich: J(LICH), gio_hd_ngay_nghi: x, gio_hd_ngay_dac_biet: x });
      return c.ngayNghi.length === 0 && c.ngayDacBiet.length === 0 && HD.dangMo('2026-11-03T10:00:00', c).dang_mo === true;
    }));
    k('B1 từ chối không phải danh sách', () => typeof nghi({ tu: '2026-11-03' }) === 'string');
    k('B2 nhận ngày đặc biệt hợp lệ (cả qua nửa đêm)', dbiet([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: 'x' }, { ngay: '2026-11-04', mo: '18:00', dong: '01:00', ly_do: '' }]) === null);
    k('B2 nhận danh sách rỗng', dbiet([]) === null);
    k('B2 từ chối giờ sai (25:00 · 9:00 · 10:60)', ['25:00', '9:00', '10:60'].every((g) => typeof dbiet([{ ngay: '2026-11-03', mo: g, dong: '20:00', ly_do: '' }]) === 'string'));
    k('B2 từ chối mo = dong', typeof dbiet([{ ngay: '2026-11-03', mo: '10:00', dong: '10:00', ly_do: '' }]) === 'string');
    k('B2 từ chối ngày không có thật', typeof dbiet([{ ngay: '2026-02-30', mo: '10:00', dong: '20:00', ly_do: '' }]) === 'string');
    k('B2 từ chối trùng ngày', typeof dbiet([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: '' }, { ngay: '2026-11-03', mo: '11:00', dong: '21:00', ly_do: '' }]) === 'string');
    k('B2 từ chối thiếu mo · lý do > 200', typeof dbiet([{ ngay: '2026-11-03', dong: '20:00', ly_do: '' }]) === 'string'
      && typeof dbiet([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: 'x'.repeat(201) }]) === 'string');
    for (const v of ['0', '3', '30']) k(`B3 báo trước ${v} ngày → nhận`, loi('gio_hd_bao_truoc_ngay', v) === null);
    for (const v of ['31', '-1', 'abc', '', '1.5', '3 ']) k(`B3 báo trước "${v}" → từ chối`, typeof loi('gio_hd_bao_truoc_ngay', v) === 'string');
    k('B3 câu báo nghỉ 300 ký tự nhận · 301 từ chối · rỗng nhận', loi('gio_hd_cau_bao_nghi', 'x'.repeat(300)) === null && typeof loi('gio_hd_cau_bao_nghi', 'x'.repeat(301)) === 'string'
      && loi('gio_hd_cau_bao_nghi', '') === null);
    k('B4 khoá gio_hd_ lạ vẫn bị từ chối', typeof loi('gio_hd_la', '1') === 'string');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] kho tạm thật: khoá seed + PUT /settings + GET /kh/gio-hoat-dong');
  let sv;
  await chay('C', async () => {
    imLang();
    const express = require(path.join(GOC, 'node_modules', 'express'));
    const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
    const db = require(path.join(GOC, 'server', 'database.js'));
    const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
    await db.initDatabase();
    const app = express();
    app.use(express.json());
    app.use('/api/pos/settings', require(path.join(GOC, 'server', 'routes', 'settings.js')));
    app.use('/api/kh', require(path.join(GOC, 'server', 'routes', 'kh')));
    sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
    noiLai();
    const goc = `http://127.0.0.1:${sv.address().port}/api`;
    const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
    const tk = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
    const goi = async (method, url, body) => {
      imLang();
      try {
        const r = await fetch(goc + url, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: body ? J(body) : undefined });
        const tho = await r.text(); let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
        return { status: r.status, j };
      } finally { noiLai(); }
    };
    const docKhoa = async (key) => (await db.queryOne('SELECT value FROM pos_settings WHERE key = ?', [key]))?.value;
    const cauMacDinh = (await docKhoa('gio_hd_cau_bao_nghi')) || '';
    k('C1 seed: gio_hd_bao_truoc_ngay = 3 · gio_hd_ngay_dac_biet = [] · có câu báo nghỉ mặc định chứa {tu} {den} {ly_do}',
      (await docKhoa('gio_hd_bao_truoc_ngay')) === '3' && (await docKhoa('gio_hd_ngay_dac_biet')) === '[]'
      && ['{tu}', '{den}', '{ly_do}'].every((c) => cauMacDinh.includes(c)), cauMacDinh);
    const homNay = getNow().slice(0, 10);
    const cong = (n) => new Date(Date.parse(homNay + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
    const dd = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
    const ok = await goi('PUT', '/pos/settings', { settings: { gio_hd_ngay_nghi: J([{ tu: cong(2), den: cong(4), ly_do: 'Tết' }]),
      gio_hd_ngay_dac_biet: J([{ ngay: cong(10), mo: '10:00', dong: '20:00', ly_do: 'Mở muộn' }]), gio_hd_bao_truoc_ngay: '3' } });
    k('C2 PUT /settings nhận ba khoá mới → 200', ok.status === 200, J(ok.j).slice(0, 160));
    const g = await goi('GET', '/kh/gio-hoat-dong');
    k('C2 GET /kh/gio-hoat-dong: còn đủ trường cũ + ngay_nghi bung 3 ngày dạng cũ',
      g.status === 200 && ['bay_gio', 'dang_mo', 'nhan_don', 'hom_nay', 'mo_lai_luc', 'thong_bao', 'lich_tuan', 'ngay_nghi'].every((kk) => kk in g.j)
      && bang(g.j.ngay_nghi, [cong(2), cong(3), cong(4)].map((n) => ({ ngay: n, ly_do: 'Tết' }))), J(g.j).slice(0, 240));
    k('C2 … và có bao_nghi (còn 2 ngày, mặc định 3) = câu mặc định đã điền', g.j.bao_nghi === `Quán nghỉ Tết từ ${dd(cong(2))} đến ${dd(cong(4))} — hẹn gặp lại!`, J(g.j.bao_nghi));
    await goi('PUT', '/pos/settings', { settings: { gio_hd_bao_truoc_ngay: '1' } });
    k('C3 đổi báo trước = 1 → còn 2 ngày thì KHÔNG báo', (await goi('GET', '/kh/gio-hoat-dong')).j.bao_nghi === '');
    const truoc = await docKhoa('gio_hd_ngay_dac_biet');
    const hong1 = await goi('PUT', '/pos/settings', { settings: { gio_hd_ngay_dac_biet: J([{ ngay: cong(11), mo: '10:00', dong: '10:00', ly_do: '' }]), gio_hd_bao_truoc_ngay: '2' } });
    k('C4 PUT sai (mo = dong) → 400 CAI_DAT_KHONG_HOP_LE, KHÔNG ghi khoá nào (cả khoá đúng đi kèm)', hong1.status === 400 && hong1.j.code === 'CAI_DAT_KHONG_HOP_LE'
      && (await docKhoa('gio_hd_ngay_dac_biet')) === truoc && (await docKhoa('gio_hd_bao_truoc_ngay')) === '1', J(hong1.j));
    const hong2 = await goi('PUT', '/pos/settings', { settings: { gio_hd_bao_truoc_ngay: '31' } });
    k('C4 PUT báo trước 31 → 400', hong2.status === 400 && hong2.j.code === 'CAI_DAT_KHONG_HOP_LE' && (await docKhoa('gio_hd_bao_truoc_ngay')) === '1');
    const cu = await goi('PUT', '/pos/settings', { settings: { gio_hd_lich: '', gio_hd_ngay_nghi: J([{ ngay: '2030-01-01', ly_do: 'Tết' }]), gio_hd_thong_bao: 'x', gio_hd_ngung_truoc_phut: '0' } });
    k('C5 K5: lưu bốn khoá cũ như màn cũ vẫn 200', cu.status === 200, J(cu.j).slice(0, 160));
  });
  if (sv) sv.close();

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] màn hình: dữ liệu nạp ↔ lưu (client/src/pages/CaiDat/gioHoatDongDuLieu.js) + hai khối trên màn');
  await chay('D', async () => {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const tep = path.join(GOC, 'client', 'src', 'pages', 'CaiDat', 'gioHoatDongDuLieu.js');
    const kq = await esbuild.build({ entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent' });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    const M = mo.exports;
    const cu = J([{ ngay: '2026-11-03', ly_do: 'Giỗ' }, { tu: '2026-11-10', den: '2026-11-12', ly_do: 'Tết' }]);
    const ds = M.docNghi(cu);
    k('D1 nạp: dòng cũ { ngay } thành tu = den = ngay; dòng mới giữ nguyên', bang(ds, [{ tu: '2026-11-03', den: '2026-11-03', ly_do: 'Giỗ' }, { tu: '2026-11-10', den: '2026-11-12', ly_do: 'Tết' }]), J(ds));
    const luu = M.luuNghi(ds);
    k('D1 nạp rồi lưu KHÔNG làm mất dòng nào (máy chủ nhận lại được cả hai)', luu.length === 2 && HD_ok(luu), J(luu));
    k('D1 dòng chưa điền ngày (trống) bị bỏ khi lưu · lý do được cắt khoảng trắng', bang(M.luuNghi([{ tu: '', den: '', ly_do: '' }, { tu: '2026-11-03', den: '2026-11-04', ly_do: '  Tết ' }]),
      [{ tu: '2026-11-03', den: '2026-11-04', ly_do: 'Tết' }]));
    k('D1 dữ liệu hỏng / rỗng → danh sách rỗng', bang(M.docNghi('{hỏng'), []) && bang(M.docNghi(''), []) && bang(M.docDacBiet('{hỏng'), []));
    k('D2 loiNghi: thiếu đến-ngày · tu > den → câu lỗi; hợp lệ → null', typeof M.loiNghi([{ tu: '2026-11-03', den: '', ly_do: '' }]) === 'string'
      && typeof M.loiNghi([{ tu: '2026-11-05', den: '2026-11-03', ly_do: '' }]) === 'string' && M.loiNghi([{ tu: '2026-11-03', den: '2026-11-03', ly_do: '' }]) === null);
    k('D2 loiDacBiet: mo = dong · thiếu giờ · trùng ngày → câu lỗi; hợp lệ → null', typeof M.loiDacBiet([{ ngay: '2026-11-03', mo: '10:00', dong: '10:00', ly_do: '' }]) === 'string'
      && typeof M.loiDacBiet([{ ngay: '2026-11-03', mo: '', dong: '10:00', ly_do: '' }]) === 'string'
      && typeof M.loiDacBiet([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: '' }, { ngay: '2026-11-03', mo: '11:00', dong: '20:00', ly_do: '' }]) === 'string'
      && M.loiDacBiet([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: '' }]) === null);
    k('D2 loiNghi: thiếu "Từ ngày" (chỉ có đến) → câu lỗi', () => typeof M.loiNghi([{ tu: '', den: '2026-11-03', ly_do: '' }]) === 'string');
    k('D2 loiNghi: tối đa 60 ngày (60 hợp lệ · 61 báo đỏ ĐÚNG ô, không đợi máy chủ)', M.loiNghi([{ tu: '2026-11-01', den: '2026-12-30', ly_do: '' }]) === null
      && typeof M.loiNghi([{ tu: '2026-11-01', den: '2026-12-31', ly_do: '' }]) === 'string');
    k('D2 loiNghi / loiDacBiet bỏ qua dòng hoàn toàn trống', M.loiNghi([{ tu: '', den: '', ly_do: '' }]) === null && M.loiDacBiet([{ ngay: '', mo: '', dong: '', ly_do: '' }]) === null);
    k('D2 loiDacBiet: thiếu ngày · thiếu giờ đóng → câu lỗi', typeof M.loiDacBiet([{ ngay: '', mo: '10:00', dong: '20:00', ly_do: '' }]) === 'string'
      && typeof M.loiDacBiet([{ ngay: '2026-11-03', mo: '10:00', dong: '', ly_do: '' }]) === 'string');
    k('D3 đặc biệt: dòng hoàn toàn trống bị bỏ khi lưu (bấm "Thêm" rồi để trống không làm Lưu báo lỗi) · lý do cắt khoảng trắng',
      bang(M.luuDacBiet([{ ngay: '', mo: '', dong: '', ly_do: '' }, { ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: ' Mở muộn ' }]), [{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: 'Mở muộn' }]));
    k('D1 dữ liệu có phần tử rỗng / không phải đối tượng (nhập tay) → bỏ phần tử đó', () => bang(M.docNghi('[null, 0]'), []) && bang(M.docDacBiet('[null]'), []));
    k('D3 đặc biệt: nạp rồi lưu giữ nguyên dòng', bang(M.luuDacBiet(M.docDacBiet(J([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: 'Mở muộn' }]))),
      [{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: 'Mở muộn' }]));
    k('D4 ô báo trước: 0–30 hợp lệ; 31 · -1 · rỗng · chữ không', ['0', '3', '30'].every((v) => M.baoTruocHopLe(v)) && ['31', '-1', '', 'abc', '1.5'].every((v) => !M.baoTruocHopLe(v)));
    const man = fs.readFileSync(path.join(GOC, 'client', 'src', 'pages', 'CaiDat', 'GioHoatDong.jsx'), 'utf8');
    // ── hành vi thật của màn: gọi HÀM THUẦN màn dùng (napCaiDat / thanLuu / loiTruocKhiLuu / suaDongNghi), không dò chuỗi
    const cu2 = J([{ ngay: '2026-11-03', ly_do: 'Giỗ' }, { ngay: '2026-11-04', ly_do: 'Giỗ' }]);
    const nap = M.napCaiDat({ gio_hd_ngay_nghi: cu2, gio_hd_ngay_dac_biet: J([{ ngay: '2026-11-09', mo: '10:00', dong: '20:00', ly_do: 'x' }]), gio_hd_bao_truoc_ngay: '7', gio_hd_cau_bao_nghi: 'Câu' });
    k('D5 nạp từ cài đặt production CŨ ({ ngay }) rồi lưu: không mất ngày nào, thành { tu, den } đúng; hai khoá còn lại giữ nguyên',
      bang(nap.ngayNghi, [{ tu: '2026-11-03', den: '2026-11-03', ly_do: 'Giỗ' }, { tu: '2026-11-04', den: '2026-11-04', ly_do: 'Giỗ' }]) && nap.baoTruoc === '7' && nap.cauBao === 'Câu'
      && bang(nap.dacBiet, [{ ngay: '2026-11-09', mo: '10:00', dong: '20:00', ly_do: 'x' }]));
    const thanMoi = M.thanLuu(nap);
    k('D5 thanLuu: ĐÚNG 4 khoá gio_hd_*, mọi giá trị là chuỗi, server nhận được cả bốn', bang(Object.keys(thanMoi).sort(), ['gio_hd_bao_truoc_ngay', 'gio_hd_cau_bao_nghi', 'gio_hd_ngay_dac_biet', 'gio_hd_ngay_nghi'])
      && Object.values(thanMoi).every((v) => typeof v === 'string') && require(path.join(GOC, 'server', 'utils', 'gioHoatDong.js')).kiemCaiDat(thanMoi) === null, J(thanMoi));
    k('D5 nạp khi kho CHƯA có bốn khoá mới (bản cài đặt cũ): hai danh sách rỗng · báo trước = "3" (mặc định) · câu báo rỗng', bang(M.napCaiDat({}), { ngayNghi: [], dacBiet: [], baoTruoc: '3', cauBao: '' }), J(M.napCaiDat({})));
    k('D5 thanLuu giữ NGUYÊN VĂN câu báo nghỉ đã sửa (không mất khi lưu)', M.thanLuu({ ngayNghi: [], dacBiet: [], baoTruoc: '3', cauBao: 'Nghỉ {ly_do} nhé' }).gio_hd_cau_bao_nghi === 'Nghỉ {ly_do} nhé');
    k('D5 thanLuu: bỏ dòng trống (nút "Thêm" bấm mà chưa điền) ở CẢ HAI danh sách, cắt khoảng trắng ô báo trước',
      bang(JSON.parse(M.thanLuu({ ngayNghi: [{ tu: '', den: '', ly_do: '' }], dacBiet: [{ ngay: '', mo: '', dong: '', ly_do: '' }], baoTruoc: ' 5 ', cauBao: '' }).gio_hd_ngay_nghi), [])
      && M.thanLuu({ ngayNghi: [], dacBiet: [{ ngay: '', mo: '', dong: '', ly_do: '' }], baoTruoc: ' 5 ', cauBao: '' }).gio_hd_ngay_dac_biet === '[]'
      && M.thanLuu({ ngayNghi: [], dacBiet: [], baoTruoc: ' 5 ', cauBao: '' }).gio_hd_bao_truoc_ngay === '5');
    const ok0 = { ngayNghi: [], dacBiet: [], baoTruoc: '3' };
    k('D5 loiTruocKhiLuu: hợp lệ → null · lỗi ở từng ô → câu lỗi ĐÚNG ô, ô khác null',
      M.loiTruocKhiLuu(ok0) === null
      && ((l) => typeof l?.nghi === 'string' && l.dacBiet === null && l.baoTruoc === null)(M.loiTruocKhiLuu({ ...ok0, ngayNghi: [{ tu: '2026-11-05', den: '2026-11-03', ly_do: '' }] }))
      && ((l) => l?.nghi === null && typeof l?.dacBiet === 'string' && l.baoTruoc === null)(M.loiTruocKhiLuu({ ...ok0, dacBiet: [{ ngay: '2026-11-03', mo: '10:00', dong: '10:00', ly_do: '' }] }))
      && ((l) => l?.nghi === null && l.dacBiet === null && typeof l?.baoTruoc === 'string')(M.loiTruocKhiLuu({ ...ok0, baoTruoc: '31' })));
    k('D5 dòng chỉ có LÝ DO (chưa chọn ngày) → báo đỏ, không âm thầm bỏ chữ (cả hai danh sách)', typeof M.loiNghi([{ tu: '', den: '', ly_do: 'Tết' }]) === 'string'
      && typeof M.loiDacBiet([{ ngay: '', mo: '', dong: '', ly_do: 'Mở muộn' }]) === 'string');
    const dbTrong = { ngay: '', mo: '', dong: '', ly_do: '' };
    k('D5 HAI dòng đặc biệt trống (bấm "Thêm" hai lần, chưa điền) → KHÔNG báo đỏ oan "trùng ngày", cả loiDacBiet lẫn loiTruocKhiLuu',
      M.loiDacBiet([dbTrong, { ...dbTrong }]) === null && M.loiTruocKhiLuu({ ngayNghi: [], dacBiet: [dbTrong, { ...dbTrong }], baoTruoc: '3' }) === null);
    const hai = M.thanLuu({ ngayNghi: [{ tu: '2026-11-03', den: '2026-11-04', ly_do: 'a' }, { tu: '2026-11-10', den: '2026-11-10', ly_do: 'b' }],
      dacBiet: [{ ngay: '2026-11-05', mo: '10:00', dong: '20:00', ly_do: 'c' }, { ngay: '2026-11-06', mo: '09:00', dong: '18:00', ly_do: 'd' }], baoTruoc: '3', cauBao: '' });
    k('D5 thanLuu NHIỀU dòng (2 kỳ nghỉ + 2 ngày đặc biệt) đều ra đủ và máy chủ nhận lại', JSON.parse(hai.gio_hd_ngay_nghi).length === 2 && JSON.parse(hai.gio_hd_ngay_dac_biet).length === 2
      && require(path.join(GOC, 'server', 'utils', 'gioHoatDong.js')).kiemCaiDat(hai) === null, J(hai));
    const co = (cau, s) => typeof cau === 'string' && cau.includes(s);
    k('D2 chữ câu lỗi đúng TỪNG nhánh của loiNghi (thiếu ngày · đến trước từ · quá 60 ngày)',
      co(M.loiNghi([{ tu: '2026-11-03', den: '', ly_do: '' }]), 'chọn đủ') && co(M.loiNghi([{ tu: '2026-11-05', den: '2026-11-03', ly_do: '' }]), 'cùng hoặc sau')
      && co(M.loiNghi([{ tu: '2026-11-01', den: '2026-12-31', ly_do: '' }]), '60 ngày'));
    k('D2 chữ câu lỗi đúng TỪNG nhánh của loiDacBiet (thiếu ngày · thiếu giờ · mo = dong · trùng ngày)',
      co(M.loiDacBiet([{ ngay: '', mo: '10:00', dong: '20:00', ly_do: '' }]), 'chọn ngày') && co(M.loiDacBiet([{ ngay: '2026-11-03', mo: '', dong: '20:00', ly_do: '' }]), 'đủ giờ')
      && co(M.loiDacBiet([{ ngay: '2026-11-03', mo: '10:00', dong: '10:00', ly_do: '' }]), 'trùng nhau')
      && co(M.loiDacBiet([{ ngay: '2026-11-03', mo: '10:00', dong: '20:00', ly_do: '' }, { ngay: '2026-11-03', mo: '11:00', dong: '20:00', ly_do: '' }]), 'một dòng'));
    k('D5 dòng chỉ có lý do TOÀN KHOẢNG TRẮNG = dòng trống: không báo đỏ, không lưu (cả hai danh sách)', M.loiNghi([{ tu: '', den: '', ly_do: '   ' }]) === null
      && M.loiDacBiet([{ ngay: '', mo: '', dong: '', ly_do: '   ' }]) === null && bang(M.luuNghi([{ tu: '', den: '', ly_do: '  ' }]), []) && bang(M.luuDacBiet([{ ngay: '', mo: '', dong: '', ly_do: '  ' }]), []));
    k('D5 suaDongNghi: chọn Từ ngày khi Đến ngày trống → Đến ngày = Từ ngày · đổi tiếp sang ngày muộn hơn (Đến đang bằng Từ cũ) → Đến theo',
      bang(M.suaDongNghi({ tu: '', den: '', ly_do: '' }, 'tu', '2026-11-03'), { tu: '2026-11-03', den: '2026-11-03', ly_do: '' })
      && M.suaDongNghi({ tu: '2026-11-03', den: '2026-11-03', ly_do: '' }, 'tu', '2026-11-10').den === '2026-11-10');
    k('D5 suaDongNghi: Đến ngày đã chọn KHÁC Từ ngày thì giữ nguyên · sửa Đến / lý do không đụng ngày kia',
      M.suaDongNghi({ tu: '2026-11-03', den: '2026-11-07', ly_do: '' }, 'tu', '2026-11-04').den === '2026-11-07'
      && M.suaDongNghi({ tu: '2026-11-03', den: '', ly_do: '' }, 'den', '2026-11-05').tu === '2026-11-03' && M.suaDongNghi({ tu: '2026-11-03', den: '', ly_do: '' }, 'ly_do', 'x').den === '');
    k('D5 màn: nhãn ô "Từ ngày" · "Đến ngày" (đứng ngay trước ô chọn ngày), khối "Ngày giờ đặc biệt", ô "Báo trước (ngày)"',
      />Từ ngày\s*<input/.test(man) && />Đến ngày\s*<input/.test(man) && />Ngày giờ đặc biệt<\/div>/.test(man) && />Báo trước \(ngày\)<\/div>/.test(man));
    // Phần dây nối màn ↔ hàm thuần: không có jsdom ở kho này (như thu_GIAO3) nên dò ĐÚNG dòng nối; hành vi của chúng nằm ở các ca trên.
    k('D5 màn nối: nạp bằng napCaiDat → 4 ô state · thanh "chưa lưu" theo dõi cả 4 ô mới · lưu bằng ...thanLuu(4 ô) · kiểm bằng loiTruocKhiLuu rồi setLoiO + baoLoi · sửa kỳ nghỉ bằng suaDongNghi',
      /napCaiDat\(s\)/.test(man) && /setNgayNghi\(moi\.ngayNghi\)/.test(man) && /setDacBiet\(moi\.dacBiet\)/.test(man) && /setBaoTruoc\(moi\.baoTruoc\)/.test(man) && /setCauBao\(moi\.cauBao\)/.test(man)
      && /chup\(\{ coLich: !!l, lich: lichMoi, \.\.\.moi,/.test(man) && /useThayDoi\(\{ coLich, lich, ngayNghi, dacBiet, baoTruoc, cauBao,/.test(man)
      && /\.\.\.thanLuu\(\{ ngayNghi, dacBiet, baoTruoc, cauBao \}\)/.test(man) && /loiTruocKhiLuu\(\{ ngayNghi, dacBiet, baoTruoc \}\)/.test(man) && /setLoiO\(loiMoi\)/.test(man)
      && /baoLoi\('Chưa lưu giờ hoạt động được', 'Sửa chỗ báo đỏ/.test(man) && /suaDongNghi\(d, truong, v\)/.test(man));
    k('D5 màn: có lỗi thì CHẶN lưu — `if (loiMoi) { setLoiO(loiMoi); baoLoi(…); return; }` đứng TRƯỚC cuộc gọi PUT (dò đúng khối; không jsdom)',
      /if \(loiMoi\) \{\s*setLoiO\(loiMoi\);\s*baoLoi\([^\n]*\);\s*return;\s*\}/.test(man) && man.indexOf('if (loiMoi) {') < man.indexOf("api.put('/settings'"));
    k('D5 màn: hiện câu lỗi dưới đúng ba chỗ (loiO.nghi · loiO.dacBiet · loiO.baoTruoc)', /<LoiO loi=\{loiO\.nghi\} \/>/.test(man) && /<LoiO loi=\{loiO\.dacBiet\} \/>/.test(man) && /<LoiO loi=\{loiO\.baoTruoc\} \/>/.test(man));
    function HD_ok(dong) { return require(path.join(GOC, 'server', 'utils', 'gioHoatDong.js')).kiemCaiDat({ gio_hd_ngay_nghi: J(dong) }) === null; }
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] hợp đồng /api/kh');
  await chay('E', async () => {
    const md = fs.readFileSync(path.join(GOC, 'HOP_DONG_API_KH.md'), 'utf8');
    const pb = Number((md.match(/^PHIEN_BAN: (\d+)$/m) || [])[1]);
    const khoi = md.match(/\{ "pt": "GET", "duong": "\/gio-hoat-dong"[^\n]*/);
    k('E1 khối máy đọc của /gio-hoat-dong ghi trường "bao_nghi"', !!khoi && khoi[0].includes('"bao_nghi"'), khoi ? khoi[0].slice(0, 80) : 'không thấy dòng');
    k('E1 câu mô tả hom_nay không còn nói "chưa cài lịch → null" tuyệt đối: ghi ngoại lệ ngày giờ đặc biệt', /chưa cài lịch \/ nghỉ → `null`[^.]*trừ khi hôm nay là ngày giờ đặc biệt/.test(md));
    k('E1 PHIEN_BAN ≥ 27 và nhật ký có dòng NGHI-LE-1', pb >= 27 && /^- v\d+ · .*NGHI-LE-1/m.test(md), `v${pb}`);
  });

  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}  (SỐ CA ${dat + hong})\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
