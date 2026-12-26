/**
 * MATKHAU-1 — mật khẩu App của khách: luật, so, đặt / đổi, xoá ở quầy, "vừa xác minh mã". MỘT chỗ cho mọi cửa (routes/kh/matKhau.js, customers.js).
 * - Lưu BĂM bcrypt (cost 10, cùng PIN) ở pos_customers.mat_khau_bam; giá trị không mở đầu `$2` coi như CHƯA đặt. Không trả / ghi log mật khẩu, băm.
 * - Mật khẩu chuẩn hoá NFC trước khi băm và so (cùng chữ gõ từ bàn phím khác → cùng mật khẩu).
 * - So SAI đi qua đúng MỘT lần bcrypt.compare ở mọi nhánh (SĐT không là khách / chưa có mật khẩu so với BAM_GIA) → cùng mã, thời gian xấp xỉ.
 * - Đếm sai: maKhach.giuLuotMatKhau giữ lượt TRƯỚC khi so (trần SĐT + IP); đúng → xoá đếm.
 * - Đặt / đổi / xoá đều tăng phien_so trong CÙNG câu ghi → mọi token cũ 401 (middleware/khachAuth.js).
 * Lỗi trả { loi: '<MA>' } — route gói bằng bao() (routes/kh/loi.js).
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { queryOne, beginTransaction } = require('../database');
const { getNow } = require('./helpers');
const { laBam } = require('./pinKhach');
const { giuLuotMatKhau, xoaDemMatKhau } = require('./maKhach');

const MAT_KHAU = {
  TOI_THIEU: 6,         // ≥ 6 ký tự
  TOI_DA_BYTE: 72,      // bcrypt chỉ đọc 72 byte đầu — dài hơn thì phần sau bị bỏ im lặng → chặn
  XAC_MINH_PHUT: 10,    // vừa đăng nhập bằng mã trong 10 phút → đổi mật khẩu / PIN không cần cái cũ
  BAM_VONG: 10,
};
// Băm giả sinh một lần lúc nạp — chỉ để so cho bằng thời gian khi không có băm thật; không mật khẩu nào khớp được (chuỗi ngẫu nhiên).
const BAM_GIA = bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), MAT_KHAU.BAM_VONG);
const DANG_GIO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/;

const chuan = (mk) => (typeof mk === 'string' ? mk.normalize('NFC') : '');
const coMatKhau = (kh) => laBam(kh?.mat_khau_bam);

/** Luật A1 → null | { loi }. `sdt` dạng chuẩn 0xxxxxxxxx. */
function luatMatKhau(mk, sdt) {
  if (typeof mk !== 'string') return { loi: 'MAT_KHAU_YEU' };
  const s = chuan(mk), ky = [...s];
  if (ky.length < MAT_KHAU.TOI_THIEU || Buffer.byteLength(s, 'utf8') > MAT_KHAU.TOI_DA_BYTE || ky.every((c) => c === ky[0])) return { loi: 'MAT_KHAU_YEU' };
  const bo0 = String(sdt).replace(/^0/, '');
  if ([sdt, bo0, '84' + bo0, '+84' + bo0].includes(s)) return { loi: 'MAT_KHAU_TRUNG_SDT' };
  return null;
}

/** So mật khẩu của SĐT với băm (có thể null) — giữ lượt trước, đúng thì xoá đếm. → {} | { loi: 'QUA_NHIEU_LAN' | 'MAT_KHAU_SAI' }. */
async function soMatKhau(sdt, bam, mk, ip) {
  if (!(await giuLuotMatKhau(sdt, ip))) return { loi: 'QUA_NHIEU_LAN' };
  const that = laBam(bam);
  const dung = await bcrypt.compare(chuan(mk), that ? bam : BAM_GIA);
  if (!dung || !that) return { loi: 'MAT_KHAU_SAI' };
  await xoaDemMatKhau(sdt);
  return {};
}

/** POST /dang-nhap/mat-khau → { kh } | { loi }. Không lộ SĐT có tài khoản / có mật khẩu: mọi nhánh sai cùng MAT_KHAU_SAI. */
async function dangNhapMatKhau(sdt, mk, ip) {
  const kh = await queryOne('SELECT * FROM pos_customers WHERE phone = ?', [sdt]);
  const kq = await soMatKhau(sdt, kh?.mat_khau_bam, mk, ip);
  return kq.loi ? kq : { kh };
}

/** Token mang `xm` (giờ VN lúc xác minh mã) trong XAC_MINH_PHUT phút gần nhất. So chuỗi giờ VN (cùng dạng getNow), không đổi múi giờ. */
function vuaXacMinh(tt) {
  if (!tt || typeof tt.xm !== 'string' || !DANG_GIO.test(tt.xm)) return false;
  const moc = new Date(Date.parse(getNow() + 'Z') - MAT_KHAU.XAC_MINH_PHUT * 60000).toISOString().slice(0, 19);
  return tt.xm >= moc;
}

/** Ghi băm mới + tăng phien_so trong MỘT câu. lanDau: câu tự giữ điều kiện "chưa có mật khẩu" (hai máy cùng đặt lần đầu → một máy thua).
 *  → { pv } | { loi: 'CAN_MAT_KHAU_CU' }. Kiểm luật ở route TRƯỚC khi gọi. */
async function datMatKhau(khachId, mk, { lanDau }) {
  const bam = await bcrypt.hash(chuan(mk), MAT_KHAU.BAM_VONG);
  const tx = await beginTransaction();
  try {
    const r = await tx.run(`UPDATE pos_customers SET mat_khau_bam = ?, phien_so = COALESCE(phien_so, 0) + 1, updated_at = ?
      WHERE id = ?${lanDau ? " AND COALESCE(mat_khau_bam, '') NOT LIKE '$2%'" : ''}`, [bam, getNow(), khachId]);
    if (r.changes !== 1) { await tx.rollback(); return { loi: 'CAN_MAT_KHAU_CU' }; }
    const kh = await tx.queryOne('SELECT phien_so FROM pos_customers WHERE id = ?', [khachId]);
    await tx.commit();
    return { pv: Number(kh.phien_so) };
  } catch (err) {
    try { await tx.rollback(); } catch { /* đã đóng */ }
    throw err;
  }
}

/** Quầy "Xoá mật khẩu App" (C1, C2) → { daXoa } | { loi: 'KHACH_KHONG_TON_TAI' }. Có mật khẩu → xoá + tăng phiên + MỘT dòng nhật ký (cùng giao
 *  dịch); chưa có → không ghi gì (không đăng xuất oan). */
async function xoaMatKhau(phone, nguoi, { goMay = false } = {}) {
  const tx = await beginTransaction();
  try {
    const now = getNow();
    const r = await tx.run(`UPDATE pos_customers SET mat_khau_bam = NULL, phien_so = COALESCE(phien_so, 0) + 1, updated_at = ?
      WHERE phone = ? AND COALESCE(mat_khau_bam, '') LIKE '$2%'`, [now, phone]);
    if (r.changes === 1) {
      await tx.run("INSERT INTO pos_nhat_ky_pin (phone, viec, nguoi, luc) VALUES (?, 'xoa_mat_khau_app', ?, ?)", [phone, nguoi, now]);
    } else if (!(await tx.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [phone]))) {
      await tx.rollback();
      return { loi: 'KHACH_KHONG_TON_TAI' };
    }
    // FACEID-1: gỡ luôn mọi máy đang bật Face ID / vân tay (chủ quán 25.12 21:20) — cùng giao dịch: hoặc cả hai, hoặc không gì
    const soMay = goMay ? await require('../passkey/duLieu').goHetMay(tx, (await tx.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [phone])).id, nguoi) : 0;
    await tx.commit();
    return { daXoa: r.changes === 1, soMay };
  } catch (err) {
    try { await tx.rollback(); } catch { /* đã đóng */ }
    throw err;
  }
}

module.exports = { MAT_KHAU, luatMatKhau, coMatKhau, soMatKhau, dangNhapMatKhau, vuaXacMinh, datMatKhau, xoaMatKhau };
