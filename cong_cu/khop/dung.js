/**
 * KHOP-TIEN-1 — dữ liệu mẫu cho bộ kiểm khớp tiền, dựng trên kho TẠM (sau dungDuLieu của giả lập). Số "xấu" để làm tròn lộ ra.
 * Ghi thẳng bảng cài đặt / danh mục (đây là dữ liệu đầu vào, không phải đường tiền đang thử); khách nạp ví qua cửa thật /wallets/topup (sổ ví đủ dòng).
 * Hằng số giá / % ở GIA, HANG — người dựng đơn tra ở đây để đưa cho trọng tài (trọng tài không hỏi máy chủ).
 */
const path = require('path');

const GIA = { A: 38250, A_L: 49500, B: 45000, C: 29500, T1: 5000, T2: 7000, X: 35000, Y: 25000, Z: 10000, Q: 12345 };   // X, Y, Z (COMBO-1c): chỉ dựng khi có đơn combo · Q (CT-1c, giá lẻ để 50 % ra nửa đồng): chỉ dựng khi có đơn chương trình
const HANG = { vang: { ten: 'Vàng', pt: 7, pt_db: 10 }, kc: { ten: 'Kim Cương', pt: 15, pt_db: 20 } };
/** COMBO-1c — combo mẫu (dựng thật qua Cài đặt lúc cần: K.dungCombo). Giá chọn để phép chia KHÔNG hết và lẻ đồng: K1 59.000 cho 38.250 + 29.500, K2 59.000 cho
 *  35.000 + 25.000 + 10.000, K4 hai ô bằng giá (phần lẻ phải vào ô đứng trước). doi: món đổi kèm chênh. hang = % hạng RIÊNG của combo, null = tắt cộng hạng. */
const COMBO = {
  K1: { ten: 'Combo Sáng', gia: 59000, hang: { vang: 5, kc: 8 }, tich_diem: true, cho_voucher: true,
    o: [{ ten: 'Trà', md: 'A', doi: [{ mon: 'A', co: 'lon', chenh: 9500 }] }, { ten: 'Bánh', md: 'C', doi: [{ mon: 'B', chenh: 12250 }, { mon: 'X', chenh: 0 }] }] },
  K2: { ten: 'Combo Ba Món', gia: 59000, hang: null, tich_diem: true, cho_voucher: true, o: [{ ten: 'Một', md: 'X', doi: [] }, { ten: 'Hai', md: 'Y', doi: [{ mon: 'C', chenh: 4000 }] }, { ten: 'Ba', md: 'Z', doi: [] }] },
  K3: { ten: 'Combo Tắt Điểm', gia: 61000, hang: { vang: 3, kc: 11 }, tich_diem: false, cho_voucher: true, o: [{ ten: 'Trà', md: 'A', doi: [] }, { ten: 'Bánh', md: 'C', doi: [] }] },
  K4: { ten: 'Combo Đôi', gia: 75001, hang: { vang: 7, kc: 13 }, tich_diem: true, cho_voucher: false, o: [{ ten: 'Ly 1', md: 'B', doi: [{ mon: 'A', chenh: 0 }] }, { ten: 'Ly 2', md: 'B', doi: [{ mon: 'A', chenh: 0 }] }] },
};
/** CT-1c — chương trình đặc biệt mẫu (dựng thật qua Cài đặt lúc cần: K.dungCt). hang = % hạng RIÊNG của chương trình, null = tắt cộng hạng. */
const CT = {
  HSG: { ten: 'Học sinh giỏi khớp', mien: 1, toi_da: 40000, pt: 50, hang: null, tich_diem: false, cho_voucher: false },
  HS2: { ten: 'Miễn hai khớp', mien: 2, toi_da: 40000, pt: 30, hang: null, tich_diem: false, cho_voucher: false },
  SN: { ten: 'Sinh nhật khớp', mien: 0, toi_da: null, pt: 50, hang: null, tich_diem: false, cho_voucher: false },
  MO: { ten: 'Mở hết khớp', mien: 1, toi_da: 40000, pt: 50, hang: { vang: 10, kc: 20 }, tich_diem: true, cho_voucher: true },
};
const DAC_BIET = new Set(['B']);   // món nhóm đặc biệt — % hạng riêng (special_discount_percent)
const PIN = '1357';
const PIN_CHU = '9753';   // PIN chủ quán của kho tạm (hoàn tiền chủ quán làm thẳng — utils/xacNhanDuyet.js)
const PER = 10000;   // loyalty_earn_per_amount (dungDuLieu của giả lập đặt 10.000đ = 1 điểm)
const LUC_TAO = '2026-01-01T08:00:00';
const HE_SO_MA_BILL = 3;   // nhân điểm đơn đầu (mã bill / ô "MÃ NHẬN ĐIỂM" trên bill vãng lai): bộ kiểm TỰ cài, trọng tài nhân cùng số

async function dung(m) {
  const { db, ctx } = m;
  const dat = (k, v) => db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [k, String(v)]);
  for (const [k, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', PER], ['flash_enabled', 'false'], ['loyalty_expiry_mode', 'none'],
    ['nhandiem_enabled', '1'], ['nhandiem_he_so', HE_SO_MA_BILL], ['uudai_chung_hang_percent', '1'], ['uudai_chung_hang_fixed', '1'], ['uudai_chung_hang_item', '1'], ['giao_gio_nhan', ''],
    ['giao_diem_lay', JSON.stringify({ dia_chi: 'Quán khớp tiền, Hà Nội', lat: 21.02, lng: 105.82 })]]) await dat(k, v);
  const [A, B, C, T1, T2] = ctx.sp;
  const sua = (p, sql, a) => db.run(`UPDATE pos_products SET ${sql} WHERE id = ?`, [...a, p.id]);
  await sua(T1, "price = ?, category = 'topping', la_topping = 1, is_special_group = 0, he_so_diem = 1", [GIA.T1]);
  await sua(T2, "price = ?, category = 'topping', la_topping = 1, is_special_group = 0, he_so_diem = 1", [GIA.T2]);
  const dsTop = JSON.stringify([T1.id, T2.id]);
  await sua(A, 'price = ?, is_special_group = 0, topping_cho_mon = ?, he_so_diem = 1', [GIA.A, dsTop]);
  await sua(B, 'price = ?, is_special_group = 1, topping_cho_mon = ?, he_so_diem = 1', [GIA.B, dsTop]);
  await sua(C, 'price = ?, is_special_group = 0, topping_cho_mon = ?, he_so_diem = 1', [GIA.C, dsTop]);
  // hệ số kho cỡ L = 1: bộ kiểm này canh TIỀN; bất biến I7 của giả lập (kho) chưa biết cỡ ly — hệ số ≠ 1 làm I7 đỏ oan (Phát hiện trong trang_thai)
  await db.run("INSERT OR REPLACE INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', ?, 1)", [A.id, GIA.A_L]);
  await require(path.join(__dirname, '..', 'gia_lap', 'monThu.js')).dungMonThu(db);   // KHO-3a: món / topping phải có kho mới bán được
  const hang = {};
  for (const [k, h] of Object.entries(HANG)) {
    hang[k] = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active)
      VALUES (?, 0, ?, ?, ?, 1)`, [h.ten, h.pt, h.pt_db, k === 'kc' ? 90 : 80])).lastInsertRowid);
  }
  const bcrypt = require(require.resolve('bcryptjs', { paths: [m.mayChu] }));
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'khop_tien', ?)", [bcrypt.hashSync(PIN_CHU, 4), LUC_TAO]);
  const mon = { A, B, C, T1, T2 };
  const K = { m, db, ctx, mon, hang, dat, so: 0 };

  /** Khách mới cho MỘT lần đặt (độc lập — ví / hạng / điểm không dính lần đặt khác). o = { hang: 'vang' | 'kc', vi, qua (quà chào mừng) } */
  K.khach = async (o = {}) => {
    const sdt = '0977' + String(100000 + (++K.so)).slice(-6);
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách khớp ' + K.so, LUC_TAO])).lastInsertRowid);
    await ctx.goiThang('chu', 'POST', '/thanh-toan/pin', { phone: sdt, pin: PIN, pin_lai: PIN });
    if (o.hang) {
      await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
        VALUES (?, ?, ?, 0, NULL, ?, '2099-12-31T23:59:59')`, [sdt, hang[o.hang], HANG[o.hang].ten, LUC_TAO]);
    }
    if (o.vi > 0) {
      const r = await ctx.goiThang('chu', 'POST', '/wallets/topup', { phone: sdt, amount: o.vi, customer_name: 'Khách khớp', payment_method: 'cash' });
      if (r.status !== 200) throw new Error(`nạp ví khách mẫu: HTTP ${r.status} ${r.error || ''}`);
    }
    if (o.qua > 0) {   // quà chào mừng: ngăn quà của ví, ghi qua ghiVi như lúc đăng ký App (utils/quaChaoMung.js phatQua)
      const vi = require(path.join(m.mayChu, 'routes', 'wallets.js'));
      await vi.trongGiaoDich((tx) => vi.ghiVi(tx, { phone: sdt, loai: 'qua_chao_mung', soTien: o.qua, qua: o.qua, quaHetHan: '2099-12-31T23:59:59',
        cachTra: 'qua', ghiChu: 'Quà chào mừng', nguoi: 'khop_tien', ten: 'Khách khớp' }));
    }
    const { phienKhach } = require('./khoa_gia.js');
    return { sdt, id, tk: await phienKhach(m.mayChu, db, id), hang: o.hang || null, vi: (o.vi || 0) + (o.qua || 0), qua: o.qua || 0 };
  };

  /** Mã giảm chung. o = { loai: 'percent' | 'fixed', gia_tri, tran, mot_mon: 'A' (món) } */
  K.ma = async (o) => {
    const code = 'KHOP' + (++K.so);
    let nhom = null;
    if (o.mot_mon) {
      nhom = 900 + K.so;
      const p = mon[o.mot_mon];
      await db.run('INSERT INTO pos_product_groups (id, code, name) VALUES (?, ?, ?)', [nhom, 'NHOM_' + code, 'Nhóm ' + code]);
      await db.run('INSERT INTO pos_product_group_members (group_id, sx_product_type, sx_product_id) VALUES (?, ?, ?)', [nhom, p.sx_product_type, p.sx_product_id]);
    }
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, is_active,
      discount_scope, applicable_group_id) VALUES (?, ?, ?, 0, ?, 0, 0, 1, ?, ?)`, [code, o.loai, o.gia_tri, o.tran || 0, o.mot_mon ? 'item' : 'order', nhom]);
    return code;
  };

  /** Voucher phát cho khách sdt. o = { loai, gia_tri, tran, ship } */
  K.voucher = async (sdt, o) => {
    const code = 'VKHOP' + (++K.so);
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, is_active, giam_ship)
      VALUES (?, ?, ?, 0, ?, 1, 0, 1, ?)`, [code, o.loai, o.gia_tri, o.tran || 0, o.ship ? 1 : 0]);
    await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, expires_at, nguon) VALUES (?, ?, 'available', ?, '2099-12-31', 'tay')", [code, sdt, LUC_TAO]);   // phát tay (không đổi điểm)
    return code;
  };

  /** Giờ vàng cả ngày. mucMon = { A: { pt } | { gia } }, null = tắt. */
  K.gioVang = async (mucMon) => {
    const khoa = (p) => `${p.sx_product_type}_${p.sx_product_id}`;
    const ds = mucMon ? Object.keys(mucMon) : [];
    await dat('flash_enabled', mucMon ? 'true' : 'false');
    await dat('flash_start', '00:00');
    await dat('flash_end', '23:59');
    await dat('flash_percent', '0');
    await dat('flash_product_keys', JSON.stringify(ds.map((k) => khoa(mon[k]))));
    await dat('flash_mon_gia', JSON.stringify(Object.fromEntries(ds.map((k) => [khoa(mon[k]), mucMon[k]]))));
  };

  /** Đợt giảm hôm nay (tắt mọi đợt cũ). dsMon = { A: { pt, cong_hang } }, null = không đợt. */
  K.dot = async (dsMon) => {
    await db.run('UPDATE pos_dot_giam SET bat = 0');
    if (!dsMon) return null;
    const hom = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);   // ngày giờ VN (UTC+7) — cùng quy ước getNow
    const r = await ctx.goiThang('chu', 'POST', '/flash/dot', { ten: 'Đợt khớp ' + (++K.so), tu_ngay: hom, den_ngay: hom, kenh: 'ca_hai', bat: true,
      mon: Object.entries(dsMon).map(([k, d]) => ({ product_id: mon[k].id, pt: d.pt, cong_hang: d.cong_hang })) });
    if (r.status !== 200) throw new Error(`tạo đợt: HTTP ${r.status} ${r.error || ''}`);
    return r.dot;
  };

  /** Hệ số điểm món (0 = tắt tích điểm). */
  K.heSoMau = {};
  K.heSo = async (k, heSo) => {
    K.heSoMau[k] = heSo;
    return heSo === 0 ? sua(mon[k], 'tich_diem = 0', []) : sua(mon[k], 'tich_diem = 1, he_so_diem = ?', [heSo]);
  };
  /** COMBO-1c: dựng món X, Y, Z + bốn combo mẫu, MỘT lần, qua đúng cửa Cài đặt › Chương trình (tạo → ảnh → bật). Đơn không combo không gọi — kho như cũ. */
  const taoVaBat = async (than) => {
    const anh = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    const r = await ctx.goiThang('chu', 'POST', '/chuong-trinh', than);
    const id = r.chuong_trinh?.id;
    if (!id) throw new Error(`tạo chương trình mẫu ${than.ten}: HTTP ${r.status} ${r.error || ''}`);
    await fetch(`${m.goc}/chuong-trinh/${id}/anh`, { method: 'PUT', body: anh, headers: { 'Content-Type': 'image/png', Authorization: 'Bearer ' + ctx.token.chu } });
    const b = await ctx.goiThang('chu', 'PUT', `/chuong-trinh/${id}`, { dang_bat: true });
    if (b.status !== 200) throw new Error(`bật chương trình mẫu ${than.ten}: HTTP ${b.status} ${b.error || ''}`);
    return Number(id);
  };
  let daDung = null;
  K.dungCombo = () => (daDung ||= (async () => {
    for (const k of ['X', 'Y', 'Z']) {
      const id = Number((await db.run(`INSERT INTO pos_products (code, name, category, price, is_active, la_topping, he_so_diem, topping_cho_mon, created_at, sx_product_type)
        VALUES (?, ?, 'tra', ?, 1, 0, 1, ?, ?, 'pos')`, ['KHOP_' + k, 'Món ' + k, GIA[k], dsTop, LUC_TAO])).lastInsertRowid);
      await db.run('UPDATE pos_products SET sx_product_id = id WHERE id = ?', [id]);
      mon[k] = await db.queryOne('SELECT * FROM pos_products WHERE id = ?', [id]);
    }
    await require(path.join(__dirname, '..', 'gia_lap', 'monThu.js')).dungMonThu(db);
    K.combo = {};
    for (const [k, c] of Object.entries(COMBO)) {
      const than = { ten: c.ten, mo_ta: '', kieu: 'combo', kenh: 'ca_hai', gia: c.gia, mua_kem: [], khong_thoi_han: true, tich_diem: c.tich_diem, cho_voucher: c.cho_voucher,
        cong_hang: !!c.hang, hang_pt: c.hang ? Object.fromEntries(Object.entries(c.hang).map(([h, p]) => [hang[h], p])) : {}, dang_bat: false,
        o: c.o.map((x) => ({ ten: x.ten, mac_dinh: { mon: mon[x.md].id, co: null }, doi: x.doi.map((d) => ({ mon: mon[d.mon].id, co: d.co || null, chenh: d.chenh })) })) };
      const id = await taoVaBat(than);
      K.combo[k] = { id, ma: (await db.queryOne('SELECT ma FROM pos_chuong_trinh WHERE id = ?', [id])).ma };
    }
  })());
  /** CT-1c: dựng món Q + bốn chương trình mẫu, MỘT lần, qua đúng cửa Cài đặt › Chương trình. Đơn không chương trình không gọi — kho như cũ. */
  let daDungCt = null;
  K.dungCt = () => (daDungCt ||= (async () => {
    const id = Number((await db.run(`INSERT INTO pos_products (code, name, category, price, is_active, la_topping, he_so_diem, topping_cho_mon, created_at, sx_product_type)
      VALUES ('KHOP_Q', 'Món Q', 'tra', ?, 1, 0, 1, ?, ?, 'pos')`, [GIA.Q, dsTop, LUC_TAO])).lastInsertRowid);
    await db.run('UPDATE pos_products SET sx_product_id = id WHERE id = ?', [id]);
    mon.Q = await db.queryOne('SELECT * FROM pos_products WHERE id = ?', [id]);
    await require(path.join(__dirname, '..', 'gia_lap', 'monThu.js')).dungMonThu(db);
    K.ct = {};
    for (const [k, c] of Object.entries(CT)) {
      K.ct[k] = await taoVaBat({ ten: c.ten, loai: c.mien ? 'hoc_sinh_gioi' : 'sinh_nhat', mien_so_mon: c.mien, mien_gia_toi_da: c.toi_da, giam_pt: c.pt, ten_nguoi: c.mien ? 'Học sinh' : 'Người sinh nhật',
        giay_to: c.mien ? 'giấy khen' : '', can_xem_giay_to: c.mien > 0, gioi_han_ky: 'nam', gioi_han_so: 9, mien_nhom: [], mien_mon: [], khong_thoi_han: true, tich_diem: c.tich_diem,
        cho_voucher: c.cho_voucher, cong_hang: !!c.hang, hang_pt: c.hang ? Object.fromEntries(Object.entries(c.hang).map(([h, p]) => [hang[h], p])) : {}, dang_bat: false });
    }
  })());
  return K;
}

/** Lựa chọn của một dòng combo trong giỏ { combo: 'K1', sl, chon: [null | { mon, co, topping }] } → mỗi ô một món (vắng / không ghi món = món mặc định). */
const chonCombo = (g) => COMBO[g.combo].o.map((x, k) => { const c = g.chon?.[k] || {}; return { o: k, mon: c.mon || x.md, co: c.co || null, topping: c.topping || null,
  chenh: c.mon ? x.doi.find((d) => d.mon === c.mon && (d.co || null) === (c.co || null))?.chenh ?? 0 : 0 }; });

module.exports = { dung, GIA, HANG, COMBO, CT, chonCombo, DAC_BIET, PIN, PIN_CHU, PER, HE_SO_MA_BILL };
