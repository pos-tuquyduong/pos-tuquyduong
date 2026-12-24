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

## Kế hoạch
- Lần chạy đầu (phiếu: CHỜ DUYỆT KẾ HOẠCH): đọc code + viết `ke_hoach.md`, commit, push, DỪNG. Chưa sửa code, chưa viết bài thử.

- Agent phụ chỉ đọc soát kế hoạch (4 câu) → đã sửa: che SĐT dùng `cheSdt` của `thanh-toan.js` (3 + 3), chữ dòng thu lại điểm chung, thêm ca in lại /
  huỷ / đền bù / ẩn mục điểm / topping / đơn sàn, bỏ đột biến dựa trên dữ liệu không thể có, thêm mục chạy lại 4 bài cũ gọi `dongHoaDonKhach`.
  Tóm tắt ở mục "Soát kế hoạch" của `ke_hoach.md`.

## Ảnh hưởng (LUAT §9.1 — grep tên thật)
- ĐỔI (chỉ THÊM trường, không xoá / đổi tên):
  - `GET /api/kh/menu`: món + `co[]` thêm `uu_dai_dot` (`server/routes/kh/index.js:95`, `:104`) — gọi CÙNG `uuDaiKhach`, không truyền Giờ vàng.
  - `GET /api/kh/don` + `/don/:ma`: `giao.nguoi_nhan`, `giao.sdt_nhan_che` (`server/utils/donApp.js:531`, `:536`) — che bằng `cheSdt` có sẵn
    (`server/routes/thanh-toan.js`, chỉ thêm dòng xuất ở cuối file, thân hàm không đổi).
  - `GET /api/kh/don/:ma`: `da_tra_sau_hoan` (`donApp.js:583–584`) — gọi `daTraSauHoan` (`server/utils/tienDaTra.js`), không chép công thức.
  - `hoa_don[]` của App (`server/utils/dongHoaDon.js`): dòng mới `diem_thu_hoi` + khoá `nhan_uu_dai` trên dòng món có giảm.
  - Hợp đồng `HOP_DONG_API_KH.md` v67 (số TẠM — TIEN-THUA-2 / CT-1b cũng tăng; chat chốt khi gộp).
- PHẢI GIỮ NGUYÊN (có ca khoá):
  - Tờ in quầy + bản in lại: `GET /api/pos/hoa-don/:id` không có `nhan_uu_dai` / `diem_thu_hoi` (thu_KHTHEMTT1 K5b; đột biến VS-K5-TOIN BẮT).
    Hàm bill quầy (`client/src/utils/hoaDon.js`) và `server/routes/hoaDon.js` KHÔNG đổi → không cần dựng lại bản dựng quầy.
  - `hoa_don[]` cũ ngoài khoá / dòng mới = tờ khách hàm quầy từng dòng (K5a; VS-K5-DOIDONG BẮT; thu_HDKH1 soVoiQuay so sau khi bỏ hai thứ mới).
  - `uu_dai`, `uu_dai_gv_sap`, `da_tra`, `hoan_ngoai[]` giữ nguyên giá trị (ca 1a, 1b, 4b).
  - Đường tiền (tạo đơn, huỷ, hoàn, ví, điểm), Đối soát, màn quầy: không chạm. Không bảng / cột / bước nâng cấp / khoá Cài đặt mới.
  - `require` mới `donApp.js → routes/thanh-toan.js`: kiểm nạp thanh-toan trước rồi donApp, và nạp thật từ `server/index` — không có
    trường hợp donApp nạp khi thanh-toan đang nạp dở (script nháp `kiem_vong.js`), nên `cheSdt` không bao giờ `undefined`.
- Mã lỗi: không thêm mã mới.

## Chỗ vá → đột biến (`viec/KH-THEM-TT-1/dot_bien.py`, 28 tên, chạy từng tên, có đối chứng XANH — 28/28 BẮT)
| Chỗ vá | Đột biến |
|---|---|
| `/menu` món `uu_dai_dot` (`kh/index.js:95`) | BV-UUDAIDOT · VS-UUDAIDOT-GV · VS-UUDAIDOT-KHONGHANG |
| `/menu` `co[].uu_dai_dot` (`kh/index.js:104`) | BV-UUDAIDOT-CO |
| `giao.sdt_nhan_che` / `nguoi_nhan` (`donApp.js:536`) | VS-SDT-THO · VS-SDT-NGAN · BV-NGUOINHAN · VS-NGUOINHAN-RONG |
| `giao` khi chưa có chuyến (`donApp.js:531`) | BV-GIAO-CHUACO |
| `da_tra_sau_hoan` (`donApp.js:583–584`) | BV-DATRA · VS-DATRA-TONG · VS-DATRA-AM · VS-DATRA-APP |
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
- Không có màn POS nào đổi — chỉ dữ liệu `/api/kh` (không sửa giao diện quầy, tờ in, màn quầy). Màn App KH nằm ở kho riêng `APP-KH` → chat App KH chụp
  khi dựng giao diện theo thư `THU_APPKH.md`. Vì vậy không có ảnh 390 px / 1024 px trong `viec/KH-THEM-TT-1/anh/`.

## Phát hiện
- **`cong_cu/khop/bang_noi.js` nằm NGOÀI Phạm vi phiếu** (Phạm vi chỉ ghi `cong_cu/thu_*.js`). Đó là danh sách trắng của bài cũ thu_KHOPTIEN2: code
  mới thêm lá thì bài này đỏ "Trường chưa xếp" (đúng như phép canh). LUAT §6.7 cho sửa danh sách trắng mà KHÔNG dừng xin Phạm vi → máy sửa đúng
  các dòng xếp lá. Cổng `chay` sẽ báo `✗ [A6]` cho file này — đề xuất chat thêm `cong_cu/khop/bang_noi.js` vào Phạm vi phiếu (hoặc vào mẫu phiếu
  cho mọi việc thêm trường `/api/kh` có tiền / bill).
- Bộ kiểm trên máy mây: thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 ĐỎ vì kho NÔNG (thiếu commit cũ `cbbb809`… — "git lỗi" / "không đo được"),
  không do việc này. thu_THONGBAOPOS1 hết giờ 120 s ở một lượt chạy nặng (máy chạy song song nhiều việc) — xem kết quả `--day-du`.
- thu_GIAMDOT1 (77/14) và thu_GIAOMA1 (91/12) hỏng GIỐNG HỆT trên bản sao gốc → có sẵn từ trước / do bản sao, không do việc này.
- `server/utils/giaoHang.js` `giaoTrenHoaDon` trả `sdt` THÔ vào dữ liệu `routes/hoaDon.js`, nhưng hàm bill quầy không vẽ nó vào `hoa_don[]`;
  ca 3a2 khoá: phản hồi `/don/:ma` không bao giờ chứa SĐT đủ.
- Hai hàm che SĐT khác dạng: `server/routes/hoaDon.js:34` `cheSdt` ("0912 ••• 123"; chuỗi < 7 số trả NGUYÊN, không che) và
  `server/routes/thanh-toan.js:21` `cheSdt` ("091****123"). Ngoài phạm vi việc này để gom — ghi để chat xếp việc sau.
- `daTraSauHoan` (`server/utils/tienDaTra.js:60`) chỉ tính khoản hoàn CÓ DUYỆT (`pos_hoan_tien`); tiền hoàn khi HUỶ đơn (sổ ví `refund`,
  `pos_hoan_tien_mat`) không vào hàm này → với đơn đã huỷ, `da_tra_sau_hoan` theo đúng phiếu sẽ KHÔNG trừ tiền hoàn lúc huỷ (xem Câu hỏi Q4 trong kế hoạch).
- Người gác chặn `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH) → không đọc được nhánh `viec/TIEN-THUA-2`, `viec/CT-1b` để soát đụng file
  (LUAT §9.3). Ghi ở CHƯA KIỂM; chat xếp thứ tự gộp (phiếu đã báo hai việc này cùng tăng `PHIEN_BAN`, TIEN-THUA-2 sửa `hoaDon.js`).
- Hai thư App KH phiếu dẫn (`TRA_LOI_APPKH_GUI_POS_24122026_HD66.md`, `..._CTDON.md`) KHÔNG có trong kho — kế hoạch chỉ dựa phiếu + code.

## Câu hỏi
- Lượt 1: Q1–Q5 trong `ke_hoach.md` — chủ quán ĐÃ DUYỆT theo đề xuất (24.12 21:09). Lượt 2: không câu hỏi mới.
