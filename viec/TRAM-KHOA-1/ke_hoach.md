# TRAM-KHOA-1 — kế hoạch (máy soạn 05.12.2026, nhánh viec/TRAM-KHOA-1)

Mọi dòng "đã đọc" là code thật đọc trong lượt này. Phiếu "không chờ duyệt" → làm thẳng sau bước soát kế hoạch.

## 1. Đã đọc (lượt này)
- `tram_in/khay.ps1:14-16` `Mo-Tram` đọc khoá bằng `Get-Content … -Raw | ConvertTo-SecureString` (không Trim, không bắt lỗi) → `$khoa` rỗng
  → `:24` ghi dòng rỗng vào stdin node. `:31` `Dung-Tram` đọc `$script:Tram.HasExited` / `.Id` (sẽ null nếu Mo-Tram không mở được). `:56-67` ô hẹn giờ:
  `chua_co_khoa` không có nhánh → rơi về vàng "dang khoi dong" (đúng triệu chứng chủ quán thấy).
- `tram_in/cai_tram_in.cmd:22` `ConvertFrom-SecureString $k | Set-Content khoa.txt` (có CRLF cuối); không có bước đọc lại; `:20` bộ cài tải `khay.ps1` TRƯỚC khi lưu khoá.
- `tram_in/tram_in.js:118-120` khoá rỗng / sai mẫu `^\S{1,200}$` → `ghiTrangThai({ tram: 'chua_co_khoa' })` KHÔNG kèm `loi_cuoi`, thoát 3.
- `server/routes/in.js:22` `TEP_TRAM` đã gồm `khay.ps1` — máy chủ phục vụ đúng tệp trong `tram_in/` → KHÔNG cần sửa `in.js`.
- `tram_in/thu_tram.js` T4 (danh sách tệp tải), T5 (`ConvertFrom-SecureString`, `StandardInput.WriteLine($khoa)`), T6 (ASCII) — giữ nguyên, vẫn xanh sau sửa.
- K4: grep `khoa.txt` trong `*.js|jsx|md|json` → chỉ `phieu.md`; chỗ đọc khoá chỉ ở `khay.ps1` (đã ghi), chỗ ghi chỉ ở `cai_tram_in.cmd:22`. Không có đường song song khác.
- Máy này không có `pwsh` (đã `which`) → phần PowerShell chỉ kiểm bằng dò chuỗi + đột biến (A3), ghi CHƯA KIỂM "chạy thật trên Windows".

## 2. Phương án
**Phần A — khay.ps1 + bộ cài (A1, A1b, A2)**
- A: tách hàm `Doc-Khoa` trong `khay.ps1` (MỘT chỗ đọc khoá: tệp thiếu / rỗng / giải không được / sai mẫu → `throw` lời ASCII không chứa khoá); thêm `param([switch]$KiemKhoa)`:
  `khay.ps1 -KiemKhoa` chỉ gọi `Doc-Khoa` rồi thoát 0/1 — bộ cài gọi ĐÚNG hàm này (một vị từ, K4). ~+32 dòng khay, +2 dòng cmd.
- B: chép biểu thức đọc sang `cai_tram_in.cmd` (không tách hàm). −12 dòng nhưng hai biểu thức sẽ lệch nhau (K4 "hai biểu thức sẽ lệch").
- **Chọn A** (nhiều hơn B khoảng 12 dòng nhưng đúng yêu cầu A1b "cùng biểu thức"; vẫn trong ~30 dòng code + ~80 dòng thử khi tính phần khay + node).

**Phần B — tram_in.js (A2)**
- Một dòng tính `loiKhoa` (rỗng / sai mẫu) → `ghiTrangThai({ tram: 'chua_co_khoa', loi_cuoi })` lời ASCII không chứa khoá, thoát 3. +3 −1 dòng. Không phương án khác (đã là ít nhất).

**Phần C — bài thử** (A3): bài MỚI `cong_cu/thu_TRAMKHOA1.js` (không sửa `thu_tram.js` → không phát sinh `## Bài thử cũ sửa`), nhận `--goc <thư mục>` để chạy trên bản sao đột biến; thêm 1 dòng `chayBaiThat` vào `kiem_tra_truoc_khi_giao.js` (THÊM phép, không đụng phép cũ — K8).
`viec/TRAM-KHOA-1/dot_bien.py`: chép `tram_in/` ra thư mục tạm (bản chép thật, kiểm `realpath`), thay chuỗi đúng số lần, chạy bài với `--goc`; BẮT = thoát ≠ 0 + dòng ✗ khớp đúng ca; có đối chứng; `--cay-goc` / `--so-ca` như `viec/TRAM-IN-TEM-1/dot_bien.py` (khuôn có sẵn, chép gọn).

## 3. Ca thử ↔ Nghiệm thu
| Nghiệm thu | Ca | Loại |
|---|---|---|
| A1 đọc chịu CRLF / khoảng trắng | **K1** `khay.ps1` có `.Trim() | ConvertTo-SecureString` trong `Doc-Khoa` · **K2** KHÔNG còn đọc trần `Get-Content … -Raw | ConvertTo-SecureString` ở chỗ nào · **R-CRLF** node nhận khoá `tram_x\r\n` và `  tram_x  \r\n` → KHÔNG báo `chua_co_khoa` (đi tới `mat_mang` vì POS giả tắt) — luồng hợp lệ K5 | dò chuỗi + chạy node thật |
| A1 ghi không xuống dòng | **K3** `Set-Content … khoa.txt -NoNewline` | dò chuỗi |
| A1b đọc lại khi cài | **K4** bộ cài gọi `khay.ps1 -KiemKhoa` SAU dòng lưu khoá và TRƯỚC lối tắt Startup · **K5** lỗi → `Remove-Item … khoa.txt` + chữ `CAI KHONG THANH CONG - khoa khong doc lai duoc` + `throw` · **K6** `-KiemKhoa` đi qua chính `Doc-Khoa` và `exit 1` khi lỗi | dò chuỗi |
| A2 lý do vào trạng thái | **K7** `Mo-Tram` bắt lỗi `Doc-Khoa` → ghi `trang_thai.json` (`chua_co_khoa`, `loi_cuoi`) và `return $null` TRƯỚC `Process]::Start` (vị trí chuỗi) · **K8** ô hẹn giờ: `chua_co_khoa` → biểu tượng ĐỎ + chữ `Khoa tram loi - xoa khoa.txt roi cai lai` · **K9** `Dung-Tram` chịu `$Tram` null | dò chuỗi |
| A2 không lộ khoá | **K10** trong `khay.ps1`, `$khoa` chỉ ở `Doc-Khoa` + `WriteLine($khoa)`; không có trong chuỗi lý do / lệnh ghi tệp · **R-LO** `loi_cuoi` thật do node ghi không chứa khoá thử | dò chuỗi + chạy node |
| A2 node không im lặng | **R1** stdin rỗng · **R2** chỉ `\n` · **R3** toàn khoảng trắng · **R4** khoá có khoảng trắng giữa · **R5** khoá 201 ký tự (biên: 200 qua, 201 chặn — K3 biên) → thoát 3, `tram = chua_co_khoa`, `loi_cuoi` đúng chữ (khớp NGUYÊN câu), `luc` có | chạy node thật |
| Ràng buộc ASCII | **K11** `khay.ps1` và `cai_tram_in.cmd` chỉ ASCII | tĩnh |
| A3 | đột biến (bảng ở `trang_thai.md`): bỏ Trim → BẮT; bỏ -NoNewline → BẮT; bỏ bước đọc lại; không xoá khoa.txt; không throw; node ghi không `loi_cuoi`; nới biên 200 → 201… | `dot_bien.py` |
| A3 cổng | `npm test`, `--day-du`, `/ra-soat`, `node tu_chay/cong.js chay` | cuối việc |
| A4 | thử tay chủ quán trên Windows | **CHƯA KIỂM** (máy không chạy được PowerShell/DPAPI) |

Luồng hợp lệ KHÔNG được chặn (K5): tệp cũ có CRLF cuối (không bắt cài lại) — khay đọc được nhờ Trim (K1) + node nhận CRLF (R-CRLF); cài mới với khoá đúng → `-KiemKhoa` thoát 0 → cài tiếp; khoá có khoảng trắng đầu/cuối khi dán → `Doc-Khoa` cắt khoảng trắng của khoá giải ra (K13, bổ sung sau soát vòng 1 — bản đầu quên, chặn oan) rồi mới kiểm mẫu; node cũng cắt (R7); tệp `khoa.txt` đã có sẵn (bộ cài không hỏi lại) vẫn được kiểm đọc lại.

## 4. Đường song song / K4 cần canh
- Mọi chỗ đọc khoá: chỉ `khay.ps1` (qua `Doc-Khoa`) + `tram_in.js` stdin. Mọi chỗ ghi: chỉ `cai_tram_in.cmd:22`.
- Mọi chỗ gọi `Mo-Tram` (khởi động `$Tram = Mo-Tram`, menu "Khoi dong lai tram", ô hẹn giờ `$Hen.Add_Tick` — số dòng đã đổi sau sửa, tìm bằng `grep -n "Mo-Tram" tram_in/khay.ps1`) đều nhận kết quả `$null`: hẹn giờ `$null.HasExited` = rỗng → không thử lại vòng vòng; menu qua `Dung-Tram` đã chịu null (K9).
- Mọi chỗ dùng `$khoa`/`$an` trong `khay.ps1` — chỉ trong `Doc-Khoa`/`Mo-Tram`; không có chỗ in ra.
- Chỗ chưa dò được: PowerShell thật (CHƯA KIỂM). Rủi ro cú pháp bộ cài (dấu `^`, ngoặc kép trong `-Command`): dòng thêm viết theo đúng khuôn các dòng cũ, chỉ dùng dấu nháy đơn.

## 5. Câu soát (4 câu của bước 3)
Ra ngoài phạm vi? Không — chỉ `tram_in/**`, `cong_cu/thu_TRAMKHOA1.js`, `kiem_tra_truoc_khi_giao.js` (thêm 1 dòng), `viec/TRAM-KHOA-1/**`; `in.js` không đụng. Cách ngắn hơn? Phương án B ngắn hơn ~12 dòng nhưng vi phạm A1b "một vị từ". Ca nào chưa có bài thử? A4 (tay) và chạy PowerShell thật — ghi CHƯA KIỂM. Đường song song sót? Không (mục 4).
