# TRAM-KHOA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/TRAM-KHOA-1`; cây sạch; HEAD = FETCH_HEAD = `27d9fa1` (không kéo gì).
- `git log --oneline -3`:
  - `27d9fa1 PHIEU: TRAM-KHOA-1 — ket qua do tren may that (chat ban 46)`
  - `51f26a0 PHIEU: TRAM-KHOA-1 — bo cai thu doc lai khoa truoc khi bao Xong (chat ban 46)`
  - `45db470 PHIEU: TRAM-KHOA-1 — khay.ps1 doc khoa chiu CRLF cuoi tep, bao ro ly do khi khong doc duoc (chat ban 46)`
- Kho mở ở dạng nông (`--is-shallow-repository` = true) → 3 bài cũ đòi lịch sử (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) đỏ vì "git lỗi / không đo được",
  KHÔNG liên quan việc này. Đã `git fetch -q --unshallow origin viec/TRAM-KHOA-1` (chỉ tải lịch sử, không đổi file) → `npm test` xanh 167/167.

## Bảng chỗ vá → đột biến (cổng A17 / A18; file `viec/TRAM-KHOA-1/dot_bien.py`; vòng đầu 33 đột biến 33/33 BẮT — nay 46, xem dưới)
Việc chỉ đổi `tram_in/` (không `server/`, `client/src/`) nên A18 không áp; vẫn có cả VS- lẫn BV-.

| Chỗ vá | Đột biến (BV = bỏ vá · VS = vá sai) | Ca bắt |
|---|---|---|
| `khay.ps1` `Doc-Khoa` Trim trước ConvertTo-SecureString (A1) | BV-KHAY-BO-TRIM · BV-KHAY-DOC-TRAN-TRONG-MO-TRAM | K1 · K2 |
| `cai_tram_in.cmd` ghi `-NoNewline` (A1) | BV-CMD-BO-NONEWLINE | K3 |
| bộ cài gọi `khay.ps1 -KiemKhoa` (A1b) | BV-CMD-BO-DOC-LAI · VS-CMD-KHONG-XOA-KHOA · VS-CMD-KHONG-THROW · VS-CMD-BO-LASTEXITCODE · VS-CMD-SAI-CHU-BAO | K4 · K5 |
| `khay.ps1 -KiemKhoa` thoát 0/1, trước WinForms (A1b) | VS-KHAY-KIEMKHOA-LOI-THOAT-0 · VS-KHAY-KIEMKHOA-SAU-WINFORMS | K6 |
| `Mo-Tram` bắt lỗi, không khởi động node (A2) | BV-KHAY-KHONG-BAO-LY-DO · VS-KHAY-KHOI-DONG-VOI-KHOA-RONG | K7b |
| `Bao-KhoaLoi` ghi trạng thái (A2) | BV-KHAY-BAO-LOI-KHONG-GHI · VS-KHAY-BAO-LOI-SAI-TRANG-THAI · VS-KHAY-BAO-LOI-BO-LY-DO | K7c |
| ô hẹn giờ đỏ + chữ (A2) | BV-KHAY-KHONG-DO · VS-KHAY-CHU-SAI | K8 |
| `Dung-Tram` chịu null | BV-KHAY-DUNG-TRAM-NULL | K9 |
| lý do từng nguyên nhân (A2) | BV-KHAY-THIEU-LY-DO-TEP-THIEU · BV-KHAY-THIEU-LY-DO-TEP-RONG · BV-KHAY-THIEU-LY-DO-DPAPI | K7a |
| không lộ khoá (Cấm) | VS-KHAY-LY-DO-CO-KHOA · VS-KHAY-IN-KHOA · VS-NODE-LY-DO-CO-KHOA | K7a/K10b · K10a · R4 |
| một vị từ mẫu khoá (A1b) | VS-KHAY-MAU-NOI-201 · VS-NODE-MAU-NOI-201 · VS-NODE-MAU-SIET-199 | K12 (R5 · R8) |
| `tram_in.js` lý do + thoát 3 (A2) | BV-NODE-BO-LY-DO · VS-NODE-KHONG-THOAT · VS-NODE-RONG-BAO-SAI-MAU · VS-NODE-KHONG-TRIM | R1–R5 · R3 |
| ASCII | VS-KHAY-CO-DAU · VS-CMD-CO-DAU | K11a · K11b |

Mọi tên đột biến (cổng A17): BV-KHAY-BO-TRIM, BV-KHAY-DOC-TRAN-TRONG-MO-TRAM, BV-CMD-BO-NONEWLINE, BV-CMD-BO-DOC-LAI, VS-CMD-KHONG-XOA-KHOA, VS-CMD-KHONG-THROW,
VS-CMD-BO-LASTEXITCODE, VS-CMD-SAI-CHU-BAO, VS-KHAY-KIEMKHOA-LOI-THOAT-0, VS-KHAY-KIEMKHOA-SAU-WINFORMS, BV-KHAY-KHONG-BAO-LY-DO, VS-KHAY-KHOI-DONG-VOI-KHOA-RONG,
BV-KHAY-BAO-LOI-KHONG-GHI, VS-KHAY-BAO-LOI-SAI-TRANG-THAI, VS-KHAY-BAO-LOI-BO-LY-DO, BV-KHAY-KHONG-DO, VS-KHAY-CHU-SAI, BV-KHAY-DUNG-TRAM-NULL,
BV-KHAY-THIEU-LY-DO-TEP-THIEU, BV-KHAY-THIEU-LY-DO-TEP-RONG, BV-KHAY-THIEU-LY-DO-DPAPI, VS-KHAY-LY-DO-CO-KHOA, VS-KHAY-IN-KHOA, VS-NODE-LY-DO-CO-KHOA,
VS-KHAY-MAU-NOI-201, VS-NODE-MAU-NOI-201, VS-NODE-MAU-SIET-199, BV-NODE-BO-LY-DO, VS-NODE-KHONG-THOAT, VS-NODE-RONG-BAO-SAI-MAU, VS-NODE-KHONG-TRIM,
VS-KHAY-CO-DAU, VS-CMD-CO-DAU.
Thêm sau vòng soát 1 (13 đột biến, dot_bien.py nay 46 đột biến, 46/46 BẮT, đối chứng XANH 34 · 0): BV-KHAY-KHOA-GIAI-KHONG-TRIM (K13), BV-KHAY-DOC-KHONG-TRA-KHOA (K14),
VS-KHAY-DOC-TRA-BAN-MA (K14), VS-KHAY-BO-DK-TEP-THIEU (K7a), VS-KHAY-BO-DK-TEP-RONG (K7a), VS-KHAY-BO-KIEM-MAU (K7a/K12), VS-KHAY-BO-ERRORACTION-STOP (K1),
VS-KHAY-TRANG-THAI-SAI-TEP (K15), VS-KHAY-BAO-LOI-BO-LUC (K7c), VS-KHAY-TICK-KHONG-BAT-LAI (K16), VS-CMD-KIEM-CHI-KHI-KHOA-MOI (K4),
VS-KHAY-TRIM-CHI-CON-TRONG-CHU-THICH (K1), VS-CMD-NONEWLINE-CHI-CON-TRONG-REM (K3).

## Số dòng so ngân sách (phiếu: ~30 dòng code + ~80 dòng thử)
Code: `git diff --stat`: `khay.ps1` +34 −5, `cai_tram_in.cmd` +2 −1, `tram_in.js` +3 −1 ≈ 39 dòng thêm (hơn ~30 khoảng 9 dòng: hàm `Doc-Khoa` dùng chung + `Bao-KhoaLoi` cần để đạt A1b "một vị từ" và A2).
Thử: `cong_cu/thu_TRAMKHOA1.js` ≈ 130 dòng (30 ca) + `dot_bien.py` — vượt "~80 dòng thử" vì 33 đột biến (A3 bắt buộc có đột biến) và ca R chạy node thật. Nêu để chủ quán biết, không cắt bớt ca.

## Phát hiện
- Bài soát kế hoạch (agent phụ): node thoát mã 3 sẽ bị khay mở lại mỗi 3 giây. Sau sửa, `Doc-Khoa` cắt khoảng trắng (K13, như node) rồi kiểm CÙNG mẫu `^\S{1,200}$` với node (K12) nên khay không đưa vào node khoá mà node sẽ từ chối → vòng lặp không còn xảy ra từ đường đọc khoá. (Bản vòng 0 chỉ so mẫu mà không so bước Trim — soát vòng 1 bắt được, đã sửa.)
- Khi khoá lỗi lúc khởi động, `$Tram` = `$null` → hẹn giờ không bật lại node (chủ ý, chống lặp); menu "Khoi dong lai tram" vẫn thử lại. Thông báo lỗi bộ cài hiện hai lớp ("CAI KHONG THANH CONG - khoa khong doc lai duoc" rồi dòng chung) — chấp nhận.
- Gốc lỗi trên máy thật chưa chứng minh được bằng máy: chủ quán chỉ đo `.Trim()` chữa được (phiếu, mục "Kết quả đo"); `-NoNewline` có thể không cần nhưng phiếu A1 đòi cả hai đầu. Nếu gốc là ký tự mà `Trim()` không cắt (vd BOM) thì A4 trên máy thật sẽ lộ.
- Chưa có cách chạy PowerShell / DPAPI ở máy mây: các ca K là dò chuỗi (xem CHƯA KIỂM).

## Câu hỏi
(không)

## Soát độc lập `/ra-soat` — vòng 1 (báo cáo nguyên văn của agent soát; commit soát = b6d84d97 + 9ffbc077)
```
KHÔNG ĐẠT
Đã chạy thu_TRAMKHOA1.js (30 đạt · 0 hỏng), dot_bien.py (33/33 BẮT, đối chứng XANH), npm test (PASS 167 · FAIL 0 · CẢNH BÁO 1). Lỗi nằm ở chỗ bài thử không phủ tới.

LỖI TÌM ĐƯỢC:
1. tram_in/khay.ps1:18-20 (Doc-Khoa) — K5: khoá giải ra từ DPAPI KHÔNG được Trim rồi kiểm ngay bằng -notmatch '^\S{1,200}$' ở dòng 20. Khoá dán có dấu cách / tab ở đầu
   hoặc cuối được Read-Host -AsSecureString giữ nguyên, cai_tram_in.cmd:22 mã hoá nguyên. Trước vá khay đưa khoá thô vào stdin, tram_in.js:120 cắt dấu cách rồi mới kiểm
   mẫu nên chạy được. Sau vá Doc-Khoa ném "Khoa trong khoa.txt rong hoac sai mau" trước khi tới node: bộ cài xoá khoa.txt và báo CAI KHONG THANH CONG với khoá thừa dấu cách;
   máy đã cài sẵn với khoá có dấu cách (dữ liệu cũ trên production) chép khay.ps1 mới sẽ chuyển ĐỎ dù trước đó vẫn chạy. ke_hoach.md mục 3 tự hứa ngược lại. K12 chỉ so hai chuỗi
   mẫu bằng nhau, R7 chỉ chạy node. Cách sửa gọn: .Trim() cho $khoa ngay sau PtrToStringAuto rồi mới -notmatch, kèm ca dò chuỗi + đột biến bỏ Trim đó. Khuôn: K5, K4.
2. thu_TRAMKHOA1.js (toàn bài) — K3: nhiều chỗ vá không có phép bắt. 11 đột biến ngoài dot_bien.py: SỐNG (bài vẫn xanh) X1 xoá `return $khoa` ở Doc-Khoa; X11 `return $raw`;
   X2 vô hiệu điều kiện "tệp rỗng"; X3 vô hiệu "tệp thiếu"; X13 vô hiệu kiểm mẫu \S{1,200}; X4 sai đường dẫn $TepTT; X5 chỉ gọi -KiemKhoa khi khoá mới; X7 bỏ -ErrorAction Stop;
   X8 bỏ trường luc trong Bao-KhoaLoi; X10 tick không bao giờ bật lại node. BẮT: X12. Nguyên nhân: K7a chỉ dò chuỗi throw, không dò điều kiện đi kèm; K7c chỉ dò Set-Content, không
   dò $TepTT; không ca nào kiểm return $khoa. Không đột biến nào dùng chữ Trim cho khoá sau giải mã nên lỗi 1 lọt.
3. thu_TRAMKHOA1.js — K3 (nhẹ): các regex dò trên toàn thân hàm / toàn tệp cmd, không bỏ chú thích; một dòng chú thích chứa đúng chữ có thể giữ K1 / K3 xanh khi mã đã bỏ.

NGHI NGỜ:
- khay.ps1 tick: $script:Tram là $null (khoá lỗi lúc khởi động) thì không bao giờ thử mở lại node — có chủ ý (chống vòng lặp), menu "Khoi dong lai tram" vẫn thử lại; chỉ nên ghi rõ.
- Gốc lỗi trên máy thật chưa được chứng minh: chỉ .Trim() được đo là chữa được; -NoNewline có thể không cần; nếu gốc là ký tự khác CRLF (vd BOM) mà Trim() không cắt thì cả hai vá vô hiệu → A4.
- -KiemKhoa chạy khay.ps1 mới tải về; nếu tải khay.ps1 hỏng và còn bản cũ (không có param) thì -File ... -KiemKhoa mở khay bản cũ và treo bộ cài (lỗi có sẵn từ trước).
- Thông điệp thất bại bộ cài thành hai lớp — chấp nhận được.

ĐÃ RÀ, KHÔNG THẤY LỖI: cú pháp cmd (số " chẵn mỗi dòng, không % hay ^ thừa, LF + ASCII, 1920 ký tự < 8191); $LASTEXITCODE sau `& powershell.exe -File` đúng, throw làm -Command thoát 1 nên
`if errorlevel 1` chặn "Xong"; khay.ps1: param đầu tệp hợp lệ, exit 1 nằm trong catch, $_.Exception.Message của throw chuỗi cố định không chứa khoá; $Du / $TepTT / Bao-KhoaLoi
định nghĩa trước Mo-Tram lần đầu, không lẫn đầu ra vào return; [ordered] + ConvertTo-Json -Compress với may=@{} ra đúng JSON ở PS 5.1; khoá không lộ ra log / trạng thái;
luồng hợp lệ (CRLF cũ, 200 ký tự, cài lại khi khoa.txt đã có) không bị chặn.

K1: ke_hoach.md mục 3 "khoảng trắng ... node vẫn nhận (Trim)" sai về hành vi cuối của khay; trang_thai.md "một vị từ" sai (lệch ở bước Trim); ke_hoach.md mục 4 số dòng khay.ps1 :34/:39/:57
là số bản gốc (nay :62/:67/:85); trang_thai.md "HEAD = 27d9fa1" đã cũ; chưa ghi kết quả --day-du, cong.js chay, /ra-soat sau vá.
Đường tiền: không liên quan. client/dist: không đổi. Phạm vi: mọi tệp đổi nằm trong ## Phạm vi.

NGHIỆM THU: 6/8 mục có bằng chứng · mục thiếu: A3 (kết quả --day-du / cong.js chay / /ra-soat chưa ghi; ca K3 chưa đủ như lỗi 2), A4 (chờ chủ quán — CHƯA KIỂM)
CHƯA SOÁT ĐƯỢC: hành vi thật PowerShell 5.1 + DPAPI (máy mây không có pwsh / Windows); chưa chạy --day-du và cong.js chay; chưa tính lại số dòng ngân sách.
BÀI HỌC:
- K5 (bài thử): luồng "khoá dán có khoảng trắng" phải có ca chạm tới PowerShell, không chỉ chạy thử node. Hai đầu cùng một vị từ phải so hành vi Trim, không chỉ so chuỗi mẫu.
- K3: mỗi điều kiện trong hàm dùng chung phải có đột biến riêng; hàm trả về giá trị thì phải kiểm `return` đúng biến.
- Sau mỗi sửa PowerShell mà không chạy được thật, liệt kê thẳng "phần nào chỉ dò chuỗi" trong báo cáo để chủ quán đo tay.
```
**Vòng sửa 1 (máy làm):** (1) `khay.ps1` `Doc-Khoa` thêm `$khoa = $khoa.Trim()` sau khi giải mã, trước `-notmatch`. (2) Bài thử: K13 (Trim khoá trước kiểm mẫu), K14 (`return $khoa`),
K15 (`$TepTT` = `du_lieu/trang_thai.json`), K16 (tick bật lại node), K1 đòi `-ErrorAction Stop`, K4 đòi lệnh đọc lại NGOÀI khối "nếu chưa có khoa.txt", K7a dò từng điều kiện, K7c dò `luc`;
mọi dò chuỗi chạy trên mã đã bỏ chú thích (`#` / `rem`). (3) 13 đột biến mới (liệt kê ở bảng) — 46/46 BẮT. (4) Hồ sơ: ke_hoach.md và Phát hiện đã sửa câu sai.
