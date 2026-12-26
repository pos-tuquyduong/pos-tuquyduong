# Thư gửi chat Chi Mai — cửa đọc POS bản 3 (nháp, chat POS gửi)

Chào bạn, POS mở thêm bốn cửa chỉ đọc. Chín cửa bản 2 giữ nguyên tên, trường, nghĩa và số, nên phần bạn đang chạy không phải sửa gì.
Khoá, địa chỉ, cách phân trang, trần 60 lần / phút, tối đa 366 ngày: như cũ. Nguồn chính thức là `HOP_DONG_CHI_MAI.md` (PHIEN_BAN: 3).
**Bốn cửa chỉ gọi được sau khi POS gộp bản này lên máy thật** — trước đó POS trả 404 `KHONG_CO_CUA`.

## 1. `GET /tien?tu&den` — tiền mặt, tiền chuyển khoản vào và ra
Mỗi dòng = một ngày × một hộ × một cách trả. Ngày không có đồng nào thì không có dòng.

| Trường | Nghĩa |
|---|---|
| `ma` | `tien:<ngay>:<ho>:<cach>` |
| `ngay`, `ho` | ngày tiền vào / ra (giờ Việt Nam); hộ của đơn, kể cả khi hoàn hay huỷ lúc hộ kia đang bán |
| `cach` | `tien_mat` hoặc `chuyen_khoan` |
| `ban` | tiền bán hàng thu ngay, theo ngày bán (gồm bán gói, thẻ hạng, phần làm tròn, tiền thừa khách để lại) |
| `thu_no` | khách trả nợ đơn cũ, theo ngày thu |
| `nap` | khách nạp ví: nạp tay, gói nạp, mua gift card — tiền thật nhưng CHƯA phải doanh thu |
| `tra_ra` | tiền trả lại khách, số dương |
| `rong` | `ban` + `thu_no` + `nap` − `tra_ra` |

```json
{ "ma": "tien:2026-12-02:1:tien_mat", "ngay": "2026-12-02", "ho": 1, "cach": "tien_mat", "ban": 158000, "thu_no": 25000, "nap": 245000, "tra_ra": 82000, "rong": 346000 }
{ "ma": "tien:2026-12-02:2:chuyen_khoan", "ngay": "2026-12-02", "ho": 2, "cach": "chuyen_khoan", "ban": 0, "thu_no": 15000, "nap": 90000, "tra_ra": 0, "rong": 105000 }
```

- Cộng hai hộ lại bằng đúng Đối soát của POS, từng đồng (trên màn Đối soát: tiền mặt xem theo Ngày hoặc Tháng, chuyển khoản xem theo Tuần hoặc Tháng).
- Đây KHÔNG phải số dư ngân hàng hay tiền đang có trong két. Tiền quán chi ngoài POS (nhập hàng, lương, thuê nhà, rút tiền) không có ở đây, bạn tự ghi.
- Quán huỷ mã gift card rồi trả tiền lại khách thì POS không ghi vào sổ két, nên cũng không có ở `tra_ra`.
- `ban` + `thu_no` không bằng `/doanh-thu`: đơn trả bằng ví và đơn sàn không có tiền mặt / chuyển khoản. Đừng cộng hai cửa này với nhau.

## 2. `GET /san-ve?tu&den` — tiền sàn đã chuyển cho quán
Mỗi dòng = một kênh × một tuần, chỉ số ghi mới nhất. `tu`, `den` lọc theo ngày ĐẦU tuần.

| Trường | Nghĩa |
|---|---|
| `ma` | `sv:<kenh>:<tuan_tu>` |
| `kenh` | tiền tố kênh sàn, giống `/ban.kenh` |
| `tuan_tu`, `tuan_den` | thứ Hai và Chủ nhật của tuần |
| `so_tien` | tiền sàn đã chuyển; 0 = đã ghi "tuần đó không chuyển" |
| `ngay_ghi` | ngày quán ghi số này |

```json
{ "ma": "sv:GF:2026-12-07", "kenh": "GF", "tuan_tu": "2026-12-07", "tuan_den": "2026-12-13", "so_tien": 480000, "ngay_ghi": "2026-12-16" }
```

- POS chỉ biết theo TUẦN, không biết tiền về ngày nào và về hộ nào, nên không nằm trong `/tien`.
- Quán thường ghi sau khi tuần đã hết → mỗi lần kéo lùi **ít nhất 5 tuần**, không phải 7 ngày như các cửa khác.

## 3. `GET /giu-khach` — quán đang giữ của khách bao nhiêu
Không cần ngày. Luôn đúng MỘT dòng, là số lúc bạn kéo, chung hai hộ, không theo khách.

| Trường | Nghĩa |
|---|---|
| `ma`, `ngay` | `gk:<ngày hôm nay>` |
| `tien_nap` | tiền thật khách nạp còn trong ví |
| `thuong_nap`, `qua` | tiền thưởng nạp, quà chào mừng chưa dùng (quán tặng) |
| `gift_chua_nhap` | tiền khách đã trả cho gift card còn hạn, chưa nhập, chưa huỷ mã |
| `goi_chua_lay` | giá trị các lượt chưa lấy của gói đang dùng |

```json
{ "ma": "gk:2026-12-28", "ngay": "2026-12-28", "tien_nap": 395700, "thuong_nap": 15000, "qua": 20000, "gift_chua_nhap": 95000, "goi_chua_lay": 96429 }
```

- Khách đã trả thật mà chưa nhận hàng = `tien_nap` + `gift_chua_nhap` + `goi_chua_lay` = 587.129 (gói mua bằng tài khoản có thưởng nạp thì gồm cả phần thưởng đã dùng để mua).
- POS không trả lại số của ngày đã qua. Muốn có lịch sử thì mỗi ngày kéo một lần và giữ dòng cũ.
- Ba số `tien_nap`, `thuong_nap`, `qua` bằng POS › Báo cáo › Sổ sách › "Quán đang giữ hộ khách".
- Khớp với `/goi`: từ ngày đầu, Σ `/goi.gia_tri` + `goi_chua_lay` = Σ `/doanh-thu.tien_goi`.

## 4. `GET /mon-bo?tu&den` — món làm sẵn bỏ đi
`/tieu-hao` kể nguyên liệu; cửa này kể món làm sẵn. Mỗi dòng = ngày duyệt × món × loại.

| Trường | Nghĩa |
|---|---|
| `ma` | `mb:<ngay>:<mon_id>:<loai>` |
| `mon_id`, `mon` | món làm sẵn, cùng mã với `/ban` và `/pha-che` |
| `loai` | `hong` (hỏng, đổ vỡ) · `het_han` · `noi_bo` · `khac` · `lam_lai` (làm lại ly, đồ đã pha rồi bỏ của đơn huỷ) · `kiem_ke` (kiểm kê lệch) |
| `so_phan` | số phần; dương = mất đi, kiểm kê dư = âm |

```json
{ "ma": "mb:2026-12-10:9:hong", "ngay": "2026-12-10", "mon_id": 9, "mon": "Nước cam sẵn", "loai": "hong", "so_phan": 6 }
```

- Kiểm từng món: số phần làm ra (`/pha-che.so_ra`, mỗi phiếu × món một lần) − bán − bỏ − dùng làm thành phần = tồn POS. Ví dụ 100 − 5 − 25 − 8 = 62.
- Có vài lý do lệch đã biết (cỡ có hệ số, lúc bật "Bán không kiểm kho", đơn cũ, món đổi giữa pha tại chỗ và làm sẵn…), ghi trong hợp đồng. POS không nắn số.
- Phiếu và đơn cũ hơn 7 ngày vẫn sửa / huỷ được → trước khi chạy phép kiểm "từ ngày đầu", kéo lại từ ngày đầu mọi cửa phép đó dùng.

## 5. Trả lời câu bạn hỏi: món pha tại chỗ có thành phần là món làm sẵn
**Có dòng ở cả `/tieu-hao` và `/cong-thuc`**, đã mở ra nguyên liệu thô, nên không cần cửa riêng.
Ví dụ Cam đá xay = 2 phần Nước cam sẵn (mỗi phần 10 g cam) + 50 g đá: công thức một ly ghi 20 g cam + 50 g đá; bán 3 ly thì tiêu hao 60 g cam + 150 g đá.

Coi chừng đếm hai lần: khi bán ly đó POS trừ nguyên liệu thô, không trừ món làm sẵn trong tủ. Nếu quầy pha bằng món đã làm sẵn từ trước thì cam bị tính một lần lúc làm (`pha_che`) và một lần lúc bán (`ban`).
Lần kiểm kê sau sẽ bù lại ở loại `kiem_ke`, nên cộng đủ mọi loại thì tổng đúng.

Cần thêm gì bạn gửi lại bằng file nhé.
