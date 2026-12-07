/**
 * Bước 072 (TRAM-MAC-1): pos_tram_in thêm MỘT cột JSON `mac` — trạm in tự tìm lại máy in theo MAC khi modem cấp IP khác.
 *   { bill: { mac: 'AA:BB:CC:DD:EE:FF', doi: { cu, moi, luc } — lần tự đổi IP gần nhất, canh: { mac, ip, luc } — máy KHÁC trả lời ở IP đã lưu } }
 * Cột riêng (không nhét vào `ip`): `ip` gửi thẳng cho trạm và bị PUT /tram ghi đè trọn; dữ liệu cũ của `ip` giữ nguyên dạng. Chỉ THÊM cột qua themCot
 * (tự sao lưu bảng khi có dòng); chạy lại không đổi gì. Quy tắc đọc / ghi ở server/utils/hangDoiIn.js (hocDiaChi, luuCauHinh).
 */
module.exports.chay = async (tx, { themCot }) => {
  await themCot('pos_tram_in', "mac TEXT NOT NULL DEFAULT '{}'");
};
