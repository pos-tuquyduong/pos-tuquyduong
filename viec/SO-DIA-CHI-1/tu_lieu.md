# Tư liệu SO-DIA-CHI-1 (chat POS bàn 49 chép từ Project 08.12.2026 — máy không đọc được Project)

## 1. Thư App KH 08.12c (đề xuất gốc — chủ quán chốt cách B 07:19–07:21)
- Tối đa 5 địa chỉ / khách, một mặc định. Tên: chọn nhanh Nhà / Cơ quan / Khác hoặc tự gõ (≤ 30).
- Mỗi địa chỉ: tên · vị trí (Plus Code / toạ độ — khách không sửa tay, chỉ "Lấy lại vị trí" / "Bỏ vị trí") · địa chỉ chữ · Phường / Xã mới · ghi chú cho shipper (≤ 200).
- Hợp đồng đề xuất (POS chốt tên): `GET /toi` thêm `khach.dia_chi_ds[]`: `{ id, ten, dia_chi, phuong?, ma_vi_tri?, ghi_chu?, mac_dinh }` (`dia_chi` chuỗi có mã ĐẦU như hiện nay); giữ `khach.dia_chi` = mặc định.
  `POST /toi/dia-chi` · `PUT /toi/dia-chi/:id` · `DELETE /toi/dia-chi/:id` (token; quá 5 → vd `QUA_SO_DIA_CHI`); đặt mặc định `PUT … { mac_dinh: true }` (bỏ mặc định cũ cùng giao dịch).
  Đặt đơn giao: App gửi như hiện nay (`ma_bao_phi` + ghi chú); POS ghi kèm `dia_chi_id` để quầy thấy "giao về: Cơ quan". Chuỗi `khach.dia_chi` cũ → địa chỉ đầu "Nhà", mặc định (nâng cấp một lần).
  (Cửa tự điền `POST /giao/tu-vi-tri` — ĐÃ BỎ, xem mục 2.)

## 2. POS trả lời 08.12b — chủ quán duyệt mẫu 07:49, bổ sung 07:54
1. Thẻ khách POS giữ đúng mẫu; đổi tên "▾ Hồ sơ khác" → **"▾ Thông tin khách"**, "▾ Đơn gần đây" → **"▾ Lịch sử đơn"**.
2. Quầy: xem + chọn địa chỉ khi tạo đơn giao; thêm / sửa phần chữ được; KHÔNG lấy vị trí ở quầy.
3. Bill in dòng "Giao về: <tên địa chỉ>" + ghi chú shipper; ghi chú gửi kèm chuyến Ahamove.
4. KHÔNG tự điền địa chỉ chữ từ vị trí (không Google / Goong). Có vị trí → ô chữ KHÔNG bắt buộc (gợi ý "số nhà, toà, tầng"); không vị trí → chữ BẮT BUỘC. Một hàm kiểm ở máy chủ cho App và quầy.
5. POS làm từ 09.12; kế hoạch duyệt trước; App làm màn Sổ địa chỉ + chip "Giao đến" sau khi POS ghi hợp đồng.

## 3. Thư App KH 08.12d + POS trả lời 08.12c — "Từ dùng chung" (chủ quán 08:21: đồng nhất cả trên POS)
| Chỗ | Chữ |
|---|---|
| Trạng thái khi có vị trí | "Đã xác định được vị trí giao hàng" — KHÔNG "Đã định vị", KHÔNG hiện mã Plus Code cho ai (khách lẫn nhân viên) |
| Liên kết bản đồ | "Xem vị trí trên bản đồ ›" |
| Ô ghi chú | "Ghi chú cho shipper" (KHÔNG "Ghi chú cho tài xế"); chữ mờ "VD: Toà B tầng 5, gọi trước khi tới" |
| Ô chữ địa chỉ | "Số nhà, ngõ / ngách, tên đường" |
| Ô Phường | "Phường / Xã" |
| Bill | "Giao về: <tên địa chỉ>" + dòng ghi chú cho shipper |
- Thứ tự ô: Vị trí (khoá, chỉ xem) → Số nhà, đường → (Phường / Xã chỉ khi KHÔNG có vị trí) → Ghi chú cho shipper.
- Thẻ khách gọn: dòng mặc định "<tên>: <chữ địa chỉ>"; không chữ → "<tên>: Đã xác định được vị trí giao hàng". Mở "▾ Địa chỉ" mới thấy ghi chú + "Xem vị trí trên bản đồ".
- Hợp đồng ghi bảng này vào mục "Từ dùng chung" + ghi rõ lúc máy chủ nhận "có vị trí, không chữ" để App bỏ chặn "chữ quá ngắn" đúng lúc.
- Chủ quán 08:45 "nhớ phải có lưu cả ghi chú cho shipper": theo đơn đã có (`pos_giao_chuyen.ghi_chu` ≤ 300); theo địa chỉ `dia_chi_ds[].ghi_chu` (≤ 200) LƯU MÁY CHỦ, chọn địa chỉ → tự điền vào `giao.ghi_chu`
  (sửa được cho riêng đơn). App đang giữ tạm `kh_ghi_chu_giao` trên máy → gửi lên một lần khi có cửa mới.
- Đợt chữ làm TRƯỚC (không đụng dữ liệu), rồi đợt sổ địa chỉ (dữ liệu + hợp đồng).

## 4. Bản mẫu chủ quán đã duyệt (artifact "Demo sổ địa chỉ", 08.12) — thẻ khách POS
- Luôn hiện: "Chị Mai Hương" + chip hạng "Vàng" · "090•••4521" · hai ô "Ví 350.000đ" / "Điểm 1.240" · một dòng "🏠 Nhà · Số 12 ngõ 74 Trường Chinh, Phường Kim Liên" (cắt …).
- Nút dòng (gạch đứt phía trên, chữ xanh, ▸ đóng / ▾ mở): "Địa chỉ (3)" → mỗi địa chỉ một khối: tên (🏠 Nhà / 🏢 Cơ quan / tên tự gõ) + chip "mặc định" + chip "đã xác định vị trí",
  dòng chữ địa chỉ, dòng "Shipper: <ghi chú>", liên kết "Xem vị trí trên bản đồ ›" (mẫu ghi "Xem ghim ↗" — đổi theo Từ dùng chung).
  "Thông tin khách" → ngày sinh, email, thể trạng, nhu cầu. "Lịch sử đơn" → 3 đơn cuối (ngày · mã · món · giao về / tại quầy).
- Một thẻ dùng chung ở Bán hàng, Đơn App, Khách hàng. Ví / điểm luôn hiện (chủ quán chọn "giữ đúng như mẫu").
