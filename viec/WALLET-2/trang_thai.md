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

## Chỗ vá → đột biến (viec/WALLET-2/dot_bien.py — 24 BẮT / 24 sau vòng sửa 3 (vòng sửa 2: 24/24; vòng sửa 1: 20/20; trước: 17/17), đối chứng xanh: thu_WALLET1 84/0 · thu_WALLET2 35/0)
| Chỗ vá | Đột biến |
|---|---|
| server/utils/theVi.js — theViDungDuoc (vế công tắc, vế chứng chỉ, thứ tự, đọc khi tắt) | VS-WALLET2-HAM-BO-VE-BAT · VS-WALLET2-HAM-BO-VE-CAI · VS-WALLET2-DAO-THU-TU · VS-WALLET2-DOC-KHI-TAT |
| server/routes/kh/index.js — /toi the_vi (coTheVi) | BV-WALLET2-TOI · VS-WALLET2-BO-VE-BAT · VS-WALLET2-BO-VE-CAI · VS-WALLET2-CHUOI · BV-WALLET2-BAT-LOI · VS-WALLET2-TOI-TON-LUOT · VS-WALLET2-TOI-DUNG-THE |
| server/routes/kh/index.js — cuaTheVi dùng hàm chung | BV-WALLET2-CUA-HAM-CHUNG · VS-WALLET2-DOC-HAI-LAN · VS-WALLET2-DEM-LUOT-TRUOC |
| server/utils/theVi.js — docChungChi nhớ theo băm 5 biến (vòng sửa 1) | BV-WALLET2-NHO · VS-WALLET2-NHO-MAI · VS-WALLET2-NHO-THIEU-P12 · VS-WALLET2-NHO-THIEU-MAT-KHAU · VS-WALLET2-NHO-THIEU-TYPE-ID · VS-WALLET2-NHO-THIEU-TEAM-ID · VS-WALLET2-NHO-THIEU-WWDR |
| HOP_DONG_API_KH.md — v44 | BV-WALLET2-HD-MAY-DOC · BV-WALLET2-HD-PHIEN-BAN · BV-WALLET2-HD-GHI-CHU |

## Bài thử
- Mới: `cong_cu/thu_WALLET2.js` (35 ca sau vòng sửa 3; không dùng Chromium — số ca cố định), đăng ký ở `kiem_tra_truoc_khi_giao.js` (chayBaiThat, trước thu_WALLET1).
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

## Soát độc lập — vòng 2 (/ra-soat, agent general-purpose mới, trên HEAD 35103904) — chép nguyên báo cáo
```
ĐẠT (có 3 lỗi nhẹ cần sửa ở vòng sau. Không lỗi nào đụng tiền, điểm, ví hay làm lộ thông tin ra câu trả lời hoặc log.)
LỖI TÌM ĐƯỢC:
 1. cong_cu/thu_WALLET2.js:188-198 (T5c) + viec/WALLET-2/dot_bien.py:48 — bài thử chưa khoá đủ "băm ĐÚNG 5 biến". Chú thích ở theVi.js:46-48 hứa vậy, và có hằng
    số BIEN_CHUNG_CHI ở :48. Nhưng T5c chỉ đổi PASS_MAT_KHAU. Ở bảng chân lý (:127-135), mọi lần đổi chứng chỉ đều đổi cả 5 biến cùng lúc. Đột biến dựng ở scratchpad:
    - băm chỉ còn ['PASS_MAT_KHAU'] → thu_WALLET2 31 đạt · 0 hỏng (SỐNG).
    - bỏ PASS_TYPE_ID → thu_WALLET2 31/0, thu_WALLET1 84/0 (SỐNG ở cả hai bài).
    - bỏ PASS_TEAM_ID → thu_WALLET2 31/0, thu_WALLET1 84/0 (SỐNG ở cả hai bài).
    - bỏ PASS_CHUNG_CHI_P12 → thu_WALLET1 đỏ 1 ca (tình cờ — A4 ra 429), không phải ca nhắm vào phần nhớ.
    - bỏ PASS_WWDR_PEM → thu_WALLET1 đỏ.
    Bộ đột biến chỉ thử 1/5 vế. Hậu quả nếu sau này ai rút bớt danh sách: đổi PASS_TYPE_ID mà tiến trình không khởi động lại thì thẻ vẫn ký bằng typeId cũ
    (Render đổi biến là khởi động lại → production hiện chưa có hại). Cách gọn: T5c chạy vòng qua cả 5 biến, mỗi biến kiểm "mở .p12 lại đúng 1 lần"; thêm đột
    biến bỏ từng biến khỏi băm. — K3 (bổ sung 11.11: đột biến cho TỪNG vế kiểm).
 2. server/utils/theVi.js:47 — chú thích "Chỉ giữ băm (không giữ thêm bản sao chứng chỉ / mật khẩu)" sai so với code: daNho.cc (:49, :52) giữ suốt đời tiến trình
    đối tượng moChungChi trả về (signerCert PEM + signerKey khoá riêng ĐÃ GIẢI MÃ). Rủi ro thực gần như không đổi (process.env vốn đã giữ .p12 + mật khẩu), nhưng
    chú thích là khẳng định sai. Sửa thành "giữ băm 5 biến + chứng chỉ đã mở (trong bộ nhớ tiến trình, không ghi log / không trả ra)". — K1 (TU-CHAY-6).
 3. viec/WALLET-2/TRA_LOI_APPKH.md:18 — "POS nhớ kết quả kiểm chứng chỉ nên `/toi` không chậm thêm" nói quá: mỗi /toi vẫn thêm một truy vấn pos_settings
    (theVi.js:57 theViBat, tuần tự sau docDongY ở index.js:272-273 — trên Render là một lượt mạng tới Turso) + một lần băm sha256 (theVi.js:51). Nên viết "không mở
    chứng chỉ mỗi lần; chỉ thêm một lần đọc cài đặt". — K1, lỗi chữ, nhẹ.
NGHI NGỜ:
 - theVi.js:46 và tên ca thu_WALLET2.js:167 ghi "10–20 ms", số đo vòng 1 là 11,4–22,7 ms → nên "~10–25 ms" hoặc trích đúng số.
 - Đối tượng cc nhớ chung dùng lại ở /the-vi (index.js:296-299 → dungThe :68-78). grep server/ + cong_cu/: không chỗ nào sửa cc; dungThe chỉ đọc chuỗi, dựng đối
   tượng MỚI cho PKPass (:70). Chưa có khoá chặn về sau — có thể Object.freeze ở :40.
 - T5 "bật + đã cài" (thu_WALLET2.js:148) đo được "1 lần" nhờ hàng ngay trước (bật + chưa cài) xoá biến làm băm đổi — ca vẫn đúng, nhưng phụ thuộc thứ tự BANG.
KIỂM THEO KHUÔN:
 1. K3 — có giá trị, trừ lỗi 1. `dot_bien.py --cay-goc 057cea6` → thu_WALLET2 7/24, thu_KH1 E1 đỏ (156/1), thu_ANHMON2 E6 đỏ (25/1), thu_THONGTINMON1 C5b đỏ (87/1),
    khớp bang_chung_do.txt. Bài HEAD trên server ở 2710e5a1: 29 đạt · 2 hỏng (T5 "1 + 1", T6 "10 lần"), khớp. Ca đếm mở .p12 đo HÀNH VI. dot_bien.py: đối chứng
    xanh (84/0, 31/0), 20 BẮT / 20.
 2. K4 — 1 chỗ gọi moChungChi (theVi.js:52), 3 chỗ qua phần nhớ: quay.js:43 daCai (ý nghĩa không đổi, rẻ hơn; thu_WALLET1 A3/A4 xanh), index.js:264, :296.
    Không chỗ nào đi vòng. Chưa xử lý: lỗi 1.
 3. K5 — khởi động đã cài → mở 1 lần; thiếu biến → null được nhớ; bật công tắc về sau → mở lần đầu; đổi biến trong tiến trình → mở lại (T5c); Render đổi biến →
    khởi động lại; yêu cầu đồng thời → docChungChi đồng bộ, không đua; chứng chỉ hết hạn → như cũ; /the-vi 404/503/429/200 → T4 + thu_WALLET1 84/0. Không chặn oan.
 4. K1 — lỗi 2, 3, nghi ngờ 1. Còn lại khớp (trang_thai.md:20, :30; bang_chung_do 7/24, 29/2; Ghi chú v44 "KHÔNG trả 404 / 503 (vẫn có thể 429)" khớp index.js:296-298).
 5. Tiền — không đụng. 6. P1 — không có file client/. 8. Đơn giản — phần nhớ ~6 dòng, đúng chỗ; sha256 hợp lý. Góp ý Object.freeze; T5c xem lỗi 1.
NGHIỆM THU:    4/5 mục đủ bằng chứng · mục thiếu: A4 (npm test, --day-du, /ra-soat vòng 2, cong.js chay phiên chính đang chạy; phần nhớ thiếu đột biến từng biến — lỗi 1)
 A1 có (theVi.js:60-64, index.js:296-297, :264, T1/T4, DAO-THU-TU) · A2 có (index.js:273, T2, T6, T7) · A3 có (PHIEN_BAN 44, bảng, Ghi chú v44, máy đọc, nhật ký;
 thu_HOPDONG_KH 182/0) · A4 bài thử + đột biến có (không Chromium) · A5 có (TRA_LOI_APPKH.md:12-18).
CHƯA SOÁT ĐƯỢC: npm test toàn bộ, --day-du, cong.js chay. Số ca thu_KH1 / thu_ANHMON2 / thu_THONGTINMON1 trên HEAD (không chạy lại). Thời gian mở chứng chỉ Apple
 thật + độ trễ Turso trên Render. Render đổi biến có khởi động lại thật không (suy theo cách Render làm). Đột biến tự dựng ở scratchpad m1…m6, kho không bị đụng.
BÀI HỌC:
 - KHOÁ: thu_WALLET2 T5c đổi lần lượt TỪNG biến trong BIEN_CHUNG_CHI, mỗi biến kiểm "mở .p12 lại 1 lần"; đột biến VS-WALLET2-NHO-THIEU-<BIẾN> cho cả 5 biến.
 - NGUYÊN TẮC (K3): phần nhớ "theo khoá gồm N thành phần" phải có N đột biến bỏ từng thành phần, mỗi đột biến một ca chỉ đổi đúng thành phần đó.
 - NGUYÊN TẮC (K1): chú thích "không giữ bản sao" phải đối chiếu với thứ thật sự gán vào biến nhớ (ở đây giữ khoá riêng đã giải mã).
 - NGUYÊN TẮC (K1): trước khi hứa hiệu năng với hệ khác ("không chậm thêm"), kể hết mọi việc cửa đó làm thêm, kể cả truy vấn CSDL.
```

### Vòng sửa 2 (máy) — làm theo lỗi 1, 2, 3 + nghi ngờ 1
- Lỗi 1: T5c thêm vòng đổi RIÊNG từng biến trong 5 biến (thêm một khoảng trắng — giá trị đổi, chứng chỉ vẫn dùng được trừ mật khẩu) → mỗi biến "mở .p12 lại đúng
  1 lần"; 5 đột biến VS-WALLET2-NHO-THIEU-P12 / -MAT-KHAU / -TYPE-ID / -TEAM-ID / -WWDR thay cho VS-WALLET2-NHO-THIEU-BIEN.
- Lỗi 2: sửa chú thích theVi.js — giữ băm + chứng chỉ đã mở trong bộ nhớ tiến trình (không ghi log / không trả ra).
- Lỗi 3: thư App KH — "không mở chứng chỉ mỗi lần; mỗi /toi chỉ thêm một lần đọc cài đặt".
- Nghi ngờ 1: "10–20 ms" → "~10–25 ms" (số đo vòng 1: 11,4–22,7 ms trên chứng chỉ giả).
- Nghi ngờ 2 (Object.freeze): không làm — không chỗ nào sửa cc (người soát đã grep), thêm khoá thì phải thêm ca + đột biến ngoài mục tiêu phiếu; ghi lại đây.

## Soát độc lập — vòng 3 (/ra-soat, agent general-purpose mới, trên HEAD 3b024e7f) — chép nguyên báo cáo
```
ĐẠT, có 2 lỗi NHẸ, không có lỗi NẶNG. Nhánh không đụng tiền, điểm, ví, không lộ thông tin, không ra ngoài Phạm vi. Mọi con số trong hồ sơ khớp với lần chạy lại
thật trên HEAD 3b024e7f (cây sạch, origin/viec/WALLET-2 = HEAD).
LỖI TÌM ĐƯỢC:
 1. [NHẸ · K2/K3] cong_cu/thu_WALLET2.js:199-208 (T5c, thêm ở vòng sửa 2). Bài khoá cách làm chứ không khoá mối nguy.
    - Cách đổi biến: thêm một khoảng trắng vào cuối. Mà moChungChi (server/utils/theVi.js:29-30) đã `.trim()` 4 biến P12, TYPE_ID, TEAM_ID, WWDR, nên kết quả mở
      chứng chỉ y hệt.
    - Thử một bản code ĐÚNG khác: băm giá trị đã chuẩn hoá (trim) thay vì giá trị thô. Bài ra 32 đạt · 4 hỏng (✗ T5c đổi RIÊNG P12 / TYPE_ID / TEAM_ID / WWDR — 0 lần).
      Tức là code đúng vẫn bị báo đỏ oan.
    - Mối nguy thật mà vòng 2 nêu ("đổi PASS_TYPE_ID thì thẻ vẫn ký bằng typeId cũ") không có ca nào kiểm trực tiếp, chỉ kiểm gián tiếp qua số lần mở .p12.
    - Bài hiện tại khớp với lời hứa ở theVi.js:47, nên không sai luật. Nhưng tên ca "không dùng kết quả nhớ của bộ biến cũ" hứa nhiều hơn bài kiểm được.
    - Cách gọn: đổi sang giá trị KHÁC THẬT (TYPE_ID / TEAM_ID chuỗi khác, WWDR / P12 bản giả thứ hai), rồi kiểm pass.json của /the-vi mang typeId / teamId mới.
 2. [NHẸ · K1, ghi chép] viec/WALLET-2/trang_thai.md:147-155 ("Vòng sửa 2"). Nghi ngờ 3 của vòng 2 (T5 "bật + đã cài" phụ thuộc thứ tự BANG, thu_WALLET2.js:127-133)
    không được trả lời, cũng không ghi là bỏ qua. Mình tự kiểm: ca này KHÔNG phụ thuộc thứ tự. Chỉ hàng có công tắc bật mới gọi docChungChi (theVi.js:61-62), và lúc
    đầu daNho.bam = null (theVi.js:49), nên hàng đứng đầu vẫn ra đúng 1 lần mở. Nên ghi một dòng như vậy để hồ sơ đủ.
NGHI NGỜ:
 - Phiếu ghi ngân sách "~120 dòng thử", thực tế thu_WALLET2.js 247 dòng + dot_bien.py 163 dòng. Hai ca T5c đầu (thu_WALLET2.js:189-198) trùng một phần với vòng lặp ở ca
   PASS_MAT_KHAU (:200-208). Đột biến VS-WALLET2-NHO-THIEU-MAT-KHAU (dot_bien.py:51) có mẫu nới "(mật khẩu|RIÊNG PASS_MAT_KHAU)" nên ca bắt được là ca cũ; dựng lại ở thư
   mục tạm: ca "đổi RIÊNG PASS_MAT_KHAU" cũng đỏ (33 đạt · 3 hỏng), không có lỗ. Chỉ là rườm.
 - PUT /toi và xác minh không trả the_vi — hợp đồng ("Ghi chú v44" + TRA_LOI_APPKH.md:24) đã ghi rõ. Nếu App KH ghi đè hồ sơ bằng câu trả của PUT /toi thì nút sẽ ẩn tới
   lần GET /toi sau. Việc phía App, đúng Phạm vi phiếu. Chỉ nêu.
 - Neo đột biến của WALLET-1: đúng 3 đột biến khớp 0 lần (BV-WALLET-CONG-TAT, BV-WALLET-503, VS-WALLET-DEM-CA-503), không thêm cái nào.
KIỂM THEO KHUÔN:
 1. K3 — `dot_bien.py --cay-goc 057cea6`: thu_WALLET2 7/29; thu_KH1 156/1 (E1); thu_ANHMON2 25/1 (E6); thu_THONGTINMON1 87/1 (C5b) — khớp bang_chung_do.txt:8-47.
    `dot_bien.py`: đối chứng XANH (W1 84/0, W2 36/0); 24 BẮT / 24. T1 bỏ chú thích trước khi soi, kiểm VẮNG MẶT theViBat( / docChungChi( (E2, E13). Marker suông không xanh.
 2. K4 — chỉ theVi.js đọc 5 biến (:29-30, :48, :51); một chỗ gọi moChungChi (:52); chỗ gọi qua phần nhớ: index.js:264, :296; quay.js:43. Không đường vòng. Lỗi vòng 2 đã
    xử lý thật (thu_WALLET2.js:200-208; theVi.js:46-47; TRA_LOI_APPKH.md:18). Không còn câu cũ ngoài phần trích báo cáo trong trang_thai.md.
 3. K5 — /toi tắt / bật chưa cài / bật đã cài; lỗi cài đặt → false, 200 (T7); /the-vi 404 → 503 → 429 → 200 (T4 + thu_WALLET1 84/0 + VS-WALLET2-DEM-LUOT-TRUOC); màn Cài
    đặt không đổi nghĩa; đổi biến thì mở lại; App cũ bỏ qua trường lạ; hoá đơn bật giữ the_vi (spread index.js:56). Không chặn oan.
 4. K1 — theVi.js:47 nay khớp code; Ghi chú v44 (HOP_DONG_API_KH.md:74-80) khớp index.js:296-298; số trong trang_thai.md khớp (24/24, 84/0, 36/0, 7/29).
 5. Tiền: không đụng. 6. P1: không có file client/. 8. Đơn giản: code thật ~30 dòng, đúng chỗ; phần thử rườm như NGHI NGỜ.
 Số ca trên HEAD: thu_WALLET2 36/0 · thu_WALLET1 84/0 · thu_KH1 157/0 · thu_ANHMON2 26/0 · thu_THONGTINMON1 88/0 · thu_HOPDONG_KH 182/0 — khớp SỐ CA. Không Chromium.
NGHIỆM THU:    4/5 mục có bằng chứng · mục thiếu: A4 (phần npm test, --day-du, cong.js chay của phiên chính, chưa ghi vào trang_thai.md)
 A1 có (theVi.js:60-64; index.js:264, :296-297; T1, T4, DAO-THU-TU; T5 "1 lần", T6 "0 lần") · A2 có (index.js:273; T2, T6, T7) · A3 có (PHIEN_BAN 44, bảng :39, Ghi chú
 v44 :74-80, máy đọc :675, nhật ký :868-870; thu_HOPDONG_KH 182/0; không mã lỗi mới) · A4 bài thử + 24 đột biến; chờ npm test / --day-du / cong.js · A5 có (TRA_LOI_APPKH.md:6, :12-18).
CHƯA SOÁT ĐƯỢC: npm test toàn bộ, --day-du, cong.js chay. Thời gian mở chứng chỉ Apple thật và độ trễ Turso trên Render. --no-verify / git add -A (diff chỉ có file
 trong Phạm vi). Cách App KH dùng câu trả PUT /toi. Hai thư mục đột biến tự dựng (m_mk, m_norm) ở scratchpad, ngoài kho.
BÀI HỌC:
 - NGUYÊN TẮC (K3): ca "đổi đầu vào thì phải tính lại" phải đổi sang giá trị KHÁC VỀ NGHĨA rồi kiểm HẬU QUẢ; đừng dùng thay đổi mà hàm chuẩn hoá xoá mất. Phép thử: một
   bản code đúng khác (băm giá trị đã chuẩn hoá) không được làm bài đỏ.
 - KHOÁ (tuỳ chọn): sửa T5c theo hướng trên; mẫu VS-WALLET2-NHO-THIEU-MAT-KHAU chỉ nhận ca "đổi RIÊNG PASS_MAT_KHAU".
 - NGUYÊN TẮC (ghi chép): mục "Vòng sửa n" phải trả lời TỪNG nghi ngờ của lần soát trước (làm / không làm + lý do).
```

### Vòng sửa 3 (máy, vòng cuối được phép — LUAT §6.5: lần soát cuối chỉ còn lỗi NHẸ, không đụng tiền / điểm / ví / bảo mật / ngoài Phạm vi)
- Lỗi 1: T5c viết lại — đổi RIÊNG từng biến sang giá trị KHÁC VỀ NGHĨA và kiểm HẬU QUẢ: P12 / mật khẩu / WWDR hỏng → `the_vi` false ngay; TYPE_ID / TEAM_ID khác →
  chứng chỉ dùng để ký (`theVi.docChungChi()`) mang typeId / teamId MỚI; trả lại → true. Bỏ hai ca T5c mật khẩu cũ (trùng). Mẫu VS-WALLET2-NHO-THIEU-MAT-KHAU chỉ nhận ca
  "đổi RIÊNG PASS_MAT_KHAU".
- Lỗi 2 (trả lời nghi ngờ 3 vòng 2): T5 "bật + đã cài" KHÔNG phụ thuộc thứ tự hàng của BANG — chỉ hàng công tắc bật mới gọi docChungChi (theVi.js theViDungDuoc: công tắc
  xét trước), daNho.bam ban đầu null → hàng nào đứng đầu cũng ra đúng 1 lần mở (người soát vòng 3 tự kiểm).
- Nghi ngờ (ngân sách thử): phiếu ~120 dòng, thực tế thu_WALLET2 ~240 dòng — phần lớn do hai vòng sửa thêm ca phần nhớ (soát đòi) + khung chứng chỉ giả chép từ WALLET1.
- Nghi ngờ (PUT /toi không trả the_vi): đúng phiếu (chỉ /toi); thư App KH §3 đã ghi; không đổi.
- Kết quả vòng sửa 3: T5c viết lại (thu_WALLET2 35 đạt · 0 hỏng trên HEAD; trên cây gốc 057cea6 7 đạt · 28 hỏng, thoát 1). Bản đầu (b6c0f6c4) SẬP trên gốc
  (thoát 2 — gốc chưa có `theViDungDuoc`, lời gọi ném) → thêm phép rào (f76f2787), nay đỏ có kết luận. Mẫu VS-WALLET2-NHO-THIEU-MAT-KHAU chỉ còn
  `✗ T5c đổi RIÊNG PASS_MAT_KHAU`. Đột biến: 24 BẮT / 24 (đối chứng W1 84/0 · W2 35/0). SỐ CA thu_WALLET2 36 → 35 (bang_chung_do.txt).
- Phép thử của người soát ("bản băm giá trị đã chuẩn hoá không được làm bài đỏ") — CHƯA chạy được: lệnh dựng bản sao server ở nháp bị từ chối quyền.
  Lý lẽ: mọi giá trị mới trong T5c khác nghĩa cả SAU khi trim (P12 / WWDR rác, mật khẩu khác, typeId / teamId khác) và mọi phép kiểm đọc hậu quả
  (the_vi, cc.typeId, cc.teamId), không đếm lần mở .p12 — nên bản băm-sau-chuẩn-hoá cho cùng kết quả. Ghi ở CHƯA KIỂM.
SOÁT LẦN CUỐI: chat soát thay

## Kiểm cuối (HEAD 83917c69, sau vòng sửa 3)
- `node kiem_tra_truoc_khi_giao.js --day-du` (gồm toàn bộ `npm test` + so băm dist):
```
  ! route GET có lệnh ghi (1)  — packages.js:196 — đổi method, hoặc ghi `// GET-ghi: <lý do>` ngay trên lệnh
  ✓ bài chạy thật cong_cu/thu_WALLET2.js xanh (2.1 s)
  ✓ bài chạy thật cong_cu/thu_WALLET1.js xanh (2.4 s)
  ĐẾM (không đoán):  PASS 206  ·  FAIL 0  ·  CẢNH BÁO 1
  Tổng phép kiểm:    206
  ✓ Qua hết. Vẫn phải tự đọc mục G trong CHECKLIST_CODE.md —
```
  (cảnh báo packages.js:196 có từ trước — mục Phát hiện.)
- `python3 viec/WALLET-2/dot_bien.py`: đối chứng XANH (thu_WALLET1 84/0 · thu_WALLET2 35/0) · TỔNG 24 đột biến · BẮT 24 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `python3 viec/WALLET-2/dot_bien.py --cay-goc 057cea6`: thu_WALLET2 7/28 · thu_KH1 156/1 · thu_ANHMON2 25/1 · thu_THONGTINMON1 87/1 (bang_chung_do.txt).

## Nghiệm thu — đếm đủ 5/5
- A1 MỘT hàm: `server/utils/theVi.js:60-64` theViDungDuoc (công tắc trước → 404, rồi chứng chỉ → 503); dùng ở `server/routes/kh/index.js:264` (/toi) và `:296`
  (/the-vi). Bằng chứng: T1 (kiểm tĩnh hai thân route không tự gọi theViBat / docChungChi / daCai), T4 (/the-vi 404 / 404 / 404 / 503 / 200 như trước),
  VS-WALLET2-DAO-THU-TU, VS-WALLET2-DOC-HAI-LAN, BV-WALLET2-CUA-HAM-CHUNG; "không đọc chứng chỉ hai lần thừa": T5 (tắt → 0 lần; bật → /toi + /the-vi tổng 1 lần),
  T6 (10 lần /toi → 0 lần), BV-WALLET2-NHO, T5c (đổi biến → đọc lại, 5 biến × hậu quả), VS-WALLET2-NHO-MAI, VS-WALLET2-NHO-THIEU-* ×5.
- A2 `the_vi` luôn có, boolean, không tốn lượt, không tải tệp, lỗi cài đặt → false: `index.js:264`, `:273`. Bằng chứng: T2 (5 trạng thái, so `=== true/false`),
  T6 (10 lần /toi rồi /the-vi vẫn 200; 0 lần dungThe), T7 (đọc cài đặt ném → 200, false; đối chứng hết lỗi → true), VS-WALLET2-CHUOI, VS-WALLET2-TOI-TON-LUOT,
  VS-WALLET2-TOI-DUNG-THE, BV-WALLET2-BAT-LOI.
- A3 hợp đồng v44: `HOP_DONG_API_KH.md:3` PHIEN_BAN 44, `:39` bảng /toi, `:74` Ghi chú v44, `:665` khối máy đọc, nhật ký dòng `- v44 ·`. Bằng chứng: T9,
  thu_HOPDONG_KH xanh trong --day-du, BV-WALLET2-HD-MAY-DOC / -PHIEN-BAN / -GHI-CHU; /the-vi không đổi (T4 + thu_WALLET1 84/0); không mã lỗi mới (diff
  `server/routes/kh/loi.js` rỗng).
- A4 bài thử: đỏ trên gốc 4 bài + SỐ CA (bang_chung_do.txt); bảng chân lý T2; /the-vi 404/503/200 T4; /toi không token → 401 T3; danh sách khoá T8 + thu_KH1 E1 +
  thu_ANHMON2 E6; đột biến VS + BV 24/24 (bỏ vế bật: VS-WALLET2-BO-VE-BAT, VS-WALLET2-HAM-BO-VE-BAT; bỏ vế cài: VS-WALLET2-BO-VE-CAI, VS-WALLET2-HAM-BO-VE-CAI;
  đảo 404/503: VS-WALLET2-DAO-THU-TU); npm test + --day-du ở trên; /ra-soat 3 vòng ĐẠT; cong.js chay ở dưới.
- A5 thư App KH: `viec/WALLET-2/TRA_LOI_APPKH.md`.

## Báo cáo 7 mục
```
VIỆC:        WALLET-2 — GET /api/kh/toi thêm khach.the_vi (thẻ Ví Apple dùng được chưa), hợp đồng v44
ĐÃ SỬA:      server/utils/theVi.js:46-64 — moChungChi (thân cũ) + docChungChi nhớ theo băm 5 biến + theViDungDuoc (MỘT vị từ: tắt → KHONG_TIM_THAY,
             chưa cài → THE_VI_CHUA_CAI, được → { cc })
             server/routes/kh/index.js:263-264, :273 — coTheVi(): /toi trả the_vi (lỗi đọc cài đặt → false, ghi log); :296 — cuaTheVi dùng theViDungDuoc (404 trước 503, như cũ)
             HOP_DONG_API_KH.md — PHIEN_BAN 44, bảng /toi, Ghi chú v44, khối máy đọc, nhật ký v44
             cong_cu/thu_WALLET2.js (mới, 35 ca) · thu_KH1.js E1 · thu_ANHMON2.js E6 (danh sách trắng + the_vi, LUAT §6.7) · thu_THONGTINMON1.js C5 ≥ 42 + C5b
             (LUAT §6.8) · kiem_tra_truoc_khi_giao.js:940 đăng ký thu_WALLET2 (chỉ THÊM)
BÀI THỬ:     chạy trên cây gốc 057cea6 → ĐỎ: thu_WALLET2 7 đạt · 28 hỏng (T1, T2, T5, T5c, T6, T7, T8, T9 — the_vi undefined), thu_KH1 E1, thu_ANHMON2 E6,
             thu_THONGTINMON1 C5b; sau khi vá → XANH (35/0, 157/0, 26/0, 88/0); đột biến 24 BẮT / 24, đối chứng xanh
ĐÃ RÀ K4:    grep "theViBat|docChungChi|daCai|theViDungDuoc" trong server/ → chỗ gọi: routes/kh/index.js:264, :296 (/toi, /the-vi — qua theViDungDuoc),
             routes/kh/quay.js:43 (daCai + theViBat cho màn Cài đặt quầy — cùng docChungChi đã nhớ; ahamove.daCai là module khác); grep "PASS_CHUNG_CHI_P12|PASS_MAT_KHAU"
             → chỉ utils/theVi.js đọc biến. grep "the_vi" trong cong_cu/ → mọi bài khoá danh sách trắng /toi (thu_KH1 E1, thu_ANHMON2 E6) đã thêm; thu_THONGTINMON1 C5
             khoá cứng PHIEN_BAN 42 đã sửa
CHƯA KIỂM:   - Chứng chỉ Apple THẬT trên Render: chỉ thử bằng chứng chỉ giả tự ký (node-forge); thời gian mở .p12 thật và độ trễ Turso chưa đo.
             - iPhone thật: App KH chưa dùng trường này; thư A5 gửi qua chủ quán.
             - Phép thử "bản băm giá trị đã chuẩn hoá không làm T5c đỏ" (người soát vòng 3 gợi ý): lệnh dựng bản sao server ở nháp bị từ chối quyền — chỉ có lý lẽ
               (mọi giá trị mới khác nghĩa cả sau trim, mọi phép kiểm đọc hậu quả).
             - Số tiến trình trên Render chưa kiểm: phần nhớ nằm trong bộ nhớ từng tiến trình Node (mỗi tiến trình nhớ riêng — chỉ thêm một lần mở .p12, kết quả
               không sai); băm 5 biến nên đổi biến mà không khởi động lại vẫn đọc lại.
             - PUT /toi và xác minh không trả the_vi (đúng phiếu, ghi trong hợp đồng + thư App KH).
             - Soát lần cuối do chat soát thay (LUAT §6.5, sau 3 vòng).
GIT:         xem dòng HEAD ĐÃ KIỂM cuối file; git log --oneline -2 trong câu trả lời cuối
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 4 · BỎ 2 — chi tiết ở ## Bài học
```

## Bài học
1. **NGUYÊN TẮC (K1/K3 · đo chi phí trước khi đặt vị từ lên cửa nóng)** — Đã gây: bản đầu cho /toi (cửa App gọi nhiều nhất) mở .p12 mỗi lần, forge chạy ĐỒNG BỘ
   11–23 ms chặn cả quầy; người soát vòng 1 đo ra, máy không đo. Dấu hiệu: dời một phép "chỉ chạy khi khách bấm tải" sang cửa gọi mỗi lần mở App. Chặn: gắn
   vị từ có sẵn vào cửa mới thì ĐO một lần (thời gian + đồng bộ hay không) trước khi viết kế hoạch; tốn → nhớ + bài thử đếm số lần. Đề xuất thêm vào
   KHUON_LOI.md K1 (ngoài Phạm vi — chỉ đề xuất).
2. **NGUYÊN TẮC (K3 · phần nhớ N thành phần)** — Đã gây: vòng 1 nhớ theo 5 biến mà bài chỉ đổi mật khẩu (1/5 — bỏ 4 biến khỏi băm vẫn xanh); vòng 2 đổi bằng
   thêm khoảng trắng mà hàm đã trim → khoá CÁCH LÀM, một bản code đúng (băm sau chuẩn hoá) bị báo đỏ. Chặn: phần nhớ / băm theo N thành phần → N ca, mỗi ca đổi
   RIÊNG một thành phần sang giá trị KHÁC VỀ NGHĨA (qua được mọi chuẩn hoá) và kiểm HẬU QUẢ, không đếm số lần gọi; N đột biến "bỏ thành phần i khỏi khoá".
   Đề xuất KHUON_LOI.md K3.
3. **KHOÁ (làm luôn, trong Phạm vi)** — T5c viết lại theo bài 2 + 5 đột biến VS-WALLET2-NHO-THIEU-* (BẮT 5/5).
4. **NGUYÊN TẮC (K1 · chú thích / thư / hợp đồng là khẳng định)** — Đã gây: chú thích "không giữ bản sao" (thật ra giữ chứng chỉ đã mở), thư "không chậm thêm"
   (thật ra thêm một lần đọc cài đặt), "10–20 ms" (đo 11–23). Chặn: lời hứa hiệu năng / bảo mật trong chú thích, thư, hợp đồng phải kể HẾT việc cửa làm thêm
   và dẫn số đo; KHUON_LOI.md K1 đã có "chú thích là khẳng định" — đề xuất thêm ví dụ này, không mở mục mới.
5. **KHOÁ (đề xuất, ngoài Phạm vi)** — bài cũ khoá cứng `PHIEN_BAN: 42` (thu_THONGTINMON1 C5) đỏ ngay khi việc sau tăng số. Đề xuất phép kiểm THÊM trong
   kiem_tra_truoc_khi_giao.js: grep `cong_cu/thu_*.js` tìm so BẰNG một số PHIEN_BAN cứng → cảnh báo; ca đỏ: chính dòng C5 cũ.
6. **NGUYÊN TẮC (ghi chép)** — vòng sửa 2 không trả lời nghi ngờ 3 của lần soát trước. Chặn: mục "Vòng sửa n" trả lời TỪNG dòng LỖI + NGHI NGỜ (làm / không +
   lý do). Đề xuất đưa vào bước 8 của skill lam-viec (tu_chay/skill_lam_viec.md — ngoài Phạm vi).
7. **BỎ** — công cụ Edit từng làm mất dấu cách (`=>giuLuotBoNho`) một lần; thấy nhờ đọc diff, vòng 3 so từng byte (cmp) khối mới. Một lần, chưa lặp.
8. **BỎ** — bài thử mới SẬP (thoát 2) trên cây gốc vì gọi hàm gốc chưa có; thấy ngay ở `--cay-goc`, rào bằng `theVi.theViDungDuoc ? … : undefined`.
   Cổng A11 + dot_bien `--cay-goc` đã là phép máy; chỉ ghi để nhớ.
- Người gác chặn trong việc này (`.tu_chay_nhat_ky.jsonl`): B-PHANTICH ~10 (pipe sed / heredoc / script không đứng một mình / `$'…'` — đã tách lệnh), B-BIMAT-CHU 4
  (chạy bài có cụm bí mật khi chưa commit — commit trước), B-DICHCHU 2 (đích ghi là biến), B-CD-VITRI 2, SED-I 1, B-CHUONGTRINH 1 (until), B-MANOI 1 (script ghi
  báo cáo nhắc tên file được bảo vệ — chuyển sang ghi bằng Edit). Đều do lệnh của máy, làm theo hướng dẫn; không lách. Một lệnh dựng bản sao server ở nháp bị từ
  chối quyền (ghi ở CHƯA KIỂM).
- Stop hook: không đòi git config / amend / rebase trong việc này.

## Cổng
`node tu_chay/cong.js chay . 057cea6^ HEAD viec/WALLET-2` ở HEAD 7038cf06, cây sạch (057cea6^ = 37a7d676, mốc chủ quán ghi):
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: 7038cf06

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: a92bcc6c
