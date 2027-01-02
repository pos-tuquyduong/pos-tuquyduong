/**
 * BAOCAO-KM-1 — khung giờ của báo cáo do chủ quán tự đặt (02.01.2027, D6). Một khoá pos_settings, không bảng mới. Đọc hỏng / trống → khung ban đầu (tinh.KHUNG_GIO).
 * Cửa ghi DUY NHẤT: PUT /reports/khung-gio (chủ quán); PUT /settings chung từ chối khoá này.
 */
const { KHUNG_GIO } = require('./tinh');

const KHOA = 'bao_cao_khung_gio';
const TOI_DA = 6, TEN_DAI = 20;
const KHONG_THAY = /[\p{Cc}\p{Cf}\p{Co}\p{Cs}\u115F\u1160\u3164\uFFA0\u2800]/gu;   // ký tự vô hình / đảo chiều chữ: tên chỉ toàn thứ này là tên trống

/** [{ ten, tu, den }] → { khung: đã xếp theo giờ } | { loi: câu cho người dùng }. Giờ nguyên 0–24, [tu, den), không trùng nhau. */
function kiemKhung(ds) {
  if (!Array.isArray(ds) || ds.length < 1 || ds.length > TOI_DA) return { loi: `Cần từ 1 đến ${TOI_DA} buổi` };
  const ra = [];
  for (const x of ds) {
    const ten = typeof x?.ten === 'string' ? x.ten.normalize('NFC').replace(/\s+/g, ' ').replace(KHONG_THAY, '').replace(/ +/g, ' ').trim() : '';
    if (!ten) return { loi: 'Buổi nào cũng phải có tên' };
    if ([...ten].length > TEN_DAI) return { loi: `Tên buổi dài quá ${TEN_DAI} chữ` };
    if (!Number.isInteger(x.tu) || !Number.isInteger(x.den) || x.tu < 0 || x.den > 24 || x.tu >= x.den) return { loi: `${ten}: giờ "đến" phải sau giờ "từ"` };
    if (ra.some((y) => y.ten.toLowerCase() === ten.toLowerCase())) return { loi: `Có hai buổi cùng tên ${ten}` };
    ra.push({ ten, tu: x.tu, den: x.den });
  }
  ra.sort((a, b) => a.tu - b.tu);
  const i = ra.findIndex((x, n) => n && x.tu < ra[n - 1].den);
  return i > 0 ? { loi: `${ra[i - 1].ten} và ${ra[i].ten} đang trùng giờ nhau` } : { khung: ra };
}

/** Khung đang dùng. `q` = { query }. */
async function docKhung(q) {
  const [r] = await q.query('SELECT value FROM pos_settings WHERE key = ?', [KHOA]);
  let ds = null;
  try { ds = JSON.parse(r?.value || 'null'); } catch { /* hỏng: về khung ban đầu */ }
  return (ds && kiemKhung(ds).khung) || KHUNG_GIO;
}

module.exports = { KHOA, TOI_DA, kiemKhung, docKhung };
