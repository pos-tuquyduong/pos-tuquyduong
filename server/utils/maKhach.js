/**
 * KH-API-1 (A, B, D) — mã đăng nhập App KH: sinh, cấp ở quầy, App xin, xác minh. Bảng pos_kh_ma_dang_nhap (database.js).
 * Q9 — trần lượt nhận mã bill / nhận điểm từ App: bảng pos_kh_lan_thu. MATKHAU-1: cùng bảng đếm lần sai mật khẩu (loai 'mat_khau_sai').
 * - Mã 6 chữ số (crypto.randomInt), lưu HMAC-SHA256 khoá KH_JWT_SECRET — lộ bảng mà không có khoá thì không dò ngược được.
 * - Giờ: `now` = getNow() một lần mỗi yêu cầu; mốc lùi / hạn tính TRONG SQL bằng strftime trên chính chuỗi đó → cùng định dạng cột.
 * - Giới hạn B chỉ đếm và chỉ chặn mã App xin (nguon 'gui'); mã quầy cấp luôn dùng được, chỉ giữ trần THU_MOI_MA (chủ quán Q7).
 */
const crypto = require('crypto');
const { queryOne, run, beginTransaction } = require('../database');
const { getNow, normalizePhone, isValidPhone } = require('./helpers');
const { taoKhach } = require('./khachMoi');
const { phatQua } = require('./quaChaoMung');
const { ghiKhiDangKy } = require('./gioiThieu');   // GIOI-THIEU-1
const { chuanPhienBan, ghiDongY, canDongY, NGUON } = require('./dongY');   // DONG-Y-1 · DONG-Y-2 canDongY
const { guiMaKhach, coKenhGui } = require('./guiMaKhach');
const { khoaKhach } = require('../middleware/khachAuth');
const { baoDangNhapQuay } = require('./thongBao');   // OTP-QUAY-2: báo khách khi mã quầy mở tài khoản đã có

const GIOI_HAN = {
  HAN_MA_PHUT: 5,     // mã sống 5 phút
  CACH_GIAY: 60,      // App xin lại mã cho cùng SĐT: cách ≥ 60 giây
  SDT_GIO: 5,         // App xin ≤ 5 mã / SĐT / giờ
  IP_GIO: 20,         // App xin ≤ 20 mã / IP / giờ
  THU_MOI_MA: 5,      // ≤ 5 lần thử / mã (sai 5 lần → mã chết)
  SAI_SDT_GIO: 10,    // ≤ 10 lần sai / SĐT / giờ trên mã App
  TEN_TOI_DA: 50,     // tên khách 1–50 ký tự
  NHAN_SDT_GIO: 10,   // App nhận mã bill + nhận điểm (chung): ≤ 10 lần / khách / giờ (Q9)
  NHAN_IP_GIO: 30,    // ... ≤ 30 lần / IP / giờ
  THEM_PHUT_CAN_TEN: 10,    // mã đúng mà khách mới còn thiếu thông tin (CAN_TEN): mã sống thêm 10 phút, MỘT lần (KH-API-3)
  DIA_CHI_TOI_DA: 300,      // địa chỉ khách ≤ 300 ký tự
  MENU_IP_PHUT: 300,        // GET /menu KHÔNG token: ≤ 300 lần / IP / phút (chống quá tải — khách thật không chạm)
  MENU_CUA_SO_MS: 60 * 1000,   // … cửa sổ đếm của MENU_IP_PHUT: một phút
  GIA_HAN_KHACH_GIO: 10,    // POST /gia-han: ≤ 10 lần / khách / giờ
  GIA_HAN_CUA_SO_MS: 3600 * 1000,   // … cửa sổ đếm của GIA_HAN_KHACH_GIO: một giờ
  BO_DEM_TOI_DA: 10000,     // bộ đếm trong bộ nhớ giữ tối đa 10 000 khoá (giuLuotBoNho)
  MK_SAI_SDT: 5,            // MATKHAU-1: ≤ 5 lần sai mật khẩu / SĐT trong MK_KHOA_PHUT phút gần nhất (đăng nhập + mật khẩu cũ khi đổi)
  MK_SAI_IP: 20,            // … ≤ 20 lần sai / IP thật (chủ quán Q2 29.11)
  MK_KHOA_PHUT: 15,         // … cửa sổ đếm: 15 phút
};
// MATKHAU-1: lần thử mật khẩu ghi vào pos_kh_lan_thu với loai này — trần nhận mã bill / nhận điểm (giuLuotNhanMa) KHÔNG đếm loai này.
const LOAI_SAI_MAT_KHAU = 'mat_khau_sai';
const XUNG_HO = ['anh', 'chi', 'co', 'chu', 'bac', 'em', 'ban'];

const DANG_GIO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/;
const GIO = "strftime('%Y-%m-%dT%H:%M:%S', ?, ?)";   // (now, '-60 seconds') → cùng dạng getNow()

function bayGio() {
  const now = getNow();
  if (!DANG_GIO.test(now)) throw new Error('getNow sai dạng');   // strftime ra NULL → mọi phép giới hạn thành MỞ
  return now;
}

/** SĐT chuẩn (0xxxxxxxxx) hoặc null — cùng cặp hàm đường quầy tạo khách dùng. */
function chuanSdt(sdt) {
  const s = typeof sdt === 'string' ? normalizePhone(sdt) : null;
  return s && isValidPhone(s) ? s : null;
}

/** Tên khách sau trim (NFC), 1–TEN_TOI_DA ký tự, hoặc null. */
function chuanTen(ten) {
  const t = typeof ten === 'string' ? ten.normalize('NFC').trim() : '';
  return t && [...t].length <= GIOI_HAN.TEN_TOI_DA ? t : null;
}

/** Xưng hô: không gửi / null / '' → null (không có); trong XUNG_HO → giá trị; còn lại → { loi }. */
function chuanXungHo(v) {
  if (v === undefined || v === null || v === '') return null;
  return XUNG_HO.includes(v) ? v : { loi: 'XUNG_HO_SAI' };
}

/** Địa chỉ: không gửi / null / toàn khoảng trắng → null; chuỗi đã trim (NFC) ≤ DIA_CHI_TOI_DA; dài quá / sai kiểu → { loi }. */
function chuanDiaChi(v) {
  if (v === undefined || v === null) return null;
  if (typeof v !== 'string') return { loi: 'YEU_CAU_KHONG_HOP_LE' };
  const t = v.normalize('NFC').trim();
  if ([...t].length > GIOI_HAN.DIA_CHI_TOI_DA) return { loi: 'DIA_CHI_QUA_DAI' };
  return t || null;
}

/**
 * Giới hạn lượt TRONG BỘ NHỚ, cửa sổ cố định (KH-API-3: menu không token, gia hạn) — không ghi CSDL mỗi lượt xem. Đếm theo TIẾN TRÌNH:
 * khởi động lại thì về 0, nhiều tiến trình thì mỗi cái đếm riêng (chống quá tải, không phải khoá tiền). `luc` = Date.now(): chỉ đo
 * khoảng trong bộ nhớ, không lưu. Trần cứng BO_DEM_TOI_DA khoá: chạm trần (bị dội nhiều địa chỉ) → xoá sạch, đếm lại — bộ nhớ không
 * phình, mỗi lượt O(1), không duyệt Map. → true | false.
 */
const boDem = new Map();
function giuLuotBoNho(khoa, tran, ms, luc = Date.now()) {
  if (boDem.size >= GIOI_HAN.BO_DEM_TOI_DA) boDem.clear();
  const o = boDem.get(khoa);
  if (!o || luc - o.bat_dau >= ms) { boDem.set(khoa, { bat_dau: luc, dem: 1 }); return true; }
  if (o.dem >= tran) return false;
  o.dem++;
  return true;
}
const giuLuotMenu = (ip, luc) => giuLuotBoNho(`menu:${ip}`, GIOI_HAN.MENU_IP_PHUT, GIOI_HAN.MENU_CUA_SO_MS, luc);
const giuLuotGiaHan = (khachId, luc) => giuLuotBoNho(`gia_han:${khachId}`, GIOI_HAN.GIA_HAN_KHACH_GIO, GIOI_HAN.GIA_HAN_CUA_SO_MS, luc);

function bamMa(sdt, ma) {
  const khoa = khoaKhach();
  if (!khoa) throw new Error('KH_JWT_SECRET chưa cấu hình');
  return crypto.createHmac('sha256', khoa).update(`${sdt}:${ma}`).digest('hex');
}

const sinhMa = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');
const hanMa = () => `+${GIOI_HAN.HAN_MA_PHUT} minutes`;

/** D — chèn THẲNG một mã quầy, KHÔNG kiểm gì. Cửa POST /api/pos/kh/cap-ma đi qua utils/capMaQuay.js (OTP-QUAY-2: chặn số đã có tài khoản, PIN,
 *  trần ngày) — hàm này chỉ là bước chèn của nhánh chủ quán ở đó (soCu: 1 | 0; NULL = dòng kiểu cũ). */
async function capMaQuay(sdt, nguoiCap, ip, soCu = null) {
  const ma = sinhMa(), now = bayGio();
  await run(`INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, cap_boi, ip, tao_luc, het_han, so_cu)
    VALUES (?, ?, 'quay', ?, ?, ?, ${GIO}, ?)`, [sdt, bamMa(sdt, ma), nguoiCap, ip, now, now, hanMa(), soCu]);
  return { ma, het_han_giay: GIOI_HAN.HAN_MA_PHUT * 60 };
}

/**
 * B1 — App xin mã: ba giới hạn + chèn trong MỘT câu (không đua; lần bị từ chối không chèn nên không tự tính thêm).
 * Chế độ không gửi (quay) → trả ngay: không sinh mã, không ghi, không đếm (chủ quán Q10). → { loi } | { layMaTaiQuay }.
 * KHOA-KH-1: `khongGui` (khách đang khoá) → cùng câu ghi, cùng trần, cùng câu trả lời, nhưng KHÔNG gửi mã (không ai biết mã) — người lạ không
 * phân biệt được SĐT bị khoá qua câu trả lời hay trần 429.
 */
async function xinMaGui(sdt, ip, { khongGui = false } = {}) {
  if (!coKenhGui()) return { layMaTaiQuay: true };
  const ma = sinhMa(), now = bayGio();
  const kq = await run(`INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, ip, tao_luc, het_han)
    SELECT ?, ?, 'gui', ?, ?, ${GIO}
    WHERE NOT EXISTS (SELECT 1 FROM pos_kh_ma_dang_nhap WHERE nguon = 'gui' AND sdt = ? AND tao_luc > ${GIO})
      AND (SELECT COUNT(*) FROM pos_kh_ma_dang_nhap WHERE nguon = 'gui' AND sdt = ? AND tao_luc > ${GIO}) < ?
      AND (SELECT COUNT(*) FROM pos_kh_ma_dang_nhap WHERE nguon = 'gui' AND ip = ? AND tao_luc > ${GIO}) < ?`,
  [sdt, bamMa(sdt, ma), ip, now, now, hanMa(),
    sdt, now, `-${GIOI_HAN.CACH_GIAY} seconds`,
    sdt, now, '-1 hour', GIOI_HAN.SDT_GIO,
    ip, now, '-1 hour', GIOI_HAN.IP_GIO]);
  if (kq.changes !== 1) return { loi: 'QUA_NHIEU_LAN' };
  if (!khongGui) await guiMaKhach(sdt, ma);
  return { layMaTaiQuay: false };
}

/** Q9 — giữ một lượt nhận mã bill / nhận điểm: hai trần + chèn trong MỘT câu (gửi dồn cùng lúc cũng chỉ qua đúng trần). → true | false. */
async function giuLuotNhanMa(sdt, ip, loai) {
  const now = bayGio();
  const kq = await run(`INSERT INTO pos_kh_lan_thu (loai, sdt, ip, tao_luc)
    SELECT ?, ?, ?, ?
    WHERE (SELECT COUNT(*) FROM pos_kh_lan_thu WHERE loai <> ? AND sdt = ? AND tao_luc > ${GIO}) < ?
      AND (SELECT COUNT(*) FROM pos_kh_lan_thu WHERE loai <> ? AND ip = ? AND tao_luc > ${GIO}) < ?`,
  [loai, sdt, ip, now,
    LOAI_SAI_MAT_KHAU, sdt, now, '-1 hour', GIOI_HAN.NHAN_SDT_GIO,
    LOAI_SAI_MAT_KHAU, ip, now, '-1 hour', GIOI_HAN.NHAN_IP_GIO]);
  return kq.changes === 1;
}

/** LAM-TRON-1b (X1) — hết lượt nhận mã: số giây tới khi lượt CŨ NHẤT của trần đang đầy ra khỏi cửa sổ 1 giờ (theo SĐT, theo IP — lấy số lớn hơn), ≥ 1.
 *  Cùng cửa sổ + cùng loại lượt với giuLuotNhanMa. Giờ qua getNow (bayGio). */
async function giayChoNhanMa(sdt, ip) {
  const now = bayGio();
  const cho = async (cot, giaTri, tran) => {   // cot: hằng viết trong code ('sdt' | 'ip')
    const r = await queryOne(`SELECT COUNT(*) AS n, MIN(tao_luc) AS cu FROM pos_kh_lan_thu WHERE loai <> ? AND ${cot} = ? AND tao_luc > ${GIO}`,
      [LOAI_SAI_MAT_KHAU, giaTri, now, '-1 hour']);
    return Number(r?.n) >= tran && r.cu ? Math.ceil((Date.parse(r.cu + 'Z') + 3600e3 - Date.parse(now + 'Z')) / 1000) : 0;
  };
  return Math.max(1, await cho('sdt', sdt, GIOI_HAN.NHAN_SDT_GIO), await cho('ip', ip, GIOI_HAN.NHAN_IP_GIO));
}

/** MATKHAU-1 — giữ MỘT lượt so mật khẩu TRƯỚC khi so (bcrypt chậm): hai trần + chèn trong MỘT câu (khuôn giuLuotNhanMa) → gửi dồn cùng lúc
 *  cũng chỉ so tối đa MK_SAI_SDT lượt. Đếm theo SĐT kể cả SĐT không có tài khoản (không lộ). Đúng mật khẩu → xoaDemMatKhau. → true | false. */
async function giuLuotMatKhau(sdt, ip) {
  const now = bayGio(), lui = `-${GIOI_HAN.MK_KHOA_PHUT} minutes`;
  const kq = await run(`INSERT INTO pos_kh_lan_thu (loai, sdt, ip, tao_luc)
    SELECT ?, ?, ?, ?
    WHERE (SELECT COUNT(*) FROM pos_kh_lan_thu WHERE loai = ? AND sdt = ? AND tao_luc > ${GIO}) < ?
      AND (SELECT COUNT(*) FROM pos_kh_lan_thu WHERE loai = ? AND ip = ? AND tao_luc > ${GIO}) < ?`,
  [LOAI_SAI_MAT_KHAU, sdt, ip, now,
    LOAI_SAI_MAT_KHAU, sdt, now, lui, GIOI_HAN.MK_SAI_SDT,
    LOAI_SAI_MAT_KHAU, ip, now, lui, GIOI_HAN.MK_SAI_IP]);
  return kq.changes === 1;
}

/** Mật khẩu đúng → xoá đếm sai của SĐT (kể cả lượt vừa giữ). */
const xoaDemMatKhau = (sdt) => run('DELETE FROM pos_kh_lan_thu WHERE loai = ? AND sdt = ?', [LOAI_SAI_MAT_KHAU, sdt]);

/**
 * A2–A4, B2 — xác minh → { khachId } | { loi }. Thứ tự:
 *  1. mã MỚI NHẤT còn hiệu lực của SĐT; không có → MA_HET_HAN;
 *  2. mã App → trần lượt sai theo SĐT (tính theo lúc tạo mã; mã sống 5 phút nên lệch tối đa chừng đó);
 *  3. mã đúng + SĐT chưa là khách (chỉ người cầm mã đúng thấy các câu này, không tốn lượt thử):
 *     xưng hô / địa chỉ sai dạng → XUNG_HO_SAI / DIA_CHI_QUA_DAI; thiếu tên HOẶC xưng hô → CAN_TEN, chỉ ghi một việc: mã sống thêm
 *     THEM_PHUT_CAN_TEN phút, MỘT lần (điều kiện het_han còn bằng hạn gốc tao_luc + HAN_MA_PHUT). Khách cũ: ba trường bị bỏ qua.
 *  4. giữ một lượt thử bằng câu có điều kiện (100 lần đoán song song cũng chỉ 5 lượt) → sai → MA_SAI;
 *  5. giao dịch: chiếm mã `AND dung_luc IS NULL` + kiểm changes → tạo khách nếu chưa có bằng taoKhach (khachMoi.js — cùng hàm quầy:
 *     khách lẻ, không xuất SX), lưu tên + xưng hô + địa chỉ trong CÙNG giao dịch; hồ sơ tạo mới → phatQua (VI-QUA-1, quaChaoMung.js) + ghiKhiDangKy (GIOI-THIEU-1, gioiThieu.js).
 * DONG-Y-1: `dongY` (= dong_y_chinh_sach, tuỳ chọn KHI bắt buộc tắt — xem DONG-Y-2; undefined = không gửi) — SĐT chưa là khách gửi sai → YEU_CAU_KHONG_HOP_LE ở bước 3 cùng chỗ
 *  XUNG_HO_SAI; khách cũ gửi sai → bỏ qua. Đúng → ghi sổ đồng ý (dongY.js, chỉ khi lớn hơn số đang lưu) TRONG giao dịch bước 5.
 * DONG-Y-2: Cài đặt "bắt buộc đồng ý" bật (canDongY) mà SĐT chưa là khách gửi thiếu / bản nhỏ hơn → CHUA_DONG_Y ở bước 3, SAU CAN_TEN, TRƯỚC giữ lượt:
 *  chưa tạo khách, chưa tiêu mã, chưa tốn lượt (gửi lại cùng mã kèm số đúng là qua). Khách cũ không đi qua bước 3 → không bao giờ bị chặn ở đây.
 */
// baoQuay (OTP-QUAY-2): false = mã chỉ để XÁC NHẬN thao tác (xoá tài khoản — routes/kh/index.js), không phải "vừa đăng nhập" → không báo khách.
async function xacMinhMa(sdt, ma, { ten, xungHo, diaChi, maGioiThieu, dongY, baoQuay = true } = {}) {
  const now = bayGio();
  const dong = await queryOne(`SELECT id, ma_bam, nguon, tao_luc FROM pos_kh_ma_dang_nhap
    WHERE sdt = ? AND dung_luc IS NULL AND het_han > ? AND so_lan_thu < ?
    ORDER BY id DESC LIMIT 1`, [sdt, now, GIOI_HAN.THU_MOI_MA]);
  if (!dong) return { loi: 'MA_HET_HAN' };
  if (dong.nguon === 'gui') {
    const sai = await queryOne(`SELECT COALESCE(SUM(so_lan_thu), 0) - COUNT(dung_luc) AS n FROM pos_kh_ma_dang_nhap
      WHERE nguon = 'gui' AND sdt = ? AND tao_luc > ${GIO}`, [sdt, now, '-1 hour']);
    if (Number(sai.n) >= GIOI_HAN.SAI_SDT_GIO) return { loi: 'QUA_NHIEU_LAN' };
  }
  const bam = /^\d{6}$/.test(ma) ? bamMa(sdt, ma) : '';
  const dung = bam.length === dong.ma_bam.length && crypto.timingSafeEqual(Buffer.from(bam), Buffer.from(dong.ma_bam));
  const khach = await queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt]);
  const tenMoi = chuanTen(ten), xhMoi = chuanXungHo(xungHo), dcMoi = chuanDiaChi(diaChi);
  const dy = dongY === undefined ? undefined : (chuanPhienBan(dongY) ?? { loi: 'YEU_CAU_KHONG_HOP_LE' });
  if (dung && !khach) {
    const sai = [xhMoi, dcMoi, dy].find((x) => x && x.loi);
    if (sai) return sai;
    if (!tenMoi || !xhMoi) {
      await run(`UPDATE pos_kh_ma_dang_nhap SET het_han = ${GIO} WHERE id = ? AND dung_luc IS NULL AND het_han = ${GIO}`,
        [now, `+${GIOI_HAN.THEM_PHUT_CAN_TEN} minutes`, dong.id, dong.tao_luc, hanMa()]);
      return { loi: 'CAN_TEN' };
    }
    if (await canDongY({ queryOne }, dy ?? null)) return { loi: 'CHUA_DONG_Y' };   // dy: undefined | số (lỗi kiểu đã trả ở trên)
  }

  const giu = await run(`UPDATE pos_kh_ma_dang_nhap SET so_lan_thu = so_lan_thu + 1
    WHERE id = ? AND so_lan_thu < ? AND dung_luc IS NULL`, [dong.id, GIOI_HAN.THU_MOI_MA]);
  if (giu.changes !== 1) return { loi: 'MA_HET_HAN' };
  if (!dung) return { loi: 'MA_SAI' };

  const tx = await beginTransaction();
  try {
    // OTP-QUAY-2: báo khách theo tình trạng số LÚC DÙNG mã (đọc TRƯỚC khi chiếm — sau đó chính mã này đã tính là "mã đã dùng"); MỘT vị từ với cửa cấp mã
    // (daCoTaiKhoan, utils/capMaQuay.js — gọi trễ vì capMaQuay nạp file này). Mã App tự xin ('gui') và xác nhận thao tác (baoQuay false) → không báo.
    const baoKhach = baoQuay && dong.nguon === 'quay' && await require('./capMaQuay').daCoTaiKhoan(sdt, tx);
    const chiem = await tx.run(`UPDATE pos_kh_ma_dang_nhap SET dung_luc = ?
      WHERE id = ? AND dung_luc IS NULL`, [now, dong.id]);
    if (!chiem || chiem.changes !== 1) { await tx.rollback(); return { loi: 'MA_HET_HAN' }; }
    // OTP-QUAY-2: một mã đã dùng → mọi mã khác còn sống của SĐT này hết hạn ngay. Không ai mất gì (chỉ mã MỚI NHẤT dùng được), nhưng mã cũ hơn không
    // còn "sống lại" thành cửa sau vào tài khoản vừa có (mã cấp lúc số còn mới, không PIN — soát vòng 2).
    // Cố ý `id <> ?` (không `id < ?`): mã MỚI HƠN chèn chen giữa cũng chết — `id < ?` mở lại đúng cửa sau đó (soát vòng 3).
    await tx.run('UPDATE pos_kh_ma_dang_nhap SET het_han = ? WHERE sdt = ? AND id <> ? AND dung_luc IS NULL AND het_han > ?', [now, sdt, dong.id, now]);
    let laMoi = false;   // khách cũ / trùng (quầy vừa tạo cùng SĐT) → dang_nhap
    if (!khach) {   // KHACH-APP-1 (C): cùng hàm tạo với quầy; trùng (quầy vừa tạo cùng SĐT) → đăng nhập vào khách đó
      const t = await taoKhach({ phone: sdt, name: tenMoi, xung_ho: xhMoi, address: dcMoi, created_by: 'app_kh' }, tx);
      if (t.loi) throw new Error('không tạo được khách: ' + t.loi);
      laMoi = !t.trung;   // DONG-Y-1: khách mới thật → dang_ky; khách cũ / trùng → dang_nhap
      if (laMoi) {   // VI-QUA-1 (A2): hồ sơ tạo MỚI ở đây = đăng ký App lần đầu → quà chào mừng (đủ điều kiện mới phát).
        await phatQua(tx, sdt, now);
        await ghiKhiDangKy(tx, sdt, maGioiThieu, now);   // GIOI-THIEU-1 (B1): cùng "khách mới thật"; mã sai / tắt → bỏ qua, không chặn đăng ký
      }
      // taoKhach trả { trung: true, khach } khi quầy vừa tạo hồ sơ chen giữa lúc đọc và lúc ghi — đó KHÔNG phải khách mới (soát vòng 2).
    }
    const kh = await tx.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt]);
    if (!kh) throw new Error('không tạo được khách');
    if (typeof dy === 'number') await ghiDongY(tx, kh.id, dy, laMoi ? NGUON.DANG_KY : NGUON.DANG_NHAP);
    // OTP-QUAY-2: mã QUẦY mở số đã có tài khoản / giá trị → đánh dấu để hộp tin App hiện "Đăng nhập bằng mã tại quầy" + tin đẩy sau commit
    if (baoKhach) await tx.run('UPDATE pos_kh_ma_dang_nhap SET bao_khach = 1 WHERE id = ?', [dong.id]);
    await tx.commit();
    if (baoKhach) baoDangNhapQuay(kh.id, now);   // không chờ, không ném (utils/thongBao.js)
    return { khachId: kh.id };
  } catch (err) {
    try { await tx.rollback(); } catch { /* đã đóng */ }
    throw err;
  }
}

module.exports = { GIOI_HAN, bamMa, sinhMa, chuanSdt, chuanTen, chuanXungHo, chuanDiaChi, giuLuotBoNho, giuLuotMenu, giuLuotGiaHan, capMaQuay, xinMaGui, giuLuotNhanMa, giayChoNhanMa,
  giuLuotMatKhau, xoaDemMatKhau, xacMinhMa };
