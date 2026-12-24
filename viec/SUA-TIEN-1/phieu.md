# SUA-TIEN-1 — Sửa 5 chỗ lệch tiền do bản đồ số tiền (KHOP-TIEN-1) tìm ra: két đơn thử, báo cáo ngày, dòng món App, giờ chốt hạng / mã, làm tròn giá hạng

<!-- Chat POS bàn 52 soạn 22.12.2026. Nguồn: `viec/KHOP-TIEN-1/ban_do_so_tien.md` mục 5 (nhánh viec/KHOP-TIEN-1, commit 2cab3f78) — đọc bản đó, KHÔNG tin số dòng ở
     đây (code đã có thể trôi — grep lại). Chủ quán 22.12 19:21: "KHOP: 1B 2–6 đồng ý" → Q1 = B: mở việc riêng sửa các lệch thật, không dùng danh sách "đã biết";
     Q2: giảm hạng làm tròn theo DÒNG, mọi phép % làm tròn nửa lên tới 1đ.
     Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi. Model: **Opus**. Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

## Năm chỗ phải sửa (mỗi chỗ: XÁC NHẬN lỗi bằng bài thử ĐỎ trên gốc trước — bản đồ ghi một số chỗ là "suy luận từ code")
| # | Chỗ | Đúng phải là (luật) |
|---|---|---|
| P1 | Két **đơn thử** (`server/utils/donThu.js` tiền mặt theo ngày) cộng MỌI dòng nạp tiền mặt, trong khi Đối soát (`doiSoat.js`) chỉ cộng dòng nạp không gắn đơn → đơn gói nạp trả tiền mặt bị đếm hai lần khi đánh dấu đơn thử | két đơn thử = đúng công thức két của Đối soát — **gọi chung một hàm** (LUAT §2 "một quy tắc — một hàm"), không chép |
| P2 | Báo cáo ngày (`server/routes/reports.js`): cột "Tiền mặt" chưa cộng `lam_tron`; không có cột ví mẹ → Σ các cách trả ≠ doanh thu | tiền mặt thực thu (gồm làm tròn) như "Thực thu"; thêm cột ví mẹ (hoặc gộp vào "Trừ tài khoản" — kế hoạch đề xuất, chủ quán duyệt); Σ các cột cách trả = doanh thu của ngày |
| P3 | App `GET /api/kh/don/:ma` `mon[]` (`server/utils/donApp.js`): `don_gia` lấy giá sau giảm nhưng `thanh_tien` = giá GỐC × SL; đơn chưa trả thì `don_gia` = giá gốc | một nghĩa cho mọi trạng thái đơn: `don_gia × so_luong = thanh_tien` (kế hoạch chọn cặp giá gốc hay giá sau giảm + có cần trường thêm); đổi cửa `/api/kh` → CÙNG PR sửa `HOP_DONG_API_KH.md` + tăng `PHIEN_BAN` + nhật ký + 3 bài khoá PHIEN_BAN + `thu_app_kh.md` (thư App KH) |
| P10 | Phiên thu QR: Giờ vàng / đợt / voucher chốt theo giờ TẠO phiên, nhưng **hạng** và **hạn mã** tính theo giờ CHỐT → hạng / mã hết hạn giữa lúc tạo QR và lúc tiền về: tổng lệch → phiên lỗi → tiền vào ví thay vì ra đơn | mọi ưu đãi của một phiên chốt theo CÙNG một mốc: giờ tạo phiên (khách thấy giá nào trên QR thì trả đúng giá đó) |
| P4 | Giá hạng làm tròn hai kiểu: giảm theo DÒNG (`tier_discount`) và giá theo LY (`tier_unit_price`, nơi điểm / hoàn / bill đọc) → lệch 1đ ở giá lẻ (38.250đ × 7 %) | **theo DÒNG** (chủ quán 22.12), làm tròn nửa lên tới 1đ; mọi nơi đọc giá hạng của dòng ra CÙNG số; dữ liệu cũ đã lưu giữ nguyên (không sửa đơn cũ — LUAT §6.6) |

## Nghiệm thu
- Mỗi chỗ: bài thử ĐỎ trên gốc đúng câu kết luận → XANH sau vá; đột biến đưa đúng lỗi cũ trở lại → BẮT; có đối chứng (K3).
- K4: grep mọi chỗ cùng khuôn (két: mọi nơi tính tiền mặt theo ngày; báo cáo: mọi báo cáo cộng cách trả; `don_gia`/`thanh_tien`: mọi đầu ra `/api/kh` có dòng món;
  giờ chốt: mọi ưu đãi đọc "bây giờ" trong đường chốt phiên — quầy, App, tiền về muộn; giá hạng: mọi nơi đọc `tier_unit_price`).
- K5: luồng hợp lệ không đổi số — đơn không giảm, đơn tiền mặt không lẻ, đơn không ví mẹ, phiên chốt ngay (không hết hạn giữa chừng), dữ liệu cũ trên production đọc ra như cũ.
- Sau khi gộp: tầng nhanh của KHOP-TIEN-1 (`node cong_cu/khop/chay.js`) xanh ở 5 chỗ này (nếu KHOP-TIEN-1 đã gộp trước; chưa thì ghi CHƯA KIỂM).
- `npm test`, `--day-du`, cổng xanh. Màn: ghi 1–3 thao tác chủ quán thử tay (báo cáo ngày, bill App).

## Bảng tình huống lỗi phải giả lập (tối thiểu — kế hoạch thêm)
| Tình huống | Phải đúng |
|---|---|
| Gói nạp trả tiền mặt rồi đánh dấu đơn thử | két trừ đúng một lần |
| Ngày có đơn tiền mặt lẻ (tròn lên / xuống) + đơn ví mẹ + đơn hoàn | Σ cột cách trả = doanh thu; khớp Đối soát |
| Đơn App có Giờ vàng + hạng + topping, xem trước và sau khi trả | `don_gia × so_luong = thanh_tien` mọi dòng, cả hai trạng thái |
| Hạng hết hạn / mã hết hạn / Giờ vàng hết giữa tạo QR và tiền về | đơn ra đúng giá trên QR, không thành phiên lỗi |
| 3 ly giá lẻ 38.250đ hạng 7 % | giảm theo dòng 8.033đ (tính tay: 3 × 38.250 = 114.750; × 7 % = 8.032,5 → 8.033) ở MỌI nơi |
| Hoàn một phần đơn có giá hạng lẻ | số hoàn / điểm thu lại theo cùng giá dòng |

## Phạm vi
- viec/SUA-TIEN-1/**
- server/utils/**  (chỉ khi gom về hàm chung — ghi rõ trong kế hoạch; donThu.js, doiSoat.js, donApp.js, uuDai.js, giaHang.js nằm ở đây)
- server/routes/orders.js
- server/routes/reports.js
- client/src/pages/Reports.jsx  (cột báo cáo)
- client/src/pages/BanHang/tinh.js  (Q7 — chỉ giá xem trước theo C1)
- client/src/utils/gioVang.js  (Q7 — chỉ Giờ vàng % theo C1)
- client/dist/**  (build)
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js  (bài mới thu_SUATIEN1.js + bài cũ phải đổi vì hành vi được duyệt đổi — LUAT §6.8)
- kiem_tra_truoc_khi_giao.js  (CHỈ THÊM đăng ký bài mới)

- cong_cu/khop/bang_noi.js  (chat ghép main 24.12 — CHỈ xếp 2 ô mới của báo cáo ngày, LUAT §6.7)
- cong_cu/thu_KHOPTIEN2.js  (chat ghép main 24.12 — CHỈ số đếm W15 của "báo cáo ngày", LUAT §6.7)
- client/src/pages/ManKhach/ManThu.jsx  (chat ghép main 25.12 — CHỈ số điểm qua dinhDangSo, LOI-NHO-1 C5 bắt sau khi MANKHACH-3 gộp)
- client/src/pages/ManKhach/ManChonVoucher.jsx  (chat ghép main 25.12 — CHỈ số điểm qua dinhDangSo, LOI-NHO-1 C5 bắt sau khi MANKHACH-3 gộp)
## Ngân sách
~150–300 dòng code + bài thử. Phương án đơn giản nhất: gom về hàm chung có sẵn, không viết công thức mới.

## Đổi cấu trúc DB
không (nếu P2 cần cột mới trong báo cáo thì chỉ là cột hiển thị, không đổi bảng)

## Thư viện mới
không

## Soát bảo mật
có — `/api/kh/don/:ma` vẫn chỉ trả đơn của chính khách (lấy khách từ token).

## Cấm
- KHÔNG sửa / nới phép kiểm có sẵn (K8). KHÔNG sửa `tu_chay/`, `.claude/`, `.github/`, `LUAT_XAY_APP.md`, `CLAUDE.md`, `QUYET_DINH_CHU_QUAN.md`, `cong_cu/khop/**`.
- KHÔNG sửa đơn cũ đã lưu trên production.
- Chỉ push `git push -u origin viec/SUA-TIEN-1`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán trả lời — 23.12.2026
Nguyên văn 07:55: "SUA: Q1–Q3 đồng ý Q4 giải thích thêm"; 13:07 (sau khi chat giải thích, khối trả lời "SUA: C1 cách 1, C5 đồng ý, Q4 từng ly"): "Còn lại đồng ý hết".
- **Q1, Q2, Q3:** đồng ý như đề xuất kế hoạch.
- **Q4 — ĐỔI so với 22.12:** giảm hạng tính **THEO TỪNG LY**, không theo dòng (thay dòng P4 "theo DÒNG" ở trên). Mỗi ly: số giảm = làm tròn nửa lên tới 1đ
  (theo C1), giá ly hạng = giá − số giảm, luôn số nguyên; tiền dòng = giá ly × số ly. Ví dụ chủ quán đã xem: 38.250đ × 7 % → giảm 2.678đ/ly → 35.572đ/ly →
  3 ly 106.716đ. Không cần 5 file thêm của phương án A; mọi nơi đọc giá hạng dùng CÙNG một hàm. Dữ liệu cũ giữ nguyên (LUAT §6.6).
- **C1 (KHOP-TIEN-1):** mọi phép giảm % (hạng, mã %, đợt %, Giờ vàng %) làm tròn **SỐ TIỀN GIẢM** nửa lên tới 1đ, rồi lấy giá trừ đi — không làm tròn giá sau giảm.
  Chỗ nào máy chủ đang làm tròn giá sau giảm (vd `Math.round(gia × 0,93)`) là lệch C1 → sửa trong phiếu này nếu là đường hạng / mã / đợt đã có trong Phạm vi; ngoài Phạm vi → Phát hiện.
- **C5 (KHOP-TIEN-1):** "điểm dự kiến" (màn khách, App giỏ / báo giá) trừ sẵn phần sẽ trả bằng quà chào mừng (quà tự trừ trước — VI-QUA-1), để số hứa = số cộng thật.
  Nếu đường điểm dự kiến nằm ngoài Phạm vi của phiếu này → máy ghi rõ file:dòng ở kế hoạch bổ sung, chat mở Phạm vi.
- Máy: bổ sung kế hoạch ngắn cho Q4 (theo ly) + C1 + C5 (chỗ sửa, ca thử tính tay, đột biến) rồi làm tiếp — KHÔNG dừng chờ duyệt lại (chủ quán đã duyệt hành vi).
- `PHIEN_BAN` hợp đồng App: lấy số kế tiếp của main lúc gộp (main hiện 66; CT-1b cũng sẽ tăng — ai gộp sau ghép main rồi lấy số kế tiếp).

## Chat sửa phiếu 23.12 (trả lời Q6, Q7 — lượt làm tiếp)
- **Q6:** Phạm vi viết lại MỖI ĐƯỜNG DẪN MỘT DÒNG (lỗi soạn phiếu của chat — `phamViTuChu` chỉ lấy chữ đầu mỗi dòng). Không đổi ý nghĩa; thêm `kiem_tra_truoc_khi_giao.js`
  (chỉ thêm đăng ký bài mới).
- **Q7:** thêm `client/src/pages/BanHang/tinh.js` + `client/src/utils/gioVang.js` — chỉ đổi giá xem trước ở quầy theo C1 (chủ quán đã duyệt C1: làm tròn SỐ GIẢM), để bài BH3
  "client = máy chủ" xanh lại; không đụng phần khác của hai file.
- **Q4 đã đổi sang THEO TỪNG LY** (mục "Chủ quán trả lời — 23.12" ở trên) → 5 file của phương án A KHÔNG cần.
- Trọng tài `cong_cu/khop/trong_tai.js` còn tính hạng theo dòng: đúng — ghi Phát hiện; KHOP-TIEN-2 đổi trọng tài theo luật mới (chat đã ghi ở phiếu KHOP-TIEN-2).

## Chủ quán trả lời câu hỏi vòng 3 — 24.12.2026
Nguyên văn chủ quán 24.12 08:11 (trả lời khối chat gửi 07:58): "1. Không có qr nào chờ … 7. Đồng ý cho lùi nhánh … Các ý còn lại đồng ý hết". (khối: "SUA: đồng ý Q8, Q9")
- **Q8:** đồng ý đề xuất — không giữ công thức cũ; chủ quán xác nhận "Không có qr nào chờ". Chat gộp + triển khai lúc quán vắng, chủ quán xem Đối soát mục CẦN XEM sau triển khai.
- **Q9:** cho làm vòng sửa 4 (ca thử + đột biến chỗ gọi `tienDong` ở `diemThat.js`), rồi soát bảo mật → bài học → báo cáo 7 mục → cổng.
