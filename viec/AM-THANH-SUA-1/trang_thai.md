# AM-THANH-SUA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/AM-THANH-SUA-1`. HEAD = FETCH_HEAD = `1e5a11a` (bằng nhau; kho nông `true`, không phải kéo).
```
1e5a11a PHIEU: AM-THANH-SUA-1 — tai tieng len: bao dung "tep nang qua" (KB + doi mp3/m4a), khong bao nham "dai qua" (Sonnet, viec thuong) — chu quan bao 02.12 14:59 — chat ban 44
9d63f72 Merge pull request #131 from pos-tuquyduong/viec/GIAO-DIEN-5
28b2214 GIAO-DIEN-5: chep lai SO CA thu_GIAODIEN2 (107 → 109) sau ghep main — cong chay PR #131 do A16, khong doi code — chat ban 44
```

## Nhật ký
- 02.12 — đọc phiếu, `AmThanh.jsx`, `routes/am-thanh.js`, `utils/amThanh.js`, `thu_AMTHANH1.js`; viết `ke_hoach.md`.
- Model phiên: `claude-sonnet-5-5`; không thấy thông báo đổi model giữa phiên.

## Câu hỏi
(chưa có)

## Phát hiện
- (1) Số giây trong câu dài-quá: phiếu A1 ghi "{giây} lấy từ THOI_LUONG_TOI_DA_MS", A3 ghi giữ "5 giây trong câu" mà `THOI_LUONG_TOI_DA_MS` = 6.000 ms. Máy chọn `THOI_LUONG_TOI_DA_MS/1000 − 1` = 5 (`server/utils/amThanh.js:16`, `AmThanh.jsx:13`) — khớp cả hai, chữ người dùng thấy không đổi. **Chat xác nhận** (nếu muốn câu nói đúng 6 giây thì đổi một dấu `- 1` ở hai chỗ + ca B1/B3/C4).
- (2) Neo đột biến cũ `viec/AM-THANH-1/dot_bien.py:115–118` (chuỗi `return LOI_DAI;` / `if (kichThuoc > gioiHan.byte) return LOI_DAI;`) đã hết khớp → 4 đột biến cũ (`VS-kiem-tep-byte-lech`, `BV-kiem-tep-bo-byte`, `VS-kiem-tep-thoi-luong-lech`, `BV-kiem-tep-bo-thoi-luong`) chạy ra HỎNG. Ngoài Phạm vi (Cấm của phiếu). Việc đó đã được bù: `viec/AM-THANH-SUA-1/dot_bien.py` có `VS-biet-byte-lech-ge`, `BV-bo-kiem-byte`, `VS-dai-qua-bien-thoi-luong-ge`, `BV-bo-kiem-thoi-luong`. Chat nên sửa / xoá 4 dòng cũ.
- (3) Dòng hướng dẫn `AmThanh.jsx` (`tối đa {thoi_luong_ms/1000} giây`) vẫn nói 6 giây còn câu lỗi nói "dưới 5 giây" — có từ trước, cố ý (G28 của `thu_AMTHANH1.js`).
- (4) `baoLoi(nang)` nhét cả câu dài (~120 ký tự) vào tiêu đề thông báo; `thongBaoKho.js` quy ước tiêu đề + lý do. Gọn hơn: `baoLoi('Chưa tải tiếng lên được', nang)`. Ngoài ý phiếu — chủ quán thử tay rồi quyết.
- (5) Câu nặng-quá nói ".wav thường nặng" cũng hiện cho tệp .mp3 quá 100 KB — đúng nguyên văn phiếu A1.
- (6) Kho nông làm 3 phép của `npm test` đỏ oan ("bad revision cbbb809..HEAD" ở thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1) — `git fetch --unshallow` xong thì xanh 153/0. Máy mây mở từ bản chụp nông nên hay gặp.

## Bảng chỗ vá → đột biến (viec/AM-THANH-SUA-1/dot_bien.py — 27 đột biến, BẮT 27 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng cả hai bài XANH)
- `server/utils/amThanh.js` `loiQuaLon` / `loiQuaDai` / `GIAY_DE_CAT`: `VS-may-chu-413-mat-cach-sua-mp3`, `VS-may-chu-413-bo-so-KB`, `VS-may-chu-413-noi-ve-giay`, `VS-may-chu-dai-qua-so-giay-lech`
- `server/routes/am-thanh.js` (413 / 400 dùng hàm chung): `VS-may-chu-413-dung-cau-dai`, `VS-may-chu-400-dung-cau-nang`, `VS-may-chu-route-chep-cau-rieng`
- `client/src/pages/CaiDat/AmThanh.jsx` `loiQuaLon` / `kiemByte` / `kiemTepTruocKhiGui` / `chonTep`: `VS-nang-qua-dung-cau-dai`, `VS-lam-tron-xuong`, `VS-lam-tron-gan-nhat`, `BV-bo-so-KB-cua-tep`, `VS-bo-so-KB-gioi-han-cung-100`, `BV-bo-cach-sua-mp3`, `VS-nang-qua-noi-ve-giay`, `VS-biet-byte-lech-ge`, `BV-bo-kiem-byte`, `VS-byte-sau-thoi-luong`, `VS-dai-qua-bien-thoi-luong-ge`, `BV-bo-kiem-thoi-luong`, `VS-dai-qua-so-giay-cung-5`, `VS-dai-qua-nhac-KB`, `VS-dai-qua-lech-may-chu`, `BV-bo-kiem-NaN`, `VS-chonTep-bo-kiemByte-dung-cau-rieng`, `VS-chonTep-bo-kiemByte-ca-hai`, `VS-chonTep-doc-tep-truoc-kiem-byte`, `VS-kiemTep-viet-lai-vi-tu-byte`

## Soát độc lập (/ra-soat, vòng 1) — nguyên văn kết luận
ĐẠT (phần mã) — hai thiếu sót NHẸ: (1) mục Phát hiện / kết quả cổng chưa ghi sổ → đã ghi ở đây; (2) ca D5 không khoá thứ tự byte-trước-`arrayBuffer` → thêm ca D5b + đột biến `VS-chonTep-doc-tep-truoc-kiem-byte` (BẮT) ở commit `7b4243b`; (3) `ke_hoach.md` ghi "6 chỗ" thay vì 7 → đã sửa. NGHIỆM THU 4/5 có bằng chứng, A5 còn thiếu lúc đó: `cong.js chay` + thử tay (nay đã chạy; thử tay xem CHƯA KIỂM). Không lỗi đường tiền, không chặn nhầm luồng nào, không đổi giới hạn.

## Cổng
`npm test` (kho đã `--unshallow`): PASS 153 · FAIL 0. `--day-du`: PASS 157 · FAIL 0 · CẢNH BÁO 1 (có từ trước). `node tu_chay/cong.js chay . 1e5a11a7^ HEAD viec/AM-THANH-SUA-1` (HEAD `e1b115c`):
· CẢNH BÁO A16: `cong_cu/thu_AMTHANHSUA1.js` chạy trên gốc in 25 ca ≠ 29 ca ở head — bài dừng sớm trên gốc ở C1 (chưa có `loiQuaLon`), bỏ qua theo luật
✓ CỔNG CHẠY ĐẠT

## Nghiệm thu — mỗi mục một dòng
- A1 hai lỗi hai câu, mỗi câu một chỗ: `server/utils/amThanh.js:16-20`, `AmThanh.jsx:13-14`; ca A2–A5, B1, C2, C4, C5, D1–D4 (`thu_AMTHANHSUA1.js`) + A7 / A17 (`thu_AMTHANH1.js`, đường HTTP thật).
- A2 `kiemTepTruocKhiGui` trả đúng hai câu; `chonTep` dùng chung `kiemByte`: ca D5, D5b, D6 + đột biến `VS-chonTep-*`, `VS-kiemTep-viet-lai-vi-tu-byte`.
- A3 không đổi giới hạn / bảng / đường: diff `server/` chỉ thêm hàm + export; ca cũ A3 / A16 / G2 của `thu_AMTHANH1.js` xanh (152/152).
- A4 bài thử: A7 đổi (đỏ trên gốc, `bang_chung_do.txt`), ca 172 KB (A2), 100 KB+1 (A5), đúng 100 KB (B5), 6.001 ms không "KB" (B1/B2), 24.809 B + 1.990 ms (B4); đột biến "dùng lại câu dài-quá" `VS-nang-qua-dung-cau-dai`, "làm tròn xuống" `VS-lam-tron-xuong`, "bỏ số KB" `BV-bo-so-KB-cua-tep`, "413 dùng câu dài-quá" `VS-may-chu-413-dung-cau-dai` — cả bốn BẮT.
- A5 `npm test` xanh · build `client/dist` (`index-CX8gBltH.js`) · `--day-du` xanh · `cong.js chay` ĐẠT · `/ra-soat` ĐẠT; thử tay: chưa làm được ở máy mây (xem CHƯA KIỂM).

## Báo cáo 7 mục
```
VIỆC:        AM-THANH-SUA-1 — Tải tiếng lên: báo đúng lỗi "tệp nặng quá", không báo nhầm "dài quá"
ĐÃ SỬA:      server/utils/amThanh.js:16-20 — thêm GIAY_DE_CAT, loiQuaLon(), loiQuaDai() (mỗi câu một chỗ)
             server/routes/am-thanh.js:18,31,77 — bỏ LOI_QUA_DAI; 413 dùng loiQuaLon(), 400 dùng loiQuaDai()
             client/src/pages/CaiDat/AmThanh.jsx:12-26,93-94 — loiQuaDai/loiQuaLon (KB làm tròn LÊN + cách sửa .mp3/.m4a)/kiemByte; chonTep dùng chung kiemByte, vẫn kiểm byte trước khi đọc tệp
             client/dist/ — build lại · cong_cu/thu_AMTHANH1.js A7, G3 sửa · cong_cu/thu_AMTHANHSUA1.js mới (29 ca) nối vào kiem_tra_truoc_khi_giao.js
BÀI THỬ:     chạy trên bản chưa vá (1e5a11a) → thu_AMTHANHSUA1 ĐỎ 18 ca (A2–A10, B3, C1, D1–D6, D5b) · thu_AMTHANH1 ĐỎ A7, G3; sau khi vá → XANH 29/29 và 152/152; đột biến 27/27 BẮT
ĐÃ RÀ K4:    grep "LOI_DAI|LOI_QUA_DAI|dài quá|nặng quá" trong server/ client/src/ cong_cu/ viec/ → 7 chỗ dựng câu ban đầu (quầy 4 + máy chủ 3), nay còn đúng 1 chỗ mỗi câu mỗi bên; chỗ còn lại ở viec/AM-THANH-1/dot_bien.py (neo chết, ghi Phát hiện 2)
CHƯA KIỂM:   thử tay trên điện thoại (tải .wav ~170 KB → thấy "Tệp nặng 1xx KB, tối đa 100 KB…"; tải .mp3 2 giây → tải được) — máy mây không có trình duyệt thật đăng nhập quầy; câu 413 qua Render/Cloudflare thật; giá trị 5 giây (Phát hiện 1) chờ chat xác nhận
GIT:         git log --oneline -2 → xem cuối file
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ## Bài học
```

## Bài học
- KHOÁ (làm luôn): ca D5b + `VS-chonTep-doc-tep-truoc-kiem-byte` — bài cấu trúc kiểu "X có mặt trong thân Y" không khoá THỨ TỰ; luật "A trước B" phải so `indexOf(A) < indexOf(B)` kèm đột biến đổi chỗ (agent soát bắt, ca đỏ trước khi vá).
- NGUYÊN TẮC (đề xuất, `KHUON_LOI.md` ngoài Phạm vi): K4 — "một câu báo cho hai nguyên nhân" (phiếu AM-THANH-1 A3 ghi một câu cho cả lỗi dung lượng lẫn thời lượng, máy làm đúng phiếu, chủ quán gặp lỗi thật): khi phiếu liệt kê nhiều điều kiện chặn thì mỗi điều kiện một câu, có ca đỏ cho từng cặp (điều kiện → câu). Ví dụ thật: tệp WAV 175.632 B 1,99 giây bị báo "dài quá".
- NGUYÊN TẮC (đề xuất): K1 — khi hai câu phiếu mâu thuẫn bề ngoài ("lấy từ hằng số" vs "giữ 5 giây" với hằng số 6 giây), chọn cách khớp cả hai, ghi Phát hiện để chat xác nhận, không dừng hỏi (không đụng tiền).
- BỎ: số "6 chỗ" đếm tay trong `ke_hoach.md` (lẽ ra 7) — chỉ một lần, đã sửa; kho nông làm `npm test` đỏ oan — đã ghi Phát hiện 6.

HEAD ĐÃ KIỂM: e1b115c

## Chat bàn 45 soát lần cuối (02.12.2026 17:45)
- Nhánh đứng trên main 9d63f722 — không cần ghép. Đọc diff: `server/utils/amThanh.js` (loiQuaLon / loiQuaDai, một chỗ), `server/routes/am-thanh.js` (413 → loiQuaLon,
  400 → loiQuaDai), `client/src/pages/CaiDat/AmThanh.jsx` (kiemByte trước arrayBuffer). GIOI_HAN_AM_THANH = 100 * 1024 → câu ra số chẵn "100 KB".
  grep "dài quá|5 giây" client/src + server: không còn câu cũ nào ngoài hai hàm mới.
- Trên head: thu_AMTHANHSUA1 29/0 · thu_AMTHANH1 152/0 (= SỐ CA) · build dist khớp bản commit · `--day-du` PASS 156 · FAIL 1 (thu_NDAPI1 — môi trường máy cát,
  y hệt main, xem viec/BAO-MAT-POS-1/trang_thai.md "Chat bàn 45").
- Câu hỏi của máy (5 hay 6 giây): chat đề xuất GIỮ "dưới 5 giây" (máy nhận tới 6 giây, câu chừa 1 giây biên) — chữ chủ quán đang thấy không đổi.
HEAD ĐÃ KIỂM: 0bab64a3
