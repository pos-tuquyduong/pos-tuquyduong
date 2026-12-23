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
- `cong_cu/khop/danh_sach_trang.js` (MỚI) + `cong_cu/khop/bang_noi.js` (MỚI, tách ở vòng sửa 2 — bảng riêng, bộ máy riêng): 29 nơi / 28 bảng (mỗi bảng xếp MỌI lá: đại lượng / `ham` / `bo(lý do có tên)` / `cho('2b'|'2c')` / `sang(nơi)`),
  bộ máy quét (`quet`, đường `a.b` · `a[]` · `a[loai=x]` · `a[don]`), `kiemBang` lúc nạp (đại lượng / điều kiện lạ, hai đường một đại lượng → NÉM),
  `khai` (sinh khai báo bắt buộc từ bảng), `goDuong`, `laDoc`, `hieu` (null = 0, mảng theo khoá), `phanTu` (ghép cột theo PHẦN TỬ). `soTien` / `tuTo` /
  `diemTo` dời từ `doc_noi.js` sang (doc_noi xuất lại — bài KHOP-TIEN-1 không đổi).
- `so.js`: 40 đại lượng mới (hai trường cùng nghĩa = hai tên), `DK = ['co_kh', 'tra_tm', 'tra_ck']`, vị từ chung `laTraTm`, `canCo` NÉM khi tên / điều kiện lạ (**L4**), `mong(tt, giao, ngu)` — `ngu` =
  đầu vào bộ kiểm có TRƯỚC đơn (ảnh chụp trước, mã tự cài), vắng thì như cũ; `soMong` in thêm `_hong` của danh sách trắng.
- `doc_noi.js`: `docDon` quét CÂU TRẢ LỜI THÔ của mọi nơi (không còn nhặt tay từng số), `batBuoc` sinh từ bảng; `docNoi` / `tronNoi` cho thao tác sau bán.
- `dat.js`: giữ nguyên câu trả lời (không ghi `khach_dua` vào câu chốt), trả thêm `thang`, `tra_loi.phien`, màn khách nguyên vẹn.
- `chay.js`: dựng `ngu` từ ảnh chụp trước, `--tho <thư mục>` ghi câu trả lời thô (cho W10).
- `don_co_dinh.js`: thao tác sau bán / đơn tự chạy quét câu trả lời của chính thao tác bằng bảng (huỷ, hoàn, đổi cách trả + đơn sau đổi, nhập mã bill,
  thu nợ, hai người chốt → "trả lời chốt" + "bị từ chối", hai lần gửi App → "đặt đơn App" + "bị từ chối"); thêm **D25b** (App trả đủ bằng ví có quà) và
  **D10b** (vãng lai + đợt — giá đợt không bị giá hạng che).
- `cong_cu/thu_KHOPTIEN2.js` (MỚI, 108 ca), `kiem_tra_truoc_khi_giao.js` (+1 dòng đăng ký, MT_SACH), `viec/KHOP-TIEN-2/dot_bien.py` (MỚI, 43 + hồi quy 103).
  (Số ở mục này là bản cuối — sau vòng sửa 2; số từng vòng ở bảng vòng sửa.)

### Lệch so với kế hoạch (đều trong Phạm vi, ghi để chat soát đối chiếu)
- **27 nơi, không 25 (bản cuối 29: + "trả lời chốt lặp lại" vòng sửa 1, + "đặt đơn App (gửi lại)" vòng sửa 2):** giữ "món trong App" (bài KHOP-TIEN-1 K9 đòi tên này), tách "dòng đơn báo cáo" khỏi "báo cáo ngày" (cùng tên cột `total` với nghĩa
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
- **`phan_tram` (% hạng trên hoá đơn) để `SUY` + CHƯA KIỂM, không so** (kế hoạch: "so nếu suy được"): số này suy được, nhưng chỉ bằng cách CHÉP công thức
  làm tròn theo dòng của máy chủ (`server/routes/hoaDon.js` `phanTramDong` — `Math.round((nền − giá hạng) × 100 / nền)`, chỉ dòng ly, mọi dòng cùng % mới in);
  % hạng cài trong dữ liệu mẫu không phải số mong độc lập vì làm tròn từng dòng có thể lệch 1 % (chú thích TOPPING-1 ở cùng chỗ). Trọng tài chép công thức không
  bắt được lỗi công thức (KHUON_LOI bổ sung 11.11) → theo Q3: bỏ có chủ ý, CHƯA KIỂM (soát lần 2 nêu thiếu dòng này).
- **D31 lần gửi thứ hai:** vòng sửa 1 ghi "D31 giữ (… đúng như soát nói)" là chép SAI ý soát lần 1 (soát nói lần gửi hai KHÔNG được so số). Vòng sửa 2
  làm đúng kế hoạch ("D31 tương tự D30"): lần gửi hai trả 200 (cùng `traDon`, `server/utils/donApp.js` — đo: cả hai lần 200) quét bằng bảng đặt đơn App
  dưới nơi riêng "đặt đơn App (gửi lại)", cùng số mong.
- **Tách `bang_noi.js`** (vòng sửa 2, LUAT §3 — file sát 500 dòng): bảng (dữ liệu) và bộ máy quét hai file; xuất khẩu `danh_sach_trang.js` giữ tên.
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

Kết quả 2a lượt đầu: 32 đột biến · BẮT 32 (đối chứng BAI2 92/0). **Bản cuối (thêm 6 đột biến vòng sửa 1 + 5 vòng sửa 2 — tên ở hai bảng vòng sửa): 43 đột biến ·
BẮT 43 · SỐNG 0 · HỎNG 0 · LẠC 0**; đối chứng BAI2 108/0, NHANH 170 dòng (bản chưa đột biến xanh trên nền).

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
- Ngân sách kế hoạch ~1.000 dòng — bản cuối: `bang_noi.js` 340 + `danh_sach_trang.js` 161 + `thu_KHOPTIEN2.js` 283 + `dot_bien.py` 257 + sửa khung
  (5 file cũ +184 / −171) ≈ 1.250 — vượt ~25 % vì W13 / `phanTu`, D10b / D25b, hồi quy đổi mẫu và hai vòng sửa (W14, W15, D43, D30 / D31 qua bảng).
  Không có code chết (`m.he_so_ma` chết đã bỏ ở vòng sửa 2); `soTien` / `tuTo` / `diemTo` dời (không chép).
- Bản cuối (vòng sửa 2): `npm test -- --day-du` chạy lại — kết quả ở mục Vòng sửa 2.

## Nghiệm thu — đếm từng mục
(Số bản cuối, sau vòng sửa 2.)
1. **Trường số giả ở từng nơi → HỎNG đúng câu:** W1 × 29 (mỗi nơi một ca, so ĐÚNG câu "Trường chưa xếp · <nơi>: x_moi (danh_sach_trang.js)") + W1b × 4
   (trong mảng) + W12 (đi trọn tới dòng ✗ in ra) + máy chủ thật `VS-THEM-TRUONG-MOI-JSON` (22 nơi JSON, 22 mẫu) / `VS-THEM-KHOA-TO-IN` /
   `VS-THEM-COT-CAY-TO-IN` / `VS-THEM-LOAI-THANH-TOAN` — BẮT.
   **Gỡ trường đang đọc → HỎNG:** W2 × 29 + `BV-TRANG-TAT` + W10 (khai mà không so) + `VS-TRANG-HAM-BO-TRUONG` — BẮT; đổi "đọc → bỏ" hay "bắt buộc → ?":
   W15 (số phép so / bắt buộc / có điều kiện từng nơi viết tay) + `VS-DOC-THANH-BO`, `VS-BAT-BUOC-THANH-HOI` — BẮT.
2. **Mỗi dòng C2 của 2a có đơn + nơi đọc + đột biến BẮT, có đối chứng:** bảng "Chỗ vá → đột biến" trên — 20 đột biến máy chủ
   = 16 đột biến đổi SỐ (7 người soát dựng và các trường C6 — hai tập có trùng; mỗi trường trong 11 trường C6 có ít nhất một đột biến ở bảng trên)
   + 4 đột biến THÊM trường, BẮT 20 (câu "11 + 7 = 20" cũ sai số học — sửa theo soát lần 1); cả bộ 2a **43 · BẮT 43**; đối chứng BAI2 108/0, NHANH 170 dòng nền. L4: W3 + `VS-KHAI-BAO-TEN-LA`. **Tầng nhanh chỉ đỏ ở lệch thật đã xếp:** 170 dòng, đủ 90 dòng mới xếp
   (mục "Tầng nhanh / đầy đủ"); W7 → 0 dòng "Trường chưa xếp / Chưa khai báo / Thiếu số / Thiếu nơi" trên 9 đơn. **K5 không báo oan:** W7 + `VS-K5-…` ×2 +
   tầng nhanh có D01 / D03 / D12–D16 / D20 / D30 / D31 / D34 / D40 / D42 / D43 không dòng "chưa xếp / thiếu".
3. **`git diff … -- server/ client/src/` rỗng:** `git diff HEAD -- server/ client/src/ tu_chay/` rỗng; HEAD gốc b7e5a4f (người gác không cho `git fetch
   origin main` — so với `origin/main` ở cổng PR).
- Hồi quy: `thu_KHOPTIEN1.js` 106 / 0 không đổi dòng nào; 103 đột biến KHOP-TIEN-1: BẮT 102 + chiều ngược ĐÚNG 1.

## Báo cáo 7 mục
(Bản cuối — sau vòng sửa 2. Bản vòng 0 đã thay; lịch sử ở các mục soát / vòng sửa bên dưới.)
```
VIỆC:        KHOP-TIEN-2 (đợt 2a) — danh sách trắng cho mọi nơi đọc tiền + 11 trường C6 + 7 đột biến người soát + L4
ĐÃ SỬA:      cong_cu/khop/bang_noi.js (MỚI) — 28 bảng cho 29 nơi (mỗi lá: so trọng tài / ham / bo(lý do có tên) / cho(đợt) / sang)
             cong_cu/khop/danh_sach_trang.js (MỚI) — bộ máy quét: quet, kiemBang, khai, goDuong, laDoc, hieu
             cong_cu/khop/so.js — 40 đại lượng mới, DK co_kh / tra_tm / tra_ck, laTraTm (một vị từ), canCo NÉM tên lạ (L4), mong(tt, giao, ngu), soMong in _hong
             cong_cu/khop/doc_noi.js — docDon quét câu trả lời THÔ; batBuoc theo đầu vào bộ kiểm (coChot), không theo câu trả lời đang canh
             cong_cu/khop/dat.js, chay.js — giữ câu trả lời nguyên vẹn, ngu (có cach_man), --tho
             cong_cu/khop/don_co_dinh.js — thao tác sau bán quét bằng bảng; D43 qua bảng; D30 chốt lặp; D31 gửi lại qua bảng; thêm D10b, D25b
             cong_cu/thu_KHOPTIEN2.js (MỚI, 108 ca) · kiem_tra_truoc_khi_giao.js (+1 dòng đăng ký) · viec/KHOP-TIEN-2/dot_bien.py (MỚI, 43 + hồi quy 103)
BÀI THỬ:     thu_KHOPTIEN2.js trên gốc b7e5a4f → ĐỎ "chưa có cong_cu/khop/danh_sach_trang.js" (0 đạt · 1 hỏng); trên 4b3037f → W14 đỏ 5 ca; trên 36fa434 →
             W8 đỏ + sập nơi lạ "đặt đơn App (gửi lại)"; W13 / W15 / W9 mới đỏ tất định bằng đột biến; bản cuối → 108 đạt · 0 hỏng.
             Đột biến 2a 43 · BẮT 43 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng BAI2 108/0, NHANH 170). Hồi quy: 103 đột biến KHOP-TIEN-1 BẮT 102 · SỐNG 0 · HỎNG 0 · LẠC 0 · chiều ngược ĐÚNG 1 (đối chứng BAI1 106/0, NHANH 170, DAY 1074).
             Tầng nhanh 45 đơn · 15754 phép · 170 dòng (đều đã xếp); tầng đầy đủ 500 đơn · 152344 phép · 1074 dòng (đối chứng DAY, nhóm như gốc + nhóm mới đã xếp).
ĐÃ RÀ K4:    ba nơi điểm trước / hiện có (hoá đơn JSON, tờ in, bill App) — ba bảng, ba cặp đột biến; dot[] ở 3 cửa; danh sách / chi tiết App hai bảng;
             cùng tên khác nghĩa (discount_amount chốt ≠ đơn ghi; total đơn ≠ total báo cáo) — bảng riêng; ghép cột theo thứ tự ×10 → phanTu hết;
             điều kiện "nơi phải có" ×4 (giỏ, phiên, chốt / thẳng, màn đang thu) theo đầu vào bộ kiểm (soát lần 1); vế tiền mặt VÀ vế CK của màn cảm ơn
             (soát lần 2); lần thứ hai của D30 và D31 đều qua bảng; vị từ "cách trả tiền mặt" 3 chỗ → một (laTraTm / CACH_TM).
             Vùng ảnh hưởng: chỉ cong_cu/khop/** + bài mới + 1 dòng đăng ký; KHÔNG đổi server/, client/, tu_chay/, gia_lap (git diff 6a2063d^ HEAD rỗng);
             xuất khẩu doc_noi / danh_sach_trang giữ tên; thu_KHOPTIEN1.js không đổi một dòng (106 / 0).
CHƯA KIỂM:   (1) số tiền trong chuỗi QR (bo 'mã / khoá') và số "còn X" ở màn xong (client soDuSauDon) — 2b;
             (2) 20 trường cho('2b'|'2c'): in lại, đơn sàn, giảm quán kênh sàn, hoàn tiền, gói, nạp ví, nạp trong đơn, giá kênh — chỉ canh "phải 0", chưa so;
             (3) Q3: tien_hang_diem, signup_unit_price, dot_unit_price — không có số mong độc lập;
             (4) ba trường máy chủ SUY khách thấy: phan_tram (% hạng hoá đơn), items[].tich_diem, hoa_don.mon[].he_so_diem — bo SUY, chưa so;
             (5) nhánh chốt lặp lap_lai của D30 không bao giờ chạy thật trong giả lập (luôn 409 PHIEN_DA_CHOT, F7) — chỉ ca bảng W1 / W2;
             (6) huỷ đơn trả CK: hoan_ck = 0 vì trọng tài tienHuy không có nhánh CK — chưa có đơn / trọng tài (2c);
             (7) VS-K5-NULL-KHONG-LA-0 chỉ thử bằng ca tay hieu(null, …) ở BAI2 — chưa có đơn "đầu ngày" tất định ở tầng nhanh;
             (8) top_products LIMIT 10 không tiêu chí phụ (F6) — đúng khi ≤ 10 nhóm món (giả lập 6);
             (9) tronNoi: nơi dựng bằng bảng chỉ bắt buộc khi có câu trả lời — hôm nay ctx.goi luôn trả object có status (soát lần 2 NGHI NGỜ), đổi hàm gọi phải rà lại;
             (10) số cộng dồn sau bán (huỷ / hoàn / đổi cách) vẫn chọn tay — 2c; (11) trọng tài C1 / C5 / giảm hạng từng ly GIỮ như cũ → dòng P15 / P17 vẫn đỏ;
             (12) tầng đầy đủ chỉ một hạt (7, 500 đơn); (13) nhánh song song §9.3 không đọc được (người gác chặn ls-remote / gh);
             (14) 3 bài npm test cần git đủ lịch sử — đỏ ở kho nông; (15) so với origin/main không chạy được (người gác chặn fetch main) — so với 6a2063d^.
             (16) cổng `cong.js chay`: lượt `npm test` trong cổng ra FAIL 4 (chạy riêng và lượt --day-du ra 3) — bài thứ tư không lặp lại, chưa biết bài nào.
GIT:         (điền ở dưới sau commit cuối — xem dòng GIT cuối mục Vòng sửa 2)
BÀI HỌC:     KHOÁ 5 · NGUYÊN TẮC 3 · BỎ 3 — chi tiết ở ## Bài học
```

## Bài học
- **KHOÁ 1 — ghép cột theo phần tử (W13 + `VS-GHEP-THEO-THU-TU`):** mình ghép các cột của cùng dòng món theo thứ tự lá, trong khi câu chốt BỎ khoá vắng
  ở dòng không giảm → tầng đầy đủ đỏ oan 8 đơn. Đã khoá trong Phạm vi (đỏ trước, đột biến đưa đúng lỗi cũ trở lại).
- **KHOÁ 2 — W10 "khai là đọc mà không ảnh hưởng số":** W10 đã bắt 4 chỗ của chính mình (phép điều kiện `change_amount` / `tra_lai` / `khach_dua`,
  `dot_unit_price` bị giá hạng che, chuỗi `signup_loi` / tiền thừa chỉ đổi chữ số đầu). Đã là bài thử trong Phạm vi.
- **NGUYÊN TẮC — đổi lớp đọc thì chạy TẦNG ĐẦY ĐỦ trước khi chạy đột biến:** tầng nhanh 45 đơn không có đơn nào có dòng món "không giảm đứng trước dòng
  có giảm" ở câu chốt; chỉ 500 đơn ngẫu nhiên mới lộ. Đề xuất (ngoài Phạm vi, chat duyệt): thêm vào K3 của `KHUON_LOI.md` — "Đã gây: KHOP-TIEN-2a S042 /
  Dấu hiệu: đổi cách đọc dữ liệu mảng / Chặn: chạy tầng đầy đủ + so nhóm với gốc trước khi chạy đột biến; nhóm cũ thêm đơn = lỗi của mình".
- **KHOÁ 3 — nơi phải có theo ĐẦU VÀO bộ kiểm** (soát lần 1, lỗi NẶNG): W14 + `BV-BAT-BUOC-THEO-ORDER` — đã làm trong Phạm vi.
- **KHOÁ 4 — phép điều kiện nhiều vế: ca tính tay cho TỪNG giá trị đầu vào + đột biến máy chủ cho TỪNG vế** (soát lần 2: vế CK tắt được bằng một dòng,
  M1 + M8 SỐNG): W9 × 5 + `VS-CAM-ON-BO-SO-TIEN-CK` / `VS-TRA-CK-LUON-0` / `VS-TRA-TM-LUON-0` — đã làm.
- **KHOÁ 5 — "bỏ bắt buộc" cũng là gỡ khỏi phần so:** W15 so BẰNG ba số mỗi nơi (phép so / bắt buộc / có điều kiện) + `VS-DOC-THANH-BO`,
  `VS-BAT-BUOC-THANH-HOI` — đã làm. Đề xuất ngoài Phạm vi (chat duyệt): phép cổng so dòng `SỐ CA` của `bang_chung_do.txt` với số ca ở báo cáo 7 mục.
- **NGUYÊN TẮC 2 (K1 — lặp dù đã có ở bổ sung 11.11):** sau MỖI vòng sửa, grep `trang_thai.md` + chú thích đăng ký tìm mọi con số cũ (số ca, số nơi,
  số đột biến, mã commit) và chép mọi "CHƯA KIỂM" của bảng vòng sửa vào mục CHƯA KIỂM của báo cáo 7 mục. Ví dụ thật: vòng sửa 1 để "92 ca / 27 nơi /
  32 đột biến" trong báo cáo khi thật là 101 / 28 / 38. Cách bịt bằng khoá: chú thích không viết số đếm được (đã bỏ "27 nơi" ở dòng đăng ký).
- **NGUYÊN TẮC 3 (K1):** trả lời từng lỗi của người soát thì chép NGUYÊN câu của người soát rồi mới ghi "giữ" — vòng sửa 1 ghi "D31 giữ (đúng như soát
  nói)" trong khi soát nêu một lỗ (lần gửi hai không so số). Đề xuất vào `KHUON_LOI.md` K1 (ngoài Phạm vi).
- Đề xuất quy trình (soát lần 1, ngoài Phạm vi): phiếu sau nào đổi câu trả lời orders / hoá đơn / App phải có `cong_cu/khop/bang_noi.js` trong Phạm vi —
  npm test sẽ đỏ với mọi trường mới ở 9 đơn W7.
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

## Soát độc lập — lần 2 (HEAD 36fa434, nguyên văn)
```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. viec/KHOP-TIEN-2/trang_thai.md:54, :66, :144, :163, :166, :176-199 — TRUNG BÌNH · K1 (bổ sung 11.11: "sau mỗi vòng sửa cập nhật lại MỌI số")
   · E6 (CHƯA KIỂM). Không đụng tiền / điểm / ví / bảo mật.
   - Báo cáo 7 mục, mục "Đã làm" và "Nghiệm thu — đếm từng mục" vẫn ghi số trước vòng sửa: "92 ca" (thật 101), "27 bảng nơi" / "W1 × 27" / "W2 × 27"
     (thật 28), "32 đột biến · BẮT 32" (thật 38), GIT a6b729f / 2554672 (HEAD là 36fa434).
   - Mục CHƯA KIỂM của báo cáo (:191-196) thiếu các điều chính vòng sửa 1 đã nhận là chưa kiểm:
     (a) 3 trường SUY — phan_tram, tich_diem, he_so_diem (danh_sach_trang.js:84, :99, :213, :215);
     (b) nhánh chốt lặp `lap_lai` không bao giờ chạy thật (F7, trang_thai.md:268, :286);
     (c) hoan_ck huỷ đơn trả CK (don_co_dinh.js:151);
     (d) VS-K5-NULL-KHONG-LA-0 chỉ thử bằng ca tay.
     CLAUDE.md §7: thiếu CHƯA KIỂM là báo cáo không đạt.
   - Cùng khuôn (K1 TU-CHAY-6, chú thích cũng là khẳng định): kiem_tra_truoc_khi_giao.js:1147 chú thích vẫn ghi "27 nơi", thật là 28.

2. cong_cu/khop/so.js:53 + danh_sach_trang.js:259 — NHẸ/TB · K3 (VI-ME-1: "chặn phải có đột biến cho TỪNG vế kiểm"). Bộ kiểm tiền, không phải code tiền máy chủ.
   - Phép mới "số tiền màn cảm ơn bắt buộc theo cách trả" chỉ khoá vế tiền mặt (VS-CAM-ON-BO-SO-TIEN-0). Vế CK ('chuyen_khoan?tra_ck') không có khoá.
   - Mình đo trên bản sao tạm (file nháp /tmp/claude-0/s/070141673888/scratchpad/soat2_thu.py):
     · M8 `m.tra_ck = 0;` → BAI2 SỐNG.
     · M1 (manKhach.js bỏ so_tien ở phiên CK) → BẮT "D05 quầy · Thiếu số · màn khách cảm ơn: Chuyển khoản".
     · M1 + M8 cùng lúc → tầng nhanh SỐNG. Tức là chỉ một dòng sửa ở so.js là tắt im lặng phép này.
     · W9 không có ca tính tay nào cho tra_tm / tra_ck.
   - Sửa:
     · thêm ca W9 viết tay: cach_man tien_mat / tai_khoan → (1,0); ck_tay / payos → (0,1); vắng → (0,0);
     · thêm M1 vào dot_bien.py làm đột biến vế CK.

3. cong_cu/thu_KHOPTIEN2.js:185-190 (W15) — NHẸ · K3.
   - W15 chỉ đếm số phép so mỗi nơi. Đổi một trường đang bắt buộc sang "?" (bỏ bắt buộc khi mong 0) thì không bị bắt.
   - Đã đo: M7 `['balance_after', 'vi_sau_tk?']` → BAI2 SỐNG.
   - Sửa: W15 so BẰNG thêm số đại lượng không có "?" của từng nơi (viết tay), hoặc so cả danh sách khai.

4. cong_cu/khop/don_co_dinh.js:263-267 (D31) — NHẸ · K4 / K1.
   - Lần gửi thứ hai trả 200 (trung, cùng traDon — donApp.js:364, :377) thì `kia.status === 200 ? []` → không quét bảng nào, không so số.
   - Kế hoạch đã duyệt hứa "D30 … trả đơn đã ghi (qua bảng chốt) …; D31 tương tự" (ke_hoach.md mục 7, luồng K5).
   - Lần 1 đã nêu "lần gửi thứ hai vẫn không được so số". Vòng sửa ghi "D31 giữ (… đúng như soát nói)" (trang_thai.md:268), tức là chép sai ý soát.
   - Việc này không có ở "Lệch so với kế hoạch", cũng không có ở CHƯA KIỂM.
   - Sửa: quét `kia` bằng bảng DAT_APP dưới một tên nơi riêng (vd "đặt đơn App (gửi lại)"), hoặc ghi CHƯA KIỂM.

5. danh_sach_trang.js:255 (laTm) ↔ so.js:52-53 (tra_tm / tra_ck); chay.js:100 ↔ doc_noi.js:69; so.js:54 — NHẸ · C15 / K4 ("MỘT vị từ").
   - Vị từ "cách trả tiền mặt hay CK" viết hai lần ở hai file; CACH_CO_CHOT (doc_noi.js:11) là danh sách cách thứ ba.
   - `cach_man` được gán hai lần (chay.js:100 và doc_noi.js:69).
   - `m.he_so_ma` ở mong() (so.js:54) không đường nào dùng: chỉ nhapMaBill đọc, mà nó tự đặt he_so_ma (don_co_dinh.js:208) → code chết (LUAT §3).
   - Chú thích cũ:
     · so.js:31 ghi "điều kiện … co_kh", thiếu tra_tm / tra_ck;
     · so.js:37-38 tả ngu, thiếu cach_man.

6. danh_sach_trang.js — NHẸ · LUAT §3. File 492 dòng, sát ngưỡng ~500. Lần 1 đã đề nghị tách 28 bảng khỏi bộ máy quét; vòng sửa thêm dòng mà không tách.

7. danh_sach_trang.js:215 `phan_tram: SUY` — NHẸ · K1.
   - Số này suy được từ dữ liệu mẫu: % từng dòng ở dongTrongTai (don_co_dinh.js, `h`) + luật "mọi dòng cùng % thì in, khác thì null" (server/routes/hoaDon.js:133).
   - Kế hoạch ghi "so nếu suy được, không thì bo + CHƯA KIỂM" (ke_hoach.md mục 4). Chọn SUY là lệch kế hoạch, chưa ghi ở mục "Lệch".

LỖI LẦN 1 — kiểm từng cái:
- NẶNG (nơi chốt bắt buộc theo chính dữ liệu đang canh): ĐÃ SỬA ĐÚNG.
  · doc_noi.js:14 `coChot = kq.thang || CACH_CO_CHOT.includes(kq.man?.cach)`.
  · kq.man.cach = tra.cach do bộ kiểm tự chọn (dat.js:70); kq.thang do bộ kiểm đặt (dat.js:44).
  · Một vị từ cho cả "phải có" (:19) lẫn "đọc" (:74). "Màn khách đang thu" theo cach === 'payos' (:18), khớp server/utils/giuCho.js:159.
  · Chạy lại: VS-CHOT-BO-ORDER BẮT ("D03 quầy · Thiếu số · trả lời chốt"); BV-BAT-BUOC-THEO-ORDER BẮT (W14).
  · Mình thêm M2 (xác nhận tay trả { success }, thanh-toan.js:153) → BẮT "D05 quầy · Thiếu số · trả lời chốt" — lối CK tay cũng kín.
  · Rà các điều kiện còn lại của batBuoc: kq.tinh và kq.phien lấy từ máy chủ, nhưng thiếu thì dat.js sập trước (ph.id) → ồn, không im.
- D43 đọc bằng bảng: ĐÃ SỬA (don_co_dinh.js:287-294); VS-D43-NO-CON-LAI BẮT.
- D30 chốt lặp: có bảng CHOT_LAP (danh_sach_trang.js:336) + so order.id (don_co_dinh.js:243). Chạy thật không tới nhánh này (F7). D31 chưa làm (lỗi 4).
- SUY / he_so_ma: đã sửa. VS-MA-BILL-HE-SO BẮT. Ghi CHƯA KIỂM của báo cáo còn thiếu (lỗi 1).
- Màn cảm ơn: vế tiền mặt đã khoá (VS-CAM-ON-BO-SO-TIEN-0 BẮT); vế CK hở (lỗi 2).
- Câu "11 + 7" đã sửa (trang_thai.md:168-169).

NGHI NGỜ:
- tronNoi (doc_noi.js:43-46): nơi dựng bằng bảng chỉ bắt buộc khi docNoi có câu trả lời → raw null thì im. Hôm nay vô hại vì ctx.goi luôn trả object có status (cong_cu/gia_lap/chay.js:252-259). Đổi hàm gọi thì thành đúng khuôn lỗi NẶNG cũ.
- Nhánh 200 "trung" của D31 có xảy ra trong giả lập không (hai yêu cầu song song, donApp.js:358-364 / :402): mình chỉ đọc code, chưa đo.
- 'tra_lai?', 'lam_tron?' và các trường "?" khác: máy chủ bỏ trường khi mong 0 thì im lặng. Đó là thiết kế K5 có chủ ý, nhưng hiện không có khoá chống đổi bắt buộc → "?" (lỗi 3).

NGHIỆM THU:    6/6 mục có bằng chứng (A2 có lỗ M7) · mục thiếu: không có
  A1 trường giả từng nơi → HỎNG đúng câu: có
     · W1 ×28 (thu_KHOPTIEN2.js:100-105), W1b ×4 (:107-114);
     · máy chủ thật: VS-THEM-TRUONG-MOI-JSON đủ 22 mẫu, VS-THEM-KHOA-TO-IN, VS-THEM-COT-CAY-TO-IN, VS-THEM-LOAI-THANH-TOAN — mình chạy lại, BẮT.
  A2 gỡ trường đang đọc → HỎNG: có, còn lỗ
     · W2 ×28 (:117-125), W15 (:185-190), BV-TRANG-TAT, VS-DOC-THANH-BO — BẮT;
     · lỗ: bắt buộc → "?" (M7 SỐNG).
  B1 mỗi dòng C2 của 2a có đơn + nơi + đột biến BẮT + đối chứng: có
     · dot_bien.py:38-117 — chạy lại cả 38: BẮT 38 · SỐNG 0 · LẠC 0;
     · đối chứng BAI2 101/0, NHANH 170;
     · L4: W3 (:128-135) + VS-KHAI-BAO-TEN-LA.
  B2 tầng nhanh chỉ đỏ ở lệch đã xếp: có
     · chạy lại: 45 đơn · 15748 phép · 170 dòng, 0 dòng chưa xếp / thiếu;
     · W7 (:222-231) xanh;
     · tầng đầy đủ (đối chứng DAY, chạy 2 lần bằng nhau): 500 đơn · 152344 phép · 1074 dòng — khớp số đã ghi.
  B3 K5 không báo oan: có — W7, VS-K5-HOI-THANH-BAT-BUOC và VS-K5-NULL-KHONG-LA-0 (BẮT), ca K5 (:211-216).
  C  git diff server/ client/src/ rỗng: có — `git diff 6a2063d^ HEAD -- server/ client/ tu_chay/ cong_cu/gia_lap/` rỗng. Không có ref origin/main cục bộ.
  Hồi quy:
     · 103 đột biến KHOP-TIEN-1 (chạy lại trọn): BẮT 102 · SỐNG 0 · LẠC 0 · chiều ngược ĐÚNG 1;
     · thu_KHOPTIEN1 106/0 (đối chứng BAI1);
     · thu_KHOPTIEN2 101/0;
     · neo đột biến: 38 + 103, hỏng 0.
  Câu 5 (đường tiền) và câu 6 (P1): không đổi server/ hay client/src/ → không cần build, không có trường tiền tin client.
  Câu 8: không có tính năng tiền mới → không cần quy tắc đối soát. Chỗ rườm rà ở lỗi 5 và 6.

CHƯA SOÁT ĐƯỢC:
- So với origin/main (không có ref cục bộ; người gác chặn fetch) và các nhánh viec/* song song (§9.3).
- 3 bài npm test cần lịch sử git đầy đủ. Mình không chạy `npm test` trọn bộ, chỉ chạy các bài của việc này.
- Nhánh lap_lai của D30 và nhánh 200 trung của D31 chạy thật.
- Tầng đầy đủ chỉ một hạt (7).

BÀI HỌC:
- KHOÁ: phép điều kiện mới có NHIỀU vế (tra_tm / tra_ck, hay cách trả nào thì đòi số nào) phải có ca tính tay cho từng giá trị đầu vào + một đột biến máy chủ cho từng vế. Đo thật: chỉ khoá vế tiền mặt thì vế CK tắt được bằng một dòng mà không ai thấy (M1 + M8 SỐNG).
- KHOÁ: W15 so BẰNG cả số trường bắt buộc (không "?") của từng nơi, viết tay — "bỏ bắt buộc" cũng là gỡ khỏi phần so (M7 SỐNG).
- NGUYÊN TẮC (K1, đã có ở bổ sung 11.11 mà vẫn lặp): sau vòng sửa, grep trang_thai.md + chú thích đăng ký trong kiem_tra_truoc_khi_giao.js tìm MỌI con số cũ (số ca, số nơi, số đột biến, mã commit). Đồng thời chép mọi "CHƯA KIỂM" của bảng vòng sửa vào mục CHƯA KIỂM của báo cáo 7 mục. Đề xuất cho chat: một phép máy (cổng) so dòng "SỐ CA" trong bang_chung_do.txt với số ca ghi ở báo cáo 7 mục.
- NGUYÊN TẮC (K1): khi trả lời từng lỗi của người soát, chép NGUYÊN câu của người soát rồi mới ghi "giữ". Lần này ghi "đúng như soát nói" trong khi soát nêu một lỗ (D31 không so lần gửi hai).
```

## Vòng sửa 2 (theo soát lần 2)
| Lỗi soát nêu | Sửa | Khoá |
|---|---|---|
| TB — báo cáo 7 mục / Đã làm / Nghiệm thu còn số trước vòng sửa; CHƯA KIỂM thiếu 4 điều; chú thích đăng ký "27 nơi" | viết lại báo cáo 7 mục (số bản cuối, CHƯA KIỂM 15 điều gồm SUY, lap_lai, hoan_ck, K5-NULL); sửa số ở Đã làm / Nghiệm thu; chú thích đăng ký bỏ số viết cứng ("mọi nơi đọc (W8 khoá danh sách tên)") | — (đề xuất KHOÁ ở Bài học) |
| NHẸ/TB — vế CK của "số tiền màn cảm ơn bắt buộc theo cách trả" không khoá (M1 + M8 SỐNG) | W9 thêm 5 ca tính tay `[tra_tm, tra_ck]` cho tien_mat / tai_khoan / ck_tay / payos / vắng | `VS-CAM-ON-BO-SO-TIEN-CK` (M1: "✗ D05 quầy · Thiếu số · màn khách cảm ơn: Chuyển khoản") · `VS-TRA-CK-LUON-0` (M8) · `VS-TRA-TM-LUON-0` → W9 |
| NHẸ — W15 không bắt "bắt buộc → ?" (M7 SỐNG) | W15 viết tay BA số mỗi nơi: phép so / bắt buộc (không "?") / có điều kiện ("?x"), so BẰNG | `VS-BAT-BUOC-THANH-HOI` (M7: "✗ W15 … trả lời chốt: [22,15,1] ≠ [22,16,1]") |
| NHẸ — D31 lần gửi thứ hai (200, `trung`) không quét, không so | nơi mới "đặt đơn App (gửi lại)" dùng bảng đặt đơn App, cùng số mong; đo thật: cả hai lần gửi đều 200 (in tạm rồi gỡ, `cmp` với bản lưu) | `VS-APP-GUI-LAI-LECH` (traDon trả tổng +1.000đ chỉ ở câu `trung` → "✗ D31 App · Tổng phải trả · … đặt đơn App (gửi lại) 98.250đ"); W1 / W2 / W8 / W15 thêm nơi thứ 29 |
| NHẸ — vị từ "tiền mặt hay CK" viết 2 lần + danh sách thứ 3; `cach_man` gán 2 lần; `m.he_so_ma` chết; chú thích so.js thiếu | `so.js` `CACH_TM` + `laTraTm` — `bang_noi.js` (màn cảm ơn) và `doc_noi.js` (`CACH_CO_CHOT = [...CACH_TM, 'ck_tay']`) gọi lại; `cach_man` chỉ gán ở `chay.js`; bỏ `m.he_so_ma` (mã bill tự đặt mong); chú thích DK / ngu đủ | W9 (5 ca) + W14 giữ xanh |
| NHẸ — `danh_sach_trang.js` 492 dòng, sát ngưỡng | tách `bang_noi.js` (bảng, 340 dòng) khỏi bộ máy (`danh_sach_trang.js`, 161 dòng); neo đột biến dời theo (`BN`) — `--liet-ke`: 2a 43 + hồi quy 103, neo hỏng 0 | toàn bộ 43 + 103 đột biến chạy lại |
| NHẸ — `phan_tram: SUY` lệch kế hoạch chưa ghi | giữ SUY, ghi ở "Lệch so với kế hoạch" (suy được chỉ bằng chép công thức làm tròn của máy chủ — không độc lập) + CHƯA KIỂM (4) | — |
| NGHI NGỜ — tronNoi raw null thì im | không đổi code (ctx.goi luôn trả object có status — `cong_cu/gia_lap/chay.js`); ghi CHƯA KIỂM (9) | — |

Kết quả sau vòng sửa 2: `thu_KHOPTIEN2.js` **108 đạt · 0 hỏng** (SỐ CA 108); `thu_KHOPTIEN1.js` 106 / 0; tầng nhanh **45 đơn · 15754 phép · 170 dòng**
(cùng 170 dòng, thêm 6 phép của nơi "gửi lại"); tầng đầy đủ (đối chứng DAY) **500 đơn · 152344 phép · 1074 dòng** — bằng trước vòng sửa; đột biến 2a **43 ·
BẮT 43 · SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng BAI2 108/0, NHANH 170); hồi quy **103 đột biến KHOP-TIEN-1 BẮT 102 · SỐNG 0 · HỎNG 0 · LẠC 0 · chiều ngược ĐÚNG 1 (đối chứng BAI1 106/0, NHANH 170, DAY 1074)**.
`npm test -- --day-du` (bản cuối): **PASS 250 · FAIL 3 · CẢNH BÁO 2** — đúng ba bài cần lịch sử git đầy đủ như vòng 0 (`thu_BH2.js`, `thu_SAOLUUDEM1.js`,
`thu_NDAPI1.js` — kho mây nông); `thu_KHOPTIEN1.js` ✓, `thu_KHOPTIEN2.js` ✓. `git diff 6a2063d^ HEAD -- server/ client/ tu_chay/ cong_cu/gia_lap/` rỗng.

## Cổng (bước 11.4) — `node tu_chay/cong.js chay . 6a2063d^ HEAD viec/KHOP-TIEN-2` trên HEAD faa2fd2, cây sạch
Kết quả: **CỔNG ĐỎ** — nguyên các dòng ✗ / cảnh báo:
```
· CẢNH BÁO A16: `cong_cu/thu_KHOPTIEN2.js` chạy trên gốc in 1 ca ≠ 108 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên
✗ [A13] `npm test` đỏ:
  ĐẾM (không đoán):  PASS 243  ·  FAIL 4  ·  CẢNH BÁO 2
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
  ✓ bài chạy thật cong_cu/thu_KHOPTIEN1.js xanh (3.9 s)
  ✓ bài chạy thật cong_cu/thu_KHOPTIEN2.js xanh (3.0 s)
  ĐẾM (không đoán):  PASS 250  ·  FAIL 3  ·  CẢNH BÁO 2
✗ CỔNG ĐỎ (CHẠY) — 2 lý do
```
- A11 / A12 / A16 / A17 / A18 / A19 / A20 / Phạm vi: không dòng ✗ nào. A16 chỉ cảnh báo: bài dừng sớm trên gốc ("chưa có danh_sach_trang.js") — đúng loại "bỏ qua".
- A13 `--day-du`: FAIL 3 = đúng ba bài cần lịch sử git đầy đủ (`thu_BH2.js`, `thu_SAOLUUDEM1.js`, `thu_NDAPI1.js`). Kho mây nông nên ba bài này đỏ ở mọi nhánh
  chạy ở đây; cổng PR chạy trên kho đủ lịch sử.
- A13 `npm test` trong cổng ra FAIL **4**: cổng chỉ in đuôi kết quả nên không thấy bài thứ tư. Cổng chạy `npm ci` ngay trước lượt này. Mình chạy lại
  `npm test` riêng ngay sau trên cùng HEAD, cây sạch → **PASS 244 · FAIL 3**, đúng ba bài nông như trên. Lượt `--day-du` của chính cổng, chạy sau (gồm mọi
  bài của `npm test`), cũng chỉ FAIL 3. → bài thứ tư không lặp lại được; **CHƯA KIỂM** bài nào (nghi một bài nhạy thời gian chạy ngay sau `npm ci`) — K3:
  không đếm là sạch, ghi để chat soát xem ở cổng PR.
