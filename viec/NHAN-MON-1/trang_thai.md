# NHAN-MON-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- HEAD 43f7023 · FETCH_HEAD 43f7023 (bằng nhau — không kéo)
```
43f7023 PHIEU: NHAN-MON-1
194b4f3 Merge pull request #205 from pos-tuquyduong/viec/QUAN-TT-2
1609ca1 QUAN-TT-2: SO CA thu_HOPDONG_KH 188 -> 189 (A16) sau ghep XOA-TB-1
```

## Tiến độ
- Bước 2 (đọc) xong · bước 3 (kế hoạch `ke_hoach.md`, agent phụ soát 4 câu) xong · bước 4: bài thử `cong_cu/thu_NHANMON1.js` viết xong, ĐỎ trên gốc
  (5 đạt · 52 hỏng — `bang_chung_do.txt`, bản nháp). Chưa sửa dòng code nào. **DỪNG vì câu hỏi Phạm vi dưới đây.**

- Kho mở ở dạng nông (thiếu lịch sử) → thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1 đỏ vì `bad revision cbbb809` (không phải lỗi code). Đã
  `git fetch --unshallow origin viec/NHAN-MON-1` (chỉ tải lịch sử) → `npm test`: PASS 214 · FAIL 0 · CẢNH BÁO 1.

- 11.12 (làm tiếp sau Q1 = a): code máy chủ + giao diện + hợp đồng v48 xong, `client/dist` build lại. Bài mới `cong_cu/thu_NHANMON1.js` 79 đạt · 0 hỏng;
  6 bài cũ khoá danh sách trường /menu (+ `thu_KHO1` khoá danh sách cột `pos_products`) thêm `nhan` theo LUAT §6.7 — mỗi bài ĐỎ trên gốc, XANH trên HEAD
  (`bang_chung_do.txt`, đủ dòng `SỐ CA`). Bản mẫu: `ban_mau_pos.html` + `DAC_TA.md` sửa; bài thử chip chờ Q3.

## Chỗ vá → đột biến (`viec/NHAN-MON-1/dot_bien.py`, có ĐỐI CHỨNG; 24/24 BẮT)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| bước nâng cấp: gieo "Mới" mã `moi` | BV-GIEO-MOI | A1b |
| bước nâng cấp: chỉ gieo khi bảng rỗng | VS-GIEO-DOI | A3 |
| sao lưu có `pos_nhan_mon` | BV-SAO-LUU | A5 |
| ghi danh sách chỉ chủ quán | BV-CHI-CHU | B4 |
| xoá nhãn chỉ chủ quán | BV-CHI-CHU-XOA | B4 |
| tên ≤ 20 ký tự | VS-TEN-21 | B3 tên 21 |
| màu trong bộ màu cố định (không đen) | VS-MAU-LA | B3 màu lạ |
| lưu phải đủ mọi id đang có | BV-DU-ID | B3 thiếu một nhãn cũ |
| xoá nhãn gỡ id khỏi mọi món | BV-GO-KHI-XOA | B5 |
| tối đa 2 nhãn mỗi món (ghi) | VS-BO-CHAN-2, BV-QUA-NHIEU | C2 |
| id lạ → NHAN_SAI | BV-NHAN-SAI | C3 id lạ |
| id trùng → NHAN_SAI | VS-NHAN-TRUNG | C3 trùng id |
| không gửi `nhan` vẫn lưu được (K5) | VS-K5-CHAN-OAN | K1 |
| chỉ nhãn đang Hiện | BV-LOC-AN | D4 |
| "Mới" tự động chỉ khi chưa đủ 2 nhãn tích | VS-MOI-BO-DIEU-KIEN | D2 |
| "Mới" tự động chỉ cho món mới | VS-MOI-CU | D4 |
| cắt tối đa 2 khi đọc (dữ liệu cũ) | BV-CAT-2 | D9 |
| menu quầy có `nhan_hien` | BV-NHAN-QUAY | D1 |
| App `/menu` có `nhan` | BV-NHAN-KHACH | F1 |
| App chỉ `{ ten, mau, mau_chu }` (không id nội bộ) | VS-NHAN-KHACH-ID | F1 |
| chip vẽ ở ChipNhan | BV-CHIP | E1 |
| chip nằm trong nút món ở Bán hàng | BV-CHIP-QUAY | E2 |
| form trang món: tích thứ 3 bị chặn + nhắc | BV-NHAC-TOI-DA | C5c |

## Câu hỏi
**Q1 (Phạm vi — cần trước khi viết code).** Phiếu A đòi BẢNG mới `pos_nhan_mon` (bước 077). Sổ `QUYET_DINH_CHU_QUAN.md` dòng 482 (31.10): "bảng mới
nào cũng phải nằm trong sao lưu", và `npm test` khoá luật đó: `cong_cu/thu_SAOLUU2.js` phép D2c (dòng 87–111, gọi từ
`kiem_tra_truoc_khi_giao.js:535`) quét mọi `CREATE TABLE IF NOT EXISTS` của `server/nang_cap/**` → bảng nào thiếu trong `BACKUP_TABLES` của
`server/routes/backup.js` là ĐỎ. `server/routes/backup.js` KHÔNG có trong `## Phạm vi` (NHU-CAU-1 có — `viec/NHU-CAU-1/phieu.md:49`).
Hai cách:
- **(a) — đề xuất:** chat thêm `server/routes/backup.js` vào `## Phạm vi`. Máy thêm ĐÚNG một dòng `{ name: 'pos_nhan_mon', label: 'Nhãn món', key: 'id' }`
  cạnh dòng `pos_nhu_cau` (backup.js:88) + ca thử "pos_nhan_mon trong BACKUP_TABLES". Mọi thứ khác giữ như kế hoạch.
- (b) bỏ bảng, lưu danh sách nhãn trong một khoá `pos_settings` (phiếu mục Ngân sách cho máy chọn) — nhưng nghiệm thu A ghi rõ "tạo bảng
  `pos_nhan_mon`", và cách này phải tự cấp id / tự gỡ khi xoá → máy KHÔNG tự chọn, cần chủ quán / chat xác nhận A đổi.
Bạn chỉ cần trả lời "a" (hoặc "b"); máy làm tiếp `/lam-viec NHAN-MON-1 tiep`.

Chat trả lời Q1 = (a) (commit PHIEU c0e01e24) → làm tiếp 11.12.

**Q2 (dòng Phạm vi số bước — KHÔNG dừng, người gác bảo làm tiếp phần khác).** Chủ quán + chat dặn đặt bước nâng cấp số **078** (main đã có 077), nhưng
`## Phạm vi` vẫn ghi `server/nang_cap/077_nhan_mon.js` → người gác chặn ghi `078_nhan_mon.js` (`[G5-NGOAIPV]`) và cổng A6 cũng sẽ báo. Máy tạm đặt
`server/nang_cap/077_nhan_mon.js` (đúng Phạm vi; bài thử tìm số bước theo tên file `*_nhan_mon.js`, không viết cứng 77). Đề xuất: chat đổi dòng Phạm vi
thành `server/nang_cap/078_nhan_mon.js` → máy `git mv` sang 078 (một commit, không đổi nội dung); hoặc chat đánh số lại lúc gộp như phiếu A đã ghi.

**Q3 (dòng Phạm vi bản mẫu — KHÔNG dừng, làm tiếp phần khác).** Nghiệm thu đòi "`chay_thu.sh` thêm ≥ 1 phép chip". Người gác chặn tạo
`ban_mau_pos/thu/thu_nhan.js` (`[G-LUAT]`: `ban_mau_pos/` là file luật, Phạm vi phải ghi ĐÚNG TÊN, glob `ban_mau_pos/thu/**` không mở được). Bản mẫu
(`ban_mau_pos.html`, 2 món giả có nhãn) và `DAC_TA.md` đã sửa (đúng tên trong Phạm vi) — `chay_thu.sh` vẫn 235 đạt · 0 hỏng. Bài thử 5 phép đã viết sẵn
và chạy thử ngoài kho: trên bản mẫu mới 5 đạt · 0 hỏng, trên bản mẫu gốc 2 đạt · 3 hỏng. Đề xuất: chat thêm dòng `ban_mau_pos/thu/thu_nhan.js` vào
`## Phạm vi` → máy chép file vào, ghi `DAC_TA.md` §7 thành 240, chạy `chay_thu.sh` (phải 240 đạt · 0 hỏng).

## Phát hiện
- Màn khách (màn hình quay về phía khách, `server/utils/manKhach.js` dòng 118–127 `layMenu`: chỉ chép key, ten, gia, nhom, anh, het, la_topping, hang) sẽ KHÔNG có chip nhãn; phiếu
  nói "hiện ở TẤT CẢ (màn Bán hàng ở quầy, App, web)" — màn khách không nằm trong danh sách đó và không trong Phạm vi → không làm, chat quyết có cần.
- Màn xem trước App `GET /products/nhom/xem-truoc` không có nhãn — tương tự, không làm.
