# GIAO-TOA-DO-1 — kế hoạch (việc thường, chạy thẳng)

## 0. Đã đọc (main 7e14544 = HEAD 169b686)
- `server/utils/giaoHang.js:124–144` taoBaoPhi: lưu `d.lat ?? bp.lat`, `d.lng ?? bp.lng` (dòng 141), trả lời dòng 142 không có toạ độ.
- `server/utils/ahamove.js:53` `so()` → số hữu hạn hoặc null; `baoPhi` :67–77 lat/lng = `so(path[1].lat/lng)`; `chiTietDiaChi` :132 trả cặp đủ hoặc null.
- `server/routes/kh/giao.js:54–55` danh sách trắng trả lời; chú thích dòng 8 "không toạ độ" → sửa cùng (K1 TU-CHAY-6).
- `server/routes/giao-hang.js:15,25` quầy `res.json({ success, ...kq })` → nhận `toa_do` tự động, KHÔNG sửa file này (ngoài Phạm vi, không cần).
- `cong_cu/thu_HOPDONG_KH.js:104–106, 315` khoá PHIEN_BAN = phien_ban, nhật ký có dòng vN, mỗi trường `tra` CÓ MẶT (không so bằng danh sách)
  → chỉ cần thêm `toa_do` vào `tra` của khối máy đọc; KHÔNG phải sửa bài này.

## 1. Máy chủ (giaoHang.js)
- A (chọn): hằng `KHUNG_VN` + hàm `toaDoXem(lat, lng)`; trong taoBaoPhi tính `lat`, `lng` MỘT lần, dùng cho INSERT và cho `toa_do`; log
  `[GIAO] toa_do co|khong` (vòng sửa 1: ngay sau khi Ahamove trả phí hợp lệ, TRƯỚC chặn quá km — xem trang_thai.md). ~8 dòng, 1 file.
- B: đọc lại dòng pos_giao_bao_phi sau INSERT rồi tính `toa_do` — thêm một câu đọc CSDL, không cần (cùng biến đã là "đúng cặp đã lưu"). Loại.
- Rủi ro: đổi biến của INSERT → bài thử so lat / lng đã lưu và km / phí / can_xac_nhan với gốc.

## 2. Cửa App (routes/kh/giao.js): thêm `toa_do: kq.toa_do` vào danh sách trắng + sửa chú thích dòng 8. ~2 dòng.
## 3. Hợp đồng: PHIEN_BAN 24→25, NGAY, bảng cửa, khối máy đọc (`tra` + phien_ban), "Ghi chú v25", nhật ký v25. Không mã lỗi mới.
## 4. kiem_tra_truoc_khi_giao.js: thêm `chayBaiThat('cong_cu/thu_GIAOTOADO1.js')` cạnh GIAO-4.

## 5. Ca thử (cong_cu/thu_GIAOTOADO1.js) ↔ Nghiệm thu
| Ca | Nghiệm thu |
|---|---|
| T1 Ahamove trả path[1] lat/lng trong VN → quầy `toa_do` = {lat,lng} = đúng cột lat/lng dòng pos_giao_bao_phi (so bằng) | A1, A3, A5 |
| T2 Ahamove không trả path[1] → `toa_do` null | A1, A5 |
| T3 lat rỗng · T4 lat chữ `abc` · T5 `NaN` · T6 thiếu lng → null | A1, A5 |
| T7 ngoài khung: lat 7.99 / 24.01, lng 101.99 / 110.01 → null; sát trong: 8 / 24 / 102 / 110 → có (K3 ngưỡng hai phía) | A1, A5 |
| T8 cách gợi ý (d.lat có) + Ahamove trả path[1] KHÁC → `toa_do` = toạ độ gợi ý = dòng đã lưu | A1, A5 |
| T9 km / phi / can_xac_nhan / het_han / dia_chi / dia_chi_ahamove / loai_xe: có toạ độ và không toạ độ cho cùng giá trị; khoá trả lời = khoá cũ + toa_do | A1, A5 |
| T10 App `POST /api/kh/giao/bao-phi` → `toa_do` = dòng đã lưu (có) và `null` (không) | A2, A5 |
| T11 log đúng MỘT dòng `[GIAO] toa_do co` / `khong` mỗi báo phí, không số toạ độ, không địa chỉ | A4 |
| T12 quá km → 400 như cũ, không `toa_do` trong trả lời; log một dòng `khong` (T12) / `co` khi Ahamove có toạ độ (T12b) — vòng sửa 1–2 | A1 (không đổi chặn quá km), A4 |
| T13 hợp đồng: `tra` của /giao/bao-phi có `toa_do`, bảng cửa nhắc `toa_do`, có "Ghi chú v25" nhắc `toa_do` | A2 |
| H1 hai báo phí cùng lúc, toạ độ khác nhau → mỗi cái đúng toạ độ của dòng mình | A1 |
| `thu_HOPDONG_KH.js` xanh | A2, A5 |
- Đột biến (`dot_bien.py`): VS-tra-bp-lat (trả bp.lat dù đã lưu d.lat) · BV-khung (bỏ kiểm khung) · VS-khung-mot-phia · BV-kh-truong (bỏ trường ở /api/kh) · BV-log.
- Luồng hợp lệ KHÔNG bị chặn (K5): việc chỉ thêm trường, không phép chặn mới; báo phí không toạ độ vẫn 200 đủ trường cũ (T2, T9); cách gợi ý (T8); quầy (T1); App (T10).
- Đường song song (K4): mọi chỗ trả kết quả taoBaoPhi — `grep -rn "taoBaoPhi" server` → giaoHang.js (định nghĩa + export), routes/giao-hang.js:25 (spread),
  routes/kh/giao.js:52 (danh sách trắng). Đường gọi xe dùng cột lat/lng đã lưu — không đổi.

## 6. Agent phụ soát kế hoạch (4 câu) — đã xử lý
1. Ngoài Phạm vi / Cấm: không.
2. Ngắn hơn: giữ H1 (rẻ, khoá "mỗi báo phí đúng dòng mình"); T3–T6 thật ra đi qua `so()` của ahamove.js:53 — giữ vì khoá hành vi cả đường; đột biến khung do T7 bắt.
3. A6 chưa có ca: thêm — `npm test`, `--day-du`, `node tu_chay/cong.js chay` ở bước 6 / 11.4; `BAO_APPKH.md`; CHƯA KIỂM: Ahamove thật có trả lat/lng ở estimate không.
4. Đường song song: `danhSach` (giaoHang.js `SELECT c.*` pos_giao_chuyen) đã trả lat/lng thô cho màn Giao hàng quầy từ GIAO-1 — không phải trả lời
   báo phí, ngoài mục tiêu; để nguyên, ghi Phát hiện.
