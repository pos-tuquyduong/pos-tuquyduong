/**
 * QUAN-TT-1 — "có thay đổi chưa lưu" (thuần) + chữ hộp hỏi chung khi rời đi (HopHoi của Kho/HopHoi.jsx). Không dùng window.confirm.
 * Hook ghi sổ chưa lưu + hộp đóng trang của trình duyệt: components/HopChuaLuu.jsx.
 */

/** goc = giá trị lúc tải / lưu xong (null = đang tải → không tính là đổi); giaTri = đang sửa. */
export const coThayDoi = (goc, giaTri) => goc !== null && goc !== undefined && JSON.stringify(goc) !== JSON.stringify(giaTri);

/** Lời hộp hỏi: [Ở lại] (có sẵn ở HopHoi) · [Bỏ thay đổi] → onDongY. */
export const hoiBo = (onDongY) => ({
  tieuDe: 'Chưa lưu — bỏ thay đổi?', loi: 'Bạn đã sửa mà chưa bấm Lưu. Đi tiếp thì các thay đổi sẽ mất.', dongY: 'Bỏ thay đổi', onDongY,
});
