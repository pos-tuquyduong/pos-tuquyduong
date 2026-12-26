# TIEN-THUA-2 — kế hoạch (CHỜ CHỦ QUÁN DUYỆT)

## Tóm tắt lời thường
Khách trả tiền mặt, quầy thiếu tiền lẻ: nhân viên nhập "khách đưa", máy hiện thêm MỘT nút (≤ 50.000đ). Khách có tài khoản → tiền thừa vào ví
ngay. Khách lẻ → bill in mã, khách nhập trong App trong 7 ngày. Két ghi đúng tiền khách đưa (trả lại 0đ). Đối soát có khối riêng
"Tiền thối không đủ": vào ví · chờ nhận · đã nhận · hết hạn (thành của quán). Dùng lại đúng cơ chế làm tròn (LAM-TRON-1/1b) — mã bill, cửa
nhập mã, dòng ví `tien_thua`, cách huỷ/hoàn — nhưng tiền thối có **cột riêng** trên đơn (không lẫn vào "làm tròn").

**Bạn cần làm:** đọc 8 câu ở mục "Câu hỏi cho chủ quán" (mỗi câu mình đã ghi đề xuất) → trả lời "đồng ý cả" hoặc sửa câu nào.

## Code đã đọc (lượt này)
- Đường thu tiền mặt quầy: `client/src/pages/BanHang/ThuTien.jsx` (nút "Đã nhận tiền" → `onThu`), `BanHangMoi.jsx:384-435` `chayPhien` →
  `thanhToanApi.chotPhien(id, { cash_received })` (`client/src/utils/api.js:596`, thân gửi nguyên) → `server/routes/thanh-toan.js:103-116` `/phien/:id/chot`
  → `server/utils/giuCho.js:183-215` `chotPhien` (dựng thân từ `phien.than` + `cash_received`, `change_amount`) → `server/routes/orders.js` taoDonGoc.
- Ghi đơn: `orders.js:1130-1140` làm tròn + `TIEN_KHACH_DUA_THIEU` + `tienTraLai`; `:1227-1258` INSERT; `:1264-1269` ví `tien_le` + `ghiMaBill` trong giao dịch;
  `:1513-1525` mã bill đơn thường (sau giao dịch).
- Mã bill: `server/utils/maBill.js` (8 số `crypto.randomInt`, hạn = `issued_at` + `nhandiem_han_gio` HIỆN TẠI); nhập mã `server/routes/kh/nhapMaBill.js`
  (cổng `nhap_luc IS NULL` + `tien_le_trang_thai = 'cho'`, kiểm `changes`, thua đua làm lại 1 lần); giới hạn lượt ở `kh/index.js` (chung 3 cửa mã bill).
- Bill: `server/routes/hoaDon.js:74-108` `dungMaNhanDiem`, `dungLamTron`; `client/src/utils/hoaDon.js:259-303` (dòng làm tròn, ô mã). App dùng CHUNG
  bộ dựng này (`server/utils/dongHoaDon.js` nạp `client/src/utils/hoaDon.js`) → dòng bill mới = khoá mới trong `hoa_don[]` của App.
- Két / Đối soát: `server/utils/doiSoat.js:144-164` `tienTheoSo` (tiền mặt thật = `cash_amount + lam_tron`), `:196` đơn thử, `:239-250` khối làm tròn
  (cùng MỘT câu SQL — H2 khoá số câu); `server/utils/donThu.js:90-93` cùng biểu thức; `client/src/components/DoiSoat.jsx:306-311`.
- Huỷ / hoàn / đơn thử: `server/utils/tienDaTra.js:41-45` `tienMatHoan`; `orders.js:1885-1916` `huyTienLe` (gọi ở `:2010`); hoàn có duyệt
  `server/hoan/duLieu.js:110-127`; đổi cách trả `server/routes/don-mo-rong.js:113` (CHỈ CK → TM, đơn CK không bao giờ có tiền thối — không đổi).
- Màn khách "Cảm ơn": `server/utils/manKhach.js:252-262` `dungCamOn` (máy chủ, trong Phạm vi); bản vẽ `client/src/pages/ManKhach/ManThu.jsx:92-95` (NGOÀI Phạm vi).
- Sổ ví: `server/routes/wallets.js:304` `LOAI_TINH_VAO_VI` đã có `tien_thua` (giữ hộ tự cộng); App `GET /vi` nhãn ở `server/utils/lichSuVi.js:35`.

## Phương án

### P1. Dữ liệu — tiền thối lưu ở đâu
| | A (chọn) — 3 cột mới trên `pos_orders` | B — cộng X vào `lam_tron` có sẵn |
|---|---|---|
| Cột | `tien_thoi INTEGER` (đồng), `tien_thoi_trang_thai TEXT` ('vao_vi' · 'cho' · 'da_nhan' · 'huy'), `tien_thoi_het_han TEXT` (giờ VN, chỉ khi 'cho') | không cột mới |
| File / dòng | bước `server/nang_cap/102_tien_thoi.js` ~15 dòng (themCot tự sao lưu bảng) | 0 |
| Rủi ro | phải cộng cột mới vào MỌI biểu thức tiền mặt thật (4 chỗ — đã grep, mục "Ảnh hưởng") | đổi nghĩa cột làm tròn: bill in "Làm tròn +42.000", hạn 24 giờ thay vì 7 ngày, Đối soát không tách được dòng — **trái mục Cấm** ("không đổi luật làm tròn") |

Chọn A. Hạn ghi THEO TỪNG ĐƠN lúc bán (`tien_thoi_het_han`): bill đã in "trước 30/12" thì đổi Cài đặt sau này không làm khách mất tiền (khác mã bill
hiện nay — tính theo cài đặt hiện tại; giữ nguyên cái cũ, không đổi). Đơn cũ: 3 cột NULL = không có tiền thối → mọi đường cũ y nguyên.

### P2. Hạn mã khi bill có cả điểm / tiền lẻ (24 giờ) và tiền thối (7 ngày)
| | A (chọn) — mỗi phần một hạn | B — cả mã 7 ngày |
|---|---|---|
| Hành vi | trong 24 giờ: nhận điểm + tiền lẻ + tiền thối; từ giờ 25 tới ngày 7: chỉ còn tiền thối | điểm + tiền lẻ cũng kéo dài 7 ngày cho riêng bill này |
| Dòng | `nhapMaBill.js` +~20 | +~10, nhưng phải sửa thêm `doiSoat.js` lt_cho/lt_het, `hoaDon.js` hạn ô mã |
| Rủi ro | thấp — luật cũ không đổi một chữ | đổi luật điểm / làm tròn đã chốt (Cấm) |

### P3. Trần + hạn
| | A (chọn) | B |
|---|---|---|
| | 2 khoá Cài đặt `tien_thoi_tran` = 50000, `tien_thoi_han_ngay` = 7 (seed `server/database.js` như `nhandiem_han_gio`), tên khoá + vị từ MỘT chỗ `server/utils/tienThoi.js` (khuôn `KHOA_TRAN_TANG`/`tranHopLe` của TANG-TAY-1); thẻ nhỏ trong Cài đặt, CHỈ chủ quán sửa | hằng số có tên trong code |
| Dòng | ~25 máy chủ + ~45 thẻ Cài đặt | ~3 |
| Lý do chọn A | phiếu ghi "hằng số có tên **trong Cài đặt**"; CLAUDE.md §6 "không viết số cứng — số nằm ở dữ liệu" | |

### P4. Máy chủ quyết số tiền (CLAUDE.md §5.1)
Quầy chỉ gửi cờ `giu_tien_thoi: true` kèm `cash_received` khi chốt phiên. Máy chủ tự tính **X = khách đưa − (cash_amount + lam_tron)** (cùng số
"trả lại" hôm nay), từ chối nếu: không phải tiền mặt · X ≤ 0 · X > trần · đơn nạp / gift card (câu Q4). Ghi `change_amount = 0`, `tien_thoi = X`.
- `chotPhien` (giuCho.js) GHI ĐÈ cờ bằng `them.giuTienThoi === true` — cờ lén cài trong `phien.than` lúc tạo phiên (kể cả phiên App) bị bỏ; chỉ route
  `/phien/:id/chot` (nhân viên, đã đăng nhập) đặt được. Webhook / xác nhận tay / đơn App không bao giờ đặt.
- Cổng nằm trong `taoDonGoc` (orders.js) → `POST /orders` thẳng cũng qua đúng cổng đó (một chỗ — không hai bản).
- Khách có SĐT → trong CÙNG giao dịch ghi đơn: `ghiVi` loại `tien_thua` +X (dùng lại loại có sẵn — giữ hộ / App `GET /vi` tự đúng), trạng thái 'vao_vi'.
- Khách lẻ → 'cho', `tien_thoi_het_han` = giờ bán + N ngày; mã bill sinh TRONG giao dịch (như tiền lẻ 'cho'); sinh mã hỏng (5 lần trùng) → **ném,
  rollback cả đơn** (tiền không chìa khoá thì không ghi — tiền lẻ hiện nay bỏ qua lỗi này, không sửa vì ngoài việc).
- Bấm hai lần / mạng gửi lại: phiên chỉ chốt MỘT lần (`vaoGiaoDich` cổng `cho → da_thu`, `lapLai` trả đơn đã ghi) → ví chỉ +X một lần.

### P5. Nhập mã trong App (`nhapMaBill.js`)
Thêm phần thứ ba bên cạnh điểm + tiền lẻ: tiền thối 'cho' còn hạn (`bây giờ ≤ tien_thoi_het_han`). Mã bị từ chối `MA_HET_HAN` chỉ khi MỌI phần đã hết
hạn. Ghi trong cùng giao dịch, cổng riêng `UPDATE … SET tien_thoi_trang_thai = 'da_nhan' WHERE id = ? AND tien_thoi_trang_thai = 'cho' AND status = 'completed'`
+ kiểm `changes === 1` rồi mới `ghiVi` (đúng khuôn tiền lẻ — bộ kiểm đã canh khuôn đó). Trả lời App: **không thêm trường** — `tien_thua` = tiền lẻ +
tiền thối vừa vào ví; `het_han_luc` = hạn muộn nhất còn nhận. Sau 24 giờ: `ly_do_diem` = `{ code: 'MA_HET_HAN', … "Điểm của mã đã hết hạn lúc …" }`.

### P6. Bill · màn kết thúc · màn khách
- `hoaDon.js` (máy chủ) thêm khối `tien_thoi { so_tien, trang_thai, het_han?, so_du_vi_sau? }`; `dungMaNhanDiem` thêm `tien_thoi` khi 'cho' còn hạn
  → ô mã LUÔN in (như tiền lẻ). `client/src/utils/hoaDon.js` 2 dòng mới: "Tiền thừa (không đủ tiền thối) +42.000 → vào ví" · "Tiền thừa +42.000 —
  nhập mã bill trong App trước 10:05 30/12". "Khách đưa / Trả lại" in 100.000 / 0.
- `ThuTien.jsx`: khi khách đưa > phải trả, dưới dòng "Trả lại X" thêm MỘT nút (chữ theo Đã chốt 1); X > trần → nút mờ + "Tiền thừa quá 50.000đ — trả
  lại bằng tiền mặt". Chạm lần 1 → nút đổi chữ "Khách đồng ý? Chạm lần nữa"; chạm lần 2 → thu (câu Q7). Màn kết thúc ghi "Tiền thừa 42.000 đã vào ví" /
  "… in mã trên bill".
- Màn khách: máy chủ `dungCamOn` gửi thêm `tien_thoi` (+ `vao_tk` hoặc `het_han_chu`), KHÔNG bao giờ mã. Vẽ trên màn khách là `ManThu.jsx` — NGOÀI
  Phạm vi, đang có MANKHACH-3 → câu Q6.

### P7. Đối soát (cùng MỘT câu SQL `vc` — H2 khoá số câu; không thêm câu)
- Két: biểu thức tiền mặt thật `cash_amount + COALESCE(lam_tron,0)` → `+ COALESCE(tien_thoi,0)` ở **4 chỗ** (doiSoat.js:145, :196; donThu.js:90, :93).
- Khối mới "Tiền thối không đủ" (DoiSoat.jsx, ngay dưới "Làm tròn tiền mặt"): vào ví · chờ nhận (còn hạn) · đã nhận · hết hạn (thành của quán). Theo
  ngày bán, cùng khuôn lt_vi / lt_cho / lt_het / lt_nhan.

### P8. Huỷ · hoàn · đơn thử (K4 — rà MỌI đường)
Đúng luật tiền lẻ đã chốt (QĐ 16.12): gom `huyTienLe` thành vòng lặp qua HAI phần (tiền lẻ · tiền thối) — một hàm, không chép. `tienMatHoan` cộng phần
tiền thối chưa vào ví (một hàm cho huỷ, trần hoàn có duyệt, `daTraSauHoan`). Câu Q3.
| Đường | Có TK ('vao_vi') | Khách lẻ 'cho' | Khách lẻ 'da_nhan' |
|---|---|---|---|
| Huỷ đơn (HUY-1) | để nguyên trong ví; hoàn = số đã trả cho hàng | → 'huy', trả lại tiền mặt cùng lúc huỷ, mã hết tác dụng | để nguyên |
| Đơn thử (DON-THU-2) | thu hồi: ví −X (có thể âm — X6) | → 'huy' | thu hồi ở ví người đã nhận |
| Hoàn có duyệt (HOAN-TIEN-2) | không đụng | đóng → 'huy' trước khi tính trần, đi theo khoản hoàn | không đụng |
| Đổi cách trả | không áp: chỉ CK → TM, đơn CK không có tiền thối (ca K5) | | |
| Gói / thẻ / điểm / kho | không đụng: tiền thối không phải tiền hàng (`total`, `tien_hang_diem`, gói, kho giữ nguyên) | | |

### P9. Hợp đồng App
`HOP_DONG_API_KH.md`: tăng `PHIEN_BAN` (66 → số kế tiếp của main lúc gộp), ghi `tien_thua` của `/nhap-ma-bill` gồm tiền thối, `het_han_luc` = hạn muộn
nhất, 2 khoá mới trong `hoa_don[]` (`tien_thoi_vi`, `tien_thoi`). Không xoá / đổi tên trường. Thư App KH: bản nháp `viec/TIEN-THUA-2/THU_APPKH.md`
(file `THONG_BAO_POS_GUI_APPKH_*.md` ở gốc nằm ngoài Phạm vi — chat chuyển).

## Câu hỏi cho chủ quán (mỗi câu có đề xuất — chỉ cần "đồng ý")
- **Q1 Tích điểm:** tiền thừa vào ví KHÔNG tích điểm (không phải tiền mua hàng); khi khách tiêu tiền ví sau này mới tích như QĐ 136. → đề xuất: đồng ý.
- **Q2 Đơn vừa làm tròn vừa thiếu tiền thối:** tách hai dòng trên bill và Đối soát; khách lẻ dùng MỘT mã nhận cả điểm + tiền lẻ + tiền thối. Điểm và
  tiền lẻ giữ hạn 24 giờ như cũ; từ giờ thứ 25 tới hết ngày thứ 7 mã chỉ còn nhận tiền thối. → đề xuất: đồng ý (P2-A).
- **Q3 Huỷ / hoàn / đơn thử:** theo đúng luật tiền lẻ đã chốt 16.12 (bảng P8) — tiền đã vào ví để nguyên khi huỷ; còn chờ thì trả lại tiền mặt lúc huỷ
  và mã hết tác dụng; đơn thử thu hồi. → đề xuất: đồng ý.
- **Q4 Đơn nạp tiền / mua gift card:** KHÔNG hiện nút (đơn riêng, không làm tròn — giữ cùng luật). → đề xuất: đồng ý.
- **Q5 Cài đặt:** thẻ "Tiền thối không đủ" hiện trần 50.000đ + hạn 7 ngày, CHỈ chủ quán sửa; đổi hạn không ảnh hưởng bill đã in (hạn ghi theo từng đơn).
  → đề xuất: đồng ý.
- **Q6 Màn khách:** lần này máy chủ gửi sẵn số tiền thối cho màn "Cảm ơn" (không gửi mã); phần vẽ trên màn khách (file `ManThu.jsx`) nằm ngoài Phạm vi
  và MANKHACH-3 đang sửa màn này → để MANKHACH-3 (hoặc việc nhỏ sau) vẽ câu "Tiền thừa 42.000đ đã vào tài khoản / nhận bằng mã trên bill trước …".
  Trong lúc chờ, màn khách hiện "Khách đưa 100.000 · Trả lại 0đ". → đề xuất: đồng ý, hoặc thêm `client/src/pages/ManKhach/ManThu.jsx` vào Phạm vi.
- **Q7 Xác nhận với khách:** không popup — chạm nút lần 1 đổi chữ thành "Khách đồng ý? Chạm lần nữa", chạm lần 2 mới thu (luật thiết kế: không popup
  nhiều bước). → đề xuất: đồng ý.
- **Q8 Ai được bấm:** mọi nhân viên đang thu tiền, không cần quyền riêng. Chốt chặn là két: máy ghi két = tiền khách đưa, nên bấm khống thì cuối ca
  két hụt đúng số đó và Đối soát ghi tên người thu. → đề xuất: đồng ý.

## Bảng tình huống lỗi (máy làm gì)
| Tình huống | Máy làm |
|---|---|
| X > trần (vd 60.000) | quầy: nút mờ + câu nhắc; máy chủ: 400 `TIEN_THOI_VUOT_TRAN`, phiên KHÔNG bị khoá (thu lại bằng tiền mặt được) |
| Khách đưa ≤ phải trả mà gửi cờ | 400 `TIEN_THOI_KHONG_CO` |
| Cờ với chuyển khoản / tài khoản / đơn nạp / gift | 400 `TIEN_THOI_KHONG_AP` |
| Quầy bấm "giữ tiền thối" 2 lần / mạng gửi lại | phiên chốt một lần → một đơn, ví +X một lần (lần 2 trả đơn đã ghi) |
| Lỗi giữa chừng ghi ví / sinh mã | rollback cả đơn — không có đơn nửa vời |
| Máy in hỏng sau khi ghi | đơn giữ nguyên (CLAUDE.md §5.2); in lại vẫn có mã + dòng tiền thối |
| Hai máy nhập cùng mã cùng lúc | cổng `nhap_luc IS NULL` + `tien_thoi_trang_thai = 'cho'` + `changes` → một người nhận, người kia `MA_DA_DUNG` |
| Quầy huỷ đơn đúng lúc khách nhập mã | cổng trạng thái đơn + `= 'cho'`: hoặc khách nhận (huỷ để nguyên), hoặc huỷ trước (mã báo đơn đã huỷ) — không bao giờ cả hai |
| Ngày 8 nhập mã | `MA_HET_HAN` (nếu điểm/lẻ cũng hết); Đối soát chuyển số sang "hết hạn — của quán" |
| Đoán mã | 8 số ngẫu nhiên an toàn + giới hạn lượt chung (10 / SĐT / giờ, 30 / IP / giờ) — dùng lại, không thêm |
| Khách A nhập mã bill của khách có SĐT B | không xảy ra: khách có SĐT không có ô mã (tiền vào ví B ngay); mã bill có SĐT → `BILL_SDT_KHAC` như cũ |

## Ảnh hưởng (LUAT §9.1)
**ĐỔI:** `pos_orders` +3 cột · 2 khoá Cài đặt mới · biểu thức tiền mặt thật 4 chỗ · `huyTienLe`, `tienMatHoan` · `nhapMaBill` · `hoaDon.js` (bill + App
`hoa_don[]`) · `dungCamOn` · Đối soát khối mới · thẻ Cài đặt · ThuTien / BanHangMoi / ManKetThuc · hợp đồng `PHIEN_BAN`.
**PHẢI GIỮ NGUYÊN (mỗi thứ một ca K5):** đơn không bấm nút (đủ tiền thối) y như hôm nay — `change_amount`, két, bill, mã bill · luật làm tròn (số, hạn
24 giờ, bill, Đối soát làm tròn) · đơn cũ (3 cột NULL) · nhập mã bill KHÔNG có tiền thối (trả lời y cũ) · doanh thu / điểm / `tien_hang_diem` ·
đổi cách trả · webhook / xác nhận tay / đơn App · sao lưu–khôi phục (cột mới đi theo bảng — kiểm bằng `thu_KHOIPHUC1.js`) · giả lập quầy (không gửi cờ
→ không đổi; giả lập KHÔNG phủ tiền thối — `cong_cu/gia_lap/` ngoài Phạm vi → ghi Phát hiện).
**Việc song song (§9.3):** người gác chặn `git ls-remote` → CHƯA rà được nhánh `viec/*` đang mở. Số bước 102 và `PHIEN_BAN` lấy tạm, đổi theo main lúc
gộp. Biết chắc đụng: MANKHACH-3 (màn khách — câu Q6). Chat xếp thứ tự gộp.

## Ca thử — `cong_cu/thu_TIENTHUA2.js` (khuôn `thu_LAMTRON1b.js`: máy chủ thật, kho libsql tạm, đồng hồ giả; số mong đợi viết TAY)
| # | Ca | Nghiệm thu | Đỏ trên gốc vì |
|---|---|---|---|
| T1 | khách đưa 100.000, phải trả 60.000 (X 40.000), có TK, cờ → 200, ví +40.000 đúng MỘT dòng `tien_thua`, `change_amount` 0 | TK ví +X | chưa có cờ / cột |
| T2 | như T1 gửi lệnh chốt lần 2 (lapLai) → cùng đơn, ví vẫn +40.000 | bấm 2 lần không cộng 2 | |
| T3 | X 50.000 (đúng trần) → 200; X 51.000 → 400 `TIEN_THOI_VUOT_TRAN`, không đơn, ví không đổi | trần (ngay trên + ngay dưới) | |
| T4 | khách lẻ X 40.000 → 'cho', có mã bill, `tien_thoi_het_han` = +7 ngày đúng giây | mã hạn 7 ngày | |
| T5 | nhập mã ngày 7 (đúng giây hết hạn) → ví +40.000; ngày 7 + 1 giây (mã khác) → `MA_HET_HAN`, Đối soát "hết hạn" = 40.000 | ngày 8 hết hạn, của quán | |
| T6 | nhập mã lần 2 (cùng SĐT → `da_nhan_truoc`, không cộng; SĐT khác → `MA_DA_DUNG`) + hai lần nhập song song → ví +40.000 đúng một lần | nhập 2 lần / đua | |
| T7 | két ngày = Σ tiền khách đưa (T1 + T4: 200.000) ; Đối soát khối tiền thối khớp từng số, lệch 0 | két · Đối soát 0 lệch | |
| T8 | máy chủ tự tính: quầy gửi `change_amount` / số X giả → bỏ qua, X theo `cash_received − (cash_amount + lam_tron)` | §5.1 | |
| T9 | cờ trong `phien.than` (lúc tạo phiên) nhưng chốt không cờ → KHÔNG giữ tiền thối | đường lén | |
| T10 | cờ với chuyển khoản / đơn nạp / khách đưa thiếu → 400 đúng mã | | |
| T11 | bill: khối `tien_thoi` + ô mã in khi 'cho'; App `hoa_don[]` có khoá mới; mã KHÔNG có trong `dungCamOn` | bảo mật / bill | |
| T12 | đơn vừa tròn lên vừa tiền thối (vãng lai 42.501 đưa 80.000): 24 giờ đầu nhận 499 + điểm + tiền thối; giờ 25 chỉ tiền thối | Q2 | |
| T13 | huỷ: TK → ví giữ +X, hoàn đúng; lẻ 'cho' → 'huy', tiền mặt trả lại gồm X, nhập mã sau huỷ → từ chối; đơn thử → ví −X | K4 huỷ / thử | |
| T14 | hoàn có duyệt đơn lẻ 'cho' → 'huy', trần gồm X; nhập mã sau đó không nhận | K4 hoàn | |
| K5a | đơn đủ tiền thối, KHÔNG cờ → `change_amount` = khách đưa − phải trả, 3 cột NULL, két như cũ | luồng thường | (xanh cả gốc — ca giữ) |
| K5b | nhập mã bill đơn chỉ làm tròn (không tiền thối) → trả lời y LAM-TRON-1b | | |
| K5c | đổi cách trả CK → TM vẫn chạy | | |
Bài cũ chạy lại: `thu_LAMTRON1.js`, `thu_LAMTRON1b.js`, `thu_HOANTIEN2.js`, `thu_DOISOAT*.js`, `thu_KHOIPHUC1.js`, `thu_HOPDONG_KH.js`, giả lập, `npm test -- --day-du`,
`bash ban_mau_pos/chay_thu.sh` (đụng màn Bán hàng), `node tu_chay/cong.js chay`. Bộ kiểm: THÊM một phép canh khuôn cổng `tien_thoi_trang_thai = 'cho'` + `changes`
trong nhapMaBill (như phép dòng 522) — không sửa phép cũ.

## Đột biến dự kiến (`viec/TIEN-THUA-2/dot_bien.py`)
`BV-TRAN` (bỏ kiểm trần) · `VS-TRAN-BANG` (`>` thành `>=` — đúng trần bị chặn) · `BV-TU-TINH` (lấy X từ thân quầy) · `BV-GHI-DE-CO` (chotPhien không ghi đè cờ)
· `BV-CONG-NHAP` (bỏ `AND tien_thoi_trang_thai = 'cho'`) · `VS-CHANGES` (bỏ kiểm `changes`) · `VS-HAN-7` (hạn 6 ngày) · `BV-KET` (bỏ `tien_thoi` khỏi biểu thức két)
· `BV-HUY-THOI` (huyTienLe chỉ xét tiền lẻ) · `BV-HOAN-THOI` (tienMatHoan bỏ tiền thối) · `VS-DIEM-25H` (điểm vẫn cộng sau 24 giờ) · `BV-ROLLBACK-MA` (mã null không ném).

## Ước lượng dòng
máy chủ ~260 (orders 45 · tienThoi.js 40 · nhapMaBill 30 · hoaDon 25 · doiSoat 20 · donThu 4 · tienDaTra 8 · giuCho/thanh-toan 6 · manKhach 6 · bước 102 15 ·
database seed 2 · settings 15 · huyTienLe 25) · quầy ~120 (ThuTien 35 · tinh.js 15 · BanHangMoi 10 · ManKetThuc 8 · hoaDon.js 12 · DoiSoat 8 · thẻ Cài đặt 35)
· bài thử ~500 · bộ kiểm ~6 · hợp đồng + thư ~40. **Tổng ~930** — dưới ngưỡng ~1.000, không tách. Nếu chủ quán muốn gọn hơn: bỏ thẻ Cài đặt (P3-B) bớt ~45.

## Soát kế hoạch (agent phụ chỉ đọc, 23.12) — bổ sung, THẮNG các mục trên khi lệch
Máy đã đọc lại từng điểm agent nêu (file:dòng dưới đây đọc trong lượt này).
1. **Ngoài Phạm vi:** thẻ Cài đặt cần `client/src/pages/Settings.jsx` (import thẻ `:13-21`, danh sách thẻ, nhánh chọn thẻ) — KHÔNG có trong Phạm vi.
   → **Đổi P3 sang B-gọn:** 2 khoá `tien_thoi_tran` = 50000, `tien_thoi_han_ngay` = 7 seed trong `server/database.js` (nằm trong dữ liệu Cài đặt, không số
   cứng trong code), tên khoá + phép đọc một chỗ `server/utils/tienThoi.js`; CHƯA có ô sửa trên màn Cài đặt. Bớt ~45 dòng. **Q5 sửa lại:** muốn có ô sửa
   trần / hạn trên màn Cài đặt thì thêm `client/src/pages/Settings.jsx` vào Phạm vi (đề xuất: chưa cần — trần / hạn đã chốt, không đổi).
2. **Màn khách gọn hơn:** `ManThu.jsx:93-95` ĐÃ vẽ `c.tien_thua` + `c.het_han_chu`. → `dungCamOn` (manKhach.js:252-262) gộp tiền thối khách lẻ vào
   `tien_thua` có sẵn, `het_han_chu` = hạn SỚM NHẤT còn nhận (khách nhận trước giờ đó thì nhận đủ) — khách lẻ hiện được NGAY, không sửa ManThu, không
   chờ MANKHACH-3. Khách có tài khoản: màn khách hiện "Trả lại 0đ" (chưa có câu "đã vào tài khoản" — phần đó vẫn chờ MANKHACH-3, Q6 thu hẹp lại).
   `dungBuocThu` (manKhach.js:276-278, TRƯỚC khi chốt) giữ nguyên: lúc đó "trả lại X" đúng là số còn nợ khách, nhân viên chưa quyết.
3. **Giữ cột `tien_thoi_het_han`** (agent đề xuất bỏ, tính từ `created_at` + cài đặt như lt_cho): giữ, vì bill in ngày hết hạn — đổi cài đặt sau này không
   được làm khách mất tiền. Chi phí: 1 cột, SQL Đối soát còn gọn hơn (so thẳng cột).
4. **Đường song song bổ sung vào P4 / P6 / P8:**
   - Tờ dự phòng `orders.js:1563-1576` (chữ ô mã dựng ở máy chủ): `thua` cộng tiền thối, `!m.diem && !thua` phải tính cả tiền thối (đơn chỉ có tiền thối
     vẫn có ô mã), giờ hết hạn = hạn muộn nhất còn nhận. Vẽ tờ ở `InvoicePreview.jsx` (ngoài Phạm vi) KHÔNG cần sửa — chỉ đọc chuỗi máy chủ dựng. Ca T11b.
   - `BanHangMoi.jsx:355` (dự phòng khi không đọc lại được đơn): `change_amount` = 0 khi giữ tiền thối. `tinh.js:40` `soDuSauDon`: cộng X khi tiền thối
     'vao_vi' (màn kết thúc hiện đúng số dư sau đơn). Ca T15 (bài thử dựng hàm thuần tinh.js).
   - `orders.js:1134-1139`: hôm nay máy chủ chỉ tự tính "trả lại" khi `lam_tron ≠ 0`, còn lại tin số quầy. Cổng tiền thối tính X ĐỘC LẬP với `coKiemDua`
     (đơn không làm tròn cũng do máy chủ tính) — ca T8 dùng đơn KHÔNG làm tròn.
   - **Xoá đơn** `orders.js:2173-2271` (chỉ chủ quán): đơn completed → `hoanVi` → `chiaHoan` → `tienMatHoan` (`:1862`) — phần tiền thối 'cho' tự đi theo
     khoản hoàn (cùng hàm, như tiền lẻ hôm nay); mã mất theo đơn (nhập mã → không thấy đơn). 'vao_vi' để nguyên trong ví (như tiền lẻ). Thêm dòng P8 + ca T13b.
   - Duyệt hoàn cũ `refunds.js:154-190`: bắt buộc có SĐT (`:165`) → chỉ gặp đơn 'vao_vi', tiền thối để nguyên trong ví (như tiền lẻ); không gặp 'cho'. Ca K5d.
5. **Ca / đột biến thiếu:**
   - Vế "nút" của trần: hàm thuần `tienThoiQuay({ dua, tm, tran })` trong `client/src/pages/BanHang/tinh.js` (ThuTien chỉ gọi hàm này để mờ nút) — ca T3b
     (49.999 / 50.000 sáng, 50.001 mờ) + đột biến `VS-NUT-TRAN`.
   - Thêm đột biến `BV-KHONG-CO` (bỏ chặn X ≤ 0) và `BV-KHONG-AP` (bỏ chặn chuyển khoản / nạp / gift) — mỗi vế chặn một đột biến (T10 bắt).
6. Ước lượng sau bổ sung: bỏ thẻ Cài đặt (−45), thêm tờ dự phòng / dự phòng quầy / hàm nút (+20) → **tổng ~905 dòng**.

## Bổ sung sau duyệt 24.12 (chủ quán duyệt — phieu.md mục "Chủ quán duyệt kế hoạch — 24.12.2026"; THẮNG mọi mục trên khi lệch)
**Q2 — MỘT số.** Đơn có cờ `giu_tien_thoi` KHÔNG làm tròn: `lam_tron` = NULL, `tien_le_trang_thai` = NULL, X = `cash_received − cash_amount` (tổng chính
xác; vd 42.501 đưa 80.000 → X = 37.499). Trần so với X. Đơn không cờ: làm tròn y hôm nay. Hệ quả (gọn hơn kế hoạch cũ):
- `taoDonGoc`: `tron = coTienThoi ? null : lamTronTienMat(...)` — cổng `TIEN_KHACH_DUA_THIEU` / `tienTraLai` cũ không chạy cho đơn cờ (tron null).
- `/phien/:id/chot` (thanh-toan.js): đơn cờ kiểm "khách đưa > còn lại" theo số CHÍNH XÁC thay cho số đã tròn (máy chủ taoDonGoc kiểm lại).
- Bỏ ca T12 cũ (tròn + thối cùng đơn) → **T12 mới:** vãng lai 42.501 đưa 80.000 có cờ → `lam_tron` NULL, X 37.499, két 80.000; TK 42.501 đưa 90.000 → X 47.499
  vào ví, KHÔNG dòng `tien_le`. Đột biến `BV-KHONG-TRON` (đơn cờ vẫn làm tròn).
- Nhập mã: hai phần như cũ (điểm 24 giờ · tiền thối 7 ngày) — phần tiền lẻ không bao giờ đi cùng tiền thối. Từ giờ 25 tới ngày 7: chỉ tiền thối.
- Quầy (`tinh.js` `tienThoiQuay`): X = khách đưa − phải trả CHÍNH XÁC; nút hiện khi X > 0 (kể cả khi khách đưa < số đã tròn mà > số chính xác — vd vãng lai
  tròn xuống), mờ khi X > trần.
**Q5 — ô Cài đặt (chỉ chủ quán).** Khoá `tien_thoi_tran` (mặc định 50000, hợp lệ số nguyên 1.000–200.000), `tien_thoi_han_ngay` (mặc định 7, 1–30). Một chỗ:
`server/utils/tienThoi.js` (`KHOA_TRAN`, `KHOA_HAN`, `chuanTran`, `chuanHan`, `docCauHinhTienThoi`). `PUT /settings`: khoá `tien_thoi_*` → không phải
`owner` 403 `CHI_CHU_QUAN`; khoá lạ / ngoài khoảng → 400 `CAI_DAT_KHONG_HOP_LE`, không ghi gì (khuôn TANG-TAY-1 ngay trên). Đọc sai / trống → mặc định.
Thẻ `client/src/pages/CaiDat/TienThoi.jsx` (~50 dòng) gắn vào `Settings.jsx` cạnh thẻ tích điểm, chỉ chủ quán thấy ô sửa. Đổi số chỉ áp đơn mới (hạn ghi theo đơn).
Ca **T16:** quản lý PUT → 403; chủ quán 999 / 200.001 / 0 ngày / 31 ngày → 400; 1.000 / 200.000 / 1 / 30 → 200 (ngay trên + ngay dưới); đổi hạn 7 → 3
sau khi bán → đơn cũ vẫn hạn 7. Đột biến `BV-CHI-CHU` (bỏ cổng owner), `VS-KHOANG` (nới 200.000 → 2.000.000).
**Q6 — màn khách có TK.** `dungCamOn` gửi `tien_thoi_vao_tk: X` (khách có TK) / gộp vào `tien_thua` + `het_han_chu` (khách lẻ — ManThu đã vẽ). `ManThu.jsx`
vẽ "Tiền thừa X đã vào tài khoản" — **CHỈ sửa sau khi chat báo MANKHACH-3 đã gộp** (máy làm phần máy chủ + mọi phần khác trước; tới lúc đó ghi `## Câu hỏi`
"chờ MANKHACH-3" và dừng phần ManThu). Ca **T17:** `dungCamOn` của đơn TK có `tien_thoi_vao_tk`, không bao giờ có mã.
**Ước lượng sau duyệt:** +50 (thẻ Cài đặt) +15 (cổng PUT) +8 (ManThu) −15 (bỏ phần tròn + thối cùng đơn) → **~965 dòng**, dưới ngưỡng.

### Bổ sung 24.12 12:55 — điểm cũng 7 ngày, chữ "tiền trả lại" (THẮNG mục Q2 của phieu.md và mọi mục trên khi lệch)
Chủ quán (nguyên văn, chat POS bàn 52 chuyển): **"Q2: điểm cũng 7 ngày (thay “tiền thối” bằng “tiền trả lại”)"**. Hai ý:
1. Đơn khách lẻ mà nhân viên bấm nút "không đủ tiền trả lại" → mã bill nhận CẢ điểm và tiền trong **N ngày** (Cài đặt, mặc định 7) — chỉ đơn bấm nút;
   đơn thường điểm vẫn 24 giờ như cũ.
2. Mọi chữ người dùng thấy (nút, bill, màn kết thúc, màn khách, Đối soát, thẻ Cài đặt, câu lỗi) dùng **"tiền trả lại"** thay "tiền thối". Tên cột / biến /
   mã lỗi trong code giữ nguyên (`tien_thoi*`, `TIEN_THOI_*`).

**Cách làm (đơn giản hơn bản trước — một mã một hạn):** hạn mã của đơn có `tien_thoi_het_han` = chính cột đó (cho cả điểm lẫn tiền); đơn khác = giờ in +
`nhandiem_han_gio` như cũ. Một hàm `hetHanMaDon(don, issuedAt, hanGio)` / `conHanMaDon(...)` trong `utils/maBill.js`; cửa nhập mã, bill (ô mã + tờ dự phòng),
màn khách cùng gọi. Bỏ thiết kế "hai phần hai hạn" trong nhapMaBill (mục Q2 cũ, "điểm 24 giờ — ly_do_diem MA_HET_HAN"): `MA_HET_HAN` khi quá hạn của mã.
**Ca thử thay T12c:** đơn bấm nút khách lẻ có điểm — nhập mã đúng giây ngày 7 → nhận cả điểm (số tính tay) và tiền; đơn bấm nút khác nhập ở ngày 7 + 1 giây →
`MA_HET_HAN`, ví 0. Ca **K5c:** đơn thường (không bấm nút) có điểm — 24 giờ + 1 giây → `MA_HET_HAN` (luật cũ không đổi). Đột biến `VS-DIEM-7` (hạn mã của đơn bấm
nút quay về 24 giờ) thay `VS-DIEM-25H`. Bài thử khoá chữ "tiền trả lại" ở câu lỗi máy chủ + dòng bill + thẻ Cài đặt; không chữ "tiền thối" nào ra màn hình.

## Bổ sung 25.12 — ô "Tiền mặt" ở Báo cáo › Hàng ngày (chủ quán "BC: A+B" 25.12 20:54 — phieu.md mục cuối THẮNG)
Kế hoạch đã duyệt (việc làm thẳng). Phần đổi:
- `server/routes/reports.js` `COT_CACH_TRA` (MỘT danh sách cho `/daily` + `/sales`): `cash` = `cash_amount + COALESCE(lam_tron, 0) + COALESCE(tien_thoi, 0)` (cùng biểu thức
  két `doiSoat.js cauDongTienSo`); thêm MỘT cột `tien_thoi` = `COALESCE(tien_thoi, 0)` → `tien_thoi_revenue` (`/daily`), `tien_thoi` / `total_tien_thoi` (`/sales`).
  Doanh thu (`SUM(total)`) KHÔNG đổi. ~4 dòng.
- `client/src/pages/Reports.jsx` `TheCachTra`: `tien_thoi > 0` → hai dòng nhỏ "gồm X bán hàng" + "+ Y khách để lại tiền thối" dưới số lớn; câu công thức đổi theo phiếu;
  `= 0` → y cũ. ~6 dòng. Dựng lại `client/dist`.
- `server/utils/doiSoat.js` chú thích LAM-TRON-1 trên `cauDongTienSo` → gồm `tien_thoi` (1 dòng). `trang_thai.md`: `104_tien_thoi` → `105_tien_thoi`.
- `cong_cu/khop/bang_noi.js` BC: xếp `tien_thoi_revenue` (SUY — như C1; luật 6.7, khoá danh sách trường của khop). 1 dòng.
- Phương án B (ô riêng "Khách để lại") — chủ quán đã loại ("KHÔNG làm ô riêng").
Rà K4 (grep `cash_revenue|COT_CACH_TRA|TheCachTra|total_cash`): reports.js (2 cửa dùng chung), Reports.jsx (1 chỗ vẽ), khop bang_noi / doc_noi (đơn khop không có
tien_thoi → số không đổi), thu_SUATIEN1 / NAP1 / GIAO3 / KHOPTIEN2 / KENH1a (đơn không có tien_thoi → không đổi). `thuc_thu` đã lấy từ soSach (két) — không đổi.
Ca thử (`thu_TIENTHUA2.js` [D2] + cuối bài), số viết tay:
- BC1 ngày 24/12 (có đơn bấm nút + đơn làm tròn k5b): `cash_revenue` = két Đối soát cùng ngày (so BẰNG).
- BC2 cùng ngày: `tien_thoi_revenue` 254.998; doanh thu 526.503 (không cộng tiền để lại); công thức (Tiền mặt − để lại) + … − Làm tròn = Doanh thu.
- BC3 `/sales` cùng ngày: dòng kỳ + tổng cùng số (MỘT danh sách cột).
- BC4 28/12 sau [G]: đơn huỷ / đơn thử / đơn xoá không vào: chỉ đơn hoàn g5 → tiền mặt 100.000, để lại 40.000, doanh thu 60.000.
- BC5 (K5) ngày chỉ đơn thường (60.000 đưa 100.000 + 42.501 làm tròn 43.000): tiền mặt 103.000 = két, để lại 0.
- UI1 / UI2 (K5) / UI3 `TheCachTra` vẽ thật (esbuild, khuôn thu_SUATIEN1 [D]): hai dòng tách + câu mới; bằng 0 → y cũ (so BẰNG với bản không có trường); có cả làm tròn.
Đột biến: BV-BC-CASH (bỏ tien_thoi khỏi cash) · VS-BC-DOANH-THU (cộng tien_thoi vào doanh thu) · BV-BC-COT (bỏ cột tien_thoi) · BV-BC-DONG-TACH (bỏ dòng tách) ·
VS-BC-LUON-TACH (luôn hiện dòng tách) · VS-BC-CONG-THUC-CU (giữ câu cũ khi có tiền để lại).
