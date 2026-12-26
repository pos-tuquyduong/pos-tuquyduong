/**
 * DOC-BAO-CAO-1 — bảy câu đọc của cửa Chi Mai (chỉ SELECT). Mỗi hàm trả mảng dòng có `ma` ổn định: kéo lại cùng khoảng ra cùng mã → Chi Mai THAY
 * theo mã, không cộng đôi. Không trả SĐT, tên khách, từng đơn, giá vốn bán (ngoại lệ chủ quán chốt: /phieu-nhap trả giá nhập POS).
 * Số bán / doanh thu dùng CHUNG biểu thức với Báo cáo (utils/doanhThuNgay.js); ví cùng định nghĩa Đối soát (doiSoat.js vi.nap / vi.chi);
 * tiêu hao xếp loại bằng hằng của kho (banHang.SU_CO_BAN, lamLai.SQL_DO_PHA_BO, tinh.SU_CO_CHI_MAI) — không viết luật thứ hai.
 */
const { getNow } = require('../utils/helpers');
const { COT_TONG_DON, DK_TONG_DON, DK_DONG_BAN } = require('../utils/doanhThuNgay');
const { SQL_HOAN_TRA } = require('../hoan/tinh');
const banHang = require('../kho/banHang');
const { DA_DUYET } = require('../kho/duLieu');
const lamLai = require('../kho/lamLai');
const khoTinh = require('../kho/tinh');
const { so } = require('./tinh');

const HO = 'COALESCE(o.ho_id, 1)';   // NULL = hộ 1 (bước 099)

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
      (SELECT COALESCE(o.ho_id, 1) FROM pos_orders o WHERE o.id = COALESCE(p.don_hang_id, (SELECT l.don_hang_id FROM kho_lam_lai l WHERE l.phieu_id = p.id LIMIT 1))) AS ho,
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

const KENH = `COALESCE((SELECT k.tien_to FROM pos_don_kenh dk JOIN pos_kenh k ON k.id = dk.kenh_id WHERE dk.order_id = o.id LIMIT 1),
  CASE WHEN EXISTS (SELECT 1 FROM pos_phien_thanh_toan pt JOIN pos_don_app a ON a.phien_id = pt.id WHERE pt.order_id = o.id AND pt.trang_thai = 'da_thu') THEN 'APP' ELSE 'QUAY' END)`;

/** Bán theo ngày × hộ × món × cỡ × kênh — CÙNG điều kiện dòng với Báo cáo › Sản phẩm (DK_DONG_BAN). */
async function ban(csdl, { tu, den }) {
  const ds = await csdl.query(`SELECT DATE(o.created_at) AS ngay, ${HO} AS ho, oi.product_id AS mon_id, MIN(oi.product_name) AS mon, oi.co_ma AS co, ${KENH} AS kenh,
      SUM(oi.quantity) AS so_ly, SUM(oi.total_price) AS doanh_thu
    FROM pos_order_items oi JOIN pos_orders o ON oi.order_id = o.id
    WHERE ${DK_DONG_BAN} AND DATE(o.created_at) BETWEEN ? AND ?
    GROUP BY 1, 2, 3, COALESCE(oi.co_ma, ''), 6`, [tu, den]);
  return ds.map((d) => ({ ma: `ban:${d.ngay}:${d.ho}:${d.mon_id}:${d.co ?? '-'}:${d.kenh}`, ngay: d.ngay, ho: so(d.ho), mon_id: so(d.mon_id), mon: d.mon, co: d.co ?? null,
    kenh: d.kenh, so_ly: so(d.so_ly), doanh_thu: so(d.doanh_thu) }));
}

/** Doanh thu theo ngày × hộ — CÙNG cột + điều kiện với Báo cáo › Hàng ngày (COT_TONG_DON, DK_TONG_DON); hoàn tiền theo NGÀY HOÀN (SQL_HOAN_TRA). */
async function doanhThu(csdl, { tu, den }) {
  const ds = await csdl.query(`SELECT DATE(created_at) AS ngay, COALESCE(ho_id, 1) AS ho, ${COT_TONG_DON}
    FROM pos_orders WHERE DATE(created_at) BETWEEN ? AND ? AND ${DK_TONG_DON} GROUP BY 1, 2`, [tu, den]);
  const hoan = await csdl.query(`SELECT DATE(h.luc) AS ngay, ${HO} AS ho, SUM(h.so_tien) AS n FROM ${SQL_HOAN_TRA} AND DATE(h.luc) BETWEEN ? AND ? GROUP BY 1, 2`, [tu, den]);
  const theo = new Map(ds.map((d) => [`${d.ngay}:${d.ho}`, d]));
  const hoanTheo = new Map(hoan.map((h) => [`${h.ngay}:${h.ho}`, h.n]));
  for (const h of hoan) if (!theo.has(`${h.ngay}:${h.ho}`)) theo.set(`${h.ngay}:${h.ho}`, { ngay: h.ngay, ho: h.ho });
  return [...theo.entries()].map(([k, d]) => ({
    ma: `dt:${k}`, ngay: d.ngay, ho: so(d.ho), so_don: so(d.total_orders ?? 0), don_huy: so(d.cancelled_orders ?? 0), doanh_thu: so(d.total_revenue ?? 0),
    giam: so(d.total_discount ?? 0), phi_ship: so(d.total_shipping ?? 0), hoan: so(hoanTheo.get(k) ?? 0),
    tien_mat: so(d.cash_revenue ?? 0), chuyen_khoan: so(d.transfer_revenue ?? 0), tru_tai_khoan: so(d.balance_revenue ?? 0), san: so(d.san_revenue ?? 0),
    con_no: so(d.debt_revenue ?? 0), lam_tron: so(d.lam_tron_revenue ?? 0), tien_thoi: so(d.tien_thoi_revenue ?? 0),
  }));
}

/** Dòng nhận hàng của phiếu PN đã duyệt (ngày duyệt), giá nhập POS theo đơn vị lưu. */
async function phieuNhap(csdl, { tu, den }) {
  const ds = await csdl.query(`SELECT d.id, p.so_phieu, substr(p.duyet_luc, 1, 10) AS ngay, d.nguyen_lieu_id AS nl, d.so_luong, n.don_vi_luu, d.don_gia
    FROM kho_phieu p JOIN kho_phieu_dong d ON d.phieu_id = p.id JOIN kho_nguyen_lieu n ON n.id = d.nguyen_lieu_id
    WHERE p.loai = 'PN' AND ${DA_DUYET} AND d.loai = 'nhap' AND substr(p.duyet_luc, 1, 10) BETWEEN ? AND ?`, [tu, den]);
  return ds.map((d) => ({ ma: `pn:${d.id}`, so_phieu: d.so_phieu, ngay: d.ngay, ma_nl: so(d.nl), so_luong: so(d.so_luong), don_vi: d.don_vi_luu, gia: so(d.don_gia) }));
}

/** Ví theo ngày × hộ — CÙNG định nghĩa Đối soát: nạp = dòng topup; tiêu = trừ tài khoản (ví + ví người thân) của đơn hoàn thành. */
async function vi(csdl, { tu, den }) {
  const nap = await csdl.query(`SELECT DATE(t.created_at) AS ngay, COALESCE((SELECT o.ho_id FROM pos_orders o WHERE o.id = t.order_id), t.ho_id, 1) AS ho, SUM(t.amount) AS n
    FROM pos_balance_transactions t WHERE t.type = 'topup' AND DATE(t.created_at) BETWEEN ? AND ? GROUP BY 1, 2`, [tu, den]);
  const tieu = await csdl.query(`SELECT DATE(o.created_at) AS ngay, ${HO} AS ho, SUM(COALESCE(o.balance_amount, 0) + COALESCE(o.parent_balance_amount, 0)) AS n
    FROM pos_orders o WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1, 2 HAVING n <> 0`, [tu, den]);
  const theo = new Map();
  for (const [ds, cot] of [[nap, 'nap'], [tieu, 'tieu']]) {
    for (const d of ds) {
      const g = theo.get(`${d.ngay}:${d.ho}`) || { ngay: d.ngay, ho: so(d.ho), nap: 0, tieu: 0 };
      g[cot] = so(d.n);
      theo.set(`${d.ngay}:${d.ho}`, g);
    }
  }
  return [...theo.entries()].map(([k, g]) => ({ ma: `vi:${k}`, ...g }));
}

/** Cửa → hàm đọc (một chỗ; danh sách cửa + trường ở tinh.CUA). */
const DOC = { '/nguyen-lieu': nguyenLieu, '/cong-thuc': congThuc, '/tieu-hao': tieuHao, '/ban': ban, '/doanh-thu': doanhThu, '/phieu-nhap': phieuNhap, '/vi': vi };

module.exports = { DOC };
