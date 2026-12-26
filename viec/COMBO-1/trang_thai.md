# COMBO-1 — trạng thái

Mở phiên (25.12.2026): nhánh `viec/COMBO-1`, HEAD = FETCH_HEAD = `4e26093` (bằng nhau, cây sạch — không kéo).
```
4e26093 PHIEU: COMBO-1 — chương trình kiểu Combo ở quầy + App KH (bản chạy thử 3.1, dạng dữ liệu App đề nghị)
1389194 Merge pull request #268 from pos-tuquyduong/viec/CT-1b
5775562 CT-1b: trang_thai — chat ghép main 032a62e17, HEAD ĐÃ KIỂM ae29bc850
```

## Đang ở bước
COMBO-1a (máy chủ) XONG — bước 4 → 11 theo duyệt 26.12: 3 lần soát độc lập + vòng sửa 4 (chat soát thay, LUAT §6.5), soát bảo mật ĐẠT, báo cáo 7 mục ở cuối file.
COMBO-1b (quầy) và COMBO-1c (App KH) chưa làm — chờ chat mở lượt sau.

(Bản cũ của mục này, lúc bước 3:) Bước 3 xong — `ke_hoach.md` viết xong, agent phụ đã soát (4 câu). Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.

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
Bảng dưới là 37 đột biến trước soát; 8 đột biến thêm ở vòng 1 nằm trong bảng "Vòng sửa 1"; neo lại ở vòng 2 nằm trong bảng "Vòng sửa 2".
Lần chạy cuối (HEAD 8db041b3, vòng 4): đối chứng 77/77 XANH · **TỔNG 45 đột biến · BẮT 45 · SỐNG 0 · HỎNG 0 · LẠC 0**.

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
| 1 — dòng THƯỜNG mang `combo_so` / `combo_gia` / `combo_ct` đặt được giá (K4 + K3) | `combo.js` `boDauNoi` (`DAU_NOI`); `orders.js:305` cửa `taoDonGoc` bỏ dấu trên MỌI dòng; `orders.js:315` (số dòng ở HEAD vòng 4; lúc vòng 1 là :317) `kiemDonCt` nhận `{ ...req.body, items }` (CT đọc `body.items` — đường song song) | X1 tính thử · X2 chỉ `combo_so` (từng 500) · X3 hạng giả 90 % · X4 POST thật · X5 đơn chương trình người | `BV-DAU-NOI` · `VS-DAU-NOI-CT` · `VS-DAU-NOI-MOT-KHOA` |
| 2 — `vouchers_xet` không biết luật Q6 (K4) | MỘT hàm `loiVoucherCombo` + `laVoucherTien` (`orders.js:1776` + `:1779`, số dòng ở HEAD vòng 4) cho khối voucher của đơn VÀ `xetVoucherVi(…, combos = [])` (`orders.js:1793`, tham số mặc định — lời gọi cũ không đổi) | V1 voucher % ví chưa chọn mờ · V2 combo tắt voucher → voucher tiền cũng mờ · V3 (K5) giỏ không combo như cũ | `BV-VOUCHER-VI` · `VS-VOUCHER-VI-LOAI` · `VS-VOUCHER-VI-QUEN-COMBO`; `BV-VOUCHER-PT` neo lại vào hàm mới |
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
| Đơn giản — Symbol / WeakMap thay `boDauNoi` | KHÔNG đổi. (Vòng 4 sửa lý do — bản vòng 2 ghi "dấu chảy qua `{ ...it }` của `kiemDonCt`" là SAI: đơn combo mang `chuong_trinh_id` bị `COMBO_KHONG_GOP` ở `orders.js:308` nên không tới `kiemDonCt`, và phép trải cũng chép khoá Symbol.) Lý do thật: dấu được đọc ở nhiều chỗ của `taoDonGoc` (topping `orders.js:595`, đợt `:864`, Giờ vàng `:875`, hạng `:902`, INSERT, `tomTatCombo`); đổi sang Symbol là đổi mọi chỗ đọc đó, còn hàm lọc ở cửa là một chỗ, đã khoá X1–X5 + 3 đột biến | — |

Nghi ngờ lần 2 KHÔNG sửa trong 1a (ghi Phát hiện / CHƯA KIỂM, LUAT §6.6 — không đụng tiền đơn đã chốt):
- Bản chụp phiên chỉ chụp `gia`, tỉ lệ chia `le` tra giá món mặc định lúc chốt — cùng khuôn món thường đổi giá lúc phiên chờ (đang có). Đề xuất 1b/việc sau: chụp `le` vào `combo_chup`.
- Giờ vàng + mã % + giỏ combo: tính thử trả 400 cứng (`VOUCHER_PHAN_TRAM_FLASH`, luật Giờ vàng có sẵn) trước khối mềm combo — báo giá vẫn có lỗi rõ; ghi Phát hiện cho 1b.
- Mã Ahamove không qua luật Q6 (chỉ giảm phí giao; quầy chưa giao combo) — chủ quán chưa quyết, ghi Phát hiện.
- `het_hang` chỉ xét ngừng bán; món mặc định chưa có giá / phần chia 0đ → đơn bị `COMBO_KHONG_HOP_LE` (lời "báo chủ quán") mà `/dang-chay` chưa báo hết — ghi Phát hiện cho 1b.
- `/discount-codes/validate` không biết luật combo — không màn nào gọi; ghi Phát hiện.

Kiểm sau vòng 2 (HEAD 87d7a952 code · 51ed2f47 hồ sơ): `thu_COMBO1a` 77/0/77 · đột biến đối chứng 77/77, **45/45 BẮT** · `npm test` PASS 253 · FAIL 0 ·
CẢNH BÁO 2 · `--day-du` (chạy RIÊNG, HEAD 51ed2f47) PASS 259 · FAIL 0 · CẢNH BÁO 2 — cảnh báo giả lập gần hạn của lần trước KHÔNG lặp lại khi chạy riêng.

Bài cũ kế hoạch giao (chạy từng bài trên HEAD 51ed2f47, cùng code với vòng 4 trừ một dòng chú thích `doiSoat.js`):
| Bài | Kết quả | Canh |
|---|---|---|
| `thu_GIOVANG1.js` | 67 đạt · 0 hỏng | K4 Giờ vàng như cũ |
| `thu_CT1b.js` | 132 đạt · 0 hỏng | K2 chương trình kiểu người |
| `thu_GOI1.js` | 115 đạt · 0 hỏng | gói (đường máy chủ gói) |
| `thu_P26c.js` | 162 đạt · 0 hỏng | hoàn / huỷ gói |
| `thu_TOPPING2.js` | 98 đạt · 0 hỏng | topping |
| `thu_KHMUA1.js` | 122 đạt · 0 hỏng | K3 App bản cũ mua hàng |
| `thu_WALLET1.js` · `thu_WALLET2.js` | 84 · 35 đạt · 0 hỏng | K6 ví |
| `thu_VIQUA2.js` | 34 đạt · 0 hỏng | quà ví |
| `thu_SAOLUU2.js` | 42 đạt · 0 hỏng | sao lưu |
| `thu_HOPDONG_KH.js` | 225 đạt · 0 hỏng | `/api/kh` không đổi |
| `thu_GOI2.js`, `thu_3_1` | **không có file trong kho** (glob `cong_cu/thu_GOI*.js` chỉ ra `thu_GOI1.js`) — kế hoạch ghi nhầm tên, KHÔNG tính là đã chạy | — |
(`thu_VIQUA1.js` không chạy riêng — có trong `npm test`.)

## Soát độc lập — lần 3 (agent `/ra-soat`, HEAD 51ed2f47) — chép nguyên văn
```
KHÔNG ĐẠT — chỉ còn lỗi NHẸ. Không có lỗi tiền, điểm, ví, bảo mật, không ra ngoài Phạm vi, không đụng file Cấm. Theo LUAT §6.5 (lần soát cuối chỉ còn lỗi nhẹ), máy làm luôn vòng sửa 4 trong phiếu, không cần hỏi chủ quán.

Lời thường: đường tiền của combo ở máy chủ đúng và đã khoá. Mình tự chạy lại trên HEAD 51ed2f47:
- `node cong_cu/thu_COMBO1a.js`: 77 đạt · 0 hỏng.
- 6 đột biến, có đối chứng 77/77, bắt cả 6: VS-CHUP-DOC-SONG, BV-SAN, BV-GIU, BV-DAU-NOI, VS-VOUCHER-VI-LOAI, VS-HANG-BO-CONG-TAC.
- `thu_CT1b`: 132/132. `thu_GIOVANG1`: 67/67.
- `npm test`: PASS 253 · FAIL 0 · CẢNH BÁO 2.
Những gì còn lại là câu chữ sai trong hồ sơ / chú thích và một tên ca nói quá điều nó đo.

LỖI TÌM ĐƯỢC:
1. `viec/COMBO-1/trang_thai.md:189–190` (bảng "Vòng sửa 1") — số dòng đã lệch ở HEAD, vì vòng 2 gọn 3 dòng `layCombo` thành 1:
   - ghi `orders.js:317`, thật là `:315` (dòng `kiemDonCt({ queryOne }, { ...req.body, items }`);
   - ghi `:1778–1790`, thật là `laVoucherTien` `:1776` + `loiVoucherCombo` `:1779`;
   - ghi `:1795`, thật là `xetVoucherVi` `:1793`.
   KHUON_LOI K1 (TU-CHAY-6) đòi số dòng của file đang sửa phải kiểm lại ở commit cuối. — K1 — NHẸ.
2. `viec/COMBO-1/trang_thai.md` (bảng "Vòng sửa 2", dòng Symbol / WeakMap) — lý do giữ `boDauNoi` ghi "dấu đang chảy qua `{ ...it }` của kiemDonCt". Câu này sai:
   - đơn có combo mà mang `chuong_trinh_id` bị trả `COMBO_KHONG_GOP` ngay ở `orders.js:308`, nên dấu combo không bao giờ tới `kiemDonCt` (`chuongTrinh.js:99,101`);
   - phép trải `{ ...it }` cũng chép luôn khoá Symbol, nên đó không phải lý do để không dùng Symbol.
   Quyết định giữ `boDauNoi` vẫn chấp nhận được (X1–X5 + 3 đột biến khoá). Chỉ cần ghi đúng lý do. — K1 — NHẸ.
3. `server/utils/doiSoat.js:249–250` — chú thích ghi "tiền combo (giá bán + chênh, trước giảm cả đơn)". Số `SUM((c.gia + c.chenh) * c.so_luong)` thật ra đứng trước MỌI giảm, kể cả giảm hạng % riêng của combo tính theo từng món (C5a: combo 50.000 thu 47.500). Chữ "cả đơn" làm người đọc tưởng giảm hạng đã trừ. Nên ghi "trước mọi giảm (hạng, mã, voucher)". — K1 (chú thích là khẳng định) — NHẸ.
4. `viec/COMBO-1/ke_hoach.md` (mục 6, dòng "Bài cũ chạy lại cho gói như cũ") ghi `thu_GOI2.js`, nhưng file này KHÔNG có trong kho:
   - Glob `cong_cu/thu_GOI*.js` chỉ ra `thu_GOI1.js`; `node cong_cu/thu_GOI2.js` báo MODULE_NOT_FOUND;
   - soát 2 ghi "GOI2 chưa ai chạy" — thật ra không chạy được.
   Báo cáo 7 mục phải ghi "không có file" (GOI1 và P26c chạy trong `npm test`), không được ghi "đã chạy". — K1 — NHẸ.
5. `cong_cu/thu_COMBO1a.js:446–448` — tên C18d ghi "(chú thích 130_combo.js khớp)", nhưng ca không đọc chú thích nào; nó chỉ khoá danh sách khoá của `thanh_phan`. Thêm nữa:
   - C18d xanh trên code trước vòng 2 (dạng ghi chưa từng đổi);
   - nó chỉ đỏ trên gốc vì gốc chưa có bảng, không vì điều tên ca nói;
   - không đột biến nào gắn với C18d.
   Là ca khoá thì được, nhưng tên phải nói đúng điều máy kiểm: "khoá dạng thanh_phan". — K3 (tên ca một đằng, máy kiểm một nẻo) — NHẸ.

NGHI NGỜ:
- C20b vế mới (`:474–475`) đo `h.hoan.tai_khoan` (số route huỷ trả về, từ `hoanVi`, `orders.js:2021`), không đo sổ ví / số dư thật. Gần đúng vì `hoanVi` trả về sau `ghiHoan`, nhưng tên ca nói "tiền về tài khoản". Bảng Vòng sửa 2 ghi "C20b (qua VS-DOI-SOAT-HUY)": đột biến đó bắt vế Đối soát, không bắt vế tiền mới (`bang_chung_do.txt` đã ghi thẳng điều này).
- `laVoucherTien` (`orders.js:1775`) coi voucher GIAO HÀNG kiểu % (`giam_ship` + percent) là "không phải tiền", nên chặn nó trên đơn combo giao, dù nó chỉ giảm phí giao. `kiemVoucherDon` (`:1719`) thì không đếm voucher ship vào luật %. Chủ quán chưa chốt → nên ghi Phát hiện.
- Topping trong combo mang `combo_so` (`orders.js:595`), nên không vào đợt / Giờ vàng (`dotCua :864`, `mucCua :875`), nhưng vẫn nhận giảm hạng thường (`:902`). Luật 3 "giá topping thường" chưa rõ có gồm Giờ vàng / đợt hay không. Chú thích đã nêu quyết định, nhưng chưa có ca khoá topping trong combo gặp Giờ vàng.
- `combo.moCombo` không kiểm lại `laTopping` lúc bán. Món trong ô đổi thành topping sau lúc lưu thì vẫn bán ở giá chia. Không mất tiền (giá vẫn do máy chủ chia), chỉ là cấu hình sai không bị chặn.
- `layComboCua` nhánh 2 (`combo.js:104`, phiên chốt không chụp → null) không có đột biến riêng. VS-CHUP-DOC-SONG gỡ cả hai nhánh cùng lúc. Nhánh này hiện không chạm tới được (phiên có combo luôn có `combo_chup`), nên là phòng thủ.
- Các Phát hiện cũ giữ đúng LUAT §6, không phải lỗi mới: bản chụp không có `le`; Giờ vàng + mã % thì báo giá trả 400 cứng; Đối soát combo chưa có bất biến (LUAT §5 vẫn đòi quy tắc đối soát → nên mở việc riêng); `/discount-codes/validate`; mã Ahamove.
- `thu_COMBO1a.js` và `thu_CT1b.js` không nằm trong danh sách bài của `kiem_tra_truoc_khi_giao.js` (`:551–1022`), nên chỉ cổng PR canh hồi quy. Cùng cách làm với CT-1b.

NGHIỆM THU: 37/39 mục có bằng chứng (31 ca C1–C32 trừ C6 + K1–K8). Mục thiếu:
- K5 (gói lấy + combo → huỷ trả đúng lượt): CHƯA KIỂM. Cửa `GOI_TAM_DUNG` (`orders.js:225–226`) chặn trước mọi đường combo. Xử lý hợp §6 vì không có đường nào chạy tới. Vế "lượt gói không đổi" của C26 cùng tình trạng.
- K3 / K6 (App cũ, ví): dựa vào `thu_KHMUA1` / `thu_TOPPING2` / `thu_VIQUA2` / `thu_WALLET1` / `thu_WALLET2` trong `npm test` (mình chạy: 253/0/2). Không có ca riêng có combo.

Có bằng chứng:
- C1–C5, C7–C32: mình chạy 77/77.
- K1, K7, K8: trong bài. K2: `thu_CT1b` 132/132. K4: `thu_GIOVANG1` 67/67, mình chạy trên HEAD.
- Phiếu giao 1a:
  - đỏ → xanh: `bang_chung_do` vòng 2 ghi 11/66/77 trên gốc;
  - tiền tính tay;
  - đột biến (khai 45/45, mình chạy 6/6);
  - không tin số màn hình (C8, C26, X1–X5);
  - kho trừ đúng món (C17), dữ liệu bill (C18);
  - duyệt 4a (C20), 4c (C21, C22, V1–V3), Q8 / Q9 (C15), Q13 (Q13a–b);
  - Q14: C31; giá là tham số `giaCua` (`combo.js:118`, `:144`);
  - `/api/kh` không đổi: C29 + `thu_HOPDONG_KH`;
  - bước nâng cấp 130.

Việc quy trình chưa có trong `trang_thai.md` (phiếu đã nói sẽ ghi SAU soát, không đánh trượt, chỉ nhắc):
- `npm test` / `--day-du` sau vòng 2;
- `node tu_chay/cong.js chay`;
- bài cũ đã chạy (`thu_CT1b`, `thu_GIOVANG1`; GOI2 không có file);
- giả lập quầy kịch bản combo → CHƯA KIỂM;
- báo cáo 7 mục.

Trả lời 8 mục soát:
1. K3:
   - C20b: vế tiền mới là hành vi cũ, xanh cả trên code vòng 1; bằng chứng đã ghi thẳng.
   - K5g: đã đổi tên, ghi đúng CHƯA KIỂM.
   - C18d: xem lỗi 5.
   - Ca chặn C11–C15, C28: mỗi ca phạm đúng một phép, so đúng `code`.
2. K4:
   - `layComboCua` (`combo.js:102–106`) giữ ĐÚNG ba nhánh của bản ternary cũ: có `comboChup` thì tìm trong bản chụp (không thấy thì null); phiên mà không phải `chiTinh` thì null; còn lại đọc `docComboChay`. Cùng `q` / `ngay` / `kenh`.
   - `laDongCombo` (`i != null && typeof i === 'object' && i.combo_id != null`) cho cùng kết quả với `i?.combo_id != null` cũ ở mọi giá trị JSON: null, chuỗi, số → false; mảng JSON không mang được khoá tên.
   - Không có vòng require: `combo.js` → `chuongTrinh` (không require gì) / `coLy` → `topping` → `diemThat` → `giaHang` → `uuDai` → `itemScopeDiscount`; `diemKhach` chỉ require lười lúc chạy. Mình nạp thử `banHang` + `kenh/duLieu` + `combo` bằng node: nạp được, đủ hàm.
3. K5: không thấy luồng hợp lệ nào bị đổi.
   - client không gửi `combo_id` (grep `client/src` rỗng);
   - `boDauNoi` trả nguyên đối tượng khi không có dấu;
   - `xetVoucherVi(…, combos = [])` giữ lời gọi cũ (V3);
   - `/dang-chay` giữ khoá `data`;
   - màn khách (`dungTuThan`) có `tinhThu` nên mềm như tính thử.
4. K1: lỗi 1–4.
5. Đường tiền: không còn trường tiền nào lấy từ màn hình.
   - giá dòng combo chỉ từ `combo_gia` do `moCombo` dựng (`combo.js:150`), tính từ bản chụp CSDL;
   - `chon` qua danh sách trắng (`:140–142`, `locTopping`);
   - dấu nội bộ bỏ ở cửa (`orders.js:305`); không còn chỗ nào đọc `itemsGui` / `req.body.items` sau đó (grep);
   - hạng lấy từ bản chụp (`:902`);
   - voucher theo `loiVoucherCombo` một chỗ.
6. P1: không có thay đổi nào trong `client/src` (diff --stat) — đạt.
7. Nghiệm thu: xem dòng trên.
8. Đơn giản (mỗi chỗ một cách gọn hơn):
   - `combo.js:152`: `thanh_phan: [{ o, chenh }]` nội bộ có khoá `o` không ai đọc (`tomTatCombo` chỉ đọc `.chenh`) → chỉ cần mảng chênh.
   - `combo.js:141`: ternary topping hai tầng → tách thành `const tp = …`.
   - `orders.js:1182`: `[...new Map(combos.map(…)).values()]` đúng nhưng khó đọc → hàm nhỏ có tên, ví dụ `combo.chupCuaDon(combos)`.

CHƯA SOÁT ĐƯỢC:
- Không chạy `--day-du`, `node tu_chay/cong.js chay` (bản soát chỉ đọc) và đủ 45 đột biến (chỉ 6).
- Không chạy khôi phục sao lưu thật (C30 / C30b vẫn là dò chuỗi).
- Không đọc các nhánh `viec/*` song song.
- Không dựng ca cho các mục NGHI NGỜ (voucher ship %, topping combo trong Giờ vàng, `le` đổi giữa phiên).

BÀI HỌC:
- KHOÁ:
  - một phép (hoặc bước tự kiểm cuối phiên) đối chiếu mọi `file:dòng` trong `trang_thai.md` của file đang sửa với HEAD (E15 hiện chỉ canh chú thích trong code);
  - bài cũ mà kế hoạch liệt kê phải được glob có file trước khi ghi vào kế hoạch / báo cáo.
- NGUYÊN TẮC:
  - (K1) lý do từ chối một đề xuất đơn giản hoá cũng là khẳng định — phải đúng với code (`{ ...it }` chép cả Symbol; combo không tới `kiemDonCt`);
  - (K1) chú thích số Đối soát phải nói rõ số đó đứng trước những giảm nào;
  - (K3) ca KHOÁ dạng dữ liệu đặt tên theo điều máy kiểm, đừng nhắc tới thứ ca không đọc (chú thích).
- BỎ: không có.

Không mục nào trong báo cáo này lấy từ bộ nhớ người dùng (bộ nhớ trống). Mình không sửa file nào trong kho, không commit, không push.
```

## Vòng sửa 4 (theo soát lần 3 — lần soát cuối chỉ còn lỗi NHẸ; LUAT §6.5: máy sửa luôn, chat soát thay)
| Lỗi soát lần 3 | Sửa | Ca / đột biến |
|---|---|---|
| 1 — số dòng bảng "Vòng sửa 1" lệch ở HEAD (K1) | ghi `orders.js:315`, `:1776` + `:1779`, `:1793` (đã đọc lại ở HEAD 8db041b3) | — (hồ sơ) |
| 2 — lý do giữ `boDauNoi` sai (K1) | bảng "Vòng sửa 2" ghi đúng lý do (dấu đọc ở topping `:595`, đợt `:864`, Giờ vàng `:875`, hạng `:902`, INSERT, `tomTatCombo` — đổi Symbol là đổi mọi chỗ đọc), ghi rõ câu cũ sai | — (hồ sơ) |
| 3 — chú thích `doiSoat.js` "trước giảm cả đơn" (K1) | "trước MỌI giảm: hạng, mã, voucher" (commit f1e188c1 — chỉ một dòng chú thích) | — (chú thích) |
| 4 — `thu_GOI2.js` không có file (K1) | bảng "Bài cũ" và báo cáo 7 mục ghi "không có file", không tính đã chạy; `ke_hoach.md` là bản đã duyệt — không sửa, ghi ở đây | — |
| 5 — tên C18d nói quá (K3) | tên ca đổi thành "(khoá dạng thanh_phan)", phép kiểm giữ nguyên (commit 8db041b3) | C18d: gốc 11/66/77 (đỏ) · vá 77/0/77 (`bang_chung_do.txt` mục "Vòng sửa 4") |

Nghi ngờ lần 3 KHÔNG sửa trong 1a (đúng phạm vi vòng 4 — chỉ lỗi soát nêu):
- C20b vế tiền đo số route huỷ trả về (`hoan.tai_khoan`, từ `hoanVi` sau `ghiHoan`), không đọc sổ ví; đường huỷ là đường cũ (`thu_WALLET1/2`, `thu_P26c` canh sổ ví) — ghi CHƯA KIỂM phần "số dư ví thật sau huỷ đơn combo".
- Voucher giao hàng kiểu % trên đơn combo bị `laVoucherTien` coi là không phải tiền → bị chặn; quầy chưa giao combo, chủ quán chưa chốt → Phát hiện.
- Topping trong combo không vào Giờ vàng / đợt (theo dấu `combo_so`) — quyết định đã ghi ở chú thích, chưa có ca → CHƯA KIỂM, đề xuất chủ quán xác nhận ở 1b.
- `moCombo` không kiểm lại `laTopping` lúc bán; nhánh 2 `layComboCua` không có đột biến riêng (không chạm tới được) — Phát hiện.
- Đơn giản: `thanh_phan` nội bộ khoá `o` thừa, ternary topping hai tầng, `new Map` khó đọc — để việc dọn sau (không phải lỗi; vòng 4 chỉ sửa lỗi soát nêu).

## Soát bảo mật (`/soat-bao-mat`, HEAD 51ed2f47, mốc 4e260935^ — subagent độc lập chỉ đọc) — chép nguyên văn
Số lỗ hổng: trước lọc **0** · sau lọc **0** (bước 2 không tìm được lỗ nào → không cần bước 3 lọc báo nhầm).
Sau lần soát này chỉ có một đổi ngoài `viec/`: dòng CHÚ THÍCH `server/utils/doiSoat.js` (f1e188c1) và TÊN ca C18d (8db041b3) — không đổi mã chạy.
```
# Soát bảo mật COMBO-1 (viec/COMBO-1 @ 51ed2f47, mốc 4e260935^)

**Kết luận: Không tìm thấy lỗ hổng HIGH hay MEDIUM nào.** Mình chỉ đọc code, không chạy bài thử nào và không ghi file nào.

## Những gì đã kiểm, có file:dòng đọc trong lượt này

### 1. Bản vá soát 1 (`boDauNoi`): kiểm lại, đúng
- `server/routes/orders.js:305`: mọi dòng `itemsGui` đi qua `combo.boDauNoi` trước mọi chỗ đọc. Thứ tự đọc là `moCombo` (309–312), rồi `kiemDonCt` (315 nhận `{ ...req.body, items }` đã bỏ dấu), rồi vòng món.
- `server/utils/combo.js` (`boDauNoi`, hằng `DAU_NOI`): kiểm bằng `k in it`, rồi lọc bằng `Object.fromEntries`. Gửi khoá `"__proto__"` qua JSON thì `JSON.parse` tạo thuộc tính riêng, không đổi prototype, nên `item.combo_so` vẫn `undefined`. Không có đường vòng.
- `grep combo_gia|combo_ct|combo_so` trên `server/`: chỉ đọc ở `orders.js` 560, 568, 586–587, 595, 864, 875, 902. Tất cả nằm sau cửa 305. Không route hay hàm nào khác đọc khoá nội bộ từ thân yêu cầu.
- Topping lồng trong dòng thường mang `combo_gia` thì vô hại: `dongTopping` tự tra giá trong CSDL, `orders.js:595` chỉ gắn `combo_so` khi dòng CHA có `combo_so`.
- Dòng combo do `moCombo` tự dựng lại từ đầu, chỉ có `product_id`, `quantity`, `co`, `note` và `topping` qua danh sách trắng `locTopping`. Không mang theo `from_package`, giá hay chiết khấu của màn hình.

### 2. Máy chủ tự tính giá combo: đúng
- Giá lấy từ CSDL hoặc bản chụp (`giaCua(ct)` = `ct.gia`). Số chênh lấy từ cấu hình (`lc.chenh`). Giá lẻ để chia lấy qua `traCo` trong CSDL. Không đọc số tiền nào màn hình gửi.
- Món chọn phải nằm trong danh sách mặc định / đổi của ô, so cả cỡ qua `chuanCo`. Món đã chọn hoặc món mặc định ngừng bán thì bị chặn. Phần chia dưới 1đ thì bị chặn.
- Số lượng: mọi dòng của một combo dùng chung `it.quantity`, và `orders.js:519–523` (`soNguyenDuong`) bắt từng dòng phải là số nguyên ≥ 1. Số âm hay số lẻ không làm tiền đơn giảm được.
- `layComboCua`: bản chụp `comboChup` chỉ đến từ CSDL (`giuCho.js:220`, `manKhach.js` qua `phien.combo_chup`). Mọi lời gọi `taoDon` đều dựng `phien` phía máy chủ (`orders.js:1702`, `orders.js:1822`, `giuCho.js:100`, `giuCho.js:211`, `donApp.js:259`, `manKhach.js:186`), nên khách không chèn được bản chụp giả. Chốt phiên mà không có bản chụp thì trả `null` và đơn bị từ chối (`COMBO_KHONG_HOP_LE`).
- Không gộp combo với chương trình kiểu người (`orders.js:308`). `docChuongTrinhChay` lọc `kieu = 'nguoi'` (`chuongTrinh.js:30`), nên không dùng id combo làm `chuong_trinh_id` được.
- Giảm hạng cho món combo dùng `ptHangCt(combo_ct, …)` lấy từ bản chụp, kẹp tối đa 90% (`chuongTrinh.js`, hàm `ptHangCt`). Món combo không vào đợt giảm (864) hay Giờ vàng (875). Mã / voucher đi qua `loiVoucherCombo`: đơn thật và lúc tạo phiên trả 400; tính thử (`tinhThu`) thì gỡ mã / voucher ra.

### 3. Phân quyền và lộ dữ liệu
- `chuong-trinh.js`: POST / PUT cấu hình combo cần `manage_promotions` (const `quyen`). `/dang-chay` cần `authenticate` và chỉ trả tên, giá bán và giá lẻ món, không có giá vốn hay khoá. `dsCongKhai` (cửa công khai cho App) loại combo, nên hợp đồng `/api/kh` không đổi.
- App KH: `donApp.js:230` dựng `items` theo danh sách trắng (`sx_product_type`, `sx_product_id`, `quantity`, `note`…), nên App không gửi được dòng combo. Đơn sàn bị chặn rõ ở `kenh/duLieu.js` (`laDongCombo`, trả `COMBO_KHONG_HOP_LE`).
- `hoaDon.js:140–141`: chỉ đọc tên, giá và thành phần lúc bán từ `pos_don_combo`. Không có PII hay bí mật.
- Sao lưu: `pos_don_combo` có trong `BACKUP_TABLES` và cả `BANG_KHONG_KHOI_PHUC` (`backup.js`), nên file sao lưu cũ không ghi đè được.

### 4. Tiêm mã (injection)
- Câu SQL mới (`combo.js`, `doiSoat.js`, `chuong-trinh.js`, `orders.js` INSERT `pos_don_combo`, `130_combo.js`) đều dùng tham số `?`. Tên cột trong `130_combo.js` là hằng. `doiSoat.js` tăng số cặp tham số từ 18 lên 19 cho khớp câu con mới.
- Không có `eval`, lệnh hệ thống hay đường dẫn file mới.

## Điểm cần lưu ý, không phải lỗ bảo mật (dưới ngưỡng báo)
- `kho/banHang.js` (`canCuaItems`): khi kiểm đủ hàng lúc tạo phiên, máy dùng `chon[]` thô của dòng combo, chưa đối chiếu với cấu hình. Việc này chỉ ảnh hưởng phép kiểm tồn, không đụng tiền, vì đơn tạo thật vẫn đi qua `moCombo`.
- `moCombo` không kiểm lại `laTopping(p)` lúc bán. Một món đổi thành topping sau khi lưu combo vẫn bán theo phần giá combo. Đây là nghiệp vụ, không có đường khai thác.

## Chưa kiểm
- Không chạy bài thử hay đột biến nào; chỉ đọc code.
- Không soát mã giao diện (`client/`), vì nhánh này không đổi file nào trong đó. Cũng chưa soát đường huỷ đơn / hoàn tiền một phần với dòng combo, vì CLAUDE.md ghi đó là vùng chưa rà. Các dòng combo là dòng hàng thật có `unit_price` = phần giá đã chia, nên mình chưa thấy đường hoàn vượt số đã trả, nhưng chưa đọc kỹ code hoàn tiền.

**Bộ nhớ:** không có ghi chú nào, không dùng thông tin từ bộ nhớ.
```

SOÁT BẢO MẬT: ĐẠT

## Kiểm sau vòng 4 (HEAD 8db041b3 code · e1b88f26 hồ sơ)
- `thu_COMBO1a.js`: 77 đạt · 0 hỏng · 77 ca (trên gốc 11 · 66 · 77). Đột biến: đối chứng 77/77, **45/45 BẮT** (SỐNG 0 · HỎNG 0 · LẠC 0).
- `node kiem_tra_truoc_khi_giao.js --day-du` (chạy riêng, gồm cả phần `npm test`): **PASS 259 · FAIL 0 · CẢNH BÁO 2** (2 cảnh báo cũ, có từ trước việc này).
- `node tu_chay/cong.js chay . 4e260935^ HEAD viec/COMBO-1` trên HEAD e1b88f26 (cây sạch): **✓ CỔNG CHẠY ĐẠT** (A13 `--day-du` 965 s / trần 1800 s).
  Lần chạy đầu bị máy dừng vì hạn chờ 10 phút của lệnh nền mình đặt (không phải cổng đỏ) → chạy lại với hạn 60 phút, ra ĐẠT.

SOÁT LẦN CUỐI: chat soát thay

## Phát hiện của lượt 1a (ngoài 1a hoặc chờ chủ quán — không sửa)
- Bản chụp phiên chỉ chụp `gia`, tỉ lệ chia `le` tra giá món mặc định lúc chốt → giá món đổi khi phiên QR đang chờ có thể lệch 1–2đ (mức cho phép 1đ) hoặc
  `COMBO_KHONG_HOP_LE` sau khi khách đã trả. Cùng khuôn món thường đổi giá. Đề xuất: chụp `le` vào `combo_chup` (1b hoặc việc sau).
- Báo giá mềm gỡ voucher % SAU bộ đếm `VUOT_SO_VOUCHER` / `VOUCHER_PHAN_TRAM_HAI`; Giờ vàng + mã % + giỏ combo → tính thử trả 400 cứng (`VOUCHER_PHAN_TRAM_FLASH`).
  Quầy 1b nên có ca cho hai chỗ này.
- Voucher giao hàng kiểu % trên đơn combo bị coi là "không phải tiền" → bị chặn; mã Ahamove không qua luật Q6. Chủ quán chưa chốt (quầy chưa giao combo).
- `/dang-chay` báo `het_hang` chỉ khi món mặc định ngừng bán; món chưa có giá / phần chia 0đ thì đơn bị `COMBO_KHONG_HOP_LE` mà màn chưa báo trước.
- `moCombo` không kiểm lại "món đã thành topping" lúc bán (cấu hình sai không bị chặn, không mất tiền).
- `/discount-codes/validate` không biết luật combo (không màn nào gọi).
- Đối soát combo mới có dòng hiện số (C19), chưa có bất biến kiểu I23 — LUAT §5 đòi quy tắc đối soát cho tính năng tiền mới → đề xuất chat mở việc riêng.
- `thu_COMBO1a.js` / `thu_CT1b.js` không nằm trong danh sách bài của `kiem_tra_truoc_khi_giao.js` (chỉ cổng PR canh) — cùng cách CT-1b.
- `ke_hoach.md` mục 6 ghi `thu_GOI2.js` và `thu_3_1` — không có file trong kho.

## Báo cáo 7 mục
```
VIỆC:        COMBO-1 — chương trình kiểu Combo · lượt này CHỈ phần COMBO-1a (máy chủ), theo duyệt chủ quán 26.12 (mục cuối phieu.md thắng ke_hoach.md)
ĐÃ SỬA:      server/utils/combo.js (mới) — chia giá combo vào từng món (phần lẻ vào món giá lẻ lớn nhất, mỗi phần ≥ 1đ), kiểm ô / món / cỡ / ngừng bán,
               bản chụp combo, bỏ dấu nội bộ ở cửa (boDauNoi), layComboCua, laDongCombo, kemTen (/dang-chay), tomTatCombo
             server/routes/orders.js — taoDonGoc: bỏ dấu ở cửa (:305), mở combo (:309), không gộp chương trình người (:308, COMBO_KHONG_GOP),
               giá dòng = phần chia + chênh, combo không vào Giờ vàng / đợt (:864, :875), hạng theo % riêng combo (:902), tắt điểm, luật voucher Q6
               (loiVoucherCombo :1779 + laVoucherTien :1776, cả vouchers_xet :1793), ghi sổ pos_don_combo, xoá đơn xoá sổ combo
             server/nang_cap/130_combo.js — cột gia / o / mua_kem, combo_so, combo_chup, bảng pos_don_combo
             server/routes/chuong-trinh.js — lưu / đọc kiểu combo (manage_promotions), /dang-chay có khoá combo, App không thấy combo
             server/utils/giuCho.js, manKhach.js — phiên QR và màn khách dùng cùng bản chụp combo
             server/routes/hoaDon.js — hoá đơn một mục combo, tên lúc bán · server/utils/doiSoat.js — dòng combo trong Đối soát
             server/routes/backup.js, server/utils/donThu.js — sao lưu / dọn đơn thử có pos_don_combo · server/utils/nhatKyCaiDat.js — nhãn cột mới
             server/kho/banHang.js — giữ hàng mở dòng combo · server/kenh/duLieu.js — đơn sàn gửi combo → COMBO_KHONG_HOP_LE (tới COMBO-1d)
             cong_cu/khop/bang_noi.js — xếp trường mới items[].combo_so
BÀI THỬ:     cong_cu/thu_COMBO1a.js (77 ca) chạy trên GỐC → ĐỎ 66 ca (11 xanh là ca đối chứng / "phải KHÔNG đổi"); sau vá → XANH 77/77.
             Vòng 1: X1–X5, V1, V2, Q13a, Q13b ĐỎ trên code trước vòng 1 (dòng thường đặt được giá 1đ / âm / 500 — lỗi tiền soát 1 tìm ra).
             cong_cu/thu_CT1b.js (132 ca) — I6 đổi theo hành vi đã duyệt, đỏ trên gốc, xanh sau vá.
             Đột biến: 45/45 BẮT, có đối chứng (viec/COMBO-1/dot_bien.py). Chi tiết: bang_chung_do.txt.
ĐÃ RÀ K4:    grep "combo_so\|combo_gia\|combo_ct" server → chỉ orders.js (sau cửa :305) + hoaDon.js / 130_combo.js đọc cột CSDL — đã xử lý hết;
             mọi đường tạo đơn (POST, tính thử, tạo phiên, chốt phiên, màn khách, App) qua cùng taoDonGoc → bỏ dấu một chỗ; sàn từ chối combo;
             luật voucher combo một hàm cho mã, voucher đã chọn và voucher ví chưa chọn.
             Vùng ảnh hưởng KHÔNG đổi (đã chạy): đơn thường (K1), chương trình người (thu_CT1b 132/132), Giờ vàng (thu_GIOVANG1 67/67),
             gói (thu_GOI1 115/115, thu_P26c 162/162), App bản cũ (thu_KHMUA1 122/122, thu_TOPPING2 98/98), ví (thu_WALLET1 84, thu_WALLET2 35,
             thu_VIQUA2 34 — 0 hỏng), sao lưu (thu_SAOLUU2 42/42), /api/kh (thu_HOPDONG_KH 225/225, C29). client/src không đổi.
CHƯA KIỂM:   - Gói + combo cùng đơn (K5, vế lượt gói của C26): cửa GOI_TAM_DUNG (orders.js:225) chặn trước — không đường nào chạy tới; ca K5g chỉ
               khoá rằng cửa đó vẫn chặn, KHÔNG phải nghiệm thu đạt.
             - Giả lập quầy kịch bản combo: cong_cu/gia_lap ngoài Phạm vi — chưa có kịch bản.
             - Số dư ví thật sau huỷ đơn combo: C20b đo số route huỷ trả về (hoan.tai_khoan 100.000), không đọc sổ ví.
             - Topping trong combo gặp Giờ vàng / đợt: chưa có ca.
             - Chốt phiên QR khi giá món đổi giữa chừng (bản chụp không có tỉ lệ chia) — xem Phát hiện.
             - Khôi phục sao lưu thật (C30 / C30b chỉ dò danh sách bảng); Turso thật; tốc độ trên Render.
             - Bill / tem ly / in lại "IN LẠI · LẦN n", màn quầy, khớp số quầy ↔ App với combo, hợp đồng / thư App / ảnh màn: thuộc 1b / 1c (Q16).
             - thu_GOI2.js và thu_3_1 kế hoạch ghi: KHÔNG có file — không chạy được.
             - Các nhánh viec/* song song: người gác chặn git ls-remote — chưa đọc được (LUAT §9.3).
GIT:         e1b88f26 COMBO-1: soat 3 nguyen van, vong sua 4, soat bao mat DAT, bai cu
             8db041b3 COMBO-1 vong sua 4: ten ca C18d noi dung dieu may kiem
             (thêm một commit hồ sơ chứa báo cáo này; đã push origin/viec/COMBO-1)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 5 · BỎ 2 — chi tiết ở ## Bài học dưới
```

Đếm nghiệm thu phiếu (phần giao 1a — mỗi mục một dòng):
1. Bài thử đỏ trên gốc → xanh: CÓ — `bang_chung_do.txt` (gốc 11/66/77 → 77/0/77; `thu_CT1b` 132).
2. Tiền tính tay (giá combo + chênh + topping, hạng khi bật, voucher khi cho phép, điểm khi bật): CÓ — C1–C5, C7, C21–C25 (gồm C25c 27.273, C25d 18.571).
   Mua kèm (dòng thường, giá lẻ): CÓ — C4a–c (giá lẻ, Giờ vàng như món lẻ, tắt hạng cả đơn), C5a–b (hạng thường), C7a–b (điểm), C23 (tổ hợp); lưu cấu hình C16a.
3. Đột biến VS- + BV- mỗi chỗ tính, có đối chứng: CÓ — 45/45 BẮT, đối chứng 77/77.
4. Máy chủ không tin giá / chênh màn hình gửi: CÓ — C8, C26, X1–X5.
5. K5 "phải KHÔNG đổi": đơn thường CÓ (K1) · chương trình người CÓ (K2 `thu_CT1b`, X5, K7, K8) · App bản cũ CÓ (K3 `thu_KHMUA1`, `thu_TOPPING2`) ·
   Giờ vàng CÓ (K4 `thu_GIOVANG1`) · ví CÓ (K6 `thu_WALLET1/2`, `thu_VIQUA2`) · gói: đường máy chủ gói CÓ (`thu_GOI1`, `thu_P26c`), gói + combo CHƯA KIỂM (trên).
6. Kho trừ đúng món đã chọn: CÓ — C17. Dữ liệu bill một mục combo + thành phần: CÓ — C18a–d. Tem / in lại / khớp quầy ↔ App: 1b / 1c.
7. Hợp đồng `/api/kh`: 1a KHÔNG đổi (duyệt) — CÓ C29 + `thu_HOPDONG_KH`. Thư App, ảnh màn, bản mẫu: 1b / 1c (Q16).
8. Duyệt 26.12: 4a làm lại một món — kho đúng món, tiền + điểm không đổi (C20a), huỷ cả đơn trả đủ (C20b); dữ liệu doanh thu theo món đọc được qua
   `combo_so` trên dòng (C18b) — dòng chú "gồm x ly bán trong combo" là việc 1b · 4d Q5 combo không vào Giờ vàng / đợt (C4b, C4c, C24) · 4b / 4g theo
   đúng đề xuất kế hoạch (ca C bảng mục 6 của `ke_hoach.md`, 77 ca xanh) · 4c lời lỗi nói vì sao + làm gì, báo giá mềm, POST 400, voucher gỡ không tính đã dùng
   (C21, C22a–d, V1–V3) ·
   Q8 / Q9 không gộp người (C15) · Q13 (Q13a–b) · Q14 sàn từ chối + giá là tham số (C31, `combo.giaCua`) · bước nâng cấp 130 (C16, C30).

## Bài học
Sự cố của lượt này: lỗi TIỀN soát lần 1 bắt (dấu nội bộ trên dòng thường đặt được giá); `vouchers_xet` sót luật combo; bài C20b đo kho sai cách
(K2 — huỷ đơn đánh dấu phiếu `huy`, không thêm dòng); C18d sập khung trên gốc; hồ sơ ghi số dòng / lý do / tên bài sai (soát 2, 3); người gác chặn
`sed -i` ([SED-I]), lệnh ghép `node -e … && node --check` ([B-PHANTICH]), `git archive` + `cd` cùng chuỗi ([B-CD-VITRI]), công cụ bộ nhớ ([CC-LA]);
cổng lần đầu bị dừng vì hạn lệnh nền 10 phút.

- **KHOÁ** (đã làm trong Phạm vi):
  1. Ca dòng THƯỜNG mang dấu nội bộ (X1–X5) + 3 đột biến — đỏ trên code trước vòng 1. Lý do: lỗi tiền thật, phải có phép máy canh.
  2. Ca khoá dạng `pos_don_combo.thanh_phan` theo danh sách trắng khoá (C18d) — đỏ trên gốc.
  3. C20b đo cả tiền hoàn của đơn combo bị huỷ (`hoan.tai_khoan`, `tien_mat`).
  Đề xuất KHOÁ ngoài Phạm vi (chat duyệt): (a) phép tự kiểm cuối phiên đối chiếu mọi `file:dòng` trong `trang_thai.md` của file đang sửa với HEAD
  (`tu_chay/`, E15 mới canh chú thích code) — ca đỏ: bảng Vòng sửa 1 ghi `orders.js:317` khi HEAD là `:315`; (b) cổng đỏ khi `ke_hoach.md` liệt kê
  `cong_cu/thu_*.js` không có file — ca đỏ: `thu_GOI2.js`; (c) phép tĩnh: mọi khoá `taoDonGoc` tự gắn lên dòng nằm trong `combo.DAU_NOI`.
- **NGUYÊN TẮC** (đề xuất cho `KHUON_LOI.md` — ngoài Phạm vi, chat duyệt):
  1. K4 — Đã gây: COMBO-1a dấu `combo_gia` gắn lên dòng, dòng thường gửi cùng tên khoá → giá 1đ. Dấu hiệu: hàm nội bộ gắn khoá lên đối tượng thân yêu
     cầu. Chặn: dấu nội bộ ở không gian tên client không gửi được, hoặc bỏ ở cửa vào cho MỌI dòng + ca dòng thường mang dấu.
  2. K4 — Bản chụp phiên phải chụp MỌI đầu vào của phép chia tiền (COMBO-1a chụp `gia` mà không chụp `le`).
  3. K3 — Ca "phải KHÔNG đổi" bị một cửa chặn sớm hơn đường mới (`GOI_TAM_DUNG`) không đo đường mới → ghi CHƯA KIỂM, không đặt tên như nghiệm thu.
  4. K1 — Chú thích giữ code chết phải chỉ ra nơi còn đọc (grep được); lý do từ chối một đề xuất đơn giản hoá cũng là khẳng định phải đúng code.
  5. K3 — Ca khoá dạng dữ liệu đặt tên theo điều máy kiểm (C18d từng ghi "chú thích khớp" mà không đọc chú thích).
- **BỎ**:
  1. C20b đo kho bằng số dòng phiếu (K2) — chỉ một lần, đã đúng khuôn K2 có sẵn ("truy nguyên trước").
  2. Cổng bị dừng vì hạn lệnh nền 10 phút — lỗi đặt hạn của phiên, không phải của kho; lần sau đặt hạn ≥ 30 phút (cổng chạy `--day-du` ~16 phút).

# Chat ghép main + soát thay (26.12)
Ghép a7085830. Ba chỗ xung đột, giữ hành vi cả hai bên: `hoaDon.js` (mục combo + tiền trả lại), `doiSoat.js` (thêm câu combo trong 19 cặp đầu, rồi tới tham số
của TIEN-THUA-2), `manKhach.js` (exports `dungHien` + `dungCamOn`). Hai ca khoá chỗ ghép: G1a (hoá đơn đơn combo có tiền trả lại), G1b (Đối soát hai đơn).
Đột biến thêm: VS-GHEP-THAM-SO, BV-GHEP-HD-TIEN-THOI — tổng 47/47 BẮT, đối chứng 79/79.
Đã chạy sau ghép: COMBO1a 79, CT1b 132, HOPDONG_KH 245, TIENTHUA2 76, GIOVANG1 67, KHOPTIEN2 109, QUYENTHEM2 72, NHATKY1 105, SAOLUU2 42, DTDINH1 24, LOINHO1 46, SUATIEN1 58 — 0 hỏng.
Chat soát thay (đọc `combo.js`, phần vá `orders.js`, `giuCho.js`, `chuong-trinh.js`): không thấy lỗi tiền mới. Client không đổi — quầy chưa bán được combo tới 1b.
Để 1b: chụp giá lẻ `le` vào `combo_chup` (đổi giá món khi khách đang quét QR); báo giá mềm cho giỏ combo + mã % trong Giờ vàng.

HEAD ĐÃ KIỂM: 1343b2ca
