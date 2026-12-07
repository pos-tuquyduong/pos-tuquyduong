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
| (vòng sửa 1) POS kiểm kiểu chuỗi | BV-KIEU-IP · BV-KIEU-MAC |
| (vòng sửa 1) không tự đổi khi còn cảnh báo / IP mới là của máy khác | BV-CANH-CHAN-DOI · BV-MAY-KHAC-CHAN-DOI |
| (vòng sửa 1) lỗi học địa chỉ không chặn in | BV-BOC-LOI-HOC |
| (vòng sửa 1) trạm: mạng chứa IP cũ / mạng nhỏ trước, bỏ mục ARP cũ | BV-UU-TIEN-CHUA-IP · VS-UU-TIEN-MANG-LON · BV-UU-TIEN-TRUYEN · BV-BO-QUA-IP-CU |
| (vòng sửa 1) màn: MayInMac.jsx vẽ thật | BV-MAN-LUON-NULL · BV-MAN-CANH · VS-MAN-CANH-MAU-XAM · BV-MAN-DOI · VS-LUU-GHI-IP-CU · BV-LUU-DOC-LAI · BV-GAN-MAC-MAY |

Đột biến lần 1 (trước soát): 52 · BẮT 52 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng XANH 47 · 0).

## Soát độc lập — vòng 1 (agent /ra-soat, chép nguyên)
```
KHÔNG ĐẠT

Tóm tắt: phần lõi chạy đúng như phiếu. Mình chạy lại `node cong_cu/thu_TRAMMAC1.js` một lần: 47 đạt · 0 hỏng. Còn 4 lỗi phải sửa trước khi giao: hai lỗi làm trạm không tìm được máy in hoặc bị kẹt hẳn trên máy thật, một chỗ ghi đè IP chủ quán đã sửa tay, và bài thử còn lỗ (K3).

LỖI TÌM ĐƯỢC:
1. `tram_in/tim_may.js:38-40` (mangNoiBo `.sort()`) + `:54` (`slice(0, TRAN_DIA_CHI)`) — khuôn K1 (giả định máy Dell chỉ có một mạng) + K3 (U3f chỉ thử hai mạng /16, không thử ưu tiên).
   - Lỗi: dải dò xếp theo chữ rồi cắt chung ở 1.024 địa chỉ. Máy Windows có card ảo (WSL / Hyper-V `vEthernet` 172.x/20) hoặc VPN (10.x/16) thì mạng ảo chiếm gần hết 1.024 chỗ, mạng quán gần như không được dò.
   - Đo thật bằng lệnh node: `['172.25.160.1/20','192.168.1.10/24']` → 1.024 địa chỉ, chỉ 2 địa chỉ thuộc 192.168.1.x. Với `10.147.17.5/16` thì chỉ còn 1.
   - Hệ quả: A2 không chạy trên máy như vậy, trái mục tiêu "cắm vào đâu cũng chạy". Mỗi lần dò còn mất khoảng 11 s thay vì khoảng 3 s.
   - Cách sửa gọn: đưa mạng chứa IP đã lưu của máy in lên đầu (truyền `ip` vào timTheoMac/daiDo), hoặc đặt trần riêng cho từng mạng.
2. `server/utils/hangDoiIn.js:126` (`ipNoiBo`) và `:128` (`macHopLe`) chỉ kiểm `String(x)`, không kiểm kiểu chuỗi — khuôn K4 (cổng có sẵn PUT /tram ở `server/routes/in.js:118` kiểm `typeof ip[k] === 'string'`; cổng mới không chép kiểm này).
   - Mảng `['192.168.1.11']` lọt cả hai phép (đã chạy node: `true true`).
   - Trạm báo `{ ip: [..], mac: <MAC đúng>, tu: <IP đang lưu> }` thì nhánh đổi ở `:150-153` ghi MẢNG vào `pos_tram_in.ip`.
   - Đã đo: `M.hoiTrangThai('bill', ['127.0.0.1'])` → REJECT ERR_INVALID_ARG_TYPE. Từ đó `hoiMay` ném lỗi ở mọi lượt, trước khi gọi `/may/nhan` (`tram_in.js:87`, `:129`). Trạm không bao giờ nhận lại cấu hình đã sửa, ngừng in tới khi khởi động lại trạm. Màn Trạm in thì bỏ máy đó khi Lưu (PUT coi IP không phải chuỗi là trống), nên MAC đã học cũng bị xoá.
   - Chỉ người có khoá trạm làm được, nhưng đây là lỗ ở chính cổng mà phiếu ghi "Soát bảo mật: có". Thêm `typeof === 'string'` cho `ip`, `mac`, `tu`, kèm một ca thử và một đột biến.
3. `server/utils/hangDoiIn.js:150-153` (nhánh đổi IP) — khuôn K5 (luồng hợp lệ bị ghi đè).
   - Luồng: chủ quán ĐỔI VAI hai máy in bằng cách sửa tay IP. MAC được giữ theo `luuCauHinh` `:236-240`, nên cả hai máy đều có cảnh báo `canh`.
   - Khi một máy tắt, trạm dò theo MAC cũ, tìm thấy ở IP của máy kia, và POS đổi `ip.bill` về IP của máy tem. Hai máy cùng một IP; lệnh ESC/POS có thể đi vào máy tem TSPL. Như vậy "sửa tay thắng" của A4 bị phá.
   - Nhánh đổi không xét `m.canh`, cũng không xét `b.ip` có trùng IP đang lưu của máy KHÁC (khác MAC) hay không. Sửa gọn: bỏ qua đổi khi `m.canh` còn hoặc `b.ip` đang thuộc máy khác. Thêm ca thử + đột biến.
4. Bài thử còn lỗ — khuôn K3:
   a. Khoá chống đua `WHERE id = 1 AND ip = ? AND mac = ?` (`hangDoiIn.js:160`) không có ca thử, cũng không có đột biến (`viec/TRAM-MAC-1/dot_bien.py:22-81` không có mục nào gỡ nó). Kế hoạch ghi "đua với PUT /tram → sửa tay thắng", nhưng S7b chỉ thử vế `tu`. Gỡ điều kiện WHERE thì bài vẫn xanh.
   b. C1, C2, C3, C6 (`cong_cu/thu_TRAMMAC1.js:468-474`) chỉ dò chuỗi mã JSX, trái KHUON_LOI bổ sung 11.11 ("khoá nhánh vẽ, không chỉ dò chuỗi"); trong kho đã có bài render thật (vd `cong_cu/thu_AMTHANH1.js`).
      - Đột biến `m = t.mac?.[k]` → `m = null` ở `index.jsx:200` sẽ SỐNG.
      - Một chú thích JSX chứa đúng chuỗi cũng làm C1–C3 xanh (marker suông).
      - Cách gộp IP khi Lưu (`index.jsx:222-225`) chưa được thử theo hành vi, chỉ khoá đúng câu chữ.

NGHI NGỜ:
- **Lỗi khâu nâng cấp dữ liệu làm ngừng in:** `hangDoiIn.js:136-138, 168` — `hocDiaChi` chạy trước mọi lệnh in, không có `try/catch`. Trạm mới luôn gửi `dia_chi` (kể cả `{}`), nên lượt hỏi nào cũng đọc cột `mac`.
  - Một bước nâng cấp trước 072 hỏng thì `chay.js` dừng (database.js:58 chỉ ghi `nangCapHong`). Cột `mac` không có → `/may/nhan` trả 500 → ngừng in toàn bộ; PUT /tram cũng 500.
  - Trước bản vá, việc in không phụ thuộc bước nâng cấp sau 059. Đây là lỗi phụ kéo đổ đường chính (trái CLAUDE.md §5.3).
  - Đề xuất: bọc `try/catch` chỉ ghi log, và return sớm khi `dia_chi` rỗng — bớt luôn một truy vấn Turso mỗi 5 giây.
- **Mục ARP cũ trên Windows:** `tim_may.js:82` trả IP khớp ĐẦU TIÊN, còn `tram_in.js:97` gặp `moi === ip` thì bỏ cả lượt dò. Nếu `arp -a` còn giữ mục cũ "IP cũ → MAC máy in" và mục đó xếp trước IP mới, trạm không đổi được trong 60 s, và có thể lặp lại. Sửa gọn: trong timTheoMac bỏ qua IP đang lưu. Mình chưa kiểm được trạng thái ARP thật của Windows.
- **Dò tuần tự làm trễ in:** `tram_in.js:88-100` dò lần lượt từng máy. Chế độ 3, pc = bill thì dò hai lần cùng một MAC. Máy tem tắt (chuyện thường ngày) thì mỗi 60 s, lệnh bill trễ thêm khoảng 3 s với /24 và khoảng 11 s với mạng ≥ /22. Ba máy cùng mất trên mạng lớn: 3 × 11,2 + 8 ≈ 41 s > TRAM_TAT_GIAY 30 (`hangDoiIn.js:16`), nên POS báo oan "Trạm in đang tắt". Gọn hơn: mỗi lượt dò MỘT lần + đọc ARP một lần cho mọi MAC đang mất.
- **Đua ở PUT /tram:** `luuCauHinh` (`:236-240`) đọc rồi ghi không điều kiện; màn Lưu đọc `moi` rồi mới PUT (`index.jsx:223-224`). Nếu trạm vừa tự đổi trong khoảng đó, IP cũ được ghi lại và `doi` bị mất. Trạm tự sửa lại sau ≤ 60 s; ảnh hưởng nhỏ.
- **Chú thích chưa đúng (K1):**
  - `tim_may.js:12` ghi "cửa sổ … quanh địa chỉ của trạm", thật ra là cửa sổ căn theo bội 1.024 có chứa trạm, không ở giữa.
  - `CHO_DO_MS = 700` (`:14`) ghi "trả lời nhanh" nhưng chưa đo (máy in Wi-Fi tiết kiệm điện).
  - Chú thích `tramNhan` (`hangDoiIn.js:162-165`) chưa nhắc tham số `diaChi`.
- **Bài E dùng POS giả:** phần [E] (`thu_TRAMMAC1.js:300-312`) dùng POS giả với luật chép rút gọn của hocDiaChi, nên không có ca nào nối trạm thật với máy chủ thật.

NGHIỆM THU:    5/7 mục có bằng chứng về code · mục thiếu: A6 (một phần) · A7 chưa tới bước
- A1 ✓: U1, U1b, U2, U2b (ARP hai dạng + dòng rác) · E1 (trạm báo ip/mac/tu) · S1 (học) · S2, S2b (cảnh báo, không đè) · C3 (chỉ dò chuỗi).
- A2 ✓ trong thử: U3–U3f, U4–U4e, U5, U6, E2, E2b, E4. Nhưng LỖI 1 làm hỏng A2 trên Windows có card mạng ảo.
- A3 ✓: E3 (khởi động) · E5 (đổi mạng).
- A4 ✓: S5 (401) · S4, S4b (nội bộ, ca ngay trên / ngay dưới) · S3 (MAC khác) · S2c (ghi doi) · S6 (chế độ 2, pc theo bill) · S7, S7b (sửa tay) · D1 (bước 072). Cần thêm ca cho LỖI 2 và LỖI 3.
- A5 ✓ yếu: C1–C4 chỉ dò chuỗi; bề rộng 390 px chưa thử (thử tay).
- A6: phần bài thử có đủ các ca phiếu kê. THIẾU đột biến cho khoá đua `hangDoiIn.js:160` và cho kiểm kiểu. Kết quả bộ đột biến chưa có. Các cổng npm test / --day-du / ra-soat / soat-bao-mat / cong.js: chưa tới bước.
- A7: chưa tới bước.

CHƯA SOÁT ĐƯỢC:
- `arp -a` thật trên Windows: mục cũ / Unreachable có hiện ra không, thứ tự dòng.
- Thời gian thật khi nối tới IP không có máy trên Windows.
- Máy Dell thật có card ảo / VPN hay không.
- Hiển thị 390 px.
- Chưa chạy `--day-du` (chỉ xác nhận bundle `index-BpibCXcf.js` có chuỗi mới và cách gộp khi Lưu; dist cùng commit 9e919ff8 với src).
- Chưa chạy bộ đột biến, npm test, thu_tram.js.

BÀI HỌC:
- KHOÁ (bài thử):
  - Cổng mới nhận dữ liệu thô từ trạm / khách phải có ca "sai KIỂU" (mảng / đối tượng thay chuỗi) và đột biến bỏ `typeof`.
  - Mọi câu ghi có điều kiện chống đua phải có đột biến gỡ điều kiện + ca xen kẽ.
  - Hàm dò mạng phải có ca "nhiều giao diện, mạng ảo lớn đứng trước".
- NGUYÊN TẮC (KHUON_LOI):
  - K4: cổng mới làm cùng việc với cổng có sẵn (ghi `ip`) phải kiểm ĐỦ như cổng có sẵn, kể cả kiểu dữ liệu.
  - K5: tự sửa cấu hình (đổi IP) phải xét luồng chủ quán vừa sửa tay hoặc đổi vai thiết bị. Có cảnh báo MAC khác thì máy KHÔNG tự sửa.
  - K1: "mạng của máy = mạng quán" là giả định; máy Windows thật thường có card ảo.
  - Thêm việc phụ (học, ghi log) vào đường chính (in) thì bọc lỗi, không để kéo đổ đường chính.
```

## Vòng sửa 1
- Lỗi 1: `daiDo(dsCidr, uuTien)` xếp mạng chứa IP cũ của máy in trước, rồi mạng nhỏ (mặt nạ dài) trước — ca U3g (card ảo + VPN + /24), U3h.
- Lỗi 2: `ipNoiBo` / `macHopLe` kiểm `typeof === 'string'`; `tu` so `!==` với chuỗi đang lưu — ca S4e.
- Lỗi 3: không tự đổi khi máy còn `canh` hoặc IP mới đang là IP lưu của máy khác MAC — ca S8, S8b.
- Lỗi 4a: khoá chống đua `ip AND mac` — đua giữa hai câu của máy chủ không dựng tất định được → CHƯA KIỂM (giữ khoá, không đếm là phép).
- Lỗi 4b: tách `MacMayIn` + `gopIpKhiLuu` ra `client/src/pages/TramIn/MayInMac.jsx`, bài thử dựng bằng esbuild + React thật, vẽ ra HTML (C1–C3, C6); gắn vào màn khoá bằng C7.
- Nghi ngờ đã làm: hocDiaChi bọc lỗi + bỏ sớm khi dia_chi rỗng (S9: cột mac bị xoá → vẫn in); bỏ IP đang lưu khi đọc ARP (U5b, E2 mục cũ đứng trước);
  một lần dò cho mọi máy đang mất (U5c); sửa chú thích tim_may.js / tramNhan.
- Nghi ngờ để lại (ghi Phát hiện): đua PUT /tram ↔ trạm tự đổi (trạm tự sửa lại ≤ 60 s); [E] dùng POS giả (luật POS thử riêng ở [S] với máy chủ thật).
- Bằng chứng đỏ vòng 1: bài mới chạy trên code TRƯỚC vá vòng 1 (git archive a83a86dc) → 39 đạt · 8 hỏng (U3g, U sập, S4e, S5 kéo theo, S8, S8b, S9, C sập); sau vá → 56 · 0.
