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
3. Món pha tại chỗ có thành phần là món làm sẵn (vd trà pha từ gói định lượng): bán một ly, POS trừ NGUYÊN LIỆU THÔ của thành phần, KHÔNG trừ lô món làm sẵn (`server/kho/banHang.js` `canCuaItems` gọi `trienKhai`
   không có lô; ca Q1, Q3). Mà lúc làm sẵn đã xuất nguyên liệu một lần → trừ hai lần tới khi kiểm kê. Trái quyết định 28.11 KHO-GON-2 trong `QUYET_DINH_CHU_QUAN.md` ("pha từ gói chỉ trừ gói").
   Ngoài Phạm vi việc này, không sửa; hợp đồng và thư Chi Mai đã ghi cảnh báo. Đề xuất chat mở việc riêng.
4. Huỷ MÃ gift card rồi trả tiền mặt lại khách: không vào sổ két (Đối soát cũng không) — đã ghi trong hợp đồng, phải trừ tay.

## Chỗ vá → đột biến (`viec/DOC-BAO-CAO-3/dot_bien.py`, đối chứng xanh)
| Chỗ vá | Đột biến |
|---|---|
| `tien`, `locHo` | BV-TIEN-CUA · VS-TIEN-HO-DANG-BAN · VS-TIEN-HOAN-VE-HO-MOT · VS-TIEN-THU-NO-VE-HO-MOT · VS-TIEN-NAP-TAY-VE-HO-MOT · BV-TIEN-HO-NULL · VS-TIEN-DON-XOA-ROI-MAT · VS-TIEN-CHI-HO-MOT · VS-TIEN-THIEU-CACH-CK · VS-TIEN-DON-NAP-O-BAN · VS-TIEN-CHI-GIFT-LA-NAP · VS-TIEN-HOAN-DON-NAP-LA-NAP · VS-TIEN-BO-DONG-CHI-RA · VS-TIEN-DONG-RONG · VS-TIEN-RONG-CONG-TRA-RA · VS-TIEN-BO-CHAN-DEN |
| `sanVe` | BV-SAN-VE-CUA · VS-SAN-VE-TUAN-DEN · VS-SAN-VE-BO-SO-0 · VS-SAN-VE-MA-KHONG-KENH · VS-SAN-VE-BO-KHOANG |
| `giuKhach`, `chiaTienGoi`, `goiChuaLay` | BV-GIU-CUA · VS-GIU-NGAY-UTC · VS-GIU-TIEN-CA-THUONG · VS-GIU-GIFT-VAO-TK · VS-GIU-GIFT-CA-THE-DA-NHAP · VS-GIU-GOI-DA-KET-THUC · VS-GIU-GOI-THIEU-GOI-CUNG-DON · VS-GIU-GOI-DON-HUY · VS-GIU-GOI-DON-GIA · VS-GIU-GOI-KHONG-KEP |
| `monBo` | BV-MON-BO-CUA · VS-MON-BO-SOT-DO-VO · VS-MON-BO-GOP-KHAC · VS-MON-BO-CA-PHIEU-XUAT · VS-MON-BO-CA-BAN · BV-MON-BO-DO-PHA-BO · VS-MON-BO-SOT-NULL · VS-MON-BO-LAM-LAI-LA-KHAC · VS-MON-BO-DAU-NGUOC · VS-MON-BO-TRI-TUYET-DOI · VS-MON-BO-NGAY-XIN · VS-MON-BO-CHUA-DUYET · VS-MON-BO-BO-CHAN-DEN |
| câu trả lời Chi Mai, hợp đồng | VS-CONG-THUC-NUA-LUONG · BV-HOP-DONG-TIEN · BV-HOP-DONG-DEM-HAI-LAN |

Lần đầu 46/47: VS-GIU-GOI-THIEU-GOI-CUNG-DON SỐNG vì số của ca G5 bị làm tròn che (K3) → đổi 100.001 thành 100.003, chạy lại BẮT.
