# XOA-TK-1 — báo App KH / App iPhone (để chat viết thư; hợp đồng là nguồn: HOP_DONG_API_KH.md "Ghi chú v27")

**Đã có trên nhánh `viec/XOA-TK-1` (chưa gộp — sớm nhất tối CN 06.12).** Đúng tên mục "Đã hẹn — App iPhone" bản chốt 01.12, không lệch tên / trường / mã.

- `GET /api/kh/toi/truoc-khi-xoa` (token) → `{ so_du_vi, qua_chao_mung, diem, voucher_chua_dung, the: { hang_ten, het_han } | null, goi_tra_truoc_con: [{ ten, con_lai }],
  don_dang_lam, chan }`. `qua_chao_mung` hôm nay luôn `null` (QUA-1 chưa làm). `voucher_chua_dung` là SỐ (đếm). `con_lai` = số lượt còn lấy của gói.
  `chan` ≠ null → hiện lý do, khoá nút xoá.
- `POST /api/kh/toi/xoa-tai-khoan` (token) `{ xac_nhan: "XOA", mat_khau? , ma? }` → `{ da_xoa: true }`. `co_mat_khau` (từ `/toi`) = true → gửi `mat_khau`;
  false → xin mã `POST /dang-nhap/xin-ma` với SĐT của khách rồi gửi `ma`. Lỗi: `XAC_NHAN_SAI` 400 · `MAT_KHAU_SAI` 400 · `MA_SAI` 400 · `MA_HET_HAN` 400 ·
  `QUA_NHIEU_LAN` 429 · `CON_DON_DANG_LAM` 409 · `TK_GIA_DINH` 409 · công tắc tắt → `KHONG_TIM_THAY` 404 (ẩn nút).
- Xoá xong: mọi token cũ 401 → App xoá dữ liệu máy, về màn đầu. Đăng ký lại cùng SĐT = khách mới tinh.
- CORS: `/api/kh` đã `*` (không đổi); `/api/nd` nay nhận thêm nguồn `capacitor://localhost` (App iPhone).
- PHIEN_BAN **27 tạm** — chat đánh lại số lúc gộp nếu việc khác (THONG-BAO-1, WALLET-1…) gộp trước.
