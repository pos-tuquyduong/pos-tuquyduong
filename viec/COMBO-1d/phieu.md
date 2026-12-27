# COMBO-1d — Combo bán trên sàn (GrabFood, ShopeeFood, beFood, Xanh SM Ngon)

<!-- Chat POS bàn 54 soạn 27.12.2026. Chủ quán chốt hành vi 26.12 (viec/COMBO-1/phieu.md mục Q14: "Combo có thể được cài đặt để dùng trên các nền tảng vì chúng ta sử dụng
     giá khác trên các nền tảng"), bảo làm 27.12 13:34. Chat tự làm. Màn mới: chủ quán xem ảnh rồi mới gộp. -->

## Hành vi
1. **Mục "Bán trên sàn"** (Cài đặt, thay tên thẻ "Kênh bán") — chỗ DUY NHẤT sửa. Chủ quán 27.12 17:35: "thao tác tập trung càng ít chỗ càng tốt tránh man trải, tận dụng hạ tầng có sẵn"; 18:28, sau khi xem bản đặt
   trong form món: "Hay chúng ta có 1 phần quản lý riêng cho sàn vào mục đó rồi chọn món rồi set các giá cho sàn". Danh sách món + combo kèm giá đang bán ở từng sàn; chạm một dòng → mỗi sàn ĐANG BẬT một dòng: ô tick +
   MỘT ô giá (trống = giá quầy + % của sàn, tròn nghìn, hiện mờ trong ô). Sửa nhiều món, một nút Lưu, một lần PIN, cả danh sách trong một giao dịch, vào Nhật ký Cài đặt. Món tick sẵn (như trước tới nay); combo để
   trống. Món bỏ tick: không hiện ở lưới của sàn đó, máy chủ từ chối `MON_KHONG_BAN_KENH`; món nằm trong combo vẫn bán theo công tắc của combo. % / phí / bật tắt sàn nằm ở khối gập "Sàn và phí" cùng trang.
2. **Bán hàng, đang chọn sàn:** sàn có combo đang bán thì có ô nhóm Combo, giá là giá sàn. Khung chọn như ở quầy: tiền chênh và topping theo giá sàn. Màn chỉ hiện, máy chủ tính lại.
3. Combo tắt, hết hạn, chưa bật ở sàn, hoặc món mặc định ngừng bán → máy chủ từ chối, không bán lẻ ngầm từng món. Combo cài "bán ở quầy" hay "App" không ảnh hưởng: công tắc của sàn quyết.
4. **✎ sửa giá:** sửa giá CẢ combo (đã gồm chênh, chưa gồm topping). Máy chủ chia giá mới vào từng món theo tỉ lệ giá lẻ, ghi người sửa; bill nội bộ ghi MỘT dòng cho combo.
5. Giỏ, bill túi, bill nội bộ, tem, Lịch sử đơn: combo một dòng có món bên trong, như quầy. Đơn sàn không tích điểm sẵn nên KHÔNG in dòng "không tích điểm" dưới combo.
6. Kho trừ từng món thật; phí, thuế, dự kiến về tính trên tổng giá sàn như món lẻ; báo cáo kênh đếm combo sửa giá là một dòng.

## Phép tính (một chỗ, không công thức mới)
- Giá sàn = `giaKenh(giá combo, %)` hoặc giá riêng; chênh = `giaKenh(chênh, %)`; topping = `giaKenh(topping, %)`. Chia vào món = `chiaGiaCombo(giá, giá lẻ ở quầy)` + chênh của đúng món.
- Σ dòng = tổng giá sàn; `pos_don_combo.gia + chenh` = Σ dòng món chính của combo (đúng từng đồng, cả khi sửa giá).

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh; đột biến từng chỗ vá có đối chứng; phép tính so với công thức viết riêng trên nhiều bộ số ngẫu nhiên.
- Phải KHÔNG đổi: đơn sàn món lẻ, combo ở quầy / App, `/api/kh`, két, Đối soát của đơn cũ, bước nâng cấp chạy lại không đổi gì.
- Bản mẫu sửa trước (`DAC_TA.md` dòng "KHÔNG bán đơn sàn"), số phép không giảm. Ảnh màn thật 390 + 1024.

## Phạm vi
- viec/COMBO-1d/**
- server/kenh/**
- server/utils/combo.js
- server/routes/orders.js
- server/routes/hoaDon.js
- server/routes/backup.js
- server/utils/nhatKyCaiDat.js
- server/nang_cap/132_combo_kenh.js
- client/src/pages/BanHang/**
- client/src/pages/Kenh/**
- client/src/pages/Settings.jsx
- client/src/pages/QuanLy/menu.js
- client/src/index.css
- client/src/utils/hoaDon.js
- client/src/utils/api.js
- client/dist/**
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/thu/thu_combo.js
- ban_mau_pos/thu/thu_combosan.js
- ban_mau_pos/thu/thu_kenh.js
- cong_cu/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~250 dòng mã + ~450 dòng thử + bản mẫu ~40 dòng.
**Phương án đơn giản nhất đã xét:** máy chủ quy combo về giá sàn TRƯỚC rồi gọi đúng `moCombo` của quầy, nên không có cách chia giá thứ hai; màn dùng lại `KhungCombo`.

## Đổi cấu trúc DB
Bước 132: hai bảng mới `pos_combo_kenh (kenh_id, chuong_trinh_id, ban_san, gia_rieng)`, `pos_mon_ngung_kenh (kenh_id, product_id)`. Chỉ thêm.

## Thư viện mới
không

## Cấm
- Không đổi luật chia giá, `/api/kh`, đường đơn quầy, két. `kiem_tra_truoc_khi_giao.js` chỉ thêm dòng đăng ký bài thử. `orders.js` chỉ gom câu ghi sổ combo về hàm chung.
