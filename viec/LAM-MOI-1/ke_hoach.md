# LAM-MOI-1 — kế hoạch

## Đã đọc (lượt này)
- `BanHangMoi.jsx:104–106` napSanPham chỉ chạy một lần (effect :111–121); `:119` chỉ Flash có `setInterval(napFlash, CHU_KY_FLASH_MS)`; `:315` hoanTat đã gọi `napSanPham()` (A1c đã có, nhưng báo lỗi to).
- `BanKhongKiemKho.jsx:20–29` useCongTac: có vòng riêng `NHIP_DOC_MS = 60000` nhưng KHÔNG đọc lại khi quay lại tab; không dừng khi tab ẩn.
- `cong_cu/thu_BANTHU1.js:359` (T28) khoá: dải có ĐÚNG một `setInterval` 60000, bộ hook giả chỉ có `useEffect`/`useState`, `window = { confirm }`, không có `document`
  → hook mới phải chỉ dùng `useEffect`, và chịu được thiếu `document` / `window.addEventListener` (coi như đang hiện).

## Phần 1 — hook dùng chung `client/src/utils/lamMoiKhiQuayLai.js` (file mới)
- A: hook `useLamMoiKhiQuayLai(lamMoi, nhipMs = CHU_KY_LAM_MOI_MS)` + hằng `CHU_KY_LAM_MOI_MS = 60000` + hàm thuần `napDanhSach` (so nội dung, lỗi ngầm). ~45 dòng. MỘT file, hai nơi dùng.
- B: viết riêng trong từng màn → trùng lặp, trái phiếu (một hook). Chọn A.
- Hook: chỉ `useEffect`; deps `[lamMoi, nhipMs]`; trong effect: `dangTai` cục bộ (đang tải → bỏ lượt); `chay` bỏ qua khi `document.visibilityState === 'hidden'`;
  gắn `visibilitychange` (document) + `focus` (window) + `setInterval(chay, nhipMs)`; dọn cả ba khi rời.
- `napDanhSach({ lay, khoaCu, datDs, baoLoi, ngam, conHan })`: lấy; so `JSON.stringify` với bản cũ (đổi bất kỳ trường nào của món → cập nhật; giống → KHÔNG gọi datDs);
  lỗi: `ngam` → giữ danh sách cũ, không gọi baoLoi; không ngầm → baoLoi. `conHan()` false (có lượt mới hơn) → bỏ bản về muộn.

## Phần 2 — `BanHangMoi.jsx` (chỉ khối tải dữ liệu)
- A: napSanPham(ngam) qua napDanhSach; effect đầu giữ `napSanPham()` (lần đầu báo lỗi) và bỏ `setInterval`; thêm `lamMoiNgam = useCallback(() => Promise.all([napSanPham(true), napFlash()]))` + `useLamMoiKhiQuayLai(lamMoiNgam)` (MỘT bộ hẹn giờ cho cả món + Flash); `hoanTat` gọi `napSanPham(true)`. Xoá `CHU_KY_FLASH_MS`. ~14 dòng. Chọn A.
- A3: không đụng `gio` — chỉ `sp` đổi → thẻ ở lưới đổi trạng thái, giỏ giữ nguyên (nói bằng bài thử: napDanhSach chỉ gọi `datDs`).

## Phần 3 — `BanKhongKiemKho.jsx`
- `doc` đưa ra ngoài thành hàm module (đồng nhất danh tính, đọc → `baoTatCa` cho mọi dải/thẻ đang mở); useCongTac: đọc ngay khi mở + `useLamMoiKhiQuayLai(doc)`; bỏ `NHIP_DOC_MS` và `setInterval` riêng. ~ -4 dòng.

## Ca thử (ánh xạ Nghiệm thu) — `cong_cu/thu_LAMMOI1.js`
| Ca | Nghiệm thu | Nội dung |
|---|---|---|
| H1 | A1a | `visibilitychange` sang visible → gọi 1 lần; `focus` → gọi 1 lần |
| H2 | A1a/A4 | ẩn (`hidden`) rồi `visibilitychange` / `focus` / tới nhịp → KHÔNG gọi |
| H3 | A1b | đúng MỘT `setInterval`, `ms === 60000`; tới nhịp → gọi |
| H4 | A1 | đang tải (lời hứa chưa xong) → sự kiện / nhịp thứ hai không gọi chồng; xong rồi gọi lại được |
| H5 | A4 | rời màn → `clearInterval` + gỡ cả `visibilitychange` lẫn `focus`; sau rời không gọi |
| H6 | A1 | hàm lỗi → không ném, lượt sau vẫn gọi được (không kẹt `dangTai`) |
| D1 | A2 | cùng nội dung → KHÔNG `datDs`; đổi `con_hang`/`stock_quantity`/giá → `datDs` đúng một lần |
| D2 | A2 | lỗi ngầm → không `baoLoi`, không `datDs`, giữ khoá cũ; lần đầu (không ngầm) → `baoLoi` đúng một lần |
| D3 | A2 | bản về muộn (`conHan` false) → bỏ |
| W1 | A1/A2/A3 | nối dây ở màn (dò đúng khối): BanHangMoi dùng hook + napDanhSach, không còn `setInterval`/`CHU_KY_FLASH_MS`, `hoanTat` gọi `napSanPham(true)`, napSanPham KHÔNG đụng `setGio`; BanKhongKiemKho dùng hook, không còn `NHIP_DOC_MS` |
| K5 | A1 | luồng hợp lệ: dải vẫn có đúng một nhịp 60000 (T28 cũ vẫn xanh); đọc lỗi mạng vẫn giữ trạng thái |
Đột biến (`dot_bien.py`): bỏ kiểm ẩn · bỏ chặn chồng · bỏ dọn nhịp · bỏ gỡ `focus` · so sánh luôn "đổi" · lỗi ngầm vẫn báo · nhịp sai số · bỏ gắn `visibilitychange` · mất `finally` (kẹt) …

## Đường song song / K5
- Hai nơi vẽ dải (Bán hàng + Kho) và thẻ Kho: mỗi nơi một hook — đúng cũ (mỗi nơi một vòng). Công tắc đổi ở thẻ vẫn báo tức thì qua `baoTatCa` (không đổi).
- Hạn chế (ghi): kiểm màn vẽ thật của `BanHangMoi` không dựng được (quá nhiều phụ thuộc) → phần nối dây kiểm bằng dò khối, nói rõ ở CHƯA KIỂM.

## Cập nhật vòng sửa 1 (sau soát lần 1 KHÔNG ĐẠT — thay các chỗ nói `napDanhSach` / `conHan` / `luotSp` ở trên)
- Phần 1 nay là hook + `taoBoNap({ lay, datDs, baoLoi })` (thay `napDanhSach`): khoá nội dung + số lượt nằm TRONG bộ nạp; chỉ lượt mới nhất được ghi (bản về muộn bỏ hẳn, không đụng khoá) — sửa lỗi 1 (khoá lùi). Không còn `khoaSp` / `luotSp` / `conHan` ở màn.
- Phần 2: `boNapSp = useRef(null)` giữ MỘT bộ nạp; `napSanPham(ngam)` = `boNapSp.current(ngam)`.
- Hook: cờ đang tải có HẠN `HE_SO_HAN_TAI = 2` nhịp (api.get không có hạn; điện thoại đưa nền có thể treo mãi) + số lượt để lượt treo cũ về muộn không mở khoá lượt mới — sửa lỗi 2.
- Ca mới: H8 (treo mãi: ngay trước hạn vẫn bỏ, qua hạn gọi lại), H9 (lượt treo cũ xong muộn không mở khoá lượt mới), D6/D9 (lượt chậm về sau lượt nhanh; sau đó dữ liệu quay lại bản cũ → vẫn cập nhật), D5 gọi KHÔNG đối số (mặc định = lần tải đầu, báo lỗi). Đột biến mới: VS-ghi-khoa-luot-bo (đưa đúng lỗi 1 trở lại), VS-khong-het-han-tai / VS-het-han-qua-ngan / VS-het-han-qua-dai (ngay trên + ngay dưới ngưỡng), VS-luot-cu-mo-khoa-luot-moi, VS-ngam-mac-dinh-true.
- Về "MỘT bộ hẹn giờ" (A1b): màn Bán hàng có đúng MỘT nhịp cho món + Flash; dải vàng là thành phần riêng dùng CÙNG hook (đúng chữ phiếu "dải vàng dùng cùng hook") nên có nhịp 60 000 ms riêng như cũ — tổng 2 nhịp trên màn Bán hàng, cùng một hằng số.
