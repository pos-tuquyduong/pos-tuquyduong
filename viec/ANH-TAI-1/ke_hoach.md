# ANH-TAI-1 — kế hoạch

> **CẬP NHẬT sau soát vòng 1 (bản thật, thắng mọi chỗ ghi khác bên dưới):** `tenTepAnh` + `luuAnhVe` nằm ở `client/src/pages/Kho/chung.js` (KHÔNG ở `anh.js`; lý do: bài cũ
> `thu_KHOTOPPINGHIEN1.js` giả `./anh` với danh sách export cố định). `SanPham.jsx` gọi `api.taiTep` rồi `luuAnhVe` — KHÔNG có hàm `taiAnhVe`, KHÔNG thêm `export` cho `AnhMonSua`
> (bài thử nối dòng export vào bản gói). URL tạm thu hồi TRỄ `TRE_THU_HOI_MS` = 4000 (Safari / Firefox cũ). `taiTep` quá hạn → `QUA_HAN` lời tiếng Việt. Ca B16 / B17 (mạng treo) thêm sau soát.
> Số dòng ghi bên dưới là số TRƯỚC khi vá; sau vá tra lại bằng `grep -n "AnhMonSua" client/src/pages/Kho/SanPham.jsx`. Câu "thu_ANHMON2 canh nó" bên dưới KHÔNG kiểm chứng được
> (`grep "được thu về" cong_cu` rỗng) — đã bỏ ý đó.

Đã đọc (lượt này): `client/src/pages/Kho/SanPham.jsx:80–114` (AnhMonSua, dòng nhỏ sẵn có ở `:111`; gắn ở `:223` bằng `{sp ? <AnhMonSua …/> : <AnhMonMoi …/>}` — KHÔNG bọc quyền),
`client/src/utils/api.js:92–98` (goiFetch = chỗ gọi fetch duy nhất), `:272–281` (layByte — mẫu: đường tuyệt đối, công khai, hạn `HAN_TAI_BYTE_MS`),
`:283–307` (download — có token, tên tệp cho trước, KHÔNG biết loại ảnh), `client/src/pages/Kho/anh.js` (import `api`), `chung.js:2` (`boDau` — không import gì → không vòng nhập),
`server/utils/anhMon.js:14` (`duongAnh` = `/api/pos/products/anh/<id>/<phiênbản>`), `components/thongBaoKho.js:65–66` (`baoLoiTu`).
`sp.anh` đã là đường ảnh đầy đủ (màn đang `<img src={anh}>`); sau "Đổi ảnh" state `anh` = đường MỚI (`kq.anh`).

## Phương án

**Phần 1 — lấy blob + loại (api.js)**
- A (chọn): thêm `taiTep(duong)` cạnh `layByte`: `goiFetch` → `!ok` ném `HTTP n` → `{ blob, kieu }` (kieu = Content-Type bỏ `; charset`, hạ chữ thường). ~10 dòng. Không có `fetch` trần mới (đi qua `goiFetch`) → bánh cóc đứng nguyên.
- B: sửa `layByte` trả cả loại. Lớn hơn, đụng đường tiếng báo đang chạy (AM-THANH-1) → bỏ.

**Phần 2 — tên tệp + bấm tải (anh.js)**
- A (chọn): `tenTepAnh(ten, kieu)` (hàm thuần: `boDau` → mọi cụm không phải chữ-số thành "-" → cắt "-" đầu/cuối → rỗng thì "anh-mon"; đuôi jpg/webp/png theo `kieu`) + `taiAnhVe(duong, ten)` (taiTep → `URL.createObjectURL` → `<a download>` → click → thu hồi). ~22 dòng.
  Nhắc: "mọi cụm không phải chữ-số → '-'" là siết nhẹ hơn "khoảng trắng → '-'" của phiếu (để tên tệp không có `/ : ? ( )`); mọi ca của phiếu vẫn đúng ("Trà Hoa Cúc" → `tra-hoa-cuc.jpg`).
- B: tái dùng `api.download` — loại bỏ: không biết đuôi trước khi tải, đòi thêm khớp tên → sửa đường đã có bài thử (KETNOI1). 6 dòng nối tệp được chép lại (chấp nhận, KHÔNG đụng `download`).

**Phần 3 — giao diện (SanPham.jsx, chỉ hàm AnhMonSua)**
- A (chọn): state `dangTaiVe`; nút "Tải ảnh về" (chỉ khi `anh`), `disabled` + chữ "Đang tải…" khi đang tải, bấm khi đang tải bị chặn; lỗi → `baoLoiTu('tải ảnh về', err)`; dòng nhỏ `Bản POS đang lưu (tối đa 1000×1000)` hiện khi có nút (cả `title` của nút). ~14 dòng. KHÔNG thêm `export` (soát kế hoạch + quyết lại): bài thử nối dòng export vào BẢN GÓI bằng plugin esbuild, file nguồn không đổi. Dòng nhỏ A3 là dòng RIÊNG cạnh dòng cỡ ảnh sẵn có (không sửa dòng cũ — thu_ANHMON2 canh nó); nút còn có `title` cùng chữ.
- B: dùng chung `dang` của upload → chữ "Đang tải…" của nút "Đổi ảnh" lẫn với tải về → bỏ.
Tổng ≈ 50 dòng code (đúng ngân sách).

## Bài thử `cong_cu/thu_ANHTAI1.js` (~120 dòng) — dựng màn thật
esbuild gói `SanPham.jsx` THẬT (react giả tối giản: useState, tái vẽ; `utils/api.js` + `thongBaoKho.js` THẬT, `fetch` / `document` / `URL` giả). Bài đỏ trên gốc vì chưa có nút / `taiTep` / `export`.
Ánh xạ nghiệm thu → ca:
- A1: B1 có ảnh → có nút "Tải ảnh về" · B2 không ảnh → KHÔNG nút (nút "Chọn / chụp ảnh" vẫn có) · B3 `AnhMonSua` không nhận prop quyền, dòng gắn `<AnhMonSua` ở SanPham.jsx không bọc `chuQuan`/`quanLy`.
- A2: B4 bấm → `fetch` đúng `sp.anh` (không token, không `Content-Type` ép) · B5 `createObjectURL` nhận ĐÚNG khối trả về (byte y nguyên) và KHÔNG tạo canvas / gọi toBlob · B6 tên: "Trà Hoa Cúc" + jpeg → `tra-hoa-cuc.jpg` · B7 webp → `.webp`, png → `.png`, `image/webp; charset=x` → `.webp` · B8 ca giữa: "Đá  Xay Matcha" (2 khoảng trắng) → `da-xay-matcha.webp`; "Cà phê (đá)/nóng" → `ca-phe-da-nong`; tên toàn ký tự lạ → `anh-mon.jpg` · B9 đang tải → nút `disabled` + "Đang tải…", bấm lần 2 → vẫn MỘT lần `fetch`; xong → nút mở lại · B10 trả 404 → `baoLoiTu` ghi "Chưa tải ảnh về được", KHÔNG tạo tệp, nút mở lại · B11 mất mạng (fetch ném) → báo lỗi, không im lặng · B12 sau "Đổi ảnh" (upload giả trả đường mới) → tải theo đường MỚI, không phải `sp.anh` · B13 thu hồi URL sau khi bấm · B14 không `fetch(` trần trong SanPham.jsx / anh.js.
- A3: B15 có nút → có `title` và dòng "Bản POS đang lưu (tối đa 1000×1000)"; không ảnh → không dòng.
- A4 (đỏ trên gốc, `SỐ CA`, đột biến VS+BV mỗi chỗ vá) → `dot_bien.py`; `npm test` · `--day-du` · build dist · `/ra-soat` · `cong.js chay` → sau cùng.
- A5: chủ quán thử tay (CHƯA KIỂM trong báo cáo: trình duyệt thật / điện thoại).
Đăng ký bài: thêm `chayBaiThat('cong_cu/thu_ANHTAI1.js')` vào `kiem_tra_truoc_khi_giao.js` (thêm phép kiểm — được phép).

## Đột biến (`dot_bien.py`, khuôn XOA-MON-1; bản chép thật, mỗi chuỗi khớp đúng số lần)
Mỗi chỗ vá một cặp: nút (VS-NUT-LUON-HIEN · BV-BO-NUT) · khoá nút (BV-KHONG-KHOA-NUT · BV-KHONG-CHAN-BAM-DOI) · lỗi (BV-LOI-IM-LANG) · đường (VS-DUONG-SP-ANH — dùng `sp.anh` thay state) ·
tên (VS-TEN-GIU-DAU · VS-TEN-KHONG-DOI-KHOANG · VS-DUOI-CO-DINH · VS-TEN-RONG-KHONG-DU-PHONG) · byte (VS-BLOB-MOI) · thu hồi (BV-KHONG-THU-HOI) · `taiTep` (VS-TAI-TEP-BO-KIEM-OK) · dòng nhỏ (BV-DONG-NHO).

## Đường song song / luồng hợp lệ (K4 · K5)
- `grep` các nơi khác vẽ ảnh món có nút tương tự: `AnhMonMoi` (món CHƯA lưu — chưa có ảnh trên máy chủ để tải; phiếu: không đổi) · màn quầy / App (phiếu cấm).
- `grep "fetch("` trong client/src để chắc bánh cóc không tăng.
- Luồng hợp lệ KHÔNG bị chặn: món có ảnh sau "Đổi ảnh" (B12) · món không ảnh (B2) · quản lý / nhân viên mở màn (B3) · "Đổi ảnh" / "Xoá ảnh" vẫn chạy khi nút tải đang bận (không khoá chéo) — ca B9 kiểm nút "Xoá ảnh" không bị khoá.
- Không đụng tiền / máy chủ / DB; `SanPham.jsx` chỉ sửa trong hàm `AnhMonSua` + dòng `export` (QUYEN-RA-1 / KHO-DON-VI-2 sửa chỗ khác).

## Sau soát kế hoạch (agent chỉ-đọc)
Không ra ngoài Phạm vi; không có cách ngắn hơn đáng kể (api.download / layByte không đủ: không biết loại ảnh, thêm baseUrl, gắn token). Đã sửa số dòng trích. `dot_bien.py` đặt ở `viec/ANH-TAI-1/`. Bài thử dựng màn thật ~150 dòng (vượt nhẹ ~120 — chấp nhận: dựng màn thật là yêu cầu A4). B15 kiểm cả `title`.
