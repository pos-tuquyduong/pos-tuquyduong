/**
 * KHOP-TIEN-1 — so số mọi nơi với trọng tài, in dòng lệch người đọc được:
 *   ✗ D07 quầy · Tổng phải trả · giỏ quầy 45.000đ · tờ in quầy 45.500đ · trọng tài 45.000đ
 * Một PHÉP = một đại lượng ở một nơi. Nơi không có đại lượng (undefined / null) thì không so. Số đọc ra không phải số (NaN) = HỎNG (nơi đó in sai).
 */
const TEN = {
  tam_tinh: 'Tạm tính', giam_gv: 'Giảm Giờ vàng', giam_dot: 'Ưu đãi đợt', giam_hang: 'Giảm hạng', giam_ma: 'Mã giảm', giam_voucher: 'Voucher',
  giam_ship: 'Giảm phí giao', giam_aha: 'Mã Ahamove', phi_goc: 'Phí giao gốc', phi_khach: 'Phí giao khách trả', tong: 'Tổng phải trả',
  thanh_toan: 'Thanh toán (sau làm tròn)', tru_vi: 'Trừ tài khoản', tru_vi_me: 'Trừ tài khoản mẹ', qua_dung: 'Phần quà chào mừng', con_lai: 'Còn phải trả',
  lam_tron: 'Làm tròn', tien_mat_thu: 'Tiền mặt thu', chuyen_khoan: 'Chuyển khoản', tra_lai: 'Trả lại khách', diem: 'Điểm cộng', vi_doi: 'Ví đổi',
  tien_mon: 'Tiền món (sau giảm từng dòng)', diem_doi: 'Điểm đổi', bc_tong: 'Báo cáo: tổng bán', bc_tien_mat: 'Báo cáo: tiền mặt', bc_ck: 'Báo cáo: chuyển khoản',
  bc_tk: 'Báo cáo: trừ tài khoản', so_don: 'Số đơn ghi', tien_ve_vi: 'Tiền vào ví', hoan_tra: 'Báo cáo: hoàn trả',
};
const dd = (n) => (Number.isFinite(n) ? (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ' : String(n));
const donVi = (k, n) => (k === 'diem' || k === 'diem_doi' ? (Number.isFinite(n) ? `${n} điểm` : String(n)) : k === 'so_don' ? String(n) : dd(n));

/** Số mong đợi của từng đại lượng, suy từ kết quả trọng tài (tinhDon). */
function mong(tt, giao) {
  const m = { ...tt };
  m.thanh_toan = tt.tong + tt.lam_tron;
  m.vi_doi = -tt.tru_vi + (tt.tien_le === 'vao_vi' ? tt.lam_tron : 0);
  m.tien_mon = tt.dong.reduce((s, d) => s + d.cuoi, 0);
  m.phi_goc = giao ? giao.phi : 0;
  return m;
}

/** So một đơn với trọng tài. Trả { phep, hong: [dòng] }. nhan = "D07 quầy". */
const soDon = (nhan, noi, tt, giao) => soMong(nhan, noi, mong(tt, giao));

/** So số đọc ở các nơi với số mong `m` (đại lượng → số). */
function soMong(nhan, noi, m) {
  let phep = 0;
  const hong = [];
  for (const k of Object.keys(TEN)) {
    const co = Object.entries(noi).filter(([, v]) => v && v[k] !== undefined && v[k] !== null);
    if (!co.length) continue;
    const lech = co.filter(([, v]) => Number(v[k]) !== m[k]);
    phep += co.length;
    if (lech.length) hong.push(`✗ ${nhan} · ${TEN[k]} · ${co.map(([n, v]) => `${n} ${donVi(k, Number(v[k]))}`).join(' · ')} · trọng tài ${donVi(k, m[k])}`);
  }
  return { phep, hong };
}

/** Dòng tổng — kiem_tra_truoc_khi_giao.js đọc mẫu `<n> phép · <k> chỗ hỏng`. */
const dongTong = (soDon, phep, soHong, giay) => `Khớp tiền: ${soDon} đơn · ${phep} phép · ${soHong} chỗ hỏng · ${giay.toFixed(1)} s`;
/** Đại lượng của một dòng lệch ("✗ D07 quầy · Tổng phải trả · …" → "Tổng phải trả") — rút gọn giữ ĐÚNG loại lệch, không trôi sang lệch khác. */
const daiLuong = (dong) => String(dong).split(' · ')[1] || '';

module.exports = { soDon, soMong, mong, TEN, donVi, dongTong, daiLuong };
