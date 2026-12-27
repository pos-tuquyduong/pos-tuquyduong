/**
 * KH-MUA-1 — đơn App KH nhận tại quán (chủ quán chốt 30–31.10). KHÔNG có phép tính tiền nào ở đây:
 * - Báo giá = taoDon chế độ chỉ tính (CÙNG lời gọi POST /orders/tinh-thu); file này chỉ đổi tên trường sang dạng App.
 * - Tạo đơn = phiên thanh toán sẵn có (giuCho.js taoPhien → giữ ví / QR payOS; trả ví đủ → chotPhien ngay). Đơn thật chỉ có khi đã trả đủ.
 * - pos_don_app (nâng cấp 006) chỉ nối khách ↔ phiên + khoá gửi + tiến trình quầy. Tiến trình đọc ra bằng MỘT hàm tienTrinh; hết hạn
 *   không cần ghi gì (dangGiu chỉ đếm phiên `cho` còn hạn).
 * - Luật 4xx (chủ quán 31.10; câu hợp đồng sửa CK-NOIDUNG-1): trả lời 4xx của datDon = chưa tạo đơn, chưa giữ / trừ ví, KHÔNG giữ khoá gửi — TRỪ
 *   409 KHOA_GUI_DA_DUNG (khoá đã dùng quá 24 giờ / khác giỏ — có thể đã có đơn: mời xem Lịch sử đơn) và 409 KHO_BAN (chưa rõ — gửi lại CÙNG
 *   khoá); 401 là của tầng token, không phải datDon. Ở các 4xx còn lại dòng giữ khoá bị xoá,
 *   phiên lỡ tạo bị huỷ (finally). Ngoại lệ đã duyệt (Q8): chốt ví hỏng sau khi tạo phiên để lại một dòng phiên `loi` không giữ tiền.
 *   Ngoại lệ còn lại: taoPhien tự ném SAU khi giao dịch phiên đã ghi (phienId chưa về) → phiên `cho` mồ côi giữ ví tới hết hạn (HAN_PHUT) rồi
 *   tự nhả; App nhận 5xx, không 4xx.
 * - "Đã tạo xong" là cột `xong` riêng (soát vòng 2) — có phien_id KHÔNG có nghĩa là xong. App chỉ thấy đơn qua MỘT vị từ THAY_DUOC (xong = 1
 *   HOẶC phiên đã da_thu — đơn đã trả mà lỗi ném trước khi kịp đánh dấu xong): lưới 10 giây, đơn chưa trả của GET /don, huỷ. Tra khoá đọc cả
 *   dòng chưa xong (→ DANG_XU_LY); đơn đã trả (GET /don nhánh đơn thật, quầy, đổi tiến trình) đi theo phiên da_thu, không cần cột xong.
 * - Dọn dẹp (finally) đọc lại CSDL, không tin cờ trong bộ nhớ: phiên đã `da_thu` (lỗi ném SAU khi chốt ví đã ghi) → GIỮ dòng đơn App để
 *   gửi lại cùng khoá trả đúng đơn đó, không trừ ví lần hai (soát vòng 1).
 * - KH-THE-1 (chủ quán duyệt 09.11): dòng thẻ hạng `{ loai: 'the', hang_id, so_thang }` trong mon[] → `membership_buy` của CHÍNH đường quầy
 *   (taoDon: kiểm hạng / gói / hạng cao hơn, giá gói máy chủ, ghi sổ thẻ trong giao dịch chốt phiên) — không có hàm bán thẻ thứ hai.
 *   Giỏ không cần pha chế (gioCanPhaChe) bán mọi giờ và tự "xong" ngay lúc đã thu (tien_trinh_quay ghi sẵn lúc giữ khoá).
 * - KH-MUA-2 (giao Ahamove): giỏ `cach_nhan: 'giao'` mang `giao { ma_bao_phi, ten, sdt, ghi_chu? }` → `giao` của CHÍNH đường quầy (orders.js:
 *   phí ship = phí báo của máy chủ, giành báo phí trong giao dịch tạo đơn). Báo phí phải của CHÍNH khách token (khach_id, kiemBaoPhi — chung cho
 *   báo giá và đặt đơn); dòng đơn App giữ ma_bao_phi (UNIQUE) từ lúc giữ khoá → hai đơn cùng báo phí: một đơn, trước khi khách trả tiền.
 * - COMBO-1c: dòng combo `{ ma, so_luong, ghi_chu, chon: [{ o, ma, co, topping }] }` → dòng `combo_id` của CHÍNH đường quầy (utils/combo.js moCombo chia
 *   tiền). Ở đây chỉ dịch mã và gom các dòng máy chủ tính thành MỘT dòng có `thanh_phan` (monCombo) — tiền dòng = tổng các dòng đó, không tính lại.
 */
const crypto = require('crypto');
const { query, queryOne, run } = require('../database');
const { getNow, truGiay, soHdCuaMa, chuoiSoHd, cheSdt } = require('./helpers');   // cheSdt — KH-THEM-TT-1 (v67): SĐT người nhận che giữa, không bao giờ ra số đủ
const { taoDon, LY_DO_HUY } = require('../routes/orders');
const { layMenuQuay } = require('../routes/products');
const { docCaiDat, dangMo } = require('./gioHoatDong');
const { taoPhien, chotPhien, gomRes } = require('./giuCho');
const { laTrungKhoa } = require('../kho/tinh');
const { thanLoi } = require('../routes/kh/loi');
const { dongHoaDonKhach } = require('./dongHoaDon');
const { tenCo, MA_CO_TOI_DA } = require('./coLy');   // CO-LY-1
const { dungThanhToan, tinhGiam } = require('../routes/hoaDon');
const { tien } = require('./nhatKyDon');
const { laDongThe } = require('./membershipStatus');
const { ID_NAP_TU, ID_GIFT_TU, tenDongNap, donKhongDungQua } = require('./viKhach');
const giftCard = require('./giftCard');   // QUA-TANG-1: dòng gift của App — tên dòng, mệnh giá, số thẻ tối đa
const { quaSeTru } = require('./quaChaoMung');   // VI-QUA-2 / SUA-TIEN-1 C5: phần quà — MỘT hàm với điểm dự kiến
const { gomTopping } = require('./topping');   // TOPPING-1
const { docComboDon, docMaCombo, docMaComboDon, GIOI_HAN: GIOI_COMBO } = require('./combo');   // COMBO-1c
const { VOUCHER_TOI_DA } = require('./voucherCode');   // VOUCHER-3 (1): trần số voucher một nguồn
const giaoHang = require('./giaoHang');   // KH-MUA-2: "Nhận đơn" của thẻ giao = "Đang làm" của đơn App (một hàm nhanDon)
const { daTraSauHoan } = require('./tienDaTra');   // KH-THEM-TT-1 (v67): CÙNG trần hoàn của huỷ / duyệt hoàn / đền bù
const maDong = (d) => (d.sx_product_type != null ? `${d.sx_product_type}_${d.sx_product_id}` : null);
const laDongNap = (productId) => Number(productId) <= ID_NAP_TU;   // KH-NAP-1: dải dòng nạp của taoDon (viKhach.js) — gồm dải gift
const laDongGift = (productId) => Number(productId) <= ID_GIFT_TU;   // QUA-TANG-1: dải con của dải nạp

const NGUOI = 'app_kh';
const GIOI = {
  MON_TOI_DA: 50, SL_TOI_DA: 99, GHI_CHU_TOI_DA: 200, TOPPING_TOI_DA: 10,   // TOPPING-1: số loại topping tối đa một dòng (thân App)
  KHOA_GUI: /^[A-Za-z0-9-]{16,64}$/,
  NHO_KHOA_GIAY: 24 * 3600,      // gửi lại cùng khoá trong 24 giờ → đơn cũ; quá → KHOA_GUI_DA_DUNG (khoá duy nhất mãi trong CSDL)
  LUOI_GIAY: 10,                 // lưới thứ hai: cùng giỏ, đơn trước còn cho_tra
  LUOT_DAT: 10, LUOT_CUA_SO_MS: 10 * 60000,   // Q9: 10 lần / 10 phút mỗi khách (gửi lại cùng khoá không tính)
  BO_DEM_TOI_DA: 10000,
};
const CACH_TRA = { qr: { cach: 'payos', vi: false }, vi: { cach: 'tai_khoan', vi: true }, vi_qr: { cach: 'payos', vi: true } };
const HUY = ['cancelled', 'refunded'];
const DON_CON = "o.status NOT IN ('cancelled', 'refunded')";   // cùng danh sách HUY, trong câu SQL
const THAY_DUOC = "(a.xong = 1 OR p.trang_thai = 'da_thu')";   // đơn App mà App nhìn thấy (a = pos_don_app, p = phiên của nó)
// Mã lỗi của taoPhien / chotPhien giữ nguyên khi trả App; mã khác → DON_KHONG_HOP_LE (lời báo giữ nguyên) — mọi mã App nhận có trong hợp đồng.
const GIU_MA = ['CACH_KHONG_KHOP', 'CHUA_CO_PIN', 'PIN_SAI', 'PIN_DANG_KHOA', 'PAYOS_CHUA_CAU_HINH', 'PAYOS_LOI', 'KHO_BAN',
  'HANG_CHI_CAP', 'GOI_HANG_KHONG_BAN', 'DA_CO_HANG_CAO_HON',   // KH-THE-1: mã chặn thẻ của quầy (orders.js), lời báo giữ nguyên
  'NAP_KHONG_GOP', 'GOI_NAP_KHONG_CO', 'NAP_CHI_TIEN_MAT_QR', 'THE_KHONG_TRA_VI',   // KH-NAP-1: mã nạp + chỉ trả tiền thật của quầy, lời giữ nguyên
  'GIFT_KHONG_GOP', 'GIFT_KHONG_BAN', 'GIFT_TRA_TIEN_THAT', 'GIFT_KM_HET_LUOT',   // QUA-TANG-1: mã gift của quầy (orders.js, viKhach.js, giftCard.js)
  'TOPPING_KHONG_CHO_MON', 'TOPPING_SO_PHAN', 'TOPPING_KHONG_BAN_RIENG',   // TOPPING-1: mã chặn topping của quầy (utils/topping.js), lời giữ nguyên
  'CO_KHONG_BAN',   // CO-LY-1: món không bán cỡ App gửi (utils/coLy.js traCo)
  'COMBO_KHONG_HOP_LE', 'COMBO_THIEU_O', 'COMBO_MON_KHONG_DOI', 'COMBO_MON_NGUNG', 'COMBO_KHONG_GOP', 'COMBO_CHI_VOUCHER_TIEN',   // COMBO-1c: mã của quầy (combo.js, orders.js)
  'BAO_PHI_KHONG_HOP_LE', 'BAO_PHI_DA_DUNG', 'BAO_PHI_HET_HAN', 'GIAO_THIEU_NGUOI_NHAN', 'VOUCHER_SHIP_CAN_GIAO', 'MA_AHA_DA_HET'];   // KH-MUA-2: mã giao của quầy (orders.js, giaoHang.js)
const TRUONG_THE = ['hang_id', 'loai', 'so_luong', 'so_thang'];   // dòng thẻ chỉ nhận đúng các khoá này (không giá, không ghi chú)
const TRUONG_NAP = ['loai', 'ma_goi', 'so_luong'];   // KH-NAP-1: dòng nạp — cùng khuôn danh sách trắng
const TRUONG_GIFT = ['loai', 'ma_menh_gia', 'so_luong'];   // QUA-TANG-1: dòng gift — cùng khuôn
const TRUONG_CHON = ['o', 'ma', 'co', 'topping'];   // COMBO-1c: lựa chọn một ô của combo — cùng khuôn (gửi giá / chênh → từ chối)
const TRUONG_TOPPING = ['ma', 'so_phan'];   // TOPPING-1: topping trong dòng món — cùng khuôn danh sách trắng
const GIAO_TOI_DA = { MA: 64, TEN: 100, GHI_CHU: 300 };   // KH-MUA-2: khối giao của thân App (ten / ghi_chu cùng trần cắt của ghiChuyenDon)
const CHU_MA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const sinhMa = () => 'A' + [...crypto.randomBytes(8)].map((b) => CHU_MA[b % CHU_MA.length]).join('');
// Băm giỏ từ thân THÔ (chưa kiểm) — so được cả khi thân sai dạng; KHÔNG có pin, tong_da_xem, khoa_gui. Dòng món băm y như trước KH-THE-1
// (khoá gửi đang sống không lệch); dòng thẻ băm riêng một dạng.
const bamGio = (b) => crypto.createHash('sha256').update(JSON.stringify([
  Array.isArray(b.mon) ? b.mon.map((m) => (m?.loai === 'the' ? ['the', m.hang_id ?? null, m.so_thang ?? null, m.so_luong ?? 1]   // bỏ trống = 1 (docGio)
    : m?.loai === 'nap' ? ['nap', m.ma_goi ?? null, m.so_luong ?? 1]   // KH-NAP-1: dòng nạp băm riêng một dạng
    : m?.loai === 'gift' ? ['gift', m.ma_menh_gia ?? null, m.so_luong ?? 1]   // QUA-TANG-1
      : [m?.ma ?? null, m?.so_luong ?? null, m?.ghi_chu || null, ...(m?.topping !== undefined ? [m.topping] : []),   // TOPPING-1: chỉ thêm KHI CÓ
        ...(m?.co !== undefined ? [{ co: m.co }] : []), ...(m?.chon !== undefined ? [{ chon: m.chon }] : [])])) : null,   // CO-LY-1 · COMBO-1c: chỉ thêm KHI CÓ — khoá gửi App cũ không lệch
  b.ma_giam || null, b.cach_nhan ?? null, b.cach_tra ?? null,
  ...(Array.isArray(b.vouchers) && b.vouchers.length ? [b.vouchers] : []),   // VOUCHER-2: chỉ thêm KHI CÓ — khoá gửi App cũ không lệch
  ...(b.cach_nhan === 'giao' ? [b.giao ?? null] : [])])).digest('hex');   // KH-MUA-2: khối giao (mã báo phí, người nhận) — chỉ giỏ giao

/** MỘT vị từ tiến trình cho mọi nơi đọc (App, quầy). p: phiên; o: đơn thật (status) | null; quay: tien_trinh_quay. */
function tienTrinh(p, o, quay) {
  if (p.trang_thai === 'da_thu') return o && HUY.includes(o.status) ? 'da_huy' : quay || 'da_tra';
  return p.trang_thai === 'cho' && p.het_han > getNow() ? 'cho_tra' : 'da_huy';
}
const qrCua = (p, tt) => (tt === 'cho_tra' ? { chuoi: p.qr, het_han: p.het_han } : null);
// Lý do NGẮN cho khách khi phiên App 'loi' (không tạo được đơn): đọc từ ly_do phiên (mã lỗi hoặc lời lỗi của taoDon) — KHÔNG đưa lời lỗi nội bộ
// (số tồn kho, tên lỗi) ra App. Thứ tự là thứ tự xét — mã giảm TRƯỚC giá (lời flash sale có chữ "giảm giá"); mục giá chỉ khớp cụm "giá … đổi" /
// "không khớp tổng" (không khớp "chưa có giá bán"). Không khớp dòng nào → câu chung.
const LY_DO_NGAN = [[/GOI_NAP_KHONG_CO|NAP_CHI_TIEN_MAT_QR|NAP_KHONG_GOP/, 'vì gói nạp không còn bán'],   // KH-NAP-1
  [/GIFT_/, 'vì gift card không còn mua được'],   // QUA-TANG-1
  [/HANG_CHI_CAP|GOI_HANG_KHONG_BAN|DA_CO_HANG_CAO_HON|Hạng thành viên/, 'vì thẻ hạng không còn mua được'],   // KH-THE-1: TRƯỚC "không tồn tại" của dòng hết hàng
  [/^COMBO_[A-Z_]+/, 'vì combo trong đơn không còn bán như lúc đặt'],   // COMBO-1c: theo MÃ LỖI (tên món / mã giảm có chữ "combo" không tính), TRƯỚC dòng hết hàng ("đã ngừng bán")
  [/HET_HANG|THIEU_NGUYEN_LIEU|CHUA_CO_CONG_THUC|hết hàng|không đủ hàng|ngừng bán|không tồn tại/i, 'vì món đã hết hàng'], [/SO_DU|số dư/i, 'vì số dư tài khoản không đủ'],
  [/^MA_|DISCOUNT|mã giảm|voucher/i, 'vì mã giảm giá không còn dùng được'], [/GIA_DA_DOI|giá .*đổi|không khớp tổng/i, 'vì giá món đã đổi']];
const lyDoNgan = (s) => (LY_DO_NGAN.find(([m]) => m.test(String(s || ''))) || [null, 'vì đơn không còn hợp lệ'])[1];
/** Câu App hiện khi tiền đã về được cộng vào tài khoản (dòng báo 'vao_vi' — thanh-toan.js xuLyTienVe); không có → null. */
function thongBaoTienVe(r) {
  const vi = Number(r.vao_vi || 0);
  if (!vi) return null;
  // KH-NAP-1: tiền về muộn mà máy không tự chốt được đơn chỉ thẻ / chỉ nạp → phiên mang ly_do (thanh-toan.js) → nói lý do
  const muon = r.p_ly_do ? `Tiền về sau khi đơn đã huỷ / hết hạn, không tạo được đơn ${lyDoNgan(r.p_ly_do)}` : 'Tiền về sau khi đơn đã huỷ / hết hạn';
  const het = r.p_tt === 'loi' && /^(?:HET_HANG|THIEU_NGUYEN_LIEU|CHUA_CO_CONG_THUC): (.+)$/.exec(String(r.p_ly_do || ''));   // KHO-3a B3c: ly_do "<mã kho>: <món>"
  if (het) return `Món ${het[1]} vừa hết — quán đã hoàn ${tien(vi)} vào ví của bạn`;
  return `${r.p_tt === 'loi' ? `Không tạo được đơn ${lyDoNgan(r.p_ly_do)}` : muon} — đã cộng ${tien(vi)} vào tài khoản của bạn`;
}

const luot = new Map();
/** Giữ một lượt POST /don của khách. Trả 0 = được; > 0 = số giây phải chờ. */
function giuLuotDat(khachId, luc = Date.now()) {
  if (luot.size >= GIOI.BO_DEM_TOI_DA) luot.clear();
  const o = luot.get(khachId);
  if (!o || luc - o.bat_dau >= GIOI.LUOT_CUA_SO_MS) { luot.set(khachId, { bat_dau: luc, dem: 1 }); return 0; }
  if (o.dem >= GIOI.LUOT_DAT) return Math.max(1, Math.ceil((o.bat_dau + GIOI.LUOT_CUA_SO_MS - luc) / 1000));
  o.dem++;
  return 0;
}

const soDuong = (n) => Number.isInteger(n) && n >= 1;
// TOPPING-1: topping [{ ma, so_phan }] (danh sách trắng khoá); số phần / danh sách của món do taoDon kiểm (cùng hàm với quầy — utils/topping.js).
const toppingHopLe = (ds) => ds === undefined || (Array.isArray(ds) && ds.length <= GIOI.TOPPING_TOI_DA
  && ds.every((t) => t && typeof t.ma === 'string' && t.ma && Object.keys(t).every((x) => TRUONG_TOPPING.includes(x))));
const coHopLe = (co) => co == null || (typeof co === 'string' && !!co && co.length <= MA_CO_TOI_DA);   // CO-LY-1: mã cỡ (bỏ trống = cỡ Thường)
const phanMon = (m) => ({ ...(m.topping?.length ? { topping: m.topping.map((t) => ({ ma: t.ma, so_phan: t.so_phan })) } : {}), ...(m.co != null ? { co: m.co } : {}) });
/** COMBO-1c: `chon` đúng DẠNG (đủ ô / đúng món do moCombo của quầy kiểm). Cỡ + topping nằm ở từng ô, không ở dòng combo. */
const chonHopLe = (m) => m.topping === undefined && m.co == null && Array.isArray(m.chon) && m.chon.length <= GIOI_COMBO.O_TOI_DA
  && m.chon.every((x) => x && Object.keys(x).every((y) => TRUONG_CHON.includes(y)) && Number.isInteger(x.o) && typeof x.ma === 'string' && x.ma && toppingHopLe(x.topping) && coHopLe(x.co));
/** Thân giỏ → { dong[] (thứ tự App gửi), mon[] (dòng món), the (dòng thẻ | null), maGiam } | lỗi { status, body }. */
function docGio(b) {
  const sai = thanLoi('YEU_CAU_KHONG_HOP_LE');
  if (!['tai_quan', 'giao'].includes(b.cach_nhan) || !Array.isArray(b.mon) || !b.mon.length || b.mon.length > GIOI.MON_TOI_DA) return sai;
  const giao = b.cach_nhan === 'giao' ? docGiao(b.giao) : null;
  if (giao && giao.status) return giao;
  if (b.ma_giam != null && typeof b.ma_giam !== 'string') return sai;
  // VOUCHER-2: vouchers = mảng mã voucher trong ví (≤ trần VOUCHER_TOI_DA.tran mã — VOUCHER-3 một nguồn, mỗi mã ≤ 32 ký tự); số tối đa mỗi đơn do máy chủ kiểm (VUOT_SO_VOUCHER).
  if (b.vouchers != null && !(Array.isArray(b.vouchers) && b.vouchers.length <= VOUCHER_TOI_DA.tran
    && b.vouchers.every((v) => typeof v === 'string' && v.trim() && v.length <= 32))) return sai;
  const dong = [];
  for (const m of b.mon) {
    if (m && m.loai === 'nap') {   // KH-NAP-1: dòng nạp { loai, ma_goi, so_luong? } → goi_nap_id của đường nạp quầy
      if (Object.keys(m).some((x) => !TRUONG_NAP.includes(x)) || !soDuong(m.ma_goi) || (m.so_luong !== undefined && m.so_luong !== 1)) return sai;
      dong.push({ loai: 'nap', ma_goi: m.ma_goi });
      continue;
    }
    if (m && m.loai === 'gift') {   // QUA-TANG-1: dòng gift { loai, ma_menh_gia, so_luong? } → gift_card của đường bán quầy
      const sl = m.so_luong ?? 1;
      if (Object.keys(m).some((x) => !TRUONG_GIFT.includes(x)) || !soDuong(m.ma_menh_gia) || !soDuong(sl) || sl > giftCard.SO_THE_TOI_DA) return sai;
      dong.push({ loai: 'gift', ma_menh_gia: m.ma_menh_gia, so_luong: sl });
      continue;
    }
    if (m && m.loai !== undefined) {
      if (m.loai !== 'the' || Object.keys(m).some((x) => !TRUONG_THE.includes(x)) || !soDuong(m.hang_id) || !soDuong(m.so_thang)
        || (m.so_luong !== undefined && m.so_luong !== 1)) return sai;
      dong.push({ loai: 'the', hang_id: m.hang_id, so_thang: m.so_thang });
      continue;
    }
    if (!m || typeof m.ma !== 'string' || !m.ma || !Number.isInteger(m.so_luong) || m.so_luong < 1 || m.so_luong > GIOI.SL_TOI_DA) return sai;
    if (m.ghi_chu != null && (typeof m.ghi_chu !== 'string' || m.ghi_chu.length > GIOI.GHI_CHU_TOI_DA)) return sai;
    const chung = { ma: m.ma, so_luong: m.so_luong, ghi_chu: (m.ghi_chu || '').trim() || null };
    if (m.chon !== undefined) {   // COMBO-1c: có `chon` = dòng combo (kể cả null → sai dạng)
      if (!chonHopLe(m)) return sai;
      dong.push({ ...chung, chon: m.chon.map((x) => ({ o: x.o, ma: x.ma, ...phanMon(x) })).sort((a, b) => a.o - b.o) });
      continue;
    }
    if (!toppingHopLe(m.topping) || !coHopLe(m.co)) return sai;
    dong.push({ ...chung, ...phanMon(m) });
  }
  const the = dong.filter((d) => d.loai === 'the');
  if (the.length > 1) return thanLoi('NHIEU_THE');
  // `nap` = dòng nạp HOẶC dòng gift (QUA-TANG-1): cùng là đơn riêng chỉ tiền thật, không mã — thân taoDon mang MỘT trong hai.
  const nap = dong.filter((d) => d.loai === 'nap' || d.loai === 'gift');
  if (nap.length > 1) return thanLoi(nap.some((d) => d.loai === 'gift') ? 'GIFT_KHONG_GOP' : 'NAP_KHONG_GOP');   // thân taoDon chỉ mang MỘT goi_nap_id; nạp + món / thẻ → taoDon trả cùng mã
  if (giao && !dong.some((d) => !d.loai)) return sai;   // KH-MUA-2: giao chỉ cho giỏ có món pha (thẻ / nạp không giao)
  return { dong, mon: dong.filter((d) => !d.loai), the: the[0] || null, nap: nap[0] || null, maGiam: (b.ma_giam || '').trim() || null,
    vouchers: (b.vouchers || []).map((v) => v.trim()), giao };
}

/** KH-MUA-2: khối giao của thân App → { ma_bao_phi, ten, sdt, ghi_chu } (khoá lạ — vd `phi` — bỏ qua: phí do báo phí máy chủ) | lỗi.
 *  Người nhận: CÙNG hàm giaoHang.nguoiNhanHopLe với docBaoPhiDon của quầy — báo sớm cả ở báo giá (quầy chỉ kiểm lúc tạo đơn). */
function docGiao(g) {
  const sai = thanLoi('YEU_CAU_KHONG_HOP_LE');
  if (!g || typeof g !== 'object' || typeof g.ma_bao_phi !== 'string' || !g.ma_bao_phi || g.ma_bao_phi.length > GIAO_TOI_DA.MA) return sai;
  if (g.ghi_chu != null && (typeof g.ghi_chu !== 'string' || g.ghi_chu.length > GIAO_TOI_DA.GHI_CHU)) return sai;
  const ten = typeof g.ten === 'string' ? g.ten.trim() : '', sdt = typeof g.sdt === 'string' ? g.sdt.trim() : '';
  if (!giaoHang.nguoiNhanHopLe(ten, sdt) || ten.length > GIAO_TOI_DA.TEN) return thanLoi('GIAO_THIEU_NGUOI_NHAN');
  return { ma_bao_phi: g.ma_bao_phi, ten, sdt, ghi_chu: (g.ghi_chu || '').trim() || null };
}

/** KH-MUA-2: báo phí dùng được cho đơn App của `khach` → dòng báo phí | lỗi. CHUNG cho báo giá và đặt đơn (báo giá quầy bỏ kiểm người nhận —
 *  kiểm chủ phải ở đây). Không có / của khách khác / của quầy (khach_id NULL) → CÙNG một lỗi (không lộ báo phí của người khác tồn tại).
 *  Đã có đơn, hoặc đang bị một dòng đơn App KHÁC giữ → BAO_PHI_DA_DUNG. Không tính: dòng của chính lần đặt này (boQua.id — giá đổi, tính lại)
 *  và dòng CÙNG khách CÙNG giỏ (boQua.bam — soát vòng 1: để lưới 10 giây / đụng khoá ở datDon quyết, không che lưới đó). Quá hạn: docBaoPhiDon
 *  của quầy (taoDon) báo — không chép luật đó vào đây. Người nhận: docGiao báo trước khi tới đây. */
async function kiemBaoPhi(khach, ma, boQua = {}) {
  const bp = await queryOne('SELECT dia_chi, khach_id, order_id FROM pos_giao_bao_phi WHERE ma = ?', [ma]);
  if (!bp || bp.khach_id == null || Number(bp.khach_id) !== Number(khach.id)) return thanLoi('BAO_PHI_KHONG_HOP_LE');
  if (bp.order_id != null || await queryOne('SELECT 1 AS co FROM pos_don_app WHERE ma_bao_phi = ? AND id IS NOT ? AND NOT (phone = ? AND bam IS ?)',
    [ma, boQua.id ?? null, khach.phone, boQua.bam ?? null])) return thanLoi('BAO_PHI_DA_DUNG');
  return bp;
}

/** Giỏ cần pha chế? (chủ quán 09.11) — MỘT luật cho giờ mở cửa / nhận đơn và cho bước pha ở quầy: chỉ dòng MÓN (đồ uống của /menu) cần pha;
 *  thẻ hạng, gói nạp, gói trả trước không. KH-NAP-1 (và mọi loại dòng không pha sau này) gọi lại hàm này, không viết luật giờ riêng. */
const gioCanPhaChe = (gio) => gio.mon.length > 0;

/** Giờ hoạt động — cùng hàm /gio-hoat-dong, giờ máy chủ. */
async function kiemGio() {
  const rows = await query("SELECT key, value FROM pos_settings WHERE key LIKE 'gio_hd_%'");
  const m = dangMo(getNow(), docCaiDat(Object.fromEntries(rows.map((r) => [r.key, r.value]))));
  return !m.dang_mo ? thanLoi('NGOAI_GIO') : !m.nhan_don ? thanLoi('QUA_GIO_NHAN_DON') : null;
}

/** Món App → items của taoDon, theo ĐÚNG danh sách /menu thấy (món của nhóm tắt "hiện trên App" → MON_KHONG_BAN). Tồn chưa rõ (null) không chặn (Q7).
 *  COMBO-1c: món TRONG combo bán được cả khi nhóm của nó tắt trên App (chủ quán đã cho vào combo App); topping thì không. Món / topping trong combo cộng
 *  vào CÙNG bảng cần với món lẻ. Món ngừng bán, món lạ trong combo: để moCombo của quầy báo đúng mã COMBO_…. */
async function dungItems(mon) {
  const theoMa = new Map((await layMenuQuay()).map((p) => [p.unique_id, p]));
  const maCombo = await docMaCombo({ query }, mon.filter((m) => m.chon).map((m) => m.ma));
  const tim = (ma) => { const p = theoMa.get(ma); return p && Number(p.nhom_hien_app) === 1 ? p : null; };
  const can = new Map();
  const them = (ma, sl) => can.set(ma, (can.get(ma) || 0) + sl);
  const themTopping = (ds, sl) => {   // TOPPING-1: topping cộng vào cùng bảng cần (cùng topping ở nhiều ly cộng dồn)
    for (const t of ds || []) {
      if (!tim(t.ma)?.sellable) return thanLoi('MON_KHONG_BAN', { ma: t.ma });
      if (Number.isInteger(t.so_phan) && t.so_phan > 0) them(t.ma, t.so_phan * sl);
    }
    return null;
  };
  for (const m of mon) {
    for (const x of m.chon || [m]) {
      const p = m.chon ? theoMa.get(x.ma) : tim(x.ma);
      if (m.chon ? p && !p.sellable : !p || !p.sellable || (p.la_topping && !(p.gia_ban_rieng > 0))) return thanLoi('MON_KHONG_BAN', { ma: x.ma });   // TOPPING-1: topping không bán riêng
      if (p) them(x.ma, m.so_luong);
      const loiTp = themTopping(x.topping, m.so_luong);
      if (loiTp) return loiTp;
    }
  }
  for (const [ma, sl] of can) {
    const p = theoMa.get(ma);
    if (!p.khong_quan_kho && typeof p.stock_quantity === 'number' && sl > p.stock_quantity) return thanLoi('HET_HANG', { ma });
  }
  const khoaSx = (ma) => { const p = theoMa.get(ma), i = ma.lastIndexOf('_');   // món đã ngừng bán / lạ: tách mã App (product_id 0 — mã không tách được thì không trúng món nào)
    return p ? { sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id } : { product_id: 0, sx_product_type: ma.slice(0, Math.max(0, i)), sx_product_id: ma.slice(i + 1) }; };
  const phan = (m) => ({ ...(m.co != null ? { co: m.co } : {}),   // CO-LY-1: taoDon tự tra giá theo cỡ
    ...(m.topping ? { topping: m.topping.map((t) => ({ ...khoaSx(t.ma), so_phan: t.so_phan })) } : {}) });
  return {
    maCombo,
    items: mon.map((m) => (m.chon
      ? { combo_id: maCombo.get(m.ma)?.id ?? 0, quantity: m.so_luong, note: m.ghi_chu, chon: m.chon.map((x) => ({ o: x.o, ...khoaSx(x.ma), ...phan(x) })) }   // 0 → COMBO_KHONG_HOP_LE
      : { ...khoaSx(m.ma), quantity: m.so_luong, note: m.ghi_chu, ...phan(m) })),
    ten: mon.map((m) => theoMa.get(m.ma)?.name),
    tenTopping: mon.map((m) => (m.topping || []).map((t) => theoMa.get(t.ma).name)),   // TOPPING-1: tên topping theo thứ tự gửi (taoDon giữ thứ tự)
  };
}

/** COMBO-1c: MỘT dòng combo cho App (báo giá, đơn chưa trả, đơn thật — cùng hình). `mon` = các món bên trong [{ …trường ra App, topping[], tien }] theo ô;
 *  tiền = Σ các dòng máy chủ ghi (món + topping) — `don_gia` chia hết vì mọi dòng đều là đơn giá × số suất. KHÔNG có `topping` ở dòng: App cũ cộng
 *  thanh_tien + topping[] vẫn đúng. */
function monCombo({ ma, ten, so_luong, tich_diem }, mon) {
  const thanh_tien = mon.reduce((s, d) => s + d.tien + d.topping.reduce((t, x) => t + x.thanh_tien, 0), 0);
  return { ma, ten, co: null, so_luong, don_gia: thanh_tien / so_luong, thanh_tien, tich_diem, thanh_phan: mon.map(({ tien: _, ...d }) => d) };
}
/** Dòng combo của báo giá: `cb` = chiTiet.combo của combo này, `ds` = các dòng món (kèm vị trí) + `tpCua` = topping của một dòng, đều do taoDon tính. */
const comboBaoGia = (g, cb, ds, tpCua, tich_diem) => monCombo({ ma: g.ma, ten: cb.ten, so_luong: cb.so_luong, tich_diem }, ds.map((it, k) => ({
  ma: g.chon[k].ma, ten: cb.thanh_phan[k].ten, co: it.co_ma, co_ten: it.co_ten_ngan, chenh: cb.thanh_phan[k].chenh, tien: it.unit_price * it.quantity,
  topping: tpCua(it).map((x, i) => ({ ma: g.chon[k].topping[i].ma, ten: cb.thanh_phan[k].topping[i].ten, so_phan: x.so_phan, don_gia: x.unit_price, thanh_tien: x.unit_price * x.quantity })) })));

/** Lỗi của taoDon / taoPhien / chotPhien → lỗi App (mọi mã có trong hợp đồng; không lộ lời máy). */
function chuanLoi({ status, body }) {
  const code = body && body.code, error = body && body.error;
  if (code === 'SO_DU_KHONG_DU') return thanLoi('VI_KHONG_DU');
  if (GIU_MA.includes(code)) return { status, body: { error, code } };
  if (status >= 500) return thanLoi('LOI_MAY_CHU');
  // KHO-3a: chặn bán theo kho (kho/banHang.js — thân có `ma` = mã món của /menu) → mã CÓ trong hợp đồng: hết / thiếu nguyên liệu → HET_HANG, chưa công thức → MON_KHONG_BAN.
  if (code === 'HET_HANG' || code === 'THIEU_NGUYEN_LIEU') return thanLoi('HET_HANG', { ma: body.ma ?? null });
  if (code === 'CHUA_CO_CONG_THUC') return thanLoi('MON_KHONG_BAN', { ma: body.ma ?? null });
  return thanLoi('DON_KHONG_HOP_LE', typeof error === 'string' && error ? { error } : {});
}

/** Thân đơn của taoDon — báo giá và tạo phiên dùng CHUNG (dòng thẻ → membership_buy của quầy). SĐT luôn từ token. */
const thanDon = (khach, items, maGiam, the, vouchers = [], nap = null, giao = null) => ({ customer_phone: khach.phone, customer_name: khach.name, items,
  ...(maGiam ? { discount_code: maGiam } : {}), ...(vouchers.length ? { vouchers } : {}),
  ...(the ? { membership_buy: { tier_id: the.hang_id, so_thang: the.so_thang } } : {}), ...(nap ? (nap.loai === 'gift' ? { gift_card: { menh_gia_id: nap.ma_menh_gia, so_luong: nap.so_luong } } : { goi_nap_id: nap.ma_goi }) : {}),   // KH-NAP-1 · QUA-TANG-1
  ...(giao ? { giao } : {}) });   // KH-MUA-2: `giao` của đường quầy — phí ship do orders.js lấy từ báo phí, không từ thân

async function chiTinh(khach, items, maGiam, the, vouchers, nap, giao) {
  const r = gomRes();
  const body = thanDon(khach, items, maGiam, the, vouchers, nap, giao);
  const kq = await taoDon({ body, user: { username: NGUOI } }, r, { chiTinh: true, tinhThu: true, kenh: 'app' });   // GIAM-DOT-1: giá đợt của kênh App
  return r.body !== undefined ? { status: r.statusCode, body: r.body } : kq.chiTiet;
}

/** VI-QUA-2 — phần quà SẼ trừ nếu khách trả bằng tài khoản (vi / vi_qr): phần ví giữ = min(khả dụng, tổng) như giuCho.taoPhien, quà trừ trước.
 *  SUA-TIEN-1 C5: thân ở quaChaoMung.js quaSeTru — CÙNG hàm với điểm dự kiến (orders.js). Đơn thẻ / nạp → 0 (donKhongDungQua). */
const quaDungDuoc = (khach, gio, tong) => quaSeTru(khach.phone, tong, { khongQua: donKhongDungQua(thanDon(khach, [], null, gio.the, [], gio.nap)) });

/** Báo giá dạng App. Mã làm cả giỏ hỏng (mã % lúc Giờ vàng, MA_KHONG_CO_MON — quầy báo lỗi cả đơn) → tính lại KHÔNG mã + ma_giam_loi (Q10). */
async function baoGia(khach, gio, d) {
  let ct = await chiTinh(khach, d.items, gio.maGiam, gio.the, gio.vouchers, gio.nap, gio.giao), maDung = gio.nap ? null : gio.maGiam, maLoi = null;   // KH-NAP-1: mã không áp lên nạp
  if (ct.status && gio.maGiam && ct.status < 500) {
    const khongMa = await chiTinh(khach, d.items, null, gio.the, gio.vouchers, gio.nap, gio.giao);
    if (!khongMa.status) {
      maLoi = { code: ct.body.code === 'MA_KHONG_CO_MON' ? 'MA_KHONG_CO_MON' : 'MA_KHONG_AP_DUNG', error: ct.body.error };
      ct = khongMa; maDung = null;
    }
  }
  if (ct.status) return chuanLoi(ct);
  if (!maLoi && ct.ma_loi_code) maLoi = { code: ct.ma_loi_code, error: ct.ma_loi };
  if (ct.ma_loi_code === 'COMBO_CHI_VOUCHER_TIEN') maDung = null;   // COMBO-1c: báo giá đã bỏ mã — tạo phiên cũng không gửi mã (quầy chặn cả đơn)
  if (!maLoi && maDung && !ct.discount_code && ct.cach === 'hang') maLoi = { code: 'MA_KHONG_LOI_HON', error: ct.cau_ghi };   // Q4
  const giam = (ct.dot || []).map((d) => ({ loai: 'dot', so_tien: d.so_tien, ten: d.ten }))   // GIAM-DOT-1: mỗi đợt một dòng, có tên đợt
    .concat([['ma_giam', ct.discount_amount], ['hang', ct.tier_discount], ['gio_vang', ct.flash_discount]]
      .filter(([, n]) => n > 0).map(([loai, so_tien]) => ({ loai, so_tien })))
    .concat(ct.giam_aha > 0 ? [{ loai: 'ma_ahamove', so_tien: ct.giam_aha }] : [])   // GIAO-MA-1: mã Ahamove (KHÔNG kèm mã — bí mật thương mại) đứng TRƯỚC voucher ship
    .concat(ct.vouchers.map((v) => ({ loai: v.ship ? 'voucher_ship' : 'voucher', so_tien: v.so_tien, ma: v.ma })));   // VOUCHER-2; VOUCHER-3: voucher 0đ đã bị bỏ ra (voucher_loi), không bị tiêu
  // Ghép dòng giỏ ↔ dòng taoDon: dòng thẻ theo dải product_id (taoDon đẩy thẻ SAU món), dòng món theo thứ tự — `j` = chỉ số trong gio.mon / d.ten.
  // TOPPING-1: dòng topping (cha ≠ null) không phải dòng giỏ — ghép vào `topping` của dòng món cha, theo thứ tự App gửi.
  // COMBO-1c: combo thứ k của giỏ = các dòng combo_so k; các dòng đó không ghép vào món lẻ.
  const monCt = ct.items.filter((x) => !laDongThe(x.product_id) && !laDongNap(x.product_id) && x.cha == null && x.combo_so == null), theCt = ct.items.find((x) => laDongThe(x.product_id));
  const tpCua = (it) => ct.items.filter((x) => x.cha != null && x.cha === ct.items.indexOf(it));
  const napCt = ct.items.find((x) => laDongNap(x.product_id));   // KH-NAP-1: dòng nạp theo dải product_id như dòng thẻ
  let j = 0, soCb = 0, soLe = 0;
  const ghep = gio.dong.map((g) => (g.loai === 'the' ? { g, it: theCt } : g.loai === 'nap' || g.loai === 'gift' ? { g, it: napCt }
    : g.chon ? { g, cb: ct.combo[soCb++], j: j++ } : { g, it: monCt[soLe++], j: j++ }));
  return {
    maDung, ghep, vouchersDung: ct.vouchers.map((v) => v.ma),   // VOUCHER-2: tạo phiên chỉ gửi voucher báo giá đã nhận (voucher hỏng đã báo ở voucher_loi)
    phiKhach: ct.shipping_fee,   // KH-MUA-2: phần phí giao khách trả (sau voucher ship)
    bao: {
      dong: ghep.map(({ g, it, cb, j }) => (cb ? comboBaoGia(g, cb, ct.items.filter((x) => x.combo_so === cb.so && x.cha == null), tpCua, d.maCombo.get(g.ma).tich_diem)
        : g.loai === 'the'
        ? { loai: 'the', hang_id: g.hang_id, so_thang: g.so_thang, ma: null, so_luong: 1, don_gia: it.unit_price, thanh_tien: it.unit_price }
        : g.loai === 'nap' ? { loai: 'nap', ma_goi: g.ma_goi, ma: null, so_luong: 1, don_gia: it.unit_price, thanh_tien: it.unit_price }
        : g.loai === 'gift' ? { loai: 'gift', ma_menh_gia: g.ma_menh_gia, ma: null, so_luong: it.quantity, don_gia: it.unit_price, thanh_tien: it.unit_price * it.quantity }
        : { ma: g.ma, co: it.co_ma ?? null, so_luong: it.quantity, don_gia: it.unit_price, thanh_tien: it.unit_price * it.quantity,   // = itemTotal của taoDon; Σ (gồm topping) = subtotal · CO-LY-1: cỡ máy chủ đã nhận
          ...(g.topping ? { topping: tpCua(it).map((x, k) => ({ ma: g.topping[k].ma, ten: d.tenTopping[j][k], so_phan: x.so_phan, don_gia: x.unit_price,
            thanh_tien: x.unit_price * x.quantity })) } : {}) })),
      // KH-MUA-2: phi_giao = phí GỐC (shipping_fee là phần khách trả sau mã Ahamove + voucher ship — hai phần giảm nằm ở giam[] ma_ahamove / voucher_ship) → tong = tam_tinh − Σ giam + phi_giao
      tam_tinh: ct.subtotal, giam, phi_giao: gio.giao ? ct.shipping_fee + ct.giam_ship + (ct.giam_aha || 0) : 0, tong: ct.total, ma_giam_loi: maLoi,
      voucher_loi: ct.voucher_loi.map(({ ma, code, error }) => ({ ma, code, error })),
      // VOUCHER-3 (chủ quán 10.12): mọi voucher đang có của khách — App vẽ voucher không dùng được MỜ + lý do, không cho chọn (CÙNG hàm xét với quầy).
      vouchers_xet: (ct.vouchers_xet || []).map(({ ma, dung_duoc, ly_do }) => ({ ma, dung_duoc, ly_do })),
      qua_chao_mung_dung_duoc: await quaDungDuoc(khach, gio, ct.total),   // VI-QUA-2
      diem_du_kien: ct.diem_du_kien ?? 0,   // DIEM-HESO-2 (v62): máy chủ tính (orders.js chiTiet) — App không gửi số
    },
  };
}

/** Kiểm giỏ + giờ + món rồi báo giá — dùng chung cho /gio/bao-gia và POST /don. */
async function kiemVaBaoGia(khach, b, boQua = {}) {
  const gio = docGio(b);
  if (gio.status) return gio;
  const loiGio = gioCanPhaChe(gio) ? await kiemGio() : null;
  if (loiGio) return loiGio;
  const bp = gio.giao ? await kiemBaoPhi(khach, gio.giao.ma_bao_phi, boQua) : null;   // KH-MUA-2
  if (bp && bp.status) return bp;
  const d = await dungItems(gio.mon);
  if (d.status) return d;
  const bg = await baoGia(khach, gio, d);
  return bg.status ? bg : { gio, d, bp, ...bg };
}

async function baoGiaKhach(khach, b) {
  const kq = await kiemVaBaoGia(khach, b);
  return kq.status ? kq : { status: 200, body: { success: true, ...kq.bao } };
}

const docPhien = (id) => queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [id]);
const huyPhien = (id) => run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy', luc_chot = ? WHERE id = ? AND trang_thai = 'cho'", [getNow(), id]);

async function traDon(a, trung) {
  const p = await docPhien(a.phien_id);
  const o = p.order_id ? await queryOne('SELECT status, qua_amount FROM pos_orders WHERE id = ?', [p.order_id]) : null;
  const tt = tienTrinh(p, o, a.tien_trinh_quay);
  const so = await queryOne('SELECT kenh, so FROM pos_so_hoa_don WHERE phien_id = ?', [p.id]);
  return { status: 200, body: { success: true, ma_don: a.ma, so_hd: so ? chuoiSoHd(so) : null, tong: p.tong, giu_vi: p.giu_vi, con_lai: p.con_lai,
    tien_trinh: tt, qr: qrCua(p, tt), trung, tra_qua_chao_mung: Number(o?.qua_amount || 0) } };   // VI-QUA-2: chưa có đơn thật (QR chờ) → 0
}

/** POST /don. Thứ tự (chủ quán 31.10): khoá gửi → tra khoá → lượt → thân + tong_da_xem → giờ → món → lưới 10 giây → báo giá / GIA_DA_DOI
 *  → giữ khoá → phiên (→ chốt ví). */
async function datDon(khach, b) {
  const phone = khach.phone, khoa = b.khoa_gui;
  if (typeof khoa !== 'string' || !GIOI.KHOA_GUI.test(khoa)) return thanLoi('KHOA_GUI_SAI');
  const bam = bamGio(b);
  let cu = await queryOne('SELECT * FROM pos_don_app WHERE phone = ? AND khoa_gui = ?', [phone, khoa]);
  // Dòng chưa tạo xong = yêu cầu cùng khoá đang chạy → 503, KHÔNG bao giờ tự xoá dòng của yêu cầu khác (soát vòng 1, lỗi 2) — trừ khi phiên đã
  // da_thu (lỗi ném SAU khi chốt ví đã ghi): đơn đã có (THAY_DUOC) → trả đúng đơn đó (không trừ ví lần hai).
  if (cu && !cu.xong) {
    const p = cu.phien_id ? await docPhien(cu.phien_id) : null;
    if (!p || p.trang_thai !== 'da_thu') return thanLoi('DANG_XU_LY');
  }
  if (cu) return cu.bam === bam && cu.tao_luc > truGiay(GIOI.NHO_KHOA_GIAY) ? traDon(cu, true) : thanLoi('KHOA_GUI_DA_DUNG');
  const cho = giuLuotDat(khach.id);
  if (cho) return thanLoi('QUA_NHIEU_LAN', { thu_lai_sau_giay: cho });
  const tra = CACH_TRA[b.cach_tra];
  if (!tra || !Number.isInteger(b.tong_da_xem) || b.tong_da_xem < 0) {
    const gio = docGio(b);
    return gio.status ? gio : thanLoi('YEU_CAU_KHONG_HOP_LE');
  }
  const kq = await kiemVaBaoGia(khach, b, { bam });   // KH-MUA-2: cùng giỏ đang giữ báo phí → để lưới 10 giây dưới quyết
  if (kq.status) return kq;
  const trung = await queryOne(`SELECT a.* FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id
    WHERE a.phone = ? AND ${THAY_DUOC} AND a.bam = ? AND a.tao_luc > ? AND p.trang_thai = 'cho' AND p.het_han > ? ORDER BY a.id DESC LIMIT 1`,
  [phone, bam, truGiay(GIOI.LUOI_GIAY), getNow()]);
  if (trung) return traDon(trung, true);
  if (kq.bao.tong !== b.tong_da_xem) return thanLoi('GIA_DA_DOI', { bao_gia: kq.bao });

  const ma = sinhMa();
  const the = kq.gio.the && await queryOne('SELECT name FROM pos_membership_tiers WHERE id = ?', [kq.gio.the.hang_id]);
  const goiNap = kq.gio.nap?.loai === 'nap' && await queryOne('SELECT khach_tra, vao_tk FROM pos_goi_nap WHERE id = ?', [kq.gio.nap.ma_goi]);
  const menhGia = kq.gio.nap?.loai === 'gift' && await giftCard.menhGiaBan(kq.gio.nap.ma_menh_gia);   // QUA-TANG-1
  // Thân đơn chưa trả = CÙNG hình đơn thật sau khi trả (soát vòng 1): dòng thẻ xếp SAU món, tên như dòng hàng taoDon ghi (orders.js), ghi_chu null —
  // mon[] / mon_dau / so_mon không đổi khi đơn chuyển từ chưa trả sang đã trả.
  const dongThan = kq.bao.dong.map((x, i) => { const { g, j } = kq.ghep[i];
    return g.loai === 'the' ? { ...x, ten: `🎟️ Thẻ hội viên ${the.name} · ${g.so_thang} tháng`, ghi_chu: null }
      : g.loai === 'nap' ? { ...x, ten: tenDongNap(goiNap), ghi_chu: null }   // KH-NAP-1: CÙNG hàm tên với dòng hàng taoDon ghi
        : g.loai === 'gift' ? { ...x, ten: giftCard.tenDong(menhGia), ghi_chu: null }   // QUA-TANG-1: cùng hàm tên với taoDon
        : g.chon ? { ...x, ghi_chu: g.ghi_chu }   // COMBO-1c: tên + thành phần đã đủ từ báo giá
        : { ...x, ten: tenCo(kq.d.ten[j], kq.ghep[i].it.co_ten_ngan), ghi_chu: g.ghi_chu }; });   // CO-LY-1: "Trà (L)" — cùng hàm tên với dòng taoDon ghi
  const than = JSON.stringify({ dong: [...dongThan.filter((x) => !x.loai), ...dongThan.filter((x) => x.loai)], tong: kq.bao.tong,
    ...(kq.gio.giao ? { giao: { dia_chi: kq.bp.dia_chi, phi: kq.phiKhach } } : {}) });   // KH-MUA-2: đơn chưa trả vẫn hiện cách nhận + địa chỉ + phí
  // Q3 (chủ quán 09.11): giỏ không cần pha chế → tiến trình quầy 'xong' ghi SẴN; tienTrinh chỉ đọc nó khi phiên đã da_thu → "xong" đúng lúc đã thu.
  let appId;
  try {
    appId = Number((await run('INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, tao_luc, tien_trinh_quay, ma_bao_phi) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [ma, phone, khoa, bam, than, getNow(), gioCanPhaChe(kq.gio) ? '' : 'xong', kq.gio.giao?.ma_bao_phi ?? null])).lastInsertRowid);
  } catch (e) {
    // Yêu cầu song song cùng khoá đang giữ → App gửi lại cùng khoá. KH-MUA-2: đụng khoá ma_bao_phi (đơn App KHÁC vừa giữ báo phí) → BAO_PHI_DA_DUNG.
    if (laTrungKhoa(e)) {
      const cungKhoa = await queryOne('SELECT 1 AS co FROM pos_don_app WHERE phone = ? AND khoa_gui = ?', [phone, khoa]);
      return thanLoi(!cungKhoa && kq.gio.giao ? 'BAO_PHI_DA_DUNG' : 'DANG_XU_LY');
    }
    throw e;
  }
  let xong = false, phienId = null;
  try {
    // Ghi chú in trên bill / phiếu: KHÔNG mang mã App ngẫu nhiên (chủ quán 05.11) — mã vẫn ở pos_don_app.ma; số hoá đơn APP<4 số> là mã đơn.
    const don = { ...thanDon(khach, kq.d.items, kq.maDung, kq.gio.the, kq.vouchersDung, kq.gio.nap, kq.gio.giao),
      notes: kq.gio.giao ? 'Đơn App · giao tận nơi' : 'Đơn App · nhận tại quán' };
    const tp = await taoPhien({ cach: tra.cach, don, tru_tai_khoan: tra.vi, pin: b.pin }, NGUOI, { kenh: 'APP' });
    if (tp.status !== 200) return chuanLoi(tp);
    phienId = tp.body.phien.id;
    // Gắn phiên NGAY (trước khi chốt): lỗi ném sau đó thì dòng đơn App vẫn trỏ đúng phiên — finally xét theo trạng thái phiên trong CSDL.
    if ((await run('UPDATE pos_don_app SET phien_id = ? WHERE id = ? AND phien_id IS NULL', [phienId, appId])).changes !== 1) {
      throw new Error('KH-MUA-1: mất dòng giữ khoá gửi');
    }
    if (tp.body.phien.tong !== kq.bao.tong) {   // giá đổi đúng giữa báo giá và tạo phiên
      const moi = await kiemVaBaoGia(khach, b, { id: appId, bam });   // KH-MUA-2: báo phí đang do chính dòng này giữ — không tính là "đã dùng"
      return moi.status ? moi : thanLoi('GIA_DA_DOI', { bao_gia: moi.bao });
    }
    if (tra.cach === 'tai_khoan') {
      const c = await chotPhien(await docPhien(phienId), 'tai_khoan', { nguoi: NGUOI });
      if ((await docPhien(phienId)).trang_thai !== 'da_thu') return chuanLoi(c.status === 200 ? { status: 500, body: {} } : c);
    }
    await run('UPDATE pos_don_app SET xong = 1 WHERE id = ?', [appId]);
    xong = true;
    return traDon({ ma, phien_id: phienId, tien_trinh_quay: gioCanPhaChe(kq.gio) ? '' : 'xong' }, false);
  } finally {
    if (!xong) {
      try {
        if (phienId) await huyPhien(phienId);
        await run(`DELETE FROM pos_don_app WHERE id = ? AND NOT EXISTS (SELECT 1 FROM pos_phien_thanh_toan p
          WHERE p.id = pos_don_app.phien_id AND p.trang_thai = 'da_thu')`, [appId]);
      } catch (e) { console.error('KH-MUA-1 dọn giữ khoá lỗi:', e.message); }
    }
  }
}

// Danh sách đơn của khách = đơn thật (quầy + App đã trả) ∪ đơn App chưa có đơn thật. MỘT câu cho GET /don và GET /don/:ma.
const CO_TIEN_VE = "EXISTS (SELECT 1 FROM pos_payos_su_kien s WHERE s.ma_payos = p.ma_payos AND s.ket_qua IN ('chua_khop', 'vao_vi'))";
// Q1b: tiền về muộn đã tự cộng vào ví khách (dòng báo 'vao_vi', thanh-toan.js). Số giữ: số hoá đơn phiên đã giữ (đơn App chưa có đơn thật).
const VAO_VI = "(SELECT COALESCE(SUM(s.so_tien), 0) FROM pos_payos_su_kien s WHERE s.ma_payos = p.ma_payos AND s.ket_qua = 'vao_vi')";
const SO_GIU = "(SELECT h.kenh || printf('%04d', h.so) FROM pos_so_hoa_don h WHERE h.phien_id = p.id)";
const CAU_DON = `SELECT * FROM (
    SELECT o.code AS ma_bill, o.created_at AS ngay, o.total AS tong, o.debt_amount AS no, o.status AS trang_thai, o.payment_status AS thanh_toan,
      o.id AS oid, a.ma AS ma_app, a.than, a.tien_trinh_quay, p.trang_thai AS p_tt, p.het_han, p.qr, ${CO_TIEN_VE} AS tien_ve, 1 AS loai,
      p.cach, p.giu_vi, p.con_lai, NULL AS so_giu, ${VAO_VI} AS vao_vi, p.ly_do AS p_ly_do
    FROM pos_orders o LEFT JOIN pos_phien_thanh_toan p ON p.order_id = o.id LEFT JOIN pos_don_app a ON a.phien_id = p.id
    WHERE o.customer_phone = ?
    UNION ALL
    SELECT NULL, a.tao_luc, p.tong, 0, NULL, NULL, NULL, a.ma, a.than, a.tien_trinh_quay, p.trang_thai, p.het_han, p.qr, ${CO_TIEN_VE}, 0, p.cach, p.giu_vi, p.con_lai,
      ${SO_GIU}, ${VAO_VI}, p.ly_do
    FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id WHERE a.phone = ? AND ${THAY_DUOC} AND p.order_id IS NULL)`;

/** cach_tra / giu_vi / con_lai của đơn App, đọc từ phiên (không có cột riêng): thanh toán bằng tài khoản → vi; QR có giữ ví → vi_qr; còn lại → qr. Đơn quầy → null. */
function cachTraCua(r) {
  if (!r.ma_app) return { cach_tra: null, giu_vi: null, con_lai: null };
  const cach = r.cach === 'tai_khoan' ? 'vi' : r.giu_vi > 0 ? 'vi_qr' : 'qr';
  return { cach_tra: cach, giu_vi: r.giu_vi, con_lai: r.con_lai };
}

/** GIAM-CHO-1 — số đã giảm của đơn App CHƯA có đơn thật = Σ giá gốc món (+ topping lồng) + phí giao khách trả − tong lưu lúc đặt (`than`).
 *  `than.giao.phi` là phần SAU mã Ahamove + voucher ship nên hai khoản đó KHÔNG nằm trong số này (giống tinhGiam của đơn đã trả); đơn tại quán không có `giao` → phí 0.
 *  Thiếu / hỏng bất kỳ số nào (không phải số nguyên) → null, không đoán. */
function giamCuaThan(than) {
  const nguyen = Number.isInteger, phi = than.giao ? than.giao.phi : 0;
  if (!nguyen(than.tong) || !nguyen(phi)) return null;
  let tam = 0;
  for (const d of than.dong) {
    const tp = d.topping || [];
    if (!nguyen(d.thanh_tien) || !tp.every((t) => nguyen(t.thanh_tien))) return null;
    tam += d.thanh_tien + tp.reduce((s, t) => s + t.thanh_tien, 0);
  }
  return tinhGiam({ subtotal: tam, shipping_fee: phi, total: than.tong }).tong;   // CÙNG hàm với đơn đã trả: không hạng / Flash → phần còn lại = mã / quà, chặn âm ở đó
}

/** KH-TOMTAT-1 — tóm tắt đơn cho Lịch sử đơn. `ext` = { o: dòng pos_orders, n, ten } của đơn thật (tomTatDonThat), thiếu → đơn App chưa có đơn thật.
 *  Tiền dùng CHUNG hàm với hoá đơn quầy (routes/hoaDon.js): tra[] = các dòng thanh toán đã trả (bỏ ghi nợ), giam = hạng + Flash + mã.
 *  Thiếu dữ liệu → null, không đoán (cột tổng NULL → tra / giam null; phí giao NULL → cach_nhan null; đơn không dòng món → so_mon / mon_dau null). */
function tomTat(r, ext) {
  const o = ext?.o;
  if (!r.loai) {   // đơn App chưa có đơn thật (cả chưa trả lẫn huỷ trước khi trả): chưa trả gì; món + số đã giảm lấy từ thân đơn đã lưu
    const than = JSON.parse(r.than), dong = than.dong;
    return { kenh: 'app', cach_nhan: than.giao ? 'giao' : 'tai_quan', tra: [], so_mon: dong.reduce((s, d) => s + Number(d.so_luong || 0), 0), mon_dau: dong[0]?.ten ?? null, giam: giamCuaThan(than) };
  }
  const coTien = !!o && o.total != null;
  return {
    kenh: r.ma_app ? 'app' : 'quay',
    cach_nhan: !o || o.shipping_fee == null ? null : Number(o.shipping_fee) > 0 || Number(o.giam_ship) > 0 || (ext.c?.che_do_aha === 'cho_khach' && Number(ext.c.giam_aha) > 0) ? 'giao' : 'tai_quan',   // VOUCHER-2 + GIAO-MA-1: ship trừ hết (voucher / mã Ahamove) vẫn là giao
    tra: coTien ? dungThanhToan(o).filter((x) => x.loai !== 'ghi_no').map((x) => ({ cach: x.loai, so_tien: x.so_tien })) : null,
    so_mon: ext?.n ?? null, mon_dau: ext?.ten ?? null,
    giam: coTien ? tinhGiam(o).tong : null,
  };
}

/** Đơn thật của các dòng `rows` → Map oid → { o, n, ten }: HAI truy vấn cho cả trang (không N+1). */
async function tomTatDonThat(rows) {
  const ids = rows.filter((r) => r.loai).map((r) => r.oid);
  const kq = new Map();
  if (!ids.length) return kq;
  const cho = ids.map(() => '?').join(',');
  for (const o of await query(`SELECT * FROM pos_orders WHERE id IN (${cho})`, ids)) kq.set(o.id, { o });
  // COMBO-1c: combo đếm theo số suất, tên đầu = tên combo lúc bán (sổ pos_don_combo) — không đếm từng món bên trong
  for (const m of await query(`SELECT order_id, SUM(CASE WHEN combo_so IS NULL THEN quantity ELSE 0 END) + COALESCE((SELECT SUM(so_luong) FROM pos_don_combo c WHERE c.order_id = g.order_id), 0) AS n,
      (SELECT COALESCE(c.ten, i.product_name) FROM pos_order_items i LEFT JOIN pos_don_combo c ON c.order_id = i.order_id AND c.combo_so = i.combo_so
        WHERE i.order_id = g.order_id ORDER BY i.id LIMIT 1) AS ten
      FROM pos_order_items g WHERE order_id IN (${cho}) AND dong_cha_id IS NULL GROUP BY order_id`, ids)) Object.assign(kq.get(m.order_id) || {}, { n: Number(m.n), ten: m.ten });   // TOPPING-1: số ly, không đếm topping
  // HUY-1 (H): tiền đã hoàn vào tài khoản CHÍNH khách của đơn (SĐT đơn = SĐT token; ví mẹ không tính)
  // KH-THEM-TT-2: cùng câu đọc, tách riêng tiền quán ĐỀN (loại compensation) — không lẫn vào tiền hoàn
  for (const h of await query(`SELECT t.order_id, SUM(CASE WHEN t.type = 'refund' THEN t.amount ELSE 0 END) AS hoan, SUM(CASE WHEN t.type = 'compensation' THEN t.amount ELSE 0 END) AS den
      FROM pos_balance_transactions t JOIN pos_orders o ON o.id = t.order_id AND o.customer_phone = t.customer_phone
      WHERE t.type IN ('refund', 'compensation') AND t.order_id IN (${cho}) GROUP BY t.order_id`, ids)) Object.assign(kq.get(h.order_id) || {}, { hoan: Number(h.hoan), den: Number(h.den) });
  // HOAN-TIEN-2 (Q12): khoản hoàn đã duyệt trả NGOÀI tài khoản (tiền mặt / chuyển khoản) — danh sách trắng: không số tài khoản, không người duyệt
  // KH-THEM-TT-2: khoản duyệt VÀO tài khoản (vao_vi) cộng riêng thành một số
  for (const h of await query(`SELECT order_id, so_tien, cach, luc FROM pos_hoan_tien WHERE order_id IN (${cho}) ORDER BY id`, ids)) {
    const e = kq.get(h.order_id);
    if (!e) continue;
    if (h.cach === 'vao_vi') e.hoanVaoVi = (e.hoanVaoVi || 0) + Number(h.so_tien);
    else (e.hoanNgoai ||= []).push({ so_tien: Number(h.so_tien), cach: h.cach, luc: h.luc });
  }
  // KH-MUA-2: chuyến giao của các đơn (một câu cho cả trang) — giaoChoApp chỉ lấy danh sách trắng
  for (const c of await query(`SELECT * FROM pos_giao_chuyen WHERE order_id IN (${cho})`, ids)) Object.assign(kq.get(c.order_id) || {}, { c });
  return kq;
}

// KH-MUA-2 — trạng thái thẻ giao (pos_giao_chuyen, giaoHang.js) → chữ cho App. Tài xế chỉ từ lúc Ahamove báo có tài xế.
const GIAO_APP = { moi: 'cho_quan_nhan', dang_pha: 'dang_pha', dang_goi: 'dang_pha', chuyen_huy: 'dang_pha', tim_xe: 'tim_tai_xe', doi_tai_xe: 'co_tai_xe',
  dang_giao: 'dang_giao', xong: 'da_giao', giao_loi: 'giao_loi', da_dong: 'giao_loi', huy: 'da_huy' };
const CO_TAI_XE = ['doi_tai_xe', 'dang_giao', 'xong', 'giao_loi', 'da_dong'];
/** Khối `giao` của một đơn cho App — danh sách TRẮNG (không toạ độ, phí thật, chênh, phí huỷ, mã chuyến). Đơn không giao → null.
 *  Đơn App chưa có đơn thật: từ thân đã lưu (cho_tra, hoặc da_huy khi phiên không còn chờ). phi = phần khách trả. */
function giaoChoApp(r, tt, c, o) {
  if (!r.loai) {
    const g = r.than ? JSON.parse(r.than).giao : null;
    return g ? { trang_thai: tt === 'cho_tra' ? 'cho_tra' : 'da_huy', dia_chi: g.dia_chi, phi: g.phi, tai_xe: null, cap_nhat_luc: r.ngay,
      nguoi_nhan: null, sdt_nhan_che: null } : null;   // KH-THEM-TT-1 (v67): chưa có chuyến giao → chưa có người nhận
  }
  if (!c) return null;
  const coTx = CO_TAI_XE.includes(c.trang_thai) && !!(c.tai_xe_ten || c.tai_xe_sdt);
  return { trang_thai: GIAO_APP[c.trang_thai] ?? null, dia_chi: c.dia_chi, phi: Number(o?.shipping_fee ?? c.phi_khach),
    nguoi_nhan: c.ten_nhan || null, sdt_nhan_che: c.sdt_nhan ? cheSdt(c.sdt_nhan) : null,   // KH-THEM-TT-1 (v67): SĐT người nhận chỉ ra dạng che
    tai_xe: coTx ? { ten: c.tai_xe_ten, sdt: c.tai_xe_sdt, bien_so: c.tai_xe_bien_so } : null,
    cap_nhat_luc: [c.tao_luc, c.nhan_luc, c.goi_luc, c.co_xe_luc, c.lay_hang_luc, c.xong_luc, c.huy_luc].filter(Boolean).sort().pop() };
}

function tomDon(r, ext) {
  const tt = r.ma_app ? tienTrinh({ trang_thai: r.p_tt, het_han: r.het_han }, r.loai ? { status: r.trang_thai } : null, r.tien_trinh_quay)
    : HUY.includes(r.trang_thai) ? 'da_huy' : 'xong';
  return {
    ma: r.ma_app || r.ma_bill, so_hd: r.loai ? soHdCuaMa(r.ma_bill) : r.so_giu ?? null, ngay: r.ngay, tong: r.tong, da_tra: r.loai ? Number(r.tong || 0) - Number(r.no || 0) : 0,
    trang_thai: r.trang_thai, thanh_toan: r.thanh_toan, tien_trinh: tt, qr: r.ma_app ? qrCua(r, tt) : null,
    tien_ve_cho_doi_soat: tt === 'da_huy' && !!r.tien_ve,
    tien_ve_da_cong_vi: Number(r.vao_vi || 0),
    thong_bao_tien_ve: thongBaoTienVe(r),
    // HUY-1 (H): đơn đã huỷ → số đã hoàn vào tài khoản khách + CHỈ nhãn lý do (không "ghi thêm" của nhân viên); đơn khác → null
    hoan_vao_tai_khoan: tt === 'da_huy' ? (ext?.hoan ?? 0) : null,
    // KH-THEM-TT-2 (v75): đơn CHƯA huỷ → số đã hoàn có duyệt vào tài khoản khách; đã huỷ → 0 (số nằm ở hoan_vao_tai_khoan). den_bu: tiền đền, mọi trạng thái
    hoan_vao_tai_khoan_mot_phan: tt === 'da_huy' ? 0 : (ext?.hoanVaoVi ?? 0),
    den_bu: ext?.den ?? 0,
    ly_do_huy: tt === 'da_huy' ? (LY_DO_HUY[ext?.o?.huy_ly_do_ma] ?? null) : null,
    hoan_ngoai: ext?.hoanNgoai ?? [],   // HOAN-TIEN-2 (Q12, v60): khoản hoàn tiền mặt / CK đã duyệt — mọi trạng thái đơn, chưa có → []
    ...cachTraCua(r),
    ...tomTat(r, ext),
    giao: giaoChoApp(r, tt, ext?.c, ext?.o),   // KH-MUA-2
  };
}

async function dsDon(phone, trang, moiTrang) {
  const ds = await query(`${CAU_DON} ORDER BY ngay DESC, loai ASC, oid DESC LIMIT ? OFFSET ?`, [phone, phone, moiTrang + 1, (trang - 1) * moiTrang]);
  const trangDs = ds.slice(0, moiTrang);
  const ext = await tomTatDonThat(trangDs);
  return { trang, con_nua: ds.length > moiTrang, data: trangDs.map((r) => tomDon(r, ext.get(r.oid))) };
}

/** COMBO-1c: các dòng của MỘT đơn thật (đã gom topping, có combo_so) → món cho App: dòng lẻ qua `raMon`, mỗi combo MỘT dòng ở chỗ món đầu của nó. Tên, chênh,
 *  tích điểm đọc từ sổ lúc bán (docComboDon); `ma` = mã chương trình còn tồn tại, đã xoá → null. */
async function gomMonDon(orderId, ds, raMon) {
  if (!ds.some((d) => d.combo_so != null)) return ds.map(raMon);
  const soBan = new Map((await docComboDon({ query }, orderId)).map((c) => [c.so, c]));
  const ma = await docMaComboDon({ query }, orderId);
  const xong = new Set();
  return ds.flatMap((d) => {
    if (d.combo_so == null) return [raMon(d)];
    if (xong.has(d.combo_so)) return [];
    xong.add(d.combo_so);
    const cua = ds.filter((x) => x.combo_so === d.combo_so), c = soBan.get(Number(d.combo_so));
    const { ghi_chu, topping, tich_diem, thanh_phan, ...dong } = { ...monCombo({ ma: ma.get(Number(d.combo_so)) ?? null, ten: c?.ten || 'Combo', so_luong: d.quantity, tich_diem: c?.tich_diem ?? true },
      cua.map((x, k) => { const m = raMon(x); return { ma: m.ma, ten: m.ten, co: m.co, co_ten: x.co_ten_ngan ?? null, chenh: Number(c?.thanh_phan[k]?.chenh) || 0,
        tien: m.thanh_tien, topping: m.topping || [] }; })), ghi_chu: cua.map((x) => x.notes).filter(Boolean).join(', ') || null };
    return [{ ...dong, ghi_chu, tich_diem, thanh_phan }];
  });
}

/** Đơn theo mã App hoặc mã bill — LUÔN trong phạm vi SĐT token; không có → null (route trả 404 như không có). */
async function chiTietDon(phone, ma) {
  const r = await queryOne(`${CAU_DON} WHERE ma_app = ? OR ma_bill = ? LIMIT 1`, [phone, phone, ma, ma]);
  if (!r) return null;
  const mon = r.loai
    ? await gomMonDon(r.oid, gomTopping(await query(`SELECT oi.id, oi.dong_cha_id, oi.product_id, oi.product_name, oi.quantity, oi.unit_price, oi.total_price, oi.notes, oi.co_ma, oi.co_ten_ngan, oi.combo_so,
        pp.sx_product_type, pp.sx_product_id FROM pos_order_items oi LEFT JOIN pos_products pp ON pp.id = oi.product_id
        WHERE oi.order_id = ? ORDER BY oi.id`, [r.oid])), (d) => ({
      ma: maDong(d), ten: d.product_name, co: d.co_ma ?? null, so_luong: d.quantity,   // KH-CO-2: cỡ của dòng (một cỡ / đơn cũ → null); topping con không có
      // SUA-TIEN-1 P3 (v67): đơn giá GỐC mọi trạng thái (dòng + topping) — don_gia × so_luong = thanh_tien; giảm nằm ở `giam` như đơn chưa trả
      don_gia: d.unit_price, thanh_tien: d.total_price, ghi_chu: d.notes, ...(laDongThe(d.product_id) ? { loai: 'the' } : laDongGift(d.product_id) ? { loai: 'gift' } : laDongNap(d.product_id) ? { loai: 'nap' } : {}),
      ...(d.topping.length ? { topping: d.topping.map(({ dong: t, so_phan }) => ({ ma: maDong(t), ten: t.product_name, so_phan,   // TOPPING-1: dòng con gom vào ly
        don_gia: t.unit_price, thanh_tien: t.total_price })) } : {}) }))
    : JSON.parse(r.than).dong.map((d) => ({ ma: d.ma, ten: d.ten, co: d.co ?? null, so_luong: d.so_luong, don_gia: d.don_gia, thanh_tien: d.thanh_tien, ghi_chu: d.ghi_chu,
      ...(d.loai ? { loai: d.loai } : {}), ...(d.topping ? { topping: d.topping } : {}), ...(d.thanh_phan ? { tich_diem: d.tich_diem, thanh_phan: d.thanh_phan } : {}) }));
  const ext = (await tomTatDonThat([r])).get(r.oid);
  const tom = tomDon(r, ext);
  // KH-THEM-TT-1 (v67): số khách đã trả còn lại sau các khoản hoàn có duyệt — CÙNG hàm trần hoàn daTraSauHoan; chưa có khoản nào → da_tra; không âm
  // KH-THEM-TT-2 (v75): trừ thêm phần quán đã đền Ở ĐÂY — daTraSauHoan là trần hoàn của quầy, không trừ phần đền
  const sauHoan = ext?.o ? await daTraSauHoan({ queryOne }, ext.o) : null;
  // VI-QUA-2: phần đơn trả bằng quà = cột lúc tạo đơn (huỷ / hoàn không đổi); đơn App chưa có đơn thật → 0
  return { ...tom, tra_qua_chao_mung: Number(ext?.o?.qua_amount || 0), da_tra_sau_hoan: Math.max(0, (sauHoan ?? tom.da_tra) - tom.den_bu), mon,
    hoa_don: r.loai ? await hoaDonCua(r.oid, !!r.ma_app) : [] };
}

/** Tờ hoá đơn giao khách của đơn thật. Không dựng được thì [] (App tự vẽ từ mon[]) — không làm hỏng việc xem đơn. */
async function hoaDonCua(oid, laDonApp) {
  try {
    return await dongHoaDonKhach(await queryOne('SELECT * FROM pos_orders WHERE id = ?', [oid]), { anNhanVien: laDonApp });
  } catch (e) {
    console.error('HD-KH-1 dựng hoá đơn lỗi:', e.message);
    return [];
  }
}

async function huyDon(phone, ma) {
  const a = await queryOne(`SELECT a.* FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id WHERE a.phone = ? AND a.ma = ? AND ${THAY_DUOC}`,
    [phone, ma]);
  if (!a) return thanLoi('KHONG_THAY_DON');
  await huyPhien(a.phien_id);   // đua với webhook: cùng điều kiện trang_thai = 'cho' với cổng chốt — một bên thắng
  const kq = await traDon(a, false);
  return kq.body.tien_trinh === 'da_huy' ? { status: 200, body: { success: true, ma_don: a.ma, tien_trinh: 'da_huy' } } : thanLoi('DA_TRA_GOI_QUAN');
}

// ── Quầy ────────────────────────────────────────────────────────────────────
/** Đơn App ĐÃ TRẢ: hôm nay + đơn chưa xong (và không bị huỷ / hoàn) từ trước. Đơn chưa trả không có. Thêm (chủ quán 05.11): mỗi báo 'vao_vi'
 *  HÔM NAY (tiền về được cộng vào tài khoản khách thay vì tạo đơn) một dòng tien_trinh 'vao_vi' — quầy thấy ngay, không có nút Đang làm / Xong. */
async function dsQuay() {
  const ds = await query(`SELECT a.id, a.ma, a.than, a.tien_trinh_quay, a.nguoi_lam, a.luc_lam, a.nguoi_xong, a.luc_xong,
      p.giu_vi, p.con_lai, p.trang_thai AS p_tt, p.het_han, p.luc_chot, o.id AS oid, o.code, o.customer_name, o.status
    FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id JOIN pos_orders o ON o.id = p.order_id
    WHERE p.trang_thai = 'da_thu' AND (p.luc_chot >= ? OR (a.tien_trinh_quay <> 'xong' AND ${DON_CON})) ORDER BY a.id DESC LIMIT 100`, [getNow().slice(0, 10) + 'T00:00:00']);
  const vv = await query(`SELECT s.id, s.so_tien, s.ly_do, s.luc, a.ma, c.name, ${SO_GIU} AS so_hd
    FROM pos_payos_su_kien s JOIN pos_phien_thanh_toan p ON p.ma_payos = s.ma_payos AND p.cach = 'payos' JOIN pos_don_app a ON a.phien_id = p.id
    LEFT JOIN pos_customers c ON c.phone = a.phone
    WHERE s.ket_qua = 'vao_vi' AND s.luc >= ? ORDER BY s.id DESC LIMIT 100`, [getNow().slice(0, 10) + 'T00:00:00']);
  return [...vv.map((r) => ({ id: `vao_vi:${r.id}`, ma: r.ma, so_hd: r.so_hd, gio: r.luc, ten_khach: r.name, tien_trinh: 'vao_vi', so_tien: r.so_tien,
    ly_do: r.ly_do, mon: [] })), ...ds.map((r) => { const dong = JSON.parse(r.than).dong; return {
    id: r.id, oid: r.oid, ma: r.ma, ma_bill: r.code, so_hd: soHdCuaMa(r.code), gio: r.luc_chot, ten_khach: r.customer_name,   // oid: HUY-1 huỷ qua route quầy
    co_the: dong.find((d) => d.loai === 'the')?.ten ?? null,   // KH-THE-1: quầy không pha dòng thẻ — chỉ hiện nhãn
    co_nap: dong.find((d) => d.loai === 'nap')?.ten ?? null,   // KH-NAP-1: dòng nạp cũng không pha
    co_gift: dong.find((d) => d.loai === 'gift')?.ten ?? null,   // QUA-TANG-1: dòng gift cũng không pha
    mon: dong.filter((d) => !d.loai).map((d) => ({ ten: d.ten, so_luong: d.so_luong, ghi_chu: d.ghi_chu,
      ...(d.topping ? { topping: d.topping.map((t) => ({ ten: t.ten, so_phan: t.so_phan })) } : {}),   // TOPPING-1: người pha thấy topping
      ...(d.thanh_phan ? { thanh_phan: d.thanh_phan.map((x) => ({ ten: x.ten, topping: x.topping.map((t) => ({ ten: t.ten, so_phan: t.so_phan })) })) } : {}) })),   // COMBO-1c: và từng món trong combo
    da_tra: r.giu_vi + r.con_lai, tra_vi: r.giu_vi, tra_qr: r.con_lai,
    tien_trinh: tienTrinh({ trang_thai: r.p_tt, het_han: r.het_han }, { status: r.status }, r.tien_trinh_quay),
    nguoi_lam: r.nguoi_lam, luc_lam: r.luc_lam, nguoi_xong: r.nguoi_xong, luc_xong: r.luc_xong,
  }; })];
}

/** THONG-BAO-POS-1: đơn App MỚI đã trả từ `moc` — cùng nghĩa "mới" của quầy (DonAppNoi: đã trả, chưa bấm Đang làm), chưa huỷ / hoàn. */
const SQL_DON_MOI = `SELECT a.id, a.ma, o.code FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id JOIN pos_orders o ON o.id = p.order_id
  WHERE p.trang_thai = 'da_thu' AND p.luc_chot >= ? AND a.tien_trinh_quay = '' AND ${DON_CON} ORDER BY a.id`;   // xuất cho bài thử soi chỉ mục
const dsDonMoi = (moc) => query(SQL_DON_MOI, [moc]);

/** Đang làm ('' → dang_lam) · Xong (dang_lam → xong); chỉ đơn đã trả, chưa bị huỷ / hoàn. Câu ghi có điều kiện — bấm lại / hai máy cùng bấm → false. */
async function doiTienTrinh(id, buoc, nguoi) {
  if (buoc === 'dang_lam') {   // KH-MUA-2 (chủ quán Q1 Cách 1): đơn App có thẻ giao → "Đang làm" = "Nhận đơn" của màn Giao hàng, MỘT hàm
    const g = await queryOne(`SELECT c.order_id FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id JOIN pos_giao_chuyen c ON c.order_id = p.order_id
      WHERE a.id = ?`, [id]);
    if (g) return (await giaoHang.nhanDon(g.order_id, nguoi)).ok === true;
  }
  const [tu, cotNguoi, cotLuc] = buoc === 'dang_lam' ? ['', 'nguoi_lam', 'luc_lam'] : ['dang_lam', 'nguoi_xong', 'luc_xong'];
  const r = await run(`UPDATE pos_don_app SET tien_trinh_quay = ?, ${cotNguoi} = ?, ${cotLuc} = ? WHERE id = ? AND tien_trinh_quay = ?
    AND EXISTS (SELECT 1 FROM pos_phien_thanh_toan p JOIN pos_orders o ON o.id = p.order_id
      WHERE p.id = pos_don_app.phien_id AND p.trang_thai = 'da_thu' AND ${DON_CON})`, [buoc, nguoi, getNow(), id, tu]);
  return r.changes === 1;
}

module.exports = { baoGiaKhach, datDon, dsDon, chiTietDon, huyDon, dsQuay, dsDonMoi, SQL_DON_MOI, doiTienTrinh, tienTrinh, giuLuotDat, gioCanPhaChe, GIOI,
  GIAO_APP, CO_TAI_XE,   // DON-GOP-1: utils/donQuay.js dùng chung chữ trạng thái thẻ giao với App
  lyDoNgan,   // LOI-NHO-1: bài thử chạy THẬT lời ngắn cho khách khi phiên App hỏng (câu lỗi đổi chữ vẫn đúng loại)
  bamGio };   // TOPPING-1: bài thử so băm giỏ không topping với công thức v18 (khoá gửi đang sống không lệch)
