/**
 * KHOP-TIEN-1 — các đơn cố định của tầng nhanh. Mỗi đơn đặt ở quầy VÀ/HOẶC qua App (kenh), mỗi lần đặt một khách MỚI (ví / hạng / điểm như nhau).
 *   gio: [{ mon: 'A' | 'B' | 'C', sl, co: 'lon', topping: [{ mon: 'T1' | 'T2', phan }] }]
 *   khach: null (vãng lai ở quầy; App luôn có khách) | { hang: 'vang' | 'kc', vi }
 *   quay: { cach: 'tien_mat' | 'thang' | 'ck_tay' | 'payos' | 'tai_khoan', tru_vi, khach_dua } · app: { cach_tra: 'qr' | 'vi' | 'vi_qr' }
 *   truoc(K, kh) → { ma, vouchers, tt: { ma, vouchers } } — dựng ưu đãi cho lần đặt; gv / dot: mức Giờ vàng / đợt đang bật (dựng trong truoc)
 *   sau(K) — tắt lại ưu đãi đã bật
 */
const { GIA } = require('./dung.js');

const tatHet = async (K) => { await K.gioVang(null); await K.dot(null); };

const DON = [
  { ma: 'D01', ten: 'vãng lai, tiền mặt, lẻ ĐÚNG 500đ → làm tròn xuống (mép)', kenh: 'quay', khach: null, gio: [{ mon: 'C', sl: 1 }], quay: { cach: 'tien_mat', khach_dua: 50000 } },
  { ma: 'D02', ten: 'vãng lai, tiền mặt, lẻ 900đ → tròn lên, tiền thừa chờ mã bill', kenh: 'quay', khach: null,
    gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T1', phan: 1 }] }], quay: { cach: 'tien_mat' } },
  { ma: 'D03', ten: 'khách có TK, tiền mặt → lẻ vào ví', kenh: 'quay', khach: {}, gio: [{ mon: 'A', sl: 2 }], quay: { cach: 'tien_mat', khach_dua: 100000 } },
  { ma: 'D04', ten: 'POST /orders thẳng (không phiên), tiền mặt', kenh: 'quay', khach: {}, gio: [{ mon: 'C', sl: 3 }], quay: { cach: 'thang' } },
  { ma: 'D05', ten: 'chuyển khoản tay, khách hạng Vàng 7 %', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 3 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'ck_tay' }, app: { cach_tra: 'qr' } },
  { ma: 'D06', ten: 'QR tiền về giả, cỡ L + topping, hạng Kim Cương', kenh: 'ca_hai', khach: { hang: 'kc' },
    gio: [{ mon: 'A', sl: 2, co: 'lon', topping: [{ mon: 'T1', phan: 1 }, { mon: 'T2', phan: 2 }] }], quay: { cach: 'payos' }, app: { cach_tra: 'qr' } },
  { ma: 'D07', ten: 'trả hết bằng tài khoản, món nhóm đặc biệt (% riêng)', kenh: 'ca_hai', khach: { hang: 'vang', vi: 300000 },
    gio: [{ mon: 'B', sl: 3 }], quay: { cach: 'tai_khoan', tru_vi: true }, app: { cach_tra: 'vi' } },
  { ma: 'D08', ten: 'ví thiếu: trừ TK một phần + QR phần còn', kenh: 'ca_hai', khach: { vi: 50000 },
    gio: [{ mon: 'A', sl: 2 }, { mon: 'B', sl: 1 }], quay: { cach: 'payos', tru_vi: true }, app: { cach_tra: 'vi_qr' } },
  { ma: 'D09', ten: 'Giờ vàng giảm 20 % món A (tắt hạng cả đơn)', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, gv: { A: { pt: 20 } },
    truoc: async (K) => { await K.gioVang({ A: { pt: 20 } }); return {}; }, sau: tatHet },
  { ma: 'D10', ten: 'đợt 15 % món A không "+ Hạng" — so lợi hơn với hạng', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat' }, app: { cach_tra: 'qr' }, dot: { A: { pt: 15, cong_hang: false } },
    truoc: async (K) => { await K.dot({ A: { pt: 15, cong_hang: false } }); return {}; }, sau: tatHet },
];

/** Dòng cho trọng tài, tra giá / % từ hằng số dữ liệu mẫu (dung.js) — không hỏi máy chủ. */
function dongTrongTai(K, don, kh) {
  const { HANG, DAC_BIET } = require('./dung.js');
  const h = (k) => (kh && kh.hang ? (DAC_BIET.has(k) ? HANG[kh.hang].pt_db : HANG[kh.hang].pt) : 0);
  const mucGv = (k, co) => {
    const m = don.gv && don.gv[k];
    if (!m) return null;
    if (m.pt) return { pt: m.pt };
    return { tru: GIA[k] - m.gia };   // QĐ 486: cỡ khác giữ chênh lệch với cỡ Thường
  };
  const out = [];
  for (const g of don.gio) {
    const gia = g.co === 'lon' ? GIA[`${g.mon}_L`] : GIA[g.mon];
    const loai = g.mon.startsWith('T') ? 'topping' : 'mon';
    out.push({ gia, sl: g.sl, loai, h: h(g.mon), he_so: K.heSoMau?.[g.mon] ?? 1, gv: mucGv(g.mon, g.co), dot: (don.dot && don.dot[g.mon]) || null });
    for (const t of g.topping || []) out.push({ gia: GIA[t.mon], sl: t.phan * g.sl, loai: 'topping', h: h(t.mon), he_so: K.heSoMau?.[t.mon] ?? 1, gv: mucGv(t.mon), dot: null });
  }
  return out;
}

/** Cách trả cho trọng tài. */
function traTrongTai(kenh, don) {
  if (kenh === 'quay') {
    const q = don.quay;
    if (q.cach === 'tai_khoan') return { cach: 'tai_khoan', tru_vi: true };
    if (q.cach === 'ck_tay' || q.cach === 'payos') return { cach: 'ck', tru_vi: !!q.tru_vi };
    return { cach: 'tien_mat', tru_vi: !!q.tru_vi, khach_dua: q.khach_dua ?? null };
  }
  const c = don.app.cach_tra;
  return c === 'vi' ? { cach: 'tai_khoan', tru_vi: true } : { cach: 'ck', tru_vi: c === 'vi_qr' };
}

module.exports = { DON, dongTrongTai, traTrongTai, tatHet };
