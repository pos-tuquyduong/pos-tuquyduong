/**
 * WALLET-1 — thẻ hội viên trong Ví Apple: tệp `.pkpass` TĨNH (không webServiceURL) chỉ có TÊN khách + mã QR thành viên (= `khach.qr` của GET /api/kh/toi).
 * Không điểm / hạng / số dư / SĐT. Ký + nén zip bằng `passkit-generator` (một thư viện cho cả hai việc — phiếu WALLET-1 A2).
 *
 * ĐÂY LÀ MODULE DUY NHẤT đọc chứng chỉ: 5 biến môi trường của Render (không bao giờ trong code / kho / log):
 *   PASS_CHUNG_CHI_P12 (.p12 mã base64) · PASS_MAT_KHAU · PASS_TYPE_ID · PASS_TEAM_ID · PASS_WWDR_PEM (chứng chỉ trung gian Apple WWDR, dạng PEM;
 *   dán trên một dòng với "\n" cũng được). Thiếu một biến, hoặc .p12 không mở được → `docChungChi()` trả null (không in lý do — lời báo lỗi của thư viện
 *   có thể nhắc nội dung chứng chỉ). `node-forge` là thư viện con của passkit-generator (cùng bản trong package-lock) — chỉ dùng để mở .p12.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { PKPass } = require('passkit-generator');
const forge = require('node-forge');
const { queryOne } = require('../database');
const { giuLuotBoNho } = require('./maKhach');

const KHOA_BAT = 'the_vi_bat';   // pos_settings: '1' = bật. Mặc định TẮT tới khi chủ quán cài chứng chỉ + bật (A4)
const GIOI_HAN = { LUOT_KHACH_GIO: 10, CUA_SO_MS: 3600 * 1000 };   // tải thẻ: ≤ 10 lần / khách / giờ (A4)
const TEN_QUAN = 'Tứ Quý Đường';
// Bộ màu quán (client/src/index.css --primary #B91C1C đỏ · --cream #FEF7ED kem) + vàng cho nhãn.
const MAU = { nen: 'rgb(185, 28, 28)', chu: 'rgb(254, 247, 237)', nhan: 'rgb(252, 211, 77)' };
const THU_MUC_ANH = path.join(__dirname, '..', 'assets', 'the_vi');   // icon / logo thu nhỏ từ client/public/icons/icon-512x512.png (NGUON.txt)
const TEN_ANH = ['icon.png', 'icon@2x.png', 'logo.png', 'logo@2x.png'];

/** { typeId, teamId, wwdr, signerCert, signerKey } (PEM) hoặc null nếu chưa cài / không mở được. */
function moChungChi() {
  const e = process.env;
  const p12 = (e.PASS_CHUNG_CHI_P12 || '').trim(), matKhau = e.PASS_MAT_KHAU || '', typeId = (e.PASS_TYPE_ID || '').trim();
  const teamId = (e.PASS_TEAM_ID || '').trim(), wwdr = (e.PASS_WWDR_PEM || '').replace(/\\n/g, '\n').trim();
  if (!p12 || !matKhau || !typeId || !teamId || !wwdr) return null;
  try {
    const goi = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(forge.util.decode64(p12)), matKhau);
    const lay = (loai) => goi.getBags({ bagType: loai })[loai] || [];
    const khoa = [...lay(forge.pki.oids.pkcs8ShroudedKeyBag), ...lay(forge.pki.oids.keyBag)].map((b) => b.key).find(Boolean);
    // .p12 xuất từ Keychain có thể kèm cả chứng chỉ trung gian — lấy đúng chứng chỉ cùng khoá riêng
    const cert = khoa && lay(forge.pki.oids.certBag).map((b) => b.cert).find((c) => c && c.publicKey.n && c.publicKey.n.equals(khoa.n));
    if (!khoa || !cert) return null;
    forge.pki.certificateFromPem(wwdr);   // WWDR rác (có chữ mà không mở được) = chưa cài: MỘT vị từ cho "đã cài" và "dùng được" (cổng 503, Cài đặt, dựng thẻ)
    return { typeId, teamId, wwdr, signerCert: forge.pki.certificateToPem(cert), signerKey: forge.pki.privateKeyToPem(khoa) };
  } catch {
    return null;
  }
}

// WALLET-2: GET /toi (cửa App gọi nhiều nhất) cần biết chứng chỉ dùng được, mà mở .p12 bằng forge chạy ĐỒNG BỘ ~10–25 ms (chặn cả quầy). Nhớ MỘT kết quả
// theo băm của ĐÚNG 5 biến: đổi biến → mở lại. Giữ băm 5 biến (không giữ mật khẩu) + chứng chỉ đã mở, trong bộ nhớ tiến trình — không ghi log, không trả ra.
const BIEN_CHUNG_CHI = ['PASS_CHUNG_CHI_P12', 'PASS_MAT_KHAU', 'PASS_TYPE_ID', 'PASS_TEAM_ID', 'PASS_WWDR_PEM'];
let daNho = { bam: null, cc: null };
function docChungChi() {
  const bam = crypto.createHash('sha256').update(BIEN_CHUNG_CHI.map((t) => process.env[t] || '').join('\0')).digest('hex');
  if (daNho.bam !== bam) daNho = { bam, cc: moChungChi() };
  return daNho.cc;
}

const daCai = () => docChungChi() !== null;
const theViBat = async () => (await queryOne('SELECT value FROM pos_settings WHERE key = ?', [KHOA_BAT]))?.value === '1';
// WALLET-2: MỘT vị từ "thẻ Ví dùng được" cho cửa /the-vi (404 / 503) và /toi (khach.the_vi). Công tắc xét TRƯỚC (tắt → không đọc chứng chỉ);
// bật → đọc chứng chỉ MỘT lần, trả kèm để /the-vi ký thẻ không đọc lại. → { cc } | { loi: 'KHONG_TIM_THAY' | 'THE_VI_CHUA_CAI' }
async function theViDungDuoc() {
  if (!(await theViBat())) return { loi: 'KHONG_TIM_THAY' };
  const cc = docChungChi();
  return cc ? { cc } : { loi: 'THE_VI_CHUA_CAI' };
}
const giuLuotTheVi = (khachId) => giuLuotBoNho(`the_vi:${khachId}`, GIOI_HAN.LUOT_KHACH_GIO, GIOI_HAN.CUA_SO_MS);

/** Tệp .pkpass (Buffer) của một khách: `qr` PHẢI là mã đã đọc / sinh bằng đúng hàm của /toi (routes/kh/index.js layQrKhach). */
function dungThe({ id, ten, qr }, cc) {
  const anh = Object.fromEntries(TEN_ANH.map((t) => [t, fs.readFileSync(path.join(THU_MUC_ANH, t))]));
  const pass = new PKPass(anh, { wwdr: cc.wwdr, signerCert: cc.signerCert, signerKey: cc.signerKey }, {
    formatVersion: 1, passTypeIdentifier: cc.typeId, teamIdentifier: cc.teamId, serialNumber: String(id),
    organizationName: TEN_QUAN, description: `Thẻ hội viên ${TEN_QUAN}`, logoText: TEN_QUAN,
    backgroundColor: MAU.nen, foregroundColor: MAU.chu, labelColor: MAU.nhan,
  });
  pass.type = 'storeCard';
  pass.primaryFields.push({ key: 'ten', label: 'HỘI VIÊN', value: ten });
  pass.setBarcodes({ format: 'PKBarcodeFormatQR', message: qr, messageEncoding: 'iso-8859-1' });
  return pass.getAsBuffer();
}

module.exports = { KHOA_BAT, docChungChi, daCai, theViBat, theViDungDuoc, giuLuotTheVi, dungThe };   // KHOA_BAT: settings.js khoá chỉ chủ quán đổi
