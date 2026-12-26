# DONVI-1b — trạng thái

Mở phiên làm code (26.12.2026): nhánh `viec/DONVI-1b`, HEAD = FETCH_HEAD = `8248273` (bằng nhau — không kéo).
```
8248273 PHIEU: DONVI-1b — chat ghép main 4d8c9e71, đủ việc trước, mở máy được
fa339f7 Merge remote-tracking branch 'origin/main' into viec/DONVI-1b
4d8c9e7 Merge pull request #280 from pos-tuquyduong/viec/LICH-HO-2
```
(Phiên kế hoạch 25.12 mở ở `f1d92b0`.) Code GỐC để so = `8248273`.

## Đã làm gì (lời thường)
Đổi hộ ở quầy giờ như mở một phần mềm khác: màu và dải tên trên cùng đổi theo hộ; tới giờ đổi mà quầy còn giỏ dở thì máy tự chờ; mỗi hộ một khay két, khay
rút ra thì "chờ đếm" chứ không bắt dừng bán; đơn của hộ khác muốn huỷ / hoàn / đền phải có quyền và gõ PIN, tiền luôn trừ vào hộ của bill gốc.

## Chỗ vá ở đâu
| Phần | File |
|---|---|
| Hộ đang bán do máy chủ giữ, chờ giỏ, nhiều máy | `server/ho/doi.js` (một hàm `doi`), `server/ho/nhip.js`, `server/ho/duLieu.js` (`hoLuc`, `duocDoi`), `client/src/components/hoQuay.js` |
| Két theo hộ, chờ đếm, mở két | `server/ho/ket.js`, `server/utils/doiSoat.js`, `server/utils/donThu.js`, `client/src/components/KetHo.jsx`; bước CSDL `server/nang_cap/120_ho_quay.js` (chỉ THÊM) |
| Cổng đơn hộ khác | `server/ho/cong.js` (một cổng) ← `orders.js` huỷ + xoá, `damages.js`, `refunds.js` gửi + duyệt, `packages.js` kết thúc gói, `server/hoan/`; xin huỷ đích danh `server/viec/` (loại `huy_ho_khac`, quyền `qt_don_ho_khac`) |
| Dòng hộ trên bill | `server/routes/hoaDon.js` (`hoaDonCuaQuay`), `server/utils/hangDoiIn.js`, `client/src/utils/hoaDon.js`, `InvoicePreview.jsx` |
| Tông màu, dải tên | `client/src/tong.css`, `client/src/index.css`, `banHang.css`, `DaiHo.jsx` |
| Thẻ Hộ kinh doanh | `client/src/pages/CaiDat/TuyChinhHo.jsx`, `HoKinhDoanh.jsx`; `server/ho/duong.js` (`PUT /ho/tuy-chinh`, `GET /ho/nhat-ky`, `POST /ho/nhip`) |

## Ảnh hưởng (LUAT §9.1)
**ĐỔI:** cách chọn hộ lúc ghi đơn ở quán hai hộ (trạng thái máy chủ, có chờ giỏ) · két Đối soát tách theo khay từ lúc mở khay hộ 2 · đường huỷ / xoá / đền / hoàn / kết
thúc gói thêm cổng hộ · bill có thể thêm một dòng (công tắc mặc định TẮT) · màu màn quầy khi hai hộ · lịch sang hộ chưa có cổng chuyển khoản bị từ chối.
**GIỮ NGUYÊN (có ca khoá):** quán một hộ — không khoá mới, không dải, không đổi màu, két và bill y cũ (nhóm ca A) · mọi công thức tiền (`cauDongTienSo` chỉ thêm
cột hộ khi được hỏi; ca C4: Σ hai khay = cả quán, tiền mặt lẫn chuyển khoản, có cả đơn cũ chưa có hộ) · `/api/kh` và `HOP_DONG_API_KH.md` không đổi · bill trong App
(ca D6) · chặn mã QR của hộ chưa có cổng · thu bill cũ, duyệt huỷ ở mục Việc, đánh dấu đơn thử không bị cổng hộ chặn · nút Huỷ / chữ cảnh báo giữ đỏ mọi tông (ca T2) ·
tem ly, màn khách · khôi phục file sao lưu cũ.

## Chỗ vá → đột biến
Chạy: `python3 viec/DONVI-1b/dot_bien.py [tên]` (có đối chứng). Kết quả: xem "Kết quả kiểm".

| Chỗ vá | Đột biến |
|---|---|
| đổi hộ + nhịp (doi.js, duLieu.js, nhip.js) | `VS-HO-DOI-KHI-CO-GIO` · `VS-HO-DOI-KHONG-CAS` · `BV-HO-DOI-KIEM-LAI` · `VS-NHIP-HET-76` · `VS-NHAC-SAU-16-PHUT` · `BV-VUA-KHOI-DONG` · `BV-TRAN-MAY-GIU-GIO` · `VS-HO-LICH-KHI-DANG-CHO` · `VS-KET-HO-CU-KHI-TAT-MAY` · `BV-QUAN-MOT-HO` · `BV-LICH-HO-CHUA-CONG` · `BV-MAC-DINH-CHUA-CONG` · `BV-TUY-CHINH-PIN` · `BV-TIEN-DAU-KET-SO-NGUYEN` |
| két theo hộ (ket.js, doiSoat.js) | `VS-KET-HO-THEO-DANG-BAN` · `BV-KET-LOC-HO` · `BV-KET-LOC-HO-1` · `VS-SOKET-MAC-DINH-HO1` · `BV-KET-CHOT-LUC-RUT` · `BV-KET-CHIA-CA` · `BV-MO-KET-MOT-LAN` · `VS-MO-KET-SO-0` · `BV-KHAY-CHO-DEM` · `VS-KET-RUT-BO-GIAY-CUOI` · `BV-DON-THU-THEO-KHAY` · `BV-SAO-LUU-DOI-HO` |
| dòng hộ trên bill | `VS-BILL-HO-DANG-BAN` · `BV-CONG-TAC-BILL` · `BV-BILL-TRAM-IN` |
| cổng đơn hộ khác: mỗi đường một đột biến | `BV-DON-HO-KHAC-HUY` · `BV-DON-HO-KHAC-XOA` · `BV-DON-HO-KHAC-DEN` · `BV-DON-HO-KHAC-HOAN-THANG` · `BV-DON-HO-KHAC-HOAN-XIN` · `BV-NGUOI-DUYET-HOAN` · `BV-DON-HO-KHAC-HOAN-VI-GUI` · `BV-DON-HO-KHAC-HOAN-VI-DUYET` · `BV-DON-HO-KHAC-KET-THUC-GOI` · `BV-DON-HO-KHAC-XIN-HUY` · `BV-DON-HO-KHAC-QUYEN` · `VS-HO-KHAC-HOI-NHAM-PIN` · `BV-DON-HO-KHAC-PIN` · `BV-DON-HO-KHAC-TRONG-GIAO-DICH` · `VS-HO-KHAC-SO-HO-1` · `BV-NHAT-KY-HO-KHAC` · `BV-NHAT-KY-DUYET-HOAN` · `BV-XIN-HUY-LY-DO-SAN` · `VS-XIN-HUY-SAN-MAT-BO-DI` · `BV-LOI-LY-DO-SAN` |
| màn | `VS-TONG-CHU-MO` · `VS-TONG-DOI-MAU-CANH-BAO` · `BV-DAI-QUAN-MOT-HO` · `BV-GO-TONG` · `VS-DAI-VANG-LUON-HIEN` · `VS-DAI-LAP-CHU-HO` · `BV-NHIP-NOI-DUOI` · `BV-NHIP-CHI-KHI-DOI` · `VS-NHIP-LOI-VE-MOT-HO` · `VS-PIN-DUYET-GUI-NHAM` · `BV-HO-KHAC-DUOC-LAM` · `BV-DONG-O-PIN` · `VS-DONG-O-PIN-DE-KET-QUA` · `BV-NHAC-KHAY` · `BV-HOP-HUY-GUI-DUYET` · `VS-GUI-DUYET-LOAI-CU` · `BV-GUI-DUYET-DO-DA-PHA` · `VS-GUI-DUYET-MAT-DO-DA-PHA` · `VS-GUI-DUYET-MAT-CACH-HOAN` · `VS-KHAY-RUT-GUI-KET-THUONG` · `BV-KHAY-RUT-CHI-HOM-NAY` · `BV-KET-QUYEN-GHI` · `VS-TONG-SAI-HO` · `BV-BAO-THIEU-O` · `BV-CANH-BAO-CHUYEN-KHOAN` · `BV-HOI-GIO-DO` · `BV-DONG-HO-CHI-KHI-GUI` · `VS-DONG-HO-CAT-CHU` |

## Bài thử
`viec/DONVI-1b/bang_chung_do.txt`: 14 bài đỏ trên gốc `8248273`, xanh trên code đã vá (dòng `SỐ CA`). Hai bài mới: `cong_cu/thu_DONVI1b.js` (máy chủ thật + CSDL tạm),
`cong_cu/thu_DONVI1bUI.js` (thành phần màn + CSS). 12 bài cũ sửa vì hành vi đã duyệt đổi — bản GỐC của các bài đó chạy trên code mới cũng ĐỎ → bài sửa thường (luật 6.8),
không cần `## Bài thử cũ sửa`. Các danh sách trắng chỉ thêm đúng mục mới, vẫn so BẰNG (luật 6.7).

## Phát hiện
- **Thu bill cũ chưa thu:** màn quầy hiện KHÔNG có chỗ nào gọi `payDebt` (`grep payDebt client/src` chỉ ra định nghĩa ở `utils/api.js`). Máy chủ đã tính đúng khay của bill;
  nhãn "Bill hộ A — bỏ tiền vào khay hộ A" chưa có màn để gắn. Không dựng màn mới.
- **Bill và NĐ 254/2026 Điều 10 khoản 4:** (d) thời điểm lập — có in. (c) tên hàng, số lượng, thành tiền — có; **đơn giá không in riêng** (món 2 ly chỉ thấy thành tiền). Để HDDT-SAN-1
  hoặc một việc bill riêng.
- Hai hộ có thể chọn cùng một tông màu (máy không cấm).
- Đơn giao Ahamove của hộ khác: huỷ chuyến Ahamove diễn ra trước, rồi mới gặp cổng hộ khác ở bước huỷ đơn.
- Chuông nổi chạm nút ở vài màn điện thoại — có sẵn từ trước, không đụng.
- Chữ trắng trên phần sáng nhất của thanh bên tông Hồng pastel chỉ khoảng 2,9:1 (màu chủ quán cho). Sami dùng Xanh thiên thanh nên không gặp.
- Người gác chặn `git ls-remote` → không đọc được nhánh `viec/*` đang mở (LUAT §9.3). Số bước CSDL 120 là số tạm theo phiếu.
- `cong_cu/thu_VOUCHER2.js` ca A4 đỏ 1 lần khi chạy song song nhiều bài, chạy lại xanh.

## Câu hỏi
**Bản mẫu giao diện (`ban_mau_pos/`) chưa thêm dòng hộ trên bill.** Người gác và cổng CI coi thư mục này là file luật: phiếu ghi `ban_mau_pos/**` chưa đủ, phải ghi ĐÚNG TÊN file.
Mình không lách. Code thật của bill đã làm theo đúng Q12 (công tắc mặc định TẮT nên bill đang chạy y như cũ). Đề xuất: chat thêm ba dòng này vào `## Phạm vi` rồi mình
(hoặc chat) thêm vào bản mẫu:
`ban_mau_pos/ban_mau_pos.html` · `ban_mau_pos/DAC_TA.md` · `ban_mau_pos/thu/thu_hoquay.js`.

## Ảnh để chủ quán chốt
Thư mục `viec/DONVI-1b/anh/`, mỗi màn có bản `_390` (điện thoại) và `_1024` (máy tính bảng):
- `1_ban_hang_tu_quy_duong` — đang bán hộ Tứ Quý Đường (đỏ son, có dải tên)
- `2_ban_hang_sami_thien_thanh` — đang bán Sami 15 (Xanh thiên thanh, nút Sáng, thanh bên Đậm); `2b` Hồng pastel, `2c` Xanh ngọc phỉ thuý
- `3_dai_cho_doi` — dải vàng nhắc khi quá 15 phút còn giỏ dở
- `4_ho_kinh_doanh` — thẻ Hộ kinh doanh trong Cài đặt riêng (tông, tiền đầu két, công tắc bill, nhật ký)
- `5_doi_soat_ket` — Đối soát: khay đang bán và khay chờ đếm
- `6_bill_dong_ho_sami` — bill bật dòng hộ
- `7_huy_don_ho_khac` — huỷ đơn hộ khác: ô PIN ghi rõ hộ
Tab Thuế làm ở DONVI-1c nên chưa có ảnh.

## Ghi chú phiên
- Hook mở phiên nhắc gọi bộ nhớ; người gác chặn công cụ đó nên không dùng.
- Hai ảnh thừa `anh/7_lich_su_don_*.png` nằm trong máy mây (người gác chỉ cho xoá trong thư mục nháp), không đưa vào commit.
