# KHUNG-GIO-1 — Cổng PR: job `cong-chay` được chạy tối đa 30 phút (trước 20)

<!-- Chat POS bàn 47 soạn + làm 07.12.2026 12:35. Chủ quán CHO PHÉP 07.12 12:25 (ngoại lệ bộ khung đóng băng — LUAT_XAY_APP §7) sau khi xem lợi / hại:
     QUYEN-RA-1 (PR #175) chạy cong-chay 19 phút 51 giây (02:06:12 → 02:26:03) rồi hai lần bị GitHub tự huỷ ở đúng 20 phút (04:35 → 04:55, 04:58 → 05:18) — không bài nào đỏ.
     Chỉ nâng giới hạn thời gian của job chạy bài thử; job tĩnh `cong` (< 1 phút) giữ 20. Không đổi phép kiểm nào. -->

## Nghiệm thu
- A1 `tu_chay/cong_github.yml` (nguồn) và `.github/workflows/cong.yml` (bản cài) giống hệt nhau từng byte; job `cong-chay` `timeout-minutes: 30`, job `cong` giữ `20`.
- A2 `tu_chay/thu_cong.js` Q3 khoá đúng số từng job (cong 20 · cong-chay 30, so BẰNG) + đột biến 30 → 60 và 30 → 20 bị bắt. Đỏ trên gốc (bang_chung_do.txt), xanh trên head.
- A3 `tu_chay/THIET_KE.md` ghi lại số mới và lý do.

## Phạm vi
- viec/KHUNG-GIO-1/**
- tu_chay/cong_github.yml
- .github/workflows/cong.yml
- tu_chay/thu_cong.js
- tu_chay/THIET_KE.md

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đổi phép kiểm nào khác của cổng.
