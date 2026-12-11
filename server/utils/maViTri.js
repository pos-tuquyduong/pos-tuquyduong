/**
 * GIAO-MA-DAU-1 (chủ quán 07.12): mã vị trí Plus Code trong chữ địa chỉ giao → MÁY CHỦ tự đưa lên ĐẦU. Thư thử Ahamove 07.12: mã ở cuối bị bỏ qua
 * với địa chỉ "ngách … ngõ …", mã ở đầu thì Ahamove theo mã. Không dặn nhân viên / App nhớ — một hàm, gọi ở phanGiaiDiaChi (giaoHang.js).
 */
const BO_CHU_MA = '23456789CFGHJMPQRVWX';   // bộ chữ Plus Code (không có 0, 1, nguyên âm…)
const KY_TU = `[${BO_CHU_MA}]`;
const CHU_TOI_DA = 300;   // chữ dài hơn → KHÔNG chạy biểu thức (chậm theo bình phương độ dài — soát vòng 2). Ô địa chỉ giao chỉ nhận 200 (phanGiaiDiaChi)
// mã đầy đủ (8 ký tự) hoặc rút gọn (4–6) + "+" + 2–3 ký tự; không dính chữ / dấu thanh rời / số / "+" hai bên; không phân biệt hoa thường
const [TRUOC, SAU] = ['(?<![\\p{L}\\p{M}\\p{N}+])', '(?![\\p{L}\\p{M}\\p{N}+])'];   // biên hai bên — MỘT chỗ cho MA và MA_NUA_VOI
const MA = `${TRUOC}(?:${KY_TU}{8}|${KY_TU}{4,6})\\+${KY_TU}{2,3}${SAU}`;
const MAU_MA = new RegExp(MA, 'giu');
const QUANH_MA = new RegExp(`[\\s,]*(?:${MA}[\\s,]*)+`, 'giu');   // mã (cả mã lặp sát nhau) + khoảng trắng / phẩy sát hai bên — chỉ dọn đúng chỗ mã đứng

/** Đúng MỘT mã (có thể lặp lại) → "<MÃ IN HOA>, <phần còn lại>"; mã đã ở đầu → chỉ in hoa. Không mã, ≥ 2 mã khác nhau, không phải chuỗi, dài quá
 *  CHU_TOI_DA → trả nguyên văn. */
function maViTriLenDau(chu) {
  if (typeof chu !== 'string' || chu.length > CHU_TOI_DA) return chu;
  const tim = [...chu.matchAll(MAU_MA)];
  const cacMa = new Set(tim.map((m) => m[0].toUpperCase()));
  if (cacMa.size !== 1) return chu;
  const [ma] = cacMa;
  if (tim.length === 1 && tim[0].index === 0) return ma + chu.slice(tim[0][0].length);
  const conLai = chu.replace(QUANH_MA, (m) => (m.includes(',') ? ', ' : ' ')).replace(/^[\s,]+|[\s,]+$/g, '');   // có phẩy quanh mã → giữ MỘT phẩy
  return conLai ? `${ma}, ${conLai}` : ma;
}

/** SO-DIA-CHI-1: bỏ MỌI mã (kể cả mã rút gọn, mã lặp, hai mã khác nhau) khỏi chữ — màn quầy không bao giờ hiện mã làm chữ. Bản phía màn hình:
 *  client/src/utils/diaChi.js (bài thử so hai bản trên cùng bộ chuỗi). Không phải chuỗi → ''; dài quá CHU_TOI_DA → trả nguyên. */
function boMaViTri(chu) {
  if (typeof chu !== 'string') return '';
  if (chu.length > CHU_TOI_DA) return chu;
  return chu.replace(QUANH_MA, (m) => (m.includes(',') ? ', ' : ' ')).replace(/^[\s,]+|[\s,]+$/g, '');
}

/** SO-DIA-CHI-1 (soát lần 3): MỘT luật làm sạch chữ cho MỌI đường ghi sổ địa chỉ (App, quầy, đường cũ một ô, tạo khách, bước 079): NFC, ký tự điều khiển
 *  (C0, DEL, C1 — NUL làm length() của SQLite dừng sớm) → khoảng trắng, gộp khoảng trắng, trim. Không phải chuỗi → ''. */
const lamSachChu = (v) => (typeof v === 'string' ? v.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/\s+/g, ' ').trim() : '');

const MA_DAY_DU = new RegExp(`^${KY_TU}{8}\\+${KY_TU}{2,3}$`, 'u');
/** SDC-MA-1: DẤU VẾT mã dán thiếu / sai — chữ quầy còn dấu này SAU khi tách mã đầy đủ → báo nhân viên MA_VI_TRI_SAI (không lưu im lặng):
 *  4–7 ký tự + "+" + 1–3 (rút gọn, hụt, rút gọn cụt) hoặc 7–8 ký tự + "+" + 0–3 (cụt, mã đầy đủ còn sót = ≥ 2 mã khác nhau). Chữ thường có "+"
 *  ("Km 9+500", "Toà CFGH+", "Căn 2229+ 2230", "Nhà 12345+67") không trúng (soát lần 1, 2). Cùng biên với MA. */
const MA_NUA_VOI = new RegExp(`${TRUOC}(?:${KY_TU}{4,7}\\+${KY_TU}{1,3}|${KY_TU}{7,8}\\+${KY_TU}{0,3})${SAU}`, 'iu');
/** SO-DIA-CHI-1: chuỗi địa chỉ cũ (một ô) → { ma, chu } cho sổ địa chỉ. Đúng MỘT mã ĐẦY ĐỦ (có thể lặp) → ma IN HOA + chữ còn lại (rỗng → null);
 *  không mã, mã rút gọn, ≥ 2 mã khác nhau, dài quá → ma null, chu = nguyên chuỗi đã trim (rỗng → null). Dùng ở bước 079, đường ghi chuỗi cũ, quầy thêm /
 *  sửa sổ (SDC-MA-1 — soDiaChi.kiemDiaChi). */
function tachMaViTri(chuoi) {
  const s = typeof chuoi === 'string' ? chuoi.trim() : '';
  const cacMa = s.length > CHU_TOI_DA ? new Set() : new Set([...s.matchAll(MAU_MA)].map((m) => m[0].toUpperCase()));
  const [ma] = cacMa;
  if (cacMa.size !== 1 || !MA_DAY_DU.test(ma)) return { ma: null, chu: s || null };
  return { ma, chu: boMaViTri(s) || null };
}

module.exports = { maViTriLenDau, boMaViTri, tachMaViTri, lamSachChu, MA_DAY_DU, MA_NUA_VOI };
