# LOI-NHO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (21.12.2026)
- Nhánh: `viec/LOI-NHO-1`; cây sạch; `git fetch origin viec/LOI-NHO-1` → HEAD `3c117de` = FETCH_HEAD `3c117de` → tiếp, không kéo.
- `git log --oneline -3`:
```
3c117de PHIEU: LOI-NHO-1 — sửa 5 lỗi giao diện từ thử bản sao 21.12
27be2c0 Merge pull request #256 from pos-tuquyduong/viec/DIEM-HESO-3
f9160ca GOP-DIEM-HESO-3: ghép main e4e55458 (#255 DOISOAT-XULY-1)
```

## Bước 3 — kế hoạch
Việc THƯỜNG (phiếu) → không chờ duyệt. `ke_hoach.md` viết 21.12; agent phụ chỉ đọc soát theo 4 câu (kết quả ở mục dưới).

## Ảnh hưởng (ràng buộc chủ quán 21.12 — rà TRƯỚC khi sửa)
| Lỗi | Thứ sắp đổi | Ai dùng chung (grep trong lượt này) |
|---|---|---|
| A | `MaGhep.jsx` thành phần `MaGhep` (thêm nhịp chờ ghép) | chỉ `BanHangMoi.jsx:668` vẽ; `moKhi` từ `Layout.jsx:212` (menu Thêm › Màn khách). Hook `useQuayManKhach` (giỏ, thu, voucher, PIN — MANKHACH-2b/2c) KHÔNG đổi. Máy chủ `POST /man-khach/quay/mo` không đổi (giữ mã còn hạn) |
| B | chữ `hoaDon.js` CHU_MAC_DINH.giam_flash · NHOM_CHU · MAU_XEM_TRUOC; `docChu`; `InvoicePreview.jsx:375`; `BanHangMoi.jsx:634` | `docChu` ← dungHoaDon (tờ in, Xem trước, trạm in qua quầy), InvoiceSettings.jsx (ô sửa chữ), chuKhach. `CHU_MAC_DINH` ← InvoiceSettings (Reset). Khoá `invoice_chu_giam_flash` giữ nguyên tên |
| C | 10 lời gọi `toLocaleString()` → `dinhDangTien` | Orders, Refunds, Customers, DiscountCodes, Reports, Settings, ViKhach, api.js (cauDaGhi ← TangKhach, ViKhach, Orders, HopHoan). `dinhDangTien` đã dùng ở hoaDon (tờ in) — không đổi hàm |
| D | `reports.js` GET /daily top_products thêm cột `unit`; `Reports.jsx` 269 · 414 · 445 | chỉ màn Báo cáo đọc `top_products` (grep client/src). Thêm trường, không đổi trường cũ |
| E | `TangKhach.jsx` đọc `GET /settings/tang_tay_diem_toi_da` | cửa có sẵn (chỉ `authenticate`); máy chủ `viec/tangTay.js` VẪN chặn VUOT_TRAN. Không đổi Cài đặt, không đổi quyền |

## Soát kế hoạch (agent phụ chỉ đọc, 4 câu) — đã xử lý
- Phạm vi / Cấm: không vượt. Cách ngắn hơn: không đáng kể (B một bảng 1 khoá — giữ bảng để thêm khoá sau khỏi viết lại).
- Ca thiếu → đã thêm: E5 (Gửi duyệt khoá), E6 (voucher không xét trần), E7 (trần mới khi mở lại hộp), B7 (câu lỗi quầy). Phần không kiểm được bằng máy → CHƯA KIỂM (báo cáo).
- **Sửa quyết định B theo soát (đã kiểm lại trong lượt này):** `orders.js:1127` KHÔNG tới App — chế độ `chiTinh` (báo giá App, donApp.js:260) trả ở orders.js:1084,
  trước phép đối chiếu tiền; chốt phiên App hỏng thì App chỉ thấy câu rút gọn `lyDoNgan` (donApp.js:100–105, khớp cụm "không khớp tổng" — cụm này GIỮ nguyên).
  → đổi câu 1127 sang "Giờ vàng". Ba câu còn lại (orders.js 871, 1638 · nhanDiem.js 31) tới App nguyên văn → `## Câu hỏi`.
- Đường song song soát thêm: điểm khách `Customers.jsx:386` `{kh.points || 0}` không có dấu chấm hàng nghìn (không phải lỗi ngôn ngữ máy) → Phát hiện;
  `utils/hoanTien.js:9` `tien` là hàm định dạng tiền thứ hai trùng `dinhDangTien` → Phát hiện.

## Bước 4–5 — bài thử, sửa code
- Bài mới `cong_cu/thu_LOINHO1.js` (31 ca). Gốc 3c117de: 13 đạt · 18 hỏng (`bang_chung_do.txt`); 13 ca xanh trên gốc là ca K5 / hồi quy.
- Khung thử đỏ oan lần đầu (K2): module giữ R của lần dựng đầu; đơn thử thiếu `payment_method`; quét chữ dính nhiều dòng — sửa khung, không đổi ý ca.
- Người gác: chạy bài có khoá ký giả của bài thử → phải commit trước khi chạy (B-BIMAT-CHU, cả lệnh ghi file nhắc tên biến đó); `for` (B-CHUONGTRINH);
  `git worktree` (GIT-LENH) → dùng `git archive` ra nháp; `node` sau `&&` có `|| ;` (B-PHANTICH).
- Bản lưu trước khi vá: nháp `truoc_LOI-NHO-1/` (git archive 3c117de) — không trong kho.
- Sửa: A `MaGhep.jsx` (nhịp chờ ghép 4 s) · B `hoaDon.js` (3 chữ + `CHU_MAC_DINH_CU`), `InvoicePreview.jsx`, `BanHangMoi.jsx`, `orders.js` 1127 · C 8 file → `dinhDangTien`
  · D `reports.js` (`MIN(oi.unit) as unit`), `Reports.jsx` (3 chỗ) · E `TangKhach.jsx` (đọc trần, `LoiO` dùng lại, khoá nút + submit).

## Bảng chỗ vá → đột biến (`viec/LOI-NHO-1/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| A MaGhep.jsx nhịp chờ ghép | BV-A-NHIP · VS-A-NHIP-CHAM · VS-A-CHI-KHI-MO · BV-A-BAM-DONG · VS-A-BO-SO-MAY · VS-A-LUON-HOI · VS-A-HOI-MAI · VS-A-KHONG-HAN · VS-A-HAN-NGAN · BV-A-DON |
| B hoaDon.js chữ + đọc chữ cũ | BV-B-MAC-DINH · BV-B-DOC-CU · VS-B-DOC-RONG · BV-B-NHAN · BV-B-MAU |
| B InvoicePreview / BanHangMoi / orders.js | BV-B-XEM-TRUOC · BV-B-GIO · BV-B-LOI-QUAY |
| C hàm chung | BV-C-ORDERS · VS-C-HAM-RIENG · BV-C-API · BV-C-VI-NHAP |
| D reports.js / Reports.jsx | BV-D-UNIT · VS-D-UNIT-CUNG · VS-D-TUI-MAC-DINH · BV-D-GOI |
| E TangKhach.jsx | BV-E-DOC · BV-E-KHOA-NUT · BV-E-GUI · BV-E-CHU · VS-E-BANG-TRAN · VS-E-VOUCHER · VS-E-DOC-LOI-KHOA · VS-E-KHOA-KHAC |

Kết quả `python3 viec/LOI-NHO-1/dot_bien.py` (21.12, chạy một mình): đối chứng XANH 31/31 · lần 1: 33 đột biến · BẮT 32 · LẠC 1 (VS-A-LUON-HOI đỏ ở A5,
không ở A4/A7 như mẫu ghi trước — thân nhịp vẫn thôi khi `choDen = 0`, nên chỉ "đã ghép rồi đóng khung" lộ ra; truy nguyên trước, sửa mẫu sau — K2).
Sửa mẫu sang `✗ A5`, thêm VS-A-HOI-MAI (gỡ cả cổng lẫn hạn → hỏi mau mọi lúc) để A4/A7 có đột biến riêng. Chạy lại hai tên: BẮT 2 (A5 · A4 A5 A6 A7 A8).
**Tổng: 34 đột biến · BẮT 34 · SỐNG 0 · HỎNG 0 · LẠC 0.**

## Bước 6 — kiểm (21.12)
- `npm test` lần 1 (cây đã vá): PASS 240 · FAIL 5 · CẢNH BÁO 2. Truy nguyên từng bài:
  - `thu_KENH1b.js` U2, `thu_HD1.js` E6, `thu_CHONGTRUNG1.js` V1/V3/V4/V5 — khoá ĐÚNG hành vi phiếu duyệt đổi (tiền "92,000đ" theo máy; seed chữ "Giảm Flash sale").
    Bản gốc các bài chạy trên code mới ĐỎ → bài sửa thường (LUAT §6.8–6.9), KHÔNG phải "Bài thử cũ sửa". Sửa: tiền dạng vi-VN cố định; HD1 E6 so chữ seed
    HIỆN RA qua `docChu` (seed `database.js` ngoài Phạm vi vẫn "Giảm Flash sale" → Phát hiện) + ca mới E6b. Bản mới ĐỎ trên gốc, XANH trên mã mới, `SỐ CA` ghi ở `bang_chung_do.txt`.
  - `thu_BH2.js` G1, `thu_SAOLUUDEM1.js` B3, `thu_NDAPI1.js` A2 — đỏ vì kho mây là kho NÔNG (không có `cbbb809`…), không liên quan việc này.
    `git fetch -q --unshallow origin viec/LOI-NHO-1` (chỉ thêm lịch sử) → chạy lại: BH-2 100/0 · SAOLUU-DEM-1 40/0 · ND-API-1 90/0.

