# DOC-BAO-CAO-2 — trạng thái

## Bước 1 — đối chiếu bản chụp
Nhánh `viec/DOC-BAO-CAO-2`, cây sạch, HEAD = FETCH_HEAD = `f8d77c7` (không cần kéo).
```
f8d77c7 PHIEU: DOC-BAO-CAO-2 — cửa đọc Chi Mai bản 2 (chat bàn 53)
7a2ecb6 Merge pull request #277 from pos-tuquyduong/viec/OTP-QUAY-2
cfbebc4 OTP-QUAY-2: trang_thai — HEAD DA KIEM f4e7c1b9
```

## Ảnh hưởng (LUAT_XAY_APP mục 9)
ĐỔI:
- `server/chimai/tinh.js` (danh sách cửa + trường, bảng xếp loại dòng ví), `server/chimai/duLieu.js` (hai cửa mới, sáu trường mới).
- `server/utils/tienDaTra.js`: tách phần chia tiền thuần của `tienDaTraTheoDong` thành hàm riêng để đọc theo lô — kết quả y cũ.
- `server/utils/giaoHang.js`: xuất thêm `daChay`.
- `HOP_DONG_CHI_MAI.md` lên bản 2; `cong_cu/thu_DOCBAOCAO1.js` đổi đúng các dòng danh sách trường / cửa / số phiên bản (LUAT 6.7).

PHẢI GIỮ NGUYÊN: mọi trường v1 (tên, nghĩa, số) của bảy cửa; mọi nơi gọi `tienDaTraTheoDong` (đền bù ở `damages.js`; huỷ, hoàn, kết thúc gói qua `soTienHoan` / `soTienHoanGoi`); `doiSoatGiao`;
không câu ghi nào; `duong.js`, `khoa.js`, `caiDat.js` không đổi (router và thẻ đọc `tinh.CUA`); `client/src` không đổi nên không dựng lại `client/dist`.

Chưa rà được nhánh `viec/*` khác (người gác chặn `git ls-remote`) — theo phiếu: COMBO-1b, CONG-HO-1 không trùng file, trừ một dòng ở `kiem_tra_truoc_khi_giao.js`.

## Phát hiện
1. Phiếu mục 4 ghi "+ gift card đã bán chưa nhập"; đúng phải là TRỪ: tiền bán thẻ đã nằm trong `vao_that` từ ngày bán mà số dư ví chưa có. Bài thử và hợp đồng ghi theo dấu trừ.
2. Đơn đã XOÁ: dòng ví của nó không còn tìm được hộ của đơn → rơi về hộ ghi trên dòng ví, không có thì hộ 1 (y như `/vi` v1).
3. Huỷ đơn mua gói đã lấy một phần: quán giữ lại giá trị lượt đã lấy, nhưng số đó không nằm trong `doanh_thu` lẫn `/goi` (đơn mua rời doanh thu).
4. Huỷ MÃ gift card: đơn bán vẫn hoàn thành, tiền trả tay cho khách chỉ nằm ở sổ thẻ (`pos_gift_card.huy_luc`, `khach_tra`) → `vao_that` vẫn tính tiền bán thẻ đó. Phiếu không nói tới ca này; đã ghi vào
   hợp đồng "trừ tay lúc chốt". Muốn cửa tự trừ (ngày huỷ, hộ bán) thì chủ quán / chat quyết ở việc sau.
5. Lượt giao kiểu rất cũ (đường `/deliver`, đã bỏ) không có đơn → không suy được ngày giao, `/goi` không trả dòng `giao` cho lượt đó; gói kết thúc thì lượt đó vào `het_quyen` (ca L12, đã ghi hợp đồng).
6. Quầy hiện đang tạm ngưng gói (`GOI_TAM_DUNG`): `tien_goi` và `/goi` chỉ có số của gói bán từ trước.
7. Neo đột biến của hai việc cũ không còn khớp vì đoạn code được tách / thêm trường (ngoài Phạm vi, không sửa): `viec/DOC-BAO-CAO-1/dot_bien.py` VS-TRUONG-THUA (dòng trường `/vi`),
   `viec/CO-LY-1/dot_bien.py` chuỗi `SELECT id, product_id, product_code, co_ma, quantity,` (nay là hằng `COT_DONG`).
8. Công cụ bộ nhớ của phiên bị người gác chặn ([CC-LA]) → không đọc / ghi ghi nhớ nào.

## Đột biến — chỗ vá → tên (70/70 bị bắt, đối chứng xanh 69 · 0)
| Chỗ vá | Đột biến |
|---|---|
| `duLieu.js` `phaChe` | BV-PC-CUA · VS-PC-CHUA-DUYET · VS-PC-NGAY-LAM · VS-PC-MOI-LO-MOT-DONG · VS-PC-SO-RA-CA-PHIEU · BV-PC-KET-QUA · VS-PC-CA-DONG-RA · VS-PC-BO-MON-LAM-SAN |
| `duLieu.js` `doanhThu` — phí giao | VS-PHI-CHUA-CHAY · BV-PHI-HUY · VS-PHI-HUY-CHI-CHUYEN-DA-CHAY · VS-PHI-BO-DON-THU · BV-NGAY-CHI-PHI-GIAO |
| `duLieu.js` `doanhThu` — giảm sàn | BV-GIAM-SAN · VS-GIAM-SAN-DON-HUY |
| `duLieu.js` `donMuaGoi` + `tienDaTra.js` `chiaDaTra` — `tien_goi` | VS-TIEN-GOI-CA-THE · VS-TIEN-GOI-GIA-NIEM-YET · VS-TIEN-GOI-DON-HUY · VS-TIEN-GOI-THIEU-CO-MON · VS-TIEN-GOI-THIEU-SHIP · VS-TIEN-GOI-THIEU-LAM-TRON |
| `tinh.js` `chiaGoi`, `duLieu.js` `goi` | BV-GOI-CUA · VS-GOI-LAM-TRON-XUONG · VS-GOI-TINH-TUNG-LAN · VS-GOI-HO-BAN · BV-GOI-TRA-LAI · VS-GOI-LUON-TRA-LAI · BV-GOI-LUOT-MAT · VS-GOI-DEM-DON-LAY-HUY · VS-GOI-CHIA-DEU-LAM-TRON · VS-GOI-LUY-KE-TU-DAU-KHOANG · BV-GOI-LOC-KHOANG · VS-GOI-HOAN-KHONG-SO-GIO · BV-GOI-KEP-TONG-LUOT |
| `duLieu.js` `vi` — tiền thật, gift, hộ | VS-VI-CA-THUONG · VS-VI-CA-QUA · BV-VI-GIFT-BAN · VS-VI-GIFT-BO-CHUYEN-KHOAN · VS-VI-GIFT-DON-HUY · VS-VI-HO-GHI-TREN-DONG |
| `tinh.js` `XEP_LOAI_VI`, `HOAN_LA_VAO`, `tienThatVi` | VS-VI-GIFT-LUC-NHAP · BV-VI-HOAN-GOI · BV-VI-HUY-TIEN-MAT · BV-VI-HUY-CK · VS-VI-HOAN-LA-VAO · VS-VI-TRU-KHONG-DON · VS-VI-DIEU-CHINH · VS-VI-XOA-TAI-KHOAN · BV-VI-DEN-BU · BV-VI-TIEN-LE · BV-VI-TIEN-THUA · BV-VI-XEP-SOT-LOAI |
| `duLieu.js` lọc ngày từng câu đọc | VS-GIAO-BO-LOC-NGAY · VS-SAN-BO-LOC-NGAY · VS-TIEN-GOI-BO-CHAN-DEN · VS-PC-BO-CHAN-DEN · VS-VI-THAT-BO-LOC-NGAY · VS-GIFT-BO-LOC-NGAY |
| hộ NULL → hộ 1 | VS-HO-NULL-GIAO · VS-HO-NULL-SAN · VS-HO-NULL-GOI-MUA · VS-HO-NULL-LUOT-LAY · VS-HO-NULL-GIFT |
| hộ 2, phiếu rất cũ | VS-HO-MOT-SAN · VS-HO-MOT-GIFT · VS-HO-MOT-KET-THUC · VS-HO-MOT-LUOT-MAT · VS-PC-MON-NULL-THANH-0 |
| `HOP_DONG_CHI_MAI.md` | BV-HOP-DONG-BU-TRU · VS-HOP-DONG-NGUOC-DAU |

## Soát độc lập
### Lần 1 (HEAD f4f8fb4c) — nguyên văn
KHÔNG ĐẠT

Không thấy lỗi NẶNG: không sai đồng nào trong `phaChe` / `doanhThu` / `goi` / `vi`, không lộ dữ liệu cá nhân, không ra ngoài phạm vi. Chưa đạt vì ba lý do:
- một câu đối soát trong hợp đồng viết NGƯỢC DẤU;
- bài thử hở ở các vế tiền mà phiếu đòi "đột biến từng vế" (6 đột biến tôi tự viết đều SỐNG);
- `--day-du` và cổng chưa có kết quả.

Ba việc này đều sửa gọn, không cần đổi code tiền.

#### LỖI TÌM ĐƯỢC (đều do thay đổi này gây ra)

1. **HOP_DONG_CHI_MAI.md, mục "Số khớp POS", dòng "`/vi` bản 2: Σ vao_that − Σ ra_that … BẰNG … sau khi: trừ phần điều chỉnh tay … và dòng trừ không gắn đơn, trừ số dư bỏ khi khách xoá tài khoản, cộng tiền gift card…"** — sai dấu. K1 — NHẸ (tài liệu), nhưng BẮT BUỘC sửa vì Chi Mai sẽ viết phép kiểm theo câu này.
   - Thử bằng số của V16, đọc câu theo nghĩa thường: 375.790 − 7.000 − 3.000 − 50.000 + 100.000 = 415.790, khác 521.790.
   - Đúng phải là: 375.790 − 7.000 **+** 3.000 **+** 50.000 + 100.000 = 521.790.
   - Ca V16 viết đúng dấu; chỉ lời hợp đồng sai. C2 dò chữ nên không bắt được.
   - Sửa: "trừ phần điều chỉnh tay (cộng dương, giảm âm); CỘNG LẠI dòng trừ không gắn đơn và số dư bỏ khi xoá tài khoản; cộng gift đã bán chưa nhập". Nên kèm ví dụ số của V16.

2. **HOP_DONG_CHI_MAI.md, cùng dòng trên và mục "Bù trừ hai hộ"** — không nói gì về HUỶ MÃ gift card. K4 / K1 — NHẸ.
   - `giftCard.js` `huyThe`: đơn bán vẫn `completed`, tiền hoàn tay. Nên `vao_that` giữ mãi số tiền mà hộ bán đã trả lại khách, và "hộ thiếu" của hộ đó bị tính THIẾU đi đúng số ấy.
   - trang_thai Phát hiện 4 có ghi nhưng hợp đồng không ghi; hợp đồng chỉ nói "chưa nhập (kể cả thẻ hết hạn)".
   - Phát hiện 4 viết "không ghi trong POS" chỉ đúng một nửa: `pos_gift_card` có `huy_luc` và `khach_tra`, nên suy được ngày và số tiền. Trừ ra ở `vao_that` hay không là nghĩa tiền, để chủ quán / chat quyết. Tối thiểu phải ghi vào hợp đồng.

3. **cong_cu/thu_DOCBAOCAO2.js + viec/DOC-BAO-CAO-2/dot_bien.py** — các vế tiền sau không ca nào canh. K3 — NHẸ (code hiện đúng, nhưng phá đi thì bài vẫn xanh). Tôi chạy bằng chính khung `dot_bien.py`; cả 6 đều "bài xanh trọn":
   - `duLieu.js` `vi`, câu `gift`: bỏ `+ COALESCE(o.transfer_amount, 0)` → SỐNG. Mọi gift trong bài trả tiền mặt; gift trả chuyển khoản / QR không có ca nào.
   - `duLieu.js` `donMuaGoi`: bỏ `giam_mon_thuong` khỏi SELECT → SỐNG. Số tay cho đơn gói 300.000 + món 30.000 giảm 3.000 + ship 15.000: đúng 300.000, thiếu cột ra 297.272. Đây là hình đơn của MỌI đơn từ VOUCHER-2 tới nay; bài chỉ thử đơn cũ cờ 0.
   - `donMuaGoi`: bỏ `shipping_fee` → SỐNG.
   - `donMuaGoi`: bỏ `lam_tron` → SỐNG.
   - `duLieu.js` `goi`: bỏ phần giờ trong khoá `hoan.has(order|updated_at)`, chỉ so theo đơn → SỐNG. Không có ca "một đơn mua hai gói, gói A kết thúc CÓ hoàn, gói B kết thúc KHÔNG hoàn hôm khác", trong khi đó là lý do phải so giờ (ke_hoach §6).
   - `tinh.js` `chiaGoi`: `Math.min(den, tong)` → `den` → SỐNG. Phép phòng thủ chưa có ca.
   - Bỏ vế `t.ho_id` cũng sống ở bài 2, nhưng bộ đột biến của DOC-BAO-CAO-1 nhắm vế này ở ca E6c (`BV-NAP-TAY-HO`) → không tính là lỗ.

4. **HOP_DONG_CHI_MAI.md, mục "Kéo khi bấm" và mục "/goi"** — lời khuyên "lấy 7 ngày gần nhất" không đủ cho `/goi`. K4 — NHẸ.
   - Gói sống nhiều tuần. Huỷ đơn mua gói bán 20 ngày trước thì mọi dòng `giao` của 20 ngày đó biến mất, `tien_goi` ngày bán cũng mất. Chi Mai chỉ kéo 7 ngày nên giữ số cũ mãi.
   - Câu "Vì vậy phải THAY cả khoảng khi kéo lại" không cứu được, vì khoảng kéo không phủ tới. `/doanh-thu` v1 đã có sẵn kiểu này, nhưng `/goi` làm nó thành chuyện thường.
   - Sửa: thêm một câu khuyên định kỳ (vd mỗi tháng, hoặc trước khi chốt bù trừ) kéo lại từ đầu cho `/goi`, `/doanh-thu`, `/vi`.

5. **HOP_DONG_CHI_MAI.md mục "/goi" (và trang_thai Phát hiện 5)** — lượt giao kiểu cũ `/deliver` không có đơn. K1 — NHẸ.
   - Hợp đồng hứa "với MỖI gói Σ giao + tra_lai + het_quyen + phần chưa lấy = tien_goi". Với lượt kiểu này thì không: gói đã lấy hết sẽ thiếu hẳn phần đó.
   - Khi gói KẾT THÚC, `chiaGoi` đưa lượt đó vào `het_quyen` ngày kết thúc. Tôi thử tiền 100.000 / 7 lượt, đã trừ 3, sổ đơn có 1: ra het_quyen 2 lượt 28.572.
   - Phát hiện 5 chỉ nói "không trả dòng giao", không nói nó chạy sang `het_quyen`. Hợp đồng không có chữ nào.

6. **viec/DOC-BAO-CAO-2/trang_thai.md, mục Ảnh hưởng** — ghi "năm trường mới", thật ra SÁU: phi_giao_that, phi_huy_giao, giam_san, tien_goi, vao_that, ra_that. K1 — NHẸ.

7. **HOP_DONG_CHI_MAI.md mục "Bù trừ hai hộ"** — không nói gói chéo hộ (bán hộ 1, lấy hộ 2) có nằm trong công thức "Hộ thiếu" hay không. NHẸ. Theo code thì KHÔNG: lượt lấy tổng 0 đồng không có dòng ví. Phiếu xếp "gói mua hộ 1 lấy hộ 2" vào kịch bản hai hộ, nên cần một câu: phần này đọc ở `/goi`, dòng `giao` có `ho` ≠ `ho_ban`.

**Hiện trạng có sẵn, không tính lỗi việc này:**
- Đơn đã XOÁ làm dòng ví rơi về hộ 1 (Phát hiện 2, hợp đồng đã ghi).
- Nhiều neo đột biến của việc cũ đã hỏng từ trước.
- Tôi quét chuỗi trong mọi `viec/**/*.py`, so cây gốc với HEAD: việc này chỉ làm hỏng đúng hai neo (CO-LY-1, DOC-BAO-CAO-1). Phát hiện 7 đúng và đủ.

#### SOÁT THEO MỤC

**1. K3**
- Gốc: thu_2 ra 2 đạt · 50 hỏng, thu_1 ra 85 · 7. HEAD: thu_2 ra 52 · 0 (kèm `--v1` 59 · 0), thu_1 ra 92 · 0. Khớp bang_chung_do.txt.
- Tôi chạy lại trọn bộ đột biến: 46/46 BẮT, đối chứng xanh. Bài so số thật, marker suông không làm xanh được. Lỗ còn lại ở lỗi 3.

**2. K4**
- Nơi ghi `pos_balance_transactions`: 2 chỗ INSERT thật (`wallets.js` ghiVi; `orders.js` debt_payment, không tính là đúng). Mọi chỗ gọi `ghiVi` / `ghiHoan` tôi grep được đều rơi vào 11 loại đã xếp.
- Dòng `refund`: huỷ, xoá, duyệt hoàn cũ, hoàn có duyệt, kết thúc gói, ví mẹ. Cách trả xếp đúng; kể cả xếp lệch thì hiệu ra − vào của hộ không đổi, vì cùng hộ của đơn.
- `tienDaTraTheoDong`: 4 chỗ gọi (`tienDaTra.js` ×2, `damages.js` ×1, cộng chính nó). Chữ ký và kết quả giữ nguyên.
- Gói `cancelled`: 2 đường (`ketThucGoi`, huỷ đơn mua). Đường huỷ đơn mua bị loại vì đơn không còn tính doanh thu.
- `updated_at` của gói đã kết thúc không bị câu nào ghi lại: huỷ / xoá đơn lấy đều có `status != 'cancelled'`.
- Dòng PX `xuat`: 3 chỗ INSERT trong `kho/duLieu.js`, đều có `cho_mon_id`.

**3. K5** — bảy cửa v1 không đổi số. Dòng thêm: `/doanh-thu` 1, `/vi` 8, mọi số v1 của các dòng đó = 0.

**4. K1** — các lỗi 1, 2, 5, 6.

**5. Tiền**
- Chạy ngẫu nhiên 200.000 gói qua `chiaGoi`: 0 lần sai tổng, 0 lần `tra_lai` lệch công thức `soTienHoanGoi` (dòng mua một gói).
- Tự tính tay thấy đúng: ví có thưởng + tiền mặt rồi hoàn một phần; đền rồi huỷ; huỷ đơn mua gói đã lấy một lượt.
- Đơn nạp và gift không trộn được với món (`orders.js` chặn), nên phép kiểm D2 không thủng ở đó.

**6. P1** — `client/src` không đổi, không cần build. Thẻ Kết nối Chi Mai tự đọc `tinh.CUA`.

**8. Đơn giản** (gợi ý, không bắt buộc)
- `duLieu.js` `goi`: câu con `CUA_DON` chạy lại ở 4 chỗ. Đọc đơn trước rồi dùng `order_id IN (<id>)` cho ba câu sau thì ngắn và nhẹ hơn.
- `duLieu.js` `doanhThu` cuối hàm: bốn lần `moi.get(k)?.x ?? 0` thay được bằng `...{ phi_giao_that: 0, phi_huy_giao: 0, giam_san: 0, tien_goi: 0 }, ...moi.get(k)`, đặt trước `ma` / `ngay` / `ho`.
- `HO_VI` nhét sẵn ` AS ho` trong hằng, khác khuôn `HO` ngay trên.

#### NGHI NGỜ
- Đơn cũ còn nợ mua gói: `tien_goi` tính cả phần chưa thu, vì `chiaDaTra` không trừ `debt_amount`, trong khi hợp đồng gọi là "tiền khách đã trả". `doanh_thu` cũng gồm nợ nên hai số vẫn khớp nhau. Chưa biết máy thật có đơn nào như vậy.
- Kết thúc gói chọn "có hoàn" mà số hoàn = 0 (đơn đã đền hết): không có dòng ví → xếp `het_quyen`. Hợp lý, nhưng hợp đồng chưa nói.
- Hai gói cùng đơn kết thúc cùng một giây, một có hoàn một không → lẫn loại. Mới ghi ở ke_hoach, chưa ghi ở hợp đồng / Phát hiện. Rất hiếm.
- `so_ra` khi chưa điền kết quả thực = số chuẩn. Hợp đồng chỉ nói "đã cộng / trừ kết quả thực".

#### NGHIỆM THU: 14/17 mục có bằng chứng

| Mục | Bằng chứng |
|---|---|
| Việc 1 `/pha-che` | P1–P8 — có |
| Việc 2 phí giao = Đối soát | G1–G4 — có |
| Việc 2 `giam_san` + phép kiểm | D1, D2 (đủ các hình đơn phiếu kể) — có |
| Việc 2 `tien_goi` | D3–D5 — có (thiếu ca cờ 1 / ship / làm tròn, xem lỗi 3) |
| Việc 3 `/goi` | L0–L10, L6b — có |
| Việc 4 `/vi` + danh sách trắng | V0–V14 — có (thiếu gift chuyển khoản, xem lỗi 3) |
| Việc 4 khớp `giu_ho.tien_nap` | V15, V16 — có |
| Việc 5 mục "Bù trừ hai hộ" | hợp đồng + C2 — có (sửa theo lỗi 1, 2, 7) |
| PHIEN_BAN 2, nhật ký, khối máy đọc, `tinh.CUA` | F5, B1a — có |
| Đỏ trên gốc → xanh | tôi chạy lại, khớp — có |
| K5 bảy cửa v1 | `--v1` 7/7 — có |
| Kịch bản hai hộ, số tay | V1–V6, V17, L1, L2 — có |
| Không dữ liệu cá nhân, không giá vốn, không cửa ghi | C1, C3, P8 — có |
| Trần / trang / 366 ngày / nhật ký + đo cỡ 9 cửa | thu_1 92 · 0; tôi đo lại 46.771 byte, khớp "≈ 47 KB" — có |
| **Đột biến TỪNG VẾ** | **THIẾU** — 46/46 bắt, nhưng 6 vế ở lỗi 3 sống |
| **`npm test -- --day-du`** | **THIẾU** — chưa có kết quả trong trang_thai.md |
| **`node tu_chay/cong.js chay` ĐẠT** | **THIẾU** — chưa có kết quả trong trang_thai.md |

#### CHƯA SOÁT ĐƯỢC
- `--day-du`, giả lập quầy và cổng (đang chạy nền nên tôi không chạy lại).
- Dữ liệu thật trên Turso: số đơn cũ, lượt `/deliver`, dòng ví không gắn đơn, gift đã huỷ mã; và thời gian chạy khi kéo 366 ngày.
- Các nhánh `viec/*` đang mở song song.
- Soát bảo mật riêng mà phiếu đòi ("Soát bảo mật: có"): tôi chỉ thấy router, khoá, nhật ký không đổi và danh sách trắng còn hiệu lực; không thay cho `/soat-bao-mat`.

#### BÀI HỌC
- **KHOÁ:** hàm thuần nhận một "đơn" mà chỗ gọi tự liệt kê cột SELECT thì thiếu một cột là sai tiền im lặng. Mỗi cột cần một ca + một đột biến gỡ cột; hoặc xuất hằng cột đơn cạnh `COT_DONG` trong `tienDaTra.js` để chỗ gọi không tự kê.
- **KHOÁ:** số tiền cộng hai cột cách trả (tiền mặt + chuyển khoản) phải có ca cho TỪNG cột.
- **NGUYÊN TẮC:** câu đối soát trong hợp đồng phải kèm một ví dụ số lấy từ ca thử. Viết "trừ / cộng" mà không có số thì dễ ngược dấu, và bài dò chữ không bắt được.

### Vòng sửa 1
| Lỗi | Đã sửa |
|---|---|
| 1 ngược dấu | hợp đồng viết lại thành một phép tính + ví dụ số; ca V16b so ví dụ với số máy thật, đột biến VS-HOP-DONG-NGUOC-DAU |
| 2 huỷ mã gift | hợp đồng mục Bù trừ + Phát hiện 4; không đổi số (nghĩa tiền — chờ quyết) |
| 3 sáu vế chưa ai canh | ca D4b, L7b, L11, L12, V4b + 6 đột biến, đều bị bắt |
| 4 kéo 7 ngày | hợp đồng: mỗi tháng và trước khi chốt bù trừ kéo lại từ đầu |
| 5 lượt giao cũ | hợp đồng + Phát hiện 5 + ca L12 |
| 6 "năm trường" | sửa thành sáu |
| 7 gói chéo hộ | hợp đồng mục Bù trừ: không nằm trong công thức, đọc ở `/goi` |
| Nghi ngờ (4) | đã ghi cả bốn vào hợp đồng |

Gợi ý gọn code: không làm — đổi hình không đổi số, thêm rủi ro sau khi đã kiểm.

### Lần 2 (HEAD 9200eb99, agent mới — công cụ gọi lại agent cũ bị người gác chặn [CC-LA]) — nguyên văn
KHÔNG ĐẠT

Không có lỗi NẶNG. Tôi không tìm ra đồng nào sai trong `phaChe` / `doanhThu` / `goi` / `vi`, không lộ dữ liệu cá nhân, không ra ngoài phạm vi. Chưa đạt vì hai việc, cả hai sửa gọn và không đụng code tiền:
- Câu đối soát `/vi` vừa viết lại đã đúng dấu, nhưng sai SỐ khi ví có tiền thưởng.
- Nhiều vế tiền (lọc ngày, hộ NULL, hộ 2) phá đi mà cả hai bài vẫn xanh, trong khi phiếu đòi "đột biến từng vế".

#### LỖI TÌM ĐƯỢC (đều do thay đổi này)

1. **HOP_DONG_CHI_MAI.md:91-92** — thiếu chữ "phần tiền thật" — K1 + K3 — NHẸ, nhưng BẮT BUỘC sửa vì Chi Mai viết phép kiểm theo câu này.
   - Câu viết "+ điều chỉnh tay (`adjust`) − dòng trừ không gắn đơn − số dư bỏ khi khách xoá tài khoản". Ví có thưởng thì ba khoản này mang cả thưởng / quà: `wallets.js` `ghiVi` chia thưởng cho khoản trừ, `xoaTaiKhoan.js` `boGiaTri` bỏ cả ba ngăn. `giu_ho.tien_nap` (`doiSoat.js:363`) thì chỉ là tiền thật.
   - Tôi chạy thật bằng `ghiVi` + `DOC['/vi']` + `soSach`:
     - Nạp 100.000 được 110.000 → vào − ra = 100.000.
     - Chỉnh tay −11.000 → hợp đồng ra 89.000, máy ra **90.000**.
     - Xoá tài khoản bỏ số dư 99.000 → hợp đồng ra −10.000, máy ra **0**.
     - Lấy phần thật (−10.000, −90.000) thì khớp cả hai lần.
   - Phiếu mục 4 và ke_hoach §2 đều ghi "phần thật"; hợp đồng làm rơi mất. Ca V16 / V16b không bắt được vì ba khoản gieo đều không có thưởng.
   - Sửa: thêm "chỉ tính phần tiền thật, bỏ thưởng và quà" + một ca chỉnh giảm trên ví có thưởng.

2. **cong_cu/thu_DOCBAOCAO2.js + viec/DOC-BAO-CAO-2/dot_bien.py** — các vế sau SỐNG ở CẢ hai bài (58/0 và 92/0, có đối chứng) — K3 — NHẸ (code hiện đúng). Số dòng dưới đây là của `server/chimai/duLieu.js`.
   - **Bỏ lọc ngày** (đáng ngại nhất):
     - Bỏ hẳn: chuyến giao :110, giảm sàn :112, dòng ví tiền thật :189, đơn gift :192.
     - Bỏ chặn trên `den`: `/pha-che` :74, `tien_goi` :122.
     - Chỉ `/goi` có ca kéo hẹp (L9). Chi Mai kéo 7 ngày rồi THAY theo `ma`, nên lọt ngày cũ là ghi đè dòng cũ bằng dòng có `nap` / `doanh_thu` = 0.
     - Sửa: một ca kéo riêng một ngày cho mỗi cửa, so BẰNG phần ngày đó của lần kéo cả tháng.
   - **Đơn cũ hộ NULL → hộ 1**:
     - Bỏ `COALESCE` ở đơn mua gói :97, lượt lấy :147, chuyến giao :109, giảm sàn :111, gift :191 đều sống. V12 chỉ canh dòng ví.
     - Hai câu gói quan trọng nhất: gói đang tạm ngưng bán, nên gói thật có thể phần lớn thuộc đơn cũ chưa có hộ.
   - **Hộ 2**: thay hộ bằng số 1 ở gift bán (:191), giảm sàn (:111), hộ của `tra_lai` / `het_quyen` (`tinh.js:77-78`) đều sống. Không ca nào bán gift, có đơn sàn hay kết thúc gói ở hộ 2.

3. **HOP_DONG_CHI_MAI.md:73** — lượt giao kiểu cũ mới nói một nửa lỗi 5 của lần 1 — K1 — NHẸ.
   - Câu chỉ nói "gói còn dùng" và "gói kết thúc". Gói ĐÃ LẤY HẾT (`completed`) thì không ra dòng nào, kể cả `het_quyen`.
   - Tôi thử gói 70.000 / 7 lượt, đã trừ 7, sổ đơn có 4: `/goi` ra đúng một dòng `giao` 4 lượt 40.000, thiếu hẳn 30.000.
   - Sửa: "khi gói còn dùng **hoặc đã lấy hết** thì không có dòng nào".

4. **ke_hoach.md §4 và trang_thai.md mục Ảnh hưởng** — kể sai nơi gọi `tienDaTraTheoDong` — K1 — NHẸ.
   - Hai chỗ này kể cả `diemThat` ("điểm") và `doiSoat` ("đối soát").
   - `grep` ra chỉ ba chỗ gọi: `tienDaTra.js:91`, `:139`, `damages.js:216`. `diemThat.js:58-72` chỉ nhắc tên trong chú thích và có phép chia riêng; `doiSoat.js` không nhắc tới.

#### Trả lời từng câu

**1. Bảy lỗi lần 1**

| Lỗi | Kết quả |
|---|---|
| 1 dấu | Dấu đúng, ví dụ 435.790 đúng; còn sót độ lớn (lỗi 1 trên) |
| 2 huỷ mã gift | Hết |
| 3 sáu vế sống | Hết. Tôi chạy trọn bộ: 53/53 BẮT, đối chứng 58/0, cả sáu vế đều bị bắt (D4b ×3, L7b, L11, V4b) |
| 4 kéo từ đầu | Hết |
| 5 lượt cũ | Hết một nửa (lỗi 3 trên) |
| 6 "sáu trường" | Hết |
| 7 gói chéo hộ | Hết |

**2. Câu sửa mới**
- "Hộ thiếu của hộ bán thẻ CỘNG THÊM": đúng hướng. Bán 100.000 rồi trả lại 100.000: −100.000 + 100.000 = 0.
- Gói chéo hộ: đúng, lấy từ gói không có dòng ví.
- Hai gói cùng giây đều vào `tra_lai`: đúng code (`duLieu.js:150`, `:160`).
- Kết thúc chọn hoàn mà số hoàn = 0 → `het_quyen`: đúng (`packages.js` chỉ ghi ví khi `tong > 0`).

**3. Đường tiền**
- Đã đọc hoàn có duyệt, huỷ, xoá, đơn thử, kết thúc gói, xoá tài khoản, gift, ví người thân. Xếp loại đều nhất quán với sổ.
- `chiaDaTra` tách ra giữ nguyên phép tính so với gốc (đọc diff).

**5. Số ca** khớp hết với bang_chung_do.txt:

| Bài | Trên gốc | Trên HEAD |
|---|---|---|
| thu_2 | 2 đạt · 56 hỏng | 58/0; thêm `--v1` là 65/0 |
| thu_1 | 85 · 7 | 92 · 0 |

Danh sách ca đỏ cũng khớp. Đo lại cỡ kéo: 46.771 byte, nhật ký 58 byte.

**7. Đơn giản** (không bắt buộc)
- `duLieu.js:132` lặp bốn lần `moi.get(k)?.x ?? 0`.
- `CUA_DON` chạy lại ở bốn câu.
- Không chỗ nào đáng sửa ở vòng này.

#### NGHI NGỜ
- HOP_DONG:103 "đơn trả một phần bằng ví có thưởng mà được hoàn vào ví… `vao_that` nhỏ hơn": đúng cho hoàn CÓ DUYỆT. Với HUỶ đơn, phần ví được trả trước nên thưởng trừ vào `ra_that`, `vao_that` thường vẫn đủ tiền mặt / CK. Nên ghi rõ "hoàn có duyệt". Hiệu cộng dồn không sai.
- Dòng pha chế rất cũ `mon_id` NULL → `-` trong `ma`: hợp đồng hứa nhưng không ca nào canh (đột biến sống, hậu quả nhỏ).

#### NGHIỆM THU: 14/18 mục có bằng chứng · 1 thiếu một phần · 3 chờ phiên chính

| Mục | Bằng chứng |
|---|---|
| `/pha-che` | P1–P8 |
| Phí giao = Đối soát | G1–G4 |
| `giam_san` + phép kiểm Σ | D1, D2 |
| `tien_goi` | D3, D4, D4b, D5 |
| `/goi` | L0–L12, L6b, L7b |
| `/vi` + danh sách trắng | V0–V14, V4b, V7b, V12b |
| Khớp `giu_ho.tien_nap` | V15, V16 (lời hợp đồng còn lỗi 1) |
| Mục "Bù trừ hai hộ" | hợp đồng :97-112, C2 |
| PHIEN_BAN 2, nhật ký, khối máy đọc, `tinh.CUA` | F5, B1a |
| Đỏ trên gốc → xanh | chạy lại, khớp |
| K5 bảy cửa v1 | `--v1` 7/7; dòng thêm (1 và 10) có mọi số v1 = 0 |
| Kịch bản hai hộ, số tay | V1–V6, V17, L1, L2 |
| Không dữ liệu cá nhân, giá vốn, cửa ghi | C1, C3, P8, A9 |
| Trần, trang, 366 ngày, nhật ký, đo 9 cửa | thu_1 92/0, 46.771 byte |
| **Đột biến TỪNG VẾ** | **THIẾU một phần** — 53/53 bắt, nhưng các vế ở lỗi 2 sống |
| `npm test -- --day-du` | chờ phiên chính |
| `tu_chay/cong.js chay` | chờ phiên chính |
| Soát bảo mật | chờ phiên chính |

#### CHƯA SOÁT ĐƯỢC
- `--day-du`, giả lập, cổng, soát bảo mật.
- Dữ liệu thật trên Turso: tỉ lệ đơn gói hộ NULL, số lượt `/deliver` cũ, thời gian kéo 366 ngày.
- Nhánh `viec/*` khác.
- Bỏ tham số `ma` khi `tienDaTraTheoDong` gọi `chiaDaTra`, hoặc thiếu cột `gia_ct` / `flash_unit_price` trong `COT_DONG`: sống ở bài 2. Tôi chỉ đọc thấy `thu_P26c.js` và `thu_CT1b.js` có dữ liệu mã giảm một món / `gia_ct`, chưa chạy đột biến trên hai bài đó.

Cây kho vẫn sạch. File nháp ở `/tmp/claude-0/s/727293499282/scratchpad/soat2/`: `db2.py`, `db1.py` (đột biến lỗi 2), `vi2.js` (số lỗi 1 và 3).

#### BÀI HỌC
- **KHOÁ:** mỗi câu đọc có `tu` / `den` cần một ca kéo HẸP so bằng phần tương ứng của lần kéo rộng. Bài chỉ kéo cả tháng thì vế lọc ngày không bao giờ được canh.
- **KHOÁ:** quy tắc "NULL = hộ 1" phải có một ca cho TỪNG câu đọc, không phải một ca cho cả đợt.
- **NGUYÊN TẮC:** ví dụ số trong hợp đồng phải lấy từ dữ liệu có đủ mọi ngăn (thưởng, quà); số "sạch" che mất chữ thiếu trong câu.

### Vòng sửa 2
| Lỗi | Đã sửa |
|---|---|
| 1 phần tiền thật | hợp đồng ghi rõ + ví dụ số mới; dữ liệu V16 nay có giảm tay, trừ không đơn, xoá tài khoản đều trên ví có thưởng |
| 2 vế chưa ai canh | ca U1 (bốn cửa, kéo từng ngày) · U2–U4 hộ NULL · U5–U7 hộ 2 · L12 soi cả hộ; 15 đột biến, đều bị bắt |
| 3 gói đã lấy hết | hợp đồng |
| 4 nơi gọi | kế hoạch + mục Ảnh hưởng ghi đúng ba chỗ gọi |
| Nghi ngờ | hợp đồng ghi "hoàn có duyệt"; ca U8 + đột biến VS-PC-MON-NULL-THANH-0 |

## Soát bảo mật
Lần 1 (HEAD 9200eb99) — nguyên văn. Số lỗi trước lọc 0 · sau lọc 0. Vòng sửa 2 sau đó chỉ đổi bài thử, hợp đồng, hồ sơ việc — không đổi `server/`.

**No vulnerabilities found.** Không có lỗ hổng HIGH hoặc MEDIUM nào do thay đổi này thêm vào, nên bước lọc báo nhầm không có gì để lọc.

Cách soát: chỉ đọc code. Tôi không chạy bài thử, đột biến hay máy chủ. Đọc trọn diff của `server/`, `kiem_tra_truoc_khi_giao.js`, `HOP_DONG_CHI_MAI.md` và `cong_cu/thu_DOCBAOCAO1.js`. Đọc trọn `duong.js`, `khoa.js`, `caiDat.js`, `duLieu.js`, `tinh.js`. Với `cong_cu/thu_DOCBAOCAO2.js` và `viec/DOC-BAO-CAO-2/*`: đọc gần hết phần dữ liệu gieo của bài thử, danh sách đột biến và bằng chứng đỏ; phần còn lại, gồm `ke_hoach.md`, `phieu.md`, `trang_thai.md`, chỉ quét bằng grep.

#### Đã kiểm

**1. Hai cửa mới có qua đúng khoá, trần lượt, kiểm ngày, danh sách trắng như bảy cửa cũ không? — Có.**
- Chỉ có một router xử lý chung, và `server/chimai/duong.js` không đổi trong nhánh này. Thứ tự ở `duong.js:31-54`:
  - trần lượt theo IP (dòng 32)
  - chỉ GET và tên cửa so bằng với `T.CUA`, còn lại 404 (33-34)
  - khoá Bearer (36-38)
  - `trang` (39-40)
  - `tu`/`den` (42-45)
  - đọc rồi ghi nhật ký (46-47)
  - lọc trường (48)
- `/pha-che` (`server/chimai/tinh.js:11`) và `/goi` (`tinh.js:17`) đều có `ngay: true`, nên bắt buộc qua kiểm ngày. Không cửa mới nào có đường riêng né khoá.
- Khoá: băm SHA-256, so bằng `timingSafeEqual`, chỉ nhận khoá chưa thu hồi (`server/chimai/khoa.js:41-47`). Không đổi.
- Chỗ gắn không đổi: `server/index.js:70-71`, trước `cors` chung, nên không có tiêu đề CORS.
- `theoTruong` (`tinh.js:35-38`) chỉ trả các trường khai trong `CUA`. Cột thừa của câu SQL không ra ngoài.

**2. Giá trị nào từ yêu cầu đi vào SQL mà không qua tham số? — Không có.**
- `tu`, `den`: `khoangNgay` (`server/kho/haoHut.js:131-139`) kiểm `^\d{4}-\d{2}-\d{2}$` và so `===` với chuỗi ngày dựng lại. Mảng hoặc đối tượng từ `?tu[]=` bị loại vì khác kiểu. Sau đó mọi câu mới đều gắn bằng `?`:
  - `/pha-che`: `server/chimai/duLieu.js:74-75`
  - bốn số mới của `/doanh-thu`: `duLieu.js:109-112`, `122`
  - `donMuaGoi`: `duLieu.js:96-98`
  - `/goi`: `duLieu.js:142-150`
  - `/vi`: `duLieu.js:187-192`
- `trang`: `^[1-9]\d{0,5}$` (`tinh.js:26`), chỉ dùng để cắt mảng trong bộ nhớ (`tinh.js:29-32`), không vào SQL.
- Tên cửa: phải khớp danh sách cố định trước khi tra `DOC[cua.cua]` (`duong.js:33`, `46`).
- Các đoạn `${…}` trong SQL đều là hằng của code: `DA_DUYET`, `HO`, `HO_VI`, `DT`, `DK_TONG_DON`, `ID_THE_TU`, `CUA_DON`, `COT_DONG`, `sqlDonGift('o')`, `dieuKienLayTuGoi('g.id')`. Danh sách loại ví sinh dấu `?` từ khoá của hằng `XEP_LOAI_VI` (`duLieu.js:186-189`). Tham số `dk` của `donMuaGoi` chỉ được gọi với hai chuỗi cố định (dòng 122, 145).

**3. Câu trả lời có lộ SĐT, tên khách, địa chỉ, từng đơn, giá vốn, khoá không? — Không.**
- `/pha-che` (`duLieu.js:69-78`):
  - `ma` ghép từ id phiếu kho, id món, id nguyên liệu.
  - `so_phieu` là số phiếu kho do máy sinh (`server/kho/duLieu.js:164-167`), không phải mã đơn bán.
  - `mon` là tên sản phẩm trong `pos_products`.
  - Câu SQL không đọc `don_gia`, `ghi_chu`, người tạo hay người duyệt.
- `/goi` (`duLieu.js:141-169`): `order_id`, id gói và giờ hoàn chỉ dùng trong bộ nhớ. Kết quả gom theo ngày × hộ × hộ bán × loại, `ma` cũng chỉ gồm bốn phần đó. Câu SQL không đọc `customer_phone`.
- `/doanh-thu`: câu đọc `pos_giao_chuyen` chỉ lấy ngày, hộ, hai mốc giờ và hai khoản phí (`duLieu.js:109-110`), không lấy tên, SĐT, địa chỉ người nhận. Kết quả gom theo ngày × hộ.
- `/vi`: gom theo ngày × hộ. `payment_method` và loại dòng ví chỉ dùng để xếp loại, không trả ra (`duLieu.js:187-202`).
- Thông báo lỗi: câu chữ cố định kèm mã. Lỗi nội bộ chỉ ghi `req.path` và `e.message` ở log máy chủ, bên ngoài nhận câu chung (`duong.js:50-52`). Nhánh 503 trả `err.message` chỉ khi mã là `KHO_MAT_KET_NOI` (`server/database.js:1572-1576`). Không ghi khoá hay tiêu đề Authorization.

**4. Hàm dùng chung bị đụng**
- `server/utils/tienDaTra.js:17-29`: chỉ tách phần tính thuần thành `chiaDaTra`. Đường cũ vẫn tự tra dòng đơn và mã giảm từ CSDL. Cột đọc giữ nguyên, tham số `chanTren` giữ nguyên nghĩa. Không tin thêm số nào từ máy khách.
- `server/utils/giaoHang.js:952`: chỉ xuất thêm vị từ có sẵn `daChay` (dòng 56).
- Không có câu ghi mới. Ghi duy nhất của cửa vẫn là dòng nhật ký có tham số (`khoa.js:50-52`).

**5. Bài thử / đột biến có ghi khoá thật không? — Không.**
- Quét `cong_cu/thu_DOCBAOCAO1.js`, `cong_cu/thu_DOCBAOCAO2.js`, `viec/DOC-BAO-CAO-2/*`, `HOP_DONG_CHI_MAI.md`: không có chuỗi khoá `cmk_…`, JWT hay địa chỉ Turso.
- Khoá ký JWT của `thu_DOCBAOCAO2.js` sinh ngẫu nhiên mỗi lần chạy, kho là file tạm. PIN `2468` và các SĐT `0912345678`, `0937…` là dữ liệu thử.
- Dòng thêm ở `kiem_tra_truoc_khi_giao.js` chỉ gọi bài thử mới với môi trường sạch `MT_SACH`, không nới phép nào.

**Giới hạn:** chưa kiểm bằng yêu cầu HTTP thật. Các ca khoá, trần lượt và không lộ dữ liệu cá nhân (A8, B1, B2, C1) có trong bài thử, nhưng tôi chỉ đọc chúng, không tự chạy lại.

SOÁT BẢO MẬT: ĐẠT

## Soát độc lập — lần 3 (HEAD 4d049072) — nguyên văn
ĐẠT

(Soát trên HEAD 4d049072, cây sạch, đã push. Còn 2 bước của phiên chính: `--day-du` và cổng.)

LỖI TÌM ĐƯỢC: không còn lỗi phải sửa. Không thấy sai số tiền, lộ thông tin hay ra ngoài phạm vi. Từ 9200eb99 tới HEAD, `server/` và `client/` không đổi.

**1. Bốn lỗi + hai nghi ngờ của lần 2: hết cả**

| Mục lần 2 | Bằng chứng |
|---|---|
| Lỗi 1: "phần tiền thật" | HOP_DONG_CHI_MAI.md:90-93 đã ghi "mọi khoản CHỈ tính phần tiền thật". Dữ liệu V16 giờ có giảm tay, trừ không gắn đơn và xoá tài khoản trên ví có thưởng. |
| Lỗi 2: các vế SỐNG | 15 đột biến mới đều BẮT. Tôi chạy trọn bộ: 69/69, đối chứng 69 · 0. |
| Lỗi 3: gói đã lấy hết | Dòng 73 đúng code: `chiaGoi` chỉ thêm `het_quyen` khi có `het`. |
| Lỗi 4: nơi gọi `tienDaTraTheoDong` | grep ra đúng `tienDaTra.js:91`, `:139`, `damages.js:216`, khớp kế hoạch và trang_thai. |
| Nghi ngờ: hoàn có duyệt | Dòng 103, đúng `viKhach.js` `phanKhiHoan`. |
| Nghi ngờ: `mon_id` NULL | Ca U8 + VS-PC-MON-NULL-THANH-0. |

**2. Số tay, tôi cộng lại từ dữ liệu gieo**
- V15: vào 995.085, ra 128.295 → 866.790.
- Điều chỉnh tay: 7.000 − 2.000 = 5.000. Trừ không gắn đơn: 3.300 bỏ thưởng 300 = 3.000.
- Xoá tài khoản: 50.000 + 100.000 = 150.000.
- Gift chưa nhập: 100.000 + 50.000 + 40.000 + 35.000 = 225.000.
- Kết quả 493.790, bằng `giu_ho.tien_nap` máy tính.
- L8 = 1.739.501 và V17 (42.495 / −674.285) cũng đúng, khớp lý do ghi cạnh ca.

**3. K5:** `--v1` đạt 7/7. Dòng cũ còn đủ, đúng từng trường. Dòng thêm: `/doanh-thu` 1, `/vi` 13, mọi số v1 của chúng = 0.

**4. K1:** không thấy câu nào sai code trong các phần đã đối chiếu (hợp đồng, trang_thai, ke_hoach, chú thích `server/chimai`). Bảng đột biến trong trang_thai khớp đúng 69 tên của script.

**5. Số ca khớp bang_chung_do.txt**

| Bài | Trên gốc | Trên HEAD |
|---|---|---|
| thu_DOCBAOCAO2 | 2 đạt · 67 hỏng · 69 ca | 69 · 0; thêm `--v1` là 76 · 0 |
| thu_DOCBAOCAO1 | 85 · 7 | 92 · 0 |

Danh sách ca đỏ cũng khớp. Cỡ một lần kéo đo lại: 46.777 byte (hợp đồng ghi ≈ 47 KB).

NGHI NGỜ (gợi ý, không bắt buộc):
- **cong_cu/thu_DOCBAOCAO2.js:350-353 — K3, NHẸ.** Chưa có ca "chuyến CHƯA chạy mà có phí huỷ".
  - Phí huỷ chỉ được gieo trên chuyến đã chạy. Tôi đổi `duLieu.js` thành chỉ cộng `phi_huy` khi `daChay` thì cả bài vẫn xanh.
  - Code hiện đúng, cùng phép với `giaoHang.js:940`. Nhưng huỷ trước khi lấy hàng có lẽ là ca hay gặp nhất của phí huỷ.
  - Khoá rẻ: thêm `huy: …` vào chuyến `tim_xe` dòng 351, sửa số G1, thêm một đột biến.
- **HOP_DONG_CHI_MAI.md:103** chỉ nói hoàn có duyệt. Đền bù trên đơn trả bằng ví có thưởng cũng làm `vao_that` nhỏ hơn số đền (`wallets.js:128-133` chia thưởng cho cả `compensation`). Câu "cả hai đã BỎ tiền thưởng" ngay trên vẫn đúng; thêm mấy chữ "và đền bù" thì rõ hơn.
- Trong 14 đột biến tôi tự viết, 11 bị bắt. Ngoài vế phí huỷ, hai vế nữa sống ở bài 2 nhưng không phải lỗ:
  - Bỏ `t.ho_id` trong `HO_VI`: bộ DOC-BAO-CAO-1 đã có `BV-NAP-TAY-HO` nhắm ca E6c (tôi không chạy lại bộ đó).
  - Bỏ `DK_TONG_DON` ở `giam_san`: tương đương, vì đơn thử luôn là `cancelled` nên đã bị vế tính doanh thu loại.

NGHIỆM THU: 16/18 mục có bằng chứng · 2 mục chờ phiên chính

| Mục | Bằng chứng |
|---|---|
| 1. `/pha-che` | P1–P8, U1, U8 |
| 2. Phí giao = Đối soát | G1–G4 (28 ngày), U1, U2 |
| 3. `giam_san` + phép kiểm Σ | D1, D2, U2, U5 |
| 4. `tien_goi` | D3, D4, D4b, D5, U2, U5 |
| 5. `/goi` | L0–L12, L6b, L7b, U1, U3, U7 |
| 6. `/vi` + danh sách trắng | V0–V14, V4b, V7b, V12b, U1, U4, U6 |
| 7. Khớp `giu_ho.tien_nap` | V15, V16, V16b |
| 8. Mục "Bù trừ hai hộ" | hợp đồng mục Bù trừ, C2, V17 |
| 9. PHIEN_BAN 2, nhật ký, khối máy đọc, `tinh.CUA` | F5, B1a, C2 |
| 10. Đỏ trên gốc → xanh | tôi chạy lại, khớp |
| 11. Đột biến VS- / BV- có đối chứng | 69/69, đối chứng xanh |
| 12. K5 bảy cửa v1 | `--v1` 7/7 |
| 13. Kịch bản hai hộ, số tay | V1–V6, V17, L1, L2 |
| 14. Không dữ liệu cá nhân, giá vốn, cửa ghi | C1, C3, P8 |
| 15. Trần, trang, 366 ngày, nhật ký, đo 9 cửa | thu_1 92 · 0; 46.777 byte |
| 16. Soát bảo mật | trang_thai: ĐẠT ở 9200eb99; `server/` không đổi từ đó |
| 17. `npm test -- --day-du` | chờ phiên chính |
| 18. `tu_chay/cong.js chay` | chờ phiên chính |

CHƯA SOÁT ĐƯỢC:
- `--day-du`, giả lập quầy và cổng.
- Dữ liệu thật trên Turso: đơn gói chưa có hộ, lượt `/deliver` cũ, gift đã huỷ mã, thời gian kéo 366 ngày.
- Các nhánh `viec/*` đang mở song song.

BÀI HỌC:
- **KHOÁ:** hai số cạnh nhau mà điều kiện khác nhau (phí thật cần "đã chạy", phí huỷ thì không) phải có một dòng dữ liệu tách được hai điều kiện: chuyến chưa chạy nhưng có phí huỷ.
- **NGUYÊN TẮC:** ví dụ số trong hợp đồng lấy từ dữ liệu có đủ mọi ngăn (thưởng, quà) và được bài thử so trực tiếp (V16b). Cách này đã bịt được lỗi của cả hai lần soát trước.

Sau lần 3 (không đổi `server/`, không đổi số ca): làm hai gợi ý — chuyến chưa chạy bị phạt huỷ 2.000 (ca G1, đột biến VS-PHI-HUY-CHI-CHUYEN-DA-CHAY, bộ đột biến nay 70/70) và hợp đồng thêm "và đền bù".

## Bài học
**KHOÁ** (đã làm trong bài thử của việc này)
1. Mỗi câu đọc có `tu` / `den` cần ca kéo HẸP so bằng phần tương ứng của lần kéo rộng — U1. Đã gây: bỏ lọc ngày ở bốn câu mà bài vẫn xanh.
2. "Chưa ghi hộ = hộ 1" cần một ca cho TỪNG câu đọc; số theo hộ cần một ca ở hộ 2 — U2–U7.
3. Hàm thuần nhận một "đơn" mà chỗ gọi tự kê cột SELECT: mỗi cột tiền một ca + một đột biến gỡ cột — D4b, V4b.
4. Câu đối soát trong hợp đồng kèm ví dụ số, bài thử so ví dụ với số máy tính ra — V16b.
5. Hai số cạnh nhau có điều kiện khác nhau: cần dòng dữ liệu tách được hai điều kiện — G1.

**NGUYÊN TẮC** (đề xuất cho `KHUON_LOI.md`, ngoài Phạm vi, chưa làm)
1. K3 · Cửa / báo cáo đọc theo khoảng ngày: bài thử chỉ kéo một khoảng rộng thì vế lọc ngày, hộ NULL, hộ 2 không được canh. Chặn: kéo từng ngày so với kéo rộng; mỗi câu đọc một dòng hộ NULL và một dòng hộ 2.
2. K1 · Câu "A = B trừ X cộng Y" trong hợp đồng: đã gây ngược dấu (soát lần 1), rồi thiếu chữ "phần tiền thật" (lần 2) vì số ví dụ không có thưởng. Chặn: viết thành phép tính kèm số thật, dữ liệu có đủ mọi ngăn, bài thử so chuỗi.

**BỎ**
- 3 bài đỏ ở `npm test` lần đầu (BH-2, SAOLUU-DEM-1, ND-API-1): kho nông thiếu lịch sử; `git fetch -q --unshallow origin viec/DOC-BAO-CAO-2` là hết. Đã có cách trong skill bước 1.3.
- Lệnh bị người gác chặn: heredoc sửa file, `sed -i`, lệnh ghép, `pgrep`, chạy bài thử có chữ bí mật khi chưa commit, script đọc nhật ký phiên, SendMessage — đều có lý do rõ, đã đổi cách làm.
- Dừng ba lượt bộ kiểm đang chạy vì phải sửa bài thử giữa chừng: chạy cổng sau khi soát xong thì đỡ chờ.

## Báo cáo
VIỆC:        DOC-BAO-CAO-2 — cửa đọc Chi Mai bản 2 (chỉ đọc)
ĐÃ SỬA:      `server/chimai/tinh.js` — danh sách cửa + trường, bảng xếp loại dòng ví `XEP_LOAI_VI`, `tienThatVi`, phép chia gói `chiaGoi`
             `server/chimai/duLieu.js` — cửa `phaChe`, `goi`; `doanhThu` thêm bốn số; `vi` thêm `vao_that`, `ra_that`
             `server/utils/tienDaTra.js` — tách `chiaDaTra` (kết quả không đổi) · `server/utils/giaoHang.js` — xuất `daChay`
             `HOP_DONG_CHI_MAI.md` bản 2, mục "Bù trừ hai hộ" · `kiem_tra_truoc_khi_giao.js` thêm một dòng chạy bài
BÀI THỬ:     thu_DOCBAOCAO2.js trên bản chưa vá → ĐỎ 67 / 69; sau khi vá → 69 đạt · 0 hỏng (thêm `--v1`: 76 · 0)
             thu_DOCBAOCAO1.js trên bản chưa vá → ĐỎ 7 / 92; sau khi vá → 92 đạt · 0 hỏng · đột biến 70/70, đối chứng xanh
ĐÃ RÀ K4:    `grep "tienDaTraTheoDong("` trong `server/` → 3 chỗ gọi, chữ ký giữ nguyên · nơi ghi `pos_balance_transactions` → 2 chỗ INSERT, 11 loại dòng đều đã xếp
             KHÔNG đổi: bảy cửa bản 1 (so từng dòng), khoá, trần lượt, nhật ký, màn Cài đặt, `client/`, cấu trúc CSDL, mọi đường ghi tiền
CHƯA KIỂM:   dữ liệu thật trên Turso (đơn gói chưa có hộ, lượt giao kiểu cũ, gift đã huỷ mã) và thời gian kéo 366 ngày trên máy thật
             app Chi Mai đọc bản 2; các nhánh `viec/*` đang mở song song (người gác chặn `git ls-remote`)
             phép so bảy cửa cũ (`--v1`) cần cây code gốc nên không nằm trong `npm test` — đã chạy tay
             đột biến gỡ `t.ho_id` nằm ở bộ của DOC-BAO-CAO-1, không chạy lại
GIT:         xem `git log --oneline -2` ở câu trả lời
BÀI HỌC:     KHOÁ 5 · NGUYÊN TẮC 2 (đề xuất) · BỎ 3

### Đếm nghiệm thu
| Mục của phiếu | Bằng chứng |
|---|---|
| Đỏ trên gốc → xanh | `bang_chung_do.txt` |
| Đột biến VS- + BV- từng vế, có đối chứng | `dot_bien.py` 70/70 |
| K5 bảy cửa v1 y nguyên | `--v1` 7/7; V13; số tay cũ của thu_DOCBAOCAO1.js |
| Kịch bản hai hộ, số tay | V1–V6, L1, L2, V17 |
| `/pha-che` khớp `/tieu-hao`, không giá vốn | P1–P8, U1, U8 |
| `/doanh-thu` bốn số mới, phép kiểm | G1–G4, D1–D5, D4b, U2, U5 |
| `/goi` đủ từng đồng, đơn mua huỷ | L0–L12, L6b, L7b, U3, U7 |
| `/vi`, danh sách trắng, khớp giữ hộ | V0–V16b, U4, U6 |
| Không SĐT, tên khách, từng đơn | C1, C3 |
| Trần, trang, 366 ngày, nhật ký | thu_DOCBAOCAO1.js A–H |
| Đo cỡ một lần kéo 7 ngày đủ 9 cửa | 46.771 byte JSON, nhật ký ≈ 58 byte |
| Soát bảo mật | ĐẠT, 0 lỗi |
| `npm test -- --day-du`, cổng `chay` | mục dưới |

## Cổng (HEAD 05bec113, cây sạch)
· A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 1066 s / trần 1800 s
✓ CỔNG CHẠY ĐẠT

HEAD máy kiểm trước khi chat ghép: 05bec113

## Chat POS bàn 53 — soát + ghép main b605c1f4 (26.12)
- Chat đọc lại toàn bộ thay đổi máy chủ và hợp đồng: chỉ SELECT, trường bản 1 giữ nguyên; tienDaTraTheoDong chỉ tách hàm thuần. Ghép main không xung đột, client/dist không đổi.
- Chạy lại trên bản ghép, 0 hỏng: DOCBAOCAO2 69 · DOCBAOCAO1 92 · CONGHO1 · TINGEE1 · DONVI1a · HOANTIEN2 · GIAO1 · NAP1 · HOPDONG_KH.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 0522bfe7
