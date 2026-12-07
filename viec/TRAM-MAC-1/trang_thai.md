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
| Trạm: báo POS IP mới (học / đổi) | VS-BAO-TU-SAI · BV-BAO-DIA-CHI · BV-DOC-ARP-HOC |
| (vòng sửa 2) trạm: lượt báo đổi vẫn báo MẤT (POS từ chối → lệnh chờ) · POS nhận → hỏi lại ngay | VS-BAO-SAN-SANG-IP-CHUA-NHAN · BV-HOI-LAI-NGAY · (vòng 4) VS-HOI-DON-DAP |
| (vòng sửa 2) trạm: đổi mạng đặt lại khung DO_LAI_MS | BV-DOI-MANG-DAT-LAI-KHUNG · BV-A3-DOI-MANG |
| (vòng sửa 2) trạm: chỉ bỏ IP cũ của CHÍNH máy có MAC đó | VS-BO-IP-CU-MOI-MAY · BV-BO-QUA-IP-CU |
| Màn Trạm in | BV-MAN-MAC · BV-MAN-CANH · VS-LUU-GHI-IP-CU · BV-LUU-DOC-LAI |
| Câu ghi có điều kiện `ip AND mac` (đua PUT ↔ hocDiaChi) | (vòng sửa 2, phần [R]) BV-KHOA-DUA · VS-KHOA-DUA-CHI-IP · VS-KHOA-DUA-CHI-MAC |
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
- Lỗi 4a: khoá chống đua `ip AND mac` — lúc này ghi "không dựng tất định được → CHƯA KIỂM"; SAI (soát vòng 2 lỗi 4): dựng được bằng `require.cache` → vòng sửa 2 thêm [R].
- Lỗi 4b: tách `MacMayIn` + `gopIpKhiLuu` ra `client/src/pages/TramIn/MayInMac.jsx`, bài thử dựng bằng esbuild + React thật, vẽ ra HTML (C1–C3, C6); gắn vào màn khoá bằng C7.
- Nghi ngờ đã làm: hocDiaChi bọc lỗi + bỏ sớm khi dia_chi rỗng (S9: cột mac bị xoá → vẫn in); bỏ IP đang lưu khi đọc ARP (U5b, E2 mục cũ đứng trước);
  một lần dò cho mọi máy đang mất (U5c); sửa chú thích tim_may.js / tramNhan.
- Nghi ngờ để lại (ghi Phát hiện): đua PUT /tram ↔ trạm tự đổi (trạm tự sửa lại ≤ 60 s); [E] dùng POS giả (luật POS thử riêng ở [S] với máy chủ thật).
- Bằng chứng đỏ vòng 1: bài mới chạy trên code TRƯỚC vá vòng 1 (git archive a83a86dc) → 39 đạt · 8 hỏng (bản bài lúc đó; bài sau d4a831b5 / 0b4349d0 chạy lại ra 35 · 12 — soát vòng 2 đo) (U3g, U sập, S4e, S5 kéo theo, S8, S8b, S9, C sập); sau vá → 56 · 0.

## Soát độc lập — vòng 2 (agent /ra-soat mới, chép nguyên)
```
KHÔNG ĐẠT

Tóm tắt: 4 lỗi của vòng 1 đã được sửa đúng. Mình chạy lại `node cong_cu/thu_TRAMMAC1.js` được 56 đạt · 0 hỏng, và `node kiem_tra_truoc_khi_giao.js --day-du` được PASS 194 · FAIL 0 · CẢNH BÁO 1. Ba đột biến của vòng sửa (BV-UU-TIEN-CHUA-IP, BV-MAY-KHAC-CHAN-DOI, BV-CANH-CHAN-DOI) đều BẮT. Nhưng hai luật chặn thêm ở vòng 1 mở ra một đường in sai: khi POS từ chối đổi IP, POS vẫn giao lệnh in cho máy đó và trạm gửi lệnh vào IP cũ. Lệnh đang chờ thành LỖI, lặp lại mỗi 60 s. Ngoài ra còn 4 lỗi nhẹ.

LỖI TÌM ĐƯỢC:
1. [NẶNG — đường in] `tram_in/tram_in.js:100-104` + `server/utils/hangDoiIn.js:169-188` + `tram_in/tram_in.js:117,121` — khuôn K4/K5.
   - Trạm dò thấy MAC ở IP mới thì hỏi lại trạng thái ở IP MỚI (`:103 may[k] = await M.hoiTrangThai(k, moi …)`) và báo `san_sang`, trước khi POS chấp nhận IP.
   - `tramNhan` chọn lệnh chỉ theo `trang` (`:172`, `:179`); nó không biết `hocDiaChi` (`:137-162`) đã bỏ qua báo cáo.
   - POS bỏ qua báo cáo trong các trường hợp:
     - máy còn `canh` hoặc IP mới đang là IP lưu của máy khác (`:153`, luật thêm ở vòng 1);
     - `tu` lệch vì chủ quán vừa sửa tay;
     - `hocDiaChi` ném lỗi, ví dụ Turso "socket hang up" (bị nuốt ở `:170`).
     Khi đó POS vẫn trả `lenh` kèm `cau_hinh.ip[k]` CŨ, và `inLenh` gửi vào IP cũ (`tram_in.js:117,121`).
   - Hệ quả:
     - Lệnh lẽ ra phải CHỜ (luật "lệnh không bao giờ mất") lại thành `loi` / `mat_ket_noi`; nhân viên phải bấm In lại.
     - Lặp lại ở mỗi lần dò (60 s) chừng nào lý do từ chối còn đó. `canh` không tự hết.
     - Nếu IP cũ đang là một máy in khác có nhận nối TCP (trường hợp hai máy hoán IP), byte ESC/POS đổ vào máy đó.
   - Ví dụ thật, chế độ 3 sau khi modem cấp lại IP: máy pc lấy IP cũ của bill → bill có `canh`, còn mọi phiếu pha chế lần lượt thành LỖI mỗi phút. Trước bản vá, các phiếu đó chỉ nằm chờ.
   - Chưa có ca nào bắt: [E] dùng POS giả luôn nhận (`thu_TRAMMAC1.js:372-376`); các ca từ chối ở [S] (S3, S7b, S8, S8b) gửi `may: {}`, không có lệnh chờ.
   - Cách gọn: `hocDiaChi` trả danh sách máy có báo đổi IP mà KHÔNG được nhận; `tramNhan` coi các máy đó (và mọi máy đang chung IP cũ) là `mat_ket_noi` trong lượt này. Kèm ca thử: có lệnh chờ + báo bị từ chối → `lenh === null`, và đột biến gỡ chỗ này.
   - Mình chưa tái hiện trên máy chủ thật: người gác chặn chạy script nháp có chữ JWT_SECRET. Kết luận này từ đọc code, các dòng ở trên.
2. [NHẸ] `tram_in/tram_in.js:84-96` + `tram_in/tim_may.js:93` — khuôn K3/K1, A3 "đổi mạng → dò ngay" không giữ được trên đường thật.
   - Máy Dell rút / cắm cổng hoặc modem khởi động lại thì máy Dell mất mạng trước. Lúc đó `os.networkInterfaces()` không còn card LAN: `mang` rỗng, hoặc chỉ còn card ảo.
   - `doiMang` đẩy `mat` lên, nên lượt mất kế tiếp dò ngay trên dải rỗng / dải ảo, và `s.doLuc = Date.now()` (`:95`) dùng hết khung 60 s.
   - Khi mạng thật có lại, `doiMang` lại đúng, nhưng `nenDo` chặn vì chưa đủ 60 s. Trạm phải chờ tới 60 s mới dò.
   - E5 đổi `--mang` một bước từ cidr này sang cidr kia, không qua trạng thái mất mạng, nên không bắt được.
   - Cách gọn: khi `doiMang` thì đặt lại `s.doLuc = -Infinity`, hoặc không dò (không ghi `doLuc`) khi `mang` rỗng. Kèm ca E5b: `mang` rỗng một lượt rồi mới đổi.
3. [NHẸ] `tram_in/tim_may.js:88` (`!uuTien.includes(ip)` bỏ IP cũ của MỌI máy đang mất, không chỉ của máy có MAC đó) + `server/utils/hangDoiIn.js:153` — khuôn K5.
   - Modem cấp lại IP kiểu HOÁN (bill .4→.11, tem .11→.4): trạm loại cả .4 lẫn .11 nên không tìm thấy; POS cũng chặn cả hai vì IP mới là IP lưu của máy kia. Không bao giờ tự sửa, và không có cảnh báo `canh` vì hai máy khác loại không trả lời câu hỏi trạng thái của nhau.
   - Kiểu dây chuyền (bill .4→.11, tem .11→.12) phải mất ít nhất 60 s và hai lượt dò.
   - Không thoái lui so với gốc, nhưng phải ghi Phát hiện + nói trong hướng dẫn A7 ("hai máy in đổi chỗ IP cho nhau → sửa tay"). Chỉ nên bỏ IP cũ của chính máy có MAC đó.
4. [NHẸ] `server/utils/hangDoiIn.js:161` (khoá đua `AND ip = ? AND mac = ?`) — khuôn K3/K1.
   - Đột biến gỡ khoá này (X-BO-KHOA-DUA, mình tự chạy) SỐNG.
   - `trang_thai.md:109` ghi "đua … không dựng tất định được". Câu này chưa đúng: kho đã có 10+ bài dùng `require.cache` (vd `cong_cu/thu_AMTHANH1.js`, `thu_BAOMATPOS1.js`). Chặn `database.queryOne` trước khi nạp hangDoiIn, chen một PUT giữa lúc đọc và lúc ghi là dựng được tất định.
   - Các đột biến khác mình chạy thêm, SỐNG nhưng vô hại: X-BO-IP-K (`:146 !ip[k]`, phép B5 không ca thử), X-CANH-LAM-MOI (`:151`, `canh.luc` bị làm mới mỗi lần báo — nghĩa "thấy lần đầu" chưa có ca khoá), X-BO-RA-HAS (`tim_may.js:88`), X-BO-MAT-0 (`tram_in.js:105`). X-BO-LOC-DIA-CHI (`tram_in.js:107`) thì BẮT (E3).
5. [NHẸ] `viec/TRAM-MAC-1/trang_thai.md:112` — khuôn K1 (cập nhật số sau mỗi vòng).
   - Ghi "a83a86dc → 39 đạt · 8 hỏng". Bài đã đổi sau đó (d4a831b5, 0b4349d0). Mình chạy `dot_bien.py --cay-goc a83a86dc --bai cong_cu/thu_TRAMMAC1.js` ra **35 đạt · 12 hỏng** → phải ghi lại.
   - Gốc eddf2236 vẫn đỏ: 3 đạt · 26 hỏng (mình chạy).
   - `ke_hoach.md:89` và `trang_thai.md:111` nói "ghi Phát hiện" nhưng `trang_thai.md` chưa có mục `## Phát hiện`.

NGHI NGỜ:
- `hangDoiIn.js:238-241` `luuCauHinh` ghi cột `mac`. Nếu bước 072 không chạy được thì PUT /tram trả 500 và chủ quán không sửa tay IP được (vòng 1 chỉ bọc `/may/nhan`). Ảnh hưởng hẹp.
- `hangDoiIn.js:153`: ở chế độ 2, ô `pc` bị ẩn nhưng `ip.pc` / `mac.pc` cũ (từ thời chế độ 3) vẫn tham gia luật "IP của máy khác". Nếu modem cấp IP cũ của pc cho bill thì bill bị chặn đổi mà màn không hiện gì.
- Đổi vai bằng tay (S8) làm `canh` nằm mãi và tắt tự đổi của máy đó. Lời ở `MayInMac.jsx:13` chỉ nói "thay máy in thì xoá ô…", không nói trường hợp đổi vai. Đúng phiếu (A4 "MAC giữ") nhưng dễ làm chủ quán bối rối.
- `tim_may.js:47-59`: máy có card ảo → mỗi lần dò đủ 1.024 địa chỉ ≈ 11 s. Máy tem tắt cả ngày → mỗi phút một lượt hỏi POS trễ ~11 s. Gọn hơn: có mạng chứa IP cũ thì chỉ dò mạng đó.
- [E] dùng POS giả (luật chép rút gọn). Thiếu Chromium thì [E] bị bỏ mà bài vẫn thoát 0 — khuôn có sẵn trong kho, không riêng việc này.

NGHIỆM THU:    5/7 mục có bằng chứng · mục thiếu: A6 (một phần), A7 (chưa tới bước)
- A1 có: U1, U1b, U2, U2b, E1, S1, S2, S2b, S4d, C3.
- A2 có: U3–U3h, U4–U4e, U5–U5c, U6, E2, E2b, E4, S3. Còn LỖI 1 (bị từ chối thì in vào IP cũ) và LỖI 3.
- A3 có: E3, E5. Còn hở LỖI 2.
- A4 có: S0–S9, D1. Bước 072 chỉ thêm cột (`072_mac_may_in.js:8`).
- A5 có: C1–C7 (vẽ thật bằng esbuild + React). Màn 390 px phải thử tay.
- A6 một phần: bài đỏ trên gốc; 64 đột biến + các lần mình chạy lại; npm test / `--day-du` PASS 194 · 0 (mình chạy). `/soat-bao-mat` và `cong.js chay` chưa tới bước. Khoá đua không có phép (LỖI 4).
- A7: chưa tới bước.

Các mục soát theo thứ tự:
- K3: bài đỏ trên gốc và trên bản trước vá vòng 1. Các ca vẽ thật, không dò marker (C1–C3, C6). Lỗ còn lại ở LỖI 1, 2, 4.
- K4: mình grep mọi chỗ ghi `pos_tram_in`: `hangDoiIn.js:87,161,173,240,245`, `khoaTramIn.js:41,48` — chỉ `:161` và `:240` đụng `ip` / `mac`, cả hai đã xét. Chỗ trạm dùng IP: `tram_in.js:87,103,117,123`; `:117` / `:123` hở theo LỖI 1. `backup.js:209` đã loại `pos_tram_in` khỏi khôi phục.
- K5: xem LỖI 1, 3 và NGHI NGỜ chế độ 2 / đổi vai.
- Tiền: việc này không đụng trường tiền.
- P1: `client/src` và `client/dist` cùng commit aa3b14b1; bundle `index-DDb5kOCN.js` có chuỗi mới; `--day-du` xanh.

Đơn giản / ngân sách:
- `tim_may.js:88`: chỉ bỏ IP cũ của đúng máy có MAC đó (sửa luôn LỖI 3).
- `tim_may.js:47-59`: có mạng chứa IP cũ thì chỉ dò mạng đó.
- Bài thử 570 dòng so với ngân sách ~350 (vượt ~60%).
- Phần code ~250 dòng đúng ngân sách. Không thấy chỗ lan ra ngoài Phạm vi.

CHƯA SOÁT ĐƯỢC:
- Chưa tái hiện LỖI 1 trên máy chủ thật: người gác chặn chạy script nháp (B-BIMAT-CHU). Kết luận từ đọc code `hangDoiIn.js:169-188` + `tram_in.js:100-121`.
- `arp -a` thật trên Windows, card ảo, hành vi khi mất dây mạng.
- Cách máy tem TSPL / máy bill ESC/POS phản ứng với câu hỏi trạng thái của loại kia.
- Màn 390 px.
- `/soat-bao-mat`, `cong.js chay`, A7.

BÀI HỌC:
- KHOÁ: mọi chỗ "báo trạng thái ở địa chỉ mới cùng lượt" phải có ca "POS từ chối địa chỉ mới → không giao lệnh". Thêm luật từ chối ở máy chủ thì phải rà mọi chỗ trạm đã giả định là được nhận (vòng 1 thêm luật chặn mà không xét lại thiết kế "cùng lượt").
- KHOÁ: câu ghi có điều kiện chống đua phải có ca chen giữa đọc và ghi bằng `require.cache` + đột biến gỡ điều kiện. Không được ghi "không dựng tất định được" khi kho đã có khuôn làm được.
- NGUYÊN TẮC K3: thử "đổi mạng" phải đi qua trạng thái thật (mất mạng rồi mới có mạng mới), không đổi một bước; mọi khung giới hạn thời gian phải có ca "khung vừa bị dùng hết lúc không có gì để làm".
- NGUYÊN TẮC K5: tự sửa cấu hình theo MAC phải liệt kê ca hoán đổi / dây chuyền giữa các thiết bị cùng loại; không tự xử được thì ghi Phát hiện + hướng dẫn chủ quán.
- K1: sau khi đổi bài thử, chạy lại bằng chứng đỏ và sửa số trong trang_thai.
```


## Vòng sửa 2
- Lỗi 1 (NẶNG): sửa ở TRẠM (`tram_in/tram_in.js` hoiMay + motVong), không thêm danh sách "bị từ chối" vào máy chủ.
  - Lượt dò thấy IP mới: máy đó vẫn báo `mat_ket_noi` (trạng thái hỏi ở IP POS đang lưu); chỉ `dia_chi` mang IP mới.
  - POS nhận → `cau_hinh` mang IP mới, motVong trả `true` → hỏi lại NGAY ở IP mới (không chờ nhịp) → sẵn sàng → lệnh in ra.
  - POS từ chối (vì bất cứ lý do gì: còn `canh`, `tu` lệch do sửa tay, lỗi kho) → máy vẫn "mất" → lệnh nằm CHỜ như trước bản vá.
  - Vì sao ở trạm: một chỗ, một luật ("trạm chỉ báo trạng thái ở IP POS đang lưu"), phủ mọi lý do từ chối kể cả lỗi kho bị nuốt; đổi máy chủ phải
    giữ thêm danh sách và rà mọi máy đang chung IP cũ.
  - Ca: E2c (lượt báo đổi vẫn báo MẤT · lượt kế < 600 ms, sẵn sàng), E6 (POS giả từ chối + lệnh chờ → lệnh 3 vẫn chờ, không in vào IP cũ).
- Lỗi 2: đổi mạng đặt lại khung `doLuc` (`s.doLuc = -Infinity`) → có mạng lại là dò ngay. Ca E5b (mạng rỗng một lượt rồi mạng mới; cùng trạm vừa dò ở E5).
  Không thêm "bỏ dò khi dải rỗng" — không ca nào bắt được khác biệt (dò dải rỗng chỉ đọc ARP), thêm là mã không thử.
- Lỗi 3: `timTheoMac` chỉ bỏ IP cũ của CHÍNH máy có MAC đó (`uuTien[dsMac.indexOf(m)] !== ip`). Ca U5d (dây chuyền bill .3 → .5 khi tem .5 → .6).
  Hoán đổi IP giữa hai máy vẫn không tự xử (POS chặn IP đang là IP lưu của máy khác MAC — luật vòng 1 chống đổi vai) → Phát hiện + Hướng dẫn chủ quán.
- Lỗi 4: phần [R] nạp hangDoiIn THẬT trong tiến trình (kho tệp tạm, `require.cache` cho ketNoiKho), bọc `queryOne` để chen MỘT lần ghi đúng giữa câu
  đọc và câu ghi: R0 đối chứng (không chen → đổi), R1 chủ quán Lưu IP chen giữa → sửa tay thắng, R2 cảnh báo ghi chen giữa → không đổi.
  R0–R2 xanh trên code trước vòng 2 (khoá đã có) — chứng minh bằng đột biến BV-KHOA-DUA · VS-KHOA-DUA-CHI-IP · VS-KHOA-DUA-CHI-MAC.
- Lỗi 5: sửa số bằng chứng vòng 1 (ở trên) + thêm mục `## Phát hiện`.
- Bằng chứng đỏ vòng 2: bài mới (d876687a) chạy trên code CHƯA vá vòng 2 → 59 đạt · 4 hỏng (✗ U5d · ✗ E2c `[["san_sang",0],["san_sang",1005]]` ·
  ✗ E6 `[{"id":3,"ok":false,"ma_loi":"mat_ket_noi"}]` — đúng lỗi soát báo · ✗ E5b); sau vá: 63 đạt · 0 hỏng (3 lần: 2 lần chạy riêng + đối chứng bộ đột biến).

## Phát hiện
- Đua PUT /tram ↔ trạm tự đổi (soát vòng 1 nghi ngờ): `luuCauHinh` đọc rồi ghi không điều kiện; màn Lưu đọc IP mới nhất rồi mới PUT. Trạm vừa tự đổi
  đúng trong khoảng đó → IP cũ được ghi lại; trạm tự sửa lại sau ≤ 60 s. Ảnh hưởng nhỏ, không sửa.
- [E] dùng POS giả (luật hocDiaChi chép rút gọn); luật POS thật thử riêng ở [S] (máy chủ thật) và [R] (hangDoiIn thật). Chưa có ca nối trạm thật ↔ máy chủ thật.
- Rủi ro chấp nhận (soát kế hoạch): ai có khoá trạm đọc được MAC máy in và đổi IP máy in trong dải nội bộ (khoá trạm vốn đã cho in bất cứ gì).
  Học MAC lần đầu theo kiểu "tin lần đầu" (lần đầu trạm thấy IP đó trả lời là máy in thật).
- Luật thêm (soát kế hoạch, ke_hoach.md "Sau soát kế hoạch"): chủ quán xoá trống ô IP một máy rồi Lưu → POS quên luôn MAC máy đó (thay máy in mới).
- `server/routes/backup.js:131` xuất bảng `pos_tram_in` (bỏ `ma_bam`) → file sao lưu có thêm cột `mac` (MAC máy in, IP cũ/mới). Không phải bí mật;
  khôi phục đã loại bảng này (`backup.js:209`).
- Hoán đổi IP giữa hai máy in (modem cấp bill .4 → .11 và tem .11 → .4 cùng lúc): không tự sửa được (luật chống đổi vai), không có cảnh báo vì hai
  loại máy không trả lời câu hỏi trạng thái của nhau → chủ quán sửa tay ở màn Trạm in (ghi trong Hướng dẫn). Dây chuyền (bill .4 → .11, tem .11 → .12)
  tự sửa qua hai lượt dò (≥ 60 s).
- Bước 072 hỏng thì PUT /tram trả 500 (luuCauHinh ghi cột `mac`) — chủ quán không sửa tay IP được tới khi bước nâng cấp chạy lại. `/may/nhan` thì đã bọc
  (in vẫn chạy). Ảnh hưởng hẹp (072 chỉ THÊM một cột).
- Chế độ 2: ô `pc` ẩn nhưng `ip.pc` / `mac.pc` cũ (từ thời chế độ 3) vẫn được tính trong luật "IP của máy khác" → modem cấp IP cũ của pc cho bill thì bill
  không tự đổi, màn không nói gì. Hiếm; chủ quán sửa tay.
- Đổi vai hai máy bằng tay → cảnh báo `canh` nằm lại tới khi máy cũ trả lời lại ở IP đó, và máy đó KHÔNG tự đổi IP; lời cảnh báo chỉ nói "thay máy in thì
  xoá ô, Lưu, nhập lại" — đổi vai cũng làm vậy (ghi trong Hướng dẫn).
- Máy Dell có card ảo (WSL / Hyper-V / VPN): mỗi lần dò đủ 1.024 địa chỉ ≈ 11 s (mạng chứa IP cũ được dò TRƯỚC). Máy in tắt cả ngày → mỗi phút một lượt
  hỏi POS trễ ~11 s. Gọn hơn (soát vòng 2 đề xuất): có mạng chứa IP cũ thì chỉ dò mạng đó — để việc sau nếu đo trên máy Dell thật thấy chậm.
- Bài thử cong_cu/thu_TRAMMAC1.js 673 dòng (`wc -l`), vượt ngân sách ~350 dòng thử của phiếu (phần [E] trạm thật + máy in giả + [R] chống đua).
  Mã chạy thật: `git diff --stat eddf2236 HEAD -- server tram_in client/src kiem_tra_truoc_khi_giao.js` = 248 dòng thêm (gồm 6 dòng của thu_tram.js), đúng ngân sách ~250.
- Đột biến sau vòng sửa 2 (`python3 viec/TRAM-MAC-1/dot_bien.py`, chạy hết): TỔNG 70 đột biến · BẮT 70 · SỐNG 0 · HỎNG 0 · LẠC 0;
  ĐỐI CHỨNG XANH 63 · 0. Bằng chứng đỏ bài mới trên gốc eddf2236: 3 đạt · 25 hỏng (bang_chung_do.txt).

## Soát độc lập — vòng 3 (agent /ra-soat mới, chép nguyên — lần soát CUỐI)
```
KHÔNG ĐẠT — nhưng chỉ còn lỗi NHẸ, không có lỗi NẶNG.

Tóm tắt: ba lỗi của vòng 2 đã được sửa đúng.
- Trạm không còn báo "sẵn sàng" ở IP mà POS chưa nhận.
- Đổi mạng thì đặt lại khung dò.
- Trạm chỉ bỏ IP cũ của chính máy có MAC đó.

Mình đã tự chạy lại để kiểm:
- Bài thử trên HEAD (chạy một mình): 63 đạt · 0 hỏng.
- Bài thử trên gốc eddf2236 (`dot_bien.py --cay-goc`): 3 đạt · 25 hỏng, tức là ĐỎ.
- 5 đột biến của vòng sửa 2 (VS-BAO-SAN-SANG-IP-CHUA-NHAN, BV-HOI-LAI-NGAY, BV-DOI-MANG-DAT-LAI-KHUNG, VS-BO-IP-CU-MOI-MAY, BV-KHOA-DUA): BẮT 5/5, đối chứng xanh.
- `node kiem_tra_truoc_khi_giao.js` trên HEAD: PASS 190 · FAIL 0 · CẢNH BÁO 1.
- Build `client` ra thư mục nháp được `index-DDb5kOCN.js`, trùng tên với `client/dist`.

Còn một lỗ bài thử đúng ở dòng vòng 2 vừa đổi: một đột biến làm trạm hỏi POS liên tục không nghỉ mà bài vẫn xanh (lỗi 1 bên dưới).

LỖI TÌM ĐƯỢC:
1. `tram_in/tram_in.js:141` — chưa có ca nào khoá vế "không báo IP mới thì phải ngủ theo nhịp" — K3 — NHẸ
   - Mình tự dựng đột biến `if (!lenh) return true;` (thư mục nháp, không sửa kho). Kết quả: 63 đạt · 0 hỏng, đột biến SỐNG.
   - Với đột biến đó, trạm không bao giờ chờ nhịp (`:157`). Mỗi vòng là một lần ghi vào Turso (`hangDoiIn.js:173`, cộng `donHang` / `themDonApp`), dồn dập liên tục.
   - Bài hiện có chỉ khoá một phía:
     - E2c (`cong_cu/thu_TRAMMAC1.js:474-477`) khoá "hỏi lại ngay < 600 ms".
     - `thu_tram.js:213-214` E6 chỉ khoá trần ≤ 15 s.
     - Không ca nào khoá "các lượt bình thường cách nhau ≥ nhịp".
   - Code hiện tại vẫn đúng, nên lỗi này nằm ở bài thử.
   - Sửa gọn: trong E4 (8 lượt mất, nhịp 1 s), kiểm khoảng cách giữa hai lượt liền nhau ≥ ~800 ms; hoặc trong E2c kiểm lượt i2+2 cách lượt i2+1 ≥ 800 ms. Thêm đột biến tên riêng.
2. `tram_in/tram_in.js:132` (chú thích "true = vừa in một lệnh") và `:155-157` (biến `vuaIn`) đã cũ: nay motVong còn trả true khi vừa báo IP mới (`:141`) — K1 (chú thích là khẳng định) — NHẸ.
3. `tram_in/tram_in.js:93` — đổi mạng đặt `s.doLuc = -Infinity`, nên trần DO_LAI_MS không còn áp dụng ở mỗi lần đổi mạng — K5 / A2 — NHẸ
   - Dây mạng chập chờn, hoặc card ảo WSL / Hyper-V / VPN bật tắt, thì mỗi lần đổi là một lần dò tới 1.024 địa chỉ.
   - Phiếu A3 chỉ cho bỏ "chờ đủ N lần", không cho bỏ "≤ 1 lần / 60 s".
   - Không có ca nào thử trường hợp này. Không tạo vòng hỏi dồn dập thật, vì mỗi lần dò ≥ 700 ms.
   - Cần ghi Phát hiện, hoặc giới hạn số lần đặt lại khung.
4. `tram_in/tram_in.js:105` `theoMay[k].mat = 0` không có tác dụng đo được — đơn giản / K3 — NHẸ
   - Đột biến X-BO-MAT-0 SỐNG (soát vòng 2 đã chạy).
   - Lý do: `nenDo` đã bị chặn bởi `doLuc` vừa ghi ở `:96`.
   - Bỏ dòng này, hoặc thêm ca thử.
5. Hồ sơ lệch số — K1 / K4 ("chạy lại bằng chứng → grep mọi câu trích số cũ") — NHẸ
   - `viec/TRAM-MAC-1/bang_chung_do.txt` (đoạn "Vòng sửa 1") vẫn ghi "39 đạt · 8 hỏng". `trang_thai.md:140` đã chú rằng bài hiện tại cho 35 · 12.
   - `trang_thai.md:246` ghi "chạy 2 lần liền", còn `bang_chung_do.txt` ghi "(3 lần)".
   - Bảng ca trong `ke_hoach.md` đã cũ:
     - `:56` "E4 … trong 6 s" (thực tế là 8 lượt);
     - `:61` "S7b ô trống" (thực tế là S7c);
     - `:64` "C1 dò JSX" (nay đã vẽ thật).
   - Tên ca U3e (`thu_TRAMMAC1.js:121`) còn chữ "quanh máy". Vòng 1 đã sửa chữ này trong chú thích code (`tim_may.js:13`), nhưng tên ca thì chưa.

NGHI NGỜ:
- **Mục ARP cũ** — `tim_may.js:86-92`:
  - `timTheoMac` nhận mọi mục ARP có MAC trùng trong dải. Nó không đòi IP đó phải trả lời (nối được hoặc bị từ chối) trong lượt dò.
  - Trên Windows, mục ARP "Stale" chuyển sang Delay (~5 s) rồi Probe. Trong khung `CHO_DO_MS` 700 ms, bảng vẫn hiện MAC cũ.
  - Hệ quả: máy in tắt, mà ARP còn mục của một IP cũ hơn (khác IP đang lưu), thì trạm có thể đổi IP sang địa chỉ đã chết, rồi đổi qua lại mỗi 60 s. Mỗi lần ghi một `doi`.
  - Sửa gọn: `goNhieu` ghi lại các IP có `connect` hoặc ECONNREFUSED; `timTheoMac` chỉ nhận các IP đó.
  - Chưa kiểm được trên Windows thật.
- **Chế độ 3 có hai máy ESC/POS (bill và pc):**
  - Modem cấp IP cũ của bill cho máy pc thì `hoiTrangThai(bill)` được máy pc trả lời "sẵn sàng". Lệnh bill in ra máy pha chế.
  - Đây là hành vi có từ trước bản vá; bản vá chỉ thêm cảnh báo đỏ `canh` ở màn Trạm in (`hangDoiIn.js:152`).
  - Mục Phát hiện chỉ nói tới cặp bill / tem ("không trả lời nhau"), chưa nói tới cặp máy CÙNG LOẠI. Nên thêm vào Phát hiện và Hướng dẫn A7.
- **Chế độ 3 có pc chung IP với bill:**
  - Đọc code thì đúng:
    - `tim_may.js:91`: `indexOf` trả vị trí đầu, mà `uuTien` của hai máy giống nhau;
    - `hangDoiIn.js:154-155`: pc đổi theo bill;
    - `hangDoiIn.js:146`: báo của pc bị bỏ vì `tu` khác IP đã đổi.
  - Nhưng [E] chỉ chạy chế độ 2; không có ca nào ở phía trạm cho chế độ 3.
- **Ca đo thời gian E2c:** mốc 600 ms so với nhịp 1 s, còn dư ~400 ms. `dot_bien.py` chạy 3 luồng song song có Chromium, trái lời dặn K3 "ca thời gian không chạy chung đợt nặng". Lần mình chạy thì không đỏ oan.

Các câu hỏi vòng 2 nhờ soát (K5):
- **Có lệnh in bị kẹt không:** không. POS từ chối thì máy vẫn báo mất, nên lệnh nằm CHỜ. E6 khoá điều này (`thu_TRAMMAC1.js:480-499`), và `tramNhan` chỉ giao lệnh cho máy đang sẵn sàng (`hangDoiIn.js:179`).
- **Có vòng hỏi dồn dập không:** không, với code hiện tại.
  - POS từ chối thì có đúng MỘT vòng hỏi lại ngay. Ở vòng đó `mat` = 1 < 2 và `doLuc` vừa ghi, nên không dò nữa và trả false (`tram_in.js:94-96`, `:141`).
  - Chỉ đột biến ở lỗi 1 mới tạo ra vòng dồn dập.
- **Luồng hợp lệ:** POS nhận thì vòng kế in ra. POS từ chối, hoặc lỗi kho / 5xx, thì lệnh chờ và trạm tự hỏi lại theo nhịp.
- **K4:** grep mọi chỗ trạm dùng IP: `tram_in.js:88, 91, 100, 104, 107, 111, 117, 121, 123`. Chỉ còn hỏi / gửi ở `cauHinh.ip`; chỗ hỏi ở `moi` đã gỡ. Không thấy chỗ nào sót.
- **Đường tiền:** không đụng tới (diff không có file tiền).
- **P1:** vòng 2 không sửa `client/`. Lần cuối sửa `client/` là aa3b14b1; dist khớp src (mình đã build lại để so).

NGHIỆM THU: 5/7 mục có bằng chứng · mục thiếu: A6 (một phần), A7 (chưa tới bước)
- A1 ✓ — U1, U1b, U2, U2b, E1, S1, S2, S2b, S4d.
- A2 ✓ — U3–U3h, U4–U4e, U5–U5d, U6, E2, E2b, E2c, E4, E6, S3. Lưu ý lỗi 3 và nghi ngờ ARP cũ.
- A3 ✓ — E3, E5, E5b.
- A4 ✓ — S0–S9, R0–R2, D1; `072_mac_may_in.js:8` chỉ THÊM cột.
- A5 ✓ — C1–C7 (vẽ thật). Màn 390 px chưa thử, phải thử tay.
- A6 một phần:
  - đã có: bài đỏ trên gốc (mình chạy), npm test PASS 190 · 0 (mình chạy), dist khớp src (mình build);
  - đột biến: 70 BẮT theo máy chính; mình chạy 5 cái của vòng sửa 2, BẮT 5/5;
  - còn lỗ: đột biến ở lỗi 1 sống;
  - `/soat-bao-mat` và `cong.js chay`: chưa tới bước;
  - `--day-du` đầy đủ: mình chưa chạy (chỉ tự build để so dist).
- A7: chưa tới bước.

Đơn giản:
- `tram_in.js:105` dòng thừa (lỗi 4).
- Bài thử 673 dòng, vượt ngân sách ~350; đã ghi Phát hiện.
- Code chạy thật thêm 248 dòng (`git diff --stat`), đúng ngân sách ~250.
- Không thấy file nào ngoài Phạm vi.

CHƯA SOÁT ĐƯỢC:
- `arp -a` thật trên Windows: thứ tự dòng, mục Stale / Unreachable còn hiện bao lâu. Card ảo, rút dây, dây chập chờn trên máy Dell thật.
- Máy bill và máy pc (cùng loại ESC/POS) trả lời câu hỏi trạng thái của nhau trên máy thật.
- Màn 390 px.
- `--day-du` đầy đủ (phần giả lập quầy), `/soat-bao-mat`, `cong.js chay`, A7.

BÀI HỌC:
- KHOÁ: mỗi lần đổi giá trị trả về điều khiển việc ngủ / lặp (`motVong` → `chay`) phải có ca hai phía: "trả true → hỏi ngay" VÀ "trả false → chờ đủ nhịp". Kèm đột biến "luôn true" phải BẮT.
- KHOÁ: dòng trạng thái không có tác dụng đo được (đột biến gỡ nó mà vẫn xanh) thì bỏ, hoặc thêm ca thử — không giữ lại "cho chắc".
- NGUYÊN TẮC K5: đặt lại một khung giới hạn tần suất theo sự kiện (đổi mạng) thì phải hỏi "sự kiện đó lặp liên tục thì sao" và ghi trần.
- NGUYÊN TẮC K1: dò theo bảng ARP thì phân biệt mục ARP CÒN SỐNG với mục cũ — chỉ tin IP vừa trả lời trong chính lượt dò.
- K1 / K4: sau mỗi vòng sửa, grep cả `bang_chung_do.txt` / `ke_hoach.md` / `trang_thai.md` tìm mọi con số và tên ca cũ.
```

## Vòng sửa 4 (chat soát thay — LUAT_XAY_APP §6.5: hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ)
Chỉ sửa đúng 5 lỗi lần soát cuối nêu; không gọi agent soát nữa.
- Lỗi 1 (bài thử): ca E4b — 8 lượt máy in tắt hẳn (không in, không báo IP mới): 7 khoảng giữa các lượt đều ≥ 800 ms (nhịp 1 s). Đột biến VS-HOI-DON-DAP
  (`if (!lenh) return true;` — hỏi dồn dập) → BẮT ở E4b. Code không đổi (đúng sẵn) — lỗ ở bài thử.
- Lỗi 2: chú thích motVong ("true = vừa in một lệnh hoặc vừa báo IP mới … ; false = chờ nhịp") + đổi tên biến `vuaIn` → `hoiNgay` (tram_in.js chay).
- Lỗi 3: GHI Phát hiện (dưới) — không thêm trần: mỗi lần đổi mạng là một sự kiện thật của card mạng, mỗi lần dò ≥ 700 ms (CHO_DO_MS) nên không thành
  vòng dồn dập; thêm trần là mã + ca thử mới ngoài 5 lỗi.
- Lỗi 4: bỏ dòng `theoMay[k].mat = 0` (tram_in.js hoiMay) — không có tác dụng đo được (đột biến X-BO-MAT-0 sống ở soát vòng 2): `doLuc` vừa ghi đã chặn dò lại.
- Lỗi 5: sửa số / tên ca lệch: bang_chung_do.txt (39 · 8 → kèm 35 · 12; "3 lần"), trang_thai.md ("2 lần liền" → 3 lần), ke_hoach.md bảng ca (E4 8 lượt +
  E4b, S7b / S7c, A5 vẽ thật, U3 "khối căn theo bội 1.024"), tên ca U3e trong bài thử.
- Nghi ngờ lần soát cuối → Phát hiện (không sửa: ngoài 5 lỗi): mục ARP cũ chưa hết hạn; chế độ 3 hai máy cùng loại ESC/POS trả lời nhau; [E] chỉ chế độ 2;
  ca thời gian E2c / E4b chạy trong bộ đột biến 3 luồng.
- Phát hiện thêm (vòng 4):
  - Lỗi 3 soát vòng 3: đổi mạng đặt lại khung DO_LAI_MS → dây mạng chập chờn / card ảo WSL · Hyper-V · VPN bật tắt liên tục thì mỗi lần đổi là một lần dò
    (tới 1.024 địa chỉ, ≥ 700 ms). Phiếu A3 chỉ cho bỏ "chờ đủ N lần". Nếu đo trên máy Dell thật thấy dò dày → thêm trần số lần đặt lại khung (việc sau).
  - Mục ARP cũ: timTheoMac nhận mọi mục ARP có MAC trùng trong dải, không đòi IP đó vừa trả lời trong lượt dò. Windows giữ mục Stale vài giây → máy in tắt mà
    ARP còn mục của một IP cũ HƠN (khác IP đang lưu) thì trạm có thể đổi sang địa chỉ đã chết, rồi 60 s sau đổi tiếp. Gọn: goNhieu ghi các IP nối được /
    bị từ chối, timTheoMac chỉ nhận các IP đó. Cần đo `arp -a` thật trước (CHƯA KIỂM).
  - Chế độ 3 (bill + pc đều ESC/POS): modem cấp IP cũ của bill cho máy pc → máy pc trả lời "sẵn sàng" thay bill, lệnh bill ra máy pha chế. Có từ trước bản vá;
    bản vá chỉ thêm cảnh báo đỏ ở màn Trạm in. Ghi trong Hướng dẫn chủ quán. [E] chỉ thử chế độ 2 (chế độ 3 thử ở [S] S6 phía máy chủ).
  - Ca thời gian E2c (< 600 ms) / E4b (≥ 800 ms) chạy trong bộ đột biến 3 luồng có Chromium (K3: ca thời gian không chạy chung đợt nặng) — các lần chạy
    tới giờ không đỏ oan; đỏ oan thì chạy riêng tên đó.
- Kiểm sau vòng sửa 4: bài thử 64 đạt · 0 hỏng; đột biến chạy lại hết: TỔNG 71 · BẮT 71 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng 64 · 0);
  `npm test -- --day-du`: PASS 194 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ packages.js:196).

## Soát bảo mật
/soat-bao-mat (bước 8b): MỘT subagent độc lập chỉ đọc, lời nhắc /security-review của Anthropic + Tiền lệ của kho. Số lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được gì → không cần bước 3 lọc). Báo cáo chép nguyên văn (chỉ hạ tiêu đề một bậc):

### Kết quả soát bảo mật — nhánh viec/TRAM-MAC-1 (eddf2236^..HEAD)

Mình không tìm thấy lỗ hổng nào ở mức tin cậy ≥ 7/10. Mình chỉ đọc, không sửa tệp nào, không chạy bài thử.

Đã đọc hết `/tmp/claude-0/s/104376564333/scratchpad/diff_bm.txt` (505 dòng) và đối chiếu với mã hiện tại trong `server/routes/in.js` (dòng 20–150: `xacThucTram`, `/tep/:ten`, GET và PUT `/tram`) và `server/utils/hangDoiIn.js` (`MAY_CUA` ở dòng 14).

#### Những gì đã soát, kèm kết luận

1. **Xác thực cửa `POST /may/nhan`** (`server/routes/in.js`, khoảng dòng 59–60). Cửa này vẫn đi qua `xacThucTram`: khoá dạng `Tram <khoá>`, kiểm bằng `K.khoaDung`, sai nhiều lần thì chặn theo IP. Trường mới `dia_chi` chỉ được xử lý sau khi khoá đúng, nên không có đường vòng qua xác thực.

2. **Trạm được đổi IP máy in** (`hocDiaChi`, `server/utils/hangDoiIn.js`, khoảng dòng 176–201):
   - Chỉ duyệt các khoá cố định của `MAY_CUA` (`bill`, `tem`, `pc`), nên không ghi được khoá lạ hay `__proto__` vào JSON.
   - IP phải qua `net.isIPv4` và nằm trong ba dải nội bộ (NOI_BO), không trỏ được ra Internet hay 127.x hay 169.254.
   - MAC phải đúng mẫu `AA:BB:CC:DD:EE:FF`, khác 00…, không phải địa chỉ multicast hay quảng bá.
   - Trường `tu` phải bằng IP đang lưu. Đổi IP thì MAC phải trùng, máy không có cảnh báo, và IP mới không thuộc máy khác MAC.
   - Câu ghi có điều kiện `WHERE ip = ? AND mac = ?` theo giá trị vừa đọc, tham số hoá đầy đủ, nên không có SQL injection. Nếu đua với PUT `/tram` thì bản chủ quán sửa tay thắng.
   - Lỗi ở bước này chỉ ghi log (`e.message`), không lộ khoá và không chặn đường in.
   - Kịch bản đã cân nhắc: người có khoá trạm đọc MAC từ `cau_hinh.mac`, rồi gửi `dia_chi` để chuyển máy in sang một IP nội bộ khác. Mình không báo là lỗi: người có khoá trạm vốn đã nhận được mọi lệnh in qua chính cửa này, nên không được thêm quyền. Đích mới cũng bị giới hạn trong mạng nội bộ và cổng máy in mà trạm tự nối tới.

3. **PUT /tram và `luuCauHinh`.** Route vẫn chỉ cho chủ quán (`authenticate` + `chiChuQuan`) và vẫn kiểm `isIPv4`. MAC được giữ lại chỉ cho các máy còn IP, câu ghi có tham số. GET `/tram` trả thêm `mac` nhưng chỉ cho chủ quán, MAC không phải dữ liệu nhạy cảm.

4. **Cửa tải tệp công khai `/tep/:ten`.** Chỉ thêm `tim_may.js` vào danh sách trắng `TEP_TRAM`, tên tệp vẫn so bằng `includes`, nên không đi lạc thư mục được. Tệp mới chỉ chứa mã của trạm, không có bí mật. Bộ cài `cai_tram_in.cmd` chỉ thêm tên tệp vào danh sách cố định.

5. **Mã trạm** (`tram_in/tim_may.js`, `tram_in/tram_in.js`):
   - `arp -a` chạy bằng `execFile` với đối số cố định, không qua shell, nên không chèn lệnh được.
   - Dải dò lấy từ giao diện mạng của chính máy, chỉ dải nội bộ, tối đa 1 024 địa chỉ. Trạm chỉ thử nối ra cổng máy in và đóng ngay, không gửi dữ liệu và không mở cổng nghe.
   - Cờ `--arp` và `--mang` lấy từ dòng lệnh, coi là tin cậy.
   - `dia_chi` gửi đi không chứa khoá. Trạm vẫn không tự in lại.

6. **Giao diện** (`client/src/pages/TramIn/MayInMac.jsx`, `index.jsx`). Hiển thị qua JSX, không dùng `dangerouslySetInnerHTML`. Mọi giá trị hiện ra (MAC, IP, giờ) đã được máy chủ kiểm mẫu. `gopIpKhiLuu` là logic phía màn hình; máy chủ vẫn kiểm lại ở PUT.

7. **Bước nâng cấp 072** chỉ thêm cột qua `themCot`, không có dữ liệu từ ngoài vào.

8. **`kiem_tra_truoc_khi_giao.js`** chỉ thêm một dòng `chayBaiThat`, không nới phép kiểm nào.

#### Nhận xét phụ (không phải lỗ hổng, tin cậy dưới 5/10)
Mô hình vẫn tin mạng LAN như trước. Một thiết bị trong mạng quán giả MAC của máy in có thể hứng bản in sau khi máy in đổi IP. Nhưng trước nhánh này, chiếm IP cũ cũng đã cho kết quả tương tự, nên đây không phải bề mặt tấn công mới. Mình chỉ ghi để chủ quán biết.

SOÁT BẢO MẬT: ĐẠT

## Bài học
Gom sự cố (bước 11.1):
- Người gác chặn 25 lệnh (`.tu_chay_nhat_ky.jsonl`): B-PHANTICH 9 (ghép python / grep / tail sau lệnh chạy script, `node --check` sau `&&`),
  B-BIMAT-CHU 5 (heredoc / python ghi trạng thái hoặc bài thử có chữ khoá; chạy bài thử chưa commit), B-CHUONGTRINH 5 (`xargs`, `for`, `until`),
  B-CD-VITRI 2, B-MANOI 1, B-DICHCHU 1, SED-I 1, CC-LA 1 (SendMessage — gọi soát vòng 2 bằng agent MỚI).
- Bài đỏ bất ngờ: kho nông làm 3 bài cũ đỏ (`bad revision`) → `git fetch --unshallow`; thu_tram.js đỏ trên gốc bằng SẬP (thiếu tệp) chứ không bằng phép.
- Lỗi agent soát bắt: vòng 1 (4 lỗi: card ảo chiếm dải, kiểu chuỗi, đổi vai tự đổi, bài thử dò chuỗi), vòng 2 (1 NẶNG: POS từ chối IP mới mà trạm vẫn
  báo sẵn sàng → in vào IP cũ — do luật chặn vòng 1 thêm mà không xét lại thiết kế "cùng lượt"; 4 nhẹ), vòng 3 (5 nhẹ — vòng sửa 4 chat soát thay).
- Vượt ngân sách: bài thử 673 dòng / ~350.

Xếp ngăn (bước 11.2):
- KHOÁ (đã làm trong Phạm vi): ca "POS từ chối địa chỉ mới → lệnh không bị giao" (E6) + "lượt báo đổi vẫn báo mất" (E2c); ca chen giữa đọc / ghi bằng
  `require.cache` (R0–R2) + 3 đột biến gỡ khoá; giá trị trả về điều khiển ngủ / lặp có ca HAI phía (E2c hỏi ngay · E4b chờ đủ nhịp) + đột biến "luôn true";
  ca "đổi mạng đi qua mất mạng" (E5b); ca dây chuyền (U5d); ca "sai KIỂU" ở cổng nhận dữ liệu trạm (S4e).
- KHOÁ (đề xuất, ngoài Phạm vi — chat soát duyệt): `tu_chay` người gác báo rõ hơn khi chặn `node --check <bài có chữ khoá>` (hiện B-PHANTICH / B-BIMAT-CHU
  lẫn nhau) — đề xuất thêm vào `tu_chay/skill_lam_viec.md` một dòng "kiểm cú pháp bài có chữ khoá: commit rồi chạy bài, không `node --check`".
- NGUYÊN TẮC (đề xuất KHUON_LOI.md — ngoài Phạm vi, không tự sửa):
  - K5 · Thêm một luật TỪ CHỐI ở máy chủ → rà mọi chỗ máy khách đã giả định "được nhận" (TRAM-MAC-1: trạm báo sẵn sàng ở IP mới cùng lượt; POS từ chối
    thì lệnh vào IP cũ thành lỗi — soát vòng 2). Tự sửa cấu hình theo định danh (MAC) phải liệt kê ca hoán đổi / dây chuyền giữa thiết bị cùng loại.
  - K3 · Đặt lại một khung giới hạn tần suất theo sự kiện (đổi mạng) → hỏi "sự kiện lặp liên tục thì sao", ghi trần; mọi khung thời gian có ca "khung vừa
    bị dùng hết lúc không có gì để làm" (E5b).
  - K1 · "Không dựng tất định được" chỉ được ghi sau khi tìm khuôn sẵn trong kho (10+ bài `require.cache` chen giữa đọc / ghi) — vòng 1 ghi sai.
  - K1 · Máy Windows thật có card ảo (WSL / Hyper-V / VPN): "mạng của máy = mạng quán" là giả định; dò ARP phải phân biệt mục còn sống với mục cũ.
- BỎ: kho nông `bad revision` (môi trường, bước 1.3 đã có `--unshallow`); `sed -i`, `until`, SendMessage bị chặn — luật người gác đã ghi rõ, làm theo.
- Dọn (11.3): không đề xuất xoá lời dặn nào.

## Báo cáo 7 mục
```
VIỆC:        TRAM-MAC-1 — Trạm in tự tìm máy in theo MAC khi số IP đổi
ĐÃ SỬA:      tram_in/tim_may.js (mới) — phân tích ARP, dải dò theo mặt nạ thật (trần 1.024, mạng chứa IP cũ trước), thử nối song song ≤ 64, timTheoMac, nenDo
             tram_in/tram_in.js hoiMay / motVong — học MAC (đọc ARP ≤ 1 lần / 60 s), mất ≥ 2 lượt (bật lên / đổi mạng: lượt đầu) → dò ≤ 1 lần / 60 s / máy,
               báo { ip, mac, tu }; lượt báo đổi máy vẫn báo mất, POS nhận → hỏi lại ngay
             tram_in/cai_tram_in.cmd + server/routes/in.js TEP_TRAM — tải thêm tim_may.js; /may/nhan chuyển dia_chi; GET /tram trả mac
             server/utils/hangDoiIn.js hocDiaChi / tramNhan / luuCauHinh — học MAC, cảnh báo MAC khác, đổi IP chỉ khi IP nội bộ + MAC trùng + tu = IP lưu +
               không cảnh báo + IP không của máy khác; pc cùng IP đổi theo; ghi doi; câu ghi có điều kiện ip + mac; lỗi học chỉ ghi log; PUT giữ MAC
             server/nang_cap/072_mac_may_in.js — cột mac (chỉ THÊM)
             client/src/pages/TramIn/MayInMac.jsx (mới) + index.jsx — MAC / tự đổi / cảnh báo dưới ô IP, Lưu không ghi ngược IP trạm vừa đổi; client/dist build lại
             kiem_tra_truoc_khi_giao.js — chạy thêm cong_cu/thu_TRAMMAC1.js
BÀI THỬ:     cong_cu/thu_TRAMMAC1.js trên gốc eddf2236 → ĐỎ 3 đạt · 25 hỏng; trước vòng sửa 1 → 39 · 8; trước vòng sửa 2 → 59 · 4 (U5d, E2c, E6, E5b);
             sau vá → XANH 64 đạt · 0 hỏng. tram_in/thu_tram.js trên gốc → ĐỎ 30 · 2 (T1, T4); sau vá → 32 · 0.
             Đột biến: 71 đột biến · BẮT 71 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng XANH 64 · 0). npm test -- --day-du: PASS 194 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ packages.js:196, không thuộc việc này).
ĐÃ RÀ K4:    grep "pos_tram_in" server/ → hangDoiIn.js (docTram, tramNhan, hocDiaChi, luuCauHinh), khoaTramIn.js (chỉ ma_bam), backup.js:131/209 — chỉ
             hocDiaChi + luuCauHinh ghi ip / mac, cả hai đã xét (khoá đua, giữ MAC); grep "cauHinh.ip" tram_in/tram_in.js → mọi chỗ hỏi / gửi đều ở IP POS đang
             lưu (chỗ hỏi ở IP mới đã gỡ, vòng 2); grep "typeof ip[k] === 'string'" in.js PUT ↔ ipNoiBo / macHopLe kiểm kiểu như PUT (vòng 1).
CHƯA KIỂM:   `arp -a` THẬT trên Windows (dạng dòng, mục Stale / Unreachable còn bao lâu — trạm có thể đổi sang IP đã chết rồi đổi lại sau 60 s);
             thời gian nối thật tới IP trống trên Windows (CHO_DO_MS 700 ms chưa đo); máy Dell thật có card ảo / VPN / dây chập chờn không;
             máy in thật (ESC/POS bill / pc, TSPL tem) trả lời câu hỏi trạng thái của nhau ra sao; màn Trạm in ở 390 px (chủ quán thử tay);
             trạm thật nối máy chủ POS thật (bài [E] dùng POS giả; luật POS thử riêng ở [S] máy chủ thật và [R]); chế độ 3 ở phía trạm ([E] chỉ chế độ 2).
GIT:         403d7d77 TRAM-MAC-1: soát bảo mật — ĐẠT (0 lỗ hổng)
             edb8b58a TRAM-MAC-1: bang_chung_do — vòng sửa 4, SỐ CA 64
             (cộng các commit ghi trang_thai sau đó — xem dòng HEAD ĐÃ KIỂM)
BÀI HỌC:     KHOÁ 6 (làm trong Phạm vi) + 1 đề xuất · NGUYÊN TẮC 4 (đề xuất KHUON_LOI.md) · BỎ 3 — chi tiết ở ## Bài học
```

Nghiệm thu — đếm đủ:
- A1 tự học MAC: U1, U1b, U2, U2b (ARP hai dạng, dòng rác, MAC 00 / quảng bá / multicast) · E1 (trạm thật báo { ip, mac HOA, tu }) · S1 (POS học) ·
  S2, S2b (MAC khác → cảnh báo, không đè; hết cảnh báo) · S4d · C3 (cảnh báo đỏ trên màn). ✓
- A2 tự tìm lại: U3–U3h (dải theo mặt nạ thật /24 /23 /22 /16, trần 1.024, card ảo), U4–U4e (nenDo: 2 lượt, 60 s, chưa MAC → không), U5–U5d, U6 (64 song song) ·
  E2, E2b, E2c (dời IP → tìm lại, lệnh kế in ở máy mới, hỏi lại ngay) · E4, E4b (trần dò 1 lần / 60 s, MAC khác trong dải không nhận, chờ đủ nhịp) · E6. ✓
- A3 bật lên là chạy: E3 (khởi động), E5 (đổi mạng), E5b (mất mạng rồi có mạng mới). ✓
- A4 POS nhận an toàn: S5 (401) · S4, S4b, S4e (IP nội bộ, ca ngay trên / dưới, sai kiểu) · S3 (MAC khác) · S6 (chế độ 2 / 3: pc theo bill) · S2c (doi lúc giờ VN) ·
  S7, S7b, S7c (sửa tay thắng, MAC giữ, ô trống quên MAC) · S8, S8b (không tự đổi khi cảnh báo / IP của máy khác) · S9 (lỗi học không chặn in) · R0–R2 (đua) ·
  D1 (bước 072 chỉ THÊM). ✓
- A5 màn Trạm in: C1–C3, C6 (vẽ MayInMac.jsx thật), C4 (không thêm nút — 10 nút như cũ), C7 (gắn vào màn); 390 px: chủ quán thử tay (CHƯA KIỂM). ✓ (trừ 390 px)
- A6: bài đỏ trên gốc (bang_chung_do.txt) · đột biến VS + BV mỗi chỗ chặn (bảng "Chỗ vá → đột biến") · npm test / --day-du · /ra-soat 3 vòng + vòng 4 chat soát
  thay · /soat-bao-mat ĐẠT · cong.js chay (dưới). ✓
- A7: mục "Hướng dẫn chủ quán" dưới. ✓

SOÁT LẦN CUỐI: chat soát thay

Cổng: `node tu_chay/cong.js chay . acb30874 HEAD viec/TRAM-MAC-1` ở HEAD 35ad837b, cây sạch:
· CẢNH BÁO A16: `cong_cu/thu_TRAMMAC1.js` chạy trên gốc in 28 ca ≠ 64 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
  (đúng là bài dừng sớm trên gốc: phần [U] sập vì gốc chưa có tram_in/tim_may.js, [E] không có trạm mới — bang_chung_do.txt)
✓ CỔNG CHẠY ĐẠT

## Hướng dẫn chủ quán
Việc này là gì: từ bản mới, khi modem cấp số IP khác cho máy in (như chiều 07.12 máy BILL đổi từ .4 sang .11), trạm in trên máy Dell tự tìm lại máy in
theo "số khung" (MAC) của nó trong khoảng nửa phút, bạn không phải sửa tay nữa. Bạn chỉ cần cài lại trạm in MỘT lần:

1. Chờ bản mới lên quầy (sau khi bạn bấm Merge nhánh này, Render tự cập nhật vài phút).
2. Trên máy Dell: bấm chuột phải vào chấm "Trạm in" ở góc phải dưới màn hình (cạnh đồng hồ) → chọn "Tat tram in".
3. Vẫn trên máy Dell, mở trình duyệt vào POS → màn "Trạm in" → bấm "Tải bộ cài trạm in (Windows)".
4. Mở thư mục Tải về, bấm đúp tệp `cai_tram_in.cmd`. Windows có hỏi thì bấm "Thêm thông tin" → "Vẫn chạy". Bộ cài KHÔNG hỏi lại khoá trạm (dùng khoá cũ).
5. Chờ dòng "Xong", chấm Trạm in ở góc màn hình chuyển xanh.
6. In thử một đơn. Khoảng 1 phút sau, mở màn Trạm in: dưới ô IP máy bill (và máy tem) hiện một dòng chữ nhỏ "MAC 6C:C1:…" — trạm đã học xong máy in.
7. Từ giờ máy in đổi IP thì trạm tự đổi theo; màn Trạm in ghi "tự đổi … → … lúc …". Nhớ: máy in và máy Dell phải cắm chung modem / bộ chia của quán.
   Ba trường hợp vẫn phải sửa tay ở màn Trạm in: (a) thay máy in mới hoặc đổi vai hai máy — màn hiện dòng đỏ "⚠ Máy khác…" → xoá trống ô IP đó, bấm Lưu,
   rồi nhập IP mới, Lưu lại; (b) hai máy in đổi chỗ IP cho nhau cùng lúc; (c) chế độ 3 máy mà máy pha chế lấy đúng IP cũ của máy bill.
HEAD ĐÃ KIỂM: 35ad837b

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 5f27bf8e
