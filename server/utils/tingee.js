/**
 * TINGEE-1 — cổng QR Tingee. Cùng dạng sepay.js: POS tự dựng VietQR (vietQr.js), Tingee theo dõi tài khoản và gửi Webhook biến động số dư.
 * Tài khoản MB hộ kinh doanh: Tingee CHỈ báo tiền chuyển vào SỐ TÀI KHOẢN ẢO (VA, dạng VQR…) → QR trỏ vào VA, khớp tài khoản theo vaAccountNumber
 * (accountNumber = số gốc, bỏ qua — chủ quán 06.11). Biến môi trường (đọc lúc gọi, không ghi vào log / câu trả): TINGEE_CLIENT_ID,
 * TINGEE_SECRET_TOKEN (khoá ký Webhook), TINGEE_SO_TK (số VA), TINGEE_BIN (BIN ngân hàng của số đó), TINGEE_MOI_TRUONG ('production' | 'uat',
 * không đặt = production; QR tự dựng không gọi API nên hai giá trị chạy như nhau).
 * Chữ ký (viec/TINGEE-1/tai_lieu_tingee.md mục 2): x-signature = hex HMAC-SHA512(khoá, "<x-request-timestamp>:<thân>"); thân là thân THÔ, hoặc
 * JSON.stringify của nó (mã mẫu Tingee ký trên bản gọn) — khớp MỘT trong hai. KHÔNG từ chối vì mốc giờ cũ (mục 4: Tingee gửi lại sau nhiều giờ);
 * báo lặp dừng ở khoá chống trùng (docBao).
 *
 * CONG-HO-1 — mỗi hộ kinh doanh một bộ biến (chủ quán 26.12): hộ 1 = tên cũ ở trên (không cài lại gì); hộ n ≥ 2 = cùng tên chèn `HO<n>_`
 * (TINGEE_HO2_CLIENT_ID, TINGEE_HO2_SECRET_TOKEN, TINGEE_HO2_SO_TK, TINGEE_HO2_BIN, TINGEE_HO2_MOI_TRUONG). Thêm hộ = thêm biến, không sửa code.
 * QR trỏ tài khoản hộ của phiên; tin Webhook thuộc hộ h khi chữ ký đúng khoá hộ h VÀ số nhận là số của hộ h (khopSo). Hai hộ một tài khoản Tingee
 * (chung khoá, khác số) → hộ chọn theo số. Hai hộ dán CÙNG số → hộ id lớn hơn coi là chưa cài (loiCauHinh 'trung_so'), không lẫn tiền.
 */
const crypto = require('crypto');
const { dungVietQr } = require('./vietQr');
const { docNoiDung, NOI_DUNG_SO_HD } = require('./sepay');

const MOI_TRUONG = ['', 'production', 'uat'];
const DANG_TS = /^\d{17}$/;   // yyyyMMddHHmmssSSS (giờ VN) — đúng dạng tài liệu mục 1–2; KHÔNG so với giờ máy chủ (mục 4)
const MAU_BIEN_HO = /^TINGEE_HO([1-9]\d*)_(?:CLIENT_ID|SECRET_TOKEN|SO_TK|BIN|MOI_TRUONG)$/;

const bien = (ho, duoi) => process.env[ho === 1 ? `TINGEE_${duoi}` : `TINGEE_HO${ho}_${duoi}`] || '';
const cauHinh = (ho = 1) => ({ id: bien(ho, 'CLIENT_ID').trim(), khoa: bien(ho, 'SECRET_TOKEN'), soTk: bien(ho, 'SO_TK').trim(), bin: bien(ho, 'BIN').trim(),
  moiTruong: bien(ho, 'MOI_TRUONG').trim().toLowerCase() });
/** Id các hộ có biến Tingee, tăng dần: hộ 1 luôn có (tên cũ) + mọi n ≥ 2 thấy trong tên biến TINGEE_HO<n>_… (TINGEE_HO1_… bỏ qua — hộ 1 dùng tên cũ). */
const cacHo = () => [...new Set([1, ...Object.keys(process.env).map((k) => Number(MAU_BIEN_HO.exec(k)?.[1])).filter((n) => n >= 2)])].sort((a, b) => a - b);
const soCua = (ho) => cauHinh(ho).soTk.toUpperCase();
// BIN / số TK sai dạng, môi trường lạ = chưa cài (không dựng QR hỏng cho khách quét).
const duBien = (c) => !!c.id && !!c.khoa && /^\d{6}$/.test(c.bin) && /^[0-9A-Za-z]{1,19}$/.test(c.soTk) && MOI_TRUONG.includes(c.moiTruong);
/** Hộ ≥ 2 dán CÙNG số TK với một hộ id nhỏ hơn → id hộ đó; không trùng → null. Hộ 1 không bao giờ bị hộ khác làm hỏng (luật 6). */
const trungVoi = (ho) => (ho === 1 || !soCua(ho) ? null : cacHo().find((h) => h < ho && soCua(h) === soCua(ho)) ?? null);
/** null = đã cài · 'chua_cai' = thiếu / sai biến · 'trung_so' = trùng số với hộ id nhỏ hơn (dòng Cổng QR ở Cài đặt). */
const loiCauHinh = (ho = 1) => (!duBien(cauHinh(ho)) ? 'chua_cai' : trungVoi(ho) !== null ? 'trung_so' : null);
const daCauHinh = (ho = 1) => loiCauHinh(ho) === null;

async function taoQr({ soTien, noiDung, ho = 1 }) {
  const c = cauHinh(ho);
  return { qr: dungVietQr({ bin: c.bin, soTk: c.soTk, soTien, noiDung }), checkout_url: null };
}

/** Đúng chữ ký → { cach: 'tho' | 'gon' (cách khớp — ghi nhật ký để sau bỏ cách thừa), hoKy: [id hộ có khoá vừa khớp — nhiều hộ khi dùng chung khoá] };
 *  sai → null. than = Buffer thân thô. Khoá rỗng không bao giờ khớp. Hộ 1: khoá có là thử (không đòi đủ biến — như trước CONG-HO-1). */
function kiemBao(headers, than) {
  const ts = String(headers['x-request-timestamp'] || ''), chuKy = headers['x-signature'];
  if (!Buffer.isBuffer(than) || typeof chuKy !== 'string' || !DANG_TS.test(ts)) return null;
  const b = Buffer.from(chuKy.toLowerCase());
  const theoKhoa = new Map();   // khoá → các hộ dùng khoá đó (khoá trùng chỉ thử một lần)
  for (const h of cacHo()) { const k = cauHinh(h).khoa; if (k) theoKhoa.set(k, [...(theoKhoa.get(k) || []), h]); }
  let gon;   // undefined = chưa tính; null = thân không phải JSON
  for (const [khoa, hoKy] of theoKhoa) {
    const khop = (chuoi) => { const a = Buffer.from(crypto.createHmac('sha512', khoa).update(`${ts}:`).update(chuoi).digest('hex')); return a.length === b.length && crypto.timingSafeEqual(a, b); };
    if (khop(than)) return { cach: 'tho', hoKy };
    if (gon === undefined) { try { gon = JSON.stringify(JSON.parse(than.toString('utf8'))); } catch { gon = null; } }
    if (gon !== null && khop(gon)) return { cach: 'gon', hoKy };
  }
  return null;
}

/** Thân Webhook biến động số dư → dữ liệu chung của tiền về. transactionDate yyyyMMddHHmmss giờ VN → 'YYYY-MM-DD HH:mm:ss'.
 *  hoKy (kiemBao) → `ho` = hộ của tin (hộ ký mà số nhận khớp) | null. Khoá chống trùng theo hộ của tin, không nhận ra hộ thì theo hộ ký nhỏ nhất:
 *  hộ 1 giữ 'tingee:<transactionCode>' (dữ liệu cũ, tin gửi lại của giao dịch cũ trúng khoá), hộ n ≥ 2 'tingee:ho<n>:<transactionCode>' (hai ngân hàng
 *  có thể ra trùng mã — khoá chung thì khoản thật thứ hai bị coi là báo lặp, mất im lặng). */
function docBao(b, hoKy = [1]) {
  const { noiDung, ma } = docNoiDung(b.content);
  const chuan = (x) => String(x ?? '').replace(/\s+/g, '').toUpperCase();
  const va = chuan(b.vaAccountNumber), goc = chuan(b.accountNumber);
  // Hộ 1 y như trước (chủ quán 06.11): CHỈ so VA, không đòi đủ biến. Hộ ≥ 2: phải cài đủ (không trùng số); VA rỗng thì so số gốc (hộ dùng số gốc).
  const khopSo = (h) => (h === 1 ? !!va && va === soCua(1) : daCauHinh(h) && (va ? va === soCua(h) : !!goc && goc === soCua(h)));
  const ho = hoKy.find(khopSo) ?? null;
  const hoKhoa = ho ?? Math.min(...hoKy);
  const d = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(String(b.transactionDate ?? ''));
  return { khoa: `tingee:${hoKhoa === 1 ? '' : `ho${hoKhoa}:`}${b.transactionCode}`, vao: b.type == null || String(b.type).toLowerCase() === 'credit', noiDung, ma,
    maGd: String(b.transactionCode ?? '').trim() || null, soTien: Number(b.amount) || 0, luc: d ? `${d[1]}-${d[2]}-${d[3]} ${d[4]}:${d[5]}:${d[6]}` : null,
    ho, tkKhac: ho ? null : va || '(trống)' };   // chưa cài số VA + VA rỗng → KHÔNG chốt
}

module.exports = { daCauHinh, loiCauHinh, trungVoi, taoQr, kiemBao, docBao, NOI_DUNG_SO_HD };
