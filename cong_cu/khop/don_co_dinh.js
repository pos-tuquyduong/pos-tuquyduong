/**
 * KHOP-TIEN-1 — các đơn cố định của tầng nhanh. Mỗi đơn đặt ở quầy VÀ/HOẶC qua App (kenh), mỗi lần đặt một khách MỚI (ví / hạng / điểm như nhau).
 *   gio: [{ mon: 'A' | 'B' | 'C', sl, co: 'lon', topping: [{ mon: 'T1' | 'T2', phan }] }]
 *        dòng combo (COMBO-1c): { combo: 'K1', sl, chon: [null | { mon, co, topping }] } — null = món mặc định của ô (dung.js COMBO)
 *   khach: null (vãng lai ở quầy; App luôn có khách) | { hang: 'vang' | 'kc', vi, qua }
 *   quay: { cach: 'tien_mat' | 'thang' | 'ck_tay' | 'payos' | 'tai_khoan', tru_vi, khach_dua, truocChot(K, phien) }
 *   app: { cach_tra: 'qr' | 'vi' | 'vi_qr', truocDat(K) — chạy giữa báo giá và đặt (máy chủ phải trả 409 GIA_DA_DOI) } · giao: true = App giao hàng
 *   gv / dot: mức Giờ vàng / đợt cho TRỌNG TÀI (dựng thật trong truoc) · truoc(K, kh) → { ma, vouchers, tt: { ma, vouchers } } · sau(K) tắt lại
 *   ct: 'HSG' | … — đơn chương trình (dung.js CT) · tat: món / topping đang bật "không cho vào chương trình" suốt đơn (chay.js bật rồi trả lại)
 *   hau(H) — thao tác SAU bán (huỷ, hoàn, đổi cách trả, nhận mã bill): H = { K, doc, kq, kh, tt, nhan, ngu } → { phep, hong }
 *   dac(K, doc, nhan) — đơn tự chạy trọn (hai người cùng bấm) → { phep, hong }
 *   Câu trả lời của thao tác quét bằng bảng của nó (bang_noi.js — mọi lá phải xếp); số cộng dồn (báo cáo, ví, điểm) sau thao tác còn nhặt tay (2c).
 */
const { GIA, HANG, COMBO, CT, chonCombo, DAC_BIET, PER, PIN_CHU, HE_SO_MA_BILL } = require('./dung.js');
const { tienHuy, diemThuKhiHoan, diemMaBill, tinhDon, tinhDonMem } = require('./trong_tai.js');
const { dongQuay, dongApp } = require('./dat.js');
const { donCu } = require('../gia_lap/donCu.js');
const S = require('./so.js');
const { docNoi, tronNoi } = require('./doc_noi.js');

/** CT-1c: công tắc "không cho vào chương trình" của món / topping. */
const tatCt = async (K, ds, v) => { for (const k of ds) await K.db.run('UPDATE pos_products SET khong_vao_ct = ? WHERE id = ?', [v, K.mon[k].id]); };
const tatHet = async (K) => { await K.gioVang(null); await K.dot(null); };
const gv = (muc) => ({ gv: muc, truoc: async (K) => { await K.gioVang(muc); return {}; }, sau: tatHet });
const dot = (muc) => ({ dot: muc, truoc: async (K) => { await K.dot(muc); return {}; }, sau: tatHet });
const caiChung = (loai, v) => async (K) => K.dat(`uudai_chung_hang_${loai}`, v);

/** Mã giảm cho lần đặt: o như K.ma; trọng tài nhận cùng số. dungChung: cài đặt "dùng chung với giá hạng" của loại mã. */
const voiMa = (o, dungChung = true) => async (K) => {
  const loai = o.mot_mon ? 'item' : o.loai;
  await caiChung(loai, dungChung ? '1' : '0')(K);
  const code = await K.ma(o);
  return { ma: code, tt: { ma: { loai: o.loai, gia_tri: o.gia_tri, tran: o.tran || 0, mot_mon: o.mot_mon || null, dung_chung: dungChung } } };   // mot_mon = mã món; chay.js đổi ra chỉ số dòng
};
const traChung = async (K) => { for (const l of ['percent', 'fixed', 'item']) await caiChung(l, '1')(K); };

/** Voucher của chính khách lần đặt. ds = [{ loai, gia_tri, tran, ship }] */
const voiVoucher = (ds) => async (K, kh) => {
  const ma = [];
  for (const v of ds) ma.push(await K.voucher(kh.sdt, v));
  return { vouchers: ma, tt: { vouchers: ds.map((v) => ({ loai: v.loai, gia_tri: v.gia_tri, tran: v.tran || 0, ship: !!v.ship, dong: null })) } };
};

/** Ảnh chụp đổi giữa hai lần (ví, điểm, báo cáo). */
const doi = (a, b) => ({ vi_doi: b.vi - a.vi, diem_doi: b.diem - a.diem, bc_tong: b.bc.tong - a.bc.tong, bc_tien_mat: b.bc.tien_mat - a.bc.tien_mat,
  bc_ck: b.bc.ck - a.bc.ck });

const DON = [
  { ma: 'D01', ten: 'vãng lai, tiền mặt, lẻ ĐÚNG 500đ → làm tròn xuống (mép)', kenh: 'quay', khach: null, gio: [{ mon: 'C', sl: 1 }], quay: { cach: 'tien_mat', khach_dua: 50000 } },
  { ma: 'D02', ten: 'vãng lai, tiền mặt, lẻ 750đ → tròn lên, tiền thừa chờ mã bill', kenh: 'quay', khach: null,
    gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T2', phan: 1 }] }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' } },
  { ma: 'D03', ten: 'khách có TK, tiền mặt → lẻ vào ví', kenh: 'quay', khach: {}, gio: [{ mon: 'A', sl: 2 }], quay: { cach: 'tien_mat', khach_dua: 100000 } },
  { ma: 'D04', ten: 'POST /orders thẳng (không phiên), tiền mặt', kenh: 'quay', khach: {}, gio: [{ mon: 'C', sl: 3 }], quay: { cach: 'thang' } },
  { ma: 'D05', ten: 'chuyển khoản tay, hạng Vàng 7 % trên giá lẻ (38.250 × 7 % = 2.677,5)', kenh: 'ca_hai', khach: { hang: 'vang' },
    gio: [{ mon: 'A', sl: 3 }, { mon: 'C', sl: 1 }], quay: { cach: 'ck_tay' }, app: { cach_tra: 'qr' } },
  { ma: 'D06', ten: 'QR tiền về giả, cỡ L + topping, hạng Kim Cương', kenh: 'ca_hai', khach: { hang: 'kc' },
    gio: [{ mon: 'A', sl: 2, co: 'lon', topping: [{ mon: 'T1', phan: 1 }, { mon: 'T2', phan: 2 }] }], quay: { cach: 'payos' }, app: { cach_tra: 'qr' } },
  { ma: 'D07', ten: 'trả hết bằng tài khoản, món nhóm đặc biệt (% riêng)', kenh: 'ca_hai', khach: { hang: 'vang', vi: 300000 },
    gio: [{ mon: 'B', sl: 3 }], quay: { cach: 'tai_khoan', tru_vi: true }, app: { cach_tra: 'vi' } },
  { ma: 'D08', ten: 'ví thiếu: trừ TK một phần + QR phần còn', kenh: 'ca_hai', khach: { vi: 50000 },
    gio: [{ mon: 'A', sl: 2 }, { mon: 'B', sl: 1 }], quay: { cach: 'payos', tru_vi: true }, app: { cach_tra: 'vi_qr' } },
  { ma: 'D09', ten: 'Giờ vàng giảm 20 % món A (tắt hạng cả đơn)', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, ...gv({ A: { pt: 20 } }) },
  { ma: 'D10', ten: 'đợt 15 % món A không "+ Hạng" — so lợi hơn với hạng', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, ...dot({ A: { pt: 15, cong_hang: false } }) },
  { ma: 'D10b', ten: 'vãng lai + đợt 15 % món A, tiền mặt — không hạng che: giá đợt (dot_unit_price) là giá dùng', kenh: 'quay', khach: null,
    gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' }, ...dot({ A: { pt: 15, cong_hang: false } }) },
  { ma: 'D11', ten: 'đợt 15 % "+ Hạng" — hạng tính tiếp trên giá đợt, lẻ nửa đồng (P4)', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'B', sl: 1 }, { mon: 'C', sl: 3 }],
    quay: { cach: 'payos' }, app: { cach_tra: 'qr' }, ...dot({ C: { pt: 15, cong_hang: true } }) },
  { ma: 'D12', ten: 'mã 10 % cả đơn, trần 8.000đ', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'A', sl: 3 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, truoc: voiMa({ loai: 'percent', gia_tri: 10, tran: 8000 }) },
  { ma: 'D13', ten: 'mã giảm 15.000đ + hạng Vàng (dùng chung)', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'B', sl: 1 }],
    quay: { cach: 'payos' }, app: { cach_tra: 'qr' }, truoc: voiMa({ loai: 'fixed', gia_tri: 15000 }) },
  { ma: 'D14', ten: 'mã 20 % KHÔNG dùng chung, hạng 7 % — mã lợi hơn → bỏ hạng', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, truoc: voiMa({ loai: 'percent', gia_tri: 20 }, false), sau: traChung },
  { ma: 'D15', ten: 'mã 5 % KHÔNG dùng chung, hạng Kim Cương 15 % — hạng lợi hơn → giữ hạng', kenh: 'ca_hai', khach: { hang: 'kc' }, gio: [{ mon: 'A', sl: 2 }],
    quay: { cach: 'payos' }, app: { cach_tra: 'qr' }, truoc: voiMa({ loai: 'percent', gia_tri: 5 }, false), sau: traChung },
  { ma: 'D16', ten: 'mã 20 % một món (A) — tính trên MỘT ly', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, truoc: voiMa({ loai: 'percent', gia_tri: 20, mot_mon: 'A' }) },
  { ma: 'D17', ten: 'voucher 10.000đ + voucher 10 % (tiền trước, % sau)', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'payos' }, app: { cach_tra: 'qr' }, truoc: voiVoucher([{ loai: 'percent', gia_tri: 10 }, { loai: 'fixed', gia_tri: 10000 }]) },
  { ma: 'D18', ten: 'voucher 30 % trần 12.000đ', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'B', sl: 2 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, truoc: voiVoucher([{ loai: 'percent', gia_tri: 30, tran: 12000 }]) },
  { ma: 'D19', ten: 'Giờ vàng + voucher giảm tiền (được)', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'payos' }, app: { cach_tra: 'qr' }, gv: { A: { pt: 20 } }, sau: tatHet,
    truoc: async (K, kh) => { await K.gioVang({ A: { pt: 20 } }); return voiVoucher([{ loai: 'fixed', gia_tri: 5000 }])(K, kh); } },
  { ma: 'D20', ten: 'Giờ vàng + voucher % → luật CHẶN', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'A', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, gv: { A: { pt: 20 } }, sau: tatHet,
    truoc: async (K, kh) => { await K.gioVang({ A: { pt: 20 } }); return voiVoucher([{ loai: 'percent', gia_tri: 10 }])(K, kh); } },
  { ma: 'D21', ten: 'Giờ vàng "giá còn lại" 30.000đ — cỡ L giữ chênh lệch', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 1 }, { mon: 'A', sl: 1, co: 'lon' }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, ...gv({ A: { gia: 30000 } }) },
  { ma: 'D22', ten: 'Giờ vàng 10 % và đợt 25 % cùng món — giá thấp hơn thắng, hạng còn', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'payos' }, app: { cach_tra: 'qr' }, gv: { A: { pt: 10 } }, dot: { A: { pt: 25, cong_hang: false } }, sau: tatHet,
    truoc: async (K) => { await K.gioVang({ A: { pt: 10 } }); await K.dot({ A: { pt: 25, cong_hang: false } }); return {}; } },
  { ma: 'D23', ten: 'hệ số điểm: A ×2, C tắt điểm', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' },
    truoc: async (K) => { await K.heSo('A', 2); await K.heSo('C', 0); return {}; }, sau: async (K) => { await K.heSo('A', 1); await K.heSo('C', 1); } },
  { ma: 'D24', ten: 'hệ số điểm lẻ ×1,5 + hạng (phân số)', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 3 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'payos' }, app: { cach_tra: 'qr' }, truoc: async (K) => { await K.heSo('A', 1.5); return {}; }, sau: async (K) => { await K.heSo('A', 1); } },
  { ma: 'D25', ten: 'quà chào mừng 20.000đ + ví 30.000đ: quà trừ trước, không tính điểm', kenh: 'ca_hai', khach: { vi: 30000, qua: 20000 },
    gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }], quay: { cach: 'payos', tru_vi: true }, app: { cach_tra: 'vi_qr' } },
  { ma: 'D25b', ten: 'App trả đủ bằng ví có quà chào mừng 20.000đ → đặt đơn trả quà ngay (tra_qua_chao_mung), báo giá quà dùng được', kenh: 'app',
    khach: { vi: 200000, qua: 20000 }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }], app: { cach_tra: 'vi' } },
  { ma: 'D26', ten: 'tiền mặt + trừ TK một phần → làm tròn chỉ phần tiền mặt', kenh: 'quay', khach: { vi: 20250 }, gio: [{ mon: 'A', sl: 2 }],
    quay: { cach: 'tien_mat', tru_vi: true, khach_dua: 100000 } },
  { ma: 'D27', ten: 'vãng lai đưa 200.000đ → trả lại đúng', kenh: 'quay', khach: null, gio: [{ mon: 'B', sl: 1 }, { mon: 'A', sl: 1 }],
    quay: { cach: 'tien_mat', khach_dua: 200000 } },
  { ma: 'D28', ten: 'POST /orders thẳng, vãng lai, lẻ 250đ', kenh: 'quay', khach: null, gio: [{ mon: 'A', sl: 1 }], quay: { cach: 'thang' } },
  { ma: 'D29', ten: 'App: Giờ vàng hết giữa báo giá và đặt → 409 GIA_DA_DOI, báo giá lại', kenh: 'app', khach: {}, gio: [{ mon: 'A', sl: 2 }],
    app: { cach_tra: 'qr', truocDat: async (K) => K.gioVang(null) }, truoc: async (K) => { await K.gioVang({ A: { pt: 20 } }); return {}; }, sau: tatHet },
  { ma: 'D30', ten: 'hai người cùng bấm chốt MỘT phiên → một đơn, lẻ vào ví một lần', kenh: 'quay', dac: hai_nguoi_chot },
  { ma: 'D31', ten: 'App gửi hai lần cùng khoá gửi → một đơn', kenh: 'app', dac: hai_lan_gui_app },
  { ma: 'D32', ten: 'huỷ đơn khách có TK (ví + tiền mặt) → toàn bộ vào TK, lẻ để nguyên, điểm thu lại', kenh: 'quay', khach: { vi: 30000 },
    gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat', tru_vi: true }, hau: huy },
  { ma: 'D33', ten: 'huỷ đơn vãng lai → báo cáo bỏ đơn', kenh: 'quay', khach: null, gio: [{ mon: 'B', sl: 1 }], quay: { cach: 'tien_mat' }, hau: huy },
  { ma: 'D34', ten: 'App giao hàng: phí 23.000đ + voucher giảm phí 10.000đ', kenh: 'app', khach: {}, giao: true, gio: [{ mon: 'A', sl: 2 }],
    app: { cach_tra: 'qr' }, truoc: voiVoucher([{ loai: 'fixed', gia_tri: 10000, ship: true }]) },
  { ma: 'D35', ten: 'đổi cách trả chuyển khoản → tiền mặt: tiền không đổi, báo cáo chuyển cột', kenh: 'quay', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'ck_tay' }, hau: doiCach },
  { ma: 'D36', ten: 'quầy: Giờ vàng hết giữa tạo phiên và chốt → giữ giá lúc tạo phiên', kenh: 'quay', khach: {}, gio: [{ mon: 'A', sl: 2 }],
    gv: { A: { pt: 20 } }, sau: tatHet, quay: { cach: 'tien_mat', truocChot: gioVangHetSauPhien },
    truoc: async (K) => { await K.gioVang({ A: { pt: 20 } }); return {}; } },
  { ma: 'D37', ten: 'hoàn một phần 60.000đ vào tài khoản (chủ quán làm thẳng) → ví nhận, điểm thu theo tỉ lệ (làm tròn lên), báo cáo: Hoàn trả', kenh: 'quay', khach: { vi: 50000 },
    gio: [{ mon: 'A', sl: 2 }, { mon: 'B', sl: 1 }], quay: { cach: 'tien_mat', tru_vi: true }, hau: hoan },
  { ma: 'D38', ten: 'vãng lai tròn lên → khách nhập mã bill trong App: điểm × hệ số + tiền thừa vào ví', kenh: 'quay', khach: null,
    gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T2', phan: 1 }] }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' }, hau: nhapMaBill },
  { ma: 'D39', ten: 'ba món, nhóm đặc biệt + thường, hạng Vàng, khách đưa 500.000đ', kenh: 'quay', khach: { hang: 'vang' },
    gio: [{ mon: 'B', sl: 2 }, { mon: 'A', sl: 1 }, { mon: 'C', sl: 2 }], quay: { cach: 'tien_mat', khach_dua: 500000 } },
  { ma: 'D40', ten: 'dồn: Kim Cương + đợt "+ Hạng" + mã tiền + 2 voucher + cỡ L + topping', kenh: 'ca_hai', khach: { hang: 'kc', vi: 40000 },
    gio: [{ mon: 'A', sl: 2, co: 'lon', topping: [{ mon: 'T1', phan: 1 }] }, { mon: 'C', sl: 3 }, { mon: 'B', sl: 1 }],
    quay: { cach: 'payos', tru_vi: true }, app: { cach_tra: 'vi_qr' }, dot: { C: { pt: 15, cong_hang: true } }, sau: tatHet,
    truoc: async (K, kh) => {
      await K.dot({ C: { pt: 15, cong_hang: true } });
      const m = await voiMa({ loai: 'fixed', gia_tri: 12000 })(K);
      const v = await voiVoucher([{ loai: 'fixed', gia_tri: 7000 }, { loai: 'percent', gia_tri: 5 }])(K, kh);
      return { ma: m.ma, vouchers: v.vouchers, tt: { ma: m.tt.ma, vouchers: v.tt.vouchers } };
    } },
  { ma: 'D41', ten: 'App trả hết bằng ví, cỡ L + 2 phần topping, hạng Vàng', kenh: 'app', khach: { hang: 'vang', vi: 500000 },
    gio: [{ mon: 'A', sl: 3, co: 'lon', topping: [{ mon: 'T2', phan: 2 }] }], app: { cach_tra: 'vi' } },
  { ma: 'D42', ten: 'hai voucher % → luật CHẶN (một voucher % mỗi đơn)', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'B', sl: 2 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, truoc: voiVoucher([{ loai: 'percent', gia_tri: 10 }, { loai: 'percent', gia_tri: 5 }]) },
  { ma: 'D43', ten: 'dữ liệu cũ: đơn ghi nợ kiểu cũ rồi thu nợ tiền mặt → tổng, đã thu, điểm khớp', kenh: 'quay', dac: donNoCu },
  // ── COMBO-1c: đơn có combo. tay = [tạm tính, tổng phải trả, điểm] TÍNH TAY trên giấy (không chạy code) — trọng tài phải ra đúng ba số đó rồi mới đem đi so ──
  { ma: 'CB01', tay: [59000, 59000, 5], ten: 'combo trơn, mọi ô mặc định, khách không hạng', kenh: 'ca_hai', khach: {}, gio: [{ combo: 'K1', sl: 1 }], quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' } },
  { ma: 'CB02', tay: [177000, 177000, 17], ten: 'combo số lượng 3, vãng lai ở quầy', kenh: 'quay', khach: null, gio: [{ combo: 'K1', sl: 3 }], quay: { cach: 'tien_mat', khach_dua: 200000 } },
  { ma: 'CB03', tay: [181500, 172024, 17], ten: 'món đổi có chênh (cỡ L, bánh khác) + topping trong combo × 2, hạng Vàng 5 % riêng', kenh: 'ca_hai', khach: { hang: 'vang' },
    gio: [{ combo: 'K1', sl: 2, chon: [{ mon: 'A', co: 'lon', topping: [{ mon: 'T1', phan: 2 }] }, { mon: 'B' }] }], quay: { cach: 'payos' }, app: { cach_tra: 'qr' } },
  { ma: 'CB04', tay: [267500, 249204, 24], ten: 'hai combo khác nhau + món lẻ có topping, hạng Kim Cương', kenh: 'ca_hai', khach: { hang: 'kc' },
    gio: [{ combo: 'K1', sl: 1, chon: [null, { mon: 'X' }] }, { mon: 'A', sl: 2, topping: [{ mon: 'T2', phan: 1 }] }, { combo: 'K2', sl: 2 }], quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' } },
  { ma: 'CB05', tay: [220500, 209473, 20], ten: 'hai dòng CÙNG combo khác lựa chọn', kenh: 'ca_hai', khach: { hang: 'vang' },
    gio: [{ combo: 'K1', sl: 1 }, { combo: 'K1', sl: 2, chon: [{ mon: 'A', co: 'lon' }, { mon: 'B' }] }], quay: { cach: 'ck_tay' }, app: { cach_tra: 'qr' } },
  { ma: 'CB06', tay: [291750, 260376, 26], ten: '% riêng của combo (Kim Cương 8 %) cạnh món lẻ 15 %, làm tròn từng ly', kenh: 'ca_hai', khach: { hang: 'kc' },
    gio: [{ combo: 'K1', sl: 3 }, { mon: 'A', sl: 3 }], quay: { cach: 'payos' }, app: { cach_tra: 'qr' } },
  { ma: 'CB07', tay: [93500, 91085, 9], ten: 'combo TẮT cộng hạng: khách Vàng trả đủ giá combo, topping bên trong vẫn 7 %', kenh: 'ca_hai', khach: { hang: 'vang' },
    gio: [{ combo: 'K2', sl: 1, chon: [{ mon: 'X', topping: [{ mon: 'T1', phan: 1 }] }] }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' } },
  { ma: 'CB08', tay: [151500, 151500, 16], ten: 'combo tắt điểm lẫn món lẻ có điểm (A × 2)', kenh: 'ca_hai', khach: {}, gio: [{ combo: 'K3', sl: 1, chon: [{ mon: 'A', topping: [{ mon: 'T2', phan: 2 }] }] }, { mon: 'A', sl: 2 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, truoc: async (K) => { await K.heSo('A', 2); return {}; }, sau: async (K) => { await K.heSo('A', 1); } },
  { ma: 'CB09', tay: [88500, 73484, 7], ten: 'voucher tiền 10.000đ trên combo + món lẻ', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ combo: 'K1', sl: 1 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'payos' }, app: { cach_tra: 'qr' }, truoc: voiVoucher([{ loai: 'fixed', gia_tri: 10000 }]) },
  { ma: 'CB10', tay: [97250, 97250, 9], ten: 'mã 10 % với combo: quầy CHẶN, App tự gỡ mã và tính đúng tổng', kenh: 'ca_hai', khach: {}, gio: [{ combo: 'K1', sl: 1 }, { mon: 'A', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, truoc: voiMa({ loai: 'percent', gia_tri: 10 }) },
  { ma: 'CB11', tay: [156250, 148600, 0], ten: 'trong Giờ vàng: món lẻ giảm 20 %, combo giữ giá, hạng cả đơn tắt', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ combo: 'K1', sl: 2 }, { mon: 'A', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, ...gv({ A: { pt: 20 } }) },
  { ma: 'CB11b', tay: [59000, 56049, 5], ten: 'món của combo đang Giờ vàng nhưng giỏ CHỈ có combo: không Giờ vàng, hạng riêng vẫn áp', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ combo: 'K1', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, ...gv({ A: { pt: 20 } }) },
  { ma: 'CB12', tay: [142500, 135374, 13], ten: 'trả hết bằng tài khoản', kenh: 'ca_hai', khach: { hang: 'vang', vi: 500000 }, gio: [{ combo: 'K1', sl: 2, chon: [null, { mon: 'B' }] }],
    quay: { cach: 'tai_khoan', tru_vi: true }, app: { cach_tra: 'vi' } },
  { ma: 'CB13', tay: [118000, 118000, 11], ten: 'tài khoản một phần + QR phần còn', kenh: 'ca_hai', khach: { vi: 40000 }, gio: [{ combo: 'K2', sl: 1 }, { combo: 'K1', sl: 1 }],
    quay: { cach: 'payos', tru_vi: true }, app: { cach_tra: 'vi_qr' } },
  { ma: 'CB14', tay: [64000, 81530, 5], ten: 'App giao hàng có phí 23.000đ', kenh: 'app', khach: { hang: 'kc' }, giao: true, gio: [{ combo: 'K1', sl: 1, chon: [{ mon: 'A', topping: [{ mon: 'T1', phan: 1 }] }] }], app: { cach_tra: 'qr' } },
  { ma: 'CB15', tay: [122000, 122000, 12], ten: 'giá chia KHÔNG hết: 59.000 cho 35.000 / 25.000 / 10.000, đổi món +4.000', kenh: 'ca_hai', khach: {}, gio: [{ combo: 'K2', sl: 1 }, { combo: 'K2', sl: 1, chon: [null, { mon: 'C' }] }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' } },
  { ma: 'CB16', tay: [225003, 209253, 20], ten: 'hai ô bằng giá lẻ (75.001 cho 45.000 + 45.000): đồng lẻ vào ô đứng trước', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ combo: 'K4', sl: 3 }], quay: { cach: 'payos' }, app: { cach_tra: 'qr' } },
  { ma: 'CB17', tay: [147500, 126009, 12], ten: 'đợt 15 % "+ Hạng" món C: món lẻ vào đợt, món C trong combo KHÔNG', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ combo: 'K1', sl: 1 }, { mon: 'C', sl: 3 }],
    quay: { cach: 'payos' }, app: { cach_tra: 'qr' }, ...dot({ C: { pt: 15, cong_hang: true } }) },
  { ma: 'CB18', tay: [104501, 104501, 10], ten: 'combo tắt voucher (K4) + voucher tiền: quầy CHẶN, App tự gỡ', kenh: 'ca_hai', khach: {}, gio: [{ combo: 'K4', sl: 1 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, truoc: voiVoucher([{ loai: 'fixed', gia_tri: 10000 }]) },
  { ma: 'CB19', tay: [147500, 147500, 14], ten: 'bán combo rồi HUỶ (ví 30.000đ + tiền mặt, khách đưa dư 200.000đ): tiền về tài khoản, điểm thu lại', kenh: 'quay', khach: { vi: 30000 }, gio: [{ combo: 'K1', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat', tru_vi: true, khach_dua: 200000 }, hau: huy },
  { ma: 'CB20', tay: [118000, 118000, 11], ten: 'bán combo rồi HOÀN 60.000đ vào tài khoản', kenh: 'quay', khach: {}, gio: [{ combo: 'K1', sl: 2 }], quay: { cach: 'tien_mat' }, hau: hoan },
  // ── CT-1c · đơn chương trình đặc biệt (dung.js CT). `tay` = số TÍNH TAY [tạm tính, tổng, điểm]. HSG: miễn 1 món ≤ 40.000, còn lại −50 %. Giá: A 38.250 (cỡ L 49.500) · B 45.000 ·
  //    C 29.500 · Q 12.345 · T1 5.000 · T2 7.000. Chỉ quầy — App không đặt đơn chương trình (luật riêng CT_CHI_TAI_QUAN). ──
  { ma: 'CT01', ct: 'HSG', tay: [38250, 0, 0], ten: 'học sinh 1 món → 0đ (nút "Đơn 0đ")', kenh: 'quay', khach: null, gio: [{ mon: 'A', sl: 1 }], quay: { cach: 'tai_khoan' } },
  { ma: 'CT02', ct: 'HSG', tay: [67750, 14750, 0], ten: 'học sinh 2 món một mình: 0 + 14.750; tiền mặt vãng lai lẻ 750 → lên, tiền thừa 250 chờ', kenh: 'quay', khach: null,
    gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' } },
  { ma: 'CT03', ct: 'HSG', tay: [121500, 41625, 0], ten: 'học sinh + người đi cùng, hai phần cùng một món (A × 2), QR, khách Vàng không cộng hạng: 0 + 19.125 + 22.500', kenh: 'quay', khach: { hang: 'vang' },
    gio: [{ mon: 'A', sl: 2 }, { mon: 'B', sl: 1 }], quay: { cach: 'payos' } },
  { ma: 'CT04', ct: 'HSG', tay: [94500, 32000, 0], ten: 'món miễn cỡ LỚN vượt giá tối đa: 49.500 − 40.000 = 9.500; + 22.500; chuyển khoản tay', kenh: 'quay', khach: {},
    gio: [{ mon: 'A', sl: 1, co: 'lon' }, { mon: 'B', sl: 1 }], quay: { cach: 'ck_tay' } },
  { ma: 'CT05', ct: 'HSG', tay: [102250, 32750, 0], ten: 'topping trên món miễn (43.250 − 40.000 = 3.250) và trên món giảm (22.500 + 2 × 3.500); lẻ 750 → lên, 250 vào ví', kenh: 'quay', khach: {},
    gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T1', phan: 1 }] }, { mon: 'B', sl: 1, topping: [{ mon: 'T2', phan: 2 }] }], quay: { cach: 'tien_mat', khach_dua: 100000 } },
  { ma: 'CT05b', ct: 'HSG', tay: [57250, 17250, 0], ten: 'hai loại topping trên ly miễn: phần chịu còn 1.750 trừ vào T1 (còn 3.250), T2 hai phần đủ giá 14.000 … cộng 17.250 = 57.250 − 40.000', kenh: 'quay', khach: null,
    gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T1', phan: 1 }, { mon: 'T2', phan: 2 }] }], quay: { cach: 'payos' } },
  { ma: 'CT06', ct: 'HSG', tay: [112750, 59750, 0], ten: 'món tắt chương trình (B) ở phần người đi cùng giữ 45.000: 0 + 45.000 + 14.750', kenh: 'quay', khach: null, tat: ['B'],
    gio: [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 1 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' } },
  { ma: 'CT07', ct: 'HSG', tay: [77750, 24750, 0], ten: 'topping tự tắt chương trình: giá thường 5.000 cả trên ly miễn lẫn ly giảm', kenh: 'quay', khach: null, tat: ['T1'],
    gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T1', phan: 1 }] }, { mon: 'C', sl: 1, topping: [{ mon: 'T1', phan: 1 }] }], quay: { cach: 'payos' } },
  { ma: 'CT08', ct: 'SN', tay: [176750, 88375, 0], ten: 'Sinh nhật −50 % cả đơn, có topping', kenh: 'quay', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 1, topping: [{ mon: 'T1', phan: 1 }] }, { mon: 'C', sl: 3 }],
    quay: { cach: 'tien_mat' } },
  { ma: 'CT09', ct: 'SN', tay: [37035, 18516, 0], ten: 'giá lẻ −50 %: 12.345 bớt 6.173 (nửa lên) → 6.172 một ly, nhân 3', kenh: 'quay', khach: null, gio: [{ mon: 'Q', sl: 3 }], quay: { cach: 'payos' } },
  { ma: 'CT10', ct: 'HSG', tay: [50595, 6172, 0], ten: 'làm tròn tiền mặt vãng lai lẻ 172 → xuống 6.000', kenh: 'quay', khach: null, gio: [{ mon: 'A', sl: 1 }, { mon: 'Q', sl: 1 }], quay: { cach: 'tien_mat', khach_dua: 10000 } },
  { ma: 'CT11', ct: 'HSG', tay: [121500, 41625, 0], ten: 'trả một phần bằng tài khoản (10.000) + QR phần còn', kenh: 'quay', khach: { vi: 10000 }, gio: [{ mon: 'A', sl: 2 }, { mon: 'B', sl: 1 }], quay: { cach: 'payos', tru_vi: true } },
  { ma: 'CT12', ct: 'MO', tay: [97250, 21550, 2], ten: 'chương trình cộng hạng (Vàng 10 %) + bật điểm + voucher tiền 5.000: 0 + 2 × (14.750 − 1.475) − 5.000', kenh: 'quay', khach: { hang: 'vang' },
    gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 2 }], quay: { cach: 'tien_mat' }, truoc: voiVoucher([{ loai: 'fixed', gia_tri: 5000 }]) },
  { ma: 'CT13', ct: 'MO', tay: [94500, 25600, 2], ten: 'cộng hạng Kim Cương 20 % trên phần vượt của ly miễn (9.500 − 1.900) và ly giảm (22.500 − 4.500)', kenh: 'quay', khach: { hang: 'kc' },
    gio: [{ mon: 'A', sl: 1, co: 'lon' }, { mon: 'B', sl: 1 }], quay: { cach: 'payos' } },
  { ma: 'CT14', ct: 'HS2', tay: [114750, 26775, 0], ten: 'miễn 2 món, một dòng A × 3: hai ly 0đ, ly thứ ba −30 %', kenh: 'quay', khach: {}, gio: [{ mon: 'A', sl: 3 }], quay: { cach: 'tien_mat' } },
  { ma: 'CT15', ct: 'HSG', tay: [121500, 41625, 0], ten: 'bán rồi HUỶ (ví 10.000 + tiền mặt): trả đúng số đã trả, lượt chương trình trả lại', kenh: 'quay', khach: { vi: 10000 }, gio: [{ mon: 'A', sl: 2 }, { mon: 'B', sl: 1 }],
    quay: { cach: 'tien_mat', tru_vi: true, khach_dua: 50000 }, hau: huyCt },
  { ma: 'CT16', ct: 'HSG', tay: [173250, 67500, 0], ten: 'bán rồi HOÀN 60.000đ vào tài khoản', kenh: 'quay', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 3 }], quay: { cach: 'tien_mat' }, hau: hoan },
  { ma: 'CT17', ct: 'HSG', ten: 'chương trình KHÔNG cho voucher + voucher tiền → chặn', kenh: 'quay', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' },
    truoc: voiVoucher([{ loai: 'fixed', gia_tri: 5000 }]) },
  { ma: 'CT18', ct: 'MO', ten: 'chương trình cho voucher nhưng voucher % → chặn', kenh: 'quay', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' },
    truoc: voiVoucher([{ loai: 'percent', gia_tri: 10 }]) },
  { ma: 'CT19', ct: 'HSG', ten: 'món đầu cỡ Thường quá giá tối đa (45.000) → chặn', kenh: 'quay', khach: null, gio: [{ mon: 'B', sl: 1 }, { mon: 'A', sl: 1 }], quay: { cach: 'tien_mat' } },
  { ma: 'CT20', ct: 'HSG', tay: [72750, 17250, 0], ten: 'mục 8: chủ quán tắt món A lẫn topping T1 khỏi chương trình GIỮA tạo phiên và tiền về → chốt đúng số khách đã trả', kenh: 'quay', khach: {},
    gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1, topping: [{ mon: 'T1', phan: 1 }] }], quay: { cach: 'payos', truocChot: async (K) => { await tatCt(K, ['A', 'T1'], 1); return true; } }, sau: (K) => tatCt(K, ['A', 'T1'], 0) },
  { ma: 'CT21', ct: 'SN', tay: [67750, 33875, 0], ten: 'đang Giờ vàng món A + đợt món C: đơn chương trình không vào cả hai', kenh: 'quay', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat' }, truoc: async (K) => { await K.gioVang({ A: { pt: 20 } }); await K.dot({ C: { pt: 15, cong_hang: true } }); return {}; }, sau: tatHet },
];

// ── thao tác sau bán ─────────────────────────────────────────────────────────
async function huy(H) {
  const { K, doc, kq, kh, tt, nhan } = H;
  const truoc = await doc.chup(kh);
  const r = await K.ctx.goi('chu', 'PUT', `/orders/${kq.id}/cancel`, { reason: 'Khớp tiền: huỷ thử' });
  if (r.status !== 200) return { phep: 1, hong: [`✗ ${nhan} huỷ · máy chủ từ chối: HTTP ${r.status} ${r.code || ''} ${r.error || ''}`] };
  const h = tienHuy({ truVi: tt.tru_vi, truViMe: tt.tru_vi_me, tienMatThu: tt.tien_mat_thu, lamTron: tt.lam_tron, tienLe: tt.tien_le, chuyenKhoan: tt.chuyen_khoan, coTk: !!kh });
  const d = doi(truoc, await doc.chup(kh));
  const noi = tronNoi({ 'báo cáo ngày': { bc_tong: d.bc_tong }, ...(kh ? { 'sổ ví': { tien_ve_vi: d.vi_doi }, 'sổ điểm': { diem_doi: d.diem_doi } } : {}) },
    docNoi('trả lời huỷ', r, H.ngu));
  // hoan_ck 0: trọng tài tienHuy (trong_tai.js) không có nhánh hoàn chuyển khoản — vãng lai hoàn tiền mặt, có TK hoàn vào TK; huỷ đơn trả CK cần nhánh trọng tài riêng (2c)
  return { ...S.soMong(`${nhan} huỷ`, noi, { bc_tong: -tt.tong, tien_ve_vi: h.vaoTk, diem_doi: -tt.diem, hoan_tm: h.tienMat, hoan_ck: 0 }), huy: true };
}

/** CT-1c: huỷ đơn chương trình = huỷ như mọi đơn + lượt của khách trong kỳ về lại như trước khi bán. */
async function huyCt(H) {
  const { K, kq, kh, nhan } = H;
  const luot = async () => Number((await K.db.queryOne("SELECT COUNT(*) AS n FROM pos_don_ct d JOIN pos_orders o ON o.id = d.order_id WHERE d.sdt = ? AND o.status <> 'cancelled'", [kh.sdt])).n);
  const truoc = await luot(), r = await huy(H), sau = await luot();
  return { ...r, phep: r.phep + 1, hong: [...r.hong, ...(truoc === 1 && sau === 0 ? [] : [`✗ ${nhan} huỷ · lượt chương trình của khách ${truoc} → ${sau}, phải 1 → 0 (đơn ${kq.id})`])] };
}

/** D35 — đổi cách trả CK → tiền mặt: số mong CHÉP HÀNH VI MÁY CHỦ (tổng giữ nguyên, tiền mặt = tổng, KHÔNG làm tròn) — sổ QĐ chưa có câu nào; hỏi C3. */
async function doiCach(H) {
  const { K, doc, kq, kh, tt, nhan } = H;
  const truoc = await doc.chup(kh);
  const r = await K.ctx.goi('chu', 'POST', `/orders/${kq.id}/doi-cach-tra`, { sang: 'cash', ly_do: 'Khớp tiền: khách đưa tiền mặt' });
  if (r.status !== 200) return { phep: 1, hong: [`✗ ${nhan} đổi cách trả · máy chủ từ chối: HTTP ${r.status} ${r.code || ''} ${r.error || ''}`] };
  K.ctx.soQuay.doi.set(kq.id, (K.ctx.soQuay.doi.get(kq.id) || 0) + 1);   // bộ đếm của giả lập — bất biến I9 so nhật ký với số lần quầy làm
  const d = doi(truoc, await doc.chup(kh));
  const o = await K.ctx.goi('chu', 'GET', `/orders/${kq.id}`);
  const ngu = { ...H.ngu, id: kq.id };
  const noi = tronNoi({ 'báo cáo ngày': { bc_tong: d.bc_tong, bc_tien_mat: d.bc_tien_mat, bc_ck: d.bc_ck }, 'sổ ví': { vi_doi: d.vi_doi }, 'sổ điểm': { diem_doi: d.diem_doi } },
    [...docNoi('trả lời đổi cách trả', r, ngu), ...docNoi('đơn sau đổi cách trả', o, ngu)]);
  return S.soMong(`${nhan} đổi cách trả`, noi, { ...S.mong(tt, null, ngu), bc_tong: 0, bc_tien_mat: tt.tong, bc_ck: -tt.tong, tien_mat_thu: tt.tong, chuyen_khoan: 0,
    vi_doi: 0, diem_doi: 0 });
}

const TIEN_HOAN = 60000;
/** Hoàn qua đường màn quầy dùng (HOAN-TIEN-2: POST /hoan, chủ quán + PIN làm thẳng). */
async function hoan(H) {
  const { K, doc, kq, kh, tt, nhan } = H;
  const truoc = await doc.chup(kh);
  const bc0 = await K.ctx.goi('chu', 'GET', '/reports/daily');
  const r = await K.ctx.goi('chu', 'POST', '/hoan', { ma_gui: `khophoan${kq.id}x${Date.now()}`, order_id: kq.id, so_tien: TIEN_HOAN, cach: 'vao_vi',
    ly_do: 'Khớp tiền: hoàn thử', pin: PIN_CHU });
  if (r.status !== 200) return { phep: 1, hong: [`✗ ${nhan} hoàn · máy chủ từ chối: HTTP ${r.status} ${r.code || ''} ${r.error || ''}`] };
  const d = doi(truoc, await doc.chup(kh));
  const bc1 = await K.ctx.goi('chu', 'GET', '/reports/daily');
  const tienTinhDiem = tt.tong - tt.qua_dung - tt.phi_khach;
  const noi = tronNoi({ 'sổ ví': { tien_ve_vi: d.vi_doi }, 'sổ điểm': { diem_doi: d.diem_doi },
    'báo cáo ngày': { bc_tong: d.bc_tong, hoan_tra: Number(bc1.hoan_tra?.tong) - Number(bc0.hoan_tra?.tong) } }, docNoi('trả lời hoàn', r, H.ngu));
  return { ...S.soMong(`${nhan} hoàn`, noi, { tien_ve_vi: TIEN_HOAN, diem_doi: -diemThuKhiHoan(tt.diem, TIEN_HOAN, tienTinhDiem, truoc.diem), bc_tong: 0, hoan_tra: TIEN_HOAN }),
    hoan: TIEN_HOAN };
}

/** Trọng tài của một đơn dựng tay (D30, D31) — cùng lời gọi chayMot, không lấy số từ câu trả lời của máy chủ. */
function ttDon(K, don, kenh, kh) {
  return (kenh === 'app' ? tinhDonMem : tinhDon)({ dong: dongTrongTai(K, don, kh), ma: null, vouchers: [], giao: null,
    khach: { tk: true, kha_dung: kh.vi, qua: kh.qua || 0, kha_dung_me: 0 }, tra: traTrongTai(kenh, don), diem: { per: PER } });
}

async function nhapMaBill(H) {
  const { K, doc, kq, tt, nhan } = H;
  const ma = (await K.db.queryOne('SELECT code FROM pos_signup_codes WHERE order_id = ? ORDER BY id LIMIT 1', [kq.id]))?.code;   // mã 8 số in trên bill (hoaDon.js dungMaNhanDiem)
  if (!ma) return { phep: 1, hong: [`✗ ${nhan} mã bill · đơn vãng lai không có mã bill để khách nhập`] };
  // hệ số nhân điểm đơn đầu do bộ kiểm TỰ cài lúc dựng (dung.js HE_SO_MA_BILL) — không đọc lại hệ số máy chủ báo; khách mới, lần đầu nhập mã
  const kh2 = await K.khach({});
  const truoc = await doc.chup(kh2);
  const r = await K.m.goiKh(kh2.tk, 'POST', '/nhap-ma-bill', { ma })   // App gửi trường `ma` (kh/index.js quaToken);
  if (r.status !== 200) return { phep: 1, hong: [`✗ ${nhan} mã bill ${ma} · máy chủ từ chối: HTTP ${r.status} ${r.code || ''} ${r.error || ''}`] };
  const d = doi(truoc, await doc.chup(kh2));
  const tienThua = tt.tien_le === 'cho' ? tt.lam_tron : 0;
  const diemMa = diemMaBill(tt.diem, HE_SO_MA_BILL);
  return S.soMong(`${nhan} mã bill`, tronNoi({ 'sổ ví': { tien_ve_vi: d.vi_doi }, 'sổ điểm': { diem_doi: d.diem_doi } }, docNoi('trả lời nhập mã bill', r, {})),
    { tien_ve_vi: tienThua, diem_doi: diemMa, vi_sau_le: truoc.vi + tienThua, diem_co: truoc.diem + diemMa, he_so_ma: HE_SO_MA_BILL });   // khách mới: số dư / tổng điểm sau = trước + phần nhận
}

/** D36: Giờ vàng hết sau khi tạo phiên — dời tao_luc phiên về 00:01 hôm nay, khung Giờ vàng 00:00–00:05 (bây giờ đã ngoài khung). */
async function gioVangHetSauPhien(K, phien) {
  const dong = await K.db.queryOne('SELECT tao_luc FROM pos_phien_thanh_toan WHERE id = ?', [phien.id]);
  if (String(dong.tao_luc).slice(11, 16) < '00:10') return false;   // vừa qua nửa đêm: khung 00:00–00:05 chưa qua → không dựng được, bỏ ca
  await K.db.run('UPDATE pos_phien_thanh_toan SET tao_luc = ? WHERE id = ?', [String(dong.tao_luc).slice(0, 10) + 'T00:01:00', phien.id]);
  await K.dat('flash_end', '00:05');
  return true;
}

// ── đơn tự chạy: hai người cùng bấm ─────────────────────────────────────────
async function hai_nguoi_chot(K, doc, nhan) {
  const kh = await K.khach({});
  const truoc = await doc.chup(kh);
  const tt = ttDon(K, { gio: [{ mon: 'A', sl: 2 }], quay: { cach: 'tien_mat' } }, 'quay', kh);
  const don = { items: [dongQuay(K, { mon: 'A', sl: 2 })], customer_phone: kh.sdt };
  const p = await K.ctx.goi('chu', 'POST', '/thanh-toan/phien', { cach: 'tien_mat', don });
  if (p.status !== 200) return { phep: 1, hong: [`✗ ${nhan} · không tạo được phiên: HTTP ${p.status} ${p.error || ''}`] };
  const dua = p.phien.con_lai + p.phien.lam_tron;
  const chot = (ai) => K.ctx.goi(ai, 'POST', `/thanh-toan/phien/${p.phien.id}/chot`, { cash_received: dua });
  let r1 = null, r0;
  K.ctx.moc.truocTx = async () => { r1 = await chot('nv'); };   // người thứ hai bấm đúng lúc người thứ nhất mở giao dịch (tất định, như giả lập KB11)
  try { r0 = await chot('chu'); } finally { K.ctx.moc.truocTx = null; }
  const d = doi(truoc, await doc.chup(kh));
  const soDon = Number((await K.db.queryOne("SELECT COUNT(*) AS n FROM pos_orders WHERE customer_phone = ? AND status <> 'cancelled'", [kh.sdt])).n);
  if (r1 == null) return { phep: 1, hong: [`✗ ${nhan} · lệnh chốt thứ hai không chạy chồng được (máy chủ không mở giao dịch)`] };   // người thứ hai: trả lại đơn đã ghi hoặc bị chặn — miễn MỘT đơn
  // lần chốt ghi được đơn quét bằng bảng chốt; lần kia: bị chặn → bảng "bị từ chối", hoặc gửi lại sau khi lần kia đã ghi → câu chốt lặp NGẮN
  // { success, order: { id, code }, lap_lai } (giuCho.js chotPhien) → bảng riêng + phải trỏ ĐÚNG đơn vừa ghi
  const [duoc, kia] = r0.status === 200 && !r0.lap_lai ? [r0, r1] : [r1, r0];
  const ngu = { co_kh: true, vi: truoc.vi, diem: truoc.diem, id: duoc.order?.id };
  const noi = tronNoi({ 'sổ đơn': { so_don: soDon }, 'sổ ví': { vi_doi: d.vi_doi }, 'báo cáo ngày': { bc_tong: d.bc_tong } },
    [...docNoi('trả lời chốt', duoc, ngu), ...docNoi(kia.status === 200 ? 'trả lời chốt lặp lại' : 'trả lời bị từ chối', kia, ngu)]);
  const r = S.soMong(nhan, noi, { ...S.mong(tt, null, ngu), so_don: 1, bc_tong: tt.tong });
  const lech = kia.status === 200 && kia.order?.id !== duoc.order?.id ? [`✗ ${nhan} · chốt lặp lại trả đơn ${kia.order?.id} ≠ đơn vừa ghi ${duoc.order?.id}`] : [];
  return { phep: r.phep + 1, hong: [...lech, ...r.hong], tong_giu: tt.tong, so_giu: 1 };
}

async function hai_lan_gui_app(K, doc, nhan) {
  const kh = await K.khach({});
  const truoc = await doc.chup(kh);
  const gio = { cach_nhan: 'tai_quan', mon: [dongApp(K, { mon: 'A', sl: 1 }), dongApp(K, { mon: 'C', sl: 2 })] };
  const tt = ttDon(K, { gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 2 }], app: { cach_tra: 'qr' } }, 'app', kh);
  const bao = await K.m.goiKh(kh.tk, 'POST', '/gio/bao-gia', gio);
  const than = { ...gio, khoa_gui: `khop-trung-lan-gui-${kh.id}`, cach_tra: 'qr', tong_da_xem: bao.tong };
  const [a, b] = await Promise.all([K.m.goiKh(kh.tk, 'POST', '/don', than), K.m.goiKh(kh.tk, 'POST', '/don', than)]);
  const ma = a.ma_don || b.ma_don;
  if (!ma) return { phep: 1, hong: [`✗ ${nhan} · cả hai lần gửi đều không thành đơn: HTTP ${a.status} ${a.code || ''} · ${b.status} ${b.code || ''} ${b.error || a.error || ''}`] };
  const ph = ma && await K.db.queryOne('SELECT p.* FROM pos_phien_thanh_toan p JOIN pos_don_app d ON d.phien_id = p.id WHERE d.ma = ?', [ma]);
  if (ph) await K.m.nganHang.tienVe(K.m.gocGoc, ph);
  const d = doi(truoc, await doc.chup(kh));
  const soDonApp = Number((await K.db.queryOne('SELECT COUNT(*) AS n FROM pos_don_app WHERE phone = ?', [kh.sdt])).n);
  const soDon = Number((await K.db.queryOne("SELECT COUNT(*) AS n FROM pos_orders WHERE customer_phone = ? AND status <> 'cancelled'", [kh.sdt])).n);
  // lần gửi thành đơn quét bằng bảng đặt đơn App; lần kia: bị chặn → bảng "bị từ chối", trả lại đúng đơn (200, cùng traDon — donApp.js) → nơi
  // "đặt đơn App (gửi lại)": cùng bảng, cùng số mong, và PHẢI cùng mã đơn — vắng mã cũng HỎNG (soát lần 3: phép cũ `a.ma_don && b.ma_don` tha câu vắng)
  const [duoc, kia] = a.ma_don ? [a, b] : [b, a];
  const hong = a.ma_don && b.ma_don && a.ma_don !== b.ma_don ? [`✗ ${nhan} · hai lần gửi ra HAI mã đơn ${a.ma_don} / ${b.ma_don}`]
    : kia.status === 200 && kia.ma_don !== duoc.ma_don ? [`✗ ${nhan} · lần gửi lại trả 200 mà mã đơn ${kia.ma_don ?? '(vắng)'} ≠ ${duoc.ma_don}`] : [];
  const ngu = { co_kh: true, vi: truoc.vi, diem: truoc.diem, qua: truoc.qua, kha_dung: truoc.kha_dung, ma };
  const noi = tronNoi({ 'đơn App': { so_don: soDonApp }, 'sổ đơn': { so_don: soDon }, 'báo cáo ngày': { bc_tong: d.bc_tong } },
    [...docNoi('đặt đơn App', duoc, ngu), ...docNoi(kia.status === 200 ? 'đặt đơn App (gửi lại)' : 'trả lời bị từ chối', kia, ngu)]);
  const r = S.soMong(nhan, noi, { ...S.mong(tt, null, ngu), so_don: 1, bc_tong: tt.tong });
  return { phep: r.phep + 1, hong: [...hong, ...r.hong], tong_giu: tt.tong, so_giu: 1 };
}

/** D43: đơn ghi nợ dựng bằng thân cũ (gia_lap/donCu.js — quầy hôm nay từ chối thân này), thu đủ qua pay-debt. Dữ liệu cũ: hiện đúng như dữ liệu (LUAT 6.6). */
async function donNoCu(K, doc, nhan) {
  const kh = await K.khach({});
  const gio = [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }];
  const tt = tinhDon({ dong: dongTrongTai(K, { gio }, kh), tra: { cach: 'ck' }, diem: { per: PER } });
  const truoc = await doc.chup(kh);
  const r = await donCu(K.m.mayChu, { customer_phone: kh.sdt, customer_name: 'Khách nợ cũ', items: gio.map((g) => dongQuay(K, g)), payment_method: 'debt',
    cash_amount: 0, debt_amount: tt.tong });
  const id = r.body?.order?.id;
  if (!id) return { phep: 1, hong: [`✗ ${nhan} · không dựng được đơn nợ cũ: HTTP ${r.status} ${r.body?.code || ''} ${r.body?.error || ''}`] };
  const giua = await doc.chup(kh);
  const thu = await K.ctx.goi('chu', 'POST', `/orders/${id}/pay-debt`, { payment_method: 'cash', amount: tt.tong });
  if (thu.status !== 200) return { phep: 1, hong: [`✗ ${nhan} · thu nợ bị từ chối: HTTP ${thu.status} ${thu.code || ''} ${thu.error || ''}`] };
  K.ctx.soQuay.thu.set(id, [...(K.ctx.soQuay.thu.get(id) || []), thu.data.paid_amount]);   // bộ đếm của giả lập (I9)
  const sau = await doc.chup(kh);
  // đơn và hoá đơn đọc lại bằng CÙNG bảng của đơn thường (danh sách trắng) — trọng tài của D43: thu đủ bằng tiền mặt sau khi ghi nợ
  const ngu = { co_kh: true, vi: truoc.vi, diem: truoc.diem, qua: truoc.qua, kha_dung: truoc.kha_dung, id };
  const noi = tronNoi({ 'sổ điểm (lúc ghi nợ)': { diem_ghi_no: giua.diem - truoc.diem }, 'sổ điểm (sau thu)': { diem_doi: sau.diem - truoc.diem } },
    [...docNoi('trả lời thu nợ', thu, ngu), ...docNoi('đơn đã ghi', await K.ctx.goi('chu', 'GET', `/orders/${id}`), ngu),
      ...docNoi('hoá đơn máy chủ', await K.ctx.goi('chu', 'GET', `/hoa-don/${id}`), ngu)]);
  // trọng tài tính với cách 'ck' chỉ để có tổng KHÔNG làm tròn (pay-debt thu đúng số nợ, không tròn) — tiền thật vào bằng tiền mặt
  const mong = { ...S.mong(tt, null, ngu), tien_mat_thu: tt.tong, chuyen_khoan: 0, diem_ghi_no: 0, diem_doi: tt.diem, no: 0 };
  return { ...S.soMong(nhan, noi, mong), tong_giu: tt.tong, so_giu: 1 };
}


/** Dòng cho trọng tài, tra giá / % từ hằng số dữ liệu mẫu (dung.js) — không hỏi máy chủ. */
function dongTrongTai(K, don, kh) {
  const h = (k) => (kh && kh.hang ? (DAC_BIET.has(k) ? HANG[kh.hang].pt_db : HANG[kh.hang].pt) : 0);
  const mucGv = (k) => {
    const m = don.gv && don.gv[k];
    if (!m) return null;
    if (m.pt) return { pt: m.pt };
    return { tru: GIA[k] - m.gia };   // QĐ 486: cỡ khác giữ chênh lệch với cỡ Thường
  };
  if (don.ct) {   // CT-1c: topping lồng trong ly; % hạng = % riêng của chương trình
    const c = CT[don.ct], hct = (kh && kh.hang && c.hang && c.hang[kh.hang]) || 0, tat = (k) => !!don.tat?.includes(k), hsc = (k) => K.heSoMau[k] ?? 1;
    return don.gio.map((g) => ({ gia: g.co === 'lon' ? GIA[`${g.mon}_L`] : GIA[g.mon], gia_thuong: GIA[g.mon], sl: g.sl, h: hct, he_so: hsc(g.mon), tat: tat(g.mon),
      topping: (g.topping || []).map((t) => ({ gia: GIA[t.mon], phan: t.phan, he_so: hsc(t.mon), tat: tat(t.mon) })) }));
  }
  const out = [];
  const hs = (k) => K.heSoMau[k] ?? 1;
  for (const g of don.gio) {
    if (g.combo) {   // COMBO-1c: giá / chênh / % từ hằng số dung.js COMBO; trọng tài tự chia giá vào từng ô (moDong)
      const c = COMBO[g.combo];
      out.push({ loai: 'combo', gia: c.gia, sl: g.sl, h: (kh && kh.hang && c.hang && c.hang[kh.hang]) || 0, tich_diem: c.tich_diem, cho_voucher: c.cho_voucher,
        o: chonCombo(g).map((x) => ({ le: GIA[c.o[x.o].md], chenh: x.chenh, he_so: hs(x.mon), topping: (x.topping || []).map((t) => ({ gia: GIA[t.mon], phan: t.phan, h: h(t.mon), he_so: hs(t.mon) })) })) });
      continue;
    }
    const gia = g.co === 'lon' ? GIA[`${g.mon}_L`] : GIA[g.mon];
    out.push({ mon: g.mon, gia, sl: g.sl, loai: 'mon', h: h(g.mon), he_so: K.heSoMau[g.mon] ?? 1, gv: mucGv(g.mon), dot: (don.dot && don.dot[g.mon]) || null });
    for (const t of g.topping || []) out.push({ gia: GIA[t.mon], sl: t.phan * g.sl, loai: 'topping', h: h(t.mon), he_so: K.heSoMau[t.mon] ?? 1, gv: mucGv(t.mon), dot: null });
  }
  return out;
}

/** Cách trả cho trọng tài. */
function traTrongTai(kenh, don) {
  if (kenh === 'quay') {
    const q = don.quay;
    if (q.cach === 'tai_khoan') return { cach: 'tai_khoan', tru_vi: true };
    if (q.cach === 'ck_tay' || q.cach === 'payos') return { cach: 'ck', tru_vi: !!q.tru_vi, tru_vi_me: !!q.tru_vi_me };
    return { cach: 'tien_mat', tru_vi: !!q.tru_vi, tru_vi_me: !!q.tru_vi_me, khach_dua: q.khach_dua ?? null };
  }
  const c = don.app.cach_tra;
  return c === 'vi' ? { cach: 'tai_khoan', tru_vi: true } : { cach: 'ck', tru_vi: c === 'vi_qr' };
}

module.exports = { DON, dongTrongTai, traTrongTai, tatHet, tatCt, traChung, voiMa, voiVoucher, huy, gv, dot };
