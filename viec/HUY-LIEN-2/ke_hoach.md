# HUY-LIEN-2 (đợt B) — kế hoạch · CHỜ CHỦ QUÁN DUYỆT (việc tiền)

Máy đọc trên HEAD `6483142` (= main `f17fa62` + phiếu). Mọi số dòng dưới đây đọc trong lượt này.

## Nói ngắn cho chủ quán
- Hộp **Huỷ đơn** sẽ biết NGAY lúc mở đơn giao đang ở bước nào, và chỉ hiện đúng nút làm được (không bắt điền lý do xong mới báo "không huỷ được").
- Đơn giao **khách chưa có tài khoản** đã trả tiền mặt / CK: nhân viên, quản lý thấy "báo chủ quán"; **chủ quán** có nút **"Huỷ — đã hoàn tiền ngoài máy"**
  (chọn Tiền mặt từ két / Chuyển khoản từ tài khoản quán + PIN chủ quán; số tiền máy tự tính). Khoản này vào sổ, két / đối soát trừ đúng.
- Có **4 điểm cần bạn xác nhận** ở mục "Câu hỏi" cuối file (mình đã ghi sẵn đề xuất — bạn chỉ cần trả lời "ok" hoặc chọn khác).

## Code đã đọc (nguồn cho mọi khẳng định)
| Chỗ | Điều thấy |
|---|---|
| `server/utils/giaoHang.js:426–447` `kiemHuyDonGiao` | thứ tự chặn: không quản lý → 403 · lý do < 3 ký tự → 400 · `dang_goi/tim_xe/doi_tai_xe` → 409 HUY_CHUYEN_TRUOC · `dang_giao/xong/giao_loi/da_dong` → 409 DANG_GIAO_KHONG_HUY · không SĐT + tiền mặt/CK > 0 → 409 GIAO_KHONG_TAI_KHOAN (không ngoại lệ vai trò) · `dang_pha/chuyen_huy` thiếu `do_da_pha` → 400 CHON_DO_DA_PHA |
| `giaoHang.js:636–656` `huyChuyenGiao` | chỉ `tim_xe/doi_tai_xe` có `ma_ahamove`; xong → thẻ `chuyen_huy` (= đồ đã pha → huỷ đơn sau đó PHẢI chọn `do_da_pha`); câu "dùng \"Báo sự cố\"" ở dòng 640 |
| `giaoHang.js:435, 640` | hai chỗ chữ "Báo sự cố" (grep cả `server/` + `client/src/`: chỉ 2 chỗ này; màn Giao hàng `GiaoHang/index.jsx:197` không có chữ đó) |
| `server/routes/orders.js:1796–1960` PUT `/:id/cancel` | một giao dịch; cổng chống bấm hai lần = `UPDATE … WHERE id = ? AND status = 'completed'` + `changes !== 1` → 400 DON_KHONG_HUY_DUOC (dòng 1846–1858); trả kho `huyPhieuBan` sau cổng |
| `orders.js:1759–1777` `hoanVi` | `huy && !customer_phone` → MỘT dòng `pos_hoan_tien_mat` số = phần ngoài ví (tiền mặt + CK − phần đã đền, qua `soTienHoan`) |
| `server/nang_cap/025_huy_don.js` | `pos_hoan_tien_mat (order_id UNIQUE, so_tien, ly_do_ma, ly_do, nguoi, luc)` |
| `server/utils/doiSoat.js:142–145` | két tiền mặt "trả ra" cộng TOÀN BỘ `pos_hoan_tien_mat`; CK "trả ra" = 0 cho đơn huỷ HUY-1 |
| `doiSoat.js:158–161, 188` | `huy_don: { hoan_tai_khoan, hoan_tien_mat }` |
| `server/utils/donThu.js:92` | két theo ngày từng đơn: trừ TOÀN BỘ `pos_hoan_tien_mat` (đường song song của doiSoat — K4) |
| `server/utils/pinChuQuan.js:58–69` `kiemPinChuQuan` | hàm chung; ghi bằng `run` NGOÀI giao dịch; sai → **400** PIN_CHU_QUAN_SAI, khoá → 423 |
| `server/utils/donQuay.js:21–44` `ganThongTinDon` | dựng `o.giao` cho danh sách; GET `/orders/:id` (orders.js:175–191) KHÔNG gọi nó |
| `client/src/components/HopHuyDon.jsx` | chỉ dùng ở `Orders.jsx:842` (chi tiết đơn + hộp Xoá hẳn); CHON_DO_DA_PHA → báo dẫn sang màn Giao hàng (dòng 40–41) |
| `client/src/pages/Orders.jsx:228–240, 718–727` | hộp Xử lý sự cố `openDamageModal(order)` cần `order.items`, `reason_note` khởi tạo rỗng; nút chỉ cho chủ / quản lý + `manage_orders` |
| `client/src/components/HoiPin.jsx` | ô hỏi PIN chủ quán dùng chung (5 màn đang dùng) |
| `client/src/components/DoiSoat.jsx:235–239` | phần hiển thị Đối soát (Reports.jsx chỉ `import`) — **KHÔNG nằm trong Phạm vi phiếu** |
| `CHONG-TRUNG-1` | chưa gộp (chỉ nhắc ở `client/src/utils/api.js:88`) → dùng cổng có sẵn (điều kiện trong câu ghi + `changes`) |
| `QUYET_DINH_CHU_QUAN.md:270–271` | 11.11(c): "huỷ đơn giao của khách không tài khoản trả tiền mặt / CK vẫn chặn trên máy" — phiếu (chủ quán 08.12 11:08 "3 ok") thêm ngoại lệ chủ quán → xem Câu hỏi 4 |

## Luồng sau khi vá
```
Mở hộp Huỷ đơn (đơn giao) → đọc don.giao.cach_huy (máy chủ tính bằng cachHuyDon, cùng vai trò người đang xem)
 ├ huy              → như hôm nay (lý do → Huỷ đơn)
 ├ chon_do_da_pha   → lý do + 2 nút "Dùng đồ đã pha cho đơn khác" / "Bỏ đi" (mỗi nút gửi huỷ với do_da_pha tương ứng)
 ├ huy_chuyen_truoc → lý do + chọn đồ đã pha (sau khi huỷ chuyến thẻ thành chuyen_huy → máy chủ đòi do_da_pha) + nút
 │                    "Huỷ chuyến Ahamove + huỷ đơn" (dòng chữ: phí huỷ chuyến nếu có quán chịu)
 │                    bước 1 POST /giao-hang/:id/huy-chuyen → OK → nhớ daHuyChuyen → bước 2 PUT /orders/:id/cancel
 │                    bước 2 lỗi → hộp ở lại, "Chuyến đã huỷ — bấm Huỷ đơn"; bấm lại CHỈ gọi bước 2
 ├ xu_ly_su_co      → KHÔNG nút Huỷ; "Tài xế đã lấy hàng — đơn không huỷ được. Món có vấn đề → Xử lý sự cố →"
 │                    (chỉ hiện nút khi người xem có quyền Xử lý sự cố — cùng điều kiện nút ở Orders.jsx:719) → đóng hộp, mở hộp Xử lý sự cố
 │                    CỦA ĐƠN ĐÓ, ô Ghi chú điền sẵn lý do đã gõ
 └ hoan_ngoai_may   → nhân viên / quản lý: "Đơn giao khách chưa có tài khoản — báo chủ quán" (không nút)
                      chủ quán: lý do (+ chọn đồ đã pha nếu thẻ đang pha) + chọn "Tiền mặt (từ két)" / "Chuyển khoản (từ tài khoản quán)"
                      + nút "Huỷ — đã hoàn tiền ngoài máy" → HoiPin → PUT cancel { …, hoan_ngoai_may: 'tien_mat'|'chuyen_khoan', pin }
Máy chủ trả mã chặn kèm cach_huy mới → hộp chuyển nhánh, GIỮ lý do + ghi thêm đã gõ.
```

## Phần 1 — một hàm `cachHuyDon` (B1)
- **A (chọn):** `cachHuyDon(order, chuyen, user)` đặt trong `giaoHang.js` ngay trên `kiemHuyDonGiao` (cạnh `laQuanLy`, các danh sách trạng thái thành hằng có tên
  `CHUYEN_DANG_GOI = ['dang_goi','tim_xe','doi_tai_xe']`, `DA_LAY_HANG = ['dang_giao','xong','giao_loi','da_dong']`, `DA_PHA = ['dang_pha','chuyen_huy']`).
  Trả `null` (không giao) hoặc `{ cach, duoc, chon_do }`:
  - `huy_chuyen_truoc` (duoc = quản lý/chủ, chon_do = true) · `xu_ly_su_co` (duoc = quản lý/chủ, chon_do = false)
  - `hoan_ngoai_may` khi không SĐT và tiền mặt / CK > 0 (duoc = CHỈ owner; chon_do = thẻ đang pha)
  - còn lại: `chon_do_da_pha` nếu thẻ đang pha, không thì `huy` (duoc = quản lý/chủ)
  `kiemHuyDonGiao` đọc chuyến rồi gọi `cachHuyDon` và `switch` theo `cach` — không còn danh sách trạng thái nào trong thân nó. Thứ tự mã lỗi giữ nguyên
  (403 → 400 lý do → 409 → 400 CHON_DO_DA_PHA); mỗi thân lỗi thêm `cach_huy`. ~+22 dòng, 1 file. Rủi ro: thứ tự kiểm đổi → bài cũ `thu_GIAO1` J4b/J5/J6/J3c/V1 bắt.
- B: hàm riêng `server/utils/cachHuy.js` — thêm 1 file + vòng nạp (giaoHang ↔ donQuay). Không chọn: dài hơn, không lợi gì.
- **Danh sách + chi tiết:** `ganThongTinDon(orders, user)` (donQuay.js) thêm `giao.cach_huy` (nạp lười `giaoHang` như đang nạp lười `donApp`). GET `/orders/:id` gọi
  `ganThongTinDon([order], req.user)` → chi tiết có `giao` MỚI (Orders.jsx:312 trộn `{...dòng, ...chi tiết}` nên chi tiết đè đúng). ~+4 dòng.
  Phương án B (route riêng GET `/orders/:id/cach-huy`) — thêm route + một chỗ đọc thứ ba; không chọn.

## Phần 2 — nhánh `hoan_ngoai_may` ở máy chủ (B2 ý 5)
- Route huỷ, TRƯỚC `beginTransaction` (vì `kiemPinChuQuan` ghi ngoài giao dịch): có `hoan_ngoai_may` trong thân →
  không phải owner → 403 PERMISSION_DENIED (không tốn lượt PIN) · giá trị ≠ `tien_mat|chuyen_khoan` → 400 HOAN_NGOAI_MAY_SAI · `kiemPinChuQuan(pin)` lỗi → trả nguyên mã chung.
- Trong giao dịch: `kiemHuyDonGiao` cho qua nhánh `hoan_ngoai_may` CHỈ khi owner + thân có `hoan_ngoai_may` (không có → 409 GIAO_KHONG_TAI_KHOAN như cũ, câu có thêm
  "chủ quán: Huỷ đơn → Huỷ — đã hoàn tiền ngoài máy"). Thân có `hoan_ngoai_may` mà đơn KHÔNG ở nhánh này (đơn có tài khoản / đơn không giao / đơn 0đ) →
  409 KHONG_HOAN_NGOAI_MAY + `cach_huy` (K5: không bao giờ ghi khoản ngoài máy cho các đơn đó).
- Tiền: đi ĐÚNG `hoanVi` hiện có (số = phần ngoài ví do `soTienHoan` tính — toàn bộ khách đã trả trừ phần đã đền; không nhận số từ màn). Chỉ thêm: dòng
  `pos_hoan_tien_mat` ghi thêm `cach`. Trả `hoan: { tai_khoan, tien_mat, chuyen_khoan }`.
- Chống bấm hai lần: cổng `status = 'completed'` + `changes` có sẵn (1846) và `UNIQUE order_id` của sổ — không thêm khoá mới.
- **Sổ chuyển khoản — đề xuất A (ít đổi cấu trúc nhất):** bước `server/nang_cap/075_hoan_ngoai_may.js` THÊM cột `pos_hoan_tien_mat.cach TEXT NOT NULL DEFAULT 'tien_mat'`
  (dòng cũ = tiền mặt, đúng như thật). Sao lưu (backup.js chép cả bảng) tự mang cột. ~15 dòng.
  B: bảng mới `pos_hoan_ck` — phải sửa `server/routes/backup.js` (danh sách bảng sao lưu, dòng 147/220) nằm NGOÀI Phạm vi, thêm một nguồn sổ. Không chọn.
  Số bước: 075 là số trống kế tiếp trên main hôm nay; chat đổi số nếu lúc gộp đã có 075.
- **Đối soát (K4 — mọi chỗ đọc sổ này):** `doiSoat.js:142` két tiền mặt chỉ trừ `cach = 'tien_mat'`; CK "trả ra" cộng dòng `cach = 'chuyen_khoan'` (cùng câu SQL — DOI-SOAT-1 H2 khoá số câu);
  `doiSoat.js:161` thêm `huy_don.hoan_chuyen_khoan`, `hoan_tien_mat` chỉ tiền mặt; `donThu.js:92` két theo ngày chỉ trừ `cach = 'tien_mat'`.
  `xoaTaiKhoan.js:68` chỉ che `ly_do` — không đổi. ~+6 dòng.

## Phần 3 — hộp Huỷ đơn (B2) và chữ (B3)
- **A (chọn):** sửa `HopHuyDon.jsx` (nhánh theo `cach_huy`, giữ state lý do khi đổi nhánh, dùng `HoiPin` có sẵn), xuất hàm thuần `huyTheoChuoi({ daHuyChuyen, huyChuyen, huyDon })`
  để bài thử chạy chuỗi bằng API giả (khuôn `hienNutHuy` đang xuất). `Orders.jsx`: truyền `giao` + `moSuCo(don, ghiChu)` (đóng hộp Huỷ, nếu dòng chưa có `items` thì
  `ordersApi.get` rồi `openDamageModal(don, ghiChu)`; `openDamageModal` thêm tham số `ghiChu = ''` mặc định — lời gọi cũ không đổi). ~+95 dòng client.
- B: tách mỗi nhánh một component — nhiều file hơn cho cùng hành vi; không chọn.
- Chữ "Báo sự cố" → "Xử lý sự cố" ở `giaoHang.js:435` và `:640` (chỉ 2 chỗ — grep ở trên).
- Không sửa màn Giao hàng (nó vẫn có nút Huỷ chuyến / Huỷ đơn riêng như nay; "hoàn ngoài máy" chỉ có ở hộp Huỷ đơn — mỗi việc một chỗ làm).
- Build `client/dist` + `--day-du`.

## Ngân sách ước lượng
Code ~170 dòng (máy chủ ~75, client ~95) ≤ 250. Thử ~400 dòng: MỘT bài mới `cong_cu/thu_HUYLIEN2.js` (khuôn `thu_HUY1.js` + `thu_GIAO1.js`: database.js thật trên kho tạm,
Ahamove giả; phần hộp dựng `HopHuyDon.jsx` thật bằng esbuild — khuôn `thu_BANTHU1.js`).

## Ca thử ↔ nghiệm thu (bài `cong_cu/thu_HUYLIEN2.js`, tất cả ĐỎ trên gốc vì gốc chưa có `cachHuyDon` / `cach_huy` / `hoan_ngoai_may`)
| Ca | Nghiệm thu | Nội dung (số mong đợi viết TAY) |
|---|---|---|
| A1–A11 | B1, B4 | mỗi trạng thái chuyến (`moi, dang_pha, dang_goi, tim_xe, doi_tai_xe, chuyen_huy, dang_giao, xong, giao_loi, da_dong`) × (có SĐT / không SĐT trả tiền mặt) → đúng `cach` + `chon_do`; vai trò staff/manager/owner → đúng `duoc` |
| A12 | B1 | GET `/orders` (danh sách) và GET `/orders/:id` (chi tiết) đều có `giao.cach_huy`; đơn không giao → `giao = null` (K5) |
| A13 | B1, B4 | huỷ thật ở MỖI trạng thái → mã chặn khớp `cach` của danh sách (không lệch) + thân lỗi có `cach_huy` |
| A14 | B4 | khoá tĩnh: thân `kiemHuyDonGiao` gọi `cachHuyDon(` và KHÔNG chứa chuỗi trạng thái (`'tim_xe'`, `'dang_giao'`, `'dang_pha'`) — đột biến đổi điều kiện trong `cachHuyDon` làm đỏ CẢ A1–A11 lẫn A13 |
| B1 | B2 huy_chuyen_truoc, B4 | `huyTheoChuoi`: bước 1 + 2 đều OK → gọi đúng 1 lần mỗi bước, thứ tự 1→2 |
| B2 | B2, B4 | bước 2 lỗi → `daHuyChuyen = true`, lời "Chuyến đã huỷ — bấm Huỷ đơn"; bấm lại → huyChuyen KHÔNG được gọi lần 2, huyDon gọi lần 2 |
| B3 | B2 | bước 1 lỗi → không gọi bước 2 |
| B4 | B2 chon_do_da_pha | hộp dựng thật: nhánh chon_do_da_pha có 2 nút đúng chữ; bấm "Bỏ đi" gửi `do_da_pha: 'bo_di'` (API giả ghi thân) |
| B5 | B2 xu_ly_su_co, B4 | hộp nhánh xu_ly_su_co: KHÔNG có nút "Huỷ đơn"; có lời "Tài xế đã lấy hàng"; bấm "Xử lý sự cố →" gọi `moSuCo(don, <lý do đã gõ>)`, API huỷ không được gọi |
| B6 | B2 hoan_ngoai_may | nhánh hoan_ngoai_may: duoc=false → lời "báo chủ quán", không nút; duoc=true → 2 lựa chọn + nút "Huỷ — đã hoàn tiền ngoài máy" |
| B7 | B2 đổi bước | API giả trả 409 kèm `cach_huy` khác → hộp chuyển nhánh, ô ghi thêm vẫn giữ chữ đã gõ |
| C1 | B2, B4 | chủ quán + PIN đúng + tiền mặt: đơn giao không SĐT trả 85.000 tiền mặt → 200, đơn `cancelled`, `pos_hoan_tien_mat` 1 dòng 85.000 `cach='tien_mat'`, kho trả về, két tiền mặt ngày "trả ra" +85.000, `huy_don.hoan_tien_mat` +85.000 |
| C2 | B2, B4 | như C1 nhưng chuyển khoản, đơn trả 60.000 tiền mặt + 25.000 CK → sổ 85.000 `cach='chuyen_khoan'`; két tiền mặt KHÔNG đổi; CK "trả ra" +85.000; `huy_don.hoan_chuyen_khoan` +85.000; `donThu` két theo ngày không trừ |
| C3 | B4 | quản lý gửi `hoan_ngoai_may` → 403; chủ quán PIN sai → 400 PIN_CHU_QUAN_SAI (xem Câu hỏi 2); cả hai: đơn còn `completed`, sổ 0 dòng |
| C4 | B4 | thân gửi số tiền (`so_tien: 1`) → bị bỏ qua, sổ vẫn = số máy chủ tính |
| C5 | B4 (bấm hai lần) | hai lệnh cùng lúc (Promise.all) → đúng 1 lệnh 200, lệnh kia 400 DON_KHONG_HUY_DUOC, sổ 1 dòng, kho trả 1 lần |
| C6 | B4 K5 | chủ quán gửi `hoan_ngoai_may` cho: đơn giao CÓ tài khoản · đơn quầy không SĐT · đơn giao không SĐT 0đ → 409 KHONG_HOAN_NGOAI_MAY, không ghi gì |
| C7 | B4 K5 | đơn giao có tài khoản huỷ thường → tiền vào ví như cũ; đơn quầy khách lẻ huỷ thường → sổ `cach='tien_mat'` như HUY-1 (két trừ như cũ) |
| C8 | B4 K5 | chủ quán KHÔNG gửi `hoan_ngoai_may` cho đơn giao không SĐT → vẫn 409 GIAO_KHONG_TAI_KHOAN (không tự hoàn) |
| C9 | B2 | nhánh hoan_ngoai_may khi thẻ đang pha → thiếu `do_da_pha` → 400 CHON_DO_DA_PHA (PIN đã đúng); có → 200 + đồ "Bỏ đi" ghi hàng hỏng như GIAO-1 |
| C10 | nâng cấp | bước 075 chạy 2 lần không lỗi; dòng cũ có `cach='tien_mat'` |
| D1 | B3 | grep `server/` + `client/src/`: không còn "Báo sự cố"; hai câu giaoHang.js có "Xử lý sự cố" |
| — | B5 | thử tay (chủ quán) — máy không thay được |

Bài cũ phải vẫn xanh (đường song song / K5): `thu_GIAO1` (J3–J9, V1), `thu_HUY1` (F1 két / huy_don), `thu_DOISOAT1` (H2 số câu SQL), `thu_DONHOP1` (khuôn Orders.jsx — B1c, B3),
`thu_KHMUA2` B2e. Nếu một bài cũ khoá danh sách trường (vd `huy_don`) thì sửa đúng dòng danh sách đó (LUAT_XAY_APP §6.7).

## Đường song song phải canh (K4)
1. Mọi chỗ đọc `pos_hoan_tien_mat`: `doiSoat.js:142`, `doiSoat.js:161`, `donThu.js:92` (sửa) · `xoaTaiKhoan.js:68`, `backup.js:147/220`, `donThu.js:41` (không cần đổi — chép / xoá cả dòng).
2. Mọi chỗ ra quyết định huỷ đơn giao: `kiemHuyDonGiao` (route huỷ) — `huyChuyenGiao` (dòng 640) giữ điều kiện riêng của nó (nó quyết huỷ CHUYẾN, không huỷ đơn); `xoaDonGiao`
   (xoá hẳn), `dongChuyenKhiHoan` (duyệt hoàn) không đổi luật (phiếu: KHÔNG làm).
3. Mọi chỗ mở HopHuyDon: chỉ `Orders.jsx:842` (từ chi tiết đơn và từ hộp Xoá hẳn — dòng danh sách không có `items` → `moSuCo` tự tải chi tiết).
4. Chữ "Báo sự cố": 2 chỗ (D1 canh).

## Luồng hợp lệ KHÔNG được chặn (K5)
Huỷ đơn không giao (quầy, có / không SĐT) · huỷ đơn giao có tài khoản (mọi bước cho phép) · màn Giao hàng: Huỷ chuyến, Huỷ đơn + đồ đã pha, Từ chối đơn `moi` ·
đơn giao không SĐT 0đ (không có tiền để hoàn) huỷ thường · đơn App (luôn có tài khoản) · Xoá hẳn của chủ quán · thân cũ `{ reason }` của màn Giao hàng. Mỗi luồng có ca ở C6–C8, A13 hoặc bài cũ.

## Đột biến dự kiến (`viec/HUY-LIEN-2/dot_bien.py`, có đối chứng)
VS-CACH-BO-DOI-TAI-XE (bỏ `doi_tai_xe` khỏi hằng trong cachHuyDon → A, A13 đỏ) · BV-KIEM-CHEP-DIEU-KIEN (kiemHuyDonGiao trả về bản cũ tự kiểm) · BV-CACH-HUY-DANH-SACH (bỏ gắn `cach_huy`) ·
BV-CHI-CHU-QUAN (duoc / cổng owner cho cả quản lý) · BV-PIN (bỏ kiemPinChuQuan) · VS-PIN-SAU-QUYEN (kiểm PIN trước cổng owner — quản lý tốn lượt PIN) ·
VS-SO-TIEN-CHI-TIEN-MAT (sổ ghi `cash_amount` thay vì phần ngoài ví) · BV-CACH-CK (luôn ghi `tien_mat`) · VS-DOISOAT-CK-KHONG-TRU (CK "trả ra" không cộng) ·
BV-DOISOAT-LOC-CACH (két trừ cả dòng CK) · BV-DONTHU-LOC-CACH · BV-CHAN-DON-KHAC (bỏ 409 KHONG_HOAN_NGOAI_MAY) · VS-CHUOI-GOI-LAI (bấm lại gọi lại huỷ chuyến) ·
BV-SU-CO-CON-NUT-HUY · VS-DOI-NHANH-XOA-CHU (đổi nhánh xoá ghi thêm) · BV-CHU-BAO-SU-CO.

## Bổ sung sau soát kế hoạch (agent phụ chỉ đọc, 4 câu) — máy đã kiểm lại từng ý trên code
1. **`client/src/utils/api.js:125–140` `buildApiError` không chép `cach_huy`** (đã đọc: chỉ code, loi_o, ten, id, chon, lan, ly_do) → thêm `err.cach_huy = data && data.cach_huy`
   (+1 dòng; không có dòng này thì B2 "tự chuyển nhánh" hỏng trên đường thật dù ca API giả xanh). Ca **B7b**: dựng lỗi qua `buildApiError` thật (không giả đối tượng lỗi).
2. **Lý do cho bước huỷ chuyến:** `huyChuyenGiao` nhận chữ tự do ≥ 3 ký tự (`giaoHang.js:48` LY_DO_TOI_THIEU, `:638`). Hộp gửi `nhãn lý do` + (` · ghi thêm` nếu có) — cùng
   cách ghép `docLyDoHuy` (orders.js:1783–1789) → lý do gõ MỘT lần, dùng cho cả hai bước. Ca **B1b**: chọn chip "Khách đổi ý" không ghi thêm → huỷ chuyến nhận "Khách đổi ý";
   có ghi thêm → "Khách đổi ý · …"; huỷ đơn nhận `{ ly_do_ma, ghi_them }`.
3. **`dang_goi` / `tim_xe` chưa có mã chuyến:** `huyChuyenGiao` trả 409 KHONG_CO_CHUYEN (`giaoHang.js:641`). Hộp: bước 1 lỗi bất kỳ (KHONG_CO_CHUYEN, AHAMOVE_KHONG_HUY,
   TRANG_THAI_DA_DOI, mất mạng) → hiện đúng lời máy chủ, tải lại chi tiết đơn (`ordersApi.get`) để lấy `cach_huy` mới, GIỮ chữ đã gõ, KHÔNG tự gửi lại (K7). Ca **B3b**.
4. **Danh sách "tài xế đã lấy hàng" ở `huyChuyenGiao` (`giaoHang.js:640`, thiếu `da_dong`)** → dùng chung hằng `DA_LAY_HANG` (một quy tắc một chỗ). Khác biệt duy nhất: huỷ
   chuyến của thẻ `da_dong` trả 409 DANG_GIAO_KHONG_HUY thay cho 409 KHONG_CO_CHUYEN (cả hai đều chặn — không đổi tiền). Ca **A15**.
5. **PIN tốn lượt cho đơn không thuộc nhánh:** trước khi kiểm PIN, route đọc đơn + chuyến (ngoài giao dịch) và gọi `cachHuyDon`; không phải `hoan_ngoai_may` → 409
   KHONG_HOAN_NGOAI_MAY ngay (không tốn lượt PIN). Trong giao dịch vẫn kiểm lại (đơn có thể đổi giữa chừng). Ca **C6b**: sau C6, bộ đếm `pos_pin_chu_quan.sai` không tăng.
6. **Ca bổ sung cho phần màn:** **B8** hộp thật nhánh huy_chuyen_truoc: có nút "Huỷ chuyến Ahamove + huỷ đơn", dòng chữ phí huỷ quán chịu, bước 2 gửi `do_da_pha` đã chọn ·
   **B9** nhánh hoan_ngoai_may: chọn Chuyển khoản → bấm nút → HoiPin mở → nhập PIN → thân gửi `{ ly_do_ma, ghi_them, hoan_ngoai_may: 'chuyen_khoan', pin }` ·
   **B10** báo xong đọc `hoan.chuyen_khoan` ("đã hoàn … chuyển khoản ngoài máy") · **B11** `Orders.jsx`: `openDamageModal(order, ghiChu)` điền `reason_note = ghiChu`
   (chạy hàm trích bằng `new Function` — khuôn thu_DONHOP1 B2), `moSuCo` tải chi tiết khi dòng chưa có `items`, gọi lại không đối số vẫn `''` (K5).
7. **Đối soát tuần / tháng + két:** ca **C2b** `tongHop` kỳ tuần và tháng chứa ngày C1/C2 → `huy_don.hoan_tien_mat`, `hoan_chuyen_khoan`, `tien_mat.tra_ra`, `chuyen_khoan.tra_ra`
   đúng số tính tay; két ngày (`doiSoat.js:237` `soTheoSo`) trừ khoản tiền mặt, không trừ khoản CK.
8. **Bài mới vào danh sách chạy** `kiem_tra_truoc_khi_giao.js` (`chayBaiThat('cong_cu/thu_HUYLIEN2.js')`, ghi tay như các bài khác — dòng 526–536). File trong Phạm vi; chỉ THÊM.
9. **Chữ "tiền mặt" của sổ sau khi có khoản CK:** chú thích `orders.js:1758` (trong Phạm vi — sửa cùng dòng vá). `DoiSoat.jsx:235` (khung chỉ hiện khi `hoan_tien_mat > 0` —
   khoản CK đứng một mình sẽ không hiện) và `:238` → gộp vào Câu hỏi 1. NGOÀI Phạm vi → ghi Phát hiện, không sửa: nhãn `server/routes/backup.js:147` "Hoàn tiền mặt khách lẻ",
   chú thích `server/nang_cap/025_huy_don.js:3`.
Ngân sách sau bổ sung: code ~185 dòng (≤ 250); thử ~450 dòng (vượt ~50 so với ~400 của phiếu — do 9 ca màn / đối soát thêm; báo trước để chủ quán biết).

## Câu hỏi cho chủ quán (trả lời cùng lúc duyệt kế hoạch — mình ghi sẵn đề xuất)
1. **Thêm `client/src/components/DoiSoat.jsx` vào Phạm vi?** Phần Đối soát bạn xem nằm ở file này (Reports.jsx chỉ gọi nó). Không thêm thì khoản hoàn CK vẫn tự trừ ở dòng
   "Chuyển khoản theo sổ … − trả ra", nhưng không có dòng chữ riêng, và khung "Huỷ đơn" (dòng 235) chỉ hiện khi có hoàn tài khoản / tiền mặt.
   **Đề xuất: thêm** (≈3 dòng: điều kiện hiện khung gồm cả khoản CK + dòng "Hoàn ngoài máy — chuyển khoản: …"; dòng tiền mặt đổi chữ thành "Hoàn tiền mặt (khách lẻ + ngoài máy)").
2. **PIN sai trả mã nào?** Phiếu ghi "sai PIN → 403". Hàm PIN chủ quán dùng chung (5 màn đang dùng, ô hỏi PIN `HoiPin` nhận ra mã này) trả **400 PIN_CHU_QUAN_SAI**,
   khoá 423. **Đề xuất: giữ mã chung 400** (luật "cùng tình huống → cùng mã"); quản lý / nhân viên vẫn 403.
3. **Nhánh "Huỷ chuyến + huỷ đơn" cần chọn đồ đã pha.** Huỷ chuyến xong thì thẻ về "đồ đã pha, chưa giao", máy chủ (luật GIAO-1) bắt chọn "Dùng cho đơn khác / Bỏ đi".
   **Đề xuất:** trong nhánh này hiện 2 nút chọn đồ đã pha TRƯỚC nút "Huỷ chuyến Ahamove + huỷ đơn" (bấm một lần là xong cả chuỗi).
4. **Sổ quyết định 11.11(c)** ghi "đơn giao khách không tài khoản trả tiền mặt / CK vẫn chặn trên máy". Việc này thêm ngoại lệ: **chỉ chủ quán + PIN** huỷ được, ghi là "đã hoàn
   ngoài máy". Nhân viên / quản lý vẫn bị chặn như cũ. **Đề xuất: ok** — nhờ chat ghi lại vào sổ quyết định sau khi bạn duyệt.

Ngoài ra (không cần trả lời): đợt A HUY-LIEN-1 cũng sửa `HopHuyDon.jsx` → chat gộp HUY-LIEN-1 trước, máy làm tiếp trên bản đã gộp nếu được yêu cầu.

---

## Phần B6 — xin chủ quán duyệt huỷ đơn giao khách chưa tài khoản (bổ sung 08.12 sau khi chủ quán duyệt B1–B5; CHỜ DUYỆT phần này)

**Nói ngắn:** chủ quán vắng thì nhân viên (hoặc quản lý khi cài "Chỉ chủ quán") điền lý do + cách đã hoàn trong hộp Huỷ đơn rồi bấm **"Gửi chủ quán duyệt"**.
Yêu cầu vào hộp **Cần duyệt** có sẵn (VIEC-DUYET-1). Chủ quán bấm Duyệt + PIN → máy chủ huỷ đơn bằng ĐÚNG hàm huỷ của quầy, kiểm lại cách huỷ lúc duyệt.
Máy quầy người xin thấy kết quả ở dải báo của mục Việc. Không dựng hệ duyệt mới.

**Code đã đọc cho phần này** (lượt này): `server/viec/tinh.js` (LOAI dòng 7–10, `duocDuyet` dòng 55, `kiemLyDo` dòng 58 — lý do của in_gift), `server/viec/duLieu.js`
(`xinIn` dòng 54–69 — INSERT … ON CONFLICT DO NOTHING trên `ux_yeu_cau_cho`; `kiemDuyet` 75–88; `chot` 91–95 — UPDATE có điều kiện `trang_thai = 'cho'`;
`duyet` 101–113; `hop` 142–158 gọi `G.docTheXin` cho MỌI yêu cầu chờ; `tomTat` 164–178 chỉ đếm in_gift), `server/viec/duong.js` (POST /yeu-cau chỉ nhận
gift_id; duyệt: `kiemDuyet` ngoài giao dịch → `xacNhan` (chủ PIN / quản lý mật khẩu) → `ghi(duLieu.duyet)`), `server/nang_cap/067_viec_duyet.js` (bảng
`pos_yeu_cau` + khoá một-yêu-cầu-chờ theo `(loai, doi_tuong_id)`), `client/src/components/ViecNoi.jsx` (nhịp 20 s, kêu theo `t.am.in_gift`),
`client/src/pages/Viec/HopDuyet.jsx` (thẻ yêu cầu viết cứng "gift card ••••"), `server/routes/orders.js` 1799–1958 (route huỷ — thân nằm thẳng trong route).

### Sửa gì
1. **Một hàm huỷ** (`orders.js`): tách thân giao dịch của `PUT /:id/cancel` thành `huyDonTrongGiaoDich(tx, { orderId, user, body, now })` → `{ loi: { status, body } }`
   | `{ order, hoan }`. Route = kiểm trước giao dịch + `beginTransaction` + gọi hàm + commit. Duyệt ở mục Việc gọi CHÍNH hàm này trong giao dịch của nó —
   không chép (luật §5). Mọi cổng cũ đi theo: đơn nạp, đơn ngày trước (quản lý), gói, `UPDATE … WHERE status = 'completed'` + `changes`, kho, ví, điểm.
2. **Loại mới** `huy_hoan_ngoai_may` trong `LOAI` (tinh.js): tên "Huỷ đơn giao khách chưa tài khoản", `ai_duyet: 'chu'`, `de_biet: 1`, `het_han_phut: 30`,
   `im_ngoai_gio: 0`, tiếng `duyet_huy` (thêm một dòng ở `server/utils/amThanh.js`, khuôn dòng `duyet_gift`). Màn Cài đặt việc tự hiện loại mới (lặp `du.loai`).
3. **Ai tự huỷ được** = `duocDuyet(vai trò, cài đặt loại này)` — MỘT vị từ cho `cachHuyDon` (`duoc`), cổng trước giao dịch và nút Duyệt. Mặc định "Chỉ chủ
   quán" → y như B2 đã làm. Chủ quán đổi sang "Quản lý hoặc chủ quán" → quản lý tự huỷ tại quầy, xác nhận bằng **mật khẩu đăng nhập** (`soMatKhauNhanVien`,
   như duyệt Cần duyệt); chủ quán vẫn PIN. `cachHuyDon` nhận thêm cài đặt (tham số mặc định = "Chỉ chủ quán" — lời gọi cũ không đổi).
4. **Xin duyệt** `POST /viec/yeu-cau` nhận thêm thân `{ loai: 'huy_hoan_ngoai_may', order_id, ly_do_ma, ghi_them, hoan_ngoai_may, do_da_pha? }` (thân cũ
   `{ gift_id }` y nguyên). Kiểm: có quyền `cancel_order` (cùng quyền nút Huỷ); lý do qua `docLyDoHuy` (cùng hàm route huỷ — dời vào `utils/` để viec gọi được);
   `cachHuyDon` của đơn LÚC XIN phải là `hoan_ngoai_may` và người xin KHÔNG tự huỷ được (tự huỷ được → 409 `TU_HUY_DUOC`, làm thẳng tại quầy); cách hoàn hợp lệ;
   đang pha thì bắt chọn đồ đã pha. Ghi `pos_yeu_cau` bằng đúng khuôn chống trùng của in_gift (INSERT … ON CONFLICT DO NOTHING → đọc lại yêu cầu đang chờ):
   bấm hai lần / hai máy cùng xin = MỘT yêu cầu. Bước **076** thêm hai cột `cach_hoan`, `do_da_pha` vào `pos_yeu_cau` (themCot — tự sao lưu bảng).
   `ma_cuoi` = mã đơn (hộp hiện "Huỷ đơn ORD-…"); số tiền KHÔNG lưu lúc xin — máy chủ tính lúc duyệt.
5. **Duyệt**: `kiemDuyet` (có sẵn: hết hạn, đã xử lý, tự duyệt, vai trò theo cài đặt → 403 `CAN_CHU_QUAN`) → xác nhận (PIN / mật khẩu, ngoài giao dịch, có
   sẵn) → MỘT giao dịch: `chot` (UPDATE có điều kiện — duyệt hai lần chỉ một lần thắng) → `huyDonTrongGiaoDich` với người duyệt, thân = lý do + cách đã xin.
   Hàm huỷ hỏng (đơn đã huỷ / đơn đổi bước nên `cachHuyDon` không còn `hoan_ngoai_may` / thiếu chọn đồ đã pha vì thẻ vừa sang đang pha) → rollback cả hai,
   rồi một câu ghi riêng có điều kiện chuyển yêu cầu sang **`het_hieu_luc`** + lời lý do; trả 409 kèm lời ("Đơn đã đổi bước: tài xế đã lấy hàng — không huỷ
   được"). Đơn giữ nguyên. Lý do huỷ ghi vào đơn: "<lý do> · xin: <người xin>"; `cancelled_by` và người ở sổ hoàn = người duyệt.
6. **Từ chối** như in_gift (lý do bắt buộc) → đơn giữ nguyên.
7. **Hộp / dải**: `hop` + `tomTat` đọc theo từng loại (bỏ giả định "mọi yêu cầu là gift"): thẻ yêu cầu huỷ hiện mã đơn, tên khách, cách hoàn, **số tiền máy chủ
   tính** (cùng hàm tính số hoàn của `hoanVi`, chỉ đọc), lý do, người xin, còn n phút. `tomTat` trả thêm cho NGƯỜI XIN kết quả hôm nay của yêu cầu của chính mình
   (`ket_qua`: duyệt / từ chối / hết hiệu lực / hết hạn) → `ViecNoi` hiện dải "Đơn ORD-…: <người> đã duyệt — hoàn <cách> <số tiền> cho khách" hoặc lời từ chối,
   bấm ✕ ẩn (nhớ theo máy, khuôn dải "để biết"). Hộp Huỷ đơn: `giao.cach_huy` mang thêm `yeu_cau` đang chờ của đơn (id, còn n phút) → hộp hiện
   "Đã gửi, chờ duyệt (còn n phút)" thay nút gửi.

### Ca thử (bài mới `cong_cu/thu_HUYLIEN2B6.js` — đỏ trên code B1–B5)
- E1 nhân viên xin (tiền mặt) → chủ quán duyệt + PIN → đơn cancelled MỘT lần, `pos_hoan_tien_mat` 1 dòng đúng số / `cach = 'tien_mat'`, người = chủ quán, kho trả 1 lần,
  yêu cầu `duyet`; E1b cùng với chuyển khoản → `cach = 'chuyen_khoan'`, Đối soát đúng cột.
- E2 xin hai lần cùng đơn (tuần tự + đồng thời) → MỘT yêu cầu chờ; E2b đơn đã có yêu cầu chờ → hộp đọc được "còn n phút".
- E3 duyệt hai lần (tuần tự + đồng thời) → đúng một lần huỷ, lần sau 409 `DA_XU_LY`, sổ 1 dòng.
- E4 duyệt sau khi đơn đổi bước (thẻ → `dang_giao`) → 409, đơn còn completed, sổ 0 dòng, yêu cầu `het_hieu_luc`; E4b đơn đã bị huỷ chỗ khác → tương tự;
  E4c thẻ vừa sang `dang_pha` mà yêu cầu không có đồ đã pha → từ chối như E4.
- E5 quản lý duyệt khi cài "Chỉ chủ quán" → 403 `CAN_CHU_QUAN`, không tốn lượt mật khẩu; E5b cài "Quản lý hoặc chủ quán" → quản lý duyệt bằng mật khẩu → huỷ được
  (K5); E5c chính người xin không tự duyệt → 403 `TU_DUYET`.
- E6 nhân viên gửi `hoan_ngoai_may` thẳng vào `PUT /cancel` → 403; E6b quản lý (cài "Chỉ chủ quán") → 403; E6c quản lý (cài "Quản lý hoặc chủ quán") + mật khẩu
  đúng → 200, mật khẩu sai → lỗi mật khẩu có sẵn (K5 + chặn).
- E7 xin: đơn KHÔNG thuộc nhánh (có tài khoản / đơn quầy / 0đ) → 409; người tự huỷ được (chủ quán) xin → 409 `TU_HUY_DUOC`; không quyền `cancel_order` → 403;
  thiếu lý do / cách hoàn lạ / đang pha thiếu đồ đã pha → 400.
- E8 từ chối → đơn giữ nguyên, yêu cầu `tu_choi`; hết hạn 30 phút → `het_han`, xin lại được.
- E9 `tomTat` của người xin có `ket_qua` của yêu cầu mình (không thấy của người khác); chủ quán / quản lý được duyệt thấy id chờ của loại mới (kêu `duyet_huy`).
- E10 hộp Huỷ đơn THẬT (esbuild): nhân viên ở nhánh hoan_ngoai_may thấy form + "Gửi chủ quán duyệt" → gửi đúng thân; đã có yêu cầu → "Đã gửi, chờ duyệt (còn n
  phút)"; HopDuyet THẬT hiện thẻ huỷ đơn (mã đơn, số tiền, cách) và gửi duyệt đúng id. ViecNoi hiện dải kết quả.
- E11 route huỷ sau khi tách hàm: bài cũ thu_HUY1 / thu_GIAO1 / thu_HUYLIEN2 / thu_DONHOP1 xanh nguyên (hàm tách KHÔNG đổi hành vi).

### Đường song song (K4) · luồng hợp lệ (K5)
- K4: mọi chỗ đọc `pos_yeu_cau` đang giả định gift — `hop`, `tomTat`, `soIn`, `choThe`, `ghiHetHan`, `HopDuyet`, `ViecNoi` — grep `loai = 'in_gift'` và
  `docTheXin` rồi lọc theo loại; sổ in gift (`soIn`, `choThe`) giữ `loai = 'in_gift'`.
- K5: in_gift xin / duyệt / từ chối / hết hạn y nguyên (thu_VIECDUYET1 xanh); chủ quán tự huỷ tại quầy bằng PIN (B2) y nguyên; huỷ đơn thường / đơn có tài khoản
  không đi qua mục Việc.

### Đột biến dự kiến (thêm vào `dot_bien.py`)
BV-HUY-CHUNG-CHEP (duyệt tự chép UPDATE huỷ thay vì gọi hàm chung) · BV-KHOA-TRUNG (bỏ ON CONFLICT) · BV-CHOT-DIEU-KIEN (bỏ `trang_thai = 'cho'` khỏi `chot`
cho loại mới) · BV-KIEM-LAI-LUC-DUYET (bỏ kiểm cachHuyDon lúc duyệt) · VS-HET-HIEU-LUC-GIU-CHO · BV-DUOC-THEO-CAI-DAT (quản lý tự huỷ khi "Chỉ chủ quán") ·
VS-QL-KHONG-MAT-KHAU · BV-XIN-CAN-QUYEN · BV-TOM-TAT-KET-QUA · VS-KET-QUA-NGUOI-KHAC · BV-HOP-GUI-DUYET · BV-HOP-DA-GUI — mỗi cái một ca đỏ ở trên.

### Ngân sách B6
~220 dòng code (orders.js tách hàm ~30 · viec ~110 · giaoHang ~20 · màn ~60) + ~350 dòng thử. Cộng B1–B5 (~260 code thật) là VƯỢT ngân sách phiếu (~250) —
xin chủ quán chấp nhận phần vượt cho B6.

### Câu hỏi B6 (mình ghi sẵn đề xuất — bạn chỉ cần xác nhận)
1. **Ai được bấm "Gửi chủ quán duyệt"?** Đề xuất: người có quyền **Huỷ đơn** (`cancel_order` — cùng quyền thấy nút Huỷ ở quầy). Nhân viên không có quyền huỷ thì
   không thấy nút.
2. **Duyệt mà đơn đã đổi** (tài xế lấy hàng, đơn bị huỷ chỗ khác): yêu cầu chuyển sang **"Hết hiệu lực"** kèm lý do, đơn giữ nguyên, nhân viên thấy lời báo.
   Đề xuất: ok.
3. **Ngân sách vượt** ~220 dòng code cho B6. Đề xuất: ok.

