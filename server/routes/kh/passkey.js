/**
 * FACEID-1 — cửa App KH đăng nhập bằng Face ID / vân tay (passkey, chuẩn WebAuthn). Gắn ở index.js (đường viết thẳng ở đó — bài thử hợp đồng quét index.js):
 *   POST /dang-nhap/passkey/bat-dau · /xong (không token) · POST /passkey/dang-ky/bat-dau · /xong · GET /passkey · DELETE /passkey/:id (token).
 * Khách LUÔN từ token (bật, xem, tắt) hoặc từ khoá đã lưu (đăng nhập) — không bao giờ từ thân yêu cầu. Chữ ký do thư viện @simplewebauthn/server kiểm:
 * đúng tên miền, đúng địa chỉ App, máy đã xác nhận khuôn mặt / vân tay / mã máy (requireUserVerification).
 */
const { kyTokenKhach, phienSo } = require('../../middleware/khachAuth');
const { queryOne } = require('../../database');
const { TIEN_TO_XOA_TK } = require('../../utils/helpers');
const { coMatKhau, soMatKhau, vuaXacMinh } = require('../../utils/matKhauKhach');
const { giuLuotMenu, giuLuotBoNho } = require('../../utils/maKhach');
const { khoaTaiKhoan, traKhoaApp } = require('../../khoa_khach/duLieu');
const { PASSKEY, LOAI, taoThach, docThach, maNguoi, tenMay } = require('../../passkey/tinh');
const D = require('../../passkey/duLieu');
const { bao, loiMayChu } = require('./loi');

// Nạp lúc gọi: thư viện hỏng / máy chủ quá cũ thì chỉ cửa này 500, quầy và phần còn lại của App vẫn chạy (luật §5.3).
const thuVien = () => require('@simplewebauthn/server');

const cua = (ten, viec) => async (req, res) => {
  try { await viec(req, res); } catch (err) { loiMayChu(res, err, `kh passkey ${ten}`); }
};
/** Câu trả lời của máy khách: có `id` và khối `response` đúng dạng → nguyên đối tượng; không → null. */
const docTraLoi = (req) => {
  const t = req.body?.tra_loi;
  return t && typeof t === 'object' && typeof t.id === 'string' && t.id.length <= 1400 && t.response && typeof t.response === 'object' ? t : null;
};
/** Kiểm chữ ký: sai / dữ liệu hỏng → null (không phân biệt cho người gọi). `thach` = { luc } của thử thách đúng, null khi thử thách hỏng / hết hạn. */
async function kiem(ham, traLoi, loai, khachId, them) {
  let thach = null;
  const expectedChallenge = (c) => !!(thach = docThach(c, loai, khachId));
  try {
    const kq = await ham({ response: traLoi, expectedChallenge, expectedOrigin: PASSKEY.ORIGIN, expectedRPID: PASSKEY.RP_ID, requireUserVerification: true, ...them });
    return { kq: kq.verified ? kq : null, thach };
  } catch (err) {
    console.error('[kh passkey] không kiểm được chữ ký:', err.name, String(err.message).slice(0, 80).replace(/[^\x20-\x7e]/g, ' '));   // khách quét sai cũng vào đây; thư viện hỏng thì mọi lượt cùng một lỗi. Lời lỗi có chữ người gọi gửi → bỏ ký tự điều khiển
    return { kq: null, thach };
  }
}

const batDauBat = cua('bat dau bat', async (req, res) => {
  const kh = req.khach;
  if (!giuLuotBoNho(`passkey_bat:${kh.id}`, PASSKEY.BAT_KHACH, PASSKEY.CUA_SO_MS)) return bao(res, 'QUA_NHIEU_LAN');
  // Thêm một cách đăng nhập = việc nhạy cảm như đổi mật khẩu: có mật khẩu thì phải gõ đúng, HOẶC vừa xác minh mã (soát bảo mật vòng 1 — phiên bị lộ không tự gắn máy lạ được).
  // Thử thách bật chỉ phát sau bước này và gắn với khách → `/xong` không cần hỏi lại.
  if (coMatKhau(kh) && !vuaXacMinh(req.tokenKhach)) {
    const mk = req.body?.mat_khau;
    if (typeof mk !== 'string' || !mk) return bao(res, 'PASSKEY_CAN_MAT_KHAU');
    const cu = await soMatKhau(kh.phone, kh.mat_khau_bam, mk, req.ip || '');
    if (cu.loi) return bao(res, cu.loi === 'MAT_KHAU_SAI' ? 'PASSKEY_MAT_KHAU_SAI' : cu.loi);
  }
  const dangCo = await D.dsKhoa(kh.id);
  if (dangCo.length >= PASSKEY.MAY_TOI_DA) return bao(res, 'PASSKEY_QUA_SO');
  res.json({ success: true, tuy_chon: await thuVien().generateRegistrationOptions({
    rpName: PASSKEY.RP_TEN, rpID: PASSKEY.RP_ID, userID: new Uint8Array(maNguoi(kh.id)), userName: kh.phone, userDisplayName: kh.name || kh.phone,
    challenge: new Uint8Array(taoThach(LOAI.BAT, kh.id)), timeout: PASSKEY.HAN_MS, attestationType: 'none', supportedAlgorithmIDs: [-7, -257],
    excludeCredentials: dangCo.map((k) => ({ id: k.ma_khoa, transports: JSON.parse(k.truyen || '[]') })),
    authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', userVerification: 'required' },
  }) });
});

const xongBat = cua('xong bat', async (req, res) => {
  const t = docTraLoi(req);
  if (!t) return bao(res, 'YEU_CAU_KHONG_HOP_LE');
  const { kq, thach } = await kiem(thuVien().verifyRegistrationResponse, t, LOAI.BAT, req.khach.id, { supportedAlgorithmIDs: [-7, -257] });
  if (!thach) return bao(res, 'PASSKEY_HET_HAN');
  if (!kq) return bao(res, 'PASSKEY_SAI');
  // Dùng một lần: tắt xong gửi lại đúng câu trả lời cũ trong 5 phút thì không bật lại được
  if (!giuLuotBoNho(`passkey_thach:${req.khach.id}:${thach.luc}`, 1, PASSKEY.HAN_MS)) return bao(res, 'PASSKEY_HET_HAN');
  const c = kq.registrationInfo.credential;
  const may = await D.themMay(req.khach.id, { pv: phienSo(req.khach), maKhoa: c.id, khoaCongKhai: Buffer.from(c.publicKey).toString('base64url'), dem: c.counter,
    truyen: JSON.stringify((c.transports || []).filter((x) => typeof x === 'string').slice(0, 8)), tenMay: tenMay(req.headers['user-agent']) });
  if (!may) {   // mã khoá đã có · đủ máy · tài khoản vừa đổi phiên / xoá giữa chừng
    if (await D.theoMa(c.id)) return bao(res, 'PASSKEY_SAI');
    return bao(res, (await D.dsKhoa(req.khach.id)).length >= PASSKEY.MAY_TOI_DA ? 'PASSKEY_QUA_SO' : 'PASSKEY_HET_HAN');
  }
  res.json({ success: true, passkey: may });
});

const batDauVao = cua('bat dau vao', async (req, res) => {
  if (!giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');
  res.json({ success: true, tuy_chon: await thuVien().generateAuthenticationOptions({
    rpID: PASSKEY.RP_ID, challenge: new Uint8Array(taoThach(LOAI.VAO)), timeout: PASSKEY.HAN_MS, userVerification: 'required' }) });
});

const xongVao = (hoSo) => cua('xong vao', async (req, res) => {
  if (!giuLuotBoNho(`passkey_vao:${req.ip || ''}`, PASSKEY.THU_IP, PASSKEY.CUA_SO_MS)) return bao(res, 'QUA_NHIEU_LAN');
  const t = docTraLoi(req);
  if (!t) return bao(res, 'YEU_CAU_KHONG_HOP_LE');
  const k = await D.theoMa(t.id);
  const kh = k && await queryOne('SELECT * FROM pos_customers WHERE id = ?', [k.khach_id]);
  if (!kh || String(kh.phone).startsWith(TIEN_TO_XOA_TK)) return bao(res, 'PASSKEY_KHONG_CON');
  const { kq, thach } = await kiem(thuVien().verifyAuthenticationResponse, t, LOAI.VAO, 0,
    { credential: { id: k.ma_khoa, publicKey: new Uint8Array(Buffer.from(k.khoa_cong_khai, 'base64url')), counter: Number(k.dem) } });
  if (!thach) return bao(res, 'PASSKEY_HET_HAN');
  if (!kq) return bao(res, 'PASSKEY_SAI');
  const khoa = await khoaTaiKhoan(kh.id);   // KHOA-KH-1: chữ ký đúng rồi mới báo khoá, như mật khẩu / mã
  if (khoa) return traKhoaApp(res, khoa);
  if (!(await D.ghiDung(k.id, { dem: kq.authenticationInfo.newCounter, thachLuc: thach.luc }))) return bao(res, 'PASSKEY_HET_HAN');
  res.json({ success: true, token: kyTokenKhach(kh.id, { pv: phienSo(kh) }), khach: hoSo(kh), passkey_id: Number(k.id) });   // KHÔNG mang xm (đổi PIN / mật khẩu vẫn cần cái cũ)
});

const danhSach = cua('danh sach', async (req, res) => res.json({ success: true, data: await D.dsMay(req.khach.id) }));

const tat = cua('tat', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || !(await D.xoaMay(req.khach.id, id, { viec: 'passkey_tat', nguoi: 'app_kh' }))) return bao(res, 'PASSKEY_KHONG_CO');
  res.json({ success: true });
});

module.exports = { batDauBat, xongBat, batDauVao, xongVao, danhSach, tat };
