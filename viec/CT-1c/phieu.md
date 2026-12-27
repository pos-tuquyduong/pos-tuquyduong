# CT-1c — Nút chương trình ở màn Bán hàng, giỏ hai phần, bill chương trình (= phần CT-1b2 của kế hoạch CT-1b)

<!-- Chat POS bàn 54 soạn 27.12.2026. Chủ quán ĐÃ DUYỆT hành vi 20–22.12: bản chạy thử 5 bước, ảnh bill "Ok" 20.12, "Đồng ý cả 5", "Duyệt CT-1b: đồng ý chia 2 phiếu … đồng ý câu 2–15", khuôn chung bản 3.1.
     Mọi quyết định ở `viec/CT-1b/phieu.md` và `viec/CT-1b/ke_hoach.md` (mục sau thắng mục trước) — KHÔNG hỏi lại. Máy chủ đã gộp 25.12 (PR #268); việc này là MÀN HÌNH + BILL.
     Model: **Opus**. Lần đầu: đọc + `ke_hoach.md` + agent soát kế hoạch rồi CHẠY THẲNG; chỉ dừng khi phải đổi luật tiền. -->

**Đọc trước:** `viec/CT-1b/phieu.md` (CẢ file), `viec/CT-1b/ke_hoach.md` (mục 1, 2, 3.x, 9, 10), `viec/CT-1b/trang_thai.md` mục "Phát hiện", `server/utils/{chuongTrinh,uuDai,giuCho}.js`, `server/routes/{orders,hoaDon,chuong-trinh}.js`, `client/src/pages/BanHang/*` (COMBO-1b vừa thêm khung chọn, `combo.js`), `client/src/utils/hoaDon.js`, `client/src/components/InvoicePreview.jsx`, `ban_mau_pos/DAC_TA.md`, `client/src/tong.css` (màu theo hộ — DONVI-1b).

## Việc
1. **Bản mẫu trước:** thêm hành vi vào `ban_mau_pos/ban_mau_pos.html` + `DAC_TA.md` + bài `ban_mau_pos/thu/thu_chuongtrinh.js`; `bash ban_mau_pos/chay_thu.sh` không giảm số phép. Tiện tay thêm dòng "tên hộ · MST · địa chỉ" trên bill (DONVI-1b, công tắc mặc định TẮT, chủ quán đã duyệt) cho khớp mã thật: `ban_mau_pos/thu/thu_hoquay.js`.
2. **Nút chương trình** ở màn Bán hàng: mỗi chương trình kiểu `nguoi` đang chạy (`GET /chuong-trinh/dang-chay` → `data`) một nút có ảnh + tên. Không có chương trình nào → không hiện gì, màn y như hôm nay. Chỉ ở kênh Tại quầy; đơn giao, đơn sàn, gói nạp, thẻ, gift, combo trong giỏ → nút mờ kèm một câu lý do.
   Bấm → hỏi "Đã xem <giấy tờ>?" (chương trình không cần giấy thì bỏ bước này) → áp dụng cho giỏ. Bấm lại → bỏ, giỏ về giá thường. Bỏ khách / đơn mới / đổi kênh → bỏ chương trình (cùng MỘT chỗ đặt lại `batDauDonMoi`).
3. **Giỏ hai phần:** "<Người> — miễn N món" / "Người đi cùng — giảm X%"; chương trình miễn 0 món (Sinh nhật) một phần "Giảm X% cả đơn". N món chọn đầu = món được miễn. Chưa đủ món được miễn thì thực đơn chỉ bấm được món hợp lệ (nhóm / món, giá, bỏ món "không cho vào chương trình"). Món đầu không hợp lệ → nhãn đỏ, khoá Thanh toán, nút "↑ Món <người>" đưa món hợp lệ lên đầu. Xoá món được miễn → món kế lên thay.
4. **Mọi số tiền lấy từ `tinh-thu`** (`chuong_trinh`, `items[].gia_ct`, `ct_phan`): màn không tự cộng, không tự chia. Gửi `chuong_trinh_id` + `da_xem_giay` ở `tinh-thu`, `POST /orders` và MỌI phiên thu (chuyển khoản, trừ tài khoản, màn khách). `giaDong` ở `BanHangMoi.jsx` đọc thêm `gia_ct` cùng thứ tự với `giaHang.giaDong`, bỏ ngoại lệ L4b.
   Ô mã giảm / voucher: ẩn khi chương trình không cho; chương trình `cho_voucher` thì chỉ hiện voucher TIỀN; tổng 0đ thì không cho chọn voucher. Hết lượt theo SĐT → hiện câu của máy chủ, không cho thu.
5. **Màn khách:** hiện cùng số và tên chương trình như giỏ (dữ liệu đã có ở `manKhach.js`; chỉ nối nếu thiếu).
6. **Bill** (hai liên, in lại, bill xem trước, bill trong App nếu đi chung hàm): đúng mục 6 "Chủ quán đã chốt" + bảng 8 dòng chữ Q12. Dòng món dùng `gia_ct` (giá gạch → 0đ / giá đã giảm); Σ dòng bill = tổng. Không in khối điểm, ô mã nhận điểm, ô "ưu đãi khách mới"; ô mã TIỀN THỪA vẫn in. Chương trình BẬT tích điểm → in khối điểm như thường.
7. **Cài đặt › In bill & tem › Hoá đơn:** nhóm chữ "Chương trình đặc biệt", 8 dòng sửa được với biến {ten_ct} {nguoi} {so} {pt} {giay_to} {nv}; ẩn được CHỈ `ct_da_xem`, `ct_khong_diem`; còn lại vào `KHONG_AN` ở CẢ hai bản (màn + máy chủ).
8. **Tiền khách đã trả không được kẹt:** phiên chuyển khoản đang chờ mà chủ quán bật công tắc "không cho vào chương trình" cho món / topping trong giỏ → chốt theo bản CHỤP lúc tạo phiên (cùng luật Q9 đã duyệt), không rơi vào `loi`. Đây là chỗ máy chủ duy nhất được sửa cách chạy.
9. **Màn Đơn, chi tiết đơn, thẻ khách:** đơn chương trình có nhãn tên chương trình; giá dòng đúng số đã trả.

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh; đột biến VS- + BV- từng vế, có đối chứng.
- **Số TÍNH TAY = máy chủ = giỏ = màn khách = bill = Đối soát** cho mỗi ca (thêm đơn cố định `CT01…` vào `cong_cu/khop/don_co_dinh.js`, trọng tài tự tính): học sinh 1 món · học sinh 2 món một mình · học sinh + người đi cùng · món miễn cỡ lớn vượt giá tối đa · topping trên món miễn, trên món giảm · món "không cho vào chương trình" · Sinh nhật cả đơn · giá lẻ khi giảm 50% · làm tròn tiền mặt · trả một phần bằng tài khoản · chuyển khoản · tổng 0đ · chương trình cộng hạng, bật điểm, cho voucher tiền · hai phần cùng một món.
- Hoàn, đền, huỷ đơn chương trình: đúng số đã trả, huỷ trả lại lượt. Hai hộ: đơn vào đúng hộ đang bán.
- Ca "phải KHÔNG đổi": không có chương trình đang chạy → màn, thân gửi máy chủ, bill giống từng byte. Đơn combo, đơn thường, đơn sàn y như cũ.
- Kịch bản bấm thật trên trình duyệt (`cong_cu/ban_sao/kich_ban/`) 390 và 1024: bật – chọn món – đảo món – thu – in – bỏ chương trình.
- Màu lấy từ biến tông của hộ (không mã đỏ viết cứng). Ảnh màn thật 390 + 1024 vào `viec/CT-1c/anh/` (nút, giỏ hai phần, nhãn đỏ, bill Học sinh giỏi, bill Sinh nhật, Cài đặt hoá đơn), mục `## Ảnh để chủ quán chốt`.
- `npm test -- --day-du`, `bash ban_mau_pos/chay_thu.sh`, `node tu_chay/cong.js chay` ĐẠT.

## Phạm vi
- viec/CT-1c/**
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/chay_thu.sh
- ban_mau_pos/thu/thu_chuongtrinh.js
- ban_mau_pos/thu/thu_hoquay.js
- client/src/pages/BanHang/**
- client/src/pages/ManKhach/**
- client/src/pages/CaiDat/**
- client/src/pages/Orders.jsx
- client/src/components/**
- client/src/utils/**
- client/src/index.css
- client/dist/**
- server/routes/hoaDon.js
- server/routes/orders.js
- server/routes/thanh-toan.js
- server/routes/chuong-trinh.js
- server/utils/chuongTrinh.js
- server/utils/uuDai.js
- server/utils/giuCho.js
- server/utils/manKhach.js
- server/utils/hangDoiIn.js
- server/utils/donQuay.js
- server/utils/dongHoaDon.js
- cong_cu/thu_*.js
- cong_cu/khop/**
- cong_cu/ban_sao/**
- cong_cu/gia_lap/kich_ban.js
- kiem_tra_truoc_khi_giao.js

## Việc song song
DONVI-1c (Báo cáo, màn Đơn lọc theo hộ, tab Thuế): cùng đụng `client/src/pages/Orders.jsx`, `server/routes/orders.js` (nó CHỈ sửa câu đọc danh sách). Ở hai tệp này sửa gọn, đúng chỗ, không sắp xếp lại; chat ghép. DONVI-1c gộp TRƯỚC.

## Đổi cấu trúc DB
không. Thấy cần thì DỪNG, ghi `## Câu hỏi`.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không đổi công thức chương trình, hạng, điểm, voucher, làm tròn. Không tính tiền ở màn hình. Không đổi `/api/kh` (App không đặt đơn chương trình).
- Không dựng lại thứ bản mẫu đã loại. Không ghi số điện thoại, tên khách thật. Chỉ push `git push -u origin viec/CT-1c`. Không đụng `main`, không merge, không tạo PR.
