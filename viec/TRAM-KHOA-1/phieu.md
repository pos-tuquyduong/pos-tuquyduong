# TRAM-KHOA-1 — Trạm Windows đọc được khoá đã lưu (khay.ps1) + báo rõ lý do khi không đọc được

<!-- Phiếu do chat POS bàn 46 soạn 05.12.2026 18:35 (main 493e22a0). Máy: Claude Code · SONNET. Việc thường (in) → chạy thẳng.
     Sự cố thật (claude/YEU_CAU_TRAM_IN_GUI_POS_05122026.md LỖI 2, Windows 10 Pro 19045): bộ cài ghi khoa.txt (1 KB), khay VÀNG "dang khoi dong",
     du_lieu/trang_thai.json `{"tram":"chua_co_khoa","loi_cuoi":null}`, POS "Trạm đang tắt"; cài lại + khởi động lại Windows vẫn vậy.
     CHAT ĐÃ ĐỌC: cai_tram_in.cmd:22 `ConvertFrom-SecureString $k | Set-Content khoa.txt` (Set-Content thêm CRLF cuối tệp);
     khay.ps1:15 `Get-Content khoa.txt -Raw | ConvertTo-SecureString` — -Raw GIỮ CRLF cuối → nghi ConvertTo-SecureString ném lỗi (PS 5.1, không có
     $ErrorActionPreference Stop) → $an null → :16 BSTR lỗi → $khoa rỗng → :24 WriteLine rỗng → tram_in.js:119-120 `chua_co_khoa`, exit 3, loi_cuoi null.
     Chat đưa chủ quán lệnh PowerShell thử hai cách đọc trên máy thật (kết quả chủ quán dán vào phiếu / chat sẽ ghi). -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 khay.ps1 đọc khoá chịu được khoảng trắng / CRLF cuối tệp (`.Trim()` trước ConvertTo-SecureString); bộ cài ghi khoa.txt KHÔNG kèm xuống dòng cuối (`-NoNewline`)
  — sửa CẢ hai đầu (K4). Tệp cũ đã có CRLF vẫn đọc được (không bắt cài lại).
- A2 Đọc / giải khoá thất bại (tệp thiếu, rỗng, DPAPI không giải được — vd tệp chép từ tài khoản Windows khác) → khay ghi lý do bằng lời thường vào
  `du_lieu/trang_thai.json` (`tram: "chua_co_khoa"`, `loi_cuoi: "<lý do, không chứa khoá>"`), biểu tượng ĐỎ "Khoa tram loi - xoa khoa.txt roi cai lai";
  KHÔNG khởi động node với khoá rỗng. tram_in.js: khoá rỗng / sai mẫu → `loi_cuoi` ghi rõ (không chỉ exit 3 im lặng).
- A3 Bài thử (`tram_in/thu_tram.js` hoặc bài mới) ĐỎ trên gốc: khoá có CRLF cuối → đọc ra đúng; khoá rỗng → trạng thái + loi_cuoi đúng chữ. Phần PowerShell không chạy
  được trên Linux → bài dò chuỗi CÓ đột biến (bỏ Trim → BẮT; bỏ -NoNewline → BẮT) + ghi CHƯA KIỂM "chạy thật trên Windows". `npm test`, `--day-du`, `/ra-soat`,
  `cong.js chay` ĐẠT.
- A4 Thử tay (chủ quán, sau gộp): xoá khoa.txt, tải bộ cài mới, tạo khoá mới, dán → khay XANH, POS /tram-in "Trạm đang chạy".
- Tệp .ps1 / .cmd chỉ chữ ASCII (khay.ps1:1).

## KHÔNG làm
- Không đổi cách mã hoá (giữ DPAPI CurrentUser), không đổi giao thức trạm ↔ máy chủ.

## Phạm vi
- viec/TRAM-KHOA-1/**
- tram_in/**
- server/routes/in.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~30 dòng code + ~80 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không in / ghi khoá thật ra log, tệp trạng thái hay báo cáo.

## Chat POS bàn 46 bổ sung (05.12.2026 18:40, theo chat cài trạm in)
- A1b Bộ cài, ngay sau khi lưu khoa.txt, **thử đọc lại + giải khoá đúng cách khay đọc** (cùng biểu thức — một vị từ, K4); không đọc được → báo
  "CAI KHONG THANH CONG - khoa khong doc lai duoc", xoá khoa.txt, thoát mã ≠ 0 (không báo "Xong").

## Kết quả đo trên máy thật (05.12.2026 18:45, Windows 10 Pro 19045, PowerShell 5.1)
- `Get-Content khoa.txt -Raw | ConvertTo-SecureString` → "Input string was not in a correct format" — KỂ CẢ sau khi đã ghi lại tệp bằng `Set-Content … -NoNewline`
  ⇒ đừng chỉ dựa vào sửa đầu GHI; đầu ĐỌC phải `.Trim()` (A1 giữ cả hai).
- `(Get-Content khoa.txt -Raw).Trim() | ConvertTo-SecureString` → giải ra đúng 48 ký tự `tram_…`. Đã vá tay khay.ps1 dòng 15 bằng `.Trim()` + khởi động lại Windows
  → khay XANH "Tram in dang chay" (18:47). Bản vá code phải khớp đúng chữ này để lần cài sau trạm chép khay.ps1 mới không mất sửa.
