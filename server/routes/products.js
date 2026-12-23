// =====================================================
// SỬA FILE: pos-system/server/routes/products.js
// 
// VẤN ĐỀ: Giá bị link nhầm vì id trùng (juice id=1, tea id=1)
// GIẢI PHÁP: Dùng composite key: sx_product_type + sx_product_id
// =====================================================

const express = require('express');
const { query, queryOne, run } = require('../database');
const { authenticate, authenticateServiceOrUser, checkPermission, loiMayChu } = require('../middleware/auth');
const { getNow, addDaysToDateString } = require('../utils/helpers');
const { COT_THONG_TIN, TOI_DA_NHAN_MON, chuanThongTin, docThongTin } = require('../utils/thongTinMon');
const { trongGiaoDich, loiGhi } = require('./wallets');
const { tonMenu } = require('../kho/banHang');
const crypto = require('crypto');
const { GIOI_HAN_ANH, GIOI_HAN_ANH_NGUYEN_LIEU, DO_DAI_PHIEN_BAN, CACHE_ANH, duongAnh, docAnhMon, loaiAnh } = require('../utils/anhMon');   // ANH-MON-1
const nhuCau = require('../utils/nhuCau');   // NHU-CAU-1: danh sách nhu cầu là dữ liệu
const nhanMon = require('../utils/nhanMon');   // NHAN-MON-1: nhãn món — danh sách + MỘT hàm quyết nhãn (quầy nhan_hien, App nhan)
const anhThe = require('../utils/anhThe');   // ANH-THE-1: ảnh nhóm món
const { docToiDaPhan, docDs, laTopping, MA_NHOM_CO_DINH, MA_NHOM_GOC } = require('../utils/topping');   // TOPPING-1 · KHO-MON-1
const mon = require('../kho/mon');   // KHO-MON-1: luật ghi món MỘT chỗ (route này và đường gộp /kho/mon gọi cùng hàm)
const { docDotNgay } = require('../utils/dotGiam');   // GIAM-DOT-1: đợt đang chạy theo kênh (DIEM-HESO-3: + đợt nhân điểm, cùng câu)
const { giaHangMon, giaCacHang } = require('../utils/giaHang');   // GIAM-DOT-1: giá đợt — cùng hàm với đơn
const nk = require('../utils/nhatKyCaiDat');   // NHATKY-CAIDAT-1
// Nhật ký Cài đặt của cửa món / nhóm: ảnh chụp chung (kho/mon.js nkMon); nhóm món cả bảng, mọi cột (`*`: cột thêm ở bước sau — vd % lệch — tự có mặt);
// thông tin App và ảnh món theo một món.
const NK_NHOM = { cua: 'nhom_mon', man: 'Kho › Nhóm món', chup: (tx) => nk.chupDong(tx,
  "SELECT 'nhom:' || ma AS _id, ten AS _ten, * FROM pos_nhom_mon") };
const nkThongTin = (loai, ma) => ({ cua: 'thong_tin_mon', man: 'Kho › Thông tin món (App)', chup: (tx) => nk.chupDong(tx,
  `SELECT 'mon:' || id AS _id, name AS _ten, ${COT_THONG_TIN.join(', ')} FROM pos_products WHERE sx_product_type = ? AND sx_product_id = ?`, [loai, ma]) });
const nkAnhMon = (id) => ({ cua: 'anh_mon', man: 'Kho › Món', chup: async (tx) => ({ [`mon:${id}`]: {
  ten: `Ảnh món ${(await tx.queryOne('SELECT name FROM pos_products WHERE id = ?', [id]))?.name ?? id}`,
  cot: { phien_ban: (await tx.queryOne('SELECT phien_ban FROM pos_anh_mon WHERE product_id = ?', [id]))?.phien_ban ?? null } } }) });
const { docCoMon } = require('../utils/coLy');   // CO-LY-1

const router = express.Router();
router.use('/co-ly', require('./co-ly'));   // CO-LY-1: Cài đặt › Cỡ ly — trước mọi route /:id

/**
 * GET /api/pos/products
 * KHO-3a: danh sách món từ pos_products (POS chủ động hoàn toàn — không gọi SX), số trên menu từ kho POS.
 */
// POS-1: endpoint này cho phép CẢ người dùng (JWT) LẪN worker web (X-Service-Key, chỉ đọc).
router.get('/', authenticateServiceOrUser, xuLyMenu);
async function xuLyMenu(req, res) {
  try {
    res.json(await layMenuQuay(req.query.category));
  } catch (err) {
    console.error('Error in GET /products:', err);
    res.status(500).json({ error: err.message });
  }
}

// KH-API-1: danh sách món ĐÚNG như quầy thấy — /api/kh/menu, màn khách, đơn App gọi CÙNG hàm. KHO-3a: nguồn DUY NHẤT pos_products đang bán
// (thứ tự sort_order, giá POS); số từ kho POS (kho/banHang.js tonMenu — đã trừ phần đang giữ cho phiên chờ trả). Không bịa số: chưa công thức → null.
// ton_cu / ton_luc giữ trường (hợp đồng /api/kh) nhưng không còn "tồn gần nhất của SX": false / null. Cột ton_gan_nhat / ton_luc giữ trong CSDL.
// NHOM-MON-1: nhóm món = pos_nhom_mon (mã = category). cho: 'quay' | 'app' → chỉ món của nhóm bật công tắc đó; KHÔNG truyền = mọi món (Cài đặt, Kho,
// quang-cao.js cần thấy hết). Món chưa thuộc nhóm nào (category '' / mã lạ) coi như hiện cả hai chỗ — giữ hành vi cũ.
const THU_TU_CHUA_NHOM = 9999;
async function layMenuQuay(category, cho) {
  const ds = await query(
    `SELECT p.*, g.ten AS nhom_ten, g.thu_tu AS nhom_thu_tu, COALESCE(g.hien_quay, 1) AS nhom_hien_quay, COALESCE(g.hien_app, 1) AS nhom_hien_app
     FROM pos_products p LEFT JOIN pos_nhom_mon g ON g.ma = p.category
     WHERE p.is_active = 1${category ? ' AND p.category = ?' : ''} ORDER BY p.sort_order, p.name`,
    category ? [category] : []
  );
  const kho = await tonMenu({ query, queryOne }, getNow(), { theoCongTac: true });   // BAN-THU-1: công tắc "Bán không kiểm kho"
  const anhMon = await docAnhMon({ query });   // ANH-MON-1: đường dẫn ảnh (null nếu chưa có / kho ảnh hỏng)
  // TOPPING-1: topping của món = id trong topping_cho_mon CÒN là topping đang bán (bỏ cờ / ngừng bán → tự rơi khỏi danh sách).
  const dsTopping = new Set((await query('SELECT id FROM pos_products WHERE is_active = 1 AND la_topping = 1')).map((r) => Number(r.id)));
  const toiDaPhan = await docToiDaPhan(queryOne);   // TOPPING-2: theo Cài đặt (đọc MỘT lần cho cả menu)
  const dotNgay = await docDotNgay({ query }, getNow().slice(0, 10), cho === 'app' ? 'app' : 'quay');   // GIAM-DOT-1: kênh App chỉ khi cho = 'app'
  const dotMon = dotNgay.gia;
  const nhanCua = await nhanMon.choMenu({ query, queryOne });   // NHAN-MON-1: đọc danh sách nhãn MỘT lần cho cả menu
  const coMon = await docCoMon({ query, queryOne }, ds);   // CO-LY-1: món nhiều cỡ → co[] (gốc đầu); món một cỡ → null. Hệ số không ra menu
  return ds.filter((p) => !cho || Number(cho === 'app' ? p.nhom_hien_app : p.nhom_hien_quay) === 1).map((p) => {
    const k = kho.get(p.id) || { stock_quantity: null, khong_quan_kho: false, chua_cong_thuc: true };
    const dot = dotMon.get(Number(p.id)) || null;
    return {
      ...p,
      unique_id: `${p.sx_product_type}_${p.sx_product_id}`,
      anh: anhMon.get(p.id) ?? null,
      // POS-TONCU-v1: thiếu giá thì null, không 0 (?? giữ giá 0 thật). KHO-3a: món chưa công thức không bán được (quầy hiện mờ, App không thấy).
      price: p.price ?? null,
      sellable: typeof p.price === 'number' && p.price > 0 && !k.chua_cong_thuc,
      is_special_group: !!p.is_special_group,
      nhom_ten: p.nhom_ten ?? p.category ?? '',
      nhom_thu_tu: p.nhom_thu_tu ?? THU_TU_CHUA_NHOM,
      nhom_hien_quay: Number(p.nhom_hien_quay),
      nhom_hien_app: Number(p.nhom_hien_app),
      ...docThongTin(p), // KH-SP-1 · THONG-TIN-MON-1: thông tin món cho khách (cả giới thiệu dài, link video) · NHAN-MON-1: nhan[] = id đã tích
      nhan_hien: nhanCua(p),   // NHAN-MON-1: chip ở màn Bán hàng = [{ id, ma, ten, mau, mau_chu }] (App: kh/index.js monKhach — bỏ id)
      stock_quantity: k.stock_quantity,
      khong_quan_kho: k.khong_quan_kho,
      chua_cong_thuc: k.chua_cong_thuc,
      ton_cu: false,
      ton_luc: null,
      unit: p.unit || 'túi',
      is_active: 1,
      la_topping: laTopping(p), gia_ban_rieng: p.gia_ban_rieng ?? null, ghi_chu_nhanh: laTopping(p) ? [] : docDs(p.ghi_chu_nhanh),   // topping không ghi chú (cùng App)
      topping: laTopping(p) ? [] : docDs(p.topping_cho_mon).map(Number).filter((id) => dsTopping.has(id)), topping_cho_mon: undefined,
      topping_toi_da_phan: toiDaPhan,
      dot, gia_dot: dot && p.price > 0 ? giaHangMon(p.price, 0, dot) : null,   // GIAM-DOT-1: { id, ten, pt, cong_hang, den } của đợt đang chạy + giá sau đợt (trước hạng)
      // DIEM-HESO-3: đợt nhân điểm kênh App { id, ten, he_so, den } | null — CHỈ menu App (kh/index.js nhan_diem_dot); menu quầy không thêm khoá (màn Bán hàng không nhãn)
      ...(cho === 'app' ? { dot_diem: dotNgay.diem.get(Number(p.id)) || null } : {}),
      co: coMon.has(p.id) ? coMon.get(p.id).map(({ ma, ten, ten_ngan, gia }) => ({ ma, ten, ten_ngan, gia })) : null,
    };
  });
}

// ── KHO-3a A4: quản lý món trong POS (tên, nhóm, đơn vị, thứ tự, ẩn / hiện). Giá: PUT /price. Kiểu, công thức: Kho › Món & công thức (chủ quán). ──
// KHO-MON-1: thân kiểm + ghi nằm ở kho/mon.js (kiemMon / ghiMon / taoMon) — đường gộp /kho/mon dùng CÙNG hàm; la_topping máy chủ tự đặt theo nhóm.
const traLoi = (res, l) => res.status(l[0]).json(l[1]);

/** POST /api/pos/products — món MỚI, không cần khoá SX: khoá (LOAI_MON_POS, id), mã POS<id>, cùng giao dịch. */
router.post('/', authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  try {
    const kq = await nk.ghi(req, mon.nkMon('san_pham'), (tx) => mon.taoMon(tx, req.body || {}));
    if (kq.loi) return traLoi(res, kq.loi);
    res.json({ success: true, product: await queryOne('SELECT * FROM pos_products WHERE id = ?', [kq.id]) });
  } catch (err) { loiGhi(res, err); }
});

/** PUT /api/pos/products/:id — sửa tên, nhóm, đơn vị, thứ tự, đang bán, topping, ghi chú. Không có đường xoá cứng (món đã có đơn giữ lịch sử) — XOA-MON-1 xoá MỀM ở dưới.
 *  Đổi nhóm làm topping RA / VÀO nhóm Topping khi đang dùng → 409 CAN_XAC_NHAN; gửi lại kèm xac_nhan_go: true (kho/mon.js ghiMon). */
router.put('/:id', (req, res, next) => (/^\d+$/.test(req.params.id) ? next() : next('route')), authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  const b = req.body || {};
  const k = mon.kiemMon(b);
  if (k.loi) return traLoi(res, k.loi);
  if (!Object.keys(k.doi).length && !k.boTopping) return res.status(400).json({ error: 'Thông tin món không hợp lệ', code: 'YEU_CAU_KHONG_HOP_LE' });
  try {
    const id = Number(req.params.id);
    const kq = await nk.ghi(req, mon.nkMon('san_pham'), (tx) => mon.ghiMon(tx, id, k, b.xac_nhan_go === true));
    if (kq.loi) return traLoi(res, kq.loi);
    res.json({ success: true, product: monDaLuu(await queryOne('SELECT * FROM pos_products WHERE id = ?', [id])) });
  } catch (err) { loiGhi(res, err); }
});

/** TOPPING-1: dòng món trả về màn cài đặt — hai cột JSON đọc thành mảng. */
const monDaLuu = (p) => p && { ...p, ghi_chu_nhanh: p.ghi_chu_nhanh == null ? null : docDs(p.ghi_chu_nhanh), topping_cho_mon: docDs(p.topping_cho_mon).map(Number) };

/** POST /api/pos/products/:id/chep-nhom — TOPPING-1 B3: chép topping + ghi chú nhanh của món này cho mọi món thường đang bán CÙNG nhóm (một giao dịch). */
router.post('/:id/chep-nhom', (req, res, next) => (/^\d+$/.test(req.params.id) ? next() : next('route')), authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const kq = await nk.ghi(req, mon.nkMon('chep_nhom'), async (tx) => {
      const p = await tx.queryOne('SELECT * FROM pos_products WHERE id = ? AND is_active = 1', [id]);
      if (!p || laTopping(p)) return { huy: true };
      const r = await tx.run(`UPDATE pos_products SET topping_cho_mon = ?, ghi_chu_nhanh = ?, updated_at = ? WHERE category = ? AND is_active = 1 AND id <> ?
        AND COALESCE(la_topping, 0) = 0`, [p.topping_cho_mon ?? null, p.ghi_chu_nhanh ?? null, getNow(), p.category, id]);
      return { so_mon: r.changes };
    });
    if (kq.huy) return res.status(404).json({ error: 'Không thấy món (hoặc là topping)', code: 'KHONG_THAY' });
    res.json({ success: true, so_mon: kq.so_mon });
  } catch (err) { loiGhi(res, err); }
});

// XOA-MON-1: POST /:id/xoa · /:id/khoi-phuc — xoá MỀM / khôi phục món, cùng quyền với sửa món; luật ở kho/mon.js (xoá nhóm kèm món gọi CÙNG xoaMon).
const viecMon = (lam) => [(req, res, next) => (/^\d+$/.test(req.params.id) ? next() : next('route')), authenticate, checkPermission('manage_settings'), async (req, res) => {   // ghép QUYEN-RA-1: xoá / khôi phục món GIỮ manage_settings như XOA-MON-1 (chủ quán chưa quyết đổi — Phát hiện)
  try {
    const kq = await trongGiaoDich((tx) => lam(tx, Number(req.params.id), { nguoi: req.user.username, luc: getNow() }));
    if (kq.loi) return traLoi(res, kq.loi);
    res.json({ success: true });
  } catch (err) { loiGhi(res, err); }
}];
router.post('/:id/xoa', ...viecMon(mon.xoaMon));
router.post('/:id/khoi-phuc', ...viecMon(mon.khoiPhucMon));

/**
 * PUT /api/pos/products/price
 * Cập nhật giá bán - SỬA: dùng composite key
 */
router.put('/price', authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  try {
    const { sx_product_type, sx_product_id, price } = req.body;

    if (!sx_product_type || sx_product_id === undefined || price === undefined || price < 0) {
      return res.status(400).json({ error: 'Thiếu thông tin hoặc giá không hợp lệ' });
    }

    // Kiểm tra sản phẩm đã tồn tại chưa
    const existing = await queryOne(
      'SELECT id FROM pos_products WHERE sx_product_type = ? AND sx_product_id = ?',
      [sx_product_type, sx_product_id]
    );

    await nk.ghi(req, mon.nkMon('gia_mon', 'Kho › Giá bán', null, mon.locKhoaSx([{ sx_product_type, sx_product_id }])), (tx) => (existing
      ? mon.ghiGia(tx, { sx_product_type, sx_product_id }, price)   // KHO-MON-1: hàm giá dùng chung với đường gộp /kho/mon
      // Insert mới
      : tx.run(
        `INSERT INTO pos_products (code, name, category, sx_product_type, sx_product_id, price, unit, is_active, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [
          `${sx_product_type === 'tea' ? 'TEA' : 'CT'}${sx_product_id}`,
          'Từ SX',
          sx_product_type === 'tea' ? 'tea' : 'juice',
          sx_product_type,
          sx_product_id,
          price,
          sx_product_type === 'tea' ? 'gói' : 'túi',
          getNow(), getNow()
        ]
      )));

    res.json({ success: true, price, sx_product_type, sx_product_id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/pos/products/batch/prices
 * Cập nhật giá hàng loạt
 */
router.put('/batch/prices', authenticate, checkPermission('sua_mon_gia'), nk.choKhoiPhuc('gia_loat'), async (req, res) => {
  try {
    const { products } = req.body;

    if (!Array.isArray(products)) {
      return res.status(400).json({ error: 'Invalid products data' });
    }

    let updated = 0;   // NHATKY-CAIDAT-1: cả lượt MỘT giao dịch cùng nhật ký (cửa K 'gia_loat' — khôi phục giá từng món)
    await nk.ghi(req, mon.nkMon('gia_loat', 'Kho › Giá bán', null, mon.locKhoaSx(products.filter((p) => p && typeof p === 'object'), req.khoiPhuc?.doi_tuong)), async (tx) => { for (const p of products) {
      if (p.sx_product_type && p.sx_product_id !== undefined && p.price !== undefined) {
        const existing = await tx.queryOne(
          'SELECT id FROM pos_products WHERE sx_product_type = ? AND sx_product_id = ?',
          [p.sx_product_type, p.sx_product_id]
        );

        if (existing) {
          await tx.run(
            'UPDATE pos_products SET price = ?, is_special_group = ?, updated_at = ? WHERE sx_product_type = ? AND sx_product_id = ?',
            [p.price, p.is_special_group ? 1 : 0, getNow(), p.sx_product_type, p.sx_product_id]
          );
        } else {
          await tx.run(
            `INSERT INTO pos_products (code, name, category, sx_product_type, sx_product_id, price, unit, is_active, is_special_group, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
            [
              p.code || `${p.sx_product_type === 'tea' ? 'TEA' : 'CT'}${p.sx_product_id}`,
              p.name || 'Từ SX',
              p.sx_product_type === 'tea' ? 'tea' : 'juice',
              p.sx_product_type,
              p.sx_product_id,
              p.price,
              p.sx_product_type === 'tea' ? 'gói' : 'túi',
              p.is_special_group ? 1 : 0,
              getNow()
            ]
          );
        }
        updated++;
      }
    } });

    res.json({ success: true, updated });
  } catch (err) {
    if (nk.traLoi(res, err)) return;
    res.status(500).json({ error: err.message });
  }
});

// Tên / mã món do giao diện gửi kèm (lấy từ SX) — chỉ dùng khi PHẢI tạo hàng mới, để hoá đơn không in "Từ SX".
const tenHopLe = (v) => (typeof v === 'string' && v.trim() && [...v.trim()].length <= 100 ? v.trim() : null);

const LOI_THONG_TIN = {
  MA_KHONG_HOP_LE: 'Nhu cầu hoặc thể chất có mã không hợp lệ',
  QUA_DAI: 'Mô tả, công dụng, thành phần, giới thiệu hoặc link video dài quá giới hạn',
  YOUTUBE_SAI: 'Link video phải là link https của YouTube (youtube.com hoặc youtu.be)',   // THONG-TIN-MON-1
  QUA_NHIEU_NHAN: `Mỗi món tối đa ${TOI_DA_NHAN_MON} nhãn`,   // NHAN-MON-1
  NHAN_SAI: 'Có nhãn món không còn trong danh sách — tải lại trang rồi tích lại',
  YEU_CAU_KHONG_HOP_LE: 'Thông tin món không hợp lệ',
};

/**
 * PUT /api/pos/products/thong-tin  (KH-SP-1)
 * Ghi thông tin món cho khách: nhu_cau[], the_chat[], mo_ta, cong_dung, thanh_phan, gioi_thieu, youtube (THONG-TIN-MON-1), nhan[] (NHAN-MON-1: id nhãn, tối đa 2)
 * — trường nào có khoá thì ghi, rỗng = xoá.
 * Món chưa có hàng trong pos_products (chưa đặt giá) vẫn nhập được: tạo hàng giá 0 (chưa bán được, như đồng bộ SX), mang `name` / `code` gửi kèm.
 */
router.put('/thong-tin', authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  try {
    const b = req.body || {};
    const { sx_product_type: loai, sx_product_id: ma } = b;
    if (!loai || typeof loai !== 'string' || ma === undefined || ma === null || ma === '') {
      return res.status(400).json({ error: 'Thiếu thông tin món', code: 'YEU_CAU_KHONG_HOP_LE' });
    }
    // NHU-CAU-1: mã nhu cầu theo bảng (mã ẩn vẫn nhận — món giữ tick). NHAN-MON-1: id nhãn theo bảng — chỉ đọc khi có khoá `nhan` (App / màn cũ không gửi).
    const kq = chuanThongTin(b, await nhuCau.dsMa({ query }), 'nhan' in b ? await nhanMon.dsId({ query }) : []);
    if (kq.loi) return res.status(400).json({ error: LOI_THONG_TIN[kq.loi], code: kq.loi });
    const cot = Object.keys(kq.doi);
    if (!cot.length) return res.status(400).json({ error: LOI_THONG_TIN.YEU_CAU_KHONG_HOP_LE, code: 'YEU_CAU_KHONG_HOP_LE' });

    const bayGio = getNow();
    const gia = [...cot.map((c) => kq.doi[c]), bayGio];
    await nk.ghi(req, nkThongTin(loai, ma), async (tx) => {
    const sua = await tx.run(
      `UPDATE pos_products SET ${cot.map((c) => `${c} = ?`).join(', ')}, updated_at = ? WHERE sx_product_type = ? AND sx_product_id = ?`,
      [...gia, loai, ma],
    );
    if (!sua.changes) {
      await tx.run(
        `INSERT INTO pos_products (code, name, category, sx_product_type, sx_product_id, price, unit, is_active, created_at, updated_at, ${cot.join(', ')})
         VALUES (?, ?, ?, ?, ?, 0, ?, 1, ?, ?, ${cot.map(() => '?').join(', ')})`,
        [tenHopLe(b.code) || `${loai === 'tea' ? 'TEA' : 'CT'}${ma}`, tenHopLe(b.name) || 'Từ SX', loai === 'tea' ? 'tea' : 'juice', loai, ma, loai === 'tea' ? 'gói' : 'túi',
          bayGio, bayGio, ...cot.map((c) => kq.doi[c])],
      );
    }
    });
    const hang = await queryOne('SELECT * FROM pos_products WHERE sx_product_type = ? AND sx_product_id = ?', [loai, ma]);
    res.json({ success: true, sx_product_type: loai, sx_product_id: ma, ...docThongTin(hang) });
  } catch (err) { loiGhi(res, err); }   // KHO-CHAM-1 (K4): câu ghi mất kết nối / quá hạn → 503 lời GHI
});

// ── NHOM-MON-1: nhóm món (pos_nhom_mon) — MỘT danh sách cho quầy, App KH, Kho. Mã nhóm = pos_products.category, KHÔNG đổi được; chỉ tên, thứ tự, hai công tắc. ──
// Nhóm gốc (MA_NHOM_GOC, utils/topping.js): đường chép món từ SX (/price, /batch/prices, /thong-tin ở trên) gán đúng hai mã này → không xoá được (vẫn đổi tên được).
// KHO-MON-1: nhóm CỐ ĐỊNH (MA_NHOM_CO_DINH = Topping) chặt hơn: không xoá / đổi tên / đổi mã / tắt công tắc → 409 NHOM_CO_DINH; chỉ đổi thứ tự + % lệch.
const loiCoDinh = (res) => loiNhom(res, 409, 'NHOM_CO_DINH', 'Nhóm Topping là nhóm cố định — chỉ đổi được thứ tự và % lệch');
const { soKhongAm } = require('../kho/tinh');   // một hàm với tồn tối thiểu của Kho
const tenNhom = (v) => (typeof v === 'string' && v.trim() && [...v.trim()].length <= 40 ? v.trim().replace(/\s+/g, ' ') : null);
const loiNhom = (res, status, code, error) => res.status(status).json({ error, code });
const nhomTheoMa = (csdl, ma) => csdl.queryOne('SELECT * FROM pos_nhom_mon WHERE ma = ?', [ma]);
const tenNhomTrung = async (csdl, ten, boMa = '') => !!(await csdl.queryOne('SELECT 1 AS co FROM pos_nhom_mon WHERE ten = ? AND ma <> ?', [ten, boMa]));

// Danh sách đúng thứ tự — mọi người đăng nhập đọc được (quầy vẽ tab, Kho vẽ ô chọn).
router.get('/nhom', authenticate, async (req, res) => {
  try {
    const [ds, oCoDinh] = await Promise.all([   // ANH-APP-1: nhóm và ảnh ô cố định đọc CÙNG lượt
      query('SELECT id, ma, ten, thu_tu, hien_quay, hien_app FROM pos_nhom_mon ORDER BY thu_tu, id').then((r) => anhThe.kemAnh({ query }, 'nhom', r)),   // ANH-THE-1: `anh` (không lộ id)
      anhThe.anhOCoDinh({ query })]);   // ANH-APP-1 · ANH-O-2: ảnh 8 ô cố định (Tất cả · Nạp tiền · Thẻ thành viên + 5 nhóm Menu App) — màn Bán hàng vẽ, Cài đặt sửa
    res.json({ success: true, data: ds.map(({ id, ...g }) => ({ ...g, co_dinh: MA_NHOM_CO_DINH.includes(g.ma) })),   // GON-MENU-1 B5: màn không chép mã nhóm cố định
      o_co_dinh: oCoDinh });
  } catch (err) { loiGhi(res, err); }
});

// GON-MENU-1 B6: số PHẦN đã bán 30 ngày gần nhất (hôm nay + 29 ngày trước, giờ VN) của từng nhóm — theo nhóm HIỆN TẠI của món, mọi món kể cả món ẩn;
// đơn huỷ / hoàn hết không tính. Chỉ ĐỌC; màn tự xếp rồi lưu bằng PUT /nhom-thu-tu. Cùng quyền với PUT /nhom-thu-tu.
const SO_NGAY_BAN_CHAY = 30;
router.get('/nhom/ban-chay', authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  try {
    const tuNgay = addDaysToDateString(getNow().slice(0, 10), 1 - SO_NGAY_BAN_CHAY);
    const ds = await query(`SELECT g.ma, COALESCE(SUM(oi.quantity), 0) AS so_phan
      FROM pos_nhom_mon g
      LEFT JOIN pos_products p ON p.category = g.ma
      LEFT JOIN pos_order_items oi ON oi.product_id = p.id AND oi.order_id IN
        (SELECT o.id FROM pos_orders o WHERE o.status NOT IN ('cancelled', 'refunded') AND DATE(o.created_at) >= ?)
      GROUP BY g.ma ORDER BY g.thu_tu, g.id`, [tuNgay]);
    res.json({ success: true, tu_ngay: tuNgay, data: ds.map((g) => ({ ma: g.ma, so_phan: Number(g.so_phan) })) });
  } catch (err) { loiGhi(res, err); }
});

// Xem trước "khách thấy trên App": CÙNG hàm menuApp với /api/kh/menu và đơn App (không phép lọc thứ hai) — chỉ thêm chữ ngắn gọn để vẽ.
router.get('/nhom/xem-truoc', authenticate, async (req, res) => {
  try {
    const ds = (await menuApp()).filter((p) => p.sellable);
    res.json({ success: true, data: ds.map((p) => ({ ma: p.unique_id, ten: p.name, nhom: p.category, nhom_ten: p.nhom_ten, nhom_thu_tu: p.nhom_thu_tu })) });
  } catch (err) { loiGhi(res, err); }
});

router.post('/nhom', authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  const ten = tenNhom((req.body || {}).ten);
  if (!ten) return loiNhom(res, 400, 'TEN_KHONG_HOP_LE', 'Tên nhóm từ 1 tới 40 ký tự');
  try {
    const kq = await nk.ghi(req, NK_NHOM, async (tx) => {
      if (await tenNhomTrung(tx, ten)) return { huy: true, trung: true };
      const ma = `nm_${Math.random().toString(36).slice(2, 8)}`;
      const max = await tx.queryOne('SELECT COALESCE(MAX(thu_tu), 0) AS m FROM pos_nhom_mon');
      await tx.run('INSERT INTO pos_nhom_mon (ma, ten, thu_tu, tao_luc) VALUES (?, ?, ?, ?)', [ma, ten, Number(max.m) + 1, getNow()]);
      return { nhom: await nhomTheoMa(tx, ma) };
    });
    if (kq.trung) return loiNhom(res, 400, 'TEN_TRUNG', 'Đã có nhóm cùng tên');
    res.json({ success: true, nhom: kq.nhom });
  } catch (err) { loiGhi(res, err); }
});

// Sắp xếp: gửi CẢ danh sách mã theo thứ tự mới; thiếu / thừa / trùng mã → 400, không đổi gì. TRƯỚC `/nhom/:ma` (khác đường, tránh nhầm).
router.put('/nhom-thu-tu', authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  const ma = (req.body || {}).ma;
  if (!Array.isArray(ma) || ma.some((m) => typeof m !== 'string')) return loiNhom(res, 400, 'YEU_CAU_KHONG_HOP_LE', 'Danh sách mã nhóm không hợp lệ');
  try {
    const kq = await nk.ghi(req, NK_NHOM, async (tx) => {
      const co = (await tx.query('SELECT ma FROM pos_nhom_mon')).map((r) => r.ma);
      if (new Set(ma).size !== ma.length || ma.length !== co.length || !ma.every((m) => co.includes(m))) return { huy: true, sai: true };
      for (let i = 0; i < ma.length; i++) await tx.run('UPDATE pos_nhom_mon SET thu_tu = ? WHERE ma = ?', [i + 1, ma[i]]);
      return {};
    });
    if (kq.sai) return loiNhom(res, 400, 'YEU_CAU_KHONG_HOP_LE', 'Danh sách mã nhóm phải đủ, không trùng');
    res.json({ success: true });
  } catch (err) { loiGhi(res, err); }
});

// KHO-MON-1 C4: sắp thứ tự MÓN trong một nhóm — gửi ĐỦ mọi món CHƯA XOÁ của nhóm (cả món ẩn; XOA-MON-1: màn Kho không còn thấy món đã xoá); thiếu / thừa / trùng → 400. Ghi sort_order 1..n (quầy / App
// xếp theo sort_order trước — layMenuQuay). Cùng khuôn /nhom-thu-tu.
router.put('/nhom/:ma/thu-tu-mon', authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  const id = (req.body || {}).id;
  if (!Array.isArray(id) || id.some((x) => !Number.isInteger(x))) return loiNhom(res, 400, 'YEU_CAU_KHONG_HOP_LE', 'Danh sách món không hợp lệ');
  try {
    const kq = await nk.ghi(req, mon.nkMon('thu_tu_mon', undefined, null, { dk: 'category = ?', ts: [req.params.ma] }), async (tx) => {
      const co = (await tx.query('SELECT id FROM pos_products WHERE category = ? AND COALESCE(da_xoa, 0) = 0', [req.params.ma])).map((r) => Number(r.id));
      if (new Set(id).size !== id.length || id.length !== co.length || !id.every((x) => co.includes(x))) return { huy: true, sai: true };
      for (let i = 0; i < id.length; i++) await tx.run('UPDATE pos_products SET sort_order = ?, updated_at = ? WHERE id = ?', [i + 1, getNow(), id[i]]);
      return {};
    });
    if (kq.sai) return loiNhom(res, 400, 'YEU_CAU_KHONG_HOP_LE', 'Danh sách món phải đủ mọi món của nhóm, không trùng');
    res.json({ success: true });
  } catch (err) { loiGhi(res, err); }
});

// Sửa tên / công tắc / % lệch (KHO-MON-1 A3: % lệch cho phép của thành phẩm theo nhóm món; trống = không cảnh báo). Mã KHÔNG đổi (body có `ma`
// cũng bỏ qua — riêng nhóm cố định thì gửi mã khác là 409).
router.put('/nhom/:ma', authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  const b = req.body || {};
  if (MA_NHOM_CO_DINH.includes(req.params.ma) && (['ten', 'hien_quay', 'hien_app'].some((c) => c in b) || ('ma' in b && b.ma !== req.params.ma))) return loiCoDinh(res);
  const doi = {};
  if ('ten' in b) { if (!tenNhom(b.ten)) return loiNhom(res, 400, 'TEN_KHONG_HOP_LE', 'Tên nhóm từ 1 tới 40 ký tự'); doi.ten = tenNhom(b.ten); }
  for (const c of ['hien_quay', 'hien_app']) if (c in b) doi[c] = [0, 1, '0', '1'].includes(b[c]) ? Number(b[c]) : null;
  if (Object.values(doi).some((v) => v == null)) return loiNhom(res, 400, 'YEU_CAU_KHONG_HOP_LE', 'Thông tin nhóm không hợp lệ');
  if ('lech_cho_phep' in b) {
    doi.lech_cho_phep = b.lech_cho_phep === null || b.lech_cho_phep === '' ? null : soKhongAm(b.lech_cho_phep);
    if (doi.lech_cho_phep === null && b.lech_cho_phep !== null && b.lech_cho_phep !== '') return loiNhom(res, 400, 'YEU_CAU_KHONG_HOP_LE', '% lệch là số ≥ 0, để trống = không cảnh báo');
  }
  if (!Object.keys(doi).length) return loiNhom(res, 400, 'YEU_CAU_KHONG_HOP_LE', 'Thông tin nhóm không hợp lệ');
  try {
    const kq = await nk.ghi(req, NK_NHOM, async (tx) => {
      if (!(await nhomTheoMa(tx, req.params.ma))) return { huy: true, khongCo: true };
      if (doi.ten && await tenNhomTrung(tx, doi.ten, req.params.ma)) return { huy: true, trung: true };
      await tx.run(`UPDATE pos_nhom_mon SET ${Object.keys(doi).map((c) => c + ' = ?').join(', ')} WHERE ma = ?`, [...Object.values(doi), req.params.ma]);
      return { nhom: await nhomTheoMa(tx, req.params.ma) };
    });
    if (kq.khongCo) return loiNhom(res, 404, 'NHOM_KHONG_CO', 'Không thấy nhóm này');
    if (kq.trung) return loiNhom(res, 400, 'TEN_TRUNG', 'Đã có nhóm cùng tên');
    res.json({ success: true, nhom: kq.nhom });
  } catch (err) { loiGhi(res, err); }
});

// Xoá: chỉ nhóm không phải gốc / cố định. Không `kem_mon`: nhóm còn món CHƯA XOÁ (kể cả món ẩn) → 409. XOA-MON-1 `?kem_mon=1`: CÙNG giao dịch xoá mềm mọi món
// chưa xoá của nhóm (mon.xoaMon) rồi xoá nhóm. Điều kiện "không còn món chưa xoá" nằm ngay trong câu xoá — món chen vào giữa chừng → huỷ cả giao dịch.
// Món đã xoá giữ category = mã cũ: nhóm mất thì mã mồ côi = "Chưa xếp nhóm" ở mọi màn (DanhSachMon, layMenuQuay).
router.delete('/nhom/:ma', authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  try {
    const ma = req.params.ma;
    if (!(await nhomTheoMa({ queryOne }, ma))) return loiNhom(res, 404, 'NHOM_KHONG_CO', 'Không thấy nhóm này');
    if (MA_NHOM_CO_DINH.includes(ma)) return loiCoDinh(res);
    if (MA_NHOM_GOC.includes(ma)) return loiNhom(res, 409, 'NHOM_GOC', 'Nhóm gốc không xoá được — chỉ đổi tên hoặc tắt hiện');
    const kq = await nk.ghi(req, NK_NHOM, async (tx) => {   // món xoá kèm đã ghi sổ kho (mon.xoaMon) — nhật ký Cài đặt ghi nhóm mất
      if (req.query.kem_mon === '1') {
        const ai = { nguoi: req.user.username, luc: getNow() };
        for (const { id } of await tx.query('SELECT id FROM pos_products WHERE category = ? AND COALESCE(da_xoa, 0) = 0', [ma])) {
          const x = await mon.xoaMon(tx, Number(id), ai);
          if (x.loi) return x;
        }
      }
      const goc = await nhomTheoMa(tx, ma);
      const r = await tx.run('DELETE FROM pos_nhom_mon WHERE ma = ? AND NOT EXISTS (SELECT 1 FROM pos_products WHERE category = ? AND COALESCE(da_xoa, 0) = 0)', [ma, ma]);
      if (r.changes) await anhThe.xoaTheoMa(tx, 'nhom', goc.id);   // ANH-THE-1: nhóm xoá cứng → ảnh đi theo, cùng giao dịch (không dòng mồ côi)
      return r.changes ? {} : { huy: true, conMon: true };
    });
    if (kq.loi) return traLoi(res, kq.loi);
    if (kq.conMon) return loiNhom(res, 409, 'NHOM_CON_MON', 'Nhóm còn món — chuyển món sang nhóm khác, hoặc xoá nhóm kèm món');
    res.json({ success: true });
  } catch (err) { loiGhi(res, err); }
});

// KHO-3a C1: SX đã ngắt — danh sách món chỉ quản lý trong POS.
router.post('/sync-from-sx', authenticate, (req, res) => res.status(410).json({ error: 'Đã ngắt kết nối SX — thêm / sửa món ở Kho › Sản phẩm', code: 'SX_DA_NGAT' }));

// ── ANH-MON-1: ảnh nhỏ của món. Một ảnh / món trong CSDL; đọc công khai (đường dẫn mang phiên bản = băm nội dung → nhớ lâu an toàn). ──
// Bộ đọc thân thô đứng SAU xác thực + quyền (không quyền thì không đọc byte nào); quá GIOI_HAN_ANH → 413 ANH_QUA_LON (MỘT chỗ chặn).
const soMon = (req, res, next) => (/^\d+$/.test(req.params.id) ? next() : next('route'));   // chỉ chữ số — Number('0x9') / Number('1e1') không được trỏ sang món khác (như PUT /:id)
const docThanAnh = express.raw({ type: () => true, limit: GIOI_HAN_ANH });
const nhanAnh = (req, res, next) => docThanAnh(req, res, (e) => {
  if (!e) return next();
  if (e.type === 'entity.too.large') return res.status(413).json({ error: `Ảnh quá lớn (tối đa ${GIOI_HAN_ANH / 1024} KB) — chọn ảnh khác`, code: 'ANH_QUA_LON' });
  res.status(400).json({ error: 'Không đọc được ảnh', code: 'ANH_KHONG_HOP_LE' });
});
// NHU-CAU-1: ảnh nhu cầu trần GIOI_HAN_ANH_NGUYEN_LIEU (23 KB — base64 vừa một ô Excel của sao lưu), cùng khuôn nhanAnh / kho/duongThe.js
const docThanAnhNhuCau = express.raw({ type: () => true, limit: GIOI_HAN_ANH_NGUYEN_LIEU });
const nhanAnhNhuCau = (req, res, next) => docThanAnhNhuCau(req, res, (e) => {
  if (!e) return next();
  if (e.type === 'entity.too.large') return res.status(413).json({ error: `Ảnh quá lớn (tối đa ${GIOI_HAN_ANH_NGUYEN_LIEU / 1024} KB) — chọn ảnh khác`, code: 'ANH_QUA_LON' });
  res.status(400).json({ error: 'Không đọc được ảnh', code: 'ANH_KHONG_HOP_LE' });
});
/** Đường đọc ảnh CÔNG KHAI (ảnh món + ảnh nhu cầu): đúng byte, kiểu đã kiểm lúc ghi, nhớ lâu, nosniff; không có / phiên bản cũ → 404. */
const guiAnh = (res, a) => (a ? res.set({ 'Content-Type': a.kieu, 'Cache-Control': CACHE_ANH, 'X-Content-Type-Options': 'nosniff' }).send(Buffer.from(a.du_lieu, 'base64'))
  : res.status(404).json({ error: 'Không có ảnh', code: 'ANH_KHONG_CO' }));

/** GET /api/pos/products/:id/thong-tin (THONG-TIN-MON-1) — khối "Thông tin cho khách (App)" ở Kho đọc theo id, cả món tắt bán. Đọc: ai đăng nhập cũng được
 *  (như GET /nhu-cau); ghi vẫn là PUT /thong-tin (sua_mon_gia). */
router.get('/:id/thong-tin', soMon, authenticate, async (req, res) => {
  try {
    const h = await queryOne('SELECT * FROM pos_products WHERE id = ?', [Number(req.params.id)]);
    if (!h) return res.status(404).json({ error: 'Không thấy món', code: 'KHONG_THAY' });
    res.json({ success: true, id: h.id, sx_product_type: h.sx_product_type, sx_product_id: h.sx_product_id, name: h.name, code: h.code, ...docThongTin(h) });
  } catch (err) { loiMayChu(res, err, 'GET /products/:id/thong-tin'); }
});

/** GET /api/pos/products/:id/gia-hang (BH-3) — Kho › Món & công thức: dòng "Giá theo hạng" dưới ô giá. Đọc món ĐÃ LƯU; giá từng hạng = giaCacHang (CÙNG hàm với
 *  /api/kh/menu — không chép công thức), giá niêm yết (không đợt, không Giờ vàng). Hạng = hạng đang bật, thứ bậc thấp → cao (như hangDangBat ở kh/index.js);
 *  hạng ẩn / đã xoá (is_active = 0) không có mặt. Món nhiều cỡ: co[] mỗi cỡ một bảng (cỡ gốc đứng đầu). Chỉ đọc, ai đăng nhập cũng thấy (như giá hạng ở quầy). */
router.get('/:id/gia-hang', soMon, authenticate, async (req, res) => {
  try {
    const p = await queryOne('SELECT id, price, is_special_group FROM pos_products WHERE id = ?', [Number(req.params.id)]);
    if (!p) return res.status(404).json({ error: 'Không thấy món', code: 'KHONG_THAY' });
    const dsHang = await query('SELECT * FROM pos_membership_tiers WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    const theoHang = (gia) => giaCacHang(gia, !!p.is_special_group, dsHang).map((g, i) => ({ hang_id: g.hang_id, ten: dsHang[i].name, gia: g.gia }));
    const co = (await docCoMon({ query, queryOne }, [p], p.id)).get(p.id);
    res.json({ success: true, id: p.id, gia: p.price ?? null, hang: theoHang(p.price),
      co: co ? co.map((c) => ({ ma: c.ma, ten_ngan: c.ten_ngan, gia: c.gia, hang: theoHang(c.gia) })) : null });
  } catch (err) { loiMayChu(res, err, 'GET /products/:id/gia-hang'); }
});

/** PUT /api/pos/products/:id/anh — thân = byte ảnh (JPEG / PNG / WebP thật). Tải lại = thay. */
router.put('/:id/anh', soMon, authenticate, checkPermission('sua_mon_gia'), nhanAnh, async (req, res) => {
  const id = Number(req.params.id);
  const kieu = Buffer.isBuffer(req.body) ? loaiAnh(req.body) : null;   // kiểu THẬT theo byte đầu, bỏ qua Content-Type khách khai
  if (!kieu) return res.status(400).json({ error: 'Ảnh phải là JPEG, PNG hoặc WebP thật', code: 'ANH_KHONG_HOP_LE' });
  try {
    if (!(await queryOne('SELECT 1 AS co FROM pos_products WHERE id = ?', [id]))) return res.status(404).json({ error: 'Không thấy món', code: 'KHONG_THAY' });
    const phienBan = crypto.createHash('sha256').update(req.body).digest('hex').slice(0, DO_DAI_PHIEN_BAN);
    await nk.ghi(req, nkAnhMon(id), (tx) => tx.run(`INSERT INTO pos_anh_mon (product_id, kieu, du_lieu, co, phien_ban, sua_luc) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(product_id) DO UPDATE SET kieu = excluded.kieu, du_lieu = excluded.du_lieu, co = excluded.co, phien_ban = excluded.phien_ban, sua_luc = excluded.sua_luc`,
    [id, kieu, req.body.toString('base64'), req.body.length, phienBan, getNow()]));
    res.json({ success: true, anh: duongAnh(id, phienBan), co: req.body.length });
  } catch (err) { loiGhi(res, err); }
});

/** DELETE /api/pos/products/:id/anh — xoá ảnh (chưa có ảnh cũng 200: lặp lại được). */
router.delete('/:id/anh', soMon, authenticate, checkPermission('sua_mon_gia'), async (req, res) => {
  try {
    await nk.ghi(req, nkAnhMon(Number(req.params.id)), (tx) => tx.run('DELETE FROM pos_anh_mon WHERE product_id = ?', [Number(req.params.id)]));
    res.json({ success: true });
  } catch (err) { loiGhi(res, err); }
});

/** GET /api/pos/products/anh/:id/:phienBan — CÔNG KHAI (quầy, App KH, màn khách), không lộ gì ngoài byte ảnh. Phiên bản không khớp bản hiện tại → 404. */
router.get('/anh/:id/:phienBan', async (req, res) => {
  const { id, phienBan } = req.params;
  if (!/^\d+$/.test(id) || !/^[0-9a-f]+$/.test(phienBan)) return guiAnh(res, null);
  try {
    guiAnh(res, await queryOne('SELECT kieu, du_lieu FROM pos_anh_mon WHERE product_id = ? AND phien_ban = ?', [Number(id), phienBan]));
  } catch (err) { loiMayChu(res, err, 'GET /products/anh'); }   // KHO-CHAM-1: kho mất kết nối / quá hạn → 503 KHO_MAT_KET_NOI
});

// ── NHU-CAU-1: danh sách nhu cầu (pos_nhu_cau) — luật ở utils/nhuCau.js. Đọc: mọi người đăng nhập (ⓘ quầy, form Nhập, màn Cài đặt).
// Ghi: CHỈ chủ quán (chi_chu_quan — không vai trò nào có, như thẻ App khách hàng), MỖI cửa tự kiểm; mỗi lần ghi MỘT giao dịch.
const CHI_CHU = [authenticate, checkPermission('chi_chu_quan')];
const ghiNhuCau = (lam) => async (req, res) => {
  try {
    const kq = await trongGiaoDich((tx) => lam(tx, req, req.user.username));
    if (kq.loi) return res.status(kq.loi[0]).json({ error: kq.loi[2], code: kq.loi[1] });
    res.json({ success: true, ...kq });
  } catch (err) { loiGhi(res, err); }
};
router.get('/nhu-cau', authenticate, async (req, res) => {
  try { res.json({ success: true, ...(await nhuCau.docCaiDat({ query })) }); } catch (err) { loiGhi(res, err); }
});
router.put('/nhu-cau', ...CHI_CHU, ghiNhuCau((tx, req, ai) => nhuCau.luuDs(tx, req.body?.ds, ai)));
router.put('/nhu-cau/bang', ...CHI_CHU, ghiNhuCau((tx, req, ai) => nhuCau.luuBang(tx, req.body?.mon, ai)));
router.delete('/nhu-cau/:ma', ...CHI_CHU, ghiNhuCau((tx, req, ai) => nhuCau.xoa(tx, req.params.ma, ai)));
router.put('/nhu-cau/:ma/anh', ...CHI_CHU, nhanAnhNhuCau, ghiNhuCau((tx, req, ai) => nhuCau.ghiAnh(tx, req.params.ma, req.body, ai)));
router.delete('/nhu-cau/:ma/anh', ...CHI_CHU, ghiNhuCau((tx, req, ai) => nhuCau.xoaAnh(tx, req.params.ma, ai)));
// NHAN-MON-1: nhãn món (pos_nhan_mon) — luật ở utils/nhanMon.js; cùng cách kiểm quyền với nhu cầu (đọc: đăng nhập; ghi: chỉ chủ quán).
router.get('/nhan-mon', authenticate, async (req, res) => {
  try { res.json({ success: true, ...(await nhanMon.docCaiDat({ query })) }); } catch (err) { loiGhi(res, err); }
});
router.put('/nhan-mon', ...CHI_CHU, ghiNhuCau((tx, req, ai) => nhanMon.luuDs(tx, req.body?.ds, ai)));
router.delete('/nhan-mon/:id', ...CHI_CHU, ghiNhuCau((tx, req, ai) => nhanMon.xoa(tx, req.params.id, ai)));
router.get('/nhu-cau/anh/:ma/:phienBan', async (req, res) => {   // CÔNG KHAI (App KH) — cùng kiểm với ảnh món
  const { ma, phienBan } = req.params;
  if (!nhuCau.MAU_MA.test(ma) || !/^[0-9a-f]+$/.test(phienBan)) return guiAnh(res, null);
  try { guiAnh(res, await nhuCau.docAnh({ queryOne }, ma, phienBan)); } catch (err) { loiGhi(res, err); }
});

anhThe.gan(router, 'o', { db: { queryOne, run }, loiGhi });   // ANH-APP-1: PUT / DELETE /o/:ma/anh (chủ quán; ma = tat_ca | nap | the) + GET công khai /o/anh/:id/:phienBan
anhThe.gan(router, 'nhom', { db: { queryOne, run }, loiGhi });   // ANH-THE-1: PUT / DELETE /nhom/:ma/anh (chủ quán) + GET công khai /nhom/anh/:id/:phienBan

module.exports = router;
module.exports.layMenuQuay = layMenuQuay; // KH-API-1: /api/kh/menu
const menuApp = () => layMenuQuay(undefined, 'app');
module.exports.menuApp = menuApp;   // NHOM-MON-1: món App thấy / đặt được = nhóm bật "hiện trên App" — MỘT chỗ lọc cho /menu và đơn App
module.exports.menuQuay = () => layMenuQuay(undefined, 'quay'); // NHOM-MON-1: món quầy thấy (màn khách)
