# DOISOAT-XULY-1 — Đối soát: nút "Đã xử lý" cho tiền về mà không tạo được đơn (+ P25 ví 0đ thừa, + tách ô điểm trừ)

<!-- Chat POS bàn 51 soạn 19.12.2026 04:20. Nguồn: TIEN_DO_POS.json — DOISOAT-XULY-1 ("dòng ĐỎ 'tiền payOS về mà không tạo được đơn' hiện đỏ mãi — P3 phát hiện;
     ô 'điểm trừ' đang gộp trừ do huỷ đơn với đổi quà (doiSoat.js ~118) → tách; chú thích cũ doiSoat.js ~257") và P25 ("Đối soát ví một khách — wallets.js POST
     /:phone/reconcile tạo ví 0đ cho khách chỉ có nợ"). Luật chủ quán: đối soát ngày / tuần / tháng (12.10), mọi việc tiền có nhật ký ai · lúc · lý do, chủ quán + PIN cho
     thao tác tiền (11.11 TIEN-KHOA-2). Số dòng trong ngoặc có thể đã trôi — grep lại (CLAUDE.md §8). Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu
1. Dòng ĐỎ "tiền về mà không tạo được đơn" (payOS / Tingee / SePay — mọi cổng đang có dòng loại này; tiền về muộn đã vào ví khách cũng xét) có nút **"Đã xử lý"**:
   chọn cách đã xử lý (vd đã hoàn cho khách ngoài máy · đã nạp vào tài khoản khách · đã tạo đơn tay · khác) + ghi chú bắt buộc. Chủ quán + PIN (hoặc theo quyền hiện có —
   kế hoạch đề xuất). Sau khi đánh dấu: dòng chuyển xanh / xám "Đã xử lý bởi … lúc … — …", không còn đỏ ở các kỳ sau; KHÔNG xoá / sửa dòng tiền gốc (sổ chỉ thêm).
   Đánh dấu nhầm → có cách mở lại (kế hoạch đề xuất, ghi nhật ký).
2. "Đã nạp vào tài khoản khách" mà máy đã tự cộng ví (tiền về muộn) thì KHÔNG cộng lần hai — nút chỉ ghi nhận. Nếu kế hoạch thấy cần một nút "nạp vào ví" thật → đi đúng đường
   nạp / chỉnh ví có sẵn (một hàm), không viết đường mới.
3. Ô "điểm trừ" ở Đối soát tách hai dòng: trừ do huỷ / hoàn đơn và trừ do đổi quà (tổng không đổi); sửa chú thích cũ sai trong `doiSoat.js`.
4. **P25:** `POST /wallets/:phone/reconcile` (và `reconcile-all`) không tạo ví 0đ cho khách chưa có ví (chỉ có nợ / chưa từng nạp); khách có ví → như cũ.
5. Bất biến / bài Đối soát cũ vẫn xanh; tổng các mục Đối soát không đổi trên dữ liệu cũ.

## Ca thử
Phiên QR tiền về sau khi hết hạn → dòng đỏ → đánh dấu "đã hoàn ngoài máy" đúng PIN → dòng hết đỏ, tiền gốc còn nguyên, nhật ký 1 dòng · sai PIN / thiếu ghi chú / nhân viên → chặn,
không ghi · bấm hai lần → một lần · mở lại → đỏ lại + nhật ký · khách đã được máy tự cộng ví → "đã nạp" không cộng thêm (số dư không đổi) · ô điểm trừ tách đúng số tay (huỷ 5 + đổi quà 20 =
25) · P25: khách chỉ có nợ → reconcile không tạo dòng ví; khách có ví lệch → sửa như cũ · đối soát ngày / tuần / tháng cùng số. Đột biến mỗi vế.

## Phạm vi
- viec/DOISOAT-XULY-1/**
- server/**
- client/src/components/DoiSoat.jsx
- client/src/pages/**
- client/src/utils/**
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/bat_bien.js
- cong_cu/gia_lap/kich_ban.js
- cong_cu/thu_gia_lap.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~600 dòng gồm bài thử).

## Đổi cấu trúc DB
có thể — bước số trống kế tiếp sau 099 (100; trùng lúc gộp thì chat đánh lại).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không xoá / sửa dòng tiền gốc. Không đổi cách tính tổng tiền của Đối soát ngoài phần tách ô điểm trừ. Không đổi /api/kh.


## Chat duyệt kế hoạch f18dbc5e (19.12.2026 08:50, chat POS bàn 51 — luật chủ quán 12.10 đối soát, 11.11 tiền cần PIN chủ quán) — LUẬT

Duyệt mọi phần chọn của kế hoạch + ca + đột biến. Trả lời:
- **Q1 ĐỒNG Ý** — quyền "Chỉnh số dư" (adjust_balance, mặc định chỉ chủ quán) + PIN chủ quán cho cả "Đã xử lý" và "Mở lại"; người khác không thấy nút, gọi thẳng → 403.
- **Q2 ĐỒNG Ý** — không thêm nút nạp; nút chỉ ghi nhận, nạp thật đi màn Nạp tiền sẵn có.
- **Q3 ĐỒNG Ý** — dòng đã xử lý thì chặn "Xác nhận tay → tạo đơn" (409 TIEN_VE_DA_XU_LY); muốn tạo đơn phải "Mở lại" trước. Thêm ca + đột biến.
- **Q4 ĐỒNG Ý** — P25 chỉ bỏ tạo ví 0đ; khách chưa có ví mà sổ lệch thật thì vẫn tạo đúng số.
- **Q5 ĐỒNG Ý** — để nguyên dòng "phiên ghi tiền vượt số khoản thật".
- Dòng đã xử lý KHÔNG còn tính ĐỎ ở MỌI nơi đọc nhóm ĐỎ của Đối soát qua cùng một vị từ (KHOIPHUC-1b sẽ dùng chung danh sách phép ĐỎ cho khôi phục — đừng viết điều kiện riêng).
- Nhánh viết từ main 257240eb; main đã có DONVI-1a (d8cac8c4) — máy cứ làm, chat ghép lúc gộp. Bước nâng cấp 100.

Máy chạy tiếp `/lam-viec DOISOAT-XULY-1 tiep`.

- Bổ sung (19.12 12:25, chat): thêm `cong_cu/gia_lap/kich_ban.js` vào Phạm vi — KB26 đổi điều kiện thành "khách nợ chưa có ví → trả 200 và KHÔNG tạo ví" theo hành vi P25 đã duyệt (Q4).
