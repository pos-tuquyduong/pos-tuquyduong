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
- Code: máy chủ (bước nâng cấp `104_tien_thoi.js`, `utils/tienThoi.js`, `orders.js`, `giuCho.js`, `thanh-toan.js`, `kh/nhapMaBill.js`, `signup-codes.js`,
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

## Câu hỏi
- **C1 — `cong_cu/khop/bang_noi.js` (ngoài Phạm vi, người gác chặn sửa):** `thu_KHOPTIEN1.js` / `thu_KHOPTIEN2.js` đỏ "Trường chưa xếp" cho 3 cột mới. Luật
  6.7 cho thêm đúng dòng danh sách, nhưng người gác chặn file ngoài Phạm vi → cần chủ quán / chat thêm file vào Phạm vi (hoặc chat tự thêm khi gộp).
  Đề xuất (ý nghĩa: tiền trả lại là một phần két, '#tm' = cash_amount + lam_tron + tien_thoi): trong `COT_DON` thêm `tien_thoi: SUY,
  tien_thoi_trang_thai: CHU, tien_thoi_het_han: GIO`; trong `CHOT` thêm `['tien_thoi', SUY], ['tien_thoi_trang_thai', CHU]`. Chỉ cần "đồng ý" + thêm
  `cong_cu/khop/bang_noi.js` vào Phạm vi rồi `/lam-viec TIEN-THUA-2 tiep`.
- **C2 — ManThu.jsx (Q6):** chờ chat báo MANKHACH-3 đã gộp — máy chủ đã sẵn, quầy khách chưa hiện chữ "đã vào tài khoản".

## Phát hiện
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
- In lại bill sau khi đã nhận / hết hạn / đã đóng: dòng tiền trả lại vẫn in như lần đầu (không ghi trạng thái mới) — không sai tiền (nhập mã bị chặn đúng).
- `duyệt hoàn cũ` (`refunds.js`) và `đổi cách trả` (`don-mo-rong.js`) không đi qua đơn bấm nút (đọc code: chỉ đơn số dư / chỉ CK → TM) — không thêm ca.
- Commit `95c6c213` ghi "29 đột biến" — thật ra 28 lúc đó (nay 35). Không sửa lịch sử.
- Người gác chặn mọi công cụ memory (CC-LA) — phiên không đọc / ghi được bộ nhớ.

## Bài thử cũ sửa
- (không) — `thu_TANGTAY1.js` N5d là bài sửa thường (luật 6.8: đỏ trên gốc PHIEN_BAN 66, xanh trên v67), ghi ở `bang_chung_do.txt`.
