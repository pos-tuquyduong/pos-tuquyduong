/**
 * BAN-MOI-1 — trang mở liền nhiều ngày vẫn chạy mã của lần mở. Mọi trả lời của máy chủ kèm tiêu đề X-Ban (server/utils/banQuay.js); khác tệp mã của trang này
 * liên tục đủ lâu → trang đã cũ, tự tải lại ở lúc an toàn (components/TuCapNhat.jsx). Không thêm lượt hỏi nào, không hiện thông báo.
 */
const DU_LAU_MS = 60 * 1000;            // lúc máy chủ đổi bản, hai bản trả lời xen nhau một lúc: thấy lại bản của mình là đếm lại
const NGHI_MS = 3 * 60 * 1000;          // không ai chạm máy bấy lâu = rảnh
const CACH_NHAU_MS = 10 * 60 * 1000;    // hai lần tự tải lại cách nhau tối thiểu
const KHOA_LUC = 'ban_moi_luc';

const TEP = /\/assets\/(index-[\w-]+)\.js/;
/** Bản của trang đang mở. Chạy dev / không thấy → null (không bao giờ tự tải lại). */
export function banCuaTrang(tai = typeof document === 'undefined' ? null : document) {
  const s = [...(tai?.querySelectorAll?.('script[type="module"][src]') || [])].map((x) => TEP.exec(x.src)?.[1]).find(Boolean);
  return s || null;
}

let cuaToi;            // undefined = chưa đọc
let khacTu = null;     // mốc thấy khác lần đầu, chưa thấy lại bản của mình
let ban = new Set();   // ai đang bận (màn khách đang phục vụ, giỏ còn món)

/** Gọi ở mọi trả lời của máy chủ (utils/api.js). */
export function xetBan(tl, luc = Date.now()) {
  const may = tl?.headers?.get?.('X-Ban');
  if (cuaToi === undefined) cuaToi = banCuaTrang();
  if (!may || !cuaToi) return;
  if (may === cuaToi) khacTu = null; else if (khacTu === null) khacTu = luc;
}
export const coBanMoi = (luc = Date.now()) => khacTu !== null && luc - khacTu >= DU_LAU_MS;

/** Màn đang bận thì báo (giỏ còn món, đang phục vụ khách) — bận là không tự tải lại. */
export function datBan(id, co) { if (co) ban.add(id); else ban.delete(id); }
export const dangBan = () => ban.size > 0;

/**
 * Có nên tải lại bây giờ không (thuần). doiMan = vừa chuyển sang màn khác; nghi = bao lâu không ai chạm; go = đã gõ gì ở màn này chưa.
 * Vừa chuyển màn thì chưa gõ gì ở màn mới; đang bận / chưa lưu / có hộp mở thì thôi. Máy kêu chuông đơn App ("Máy ở quán") không tự tải lúc không có người:
 * trang vừa tải mà chưa ai chạm thì trình duyệt không cho kêu → chỉ tải lúc có người đang chuyển màn.
 */
export const nenTai = ({ moi, ban: b, chuaLuu, hop, go, chuong, doiMan, nghi, duong }) => !!moi && !b && !chuaLuu && !hop && !/^\/tram-in\/ve/.test(duong)
  && (!!doiMan || (!go && !chuong && nghi >= NGHI_MS));

/** Ghi mốc rồi tải lại. Vừa tải chưa lâu, hoặc máy chặn lưu (không nhớ được mốc) → thôi. */
export function taiBanMoi(luc = Date.now(), tai = () => window.location.reload()) {
  try {
    const cu = Number(sessionStorage.getItem(KHOA_LUC)) || 0;
    if (luc - cu < CACH_NHAU_MS) return false;
    sessionStorage.setItem(KHOA_LUC, String(luc));
    if (sessionStorage.getItem(KHOA_LUC) !== String(luc)) return false;
  } catch { return false; }
  tai();
  return true;
}
