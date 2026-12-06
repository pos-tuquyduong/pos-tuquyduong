# TRAM-KHOA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/TRAM-KHOA-1`; cây sạch; HEAD = FETCH_HEAD = `27d9fa1` (không kéo gì).
- `git log --oneline -3`:
  - `27d9fa1 PHIEU: TRAM-KHOA-1 — ket qua do tren may that (chat ban 46)`
  - `51f26a0 PHIEU: TRAM-KHOA-1 — bo cai thu doc lai khoa truoc khi bao Xong (chat ban 46)`
  - `45db470 PHIEU: TRAM-KHOA-1 — khay.ps1 doc khoa chiu CRLF cuoi tep, bao ro ly do khi khong doc duoc (chat ban 46)`
- Kho mở ở dạng nông (`--is-shallow-repository` = true) → 3 bài cũ đòi lịch sử (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) đỏ vì "git lỗi / không đo được",
  KHÔNG liên quan việc này. Đã `git fetch -q --unshallow origin viec/TRAM-KHOA-1` (chỉ tải lịch sử, không đổi file) → `npm test` xanh 167/167.

## Bảng chỗ vá → đột biến (cổng A17 / A18; file `viec/TRAM-KHOA-1/dot_bien.py`; vòng đầu 33 đột biến 33/33 BẮT — sau vòng sửa 3 nay 65, 65/65 BẮT, xem dưới)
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
Thêm sau vòng soát 3 (11 đột biến; dot_bien.py nay 65 đột biến, 65/65 BẮT, đối chứng XANH 44 · 0): VS-CMD-KIEM-BO-BYPASS (K4b), VS-KHAY-KIEMKHOA-TRUOC-HAM (K6b),
VS-KHAY-DU-SAU-MO-TRAM (K15b), VS-KHAY-TEPTT-SAU-MO-TRAM (K15b), VS-KHAY-BAO-LOI-BO-JSON (K7d), VS-KHAY-BAO-LOI-TAO-SAI-THU-MUC (K7d), VS-KHAY-BAO-LOI-BO-THAM-SO (K7d),
VS-KHAY-DOC-WARNING-KHOA (K19b), VS-KHAY-DOC-CONSOLE-KHOA (K19b), VS-KHAY-DOC-DONG-TRAN-KHOA (K19b), VS-KHAY-DUNG-TRAM-TAT-NGUOC (K9b).
Thêm sau vòng soát 2 (8 đột biến; dot_bien.py nay 54 đột biến, 54/54 BẮT, đối chứng XANH 38 · 0): VS-KHAY-KIEMKHOA-IN-KHOA (K6), VS-KHAY-DOC-IN-KHOA-TRONG-HAM (K19),
VS-KHAY-KIEMKHOA-DAO-EXIT (K6), BV-KHAY-MO-TRAM-BO-RETURN-P (K18), VS-KHAY-DOC-TEP-KHAC (K17), BV-KHAY-BAO-LOI-LAN-DAU-RA (K18), VS-CMD-LASTEXITCODE-VO-HIEU (K5),
VS-KHAY-DOI-CACH-MA-HOA (K20).

## Số dòng so ngân sách (phiếu: ~30 dòng code + ~80 dòng thử)
Code (`git diff --stat 45db4705^ HEAD -- tram_in`): `khay.ps1` +35 −5, `cai_tram_in.cmd` +2 −1, `tram_in.js` +3 −1 = 40 dòng thêm, 7 xoá (hơn ~30 khoảng 10 dòng: hàm `Doc-Khoa` dùng chung + `Bao-KhoaLoi` cần để đạt A1b "một vị từ" và A2).
Thử: `cong_cu/thu_TRAMKHOA1.js` 157 dòng (38 ca) + `viec/TRAM-KHOA-1/dot_bien.py` 201 dòng (54 đột biến) — vượt "~80 dòng thử" vì A3 bắt buộc có đột biến cho phần dò chuỗi PowerShell và ca R chạy node thật. Nêu để chủ quán biết, không cắt bớt ca.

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

## Soát độc lập `/ra-soat` — vòng 2 (báo cáo của agent soát, chép các mục chính; commit soát = c7afd75c)
```
KHÔNG ĐẠT (code PowerShell/cmd đọc kỹ không thấy lỗi chạy; không đạt vì bài thử còn lọt cùng khuôn K3 và hồ sơ thiếu bằng chứng cổng cuối)
Đã chạy lại: thu_TRAMKHOA1.js 34 đạt · 0 hỏng (2 lần, ổn định); dot_bien.py 46/46 BẮT, đối chứng XANH; tram_in/thu_tram.js 32/32; npm test PASS 167 · FAIL 0 · CẢNH BÁO 1; --day-du PASS 171 · FAIL 0.
Không chạy được `node tu_chay/cong.js chay` (đòi 4 đối số).
Điểm vòng 1: (a) Trim khoá giải ra: xử lý THẬT (khay.ps1 Trim trước notmatch; đột biến đảo thứ tự → K13 BẮT). (b) đột biến vòng 1 đều BẮT. (c) dò chuỗi đã bỏ chú thích (đột biến đưa chữ vào chú thích BẮT).

LỖI TÌM ĐƯỢC (đều ở bài thử, K3; 21 đột biến mới agent tự dựng, 16 SỐNG, 8 đáng kể):
1. K6 / K10: khay.ps1 bỏ `[void]` ở `-KiemKhoa` (`try { (Doc-Khoa) }`) → IN KHOÁ ra màn hình bộ cài, bài vẫn XANH; thêm `Write-Host $khoa` trong Doc-Khoa trước `return $khoa` → SỐNG.
2. K6: đảo `exit 1` ↔ `exit 0` → SỐNG (regex chỉ hỏi "có chữ exit 1 và exit 0").
3. Không ca nào kiểm Mo-Tram vẫn `return $p` (xoá → $Tram luôn null, "Tat tram in" không giết được node, "Khoi dong lai" nhân đôi node) → SỐNG.
4. Không ca nào kiểm Doc-Khoa đọc ĐÚNG tệp khoa.txt (đổi 'khoa.bak' → SỐNG).
5. Bao-KhoaLoi bỏ `| Out-Null` của New-Item → đầu ra lẫn vào giá trị trả của Mo-Tram → SỐNG.
6. cai_tram_in.cmd `if ($LASTEXITCODE -ne 0 -and $false)` → SỐNG; `-AsPlainText -Force` đặt sau `-ErrorAction Stop` → SỐNG (đổi cách mã hoá, phiếu cấm).
Vô hại, SỐNG đúng kỳ vọng: bỏ -Compress, -Encoding UTF8, luc giờ địa phương, -NoNewline thêm vào pos.txt.
BẮT như mong: đảo Trim sau kiểm mẫu, Remove-Item đổi sang node.exe, lý do có biến trong throw nháy kép, node thoát 4, $raw dùng thêm lần giải mã thứ 2, Mo-Tram bỏ return $null.
NGHI NGỜ: cú pháp PS 5.1 / cmd đã đọc kỹ không thấy lỗi (đều CHƯA kiểm chạy thật — A4); gốc lỗi trên máy thật chưa chứng minh (Trim chữa được, nếu ký tự lạ như U+FEFF mà Trim không cắt thì A4 lộ);
cài lại khi khoa.txt có sẵn nhưng hỏng: bộ cài xoá khoa.txt rồi báo "CAI KHONG THANH CONG ... chup man hinh" — không bảo "chạy lại bộ cài" (nhẹ).
K5: không thấy luồng hợp lệ bị chặn oan. K1 hồ sơ: số dòng ngân sách cũ (+34 −5 ≈ 39; thử 130 dòng 30 ca) — thật +35 −5 ≈ 40, thử 150 dòng 34 ca.
NGHIỆM THU: 7/9 · thiếu: A3 cổng cuối (--day-du, cong.js chay, /ra-soat chưa ghi vào trang_thai), A4 (CHƯA KIỂM, chấp nhận vì ghi rõ). Mục Cấm "không in khoá" chỉ khoá yếu (lỗi 1).
ĐƠN GIẢN / THỪA: bài thử + dot_bien.py vượt ngân sách (đã tự nêu); R2/R3 gần trùng R1; K12 và K7a trùng ý một phần. Code sản phẩm gọn, không thừa.
BÀI HỌC: K3 — bài dò chuỗi: mỗi dòng / giá trị trả về / chỗ ghi trong hàm dùng chung cần ca "đúng thứ tự + đúng đích" (exit, tên tệp, return $p, đầu ra sạch), không chỉ "chuỗi có mặt"; cấm in khoá phải phủ CẢ thân Doc-Khoa lẫn [void].
```
**Vòng sửa 2 (máy làm):** KHÔNG đổi code sản phẩm (agent soát xác nhận code đọc kỹ không lỗi). Bài thử thêm K17 (đọc đúng khoa.txt), K18 (`return $p` + `| Out-Null`), K19 (thân Doc-Khoa không in / ghi),
K20 (không đổi cách mã hoá), siết K5 (`if ($LASTEXITCODE -ne 0) { Remove-Item`) và K6 (`[void](Doc-Khoa)` + thứ tự `exit 1` rồi `exit 0`). 8 đột biến mới — dot_bien.py 54/54 BẮT. Số ca 38; bằng chứng đỏ chạy lại trên gốc 27d9fa1: 15 đạt · 23 hỏng.
Còn lại (nhẹ, chấp nhận): bộ cài báo thất bại hai lớp, không dặn "chạy lại bộ cài" — đã có dòng "xoa khoa.txt roi cai lai" ở biểu tượng khay; ghi Phát hiện, không mở vòng 3.

## Soát bảo mật
Số lỗi trước lọc: 0 · sau lọc: 0 (agent bước 2 không tìm được lỗ hổng nào ≥ 80% nên bỏ bước lọc 3). Báo cáo nguyên văn của agent soát (commit soát = 1fac2337):

**Không có lỗ hổng độ tin cậy cao (>80%).**

Đã đọc diff từ `45db4705^` tới HEAD ở `tram_in/khay.ps1`, `tram_in/cai_tram_in.cmd` và `tram_in/tram_in.js`, cùng thân hàm `Mo-Tram` hiện tại. Các điểm đã rà:

- **Đường đi của khoá giải ra:**
  - `Doc-Khoa` (khay.ps1) giải mã bằng DPAPI, `Trim`, kiểm mẫu rồi trả `$khoa` cho `Mo-Tram`.
  - `Mo-Tram` chỉ ghi khoá vào stdin của node (`StandardInput.WriteLine`). Khoá không đi qua dòng lệnh, không qua biến môi trường, không ghi tệp.
  - Ở nhánh `-KiemKhoa`, kết quả `Doc-Khoa` bị bỏ bằng `[void]`, nên khoá không được in ra.
- **Thông báo lỗi và `trang_thai.json`:**
  - Mọi `throw` trong `Doc-Khoa` là chuỗi cố định. Lỗi của `ConvertTo-SecureString` và `PtrToStringAuto` bị bắt rồi thay bằng câu cố định, nên `Exception.Message` ghi vào `loi_cuoi` qua `Bao-KhoaLoi` không chứa khoá.
  - Phép kiểm mẫu `-notmatch` nằm ngoài `try`, và thông báo của nó không nhúng `$khoa`.
  - `Write-Host $_.Exception.Message` ở nhánh `-KiemKhoa` cũng chỉ ra chuỗi cố định.
  - Phía node (`tram_in.js:121-122`), `loiKhoa` là chuỗi cố định; khoá chỉ nằm trong header `Authorization` gửi tới POS (dòng 52, không đổi).
- **`Remove-Item` ở cai_tram_in.cmd:** đường dẫn là `Join-Path $d 'khoa.txt'`, với `$d` lấy từ `%LOCALAPPDATA%\TramInTuQuyDuong` do bộ cài tự đặt. Không có tham số bên ngoài chen vào, nên không có injection hay path traversal. Lệnh có `-ErrorAction SilentlyContinue` và chỉ xoá tệp khoá.
- **Injection vào lệnh PowerShell:** `-File (Join-Path $d 'khay.ps1') -KiemKhoa` dùng đường dẫn cố định và cờ cố định. `$env:POS` do máy chủ điền, không đổi trong thay đổi này.
- **Mật mã:** không đổi cách mã hoá. `-NoNewline` chỉ bỏ ký tự xuống dòng cuối tệp và không làm yếu DPAPI (CurrentUser).
- **`-KiemKhoa` chạy `khay.ps1` vừa tải từ POS:** đường tải đã có từ trước. Thay đổi này không làm nặng thêm, vì `-KiemKhoa` chạy trước khi tạo shortcut Startup và khoá chỉ nằm trong bộ nhớ, không ghi đi đâu.
- **Việc xoá `khoa.txt` khi đọc lại hỏng:** nếu lần kiểm lỗi vì lý do tạm thời, khoá hợp lệ vẫn bị xoá. Đó là vấn đề sẵn sàng của dịch vụ, không phải bảo mật, nên agent không báo (máy ghi lại như Phát hiện: đã có trong phiếu A1b — "xoá khoa.txt" là yêu cầu của phiếu).

SOÁT BẢO MẬT: ĐẠT

## Soát độc lập `/ra-soat` — vòng 3 (báo cáo của agent soát, chép các mục chính; commit soát = fe7df3d8)
```
KHÔNG ĐẠT (mã sản phẩm đọc kỹ không thấy lỗi chạy; không đạt vì bài thử còn xanh oan trên 7 đột biến có ý nghĩa, cùng khuôn K3 như hai vòng trước)
Đã chạy lại: thu_TRAMKHOA1.js 38 đạt · 0 hỏng; dot_bien.py 54/54 BẮT; --cay-goc 27d9fa1 → 15 đạt · 23 hỏng (khớp bang_chung_do.txt). 34 đột biến MỚI agent tự dựng: 16 BẮT, 18 SỐNG (7 có ý nghĩa).
LỖI TÌM ĐƯỢC (đều ở bài thử, K3; chưa đột biến nào làm bài đỏ; mã sản phẩm KHÔNG sai):
1. K4/K5 — bỏ `-ExecutionPolicy Bypass` ở lệnh `& powershell.exe ... -File khay.ps1 -KiemKhoa` (tiến trình con không thừa kế Bypass; Windows 10 mặc định chặn .ps1 → bộ cài luôn xoá khoa.txt) → SỐNG.
2. K6 — dời cả khối `if ($KiemKhoa)` lên TRƯỚC `function Doc-Khoa` → SỐNG (hàm chưa định nghĩa lúc gọi).
3. K15 — dời `$Du` / `$TepTT` xuống sau `$Tram = Mo-Tram` → SỐNG.
4. K7c — Bao-KhoaLoi: bỏ `ConvertTo-Json -Compress |`; `New-Item -Path $Thu` thay `$Du`; bỏ tham số `($ly)` → ba SỐNG.
5. K19 — thêm trước `return $khoa`: `Write-Warning $khoa` / `[Console]::WriteLine($khoa)` / dòng trần `$khoa` → SỐNG (danh sách đen cmdlet lọt; chỉ điểm này chạm tới khoá, nhưng là lỗ BÀI THỬ, mã không in khoá).
6. K9 — đổi `-and -not $script:Tram.HasExited` thành `-and $script:Tram.HasExited` → SỐNG.
7. Hồ sơ: chưa ghi kết quả npm test / --day-du / cong.js chay / soát lần cuối sau vòng sửa 2.
Khoá: cả 6 điểm bài thử là lỗ trong bài thử; mã sản phẩm không in khoá và không sai hành vi. Đề xuất vòng sửa cuối: thêm ca + đột biến, KHÔNG đổi mã sản phẩm.
NGHI NGỜ: Mo-Tram trả $null khi Doc-Khoa lỗi nên hẹn giờ không bật lại node (chủ ý, đã ghi Phát hiện; menu "Khoi dong lai tram" vẫn thử lại); biểu tượng đỏ còn vài giây sau khi sửa khoá và khởi động lại (nhẹ);
gốc lỗi thật chưa chứng minh (nếu ký tự Trim không cắt thì A4 lộ); K0 không có đột biến riêng, một số mẫu đột biến dùng K(7a|10b) không ghim đúng ca.
K5: không tìm thấy luồng hợp lệ bị chặn oan (CRLF cũ, khoá dán thừa dấu cách, 200 ký tự, cài lại khi khoa.txt có sẵn).
K1 hồ sơ (nhẹ): tiêu đề bảng ghi "nay 46" (nay 54 → đã sửa thành 65); ke_hoach.md gọi ca "R-CRLF"/"R-LO" trong khi bài đặt tên R6–R8 (nhãn cũ).
NGHIỆM THU: 7/9 · thiếu: A3 cổng cuối (ghi trang_thai sau vòng sửa — làm ở bước 11), A4 (CHƯA KIỂM, chấp nhận vì ghi rõ).
CHƯA SOÁT ĐƯỢC: hành vi PowerShell 5.1 + DPAPI thật; cong.js chay.
BÀI HỌC: K3 — PowerShell: hàm và biến phải có TRƯỚC chỗ gọi → ca so viTri(định nghĩa) < viTri(lần gọi đầu); chặn in khoá bằng danh sách đen cmdlet luôn lọt → dùng danh sách trắng dòng / đếm đúng N dòng chứa $khoa;
lệnh con powershell.exe -File cần cờ riêng (-ExecutionPolicy Bypass); khi sửa lỗ soát báo, rà các đột biến cùng loại ("dời dòng", "bỏ tham số", "bỏ ConvertTo-Json") cho MỌI hàm mới thêm.
```
**Vòng sửa 3 (máy làm; lỗi còn lại chỉ ở BÀI THỬ — không đụng tiền / điểm / ví, không lộ khoá thật, không ngoài Phạm vi → luật 6.5: làm luôn, không gọi agent soát thêm):**
KHÔNG đổi mã sản phẩm (`tram_in/*` giữ nguyên so với commit đã soát bảo mật 1fac2337 → không cần soát bảo mật lại). Bài thử thêm K4b (cờ `-NoProfile -ExecutionPolicy Bypass -File`), K6b (Doc-Khoa trước khối `-KiemKhoa`),
K15b (`$Du` · `$TepTT` · hàm TRƯỚC lần gọi `Mo-Tram` đầu), K7d (chữ ký `($ly)`, `New-Item -Path $Du`, `ConvertTo-Json -Compress`), K9b (`-not $script:Tram.HasExited`), K19b (DANH SÁCH TRẮNG: đúng 4 dòng chứa `$khoa`
trong thân Doc-Khoa). 11 đột biến mới (bảng trên) — dot_bien.py 65/65 BẮT, đối chứng XANH 44 · 0. Bằng chứng đỏ chạy lại trên gốc 27d9fa1: 44 ca, 15 đạt · 29 hỏng; `SỐ CA` 44.
SOÁT LẦN CUỐI: chat soát thay

## Bài học
Sự cố của việc: (a) soát vòng 1 bắt LỖI THẬT — `Doc-Khoa` không Trim khoá giải ra nên chặn oan khoá dán thừa dấu cách (luồng cũ vẫn chạy); (b) ba vòng soát liền đều bắt bài thử xanh oan trên đột biến (54 → 65 đột biến);
(c) người gác chặn 3 lệnh (B-PHANTICH: lệnh có `;` / chuyển hướng `>` đứng cùng lệnh chạy script; B-BIMAT-CHU: lệnh grep có chữ khoá/bí mật; GIT-LENH: `git rev-list`) — viết lại lệnh đơn giản hơn, không lách;
(d) kho mở dạng nông làm ba bài cũ đỏ vì thiếu lịch sử git (đã `git fetch --unshallow`, chỉ tải lịch sử).
- **KHOÁ 3** (đã làm, trong Phạm vi, có ca đỏ trước — `cong_cu/thu_TRAMKHOA1.js`): ① K13 + `VS-…-KHONG-TRIM`: hai đầu "một vị từ" phải so HÀNH VI (Trim trước kiểm mẫu), không chỉ so chuỗi mẫu (K4/K5);
  ② K19b danh sách TRẮNG: thân `Doc-Khoa` chỉ có đúng 4 dòng nhắc `$khoa` — chặn in khoá bằng danh sách đen cmdlet luôn lọt; ③ K6b · K15b · K4b: thứ tự định nghĩa trong script PowerShell (hàm / biến TRƯỚC chỗ gọi) và đủ cờ của lệnh con `powershell.exe -File`.
- **NGUYÊN TẮC 1** — đề xuất cho `KHUON_LOI.md` (ngoài Phạm vi nên máy KHÔNG tự sửa; chat soát duyệt, gom vào `HOC-<n>`): khuôn K3, mục mới "Script chỉ DÒ CHUỖI được (PowerShell trên máy mây không có pwsh)":
  *Đã gây:* TRAM-KHOA-1 — ba vòng soát liền mỗi vòng vẫn tìm ra 7–16 đột biến sống (bỏ `[void]`, đảo `exit 1`/`exit 0`, dời khối lên trước hàm, bỏ cờ `-ExecutionPolicy Bypass`, `Write-Warning $khoa`).
  *Dấu hiệu:* ca chỉ hỏi "chuỗi có mặt" (`/exit 1/` và `/exit 0/`), danh sách cmdlet cấm.
  *Chặn:* mỗi dòng / giá trị trả về / chỗ ghi của hàm dùng chung có ca "đúng thứ tự + đúng đích"; dò trên mã đã bỏ chú thích; cấm một thứ bằng DANH SÁCH TRẮNG dòng; tự dựng ≥ 20 đột biến "dời dòng · bỏ tham số · đảo thứ tự" cho MỌI hàm mới thêm TRƯỚC khi gọi soát; ghi thẳng "phần nào chỉ dò chuỗi, chưa chạy thật" vào CHƯA KIỂM.
- **BỎ 2**: kho nông làm ba bài cũ đỏ (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) — chuyện môi trường của phiên mở từ bản chụp, đã có hướng dẫn `--unshallow` ở `/lam-viec` bước 1.3; hook chặn lệnh ghép — lỗi cách viết lệnh, một lần.
- Dọn (11.3): chưa thấy lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đã có phép kiểm làm thay để đề xuất xoá.

## Cổng cuối (bước 11.4)
- `npm test` (nhiều lần, sau mỗi vòng sửa): ĐẾM PASS 167 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn từ trước việc này).
- `npm test -- --day-du` (sau vòng sửa 3): PASS 171 · FAIL 0 · CẢNH BÁO 1.
- `python3 viec/TRAM-KHOA-1/dot_bien.py`: đối chứng XANH 44 · 0; 65/65 BẮT.
- `node tu_chay/cong.js chay . 45db4705^ HEAD viec/TRAM-KHOA-1` (đứng ở HEAD ba83aab0, cây sạch): `✓ CỔNG CHẠY ĐẠT`.
- Soát: `/ra-soat` 3 vòng (KHÔNG ĐẠT → sửa × 3); `SOÁT LẦN CUỐI: chat soát thay` (luật 6.5, lỗi còn lại chỉ ở bài thử); soát bảo mật 0 lỗi → `SOÁT BẢO MẬT: ĐẠT` (mục `## Soát bảo mật`; mã sản phẩm không đổi sau lần soát đó).

## Đếm mục Nghiệm thu (bước 10)
| Mục | Bằng chứng |
|---|---|
| A1 khay đọc chịu CRLF / khoảng trắng; bộ cài `-NoNewline`; tệp cũ CRLF vẫn đọc được | `khay.ps1` `Doc-Khoa` (`.Trim() \| ConvertTo-SecureString`, rồi Trim khoá giải ra) · `cai_tram_in.cmd` `-NoNewline` · ca K1 · K2 · K3 · K13 · R6/R7 (node nhận CRLF + khoảng trắng) + đột biến BV-KHAY-BO-TRIM · BV-CMD-BO-NONEWLINE · BV-KHAY-KHOA-GIAI-KHONG-TRIM — CHƯA KIỂM chạy thật trên Windows |
| A1b bộ cài đọc lại bằng cùng hàm, hỏng → xoá khoa.txt, "CAI KHONG THANH CONG - khoa khong doc lai duoc", thoát ≠ 0 | `khay.ps1 -KiemKhoa` + dòng lệnh trong cmd · ca K4 · K4b · K5 · K6 · K6b · K12 + 14 đột biến VS-CMD-… / VS-KHAY-KIEMKHOA-… — CHƯA KIỂM chạy thật |
| A2 lý do vào trang_thai.json, biểu tượng ĐỎ, không khởi động node với khoá rỗng; `tram_in.js` ghi `loi_cuoi` | K7a–K7d · K8 · K9 · K9b · K15 · K15b · K17 · K18 · R1–R5 (chạy node thật, khớp NGUYÊN câu `loi_cuoi`) + đột biến BV/VS-KHAY-… · BV-NODE-BO-LY-DO · VS-NODE-KHONG-THOAT |
| A3 bài ĐỎ trên gốc, đột biến, `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` | `bang_chung_do.txt` (gốc 27d9fa1: 15 đạt · 29 hỏng, SỐ CA 44) · dot_bien.py 65/65 BẮT · cổng cuối ở trên |
| A4 thử tay của chủ quán | **CHƯA KIỂM** — chờ chủ quán (xoá khoa.txt, tải bộ cài mới, tạo khoá mới, dán → khay XANH, POS `/tram-in` "Trạm đang chạy") |
| Tệp .ps1 / .cmd chỉ ASCII | K11a · K11b + VS-KHAY-CO-DAU · VS-CMD-CO-DAU |
| Cấm: không in / ghi khoá ra log, tệp trạng thái, báo cáo | K10a · K10b · K19 · K19b · R-không-lộ + soát bảo mật 0 lỗi |
| KHÔNG làm: không đổi mã hoá DPAPI, không đổi giao thức | K20 + đột biến VS-KHAY-DOI-CACH-MA-HOA; `server/` không đổi |

## Báo cáo 7 mục
```
VIỆC:        TRAM-KHOA-1 — Trạm Windows đọc được khoá đã lưu (khay.ps1) + báo rõ lý do khi không đọc được
ĐÃ SỬA:      tram_in/khay.ps1 — hàm Doc-Khoa dùng chung (Trim, giải DPAPI, Trim khoá, kiểm mẫu ^\S{1,200}$, lý do cố định) · -KiemKhoa · Bao-KhoaLoi (trang_thai.json chua_co_khoa + loi_cuoi) ·
             Mo-Tram không khởi động node khi khoá lỗi · biểu tượng ĐỎ "Khoa tram loi - xoa khoa.txt roi cai lai" · Dung-Tram chịu $Tram null
             tram_in/cai_tram_in.cmd — ghi khoa.txt -NoNewline; ngay sau đó chạy khay.ps1 -KiemKhoa, hỏng → xoá khoa.txt, "CAI KHONG THANH CONG - khoa khong doc lai duoc", thoát ≠ 0
             tram_in/tram_in.js — khoá rỗng / sai mẫu → loi_cuoi bằng lời thường (không chứa khoá), thoát 3
             + bài thử mới cong_cu/thu_TRAMKHOA1.js (44 ca), kiem_tra_truoc_khi_giao.js (+1 dòng chayBaiThat), viec/TRAM-KHOA-1/dot_bien.py (65 đột biến). Code: +40 −7 dòng; thử 157 + 201 dòng (vượt ngân sách — đã nêu).
BÀI THỬ:     chạy trên bản chưa vá (gốc 27d9fa1) → ĐỎ ở K1 · K2 · K3 · K4/K4b · K5 · K6/K6b · K7a–d · K8 · K9/K9b · K12 · K13 · K14 · K15b · K17 · K18 · K19b (PowerShell, dò chuỗi) và R1–R5 (node thật: loi_cuoi null) — 15 đạt · 29 hỏng;
             sau khi vá → XANH 44/44; đột biến 65/65 BẮT, đối chứng XANH; npm test 167/0, --day-du 171/0, cong.js chay ✓ CỔNG CHẠY ĐẠT.
ĐÃ RÀ K4:    grep "khoa.txt" (*.js|jsx|md|json) → chỉ phieu.md; chỗ đọc khoá = khay.ps1 (qua Doc-Khoa) + tram_in.js stdin, chỗ ghi = cai_tram_in.cmd:22 (+ dòng -KiemKhoa ngay sau); mọi chỗ gọi Mo-Tram (khởi động, menu, hẹn giờ)
             nhận $null; mọi `$khoa` ngoài Doc-Khoa = 2 dòng (K10a); `server/routes/in.js` TEP_TRAM đã gồm khay.ps1 → không cần sửa.
CHƯA KIỂM:   (1) KHÔNG chạy được PowerShell 5.1 / DPAPI / Windows ở máy mây (không có pwsh): MỌI ca K là DÒ CHUỖI trên khay.ps1 + cai_tram_in.cmd (có 65 đột biến nhưng không phải chạy thật) — cú pháp, `$LASTEXITCODE`, `throw` trong -Command → errorlevel,
             `-File` con có Bypass, `[ordered]` + ConvertTo-Json ở PS 5.1 đều là đọc-hiểu. (2) A4 thử tay của chủ quán. (3) Gốc lỗi trên máy thật chỉ mới đo bằng `.Trim()` (phiếu); nếu là ký tự mà Trim không cắt (vd BOM) thì A4 sẽ lộ.
             (4) Khi khoá lỗi lúc khởi động, hẹn giờ KHÔNG tự thử lại (chủ ý, chống lặp) — cần "Khoi dong lai tram" hoặc cài lại. (5) Lỗi tạm thời lúc cài (vd diệt virus giữ tệp) làm bộ cài xoá khoa.txt hợp lệ — đúng yêu cầu A1b.
GIT:         ba83aab0 TRAM-KHOA-1: vong sua 3 sau soat — ca K4b K6b K7d K9b K15b K19b (danh sach trang Doc-Khoa), 11 dot bien (65/65 bat)
             fe7df3d8 TRAM-KHOA-1: ghi ket qua soat bao mat (0 loi) vao trang_thai   (+ commit ghi mục này, đẩy sau)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 1 (đề xuất K3 mới cho KHUON_LOI.md, ngoài Phạm vi — chờ chat soát) · BỎ 2 — chi tiết ở ## Bài học của trang_thai.md
```

HEAD ĐÃ KIỂM: ba83aab0

## Chat POS bàn 47 — gộp (06.12.2026)
- Soát diff tram_in/ (Doc-Khoa một chỗ, $Tram null không tự khởi động lại — chủ ý). Ghép main 03362bc, không xung đột, không đụng client/dist.
- Cổng GitHub PR #159: cong-chay `✓ CỔNG CHẠY ĐẠT` (run 47613805731) trên HEAD 46d2fa6b.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 46d2fa6b
