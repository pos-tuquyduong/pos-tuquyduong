# KH-MUA-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KH-MUA-2 · cây sạch · HEAD e055ac3 = FETCH_HEAD e055ac3 (bằng nhau, không kéo).
- git log --oneline -3:
  - e055ac3 PHIEU: KH-MUA-2 — App dat giao Ahamove: goi y dia chi, bao phi gan khach, tra dung phi, theo doi tai xe — chat ban 42
  - d4f446a Merge pull request #113 from pos-tuquyduong/viec/KHO-GON-2
  - 723fe5b KHO-GON-2: chat ghep main 47094277, HEAD DA KIEM 0ab0e51a — chat ban 42

## Tiến độ
- 29.11 · Bước 2 (đọc) xong. Bước 3: `ke_hoach.md` viết xong, soát bằng agent phụ chỉ đọc. Phiếu dặn "Chờ duyệt kế hoạch" → DỪNG ở bước 3.
- 29.11 · Kho nông (bản chụp) → npm test đỏ oan ở thu_BH2 / thu_NDAPI1 (bad revision cbbb809); đã `git fetch --unshallow` (chỉ tải lịch sử) → npm test PASS 136 · FAIL 0.
- 29.11 · CHỦ QUÁN DUYỆT kế hoạch: Q1 Cách 1 (Nhận đơn ở Giao hàng = Đang làm ở Đơn App, một việc) · Q2 giữ câu. Làm tiếp bước 4.

## Câu hỏi
Đã trả lời 29.11 (Q1 Cách 1 · Q2 giữ câu).
- 29.11 · Bước 4: thu_KHMUA2.js viết trước, ĐỎ trên gốc (7 đạt · 58 hỏng). Bước 5: vá. thu_KHMUA2 68/0 · thu_HOPDONG_KH 113/0 · thu_KHMUA1 122/0
  (hai bài cũ sửa vì hành vi chủ quán duyệt đổi — đỏ trên gốc, xem bang_chung_do.txt). Bước 6: `npm test -- --day-du` PASS 141 · FAIL 0 · CẢNH BÁO 1.
- 29.11 · Đột biến lần 1: 33 · BẮT 31 · SỐNG 1 (BV-HET-HAN — kiểm hết hạn trùng docBaoPhiDon của quầy → bỏ dòng trùng + bỏ đột biến) · LẠC 1
  (BV-BAM-GIAO — chuỗi thay rơi vào chú thích → sửa chuỗi). Chạy lại 2 tên: BẮT 2, đối chứng xanh.

## Chỗ vá → đột biến (viec/KH-MUA-2/dot_bien.py)
| Chỗ vá | Đột biến |
|---|---|
| donApp.js kiemBaoPhi — báo phí của chính khách (A3) | BV-CHU-BAO-PHI · VS-CHU-BAO-PHI-NULL · VS-CHU-CHI-DAT-DON |
| donApp.js kiemBaoPhi — báo phí đang bị đơn App khác giữ | BV-GIU-BAO-PHI |
| donApp.js datDon — ma_bao_phi trên dòng đơn App + tách hai khoá ở catch | BV-UNIQUE · VS-TRUNG-CHUNG · VS-TRUNG-LUON-BAO-PHI |
| donApp.js docGiao / thanDon / baoGia — phí máy chủ, người nhận, chỉ giỏ có món | VS-PHI-THAN · VS-PHI-GIAO-RONG · BV-THAN-DON-GIAO · VS-BO-KIEM-SDT · BV-GIAO-CHI-MON |
| giaoHang.js taoBaoPhi — ghi khach_id | BV-KHACH-ID-GHI |
| kh/giao.js — trần lượt + danh sách trắng | BV-TRAN-BAO-PHI · VS-TRAN-LECH · VS-TRAN-IP-BO · VS-LO-TOA-DO-BAO-PHI · VS-MO-KHONG-DIEM-LAY |
| donApp.js giaoChoApp / tomTatDonThat / than — khối giao (A5) | VS-LO-TOA-DO · BV-TAI-XE-SOM · BV-GIAO-KHOI-DSDON · BV-THAN-GIAO |
| giaoHang.js ghiChuyenDon — đơn App ở Mới, quầy không đổi (B1) | BV-MOI · VS-MOI-QUAY |
| giaoHang.js danhSach — nhãn app | BV-APP-NHAN |
| giaoHang.js nhanDon + donApp.js doiTienTrinh — Nhận đơn = Đang làm (Q1 Cách 1) | BV-NHAN-DONG-BO · BV-DANG-LAM-DONG-BO |
| giaoHang.js KIEM giao_chu_khong_hoan (A6) | VS-CHU-KHONG-HOAN-301 |
| donApp.js bamGio — khối giao chỉ giỏ giao | BV-BAM-GIAO · VS-BAM-LUON-GIAO |
| HOP_DONG_API_KH.md v22 (C1) | BV-HOPDONG-CUA-BAO-PHI · VS-HOPDONG-CON-CHUA-GIAO |

Tên đột biến (32): BV-CHU-BAO-PHI, VS-CHU-BAO-PHI-NULL, VS-CHU-CHI-DAT-DON, BV-GIU-BAO-PHI, BV-UNIQUE, VS-TRUNG-CHUNG, VS-TRUNG-LUON-BAO-PHI,
VS-PHI-THAN, VS-PHI-GIAO-RONG, BV-THAN-DON-GIAO, VS-BO-KIEM-SDT, BV-GIAO-CHI-MON, BV-KHACH-ID-GHI, BV-TRAN-BAO-PHI, VS-TRAN-LECH, VS-TRAN-IP-BO,
VS-LO-TOA-DO-BAO-PHI, VS-LO-TOA-DO, BV-TAI-XE-SOM, BV-GIAO-KHOI-DSDON, BV-THAN-GIAO, BV-MOI, VS-MOI-QUAY, BV-APP-NHAN, BV-NHAN-DONG-BO,
BV-DANG-LAM-DONG-BO, VS-CHU-KHONG-HOAN-301, VS-MO-KHONG-DIEM-LAY, BV-BAM-GIAO, VS-BAM-LUON-GIAO, BV-HOPDONG-CUA-BAO-PHI, VS-HOPDONG-CON-CHUA-GIAO
