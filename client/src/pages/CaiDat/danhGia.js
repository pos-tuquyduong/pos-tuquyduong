// DANH-GIA-1 — hàm thuần của thẻ Cài đặt "Đánh giá Google". Chỉ kiểm "đã dán link chưa" (công tắc khoá khi ô link trống);
// link ĐÚNG dạng Google do máy chủ kiểm (một nơi — server/utils/danhGia.js laLinkGoogle), màn chỉ hiện lỗi máy chủ trả.
export const chiBatDuoc = (link) => String(link ?? '').trim() !== '';
