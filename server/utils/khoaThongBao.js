/**
 * THONG-BAO-1 — MỘT chỗ đọc khoá gửi thông báo (biến môi trường Render; không bao giờ trong code / kho / log).
 *   APNs (App iPhone): APNS_KHOA_P8 (nội dung tệp .p8), APNS_KEY_ID, APNS_TEAM_ID, APNS_BUNDLE_ID, APNS_MOI_TRUONG (sandbox | production)
 *   Web Push (App web): VAPID_KHOA_CONG_KHAI, VAPID_KHOA_BI_MAT, VAPID_LIEN_HE (mailto:…)
 *   APNS_MAY_CHU — CHỈ cho bài thử (APNs giả trên 127.0.0.1), khuôn PAYOS_BASE_URL.
 * Thiếu khoá loại nào → trả null (bỏ qua loại đó) + cảnh báo MỘT lần, chỉ in TÊN biến thiếu, không in giá trị.
 * Đọc lại mỗi lần gọi (đổi biến môi trường trên Render là khởi động lại máy chủ — không cần giữ).
 */
const jwt = require('jsonwebtoken');

const MAY_CHU_APNS = { sandbox: 'https://api.sandbox.push.apple.com', production: 'https://api.push.apple.com' };
const JWT_APNS_GIU_MS = 50 * 60 * 1000;   // Apple: token sống ≤ 60 phút, không ký lại dưới 20 phút — giữ 50 phút

const daCanh = new Set();
function thieu(loai, ten) {
  const ds = ten.filter((t) => !process.env[t]);
  if (ds.length && !daCanh.has(loai + ds.join())) {
    daCanh.add(loai + ds.join());
    console.warn(`Thông báo khách: chưa cài khoá ${loai} (thiếu ${ds.join(', ')}) — không gửi qua ${loai}`);
  }
  return ds.length > 0;
}

/** { khoa, keyId, teamId, bundleId, mayChu } | null */
function khoaApns() {
  const e = process.env;
  if (thieu('APNs', ['APNS_KHOA_P8', 'APNS_KEY_ID', 'APNS_TEAM_ID', 'APNS_BUNDLE_ID'])) return null;
  return { khoa: e.APNS_KHOA_P8.replace(/\\n/g, '\n'), keyId: e.APNS_KEY_ID, teamId: e.APNS_TEAM_ID, bundleId: e.APNS_BUNDLE_ID,
    mayChu: e.APNS_MAY_CHU || MAY_CHU_APNS[e.APNS_MOI_TRUONG === 'production' ? 'production' : 'sandbox'] };
}

/** { congKhai, biMat, lienHe } | null */
function khoaWeb() {
  const e = process.env;
  if (thieu('Web Push', ['VAPID_KHOA_CONG_KHAI', 'VAPID_KHOA_BI_MAT', 'VAPID_LIEN_HE'])) return null;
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
