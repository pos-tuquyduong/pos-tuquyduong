# CONG-HO-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/CONG-HO-1`; cây sạch.
- HEAD `3a48242` · FETCH_HEAD `3a48242` — bằng nhau, không kéo.
```
3a48242 PHIEU: CONG-HO-1 — mỗi hộ kinh doanh một tài khoản nhận chuyển khoản Tingee riêng (chủ quán chốt 26.12)
446a6a5 Merge pull request #270 from pos-tuquyduong/viec/KH-THEM-TT-1
ef32bb4 KH-THEM-TT-1: trang_thai — dòng HEAD ĐÃ KIỂM 738d037c9 (cổng A19)
```

## Tiến độ
- Bước 2 (đọc) xong. Bước 3: `ke_hoach.md` viết xong, agent phụ soát 4 câu (kết quả dưới).
- Phiếu ghi **CHỜ DUYỆT KẾ HOẠCH** (việc tiền) → dừng sau bước 3. Chưa viết bài thử, chưa sửa code.

## Người gác chặn
- `git ls-remote` (GIT-LENH) và `gh api` (B-CHUONGTRINH) khi định xem nhánh / PR song song (LUAT §9.3) → không xem được; ghi CHƯA KIỂM ở kế hoạch §9.

## Soát kế hoạch (agent phụ, chỉ đọc)
Agent chỉ đọc soát 4 câu (phạm vi · cách ngắn hơn · ca thiếu · đường song song). Đã sửa kế hoạch theo:
1. Hộ 1 phải giữ "chỉ so VA" (chủ quán 06.11) → `accountNumber` chỉ cho hộ ≥ 2; hộ 1 khớp số không đòi cài đủ biến (như hôm nay). Ca N18 + đột biến `VS-HO1-SO-GOC`.
2. Tin không nhận ra hộ mà lấy khoá dạng hộ 1 → chiếm chỗ, tin thật hộ 1 cùng mã bị "02" mất im lặng → khoá theo hộ ký nhỏ nhất. Ca N19 + `VS-KHOA-MAC-DINH-HO1`.
3. Thêm ca "đỏ trên gốc", dò lộ khoá trên MỌI bảng (không chỉ `du_lieu`), mục `## Ảnh để chủ quán chốt`.
4. Bớt cho gọn: bỏ 4 số cuối và trạng thái `chi_tingee` ở dòng Cổng QR; bỏ biến tuỳ chọn `SO_GOC`.
5. Xác nhận tay không đi qua `xuLyTienVe` → đưa thành câu hỏi 1 dưới (đề xuất giữ nguyên).
6. Nạp tay ở quầy (`wallets.js:219-220`, hộ theo giờ) — ngoài luồng phiên QR, đúng nghĩa; không đổi.
Agent xác nhận: mọi file trong Phạm vi; một vế chặn ở `xuLyTienVe` (sau dòng `tkKhac`) phủ chốt, chốt muộn, vào ví, hoàn hết hàng; tin ký khoá hộ B
không chốt được phiên hộ A theo luật kế hoạch.

## Câu hỏi
1. **Xác nhận tay phiên hộ 2.** Người có quyền "xác nhận tay" bấm xác nhận một phiên của Sami thì đơn ghi cho Sami — máy không biết tiền thật vào tài khoản
   nào (người bấm xem app ngân hàng, ghi lý do). Mình đề xuất **giữ nguyên** (luật "không lẫn tiền" áp cho máy tự chốt; xác nhận tay là việc của người, có
   lý do, có nhật ký). Muốn thêm dòng nhắc "tiền phải vào tài khoản của <hộ>" trên màn xác nhận tay thì phải sửa `client/src/pages/BanHang/ManQr.jsx` —
   ngoài Phạm vi, cần bạn thêm vào phiếu.
2. **Duyệt kế hoạch** `viec/CONG-HO-1/ke_hoach.md` (việc tiền — phiếu ghi CHỜ DUYỆT KẾ HOẠCH).
