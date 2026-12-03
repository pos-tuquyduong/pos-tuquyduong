# KHO-SUA-LOAT-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KHO-SUA-LOAT-2 · cây sạch · HEAD a4dcb82 · FETCH_HEAD a4dcb82 (bằng nhau — không kéo)
- git log --oneline -3:
  - a4dcb82 PHIEU: KHO-SUA-LOAT-2 — chu quan 03.12 07:22 (dong y / trien khai hang muc dang cho) — chat ban 45
  - d5717a1 Merge pull request #134 from pos-tuquyduong/viec/KHO-SUA-LOAT-1
  - b88fead KHO-SUA-LOAT-1: chat ban 45 soat lan cuoi, HEAD DA KIEM 1a5a288b

## Đối chiếu bản chụp — phiên làm tiếp (/lam-viec tiep, 03.12)
- Nhánh viec/KHO-SUA-LOAT-2 · cây sạch · HEAD 35acbd90 · FETCH_HEAD 35acbd90 (bằng nhau — hook mở phiên đã kéo 48384910 → 35acbd90)
- git log --oneline -3:
  - 35acbd90 PHIEU: KHO-SUA-LOAT-2 — chu quan duyet ke hoach 48384910 (3 diem theo de xuat) — chat ban 45
  - 48384910 KHO-SUA-LOAT-2: ghi trang thai (unshallow, npm test xanh)
  - cd18468d KHO-SUA-LOAT-2: ke hoach (cho chu quan duyet) + trang thai

## Tiến độ
- Bước 3 xong: `ke_hoach.md` viết, agent phụ chỉ đọc soát 4 câu → đã sửa kế hoạch theo soát (bỏ tách `chinhTay`, dò `ma_gui` cả `kho_phieu` lẫn
  `kho_chot`, kiểm lý do ≤ 200 trong nhánh mới, thêm ca giao diện V3–V7, ca phải kèm `thay_doi` để đỏ trên gốc, T17 chỉ là ca K5).
- Chủ quán duyệt kế hoạch 03.12 08:10 (phiếu, commit 35acbd90) — 3 điểm theo đề xuất.
- Bước 4: `cong_cu/thu_KHOSUALOAT2.js` ĐỎ trên gốc (6 · 44; sau khi đổi bài: 7 · 43, cả cây gốc 6 · 44) → `bang_chung_do.txt`. Hai lần đổi bài là lỗi của BÀI
  (K2, truy nguyên trước): giá đặt trước phiếu nhận bị kéo về giá lô; đồng hồ giả đứng yên làm phiếu huỷ ở T11 cùng giây với mốc sau → 409 đúng luật gocCua.
- Bước 5: sửa `kiemKe.js` (chinhTayLoat), `duong.js` (PUT nhánh chinh_ton), `chung.js`, `SuaLoat.jsx`, `NguyenLieu.jsx`, `ChinhTonTay.jsx`, `kho.css`,
  bộ kiểm thêm bài; build `client/dist`. Bài 50 đạt · 0 hỏng.
- Bước 6: `npm test -- --day-du` → PASS 160 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có từ trước). Chụp `chup.js` 390 / 820 / 1.280: 8/8 kiểm hành vi đạt, tràn 0 px.

## Đột biến (cổng A17 / A18) — `python3 viec/KHO-SUA-LOAT-2/dot_bien.py` → 26 đột biến · BẮT 26 · SỐNG 0 · HỎNG 0 · LẠC 0
| Chỗ vá | Đột biến → ca bắt |
|---|---|
| `duong.js` nhánh `chinh_ton` | BV-CHINH-LOAT → T1 · VS-KHONG-GOI-SUA → T1 |
| quyền chỉnh tay ở đường | BV-QUYEN → T15 |
| lý do | BV-THIEU-LY-DO → T18 · VS-LY-DO-DAI → T18b |
| một giao dịch (lỗi ô thông tin rollback tồn) | VS-BO-LOI-SUA → T3 |
| 409 tồn đổi kèm id | BV-TON-DOI → T11 · VS-ID-409 → T11 |
| gọi gocCua (không chép công thức) | VS-CHEP-CHENH → T20 |
| ma_gui | BV-MA-GUI → T13 · VS-MA-GUI-PHIEU → T24 |
| dòng không chênh không vào phiếu | VS-KHONG-DOI → T8c |
| dòng trùng / số âm | BV-DONG-TRUNG → T21 · VS-SO-AM → T2 |
| màn: ô gõ theo quyền, số máy chủ dùng | BV-O-GO → V1a · VS-O-GO-KHONG-QUYEN → V1b · BV-MAY-GHI → V2 · VS-DA-DOI-CHU → V3 |
| màn: thân MỘT yêu cầu, nút tải lại | BV-THAN-TON → V5 · BV-TAI-LAI → V6 |
| chọn tất cả | VS-CHON-AN → B1c · BV-MOT-PHAN → B1a · BV-O-CHON-TAT-CA → V7 |
| sắp theo tên | VS-ZA → C1a · BV-MUI-TEN → C1b · BV-BO-MUI-TEN → C1c |

Tên đủ: BV-CHINH-LOAT, BV-QUYEN, BV-THIEU-LY-DO, VS-LY-DO-DAI, VS-BO-LOI-SUA, VS-KHONG-GOI-SUA, BV-TON-DOI, VS-ID-409, VS-CHEP-CHENH, BV-MA-GUI,
VS-MA-GUI-PHIEU, VS-KHONG-DOI, BV-DONG-TRUNG, VS-SO-AM, BV-O-GO, VS-O-GO-KHONG-QUYEN, BV-MAY-GHI, VS-DA-DOI-CHU, BV-THAN-TON, BV-TAI-LAI, VS-CHON-AN,
BV-MOT-PHAN, BV-O-CHON-TAT-CA, VS-ZA, BV-MUI-TEN, BV-BO-MUI-TEN.

- Hook dừng báo bộ kiểm ĐỎ (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1): kho nông (shallow), thiếu commit `cbbb809`. Đã `git fetch --unshallow`
  (chỉ tải lịch sử, không đổi file) → `npm test` PASS 155 · FAIL 0 · CẢNH BÁO 1.

## Phát hiện
- `QUYET_DINH_CHU_QUAN.md` dòng 403 (01.12) còn ghi "không sửa 'Đang có' trong bảng" — chủ quán đổi 03.12 07:22 (phiếu này). Chat ghi sổ lần sau.
