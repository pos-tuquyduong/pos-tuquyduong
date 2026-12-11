# SDC-MA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/SDC-MA-1`, cây sạch. HEAD 445fe85 · FETCH_HEAD 445fe85 (bằng nhau — không kéo)
```
445fe85 PHIEU: SDC-MA-1 — sổ địa chỉ quầy tách mã vị trí khi dán (chủ quán chốt 11.12 18:58), chat duyệt kế hoạch thay
96d543b Merge pull request #218 from pos-tuquyduong/viec/NHAN-MON-1
7ec765f PHIEU: NHAN-MON-1 — Phạm vi 085_nhan_mon.js (đánh số lúc gộp), HEAD ĐÃ KIỂM 25fecd48
```

## Tiến độ
- Bước 2 (đọc phiếu, SO-DIA-CHI-1, code thật) · bước 3 (`ke_hoach.md`, agent phụ soát 4 câu — kết luận ghi cuối kế hoạch; chat duyệt thay, làm thẳng).
- Bước 4: bài thử viết TRƯỚC, commit 57a1ee6 + 46f78e6, chạy trên code chưa vá → ĐỎ (`bang_chung_do.txt`).
- Bước 5: vá `server/utils/soDiaChi.js` (kiemDiaChi nhánh chữ), `server/utils/maViTri.js` (MA_NUA_VOI), `client/src/components/TheKhach.jsx` (dòng vị trí ở ô sửa),
  chú thích `server/routes/customers-v2.js`; build `client/dist`.

## Chỗ vá → đột biến (`viec/SDC-MA-1/dot_bien.py`, có ĐỐI CHỨNG; 8/8 BẮT)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| quầy tách mã đầy đủ làm vị trí (`tachMaViTri`) | BV-TACH-MA | M1 |
| chữ không mã → không đụng vị trí cũ | VS-XOA-VI-TRI-CU | M6 |
| còn dấu mã thiếu / sai → 400 MA_VI_TRI_SAI | BV-MA-NUA-VOI | M5 |
| soi dấu mã SAU khi tách | VS-NUA-TRUOC-TACH | M1 |
| mẫu dấu mã bắt cả mã cụt "XXXXXXXX+" | VS-NUA-HAU-2 | M5 |
| lời riêng quầy "dán đủ mã khách gửi" | VS-LOI-CHUNG | M5 |
| chỉ quầy tách — App giữ bỏ mã (App KH không đổi) | VS-TACH-CA-APP | S6b |
| ô sửa địa chỉ có vị trí báo "Đã xác định được vị trí giao hàng" | BV-GD-VI-TRI-SUA | GD13d |

Tên đột biến: BV-TACH-MA, VS-XOA-VI-TRI-CU, BV-MA-NUA-VOI, VS-NUA-TRUOC-TACH, VS-NUA-HAU-2, VS-LOI-CHUNG, VS-TACH-CA-APP, BV-GD-VI-TRI-SUA.

## Nghiệm thu → bằng chứng
1. Thêm / sửa, mã đầu · giữa · cuối → tách, chữ còn lại; báo phí "<mã>, <chữ>": M1 (cuối), M2 (đầu), M3 (giữa, chữ thường → IN HOA), M6b (sửa), M7 (báo phí giả lập), M7c (address mã ĐẦU).
2. Có mã → chữ không bắt buộc; không mã → luật cũ: M3b, M4.
3. Sửa địa chỉ App có vị trí, chữ không mã → giữ vị trí; có mã → thay: M6, M6b.
4. Quầy vẫn không gửi ma_vi_tri / mac_dinh, không đổi mặc định, không xoá: S14 (cũ), M7b; cửa quầy không có route xoá (customers-v2.js chỉ GET / POST / PUT `/:phone/dia-chi`).
5. Màn không hiện mã: M1b, M6b (câu trả quầy), S1 (cũ), GD13d (ô sửa), GD15 (cũ).
6. Mã nửa vời / sai → 400 MA_VI_TRI_SAI "Mã vị trí chưa đúng — dán đủ mã khách gửi (vd 7PG7XRXQ+RC)", không lưu: M5, M5b.
7. App KH, hợp đồng /api/kh không đổi: M8b, S6b (cũ), `thu_HOPDONG_KH.js` (npm test). Không đổi hợp đồng — không phải dừng hỏi.
8. Bài thử 6 ca thư thử + K5: M1–M6 · K5: M8 ("+ Địa chỉ khác"), M8b (App), S28h / S29b (đường chuỗi cũ, tạo khách — cũ) · đột biến 8/8.
