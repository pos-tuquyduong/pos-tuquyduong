/**
 * GIAO-MA-DAU-1 (chủ quán 07.12): mã vị trí Plus Code trong chữ địa chỉ giao → MÁY CHỦ tự đưa lên ĐẦU. Thư thử Ahamove 07.12: mã ở cuối bị bỏ qua
 * với địa chỉ "ngách … ngõ …", mã ở đầu thì Ahamove theo mã. Không dặn nhân viên / App nhớ — một hàm, gọi ở phanGiaiDiaChi (giaoHang.js).
 */
const BO_CHU_MA = '23456789CFGHJMPQRVWX';   // bộ chữ Plus Code (không có 0, 1, nguyên âm…)
const KY_TU = `[${BO_CHU_MA}]`;
const DIA_CHI_TOI_DA = 200;   // trần ô địa chỉ giao (phanGiaiDiaChi kiểm 5–200). Chữ dài hơn → KHÔNG chạy biểu thức (chậm theo bình phương độ dài — soát vòng 2)
// mã đầy đủ (8 ký tự) hoặc rút gọn (4–6) + "+" + 2–3 ký tự; không dính chữ / dấu thanh rời / số / "+" hai bên; không phân biệt hoa thường
const MA = `(?<![\\p{L}\\p{M}\\p{N}+])(?:${KY_TU}{8}|${KY_TU}{4,6})\\+${KY_TU}{2,3}(?![\\p{L}\\p{M}\\p{N}+])`;
const MAU_MA = new RegExp(MA, 'giu');
const QUANH_MA = new RegExp(`[\\s,]*(?:${MA}[\\s,]*)+`, 'giu');   // mã (cả mã lặp sát nhau) + khoảng trắng / phẩy sát hai bên — chỉ dọn đúng chỗ mã đứng

/** Đúng MỘT mã (có thể lặp lại) → "<MÃ IN HOA>, <phần còn lại>"; mã đã ở đầu → chỉ in hoa. Không mã, ≥ 2 mã khác nhau, không phải chuỗi, dài quá
 *  DIA_CHI_TOI_DA → trả nguyên văn. */
function maViTriLenDau(chu) {
  if (typeof chu !== 'string' || chu.length > DIA_CHI_TOI_DA) return chu;
  const tim = [...chu.matchAll(MAU_MA)];
  const cacMa = new Set(tim.map((m) => m[0].toUpperCase()));
  if (cacMa.size !== 1) return chu;
  const [ma] = cacMa;
  if (tim.length === 1 && tim[0].index === 0) return ma + chu.slice(tim[0][0].length);
  const conLai = chu.replace(QUANH_MA, (m) => (m.includes(',') ? ', ' : ' ')).replace(/^[\s,]+|[\s,]+$/g, '');   // có phẩy quanh mã → giữ MỘT phẩy
  return conLai ? `${ma}, ${conLai}` : ma;
}

module.exports = { BO_CHU_MA, DIA_CHI_TOI_DA, maViTriLenDau };
