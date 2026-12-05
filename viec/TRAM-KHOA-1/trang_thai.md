# TRAM-KHOA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/TRAM-KHOA-1`; cây sạch; HEAD = FETCH_HEAD = `27d9fa1` (không kéo gì).
- `git log --oneline -3`:
  - `27d9fa1 PHIEU: TRAM-KHOA-1 — ket qua do tren may that (chat ban 46)`
  - `51f26a0 PHIEU: TRAM-KHOA-1 — bo cai thu doc lai khoa truoc khi bao Xong (chat ban 46)`
  - `45db470 PHIEU: TRAM-KHOA-1 — khay.ps1 doc khoa chiu CRLF cuoi tep, bao ro ly do khi khong doc duoc (chat ban 46)`
- Kho mở ở dạng nông (`--is-shallow-repository` = true) → 3 bài cũ đòi lịch sử (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) đỏ vì "git lỗi / không đo được",
  KHÔNG liên quan việc này. Đã `git fetch -q --unshallow origin viec/TRAM-KHOA-1` (chỉ tải lịch sử, không đổi file) → `npm test` xanh 167/167.

## Bảng chỗ vá → đột biến (cổng A17 / A18; file `viec/TRAM-KHOA-1/dot_bien.py`, 33 đột biến, 33/33 BẮT, đối chứng XANH 30 · 0)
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

## Số dòng so ngân sách (phiếu: ~30 dòng code + ~80 dòng thử)
Code: `git diff --stat`: `khay.ps1` +34 −5, `cai_tram_in.cmd` +2 −1, `tram_in.js` +3 −1 ≈ 39 dòng thêm (hơn ~30 khoảng 9 dòng: hàm `Doc-Khoa` dùng chung + `Bao-KhoaLoi` cần để đạt A1b "một vị từ" và A2).
Thử: `cong_cu/thu_TRAMKHOA1.js` ≈ 130 dòng (30 ca) + `dot_bien.py` — vượt "~80 dòng thử" vì 33 đột biến (A3 bắt buộc có đột biến) và ca R chạy node thật. Nêu để chủ quán biết, không cắt bớt ca.

## Phát hiện
- Bài soát kế hoạch (agent phụ): node thoát mã 3 sẽ bị khay mở lại mỗi 3 giây. Sau sửa, `Doc-Khoa` kiểm CÙNG mẫu `^\S{1,200}$` với node (ca K12) nên khay không đưa vào node khoá mà node sẽ từ chối → vòng lặp không còn xảy ra từ đường đọc khoá. Không sửa thêm.
- Chưa có cách chạy PowerShell / DPAPI ở máy mây: các ca K là dò chuỗi (xem CHƯA KIỂM).

## Câu hỏi
(không)
