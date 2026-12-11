/**
 * ANH-XEM-1 — tải ảnh về máy, MỘT chỗ cho mọi màn (dời từ Kho/chung.js của ANH-TAI-1; chung.js xuất lại từ đây).
 * KHÔNG nhập utils/api: components/XemAnh.jsx (do BanHang/AnhMon.jsx nhập) dùng tệp này, mà các bài thử dựng riêng AnhMon — api.js đọc
 * import.meta.env lúc nạp là vỡ âm thầm. Byte ảnh trên máy chủ do màn đưa vào (`layTep` = api.taiTep); ảnh data URL tự giải mã tại chỗ.
 */
export const TRE_THU_HOI_MS = 4000;   // thu hồi URL tạm TRỄ: Safari / Firefox cũ chưa kịp đọc blob nếu thu hồi ngay sau click
const DUOI_ANH = { 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png' };
const khongDau = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
/** Tên tệp khi tải ảnh về — tên không dấu, mỗi cụm khoảng trắng / ký tự lạ → MỘT "-", đuôi theo loại ảnh THẬT (không rõ → jpg). */
export const tenTepAnh = (ten, kieu) => `${khongDau(ten).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'anh-mon'}.${DUOI_ANH[kieu] || 'jpg'}`;
/** Lưu đúng khối byte (không vẽ lại / nén lại) về máy bằng thẻ <a download> tạm. */
export function luuAnhVe(blob, kieu, ten) {
  const url = URL.createObjectURL(blob);
  const neo = document.createElement('a');
  neo.href = url; neo.download = tenTepAnh(ten, kieu || blob.type);
  document.body.appendChild(neo); neo.click(); neo.remove();
  setTimeout(() => URL.revokeObjectURL(url), TRE_THU_HOI_MS);
}
export const laDataUrl = (anh) => typeof anh === 'string' && anh.startsWith('data:');
/** data:<kieu>;base64,<…> → { blob, kieu } — đúng byte trong URL (giải mã atob, không fetch). */
export function khoiTuDataUrl(anh) {
  const i = anh.indexOf(',');
  const dau = anh.slice(5, i);
  if (i < 0 || !/;base64$/i.test(dau)) throw new Error('Ảnh không đọc được');
  const kieu = dau.split(';')[0].toLowerCase();
  const nhi = atob(anh.slice(i + 1));
  const byte = new Uint8Array(nhi.length);
  for (let j = 0; j < nhi.length; j++) byte[j] = nhi.charCodeAt(j);
  return { blob: new Blob([byte], { type: kieu }), kieu };
}
/** Tải được khi: data URL (byte có sẵn) hoặc đường máy chủ mà màn đưa `layTep`. Ảnh blob: (đang giữ ở máy, chưa lưu) → không. */
export const taiDuoc = (anh, layTep) => laDataUrl(anh) || (!!anh && !!layTep && !String(anh).startsWith('blob:'));
export async function taiAnhVe(anh, ten, layTep) {
  const { blob, kieu } = laDataUrl(anh) ? khoiTuDataUrl(anh) : await layTep(anh);
  luuAnhVe(blob, kieu, ten);
}
