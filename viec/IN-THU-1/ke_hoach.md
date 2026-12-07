# IN-THU-1 — kế hoạch (không chờ duyệt)

Đọc trong lượt này: `server/utils/hangDoiIn.js` (themMot 53, donHang 98, duLieuVe 111, tramNhan 131, tramXong 150, inLaiLenh 169, tomTat 202, danhSach 229),
`server/routes/in.js` (mọi route nhân viên chỉ `authenticate`, không `checkPermission`), `client/src/pages/TramIn/{index,VeTrang}.jsx`,
`client/src/utils/{inPhieu,hoaDon,tramIn}.js`, `client/src/components/InPhieu.jsx` (Tem / PhieuPhaChe), `CaiDat/InPhieu.jsx`, `Kho/XemPhieu.jsx`, `Kho/inPhieuKho.css`.

## Quyết định chính

**Đánh dấu lệnh thử — KHÔNG đổi bảng (không cần bước 072).** `pos_lenh_in.order_id` = `0` (`ID_THU`; `pos_orders` AUTOINCREMENT bắt đầu từ 1 nên không đơn thật nào là 0)
và `nguon = 'thu'` (cột `nguon` là TEXT không ràng buộc — `059_tram_in.js`). Phương án B (thêm cột `la_thu` bằng bước 072): thêm 1 file + `themCot` sao lưu bảng, mà
mọi truy vấn vẫn phải lọc → nhiều dòng hơn, rủi ro cao hơn. Chọn A. `rm` số 072: không tạo.

**Phần vẽ — dữ liệu từ máy chủ, chữ IN THỬ vẽ ở trang vẽ.** Trạm (`tram_in/`) không đổi: nó chuyển nguyên `lenh` cho trang `/tram-in/ve` (do POS phục vụ từ `client/dist` →
đổi client là trạm dùng bản mới, không phải cài lại). `duLieuVe(0)` → `duLieuThu()` trả ĐÚNG dạng `{ order, hoa_don, settings, nhom }` + một khoá `thu: true`.
`VeTrang.jsx` (trong Phạm vi): lệnh thử → bill: khung "IN THỬ — KHÔNG PHẢI ĐƠN" đầu mỗi liên; phiếu pha chế: dòng `ma` của tờ = chữ đó;
tem: dòng đầu `dau` = chữ đó (tem cao cố định 30 mm — dùng dòng `dau` có sẵn, không đẩy nội dung xuống). Không đụng `components/InPhieu.jsx`, `InvoicePrint`, `utils/hoaDon.js` (ngoài Phạm vi).

## Phần máy chủ (`hangDoiIn.js`, `in.js`)

| Việc | Cách | ~dòng |
|---|---|---|
| `ID_THU`, `CHU_IN_THU`, `THU_CHO_TOI_DA_GIAY` | hằng số có tên | 3 |
| `themThu(loai, nguoi)` | MỘT câu `INSERT … SELECT … WHERE NOT EXISTS (cho/dang_in cùng loại)` — chống bấm đua trong chính câu ghi; `changes` ≠ 1 → 409 `DANG_CHO_IN_THU` | 12 |
| `quayGuiThu(loai, nguoi)` | kiểm `loai ∈ LOAI` (400 `LOAI_TO_SAI`), trạm đã bật (409 `TRAM_CHUA_BAT` như POST /lenh) | 6 |
| `duLieuThu()` | đơn mẫu: 2 ly (1 ly có topping + ghi chú), giá mẫu; settings đọc chung với `duLieuVe` (tách `docCaiDatIn`) | 30 |
| `duLieuVe` | `orderId === ID_THU` → `duLieuThu()` | 1 |
| `donHang` | (a) `DON_DA_XOA` KHÔNG áp cho lệnh thử (đơn 0 không tồn tại → nếu không lọc, lệnh thử bị bỏ ngay) (b) lệnh thử `cho` quá 300 s (trạm tắt) → `bo` mã `THU_QUA_HAN` — tờ thử không được nằm chờ rồi tự ra giấy lúc nào không hay | 4 |
| `tramNhan` ORDER BY | lệnh thử xếp SAU mọi lệnh thật (không chen đơn khách) | 1 |
| `inLaiLenh` | lệnh thử → gọi lại `themThu` (không `themMot`: không có đơn, không "IN LẠI") | 3 |
| `tramXong` | giữ nguyên: câu JOIN `pos_orders` làm `l` rỗng với lệnh thử → KHÔNG ghi nhật ký hoá đơn / số HD. Có ca khoá (đột biến đổi JOIN → LEFT JOIN + bỏ điều kiện) | 0 |
| `routes/in.js` | `POST /thu` `{ loai }` — `authenticate` (cùng cổng mọi cửa nhân viên khác của màn Trạm in) | 5 |

Nơi đọc `pos_lenh_in` KHÁC đã rà (grep `pos_lenh_in` trong server/): `donThu.js` (xoá theo đơn — id 0 không bao giờ nằm trong), `backup.js` (sao lưu / không khôi phục — không đổi).
Lệnh thử KHÔNG hiện ở Lịch sử đơn: Lịch sử đơn đọc `pos_orders` + `demLanIn` (sổ `pos_so_hoa_don`/log hoá đơn), không đọc `pos_lenh_in` theo mã đơn 0. "IN LẠI · LẦN n" đơn thật không nhảy: `demLanIn(orderId)` đọc nhật ký hoá đơn — thử không ghi.
`tomTat` / `danhSach` GIỮ NGUYÊN: lệnh thử lỗi vẫn hiện ở thanh đỏ + màn Trạm in (A2: "lỗi máy in → báo lỗi như lệnh thường") — chủ quán đang thử máy thì cần thấy.

## Phần quầy

- `inTramApi.thu(loai)` trong `utils/api.js` (1 dòng).
- `TramIn/index.jsx`: khối "In thử" (liệt kê `LOAI` từ danh sách có sẵn `TEN_LOAI` của file — không viết ba chữ ở hai nơi), `dong()` hiện "In thử" thay mã đơn khi `nguon === 'thu'`, `donCho` loại lệnh thử (nút "In bằng máy này" cần đơn thật — đơn 0 không có). ~15 dòng.
- `TramIn/VeTrang.jsx`: chữ IN THỬ như trên. ~10 dòng.
- A4: `XemPhieu.jsx` nhận prop `mau` (một bản `dl` mẫu): `tai` đặt thẳng `dl = mau`, `inRa` bỏ `POST /in` (không đếm lần), ẩn Sửa / Huỷ / ThanhLui, nhãn nút "In thử A5/A4"; import `inPhieuKho.css` (khuôn in ở đó — Cài đặt không nạp `Kho/index.jsx` nên thiếu CSS in nếu không import). `CaiDat/InPhieu.jsx`: khối "In thử" gọi `<XemPhieu mau={PHIEU_MAU} />` với `PHIEU_MAU` (dữ liệu mẫu, tên phiếu "IN THỬ — KHÔNG PHẢI PHIẾU") đặt ở `utils/inPhieu.js` (đã có `DON_MAU` cùng loại, cùng file). ~25 dòng.

Phương án B cho A4: sinh HTML riêng + iframe in (như `inQuaIframe`). Trái "không chép khuôn" → loại.

## Ca thử (`cong_cu/thu_INTHU1.js`) ↔ Nghiệm thu

Mở máy chủ THẬT trên kho tạm (khuôn `thu_P17.js`), trạm giả = gọi `/may/nhan` với khoá trạm.

| Ca | Nghiệm thu |
|---|---|
| T1 mỗi loại (bill, tem, pha_che) → 200 + lệnh `cho`; trạm giả nhận: `lenh` đủ khoá như lệnh đơn thật, `du_lieu` khoá khớp (trừ `thu`), `may` đúng chế độ 2 máy và 3 máy (pha_che → bill / pc) | A1 A2 |
| T2 tem mẫu có topping + ghi chú; dữ liệu mẫu qua đúng hàm `dungBoIn` của client sinh được tờ (bill / tem / phiếu) có `IN THỬ`; hoá đơn mẫu cân tiền (tổng dòng = tổng) | A1 |
| T3 số `pos_orders`, `pos_order_items`, `pos_so_hoa_don`, `pos_invoice_logs`, đối soát / doanh thu (GET báo cáo), kho (không bảng kho đổi) KHÔNG đổi trước-sau cả khi trạm báo xong ok (bill) | A2 |
| T4 `/lenh` danh sách: lệnh thử `nguon=thu`, `order_id=0`; Lịch sử đơn (`GET /orders`) không có; `demLanIn` đơn thật không đổi; `in_lai=0` (không "IN LẠI") | A2 |
| T5 giới hạn: ngay dưới (chưa có lệnh chờ → 200), ngay trên (đang chờ → 409 `DANG_CHO_IN_THU`), loại khác vẫn được (K5), lệnh `da_in` xong → bấm lại 200, hai yêu cầu cùng lúc → đúng một | A3 |
| T6 quá hạn: lệnh thử chờ > 300 s → bo `THU_QUA_HAN` rồi bấm lại được; chờ 299 s còn nguyên | A3 / A2 |
| T7 lỗi máy: trạm báo `ok:false` → `loi`; KHÔNG tự thêm lệnh; `inLai` trên lệnh thử → lệnh thử mới, không có lệnh `in_lai` | A2 (luật 5) |
| T8 quyền: không vé → 401; vé trạm (`Tram`) → 401; mọi vai (staff / manager / owner) → 200 (màn Trạm in không có `checkPermission`) | A3 |
| T9 K5: đơn thật vẫn in: `POST /lenh` bill + tem + pha_che, `inLaiLenh`, tạm dừng App, thứ tự nhận (lệnh thử luôn sau lệnh thật), DON_DA_XOA vẫn bỏ lệnh đơn đã xoá | K5 |
| T10 tĩnh client: `VeTrang` có `CHU_IN_THU` cho cả 3 loại; `TramIn/index` khối In thử lặp `TEN_LOAI`; `inTramApi.thu`; `XemPhieu` mau KHÔNG gọi `/in`; `InPhieu` 2 nút "In thử A5/A4"; không `fetch` trần mới | A1 A4 |
| T11 vẽ thật (Chromium có sẵn, không có → CHƯA KIỂM): mở `/tram-in/ve` của máy chủ thật, `veTrang.ve(lenh thử)` → chữ IN THỬ nằm TRONG vùng từng tờ (cả bill, tem, phiếu) | A1 A6 (một phần) |

Đột biến (`dot_bien.py`): VS-/BV- cho từng vế — bỏ `NOT EXISTS`, đổi sang ngưỡng nới (≥ 2 chờ), bỏ lọc `DON_DA_XOA`, bỏ hạn 300 s, đổi `<` thành `<=`, bỏ xếp thử sau, `tramXong` đổi JOIN, bỏ `in_lai = 0`, `duLieuThu` thiếu khoá, bỏ `CHU_IN_THU` ở từng loại, `XemPhieu` gọi `/in` lại.

## Ngân sách
Máy chủ ~60 dòng, quầy ~50 dòng, thử ~250 dòng. Hơi vượt ~150 code vì A4 + hạn chờ + chữ IN THỬ ở trang vẽ; mỗi phần có lý do ở trên.

## Giữ ngoài phạm vi
Không `tram_in/`, không `components/InPhieu.jsx`, không bản mẫu, không "Tạm dừng in đơn App". Câu hỏi nghiệp vụ mở: không có (phiếu đã chốt đủ).

## Điều chỉnh so với phiếu (ghi để chủ quán biết)
- A5 ghi "quyền (không có quyền Trạm in → 403)": kho này KHÔNG có quyền riêng cho Trạm in (`routes/in.js` chỉ `authenticate`). Không tự đặt quyền mới — "cùng cổng" = đăng nhập. Ca T8 khoá: không vé / vé trạm → 401.
