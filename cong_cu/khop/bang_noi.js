/**
 * KHOP-TIEN-2a — CÁC BẢNG NƠI của danh sách trắng: mỗi nơi đọc tiền một bảng xếp mọi lá câu trả lời máy chủ (cú pháp ở đầu danh_sach_trang.js).
 * Tách khỏi bộ máy quét (danh_sach_trang.js) theo việc (soát lần 2, LUAT §3): thêm / đổi trường máy chủ → sửa ở đây; đổi cách quét → sửa bộ máy.
 */
const { laTraTm } = require('./so.js');

/** "45.000đ" → 45000 · "−1.000đ" (dấu trừ U+2212) → −1000 · "+23.000đ" → 23000 · không có chữ số → NaN. */
function soTien(chu) {
  const s = String(chu ?? '');
  const so = s.replace(/[^\d]/g, '');
  if (!so) return NaN;
  return (/^\s*[−-]/.test(s) ? -1 : 1) * Number(so);
}
const cong = (a) => a.reduce((s, x) => s + Number(x), 0);
const mot = (a) => a[0];
/** Gom lá của các đường đã khai theo PHẦN TỬ mảng (chỉ số), không theo thứ tự: máy chủ bỏ hẳn khoá vắng ở từng dòng (trả lời chốt không có
 *  tier_unit_price ở dòng không giảm) — ghép theo thứ tự thì lệch dòng (W13, S042 tầng đầy đủ). cot = { tên: đường } → [{ tên: giá trị, _i: chỉ số }]. */
function phanTu(g, cot) {
  const m = new Map();
  for (const [ten, p] of Object.entries(cot)) {
    for (const l of g.la(p)) {
      const k = l.chiSo.join(',');
      if (!m.has(k)) m.set(k, { _i: l.chiSo });
      m.get(k)[ten] = l.v;
    }
  }
  return [...m.values()];
}

/** Dòng tiền của tờ hoá đơn (quầy: cây của dungHoaDon; App: hoa_don[] phẳng) → đại lượng. viTruoc = số dư ví trước đơn ("Số dư ví sau đơn" → ví đổi). */
function tuTo(dong, viTruoc = 0) {
  const lay = (k) => dong.filter((d) => d.khoa === k).map((d) => soTien(d.tien));
  const tong1 = (k) => cong(lay(k).map(Math.abs));
  const kq = {
    tong: lay('tong')[0], tam_tinh: lay('gia_goc')[0], giam_hang: tong1('giam_hang'), giam_gv: tong1('giam_flash'), giam_dot: tong1('uu_dai_dot'), giam_ma: tong1('giam_ma'),
    giam_voucher: tong1('voucher'), phi_goc: tong1('phi_giao'), giam_aha: tong1('ma_ahamove'), giam_ship: tong1('giam_ship'),
    lam_tron: lay('lam_tron')[0] ?? 0, tien_mat_thu: tong1('tm'), chuyen_khoan: tong1('ck'), tru_vi: tong1('tu_tk'), tru_vi_me: tong1('tu_tk_me'),
  };
  kq.thanh_toan = lay('phai_tra')[0] ?? kq.tong;
  kq.tien_le_vi = tong1('tien_le_vi');
  const thua = dong.find((d) => d.khoa === 'tien_thua');   // "Tiền thừa +500đ — nhập mã bill trong App …" (số nằm trong chữ, cột tiền rỗng)
  kq.tien_thua = thua ? soTien((/\+([\d.]+)đ/.exec(thua.ten || '') || [])[1]) : 0;
  const sd = dong.find((d) => d.khoa === 'so_du_vi');
  if (sd) kq.vi_doi = soTien(sd.tien) - viTruoc;
  const dua = dong.find((d) => d.khoa === 'dua_tra');
  if (dua) kq.tra_lai = soTien(String(dua.tien).split('/')[1]);
  const mon = dong.filter((d) => d.khoa === 'mon');
  if (mon.length) kq.tien_mon = cong(mon.map((d) => soTien(d.tien)));
  return kq;
}

/** Điểm trên tờ in: khách — mục "Điểm thưởng" (dòng "Cộng đơn này" chỉ in khi ≠ 0; có tiêu đề mà không dòng → 0); vãng lai — ô "MÃ NHẬN ĐIỂM +N điểm".
 *  Không có mục / ô → undefined (bắt buộc hay không do bảng xét). */
function diemTo(to, kh) {
  if (kh) return to.diem?.some((d) => d.khoa === 'tieu_de_diem') ? soTien(to.diem.find((d) => d.khoa === 'diem_cong')?.tien ?? '0') : undefined;
  const m = /\+([\d.]+) điểm/.exec(to.ma_diem?.chu || '');
  return m ? soTien(m[1]) : undefined;
}

// ── cách xếp ────────────────────────────────────────────────────────────────
const LY_DO = ['mã / khoá', 'đếm', 'giờ / hạn', 'chữ', 'cờ đúng / sai', 'đầu vào bộ kiểm', 'nội bộ (Q3)', 'máy chủ suy, chưa so (CHƯA KIỂM)'];
const DOT = ['2b', '2c'];
function bo(ly) {
  if (!LY_DO.includes(ly)) throw new Error(`bo("${ly}"): lý do không có tên (bang_noi.js LY_DO)`);
  return { bo: ly };
}
function cho(dot, viec) {
  if (!DOT.includes(dot)) throw new Error(`cho("${dot}"): đợt lạ — chỉ 2b / 2c`);
  return { cho: dot, viec };
}
const ham = (dl, duong, fn, luon = false) => ({ ham: dl, duong, fn, luon });
const sang = (noi) => ({ sang: noi });
const MA = bo('mã / khoá'), CHU = bo('chữ'), GIO = bo('giờ / hạn'), CO = bo('cờ đúng / sai'), DEM = bo('đếm'), VAO = bo('đầu vào bộ kiểm'), Q3 = bo('nội bộ (Q3)');
/** % hạng, hệ số điểm từng món: máy chủ SUY ra (hoaDon.js phanTramHang làm tròn theo dòng; orders.js tich_diem nhân đợt) và in cho khách — chưa có số mong
 *  độc lập ở 2a → ghi CHƯA KIỂM (soát lần 1: xếp nhầm "đầu vào bộ kiểm"). */
const SUY = bo('máy chủ suy, chưa so (CHƯA KIỂM)');
const tong = (dl, p) => ham(dl, [p], (g) => cong(g(p)));
const theo = (p, ds) => Object.fromEntries(ds.map(([k, v]) => [`${p}${k}`, v]));

// ── luật dùng chung ─────────────────────────────────────────────────────────
/** Dòng món items[]: tiền sau giảm = (Giờ vàng || giá sau hạng / đợt || giá) × số lượng; Σ giá × số lượng; Σ thành tiền dòng (total_price).
 *  Máy chủ ghi giá đợt vào CẢ tier_unit_price (kể cả khách vãng lai) — dot_unit_price không bao giờ là giá dùng → nội bộ (Q3), W10 bắt khi khai đọc nó. */
function luatMon(p, coDong = true) {
  const k = (c) => `${p}[].${c}`;
  const d = ['unit_price', 'flash_unit_price', 'tier_unit_price', 'quantity', 'gia_ct'].map(k);   // gia_ct = 0 (món miễn) là giá thật, không phải vắng
  return {
    [`#${p} tien_mon`]: ham('tien_mon', d, (g) => cong(phanTu(g, { u: d[0], f: d[1], t: d[2], q: d[3], c: d[4] }).map((x) => Number(x.f || x.t || (x.c ?? x.u)) * x.q))),
    [`#${p} giam_ct`]: ham('giam_ct_dong?', [d[0], d[3], d[4]], (g) => cong(phanTu(g, { u: d[0], q: d[3], c: d[4] }).map((x) => (x.c == null ? 0 : (x.u - x.c) * x.q)))),   // CT-1c
    [`#${p} tam_tinh_ly`]: ham('tam_tinh_ly', [k('unit_price'), k('quantity')], (g) => cong(phanTu(g, { u: k('unit_price'), q: k('quantity') }).map((x) => x.u * x.q))),
    ...(coDong ? { [`#${p} tam_tinh_dong`]: tong('tam_tinh_dong', k('total_price')) } : {}),
    ...theo(`${p}[].`, [['product_id', MA], ['sx_product_id', MA], ['sx_product_type', CHU], ['product_code', MA], ['product_name', CHU], ['unit', CHU], ['co_ma', MA],
      ['co_ten', CHU], ['co_ten_ngan', CHU], ['ten_dot', CHU], ['dot_id', MA], ['cha', MA], ['so_phan', DEM], ['tich_diem', SUY], ['is_special_group', CO],
      ['from_package', CO], ['note', CHU], ['notes', CHU], ['signup_unit_price', Q3], ['dot_unit_price', Q3], ['id', MA], ['order_id', MA], ['dong_cha_id', MA],
      ['gia_kenh', cho('2c', 'giá kênh sàn')], ['sua_gia_boi', CHU], ['sx_finished_product_id', MA],
      ['ct_phan', CHU], ['ct_khong', CO], ['ct_mon', MA], ['ct_nhom', CHU], ['ct_goc', Q3], ['ct_topping', CO],   // CT-1b: phần (nhãn) / công tắc của chính topping
      ['combo_so', MA]]),   // COMBO-1a: dòng thuộc combo số mấy trong đơn (nhãn gom dòng — tiền dòng vẫn ở unit_price)
  };
}

/** COMBO-1c — khối combo[] lúc bán (giỏ quầy, đơn đã ghi, hoá đơn): giá bán và giá lẻ cộng lại, chênh cộng từ TỪNG món bên trong. */
function luatKhoiCombo(p) {
  const k = (c) => `${p}[].${c}`, tp = `${p}[].thanh_phan[]`;
  return {
    [`#${p} gia`]: ham('combo_gia?', [k('gia'), k('chenh'), k('so_luong')], (g) => cong(phanTu(g, { g: k('gia'), c: k('chenh'), sl: k('so_luong') }).map((x) => (x.g + x.c) * x.sl))),
    [`#${p} le`]: ham('combo_le?', [k('gia_le'), k('so_luong')], (g) => cong(phanTu(g, { g: k('gia_le'), sl: k('so_luong') }).map((x) => x.g * x.sl))),
    [`#${p} chenh`]: chenhCombo(`${tp}.chenh`, k('so_luong')),
    ...theo(`${p}[].`, [['id', MA], ['so', MA], ['ten', CHU], ['tich_diem', CO]]), [`${tp}.ten`]: CHU, [`${tp}.topping[].ten`]: CHU, [`${tp}.topping[].so_phan`]: DEM };
}
/** Σ chênh từng món bên trong × số suất của dòng combo chứa nó. */
const chenhCombo = (pChenh, pSl) => ham('combo_chenh?', [pChenh, pSl], (g) => {
  const sl = new Map(phanTu(g, { s: pSl }).map((x) => [x._i[0], x.s]));
  return g.la(pChenh).reduce((s, l) => s + Number(l.v) * sl.get(l.chiSo[0]), 0);
});

/** Dòng tiền / thanh toán của tờ hoá đơn — CÙNG khoá ở cây quầy (client/src/utils/hoaDon.js) và bill App phẳng (server/utils/dongHoaDon.js); số đọc lại
 *  bằng tuTo (một chỗ cho cả hai cây). duong(khoa, cot) → đường. Dòng vắng (tờ bỏ dòng 0đ) → 0 nên đại lượng có "?" (bắt buộc khi trọng tài ≠ 0). */
function luatTien(duong, tien, tenCot) {
  const nhom = { tam_tinh: ['gia_goc'], giam_dot: ['uu_dai_dot'], giam_hang: ['giam_hang'], giam_gv: ['giam_flash'], giam_ma: ['giam_ma'], giam_voucher: ['voucher'],
    phi_goc: ['phi_giao'], giam_aha: ['ma_ahamove'], giam_ship: ['giam_ship'], tong: ['tong'], lam_tron: ['lam_tron'], thanh_toan: ['phai_tra', 'tong'],
    tien_mat_thu: ['tm'], chuyen_khoan: ['ck'], tru_vi: ['tu_tk'], tru_vi_me: ['tu_tk_me'], tien_le_vi: ['tien_le_vi'], tra_lai: ['dua_tra'], tien_thua: ['tien_thua'] };
  const r = { [duong('tien_thua', tien)]: CHU };   // dòng tiền thừa: số nằm ở cột chữ, cột tiền rỗng
  for (const [dl, khoa] of Object.entries(nhom)) {
    const ds = khoa.map((k) => duong(k, k === 'tien_thua' ? tenCot : tien));
    const cot = (i) => (khoa[i] === 'tien_thua' ? 'ten' : 'tien');
    r[`#to ${dl}`] = ham(['tam_tinh', 'tong', 'thanh_toan'].includes(dl) ? dl : `${dl}?`, ds,
      (g) => tuTo(ds.flatMap((p, i) => g(p).map((v) => ({ khoa: khoa[i], [cot(i)]: v }))))[dl]);
  }
  return r;
}

/** Món App (báo giá dong[], chi tiết don.mon[]): topping lồng trong ly — tiền topping = đơn giá × phần × số ly của ly chứa nó. */
function luatMonApp(p, dlTien, dlLy) {
  const k = (c) => `${p}[].${c}`, t = (c) => `${p}[].topping[].${c}`;
  return {
    [`#${p} ${dlTien}`]: ham(dlTien, [k('thanh_tien'), t('thanh_tien')], (g) => cong(g(k('thanh_tien'))) + cong(g(t('thanh_tien')))),
    [`#${p} ${dlLy}`]: ham(dlLy, [k('don_gia'), k('so_luong'), t('don_gia'), t('so_phan')], (g) => {
      const ly = phanTu(g, { d: k('don_gia'), sl: k('so_luong') });
      const slLy = new Map(ly.map((x) => [x._i[0], x.sl]));   // topping nhân số ly của ly chứa nó
      return cong(ly.map((x) => x.d * x.sl)) + cong(phanTu(g, { d: t('don_gia'), ph: t('so_phan') }).map((x) => x.d * x.ph * slLy.get(x._i[0])));
    }),
    [k('co')]: MA, [k('ma')]: MA, [k('ten')]: CHU, [k('ghi_chu')]: CHU, [k('loai')]: CHU, [t('ma')]: MA, [t('ten')]: CHU,
    // COMBO-1c: dòng combo — tiền dòng ĐÃ gồm topping bên trong; chênh và topping so riêng
    [`#${p} chenh`]: chenhCombo(k('thanh_phan[].chenh'), k('so_luong')), [`#${p} tp combo`]: tong('combo_topping?', k('thanh_phan[].topping[].thanh_tien')),
    [k('tich_diem')]: CO, ...theo(k('thanh_phan[].'), [['ma', MA], ['ten', CHU], ['co', MA], ['co_ten', CHU], ['topping[].ma', MA], ['topping[].ten', CHU], ['topping[].so_phan', DEM], ['topping[].don_gia', SUY]]),
  };
}

// ── các bảng ────────────────────────────────────────────────────────────────
const TRA_LOI = { status: VAO, success: CO };   // status = mã HTTP do hàm gọi gắn vào câu trả lời

const GIO_QUAY = {
  phan_biet: { vouchers: 'ship' },
  truong: { ...TRA_LOI, subtotal: 'tam_tinh', total: 'tong', flash_discount: 'giam_gv', tier_discount: 'giam_hang', giam_dot: 'giam_dot', discount_amount: 'giam_ma',
    giam_voucher: 'giam_voucher', giam_ship: 'giam_ship', giam_aha: 'giam_aha', shipping_fee: 'phi_khach', diem_du_kien: 'diem_du_kien?co_kh',
    '#dot': tong('giam_dot_dong?', 'dot[].so_tien'), 'dot[].ten': CHU,
    '#vc': tong('giam_voucher_dong?', 'vouchers[ship=false].so_tien'), '#vc ship': tong('giam_ship_dong?', 'vouchers[ship=true].so_tien'), 'vouchers[*].ma': MA,
    ...luatMon('items', false),   // tính thử không có thành tiền dòng
    ...theo('chuong_trinh.', [['id', MA], ['ten', CHU], ['ten_nguoi', CHU], ['giay_to', CHU], ['giam_ct', 'giam_ct?'], ['tien_mien', 'ct_mien?'], ['tien_giam', 'ct_giam?']]),   // CT-1c
    ...luatKhoiCombo('combo'),
    cach: CHU, cau_ghi: CHU, che_do_aha: CHU, customer_tier: CHU, discount_code: MA, ma_aha_id: MA, ma_loi: CHU, ma_loi_code: MA,
    ...theo('voucher_loi[].', [['code', MA], ['error', CHU], ['ly_do', CHU], ['ma', MA]]),
    ...theo('vouchers_xet[].', [['code', MA], ['dung_duoc', CO], ['ly_do', CHU], ['ma', MA]]) },
};

/** KHOP-TIEN-2b: số tiền NẰM TRONG chuỗi QR (chuẩn EMVCo / VietQR: từng mục <2 số thẻ><2 số độ dài><nội dung>, thẻ 54 = số tiền). null / rỗng → 0; chuỗi hỏng → NaN. */
function tienTrongQr(chuoi) {
  if (chuoi == null || chuoi === '') return 0;
  for (let i = 0, s = String(chuoi); i + 4 <= s.length;) {
    const dai = Number(s.slice(i + 2, i + 4));
    if (!Number.isInteger(dai)) return NaN;
    if (s.slice(i, i + 2) === '54') return Number(s.slice(i + 4, i + 4 + dai));
    i += 4 + dai;
  }
  return NaN;   // QR không ghi số tiền = khách phải tự gõ — quán không dùng QR kiểu đó
}
const qrTien = (p) => ham('qr_tien?', [p], (g) => tienTrongQr(mot(g(p))));
const PHIEN = { truong: { ...TRA_LOI, '#qr': qrTien('phien.qr'), ...theo('phien.', [['tong', 'tong'], ['con_lai', 'con_lai'], ['lam_tron', 'lam_tron'], ['giu_vi', 'tru_vi'], ['giu_vi_me', 'tru_vi_me'],
  ['cach', CHU], ['checkout_url', MA], ['het_han', GIO], ['het_hang', CHU], ['id', MA], ['noi_dung', MA], ['order', MA], ['trang_thai', CHU]]) } };

/** Trả lời chốt / tạo đơn thẳng (orders.js khối trả về): discount = tổng giảm, discount_amount = giảm MÃ (+ ô mã) — khác nghĩa cột cùng tên của đơn đã ghi. */
const CHOT = {
  phan_biet: { 'order.vouchers': 'ship' },
  truong: { ...TRA_LOI, ...theo('order.', [['total', 'tong'], ['subtotal', 'tam_tinh'], ['flash_discount', 'giam_gv'], ['tier_discount', 'giam_hang'],
    ['giam_dot', 'giam_dot'], ['discount', 'giam_tong'], ['discount_amount', 'giam_ma'], ['discount_value', 'ma_gia_tri'], ['giam_aha', 'giam_aha'],
    ['giam_ship', 'giam_ship'], ['shipping_fee', 'phi_khach'], ['debt_amount', 'no'], ['lam_tron', 'lam_tron?'], ['balance_after', 'vi_sau_tk'],
    ['so_du_vi_sau', 'vi_sau_le?tien_le_vi'], ['dot[].ten', CHU], ['vouchers[*].ma', MA], ['code', MA], ['id', MA], ['created_at', GIO], ['created_by', CHU],
    ['customer_tier', CHU], ['discount_code', MA], ['discount_type', MA], ['payment_status', CHU], ['tien_le_trang_thai', CHU], ['signup_code', MA],
    ['signup_nhan', CHU], ['ma_bill_het_han', GIO], ['tien_thoi', SUY], ['tien_thoi_trang_thai', CHU], ['nap', cho('2c', 'nạp tiền trong đơn')], ['so_gift_card', DEM]]),
    '#dot': tong('giam_dot_dong?', 'order.dot[].so_tien'),
    '#vc': tong('giam_voucher_dong?', 'order.vouchers[ship=false].so_tien'), '#vc ship': tong('giam_ship_dong?', 'order.vouchers[ship=true].so_tien'),
    // "Nhập mã trong App trước … · Tiền thừa +250đ": tiền thừa chờ mã bill nằm trong câu (orders.js khối mã nhận điểm)
    '#thua': ham('tien_thua?', ['order.signup_loi'], (g) => { const m = /Tiền thừa \+([\d.]+)đ/.exec(mot(g('order.signup_loi')) || ''); return m ? soTien(m[1]) : 0; }),
    ...luatMon('order.items') },
};

/** Cột của một dòng pos_orders — đơn đã ghi (GET /orders/:id) và dòng đơn trong báo cáo ngày (reports.js SELECT o.*) cùng nghĩa. */
const COT_DON = {
  subtotal: 'tam_tinh', total: 'tong', discount: 'giam_tong_cu', discount_amount: 'giam_tong', flash_discount: 'giam_gv', tier_discount: 'giam_hang', giam_dot: 'giam_dot',
  giam_ship: 'giam_ship', shipping_fee: 'phi_khach', balance_amount: 'tru_vi', parent_balance_amount: 'tru_vi_me', qua_amount: 'qua_dung', lam_tron: 'lam_tron?',
  transfer_amount: 'chuyen_khoan', debt_amount: 'no', discount_value: 'ma_gia_tri',
  '#tm': ham('tien_mat_thu', ['cash_amount', 'lam_tron'], (g) => Number(mot(g('cash_amount'))) + Number(mot(g('lam_tron')) || 0)),
  change_amount: 'tra_lai?', cash_received: VAO,   // khách đưa = tờ tiền bộ kiểm tự đưa (dat.js khach_dua)
  tien_hang_diem: Q3, giam_mon_thuong: CO, san_tra: cho('2c', 'đơn sàn'), giam_ct: 'giam_ct?', refund_amount: cho('2c', 'hoàn tiền'), ho_id: MA,
  id: MA, code: MA, app_id: MA, ma_app: MA, ma_gd: MA, discount_code: MA, discount_code_id: MA, discount_type: MA, promotion_id: MA, invoice_number: MA,
  customer_package_id: MA, customer_phone: MA, parent_phone: MA, huy_ly_do_ma: MA, customer_name: CHU, customer_tier: CHU, payment_method: CHU, payment_status: CHU,
  tien_thoi: SUY, tien_thoi_trang_thai: CHU, tien_thoi_het_han: GIO,   // TIEN-THUA-2 C1 (chat ghép): tiền trả lại khách để lại — máy chủ suy, CHƯA KIỂM
  tien_le_trang_thai: CHU, discount_reason: CHU, notes: CHU, nguon: CHU, tien_trinh_quay: CHU, created_by: CHU, cancelled_by: CHU, cancelled_reason: CHU, nguoi_lam: CHU,
  nguoi_xong: CHU, refund_approved_by: CHU, refund_rejected_by: CHU, refund_rejected_reason: CHU, refund_requested_by: CHU,
  created_at: GIO, due_date: GIO, cancelled_at: GIO, luc_lam: GIO, luc_xong: GIO, refund_approved_at: GIO, refund_rejected_at: GIO, refund_requested_at: GIO,
};
const GIAO_DON = theo('giao.', [['buoc', CHU], ['cach_huy.cach', CHU], ['cach_huy.chon_do', CO], ['cach_huy.duoc', CO], ['dia_chi', CHU], ['dong', CO], ['giao_ve', CHU], ['loi', CHU],
    ['moc.co_xe_luc', GIO], ['moc.goi_luc', GIO], ['moc.huy_luc', GIO], ['moc.lay_hang_luc', GIO], ['moc.nhan_luc', GIO], ['moc.xong_luc', GIO], ['sdt_nhan', MA],
    ['tai_xe', CHU], ['ten_nhan', CHU]]);
const DON_GHI = { truong: { ...COT_DON, status: VAO,   // gia_lap ctx.goi ghi status HTTP ĐÈ lên cột status của đơn (cột thật đọc ở dòng đơn báo cáo)
  ...luatMon('items'), ...luatKhoiCombo('combo'),
  ...GIAO_DON } };
const DONG_BC = { truong: { ...COT_DON, status: CHU, item_count: DEM } };
/** KHOP-TIEN-2b — dòng của GET /orders (màn Đơn): cột đơn + chữ tóm tắt món. */
const DONG_MAN = { truong: { ...DONG_BC.truong, la_don_nap: CO, mon_tom: CHU, giao: CHU, ...GIAO_DON } };

/** Hoá đơn máy chủ (routes/hoaDon.js dungHoaDon). tien.giam_ma GỒM voucher món; phi_giao = phần khách trả. */
const HD = (t) => `hoa_don.thanh_toan[loai=${t}].so_tien`, HM = (c) => `hoa_don.mon[].${c}`;
const HOA_DON = {
  phan_biet: { 'hoa_don.thanh_toan': 'loai' },
  truong: { ...TRA_LOI,
    ...theo('hoa_don.tien.', [['tong', 'tong'], ['gia_goc', 'tam_tinh'], ['giam_flash', 'giam_gv'], ['giam_hang', 'giam_hang'], ['giam_ma', 'giam_ma_voucher'],
      ['giam_ship', 'giam_ship?'], ['phi_giao', 'phi_khach'], ['ma_giam', MA], ['dot[].ten', CHU], ['vouchers[].ma', MA]]),
    '#dot': tong('giam_dot_dong?', 'hoa_don.tien.dot[].so_tien'), '#vc': tong('giam_voucher_dong?', 'hoa_don.tien.vouchers[].so_tien'),
    '#tm': ham('tien_mat_thu?', [HD('tien_mat'), 'hoa_don.lam_tron.so_tien'], (g) => cong(g(HD('tien_mat'))) + cong(g('hoa_don.lam_tron.so_tien'))),
    '#ck': tong('chuyen_khoan?', HD('chuyen_khoan')), '#tk': tong('tru_vi?', HD('tai_khoan')), '#tk me': tong('tru_vi_me?', HD('tai_khoan_me')),
    '#no': tong('no?', HD('ghi_no')), [HD('san')]: cho('2c', 'đơn sàn'),
    'hoa_don.tra_lai': 'tra_lai?', 'hoa_don.khach_dua': VAO,
    ...theo('hoa_don.lam_tron.', [['so_tien', 'lam_tron?'], ['thanh_toan', 'thanh_toan?lam_tron'], ['so_du_vi_sau', 'vi_sau_le?tien_le_vi'], ['han_gio', GIO],
      ['trang_thai', CHU]]),
    ...theo('hoa_don.diem.', [['cong', 'diem?co_kh'], ['truoc', 'diem_truoc?co_kh'], ['hien_co', 'diem_co?co_kh'], ['doi_qua', 'diem_doi_qua?']]),
    ...theo('hoa_don.ma_nhan_diem.', [['diem', 'diem_ma?'], ['tien_thua', 'tien_thua?'], ['han_gio', GIO], ['han_gio_uu_dai', GIO], ['het_han_luc', GIO], ['ma', MA],
      ['uu_dai', CO]]),
    ...theo('hoa_don.giao.', [['giam_aha', 'giam_aha?'], ['dia_chi', CHU], ['ghi_chu', CHU], ['giao_ve', CHU], ['nguoi_nhan', CHU], ['sdt', MA]]),
    // CT-1c: dòng đơn chương trình in thanh_tien_ct (thanh_tien giữ giá thường — bill App đọc)
    '#mon': ham('tien_mon', [HM('thanh_tien'), HM('thanh_tien_ct')], (g) => cong(phanTu(g, { t: HM('thanh_tien'), c: HM('thanh_tien_ct') }).map((x) => x.c ?? x.t))),
    '#mon ct': ham('giam_ct_dong?', [HM('gia_goc'), HM('gia_ct'), HM('so_luong')], (g) => cong(phanTu(g, { gg: HM('gia_goc'), c: HM('gia_ct'), sl: HM('so_luong') }).map((x) => (x.c == null ? 0 : (x.gg - x.c) * x.sl)))),
    'hoa_don.tien.giam_ct': 'giam_ct?', ...theo('hoa_don.chuong_trinh.', [['tien_mien', 'ct_mien?'], ['tien_giam', 'ct_giam?'], ['giam', Q3], ['ten', CHU], ['ten_nguoi', CHU], ['giay_to', CHU], ['nv', CHU],
      ['da_xem', CO], ['so_mien', DEM], ['pt', VAO], ['tich_diem', CO]]), [HM('ct_phan')]: CHU,
    '#mon goc': tong('tam_tinh_dong', HM('thanh_tien_goc')),
    '#mon ly': ham('tam_tinh_ly', [HM('gia_goc'), HM('so_luong')], (g) => cong(phanTu(g, { gg: HM('gia_goc'), sl: HM('so_luong') }).map((x) => x.gg * x.sl))),
    '#mon hang': ham('tien_mon_ly', [HM('gia_hang'), HM('gia_ct'), HM('gia_goc'), HM('so_luong')],
      (g) => cong(phanTu(g, { gh: HM('gia_hang'), c: HM('gia_ct'), gg: HM('gia_goc'), sl: HM('so_luong') }).map((x) => (x.gh ?? x.c ?? x.gg) * x.sl))),
    ...theo('hoa_don.mon[].', [['ghi_chu', CHU], ['he_so_diem', SUY], ['so_phan', DEM], ['ten', CHU], ['topping_cua', MA]]),
    [HM('combo_so')]: MA, ...luatKhoiCombo('hoa_don.combo'),   // COMBO-1c
    ...theo('hoa_don.don.', [['code', MA], ['id', MA], ['so_bill', MA], ['ma_gd', MA], ['gio', GIO], ['nhan_vien', CHU], ['thanh_toan_trang_thai', CHU], ['trang_thai', CHU]]),
    ...theo('hoa_don.khach.', [['hang', CHU], ['la_khach_le', CO], ['phan_tram', SUY], ['sdt_che', MA], ['ten', CHU]]),
    ...theo('hoa_don.tem.', [['goi', CHU], ['nhan', CHU], ['san', CHU], ['duoi_sdt', MA]]),   // TEM-LY-2: chữ trên tem ly, không phải tiền
    ...theo('hoa_don.quan.', [['dia_chi', CHU], ['sdt', MA], ['ten', CHU], ['dong_ho', CHU]]), 'hoa_don.so_lan_in': cho('2b', 'in lại'), 'hoa_don.kenh': CHU },
};

/** Cây món của tờ in (dungHoaDon client): tien = tiền dòng sau giảm, tien_goc = giá gạch (rỗng khi không giảm), chu_giam "Giá gốc A → B".
 *  COMBO-1c (tờ gom): dòng tên combo mang tiền CẢ dòng (gia_goc / gia_hang cũng là cả dòng — không nhân số lượng); món bên trong (`con`, không phải topping) KHÔNG
 *  được có chữ tiền — có là đếm hai lần → NaN = HỎNG. */
const M = (k) => `mon[].${k}`;
const COT_CAY = { con: M('con'), tp: M('topping'), cb: M('combo') };
const dongCay = (g, cot) => phanTu(g, { ...cot, ...COT_CAY }).map((x) => (x.con && !x.tp ? { trong: [x.t, x.tg, x.c].every((v) => !v) } : { ...x, sl: x.cb ? 1 : x.sl }));
const congCay = (g, cot, tien) => { const ds = dongCay(g, cot); return ds.some((x) => x.trong === false) ? NaN : cong(ds.filter((x) => x.trong === undefined).map(tien)); };
const cotCay = (...ks) => [...ks.map(M), ...Object.values(COT_CAY)];
const CAY_TO = {
  goc: 'mon',
  truong: {
    '#tien': ham('tien_mon', cotCay('tien'), (g) => congCay(g, { t: M('tien') }, (x) => soTien(x.t))),
    '#goc': ham('tam_tinh_dong', cotCay('tien_goc', 'tien'), (g) => congCay(g, { tg: M('tien_goc'), t: M('tien') }, (x) => soTien(x.tg || x.t))),
    '#ly': ham('tam_tinh_ly', cotCay('gia_goc', 'sl'), (g) => congCay(g, { gg: M('gia_goc'), sl: M('sl') }, (x) => x.gg * x.sl)),
    '#hang': ham('tien_mon_ly', cotCay('gia_hang', 'gia_goc', 'sl'), (g) => congCay(g, { gh: M('gia_hang'), gg: M('gia_goc'), sl: M('sl') }, (x) => (x.gh ?? x.gg) * x.sl)),
    '#chu': ham('tien_mon_chu', cotCay('chu_giam', 'tien'),
      (g) => congCay(g, { c: M('chu_giam'), t: M('tien') }, (x) => { const m = /→\s*([\d.]+)/.exec(x.c || ''); return m ? soTien(m[1]) : soTien(x.t); })),
    [M('tieu_de')]: CHU,   // CT-1c: tiêu đề phần (chữ khoá ở thu_CT1c.js E)
    [M('ghi_chu')]: CHU, [M('nhan_he_so')]: CHU, [M('ten')]: CHU, [M('khong_diem')]: CO },
};

const TT_TO = ['tm', 'ck', 'tu_tk', 'tu_tk_me', 'tien_le_vi', 'dua_tra', 'tien_thua'];
const TO = {
  phan_biet: { tien: 'khoa', thanh_toan: 'khoa', diem: 'khoa', chan: 'khoa' },
  truong: { mon: sang('cây tờ in'), ...luatTien((k, cot) => `${TT_TO.includes(k) ? 'thanh_toan' : 'tien'}[khoa=${k}].${cot}`, 'tien', 'ten'),
    // CT-1c: dòng tiền chương trình — hai phần (miễn / giảm) hoặc một dòng cả đơn
    '#ct mien': ham('ct_mien?', ['tien[khoa=ct_dong_mien].tien'], (g) => Math.abs(cong(g('tien[khoa=ct_dong_mien].tien').map(soTien)))), '#ct giam': ham('ct_giam?', ['tien[khoa=ct_dong_giam].tien', 'tien[khoa=ct_tieu_de_ca_don].tien'], (g) => Math.abs(cong([...g('tien[khoa=ct_dong_giam].tien'), ...g('tien[khoa=ct_tieu_de_ca_don].tien')].map(soTien)))),
    'tien[khoa=giam_quan].tien': cho('2c', 'giảm quán kênh sàn'), 'tien[*].ten': CHU, 'tien[*].dam': CO,
    'thanh_toan[khoa=so_du_vi].tien': 'vi_sau_le?tien_le_vi', 'thanh_toan[khoa=ghi_no].tien': 'no?', 'thanh_toan[khoa=san].tien': cho('2c', 'đơn sàn'),
    'thanh_toan[khoa=ma_gd].tien': MA, 'thanh_toan[khoa=tieu_de_tt].tien': CHU, 'thanh_toan[*].ten': CHU, 'thanh_toan[*].dam': CO,
    'diem[khoa=ct_khong_diem].tien': CHU,   // CT-1c: dòng chữ "KHÔNG TÍCH ĐIỂM", cột tiền rỗng
    '#diem': ham('diem?in_diem', ['diem[khoa=diem_cong].tien'], (g) => diemTo({ diem: [...(g.co('diem[khoa=tieu_de_diem]') ? [{ khoa: 'tieu_de_diem' }] : []),
      ...g('diem[khoa=diem_cong].tien').map((tien) => ({ khoa: 'diem_cong', tien }))] }, true), true),
    'diem[khoa=diem_truoc].tien': 'diem_truoc?in_diem', 'diem[khoa=diem_co].tien': 'diem_co?in_diem', 'diem[khoa=diem_doi].tien': 'diem_doi_qua?',
    'diem[khoa=tieu_de_diem].tien': CHU, 'diem[*].ten': CHU, 'diem[*].dam': CO,
    '#ma diem': ham('diem_ma?', ['ma_diem.chu'], (g) => diemTo({ ma_diem: { chu: mot(g('ma_diem.chu')) } }, false)),
    'ma_diem.han': GIO, 'ma_diem.ma': MA, 'chan[*].chu': CHU, canh_bao: CHU, in_lai: cho('2b', 'in lại'), lien: CHU, nhan: CHU, kenh: CHU,
    ...theo('dau.', [['ct_o', CHU], ['ct_da_xem', CHU], ['chu_qr', CHU], ['chu_so_bill', CHU], ['dia_chi', CHU], ['giao', CHU], ['giao_gc', CHU], ['giao_ve', CHU], ['gio', GIO], ['khach', CHU],
      ['nhan_khach', CHU], ['nhan_nv', CHU], ['nhan_vien', CHU], ['qr', MA], ['so_bill', MA], ['ten_quan', CHU], ['dong_ho', CHU]]) },
};

const MAN = { che_do: CHU, gio_vn: GIO, success: CO };
/** Màn khách (server/utils/manKhach.js): dòng giảm = đợt + Giờ vàng + hạng + mã + MỌI voucher (cả voucher phí giao), không có mã Ahamove; món = giá gốc. */
const MAN_THU = { truong: { ...MAN, ...theo('thu.', [['tong', 'tong'], ['con_lai', 'con_lai'], ['tru_tai_khoan', 'tru_vi_ca'], ['tam_tinh', 'tam_tinh'], ['phi_giao', 'phi_goc'],
  ['giam[].ten', CHU], ['mon[].so_luong', DEM], ['mon[].ten', CHU], ['mon[].con', CO], ['con_giay', GIO], ['noi_dung', MA], ['phien_id', MA], ['ten_khach', CHU]]), '#qr': qrTien('thu.qr'),
  '#giam': tong('giam_man?', 'thu.giam[].tien'), '#mon': tong('tam_tinh_dong', 'thu.mon[].thanh_tien') } };
const C = (k) => `cam_on.${k}`, laTm = (n) => laTraTm(n.cach_man);
const MAN_CAM_ON = { truong: { ...MAN, [C('tru_tai_khoan')]: 'tru_vi_ca', [C('tien_thua')]: 'tien_thua?', [C('het_han_chu')]: GIO,
  // MANKHACH-3 (ghép main 24.12): mã nhận điểm khách lẻ + điểm ĐÃ cộng của khách thành viên — điểm do máy chủ suy, chưa so (CHƯA KIỂM)
  [C('tien_thoi_vao_tk')]: SUY, [C('tien_thua_tra_lai')]: CO, [C('nhan_diem.ma')]: MA, [C('nhan_diem.het_han_chu')]: GIO, [C('nhan_diem.url')]: MA, [C('diem_da_cong')]: SUY,
  // số tiền màn cảm ơn BẮT BUỘC theo cách trả bộ kiểm tự chọn (như KHOP-TIEN-1 cachCamOn) — kể cả khi bằng 0 (trả đủ bằng tài khoản)
  '#tm': ham('tien_mat_thu?tra_tm', [C('so_tien')], (g, n) => (laTm(n) ? mot(g(C('so_tien'))) : undefined)),
  '#ck': ham('chuyen_khoan?tra_ck', [C('so_tien')], (g, n) => (laTm(n) ? undefined : mot(g(C('so_tien'))))),
  [C('tra_lai')]: 'tra_lai?', [C('khach_dua')]: VAO } };

const BC = {
  khoa_mang: { top_products: ['product_code', 'co_ma'] },
  truong: { ...TRA_LOI, ...theo('order_stats.', [['total_revenue', 'tong'], ['cash_revenue', 'tien_mat_thu'], ['transfer_revenue', 'chuyen_khoan'],
    ['balance_revenue', 'tru_vi_ca'], ['total_discount', 'giam_tong'], ['total_shipping', 'phi_khach'], ['completed_orders', 'so_don_xong'], ['total_orders', 'so_don_tat'],
    ['cancelled_orders', 'so_don_huy'], ['orders_with_discount_code', 'co_ma'], ['san_revenue', cho('2c', 'đơn sàn')],
    ['debt_revenue', 'no'], ['lam_tron_revenue', 'lam_tron?'], ['tien_thoi_revenue', SUY]]),   // SUA-TIEN-1 P2 (chat ghép main 24.12): ô Còn nợ + Làm tròn của báo cáo ngày
    // TIEN-THUA-2 (BC: A+B 25.12): tiền trả lại khách để lại trong ô Tiền mặt — máy chủ suy, CHƯA KIỂM (đơn bộ khớp không bấm nút → 0)
    thuc_thu: 'thuc_thu', doanh_thu_thuan: 'doanh_thu_thuan', 'hoan_tra.tong': 'hoan_tra',
    ...theo('hoan_tra.dong[].', [['so_tien', cho('2c', 'hoàn tiền')], ['cach', CHU], ['luc', GIO], ['ma_don', MA], ['ngay_ban', GIO], ['nguoi', CHU], ['nguoi_ban', CHU]]),
    '#sp': tong('tam_tinh_bc?', 'top_products[].total_revenue'),   // hiệu theo món: Σ thành tiền dòng (giá gốc) của đơn
    ...theo('top_products[].', [['total_quantity', DEM], ['product_code', MA], ['product_name', CHU], ['co_ma', MA], ['unit', CHU],
    ]), '#combo': tong('combo_mon?', 'top_products[].so_ly_combo'),   // COMBO-1b: số ly bán trong combo (COMBO-1c: so với trọng tài)
    'package_stats.pkg_deliveries': cho('2c', 'gói'), 'package_stats.pkg_sold': cho('2c', 'gói'),
    ...theo('balance_stats.', [['topup_count', cho('2c', 'nạp ví')], ['total_refund', cho('2c', 'nạp ví')], ['total_topup', cho('2c', 'nạp ví')]]),
    date: GIO, orders: sang('dòng đơn báo cáo') },
};

// ví chưa có dòng (khách chưa nạp): wallets.js trả dạng ngắn không có qua / thuong / id → hai đại lượng đó chỉ bắt buộc khi trọng tài mong ≠ 0
const SO_VI = { truong: { ...TRA_LOI, balance: 'vi_doi', kha_dung: 'kha_dung_doi', qua: 'qua_doi?', thuong: 'thuong_doi?', dang_giu: 'giu_doi', total_spent: 'chi_vi_doi',
  total_topup: 'nap_doi', qua_het_han: GIO, id: MA, phone: MA, created_at: GIO, updated_at: GIO } };
const SO_DIEM = { phan_biet: { history: 'don:order_id' }, truong: { ...TRA_LOI, points: 'diem', phone: MA,
  ...theo('history[don].', [['points', 'diem_dong?'], ['created_at', GIO], ['expires_at', GIO], ['id', MA], ['reason', CHU], ['type', CHU]]) } };

const G = (l) => `giam[loai=${l}].so_tien`;
const BAO_GIA = {
  phan_biet: { giam: 'loai' },
  truong: { ...TRA_LOI, tam_tinh: 'tam_tinh', tong: 'tong', diem_du_kien: 'diem_du_kien', phi_giao: 'phi_goc?', qua_chao_mung_dung_duoc: 'qua_dung_duoc',
    ...Object.fromEntries([['gio_vang', 'giam_gv'], ['dot', 'giam_dot'], ['hang', 'giam_hang'], ['ma_giam', 'giam_ma'], ['voucher', 'giam_voucher'],
      ['voucher_ship', 'giam_ship'], ['ma_ahamove', 'giam_aha']].map(([l, dl]) => [`#${l}`, ham(`${dl}?`, [G(l)], (g) => cong(g(G(l)).map(Math.abs)))])),
    'giam[*].ma': MA, 'giam[*].ten': CHU, ...luatMonApp('dong', 'tam_tinh_dong', 'tam_tinh_ly'), 'ma_giam_loi.code': MA, 'ma_giam_loi.error': CHU,
    ...theo('voucher_loi[].', [['code', MA], ['error', CHU], ['ma', MA]]), ...theo('vouchers_xet[].', [['dung_duoc', CO], ['ly_do', CHU], ['ma', MA], ['code', MA]]) },
};
const DAT_APP = { truong: { ...TRA_LOI, tong: 'tong', con_lai: 'con_lai', giu_vi: 'tru_vi?', tra_qua_chao_mung: 'qua_dat?', ma_don: MA, '#qr': qrTien('qr.chuoi'), 'qr.het_han': GIO,
  so_hd: MA, tien_trinh: CHU, trung: CO } };

/** Một đơn trong Lịch sử đơn App (donApp.js tomDon): giam = hạng + Giờ vàng + đợt + mã / voucher món (không phí giao); tra[] = dòng đã trả. */
function luatDonApp(p) {
  const T = (c) => `${p}.tra[cach=${c}].so_tien`;
  return { ...theo(`${p}.`, [['tong', 'tong'], ['con_lai', 'con_lai'], ['giu_vi', 'tru_vi?'], ['da_tra', 'da_tra'], ['giam', 'giam_tong'], ['giao.phi', 'phi_khach?'],
    ['tien_ve_da_cong_vi', 'tien_ve_vi_app'], ['cach_nhan', CHU], ['cach_tra', CHU], ['giao.cap_nhat_luc', GIO], ['giao.dia_chi', CHU], ['giao.tai_xe', CHU],
    ['giao.trang_thai', CHU], ['giao.nguoi_nhan', CHU], ['giao.sdt_nhan_che', CHU], ['hoan_ngoai[].so_tien', cho('2c', 'hoàn tiền')], ['hoan_ngoai[].cach', CHU], ['hoan_ngoai[].luc', GIO],   // KH-THEM-TT-1 (v67): người nhận (SĐT che)
    ['hoan_vao_tai_khoan', cho('2c', 'hoàn tiền')], ['hoan_vao_tai_khoan_mot_phan', cho('2c', 'hoàn tiền')], ['den_bu', cho('2c', 'hoàn tiền')], ['kenh', CHU], ['ly_do_huy', CHU], ['mon_dau', CHU], ['ngay', GIO], ['qr.chuoi', MA], ['qr.het_han', GIO],
    ['so_hd', MA], ['so_mon', DEM], ['thanh_toan', CHU], ['thong_bao_tien_ve', CHU], ['tien_trinh', CHU], ['tien_ve_cho_doi_soat', CO], ['trang_thai', CHU]]),
  [`#${p} ck`]: tong('chuyen_khoan?', T('chuyen_khoan')), [`#${p} tk`]: tong('tru_vi_tra?', T('tai_khoan')),
  [`#${p} tk me`]: tong('tru_vi_me?', T('tai_khoan_me')), [`#${p} tm`]: tong('tien_mat_thu?', T('tien_mat')) };
}
const DS_APP = { phan_biet: { data: 'don:ma', 'data[don].tra': 'cach' }, truong: { ...TRA_LOI, con_nua: CO, trang: DEM, ...luatDonApp('data[don]') } };
const CT_APP = { phan_biet: { 'don.tra': 'cach' }, truong: { ...TRA_LOI, ...luatDonApp('don'), 'don.ma': MA, 'don.tra_qua_chao_mung': 'qua_dung',
  'don.da_tra_sau_hoan': SUY,   // KH-THEM-TT-1 (v67): da_tra − khoản hoàn có duyệt (daTraSauHoan) − tiền đền (KH-THEM-TT-2, v75) — giá trị khoá ở thu_KHTHEMTT1.js mục [4], thu_KHTHEMTT2.js
  'don.mon': sang('món trong App'), 'don.hoa_don': sang('bill trong App') } };
const MON_APP = { goc: 'don.mon', truong: luatMonApp('don.mon', 'tien_mon', 'tien_mon_ly') };

const B = (k, cot = 'phai') => `don.hoa_don[loai=${k}].${cot}`;
const congBill = (ds, n) => (ds.filter((x) => x.t === '').length !== (n.dong_con || 0) ? NaN : cong(ds.filter((x) => x.t !== '').map((x) => soTien(x.gach || x.t))));
const BILL_APP = {
  goc: 'don.hoa_don', phan_biet: { 'don.hoa_don': 'loai' },
  truong: { ...luatTien(B, 'phai', 'trai'),
    // COMBO-1c: món bên trong combo (và dòng "không tích điểm") là dòng không ghi tiền — ĐÚNG bằng số dòng trọng tài đếm (ngu.dong_con), thừa / thiếu → NaN = HỎNG
    '#mon': ham('tien_mon', [B('mon')], (g, n) => congBill(g(B('mon')).map((t) => ({ t })), n)),
    '#mon gach': ham('tam_tinh_dong', [B('mon', 'gach'), B('mon')], (g, n) => congBill(phanTu(g, { gach: B('mon', 'gach'), t: B('mon') }), n)),
    [B('so_du_vi')]: 'vi_sau_le?tien_le_vi', [B('ghi_no')]: 'no?', [B('san')]: cho('2c', 'đơn sàn'), [B('giam_quan')]: cho('2c', 'giảm quán kênh sàn'), [B('ma_gd')]: MA,
    // mục điểm (đường dẹt bỏ tiêu đề): có dòng điểm trước / hiện có / cộng → điểm cộng (vắng dòng cộng = 0)
    '#diem': ham('diem', [B('diem_cong')], (g) => (g.co('don.hoa_don[loai=diem_') ? soTien(mot(g(B('diem_cong'))) ?? '0') : undefined), true),
    [B('diem_truoc')]: 'diem_truoc', [B('diem_co')]: 'diem_co', [B('diem_doi')]: 'diem_doi_qua?',
    [B('diem_thu_hoi')]: SUY, [B('mon', 'nhan_uu_dai')]: CHU,   // KH-THEM-TT-1 (v67): điểm thu lại (sổ điểm) + nhãn ưu đãi — giá trị khoá ở thu_KHTHEMTT1.js [5] [6]
    ...Object.fromEntries(['ten_quan', 'dia_chi', 'so_bill', 'nhan', 'gio', 'khach', 'chan', 'canh_bao', 'tieu_de'].map((k) => [B(k), CHU])),
    'don.hoa_don[*].trai': CHU, 'don.hoa_don[*].gach': CHU, 'don.hoa_don[*].dam': CO, 'don.hoa_don[*].ghi_chu': CHU },
};

// thao tác sau bán / đơn tự chạy — bảng nhỏ cho từng câu trả lời
const HUY = { truong: { ...TRA_LOI, message: CHU, 'hoan.tai_khoan': 'tien_ve_vi', 'hoan.tien_mat': 'hoan_tm',
  'hoan.chuyen_khoan': 'hoan_ck?' } };   // khách có tài khoản: orders.js trả { tai_khoan, tien_mat } — không có khoá chuyển khoản
const HOAN = { truong: { ...TRA_LOI, 'hoan.so_tien': 'tien_ve_vi', 'hoan.cach': CHU, 'hoan.het': CO, 'hoan.id': MA, 'yeu_cau.id': MA, 'yeu_cau.trang_thai': CHU } };
const DOI_CACH = { truong: { ...TRA_LOI, 'data.so_tien': 'tong', 'data.order_id': MA, 'data.sang': CHU, 'data.tu': CHU } };
const MA_BILL = { truong: { ...TRA_LOI, tien_thua: 'tien_ve_vi', diem: 'diem_doi', so_du_vi: 'vi_sau_le', tong_diem: 'diem_co', da_nhan_truoc: CO, he_so: 'he_so_ma',
  het_han_luc: GIO, ly_do_diem: CHU, ma_don: MA } };
const THU_NO = { truong: { ...TRA_LOI, message: CHU, ...theo('data.', [['paid_amount', 'tien_mat_thu'], ['remaining_debt', 'no'], ['order_code', MA], ['order_id', MA],
  ['payment_method', CHU], ['payment_status', CHU]]) } };
const TU_CHOI = { truong: { ...TRA_LOI, code: MA, error: CHU, ly_do: CHU, ma: MA } };
/** Gửi lại lệnh chốt mà lần trước đã ghi xong (KET-NOI-1 B2, server/utils/giuCho.js chotPhien lapLai) — câu NGẮN, không có số tiền; đơn nào thì
 *  D30 tự so order.id với đơn của lần chốt được. */
const CHOT_LAP = { truong: { ...TRA_LOI, lap_lai: CO, 'order.id': MA, 'order.code': MA } };

/** KHOP-TIEN-2b — GET /api/kh/toi: số dư khách nhìn thấy; GET /api/kh/vi: Σ dòng sổ ví của MỘT đơn (doc_noi.js đưa vào { so_tien } các dòng mới sau đơn). */
const TOI_APP = { truong: { ...TRA_LOI, 'khach.so_du_vi': 'vi_con', ...theo('khach.', [['sdt', MA], ['ten', CHU], ['ngay_tao', GIO], ['xung_ho', CHU], ['dia_chi', CHU], ['ngay_sinh', GIO], ['email', CHU],
  ['gioi_tinh', CHU], ['qr', MA], ['hang', CHU], ['hang.ten', CHU], ['hang.id', MA], ['hang.het_han', GIO], ['hang.phan_tram', SUY], ['hang.phan_tram_nhom_dac_biet', SUY], ['qua_chao_mung', CHU], ['qua_chao_mung.con', SUY], ['qua_chao_mung.so_tien', SUY], ['qua_chao_mung.het_han', GIO],
  ['co_mat_khau', CO], ['co_pin', CO], ['gioi_thieu.ma', MA], ['gioi_thieu.da_moi', DEM], ['gioi_thieu.da_thuong_thang', DEM], ['gioi_thieu.tran_thang', DEM], ['gioi_thieu.bat', CO],
  ['dong_y_phien_ban', DEM], ['dia_chi_ds', CHU], ['the_vi', CO]]) } };
const VI_APP = { truong: { '#so': ham('vi_app?', ['dong[].so_tien'], (g) => cong(g('dong[].so_tien'))), ...theo('dong[].', [['ngay', GIO], ['loai', CHU], ['ghi_chu', CHU], ['thuong', SUY], ['ma_don', MA], ['qua', SUY], ['het_han', GIO]]) } };

/** Tên nơi → bảng. Hai tên một bảng: câu trả lời cùng dạng mà số mong của thao tác khác (tạo đơn thẳng / chốt; đơn sau đổi cách trả / đơn đã ghi). */
const NOI = {
  'giỏ quầy': GIO_QUAY, 'phiên thu': PHIEN, 'trả lời chốt': CHOT, 'trả lời tạo đơn thẳng': CHOT, 'màn khách đang thu': MAN_THU, 'màn khách cảm ơn': MAN_CAM_ON,
  'đơn đã ghi': DON_GHI, 'đơn sau đổi cách trả': DON_GHI, 'hoá đơn máy chủ': HOA_DON, 'cây tờ in': CAY_TO, 'tờ in quầy': TO, 'báo cáo ngày': BC,
  'dòng đơn báo cáo': DONG_BC, 'sổ ví': SO_VI, 'sổ điểm': SO_DIEM, 'báo giá App': BAO_GIA, 'đặt đơn App': DAT_APP, 'danh sách đơn App': DS_APP,
  'chi tiết đơn App': CT_APP, 'món trong App': MON_APP, 'bill trong App': BILL_APP, 'trả lời huỷ': HUY, 'trả lời hoàn': HOAN, 'trả lời đổi cách trả': DOI_CACH,
  'trả lời nhập mã bill': MA_BILL, 'trả lời thu nợ': THU_NO, 'trả lời bị từ chối': TU_CHOI, 'trả lời chốt lặp lại': CHOT_LAP,
  // KHOP-TIEN-2b: dòng đơn ở màn Đơn, tờ lưu + tờ in lại của quầy, trang tài khoản / sổ ví / sổ điểm của App
  'dòng đơn màn Đơn': DONG_MAN, 'tờ lưu quầy': TO, 'cây tờ lưu': CAY_TO, 'tài khoản App': TOI_APP, 'sổ ví App': VI_APP, 'sổ điểm App': SO_DIEM,
  'đặt đơn App (gửi lại)': DAT_APP,   // lần gửi thứ hai cùng khoá gửi trả lại ĐÚNG đơn (donApp.js traDon) — cùng bảng, cùng số mong
};

module.exports = { NOI, LY_DO, bo, cho, ham, sang, soTien, tuTo, diemTo, tienTrongQr };
