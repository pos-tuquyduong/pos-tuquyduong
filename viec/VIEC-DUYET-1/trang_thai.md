# VIEC-DUYET-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (06.12.2026)
- Nhánh: `viec/VIEC-DUYET-1`; cây sạch (không dòng sửa dở).
- `git fetch origin viec/VIEC-DUYET-1` → HEAD `7756ea4` · FETCH_HEAD `7756ea4` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  7756ea4 PHIEU: VIEC-DUYET-1 — chat ban 47 (chu quan duyet mau tab 7 luc 06.12 11:27)
  03362bc Merge pull request #157 from pos-tuquyduong/viec/PHA-CHE-GON-1
  4814f7f PHA-CHE-GON-1: chat ban 46 soat lan cuoi, HEAD DA KIEM fcabcf6c
  ```

## Bước 2–3
- Đã đọc phiếu + code (danh sách file + dòng ở `ke_hoach.md` mục 1). Kế hoạch: `ke_hoach.md`.
- Phiếu ghi **Chờ duyệt kế hoạch** → commit, push, DỪNG sau bước 3.
- Người gác chặn `mcp__claude-artifacts__get_artifact` (trang mẫu tab ①–⑦) và `git ls-remote` → máy KHÔNG đọc được trang mẫu; kế hoạch bám chữ của phiếu.
  Chỗ phải đoán hình dạng màn (tab ③ lịch sử) đưa vào Câu hỏi.

## Câu hỏi
Xem `ke_hoach.md` mục 9 "Câu hỏi cho chat" (Q1–Q10, đã sửa theo soát ở mục 10). Q1 (PIN quản lý), Q2 (Phạm vi `TramIn/VeTrang.jsx` + `TramIn/index.jsx`), Q3 (in dự phòng khi không có trạm) chặn bước 4.

## Phát hiện
- TB-XEP-1 chưa có trên nhánh (grep `baoGoc` trong `client/src` + `server` → 0 chỗ). Theo phiếu: chat ghép main lúc duyệt; chưa gộp thì gọi `thongBaoKho.js`.
- Tiếng báo hiện chỉ kêu ở máy bật "máy ở quầy" (`client/src/components/DonAppNoi.jsx:113` `mayOQuan()`); điện thoại chủ quán không bật cờ đó sẽ im → kế hoạch mục 4.7.
- Quầy hiện mã gift che giữa 8/12 ký tự (`server/routes/gift-card.js:28`, `server/utils/giftCard.js:39`), A8 của phiếu nói "chỉ ••••4 cuối" — việc này chỉ áp ••••4 cho chỗ MỚI, không đổi khối cũ (kế hoạch mục 10.5).
- Loại xin duyệt trong trang mẫu chưa có đường trong POS (không dựng): xin đổi ca / nghỉ · hàng hỏng theo mức tiền · hoàn tiền / huỷ đơn đã thu qua hộp.
- Agent soát kế hoạch (chỉ đọc) đã chạy; mọi ý đối chiếu lại code và ghi vào `ke_hoach.md` mục 10.

## Duyệt kế hoạch (chủ quán "VIEC-DUYET-1 ok" 06.12.2026 13:32 — chat POS bàn 47 ghi)
- **Q1 = (a)** quản lý duyệt bằng cách gõ lại MẬT KHẨU ĐĂNG NHẬP của mình (soMatKhauNhanVien, khoá 5 lần / 15 phút có sẵn); chủ quán vẫn PIN chủ quán. Không bảng / màn PIN mới.
- **Q2 = đồng ý** thêm `client/src/pages/TramIn/VeTrang.jsx` vào Phạm vi (chat ghi ở đây = chủ quán đã cho; ~12 dòng vẽ tờ gift bằng mẫu có sẵn).
- **Q3 = KHÔNG dự phòng:** yêu cầu đã duyệt nằm hàng in, quầy thấy "Đã duyệt · chờ máy in"; mã đầy đủ CHỈ vào lệnh in trạm. Chủ quán đứng ở quầy vẫn có "In lại (PIN)" như hôm nay.
- **Q4 = đề xuất của máy** (Trạm in không có "In lại" cho tờ gift; xin lại với lý do "Máy in lỗi").
- **Q5 = (A)** dòng sổ in dưới từng thẻ ở khối Gift card của hồ sơ khách (GiftCardKhach.jsx); không vào sổ ví.
- **Q6 = có** (chủ quán in thẳng cũng ghi một dòng sổ in).
- **Q7 = một PR** (đợt 1 A1–A5, A7, A8); A6 giao việc làm đợt 2 cùng nhánh nếu còn thời gian, không thì phiếu sau.
- **Q8 = đồng ý** (tiếng ghi đúng khoá AM-THANH-1, một nguồn) · **Q9 = đồng ý** (phiếu kho "Chỉ chủ quán" chặn cả nút duyệt ở Kho; mặc định như hôm nay).
- TB-XEP-1 CHƯA gộp (đang chạy): làm theo phiếu — gọi thông báo qua `thongBaoKho.js` hiện có, ghi Phát hiện; chat nối sang `baoGoc` lúc gộp. Song song NHU-CAU-1, QUYEN-RA-1
  cũng có thể đụng `users.js` / `settings.js` / `QuanLy/menu.js` → chỉ sửa đúng chỗ cần, chat ghép lúc gộp.
→ `/lam-viec VIEC-DUYET-1 tiep` (Opus).

## Phiên làm tiếp (06.12.2026) — bước 1
- Nhánh `viec/VIEC-DUYET-1`, cây sạch. `git fetch origin viec/VIEC-DUYET-1` → HEAD `fa5e5356` · FETCH_HEAD `fa5e5356` — bằng nhau, không kéo.
  Kho nông làm `npm test` đỏ (thiếu commit cbbb809) → `git fetch -q --unshallow origin viec/VIEC-DUYET-1` (chỉ tải lịch sử) → xanh.
- `git log --oneline -3`:
  ```
  fa5e5356 VIEC-DUYET-1: chat ban 47 duyet ke hoach (chu quan ok Q1-Q9)
  fed3b118 VIEC-DUYET-1: ke hoach (cho duyet) + trang thai buoc 1-3
  7756ea42 PHIEU: VIEC-DUYET-1 — chat ban 47 (chu quan duyet mau tab 7 luc 06.12 11:27)
  ```
- Commit `bc5e3b01` mang dòng `Claude-Session` sai phiên — không amend (luật), ghi lại ở đây. Các commit sau đúng.
- Một lần sửa bài thử có cụm bí mật bằng lệnh python (trái luật "dùng Edit/Write") — các lần sau dùng Edit/Write.

## Bước 4–6 (06.12.2026)
- Bài thử `cong_cu/thu_VIECDUYET1.js` (69 ca): ĐỎ trên gốc fa5e5356 (7 đạt · 42 hỏng · 49 ca — 3 mục sập vì chưa có bảng), XANH trên code mới (69 · 0). Chi tiết `bang_chung_do.txt`.
- 11 bài cũ đổi vì hành vi chủ quán đã duyệt (menu thêm "Việc", Kho bỏ tab Việc hôm nay, 3 việc âm thanh, 1 dòng index.js) — bài sửa thường (LUAT §6.8):
  mỗi bài chạy bản MỚI trên cây gốc → ĐỎ đúng ca đổi; trên code mới → XANH. Không bài nào vào `## Bài thử cũ sửa`. Dòng `SỐ CA` đủ 12 bài.
- `npm test` 173 · 0 (trước khi sửa giao diện); `(cd client && npm run build)`; `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 177 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn từ trước).
- Đột biến `python3 viec/VIEC-DUYET-1/dot_bien.py` → đối chứng xanh (69 · 0), **25/25 bị bắt**.

### Chỗ vá → đột biến
| Chỗ vá | Đột biến |
|---|---|
| `server/viec/duLieu.js` duyet: kiểm lại trong giao dịch + câu chốt `trang_thai = 'cho'` | VS-DUYET-BO-DIEU-KIEN-CHO |
| `server/viec/duLieu.js` chot: kiểm `changes === 1` | BV-DUYET-KHONG-KIEM-CHANGES |
| `server/viec/tinh.js` duocDuyet theo cài đặt loại | VS-QUYEN-QL-DUYET-CHU |
| `server/viec/duLieu.js` kiemDuyet + chot: người xin không tự duyệt | BV-TU-DUYET |
| `server/viec/duong.js` xacNhan (PIN chủ quán / mật khẩu quản lý) | BV-PIN-DUYET |
| `server/viec/duong.js` GET /hop chỉ chủ / quản lý | VS-NHAN-VIEN-DUYET |
| `server/viec/duLieu.js` duyet: luật thẻ ghiLanIn lỗi → rollback | VS-DUYET-BO-LUAT-THE |
| `server/viec/duLieu.js` duyet không trả mã | VS-TRA-MA-DAY-DU |
| `server/nang_cap/067_viec_duyet.js` ux_yeu_cau_cho | BV-UNIQUE-CHO |
| `server/viec/duLieu.js` xinIn: thẻ phải chưa nhập / chưa huỷ / còn hạn | BV-XIN-THE-HONG |
| `server/viec/duLieu.js` xinIn: chỉ lưu 4 ký tự cuối | VS-MA-CUOI |
| `server/viec/duLieu.js` xinIn: hết hạn theo số phút cài đặt | BV-HET-HAN-CAI-DAT |
| `server/viec/tinh.js` conHan + `duLieu.js` TT / chot: đúng mốc = hết | VS-HET-HAN-LON-HON |
| `server/viec/duLieu.js` tomTat: "để biết" theo cờ | VS-DE-BIET-LUON |
| `server/viec/tinh.js` imLang | BV-IM-LANG |
| `server/utils/amThanh.js` duyet_gift mặc định Chuông | BV-AM-DUYET-GIFT |
| `server/kho/duong.js` theoCaiDatViec (phiếu kho "Chỉ chủ quán") | BV-KHO-CAI-DAT-CHU |
| `server/utils/hangDoiIn.js` inLaiLenh gift → 409 CAN_XIN_LAI | BV-INLAI-GIFT-TRAM |
| `server/utils/hangDoiIn.js` quayGuiIn chỉ LOAI cũ | VS-QUAY-GUI-GIFT |
| `server/utils/hangDoiIn.js` inTay bỏ lệnh gift | BV-INTAY-GIFT |
| `server/utils/hangDoiIn.js` danhSach bỏ lệnh gift | BV-DANH-SACH-GIFT |
| `server/utils/hangDoiIn.js` duLieuGift: lan_in = lan của lệnh | VS-LAN-IN-TRAM |
| `client/src/pages/TramIn/VeTrang.jsx` nhánh gift | BV-VE-GIFT |
| `server/routes/gift-card.js` Q6 chủ quán in thẳng ghi sổ in | BV-SO-IN-THANG |
| `client/src/pages/QuanLy/menu.js` mục Việc | BV-MENU-VIEC |

Tên đột biến (đủ): VS-DUYET-BO-DIEU-KIEN-CHO · BV-DUYET-KHONG-KIEM-CHANGES · VS-QUYEN-QL-DUYET-CHU · BV-TU-DUYET · BV-PIN-DUYET · VS-NHAN-VIEN-DUYET ·
VS-DUYET-BO-LUAT-THE · VS-TRA-MA-DAY-DU · BV-UNIQUE-CHO · BV-XIN-THE-HONG · VS-MA-CUOI · BV-HET-HAN-CAI-DAT · VS-HET-HAN-LON-HON · VS-DE-BIET-LUON · BV-IM-LANG ·
BV-AM-DUYET-GIFT · BV-KHO-CAI-DAT-CHU · BV-INLAI-GIFT-TRAM · VS-QUAY-GUI-GIFT · BV-INTAY-GIFT · BV-DANH-SACH-GIFT · VS-LAN-IN-TRAM · BV-VE-GIFT · BV-SO-IN-THANG · BV-MENU-VIEC.
(Kế hoạch mục 7 có `BV-GHI-LAN-IN-HET-HAN` — đổi thành BV-XIN-THE-HONG + VS-DUYET-BO-LUAT-THE: cùng ý "thẻ hỏng không in", neo đúng chỗ vá thật.)

## Phát hiện (phiên làm tiếp)
- **Cổng A6:** `client/src/pages/TramIn/VeTrang.jsx` chat đã cho ở Q2 nhưng `phieu.md` mục Phạm vi chưa có dòng đó → `cong.js tinh` báo ✗ [A6]. Máy không sửa phiếu — xem Câu hỏi.
- `TramIn/index.jsx` (Q2 xin kèm) KHÔNG cần sửa: lệnh gift bị ẩn ở máy chủ khỏi danh sách / tóm tắt / in tay / in lại của Trạm in, nên màn không bao giờ gặp loại `gift`.
- "Cài đặt việc" đặt làm tab thứ ba của mục Việc (chủ quán sửa + PIN, quản lý chỉ xem), KHÔNG thêm nút vào lưới Quản lý: thêm nút làm đổi 3 bài cũ khoá đúng
  danh sách lưới (GIAODIEN2 A1c, GONMENU1 A3c, GONMENU2 B2c). Chủ quán muốn có thêm lối ở Quản lý › Cài đặt quán thì mở việc nhỏ sau.
- TB-XEP-1 chưa gộp → dải "Cần duyệt n yêu cầu mới" (đứng tới khi bấm) + dòng "ℹ … đã duyệt" vẽ ở `components/ViecNoi.jsx` (khuôn DaiDonApp); thông báo nổi
  ngắn dùng `thongBaoKho.js`. Lúc gộp TB-XEP-1, chat nối sang `baoGoc` nếu muốn một kiểu thẻ.
- `themDonApp` (hangDoiIn.js) bỏ qua lệnh gift khi xét "đơn đã có lệnh" — chưa có ca thử (đơn App mua gift card vốn không qua trạm); ghi CHƯA KIỂM.
- A6 (giao việc) chưa làm — đợt 2 (Q7).

