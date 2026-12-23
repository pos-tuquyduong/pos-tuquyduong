/**
 * KHOP-TIEN-2a — DANH SÁCH TRẮNG: mỗi nơi đọc một bảng xếp MỌI lá (số, chuỗi, đúng / sai, null) của câu trả lời máy chủ.
 *   'tong' / 'giam_hang?' / 'diem?co_kh'  → so với trọng tài (cú pháp bắt buộc của so.js canCo) — mỗi đường ĐÚNG MỘT đại lượng, không cộng ngầm
 *   ham(dl, [đường…], fn)                  → phép riêng (Σ dòng, tiền mặt + làm tròn…); fn(g, ngu) chỉ thấy đường đã khai (g trả [] cho đường khác);
 *                                            chạy khi có ít nhất một lá đã khai (luon: chạy cả khi không có)
 *   bo(lý do)                              → bỏ có chủ ý — chỉ lý do có tên trong LY_DO; 'nội bộ (Q3)' = cột không suy được số mong độc lập (CHƯA KIỂM)
 *   cho('2b' | '2c', việc)                 → phần đợt sau mới đọc: có số (≠ 0 / '' / null / false) = HỎNG
 *   sang(nơi)                              → cả nhánh do bảng nơi khác quét (cây món của tờ in, món / bill trong chi tiết đơn App)
 * Lá không có luật = "Trường chưa xếp" → HỎNG (máy chủ thêm trường thì bộ kiểm đỏ ngay). Đường: a.b · mảng a[] · mảng có trường phân biệt a[loai=x]
 * (loại MỚI = đường mới = chưa xếp) · a[don] = phần tử của đơn đang xét (khoá so với ngu.id / ngu.ma, không thành lá). Luật a[*].x áp cho mọi giá trị phân biệt.
 * null ở khối có luật con = khối vắng (đơn không có). Bảng được kiểm lúc nạp (kiemBang): đại lượng / điều kiện lạ, hai đường một đại lượng → NÉM.
 */
const { TEN, DK } = require('./so.js');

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
  if (!LY_DO.includes(ly)) throw new Error(`bo("${ly}"): lý do không có tên (danh_sach_trang.js LY_DO)`);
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
  const d = ['unit_price', 'flash_unit_price', 'tier_unit_price', 'quantity'].map(k);
  return {
    [`#${p} tien_mon`]: ham('tien_mon', d, (g) => cong(phanTu(g, { u: d[0], f: d[1], t: d[2], q: d[3] }).map((x) => Number(x.f || x.t || x.u) * x.q))),
    [`#${p} tam_tinh_ly`]: ham('tam_tinh_ly', [k('unit_price'), k('quantity')], (g) => cong(phanTu(g, { u: k('unit_price'), q: k('quantity') }).map((x) => x.u * x.q))),
    ...(coDong ? { [`#${p} tam_tinh_dong`]: tong('tam_tinh_dong', k('total_price')) } : {}),
    ...theo(`${p}[].`, [['product_id', MA], ['sx_product_id', MA], ['sx_product_type', CHU], ['product_code', MA], ['product_name', CHU], ['unit', CHU], ['co_ma', MA],
      ['co_ten', CHU], ['co_ten_ngan', CHU], ['ten_dot', CHU], ['dot_id', MA], ['cha', MA], ['so_phan', DEM], ['tich_diem', SUY], ['is_special_group', CO],
      ['from_package', CO], ['note', CHU], ['notes', CHU], ['signup_unit_price', Q3], ['dot_unit_price', Q3], ['id', MA], ['order_id', MA], ['dong_cha_id', MA],
      ['gia_kenh', cho('2c', 'giá kênh sàn')], ['sua_gia_boi', CHU], ['sx_finished_product_id', MA]]),
  };
}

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
  };
}

// ── các bảng ────────────────────────────────────────────────────────────────
const TRA_LOI = { status: VAO, success: CO };   // status = mã HTTP do hàm gọi gắn vào câu trả lời

const GIO_QUAY = {
  phan_biet: { vouchers: 'ship' },
  truong: { ...TRA_LOI, subtotal: 'tam_tinh', total: 'tong', flash_discount: 'giam_gv', tier_discount: 'giam_hang', giam_dot: 'giam_dot', discount_amount: 'giam_ma',
    giam_voucher: 'giam_voucher', giam_ship: 'giam_ship', giam_aha: 'giam_aha', shipping_fee: 'phi_khach', diem_du_kien: 'diem?co_kh',
    '#dot': tong('giam_dot_dong?', 'dot[].so_tien'), 'dot[].ten': CHU,
    '#vc': tong('giam_voucher_dong?', 'vouchers[ship=false].so_tien'), '#vc ship': tong('giam_ship_dong?', 'vouchers[ship=true].so_tien'), 'vouchers[*].ma': MA,
    ...luatMon('items', false),   // tính thử không có thành tiền dòng
    cach: CHU, cau_ghi: CHU, che_do_aha: CHU, customer_tier: CHU, discount_code: MA, ma_aha_id: MA, ma_loi: CHU, ma_loi_code: MA,
    ...theo('voucher_loi[].', [['code', MA], ['error', CHU], ['ly_do', CHU], ['ma', MA]]),
    ...theo('vouchers_xet[].', [['code', MA], ['dung_duoc', CO], ['ly_do', CHU], ['ma', MA]]) },
};

// chuỗi QR: so số tiền trong QR với còn phải trả là việc 2b (H3) — CHƯA KIỂM
const PHIEN = { truong: { ...TRA_LOI, ...theo('phien.', [['tong', 'tong'], ['con_lai', 'con_lai'], ['lam_tron', 'lam_tron'], ['giu_vi', 'tru_vi'], ['giu_vi_me', 'tru_vi_me'],
  ['cach', CHU], ['checkout_url', MA], ['het_han', GIO], ['het_hang', CHU], ['id', MA], ['noi_dung', MA], ['order', MA], ['qr', MA], ['trang_thai', CHU]]) } };

/** Trả lời chốt / tạo đơn thẳng (orders.js khối trả về): discount = tổng giảm, discount_amount = giảm MÃ (+ ô mã) — khác nghĩa cột cùng tên của đơn đã ghi. */
const CHOT = {
  phan_biet: { 'order.vouchers': 'ship' },
  truong: { ...TRA_LOI, ...theo('order.', [['total', 'tong'], ['subtotal', 'tam_tinh'], ['flash_discount', 'giam_gv'], ['tier_discount', 'giam_hang'],
    ['giam_dot', 'giam_dot'], ['discount', 'giam_tong'], ['discount_amount', 'giam_ma'], ['discount_value', 'ma_gia_tri'], ['giam_aha', 'giam_aha'],
    ['giam_ship', 'giam_ship'], ['shipping_fee', 'phi_khach'], ['debt_amount', 'no'], ['lam_tron', 'lam_tron?'], ['balance_after', 'vi_sau_tk'],
    ['so_du_vi_sau', 'vi_sau_le?tien_le_vi'], ['dot[].ten', CHU], ['vouchers[*].ma', MA], ['code', MA], ['id', MA], ['created_at', GIO], ['created_by', CHU],
    ['customer_tier', CHU], ['discount_code', MA], ['discount_type', MA], ['payment_status', CHU], ['tien_le_trang_thai', CHU], ['signup_code', MA],
    ['signup_nhan', CHU], ['ma_bill_het_han', GIO], ['nap', cho('2c', 'nạp tiền trong đơn')], ['so_gift_card', DEM]]),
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
  tien_hang_diem: Q3, giam_mon_thuong: CO, san_tra: cho('2c', 'đơn sàn'), refund_amount: cho('2c', 'hoàn tiền'), ho_id: MA,
  id: MA, code: MA, app_id: MA, ma_app: MA, ma_gd: MA, discount_code: MA, discount_code_id: MA, discount_type: MA, promotion_id: MA, invoice_number: MA,
  customer_package_id: MA, customer_phone: MA, parent_phone: MA, huy_ly_do_ma: MA, customer_name: CHU, customer_tier: CHU, payment_method: CHU, payment_status: CHU,
  tien_le_trang_thai: CHU, discount_reason: CHU, notes: CHU, nguon: CHU, tien_trinh_quay: CHU, created_by: CHU, cancelled_by: CHU, cancelled_reason: CHU, nguoi_lam: CHU,
  nguoi_xong: CHU, refund_approved_by: CHU, refund_rejected_by: CHU, refund_rejected_reason: CHU, refund_requested_by: CHU,
  created_at: GIO, due_date: GIO, cancelled_at: GIO, luc_lam: GIO, luc_xong: GIO, refund_approved_at: GIO, refund_rejected_at: GIO, refund_requested_at: GIO,
};
const DON_GHI = { truong: { ...COT_DON, status: VAO,   // gia_lap ctx.goi ghi status HTTP ĐÈ lên cột status của đơn (cột thật đọc ở dòng đơn báo cáo)
  ...luatMon('items'),
  ...theo('giao.', [['buoc', CHU], ['cach_huy.cach', CHU], ['cach_huy.chon_do', CO], ['cach_huy.duoc', CO], ['dia_chi', CHU], ['dong', CO], ['giao_ve', CHU], ['loi', CHU],
    ['moc.co_xe_luc', GIO], ['moc.goi_luc', GIO], ['moc.huy_luc', GIO], ['moc.lay_hang_luc', GIO], ['moc.nhan_luc', GIO], ['moc.xong_luc', GIO], ['sdt_nhan', MA],
    ['tai_xe', CHU], ['ten_nhan', CHU]]) } };
const DONG_BC = { truong: { ...COT_DON, status: CHU, item_count: DEM } };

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
    '#mon': tong('tien_mon', HM('thanh_tien')), '#mon goc': tong('tam_tinh_dong', HM('thanh_tien_goc')),
    '#mon ly': ham('tam_tinh_ly', [HM('gia_goc'), HM('so_luong')], (g) => cong(phanTu(g, { gg: HM('gia_goc'), sl: HM('so_luong') }).map((x) => x.gg * x.sl))),
    '#mon hang': ham('tien_mon_ly', [HM('gia_hang'), HM('gia_goc'), HM('so_luong')],
      (g) => cong(phanTu(g, { gh: HM('gia_hang'), gg: HM('gia_goc'), sl: HM('so_luong') }).map((x) => (x.gh ?? x.gg) * x.sl))),
    ...theo('hoa_don.mon[].', [['ghi_chu', CHU], ['he_so_diem', SUY], ['so_phan', DEM], ['ten', CHU], ['topping_cua', MA]]),
    ...theo('hoa_don.don.', [['code', MA], ['id', MA], ['so_bill', MA], ['ma_gd', MA], ['gio', GIO], ['nhan_vien', CHU], ['thanh_toan_trang_thai', CHU], ['trang_thai', CHU]]),
    ...theo('hoa_don.khach.', [['hang', CHU], ['la_khach_le', CO], ['phan_tram', SUY], ['sdt_che', MA], ['ten', CHU]]),
    ...theo('hoa_don.quan.', [['dia_chi', CHU], ['sdt', MA], ['ten', CHU]]), 'hoa_don.so_lan_in': cho('2b', 'in lại'), 'hoa_don.kenh': CHU },
};

/** Cây món của tờ in (dungHoaDon client): tien = tiền dòng sau giảm, tien_goc = giá gạch (rỗng khi không giảm), chu_giam "Giá gốc A → B". */
const M = (k) => `mon[].${k}`;
const CAY_TO = {
  goc: 'mon',
  truong: {
    '#tien': ham('tien_mon', [M('tien')], (g) => cong(g(M('tien')).map(soTien))),
    '#goc': ham('tam_tinh_dong', [M('tien_goc'), M('tien')], (g) => cong(phanTu(g, { tg: M('tien_goc'), t: M('tien') }).map((x) => soTien(x.tg || x.t)))),
    '#ly': ham('tam_tinh_ly', [M('gia_goc'), M('sl')], (g) => cong(phanTu(g, { gg: M('gia_goc'), sl: M('sl') }).map((x) => x.gg * x.sl))),
    '#hang': ham('tien_mon_ly', [M('gia_hang'), M('gia_goc'), M('sl')], (g) => cong(phanTu(g, { gh: M('gia_hang'), gg: M('gia_goc'), sl: M('sl') }).map((x) => (x.gh ?? x.gg) * x.sl))),
    '#chu': ham('tien_mon_chu', [M('chu_giam'), M('tien')],
      (g) => cong(phanTu(g, { c: M('chu_giam'), t: M('tien') }).map((x) => { const m = /→\s*([\d.]+)/.exec(x.c || ''); return m ? soTien(m[1]) : soTien(x.t); }))),
    [M('ghi_chu')]: CHU, [M('nhan_he_so')]: CHU, [M('ten')]: CHU, [M('topping')]: CO },
};

const TT_TO = ['tm', 'ck', 'tu_tk', 'tu_tk_me', 'tien_le_vi', 'dua_tra', 'tien_thua'];
const TO = {
  phan_biet: { tien: 'khoa', thanh_toan: 'khoa', diem: 'khoa', chan: 'khoa' },
  truong: { mon: sang('cây tờ in'), ...luatTien((k, cot) => `${TT_TO.includes(k) ? 'thanh_toan' : 'tien'}[khoa=${k}].${cot}`, 'tien', 'ten'),
    'tien[khoa=giam_quan].tien': cho('2c', 'giảm quán kênh sàn'), 'tien[*].ten': CHU, 'tien[*].dam': CO,
    'thanh_toan[khoa=so_du_vi].tien': 'vi_sau_le?tien_le_vi', 'thanh_toan[khoa=ghi_no].tien': 'no?', 'thanh_toan[khoa=san].tien': cho('2c', 'đơn sàn'),
    'thanh_toan[khoa=ma_gd].tien': MA, 'thanh_toan[khoa=tieu_de_tt].tien': CHU, 'thanh_toan[*].ten': CHU, 'thanh_toan[*].dam': CO,
    '#diem': ham('diem?co_kh', ['diem[khoa=diem_cong].tien'], (g) => diemTo({ diem: [...(g.co('diem[khoa=tieu_de_diem]') ? [{ khoa: 'tieu_de_diem' }] : []),
      ...g('diem[khoa=diem_cong].tien').map((tien) => ({ khoa: 'diem_cong', tien }))] }, true), true),
    'diem[khoa=diem_truoc].tien': 'diem_truoc?co_kh', 'diem[khoa=diem_co].tien': 'diem_co?co_kh', 'diem[khoa=diem_doi].tien': 'diem_doi_qua?',
    'diem[khoa=tieu_de_diem].tien': CHU, 'diem[*].ten': CHU, 'diem[*].dam': CO,
    '#ma diem': ham('diem_ma?', ['ma_diem.chu'], (g) => diemTo({ ma_diem: { chu: mot(g('ma_diem.chu')) } }, false)),
    'ma_diem.han': GIO, 'ma_diem.ma': MA, 'chan[*].chu': CHU, canh_bao: CHU, in_lai: cho('2b', 'in lại'), lien: CHU, nhan: CHU, kenh: CHU,
    ...theo('dau.', [['chu_qr', CHU], ['chu_so_bill', CHU], ['dia_chi', CHU], ['giao', CHU], ['giao_gc', CHU], ['giao_ve', CHU], ['gio', GIO], ['khach', CHU],
      ['nhan_khach', CHU], ['nhan_nv', CHU], ['nhan_vien', CHU], ['qr', MA], ['so_bill', MA], ['ten_quan', CHU]]) },
};

const MAN = { che_do: CHU, gio_vn: GIO, success: CO };
/** Màn khách (server/utils/manKhach.js): dòng giảm = đợt + Giờ vàng + hạng + mã + MỌI voucher (cả voucher phí giao), không có mã Ahamove; món = giá gốc. */
const MAN_THU = { truong: { ...MAN, ...theo('thu.', [['tong', 'tong'], ['con_lai', 'con_lai'], ['tru_tai_khoan', 'tru_vi'], ['tam_tinh', 'tam_tinh'], ['phi_giao', 'phi_goc'],
  ['giam[].ten', CHU], ['mon[].so_luong', DEM], ['mon[].ten', CHU], ['con_giay', GIO], ['noi_dung', MA], ['phien_id', MA], ['qr', MA], ['ten_khach', CHU]]),
  '#giam': tong('giam_man?', 'thu.giam[].tien'), '#mon': tong('tam_tinh_dong', 'thu.mon[].thanh_tien') } };
const C = (k) => `cam_on.${k}`, laTm = (n) => n.cach_man === 'tien_mat' || n.cach_man === 'tai_khoan';
const MAN_CAM_ON = { truong: { ...MAN, [C('tru_tai_khoan')]: 'tru_vi', [C('tien_thua')]: 'tien_thua?', [C('het_han_chu')]: GIO,
  // số tiền màn cảm ơn BẮT BUỘC theo cách trả bộ kiểm tự chọn (như KHOP-TIEN-1 cachCamOn) — kể cả khi bằng 0 (trả đủ bằng tài khoản)
  '#tm': ham('tien_mat_thu?tra_tm', [C('so_tien')], (g, n) => (laTm(n) ? mot(g(C('so_tien'))) : undefined)),
  '#ck': ham('chuyen_khoan?tra_ck', [C('so_tien')], (g, n) => (laTm(n) ? undefined : mot(g(C('so_tien'))))),
  [C('tra_lai')]: 'tra_lai?', [C('khach_dua')]: VAO } };

const BC = {
  khoa_mang: { top_products: ['product_code', 'co_ma'] },
  truong: { ...TRA_LOI, ...theo('order_stats.', [['total_revenue', 'tong'], ['cash_revenue', 'tien_mat_thu'], ['transfer_revenue', 'chuyen_khoan'],
    ['balance_revenue', 'tru_vi'], ['total_discount', 'giam_tong'], ['total_shipping', 'phi_khach'], ['completed_orders', 'so_don_xong'], ['total_orders', 'so_don_tat'],
    ['cancelled_orders', 'so_don_huy'], ['orders_with_discount_code', 'co_ma'], ['san_revenue', cho('2c', 'đơn sàn')]]),
    thuc_thu: 'thuc_thu', doanh_thu_thuan: 'doanh_thu_thuan', 'hoan_tra.tong': 'hoan_tra',
    ...theo('hoan_tra.dong[].', [['so_tien', cho('2c', 'hoàn tiền')], ['cach', CHU], ['luc', GIO], ['ma_don', MA], ['ngay_ban', GIO], ['nguoi', CHU], ['nguoi_ban', CHU]]),
    '#sp': tong('tam_tinh_bc?', 'top_products[].total_revenue'),   // hiệu theo món: Σ thành tiền dòng (giá gốc) của đơn
    ...theo('top_products[].', [['total_quantity', DEM], ['product_code', MA], ['product_name', CHU], ['co_ma', MA], ['unit', CHU]]),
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
  truong: { ...TRA_LOI, tam_tinh: 'tam_tinh', tong: 'tong', diem_du_kien: 'diem', phi_giao: 'phi_goc?', qua_chao_mung_dung_duoc: 'qua_dung_duoc',
    ...Object.fromEntries([['gio_vang', 'giam_gv'], ['dot', 'giam_dot'], ['hang', 'giam_hang'], ['ma_giam', 'giam_ma'], ['voucher', 'giam_voucher'],
      ['voucher_ship', 'giam_ship'], ['ma_ahamove', 'giam_aha']].map(([l, dl]) => [`#${l}`, ham(`${dl}?`, [G(l)], (g) => cong(g(G(l)).map(Math.abs)))])),
    'giam[*].ma': MA, 'giam[*].ten': CHU, ...luatMonApp('dong', 'tam_tinh_dong', 'tam_tinh_ly'), 'ma_giam_loi.code': MA, 'ma_giam_loi.error': CHU,
    ...theo('voucher_loi[].', [['code', MA], ['error', CHU], ['ma', MA]]), ...theo('vouchers_xet[].', [['dung_duoc', CO], ['ly_do', CHU], ['ma', MA], ['code', MA]]) },
};
const DAT_APP = { truong: { ...TRA_LOI, tong: 'tong', con_lai: 'con_lai', giu_vi: 'tru_vi?', tra_qua_chao_mung: 'qua_dat?', ma_don: MA, 'qr.chuoi': MA, 'qr.het_han': GIO,
  so_hd: MA, tien_trinh: CHU, trung: CO } };

/** Một đơn trong Lịch sử đơn App (donApp.js tomDon): giam = hạng + Giờ vàng + đợt + mã / voucher món (không phí giao); tra[] = dòng đã trả. */
function luatDonApp(p) {
  const T = (c) => `${p}.tra[cach=${c}].so_tien`;
  return { ...theo(`${p}.`, [['tong', 'tong'], ['con_lai', 'con_lai'], ['giu_vi', 'tru_vi?'], ['da_tra', 'da_tra'], ['giam', 'giam_tong'], ['giao.phi', 'phi_khach?'],
    ['tien_ve_da_cong_vi', 'tien_ve_vi_app'], ['cach_nhan', CHU], ['cach_tra', CHU], ['giao.cap_nhat_luc', GIO], ['giao.dia_chi', CHU], ['giao.tai_xe', CHU],
    ['giao.trang_thai', CHU], ['hoan_ngoai[].so_tien', cho('2c', 'hoàn tiền')], ['hoan_ngoai[].cach', CHU], ['hoan_ngoai[].luc', GIO],
    ['hoan_vao_tai_khoan', cho('2c', 'hoàn tiền')], ['kenh', CHU], ['ly_do_huy', CHU], ['mon_dau', CHU], ['ngay', GIO], ['qr.chuoi', MA], ['qr.het_han', GIO],
    ['so_hd', MA], ['so_mon', DEM], ['thanh_toan', CHU], ['thong_bao_tien_ve', CHU], ['tien_trinh', CHU], ['tien_ve_cho_doi_soat', CO], ['trang_thai', CHU]]),
  [`#${p} ck`]: tong('chuyen_khoan?', T('chuyen_khoan')), [`#${p} tk`]: tong('tru_vi_tra?', T('tai_khoan')),
  [`#${p} tk me`]: tong('tru_vi_me?', T('tai_khoan_me')), [`#${p} tm`]: tong('tien_mat_thu?', T('tien_mat')) };
}
const DS_APP = { phan_biet: { data: 'don:ma', 'data[don].tra': 'cach' }, truong: { ...TRA_LOI, con_nua: CO, trang: DEM, ...luatDonApp('data[don]') } };
const CT_APP = { phan_biet: { 'don.tra': 'cach' }, truong: { ...TRA_LOI, ...luatDonApp('don'), 'don.ma': MA, 'don.tra_qua_chao_mung': 'qua_dung',
  'don.mon': sang('món trong App'), 'don.hoa_don': sang('bill trong App') } };
const MON_APP = { goc: 'don.mon', truong: luatMonApp('don.mon', 'tien_mon', 'tien_mon_ly') };

const B = (k, cot = 'phai') => `don.hoa_don[loai=${k}].${cot}`;
const BILL_APP = {
  goc: 'don.hoa_don', phan_biet: { 'don.hoa_don': 'loai' },
  truong: { ...luatTien(B, 'phai', 'trai'),
    '#mon': ham('tien_mon', [B('mon')], (g) => cong(g(B('mon')).map(soTien))),
    '#mon gach': ham('tam_tinh_dong', [B('mon', 'gach'), B('mon')], (g) => cong(phanTu(g, { gach: B('mon', 'gach'), t: B('mon') }).map((x) => soTien(x.gach || x.t)))),
    [B('so_du_vi')]: 'vi_sau_le?tien_le_vi', [B('ghi_no')]: 'no?', [B('san')]: cho('2c', 'đơn sàn'), [B('giam_quan')]: cho('2c', 'giảm quán kênh sàn'), [B('ma_gd')]: MA,
    // mục điểm (đường dẹt bỏ tiêu đề): có dòng điểm trước / hiện có / cộng → điểm cộng (vắng dòng cộng = 0)
    '#diem': ham('diem', [B('diem_cong')], (g) => (g.co('don.hoa_don[loai=diem_') ? soTien(mot(g(B('diem_cong'))) ?? '0') : undefined), true),
    [B('diem_truoc')]: 'diem_truoc', [B('diem_co')]: 'diem_co', [B('diem_doi')]: 'diem_doi_qua?',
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

/** Tên nơi → bảng. Hai tên một bảng: câu trả lời cùng dạng mà số mong của thao tác khác (tạo đơn thẳng / chốt; đơn sau đổi cách trả / đơn đã ghi). */
const NOI = {
  'giỏ quầy': GIO_QUAY, 'phiên thu': PHIEN, 'trả lời chốt': CHOT, 'trả lời tạo đơn thẳng': CHOT, 'màn khách đang thu': MAN_THU, 'màn khách cảm ơn': MAN_CAM_ON,
  'đơn đã ghi': DON_GHI, 'đơn sau đổi cách trả': DON_GHI, 'hoá đơn máy chủ': HOA_DON, 'cây tờ in': CAY_TO, 'tờ in quầy': TO, 'báo cáo ngày': BC,
  'dòng đơn báo cáo': DONG_BC, 'sổ ví': SO_VI, 'sổ điểm': SO_DIEM, 'báo giá App': BAO_GIA, 'đặt đơn App': DAT_APP, 'danh sách đơn App': DS_APP,
  'chi tiết đơn App': CT_APP, 'món trong App': MON_APP, 'bill trong App': BILL_APP, 'trả lời huỷ': HUY, 'trả lời hoàn': HOAN, 'trả lời đổi cách trả': DOI_CACH,
  'trả lời nhập mã bill': MA_BILL, 'trả lời thu nợ': THU_NO, 'trả lời bị từ chối': TU_CHOI, 'trả lời chốt lặp lại': CHOT_LAP,
};

// ── bộ máy ──────────────────────────────────────────────────────────────────
const khoaDl = (s) => s.split('?')[0];
const hamCua = (bang) => Object.values(bang.truong).filter((r) => r && r.ham);

/** Kiểm một bảng lúc nạp: đại lượng / điều kiện "?x" phải có tên, mỗi đại lượng một đường, luật phải đúng loại. Sai → NÉM (không chạy được với bảng sai). */
function kiemBang(ten, bang) {
  const da = new Set();
  const dl = (s) => {
    const [k, dk] = s.split('?');
    if (!TEN[k]) throw new Error(`${ten}: đại lượng lạ "${k}" (so.js TEN)`);
    if (dk && !TEN[dk] && !DK.includes(dk)) throw new Error(`${ten}: điều kiện lạ "${dk}" trong "${s}"`);
    if (da.has(k)) throw new Error(`${ten}: hai đường cùng đại lượng "${k}" — tách tên đại lượng, không cộng ngầm`);
    da.add(k);
  };
  for (const [d, r] of Object.entries(bang.truong)) {
    if (typeof r === 'string') dl(r);
    else if (r && r.ham) dl(r.ham);
    else if (!(r && (r.bo || r.cho || r.sang))) throw new Error(`${ten}: luật lạ ở "${d}"`);
    if (r && r.sang && !NOI[r.sang]) throw new Error(`${ten}: sang nơi lạ "${r.sang}"`);
  }
  return true;
}
for (const [ten, b] of Object.entries(NOI)) kiemBang(ten, b);

/** Mọi lá của câu trả lời (trong nhánh goc của bảng): { duong, loc (khoá thật để sửa bản sao), chiSo (chỉ số mảng), v }. */
function cacLa(bang, tho, ngu) {
  const out = [];
  const di = (v, duong, loc, chiSo, boKhoa) => {
    if (Array.isArray(v)) {
      const pb = bang.phan_biet?.[duong];
      v.forEach((el, i) => {
        let seg = '[]', bk = null;
        if (pb && pb.startsWith('don:')) {
          bk = pb.slice(4);
          if (!el || el[bk] !== (bk === 'ma' ? ngu.ma : ngu.id)) return;   // phần tử của đơn khác: không đọc
          seg = '[don]';
        } else if (pb) { seg = `[${pb}=${el?.[pb]}]`; bk = pb; }
        di(el, duong + seg, [...loc, i], [...chiSo, i], bk);
      });
      return;
    }
    if (v !== null && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) if (k !== boKhoa) di(x, duong ? `${duong}.${k}` : k, [...loc, k], chiSo, null);
      return;
    }
    out.push({ duong, loc, chiSo, v });
  };
  di(tho, '', [], [], null);
  const g = bang.goc;
  return g ? out.filter((l) => l.duong === g || l.duong.startsWith(g + '.') || l.duong.startsWith(g + '[')) : out;
}

const thanhVien = (bang) => new Set(hamCua(bang).flatMap((h) => h.duong));
/** Luật của một đường: đúng đường → thành viên ham → a[*] → nhánh sang nơi khác. */
function tim(bang, duong, tv) {
  const t = bang.truong;
  if (Object.hasOwn(t, duong) && !t[duong].ham) return t[duong];
  if (tv.has(duong)) return { thanh_vien: true };
  const sao = duong.replace(/\[[^\]=]+=[^\]]*\]/g, '[*]');
  if (sao !== duong && Object.hasOwn(t, sao) && !t[sao].ham) return t[sao];
  for (const [k, r] of Object.entries(t)) if (r && r.sang && (duong === k || duong.startsWith(k + '.') || duong.startsWith(k + '['))) return r;
  return null;
}
/** null ở đường có luật con (khối / mảng vắng của đơn không có). */
const coLuatCon = (bang, duong, tv) => [...Object.keys(bang.truong), ...tv].some((k) => k.startsWith(duong + '.') || k.startsWith(duong + '['));
const rong = (v) => v === null || v === 0 || v === '' || v === false;
const doiSo = (v) => (typeof v === 'string' ? soTien(v) : typeof v === 'boolean' ? Number(v) : v);

/** Quét một câu trả lời theo bảng nơi `ten`. Trả { so: { đại lượng: số }, hong: [câu] }. bangThay: bảng đã gỡ một đường (bài thử W2). */
function quet(ten, tho, ngu = {}, bangThay = null) {
  const bang = bangThay || NOI[ten];
  if (!bang) throw new Error(`nơi lạ "${ten}"`);
  const tv = thanhVien(bang);
  const la = cacLa(bang, tho, ngu);
  const theoDuong = new Map();
  for (const l of la) (theoDuong.get(l.duong) || theoDuong.set(l.duong, []).get(l.duong)).push(l);
  const so = {}, hong = [];
  for (const [duong, ls] of theoDuong) {
    const r = tim(bang, duong, tv);
    if (!r) {
      if (!(ls.every((l) => l.v === null) && coLuatCon(bang, duong, tv))) hong.push(`Trường chưa xếp · ${ten}: ${duong} (danh_sach_trang.js)`);
    } else if (r.cho) {
      for (const l of ls) if (!rong(l.v)) hong.push(`Trường chờ đợt sau mà có số · ${ten}: ${duong} = ${l.v} (${r.cho}: ${r.viec})`);
    } else if (typeof r === 'string') {
      if (ls.length > 1) hong.push(`Một đường nhiều lá · ${ten}: ${duong} (danh_sach_trang.js)`);
      else if (ls[0].v !== null) so[khoaDl(r)] = doiSo(ls[0].v);
    }
  }
  for (const h of hamCua(bang)) {
    if (!h.luon && !h.duong.some((p) => theoDuong.has(p))) continue;
    const g = (p) => (h.duong.includes(p) ? (theoDuong.get(p) || []).map((l) => l.v) : []);
    g.la = (p) => (h.duong.includes(p) ? theoDuong.get(p) || [] : []);
    g.co = (tienTo) => la.some((l) => l.duong.startsWith(tienTo));   // có dòng của khoá (cấu trúc, không phải số)
    const v = h.fn(g, ngu);
    if (v !== undefined) so[khoaDl(h.ham)] = v;
  }
  return { so, hong };
}

/** Khai báo bắt buộc của nơi (so.js soKhaiBao): mọi đại lượng nơi đọc, kèm cú pháp "?" của bảng. */
const khai = (ten) => Object.values(NOI[ten].truong).flatMap((r) => (typeof r === 'string' ? [r] : r && r.ham ? [r.ham] : []));

/** Bản sao bảng `ten` đã gỡ đường `duong` (cả luật riêng lẫn tư cách thành viên ham) — bài thử W2. */
function goDuong(ten, duong) {
  const truong = {};
  for (const [k, r] of Object.entries(NOI[ten].truong)) {
    if (k === duong && !(r && r.ham)) continue;
    truong[k] = r && r.ham ? { ...r, duong: r.duong.filter((p) => p !== duong) } : r;
  }
  return { ...NOI[ten], truong };
}

/** Lá đang ĐỌC (đường xếp vào đại lượng, kể cả qua ham) + cách nhích nó trên bản sao — bài thử W10 (khai là đọc mà không ảnh hưởng số = lỗ). */
function laDoc(ten, tho, ngu = {}) {
  const bang = NOI[ten], tv = thanhVien(bang);
  return cacLa(bang, tho, ngu).filter((l) => { const r = tim(bang, l.duong, tv); return typeof r === 'string' || (r && r.thanh_vien); }).map((l) => ({
    duong: l.duong,
    dat: (sao) => {
      let o = sao;
      for (const k of l.loc.slice(0, -1)) o = o[k];
      const k = l.loc[l.loc.length - 1], v = o[k];
      o[k] = typeof v === 'number' ? v + 1 : v === null ? 1 : typeof v === 'boolean' ? !v
        : /\d/.test(String(v)) ? String(v).replace(/\d/g, (d) => (Number(d) + 1) % 10) : `${v}1`;   // chữ: nhích MỌI chữ số (số tiền nằm giữa câu cũng đổi)
    },
  }));
}

/** Hiệu sau − trước của nơi cộng dồn (báo cáo, ví, điểm): số → hiệu (null / vắng = 0); chuỗi / cờ → sau; mảng → phần tử MỚI (khoa_mang: hiệu theo khoá,
 *  bỏ phần tử không đổi). */
function hieu(a, b, khoaMang = {}, duong = '') {
  if (Array.isArray(b)) {
    const km = khoaMang[duong];
    if (km) {
      const ma = (x) => km.map((k) => x?.[k]).join('|');
      const cu = new Map((Array.isArray(a) ? a : []).map((x) => [ma(x), x]));
      return b.map((x) => hieu(cu.get(ma(x)), x, khoaMang, duong)).filter((x) => Object.values(x).some((v) => typeof v === 'number' && v !== 0));
    }
    const cu = new Set((Array.isArray(a) ? a : []).map((x) => JSON.stringify(x)));
    return b.filter((x) => !cu.has(JSON.stringify(x)));
  }
  if (b !== null && typeof b === 'object') return Object.fromEntries(Object.entries(b).map(([k, v]) => [k, hieu(a?.[k], v, khoaMang, duong ? `${duong}.${k}` : k)]));
  if (typeof b === 'number' || (b === null && typeof a === 'number')) return Number(b ?? 0) - Number(a ?? 0);
  return b;
}

module.exports = { NOI, LY_DO, bo, cho, ham, sang, quet, khai, kiemBang, goDuong, laDoc, hieu, soTien, tuTo, diemTo };
