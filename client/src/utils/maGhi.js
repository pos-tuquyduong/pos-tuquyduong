/**
 * CHONG-TRUNG-1 — MỘT luật bỏ / giữ mã lượt bấm sau một lần gửi: api.js ghiTien và hộp hoàn (utils/hoanTien.js soMaTreo) cùng gọi. Thuần, không import.
 * Bỏ: thành công (`loi` rỗng, cả `trung`) · 409 KHOA_GUI_DA_DUNG · 4xx của lần gửi ĐẦU (máy chủ báo rõ chưa ghi). Giữ: mất mạng / quá hạn / 5xx, và 4xx
 * của lần gửi LẠI (`daTreo` — mã đã treo trước lần gửi này: lỗi chỉ nói về lần này, không nói gì về lần trước).
 */
export const boMaGhi = (loi, daTreo) => !loi || loi.code === 'KHOA_GUI_DA_DUNG' || (!daTreo && loi.status >= 400 && loi.status < 500);
