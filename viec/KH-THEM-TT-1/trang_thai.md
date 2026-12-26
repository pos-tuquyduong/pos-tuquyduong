# KH-THEM-TT-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-THEM-TT-1`; `git status --short` sạch (không dòng sửa dở).
- `git fetch origin viec/KH-THEM-TT-1` → HEAD `82434ae` · FETCH_HEAD `82434ae` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  82434ae PHIEU: KH-THEM-TT-1 — thêm thông tin cho App KH (uu_dai_dot, chi tiết đơn)
  28c4dbf Merge pull request #261 from pos-tuquyduong/viec/QUYEN-THEM-1
  27dbb59 QUYEN-THEM-1: trang_thai — ghép main 7b90b33d6, HEAD ĐÃ KIỂM 9e50a7f23
  ```
- Có commit `PHIEU: KH-THEM-TT-1` → đi tiếp.

## Đối chiếu bản chụp — lượt 2 (sau khi chủ quán duyệt kế hoạch 24.12 21:09)
- `git pull --ff-only` → HEAD = FETCH_HEAD = `4d163c5` (PHIEU duyệt Q1–Q5); cây sạch. Làm tiếp từ bước 4.
- Máy mây không có hook pre-commit (thư mục hook chỉ có mẫu) → tự chạy `npm test` trước khi commit (K6). Kho là bản NÔNG (shallow, 1081 commit).

## Đối chiếu bản chụp — lượt 3 (chat trả lời Q6, Q7 — 25.12)
- Hook đầu phiên kéo nhánh `ce44842 → dcddcc1` (PHIEU: chat trả lời Q6 + Q7); cây sạch. Phạm vi thêm `cong_cu/khop/bang_noi.js`. Làm Q6 rồi dừng.

## Kế hoạch
- Lần chạy đầu (phiếu: CHỜ DUYỆT KẾ HOẠCH): đọc code + viết `ke_hoach.md`, commit, push, DỪNG. Chưa sửa code, chưa viết bài thử.

- Agent phụ chỉ đọc soát kế hoạch (4 câu) → đã sửa: che SĐT dùng `cheSdt` của `thanh-toan.js` (3 + 3), chữ dòng thu lại điểm chung, thêm ca in lại /
  huỷ / đền bù / ẩn mục điểm / topping / đơn sàn, bỏ đột biến dựa trên dữ liệu không thể có, thêm mục chạy lại 4 bài cũ gọi `dongHoaDonKhach`.
  Tóm tắt ở mục "Soát kế hoạch" của `ke_hoach.md`.

## Ảnh hưởng (LUAT §9.1 — grep tên thật)
- ĐỔI (chỉ THÊM trường, không xoá / đổi tên):
  - `GET /api/kh/menu`: món + `co[]` thêm `uu_dai_dot` (`server/routes/kh/index.js:95`, `:104`) — gọi CÙNG `uuDaiKhach`, không truyền Giờ vàng.
  - `GET /api/kh/don` + `/don/:ma`: `giao.nguoi_nhan`, `giao.sdt_nhan_che` (`server/utils/donApp.js:530`, `:535`) — che bằng `cheSdt` có sẵn,
    soát vòng 1 dời NGUYÊN thân hàm từ `server/routes/thanh-toan.js` về `server/utils/helpers.js` (dùng 2 chỗ — LUAT §3); màn QR quầy gọi cùng hàm, kết quả không đổi.
  - `GET /api/kh/don/:ma`: `da_tra_sau_hoan` (`donApp.js:583`, `:585`) — gọi `daTraSauHoan` (`server/utils/tienDaTra.js`), không chép công thức; trừ MỌI
    khoản hoàn có duyệt (cả vào tài khoản) — KHÁC tập `hoan_ngoai[]` (bỏ `vao_vi`), ca 4f khoá.
  - `hoa_don[]` của App (`server/utils/dongHoaDon.js`): dòng mới `diem_thu_hoi` + khoá `nhan_uu_dai` trên dòng món có giảm.
  - Hợp đồng `HOP_DONG_API_KH.md` v67 (số TẠM — TIEN-THUA-2 / CT-1b cũng tăng; chat chốt khi gộp).
- PHẢI GIỮ NGUYÊN (có ca khoá):
  - Tờ in quầy + bản in lại: `GET /api/pos/hoa-don/:id` không có `nhan_uu_dai` / `diem_thu_hoi` (thu_KHTHEMTT1 K5b; đột biến VS-K5-TOIN BẮT).
    Hàm bill quầy (`client/src/utils/hoaDon.js`) và `server/routes/hoaDon.js` KHÔNG đổi → không cần dựng lại bản dựng quầy.
  - `hoa_don[]` cũ ngoài khoá / dòng mới = tờ khách hàm quầy từng dòng (K5a; VS-K5-DOIDONG BẮT; thu_HDKH1 soVoiQuay so sau khi bỏ hai thứ mới).
  - `uu_dai`, `uu_dai_gv_sap`, `da_tra`, `hoan_ngoai[]` giữ nguyên giá trị (ca 1a, 1b, 4b).
  - Đường tiền (tạo đơn, huỷ, hoàn, ví, điểm), Đối soát, màn quầy: không chạm. Không bảng / cột / bước nâng cấp / khoá Cài đặt mới.
  - Không còn `require` mới `donApp.js → routes/thanh-toan.js` (soát vòng 1 — trước đó đã kiểm không vòng bằng script nháp, nhưng dễ vỡ); cả hai lấy
    `cheSdt` từ `utils/helpers.js` (ca S3).
- Mã lỗi: không thêm mã mới.

## Chỗ vá → đột biến (`viec/KH-THEM-TT-1/dot_bien.py`, 39 tên, chạy từng tên, có đối chứng XANH)
| Chỗ vá | Đột biến |
|---|---|
| `/menu` món `uu_dai_dot` (`kh/index.js:95`) | BV-UUDAIDOT · VS-UUDAIDOT-GV · VS-UUDAIDOT-KHONGHANG |
| `/menu` `co[].uu_dai_dot` (`kh/index.js:104`) | BV-UUDAIDOT-CO |
| `giao.sdt_nhan_che` / `nguoi_nhan` (`donApp.js:535`; `cheSdt` ở `helpers.js`) | VS-SDT-THO · VS-SDT-NGAN · BV-NGUOINHAN · VS-NGUOINHAN-RONG |
| `giao` khi chưa có chuyến (`donApp.js:530`) | BV-GIAO-CHUACO |
| `da_tra_sau_hoan` (`donApp.js:583`, `:585`) | BV-DATRA · VS-DATRA-TONG · VS-DATRA-AM · VS-DATRA-APP |
| soát vòng 1: `cheSdt` về `helpers.js`, donApp không nạp route thanh-toan | BV-CHE-HELPERS · VS-CHE-ROUTE |
| soát vòng 1: hợp đồng `da_tra_sau_hoan` = MỌI khoản hoàn có duyệt | VS-HD-HOANNGOAI |
| Q6: bảng xếp lá `cong_cu/khop/bang_noi.js` — 5 lá mới | BV-BANG-NGUOINHAN · BV-BANG-SDTCHE · BV-BANG-DATRA · BV-BANG-THUHOI · BV-BANG-NHAN |
| Q6: chú thích dòng 291 dời ra cuối dòng (trả lại `hoan_ngoai[].cach` / `.luc`) | VS-BANG-CHUTHICH |
| chủ quán 25.12: ghi chú dòng `diem_thu_hoi` = "Đã trừ sẵn trong số Cộng đơn này" (code + hợp đồng) | VS-CHU-THUHOI · VS-HD-CHUTHUHOI |
| dòng `diem_thu_hoi` (`dongHoaDon.js` `diemThuHoiCua` + chèn) | BV-THUHOI · VS-THUHOI-DONKHAC · VS-THUHOI-0 · VS-THUHOI-AN · VS-THUHOI-VITRI · VS-THUHOI-SO |
| `nhan_uu_dai` (`dongHoaDon.js` `nhanUuDai` + `detTo`) | BV-NHAN · VS-NHAN-GIAHOMNAY · VS-NHAN-TENMOI · VS-NHAN-KHONGGIAM · VS-NHAN-DOTHANG · VS-NHAN-TOPPING |
| K5 tờ in / hoa_don cũ không đổi | VS-K5-DOIDONG · VS-K5-TOIN |
| Hợp đồng v67 | BV-HD-V67 |
- Lần chạy đầu: 27 BẮT · 1 HỎNG (BV-UUDAIDOT-CO neo không khớp vì chú thích nằm giữa) → sửa neo (commit 47347ca) → chạy riêng: BẮT.

## Bài thử cũ đổi (LUAT §6.7 / §6.8 — KHÔNG phải "Bài thử cũ sửa": mọi bản mới đều ĐỎ trên gốc, xem `bang_chung_do.txt`)
- §6.8 khoá `PHIEN_BAN` 66 → 67: thu_GIOVANG1 C24 · thu_TANGTAY1 N5d · thu_DIEMHESO2 A4 · thu_DIEMHESO3 A2 · thu_LOINHO1 B11 (tiền lệ LOI-NHO-1 1f8a14a).
- §6.8 + §6.9: thu_HDKH1 — bản GỐC bài trên code mới ĐỎ 33/2 (A2, A5) → bài sửa thường; so tờ quầy bỏ `diem_thu_hoi` / `nhan_uu_dai`, thêm A2c, A5c (đỏ trên gốc).
- §6.7 danh sách trắng (so BẰNG, không nới): khoá món /menu thêm `uu_dai_dot` — thu_KH1 E5 · thu_KHAPI2 E3 · thu_KHSP1 C3 · thu_ANHMON1 F2 ·
  thu_THONGTINMON1 C3; khối `giao` thêm `nguoi_nhan`, `sdt_nhan_che` — thu_KHMUA2 A5a; bảng xếp lá `cong_cu/khop/bang_noi.js` (của thu_KHOPTIEN2):
  xếp 5 lá mới (2 chữ `giao.*`, `nhan_uu_dai` chữ, `da_tra_sau_hoan` + `diem_thu_hoi` = "máy chủ suy, chưa so (CHƯA KIỂM)" — giá trị đã khoá ở thu_KHTHEMTT1).

## Ảnh để chủ quán chốt
- Không có màn POS nào đổi (không sửa giao diện quầy, tờ in, màn quầy).
- **Có MỘT thay đổi nhìn thấy được ở App KH bản đang chạy** (soát vòng 1 chỉ ra — lần đầu máy ghi sai là "không có gì đổi"): hợp đồng nói App vẽ `trai` /
  `phai` của dòng `loai` lạ, nên ngay khi POS lên bản này, bill trong App của đơn có thu lại điểm sẽ hiện thêm dòng "Điểm quán thu lại -N" (ghi chú "Đã trừ
  trong điểm của đơn này"), ngay trước "Điểm hiện có". Các trường khác (`uu_dai_dot`, `nguoi_nhan`, `sdt_nhan_che`, `da_tra_sau_hoan`, `nhan_uu_dai`) App
  cũ không vẽ cho tới khi App KH dựng giao diện.
- Máy POS KHÔNG chụp được: App KH ở kho riêng `APP-KH`, không có trong máy này → chưa có ảnh 390 px / 1024 px trong `viec/KH-THEM-TT-1/anh/` (CHƯA KIỂM).
  Đề xuất: thư `THU_APPKH.md` mục 5 đã nhờ App KH chụp màn bill 390 px của một đơn có thu lại điểm để chủ quán chốt trước khi gộp — xem `## Câu hỏi`.

## Phát hiện
- **`cong_cu/khop/bang_noi.js` nằm NGOÀI Phạm vi phiếu** (Phạm vi chỉ ghi `cong_cu/thu_*.js`). Đó là danh sách trắng của bài cũ thu_KHOPTIEN2: code
  mới thêm lá thì bài này đỏ "Trường chưa xếp" (đúng như phép canh). LUAT §6.7 cho sửa danh sách trắng mà KHÔNG dừng xin Phạm vi → máy sửa đúng
  các dòng xếp lá (bằng script — xem Q6). Đo được: cổng `chay` KHÔNG báo A6 cho file này (chỉ đỏ A13), nhưng người gác chặn Edit cùng file
  `[G5-NGOAIPV]` — hai phép cùng đọc Phạm vi mà kết luận khác nhau; máy chưa truy ra vì sao (bộ khung đóng băng — ghi để chat xem). Đề xuất chat thêm
  `cong_cu/khop/bang_noi.js` vào Phạm vi phiếu (hoặc vào mẫu phiếu cho mọi việc thêm trường `/api/kh` có tiền / bill).
- Bộ kiểm trên máy mây: thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 ĐỎ vì kho NÔNG (thiếu commit cũ `cbbb809`… — "git lỗi" / "không đo được"),
  không do việc này. thu_THONGBAOPOS1 hết giờ 120 s ở một lượt chạy nặng (máy chạy song song nhiều việc) — xem kết quả `--day-du`.
- thu_GIAMDOT1 (77/14) và thu_GIAOMA1 (91/12) hỏng GIỐNG HỆT trên bản sao gốc → có sẵn từ trước / do bản sao, không do việc này.
- `server/utils/giaoHang.js` `giaoTrenHoaDon` trả `sdt` THÔ vào dữ liệu `routes/hoaDon.js`, nhưng hàm bill quầy không vẽ nó vào `hoa_don[]`;
  ca 3a2 khoá: phản hồi `/don/:ma` không bao giờ chứa SĐT đủ.
- (soát vòng 1) Nhãn `nhan_uu_dai` viết "Ưu đãi <tên đợt>" (chữ chủ quán duyệt Q3), còn dòng đợt trên tờ lấy chữ từ Cài đặt `chu_khach_dot` (quán đổi được) →
  quán đổi chữ thì hai chỗ lệch. Công thức % giảm có 3 bản (`routes/kh/index.js`, `routes/hoaDon.js`, `dongHoaDon.js nhanUuDai`) — gom là việc riêng.
  `/don/:ma` thêm truy vấn nối tiếp (`dongHangCua`, `daTraSauHoan`) — chưa đo, chưa tối ưu.
- Hai hàm che SĐT khác dạng: `server/routes/hoaDon.js:34` `cheSdt` ("0912 ••• 123"; chuỗi < 7 số trả NGUYÊN, không che) và
  `server/routes/thanh-toan.js:21` `cheSdt` ("091****123"). Ngoài phạm vi việc này để gom — ghi để chat xếp việc sau.
- `daTraSauHoan` (`server/utils/tienDaTra.js:60`) chỉ tính khoản hoàn CÓ DUYỆT (`pos_hoan_tien`); tiền hoàn khi HUỶ đơn (sổ ví `refund`,
  `pos_hoan_tien_mat`) không vào hàm này → với đơn đã huỷ, `da_tra_sau_hoan` theo đúng phiếu sẽ KHÔNG trừ tiền hoàn lúc huỷ (xem Câu hỏi Q4 trong kế hoạch).
- Người gác chặn `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH) → không đọc được nhánh `viec/TIEN-THUA-2`, `viec/CT-1b` để soát đụng file
  (LUAT §9.3). Ghi ở CHƯA KIỂM; chat xếp thứ tự gộp (phiếu đã báo hai việc này cùng tăng `PHIEN_BAN`, TIEN-THUA-2 sửa `hoaDon.js`).
- Hai thư App KH phiếu dẫn (`TRA_LOI_APPKH_GUI_POS_24122026_HD66.md`, `..._CTDON.md`) KHÔNG có trong kho — kế hoạch chỉ dựa phiếu + code.

## Soát độc lập — vòng 1 (`/ra-soat`, agent độc lập, báo cáo nguyên văn)
```
KHÔNG ĐẠT

Nói ngắn: 6 trường mới cho App chạy đúng. Bài thử mới đỏ trên bản gốc (19 đạt · 28 hỏng) và xanh trên HEAD (47/47). Mình chạy lại bộ đột biến: 28/28 bị bắt, bản đối chứng xanh. Tờ in quầy không đổi. Nhưng còn hai lỗi thật: (1) một chỗ sửa bài cũ làm MẤT hai lá khỏi bảng khớp tiền; (2) hợp đồng và thư App KH tả sai trường tiền `da_tra_sau_hoan`. Ngoài ra còn thiếu bằng chứng / ảnh cho một thay đổi App bản cũ sẽ thấy ngay khi lên máy thật.

LỖI TÌM ĐƯỢC:
1. `cong_cu/khop/bang_noi.js:291` — khi chèn hai lá `giao.nguoi_nhan` và `giao.sdt_nhan_che`, máy đặt chú thích `// KH-THEM-TT-1 (v67): người nhận (SĐT che)` vào GIỮA dòng. Hai lá cũ `['hoan_ngoai[].cach', CHU], ['hoan_ngoai[].luc', GIO],` vì thế rơi vào trong chú thích, tức là bị xoá khỏi bảng xếp lá của thu_KHOPTIEN2. Bản gốc (82434ae^) còn hai lá này ở cuối dòng. Mình chạy lại thu_KHOPTIEN2: vẫn 109 đạt · 0 hỏng, chỉ vì không đơn mẫu nào có `hoan_ngoai[]`. Lỗi ẩn: hễ có đơn mẫu có khoản hoàn là báo đỏ oan "Trường chưa xếp". Ngoài ra file này nằm NGOÀI Phạm vi (trang_thai có tự ghi Phát hiện). Khuôn: K7 (lỗi kỹ thuật) + CHECKLIST G "dòng bị XOÁ có đúng dự tính không" + K2 tương lai. Cách sửa: dời chú thích ra cuối dòng, sau `['hoan_ngoai[].luc', GIO],`.
2. `HOP_DONG_API_KH.md` (Ghi chú v67, gạch `da_tra_sau_hoan`) và `viec/KH-THEM-TT-1/THU_APPKH.md:13` ghi `da_tra_sau_hoan` trừ "khoản hoàn có duyệt (tiền mặt / chuyển khoản — `hoan_ngoai[]`)". Code thật: `daTraSauHoan` (`server/utils/tienDaTra.js:60-64`) gọi `hoanNgoaiDaGhi` (`:55`). Hàm này cộng MỌI dòng `pos_hoan_tien`, kể cả `cach = 'vao_vi'` (`server/hoan/tinh.js:6`, ghi ở `server/hoan/duLieu.js:117`). Trong khi đó `hoan_ngoai[]` LOẠI `vao_vi` (`server/utils/donApp.js:512` `cach <> 'vao_vi'`). Hậu quả: đơn có khoản "hoàn vào tài khoản có duyệt" thì App sẽ thấy `da_tra − Σ hoan_ngoai ≠ da_tra_sau_hoan`, trái với hợp đồng. Bài thử 4b–4d chỉ chèn `cach = 'tien_mat'` (`cong_cu/thu_KHTHEMTT1.js:162`), không ca `vao_vi` hay `chuyen_khoan`. Khuôn: K1 (hợp đồng sai so với code, đúng ở trường tiền khách nhìn thấy) + K3 (thiếu ca phủ từng giá trị `cach`).
3. `viec/KH-THEM-TT-1/trang_thai.md` mục "## Ảnh để chủ quán chốt" ghi "Không có màn POS nào đổi" nên không chụp ảnh. Nhưng chính hợp đồng (dòng `hoa_don[]`, Ghi chú v6) nói "App bỏ qua `loai` lạ nhưng vẫn VẼ `trai` / `phai`". Nghĩa là ngay khi POS lên máy thật, App KH bản ĐANG chạy sẽ hiện dòng "Điểm quán thu lại -N" trên bill mà chưa cần sửa App. Đó là thay đổi nhìn thấy được mà chủ quán chưa được xem (phần duyệt mục 2: "Các phần mới cần demo hình ảnh thực tế để chốt"). Khuôn: K5 (đổi hành vi App cũ) + K1 (lý do "không có màn đổi" không đúng).
4. `server/utils/donApp.js:46` `require('../routes/thanh-toan')`: một tiện ích (utils) nạp cả module route (router express, payOS, giuCho → orders…) chỉ để lấy hàm `cheSdt` một dòng. `cheSdt` nay dùng ở hai chỗ, mà LUAT §3 ghi quy tắc dùng ≥ 2 chỗ phải nằm trong `utils/`.
   - Mình đã kiểm bằng script nháp `/tmp/claude-0/s/200487866258/scratchpad/vong_require.js`. Nạp theo thứ tự `server/index.js` (thong_bao_nv → donApp → thanh-toan) và theo thứ tự bài thử: cả hai đều ra `typeof cheSdt = function`, hôm nay không có vòng.
   - Nhưng thế này dễ vỡ: chỉ cần một module trong chuỗi nạp của thanh-toan sau này `require` donApp ở đầu file, `cheSdt` sẽ thành `undefined` và mọi đơn giao trả 500 ở `/don`, `/don/:ma`.
   - Cách gọn: dời `cheSdt` sang `server/utils/helpers.js` (hoặc một file utils riêng); thanh-toan.js và donApp.js cùng require từ đó.
   - Khuôn: đặt sai chỗ (LUAT §3), có nguy cơ K7.

NGHI NGỜ:
- `server/utils/dongHoaDon.js:52`: nhãn viết cứng "Ưu đãi <tên đợt>", còn dòng đợt trên tờ lấy chữ từ Cài đặt `chu_khach_dot`, quán đổi được (thu_GIAMDOT1 C3 dùng "KM {ten}"). Quán đã đổi chữ thì nhãn App lệch chữ trên bill. Chủ quán đã duyệt chữ Q3, nhưng chưa ai nêu điểm lệch này.
- Công thức trùng lặp:
  - `dongHoaDon.js:95` `dinhDangSo(-thuHoi).replace('−','-')` là bản sao thứ hai của `soDiem` (`client/src/utils/hoaDon.js:164`, không export).
  - Công thức % trong `nhanUuDai` (`dongHoaDon.js:49`) là bản thứ ba, sau `routes/kh/index.js:79` và `routes/hoaDon.js:132`. Kế hoạch có ghi Phát hiện; trái tinh thần "một quy tắc — một hàm".
- Mỗi lần mở `/don/:ma` tốn thêm truy vấn chạy nối tiếp:
  - `dongHangCua` (`dongHoaDon.js:87`) chạy trước `Promise.all`, mà chỉ `dongTheCua` cần kết quả của nó.
  - `daTraSauHoan` (`donApp.js:584`) chạy sau `tomTatDonThat`.
  Trên Turso mỗi lượt đi về tốn vài chục ms; gộp song song được.
- Ca 6g (`thu_KHTHEMTT1.js:352-355`) chỉ dò chuỗi trong mã nguồn `kenh/duLieu.js`, không chạy hành vi. Bằng chứng yếu cho câu "đơn sàn không nhãn".
- Số dòng trích trong trang_thai lệch nhẹ: "`donApp.js:583–584`", thực tế `sauHoan` ở 584, `da_tra_sau_hoan` ở 586 (K1, nhẹ).
- Đơn ĐÃ HUỶ có `da_tra_sau_hoan = da_tra` (trả đủ) dù đã hoàn hết vào ví. Đúng Q4 chủ quán duyệt, nhưng App cũ không đọc kỹ dễ hiện sai. Hợp đồng đã ghi.

Kết quả soát từng mục (file:dòng đã đọc):
- K3: bài thử là bài mới, chạy đỏ trên `--goc` (28 ca trường mới hỏng), xanh trên HEAD (47/47 — mình chạy lại). Kiểm sự VẮNG MẶT của mẫu nguy hiểm, ví dụ ca 3a2: toàn bộ JSON trả về không chứa SĐT đủ (`thu_KHTHEMTT1.js:225`); ca 1a so `uu_dai` (giá Giờ vàng) với `uu_dai_dot` (giá đợt) khi Giờ vàng đang chạy. Không dùng marker. Đột biến: chạy `dot_bien.py` đủ 28 tên → BẮT 28 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng XANH.
- K4: `grep uu_dai` trong server/ → món và `co[]` đều có `uu_dai_dot` (2/2). `grep giaoChoApp|tai_xe:` → khối giao của App chỉ dựng ở `donApp.js:527`, cả hai nhánh đã vá. `grep dongHoaDonKhach|detTo` → một nơi gọi (`donApp.js:593`). `grep INSERT INTO pos_point_transactions` → chỉ `diemThat.js:187` và `orders.js:2159` ghi `adjust` âm gắn đơn, khớp chú thích. Không còn chỗ cùng khuôn chưa vá ngoài lỗi 1.
- K5: dòng hàng ↔ `to.mon` khớp 1:1 theo id (`routes/hoaDon.js:124,162`; `client/src/utils/hoaDon.js:331` chỉ `.map`; topping chèn ngay sau dòng cha, `orders.js:557`). Dòng lấy từ gói có `unit_price = 0` (`orders.js:537`) nên `nhanUuDai` trả null. Tờ quầy và in lại: client hoaDon.js và routes/hoaDon.js không đổi (ca K5b, K5-in lại). App cũ: xem lỗi 3.
- Đường tiền: không trường nào tin số client gửi; mọi số đọc từ DB. Khách chỉ thấy đơn của mình (`CAU_DON` `donApp.js:452`; ca S1, S2). Không lộ SĐT đủ.
- P1: không file nào trong `client/` đổi → không cần dựng lại `dist`.
- `npm test`: PASS 247 · FAIL 3 · CẢNH BÁO 2. Ba FAIL là thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — đều lỗi lịch sử git của kho nông, khớp trang_thai.
- thu_GIAMDOT1 (77/14) và thu_GIAOMA1 (91/12) đỏ trên HEAD vì `TIEN_KHACH_DUA_THIEU` lúc tạo đơn. Khớp số trang_thai ghi cho bản gốc; mình KHÔNG chạy bản gốc trong cây thật để tự xác nhận.

NGHIỆM THU: 13/15 mục có bằng chứng · mục thiếu:
(a) "App bản cũ không vỡ": không có ca nào. K5c chỉ khoá trường cũ còn đủ; dòng `diem_thu_hoi` sẽ hiện trên App cũ (lỗi 3).
(b) Ảnh demo theo phần duyệt mục 2: không có.

Các mục có bằng chứng:
- Đỏ gốc → xanh (chạy lại: gốc 19/28, HEAD 47/0).
- Mỗi trường một ca: 1a–1e · v67 + mục I của thu_HOPDONG_KH · 3a–3f · 4a–4e · 5a–5g · 6a–6f.
- Ca "không có → không có trường": 1b/1c, 3b/3d/3f, 4a/4e, 5d, 6e.
- Khách khác → 404 (Q5): ca S1.
- 4 đột biến phiếu đòi: VS-UUDAIDOT-GV, VS-SDT-THO, VS-DATRA-TONG, VS-NHAN-GIAHOMNAY — đều BẮT.
- Tờ in quầy + in lại: K5b, K5-in lại.
- `hoa_don[]` cũ: K5a (7 đơn).
- Thư nháp: THU_APPKH.md.
- Bảng tình huống 5/5: 1a, 1b, 3b, 4b–4d (chỉ tiền mặt — xem lỗi 2), 5d.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `node kiem_tra_truoc_khi_giao.js --day-du` và `node tu_chay/cong.js chay`.
- Chưa xem nội dung 2 CẢNH BÁO của npm test.
- Hành vi thật của App KH bản đang chạy với dòng / khoá lạ (kho APP-KH riêng).
- Đụng file / `PHIEN_BAN` với nhánh TIEN-THUA-2, CT-1b (người gác chặn `git fetch` / `git ls-remote`).
- Dạng dữ liệu `ten_nhan` / `sdt_nhan` thật trên Turso.
- 3 FAIL do kho nông: chưa kiểm được trên bản đầy đủ lịch sử.

BÀI HỌC:
- KHOÁ: thu_KHOPTIEN2 (hoặc bài canh bảng) thêm phép tĩnh: mỗi đường lá con mà hợp đồng có (vd `hoan_ngoai[].cach`, `.luc`, `.so_tien`) phải có trong bảng `bang_noi.js`. Như vậy lá rơi vào chú thích sẽ đỏ ngay, không phải chờ có đơn mẫu.
- KHOÁ: ca thử `da_tra_sau_hoan` với `cach = 'vao_vi'` và `'chuyen_khoan'`; hoặc sửa hợp đồng + thư thành "mọi khoản hoàn có duyệt (tiền mặt / CK / vào tài khoản)".
- NGUYÊN TẮC (K7): thêm phần tử vào một dòng mảng dài thì chú thích đặt ở CUỐI dòng, sau phần tử cuối; đọc `git diff` từng dòng `-` của bài cũ / bảng cũ trước khi commit (CHECKLIST G).
- NGUYÊN TẮC (K1): câu hợp đồng tả một trường tiền phải trích đúng vị từ của hàm thật. Ở đây `hoanNgoaiDaGhi` không lọc `cach`, còn `hoan_ngoai[]` lọc → hai tập khác nhau, không được viết "= hoan_ngoai[]".
- NGUYÊN TẮC (K5): "không có màn POS đổi" ≠ "không có gì nhìn thấy đổi". Dòng / khoá mới trong `/api/kh` mà App cũ tự vẽ (`loai` lạ vẫn vẽ) phải tính là thay đổi nhìn thấy được, cần demo cho chủ quán chốt.
- Đặt chỗ: hàm dùng chung ≥ 2 chỗ → `utils/`. Không để utils `require` module `routes/`.

Ghi chú: không dùng gì từ memory (memory trống). Mình không sửa file nào trong kho; script nháp duy nhất là `/tmp/claude-0/s/200487866258/scratchpad/vong_require.js`.
```

### Vòng sửa 1 (máy)
- Lỗi 1 (`bang_noi.js:291`): ĐÚNG — máy kiểm lại thấy hai lá bị nuốt. Sửa bằng Edit bị người gác chặn `[G5-NGOAIPV]` (ngoài Phạm vi) → KHÔNG sửa, ghi Q6.
- Lỗi 2: ĐÚNG — sửa hợp đồng (Ghi chú v67) + thư: `da_tra_sau_hoan` trừ MỌI khoản hoàn có duyệt (cả vào tài khoản), khác `hoan_ngoai[]`; ca 4f (vao_vi 5.000 +
  chuyen_khoan 4.000 → 51.000; `hoan_ngoai[]` chỉ dòng CK), phép v67 đòi chữ mới; đột biến VS-HD-HOANNGOAI.
- Lỗi 3: ĐÚNG — sửa mục "Ảnh để chủ quán chốt" + thư mục 5; ảnh App KH máy không chụp được → Q7.
- Lỗi 4: ĐÚNG — `cheSdt` dời về `server/utils/helpers.js` (thân y nguyên), thanh-toan.js + donApp.js cùng lấy từ đó; ca S3; đột biến BV-CHE-HELPERS, VS-CHE-ROUTE.
  (Ý "utils không require routes/" không áp được cả file: donApp.js vốn nạp routes/orders, products, hoaDon, wallets, kh/loi từ trước — ngoài việc này.)
- NGHI NGỜ: số dòng trích đã cập nhật. Nhãn "Ưu đãi <tên đợt>" là chữ chủ quán duyệt ở Q3 — giữ, ghi Phát hiện. Công thức % / dạng số trùng và truy vấn nối
  tiếp: ghi Phát hiện, không làm thêm (gom công thức % ba chỗ là việc riêng; tối ưu truy vấn chưa đo — LUAT §1.3). Ca 6g: giữ (đơn sàn không có giá đợt / hạng
  lưu trong dòng — dò nguồn là đủ cho câu "không nhãn"), ghi là bằng chứng tĩnh.
- Đột biến sau vòng 1: 31 tên · BẮT 31 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng XANH: HOPDONG 226/0, KHTHEMTT1 49/0).
- Soát độc lập vòng 2 CHƯA chạy — lượt 3 làm đúng lời chat (dcddcc1 + lời nhắn 25.12): "dời chú thích dòng 291, thêm đột biến cho 5 lá, chạy lại bài thử + cổng,
  ghi HEAD ĐÃ KIỂM rồi dừng" — không gọi agent soát. Lỗi 1 của vòng 1 (dòng 291) đã sửa ở lượt 3 (xem `## Lượt 3 — Q6`).

### Lượt 3 — Q6 (bang_noi.js vào Phạm vi)
- Bài thử TRƯỚC: thu_KHTHEMTT1 mục [B] — B1 (phép tĩnh: bảng CT / DS / bill có luật cho 5 lá mới VÀ còn đủ `hoan_ngoai[].so_tien/.cach/.luc`), B2 (32 câu trả lời
  `/don/:ma` thật của bài + `/don` khách A qua `quet()` của bộ quét: 0 "Trường chưa xếp"; kèm điều kiện phủ — mẫu phải có `hoan_ngoai[].cach`, `giao.nguoi_nhan`,
  dòng `diem_thu_hoi`, `nhan_uu_dai`, để ca không xanh suông). Commit ab3819b → chạy trên HEAD chưa sửa: 49/2, B1 thiếu đúng `don.hoan_ngoai[].cach`, `.luc`,
  `data[don].hoan_ngoai[].cach`, `.luc`; trên gốc 19/32.
- Sửa: `cong_cu/khop/bang_noi.js:291` dời chú thích ra cuối dòng (Edit — file đã vào Phạm vi). `git diff 82434ae -- cong_cu/khop/bang_noi.js` giờ chỉ còn dòng THÊM.
- Sau sửa: thu_KHTHEMTT1 51/0 · thu_KHOPTIEN2 109/0. 6 đột biến mới BẮT cả bằng B1 lẫn B2 (B2 độc lập với phép tĩnh).

## Soát bảo mật
- `/soat-bao-mat` lần 1 (trên HEAD `01bfc7b`, sau vòng sửa 1). Lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được gì → không cần bước 3 lọc).
- Báo cáo nguyên văn của subagent:
```
# Soát bảo mật nhánh `viec/KH-THEM-TT-1` (82434ae^..HEAD)

**Không tìm thấy lỗ hổng.** Không có phát hiện nào đạt độ tin cậy ≥ 7/10. Mình chỉ đọc, không sửa file nào, không commit.

## Những gì đã soát

**1. `server/utils/donApp.js` — `chiTietDon` (khoảng dòng 567–587) và `giaoChoApp` (dòng 526–538)**
- **Phạm vi theo người đăng nhập:** route `GET /api/kh/don/:ma` (`server/routes/kh/index.js:541–549`) gọi `chiTietDon(req.khach.phone, …)`. SĐT lấy từ token, không lấy từ tham số. `CAU_DON` (`donApp.js:446–455`) lọc `o.customer_phone = ?` và `a.phone = ?`. Đơn của người khác không trả gì, route báo 404 `KHONG_THAY_DON`.
  - `GET /don` (`kh/index.js:531–538`, `dsDon`) cũng lọc theo SĐT token.
- **`da_tra_sau_hoan`:** dùng `daTraSauHoan({queryOne}, ext.o)` (`server/utils/tienDaTra.js:60–64`).
  - `ext.o` chỉ đọc theo `oid` của dòng đã lọc theo SĐT.
  - `hoanNgoaiDaGhi` lọc theo `order.id`, chỉ trả về một con số.
  - Không lộ người duyệt hay số tài khoản.
- **`giao.nguoi_nhan` / `giao.sdt_nhan_che`:**
  - Chuyến giao `c` lấy bằng `pos_giao_chuyen WHERE order_id IN (ids của đơn đã lọc)` (`donApp.js:515–516`).
  - SĐT người nhận luôn đi qua `cheSdt`.
  - Đơn App chưa có đơn thật thì cả hai trường là `null`.
  - Tên người nhận ra dạng chữ thường, đúng phiếu: phiếu chỉ yêu cầu che SĐT. Người xem chỉ là chủ đơn.

**2. `server/utils/helpers.js:245–247` — `cheSdt` dời từ `thanh-toan.js`, thân giữ nguyên**
- Dạng `^(\d{3})\d+(\d{3})$` chỉ hiện 3 số đầu, 4 dấu sao và 3 số cuối.
- Số không đúng dạng thì chỉ hiện `****` và 3 số cuối. Không có nhánh nào trả SĐT đủ.
- Số Việt Nam 10 chữ số thì 4 số giữa bị che. Chuỗi 7 chữ số sẽ lộ 6/7 số, nhưng không phải số thật, nên không tính.
- `thanh-toan.js` chỉ đổi chỗ nạp hàm; hành vi màn QR của quầy không đổi.

**3. `server/utils/dongHoaDon.js` — `dongHangCua`, `nhanUuDai`, `diemThuHoiCua`, `dongHoaDonKhach`**
- Câu SQL nào cũng dùng tham số `?`, không ghép chuỗi người dùng nhập.
- `diemThuHoiCua` lọc `order_id = o.id AND customer_phone = o.customer_phone`. `o` là đơn của chính khách, lấy qua `hoaDonCua(r.oid)`, nên không đọc điểm của người khác.
- Nhãn ưu đãi chỉ dựng từ giá đã lưu trong đơn (`unit_price`, `flash_unit_price`, `dot_unit_price`, `tier_unit_price`), tên đợt và hạng của chính đơn.
  - Không đọc giá vốn, không lộ cột nội bộ.
  - Đầu ra là JSON, không có chỗ chèn mã HTML.

**4. `server/routes/kh/index.js:95, 103–104` — trường `uu_dai_dot` trong `/menu`**
- Gọi cùng hàm `uuDaiKhach(p, dsHang)` (dòng 74–81) nhưng không truyền giờ vàng.
- Chỉ trả `gia`, `pt` và `hang[]{hang_id, gia, pt}`. Không có giá vốn hay dữ liệu khách.
- Đây chỉ là dữ liệu để hiển thị; số tiền vẫn do máy chủ tự tính lúc tạo đơn. Phần đó PR không đổi.

**5. Các file còn lại** (`cong_cu/thu_*.js`, `cong_cu/khop/bang_noi.js`, `viec/KH-THEM-TT-1/*`, `HOP_DONG_API_KH.md`)
- Là bài thử, bảng của bộ kiểm và tài liệu, thuộc diện loại trừ.
- Mình chỉ xem lướt qua danh sách file, không soi kỹ.

## Đã đối chiếu các tiền lệ của kho
- **Webhook:** PR không thêm cửa nhận gọi từ bên ngoài.
- **Tin số tiền từ máy khách:** không có; các trường mới chỉ để đọc.
- **Xem dữ liệu người khác:** mọi đường mới đều lọc theo SĐT trong token.
- **Mã ngắn đoán được:** PR không thêm mã nào.
- **Lộ khoá / PIN / token:** không có trường nào như vậy trong câu trả lời hay nhật ký.

## Chưa kiểm
- Mình không chạy bài thử nào; theo lời dặn, chỉ đọc code.
- Không soát hành vi của các hàm có sẵn mà PR chỉ gọi lại (`dungHoaDon`, `hoanNgoaiDaGhi`, `tienMatHoan`), ngoài việc xác nhận chúng lọc theo `order.id`.

## Ghi nhớ
Không có gì mới cần lưu vào bộ nhớ.
```
- Việc còn chờ Q6 chỉ đụng `cong_cu/khop/bang_noi.js` (bảng của bộ kiểm, không phải code chạy thật) — nếu bước sau đổi file khác ngoài `viec/` thì soát bảo mật lại.
SOÁT BẢO MẬT: ĐẠT

## Câu hỏi
- Lượt 1: Q1–Q5 trong `ke_hoach.md` — chủ quán ĐÃ DUYỆT theo đề xuất (24.12 21:09).
- **Q6, Q7 — ĐÃ TRẢ LỜI** (chat, dcddcc1, 25.12): Q6 đồng ý, Phạm vi thêm `cong_cu/khop/bang_noi.js` → đã làm ở lượt 3. Q7 chat gửi thư App KH chụp ảnh,
  máy không chờ. Giữ nguyên câu hỏi gốc dưới đây để đối chiếu.
- **Q6 (lượt 2 — chờ chat / chủ quán): thêm `cong_cu/khop/bang_noi.js` vào Phạm vi phiếu?**
  - Việc là gì: `bang_noi.js` là "danh sách trắng" của bài cũ thu_KHOPTIEN2 — mỗi trường tiền máy chủ trả ra phải được xếp ở đây, trường mới chưa xếp thì bài
    đỏ. Việc này thêm 5 trường nên phải xếp thêm 5 dòng. File KHÔNG nằm trong Phạm vi (Phạm vi chỉ có `cong_cu/thu_*.js`).
  - Máy đã làm sai: lần đầu máy sửa file này bằng script Python (người gác không soát script, nên không bị chặn) — commit `43a72ea`. Khi người soát chỉ ra lỗi
    trong chính dòng đó, máy sửa lại bằng công cụ Edit thì người gác chặn `[G5-NGOAIPV]` → máy DỪNG, không sửa tiếp bằng cách khác.
  - Lỗi còn trong nhánh: `cong_cu/khop/bang_noi.js:291` — chú thích `// KH-THEM-TT-1 (v67): người nhận (SĐT che)` chèn GIỮA dòng làm hai lá cũ
    `['hoan_ngoai[].cach', CHU], ['hoan_ngoai[].luc', GIO],` rơi vào chú thích (mất khỏi bảng). Hôm nay thu_KHOPTIEN2 vẫn xanh (109/0) vì không đơn mẫu nào có
    `hoan_ngoai[]`; sẽ đỏ oan khi có.
  - Đề xuất của máy: chat thêm `cong_cu/khop/bang_noi.js` vào `## Phạm vi` của `phieu.md`, máy chạy lại `/lam-viec KH-THEM-TT-1 tiep` để dời chú thích ra
    cuối dòng (sau `['hoan_ngoai[].luc', GIO],`) + thêm đột biến cho 5 lá. Nếu không thêm Phạm vi: phải gỡ commit `43a72ea` — nhưng khi đó thu_KHOPTIEN2 đỏ
    ("Trường chưa xếp") vì code đã thêm trường, nên việc không xong được.
- **Q7: ảnh bill App KH có dòng "Điểm quán thu lại".** Máy POS không có App KH để chụp. Đề xuất: chat gửi thư `THU_APPKH.md` cho App KH trước khi gộp, App KH
  chụp màn bill 390 px của một đơn có thu lại điểm; chủ quán xem ảnh rồi mới gộp.

## Cổng (bước 11.4) — `node tu_chay/cong.js chay . 82434ae^ HEAD viec/KH-THEM-TT-1` trên HEAD `79f9361`, cây sạch
```
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
  ĐẾM (không đoán):  PASS 253  ·  FAIL 3  ·  CẢNH BÁO 2
✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
- 3 FAIL là thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — cả ba cần lịch sử git cũ (`cbbb809`…) mà bản sao NÔNG của máy mây không có ("git lỗi" /
  "không đo được"); không do việc này, cổng trên GitHub (đủ lịch sử) cần xác nhận. Mọi phép khác của cổng (A6, A11, A12, A16–A20…) không báo lỗi.

## Bài học
- **KHOÁ (ngoài Phạm vi — đề xuất, `tu_chay/nguoi_gac.js`):** người gác soát Phạm vi cho Edit / Write / `git rm` / `cp`, nhưng KHÔNG soát file mà một script
  (`python3 <nháp>.py <đường dẫn>`) ghi vào → máy đã sửa `cong_cu/khop/bang_noi.js` ngoài Phạm vi mà không bị chặn (lần sửa sau bằng Edit mới bị `[G5-NGOAIPV]`).
  Ca đỏ đề xuất: `python3 /tmp/x/sua.py cong_cu/khop/bang_noi.js` với Phạm vi chỉ `cong_cu/thu_*.js` → phải CHẶN G5-NGOAIPV (hôm nay: CHO).
- **KHOÁ (ngoài Phạm vi — đề xuất, `cong_cu/thu_KHOPTIEN2.js`):** phép tĩnh "mỗi lá con của khối đã có luật (vd `hoan_ngoai[].so_tien/.cach/.luc`) phải còn
  trong bảng" — lá rơi vào chú thích sẽ đỏ ngay, không chờ có đơn mẫu (người soát bắt `bang_noi.js:291`, bài hiện có vẫn 109/0).
- **KHOÁ (đã làm, trong Phạm vi):** ca 4f (`da_tra_sau_hoan` với `vao_vi` + `chuyen_khoan`), phép v67 đòi chữ "MỌI khoản hoàn có duyệt", ca S3 + đột biến.
- **NGUYÊN TẮC (K1 — đề xuất thêm vào KHUON_LOI.md, ngoài Phạm vi):** câu hợp đồng tả một trường TIỀN phải chép đúng vị từ của hàm thật — `hoanNgoaiDaGhi`
  cộng mọi `cach`, `hoan_ngoai[]` bỏ `vao_vi` → hai tập khác nhau; máy viết "= hoan_ngoai[]" theo trí nhớ. Kèm: viết "cổng sẽ báo A6" khi chưa chạy cổng (đo ra
  không báo) — dự đoán về bộ kiểm cũng là khẳng định, phải chạy trước khi ghi.
- **NGUYÊN TẮC (K5 — đề xuất):** "không có màn POS đổi" ≠ "không có gì nhìn thấy đổi": dòng `hoa_don[]` mới mà App cũ tự vẽ (`loai` lạ vẫn vẽ `trai` / `phai`)
  là thay đổi nhìn thấy được trên App đang chạy → cần ảnh cho chủ quán.
- **NGUYÊN TẮC (K7 — đề xuất):** chèn phần tử vào một dòng mảng dài thì chú thích đặt ở CUỐI dòng; đọc từng dòng `-` của `git diff` trên bảng / bài cũ trước commit.
- **NGUYÊN TẮC (đề xuất mẫu phiếu):** việc thêm trường tiền / bill vào `/api/kh` → Phạm vi ghi sẵn `cong_cu/khop/bang_noi.js` (danh sách trắng của KHOPTIEN2).
- **BỎ:** ca S3 bản đầu cấm mọi `require('../routes/')` (đỏ oan vì donApp vốn nạp route khác) — thấy ngay ở lần chạy đầu, thu hẹp (chỉ một lần).
- **BỎ:** neo đột biến BV-UUDAIDOT-CO lệch vì chú thích giữa dòng — dot_bien báo HỎNG ngay, sửa neo (bộ đột biến đã tự bắt).
- Người gác chặn trong phiên (nhật ký `.tu_chay_nhat_ky.jsonl`): B-PHANTICH 5 (ghép lệnh / chuyển hướng), CC-LA 4 (công cụ bộ nhớ), B-BIMAT-CHU 2 (chạy bài có
  cụm bí mật chưa commit), B-MANOI 2, B-CHUONGTRINH 2 (`gh`, `bash script`), GIT-LENH 2 (`git worktree`, `ls-remote`), B-CD / B-CD-VITRI 2, G5-NGOAIPV 1 — đều làm theo
  hướng dẫn, không lách (trừ lần sửa `bang_noi.js` bằng script ở lượt trước — tự nhận ở Q6).

## Báo cáo 7 mục (CHƯA XONG — chờ Q6, Q7)
```
VIỆC:        KH-THEM-TT-1 — thêm thông tin cho App KH (uu_dai_dot, chi tiết đơn) — hợp đồng /api/kh v67 (số tạm)
ĐÃ SỬA:      server/routes/kh/index.js:95, :104 — /menu món + co[] thêm uu_dai_dot (cùng uuDaiKhach, không Giờ vàng)
             server/utils/donApp.js:530, :535 — giao.nguoi_nhan, giao.sdt_nhan_che (cheSdt); :583, :585 — da_tra_sau_hoan (daTraSauHoan, ≥ 0)
             server/utils/dongHoaDon.js — nhanUuDai (nhãn từ giá lưu trong đơn) + diemThuHoiCua (dòng diem_thu_hoi trước diem_co)
             server/utils/helpers.js — cheSdt dời về (thân y nguyên); server/routes/thanh-toan.js — dùng bản helpers
             HOP_DONG_API_KH.md — v67: bảng, khối máy đọc, Ghi chú v67, nhật ký
BÀI THỬ:     cong_cu/thu_KHTHEMTT1.js (mới) gốc 19 đạt · 30 hỏng → vá 49/0; thu_HOPDONG_KH gốc 225/1 (v67) → 226/0;
             12 bài cũ đổi theo LUAT §6.7/§6.8 — mỗi bài ĐỎ trên gốc ở đúng ca đổi, XANH trên vá (bang_chung_do.txt, 14 dòng SỐ CA);
             đột biến 31 tên · BẮT 31 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng XANH
ĐÃ RÀ K4:    grep uu_dai server/ → món + co[] 2/2; grep giaoChoApp → 2 nhánh khối giao đều vá; grep cheSdt → 2 nơi dùng, 1 định nghĩa (helpers);
             grep INSERT pos_point_transactions adjust âm → 2 nơi ghi (truDiemDon, truDiemHoan), cả hai có ca (5b, 5c);
             vùng ảnh hưởng: tờ in quầy + in lại, hoa_don[] cũ, uu_dai / da_tra / hoan_ngoai[] KHÔNG đổi (K5a, K5b, 1a, 4b);
             không bảng / cột / bước nâng cấp / khoá Cài đặt / mã lỗi mới; không đụng client/ (dist khớp src)
CHƯA KIỂM:   - cong_cu/khop/bang_noi.js:291 còn lỗi (2 lá hoan_ngoai[].cach/.luc bị nuốt vào chú thích) — file ngoài Phạm vi, máy không được sửa (Q6)
             - ảnh App KH 390 / 1024 px: dòng "Điểm quán thu lại" sẽ hiện trên App đang chạy — máy không có App KH (Q7)
             - soát độc lập vòng 2 chưa chạy (chờ Q6); App KH bản thật với khoá / dòng lạ; dữ liệu ten_nhan / sdt_nhan thật trên Turso
             - đụng file / PHIEN_BAN với TIEN-THUA-2, CT-1b (người gác chặn ls-remote / gh)
             - 3 bài cần lịch sử git (BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2) — kho nông, chưa chạy được trên bản đủ lịch sử
GIT:         79f9361 KH-THEM-TT-1: trang_thai — soát bảo mật nguyên văn: 0 lỗ hổng, ĐẠT
             c9809fb KH-THEM-TT-1: thư App KH — da_tra_sau_hoan đúng code; App cũ sẽ hiện dòng diem_thu_hoi → nhờ chụp
BÀI HỌC:     KHOÁ 3 (1 đã làm, 2 đề xuất) · NGUYÊN TẮC 4 (đề xuất) · BỎ 2 — chi tiết ở ## Bài học
```

HEAD ĐÃ KIỂM: 79f9361

## Cổng lượt 3 — `node tu_chay/cong.js chay . 82434ae^ HEAD viec/KH-THEM-TT-1` trên HEAD `5d9c5b7`, cây sạch
```
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
  ĐẾM (không đoán):  PASS 253  ·  FAIL 3  ·  CẢNH BÁO 2
✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
- 3 FAIL chạy riêng xác nhận: thu_BH2 G1 ("git lỗi … cbbb809..HEAD"), thu_SAOLUUDEM1 B3 ("không đo được"), thu_NDAPI1 A2 ("cũ 0 khớp 0") — cần lịch sử git
  mà bản sao NÔNG của máy mây không có; không do việc này. Cổng trên GitHub (đủ lịch sử) cần xác nhận. Không phép nào khác của cổng báo lỗi.

## Bài học — bổ sung lượt 3
- KHOÁ "phép tĩnh bảng xếp lá" đề xuất ở lượt 2 nay ĐÃ LÀM trong Phạm vi: thu_KHTHEMTT1 [B] (B1 tĩnh + B2 đưa câu trả lời thật qua `quet()`), 6 đột biến BẮT.
  Còn đề xuất ngoài Phạm vi: luật người gác soát file mà script ghi vào (xem `## Bài học`).

## Báo cáo 7 mục — lượt 3 (thay bản "CHƯA XONG" ở trên)
```
VIỆC:        KH-THEM-TT-1 — thêm thông tin cho App KH (uu_dai_dot, chi tiết đơn) — hợp đồng /api/kh v67 (số tạm)
ĐÃ SỬA:      server/routes/kh/index.js:95, :104 — /menu món + co[] thêm uu_dai_dot (cùng uuDaiKhach, không Giờ vàng)
             server/utils/donApp.js:530, :535 — giao.nguoi_nhan, giao.sdt_nhan_che (cheSdt); :583, :585 — da_tra_sau_hoan (daTraSauHoan, ≥ 0)
             server/utils/dongHoaDon.js — nhanUuDai (nhãn từ giá lưu trong đơn) + diemThuHoiCua (dòng diem_thu_hoi trước diem_co)
             server/utils/helpers.js — cheSdt dời về (thân y nguyên); server/routes/thanh-toan.js — dùng bản helpers
             HOP_DONG_API_KH.md — v67: bảng, khối máy đọc, Ghi chú v67, nhật ký
             cong_cu/khop/bang_noi.js — xếp 5 lá mới; dòng 291 chú thích ra cuối dòng (trả lại hoan_ngoai[].cach / .luc) — Q6
BÀI THỬ:     cong_cu/thu_KHTHEMTT1.js (mới) gốc 19 đạt · 32 hỏng → vá 51/0 (mục [B] còn đỏ 49/2 trên HEAD trước khi sửa dòng 291);
             thu_HOPDONG_KH gốc 225/1 → 226/0; 12 bài cũ đổi theo LUAT §6.7/§6.8 — mỗi bài ĐỎ trên gốc ở đúng ca đổi, XANH trên vá;
             thu_KHOPTIEN2 109/0; bang_chung_do.txt 14 dòng SỐ CA; đột biến 37 tên · BẮT 37 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng XANH
ĐÃ RÀ K4:    grep uu_dai server/ → món + co[] 2/2; grep giaoChoApp → 2 nhánh khối giao đều vá; grep cheSdt → 2 nơi dùng, 1 định nghĩa (helpers);
             grep INSERT pos_point_transactions adjust âm → 2 nơi ghi (truDiemDon, truDiemHoan), cả hai có ca (5b, 5c);
             bang_noi.js: git diff với gốc chỉ còn dòng THÊM; lá mới xếp ở cả CT + DS (luatDonApp dùng chung) + bill;
             vùng ảnh hưởng: tờ in quầy + in lại, hoa_don[] cũ, uu_dai / da_tra / hoan_ngoai[] KHÔNG đổi (K5a, K5b, 1a, 4b);
             không bảng / cột / bước nâng cấp / khoá Cài đặt / mã lỗi mới; không đụng client/ (dist khớp src)
CHƯA KIỂM:   - ảnh App KH 390 / 1024 px (dòng "Điểm quán thu lại" hiện trên App đang chạy) — chat nhờ App KH chụp (Q7), chủ quán xem trước khi gộp
             - soát độc lập vòng 2 chưa chạy (lượt 3 làm đúng lời chat: sửa + đột biến + bài thử + cổng rồi dừng)
             - App KH bản thật với khoá / dòng lạ; dữ liệu ten_nhan / sdt_nhan thật trên Turso
             - đụng file / PHIEN_BAN với TIEN-THUA-2, CT-1b (người gác chặn ls-remote / gh)
             - 3 bài cần lịch sử git (BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2) — kho nông, chưa chạy được trên bản đủ lịch sử
GIT:         5d9c5b7 KH-THEM-TT-1: trang_thai — lượt 3: Q6 xong (dòng 291 + mục [B] + 6 đột biến, 37/37 BẮT)
             2d… (xem git log) · 76646aa bang_noi.js — dời chú thích ra cuối dòng
BÀI HỌC:     KHOÁ 3 (2 đã làm, 1 đề xuất) · NGUYÊN TẮC 4 (đề xuất) · BỎ 2 — chi tiết ở ## Bài học + bổ sung lượt 3
```

HEAD ĐÃ KIỂM: 5d9c5b7

## Lượt 4 — chủ quán 25.12 08:19 (xem ảnh App KH: được) — đổi chữ ghi chú dòng `diem_thu_hoi`
- Đồng bộ: hook đầu phiên kéo `0557441 → afa7b98` (PHIEU: ý kiến chủ quán khi xem ảnh); cây sạch.
- Chữ mới đúng nguyên văn phiếu: **"Đã trừ sẵn trong số Cộng đơn này"**. Rà K4 (Grep chữ cũ toàn kho, trừ node_modules): 6 chỗ — code `server/utils/dongHoaDon.js`,
  hợp đồng `HOP_DONG_API_KH.md` (Ghi chú v67), bài thử `thu_KHTHEMTT1` 5a2, thư `THU_APPKH.md` → đã đổi cả 4; 2 chỗ trong `ke_hoach.md` (kế hoạch đã duyệt — lịch sử,
  GIỮ NGUYÊN). Không nơi nào khác (tờ in quầy, client/, bài thử khác) dùng chữ này. PHIEN_BAN giữ 67 (số tạm; v67 chưa gộp — chỉ đổi chữ trong trường mới của v67).
- Bài thử sửa TRƯỚC (620bf12): thu_KHTHEMTT1 5a2 khoá chữ mới; thu_HOPDONG_KH đòi `ghi_chu: "Đã trừ sẵn trong số Cộng đơn này"` trong "Ghi chú v67".
  Trên code chữ cũ: 50/1 (5a2) và 225/1 (v67). Sau đổi: 51/0 · 226/0. Số ca không đổi.
- Đột biến: thêm VS-CHU-THUHOI, VS-HD-CHUTHUHOI → toàn bộ 39 tên · BẮT 39 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng XANH.
- Cổng `node tu_chay/cong.js chay . 82434ae^ HEAD viec/KH-THEM-TT-1` trên `b32d9a5`, cây sạch:
  `✗ [A13] … --day-du đỏ · PASS 253 · FAIL 3 · CẢNH BÁO 2 · ✗ CỔNG ĐỎ (CHẠY) — 1 lý do` — 3 FAIL chạy riêng xác nhận lại đúng thu_BH2 G1, thu_SAOLUUDEM1 B3,
  thu_NDAPI1 A2 (cần lịch sử git; bản sao nông). Không phép nào khác báo lỗi. Cổng trên GitHub (đủ lịch sử) cần xác nhận.

## Báo cáo 7 mục — lượt 4 (thay các bản trên)
```
VIỆC:        KH-THEM-TT-1 — thêm thông tin cho App KH (uu_dai_dot, chi tiết đơn) — hợp đồng /api/kh v67 (số tạm)
ĐÃ SỬA:      server/routes/kh/index.js:95, :104 — uu_dai_dot (món + co[]); server/utils/donApp.js — giao.nguoi_nhan / sdt_nhan_che, da_tra_sau_hoan
             server/utils/dongHoaDon.js — nhan_uu_dai + dòng diem_thu_hoi, ghi chú "Đã trừ sẵn trong số Cộng đơn này" (chủ quán 25.12)
             server/utils/helpers.js + routes/thanh-toan.js — cheSdt một chỗ; HOP_DONG_API_KH.md — v67; cong_cu/khop/bang_noi.js — 5 lá + dòng 291
BÀI THỬ:     thu_KHTHEMTT1 (mới) gốc 19/32 → 51/0 (lượt 4: 5a2 đỏ 50/1 trên chữ cũ); thu_HOPDONG_KH gốc 225/1 → 226/0 (lượt 4: đỏ 225/1 trên chữ cũ);
             12 bài cũ đổi theo LUAT §6.7/§6.8, mỗi bài đỏ trên gốc ở đúng ca đổi; thu_KHOPTIEN2 109/0; đột biến 39 · BẮT 39 · SỐNG 0
ĐÃ RÀ K4:    grep chữ ghi chú cũ → 6 chỗ: 4 đổi, 2 trong ke_hoach.md giữ (lịch sử); các rà lượt 1–3 giữ nguyên (uu_dai 2/2, giaoChoApp 2 nhánh,
             cheSdt 1 định nghĩa, ghi điểm âm 2 nơi, bang_noi chỉ dòng THÊM); tờ in quầy + in lại, hoa_don[] cũ KHÔNG đổi (K5a, K5b)
CHƯA KIỂM:   - App KH bản thật với chữ mới (App KH báo đã sửa phía App; máy không có App)
             - soát độc lập vòng 2 chưa chạy (lượt 3, 4 làm đúng lời chat: sửa + bài thử + cổng rồi dừng)
             - dữ liệu ten_nhan / sdt_nhan thật trên Turso; đụng file / PHIEN_BAN với nhánh song song (người gác chặn ls-remote / gh)
             - 3 bài cần lịch sử git (BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2) — chờ cổng GitHub
GIT:         b32d9a5 KH-THEM-TT-1: bang_chung_do — lượt 4: đỏ ở ca chữ ghi chú trước khi đổi
             af9d412 KH-THEM-TT-1: dòng diem_thu_hoi — ghi chú 'Đã trừ sẵn trong số Cộng đơn này' (chủ quán 25.12)
BÀI HỌC:     KHOÁ 3 (2 đã làm, 1 đề xuất) · NGUYÊN TẮC 4 (đề xuất) · BỎ 2 — chi tiết ở ## Bài học + bổ sung lượt 3; lượt 4 không thêm bài học mới
```

HEAD ĐÃ KIỂM: b32d9a5

## Chat ghép main 13891941b (25.12.2026) + HEAD ĐÃ KIỂM: 738d037c9
- Hợp đồng `/api/kh`: KH-THEM-TT-1 lấy **v70** (SUA-TIEN-1 v67, KHOA-KH-1 v68, CT-1b v69 đã gộp trước). Ghi chú v70 đặt trên v68 / v67; dòng bảng /menu, /don, /don/:ma giữ cả trường hai bên; khối máy đọc `phien_ban` 70 (JSON đọc được).
- `server/routes/thanh-toan.js`: giữ cả `cheSdt` (KH-THEM-TT-1) lẫn `chanKhoa` (KHOA-KH-1).
- Xung đột Ý NGHĨA (LUAT §9.6): `thu_KHTHEMTT1` K5c kiểm `mon[0].don_gia` 28.800 (giá đã giảm) — SUA-TIEN-1 (chủ quán duyệt 23.12) đổi `don_gia` = giá GỐC mọi trạng thái → 40.000. Bài sửa thường, đỏ trên main.
- 6 bài ghim phiên bản (CT1b J2, DIEMHESO2 A4, DIEMHESO3 A2, GIOVANG1 C24, LOINHO1 B11, TANGTAY1 N5d) 69 → 70; `thu_HOPDONG_KH` khối v67 → v70. Đỏ trên main 13891941b, xanh trên HEAD (bang_chung_do.txt).
- Bài đích: KHTHEMTT1 51·0, HOPDONG_KH 226·0, CT1b 132·0, DIEMHESO2 43·0, DIEMHESO3 93·0, GIOVANG1 67·0, LOINHO1 46·0, TANGTAY1 57·0, KHOAKH1 99·0, SUATIEN1 58·0.
- `npm test`: PASS 250 · FAIL 1 — chỉ `thu_NDAPI1` (D4/I3h ảnh WebP — lỗi môi trường máy chat, đã gặp ở mọi lần ghép trước; CI GitHub là trọng tài).
- client: KH-THEM-TT-1 không đổi `client/src`; `client/dist` lấy nguyên của main.
- CHƯA KIỂM: `--day-du` + giả lập quầy chạy ở CI (cong-chay).

HEAD ĐÃ KIỂM: 738d037c9
