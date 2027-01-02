/**
 * BAOCAO-MON-1 — số liệu Báo cáo › Món & người bán (chỉ SELECT). Không công thức tiền mới: món đọc bằng ĐÚNG điều kiện của Báo cáo › Sản phẩm (DK_DONG_BAN), tiền tổng kết =
 * doanh thu thuần của doanhThuKy, người bán = doanhThuNguoi (chung với /reports/staff), bán ở đâu = KENH của cửa Linh Mai. `doc` = hàm đọc đã lọc theo hộ (ho/loc.js).
 * Topping không đếm là ly (đã nằm trong ly của món); ly khách lấy từ gói là ly quán đã pha → có đếm, tiền 0.
 */
const { DK_DONG_BAN, doanhThuKy, doanhThuNguoi } = require('../utils/doanhThuNgay');
const { KENH } = require('../chimai/duLieu');
const { readFlashState, isValidHHmm } = require('../utils/flashState');
const { getNow, addDaysToDateString } = require('../utils/helpers');
const T = require('./tinh');
const { docKhung } = require('./khungGio');

const DK_LY = `${DK_DONG_BAN} AND oi.product_id > 0 AND oi.dong_cha_id IS NULL`;   // > 0: dòng bán gói, bán thẻ (id âm) có doanh thu nhưng không phải ly
const GIO = `CAST(substr(o.created_at, 12, 2) AS INTEGER)`;   // created_at = giờ VN 'YYYY-MM-DDTHH:mm:ss' (getNow)
const DANG_BAN = 'is_active = 1 AND COALESCE(da_xoa, 0) = 0';
const TEN = 'COALESCE(MAX(p.name), MIN(oi.product_name))';    // tên hiện nay; món đã xoá hẳn → tên lúc bán
const BANG = 'pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id LEFT JOIN pos_products p ON p.id = oi.product_id';

const phut = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));

async function goiY(doc, csdl, K) {
  const homNay = getNow().slice(0, 10), khoang = [addDaysToDateString(homNay, -T.SO_NGAY_XET), addDaysToDateString(homNay, -1)];
  const dong = await doc(`SELECT DATE(o.created_at) AS ngay, oi.product_id AS mon_id, ${TEN} AS ten, ${GIO} AS gio, SUM(oi.quantity) AS ly FROM ${BANG}
    WHERE ${DK_LY} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1, 2, 4`, khoang);
  const soNgay = new Set(dong.map((d) => d.ngay)).size;
  if (soNgay < T.NGAY_CO_BAN_TOI_THIEU) return null;
  // món trong combo luôn đi cùng nhau, lượt lấy từ gói không phải lần mua → không tính là "hay mua kèm"
  const kem = (x) => `${x}.product_id > 0 AND ${x}.dong_cha_id IS NULL AND ${x}.combo_so IS NULL`, DON = `${DK_DONG_BAN} AND DATE(o.created_at) BETWEEN ? AND ? AND ${kem('oi')} AND o.customer_package_id IS NULL`;
  const [conBan, lamSan, cap, moi, [tong], flash] = await Promise.all([
    csdl.query(`SELECT id FROM pos_products WHERE ${DANG_BAN}`),   // món ngừng bán, đã xoá: không gợi ý
    csdl.query("SELECT pos_product_id AS id FROM kho_san_pham WHERE kieu = 'lam_san'"),
    doc(`SELECT oi.product_id AS a, k.product_id AS b, COUNT(DISTINCT o.id) AS don FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id
      JOIN pos_order_items k ON k.order_id = oi.order_id AND k.product_id <> oi.product_id AND ${kem('k')} WHERE ${DON} GROUP BY 1, 2`, khoang),
    doc(`SELECT oi.product_id AS id, COUNT(DISTINCT o.id) AS don FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id WHERE ${DON} GROUP BY 1`, khoang),
    doc(`SELECT COUNT(DISTINCT o.id) AS n FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id WHERE ${DON}`, khoang),
    readFlashState(csdl.query, getNow),
  ]);
  const ten = new Map(dong.map((d) => [Number(d.mon_id), d.ten])), mai = addDaysToDateString(homNay, 1), ban = new Set(conBan.map((p) => Number(p.id)));
  const k = T.banKem({ cap: cap.filter((c) => ban.has(Number(c.a)) && ban.has(Number(c.b))), donMon: new Map(moi.map((m) => [Number(m.id), Number(m.don)])), tongDon: Number(tong.n) });
  return { mai, thu: new Date(`${mai}T00:00:00Z`).getUTCDay(), chuan_bi: T.chuanBi({ K, mai, dong, lamSan: new Set(lamSan.map((r) => Number(r.id)).filter((id) => ban.has(id))) }),
    ban_kem: k && { ...k, ten_a: ten.get(k.a), ten_b: ten.get(k.b) },
    buoi_vang: T.buoiVang({ K, dong, soNgay, gioVang: flash.enabled && isValidHHmm(flash.start) && isValidHHmm(flash.end) ? { tu: phut(flash.start), den: phut(flash.end) } : null }) };
}

/** Cả màn cho một khoảng ngày. `chuQuan` = false → không đọc, không trả người bán. */
async function monNguoi(doc, csdl, { tu, den, chuQuan }) {
  const bayGio = getNow(), homNay = bayGio.slice(0, 10), truoc = T.kyTruoc(tu, den > homNay && tu <= homNay ? homNay : den, bayGio);   // "Đến" chọn quá hôm nay: phần chưa tới không tính vào kỳ
  const K = await docKhung(csdl);
  const [dong, topping, dongTruoc, dt, dangBan, nguoi, gy] = await Promise.all([
    doc(`SELECT oi.product_id AS mon_id, ${TEN} AS ten, ${GIO} AS gio, ${KENH} AS kenh, SUM(oi.quantity) AS ly, SUM(oi.total_price) AS tien,
        SUM(CASE WHEN o.customer_package_id IS NOT NULL AND COALESCE(oi.total_price, 0) = 0 THEN oi.quantity ELSE 0 END) AS ly_goi
      FROM ${BANG} WHERE ${DK_LY} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1, 3, 4`, [tu, den]),
    doc(`SELECT ${TEN} AS ten, SUM(oi.quantity) AS phan, SUM(oi.total_price) AS tien FROM ${BANG}
      WHERE ${DK_DONG_BAN} AND oi.dong_cha_id IS NOT NULL AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY oi.product_id ORDER BY phan DESC, ten`, [tu, den]),
    doc(`SELECT oi.product_id AS mon_id, SUM(oi.quantity) AS ly FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id WHERE ${DK_LY} AND DATE(o.created_at) BETWEEN ? AND ?
      AND (DATE(o.created_at) < ? OR substr(o.created_at, 12, 8) <= ?) GROUP BY 1`, [truoc.tu, truoc.den, truoc.den, truoc.toi_gio || '99']),
    doanhThuKy(doc, { tu, den, dang: '%Y' }),
    csdl.query(`SELECT id, name AS ten FROM pos_products WHERE ${DANG_BAN} AND COALESCE(la_topping, 0) = 0 AND price > 0 ORDER BY sort_order, name`),
    chuQuan ? doanhThuNguoi(doc, { tu, den }) : null,
    goiY(doc, csdl, K),
  ]);
  const x = T.xepMon(dong, K), cu = new Map(dongTruoc.map((d) => [Number(d.mon_id), Number(d.ly)])), coBan = new Set(x.mon.map((m) => m.id));
  return { tu, den, khung_gio: K, ly: x.ly, ly_goi: x.ly_goi, doanh_thu_thuan: Number(dt.totals.total_doanh_thu_thuan) || 0,
    ky_truoc: { ...truoc, ly: [...cu.values()].reduce((a, b) => a + b, 0) }, khung: x.khung, ngoai: x.ngoai,
    mon: x.mon.map((m) => ({ ...m, ly_truoc: cu.get(m.id) || 0 })), chua_ban: dangBan.filter((p) => !coBan.has(Number(p.id))).map((p) => p.ten),
    topping: topping.map((t) => ({ ten: t.ten, phan: Number(t.phan), tien: Number(t.tien) || 0 })), goi_y: gy,
    ...(nguoi ? { nguoi_ban: nguoi.filter((n) => Number(n.revenue) || n.hoan_tra || Number(n.order_count) > Number(n.cancelled_count))
      .map((n) => ({ ten: n.staff, don: Number(n.order_count) - Number(n.cancelled_count), tien: n.doanh_thu_thuan })) } : {}) };
}

module.exports = { monNguoi, DK_LY, GIO };
