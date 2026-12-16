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
- ĐÃ XỬ LÝ (sau cổng A11 đỏ): cong_cu/thu_ANHAPP1.js B1e (đếm 6 bảng, thật là 7 từ NHATKY-CAIDAT-1: server/routes/backup.js:218) và B3i (xoá quà nay bọc bằng `nk.ghi` thay vì `trongGiaoDich`: server/routes/rewards.js:162) đỏ SẴN trên gốc 166b93f, không do ANH-O-2; phiếu bắt ANH-APP-1 xanh và cổng A11 chạy bài này nên đã sửa đúng hai ca cho khớp code thật (commit 7fb3b7d) → 88 · 0. Bài này vẫn không nằm trong `npm test`; đề xuất đưa vào bộ kiểm ở việc sau.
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
NGHI NGỜ: thu_ANHAPP1 B1e, B3i đỏ sẵn trên gốc (sau đó đã sửa, 88 · 0); khoiPhuc.js:70 xoá pos_nhan_mon khi khôi phục, ảnh không nằm trong sao lưu (hiếm); thu_ANHO2 chưa có ca "__proto__"; nhật ký không ghi việc xoá ảnh kèm nhãn.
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
SAU ĐÓ: chạy `git fetch -q --unshallow origin viec/ANH-O-2` (skill bước 1.3 cho phép — chỉ tải thêm lịch sử, không đổi file) → kho đầy đủ; bốn bài trên chạy lại đều XANH (thu_INCHU1 S1 "10 file" · thu_BH2 100 · 0 · thu_NDAPI1 90 · 0 · thu_SAOLUUDEM1 40 · 0) — xác nhận bốn đỏ là do kho nông, không do nhánh này. Cổng `cong.js chay` bên dưới chạy lại `--day-du` trên kho đầy đủ và ĐẠT.

## Thử tay trên điện thoại (1–3 thao tác cho chủ quán)
1. Quản lý → Cài đặt quán → nút "Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)": phải thấy 4 nhãn, mỗi nhãn một ô ảnh nhỏ + dòng "Ảnh nhóm Nhiều ưu đãi nhất" + ô "số ngày Mới". Tải thử một ảnh cho "Hot" rồi mở Menu App: nhóm Hot hiện ảnh đó (App KH chưa nâng cấp thì chưa đổi — phần App KH ngoài việc này).
2. Cũng ở đó: bấm xem to ảnh vừa tải và "Tải ảnh về"; bấm thùng rác ở nhãn Hot → câu hỏi phải nói "Ảnh nhóm đã tải cho nhãn này cũng bị xoá theo"; bấm "Thôi" để giữ.
3. Vào nút "Nhu cầu món": phải mở thẳng bảng nhu cầu (tiêu đề đúng chữ nút). Ô tìm nhanh gõ "ma so thue" phải ra "Thông tin quán".

## Bài học
KHOÁ (đã thành bài thử trong Phạm vi, đỏ trên gốc trước — không còn việc đề xuất):
- Ảnh gắn theo dòng dữ liệu → hỏi "xoá dòng thì ảnh đi đâu": ca S13a–c (ẩn giữ ảnh, xoá nhãn tự thêm không đụng ảnh, xoá Hot xoá ảnh `hot`) + đột biến BV-XOA-NHAN-GIU-ANH / VS-XOA-NHAN-XOA-SAI-O / VS-XOA-NHAN-TU-THEM-XOA-ANH. Lý do: vòng soát 1 bắt lỗi ảnh mồ côi mà bài thử đầu không phủ.
- Bài giao diện dựng hook giả cần ca nhánh lỗi / thiếu khoá: G12–G13, G15 (tải ô lỗi → không vẽ ô; đọc số ngày lỗi → không vẽ ô). Lý do: soát vòng 1 báo bài chỉ phủ đường thuận.
- Chữ trong nhật ký và lời cảnh báo phải có ca + đột biến: L1/L2 (LY_DO, MAN_ANH.o), G17/G17b (câu hỏi xoá nhãn báo mất ảnh), cùng 5 đột biến VS-LY-DO-* / VS-MAN-ANH-O-CU / VS-XOA-HOI-*.
NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md`, ngoài Phạm vi nên máy KHÔNG tự sửa — chat soát duyệt):
- K1/K4: một bản vá đổi một sự thật hồ sơ ("ẩn/xoá nhãn không xoá ảnh" → "xoá hẳn thì xoá ảnh") phải `grep` MỌI câu cùng nghĩa trong hồ sơ, kể cả `## Phát hiện`, và chạy lại `dot_bien.py --liet-ke | wc -l` / `--so-ca` để sửa MỌI con số sau mỗi vòng sửa. Đã gây: vòng 2 bắt `trang_thai.md` ghi "45 đột biến" khi thật là 56.
- K4: gỡ một khối giao diện khỏi file cũ thì grep neo của MỌI `viec/*/dot_bien.py`, không chỉ việc liền kề (ANH-APP-1 và NHU-CAU-1 đều neo chuỗi đã bị gỡ — chết im lặng, khớp 0 lần). Đã gây: vòng 3 mới thấy NHU-CAU-1 sau khi vòng 2 đã thấy ANH-APP-1.
- K5: lời cảnh báo cho người dùng ("ảnh đã tải … bị xoá") chỉ hiện khi điều kiện thật sự đúng (có ảnh), không chỉ dựa vào "nhãn có mã cố định".
- K1: số dòng trích trong `ke_hoach.md` ghi rõ là số của commit nào (gốc 166b93f) — tệp trộn số gốc và số hiện tại làm người sau đối chiếu sai.
- K7 (kho nông): máy mây mở từ bản chụp nông (`git rev-parse --is-shallow-repository` = true) nên bốn bài đọc lịch sử git (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2, thu_INCHU1 S1) đỏ ở `npm test` mà không liên quan việc đang làm; ghi sẵn trong báo cáo, và chạy `git fetch --unshallow` ở bước 1 nếu muốn bộ kiểm sạch.
BỎ (chỉ xảy ra một lần):
- Lệnh bị người gác chặn vì gộp `python3 … && git …` / heredoc có tên file được bảo vệ: chỉ là cách gõ lệnh, tách lệnh là xong.
- Ca G1 đầu tiên sập khối G trên gốc (G4 gọi `cu('hot')` undefined): đỏ đúng chỗ, không đổi gì thêm.
DỌN: chưa thấy lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đã có phép kiểm làm thay trong việc này (không đề xuất xoá).

## Báo cáo 7 mục
```
VIỆC:        ANH-O-2 — ảnh 5 nhóm đặc biệt Menu App (ban_chay · moi · hot · dac_biet · uu_dai) + nút "Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)" và "Nhu cầu món" ở Cài đặt quán
ĐÃ SỬA:      server/utils/anhThe.js:19-23 (O_CO_DINH 3 → 8 mã, số lưu 4–8); server/utils/nhanMon.js:88 (xoá hẳn nhãn xoá luôn ảnh nhóm, cùng giao dịch); LY_DO ở nhanMon.js / nhuCau.js;
             client/src/pages/CaiDat/NhanMon.jsx (ô ảnh mỗi nhãn có mã + dòng "Nhiều ưu đãi nhất" + ô số ngày "Mới" dời từ thẻ App khách hàng + câu xoá báo mất ảnh);
             AppKhachHang.jsx (bỏ NhanMon / NhuCau / số ngày — lựa chọn riêng của mình, chờ chủ quán xác nhận); menu.js:84-85 (hai nút) + từ khoá; theCaiDat.js; Settings.jsx (hai thẻ mở thẳng khối);
             HOP_DONG_API_KH.md v58 (5 khoá mới o_co_dinh.*, ghi chú, nhật ký — số 58 là tạm); client/dist build lại; kiem_tra_truoc_khi_giao.js (chỉ THÊM dòng chayBaiThat thu_ANHO2.js)
BÀI THỬ:     cong_cu/thu_ANHO2.js chạy trên gốc 166b93f → ĐỎ (9 đạt · 30 hỏng: S1–S3, S5–S9, S11, S13a, S13c, G1, G3, L1, L2, N1, N2, N4–N7, H1–H4…); sau vá → XANH 53 · 0; 58/58 đột biến BẮT, đối chứng xanh;
             bài cũ đổi (ANHAPP1 · GIAODIEN2 · GONMENU1 · GONMENU2 · NHANMON1 · NHUCAU1) đỏ trên gốc, xanh sau vá (bang_chung_do.txt, có dòng SỐ CA); thu_ANHAPP1 B1e, B3i đỏ sẵn trên gốc (ngoài npm test, đã ghi Phát hiện)
ĐÃ RÀ K4:    grep `O_CO_DINH|anhOCoDinh|o_co_dinh` toàn server/ và client/src/ → mọi chỗ gọi đều đi qua anhOCoDinh (products.js:328 · kh/index.js:212,219), 2 chỗ chú thích ngoài Phạm vi ghi Phát hiện;
             grep `DELETE FROM pos_nhan_mon` → nhanMon.js:87 (đã xoá ảnh kèm) + khoiPhuc.js:70 (ghi Phát hiện);
             grep `<NhanMon|<NhuCau|so_ngay_mon_moi` ở client/src/pages/CaiDat → chỉ còn Settings.jsx / NhanMon.jsx;
             grep neo `viec/*/dot_bien.py` → ANH-APP-1 và NHU-CAU-1 chết im lặng (ghi Phát hiện); grep `Object.hasOwn` trong client/src → 0 (đã đổi hasOwnProperty.call)
CHƯA KIỂM:   không thử trên điện thoại / Chromium thật (giao diện chỉ dựng bằng esbuild + hook giả, bố cục dòng nhãn có thêm ô ảnh chưa nhìn bằng mắt); phía App KH (vẽ ảnh nhóm, tự ẩn nhóm khi mã vắng khỏi nhan[]) POS không kiểm được;
             không chạy trên Turso thật; `npm test`: 4 bài đỏ do kho nông của máy mây (BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2 đỏ cả trên gốc, INCHU1 S1) — không do nhánh này nhưng chưa chạy được trên kho đầy đủ; thu_ANHAPP1 B1e/B3i đỏ sẵn đã sửa cho khớp code thật (bài ngoài `npm test`, chỉ cổng A11 chạy nó); khôi phục sao lưu có thể để ảnh mồ côi (hiếm); PHIEN_BAN 58 là số tạm (chat đánh số lại khi merge)
GIT:         28 commit trên viec/ANH-O-2 từ PHIEU 166b93f (kể cả commit hồ sơ cuối) (xem log cuối câu trả lời); chưa merge, không PR
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 5 (đề xuất ngoài Phạm vi) · BỎ 2 — chi tiết ở ## Bài học
```

## Nghiệm thu — đếm từng mục
1. 5 mã vào O_CO_DINH, số lưu mới, không bảng / cửa / bước nâng cấp mới: anhThe.js:19-23, ca S6 · S7. ✓
2. `/api/kh/menu` có 8 khoá, chỉ thêm khoá: kh/index.js:212,219 qua anhOCoDinh, ca S1–S4 · S8. ✓
3. Ô ảnh ở Nhãn món + dòng "Nhiều ưu đãi nhất", nhãn tự thêm không ô, xem to + "Tải ảnh về": NhanMon.jsx:102,127-131, ca G1–G7 · G11 · G14. ✓
4. Hai nút trong "Cài đặt quán" mở thẳng khối + từ khoá Thông tin quán: menu.js:76,84-85, theCaiDat.js, Settings.jsx, ca N1–N7 · G8–G10. ✓
5. Hợp đồng: 5 khoá, PHIEN_BAN 58, nhật ký cuối: HOP_DONG_API_KH.md, ca H1–H3 · thu_HOPDONG_KH 220 · 0. ✓
6. Ảnh / số cũ không đổi, 3 ô cũ chạy (K5): ca S4 · S7, đột biến VS-DOI-SO-CU. ✓
Ca thử bắt buộc: 8 khoá + null trước khi tải + tải `hot` chỉ `hot` có đường dẫn (S1–S4) ✓ · mã lạ `abc` bị từ chối (S10) ✓ · nhân viên không quyền → 403 (S11) ✓ · bài cũ ANH-APP-1 (B2j, B4d, B4o sửa đúng danh sách; B1e/B3i đỏ sẵn trên gốc) / ANH-THE-1 / NHAN-MON-1 / NHU-CAU-1 xanh ✓* · nút mở đúng khối + đột biến mỗi chỗ vá (N1–N7, 58 đột biến) ✓. (*) ANH-APP-1: 2 ca (B1e, B3i) đã đỏ sẵn trên gốc từ NHATKY-CAIDAT-1 — đã sửa cho khớp code thật để bài xanh 88 · 0 như phiếu bắt (commit 7fb3b7d, ghi ở Phát hiện).

## Cổng chạy (cong.js chay)
Lần 1 (kho nông) ĐỎ 3 lý do: [A13] `--day-du` đỏ vì 4 bài đọc lịch sử git (xem trên); [A11] cong_cu/thu_ANHAPP1.js đỏ (B1e, B3i đỏ sẵn từ NHATKY-CAIDAT-1 — đã sửa, commit 7fb3b7d, bài 88 · 0). Sau khi sửa và tải đủ lịch sử, lần 2 trên HEAD 0940a1d:
· CẢNH BÁO A16: `cong_cu/thu_ANHO2.js` chạy trên gốc in 39 ca ≠ 53 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
(Cảnh báo A16 là đúng dự kiến: trên gốc khối G của bài sập ở G4 vì `cu('hot')` không có, nên chỉ in 39 ca; bang_chung_do.txt đã ghi rõ "bài sập ở khối G tại G4 trên gốc".)

HEAD ĐÃ KIỂM: 0940a1d
