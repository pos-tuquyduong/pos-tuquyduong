/**
 * LOGO-TAI-1 — thu nhỏ logo Ở MÁY trước khi gửi, và điều phối tải lên: luôn xong hoặc báo lỗi lời thường (không bao giờ im lặng).
 * Phần thuần (tinhKichThuoc, coTrongSuot, chonBanNen, taiLogo) không đụng trình duyệt → thử được trong Node; chỉ thuNhoAnh() dùng canvas.
 * Không import api.js: màn truyền hàm gửi vào taiLogo (logoApi.tai).
 */
import { lyDoLoi } from '../components/thongBaoKho.js';

export const CANH_DAI_TOI_DA = 400;            // px — cạnh dài tối đa sau thu nhỏ (phiếu LOGO-TAI-1 A1)
export const MUC_TIEU_BYTE = 40 * 1024;        // byte — mục tiêu cỡ ảnh gửi đi (máy chủ chặn > 60 KB)
export const BAC_CHAT_LUONG = [0.85, 0.7, 0.55, 0.4];   // JPEG: bản đầu > mục tiêu thì hạ lần lượt
export const BAC_CANH_PNG = [CANH_DAI_TOI_DA, 300, 200];   // PNG nền trong suốt: chất lượng không đổi được cỡ → thu cạnh từng bậc
export const KIEU_ANH_NHAN = ['image/jpeg', 'image/png', 'image/gif'];
export const LOI_KHONG_DOC = 'Chỉ nhận JPG, PNG, GIF';
export const LOI_QUA_CHI_TIET = 'Ảnh quá chi tiết, chọn ảnh đơn giản hơn';
const loiMa = (code) => Object.assign(new Error(code), { code });

/** Cỡ mới: cạnh dài ≤ canhDai, giữ tỉ lệ, KHÔNG phóng ảnh nhỏ, cạnh ngắn không về 0. */
export function tinhKichThuoc(rong, cao, canhDai = CANH_DAI_TOI_DA) {
  const ti = Math.min(1, canhDai / Math.max(rong, cao));
  return { rong: Math.max(1, Math.round(rong * ti)), cao: Math.max(1, Math.round(cao * ti)) };
}

/** Ảnh có điểm trong suốt? (dữ liệu RGBA của canvas) → ra PNG; không → JPEG. */
export function coTrongSuot(rgba) {
  for (let i = 3; i < rgba.length; i += 4) if (rgba[i] < 255) return true;
  return false;
}

/** Thử lần lượt từng bậc, lấy bản ĐẦU TIÊN ≤ mục tiêu (≤, không <); hết bậc vẫn quá → null. veRa(bac) → Blob | null. */
export async function chonBanNen(veRa, bac, mucTieu = MUC_TIEU_BYTE) {
  for (const b of bac) {
    const blob = await veRa(b);
    if (blob && blob.size <= mucTieu) return blob;
  }
  return null;
}

const docDataUrl = (blob) => new Promise((xong, hong) => {
  const dr = new FileReader();
  dr.onload = () => xong(dr.result);
  dr.onerror = () => hong(dr.error);
  dr.readAsDataURL(blob);
});

/** Tệp người chọn → { blob, dataUrl } đã thu nhỏ. Ném code KHONG_DOC_DUOC / QUA_CHI_TIET. Chỉ chạy trong trình duyệt (canvas). */
export async function thuNhoAnh(file) {
  if (!KIEU_ANH_NHAN.includes(file?.type)) throw loiMa('KHONG_DOC_DUOC');
  let bm;
  try { bm = await createImageBitmap(file); } catch { throw loiMa('KHONG_DOC_DUOC'); }
  const ve = (canhDai) => {
    const { rong, cao } = tinhKichThuoc(bm.width, bm.height, canhDai);
    const cv = document.createElement('canvas');
    cv.width = rong; cv.height = cao;
    cv.getContext('2d').drawImage(bm, 0, 0, rong, cao);
    return cv;
  };
  const toBlob = (cv, kieu, q) => new Promise((xong) => cv.toBlob(xong, kieu, q));
  const dau = ve(CANH_DAI_TOI_DA);
  const png = coTrongSuot(dau.getContext('2d').getImageData(0, 0, dau.width, dau.height).data);
  const blob = png
    ? await chonBanNen((canh) => toBlob(ve(canh), 'image/png'), BAC_CANH_PNG)
    : await chonBanNen((q) => toBlob(dau, 'image/jpeg', q), BAC_CHAT_LUONG);
  if (bm.close) bm.close();
  if (!blob) throw loiMa('QUA_CHI_TIET');
  return { blob, dataUrl: await docDataUrl(blob) };
}

/**
 * Thu nhỏ rồi gửi. KHÔNG BAO GIỜ ném: trả { ok: true, dataUrl } hoặc { ok: false, lyDo } (lời thường để hiện + "Thử lại").
 * `gui(blob)` phải trả { success: true } — JSON hỏng / không success cũng là lỗi, không báo xong oan.
 */
export async function taiLogo(file, { thuNho = thuNhoAnh, gui, anh: daCo }) {
  let anh = daCo;   // "Thử lại": gửi lại ĐÚNG ảnh đã thu nhỏ, không đọc / nén lại
  try {
    anh = anh || await thuNho(file);
  } catch (e) {
    return { ok: false, lyDo: e?.code === 'QUA_CHI_TIET' ? LOI_QUA_CHI_TIET : LOI_KHONG_DOC };
  }
  try {
    const kq = await gui(anh.blob);
    if (!kq || kq.success !== true) throw new Error('');   // lyDoLoi('') → câu chung "Thử lại; vẫn lỗi thì báo chủ quán."
    return { ok: true, dataUrl: anh.dataUrl, blob: anh.blob };
  } catch (e) {
    return { ok: false, lyDo: lyDoLoi(e), blob: anh.blob, dataUrl: anh.dataUrl };
  }
}
