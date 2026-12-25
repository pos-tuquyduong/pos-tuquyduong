/**
 * VI-QUA-1 — QUÀ CHÀO MỪNG trong ví (chủ quán 01–02.11 + 03.12): tiền tặng MỘT lần khi khách mới THẬT đăng ký App lần đầu, có hạn, trừ TRƯỚC khi trả
 * đơn, không mua gói / thẻ / nạp, không tích điểm, không đổi ra tiền. Ngăn quà nằm trong ví (pos_wallets.qua + qua_het_han) và chỉ ghi qua ghiVi
 * (routes/wallets.js — chia ngăn, chốt hết hạn ở đó). File này chỉ: đọc cài đặt, phát quà lúc đăng ký, đọc quà cho App.
 * Cài đặt (chỉ chủ quán đổi — settings.js): qua_chao_mung_bat ('1' bật) · qua_chao_mung_so_tien · qua_chao_mung_so_ngay (số nguyên ≥ 1).
 * Mặc định TRỐNG + TẮT (4c). Bật mà thiếu số → coi như tắt (settings.js cũng không cho lưu trạng thái đó).
 */
const crypto = require('crypto');
const { queryOne } = require('../database');
const { getNow, addDaysToDateString } = require('./helpers');
const { khoaKhach } = require('../middleware/khachAuth');
const { coDonChuaHuy } = require('./khachMoi');
const { quaConHan, quaKhiTru } = require('./viKhach');
const { khaDungVi } = require('../routes/wallets');

const KHOA = { bat: 'qua_chao_mung_bat', soTien: 'qua_chao_mung_so_tien', soNgay: 'qua_chao_mung_so_ngay' };
/** Số nguyên dương viết bằng chữ số (không dấu, không thập phân) → số; còn lại → null. MỘT vị từ cho đọc (ở đây) và lưu (settings.js). */
const soDuong = (v) => (/^\d{1,9}$/.test(String(v ?? '').trim()) && Number(v) >= 1 ? Number(v) : null);

async function docCaiDat(q = { queryOne }) {
  const doc = async (k) => (await q.queryOne('SELECT value FROM pos_settings WHERE key = ?', [k]))?.value;
  const soTien = soDuong(await doc(KHOA.soTien)), soNgay = soDuong(await doc(KHOA.soNgay));
  return { bat: (await doc(KHOA.bat)) === '1' && !!soTien && !!soNgay, soTien, soNgay };
}

/** Dấu "SĐT đã nhận" — HMAC bằng khoá khách (không lưu SĐT; chủ quán 03.12 Q4: đổi khoá thì dấu cũ mất — ca hiếm, đã chấp nhận). */
const dauSdt = (sdt) => crypto.createHmac('sha256', khoaKhach()).update('qua_chao_mung:' + sdt).digest('hex');

/**
 * Phát quà — gọi TRONG giao dịch đăng ký App (maKhach.js xacMinhMa) NGAY sau khi taoKhach tạo hồ sơ MỚI (khách mới thật, phần 1). Thêm điều kiện:
 * cài đặt bật · SĐT chưa từng mua (coDonChuaHuy — phần 2, chung luật mã bill) · chiếm dấu đã nhận bằng `ON CONFLICT DO NOTHING` + kiểm changes (hai
 * đăng ký chồng nhau / đăng ký lại sau xoá tài khoản → một lần). Hạn = lúc nhận + số ngày (giờ VN). → số tiền đã phát | 0.
 */
async function phatQua(tx, sdt, luc = getNow()) {
  const cd = await docCaiDat(tx);
  if (!cd.bat || await coDonChuaHuy(sdt, null, tx)) return 0;
  const chiem = await tx.run('INSERT INTO pos_qua_da_nhan (bam, luc) VALUES (?, ?) ON CONFLICT(bam) DO NOTHING', [dauSdt(sdt), luc]);
  if (chiem.changes !== 1) return 0;
  const { ghiVi } = require('../routes/wallets');   // nạp muộn: wallets.js không phụ thuộc file này, tránh vòng nạp lúc khởi động
  await ghiVi(tx, { phone: sdt, loai: 'qua_chao_mung', soTien: cd.soTien, qua: cd.soTien, quaHetHan: addDaysToDateString(luc.slice(0, 10), cd.soNgay) + luc.slice(10),
    cachTra: 'qua', ghiChu: 'Quà chào mừng', nguoi: 'app_kh', luc });
  return cd.soTien;
}

/** Quà DÙNG ĐƯỢC của ví cho App / quầy → { so_tien, het_han } | null (hết hạn / hết tiền → null). */
async function quaCuaKhach(phone, luc = getNow()) {
  const w = await queryOne('SELECT qua, qua_het_han FROM pos_wallets WHERE phone = ?', [phone]);
  return quaConHan(w, luc) ? { so_tien: Number(w.qua), het_han: w.qua_het_han } : null;
}

/** VI-QUA-2 + SUA-TIEN-1 C5 — phần QUÀ một đơn tổng `tong` sẽ trừ nếu khách trả bằng ví của mình lúc `luc` (quà trừ TRƯỚC — quaKhiTru, cùng hàm ghiVi).
 *  MỘT hàm cho báo giá App (donApp.js qua_chao_mung_dung_duoc) và điểm dự kiến (orders.js — điểm hứa = điểm cộng thật, tienTraDon bớt qua_amount).
 *  Đơn không dùng được quà (khongQua — donKhongDungQua) hoặc không SĐT → 0. Chỉ đọc: không chốt hết hạn, không giữ. */
async function quaSeTru(phone, tong, { khongQua = false, luc = getNow() } = {}) {
  if (khongQua || !phone) return 0;
  const qua = await quaCuaKhach(phone, luc);
  return qua ? quaKhiTru(qua.so_tien, Math.min(Math.max(0, await khaDungVi({ queryOne }, phone, { luc })), tong)) : 0;
}

module.exports = { KHOA_QUA: KHOA, soDuong, docCaiDat, phatQua, quaCuaKhach, quaSeTru };
