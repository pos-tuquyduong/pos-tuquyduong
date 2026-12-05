/**
 * Ngân hàng GIẢ (TU-THU-1) — cổng QR SePay của máy chủ (VietQR tự dựng, KHÔNG gọi ra ngoài) với số tài khoản + khoá webhook GIẢ sinh ngẫu
 * nhiên. "Khách chuyển khoản" = gửi tin báo tiền về có chữ ký HMAC tới /api/sepay/webhook của máy chủ tự thử — đúng đường tiền về thật.
 * Gọi datNganHangGia() TRƯỚC khi máy chủ nạp (biến đọc lúc gọi, nhưng đặt sớm cho chắc).
 */
const crypto = require('crypto');

function datNganHangGia() {
  const bien = process.env;
  const khoa = crypto.randomBytes(16).toString('hex');
  Object.assign(bien, { CONG_QR: 'sepay', SEPAY_BIN: '970436', SEPAY_SO_TK: '0011009999888', SEPAY_KHOA_WEBHOOK: khoa });
  let soGd = 900000;
  /** Tiền về cho phiên thanh toán (đọc nội dung + số tiền từ kho của máy chủ). Trả HTTP status của webhook. */
  async function tienVe(goc, phien) {
    const than = JSON.stringify({ id: ++soGd, gateway: 'Vietcombank', transactionDate: phien.tao_luc.replace('T', ' '), accountNumber: bien.SEPAY_SO_TK,
      subAccount: '', code: phien.noi_dung, content: `${phien.noi_dung} chuyen tien`, transferType: 'in', description: 'TU THU chuyen tien',
      transferAmount: Number(phien.con_lai), accumulated: 0, referenceCode: 'FT' + soGd });
    const ts = String(Math.floor(Date.now() / 1000));
    const ky = 'sha256=' + crypto.createHmac('sha256', khoa).update(`${ts}.${than}`).digest('hex');
    const r = await fetch(goc + '/api/sepay/webhook', { method: 'POST', body: than,
      headers: { 'Content-Type': 'application/json', 'X-SePay-Timestamp': ts, 'X-SePay-Signature': ky } });
    return r.status;
  }
  return { tienVe };
}

module.exports = { datNganHangGia };
