/**
 * Bước 075 (TRAM-GON-1): pos_tram_in thêm MỘT cột JSON `ho_tro` — các khả năng trạm in báo ở lượt hỏi việc gần nhất (hôm nay chỉ ['hoc_kho']).
 * Trạm cũ (chưa cài lại) không báo → '[]' → màn Trạm in làm mờ nút "Học lại khổ tem". Bảng lệnh KHÔNG đổi (lệnh học khổ là lệnh thử loại hoc_kho).
 * Chỉ THÊM cột qua themCot (tự sao lưu bảng khi có dòng); chạy lại không đổi gì. Quy tắc đọc / ghi ở server/utils/hangDoiIn.js (tramNhan, tramHieu).
 */
module.exports.chay = async (tx, { themCot }) => {
  await themCot('pos_tram_in', "ho_tro TEXT NOT NULL DEFAULT '[]'");
};
