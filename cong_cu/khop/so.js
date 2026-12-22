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
};
const dd = (n) => (Number.isFinite(n) ? (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ' : String(n));
const donVi = (k, n) => (k === 'diem' || k === 'diem_doi' || k === 'diem_ma' ? (Number.isFinite(n) ? `${n} điểm` : String(n)) : k === 'so_don' ? String(n) : dd(n));

/** Số mong đợi của từng đại lượng, suy từ kết quả trọng tài (tinhDon). */
function mong(tt, giao) {
  const m = { ...tt };
  m.thanh_toan = tt.tong + tt.lam_tron;
  m.vi_doi = -tt.tru_vi + (tt.tien_le === 'vao_vi' ? tt.lam_tron : 0);
  m.tien_mon = tt.dong.reduce((s, d) => s + d.cuoi, 0);
  m.diem_ma = diemMaBill(tt.diem, HE_SO_MA_BILL);   // bill vãng lai hứa "như người nhận lần đầu" (hoaDon.js dungMaNhanDiem)
  m.thuc_thu = tt.tien_mat_thu + tt.chuyen_khoan;   // tiền thật quán nhận (reports.js thuc_thu = doiSoat.soSach: tiền mặt ròng + chuyển khoản ròng)
  m.phi_goc = giao ? giao.phi : 0;
  m.giam_tong = tt.giam_gv + tt.giam_dot + tt.giam_hang + tt.giam_ma + tt.giam_voucher;   // cột giảm của đơn (orders.js totalDiscountAmount)
  m.tien_le_vi = tt.tien_le === 'vao_vi' ? tt.lam_tron : 0;   // QĐ LAM-TRON-1: khách có tài khoản — phần làm tròn lên vào ví
  m.tien_thua = tt.tien_le === 'cho' ? tt.lam_tron : 0;   // vãng lai tròn lên — chờ nhận bằng mã bill
  return m;
}

/** So một đơn với trọng tài. Trả { phep, hong: [dòng] }. nhan = "D07 quầy". */
const soDon = (nhan, noi, tt, giao) => soMong(nhan, noi, mong(tt, giao));

const vang = (v) => v === undefined || v === null;

const khoa = (s) => s.split('?')[0];
/** "k" luôn phải có · "k?" khi trọng tài mong k ≠ 0 · "k?x" khi trọng tài mong x ≠ 0 (số dư ví chỉ in khi có tiền lẻ vào ví). */
function canCo(s, m) {
  const [k, dk] = s.split('?');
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
  let phep = p0;
  for (const k of Object.keys(TEN)) {
    const co = Object.entries(noi).filter(([, v]) => v && !vang(v[k]));
    if (!co.length) continue;
    const lech = co.filter(([, v]) => Number(v[k]) !== m[k]);
    phep += co.length;
    if (lech.length) hong.push(`✗ ${nhan} · ${TEN[k]} · ${co.map(([n, v]) => `${n} ${donVi(k, Number(v[k]))}`).join(' · ')} · trọng tài ${donVi(k, m[k])}`);
  }
  return { phep, hong };
}

/** Luật CHẶN của trọng tài → mã lỗi máy chủ phải trả (4xx). Chuỗi = `code`; biểu thức = lỗi cũ CHƯA có `code` (orders.js F2 "Giờ vàng … kiểu %" — Phát hiện)
 *  → so câu lỗi. null = chưa có đơn nào của phiếu này đi tới (thẻ / nạp / gift) → gặp là báo, không đoán mã. */
const MA_CHAN = { ma_khong_co_mon: 'MA_KHONG_CO_MON', ma_phan_tram_trong_gio_vang: /Giờ vàng.*kiểu %/, voucher_phan_tram_trong_gio_vang: 'VOUCHER_PHAN_TRAM_FLASH',
  hai_voucher_phan_tram: 'VOUCHER_PHAN_TRAM_HAI', don_chi_tien_that: null };
const chanDung = (m, loi) => (typeof m === 'string' ? loi?.code === m : m instanceof RegExp && !loi?.code && m.test(String(loi?.error || '')));

/** Dòng tổng — kiem_tra_truoc_khi_giao.js đọc mẫu `<n> phép · <k> chỗ hỏng`. */
const dongTong = (soDon, phep, soHong, giay) => `Khớp tiền: ${soDon} đơn · ${phep} phép · ${soHong} chỗ hỏng · ${giay.toFixed(1)} s`;
/** Đại lượng của một dòng lệch ("✗ D07 quầy · Tổng phải trả · …" → "Tổng phải trả") — rút gọn giữ ĐÚNG loại lệch, không trôi sang lệch khác. */
const daiLuong = (dong) => String(dong).split(' · ')[1] || '';

module.exports = { soDon, soMong, soKhaiBao, mong, TEN, donVi, dongTong, daiLuong, MA_CHAN, chanDung };
