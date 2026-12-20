# DIEM-HESO-3 — trạng thái

## Bước 1 — đối chiếu bản chụp (19.12.2026)
- Nhánh: `viec/DIEM-HESO-3`; cây sạch; `git fetch origin viec/DIEM-HESO-3` → HEAD `29d03e1` = FETCH_HEAD `29d03e1` → tiếp, không kéo.
- `git log --oneline -3`:
```
29d03e1 PHIEU: DIEM-HESO-3 — hệ số điểm linh hoạt (số lẻ nửa, mức cao nhất, theo đợt) + bỏ dòng ×2 cũ (chờ duyệt kế hoạch)
d8cac8c Merge pull request #252 from pos-tuquyduong/viec/DONVI-1
6ec10bc GOP-DONVI-1: trạng thái sau ghép main + HEAD ĐÃ KIỂM
```

## Bước 3 — kế hoạch
Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → viết `ke_hoach.md`, push, DỪNG. Chưa sửa code.
- `ke_hoach.md` viết xong 19.12.2026; agent phụ chỉ đọc soát theo 4 câu → đã sửa (mục 13 của kế hoạch).
- 9 điểm chờ chủ quán duyệt ở mục 9 của `ke_hoach.md`. Chưa viết bài thử, chưa sửa code.

## Làm tiếp 20.12.2026 (`/lam-viec DIEM-HESO-3 tiep`) — bước 1
- Hook mở phiên kéo 9ae5552 → fbcec6e; `git fetch` → HEAD `fbcec6e` = FETCH_HEAD `fbcec6e` → tiếp.
```
fbcec6e PHIEU: DIEM-HESO-3 — chủ quán duyệt kế hoạch (20.12): bỏ mức cao nhất, + Tất cả món, 2 nút đợt, lấy số lớn hơn, bill in ×k
9ae5552 DIEM-HESO-3: kế hoạch (chờ duyệt) — hệ số lẻ bậc nửa, mức cao nhất, đợt nhân điểm, bảng tình huống lỗi
29d03e1 PHIEU: DIEM-HESO-3 — hệ số điểm linh hoạt (số lẻ nửa, mức cao nhất, theo đợt) + bỏ dòng ×2 cũ (chờ duyệt kế hoạch)
```
- Kế hoạch sửa theo duyệt: `ke_hoach.md` mục 2.2 BỎ + mục 14.

## Làm tiếp 20.12 — bước 4–7
- Bài mới `cong_cu/thu_DIEMHESO3.js` (71 ca) — trên gốc 5 đạt · 55 hỏng (`bang_chung_do.txt`); 5 ca xanh trên gốc là ca K5 / hồi quy
  (D2b đợt điểm không đổi giá, P3 / P9 trừ điểm theo hệ số LÚC bán, P7 I8 0 lệch, B1b không khoá khi Flash / tắt điểm).
- Bản lưu trước khi vá: nháp `truoc/` (server, src, gia_lap, HOP_DONG) — không trong kho.
- Commit: 2e2816a bằng chứng đỏ · 917d7fe hệ số + đợt (101, diemThat, dotGiam utils + route) · ecb338a orders / products / kh / hoaDon / kho ·
  a726429 Đối soát, I8, KB34, móc GIOVANG1 · 0516983 màn + dist · fa0cc30 hợp đồng v65 + thư App KH · ea4a619, 6c7a17d5, 51e466af bài cũ ·
  1f1e462e dot_bien.py.
- Kho nông (bản chụp) làm thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1 đỏ "git lỗi / không đo được" (không thấy commit cũ như cbbb809) →
  `git fetch -q --unshallow origin viec/DIEM-HESO-3` (chỉ tải lịch sử, không đổi file).

## Bài thử cũ đổi (LUAT §6.8 — hành vi ĐÃ DUYỆT đổi → bài sửa thường; ĐỎ trên gốc fbcec6e, `SỐ CA` trong `bang_chung_do.txt`)
| Bài | Đổi | Đỏ trên gốc ở |
|---|---|---|
| thu_DIEMHESO2.js | trần 5 → 10, bước 0,5 (H3a giá trị sai mới, H3b biên 10 / 1,5, H8 ô 19 mức, M11c 10,5, M11d ×10, M11e trần 10), A4 PHIEN_BAN 65 | H3b H8 M11c M11d M11e A4 |
| thu_KH1.js · thu_KHAPI2.js · thu_THONGTINMON1.js · thu_KHSP1.js · thu_ANHMON1.js | danh sách trắng /menu thêm `nhan_diem_dot` (LUAT §6.7, vẫn so BẰNG) | E5 · E3 · C3 · C3 · F2 |
| thu_HD1.js | G80 phủ khoá `nhan_he_so`; G86 mới (nhãn ×1,5 / ×1 / topping ×10 / ẩn) | G86 |
| thu_GIOVANG1.js | móc `docDotNgay` (tên mới); C30f đòi móc đã chạy (`mocDaChay === 1`); C24 PHIEN_BAN 65 | C24 C30f |
| thu_TANGTAY1.js | N5d PHIEN_BAN 65 | N5d |
| thu_gia_lap.js | SO_KB 33 → 34 (KB34 mới: món ×2,5 + đợt nhân điểm ×1,5 + đền món hệ số lẻ — I8 chạy qua hệ số lẻ, lượt 2) | dòng tổng, T2 |
Không bài nào vào `## Bài thử cũ sửa` (mọi bài đổi đều đỏ trên gốc — LUAT §6.9).

## Phát hiện
- thu_GIOVANG1 C30f (trước việc này): xanh cả khi móc đổi giờ KHÔNG chạy (giờ đứng 20:59:59 vẫn ra 24.000) — đổi tên hàm đọc đợt sẽ làm ca rỗng mà
  vẫn xanh. Đã khoá trong phạm vi (C30f đòi `mocDaChay === 1`; gốc đỏ "móc 0").
- `luuDot` (utils/dotGiam.js): điều kiện kiểu trong câu UPDATE (`(he_so_diem IS NULL) = (? IS NULL)`) là chốt phụ — route chặn DOT_DOI_KIEU trước,
  nên không ca nào chạm riêng chốt này (không có đột biến BẮT được). Ghi CHƯA KIỂM.
- Kế hoạch mục đột biến có VS-hoan-he-so-moi, VS-ma-bill-doc-lai, VS-tin-may-khach: ba đường này (trừ điểm khi hoàn / đền, nhân mã bill, không tin số
  máy khách) KHÔNG đổi code trong việc này (đọc `tich_diem` / `tien_hang_diem` đã lưu như DIEM-HESO-2) → không có chỗ vá để đột biến; hành vi canh
  bằng ca P3, P4, P2, P2b, P8 (xanh).

## Bảng chỗ vá → đột biến (`viec/DIEM-HESO-3/dot_bien.py`, bài `thu_DIEMHESO3.js`)
| Chỗ vá | Đột biến | Ca đỏ (lần chạy 20.12) |
|---|---|---|
| diemThat.js tienHangDiem — làm tròn MỘT lần trên tổng | VS-LAM-TRON-TUNG-DONG | L3 (+ L5 L7 L4) |
| diemThat.js — trọng số ×2 giữ phần nửa | VS-HE-SO-NGUYEN | L5 S1a L3 L4 P2–P5 T13 L7 |
| diemThat.js heSoDiemHopLe — bước 0,5 | VS-BUOC-NUA-SAI | L2 (+ L9 K0) |
| diemThat.js heSoDiemHopLe — trần 10 | VS-TRAN-10 | L7b L2 D10 (+ L9 K0) |
| diemThat.js nhanChia — số nguyên lớn | VS-BO-BIGINT | L7 |
| diemThat.js heSoDong — dòng cũ NULL = ×1 | VS-DONG-CU | L5 |
| diemThat.js heSoBan — lấy số lớn hơn, không nhân dồn (4A) | VS-DOT-CONG-DON | D3 (+ D7 P8) |
| diemThat.js heSoBan — món tắt điểm giữ 0 | VS-DOT-BAT-MON-TAT | D12 |
| utils/dotGiam.js docDotNgay — đợt điểm không vào bản đồ giá | BV-DOT-LOC-GIA | S1a S1 D2 D2b D4 D5 D12 D7 A1b P8 D8a P2 B1 … |
| docDotNgay — k lớn nhất khi chồng đợt | VS-DOT-K-NHO | D4 D4b |
| docDotNgay — chỉ đợt bật | VS-DOT-BO-LOC-BAT | D9 (+ nhiều) |
| docDotNgay — đúng kênh | VS-DOT-KENH | D7 A1b |
| utils/dotGiam.js kiemDot — k 1,5 … 10 | VS-DOT-K-SAI | D10 |
| kiemDot — đợt điểm không đòi % | BV-DOT-BO-PT | D1d (+ nhiều) |
| routes/dotGiam.js POST — đợt điểm chỉ chủ quán | BV-DOT-CHU-QUAN | D1 D10 |
| routes/dotGiam.js PUT — xét kiểu đợt ĐANG CÓ, không chỉ thân gửi | VS-DOT-QUYEN-THAN | D1c |
| routes/dotGiam.js PUT — DOT_DOI_KIEU | VS-KIEU-DOI | D11 |
| orders.js — vòng gán hệ số đợt vào dòng | BV-DOT-DIEM-DON | S1a S1 D2 D4 D5 D12 D7 P8 D8a P2 B1 |
| orders.js — đợt theo ngày TẠO phiên | VS-DOT-NGAY-CHOT | D8a D8b |
| nang_cap/101_he_so_le.js | BV-101 | O1 (+ nhiều) |
| kh/index.js — nhan_diem_dot | BV-API-DOT | A1b A1c |
| kh/index.js — nhan_diem_dot chỉ khi k > hệ số món | VS-API-DOT-SO-SANH | A1b |
| kh/index.js — he_so_diem lẻ | VS-API-HE-SO | A1 |
| doiSoat.js diem_he_so — chỉ đơn completed | VS-DOI-SOAT-DON-HUY | S1 |
| doiSoat.js diem_he_so — chỉ đơn có cộng điểm | VS-DOI-SOAT-BO-EARN | S1 |
| doiSoatDot.js dongDiemHeSo | BV-DOI-SOAT-DONG | S3 |
| routes/hoaDon.js — he_so_diem trên dòng | BV-BILL-HE-SO | B1 B2 B2b |
| routes/hoaDon.js — không khoá khi Flash | VS-BILL-FLASH | B1b |
| routes/hoaDon.js — không khoá khi tắt tích điểm | VS-BILL-TAT-DIEM | B1b |
| client utils/hoaDon.js — nhãn nối vào tên | BV-NHAN-TEN | B2 B2b B3b |
| client utils/hoaDon.js — ẩn được nhãn | VS-NHAN-AN | B2b |
| Kho/chung.js dongTinhDiem — làm tròn xuống | VS-TINH-SAN-TRON | K1 K1b |
| Kho/chung.js HE_SO_DIEM — 19 mức bước 0,5 | VS-O-KHO-BUOC | K2 |
| kho/duong.js — tien_moi_diem | BV-TIEN-MOI-DIEM | K0 |
| CaiDat/dotGiamTinh.js tatCaMon — không lặp | BV-TAT-CA-MON | D14 |
| CaiDat/dotGiamTinh.js thanDot — đợt điểm chỉ product_id | VS-THAN-DOT-PT | D14b |
| gia_lap/bat_bien.js I8 — bậc 0,5 hợp lệ | VS-I8-NGUYEN | P7 P7b |
| bat_bien.js I8 — dưới 1 (trừ 0) là lạ | VS-I8-DUOI-1 | P7b |
| bat_bien.js I8 — trần trọng tài = trần máy chủ | VS-I8-TRAN-LECH | P7b P7c |

Chỗ vá KHÔNG có đột biến (ghi thẳng): chốt kiểu trong câu UPDATE của `luuDot` (route chặn trước — Phát hiện); màn DotGiam.jsx / SanPham.jsx /
DoiSoat.jsx / Settings.jsx chỉ khoá bằng dò chuỗi (D15, K2, S3b, C1) — hành vi vẽ không có bài thử giao diện (CHƯA KIỂM, thử tay).

`python3 viec/DIEM-HESO-3/dot_bien.py` → ĐỐI CHỨNG XANH · 71 đạt · 0 hỏng; TỔNG 39 đột biến · BẮT 39 · SỐNG 0 · HỎNG 0 · LẠC 0.
(Commit 1f1e462e ghi "40 đột biến" — số đúng là 39.)

## Kiểm (bước 6)
- `npm test -- --day-du` (sau mọi sửa, trước SO_KB 34): PASS 246 · FAIL 1 (thu_gia_lap đòi 33 kịch bản) · CẢNH BÁO 2 → sửa SO_KB 34, thu_gia_lap 210 đạt · 0 hỏng.
- `(cd client && npm run build)` sau mọi sửa client/src; dist commit 0516983.
