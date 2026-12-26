# ND-HEN-1 — Hẹn giờ đăng nội dung App (`/api/nd` bản 2)

<!-- Chat POS bàn 54 soạn 26.12.2026 20:55. Nguồn: thư `YEU_CAU_APPKH_GUI_POS_25122026_HENGIO.md` và trả lời `TRA_LOI_POS_GUI_APPKH_25122026_HENGIO.md`. Chủ quán duyệt khu Quản trị App bản 3 (nút Đăng kèm hẹn giờ) 25.12 17:31.
     Model: **Opus**. CHẠY THẲNG tới hết. Không đụng tiền, khách, đơn, kho. Màn hình do App KH làm; POS chỉ thêm cửa. -->

**Đọc trước:** `HOP_DONG_API_ND.md`, `server/nd/*`, `server/thong_bao/gui.js` (nhịp 60 giây, gửi bù khi máy chủ thức), `viec/ND-API-1/phieu.md`, `cong_cu/thu_NDAPI1.js`.

## Việc (chỉ THÊM; App bản cũ chạy y nguyên)
1. **Bước nâng cấp `server/nang_cap/116_nd_hen.js`** — bảng `nd_hen`: `id, luc` (giờ đăng), `gia_tri` (JSON khoá → giá trị, chụp LÚC HẸN), `so_muc, ghi_chu, nguoi, tao_luc, trang_thai` (`cho` / `xong` / `huy` / `loi`), `so_ban, xong_luc, ly_do`. Số 116 chat đã cấp.
2. **`POST /cap-nhat`** nhận thêm `luc` (giờ Việt Nam `YYYY-MM-DDTHH:mm:ss`):
   - Không gửi `luc` → y như hôm nay, từng byte.
   - Có `luc` → kiểm như đăng ngay (`ban_goc` đúng bản đang chạy, có nháp, tổng ≤ 1 MB), phải SAU bây giờ và không quá 366 ngày → tạo lịch, trả `{ hen: { id, luc, so_muc } }`, không tạo bản. Sai dạng / đã qua → 400 `GIO_HEN_SAI`. Quá 20 lịch đang chờ → 400 `QUA_NHIEU_HEN`.
   - Nháp GIỮ NGUYÊN sau khi hẹn.
3. **`GET /hen`** (quyền `nd_xem`) → `data[] { id, luc, nguoi, so_muc, khoa[], ghi_chu, trang_thai, ly_do }`: lịch đang chờ (sớm trước) và lịch `loi` trong 7 ngày. **`DELETE /hen/:id`** (quyền `nd_cap_nhat`) → huỷ lịch đang chờ, nháp vẫn còn; lịch đã đăng / đã huỷ / không có → 404.
4. **Tới giờ:** nhịp riêng trong `server/nd/` (cùng khuôn `batNhip`: chạy ngay lúc khởi động rồi mỗi 60 giây; máy chủ ngủ dậy thì đăng bù).
   - Trong MỘT giao dịch: giành lịch (`UPDATE … WHERE id = ? AND trang_thai = 'cho'`, kiểm `changes`) → bản mới = bản ĐANG CHẠY lúc đó + các khoá của lịch → dùng hàm `doiBan` đang có. Chỉ ghi đè đúng khoá trong lịch; thay đổi khác từ lúc hẹn không mất. Không bao giờ đăng hai lần.
   - Nháp có giá trị GIỐNG HỆT giá trị vừa đăng thì xoá; nháp đã sửa tiếp sau lúc hẹn thì giữ.
   - Hai lịch cùng khoá, khác giờ: giữ cả hai, tới giờ nào chạy lịch đó. Nhiều lịch quá giờ (ngủ dậy): chạy lần lượt theo `luc`, rồi `id`.
   - Tới giờ mà tài khoản người hẹn đã bị khoá hoặc mất quyền `nd_cap_nhat` (đọc lại qua `cauNoi.js`) → KHÔNG đăng, `trang_thai = 'loi'`, `ly_do` lời thường. Quá 1 MB → cũng `loi`. Lỗi mạng kho → giữ `cho`, nhịp sau thử lại. Một lịch lỗi không chặn lịch khác.
5. **Nhật ký** `nd_nhat_ky`: thêm việc `hen`, `huy_hen`, `dang_hen` (kèm người hẹn), `hen_loi`. Cập nhật danh sách `VIEC` để tệp Xuất có việc mới nhập lại được.
6. **Xuất / Nhập toàn bộ, sao lưu:** tệp xuất thêm `hen[]` (chỉ lịch đang chờ); nhập tệp CŨ không có `hen` vẫn được; kho có lịch chờ không phải kho trống. Nhập lịch có `luc` đã qua → vào trạng thái `loi`, KHÔNG tự đăng ngay. Khai bảng mới ở `server/routes/backup.js` và
   danh sách "dọn dữ liệu thử không đụng" `server/utils/donThu.js` cùng chỗ các bảng `nd_*`.
7. **Hợp đồng** `HOP_DONG_API_ND.md` → `PHIEN_BAN: 2`, nhật ký, khối máy đọc. Ghi rõ: giờ đăng có thể trễ tối đa khoảng một phút. Soạn sẵn `viec/ND-HEN-1/thu_app_kh.md` (chat gửi).

## Nghiệm thu
- Bài thử `cong_cu/thu_NDHEN1.js` chạy máy chủ thật trên kho tạm, đỏ trên gốc → xanh; đột biến VS- + BV- từng vế, có đối chứng. Giờ giả lập được (truyền hàm giờ), không ngủ chờ thật.
- Ca bắt buộc: hẹn → tới giờ đúng một bản mới · hai nhịp chạy cùng lúc chỉ một bản · máy tắt qua giờ hẹn, bật lại đăng bù một lần · bản đang chạy đổi sau lúc hẹn, thay đổi đó còn nguyên · nháp sửa tiếp sau hẹn còn nguyên · huỷ đúng lúc tới giờ (một bên thắng, không cả hai) ·
  người hẹn bị khoá · giờ ngay trước / đúng / sau bây giờ · múi giờ máy chủ UTC · không `luc` thì trả lời giống từng byte · thiếu quyền 403 · quay lại bản cũ không đụng lịch.
- `thu_NDAPI1` xanh (phép đếm dòng `index.js` và danh sách cửa khoá BẰNG: sửa đúng con số / danh sách, LUAT §6.7). `npm test -- --day-du`, `node tu_chay/cong.js chay` ĐẠT.

## Phạm vi
- viec/ND-HEN-1/**
- server/nd/**
- server/nang_cap/116_nd_hen.js
- server/index.js
- server/routes/backup.js
- server/utils/donThu.js
- HOP_DONG_API_ND.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

(`server/index.js`: chỉ thêm MỘT dòng bật nhịp, cạnh dòng `thong_bao/gui … batNhip`.)

## Việc song song
KHACH-TQ-1 cũng thêm dòng ở `server/index.js` và đổi số đếm trong `thu_NDAPI1.js`, sẽ gộp TRƯỚC: thêm gọn một dòng, chat ghép số đếm. COMBO-1c, DONVI-1b, DOC-BAO-CAO-3: không trùng file, trừ `kiem_tra_truoc_khi_giao.js` (chỉ thêm dòng chạy bài).

## Đổi cấu trúc DB
có: chỉ THÊM bảng `nd_hen` (bước 116).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không đổi / xoá tên cửa, trường, mã lỗi đang dùng của `/api/nd`. Không đọc bảng `pos_*` ngoài `cauNoi.js`. Không đụng `/api/kh`, tiền, khách, đơn, kho.
- Chỉ push `git push -u origin viec/ND-HEN-1`. Không đụng `main`, không merge, không tạo PR.
