/**
 * KHOP-TIEN-1 — so số mọi nơi với trọng tài, in dòng lệch người đọc được:
 *   ✗ D07 quầy · Tổng phải trả · giỏ quầy 45.000đ · tờ in quầy 45.500đ · trọng tài 45.000đ
 * Một PHÉP = một đại lượng ở một nơi. Nơi không có đại lượng (undefined / null) thì không so — TRỪ số BẮT BUỘC: `noi._batBuoc` ({ nơi: [đại lượng] },
 * doc_noi.js đặt theo kênh) → nơi vắng hoặc số vắng = HỎNG ("Thiếu nơi" / "Thiếu số"), không được im lặng bỏ qua (soát vòng 1: bill App rỗng vẫn xanh).
 * Số đọc ra không phải số (NaN) = HỎNG (nơi đó in sai).
 */
const TEN = {
  tam_tinh: 'Tạm tính', giam_gv: 'Giảm Giờ vàng', giam_dot: 'Ưu đãi đợt', giam_hang: 'Giảm hạng', giam_ma: 'Mã giảm', giam_voucher: 'Voucher',
  giam_ship: 'Giảm phí giao', giam_aha: 'Mã Ahamove', phi_goc: 'Phí giao gốc', phi_khach: 'Phí giao khách trả', tong: 'Tổng phải trả',
  thanh_toan: 'Thanh toán (sau làm tròn)', tru_vi: 'Trừ tài khoản', tru_vi_me: 'Trừ tài khoản mẹ', qua_dung: 'Phần quà chào mừng', con_lai: 'Còn phải trả',
  lam_tron: 'Làm tròn', tien_mat_thu: 'Tiền mặt thu', chuyen_khoan: 'Chuyển khoản', tra_lai: 'Trả lại khách', diem: 'Điểm cộng', vi_doi: 'Ví đổi',
  tien_mon: 'Tiền món (sau giảm từng dòng)', diem_doi: 'Điểm đổi', bc_tong: 'Báo cáo: tổng bán', bc_tien_mat: 'Báo cáo: tiền mặt', bc_ck: 'Báo cáo: chuyển khoản',
  thuc_thu: 'Thực thu (Đối soát)', so_don: 'Số đơn ghi', tien_ve_vi: 'Tiền vào ví', hoan_tra: 'Báo cáo: hoàn trả',
};
const dd = (n) => (Number.isFinite(n) ? (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ' : String(n));
const donVi = (k, n) => (k === 'diem' || k === 'diem_doi' ? (Number.isFinite(n) ? `${n} điểm` : String(n)) : k === 'so_don' ? String(n) : dd(n));

/** Số mong đợi của từng đại lượng, suy từ kết quả trọng tài (tinhDon). */
function mong(tt, giao) {
  const m = { ...tt };
  m.thanh_toan = tt.tong + tt.lam_tron;
  m.vi_doi = -tt.tru_vi + (tt.tien_le === 'vao_vi' ? tt.lam_tron : 0);
  m.tien_mon = tt.dong.reduce((s, d) => s + d.cuoi, 0);
  m.thuc_thu = tt.tien_mat_thu + tt.chuyen_khoan;   // tiền thật quán nhận (reports.js thuc_thu = doiSoat.soSach: tiền mặt ròng + chuyển khoản ròng)
  m.phi_goc = giao ? giao.phi : 0;
  return m;
}

/** So một đơn với trọng tài. Trả { phep, hong: [dòng] }. nhan = "D07 quầy". */
const soDon = (nhan, noi, tt, giao) => soMong(nhan, noi, mong(tt, giao));

/** So số đọc ở các nơi với số mong `m` (đại lượng → số). */
function soMong(nhan, noi, m) {
  let phep = 0;
  const hong = [];
  for (const [ten, ds] of Object.entries(noi._batBuoc || {})) {
    phep += ds.length;
    if (!noi[ten]) { hong.push(`✗ ${nhan} · Thiếu nơi · ${ten} không đọc được`); continue; }
    const vang = ds.filter((k) => noi[ten][k] === undefined || noi[ten][k] === null);
    if (vang.length) hong.push(`✗ ${nhan} · Thiếu số · ${ten}: ${vang.map((k) => TEN[k]).join(', ')}`);
  }
  for (const k of Object.keys(TEN)) {
    const co = Object.entries(noi).filter(([, v]) => v && v[k] !== undefined && v[k] !== null);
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

module.exports = { soDon, soMong, mong, TEN, donVi, dongTong, daiLuong, MA_CHAN, chanDung };
