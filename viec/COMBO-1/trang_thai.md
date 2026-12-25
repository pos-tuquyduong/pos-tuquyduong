# COMBO-1 — trạng thái

Mở phiên (25.12.2026): nhánh `viec/COMBO-1`, HEAD = FETCH_HEAD = `4e26093` (bằng nhau, cây sạch — không kéo).
```
4e26093 PHIEU: COMBO-1 — chương trình kiểu Combo ở quầy + App KH (bản chạy thử 3.1, dạng dữ liệu App đề nghị)
1389194 Merge pull request #268 from pos-tuquyduong/viec/CT-1b
5775562 CT-1b: trang_thai — chat ghép main 032a62e17, HEAD ĐÃ KIỂM ae29bc850
```

## Đang ở bước
Bước 3 xong — `ke_hoach.md` viết xong, agent phụ đã soát (4 câu). Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.
Chưa viết bài thử, chưa sửa code.

Soát kế hoạch (agent phụ chỉ đọc, 4 câu): không ra ngoài Phạm vi, không phạm Cấm. Đã sửa theo soát:
- Q6 đổi đề xuất sang khuôn CT-1b (đơn có combo chỉ nhận mã / voucher tiền cả đơn). Cách cũ (loại combo bằng `khongGiam`) làm sai nền giảm của món khác,
  sai đền / hoàn (`tienDaTra.js:38`) và sai điểm (`diemThat.js:64–75`). Mình đã đọc lại các dòng đó.
- Hạng của combo đặt TRONG vòng `orders.js:889–891`, vì vòng đó ghi đè nếu đặt trước.
- Q7 theo đúng luật 4 (`ct_khong_diem`; bật = hệ số món như bán lẻ).
- `dsCongKhai` bỏ kiểu combo trong 1a (hợp đồng v69 `:888` chưa có combo); thêm `pos_don_combo` vào sao lưu; truyền `comboChup` cho màn khách.
- Kiểm phần chia ≥ 1đ lúc bán; tính lại `subtotal`; `chon` chỉ nhận trường trong danh sách trắng.
- Các chỗ coi món trong combo là dòng riêng (tem, `donQuay`, `donApp`) giao cho 1b / 1c; thứ tự gộp 1b không trước 1c.
- Thêm ca C21–C30 và 9 đột biến.

## Câu hỏi
Chép từ `ke_hoach.md` mục 4 (mỗi câu đã có đề xuất — chủ quán chỉ cần trả lời "đồng ý" hoặc sửa từng số) + mục 1 (chia phiếu).
Câu riêng của máy: **bản chạy thử 3.1 (artifact) và thư `TRA_LOI_APPKH_GUI_POS_25122026_KHUON_CT` không có trong kho**; người gác chặn công cụ
đọc artifact (`[CC-LA] … mcp__claude-artifacts__read_artifact`). Kế hoạch dựng từ chữ phiếu + code thật. Xin chủ quán lưu HTML bản chạy thử và thư
App vào `viec/COMBO-1/` trước phần màn hình (COMBO-1b) để máy chép đúng hành vi.

## Phát hiện (ngoài phạm vi — không sửa)
- `CLAUDE.md` §3 và §9 ghi bản mẫu "186 phép"; chạy thật `bash ban_mau_pos/chay_thu.sh` (agent phụ chạy) ra **444 đạt · 0 hỏng**, khớp `ban_mau_pos/DAC_TA.md:217`.
- Phần quầy của CT-1b (CT-1b2) chưa có trong `client/src/` (không có `chuong_trinh_id`, `/chuong-trinh/dang-chay`) — nút chương trình ở Bán hàng chưa làm;
  COMBO-1b là giao diện mới, không có phần chương trình nào ở quầy để dùng lại.
- Người gác chặn `git ls-remote` (`[GIT-LENH]`) → không đọc được các nhánh `viec/*` song song (LUAT §9.3); kho nông chỉ có `origin/viec/COMBO-1`.
- Người gác chặn công cụ bộ nhớ (`mcp__memory__memory_list`) — không ảnh hưởng việc.

---

# Phiên làm tiếp COMBO-1a (máy chủ) — chủ quán duyệt kế hoạch 26.12 04:45

Mở phiên: nhánh `viec/COMBO-1`, HEAD = FETCH_HEAD = `94f0c48` (bằng nhau, cây sạch — không kéo).
```
94f0c48 PHIEU: COMBO-1 — chủ quán duyệt kế hoạch 26.12 (làm lại thay vì trả món, tự gỡ voucher %, combo bán được trên sàn ở 1d)
43b4807 COMBO-1: ke hoach (cho duyet) — chia 1a/1b/1c, chia gia combo vao tung mon, 17 cau co de xuat, ca thu + dot bien
4e26093 PHIEU: COMBO-1 — chương trình kiểu Combo ở quầy + App KH (bản chạy thử 3.1, dạng dữ liệu App đề nghị)
```
Mục duyệt cuối `phieu.md` THẮNG `ke_hoach.md` khi lệch. Làm từ bước 4.

## Nhật ký phiên
- Người gác chặn `python3 - <<EOF` sửa `trang_thai.md` (`[B-MANOI]`) → sửa file này bằng công cụ Edit.
- Người gác chặn công cụ bộ nhớ (`[CC-LA] mcp__memory__memory_list`) — không ảnh hưởng việc.
- Người gác chặn chạy `thu_COMBO1a.js` khi chưa commit (`[B-BIMAT-CHU]` — bài có cụm SECRET của khung thử) → commit bài trước rồi chạy (đúng luật skill).
- Người gác chặn biến / `{ }` / `git -C` / `cd` giữa lệnh (`[B-DICHCHU]`, `[B-TENCHU]`, `[GIT-TUYCHON]`, `[B-CD-VITRI]`) → viết lệnh đường dẫn thẳng, tách lệnh.
- Bài thử đỏ bất ngờ trên code đã vá: C24 — bài dựng đợt với `he_so_diem = 1` (thành đợt NHÂN ĐIỂM, `dotGiam.js:44` chỉ đọc giá khi `he_so_diem` NULL).
  Lỗi bài, không phải code (K2) → sửa bài, chạy lại gốc (A16).
- `npm test` lần 1: 5 đỏ — 2 do bảng khớp tiền chưa xếp trường mới `items[].combo_so` (`cong_cu/khop/bang_noi.js`, đã xếp `MA`); 3 do kho NÔNG
  (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2 — "bad revision", cần lịch sử git) → `git fetch -q --unshallow origin viec/COMBO-1`, chạy lại.

## Ảnh hưởng (LUAT §9.1 — grep tên thật)
ĐỔI:
- Bảng: `pos_chuong_trinh` + `gia`, `o`, `mua_kem` · `pos_order_items` + `combo_so` · `pos_phien_thanh_toan` + `combo_chup` · bảng mới `pos_don_combo`
  (bước `server/nang_cap/130_combo.js` — số tạm 130 theo duyệt; `themCot` tự sao lưu bảng cũ).
- `POST /api/pos/orders` (+ tinh-thu, tạo / chốt phiên, màn khách — cùng `taoDonGoc`): nhận dòng `{ combo_id, quantity, note, chon }`; báo giá thêm
  `chiTiet.combo[]` và `items[].combo_so`. Mã lỗi mới: `COMBO_KHONG_HOP_LE`, `COMBO_THIEU_O`, `COMBO_MON_KHONG_DOI`, `COMBO_MON_NGUNG`, `COMBO_KHONG_GOP`,
  `COMBO_CHI_VOUCHER_TIEN`.
- `/api/pos/chuong-trinh`: nhận `kieu: 'combo'` (trả thêm `gia`, `o`, `mua_kem`, `gia_le` cho combo); `/dang-chay` thêm khoá `combo` (khoá `data` y cũ).
- Hoá đơn (`hoaDon.dungHoaDon`): thêm `combo[]` và `mon[].combo_so` CHỈ khi đơn có combo. Đối soát (`doiSoat.tongHop`): thêm `combo[]` (cùng câu — H2).
- Giữ hàng (`banHang.canCuaItems`): mở dòng combo thô của phiên. Đơn sàn (`kenh/duLieu.dungDong`): combo → 400 `COMBO_KHONG_HOP_LE` (tới COMBO-1d).
- Sao lưu: `pos_don_combo` vào `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC`; dọn đơn thử `BANG_THEO_DON`; xoá đơn xoá sổ combo; nhật ký Cài đặt có nhãn 3 cột.
PHẢI GIỮ NGUYÊN (mỗi thứ có ca hoặc bài cũ chạy lại):
- `/api/kh/*` KHÔNG đổi (hợp đồng v69 giữ nguyên): `dsCongKhai` lọc `kieu <> 'combo'` (ca C29); App không gửi được combo — danh sách trắng `donApp.js:73`
  (`TRUONG_TOPPING`… không có `combo_id` / `chon`). Không tăng `PHIEN_BAN`.
- Đơn thường, đơn chương trình người, Giờ vàng, đợt, hạng, mã, voucher, điểm của đơn KHÔNG có combo: không đổi (K1, `thu_CT1b` 132/132, bài cũ trong `npm test`).
- `uuDai.tinhUuDai`, `tinhChuongTrinh`, `topping.dongTopping`, `khongGiam`, `tienMonThuong`, `truKhoDon`, `tienDaTra`, `diemThat` — không sửa một dòng.
- Mã `CT_KIEU_CHUA_LAM` giữ trong `LOI_QUAY` (đường lưu không còn trả).
Song song (LUAT §9.3): người gác chặn `git ls-remote` (Phát hiện cũ) — không đọc được nhánh khác; số bước 130 theo duyệt chủ quán (không đụng 105–129).
