/**
 * KHOP-TIEN-1 — so số mọi nơi với trọng tài, in dòng lệch người đọc được:
 *   ✗ D07 quầy · Tổng phải trả · giỏ quầy 45.000đ · tờ in quầy 45.500đ · trọng tài 45.000đ
 * Một PHÉP = một đại lượng ở một nơi. Nơi không có đại lượng (undefined / null) thì không so — TRỪ số BẮT BUỘC: `noi._batBuoc` (soKhaiBao,
 * doc_noi.js đặt theo kênh) → nơi vắng hoặc số vắng = HỎNG ("Thiếu nơi" / "Thiếu số"), không được im lặng bỏ qua (soát vòng 1: bill App rỗng vẫn xanh).
 * Số đọc ra không phải số (NaN) = HỎNG (nơi đó in sai).
 */
const { diemMaBill } = require('./trong_tai.js');
const { HE_SO_MA_BILL } = require('./dung.js');

const TEN = {
  tam_tinh: 'Tạm tính', giam_gv: 'Giảm Giờ vàng', giam_dot: 'Ưu đãi đợt', giam_hang: 'Giảm hạng', giam_ma: 'Mã giảm', giam_voucher: 'Voucher',
  giam_ship: 'Giảm phí giao', giam_aha: 'Mã Ahamove', phi_goc: 'Phí giao gốc', phi_khach: 'Phí giao khách trả', tong: 'Tổng phải trả',
  thanh_toan: 'Thanh toán (sau làm tròn)', tru_vi: 'Trừ tài khoản', tru_vi_me: 'Trừ tài khoản mẹ', qua_dung: 'Phần quà chào mừng', con_lai: 'Còn phải trả',
  lam_tron: 'Làm tròn', tien_mat_thu: 'Tiền mặt thu', chuyen_khoan: 'Chuyển khoản', tra_lai: 'Trả lại khách', diem: 'Điểm cộng', vi_doi: 'Ví đổi',
  tien_mon: 'Tiền món (sau giảm từng dòng)', diem_doi: 'Điểm đổi', bc_tong: 'Báo cáo: tổng bán', bc_tien_mat: 'Báo cáo: tiền mặt', bc_ck: 'Báo cáo: chuyển khoản',
  thuc_thu: 'Thực thu (Đối soát)', diem_ma: 'Điểm hứa ở ô mã bill (× hệ số đơn đầu)', so_don: 'Số đơn ghi', tien_ve_vi: 'Tiền vào ví', hoan_tra: 'Báo cáo: hoàn trả',
  giam_tong: 'Tổng giảm (Giờ vàng + đợt + hạng + mã + voucher món)', tien_le_vi: 'Tiền lẻ cộng vào ví', tien_thua: 'Tiền thừa chờ nhận bằng mã bill',
  // KHOP-TIEN-2a — đại lượng của danh sách trắng (bảng ở bang_noi.js): hai trường cùng nghĩa = hai tên, cùng số mong
  giam_tong_cu: 'Tổng giảm (cột discount)', giam_voucher_dong: 'Voucher món (Σ từng voucher)', giam_dot_dong: 'Ưu đãi đợt (Σ từng đợt)',
  giam_ship_dong: 'Giảm phí giao (Σ voucher phí giao)', giam_ma_voucher: 'Giảm mã + voucher món (một dòng)', giam_man: 'Màn khách: Σ dòng giảm',
  tam_tinh_dong: 'Tạm tính (Σ thành tiền gốc từng dòng)', tam_tinh_ly: 'Tạm tính (Σ giá × số lượng)', tam_tinh_bc: 'Báo cáo: Σ tiền theo món',
  tien_mon_ly: 'Tiền món (Σ đơn giá sau giảm × số lượng)', tien_mon_chu: 'Tiền món (chữ "Giá gốc A → B")',
  diem_truoc: 'Điểm trước đơn', diem_co: 'Điểm hiện có', diem_doi_qua: 'Điểm đổi quà trong đơn', diem_dong: 'Điểm cộng (dòng sổ điểm của đơn)', diem_ghi_no: 'Điểm cộng lúc ghi nợ (đơn nợ cũ)', he_so_ma: 'Hệ số nhân điểm mã bill (lần đầu)',
  vi_sau_le: 'Số dư ví sau đơn (tiền lẻ vào ví)', vi_sau_tk: 'Số dư ví sau đơn (balance_after)', ma_gia_tri: 'Tham số mã giảm', co_ma: 'Báo cáo: đơn có mã',
  qua_dung_duoc: 'Quà chào mừng dùng được (báo giá)', qua_dat: 'Quà chào mừng đã trả (lúc đặt)', da_tra: 'Đã trả (App)', tru_vi_tra: 'Trừ tài khoản (dòng đã trả)',
  tien_ve_vi_app: 'Tiền về đã cộng ví (App)', no: 'Còn nợ', doanh_thu_thuan: 'Báo cáo: doanh thu thuần', so_don_xong: 'Báo cáo: số đơn xong',
  so_don_tat: 'Báo cáo: tổng số đơn', so_don_huy: 'Báo cáo: số đơn huỷ', kha_dung_doi: 'Ví khả dụng đổi', qua_doi: 'Quà chào mừng trong ví đổi',
  thuong_doi: 'Ví thưởng đổi', giu_doi: 'Ví đang giữ đổi', chi_vi_doi: 'Ví: tổng chi đổi', nap_doi: 'Ví: tổng nạp đổi', hoan_tm: 'Hoàn tiền mặt', hoan_ck: 'Hoàn chuyển khoản',
  // KHOP-TIEN-2b — số tiền nằm TRONG chuỗi QR, số dư App hiện, sổ ví App; đơn sàn
  diem_du_kien: 'Điểm dự kiến (giỏ)', tru_vi_ca: 'Trừ tài khoản (gồm tài khoản mẹ)', qr_tien: 'Số tiền trong mã QR', vi_con: 'Số dư App hiện sau đơn', vi_app: 'Sổ ví App (Σ dòng của đơn)',
  san_kenh: 'Sàn: tổng giá sàn', san_giam: 'Sàn: giảm quán chịu', san_phi: 'Sàn: phí', san_thue: 'Sàn: thuế', san_ve: 'Sàn: dự kiến về', san_thu: 'Sàn thu hộ', san_mon: 'Sàn: Σ dòng món',
  san_don: 'Sàn: số đơn', san_huy: 'Sàn: số đơn huỷ', san_ket: 'Tiền vào két / tài khoản / ví (đơn sàn phải 0)', san_combo: 'Sàn: tiền combo (sổ combo)',
  // CT-1c — đơn chương trình đặc biệt
  giam_ct: 'Giảm chương trình', giam_ct_dong: 'Giảm chương trình (Σ từng dòng món)', ct_mien: 'Chương trình: tiền miễn', ct_giam: 'Chương trình: tiền giảm phần còn lại',
  // COMBO-1c — phần combo của đơn (cộng mọi combo × số suất)
  combo_gia: 'Combo: giá bán (giá + chênh)', combo_le: 'Combo: giá lẻ cộng lại', combo_chenh: 'Combo: tiền chênh', combo_topping: 'Combo: topping bên trong', combo_mon: 'Combo: số món bán trong combo',
};
/** Điều kiện "k?x" ngoài tên đại lượng (mong 1 / 0): co_kh = đơn có tài khoản khách · tra_tm / tra_ck = cách trả bộ kiểm tự chọn ở quầy là tiền mặt / trả
 *  tài khoản, hay chuyển khoản (tay / QR) — vắng (đơn App, thao tác sau bán) thì cả hai 0. *  in_diem (CT-1c) = tờ in có khối điểm: có tài khoản khách VÀ không phải đơn chương trình tắt điểm. */
const DK = ['co_kh', 'tra_tm', 'tra_ck', 'in_diem'];
/** MỘT chỗ cho "cách trả nào là tiền mặt" (màn cảm ơn ghi số tiền là tiền mặt thu) — bang_noi.js (màn cảm ơn) và doc_noi.js (CACH_CO_CHOT) gọi lại, không viết lại. */
const CACH_TM = ['tien_mat', 'tai_khoan'];
const laTraTm = (cach) => CACH_TM.includes(cach);
const dd = (n) => (Number.isFinite(n) ? (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ' : String(n));
const DIEM = ['diem', 'diem_du_kien', 'diem_doi', 'diem_ma', 'diem_truoc', 'diem_co', 'diem_doi_qua', 'diem_dong', 'diem_ghi_no'], DEM = ['so_don', 'so_don_xong', 'so_don_tat', 'so_don_huy', 'co_ma', 'ma_gia_tri', 'he_so_ma', 'combo_mon', 'san_don', 'san_huy'];
const donVi = (k, n) => (DIEM.includes(k) ? (Number.isFinite(n) ? `${n} điểm` : String(n)) : DEM.includes(k) ? String(n) : dd(n));

/** Số mong đợi của từng đại lượng, suy từ kết quả trọng tài (tinhDon). ngu = đầu vào bộ kiểm TỰ có trước đơn (không hỏi máy chủ sau đơn):
 *  { co_kh, vi, diem, qua, kha_dung (ảnh chụp trước đơn), ma_giam (mã bộ kiểm tự cài), cach_man (cách trả bộ kiểm tự chọn ở quầy) } — vắng thì như KHOP-TIEN-1. */
function mong(tt, giao, ngu = {}) {
  const m = { ...tt };
  m.thanh_toan = tt.tong + tt.lam_tron;
  m.vi_doi = -tt.tru_vi + (tt.tien_le === 'vao_vi' ? tt.lam_tron : 0);
  m.tien_mon = tt.dong.reduce((s, d) => s + d.cuoi, 0);
  m.diem_ma = diemMaBill(tt.diem, HE_SO_MA_BILL);   // bill vãng lai hứa "như người nhận lần đầu" (hoaDon.js dungMaNhanDiem)
  m.thuc_thu = tt.tien_mat_thu + tt.chuyen_khoan;   // tiền thật quán nhận (reports.js thuc_thu = doiSoat.soSach: tiền mặt ròng + chuyển khoản ròng)
  m.phi_goc = giao ? giao.phi : 0;
  for (const k of ['giam_ct', 'ct_mien', 'ct_giam']) m[k] = tt[k] ?? 0;   // CT-1c: đơn không chương trình → mọi nơi phải 0 / vắng
  m.giam_ct_dong = m.giam_ct;
  m.giam_tong = tt.giam_gv + tt.giam_dot + tt.giam_hang + m.giam_ct + tt.giam_ma + tt.giam_voucher;   // cột giảm của đơn (orders.js totalDiscountAmount)
  m.tien_le_vi = tt.tien_le === 'vao_vi' ? tt.lam_tron : 0;   // QĐ LAM-TRON-1: khách có tài khoản — phần làm tròn lên vào ví
  m.tien_thua = tt.tien_le === 'cho' ? tt.lam_tron : 0;   // vãng lai tròn lên — chờ nhận bằng mã bill
  // KHOP-TIEN-2a
  m.co_kh = ngu.co_kh ? 1 : 0;
  m.in_diem = m.co_kh && !tt.ct_khong_diem ? 1 : 0;
  m.tra_tm = laTraTm(ngu.cach_man) ? 1 : 0;   // cách trả bộ kiểm tự chọn ở quầy (màn cảm ơn)
  m.tra_ck = ngu.cach_man && !m.tra_tm ? 1 : 0;
  if (ngu.co_kh === false) m.diem = m.diem_du_kien = 0;   // vãng lai: không tài khoản nào được cộng (giỏ quầy diem_du_kien = 0 khi không SĐT)
  if (ngu.co_kh === true || tt.ct_khong_diem) m.diem_ma = 0;   // có tài khoản: không in ô mã nhận điểm
  Object.assign(m, { giam_tong_cu: m.giam_tong, giam_voucher_dong: tt.giam_voucher, giam_dot_dong: tt.giam_dot, giam_ship_dong: tt.giam_ship,
    giam_ma_voucher: tt.giam_ma + tt.giam_voucher, giam_man: m.giam_tong + tt.giam_ship,   // màn khách: mọi voucher (cả phí giao), không mã Ahamove (manKhach.js)
    tam_tinh_dong: tt.tam_tinh, tam_tinh_ly: tt.tam_tinh, tam_tinh_bc: tt.tam_tinh, tien_mon_ly: m.tien_mon, tien_mon_chu: m.tien_mon,
    diem_truoc: ngu.diem ?? 0, diem_doi_qua: 0, diem_dong: m.diem, da_tra: tt.tong, tru_vi_tra: tt.tru_vi, doanh_thu_thuan: tt.tong, tien_ve_vi_app: 0, no: 0,
    so_don_xong: 1, so_don_tat: 1, so_don_huy: 0, hoan_tra: 0, kha_dung_doi: m.vi_doi, qua_doi: -tt.qua_dung, thuong_doi: 0, giu_doi: 0, chi_vi_doi: tt.tru_vi,
    nap_doi: 0, hoan_tm: 0, hoan_ck: 0 });
  m.diem_co = m.diem_truoc + m.diem;
  const viSau = (ngu.vi ?? 0) + m.vi_doi;   // balance_after: số dư sau khi đơn ĐỘNG tới ví (trừ ví / tiền lẻ vào ví), không động thì 0 (orders.js balanceAfter)
  m.vi_sau_le = tt.tien_le === 'vao_vi' ? viSau : 0;
  m.vi_sau_tk = tt.tru_vi > 0 || tt.tien_le === 'vao_vi' ? viSau : 0;
  const coMa = !!ngu.ma_giam && tt.giam_ma > 0;   // mã được ghi khi nó thắng (giảm > 0)
  m.ma_gia_tri = coMa ? ngu.ma_giam.gia_tri : 0;
  m.co_ma = coMa ? 1 : 0;
  m.qr_tien = ngu.cach_man && ngu.cach_man !== 'payos' ? 0 : tt.con_lai;   // KHOP-TIEN-2b: QR đòi ĐÚNG phần còn phải trả; cách khác không có QR
  m.tru_vi_ca = tt.tru_vi + (tt.tru_vi_me || 0);   // báo cáo ngày + màn khách: một dòng "tài khoản" gồm ví mình và ví mẹ
  m.vi_con = viSau;
  m.vi_app = m.vi_doi;
  m.qua_dung_duoc = Math.min(ngu.qua ?? 0, Math.max(0, Math.min(ngu.kha_dung ?? 0, tt.tong)));   // donApp.js quaDungDuoc: quà ≤ phần ví giữ = min(khả dụng, tổng)
  m.qua_dat = tt.con_lai === 0 ? tt.qua_dung : 0;   // đặt đơn App: chỉ đơn trả đủ bằng ví có đơn thật ngay (donApp.js traDon)
  for (const k of ['combo_gia', 'combo_le', 'combo_chenh', 'combo_topping', 'combo_mon']) m[k] = tt[k] ?? 0;   // COMBO-1c: đơn không combo → mọi nơi phải 0 / vắng
  m._noi = giaTrenBill(m);
  return m;
}
/** Số mong RIÊNG của một nơi. Hai quyết định sau KHOP-TIEN đổi giá in từng dòng: món trong App = giá niêm yết ở mọi trạng thái đơn (SUA-TIEN-1 P3,
 *  hợp đồng v67); bill trong Giờ vàng in giá niêm yết từng món + MỘT dòng tổng "Giảm Giờ vàng" (SUA-TIEN-1 P16).
 *  KHOP-TIEN-2b: áp cho MỌI đơn (trước đó chỉ đơn có combo). */
function giaTrenBill(m) {
  const bill = m.tien_mon + m.giam_gv, app = m.tam_tinh;
  const ba = { tien_mon: bill, tien_mon_ly: bill, tien_mon_chu: bill };
  return { 'hoá đơn máy chủ': ba, 'cây tờ in': ba, 'cây tờ lưu': ba, 'bill trong App': ba, 'món trong App': { tien_mon: app, tien_mon_ly: app } };
}

/** So một đơn với trọng tài. Trả { phep, hong: [dòng] }. nhan = "D07 quầy". */
const soDon = (nhan, noi, tt, giao, ngu) => soMong(nhan, noi, mong(tt, giao, ngu));

const vang = (v) => v === undefined || v === null;

const khoa = (s) => s.split('?')[0];
/** "k" luôn phải có · "k?" khi trọng tài mong k ≠ 0 · "k?x" khi trọng tài mong x ≠ 0 (số dư ví chỉ in khi có tiền lẻ vào ví). */
function canCo(s, m) {
  const [k, dk] = s.split('?');
  if (!TEN[k] || (dk && !TEN[dk] && !DK.includes(dk))) throw new Error(`canCo("${s}"): tên đại lượng / điều kiện lạ — khai sai thì phép không bao giờ bắt buộc (L4)`);
  return dk === undefined || (!vang(m[dk || k]) && m[dk || k] !== 0);
}

/** Khai báo nơi / số của `noi._batBuoc` ({ nơi: [đại lượng] }) — cú pháp ở canCo. Nơi / số ĐỌC được mà không khai = HỎNG "Chưa khai báo" — mọi số đặt
 *  có điều kiện phải được quyết: bắt buộc hay được vắng (soát vòng 2). Nơi DỰNG TAY (thao tác sau bán, đơn tự chạy — không có `_batBuoc`): mọi số đã
 *  đặt là bắt buộc, vắng = "Thiếu số" (soát vòng 3: trả lời nhập mã bỏ tien_thua vẫn xanh). Trả dòng hỏng; phep += số phép. */
function soKhaiBao(nhan, noi, m) {
  const bb = noi._batBuoc;
  let phep = 0;
  const hong = [];
  if (!bb) {
    for (const [ten, v] of Object.entries(noi)) {
      const ks = Object.keys(v || {}).filter((k) => TEN[k]);   // phép đếm ở soMong (số có mặt), ở đây chỉ báo số vắng
      const thieu = ks.filter((k) => vang(v[k]));
      if (thieu.length) hong.push(`✗ ${nhan} · Thiếu số · ${ten}: ${thieu.map((k) => TEN[k]).join(', ')}`);
    }
    return { phep, hong };
  }
  for (const [ten, ds] of Object.entries(bb)) {
    const can = ds.filter((s) => canCo(s, m)).map(khoa);
    phep += can.length;
    if (!noi[ten]) { hong.push(`✗ ${nhan} · Thiếu nơi · ${ten} không đọc được`); continue; }
    const thieu = can.filter((k) => vang(noi[ten][k]));
    if (thieu.length) hong.push(`✗ ${nhan} · Thiếu số · ${ten}: ${thieu.map((k) => TEN[k]).join(', ')}`);
  }
  for (const [ten, v] of Object.entries(noi)) {
    const khai = (bb[ten] || []).map(khoa);
    const la = bb[ten] ? Object.keys(v || {}).filter((k) => TEN[k] && !khai.includes(k)) : ['(cả nơi)'];
    if (la.length) hong.push(`✗ ${nhan} · Chưa khai báo · ${ten}: ${la.join(', ')} (doc_noi.js batBuoc)`);
  }
  return { phep, hong };
}

/** So số đọc ở các nơi với số mong `m` (đại lượng → số). */
function soMong(nhan, noi, m) {
  const { phep: p0, hong } = soKhaiBao(nhan, noi, m);
  hong.unshift(...(noi._hong || []).map((h) => `✗ ${nhan} · ${h}`));   // danh sách trắng: trường chưa xếp / chờ đợt sau mà có số / nhiều lá
  let phep = p0;
  for (const k of Object.keys(TEN)) {
    const co = Object.entries(noi).filter(([, v]) => v && !vang(v[k]));
    if (!co.length) continue;
    const canRa = (n) => m._noi?.[n]?.[k] ?? m[k];
    const lech = co.filter(([n, v]) => Number(v[k]) !== canRa(n));
    phep += co.length;
    if (lech.length) hong.push(`✗ ${nhan} · ${TEN[k]} · ${co.map(([n, v]) => `${n} ${donVi(k, Number(v[k]))}${canRa(n) !== m[k] ? ` (phải ${donVi(k, canRa(n))})` : ''}`).join(' · ')} · trọng tài ${donVi(k, m[k])}`);
  }
  return { phep, hong };
}

/** Luật CHẶN của trọng tài → mã lỗi máy chủ phải trả (4xx). Chuỗi = `code`; biểu thức = lỗi cũ CHƯA có `code` (orders.js F2 "Giờ vàng … kiểu %" — Phát hiện)
 *  → so câu lỗi. null = chưa có đơn nào của phiếu này đi tới (thẻ / nạp / gift) → gặp là báo, không đoán mã. */
const MA_CHAN = { ma_khong_co_mon: 'MA_KHONG_CO_MON', ma_phan_tram_trong_gio_vang: /Giờ vàng.*kiểu %/, voucher_phan_tram_trong_gio_vang: 'VOUCHER_PHAN_TRAM_FLASH',
  hai_voucher_phan_tram: 'VOUCHER_PHAN_TRAM_HAI', combo_chi_voucher_tien: 'COMBO_CHI_VOUCHER_TIEN', qua_so_voucher: 'VUOT_SO_VOUCHER', ct_mot_uu_dai: 'CT_MOT_UU_DAI', ct_khong_voucher_pt: 'CT_KHONG_VOUCHER_PT', ct_mon_dau: 'CT_MON_DAU_KHONG_HOP_LE', don_chi_tien_that: null };
const chanDung = (m, loi) => (typeof m === 'string' ? loi?.code === m : m instanceof RegExp && !loi?.code && m.test(String(loi?.error || '')));

/** Dòng tổng — kiem_tra_truoc_khi_giao.js đọc mẫu `<n> phép · <k> chỗ hỏng`. */
const dongTong = (soDon, phep, soHong, giay) => `Khớp tiền: ${soDon} đơn · ${phep} phép · ${soHong} chỗ hỏng · ${giay.toFixed(1)} s`;
/** Đại lượng của một dòng lệch ("✗ D07 quầy · Tổng phải trả · …" → "Tổng phải trả") — rút gọn giữ ĐÚNG loại lệch, không trôi sang lệch khác. */
const daiLuong = (dong) => String(dong).split(' · ')[1] || '';

module.exports = { soDon, soMong, soKhaiBao, mong, canCo, TEN, DK, CACH_TM, laTraTm, donVi, dongTong, daiLuong, MA_CHAN, chanDung };
