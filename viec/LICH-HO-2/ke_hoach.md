# LICH-HO-2 — kế hoạch

## 1. Đã đọc (lượt này)
- `server/ho/tinh.js` (`kiemLich`, `khungLuc`, `hoTheoGio`, `hanDoiTay`), `server/ho/duLieu.js` (`docCauHinh`, `hoLuc`), `server/ho/duong.js` (`kiemLuuLich`, `hoDangDuocDung`, GET `/`).
- Nơi GHI hộ vào tiền: `orders.js`, `wallets.js`, `kenh/duLieu.js`, `giuCho.js` — đều gọi `hoLuc` → `hoTheoGio`. Phiên đã tạo dùng `hoCuaPhien` (không đụng).
- Nơi khác đọc khoá `ho_lich`: `backup.js` (KHOA_HO, chép nguyên chữ), `settings.js` (chặn ghi), `nhatKyCaiDat.js` (tên khoá). Không nơi nào đọc cấu trúc khung.
- Màn: `HoKinhDoanh.jsx` là nơi duy nhất gọi `hoApi`. Bản đã duyệt: `ban_duyet.html`.
- Đã có sẵn, dùng lại: `gioHoatDong.thuCua` (thứ của chuỗi ngày bằng Date.UTC), `helpers.addDaysToDateString`, `ngayVN.js` (`ngayVN`, `docGioVN`), `.kho-chip` không dùng (bản duyệt vẽ nút thứ riêng).

## 2. Phương án
| Phần | A (chọn) | B |
|---|---|---|
| Máy chủ | `khungCuaNgay(lich, ngay)` trong `tinh.js`; `hoTheoGio` / `hanDoiTay` lọc qua nó. ~50 dòng, 2 file | Khoá thứ hai `ho_ngay` + ghép lúc đọc: thêm khoá phải sửa backup, settings, nhật ký (ngoài Phạm vi; phiếu cấm) |
| Màn | `utils/lichHo.js` (phép thuần) + `CaiDat/LichHo.jsx` (màn gọn); `HoKinhDoanh.jsx` chọn màn gọn hay màn đang có. ~190 dòng | Viết hết trong `HoKinhDoanh.jsx`: ít file hơn nhưng file trộn hai màn, không thử được phép thuần |

## 3. Luật (máy chủ)
- Khung: `{tu,den,ho}` mọi ngày · thêm `thu` [1–7] · `{ngay,tu,den,ho}` · `{ngay,nghi:true}`. Kèm cả `thu` lẫn `ngay`, `nghi` không `ngay` → 400 `LICH_HO_SAI`.
- Các khung của ngày D: có dòng `ngay = D` → chỉ dòng đó (`nghi` → không khung nào = hộ mặc định); không có → khung mọi ngày + khung có thứ của D.
- `kiemLich`: nối liền / không chồng xét trong TỪNG thứ; khung mọi ngày cho cùng lời báo như cũ. Trần 24 khung tuần, 60 ngày. Ngày đã qua: bỏ lúc lưu (không kiểm, không đếm), GET không trả.
- `hoDangDuocDung`: ngày đã qua không giữ hộ (nếu không, tắt hộ bị chặn bởi dòng màn không còn thấy).

## 4. Màn
- Màn gọn khi: đúng 2 hộ đang dùng, hộ mặc định = 1, ≤ 1 khung tuần và khung đó của hộ 2, mọi dòng ngày là hộ 2 hoặc nghỉ. Khác → màn đang có.
- Màn đang có phải giữ `thu` và các dòng ngày khi lưu: hiện chữ thứ trên khung, dòng ngày hiện câu + nút Bỏ, "Thêm giờ chuyển" nối theo khung tuần cuối.
- Đủ bảy thứ → gửi khung KHÔNG kèm `thu` (đúng dạng cũ): mở lịch cũ rồi lưu lại không sinh nhật ký thừa.

## 5. Ảnh hưởng
- ĐỔI: hộ của đơn / phiên / nạp / đơn sàn tạo SAU khi chủ quán lưu lịch có thứ / ngày. Màn Hộ kinh doanh khi quán có hai hộ.
- PHẢI GIỮ: lịch cũ ra cùng kết quả từng phút; PIN, quyền, mã lỗi cũ; phiên đã tạo; khôi phục / sao lưu; quán một hộ và ba hộ.
- Nhánh song song: người gác cấm liệt kê nhánh trên GitHub; theo phiếu, hai việc song song không trùng file nguồn (`client/dist` luôn trùng → chat dựng lại lúc gộp).
- Kịch bản bản sao `cong_cu/ban_sao/kich_ban/17_doi_ho.js` (chạy tay, không trong `npm test`) bấm nút của màn cũ khi có hai hộ → sẽ hỏng; NGOÀI Phạm vi → ghi Phát hiện kèm cách sửa.

## 6. Ca thử (`cong_cu/thu_LICHHO2.js`) ↔ nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| Đúng ranh Từ / Đến | A1, C1 (đơn thật) |
| CN 23:59 → T2 00:00 | A2, C2 (đơn thật) |
| Ngày thắng thứ · ngày nghỉ | A3, A4, C3 |
| Đổi tay trong / ngoài khung, ngày thường / ngày cụ thể | A5, C4 |
| QR tạo trước giờ chuyển, tiền về sau | C5 |
| Lịch cũ cùng kết quả từng phút cả tuần (so hàm cũ) | A6 |
| TZ=UTC và TZ=Asia/Ho_Chi_Minh như nhau | A7 (tiến trình con, thêm một TZ âm) |
| `kiemLich` sai / đúng, trần, dọn ngày qua | B* |
| Hai người cùng bấm | C6 (hai lần lưu lịch cùng lúc) |
| Sao lưu / khôi phục, nhật ký | D* |
| Màn: phép thuần, vẽ, giữ lịch | E*, F* |

Luồng hợp lệ phải KHÔNG bị chặn (K5): lịch cũ 24 khung; khung T2–T6 và T7 chồng giờ nhau (khác ngày); ngày cụ thể chồng giờ lịch tuần; lịch chỉ có ngày cụ thể; lịch rỗng;
gửi lại lịch có ngày vừa qua; tắt hộ chỉ còn trong ngày đã qua.

## 7. Bổ sung sau khi agent chỉ đọc soát kế hoạch (4 câu)
- Ngày sai dạng / không có thật → 400 kể cả khi nằm ở quá khứ; chỉ ngày CÓ THẬT đã qua mới được bỏ (ca B3).
- `thuCua` trả 2–8 → trừ 1. Ngày có thật: mẫu chuỗi + `addDaysToDateString(ngay, 0) === ngay`.
- Bỏ cả bảy thứ → màn không gửi khung tuần (E3b). Hộ thứ hai có thể mang số 3 (E2).
- Màn gọn giữ danh sách hộ có Sửa / Tắt / Bật / Thêm; người không có `qt_ho_kenh` chỉ xem + Đổi ngay (F7).
- Đổi ngay không làm mất phần lịch đang sửa ở màn gọn (chỉ dựng lại khi lịch trên máy chủ đổi).
- G3c của `thu_DOCBAOCAO1.js` sửa theo cấu trúc mới (bài sửa thường: đỏ trên gốc).
