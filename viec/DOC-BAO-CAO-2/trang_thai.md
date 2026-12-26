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

PHẢI GIỮ NGUYÊN: mọi trường v1 (tên, nghĩa, số) của bảy cửa; mọi nơi gọi `tienDaTraTheoDong` (đền bù, huỷ, hoàn, điểm, đối soát, kết thúc gói); `doiSoatGiao`;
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

## Đột biến — chỗ vá → tên (53/53 bị bắt, đối chứng xanh 58 · 0)
| Chỗ vá | Đột biến |
|---|---|
| `duLieu.js` `phaChe` | BV-PC-CUA · VS-PC-CHUA-DUYET · VS-PC-NGAY-LAM · VS-PC-MOI-LO-MOT-DONG · VS-PC-SO-RA-CA-PHIEU · BV-PC-KET-QUA · VS-PC-CA-DONG-RA · VS-PC-BO-MON-LAM-SAN |
| `duLieu.js` `doanhThu` — phí giao | VS-PHI-CHUA-CHAY · BV-PHI-HUY · VS-PHI-BO-DON-THU · BV-NGAY-CHI-PHI-GIAO |
| `duLieu.js` `doanhThu` — giảm sàn | BV-GIAM-SAN · VS-GIAM-SAN-DON-HUY |
| `duLieu.js` `donMuaGoi` + `tienDaTra.js` `chiaDaTra` — `tien_goi` | VS-TIEN-GOI-CA-THE · VS-TIEN-GOI-GIA-NIEM-YET · VS-TIEN-GOI-DON-HUY · VS-TIEN-GOI-THIEU-CO-MON · VS-TIEN-GOI-THIEU-SHIP · VS-TIEN-GOI-THIEU-LAM-TRON |
| `tinh.js` `chiaGoi`, `duLieu.js` `goi` | BV-GOI-CUA · VS-GOI-LAM-TRON-XUONG · VS-GOI-TINH-TUNG-LAN · VS-GOI-HO-BAN · BV-GOI-TRA-LAI · VS-GOI-LUON-TRA-LAI · BV-GOI-LUOT-MAT · VS-GOI-DEM-DON-LAY-HUY · VS-GOI-CHIA-DEU-LAM-TRON · VS-GOI-LUY-KE-TU-DAU-KHOANG · BV-GOI-LOC-KHOANG · VS-GOI-HOAN-KHONG-SO-GIO · BV-GOI-KEP-TONG-LUOT |
| `duLieu.js` `vi` — tiền thật, gift, hộ | VS-VI-CA-THUONG · VS-VI-CA-QUA · BV-VI-GIFT-BAN · VS-VI-GIFT-BO-CHUYEN-KHOAN · VS-VI-GIFT-DON-HUY · VS-VI-HO-GHI-TREN-DONG |
| `tinh.js` `XEP_LOAI_VI`, `HOAN_LA_VAO`, `tienThatVi` | VS-VI-GIFT-LUC-NHAP · BV-VI-HOAN-GOI · BV-VI-HUY-TIEN-MAT · BV-VI-HUY-CK · VS-VI-HOAN-LA-VAO · VS-VI-TRU-KHONG-DON · VS-VI-DIEU-CHINH · VS-VI-XOA-TAI-KHOAN · BV-VI-DEN-BU · BV-VI-TIEN-LE · BV-VI-TIEN-THUA · BV-VI-XEP-SOT-LOAI |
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
