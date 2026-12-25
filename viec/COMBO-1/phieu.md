# COMBO-1 — Chương trình kiểu "Combo": bán ở quầy + App KH (menu, báo giá, đặt đơn, bill), theo khuôn chương trình CT-1b

<!-- Chat POS bàn 52 soạn 25.12.2026. Chủ quán chốt hành vi qua bản chạy thử "Khuôn chương trình" bản 3.1 (https://claude.ai/artifact/LuAdPcsdfzN17cmEqjk3XN,
     màn ① tạo chương trình, ② quầy, ④ App khách) — 8A "POS làm trước, App theo POS 100 %". App KH đã đề nghị dạng dữ liệu (thư
     TRA_LOI_APPKH_GUI_POS_25122026_KHUON_CT) — dùng làm khung, tên cuối cùng chốt ở hợp đồng. Chủ quán 25.12 17:18 "Đọc và thực hiện … KHUON_CT".
     Việc TIỀN (giá combo, tiền chênh, giảm hạng, điểm, voucher) → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

## Có sẵn — dùng lại, KHÔNG làm bản thứ hai (LUAT §9.2)
- CT-1b (main): khuôn chương trình `server/routes/chuong-trinh.js`, `server/utils/chuongTrinh.js`, `uuDai.tinhChuongTrinh` (giảm % dùng `giamPhanTram`),
  bước 102, trường `kieu` (`nguoi` | `combo` — hôm nay `combo` trả `CT_KIEU_CHUA_LAM`), `kenh`, `anh` (bắt buộc), hạn, 3 công tắc `cong_hang` + `hang_pt`,
  `tich_diem`, `cho_voucher`. Màn `client/src/pages/CaiDat/ChuongTrinh.jsx`. Dòng bill `ct_giam` / `ct_khong_diem`. Hợp đồng `/api/kh` v69 `GET /chuong-trinh`.
- Giá một chỗ: `server/utils/giaHang.js` (`giaDong`, `tienDong`), topping + cỡ ly + `topping_toi_da_phan` của màn chọn món đang có (quầy + App).
- Đường tạo đơn quầy và đơn App (LUAT §5: đơn App đi đúng đường tạo đơn của quầy, cùng hàm, cùng kiểm).

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **Combo = một bộ món**, mỗi **ô** có **món mặc định**. Khách được đổi sang các món quán đã cài sẵn cho ô đó, mỗi món đổi có **tiền chênh** (0 = đổi miễn phí).
   Ô không có món đổi = "cố định". Thêm hàng **"Mua kèm"**: món gợi ý, tính **giá thường như món lẻ** (không phải phần của combo).
2. **Giá combo do chủ quán đặt** (`gia`). Có hiện **giá lẻ cộng lại** (`gia_le`) để khách thấy lợi. Máy chủ TỰ TÍNH mọi số; màn hình (quầy, App) chỉ hiện.
3. **Topping cho món trong combo tính riêng, theo giá topping thường.**
4. Combo dùng đủ khuôn chung: ảnh (bắt buộc), tên, mô tả, thời gian (hoặc không thời hạn), kênh (quầy · App · cả hai), 3 công tắc (cộng giảm hạng có % riêng
   từng hạng · tích điểm · cho voucher tiền). Tắt tích điểm → dòng `ct_khong_diem` như CT-1b.
5. **Giỏ / báo giá / đơn / bill / tem ly: combo là MỘT dòng**, kèm tên các món bên trong (và món đã đổi, tiền chênh, topping). Kho: trừ nguyên liệu theo
   từng món bên trong (đúng món khách chọn), qua đường trừ kho đang có.
6. **App KH:** nhóm **"Combo"** trong Menu (có ảnh, giống nhóm món); trang Ưu đãi hiện combo kênh có App với nút mua; màn chọn món combo dùng lại màn
   chọn topping / cỡ ly. Mọi số lấy từ POS (báo giá + `hoa_don[]`).
7. **Chỉ THÊM** trường / mã lỗi ở `/api/kh` — App bản cũ chạy nguyên (bỏ qua nhóm / dòng lạ). Tăng `PHIEN_BAN` (số tạm; chat đánh lại lúc gộp), ghi "Ghi chú
   v<n>" + nhật ký. Mã lỗi mới tối thiểu: món đổi không còn trong danh sách của ô, ô thiếu lựa chọn, combo hết hạn / tắt / sai kênh, món trong combo hết hàng.

## Dạng dữ liệu App đề nghị (khung — kế hoạch đối chiếu với code, giữ tên nếu không có lý do đổi)
- `GET /menu` thêm dòng `{ ma, ten, nhom: "combo", loai: "combo", anh, mo_ta, gia, gia_hang[], gia_le, o: [{ ten, mac_dinh: { ma, co }, doi: [{ ma, co, chenh }] }],
  mua_kem: [ma], cong_giam_hang, tich_diem, cho_voucher, kenh, han_tu, han_den }`.
- Dòng giỏ / báo giá / đặt đơn: `{ ma, so_luong, ghi_chu, chon: [{ o, ma, co, topping: [{ ma, so_phan }] }] }`.
- Trả về: một dòng `mon[]` có `thanh_phan: [{ ten, co_ten, topping[], chenh }]`; `hoa_don[]` dòng `mon` kèm `ghi_chu` liệt kê thành phần.

## Hai câu App hỏi — chat đề xuất, chủ quán xác nhận khi duyệt kế hoạch
- (a) **Ô combo có cho đổi CỠ ly không?** Đề xuất: **có, qua danh sách đổi** — mỗi lựa chọn là cặp (món, cỡ) kèm tiền chênh (vd "Trà Lục Bảo cỡ L +5.000").
  Không thêm nút đổi cỡ riêng; chủ quán cài sẵn cỡ nào được chọn.
- (b) **Topping trong combo giới hạn thế nào?** Đề xuất: **dùng chung giới hạn `topping_toi_da_phan` của từng món** như khi bán lẻ (một luật một chỗ).

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh. Tiền: ca số tính tay (giá combo + chênh + topping + mua kèm, giảm hạng theo `hang_pt` khi bật, voucher khi cho phép, điểm khi bật),
  đột biến VS- + BV- cho mỗi chỗ tính, có đối chứng; server KHÔNG tin giá / chênh client gửi (ca client gửi sai số → máy chủ tính đúng).
- K5 "phải KHÔNG đổi": đơn thường, đơn chương trình kiểu người (CT-1b), App bản cũ (không gửi `chon`), Giờ vàng, gói, ví như cũ.
- Quầy và App cùng một số cho cùng giỏ (khớp `cong_cu/khop`). Bill + tem ly đúng một dòng combo có thành phần; in lại có "IN LẠI · LẦN n". Kho trừ đúng món đã chọn.
- Hợp đồng `HOP_DONG_API_KH.md` + `PHIEN_BAN` + bài `thu_HOPDONG_KH` khớp code. Thư cho App KH (`THONG_BAO_POS_GUI_APPKH_<ngày>_COMBO1.md` trong `viec/COMBO-1/`)
  với tên trường chính xác + trả lời (a)(b).
- Ảnh màn thật 390 + 1024: tạo combo (Cài đặt › Chương trình), chọn combo ở Bán hàng, giỏ, bill, tem → `viec/COMBO-1/anh/`, mục `## Ảnh để chủ quán chốt`.
  Màn Bán hàng / In là bản vẽ đã chốt (CLAUDE.md §9): phần combo theo bản chạy thử 3.1 — sửa `ban_mau_pos` trước, `chay_thu.sh` không giảm phép.

## Phạm vi
- viec/COMBO-1/**
- server/**
- client/src/**
- client/dist/**
- ban_mau_pos/**
- cong_cu/thu_*.js
- cong_cu/khop/**
- HOP_DONG_API_KH.md
- kiem_tra_truoc_khi_giao.js

## Việc song song
- TIEN-THUA-2 (hợp đồng, bill, báo cáo ngày), KH-THEM-TT-1 (chat đang gộp — hợp đồng v70), DONVI-1b (màu quầy, bill dòng hộ), DOC-BAO-CAO-1, NHAT-KY-1,
  OTP-QUAY-2, QUYEN-THEM-2 đang mở. Bước nâng cấp CSDL: số tạm 130+. `PHIEN_BAN` tạm: số kế tiếp main lúc chạy (chat đánh lại khi gộp).

## Ngân sách
Kế hoạch tự ước lượng; > ~700 dòng code thì đề xuất tách (vd 1a máy chủ + quầy · 1b cửa `/api/kh` + hợp đồng + thư App).

## Đổi cấu trúc DB
có (ô combo, món đổi + chênh, mua kèm; thành phần đã chọn của dòng đơn). Bước `server/nang_cap/NNN_*.js`, chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không tin số tiền client gửi. Không đổi tên / xoá trường `/api/kh` đang dùng. Không viết đường tạo đơn riêng cho combo (đi đường tạo đơn đang có).
  Chỉ push `git push -u origin viec/COMBO-1`. Không đụng `main`, không merge, không tạo PR.


## Chủ quán duyệt kế hoạch — 26.12.2026 04:45 (THẮNG các mục trên + ke_hoach.md khi lệch)
Nguyên văn: "4b: Đồng ý · 4c: Đồng ý · 4d: Đồng ý · 4g: Đồng ý". Ghi chú: "4a. Trong ngành thực phẩm này sẽ không có trả lại thường là cùng lắm là làm lại. Nói chung cứ đúng số của món theo tỷ lệ,
có ghi chú trong báo cáo nếu cần và có thể. / 4c. Lúc đó hệ thống nhớ cảnh báo và hướng dẫn. Trong app thì hiện 1 dòng giải thích nhỏ ở dưới và không cho dùng voucher, nếu chọn món trước và
voucher rồi mới chọn combo thì hệ thống tự đẩy voucher % khi thấy xuất hiện combo. / 4e. Combo có thể được cài đặt để dùng trên các nền tảng vì chúng ta sử dụng giá khác trên các nền tảng."
- **Q3, Q15 (4a):** chia giá combo theo tỉ lệ giá lẻ như đề xuất. Sự cố một món trong combo → **"Làm lại"** đúng món đó (đường LAM-LAI-1 đang có) là cách chính; **khách không trả lại món lẻ của combo**,
  huỷ / hoàn chỉ theo cả combo (khớp chốt 22.12 "hoàn / huỷ chỉ theo cả combo"). Vì vậy: hoàn có duyệt / đền tiền cho RIÊNG một món trong combo KHÔNG mời ở màn hình; máy chủ giữ đường cũ, không viết luật tiền mới.
  Ca C20 đổi thành: làm lại một món trong combo → trừ kho đúng món, tiền + điểm đơn không đổi; huỷ cả đơn → trả đủ.
  **Ghi chú trong báo cáo:** nơi hiện doanh thu theo món (Báo cáo › Sản phẩm) có dòng nhỏ "gồm x ly bán trong combo, tính theo phần chia" khi x > 0 — làm ở **1b**; 1a chỉ cần dữ liệu đọc được (`combo_so`).
- **Q1, Q2 (4b)** · **Q5 (4d)** · mọi câu còn lại (4g): đồng ý đúng đề xuất. Chia phiếu: **phiếu này = COMBO-1a (máy chủ)**.
- **Q6 (4c):** đơn có combo chỉ nhận voucher / mã TIỀN cả đơn, khi mọi combo bật công tắc. Thêm cách báo:
  - Máy chủ (1a): câu lỗi `COMBO_CHI_VOUCHER_TIEN` phải nói rõ VÌ SAO và LÀM GÌ (vd "Đơn có combo chỉ dùng được voucher giảm tiền. Muốn dùng voucher % thì tách món ngoài combo sang đơn khác"); câu cho combo tắt voucher
    là câu khác. Báo giá trả MỀM: đánh dấu đúng voucher / mã bị loại kèm lý do, **vẫn tính ra tổng đúng khi bỏ chúng** — để màn hình tự gỡ mà không phải gọi thử nhiều lần. Đơn POST thật vẫn chặn 400.
  - Quầy (1b): chọn voucher % TRƯỚC rồi mới thêm combo → giỏ **tự gỡ** voucher % và hiện báo rõ đã gỡ mã nào, vì sao. Voucher tiền hợp lệ giữ nguyên.
  - App (1c): voucher không dùng được thì mờ, không bấm được, dưới có MỘT dòng giải thích nhỏ; thêm combo sau khi đã chọn voucher % → tự gỡ + báo.
  - Voucher bị gỡ chỉ là bỏ khỏi giỏ, KHÔNG bị tính là đã dùng (ca thử).
- **Q8, Q9 (4e, phần không bị phản đối):** không giới hạn lượt, không cần SĐT, không gộp với đơn chương trình kiểu người.
- **Q14 — ĐỔI: combo BÁN ĐƯỢC trên sàn** (GrabFood, ShopeeFood…), chủ quán cài cho từng sàn. Làm ở phiếu mới **COMBO-1d (sàn)**, sau 1a, không nhét vào 1a:
  - Mỗi combo × mỗi sàn: bật / tắt + giá riêng; để trống thì tự tính từ giá combo theo % của sàn (cùng `giaKenh` của món lẻ). Tiền chênh + topping theo cách tính của sàn. Đơn sàn không tích điểm, không voucher như hiện nay.
  - **1a phải chừa sẵn chỗ:** hàm chia giá và `moCombo` nhận GIÁ COMBO làm tham số (không tự đọc `pos_chuong_trinh.gia` bên trong) để 1d gọi lại với giá sàn; `pos_don_combo` ghi giá đã bán thật. 1a: đơn sàn gửi
    combo → từ chối rõ ràng bằng mã lỗi đã có trong bảng, tới khi 1d xong.
- **Q16:** bản chạy thử và thư App chỉ cần cho 1b / 1c — chat chép vào `viec/COMBO-1/` trước khi mở hai phiếu đó.
- **LÀM TIẾP COMBO-1a** từ bước 4 tới hết, không dừng hỏi lại các câu trên. Bước nâng cấp giữ số tạm 130. KHÔNG đổi `/api/kh`. Model: **Opus**.
