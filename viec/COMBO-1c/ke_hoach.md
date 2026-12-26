# Kế hoạch COMBO-1c — bán combo trên App khách + trọng tài tính tiền combo

Phiếu cho CHẠY THẲNG. Đọc code ở HEAD `ee35a16` ngày 26.12.2026. Gốc so sánh = `origin/viec/COMBO-1b`.

## 1. Đo trước khi làm (code chưa sửa)
- `node cong_cu/khop/chay.js` → 45 đơn · 15962 phép · **228 chỗ hỏng** — có TRƯỚC việc này. Ba nguyên nhân đã truy:
  1. Trọng tài làm tròn giảm hạng theo DÒNG (`trong_tai.js` `giaLuatB`), máy chủ theo TỪNG LY (`giaHang.js`) — chủ quán đổi luật 23.12 (SUA-TIEN-1 Q4); phiếu
     SUA-TIEN-1 hẹn đổi trọng tài ở việc sau, chưa ai làm.
  2. `don.mon[]` của App hiện giá GỐC (hợp đồng v67, SUA-TIEN-1 P3), bảng `MON_APP` còn chờ giá sau giảm.
  3. Bill Giờ vàng in giá gốc từng món + một dòng "Giảm Giờ vàng" (hợp đồng v67, P16), bảng còn chờ giá sau giảm.
- `node cong_cu/thu_KHOPTIEN1.js` → 106 đạt · 0 hỏng.
- **Cách xử:** đơn CŨ giữ nguyên (không đổi luật món lẻ, không đụng 228 dòng — ghi Phát hiện). Đơn CÓ COMBO theo đúng ba luật chủ quán đã chốt ở trên
  (cờ `theo_ly` + giá gốc ở món App), nên phải **0 lệch**; lệch nào còn là lệch thật.

## 2. Phương án
| Phần | A (chọn) | B (bỏ) |
|---|---|---|
| Danh sách combo cho App | `dsComboApp` ở `chuong-trinh.js`, đọc một lần `layMenuQuay()` để có mã, tên, còn hàng. ~35 dòng. Không combo nào chạy → không truy vấn thêm | Gọi `kemTen` rồi tra mã từng món: N+1, không biết còn hàng |
| Dịch dòng combo | `donApp.docGio` + `dungItems` → dòng `combo_id` của quầy, `moCombo` tự kiểm. ~40 dòng | App tự bung thành món lẻ: hai đường tiền — trái phiếu |
| Gom dòng ra App | `baoGia` cắt đúng N dòng máy chủ theo số ô của dòng giỏ; `chiTietDon` gom theo `combo_so` + `docComboDon`. ~45 dòng | Lưu JSON combo vào đơn: thêm cột — phiếu cấm |
| Bill App | bật `gom: true` của `dungHoaDon` (hàm quầy), `detTo` đi theo số thứ tự dòng gốc. ~12 dòng | Viết hàm gom thứ hai: trùng |
| Nơi còn liệt kê món lẻ | MỘT hàm `gomDongCombo` (utils/combo.js) cho đơn giao + bill chờ thu; thẻ khách thêm một mẩu SQL cạnh `COT_MON` (donQuay.js) | Sửa từng màn hình: 4 chỗ lệch nhau |
| Trọng tài | mở rộng `cong_cu/khop` (combo thành các dòng mang phần chia) | bộ so riêng: hai trọng tài |
Ước lượng: máy chủ ~230 dòng / 9 file, bài thử + khop ~900 dòng, hợp đồng ~90 dòng. Rủi ro cao nhất: ghép dòng giỏ ↔ dòng máy chủ sai chỗ (khoá bằng ca hai combo + món lẻ xen giữa).

## 3. Quyết định nhỏ (theo phiếu, ghi để người sau biết)
1. `combo[]` là khoá RIÊNG cạnh `data` ở `/menu`; không combo → `combo: []`. `data[]` và `/chuong-trinh` không đổi.
2. `het_hang` = món mặc định của một ô đã ngừng bán (máy chủ chặn cả combo — `moCombo`), HOẶC một ô không còn món nào bán được. Mỗi lựa chọn thêm `con_hang` (nghĩa như `data[].con_hang`) để App làm mờ.
3. `gia_hang[]` cùng dạng `/menu` `{ hang_id, gia }`: % hạng riêng của combo áp TỪNG PHẦN CHIA (đúng phép đơn), gọi `giaHangMon` + `ptHangCt` + `chiaGiaCombo` — không công thức mới.
4. Món trong combo thuộc nhóm tắt "hiện trên App" vẫn bán được TRONG combo (công tắc đó là về danh sách món lẻ); đặt lẻ vẫn `MON_KHONG_BAN`.
5. Dòng combo trả ra: `thanh_tien` = tổng MỌI dòng máy chủ ghi của combo (gồm chênh + topping) → phép cộng của App cũ (`Σ thanh_tien + topping` = tạm tính) vẫn đúng. `ten` món bên trong gồm cỡ như mọi `ten` khác, `co_ten` là chữ cỡ riêng.
6. `so_mon` / `mon_dau`: một combo = MỘT món, tên = tên combo (như `COT_SO_MON` của 1b), không nhảy số trước / sau khi trả.
7. Mã % bị gỡ ở báo giá → `maDung = null`, chỉ với mã lỗi `COMBO_CHI_VOUCHER_TIEN`; các mã lỗi khác giữ y đường cũ (`VOUCHER_DANG_GIU` vẫn phải chặn cứng).

## 4. Ảnh hưởng
**ĐỔI:** `/menu` (+`combo`), `/gio/bao-gia`, `/don`, `/don/:ma`, `/don` (đơn có combo), bill App của đơn có combo (thu_COMBO1b B4c đổi theo — phiếu B5), danh sách đơn giao, bill chờ thu, thẻ khách, đơn App chờ ở quầy, báo sự cố món trong combo.
**GIỮ NGUYÊN (mỗi thứ một ca K5):** `data[]` của `/menu` + `/chuong-trinh` từng byte · băm giỏ App cũ (khoá gửi đang sống) · giỏ không combo: báo giá, đặt, đơn, bill từng byte · `mon_tom_tat` / đơn giao / chờ thu của đơn không combo · báo sự cố món LẺ kể cả khi món đó cũng nằm trong combo · mã hỏng khác combo ở báo giá · đơn trước combo sau khôi phục.
**KHÔNG đụng:** `moCombo`, `chiaGiaCombo`, `uuDai`, `giaHang`, đường đơn sàn, `giuCho.js` (đã chụp `combo_chup` + `le` — chỉ thêm ca).

## 5. Ca thử ↔ nghiệm thu (`cong_cu/thu_COMBO1c.js`; T = trọng tài `cong_cu/khop`)
| Phiếu | Ca |
|---|---|
| A1 dạng đọc | A1a đủ trường, mã `unique_id`, không id nội bộ · A1b kênh quầy / tắt / hết hạn không có · A1c giá hạng = giá đơn thật ghi · A1d het_hang, con_hang · A1e ảnh qua đường cũ |
| A2 App cũ | A2a bỏ `combo` ra thì giống từng byte · A2b `/chuong-trinh` không có combo |
| B1 dòng giỏ | B1a đặt thật = quầy đặt cùng combo, từng dòng · B1b combo kênh quầy → `COMBO_KHONG_HOP_LE` · B1c giá / chênh App gửi không đọc |
| B2 kho | B2a món trong combo + món lẻ cộng dồn · B2b topping trong combo cộng dồn |
| B3 voucher | B3a voucher tiền · B3b voucher % / theo món → `voucher_loi`, tổng đúng, không tiêu · B3c mã % gỡ → đặt được, mã không bị đếm · B3d combo tắt voucher · B3e `vouchers_xet` mờ đúng cái |
| B4 trả lời | B4a một dòng + `thanh_phan`, tiền = Σ dòng ghi · B4b hai combo + món lẻ xen giữa không lẫn |
| B5 đọc đơn | B5a chưa trả = đã trả · B5b đơn mua ở QUẦY · B5c bill gom + "không tích điểm" · B5d phép cộng của App cũ · B5e danh sách so_mon, mon_dau |
| B6 phiên QR | B6a đổi giá món · B6b sửa / tắt combo lúc khách đang quét |
| B7 nơi liệt kê | B7a dsQuay · B7b đơn giao · B7c thẻ khách · B7d chờ thu |
| B8 sự cố | B8a chặn món trong combo, chỉ sang "Làm lại" · B8b món lẻ cùng mã vẫn đền, trần không cộng món combo |
| C1–C2 | T: luật chia số tính tay + 21 đơn cố định `CB01…CB20` + `CB11b`, so mọi nơi |
| C3 | T: `--combo --so 500 --hat 7`, in hạt; hạt cũ không combo sinh y như trước |
| C4 sổ | C4a huỷ · C4b hoàn cả đơn · C4c làm lại một món · C4d `pos_don_combo` khớp dòng |
| C5 dữ liệu | C5a sao lưu → khôi phục · C5b đơn trước combo · C5c sửa / xoá combo không đổi bill cũ |
| C6 nhập sai | C6a… mỗi kiểu sai một ca · C6z hai lần cùng `khoa_gui` song song → một đơn |
| D hợp đồng | thu_HOPDONG_KH (v74) · `--xuat` |

## 6. Đường song song phải canh (K4)
Tạo thân đơn: `baoGia` · `datDon` (taoPhien) · báo giá lại khi giá đổi — cùng `d.items`. Đọc đơn: `than` (chưa trả) · `pos_order_items` (đã trả) · bill. Băm giỏ: `chon` chỉ thêm KHI CÓ. Lý do phiên hỏng: `LY_DO_NGAN` thêm combo trước dòng voucher.
Luồng hợp lệ không được chặn (K5): giỏ chỉ combo · combo + món lẻ + thẻ hạng · combo giao tận nơi · combo trả ví / vi_qr · chọn đúng món mặc định · món cỡ lớn · App cũ không gửi `chon`.

## 7. Bổ sung sau khi agent phụ soát kế hoạch (4 câu)
Ra ngoài phạm vi: không file nào. Cách ngắn hơn: bản nháp định cắt "N dòng máy chủ theo số ô"; đổi sang ghép theo `combo_so` máy chủ đã trả (combo thứ k trong giỏ ↔ `combo_so` = k; món lẻ = `combo_so` trống) — ngắn và không lệch được.
Chỗ sót đã đưa vào:
| # | Sót | Xử |
|---|---|---|
| 1 | `giaoHang.js` "Bỏ đi" (huỷ chuyến) gộp món lẻ + món trong combo cùng mã theo giá CAO NHẤT → hàng hỏng ghi dư | sửa câu gộp: món trong combo gộp theo đúng phần giá của nó; ca B7e |
| 2 | Trần đền món LẺ (`damages.js`) đang cộng cả dòng trong combo | loại dòng có `combo_so` ở đủ 4 chỗ của route; ca B8b |
| 3 | `layMenuQuay` chỉ trả món đang bán → món mặc định ngừng bán không có tên / mã | tra thêm đúng món thiếu; ca A1d |
| 4 | `thanLoi('COMBO_…')` sập (bảng lời ở `kh/loi.js` ngoài phạm vi) | dựng thẳng `{ status, body: { error, code } }`, thêm mã vào `GIU_MA` |
| 5 | `so_mon`: App đếm số lượng, quầy đếm dòng | App: combo × 3 = 3, trước và sau khi trả như nhau; ca B5e |
| 6 | Giờ gọi tài xế đếm ly pha | giữ `soMonDon` trên dòng thật, chỉ gom chữ hiển thị |
| 7 | Dòng "không tích điểm" không có số lượng → "undefined x" | `detTo` có nhánh riêng; ca B5c |
| 8 | Không đặt `loai: 'combo'` ở dòng giỏ / đơn: `datDon`, `dsQuay` lọc `!loai` để biết món phải pha | nhận ra combo bằng `thanh_phan` |
| 9 | A3 (cỡ cố định, topping theo trần chung) chưa có ca | ca A3a, A3b |
Ngoài phạm vi, ghi Phát hiện: `diemThat.js` `tienHoanTinhDiem` gom theo mã món, không tách combo.
