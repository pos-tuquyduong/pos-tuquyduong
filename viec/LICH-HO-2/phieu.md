# LICH-HO-2 — Lịch chuyển hộ gọn: giờ + thứ trong tuần, thêm ngày cụ thể

<!-- Chat POS bàn 53, 26.12.2026. Chủ quán duyệt 17:15: "5a: Được, chọn theo thứ như vậy" + "Có thêm tuỳ chọn ngày cụ thể". Lời trước (14:21): "vì chỉ có 2 hộ nên chỉ cần có giờ và có ngày.
     Không cần phải cài giờ 2 hộ cho phức tạp." Model: **Opus** (hộ của đơn là chuyện tiền). CHẠY THẲNG tới hết. -->

**Đọc trước:** `server/ho/tinh.js`, `duLieu.js`, `duong.js`, `client/src/pages/CaiDat/HoKinhDoanh.jsx`, `cong_cu/thu_DONVI1a.js`. **Bản đã duyệt:** `viec/LICH-HO-2/ban_duyet.html` — chép hành vi, bố cục, câu chữ; không chép mã.

## Việc
1. **Màn (chỉ khi quán có ĐÚNG hai hộ đang dùng):** thay phần "Lịch chuyển hộ theo giờ" bằng bản đã duyệt: khối "Đang bán bằng …" + nút "Đổi ngay sang <hộ kia>"; "Lịch bán bằng <hộ 2>": Từ · Đến · bảy nút thứ T2…CN; một câu đọc lại
   ("**T2 đến T6**, từ **12:00** đến **19:00** bán bằng **Sami 15**. Giờ còn lại bán bằng **Tứ Quý Đường**."); một nút Lưu lịch. Tên hộ đọc từ dữ liệu, không viết cứng.
2. **Ngày cụ thể** (dưới bảy nút thứ): nút "＋ Thêm ngày cụ thể" → chọn ngày + chọn một trong hai: "Bán bằng <hộ 2>" kèm giờ Từ – Đến (điền sẵn giờ của lịch tuần), hoặc "Cả ngày bán bằng <hộ 1>". Danh sách ngày sắp theo ngày,
   mỗi dòng một câu ("T4 30/12: 08:00–22:00 bán bằng Sami 15") + nút Bỏ. **Ngày cụ thể THẮNG lịch theo thứ của ngày đó.** Ngày đã qua tự ẩn khỏi màn và bị dọn ở lần lưu kế tiếp. Một ngày chỉ một dòng; tối đa 60 ngày.
3. **Máy chủ:** mở rộng khung `ho_lich` hiện có, không thêm khoá thứ hai: khung có thể kèm `thu` (mảng 1–7, 1 = thứ Hai) hoặc `ngay` (`YYYY-MM-DD`, có thể mang `nghi: true` = cả ngày hộ mặc định).
   Khung không có `thu` lẫn `ngay` = mọi ngày, **chạy y như hôm nay**. Một chỗ duy nhất đổi lịch thành "các khung của ngày D" rồi `hoTheoGio`, `hanDoiTay` dùng lại phép cũ. Thứ của ngày tính từ chuỗi ngày giờ Việt Nam, không theo múi giờ máy (Render chạy UTC).
   `kiemLich`: luật nối liền / không chồng xét TRONG từng ngày; `thu` rỗng, trùng, ngoài 1–7, `ngay` sai dạng / không có thật (30/02) / trùng → 400 `LICH_HO_SAI` lời dễ hiểu.
4. **Quán có 3 hộ trở lên, hoặc lịch cũ mà màn gọn không diễn tả được** (nhiều khung, hộ mặc định khác hộ 1): giữ màn đang có, không làm mất lịch đã cài. Lịch cũ một khung của hộ 2, mặc định hộ 1 → mở ở màn gọn, đủ bảy thứ.
5. "Đổi ngay" giữ luật hôm nay (PIN, hết khung tự về lịch, ngoài khung → đầu khung kế HÔM NAY, không có thì hết ngày) — tính trên khung của ngày đó.
6. Nhật ký Cài đặt, sao lưu / khôi phục, `/api/kh`: không đổi dạng. Lịch cũ trong file sao lưu khôi phục được.

## Nghiệm thu
- Ca bắt buộc: đúng ranh "Từ" và "Đến"; Chủ nhật 23:59 → thứ Hai 00:00; ngày cụ thể thắng thứ; ngày `nghi`; đổi tay trong và ngoài khung ở ngày thường / ngày cụ thể; QR tạo trước giờ chuyển, tiền về sau (đơn giữ hộ của phiên);
  lịch v1 không `thu` ra cùng kết quả từng phút cả tuần (so với hàm cũ); chạy với `TZ=UTC` và `TZ=Asia/Ho_Chi_Minh` ra như nhau.
- Đỏ trên gốc → xanh, đột biến VS- + BV- có đối chứng. `npm test -- --day-du`, `node tu_chay/cong.js chay` ĐẠT.
- Ảnh màn thật 390 + 1024: lịch tuần, thêm ngày cụ thể, danh sách ngày, quán một hộ → `viec/LICH-HO-2/anh/` + mục `## Ảnh để chủ quán chốt`.

## Phạm vi
- viec/LICH-HO-2/**
- server/ho/**
- client/src/pages/CaiDat/HoKinhDoanh.jsx
- client/src/pages/CaiDat/LichHo.jsx
- client/src/utils/lichHo.js
- client/dist/**
- cong_cu/thu_LICHHO2.js
- cong_cu/thu_DONVI1a.js
- cong_cu/thu_DOCBAOCAO1.js
- kiem_tra_truoc_khi_giao.js

## Việc song song
KHACH-TQ-1 (tab Khách), COMBO-1b (màn quầy) — không trùng file nguồn. DONVI-1b mở SAU khi việc này gộp (cùng `server/ho`, màn Hộ).

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đổi luật PIN / quyền. Không đổi hộ của đơn, phiên đã tạo. Không đụng cổng thanh toán.
- Chỉ push `git push -u origin viec/LICH-HO-2`. Không đụng `main`, không merge, không tạo PR.
