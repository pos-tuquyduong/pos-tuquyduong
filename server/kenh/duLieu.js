/**
 * KENH-1a — đọc / ghi CSDL của bán theo kênh. Hàm nhận `q` (database hoặc tx) — không tự mở giao dịch (nơi gọi: duong.js qua chongTrung.motLan).
 * Đơn sàn: một dòng pos_orders (payment_method 'san', paid, tiền mặt / CK / ví / nợ = 0, san_tra = tổng, không SĐT) + pos_order_items (giá kênh)
 * + MỘT dòng pos_don_kenh (UNIQUE (kenh_id, ma_san_chuan) — chốt chặn trùng mã sàn NGAY trong câu ghi) + phiếu bán kho (banHang.truKhoDon).
 * Mọi nhánh "đơn sàn" ở máy chủ đọc laDonKenh (dòng pos_don_kenh), KHÔNG đọc payment_method (đường quầy lưu nguyên giá trị khách gửi).
 */
const coLy = require('../utils/coLy');
const { dongTopping, giaBanRieng, laTopping } = require('../utils/topping');
const { capSoHoaDon } = require('../utils/helpers');
const banHang = require('../kho/banHang');
const { laTrungKhoa } = require('../kho/tinh');
const tinh = require('./tinh');
const { laDongCombo, moCombo, chiaGiaCombo, tomTatCombo, ghiSoCombo, chupCombo, kemTen, GIOI_HAN } = require('../utils/combo');   // COMBO-1d: combo trên sàn đi đúng hàm của quầy
const { SQL_DANG_CHAY } = require('../utils/chuongTrinh');
const { kemAnh } = require('../utils/anhThe');
const { getToday } = require('../utils/helpers');
const { hoLuc } = require('../ho/duLieu');   // DONVI-1a
const { sqlKhongThu } = require('../utils/danhDauThu');   // KENH-1b: đơn thử không vào báo cáo kênh

const COT_KENH = 'id, ten, tien_to, mau, bat, cong_pn, phi_pn, thue_pn, thu_tu';

/** Đơn sàn? → dòng pos_don_kenh kèm tên / tiền tố / màu kênh, hoặc null. */
const laDonKenh = (q, orderId) => q.queryOne(`SELECT dk.*, k.ten AS kenh_ten, k.tien_to, k.mau FROM pos_don_kenh dk
  JOIN pos_kenh k ON k.id = dk.kenh_id WHERE dk.order_id = ?`, [orderId]);

const docKenh = (q, id) => q.queryOne(`SELECT ${COT_KENH} FROM pos_kenh WHERE id = ?`, [id]);
const dsKenh = (q, chiBat) => q.query(`SELECT ${COT_KENH} FROM pos_kenh ${chiBat ? 'WHERE bat = 1 ' : ''}ORDER BY thu_tu, id`);
const docGiaRieng = async (q, kenhId) => new Map((await q.query('SELECT product_id, gia FROM pos_gia_kenh WHERE kenh_id = ?', [kenhId]))
  .map((d) => [Number(d.product_id), Number(d.gia)]));

/** COMBO-1d: món chủ quán bỏ tick ở kênh → Set product_id (không có dòng = bán như trước tới nay). */
const docMonNgung = async (q, kenhId) => new Set((await q.query('SELECT product_id FROM pos_mon_ngung_kenh WHERE kenh_id = ?', [kenhId])).map((d) => Number(d.product_id)));

// ─── COMBO-1d — combo bán trên sàn (pos_combo_kenh: công tắc + giá riêng từng kênh; không có dòng = không bán) ───
/** Mọi combo để HIỂN THỊ (tên món, ảnh, `dang_chay`) — đọc một lần cho mọi kênh. chiBan: chỉ combo đang chạy và đang bán ở ít nhất một kênh (màn Bán hàng). */
async function comboChung(q, chiBan) {
  const nay = getToday();
  const ds = await q.query(`SELECT *, CASE WHEN ${SQL_DANG_CHAY} THEN 1 ELSE 0 END AS dang_chay FROM pos_chuong_trinh WHERE kieu = 'combo'
    ${chiBan ? `AND ${SQL_DANG_CHAY} AND id IN (SELECT chuong_trinh_id FROM pos_combo_kenh WHERE ban_san = 1)` : ''} ORDER BY id`, chiBan ? [nay, nay, nay, nay] : [nay, nay]);
  const ra = [];
  for (const r of ds) ra.push({ ...await kemTen(q, chupCombo(r)), dang_chay: !!Number(r.dang_chay) });
  return kemAnh(q, 'ct', ra);
}
const docComboKenh = async (q, kenhId) => new Map((await q.query('SELECT chuong_trinh_id, ban_san, gia_rieng FROM pos_combo_kenh WHERE kenh_id = ?', [kenhId]))
  .map((d) => [Number(d.chuong_trinh_id), { ban: Number(d.ban_san) === 1, gia_rieng: d.gia_rieng == null ? null : Number(d.gia_rieng) }]));
/** Combo `id` đang chạy hôm nay VÀ đang bán ở kênh → bản chụp ở GIÁ KÊNH | null. "Bán ở đâu" (quầy / App) của chương trình không xét: công tắc của kênh quyết. */
async function layComboKenh(q, kenh, id) {
  if (!Number.isInteger(id)) return null;
  const nay = getToday();
  const r = await q.queryOne(`SELECT c.*, k.gia_rieng AS gia_san FROM pos_chuong_trinh c JOIN pos_combo_kenh k ON k.chuong_trinh_id = c.id AND k.kenh_id = ? AND k.ban_san = 1
    WHERE c.id = ? AND c.kieu = 'combo' AND ${SQL_DANG_CHAY}`, [kenh.id, id, nay, nay]);
  return r ? tinh.comboGiaKenh(chupCombo(r), r.gia_san, kenh.cong_pn) : null;
}

/**
 * COMBO-1d — phần "Bán trên sàn" của MỘT món / combo (form món, form combo): mỗi kênh ĐANG BẬT một dòng { kenh_id, ten, mau, cong_pn, ban, gia_rieng }.
 * Chưa cài gì (hoặc id null = đang tạo mới): món bán mọi kênh theo %, combo không bán.
 */
async function docBanSan(q, loai, id) {
  const ra = [];
  for (const k of await dsKenh(q, true)) {
    const cai = loai === 'combo' ? (await docComboKenh(q, k.id)).get(id) : { ban: !(await docMonNgung(q, k.id)).has(id), gia_rieng: (await docGiaRieng(q, k.id)).get(id) ?? null };
    ra.push({ kenh_id: Number(k.id), ten: k.ten, mau: k.mau, cong_pn: Number(k.cong_pn), ...(cai || { ban: false, gia_rieng: null }) });
  }
  return ra;
}
/** Ghi trong giao dịch của nơi gọi; ds đã kiểm (duong.js kiemBanSan): [{ kenh_id, ban, gia }]. Kênh không gửi giữ nguyên. */
async function ghiBanSan(tx, loai, id, ds) {
  for (const { kenh_id: k, ban, gia } of ds) {
    if (loai === 'combo') {
      await tx.run('INSERT OR REPLACE INTO pos_combo_kenh (kenh_id, chuong_trinh_id, ban_san, gia_rieng) VALUES (?, ?, ?, ?)', [k, id, ban ? 1 : 0, gia]);
      continue;
    }
    if (gia === null) await tx.run('DELETE FROM pos_gia_kenh WHERE kenh_id = ? AND product_id = ?', [k, id]);
    else await tx.run('INSERT OR REPLACE INTO pos_gia_kenh (kenh_id, product_id, gia) VALUES (?, ?, ?)', [k, id, gia]);
    if (ban) await tx.run('DELETE FROM pos_mon_ngung_kenh WHERE kenh_id = ? AND product_id = ?', [k, id]);
    else await tx.run('INSERT OR REPLACE INTO pos_mon_ngung_kenh (kenh_id, product_id) VALUES (?, ?)', [k, id]);
  }
}

/**
 * Bảng giá kênh để HIỂN THỊ (máy chủ tính lại lúc ghi đơn): { mon: { id: giá dòng cỡ Thường / bán riêng }, co: { 'id:cỡ': giá }, tp: { id: giá topping trong ly },
 * rieng: { id: giá riêng }, combo: [combo ở giá kênh + ban, gia_rieng, gia_quay, gia_le (giá kênh các món mặc định cộng lại)] }. Món chưa có giá (giá ≤ 0, topping không bán riêng) không có trong `mon` — quầy cũng không bán được.
 */
async function bangGia(q, kenh, dsCombo) {
  const rieng = await docGiaRieng(q, kenh.id);
  const mon = await q.query('SELECT * FROM pos_products WHERE is_active = 1');
  const coMon = await coLy.docCoMon(q, mon);
  const ra = { mon: {}, co: {}, tp: {}, rieng: Object.fromEntries(rieng) };
  for (const p of mon) {
    const r = giaBanRieng(p);
    const goc = r ? r.gia : Number(p.price);
    if (!r?.loi && goc > 0) ra.mon[p.id] = tinh.giaKenhDong({ giaQuay: goc, coGoc: true, giaRieng: rieng.get(Number(p.id)), congPn: kenh.cong_pn });
    if (laTopping(p) && Number(p.price) > 0) ra.tp[p.id] = tinh.giaKenh(p.price, kenh.cong_pn);
    for (const c of coMon.get(p.id) || []) {
      if (c.ma !== coLy.CO_GOC) ra.co[`${p.id}:${c.ma}`] = tinh.giaKenh(c.gia, kenh.cong_pn);
    }
  }
  const cai = await docComboKenh(q, kenh.id);
  ra.combo = (dsCombo || await comboChung(q, false)).map((c) => {
    const x = cai.get(c.id) || { ban: false, gia_rieng: null };
    const le = c.o.map((o) => ra.co[`${o.mac_dinh.mon}:${o.mac_dinh.co}`] ?? ra.mon[o.mac_dinh.mon]);
    return { ...tinh.comboGiaKenh(c, x.gia_rieng, kenh.cong_pn), ...x, gia_quay: c.gia, gia_le: le.every((g) => g > 0) ? le.reduce((t, g) => t + g, 0) : null };
  });
  // Món bỏ tick ở kênh: bỏ khỏi bảng SAU khi tính giá lẻ của combo (món nằm trong combo vẫn bán theo combo — công tắc của combo quyết)
  ra.ngung = [...await docMonNgung(q, kenh.id)];
  for (const id of ra.ngung) { delete ra.mon[id]; for (const k of Object.keys(ra.co)) if (k.startsWith(`${id}:`)) delete ra.co[k]; }
  return ra;
}

/**
 * Dòng hàng của đơn sàn: giá quầy tra như đơn quầy (traCo / giaBanRieng / dongTopping) → giá kênh; `gia_sua` (đã kiểm) thay giá dòng, ghi người sửa.
 * → { dong, combo } | { loi: { status, body } }. Dòng topping con giữ `cha` (chỉ số dòng cha) như đường quầy.
 * COMBO-1d: combo quy về giá kênh rồi mở bằng moCombo (chia giá, kiểm món đổi, món ngừng bán — như quầy). `gia_sua` của combo = giá mới CẢ combo (gồm
 * chênh, chưa topping), chia lại theo giá lẻ; sổ ghi giá đã sửa, chênh 0. combo = tomTatCombo cho sổ pos_don_combo.
 */
async function dungDong(q, { kenh, items, nguoi }) {
  const rieng = await docGiaRieng(q, kenh.id), ngung = await docMonNgung(q, kenh.id);
  const dong = [];
  const sua = (d, giaSua) => (giaSua === undefined ? d : { ...d, unit_price: giaSua, total_price: giaSua * d.quantity, sua_gia_boi: nguoi });
  const mo = await moCombo(q, items, { layCombo: (id) => layComboKenh(q, kenh, id) });
  if (mo.loi) return { loi: { status: 400, body: mo.loi.code === 'COMBO_KHONG_HOP_LE' ? { ...mo.loi, error: `${mo.loi.error} (${kenh.ten})` } : mo.loi } };
  const suaCb = new Map();   // combo_so → phần chia của giá sửa
  for (const [i, it] of items.filter(laDongCombo).entries()) {
    if (it.gia_sua === undefined) continue;
    const c = mo.combos[i], phan = chiaGiaCombo(it.gia_sua, c.le);
    if (phan.some((v) => !(v >= 1)) || it.gia_sua > GIOI_HAN.GIA_TOI_DA) return { loi: { status: 400, body: { error: `Giá sửa của ${c.ct.ten} quá thấp hoặc quá cao`, code: 'GIA_SUA_SAI' } } };
    suaCb.set(c.so, phan);
    Object.assign(c, { gia: it.gia_sua, chenh: 0, thanh_phan: c.thanh_phan.map((t) => ({ ...t, chenh: 0 })) });
  }
  for (const item of mo.items) {
    const product = item.sx_product_type && item.sx_product_id !== undefined
      ? await q.queryOne('SELECT * FROM pos_products WHERE sx_product_type = ? AND sx_product_id = ? AND is_active = 1', [item.sx_product_type, item.sx_product_id])
      : await q.queryOne('SELECT * FROM pos_products WHERE id = ? AND is_active = 1', [item.product_id]);
    if (!product) return { loi: { status: 400, body: { error: 'Sản phẩm không tồn tại hoặc đã ngừng bán' } } };
    if (Number(product.price) <= 0) return { loi: { status: 400, body: { error: `Sản phẩm ${product.name} chưa có giá bán` } } };
    if (!item.combo_so && ngung.has(Number(product.id))) return { loi: { status: 400, body: { error: `${product.name} không bán trên ${kenh.ten}`, code: 'MON_KHONG_BAN_KENH' } } };
    const sl = Number(item.quantity);
    if (!Number.isInteger(sl) || sl < 1) return { loi: { status: 400, body: { error: `Số lượng của ${product.name} phải là số nguyên từ 1`, code: 'SL_KHONG_HOP_LE' } } };
    const r = item.combo_so ? null : giaBanRieng(product);
    if (r?.loi) return { loi: r.loi };
    const co = await coLy.traCo(q, product, item.co);
    if (co.loi) return { loi: co.loi };
    const giaKenh = item.combo_so ? item.combo_gia : tinh.giaKenhDong({ giaQuay: r ? r.gia : co.gia, coGoc: !co.co_ma || co.co_ma === coLy.CO_GOC,
      giaRieng: rieng.get(Number(product.id)), congPn: kenh.cong_pn });
    dong.push(sua({
      product_id: product.id, product_code: product.code, product_name: coLy.tenCo(product.name, co.co_ten_ngan),
      co_ma: co.co_ma, co_ten: co.co_ten, co_ten_ngan: co.co_ten_ngan, unit: product.unit || 'túi', quantity: sl,
      unit_price: giaKenh, total_price: giaKenh * sl, gia_kenh: giaKenh, sua_gia_boi: null,
      note: item.note ? String(item.note).trim().slice(0, 200) : null, tich_diem: 0,
      ...(item.combo_so ? { combo_so: item.combo_so, combo_ct: item.combo_ct } : {}),
    }, item.combo_so ? suaCb.get(item.combo_so)?.shift() : item.gia_sua));   // moCombo trả món của combo theo đúng thứ tự ô → lấy lần lượt phần chia
    const tp = await dongTopping((sql, a) => q.queryOne(sql, a), { cha: product, ds: item.topping, sl, viTri: dong.length - 1, batDiem: () => false });
    if (tp.loi) return { loi: tp.loi };
    for (const d of tp.dong) {
      const g = tinh.giaKenh(d.unit_price, kenh.cong_pn);
      dong.push({ ...d, unit_price: g, total_price: g * d.quantity, gia_kenh: g, sua_gia_boi: null, tich_diem: 0, ...(item.combo_so ? { combo_so: item.combo_so } : {}) });
    }
  }
  return { dong, combo: tomTatCombo(mo.combos, dong).map((c) => ({ ...c, tich_diem: false })) };   // đơn sàn không tích điểm
}

/**
 * Ghi một đơn sàn TRONG giao dịch `tx` (nơi gọi mở / chốt). don = { kenh, maSan, maSanChuan, tenKhach, giam, dong, combo, tien }.
 * → { order: { id, code, so_bill } } | { loi: { status, body } } | { trung: true } (mã sàn đã có — câu INSERT pos_don_kenh đụng UNIQUE). Hai nhánh sau: nơi gọi rollback.
 */
async function ghiDonSan(tx, { kenh, maSan, maSanChuan, tenKhach, giam, dong, combo = [], tien }, { nguoi, now }) {
  const s = await capSoHoaDon(tx, { kenh: kenh.tien_to, now });
  const soBill = s.kenh + String(s.so).padStart(4, '0');
  const code = `ORD-${s.ngay.replace(/-/g, '')}-${soBill}`;
  const ho = await hoLuc(tx, now);   // DONVI-1a (Q6): đơn sàn theo giờ như đơn quầy
  const kq = await tx.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, discount, total, payment_method,
    cash_amount, transfer_amount, balance_amount, debt_amount, parent_balance_amount, payment_status, tien_hang_diem, san_tra, status, created_by, created_at, ho_id)
    VALUES (?, NULL, ?, ?, 0, ?, 'san', 0, 0, 0, 0, 0, 'paid', 0, ?, 'completed', ?, ?, ?)`,
  [code, tenKhach || kenh.ten, tien.tong_gia_kenh, tien.tong, tien.tong, nguoi, now, ho]);
  const orderId = Number(kq.lastInsertRowid);
  if ((await tx.run('UPDATE pos_so_hoa_don SET order_id = ? WHERE id = ? AND order_id IS NULL', [orderId, s.id])).changes !== 1) {
    throw new Error('KENH-1: số hoá đơn đã gắn đơn khác');
  }
  const idDong = [];
  for (const d of dong) {
    const g = await tx.run(`INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, unit, notes,
      tich_diem, dong_cha_id, co_ma, co_ten, co_ten_ngan, gia_kenh, sua_gia_boi, combo_so) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
    [orderId, d.product_id, d.product_code, d.product_name, d.quantity, d.unit_price, d.total_price, d.unit || 'túi', d.note || null,
      d.cha != null ? idDong[d.cha] : null, d.co_ma ?? null, d.co_ten ?? null, d.co_ten_ngan ?? null, d.gia_kenh, d.sua_gia_boi, d.combo_so ?? null]);
    idDong.push(Number(g.lastInsertRowid));
  }
  await ghiSoCombo(tx, orderId, combo, now);
  try {   // UNIQUE (kenh_id, ma_san_chuan) — chốt chặn trùng mã sàn (hai quầy cùng gõ một mã: giao dịch sau đụng khoá)
    await tx.run(`INSERT INTO pos_don_kenh (order_id, kenh_id, ma_san, ma_san_chuan, ten_khach, tong_gia_kenh, giam_quan, phi_pn, thue_pn, phi, thue,
      du_kien_ve, nguoi, luc) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [orderId, kenh.id, maSan, maSanChuan, tenKhach || null, tien.tong_gia_kenh, giam, kenh.phi_pn, kenh.thue_pn, tien.phi, tien.thue, tien.du_kien_ve, nguoi, now]);
  } catch (e) {
    if (laTrungKhoa(e)) return { trung: true };
    throw e;
  }
  const kho = await banHang.truKhoDon(tx, { orderId, items: dong, nguoi, luc: now });
  if (kho.loi) return { loi: kho.loi };
  return { order: { id: orderId, code, so_bill: soBill } };
}

/** Đơn đã có của một mã sàn (sau khi bị 409) — để báo "đã nhập lúc … (đơn …)". */
const donCuaMaSan = (q, kenhId, maSanChuan) => q.queryOne(`SELECT dk.luc, o.code FROM pos_don_kenh dk JOIN pos_orders o ON o.id = dk.order_id
  WHERE dk.kenh_id = ? AND dk.ma_san_chuan = ?`, [kenhId, maSanChuan]);

// ─── KENH-1b — báo cáo kênh + sổ "sàn đã chuyển" (pos_kenh_chuyen, chỉ thêm) ───
const COT_KENH_BC = 'k.id AS kenh_id, k.ten, k.tien_to, k.mau, k.thu_tu';

/** Đơn sàn tạo trong [tu, den] (ngày VN, theo created_at) — MỘT câu: tiền của dòng pos_don_kenh + dòng sửa giá (số dòng, Σ (giá kênh − giá bán) × SL).
 *  `la_thu` = đơn thử (danhDauThu.sqlKhongThu — một vị từ, không viết cứng mã lý do). `kenhId` null = mọi kênh. */
const donBaoCao = (q, tu, den, kenhId) => q.query(`SELECT ${COT_KENH_BC}, DATE(o.created_at) AS ngay, o.status AS trang_thai,
    CASE WHEN ${sqlKhongThu('o')} THEN 0 ELSE 1 END AS la_thu, o.total AS tong, dk.tong_gia_kenh, dk.giam_quan, dk.phi, dk.thue, dk.du_kien_ve,
    (SELECT COUNT(DISTINCT COALESCE('c' || i.combo_so, i.id)) FROM pos_order_items i WHERE i.order_id = o.id AND i.sua_gia_boi IS NOT NULL) AS sua_dong,
    (SELECT COALESCE(SUM((i.gia_kenh - i.unit_price) * i.quantity), 0) FROM pos_order_items i WHERE i.order_id = o.id AND i.sua_gia_boi IS NOT NULL) AS sua_chenh
  FROM pos_don_kenh dk JOIN pos_orders o ON o.id = dk.order_id JOIN pos_kenh k ON k.id = dk.kenh_id
  WHERE DATE(o.created_at) BETWEEN ? AND ?${kenhId == null ? '' : ' AND dk.kenh_id = ?'} ORDER BY o.created_at, o.id`, kenhId == null ? [tu, den] : [tu, den, kenhId]);

/** Số "sàn đã chuyển" dùng của mỗi (kênh, tuần) có tuan_tu trong [tu, den]: dòng MỚI NHẤT (id lớn nhất) — MỘT câu, cho báo cáo và Đối soát tuần. */
const chuyenTrongKhoang = (q, tu, den, kenhId) => q.query(`SELECT ${COT_KENH_BC}, c.id, c.tuan_tu, c.so_tien, c.ghi_chu, c.nguoi, c.luc
  FROM pos_kenh_chuyen c JOIN pos_kenh k ON k.id = c.kenh_id
  WHERE c.tuan_tu BETWEEN ? AND ?${kenhId == null ? '' : ' AND c.kenh_id = ?'}
    AND c.id = (SELECT MAX(x.id) FROM pos_kenh_chuyen x WHERE x.kenh_id = c.kenh_id AND x.tuan_tu = c.tuan_tu)
  ORDER BY c.tuan_tu, k.thu_tu, k.id`, kenhId == null ? [tu, den] : [tu, den, kenhId]);

/** THÊM một dòng sổ chuyển (sổ chỉ thêm — không hàm sửa / xoá số tiền). Hai đường SQL động đổi CHỮ, không đổi so_tien: xoá tài khoản khách thay SĐT trong
 *  ghi_chu (xoaTaiKhoan CHU_TU_DO — bài thử B26b khoá theo tên bảng); utils/chuanHoaGio (bước 012 + khôi phục bản sao lưu cũ) lấy MỌI bảng từ sqlite_master và
 *  đổi giá trị TEXT đúng dạng giờ đuôi Z sang giờ VN (luc ghi bằng getNow nên không đuôi Z) — B26b dò tên bảng nên không thấy đường này. → dòng vừa ghi. */
async function ghiChuyen(q, { kenhId, tuanTu, soTien, ghiChu, nguoi, luc }) {
  const kq = await q.run('INSERT INTO pos_kenh_chuyen (kenh_id, tuan_tu, so_tien, ghi_chu, nguoi, luc) VALUES (?, ?, ?, ?, ?, ?)',
    [kenhId, tuanTu, soTien, ghiChu, nguoi, luc]);
  return { id: Number(kq.lastInsertRowid), kenh_id: kenhId, tuan_tu: tuanTu, so_tien: soTien, ghi_chu: ghiChu, nguoi, luc };
}

module.exports = { COT_KENH, laDonKenh, docKenh, dsKenh, docGiaRieng, comboChung, bangGia, docBanSan, ghiBanSan, dungDong, ghiDonSan, donCuaMaSan, donBaoCao, chuyenTrongKhoang, ghiChuyen };
