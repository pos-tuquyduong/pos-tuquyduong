/**
 * DOC-BAO-CAO-1, -2, -3 — các câu đọc của cửa Chi Mai (chỉ SELECT). Mỗi hàm trả mảng dòng có `ma` ổn định: kéo lại cùng khoảng ra cùng mã → Chi Mai THAY
 * theo mã, không cộng đôi. Không trả SĐT, tên khách, từng đơn, giá vốn bán (ngoại lệ chủ quán chốt: /phieu-nhap trả giá nhập POS).
 * Số bán / doanh thu dùng CHUNG biểu thức với Báo cáo (utils/doanhThuNgay.js); ví cùng định nghĩa Đối soát (doiSoat.js vi.nap / vi.chi);
 * tiền khách trả cho gói (tienDaTra.chiaDaTra), lượt lấy từ gói (goiKhach.dieuKienLayTuGoi), chuyến đã chạy (giaoHang.daChay) cũng gọi hàm chung;
 * tiêu hao xếp loại bằng hằng của kho (banHang.SU_CO_BAN, lamLai.SQL_DO_PHA_BO, tinh.SU_CO_CHI_MAI) — không viết luật thứ hai.
 * Bản 3: tiền mặt / CK bọc doiSoat.cauDongTienSo; giữ của khách = doiSoat.soSach + giftCard.soLieu; tiền sàn = kenh/duLieu.chuyenTrongKhoang.
 */
const { getNow } = require('../utils/helpers');
const { COT_TONG_DON, DK_TONG_DON, DK_DONG_BAN } = require('../utils/doanhThuNgay');
const { SQL_HOAN_TRA, sqlTinhDoanhThu } = require('../hoan/tinh');
const { chiaDaTra, COT_DONG } = require('../utils/tienDaTra');
const { dieuKienLayTuGoi } = require('../utils/goiKhach');
const { ID_THE_TU } = require('../utils/diemThat');
const { sqlDonGift, sqlDonNap } = require('../utils/viKhach');
const { sqlKhongThu } = require('../utils/danhDauThu');
const { daChay } = require('../utils/giaoHang');
const { cauDongTienSo, soSach, tinhKy } = require('../utils/doiSoat');
const giftCard = require('../utils/giftCard');
const { DK_GOI_CON_DUNG } = require('../routes/packages');
const { chuyenTrongKhoang } = require('../kenh/duLieu');
const { dsHo } = require('../ho/duLieu');
const { hoDong, hoCuaDon, hoVi } = require('../ho/loc');   // DONVI-1c: MỘT chỗ viết "dòng này của hộ nào"
const banHang = require('../kho/banHang');
const { DA_DUYET } = require('../kho/duLieu');
const lamLai = require('../kho/lamLai');
const khoTinh = require('../kho/tinh');
const { so, XEP_LOAI_VI, tienThatVi, chiaGoi, goiChuaLay } = require('./tinh');

const [HO, HO_VI] = [hoDong('o.'), `${hoVi('t.')} AS ho`];
const DT = sqlTinhDoanhThu('pos_orders');

/** Gom dòng theo khoá số → Map(khoá → [dòng]), giữ thứ tự câu đọc. */
function gom(ds, cot) {
  const m = new Map();
  for (const d of ds) m.set(Number(d[cot]), [...(m.get(Number(d[cot])) || []), d]);
  return m;
}

async function nguyenLieu(csdl) {
  const ds = await csdl.query(`SELECT n.id, n.ten, n.don_vi_luu, g.ten AS nhom, n.dang_dung FROM kho_nguyen_lieu n LEFT JOIN kho_nhom_nguyen_lieu g ON g.id = n.nhom_id`);
  return ds.map((d) => ({ ma: `nl:${d.id}`, ma_nl: so(d.id), ten: d.ten, don_vi_luu: d.don_vi_luu, nhom: d.nhom ?? null, dang_dung: so(d.dang_dung) }));
}

/** Lượng nguyên liệu cho 1 ly mỗi cỡ — CÙNG phép triển khai với trừ kho khi bán (banHang.canCuaItems × hệ số cỡ). Món làm sẵn không có dòng. */
async function congThuc(csdl) {
  const ctx = await banHang.docKhaNang(csdl, { bayGio: getNow() });
  const ra = [];
  for (const p of ctx.mon.filter((m) => m.kieu === 'pha_tai_cho')) {
    const co = [...ctx.heSo.keys()].filter((k) => k.startsWith(`${p.id}|`)).map((k) => k.slice(String(p.id).length + 1));
    for (const c of co.length ? co : [null]) {
      for (const [nl, luong] of banHang.canCuaItems([{ product_id: p.id, quantity: 1, co: c }], ctx).nguyenLieu) {
        ra.push({ ma: `ct:${p.id}:${c ?? '-'}:${nl}`, mon_id: so(p.id), mon: p.name, co: c, ma_nl: nl, luong });
      }
    }
  }
  return ra;
}

/** Tiêu hao theo ngày DUYỆT × hộ × nguyên liệu × loại; luong dương = ra khỏi kho (kiểm kê dư = âm). Hộ: phiếu gắn đơn / làm lại → hộ của đơn; còn lại null. */
async function tieuHao(csdl, { tu, den }) {
  const ds = await csdl.query(`SELECT substr(p.duyet_luc, 1, 10) AS ngay,
      (SELECT ${HO} FROM pos_orders o WHERE o.id = COALESCE(p.don_hang_id, (SELECT l.don_hang_id FROM kho_lam_lai l WHERE l.phieu_id = p.id LIMIT 1))) AS ho,
      d.nguyen_lieu_id AS nl,
      CASE WHEN p.loai = 'KK' THEN 'kiem_ke' WHEN p.loai = 'PX' THEN 'pha_che' WHEN p.su_co = ? THEN 'xuat_chi_mai'
        WHEN p.su_co = ? AND ${lamLai.SQL_DO_PHA_BO} THEN 'hao_hut' WHEN p.su_co = ? THEN 'ban' ELSE 'hao_hut' END AS loai,
      -SUM(d.so_luong) AS luong
    FROM kho_phieu p JOIN kho_phieu_dong d ON d.phieu_id = p.id
    WHERE ${DA_DUYET} AND p.loai IN ('PS', 'PX', 'KK') AND d.loai IN ('ban', 'phat_sinh', 'xuat', 'kiem_ke') AND d.nguyen_lieu_id IS NOT NULL
      AND substr(p.duyet_luc, 1, 10) BETWEEN ? AND ?
    GROUP BY 1, 2, 3, 4`, [khoTinh.SU_CO_CHI_MAI, banHang.SU_CO_BAN, banHang.SU_CO_BAN, tu, den]);
  return ds.map((d) => ({ ma: `th:${d.ngay}:${d.ho ?? '-'}:${d.nl}:${d.loai}`, ngay: d.ngay, ho: so(d.ho), ma_nl: so(d.nl), loai: d.loai, luong: so(d.luong) }));
}

/** DOC-BAO-CAO-2 — phiếu xuất pha chế ĐÃ DUYỆT (cùng vị từ + ngày với /tieu-hao loại pha_che): phiếu × món × thành phần; nhiều lô cộng một dòng. */
async function phaChe(csdl, { tu, den }) {
  const ds = await csdl.query(`SELECT p.id, p.so_phieu, substr(p.duyet_luc, 1, 10) AS ngay, d.cho_mon_id AS mon_id, (SELECT name FROM pos_products WHERE id = d.cho_mon_id) AS mon,
      (SELECT SUM(r.so_luong) FROM kho_phieu_dong r WHERE r.phieu_id = p.id AND r.san_pham_id = d.cho_mon_id AND r.loai IN ('thanh_pham', 'ket_qua')) AS so_ra,
      d.nguyen_lieu_id AS nl, d.san_pham_id AS tp, -SUM(d.so_luong) AS luong
    FROM kho_phieu p JOIN kho_phieu_dong d ON d.phieu_id = p.id
    WHERE ${DA_DUYET} AND p.loai = 'PX' AND d.loai = 'xuat' AND substr(p.duyet_luc, 1, 10) BETWEEN ? AND ?
    GROUP BY p.id, d.cho_mon_id, d.nguyen_lieu_id, d.san_pham_id`, [tu, den]);
  return ds.map((d) => ({ ma: `pc:${d.id}:${d.mon_id ?? '-'}:${d.nl != null ? `nl${d.nl}` : `m${d.tp}`}`, so_phieu: d.so_phieu, ngay: d.ngay, mon_id: so(d.mon_id), mon: d.mon,
    so_ra: so(d.so_ra), ma_nl: so(d.nl), tp_mon_id: so(d.tp), luong: so(d.luong) }));
}

const KENH = `COALESCE((SELECT k.tien_to FROM pos_don_kenh dk JOIN pos_kenh k ON k.id = dk.kenh_id WHERE dk.order_id = o.id LIMIT 1),
  CASE WHEN EXISTS (SELECT 1 FROM pos_phien_thanh_toan pt JOIN pos_don_app a ON a.phien_id = pt.id WHERE pt.order_id = o.id AND pt.trang_thai = 'da_thu') THEN 'APP' ELSE 'QUAY' END)`;

/** Bán theo ngày × hộ × món × cỡ × kênh — CÙNG điều kiện dòng với Báo cáo › Sản phẩm (DK_DONG_BAN). */
async function ban(csdl, { tu, den }) {
  const ds = await csdl.query(`SELECT DATE(o.created_at) AS ngay, ${HO} AS ho, oi.product_id AS mon_id, MIN(oi.product_name) AS mon, oi.co_ma AS co, ${KENH} AS kenh,
      SUM(oi.quantity) AS so_ly, SUM(oi.total_price) AS doanh_thu,
      (SELECT mc.he_so FROM pos_mon_co mc WHERE mc.san_pham_id = oi.product_id AND mc.co_ma = oi.co_ma) AS he_so_co
    FROM pos_order_items oi JOIN pos_orders o ON oi.order_id = o.id
    WHERE ${DK_DONG_BAN} AND DATE(o.created_at) BETWEEN ? AND ?
    GROUP BY 1, 2, 3, COALESCE(oi.co_ma, ''), 6`, [tu, den]);
  return ds.map((d) => ({ ma: `ban:${d.ngay}:${d.ho}:${d.mon_id}:${d.co ?? '-'}:${d.kenh}`, ngay: d.ngay, ho: so(d.ho), mon_id: so(d.mon_id), mon: d.mon, co: d.co ?? null,
    kenh: d.kenh, so_ly: so(d.so_ly), doanh_thu: so(d.doanh_thu), he_so_co: d.he_so_co === null ? 1 : so(d.he_so_co) }));   // CHIMAI-4: hệ số ĐANG cài; một cỡ / cỡ gốc / cỡ đã gỡ = 1
}

/** Đơn MUA GÓI còn tính doanh thu, thoả `dk` (điều kiện trên pos_orders) → { id, ngay, ho, goi: các dòng gói kèm da_tra }. Dòng thẻ hạng không phải gói.
 *  `caHuy` (THUE-MAU-1): thêm đơn mua gói đã HUỶ (không phải đơn thử) — quán vẫn giữ tiền phần khách đã lấy; dòng ra kèm `huy`. */
async function donMuaGoi(csdl, dk, thamSo, caHuy = false) {
  const loc = `FROM pos_orders WHERE ${caHuy ? `(${DT} OR (status = 'cancelled' AND ${sqlKhongThu('pos_orders')}))` : DT} AND ${dk} AND id IN (SELECT order_id FROM pos_order_items WHERE product_id < 0 AND product_id > ${ID_THE_TU})`;
  const don = await csdl.query(`SELECT id, DATE(created_at) AS ngay, ${hoDong()} AS ho, total, shipping_fee, lam_tron, giam_mon_thuong${caHuy ? `, ${DT} AS con_tinh` : ''} ${loc}`, thamSo);
  const dong = gom(await csdl.query(`SELECT order_id, ${COT_DONG} FROM pos_order_items WHERE order_id IN (SELECT id ${loc}) ORDER BY id`, thamSo), 'order_id');
  return don.map((o) => ({ id: Number(o.id), ngay: o.ngay, ho: so(o.ho), ...(caHuy ? { huy: !Number(o.con_tinh) } : {}),
    goi: chiaDaTra(o, dong.get(Number(o.id))).filter((d) => Number(d.product_id) < 0 && Number(d.product_id) > ID_THE_TU) }));
}

/** Doanh thu theo ngày × hộ — CÙNG cột + điều kiện với Báo cáo › Hàng ngày (COT_TONG_DON, DK_TONG_DON); hoàn tiền theo NGÀY HOÀN (SQL_HOAN_TRA).
 *  DOC-BAO-CAO-2: phí giao thật / phí huỷ chuyến gồm cả đơn thử, đơn huỷ như Đối soát › Giao hàng (doiSoatGiao) → ngày chỉ có phí giao vẫn có dòng. */
async function doanhThu(csdl, { tu, den }) {
  const ds = await csdl.query(`SELECT DATE(created_at) AS ngay, ${hoDong()} AS ho, ${COT_TONG_DON}
    FROM pos_orders WHERE DATE(created_at) BETWEEN ? AND ? AND ${DK_TONG_DON} GROUP BY 1, 2`, [tu, den]);
  const hoan = await csdl.query(`SELECT DATE(h.luc) AS ngay, ${HO} AS ho, SUM(h.so_tien) AS n FROM ${SQL_HOAN_TRA} AND DATE(h.luc) BETWEEN ? AND ? GROUP BY 1, 2`, [tu, den]);
  const giao = await csdl.query(`SELECT DATE(o.created_at) AS ngay, ${HO} AS ho, c.lay_hang_luc, c.xong_luc, c.phi_that, c.phi_huy
    FROM pos_giao_chuyen c JOIN pos_orders o ON o.id = c.order_id WHERE DATE(o.created_at) BETWEEN ? AND ?`, [tu, den]);
  const san = await csdl.query(`SELECT ${hoDong()} AS ho, DATE(created_at) AS ngay, SUM((SELECT dk.giam_quan FROM pos_don_kenh dk WHERE dk.order_id = pos_orders.id)) AS n
    FROM pos_orders WHERE DATE(created_at) BETWEEN ? AND ? AND ${DT} AND ${DK_TONG_DON} GROUP BY 1, 2`, [tu, den]);
  const moi = new Map();   // các số của bản 2 theo `${ngay}:${ho}` — chỉ khoá có số khác 0
  const cong = (d, cot, n) => {
    if (!n) return;
    const g = moi.get(`${d.ngay}:${d.ho}`) || { ngay: d.ngay, ho: d.ho, phi_giao_that: 0, phi_huy_giao: 0, giam_san: 0, tien_goi: 0 };
    g[cot] += n;
    moi.set(`${d.ngay}:${d.ho}`, g);
  };
  for (const c of giao) { cong(c, 'phi_giao_that', daChay(c) ? Number(c.phi_that || 0) : 0); cong(c, 'phi_huy_giao', Number(c.phi_huy || 0)); }
  for (const s of san) cong(s, 'giam_san', Number(s.n || 0));
  for (const o of await donMuaGoi(csdl, 'DATE(created_at) BETWEEN ? AND ?', [tu, den])) cong(o, 'tien_goi', o.goi.reduce((t, g) => t + g.da_tra, 0));
  const theo = new Map(ds.map((d) => [`${d.ngay}:${d.ho}`, d]));
  const hoanTheo = new Map(hoan.map((h) => [`${h.ngay}:${h.ho}`, h.n]));
  for (const h of hoan) if (!theo.has(`${h.ngay}:${h.ho}`)) theo.set(`${h.ngay}:${h.ho}`, { ngay: h.ngay, ho: h.ho });
  for (const [k, g] of moi) if (!theo.has(k)) theo.set(k, { ngay: g.ngay, ho: g.ho });
  return [...theo.entries()].map(([k, d]) => ({
    ma: `dt:${k}`, ngay: d.ngay, ho: so(d.ho), so_don: so(d.total_orders ?? 0), don_huy: so(d.cancelled_orders ?? 0), doanh_thu: so(d.total_revenue ?? 0),
    giam: so(d.total_discount ?? 0), phi_ship: so(d.total_shipping ?? 0), hoan: so(hoanTheo.get(k) ?? 0),
    tien_mat: so(d.cash_revenue ?? 0), chuyen_khoan: so(d.transfer_revenue ?? 0), tru_tai_khoan: so(d.balance_revenue ?? 0), san: so(d.san_revenue ?? 0),
    con_no: so(d.debt_revenue ?? 0), lam_tron: so(d.lam_tron_revenue ?? 0), tien_thoi: so(d.tien_thoi_revenue ?? 0),
    phi_giao_that: moi.get(k)?.phi_giao_that ?? 0, phi_huy_giao: moi.get(k)?.phi_huy_giao ?? 0, giam_san: moi.get(k)?.giam_san ?? 0, tien_goi: moi.get(k)?.tien_goi ?? 0,
  }));
}

/** Chia tiền dòng gói của đơn mua cho từng gói khách: ds = MỌI gói của các đơn đó theo id (thiếu gói thì lệch đồng lẻ), don = Map(đơn → donMuaGoi) → [{ g, o, tien }].
 *  Một dòng mua nhiều gói: chia nguyên đồng, dư vào gói sau. Gói của đơn không còn tính doanh thu → bỏ. */
function chiaTienGoi(ds, don) {
  const ra = [], daChia = new Map();   // daChia: dòng gói của đơn mua → số gói cùng dòng đã chia tiền
  for (const g of ds) {
    const o = don.get(Number(g.order_id)), dong = o?.goi.find((d) => Number(d.product_id) === -Number(g.package_id));
    if (!dong || !(Number(g.total_qty) > 0)) continue;
    const i = daChia.get(dong.id) || 0, moc = (n) => Math.floor((dong.da_tra * n) / Number(dong.quantity));
    daChia.set(dong.id, i + 1);
    ra.push({ g, o, tien: moc(i + 1) - moc(i) });
  }
  return ra;
}

/** THUE-MAU-1: lượt lấy NGAY trong đơn mua gói mà đơn đó sau này bị huỷ vẫn là lượt đã lấy (quán giữ tiền phần đó) → tính ở ngày lấy, đúng món. */
const layTuGoiKeCaDonMuaHuy = `((${dieuKienLayTuGoi('g.id')}) OR (o.id = g.order_id AND o.customer_package_id = g.id AND o.status = 'cancelled' AND oi.product_id > 0 AND COALESCE(oi.unit_price, 0) = 0))`;

/**
 * DOC-BAO-CAO-2 — các khoản giá trị gói trả trước (phép chia: tinh.chiaGoi) → [{ g, o, ngay, ho, loai, so_luot, gia_tri, mon? }], ngày bất kỳ (nơi gọi lọc
 * khoảng). Chỉ gói mà đơn mua còn tính doanh thu. Chọn đơn mua có gói được lấy hoặc kết thúc trong khoảng, rồi đọc MỌI lượt lấy của các gói đó (luỹ kế tính
 * từ lượt đầu). Kết thúc = gói 'cancelled' lúc updated_at (packages.js ketThucGoi); có hoàn = dòng ví 'refund' của đơn mua ghi cùng lúc đó.
 * THUE-MAU-1 (sổ thuế, server/thue/): `choThue` → mỗi lượt tách theo món (`mon`), thêm gói của đơn mua đã huỷ: phần đã lấy vẫn là doanh thu, phần còn lại
 * đã hoàn (orders.js huỷ đơn: giữ gói có delivered_qty > 0, hoàn theo soTienHoan = tiền − phần đã lấy).
 */
async function khoanGoi(csdl, { tu, den, choThue = false }) {
  const CUA_DON = `IN (SELECT cp.order_id FROM pos_customer_packages cp WHERE (cp.status = 'cancelled' AND DATE(cp.updated_at) BETWEEN ? AND ?)
    OR cp.id IN (SELECT l.customer_package_id FROM pos_orders l WHERE l.customer_package_id IS NOT NULL AND DATE(l.created_at) BETWEEN ? AND ?))`;
  const thamSo = [tu, den, tu, den];
  const don = new Map((await donMuaGoi(csdl, `id ${CUA_DON}`, thamSo, choThue)).map((o) => [o.id, o]));
  const ds = await csdl.query(`SELECT id, package_id, order_id, total_qty, delivered_qty, status, updated_at FROM pos_customer_packages WHERE order_id ${CUA_DON} ORDER BY id`, thamSo);
  const luot = gom(await csdl.query(`SELECT g.id AS goi, DATE(o.created_at) AS ngay, ${HO} AS ho, SUM(oi.quantity) AS sl${choThue ? ', oi.product_id AS mon' : ''}
    FROM pos_customer_packages g JOIN pos_orders o ON o.customer_package_id = g.id JOIN pos_order_items oi ON oi.order_id = o.id
    WHERE ${choThue ? layTuGoiKeCaDonMuaHuy : dieuKienLayTuGoi('g.id')} AND g.order_id ${CUA_DON} GROUP BY g.id, o.id${choThue ? ', oi.product_id' : ''} ORDER BY o.created_at, o.id${choThue ? ', oi.product_id' : ''}`, thamSo), 'goi');
  const hoan = new Set((await csdl.query(`SELECT order_id, created_at FROM pos_balance_transactions WHERE type = 'refund' AND amount > 0 AND order_id ${CUA_DON}`, thamSo))
    .map((h) => `${h.order_id}|${h.created_at}`));
  return chiaTienGoi(ds, don).flatMap(({ g, o, tien: tienGoi }) => chiaGoi({ tien: tienGoi, tong: Number(g.total_qty), da_giao: Number(g.delivered_qty), ho_ban: o.ho,
    luot: (luot.get(Number(g.id)) || []).map((l) => ({ ngay: l.ngay, ho: so(l.ho), sl: Number(l.sl), ...(choThue ? { mon: Number(l.mon) } : {}) })),
    het: g.status === 'cancelled' ? { ngay: String(g.updated_at).slice(0, 10), co_hoan: !!o.huy || hoan.has(`${g.order_id}|${g.updated_at}`) } : null }).map((x) => ({ g, o, ...x })));
}

/** DOC-BAO-CAO-2 — giá trị gói trả trước theo ngày × hộ × hộ bán × loại (khoanGoi gom lại). */
async function goi(csdl, { tu, den }) {
  const theo = new Map();
  for (const x of (await khoanGoi(csdl, { tu, den })).filter((y) => y.ngay >= tu && y.ngay <= den)) {
    const ma = `goi:${x.ngay}:${x.ho}:${x.o.ho}:${x.loai}`;
    const m = theo.get(ma) || { ma, ngay: x.ngay, ho: x.ho, ho_ban: x.o.ho, loai: x.loai, so_luot: 0, gia_tri: 0 };
    m.so_luot += x.so_luot; m.gia_tri += x.gia_tri;
    theo.set(ma, m);
  }
  return [...theo.values()];
}

/** Dòng nhận hàng của phiếu PN đã duyệt (ngày duyệt), giá nhập POS theo đơn vị lưu. */
async function phieuNhap(csdl, { tu, den }) {
  const ds = await csdl.query(`SELECT d.id, p.so_phieu, substr(p.duyet_luc, 1, 10) AS ngay, d.nguyen_lieu_id AS nl, d.so_luong, n.don_vi_luu, d.don_gia
    FROM kho_phieu p JOIN kho_phieu_dong d ON d.phieu_id = p.id JOIN kho_nguyen_lieu n ON n.id = d.nguyen_lieu_id
    WHERE p.loai = 'PN' AND ${DA_DUYET} AND d.loai = 'nhap' AND substr(p.duyet_luc, 1, 10) BETWEEN ? AND ?`, [tu, den]);
  return ds.map((d) => ({ ma: `pn:${d.id}`, so_phieu: d.so_phieu, ngay: d.ngay, ma_nl: so(d.nl), so_luong: so(d.so_luong), don_vi: d.don_vi_luu, gia: so(d.don_gia) }));
}

/** Ví theo ngày × hộ — CÙNG định nghĩa Đối soát: nạp = dòng topup; tiêu = trừ tài khoản (ví + ví người thân) của đơn hoàn thành.
 *  DOC-BAO-CAO-2: vao_that / ra_that = tiền THẬT (bỏ thưởng, quà), xếp loại ở tinh.XEP_LOAI_VI; bán gift card tính ở ĐƠN BÁN thẻ. Ngày × hộ chỉ có hai số này vẫn có dòng. */
async function vi(csdl, { tu, den }) {
  const nap = await csdl.query(`SELECT DATE(t.created_at) AS ngay, ${HO_VI}, SUM(t.amount) AS n
    FROM pos_balance_transactions t WHERE t.type = 'topup' AND DATE(t.created_at) BETWEEN ? AND ? GROUP BY 1, 2`, [tu, den]);
  const tieu = await csdl.query(`SELECT DATE(o.created_at) AS ngay, ${HO} AS ho, SUM(COALESCE(o.balance_amount, 0) + COALESCE(o.parent_balance_amount, 0)) AS n
    FROM pos_orders o WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1, 2 HAVING n <> 0`, [tu, den]);
  const loai = Object.keys(XEP_LOAI_VI).filter((l) => XEP_LOAI_VI[l]);
  const that = (await csdl.query(`SELECT DATE(t.created_at) AS ngay, ${HO_VI}, t.type AS loai, t.payment_method AS cach, t.order_id IS NOT NULL AS co_don,
      SUM(t.amount - COALESCE(t.thuong, 0) - COALESCE(t.qua, 0)) AS n
    FROM pos_balance_transactions t WHERE t.type IN (${loai.map(() => '?').join(', ')}) AND DATE(t.created_at) BETWEEN ? AND ? GROUP BY 1, 2, 3, 4, 5`, [...loai, tu, den]))
    .map((d) => ({ ngay: d.ngay, ho: d.ho, ...tienThatVi({ loai: d.loai, cach: d.cach, co_don: Number(d.co_don) === 1, n: so(d.n) }) }));
  const gift = await csdl.query(`SELECT DATE(o.created_at) AS ngay, ${HO} AS ho, SUM(COALESCE(o.cash_amount, 0) + COALESCE(o.transfer_amount, 0)) AS n
    FROM pos_orders o WHERE ${sqlDonGift('o')} AND o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1, 2`, [tu, den]);
  const lay = (cot) => that.filter((d) => d[cot]).map((d) => ({ ngay: d.ngay, ho: d.ho, n: d[cot] }));
  const theo = new Map();
  for (const [ds, cot] of [[nap, 'nap'], [tieu, 'tieu'], [gift, 'vao_that'], [lay('vao'), 'vao_that'], [lay('ra'), 'ra_that']]) {
    for (const d of ds) {
      const g = theo.get(`${d.ngay}:${d.ho}`) || { ngay: d.ngay, ho: so(d.ho), nap: 0, tieu: 0, vao_that: 0, ra_that: 0 };
      g[cot] += so(d.n);
      theo.set(`${d.ngay}:${d.ho}`, g);
    }
  }
  return [...theo.entries()].map(([k, g]) => ({ ma: `vi:${k}`, ...g }));
}

/** Vế "tiền của hộ `ho`" chèn vào từng câu con của cauDongTienSo: có cotDon → hộ của ĐƠN; nạp tay → hộ ghi trên dòng ví. */
const locHo = (cotDon, ho) => ({ sql: `${cotDon ? hoCuaDon(cotDon) : hoDong()} = ?`, args: [ho] });

/** DOC-BAO-CAO-3 — tiền mặt / CK vào, ra theo ngày × hộ × cách: bọc công thức két của Đối soát, tách phần nạp (đơn nạp + gift nằm trong `ban` của Đối soát). */
async function tien(csdl, { tu, den }) {
  const theo = new Map();
  for (const { id: ho } of await dsHo(csdl)) {
    for (const [cachSo, cach] of [['cash', 'tien_mat'], ['transfer', 'chuyen_khoan']]) {
      const { sql, args } = cauDongTienSo(cachSo, (cotNgay, cotDon) => {
        const h = locHo(cotDon, ho);
        return { sql: `${cotNgay} BETWEEN ? AND ? AND ${h.sql}`, args: [tu, den, ...h.args] };
      });
      const ds = await csdl.query(`SELECT t.ngay, CASE WHEN t.loai = 'nap_vi' OR (t.loai = 'ban' AND ${sqlDonNap('t')}) THEN 'nap' ELSE t.loai END AS cot, SUM(t.n) AS n
        FROM (SELECT loai, ngay, n, CAST(substr(khoa, 2) AS INTEGER) AS id FROM (${sql})) t GROUP BY 1, 2`, args);
      for (const d of ds.filter((x) => so(x.n))) {
        const ma = `tien:${d.ngay}:${ho}:${cach}`;
        const g = theo.get(ma) || { ma, ngay: d.ngay, ho: so(ho), cach, ban: 0, thu_no: 0, nap: 0, tra_ra: 0 };
        g[d.cot] = so(d.n);
        theo.set(ma, g);
      }
    }
  }
  return [...theo.values()].map((g) => ({ ...g, rong: g.ban + g.thu_no + g.nap - g.tra_ra }));
}

/** DOC-BAO-CAO-3 — tiền sàn đã chuyển: số ghi mới nhất mỗi kênh × tuần (thứ Hai … Chủ nhật), lọc theo ngày đầu tuần. */
async function sanVe(csdl, { tu, den }) {
  return (await chuyenTrongKhoang(csdl, tu, den)).map((c) => ({ ma: `sv:${c.tien_to}:${c.tuan_tu}`, kenh: c.tien_to, tuan_tu: c.tuan_tu, tuan_den: tinhKy('tuan', c.tuan_tu).den,
    so_tien: so(c.so_tien), ngay_ghi: String(c.luc).slice(0, 10) }));
}

/** DOC-BAO-CAO-3 — MỘT dòng tổng tiền quán đang giữ của khách tới hôm nay. Gói: chỉ gói còn dùng được mà đơn mua còn tính doanh thu (như /goi). */
async function giuKhach(csdl) {
  const nay = getNow().slice(0, 10), CON = `IN (SELECT cp.order_id FROM pos_customer_packages cp WHERE ${DK_GOI_CON_DUNG('cp')})`;
  const { giu_ho: giu } = await soSach(nay, nay);
  const don = new Map((await donMuaGoi(csdl, `id ${CON}`, [])).map((o) => [o.id, o]));
  const ds = await csdl.query(`SELECT id, package_id, order_id, total_qty, delivered_qty, (${DK_GOI_CON_DUNG()}) AS con_dung FROM pos_customer_packages WHERE order_id ${CON} ORDER BY id`);
  const goiCon = chiaTienGoi(ds, don).filter(({ g }) => Number(g.con_dung) === 1)
    .reduce((s, { g, tien: t }) => s + goiChuaLay({ tien: t, tong: Number(g.total_qty), da_giao: Number(g.delivered_qty) }), 0);
  return [{ ma: `gk:${nay}`, ngay: nay, tien_nap: giu.tien_nap, thuong_nap: giu.thuong_nap, qua: giu.qua_chao_mung,
    gift_chua_nhap: (await giftCard.soLieu(nay, nay, csdl.query)).chua_nhap.khach_tra, goi_chua_lay: goiCon }];
}

/** DOC-BAO-CAO-3 — món LÀM SẴN ra khỏi kho mà không bán, theo ngày DUYỆT × món × loại (cùng phiếu đã duyệt như /tieu-hao); dương = mất đi, kiểm kê dư = âm.
 *  Phiếu xuất (PX) không vào: phần làm thành phần món khác đã ở /pha-che. */
async function monBo(csdl, { tu, den }) {
  const ds = await csdl.query(`SELECT substr(p.duyet_luc, 1, 10) AS ngay, d.san_pham_id AS mon_id, (SELECT name FROM pos_products WHERE id = d.san_pham_id) AS mon,
      CASE WHEN p.loai = 'KK' THEN 'kiem_ke' WHEN p.su_co IN (?, ?) THEN 'lam_lai' WHEN p.su_co IN ('hong', 'do_vo') THEN 'hong'
        WHEN p.su_co IN ('het_han', 'noi_bo') THEN p.su_co ELSE 'khac' END AS loai, -SUM(d.so_luong) AS n
    FROM kho_phieu p JOIN kho_phieu_dong d ON d.phieu_id = p.id
    WHERE ${DA_DUYET} AND p.loai IN ('PS', 'KK') AND d.loai IN ('ban', 'phat_sinh', 'kiem_ke') AND d.san_pham_id IS NOT NULL
      AND (p.su_co IS NOT ? OR ${lamLai.SQL_DO_PHA_BO}) AND substr(p.duyet_luc, 1, 10) BETWEEN ? AND ?
    GROUP BY 1, 2, 4`, [banHang.SU_CO_BAN, lamLai.SU_CO, banHang.SU_CO_BAN, tu, den]);   // phiếu bán chỉ còn "đồ đã pha rồi bỏ" của đơn huỷ
  return ds.map((d) => ({ ma: `mb:${d.ngay}:${d.mon_id}:${d.loai}`, ngay: d.ngay, mon_id: so(d.mon_id), mon: d.mon, loai: d.loai, so_phan: so(d.n) }));
}

/** Cửa → hàm đọc (một chỗ; danh sách cửa + trường ở tinh.CUA). */
const DOC = { '/nguyen-lieu': nguyenLieu, '/cong-thuc': congThuc, '/tieu-hao': tieuHao, '/pha-che': phaChe, '/ban': ban, '/doanh-thu': doanhThu, '/goi': goi,
  '/phieu-nhap': phieuNhap, '/vi': vi, '/tien': tien, '/san-ve': sanVe, '/giu-khach': giuKhach, '/mon-bo': monBo };

module.exports = { DOC, donMuaGoi, khoanGoi, KENH };
