# TIEN-THUA-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (23.12.2026)
- Nhánh: `viec/TIEN-THUA-2` · cây sạch · HEAD `87769d3` = FETCH_HEAD `87769d3` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  87769d3 PHIEU: TIEN-THUA-2 — tiền thối không đủ vào ví / mã bill (chủ quán 23.12: trần 50.000đ, hạn 7 ngày)
  bc43ad4 Merge pull request #259 from pos-tuquyduong/viec/KHOP-TIEN-1
  3c49102 PHIEU: KHOP-TIEN-1 — chủ quán trả lời C2 C3 C4 đồng ý, C6 KHOP-TIEN-2 (gộp phần đã làm); C1 C5 hỏi lại
  ```

## Lượt 1 — chỉ đọc + kế hoạch (phiếu: CHỜ DUYỆT KẾ HOẠCH)
- Kế hoạch: `ke_hoach.md`. Dừng chờ chủ quán duyệt.
- Soát kế hoạch bằng agent phụ chỉ đọc (4 câu): bắt 1 file ngoài Phạm vi (`client/src/pages/Settings.jsx` cho thẻ Cài đặt → đổi sang seed khoá, không thẻ),
  5 đường song song sót (tờ dự phòng orders.js, xoá đơn, BanHangMoi dự phòng, tinh.js soDuSauDon, X tính độc lập coKiemDua), 3 đột biến thiếu. Đã ghi vào
  `ke_hoach.md` mục "Soát kế hoạch".
- Người gác chặn `git ls-remote` (GIT-LENH) → chưa rà được nhánh `viec/*` song song (LUAT §9.3) — ghi trong kế hoạch, chat xếp thứ tự gộp.

## Lượt 2 — làm (chủ quán duyệt kế hoạch 24.12 + bổ sung 24.12 12:55)
- Chat gộp main `28c4dbfb2` vào nhánh (`aea885de6`); máy kéo `--ff-only`. Bổ sung 12:55 ghi nguyên văn vào `ke_hoach.md` mục "Bổ sung 24.12 12:55" (`300a04ae`).
- Bài thử viết TRƯỚC: `cong_cu/thu_TIENTHUA2.js` — chạy trên cây gốc `300a04ae` ĐỎ (bằng chứng `bang_chung_do.txt`).
- Code: máy chủ (bước nâng cấp `105_tien_thoi.js`, `utils/tienThoi.js`, `orders.js`, `giuCho.js`, `thanh-toan.js`, `kh/nhapMaBill.js`, `signup-codes.js`,
  `hoaDon.js`, `maBill.js`, `doiSoat.js`, `donThu.js`, `tienDaTra.js`, `hoan/duLieu.js`, `manKhach.js`, `settings.js`, `lichSuVi.js`), quầy (`ThuTien.jsx`,
  `BanHangMoi.jsx`, `tinh.js`, `ManKetThuc.jsx`, `utils/hoaDon.js`, `DoiSoat.jsx`, thẻ `CaiDat/TienThoi.jsx` + `Settings.jsx`), `client/dist` dựng lại,
  hợp đồng `HOP_DONG_API_KH.md` v67, `cong_cu/thu_TANGTAY1.js` N5d (66 → 67, bài sửa thường luật 6.8).
- `ManThu.jsx` (Q6 màn khách "đã vào tài khoản"): CHƯA sửa — chờ chat báo MANKHACH-3 đã gộp (phiếu). Máy chủ đã trả `tien_thoi_vao_tk` trong lời cảm ơn
  (`manKhach.js dungCamOn`, ca T17); quầy khách chưa hiện.

## Ảnh hưởng (LUAT §9.1) — rà bằng grep tên thật
- ĐỔI: `pos_orders` thêm 3 cột (`tien_thoi`, `tien_thoi_trang_thai`, `tien_thoi_het_han`) qua bước `104` (chỉ THÊM); khoá Cài đặt `tien_thoi_tran`,
  `tien_thoi_han_ngay` (seed 50000 / 7); két tiền mặt (`doiSoat.js` tienTheoSo + dòng đơn thử, `donThu.js` tienMatTheoNgay) cộng `tien_thoi`; khối Đối soát
  mới `tien_thoi {vao_vi, cho, da_nhan, het_han, da_dong}` (cùng câu `vc` — H2); `/api/kh` v67: `hoa_don.tien_thoi`, `ma_nhan_diem.tien_thoi`, hạn mã theo
  đơn, chữ ví "Tiền trả lại đơn #…".
- PHẢI GIỮ NGUYÊN (mỗi thứ một ca K5): đơn KHÔNG bấm nút — trả lại bằng tiền, `tien_thoi` NULL (K5a), làm tròn như cũ (K5a2); mã đơn thường 24 giờ (K5c);
  mã chỉ tiền lẻ 24 giờ, trả lời y cũ (K5b); phiên bị từ chối vẫn chốt lại được (T3c); cờ cũ cài trong thân phiên đã lưu không có tác dụng (T9); nhập mã
  của đơn đã huỷ vẫn 400 DON_DA_HUY (T13b); chủ quán đặt biên khoảng được (T16b); dòng `tien_thua` của đơn làm tròn giữ chữ "Tiền thừa đơn #…" (`lichSuVi.js` nhánh cũ).

## Soát độc lập — vòng 1 (`/ra-soat`, agent độc lập)
Báo cáo đã về (SubagentHandback) nhưng **bản nguyên văn mất khi phiên rút gọn ngữ cảnh** (người gác chặn đọc lại nhật ký phiên — B-MANOI). Dưới đây là
tóm tắt do phiên chính ghi lại, KHÔNG phải nguyên văn:
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
 1. cong_cu/khop/bang_noi.js — 3 cột mới chưa xếp → thu_KHOPTIEN1/2 đỏ "Trường chưa xếp" (luật 6.7 cho thêm đúng dòng danh sách) — K6
 2. HOP_DONG_API_KH.md Ghi chú v67 — 3 câu ghi_chu ví "Tiền trả lại đơn …" sai: utils/lichSuVi.js phanLoai dựng lại chữ ("Tiền thừa đơn #<số>") — K1
 3. utils/doiSoat.js khối tien_thoi — không khép kín: đơn hoàn một phần đóng cho→huy mà tiền vẫn ở két, không dòng nào đếm — K4
 4. thiếu ca: (a) xoá đơn (tiêu đề [G] hứa, 0 ca DELETE) (b) duyệt hoàn cũ refunds.js (c) đổi cách trả (d) cửa cũ /nhan-diem theo hạn đơn
    (e) rollback khi ghiMaBill null (f) tiền mặt đơn thử donThu.js / doiSoat.js — K3
 5. CaiDat/TienThoi.jsx — chú thích hứa bài thử không có; KHOANG/MAC_DINH chép không khoá; không ca khoá chữ "tiền trả lại" ở thẻ / nút — K1/K3
 6. routes/settings.js — cổng chủ quán viết role !== 'owner' thay vì duocLam(req.user, CHI_CHU) (utils/quyenThem.js) — K4 (một vị từ)
 7. T6c chỉ kiểm status !== 200 (500 cũng qua) — K3
NGHI NGỜ: hoàn một phần đóng 'cho' tới 200k; dung sai ±1đ orders.js; Math.round trong xetTienThoi; giuCho bỏ qua cờ im lặng với cách trả khác tiền
  mặt (kế hoạch hứa KHONG_AP); hetHanMaDon có thể làm hạn điểm NGẮN hơn nếu số ngày < số giờ cài; tờ dự phòng BanHangMoi thiếu tien_thoi; in lại sau
  da_nhan / hết hạn / huỷ không giải thích; ThuTien xacNhanDua không đặt lại sau khi máy chủ từ chối.
```

## Vòng sửa 1 — từng lỗi người soát nêu
1. `bang_noi.js` — người gác chặn (G5-NGOAIPV, ngoài Phạm vi) → **Câu hỏi C1** dưới, KHÔNG vòng qua.
2. `utils/lichSuVi.js` phanLoai: SELECT thêm `o.tien_thoi`; dòng `tien_thua` của đơn có `tien_thoi > 0` (đơn bấm nút không làm tròn → mọi dòng
   tien_thua của nó là tiền trả lại) → "Tiền trả lại đơn #<số bill>" / "Thu hồi tiền trả lại đơn thử"; đơn làm tròn giữ chữ cũ. Hợp đồng sửa 3 câu cho
   khớp. Ca **T18** (GET /kh/vi, khách TK + người nhập mã) · đột biến **BV-VI-CHU**.
3. `utils/doiSoat.js`: thêm `tt_dong` (đã đóng: `huy`, hoặc còn `cho` mà đơn không còn completed) → `tien_thoi.da_dong`; Đối soát quầy hiện dòng "Đã đóng
   do huỷ / hoàn / đơn thử". Ca **T7c** khép kín: Σ năm dòng = Σ `tien_thoi` của kỳ, `da_dong` > 0 · đột biến **VS-DS-DONG**. T7b thêm `da_dong: 0`.
4. (a) **T15** xoá đơn khách lẻ còn chờ (chủ quán) → đơn + mã bill cùng mất, nhập mã không nhận (đường LAM-TRON-1b xoá mã chưa nhập — không đổi code).
   (b) duyệt hoàn cũ `refunds.js POST /` chỉ nhận đơn trả bằng số dư (`balance_amount > 0`) — đơn bấm nút là tiền mặt → không vào được; không đổi, ghi Phát hiện.
   (c) đổi cách trả `don-mo-rong.js /:id/doi-cach-tra`: chỉ còn CK → TM (sang CK bị chặn 409); đơn bấm nút luôn là tiền mặt → không đi qua; ghi Phát hiện.
   (d) **T12e** cửa cũ POST /nhan-diem: đúng giây ngày 7 → 200 điểm 60; +1 giây → 400 MA_HET_HAN "…10:00 02/01." · đột biến **VS-HAN-NHAN-DIEM**.
   (e) **T4b** cắm `maBill.ghiMaBill` trả null (trước khi nạp route) → chốt không 200, số đơn không đổi · đột biến **BV-ROLLBACK-MA**.
   (f) **T13f** Đối soát dòng đơn thử 28/12 = 2 đơn, tiền mặt 200.000 (gồm 2 × 40.000) · đột biến **BV-DON-THU-TM**. (`donThu.js` tienMatTheoNgay: cùng
   biểu thức, chỉ dùng để chặn xoá đơn thử khi két ngày đó đổi — chưa có ca riêng, ghi CHƯA KIỂM.)
5. `TienThoi.jsx`: bỏ export + chú thích sai; chú thích mới trỏ ca **A8** (đọc chữ thẻ, so khoá / khoảng / mặc định với `utils/tienThoi.js`) · đột biến
   **VS-THE-KHOANG**. Ca **A9**: "Không đủ tiền trả lại" có ở nút / Đối soát / thẻ; 5 file quầy không còn chữ "thối" · đột biến **VS-CHU-THOI**.
6. `settings.js`: `!duocLam(req.user, CHI_CHU)` (CHI_CHU không trao được → chỉ owner); T16 vẫn xanh; đột biến BV-CHI-CHU neo lại.
7. **T6c** kiểm thêm đúng mã `400 TICH_DIEM_DANG_TAT` (tích điểm tắt ở đoạn đó → cửa nhập mã báo vậy sau khi tiền trả lại đã đóng).
- Thêm (NGHI NGỜ cuối): `ThuTien.jsx` đặt lại `xacNhanDua` mỗi lần gửi → máy chủ từ chối thì lần chạm sau phải hỏi khách lại.
- Kết quả: `thu_TIENTHUA2` **57 đạt · 0 hỏng**; trên gốc **10 đạt · 47 hỏng** (SỐ CA 57 cả hai); đột biến **35/35 BẮT** (đối chứng 57 xanh).

## Soát độc lập — vòng 2 (`/ra-soat`, agent độc lập, chép nguyên văn)
**Kết luận: KHÔNG ĐẠT.** Còn 2 lỗi NẶNG, cả hai đụng tiền vào ví khách. (1) Ở quầy, nếu khách gõ sai PIN thì nút "khách để lại tiền trả lại" bị mất im lặng, đơn ghi thành thu tiền mặt thường. (2) Huỷ đơn khách lẻ đã nhận tiền qua mã: code hiện đúng nhưng không có bài thử nào khoá, sửa nhầm thì khách được trả hai lần mà không ai biết. 7 lỗi vòng 1 trong phạm vi đã sửa đúng (mình chạy lại thấy đúng), lỗi còn lại (`bang_noi.js`) đang chờ chủ quán (C1).

Mình chạy lại các lệnh, không tin số máy ghi:
- `node cong_cu/thu_TIENTHUA2.js`: HEAD 57 đạt · 0 hỏng; cây gốc 10 đạt · 47 hỏng (SỐ CA 57 cả hai).
- `python3 viec/TIEN-THUA-2/dot_bien.py`: đối chứng xanh, 35/35 BẮT.
- Mình tự cài thêm 9 đột biến trong bản sao tạm (`/tmp/claude-0/s/263882703689/scratchpad/dot_soat.py`): **8 SỐNG**, 1 BẮT.
- `npm test`: PASS 248 · FAIL 2 (thu_KHOPTIEN1/2 "Trường chưa xếp tien_thoi*" — đúng C1) · CẢNH BÁO 2 (có từ trước).
- Build client ra thư mục tạm: ra đúng `index-DYip4laK.js` như `client/dist` → dist khớp src.
- `bash ban_mau_pos/chay_thu.sh`: 432 đạt · 0 hỏng.

```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
 1. client/src/pages/BanHang/BanHangMoi.jsx:430-431 — Nhánh PIN sai (PIN_SAI → 'nhap_lai') và chưa có PIN (CHUA_CO_PIN → 'dat_pin')
    dựng lại hoiPin bằng hoiPinMoi(h, { cach, khachDua, i, da, kieu… }) KHÔNG có giuTienThoi. hoiPinMoi (tinh.js:466) chỉ giữ trường của
    `moi` + tay/lan. nhapPin (BanHangMoi.jsx:448) đọc hoiPin.giuTienThoi → false.
    Hậu quả: khách có TK trả một phần bằng ví + phần còn lại tiền mặt, bấm "Không đủ tiền trả lại" 2 chạm, gõ sai PIN, gõ lại đúng → chốt KHÔNG cờ.
    Máy chủ ghi đơn thường: change_amount = khách đưa − số ĐÃ TRÒN, có làm tròn, X không vào ví. Nhân viên đã hứa "vào tài khoản", quầy
    không có tiền lẻ → két thừa X, khách mất X.
    Dòng 441 có truyền giuTienThoi, 430/431 thì không. Không ca nào phủ trạng thái hoiPin.
    — K4 (đường song song khi dựng lại trạng thái) — NẶNG (ví khách)
 2. server/utils/tienDaTra.js:47 — Vế 'da_nhan' trong ttVaoVi không có ca. Đột biến ['vao_vi','da_nhan'] → ['vao_vi'] SỐNG (57/57 xanh).
    Bỏ vế này thì huỷ đơn khách lẻ ĐÃ nhận X qua mã sẽ hoàn X bằng tiền mặt lần nữa: tiền ra hai lần.
    Kế hoạch P8 hứa "Huỷ | 'da_nhan' | để nguyên", nhưng T13/T13b/T13c chỉ phủ 'cho' và 'vao_vi'. Code hôm nay ĐÚNG, thiếu khoá.
    — K3/K4 — NẶNG (đường hoàn tiền mặt không có phép chặn)
 3. server/routes/orders.js:1141 — Vế "không áp đơn nạp / gift card" (khongAp: donKhongLamTron(...)) không có ca sống.
    Đột biến khongAp: false SỐNG. A4 chỉ thử hàm thuần xetTienThoi, không thử chỗ nối.
    Kế hoạch (bảng ca T10) hứa "cờ với … đơn nạp → 400"; T10 thật chỉ có khách đưa đúng tiền / không gửi khách đưa.
    Mục nghiệm thu "đột biến cho từng vế chặn" chưa đủ.
    — K3 — NHẸ (code đúng; quầy ẩn nút với nạp/gift ở ThuTien.jsx:43)
 4. kiem_tra_truoc_khi_giao.js — Kế hoạch (ke_hoach.md mục Ca thử, câu "Bộ kiểm: THÊM một phép canh khuôn cổng `tien_thoi_trang_thai = 'cho'`
    + `changes` … như phép dòng 522") hứa thêm phép canh cổng này. CHƯA làm: grep "tien_thoi" trong file = 0 dòng; phép cũ chỉ ở dòng 522-523
    cho tien_le. Hết việc thì dot_bien.py không còn chạy, nên cổng tiền này mất khoá thường trực ("bịt bằng KHOÁ").
    — K6 / việc kế hoạch hứa mà chưa làm — NHẸ
 5. server/utils/donThu.js tienMatTheoNgay (dòng ~90-94) — Đột biến bỏ + COALESCE(o.tien_thoi,0) SỐNG. Máy đã tự ghi CHƯA KIỂM — đúng sự thật,
    nhưng phép chặn xoá đơn thử khi két đổi vẫn không có khoá.
    — K3 — NHẸ
 6. server/utils/doiSoat.js:260 — Chú thích ghi "đã đóng … tiền đã trả lại khách / thu hồi" là sai với hoàn một phần: hoan/duLieu.js:113 đóng
    'cho'→'huy', số hoàn do nhân viên chọn (≤ trần), phần X thường Ở LẠI KÉT.
    Dòng "Đã đóng do huỷ / hoàn / đơn thử" (DoiSoat.jsx) gộp "đã trả khách" với "quán giữ", nên chủ quán không thấy quán đang giữ bao nhiêu
    X sau hoàn một phần.
    — K1 — NHẸ
 7. server/utils/manKhach.js:261 (c.so_tien = cash_amount) và server/routes/hoaDon.js:99 (điều kiện 'cho' + completed của ma_nhan_diem.tien_thoi):
    đột biến gỡ từng chỗ đều SỐNG. Chỉ là chữ hiển thị (số tiền màn Cảm ơn; ô mã in lại sau khi đã nhận) — cổng nhận tiền vẫn chặn đúng.
    — K3 — NHẸ
NGHI NGỜ:
 - orders.js:1124 dung sai |paymentSum − total| ≤ 1: gọi thẳng POST /orders có cờ, quầy gửi cash_amount = tổng − 1 → X dư 1đ
   (đường phiên dùng phien.con_lai do máy chủ tính — không bị).
 - CLAUDE.md §9: nút mới trên màn Bán hàng chưa có trong bản mẫu đã chốt (ban_mau_pos/DAC_TA.md:61 "Thu tiền mặt = 2 chạm").
   ban_mau_pos/ ngoài Phạm vi; trang_thai không ghi Phát hiện / Câu hỏi về việc này. Chủ quán đã duyệt nút (Q7) nhưng bản vẽ lệch code thật.
 - BanHangMoi.jsx:355-357 dòng dự phòng (đọc lại đơn hỏng) không có tien_thoi → màn kết thúc không hiện dòng "khách để lại".
   Vòng 1 đã nêu; vòng sửa không xử lý, cũng không ghi Phát hiện.
 - BanHangMoi.jsx:658 đọc giá trị thô Number(tien_thoi_tran)||0, máy chủ dùng chuanTran + mặc định (tienThoi.js:31-34); TienThoi.jsx:22 lại
   rơi về MAC_DINH. Ba chỗ, ba vị từ: dòng Cài đặt thiếu / hỏng thì nút mờ "chưa tải được cài đặt" trong khi máy chủ vẫn nhận 50.000.
 - doiSoat.js:262 vế OR ('cho' AND status<>'completed') và status='completed' của tt_cho/tt_het: hôm nay không đường nào tới (mọi đường
   huỷ/hoàn gọi huyTienLe trước — orders.js:2047, hoan/duLieu.js:113; refunds.js:124 chỉ đơn trả bằng số dư). Đột biến gỡ: SỐNG. Phòng thủ, không có ca.
 - T6c tên "(hoàn một phần)" nhưng mô phỏng bằng UPDATE thẳng sang 'huy' — đo đúng cổng, tên hơi rộng hơn việc thật.
 - Mục "Soát độc lập — vòng 1" trong trang_thai là tóm tắt, không phải nguyên văn (máy tự nhận) — mình không đối chiếu được bản gốc.
NGHIỆM THU:    15/20 mục có bằng chứng · 1 chờ · mục thiếu: (9) đột biến từng vế chặn — một phần, (17) soát bảo mật, (18) kết quả LUAT §6.3, (20) phép bộ kiểm
CHƯA SOÁT ĐƯỢC: node tu_chay/cong.js chay; `--day-du` đầy đủ (chỉ tự build so băm dist + npm test nhanh); giả lập quầy; thao tác thật trên điện thoại
  (2 chạm, PIN, in bill); Turso / production; ManThu.jsx (chờ MANKHACH-3); bang_noi.js (chờ C1).
BÀI HỌC:
 - KHOÁ: ca cho mọi chỗ dựng lại hoiPin (430, 431, 447, 457) giữ giuTienThoi — tốt nhất đưa "ý định thu" vào một hàm thuần trong tinh.js để
   thử được; đột biến xoá trường ở 430.
 - KHOÁ: ca T13g huỷ đơn khách lẻ 'da_nhan' → tiền mặt hoàn = 60.000 (không gồm X), ví người nhận giữ 40.000; đột biến bỏ 'da_nhan' ở tienDaTra.js:47.
 - KHOÁ: ca sống đơn nạp / gift có cờ → 400 TIEN_THOI_KHONG_AP; đột biến khongAp:false ở orders.js:1141.
 - KHOÁ: phép bộ kiểm canh khuôn `tien_thoi_trang_thai = 'cho'` + `changes === 1` → ghiVi trong nhapMaBill (đã hứa trong kế hoạch).
 - NGUYÊN TẮC (K4, đề xuất thêm KHUON_LOI.md): thêm trường "ý định" vào trạng thái giao diện thì grep MỌI chỗ dựng lại trạng thái đó.
   Hàm dựng kiểu `({...moi})` là chỗ trường rơi mất im lặng. Cờ đổi nghĩa tiền mà bị mất phải thành LỖI, không được lặng lẽ thành "luồng thường".
 - NGUYÊN TẮC (K3): ma trận huỷ/hoàn trong kế hoạch (trạng thái × đường) — mỗi ô một ca, kể cả ô "để nguyên".
```

**Nghiệm thu, từng mục:**

| # | Mục | Bằng chứng |
|---|---|---|
| 1 | Đỏ trên gốc | có — chạy lại 10 đạt · 47 hỏng |
| 2 | Vượt trần → từ chối (nút + máy chủ) | có — A4, A6, T3 + BV-TRAN, VS-TRAN-BANG, VS-NUT-TRAN |
| 3 | Mã 7 ngày nhận đúng số | có — T4, T5 |
| 4 | Ngày 8 hết hạn, thành của quán | có — T5b, T5c, T5d |
| 5 | Nhập mã 2 lần / đua, chặn trong câu ghi + changes | có — T6, T6b, T6c + BV-CONG-NHAP, VS-CHANGES |
| 6 | Ví +X đúng một lần | có — T1b, T2 |
| 7 | Két = tiền khách đưa | có — T7, BV-KET; donThu.js chưa khoá (lỗi 5) |
| 8 | Đối soát 0 lệch | có — T7b, T7c |
| 9 | Đột biến cho từng vế chặn | THIẾU một phần — lỗi 2, 3 |
| 10 | Ca K5 luồng thường | có — K5a, K5a2 |
| 11 | Máy chủ tự tính X | có — T8, BV-TU-TINH |
| 12 | Q2 đơn bấm nút không làm tròn | có — T12, T12b, K5d |
| 13 | Q5 ô Cài đặt chỉ chủ quán, ngoài khoảng 400, chỉ áp đơn mới | có — T16, T16b, T16c |
| 14 | Q6 màn khách có TK | máy chủ có (T17); `ManThu.jsx` CHỜ MANKHACH-3 (C2) — không phải máy bỏ sót |
| 15 | Điểm cũng 7 ngày (12:55) | có — T12c, T12d, T12e, K5c |
| 16 | Chữ "tiền trả lại" | có — A4b, A9, T11c, T18 |
| 17 | Soát bảo mật (phiếu ghi "có") | THIẾU — `trang_thai.md` không ghi đã chạy |
| 18 | LUAT §6.3: npm test / `--day-du` / `cong.js` ghi vào `trang_thai.md` | THIẾU ghi — npm test đỏ chỉ vì C1 (chờ chủ quán); dist khớp (mình tự build) |
| 19 | Hợp đồng v67 + thư App KH | có — `HOP_DONG_API_KH.md`, `viec/TIEN-THUA-2/THU_APPKH.md` |
| 20 | Phép bộ kiểm kế hoạch hứa | THIẾU — lỗi 4 |

**Kiểm từng lỗi vòng 1:**
1. `bang_noi.js` ngoài Phạm vi, người gác chặn. C1 là đúng cách xử lý (không vòng qua). npm test xác nhận hai bài KHOPTIEN đỏ vì đúng 3 cột mới.
2. `lichSuVi.js` sửa đúng; T18 + BV-VI-CHU BẮT.
3. Thêm `tt_dong`; T7c khép kín + VS-DS-DONG BẮT. Còn chú thích sai (lỗi 6).
4. (a) T15 · (d) T12e · (e) T4b · (f) T13f đều có ca và đột biến BẮT. (b) và (c) đúng với code:
   - `refunds.js:124` chỉ nhận đơn trả bằng số dư;
   - `don-mo-rong.js:119-121` chặn đổi sang chuyển khoản (409).
5. A8 + A9 có, VS-THE-KHOANG và VS-CHU-THOI BẮT.
6. `settings.js` dùng `duocLam(req.user, CHI_CHU)`: `quyenThem.js:44,48` — CHI_CHU không nằm trong danh sách trao được nên chỉ chủ quán qua.
7. T6c kiểm đúng mã `400 TICH_DIEM_DANG_TAT`.

**Đơn giản / đối soát:**
- Khối Đối soát đã khép kín về số (`doiSoat.js:265-289`). Thiếu một điều: tách được phần X quán giữ sau hoàn một phần (lỗi 6).
- Cách gọn hơn mà vẫn đúng: GET /settings (`settings.js:116-118`) trả sẵn `tien_thoi_tran`, `tien_thoi_han_ngay` đã chuẩn hoá và khoảng hợp lệ, như đang làm với `voucher_toi_da` / `voucher_toi_da_tran`. Khi đó bỏ được hằng số chép ở `TienThoi.jsx:9-11` (và ca A8), và quầy với máy chủ chung một vị từ.
- Phần còn lại đặt đúng chỗ, không lan ngoài phiếu: `PHAN_TIEN_DON` gom huỷ tiền lẻ / tiền trả lại về một hàm; hạn mã một hàm `hetHanMaDon`; tên khoá và vị từ một chỗ ở `utils/tienThoi.js`.

**Ghi chú khác:**
- Lần chạy đột biến của mình để lại `viec/TIEN-THUA-2/__pycache__/dot_bien.cpython-313.pyc` (07:13 UTC). File này nằm trong `.gitignore`, `git status` sạch; người gác chặn mình xoá — phiên chính xoá giúp nếu muốn.
- Không dùng bộ nhớ (memory) — không có ghi chú nào liên quan.

## Vòng sửa 2 — từng lỗi người soát vòng 2 nêu
1. (NẶNG) `BanHangMoi.jsx` nhánh PIN sai / chưa có PIN: `hoiPinMoi(h, { cach, khachDua, giuTienThoi, … })` — giữ cờ. Ca **A10** (soi mọi lời gọi
   `hoiPinMoi` ở BanHangMoi: ≥ 5 chỗ, chỗ nào cũng truyền `giuTienThoi` hoặc chép nguyên trạng thái `{ ...h, … }` / `{ ...hoiPin, … }`) · đột biến
   **VS-PIN-CO** (đưa đúng lỗi cũ trở lại ở nhánh PIN sai) BẮT. Giới hạn: JSX không nạp được trong node → soi chữ, không chạy được luồng bấm thật (CHƯA KIỂM).
2. (NẶNG) Ca **T13g** huỷ đơn khách lẻ đã nhận qua mã → tiền mặt trả 60.000 (không gồm X), ví người nhận giữ 40.000, trạng thái da_nhan · đột biến
   **VS-HUY-DA-NHAN** (bỏ 'da_nhan' ở `tienDaTra.js` ttVaoVi) BẮT. Code không đổi.
3. Ca **T10d** gift card có cờ qua phiên quầy → 400 TIEN_THOI_KHONG_AP, không đơn mới · đột biến **BV-KHONG-AP-NOI** (chỗ nối orders.js) BẮT.
4. `kiem_tra_truoc_khi_giao.js`: THÊM phép "kh/nhap-ma-bill: tiền trả lại chỉ cộng khi UPDATE … tien_thoi_trang_thai = 'cho' (đơn completed) đổi đúng
   1 dòng" (cùng khuôn phép tiền thừa làm tròn ngay trên). Không sửa / nới phép nào khác.
5. `donThu.js` tienMatTheoNgay: vẫn CHƯA KIỂM (chặn xoá đơn thử khi két đổi — đường xoá dữ liệu thử, không có ca dựng sẵn); ghi ở CHƯA KIỂM.
6. `doiSoat.js` chú thích dòng "đã đóng" sửa đúng: mã thôi nhận; huỷ trả khách cả X, đơn thử thu hồi, hoàn có duyệt chỉ hoàn số nhân viên chọn — phần X
   không hoàn Ở LẠI KÉT. Đối soát quầy ghi "(mã thôi nhận — tiền đi theo dòng huỷ / hoàn tiền)". Tách riêng "quán giữ sau hoàn" → Phát hiện.
7. Ca **T17b** màn Cảm ơn đơn bấm nút 42.501 (phiên tròn 43.000): số đã nhận 42.501 · đột biến **VS-CAM-ON-SO** BẮT. `hoaDon.js:99` ô mã in lại sau khi
   đã nhận: chỉ hiển thị, cổng nhận tiền chặn đúng (T6, T13b) → không thêm ca, ghi Phát hiện.
- Kết quả: `thu_TIENTHUA2` **61 đạt · 0 hỏng**; trên gốc **10 đạt · 51 hỏng** (SỐ CA 61 cả hai); đột biến **39/39 BẮT** (đối chứng 61 xanh).
- NGHI NGỜ vòng 2 — xử lý: dung sai ±1đ (POST /orders thẳng, đường phiên không bị) → Phát hiện; bản mẫu `ban_mau_pos/` chưa có nút (ngoài Phạm vi) →
  Phát hiện; tờ dự phòng BanHangMoi thiếu dòng khách để lại → Phát hiện (máy không tự tính tiền ở quầy); ba vị từ đọc trần → Phát hiện (đề xuất
  GET /settings trả số đã chuẩn hoá); vế OR phòng thủ ở `tt_dong` / `status='completed'` → giữ (phòng thủ, không đường nào tới hôm nay).

## Soát độc lập — vòng 3, vòng cuối (`/ra-soat`, agent độc lập, chép nguyên văn)
**Tóm tắt:** Bản soát vòng 3 KHÔNG ĐẠT. Phần code tiền chạy đúng: mình đọc lại thì cả 7 lỗi vòng 2 trong phạm vi đã sửa đúng, chạy lại bài thử được 61 đạt trên HEAD, 10 đạt · 51 hỏng trên gốc, 4 đột biến mới đều BẮT, và `client/dist` khớp src. Còn **1 lỗi xếp NẶNG**: khoá mới A10 (vá lỗi NẶNG vòng 2, PIN sai làm mất cờ) **vẫn xanh khi gỡ cờ ở 4 chỗ khác của cùng đường tiền**, trong đó có đúng chỗ đọc cờ sau khi nhập lại PIN. Code hôm nay vẫn đúng; muốn sửa thì chỉ cần thêm khoá (ca thử + đột biến), không đổi hành vi tiền. Theo tiền lệ vòng 2 (lỗi 2 cũng là "code đúng, thiếu khoá" trên đường tiền và được xếp NẶNG), LUAT §6.5 bảo dừng hỏi chủ quán. Phiên chính / chủ quán quyết. Ngoài ra có 5 lỗi NHẸ.

```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
 1. cong_cu/thu_TIENTHUA2.js:100-104 (A10), đo trên client/src/pages/BanHang/BanHangMoi.jsx — K3 (xanh oan) — NẶNG (đường tiền vào ví khách; tiền lệ vòng 2)
    - A10 chỉ lọc dòng có chữ `hoiPinMoi(` rồi hỏi dòng đó có chữ "giuTienThoi" không. Nó không phủ:
      · chỗ ĐỌC cờ khi nhập PIN xong: dòng 449, `chayPhien({ …, giuTienThoi: hoiPin.giuTienThoi === true, … })`
      · đường thu không cần PIN: dòng 443, `chayPhien({ cach, khachDua, giuTienThoi })`
      · thân lệnh chốt gửi máy chủ: dòng 416, `...(giuTienThoi ? { giu_tien_thoi: true } : {})`
      · cũng không bắt `giuTienThoi: false` (vì có chữ là qua).
    - Mình chạy thử phép A10 trên 5 bản đột biến (/tmp/claude-0/s/263882703689/scratchpad/soat3/a10.js; đối chứng XANH):
      · bỏ cờ ở 449 → XANH
      · bỏ cờ ở 443 → XANH
      · bỏ giu_tien_thoi ở 416 → XANH
      · đổi 431 thành `giuTienThoi: false` → XANH
      · chỉ khi bỏ hẳn cờ ở 431 (đột biến VS-PIN-CO) → ĐỎ.
    - Không ca nào khác đọc BanHangMoi / ThuTien. Đột biến ở 449 đưa ĐÚNG lỗi NẶNG vòng 2 trở lại: khách gõ sai PIN rồi gõ lại đúng → đơn chốt thành thu thường → khách mất X. Tên ca nói "chỗ nào cũng giữ cờ" nhưng máy chỉ kiểm "có chữ".
    - Cách gọn để sửa:
      · Đưa lệnh chốt + phần giữ cờ vào một hàm thuần trong tinh.js (vd hoiPinMoi tự mang giuTienThoi từ `truoc` như đang làm với `tay`; một hàm dựng thân chốt) rồi thử bằng node. Hoặc siết A10: mọi lời gọi `chayPhien(` phải truyền cờ không phải literal false, thân chốt phải có giu_tien_thoi.
      · Thêm đột biến cho 449, 443, 416.
      · Nguyên tắc vòng 2 gợi ý (chưa làm): trong hoanTat, nếu `anh.giuTienThoi && !(dong.tien_thoi > 0)` thì báo nhân viên — cờ mất phải thành LỖI, không lặng lẽ thành luồng thường.
 2. viec/TIEN-THUA-2/trang_thai.md:292 và :307 (Phát hiện) — K1 — NHẸ
    - Máy viết "in lại bill sau khi đã nhận / hết hạn / đã đóng: dòng tiền trả lại vẫn in như lần đầu". Sai so với code:
      · client/src/utils/hoaDon.js:293 chỉ in dòng `tien_thoi` khi trang_thai 'cho' VÀ `ma_nhan_diem.tien_thoi > 0`.
      · máy chủ server/routes/hoaDon.js:99 chỉ trả số đó khi 'cho' + completed + còn hạn.
    - Thực tế tờ in lại sau khi đã nhận / hết hạn / huỷ KHÔNG có dòng nào về X, chỉ còn "Khách đưa 100.000 · Trả lại 0đ" mà không giải thích. Sửa câu Phát hiện cho đúng; chủ quán muốn có dòng trạng thái thì mở việc sau.
 3. client/src/pages/ManKhach/ManThu.jsx:95 + server/utils/manKhach.js (dungCamOn gộp tiền trả lại vào `tien_thua`) — K4 (chữ người thấy) — NHẸ
    - Màn khách của khách lẻ sẽ hiện "Tiền thừa 40.000đ — nhập mã…". Bổ sung 12:55 bắt MỌI chữ ở màn khách dùng "tiền trả lại".
    - Câu hỏi C2 chỉ nhắc phần "đã vào tài khoản" (khách có TK), không nhắc chữ cho khách lẻ → ghi thêm vào C2 để làm cùng lúc sửa ManThu.
 4. viec/TIEN-THUA-2/trang_thai.md — LUAT §6.3 — NHẸ
    - Chưa ghi kết quả `npm test`, `--day-du`, `node tu_chay/cong.js chay` (grep "cong.js" / "day-du" chỉ thấy câu của người soát).
    - Có thể đang chạy song song; phải ghi trước khi báo xong.
 5. kiem_tra_truoc_khi_giao.js:525-528 (phép mới) — K3 nhẹ / E11 — NHẸ
    - Phép chỉ kiểm mẫu ĐÚNG có mặt, không kiểm mẫu nguy hiểm biến mất (cùng kiểu phép tiền thừa ngay trên).
    - Mình cài thêm một `ghiVi` tiền trả lại thứ hai ngoài cổng → phép vẫn xanh (/tmp/claude-0/s/263882703689/scratchpad/soat3/phep.js). Bài thử T6c thì bắt được đường này.
    - Được phép THÊM phép (K8); ghi giới hạn này trong chú thích là đủ.
NGHI NGỜ:
 - server/utils/giuCho.js:230 (danh sách MA_KHONG_KHOA) + ca T3c: giữ phiên "chốt lại được" sau khi máy chủ từ chối giữ tiền trả lại.
   · Nhưng quầy luôn huỷ phiên khi chốt hỏng (tinh.js:573, xuLyThuHong → huy), nên không luồng thật nào dùng tới.
   · Thừa độ phức tạp (5 mã + 1 ca), không sai tiền. Mục "đơn giản" — có thể bỏ ở việc sau.
 - client/src/pages/Orders.jsx:664 (Lịch sử đơn, ngoài Phạm vi): "Tiền mặt" = cash_amount + lam_tron.
   · Đơn bấm nút hiện 60.000 trong khi két nhận 100.000, không chỗ nào ghi 40.000 khách để lại.
   · Chưa có trong Phát hiện — nên thêm.
 - Bill khách lẻ có chữ lẫn: dòng "Tiền trả lại +40.000 …" và ô "MÃ NHẬN TIỀN THỪA +40.000đ" (T11c khoá chữ ô này) — cùng một khoản tiền, hai tên.
   · Lời chủ quán 12:55 chỉ thay chữ "thối", nên mình không xếp là lỗi; nêu để chat hỏi nếu muốn đồng nhất.
 - CLAUDE.md §9: nút mới trên màn Bán hàng chưa có trong ban_mau_pos/ (bản vẽ đã chốt, ngoài Phạm vi). Chủ quán đã duyệt nút (Q7), Phát hiện đã ghi — chat cập nhật bản mẫu khi gộp.
 - Xoá đơn khách TK ('vao_vi') hoặc đơn khách lẻ đã nhận: X ở lại ví trong khi đơn và khoản két biến mất. Đúng kế hoạch đã duyệt ("để nguyên như tiền lẻ"), không có ca. Mức tiền tới 200.000đ lớn hơn tiền lẻ làm tròn nhiều — chat có thể hỏi lại.
NGHIỆM THU:    18/20 mục có bằng chứng · 1 chờ: (14) Q6 màn khách ManThu (C2, chờ MANKHACH-3) · mục thiếu: (18) kết quả LUAT §6.3 ghi vào trang_thai
   (1) đỏ trên gốc — có, mình chạy lại 10 đạt · 51 hỏng, SỐ CA 61 · (2) vượt trần nút + máy chủ — A4, A6, T3 · (3) mã 7 ngày đúng số — T5
   (4) ngày 8 hết hạn, của quán — T5b, T5c · (5) nhập 2 lần / đua + changes — T6, T6b, T6c + phép bộ kiểm mới · (6) ví +X một lần — T1b, T2
   (7) két = khách đưa — T7, T13f · (8) Đối soát khép kín — T7b, T7c · (9) đột biến từng vế chặn máy chủ — có, 39/39; mình chạy lại 4 cái mới: 4 BẮT
   (10) K5 luồng thường — K5a, K5a2 · (11) máy chủ tự tính — T8 · (12) Q2 không làm tròn — T12, T12b, K5d · (13) Q5 Cài đặt — T16, T16b, T16c
   (15) điểm 7 ngày — T12c, T12d, T12e, K5c · (16) chữ "tiền trả lại" — A4b, A9, T18 (trừ ManThu, lỗi 3) · (17) soát bảo mật — có, commit 9aee1eff
   (19) hợp đồng v67 + thư App — có · (20) phép bộ kiểm — có (giới hạn ở lỗi 5)
CHƯA SOÁT ĐƯỢC:
 - Chưa chạy: node tu_chay/cong.js chay, `--day-du` đầy đủ, npm test (dặn không chạy chồng), giả lập quầy.
 - Thao tác thật trên điện thoại: 2 chạm xác nhận, PIN sai → nhập lại → chốt có cờ, in bill. JSX không chạy được trong node; chỉ dist được so bằng cách tự build.
 - Turso / production; ManThu.jsx (chờ MANKHACH-3); cong_cu/khop/bang_noi.js (C1, ngoài Phạm vi).
 - Đã kiểm được: build client ra thư mục tạm → index-CEdKutL6.js và index.html giống từng byte với client/dist (cmp không khác).
BÀI HỌC:
 - KHOÁ: cờ ý định đổi nghĩa tiền ở giao diện phải được thử trên CẢ chuỗi sinh → giữ → đọc → gửi. Mỗi mắt xích một đột biến. Khoá chỉ soi chỗ sinh mà bỏ chỗ đọc là xanh oan (A10: 4/5 đột biến sống).
 - NGUYÊN TẮC (K3): ca soi chữ "có tên biến X" không được coi là ca "giữ X". Phải loại literal false và đếm cả chỗ dùng, không chỉ chỗ dựng.
 - NGUYÊN TẮC (K1): Phát hiện về hành vi in / hiển thị cũng là khẳng định — kèm file:dòng vừa đọc (lỗi 2: câu "vẫn in như lần đầu" ngược với hoaDon.js:293).
```

**Các mục soát theo thứ tự:**

1. **K3 — bài thử có giá trị không:**
   - T10d, T13g, T17b, A10 đều đỏ trên gốc.
   - T10d, T13g: tên khớp phép kiểm; T13g trên gốc đỏ vì nhập mã thất bại, nhưng đột biến VS-HUY-DA-NHAN khoá đúng tính chất.
   - T17b trên gốc đỏ vì `dungCamOn` chưa xuất (null) — đỏ vì lý do khác, nhưng VS-CAM-ON-SO khoá đúng.
   - A10 xanh oan — lỗi 1.
2. **K4 — đường song song:**
   - grep `hoiPinMoi(` ở BanHangMoi: 5 chỗ (431, 432, 442, 448, 458) đều giữ cờ; dòng 703 chép `{...h}`. Còn 3 chỗ chuyển cờ không có khoá: 416, 443, 449.
   - Ma trận huỷ/hoàn × trạng thái:
     · có ca: huỷ (cho / vao_vi / da_nhan), đơn thử (vao_vi / da_nhan), hoàn có duyệt (cho), xoá (cho)
     · không có ca: huỷ khi 'cho' đã hết hạn, đơn thử khi 'cho', hoàn có duyệt khi vao_vi. Code đọc thấy đúng theo tienDaTra.js:41-48 và orders.js huyPhanTien.
   - Các chỗ tính hạn mã: tìm thấy conHanMa / hetHanMa ở hoaDon.js, signup-codes.js, nhapMaBill.js — đã đổi đủ sang *MaDon. Còn signup-codes.js:375 /claim cố ý giữ luật cũ.
3. **K5:**
   - Cổng PUT `tien_thoi_*`: mình grep mọi lệnh `api.put('/settings')` ở client, không lệnh nào gửi kèm khoá tien_thoi_* trừ thẻ TienThoi → quản lý không bị chặn oan.
   - Cổng giữ tiền trả lại ở máy chủ chỉ chạy khi có cờ. Các luồng có cờ vẫn qua: ví + tiền mặt, mua gói / thẻ, đơn giao.
   - Đơn không cờ giữ y cũ (K5a/b/c/d xanh). Không thấy chặn oan.
4. **K1:** lỗi 2. Chú thích code mới (tienThoi.js, maBill.js, giuCho.js, doiSoat.js:260-262) đã đối chiếu, khớp.
5. **Đường tiền:**
   - Máy chủ tự tính X = cash_received − cash_amount; cash_amount đã đối chiếu với tổng (±1đ, chỉ đường POST /orders thẳng).
   - Ghi đơn + ví + mã trong một giao dịch, mã null thì rollback (T4b).
   - Nhập mã: cổng `nhap_luc IS NULL` + `'cho' AND status='completed'` + `changes === 1` (nhapMaBill.js:65-83).
   - Cờ lén trong thân phiên bị ghi đè (giuCho.js:197-201, T9).
6. **P1:** dist khớp src.
7. **Nghiệm thu:** 18/20 có bằng chứng, chi tiết ở khối trên.
8. **Đơn giản:** MA_KHONG_KHOA thừa (mục NGHI NGỜ). TienThoi.jsx chép hằng số + ca A8, cùng chuyện quầy đọc trần ba kiểu, đã có trong Phát hiện; cách gọn là GET /settings trả sẵn số đã chuẩn hoá.

Không sửa file nào trong kho, không commit. File nháp của mình chỉ ở /tmp/claude-0/s/263882703689/scratchpad/soat3/. Không dùng memory (không có ghi chú liên quan).

**Phiên chính sau vòng 3:** còn lỗi 1 xếp NẶNG (thiếu khoá trên đường tiền vào ví — code đúng) → theo LUAT §6.5 KHÔNG làm vòng sửa 4, dừng hỏi chủ quán (Câu hỏi C3). Chỉ sửa câu chữ của chính file này cho đúng (lỗi 2, 3, 4 — không đụng code / bài thử).

## Soát bảo mật (`/soat-bao-mat`, bước 8b — agent độc lập chỉ đọc, chép nguyên văn)
Số lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được gì → không cần bước 3 lọc báo nhầm).

# Soát bảo mật TIEN-THUA-2 (`git diff aea885de6 HEAD`): không tìm thấy lỗ hổng nào đủ tin cậy (≥ 0.8)

Mình chỉ đọc code: không sửa file, không commit. Phạm vi là phần code của việc này: server/, client/src/ và bộ kiểm. Phần main gộp vào nhánh mình không soát. Bài thử, đột biến và file .md trong viec/ thuộc diện loại trừ.

## Đã soát và thấy chặn đúng

1. **Khách hoặc App KH không tự bật được cờ giữ tiền trả lại.**
   - `server/utils/giuCho.js:197-201`: cờ chỉ lấy từ `them.giuTienThoi === true`. Thân phiên được spread trước, rồi `giu_tien_thoi` bị ghi đè. Cờ lén gài vào `phien.than` (đơn App) vì vậy bị xoá.
   - Các chỗ khác gọi `chotPhien` không truyền cờ, nên cờ luôn là false: `donApp.js:423`, `thanh-toan.js:148` (chốt tay), `thanh-toan.js:259` (tiền về).
   - Các đường chỉ tính tiền (`donApp.js:260`, `manKhach.js:176`, `orders.js:1713`) trả về ở `orders.js:1086`, trước khi tới khối tiền trả lại.
2. **Máy chủ tự tính số tiền.**
   - `orders.js:1136-1145`: X = `cash_received − cash_amount`, chặn ở trần đọc từ Cài đặt (`tienThoi.js:681-688`). Không dùng `change_amount` quầy gửi.
   - `cash_amount` đã được đối chiếu với tổng máy chủ tính, lệch tối đa ±1 (`orders.js:1117-1130`).
   - Đơn có chuyển khoản, đơn nạp, gift card không được áp.
3. **Nhập mã bill nhận tiền (`server/routes/kh/nhapMaBill.js`).**
   - SĐT lấy từ token: `req.khach.phone` ở `nhapMaBill` (khoảng dòng 112).
   - Mã 8 số không đoán được; cửa này đi qua `nhanQuaToken`, dùng chung trần lượt theo SĐT + IP với `/nhan-diem` và `/nhan-ma-bill` (`kh/index.js:578-591`, `maKhach.js:136-146`).
   - Chống nhận hai lần ở ngay câu ghi: `nhap_luc IS NULL` + `tien_thoi_trang_thai = 'cho' AND status = 'completed'` + kiểm `changes === 1` (dòng 73-84).
   - Tiền chỉ vào ví của người nhập.
4. **Mã không lộ ra ngoài.**
   - Màn khách: `dungCamOn` (`manKhach.js:256-267`) chỉ gửi số tiền và giờ hết hạn, không có `m.ma`.
   - Hoá đơn App KH (`dongHoaDon.js`): bỏ ô mã như trước. Dòng `tien_thoi` mới chỉ có số tiền và hạn. Đơn chờ nhận là đơn không SĐT nên không hiện trong App của ai.
   - Lỗi ném ra khi không sinh được mã (`orders.js:1293`) không chứa mã.
   - `GET /hoa-don/:id` vẫn cần JWT nhân viên như cũ.
5. **Huỷ / hoàn / đơn thử không trả tiền hai lần.**
   - `huyTienLe` → `huyPhanTien` chuyển 'cho' → 'huy' kèm kiểm `changes`.
   - `tienMatHoan` (`tienDaTra.js:41-48`) chỉ trả X bằng tiền mặt khi X chưa vào ví hoặc chưa được nhận qua mã.
   - Hoàn có duyệt đóng 'cho' trước khi tính trần (`hoan/duLieu.js:112`). Đơn thử thu hồi khỏi ví.
   - Tên cột trong SQL nội suy lấy từ danh sách hằng `PHAN_TIEN_DON`, không phải từ đầu vào, nên không có SQL injection.
6. **Cài đặt chỉ chủ quán sửa được.**
   - `PUT /settings`: mọi khoá `tien_thoi_*` đi qua `duocLam(req.user, CHI_CHU)`, nếu không thì 403; giá trị được kiểm khoảng (`settings.js:206-216`).
   - Chỗ đọc cũng ép vào khoảng `[1000, 200000]` (`tienThoi.js:666, 672-676`). Cho dù có đường ghi khác, như khôi phục nhật ký Cài đặt, trần cũng không vượt 200.000đ.

## Đã xem xét nhưng không đưa vào danh sách lỗ hổng

**Nhân viên nhập khống "tiền khách đưa" để cộng tới trần vào ví một SĐT bất kỳ.**
- Đường đi: `POST /orders` hoặc `POST /phien/:id/chot`; cả hai chỉ cần đăng nhập (`authenticate`), không có `checkPermission` (`orders.js:1614`, `thanh-toan.js:108`).
- So sánh: nạp tay (`topup_balance`) chỉ chủ quán có.
- Lý do không báo:
  - Chủ quán đã duyệt đúng thiết kế này: quầy gửi cờ kèm `cash_received` (`ke_hoach.md:55`).
  - "Tiền khách đưa" là số đếm bằng tay, máy chủ không thể tự tra lại.
  - Đối soát két đã cộng X vào tiền mặt phải có (`doiSoat.js:146, 197`; `donThu.js:90, 93`), nên mỗi lần nhập khống làm két hụt đúng X và lần ra được theo `created_by`. Điều này tương đương nhân viên rút tiền mặt khỏi két, không tạo thêm khả năng mới.

Nếu chủ quán muốn siết thêm thì có thể yêu cầu quản lý xác nhận khi X lớn, nhưng đó là quyết định nghiệp vụ, không phải lỗ hổng.

## Chưa kiểm
- Mình không chạy bài thử nào và không tái hiện trên máy chủ thật; mọi kết luận trên là từ đọc code.
- Chưa đọc lại `nk.choKhoiPhuc('cai_dat')` (khôi phục Cài đặt từ nhật ký). Như mục 6 đã nói, kể cả nếu đường này ghi được `tien_thoi_*` thì giá trị vẫn bị chặn ở 200.000đ.

Không có thông tin mới nào cần lưu vào memory.

(Ghi chú phiên chính: vài số dòng trong báo cáo — vd `tienThoi.js:681-688`, `:666` — không khớp độ dài file `server/utils/tienThoi.js`; chép nguyên văn, không sửa.)

(0 lỗ hổng trước lọc, 0 sau lọc — 24.12.2026, soát trên HEAD 0245d469)

SOÁT BẢO MẬT: ĐẠT

## Câu hỏi
**Cập nhật 24.12 tối — không còn câu hỏi mở.** C1: chat đã xếp trường vào `bang_noi.js` trong commit ghép d0053d82 (Phạm vi thêm file này) — máy chỉ thêm
`tien_thua_tra_lai: CO`. C2: chat báo MANKHACH-3 đã gộp → máy làm ManThu. C3: chat không trả lời riêng; lời dặn "làm tới hết" → máy làm phần CHỈ THÊM
KHOÁ (a không cần — siết A10b + 5 đột biến; c ghi giới hạn ở Phát hiện, không sửa bộ kiểm), KHÔNG làm phần tuỳ chọn đổi hành vi màn hình. Ba câu dưới giữ
nguyên làm hồ sơ.

- **C1 — `cong_cu/khop/bang_noi.js` (ngoài Phạm vi, người gác chặn sửa):** `thu_KHOPTIEN1.js` / `thu_KHOPTIEN2.js` đỏ "Trường chưa xếp" cho 3 cột mới. Luật
  6.7 cho thêm đúng dòng danh sách, nhưng người gác chặn file ngoài Phạm vi → cần chủ quán / chat thêm file vào Phạm vi (hoặc chat tự thêm khi gộp).
  Đề xuất (ý nghĩa: tiền trả lại là một phần két, '#tm' = cash_amount + lam_tron + tien_thoi): trong `COT_DON` thêm `tien_thoi: SUY,
  tien_thoi_trang_thai: CHU, tien_thoi_het_han: GIO`; trong `CHOT` thêm `['tien_thoi', SUY], ['tien_thoi_trang_thai', CHU]`. Chỉ cần "đồng ý" + thêm
  `cong_cu/khop/bang_noi.js` vào Phạm vi rồi `/lam-viec TIEN-THUA-2 tiep`.
- **C2 — ManThu.jsx (Q6):** chờ chat báo MANKHACH-3 đã gộp — máy chủ đã sẵn, quầy khách chưa hiện chữ "đã vào tài khoản". Làm cùng lúc (soát v3
  lỗi 3): màn khách lẻ hiện tiền trả lại gộp trong `tien_thua` (`manKhach.js dungCamOn`) với chữ "Tiền thừa …" của `ManThu.jsx` — đổi chữ cho đơn bấm
  nút thành "tiền trả lại" (bổ sung 12:55), vd máy chủ trả thêm cờ / số `tien_thoi_cho` để ManThu chọn chữ.

- **C3 — soát vòng 3 (vòng cuối) còn 1 lỗi xếp NẶNG → LUAT §6.5 dừng hỏi.** Lời thường: tiền chạy đúng (61 ca, 39 đột biến, soát bảo mật 0 lỗ),
  nhưng "khoá" canh nút "không đủ tiền trả lại" ở màn Bán hàng mới canh 1 trong 4 chỗ cờ đi qua (chỗ dựng lại màn PIN); 3 chỗ còn lại (chỗ đọc cờ sau
  khi nhập PIN, đường thu không cần PIN, thân lệnh chốt gửi máy chủ) chưa có khoá — sau này ai sửa nhầm thì bài thử không báo. Code HÔM NAY đúng.
  Đề xuất (bạn chỉ cần "đồng ý" rồi `/lam-viec TIEN-THUA-2 tiep`): vòng sửa 4 chỉ THÊM khoá, không đổi hành vi tiền —
  (a) đưa "giữ cờ" vào hàm thuần ở `tinh.js` (`hoiPinMoi` tự mang `giuTienThoi` từ trạng thái trước; một hàm dựng thân lệnh chốt) và thử bằng node;
  (b) siết A10: mọi `chayPhien(` truyền cờ (không literal `false`), thân chốt có `giu_tien_thoi`; đột biến cho 3 chỗ (đọc sau PIN, thu không PIN, thân chốt);
  (c) chú thích phép bộ kiểm mới ghi rõ giới hạn "chỉ kiểm mẫu đúng có mặt" (soát v3 lỗi 5).
  Tuỳ chọn (cần bạn quyết vì đổi hành vi màn hình): màn kết thúc báo nhân viên nếu đã bấm nút mà đơn về không có tiền trả lại (cờ mất → thành LỖI hiện ra).

## Vòng sau ghép main MANKHACH-3 (24.12.2026 tối — `/lam-viec TIEN-THUA-2 tiep`)
Chat ghép main e054d9380 (MANKHACH-3) vào nhánh (d0053d82), trả lời C1 / C2, dặn 3 ca khoá chỗ ghép `dungCamOn` + đột biến (phiếu mục cuối). Máy kéo
`git pull --no-rebase --ff-only origin viec/TIEN-THUA-2` (7b8eef2f → 6cdf6de1).
- **Đọc chỗ ghép** `server/utils/manKhach.js` dungCamOn: dòng TIEN-THUA-2 (so_tien = cash_amount, tien_thoi_vao_tk) chạy TRƯỚC nhánh thành viên của MK3
  (diem_da_cong, return); khách lẻ còn tiền chờ (`dungMaNhanDiem` tien_thua + tien_thoi) → return không mã; không tiền chờ → nhan_diem như MK3. Đúng như
  phiếu tả. Máy thêm DUY NHẤT cờ `tien_thua_tra_lai: true` khi phần chờ là tiền trả lại (đơn bấm nút không làm tròn nên phần chờ chỉ có X).
- **ManThu.jsx › ManCamOn** (Q6 + chủ quán 12:55): thành viên → dòng "Tiền trả lại 40.000đ đã vào tài khoản"; khách lẻ đơn bấm nút → "Tiền trả lại 40.000đ —
  nhập mã trên bill trong App trước …" (không còn chữ "Tiền thừa"); hai trường hợp này BỎ dòng "Trả lại 0đ" (két không trả ra đồng nào — dòng tiền trả lại
  thay chỗ). Đơn thường giữ y cũ (U3). `client/dist` dựng lại (index-DTpKPqRd.js). `bang_noi.js`: `cam_on.tien_thua_tra_lai` → CO (cờ đúng / sai).
- **Ca mới (68 ca):** G1 thành viên bấm nút có CẢ tiền trả lại lẫn điểm · G2 khách lẻ bấm nút còn tiền chờ: tien_thua + cờ, KHÔNG nhan_diem · G3 K5 khách lẻ
  không tiền chờ: nhan_diem như MK3 · U1–U3 ManCamOn THẬT vẽ từ đúng dữ liệu G1 / G2 · A10b cờ đi trọn chuỗi nút → thu → (PIN) → chayPhien → lệnh chốt.
- **Đỏ trước vá:** main e054d938 → 11 đạt · 57 hỏng; bản ghép 6cdf6de1 → 65 · 3 (G2, U1, U2). A10b / G1 / G3 / U3 xanh trên 6cdf6de1 là ca KHOÁ code
  đang đúng → đo bằng đột biến (bang_chung_do.txt).
- **Tên đột biến mới (A17):** VS-GHEP-TV-TRUOC, VS-GHEP-MAT-DIEM, VS-GHEP-LO-MA, BV-GHEP-CO, VS-GHEP-KHONG-MA, BV-MK-VAO-TK, VS-MK-CHU-THUA, VS-MK-CHU-LUON,
  VS-MK-TRA-LAI-0, VS-MK-AN-TRA-LAI, VS-CO-SAU-PIN, VS-CO-KHONG-PIN, BV-CO-CHOT, VS-PIN-FALSE, BV-CO-NUT. Toàn bộ: **54 đột biến · BẮT 54** (đối chứng 68 xanh).
- **Soát:** ba vòng `/ra-soat` đã dùng hết (LUAT §6.5) — phần vòng này (chữ màn khách + ca khoá, không đổi đường tiền) không gọi agent soát nữa;
  SOÁT LẦN CUỐI: chat soát thay.

## Ảnh để chủ quán chốt
Chụp bằng `node viec/TIEN-THUA-2/chup_man_khach.js` — máy chủ THẬT + `client/dist` vừa dựng, kho tạm; trình duyệt thật mở `/man-khach`, gõ mã ghép, quầy thu
một ly 60.000đ khách đưa 100.000đ rồi chụp trong 8 giây "Cảm ơn" (máy tính bảng ngang 1280 × 800). Không giả mạng.
1. `viec/TIEN-THUA-2/anh/cam_on_thanh_vien_bam_nut.png` — khách có tài khoản, bấm "không đủ tiền trả lại": "Đã nhận 60.000đ · Khách đưa 100.000đ ·
   Tiền trả lại 40.000đ đã vào tài khoản · ★ Đã cộng 60 điểm vào tài khoản".
2. `viec/TIEN-THUA-2/anh/cam_on_khach_le_bam_nut.png` — khách lẻ, bấm nút: "Đã nhận 60.000đ · Khách đưa 100.000đ · Tiền trả lại 40.000đ — nhập mã trên
   bill trong App trước 21:51 31/12" (không mã trên màn — mã chỉ trên bill, như MANKHACH-3).
3. `viec/TIEN-THUA-2/anh/cam_on_khach_le_thuong_doi_chung.png` — đối chứng, khách lẻ KHÔNG bấm nút: "Trả lại 40.000đ" + mã nhận điểm (y như MANKHACH-3).
Chủ quán chốt: (a) chữ hai dòng "Tiền trả lại …" ở ảnh 1 và 2; (b) bỏ dòng "Trả lại 0đ" khi khách để lại tiền (máy đề xuất bỏ — đã làm vậy).

## Phát hiện
- (vòng sau ghép, soát v3 lỗi 5) Phép bộ kiểm mới "kh/nhap-ma-bill: tiền trả lại chỉ cộng khi UPDATE … đổi đúng 1 dòng" chỉ kiểm mẫu ĐÚNG có mặt, không bắt
  một `ghiVi` tiền trả lại thứ hai ngoài cổng — ca T6c của bài thử bắt đường đó. Máy KHÔNG sửa chú thích bộ kiểm (CLAUDE.md §6: chỉ được THÊM phép).
- (vòng sau ghép) Màn khách lúc ĐANG thu (trước khi nhân viên bấm nút) vẫn hiện "Trả lại 40.000đ" như mọi đơn — nút bấm sau đó, máy chủ mới biết; màn
  "Cảm ơn" mới đổi chữ. Không sai tiền.
- Giả lập quầy (`cong_cu/gia_lap/`, ngoài Phạm vi) không gửi cờ tiền trả lại → không phủ tính năng mới; đề xuất thêm kịch bản ở việc sau.
- Bước nâng cấp số `104` (100–103 đã có trên main lúc làm) — chat kiểm không trùng nhánh song song khi gộp (người gác chặn `git ls-remote`).
- Cửa cũ `/signup-codes/claim` không đổi (không nhận tiền trả lại — chỉ cửa `/api/kh/nhap-ma-bill` nhận); App bản cũ dùng cửa đó thì khách không nhận
  được tiền trả lại qua cửa cũ.
- Hoàn một phần (`/pos/hoan`) đóng tiền trả lại đang chờ (cho → huy) dù số hoàn nhỏ — tiền đó ở lại két và hiện ở dòng "đã đóng" của Đối soát. Chủ quán
  muốn khác (vd chỉ đóng khi hoàn quá phần hàng) thì mở việc sau.
- `giuCho.js` bỏ qua cờ im lặng khi cách trả không phải tiền mặt (kế hoạch ghi KHONG_AP) — quầy chỉ hiện nút ở màn tiền mặt nên không có luồng thật đi qua;
  `xetTienThoi` vẫn trả KHONG_AP ở đường POST /orders (ca A4).
- `hetHanMaDon`: đơn bấm nút dùng hạn của đơn cho cả điểm (chủ quán 12:55). Nếu chủ quán đặt hạn ngày (1 ngày) NGẮN hơn hạn giờ điểm (vd 48 giờ) thì điểm
  của đơn bấm nút hết sớm hơn đơn thường. Mặc định 7 ngày ≫ 24 giờ nên hôm nay không xảy ra.
- `duyệt hoàn cũ` (`refunds.js`) và `đổi cách trả` (`don-mo-rong.js`) không đi qua đơn bấm nút (đọc code: chỉ đơn số dư / chỉ CK → TM) — không thêm ca.
- Commit `95c6c213` ghi "29 đột biến" — thật ra 28 lúc đó (nay 35). Không sửa lịch sử.
- Người gác chặn mọi công cụ memory (CC-LA) — phiên không đọc / ghi được bộ nhớ.
- (soát v2) Bản mẫu `ban_mau_pos/` (ngoài Phạm vi, bản vẽ đã chốt) chưa có nút "Không đủ tiền trả lại" — chủ quán đã duyệt nút (Q7); chat cập nhật bản
  mẫu `DAC_TA.md` ("Thu tiền mặt = 2 chạm" + nút phụ 2 chạm) ở việc sau.
- (soát v2) `BanHangMoi.jsx` tờ dự phòng (khi đọc lại đơn hỏng) không có dòng "khách để lại" — màn kết thúc thiếu dòng đó trong lúc mạng hỏng; quầy
  không tự tính tiền nên không thêm; hoá đơn tải lại bằng id vẫn đúng.
- (soát v2) Trần ở quầy đọc `Number(caiDatHoaDon.tien_thoi_tran) || 0`, máy chủ dùng `chuanTran` + mặc định: dòng Cài đặt mất / hỏng thì nút mờ trong
  khi máy chủ vẫn nhận 50.000 (bước `104` seed nên hôm nay không xảy ra). Gọn hơn: GET /settings trả sẵn số đã chuẩn hoá — việc sau.
- (soát v2) Sau hoàn có duyệt một phần, phần X không hoàn ở lại két nhưng Đối soát gộp vào dòng "đã đóng" — chủ quán muốn thấy riêng "quán giữ" thì mở việc.
- (soát v2) POST /orders thẳng (không qua phiên) có dung sai |tổng tiền − tổng đơn| ≤ 1đ có sẵn → X có thể dư 1đ; quầy luôn đi phiên (máy chủ tính
  `con_lai`) nên không gặp.
- (soát v3) Lịch sử đơn `client/src/pages/Orders.jsx` (ngoài Phạm vi): cột "Tiền mặt" = cash_amount + lam_tron → đơn bấm nút hiện 60.000 trong khi két
  nhận 100.000; không chỗ nào ghi 40.000 khách để lại. Việc sau (thêm dòng "khách để lại").
- (soát v3) Bill khách lẻ: dòng "Tiền trả lại +40.000đ …" và ô "MÃ NHẬN TIỀN THỪA +40.000đ" — cùng khoản tiền, hai tên (chủ quán 12:55 chỉ thay chữ
  "thối"). Chat hỏi nếu muốn đồng nhất.
- (soát v3) Xoá đơn khách TK ('vao_vi') / khách lẻ đã nhận: X ở lại ví trong khi đơn và khoản két mất (đúng kế hoạch "để nguyên như tiền lẻ"); X tới
  200.000đ lớn hơn tiền lẻ nhiều — chat có thể hỏi lại.
- (soát v3) `giuCho.js` MA_KHONG_KHOA cho 3 mã TIEN_THOI + ca T3c: quầy luôn huỷ phiên khi chốt hỏng (`tinh.js` xuLyThuHong) nên hôm nay không luồng thật
  nào dùng; giữ (không sai tiền), có thể gọn ở việc sau.
- (soát bảo mật) Nhân viên đăng nhập bất kỳ có thể nhập "khách đưa" khống để cộng tới trần (50.000đ) vào ví một SĐT — két hụt đúng X và lần ra theo
  người tạo đơn (Đối soát), như rút tiền mặt; chủ quán muốn siết (vd quản lý xác nhận khi X lớn) thì mở việc.
- (sửa theo soát v3 lỗi 2) In lại bill khách lẻ sau khi đã nhận / hết hạn / đã đóng: tờ KHÔNG còn dòng nào về X (`client/src/utils/hoaDon.js:293`
  chỉ in dòng `tien_thoi` khi trạng thái 'cho' VÀ `ma_nhan_diem.tien_thoi > 0`; máy chủ `server/routes/hoaDon.js:99` chỉ trả số đó khi 'cho' + completed
  + còn hạn) — chỉ còn "Khách đưa 100.000đ / Trả lại 0đ" không giải thích. Không sai tiền. Chủ quán muốn có dòng trạng thái thì mở việc sau.
  (Khách có tài khoản: dòng "Tiền trả lại vào ví" vẫn in khi in lại — `hoaDon.js:289`.)

## Bài thử cũ sửa
- (không) — `thu_TANGTAY1.js` N5d là bài sửa thường (luật 6.8: đỏ trên gốc PHIEN_BAN 66, xanh trên v67), ghi ở `bang_chung_do.txt`.

## Kết quả chạy (LUAT §6.3) — vòng sau ghép main MANKHACH-3
- `node cong_cu/thu_TIENTHUA2.js`: **68 đạt · 0 hỏng**. Trên main e054d938 (chưa có việc này): 11 đạt · 57 hỏng (SỐ CA 68).
- `python3 viec/TIEN-THUA-2/dot_bien.py`: đối chứng 68 xanh · **54 đột biến · BẮT 54 · SỐNG 0 · HỎNG 0 · LẠC 0**.
- `node kiem_tra_truoc_khi_giao.js --day-du` (HEAD 87ad7722, code như HEAD cuối): **PASS 258 · FAIL 0 · CẢNH BÁO 3** — dist khớp src; thu_KHOPTIEN1 / 2,
  thu_MANKHACH3, thu_TIENTHUA2 xanh. CẢNH BÁO: ba dòng `!` — `packages.js:201` route GET có lệnh ghi; chú thích trỏ số dòng cứng 6 > 5 (server/kho/tinh.js, thu_P20, thu_P26c ×3, thu_THONGBAOKM2 —
  không file nào của việc này); `thu_gia_lap.js` gần hạn 109–111 s > 80 % của 120 s (BÁO CHỦ QUÁN — máy không nới hạn; việc này không đổi giả lập).
  Chạy 4 lần trên cùng code: 3 lần FAIL 0 (gồm lần trong cổng), 1 lần PASS 257 · FAIL 1 — lần đó chỉ lọc dòng `!` nên KHÔNG biết phép nào đỏ
  (nghi bài chạy thật quá hạn khi máy bận — CHƯA KIỂM, ghi ở báo cáo).
- `bash ban_mau_pos/chay_thu.sh`: **444 đạt · 0 hỏng**.
- `node tu_chay/cong.js chay . e054d938 HEAD viec/TIEN-THUA-2` (HEAD 4f632b8d): **✓ CỔNG CHẠY ĐẠT**.
- (Vòng trước: cổng đỏ 1 lý do A13 vì C1 — nay hết, chat đã xếp trường vào bang_noi.js.)

## Báo cáo
```
VIỆC:        TIEN-THUA-2 — quầy không đủ tiền trả lại: khách để lại vào ví (có tài khoản) / nhận qua mã bill 7 ngày (khách lẻ), trần 50.000đ
ĐÃ SỬA:      server/nang_cap/105_tien_thoi.js (mới) — 3 cột pos_orders + seed 2 khoá Cài đặt
             server/utils/tienThoi.js (mới) — tên khoá, khoảng, xetTienThoi (máy chủ tự tính X, trần, KHONG_AP / KHONG_CO / VUOT_TRAN), hạn
             server/routes/orders.js — cờ giu_tien_thoi: không làm tròn, X vào ví / mã bill trong cùng giao dịch, mã null → rollback; huyPhanTien
             server/utils/giuCho.js, routes/thanh-toan.js — cờ chỉ từ lệnh chốt (ghi đè cờ lén trong thân phiên)
             server/routes/kh/nhapMaBill.js — cổng 'cho'→'da_nhan' + changes === 1 → ghiVi; hạn theo đơn (maBill.js hetHanMaDon / conHanMaDon)
             server/routes/signup-codes.js, routes/hoaDon.js, utils/lichSuVi.js — hạn / bill / chữ ví App
             server/utils/manKhach.js dungCamOn — so_tien chính xác, tien_thoi_vao_tk, cờ tien_thua_tra_lai (chỗ ghép MK3 giữ như chat gộp)
             server/utils/doiSoat.js, donThu.js, tienDaTra.js, hoan/duLieu.js — két + Đối soát khép kín (vào ví · chờ · đã nhận · hết hạn · đã đóng)
             server/routes/settings.js — tien_thoi_* chỉ chủ quán (duocLam CHI_CHU), ngoài khoảng 400
             client/src/pages/BanHang/{ThuTien,BanHangMoi,ManKetThuc,tinh}, utils/hoaDon.js, components/DoiSoat.jsx, pages/CaiDat/TienThoi.jsx,
             pages/Settings.jsx, pages/ManKhach/ManThu.jsx (ManCamOn "Tiền trả lại …") — client/dist dựng lại (index-DTpKPqRd.js)
             cong_cu/khop/bang_noi.js (+ tien_thua_tra_lai CO); HOP_DONG_API_KH.md v67; kiem_tra_truoc_khi_giao.js THÊM 1 phép; thu_TANGTAY1.js N5d 66 → 67
BÀI THỬ:     cong_cu/thu_TIENTHUA2.js 68 ca — trên main e054d938 (chưa vá) → ĐỎ 57 ca; 11 ca xanh = 10 ca K5 cũ + U3 (K5) — bang_chung_do.txt;
             sau vá → XANH 68/68. Ca mới vòng này: G2 / U1 / U2 đỏ trên bản ghép 6cdf6de1; A10b / G1 / G3 / U3 là ca khoá → 15 đột biến BẮT. Tổng 54/54.
ĐÃ RÀ K4:    grep "tien_le_trang_thai" server/ → mọi chỗ tiền lẻ làm tròn có nhánh tien_thoi song song; grep "hoiPinMoi(\|chayPhien(" BanHangMoi → 5 + 2
             lời gọi, đều mang cờ (A10b khoá cả chỗ đọc sau PIN, thu không PIN, lệnh chốt, nút ThuTien); grep "dungCamOn" → 1 định nghĩa, 1 chỗ gọi
             (trangThai) + bài thử; grep "tien_thoi_vao_tk\|tien_thua_tra_lai" → manKhach.js, ManThu.jsx, bang_noi.js, bài thử. GIỮ NGUYÊN (có ca): đơn
             không bấm nút (K5a/K5a2/K5b/K5c), cờ lén (T9), khách lẻ đơn thường ở màn Cảm ơn (G3, U3, ảnh 3), App KH — chỉ /api/kh đã khai ở v67.
CHƯA KIỂM:   (1) chưa bấm thật trên điện thoại: 2 chạm, PIN sai → nhập lại, in bill (A10b chỉ soi chữ JSX); màn khách CHỈ chụp trong trình duyệt máy mây;
             (2) donThu.js tienMatTheoNgay (chặn xoá đơn thử khi két đổi) không có ca; (3) giả lập quầy không gửi cờ; (4) Turso / production;
             (5) bản nguyên văn soát vòng 1 mất khi rút gọn ngữ cảnh (chỉ có tóm tắt); (6) phần vòng này (ManThu + ca khoá) không qua agent soát độc lập —
             ba vòng đã dùng hết, chat soát thay; (7) một lần --day-du ra FAIL 1 không rõ phép (3 lần khác FAIL 0) — thất thường, chưa truy được;
             (8) không làm phần tuỳ chọn C3 "cờ mất thành lỗi hiện ra" (đổi hành vi — chưa ai duyệt).
GIT:         4f632b8d TIEN-THUA-2: hồ sơ vòng sau ghép main — tên đột biến (A17), ảnh để chủ quán chốt, bằng chứng đỏ 68 ca / 54 đột biến
             87ad7722 TIEN-THUA-2: 3 ảnh màn khách Cảm ơn thật để chủ quán chốt
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 3 · BỎ 0 — chi tiết ở ## Bài học
```

Thao tác chủ quán thử tay trên điện thoại / máy tính bảng (LUAT §6.4), sau khi gộp:
1. Bán 1 ly cho khách lẻ, Tiền mặt, tổng 60.000 khách đưa 100.000 → bấm "Không đủ tiền trả lại · khách để lại 40.000đ" → chạm lần nữa "Khách đồng ý?" →
   bill in ô mã + dòng "Tiền trả lại +40.000đ — nhập mã bill trong App trước …"; màn khách hiện "Tiền trả lại 40.000đ — nhập mã trên bill…".
2. Khách có tài khoản: làm như trên → bill ghi "Tiền trả lại vào ví +40.000đ" + số dư ví; màn khách hiện "Tiền trả lại 40.000đ đã vào tài khoản".
3. Cài đặt (đăng nhập chủ quán) → Điểm & quà → thẻ "Quà khách mới" → khung "Không đủ tiền trả lại" ở đầu: đổi trần / số ngày → bán đơn mới thấy số mới.

## Bài học
Nguồn: lỗi agent soát bắt (3 vòng + soát bảo mật), bài đỏ bất ngờ, lệnh người gác chặn (B-BIMAT-CHU: bài thử / script có chữ SECRET → commit trước khi
chạy; B-PHANTICH / B-TENCHU khi nối lệnh; B-DICHCHU đích ghi qua biến; B-MANOI chặn đọc nhật ký phiên; G0-NGOAI ghi nhầm ngoài nháp; CC-LA chặn memory và
WrapUp; SED-I; GIT-KEO pull thiếu --no-rebase).

KHOÁ (đã làm trong Phạm vi):
1. Ma trận huỷ / hoàn / đơn thử × trạng thái tiền (cho · vao_vi · da_nhan) — mỗi ô "để nguyên" cũng một ca + đột biến (T13g + VS-HUY-DA-NHAN).
2. Cờ ý định giao diện khoá TRỌN chuỗi nút → thu → (PIN) → chayPhien → lệnh chốt, mỗi mắt xích một đột biến (A10b + 5 đột biến — 4 cái người soát v3
   dựng SỐNG với A10 cũ nay BẮT).
3. Phép bộ kiểm thường trực cho cổng nhận tiền trả lại ('cho' + changes === 1 → ghiVi), cùng khuôn tiền thừa làm tròn.
4. Chỗ ghép hai việc (dungCamOn MK3 × TT2): mỗi nhánh của hàm ghép một ca + đột biến đưa lại ĐÚNG kiểu ghép sai có thể xảy ra (thứ tự nhánh, return sớm,
   rơi xuống mã) — G1–G3 + 5 đột biến; màn khách vẽ THẬT từ đúng dữ liệu máy chủ (U1–U3), không từ dữ liệu tự bịa.

NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi, chat duyệt):
1. K4 — thêm trường "ý định" đổi nghĩa tiền vào trạng thái giao diện → grep MỌI chỗ sinh / dựng lại / đọc / gửi; hàm dựng kiểu `({ ...moi })` làm rơi trường
   im lặng. Cờ mất nên thành LỖI hiện ra, không lặng lẽ thành luồng thường (soát v2 lỗi 1, v3 lỗi 1).
2. K3 — ca soi chữ "có tên biến X" không phải ca "giữ X": loại literal false, phủ cả chỗ ĐỌC, mỗi mắt xích một đột biến (A10: 4/5 đột biến sống).
3. K1 — chữ người thấy do hàm dựng lại theo loại (`lichSuVi.phanLoai`, `hoaDon.js` dòng in) → hồ sơ / Phát hiện về chữ in / hiển thị phải trích file:dòng
   hàm dựng, không chép câu ghi lúc ghi (soát v1 lỗi 2, v3 lỗi 2).

BỎ: 0.

### (hồ sơ vòng trước) Kết quả chạy
- `node cong_cu/thu_TIENTHUA2.js`: **61 đạt · 0 hỏng** (HEAD 1321d536 trở đi — code không đổi sau đó). Trên gốc: 10 đạt · 51 hỏng (SỐ CA 61).
- `python3 viec/TIEN-THUA-2/dot_bien.py`: đối chứng 61 xanh · **39 đột biến · BẮT 39 · SỐNG 0**.
- `node kiem_tra_truoc_khi_giao.js --day-du` (HEAD 49a831a8, code như HEAD cuối): **PASS 255 · FAIL 2 · CẢNH BÁO 2** — dist khớp src; hai FAIL là
  `thu_KHOPTIEN1.js` / `thu_KHOPTIEN2.js` "Trường chưa xếp tien_thoi*" (`cong_cu/khop/bang_noi.js` ngoài Phạm vi — Câu hỏi C1).
- `bash ban_mau_pos/chay_thu.sh`: 432 đạt · 0 hỏng (lượt trước; người soát vòng 2 chạy lại cùng số).
- `node tu_chay/cong.js chay`: xem mục "Cổng" dưới.

### (hồ sơ vòng trước) Cổng, HEAD 3a05203a
- Lần 1 mốc `87769d32^` (gồm cả commit gộp main của chat `aea885de6`): ĐỎ 29 lý do — A20 dòng "SOÁT BẢO MẬT" sai dạng (đã sửa), A16 26 dòng `SỐ CA`
  (2 của việc này sai dạng — đã sửa; 24 là bài thử phần main gộp vào, không thuộc việc này), A13, A11 thu_KHOPTIEN2 (C1).
- Lần 2 mốc `aea885de6` (chỉ phần của việc này): **CỔNG ĐỎ — 1 lý do: A13** `--day-du` đỏ vì đúng 2 bài thu_KHOPTIEN1/2 "Trường chưa xếp tien_thoi*"
  (`cong_cu/khop/bang_noi.js` ngoài Phạm vi — Câu hỏi C1). Mọi phép khác của cổng xanh. Chat chạy lại cổng với mốc mình chọn khi gộp.

### (hồ sơ vòng trước) Báo cáo
```
VIỆC:        TIEN-THUA-2 — quầy không đủ tiền trả lại: khách để lại vào ví (có tài khoản) / nhận qua mã bill 7 ngày (khách lẻ), trần 50.000đ
ĐÃ SỬA:      server/nang_cap/105_tien_thoi.js (mới) — 3 cột pos_orders + seed 2 khoá Cài đặt
             server/utils/tienThoi.js (mới) — tên khoá, khoảng, xetTienThoi (máy chủ tự tính X, trần, KHONG_AP / KHONG_CO / VUOT_TRAN), hạn
             server/routes/orders.js — cờ giu_tien_thoi: không làm tròn, X vào ví / mã bill trong cùng giao dịch, mã null → rollback; huyPhanTien
             server/utils/giuCho.js, routes/thanh-toan.js — cờ chỉ từ lệnh chốt (ghi đè cờ lén trong thân phiên)
             server/routes/kh/nhapMaBill.js — cổng 'cho'→'da_nhan' + changes === 1 → ghiVi; hạn theo đơn (maBill.js hetHanMaDon / conHanMaDon)
             server/routes/signup-codes.js, routes/hoaDon.js, utils/manKhach.js, utils/lichSuVi.js — hạn / bill / màn Cảm ơn / chữ ví App
             server/utils/doiSoat.js, donThu.js, tienDaTra.js, hoan/duLieu.js — két + Đối soát khép kín (vào ví · chờ · đã nhận · hết hạn · đã đóng), huỷ / hoàn / đơn thử
             server/routes/settings.js — tien_thoi_* chỉ chủ quán (duocLam CHI_CHU), ngoài khoảng 400
             client/src/pages/BanHang/{ThuTien,BanHangMoi,ManKetThuc,tinh}.jsx|js, utils/hoaDon.js, components/DoiSoat.jsx, pages/CaiDat/TienThoi.jsx,
             pages/Settings.jsx — nút 2 chạm, giữ cờ qua PIN, bill, Đối soát, thẻ Cài đặt; client/dist dựng lại (index-CEdKutL6.js)
             HOP_DONG_API_KH.md v67; kiem_tra_truoc_khi_giao.js THÊM 1 phép; cong_cu/thu_TANGTAY1.js N5d 66 → 67
BÀI THỬ:     cong_cu/thu_TIENTHUA2.js 61 ca — chạy trên bản chưa vá (git archive 300a04ae) → ĐỎ 51 ca (A1–A10, T1–T18, T4b, T7c… — bang_chung_do.txt);
             10 ca xanh trên gốc đều là ca "phải KHÔNG đổi" (K5); sau khi vá → XANH 61/61. Đột biến 39/39 BẮT (đối chứng xanh).
ĐÃ RÀ K4:    grep "tien_le_trang_thai" server/ → mọi chỗ đọc / ghi tiền lẻ làm tròn đã có nhánh tien_thoi song song (orders huỷ/xoá, hoan/duLieu,
             tienDaTra, doiSoat két + đơn thử, donThu, nhapMaBill, hoaDon, manKhach); grep "hoiPinMoi(" BanHangMoi → 5 chỗ, đều giữ cờ;
             grep "conHanMa\|hetHanMa" → đổi đủ sang *MaDon (trừ /signup-codes/claim cố ý giữ luật cũ). Vùng ảnh hưởng + phần PHẢI GIỮ NGUYÊN: mục
             "Ảnh hưởng" trên; đơn không bấm nút y cũ (K5a/K5a2/K5b/K5c), cờ lén không tác dụng (T9).
CHƯA KIỂM:   (1) thu_KHOPTIEN1/2 đỏ — cong_cu/khop/bang_noi.js ngoài Phạm vi (C1) → npm test / --day-du / cổng CHƯA xanh;
             (2) khoá giao diện chỉ soi chữ JSX: chuỗi cờ đọc sau PIN / thu không PIN / thân lệnh chốt chưa có khoá (C3, soát v3 lỗi 1 NẶNG — code đúng);
             (3) chưa bấm thật trên điện thoại: 2 chạm, PIN sai → nhập lại, in bill; (4) ManThu.jsx chờ MANKHACH-3 (C2);
             (5) donThu.js tienMatTheoNgay (chặn xoá đơn thử khi két đổi) không có ca; (6) giả lập quầy không gửi cờ; (7) Turso / production;
             (8) bản nguyên văn soát vòng 1 mất khi rút gọn ngữ cảnh (chỉ có tóm tắt).
GIT:         8641c30f TIEN-THUA-2: kết quả chạy, cổng, báo cáo 7 mục, bài học
             3a05203a TIEN-THUA-2: dòng SOÁT BẢO MẬT đúng dạng, SỐ CA kèm đường dẫn (cổng A20 / A16)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 3 · BỎ 0 — chi tiết ở ### (hồ sơ vòng trước) Bài học
```

Thao tác chủ quán thử tay trên điện thoại (LUAT §6.4), sau khi gộp:
1. Bán 1 ly cho khách lẻ, chọn Tiền mặt, gõ khách đưa lớn hơn tổng (vd tổng 60.000, đưa 100.000) → bấm "Không đủ tiền trả lại · khách để lại 40.000đ"
   → chạm lần nữa "Khách đồng ý?" → bill in ô mã + dòng "Tiền trả lại +40.000đ — nhập mã bill trong App trước …".
2. Khách có tài khoản: làm như trên → màn kết thúc / bill ghi "Tiền trả lại vào ví +40.000đ" + số dư ví.
3. Cài đặt (đăng nhập chủ quán) → Điểm & quà → thẻ "Quà khách mới" → khung "Không đủ tiền trả lại" ở đầu: đổi trần / số ngày → bán đơn mới thấy theo số mới.

### (hồ sơ vòng trước) Bài học
Nguồn: lỗi agent soát bắt (3 vòng + soát bảo mật), bài đỏ bất ngờ, lệnh người gác chặn (B-BIMAT-CHU vì bài thử có chữ SECRET → phải commit trước khi
chạy; B-PHANTICH / B-TENCHU khi nối lệnh; B-MANOI chặn đọc nhật ký phiên; G5-NGOAIPV chặn bang_noi.js; CC-LA chặn memory; SED-I; GIT-LENH ls-remote).

KHOÁ (đã làm trong Phạm vi):
1. Ma trận huỷ / hoàn / đơn thử × trạng thái tiền (cho · vao_vi · da_nhan) — mỗi ô "để nguyên" cũng một ca + đột biến (T13g + VS-HUY-DA-NHAN).
2. Mọi chỗ dựng lại trạng thái hỏi PIN giữ cờ (A10 + VS-PIN-CO) — CHƯA đủ chuỗi (C3).
3. Phép bộ kiểm thường trực cho cổng nhận tiền trả lại ('cho' + changes === 1 → ghiVi), cùng khuôn tiền thừa làm tròn.

NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi, chat duyệt):
1. K4 — thêm trường "ý định" đổi nghĩa tiền vào trạng thái giao diện → grep MỌI chỗ sinh / dựng lại / đọc / gửi; hàm dựng kiểu `({ ...moi })` làm rơi trường
   im lặng. Cờ mất phải thành LỖI hiện ra, không lặng lẽ thành luồng thường (soát v2 lỗi 1, v3 lỗi 1).
2. K3 — ca soi chữ "có tên biến X" không phải ca "giữ X": loại literal false, phủ cả chỗ ĐỌC, mỗi mắt xích một đột biến (A10: 4/5 đột biến sống).
3. K1 — chữ người thấy do hàm dựng lại theo loại (`lichSuVi.phanLoai`) → hợp đồng / Phát hiện về chữ in / hiển thị phải trích file:dòng hàm dựng, không
   chép câu ghi_chu lúc ghi (soát v1 lỗi 2, v3 lỗi 2).

BỎ: 0.



## Chat ghép main 13891941b + HEAD ĐÃ KIỂM: 872f4b9e4 (25.12.2026) — chủ quán chốt ảnh J (25.12 08:19 "các ý khác ok")
Ghép main 13891941b (SUA-TIEN-1, KHOA-KH-1, CT-1b, BAN-SAO-1, KHO-IN-2). Xung đột Ý NGHĨA đã gỡ:
- `server/utils/doiSoat.js` cauDongTienSo (công thức két CHUNG của SUA-TIEN-1, donThu.js dùng lại): tiền mặt đơn = cash_amount + lam_tron + **tien_thoi**; `donThu.js` lấy bản main.
  Mảng tham số câu Đối soát: 18 cặp (thêm `ct` của CT-1b) + lt + 5 dòng tt_* + qt.
- `server/routes/orders.js` INSERT đơn: thêm cả `giam_ct` (CT-1b) và 3 cột tiền trả lại (44 cột = 44 giá trị).
- `server/routes/hoaDon.js`: giữ cả khối `chuong_trinh` (CT-1b) và `tien_thoi`.
- Hợp đồng `/api/kh` → **v70** (nay **v71** — chat ghép main 446a6a5c6, KH-THEM-TT-1 lấy v70) (v67 SUA-TIEN-1, v68 KHOA-KH-1, v69 CT-1b); 6 bài khoá số phiên bản → 70 (chạy thật trên gốc: đỏ đúng ca, bằng chứng ở bang_chung_do.txt).
- Bước nâng cấp `104_tien_thoi.js` → **`105_tien_thoi.js`** (KHOA-KH-1 đã lấy 104 trên máy thật).
Sau ghép: TIENTHUA2 68/0 · CT1b 132/0 · SUATIEN1 58/0 · KHOPTIEN1 106/0 · KHOPTIEN2 109/0 · KHOAKH1 99/0 · HOPDONG_KH 225/0 · MANKHACH3 72/0 · DIEMHESO2 43 · DIEMHESO3 93 ·
GIOVANG1 67 · LOINHO1 46 · TANGTAY1 57. `npm test` trên 872f4b9e4: PASS 250 · FAIL 2 — thu_NDAPI1 (môi trường máy chat) + thu_DONHOP1 D5 (vẽ 800px khi máy nặng; chạy riêng
3/3 lần 46/0 — chập chờn theo tải, không do ghép; CHƯA KIỂM nguyên nhân). Soát độc lập phần ghép: đang chạy (chat ghi kết quả khi về).

### Đột biến sau ghép (chat chạy thật, 25.12) — `python3 viec/TIEN-THUA-2/dot_bien.py` trên HEAD bản ghép
Đối chứng xanh (68 · 0). Lần chạy trọn: 54 đột biến · BẮT 53 · HỎNG 1 (BV-KET: neo cũ không khớp vì két nay ở cauDongTienSo) → chat sửa neo BV-KET theo công thức
két chung, chạy lại riêng: BẮT (✗ T7 két hôm nay). Tổng: **54/54 BẮT**. Tên: BV-TRAN, VS-TRAN-BANG, BV-KHONG-CO, BV-KHONG-AP, VS-KHOANG, VS-HAN-7, BV-KHONG-TRON, BV-TU-TINH, BV-VAO-VI, BV-GHI-DE-CO, VS-DUA-MAC-DINH, BV-MA-KHONG-KHOA, BV-CONG-CHOT-TRON, BV-CONG-NHAP, VS-CHANGES, VS-DIEM-7, VS-HAN-MA-DON, BV-BILL-TIEN-THOI, BV-KET, VS-DS-CHO-HET, BV-HUY-THOI, BV-HOAN-THOI, BV-HOAN-DUYET, BV-CHI-CHU, BV-CAI-DAT-KHOANG, BV-CAM-ON, VS-NUT-TRAN, BV-SO-DU-THOI, BV-ROLLBACK-MA, VS-HAN-NHAN-DIEM, BV-VI-CHU, VS-DS-DONG, BV-DON-THU-TM, VS-CHU-THOI, VS-THE-KHOANG, VS-PIN-CO, VS-HUY-DA-NHAN, BV-KHONG-AP-NOI, VS-CAM-ON-SO, VS-GHEP-TV-TRUOC, VS-GHEP-MAT-DIEM, VS-GHEP-LO-MA, BV-GHEP-CO, VS-GHEP-KHONG-MA, BV-MK-VAO-TK, VS-MK-CHU-THUA, VS-MK-CHU-LUON, VS-MK-TRA-LAI-0, VS-MK-AN-TRA-LAI, VS-CO-SAU-PIN, VS-CO-KHONG-PIN, BV-CO-CHOT, VS-PIN-FALSE, BV-CO-NUT.

## Vòng ô "Tiền mặt" Báo cáo (chủ quán "BC: A+B" 25.12 20:54) — `/lam-viec TIEN-THUA-2 tiep` (25.12.2026)
Bước 1 — đối chiếu: nhánh `viec/TIEN-THUA-2`; cây sạch; HEAD 666a50a = FETCH_HEAD 666a50a (bằng nhau, không kéo). `git log --oneline -3`:
```
666a50a PHIEU: TIEN-THUA-2 — chủ quán chốt ô Tiền mặt A+B (25.12), hợp đồng v71 sau ghép main 446a6a5c6
66dcbf9 Ghép main 446a6a5c6 (KH-THEM-TT-1 v70) vào viec/TIEN-THUA-2 — hợp đồng v70 → v71, ghim lại 6 bài khoá số phiên bản (chat POS bàn 53)
446a6a5 Merge pull request #270 from pos-tuquyduong/viec/KH-THEM-TT-1
```
Kho nông (`git rev-parse --is-shallow-repository` = true) → `git fetch -q --unshallow origin viec/TIEN-THUA-2` (phiếu 24.12 cho phép; chỉ tải lịch sử, không đổi file).

### Ảnh hưởng (LUAT §9.1) — grep `cash_revenue|COT_CACH_TRA|TheCachTra|total_cash` (server, client/src, cong_cu)
- ĐỔI: `server/routes/reports.js` `COT_CACH_TRA` (dùng chung `/daily` + `/sales`): cột `cash` + `COALESCE(tien_thoi, 0)`; thêm cột `tien_thoi` (`tien_thoi_revenue` /
  `tien_thoi` / `total_tien_thoi`; kỳ chỉ có hoàn được điền 0 qua cùng danh sách). `client/src/pages/Reports.jsx` `TheCachTra` (chỗ vẽ DUY NHẤT — `<TheCachTra` trong `Reports()`; số dòng kiểm lại ở báo cáo).
- PHẢI GIỮ NGUYÊN: doanh thu (`SUM(total)`), `thuc_thu` (= `doiSoat.soSach`, đã tính két có tien_thoi), số đơn, hoàn trả, đơn không bấm nút (tien_thoi NULL → 0):
  BC5 + UI2 + thu_SUATIEN1 58/0 + thu_KHOPTIEN1 106/0 + thu_KHOPTIEN2 109/0 (đơn bộ khớp không bấm nút). Bộ khớp đọc `cash_revenue` (`cong_cu/khop/doc_noi.js:64`,
  `bang_noi.js` BC) — số không đổi; trường mới `tien_thoi_revenue` xếp SUY (luật 6.7). thu_NAP1 / GIAO3 / KENH1a đọc `cash_revenue` của đơn không tiền để lại → không đổi
  (xanh trong `npm test`).
- Không cửa `/api/kh`, không bảng / cột / bước nâng cấp mới, không khoá Cài đặt → hợp đồng giữ v71.

### Kết quả chạy
- `node cong_cu/thu_TIENTHUA2.js` (HEAD a82d1c6a): 76 đạt · 0 hỏng. Bằng chứng đỏ (HEAD 666a50ad 69·7; gốc 446a6a5c6 12·64) + 6 bài ghim v71 trên gốc: `bang_chung_do.txt`.
- `npm test -- --day-du` (cây đã vá, 2 lần): PASS 257 · FAIL 3 · CẢNH BÁO 2 — tên bài đỏ: `thu_BH2.js` (G1 "git log … cbbb809..HEAD" lỗi git), `thu_SAOLUUDEM1.js`
  (B3 "không đo được"), `thu_NDAPI1.js` (A2 so với gốc "cũ 0 khớp 0"). Cả ba đo LỊCH SỬ git; kho nông. Sau `git fetch --unshallow` chạy riêng: BH2 100/0 · SAOLUUDEM1 40/0 ·
  NDAPI1 90/0 → đỏ do môi trường (kho nông), không do code vòng này.
- Đột biến vòng này 7/7 BẮT (đối chứng 76 · 0). Bảng chỗ vá → đột biến:
  | chỗ vá | đột biến | ca bắt |
  |---|---|---|
  | reports.js cột `cash` + tien_thoi | BV-BC-CASH | BC1 |
  | doanh thu không cộng tien_thoi | VS-BC-DOANH-THU | BC2 |
  | reports.js cột `tien_thoi` | BV-BC-COT | BC2 |
  | Reports.jsx dòng "+ … khách để lại tiền thối" | BV-BC-DONG-TACH | UI1 |
  | Reports.jsx "gồm … bán hàng" = cash − để lại | VS-BC-BAN-HANG | UI1 |
  | Reports.jsx chỉ hiện khi > 0 (K5) | VS-BC-LUON-TACH | UI2 |
  | Reports.jsx câu công thức mới | VS-BC-CONG-THUC-CU | UI1 |

### Phát hiện (vòng này — không sửa)
- `client/src/pages/Orders.jsx:664` chi tiết đơn, dòng "Tiền mặt" = `cash_amount + lam_tron` — chưa kể tiền trả lại khách để lại (phiếu điểm 6: việc riêng sau).
- Neo đột biến `VS-CAM-ON-TIEN-THUA-VAN-MA` ở `viec/MANKHACH-3/dot_bien.py:56` (chuỗi `THUA` dòng 30 — `if (m?.tien_thua) return Object.assign(c, …)`) đã cũ sau chỗ ghép
  `dungCamOn` (`server/utils/manKhach.js`) — ngoài Phạm vi, không sửa.
- `npm test -- --day-du` đỏ 3 bài khi kho nông (BH2, SAOLUUDEM1, NDAPI1) — máy mây mở kho nông mặc định; cổng PR chạy trên kho đủ lịch sử thì không gặp.
- Đột biến TOÀN BỘ (HEAD a82d1c6a): đối chứng 76 · 0 · **61/61 BẮT** (54 cũ + 7 mới). Tên mới: BV-BC-CASH, VS-BC-DOANH-THU, BV-BC-COT, BV-BC-DONG-TACH, VS-BC-BAN-HANG,
  VS-BC-LUON-TACH, VS-BC-CONG-THUC-CU.

### Soát độc lập vòng này (`/ra-soat`, agent độc lập chỉ đọc — chép nguyên văn)
```
ĐẠT
LỖI TÌM ĐƯỢC:
 1. server/routes/reports.js:24-25 — chú thích cũ vẫn ghi "Tiền mặt + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu". Từ vòng này cột cash đã gồm tien_thoi, nên câu đó SAI khi tien_thoi > 0. Dòng 27 chỉ vá một nửa ("công thức trừ nó ra"). Chữ "total = cash + …" ở dòng 25 cũng dễ đọc nhầm: "cash" ở đó là cột cash_amount, không phải khoá cash. Tương tự client/src/pages/Reports.jsx:17 vẫn ghi "Tiền mặt = tiền thật thu", trong khi dòng 19 ghi "tiền trong két". — K1 (chú thích là khẳng định, sai thì sửa cùng dòng vá).
 2. server/routes/reports.js:26 và Reports.jsx:19 ghi "ô Tiền mặt = tiền THẬT trong két". Chỉ đúng ở mức BIỂU THỨC của từng đơn (reports.js:29 trùng doiSoat.js:151). Còn TỔNG của ô thì khác két ở những ngày có:
    - đơn huỷ: reports.js:37,55 lọc theo DT (hoan/tinh.js:40, bỏ cancelled), còn két tính `ban` của mọi đơn không phải đơn thử (doiSoat.js:157). Huỷ có lý do mà hoàn vào ví thì tiền vẫn nằm trong két nhưng ô Tiền mặt bỏ đơn đó.
    - thu nợ: két tính theo ngày thu (doiSoat.js:157-159), báo cáo theo ngày bán.
    - đơn nạp: báo cáo bỏ bằng sqlDonNap (reports.js:60).
    BC1 bằng nhau được chỉ vì ngày 24/12 không có những đơn này. Đề nghị viết lại: "cùng biểu thức tiền mặt thật của đơn như két (doiSoat cauDongTienSo)". — K1 (khẳng định quá rộng).
 3. viec/TIEN-THUA-2/trang_thai.md (mục Ảnh hưởng, chưa commit) ghi "TheCachTra … gọi ở dòng 240". Ở HEAD thật là Reports.jsx:244; 240 là số dòng của bản gốc. — K1 (số dòng trích phải kiểm lại ở commit cuối).
 4. viec/TIEN-THUA-2/THU_APPKH.md:8 vẫn chỉ App KH tới "Ghi chú v67 — số v67 TẠM". Trong HOP_DONG_API_KH.md, "Ghi chú v67" (dòng 135) là ghi chú của SUA-TIEN-1. Ghi chú của TIEN-THUA-2 nay là "Ghi chú v71" (dòng 83), PHIEN_BAN 71. Phiếu dặn sửa phiên bản cho đúng v71 trong hồ sơ của việc. Thư App KH là hồ sơ người ngoài sẽ đọc mà còn trỏ sai mục. Đầu thư ghi "chat sửa / gửi" — nếu chat sửa thì đây chỉ là việc nhắc. — K4 (sửa một câu tài liệu thì grep cả hồ sơ).
NGHI NGỜ:
 - trang_thai.md (đang sửa, chưa commit) đã ghi "Đột biến TOÀN BỘ … 61/61 BẮT", trong khi phiên chính báo dot_bien.py toàn bộ còn đang chạy nền. Phải đối chiếu với dòng TỔNG thật trước khi commit (A16, K1). Mình chỉ kiểm được 7 đột biến mới.
 - UI2 (ca K5 "màn y cũ") chỉ so hai bản vẽ MỚI với nhau, có câu cũ, và không có hai cụm "bán hàng" / "khách để lại". Nó KHÔNG khoá đúng chuỗi cũ. Bản gốc vẽ ra "Tiền mặt[30000]Chuyển khoản[0]Trừ tài khoản[0]" + CAU_CU. Một đột biến thêm chữ khác, ví dụ " · để lại 0", sẽ sống. Nên so BẰNG với chuỗi đó (K3).
 - BC5 (ca K5) đỏ trên gốc chỉ vì thiếu trường mới tien_thoi_revenue. Phần "số y cũ" (tiền mặt 103.000 = két) vốn xanh trên gốc. Không sai, bằng chứng đã ghi rõ, nhưng ca K5 đang dính chung với phép kiểm trường mới.
 - BC1/BC2 không ghim số tiền mặt viết tay (782.000). Chuỗi chứng minh đi qua T7: két = Σ(khách đưa − trả lại), rồi BC1: ô = két. Mình tự cộng: 526.503 + 499 + 254.998 = 782.000, khớp số in ra khi chạy trên gốc ([527002, 782000]).
NGHIỆM THU:    12/12 mục có bằng chứng · mục thiếu: không (Phát hiện và báo cáo 7 mục: "chưa tới")
 1. Cột cash cộng tien_thoi, thêm MỘT cột tien_thoi: reports.js:29,35, dùng chung /daily (:56) và /sales (:160, :173, :182). BC1, BC3; BV-BC-CASH, BV-BC-COT bắt.
 2. Số lớn = két; hai dòng nhỏ khi > 0; không làm ô riêng; = 0 thì y cũ; dòng làm tròn giữ nguyên: Reports.jsx:28-31. UI1, UI2, UI3.
 3. Câu công thức đổi khi > 0, doanh thu không đổi: Reports.jsx:43; reports.js:55 vẫn SUM(total). BC2, VS-BC-DOANH-THU, VS-BC-CONG-THUC-CU.
 4. Chú thích doiSoat.js:144-145 đã sửa; trang_thai 104→105 ở các dòng 22, 485, 558 (bước nâng cấp 105_tien_thoi.js có thật).
 5. Rà K4: grep cash_revenue|COT_CACH_TRA|total_cash|TheCachTra|tien_thoi_revenue:
    - server: reports.js (1 danh sách, 2 cửa) + doiSoat.js (151, 212 — đã gồm tien_thoi).
    - client/src: Reports.jsx (1 chỗ vẽ, gọi ở :244). /reports/sales không màn nào gọi (api.js:728 không có người dùng).
    - cong_cu/khop: bang_noi.js:264-267 (tien_thoi_revenue xếp SUY), doc_noi.js:64. Bộ khớp không bao giờ gửi giu_tien_thoi (đã grep).
    - bài cũ: SUATIEN1, NAP1, GIAO3, KHOPTIEN2, KENH1a — không bài nào có tien_thoi (đã grep).
    - Hiện tiền mặt theo TỪNG ĐƠN (không phải tổng theo cách trả): Orders.jsx:664 (Phát hiện, đúng phiếu điểm 6); InvoicePreview.jsx:495 và hoaDon.js:40 (bill, tiền trả lại đã có dòng riêng — khác nghĩa, không cần đổi).
    → Tổng theo cách trả: 2 chỗ đều đã cùng luật két.
 6. Orders.jsx chỉ ghi Phát hiện: có trong trang_thai (chưa commit), code không đụng.
 7. Ca thử: két so BẰNG (BC1); công thức = doanh thu (BC2, BC4); ngày không bấm nút y cũ (BC5, UI2); làm tròn và để lại cùng ngày (BC1/BC2 với k5b; UI3); đơn huỷ / thử / xoá không vào (BC4). Số viết tay đã cộng lại: 254.998 = 40.000+50.000+40.000+37.499+47.499+40.000; 526.503 = 10 đơn của ngày 24/12 (t1, t3a, t3c 49.000, t4, t12a, t12b, T8, t9, k5a, k5b); 100.000 = 60.000+40.000; 103.000 = 60.000+43.000.
 8. Đột biến: đủ 3 đột biến phiếu đòi + 4 thêm, 7/7 bắt (mình tự chạy).
 9. Phạm vi: Reports.jsx và bang_noi.js có trong mục Phạm vi (phieu.md:51,53).
 10. Ghép v71 + bằng chứng đỏ 6 bài: bang_chung_do.txt (chưa commit) có CT1b, DIEMHESO2/3, GIOVANG1, LOINHO1, TANGTAY1 đỏ đúng ca số phiên bản; HOP_DONG PHIEN_BAN 71.
 11. --day-du: đã ghi tên 3 bài đỏ (BH2, SAOLUUDEM1, NDAPI1). Chứng minh "do môi trường" bằng cách chạy riêng sau unshallow, không chạy trên bản gốc như chữ phiếu. Mình thấy đủ thuyết phục: cong.yml:39,75 lấy code PR với fetch-depth: 0.
 12. Phát hiện neo MANKHACH-3: đúng, dot_bien.py:30,56 khớp chuỗi cũ; manKhach.js nay ở :306.
CHƯA SOÁT ĐƯỢC:
 - Không chạy npm test --day-du, dot_bien.py toàn bộ, thu_KHOPTIEN1/2, NAP1, GIAO3, KENH1a (theo lệnh, đang chạy nền) — các số đó lấy theo lời phiên chính.
 - Bài đỏ ở cổng PR #269 lần trước là bài nào thì hồ sơ không nêu tên; không truy được từ đây.
 - Chưa xem màn thật trên điện thoại (cách bố trí ba dòng nhỏ dưới ô Tiền mặt).
 - Đơn hoàn có duyệt mà tiền trả lại đã đóng và đưa lại khách: ô Tiền mặt ngày bán vẫn tính 100.000, phần hoàn ra ở ngày hoàn. Hợp với luật HOAN-TIEN-2 Q13 nhưng chưa có ca soi ngày hoàn.
BÀI HỌC:
 - NGUYÊN TẮC: đổi nghĩa một cột / ô thì grep cả khối chú thích phía trên nó và mọi câu công thức cũ trong cùng file. Lần này thêm dòng mới mà để câu cũ (reports.js:24) thành sai.
 - NGUYÊN TẮC: ghi "X = két" thì nói rõ ở mức BIỂU THỨC đơn hay mức TỔNG ngày. Tổng ngày chỉ bằng nhau khi không có huỷ / thu nợ / nạp, và ca thử phải chọn ngày nói rõ điều kiện đó.
 - KHOÁ (đề xuất): ca K5 "màn y cũ" so BẰNG với chuỗi vẽ của bản gốc (lấy từ một lần chạy trên gốc), không chỉ so "không chứa X".
```
Đơn giản hoá (người soát, mục 8): `dungTheCachTra` trong `thu_TIENTHUA2.js` chép gần nguyên `thu_SUATIEN1.js:61-78` — chấp nhận ở bài thử, không bắt buộc tách.
Ghi chú phiên chính: dòng "61/61 BẮT" ghi SAU khi dot_bien.py toàn bộ đã xong (đầu ra thật: "TỔNG 61 đột biến · BẮT 61 · SỐNG 0 · HỎNG 0 · LẠC 0", có trong bang_chung_do.txt).

### Vòng sửa 1 (theo soát độc lập vòng này — ĐẠT kèm 4 lỗi nhẹ + nghi ngờ)
- Lỗi 1 + 2 (K1 chú thích): `server/routes/reports.js` khối trên `COT_CACH_TRA` — câu công thức "(Tiền mặt − tiền để lại) + … = Doanh thu", "cột đơn: total = cash_amount + …",
  "tiền mặt của MỖI ĐƠN = … CÙNG biểu thức như két; TỔNG ô chỉ bằng két ngày khi không có đơn huỷ / thu nợ / đơn nạp". `client/src/pages/Reports.jsx` chú thích
  `TheCachTra` viết lại cùng nghĩa (bỏ "tiền trong két"). Bundle dựng lại không đổi (chú thích bị bỏ) — index-DiJSG7PM.js.
- Lỗi 3: bỏ số dòng cứng 240 trong mục Ảnh hưởng (gọi `<TheCachTra` ở Reports.jsx:244 tại HEAD 422a33d5).
- Lỗi 4: `viec/TIEN-THUA-2/THU_APPKH.md` trỏ "Ghi chú v71" (HOP_DONG_API_KH.md:83), PHIEN_BAN 71.
- Nghi ngờ 1: dòng 61/61 ghi sau khi chạy xong (đầu ra thật ở bang_chung_do.txt). Nghi ngờ 2 (K3): UI2 so BẰNG chuỗi bản gốc; đột biến mới VS-BC-CHU-LA-K5 → BẮT.
  Nghi ngờ 3 (BC5 đỏ trên gốc vì thiếu trường mới): giữ — phần "số y cũ" đã có UI2 + thu_SUATIEN1 canh; ghi rõ ở bang_chung_do.txt. Nghi ngờ 4: số 782.000 đã cộng tay khớp.
- Sau sửa: thu_TIENTHUA2 76/0; đột biến nhóm Báo cáo 8/8 BẮT; tổng đột biến 62 (61 đã chạy trọn BẮT + VS-BC-CHU-LA-K5 BẮT).

### Soát bảo mật vòng Báo cáo (`/soat-bao-mat`, bước 8b — agent độc lập chỉ đọc, diff 666a50ad..9b8fded1; chép nguyên văn)
Số lỗ hổng trước lọc: 0 · sau lọc: 0 (không cần bước lọc).

## Kết quả soát bảo mật — viec/TIEN-THUA-2, vòng 666a50ad..HEAD

**Không tìm thấy lỗ hổng** (không có mục nào đạt độ tin cậy ≥ 7/10).

### Những gì đã soát
Mình đã đọc /tmp/claude-0/s/163502772210/scratchpad/diff_bm.txt, `git diff --stat 666a50ad HEAD` và đọc thẳng `server/routes/reports.js` (dòng 14, 30–39, 47, 137–200).

1. **`server/routes/reports.js`** (COT_CACH_TRA, dòng 30–39): thêm `COALESCE(tien_thoi, 0)` vào cột `cash` và thêm một cột mới là `tien_thoi`.
   - Chèn lệnh SQL (SQL injection): không có. Các biểu thức là hằng chữ viết sẵn trong code, được nối vào câu SQL qua `cotCachTra` (dòng 39). Không phần nào lấy từ dữ liệu người dùng gửi lên. `from` và `to` vẫn truyền dưới dạng tham số `?`. `dateFormat` chỉ nhận 3 giá trị đã định sẵn qua `switch` (dòng 146–155), đây là code cũ, nhánh này không đổi.
   - Phân quyền: `/daily` (dòng 47) và `/sales` (dòng 137) vẫn là `authenticate, checkPermission('view_reports')`, không đổi. Grep thấy `COT_CACH_TRA` chỉ được dùng trong `reports.js`. Cửa `/api/kh` không dùng nó, nên khách không thấy cột mới.
   - Lộ dữ liệu: cột mới chỉ là TỔNG theo ngày / kỳ của số tiền trả lại khách để lại, gửi cho nhân viên có quyền xem báo cáo. Nó không chứa thông tin cá nhân hay giá vốn.
   - Quy tắc tiền: con số do máy chủ tự tính từ cột trong CSDL, không nhận số nào từ máy khách. Doanh thu (`total_revenue`) không bị cộng thêm `tien_thoi`.
   - Lỗi 500 trả `err.message` (dòng 198) là code cũ, không thuộc phạm vi vòng này.
2. **`server/utils/doiSoat.js`**: chỉ sửa chú thích, không đổi hành vi.
3. **`client/src/pages/Reports.jsx`** (TheCachTra): chỉ thêm hai dòng chữ hiển thị số do máy chủ trả về và một câu công thức chọn theo điều kiện. Chữ được hiển thị qua JSX của React, không có `dangerouslySetInnerHTML`, nên không có XSS. Màn hình không tính tiền để gửi lên máy chủ.
4. **`client/dist/*`**: bản build lại từ `Reports.jsx` (chỉ đổi tên bundle và `index.html`). Mình không đọc nội dung bản đã nén.
5. **`cong_cu/khop/bang_noi.js`, `cong_cu/thu_TIENTHUA2.js`, `viec/TIEN-THUA-2/dot_bien.py`**: đều là công cụ thử / đột biến, không chạy trên máy thật, thuộc loại trừ "file chỉ dùng để thử". Trong bài thử có `new Function` chạy bản esbuild dựng từ `Reports.jsx` trong kho. Đầu vào là file của chính kho, không phải dữ liệu người ngoài, nên không khai thác được. `PIN = '4826'` là PIN giả của kho thử, không phải bí mật thật.

### Chưa kiểm
- Mình không chạy lệnh nào để tái hiện, đúng như yêu cầu chỉ đọc.
- Mình không đọc nội dung `client/dist/assets/index-DiJSG7PM.js` đã nén. Mình coi nó khớp với `src` vì bộ kiểm `--day-du` so băm `dist` với `src`, nhưng mình không tự chạy phép đó.

SOÁT BẢO MẬT: ĐẠT


### Nghiệm thu vòng này — đếm từng điểm của mục cuối phiếu ("BC: A+B" 25.12)
1. Ô Tiền mặt = cash_amount + lam_tron + tien_thoi, dùng chung `/daily` + `/sales`; thêm MỘT cột `tien_thoi` — `server/routes/reports.js:31,37`; BC1 (so BẰNG két), BC3 (/sales); BV-BC-CASH, BV-BC-COT BẮT.
2. Màn: số lớn + hai dòng nhỏ khi > 0, không ô riêng, = 0 y cũ, dòng làm tròn giữ — `client/src/pages/Reports.jsx:29-31`; UI1 (số demo 782.000 / 527.000 / 255.000), UI2 (so BẰNG chuỗi gốc), UI3; BV-BC-DONG-TACH, VS-BC-BAN-HANG, VS-BC-LUON-TACH, VS-BC-CHU-LA-K5 BẮT.
3. Câu công thức khi > 0, doanh thu KHÔNG đổi — `Reports.jsx:43`, `reports.js` `SUM(total)` không đổi; BC2 (526.503, công thức khớp), BC4; VS-BC-DOANH-THU, VS-BC-CONG-THUC-CU BẮT.
4. Chú thích trên `cauDongTienSo` sửa — `server/utils/doiSoat.js:144-145`; `104_tien_thoi` → `105_tien_thoi` ở trang_thai.md (3 chỗ; dòng 619 là bản ghi đổi tên — giữ).
5. Rà K4 `cash_revenue|COT_CACH_TRA|TheCachTra|total_cash`: mục "Ảnh hưởng" vòng này + soát độc lập mục 5 (2 chỗ tổng theo cách trả, cả hai cùng luật két; bộ khớp xếp `tien_thoi_revenue` — `cong_cu/khop/bang_noi.js`).
6. Orders.jsx chỉ ghi Phát hiện — mục Phát hiện vòng này (`client/src/pages/Orders.jsx:664`), code không đụng.
7. Ca thử phiếu: két so BẰNG (BC1) · công thức = doanh thu (BC2, BC4) · ngày không bấm nút y cũ (BC5, UI2) · làm tròn + để lại cùng ngày (BC1/BC2 với k5b, UI3) · đơn huỷ / thử / xoá không vào (BC4).
8. Đột biến phiếu đòi: bỏ tien_thoi khỏi cash (BV-BC-CASH) · cộng vào doanh thu (VS-BC-DOANH-THU) · bỏ dòng tách (BV-BC-DONG-TACH) — BẮT; + 5 thêm. Tổng 62.
9. Ghép main 446a6a5c6 / v71: 6 bài ghim đỏ đúng ca trên gốc 446a6a5c6 — bang_chung_do.txt; "v70" → "v71" ở hồ sơ (trang_thai dòng ghép, THU_APPKH.md).
10. `--day-du` ghi TÊN bài đỏ: BH2, SAOLUUDEM1, NDAPI1 — do kho nông, chứng minh bằng chạy lại sau `--unshallow` (cả ba xanh); cổng chạy lại `--day-du` ở dưới.
11. Neo `VS-CAM-ON-TIEN-THUA-VAN-MA` (viec/MANKHACH-3) — Phát hiện, không sửa.
→ 11/11 điểm có bằng chứng.

### Báo cáo (vòng ô Tiền mặt Báo cáo)
```
VIỆC:        TIEN-THUA-2 — (tiếp) ô "Tiền mặt" ở Báo cáo › Hàng ngày = tiền thật trong két (chủ quán "BC: A+B" 25.12)
ĐÃ SỬA:      server/routes/reports.js:31 — cột cash + COALESCE(tien_thoi, 0) (cùng biểu thức két cauDongTienSo); :37 thêm cột tien_thoi; chú thích :23-28
             client/src/pages/Reports.jsx:23,29-30,43 — "gồm X bán hàng" + "+ Y khách để lại tiền thối" khi > 0, câu công thức "(Tiền mặt − tiền thối khách để lại) + …";
             = 0 y cũ; client/dist dựng lại (index-DiJSG7PM.js)
             server/utils/doiSoat.js:144-145 — chú thích tiền mặt thật gồm tien_thoi
             cong_cu/khop/bang_noi.js — xếp tien_thoi_revenue (SUY, luật 6.7)
             cong_cu/thu_TIENTHUA2.js — +8 ca (BC1–BC5, UI1–UI3); viec/TIEN-THUA-2/dot_bien.py — +8 đột biến; hồ sơ 105_tien_thoi / v71; THU_APPKH.md → Ghi chú v71
BÀI THỬ:     thu_TIENTHUA2 trên bản chưa vá (HEAD 666a50ad) → ĐỎ 7 ca BC1–BC5, UI1, UI3 (69·7); gốc main 446a6a5c6 12·64; sau vá XANH 76/76.
             Đột biến 62/62 BẮT (61 chạy trọn + VS-BC-CHU-LA-K5). 6 bài ghim v71 đỏ đúng ca số phiên bản trên gốc 446a6a5c6.
ĐÃ RÀ K4:    grep "cash_revenue|COT_CACH_TRA|TheCachTra|total_cash" server client/src cong_cu → reports.js (1 danh sách, 2 cửa), Reports.jsx (1 chỗ vẽ, gọi :244),
             khop bang_noi / doc_noi (đơn khop không bấm nút → số không đổi), thu_SUATIEN1 / NAP1 / GIAO3 / KHOPTIEN2 / KENH1a (không tien_thoi → không đổi; xanh).
             KHÔNG đổi: doanh thu, thuc_thu, số đơn, hoàn trả, /api/kh (hợp đồng giữ v71), CSDL (không cột / bước mới). Orders.jsx:664 → Phát hiện.
CHƯA KIỂM:   (1) chưa xem màn thật trên điện thoại (ba dòng nhỏ dưới ô Tiền mặt); (2) TỔNG ô Tiền mặt chỉ bằng két ngày khi ngày đó không có đơn huỷ / thu nợ / đơn nạp
             (báo cáo theo ngày bán, két theo ngày tiền) — đúng luật cũ, không có ca so hai số ở ngày có huỷ; (3) đơn hoàn có duyệt: ô ngày bán vẫn tính cả tiền để lại,
             phần hoàn ra ở ngày hoàn — chưa có ca soi ngày hoàn; (4) Turso / production; (5) cổng PR #269 lần trước đỏ A13 ở bài nào — hồ sơ không ghi tên, không truy được;
             (6) `--day-du` trong máy mây đỏ 3 bài đo lịch sử git khi kho nông — chạy lại sau unshallow xanh.
GIT:         cacf7bb4 TIEN-THUA-2: soát bảo mật vòng Báo cáo — ĐẠT (0 lỗ hổng); HEAD ĐÃ KIỂM trước cổng
             9b8fded1 TIEN-THUA-2: hồ sơ vòng sửa 1 — UI2 so BẰNG, đột biến Báo cáo 8/8
             (code vòng này: 0af68797 reports.js · a82d1c6a Reports.jsx + dist · be38fde0 doiSoat chú thích + bang_noi · 6341d40f chú thích; bài thử bf69237c, 785ca64e)
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ### Bài học vòng Báo cáo
```

Thao tác chủ quán thử tay trên điện thoại (LUAT §6.4), sau khi gộp:
1. Bán một đơn tiền mặt, bấm "Không đủ tiền trả lại · khách để lại …" → mở Báo cáo › Hàng ngày: ô Tiền mặt có hai dòng nhỏ "gồm …đ bán hàng" và "+ …đ khách để lại tiền thối"; câu cuối khối bắt đầu "(Tiền mặt − tiền thối khách để lại)".
2. So ô Tiền mặt với số két ở Đối soát cùng ngày (ngày không có đơn huỷ / thu nợ / nạp) → bằng nhau.
3. Chọn một ngày cũ không có đơn bấm nút → ô Tiền mặt và câu công thức y như trước.

### Bài học vòng Báo cáo
Nguồn: soát độc lập vòng này (4 lỗi nhẹ + 4 nghi ngờ), bài đỏ bất ngờ (`--day-du` 3 bài vì kho nông), người gác chặn (B-BIMAT-CHU: chạy bài thử có chữ SECRET chưa commit —
phải commit trước; B-PHANTICH: nối lệnh script với lệnh khác; B-CHUONGTRINH: vòng `for`; GIT-RM: `git rm --cached` — dùng `git add <file đã xoá>`; B-CD-VITRI).
- KHOÁ (đã làm trong Phạm vi): ca K5 "màn y cũ" so BẰNG chuỗi bản gốc vẽ (UI2) + đột biến VS-BC-CHU-LA-K5 chứng minh bản "không chứa X" để lọt. Lý do: khuôn K3 đã có lời dặn
  "ca phải KHÔNG X", nhưng chưa có phép — nay có ca + đột biến.
- NGUYÊN TẮC (đề xuất KHUON_LOI.md K1 — ngoài Phạm vi, chat duyệt): đổi nghĩa một cột / ô → grep cả khối chú thích phía trên và mọi câu công thức cũ trong cùng file;
  ghi "X = két" phải nói rõ mức BIỂU THỨC đơn hay mức TỔNG ngày (vd reports.js:24 vòng này — câu công thức cũ thành sai, "= tiền thật trong két" quá rộng).
- NGUYÊN TẮC (đề xuất KHUON_LOI.md K7 hoặc CLAUDE.md §8 — ngoài Phạm vi): máy mây mở kho NÔNG → bài đo lịch sử git (BH2, SAOLUUDEM1, NDAPI1) đỏ oan trong `--day-du`;
  kiểm `git rev-parse --is-shallow-repository` trước khi chạy `--day-du`, `true` thì `git fetch --unshallow origin viec/<MÃ>` (đã gặp 24.12 và 25.12 — hai lần).
  Đề xuất KHOÁ thay lời dặn: kiem_tra_truoc_khi_giao.js báo rõ "kho nông — bài đo lịch sử không tin được" thay vì đỏ tên bài (ngoài Phạm vi việc này: kiem_tra được THÊM phép).
- BỎ: số dòng cứng "240" trong hồ sơ (chép từ bản gốc) — lời dặn K1 TU-CHAY-6 đã có; một lần.

### Cổng vòng này — `node tu_chay/cong.js chay . 446a6a5c6 HEAD viec/TIEN-THUA-2` ở HEAD cacf7bb4, cây sạch (25.12)
A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 972 s / trần 1800 s (kho đủ lịch sử — BH2 / SAOLUUDEM1 / NDAPI1 xanh)
✓ CỔNG CHẠY ĐẠT

## Chat POS bàn 53 — soát lần cuối vòng Báo cáo + ghép main 67d653cb3 (26.12.2026)
Đã đọc diff vòng Báo cáo: ô Tiền mặt cộng `tien_thoi` ở MỘT danh sách cột cho hai cửa, doanh thu không đổi, ngày không có đơn để lại thì màn y cũ. Đạt.
Ghép: FACEID-1 đã lấy v71 → việc này **v72** (Ghi chú, nhật ký, khối máy đọc, 6 bài ghim, thư App KH). Chạy trên bản ghép, 0 hỏng: TIENTHUA2 76 · HOPDONG_KH 245 · CT1b 132 · DIEMHESO2 43 · DIEMHESO3 93 ·
GIOVANG1 67 · LOINHO1 46 · TANGTAY1 57 · KHTHEMTT1 51 · FACEID1 86 · QUYENTHEM2 72 · QUYENTHEM2_pin 47 · KHOIPHUC1 62.
SOÁT LẦN CUỐI: chat soát thay

## Chat POS bàn 53 — ghép main 4a0eae988 (NHAT-KY-1 #272) (26.12.2026 12:30)
Chỉ xung đột `client/dist` → dựng lại. Chạy trên bản ghép, 0 hỏng: TIENTHUA2 76 · NHATKY1 105 · HOPDONG_KH 245 · CT1b 132 · GIOVANG1 67 · LOINHO1 46 · TANGTAY1 57 · DIEMHESO2 43 · DIEMHESO3 93 ·
KHTHEMTT1 51 · FACEID1 86 · QUYENTHEM2 72 · QUYENTHEM2_pin 47 · KHOIPHUC1 62 · GONMENU1 79 · GIAODIEN2 127. Chủ quán cho gộp 26.12 12:21.
SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: 32f320a8
