# GIOVANG-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (18.12.2026)
- Nhánh: `viec/GIOVANG-1`; cây sạch; `git fetch origin viec/GIOVANG-1` được.
- HEAD `7cc0b74` · FETCH_HEAD `7cc0b74` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  7cc0b74 PHIEU: GIOVANG-1 — Giờ vàng % từng món + App hiện giá trước giờ (chờ duyệt kế hoạch)
  2d4496a Merge pull request #246 from pos-tuquyduong/viec/KHOIPHUC-1
  2ba9e8c KHOIPHUC-1: Phát hiện — cổng GitHub A13 FAIL 1 không tái hiện (kho + cây mới kiểu CI: --day-du 243·0), khoanh vùng + đề xuất in dòng ✗
  ```

## Bước 2–3 — đọc code, kế hoạch
- Đã đọc: phieu.md, CLAUDE.md, KHUON_LOI.md, CHECKLIST P4, QUYET_DINH_CHU_QUAN.md (30.10, 11.12 CO-LY-1 / GIAM-DOT-1, 13.12 GV-TRUOC-1, 16.12),
  `server/utils/flashState.js`, `server/utils/giaHang.js`, `server/utils/uuDai.js`, `server/utils/coLy.js`, `server/routes/orders.js` (dựng dòng 523–556,
  F2 812–842), `server/routes/kh/index.js` (68–110, 176–196, 207–226, 266–281), `server/utils/manKhach.js` 376–383, `server/thong_bao/luat/gioVang.js`,
  `server/routes/settings.js` PUT, `server/utils/nhatKyCaiDat.js`, `client/src/pages/Settings.jsx` (Giờ vàng 522–563, 1640–1712),
  `client/src/pages/BanHang/tinh.js` 114–139, `HOP_DONG_API_KH.md` (/gio-vang, /menu, v54–v61).
- Kế hoạch: `ke_hoach.md`. Phiếu ghi **CHỜ DUYỆT KẾ HOẠCH** → push rồi DỪNG.

## Câu hỏi
Xem `ke_hoach.md` mục "Câu hỏi cho chủ quán" (Q1–Q4, mỗi câu có đề xuất).

## Phát hiện
- Sẵn có trước việc này: chốt phiên thanh toán xét Giờ vàng theo giờ CHỐT (`server/routes/orders.js:818`), đợt giảm theo giờ TẠO phiên
  (`orders.js:809`, `server/utils/giuCho.js:196`) — phiên qua mốc Giờ vàng đổi giá lúc chốt. Đưa vào Q4 của kế hoạch.

---

# Phiên 2 — `/lam-viec GIOVANG-1 tiep` (18.12.2026, sau khi chat duyệt kế hoạch)

## Bước 1 — đối chiếu bản chụp
- Nhánh `viec/GIOVANG-1`; cây sạch. HEAD `b7c6e75` · FETCH_HEAD `9588a9a` — HEAD là tổ tiên → `git pull --no-rebase --ff-only` (tiến thẳng).
- `git log --oneline -3` sau khi kéo:
  ```
  9588a9a PHIEU: GIOVANG-1 — chat duyệt kế hoạch (Q1–Q4 đồng ý đề xuất, thêm TrangRanh.jsx vào Phạm vi)
  b7c6e75 GIOVANG-1: kế hoạch (chờ duyệt) — mức Giờ vàng từng món, một hàm giá, uu_dai_gv_sap; câu hỏi Q1–Q4
  7cc0b74 PHIEU: GIOVANG-1 — Giờ vàng % từng món + App hiện giá trước giờ (chờ duyệt kế hoạch)
  ```
- Kho của phiên là bản NÔNG (`git rev-parse --is-shallow-repository` = true): ba bài cũ cần lịch sử xa (BH2 · SAOLUUDEM1 · NDAPI1 — `cbbb809`
  không có) đỏ vì thiếu commit, không vì code. Đã `git fetch -q --unshallow origin viec/GIOVANG-1` (chỉ tải thêm lịch sử, không đổi file) → ba bài xanh.

## Bước 4–5 — bài thử, sửa
- Bài MỚI `cong_cu/thu_GIOVANG1.js` (58 ca, ánh xạ C1–C30 của kế hoạch + C13b, C13c thêm khi đột biến sống). Bằng chứng đỏ: `bang_chung_do.txt`.
- Bài CŨ đổi:
  - LUAT §6.7 (khoá ĐÚNG danh sách trường, thêm trường phiếu ghi, vẫn so BẰNG): `thu_KH1.js` E5, `thu_KHAPI2.js` E3, `thu_KHSP1.js` C3,
    `thu_ANHMON1.js` F2, `thu_THONGTINMON1.js` C3 (+ `uu_dai_gv_sap`); `thu_QCAPP1.js` D0 (+ `gia_mon` của `/gio-vang`).
  - LUAT §6.8 (hành vi đã duyệt đổi — Phần 4 B tách thẻ): `thu_GIAODIEN5.js` E2c — chữ thẻ Giờ vàng dời từ `Settings.jsx` sang `CaiDat/GioVang.jsx`.
  - Không bài cũ nào thuộc "## Bài thử cũ sửa" (mọi bản mới đều đỏ trên gốc — xem `bang_chung_do.txt`).
- `thu_HANCHO1.js` M4 đỏ ở lần chạy đầu trên code mới: thẻ Giờ vàng mới hiện lời lỗi riêng + nút "Tải lại" thay vì "Máy chủ chậm — bấm Thử lại"
  (HAN-CHO-1). Lỗi của MÃ mình (K8) → `GioVang.jsx` dùng `components/ThuLai.jsx`; bài cũ KHÔNG sửa.
- Đột biến làm lộ lỗ: `VS-CO-GIAM-CO-MUC` và `VS-GIA-BANG-GOC` SỐNG ở lượt đầu (27/29). Lượt sau: `dungDuoc` (flashState.js) đổi từ `pt > 0 || tru > 0`
  sang `giaGioVang(goc, m) != null` — MỘT vị từ với đơn (luật an toàn chủ quán duyệt: giá ≤ 0 đ / không thấp hơn → không giảm, không "dính");
  thêm C13b (chỉ còn mức không giảm thật → `/gio-vang` + màn khách không chạy) và C13c (món 40 đ giảm 1 % làm tròn vẫn 40 đ → không liệt kê,
  không `uu_dai`); thêm đột biến `VS-DUNG-DUOC-RIENG`.

## Bảng chỗ vá → đột biến (`viec/GIOVANG-1/dot_bien.py`, chạy được từng tên, có ĐỐI CHỨNG)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| `flashState.js` readFlashState — mức riêng đè % chung | BV-MUC-RIENG (C1) |
| `flashState.js` chuanMuc — pt 1–90, gia nguyên ≥ 1, đúng MỘT khoá | VS-NOI-PT (C2 pt 91) · VS-NOI-GIA (C2 gia 0) · VS-HAI-KHOA (C2 cả pt lẫn gia) |
| `flashState.js` co_giam / dungDuoc — một vị từ | BV-CO-GIAM (C27) · VS-CO-GIAM-CO-MUC (C13b) · VS-DUNG-DUOC-RIENG (C13c) |
| `flashState.js` tomTatPt — % cao nhất (Q1) | VS-PT-THAP-NHAT (C22) |
| `settings.js` PUT — cổng lưu flash_mon_gia | BV-KIEM-LUU (C2) |
| `giaHang.js` giaGioVang — cỡ khác giữ chênh, < giá, > 0 đ | VS-CO-GIA-CUNG (C7) · VS-GIA-BANG-GOC (C13c) · VS-GIA-AM (C14) |
| `giaHang.js` chonGioVang — trùng đợt lấy giá thấp hơn | VS-BO-SO-DOT (C9) |
| `orders.js` F2 — không cộng hạng | VS-CONG-HANG (C8) |
| `orders.js` F2 — tổng giảm theo dòng (Q2) | VS-TONG-GOP (C10b) |
| `orders.js` — máy chủ tự tra giá | VS-TIN-MAN (C12) |
| `orders.js` — phiên xét giờ TẠO (Q4) | BV-PHIEN-TAO (C30) |
| `kh/index.js` uuDaiGvSap — món, cỡ, chưa tới giờ, qua nửa đêm, đợt | BV-SAP (C17) · BV-SAP-CO (C21) · VS-SAP-CA-NGAY (C20b) · VS-SAP-NUA-DEM (C20e) · VS-SAP-BO-DOT (C20d) |
| `kh/index.js` /gio-vang gia_mon · /quang-cao chữ "tới −X%" | BV-GIA-MON (C22) · VS-QC-CUNG (C28) |
| `manKhach.js` cung_muc · `TrangRanh.jsx` "giảm đến" · `luat/gioVang.js` {phan_tram} | BV-MAN-CUNG-MUC (C27) · BV-TRANG-RANH (C27b) · BV-TIN-PT (C29) |
| `BanHang/tinh.js` mucGioVang — quầy xem trước theo mức món | VS-QUAY-PT-CHUNG (C15) |
| `CaiDat/gioVangTinh.js` — "Áp cho các món đã chọn", thân lưu 6 khoá | BV-AP-PT (C5) · VS-LUU-THIEU-KHOA (C5) |

Tên đột biến (30): BV-MUC-RIENG, VS-NOI-PT, VS-NOI-GIA, VS-HAI-KHOA, BV-CO-GIAM, VS-CO-GIAM-CO-MUC, VS-PT-THAP-NHAT, VS-DUNG-DUOC-RIENG,
BV-KIEM-LUU, VS-CO-GIA-CUNG, VS-GIA-BANG-GOC, VS-GIA-AM, VS-BO-SO-DOT, VS-CONG-HANG, VS-TONG-GOP, VS-TIN-MAN, BV-PHIEN-TAO, BV-SAP, BV-SAP-CO,
VS-SAP-CA-NGAY, VS-SAP-NUA-DEM, VS-SAP-BO-DOT, BV-GIA-MON, VS-QC-CUNG, BV-MAN-CUNG-MUC, BV-TRANG-RANH, BV-TIN-PT, VS-QUAY-PT-CHUNG, BV-AP-PT,
VS-LUU-THIEU-KHOA.

## Phát hiện (phiên 2)
- **Bước nâng cấp 096 để TRỐNG** (chủ quán duyệt: không cần bước CSDL — mức từng món nằm ở khoá Cài đặt `flash_mon_gia`). Việc sau KHÔNG dùng lại số 096
  cho việc khác mà tưởng là của GIOVANG-1; số trống kế tiếp vẫn là 096 nếu chưa ai dùng.
- `/gio-vang` → `mon[]` vẫn là `flash_product_keys` (mọi món đã tích, kể cả món có mức không giảm thật) — giữ nguyên nghĩa cũ (Cấm đổi trường đang dùng).
  Danh sách món GIẢM THẬT là `gia_mon[]`. Đã ghi trong "Ghi chú v62".
- Kho của máy mây mở dạng NÔNG: ba bài cũ (BH2 · SAOLUUDEM1 · NDAPI1) đỏ vì thiếu commit xa (`cbbb809`), không vì code — `--unshallow` xong thì xanh.
  Đề xuất (ngoài Phạm vi, khung đóng băng): bộ kiểm in rõ "kho nông — chạy git fetch --unshallow" thay cho "git lỗi" / "không đo được".
