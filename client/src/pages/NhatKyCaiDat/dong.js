/**
 * NHATKY-CAIDAT-1 — chữ một dòng nhật ký Cài đặt: "Ai · lúc · Màn › Mục: cũ → mới". HÀM THUẦN (không React, không mạng) — bài thử gọi thẳng.
 * Tiền (kieu 'tien') viết 25.000; bí mật / ảnh máy chủ đã thay bằng "đã đổi" / "đã xoá"; trống → "(trống)".
 */
const TIEN = new Intl.NumberFormat('vi-VN');
const giaTri = (v, kieu) => {
  if (v === null || v === undefined || v === '') return '(trống)';
  if (kieu === 'tien' && /^-?\d+$/.test(String(v))) return TIEN.format(Number(v));
  return String(v);
};
/** '2026-12-10T16:05:09' → '10/12 16:05' (giờ VN máy chủ ghi — không đổi múi giờ). */
export const gioNgan = (luc) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(luc || ''));
  return m ? `${m[3]}/${m[2]} ${m[4]}:${m[5]}` : String(luc || '');
};
const MUC = { _tao: 'thêm mới', _xoa: 'xoá' };
export function chuDong(d) {
  const muc = MUC[d.khoa] ? `${d.ten_muc} (${MUC[d.khoa]})` : d.ten_muc;
  const doi = d.khoa === '_tao' ? giaTri(d.moi) : d.khoa === '_xoa' ? giaTri(d.cu) : `${giaTri(d.cu, d.kieu)} → ${giaTri(d.moi, d.kieu)}`;
  return `${d.ai || '?'} · ${gioNgan(d.luc)} · ${d.man} › ${muc}: ${doi}${d.khoi_phuc_tu ? ` (khôi phục từ #${d.khoi_phuc_tu})` : ''}`;
}
