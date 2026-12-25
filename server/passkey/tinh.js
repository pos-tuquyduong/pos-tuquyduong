/**
 * FACEID-1 — phần thuần của đăng nhập App bằng Face ID / vân tay (passkey): hằng số, thử thách tự ký, tên máy. Không đụng CSDL.
 * Thử thách KHÔNG lưu lúc phát (cửa phát không cần token — lưu thì ai cũng làm phình kho được): tự mang loại + khách + lúc phát + số ngẫu nhiên và
 * chữ ký HMAC (KH_JWT_SECRET). Sửa một byte / hết hạn / sai loại / sai khách → không nhận. Dùng một lần: xem duLieu.js.
 */
const crypto = require('crypto');
const { khoaKhach } = require('../middleware/khachAuth');

const PASSKEY = {
  RP_ID: 'tuquyduong.com',                     // tên miền App — khoá gắn với tên này, đổi là mọi khoá cũ hỏng
  RP_TEN: 'Tứ Quý Đường',
  ORIGIN: ['https://tuquyduong.com'],          // web, App Android (Chrome) và App iPhone (Apple tự ghi https://<RP_ID>) đều là địa chỉ này
  HAN_MS: 5 * 60 * 1000,                       // thử thách sống 5 phút
  MAY_TOI_DA: 10,                              // số máy / khách
  CUA_SO_MS: 15 * 60 * 1000,                   // cửa sổ đếm của hai trần dưới
  THU_IP: 300,                                 // gửi kết quả đăng nhập ≤ 300 lần / IP — đếm cả lần đúng, nhiều khách chung wifi quán / IP nhà mạng; chữ ký không dò được nên chỉ để chống quá tải
  BAT_KHACH: 20,                               // xin bật ≤ 20 lần / khách
};
const LOAI = { BAT: 1, VAO: 2 };
const DAI_THAN = 1 + 8 + 8 + 16;

const ky = (than) => crypto.createHmac('sha256', khoaKhach()).update('passkey-thach').update(than).digest();

/** Thử thách mới (Buffer) cho `loai`; khachId = 0 khi chưa biết khách (đăng nhập). */
function taoThach(loai, khachId = 0, luc = Date.now()) {
  const than = Buffer.alloc(DAI_THAN);
  than.writeUInt8(loai, 0);
  than.writeBigUInt64BE(BigInt(khachId), 1);
  than.writeBigUInt64BE(BigInt(luc), 9);
  crypto.randomBytes(16).copy(than, 17);
  return Buffer.concat([than, ky(than)]);
}

/** Thử thách (base64url) đúng chữ ký, loại, khách và còn hạn → { luc } (ms lúc phát); không → null. */
function docThach(chuoi, loai, khachId = 0, bayGio = Date.now()) {
  const b = Buffer.from(String(chuoi ?? ''), 'base64url');
  if (b.length !== DAI_THAN + 32) return null;
  const than = b.subarray(0, DAI_THAN);
  if (!crypto.timingSafeEqual(b.subarray(DAI_THAN), ky(than))) return null;
  const luc = Number(than.readBigUInt64BE(9));
  if (than.readUInt8(0) !== loai || Number(than.readBigUInt64BE(1)) !== Number(khachId)) return null;
  return bayGio - luc <= PASSKEY.HAN_MS ? { luc } : null;
}

/** Mã người dùng gửi cho máy khách: không lộ SĐT / mã khách; cùng khách luôn cùng mã → bật lại trên một máy là thay khoá cũ, không đẻ thêm. */
const maNguoi = (khachId) => crypto.createHmac('sha256', khoaKhach()).update(`passkey-nguoi:${khachId}`).digest().subarray(0, 16);

/** Tên máy cho quầy đọc, suy từ User-Agent (chỉ để hiện). */
function tenMay(ua) {
  const s = String(ua || '');
  if (/iPhone/.test(s)) return 'iPhone';
  if (/iPad/.test(s)) return 'iPad';
  if (/Android/.test(s)) return 'Android';
  if (/Macintosh/.test(s)) return 'Máy Mac / iPad';   // Safari trên iPad tự xưng là Macintosh — không phân biệt được
  if (/Windows/.test(s)) return 'Máy tính Windows';
  return 'Máy khác';
}

module.exports = { PASSKEY, LOAI, taoThach, docThach, maNguoi, tenMay };
