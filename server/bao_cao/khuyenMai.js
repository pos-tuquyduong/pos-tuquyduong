/**
 * BAOCAO-KM-1 — "Khuyến mãi có hiệu quả không?" (chủ quán D7, D8 = A, 02.01.2027). Chỉ SELECT.
 * Hai loại:
 *  - Theo ngày (Giờ vàng từng lần chạy · đợt giảm giá): N ngày đầu so N ngày liền trước, N = bội số của 7 (đủ các thứ trong tuần), tối đa 28.
 *  - Theo lượt (chương trình · mẫu voucher): đã tặng bao nhiêu, khách trả bao nhiêu, mấy khách mới, trong SO_NGAY_LUOT ngày qua.
 * Tiền = tiền món khách trả sau MỌI giảm giá, trừ hoàn, gói tính khi khách lấy — đúng khoản của sổ thuế (thue/duLieu.khoanThue, phần có món); tiền bán gói, thẻ, phí giao không vào.
 * Ly = ly của tab Món & người bán (duLieu.DK_LY). Lịch Giờ vàng dựng lại từ Nhật ký Cài đặt (các khoá flash_*), không bảng mới.
 */
const { getNow, addDaysToDateString: congNgay } = require('../utils/helpers');
const { sqlTinhDoanhThu } = require('../hoan/tinh');
const { khoanThue } = require('../thue/duLieu');
const { DK_LY } = require('./duLieu');

const SO_NGAY_TOI_DA = 28, TUAN = 7;
const TI_LE_NGAY_BAN = 0.7;      // mỗi bên phải có bán ít nhất 7 phần 10 số ngày
const CHENH_DANG_KE = 0.03;      // tiền mỗi ngày đổi dưới 3%: coi như không đổi
const SO_NGAY_LUOT = 90;
const SO_DOT_TOI_DA = 6;         // mỗi loại liệt kê ngần này lần gần nhất
const LY_DANG_KE = 0.5, TI_LE_LY = 0.05;   // phần khuyến mãi "đông hơn": thêm ít nhất nửa ly một ngày VÀ 5% so với trước — ít hơn là xê dịch thường ngày
const KHOA_GV = ['flash_enabled', 'flash_start', 'flash_end'];
const DT_O = sqlTinhDoanhThu('o');
const GIO_DUNG = /^([01]\d|2[0-3]):[0-5]\d$/;
const XA_NHAT = '9999-12-31T23:59:59';   // đang chạy. Phải đủ dạng ngày giờ: cột DATETIME đổi chuỗi toàn số ('9999') thành SỐ, mà chữ luôn lớn hơn số
const soNgay = (tu, den) => Math.round((Date.parse(den) - Date.parse(tu)) / 86400000) + 1;
const n = (v) => Number(v) || 0;

// ─── Phép thuần ───
const gioCua = (l) => l.slice(11, 16), ngayCua = (l) => l.slice(0, 10);
/** Ngày đầu / cuối mà một đoạn có chạm vào giờ vàng, dù chỉ một phần (bật lúc đã hết giờ → tính từ hôm sau; tắt khi chưa tới giờ → tới hôm trước). Khung qua đêm: ngày = ngày mở khung. */
const chamDau = (x) => congNgay(ngayCua(x.tu_luc), x.start < x.end ? (gioCua(x.tu_luc) < x.end ? 0 : 1) : gioCua(x.tu_luc) < x.end ? -1 : 0);
const chamCuoi = (x) => congNgay(ngayCua(x.den_luc), gioCua(x.den_luc) > x.start ? 0 : -1);

/** Nhật ký các khoá flash_* (cũ trước) + giá trị đang dùng → các lần Giờ vàng chạy liền một khung giờ [{ tu_luc | null, den_luc | null, start, end }], mới trước. Đổi món / mức giảm không cắt lần chạy.
 *  Đoạn không trọn ngày nào (bấm nhầm rồi sửa lại) bỏ đi; hai đoạn CÙNG khung mà giữa chúng không có ngày nào vắng Giờ vàng (tối tắt sáng bật, tắt rồi bật lại) là một lần. */
function lanGioVang(nhatKy, hienTai) {
  const st = { ...hienTai }, doan = [];
  let den = null;
  for (let i = nhatKy.length - 1; i >= -1; i--) {
    const d = nhatKy[i];
    if (i < 0 || d.luc !== den) doan.push({ tu_luc: d ? d.luc : null, den_luc: den, bat: st.flash_enabled === 'true', start: st.flash_start, end: st.flash_end });
    if (d) { den = d.luc; st[d.khoa] = d.cu; }
  }
  const ra = [];
  for (const { bat, ...x } of doan) {
    if (!bat || !GIO_DUNG.test(x.start) || !GIO_DUNG.test(x.end) || x.start === x.end) continue;
    if (x.tu_luc && x.den_luc) { const t = ngayTron(x); if (t.tu > t.den) continue; }
    const sau = ra[ra.length - 1];
    if (sau && sau.start === x.start && sau.end === x.end && sau.tu_luc && congNgay(chamCuoi(x), 1) >= chamDau(sau)) sau.tu_luc = x.tu_luc;
    else ra.push(x);
  }
  return ra;
}
/** Ngày TRỌN đầu / cuối của một lần chạy: bật sau giờ bắt đầu thì tính từ hôm sau, tắt trước giờ kết thúc thì tới hôm trước; đang chạy → hết hôm qua. `dau` = ngày đầu có bán giá Giờ vàng (khi nhật ký không còn). */
function ngayTron(x, homNay, dau) {
  const quaDem = x.start > x.end;
  const tu = x.tu_luc ? congNgay(ngayCua(x.tu_luc), gioCua(x.tu_luc) <= x.start ? 0 : 1) : dau;
  const den = x.den_luc ? congNgay(ngayCua(x.den_luc), !quaDem && gioCua(x.den_luc) >= x.end ? 0 : -1) : congNgay(homNay, -1);
  return { tu, den };
}

/** Kỳ so của một lần chạy trọn ngày [tu, den] → { so_ngay, n, truoc: {tu, den}, sau: {tu, den} }; chưa đủ một tuần → n = 0. `sach` = số ngày bán giá thường liền trước `tu`: kỳ "trước" không lấn quá đó. */
function kySo(tu, den, sach = Infinity) {
  const so_ngay = tu && tu <= den ? soNgay(tu, den) : 0, k = Math.floor(Math.min(SO_NGAY_TOI_DA, so_ngay, sach) / TUAN) * TUAN;
  return { so_ngay, n: k, ...(k ? { truoc: { tu: congNgay(tu, -k), den: congNgay(tu, -1) }, sau: { tu, den: congNgay(tu, k - 1) } } : {}) };
}

/** Hai khung giờ có giờ chung không ([đầu, cuối); khung qua đêm = hai khúc). */
function chungGio(a, b) {
  const khuc = ([x, y]) => (x < y ? [[x, y]] : [[x, '24:00'], ['00:00', y]]);
  return khuc(a).some(([x, y]) => khuc(b).some(([u, v]) => x < v && u < y));
}

/** Hai bên { ngay_ban, ly (phần khuyến mãi), ly_ngay (cả ngày), tien } (tổng kỳ) → số trung bình MỖI NGÀY CÓ BÁN + kết luận. "Đông hơn" = thêm đáng kể (LY_DANG_KE, TI_LE_LY).
 *  tot: thu thêm, phần khuyến mãi đông hơn và góp ít nhất nửa số ly tăng (dong_hon)
 *  xau: thu ít đi — khong_dong: phần khuyến mãi không đông hơn · doi_gio: đông hơn nhưng chủ yếu khách dời từ giờ / món khác sang (phần ngoài mất ít nhất nửa số ly thêm) · giam_nhieu: bán thêm thật, không bù được phần giảm
 *  ngang: dong_khong_loi / khong_doi: tiền gần như cũ · khong_nho: thu thêm mà phần khuyến mãi không đông hơn · khac_nhieu: thu thêm nhưng ly tăng chủ yếu ở giờ / món khác
 *  cho: chưa đủ số. */
function ketLuan(k, truoc, sau) {
  if (!k.n) return { ket_luan: 'cho', ly_do: 'moi_chay' };
  const tron = (x) => Math.round(x * 10) / 10;   // như số trên màn: không nói "bán thêm 0 ly"
  const du = (x) => x.ngay_ban >= k.n * TI_LE_NGAY_BAN;
  if (!du(truoc)) return { ket_luan: 'cho', ly_do: 'truoc_it' };
  if (!du(sau)) return { ket_luan: 'cho', ly_do: 'sau_it' };
  const tb = (x) => ({ ly: x.ly / x.ngay_ban, ly_ngay: x.ly_ngay / x.ngay_ban, tien: x.tien / x.ngay_ban }), a = tb(truoc), b = tb(sau);
  if (!(a.tien > 0)) return { ket_luan: 'cho', ly_do: 'truoc_it' };
  const doi = Math.round(((b.tien - a.tien) / a.tien) * 1e6) / 1e6, them = tron(tron(b.ly) - tron(a.ly)), ngoai = tron((b.ly_ngay - b.ly) - (a.ly_ngay - a.ly));
  const dong = them >= LY_DANG_KE && them >= a.ly * TI_LE_LY;
  const kq = doi >= CHENH_DANG_KE ? (!dong ? ['ngang', 'khong_nho'] : ngoai > them ? ['ngang', 'khac_nhieu'] : ['tot', 'dong_hon'])
    : doi <= -CHENH_DANG_KE ? ['xau', !dong ? 'khong_dong' : -ngoai >= them / 2 ? 'doi_gio' : 'giam_nhieu'] : ['ngang', dong ? 'dong_khong_loi' : 'khong_doi'];
  const cap = (t, lam) => [lam(a[t]), lam(b[t])];
  return { ket_luan: kq[0], ly_do: kq[1], ly: cap('ly', tron), ly_ngay: cap('ly_ngay', tron), tien_ngay: cap('tien', Math.round) };
}

// ─── Đọc ───
/** Phần chung mọi hộ: các lần Giờ vàng + các đợt giảm giá, mới trước, mỗi loại tối đa SO_DOT_TOI_DA. `sach` = số ngày bán giá thường liền trước: từ lúc lần / đợt KHÁC
 *  cùng giờ / cùng món (kể cả lần không liệt kê) kết thúc tới lúc lần này bắt đầu. */
async function docChung(csdl, homNay = getNow().slice(0, 10)) {
  const o = KHOA_GV.map(() => '?').join(', ');
  const [cd, nk, dots, mon, cuoiBan] = await Promise.all([
    csdl.query(`SELECT key, value FROM pos_settings WHERE key IN (${o})`, KHOA_GV),
    csdl.query(`SELECT luc, khoa, cu FROM pos_nhat_ky_cai_dat WHERE cua = 'cai_dat' AND khoa IN (${o}) ORDER BY luc, id`, KHOA_GV),
    csdl.query('SELECT id, ten, tu_ngay, den_ngay, bat FROM pos_dot_giam WHERE he_so_diem IS NULL AND tu_ngay < ? ORDER BY tu_ngay DESC, id DESC', [homNay]),
    csdl.query('SELECT dot_id, product_id FROM pos_dot_giam_mon'),
    csdl.query(`SELECT i.dot_id AS id, MAX(DATE(o.created_at)) AS cuoi FROM pos_order_items i JOIN pos_orders o ON o.id = i.order_id WHERE i.dot_id IN (SELECT id FROM pos_dot_giam WHERE COALESCE(bat, 0) = 0) AND ${DT_O} GROUP BY 1`),
  ]);
  const gv = [], dot = [];
  for (const x of lanGioVang(nk, Object.fromEntries(KHOA_GV.map((k) => [k, cd.find((c) => c.key === k)?.value ?? null])))) {
    let dau = null;
    if (!x.tu_luc) [{ dau }] = await csdl.query(`SELECT MIN(DATE(o.created_at)) AS dau FROM pos_orders o WHERE o.flash_discount > 0 AND ${DT_O} AND (? IS NULL OR o.created_at < ?)`, [x.den_luc, x.den_luc]);   // cả quán: ngày bật là của quán
    const t = ngayTron(x, homNay, dau);
    if (!t.tu || (t.tu > t.den && x.den_luc)) continue;   // không trọn ngày nào
    gv.push({ ma: `gv:${t.tu}:${x.start}-${x.end}`, loai: 'gio_vang', ten: 'Giờ vàng', gio: [x.start, x.end], dang_chay: !x.den_luc, ...t, luc: [x.tu_luc || t.tu, x.den_luc || XA_NHAT] });
  }
  const cuoi = new Map(cuoiBan.map((c) => [n(c.id), c.cuoi]));
  for (const d of dots) {
    let den = d.den_ngay < homNay ? d.den_ngay : congNgay(homNay, -1);
    if (!n(d.bat)) { const c = cuoi.get(n(d.id)); if (!c) continue; if (c < den) den = c; }   // tắt giữa chừng: tới ngày cuối còn bán giá đợt; tắt khi chưa bán: bỏ
    dot.push({ ma: `dot:${d.id}`, loai: 'dot_giam', id: n(d.id), ten: d.ten, mon: mon.filter((m) => n(m.dot_id) === n(d.id)).map((m) => n(m.product_id)), dang_chay: !!n(d.bat) && d.den_ngay >= homNay, tu: d.tu_ngay, den });
  }
  const gan = (ds, cung) => ds.slice(0, SO_DOT_TOI_DA).map((x) => ({ ...x, sach: Math.min(...ds.filter((y) => y !== x && y.tu < x.tu && cung(x, y)).map((y) => Math.max(0, soNgay(y.den, x.tu) - 2))) }));
  return { homNay, ds: [...gan(gv, (x, y) => chungGio(x.gio, y.gio)), ...gan(dot, (x, y) => x.mon.some((m) => y.mon.includes(m)))] };
}

/** Danh sách khuyến mãi đem ra xem được, mới trước. `doc` = hàm đọc đã lọc theo hộ; `chung` = docChung đã đọc sẵn (nhiều hộ: đọc một lần). */
async function danhSach(doc, csdl, chung = docChung(csdl)) {
  const { homNay, ds } = await chung, tuLuot = congNgay(homNay, -SO_NGAY_LUOT + 1), khoang = [tuLuot, homNay, SO_DOT_TOI_DA];
  const [ct, vc] = await Promise.all([
    doc(`SELECT d.chuong_trinh_id AS id, MAX(d.ten_ct) AS ten, MAX(d.luc) AS moi FROM pos_don_ct d JOIN pos_orders o ON o.id = d.order_id WHERE ${DT_O} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1 ORDER BY moi DESC LIMIT ?`, khoang),
    doc(`SELECT g.mau_id AS id, MAX(m.ten) AS ten, MAX(g.used_at) AS moi FROM pos_voucher_grants g JOIN pos_orders o ON o.id = g.used_order_id JOIN pos_mau_voucher m ON m.id = g.mau_id
      WHERE g.status = 'used' AND ${DT_O} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1 ORDER BY moi DESC LIMIT ?`, khoang),
  ]);
  return [...ds, ...ct.map((c) => ({ ma: `ct:${c.id}`, loai: 'chuong_trinh', id: n(c.id), ten: c.ten, tu: tuLuot, den: homNay })),
    ...vc.map((v) => ({ ma: `vc:${v.id}`, loai: 'voucher', id: n(v.id), ten: v.ten, tu: tuLuot, den: homNay }))];
}

/** Ly theo ngày của [tu, den]: cả ngày và phần khuyến mãi (Giờ vàng: trong giờ; đợt: các món của đợt). */
async function lyTheoNgay(doc, km, tu, den) {
  const gio = "substr(o.created_at, 12, 5)", phan = km.loai === 'gio_vang' ? (km.gio[0] < km.gio[1] ? `(${gio} >= ? AND ${gio} < ?)` : `(${gio} >= ? OR ${gio} < ?)`) : `oi.product_id IN (${km.mon.map(() => '?').join(', ') || 'NULL'})`;
  return doc(`SELECT DATE(o.created_at) AS ngay, SUM(oi.quantity) AS ly_ngay, SUM(CASE WHEN ${phan} THEN oi.quantity ELSE 0 END) AS ly
    FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id WHERE ${DK_LY} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1`, [...(km.loai === 'gio_vang' ? km.gio : km.mon), tu, den]);
}
/** Σ tiền món theo ngày → Map. */
async function tienTheoNgay(doc, csdl, ho, tu, den) {
  const ra = new Map();
  for (const x of await khoanThue(csdl, doc, ho, { tu, den })) if (x.mon > 0) ra.set(x.ngay, (ra.get(x.ngay) || 0) + x.tien);
  return ra;
}

/** Một khuyến mãi theo ngày → kết quả. `ho` = id hộ | null (quán một hộ). */
async function xemTheoNgay(km, { doc, csdl, ho }) {
  const k = kySo(km.tu, km.den, km.sach), homNay = getNow().slice(0, 10), denThat = km.dang_chay ? homNay : km.den, so = k.sau ? [k.sau.tu, k.sau.den] : ['', ''];
  const TRONG = (tien) => `SUM(${tien}) AS n, SUM(CASE WHEN DATE(o.created_at) BETWEEN ? AND ? THEN ${tien} ELSE 0 END) AS trong`;   // cả lần chạy · trong những ngày đem so
  // Giờ vàng đếm theo LÚC bật – tắt, không theo ngày: ngày đổi khung giờ nằm ở cả hai lần chạy
  const [giam] = km.loai === 'gio_vang'
    ? await doc(`SELECT ${TRONG('o.flash_discount')} FROM pos_orders o WHERE ${DT_O} AND o.created_at >= ? AND o.created_at < ?`, [...so, ...km.luc])
    : await doc(`SELECT ${TRONG('(oi.unit_price - oi.dot_unit_price) * oi.quantity')} FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id WHERE ${DT_O} AND oi.dot_id = ? AND oi.dot_unit_price IS NOT NULL AND DATE(o.created_at) BETWEEN ? AND ?`, [...so, km.id, km.tu, denThat]);
  const ben = (kh, ly, tien) => { const trong = ly.filter((x) => x.ngay >= kh.tu && x.ngay <= kh.den && n(x.ly_ngay) > 0);
    return { ngay_ban: trong.length, ly: trong.reduce((t, x) => t + n(x.ly), 0), ly_ngay: trong.reduce((t, x) => t + n(x.ly_ngay), 0), tien: [...tien].reduce((t, [d, v]) => t + (d >= kh.tu && d <= kh.den ? v : 0), 0) }; };
  let kl = null;
  if (!k.n && k.so_ngay >= TUAN) kl = { ket_luan: 'cho', ly_do: 'truoc_da_giam' };   // đủ ngày chạy mà trước đó chưa trọn tuần giá thường
  else if (k.n && !(n(giam?.trong) > 0)) kl = { ket_luan: 'cho', ly_do: 'chua_giam' };   // bật mà chưa chọn món nào: thu thêm cũng không phải nhờ khuyến mãi
  else if (k.n) { const [ly, tien] = await Promise.all([lyTheoNgay(doc, km, k.truoc.tu, k.sau.den), tienTheoNgay(doc, csdl, ho, k.truoc.tu, k.sau.den)]); kl = ketLuan(k, ben(k.truoc, ly, tien), ben(k.sau, ly, tien)); }
  return { kieu: 'ngay', so_ngay: k.so_ngay, so_ngay_so: k.n, truoc: k.truoc || null, sau: k.sau || null, da_giam: Math.round(n(giam?.n)), ...(kl || ketLuan(k)) };
}

/** Chương trình / mẫu voucher → số lượt. Khách trả = tiền món (không phí giao) trừ tiền đã hoàn; đơn đã hoàn hết tiền món: không đếm. Khách mới = số điện thoại chưa có đơn nào còn tính TRƯỚC đơn đó (cả quán). */
async function xemTheoLuot(km, { doc }) {
  const nguon = km.loai === 'chuong_trinh'
    ? `SELECT d.order_id AS don, d.sdt AS sdt, COALESCE(x.giam_ct, 0) AS tang FROM pos_don_ct d JOIN pos_orders x ON x.id = d.order_id WHERE d.chuong_trinh_id = ?`
    : "SELECT g.used_order_id AS don, g.customer_phone AS sdt, COALESCE(g.so_tien_giam, 0) AS tang FROM pos_voucher_grants g WHERE g.status = 'used' AND g.mau_id = ?";
  const [r] = await doc(`SELECT COUNT(*) AS don, SUM(y.tang) AS tang, SUM(y.mon - y.hoan) AS tra,
      COUNT(DISTINCT CASE WHEN COALESCE(y.sdt, '') <> '' AND NOT EXISTS (SELECT 1 FROM main.pos_orders c WHERE c.customer_phone = y.sdt AND c.status <> 'cancelled' AND c.created_at < y.luc) THEN y.sdt END) AS moi
    FROM (SELECT t.sdt, t.tang, o.created_at AS luc, o.total - COALESCE(o.shipping_fee, 0) AS mon, COALESCE((SELECT SUM(h.so_tien) FROM pos_hoan_tien h WHERE h.order_id = o.id), 0) AS hoan
      FROM (SELECT don, MAX(sdt) AS sdt, SUM(tang) AS tang FROM (${nguon}) GROUP BY don) t JOIN pos_orders o ON o.id = t.don WHERE ${DT_O} AND DATE(o.created_at) BETWEEN ? AND ?) y
    WHERE y.hoan = 0 OR y.hoan < y.mon`, [km.id, km.tu, km.den]);
  return { kieu: 'luot', so_don: n(r?.don), da_giam: Math.round(n(r?.tang)), khach_tra: Math.round(n(r?.tra)), khach_moi: n(r?.moi) };
}
const xem = (km, ng) => (km.loai === 'gio_vang' || km.loai === 'dot_giam' ? xemTheoNgay : xemTheoLuot)(km, ng);

/** Khuyến mãi KHÁC chạy chung thời gian đang so → tên (để màn nhắc: số so có thể lẫn). */
const chayChung = (km, kq, ds) => (kq.truoc ? [...new Set(ds.filter((x) => x.ma !== km.ma && (x.loai === 'gio_vang' || x.loai === 'dot_giam') && x.tu <= kq.sau.den && x.den >= kq.truoc.tu)
  .map((x) => (x.loai === 'gio_vang' ? `Giờ vàng ${x.gio.join(' – ')}` : x.ten)))] : []);

/** Cửa màn: danh sách + kết quả của `ma` (không gửi / không còn → cái đầu). */
async function manKhuyenMai(doc, csdl, ho, ma) {
  const ds = await danhSach(doc, csdl), km = ds.find((x) => x.ma === ma) || ds[0] || null, kq = km && await xem(km, { doc, csdl, ho });
  const gon = ({ mon, id, luc, sach, ...x }) => x;   // eslint-disable-line no-unused-vars
  return { ds: ds.map(gon), chon: km ? { ...gon(km), ...kq, ...(kq.kieu === 'ngay' ? { chay_chung: chayChung(km, kq, ds) } : {}) } : null };
}

module.exports = { lanGioVang, ngayTron, kySo, chungGio, ketLuan, docChung, danhSach, xem, chayChung, manKhuyenMai, SO_NGAY_LUOT, KHOA_GV };
