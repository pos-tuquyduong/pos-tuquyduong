# MANKHACH-2c — Khách nhập PIN trên màn khách (thay xoay máy quầy)

<!-- Chat POS bàn 51 soạn 19.12.2026 04:30. Tách từ MANKHACH-2b (chat duyệt 18.12 09:35, Q2: E1 — "PIN trên màn khách tách việc MANKHACH-2c, soát bảo mật riêng").
     Phương án gốc ở viec/MANKHACH-2b/ke_hoach.md Phần E (PA E2): màn khách vẽ bàn phím, `POST /man-khach/pin` (khoá màn, nhịp chạm), máy chủ giữ PIN trong bộ nhớ MỘT lần / 60 s
     theo quầy, quầy lấy về rồi gửi kèm `taoPhien` như hôm nay (KHÔNG đổi `giuCho` kiểm PIN). Luật: màn khách không bao giờ lộ số dư (01.11); trước PIN không hiện số trừ tài khoản
     (MANKHACH-2b Q5 b); PIN khách giới hạn số lần sai như hiện có. Việc BẢO MẬT (đường đi của một bí mật) → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Sau khai trương cũng được. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu
1. Quầy chọn "Trừ tài khoản" (hoặc bước nào hiện đang hỏi PIN khách ở máy quầy) khi có màn khách đang ghép → màn khách hiện bàn phím PIN + "Mời quý khách nhập PIN"; máy quầy hiện
   "Đang chờ khách nhập PIN trên màn khách" + nút "Nhập trên máy này" (đường cũ vẫn còn — màn khách mất mạng / không ghép thì quầy nhập như hôm nay).
2. PIN đi màn khách → máy chủ → quầy: chỉ giữ trong bộ nhớ máy chủ, MỘT lần dùng, hết hạn ngắn (đề xuất 60 s), gắn đúng quầy + đúng phiên thu; không ghi CSDL, không ghi log,
   không trả ra ở `trang-thai` / màn khách / quầy khác. Kiểm PIN vẫn ở đúng chỗ hiện có (một hàm), cùng giới hạn sai.
3. Bàn phím màn khách: số xáo trộn hay cố định (kế hoạch đề xuất, nêu lý do), ẩn số đã gõ, nút Xoá / Huỷ; huỷ → quầy về bước chọn cách trả.
4. Sau PIN đúng: màn khách hiện như MANKHACH-2b đã chốt (số trừ chỉ hiện ở "Cảm ơn" sau chốt).
5. Bản mẫu `ban_mau_pos/`: nếu đổi màn Bán hàng (dòng "Đang chờ khách nhập PIN") → kế hoạch nêu, sửa bản mẫu trước theo luật CLAUDE.md §9 (chat duyệt thay theo luật đã có 18.12 Q4
   "thêm khung Màn khách trong bản mẫu theo demo đã duyệt"), số phép bản mẫu không giảm.

## Ca thử (bảo mật)
Khoá màn sai → 401 · màn khách quầy A gửi PIN cho phiên quầy B → không nhận · PIN lấy 2 lần → lần 2 không có · quá 60 s → mất · PIN không xuất hiện trong mọi câu trả lời
`/man-khach/*`, `/quay/*`, log · sai PIN đếm chung giới hạn với đường quầy · khách không tài khoản / ví không đủ → như hôm nay · màn khách mất kết nối → quầy nhập tay được (K5).
Đột biến mỗi vế.

## Phạm vi
- viec/MANKHACH-2c/**
- server/**
- client/src/pages/**
- client/src/components/**
- client/src/utils/**
- client/dist/**
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/chay_thu.sh
- ban_mau_pos/thu/thu_mankhach.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~600 dòng gồm bài thử).

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không lưu PIN ở đâu ngoài bộ nhớ một lần. Không đổi luật kiểm PIN / số lần sai. Không đổi /api/kh.


## Chat duyệt kế hoạch 53a4f98e (19.12.2026 08:50, chat POS bàn 51 — luật 01.11 màn khách không lộ số dư, MANKHACH-2b Q5 b) — LUẬT

Duyệt kế hoạch (PIN giữ trong bộ nhớ máy chủ một lần / 60 s theo quầy, quầy lấy về gửi taoPhien như cũ; kiểm PIN và số lần sai giữ nguyên chỗ). Trả lời:
- **Q1 ĐỒNG Ý** bàn phím cố định 1–9, 0.
- **Q2 ĐỒNG Ý** đặt PIN lần đầu vẫn ở máy quầy.
- **Q3 ĐỒNG Ý** "Mời nhập PIN tài khoản mẹ", không tên ai.
- **Q4 ĐỒNG Ý** nút "Xác nhận" khi đủ 4 số, không tự gửi.
- **Q5 ĐỒNG Ý** để sau (Đổi quà ở màn Khách hàng giữ xoay máy quầy) — ghi Phát hiện.
- Nhánh viết từ main 257240eb; main đã có DONVI-1a (d8cac8c4) — chat ghép lúc gộp.

Máy chạy tiếp `/lam-viec MANKHACH-2c tiep`.
- Bổ sung (08:55): thêm `ban_mau_pos/thu/thu_mankhach.js` vào Phạm vi theo xin của máy (phép kiểm khung Màn khách của bản mẫu — MANKHACH-2b cũng sửa file này).
