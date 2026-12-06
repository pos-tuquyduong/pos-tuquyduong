# TB-XEP-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/TB-XEP-1` · HEAD = FETCH_HEAD = `bb4e408` (bằng nhau, không kéo gì).
- `git log --oneline -3`:
  - `bb4e408 PHIEU: TB-XEP-1 — chat ban 47 (chu quan duyet mau tab 7 luc 06.12 11:27)`
  - `03362bc Merge pull request #157 from pos-tuquyduong/viec/PHA-CHE-GON-1`
  - `4814f7f PHA-CHE-GON-1: chat ban 46 soat lan cuoi, HEAD DA KIEM fcabcf6c`
- Có commit `PHIEU: TB-XEP-1` (đứng đầu). Cây sạch.

### Lượt `tiep` (06.12.2026) — đối chiếu lại (bước 1.4)
- Nhánh `viec/TB-XEP-1` · HEAD = FETCH_HEAD = `81756151` (cây sạch lúc mở; chủ quán trả lời Q1/Q2 ở commit này; trước đó `bb4e408`). Kho từng là bản nông → `git fetch --unshallow` một lần (không đổi file).
- `git log --oneline -3` lúc mở lượt này:
  - `81756151 TB-XEP-1: chat ban 47 tra loi Q1 (chuong o thanh trai / nut noi dien thoai), Q2 dong y, bo yeu cau Hoan tac`
  - `b97792a7 TB-XEP-1: ke hoach + cau hoi Q1 (cho dat 🔔) — dung cho chu quan tra loi`
  - `bb4e4081 PHIEU: TB-XEP-1 — chat ban 47 (chu quan duyet mau tab 7 luc 06.12 11:27)`
- Stop hook của môi trường lúc đầu báo "bộ kiểm đỏ" (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1): nguyên nhân là kho nông thiếu commit `cbbb809`; sau unshallow bộ kiểm xanh, không sửa bộ kiểm nào (K8).

## Tiến độ
- [x] Bước 1 đối chiếu · [x] Bước 2 đọc code · [x] Bước 3 `ke_hoach.md` · [x] Q1/Q2 chủ quán đã trả lời (xem "Trả lời chat")
- [x] Bước 4 bài thử `cong_cu/thu_TBXEP1.js` (73 ca) đỏ trên gốc 6 đạt · 67 hỏng → `bang_chung_do.txt` · `dot_bien.py` 45 đột biến
- [x] Bước 5–6 code + `npm test` (PASS 174 · FAIL 0) + build + `--day-du` (PASS 178 · FAIL 0)
- [ ] Bước 7 commit từng file (xong 5 commit code/test) · [ ] Bước 8 `/ra-soat` · [ ] Bước 9 push · [ ] Bước 10–11 báo cáo + `cong.js chay`
- Agent phụ soát kế hoạch (bước 3): bỏ qua — việc thường, kế hoạch đã chốt theo trả lời chủ quán; việc soát độc lập làm ở bước 8 trên CODE thật.

## Câu hỏi

**Q1 (chặn việc) — 🔔 đặt ở đâu? Phiếu A1.4 ghi "🔔 trên thanh đầu (mọi màn, mọi cỡ)", nhưng quầy KHÔNG CÓ "thanh đầu" chung.**

Mình đọc code lượt này: `Layout.jsx:166-244` chỉ có thanh bên trái (máy tính) + thanh dưới (điện thoại) + `<main>` (dải đơn App, thanh trạm in, thanh Ahamove rồi tới nội dung màn). Mỗi màn tự có đầu trang riêng: `.page-header` (`index.css:166`) ở các màn thường, còn Bán hàng có hàng "tên quán + 3 nút biểu tượng" riêng (`banHang.css`, lớp `.bh-hang-quan` / `.bh-nut-bd`, nằm ngoài Phạm vi). Mình không mở được bản mẫu tab ⑦ (công cụ đọc artifact bị người gác chặn) nên không thấy "thanh đầu" trong mẫu là gì.

Đặt sai thì chuông đè lên nút "Lưu" / nút biểu tượng của Bán hàng ở góc phải trên — quầy đang chạy thật nên mình không đoán. Ba cách, mình **đề xuất cách 1**:

1. **Nút 🔔 tròn nhỏ (40 px) nổi cố định ở góc phải trên, thẻ thông báo xếp ngay dưới nó** — nằm trọn trong Phạm vi phiếu (`Layout.jsx` + `index.css`), làm được ngay. Nhược: ở vài màn nó nằm lên vùng nút phải của đầu trang. Mình sẽ đo màn thật ở 3 cỡ và né bằng cách chừa chỗ bên phải `.page-header` (CSS trong `index.css`), nhưng riêng hàng nút biểu tượng của Bán hàng thì cần chủ quán xem tay.
2. **Thêm một thanh đầu mỏng (~32 px) trong luồng trang**, chứa chuông + nơi đứng của dải trên cùng. Không đè gì, nhưng mất 32 px chiều cao ở MỌI màn, và Bán hàng tính chiều cao cứng `calc(100vh - 90px)` (`banHang.css:4`, ngoài Phạm vi) nên phải sửa thêm file đó → cần chủ quán cho thêm `client/src/pages/BanHang/banHang.css` vào Phạm vi.
3. **Chuông trong thanh bên (máy tính) + trong ngăn "Thêm" (điện thoại)** — không đè gì, nhưng điện thoại phải mở menu mới thấy số → trái ý "mọi màn, mọi cỡ".

Bạn chốt giúp: cách 1, 2 hay 3 (hoặc chỉ cho mình chỗ trong bản mẫu tab ⑦).

**Q2 (không chặn — mình tự chọn, báo để bạn biết) — 🔔 đếm những gì?** Mình đề xuất danh sách 🔔 gồm: mọi THẺ góc phải + mọi LỖI ĐỎ giữa dưới (`baoLoi`, vì cái mới thay cái cũ nên lỗi cũ có thể mất). KHÔNG đưa "Đã lưu…/Đã thu…" (`baoXong`) vào — mỗi lần lưu cộng 1 số thì chuông vô nghĩa. Không đúng ý thì nói, đổi một dòng.

## Phát hiện (không sửa)
- **Phiếu nói các thanh "Hoàn tác 5 giây" HIỆN CÓ ở `Orders.jsx`, `Settings.jsx`, `HopHuyDon.jsx` — code thật không có.** `grep -in "hoàn tác"` ở 3 file chỉ ra: `Orders.jsx:244` (chữ trong hộp xác nhận xoá), `Settings.jsx:284-292, 1417, 1446` (nút "Hoàn tác claim ưu đãi" — không phải thanh 5 giây), `HopHuyDon.jsx:4` (dòng ghi "Không hoàn tác 5 giây"). Luật 2 của bản mẫu (CLAUDE.md §9) mới là thiết kế, chưa dựng. Hệ quả cho việc này: "không đè lên thanh Hoàn tác" chưa đo được trên màn thật; mình sẽ chừa sẵn một biến CSS chiều cao cho thanh dưới để việc dựng Hoàn tác sau này đứng cùng chỗ, và ghi rõ ở CHƯA KIỂM.
- **(lượt tiep) Phiếu A1.1 nhắc nút "Đã xem" của dải trên cùng — code thật KHÔNG có nút đó** (`grep "Đã xem"` ở ThanhTramIn / ThanhLoiAhamove / ThongBao: 0 chỗ). Phiếu cũng ghi "nội dung + nút của thanh GIỮ NGUYÊN", nên mình giữ đúng hai nút hiện có (Trạm in → /tram-in; thanh Ahamove) và KHÔNG thêm nút mới. Dải đứng tới khi hết lỗi; dải mất mạng không tắt tay được. Chủ quán muốn nút "Đã xem" thì là việc riêng (cần quyết: bấm rồi lỗi còn thì có hiện lại không?).
- **(lượt tiep) Vượt ngân sách:** code ~600 dòng thêm (kho thông báo +~150, ThongBao.jsx +~110, Layout +~50, shipBao 37, CSS ~35, còn lại nhỏ) so với ~250 trong phiếu; bài thử mới ~370 dòng so với ~200. Lý do: phiếu gom 4 chỗ + sổ 🔔 + ship + đơn App + 2 cỡ màn; mỗi phần có bài thử chạy thật (77 ca, nhóm A–G) và đột biến (55). Không có phần thừa đã biết (soát độc lập chỉ chỉ ra `soViVe`/`somNhatPhut`).
- **(lượt tiep) Việc nhỏ để dành, ngoài Nghiệm thu:** (a) `donAppDai.js` `soViVe`/`somNhatPhut` + `tomDonApp(ds, Date.now())` ở `DonAppNoi.jsx` chỉ còn `soMoi` được dùng ở `Layout.jsx:75` — rút gọn thì phải sửa thu_GIAODIEN1 A2/A3/A6/A7; (b) `layLichSu` không `phat()` lúc 00:00 (số trên 🔔 chỉ cập nhật ở lần vẽ lại kế); (c) 🔔: thông báo đến khi đang mở bị đánh dấu "đã xem" lúc đóng, chưa có Esc đóng; (d) ship: trạng thái `huy` báo thẻ cả khi chính nhân viên vừa huỷ đơn; localStorage bị chặn → không có thẻ ship; (e) thẻ đơn App chỉ báo lúc đơn đến (tải lại là mất; số đỏ ở menu còn); (f) chuông nổi điện thoại mới đo 3 màn (Bán hàng · Đơn hàng · Cài đặt hoá đơn), `.thong-bao-giua` máy tính mới đo 1280 / 800 px (900–1100 px chưa đo).
- `thu_GIAODIEN1.js` A13, `thu_GIAOMATAI1.js` W9, `thu_BAO1a.js` A1–A13 ghim cứng chuỗi trong `Layout.jsx` / số "tối đa 3" của hộp giữa dưới → các bài này PHẢI sửa theo hành vi chủ quán đã duyệt (luật xây app §6.8: bài sửa thường — đỏ trên gốc, xanh trên code mới, có dòng `SỐ CA`; không ghi vào "Bài thử cũ sửa"). Đã kê trong `ke_hoach.md`.

## Trả lời chat (chat POS bàn 47 · 06.12.2026 12:35 — chat đọc mẫu tab ⑦ thay máy)
- **Q1 = cách 1, chia theo cỡ màn (một thành phần `NutChuong`, hai chỗ gắn trong `Layout.jsx`):**
  - **Máy tính / máy tính bảng (có thanh trái):** 🔔 nằm ở ĐẦU thanh trái, ngang tên quán / logo (trong mẫu tab ⑦ chuông nằm trên thanh màu đỏ của màn —
    ở POS thật thanh trái đỏ là chỗ tương đương). Không nổi đè vùng nội dung → không đụng nút "Lưu cài đặt" (góc phải trên Cài đặt hoá đơn) hay hàng biểu tượng Bán hàng.
    Danh sách 🔔 mở thành khung thả cạnh chuông (rộng ≤ 300 px), nằm trên nội dung, bấm ra ngoài là đóng.
  - **Điện thoại (thanh dưới, không thanh trái):** nút tròn nhỏ nổi góc phải trên (44 px, cách mép 8 px). Đo thật ở 3 màn Bán hàng · Đơn hàng · Cài đặt hoá đơn,
    cỡ 360 / 390 px: đè nút nào thì dời nút chuông xuống ngay dưới hàng nút đầu màn (một biến CSS), ghi số đo vào trang_thai. KHÔNG thêm thanh đầu, KHÔNG sửa banHang.css.
  - Thẻ góc phải: máy tính xếp dưới góc phải trên vùng nội dung như phiếu A1.2; điện thoại ngay dưới nút chuông.
- **Q2 = đồng ý** đề xuất của máy (🔔 = thẻ góc + lỗi đỏ; không đếm "Đã lưu/Đã thu").
- **Phát hiện Hoàn tác 5 giây:** máy ĐÚNG — phiếu sai (chat bàn 47 đọc nhầm chữ "Hoàn tác" ở 3 file). Bỏ yêu cầu "không đè thanh Hoàn tác" khỏi Nghiệm thu A1.3;
  chừa biến CSS như máy đề xuất là đủ; ghi CHƯA KIỂM như máy nói. Không mở việc dựng thanh Hoàn tác trong phiếu này.
- Máy đọc được mẫu: dùng mô tả trong `phieu.md` + đoạn này; không cần mở artifact.
→ Chạy tiếp: `/lam-viec TB-XEP-1 tiep` (Sonnet).

## Câu hỏi mới (Q3 — KHÔNG chặn; máy đã làm theo mặc định bên dưới, chủ quán xem tay rồi nói nếu muốn đổi)
**Q3 — Thẻ góc phải trên ở màn Bán hàng máy tính đè hàng 3 nút biểu tượng "Giao / Màn khách / Kiểu màn" (y 0–46 px) trong lúc thẻ còn hiện.**
Số đo thật (dist đã build, API giả, 1280×800 và 800×1024): thẻ đầu tiên nằm ở y 12–58 px, x 968–1268 (1280) / 488–788 (800), đúng chỗ ba nút ở x 1094–1280 (1280) / 614–800 (800). Thẻ thứ 2–3 (y ≥ 66) đè đầu khung giỏ ("Xoá hết", ô khách). Thẻ ship / việc tự ẩn sau 8 giây; thẻ đơn App đứng tới khi bấm hoặc ×. Phiếu cấm "che giỏ / nút In" — nút In và thân giỏ KHÔNG bị đè (thẻ chỉ ≤ 3 cái, ≤ 300 px), nhưng đầu giỏ thì có khi có ≥ 2 thẻ.
Mặc định máy chọn: giữ góc phải trên đúng như phiếu A1.2 (không dời thẻ xuống dưới đầu giỏ vì sẽ đè dòng món đang bán). Phương án khác nếu bạn thấy vướng: (a) dời cụm thẻ sang TRÁI hàng ba nút (cột `right: 200px` ở máy tính) hoặc (b) chỉ cho tối đa 1 thẻ ở Bán hàng. Nói máy chọn (a)/(b) là làm — một dòng CSS.

## Soát độc lập (`/ra-soat`) — vòng 1 (báo cáo của agent soát, chép gọn, giữ nguyên kết luận)
**KHÔNG ĐẠT.** Lỗi thật: (1) `thongBaoKho.js` id dòng sổ 🔔 lấy từ `++dem`, `dem` về 0 mỗi lần tải lại mà sổ nạp lại mang id cũ → id trùng (đã chạy thật: [6,4,2] → [4,2,6,4,2]) → `key` React trùng ở `NutChuong` — K3 + K4.
Hổng bài thử: (2) hiệu ứng đăng ký/gỡ dải của `DaiTren` không bài nào chạy (react-dom/server không chạy effect): hai đột biến bỏ `datDai` / bỏ cleanup `goDai` vẫn 73/73 — K3; (3) "bấm thẻ = bỏ thẻ + mở đúng chỗ" và "bấm dòng 🔔" không có ca hành vi (đột biến `mo = () => {}` vẫn xanh) — K3.
Lệch phiếu cần nói thẳng: (4) thẻ góc đè ba nút đầu màn Bán hàng máy tính (đã ghi Q3); (5) phiếu A1.1 nhắc nút "Đã xem" của dải — code không có (K1).
Nghi ngờ nhẹ: mã chết `soViVe`/`somNhatPhut` ở `donAppDai.js`; baoLoi→baoXong liền nhau làm lỗi mất khỏi giữa dưới (còn ở 🔔); `layLichSu` không `phat()` lúc 00:00; `danhDauDaXem` đánh dấu cả thông báo đến khi đang mở; 'huy' sinh thẻ cả khi chính nhân viên huỷ; localStorage bị chặn thì không bao giờ có thẻ ship; thẻ đơn App chỉ báo một lần lúc đến; ngân sách code ~600 dòng vs 250 (phiếu), bài thử 354 vs 200.
Nghiệm thu: 7/12 mục đủ bằng chứng lúc đó (A1.1, A1.2, A1.4 yếu vì (2)(3)(1)); A7 chủ quán thử tay.
**Xử lý (vòng sửa 1, commit 525e87ee · 61e40542 · 15650e28):** (1) `napLichSu` đặt `dem` ≥ id lớn nhất đã nạp — ca D10 (sổ mang đúng id bộ đếm sẽ cấp lại; đỏ trên bản chưa sửa, xanh sau); (2) tách `dangKyDai` (DaiTren dùng `useEffect(() => dangKyDai(id, nang))`) — ca C10 + 3 đột biến; (3) tách `moThe`/`moToi` (thẻ + dòng 🔔 dùng chung) — ca B12 + 5 đột biến, ca G12b khoá dây nối; (4) giữ Q3 cho chủ quán (xem trên); (5) ghi ở Phát hiện + CHƯA KIỂM dưới đây. Các nghi ngờ nhẹ: ghi Phát hiện, không sửa (ngoài Nghiệm thu, sửa thêm làm vượt phạm vi/ngân sách).
BÀI HỌC của người soát (đầu vào bước 11): K3 — bài dựng bằng react-dom/server không chạy `useEffect`/onClick nên mọi hành vi trong đó chỉ được "phủ" bằng grep chữ; tách phần việc thành hàm thuần + ca chạy thật. K4 — id từ bộ đếm trong bộ nhớ rồi nạp lại từ localStorage: đặt lại bộ đếm = max(id đã nạp). K1/K5 — lệch phiếu (nút "Đã xem", thẻ đè nút Bán hàng) phải ghi/hỏi ngay, không để người soát tự lần ra.

## Số đo giao diện thật (Playwright + dist đã build, API giả — chỉ đo, không bấm gì; script ở thư mục nháp, không nằm trong kho)
| Cỡ | 🔔 | Thẻ góc (đầu) | Giữa dưới | Đè nút nào (Bán hàng) |
|---|---|---|---|---|
| 1280×800 | đầu thanh trái, x192 y8 (40×40) | x968 y12 300×46 | y680 48 cao | thẻ đè ba nút biểu tượng y0–46 (Q3); không đè giỏ / In |
| 800×1024 | đầu thanh trái, x192 y8 | x488 y12 | y904 | như trên (x614–800) |
| 390×844 | nút nổi x338 **y176** 44×44 (hạ bằng `.o-ban-hang`, `--chuong-top: 176px + --cao-dai`); ở Đơn hàng / Cài đặt hoá đơn y8 | x82 y228 (ngay dưới chuông) | y698 (đã +64 px để nằm TRÊN thanh "Xem giỏ" y706–754) | thẻ đè 1 thẻ món ở lưới (tạm thời / bấm × hoặc bấm thẻ); chuông không đè nút nào |
| 360×740 | x308 y176 | x52 y228 | y594 | như 390 |
Chuông ở y8 ĐÈ nút "Kiểu màn" (x322–380 y0–46) ở Bán hàng điện thoại → đã hạ xuống y176 (dưới hàng nút đầu, hàng ô tìm khách + "Quét thẻ" y54–118, hàng chip nhóm y124–170) chỉ ở Bán hàng; không sửa banHang.css, không thêm thanh đầu (đúng trả lời Q1).
Dải trên cùng (Trạm in, Ahamove, mất mạng): `.khu-dai` đo chiều cao vào `--cao-dai` để thẻ góc nằm DƯỚI dải; điện thoại chừa `padding-right: 56px` cho dải để chuông nổi không đè nút "Trạm in".

## Đột biến — bảng "chỗ vá → đột biến" (`python3 viec/TB-XEP-1/dot_bien.py`: đối chứng XANH · 55 đột biến · BẮT 55 · SỐNG 0 · LẠC 0 · HỎNG 0 — chạy sau vòng sửa 1)
Thêm sau soát vòng 1 (10 đột biến): id sổ sau tải lại → BV-so-id-trung-sau-tai-lai · VS-so-id-dat-bang-so-dong; bấm thẻ / dòng 🔔 → BV-the-bam-khong-lam-gi · VS-the-bam-khong-bo-the · VS-the-bam-khong-mo-dung-cho · VS-the-bam-khong-toi-van-mo · BV-chuong-bam-dong-khong-mo; đăng ký dải trong effect → BV-dai-khong-dang-ky-vao-kho · BV-dai-khong-go-khi-het · BV-dai-useeffect-bo-dang-ky.
| Chỗ vá | VS- (vá sai) | BV- (bỏ vá) |
|---|---|---|
| giữa dưới chỉ MỘT (`thongBaoKho.js` them) | VS-giua-tro-lai-3-cai · VS-giua-xanh-khong-tu-an | BV-giua-khong-thay-cai-cu |
| thẻ góc (baoGoc) | VS-the-toi-da-5 · VS-the-tu-an-80-giay · VS-the-chi-giu-app · VS-the-moi-xuong-duoi · VS-the-khong-nhan-loai-ship | BV-the-don-app-tu-an · BV-the-chat-them-khi-trung |
| sổ 🔔 | VS-so-theo-ngay-utc · VS-so-ghi-ca-xanh · VS-so-khong-gioi-han · VS-so-da-xem-khong-giu | BV-so-khong-ghi-the-goc · BV-so-khong-ghi-loi-do · BV-so-khong-luu-vao-may |
| dải trên cùng + mất mạng | VS-dai-hien-het · VS-dai-hoa-thang-sau · VS-dai-khong-mo-het-duoc · VS-dai-khong-tu-thu-gon · VS-dai-mat-mang-cua-mot-nguon | BV-dai-tram-in-het-bao-nang · BV-dai-ahamove-het-bao-nang · BV-dai-mat-mang-khong-dang-ky · BV-layout-bo-dai-mat-mang |
| đơn App → thẻ (`DonAppNoi` + `donAppDai`) | VS-don-app-the-ca-don-da-xong · VS-don-app-bao-dom-lan-dau · VS-don-app-bao-lai-don-da-thay | BV-don-app-khong-bao-the |
| ship → thẻ (`shipBao` + Layout + route) | VS-ship-bao-dom-lan-dau · VS-ship-chuyen-moi-bi-sot · VS-ship-khong-bao-giao-loi · VS-ship-tap-da-bao-phinh-mai · VS-ship-route-ghi-vao-kho · VS-ship-route-goi-ahamove | BV-ship-quen-ghi-da-bao · BV-ship-route-bo-xac-thuc |
| chỗ đứng (CSS + Layout) | VS-css-the-rong-420 · VS-css-giua-de-thanh-gio | BV-css-chuong-khong-ha-xuong · BV-layout-khong-gan-lop-ban-hang · BV-layout-bo-chuong-trai · BV-layout-bo-chuong-noi · BV-layout-bo-thong-bao |
Lần chạy đầu 43/45: SỐNG BV-the-chat-them-khi-trung (B10) và BV-dai-mat-mang-khong-dang-ky (G6) → đã siết hai ca, chạy lại bắt cả hai (K3: ca tưởng phủ mà đột biến gỡ vế ra không đỏ).

