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

## Soát độc lập (/ra-soat) — 3 vòng
### Vòng 1 — KHÔNG ĐẠT (chỉ lỗi nhẹ; báo cáo gốc không còn nguyên văn trong phiên, đây là tóm tắt lỗi và cách xử lý)
1. Ảnh mồ côi khi xoá nhãn + câu hợp đồng "cho tới khi chủ quán xoá" không có căn cứ → sửa: server/utils/nhanMon.js `xoa()` xoá ảnh cùng giao dịch, hợp đồng v58 viết lại (commit cb5b340).
2. `MAN_ANH.o` còn chữ cũ → đã sửa; chữ hướng cũ trong tiêu đề ca → đã đổi ở vòng 2.
3. Thiếu đột biến cho 7 chỗ (X1–X7) → thêm 11 đột biến mới, cả 11 BẮT (commit d23219c).

### Vòng 2 — KHÔNG ĐẠT (chỉ lỗi nhẹ), báo cáo nguyên văn
```
KHÔNG ĐẠT, chỉ vì lỗi NHẸ ở hồ sơ và chữ. Code, tiền và bảo mật không có lỗi.
LỖI TÌM ĐƯỢC:
1. viec/ANH-O-2/trang_thai.md:12 — số đột biến / đối chứng cũ (45 · 40) sau vòng sửa; bảng thiếu 11 đột biến vòng 1 — K1 — nhẹ.
2. trang_thai.md Phát hiện bullet 2 — còn viết "ẩn / xoá nhãn KHÔNG xoá ảnh", sai từ nhanMon.js:88 — K1 — nhẹ.
3. cong_cu/thu_NHANMON1.js:4,:265,:471 và thu_NHUCAU1.js:471 — tiêu đề còn "App khách hàng ›" — K1 — nhẹ.
4. Chú thích "ba ô cố định" sai: products.js:328, api.js:474, BanHangMoi.jsx:62, AnhMon.jsx:~67; settings.js:223 còn "thẻ App khách hàng" — K1 — nhẹ.
5. ke_hoach.md dòng 3 — số dòng anhThe.js lệch so với gốc 166b93f — K1 — nhẹ.
6. viec/ANH-APP-1/dot_bien.py:30 — đột biến VS-O-SAI-SO neo chuỗi đã biến mất, chết im lặng — K4 — nhẹ, ngoài Phạm vi.
7. NhanMon.jsx:115 — câu hỏi xoá nhãn không nói ảnh nhóm cũng bị xoá — K5 — nhẹ.
NGHI NGỜ: thu_ANHAPP1 B1e, B3i đỏ sẵn trên gốc; khoiPhuc.js:70 xoá pos_nhan_mon khi khôi phục, ảnh không nằm trong sao lưu (hiếm); thu_ANHO2 chưa có ca "__proto__"; nhật ký không ghi việc xoá ảnh kèm nhãn.
NGHIỆM THU: 10/11 mục có bằng chứng · mục lệch: "bài cũ ANH-APP-1 xanh" (88 ca, đỏ 2 ca sẵn trên gốc).
```
Xử lý vòng sửa 2 (commit b2d2ba2, f9b979d, 325385f, d522cc7, b7094b4, 7226b89): đủ 7 lỗi — số / bảng đột biến, Phát hiện, tiêu đề ca, chú thích trong Phạm vi (hai chỗ ngoài Phạm vi ghi Phát hiện), số dòng kế hoạch, Phát hiện neo ANH-APP-1, câu hỏi xoá nhãn nói rõ ảnh mất + ca G17 / G17b + 2 đột biến VS-XOA-HOI-* (BẮT), thêm `__proto__` vào S10.

### Vòng 3 — ĐẠT, báo cáo (các mục chính)
```
ĐẠT (vòng 3). Không còn lỗi đụng tiền, điểm, ví, bảo mật hay ngoài Phạm vi. Còn 2 lỗi nhẹ và 1 điểm nghi ngờ nhẹ ở hồ sơ.
KIỂM 7 MỤC VÒNG 2: cả 7 đã sửa đúng.
LỖI TÌM ĐƯỢC:
- viec/NHU-CAU-1/dot_bien.py:105-106 (BV-UI-GAN-MAN, VS-UI-SO-NGAY-SO) neo vào AppKhachHang.jsx chuỗi đã bị ANH-O-2 gỡ → khớp 0 lần — K4 — nhẹ, việc cũ ngoài Phạm vi (đã thêm vào Phát hiện).
- NhanMon.jsx:115 — câu hỏi xoá hiện "Ảnh nhóm đã tải…" cho mọi nhãn có ma_he_thong kể cả khi chưa tải ảnh; lời hơi dư — K1/K5 — nhẹ (đã ghi Phát hiện).
NGHI NGỜ: ke_hoach.md còn số dòng ở gốc 166b93f cho Settings.jsx / AppKhachHang.jsx / HOP_DONG (đã ghi Phát hiện); hành vi phía App KH ("App tự ẩn nhóm khi mã vắng khỏi nhan[]") POS không kiểm được; ảnh nhãn ẨN vẫn nằm trong o_co_dinh là chủ ý theo hợp đồng v58.
NGHIỆM THU: 6/6 · mục thiếu: không. Ca thử bắt buộc 5/5.
CHƯA SOÁT ĐƯỢC: không chạy bài thử (theo yêu cầu); không rebuild dist để so băm; không thử tay Chromium / điện thoại.
```
Còn lại chỉ là lỗi nhẹ đã ghi `## Phát hiện` — theo LUAT §6.5 không cần vòng sửa thêm vì không đụng tiền / điểm / ví / bảo mật / ngoài Phạm vi.

## Soát bảo mật
Số lỗi trước lọc: 0 · sau lọc: 0 (không có lỗ nào để chạy bước lọc báo nhầm). Báo cáo của subagent soát:
```
0 lỗ hổng (độ tin cậy cao). Chỉ đọc, không chạy bài thử. Phần client/dist bỏ qua theo yêu cầu.
1. server/utils/anhThe.js:19-23 (O_CO_DINH, 3 → 8 mã) và :32 (hàm tìm của loại 'o'): chỉ THÊM hằng số; dùng Object.hasOwn(O_CO_DINH, p) nên `__proto__` / `constructor` không lọt, mã ngoài danh sách trả 404 KHONG_THAY.
2. PUT/DELETE /api/pos/products/o/:ma/anh (products.js:557, anhThe.js:50-72) vẫn đi qua authenticate + checkPermission('chi_chu_quan'); thân ảnh phải là JPEG/PNG/WebP thật (kiểm byte đầu), có giới hạn kích thước; SQL dùng tham số ?; tên bảng là hằng số trong code. Quyền không bị nới.
3. GET ảnh công khai /o/anh/:id/:phienBan (anhThe.js:73-82) không đổi; id khớp số, phienBan khớp hex; trả đúng byte ảnh kèm nosniff. 5 ô mới chỉ là ảnh công khai có chủ đích (App KH vẽ); không lộ dữ liệu khách, giá hay khoá.
4. server/utils/nhanMon.js:88 (xoá ảnh nhóm khi xoá nhãn): r.ma_he_thong do server gán, không đến từ thân yêu cầu; hasOwnProperty.call chặn khoá prototype; câu xoá nằm trong CÙNG giao dịch tx; route xoá products.js:550 có CHI_CHU nên chỉ chủ quán gọi được. Không tạo đường xoá ảnh mới cho vai khác.
5. GET /api/kh/menu (kh/index.js:212) vẫn gọi anhOCoDinh; chỉ thêm 5 khoá anh (đường dẫn hoặc null), không thêm dữ liệu nhạy cảm.
6. settings.js:223 chỉ đổi chú thích; cổng role !== 'owner' cho so_ngay_mon_moi giữ nguyên; LY_DO chỉ là lời nhật ký.
7. Client: không có dangerouslySetInnerHTML, innerHTML, eval, fetch trần, window.open; quyền do máy chủ kiểm.
8. Chưa thấy lỗi mới ở tiền, điểm, ví, quyền theo khách (IDOR) hay xác thực.
```
SOÁT BẢO MẬT: ĐẠT

## Bộ kiểm toàn bộ (npm test -- --day-du, trên HEAD b7094b4)
ĐẾM: PASS 226 · FAIL 4 · CẢNH BÁO 2. Bốn phép đỏ đều là bài đọc LỊCH SỬ git hoặc danh sách file mà bản chụp nông của máy mây không có (`git rev-parse --is-shallow-repository` = true; `git cat-file -t cbbb809` = không có commit), KHÔNG liên quan ANH-O-2:
- thu_BH2.js G1 — `git log cbbb809..HEAD`: "bad revision" (kho nông).
- thu_SAOLUUDEM1.js B3 — "không đo được" (cần lịch sử commit).
- thu_NDAPI1.js A2 — ĐỎ CẢ TRÊN GỐC 166b93f (`dot_bien.py --cay-goc 166b93f --bai cong_cu/thu_NDAPI1.js` → 89 đạt · 1 hỏng, đúng ca A2).
- thu_INCHU1.js S1 — bài đọc `git log --name-only --grep=^IN-CHU-1:` (thu_INCHU1.js:97) rồi coi mọi file của các commit đó là "đổi"; trong bản chụp nông, commit đó là commit đáy chứa cả cây (1906 file, liệt kê cả file không liên quan như CLAUDE.md, .gitignore) nên báo đỏ. Chạy trên cây gốc dựng từ `git archive` (không có lịch sử) thì xanh 15 · 0. Do kho nông, không do file nào của nhánh này.
Mọi bài thử ANH-O-2 và bài cũ bị đổi đều xanh trong lần chạy này. Hai CẢNH BÁO là dòng cảnh báo có sẵn của bộ kiểm, không do nhánh này thêm.

## Thử tay trên điện thoại (1–3 thao tác cho chủ quán)
1. Quản lý → Cài đặt quán → nút "Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)": phải thấy 4 nhãn, mỗi nhãn một ô ảnh nhỏ + dòng "Ảnh nhóm Nhiều ưu đãi nhất" + ô "số ngày Mới". Tải thử một ảnh cho "Hot" rồi mở Menu App: nhóm Hot hiện ảnh đó (App KH chưa nâng cấp thì chưa đổi — phần App KH ngoài việc này).
2. Cũng ở đó: bấm xem to ảnh vừa tải và "Tải ảnh về"; bấm thùng rác ở nhãn Hot → câu hỏi phải nói "Ảnh nhóm đã tải cho nhãn này cũng bị xoá theo"; bấm "Thôi" để giữ.
3. Vào nút "Nhu cầu món": phải mở thẳng bảng nhu cầu (tiêu đề đúng chữ nút). Ô tìm nhanh gõ "ma so thue" phải ra "Thông tin quán".
