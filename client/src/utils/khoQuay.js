/**
 * BAN-THAT-1 — trang này đang làm việc ở kho nào: '0' kho thật · '<số phiên>' bản sao lúc test · 'that' đang xem đơn thật giữa lúc test.
 * Mỗi lời gọi khai kho của mình (X-Kho, goiFetch của api.js); máy chủ thấy lệch → 409 DOI_CHE_DO kèm số phiên đang mở → ghi lại rồi tải lại trang, để
 * không màn nào còn giữ giỏ / khách của kho kia. Giữ theo TỪNG THẺ trình duyệt (sessionStorage).
 */
const KHOA = 'kho_quay';
const NHIP_TAI_LAI_MS = 3000;   // máy chặn lưu thì không tải lại mãi
const NHO_CAU_HINH_BILL = 'pos_invoice_settings_cache';   // bản nhớ cấu hình bill trên máy: ở bản test mang chữ ĐƠN THỬ, không để lẫn sang kho kia
let nho = null;

export function khoNay() {
  if (nho === null) { try { nho = sessionStorage.getItem(KHOA) || '0'; } catch { nho = '0'; } }
  return nho;
}
export const dauKho = () => ({ 'X-Kho': khoNay() });

/** Đổi kho của trang rồi tải lại. Đang ở đúng kho đó → không làm gì. */
export function doiKho(moi, taiLai = () => window.location.reload()) {
  const gia = String(moi || '0');
  if (gia === khoNay()) return false;
  let cu = 0;
  try { cu = Number(sessionStorage.getItem(`${KHOA}_luc`)) || 0; sessionStorage.setItem(KHOA, gia); sessionStorage.setItem(`${KHOA}_luc`, String(Date.now())); } catch { nho = gia; return false; }
  nho = gia;
  try { localStorage.removeItem(NHO_CAU_HINH_BILL); } catch { /* máy chặn lưu: không có gì để xoá */ }
  if (Date.now() - cu < NHIP_TAI_LAI_MS) { setTimeout(taiLai, NHIP_TAI_LAI_MS); return true; }
  taiLai();
  return true;
}

/** Trả lời của máy chủ có báo lệch kho không (đọc trên bản sao — nơi gọi vẫn đọc được thân). */
export async function xetDoiKho(tl) {
  if (tl.status !== 409) return;
  const b = await tl.clone().json().catch(() => null);
  if (b?.code === 'DOI_CHE_DO') doiKho(b.phien);
}

/** Chế độ máy chủ báo theo nhịp (GET /ban-that/che-do) → kho trang này phải ở. Đang xem đơn thật thì giữ, tới khi hết test. */
export const khoPhaiO = (kho, phien) => (phien ? (kho === 'that' ? 'that' : String(phien)) : '0');
