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

## Soát độc lập — lần 1 (/ra-soat, agent độc lập, 06.12.2026) — nguyên văn
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. viec/VIEC-DUYET-1/phieu.md (Phạm vi) — client/src/pages/TramIn/VeTrang.jsx:21,43-46 sửa mà Phạm vi chưa có dòng này → cổng tĩnh ✗ [A6]. Chat đã cho ở Q2 nhưng phiếu chưa ghi → cổng PR sẽ đỏ. K6.
2. server/index.js:136-137 — chú thích "QUA-TANG-1: gift card (mệnh giá, nhập mã, huỷ, in…)" bị tách khỏi dòng /api/pos/gift-card, dán vào cuối dòng /api/pos/viec (chú thích sai chỗ — có lẽ để giữ số dòng cho bài NDAPI1). K1 (chú thích code sai).
3. server/viec/duLieu.js:249-259 (choThe) — yeu_cau chỉ được GÁN khi gặp dòng 'cho' / 'duyet' không phải chu_in_thang, không bao giờ bị xoá: sau một lệnh gift lỗi, dù chủ quán đã in thẳng (dòng chu_in_thang mới) hay yêu cầu sau bị từ chối / hết hạn, thẻ ở GiftCardKhach.jsx (trangThaiXin) vẫn hiện mãi "Máy in báo lỗi — bấm Xin in lại". Lệnh gift lỗi cũng chỉ thành 'bo' khi có lệnh gift SAU cùng thẻ xong (hangDoiIn.js:110-111). K4 (đường song song "chủ quán in thẳng" chưa xử lý).
4. server/utils/hangDoiIn.js:233,239,257,259 — lệnh gift bị loại khỏi tomTat / danhSach / cả may_chan: lệnh gift báo LỖI (hết giấy, kẹt, MAT_KET_NOI sau 120 s) không lên thanh đỏ ThanhTramIn, không lên màn Trạm in; người duyệt nhận "Đã duyệt — trạm in sẽ in" (HopDuyet.jsx:97) rồi không còn tín hiệu nào; chỉ ai mở đúng hồ sơ khách / đơn đó mới thấy. Luật 5 "lệnh in không bao giờ mất" — lệnh không mất nhưng lỗi bị giấu. K4/K7. Gợi ý: đếm lệnh gift lỗi (không mã) vào thanh báo, hoặc hiện trạng thái lệnh ở "Đã xử lý hôm nay".
5. client/src/pages/Viec/CaiDatViec.jsx:41-51 — nút Lưu luôn hỏi PIN, nhưng khi chỉ đổi Âm thanh (doiCai rỗng) PIN KHÔNG được gửi đi đâu (không PUT /viec/cai-dat, chỉ api.put('/settings') không PIN) → PIN gõ sai vẫn "Đã lưu". Màn + chú thích dòng 3 hứa "CHỈ chủ quán sửa, lưu bằng PIN" nhưng phần âm thanh không được PIN giữ (người có manage_settings vẫn sửa ở màn Âm thanh). Hai lệnh ghi không cùng giao dịch (lưu nửa chừng được). K1 + K4.
6. server/viec/duLieu.js:123-137 (xinIn) — chỉ chặn khi đang có yêu cầu 'cho'. Khi yêu cầu trước đã duyệt mà lệnh còn chờ máy in (trạm tắt), máy chủ vẫn nhận yêu cầu mới (chỉ nút ở giao diện ẩn — GiftCardKhach.jsx:108); duyệt tiếp → hai lệnh mang mã đầy đủ cho cùng thẻ (lần n, n+1), in hai tờ khi trạm bật lại. Hộp duyệt (hop() :207-220) không cho người duyệt thấy "đã có lệnh chờ in". K4 (khoá "một thẻ một yêu cầu" đặt ở giao diện, không ở máy chủ).
7. cong_cu/thu_VIECDUYET1.js:272-274 — ca "trang vẽ của trạm có nhánh gift" chỉ dò chuỗi mã nguồn VeTrang.jsx, không chạy dungTaiLieu; đột biến BV-VE-GIFT bị bắt bằng dò chuỗi. K3 (kiểm sự có mặt mẫu, không kiểm hành vi).
NGHI NGỜ:
- server/kho/duong.js:306-307 ghi rõ phiếu tự duyệt lúc tạo (PS của quản lý, DH trong hạn mức) "không qua đây" — khi chủ quán chọn "Phiếu kho → Chỉ chủ quán", quản lý vẫn tự duyệt được phiếu của mình lúc tạo. Q9 chỉ nói "chặn cả nút duyệt ở Kho"; chỗ hở này chưa hỏi chủ quán → nên ghi Câu hỏi, không tự quyết.
- server/routes/gift-card.js:33-36 (kemSoIn) và :125-129 (ghiInThang) đọc / ghi pos_yeu_cau mà không có cổng NANG_CAP_HONG như viec/duong.js:289-293 → nếu bước 067 hỏng, GET /gift-card/khach, /don và "In lại (PIN)" của chủ quán (đang chạy) đều 500 (K5 khi xuống cấp). Chưa đo.
- server/viec/duong.js:315-319 — mọi nhân viên POST /yeu-cau với gift_id bất kỳ; phản hồi choMan(y) có khach_sdt người mua + 4 ký tự cuối → nhân viên dò id lấy SĐT người mua / tạo yêu cầu rác làm kêu máy quản lý. Không lộ mã đầy đủ. Nhẹ — cho /soat-bao-mat xét.
- client/src/components/ViecNoi.jsx:226-231 — tập id "đã thấy" ghi localStorage NGAY khi hỏi → tải lại trang thì dải "Cần duyệt: n yêu cầu mới" mất dù chưa ai bấm (A7 "đứng tới khi bấm").
- server/utils/amThanh.js:34-36 — thêm viec_moi ("Việc được giao", mặc định bật) cho A6 mà A6 chưa làm → cài đặt chưa có gì phát ra tiếng, hiện ở CaiDatViec + màn Âm thanh (LUAT §3: không code chết).
- HopXinIn.jsx:36 (maxLength 100) và CaiDatViec.jsx:15 (danh sách tiếng) chép số / danh sách của máy chủ (tinh.js:15, amThanh.js:24) trong khi chú thích nói "do máy chủ trả".
NGHIỆM THU: 7/10 mục có bằng chứng · mục thiếu: A6 (chủ quán dời đợt 2 — Q7), A9 (bài đỏ/xanh có nhưng cong.js còn đỏ A6/A19/A20, /ra-soat chưa xong, /soat-bao-mat chưa có dòng ĐẠT, cong.js chay chưa chạy; ca giao việc thuộc A6), A10 (thử tay chưa làm). A2: thẻ phiếu kho thiếu "chờ bao lâu". A4: lệch chỗ đặt màn (tab Việc thay vì Quản lý › Cài đặt việc) và PIN không giữ phần âm thanh. A7: phía máy (tiếng, dải) chưa thử.
CHƯA SOÁT ĐƯỢC: không chạy lại dot_bien.py (25/25 chỉ là lời trong trang_thai.md); không chạy cong.js chay và npm test riêng (--day-du xanh: PASS 177 · FAIL 0 · CẢNH BÁO 1, dist KHỚP); không chạy giao diện thật (Web Audio điện thoại, dải ViecNoi, nút GiftCardKhach, tờ gift in thật ở trạm); không mở trang mẫu tab ①–⑦; không thử Turso (đua duyệt chỉ trên libsql file cục bộ); không kiểm hành vi khi 067 hỏng.
  Đã chạy lại: thu_VIECDUYET1.js HEAD 69·0; trên cây gốc fa5e5356 7·42·49 ca (khớp bang_chung_do.txt); cong.js tinh → ĐỎ A6, A19, A20.
BÀI HỌC:
- KHOÁ: cổng tĩnh A6 chạy ở bước 6 trước khi báo xong; Phạm vi chat cho trong trang_thai.md phải được chép vào phieu.md trước khi sửa file.
- NGUYÊN TẮC (K4): "một X một yêu cầu" khoá ở máy chủ theo ĐỐI TƯỢNG (thẻ còn lệnh in chờ), không chỉ theo trạng thái yêu cầu, không dựa vào ẩn nút.
- NGUYÊN TẮC: lọc một loại khỏi màn / thanh báo chung thì phải có chỗ khác báo LỖI của loại đó (ẩn mã đúng; ẩn luôn lỗi thì lệnh in lỗi không ai thấy).
- NGUYÊN TẮC: hộp hỏi PIN chỉ hiện khi PIN thực sự được máy chủ kiểm cho đúng phần đang lưu.
- BỎ: không dời chú thích sang dòng khác để giữ số dòng cho bài thử cũ — sửa bài thử theo hành vi.
```

## Vòng sửa 1 (sau soát lần 1, 06.12.2026)
| Lỗi soát | Sửa | Ca thử (đỏ trên code vòng 0 — bang_chung_do.txt) | Đột biến |
|---|---|---|---|
| 1 VeTrang ngoài Phạm vi | máy KHÔNG sửa phiếu → `## Câu hỏi (vòng sửa 1)` | — (cổng A6) | — |
| 2 chú thích index.js | dòng gift-card giữ nguyên chú thích gốc; dòng /viec có chú thích riêng | NDAPI1 A2 (28 dòng) | — |
| 3 choThe không xoá | `server/viec/duLieu.js` choThe: dòng MỚI NHẤT quyết định — cho / duyệt (không chu_in_thang) → hiện, còn lại → null | A3 (soát 1) yêu cầu MỚI NHẤT bị từ chối | VS-CHO-THE-KHONG-XOA |
| 4 lệnh gift lỗi bị giấu | hop `da_xu_ly[].lenh` (cho / loi / da_in, cùng cột phụ `LENH_TT` với choThe); HopDuyet "Đã xử lý hôm nay" hiện "máy in lỗi — nhân viên xin in lại" màu đỏ | A3 (soát 1) "Đã xử lý hôm nay"…; lệnh gift báo lỗi → hộp + thẻ | BV-LENH-DA-XU-LY |
| 5 PIN không giữ âm thanh | CaiDatViec: chỉ hỏi PIN khi phần duyệt đổi; chỉ đổi âm thanh → lưu thẳng (luật màn Âm thanh: manage_settings, không PIN); sửa chú thích đầu file | CHƯA KIỂM bằng bài thử (giao diện) — thử tay | — |
| 6 xin trùng khi lệnh còn chờ | xinIn: thẻ có lệnh in đã duyệt đang cho / dang_in → 409 DANG_CHO_IN (khoá theo THẺ ở máy chủ); lệnh lỗi vẫn xin lại được (K5) | A3 (soát 1) DANG_CHO_IN; [K5] (soát 1) lệnh lỗi → xin lại 200 | BV-DANG-CHO-IN · VS-DANG-CHO-IN-CA-LOI |
| 7 VeTrang chỉ dò chuỗi | giữ (cùng cách P17 với trang vẽ trạm; tờ gift được thử thật qua `toGiftCard(L.du_lieu.gift)`) — ghi CHƯA KIỂM: nhánh gift của `dungTaiLieu` không chạy trong bài | — | BV-VE-GIFT (dò chuỗi) |
| A2 thiếu "chờ bao lâu" phiếu kho | phieuKhoCho thêm `cho_phut`; HopDuyet hiện "· chờ n phút" | A2 (soát 1) cho_phut | BV-CHO-PHUT-KHO |
| Nghi ngờ 067 hỏng | gift-card.js: `kemSoIn` trả nguyên danh sách, `ghiInThang` bỏ qua khi `layNangCapHong()` → khối gift card + "In lại (PIN)" chạy như trước | CHƯA KIỂM (bài không dựng được 067 hỏng) | BV-SO-IN-THANG (neo mới) |

- Bài thử: dựng ca `inXongHet(theId)` trước 3 chỗ xin lại thẻ còn lệnh chờ (C3 nhập, C1 đổi 10 phút, C6 khoá sai mật khẩu) — khoá mới chặn đúng, không phải chặn oan
  (luồng thật: máy in xong thì lệnh `da_in`). 75 đạt · 0 hỏng.
- Đột biến: đối chứng 75 · 0; **30/30 bị bắt** (thêm BV-DANG-CHO-IN · VS-DANG-CHO-IN-CA-LOI · VS-CHO-THE-KHONG-XOA · BV-LENH-DA-XU-LY · BV-CHO-PHUT-KHO).
- Tên đột biến (đủ, 30): VS-DUYET-BO-DIEU-KIEN-CHO · BV-DUYET-KHONG-KIEM-CHANGES · VS-QUYEN-QL-DUYET-CHU · BV-TU-DUYET · BV-PIN-DUYET · VS-NHAN-VIEN-DUYET ·
  VS-DUYET-BO-LUAT-THE · VS-TRA-MA-DAY-DU · BV-UNIQUE-CHO · BV-XIN-THE-HONG · VS-MA-CUOI · BV-HET-HAN-CAI-DAT · VS-HET-HAN-LON-HON · VS-DE-BIET-LUON · BV-IM-LANG ·
  BV-AM-DUYET-GIFT · BV-KHO-CAI-DAT-CHU · BV-INLAI-GIFT-TRAM · VS-QUAY-GUI-GIFT · BV-INTAY-GIFT · BV-DANH-SACH-GIFT · VS-LAN-IN-TRAM · BV-VE-GIFT · BV-SO-IN-THANG ·
  BV-DANG-CHO-IN · VS-DANG-CHO-IN-CA-LOI · VS-CHO-THE-KHONG-XOA · BV-LENH-DA-XU-LY · BV-CHO-PHUT-KHO · BV-MENU-VIEC.

## Câu hỏi (vòng sửa 1)
1. **Phạm vi (cổng A6):** chat đã cho sửa `client/src/pages/TramIn/VeTrang.jsx` ở Q2 nhưng mục `## Phạm vi` của phiếu chưa có dòng đó → cổng báo ✗ [A6].
   Đề xuất: chat thêm một dòng `client/src/pages/TramIn/VeTrang.jsx` vào Phạm vi của phiếu (máy không sửa phiếu).
2. **Phiếu kho "Chỉ chủ quán" lúc tạo:** `server/kho/duong.js` để quản lý tạo phiếu PS / DH trong hạn mức là tự duyệt luôn (không qua hộp). Khi chủ quán chọn
   "Phiếu kho → Chỉ chủ quán", có muốn chặn luôn kiểu tự duyệt lúc tạo không (phiếu của quản lý sẽ nằm chờ chủ quán)? Đề xuất của mình: CÓ — nhưng đây là
   đổi cách quầy làm việc nên mình không tự làm; nếu đồng ý thì mở thành việc nhỏ sau (đụng đường tạo phiếu kho).

## Phát hiện (vòng sửa 1)
- Nhân viên gọi thẳng POST /viec/yeu-cau với gift_id bất kỳ thấy SĐT người mua + 4 ký tự cuối trong phản hồi (không lộ mã đầy đủ) — để /soat-bao-mat xét.
- ViecNoi ghi id "đã thấy" ngay khi hỏi → tải lại trang thì dải "n yêu cầu mới" mất dù chưa bấm (số vàng trên menu vẫn còn). Nhẹ, để sau.
- `viec_moi` ("Việc được giao") đã có khoá âm thanh nhưng chưa có nơi phát tiếng — chờ A6 đợt 2.
- `HopXinIn.jsx` (maxLength 100) và danh sách tiếng của `CaiDatViec.jsx` chép giới hạn của máy chủ — máy chủ vẫn kiểm lại (400), lệch chỉ làm lời báo kém đẹp.

## Soát độc lập — lần 2 (/ra-soat, agent độc lập, 06.12.2026) — nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: vòng sửa 1 đã sửa đúng các lỗi 2, 3, 4, 5, 6 của lần soát 1. Bài thử xanh 75·0, 5 đột biến mới đều bị bắt, --day-du ĐẾM PASS 177 · FAIL 0 · CẢNH BÁO 1. Còn MỘT lỗi thật và nó do chính khoá DANG_CHO_IN mới gây ra. Khi một lệnh gift đã duyệt còn chờ máy in, chủ quán in thẳng "In lại (PIN)" thì lệnh chờ đó không được đóng. Hệ quả: máy chủ chặn oan, màn hình nói một đằng máy chủ làm một nẻo, và trạm in ra thêm một tờ mang mã đầy đủ.

LỖI TÌM ĐƯỢC:
1. server/viec/duLieu.js:42-43 (conLenhCho), :61 (xinIn) với :190-192 (choThe), cùng server/routes/gift-card.js:126-130 (POST /in có PIN). Ghép lại thành ba hệ quả:
   (a) Đường song song "chủ quán in thẳng" không đóng lệnh gift đang chờ. Theo giftCard.js:217 thì ghiLanIn chỉ UPDATE pos_gift_card, còn ghiInThang chỉ INSERT dòng sổ in. Không chỗ nào đặt lệnh pos_lenh_in loại gift đang 'cho' thành 'bo'.
   (b) Hai vị từ lệch nhau. choThe lấy dòng MỚI NHẤT; dòng đó là chu_in_thang nên trả yeu_cau = null, và GiftCardKhach.jsx:108 hiện nút "Xin in lại". Nhưng conLenhCho vẫn thấy lệnh 'cho', nên máy chủ trả 409 DANG_CHO_IN. Nếu trạm không bao giờ bật (Q3: không in dự phòng) thì thẻ bị chặn xin mãi mãi, mà màn không báo "chờ máy in".
   (c) Khi trạm bật lại, nó in thêm một tờ mang mã ĐẦY ĐỦ. Tờ đó ghi "IN LẠI · LẦN n" với n CŨ, nhỏ hơn lan_in hiện tại (themLenhGift chốt lan lúc duyệt, hangDoiIn.js:139-141). Như vậy tờ sau mang số lần thấp hơn tờ trước, trái ý luật 4, và mã ra giấy hai lần cho một lượt.
   Bài thử không có ca này: ở thu_VIECDUYET1.js:367 chủ quán in thẳng SAU inXongHet(C1), nên mọi lệnh đã da_in rồi.
   Thuộc khuôn K4 (đường song song; hai biểu thức cho cùng câu hỏi "thẻ có lượt in chờ không", BAN-HANG-1) và K5 (chặn oan khi trạm tắt hẳn).
   Gợi ý gọn: trong cùng giao dịch của POST /in có PIN, đặt lệnh gift 'cho' của thẻ thành 'bo' (hoặc báo 409 cho chủ quán), và cho choThe dùng chung vị từ conLenhCho.

2. client/src/pages/Kho/XemPhieu.jsx:257 và client/src/pages/Kho/index.jsx:88 — nút Duyệt và huy hiệu phiếu chờ ở Kho chưa theo Cài đặt việc "Phiếu kho → Chỉ chủ quán". Quản lý vẫn thấy nút, bấm thì nhận 403 CAN_CHU_QUAN. Hộp Cần duyệt (duLieu.js:135 duoc_duyet) thì đã theo Cài đặt việc, nên hai màn dùng hai vị từ. Máy chủ vẫn chặn đúng (kho/duong.js:308-318), nên đây là lỗi NHẸ. K4.

NGHI NGỜ:
- server/viec/duLieu.js:149-150 — lệnh gift lỗi chỉ hiện trong "Đã xử lý hôm nay", lọc theo xu_ly_luc của NGÀY HÔM NAY. Duyệt hôm qua mà máy in báo lỗi hôm nay thì người duyệt không thấy ở hộp; chỉ ai mở đúng hồ sơ khách mới thấy. Lỗi 4 của soát 1 vì vậy mới vá một phần, và cũng không có tiếng hay thanh báo nào.
- duLieu.js:40 lenhCua('bo') ra 'loi'. Lệnh cũ bị bỏ vì đã có lệnh sau in xong (hangDoiIn.js:110-111), hoặc vì đơn đã xoá (DON_DA_XOA), vẫn hiện "máy in lỗi — nhân viên xin in lại" ở hộp (HopDuyet.jsx:55, :123), dù thẻ đã in lại xong.
- hangDoiIn.js:128-134 duLieuGift / giftCard.js theChoTram không kiểm trạng thái thẻ. Thẻ bị nhập hoặc huỷ SAU khi duyệt, lúc lệnh còn chờ, thì trạm vẫn in mã đầy đủ. Mã đó đã vô dụng nên nhẹ, nhưng trái "thẻ đã nhập / huỷ → không in".
- conLenhCho đọc trạng thái thô; lệnh 'dang_in' chỉ thành loi khi donHang chạy. Hiện donHang chạy qua tomTat, ThanhTramIn hỏi theo nhịp nên thực tế ổn. Nhưng xinIn không gọi donHang, nên nếu không máy nào mở POS thì lệnh treo vẫn chặn.
- A4: "Cài đặt việc" đặt thành tab của mục Việc, không ở "Quản lý › Cài đặt việc" như phiếu ghi. Máy tự quyết và chỉ ghi ở Phát hiện (trang_thai.md:98), không đưa vào Câu hỏi. Theo CLAUDE §9 / LUAT §8 thì chỗ lệch nghiệm thu nên hỏi chủ quán.
- Các nghi ngờ cũ chưa xử lý, đã ghi Phát hiện: ViecNoi.jsx:36 ghi "đã thấy" ngay khi hỏi; viec_moi chưa có nơi phát tiếng; HopXinIn maxLength chép số của máy chủ; POST /yeu-cau trả SĐT người mua cho nhân viên dò id.

KIỂM TỪNG LỖI CŨ:
1. VeTrang ngoài Phạm vi — chờ chủ quán (phieu.md:61-88 vẫn chưa có dòng này).
2. Chú thích index.js — đã sửa đúng (index.js:136-137).
3. choThe không xoá trạng thái — đã sửa đúng (duLieu.js:190-192). Đột biến VS-CHO-THE-KHONG-XOA bị BẮT.
4. Lệnh gift lỗi bị giấu — vá một phần, xem Nghi ngờ thứ nhất. BV-LENH-DA-XU-LY bị BẮT.
5. PIN không giữ phần âm thanh — đã sửa (CaiDatViec.jsx:42-56, :107-108). Giao diện, chưa có bài thử.
6. Xin trùng khi lệnh còn chờ — khoá theo thẻ có (duLieu.js:61). BV-DANG-CHO-IN và VS-DANG-CHO-IN-CA-LOI đều BẮT. Nhưng khoá này gây ra lỗi mới số 1 ở trên.
7. VeTrang chỉ dò chuỗi — vẫn dò chuỗi (thu_VIECDUYET1.js:285-287), đã ghi CHƯA KIỂM. Chấp nhận được theo khuôn P17.

THEO THỨ TỰ YÊU CẦU:
1. K3: bang_chung_do.txt:50-59 ghi trên code vòng 0 có 5 ca đỏ, trên cây gốc 45 hỏng. Mình chạy lại trên HEAD 342f1e18: 75 đạt · 0 hỏng. Đột biến (mình chạy): đối chứng 75·0 xanh; BV-DANG-CHO-IN, VS-DANG-CHO-IN-CA-LOI, VS-CHO-THE-KHONG-XOA, BV-LENH-DA-XU-LY, BV-CHO-PHUT-KHO đều BẮT, 5/5. Các ca mới kiểm hành vi qua HTTP và CSDL, không chỉ dò marker.
2. K4: grep conLenhCho / LENH_TT / lenhCua trong duLieu.js được 3 chỗ dùng (xinIn :61, hop :149, choThe :184). Đường ghi lần in ngoài duyet: chỉ POST /in có PIN (gift-card.js:126-130), CHƯA xử lý lệnh chờ → lỗi 1. Đường kiểm layNangCapHong: kho/duong.js:50 và viec/duong.js:27 có cổng 503, gift-card.js:34 và :129 đã có, đủ.
3. K5: các luồng đi qua khoá DANG_CHO_IN:
   - lệnh da_in → xin được;
   - lệnh loi → xin được (có ca);
   - lệnh bo → xin được;
   - lệnh cho hoặc dang_in mà trạm sẽ in → chặn đúng;
   - lệnh cho mà chủ quán đã in thẳng → CHẶN OAN (lỗi 1);
   - lệnh cho mà trạm không bao giờ bật → chặn vĩnh viễn (Q3 chấp nhận chờ, nhưng màn không cho biết vì sao khi lệnh nằm sau dòng in thẳng).
4. K1: trang_thai.md:140 ghi "lệnh gift lỗi → hộp" mà không nói chỉ trong ngày hôm nay. Chú thích duLieu.js:41 "một thẻ một lượt in" đúng với code.
5. Đường tiền: không đụng ví hay giá. Duyệt gọi G.ghiLanIn trong giao dịch (duLieu.js:107), lan_in lấy ở máy chủ, server không tin số client gửi. Đạt.
6. P1: commit cuối của src là 410c08d0, của dist là db41d028 (sau đó). --day-du báo "dist đã commit KHỚP với src hiện tại", PASS 177 · FAIL 0 · CẢNH BÁO 1.
7. Nghiệm thu: xem dòng NGHIỆM THU dưới.
8. Đơn giản: kho/duong.js:308-313 theoCaiDatViec đọc lại toàn bộ cài đặt mỗi lần, vẫn gọn. Nên gom "thẻ có lượt chờ máy in" thành MỘT hàm cho cả choThe và xinIn để hết lệch (lỗi 1b).

NGHIỆM THU:    7/10 mục có bằng chứng (A1, A2, A3, A4, A5, A7, A8 — bài thử 75 ca có mục tương ứng). Mục thiếu:
- A6: chủ quán dời sang đợt 2 (Q7).
- A9: bài đỏ/xanh và đột biến có, nhưng cổng A6 còn đỏ (chờ chủ quán), chưa có dòng ĐẠT của /soat-bao-mat và cong.js chay, ca giao việc thuộc A6.
- A10: thử tay hai máy chưa làm.
A3 còn hở luật "một thẻ một lượt in" khi chủ quán in thẳng (lỗi 1). A4 lệch chỗ đặt màn, chưa hỏi chủ quán.

CHƯA SOÁT ĐƯỢC: chưa chạy đủ 30 đột biến (chỉ 5 cái mới); chưa chạy cong.js chay / tinh và npm test riêng; chưa dựng ca "in thẳng khi lệnh chờ" bằng bài chạy thật — lỗi 1 kết luận từ đọc code (duLieu.js:42-43, :190-192; gift-card.js:126-130; giftCard.js:217); chưa chạy giao diện thật (tiếng, dải báo, tờ gift ra máy in); chưa thử Turso; chưa thử 067 hỏng.

BÀI HỌC:
- NGUYÊN TẮC (K4): thêm khoá theo ĐỐI TƯỢNG thì rà MỌI đường làm đối tượng đó đổi trạng thái — ở đây là in thẳng có PIN — và cho màn dùng CÙNG vị từ với máy chủ.
- KHOÁ: ca K5 "đường cũ vẫn chạy" phải dựng đúng lúc khoá mới đang bật (lệnh chờ), không dọn lệnh trước như inXongHet rồi mới thử.
- NGUYÊN TẮC: chỗ báo lỗi thay cho thanh báo chung không được lọc theo ngày — lỗi in phải còn hiện tới khi có người xử lý.
```

## Vòng sửa 2 (sau soát lần 2, 06.12.2026)
| Lỗi / nghi ngờ soát 2 | Sửa | Ca thử (đỏ trên code vòng 1 — bang_chung_do.txt) | Đột biến |
|---|---|---|---|
| 1 in thẳng không đóng lệnh chờ (a, b, c) | `server/viec/duLieu.js` ghiInThang (CÙNG giao dịch POST /in có PIN): lệnh gift `cho` / `loi` của thẻ → `bo` (ma_loi CHU_IN_THANG) — trạm không in tờ thứ hai mang mã, khoá DANG_CHO_IN nhả, choThe (dòng mới nhất = in thẳng → null) và xinIn (không còn lệnh chờ) nói cùng một điều | A3 (soát 2) chủ quán in thẳng lúc lệnh duyệt còn chờ máy → lệnh bỏ, xin lại 200 (dựng ĐÚNG lúc lệnh đang chờ — không inXongHet) | BV-IN-THANG-BO-LENH · VS-IN-THANG-CHI-LOI |
| 2 nút Duyệt Kho chưa theo Cài đặt việc | `Kho/index.jsx`: quản lý đọc GET /viec/cai-dat → `duyetDuoc` (cùng vị từ `tinh.duocDuyet`); số phiếu chờ + nút Duyệt ở `XemPhieu.jsx` theo `duyetDuoc` | A4 (soát 2) Kho … (dò mã nguồn — CHƯA KIỂM giao diện) | BV-KHO-DUYET-DUOC |
| NN lệnh lỗi chỉ trong ngày | hop: lượt duyệt có lệnh còn `loi` hiện ở "Đã xử lý" ngày nào cũng hiện, tới khi có người xử lý | A3 (soát 2) lệnh gift lỗi của lượt duyệt hôm qua | BV-LENH-LOI-HOM-TRUOC |
| NN `bo` hiện "máy in lỗi" | `lenhCua`: `bo` → null (đã có tờ khác thay / đơn xoá — không phải việc cần làm) | A3 (soát 2) lệnh đã bỏ không báo "máy in lỗi" | VS-BO-LA-LOI |
| NN trạm in thẻ đã nhập / huỷ | KHÔNG sửa: đụng `hangDoiIn.js` (luồng trạm in chung); mã đã vô dụng (thẻ nhập / huỷ không nhập lại được) → Phát hiện | — | — |
| NN dang_in treo khi không máy nào mở POS | KHÔNG sửa: quầy đang bán thì ThanhTramIn hỏi theo nhịp (donHang chạy) → Phát hiện | — | — |
| NN A4 chỗ đặt màn | đưa vào `## Câu hỏi (vòng sửa 2)` | — | — |

- Bài thử 79 đạt · 0 hỏng (thêm 4 ca "soát 2"). Đột biến: đối chứng 79 · 0; **35/35 bị bắt** (thêm BV-IN-THANG-BO-LENH · VS-IN-THANG-CHI-LOI · VS-BO-LA-LOI ·
  BV-LENH-LOI-HOM-TRUOC · BV-KHO-DUYET-DUOC).
- Tên đột biến (đủ, 35): VS-DUYET-BO-DIEU-KIEN-CHO · BV-DUYET-KHONG-KIEM-CHANGES · VS-QUYEN-QL-DUYET-CHU · BV-TU-DUYET · BV-PIN-DUYET · VS-NHAN-VIEN-DUYET ·
  VS-DUYET-BO-LUAT-THE · VS-TRA-MA-DAY-DU · BV-UNIQUE-CHO · BV-XIN-THE-HONG · VS-MA-CUOI · BV-HET-HAN-CAI-DAT · VS-HET-HAN-LON-HON · VS-DE-BIET-LUON · BV-IM-LANG ·
  BV-AM-DUYET-GIFT · BV-KHO-CAI-DAT-CHU · BV-INLAI-GIFT-TRAM · VS-QUAY-GUI-GIFT · BV-INTAY-GIFT · BV-DANH-SACH-GIFT · VS-LAN-IN-TRAM · BV-VE-GIFT · BV-SO-IN-THANG ·
  BV-DANG-CHO-IN · VS-DANG-CHO-IN-CA-LOI · VS-CHO-THE-KHONG-XOA · BV-LENH-DA-XU-LY · BV-CHO-PHUT-KHO · BV-IN-THANG-BO-LENH · VS-IN-THANG-CHI-LOI · VS-BO-LA-LOI ·
  BV-LENH-LOI-HOM-TRUOC · BV-KHO-DUYET-DUOC · BV-MENU-VIEC.

## Câu hỏi (vòng sửa 2)
3. **Chỗ đặt "Cài đặt việc" (A4):** phiếu ghi "Quản lý › Cài đặt việc"; máy đặt thành tab thứ ba của mục Việc (Cần duyệt · Việc hôm nay · Cài đặt việc), vì thêm
   nút vào lưới Quản lý làm đổi 3 bài thử cũ khoá đúng danh sách lưới. Đề xuất của mình: GIỮ tab trong mục Việc (mọi thứ về duyệt ở một chỗ). Bạn muốn có
   thêm lối ở Quản lý thì mở việc nhỏ sau.

## Phát hiện (vòng sửa 2)
- Trạm in vẫn in mã của thẻ bị nhập / huỷ SAU khi đã duyệt mà lệnh còn chờ (`hangDoiIn.js` duLieuGift không kiểm trạng thái thẻ). Mã đã vô dụng (không nhập
  lại được) → nhẹ; sửa đụng luồng trạm in chung, để việc sau.
- Lệnh `dang_in` treo chỉ thành `loi` khi có máy POS hỏi tóm tắt Trạm in; xinIn không tự dọn → nếu không máy nào mở POS, khoá DANG_CHO_IN giữ tới khi có máy mở.

## Soát độc lập — lần 3 (/ra-soat, agent độc lập, 06.12.2026) — nguyên văn
```
KHÔNG ĐẠT, nhưng chỉ còn lỗi NHẸ. Theo LUAT §6.5 thì làm vòng sửa 4 ngay trong phiếu, không cần hỏi chủ quán.

Tóm tắt: vòng sửa 2 đã sửa đúng lỗi 1 (a, b, c) và lỗi 2 của lần soát 2. Mình tìm ra hai lỗi NHẸ. Lỗi thứ nhất do chính vòng sửa 2 gây ra (lệnh lỗi "ngày nào cũng hiện"). Lỗi thứ hai là bài thử để lọt ba đột biến ở câu UPDATE mới. Không lỗi nào đụng tiền, ví, điểm hay lộ mã.

ĐẠT / KHÔNG ĐẠT: KHÔNG ĐẠT (chỉ lỗi NHẸ)

LỖI TÌM ĐƯỢC:
1. server/viec/duLieu.js:152-154 (hop) — lệnh gift 'loi' hiện ở "Đã xử lý" ngày nào cũng hiện, nhưng có trường hợp không ai xoá được nó:
   thẻ bị huỷ, đã nhập, hoặc hết hạn sau khi máy in báo lỗi. Không đường nào đóng lệnh gift trong các trường hợp đó.
   Đã kiểm: grep pos_lenh_in trong server/ chỉ ra viec/duLieu.js, utils/hangDoiIn.js, donThu.js:40, backup.js, 059. giftCard.js huyThe / nhapMa không đụng lệnh in.
   hangDoiIn.js:193 inLaiLenh gift trả 409 CAN_XIN_LAI. hangDoiIn.js:110-111 donHang chỉ bỏ lệnh lỗi khi có lệnh SAU cùng tờ đã kết thúc.
   Hệ quả: hộp hiện mãi dòng đỏ "máy in lỗi — nhân viên xin in lại" (HopDuyet.jsx:123). Nhưng xin lại thì máy chủ trả 409 GIFT_KHONG_IN_DUOC (duLieu.js:59).
   Bản vòng 1 lọc theo ngày nên dòng này tự mất lúc nửa đêm. Vòng 2 làm nó thành vĩnh viễn.
   Chú thích ở dòng 153 ("hiện tới khi có người xử lý") hứa điều không làm được với các thẻ này.
   Gợi ý: chỉ hiện khi thẻ còn 'chua_nhap', hoặc bỏ lệnh gift chờ / lỗi ngay trong huyThe / nhapMa (đường song song của ghiInThang).
   — K4 / K5 — NHẸ
2. cong_cu/thu_VIECDUYET1.js:375-387 so với server/viec/duLieu.js:129 — câu UPDATE mới có bốn vế. Mình tự chạy 3 đột biến trên bản chép trong nháp, cả 3 SỐNG (79 đạt · 0 hỏng):
   M1 đổi `trang_thai IN ('cho', 'loi')` thành `IN ('cho')`: vế "in thẳng đóng lệnh LỖI" không có ca nào giữ.
   M2 đổi `to_so = ?` thành `? IS NOT NULL`: in thẳng thẻ A sẽ âm thầm bỏ lệnh đã duyệt của MỌI thẻ khác.
   M3 bỏ `loai = 'gift'`: in thẳng sẽ bỏ lệnh tem / bill của mọi đơn có to_so trùng id thẻ, ví dụ tem ly 1 với thẻ id 1.
   Code hiện tại đúng. Nhưng KHUON_LOI bổ sung 11.11 ghi rõ "chặn ở máy chủ phải có đột biến cho TỪNG vế". Đột biến trong dot_bien.py chỉ phủ vế 'cho' (VS-IN-THANG-CHI-LOI) và cả câu (BV-IN-THANG-BO-LENH).
   Cần ca: in thẳng khi thẻ có lệnh 'loi'; in thẳng thẻ A lúc thẻ B có lệnh 'cho' và đơn có lệnh tem 'cho' cùng to_so → hai lệnh đó giữ nguyên.
   — K3 — NHẸ

NGHI NGỜ:
- duLieu.js:129 không đóng lệnh 'dang_in'. Chủ quán in thẳng đúng lúc trạm đang in thì ra 2 tờ mang mã.
  Nếu trạm im quá 120 giây thì lệnh thành 'loi' (hangDoiIn.js:106), và hộp lại báo "máy in lỗi" dù chủ quán đã in.
  Trong khoảng đó choThe (duLieu.js:195, dòng mới nhất là in thẳng nên trả null) hiện nút "Xin in lại", còn conLenhCho (:43) trả 409 DANG_CHO_IN. Hai vị từ vẫn lệch nhau trong cửa sổ này. Hẹp, nhẹ.
- ghiInThang không động tới yêu cầu 'cho' CHƯA duyệt của cùng thẻ. Chủ quán in thẳng xong, quản lý duyệt tiếp thì ra thêm một tờ mang mã.
  Hộp chỉ có the_lan_in (duLieu.js:149), không có dòng "chủ quán vừa in thẳng lúc …". Nên hỏi: in thẳng có tự từ chối / đóng yêu cầu chờ không.
- duLieu.js:129 ghi đè ma_loi gốc (ví dụ HET_GIAY) bằng 'CHU_IN_THANG', mất dấu lỗi thật của máy in. Sổ in còn giữ dòng "duyệt · lần n" dù tờ lần n không bao giờ ra (lần in nhảy n → n+1).
- client/src/pages/Kho/index.jsx:86 chú thích "CÙNG vị từ máy chủ (viec/tinh.js duocDuyet)". Thật ra đây là biểu thức chép lại `ai_duyet !== 'chu'`, còn máy chủ dùng `=== 'ql'` (tinh.js:55).
  Hiện tương đương vì gopCaiDat (tinh.js:23) chuẩn hoá ai_duyet. Đơn giản hơn: máy chủ trả sẵn cờ duoc_duyet như hộp đang làm (duLieu.js:138).
  Quản lý bị chặn mở XemPhieu không thấy dòng nào "chờ chủ quán duyệt" (XemPhieu.jsx:256 chỉ cho !quanLy).
- duLieu.js:154 dùng LIMIT 50 xếp theo xu_ly_luc DESC. Hôm nào xử lý quá 50 yêu cầu thì lệnh lỗi cũ bị đẩy khỏi hộp.

KIỂM LỖI SOÁT 2:
- Lỗi 1a: duLieu.js:129 UPDATE trong cùng tx của POST /in (gift-card.js:126-131) → đã sửa.
- Lỗi 1b: conLenhCho và choThe khớp nhau khi lệnh 'cho' → đã sửa (trừ cửa sổ dang_in, xem nghi ngờ).
- Lỗi 1c: lệnh thành 'bo', tramNhan chỉ nhận 'cho' (hangDoiIn.js:158) → đã sửa.
- Lỗi 2: Kho/index.jsx:86-95 và XemPhieu.jsx:257 → đã sửa. Bài chỉ dò mã nguồn (đã ghi CHƯA KIỂM giao diện). Máy chủ vẫn chặn ở kho/duong.js:308-313.
- Nghi ngờ lệnh lỗi hôm trước: đã sửa, nhưng gây ra lỗi 1 ở trên.
- Nghi ngờ lenhCua('bo'): đã sửa (duLieu.js:40).

THEO THỨ TỰ:
1. K3: mình chạy thu_VIECDUYET1.js trên HEAD → 79 đạt · 0 hỏng. bang_chung_do.txt:60-68 ghi trên code vòng 1 có 4 ca soát 2 đỏ.
   Mình chạy dot_bien.py với 5 tên mới: đối chứng xanh 79·0, 5/5 BẮT. Các ca kiểm hành vi qua HTTP và CSDL, trừ ca A4 Kho chỉ dò chuỗi. Lỗ là lỗi 2 ở trên.
2. K4: đường đổi lần in / tạo lệnh gift — grep ghiLanIn|themLenhGift ra 3 chỗ: gift-card.js:128, duLieu.js:107, duLieu.js:110.
   In lần đầu không PIN không đụng được lệnh chờ, vì duyệt đã cộng lan_in nên IN_LAN_DAU (giftCard.js:192) chặn.
   huyThe / nhapMa không đóng lệnh → lỗi 1 (trạm in mã thẻ đã huỷ: đã ghi Phát hiện).
3. K5: luồng in thẳng khi không có lệnh → chạy (ca A5 dòng 370). Khi lệnh 'cho' → bỏ, xin lại 200 (có ca). Khi 'loi' → bỏ (không có ca). Khi 'dang_in' → không đóng (nghi ngờ).
   Khi 067 hỏng: ghiInThang bị bỏ qua (gift-card.js:129). Kho khi 067 hỏng trả 503 trước (kho/duong.js:49-52), nên theoCaiDatViec không chạy tới.
4. K1: chú thích duLieu.js:153 (lỗi 1) và Kho/index.jsx:86 (nghi ngờ). trang_thai.md:235 "nói cùng một điều" đúng, trừ dang_in.
5. Đường tiền: không đụng ví, giá hay sổ ví. Ca A5 "KHÔNG đụng ví" vẫn xanh. Đạt.
6. P1: dist build sau src (98200fcc sau 8d96802e). --day-du báo "dist đã commit KHỚP với src hiện tại", PASS 177 · FAIL 0 · CẢNH BÁO 1.
7. Nghiệm thu: xem dòng dưới.
8. Đơn giản: một câu UPDATE trong ghiInThang là gọn. Nên để máy chủ trả cờ duyệt được cho Kho thay vì client gọi thêm GET /viec/cai-dat rồi chép vị từ.

NGHIỆM THU: 7/10 mục có bằng chứng: A1, A2, A3, A4, A5, A7, A8. Mục thiếu:
- A6: chủ quán dời sang đợt 2 (Q7).
- A9: cổng tĩnh cong.js tinh . 7756ea42 HEAD viec/VIEC-DUYET-1 còn ĐỎ ở A6 (VeTrang.jsx chưa có trong Phạm vi — chờ chủ quán), A19 (thiếu HEAD ĐÃ KIỂM) và A20 (thiếu SOÁT BẢO MẬT: ĐẠT). cong.js chay chưa có kết quả. Ca giao việc thuộc A6.
- A10: thử tay hai máy chưa làm.
Chờ chủ quán, không tính là lỗi mới: Phạm vi VeTrang.jsx; phiếu kho tự duyệt lúc tạo; chỗ đặt Cài đặt việc (Câu hỏi 3).

CHƯA SOÁT ĐƯỢC:
- Chưa chạy lại đủ 35 đột biến, chỉ 5 cái mới cộng 3 đột biến tự dựng.
- Chưa chạy cong.js chay và npm test riêng.
- Chưa chạy giao diện thật: nút Duyệt và số phiếu ở Kho, dải ViecNoi, tiếng, tờ gift in ra máy.
- Chưa thử Turso. Chưa dựng ca "dang_in + in thẳng" để chạy thật — nghi ngờ đó kết luận từ đọc code (duLieu.js:129, hangDoiIn.js:106,163).
- Lỗi 1 cũng kết luận từ đọc code (grep pos_lenh_in, hangDoiIn.js:110-111,193, duLieu.js:59,152-154), chưa có bài chạy thật.

BÀI HỌC:
- KHOÁ: câu UPDATE theo đối tượng (loai + to_so + trang_thai IN (…)) cần mỗi vế một đột biến kèm một ca có đối tượng KHÁC đang chờ, để vế lọc đối tượng không bị nới mà bài vẫn xanh.
- NGUYÊN TẮC (K4/K5): bỏ lọc theo ngày để lỗi "đứng tới khi xử lý" thì phải liệt kê mọi trạng thái của đối tượng mà người ta KHÔNG xử lý được nữa (thẻ huỷ / nhập / hết hạn). Nếu không, lời nhắc thành vĩnh viễn và chỉ người ta làm một việc máy chủ sẽ chặn.
- NGUYÊN TẮC: đóng lệnh "thay bằng tờ khác" thì rà cả trạng thái đang chạy dở (dang_in), không chỉ trạng thái nghỉ (cho / loi).

Đột biến tự dựng nằm ở /tmp/claude-0/s/345029574222/scratchpad/mut.py. Mình không sửa file nào trong kho, không commit.
```

## Vòng sửa 4 (LUAT §6.5 — soát 3 chỉ còn lỗi NHẸ; chỉ đúng 2 lỗi soát nêu + ca thử + đột biến)
| Lỗi soát 3 | Sửa | Ca thử | Đột biến |
|---|---|---|---|
| 1 lệnh lỗi hiện vĩnh viễn khi thẻ hết in được | `server/viec/duLieu.js` hop: lượt duyệt có lệnh `loi` chỉ hiện ngoài ngày khi thẻ còn `chua_nhap` — dùng `G.sqlTrangThai` (MỘT biểu thức trạng thái thẻ, cùng chỗ xinIn chặn GIFT_KHONG_IN_DUOC); sửa chú thích | A3 (soát 3) thẻ đã huỷ → lệnh lỗi hôm qua thôi hiện (đỏ trên vòng 2) | BV-LOI-CHI-THE-IN-DUOC |
| 2 bài để lọt đột biến từng vế câu bỏ lệnh | thêm ca: in thẳng C1 khi C1 có lệnh `loi` cũ + thẻ C4 có lệnh gift `cho` + lệnh `tem` `cho` cùng to_so = id C1 → lệnh lỗi C1 thành `bo`, hai lệnh kia giữ `cho` | A3 (soát 3) in thẳng thẻ C1 … mỗi vế (xanh trên vòng 2 — code đúng; bằng chứng = 3 đột biến dưới BẮT) | VS-IN-THANG-CHI-CHO · VS-IN-THANG-MOI-THE · VS-IN-THANG-MOI-LOAI |

- Nghi ngờ soát 3 (dang_in khi in thẳng, yêu cầu chờ chưa duyệt khi in thẳng, ghi đè ma_loi, chú thích Kho / cờ duoc_duyet do máy chủ trả, LIMIT 50) — KHÔNG sửa ở vòng 4
  (luật §6.5: chỉ đúng các lỗi lần soát nêu) → chuyển Phát hiện dưới.
- Bài thử 81 đạt · 0 hỏng. Đột biến: đối chứng 81 · 0; **39/39 bị bắt** (neo BV-LENH-LOI-HOM-TRUOC đổi theo câu mới: `OR 0 AND lenh_in_id IN (`).
- Tên đột biến (đủ, 39): VS-DUYET-BO-DIEU-KIEN-CHO · BV-DUYET-KHONG-KIEM-CHANGES · VS-QUYEN-QL-DUYET-CHU · BV-TU-DUYET · BV-PIN-DUYET · VS-NHAN-VIEN-DUYET ·
  VS-DUYET-BO-LUAT-THE · VS-TRA-MA-DAY-DU · BV-UNIQUE-CHO · BV-XIN-THE-HONG · VS-MA-CUOI · BV-HET-HAN-CAI-DAT · VS-HET-HAN-LON-HON · VS-DE-BIET-LUON · BV-IM-LANG ·
  BV-AM-DUYET-GIFT · BV-KHO-CAI-DAT-CHU · BV-INLAI-GIFT-TRAM · VS-QUAY-GUI-GIFT · BV-INTAY-GIFT · BV-DANH-SACH-GIFT · VS-LAN-IN-TRAM · BV-VE-GIFT · BV-SO-IN-THANG ·
  BV-DANG-CHO-IN · VS-DANG-CHO-IN-CA-LOI · VS-CHO-THE-KHONG-XOA · BV-LENH-DA-XU-LY · BV-CHO-PHUT-KHO · BV-IN-THANG-BO-LENH · VS-IN-THANG-CHI-LOI · VS-BO-LA-LOI ·
  BV-LENH-LOI-HOM-TRUOC · BV-KHO-DUYET-DUOC · VS-IN-THANG-CHI-CHO · VS-IN-THANG-MOI-THE · VS-IN-THANG-MOI-LOAI · BV-LOI-CHI-THE-IN-DUOC · BV-MENU-VIEC.

SOÁT LẦN CUỐI: chat soát thay

## Phát hiện (vòng sửa 4 — nghi ngờ soát 3 không sửa)
- Chủ quán in thẳng đúng lúc trạm đang in (`dang_in`) → lệnh đó không bỏ, có thể ra 2 tờ; cửa sổ vài giây. Muốn khép: thêm `dang_in` vào câu bỏ lệnh (cần xem trạm báo xong lệnh đã bỏ thế nào).
- Chủ quán in thẳng lúc có yêu cầu `cho` chưa duyệt của cùng thẻ → quản lý duyệt sau đó sẽ ra thêm một tờ. Đề xuất: in thẳng tự từ chối yêu cầu chờ (lý do "chủ quán đã in") — chủ quán quyết.
- Câu bỏ lệnh ghi đè `ma_loi` gốc (vd HET_GIAY) bằng CHU_IN_THANG — mất dấu lỗi thật; sổ in giữ dòng "duyệt · lần n" dù tờ lần n không ra.
- Kho: quản lý tự chép vị từ `ai_duyet !== 'chu'` (tương đương `tinh.duocDuyet` vì máy chủ chuẩn hoá); gọn hơn là máy chủ trả sẵn cờ duyệt được. Quản lý bị chặn không thấy dòng "chờ chủ quán duyệt" ở XemPhieu.
- Hộp `LIMIT 50` theo giờ xử lý: ngày quá 50 yêu cầu thì lệnh lỗi cũ bị đẩy khỏi hộp.

## Soát bảo mật
Lần 1 (/soat-bao-mat, subagent độc lập, HEAD c4d5a3aa, 06.12.2026). Số lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được gì → không cần bước 3 lọc).
Báo cáo nguyên văn:
```
Kết quả soát bảo mật nhánh viec/VIEC-DUYET-1 (mốc 7756ea42^..HEAD, gồm server và client/src): **Không tìm thấy lỗ hổng** đủ độ tin cậy (từ 8/10 trở lên) để báo.

Những chỗ đã đọc và lý do chúng không phải lỗ hổng:

- **Mã gift đầy đủ chỉ ra ở trạm in.**
  - Mã đầy đủ chỉ ra ở `hangDoiIn.duLieuGift`, qua `G.theChoTram`, trong `tramNhan`. Đường đó chỉ gọi được qua `POST /api/pos/in/may/nhan`, có `xacThucTram` (khoá trạm, đếm số lần sai) ở `server/routes/in.js:45-60`.
  - Danh sách lệnh, tóm tắt, in tay đều lọc bỏ lệnh gift bằng `KHONG_GIFT` (`hangDoiIn.js`). `inLaiLenh` trả 409 `CAN_XIN_LAI` với lệnh gift. `quayGuiIn` chỉ nhận loại trong `LOAI`, không có `gift` (`hangDoiIn.js:61`).
  - Yêu cầu xin in, sổ in, `kemSoIn`, `/hop`, `/tom-tat`, `/so-in` chỉ mang `ma_cuoi` (4 ký tự cuối). Dữ liệu trả qua `/gift-card/khach` và `/don` vẫn là mã che (`choQuay`).
- **Phân quyền duyệt.**
  - `POST /viec/yeu-cau/:id/duyet` cần vai trò owner hoặc manager (`QUAN_LY`). `kiemDuyet` xét: không tự duyệt yêu cầu của mình (`TU_DUYET`), quyền theo Cài đặt việc, hết hạn, đã xử lý. Sau đó mới xác nhận: chủ quán bằng `kiemPinChuQuan` (có bộ đếm khoá), quản lý bằng `soMatKhauNhanVien(req.user.id, …)` (có giới hạn số lần sai).
  - Hàm `duyet` kiểm lại trong giao dịch. Câu chốt có điều kiện `trang_thai='cho' AND het_han > ? AND nguoi_xin <> ?` (`server/viec/duLieu.js`, hàm `chot`).
  - `ghiLanIn` vẫn giữ luật thẻ: chưa nhập, chưa huỷ, còn hạn, và `order_id` lấy từ chính thẻ (không lấy từ thân yêu cầu).
  - Nhánh `chuQuanPin: true` cho quản lý là thiết kế của tính năng: quản lý đã qua mật khẩu.
- **Cài đặt việc.** `PUT /viec/cai-dat` cần `checkRole('owner')` + PIN và luôn kiểm PIN ở máy chủ. Bảng `pos_viec_cai_dat` nằm riêng, không đi qua `PUT /settings`. Hai bảng mới nằm trong `BANG_KHONG_KHOI_PHUC`, nên file sao lưu cũ không vượt được PIN và không làm sống lại yêu cầu đang chờ.
- **Phiếu kho.** `theoCaiDatViec` gắn cho cả `/phieu/:id/duyet` lẫn `/tu-choi` (`server/kho/duong.js`). Chỉ hai route này gọi `duyetPhieu` / `tuChoiPhieu` (đã grep).
- **In thẳng của chủ quán.** `POST /gift-card/in` vẫn phải owner + PIN. `ghiInThang` chỉ chạy khi có PIN.
- **Tiêm SQL.** Mọi câu đều tham số hoá. Các mảnh SQL ghép vào (`dat`, `KHONG_GIFT`, `TT`, `G.sqlTrangThai`) là hằng số. `ids` trong `choThe` lấy từ dữ liệu máy chủ.
- **XSS.** Client là React, phần diff không có `dangerouslySetInnerHTML`. Tờ gift ở `VeTrang` dùng `toGiftCard` sẵn có, chỉ với dữ liệu từ máy chủ (mã thẻ, `store_name` do quản trị đặt).

Điểm thuộc thiết kế, không phải lỗ hổng: nhân viên xin in được thẻ bất kỳ theo id, và tờ in ra ở máy in quầy. Mỗi lần in vẫn cần quản lý hoặc chủ quán duyệt, có mật khẩu hoặc PIN, và hộp duyệt hiện 4 số cuối mã, SĐT khách, lý do, người xin.

CHƯA KIỂM: không chạy thử, chỉ đọc code. Chưa đọc nội dung `toGiftCard` (`client/src/components/phieuGiftCard`, code có sẵn từ trước).
```
SOÁT BẢO MẬT: ĐẠT
## Trả lời chat (06.12.2026 16:10 — chat POS bàn 47)
- Câu hỏi vòng sửa 1 · 1: đã thêm `client/src/pages/TramIn/VeTrang.jsx` vào `## Phạm vi` (commit `PHIEU: VIEC-DUYET-1 — …`).
- Câu hỏi vòng sửa 1 · 2 (phiếu kho "Chỉ chủ quán" chặn cả tự duyệt lúc tạo): KHÔNG làm trong việc này — chat đang hỏi chủ quán bằng mẫu; nếu đồng ý sẽ là việc nhỏ riêng. Ghi Phát hiện.
- Câu hỏi vòng sửa 2 · 3: GIỮ "Cài đặt việc" là tab thứ ba trong mục Việc (đề xuất của máy). Chủ quán muốn đổi thì việc nhỏ sau.
→ `/lam-viec VIEC-DUYET-1 tiep`.

## Phiên làm tiếp 3 (06.12.2026) — bước 1 + cổng
- Đồng bộ: trước đó nhánh lệch hai phía (máy 6def997d · GitHub 5af811df, cùng cha c4d5a3aa); người gác chặn gộp → dừng, báo chủ quán. Chat đưa nhánh về
  c4d5a3aa, máy push 6def997d (fast-forward), chat thêm lại d7deed4c (PHIEU Phạm vi VeTrang.jsx) + 54c5ef4d (trả lời). Máy kéo `--ff-only` 6def997d..54c5ef4d.
- `git log --oneline -3`: 54c5ef4d VIEC-DUYET-1: chat ban 47 tra loi cau hoi vong sua 1-2 · d7deed4c PHIEU: VIEC-DUYET-1 — Pham vi them TramIn/VeTrang.jsx
  (chat ban 47, Q2 da cho) · 6def997d VIEC-DUYET-1: soát bảo mật — 0 lỗ hổng, ĐẠT.
- `node tu_chay/cong.js chay . 7756ea42^ HEAD viec/VIEC-DUYET-1` (HEAD 54c5ef4d, cây sạch, SAU khi kéo):
✓ CỔNG CHẠY ĐẠT

## Báo cáo (bước 10)
```
VIỆC:        VIEC-DUYET-1 — mục "Việc" + hộp Cần duyệt (in lại gift card duyệt từ xa qua trạm in, phiếu kho chờ duyệt), Cài đặt việc, sổ in, tóm tắt theo nhịp (đợt 1: A1–A5, A7, A8; A6 giao việc = đợt 2)
ĐÃ SỬA:      server/nang_cap/067_viec_duyet.js (bảng pos_yeu_cau + pos_viec_cai_dat, khoá một-yêu-cầu-chờ-mỗi-thẻ)
             server/viec/{tinh,duLieu,duong}.js — xin / duyệt (câu chốt có điều kiện + changes, không tự duyệt, PIN chủ quán / mật khẩu quản lý, quyền theo Cài đặt việc,
               hết hạn tại chỗ), từ chối, hộp, tóm tắt, sổ in, choThe; vòng sửa: khoá DANG_CHO_IN theo THẺ, dòng mới nhất quyết định, in thẳng bỏ lệnh chờ / lỗi,
               lệnh lỗi hiện tới khi thẻ hết in được
             server/utils/hangDoiIn.js — lệnh gift (lan_in chốt theo lệnh), ẩn khỏi danh sách / tóm tắt / in tay / in lại / quầy gửi in
             server/utils/giftCard.js, server/routes/gift-card.js (sổ in + yêu cầu kèm mỗi thẻ; Q6 in thẳng ghi sổ; cổng NANG_CAP_HONG), server/kho/{duLieu,duong}.js
               (phiếu chờ + Cài đặt việc), server/utils/amThanh.js + routes/am-thanh.js (3 việc tiếng), server/index.js, server/routes/backup.js
             client/src: pages/Viec/{index,HopDuyet,CaiDatViec}.jsx, components/{ViecNoi,HopXinIn,GiftCardKhach,DoiSoat,Layout}.jsx, pages/Kho/{index,XemPhieu}.jsx,
               pages/QuanLy/menu.js, pages/TramIn/VeTrang.jsx, utils/api.js, index.css, App.jsx; client/dist build lại (98200fcc)
BÀI THỬ:     cong_cu/thu_VIECDUYET1.js — gốc fa5e5356: 7 đạt · 45 hỏng (52 ca, mục sập vì chưa có bảng); mỗi vòng sửa: ca mới ĐỎ trên code vòng trước
             (vòng 1: 5 ✗ · vòng 2: 4 ✗ · vòng 4: 1 ✗ + 3 đột biến từng vế); HEAD: 81 đạt · 0 hỏng. 11 bài cũ đổi vì menu / Kho (đỏ trên gốc, xanh HEAD — bang_chung_do.txt).
             Đột biến dot_bien.py: đối chứng 81·0, 39/39 bị bắt. npm test --day-du: PASS 177 · FAIL 0 · CẢNH BÁO 1, dist KHỚP src. Cổng chạy: ✓ CỔNG CHẠY ĐẠT.
ĐÃ RÀ K4:    grep "pos_lenh_in" server/ → viec/duLieu.js, utils/hangDoiIn.js, donThu.js, backup.js, 059: mọi đường in lại / in tay / quầy gửi / danh sách / tóm tắt
             lọc gift (KHONG_GIFT); grep "ghiLanIn|themLenhGift" → 3 chỗ (gift-card.js in thẳng, duLieu duyet ×2) đều xử lý lệnh chờ; grep "layNangCapHong" →
             kho/duong, viec/duong (503), gift-card.js kemSoIn + ghiInThang (bỏ qua); conLenhCho / LENH_TT / lenhCua → 3 chỗ dùng, cùng một vị từ.
CHƯA KIỂM:   - giao diện thật: dải ViecNoi, tiếng (Web Audio trên điện thoại), nút Xin in / Duyệt, nút Duyệt + số phiếu ở Kho (bài chỉ dò mã nguồn),
               CaiDatViec "chỉ đổi âm thanh → không hỏi PIN" (không có bài thử), tờ gift in thật ở trạm (VeTrang chỉ dò chuỗi; tờ thử qua toGiftCard);
             - Turso: đua duyệt chỉ thử trên libsql file cục bộ; khi 067 hỏng (kemSoIn / ghiInThang bỏ qua) — không dựng được trong bài;
             - A6 giao việc (đợt 2), A10 thử tay hai máy (chủ quán);
             - Phát hiện còn mở (không sửa trong việc này): in thẳng đúng lúc lệnh dang_in, in thẳng khi còn yêu cầu chưa duyệt, trạm in mã thẻ đã nhập / huỷ
               sau duyệt, dải "n yêu cầu mới" mất khi tải lại trang, LIMIT 50 ở hộp, phiếu kho tự duyệt lúc tạo (chờ chủ quán xem ảnh).
GIT:         54c5ef4d VIEC-DUYET-1: chat ban 47 tra loi cau hoi vong sua 1-2
             d7deed4c PHIEU: VIEC-DUYET-1 — Pham vi them TramIn/VeTrang.jsx (chat ban 47, Q2 da cho)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học
```

### Nghiệm thu — đếm từng mục
- A1 menu "Việc" / "Việc & duyệt" / số vàng / link Kho cũ — thu_VIECDUYET1 mục [A1] (5 ca) + 11 bài cũ đổi.
- A2 hộp Cần duyệt (gift + phiếu kho, chờ bao lâu) — mục [A2] + A2 (soát 1) cho_phut.
- A3 xin / duyệt / lệnh trạm "IN LẠI · LẦN n" / hết hạn / khoá một lượt in / in thẳng — mục [A3], [A3·in], [A3·hạn] + ca soát 1–3.
- A4 quyền + Cài đặt việc + PIN / mật khẩu + nút Kho — mục [A4] + A4 (soát 2) Kho (dò mã nguồn).
- A5 sổ in (thẻ, kỳ, khách lẻ, không đụng ví) — mục [A5].
- A6 giao việc — CHƯA: chủ quán dời đợt 2 (Q7).
- A7 tóm tắt theo nhịp, im lặng ngoài giờ, tiếng theo loại — mục [A7] (phía máy: CHƯA KIỂM giao diện).
- A8 bảo mật (401, không lộ mã, khoá sai PIN / mật khẩu) — mục [A8] + soát bảo mật ĐẠT.
- A9 bài đỏ / xanh + đột biến + cổng — bang_chung_do.txt, 39/39, ✓ CỔNG CHẠY ĐẠT.
- A10 thử tay hai máy — CHƯA: việc của chủ quán (3 thao tác bên dưới).
Thử tay trên điện thoại (chủ quán): (1) máy nhân viên mở hồ sơ khách › gift card › "Xin in lại" chọn lý do; (2) máy quản lý thấy số vàng ở "Việc", vào
Cần duyệt › Duyệt, gõ mật khẩu; (3) trạm in ra tờ có dòng "IN LẠI · LẦN n" — và màn Trạm in KHÔNG hiện lệnh đó.

## Bài học
1. **KHOÁ** — câu UPDATE / chặn theo đối tượng (`loai` + `to_so` + `trang_thai IN (…)`): mỗi vế một đột biến kèm một ca có đối tượng KHÁC đang chờ (soát 3:
   3 đột biến SỐNG). Đã làm trong Phạm vi: VS-IN-THANG-CHI-CHO · VS-IN-THANG-MOI-THE · VS-IN-THANG-MOI-LOAI. Đề xuất chung (ngoài Phạm vi): cổng A18 đòi
   số đột biến của một câu chặn ≥ số vế điều kiện — chat xét.
2. **KHOÁ** — ca K5 "đường cũ vẫn chạy" phải dựng ĐÚNG lúc khoá mới đang bật (soát 2: ca in thẳng chạy sau `inXongHet` nên không thấy chặn oan). Đã làm:
   ca (soát 2) in thẳng lúc lệnh còn chờ. Đề xuất KHUON_LOI K5: "dọn trạng thái trước ca K5 = che lỗi".
3. **NGUYÊN TẮC (K4)** — thêm khoá theo ĐỐI TƯỢNG thì rà MỌI đường làm đối tượng đổi trạng thái (in thẳng có PIN) và cho màn dùng CÙNG vị từ với máy chủ.
   Đã gây: khoá DANG_CHO_IN chặn oan sau khi chủ quán in thẳng, trạm in thêm tờ mang mã. Đề xuất ghi vào KHUON_LOI K4 (ngoài Phạm vi).
4. **NGUYÊN TẮC (K4/K5)** — bỏ lọc theo ngày để lỗi "đứng tới khi xử lý" thì liệt kê mọi trạng thái đối tượng KHÔNG xử lý được nữa (thẻ huỷ / nhập / hết hạn),
   nếu không lời nhắc thành vĩnh viễn và chỉ người ta làm việc máy chủ sẽ chặn (soát 3 lỗi 1). Đề xuất ghi KHUON_LOI.
5. **NGUYÊN TẮC (K4)** — lọc một loại khỏi màn / thanh báo chung (lệnh gift khỏi Trạm in) thì phải có chỗ khác báo LỖI của loại đó (soát 1 lỗi 4). Gộp với 3 nếu
   KHUON_LOI sát trần.
6. **BỎ** — chú thích dời sang dòng khác để giữ số dòng bài cũ (soát 1 lỗi 2): một lần, đã sửa bài theo hành vi.
7. **BỎ** — nhánh lệch hai phía khi chat và máy cùng ghi `trang_thai.md` lúc máy chưa push: một lần; đã xử lý bằng chat đưa nhánh về + máy push fast-forward.
   (Nếu lặp lại: đề xuất chat chỉ ghi lên nhánh khi máy đã dừng và đã push.)
- Người gác chặn trong việc (nhật ký `.tu_chay_nhat_ky.jsonl`): B-PHANTICH 9 (heredoc python kèm lệnh khác / script không đứng một mình), B-CD-VITRI 6 (`cd`
  giữa lệnh), GIT-LENH 4 (reset / stash / worktree — gộp là việc chủ quán), B-CHUONGTRINH 3 (`until`, `for`), B-BIMAT-CHU 3, GIT-TUYCHON 1, GIT-CHECKOUT 1, CC-LA 1,
  B-TENCHU 1, B-MANOI 1, B-DICHCHU 1 — đều làm lại theo hướng dẫn, không lách.
- Ảnh demo cho chủ quán (chat bàn 47, 06.12): `anh_demo/<dt|mtb|mt>_<1–5>.png` (390×844 · 800×1280 · 1280×800) — 1 Cài đặt việc · 2 Cần duyệt (phiếu NV chờ) · 3 quản lý gửi phiếu phát sinh → "Đã duyệt" ngay (hôm nay) · 4 ĐỀ XUẤT, dữ liệu giả: phiếu của quản lý nằm chờ ở Cần duyệt · 5 dải "Cần duyệt" + số trên menu (số màu cam, không đỏ); máy chủ thật trên kho thử, code không đổi — `node viec/VIEC-DUYET-1/anh_demo/chup_demo.js`.

HEAD ĐÃ KIỂM: 54c5ef4d

## Phiên làm tiếp 4 (07.12.2026) — bước 1: đối chiếu bản chụp
- Nhánh `viec/VIEC-DUYET-1`; cây sạch. Máy mở từ bản chụp cũ (kho NÔNG): HEAD `7756ea4` · FETCH_HEAD `52a40c6` — lệch, `--is-shallow-repository` = true →
  `git fetch -q --unshallow origin viec/VIEC-DUYET-1` (chỉ tải lịch sử) → HEAD là tổ tiên của FETCH_HEAD → `git pull --no-rebase --ff-only` → HEAD = FETCH_HEAD = `52a40c6b`.
- `git log --oneline -3`:
  ```
  52a40c6b PHIEU: VIEC-DUYET-1 — them A-CQ: phieu kho cua quan ly cho chu quan duyet khi 'Chi chu quan' (chu quan duyet 07.12)
  82736d82 Ghep main 1bc8479d vao viec/VIEC-DUYET-1 — con xung dot, may go: client/src/App.jsx client/src/components/Layout.jsx client/src/index.css client/src/pages/Kho/index.jsx client/src/pages/QuanLy/menu.js cong_cu/thu_BH2.js cong_cu/thu_GIAODIEN1.js cong_cu/thu_GIAODIEN5.js  (+ client/dist: build lai)
  1bc8479d Merge pull request #175 from pos-tuquyduong/viec/QUYEN-RA-1
  ```
- Hook mở phiên báo "origin lệch" vì kho nông (chưa có lịch sử chung) — sau `--unshallow` thì là fast-forward, không merge / reset.

## (1) Gỡ xung đột ghép main 1bc8479d (07.12.2026, commit `77e93ed5`)
Đã gỡ 45 dấu `<<<<<<<` / `=======` / `>>>>>>>` ở 9 file, GIỮ CẢ HAI phía; `grep -E '^(<<<<<<< |=======$|>>>>>>> )'` toàn kho (trừ node_modules / .git) → 0.
| File | Cách gỡ |
|---|---|
| `client/src/App.jsx` | giữ route `viec` (mình) + `hom-nay` bọc `CanQuyen view_reports` (main QUYEN-RA-1) |
| `client/src/index.css` | cả hai khối CSS đều là phần THÊM (`.dai-viec…` của mình, `.dg-…` + `.dai-ban-khong-kiem` của main) → bỏ 3 dòng dấu |
| `client/src/pages/Kho/index.jsx` | chú thích `sua_mon_gia — QUYEN-RA-1` (main) + "mã lạ → Pha chế" (mình); giữ `xong={veViec}`; THÊM dòng `BanKhongKiemKho` của main (tab Cài đặt kho); bỏ dòng tab `viec` (đã dời sang mục Việc). `hasPermission` truyền cho DinhMuc + SanPham: giữ (không xung đột) |
| `client/src/pages/QuanLy/menu.js` | menu "Đơn" (DON-GOP-1) + "Việc" ngay sau; ngăn Thêm chỉ còn "Việc & duyệt" (Đơn App đã gộp); `SO_CUA = { '/orders': 'donApp', '/viec': 'viec' }` (số đỏ của Đơn + số vàng của Việc) + `duongKhoCu` |
| `client/src/components/Layout.jsx` | main bỏ `DaiDonApp` (TB-XEP-1: thẻ góc) → bỏ import + chỗ vẽ; giữ `khu-dai` + `NutChuong` của main; `DaiViec` đặt NGAY SAU `khu-dai` (không đổi `--cao-dai` của thẻ góc); import `useViec` + `shipBao` |
| `cong_cu/thu_BH2.js` (F1, F3) · `thu_GIAODIEN1.js` (B1, B4) · `thu_GIAODIEN5.js` (D1d, D4a, D4c) | danh sách menu = bản main (Đơn đã gộp) + "Việc" / "Việc & duyệt"; B4 thêm vế số vàng không lẫn số đỏ |
| `client/dist/**` | build lại (`cd client && npm run build`) — index-BP0Ndq3h.css + index-as2RzfCy.js |
- **Lỗi thật lộ ra khi ghép (không phải xung đột chữ):** mục "Việc & duyệt" nằm ở ngăn Thêm của điện thoại, nên luật DT-LUI-1 (bài `thu_DTLUI1.js` A1a/A1c) đòi màn Việc
  có nút ←. `Viec/index.jsx` thêm `<NutLui den="/" ten="màn trước" veTruoc chiDienThoai />` (cùng khuôn Kho). Bài cũ đổi theo: `thu_DTLUI1.js` (BANG_ROUTE + `viec: 'lui'`,
  A1c ngăn Thêm 4 mục, MAN_MOI thêm Việc & duyệt) và `thu_DONGOP1.js` (B1 7 mục, B2 ngăn Thêm 5 mục). Cả hai: đỏ trên cây main 1bc8479d, xanh sau vá — bài sửa thường (LUẬT §6.8), không vào `## Bài thử cũ sửa`.
- SỐ CA đổi: `thu_VIECDUYET1.js` 81 → 92 · `thu_DONGOP1.js` 80 · `thu_DTLUI1.js` 50 · `thu_BH2.js` 100 · `thu_GIAODIEN1.js` 68 · `thu_GIAODIEN5.js` 81 (số cũ giữ nguyên với ba bài đã giải xung đột; ghi cả vào `bang_chung_do.txt`).
