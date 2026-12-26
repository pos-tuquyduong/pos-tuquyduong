# DOC-BAO-CAO-3 — cửa đọc Chi Mai bản 3: tiền mặt và tiền tài khoản từng ngày, tiền đang giữ của khách, món làm sẵn bị bỏ

<!-- Chat POS bàn 54 soạn 26.12.2026 20:55 từ thư `YEU_CAU_CHIMAI_GUI_POS_26122026b.md`. Chủ quán 26.12 20:35 (nói với chat Chi Mai): "cần có cả báo cáo tiền mặt và tiền trong tài khoản";
     20:16: muốn thấy "khách đang nạp bao nhiêu". Model: **Opus**. CHẠY THẲNG tới hết: chỉ ĐỌC, không đường tiền nào đổi. -->

**Đọc trước:** `HOP_DONG_CHI_MAI.md`, `server/chimai/*`, `viec/DOC-BAO-CAO-2/phieu.md` + `trang_thai.md`, `server/utils/doiSoat.js` (`cauDongTienSo`, `tienTheoSo`, `soSach`), `server/utils/viKhach.js` (`sqlDonNap`, `sqlDonGift`),
`server/kenh/duLieu.js` (sổ sàn chuyển tiền), `server/kho/banHang.js` (`canCuaItems`), `server/kho/tinh.js` (`SU_CO`), `server/kho/lamLai.js`.

## Việc
Chỉ THÊM cửa; mọi cửa, trường bản 2 giữ nguyên tên, nghĩa, số. `PHIEN_BAN: 3`, nhật ký, khối máy đọc, `tinh.CUA` (thẻ Kết nối Chi Mai tự hiện theo).

1. **`GET /tien?tu&den`** (ưu tiên số 1) — mỗi ngày × hộ × cách một dòng: `ma` = `tien:<ngay>:<ho>:<cach>`, `ngay, ho, cach` (`tien_mat` | `chuyen_khoan`), `ban, thu_no, nap, tra_ra` (đều là số dương), `rong` = ban + thu_no + nap − tra_ra.
   - Lấy từ `cauDongTienSo` (đã xuất, nhận hàm `loc`): bọc câu đó lại, KHÔNG chép công thức. `nap` = nạp tay + tiền đơn nạp ví + đơn bán gift card (nhận bằng `sqlDonNap`); phần còn lại của `ban` là tiền bán hàng.
   - Hộ: dòng gắn đơn → hộ của ĐƠN (hoàn / huỷ trừ vào hộ của bill gốc, luật chủ quán 25.12); nạp tay → hộ ghi trên dòng ví; NULL = hộ 1.
   - Khớp: Σ mọi hộ một ngày BẰNG `tienTheoSo(ngày, ngày, cách)` từng cột (ban + nap ở đây = ban + nap_vi bên đó) và `rong` bằng nhau. Ngày × hộ × cách không có đồng nào thì không có dòng.
2. **`GET /san-ve?tu&den`** — tiền sàn (Grab, Shopee…) đã chuyển về, theo sổ quán ghi: mỗi kênh × tuần một dòng, số MỚI NHẤT của tuần: `ma` = `sv:<tien_to>:<tuan_tu>`, `kenh, tuan_tu, tuan_den, so_tien, ngay_ghi`. Lọc theo `tuan_tu` trong khoảng.
   POS chỉ biết theo TUẦN, không biết ngày tiền vào tài khoản → không nhét vào `/tien`, nói rõ trong hợp đồng.
3. **`GET /giu-khach`** (không tham số ngày) — đúng MỘT dòng tại lúc hỏi: `ma` = `gk:<ngày>`, `ngay, tien_nap, thuong_nap, qua, gift_chua_nhap, goi_chua_lay`.
   - Ba số đầu BẰNG `soSach().giu_ho` tới hôm nay. `gift_chua_nhap` = tiền khách đã trả cho thẻ quà còn hạn dùng, chưa nhập, chưa huỷ. `goi_chua_lay` = giá trị phần chưa lấy của gói còn dùng, CÙNG phép chia `tinh.chiaGoi` (Σ giao + trả lại + hết quyền + phần này = tiền gói).
   - Không theo khách, không SĐT.
4. **`GET /mon-bo?tu&den`** — món LÀM SẴN bị bỏ, theo ngày duyệt × món × loại: `ma` = `mb:<ngay>:<mon_id>:<loai>`, `ngay, mon_id, mon, loai, so_phan`. `loai`: `hong` (gồm hỏng, đổ vỡ), `het_han`, `noi_bo`, `khac`, `lam_lai` (làm lại ly, đồ đã pha rồi bỏ của đơn huỷ), `kiem_ke` (thiếu dương, dư âm).
   Dùng lại hằng của kho, cùng vị từ phiếu đã duyệt với `/tieu-hao`. Khớp: với mỗi món làm sẵn, Σ làm ra (`/pha-che.so_ra`) − Σ bán − Σ `/mon-bo` − Σ dùng làm thành phần = tồn POS; lệch loại nào thì ghi nguyên nhân, không nắn số.
5. **Trả lời câu hỏi của Chi Mai bằng code đã đọc** (ghi vào hợp đồng): món pha tại chỗ có thành phần là món làm sẵn (gói trà, topping nấu sẵn) thì lúc bán có dòng nào ở `/tieu-hao`, `/cong-thuc` không?
   Nếu KHÔNG: thêm cửa mới `GET /cong-thuc-mon-san` (`ma, mon_id, mon, co, tp_mon_id, so_phan` cho 1 ly) để Chi Mai tính đủ chi phí. Không thêm dòng lạ vào `/cong-thuc`. Nếu POS hôm nay không cho cài kiểu đó thì chỉ ghi câu trả lời.
6. Hợp đồng thêm mục "Tiền mặt và tiền tài khoản" bằng lời thường: số này là tiền VÀO RA theo sổ POS, không phải số dư ngân hàng; khoản quán tự chi ngoài POS không có ở đây.

**KHÔNG làm trong việc này:** `GET /ket` (két từng ngày, từng hộ). DONVI-1b đang tách két theo hộ và đổi `soKet`; làm trước là phải làm lại. Ghi Phát hiện, chat mở sau.

## Nghiệm thu
- Bài thử `cong_cu/thu_DOCBAOCAO3.js` đỏ trên gốc → xanh; đột biến VS- + BV- từng vế, có đối chứng. Ca K5: chín cửa bản 2 trả y nguyên từng dòng trên cùng dữ liệu.
- Số TÍNH TAY cho một ngày có đủ: bán tiền mặt có làm tròn và tiền trả lại khách để lại, bán chuyển khoản, trả một phần ví, thu nợ đơn cũ, nạp tay, gói nạp ở quầy, bán gift card, đơn mua gói, huỷ đơn (có mã lý do, không mã, khách lẻ), hoàn có duyệt
  tiền mặt / chuyển khoản / vào ví, đơn thử, đơn sàn; hai hộ, có đơn hộ 1 hoàn lúc hộ 2 đang bán. Σ hai hộ = Đối soát.
- Tổng ngẫu nhiên ≥ 300 đơn (in hạt giống): `/tien` khớp `tienTheoSo` từng ngày từng cách, sai 0 đồng.
- Không SĐT, tên khách, từng đơn. Trần, trang, 366 ngày, nhật ký, 401 / 404 như bản 2. Đo cỡ một lần kéo 7 ngày đủ mọi cửa.
- `thu_DOCBAOCAO1`, `thu_DOCBAOCAO2` xanh (danh sách cửa khoá BẰNG thì sửa đúng dòng danh sách, LUAT §6.7). `npm test -- --day-du`, `node tu_chay/cong.js chay` ĐẠT.
- Soạn sẵn `viec/DOC-BAO-CAO-3/thu_chi_mai.md` (chat gửi): cửa mới, nghĩa từng trường, ví dụ số.

## Phạm vi
- viec/DOC-BAO-CAO-3/**
- server/chimai/**
- HOP_DONG_CHI_MAI.md
- cong_cu/thu_*.js
- client/src/pages/CaiDat/KetNoiChiMai.jsx
- client/dist/**
- kiem_tra_truoc_khi_giao.js

## Việc song song
- **DONVI-1b** đang sửa `server/utils/doiSoat.js` (lọc hộ cho `cauDongTienSo` / `tienTheoSo`, `soKet` theo hộ): việc này KHÔNG sửa file đó, chỉ gọi hàm đã xuất. Vế lọc hộ đặt ở MỘT hàm nhỏ trong `server/chimai/`, chú thích để chat thay bằng hàm của DONVI-1b lúc ghép.
- COMBO-1c, KHACH-TQ-1, ND-HEN-1: không trùng file, trừ `kiem_tra_truoc_khi_giao.js` (chỉ thêm dòng chạy bài) và `client/dist`.

## Đổi cấu trúc DB
không. Thấy cần thì DỪNG, ghi `## Câu hỏi`.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không công thức tiền thứ hai. Không sửa `server/utils/doiSoat.js`, `server/routes/**`, `server/ho/**`. Không cửa ghi. Không trả SĐT, tên khách, từng đơn.
- Chỉ push `git push -u origin viec/DOC-BAO-CAO-3`. Không đụng `main`, không merge, không tạo PR.
