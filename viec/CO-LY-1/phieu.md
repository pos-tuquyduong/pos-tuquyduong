# CO-LY-1 — Cỡ ly (Thường · Lớn …): mỗi món bán nhiều cỡ, giá riêng từng cỡ, trừ kho theo hệ số, chọn một chạm ở quầy, App đặt theo cỡ

<!-- Phiếu chat POS bàn 50, 11.12.2026 12:40. Chủ quán đề nghị 11:57, trả lời demo 12:28 (https://claude.ai/artifact/5h54RfbWYb2SpTpVuJPo5t):
     Q1 chủ quán tự đặt danh sách cỡ, mặc định Thường + Lớn, từng món chọn cỡ bán · Q2 giá riêng từng cỡ từng món · Q3 kho: một hệ số cho từng món
     (vd Lớn = 1,4 × công thức) · Q4 quầy: thẻ món có nút M / L, bấm là vào giỏ (một chạm) — chủ quán ĐỒNG Ý SỬA BẢN MẪU cho việc này ·
     Q10 làm NGAY trước khai trương (T2 14.12; hết gộp tính năng 20:00 T7 12.12).
     Việc TIỀN (giá bán, kho) → "Chờ duyệt kế hoạch": máy viết ke_hoach.md rồi DỪNG; CHAT duyệt (chủ quán đã chốt thiết kế qua demo) — máy chỉ
     chờ chủ quán ở câu MỚI chưa có trong phiếu. Hạn: cổng ĐẠT trước 15:00 T7 12.12.
     Chạy SONG SONG với GIAM-DOT-1 (giảm giá theo đợt) — việc kia tính trên ĐƠN GIÁ của dòng; việc này quyết đơn giá theo cỡ. Không đụng phần của nhau. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md` (liệt kê MỌI đường tạo đơn / in / kho / App bị đụng, mỗi chỗ một dòng file:dòng), push, DỪNG. Chat duyệt.

## Mục tiêu
Quầy và App bán một món ở nhiều cỡ ly (mặc định Thường và Lớn), mỗi cỡ một giá do chủ quán nhập. Máy chủ tự tra giá theo (món, cỡ). Kho trừ nguyên
liệu theo công thức nhân hệ số của cỡ. Bill, tem và màn khách ghi rõ cỡ.

## Nghiệm thu
- **A · Danh sách cỡ là DỮ LIỆU** (Cài đặt › Cỡ ly, chỉ chủ quán ghi): bước nâng cấp mới (số TẠM — chat đánh lại lúc gộp; main có tới 078) tạo bảng cỡ
  (ma, ten ≤ 20, ten_ngan ≤ 3 cho nút / bill — vd "M" / "L", he_so_mac_dinh, thu_tu, hien) + gieo **Thường (M, hệ số 1)** và **Lớn (L, hệ số 1,4)**.
  Thêm / sửa tên / thứ tự / ẩn. Cỡ đang có món dùng thì KHÔNG xoá được (gợi ý ẩn).
- **B · Từng món** (trang món, cùng đường lưu giá món đang có — không mở đường ghi thứ hai): ô "Món này bán nhiều cỡ"; bảng cỡ: tích cỡ được bán, giá
  riêng, hệ số nguyên liệu (mặc định lấy của cỡ). **Dữ liệu cũ:** món chưa bật = một giá như hôm nay; `pos_products.price` LUÔN = giá cỡ Thường
  (mọi chỗ đang đọc `price` — App cũ, báo cáo, Giờ vàng — vẫn đúng). Giá không phải số nguyên > 0 → 400 (mã lỗi dùng chung có sẵn nếu có).
- **C · Máy chủ tự tra giá theo (món, cỡ)** ở MỌI đường tạo đơn (quầy, tính thử, phiên chuyển khoản, đơn App) — một hàm chung trong `server/utils/`;
  không tin giá màn gửi (CLAUDE.md §5.1). Dòng đơn ghi cỡ (mã + tên chụp lúc bán). Không gửi cỡ → cỡ Thường (App cũ, màn cũ). Gửi cỡ món không bán →
  400 mã mới (vd `CO_KHONG_BAN`). Hạng thẻ, mã giảm, voucher, điểm: tính trên đơn giá của cỡ khách chọn — KHÔNG chép công thức, gọi hàm sẵn có.
- **D · Giờ vàng với nhiều cỡ (đề xuất của chat — ghi Phát hiện nếu thấy không ổn):** Giờ vàng giảm % → áp % cho mọi cỡ. Giờ vàng "đặt giá còn lại"
  → cỡ Thường = giá Giờ vàng; cỡ khác = giá Giờ vàng + (giá cỡ đó − giá Thường) (giữ chênh lệch). **Gói trả trước / lấy từ gói:** chỉ cỡ Thường
  (cỡ khác bán như món thường). Quà đổi điểm / chương trình miễn món: theo luật đang có, trần tính trên cỡ khách chọn. Đụng chỗ nào khác chưa
  rõ → liệt kê trong kế hoạch, đề xuất cách an toàn nhất.
- **E · Kho:** bán 1 ly cỡ X trừ = công thức món × hệ số cỡ X của món (đường trừ kho lúc bán `server/kho/banHang.js` truKhoDon + kiểm đủ hàng /
  giữ hàng — MỌI đường cùng một hàm). Làm tròn theo luật đơn vị kho đang có. Hoàn / huỷ trả kho đúng lượng đã trừ (rà K4 đường huỷ).
- **F · In:** bill dòng "Tên món (L)" (dùng `ten_ngan`); tem ly "TÊN MÓN · LỚN"; phiếu pha chế ghi cỡ to rõ. Màn khách hiện cỡ. In lại giữ đúng cỡ.
- **G · Quầy — bản mẫu TRƯỚC (CLAUDE.md §9, chủ quán đã đồng ý):** món nhiều cỡ: thẻ món có hàng nút theo cỡ đang bán ("M 35k · L 45k"), bấm là
  vào giỏ một chạm; món một cỡ giữ nguyên như nay. Giỏ / bill tạm: hai cỡ cùng món là HAI dòng. Sửa `ban_mau_pos/ban_mau_pos.html` + DAC_TA.md +
  phép mới; `bash ban_mau_pos/chay_thu.sh` ĐẠT, số phép không giảm; rồi mới sửa màn thật (`client/src/pages/BanHang/`). Vừa điện thoại 360 px.
- **H · App / web:** `GET /api/kh/menu` mỗi món thêm `co[] { ma, ten, ten_ngan, gia, gia_hang[] }` (món một cỡ → mảng 1 phần tử hoặc `null` — máy chọn,
  ghi hợp đồng); giữ `gia`, `gia_hang` cũ = cỡ Thường. Đặt đơn / báo giá nhận `co` mỗi dòng. Hợp đồng `HOP_DONG_API_KH.md` (PHIEN_BAN TẠM, ghi chú,
  khối máy đọc, nhật ký, mã lỗi mới) + `cong_cu/thu_HOPDONG_KH.js`.
- **I · Bài thử** (đỏ trên gốc): giá theo cỡ ở mọi đường tạo đơn · client gửi giá sai → máy chủ bỏ qua · cỡ không bán → 400 · không gửi cỡ → Thường ·
  hạng % trên giá L · Giờ vàng % và giá cố định với L · gói chỉ cỡ Thường · kho trừ × 1,4 (ca số lẻ, so SỐ TÍNH TAY) · huỷ trả đúng · bill / tem có cỡ ·
  App đặt L. Đột biến VS-/BV- cho mỗi chỗ chặn và mỗi phép tính (K3). Ca K5: món cũ không bật cỡ bán như cũ; đơn cũ không cột cỡ in lại được.
- **J · Đối soát (LUAT §5):** báo cáo bán theo món đang có tách được theo cỡ (hoặc ghi rõ cộng chung) — không lệch tổng tiền.
- **K · Thử tay cho chủ quán:** Cài đặt › Cỡ ly thấy Thường / Lớn · món Trà bật 2 cỡ, L 45.000 · Bán hàng bấm "L" → giỏ có "Trà (L) 45.000" · In → bill có (L).

## KHÔNG làm
- Không giảm giá theo đợt (việc GIAM-DOT-1). Không sửa App KH (chat gửi thư). Không đổi luật hạng / mã / voucher.

## Phạm vi
- viec/CO-LY-1/**
- server/nang_cap/**
- server/utils/**
- server/routes/**
- server/kho/**
- server/database.js
- client/src/**
- client/dist/**
- ban_mau_pos/**
- tram_in/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**

## Ngân sách
~600 dòng code + ~500 dòng thử. **Phương án đơn giản nhất đã xét:** coi cỡ Lớn là một món riêng ("Trà Tứ Quý L") — không cần code, nhưng kho phải
nhập hai công thức, menu App dài gấp đôi, Giờ vàng / nhãn / đợt giảm phải chọn hai lần → chủ quán đã chọn cỡ thật (Q1–Q4).

## Đổi cấu trúc DB
có — THÊM bảng cỡ, bảng (món, cỡ, giá, hệ số), cột cỡ ở dòng đơn. Không xoá, không đổi tên.

## Thư viện mới
không

## Soát bảo mật
có — đụng giá và đường tạo đơn (khách App gửi cỡ). `/soat-bao-mat` trước khi báo xong.

## Model
Opus 5.5 · High

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa phần giảm theo đợt của GIAM-DOT-1.

## Chat duyệt kế hoạch (11.12.2026 13:58, chat POS bàn 50 — chủ quán đã chốt thiết kế qua demo 12:28)
**DUYỆT** `ke_hoach.md` (ngân sách ~640 dòng chấp nhận). Câu §9: 1 ĐỒNG Ý (món làm sẵn cũng × hệ số; muốn 1 phần thì đặt hệ số = 1) · 2 ĐỒNG Ý (Thường luôn bán)
· 3 ĐỒNG Ý (hệ số nguyên liệu chỉ chủ quán; giá cỡ theo quyền sửa giá món) · 4 ĐỒNG Ý (`co: null` cho món một cỡ). Phát hiện §0.4 (Giờ vàng chỉ có %) — đúng,
nhánh "giá còn lại" của mục D không làm. Số bước / PHIEN_BAN là TẠM — chat đánh lại lúc gộp. GIAM-DOT-1 chạy song song (đợt tính trên `unit_price`).
Làm tiếp tới hết, cổng ĐẠT trước 15:00 T7 12.12.
