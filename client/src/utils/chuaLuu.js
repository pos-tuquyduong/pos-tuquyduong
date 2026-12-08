/**
 * QUAN-TT-1 — "có thay đổi chưa lưu" (thuần) + chữ hộp hỏi chung khi rời đi (HopHoi của Kho/HopHoi.jsx). Không dùng window.confirm.
 * Hook ghi sổ chưa lưu + hộp đóng trang của trình duyệt: useChuaLuu ở components/ThanhLuu.jsx. Sổ: components/thayDoiKho.js.
 */
import { coChuaLuu } from '../components/thayDoiKho.js';

/** goc = giá trị lúc tải / lưu xong (null = đang tải → không tính là đổi); giaTri = đang sửa. */
export const coThayDoi = (goc, giaTri) => goc !== null && goc !== undefined && JSON.stringify(goc) !== JSON.stringify(giaTri);

/** Lời hộp hỏi: [Ở lại] (có sẵn ở HopHoi) · [Bỏ thay đổi] → onDongY. */
export const hoiBo = (onDongY) => ({
  tieuDe: 'Chưa lưu — bỏ thay đổi?', loi: 'Bạn đã sửa mà chưa bấm Lưu. Đi tiếp thì các thay đổi sẽ mất.', dongY: 'Bỏ thay đổi', onDongY,
});

let hoiChung = null;   // hộp hỏi DÙNG CHUNG: Layout đăng ký (một HopHoi ở Layout) — cho thẻ thông báo, chuông, dải Cần duyệt, Trạm in
export const dangKyHoi = (dat) => { hoiChung = dat; };

/** Nút rời đi (←, đổi thẻ Cài đặt, Màn khách, Đăng xuất…): còn thay đổi chưa lưu → mở hộp (datHoi, mặc định hộp chung), [Bỏ thay đổi] mới `di`;
 *  không → đi ngay. Chưa có hộp nào đăng ký (ngoài Layout) → đi ngay như trước. */
export const diHoacHoi = (di, datHoi = hoiChung) => (coChuaLuu() && datHoi ? datHoi(hoiBo(di)) : di());

/** Bọc navigate: `const navigate = hoiTruoc(useNavigate());` — mọi lần đi đều qua diHoacHoi (hộp chung). */
export const hoiTruoc = (navigate) => (...a) => diHoacHoi(() => navigate(...a));

/** Link / NavLink (menu chính): còn chưa lưu → chặn bước đi của Link + mở hộp, [Bỏ thay đổi] mới `di`; không → để Link tự đi. */
export const chanLink = (e, di, datHoi) => { if (coChuaLuu()) { e.preventDefault(); datHoi(hoiBo(di)); } };
