/**
 * Ảnh của màn Kho — MỘT chỗ thu nhỏ ở máy (máy chủ chỉ kiểm kiểu thật + cỡ, rồi lưu). Không hàm nào ở đây gửi tiền / kho.
 * ANH-MON-1: ảnh món cắt vuông giữa, WebP (máy không ra WebP thì JPEG), CHAT_LUONG_ANH. ANH-MON-2: cạnh tối đa CO_ANH (1000, không phóng ảnh nhỏ),
 * bản > GIOI_HAN_ANH_MON thì hạ chất lượng theo CHAT_LUONG_HA.
 * KHO-GON-2 B2: ảnh hoá đơn giữ khung, cạnh dài ≤ CANH_HOA_DON, JPEG CHAT_LUONG_HOA_DON (máy chủ chặn > 400 KB).
 */
import { api } from '../../utils/api';

export const CO_ANH = 1000;              // ảnh món: cạnh tối đa sau thu nhỏ (px) — ảnh gốc nhỏ hơn thì giữ cạnh ngắn gốc, KHÔNG phóng (coDich)
export const CHAT_LUONG_ANH = 0.7;       // ảnh món: chất lượng WebP / JPEG lần đầu
export const CHAT_LUONG_HA = [0.6, 0.5, 0.4];   // ảnh món: bản đầu > trần → hạ lần lượt tới bản đầu tiên ≤ trần; hết mức vẫn quá → báo lỗi
export const GIOI_HAN_ANH_MON = 200 * 1024;     // byte — cùng số máy chủ GIOI_HAN_ANH (server/utils/anhMon.js); quá thì máy chủ trả 413
export const CANH_HOA_DON = 1280;        // ảnh hoá đơn: cạnh dài tối đa (px)
export const CHAT_LUONG_HOA_DON = 0.6;   // ảnh hoá đơn: chất lượng JPEG
export const SO_ANH_HOA_DON = 3;         // cùng số máy chủ chặn (server/utils/anhMon.js SO_ANH_PHIEU_TOI_DA)
export const CANH_NGUYEN_LIEU = 320;     // KHO-THE-1 E1 (chủ quán 2A): ảnh nhận diện nguyên liệu — máy chủ chặn > 23 KB (vừa ô Excel của sao lưu)
export const CHAT_LUONG_NGUYEN_LIEU = 0.6;
export const GIOI_HAN_ANH_NGUYEN_LIEU = 23 * 1024;   // byte — cùng số máy chủ (server/utils/anhMon.js); B-THE-2: Safari ra JPEG vượt trần → tự hạ, không báo lỗi oan
export const ANH_NGUYEN_LIEU = { canh: CANH_NGUYEN_LIEU, vuong: true, chatLuong: CHAT_LUONG_NGUYEN_LIEU, webp: true, tran: GIOI_HAN_ANH_NGUYEN_LIEU,
  ha: CHAT_LUONG_HA.filter((q) => q < CHAT_LUONG_NGUYEN_LIEU) };
export const ANH_MON = { canh: CO_ANH, vuong: true, chatLuong: CHAT_LUONG_ANH, webp: true, tran: GIOI_HAN_ANH_MON, ha: CHAT_LUONG_HA };
export const ANH_VIEC = { canh: CO_ANH, vuong: false, chatLuong: CHAT_LUONG_ANH, webp: true, tran: GIOI_HAN_ANH_MON, ha: CHAT_LUONG_HA };   // GIAO-VIEC-1: ảnh khi xong việc — giữ khung, cạnh dài ≤ 1000
export const ANH_HOA_DON = { canh: CANH_HOA_DON, vuong: false, chatLuong: CHAT_LUONG_HOA_DON, webp: false };
export const kb = (byte) => `${Math.max(1, Math.round(byte / 1024))} KB`;
export const mb = (byte) => `${(byte / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;

/** Cạnh đích của ảnh vuông: `canh`, nhưng ảnh gốc có cạnh ngắn nhỏ hơn thì giữ cạnh ngắn đó — KHÔNG phóng ảnh nhỏ lên. */
export const coDich = (rong, cao, canh) => Math.min(canh, rong, cao);

/** Tệp người chọn → Blob đã thu nhỏ (null nếu máy không vẽ được). vuong: cắt giữa thành vuông (cạnh `coDich`); không: giữ khung, cạnh dài ≤ `canh`.
 *  Có `tran` (byte): bản đầu > tran thì thử lần lượt các chất lượng trong `ha`, lấy bản ĐẦU TIÊN ≤ tran; hết mức vẫn quá → ném lỗi. Không `tran` → một lần. */
export async function thuNhoAnh(tep, { canh, vuong, chatLuong, webp, tran, ha = [] }) {
  const bm = await createImageBitmap(tep);
  const cv = document.createElement('canvas');
  if (vuong) {
    const c = Math.min(bm.width, bm.height), d = coDich(bm.width, bm.height, canh);
    cv.width = d; cv.height = d;
    cv.getContext('2d').drawImage(bm, (bm.width - c) / 2, (bm.height - c) / 2, c, c, 0, 0, d, d);
  } else {
    const ti = Math.min(1, canh / Math.max(bm.width, bm.height));
    cv.width = Math.round(bm.width * ti); cv.height = Math.round(bm.height * ti);
    cv.getContext('2d').drawImage(bm, 0, 0, cv.width, cv.height);
  }
  if (bm.close) bm.close();
  const ra = (k, q) => new Promise((xong) => cv.toBlob(xong, k, q));
  let kieu = webp ? 'image/webp' : 'image/jpeg';
  const lam = async (q) => {
    const b = await ra(kieu, q);
    if (kieu === 'image/webp' && !(b && b.type === 'image/webp')) { kieu = 'image/jpeg'; return ra(kieu, q); }   // máy không ra WebP → JPEG từ đây (Safari cũ)
    return b;
  };
  if (!tran) return lam(chatLuong);
  for (const q of [chatLuong, ...ha]) {
    const b = await lam(q);
    if (!b || b.size <= tran) return b;
  }
  throw new Error(`Ảnh vẫn lớn hơn ${kb(tran)} sau khi thu nhỏ — chọn ảnh khác`);
}

/** Gửi MỘT ảnh hoá đơn (đã thu nhỏ) vào phiếu nhận. Trả { anh: { id, kieu, co } }. */
export const guiAnhPhieu = (phieuId, khoi) => api.request(`/kho/phieu/${phieuId}/anh`, { method: 'POST', headers: { 'Content-Type': khoi.type }, body: khoi });

/** KHO-THE-1 E1: gửi / thay ảnh nguyên liệu (đã thu nhỏ). Trả { anh: phiên bản, co }. */
export const guiAnhNguyenLieu = (id, khoi) => api.request(`/kho/nguyen-lieu/${id}/anh`, { method: 'PUT', headers: { 'Content-Type': khoi.type }, body: khoi });
