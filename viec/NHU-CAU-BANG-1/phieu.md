# NHU-CAU-BANG-1 — Bảng "Gắn nhu cầu cho món": tiêu đề / cột tên dính, ô sát tên, lọc nhóm, xếp, "chỉ món chưa gắn"

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 11:55 (main f17fa62e). Việc THƯỜNG (giao diện một màn, không đổi máy chủ / dữ liệu) → chạy thẳng.
     Chủ quán 08.12 10:32 (ảnh Cài đặt › App khách hàng, settings?the=appKh): "phía trên thì còn biết để tích nhưng kéo xuống dưới rồi thì không còn nhìn thấy nhóm nào để tích.
     Cũng nên sort được danh sách theo nhóm, theo tên v.v." Chat làm bản demo bấm thử được — Design artifact https://claude.ai/artifact/3DjUJkymeDAc2cTLm5DDnA (slug 11f96049-4614-4cbf-b168-40e66903a64b,
     tệp project/Main.dc.html) — chủ quán 11:53 "ok nhu cầu". CHÉP HÀNH VI của bản demo (dữ liệu demo là giả).
     CHAT ĐÃ ĐỌC (main f17fa62e):
     - client/src/pages/CaiDat/NhuCau.jsx (195 dòng): bảng tick ~dòng 83–95 (`cot` = nhu cầu đã lưu, `ncCua`, `monDoi`, `tick`, `luuBang`), dsMon chỉ lọc tìm + xếp đang bán trước (dòng 95);
       vẽ ~dòng 158–194 (`.nc-bang` > `.nc-dau` + `.nc-hang` dạng grid).
     - client/src/index.css:1073–1086: `.nc-bang{overflow-x:auto}`; `.nc-dau,.nc-hang{grid-template-columns:minmax(140px,1fr) repeat(var(--so-cot),68px)}` → cột tên giãn hết bề ngang, ô bị đẩy sát
       mép phải; tiêu đề không dính; điện thoại ẩn `.nc-dau` và hiện `.nc-nhan` trong ô (dòng ~1084–1086) — GIỮ cách điện thoại đang có nếu vẫn hợp, ghi lý do nếu đổi.
     - Máy chủ GET /products/nhu-cau (server/utils/nhuCau.js:52–55) trả món có `category` (mã nhóm), chưa có TÊN nhóm. Tên + thứ tự nhóm: GET /products/nhom (dùng ở Kho/DanhSachMon.jsx:39)
       hoặc nguồn nhóm mà màn Kho dùng — máy đọc và chọn MỘT nguồn có sẵn, KHÔNG đổi máy chủ.
     - ANH-XEM-1 (đang chạy) cũng sửa NhuCau.jsx (phần ảnh nhu cầu, ~dòng 130–150) → việc này gộp SAU ANH-XEM-1; chỉ sửa phần bảng tick, không đụng phần ảnh. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 **Khung cuộn riêng** cho bảng (cao vừa màn, vd tối đa ~65vh, cuộn trong khung) — hàng tiêu đề nhu cầu **dính trên** (`position: sticky; top: 0`), cột tên món **dính trái**
  (`left: 0`), ô góc dính cả hai. Kéo xuống cuối vẫn thấy tên nhu cầu; cuộn ngang vẫn thấy tên món.
- A2 **Ô sát tên món**: cột tên rộng theo nội dung (vd tối đa ~320 px, chữ dài xuống dòng), các ô nhu cầu đứng ngay sau — không còn khoảng trống giữa.
- A3 **Tô hàng–cột**: trỏ chuột / chạm vào một ô → hàng món đó + cột nhu cầu đó tô nhạt (tên món đậm, tiêu đề cột đổi màu). Không đổi dữ liệu.
- A4 Mỗi tiêu đề cột hiện **số món đã gắn** nhu cầu đó (tính cả thay đổi chưa lưu), vd "Ngủ ngon · 6 món".
- A5 Dòng công cụ: **Tìm món** (như cũ) · **Nhóm** (Tất cả nhóm / từng nhóm, tên + thứ tự nhóm thật) · **Xếp**: Theo nhóm (MẶC ĐỊNH — mỗi nhóm một dòng tiêu đề "Tên nhóm · n món",
  trong nhóm món đang bán trước) / Tên A–Z (so tiếng Việt) / Ít nhu cầu trước / Đang bán trước · ô tích **"Chỉ món chưa gắn nhu cầu"** · dòng "Đang hiện x / y món". Xếp khác "Theo nhóm"
  → tên nhóm hiện nhỏ cạnh tên món. Món đã ẩn vẫn mờ + chữ "đã ẩn" như bản demo.
- A6 Lưu như cũ: chấm vàng món chưa lưu, nút "Lưu (n món)" / "Bỏ thay đổi" (không đổi `luuBang`, không đổi máy chủ). Lọc / xếp KHÔNG làm mất thay đổi chưa lưu của món đang bị lọc khỏi
  danh sách (vẫn đếm trong "Lưu (n món)").
- A7 Điện thoại (390 px): bảng cuộn ngang trong khung, cột tên dính trái; dòng công cụ xuống dòng; ô bấm ≥ 40 px.
- A8 Bài thử ĐỎ trên gốc (dựng NhuCau thật bằng bundle như bài hiện có — tìm `cong_cu/thu_NHUCAU*.js`, mở rộng hoặc bài mới `cong_cu/thu_NHUCAUBANG1.js`): xếp từng kiểu đúng thứ tự
  (ca hai món cùng số nhu cầu → theo tên; ca món ẩn); lọc nhóm; "chỉ món chưa gắn" (ca món có thay đổi chưa lưu làm nó hết / có nhu cầu); dòng tiêu đề nhóm chỉ khi xếp Theo nhóm và đúng số;
  số món mỗi cột; thay đổi chưa lưu còn sau khi lọc / đổi xếp và vẫn gửi đủ khi Lưu; CSS dính có mặt trên đúng phần tử (kiểm thuộc tính tính được, không dò chuỗi). Đột biến từng vế.
  `npm test`, build dist, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A9 Thử tay (chủ quán): Cài đặt › App khách hàng › Gắn nhu cầu cho món → kéo xuống cuối, vẫn thấy tên nhu cầu; chọn Xếp "Ít nhu cầu trước"; tích "Chỉ món chưa gắn nhu cầu".

## KHÔNG làm
- Không đổi máy chủ, cách lưu, phần danh sách nhu cầu / ảnh nhu cầu phía trên, thẻ ⓘ ở quầy, App KH.

## Phạm vi
- viec/NHU-CAU-BANG-1/**
- client/src/pages/CaiDat/NhuCau.jsx
- client/src/pages/CaiDat/nhuCau*.js
- client/src/index.css
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~120 dòng code + ~200 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
