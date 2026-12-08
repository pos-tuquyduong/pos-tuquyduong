# NHU-CAU-BANG-1 — kế hoạch

> **Đã đổi ở các vòng sửa (xem `trang_thai.md`)** — câu gạch ngang bên dưới là quyết định CŨ, đừng làm lại theo nó:
> xếp "Ít nhu cầu" theo nhu cầu ĐÃ LƯU; chỉ CHUỘT rời khung mới xoá vệt tô; bỏ `nc-nhan` và `min-height` của ô; đã sửa bài cũ
> `thu_NHUCAU1.js` (A3f, A3i3) và `thu_DTDINH1.js` (A2g); A3 đo thêm màu tô bằng Chromium (C4).
> Vòng sửa 4: màu của bảng dùng biến bảng màu (`--lam-nhat`, `--kem`, `--trang` — GIAO-DIEN-4), ca M1 chặn mã màu cứng; bỏ lớp `nc-chon`.

Bản demo (artifact 11f96049…) KHÔNG đọc được: người gác chặn công cụ artifact (`[CC-LA]`). Kế hoạch chép hành vi theo mục Nghiệm thu
của phiếu (đủ chi tiết: cột, xếp, lọc, dòng nhóm, dính) — ghi ở CHƯA KIỂM để chủ quán so tay với bản demo.

## Đã đọc (main f17fa62e, HEAD 7510794)
- `client/src/pages/CaiDat/NhuCau.jsx` 83–95 (bảng tick: `cot`, `ncCua`, `monDoi`, `tick`, `luuBang`, `dsMon`), 158–194 (vẽ `.nc-bang` > `.nc-dau` + `.nc-hang` grid).
- `client/src/index.css` 1073–1092: grid `minmax(140px, 1fr)` → ô bị đẩy sát mép phải; điện thoại ẩn `.nc-dau`, hiện `.nc-nhan`.
- `server/utils/nhuCau.js` 52–55: món có `category` (mã nhóm, NOT NULL — `server/database.js:171`), xếp `sort_order, name`.
- `server/routes/products.js:297` GET `/products/nhom` (chỉ `authenticate`): `{ data: [{ ma, ten, thu_tu, … }] }` xếp `thu_tu, id` — NGUỒN tên + thứ tự nhóm
  (cùng nguồn `Kho/DanhSachMon.jsx:39`), gọi qua `api.get` có sẵn. Không đổi máy chủ.
- `cong_cu/thu_NHUCAU1.js` 454–591 (bài cũ, phải còn XANH): A3e món tắt bán nằm cuối + `mo`; A3e4 tìm "tra"; A3f ô tick chứa chữ tên nhu cầu
  (`.nc-nhan`); A3i3 đúng 2 khối `.nc-o {` (height 40px / min-height 40px); A3d7 `bao` có `loi` khi Lưu hỏng; api `get` giả ném 404.

## Phần 1 — lọc / xếp (A4, A5, A6)
- A: viết thẳng trong NhuCau.jsx (~35 dòng). B: tách phép tính thuần `client/src/pages/CaiDat/nhuCauBang.js` (~~`boDau`,~~ `KIEU_XEP`, `dsNhom`,
  `locXep`, ~35 dòng; `boDau` NHẬP từ `Kho/chung.js`, không chép) + NhuCau.jsx gọi. **Chọn B**: cùng số dòng, bài thử gọi thẳng hàm thuần (thứ tự xếp, ca hoà, ca món ẩn) — đúng luật mục
  nghiệp vụ "tinh.js có bài thử"; màn chỉ vẽ.
- `ncCua(m)` (tính cả thay đổi chưa lưu) là MỘT vị từ cho: lọc "chỉ món chưa gắn", ~~xếp "Ít nhu cầu trước"~~, số món mỗi cột (K4 — BAN-HANG-1).
  Vòng sửa 1: xếp "Ít nhu cầu trước" theo ĐÃ LƯU (`m.nhu_cau`) — bấm ô thì hàng không nhảy dưới ngón tay.
- `doi` vẫn khoá theo id món, `monDoi` vẫn tính trên MỌI món → lọc/xếp không làm mất thay đổi, "Lưu (n món)" đếm cả món đang bị lọc. `luuBang` không đổi.
- Tải nhóm hỏng: KHÔNG báo bằng thông báo nổi (bài cũ A3d7 đếm `loi` trong `bao` — báo nổi sẽ làm A3d7 xanh oan); hiện dòng chữ ngay trong
  dòng công cụ "Chưa tải được tên nhóm … — nhóm hiện theo mã", nhóm lạ xếp sau theo mã. Không nuốt lỗi im lặng.

## Phần 2 — bảng (A1, A2, A3, A7)
- A: giữ grid từng hàng (mỗi hàng một grid riêng → cột tên rộng theo nội dung thì hàng lệch cột). B: `<table>` — cột tự rộng theo ô rộng nhất,
  `thead th` dính trên, `td.nc-ten-mon` dính trái, ô góc dính cả hai; bảng rộng theo nội dung → ô đứng sát tên. **Chọn B** (ít CSS hơn, đúng A2).
- Tên dài: khối trong ô `max-width: 320px` (máy tính) / 140px (390 px), xuống dòng.
- Tô hàng–cột: state `tro = { id, ma }` từ `onPointerEnter` / `onFocus` của ô (chạm cũng phát pointerenter), ~~rời khung thì xoá~~ — vòng sửa 1: chỉ CHUỘT rời khung mới xoá (chạm nhấc tay giữ vệt tô).
- Điện thoại: BỎ kiểu thẻ (ẩn tiêu đề, nhãn trong ô) vì A7 đòi bảng cuộn ngang + cột tên dính trái; tiêu đề dính trên nên không cần nhãn trong ô.
  ~~Giữ `<span class="nc-nhan">` ẩn ở mọi bề rộng vì bài cũ A3f khoá chữ trong ô~~ — vòng sửa 1: BỎ span; A3f sửa thường (bản gốc đỏ trên code mới, LUAT §6.8–9).
- ~~Giữ `.nc-o { height: 40px }` + khối điện thoại `.nc-o { min-height: 40px }`~~ — vòng sửa 1: chỉ `.nc-o { height: 40px }`; A3i3 sửa thường.

## Bài thử `cong_cu/thu_NHUCAUBANG1.js` (mới) — ánh xạ Nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 dính | C1 (Chromium) `position: sticky` + top/left tính được trên th đầu cột, ô góc, ô tên; khung `overflow` auto + max-height ≈ 65vh; cuộn xuống cuối → th vẫn ở đỉnh khung; cuộn ngang → ô tên vẫn ở mép trái |
| A2 ô sát tên | C2 (Chromium) ô tick đầu đứng ngay sau ô tên (≤ 1 px); tên dài ≤ 320 px + nhiều dòng |
| A3 tô | B5 pointerEnter ô → hàng + cột + tiêu đề cột mang lớp `nc-tro`; hàng / cột khác không; chuột rời khung → hết, chạm nhấc tay → còn (B5e/B5f); C4 (Chromium) nền tô nhạt, tên đậm, đầu cột đổi màu |
| A4 số món cột | B3 "n món" mỗi cột, tính tay, có thay đổi chưa lưu |
| A5 công cụ | A1–A6 (hàm thuần: 4 kiểu xếp, hoà → tên, món ẩn, lọc nhóm, chỉ chưa gắn ± thay đổi chưa lưu, dòng nhóm + số); B1 màn: chọn nhóm / xếp / tích, "Đang hiện x / y", dòng nhóm chỉ ở Theo nhóm, tên nhóm nhỏ khi xếp khác, "đã ẩn" |
| A6 lưu | B4 tick → lọc khỏi danh sách → "Lưu (n món)" còn đếm, Lưu gửi đủ cả món bị lọc |
| A7 390 px | C3 (Chromium 390) khung cuộn ngang, ô tên dính trái khi cuộn, dòng công cụ `flex-wrap: wrap` + nhiều dòng, ô ≥ 40 px |
| A8 | toàn bài + `dot_bien.py` (VS-/BV- từng vế) + chạy trong `npm test` |
| A9 | thử tay chủ quán |
Chromium (phần C) ngoài SỐ CA, không có trình duyệt → CHƯA KIỂM (khuôn thu_INCHU1 / thu_DTDINH1). ~~Bài cũ `thu_NHUCAU1.js` phải còn xanh (không sửa).~~ Vòng sửa 1: đã sửa A3f, A3i3 (sửa thường).

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- Tick / Lưu / Bỏ thay đổi như cũ (bài cũ A3d…A3d7, "Màn đang lưu").
- Tải nhóm hỏng → bảng vẫn đủ món (nhóm theo mã) — B6.
- Món nhóm lạ không có trong /products/nhom → vẫn hiện — A2.

## Ngân sách
~120 dòng code + ~200 dòng thử.
