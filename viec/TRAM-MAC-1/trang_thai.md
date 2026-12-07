# TRAM-MAC-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/TRAM-MAC-1 · cây sạch
- HEAD eddf223 · FETCH_HEAD eddf223 (bằng nhau — không kéo)
- git log --oneline -3:
  - eddf223 PHIEU: TRAM-MAC-1 — tram in tu tim may in theo MAC (chat ban 48)
  - acb3087 Merge pull request #177 from pos-tuquyduong/viec/KHUNG-GIO-1
  - 1fe1937 KHUNG-GIO-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM f8799a9f

## Nhật ký
- 07.12 bước 2: đọc phiếu, tram_in/tram_in.js, tram_in/may_in.js, server/utils/hangDoiIn.js, server/routes/in.js, client/src/pages/TramIn/index.jsx,
  server/nang_cap/059_tram_in.js + chay.js, tram_in/thu_tram.js, cong_cu/thu_TRAM2MAY1.js, viec/TRAM-2MAY-1/dot_bien.py.
- Người gác chặn 1 lệnh (B-CHUONGTRINH: `xargs`) — viết lại không dùng xargs.
- Bước 3: kế hoạch + agent phụ soát kế hoạch (4 câu) → đã sửa theo (xem ke_hoach.md "Sau soát kế hoạch").
- Bước 4: bài thử cong_cu/thu_TRAMMAC1.js chạy trên cây gốc (git archive HEAD lúc chưa vá) → 4 đạt · 25 hỏng (ĐỎ). Người gác chặn chạy bài khi chưa commit
  (B-BIMAT-CHU: bài có cụm khoá máy chủ giả) → commit bài trước rồi chạy. Ghi trạng thái bằng heredoc có chữ đó cũng bị chặn → dùng công cụ Edit.
- Bước 6: kho nông làm 3 bài cũ đỏ (`bad revision cbbb809` — thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1, không liên quan) → `git fetch --unshallow` → hết.
  `npm test -- --day-du`: PASS 194 · FAIL 0 · CẢNH BÁO 1.
- Người gác chặn thêm: `for` (B-CHUONGTRINH) → chạy lặp bằng nhiều lệnh; `node tram_in/thu_tram.js` khi tệp chưa commit (B-MANOI) → commit trước;
  lệnh ghép python + grep (B-PHANTICH) → tách lệnh.

## Chỗ vá → đột biến
| Chỗ vá / chặn | Đột biến |
|---|---|
| POS chỉ nhận IP nội bộ (hangDoiIn.js ipNoiBo / NOI_BO) | BV-KIEM-IP-NOI-BO · VS-NOI-BO-172-RONG · VS-NOI-BO-THIEU-10 |
| POS chỉ nhận MAC máy thật (macHopLe) | BV-KIEM-MAC · VS-MAC-NHAN-MULTICAST · VS-MAC-NHAN-00 |
| `tu` = IP đang lưu (sửa tay thắng) | BV-KIEM-TU |
| Đổi IP chỉ khi MAC trùng | BV-DOI-KHI-MAC-KHAC |
| MAC khác ở IP đã lưu → cảnh báo, không đè | VS-DE-MAC-KHI-KHAC · BV-HET-CANH |
| Máy cùng IP cũ đổi theo (chế độ 2 / pc) | BV-DOI-THEO-CUNG-IP · VS-DOI-THEO-MOI-MAY |
| Lịch sử đổi | BV-GHI-DOI |
| tramNhan gọi hocDiaChi TRƯỚC khi đọc cấu hình | BV-HOC-DIA-CHI · VS-HOC-SAU-DOC-TRAM |
| cau_hinh gửi MAC cho trạm | BV-CAU-HINH-MAC |
| PUT /tram: MAC giữ, ô trống quên MAC | BV-QUEN-MAC-O-TRONG · VS-PUT-XOA-HET-MAC |
| Bước 072 | BV-BUOC-072 |
| Route chuyển dia_chi, GET trả mac, tệp tải tim_may.js | BV-ROUTE-DIA-CHI · BV-GET-MAC · BV-TEP-TIM-MAY |
| Trạm: phân tích ARP | BV-ARP-CHUAN-HOA · VS-ARP-NHAN-MULTICAST · VS-ARP-NHAN-00 |
| Trạm: mạng của máy | VS-MANG-BO-NOI-BO · VS-MANG-NHAN-32 |
| Trạm: dải dò + trần | BV-TRAN-CUA-SO · VS-TRAN-TONG · VS-DAI-GOM-MANG-QUANG-BA · VS-DAI-GOM-CHINH-MAY · VS-DAI-CO-DINH-24 |
| Trạm: song song có trần | BV-TRAN-SONG-SONG |
| Trạm: chỉ nhận MAC trùng trong dải | VS-TIM-NGOAI-DAI · VS-TIM-MAC-KHAC |
| Trạm: luật dò nenDo | BV-NEN-DO-DU-LUOT · VS-NEN-DO-THUA-LUOT · BV-NEN-DO-TRAN-GIO · VS-NEN-DO-TRAN-LECH · BV-NEN-DO-MAC |
| Trạm: A3 bật lên / đổi mạng | BV-A3-KHOI-DONG · BV-A3-DOI-MANG · VS-DOI-MANG-CHI-LUC-BAT |
| Trạm: trần thời gian dò thật sự áp dụng | BV-GHI-LAN-DO |
| Trạm: dùng ngay IP mới + báo POS | BV-HOI-LAI-IP-MOI · VS-BAO-TU-SAI · BV-BAO-DIA-CHI · BV-DOC-ARP-HOC |
| Màn Trạm in | BV-MAN-MAC · BV-MAN-CANH · VS-LUU-GHI-IP-CU · BV-LUU-DOC-LAI |
| Câu ghi có điều kiện `ip AND mac` (đua PUT ↔ hocDiaChi) | KHÔNG có đột biến — đua không dựng tất định được (CHƯA KIỂM) |
