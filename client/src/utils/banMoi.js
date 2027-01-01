/**
 * BAN-MOI-1 — trang mở liền nhiều ngày vẫn chạy mã của lần mở. Mọi trả lời của máy chủ kèm tiêu đề X-Ban (server/utils/banQuay.js); khác tệp mã của trang này
 * liên tục đủ lâu → trang đã cũ, tự tải lại ở lúc an toàn (components/TuCapNhat.jsx). Không hiện thông báo.
 */
const DU_LAU_MS = 60 * 1000;            // lúc máy chủ đổi bản, hai bản trả lời xen nhau một lúc: thấy lại bản của mình là đếm lại
const NGHI_MS = 3 * 60 * 1000;          // màn chưa ai đụng tới, bỏ đó bấy lâu
const CACH_NHAU_MS = 10 * 60 * 1000;    // hai lần tự tải lại cách nhau tối thiểu
const KHOA_LUC = 'ban_moi_luc';

const ten = (ds, thuoc, duoi) => ds.map((x) => new RegExp(`/assets/(index-[\\w-]+)\\.${duoi}`).exec(x[thuoc])?.[1]).find(Boolean);
/** Bản của trang đang mở (cùng cách ghép tên với banQuay.js). Chạy dev / không thấy → null (không bao giờ tự tải lại). */
export function banCuaTrang(tai = typeof document === 'undefined' ? null : document) {
  const lay = (chon) => [...(tai?.querySelectorAll?.(chon) || [])];
  return [ten(lay('script[type="module"][src]'), 'src', 'js'), ten(lay('link[rel="stylesheet"][href]'), 'href', 'css')].filter(Boolean).join('+') || null;
}

let cuaToi;            // undefined = chưa đọc
let khacTu = null;     // mốc thấy khác lần đầu, chưa thấy lại bản của mình
const ban = new Set(); // ai đang bận: giỏ còn món, màn khách đang phục vụ, lời ghi đang gửi

/** Gọi ở mọi trả lời của máy chủ (utils/api.js). */
export function xetBan(tl, luc = Date.now()) {
  const may = tl?.headers?.get?.('X-Ban');
  if (cuaToi === undefined) cuaToi = banCuaTrang();
  if (!may || !cuaToi) return;
  if (may === cuaToi) khacTu = null; else if (khacTu === null) khacTu = luc;
}
export const coBanMoi = (luc = Date.now()) => khacTu !== null && luc - khacTu >= DU_LAU_MS;

/** Chỗ nào bận thì báo — bận là không tự tải lại. */
export function datBan(id, co) { if (co) ban.add(id); else ban.delete(id); }
export const dangBan = () => ban.size > 0;

/**
 * Có nên tải lại bây giờ không (thuần). Hai lúc: vừa chuyển sang màn này (doiMan), hoặc màn để yên đủ lâu. CẢ HAI chỉ khi chưa ai chạm / gõ gì ở màn này (cham) —
 * đã chạm là có thể đang làm dở: phiếu kho bấm + / −, đơn vừa thu chờ bấm In, hộp đang hỏi. kemViec = lần chuyển màn mang theo khách / lệnh, tải lại là mất.
 * Máy kêu chuông đơn App ("Máy ở quán") không tự tải lúc vắng người: trang vừa tải mà chưa ai chạm thì trình duyệt không cho kêu. Màn khách không có gì để làm dở
 * (bận thì nó tự báo bằng datBan).
 */
export const nenTai = ({ moi, ban: b, chuaLuu, hop, cham, kemViec, chuong, doiMan, nghi, duong }) => !!moi && !b && !chuaLuu && !hop && !/^\/tram-in\/ve/.test(duong)
  && (!cham || /^\/man-khach/.test(duong)) && (doiMan ? !kemViec : !chuong && nghi >= NGHI_MS);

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
