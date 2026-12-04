/**
 * Bước 064 (HUONG-DAN-PHA-1): "Cách pha" của món — một cột ở kho_san_pham, lưu mảng JSON các bước (mỗi phần tử một bước, chữ thuần).
 * NULL = chưa có cách pha (dữ liệu cũ chạy như hôm nay). Chỉ THÊM cột qua themCot (tự sao lưu bảng cũ khi bảng có dòng); chạy lại không đổi gì.
 * Cột nằm trong sao lưu / khôi phục tự động: xuất bằng SELECT *, khôi phục theo cột của trang giao cột của bảng (server/utils/khoiPhuc.js).
 */
module.exports.chay = async (tx, { themCot }) => {
  await themCot('kho_san_pham', 'cach_pha TEXT');
};
