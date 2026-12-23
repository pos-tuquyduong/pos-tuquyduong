# KHOP-TIEN-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KHOP-TIEN-2`. Cây sạch (không dòng sửa dở).
- `git fetch origin viec/KHOP-TIEN-2` → HEAD `6a2063d` · FETCH_HEAD `6a2063d` (bằng nhau, không kéo).
- `git log --oneline -3`:
```
6a2063d PHIEU: KHOP-TIEN-2 — danh sách trắng trường số + phần còn thiếu của KHOP-TIEN-1 (chủ quán 23.12: C2 C6)
bc43ad4 Merge pull request #259 from pos-tuquyduong/viec/KHOP-TIEN-1
3c49102 PHIEU: KHOP-TIEN-1 — chủ quán trả lời C2 C3 C4 đồng ý, C6 KHOP-TIEN-2 (gộp phần đã làm); C1 C5 hỏi lại
```
- Có commit `PHIEU: KHOP-TIEN-2` → đi tiếp.

## Lượt 1 — đọc + kế hoạch (CHỜ DUYỆT)
Phiếu dặn: lần chạy đầu CHỈ đọc + `ke_hoach.md` rồi DỪNG. Không sửa code nào ngoài `viec/KHOP-TIEN-2/`.

Đã đọc trong lượt: `phieu.md`; `viec/KHOP-TIEN-1/` (phiếu, kế hoạch, bản đồ, trạng thái — bảng C2, lần soát cuối N1–N3 / L1–L4, bài học); toàn bộ
`cong_cu/khop/*.js`; đầu `cong_cu/thu_KHOPTIEN1.js` và `viec/KHOP-TIEN-1/dot_bien.py`; máy chủ: `orders.js:1083-1110` (chiTiet của tinh-thu),
`dotGiam.js:141-149`, `hoaDon.js:68`, `donApp.js:267-348, 466-579`; client `BanHang/tinh.js`, `utils/hoaDon.js` (danh sách hàm xuất).

**Kiểm kê thật** (script nháp chỉ đọc, chạy trên kho tạm của giả lập, 9 đơn cố định D02 D03 D07 D09 D21 D25 D34 D38 D40 cả hai kênh — không phải
bài thử, không vào kho): 17 nơi / câu trả lời thô, tổng 326 trường số + khoá dòng. Danh sách nằm ở `ke_hoach.md` mục 2.

## Phát hiện
- **F1 (§9.3 — CHƯA KIỂM):** không đọc được các nhánh `viec/*` đang mở / PR chưa gộp — người gác chặn `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH).
  Việc chỉ đụng `cong_cu/khop/**`, file mới và một dòng đăng ký `kiem_tra_truoc_khi_giao.js` → chat ghép kiểm lúc gộp.
- **F2 (ghi để khỏi vấp lại):** script kiểm kê lần đầu không in gì — `cong_cu/gia_lap/chay.js:183` `main()` tắt `console.log / warn / error` cho máy chủ
  im lặng. Mọi dòng in sau khi dựng máy phải đi qua `process.stdout.write` (như `viet` của `cong_cu/khop/chay.js`). Lúc đầu mình đoán là do ống dẫn —
  đoán sai, đã đo lại bằng `grep` (K1).

## Soát kế hoạch
Agent chỉ đọc soát theo 4 câu: không ra ngoài Phạm vi; 9 lỗi NẶNG + 14 NHẸ — đã kiểm lại trong code và sửa hết (chi tiết `ke_hoach.md` mục 12).

## Câu hỏi
- **CHỜ DUYỆT KẾ HOẠCH** (phiếu dặn). Ba câu ở `ke_hoach.md` mục 11:
  - Q1 chia 3 đợt (2a danh sách trắng → 2b bán thường → 2c sau bán / đơn đặc biệt / cuối ngày), hay 2 đợt;
  - Q2 dòng lệch mới lộ ra ghi Phát hiện, không danh sách "đã biết";
  - Q3 cột nội bộ không suy được số mong độc lập → "bỏ có chủ ý" + CHƯA KIỂM.
- Ghi chú: lượt này không đổi code nên không chạy `npm test` (~990 s trên máy mây); chỉ commit `viec/KHOP-TIEN-2/`.

## Lượt 2 — làm tiếp sau duyệt (23.12)
- Nhánh `viec/KHOP-TIEN-2`, cây sạch. `git fetch origin viec/KHOP-TIEN-2` → HEAD `b7e5a4f` · FETCH_HEAD `b7e5a4f` (bằng nhau, không kéo).
- `git log --oneline -3`:
```
b7e5a4f PHIEU: KHOP-TIEN-2 — chủ quán duyệt kế hoạch: 3 đợt (phiếu này = 2a), Q2 Q3 đồng ý; ghi C1 C5 đã chốt (23.12)
8880b9b KHOP-TIEN-2: kế hoạch (CHỜ DUYỆT) — danh sách trắng 25 nơi, kiểm kê 326 trường thật, đề xuất chia 3 đợt 2a/2b/2c; soát kế hoạch 9 nặng đã sửa
6a2063d PHIEU: KHOP-TIEN-2 — danh sách trắng trường số + phần còn thiếu của KHOP-TIEN-1 (chủ quán 23.12: C2 C6)
```
- Chủ quán duyệt (phiếu mục "Chủ quán duyệt kế hoạch — 23.12.2026"): 3 đợt, phiếu này = 2a; Q2 Q3 đồng ý. C1 / C5 đã chốt ở SUA-TIEN-1 — trong 2a
  **giữ trọng tài như hiện tại**, chỉ ghi chú (dòng lệch thuộc C1 / C5 xếp vào đó).
- Người gác chặn công cụ trí nhớ (`memory_list`, CC-LA) — làm tiếp không cần.

### Đã làm (2a)
- `cong_cu/khop/danh_sach_trang.js` (MỚI): 27 bảng nơi (mỗi bảng xếp MỌI lá: đại lượng / `ham` / `bo(lý do có tên)` / `cho('2b'|'2c')` / `sang(nơi)`),
  bộ máy quét (`quet`, đường `a.b` · `a[]` · `a[loai=x]` · `a[don]`), `kiemBang` lúc nạp (đại lượng / điều kiện lạ, hai đường một đại lượng → NÉM),
  `khai` (sinh khai báo bắt buộc từ bảng), `goDuong`, `laDoc`, `hieu` (null = 0, mảng theo khoá), `phanTu` (ghép cột theo PHẦN TỬ). `soTien` / `tuTo` /
  `diemTo` dời từ `doc_noi.js` sang (doc_noi xuất lại — bài KHOP-TIEN-1 không đổi).
- `so.js`: 38 đại lượng mới (hai trường cùng nghĩa = hai tên), `DK = ['co_kh']`, `canCo` NÉM khi tên / điều kiện lạ (**L4**), `mong(tt, giao, ngu)` — `ngu` =
  đầu vào bộ kiểm có TRƯỚC đơn (ảnh chụp trước, mã tự cài), vắng thì như cũ; `soMong` in thêm `_hong` của danh sách trắng.
- `doc_noi.js`: `docDon` quét CÂU TRẢ LỜI THÔ của mọi nơi (không còn nhặt tay từng số), `batBuoc` sinh từ bảng; `docNoi` / `tronNoi` cho thao tác sau bán.
- `dat.js`: giữ nguyên câu trả lời (không ghi `khach_dua` vào câu chốt), trả thêm `thang`, `tra_loi.phien`, màn khách nguyên vẹn.
- `chay.js`: dựng `ngu` từ ảnh chụp trước, `--tho <thư mục>` ghi câu trả lời thô (cho W10).
- `don_co_dinh.js`: thao tác sau bán / đơn tự chạy quét câu trả lời của chính thao tác bằng bảng (huỷ, hoàn, đổi cách trả + đơn sau đổi, nhập mã bill,
  thu nợ, hai người chốt → "trả lời chốt" + "bị từ chối", hai lần gửi App → "đặt đơn App" + "bị từ chối"); thêm **D25b** (App trả đủ bằng ví có quà) và
  **D10b** (vãng lai + đợt — giá đợt không bị giá hạng che).
- `cong_cu/thu_KHOPTIEN2.js` (MỚI, 92 ca), `kiem_tra_truoc_khi_giao.js` (+1 dòng đăng ký, MT_SACH), `viec/KHOP-TIEN-2/dot_bien.py` (MỚI, 32 + hồi quy 103).

### Lệch so với kế hoạch (đều trong Phạm vi, ghi để chat soát đối chiếu)
- **27 nơi, không 25:** giữ "món trong App" (bài KHOP-TIEN-1 K9 đòi tên này), tách "dòng đơn báo cáo" khỏi "báo cáo ngày" (cùng tên cột `total` với nghĩa
  khác: một đơn vs hiệu cả ngày). Hai tên dùng chung bảng: "trả lời tạo đơn thẳng" = bảng chốt; "đơn sau đổi cách trả" = bảng đơn đã ghi.
- **Chuỗi QR** (`phien.qr`, `thu.qr`, `qr.chuoi`): `bo('mã / khoá')` thay vì `cho('2b')` — chuỗi luôn có chữ số, `cho` sẽ đỏ mọi đơn QR. So số tiền
  trong QR là việc 2b (H3) → CHƯA KIỂM.
- **`ho_id`**: `bo('mã / khoá')` (luôn = 1 ở giả lập; nhiều hộ là 2c).
- **Q3 (nội bộ, không suy được số mong độc lập):** `tien_hang_diem`, `items[].signup_unit_price`, `items[].dot_unit_price` — xem F3.
- **`top_products[].total_revenue`** đọc thành `tam_tinh_bc` (hiệu theo món = Σ thành tiền gốc dòng của đơn), không để `cho`.
- **`cash_received` / `khach_dua`**: `bo('đầu vào bộ kiểm')` (tờ tiền bộ kiểm tự đưa) — `change_amount` / `tra_lai` so thẳng `tra_lai?` (không còn
  điều kiện "khi có khách đưa": W10 bắt phép điều kiện đọc mà không ảnh hưởng số).
- **Tên đột biến:** `VS-TRANG-GOP-TRUONG-CUNG-NGHIA` thay `VS-TRANG-HAI-TRUONG-CONG-CHONG` (đột biến "cộng chồng" thật sẽ làm `kiemBang` NÉM lúc nạp →
  bài sập = LẠC, vi phạm hai phép; bản dùng: chỉ so MỘT trong hai trường cùng nghĩa → W6). `VS-DIEM-CO-MAY-CHU` thêm cạnh `VS-DIEM-TRUOC-MAY-CHU`.
  Thêm ngoài kế hoạch: `BV-SO-MONG-BO-HONG` (W12), `VS-DOC-KHONG-QUET-THO`, `VS-GHEP-THEO-THU-TU` (W13).
- **W7** chạy 9 đơn (`--chi D02,D03,D05,D09,D10,D25,D34` — chuỗi con khớp D10b, D25b), không 4: W10 cần lá tiền mặt / trả lại (D03), tiền thừa trong câu
  (D02), giá đợt (D10, D10b), Giờ vàng (D09) mới chạm hết đường đang đọc. W10 tính theo BẢNG (hai tên một bảng: luật là của bảng).

### Ảnh hưởng (LUAT §9)
- ĐỔI: chỉ khung kiểm `cong_cu/khop/**` + bài thử mới + một dòng đăng ký. `git diff HEAD -- server/ client/src/ tu_chay/` rỗng (đã chạy).
- PHẢI GIỮ: `thu_KHOPTIEN1.js` không đổi một dòng — 106 đạt; xuất khẩu `doc_noi.js` (`taoDoc`, `soTien`, `tuTo`, `batBuoc`, `diemTo`) giữ tên; `mong(tt, giao)`
  hai đối số như cũ (W9 / K1 T-ca); `--chon`, `--thu-lech`, `--xuat`, `--soi` giữ; mã thoát 0 / 1 / 2 / 3 giữ.
- Không bảng / cột / cửa / mã lỗi / Cài đặt nào của quầy đổi; không đụng giả lập `cong_cu/gia_lap/**`.
- §9.3 nhánh song song: không đọc được (F1, người gác chặn `git ls-remote` / `gh`).

### Tầng nhanh / đầy đủ — mọi dòng mới đã xếp (Q2: không danh sách "đã biết")
- Tầng nhanh gốc 43 đơn · 8765 phép · **80** dòng → 2a **45 đơn · 15681 phép · 170 dòng · ~11 s**. 90 dòng thêm:
  - 76 = CÙNG lệch cũ hiện thêm ở đại lượng mới đọc (cùng đơn): tiền món Σ đơn giá + chữ "Giá gốc A → B" 29 + 29 (P4; D10 / D22 là P15) · D10 / D22:
    tổng giảm cột `discount`, Σ từng đợt, doanh thu thuần (4 + 4 + 4), đã trả App 2, số dư ví sau đơn ×2 + ví khả dụng (D10 quầy, 3), màn khách Σ giảm
    (D22, 1) — P15 → C1.
  - 1 = D25b điểm cộng (giỏ / báo giá 10, thật 8) — P17 → C5.
  - 13 = D10b (đơn mới): P15 → C1 (đợt làm tròn giá) ×12 kể cả tiền món / tiền thừa chờ mã bill, P2 (cột tiền mặt báo cáo) ×1. D45 cùng dòng cũ.
- Tầng đầy đủ `--so 500 --hat 7` gốc 500 đơn · 87937 phép · **566** dòng → 2a 500 đơn · 152324 phép · **1074** dòng · 113,6 s. So từng nhóm với gốc
  (script nháp `nhom.js` / `so_nhom.py`): nhóm cũ KHÔNG thêm đơn nào; 508 dòng thêm đều là nhóm mới rơi vào đúng đơn đã lệch: tiền món Σ / chữ 236 + 236
  (P4 / P15), `discount`, giảm mã + voucher, doanh thu thuần 8 + 8 + 8 (S054 S094 S182 S272 S404 — P19 / L1 mã một món), đã trả App 4, màn khách 2, ví
  (balance_after 2, khả dụng 2, tiền lẻ 1, tổng chi 1 — S182 S272). 12 dòng I20 như gốc (P18).
- Lần đầu tầng đầy đủ ra 1082: 8 dòng "Tiền món · trả lời chốt" ở 8 đơn quầy (S042 …) là lỗi CỦA MÌNH — ghép cột theo thứ tự trong khi câu chốt BỎ khoá
  vắng (`tier_unit_price`) ở dòng không giảm. Sửa bằng `phanTu`, khoá bằng W13 (đỏ trước) + `VS-GHEP-THEO-THU-TU`. Không phải lỗi máy chủ (K8 chiều ngược).

### Phát hiện (mới)
- **F3 — cột `dot_unit_price` không bao giờ là giá dùng:** máy chủ ghi giá đợt vào CẢ `tier_unit_price` (kể cả khách vãng lai — D10b: `tier 32.513 = dot
  32.513`). Tên cột gây hiểu nhầm; bộ kiểm xếp `dot_unit_price` vào Q3 (W10 bắt khi bảng khai đọc nó mà không dùng). Đề xuất: việc sau ghi chú cột hoặc
  đổi nghĩa — không đụng trong 2a.
- **F4 — câu trả lời chốt BỎ hẳn khoá rỗng ở dòng món, đơn đã ghi trả `null`:** cùng dữ liệu, hai dạng. Không sai tiền; ghi để khung đọc nào cũng ghép
  theo phần tử (bài học của mình, W13).
- **F5 — ví chưa có dòng (khách chưa nạp) trả dạng ngắn** không có `qua` / `thuong` / `id` (`/wallets/:phone`): `qua_doi?` / `thuong_doi?` chỉ bắt buộc
  khi trọng tài mong ≠ 0. Không phải lỗi.

### Chỗ vá → đột biến (A17 / A18) — `python3 viec/KHOP-TIEN-2/dot_bien.py [--hoi-quy] [TÊN …]`
Việc này KHÔNG sửa `server/` / `client/src/`; "chỗ vá" = phép mới của bộ kiểm. Đột biến cài vào BẢN SAO (thư mục tạm, `realpath` kiểm) — 20 đột biến đầu là
7 đột biến người soát dựng (+ cặp / anh em) và đột biến THÊM trường ở máy chủ: lỗi tiền giả cài vào máy chủ, bộ kiểm phải bắt ở đúng nơi + đại lượng.

| Chỗ (phép mới) | Đột biến | Bắt ở |
|---|---|---|
| thu theo đợt `dot[]` của trả lời chốt | VS-TINH-THU-DOT | tầng nhanh · Σ đợt |
| điểm trước / điểm có của hoá đơn máy chủ | VS-DIEM-TRUOC-MAY-CHU, VS-DIEM-CO-MAY-CHU | tầng nhanh |
| quà dùng được (báo giá App) | VS-APP-QUA-DUNG-DUOC | tầng nhanh |
| danh sách đơn App: giảm, các khoản trả | VS-APP-DS-GIAM, VS-APP-DS-TRA | tầng nhanh |
| chi tiết đơn App: phí giao, quà | VS-APP-GIAO-PHI, VS-APP-CT-QUA | tầng nhanh |
| tờ in quầy: điểm trước / điểm có | VS-DIEM-TRUOC-TO-IN, VS-DIEM-CO-TO-IN | tầng nhanh |
| bill trong App: điểm trước / điểm có | VS-DIEM-TRUOC-BILL-APP, VS-DIEM-CO-BILL-APP | tầng nhanh |
| đặt đơn App: quà chào mừng | VS-APP-DAT-QUA | tầng nhanh |
| đã trả (App) | VS-APP-DA-TRA | tầng nhanh |
| số dư ví sau đơn (tiền lẻ) / `balance_after` | VS-SO-DU-SAU-LE, VS-BALANCE-AFTER | tầng nhanh |
| trường mới ở 22 nơi JSON → "Trường chưa xếp" | VS-THEM-TRUONG-MOI-JSON (22 mẫu, đủ cả 22) | tầng nhanh |
| khoá mới tờ in / cột mới cây tờ in / loại thanh toán mới | VS-THEM-KHOA-TO-IN, VS-THEM-COT-CAY-TO-IN, VS-THEM-LOAI-THANH-TOAN | tầng nhanh |
| quét "chưa xếp" | BV-TRANG-TAT | W1 |
| phân biệt phần tử mảng `[k=v]` | VS-TRANG-MANG-BO-PHAN-BIET | W4 |
| `cho()` có số → HỎNG | VS-TRANG-CHO-KHONG-SO | W5 |
| hai trường cùng nghĩa đều so | VS-TRANG-GOP-TRUONG-CUNG-NGHIA | W6 |
| `ham` dùng ĐỦ lá đã khai | VS-TRANG-HAM-BO-TRUONG | W10 |
| ghép cột theo phần tử | VS-GHEP-THEO-THU-TU | W13 |
| lý do bỏ phải có tên | VS-TRANG-BO-LY-DO-LA | W11 |
| L4 `canCo` tên / điều kiện lạ → NÉM | VS-KHAI-BAO-TEN-LA | W3 |
| `soMong` in `_hong` | BV-SO-MONG-BO-HONG | W12 |
| đọc từ câu trả lời THÔ | VS-DOC-KHONG-QUET-THO | tầng nhanh |
| K5: trường `?` không bắt buộc khi vắng; null = 0 ở hiệu | VS-K5-HOI-THANH-BAT-BUOC, VS-K5-NULL-KHONG-LA-0 | tầng nhanh · K5 |

Kết quả 2a: **32 đột biến · BẮT 32 · SỐNG 0 · HỎNG 0 · LẠC 0**; đối chứng BAI2 92/0, NHANH 170 dòng (bản chưa đột biến xanh trên nền).

Hồi quy 103 đột biến của KHOP-TIEN-1 (`--hoi-quy`, cùng tên, cùng chỗ cài máy chủ): lần 1 = BẮT 98 · LẠC 4 · chiều ngược ĐÚNG 1. Bốn LẠC không phải SỐNG —
đột biến VẪN bị bắt ở đúng nơi + đại lượng, chỉ câu in đổi vì 2a đọc lại cùng số (mẫu mới vẫn neo nơi + đại lượng, ghi trong `dot_bien.py` `doi_mau`):
BV-APP-CHI-TIET-RONG (bill App rỗng: nơi luôn có → "Thiếu số · bill trong App: Tạm tính…" thay "Thiếu nơi"), VS-BILL-APP-BO-GV (bỏ dòng Giờ vàng → "Thiếu
số · bill trong App: Giảm Giờ vàng"), VS-BILL-GIAM-MA (dòng Mã giảm 0 → "Thiếu số · tờ in quầy: Mã giảm"), VS-TO-IN-SO-DU-VI (ô số dư tờ in giờ so thẳng
"Số dư ví sau đơn (tiền lẻ vào ví) · tờ in quầy 1.500đ"). Chạy lại 4 tên: BẮT 4. Chạy lại đủ 103 sau khi sửa phép ghép (`phanTu`): **TỔNG 103 · BẮT 102 · SỐNG 0 · HỎNG 0 · LẠC 0 · chiều ngược ĐÚNG 1 · SAI 0**; đối chứng BAI1 106/0, NHANH 170, DAY 1074.
Tên mẫu đổi thêm (từ lượt trước): BV-NHAP-MA-BO-TIEN-THUA (nơi "trả lời nhập mã bill"); VS-DIEM-TO-BO-MUC trỏ file `danh_sach_trang.js` (diemTo dời sang).

### Kiểm (bước 6)
- `npm test -- --day-du`: **PASS 250 · FAIL 3 · CẢNH BÁO 2**. Ba FAIL đều là bài cần lịch sử git đầy đủ (kho mây nông — `git rev-parse --is-shallow-repository`
  = true): `thu_BH2.js` (git log cbbb809..HEAD lỗi), `thu_SAOLUUDEM1.js` (B3 "không đo được"), `thu_NDAPI1.js` (A2 "cũ 0 khớp") — không đụng file nào của
  việc này; cổng PR chạy trên kho đủ lịch sử. Hai cảnh báo ở file cũ (`packages.js` GET ghi; 6 chú thích số dòng ở `server/kho/tinh.js`, `thu_P20/P26c/
  THONGBAOKM2`) — không file nào của việc. `thu_KHOPTIEN1.js` ✓, `thu_KHOPTIEN2.js` ✓.
- Không sửa `client/src/` → không build. `git diff HEAD -- server/ client/src/ tu_chay/` rỗng.
- Ngân sách kế hoạch ~1.000 dòng: thực tế `danh_sach_trang.js` 485 + `thu_KHOPTIEN2.js` 248 + `dot_bien.py` 224 + sửa khung (+164 / −169) ≈ 1.120 —
  vượt ~12 % vì W13 / `phanTu`, D10b / D25b, hồi quy đổi mẫu. Không có code chết; `soTien` / `tuTo` / `diemTo` dời (không chép).

## Nghiệm thu — đếm từng mục
1. **Trường số giả ở từng nơi → HỎNG đúng câu:** W1 × 27 (mỗi nơi một ca, so ĐÚNG câu "Trường chưa xếp · <nơi>: x_moi (danh_sach_trang.js)") + W1b × 4
   (trong mảng) + W12 (đi trọn tới dòng ✗ in ra) + máy chủ thật `VS-THEM-TRUONG-MOI-JSON` (22 nơi JSON, 22 mẫu) / `VS-THEM-KHOA-TO-IN` /
   `VS-THEM-COT-CAY-TO-IN` / `VS-THEM-LOAI-THANH-TOAN` — BẮT.
   **Gỡ trường đang đọc → HỎNG:** W2 × 27 + `BV-TRANG-TAT` + W10 (khai mà không so) + `VS-TRANG-HAM-BO-TRUONG` — BẮT.
2. **Mỗi dòng C2 của 2a có đơn + nơi đọc + đột biến BẮT, có đối chứng:** bảng "Chỗ vá → đột biến" trên — 20 đột biến máy chủ
   = 16 đột biến đổi SỐ (7 người soát dựng và các trường C6 — hai tập có trùng; mỗi trường trong 11 trường C6 có ít nhất một đột biến ở bảng trên)
   + 4 đột biến THÊM trường, BẮT 20 (câu "11 + 7 = 20" cũ sai số học — sửa theo soát lần 1); đối chứng NHANH 170 dòng nền. L4: W3 + `VS-KHAI-BAO-TEN-LA`. **Tầng nhanh chỉ đỏ ở lệch thật đã xếp:** 170 dòng, đủ 90 dòng mới xếp
   (mục "Tầng nhanh / đầy đủ"); W7 → 0 dòng "Trường chưa xếp / Chưa khai báo / Thiếu số / Thiếu nơi" trên 9 đơn. **K5 không báo oan:** W7 + `VS-K5-…` ×2 +
   tầng nhanh có D01 / D03 / D12–D16 / D20 / D30 / D31 / D34 / D40 / D42 / D43 không dòng "chưa xếp / thiếu".
3. **`git diff … -- server/ client/src/` rỗng:** `git diff HEAD -- server/ client/src/ tu_chay/` rỗng; HEAD gốc b7e5a4f (người gác không cho `git fetch
   origin main` — so với `origin/main` ở cổng PR).
- Hồi quy: `thu_KHOPTIEN1.js` 106 / 0 không đổi dòng nào; 103 đột biến KHOP-TIEN-1: BẮT 102 + chiều ngược ĐÚNG 1.

## Báo cáo 7 mục
```
VIỆC:        KHOP-TIEN-2 (đợt 2a) — danh sách trắng cho mọi nơi đọc tiền + 11 trường C6 + 7 đột biến người soát + L4
ĐÃ SỬA:      cong_cu/khop/danh_sach_trang.js (MỚI) — 27 bảng nơi, bộ quét, kiemBang, khai, phanTu
             cong_cu/khop/so.js — 38 đại lượng mới, canCo NÉM tên lạ (L4), mong(tt, giao, ngu), soMong in _hong
             cong_cu/khop/doc_noi.js — docDon quét câu trả lời THÔ của mọi nơi; batBuoc sinh từ bảng; docNoi / tronNoi
             cong_cu/khop/dat.js, chay.js — giữ câu trả lời nguyên vẹn, ngu, --tho
             cong_cu/khop/don_co_dinh.js — thao tác sau bán quét bằng bảng; thêm D10b, D25b
             cong_cu/thu_KHOPTIEN2.js (MỚI, 92 ca) · kiem_tra_truoc_khi_giao.js (+1 dòng đăng ký) · viec/KHOP-TIEN-2/dot_bien.py (MỚI)
BÀI THỬ:     thu_KHOPTIEN2.js trên gốc b7e5a4f → ĐỎ "chưa có cong_cu/khop/danh_sach_trang.js" (0 đạt · 1 hỏng); W13 đỏ riêng trên bản chưa sửa
             phép ghép (ra 79.650, mong 86.300); sau sửa → 92 đạt · 0 hỏng. Đột biến 2a 32/32 BẮT; hồi quy 103 → BẮT 102 + ĐÚNG 1.
ĐÃ RÀ K4:    ba nơi điểm trước / hiện có (hoá đơn JSON, tờ in, bill App) — ba bảng, ba cặp đột biến; dot[] ở 3 cửa; danh sách / chi tiết App hai bảng;
             cùng tên khác nghĩa (discount_amount chốt ≠ đơn ghi; total đơn ≠ total báo cáo) — bảng riêng; grep "[i]" trong danh_sach_trang.js →
             10 phép ghép theo thứ tự (tiền món, tạm tính ly, cây tờ in, món App ×2, món tờ in ×4, gạch bill App) → đổi hết sang phanTu (còn 2 dòng [i] là chỉ số danh sách khoá, không phải phần tử mảng).
             Vùng ảnh hưởng: chỉ cong_cu/khop/** + bài mới + 1 dòng đăng ký; KHÔNG đổi server/, client/src/, tu_chay/, gia_lap; xuất khẩu doc_noi giữ tên.
CHƯA KIỂM:   (1) số tiền trong chuỗi QR (bo 'mã / khoá') và số "còn X" ở màn xong (client soDuSauDon) — 2b; (2) 20 trường cho('2b'|'2c'): in lại,
             đơn sàn, giảm quán kênh sàn, hoàn tiền, gói, nạp ví, nạp trong đơn, giá kênh — chỉ canh "phải 0", chưa so; (3) Q3: tien_hang_diem,
             signup_unit_price, dot_unit_price — không có số mong độc lập; (4) số cộng dồn sau bán (huỷ / hoàn / đổi cách) vẫn chọn tay — 2c;
             (5) trọng tài C1 / C5 / giảm hạng từng ly GIỮ như cũ (đổi khi SUA-TIEN-1 gộp) → dòng P15 / P17 vẫn đỏ; (6) tầng đầy đủ chỉ một hạt (7, 500 đơn);
             (7) nhánh song song §9.3 không đọc được (người gác chặn ls-remote / gh); (8) 3 bài npm test cần git đủ lịch sử — đỏ ở kho nông, không chạy được ở đây;
             (9) so với origin/main không chạy được (người gác chặn fetch main) — so với HEAD gốc b7e5a4f.
GIT:         a6b729f KHOP-TIEN-2: bằng chứng đỏ trên gốc b7e5a4f, xanh 92 ca trên code mới
             2554672 KHOP-TIEN-2: dot_bien.py — 32 đột biến 2a + hồi quy 103 đột biến KHOP-TIEN-1
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 1 · BỎ 3 — chi tiết ở ## Bài học
```

## Bài học
- **KHOÁ 1 — ghép cột theo phần tử (W13 + `VS-GHEP-THEO-THU-TU`):** mình ghép các cột của cùng dòng món theo thứ tự lá, trong khi câu chốt BỎ khoá vắng
  ở dòng không giảm → tầng đầy đủ đỏ oan 8 đơn. Đã khoá trong Phạm vi (đỏ trước, đột biến đưa đúng lỗi cũ trở lại).
- **KHOÁ 2 — W10 "khai là đọc mà không ảnh hưởng số":** W10 đã bắt 4 chỗ của chính mình (phép điều kiện `change_amount` / `tra_lai` / `khach_dua`,
  `dot_unit_price` bị giá hạng che, chuỗi `signup_loi` / tiền thừa chỉ đổi chữ số đầu). Đã là bài thử trong Phạm vi.
- **NGUYÊN TẮC — đổi lớp đọc thì chạy TẦNG ĐẦY ĐỦ trước khi chạy đột biến:** tầng nhanh 45 đơn không có đơn nào có dòng món "không giảm đứng trước dòng
  có giảm" ở câu chốt; chỉ 500 đơn ngẫu nhiên mới lộ. Đề xuất (ngoài Phạm vi, chat duyệt): thêm vào K3 của `KHUON_LOI.md` — "Đã gây: KHOP-TIEN-2a S042 /
  Dấu hiệu: đổi cách đọc dữ liệu mảng / Chặn: chạy tầng đầy đủ + so nhóm với gốc trước khi chạy đột biến; nhóm cũ thêm đơn = lỗi của mình".
- **BỎ 1** — 4 đột biến hồi quy LẠC vì câu in đổi: đã có ở K4 (TU-CHAY-5 "đổi tên phép → mẫu đột biến LẠC").
- **BỎ 2** — người gác chặn `memory_list` (CC-LA), `git worktree`, `git fetch origin main`, heredoc + node (B-PHANTICH), `git -C`: luật đúng, làm cách khác.
- **BỎ 3** — `ke_hoach` đếm 25 nơi, thực tế 27: một lần, đã ghi ở "Lệch so với kế hoạch".

## Soát độc lập — lần 1 (HEAD 4b3037f, nguyên văn)
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- cong_cu/khop/doc_noi.js:14 và :69 — NẶNG · K3 (cùng khuôn "bill App rỗng vẫn xanh" mà so.js:4-5 đã cấm) · K4 (một vị từ cho cả "phải có" lẫn "có gì để đọc").
  Lỗi: nơi "trả lời chốt" / "trả lời tạo đơn thẳng" chỉ BẮT BUỘC khi `kq.chot?.order` có mặt, tức là xét bắt buộc bằng chính dữ liệu đang canh.
  Thí nghiệm E1: sửa thanh-toan.js:114 trên bản sao để /chot trả `{ success: true }`, không còn order. Chạy `--chi D03` → thoát 1 nhưng chỉ còn đúng dòng lệch nền cũ (Tiền mặt thu · báo cáo ngày). Số phép tụt im lặng 293 → 257, không có dòng "Thiếu nơi". Tức là cả câu chốt (signup_loi / tiền thừa, so_du_vi_sau, balance_after, lam_tron, items…) biến mất mà bộ kiểm vẫn yên.
  Sửa: xét bắt buộc theo cách trả bộ kiểm TỰ chọn (`tra.cach` ∈ tien_mat / tai_khoan / ck_tay, hoặc `kq.thang`), không theo `.order`. Payos là `chot = { status }` (dat.js:66), giữ ngoài như cũ. Cùng khuôn nhẹ hơn, có từ trước: `kq.man?.qr` (doc_noi.js:13) lấy từ cờ `ph.qr` máy chủ trả (dat.js:70), nên theo `tra.cach` luôn. Thêm một đột biến E1 vào dot_bien.py.
- cong_cu/khop/don_co_dinh.js:270-288 (donNoCu, D43) — TRUNG BÌNH · K4 / K1.
  Kế hoạch đã duyệt ghi rõ "D43 đọc GET /orders/:id, /hoa-don/:id bằng CÙNG bảng của đơn thường với trọng tài của D43" (ke_hoach.md:151-152, :230). Code vẫn nhặt tay `o.total`, `o.cash_amount`, `hd.tien?.tong` (:286). Hai câu trả lời này của D43 không qua danh sách trắng, nên trường mới ở đó không ai thấy.
  Mục "Lệch so với kế hoạch" (trang_thai.md:68-82) không ghi việc này. Câu nghiệm thu "tầng nhanh có … D43 không dòng chưa xếp / thiếu" (trang_thai.md:169-170) đúng một cách rỗng: D43 vốn không được quét thì làm gì có dòng.
- cong_cu/khop/don_co_dinh.js:236 — NHẸ · K1 / K4.
  Chú thích viết "trả lại đúng đơn đã ghi → cùng câu, không quét hai lần" là SAI. Lần chốt lặp trả `{ success, order: { id, code }, lap_lai: true }` (server/utils/giuCho.js:185-187), khác hẳn câu chốt đầy đủ. Nhánh `kia.status === 200` của D30 không qua bảng nào cả, trong khi kế hoạch hứa "qua bảng chốt" (ke_hoach.md:231). Cần một bảng riêng cho "chốt lặp lại" (lap_lai: cờ, order.id/code: mã), hoặc ghi CHƯA KIỂM.
  Với D31 (don_co_dinh.js:260) thì câu "cùng câu" đúng vì cùng `traDon` (donApp.js:342-348, :377), nhưng lần gửi thứ hai vẫn không được so số.
- cong_cu/khop/danh_sach_trang.js:212 `['phan_tram', VAO]` — NHẸ / TRUNG BÌNH · K1 / K3.
  % hạng do máy chủ suy ra (server/routes/hoaDon.js:160) và IN cho khách thấy ("Giảm hạng {hang} {phan_tram}%", client/src/utils/hoaDon.js:49, :231), không phải "đầu vào bộ kiểm tự gửi". Kế hoạch ghi: so với % hạng của dữ liệu mẫu nếu suy được, không thì bo + CHƯA KIỂM (ke_hoach.md:132). Thực tế không làm cái nào, và không có trong CHƯA KIỂM (trang_thai.md:190-195). Suy được từ HANG (dung.js).
  Cùng khuôn: `['tich_diem', VAO]` ở :96 là hệ số do máy chủ tính, có nhân đợt (orders.js:555, :814). `he_so_diem` (:210) và `he_so` (:325) là số khách thấy trên tờ in (nhãn "×1,5", client hoaDon.js:330-331), lý do "đầu vào" chưa đúng hẳn.
- cong_cu/khop/danh_sach_trang.js:253-255 — NHẸ · K3.
  Bản cũ bắt buộc số tiền của màn cảm ơn (`cachCamOn`, bắt buộc vô điều kiện — doc_noi.js cũ, xem `git diff 6a2063d^ HEAD -- cong_cu/khop/doc_noi.js`). Bản mới thành `tien_mat_thu?` / `chuyen_khoan?`. Với đơn trả đủ bằng tài khoản (mong 0), `cam_on.so_tien` biến mất thì im lặng. Các nơi khác mình đã so từng nơi bắt buộc cũ với mới: tương đương hoặc chặt hơn.
- viec/KHOP-TIEN-2/trang_thai.md:167-168 — NHẸ · K1. "11 trường C6 + 7 đột biến người soát = 20 đột biến máy chủ" sai số học. Thực tế: 7 của người soát + 9 của C6 (5 trường C6 trùng với 7 kia) + 4 đột biến THÊM = 20 (dot_bien.py:39-76).

NGHI NGỜ:
- Không có khoá chống đổi một trường ĐANG ĐỌC sang `bo(...)` (cũng là "gỡ khỏi phần so"). Chỉ W6 (discount) và 27 trường của W2 được canh. Ví dụ đổi `'order.balance_after': 'vi_sau_tk'` thành MA thì bài thử vẫn xanh; chỉ dot_bien bắt được, mà dot_bien không nằm trong npm test.
- danh_sach_trang.js:265 `tam_tinh_bc` lấy hiệu của `top_products`, mà truy vấn có LIMIT 10 và xếp theo total_quantity không có tiêu chí phụ (reports.js:70-84). Hôm nay chỉ khoảng 6 nhóm món (dung.js:8) nên an toàn. Danh mục > 10 nhóm (2b / 2c) sẽ đỏ oan hoặc "Thiếu số".
- Bằng chứng đỏ trên gốc chỉ là "chưa có file" (bang_chung_do.txt). Bằng chứng hành vi thật nằm ở 32 đột biến và W13. Mình chỉ chạy lại 4/32 và 0/103 hồi quy.
- `cho()` đặt trên một khối (`order.nap`, danh_sach_trang.js:159): khi khối có số, lá con báo "Trường chưa xếp" thay vì "chờ đợt sau". Vẫn HỎNG, chỉ sai câu.
- `hoan_ck: 0` viết cứng (don_co_dinh.js:151–152). Đơn huỷ trả chuyển khoản trong tương lai sẽ đỏ, nên lấy từ `tienHuy`.
- ke_hoach.md:197 xếp VS-K5-NULL-KHONG-LA-0 vào tầng nhanh ("đơn đầu ngày"). Bản làm là BAI2, chỉ thử ca tay (dot_bien.py:95-96). Không ghi ở mục Lệch.

NGHIỆM THU:    6/6 mục của phiếu có bằng chứng · mục thiếu: không có mục nghiệm thu nào thiếu; KHÔNG ĐẠT vì lỗi NẶNG E1 và mục kế hoạch D43 chưa làm
  1 trường giả ở từng nơi → HỎNG đúng câu: W1 ×27 (thu_KHOPTIEN2.js:97-102), W1b ×4, VS-THEM-TRUONG-MOI-JSON (22 mẫu) — có
  2 gỡ trường đang đọc → HỎNG: W2 ×27 (:114-122), BV-TRANG-TAT; W7 bắt khi xoá dòng bảng của trường có trong 9 đơn — có (trừ lỗ đổi sang bo, ghi ở NGHI NGỜ)
  3 C6 11 trường + 7 đột biến người soát + L4, mỗi cái đột biến BẮT có đối chứng: dot_bien.py:39-67, W3 (:125-132); mình chạy lại 4 cái → BẮT — có
  4 tầng nhanh chỉ đỏ ở lệch đã xếp: chạy lại ra 170 dòng, đếm thử khớp — có
  5 ca K5 không báo oan: W7 (:203-206), W5/K5 (:143, :188-193), tầng nhanh 0 dòng thiếu/chưa xếp — có (riêng câu về D43 là rỗng)
  6 `git diff` server/ client/src/ rỗng: rỗng so với 6a2063d^; so với origin/main chưa chạy được (đã ghi CHƯA KIỂM) — có
  Câu 6 (P1): không sửa client/src → không cần build. Câu 5 (đường tiền): không có route máy chủ nào đổi.
  Câu 8 (đơn giản): danh_sach_trang.js 485 dòng, sát ngưỡng ~500 (LUAT §3), đang gộp 27 bảng với bộ máy quét. 2b sẽ thêm bảng → nên tách bảng (vd `bang_noi.js`) khỏi bộ máy (`quet` / `cacLa` / `tim` / `hieu` / `laDoc` / `goDuong`). Mỗi phần tử của `luatTien` (:104-116) gọi `tuTo` một lần, chạy được nhưng khó đọc. Không thấy lan ra ngoài Phạm vi. Không có tính năng tiền mới nên không cần quy tắc đối soát.

CHƯA SOÁT ĐƯỢC: 28/32 đột biến 2a và cả 103 hồi quy (chỉ chạy 4); tầng đầy đủ --so 500 (không chạy lại, tin số 1074); so với origin/main và các nhánh song song (§9.3); 3 bài npm test cần git đủ lịch sử; nhánh "chốt lặp" lap_lai của D30 có thật sự xảy ra hay không (chỉ đọc code).

BÀI HỌC:
- KHOÁ: điều kiện "nơi phải có" không được lấy từ chính câu trả lời đang canh. Thêm đột biến E1 (/chot bỏ order → "Thiếu nơi · trả lời chốt") vào dot_bien.py. Rà mọi điều kiện của `batBuoc` theo đầu vào bộ kiểm (tra.cach, kh, kq.ma).
- KHOÁ: khoá việc đổi "đọc → bo": ca thử đếm số đường đang đọc của từng bảng, viết tay, so BẰNG (đổi thì phải sửa bài một cách có chủ ý); hoặc thêm đột biến cho vài trường tiền then chốt.
- NGUYÊN TẮC (K1 / K3): lý do "bỏ có chủ ý" là một khẳng định. "Đầu vào bộ kiểm" chỉ dùng khi bộ kiểm TỰ GỬI giá trị đó; số máy chủ suy ra mà khách thấy trên tờ in (%, hệ số) thì phải so, hoặc ghi CHƯA KIỂM.
- NGUYÊN TẮC (K1): chú thích "cùng câu, không quét hai lần" phải dẫn được file:dòng của câu trả lời lần hai (giuCho.js:187 cho thấy khác câu).
- Quy trình (đề xuất cho chat): từ nay npm test sẽ đỏ với MỌI trường mới máy chủ thêm vào câu trả lời của 9 đơn W7. Phiếu sau nào đổi câu trả lời orders / hoá đơn / App cần có `cong_cu/khop/danh_sach_trang.js` trong Phạm vi, không thì sẽ dừng hỏi. Nên ghi vào CLAUDE.md §8 hoặc CHECKLIST.
```

## Vòng sửa 1 (theo soát lần 1)
| Lỗi soát nêu | Sửa | Khoá |
|---|---|---|
| NẶNG — nơi "trả lời chốt" / "tạo đơn thẳng" chỉ bắt buộc khi câu chốt CÓ `order` (xét bằng chính dữ liệu đang canh) | `doc_noi.js` `coChot(kq)`: bắt buộc theo cách trả bộ kiểm TỰ chọn (`kq.thang` hoặc `kq.man.cach` ∈ tien_mat / tai_khoan / ck_tay); đọc cũng theo cùng vị từ (một vị từ cho "phải có" và "đọc" — K4). "Màn khách đang thu" bắt buộc theo `cach === 'payos'` (QR chỉ phiên payos — `server/utils/giuCho.js` `if (cach === 'payos')` tạo `qr`), bỏ cờ `ph.qr` máy chủ trả (`dat.js`) | W14 × 6 (5 ca đỏ trên 4b3037f) · `VS-CHOT-BO-ORDER` (đúng thí nghiệm E1: /chot trả `{ success }` → "✗ D03 quầy · Thiếu số · trả lời chốt: …") · `BV-BAT-BUOC-THEO-ORDER` (đưa lại vị từ cũ → W14 đỏ) |
| TRUNG BÌNH — D43 nhặt tay `o.total`, `cash_amount`, `hd.tien.tong` | `don_co_dinh.js` `donNoCu`: đơn + hoá đơn quét bằng CÙNG bảng của đơn thường, mong = `S.mong(tt, ngu)` (trọng tài cách 'ck' chỉ để có tổng không làm tròn — pay-debt thu đúng số nợ; ghi đè tien_mat_thu = tổng, chuyen_khoan = 0); điểm lúc ghi nợ thành đại lượng riêng `diem_ghi_no` (so.js) để không chồng `diem` của đơn | `VS-D43-NO-CON-LAI` (thu nợ để lại nợ 1.000đ → "✗ D43 quầy · Còn nợ · … đơn đã ghi 1.000đ"; bản nhặt tay cũ không đọc `debt_amount`). D43 tầng nhanh: 0 dòng |
| NHẸ — D30 nhánh `kia.status === 200` (chốt lặp) không qua bảng nào; chú thích "cùng câu" sai | bảng mới **"trả lời chốt lặp lại"** (`CHOT_LAP`: `lap_lai` cờ, `order.id` / `order.code` mã — `server/utils/giuCho.js` `chotPhien` lapLai) + D30 so `kia.order.id` = đơn vừa ghi; sửa chú thích. D31 giữ (cùng `traDon`, đúng như soát nói). | W1 / W2 / W8 thêm nơi thứ 28. Đo thật: D30 trong giả lập LUÔN ra nhánh 409 `PHIEN_DA_CHOT` (in tạm `kia` rồi gỡ: "kia 409 PHIEN_DA_CHOT lap_lai=false") → nhánh chốt lặp CHƯA KIỂM bằng chạy thật |
| NHẸ/TB — `phan_tram`, `tich_diem`, `he_so_diem` xếp "đầu vào bộ kiểm" sai lý do; `he_so` (mã bill) cũng vậy | lý do mới `bo('máy chủ suy, chưa so (CHƯA KIỂM)')` = `SUY` cho ba trường máy chủ suy (ghi CHƯA KIỂM); `he_so` mã bill SO thật với hệ số bộ kiểm tự cài (`he_so_ma` = `HE_SO_MA_BILL`) | `VS-MA-BILL-HE-SO` (nhapMaBill.js `he_so` + 1 → "✗ D38 quầy mã bill · Hệ số nhân điểm mã bill (lần đầu) · trả lời nhập mã bill 4 · trọng tài 3") |
| NHẸ — số tiền màn cảm ơn từ "bắt buộc" (bản cũ `cachCamOn`) thành `?` | `tien_mat_thu?tra_tm` / `chuyen_khoan?tra_ck` — bắt buộc theo cách trả bộ kiểm tự chọn kể cả khi 0; `tra_tm` / `tra_ck` là điều kiện trong `DK` (so.js), từ `ngu.cach_man` (chay.js thêm `cach_man`) | `VS-CAM-ON-BO-SO-TIEN-0` (manKhach.js bỏ `so_tien` khi 0 → "✗ D07 quầy · Thiếu số · màn khách cảm ơn: Tiền mặt thu") |
| NHẸ — câu "11 + 7 = 20" sai số học | sửa câu ở mục Nghiệm thu | — |
| NGHI NGỜ — không khoá "đọc → bỏ" | W15: số phép so của từng nơi viết tay, so BẰNG | `VS-DOC-THANH-BO` (ví dụ của soát: `balance_after` → MA → "✗ W15 … trả lời chốt: 21 ≠ 22") |
| NGHI NGỜ — `hoan_ck: 0` viết cứng | giữ 0, sửa chú thích: trọng tài `tienHuy` (trong_tai.js) không có nhánh hoàn CK — lấy "từ tienHuy" sẽ là số bịa; huỷ trả CK cần nhánh trọng tài riêng (2c) | CHƯA KIỂM |
| NGHI NGỜ — `top_products` LIMIT 10 không tiêu chí phụ | không đổi (6 nhóm món hôm nay) | Phát hiện F6 |
| NGHI NGỜ — `cho()` trên khối (`order.nap`) báo "chưa xếp" thay "chờ đợt sau" | không đổi (vẫn HỎNG, chỉ khác câu) | ghi lại cho 2c (khi `nap` thành đọc) |
| NGHI NGỜ — `VS-K5-NULL-KHONG-LA-0` kế hoạch xếp tầng nhanh, làm ở BAI2 | lệch kế hoạch — ghi ở đây: làm bằng ca tay `hieu(null, …)` ở BAI2; tầng nhanh chưa có đơn "đầu ngày" tất định → CHƯA KIỂM bằng chạy thật | — |

Kết quả sau vòng sửa 1: `thu_KHOPTIEN2.js` **101 đạt · 0 hỏng** (SỐ CA 101); `thu_KHOPTIEN1.js` 106 / 0; tầng nhanh **45 đơn · 15748 phép · 170 dòng** (cùng
170 dòng đã xếp, thêm 67 phép); tầng đầy đủ **500 đơn · 152344 phép · 1074 dòng** — so nhóm với trước vòng sửa: KHÔNG nhóm nào đổi; đột biến 2a **38 · BẮT 38
· SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng BAI2 101/0, NHANH 170); hồi quy 103 đột biến KHOP-TIEN-1 **BẮT 102 · SỐNG 0 · LẠC 0 · chiều ngược ĐÚNG 1**
(đối chứng BAI1 106/0, NHANH 170, DAY 1074).

### Phát hiện (thêm)
- **F6 — `top_products` của báo cáo ngày LIMIT 10, xếp theo `total_quantity` không tiêu chí phụ** (`server/routes/reports.js`, theo soát lần 1): hiệu "theo món"
  của bộ kiểm (`tam_tinh_bc`) đúng khi ≤ 10 nhóm món (giả lập 6). Danh mục > 10 nhóm (2b / 2c) sẽ đỏ oan / "Thiếu số" — 2b phải đổi cách đọc hoặc thêm tiêu chí phụ.
- **F7 — D30 trong giả lập không bao giờ ra nhánh chốt lặp** (`lap_lai`): móc `truocTx` cho lần chốt thứ hai chạy chồng khi phiên còn `cho` → 409. Nhánh
  KET-NOI-1 B2 chỉ được thử bằng ca bảng (W1 / W2), chưa có đơn chạy thật — đề xuất 2b thêm một đơn "gửi lại lệnh chốt sau khi đã ghi".
