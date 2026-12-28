/**
 * DONVI-1c — MỘT chỗ quyết "đang xem số của hộ nào" và MỘT chỗ lọc theo hộ, cho mọi cửa báo cáo, Đối soát, Gói, Kênh, Đơn. Các cửa đó không nhận hộ từ màn hình; ngoại lệ có kiểm quyền: màn Đơn
 * (hoXemDon) và màn Thuế (thue/duong.js hoCua).
 *
 * - Quán MỘT hộ (pos_ho_kd rỗng) → không lọc gì: hàm đọc và câu SQL y nguyên như trước.
 * - Đã có hộ thứ hai (kể cả sau này tắt đi — tiền hộ đó không được nhập vào hộ 1) → hộ ĐANG bán (duLieu.hoLuc).
 *
 * Kính lọc (`kinhHo`) không viết lại công thức nào: đặt trước câu gốc các bảng tạm CÙNG TÊN chỉ chứa dòng của hộ đó, nên câu gốc — công thức tiền đang
 * chạy — đọc đúng phần của hộ. Luật chia (chủ quán, phiếu 1b): tiền của một đơn thuộc hộ của ĐƠN (hoàn / huỷ / đền / thu nợ sau khi đổi hộ vẫn về hộ của
 * bill); nạp tay → hộ ghi trên dòng ví; không ghi → hộ 1. Bảng không có trong BANG (điểm, gift card, tài khoản khách…) là số của CẢ QUÁN: màn ghi rõ.
 * Câu nào cần số cả quán giữa một câu đang qua kính thì viết `main.<bảng>`.
 */
const { getNow } = require('../utils/helpers');
const { duocLam, QT_DON_HO_KHAC } = require('../utils/quyenThem');
const duLieu = require('./duLieu');

/** Hộ của một dòng có cột ho_id. `bi` = bí danh kèm dấu chấm ('o.'). NULL = hộ 1 (bước 099). */
const hoDong = (bi = '') => `COALESCE(${bi}ho_id, 1)`;
/** Hộ của ĐƠN mà dòng trỏ tới; đơn đã xoá / không có hộ → hộ 1. */
const hoCuaDon = (cotDon, bang = 'pos_orders') => `COALESCE((SELECT h.ho_id FROM ${bang} h WHERE h.id = ${cotDon}), 1)`;
/** Hộ của một dòng ví: hộ của đơn → hộ ghi trên dòng → hộ 1. */
const hoVi = (bi, bang = 'pos_orders') => `COALESCE((SELECT h.ho_id FROM ${bang} h WHERE h.id = ${bi}order_id), ${bi}ho_id, 1)`;

const GOC = 'main.pos_orders';   // trong bảng tạm phải đọc bảng đơn GỐC, không phải bảng tạm cùng tên
const BANG = {
  pos_orders: hoDong(),
  pos_balance_transactions: hoVi('main.pos_balance_transactions.', GOC),
  pos_order_log: hoCuaDon('order_id', GOC),
  pos_hoan_tien: hoCuaDon('order_id', GOC),
  pos_hoan_tien_mat: hoCuaDon('order_id', GOC),
  pos_customer_packages: hoCuaDon('order_id', GOC),
};

/** Hàm đọc `doc(sql, thamSo)` → hàm đọc chỉ thấy dữ liệu của hộ `ho`. ho = null (quán một hộ) → trả CHÍNH `doc`. `bang` = chỉ lọc các bảng này. */
function kinhHo(doc, ho, bang = Object.keys(BANG)) {
  if (ho === null) return doc;
  if (!Number.isInteger(ho) || ho < 1) throw new Error(`Hộ không hợp lệ: ${ho}`);
  // NOT MATERIALIZED: SQLite gộp bảng tạm vào câu gốc → vẫn dùng chỉ mục ngày
  const dau = `WITH ${bang.map((b) => `${b} AS NOT MATERIALIZED (SELECT * FROM main.${b} WHERE ${BANG[b]} = ${ho})`).join(',\n')}\n`;
  return async (sql, ...conLai) => {
    if (/^\s*WITH\b/i.test(sql)) throw new Error('Kính lọc hộ chưa đọc được câu mở đầu bằng WITH');
    return doc(dau + sql, ...conLai);
  };
}

/** Hộ đang được xem: null (quán một hộ — không lọc) | { id, ten }. `q` = { query } của database.js hoặc giao dịch. */
async function hoDangXem(q) {
  if (!(await q.query('SELECT 1 AS co FROM pos_ho_kd LIMIT 1')).length) return null;
  const id = await duLieu.hoLuc(q, getNow());
  return { id, ten: duLieu.tenHo(await duLieu.dsHo(q), id) };
}

/** Cho một cửa báo cáo: { ho, doc: hàm đọc đã lọc, kem: phần thêm vào câu trả lời — rỗng khi quán một hộ }. */
async function xemTheoHo(q) {
  const ho = await hoDangXem(q);
  return { ho, doc: kinhHo(q.query, ho && ho.id), kem: ho ? { ho } : {} };
}

/**
 * Màn Đơn (GET /orders): xem đơn của hộ nào. Mặc định hộ đang bán; `hoGo` (?ho=) = hộ khác → chỉ người có quyền "đơn của hộ khác" (cùng quyền với cổng huỷ /
 * hoàn của DONVI-1b).
 * → null (quán một hộ) | { loi: [status, code, câu] } | { id: hộ được xem, chat: chỉ đúng hộ đó (đã chọn), dangBan, kem: { ho, cac_ho? } }
 */
async function hoXemDon(q, user, hoGo) {
  const dangBan = await hoDangXem(q);
  if (!dangBan) return null;
  const duoc = duocLam(user, QT_DON_HO_KHAC), ds = duoc || hoGo ? (await duLieu.dsHo(q)).map((h) => ({ id: h.id, ten: duLieu.tenHo([h], h.id) })) : [];
  const chon = hoGo ? ds.find((h) => String(h.id) === String(hoGo)) : dangBan;
  if (!chon) return { loi: [400, 'HO_KHONG_CO', 'Không có hộ kinh doanh này'] };
  if (chon.id !== dangBan.id && !duoc) return { loi: [403, 'KHONG_DUOC_XEM_HO_KHAC', 'Bạn chưa được trao quyền xem đơn của hộ kinh doanh khác'] };
  return { id: chon.id, chat: chon.id !== dangBan.id, dangBan, kem: { ho: chon, ...(duoc ? { cac_ho: ds } : {}) } };
}

/** Đơn của hộ KHÁC hộ đang bán → thêm `ten_ho_khac` (nhãn trên thẻ đơn). Quán một hộ (`dangBan` null) → không đụng. */
async function ganTenHoKhac(q, dangBan, don) {
  const khac = dangBan ? don.filter((o) => (Number(o.ho_id) || 1) !== dangBan.id) : [];
  if (!khac.length) return;
  const ds = await duLieu.dsHo(q);
  for (const o of khac) o.ten_ho_khac = duLieu.tenHo(ds, Number(o.ho_id) || 1);
}

module.exports = { hoDong, hoCuaDon, hoVi, kinhHo, hoDangXem, xemTheoHo, hoXemDon, ganTenHoKhac };
