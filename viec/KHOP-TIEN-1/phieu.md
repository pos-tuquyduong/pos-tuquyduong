# KHOP-TIEN-1 — Bộ kiểm "một số tiền, mọi nơi": mọi con số tiền / điểm / ví của một đơn khớp 100% ở mọi chỗ nó hiện ra, POS ↔ App KH, chạy giả lập được

<!-- Chat POS bàn 52 soạn 22.12.2026 theo yêu cầu chủ quán (22.12 12:55, nguyên văn): "rà soát lại, kiểm tra logic từng chi tiết ví dụ 1 chi tiết tiền của 1 sản phẩm
     sẽ xuất hiện ở những đâu thì phải dò hết đảm bảo các tính toán khớp 100% (từ ý này của tôi bạn phát triển ra bộ kiểm tra toàn diện, đảm bảo 2 hệ thống pos
     và kh làm việc với nhau khớp hoàn hảo và có thể chạy giả lập nếu cần)".
     Việc ĐỤNG TIỀN (kiểm tiền) → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi. Model: **Opus**.
     Lần chạy đầu: CHỈ đọc code + viết `ke_hoach.md` (gồm Bản đồ số tiền đầy đủ) rồi DỪNG chờ duyệt. KHÔNG sửa code ngoài `viec/KHOP-TIEN-1/`. -->

## Mục tiêu (lời thường)
Một ly trà 45.000đ, giảm Giờ vàng, khách hạng Vàng, trả tiền mặt làm tròn, lẻ vào ví, được điểm… Con số của đơn đó hiện ở rất nhiều nơi: giỏ quầy, màn khách,
hoá đơn in, xem trước, lịch sử đơn, báo cáo, đối soát, sổ ví, điểm, báo giá App, đơn App, bill trong App. **Mọi nơi phải ra đúng MỘT con số, và con số đó phải
đúng luật chủ quán đã chốt.** Bộ kiểm này dò hết các nơi đó, tự đặt đơn bằng cả hai đường (quầy và App), rồi so từng con số. Lệch một đồng là đỏ, kèm chỉ rõ
đơn nào, con số nào, ở nơi nào.

## Đã có — DÙNG LẠI, không viết lại (đọc trước khi lập kế hoạch)
- `cong_cu/gia_lap/` (TU-CHAY-4): bật nguyên `server/index.js` thật trên kho tạm, 35 kịch bản quầy, 21 bất biến sổ sách (`bat_bien.js` — "trọng tài" tính RIÊNG,
  không gọi hàm của code). Có an toàn A1/A2 (từ chối biến môi trường thật), chia lượt chạy song song.
- `cong_cu/thu_HOPDONG_KH.js` (khớp hợp đồng `/api/kh` với code — tên trường, mã lỗi, PHIEN_BAN), các bài `thu_KH*.js`, `thu_KHMUA*.js` (đường App đặt đơn).
- Kho App KH (`tuquyduong/APP-KH`) có `src/kiemKhop/canTuPos.js` — phía App tự kiểm điều App cần từ POS. Kho POS KHÔNG sửa kho App.

## Phải làm
1. **Bản đồ số tiền** (`viec/KHOP-TIEN-1/ban_do_so_tien.md`, phần chính của kế hoạch). Với MỖI đại lượng — giá gốc món, giá hạng, Giờ vàng, đợt giảm, cỡ ly,
   topping, mã giảm, voucher tiền / %, voucher ship, phí giao, làm tròn tiền mặt, lẻ vào ví, trừ tài khoản (ví + ví mẹ), quà chào mừng, tạm tính, tổng, phải
   trả, tiền mặt / CK thực thu, điểm (hệ số, nhân đơn đầu, nhận bằng mã bill), hoàn (tiền mặt / CK / ví), đền bù, huỷ, làm lại, gift card, nạp, thẻ hạng, đơn
   kênh sàn — liệt kê **mọi nơi nó được TÍNH** (file:dòng, hàm) và **mọi nơi nó được HIỆN / GHI** (màn quầy, màn khách, hoá đơn in 2–3 liên, tem, xem trước,
   lịch sử / chi tiết đơn, Báo cáo, Đối soát, sổ ví, sổ điểm, nhật ký đơn, đầu ra `/api/kh/*`: báo giá, `POST /don`, `GET /don/:ma` `hoa_don[]`, `/toi`, `/vi`,
   `/diem`, thông báo khách). Đánh dấu chỗ nào **tính lại lần hai** (nguy cơ lệch) và chỗ nào **chép công thức** thay vì gọi hàm chung (vi phạm LUAT §2
   "một quy tắc — một hàm") → đó là Phát hiện, KHÔNG tự sửa trong việc này.
2. **Trọng tài tiền** (`cong_cu/khop/trong_tai.js`): tính tay độc lập theo `QUYET_DINH_CHU_QUAN.md` + CLAUDE.md (KHÔNG import code `server/`), bằng số nguyên
   đồng. Mỗi luật một hàm có tên, chú thích dẫn đúng dòng sổ quyết định. Có bài tự thử với bộ số tính tay đi qua phân số lẻ (KHUON_LOI K3 bổ sung 11.11).
3. **Bộ kịch bản hai đường** (`cong_cu/khop/`), dựng trên khung `gia_lap` (cùng an toàn A1/A2, kho tạm, máy chủ thật):
   - **Tầng nhanh (cố định, tất định):** ~30–40 đơn chọn tay phủ mỗi đại lượng ở bản đồ ít nhất một lần, mỗi đơn đặt **cả ở quầy lẫn qua `/api/kh`** khi
     luật cho phép. Thời gian ≤ 90 s. Đăng ký vào `kiem_tra_truoc_khi_giao.js` (được THÊM phép — CLAUDE.md §6).
   - **Tầng đầy đủ (ngẫu nhiên có hạt giống):** `node cong_cu/khop/chay.js --so 500 --hat <n>` sinh đơn ngẫu nhiên (khách / hạng / Giờ vàng / cỡ / topping /
     voucher / ví / tiền mặt / CK / giao / hoàn / huỷ / làm lại / kênh). Lỗi thì in hạt giống + đơn nhỏ nhất còn lỗi để chạy lại đúng ca. KHÔNG nằm trong
     `npm test` (A13 đã sát trần 900 s — Phát hiện 9 của LOI-NHO-1); chạy tay / chat chạy trước khi gộp việc tiền.
   - Sau mỗi đơn: đọc **mọi nơi** trong bản đồ (gọi đúng route màn hình gọi; hoá đơn qua hàm dựng bill thật; màn khách qua `trang-thai`; App qua `/api/kh`)
     → so với trọng tài VÀ so chéo nhau. Cuối lượt chạy thêm 21 bất biến `bat_bien.js`.
4. **Gói dữ liệu cho App KH** (`cong_cu/khop/xuat_mau_app.js`): xuất các câu trả lời `/api/kh` thật của tầng nhanh thành file mẫu + số "phải hiện" (vd tổng,
   từng dòng bill) để chat App KH viết bài kiểm phía App: đưa mẫu vào hàm vẽ của App → con số hiện ra phải bằng. Viết `thu_app_kh.md` mô tả file mẫu.
5. **Báo cáo dễ đọc** khi chạy: mỗi lệch một dòng "Đơn HD00xx · Tổng phải trả · quầy 45.000đ · bill App 45.500đ · trọng tài 45.000đ".

## Nghiệm thu
- Bản đồ số tiền phủ ĐỦ đại lượng ở mục 1; mỗi nơi hiện có file:dòng đọc trong lượt; mỗi nơi tính có tên hàm. Chủ quán đọc được phần tóm tắt đầu file (lời thường).
- Trọng tài: bài tự thử ≥ 1 ca / luật, có ca phân số lẻ, so với số tính tay ghi trong bài.
- Tầng nhanh: xanh trên `main` hiện tại HOẶC đỏ đúng chỗ lệch thật (lệch thật → Phát hiện + `## Câu hỏi`, KHÔNG nới phép kiểm — K8).
- **Đột biến (K3):** mỗi đại lượng ≥ 1 đột biến vào CODE (vd đổi làm tròn 500 → 501, bỏ giảm hạng trên topping, bill App bỏ dòng Giờ vàng, màn khách cộng
  sai phí giao) → tầng nhanh BẮT, đúng câu kết luận. Có đối chứng (bản chưa đột biến xanh). Đột biến chạy được TỪNG TÊN.
- Tầng đầy đủ: 500 đơn hạt cố định chạy xong, in thời gian; một đột biến chỉ lộ ở tổ hợp hiếm (vd ví mẹ + làm tròn + hoàn một phần) bị bắt.
- Ca K5: đơn hợp lệ ở mọi tổ hợp đã chốt KHÔNG bị báo lệch (dữ liệu cũ trên production: chỉ ở chế độ đọc `--thuc` nếu kế hoạch đề xuất, mặc định không).
- Không đổi hành vi tiền của hệ thống: `git diff origin/main -- server/ client/src/` rỗng, trừ chỗ kế hoạch được duyệt cho phép (vd xuất hàm dựng bill cho bài thử).

## Bảng tình huống lỗi phải giả lập (tối thiểu — kế hoạch thêm)
| Tình huống | Phải bắt |
|---|---|
| Quầy và App tính cùng giỏ ra hai tổng khác nhau | lệch "tổng" giữa hai đường |
| Hoá đơn in / bill App ghi số khác số đã thu | lệch nơi hiện so với sổ |
| Màn khách hiện tổng / trả lại khác quầy | lệch màn khách |
| Làm tròn tiền mặt sai mốc 500 / lẻ không vào ví khách có tài khoản | lệch làm tròn + sổ ví |
| Điểm tính cả phần trừ ví / phí giao, hoặc sai hệ số, sai nhân đơn đầu | lệch điểm |
| Hoàn một phần rồi huỷ: điểm / ví / két không về đúng | lệch sau hoàn |
| Giờ vàng hết giữa lúc báo giá và lúc chốt | đơn chốt theo giờ chốt, mọi nơi cùng một giá |
| Voucher % + voucher tiền + mã chung cùng đơn (thứ tự áp, trần, tối đa N) | lệch giảm |
| Báo cáo ngày / Đối soát cộng khác tổng các đơn | lệch tổng ngày |
| Đơn hai hộ kinh doanh (DONVI) | số về đúng hộ, không lẫn |

## Phạm vi
- viec/KHOP-TIEN-1/**
- cong_cu/khop/**
- cong_cu/thu_KHOPTIEN1.js
- kiem_tra_truoc_khi_giao.js (CHỈ THÊM đăng ký tầng nhanh — CLAUDE.md §6)
- cong_cu/gia_lap/** (chỉ khi kế hoạch chỉ ra cần mở rộng khung, ghi rõ từng chỗ; không đổi phần an toàn A1/A2)

## Ngân sách
Kế hoạch tự ước lượng; vượt ~2.500 dòng thử thì tách tầng đầy đủ sang việc sau (KHOP-TIEN-2).

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
Không mở route mới. Bài chỉ chạy trên kho tạm; tuyệt đối không nối Turso / production, không đọc `.env`.

## Cấm
- KHÔNG sửa code tiền trong `server/`, `client/src/` để làm bài xanh. Lệch thật → Phát hiện + `## Câu hỏi`.
- KHÔNG sửa / nới phép kiểm có sẵn (K8). KHÔNG sửa `tu_chay/`, `.claude/`, `.github/`, `LUAT_XAY_APP.md`, `CLAUDE.md`, `QUYET_DINH_CHU_QUAN.md`, `HOP_DONG_API_KH.md`.
- KHÔNG đưa tầng đầy đủ vào `npm test`.
- Chỉ push `git push -u origin viec/KHOP-TIEN-1`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán duyệt kế hoạch 2cab3f78 (22.12.2026 19:21, qua chat POS bàn 52) — LUẬT
Nguyên văn: **"KHOP: 1B 2–6 đồng ý, 7 đồng ý"**.
- **Q1 = B:** KHÔNG có danh sách "đã biết". Tầng nhanh CHƯA đăng ký vào `kiem_tra_truoc_khi_giao.js` trong việc này — giao lệnh chạy tay + báo cáo lệch.
  Bốn lệch thật (P1 két đơn thử, P2 báo cáo ngày, P3 dòng món App, P10 hạng / mã hết hạn giữa tạo QR và tiền về) + P4 sửa ở việc riêng **SUA-TIEN-1** (chat mở 22.12).
  Khi SUA-TIEN-1 gộp, chat mở việc nhỏ đăng ký tầng nhanh vào `--day-du` (Q4). `thu_KHOPTIEN1.js` (~3 s) vẫn đăng ký phần thường như kế hoạch.
- **Q2:** giảm hạng làm tròn theo DÒNG, mọi phép % làm tròn nửa lên tới 1đ — trọng tài theo luật này; chỗ code còn theo LY là lệch thật (P4, sửa ở SUA-TIEN-1).
- **Q3–Q6:** đúng đề xuất (tầng đầy đủ làm trong việc này, vượt 2.500 dòng thì tách KHOP-TIEN-2; tầng nhanh chỉ ở `--day-du`; lưới món so theo LY; CT-1b thêm sau).
- **Q7 (chat hỏi, chủ quán đồng ý):** nâng trần thời gian cổng A13 — làm ở việc khung riêng **KHUNG-GIO-2**, KHÔNG trong việc này.

## Chủ quán trả lời câu hỏi lượt 2–3 — 23.12.2026, nguyên văn: "KHOP: C1 C5 giải thích lại C2,3,4 ok đồng ý, C6 KHOP-TIEN-2"
- **C2 + C6 đồng ý:** KHOP-TIEN-1 dừng ở phần đã làm (106 ca, 103 đột biến) và được GỘP như hiện tại. Mọi dòng ✗ / ½ của C2 + danh sách trắng mọi trường số (C6) sang
  phiếu mới **KHOP-TIEN-2** (chat soạn; danh sách trắng làm TRƯỚC, rồi mới thêm đơn / nơi).
- **C3 đồng ý:** đổi cách trả (CK ↔ tiền mặt) giữ nguyên tổng, KHÔNG làm tròn lại — chat ghi vào `QUYET_DINH_CHU_QUAN.md`.
- **C4 đồng ý:** bill Giờ vàng giữ dòng món giá GỐC + dòng "Giảm Giờ vàng" như hiện nay.
- **C1, C5:** chủ quán hỏi lại, CHƯA chốt — trọng tài giữ như hiện tại; dòng P15 / P17 vẫn "chờ chốt". Câu trả lời sẽ ghi ở KHOP-TIEN-2 / SUA-TIEN-1.
- Máy KHÔNG cần làm thêm trong phiếu này. Chat gộp (cổng chạy trên GitHub).
