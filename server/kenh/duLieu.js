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
const { laDongCombo } = require('../utils/combo');   // COMBO-1a: MỘT vị từ "là dòng combo"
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

/**
 * Bảng giá kênh để HIỂN THỊ (máy chủ tính lại lúc ghi đơn): { mon: { id: giá dòng cỡ Thường / bán riêng }, co: { 'id:cỡ': giá }, tp: { id: giá topping trong ly },
 * rieng: { id: giá riêng } }. Món chưa có giá (giá ≤ 0, topping không bán riêng) không có trong `mon` — quầy cũng không bán được.
 */
async function bangGia(q, kenh) {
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
  return ra;
}

/**
 * Dòng hàng của đơn sàn: giá quầy tra như đơn quầy (traCo / giaBanRieng / dongTopping) → giá kênh; `gia_sua` (đã kiểm) thay giá dòng, ghi người sửa.
 * → { dong } | { loi: { status, body } }. Dòng topping con giữ `cha` (chỉ số dòng cha) như đường quầy.
 */
async function dungDong(q, { kenh, items, nguoi }) {
  const rieng = await docGiaRieng(q, kenh.id);
  const dong = [];
  const sua = (d, giaSua) => (giaSua === undefined ? d : { ...d, unit_price: giaSua, total_price: giaSua * d.quantity, sua_gia_boi: nguoi });
  for (const item of items) {
    // COMBO-1a (Q14, chủ quán 26.12): combo bán trên sàn ở việc COMBO-1d — tới đó đơn sàn gửi combo bị từ chối rõ, không bán lẻ ngầm từng món.
    if (laDongCombo(item)) return { loi: { status: 400, body: { error: 'Combo chưa bán được trên sàn — nhập từng món', code: 'COMBO_KHONG_HOP_LE' } } };
    const product = item.sx_product_type && item.sx_product_id !== undefined
      ? await q.queryOne('SELECT * FROM pos_products WHERE sx_product_type = ? AND sx_product_id = ? AND is_active = 1', [item.sx_product_type, item.sx_product_id])
      : await q.queryOne('SELECT * FROM pos_products WHERE id = ? AND is_active = 1', [item.product_id]);
    if (!product) return { loi: { status: 400, body: { error: 'Sản phẩm không tồn tại hoặc đã ngừng bán' } } };
    if (Number(product.price) <= 0) return { loi: { status: 400, body: { error: `Sản phẩm ${product.name} chưa có giá bán` } } };
    const sl = Number(item.quantity);
    if (!Number.isInteger(sl) || sl < 1) return { loi: { status: 400, body: { error: `Số lượng của ${product.name} phải là số nguyên từ 1`, code: 'SL_KHONG_HOP_LE' } } };
    const r = giaBanRieng(product);
    if (r?.loi) return { loi: r.loi };
    const co = await coLy.traCo(q, product, item.co);
    if (co.loi) return { loi: co.loi };
    const giaKenh = tinh.giaKenhDong({ giaQuay: r ? r.gia : co.gia, coGoc: !co.co_ma || co.co_ma === coLy.CO_GOC,
      giaRieng: rieng.get(Number(product.id)), congPn: kenh.cong_pn });
    dong.push(sua({
      product_id: product.id, product_code: product.code, product_name: coLy.tenCo(product.name, co.co_ten_ngan),
      co_ma: co.co_ma, co_ten: co.co_ten, co_ten_ngan: co.co_ten_ngan, unit: product.unit || 'túi', quantity: sl,
      unit_price: giaKenh, total_price: giaKenh * sl, gia_kenh: giaKenh, sua_gia_boi: null,
      note: item.note ? String(item.note).trim().slice(0, 200) : null, tich_diem: 0,
    }, item.gia_sua));
    const tp = await dongTopping((sql, a) => q.queryOne(sql, a), { cha: product, ds: item.topping, sl, viTri: dong.length - 1, batDiem: () => false });
    if (tp.loi) return { loi: tp.loi };
    for (const d of tp.dong) {
      const g = tinh.giaKenh(d.unit_price, kenh.cong_pn);
      dong.push({ ...d, unit_price: g, total_price: g * d.quantity, gia_kenh: g, sua_gia_boi: null, tich_diem: 0 });
    }
  }
  return { dong };
}

/**
 * Ghi một đơn sàn TRONG giao dịch `tx` (nơi gọi mở / chốt). don = { kenh, maSan, maSanChuan, tenKhach, giam, dong, tien }.
 * → { order: { id, code, so_bill } } | { loi: { status, body } } | { trung: true } (mã sàn đã có — câu INSERT pos_don_kenh đụng UNIQUE). Hai nhánh sau: nơi gọi rollback.
 */
async function ghiDonSan(tx, { kenh, maSan, maSanChuan, tenKhach, giam, dong, tien }, { nguoi, now }) {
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
      tich_diem, dong_cha_id, co_ma, co_ten, co_ten_ngan, gia_kenh, sua_gia_boi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)`,
    [orderId, d.product_id, d.product_code, d.product_name, d.quantity, d.unit_price, d.total_price, d.unit || 'túi', d.note || null,
      d.cha != null ? idDong[d.cha] : null, d.co_ma ?? null, d.co_ten ?? null, d.co_ten_ngan ?? null, d.gia_kenh, d.sua_gia_boi]);
    idDong.push(Number(g.lastInsertRowid));
  }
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
    (SELECT COUNT(*) FROM pos_order_items i WHERE i.order_id = o.id AND i.sua_gia_boi IS NOT NULL) AS sua_dong,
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

module.exports = { COT_KENH, laDonKenh, docKenh, dsKenh, docGiaRieng, bangGia, dungDong, ghiDonSan, donCuaMaSan, donBaoCao, chuyenTrongKhoang, ghiChuyen };
