/**
 * QUA-TANG-1 — GIFT CARD: MỌI quy tắc nằm ở đây; routes/gift-card.js (quầy), routes/kh/giftCard.js (App), orders.js (bán), doiSoat.js (Đối soát) chỉ gọi.
 * - Bán = đơn riêng đi đúng taoDon (thân `gift_card: { menh_gia_id, so_luong }`), dòng hàng product_id = ID_GIFT_TU − mã mệnh giá — NẰM TRONG dải nạp
 *   (viKhach.js ID_NAP_TU) nên mọi khoá của đơn nạp tự áp: không huỷ / xoá / hoàn / sự cố, không là doanh thu, không điểm, không mã bill.
 * - Mã: 12 ký tự ngẫu nhiên (crypto) từ 31 ký tự không dễ nhầm; một lần; thuộc người mua (NULL = khách lẻ) tới khi có người nhập.
 * - Nhập: `vao_tk` vào ví người nhận qua ghiVi loại 'gift_card' — chênh thẻ KM vào ngăn thưởng (chủ quán Q2: như gói nạp), không hạn, không cộng tổng nạp.
 * - Trạng thái SUY RA (MỘT biểu thức SQL — sqlTrangThai): huỷ > đã nhập > hết hạn (hạn ≤ lúc xét: ĐÚNG mốc = hết) > chưa nhập.
 * - Bảng: nang_cap/056_gift_card.js. Chỉ file này (và backup.js) viết SQL trên pos_gift_card* — bài thử thu_QUATANG1.js mục D canh.
 */
const crypto = require('crypto');
const { query, queryOne, run } = require('../database');
const { getNow, addMonthsSafe } = require('./helpers');
const gioiHan = require('./gioiHanDangNhap');   // 5 lần sai / (người nhập, nơi gõ) · 20 / nơi gõ · 15 phút — khuôn đăng nhập quầy
const { ID_GIFT_TU, sqlDonGift } = require('./viKhach');   // −3000000: dải con của dải nạp — đơn gift thừa hưởng mọi khoá đơn nạp
const CHU = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // bỏ 0 O 1 I L
const DO_DAI_MA = 12;
const SO_THE_TOI_DA = 10;    // số thẻ một đơn
const LINK_NHAN = 'https://tuquyduong.com/nhanqua?ma=';   // QR trên phiếu in (thư App KH 05.12) — quầy / App nhập nhận cả link lẫn mã trần
const BANG_THE = 'pos_gift_card';   // tên bảng thẻ cho danh sách bảng của dọn dữ liệu thử (donThu.js) — SQL vẫn chỉ ở file này
const MAC_DINH = { km_toi_da_thang: 0, han_thang: 12 };   // chủ quán Q3c: chưa cài = không bán thẻ KM; phiếu A1: hạn 12 tháng
const LOI = {
  GIFT_KHONG_CO: [404, 'Không có mã gift card này'],
  GIFT_HET_HAN: [400, 'Mã gift card đã quá hạn nhận'],
  GIFT_DA_NHAP: [409, 'Mã gift card đã được nhập'],
  GIFT_DA_HUY: [409, 'Mã này đã bị huỷ'],
};
const loi = (code) => ({ loi: [LOI[code][0], code, LOI[code][1]] });

const sinhMa = () => Array.from({ length: DO_DAI_MA }, () => CHU[crypto.randomInt(CHU.length)]).join('');
/** Mã người gõ / quét → mã lưu (bỏ khoảng trắng, gạch; chữ hoa) | null. Quét QR phiếu ra link `…?ma=<mã>` → lấy phần `ma`. */
function chuanMa(s) {
  let x = String(s ?? '');
  const q = /[?&]ma=([^&#]*)/.exec(x);
  if (q) { try { x = decodeURIComponent(q[1]); } catch { return null; } }
  const m = x.replace(/[\s-]/g, '').toUpperCase();
  return m.length === DO_DAI_MA ? m : null;
}
/** Mã hiện cho người: XXXX-XXXX-XXXX; `che` → giữa thành ****. */
const hienMa = (ma, che = false) => `${ma.slice(0, 4)}-${che ? '****' : ma.slice(4, 8)}-${ma.slice(8)}`;
const vnd = (n) => Number(n).toLocaleString('vi-VN') + 'đ';
/** Tên dòng hàng — MỘT chỗ dựng cho quầy (orders.js) và thân đơn App chưa trả (donApp.js). */
const tenDong = (mg) => (mg.vao_tk > mg.khach_tra ? `🎁 Gift card ${vnd(mg.vao_tk)} (trả ${vnd(mg.khach_tra)})` : `🎁 Gift card ${vnd(mg.vao_tk)}`);
/** Biểu thức trạng thái — MỘT dấu ? = lúc xét. */
const sqlTrangThai = `CASE WHEN huy_luc IS NOT NULL THEN 'da_huy' WHEN nhap_luc IS NOT NULL THEN 'da_nhap'
  WHEN het_han_nhap <= ? THEN 'het_han' ELSE 'chua_nhap' END`;

async function docCaiDat(q = { queryOne }) {
  const r = await q.queryOne('SELECT km_toi_da_thang, han_thang FROM pos_gift_card_cai_dat WHERE id = 1');
  return r ? { km_toi_da_thang: Number(r.km_toi_da_thang), han_thang: Number(r.han_thang) } : { ...MAC_DINH };
}

const TRUONG_MG = 'id, ten, khach_tra, vao_tk, is_active, thu_tu';
/** Mệnh giá đang bật, thứ tự quầy — MỘT câu cho quầy và App. */
const menhGiaBat = () => query(`SELECT ${TRUONG_MG} FROM pos_gift_card_menh_gia WHERE is_active = 1 ORDER BY thu_tu, khach_tra, id`);
/** Một mệnh giá ĐANG BẬT (bán ở quầy / App) | null. */
const menhGiaBan = (id) => queryOne(`SELECT ${TRUONG_MG} FROM pos_gift_card_menh_gia WHERE id = ? AND is_active = 1`, [id]);

const docMenhGia = (id) => queryOne(`SELECT ${TRUONG_MG} FROM pos_gift_card_menh_gia WHERE id = ?`, [id]);
/** Cài đặt: mọi mệnh giá (cả tắt). */
const tatCaMenhGia = () => query(`SELECT ${TRUONG_MG} FROM pos_gift_card_menh_gia ORDER BY is_active DESC, thu_tu, khach_tra, id`);
const soNguyen = (x) => typeof x === 'number' && Number.isInteger(x);
/** Kiểm một mệnh giá đủ trường (sau khi gộp phần sửa vào bản cũ). → lời lỗi | null. */
function kiemMenhGia(g) {
  if (typeof g.ten !== 'string' || !g.ten.trim() || g.ten.trim().length > 60) return 'Tên mệnh giá không được trống (tối đa 60 ký tự)';
  if (!soNguyen(g.khach_tra) || g.khach_tra <= 0) return '"Khách trả" phải là số đồng nguyên lớn hơn 0';
  if (!soNguyen(g.vao_tk) || g.vao_tk < g.khach_tra) return '"Vào tài khoản" phải là số đồng nguyên, không nhỏ hơn "Khách trả"';
  if (!soNguyen(g.thu_tu)) return 'Thứ tự phải là số nguyên';
  return null;
}
/** Thêm (cu = null) / sửa một mệnh giá đã kiểm. → dòng mới đọc lại. */
async function luuMenhGia(cu, g, bat, nguoi, q = { run }) {   // NHATKY-CAIDAT-1: q = tx của cửa (ghi cùng nhật ký); route đọc lại dòng sau khi chốt
  const now = getNow();
  if (cu) {
    await q.run(`UPDATE pos_gift_card_menh_gia SET ten = ?, khach_tra = ?, vao_tk = ?, is_active = ?, thu_tu = ?, updated_at = ?, updated_by = ? WHERE id = ?`,
      [g.ten.trim(), g.khach_tra, g.vao_tk, bat, g.thu_tu, now, nguoi, cu.id]);
    return { id: Number(cu.id) };
  }
  const r = await q.run(`INSERT INTO pos_gift_card_menh_gia (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [g.ten.trim(), g.khach_tra, g.vao_tk, bat, g.thu_tu, now, now, nguoi]);
  return { id: Number(r.lastInsertRowid) };
}
/** Cài đặt gift card (đã kiểm ở route): hạn nhận ≥ 1 tháng, trần thẻ KM ≥ 0. */
const luuCaiDat = (cd, nguoi, q = { run }) => q.run(`INSERT INTO pos_gift_card_cai_dat (id, km_toi_da_thang, han_thang, updated_at, updated_by) VALUES (1, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET km_toi_da_thang = excluded.km_toi_da_thang, han_thang = excluded.han_thang, updated_at = excluded.updated_at,
  updated_by = excluded.updated_by`, [cd.km_toi_da_thang, cd.han_thang, getNow(), nguoi]);

/** Đầu tháng (giờ VN) của `luc` và đầu tháng sau — chuỗi so được với mua_luc. */
function thang(luc) {
  const y = Number(luc.slice(0, 4)), m = Number(luc.slice(5, 7));
  const sau = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
  return [luc.slice(0, 7) + '-01T00:00:00', sau + '-01T00:00:00'];
}

/**
 * Trần thẻ khuyến mãi / người mua / tháng lịch (chủ quán Q3b: theo NGƯỜI MUA, thẻ đã huỷ không tính). Gọi TRƯỚC giao dịch (tính thử / báo giá App báo
 * sớm) và lặp lại TRONG giao dịch ghi (khoá ghi độc quyền — hai đơn cùng lúc). `q` = database hoặc tx. → { status, body } lỗi | null.
 */
async function kiemTranKm(q, sdt, soMoi, luc = getNow()) {
  if (!(soMoi > 0)) return null;
  const cd = await docCaiDat(q);
  const [dau, sau] = thang(luc);
  const r = await q.queryOne(`SELECT COUNT(*) AS n FROM pos_gift_card WHERE mua_sdt = ? AND khuyen_mai = 1 AND huy_luc IS NULL
    AND mua_luc >= ? AND mua_luc < ?`, [sdt, dau, sau]);
  if (Number(r?.n || 0) + soMoi <= cd.km_toi_da_thang) return null;
  return { status: 400, body: { code: 'GIFT_KM_HET_LUOT',
    error: `Mỗi khách mua tối đa ${cd.km_toi_da_thang} thẻ khuyến mãi mỗi tháng — tháng này còn ${Math.max(0, cd.km_toi_da_thang - Number(r?.n || 0))}` } };
}

/** Sinh `soLuong` thẻ của đơn TRONG giao dịch tạo đơn (tx). Đụng mã (cực hiếm) → sinh lại, tối đa 5 lần mỗi thẻ. → [{ ma, vao_tk, het_han_nhap }]. */
async function taoThe(tx, { mg, soLuong, orderId, sdt, luc }) {
  const { han_thang } = await docCaiDat(tx);
  const het = addMonthsSafe(new Date(luc + 'Z'), han_thang).toISOString().slice(0, 19);   // phép UTC thuần trên giờ VN (GIO-VN-1)
  const ds = [];
  for (let i = 0; i < soLuong; i++) {
    let ma = null;
    for (let lan = 0; lan < 5 && !ma; lan++) {
      const thu = sinhMa();
      const r = await tx.run(`INSERT INTO pos_gift_card (ma, menh_gia_id, ten, khach_tra, vao_tk, khuyen_mai, order_id, mua_sdt, mua_luc, het_han_nhap)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(ma) DO NOTHING`,
      [thu, mg.id, mg.ten, mg.khach_tra, mg.vao_tk, mg.vao_tk > mg.khach_tra ? 1 : 0, orderId, sdt || null, luc, het]);
      if (r.changes === 1) ma = thu;
    }
    if (!ma) throw new Error('QUA-TANG-1: không sinh được mã gift card mới sau 5 lần');
    ds.push({ ma, vao_tk: mg.vao_tk, het_han_nhap: het });
  }
  return ds;
}

/** Thư App KH 05.12: CHÍNH người đã nhập nhập lại (bấm lại / mạng chập) → { vao_tk, so_du, daNhapTruoc: true }, ví không cộng lần hai | null.
 * Chỉ khớp mã ĐÃ nhập bởi đúng `sdt` — không cho biết gì về mã của người khác. */
async function nhapLai(q, m, sdt) {
  const t = await q.queryOne('SELECT vao_tk FROM pos_gift_card WHERE ma = ? AND nhap_sdt = ? AND nhap_luc IS NOT NULL', [m, sdt]);
  if (!t) return null;
  const w = await q.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]);
  return { vao_tk: Number(t.vao_tk), so_du: Number(w?.balance || 0), daNhapTruoc: true };
}

/**
 * Nhập mã vào ví `sdt` TRONG giao dịch ghi `tx` (App + quầy cùng hàm). Đọc thẻ trong giao dịch → lỗi đúng trạng thái; rồi chiếm thẻ bằng MỘT câu
 * UPDATE có điều kiện (chưa nhập · chưa huỷ · còn hạn) và kiểm changes trước khi cộng ví. → { loi: [status, code, lời] } | { vao_tk, so_du, daNhapTruoc }.
 */
async function nhapMa(tx, { ma, sdt, nguoi, luc = getNow() }) {
  const m = chuanMa(ma);
  if (!m) return loi('GIFT_KHONG_CO');
  const t = await tx.queryOne(`SELECT id, khach_tra, vao_tk, nhap_sdt, ${sqlTrangThai} AS tt FROM pos_gift_card WHERE ma = ?`, [luc, m]);
  if (!t) return loi('GIFT_KHONG_CO');
  if (t.tt === 'da_nhap' && t.nhap_sdt === sdt) return nhapLai(tx, m, sdt);   // hai lần bấm cùng lúc: lần sau tới đây
  if (t.tt !== 'chua_nhap') return loi({ da_huy: 'GIFT_DA_HUY', da_nhap: 'GIFT_DA_NHAP', het_han: 'GIFT_HET_HAN' }[t.tt]);
  const u = await tx.run(`UPDATE pos_gift_card SET nhap_sdt = ?, nhap_luc = ?, nhap_boi = ? WHERE id = ? AND nhap_luc IS NULL AND huy_luc IS NULL
    AND het_han_nhap > ?`, [sdt, luc, nguoi, t.id, luc]);
  if (u.changes !== 1) return loi('GIFT_DA_NHAP');
  const { ghiVi } = require('../routes/wallets');   // nạp muộn: wallets.js không phụ thuộc file này
  const r = await ghiVi(tx, { phone: sdt, loai: 'gift_card', soTien: Number(t.vao_tk), thuong: Number(t.vao_tk) - Number(t.khach_tra), cachTra: 'gift_card',
    ghiChu: `Nhập gift card …${m.slice(-4)}`, nguoi, luc });
  return { vao_tk: Number(t.vao_tk), so_du: r.sau, daNhapTruoc: false };
}

/** Chạy `lam(tx)` trong một giao dịch ghi; kết quả `{ loi }` → rollback (khuôn kho/duong.js trên trongGiaoDich của wallets.js). */
const giaoDich = (lam) => require('../routes/wallets').trongGiaoDich(async (tx) => { const r = await lam(tx); return r.loi ? { ...r, huy: true } : r; });

/**
 * Nhập mã có GIỚI HẠN THỬ — MỘT hàm cho App và quầy. `noi` = nơi gõ (App: 'gift#' + IP thật; quầy: 'giftq#' + mã nhân viên), `sdt` = ví nhận.
 * Giữ lượt TRƯỚC khi đọc mã (gửi dồn cũng chỉ so tối đa 5 lần); CHỈ nhập thành công trả lại lượt — mã đã nhập / huỷ / hết hạn vẫn tính một lần thử
 * (không dùng được để xoá đếm khi dò mã; nhập lại mã mình đã nhập cũng KHÔNG xoá đếm). → { loi: [status, code, lời] } | { vao_tk, so_du, daNhapTruoc }.
 */
async function nhapCoGioiHan({ noi, sdt, ma, nguoi }) {
  const m = chuanMa(ma);
  const lai = m && await nhapLai({ queryOne }, m, sdt);   // nhập lại mã của mình: tra TRƯỚC khi giữ lượt — không tính là lần sai, không xoá đếm
  if (lai) return lai;
  if (gioiHan.giuLuot(noi, sdt).chan) return { loi: [429, 'QUA_NHIEU_LAN', 'Thử quá nhiều lần — đợi một lúc rồi thử lại'] };
  const kq = await giaoDich((tx) => nhapMa(tx, { ma, sdt, nguoi }));
  if (!kq.loi && !kq.daNhapTruoc) gioiHan.dangNhapDung(noi, sdt);
  return kq;
}

/** CAN-DUYET-2 — lý do huỷ (1–200 ký tự): MỘT chỗ cho POST /gift-card/:id/huy và xin huỷ qua Cần duyệt. → { lyDo } | { loi } */
function kiemLyDoHuy(b) {
  const lyDo = typeof b?.ly_do === 'string' ? b.ly_do.trim() : '';
  return !lyDo || lyDo.length > 200 ? { loi: [400, 'GIFT_CAN_LY_DO', 'Ghi lý do huỷ (tối đa 200 ký tự)'] } : { lyDo };
}

/** Huỷ thẻ CHƯA nhập (còn hạn) — chủ quán qua PIN ở route; CAN-DUYET-2: hoặc người duyệt / quản lý làm thẳng (server/viec, quyền đã kiểm ở đó).
 *  Không đụng ví / đơn: tiền hoàn tay (C3). → { loi } | {}. */
async function huyThe(tx, { id, lyDo, nguoi, luc = getNow() }) {
  const t = await tx.queryOne(`SELECT ${sqlTrangThai} AS tt FROM pos_gift_card WHERE id = ?`, [luc, id]);
  if (!t) return loi('GIFT_KHONG_CO');
  if (t.tt !== 'chua_nhap') return loi({ da_huy: 'GIFT_DA_HUY', da_nhap: 'GIFT_DA_NHAP', het_han: 'GIFT_HET_HAN' }[t.tt]);
  const u = await tx.run(`UPDATE pos_gift_card SET huy_luc = ?, huy_boi = ?, huy_ly_do = ? WHERE id = ? AND nhap_luc IS NULL AND huy_luc IS NULL
    AND het_han_nhap > ?`, [luc, nguoi, lyDo, id, luc]);
  return u.changes === 1 ? {} : loi('GIFT_DA_NHAP');
}

/**
 * Người BÁN thẻ (chủ quán Q-S4, vòng sửa 4) = người TẠO phiên thanh toán của đơn (không phải người xác nhận tay / chốt — họ là `created_by`); đơn không qua
 * phiên → người tạo đơn; đơn App (phiên nối pos_don_app) → NULL: không nhân viên nào khớp. Một câu SQL dùng chung cho quyền in và cờ `in_lan_dau` của màn.
 */
const NGUOI_BAN = `(SELECT CASE WHEN p.id IS NULL THEN o.created_by WHEN EXISTS (SELECT 1 FROM pos_don_app a WHERE a.phien_id = p.id) THEN NULL ELSE p.nguoi_tao END
  FROM pos_orders o LEFT JOIN pos_phien_thanh_toan p ON p.order_id = o.id WHERE o.id = pos_gift_card.order_id ORDER BY p.id LIMIT 1)`;
const IN_LAN_DAU = `(lan_in = 0 AND ${NGUOI_BAN} = ?)`;   // ? = người gọi — in lần đầu không PIN

/** Thẻ đã mua của một SĐT (App "Quà đã mua" + quầy hồ sơ khách) hoặc của một đơn — kèm trạng thái lúc này + `in_lan_dau` của `nguoi` (null → 0), mới nhất trước. */
const docThe = (dk, p, nguoi = null, luc = getNow()) => query(`SELECT id, ma, ten, khach_tra, vao_tk, order_id, mua_luc, het_han_nhap, nhap_luc, lan_in,
  ${sqlTrangThai} AS trang_thai, CASE WHEN ${IN_LAN_DAU} THEN 1 ELSE 0 END AS in_lan_dau FROM pos_gift_card WHERE ${dk} ORDER BY mua_luc DESC, id DESC`, [luc, nguoi, ...p]);
const theCuaKhach = (sdt, nguoi) => docThe('mua_sdt = ?', [sdt], nguoi);
/** VIEC-DUYET-1: MỘT thẻ cho đường xin / duyệt in (server/viec) — trạng thái lúc xét + in_lan_dau của `nguoi`. `ma` chỉ để lấy 4 ký tự cuối, không trả ra ngoài. */
const docTheXin = (q, id, nguoi, luc = getNow()) => q.queryOne(`SELECT id, ma, order_id, mua_sdt, lan_in, ${sqlTrangThai} AS trang_thai,
  CASE WHEN ${IN_LAN_DAU} THEN 1 ELSE 0 END AS in_lan_dau FROM pos_gift_card WHERE id = ?`, [luc, nguoi, id]);
/** VIEC-DUYET-1: dữ liệu tờ cho lệnh TRẠM IN (hangDoiIn) — mã ĐẦY ĐỦ chỉ đi đường này (khoá trạm) và POST /in. */
async function theChoTram(id) {
  const t = await queryOne('SELECT ma, vao_tk, het_han_nhap FROM pos_gift_card WHERE id = ?', [id]);
  return t ? { ma_the: hienMa(t.ma), vao_tk: Number(t.vao_tk), het_han_nhap: t.het_han_nhap, link_qr: LINK_NHAN + t.ma } : null;
}
const theCuaDon = (orderId, nguoi) => docThe('order_id = ?', [orderId], nguoi);

/**
 * In / in lại phiếu: chỉ thẻ CHƯA nhập (chủ quán Q4) thuộc đơn `orderId` hoặc khách `sdt` mà thân nêu. Mã đầy đủ là tiền và máy chủ KHÔNG biết màn nào đang
 * mở (GET /don, /khach trả id cho mọi nhân viên — soát vòng 2), nên quyền theo NGƯỜI GỌI: không PIN chỉ in LẦN ĐẦU thẻ mà người gọi là người BÁN
 * (NGUOI_BAN — người tạo phiên; đơn App: không ai); in lại / thẻ người khác hoặc App bán → `chuQuanPin` (chủ quán đã qua PIN ở route).
 * Cộng lần in TƯƠNG ĐỐI + ghi người / lúc in gần nhất. → [{ id, ma, ten, vao_tk, het_han_nhap, lan_in }] | { loi }.
 */
async function ghiLanIn(tx, ids, { orderId, sdt, nguoi, chuQuanPin = false }, luc = getNow()) {
  const ds = [];
  for (const id of ids) {
    const u = await tx.run(`UPDATE pos_gift_card SET lan_in = lan_in + 1, in_boi = ?, in_luc = ? WHERE id = ? AND ${orderId ? 'order_id' : 'mua_sdt'} = ?
      AND nhap_luc IS NULL AND huy_luc IS NULL AND het_han_nhap > ?
      AND (? = 1 OR ${IN_LAN_DAU})`, [nguoi, luc, id, orderId || sdt, luc, chuQuanPin ? 1 : 0, nguoi]);
    if (u.changes !== 1) {
      return { loi: [409, 'GIFT_KHONG_IN_DUOC', 'Chỉ in mã chưa nhập, chưa huỷ, còn hạn. Nhân viên chỉ in lần đầu thẻ do chính mình bán — in lại cần chủ quán + PIN'] };
    }
    ds.push(await tx.queryOne('SELECT id, ma, ten, vao_tk, het_han_nhap, lan_in FROM pos_gift_card WHERE id = ?', [id]));
  }
  return ds;
}

/**
 * Đối soát kỳ [tu, den] (YYYY-MM-DD) — MỘT câu. Bán: theo ngày mua (tiền thật thu, gồm thẻ sau đó huỷ). Đã nhập / Huỷ: theo ngày xảy ra. Hết hạn: hạn rơi
 * vào kỳ (không quá bây giờ), chưa nhập / huỷ trước hạn. Chưa nhập: tại mốc cuối kỳ (không quá bây giờ) — nợ quán; `dau_ky` = chưa nhập tại giây cuối
 * ngày trước kỳ. Phương trình: đầu kỳ + bán (vào TK) − đã nhập − hết hạn − huỷ (vào TK) = chưa nhập cuối kỳ.
 * Đối chiếu với nguồn KHÁC bảng thẻ (soát vòng 1): `tien_don` = tiền mặt + CK của đơn gift theo ngày đơn (phải = bán · khách trả); `vi_nhap` = Σ sổ ví
 * loại gift_card theo ngày ghi (phải = đã nhập · vào TK). Phép so tính Ở ĐÂY (khop_*), màn Đối soát chỉ hiện (soát vòng 2 — LUAT §2).
 */
const HET = 'het_han_nhap >= ? AND het_han_nhap <= ? AND nhap_luc IS NULL AND (huy_luc IS NULL OR huy_luc >= het_han_nhap)';   // ? = đầu kỳ, mốc
const CON = 'mua_luc <= ? AND (nhap_luc IS NULL OR nhap_luc > ?) AND (huy_luc IS NULL OR huy_luc > ?) AND het_han_nhap > ?';   // 4 × mốc
async function soLieu(tu, den, doc = query) {
  const moc = [den + 'T23:59:59', getNow()].sort()[0], dau = tu + 'T00:00:00';
  const truoc = new Date(Date.parse(dau + 'Z') - 1000).toISOString().slice(0, 19);   // giây cuối ngày trước kỳ (phép UTC thuần trên giờ VN)
  const [r] = await doc(`SELECT
      SUM(CASE WHEN DATE(mua_luc) BETWEEN ? AND ? THEN 1 ELSE 0 END) AS ban_n,
      SUM(CASE WHEN DATE(mua_luc) BETWEEN ? AND ? THEN khach_tra ELSE 0 END) AS ban_tra,
      SUM(CASE WHEN DATE(mua_luc) BETWEEN ? AND ? THEN vao_tk ELSE 0 END) AS ban_vao,
      SUM(CASE WHEN DATE(nhap_luc) BETWEEN ? AND ? THEN 1 ELSE 0 END) AS nhap_n,
      SUM(CASE WHEN DATE(nhap_luc) BETWEEN ? AND ? THEN vao_tk ELSE 0 END) AS nhap_vao,
      SUM(CASE WHEN DATE(huy_luc) BETWEEN ? AND ? THEN 1 ELSE 0 END) AS huy_n,
      SUM(CASE WHEN DATE(huy_luc) BETWEEN ? AND ? THEN khach_tra ELSE 0 END) AS huy_tra,
      SUM(CASE WHEN DATE(huy_luc) BETWEEN ? AND ? THEN vao_tk ELSE 0 END) AS huy_vao,
      SUM(CASE WHEN ${HET} THEN 1 ELSE 0 END) AS het_n, SUM(CASE WHEN ${HET} THEN vao_tk ELSE 0 END) AS het_vao,
      SUM(CASE WHEN ${CON} THEN 1 ELSE 0 END) AS con_n, SUM(CASE WHEN ${CON} THEN vao_tk ELSE 0 END) AS con_vao,
      SUM(CASE WHEN ${CON} THEN khach_tra ELSE 0 END) AS con_tra,
      SUM(CASE WHEN ${CON} THEN 1 ELSE 0 END) AS dau_n, SUM(CASE WHEN ${CON} THEN vao_tk ELSE 0 END) AS dau_vao,
      (SELECT COALESCE(SUM(COALESCE(o.cash_amount, 0) + COALESCE(o.transfer_amount, 0)), 0) FROM pos_orders o WHERE ${sqlDonGift('o')}
        AND DATE(o.created_at) BETWEEN ? AND ?) AS tien_don,
      (SELECT COALESCE(SUM(amount), 0) FROM pos_balance_transactions WHERE type = 'gift_card' AND DATE(created_at) BETWEEN ? AND ?) AS vi_nhap
    FROM pos_gift_card`, [...Array(8).fill([tu, den]).flat(), dau, moc, dau, moc, ...Array(3).fill([moc, moc, moc, moc]).flat(),
    ...Array(2).fill([truoc, truoc, truoc, truoc]).flat(), tu, den, tu, den]);
  const n = (x) => Number(r?.[x] || 0);
  const kq = {
    ban: { so_the: n('ban_n'), khach_tra: n('ban_tra'), vao_tk: n('ban_vao') },
    dau_ky: { so_the: n('dau_n'), vao_tk: n('dau_vao') },
    da_nhap: { so_the: n('nhap_n'), vao_tk: n('nhap_vao') },
    chua_nhap: { so_the: n('con_n'), vao_tk: n('con_vao'), khach_tra: n('con_tra') },
    het_han: { so_the: n('het_n'), vao_tk: n('het_vao') },
    da_huy: { so_the: n('huy_n'), khach_tra: n('huy_tra'), vao_tk: n('huy_vao') },
  };
  const cuoi = kq.dau_ky.vao_tk + kq.ban.vao_tk - kq.da_nhap.vao_tk - kq.het_han.vao_tk - kq.da_huy.vao_tk;
  kq.doi_chieu = { tien_don: n('tien_don'), vi_nhap: n('vi_nhap'), cuoi_tinh: cuoi, khop_tien: n('tien_don') === kq.ban.khach_tra,
    khop_vi: n('vi_nhap') === kq.da_nhap.vao_tk, khop_phuong_trinh: cuoi === kq.chua_nhap.vao_tk };
  return kq;
}

module.exports = { ID_GIFT_TU, SO_THE_TOI_DA, BANG_THE, LINK_NHAN, MAC_DINH, LOI, sinhMa, chuanMa, hienMa, tenDong, sqlTrangThai, docCaiDat, menhGiaBat, menhGiaBan, docMenhGia, tatCaMenhGia, kiemMenhGia,
  luuMenhGia, luuCaiDat, kiemTranKm, taoThe, nhapMa, nhapCoGioiHan, giaoDich, kiemLyDoHuy, huyThe, theCuaKhach, theCuaDon, ghiLanIn, soLieu, docTheXin, theChoTram };
