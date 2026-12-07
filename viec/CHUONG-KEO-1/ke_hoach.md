# CHUONG-KEO-1 — kế hoạch

Code đã đọc (HEAD 0dac39e): `ThongBao.jsx` NutChuong (cuối file, `({ lop = '', moBanDau = false })`); `Layout.jsx:205` `<NutChuong lop="chuong-noi" />`,
`:208` `<NutChuong lop="chuong-trai" />`; `index.css:927` `.chuong-noi { display: none; }`, `:929` `.chuong-ds` (máy tính), `:946–952` điện thoại
(`.chuong-noi` fixed top `--chuong-top` + safe-area, right 8; `.chuong-ds` right 8, top theo `--chuong-top`); `:795` `--chua-duoi` (thanh dưới).

## Phương án

**A (chọn) — hàm thuần ở `client/src/components/chuongKeo.js` + nối mỏng ở NutChuong, vùng an toàn do CSS kẹp**
- `chuongKeo.js` (~45 dòng): hằng có tên `NGUONG_KEO = 8`, `CO_NUT = 44`, `LE_SO = 8`, `KHOA_VI_TRI`; `laKeo(dx, dy)`; `thaNut(trai, tren, rong, cao)` → `{ phia, y }`
  (hít mép theo TÂM nút, kẹp y vào [0, cao − 44]); `docViTri()` / `ghiViTri(vt)` (localStorage trong try/catch, dữ liệu lạ → null);
  `taoKeo(doiDangKeo, doiViTri)` → `{ xuong, di, tha, boBam }` (một lượt chạm: < 8 px = bấm, ≥ 8 px = kéo, dính tới khi thả; `boBam()` gọi đầu onClick);
  `kieuNut(vt, dangKeo)` → thuộc tính của khung nút (mặc định `{}` = như hôm nay); `choSo(rect, cao)` → chỗ đặt sổ (nút nửa trên → mở xuống, nửa dưới → mở lên).
- `ThongBao.jsx` (~12 dòng): NutChuong thêm prop `keoDuoc` (mặc định false → thanh trái máy tính không đổi, A4); 4 sự kiện pointer + `boBam` ở onClick;
  sổ nhận `data-phia` + kiểu từ `choSo` khi nút đã kéo.
- `Layout.jsx` (1 dòng): `<NutChuong lop="chuong-noi" keoDuoc />`.
- `index.css` (~6 dòng, trong `@media (max-width: 768px)`): `touch-action: none` trên nút nổi; `.chuong-noi[data-phia]` top = `clamp(tai thỏ + 8, --chuong-y,
  100dvh − thanh dưới − safe-area dưới − 64 (thanh Xem giỏ + 16) − 44)` (vh rồi dvh, dự phòng không clamp); `[data-phia="trai"]` left 8 / right auto;
  `.chuong-ds[data-phia]` max-height theo `--so-cho` trừ hai vùng an toàn; `.chuong-ds[data-phia="trai"]`.
  Xoay màn / đổi cỡ: CSS tự kẹp lại (100dvh đổi theo) — không cần nghe `resize`.
- Rủi ro: hai lớp kẹp (JS kẹp trong màn, CSS kẹp thêm vùng an toàn có `env()` mà JS không đọc được) — ghi rõ ở chú thích, bài thử khoá cả hai.

**B — đo vùng an toàn bằng JS (phần tử dò `env()`), kẹp hết trong JS, nghe `resize`**: +~25 dòng (dò, nghe/bỏ nghe resize, tính lại), không thêm ca nào
đạt được mà A không đạt. Bỏ.

## Ca thử (`cong_cu/thu_CHUONGKEO1.js`) ↔ Nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 kéo / hít mép / kẹp / ngưỡng / kéo xong không mở sổ / chạm nhẹ mở sổ / touch-action | P1–P3 (laKeo, thaNut: ngay trên + ngay dưới), K1–K8 (taoKeo với sự kiện giả), S3 (CSS touch-action + kẹp vùng an toàn), Chromium D2–D3, D6, D8 |
| A2 nhớ vị trí / localStorage lỗi → mặc định / xoay màn kẹp lại / không gửi máy chủ / mặc định như hôm nay | L1–L4, V2, V4, S3 (100vh/100dvh), S5 (không fetch/api), Chromium D1, D4, D7 |
| A3 sổ đọc trọn 390 px theo phía nút | O1–O2 (choSo), V5–V6, S4 (CSS sổ trái/max-height), Chromium D5 |
| A4 máy tính / màn khác không đổi | V3 (không keoDuoc → không thuộc tính), S1 (Layout: chuong-trai không keoDuoc), S2 (luật mới chỉ trong @media ≤ 768) |
| A5 đỏ trên gốc, Chromium tính riêng | cả bài; phần D in dòng riêng, không vào "N đạt · M hỏng"; không Chromium → CHƯA KIỂM |
| A6 thử tay | ghi ở trang_thai.md |

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- chạm nhẹ (< 8 px, kể cả rung tay 7 px) vẫn mở sổ — K1; bấm bằng bàn phím / `bamChuongDangHien` (`.click()` không qua pointer, `detail` 0) vẫn mở — K6 (chưa từng kéo) + K10 / D8b (ngay sau lượt kéo bằng ngón tay mà trình duyệt không phát click — vòng sửa 1: bản đầu SAI ở đây, ra-soát bắt);
- sau một lần kéo mà iOS không phát click, lần chạm sau vẫn mở — K4; thanh trái máy tính bấm như cũ — V3 / S1;
- chưa từng kéo → vị trí, sổ như hôm nay — V2 / D1.

## Đường song song (K4)
- Hai chỗ vẽ NutChuong (Layout 205 / 208) — chỉ nút nổi được kéo. `.chuong-ds` có luật máy tính + điện thoại — luật mới chỉ thêm `[data-phia]` trong @media.
- `bamChuongDangHien` (thongBaoKho.js) bấm `.chuong-nut` bằng `.click()` — đi qua onClick; `boBam(e)` chỉ bỏ click từ con trỏ thật (`e.detail` ≥ 1), nên `.click()` luôn mở sổ kể cả còn dấu kéo cũ (K6, K10, D8b).
- `.thong-bao-khung` / `.khu-dai` chừa chỗ theo vị trí mặc định — phiếu cấm đổi chỗ thông báo khác, giữ nguyên.
