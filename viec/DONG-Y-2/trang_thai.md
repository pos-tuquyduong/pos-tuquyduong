# DONG-Y-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (08.12.2026)
- HEAD: bd037d1 · FETCH_HEAD (origin/viec/DONG-Y-2): bd037d1 — bằng nhau, không kéo.
- git log --oneline -3:
```
bd037d1 PHIEU: DONG-Y-2 — chờ duyệt kế hoạch
f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
```

## Bước 2–3 — đọc code + kế hoạch (08.12.2026)
- Đã đọc: dongY.js, maKhach.js xacMinhMa, routes/kh/index.js (xac-minh, /toi, /toi/dong-y, POST /don, xoá TK), loi.js, donApp.datDon, settings.js (khuôn so_ngay_mon_moi),
  CaiDat/AppKhachHang.jsx, HOP_DONG_API_KH.md (v39, Mã lỗi, Đã hẹn, máy đọc), thu_HOPDONG_KH.js, thu_DONGY1.js, thu_NHUCAU1.js, QUYET_DINH_CHU_QUAN.md 02.12.
- Kế hoạch: `viec/DONG-Y-2/ke_hoach.md`. Agent phụ chỉ đọc đã soát theo 4 câu; các điểm của nó đã sửa vào kế hoạch (mục 7b).
- Phiếu dặn CHỜ DUYỆT KẾ HOẠCH → commit, push, DỪNG.

## Câu hỏi
(ĐÃ TRẢ LỜI — chủ quán duyệt cả 2 câu 10.12.2026 16:10, xem phiếu. Không còn câu mở.)
1. Thêm `server/utils/maKhach.js` vào `## Phạm vi` của phiếu (~2 dòng code + chú thích). Chặn khách MỚI chưa đồng ý chỉ làm đúng được ở đây (sau khi biết mã đúng,
   trước khi tạo khách / phát quà); chặn ở route trong phạm vi hiện tại sẽ lộ "SĐT nào là khách". Đề xuất: thêm. (ke_hoach.md mục 3 P2, mục 8 câu 1)
2. Khách cũ chưa đồng ý: chỉ chặn `POST /don` (đặt đơn) bằng 403 `CHUA_DONG_Y`; đăng nhập / xem / nhận điểm / đổi quà vẫn được. Đề xuất: đúng vậy. (mục 8 câu 2)

## Làm tiếp (tiep) — 10.12.2026
- Bước 1: nhánh viec/DONG-Y-2; HEAD 9490226 · FETCH_HEAD 9490226 — bằng nhau (hook mở phiên đã kéo 586c0da → 9490226).
```
9490226 PHIEU: DONG-Y-2 — phần chặn thêm 4 cửa chuyển thành CHỜ CHỦ QUÁN CHỌN (máy không làm)
c638462 PHIEU: DONG-Y-2 — chủ quán trả lời bổ sung 10.12 16:26
5a3b056 PHIEU: DONG-Y-2 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
```
- Chủ quán duyệt cả 2 câu; Phạm vi có `server/utils/maKhach.js`. Phần "chặn thêm 4 cửa" CHỜ CHỦ QUÁN CHỌN → máy KHÔNG làm (chỉ chặn `POST /don`).

## Bước 4–7 — bài thử, sửa code, đột biến (10.12.2026)
- Bài thử viết TRƯỚC (5f1fc38, 3ab4447), chạy trên gốc 9490226 → ĐỎ: thu_DONGY2 14 đạt · 12 hỏng; thu_HOPDONG_KH 186 · 1 hỏng; thu_NHUCAU1 148 · 1 hỏng
  (nguyên văn ở `bang_chung_do.txt`). Sau vá (14a3871): 26 · 0, 187 · 0, 152 · 0.
- Sửa code (14a3871): `server/utils/dongY.js` (KHOA_BAT_BUOC, chuanBatBuoc, canDongY — MỘT vị từ cho cả hai cửa), `server/utils/maKhach.js` (chặn khách MỚI
  sau CAN_TEN, trước `giu`), `server/routes/kh/index.js` (POST /don), `server/routes/kh/loi.js` (CHUA_DONG_Y 403), `server/routes/settings.js` (chỉ chủ quán,
  số 0–9999), `client/src/pages/CaiDat/AppKhachHang.jsx` + build `client/dist`, `HOP_DONG_API_KH.md` v45, `kiem_tra_truoc_khi_giao.js` (+ chayBaiThat thu_DONGY2).
- Thư gửi App KH: `viec/DONG-Y-2/BAO_APPKH.md` (chủ quán chuyển).

### Bảng chỗ vá → đột biến (`viec/DONG-Y-2/dot_bien.py`, 19 đột biến, mỗi bài một đối chứng)
| Chỗ vá | Đột biến | Ca phải bắt |
|---|---|---|
| maKhach.js — chặn khách MỚI chưa đồng ý (sau CAN_TEN, trước giữ mã) | BV-CHAN-DANG-KY | D1 |
| maKhach.js — vị trí: chặn SAU khi tiêu mã | VS-CHAN-SAU-LUOT | D1 (mã đã dùng) |
| maKhach.js — vị trí: chặn TRƯỚC khi biết mã đúng (lộ SĐT / tốn lượt) | VS-CHAN-TRUOC-MA | D6 |
| maKhach.js — chặn nhầm cả khách CŨ khi đăng nhập | VS-CHAN-KHACH-CU | C1 / C9 |
| maKhach.js — chặn đồng ý TRƯỚC CAN_TEN (sai thứ tự lỗi) | VS-DONG-Y-TRUOC-TEN | D7 |
| routes/kh/index.js — POST /don chặn khách chưa đồng ý | BV-CHAN-DAT-DON | C2 |
| dongY.js canDongY — bằng bản bắt buộc là ĐỦ | VS-BANG-LA-THIEU | D3 / C4 |
| dongY.js canDongY — 0 = TẮT | VS-TAT-VAN-CHAN | D9 / C5 / C7 |
| dongY.js canDongY — chưa đồng ý (null) là THIẾU | VS-NULL-LA-DU | C2 / D1 |
| dongY.js canDongY — số đọc từ Cài đặt, không số cứng | VS-SO-CUNG | D9 / C5 / C7 |
| dongY.js canDongY — vắng dòng Cài đặt = 0 | VS-MAC-DINH-BAT | D9 |
| dongY.js chuanBatBuoc — chỉ số nguyên 0–9999 | VS-NHAN-SO-AM | S3 |
| loi.js — CHUA_DONG_Y là 403 | VS-MA-400 | D1 / C2 |
| settings.js — chỉ chủ quán đổi | BV-QUYEN-CHU | S2 |
| settings.js — kiểm số hợp lệ | BV-KIEM-SO | S3 |
| AppKhachHang.jsx — có ô số | BV-O-SO | U1 |
| AppKhachHang.jsx — lưu đúng khoá dong_y_bat_buoc | VS-SAI-KHOA | U2 |
| AppKhachHang.jsx — nút Lưu khoá khi số sai | VS-NUT-KHONG-KHOA | U3 |
| AppKhachHang.jsx — lỗi tải không hiện thành 0 | VS-LOI-LA-0 | U4 |

Tên đột biến: BV-CHAN-DANG-KY, VS-CHAN-SAU-LUOT, VS-CHAN-TRUOC-MA, VS-CHAN-KHACH-CU, VS-DONG-Y-TRUOC-TEN, BV-CHAN-DAT-DON, VS-BANG-LA-THIEU, VS-TAT-VAN-CHAN,
VS-NULL-LA-DU, VS-SO-CUNG, VS-MAC-DINH-BAT, VS-NHAN-SO-AM, VS-MA-400, BV-QUYEN-CHU, BV-KIEM-SO, BV-O-SO, VS-SAI-KHOA, VS-NUT-KHONG-KHOA, VS-LOI-LA-0.

### Kết quả kiểm (10.12.2026)
- Kho mây là kho NÔNG → 3 bài đọc lịch sử cũ đỏ oan (thu_BH2 G1 "bad revision cbbb809", thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — K2, không do mã việc này).
  Đã `git fetch -q --unshallow origin viec/DONG-Y-2` (chỉ tải lịch sử) → thu_BH2 100 · 0.
- `npm test -- --day-du`: ĐẾM PASS 210 · FAIL 0 · CẢNH BÁO 1.
- Đột biến lượt 1 (cả bộ): 17/19 — VS-SO-CUNG LẠC (chuỗi thay `2 || chuanBatBuoc(...) ?? 0` sai cú pháp JS → bài sập), VS-TAT-VAN-CHAN SỐNG
  (`batBuoc >= 0` là đột biến TƯƠNG ĐƯƠNG: `null >= 0` đúng trong JS nên công tắc 0 vẫn không chặn ai). Sửa bản đột biến (không sửa bài, không sửa mã):
  VS-SO-CUNG → `const batBuoc = 2; void chuanBatBuoc(`; VS-TAT-VAN-CHAN → `batBuoc >= 0 && !(so >= Math.max(batBuoc, 1))` (0 hiểu nhầm thành "tối thiểu bản 1").
  Chạy lại 2 tên: 2/2 BẮT (D9), đối chứng xanh 26 · 0. Tổng 19/19.
