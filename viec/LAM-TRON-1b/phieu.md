# LAM-TRON-1b — Khách nhập mã 8 số trên bill vào App: nhận điểm × hệ số + tiền thừa vào ví (24 giờ)

<!-- Chat POS bàn 51 soạn 17.12.2026 17:45. Phần 2 của LAM-TRON-1 (X14). 1a đã gộp PR #242 (làm tròn, tien_le_trang_thai = 'cho', ghiMaBill trong giao dịch, hợp đồng v59).
     Luật chủ quán: QUYET_DINH_CHU_QUAN.md mục "Đợt quyết định 16.12 – 17.12.2026 (SO-QUYET-DINH-9)" — dòng 16.12 17:31 (bill có QR tải App + mã 8 số, hạn 24 giờ,
     điểm × hệ số của Cài đặt › Điểm & quà › Nhân điểm từ mã bill + tiền thừa vào ví). Chuẩn màn nhập mã + 7 đề nghị App KH: project doc
     `claude/TRA_LOI_APPKH_GUI_POS_16122026.md` mục (c) — chat đã nhận cả 7 (TRA_LOI_POS_GUI_APPKH_16122026.md). Phải GỘP TRƯỚC 21.12 (khai trương).
     Việc TIỀN (ví) + /api/kh → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**.
     Đọc trước: server/routes/orders.js ghiMaBill + generateVoucherCode, server/routes/signup-codes.js (docCauHinhNhanDiem, claim, hạn nhandiem_han_gio), server/routes/kh/index.js
     (/nhan-diem, /nhan-ma-bill, giuLuotNhanMa, chanChuaDongY), server/utils/lamTron.js, doiSoat.js (khối lam_tron: cho / da_nhan / het_han), huyTienLe (orders.js),
     client/src/utils/hoaDon.js + routes/hoaDon.js (dòng tiền thừa + mã), InvoicePrint (tờ dự phòng — Phát hiện 1a), HOP_DONG_API_KH.md v59. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu
1. **Mã 8 chữ số** cho mọi đơn in mã (đơn mới, từ bản này): chỉ số `[0-9]{8}`, không đoán được (ngẫu nhiên an toàn), chống trùng trong giao dịch (như ghiMaBill). In trên bill
   thành 2 nhóm `4821 7730` + **giờ hết hạn thật** (giờ in + `nhandiem_han_gio`, mặc định 24) dạng "Nhập mã trong App trước HH:mm dd/mm". **Mã cũ (chữ + số) vẫn nhận** tới hết hạn.
2. **QR trên bill = `https://tuquyduong.com/tai`** (không `?ma=`). Bill cũ còn `?ma=` App vẫn đọc (việc của App).
3. **Cửa mới `POST /api/kh/nhap-ma-bill`** `{ ma }` (token khách, `chanChuaDongY`, giới hạn lượt theo SĐT + IP như `giuLuotNhanMa`): MỘT giao dịch, MỘT lần cho mỗi mã:
   - điểm của đơn × hệ số (Cài đặt nhân điểm; công tắc tắt → hệ số 1; "chỉ lần đầu" bật mà khách đã nhận trước → hệ số 1, lý do ghi `ly_do_diem`);
   - tiền thừa `'cho'` của đơn vãng lai còn hạn → vào ví khách (sổ ví loại `tien_thua`, câu "Tiền thừa đơn #…"), đơn chuyển `da_nhan`; quá hạn → không vào, `ly_do` rõ;
   - đơn của khách có tài khoản (đã cộng điểm / tiền lẻ lúc bán) → không cộng lần hai: trả `da_nhan_truoc` hoặc mã lỗi rõ (kế hoạch chọn, hợp đồng ghi);
   - trả `{ diem, he_so, ly_do_diem, tien_thua, so_du_vi, tong_diem, het_han_luc, da_nhan_truoc }` — `tien_thua` số nguyên, 0 khi không có (không null); `he_so` 1 khi không nhân;
     giờ VN `YYYY-MM-DDTHH:mm:ss`.
   - Đơn đã huỷ / hoàn / đơn thử → từ chối, không cộng gì.
4. **429** kèm `thu_lai_sau` (giây) cạnh câu chữ. Mọi `code` lỗi + mọi `ly_do_diem` liệt kê đủ trong hợp đồng kèm câu tiếng Việt máy chủ gửi.
5. **Cấu hình cho App:** `ma_bill { do_dai: 8, nhom: [4,4] }` ở cửa cấu hình có sẵn (kế hoạch chọn `/quan` hay cửa hiện có — không thêm cửa nếu không cần).
6. **Lịch sử ví / điểm:** máy chủ viết sẵn câu ("Tiền thừa đơn #…", "Tiền lẻ đơn #…", "Điểm đơn #… (×2)") — App không tự ghép.
7. **Hai cửa cũ** `/nhan-diem`, `/nhan-ma-bill`: giữ chạy (App cũ). Kế hoạch nêu cửa nào gọi lại hàm của cửa mới để KHÔNG có hai đường cộng điểm cho cùng một mã (một mã chỉ nhận
   một lần dù đi cửa nào). "Mã khuyến mãi khách mới qua QR bill" bỏ theo luật 16.12 — kế hoạch nêu cách tắt an toàn (App cũ gọi thì trả lỗi rõ, không 500).
8. **Đối soát:** khối làm tròn đếm đúng `da_nhan` (khách nhận qua App) / `het_han`; I21 vẫn đạt; "tiền thừa đã nhận" trừ khỏi phần làm tròn của quán đúng một lần.
9. **Tờ dự phòng** (InvoicePrint khi tải hoá đơn máy chủ hỏng) in mã + câu tiền thừa như bill chính (Phát hiện của 1a).
10. **Hợp đồng v60** + nhật ký; chat gửi thư App KH + ảnh bill mẫu (che SĐT) sau khi gộp.

## Ca thử (số tay)
Vãng lai 42.501 → tiền thừa 499 chờ → nhập mã trong 24 giờ: ví +499, điểm × 2, đơn `da_nhan`; nhập lại → `da_nhan_truoc`, ví không đổi; 24 giờ + 1 giây → tiền thừa không vào, điểm theo luật;
ngay 23:59:59 → vào; công tắc tắt → hệ số 1; chỉ-lần-đầu chặn điểm nhưng tiền thừa vẫn vào; đơn huỷ sau khi in → từ chối; đua 2 lần cùng mã (Promise.all) → đúng một lần cộng;
mã cũ chữ + số còn hạn → nhận; mã sai 3 dạng (7 số, 9 số, chữ) → 400/404 đúng mã; khách A nhập mã của đơn khách B có tài khoản → từ chối; 429 có `thu_lai_sau`; K5: quầy in bill
mới y như 1a, đơn CK không có tiền thừa. Đột biến mỗi vế (bỏ chặn một lần, bỏ hạn, bỏ hệ số, cộng tiền thừa cả khi quá hạn, đo hạn bằng Date.now trần…).

## Phạm vi
- viec/LAM-TRON-1b/**
- server/**
- client/src/utils/**
- client/src/components/**
- client/src/pages/CaiDat/**
- client/src/pages/Settings.jsx
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- cong_cu/gia_lap/bat_bien.js
- cong_cu/thu_gia_lap.js
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/thu_lamtron.js
- kiem_tra_truoc_khi_giao.js
- client/src/pages/Customers.jsx
- cong_cu/gia_lap/kich_ban.js
- cong_cu/thu_P20.js

## Ngân sách
Vừa (~800 dòng gồm bài thử). Vượt 1.200 → dừng, đề xuất chia.

## Đổi cấu trúc DB
có thể — bước nâng cấp số trống kế tiếp: 090 LAM-TRON, 091 LAM-LAI, 092 KENH-1b, 093 HOAN-TIEN-2, 094 KHOIPHUC-1 đã giữ chỗ → dùng **095**. Bất biến mới (nếu có): `I24`.

## Thư viện mới
không

## Soát bảo mật
có (cửa khách mới, mã không đoán được, khách chỉ thấy dữ liệu của mình, giới hạn lượt)

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tính tiền theo số App gửi. Không đổi / xoá trường đang dùng của /api/kh (chỉ THÊM). Không đổi luật điểm lúc bán.
- `ban_mau_pos/`: chỉ dòng mã 8 số + giờ hết hạn + QR tải App trên bill (luật chủ quán 16.12); không đổi gì khác.

## Chat duyệt kế hoạch e48b26a5 (17.12.2026 18:20, chat POS bàn 51) — LUẬT
Kế hoạch khớp luật chủ quán 16.12 (sổ SO-QUYET-DINH-9: bill = QR tải App + mã 8 số 24 giờ; quà khách mới = nhân điểm đơn đầu, KHÔNG còn mã khuyến mãi
khách mới qua QR bill) và 7 đề nghị App KH. Duyệt §2–§7 phương án A + mọi sửa ở §12 (S1–S13). Trả lời X:
- **X1** `thu_lai_sau_giay` (một tên mọi cửa). **X2** duyệt. **X3** duyệt. **X4** duyệt (đúng luật 16.12). **X5** duyệt. **X6** duyệt (`MA_SAI_DANG` + hợp đồng).
- **X7** duyệt. **X8** duyệt. **X10** giữ như hôm nay (hạn theo cài đặt hiện tại) — ghi Phát hiện.
- **X11** thêm `client/src/pages/Customers.jsx` vào Phạm vi (đã thêm trên) — bỏ ô "mã bill" ở màn thêm khách.
- **X9** sửa luôn trong 1b (điều kiện `status = 'completed'` ở 2 câu đếm `doiSoat.js`, có ca thử + đột biến).
- Bước nâng cấp **095**; bất biến mới (nếu có) `I24`. Hợp đồng **v60** — nếu lúc gộp main đã có v60 của việc khác, chat đánh lại số.
- Phải gộp TRƯỚC 21.12. Code bắt đầu ngay.

## Chat ghi thêm (18.12.2026 sáng, lúc ghép) — Phạm vi
- Thêm ĐÚNG TÊN `cong_cu/gia_lap/kich_ban.js` và `cong_cu/thu_P20.js` (file luật, cổng A6): hai chỗ chỉ đổi cách đọc mã bill từ kho vì S7 (đơn có SĐT không trả
  `signup_code`) + dựng mã dạng cũ trong bài P20 — hành vi đã duyệt ở §12 S7, có ca thử. Không đổi gì khác.
