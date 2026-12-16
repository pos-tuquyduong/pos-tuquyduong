# ANH-O-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh viec/ANH-O-2 · không kéo (đã đủ commit của origin) · HEAD = FETCH_HEAD = 166b93f.
```
166b93f PHIEU: ANH-O-2 — ảnh 5 nhóm đặc biệt Menu App + nút Nhãn món / Nhu cầu món
f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1
038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8
```
Model phiên này: Sonnet 5.5 (không đổi giữa phiên tính tới lúc ghi).

## Bảng chỗ vá → đột biến (viec/ANH-O-2/dot_bien.py — 58 đột biến, cả 58 BẮT, đối chứng bản chưa đột biến XANH 53 · 0 — đếm bằng `--liet-ke`)
| Chỗ vá | Đột biến |
|---|---|
| server/utils/anhThe.js `O_CO_DINH` 5 mã mới | BV-MA-BAN-CHAY · BV-MA-MOI · BV-MA-HOT · BV-MA-DAC-BIET · BV-MA-UU-DAI · VS-UU-DAI-TRUNG-SO-THE · VS-HOT-TRUNG-SO-MOI · VS-DOI-SO-CU · VS-MA-LA-KE-THUA · VS-QUYEN-MO-QUAN-LY · VS-ANH-O-CHI-3-KHOA |
| server/routes/kh/index.js + products.js (hai cửa trả `o_co_dinh`) | VS-KH-MENU-CHI-3-KHOA · VS-QUAY-CHI-3-KHOA |
| NhanMon.jsx ô ảnh + dòng "Nhiều ưu đãi nhất" | BV-NHANMON-BO-O-ANH · VS-O-ANH-CHO-NHAN-TU-THEM · BV-NHANMON-BO-UU-DAI · VS-O-ANH-SAI-MA · VS-O-ANH-SAI-LOAI · VS-O-ANH-KHONG-DOC-O-CO-DINH · VS-O-ANH-MOI-NGUOI-DOI · VS-ONDOI-GHI-NHAM-O · BV-NHANMON-BO-DONG-UU-DAI |
| NhanMon.jsx ô số ngày "Mới" + AppKhachHang.jsx gỡ khối | BV-SO-NGAY-RA-KHOI-NHANMON · VS-SO-NGAY-LUU-SAI-KHOA · VS-SO-NGAY-MAC-DINH-SAI · VS-APPKH-GIU-SO-NGAY |
| menu.js hai nút + từ khoá | BV-NUT-NHAN-MON · BV-NUT-NHU-CAU · VS-NUT-NHAN-MON-QUYEN-RONG · VS-NUT-NHU-CAU-QUYEN-RONG · VS-NUT-NHAN-MON-SAI-CHU · BV-TUKHOA-DANG-KY · BV-TUKHOA-MA-SO-THUE |
| theCaiDat.js + Settings.jsx hai thẻ | BV-THE-NHAN-MON · VS-THE-NHU-CAU-QUYEN-RONG · BV-TEN-THE-NHAN-MON · VS-TEN-THE-NHU-CAU-LECH · BV-MOUNT-NHAN-MON · BV-MOUNT-NHU-CAU |
| HOP_DONG_API_KH.md v58 | BV-HD-PHIEN-BAN · BV-HD-NHAT-KY · BV-HD-MAY-DOC-UU-DAI · BV-HD-MAY-DOC-HOT · BV-HD-BANG-MENU |
| client/dist build lại | BV-QUEN-BUILD |
| nhanMon.js `xoa()` xoá luôn ảnh nhóm (vòng sửa 1) | BV-XOA-NHAN-GIU-ANH · VS-XOA-NHAN-XOA-SAI-O · VS-XOA-NHAN-TU-THEM-XOA-ANH |
| NhanMon.jsx nhánh lỗi tải ảnh ô / số ngày + tên ô (vòng sửa 1) | VS-O-ANH-VE-MA-LA · VS-O-ANH-LOI-TAI-VAN-VE · VS-O-ANH-TEN-RONG · VS-SO-NGAY-LOI-TAI-HIEN-7 · VS-SO-NGAY-LUU-KHONG-KHOA |
| chữ nhật ký (LY_DO nhãn / nhu cầu, MAN_ANH.o) (vòng sửa 1) | VS-LY-DO-NHAN-CU · VS-LY-DO-NHU-CAU-CU · VS-MAN-ANH-O-CU |
| NhanMon.jsx câu hỏi xoá nhãn báo mất ảnh nhóm (vòng sửa 2) | VS-XOA-HOI-KHONG-NOI-ANH · VS-XOA-HOI-NHAC-ANH-LUON |

## Câu hỏi
(chưa có)

## Phát hiện
- ANH-O-2 tự chọn: tách Nhãn món + Nhu cầu ra KHỎI thẻ "App khách hàng" (mỗi việc một chỗ) thay vì giữ ở cả hai nơi — phiếu nói "mở THẲNG tới khối", không nói gỡ khỏi thẻ cũ. Chat soát xác nhận lại; quay về giữ cả hai chỗ chỉ cần thêm lại `<NhanMon />` `<NhuCau />` vào AppKhachHang.jsx (và trả hai bài NHANMON1 B6g / NHUCAU1 A5f).
- ĐÃ XỬ LÝ (vòng sửa 1): ảnh nhóm đi theo nhãn — ẨN nhãn giữ ảnh (hiện lại là có lại), XOÁ HẲN nhãn có mã cố định thì xoá luôn ảnh trong CÙNG giao dịch (server/utils/nhanMon.js `xoa`, ca S13a–c, G17); câu hỏi xác nhận xoá nói rõ ảnh cũng mất. Còn một đường nhỏ ngoài phiên này: khôi phục sao lưu (server/utils/khoiPhuc.js `DELETE FROM pos_nhan_mon` rồi nạp từ Excel; bảng `pos_anh_the_them` không nằm trong sao lưu) có thể để lại ảnh mồ côi — hiếm, giống nhóm và quà hiện có; việc riêng nếu chủ quán muốn.
- Chú thích ngoài Phạm vi còn ghi "ba ô cố định": client/src/utils/api.js:474, client/src/pages/BanHang/BanHangMoi.jsx:62 (chỉ chú thích, không ảnh hưởng chạy).
- viec/ANH-APP-1/dot_bien.py:30 (đột biến VS-O-SAI-SO) neo chuỗi `{ tat_ca: 1, nap: 2, the: 3 }` đã không còn trong anhThe.js (nay viết nhiều dòng) → đột biến cũ khớp 0 lần, chết im lặng; file việc cũ, ngoài Phạm vi — đề xuất sửa neo ở việc sau.
- cong_cu/thu_ANHAPP1.js B1e (đếm 6 bảng, thật là 7 từ NHATKY-CAIDAT-1) và B3i đỏ SẴN trên gốc 166b93f (không liên quan ANH-O-2); bài này không nằm trong `npm test`. Đề xuất việc nhỏ: sửa hai ca hoặc đưa bài vào bộ kiểm.
- server/utils/nhatKyCaiDat.js:34 xếp khoá `so_ngay_mon_moi` vào nhóm nhật ký "App khách hàng" — ô số ngày nay đứng ở Nhãn món; chỉ lệch nhãn nhóm trong nhật ký, chưa đổi.
- Chữ chỉ đường cũ còn lại ngoài Phạm vi: client/src/index.css:1081 (chú thích), client/src/utils/thongTinMon.js:4 (chú thích), server/thong_bao/... không liên quan. Đã đổi LY_DO nhật ký ở server/utils/nhanMon.js + nhuCau.js (ghi "Cài đặt quán › Nhãn món" / "› Nhu cầu món") và hai câu trong HOP_DONG_API_KH.md (ghi chú v52, v37).
- viec/NHU-CAU-1/dot_bien.py:105-106 (BV-UI-GAN-MAN, VS-UI-SO-NGAY-SO) neo vào AppKhachHang.jsx các chuỗi `"      <NhuCau />\n"` và `settings: { so_ngay_mon_moi: soNgay.trim() }` — ANH-O-2 đã gỡ khỏi file đó nên hai đột biến cũ khớp 0 lần. File việc cũ, ngoài Phạm vi; cùng loại với dòng ANH-APP-1 ở trên — đề xuất sửa neo (hoặc đổi sang NhanMon.jsx) ở việc sau.
- NhanMon.jsx:115 câu hỏi xoá nhãn có mã cố định luôn nói "Ảnh nhóm đã tải … cũng bị xoá theo" kể cả khi chưa tải ảnh nào; chỉ là lời hơi dư (không mất dữ liệu).
- ke_hoach.md: số dòng của Settings.jsx / AppKhachHang.jsx / HOP_DONG là số ở gốc 166b93f lúc lập kế hoạch, không phải code hiện tại.
