# Hợp đồng cửa `/api/chimai` — POS → máy chủ app Chi Mai (chỉ đọc)

PHIEN_BAN: 1
NGAY: 2026-12-25
DOC_TU_CODE: server/chimai/tinh.js (danh sách cửa + trường — MỘT nguồn), server/chimai/duong.js (router), server/chimai/duLieu.js (câu đọc),
  server/chimai/khoa.js (khoá + nhật ký), server/chimai/caiDat.js (màn Cài đặt riêng), server/utils/doanhThuNgay.js (biểu thức chung với Báo cáo)
  — bài thử cong_cu/thu_DOCBAOCAO1.js so BẰNG khối máy đọc dưới đây với câu trả lời thật và với danh sách thẻ "Kết nối Chi Mai"

<!-- Nguồn DUY NHẤT về cửa /api/chimai. Chủ: POS. Đổi cửa / trường → đổi file này cùng PR, tăng PHIEN_BAN, ghi nhật ký cuối file.
     Không xoá / đổi tên trường đang dùng; buộc phải đổi thì giữ trường cũ song song ít nhất một đợt. -->

## Chung
- Địa chỉ: `https://www.pos-tuquyduong.io.vn/api/chimai` (CÓ `www`). Chỉ có cửa `GET`. Không có cửa ghi: mọi phương thức khác, mọi đường lạ → 404 `KHONG_CO_CUA`.
- **Gọi từ máy chủ Chi Mai**, không từ trình duyệt: cửa KHÔNG gửi tiêu đề CORS. Khoá nằm trên máy chủ Chi Mai (biến môi trường), không bao giờ trong
  mã giao diện.
- Khoá: chủ quán tạo ở POS › Cài đặt › PIN chủ quán › **Cài đặt riêng** › Kết nối Chi Mai (PIN chủ quán). Dạng `cmk_` + 43 ký tự. Khoá chỉ hiện MỘT
  lần lúc tạo; POS chỉ giữ băm. Tạo khoá mới = khoá cũ ngừng ngay; Thu hồi = ngừng ngay. Mỗi yêu cầu gửi `Authorization: Bearer <khoá>`.
  Thiếu / sai / đã thu hồi → 401 `CHUA_DANG_NHAP`.
- Trần: **60 lần / phút / IP** (đếm cả lần khoá sai) → 429 `QUA_NHIEU_LAN`.
- Lỗi luôn `{ error: '<lời tiếng Việt>', code: 'MA_IN_HOA' }`. Lỗi máy chủ → 500 `LOI_MAY_CHU`; POS mất kết nối kho → 503 `KHO_MAT_KET_NOI` — thử lại sau.
- Câu trả lời thành công: `{ success: true, data: [...], trang: <số>, con_nua: <true|false> }`. Mỗi trang tối đa **500 dòng**, xếp theo `ma`;
  `con_nua: true` → gọi lại với `trang` kế tiếp. `trang` thiếu = 1; không phải số nguyên ≥ 1 → 400 `TRANG_SAI`.
- Cửa theo ngày cần `tu`, `den` dạng `YYYY-MM-DD` (giờ Việt Nam), `tu ≤ den`, tối đa **366 ngày**; sai → 400 `NGAY_SAI`.
- **Giờ:** mọi ngày là giờ Việt Nam (UTC+7), dạng `YYYY-MM-DD`.
- **Kéo khi bấm, THAY theo `ma`** (chủ quán 25.12): POS không đẩy, không hẹn giờ. Mỗi lần người dùng Chi Mai bấm "Lấy số", khuyên lấy **7 ngày gần
  nhất** (`tu` = hôm nay − 6, `den` = hôm nay) ở các cửa theo ngày, rồi **xoá mọi dòng cũ của khoảng đó và ghi lại theo `ma`** — không cộng dồn. `ma`
  ổn định: kéo lại cùng khoảng ra cùng mã; dòng của phiếu bị huỷ / sửa sau đó sẽ biến mất hoặc đổi số, nên phải THAY cả khoảng, không chỉ thêm.
- Mỗi lần đọc thành công POS ghi một dòng nhật ký (lúc, cửa, khoảng ngày, trang, số dòng, IP) — chủ quán xem ở thẻ Kết nối Chi Mai. POS không lưu
  bản sao dữ liệu đã trả. Đo 25.12 (bài thử, dữ liệu thử): một lần kéo 7 ngày đủ 7 cửa (trang 1, gồm 501 nguyên liệu) ≈ 46 KB JSON; một dòng nhật ký ≈ 58 byte.
- Không có dữ liệu cá nhân: không SĐT, không tên khách, không từng đơn, không giá vốn bán. Ngoại lệ chủ quán chốt: `/phieu-nhap` trả giá nhập POS.
- `ho` = hộ kinh doanh nhận tiền (1, 2…; đơn cũ trước khi có hộ = 1). `ho: null` = kho chung (dòng kho không gắn đơn: pha chế, kiểm kê, hao hụt
  phát sinh, xuất sang Chi Mai).

## Các cửa
| Cửa | Tham số | Mỗi dòng | `ma` |
|---|---|---|---|
| `GET /nguyen-lieu` | `trang?` | `ma, ma_nl` (mã nguyên liệu POS), `ten, don_vi_luu, nhom, dang_dung` (1 / 0) | `nl:<ma_nl>` |
| `GET /cong-thuc` | `trang?` | `ma, mon_id, mon, co` (mã cỡ; `null` = món một cỡ), `ma_nl, luong` (đơn vị lưu, cho **1 ly**, đã nhân hệ số cỡ) — chỉ món pha tại chỗ; món làm sẵn trừ thành phẩm, không có dòng | `ct:<mon_id>:<co\|->:<ma_nl>` |
| `GET /tieu-hao` | `tu, den, trang?` | `ma, ngay` (ngày DUYỆT phiếu kho), `ho, ma_nl, loai, luong` (đơn vị lưu; dương = ra khỏi kho; kiểm kê dư = âm) | `th:<ngay>:<ho\|->:<ma_nl>:<loai>` |
| `GET /ban` | `tu, den, trang?` | `ma, ngay, ho, mon_id, mon, co, kenh` (`QUAY`, `APP` hoặc tiền tố kênh sàn), `so_ly, doanh_thu` | `ban:<ngay>:<ho>:<mon_id>:<co\|->:<kenh>` |
| `GET /doanh-thu` | `tu, den, trang?` | `ma, ngay, ho, so_don, don_huy, doanh_thu, giam, phi_ship, hoan, tien_mat, chuyen_khoan, tru_tai_khoan, san, con_no, lam_tron, tien_thoi` | `dt:<ngay>:<ho>` |
| `GET /phieu-nhap` | `tu, den, trang?` | `ma, so_phieu, ngay` (ngày duyệt), `ma_nl, so_luong` (đơn vị lưu), `don_vi, gia` (giá nhập POS / đơn vị lưu) | `pn:<id dòng>` |
| `GET /vi` | `tu, den, trang?` | `ma, ngay, ho, nap, tieu` | `vi:<ngay>:<ho>` |

### Nghĩa từng loại tiêu hao (`/tieu-hao` · `loai`)
- `ban` — nguyên liệu trừ khi bán món pha tại chỗ (phiếu bán của đơn; hộ của đơn).
- `pha_che` — nguyên liệu xuất để làm món làm sẵn (phiếu xuất).
- `hao_hut` — phát sinh hỏng / đổ vỡ / hết hạn / nội bộ / khác, làm lại ly (hộ của đơn được làm lại), đồ đã pha rồi bỏ đi của đơn huỷ (hộ của đơn).
- `kiem_ke` — chênh lệch kiểm kê (thiếu dương, dư âm).
- `xuat_chi_mai` — phiếu phát sinh lý do "Xuất sang Chi Mai" (kho chung, `ho: null`). Không vào hao hụt, giá vốn hao hụt hay báo cáo hao hụt của POS.
- Phiếu nhận hàng, phiếu bị huỷ, phiếu chờ duyệt không vào. Làm lại xin 23:50 duyệt 00:10 hôm sau → nằm ở ngày DUYỆT (khác khối Hao hụt của
  Đối soát POS, ngày theo lúc xin).

### Số khớp POS
- `/doanh-thu`: Σ mọi hộ của một ngày BẰNG POS › Báo cáo › Hàng ngày ngày đó ở mọi trường (cùng biểu thức máy chủ): `so_don` = Tổng đơn (gồm đơn huỷ),
  `don_huy` = đơn huỷ + hoàn tiền, `doanh_thu` = Doanh thu, `giam`, `phi_ship`, sáu cách trả (`tien_mat` đã cộng phần làm tròn và tiền trả lại khách để lại; `lam_tron`,
  `tien_thoi` ghi riêng để đối chiếu — `tien_thoi` KHÔNG phải doanh thu, là tiền quán giữ hộ khách). `hoan` = tiền hoàn trả theo **ngày hoàn** (đơn hoàn tiền vẫn ở doanh thu ngày bán; ngày hoàn có thể chỉ có `hoan`, các số khác 0).
- `/ban`: Σ theo món × cỡ BẰNG POS › Báo cáo › Sản phẩm cùng khoảng (không đơn huỷ, không gói nạp).
- `/vi`: `nap` = tổng nạp ví (bằng Báo cáo › Hàng ngày "tổng nạp"); `tieu` = trừ tài khoản (ví + ví người thân) của đơn hoàn thành — cùng định nghĩa
  Đối soát POS (Σ mỗi ngày BẰNG Đối soát › tiền › ví: nạp · chi).
- `/tieu-hao` + `/phieu-nhap`: với mỗi nguyên liệu, Σ `so_luong` nhận − Σ `luong` tiêu hao (mọi loại, mọi hộ, từ phiếu đầu tiên) BẰNG tồn POS (Kho › Tồn) —
  cùng tập phiếu kho đã duyệt.

## Khối máy đọc
<!-- HOP_DONG_MAY_DOC:BAT_DAU -->
```json
{
  "phien_ban": 1,
  "cua": {
    "/nguyen-lieu": ["ma", "ma_nl", "ten", "don_vi_luu", "nhom", "dang_dung"],
    "/cong-thuc": ["ma", "mon_id", "mon", "co", "ma_nl", "luong"],
    "/tieu-hao": ["ma", "ngay", "ho", "ma_nl", "loai", "luong"],
    "/ban": ["ma", "ngay", "ho", "mon_id", "mon", "co", "kenh", "so_ly", "doanh_thu"],
    "/doanh-thu": ["ma", "ngay", "ho", "so_don", "don_huy", "doanh_thu", "giam", "phi_ship", "hoan", "tien_mat", "chuyen_khoan", "tru_tai_khoan", "san", "con_no", "lam_tron", "tien_thoi"],
    "/phieu-nhap": ["ma", "so_phieu", "ngay", "ma_nl", "so_luong", "don_vi", "gia"],
    "/vi": ["ma", "ngay", "ho", "nap", "tieu"]
  }
}
```
<!-- HOP_DONG_MAY_DOC:HET -->

## Nhật ký
- v1 (25.12.2026, DOC-BAO-CAO-1): bảy cửa chỉ đọc, khoá `cmk_`, trần 60 / phút / IP, 500 dòng / trang, ≤ 366 ngày, nhật ký mỗi lần đọc.
