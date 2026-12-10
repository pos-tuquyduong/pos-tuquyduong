# THONG-BAO-KM-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/THONG-BAO-KM-1 · cây sạch · HEAD 5191c25 = FETCH_HEAD 5191c25 (không kéo; kho nông `true`, không cần tải thêm).
- `git log --oneline -3`:
  - 5191c25 PHIEU: THONG-BAO-KM-1 — Phạm vi: thư mục QuanLy
  - 01c8531 PHIEU: THONG-BAO-KM-1 — bảng gửi thông báo cho khách (chờ duyệt kế hoạch)
  - 8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
- Mốc cổng: 01c8531 (commit `PHIEU:` đầu tiên) · main 8a1b696.

## Tiến độ
- 08.12 — bước 2 (đọc) xong; bước 3: viết `ke_hoach.md`, agent phụ soát kế hoạch. Phiếu "CHỜ DUYỆT KẾ HOẠCH" → commit, push, DỪNG.
- Máy KHÔNG mở được demo (người gác chặn công cụ đọc artifact) — kế hoạch dựa theo mô tả B7 của phiếu.

- 08.12 — agent phụ chỉ đọc soát kế hoạch (4 câu): bắt 1 lỗi lời (Q8a trái B7), 7 ca thiếu, 8 lỗ thiết kế / đường song song (settings.js ghi mọi
  khoá với manage_settings; khách bị xoá hẳn; công tắc tắt nuốt lời rút đồng ý; hàng đợi 200 việc; gửi tiếp sau khởi động lại vượt giờ im lặng / ngày).
  Máy đã kiểm lại bằng code và gộp hết vào `ke_hoach.md` mục 7 + Q9. Chờ chủ quán duyệt.
- 08.12 — chủ quán chuyển bổ sung của chat POS (thư App iPhone + App KH): dạng tin APNs (không badge / content-available, trường riêng ngoài aps),
  không chèn dữ liệu nhạy cảm, câu xin phép một công tắc — ghi vào `ke_hoach.md` mục 8 + 3 ca, 3 đột biến. Vẫn chờ duyệt.
- 08.12 tối — kéo 319718b (tư liệu thư App KH 08.12e, chủ quán duyệt 19:02). VIẾT LẠI `ke_hoach.md` bản 3: hai công tắc (don_hang / uu_dai), hộp tin
  (GET /thong-bao, POST /thong-bao/:id/cham), `mo` mở rộng, trần 2, tiêu đề 40 / nội dung 120; chia đợt 1 (trước 20:00 09.12) / đợt 2 (sau khai trương);
  11 câu hỏi có đề xuất. Lệch thư ghi rõ: mã món / chương trình của POS là chữ thường có `_` (thư ghi chỉ chữ in hoa); POS chưa có "mã giảm giá công khai".
  Vẫn chờ duyệt.
- 08.12 tối — agent phụ soát bản 3: gộp vào `ke_hoach.md` mục 7 (cửa hộp tin trong `server/thong_bao/`, giữ `loai`, Q9 dùng `updated_at` của
  `tb_bat`, phân biệt đang gửi / gửi dở bằng `nhip_luc`, ghép tin đơn theo SĐT hiện tại, chỉ mục + xoá dòng > 30 ngày). Máy đã đọc lại `settings.js:286-292`,
  `xoaTaiKhoan.js:55`. Vẫn chờ duyệt.
- 08.12 tối — kéo 6822f9b (tư liệu chủ quán 19:34). VIẾT LẠI `ke_hoach.md` bản 4: một màn theo demo bản 4 (Gợi ý hôm nay · Sắp gửi · Đã gửi + báo cáo ·
  Tự động; tấm Gửi 2 bước), đếm mở không danh tính / mỗi máy một lần / tách nền tảng, 8 luật cấu trúc (bảng loại tin, thư mục luat/, nhomKhach.js, mo.js,
  kenh/, hangSo.js, 3 bảng số liệu, trường hợp đồng tuỳ chọn). Giữ chia đợt; 12 câu hỏi. Vẫn chờ duyệt.
- 08.12 tối — agent phụ soát bản 4; máy đọc lại `database.js:585`, `thu_HOPDONG_KH.js:427`, `thongTinQuan.js:33-44` rồi gộp vào bản 4:
  - Q9 bỏ cách dùng `updated_at` (mọi lần Lưu đều làm mới mốc, sai dạng giờ) → nhịp ghi lúc công tắc chuyển tắt → bật, lưu trong CSDL;
  - gửi thử chỉ chủ quán + chuẩn hoá SĐT quán;
  - `cham` kiểm công tắc / tuổi tin, % mở chỉ tính chạm từ màn khoá;
  - kiểm lại `mo` lúc gửi; hằng số kênh dời sang `hangSo.js` (tránh `require` vòng);
  - màn đọc số luật / tham số nhóm từ máy chủ; khối Tự động đợt 1 chỉ một dòng;
  - thêm `thu_HOPDONG_KH.js` vào bài cũ phải sửa; thêm 14 ca, 6 đột biến; "lặp lại" ghi vào đợt 2.
  Vẫn chờ duyệt.

## Phiên 10.12 (làm tiếp sau khi chủ quán duyệt kế hoạch)
- Bước 1.1–1.4: nhánh viec/THONG-BAO-KM-1 · cây sạch · HEAD 23ee633 = FETCH_HEAD 23ee633 (không kéo).
- `git log --oneline -3`:
  - 23ee633 PHIEU: THONG-BAO-KM-1 — chủ quán trả lời bổ sung 10.12 16:26
  - cd10160 PHIEU: THONG-BAO-KM-1 — chủ quán duyệt kế hoạch 10.12 (câu 2 làm ô chỉnh + bỏ giới hạn giờ, câu 3 gửi bù trừ ưu đãi đã hết, câu 12 có nút Sửa)
  - 5f039d2 PHIEU: THONG-BAO-KM-1 — B12 ưu đãi chung cho khách chưa đăng nhập (chủ quán 10.12 14:34)
- Ghép main: KHÔNG làm được — `git fetch origin main` bị người gác chặn `[GIT-KEO]`, luật `GIT-LENH` ghi "gộp là việc của chủ quán". Xem Câu hỏi C1.
- Kế hoạch bản 5 (đầu `ke_hoach.md`): gộp trả lời chủ quán 16:10 + bổ sung 16:26 + B8–B12. Làm tiếp bước 1 (máy chủ + hợp đồng), không chờ duyệt lại.

## Câu hỏi
- **C1 (10.12) — nhờ chat ghép main vào nhánh.** Máy không được ghép (người gác `GIT-LENH` / `GIT-KEO`). Việc cần: ghép main 194b4f39
  (XOA-TB-1 v46 + QUAN-TT-2 v47) vào `viec/THONG-BAO-KM-1` rồi push. Máy push sau MỖI commit nên chat ghép lên trên HEAD đã push; máy kéo về bằng
  `git pull --no-rebase --ff-only`. Sau khi ghép máy làm B11 (xoá hộp tin trong đúng chỗ XOA-TB-1 xoá `tb_thiet_bi`) và đánh lại số bước / PHIEN_BAN nếu trùng
  (máy tạm dùng bước 076, hợp đồng v48).
- (cũ, đã được trả lời 10.12)Xem mục "Câu hỏi cho chủ quán" trong `ke_hoach.md` (mỗi câu có đề xuất — bạn chỉ cần trả "đồng ý" hoặc sửa câu nào).

## Phát hiện
- `server/utils/xoaTaiKhoan.js` (ngoài Phạm vi): khách tự xoá tài khoản thì dòng khách được ẩn danh (`phone = 'XOA-<id>'`, dòng 150) nhưng máy nhận
  thông báo trong `tb_thiet_bi` KHÔNG bị gỡ (grep `tb_thiet_bi` chỉ ra 047_thong_bao.js, thongBao.js, backup.js, thietBi.js). Việc này tự chặn ở câu chọn
  người nhận (bỏ khách `XOA-`), nhưng nên gỡ máy ngay lúc xoá ở một việc sau.
- `server/routes/backup.js` (ngoài Phạm vi): bảng mới của việc này nằm ở bước nâng cấp, không ở `database.js` → phép E8 không đòi; xem câu hỏi Q7.
