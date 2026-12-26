# DOC-BAO-CAO-3 — kế hoạch

Phiếu: chạy thẳng tới hết. Chỉ đọc; không câu ghi, không đổi cấu trúc CSDL, không thư viện.

## 1. Phương án từng phần
| Phần | A (chọn) | B (bỏ) |
|---|---|---|
| `/tien` | với mỗi cách × mỗi hộ, gọi `doiSoat.cauDongTienSo(cach, loc)`; `loc` = khoảng ngày + vế hộ ở MỘT hàm nhỏ; bọc GROUP BY (ngày, cột). Tách `nap` bằng `sqlDonNap` trên mã đơn trong `khoa`. ~25 dòng | viết lại sáu câu có cột hộ: công thức tiền thứ hai — phiếu cấm |
| `/san-ve` | `kenh/duLieu.chuyenTrongKhoang` (đã lấy số mới nhất mỗi kênh × tuần) + `tinhKy('tuan')`. ~5 dòng | câu SQL riêng: chép luật "số mới nhất" |
| `/giu-khach` | `soSach(nay, nay).giu_ho` + `giftCard.soLieu().chua_nhap.khach_tra` + gói còn dùng qua `donMuaGoi` + `chiaGoi`. ~15 dòng | tự cộng sổ ví: chép danh sách loại dòng ví và luật quà hết hạn |
| `/mon-bo` | một câu GROUP BY trên phiếu kho, soi gương `/tieu-hao` nhưng cho dòng món; hằng số của kho. ~18 dòng | thêm cột món vào `/tieu-hao`: đổi nghĩa cửa cũ |
| Câu hỏi món pha có thành phần làm sẵn | CÓ dòng ở cả hai cửa (đọc `kho/banHang.js` `canCuaItems`, `kho/tinh.js` `trienKhai`) → chỉ ghi câu trả lời + ca thử | cửa `/cong-thuc-mon-san`: không cần |

Rủi ro: `/tien` gọi 2 câu × số hộ (hôm nay 4 câu) — chấp nhận, vì công thức chỉ ở một chỗ. File đổi: 2 file `server/`, hợp đồng, 1 bài mới + 2 bài sửa, 1 dòng bộ kiểm. Ước ~90 dòng code.

## 2. Luật (viết một lần)
- Hộ của một dòng tiền: có đơn → hộ của đơn; nạp tay → hộ ghi trên dòng ví; không ghi → hộ 1. Danh sách hộ = `ho/duLieu.dsHo` (kể cả hộ đã ngừng dùng).
- `nap` = nạp tay + tiền đơn nạp ví + đơn bán gift card (`sqlDonNap` phủ cả gift). `ban` = phần bán còn lại.
- `goi_chua_lay`: gói đang dùng (`DK_GOI_CON_DUNG`) của đơn mua còn tính doanh thu; giá trị = tiền gói − luỹ kế các lượt đã giao theo `chiaGoi`.
- `/mon-bo` loại: KK → `kiem_ke`; phiếu bán bị ghi "đồ đã pha bỏ" và phiếu làm lại → `lam_lai`; `hong` + `do_vo` → `hong`; `het_han`, `noi_bo` giữ tên; còn lại `khac`. Phiếu bán thường không vào.

## 3. Ca thử ↔ nghiệm thu (`cong_cu/thu_DOCBAOCAO3.js`)
Khuôn `thu_DOCBAOCAO2.js`: `database.js` thật trên kho tạm, giờ giả, sáng hộ 1 / chiều hộ 2, đơn đi qua cửa thật; số mong đợi viết TAY.
| Nghiệm thu | Ca |
|---|---|
| `/tien` số tính tay một ngày đủ hình, hai hộ, hoàn đơn hộ 1 lúc hộ 2 bán | T1–T9 |
| Σ hai hộ = Đối soát từng cột (ban + nap = ban + nap_vi) và `rong` | T10 |
| ngẫu nhiên ≥ 300 đơn, in hạt, lệch 0 đồng mỗi ngày × cách | N1–N3 |
| không dòng khi không có tiền; kéo hẹp = phần của kéo rộng; đơn cũ không hộ → hộ 1 | T11–T13 |
| `/san-ve`: số mới nhất, hai kênh, ngoài khoảng, ngày cuối tuần | S1–S4 |
| `/giu-khach`: đúng một dòng, ba số đầu = Đối soát, gift, gói (Σ giao + trả lại + hết quyền + chưa lấy = tiền gói) | K1–K6 |
| `/mon-bo`: từng loại, chỉ đã duyệt, ngày duyệt, dấu; khớp tồn theo món | M1–M9 |
| câu trả lời cho Chi Mai: món pha có thành phần làm sẵn có dòng ở `/tieu-hao` và `/cong-thuc` | Q1, Q2 |
| K5: chín cửa bản 2 ra dòng y hệt trên cùng dữ liệu | `--v2 <server gốc>`: 9 ca; trong `npm test`: hai bài cũ giữ mọi số tay |
| không SĐT / tên / từng đơn; không câu ghi; hợp đồng bản 3 | C1–C4 |
| khoá, trần, trang, 366 ngày, nhật ký, cỡ một lần kéo — đủ cửa mới | `thu_DOCBAOCAO1.js` |
| đột biến VS- / BV-, đối chứng | `viec/DOC-BAO-CAO-3/dot_bien.py` |

Không cửa ghi nên không có ca "hai người cùng bấm".

## 4. Đường song song (K4)
- Mọi vế của `cauDongTienSo` phải qua cùng hàm lọc hộ: `o.id`, `l.order_id`, `order_id` (hai sổ hoàn), và `null` (nạp tay) — mỗi vế một ca có tiền ở CẢ hai hộ.
- Phép chia gói: `/goi`, `/doanh-thu.tien_goi`, `/giu-khach` cùng `donMuaGoi` + một hàm chia.
- Danh sách cửa: `tinh.CUA`, hợp đồng (bảng + khối máy đọc), bài thử 1, bài thử 2, thẻ Kết nối Chi Mai (tự theo `CUA`).

## 5. Luồng hợp lệ phải không đổi (K5)
Chi Mai bản đang chạy đọc chín cửa: không thêm / bớt trường, không đổi `ma`, không đổi số. Router, khoá, trần, nhật ký không đụng.

## 6. Soát kế hoạch (agent chỉ đọc)
Không ra ngoài Phạm vi, không có cách ngắn hơn rõ rệt. Các điểm bị nhắc và cách xử:
| Điểm | Xử |
|---|---|
| Món pha có thành phần làm sẵn: có dòng, nhưng nguyên liệu bị trừ cả lúc làm sẵn lẫn lúc bán | ghi hợp đồng + thư Chi Mai + Phát hiện 3; ca Q1–Q3 |
| Đơn đã xoá hẳn còn sổ thu nợ / hoàn → dòng rơi khỏi mọi hộ | `COALESCE` bọc ngoài câu con; ca T9b, đột biến VS-TIEN-DON-XOA-ROI-MAT |
| `/mon-bo` mà giữ phiếu xuất thì trừ đôi với `/pha-che` | bỏ PX; ca M2, M8, đột biến VS-MON-BO-CA-PHIEU-XUAT |
| Chia tiền nhiều gói cùng dòng phải đọc cả gói đã xong | ca G5, đột biến VS-GIU-GOI-THIEU-GOI-CUNG-DON |
| Các lý do lệch tồn; `/san-ve` ghi muộn; đổi tiền tố kênh; đồ pha bỏ nằm ở ngày bán | ghi hợp đồng; ca M9 cho hệ số cỡ + bán không kiểm kho |
| Hộ lạ (không có trong danh sách hộ) làm mất tiền | không xảy ra: hộ chỉ thêm / sửa, không cửa nào xoá (`server/ho/duong.js`); T10 / N2 canh Σ mọi hộ = Đối soát |
Tên ca khi viết bài: `/giu-khach` là G0–G7 (bảng mục 3 ghi K), ngẫu nhiên là N1–N2, `/tien` tới T13.
