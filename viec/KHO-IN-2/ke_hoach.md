# KHO-IN-2 — kế hoạch

Việc thường (giao diện / in) → chạy thẳng, không chờ duyệt (phiếu + LUAT §7). Ngân sách ~500 dòng.

## Phần 1 · Tờ in (client)

**A (chọn).** Trong `XemPhieu.jsx` thêm thành phần `ToInPhieu({ dl, caiDat, kho, ban })` (xuất tên để bài thử vẽ thật) vẽ tờ in mới; màn xem phiếu
(`noiDung`) giữ nguyên, chỉ bỏ các nhánh `kho && …` chỉ dành cho giấy (IN LẠI, "Thực ra", dòng ký) vì giấy giờ do `ToInPhieu` vẽ. Lúc in (`kho` khác null)
tờ in được vẽ bằng `createPortal` vào `document.body` và đoạn kiểu chèn lúc in ẩn mọi con khác của `body` → không còn trang trắng thừa do phần màn bị
`visibility: hidden` vẫn chiếm chỗ. CSS mới trong `inPhieuKho.css` (lớp `kho-to-*`), luật cũ `.kho-in` / `.kho-ban` GIỮ cho bảng chốt `KiemKe.jsx`.
~150 dòng jsx + ~45 dòng css. Rủi ro: trình duyệt cũ — portal + ẩn bằng `display:none` chạy trên mọi trình duyệt hiện hành.

**B.** Viết mô hình thuần (cột, dòng, ô ký) ở `chung.js` + JSX mỏng ở XemPhieu. Thêm một tầng, ~+40 dòng, và dời chữ "Người pha / Quản lý" ra khỏi
XemPhieu làm đỏ thêm `thu_KHOGON2` A5b. Không chọn.

Bố cục mỗi liên (theo demo + phiếu "Đã chốt" 2):
- Đầu: tên quán + địa chỉ (`store_name`, `store_address` của GET /settings đang tải sẵn; rỗng thì không in) · TÊN PHIẾU in hoa (`TEN_LOAI`, PX = "PHIẾU XUẤT PHA CHẾ")
  · "Số: …" · giờ ngày năm (`tao_luc`) · nhãn liên (1 liên: không; 2: "LIÊN 1 · GIAO", "LIÊN 2 · LƯU"; liên 3 (tối đa 3 bản): "LIÊN 3") · "IN LẠI · LẦN n" khi `so_lan_in ≥ 2`.
- Thông tin 2 cột: Người lập (người · giờ) · Duyệt (người · giờ, nếu có) · Loại (PS: `TEN_SU_CO`) · Lý do · Ghi chú (nếu có).
- Bảng có cột, `thead` lặp mỗi trang, dòng không cắt ngang (`break-inside: avoid`):
  - DH / PN / PS / KK: [☐ chỉ DH] · # · Nguyên liệu · Lô · Hạn dùng · Số lượng. Cột Lô / Hạn dùng chỉ hiện khi có ít nhất một dòng có dữ liệu (DH không có lô / hạn →
    không in cột rỗng). KK: số lượng có dấu +/−.
  - PN và người xem được giá (máy chủ có gửi `tong_thanh_tien`): thêm Đơn giá (đ / đơn vị lưu) · Thành tiền + dòng Tổng — số của MÁY CHỦ.
  - PX: A bảng ☐ · # · Nguyên liệu · [Lô — vòng sửa 1: lô đã trừ, chỉ có sau duyệt] · Cần lấy; B mỗi món một tiêu đề (n nồi · x phần · hạn; "1 nồi = …") + bảng con Nguyên liệu · 1 phần · Cả mẻ;
    C bảng Món · Chuẩn · Thực ra "________".
- Ô ký 3 cột: "(ký, ghi rõ họ tên)", chỗ ký cao, vai, TÊN in sẵn: PN Người giao (trống) · Người nhận (`nguoi_tao`) · Quản lý / chủ quán (`nguoi_duyet`);
  PS / DH / KK Người lập (`nguoi_tao`) · Người nhận / dùng (trống) · Quản lý / chủ quán (`nguoi_duyet`); PX Người lấy hàng · Người pha (trống) · Quản lý (`nguoi_duyet`).
- Khổ: A5 mỗi liên một tờ (ngắt trang). A4: mỗi liên một tờ, giãn theo khổ. (Bản đầu có lớp `doi` ghép hai liên một tờ A4 — BỎ theo chủ quán chốt thêm
  23.12 21:10, phiếu việc commit cea56a90.)

## Phần 2 · Giá phiếu nhận (máy chủ)

**A (chọn).** `server/kho/duLieu.js` docPhieuNhap: CHỈ phiếu PN thêm `thanh_tien` mỗi dòng = `tongTien([{ so_luong: luong, don_gia }])` (dùng lại hàm làm tròn
đồng có sẵn), `don_vi_gia` (đơn vị lưu), và `phieu.tong_thanh_tien` = Σ thành tiền đã làm tròn (cũng qua `tongTien`, thiếu giá một dòng → null) — tổng trên giấy luôn
bằng cộng các dòng. `tinh.js` KHOA_GIA thêm `thanh_tien`, `tong_thanh_tien` (vòng sửa 1: + `don_vi_gia`) → nhân viên bị gỡ bằng `boGia` như mọi khoá giá. ~6 dòng.

**B.** Màn tự nhân `don_gia × luong`. Ít hơn 4 dòng nhưng trái LUAT §2 (quy tắc tiền ở máy chủ) và phải tự làm tròn ở màn. Không chọn.

## Ca thử ↔ nghiệm thu (cong_cu/thu_KHOIN2.js — đỏ trên gốc)
| Nghiệm thu (phiếu "Phải làm") | Ca |
|---|---|
| đầu phiếu + tên phiếu đúng loại | V1 (5 loại: tên quán từ Cài đặt, TÊN in hoa, số phiếu, ngày) |
| bảng đủ cột | V2 (PN/PS: # · Nguyên liệu · Lô · Hạn dùng · Số lượng; DH có ☐, không cột lô/hạn rỗng; PX A/B/C) |
| PN đơn giá / thành tiền / tổng ĐÚNG số máy chủ | S1–S3 (máy chủ thật: số tính tay, có dòng làm tròn 0,0015 × 333.333 = 500), V3 (vẽ đúng số đó) |
| PS / PX / DH / KK không chữ giá | V4 (dữ liệu của QUẢN LÝ — có don_gia / gia_von / tong_uoc_tinh — vẫn không "giá", không "…đ") |
| người không xem được giá không in giá PN | S4 (nhân viên: không `thanh_tien` / `tong_thanh_tien` / `don_gia` / `don_vi_gia`), V5 (vẽ phản hồi nhân viên: không cột giá) |
| tên người lập / duyệt dưới ô ký | V6 (đủ 3 bộ vai; ô chưa biết để trống) |
| 2 liên → 2 nhãn | V7 (1 liên không nhãn; 2 liên đúng 2 nhãn; 3 liên 3 khối) |
| "IN LẠI · LẦN n" còn | V8 (lần 3 → có ở mọi liên; lần 1 → không) — ngay trên / dưới ngưỡng 2 |
| khổ A5 / A4 (1B) | V9 (lớp đúng khổ ở 1 / 2 / 3 liên, không ghép) + C3, C4 (CSS: mỗi liên một tờ, thead lặp, dòng không cắt, A4 giãn) |
| tờ in vẽ lúc in, không trang thừa | C2 (portal + kiểu ẩn phần khác chèn cùng @page) |
| đột biến bỏ cột / in giá ở PS / mất tên ô ký BẮT | dot_bien.py |

K5 — phải KHÔNG đổi: màn xem phiếu (bài cũ KHO2c vẽ thật, KHOIN1, INTHU1, KHOGON2 phần màn), In thử dùng cùng tờ (`mau` → `setKho`, không POST /in),
bảng chốt KiemKe giữ luật CSS cũ (C3), DH `tong_uoc_tinh` giữ nguyên (S5), quản lý vẫn thấy `don_gia` như cũ (S5).

## Đường song song (K4)
- Mọi nơi vẽ chữ ký / IN LẠI / "Thực ra" trong XemPhieu (grep `kho &&`) — gom hết về `ToInPhieu`.
- Mọi phản hồi phiếu đi qua `traVe` → `boGia` (GET /phieu/:id, các đường ghi trả phiếu qua `traPhieu`) — khoá mới nằm trong KHOA_GIA nên mọi đường cùng gỡ.
- `KiemKe.jsx` dùng `.kho-in` / `.kho-ban` → không đổi luật cũ.
- In thử (Cài đặt › In phiếu, PHIEU_MAU loại PX) đi cùng `ToInPhieu`.

## Bài cũ phải sửa (LUAT §6.8 — hành vi chủ quán duyệt đổi)
- `thu_KHOIN1.js` B (số bản dựng trong khối in) + D4 (chữ ký dạng "________" cũ).
- `thu_GIAODIEN4b.js` A4b (đúng 2 ô ☐ → tờ in mới có thêm ô ☐ của bảng in).
- Bài nào khác đỏ khi chạy `npm test` sẽ truy nguyên trước (K2), chỉ sửa nếu là khoá bố cục in phiếu kho.

## Soát kế hoạch (agent phụ chỉ đọc, 23.12) — đã xử lý
1. Phạm vi: `tinh.js` KHOA_GIA nằm trong `server/kho/**`; sửa vì trường mới để in là khoá giá, phải gỡ cho nhân viên như mọi khoá giá. `dot_bien.py` đặt ở `viec/KHO-IN-2/`.
2. Cách ngắn hơn (giữ `.kho-in` / `.kho-ban`, không portal): KHÔNG theo — chủ quán than "phí giấy"; phần màn bị `visibility: hidden` vẫn chiếm chỗ → trang trắng
   thừa. Portal + ẩn con khác của `body` bịt đúng chỗ đó (thêm ~4 dòng). Các nhánh `kho &&` / `!kho &&` trong `noiDung` thành mã chết khi giấy do `ToInPhieu` vẽ → gỡ hết.
3. Ca bổ sung: V10 khối thông tin 2 cột (Người lập · Duyệt · Loại PS · Lý do · Ghi chú); V11 In thử (PHIEU_MAU) vẽ bằng cùng `ToInPhieu`; V3b quản lý xem PN có dòng
   thiếu giá → vẫn có cột giá, dòng đó "—", Tổng "—" (điều kiện cột giá = máy chủ CÓ gửi khoá tổng, kể cả null).
4. Đường song song: đổi tên khoá tổng thành `tong_thanh_tien` (không trùng `tong_tien` của hao hụt — haoHut.js). Lô số gắn ở `traPhieu` → bài thử đi qua route thật.
   `TEN_LOAI` không đổi (PX dùng hằng riêng) → `HopDuyet.jsx` TEN_PHIEU không lệch.

## Vòng sửa 1 (sau soát độc lập lần 1 — KHÔNG ĐẠT)
- Chữ in xám / đỏ: luật in chung `client/src/index.css` (@media print: `td, th` xám, `b` đỏ sẫm, `h4` đỏ) gắn thẳng thẻ, đè màu đen của khung → `.kho-to-in *` đen (C8).
- Hạn thành phẩm mất giờ: hạn = giờ làm + N ngày (`duLieu.hanLo`), máy so tới giây → thành phẩm (dòng có `san_pham_id`, phần B phiếu xuất) in "HH:MM dd/mm/yyyy";
  nguyên liệu giữ ngày như mẫu chủ quán duyệt (V2f). — SAI, đính chính ở vòng sửa 2: hạn nguyên liệu cũng là giờ nhận + N ngày (nhapHang → hanLo).
- Lô phiếu xuất (phiếu "chỉ cần tên, lô, lượng"): `docPhieu` PX gắn `lo` (lô đã trừ) vào dòng Tổng, `traPhieu` gắn số lô bằng `ganSoLo` có sẵn; bảng A thêm cột Lô
  khi có (S6, V2g). Trước duyệt chưa trừ lô → không cột Lô.
- Nhân viên không nhận `don_vi_gia` (S4). Bỏ code chết `.kho-in-a5/.kho-in-a4` + sửa ca KHOIN1 "B cỡ chữ" theo tờ mới. Sửa chú thích còn ý cũ.

## Vòng sửa 2 (sau soát độc lập lần 2 — KHÔNG ĐẠT, chỉ lỗi nhẹ)
- Hạn in giờ THEO DỮ LIỆU, không theo loại dòng: có giờ thì in "HH:MM dd/mm/yyyy", trừ hạn gõ theo ngày (lưu 23:59:59 — tinh.js chuẩn hoá) chỉ in ngày (V2f).
- Phiếu tự duyệt (phiếu nhận luôn tự duyệt — nhapHang tuDuyet; kiểm kê; người có quyền xuất không duyệt): nguoi_duyet = người lập → ô Quản lý trống để ký tay (V6e, dữ liệu máy chủ thật).
  — QUÁ RỘNG, sửa ở vòng sửa 4 (soát lần 3): chủ / quản lý cũng tự duyệt (DH trong hạn mức, PS / PX của quản lý, phiếu sửa của chủ, PS lúc bán của nhân viên…)
  và mẫu in tên họ. Máy chủ trả `duyet_quan_ly` (vai người duyệt ∈ owner / manager); ô Quản lý chỉ trống khi NHÂN VIÊN tự duyệt.
- Đổi tên ca D4 của thu_KHOIN1.js theo điều đang kiểm (bộ ô ký KY).
