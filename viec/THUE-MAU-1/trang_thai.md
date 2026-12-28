# THUE-MAU-1 — trạng thái (chat POS bàn 54, 28.12.2026) — MÃ XONG

Dựng trên DONVI-1c (`755de2f4`) + XOA-HOAN-1. Hai việc đó đã gộp 29.12 (PR #290, #296), nhánh đã ghép main `56543d72`.
## Xong: phần phép tính (chưa nối vào cửa / màn nào)
- `server/thue/tinh.js` (loại hình, chia nguyên đồng, số gõ eTax), `server/thue/duLieu.js` (`khoanThue`: ngày × tại chỗ / sàn × món).
- `server/chimai/duLieu.js`: tách `khoanGoi` ra khỏi `goi` để sổ thuế dùng CHUNG phép chia gói; cửa Chi Mai không đổi (DOCBAOCAO1 101 · 2 70 · 3 48, 0 hỏng).
## Xong: sổ + cửa máy chủ (chưa có màn nào gọi)
- Bước 134: `pos_thue_luat` · `pos_thue_nghe` · `pos_thue_so` · `pos_thue_so_dc` · `pos_thue_nop` (chỉ thêm).
- `server/thue/soThue.js`: chốt sổ tháng từ 0 giờ 05 ngày 1 (máy ngủ thì chốt bù), điều chỉnh sau chốt, mã đối chiếu, số gõ eTax theo loại hình, luật theo năm, đánh dấu nộp. `hen.js`: nhịp 10 phút.
- `server/thue/duong.js` → `/api/pos/thue`: xem = quyền báo cáo; ghi = chủ quán + PIN, vào Nhật ký Cài đặt.
- Sao lưu: năm bảng có trong tệp, khôi phục máy trống y nguyên; tệp cũ không đè máy đang bán.
- `server/thue/to.js`: các dòng của tờ (màn, PDF, Excel dùng chung), PDF một trang A4 (pdfkit nạp lúc cần, phông chữ nằm trong kho), Excel.
- `/api/pos/thue/tu-dong`: script Google Drive lấy PDF sổ đã chốt bằng khoá sao lưu đang có. Thư nhờ chat App KH: `YEU_CAU_POS_GUI_APPKH_28122026_SOTHUE_DRIVE.md`.
## Xong: ba màn (`client/src/pages/Thue/`)
Gõ vào eTax · Sổ doanh thu (tìm ngày, xem từng ngày, xem tờ, In A4, PDF, Excel) · Loại hình. Ảnh màn thật 390 + 1024 ở `anh/` (`node viec/THUE-MAU-1/chup.js`): không tràn ngang, giấy in một trang.
Khác bản bấm thử: thêm chọn năm, nhắc khi năm trước chưa đánh dấu nộp, nhắc từ 80 % mốc, "Bỏ" luật tự đặt.
## Bài thử
- `thu_THUEMAU1.js` 29 · `thu_SOTHUE1.js` 77 · `thu_SOTHUE1UI.js` 37, 0 hỏng; số ca và phần đỏ trên gốc ở `bang_chung_do.txt`.
- `dot_bien.py` 119 đột biến, ba bài đối chứng xanh: BV-CHIA-GIU-TONG · BV-HOAN-DAU-AM · BV-PHAN-CHUNG · BV-TIEN-BAN-GOI · BV-HOAN-THEO-MON · BV-MON-THANG-NHOM · BV-CHUNG-THEO-QUAN · BV-HAN-NOP · BV-ETAX-BO-DONG-0 · VS-NGHE-MAC-DINH · BV-HOAN-NGAY-HOAN · BV-KHONG-NAP · BV-SAN · BV-GOI-TRA-LAI · BV-GOI-THEO-HO · BV-GOI-HUY · BV-GOI-HUY-DA-HOAN · BV-GOI-THU · BV-GOI-LAY-NGAY-DON-HUY · BV-GOI-THEO-MON · BV-GIO-CHOT · VS-GIO-CHOT-SOM · BV-CHENH-TRU-SO · BV-CHENH-TRU-DA-GHI · BV-CHENH-VAO-TONG · BV-CHOT-BU-NHIEU-THANG · BV-CHOT-GHI-VAO-MANG · BV-CHOT-MOT-LAN · BV-CHOT-XET-MOI-SO · BV-DOC-TUNG-DOAN · BV-DONG-0-TREN-TO · BV-SO-CUA-HO · BV-LOC-HO · BV-MA-CO-NGAY · BV-O-TRONG-LAY-NAY · BV-TEN-GIU-LUC-CHOT · BV-MA-CO-DIEU-CHINH · BV-LUAT-THEO-NAM · BV-MOC-QUA · BV-NGHE-THEO-HO · BV-NOP-GIU-SO · BV-NOP-TONG-KHOP · BV-NOP-DA-CHOT · BV-NOP-DU-THANG-12 · BV-NOP-NGAY · BV-NOP-LUAT-KHOA · BV-NOP-BO-GIU-VET · BV-MA-LOAI-MOI · BV-CUA-CHU · BV-CUA-XEM · BV-CUA-PIN · BV-KIEM-TRUOC-PIN · BV-TO-MOT-TRANG · BV-TO-DIEU-CHINH · BV-TO-CHI-HOAN · BV-TO-BAN-TAM · BV-EXCEL-TONG · BV-PDF-QUYEN · BV-CON-NO · BV-GOI-TRONG-SO · BV-GOI-HO-2-TRONG-SO · BV-HOAN-TRONG-SO · BV-DC-GHI-KEM · BV-SO-CHOT-TRA-THANG · BV-MA-DANG-GAN · BV-HO-GUI-KEM · BV-NOP-KIEM-LAI · BV-LUAT-CHU · BV-BO-LUAT-CHU · BV-NOP-CHU · BV-BO-NOP-CHU · BV-LUAT-PIN · BV-BO-LUAT-PIN · BV-NOP-PIN · BV-BO-NOP-PIN · BV-DRIVE-LUOT-RIENG · BV-DRIVE-KHOA · BV-DRIVE-CON-NUA · BV-DRIVE-TRAN · BV-KHONG-DE-MAY-BAN · MAN-DAU-THEO-SO · MAN-DAU-HIEN-THEO-SO · MAN-DAU-THEO-HO · MAN-DU-DAU · MAN-TONG-KHOP · MAN-CHEP-SO-TRAN · MAN-NOP-CHU-QUAN · MAN-SO-AM · MAN-HO-TAT · MAN-HO-GUI-KEM · MAN-VUOT-MOC · MAN-TIM-NGAY · MAN-IN · MAN-THEO-NHOM · MAN-CHIA-LAI · MAN-LUAT-NAM · MAN-QUAN-LY-KHOA · BV2-HOAN-SAN · BV2-CUA-SO · BV2-CUA-EXCEL · BV2-CUA-LOAI-HINH · BV2-NOP-GIU-ETAX · BV2-DOC-NOP-HO · BV2-BO-NOP-HO · BV2-NHIP-MO-MAY · BV2-NHIP-DEU · BV2-CHOT-MO-MAN · BV2-CHOT-MO-SO · BV2-CHOT-NOP · BV2-CHOT-DRIVE · BV2-GHI-DO-DANG · BV2-COT-HOAN · BV2-DOI-MON-0-DONG · BV2-DAU-TRU-PDF · BV2-DUNG-GIO-CHOT · BV2-DAU-TO-DAI · BV2-XEM-HO-KHAC · VS2-XEM-HO-DANG-BAN · BV2-DUONG-SANG-HO-TAT.
- `thu_DONVI1c.js` 95, `thu_DONVI1cUI.js` 54: bỏ các ca của tab Thuế cũ, thêm ca "cửa cũ 404" / "đọc cửa mới" (đỏ trên DONVI-1c).
## Soát độc lập lần 1 (28.12, KHÔNG ĐẠT) — đã sửa
Phép thử chéo riêng của người soát: 224 lần so lệch 0 đồng. Lỗi nêu và cách xử lý:
1. Xoá hẳn đơn mua gói mà khách đã lấy một phần → mất phần tiền quán giữ khỏi doanh thu thuế. ĐÃ CHẶN: chủ quán đồng ý T12 28.12 17:05, `chanXoaGoi` ở `server/hoan/duLieu.js` (XOA-HOAN-1, đã ghép vào nhánh này) → 409 `DON_GOI_DA_LAY`, chỉ còn Huỷ (sổ thuế giữ đúng phần khách đã lấy: BV-GOI-HUY, BV-GOI-HUY-DA-HOAN).
2. Không ca nào có gói trong sổ → mục N viết lại: gói mua hộ này lấy hộ kia, kết thúc, huỷ, xoá hẳn đơn, hoàn; trọng tài cộng tay lúc gieo.
3. Bốn khoá quyền / PIN không ca nào canh → C5b thử cả năm cửa ghi, mỗi khoá một đột biến.
4. Hộ đã tắt không khai được → màn gửi `ho`, có nút "Xem hộ đã tắt". 7. Quầy tự đổi hộ lúc màn mở → mọi lời gọi gửi đúng hộ đang hiện; nhật ký ghi tên hộ.
5. Đọc lại 12 tháng đơn mỗi lần bấm → sổ đã chốt trả thẳng (1 ms); màn năm nay so lại 3 tháng, đọc từng tháng (0,6 giây ở 120 đơn / ngày).
6. Mã loại hình bị dùng lại → tính cả mã đang gán cho món. 9. Lượt lấy ngay trong đơn mua đã huỷ giữ đúng ngày lấy, đúng món. 10. Điều chỉnh tách bảng `pos_thue_so_dc`, ô sao lưu không vượt trần Excel.
8, 11, 12. Chú thích sai đã sửa; loại hình từng món do máy chủ trả, màn không chép luật. Thêm: số âm thì dặn hỏi kế toán; lượt gọi gửi Drive đếm riêng với sao lưu đêm; mã đối chiếu bỏ dòng điều chỉnh 0 đồng.
## Soát độc lập lần 2 (28.12, KHÔNG ĐẠT vì bài thử hở; tiền 0 lệch) — đã sửa cả 10 mục
Phép thử chéo riêng của người soát: 124 lần chạy, 25.032 phép so (từng ngày, sàn, nhóm nghề, tờ, Excel, eTax), 0 đồng lệch; 30 tệp PDF đọc ngược đúng. Không lỗi nặng.
1. Ca N1 đỏ oan khoảng 5 % số hạt → tháng đầu ép đủ bảy loại việc; chạy lại 51 hạt (gồm 11, 117): 0 đỏ.
2–6. 21 vế chưa ca nào canh (ba cửa đọc, số đã khai, nộp của hai hộ, nhịp chốt, chốt bù ở từng cửa, hoàn trên sàn, ghi dở dang…) → thêm 12 ca, 22 đột biến BV2 / VS2.
7. Đầu tờ PDF tên + địa chỉ rất dài đè tên sổ → chữ ba dòng đầu nhỏ dần cho vừa (T4c). Tờ cỡ thường không đổi.
8. Quản lý gọi `?ho=` xem được hộ khác → theo đúng luật màn Đơn: cần quyền "đơn của hộ khác", không có → 403 `KHONG_DUOC_XEM_HO_KHAC` (H6).
9. Hai chú thích sai đã sửa. 10. `package.json` khai Node ≥ 20.19.
SOÁT LẦN CUỐI: chat soát thay (vòng 3 chỉ còn lỗi NHẸ, LUAT mục 6.5).
## Ảnh hưởng
ĐỔI: thêm cửa `/api/pos/thue`, một nhịp nền, năm bảng + năm trang sao lưu. BỎ: `/reports/thue`, `/reports/thue/xuat`, `BaoCaoThue.jsx`, `server/ho/thue.js` (chỉ tab Thuế gọi). Thư viện mới `pdfkit` 0.21 cần Node ≥ 20.19 (cổng chạy 22). GIỮ NGUYÊN: cửa Chi Mai, các báo cáo khác, đường tạo / huỷ / thu đơn.
Bài cũ sửa số: `thu_NDAPI1.js` A2 đếm dòng thêm ở `server/index.js` 50 → 52 (vẫn so bằng).
## CHƯA KIỂM / Phát hiện
- Đơn cũ hơn 3 tháng bị huỷ / sửa: tháng đang mở chưa hiện ngay, tới lúc chốt sổ mới vào dòng điều chỉnh (N6).
- Đơn năm cũ bị huỷ sau khi sổ tháng 12 đã chốt → điều chỉnh rơi vào tháng 1 năm sau (tức vào số năm sau). Cần kế toán xác nhận cách khai.
- Ghi nhận từ lần soát 2, dùng chung phép của cửa Chi Mai nên không sửa ở đây: hai gói của CÙNG một đơn kết thúc trong cùng một giây, một có hoàn một không → cả hai coi là có hoàn; gói đã đền bù rồi mới kết thúc có hoàn → tiền hoàn thật có thể nhỏ hơn phần máy coi là trả lại. Đơn mua gói đánh dấu THỬ → không tính thuế (đúng phiếu).
- Hộ vượt mốc phải kê khai theo quý: phần "đánh dấu nộp" hiện theo NĂM.
- Chưa thử: tốc độ chốt trên Turso thật, bản Node trên Render, in từ iPhone / máy in A4 thật, chữ từng mục trên eTax Mobile thật.
## Còn
Gộp PR · báo App KH đưa script Google Drive cho chủ quán.

Bộ kiểm `--day-du` 29.12 03:58: PASS 289 · FAIL 0.

HEAD ĐÃ KIỂM: 44adfda3
