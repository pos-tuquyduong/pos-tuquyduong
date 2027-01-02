/**
 * KHACH-TQ-1 — lời gọi đúng tên từng khách trong tin (chủ quán chốt 26.12: không gửi hàng loạt giống nhau). MỘT luật cho tin đẩy (gui.js), hộp tin
 * của khách, hộp tin chung (duLieu.js) và ngăn soạn (GET /thong-bao/tin-ten).
 * Tin mang tên = `noi_dung` mở đầu bằng dấu chỗ H.LOI_GOI.dau; lúc gửi / lúc đọc, dấu chỗ được thay bằng lời gọi của ĐÚNG người đó. Tin không có dấu
 * chỗ → trả nguyên chữ. Lời gọi không bao giờ dài quá H.LOI_GOI.toi_da ký tự → tin luôn nằm trong giới hạn chữ chung.
 */
const { demKyTu } = require('../routes/quang-cao');
const H = require('./hangSo');

const XUNG_HO = { anh: 'Anh', chi: 'Chị', co: 'Cô', chu: 'Chú', bac: 'Bác', em: 'Em', ban: 'Bạn' };   // mã: utils/maKhach.js XUNG_HO
const TEN_MAC_DINH = new Set(['khách', 'khách hàng', 'khách lẻ']);   // tên máy tự đặt khi chưa biết tên (customers-v2.js chacCoKhach) — không phải tên người

const coTen = (chu) => typeof chu === 'string' && chu.startsWith(H.LOI_GOI.dau);
/** Phần người viết soạn (sau dấu chỗ). */
const loiViet = (chu) => chu.slice(H.LOI_GOI.dau.length).trim();

/** Tên + mã xưng hô → { xung, rieng }. Tên quầy hay ghi sẵn "Chị Hà" → không gọi "Chị Chị Hà". TEM-LY-2: tem ly dùng chung (utils/temDon.js). */
function tachXung(ten, ma) {
  const dau = ten.split(' ')[0].toLowerCase();
  const daCo = ten.includes(' ') && Object.values(XUNG_HO).some((x) => x.toLowerCase() === dau);
  return { xung: daCo ? ten.split(' ')[0] : XUNG_HO[ma] || '', rieng: daCo ? ten.slice(ten.indexOf(' ') + 1) : ten };
}

/** { name, xung_ho } → "Chị Nguyễn Thị Hà ơi," · không xưng hô → "Hà ơi," · không tên → "Bạn ơi,". Dài quá → chỉ giữ chữ cuối của tên; vẫn dài → "Bạn ơi,". */
function goiKhach(kh) {
  const ten = String(kh?.name || '').normalize('NFC').replace(/[\u0000-\u001f\u007f\s]+/g, ' ').trim();
  if (!/\p{L}/u.test(ten) || TEN_MAC_DINH.has(ten.toLowerCase())) return H.LOI_GOI.khong_ten;
  const { xung, rieng } = tachXung(ten, kh.xung_ho);
  for (const t of [rieng, rieng.split(' ').pop()]) {
    const goi = `${xung ? xung + ' ' : ''}${t} ơi,`;
    if (demKyTu(goi) <= H.LOI_GOI.toi_da) return goi;
  }
  return H.LOI_GOI.khong_ten;
}

/** Chữ một khách đọc được. kh = null (hộp tin chung, chưa đăng nhập) → "Bạn ơi, …". */
const dienTen = (chu, kh) => (coTen(chu) ? `${goiKhach(kh)} ${loiViet(chu)}` : chu);

module.exports = { XUNG_HO, TEN_MAC_DINH, coTen, loiViet, tachXung, goiKhach, dienTen };
