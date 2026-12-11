# XOA-TB-1 — Xoá tài khoản xoá luôn máy nhận thông báo + báo trước "quà đổi điểm chờ nhận"

<!-- Phiếu chat POS bàn 49, 10.12.2026 09:00. Chủ quán DUYỆT nội dung 10.12 08:47 ("Đồng ý 1") sau khi chat đối chiếu Chính sách riêng tư bản 2
     (claude/CHINH_SACH_RIENG_TU_v2_NHAP.md Điều 7 + 8.3) với code main af67ebd7:
     (a) Chính sách hứa "mã nhận thông báo được xoá ngay" khi xoá tài khoản — server/utils/xoaTaiKhoan.js KHÔNG đụng tb_thiet_bi (bước 047). App gọi
         DELETE /thiet-bi lúc đăng xuất SAU khi xoá → token đã 401, không xoá được; App iPhone không gọi. Đơn xin XOA-TK-1 ban đầu (thư iPhone 01.12) có ghi
         "máy nhận thông báo" trong danh sách xoá → sót (K4: THONG-BAO-1 gộp cùng đợt).
     (b) boGiaTri huỷ phiếu quà hiện vật chưa nhận (xoaTaiKhoan.js ~201) nhưng GET /toi/truoc-khi-xoa không báo → khách không được báo trước.
     Việc dữ liệu khách nhưng nội dung đã duyệt → kế hoạch NGẮN rồi LÀM TIẾP, không dừng chờ duyệt. Hạn: gộp trước 20:00 11.12. -->

## Nghiệm thu
- K1 `xoaTaiKhoan()` xoá MỌI dòng `tb_thiet_bi` của khách (`khach_id = id`) TRONG cùng giao dịch xoá (sau câu đổi `pos_customers` có chặn B1; chặn → rollback
  thì máy KHÔNG bị xoá). Áp cả bản chép `_sao_luu_<NNN>_tb_thiet_bi` nếu có (khuôn `dich()` của anDanh). `chayLaiAnDanh` (khôi phục sao lưu): tb_thiet_bi
  đã nằm trong danh sách KHÔNG khôi phục (backup.js) — ghi rõ trong kế hoạch, thêm ca khoá điều này nếu chưa có.
- K2 `GET /toi/truoc-khi-xoa` thêm trường `qua_hien_vat_cho_nhan` (số nguyên ≥ 0) = số phiếu quà hiện vật sẽ bị huỷ — đếm bằng ĐÚNG vị từ câu huỷ trong
  boGiaTri (một vị từ chung, K4 "MỘT vị từ cho có gì để làm và làm"). Trường cũ giữ nguyên.
- K3 Hợp đồng `HOP_DONG_API_KH.md`: tăng `PHIEN_BAN`, Ghi chú mới: trường mới (tuỳ chọn với App cũ), và câu "xoá tài khoản xoá mọi máy nhận thông báo của
  khách". Nhật ký cuối file. `cong_cu/thu_HOPDONG_KH.js` xanh. (Số phiên bản là TẠM — chat đánh lại lúc gộp nếu SO-DIA-CHI-1 / việc khác gộp trước.)
- K4 Bài thử (ĐỎ trên gốc, phần tĩnh đỏ trên gốc — GitHub không Chromium): khách có 2 máy (apns + webpush) → xoá → 0 dòng của khách, máy của khách KHÁC còn
  nguyên · xoá bị chặn (CON_DON_DANG_LAM / TK_GIA_DINH) → máy còn nguyên · bản `_sao_luu_` có máy → cũng hết · truoc-khi-xoa: 0 / 2 phiếu chưa nhận, phiếu đã
  nhận / đã hoàn / loại không phải hien_vat không đếm; số đếm = số phiếu thực bị huỷ sau xoá (so bằng). Đột biến: bỏ DELETE · DELETE ngoài giao dịch (trước
  câu chặn) · đếm khác vị từ · bỏ bản chép. `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- K5 Không chặn oan: khách không có máy nào / không có phiếu quà → xoá như cũ (ca 200).

## KHÔNG làm
- Không đổi App KH (chat gửi thư App KH hiện dòng "Quà đổi điểm chờ nhận: n"). Không đổi luật mất / giữ tiền, điểm, gói. Không đổi màn quầy.
- Hộp tin / bảng tin ưu đãi (tb_km_*) chưa có trên main — THONG-BAO-KM-1 tự thêm vào xoá tài khoản khi gộp.

## Phạm vi
- viec/XOA-TB-1/**
- server/utils/xoaTaiKhoan.js
- server/routes/kh/index.js
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~40 dòng code + ~200 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có (dữ liệu khách)

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG sửa server/routes/kh/thietBi.js, server/utils/thongBao.js, server/routes/backup.js (chỉ đọc).
