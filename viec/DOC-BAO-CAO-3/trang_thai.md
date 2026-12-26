# DOC-BAO-CAO-3 — trạng thái

## Bước 1 — đối chiếu bản chụp
Nhánh `viec/DOC-BAO-CAO-3`, cây sạch, HEAD = FETCH_HEAD = `56d1406` (không cần kéo).
```
56d1406 PHIEU: DOC-BAO-CAO-3 — cửa Chi Mai bản 3 (chat POS bàn 54)
4d8c9e7 Merge pull request #280 from pos-tuquyduong/viec/LICH-HO-2
af4c8e3 LICH-HO-2: hồ sơ — SỐ CA thu_DOCBAOCAO1 92 sau ghép main, chủ quán duyệt ảnh
```

## Ảnh hưởng (LUAT_XAY_APP mục 9)
ĐỔI:
- `server/chimai/tinh.js`: thêm bốn cửa vào `CUA`, thêm hàm thuần `goiChuaLay` (gọi `chiaGoi`, không viết phép chia thứ hai).
- `server/chimai/duLieu.js`: bốn hàm đọc mới; tách đoạn "chia tiền một dòng mua nhiều gói" của `goi()` thành hàm chung để `/giu-khach` dùng lại — `/goi` ra số y cũ.
- `HOP_DONG_CHI_MAI.md` lên bản 3; hai bài thử cũ đổi đúng các dòng danh sách cửa / số phiên bản (LUAT 6.7) và gieo thêm dữ liệu cho cửa mới; `kiem_tra_truoc_khi_giao.js` thêm một dòng chạy bài.

PHẢI GIỮ NGUYÊN: chín cửa bản 2 (tên, nghĩa, số, `ma`); `server/utils/doiSoat.js`, `giftCard.js`, `server/kenh/**`, `server/kho/**`, `server/routes/**`, `server/ho/**` (chỉ gọi hàm đã xuất);
không câu ghi nào; `duong.js`, `khoa.js`, `caiDat.js` không đổi (router và thẻ đọc `tinh.CUA`); `client/src` không đổi nên không dựng lại `client/dist`.

Nhánh `viec/*` khác: người gác chặn `git ls-remote` nên chưa tự rà được — theo phiếu, chỉ DONVI-1b gần vùng này (vế lọc hộ để ở một hàm nhỏ, dễ thay).

## Phát hiện
1. `GET /ket` không làm ở việc này: DONVI-1b đang tách két theo hộ (phiếu dặn).
2. Công cụ bộ nhớ của phiên bị người gác chặn ([CC-LA]) → không đọc / ghi ghi nhớ nào.
