# NHAT-KY-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (24.12.2026)
- Nhánh: `viec/NHAT-KY-1` · cây sạch (không dòng sửa dở) · `git fetch origin viec/NHAT-KY-1` được.
- HEAD = `335b6f5` · FETCH_HEAD = `335b6f5` → bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  335b6f5 PHIEU: NHAT-KY-1 — chủ quán chốt 24.12
  28c4dbf Merge pull request #261 from pos-tuquyduong/viec/QUYEN-THEM-1
  27dbb59 QUYEN-THEM-1: trang_thai — ghép main 7b90b33d6, HEAD ĐÃ KIỂM 9e50a7f23
  ```
- Có commit `PHIEU: NHAT-KY-1` (335b6f5).

## Bước 2–3 — đọc + kế hoạch
- Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** (việc bảo mật): lần chạy này chỉ đọc + `ke_hoach.md`, rồi DỪNG.
- Kế hoạch: `viec/NHAT-KY-1/ke_hoach.md` (có mục "Ảnh hưởng" theo LUAT §9.1 và `## Câu hỏi cho chủ quán`).

## Câu hỏi
Xem `ke_hoach.md` mục 8 — 6 câu, mỗi câu có đề xuất; chủ quán chỉ cần xác nhận khi duyệt kế hoạch.

## Phát hiện
- Người gác chặn `git ls-remote` và `gh` → máy KHÔNG đọc được nhánh `viec/OTP-QUAY-2`, `viec/KHOA-KH-1`, `viec/QUYEN-THEM-2` (LUAT §9.3).
  Số bước nâng cấp chọn `108` (bỏ trống 104–107) để tránh trùng; chat xếp thứ tự gộp kiểm lại số bước của ba việc kia.
- `POST /membership/cap` · `/thu-hoi` (cấp / thu hồi Kim Cương làm thẳng ở quầy, `server/routes/membership.js` dòng 140–142) ghi sổ thẻ
  `pos_membership_purchases` nhưng không thuộc danh sách bắt buộc của phiếu — kế hoạch KHÔNG đọc nguồn này (câu Q4).
- `npm test` ở 4bc524b (chỉ đổi tài liệu trong `viec/NHAT-KY-1/`): PASS 247 · FAIL 3 · CẢNH BÁO 2. Ba bài đỏ (`thu_BH2` G1, `thu_SAOLUUDEM1` B3,
  `thu_NDAPI1` A2) đều do kho NÔNG — thiếu commit cũ (`fatal: bad revision 'cbbb809..HEAD'`). Đã `git fetch -q --unshallow origin viec/NHAT-KY-1`
  (chỉ tải thêm lịch sử, không đổi file) → chạy lại riêng: BH-2 100 đạt · 0 hỏng; SAOLUU-DEM-1 40 · 0; ND-API-1 90 · 0. Không phải lỗi của việc này.

- (soát vòng 1, lỗi 3) Đăng nhập trang nội dung App `/admin` (`POST /api/nd/...`, `server/nd/xacThuc.js:18`) dùng tài khoản nhân viên nhưng KHÔNG ghi dòng
  "Đăng nhập". Cầu nối nd sang POS được thiết kế CHỈ ĐỌC (`server/nd/cauNoi.js:4`, khoá bởi `thu_NDAPI1` A1) để bê nd sang máy chủ App → máy không đổi thiết
  kế đó. Đề xuất: để nguyên (màn = việc ở quầy); muốn ghi thì mở việc riêng cho nd.
- (soát vòng 1, nghi ngờ) Lọc nạp ví tay bỏ người tạo trùng tên cổng tiền về (`payos` / `sepay` / `tingee` — `TEN_CONG`, cùng khuôn `lichSuVi.js:14`): tạo tài
  khoản nhân viên tên đúng chữ cổng thì lần nạp tay của người đó không hiện. Tên tài khoản chưa giữ chỗ các chữ này. Đề xuất việc nhỏ sau: chặn tạo tài khoản trùng tên cổng.
- (soát bảo mật) `PUT /customers/:id` và `PUT /registrations/:id` chỉ cần đăng nhập, không kiểm quyền riêng — có từ trước việc này, ngoài Phạm vi; đề xuất việc nhỏ gắn `sua_khach`.
- (soát vòng 2) Dòng sổ cũ ghi giờ dạng có dấu cách (trước luật getNow) so chuỗi với `YYYY-MM-DDT…` sẽ lệch ngày đầu khoảng; mọi chỗ ghi hiện tại dùng getNow.
  Không sửa dữ liệu cũ (Cấm); chỉ ảnh hưởng dòng rất cũ.
- (soát vòng 2 / ảnh 390 px) Dòng phụ tiêu đề màn bị nút chuông che một phần ở 390 px — thành phần dùng chung `TieuDeMan`, có thể gặp ở màn khác; việc giao diện riêng.
- Bước nâng cấp hỏng (soát vòng 1, lỗi 1): lúc đó các dòng "Đăng nhập" / "Sửa thông tin khách" KHÔNG được ghi (quầy vẫn mở — đúng luật database.js); bảng có lại
  sau khi sửa bước hỏng thì ghi tiếp. Không ghi bù.

## Soát kế hoạch
Agent phụ chỉ đọc soát theo 4 câu (24.12): 3 lỗi nặng (bốn cửa qua `soDiaChi` / `hoSoKhach` không gom được một giao dịch nếu không thêm móc; S7 ra
hai dòng khi máy tự từ chối hoàn ví; S10 nhận cả `het_han` / `het_hieu_luc`) — máy tự kiểm lại trong code, đều đúng, đã sửa vào `ke_hoach.md` (mục 9).

~~DỪNG — chờ chủ quán duyệt kế hoạch.~~ → Chủ quán duyệt 24.12 21:09 (6 câu mục 8 theo đề xuất; số bước nâng cấp giữ tạm `108`; màn mới cần ảnh).

## Bước 4–7 — làm (24.12.2026, sau duyệt)
- `git pull --ff-only`: HEAD đã ở `648c1e76` (= origin) — không kéo thêm. Gốc so đỏ = `648c1e76`.
- Bài thử viết TRƯỚC (`cong_cu/thu_NHATKY1.js`, commit `1fe2aac2`), rồi code. Đỏ trên gốc / xanh trên HEAD: `bang_chung_do.txt` (86 ca: gốc 7 đạt · 79 hỏng —
  7 ca xanh trên gốc đều là ca "phải KHÔNG đổi"; HEAD 86 · 0).
- Ba lần sửa bài trước khi ghi bằng chứng (đều là lỗi của BÀI, đã truy nguyên — K2): T3 đếm cả câu của middleware xác thực + mẫu lọc sót `pos_quyen_them_nk`;
  T2 xanh oan khi danh sách rỗng trên gốc (K3) → đòi đủ 130 dòng; bài sập trên gốc vì bảng chưa có → đọc bảng qua `thu()` để in đủ dòng tổng.
- Sau khi xem ảnh màn: dòng "Khoá / Mở khoá tài khoản nhân viên" hiện chữ thô "minh · đang bật / 1 → 0" → thêm ca S1b (đỏ trên HEAD trước sửa), sửa
  `raCaiDat` (chỉ tên tài khoản, không chi tiết) + đột biến `VS-KHOA-TK-CHU-THO`.
- Dọn code chết: `suaKhach` bỏ nhánh `kq.huy || kq.loi` (không cửa nào trả; `trongGiaoDich` đã rollback cả dòng ghi).
- Đo: một trang 13 sổ ≈ 5–8 ms trên kho tạm (T3 in ra); mỗi lần mở trang = 13 câu nguồn (mỗi câu ≤ 51 dòng) + ≤ 3 câu phụ (tên người, tên khách, danh sách
  người — trang đầu), câu nào cũng có LIMIT.

## Ảnh hưởng (LUAT §9.1 — đã rà bằng grep tên thật, kết quả trong ke_hoach.md mục 5 + chỗ đổi thêm khi làm)
- ĐỔI: bảng `pos_nhat_ky_hoat_dong` (bước tạm `108`); cửa `GET /api/pos/nhat-ky-hoat-dong` (chỉ GET); 9 cửa sửa khách ở quầy + `POST /auth/login` ghi một
  dòng CÙNG giao dịch; `soDiaChi.them / sua / datTuChuoiCu` thêm tuỳ chọn `sauKhi` (mặc định null); `hoSoKhach.ghiHoaDon` thêm tham số `csdl` (mặc định
  module); `backup.js` / `xoaTaiKhoan.js` / `donThu.js` biết bảng mới; menu Cài đặt › Nhân viên thêm một nút chỉ chủ quán.
- GIỮ NGUYÊN (mỗi thứ một ca): 13 sổ nguồn không đổi một dòng (K1, băm trước = sau) · màn Nhật ký Cài đặt + Khôi phục (K2, K3) · thân trả lời các cửa sửa
  khách (D1b, D3b, D6b) · lỗi 4xx / không đổi gì → không ghi (D1c, D2b, D2c, D3c, D4b, D5b, D6d, D7b, D8b, D9b) · App gọi hàm dùng chung kiểu cũ → không dòng
  (D10, Q5) · đăng nhập sai / tài khoản tắt → không dòng (D12) · bước nâng cấp hỏng → đăng nhập / sửa khách / màn vẫn chạy (N2) · `/api/kh` không đổi cửa nào
  → không tăng `PHIEN_BAN`.
- Bài cũ đỏ trong `npm test` lần 1 (6 bài) — đã truy nguyên, đều là danh sách khoá ĐÚNG nút / đường / số dòng mà phiếu thêm (LUAT 6.7; hành vi chủ quán
  duyệt — 6.8, KHÔNG phải "Bài thử cũ sửa"): `thu_GIAODIEN2` (bảng nút + 1 dòng), `thu_GONMENU1` A3d / `thu_GONMENU2` B2c (Nhân viên 3 → 4 nút),
  `thu_DTLUI1` (bảng route + màn đích cố định), `thu_GIAODIEN6` (FILE_MAN theo lời dặn trong bài + ca B4n), `thu_NDAPI1` A2 (index.js 37 → 38 dòng thêm,
  theo lời dặn "việc sau thêm dòng thì ghi vào đây"). Bản mới chạy trên gốc 648c1e76: GIAODIEN2 124 · 3 hỏng, GONMENU1 78 · 1, GONMENU2 62 · 1, DTLUI1 49 · 1,
  GIAODIEN6 44 · 1 (B4n) — ĐỎ; NDAPI1 trên cây nháp đỏ vì không có .git ("cũ 0"), đo thẳng: index.js gốc 260 dòng, HEAD 261, đúng một dòng gắn cửa
  (bản 37 đã xanh trên gốc lúc 4bc524b — mục Phát hiện ở trên) → bản 38 đỏ trên gốc. Trên HEAD: 127 · 0 · 79 · 0 · 63 · 0 · 50 · 0 · 46 · 0 · 90 · 0.

## Thử tay trên điện thoại (chủ quán — 3 thao tác)
1. Đăng nhập chủ quán → Cài đặt › Nhân viên › **Nhật ký hoạt động**: thấy dòng "Đăng nhập" của chính mình hôm nay ở trên cùng.
2. Sửa ghi chú một khách bất kỳ ở màn Khách → quay lại Nhật ký hoạt động: có dòng "Sửa thông tin khách · ghi chú"; bấm tên khách → mở đúng khách đó.
3. Đăng nhập bằng tài khoản quản lý: trong Cài đặt › Nhân viên KHÔNG có nút "Nhật ký hoạt động".

## Ảnh để chủ quán chốt
Chụp màn THẬT (client/dist đã build + máy chủ thật) trên kho tạm, dữ liệu giả — `node viec/NHAT-KY-1/chup.js`:
- `viec/NHAT-KY-1/anh/nhat_ky_hoat_dong_390.png` — màn **Nhật ký hoạt động** (mới) trên điện thoại 390 px · mở từ **Cài đặt › Nhân viên › Nhật ký hoạt động** ·
  mới hoàn toàn: ô tìm, lọc người / việc / ngày, danh sách "hôm nay" mới trước (giờ · ai · việc · khách / đơn bấm mở · chi tiết).
- `viec/NHAT-KY-1/anh/nhat_ky_hoat_dong_1024.png` — cùng màn trên máy tính bảng / máy tính 1024 px · cùng chỗ mở · cùng nội dung, thanh bên trái của quầy.
- `viec/NHAT-KY-1/anh/cai_dat_nut_nhat_ky_390.png` — màn **Cài đặt** (390 px) · mở từ nút Cài đặt / Thêm · đổi: nhóm **Nhân viên** thêm nút "Nhật ký hoạt động"
  dưới "Nhật ký Cài đặt" (chỉ chủ quán thấy).

## Soát vòng 1 (/ra-soat — agent độc lập, 24.12) — chép nguyên báo cáo
```
KHÔNG ĐẠT

Nói ngắn: bài thử chạy thật trên HEAD được 86 đạt · 0 hỏng. Hai đột biến chạy thử (VS-GHI-KHONG-DOI, BV-CSDL-HOA-DON) đều bị bắt, bản đối chứng xanh. Phần đọc dữ liệu chặt: SQL không ghép chữ người dùng, cổng chỉ chủ quán đúng. Nhưng còn 1 mục nghiệm thu thiếu bằng chứng, 1 lỗi K5 (đăng nhập phụ thuộc vào bảng nhật ký) và 1 lỗ để người làm tự giấu dòng nhật ký.

LỖI TÌM ĐƯỢC:
1. server/routes/auth.js:82-86 (cùng khuôn ở server/nhat_ky/duLieu.js:157-162 cho 9 cửa sửa khách) — **K5**. Đăng nhập giờ BẮT BUỘC chèn được vào `pos_nhat_ky_hoat_dong`. Bảng này chỉ có khi bước 108 chạy.
   - Bộ chạy nâng cấp DỪNG ở bước hỏng đầu tiên, không chạy các bước sau (server/nang_cap/chay.js:7). Kho này có luật "bước hỏng thì quầy vẫn mở" (server/database.js:22). gift-card.js:35,137 tự kiểm `layNangCapHong()` để chạy tiếp ở chế độ thiếu, code mới thì không.
   - Hậu quả: một bước 104–107 của nhánh song song (QUYEN-THEM-2 / OTP-QUAY-2 / KHOA-KH-1 / KH-THEM-TT-1) hỏng khi gộp → bảng không có → MỌI lần đăng nhập trả 500, kể cả chủ quán. 9 cửa sửa khách và GET màn mới cũng 500.
   - Kế hoạch mục 2 B1 / mục 5 chỉ cân nhắc "lỗi ghi = rollback lần sửa", không xét trường hợp nâng cấp hỏng. Không có ca thử nào cho trường hợp này.
   - Đề xuất: đăng nhập (và 9 cửa) bỏ qua phần ghi khi `layNangCapHong()` hoặc khi chưa có bảng, theo khuôn gift-card.js:137 — thêm một ca "bảng chưa có → đăng nhập vẫn 200". Mình định chạy thử trên kho tạm trong thư mục nháp, nhưng chế độ tự duyệt chặn lệnh đó, nên kết luận này lấy từ đọc code, chưa chạy thật.
2. server/nhat_ky/duLieu.js:42 — **K4** (vị từ "máy tự từ chối" khác biểu thức với chỗ sinh ra nó).
   - Dòng từ chối hoàn ví bị ẩn khi `rejection_reason` đúng bằng 'Đơn đã huỷ' hoặc bắt đầu bằng 'Đơn đã hoàn tiền có duyệt'.
   - Nhưng lý do do người gõ tay: `POST /refunds/:id/reject` ghi nguyên `reason` từ thân yêu cầu (server/routes/refunds.js:209-220).
   - Người có `approve_refund` gõ lý do "Đơn đã huỷ" là lần từ chối của họ biến khỏi nhật ký của chủ quán — lỗ né sổ.
   - Đề xuất: nhận ra lần máy tự từ chối bằng cấu trúc thay vì chữ. Cụ thể là `r.processed_at = o.cancelled_at AND o.status='cancelled'` (orders.js:2080 chạy cùng giao dịch huỷ), hoặc `EXISTS pos_hoan_tien h WHERE h.order_id = r.order_id AND h.luc = r.processed_at` (hoan/duLieu.js:123). Thêm ca "từ chối tay với lý do 'Đơn đã huỷ' vẫn hiện".
3. server/nd/xacThuc.js:18-36 — **K4**. Có đường đăng nhập nhân viên THỨ HAI: /api/nd, màn /admin, dùng chính tài khoản pos_users (cauNoi.js:13). Đường này không ghi dòng "Đăng nhập". Kế hoạch mục 1 chỉ liệt kê auth.js:80-84 và không ghi đường này là cố ý loại. Cần móc vào, hoặc ghi Phát hiện để chủ quán quyết.
4. server/nhat_ky/duLieu.js:90-91 + client/src/pages/QuanLy/NhatKyHoatDong.jsx:73-74 — lỗi nhẹ (K5 / giao diện).
   - Chỉ chọn ô "đến" (bỏ trống "Từ"): máy chủ đặt tu = hôm nay, den = ngày đã chọn. Ngày đó ở quá khứ thì danh sách rỗng, tiêu đề hiện "hôm nay – <ngày cũ>".
   - tu > den cũng rỗng mà không báo gì.
   - Đề xuất: chỉ có `den` thì đặt tu = den; tu > den thì trả 400.
5. Ghi chú đầu cong_cu/thu_NHATKY1.js (dòng 8) — **K1**. Ghi chú trỏ tới "trang_thai.md CHƯA KIỂM" (những nguồn được chèn dạng câu ghi thay vì đi đường thật: S4 S6 S7 S8 S10 S11, một phần S9), nhưng trang_thai.md không có mục CHƯA KIỂM. Bản đã commit lẫn bản đang sửa dở đều không có. Kế hoạch mục 6 ("Hai người cùng bấm… ghi CHƯA KIỂM") cũng chưa được ghi.

NGHI NGỜ:
- K3: chưa có ca nào khoá tính chất cốt lõi "dòng nhật ký nằm CÙNG giao dịch, ghi lỗi thì lần sửa rollback".
  - Đột biến "ghi sau commit, nuốt lỗi" nhiều khả năng SỐNG — chưa chạy để xác nhận.
  - BV-CSDL-HOA-DON bị bắt chỉ vì SQLite tệp báo bận khi ghi bằng kết nối khác, không phải vì bài kiểm tính nguyên vẹn.
- K3: K5 (bảng không khôi phục từ tệp) và M1 / M2 chỉ so CHỮ trong nguồn (thu_NHATKY1.js:445-446, 488-490). Đây là kiểm sự có mặt của tên, không kiểm hành vi khôi phục thật bỏ qua bảng.
- Bằng chứng đỏ: phần lớn ca S/Q/T đỏ trên gốc chỉ vì cửa chưa có (404) (bang_chung_do.txt). Sức phân biệt thật nằm ở bộ đột biến 51 tên.
  - Kế hoạch mục 6 có hứa BV-NGUON-S8, BV-NGUON-S9, VS-MA-APP, VS-GHI-TRUOC-KIEM, nhưng `--liet-ke` không có và không có lời giải thích.
  - VS-MA-APP không bắt được qua đầu ra, vì `raCapMa` chỉ chọn trường cố định.
- server/nhat_ky/duLieu.js:49: lọc nạp tay bằng `created_by NOT IN (payos, sepay, tingee)`, tên cổng không được giữ chỗ khi tạo tài khoản. Người có `manage_users` tạo nhân viên tên "tingee" thì lần nạp tay của người đó bị ẩn. Cùng khuôn với lichSuVi.js:14 có sẵn.
- tinh.js:236-249: dòng khoá / mở khoá nhân viên nhận ra bằng cách cắt đuôi nhãn hiển thị " · đang bật" của nhatKyCaiDat.tenMuc. Đổi nhãn là hỏng; ca S1b sẽ bắt vì đi đường thật.
- client/dist: index.html trỏ assets/index-SgYq6lHb.js. Tệp có trong git, chứa "Nhật ký hoạt động" (2 chỗ) và "nhat-ky-hoat-dong" (3 chỗ). Bản dựng và client/src cùng một commit 68ccfbe4, sau đó src không đổi. Chưa so băm (--day-du).

NGHIỆM THU: 5/6 mục có bằng chứng · thiếu: "Ghi 1–3 thao tác thử tay".
- Bài thử đỏ trên gốc → xanh: CÓ. bang_chung_do.txt cho gốc 7 đạt · 79 hỏng; mình chạy HEAD được 86 · 0.
- Quản lý / nhân viên gọi thẳng API → 403: CÓ. Ca Q2 / Q3 / Q4 (thu_NHATKY1.js:155-160); Q5 không vé → 401; Q6 chỉ đọc.
- Mỗi nguồn một ca có dòng hiện đúng: CÓ. Ca S1a–S12 + S13 / S14 (dòng 254-321); 9 cửa sửa khách D1–D9; đăng nhập D11–D13.
- K5 — màn nhật ký cũ chạy như cũ: CÓ. Ca K1 / K2 / K3 (dòng 432-441).
- Truy vấn có giới hạn trang: CÓ. Ca T3 (mọi câu có LIMIT, câu nguồn ≤ 51 dòng, đủ 13 câu) và T1 / T2 (dòng 481-494).
- Ghi 1–3 thao tác thử tay: THIẾU. Kế hoạch NT6 có 3 thao tác, nhưng trang_thai.md không có, kể cả bản đang sửa dở.
- Thêm theo LUAT §6.3 / §9.1 (ngoài 6 mục phiếu):
  - trang_thai.md chưa có kết quả `npm test --day-du`, chưa có `node tu_chay/cong.js chay`, chưa có mục "Ảnh hưởng".
  - Bản ĐÃ COMMIT của trang_thai.md vẫn kết thúc bằng "DỪNG — chờ chủ quán duyệt kế hoạch". Bước 4–7 và mục `## Ảnh để chủ quán chốt` (yêu cầu số 2 của chủ quán) chỉ có ở thay đổi CHƯA commit.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy được thật ca "đăng nhập khi bảng chưa có" — chế độ tự duyệt chặn lệnh chạy kịch bản nháp. Tệp kịch bản để lại ở /tmp/claude-0/s/049144312908/scratchpad/thu_login_khong_bang.js.
- Chưa chạy cả bộ 51 đột biến (chỉ 2 tên), chưa chạy `--day-du` / so băm dist, chưa chạy `tu_chay/cong.js`, chưa chạy giả lập quầy.
- Chưa đo trên Turso thật: 13 câu song song, `pos_kh_ma_dang_nhap` và `pos_yeu_cau` không có chỉ mục theo cột giờ.
- Chưa xem ảnh viec/NHAT-KY-1/anh/*.png.
- Không đọc được các nhánh song song để đối chiếu số bước 108 (LUAT §9.3).

Đã rà thêm, không thấy lỗi:
- Mọi chỗ ghi pos_customers ở quầy: grep "UPDATE pos_customers" ra 19 chỗ ngoài nang_cap. Cửa quầy là customers.js:409 / 465, customers-v2.js:135 / 214, registrations.js:200, soDiaChi.js:86 (qua them / sua / datTuChuoiCu) — đều đã móc. Các chỗ còn lại là App, có sổ riêng (PIN / mật khẩu / ngày sinh) hoặc tự động.
- soDiaChi.*: 3 chỗ gọi ở quầy có móc; 4 chỗ của App không móc, đúng thiết kế Q5. ghiHoaDon: 2 chỗ gọi.
- xoaTaiKhoan bỏ qua an toàn khi bảng thiếu: PRAGMA rỗng → cauAnh trả null (xoaTaiKhoan.js:127-134).
- Xuất sao lưu chỉ chủ quán (backup.js:453, 523); /backup/info giấu tên bảng với người khác.
- SQL: chỉ hằng số + tham số `?`; con trỏ được kiểm bằng regex rồi truyền tham số.
- Màn không lộ ma_bam / tai_khoan / anh / ngày sinh / details.

ĐƠN GIẢN:
- duLieu.js:59-60: khối dựng `nhom` của nguồn hoat_dong (4 tầng map / filter) thay được bằng `{ sua_khach: "loai = 'sua_khach'", dang_nhap: "loai = 'dang_nhap'" }`, hoặc một dòng `Object.fromEntries(Object.entries(LOAI).map(([l, v]) => [v.nhom, `loai = '${l}'`]))`.
- duLieu.js:42: bỏ dò chữ, dùng điều kiện cấu trúc như lỗi 2 — vừa gọn vừa đúng.
- Có 4 kiểu ghi dòng sửa khách: suaKhach / sauKhiSuaKhach / ghi trực tiếp ở children / chupKhach + ghiSuaKhach ở registrations. Chấp nhận được vì mỗi cửa có ràng buộc giao dịch khác nhau. Có thể gom children vào `suaKhach` (taoKhach đã nhận tx).

BÀI HỌC:
- KHOÁ (bài thử): mọi lệnh ghi nhật ký nằm trên đường sống còn (đăng nhập, cửa sửa) cần một ca "bảng nhật ký chưa có / nâng cấp hỏng → thao tác chính vẫn chạy". Bộ kiểm có thể dò `trongGiaoDich` + `nhatKy.ghi` trong auth.js mà không có nhánh `layNangCapHong`.
- KHOÁ (bài thử): bộ lọc nhật ký theo lý do / ghi chú phải có ca "người gõ đúng chuỗi máy → vẫn hiện".
- NGUYÊN TẮC (KHUON_LOI K5 / K4): dữ liệu PHỤ (nhật ký, thống kê) không được thành điều kiện chặn cho đường chính khi bảng của nó đến từ bước nâng cấp — theo luật "quầy vẫn mở" (database.js:22). Lọc "việc máy tự làm" bằng dấu cấu trúc (cùng giao dịch / cùng giờ / khoá ngoại), không bằng chữ tự do người cũng gõ được.
- NGUYÊN TẮC (K4): "mọi đường đăng nhập" phải grep cả `bcrypt.compare` trên pos_users ở mọi mục (server/nd/ có đăng nhập riêng).
```

## Xử lý soát vòng 1 (máy kiểm lại từng lỗi trong code trước khi sửa)
- Lỗi 1 (K5, đúng — `nang_cap/chay.js:7` dừng ở bước hỏng; `database.js:22`): `duLieu.coBang()` — không bước hỏng → có bảng (không tốn câu đọc); có bước
  hỏng → hỏi `sqlite_master`; chưa có bảng thì `ghi` bỏ qua và `docTrang` bỏ nguồn này. Ca N1 (bảng mất mà KHÔNG có bước hỏng → sửa khách 500, tên không đổi
  — khoá "cùng giao dịch", trả lời nghi ngờ K3 thứ nhất), N2 (bước hỏng + chưa bảng → đăng nhập / sửa khách / màn 200 — đỏ trên HEAD trước sửa: 500 cả ba),
  N3 (bước hỏng nhưng bảng có → vẫn ghi). Đột biến BV-NANG-CAP-HONG-GHI, BV-NANG-CAP-HONG-DOC, VS-NANG-CAP-HONG-BO-HET, VS-GHI-NUOT-LOI ("nuốt lỗi ghi").
- Lỗi 2 (K4, đúng — `refunds.js:219` ghi nguyên lý do gõ tay): ẩn chỉ khi khớp CẢ chữ máy LẪN dấu cấu trúc — huỷ đơn: `o.status = 'cancelled'`, cùng
  `cancelled_at` / `cancelled_by` với `processed_at` / `processed_by` (orders.js:1998 + 2080 dùng cùng `now`, cùng `user.username`); hoàn tiền có duyệt: có dòng
  `pos_hoan_tien` cùng đơn, cùng `luc`, cùng `nguoi` (hoan/duLieu.js:117 + 123). Ca S7b (ngày riêng): 2 dòng máy ẩn, 2 dòng người gõ đúng chữ máy hiện — đỏ
  trên HEAD trước sửa (cả 2 dòng người bị ẩn). Đột biến VS-S7-MAY-TU-CHOI, VS-S7-HUY-CHI-THEO-CHU, VS-S7-HOAN-CHI-THEO-CHU. S7 bỏ hai dòng máy "chỉ có chữ".
- Lỗi 3 (K4, đúng — `server/nd/xacThuc.js:18`): KHÔNG móc. `server/nd/cauNoi.js:4` ghi rõ cầu nối nd sang POS CHỈ ĐỌC `pos_users` / `pos_permissions` (để bê nd
  sang máy chủ App; `thu_NDAPI1` A1 khoá chữ `pos_` ngoài cauNoi) — ghi nhật ký từ nd là đổi thiết kế đó. Ghi Phát hiện để chủ quán quyết.
- Lỗi 4 (đúng): chỉ có "đến" → "từ" = cùng ngày; "từ" > "đến" → 400 `NGAY_SAI`. Ca T15, T16 (đỏ trước sửa). Đột biến VS-NGAY-CHI-DEN, BV-NGAY-SAI.
- Lỗi 5 + nghiệm thu thiếu: thêm mục CHƯA KIỂM, Thử tay, Ảnh hưởng (bên dưới / ở trên); commit trang_thai cùng lượt.
- Nghi ngờ "VS-MA-APP / BV-NGUON-S8 / BV-NGUON-S9 / VS-GHI-TRUOC-KIEM": VS-MA-APP thêm (đột biến chọn `ma_bam` VÀ đưa ra `chi_tiet` → S3 bắt);
  VS-GHI-TRUOC-KIEM = `VS-GHI-DANG-NHAP-SAI` (ghi trước khi so mật khẩu); BV-NGUON-S9 = `VS-S9-CONG-TIEN-VE`; BV-NGUON-S8 (bỏ `status = 'cancelled'`) là đột
  biến TƯƠNG ĐƯƠNG — câu đọc đã lọc `cancelled_at` trong khoảng ngày, đơn chưa huỷ không có `cancelled_at` (orders.js:1998 là chỗ duy nhất đặt cột) → không thêm.
- Nghi ngờ "K5 / M1 / M2 chỉ so chữ": giữ — khôi phục thật bỏ qua bảng thuộc vòng lặp chung `BANG_KHONG_KHOI_PHUC` đã có bài riêng (thu_SAOLUU*); ghi CHƯA KIỂM.
- Nghi ngờ "tên cổng tingee": ghi Phát hiện (khuôn có sẵn ở lichSuVi.js:14, không mở rộng phạm vi).
- Đơn giản `nhom` của nguồn hoat_dong: GIỮ — viết một dòng `[v.nhom, loai = l]` sẽ ĐÈ khi hai loại chung một nhóm (thêm loại mới là sai im lặng); bản hiện tại gom đúng.

## Soát vòng 2 (/ra-soat — agent độc lập, 24.12) — chép nguyên báo cáo
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ — không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm → theo LUAT §6.5 sửa được ngay trong phiếu)

Nói ngắn: cả 5 lỗi vòng 1 đã sửa đúng trong code (mình đọc file:dòng thật và chạy lại): bài thử 94 đạt · 0 hỏng trên HEAD 5be9556c, 6 đột biến vòng 1 chạy lại trên HEAD đều bị bắt, đối chứng xanh. Nhưng bộ lọc mới "máy tự từ chối hoàn ví theo cấu trúc" chưa có ca khoá TỪNG vế: mình đột biến 6 vế, cả 6 SỐNG. Thêm vài lỗi nhẹ ở màn và hồ sơ.

LỖI TÌM ĐƯỢC:
1. server/nhat_ky/duLieu.js:43-46 + cong_cu/thu_NHATKY1.js:218-229 (ca S7b) — K3, NHẸ. Bài thử khoá cả cụm nhưng không khoá từng vế cấu trúc. Hai dòng "người gõ tay" của S7b khác dòng máy ở CẢ người lẫn giờ cùng lúc, nên bỏ bất kỳ một vế nào (`o.status IS 'cancelled'`, `o.cancelled_at IS r.processed_at`, `o.cancelled_by IS r.processed_by`; hoặc `h.order_id`, `h.luc`, `h.nguoi`) bài vẫn xanh. Mình chạy qua `ban_sao`/`chay` của dot_bien.py (kịch bản /tmp/claude-0/s/049144312908/scratchpad/dot_bien_them.py): X-HUY-BO-GIO, X-HUY-BO-NGUOI, X-HUY-BO-STATUS, X-HOAN-BO-GIO, X-HOAN-BO-NGUOI, X-HOAN-BO-DON — cả 6 SỐNG (bài xanh trọn). Hai đột biến KHÔNG tương đương là bỏ vế GIỜ: người X tự từ chối tay với lý do "Đơn đã huỷ" lúc T1, rồi chính X huỷ đơn lúc T2 → dòng từ chối bị ẩn (đúng lỗ né sổ vòng 1 báo). Bỏ vế STATUS là tương đương (cancelled_at chỉ đặt ở orders.js:1998, đơn chưa huỷ có cột NULL ≠ processed_at). Bỏ vế NGƯỜI / ĐƠN gần tương đương (phải trùng đúng giây). KHUON bổ sung (VI-ME-1) đòi "đột biến cho TỪNG vế kiểm". Đề xuất: thêm ca (a) cùng người từ chối tay "Đơn đã huỷ" lúc 10:00 rồi huỷ đơn đó lúc 10:30 → dòng từ chối VẪN hiện; (b) ql hoàn có duyệt 12:00, cũng ql từ chối tay "Đơn đã hoàn tiền có duyệt…" lúc 13:00 cùng đơn → VẪN hiện; thêm đột biến bỏ vế giờ từng nhánh vào dot_bien.py.
2. viec/NHAT-KY-1/trang_thai.md (bảng đột biến, chưa commit) — K1, NHẸ. Bảng ghi "60/60 BẮT · ĐỐI CHỨNG 94 · 0, HEAD e051dbea", nhưng commit 96d52127 sau đó đã sửa mục N của bài thử (dòng 570/584 `daDoiTen`). Mình đã chạy lại trên HEAD 4 đột biến mục N + VS-S7-HUY-CHI-THEO-CHU + VS-NGAY-CHI-DEN: 6/6 BẮT — nhưng phải ghi lại mã HEAD cho đúng, hoặc chạy lại cả bộ trên HEAD cuối (A19).
3. viec/NHAT-KY-1/trang_thai.md — LUAT §6.3 / mẫu báo cáo 7 mục (CLAUDE.md §7), NHẸ. Vẫn chưa có kết quả `npm test -- --day-du` (so băm dist), `node tu_chay/cong.js chay`, báo cáo 7 mục. (Máy chính đang chạy --day-du — việc còn dở, nhưng chưa ghi thì chưa đủ báo xong.)
4. client/src/pages/QuanLy/NhatKyHoatDong.jsx:45-52 + :77 — giao diện, NHẸ (K5). Chọn "từ" sau "đến" → máy chủ 400 NGAY_SAI → màn chỉ `baoLoiTu`, KHÔNG xoá danh sách: dữ liệu của bộ lọc TRƯỚC vẫn hiện dưới tiêu đề ngày cũ (`tieuDeNgay` lấy `kq.ngay` cũ), trong khi ô ngày hiện ngày mới. Cùng hàm: `tai()` không bỏ trả lời cũ khi đổi lọc nhanh (lần gọi trước về sau có thể đè lần sau). Đề xuất: lỗi → đặt `kq` rỗng; giữ một số thứ tự lượt gọi để bỏ trả lời cũ.
5. server/nhat_ky/duLieu.js:69 (`cotTim`) + chữ gợi ý NhatKyHoatDong.jsx:65 "Tìm tên người…" — K4, NHẸ. Ô tìm chỉ so cột TÀI KHOẢN (username), không tìm được tên hiển thị nhân viên ("Chị Lan", "Chủ quán"); chữ có dấu còn bị đẩy sang nhánh tìm tên khách (dòng 106). Kế hoạch NT5 hứa "tên nhân viên"; T10 chỉ thử bằng username "nvdaxoa". Đề xuất: ô tìm có chữ → thêm danh sách username có display_name LIKE chữ gõ (một câu có LIMIT, khuôn `sdtTheoTen`), hoặc đổi chữ gợi ý cho đúng.

NGHI NGỜ:
- tinh.js:29 `tenNguoi(null)` → "Khách (App)". Với sổ ví, dòng adjust/compensation cũ có `created_by` NULL (dữ liệu trước khi cột được ghi đủ) sẽ hiện người làm là "Khách (App)" — gán sai người; LUAT 6.6 dặn "hiện đúng như dữ liệu". Chưa đo dữ liệu production; nên có nhãn riêng như "(không rõ)" cho sổ nhân viên.
- duLieu.js:77 so giờ bằng chuỗi `>= 'YYYY-MM-DDT00:00:00'`: dòng cũ ghi dạng có dấu cách (CURRENT_TIMESTAMP, trước luật getNow) sẽ bị loại ở ngày "từ" nhưng hiện ở các ngày sau trong khoảng. Mọi chỗ ghi hiện tại mình grep đều dùng getNow (wallets.js:143, registrations.js:232, maKhach.js:109, pinKhach.js:43, chuong-trinh.js:105, quyenThem.js:73) — chỉ ảnh hưởng dữ liệu cũ.
- bang_chung_do.txt (NDAPI1 A2): "đỏ trên gốc" là suy bằng đếm dòng index.js (260 → 261), không phải chạy bài trên gốc (cây nháp không có .git). Hợp lý nhưng chưa phải bằng chứng chạy thật theo LUAT 6.1.
- Ảnh viec/NHAT-KY-1/anh/nhat_ky_hoat_dong_390.png: dòng phụ tiêu đề "…chỉ chủ quán xem" bị nút chuông che / cắt ở 390 px (có thể là chuyện chung của TieuDeMan — chưa kiểm màn khác).
- duLieu.js:172 (`suaKhach`) nạp lười `require('../routes/wallets')` từ server/nhat_ky — tầng dưới gọi ngược lên routes. Có tiền lệ (nhatKyCaiDat), không phải lỗi, chỉ là xếp tầng chưa gọn.

(1) K3: bang_chung_do.txt gốc 648c1e76 → 8 đạt · 86 hỏng / 94; HEAD 94 · 0 (mình chạy lại, khớp). Ca vòng 1: S7b/T15/T16/N2 đỏ trên HEAD trước sửa (bang_chung_do dòng 11-12); N1/N3/S3 siết/D4c/T11b khoá bằng đột biến — mình chạy lại N1–N3 trên HEAD: bắt. S3 kiểm sự VẮNG mặt mã + giá trị băm trong cả trang (thu_NHATKY1.js:296-303) — tốt. Thiếu duy nhất: từng vế S7b (lỗi 1).
(2) K4 — coBang: mọi chỗ GHI bảng mới đều qua `ghi` (duLieu.js:153-158, có kiểm coBang) — grep 8 chỗ gọi: auth.js:85; customers.js:408,464,544; customers-v2.js:108,135,212,247,258 (gồm hàm phụ sauKhi qua soDiaChi.js:121,140,189); registrations.js:199-202; hoSoKhach qua tham số tx. Chỗ ĐỌC: docTrang (duLieu.js:110-112) có kiểm; backup dùng `bangDangCo()` (backup.js:368-371); xoaTaiKhoan PRAGMA (cauAnh null khi thiếu cột); donThu chỉ tên trong danh sách giữ; danh sách người đọc pos_users (không đọc bảng mới). Đủ, không sót. Đường đăng nhập thứ hai server/nd/xacThuc.js đã ghi Phát hiện (đề xuất có lý do).
(3) K5 — luồng hợp lệ qua điều kiện mới: huỷ đơn (cả đánh dấu đơn thử, cả duyệt huỷ qua Việc) — orders.js:1998 và 2080 dùng cùng `now`, cùng `user.username` trong một hàm → processed_at = cancelled_at tuyệt đối, không lệch. Hoàn có duyệt — hoan/duLieu.js:117-124 cùng `luc`, `nguoi`, `o.id`. Xoá đơn xoá luôn yêu cầu hoàn (orders.js:2262) → không mồ côi. Ẩn danh: CHU_TU_DO chỉ đổi SĐT trong rejection_reason (xoaTaiKhoan.js:72), chữ máy giữ nguyên. NGAY_SAI chỉ khi tu > den; tu = den → 200 (T16). coBang: nâng cấp hỏng → đăng nhập / sửa khách / màn vẫn 200 (N2). Không thấy luồng hợp lệ nào bị chặn / ẩn oan.
(4) K1: chú thích duLieu.js:145-147 và :171 đúng (wallets.js:189 rollback khi `kq.huy`); trang_thai "Xử lý soát vòng 1" đúng với code. Lệch duy nhất: mã HEAD bảng đột biến (lỗi 2).
(5) Đường tiền: không file tiền nào đổi (diff --stat: orders/wallets/hoan/refunds không có); màn chỉ SELECT sổ tiền; K1 băm 13 sổ trước = sau. Không trường tiền nào server tin client.
(6) P1: client/dist/index.html → assets/index-SgYq6lHb.js; bundle chứa "nhat-ky-hoat-dong" (3) và chữ "Ai làm gì, lúc nào — chỉ chủ quán xem". Lần sửa client/src cuối = lần dựng dist cuối = 68ccfbe4; sau đó src không đổi. Chưa so băm (--day-du đang chạy ở máy chính).
(7) Nghiệm thu: dưới.
(8) Đơn giản: duLieu.js:63-64 (dựng `nhom` 4 tầng) giữ được, lý do vòng 1 ghi ở trang_thai:176 đúng. Hai biểu thức S7 viết một lần trong `dk` — gọn. Không thấy chỗ rườm rà mới.

NGHIỆM THU: 6/6 mục phiếu có bằng chứng — bài thử đỏ gốc → xanh (bang_chung_do.txt + mình chạy lại HEAD 94/94); quản lý / nhân viên gọi thẳng API → 403 (Q2–Q4; Q5 không vé → 401); mỗi nguồn một ca có dòng hiện đúng (S1a–S14, D1–D14); K5 màn nhật ký cũ chạy như cũ (K1–K3); truy vấn có giới hạn trang (T1–T3); thử tay 1–3 thao tác (trang_thai.md:71-74). Thêm yêu cầu duyệt của chủ quán: đủ 3 ảnh 390/1024 + mục "## Ảnh để chủ quán chốt". Mục thiếu theo LUAT (ngoài phiếu): kết quả --day-du, cong.js chay, báo cáo 7 mục (lỗi 3).

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test --day-du / so băm dist / tu_chay/cong.js / giả lập quầy (máy chính đang chạy).
- Không chạy lại đủ 60 đột biến trên HEAD (chỉ 6 tên); thay đổi 96d52127 chỉ chạm mục N khi đổi tên bảng hỏng → 54 tên còn lại gần như chắc không đổi kết quả, nhưng chưa chạy.
- Chưa đo Turso thật: đăng nhập giờ là một giao dịch (BEGIN/UPDATE/INSERT/COMMIT) thay vì một câu — thêm lượt đi về; cộng 13 câu song song mỗi lần mở màn.
- Không đọc được nhánh song song để đối chiếu số bước 108.

BÀI HỌC:
- KHOÁ (bài thử): bộ lọc ẩn dòng nhật ký theo NHIỀU vế cấu trúc → phải có ca mà dòng "người gõ" khác dòng máy ở ĐÚNG MỘT vế (cùng người khác giờ; cùng giờ khác người) + đột biến bỏ từng vế. Ca khác ở mọi vế cùng lúc chỉ khoá cả cụm (K3, cùng khuôn VI-ME-1).
- NGUYÊN TẮC: đổi bài thử sau lần chạy đột biến → bảng đột biến phải ghi lại mã HEAD và chạy lại ít nhất các tên trỏ vào ca vừa đổi (A19).
- NGUYÊN TẮC (giao diện): màn lọc có cửa trả 400 phải xoá / đánh dấu dữ liệu cũ khi lỗi, không để dữ liệu bộ lọc trước dưới tiêu đề lệch với ô lọc.
```

## Vòng sửa 3 (xử lý soát vòng 2 — máy kiểm lại từng lỗi trong code trước khi sửa)
- Lỗi 1: thêm ca S7c (ngày riêng 2026-03-07): bốn dòng người gõ chữ máy, mỗi dòng khác dòng máy ở ĐÚNG MỘT vế — ql gõ "Đơn đã huỷ" 10:00 rồi ql huỷ đơn 10:30;
  ql huỷ 11:00, chu gõ đúng 11:00; ql hoàn có duyệt 12:00, ql gõ 13:00; ql hoàn 14:00, chu gõ đúng 14:00 → đủ 4 dòng hiện. Code đã đúng (ca xanh trên HEAD trước
  sửa); ca khoá từng vế — đột biến VS-S7-HUY-BO-GIO, VS-S7-HUY-BO-NGUOI, VS-S7-HOAN-BO-GIO, VS-S7-HOAN-BO-NGUOI. Vế `o.status` và `h.order_id`: không thêm đột biến —
  tương đương như người soát đã chỉ (cancelled_at chỉ đặt khi huỷ; trùng đúng giây + đúng người ở đơn khác là trường hợp không xảy ra được ở một quầy).
- Lỗi 2: bảng đột biến ghi lại sau lần chạy cả bộ trên HEAD mới (mục "Đột biến" bên dưới — đã thay).
- Lỗi 3: chạy `npm test -- --day-du` và `cong.js chay` trên HEAD cuối, ghi kết quả bên dưới + báo cáo 7 mục.
- Lỗi 4: màn giữ số lượt gọi (`useRef`) — trả lời của lượt cũ về sau thì bỏ (cả lỗi lẫn dữ liệu); lọc mới lỗi → danh sách rỗng (giữ danh sách người / việc để chọn lại).
  Ca M6 (lỗi → không còn dòng cũ), M7 (lượt cũ về sau không đè) — đỏ trên HEAD 7c158342 trước sửa. Đột biến VS-MAN-LOI-GIU-CU, VS-MAN-LUOT-CU-DE. Dựng lại client/dist.
- Lỗi 5: ô tìm thêm tài khoản có TÊN HIỂN THỊ khớp (một câu `pos_users … LIMIT TOI_DA_NGUOI`, khuôn `sdtTheoTen`) → `ai IN (…)` ở mọi sổ có cột người. Ca T17
  ("Thử ql" ra đúng các dòng của ql) — đỏ trước sửa ([]). Đột biến BV-TIM-TEN-NHAN-VIEN.
- Nghi ngờ "người trống = Khách (App)": ĐÚNG lỗi (LUAT 6.6) — đường App luôn ghi `app_kh` / `app_kh:<id>` (kh/matKhau.js:66, kh/index.js:439), nên trống ở sổ CÓ cột
  người = không biết ai. Sửa: `tenNguoi(ai, coCotNguoi)` → "(không rõ người làm)"; sổ KHÔNG có cột người (khách tự xoá tài khoản) vẫn "Khách (App)". Ca S15 — đỏ
  trước sửa. Đột biến VS-NGUOI-TRONG-LA-KHACH.
- Nghi ngờ "giờ có dấu cách": giữ — mọi chỗ ghi hiện tại dùng getNow (người soát đã grep); ghi Phát hiện cho dữ liệu cũ.
- Nghi ngờ "NDAPI1 đỏ trên gốc chỉ suy bằng đếm dòng": giữ cách đo — bài so số dòng thêm với mốc git, cây nháp không có .git; số đo 260 → 261 là phép đo thẳng.
- Nghi ngờ "dòng phụ bị chuông che ở 390 px": TieuDeMan dùng chung (ngoài việc này) — Phát hiện.
- Nghi ngờ "nạp lười routes/wallets": giữ (khuôn nhatKyCaiDat đã có; `trongGiaoDich` chỉ có ở đó — LUAT §2 một quy tắc một hàm).

## Đột biến — chỗ vá → đột biến → ca bắt (python3 viec/NHAT-KY-1/dot_bien.py · 68/68 BẮT · ĐỐI CHỨNG 99 · 0, HEAD 4c8954bb — chạy cả bộ sau vòng sửa 3)
| Chỗ vá | Đột biến → ca bắt |
|---|---|
| Cổng chỉ chủ quán, chỉ GET (duong.js) | BV-CONG → Q2 · VS-CONG-QUYEN-THEM → Q3 · VS-CONG-O-QUYEN → Q2 · VS-CUA-XOA → Q6 |
| Trang + con trỏ + sắp xếp (duLieu/tinh) | BV-LIMIT → T3 · VS-CON-TRO-CUNG-ID / VS-CON-TRO-HANG / VS-SAP-XEP-HANG → T1 · BV-TRANG-DAU-NGUOI → T14 |
| Ngày (docBoLoc) | BV-NGAY-MAC-DINH → T4 · VS-NGAY-CHI-DEN → T15 · BV-NGAY-SAI → T16 |
| Lọc nhóm / ô tìm | BV-NHOM-SAI → T13 · BV-TIM-TEN-NHAN-VIEN → T17 · VS-TIM-KHONG-THOAT → T11b · BV-TIM-TEN-KHACH → T9 · BV-TIM-MA-DON → T7 |
| Nguồn sổ (13 câu) | BV-NGUON-S3-QUAY, VS-MA-APP → S3 · VS-S7-MAY-TU-CHOI, VS-S7-HUY-CHI-THEO-CHU, VS-S7-HOAN-CHI-THEO-CHU → S7b · VS-S7-HUY-BO-GIO, VS-S7-HUY-BO-NGUOI, VS-S7-HOAN-BO-GIO, VS-S7-HOAN-BO-NGUOI → S7c · VS-S9-CONG-TIEN-VE → S9 · VS-S10-HET-HIEU-LUC, VS-S10-HAI-DONG → S10 · BV-GOM-KHONG-CHEP → S13 |
| Người làm để trống | VS-NGUOI-TRONG-LA-KHACH → S15 |
| Che chi tiết | BV-CHE-KHOA, VS-KHOA-TK-CHU-THO → S1b · BV-CHE-PHAN → S14 · VS-TEN-O-GIA-TRI → D1 |
| Ghi ở 9 cửa sửa khách | BV-GHI-PUT-KHACH → D1 · BV-GHI-CK-KHACH → D2 · BV-GHI-NGUOI-NHAN → D3 · VS-GHI-NGUOI-NHAN-TRUNG → D3c · BV-GHI-DIA-CHI-CU, BV-SAU-KHI-SO-DIA-CHI → D4 · VS-SAU-KHI-KHI-GIU → D4c · BV-GHI-CK-V2 → D5 · BV-GHI-HO-SO, BV-GHI-HO-SO-HOA-DON, BV-CSDL-HOA-DON → D6 · BV-GHI-THEM-DIA-CHI → D7 · BV-GHI-SUA-DIA-CHI → D8 · BV-GHI-DANG-KY → D9 · VS-GHI-KHONG-DOI → D2b |
| Ghi đăng nhập | BV-GHI-DANG-NHAP → D11 · VS-GHI-DANG-NHAP-SAI → D12 |
| Nâng cấp hỏng / cùng giao dịch | BV-NANG-CAP-HONG-GHI, BV-NANG-CAP-HONG-DOC → N2 · VS-NANG-CAP-HONG-BO-HET → N3 · VS-GHI-NUOT-LOI → N1 |
| Sao lưu / ẩn danh / dọn thử | BV-CHI-CHU-XEM → K4 · BV-KHONG-KHOI-PHUC → K5 · BV-AN-DANH → K7 · BV-DON-THU → K6 |
| Màn / menu / đường | BV-MENU-CHI-CHU → M1 · BV-DUONG-CAN-QUYEN → M2 · VS-MAN-FETCH → M3 · VS-MAN-GUI-NGAY, VS-DUONG-DON-BO-NGAY → M4 · BV-XEM-THEM-HET-TRANG → M5 · VS-MAN-LOI-GIU-CU → M6 · VS-MAN-LUOT-CU-DE → M7 |
Lượt đầu sau soát vòng 1: 56/60 — 4 SỐNG (VS-TIM-KHONG-THOAT, BV-NGUON-S3-QUAY, VS-MA-APP, VS-SAU-KHI-KHI-GIU) = lỗ của bài (K3) → siết S3 (thêm mã App tự gửi,
soi giá trị băm), thêm D4c, T11b → 60/60. Không có trong bộ, có lý do: BV-NGUON-S8 (tương đương), VS-GHI-TRUOC-KIEM (= VS-GHI-DANG-NHAP-SAI), BV-NGUON-S9 (= VS-S9-CONG-TIEN-VE).

## Soát bảo mật (/soat-bao-mat — agent độc lập, HEAD 56c1c61b, 30 commit)
Số lỗ hổng: trước lọc 0 · sau lọc 0 (bước 2 không tìm thấy → không cần bước 3 lọc báo nhầm). Báo cáo chép nguyên:

Không tìm thấy lỗ hổng nào đạt ngưỡng.

Phạm vi đã rà: nhánh `viec/NHAT-KY-1`, 335b6f5^ → HEAD 56c1c61b (30 commit). Đọc hết diff `server/`, `client/src/`, `kiem_tra_truoc_khi_giao.js`; bỏ qua `client/dist`, bài thử `cong_cu/thu_*.js` và công cụ chụp ảnh / đột biến trong `viec/NHAT-KY-1/` (file thử, không chạy ở quầy).

- **Phân quyền cửa GET /api/pos/nhat-ky-hoat-dong** (`server/nhat_ky/duong.js:18`): `authenticate` → `chiChuHoac(CHI_CHU)`. `duocLam` (`server/utils/quyenThem.js:45`) chỉ cho quản lý qua khi mã nằm trong `MA_HOP_LE`; `chi_chu_quan` không nằm trong đó (`quyenThem.js:48` chú thích) → chỉ chủ quán, kể cả quản lý được trao quyền thêm cũng không. Chỉ GET, không có đường ghi / sửa / xoá.
- **Chèn SQL** (`server/nhat_ky/duLieu.js`): tên cột / bảng / điều kiện `dk` / `nhom` đều là hằng trong file; `ds()` chỉ nhận hằng (`CUA_TAI_KHOAN`, khoá `TEN_CONG`, khoá `LOAI`). Mọi giá trị người dùng (`tu`, `den`, `ai`, `tim`, con trỏ `sau`, danh sách SĐT / tài khoản tìm theo tên) đi qua tham số `?`; LIKE có thoát + `ESCAPE`. `nhom` kiểm theo danh sách `NHOM_MA` trước khi dùng `in` (không lọt tên thuộc tính lạ của object). Con trỏ `sau` qua regex chặt, `hang` chỉ so số.
- **Lộ dữ liệu**: các câu đọc không chọn cột bí mật (`ma_bam`, `tai_khoan`, `anh`, `details` JSON nguyên, ngày sinh cũ / mới đều không có). Dòng nhật ký Cài đặt thêm lớp che bí mật thứ hai (`laBiMat`, `boPhanBiMat`) — lớp một vẫn ở lúc ghi, và màn Nhật ký Cài đặt sẵn có đã cho quản lý xem dữ liệu này nên không phát sinh lộ mới. Đăng nhập: hàm ghi chỉ lấy `username` / `role`, không ghi băm mật khẩu.
- **Sao lưu** (`server/routes/backup.js`): bảng mới nằm trong `BANG_KHONG_KHOI_PHUC` (tệp sao lưu không ghi đè / giả dòng được) và `BANG_CHI_CHU_XEM` (`/backup/info` ẩn bảng với người không phải chủ quán). `/export-all` và `/export/:table` vẫn chỉ owner (`backup.js:453`, `:523`).
- **Ẩn danh khi khách xoá tài khoản**: `xoaTaiKhoan.js` đã thêm `khach_sdt` của bảng mới vào danh sách ẩn danh.
- **Đường App KH (/api/kh)**: không đổi hành vi — tham số `sauKhi` trong `soDiaChi` và `csdl` trong `hoSoKhach.ghiHoaDon` đều có mặc định; App không truyền thì chạy như cũ.
- **Các cửa sửa khách** (`customers.js`, `customers-v2.js`, `registrations.js`): cổng phân quyền giữ nguyên; thay đổi chỉ là gói phần ghi vào cùng giao dịch với dòng nhật ký. (Ghi chú: `PUT /customers/:id` và `PUT /registrations/:id` chỉ cần đăng nhập, không kiểm quyền riêng — có từ trước, không do nhánh này.)
- **Giao diện** (`NhatKyHoatDong.jsx`): React, không dùng `dangerouslySetInnerHTML`; đường dẫn trong `Link` có `encodeURIComponent`, ngày đã kiểm định dạng ở máy chủ.

Ghi chú phiên chính: báo cáo soát ở HEAD 56c1c61b — sau đó chỉ commit 0426a5cf (trang_thai.md, không đổi code).

SOÁT BẢO MẬT: ĐẠT

## CHƯA KIỂM
- Nguồn S4 S6 S7 S7b S8 S10 S11 và vài dòng S9 dựng bằng câu chèn đúng dạng câu ghi của sổ đó (không đi hết đường thật của từng việc — đường huỷ / hoàn có duyệt
  / tặng tay / xoá PIN có bài riêng). Dạng câu ghi đối chiếu tay với nơi ghi thật (orders.js:1998 · 2080, hoan/duLieu.js:117 · 123, refunds.js:219…).
- Hai người cùng bấm sửa một khách cùng lúc: mỗi lần là một giao dịch riêng nên mỗi lần một dòng — chưa có ca chạy song song thật.
- Khôi phục sao lưu thật bỏ qua bảng mới: chỉ khoá bằng tên trong `BANG_KHONG_KHOI_PHUC` (K5) — vòng khôi phục dùng chung danh sách đó có bài riêng.
- Tốc độ trên Turso thật (13 câu song song / lần mở trang; `pos_kh_ma_dang_nhap`, `pos_yeu_cau` không có chỉ mục theo cột giờ) — chỉ đo trên kho tạm (5–8 ms).
- Không đọc được nhánh song song (`git ls-remote` / `gh` bị chặn) → chưa đối chiếu số bước `108` với OTP-QUAY-2 / KHOA-KH-1 / QUYEN-THEM-2; chủ quán dặn chat đổi khi gộp.
- Màn trên điện thoại thật: chỉ chụp Chromium 390 / 1024 px.

## Nối nguồn KHOA-KH-1 (25.12.2026 — sau khi chat ghép main 032a62e17, phiếu mục "Chat 25.12")
- `git pull --no-rebase --ff-only origin viec/NHAT-KY-1` → HEAD c686221e (đã có KHOA-KH-1: bảng `pos_khoa_khach`, bước 104; cửa `server/khoa_khach/duong.js`).
- Đọc code thật: `pos_khoa_khach` (id, khach_id, viec 'khoa' | 'mo' | 'xoa', den, ly_do, nguoi, luc) — sổ CHỈ-THÊM, ghi ở `khoa_khach/duLieu.js` ghiKhoa / ghiMo / ghiXoa.
  Chủ quán xoá (`duong.js` POST /:id/xoa) gọi ĐÚNG hàm khách tự xoá `xoaTaiKhoan` (ghi một dòng `pos_xoa_tai_khoan`, không cột người) RỒI ghi dòng `xoa` ở
  `pos_khoa_khach` (giao dịch riêng).
- **Lỗi tìm ra khi nối (K4):** nguồn `xoa_tk` cũ hiện MỌI dòng `pos_xoa_tai_khoan` là "Khách tự xoá tài khoản App" người "Khách (App)" → lần CHỦ QUÁN xoá hiện thành khách
  tự xoá (sai người) + một dòng nữa ở nguồn mới. Sửa: `xoa_tk` bỏ khách có dòng `xoa` ở `pos_khoa_khach` (một khách chỉ xoá được một lần — `xoaTaiKhoan` chặn DA_XOA).
- Đã làm: nguồn `khoa_kh` (`pos_khoa_khach k LEFT JOIN pos_customers c`, đọc sổ có sẵn, KHÔNG ghi bản thứ hai; LIMIT 51 như mọi nguồn — T3 đủ 14 câu):
  "Khoá tài khoản khách" (tới khi mở · lý do) · "Đình chỉ tài khoản khách" (tự mở 00:00 ngày dd/mm/yyyy · lý do) · "Mở khoá tài khoản khách" · "Chủ quán xoá tài khoản
  khách" (Khách #id — khách đã ẩn danh, không SĐT); nhóm "Tài khoản khách"; lọc theo người / SĐT / tên khách / lý do.
- Nâng cấp hỏng: thay phép riêng cho bảng nhật ký bằng phép chung `bangDangCo` + `bangCua` — mọi nguồn thiếu bảng (kể cả bảng chỉ dùng trong điều kiện, như
  `pos_khoa_khach` trong điều kiện của `xoa_tk`) bị bỏ, màn vẫn mở. Không bước hỏng → không tốn câu đọc nào.
- Bài thử: S16 (cửa thật), S16a (4 dòng đúng chữ), S16b (chủ quán xoá không hiện "Khách tự xoá"; App tự xoá vẫn như cũ), S16c (lọc SĐT / người), S16d (thiếu bảng → màn
  vẫn mở); T3 / K1 13 → 14 sổ. Đỏ trên HEAD 0bceac5d (chưa nối): 100 · 4 (S16a, S16b, S16c, T3) — bang_chung_do.txt. Sau nối: 104 · 0.
- Đột biến cả bộ trên HEAD e81f9ed8: **74/74 BẮT** (ĐỐI CHỨNG 104 · 0). Đột biến thêm: BV-NGUON-KHOA-KH, VS-XOA-TK-TRUNG, VS-DINH-CHI-NHU-KHOA, VS-XOA-KHACH-QUA-SDT, BV-KHOA-KH-KHONG-LOC-NGUOI, BV-BANG-THIEU-CHI-BANG; neo BV-NANG-CAP-HONG-DOC
  đổi theo dòng mới (bắt N2 hoặc S16d).
- Ảnh hưởng (LUAT §9): ĐỔI — màn thêm một nguồn; `xoa_tk` thêm điều kiện; phép thiếu bảng thành chung. GIỮ NGUYÊN — `server/khoa_khach/*`, `xoaTaiKhoan.js`, `backup.js`
  không đổi một dòng (màn chỉ SELECT; K1 băm 14 sổ trước = sau); khách tự xoá trên App vẫn hiện như cũ (S16b, S4); /api/kh không đổi → không tăng PHIEN_BAN; giao diện
  không đổi (nhóm "Tài khoản khách" đã có) → không dựng lại dist, không chụp lại ảnh.
- OTP-QUAY-2 chưa gộp — chỗ nối để như kế hoạch (thêm một phần tử NGUON khi việc đó gộp).
- Phát hiện: dòng `xoa` của `pos_khoa_khach` ghi ở giao dịch RIÊNG sau khi xoá (`khoa_khach/duong.js`, lỗi chỉ ghi log). Nếu lần ghi đó hỏng, lần chủ quán xoá sẽ hiện như
  "Khách tự xoá tài khoản App" (thiếu người, không mất dữ liệu). Sửa tận gốc là đưa dòng `xoa` vào cùng giao dịch của `xoaTaiKhoan` — việc của KHOA-KH-1, ngoài Phạm vi.
- CHƯA KIỂM: trường hợp dòng `xoa` ghi hỏng (Phát hiện trên) không có ca; tốc độ 14 câu / lần mở màn trên Turso thật.

## Kiểm cuối (LUAT §6.3)
- `npm test -- --day-du` (HEAD 0426a5cf — sau đó chỉ đổi trang_thai / bằng chứng): **PASS 257 · FAIL 0 · CẢNH BÁO 3**; "dist đã commit KHỚP với src hiện tại" ✓.
  Ba cảnh báo đều ở file việc này không đụng (`git diff 648c1e76 HEAD` rỗng cho các file đó): `packages.js:201` GET có lệnh ghi; 6 chú thích trỏ số dòng cứng
  (server/kho/tinh.js, thu_P20, thu_P26c ×3, thu_THONGBAOKM2); `thu_gia_lap.js` chạy 100.5 s > 80 % hạn 120 s — **báo chủ quán, không nới hạn** (đăng nhập giờ là
  một giao dịch BEGIN/UPDATE/INSERT/COMMIT — có thể góp vài phần trăm; chưa đo riêng trên gốc).
  Dòng gợi ý "HẠ NGUONG_ROUTE_GHI_KHONG_LOIGHI xuống 39" (đếm 39 < 47) — không hạ trong việc này (bánh cóc của việc khác; chat hạ khi gộp nếu muốn).
- `node tu_chay/cong.js chay . 335b6f5^ HEAD viec/NHAT-KY-1` (HEAD e48001fb): **✓ CỔNG CHẠY ĐẠT** (A13 --day-du 1118 s / trần 1800 s). Lần đầu đỏ 7 lý do A16:
  dòng `SỐ CA` thiếu tiền tố `cong_cu/` → sửa bằng chứng, chạy lại đạt. Cảnh báo A16: `thu_GIAODIEN6.js` trên gốc in 45 ca ≠ 46 ở head — đúng: bài sinh một ca
  cho mỗi màn trong FILE_MAN, màn mới thêm một ca; trên gốc 44 đạt · 1 hỏng (B4n) = 45 (bang_chung_do.txt).
- `bash ban_mau_pos/chay_thu.sh`: không chạy — việc không đụng màn Bán hàng / Lịch sử đơn / In / bản mẫu (LUAT §9.5 chỉ đòi khi đụng).

## Bài học
1. **K5 · dữ liệu PHỤ thành điều kiện chặn đường chính** (soát vòng 1 lỗi 1: bảng nhật ký từ bước nâng cấp; bộ chạy dừng ở bước hỏng → mọi đăng nhập 500).
   KHOÁ (trong Phạm vi, đã làm): ca N1–N3 + 4 đột biến. NGUYÊN TẮC đề xuất (KHUON_LOI K5, ngoài Phạm vi): "lệnh ghi phụ (nhật ký, thống kê) trên đường sống còn
   mà bảng đến từ bước nâng cấp → ca 'bước hỏng + chưa có bảng → thao tác chính vẫn chạy' (luật quầy vẫn mở, database.js)".
2. **K4 / K3 · lọc 'việc máy tự làm' bằng chữ tự do người cũng gõ được; rồi khoá cả cụm không khoá từng vế** (vòng 1 lỗi 2 → vòng 2 lỗi 1). KHOÁ (đã làm): S7b,
   S7c + đột biến bỏ từng vế. NGUYÊN TẮC đề xuất (K3, cùng khuôn VI-ME-1): "bộ lọc nhiều vế → mỗi vế một ca mà dòng hợp lệ khác dòng bị lọc ở ĐÚNG MỘT vế".
3. **K1 · ghi người trống = 'Khách (App)'** (vòng 2 nghi ngờ). BỎ — LUAT 6.6 đã nói "hiện đúng như dữ liệu"; đã sửa + ca S15.
4. **K3 · 4 đột biến SỐNG là lỗ bài thử** (S3, D4c, T11b). BỎ — luật "đột biến có đối chứng" bắt đúng việc.
5. **K7 · dòng SỐ CA thiếu tiền tố `cong_cu/`** (cổng A16 bắt). BỎ — cổng đã khoá.
6. **Giao diện · màn lọc có cửa trả 400 để dữ liệu lọc cũ dưới tiêu đề mới; lượt gọi cũ đè lượt mới** (vòng 2 lỗi 4). NGUYÊN TẮC đề xuất (ngoài Phạm vi): đưa vào
   mục giao diện CHECKLIST: "màn lọc: lỗi → xoá danh sách; giữ số lượt gọi, bỏ trả lời cũ".
KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 3 (mục 1, 2 vừa KHOÁ vừa đề xuất NGUYÊN TẮC).
Ghi chú: hook dừng phiên có lúc đòi push — đã push; không có đòi git config / amend / rebase trong phiên này.

## Báo cáo 7 mục
```
VIỆC:        NHAT-KY-1 — Nhật ký hoạt động: ai làm gì, chỉ chủ quán xem, không trao được, chỉ đọc
ĐÃ SỬA:      server/nhat_ky/{duong,duLieu,tinh}.js (mới) — GET /api/pos/nhat-ky-hoat-dong (authenticate + chiChuHoac): gom 13 sổ đã có + sổ mới, trang 50 dòng
               con trỏ, lọc người / việc / ngày / ô tìm (SĐT, số đơn, tên khách, tên nhân viên), che bí mật; ghi dòng CÙNG giao dịch; nâng cấp hỏng → bỏ qua (coBang)
             server/nang_cap/108_nhat_ky_hoat_dong.js (mới, số tạm) — bảng pos_nhat_ky_hoat_dong + chỉ mục
             server/routes/auth.js — đăng nhập đúng ghi một dòng (Q1) · customers.js, customers-v2.js, registrations.js — 9 cửa sửa khách ghi tên ô (Q2)
             server/utils/soDiaChi.js (tuỳ chọn sauKhi) · hoSoKhach.js (tham số csdl) — mặc định như cũ, App không đổi (Q5)
             server/routes/backup.js — sao lưu có bảng, không khôi phục, tên chỉ chủ quán thấy (Q6) · xoaTaiKhoan.js (ẩn danh) · donThu.js · server/index.js (gắn cửa)
             client/src/pages/QuanLy/NhatKyHoatDong.jsx (mới), menu.js, App.jsx (CanQuyen chi_chu_quan); client/dist dựng lại (index-BS2KHa7X.js)
             cong_cu/thu_NHATKY1.js (mới, 99 ca) + kiem_tra_truoc_khi_giao.js (thêm một dòng chạy bài); 6 bài cũ thêm nút / đường / số dòng (LUAT 6.7)
BÀI THỬ:     thu_NHATKY1.js trên gốc 648c1e76 → ĐỎ 8 đạt · 91 hỏng (8 ca xanh đều là ca "phải KHÔNG đổi"); HEAD → XANH 99/99. Ca thêm sau soát đều đỏ trên HEAD
             trước sửa (S1b, S7b, T15, T16, N2, S15, T17, M6, M7). 6 bài cũ: bản mới đỏ trên gốc, xanh trên HEAD. Đột biến 68/68 BẮT (đối chứng 99 · 0).
             npm test --day-du PASS 257 · FAIL 0 · CẢNH BÁO 3 (không thuộc việc này). Cổng `cong.js chay` ĐẠT. Soát 2 vòng + vòng sửa 3; soát bảo mật ĐẠT (0 lỗ hổng).
ĐÃ RÀ K4:    grep "UPDATE pos_customers" → 19 chỗ; 9 cửa quầy móc hết, chỗ còn lại là App (Q5) / sổ riêng / tự động. soDiaChi: 3 chỗ quầy móc, 4 chỗ App không.
             Chỗ ghi bảng mới: 8 chỗ gọi đều qua `ghi` (có coBang); chỗ đọc: docTrang, backup, xoaTaiKhoan, donThu. Đăng nhập: auth.js móc; /api/nd không (Phát hiện).
             Vùng ảnh hưởng (LUAT §9): 13 sổ nguồn băm trước = sau (K1); màn Nhật ký Cài đặt + Khôi phục như cũ (K2, K3); thân trả lời / mã lỗi các cửa sửa khách như
             cũ; lỗi 4xx không ghi; /api/kh không đổi cửa nào → không tăng PHIEN_BAN; tiền / điểm / ví / Đối soát không chạm (chỉ SELECT).
CHƯA KIỂM:   nguồn S4 S6 S7 S7b S7c S8 S10 S11 + vài dòng S9 dựng bằng câu chèn đúng dạng câu ghi, không đi hết đường thật; hai người sửa cùng lúc chưa chạy song song;
             khôi phục sao lưu thật bỏ qua bảng chỉ khoá bằng tên trong danh sách; tốc độ trên Turso thật (13 câu / lần mở màn; đăng nhập thêm một giao dịch) và
             thu_gia_lap gần hạn 100.5 s; số bước 108 chưa đối chiếu nhánh song song (git ls-remote bị chặn); màn chỉ chụp Chromium 390 / 1024, chưa điện thoại thật.
GIT:         (dòng dưới — git log --oneline -2 sau commit cuối)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 3 — chi tiết ở ## Bài học
```


## Kiểm cuối lượt nối nguồn KHOA-KH-1 (25.12)
- `thu_NHATKY1.js` 104 đạt · 0 hỏng · đột biến 74/74 BẮT (đối chứng 104 · 0).
- `npm test -- --day-du` (HEAD f369522e): **PASS 260 · FAIL 0 · CẢNH BÁO 2** (`packages.js:201` GET ghi; 6 chú thích số dòng cứng — file việc này không đụng);
  "dist đã commit KHỚP với src" ✓. Cảnh báo `thu_gia_lap.js` gần hạn của lượt trước không còn.
- Cổng: `node tu_chay/cong.js chay . 335b6f5^ HEAD viec/NHAT-KY-1` ĐỎ 17 lý do A16 — mốc PHIEU có trước lần chat ghép main, nên bài thử của các việc vừa gộp
  (KHOA-KH-1, BAN-SAO-1, MANKHACH-3, KHO-IN-2, SUA-TIEN-1…) bị tính vào việc này. Theo tiền lệ XOA-TK-1 (ghép main 872e600e), chạy với mốc main vừa ghép:
  `node tu_chay/cong.js chay . 032a62e1 HEAD viec/NHAT-KY-1` → **✓ CỔNG CHẠY ĐẠT** (A13 --day-du 1029 s / trần 1800 s; cảnh báo A16 `thu_GIAODIEN6.js` 45 ≠ 46 —
  đúng như lượt trước: màn mới thêm một ca).
- /ra-soat, /soat-bao-mat: không chạy lại — lượt này chỉ thêm một nguồn ĐỌC (SELECT có tham số, cùng cổng chỉ chủ quán) theo phiếu "Chat 25.12".

## Báo cáo 7 mục (lượt nối nguồn KHOA-KH-1)
```
VIỆC:        NHAT-KY-1 — nối nguồn khoá / đình chỉ / mở / xoá tài khoản khách (KHOA-KH-1) vào màn Nhật ký hoạt động
ĐÃ SỬA:      server/nhat_ky/duLieu.js — nguồn khoa_kh (pos_khoa_khach LEFT JOIN pos_customers, LIMIT 51); xoa_tk bỏ khách có dòng 'xoa' ở pos_khoa_khach
               (chủ quán xoá không hiện lại thành "Khách tự xoá"); bangDangCo + bangCua: nâng cấp hỏng → bỏ mọi nguồn thiếu bảng
             server/nhat_ky/tinh.js — raKhoaKh (Khoá · Đình chỉ (tự mở 00:00 ngày …) · Mở khoá · Chủ quán xoá (Khách #id))
             cong_cu/thu_NHATKY1.js — S16, S16a–d; T3 / K1 13 → 14 sổ; gắn cửa khoa-khach thật · viec/NHAT-KY-1/dot_bien.py +6, sửa một neo
BÀI THỬ:     trên HEAD 0bceac5d (chưa nối) → ĐỎ 100 · 4 (S16a, S16b — lần chủ quán xoá hiện "Khách (App)", S16c, T3); sau nối → XANH 104 · 0;
             gốc 648c1e76 → ĐỎ 8 · 96; đột biến 74/74; npm test --day-du 260 · 0; cổng (mốc main 032a62e1) ĐẠT
ĐÃ RÀ K4:    grep pos_khoa_khach / pos_xoa_tai_khoan: ghi ở khoa_khach/duLieu.js (khoa, mo, xoa) và xoaTaiKhoan.js (App + chủ quán dùng chung) → nguồn xoa_tk
             sửa cùng lượt; backup.js / xoaTaiKhoan.js / khoa_khach/* không đổi một dòng (màn chỉ SELECT, K1 băm 14 sổ trước = sau); /api/kh không đổi
CHƯA KIỂM:   dòng 'xoa' ghi ở giao dịch riêng — nếu hỏng thì lần chủ quán xoá hiện như "Khách tự xoá" (không có ca; Phát hiện cho KHOA-KH-1);
             tốc độ 14 câu / lần mở màn trên Turso thật; OTP-QUAY-2 chưa gộp — chưa nối
GIT:         (git log --oneline -2 sau commit này)
BÀI HỌC:     KHOÁ 1 (S16b + VS-XOA-TK-TRUNG) · NGUYÊN TẮC 1 · BỎ 1 — dưới
```
Bài học lượt này:
1. **K4 · nguồn mới dùng CHUNG hàm ghi với nguồn cũ** (chủ quán xoá gọi xoaTaiKhoan của App) → nguồn cũ tự nhận cả việc mới với nhãn sai. KHOÁ (đã làm): S16b +
   VS-XOA-TK-TRUNG. NGUYÊN TẮC đề xuất (K4, ngoài Phạm vi): "nối một sổ mới vào màn gom → grep hàm ghi của nó, mọi sổ khác hàm đó ghi phải được loại trùng".
2. **Cổng với mốc PHIEU sau khi chat ghép main** đỏ vì bài của việc khác — BỎ: tiền lệ XOA-TK-1 đã có (mốc = main vừa ghép).


## Chat POS bàn 53 — ghép main 446a6a5c6 (25.12.2026 21:20)
Xung đột chỉ ở `client/dist` → chat dựng lại. Chạy lại trên bản ghép: NHATKY1 104 ca · KHTHEMTT1 51/0 · HOPDONG_KH 226/0 · KHOAKH1 99/0 · GONMENU1 79/0 · GONMENU2 63/0 · GIAODIEN6 46/0 · DTLUI1 50/0 ·
SAOLUU2 42/0 · QUYENTHEM1 147/0. `thu_NDAPI1` đỏ ở máy chat do môi trường (ảnh thử nặng quá cỡ), như các lần trước. Bộ kiểm toàn kho CHƯA chạy hết ở máy chat (quá 7 phút) → cổng GitHub là trọng tài.
SOÁT LẦN CUỐI: chat soát thay

## Chat POS bàn 53 — ghép main 67d653cb3 (FACEID-1 #271, QUYEN-THEM-2 #273) (26.12.2026)
Xung đột: `client/dist` (dựng lại), `kiem_tra_truoc_khi_giao.js` (giữ cả hai), `thu_NDAPI1` A2 (39 → 40 dòng). Thêm chữ cho `passkey_bat` / `passkey_tat` / `passkey_go` theo thư Face ID; ca S11b đỏ trước khi sửa,
đột biến BV-CHU-FACEID + VS-CHU-FACEID-DOI BẮT. Chạy trên bản ghép, 0 hỏng: NHATKY1 105 · FACEID1 86 · QUYENTHEM2_pin 47 · QUYENTHEM2 72 · QUYENTHEM1 147 · KHOAKH1 99 · GONMENU1 79 · GONMENU2 63 · GIAODIEN2 127 ·
GIAODIEN6 46 · DTLUI1 50 · SAOLUU2 42 · HOPDONG_KH 245 · KHOIPHUC1 62 · MATKHAU1 96. `thu_NDAPI1` 82 · 8 ở máy chat: các ca ảnh, do môi trường như các lần trước; A2 xanh.
SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: 1057cac0
