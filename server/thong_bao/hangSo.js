/**
 * THONG-BAO-KM-1 — MỌI con số luật của mục thông báo ở MỘT chỗ (luật cấu trúc 6). File khác của server/thong_bao/ không viết số cứng của các luật này
 * (bài thử T4 canh). Trần tin / giờ yên lặng chủ quán chỉnh ở Cài đặt (khoá CAI_DAT); thiếu khoá hoặc giá trị lạ → mặc định ở đây.
 */
module.exports = {
  // Chữ tin (tư liệu App KH 08.12e, chủ quán duyệt 19:02 — thay 50 / 150 của phiếu B3): đếm ký tự nhìn thấy, máy chủ kiểm lại.
  GIOI_HAN: { tieu_de: 40, noi_dung: 120 },
  // KHACH-TQ-1 — tin mang tên: dấu chỗ đứng đầu nội dung (loiGoi.js thay bằng "Chị Hà ơi,"), lời gọi khi không biết tên, độ dài tối đa của lời gọi và
  // của phần người viết soạn. toi_da + 1 khoảng trắng + loi_toi_da = GIOI_HAN.noi_dung → tin đã thay tên không bao giờ quá giới hạn chữ.
  LOI_GOI: { dau: 'Tên từng khách ơi,', khong_ten: 'Bạn ơi,', toi_da: 30, loi_toi_da: 89 },
  TEN_QUAN_MAC_DINH: 'Tứ Quý Đường',   // tiêu đề tin mang tên khi Cài đặt chưa có tên quán
  // Khoá pos_settings → giá trị mặc định (chủ quán 10.12 câu 2). Chỉ chủ quán sửa (settings.js); trong khoảng TOI_DA_NGAY.
  CAI_DAT: { tbkm_toi_da_ngay: '2', tbkm_gio_yen_tu: '21:00', tbkm_gio_yen_den: '08:00', tbkm_bo_gio_yen: '0' },
  TOI_DA_NGAY: { min: 1, max: 5 },
  // Mốc công tắc "Gửi thông báo cho khách" chuyển tắt → bật (Q9): máy chủ ghi ở settings.js, thân yêu cầu KHÔNG ghi được.
  KHOA_BAT_LAI: 'tbkm_bat_lai_luc',
  GIU_HOP_NGAY: 30,          // hộp tin + dòng tb_km_nhan giữ 30 ngày
  HOP_TOI_DA: 50,            // phần tử tối đa / lần đọc hộp tin
  NHIP_MS: 60000,            // nhịp kiểm tin hẹn (setInterval) — Render free ngủ thì nhịp dừng, thức dậy gửi bù
  NHIP_CU_GIAY: 120,         // tin đang gửi mà nhịp_luc cũ hơn → làn đó đã chết (máy chủ khởi động lại) → giành lại, gửi nốt
  HEN_QUA_KHU_GIAY: 60,      // hẹn giờ sớm hơn bây giờ quá chừng này → 400
  LAU_CHUA_GHE: { min: 1, max: 365, mac_dinh: 30 },
  KHACH_RUOT: { ngay_ghe: 4, trong: 60 },   // KHACH-TQ-1: ghé ≥ 4 NGÀY khác nhau trong 60 ngày (tính cả hôm nay)
  LO_QUA_NGAY: 'đã qua ngày',   // KHACH-TQ-1: lý do "Lỡ giờ" của nhóm chỉ gửi trong ngày — màn hiện nguyên chữ
  SINH_NHAT_TOI: 7,          // KHACH-TQ-1: "sinh nhật sắp tới" = hôm nay + 7 ngày (mã nhóm sinh_nhat_7)
  KHACH_MOI_NGAY: 30,        // nhóm "Khách mới 30 ngày" (moi_30) — đổi số thì đổi cả mã nhóm (mã nằm trong tin đã lưu)
  MA_MO_TOI_DA: 64,          // ký tự của <mã> trong mo
  NEN_TANG: ['ios', 'android', 'web'],
  NEN_TANG_CHUA_BAO: { apns: 'ios', webpush: 'web' },   // máy cũ App chưa báo nen_tang → đoán theo kênh (Web Push = trình duyệt)
  TU_CHAM: ['day', 'hop'],   // chạm từ màn khoá (đẩy) / từ hộp tin
  VAI_SUA_TIN: ['owner', 'manager'],   // nút Sửa tin hẹn: quản lý trở lên (chủ quán 10.12 câu 12) — cùng quyền bảng gui_thong_bao_khach
};
