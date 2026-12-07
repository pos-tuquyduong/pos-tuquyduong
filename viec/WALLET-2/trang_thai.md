# WALLET-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/WALLET-2 · cây sạch
- HEAD 057cea6 · FETCH_HEAD 057cea6 (bằng nhau — không kéo)
- git log --oneline -3:
  - 057cea6 PHIEU: WALLET-2 — /toi them khach.the_vi (hop dong v44)
  - 37a7d67 Merge pull request #189 from pos-tuquyduong/viec/THONG-TIN-MON-1
  - cb42702 THONG-TIN-MON-1: chat ban 48 — HEAD DA KIEM 3c693ecf

## Ghi chú môi trường
- Kho mở ở dạng NÔNG (shallow) → `git fetch -q --unshallow origin viec/WALLET-2` trước `npm test` (phiếu dặn; chỉ tải lịch sử, không đổi file).

## Kế hoạch
- `viec/WALLET-2/ke_hoach.md`. Agent phụ soát kế hoạch (chỉ đọc): không ra ngoài Phạm vi, không sót đường song song; góp 3 ý đã làm — thêm ca "/toi KHÔNG
  dựng tệp thẻ" (T6, đếm `theVi.dungThe`), chèn "Ghi chú v44" NGAY TRÊN "Ghi chú v41" (không chen giữa cặp v40/v39 mà thu_HOPDONG_KH cắt), thêm đột biến
  VS-WALLET2-DEM-LUOT-TRUOC giữ thứ tự 503 → 429 (chạy bằng thu_WALLET1 [F]). Ý "gộp vào thu_WALLET1 cho ngắn" không làm: bài riêng rõ hơn, phần dựng chứng
  chỉ giả chép lại ~20 dòng.

## Chỗ vá → đột biến (viec/WALLET-2/dot_bien.py — 20 BẮT / 20 sau vòng sửa 1 (trước: 17/17), đối chứng xanh: thu_WALLET1 84/0 · thu_WALLET2 31/0)
| Chỗ vá | Đột biến |
|---|---|
| server/utils/theVi.js — theViDungDuoc (vế công tắc, vế chứng chỉ, thứ tự, đọc khi tắt) | VS-WALLET2-HAM-BO-VE-BAT · VS-WALLET2-HAM-BO-VE-CAI · VS-WALLET2-DAO-THU-TU · VS-WALLET2-DOC-KHI-TAT |
| server/routes/kh/index.js — /toi the_vi (coTheVi) | BV-WALLET2-TOI · VS-WALLET2-BO-VE-BAT · VS-WALLET2-BO-VE-CAI · VS-WALLET2-CHUOI · BV-WALLET2-BAT-LOI · VS-WALLET2-TOI-TON-LUOT · VS-WALLET2-TOI-DUNG-THE |
| server/routes/kh/index.js — cuaTheVi dùng hàm chung | BV-WALLET2-CUA-HAM-CHUNG · VS-WALLET2-DOC-HAI-LAN · VS-WALLET2-DEM-LUOT-TRUOC |
| server/utils/theVi.js — docChungChi nhớ theo băm 5 biến (vòng sửa 1) | BV-WALLET2-NHO · VS-WALLET2-NHO-MAI · VS-WALLET2-NHO-THIEU-BIEN |
| HOP_DONG_API_KH.md — v44 | BV-WALLET2-HD-MAY-DOC · BV-WALLET2-HD-PHIEN-BAN · BV-WALLET2-HD-GHI-CHU |

## Bài thử
- Mới: `cong_cu/thu_WALLET2.js` (31 ca sau vòng sửa 1; không dùng Chromium — số ca cố định), đăng ký ở `kiem_tra_truoc_khi_giao.js` (chayBaiThat, trước thu_WALLET1).
- Sửa (danh sách trắng khoá /toi, LUAT §6.7): `cong_cu/thu_KH1.js` E1 (16 → 17 khoá), `cong_cu/thu_ANHMON2.js` E6.
- Sửa (LUAT §6.8–6.9): `cong_cu/thu_THONGTINMON1.js` C5 khoá cứng `PHIEN_BAN: 42` → đỏ trên code mới (44) trong `npm test` → bài sửa thường: C5 so ≥ 42
  (như thu_HOPDONG_KH), thêm C5b (v44 không đụng /menu của v42) — đỏ trên gốc.
- Bằng chứng: `viec/WALLET-2/bang_chung_do.txt` (4 bài đỏ trên cây gốc 057cea6, 4 dòng SỐ CA).

## Phát hiện
- `viec/WALLET-1/dot_bien.py`: 3 đột biến BV-WALLET-CONG-TAT, BV-WALLET-503, VS-WALLET-DEM-CA-503 neo vào hai dòng cũ của `cuaTheVi` (`theVi.theViBat()` /
  `theVi.docChungChi()`) — sau WALLET-2 neo khớp 0 lần → HỎNG nếu chạy lại. Hồ sơ việc cũ, ngoài Phạm vi; ba vế đó nay do VS-WALLET2-HAM-BO-VE-BAT,
  VS-WALLET2-HAM-BO-VE-CAI, VS-WALLET2-DEM-LUOT-TRUOC phủ. (Neo các việc cũ trôi là chuyện thường — `viec/HOC-2b/kiem_neo.py` đã báo nhiều HỎNG ở AUDIT-1, P26b.)
- (đã xử lý ở vòng sửa 1) `/toi` khi công tắc BẬT từng mở .p12 mỗi lần gọi — người soát đo 11–23 ms đồng bộ / lần trên chứng chỉ giả → nay nhớ theo băm 5 biến.
- `kiem_tra_truoc_khi_giao.js --day-du` cảnh báo `packages.js:196` route GET có lệnh ghi — có từ trước, không thuộc việc này.

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose, trên HEAD 82b5affa) — chép nguyên báo cáo
```
ĐẠT
LỖI TÌM ĐƯỢC:
 1. server/routes/kh/index.js:264 + :273 (gọi server/utils/theVi.js:49-52 → docChungChi :26-43) — Khi công tắc BẬT, MỖI lần gọi GET /toi
    (cửa App gọi nhiều nhất, không giới hạn lượt — index.js:238-276 không có giuLuot) phải mở .p12 bằng forge (thuần JS, chạy ĐỒNG BỘ, chặn cả tiến trình,
    mà quầy POS chạy chung tiến trình này). Mình đo đúng các bước theVi.js:32-39 trên chứng chỉ giả: 11,4 ms/lần (.p12 3DES), 22,7 ms/lần (AES-256)
    trên máy này. Render mạnh hơn hay yếu hơn thì chưa đo; free tier ~0,1 CPU nên ước chừng gấp nhiều lần. Trước WALLET-2 chỉ /the-vi (≤10 lần/giờ) và màn Cài đặt
    (quay.js:43) tốn khoản này. trang_thai.md "Phát hiện" có nêu nhưng ghi "chưa đo" và so với quay.js:43 — đó là màn nhân viên hiếm khi gọi, không phải cửa
    nóng → so sánh làm nhẹ đi mức ảnh hưởng. Không mở thêm lỗ tấn công mới: /the-vi gốc vốn đã đọc chứng chỉ TRƯỚC giuLuot (index.js:296-298).
    Cách gọn: nhớ kết quả docChungChi theo chuỗi 5 biến môi trường (~4 dòng trong theVi.js; Render đổi biến là khởi động lại); T5 sửa thành "lần
    /toi thứ 2 cùng biến → 0 lần mở .p12". Hoặc ít nhất ghi số đo vào Phát hiện. — khuôn K1 (bổ sung 11.11: đo trước khi kết luận) / LUAT §1.3.
 2. HOP_DONG_API_KH.md:76 ("true khi và chỉ khi … — đúng lúc GET /the-vi trả tệp .pkpass (200)") và TRA_LOI_APPKH.md §2 — nói quá: /the-vi còn có thể 429
    (dòng :79 tự nói ngược lại) hoặc 500 (dungThe / layQrKhach ném lỗi, index.js:297-302). Nên viết "khi đó /the-vi không trả 404 / 503". — K1, lỗi chữ, nhẹ.
NGHI NGỜ:
 - cong_cu/thu_WALLET2.js:146 ca T5 "tắt + chưa cài: 0 lần mở .p12" luôn xanh dù có đột biến (thiếu biến thì docChungChi trả null ở theVi.js:30, trước pkcs12FromAsn1).
   Không hại vì hai ca "chưa đặt + cài" và "tắt + cài" đã bắt VS-WALLET2-DOC-KHI-TAT, nhưng tên ca hứa nhiều hơn ca này kiểm được.
 - Bài thử chưa có ca công tắc hoá đơn BẬT. Theo code index.js:56, themHoaDon dùng spread nên the_vi vẫn giữ; mình suy từ code, không có ca khoá.
KIỂM THEO KHUÔN:
 K3: chạy `dot_bien.py --cay-goc 057cea6` → thu_WALLET2 8 đạt · 22 hỏng; thu_KH1 E1 đỏ (156/1); thu_ANHMON2 E6 đỏ (25/1);
     thu_THONGTINMON1 C5b đỏ (87/1) — khớp bang_chung_do.txt. Bảng chân lý T2/T4 kiểm HÀNH VI qua HTTP (không chỉ kiểm marker): đặt marker suông
     (xuất theViDungDuoc mà không dùng) vẫn đỏ ở T2/T4/T6/T7. `dot_bien.py` → đối chứng xanh (W1 84/0, W2 30/0), 17 BẮT / 17, 0 SỐNG / HỎNG / LẠC.
     Đủ các đột biến phiếu đòi: bỏ vế bật (VS-…-HAM-BO-VE-BAT, -BO-VE-BAT), bỏ vế cài (-HAM-BO-VE-CAI, -BO-VE-CAI), đảo 404/503 (-DAO-THU-TU).
 K4: grep theViBat/docChungChi/daCai/theViDungDuoc trong server + client/src → 3 chỗ gọi: index.js:264, :296 (đã dùng hàm chung); quay.js:43
     (màn Cài đặt cần riêng "đã cài" / "đã bật" — giữ đúng). Cửa trả khach: index.js:125 xác minh, :335 PUT /toi, matKhau.js:27 → dùng hoSo, không có
     the_vi, đúng phiếu. Bài thử khoá danh sách khoá /toi: thu_KH1.js:442, thu_ANHMON2.js:213 (đã sửa). thu_HOSO2.js:147 là xác minh, không đổi.
     Bài khoá PHIEN_BAN: thu_THONGTINMON1 (đã sửa); thu_GIAOMATAI1.js:293 so ≥ 28, không ảnh hưởng. Neo viec/WALLET-1/dot_bien.py:41,46 (và THU_TU :20) chết →
     đã ghi trong Phát hiện, đúng.
 K5: luồng hợp lệ — /toi lúc tắt (thêm 1 truy vấn, false) · bật + cài (true) · lỗi đọc cài đặt (false, 200 — T7) · /the-vi 404/503/429/200
     y như trước (T4 + thu_WALLET1 84/0, có VS-WALLET2-DEM-LUOT-TRUOC) · màn Cài đặt nhân viên không đổi · App cũ bỏ qua trường lạ · hoá đơn bật (spread).
     Không luồng nào bị chặn oan.
 Tiền (P3/P4): không đụng trường tiền nào. P1: không sửa client/src, không cần build.
 Mình chạy lại trên HEAD: thu_WALLET2 30/0 · thu_KH1 157/0 · thu_ANHMON2 26/0 · thu_THONGTINMON1 88/0 · thu_HOPDONG_KH 182/0 · thu_WALLET1 84/0.
ĐƠN GIẢN:
 - cong_cu/thu_THONGTINMON1.js:300-303 C5b: ca về WALLET-2 đặt trong bài của THONG-TIN-MON-1 chỉ để có "ca đỏ trên gốc" (LUAT §6.9), lặp lại ý T9 của
   thu_WALLET2. Đúng luật nhưng rườm; chỉ đổi C5 thành ≥ 42 (như thu_HOPDONG_KH, thu_GIAOMATAI1) là đủ nếu luật cho lấy T9 làm bằng chứng đỏ.
 - cong_cu/thu_WALLET2.js:46-59 chép nguyên hàm dựng chứng chỉ giả của thu_WALLET1 (~14 dòng). Chấp nhận được; nếu có bài Ví thứ ba thì nên tách thành tiện ích chung.
 - Code thật ~10 dòng, gọn, đặt đúng chỗ (hàm chung ở utils/theVi.js, route chỉ gọi). Đây không phải tính năng tiền nên không cần quy tắc đối soát.
NGHIỆM THU:    4/5 mục đủ bằng chứng · mục chưa đủ: A4 (phần `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` — phiên chính làm sau)
CHƯA SOÁT ĐƯỢC: `npm test` toàn bộ, `--day-du`, `cong.js chay` (chưa chạy). Thời gian mở .p12 trên Render và với chứng chỉ Apple thật (mình chỉ đo chứng chỉ giả
  trên máy này). Tần suất App KH gọi /toi (thuộc kho APP-KH, không đọc được ở đây). Commit có dùng `git add -A` hay không thì không kiểm được; diff chỉ chứa file trong Phạm vi.
BÀI HỌC:
 - NGUYÊN TẮC (KHUON_LOI K1/K4): dùng lại "MỘT vị từ" trên một cửa NÓNG thì phải đo chi phí của vị từ đó trước (ở đây là giải mã PKCS#12 đồng bộ
   11–23 ms/lần, chạy chung tiến trình với quầy); "chưa đo" + so với một màn hiếm khi gọi không đủ làm căn cứ.
 - KHOÁ (nếu thêm phần nhớ kết quả): ca thu_WALLET2 "N lần /toi cùng biến môi trường → ≤ 1 lần mở .p12" + đột biến bỏ phần nhớ.
 - NGUYÊN TẮC (K3): ca "0 lần đọc khi tắt" chỉ có ý nghĩa khi có đủ chứng chỉ để đọc — ca không có chứng chỉ thì bỏ dòng đếm hoặc ghi rõ là ca đối chứng.
```
(rút gọn phần "NGHIỆM THU" chi tiết từng mục A1–A5: A1 theVi.js:49-53, index.js:296-297, :264, T1/T4/T5 · A2 index.js:273, T2/T6/T7 · A3 hợp đồng :3, :39, :74-80, T9,
thu_HOPDONG_KH 182/0, loi.js không đổi · A4 bài thử + đột biến có · A5 TRA_LOI_APPKH.md.)

### Vòng sửa 1 (máy) — làm theo lỗi 1, 2 và nghi ngờ 1
- Lỗi 1: nhớ kết quả mở chứng chỉ theo đúng 5 biến môi trường trong theVi.js (đổi biến → đọc lại); T5 viết lại: cùng biến → /toi + /the-vi + 10 lần /toi tổng ĐÚNG
  1 lần mở .p12; đổi mật khẩu sai → the_vi false ngay (không dùng kết quả nhớ cũ); đột biến BV-WALLET2-NHO (bỏ nhớ) + VS-WALLET2-NHO-MAI (nhớ không theo biến).
- Lỗi 2: sửa câu ở "Ghi chú v44" và TRA_LOI_APPKH §2 → "khi đó /the-vi không trả 404 / 503".
- Nghi ngờ 1: bỏ dòng đếm ở các trạng thái chưa cài (không có gì để đọc).
- Nghi ngờ 2 (hoá đơn bật): không thêm ca — themHoaDon dùng `{ ...khach, hoa_don }` (index.js:56), ghi lại đây.
- Đơn giản 1 (C5b): giữ — LUAT §6.9 đòi bài sửa có ca đỏ trên gốc; cổng A11 chạy theo TỪNG file bài thử.
