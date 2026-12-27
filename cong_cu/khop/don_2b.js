/**
 * KHOP-TIEN-2b — các đơn còn thiếu của kế hoạch KHOP-TIEN-2 (mục 10) + ĐƠN SÀN (món lẻ, combo COMBO-1d, sửa giá, giảm quán chịu, huỷ).
 * Đơn thường: cùng khuôn don_co_dinh.js, chạy qua chayMot; `tay` = [tạm tính, tổng, điểm] tính TAY.
 * Đơn sàn: donSan — trọng tài riêng ở trong_tai_san.js (số nguyên lớn, không chép server/kenh/tinh.js), so ở 9 nơi: màn giỏ sàn (kenh.js), đơn, hoá đơn, bill túi, bill nội bộ,
 * báo cáo ngày, báo cáo kênh, Đối soát ngày, từng dòng trong sổ; huỷ → mọi nơi về lại như trước khi bán.
 */
const path = require('path');
const { pathToFileURL } = require('url');
const { GIA, COMBO, chonCombo } = require('./dung.js');
const { dongQuay } = require('./dat.js');
const { voiMa, voiVoucher, tatHet, gv, dot } = require('./don_co_dinh.js');
const { tinhDonSan } = require('./trong_tai_san.js');
const S = require('./so.js');
const { soTien } = require('./bang_noi.js');

/** Đợt NHÂN ĐIỂM hôm nay (DIEM-HESO-3): trọng tài nhận hệ số cuối của món qua K.heSoMau — món có hệ số riêng lấy số LỚN hơn, không nhân dồn (QĐ 562, 4A). */
const nhanDiem = (mon, k, rieng = {}) => ({
  truoc: async (K) => {
    for (const [m, h] of Object.entries(rieng)) await K.heSo(m, h);
    const hom = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    const r = await K.ctx.goiThang('chu', 'POST', '/flash/dot', { ten: 'Đợt nhân điểm khớp ' + (++K.so), tu_ngay: hom, den_ngay: hom, kenh: 'ca_hai', bat: true, he_so_diem: k, mon: mon.map((m) => ({ product_id: K.mon[m].id, pt: 0, cong_hang: false })) });
    if (r.status !== 200) throw new Error(`tạo đợt nhân điểm: HTTP ${r.status} ${r.error || ''}`);
    for (const m of mon) K.heSoMau[m] = Math.max(k, rieng[m] ?? 1);
    return {};
  },
  sau: async (K) => { await tatHet(K); for (const m of new Set([...mon, ...Object.keys(rieng)])) await K.heSo(m, 1); },
});

const DON_2B = [
  { ma: 'E01', tay: [83250, 83250, 8], ten: 'vãng lai trả QR', kenh: 'quay', khach: null, gio: [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 1 }], quay: { cach: 'payos' } },
  { ma: 'E02', tay: [29500, 28501, 2], ten: 'vãng lai tiền mặt lẻ ĐÚNG 501đ → làm tròn LÊN (ngay trên mép 500)', kenh: 'quay', khach: null, gio: [{ mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat', khach_dua: 50000 }, truoc: voiMa({ loai: 'fixed', gia_tri: 999 }) },
  { ma: 'E03', tay: [77750, 75750, 0], ten: 'topping đang Giờ vàng 20 %: chỉ topping giảm, hạng cả đơn tắt, 0 điểm', kenh: 'ca_hai', khach: { hang: 'vang' },
    gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T1', phan: 2 }] }, { mon: 'C', sl: 1 }], quay: { cach: 'ck_tay' }, app: { cach_tra: 'qr' }, ...gv({ T1: { pt: 20 } }) },
  { ma: 'E04', tay: [67750, 63007, 6], ten: 'mã không có thật: báo lỗi cho giỏ, bán như không mã, vẫn giữ giảm hạng', kenh: 'ca_hai', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }], quay: { cach: 'ck_tay' }, app: { cach_tra: 'qr' },
    truoc: async () => ({ ma: 'KHONGCOMA99', tt: { ma: { sai: true } } }),
    hau: async ({ kq, nhan }) => (kq.tinh ? { phep: 1, hong: kq.tinh.ma_loi_code === 'MA_KHONG_TON_TAI' ? [] : [`✗ ${nhan} · giỏ không báo mã sai (ma_loi_code ${kq.tinh.ma_loi_code})`] } : { phep: 0, hong: [] }) },
  { ma: 'E05', tay: [38250, 3250, 0], ten: 'hai voucher tiền 30.000 + 5.000 trên một ly 38.250', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'A', sl: 1 }], quay: { cach: 'payos' }, app: { cach_tra: 'qr' },
    truoc: voiVoucher([{ loai: 'fixed', gia_tri: 30000 }, { loai: 'fixed', gia_tri: 5000 }]) },
  { ma: 'E05b', tay: [38250, 0, 0], ten: 'voucher tiền cộng lại LỚN hơn tiền món → 0đ, không trả tiền thừa', kenh: 'quay', khach: {}, gio: [{ mon: 'A', sl: 1 }], quay: { cach: 'tai_khoan' },
    truoc: voiVoucher([{ loai: 'fixed', gia_tri: 30000 }, { loai: 'fixed', gia_tri: 20000 }]) },
  { ma: 'E06', tay: [83250, 77250, 7], ten: 'bốn voucher khi mỗi đơn tối đa ba: quầy CHẶN, App nhận ba cái đầu', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 1 }], quay: { cach: 'ck_tay' }, app: { cach_tra: 'qr' },
    truoc: voiVoucher([1000, 2000, 3000, 4000].map((gia_tri) => ({ loai: 'fixed', gia_tri }))) },
  { ma: 'E06b', tay: [83250, 77250, 7], ten: 'đúng ba voucher (ngay dưới mép) → nhận cả ba', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 1 }], quay: { cach: 'ck_tay' }, app: { cach_tra: 'qr' },
    truoc: voiVoucher([1000, 2000, 3000].map((gia_tri) => ({ loai: 'fixed', gia_tri }))) },
  { ma: 'E07', tay: [106000, 106000, 18], ten: 'đợt nhân điểm ×2 món A: (76.500 × 2 + 29.500) ÷ 10.000 = 18,25 → 18', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }], quay: { cach: 'ck_tay' }, app: { cach_tra: 'qr' },
    ...nhanDiem(['A'], 2) },
  { ma: 'E07b', tay: [106000, 106000, 25], ten: 'món A hệ số riêng ×3 trong đợt ×2 → lấy ×3, không nhân dồn: (76.500 × 3 + 29.500) ÷ 10.000 = 25,9 → 25', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'ck_tay' }, app: { cach_tra: 'qr' }, ...nhanDiem(['A'], 2, { A: 3 }) },
  { ma: 'E08', tay: [83250, 83250, 8], ten: 'con hết ví riêng (10.000), trừ tiếp tài khoản mẹ (50.000), còn 23.250 trả QR', kenh: 'quay', khach: { vi: 10000 }, me: { vi: 50000 }, gio: [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 1 }],
    quay: { cach: 'payos', tru_vi: true, tru_vi_me: true } },
  { ma: 'E09', tay: [106000, 106000, 10], ten: 'màn hình gửi kèm chiết khấu gõ tay 50 % → máy chủ bỏ qua, thu đủ', kenh: 'quay', khach: null, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'thang', them: { discount_type: 'percent', discount_value: 50, discount: 53000 } } },
  { ma: 'E12', tay: [67750, 60100, 0], ten: 'dồn: Giờ vàng 20 % món A + ví 20.000 + tiền mặt lẻ 100 → 41.000, 900 vào ví', kenh: 'quay', khach: { hang: 'vang', vi: 20000 }, gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'tien_mat', tru_vi: true }, ...gv({ A: { pt: 20 } }) },
  { ma: 'E13', tay: [83250, 83250, 8], ten: 'khách có quà chào mừng 20.000 nhưng trả tiền mặt: giỏ hứa 6 điểm (đã trừ quà), cộng thật 8', kenh: 'quay', khach: { qua: 20000 }, gio: [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 1 }],
    quay: { cach: 'ck_tay' } },
  { ma: 'E14', tay: [67750, 57012, 5], ten: 'đợt 15 % món A (5.737,5 → 5.738) + voucher 5.000: cột giảm của đơn = đợt + voucher', kenh: 'ca_hai', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }],
    quay: { cach: 'ck_tay' }, app: { cach_tra: 'qr' }, dot: { A: { pt: 15 } }, truoc: async (K, kh) => { await K.dot({ A: { pt: 15 } }); return voiVoucher([{ loai: 'fixed', gia_tri: 5000 }])(K, kh); }, sau: tatHet },
  { ma: 'E15', tay: [45000, 45000, 4], ten: 'tài khoản đủ trả cả đơn dù thu ngân đã gõ khách đưa 500.000 → không thu, không thối', kenh: 'quay', khach: { vi: 500000 }, gio: [{ mon: 'B', sl: 1 }],
    quay: { cach: 'tien_mat', tru_vi: true, khach_dua: 500000 } },
  // ── đơn sàn: % viết phần nghìn (25 % = 250). tay = [tổng giá sàn, khách trả sàn, phí, thuế, dự kiến về] ──
  { ma: 'SN01', san: { tt: 'GF' }, tay: [101000, 101000, 25250, 4545, 71205], ten: 'món lẻ + 25 %: A 47.812,5 → 48.000 · topping 6.250 → 6.000 · C nhân viên sửa giá 47.000', kenh: 'san',
    gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T1', phan: 1 }] }, { mon: 'C', sl: 1, giaSua: 47000 }], giam: 0 },
  { ma: 'SN02', san: { tt: 'GF' }, tay: [185000, 170000, 46250, 8325, 115425], ten: 'combo K1 × 2 giá theo % (59.000 → 74.000) + món C, giảm quán chịu 15.000', kenh: 'san', gio: [{ combo: 'K1', sl: 2 }, { mon: 'C', sl: 1 }], giam: 15000 },
  { ma: 'SN03', san: { tt: 'SF' }, tay: [93000, 93000, 21855, 4185, 66960], ten: 'Shopee: combo giá riêng 69.000 + chênh cỡ lớn 9.500 → 12.000 + topping 6.000 × 2', kenh: 'san', gio: [{ combo: 'K1', sl: 1, chon: [{ mon: 'A', co: 'lon', topping: [{ mon: 'T1', phan: 2 }] }, null] }], giam: 0, rieng: { K1: 69000 } },
  { ma: 'SN04', san: { tt: 'GF' }, tay: [188000, 183000, 47000, 8460, 127540], ten: 'nhân viên sửa giá CẢ combo còn 60.000 (× 2), topping giữ giá sàn', kenh: 'san', gio: [{ combo: 'K1', sl: 2, giaSua: 60000, chon: [{ mon: 'A', topping: [{ mon: 'T1', phan: 1 }] }, null] }, { mon: 'B', sl: 1 }], giam: 5000 },
  { ma: 'SN05', san: { tt: 'GF' }, tay: [170000, 170000, 42500, 7650, 119850], ten: 'combo ba ô chia không hết trên sàn, bán rồi SÀN HUỶ → mọi nơi về như trước', kenh: 'san', gio: [{ combo: 'K2', sl: 1 }, { mon: 'A', sl: 2 }], giam: 0, huy: true },
];

/** Bật kênh + combo ở kênh (một lần), đặt giá riêng của đơn. % của kênh: bộ kiểm TỰ cài. */
const PC = { GF: { cong: 250, phi: 250, thue: 45 }, SF: { cong: 230, phi: 235, thue: 45 } };   // SF số lẻ có chủ đích
async function dungKenh(K, don) {
  const p = PC[don.san.tt];
  await K.db.run('UPDATE pos_kenh SET bat = 1, cong_pn = ?, phi_pn = ?, thue_pn = ? WHERE tien_to = ?', [p.cong, p.phi, p.thue, don.san.tt]);
  const k = await K.db.queryOne('SELECT * FROM pos_kenh WHERE tien_to = ?', [don.san.tt]);
  for (const g of don.gio) if (g.combo) await K.db.run('INSERT OR REPLACE INTO pos_combo_kenh (kenh_id, chuong_trinh_id, ban_san, gia_rieng) VALUES (?, ?, 1, ?)', [k.id, K.combo[g.combo].id, don.rieng?.[g.combo] ?? null]);
  return { ...k, p };
}
const P = Object.fromEntries(['utils/hoaDon.js', 'pages/BanHang/kenh.js', 'pages/BanHang/combo.js'].map((f) => [f, null]));
const nap = async (K, f) => (P[f] ||= await import(pathToFileURL(path.join(K.m.goc_kho, 'client', 'src', f)).href));

/** Dòng giỏ màn hình của GioKenh, dựng từ bảng giá máy chủ (GET /kenh) — để so SỐ MÀN HIỆN với số máy chủ ghi. */
function gioMan(K, CM, bang, gio) {
  const tps = (ds) => (ds || []).map((t) => ({ product_id: K.mon[t.mon].id, name: t.mon, so_phan: t.phan }));
  return gio.map((g, i) => {
    const chung = { key: i, quantity: g.sl, note: '', ...(g.giaSua != null ? { gia_sua: g.giaSua, sua_boi: 'chu' } : {}) };
    if (!g.combo) return { ...chung, product_id: K.mon[g.mon].id, co: g.co, product_name: g.mon, topping: tps(g.topping) };
    const c = bang.combo.find((x) => x.id === K.combo[g.combo].id);
    return { ...chung, combo_id: c.id, combo: c, product_name: c.ten, topping: [], chon: chonCombo(g).map((x) => {
      const d = CM.luaChonO(c.o[x.o]).find((y) => y.mon === K.mon[x.mon].id && (y.co || null) === x.co);
      return { ...CM.chonMonO(x.o, d), topping: tps(x.topping) }; }) };
  });
}

async function donSan(K, doc, don, nhan) {
  if (don.gio.some((g) => g.combo)) await K.dungCombo();
  const k = await dungKenh(K, don), goi = K.ctx.goiThang;
  const tt = tinhDonSan({ ...k.p, giam: don.giam, gio: don.gio.map((g) => (g.combo
    ? { combo: { gia: COMBO[g.combo].gia, rieng: don.rieng?.[g.combo] ?? null, le: COMBO[g.combo].o.map((o) => GIA[o.md]), chenh: chonCombo(g).map((x) => x.chenh) }, sl: g.sl, giaSua: g.giaSua ?? null,
      topping: chonCombo(g).map((x) => (x.topping || []).map((t) => ({ gia: GIA[t.mon], phan: t.phan }))) }
    : { gia: g.co === 'lon' ? GIA[`${g.mon}_L`] : GIA[g.mon], sl: g.sl, giaSua: g.giaSua ?? null, topping: [(g.topping || []).map((t) => ({ gia: GIA[t.mon], phan: t.phan }))] })) });
  const hong = [];
  let phep = 0;
  const them = (n, ok, cau) => { phep += n; if (!ok) hong.push(`✗ ${nhan} · ${cau}`); };
  if (don.tay) { const a = [tt.kenh, tt.tong, tt.phi, tt.thue, tt.ve]; them(5, a.join() === don.tay.join(), `Số tính tay [tổng sàn, khách trả, phí, thuế, về] ${don.tay.join(' · ')} · trọng tài ${a.join(' · ')}`); }
  // màn giỏ sàn
  const KN = await nap(K, 'pages/BanHang/kenh.js'), CM = await nap(K, 'pages/BanHang/combo.js'), HD = await nap(K, 'utils/hoaDon.js');
  const kenhMan = (await goi('chu', 'GET', '/kenh')).data.find((x) => x.id === k.id);
  const gio = gioMan(K, CM, kenhMan.bang_gia, don.gio), man = KN.tienKenh(kenhMan.bang_gia, gio, don.giam, kenhMan);
  const chup = async () => {
    const bc = await goi('chu', 'GET', '/reports/daily'), s = bc.order_stats || {}, hom = bc.date || new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    const kn = ((await goi('chu', 'GET', `/kenh/bao-cao?nhom=ngay&tu=${hom}&den=${hom}&kenh_id=${k.id}`)).dong || [])[0] || {};
    const ds = (await goi('chu', 'GET', '/reports/doi-soat?kieu=ngay')).tien || {}, sn = (ds.don_san || []).find((x) => Number(x.kenh_id) === Number(k.id)) || {};
    const n = (x) => Number(x || 0);
    return { bc_tong: n(s.total_revenue), san_bc: n(s.san_revenue), ket: n(s.cash_revenue) + n(s.transfer_revenue) + n(s.balance_revenue) + n(bc.thuc_thu) + n(ds.tien_mat?.ban) + n(ds.chuyen_khoan?.ban),
      kn: [n(kn.tong_gia_kenh), n(kn.giam_quan), n(kn.tong), n(kn.phi), n(kn.thue), n(kn.du_kien_ve), n(kn.so_don), n(kn.so_huy)], ds: [n(sn.so_don), n(sn.tong), n(sn.du_kien_ve)] };
  };
  const tru = (b, a) => ({ bc_tong: b.bc_tong - a.bc_tong, san_bc: b.san_bc - a.san_bc, ket: b.ket - a.ket, kn: b.kn.map((x, i) => x - a.kn[i]), ds: b.ds.map((x, i) => x - a.ds[i]) });
  const soNoi = (d) => ({ 'báo cáo ngày': { bc_tong: d.bc_tong, san_thu: d.san_bc, san_ket: d.ket },
    'báo cáo kênh': { san_kenh: d.kn[0], san_giam: d.kn[1], tong: d.kn[2], san_phi: d.kn[3], san_thue: d.kn[4], san_ve: d.kn[5], san_don: d.kn[6], san_huy: d.kn[7] },
    'Đối soát ngày': { san_don: d.ds[0], tong: d.ds[1], san_ve: d.ds[2] } });
  const truoc = await chup();
  const items = don.gio.map((g) => ({ ...dongQuay(K, g), ...(g.giaSua != null ? { gia_sua: g.giaSua } : {}) }));
  const r = await goi('chu', 'POST', '/kenh/don', { kenh_id: k.id, ma_san: `KHOP-${++K.so}`, giam_quan: don.giam, items, ma_gui: `khopsan${K.so}x${Date.now()}` });
  if (r.status !== 200) return { phep: phep + 1, hong: [...hong, `✗ ${nhan} · máy chủ từ chối đơn sàn hợp lệ: HTTP ${r.status} ${r.code || ''} ${r.error || ''}`] };
  const id = r.order.id;
  // từng dòng trong sổ (tổng đúng mà chia sai món thì chỉ thấy ở đây)
  const dong = await K.db.query('SELECT unit_price, quantity, total_price, combo_so FROM pos_order_items WHERE order_id = ? ORDER BY id', [id]);
  const a = dong.map((d) => [d.unit_price, d.quantity, d.total_price, d.combo_so || 0].map(Number).join(' ')).join(' | '), b = tt.dong.map((d) => [d.gia, d.sl, d.gia * d.sl, d.combo].join(' ')).join(' | ');
  them(tt.dong.length * 4, a === b, `Dòng sổ [giá, số lượng, thành tiền, combo số] ${a} · trọng tài ${b}`);
  const cb = await K.db.queryOne('SELECT COALESCE(SUM((gia + chenh) * so_luong), 0) AS t FROM pos_don_combo WHERE order_id = ?', [id]);
  const o = await goi('chu', 'GET', `/orders/${id}`), hd = (await goi('chu', 'GET', `/hoa-don/${id}`)).hoa_don;
  const [tui, noiBo] = HD.danhSachTo(hd, {}, { soTo: 2 });
  const monTo = (t) => t.mon.reduce((s, m) => s + (m.con && !m.topping ? (m.tien ? NaN : 0) : soTien(m.tien)), 0);   // món bên trong combo mà có chữ tiền = đếm hai lần → NaN
  const nb = (ds, khoa) => soTien(ds.find((x) => x.khoa === khoa)?.tien);
  const NB = noiBo.kenh.noi_bo, am = (x) => Math.abs(x);
  const noi = {
    'màn giỏ sàn': { san_kenh: man.tongKenh, san_giam: man.giam, tong: man.tong, san_phi: man.phi, san_thue: man.thue, san_ve: man.ve },
    'đơn đã ghi': { tong: Number(o.total), san_thu: Number(o.san_tra), san_kenh: Number(o.subtotal), san_ket: Number(o.cash_amount) + Number(o.transfer_amount) + Number(o.balance_amount) + Number(o.debt_amount || 0), san_mon: (o.items || []).reduce((s, x) => s + x.unit_price * x.quantity, 0) },
    'hoá đơn máy chủ': { san_kenh: hd.kenh.tong_gia_kenh, san_giam: hd.kenh.giam_quan, san_phi: hd.kenh.phi, san_thue: hd.kenh.thue, san_ve: hd.kenh.du_kien_ve, tong: hd.tien.tong, san_thu: hd.thanh_toan.find((x) => x.loai === 'san')?.so_tien, san_mon: hd.mon.reduce((s, m) => s + m.thanh_tien, 0) },
    'bill túi': { tong: soTien(tui.tien.find((x) => x.khoa === 'tong')?.tien), san_mon: monTo(tui), san_giam: don.giam ? am(soTien(tui.tien.find((x) => x.khoa === 'giam_quan')?.tien)) : 0, san_thu: soTien(tui.thanh_toan.find((x) => x.khoa === 'san')?.tien) },
    'bill nội bộ': { san_kenh: nb(NB, 'tong_kenh'), tong: nb(NB, 'khach_tra'), san_mon: monTo(noiBo), san_ve: soTien(NB[NB.length - 1].tien) },
    'sổ combo': { san_combo: Number(cb.t) },
    ...soNoi(tru(await chup(), truoc)),
  };
  const mong = { san_kenh: tt.kenh, san_giam: don.giam, tong: tt.tong, san_phi: tt.phi, san_thue: tt.thue, san_ve: tt.ve, san_thu: tt.tong, san_ket: 0, san_mon: tt.kenh, san_combo: tt.combo, bc_tong: tt.tong, san_don: 1, san_huy: 0 };
  const s = S.soMong(nhan, noi, mong);
  if (!don.huy) return { phep: phep + s.phep, hong: [...hong, ...s.hong], tong_giu: tt.tong, so_giu: 1 };
  const h = await K.ctx.goi('chu', 'PUT', `/orders/${id}/cancel`, { ly_do_ma: 'san_huy' });
  if (h.status !== 200) return { phep: phep + s.phep + 1, hong: [...hong, ...s.hong, `✗ ${nhan} huỷ · máy chủ từ chối: HTTP ${h.status} ${h.code || ''} ${h.error || ''}`] };
  const s2 = S.soMong(`${nhan} huỷ`, soNoi(tru(await chup(), truoc)), { ...Object.fromEntries(Object.keys(mong).map((x) => [x, 0])), san_huy: 1 });
  return { phep: phep + s.phep + s2.phep, hong: [...hong, ...s.hong, ...s2.hong] };
}

module.exports = { DON_2B, donSan, PC };
