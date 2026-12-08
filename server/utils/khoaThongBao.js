/**
 * THONG-BAO-1 — MỘT chỗ đọc khoá gửi thông báo (biến môi trường Render; không bao giờ trong code / kho / log).
 *   APNs (App iPhone): APNS_KHOA_P8 (nội dung tệp .p8), APNS_KEY_ID, APNS_TEAM_ID, APNS_BUNDLE_ID, APNS_MOI_TRUONG (sandbox | production)
 *   Web Push (App web): VAPID_KHOA_CONG_KHAI, VAPID_KHOA_BI_MAT, VAPID_LIEN_HE (mailto:…)
 *   APNS_MAY_CHU — CHỈ cho bài thử (APNs giả trên 127.0.0.1), khuôn PAYOS_BASE_URL.
 * Thiếu khoá loại nào, hoặc có mà SAI DẠNG (.p8 không đọc được, VAPID sai độ dài, liên hệ không mailto:/https://) → trả null (bỏ qua loại đó,
 * màn Cài đặt hiện "chưa cài") + cảnh báo MỘT lần, chỉ in TÊN biến, không in giá trị.
 * Đọc lại mỗi lần gọi (đổi biến môi trường trên Render là khởi động lại máy chủ — không cần giữ).
 */
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// sandbox: bản chạy thẳng từ Xcode · production: TestFlight + App Store
const MAY_CHU_APNS = { __proto__: null, sandbox: 'https://api.sandbox.push.apple.com', production: 'https://api.push.apple.com' };
const JWT_APNS_GIU_MS = 50 * 60 * 1000;   // Apple: token sống ≤ 60 phút, không ký lại dưới 20 phút — giữ 50 phút

const daCanh = new Set();
function canh(loai, vi) {
  if (daCanh.has(loai + vi)) return;
  daCanh.add(loai + vi);
  console.warn(`Thông báo khách: chưa cài khoá ${loai} (${vi}) — không gửi qua ${loai}`);
}
/** Thiếu biến → cảnh báo một lần (chỉ TÊN biến), true. */
function thieu(loai, ten) {
  const ds = ten.filter((t) => !process.env[t]);
  if (ds.length) canh(loai, 'thiếu ' + ds.join(', '));
  return ds.length > 0;
}
/** Có biến mà sai dạng → coi như CHƯA CÀI (màn Cài đặt hiện "chưa cài", không gửi) + cảnh báo một lần tên biến sai. */
function saiDang(loai, ten) {
  if (ten) canh(loai, 'sai dạng ' + ten);
  return !!ten;
}
const b64Dai = (s, n) => /^[A-Za-z0-9_-]+$/.test(s) && Buffer.from(s, 'base64url').length === n;
// .p8 của Apple = khoá EC P-256 (ES256 chỉ ký được bằng đường cong này)
const khoaP8Dung = (pem) => { try { return crypto.createPrivateKey(pem).asymmetricKeyDetails?.namedCurve === 'prime256v1'; } catch { return false; } };

/** { khoa, keyId, teamId, bundleId, mayChu } | null */
function khoaApns() {
  const e = process.env;
  if (thieu('APNs', ['APNS_KHOA_P8', 'APNS_KEY_ID', 'APNS_TEAM_ID', 'APNS_BUNDLE_ID'])) return null;
  const pem = e.APNS_KHOA_P8.replace(/\\n/g, '\n');
  // Môi trường sai = Apple trả BadDeviceToken cho MỌI máy → tự gỡ hết máy (thongBao.js canGo): bắt buộc đúng một trong hai, sai = chưa cài
  if (saiDang('APNs', (!khoaP8Dung(pem) && 'APNS_KHOA_P8') || (!(e.APNS_MOI_TRUONG in MAY_CHU_APNS) && 'APNS_MOI_TRUONG'))) return null;
  return { khoa: pem, keyId: e.APNS_KEY_ID, teamId: e.APNS_TEAM_ID, bundleId: e.APNS_BUNDLE_ID,
    mayChu: e.APNS_MAY_CHU || MAY_CHU_APNS[e.APNS_MOI_TRUONG] };
}

/** { congKhai, biMat, lienHe } | null */
function khoaWeb() {
  const e = process.env;
  if (thieu('Web Push', ['VAPID_KHOA_CONG_KHAI', 'VAPID_KHOA_BI_MAT', 'VAPID_LIEN_HE'])) return null;
  if (saiDang('Web Push', (!b64Dai(e.VAPID_KHOA_CONG_KHAI, 65) && 'VAPID_KHOA_CONG_KHAI') || (!b64Dai(e.VAPID_KHOA_BI_MAT, 32) && 'VAPID_KHOA_BI_MAT')
    || (!/^(mailto:|https:\/\/)\S+$/.test(e.VAPID_LIEN_HE) && 'VAPID_LIEN_HE'))) return null;
  return { congKhai: e.VAPID_KHOA_CONG_KHAI, biMat: e.VAPID_KHOA_BI_MAT, lienHe: e.VAPID_LIEN_HE };
}

let jwtGiu = null;
/** JWT ES256 của APNs (header kid, claim iss + iat), dùng lại tới 50 phút. */
function jwtApns(c) {
  const ma = `${c.keyId}|${c.teamId}|${c.khoa}`;
  if (jwtGiu && jwtGiu.ma === ma && Date.now() - jwtGiu.luc < JWT_APNS_GIU_MS) return jwtGiu.tk;
  const tk = jwt.sign({ iss: c.teamId }, c.khoa, { algorithm: 'ES256', keyid: c.keyId });
  jwtGiu = { ma, luc: Date.now(), tk };
  return tk;
}

module.exports = { khoaApns, khoaWeb, jwtApns };
