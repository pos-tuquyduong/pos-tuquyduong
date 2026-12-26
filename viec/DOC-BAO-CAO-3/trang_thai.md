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

## Soát độc lập — lần 1: KHÔNG ĐẠT (bốn lỗi nhẹ ở hợp đồng và số đo; không lỗi tiền, không lộ dữ liệu, không ngoài Phạm vi)
Báo cáo của agent, rút các phần có kết luận (nguyên câu):
- L1 HOP_DONG_CHI_MAI.md:127 — chỉ sai màn đối chiếu (K1, K4): "Màn Đối soát không có ô đó. `giu_ho` chỉ hiện ở client/src/components/SoSach.jsx:39-43 … tức **Báo cáo › Sổ sách**. Con số thì đúng (cùng hàm `soSach`). Cùng khuôn: dòng 120 (câu bản 2 về `/vi`)."
- L2 HOP_DONG_CHI_MAI.md:33 — "số đo gần như không đo cửa mới" (K3): code mới 47.098 byte, code gốc 46.991 byte.
- L3 mục `/mon-bo` "Các lý do lệch đã biết" — thiếu món đổi kiểu kho, phiếu pha chế rất cũ `so_ra = null`; một gạch "phép kiểm vẫn khớp" nằm lẫn trong danh sách lệch (K1, K5).
- L4 HOP_DONG_CHI_MAI.md:30 — câu dặn kéo lại TỪ NGÀY ĐẦU chưa phủ các cửa phép kiểm tồn dùng (K4 tài liệu).
- K3 đạt (bài 3: gốc 4 đạt · 43 hỏng, vá 47/47, `--v2` 57/57 hạt 20261226; bài 1, bài 2 khớp bằng chứng; 4 đột biến chạy lại đều BẮT). K4 code đạt (6 / 6 câu con của `cauDongTienSo` đi qua `locHo`).
  K5 đạt (chín cửa bản 2 y hệt). Đường tiền đạt ("Không có công thức thứ hai. Lệch 0 đồng ở 56 lần so (tháng 12) và 40 lần so (ngẫu nhiên)"). P1 đạt. Đơn giản: gọn, đúng chỗ.
- NGHIỆM THU: 10/13 mục có bằng chứng · thiếu: đo cỡ kéo 7 ngày (L2) · chờ: `--day-du`, `cong.js chay`.
- NGHI NGỜ: (a) combo có phần giá 0 đồng trong đơn lấy gói; (b) `/giu-khach` gọi `soSach` chạy thêm câu két không dùng, chưa đo trên Turso.
- CHƯA SOÁT ĐƯỢC: xung đột với nhánh `viec/*` khác (chat xem lúc ghép, nhất là DONVI-1b); tốc độ và dữ liệu thật trên Turso.

Xử (vòng sửa 1, commit `a581578` và commit kế): L1 sửa cả hai dòng + tên ca G3 + thư; L2 phép đo nay lấy tuần CÓ dòng của từng cửa, thêm ca H8 "đủ 13 cửa ≥ 1 dòng" (đỏ trên gốc), số mới ≈ 52 KB;
L3 thêm hai lý do, tách gạch không phải lệch; L4 thêm câu dặn chung cho mọi phép kiểm "từ ngày đầu" + thư. Nghi ngờ (a): đã đọc `server/utils/combo.js` — phần chia nhỏ hơn 1 đồng bị chặn `COMBO_KHONG_HOP_LE`, nên không có dòng 0 đồng.
(b) giữ: dùng lại một hàm đúng hơn là viết câu thứ hai; ghi ở CHƯA KIỂM.
