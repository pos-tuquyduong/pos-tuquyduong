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

## CHƯA KIỂM
- Nguồn S4 S6 S7 S7b S8 S10 S11 và vài dòng S9 dựng bằng câu chèn đúng dạng câu ghi của sổ đó (không đi hết đường thật của từng việc — đường huỷ / hoàn có duyệt
  / tặng tay / xoá PIN có bài riêng). Dạng câu ghi đối chiếu tay với nơi ghi thật (orders.js:1998 · 2080, hoan/duLieu.js:117 · 123, refunds.js:219…).
- Hai người cùng bấm sửa một khách cùng lúc: mỗi lần là một giao dịch riêng nên mỗi lần một dòng — chưa có ca chạy song song thật.
- Khôi phục sao lưu thật bỏ qua bảng mới: chỉ khoá bằng tên trong `BANG_KHONG_KHOI_PHUC` (K5) — vòng khôi phục dùng chung danh sách đó có bài riêng.
- Tốc độ trên Turso thật (13 câu song song / lần mở trang; `pos_kh_ma_dang_nhap`, `pos_yeu_cau` không có chỉ mục theo cột giờ) — chỉ đo trên kho tạm (5–8 ms).
- Không đọc được nhánh song song (`git ls-remote` / `gh` bị chặn) → chưa đối chiếu số bước `108` với OTP-QUAY-2 / KHOA-KH-1 / QUYEN-THEM-2; chủ quán dặn chat đổi khi gộp.
- Màn trên điện thoại thật: chỉ chụp Chromium 390 / 1024 px.
