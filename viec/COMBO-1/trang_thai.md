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
- `/api/kh/*` KHÔNG đổi (hợp đồng v69 giữ nguyên): `dsCongKhai` lọc `kieu <> 'combo'` (ca C29); App không gửi được combo — `donApp.dungItems` (`donApp.js` hàm
  `dungItems`, khối `return { items: mon.map(...) }`) dựng lại mỗi dòng từ đầu, chỉ `sx_product_type` / `sx_product_id` / `quantity` / `note` / `co` / `topping` — không có
  `combo_id` / `chon` / khoá nội bộ (sửa sau soát 1: bản trước dẫn sai `donApp.js:73` là `TRUONG_TOPPING`). Không tăng `PHIEN_BAN`.
- Đơn thường, đơn chương trình người, Giờ vàng, đợt, hạng, mã, voucher, điểm của đơn KHÔNG có combo: không đổi (K1, `thu_CT1b` 132/132, bài cũ trong `npm test`).
  Sửa sau soát 1: bản đầu SAI ở đây — dòng thường mang `combo_so` / `combo_gia` / `combo_ct` (dấu nội bộ) từng đặt được giá; vòng 1 bỏ dấu ở cửa
  `taoDonGoc` (`combo.boDauNoi`), ca X1–X5 khoá. Giỏ có combo: `vouchers_xet` giờ mờ voucher không nhận (V1–V3).
- `uuDai.tinhUuDai`, `tinhChuongTrinh`, `topping.dongTopping`, `khongGiam`, `tienMonThuong`, `truKhoDon`, `tienDaTra`, `diemThat` — không sửa một dòng.
- Mã `CT_KIEU_CHUA_LAM` giữ trong `LOI_QUAY` (đường lưu không còn trả).
Song song (LUAT §9.3): người gác chặn `git ls-remote` (Phát hiện cũ) — không đọc được nhánh khác; số bước 130 theo duyệt chủ quán (không đụng 105–129).

## Đột biến (cổng A17 / A18) — `python3 viec/COMBO-1/dot_bien.py`
Đối chứng `thu_COMBO1a.js` (bản chưa đột biến): XANH · 63 đạt · 0 hỏng. Kết quả: **TỔNG 37 đột biến · BẮT 37 · SỐNG 0 · HỎNG 0 · LẠC 0**.

| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| `combo.chiaGiaCombo` — phần lẻ vào ô giá lẻ lớn nhất, bằng nhau → ô trước | `VS-CHIA-DU-CUOI` · `VS-CHIA-HOA-CUOI` | C1a · C1b |
| `combo.moCombo` — giá dòng = phần chia + chênh của ĐÚNG ô đó | `VS-CHENH-DON-O` | C2b |
| `orders` vòng món — giá dòng combo = `combo_gia` | `BV-GIA-CHIA` | C1a |
| `combo.moCombo` — không đọc chênh / giá combo / from_package màn gửi (danh sách trắng) | `VS-TIN-CHENH` · `VS-TIN-GIA-COMBO` · `VS-TU-GOI` | C8 · C8 · C26 |
| `orders` topping — topping trong combo giá thường, chỉ thêm `combo_so` | `VS-TOPPING-0D` | C3a |
| `combo.docComboChay` — kênh (quầy / app + cả hai) | `BV-KENH` | C11a |
| `combo.moCombo` — đủ ô, mỗi ô một lần · món + cỡ trong ô · món chọn VÀ mặc định còn bán · phần chia ≥ 1đ | `VS-O-TRUNG` · `VS-CO-BO-QUA` · `VS-NGUNG-CHI-MON-CHON` · `BV-PHAN-1` | C12 · C13 · C14 · C28 |
| `orders` cửa — combo không gộp chương trình người | `BV-GOP` | C15 |
| `kenh/duLieu.dungDong` — đơn sàn gửi combo bị từ chối | `BV-SAN` | C31 |
| `orders` Giờ vàng (`mucCua`) · đợt (`dotCua`) — dòng combo không vào | `BV-GIO-VANG` · `BV-DOT` | C4b · C24 |
| `orders` vòng hạng — % riêng combo, theo công tắc `cong_hang` | `VS-HANG-THUONG` · `VS-HANG-BO-CONG-TAC` | C5a · C5b |
| `orders` vòng món — combo tắt tích điểm → món combo 0 | `BV-DIEM` | C7b |
| `orders` khối voucher combo — công tắc voucher · chỉ mã / voucher TIỀN cả đơn · báo giá mềm · gỡ thật | `BV-VOUCHER-TAT` · `BV-VOUCHER-PT` · `VS-VOUCHER-CUNG` · `VS-VOUCHER-GO-SAI` | C21d · C21b · C21e · C22a |
| `banHang.canCuaItems` — giữ hàng mở dòng combo | `BV-GIU` | C9 |
| `giuCho.chotPhien` / `orders.layCombo` — chốt theo bản chụp | `BV-CHUP` · `VS-CHUP-DOC-SONG` | C10a · C10a |
| `manKhach.dungHien` — màn khách cùng bản chụp | `BV-MAN-KHACH` | C32 |
| `orders` ghi `pos_don_combo` · `hoaDon` khối combo · xoá đơn xoá sổ combo | `BV-SO-COMBO` · `BV-HOA-DON-COMBO` · `BV-XOA-SO-COMBO` | C18a · C18a · C20c |
| `doiSoat` — chỉ đơn còn completed | `VS-DOI-SOAT-HUY` | C20b |
| `backup.BANG_KHONG_KHOI_PHUC` · `donThu.BANG_THEO_DON` | `BV-SAO-LUU` · `BV-DON-THU` | C30 · C30b |
| `chuong-trinh` — dạng combo (`laCombo`) · món có thật (`kiemMonCombo`) · App không thấy combo | `BV-CAI-DAT-DANG` · `BV-CAI-DAT-MON` · `VS-CONG-KHAI-LO-COMBO` | C16c · C16c · C29 |

## Kiểm (trước soát)
- `npm test` (sau `--unshallow`, HEAD a66b7099 + hồ sơ): PASS 253 · FAIL 0 · CẢNH BÁO 2 (cảnh báo cũ: `packages.js:201` GET ghi; chú thích số dòng cứng ở file khác).
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 259 · FAIL 0 · CẢNH BÁO 2.

## Soát độc lập — lần 1 (agent `/ra-soat`, HEAD 6c6868ba) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt bằng lời thường: phần chia giá combo, hạng, Giờ vàng, voucher, kho, hoá đơn và Đối soát đều chạy đúng như bài thử nói. Mình đã chạy lại `node cong_cu/thu_COMBO1a.js`: 63 đạt · 0 hỏng. Chạy thử 3 đột biến (BV-GIA-CHIA, VS-HANG-THUONG, BV-VOUCHER-PT) kèm đối chứng: bắt cả 3. Nhưng bản vá **mở ra một lỗ tiền mới**: ở quầy, bất kỳ nhân viên nào đã đăng nhập cũng đặt được giá tuỳ ý (1đ, thậm chí số âm) cho một món THƯỜNG. Chỉ cần gửi kèm ba khoá nội bộ `combo_so` / `combo_gia` / `combo_ct` trong dòng món. Lỗ này vi phạm ràng buộc vĩnh viễn số 1 "Server tự tra giá". Mình đã đo được bằng một lệnh thật (chi tiết bên dưới).

LỖI TÌM ĐƯỢC:
1. `server/routes/orders.js:569` (`const unitPrice = item.combo_so ? item.combo_gia : …`), `:587` (`item.combo_ct.tich_diem`), `:561` (`rieng = layTuGoi || item.combo_so ? null : …`), `:903` (`it.combo_ct ? ptHangCt(it.combo_ct …)`), cùng `server/utils/combo.js:117` (`if (!laDongCombo(it)) { ra.push(it); continue; }`) và `orders.js:304` (đơn không có combo thì `items = itemsGui`, giữ nguyên thân thô).
   - Lỗi: ba khoá nội bộ dùng CHUNG tên với thân yêu cầu, và không chỗ nào xoá chúng khỏi dòng thường. Một dòng thường mà màn hình gửi `{product_id, quantity:1, combo_so:1, combo_gia:1, combo_ct:{tich_diem:true}}` thì máy chủ ghi đúng giá 1đ.
   - Đã đo: script `/tmp/claude-0/s/113230611441/scratchpad/soat2.js` gọi thẳng `orders.taoDon` ở chế độ chỉ tính, kết quả:
     - đối chứng: A lẻ → `{"total":30000,"items":[30000]}`
     - A kèm `combo_so`/`combo_gia:1` → `{"total":1,"items":[1]}`
     - A với `combo_gia:-20000` + B → `{"total":5000,"items":[-20000,25000]}`
     - A có `combo_so` mà thiếu `combo_ct` → TypeError ở `orders.js:587:73`, trả 500 `LOI_MAY_CHU`.
   - Hậu quả thêm:
     - qua mặt cổng phân quyền chiết khấu POS-AUTHZ;
     - qua mặt luật "topping đứng một mình phải có giá bán riêng" (`giaBanRieng` bị bỏ qua);
     - `combo_ct.hang_pt` giả cho giảm tới 90 % trên món thường;
     - `combo_gia:0` biến món thường thành dòng 0đ. Huỷ đơn đếm dòng 0đ là lượt gói (`orders.js:2190`, `:2372`; `goiKhach.js:9`), nên có thể trả lượt gói khống.
   - Đường bị ảnh hưởng: POST /orders, /tinh-thu (TRUONG_TINH_THU nhận nguyên `items`), tạo phiên QR (`giuCho.taoPhien` → thân thô) rồi chốt phiên, màn khách. App KH an toàn vì `donApp.dungItems:229–233` dựng lại dòng từ đầu.
   - Khuôn: **K4** (danh sách trắng chỉ áp cho dòng combo, quên đường song song là dòng đi thẳng qua) + **K3** (C8/C26 chỉ thử trường lạ trong dòng combo / `chon`, không có ca "dòng thường mang khoá nội bộ"; không đột biến nào gỡ phép lọc vì không có phép lọc) + vi phạm P3/P4, CLAUDE.md §5.1, Cấm "Không tin số tiền client gửi".
   - Cách vá gợi ý: ở cửa `taoDonGoc`, xoá `combo_so`/`combo_gia`/`combo_ct` khỏi MỌI dòng của `itemsGui` trước `moCombo`. Hoặc gọn hơn và an toàn hơn: giữ dấu combo trong một `Map`/`WeakMap` theo đối tượng dòng, không đặt khoá thường. Kèm ca đỏ trên HEAD hiện tại và đột biến gỡ phép xoá.
2. `orders.js:1784–1800` (`xetVoucherVi`) và `:1734–1770` (`xetMotVoucher`): `vouchers_xet` không biết luật combo Q6. Với giỏ có combo, voucher ví CHƯA chọn vẫn báo `dung_duoc: true` trong hai trường hợp: voucher % hoặc theo món, và mọi voucher khi combo tắt công tắc voucher. Chỉ voucher ĐÃ chọn mới bị gỡ (khối `:955–975`). Duyệt 4c muốn máy chủ đánh dấu đúng để màn hình tự làm mờ, không phải thử nhiều lần. Nếu để vậy, 1c / 1b phải chép luật Q6 sang màn hình, trái "một quy tắc một chỗ". Khuôn: K4.
3. `orders.js:2389–2390`: chú thích CT-1b "đơn bị xoá → lượt trả lại" bị dời sang dòng `DELETE FROM pos_don_combo`; dòng `pos_don_ct` mất chú thích. `combo.js:6` ("Số tiền màn hình gửi … KHÔNG đọc") và `orders.js:569` ("phần giá chia … (combo.moCombo)") là khẳng định sai do lỗi 1. Khuôn: K1 (TU-CHAY-6: chú thích là khẳng định).
4. `viec/COMBO-1/trang_thai.md` mục Ảnh hưởng ghi "Đơn thường … KHÔNG đổi" và "App không gửi được combo — danh sách trắng `donApp.js:73`". Câu đầu sai do lỗi 1. Câu sau dẫn sai dòng: dòng 73 là `TRUONG_TOPPING`, chỗ chặn thật là `dungItems:229–233`. Khuôn: K1.

NGHI NGỜ:
- Q13 ("ô đổi tự bỏ món ngừng bán; món mặc định ngừng bán thì combo hiện hết hàng"): `combo.kemTen` (`combo.js:91–100`) đọc tên mà không đọc `is_active`, và `/dang-chay` không gắn dấu hết hàng. Quầy (1b) không có dữ liệu để làm Q13. Chưa rõ phần này giao 1a hay 1b.
- Ca C22c ("voucher bị gỡ không bị tính là đã dùng") xanh cả trên gốc. Trên HEAD cũng không có đường nào tiêu voucher được: POST trả 400 trước, tinh-thu không ghi. Đây là ca "phải KHÔNG X" chưa đủ điều kiện kích hoạt X (K3), nên gần như không đo gì.
- Báo giá mềm: voucher % bị gỡ SAU `kiemVoucherDon`. Voucher hợp lệ khác có thể đã bị loại oan vì `VUOT_SO_VOUCHER` / `VOUCHER_PHAN_TRAM_HAI`, do bộ đếm còn tính voucher vừa gỡ. Chưa dựng ca thử.
- Chốt phiên QR sau khi khách đã trả, mà giá món mặc định đổi mạnh làm phần chia ra 0đ, hoặc món ngừng bán → chốt trả `COMBO_KHONG_HOP_LE` / `COMBO_MON_NGUNG`. Cùng khuôn với món thường ngừng bán (đã có sẵn), nhưng chưa có ca thử.
- C30 kiểm tĩnh bằng cách dò chuỗi trong `backup.js` (kiểm "bản vá có mặt", E11), không chạy khôi phục thật.
- Đối soát: có dòng báo cáo combo (`doiSoat.js:249–254`) nhưng không có bất biến kiểu I23 của CT-1b. Ví dụ: dòng `combo_so` ↔ dòng `pos_don_combo`; Σ giá các dòng combo = (gia + chenh) × số lượng. LUAT §5 đòi "quy tắc đối soát" cho tính năng tiền mới; chỉ có dòng hiện số là chưa đủ để bắt lệch.

NGHIỆM THU: 40/48 mục có bằng chứng · mục thiếu:
- Phiếu "server KHÔNG tin giá / chênh client gửi" — THỦNG (lỗi 1).
- Phiếu K5 "gói như cũ" khi có combo, và kế hoạch K5 "gói lấy + combo cùng đơn → huỷ trả đúng số lượt gói" — không có ca trong `thu_COMBO1a.js`.
- C20 (bản duyệt 4a): C20a không kiểm "điểm đơn không đổi" (đơn r19 không có SĐT nên không có điểm để kiểm). C20b không kiểm "trả đủ" (tiền / kho hoàn), chỉ kiểm trạng thái và Đối soát.
- C25 thiếu hai vế của kế hoạch: "món tắt điểm TRONG combo bật điểm → 0" và "combo tắt + voucher tiền → `tien_hang_diem` số tay".
- C26 thiếu vế "lượt gói không đổi" (đơn không có gói).
- LUAT §6.3: chưa ghi `node tu_chay/cong.js chay` ĐẠT vào `trang_thai.md`.
- `npm test` / `--day-du` lần cuối chưa ghi số vào `trang_thai.md` (chỉ có "lần 1: 5 đỏ"). Báo cáo 7 mục và mục CHƯA KIỂM (phần 1b/1c, giả lập quầy kịch bản combo theo kế hoạch dòng 201) chưa có.

Có bằng chứng:
- Phiếu: đỏ→xanh (bang_chung_do; mình chạy lại 63/63); tiền số tay (C1–C5, C7, C21–C25; mình tính tay lại C1a 27.273/22.727, C2b 58.000, C5a 65.500, C23 60.500, C25a 97.273 — đều khớp); đột biến (tuyên bố 37/37, mình chạy 3/3); kho trừ đúng món (C17); dữ liệu bill phía máy chủ (C18).
- Kế hoạch: C1–C5, C7–C19, C21–C24, C27–C32 (C6 đã thay bằng C21–C22).
- K: K1, K7, K8 (trong bài); K2 qua `thu_CT1b` 132/132; K4 `thu_GIOVANG1` — mình chạy, 67/67, nhưng hồ sơ không ghi; K3 / K6 dựa vào `npm test` (có `thu_KHMUA1`, `thu_TOPPING2`, `thu_VIQUA2`, `thu_WALLET1/2`, `thu_GOI1`, `thu_P26c`) — mình KHÔNG chạy lại `npm test`.

Các mục khác trong 8 mục soát:
- P1: không có thay đổi nào trong `client/src/` → không cần build `dist`. Đạt.
- K5 Cài đặt: tắt combo có món ngừng bán đi qua được. `batTat` chỉ gửi `{dang_bat}` (`ChuongTrinh.jsx:91`), và `doiMon` ở `chuong-trinh.js:288` chỉ chạy `kiemMonCombo` khi đổi ô / mua kèm / kiểu / bật. Phiên đang chờ lúc nâng cấp không có dòng combo → `layCombo` không bị gọi. Đơn cũ có `combo_so` NULL → hoá đơn không thêm khối combo. `/api/kh` không đổi (`donApp.baoGia:283–306` liệt kê trường cụ thể; `dsCongKhai` lọc `kieu <> 'combo'`).
- Đơn giản (mục 8):
  - Gắn nguyên bản chụp `combo_ct` lên từng dòng đơn bằng khoá thường vừa nặng vừa là gốc của lỗi 1. Một `Map` dòng → combo nội bộ trong `taoDonGoc` gọn hơn và kín.
  - `orders.js:309–310` (`layCombo` ba nhánh lồng ternary) và `:958–961` (`loiCb` lồng ternary) khó đọc; tách hai hàm có tên sẽ rõ hơn.
  - `CT_KIEU_CHUA_LAM` giờ là mã chết (`chuong-trinh.js:48`); kế hoạch chủ ý giữ, ghi để chat quyết.

CHƯA SOÁT ĐƯỢC:
- Không chạy toàn bộ 37 đột biến (chỉ 3) và không chạy `npm test` / `--day-du` / `node tu_chay/cong.js chay`.
- Không chạy `thu_KHMUA1`, `thu_TOPPING2`, ví, gói riêng lẻ.
- Không đọc `bang_noi.js` ngoài dòng đổi.
- Không đọc các nhánh `viec/*` song song.
- Không kiểm chạy khôi phục sao lưu thật với file cũ thiếu bảng `pos_don_combo`.
- Chạy trên bản đầy đủ của khung `thu_COMBO1a` thì người gác chặn (chuỗi SECRET trong file nháp), nên lỗi 1 được đo bằng script nhỏ gọi thẳng `orders.taoDon` (không HTTP). Đường HTTP POST /orders đi cùng `taoDonGoc` với `req.body`; mình đọc code thấy vậy nhưng không gọi HTTP thật.

BÀI HỌC:
- KHOÁ:
  - Thêm vào bài thử ca "dòng THƯỜNG mang `combo_so`/`combo_gia`/`combo_ct` → giá lẻ, không 500", kèm đột biến gỡ phép lọc.
  - Thêm một phép kiểm tĩnh hoặc ca chung: mọi khoá mà `taoDonGoc` gắn nội bộ lên `item` không được đọc trước khi đã xoá chúng khỏi `itemsGui`.
  - Ca K5 "gói + combo cùng đơn → huỷ trả đúng lượt".
- NGUYÊN TẮC (đề xuất cho KHUON_LOI.md, K4/K3): "Dấu nội bộ gắn lên đối tượng đầu vào phải ở không gian tên mà client KHÔNG gửi được (Map / Symbol), hoặc xoá khỏi mọi dòng ở cửa. Danh sách trắng cho dòng mới mở phải áp cho cả dòng đi thẳng qua." Thêm ý: ca "máy chủ không tin số màn hình" phải thử cả tên khoá NỘI BỘ của bản vá, không chỉ tên khoá công khai (`unit_price`, `gia`, `chenh`).
- BỎ: không có.

Ghi chú cho phiên chính: script đo lỗi 1 để ở `/tmp/claude-0/s/113230611441/scratchpad/soat2.js` (ngoài kho). Mình không sửa file nào trong kho.
```

## Vòng sửa 1 (theo soát lần 1)
| Lỗi soát | Sửa | Ca (đỏ trên code chưa vá vòng 1 — `bang_chung_do.txt` mục "Vòng sửa 1") | Đột biến |
|---|---|---|---|
| 1 — dòng THƯỜNG mang `combo_so` / `combo_gia` / `combo_ct` đặt được giá (K4 + K3) | `combo.js` `boDauNoi` (`DAU_NOI`); `orders.js:305` cửa `taoDonGoc` bỏ dấu trên MỌI dòng; `orders.js:317` `kiemDonCt` nhận `{ ...req.body, items }` (CT đọc `body.items` — đường song song) | X1 tính thử · X2 chỉ `combo_so` (từng 500) · X3 hạng giả 90 % · X4 POST thật · X5 đơn chương trình người | `BV-DAU-NOI` · `VS-DAU-NOI-CT` · `VS-DAU-NOI-MOT-KHOA` |
| 2 — `vouchers_xet` không biết luật Q6 (K4) | MỘT hàm `loiVoucherCombo` + `laVoucherTien` (`orders.js:1778–1790`) cho khối voucher của đơn VÀ `xetVoucherVi(…, combos = [])` (`orders.js:1795`, tham số mặc định — lời gọi cũ không đổi) | V1 voucher % ví chưa chọn mờ · V2 combo tắt voucher → voucher tiền cũng mờ · V3 (K5) giỏ không combo như cũ | `BV-VOUCHER-VI` · `VS-VOUCHER-VI-LOAI` · `VS-VOUCHER-VI-QUEN-COMBO`; `BV-VOUCHER-PT` neo lại vào hàm mới |
| 3 — chú thích sai (K1) | `orders.js` xoá đơn: chú thích CT-1b về lại dòng `pos_don_ct`; `combo.js` đầu file + `orders.js` dòng `unitPrice` nói rõ dấu màn hình gửi đã bỏ ở cửa | — (chú thích) | — |
| 4 — `trang_thai.md` câu sai (K1) | mục Ảnh hưởng: dẫn đúng `donApp.dungItems`; ghi rõ câu "đơn thường không đổi" từng sai | — | — |
| Nghi ngờ Q13 | `combo.kemTen`: ô đổi bỏ món ngừng bán, `het_hang` khi món mặc định ngừng bán (`combo.js:82–92`) — dữ liệu cho quầy 1b | Q13a · Q13b | `BV-Q13-DOI` · `BV-Q13-HET` |
| Nghiệm thu thiếu | C20a điểm đơn 10 → 10 sau làm lại; C20b trả đủ (điểm 10 → 0, phiếu bán A −2 · B −2 → huỷ); C25c món tắt điểm trong combo bật; C25d combo tắt điểm + voucher tiền → 18.571 (số tay); K5g gói như cũ (`GOI_TAM_DUNG`, cùng mã đơn không combo) | C20a · C20b · C25c · C25d · K5g | (C20b qua `VS-DOI-SOAT-HUY`) |

Rà K4 vòng 1: `grep -rn "combo_so\|combo_gia\|combo_ct" server` ngoài `orders.js` / `combo.js` → chỉ `hoaDon.js:140,183` + `130_combo.js` đọc CỘT CSDL (không đọc thân yêu cầu).
Mọi đường tạo đơn (POST, tính thử, tạo phiên, chốt phiên, màn khách, App) đi qua cùng cửa `taoDonGoc` → bỏ dấu một chỗ. Kênh sàn từ chối combo trước (`kenh/duLieu.dungDong`).
Đột biến vòng 1: **TỔNG 45 đột biến · BẮT 45 · SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng 76/76 xanh). Bài thử: 76 đạt · 0 hỏng · 76 ca.

Nghi ngờ của soát KHÔNG sửa trong 1a (ghi lại, đúng luật):
- C22c ("voucher bị gỡ không tính đã dùng") gần như không đo gì — POST trả 400 trước khi tiêu, tính thử không ghi. Giữ như ca "phải KHÔNG đổi"; không đếm là phép chặn.
- Báo giá mềm gỡ voucher % SAU `kiemVoucherDon` → một voucher tiền khác có thể đã bị báo `VUOT_SO_VOUCHER` / `VOUCHER_PHAN_TRAM_HAI` vì bộ đếm còn tính voucher vừa gỡ.
  Chỉ ở báo giá (POST vẫn 400 rõ lý do), nhân viên bỏ voucher % rồi chọn lại → đúng. Ghi Phát hiện.
- Chốt phiên QR khi giá món mặc định đổi mạnh / món ngừng bán sau khi khách đã trả → `COMBO_KHONG_HOP_LE` / `COMBO_MON_NGUNG`, cùng khuôn món thường ngừng bán đang có.
  Chưa có ca — CHƯA KIỂM.
- Đối soát combo mới có dòng hiện số, chưa có bất biến kiểu I23 (dòng `combo_so` ↔ `pos_don_combo`, Σ giá dòng = (gia + chenh) × số lượng) — Phát hiện, đề xuất việc sau.

Kiểm sau vòng 1 (HEAD 0e3eff1f): `npm test` PASS 253 · FAIL 0 · CẢNH BÁO 2. `--day-du` PASS 259 · FAIL 0 · CẢNH BÁO 3 — cảnh báo thêm
"bài chạy thật cong_cu/thu_gia_lap.js gần hạn — chạy 99.2 s > 80 % hạn 120 s": lần đo này trùng lúc agent soát lần 2 đang chạy bài thử song song (lần
`--day-du` trước vòng 1, chạy riêng: chỉ 2 cảnh báo). Không nới hạn (K8) — đo lại chạy riêng sau vòng 2.

## Soát độc lập — lần 2 (agent `/ra-soat`, HEAD 0e3eff1f) — chép nguyên văn
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không có lỗi tiền, điểm, ví hay bảo mật)

Tóm tắt: phần vá vòng 1 bịt được lỗ tiền mà lần soát trước tìm ra. Dòng món thường mang `combo_so` / `combo_gia` / `combo_ct` giờ bị máy chủ bỏ ở cửa vào. Mình đã chạy lại và đo được:
- `node cong_cu/thu_COMBO1a.js`: 76 đạt · 0 hỏng.
- 6 đột biến của vòng sửa (BV-DAU-NOI, VS-DAU-NOI-CT, VS-DAU-NOI-MOT-KHOA, BV-VOUCHER-VI, VS-VOUCHER-VI-QUEN-COMBO, BV-Q13-HET), có đối chứng 76/76: bắt cả 6.
- `npm test` trên HEAD 0e3eff1f: PASS 253 · FAIL 0 · CẢNH BÁO 2.
- `thu_CT1b`: 132/132. `thu_GIOVANG1`: 67/67.

Còn lại là hai chú thích sai, vài bằng chứng nghiệm thu chưa đủ và bước cổng chưa ghi hồ sơ.

LỖI TÌM ĐƯỢC:
1. `server/nang_cap/130_combo.js:7` — chú thích ghi `thanh_phan JSON [{ o, chenh }] — tên món / cỡ đọc ở dòng đơn (combo_so), không chép hai nơi`. Code thật ghi khác:
   - `combo.tomTatCombo` (`combo.js:148–157`) trả `{ ten, chenh, topping?: [{ ten, so_phan }] }`.
   - `orders.js` (INSERT `pos_don_combo`, `JSON.stringify(c.thanh_phan)`) ghi đúng dạng đó.
   - Tên món ĐÃ chép vào sổ, và hoá đơn đọc tên từ sổ (`hoaDon.js:140–142`, ca C18a/C18c).
   - Khuôn K1 (TU-CHAY-6: chú thích là khẳng định) — NHẸ.
2. `server/routes/chuong-trinh.js:48` — chú thích "giữ mã (màn cũ / App có thể còn đọc)" không có căn cứ.
   - Grep `CT_KIEU_CHUA_LAM` ngoài `viec/` chỉ ra đúng dòng này. `client/src` không đọc, `HOP_DONG_API_KH.md` không có, và đây là cửa `/api/pos`, không phải `/api/kh`.
   - Mã giờ là code chết (LUAT §3).
   - K1 — NHẸ.
3. LUAT §6.3 (bước 3, phải làm TRƯỚC soát ở bước 5) chưa có trong `viec/COMBO-1/trang_thai.md`:
   - không có kết quả `node tu_chay/cong.js chay`;
   - `npm test` / `--day-du` chỉ ghi ở HEAD a66b7099, trước vòng 1 (`trang_thai.md:108–109`);
   - kế hoạch dòng 201 (giả lập quầy kịch bản combo, ngoài Phạm vi → Câu hỏi) không làm, cũng không ghi Câu hỏi hay CHƯA KIỂM;
   - bài cũ kế hoạch giao (`thu_GIOVANG1` cho K4, `thu_GOI2`) không ghi đã chạy;
   - báo cáo 7 mục chưa có.
   - K6 (quy trình) — NHẸ.
4. `cong_cu/thu_COMBO1a.js:469` — tên ca C20b ghi "trả đủ", nhưng chỉ đo điểm, kho và Đối soát. Tiền hoàn của đơn huỷ (két / ví) không đo, trong khi bản duyệt 4a yêu cầu "huỷ cả đơn → trả đủ".
   - K3 (tên ca nói một đằng, máy kiểm một nẻo) — NHẸ, vì huỷ đi đường cũ và dòng combo là dòng thường.
5. `cong_cu/thu_COMBO1a.js:570–573` — ca K5g "gói như cũ" luôn xanh, không đụng tới code combo.
   - Cửa `taoDon` (`orders.js:225–227`) trả `GOI_TAM_DUNG` trước `taoDonGoc`, nên code combo không bao giờ chạy trong ca này. Trên gốc ca cũng xanh.
   - K5 của kế hoạch ("gói lấy + combo cùng đơn → huỷ trả đúng lượt") không còn đường nào chạy tới, vì gói đang tạm ngưng.
   - Phải ghi CHƯA KIỂM, không ghi như một mục nghiệm thu đã đạt. Vế "lượt gói không đổi" của C26 cùng tình trạng.
   - K3 — NHẸ.

Trả lời 8 mục soát:
1. K3 — X1–X5, V1–V3, Q13a–b đỏ trên code chưa vá vòng 1 (`bang_chung_do.txt`, mục "Vòng sửa 1" (1)). Các ca đo sự vắng mặt của mẫu nguy hiểm (giá 1đ / 500 / hạng 90 %), không đo marker.
   - Mỗi ca chặn chỉ vi phạm một phép. Ví dụ X3 giữ `combo_gia` = 30.000, nên chỉ vế hạng đổi.
   - C25c (27.273) và C25d đúng. Số tay C25d: 20.000 × 65.000 / 70.000 = 18.571,43 → 18.571. Cách "20.000 − làm tròn(5.000 × 20.000 / 70.000)" cũng ra 18.571, và bộ số có đi qua phần lẻ.
   - C20a đo đủ (kho −1 phiếu làm lại, tổng 100.000, điểm 10 → 10). C20b xem lỗi 4. K5g xem lỗi 5.
   - C22c gần như không đo gì, nhưng C22d bù (voucher % vừa gỡ vẫn tiêu được ở đơn thường → `used`).
2. K4 — `boDauNoi` (`combo.js:96–98`) chạy cho mọi dòng tại `orders.js:305`, trước mọi chỗ đọc. `kiemDonCt` nhận `{ ...req.body, items }` (`orders.js:317`).
   - Các dạng đầu vào: phần tử là mảng thì JSON không mang được khoá tên → để nguyên. `__proto__` từ JSON.parse là thuộc tính riêng, không đổi prototype, nên `it.combo_so` vẫn undefined. Phần tử null thì để nguyên (hành vi cũ). Topping lồng: `dongTopping` dựng dòng mới (`topping.js:74–81`). `chon`: danh sách trắng (`combo.js:131`, `locTopping`).
   - Đường song song:
     - `giuCho` (taoPhien :100, chotPhien :211), `manKhach` (:186) và tinh-thu (:1824) đều đi qua `taoDonGoc`;
     - App dựng lại dòng từ đầu (`donApp.dungItems:233–236`);
     - sàn từ chối `combo_id` (`kenh/duLieu.js:58`) và không đọc `combo_*`;
     - `canCuaItems` đọc `chon` thô, nhưng chỉ để giữ kho, không đọc tiền;
     - `ct_chup` có đúng một chỗ ghi phiên (`giuCho.js:145`), `combo_chup` đi song song ở cả ba chỗ đọc.
   - `loiVoucherCombo` dùng cho mã chung, voucher đã chọn (`orders.js:958–971`) và voucher ví chưa chọn (`:1806`). Bộ đếm `dem` tính sau khi gỡ (`:1798`).
   - `/discount-codes/validate` không biết luật combo. Hiện không màn nào gọi (Grep `.validate(` trong `client/src` rỗng) — xem NGHI NGỜ.
3. K5 — không chặn oan:
   - `xetVoucherVi(…, combos = [])` với mảng rỗng → `loiVoucherCombo` trả null, như cũ (V3);
   - chương trình người: X5 khớp đối chứng, `thu_CT1b` 132/132;
   - `/dang-chay` giữ khoá `data` như cũ (K8);
   - `kemTen` chỉ chạy cho combo;
   - App không đổi: không có chỗ nào trải `...chiTiet` vào `/api/kh` (Grep donApp, kh, manKhach rỗng).
4. K1 — xem lỗi 1, 2. Các số dòng trong Vòng sửa 1 mình đã kiểm lại và đều đúng: `orders.js:305`, `:317`, `:1778–1789`, `:1795`, `combo.js:83–92`. Câu "Rà K4 … chỉ hoaDon.js:140,183 + 130_combo.js" đúng (mình chạy lại grep).
5. Đường tiền — không còn trường tiền nào lấy từ màn hình:
   - giá dòng combo chỉ đến từ `moCombo` (`combo.js:136–143`);
   - C8, C26, X1–X4 khoá;
   - mức hạng lấy từ bản chụp máy chủ;
   - `discount_type` / `discount_value` vẫn bị bỏ (`orders.js:817–820`).
6. P1 — không đổi `client/src` (diff --stat). Đạt.
7. Nghiệm thu — xem dòng NGHIỆM THU.
8. Đơn giản (mỗi chỗ một cách gọn hơn):
   - `orders.js:309–310`: `layCombo` lồng ba nhánh ternary (lần soát trước đã nêu, chưa sửa). Nên thành một hàm có tên trong `combo.js`, như `kiemDonCt` tự chọn bản chụp bên trong.
   - Vị từ "là dòng combo" viết 3 nơi: `combo.js:21` (`laDongCombo`), `banHang.js:65`, `kenh/duLieu.js:58`. Nên dùng chung `combo.laDongCombo` (một vị từ — K4 BAN-HANG-1).
   - Dấu nội bộ dùng chung không gian tên với thân yêu cầu, rồi phải xoá ở cửa (`combo.js:96–98`). Dùng khoá Symbol hoặc WeakMap thì khỏi cần `boDauNoi`, kể cả cho đường tạo đơn mới sau này. Tối thiểu: `const { combo_so, combo_gia, combo_ct, ...r } = it`.
   - `orders.js:866`: hai chú thích `//` nối nhau trên dòng `dotCua`.

NGHI NGỜ:
- Bản chụp phiên chỉ chụp `gia`, còn tỉ lệ chia `le` lại tra giá món mặc định ĐANG bán lúc chốt (`combo.js:126–128`).
  - Chủ quán đổi giá món trong lúc phiên chờ, mà combo bật hạng: làm tròn % theo từng dòng có thể lệch 1–2đ so với `phien.tong`. Mức cho phép ở `orders.js:1214` chỉ 1đ.
  - Phần chia ra 0đ lúc chốt → `COMBO_KHONG_HOP_LE` sau khi khách đã trả. Trang thái đã ghi CHƯA KIỂM. Cùng khuôn với món thường đổi giá, nhưng chụp luôn `le` vào `combo_chup` là đóng được.
- Báo giá mềm: `kiemVoucherDon` (`orders.js:937`) đếm `VUOT_SO_VOUCHER` trước khi khối combo gỡ voucher % (`:958–971`). Xếp Phát hiện là hợp luật nếu quầy 1b không cho chọn quá N voucher; 1b nên có ca cho chỗ này.
- Giờ vàng + mã % + giỏ có combo: tinh-thu trả 400 cứng ở `orders.js:925`, trước khối mềm. Luật Giờ vàng có sẵn, nhưng ở tổ hợp này báo giá không mềm như duyệt 4c muốn.
- Mã Ahamove (`maAha`) không qua luật Q6 / công tắc `cho_voucher`. Chủ quán chưa quyết; mã chỉ giảm phí giao.
- `kemTen`: `het_hang` chỉ xét ngừng bán (`combo.js:92`). Món mặc định chưa có giá, hoặc phần chia ra 0, thì `/dang-chay` vẫn báo bán được, trong khi mọi đơn bị `COMBO_KHONG_HOP_LE` (`:129–130`, `:137–140`).
- Đối soát combo chưa có bất biến kiểu I23 (`doiSoat.js:61`, `:414`). Kế hoạch đã duyệt chỉ đòi dòng hiện số (C19), nên xếp Phát hiện là chấp nhận được. LUAT §5 vẫn đòi quy tắc đối soát cho tính năng tiền mới — chat nên mở việc riêng.
- C30 / C30b dò chuỗi trong file (dạng "kiểm bản vá có mặt", E11), không chạy khôi phục thật.

NGHIỆM THU: 41/47 mục có bằng chứng (3 mục trong đó mới một phần). Cách đếm: 31 ca C1–C32 (bỏ C6 đã thay) + K1–K8 + 8 mục quy trình.
- Mục thiếu:
  1. `node tu_chay/cong.js chay` ghi hồ sơ;
  2. `--day-du` sau vòng 1;
  3. `npm test` sau vòng 1 ghi hồ sơ (mình chạy ra 253/0/2, hồ sơ chưa có);
  4. giả lập quầy kịch bản combo (hoặc Câu hỏi / CHƯA KIỂM);
  5. bài cũ `thu_GIOVANG1` / `thu_GOI2` ghi hồ sơ (mình chạy GIOVANG1 67/67; GOI2 chưa ai chạy);
  6. báo cáo 7 mục.
- Một phần: C20b (tiền hoàn), C26 (vế lượt gói), K5 (K5g không đụng combo).
- Có bằng chứng: đỏ→xanh, đột biến (khai 45/45, mình chạy 6/6), C1–C5, C7–C32 (trừ phần thiếu ở trên), K1, K2, K3, K4, K6, K7, K8. Các ý duyệt 4a, 4c, Q8, Q9 (không gộp: C15), Q14 (C31; giá là tham số `giaCua` — đọc `combo.js:117`, `:136`), `/api/kh` không đổi (C29 + `thu_HOPDONG_KH` trong npm test).

CHƯA SOÁT ĐƯỢC:
- Không chạy đủ 45 đột biến (chỉ 6), không chạy `--day-du`, không chạy `node tu_chay/cong.js chay` (có thể ghi file — bản soát chỉ đọc).
- Không chạy `thu_GOI2`.
- Không dựng ca cho các mục NGHI NGỜ (lệch tỉ lệ khi chốt phiên, Giờ vàng + mã %).
- Không đọc các nhánh `viec/*` song song.
- Không chạy khôi phục sao lưu thật.

BÀI HỌC:
- KHOÁ:
  - ca C20b đo luôn tiền hoàn (két / ví) của đơn combo bị huỷ;
  - ca khoá đúng dạng `pos_don_combo.thanh_phan` (danh sách trắng khoá) để chú thích và dạng ghi không lệch nhau;
  - một phép tĩnh (hoặc dùng khoá Symbol): mọi khoá mà `taoDonGoc` tự gắn lên dòng phải nằm trong `DAU_NOI`.
- NGUYÊN TẮC:
  - (K4) Bản chụp phiên phải chụp MỌI đầu vào của phép chia tiền, không chỉ giá tổng.
  - (K3) Ca "phải KHÔNG đổi" mà bị một cửa chặn sớm hơn đường mới (vd `GOI_TAM_DUNG`) thì không đo đường mới: ghi CHƯA KIỂM, đừng đặt tên như nghiệm thu đã đạt.
  - (K1) Chú thích nêu lý do giữ code chết phải chỉ ra được nơi còn đọc nó (grep được).
- BỎ: không có.

Không có mục nào trong bản này lấy từ bộ nhớ người dùng. Mình không sửa file nào trong kho, không commit, không push.
```

## Vòng sửa 2 (theo soát lần 2 — chỉ lỗi nhẹ)
| Lỗi soát | Sửa | Ca / đột biến |
|---|---|---|
| 1 — chú thích `130_combo.js` sai dạng `thanh_phan` (K1) | chú thích ghi đúng `[{ ten, chenh, topping?: [{ ten, so_phan }] }]` (`combo.tomTatCombo`) | C18d khoá đúng danh sách khoá (đỏ trên gốc) |
| 2 — chú thích `CT_KIEU_CHUA_LAM` không căn cứ (K1) | chú thích: giữ theo kế hoạch đã duyệt (mục 3, đoạn Cài đặt), chưa nơi nào đọc, xoá ở việc dọn sau | — |
| 3 — hồ sơ thiếu kiểm / cổng / báo cáo (K6) | mục "Kiểm sau vòng 1" ở trên; kiểm sau vòng 2, bài cũ, cổng, báo cáo 7 mục ở dưới; giả lập quầy kịch bản combo → CHƯA KIỂM (ngoài Phạm vi) | — |
| 4 — C20b "trả đủ" không đo tiền (K3) | C20b đo thêm `hoan.tai_khoan === 100000`, `tien_mat === 0` | C20b (qua `VS-DOI-SOAT-HUY`) |
| 5 — K5g không đụng combo (K3) | đổi tên ca: "cửa gói tạm ngưng chặn TRƯỚC đường combo (đường gói + combo: CHƯA KIỂM)"; báo cáo ghi CHƯA KIỂM, không tính nghiệm thu | K5g |
| Đơn giản — `layCombo` ternary lồng | hàm có tên `combo.layComboCua(q, phien, ngay, kenh)` | `VS-CHUP-DOC-SONG` neo lại |
| Đơn giản — vị từ "là dòng combo" 3 nơi | `kenh/duLieu.js` và `kho/banHang.js` gọi `combo.laDongCombo` | `BV-SAN` · `BV-GIU` neo lại |
| Đơn giản — hai chú thích nối nhau ở `dotCua` | gộp một chú thích | — |
| Đơn giản — Symbol / WeakMap thay `boDauNoi` | KHÔNG đổi: dấu đang chảy qua `{ ...it }` của `kiemDonCt`, topping, `chiTiet.items`, INSERT, `tomTatCombo`; đổi sang Symbol đụng nhiều chỗ hơn một hàm lọc ở cửa (đã khoá X1–X5 + 3 đột biến) | — |

Nghi ngờ lần 2 KHÔNG sửa trong 1a (ghi Phát hiện / CHƯA KIỂM, LUAT §6.6 — không đụng tiền đơn đã chốt):
- Bản chụp phiên chỉ chụp `gia`, tỉ lệ chia `le` tra giá món mặc định lúc chốt — cùng khuôn món thường đổi giá lúc phiên chờ (đang có). Đề xuất 1b/việc sau: chụp `le` vào `combo_chup`.
- Giờ vàng + mã % + giỏ combo: tính thử trả 400 cứng (`VOUCHER_PHAN_TRAM_FLASH`, luật Giờ vàng có sẵn) trước khối mềm combo — báo giá vẫn có lỗi rõ; ghi Phát hiện cho 1b.
- Mã Ahamove không qua luật Q6 (chỉ giảm phí giao; quầy chưa giao combo) — chủ quán chưa quyết, ghi Phát hiện.
- `het_hang` chỉ xét ngừng bán; món mặc định chưa có giá / phần chia 0đ → đơn bị `COMBO_KHONG_HOP_LE` (lời "báo chủ quán") mà `/dang-chay` chưa báo hết — ghi Phát hiện cho 1b.
- `/discount-codes/validate` không biết luật combo — không màn nào gọi; ghi Phát hiện.
