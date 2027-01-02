# Hợp đồng cửa `/api/chimai` — POS → máy chủ app Chi Mai (chỉ đọc)

PHIEN_BAN: 5
NGAY: 2027-01-02
DOC_TU_CODE: server/chimai/tinh.js (danh sách cửa + trường — MỘT nguồn), server/chimai/duong.js (router), server/chimai/duLieu.js (câu đọc),
  server/chimai/baoCaoBan.js + server/bao_cao/khuyenMai.js (khung giờ, ly theo giờ, khuyến mãi), server/chimai/khoa.js (khoá + nhật ký), server/chimai/caiDat.js (màn Cài đặt riêng), server/utils/doanhThuNgay.js (biểu thức chung với Báo cáo),
  server/utils/tienDaTra.js (tiền khách trả cho gói), server/utils/giaoHang.js (chuyến đã chạy), server/utils/goiKhach.js (lượt lấy từ gói),
  server/utils/doiSoat.js (tiền mặt / chuyển khoản, tiền giữ của khách), server/utils/giftCard.js (thẻ chưa nhập), server/kenh/duLieu.js (tiền sàn chuyển)
  — bài thử cong_cu/thu_DOCBAOCAO1.js (và số của bản 2: cong_cu/thu_DOCBAOCAO2.js, bản 3: cong_cu/thu_DOCBAOCAO3.js) so BẰNG khối máy đọc dưới đây với câu trả lời thật và với danh sách thẻ "Kết nối Chi Mai"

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
  Đơn cũ hơn 7 ngày vẫn có thể bị huỷ (gói sống nhiều tuần) → mỗi tháng, và trước mỗi lần chốt bù trừ hai hộ, kéo lại TỪ NGÀY ĐẦU các cửa `/doanh-thu`, `/goi`, `/vi`, `/tien`.
  Phiếu pha chế, đơn cũ hơn 7 ngày cũng có thể bị sửa / huỷ → trước khi chạy một phép kiểm "từ ngày đầu" / "từ phiếu đầu tiên" (mục Số khớp POS và `/mon-bo`), kéo lại từ ngày đầu MỌI cửa phép đó dùng.
  `/san-ve` lọc theo ngày ĐẦU TUẦN mà quán thường ghi số sau khi tuần đã hết → mỗi lần kéo lùi **ít nhất 5 tuần**.
  Chi Mai (27.12.2026) mỗi lần bấm kéo **35 ngày** ở các cửa theo ngày và `/phieu-nhap` từ ngày đầu, vì sửa phiếu nhận cũ = huỷ phiếu đó + phiếu mới ghi ngày hôm nay; mỗi tháng kéo lại mọi cửa. Khoảng 20–25 yêu cầu một lần bấm, dưới trần.
  `/giu-khach` không theo ngày: mỗi ngày kéo ra một dòng của ngày đó, giữ lại dòng các ngày cũ (POS không trả lại số của ngày đã qua).
- Mỗi lần đọc thành công POS ghi một dòng nhật ký (lúc, cửa, khoảng ngày, trang, số dòng, IP) — chủ quán xem ở thẻ Kết nối Chi Mai. POS không lưu
  bản sao dữ liệu đã trả. Đo 26.12 (bài thử, dữ liệu thử): một lần kéo 7 ngày đủ 13 cửa (trang 1) ≈ 52 KB JSON, trong đó danh mục 500 nguyên liệu ≈ 46 KB; mỗi dòng của bốn
  cửa bản 3 ≈ 110–150 byte; một dòng nhật ký ≈ 61 byte.
- Không có dữ liệu cá nhân: không SĐT, không tên khách, không từng đơn, không giá vốn bán. Ngoại lệ chủ quán chốt: `/phieu-nhap` trả giá nhập POS.
- `ho` = hộ kinh doanh nhận tiền (1, 2…; đơn cũ trước khi có hộ = 1). `ho: null` = kho chung (dòng kho không gắn đơn: pha chế, kiểm kê, hao hụt
  phát sinh, xuất sang Chi Mai).

## Các cửa
| Cửa | Tham số | Mỗi dòng | `ma` |
|---|---|---|---|
| `GET /nguyen-lieu` | `trang?` | `ma, ma_nl` (mã nguyên liệu POS), `ten, don_vi_luu, nhom, dang_dung` (1 / 0) | `nl:<ma_nl>` |
| `GET /cong-thuc` | `trang?` | `ma, mon_id, mon, co` (mã cỡ; `null` = món một cỡ), `ma_nl, luong` (đơn vị lưu, cho **1 ly**, đã nhân hệ số cỡ) — chỉ món pha tại chỗ; món làm sẵn trừ thành phẩm, không có dòng | `ct:<mon_id>:<co\|->:<ma_nl>` |
| `GET /tieu-hao` | `tu, den, trang?` | `ma, ngay` (ngày DUYỆT phiếu kho), `ho, ma_nl, loai, luong` (đơn vị lưu; dương = ra khỏi kho; kiểm kê dư = âm) | `th:<ngay>:<ho\|->:<ma_nl>:<loai>` |
| `GET /pha-che` | `tu, den, trang?` | `ma, so_phieu, ngay` (ngày DUYỆT phiếu xuất), `mon_id, mon` (món làm sẵn được làm), `so_ra` (số phần ra của món đó trong phiếu, đã cộng / trừ kết quả thực; chưa điền kết quả thì là số chuẩn), `ma_nl` HOẶC `tp_mon_id` (thành phần là nguyên liệu, hoặc là một món làm sẵn khác — đúng một cái có giá trị, cái kia `null`), `luong` (đơn vị lưu, dương = đã dùng; nhiều lô cộng một dòng) | `pc:<phiếu>:<mon_id>:<nl<ma_nl>\|m<tp_mon_id>>` |
| `GET /ban` | `tu, den, trang?` | `ma, ngay, ho, mon_id, mon, co, kenh` (`QUAY`, `APP` hoặc tiền tố kênh sàn), `so_ly, doanh_thu, he_so_co` (hệ số nguyên liệu của cỡ ĐANG cài ở món; món một cỡ, cỡ gốc, cỡ đã gỡ khỏi món = 1) | `ban:<ngay>:<ho>:<mon_id>:<co\|->:<kenh>` |
| `GET /doanh-thu` | `tu, den, trang?` | `ma, ngay, ho, so_don, don_huy, doanh_thu, giam, phi_ship, hoan, tien_mat, chuyen_khoan, tru_tai_khoan, san, con_no, lam_tron, tien_thoi, phi_giao_that, phi_huy_giao, giam_san, tien_goi` | `dt:<ngay>:<ho>` |
| `GET /goi` | `tu, den, trang?` | `ma, ngay, ho` (hộ của đơn lấy; `tra_lai` / `het_quyen` = hộ bán), `ho_ban` (hộ đã bán gói), `loai` (`giao` / `tra_lai` / `het_quyen`), `so_luot, gia_tri` | `goi:<ngay>:<ho>:<ho_ban>:<loai>` |
| `GET /phieu-nhap` | `tu, den, trang?` | `ma, so_phieu, ngay` (ngày duyệt), `ma_nl, so_luong` (đơn vị lưu), `don_vi, gia` (giá nhập POS / đơn vị lưu) | `pn:<id dòng>` |
| `GET /vi` | `tu, den, trang?` | `ma, ngay, ho, nap, tieu, vao_that, ra_that` | `vi:<ngay>:<ho>` |
| `GET /tien` | `tu, den, trang?` | `ma, ngay, ho, cach` (`tien_mat` / `chuyen_khoan`), `ban, thu_no, nap, tra_ra` (số dương), `rong` (= `ban` + `thu_no` + `nap` − `tra_ra`) | `tien:<ngay>:<ho>:<cach>` |
| `GET /san-ve` | `tu, den, trang?` (lọc theo `tuan_tu`) | `ma, kenh` (tiền tố kênh sàn, như `/ban.kenh`), `tuan_tu` (thứ Hai), `tuan_den` (Chủ nhật), `so_tien, ngay_ghi` | `sv:<kenh>:<tuan_tu>` |
| `GET /giu-khach` | `trang?` | `ma, ngay` (hôm nay), `tien_nap, thuong_nap, qua, gift_chua_nhap, goi_chua_lay` — luôn đúng MỘT dòng | `gk:<ngay>` |
| `GET /mon-bo` | `tu, den, trang?` | `ma, ngay` (ngày DUYỆT phiếu kho), `mon_id, mon` (món làm sẵn), `loai, so_phan` (dương = mất đi; kiểm kê dư = âm) | `mb:<ngay>:<mon_id>:<loai>` |
| `GET /khung-gio` | `trang?` | `ma, thu_tu, ten, tu, den` (giờ nguyên, tính từ `tu` tới TRƯỚC `den`) — khung giờ chủ quán đang đặt ở POS | `kg:<thu_tu>` |
| `GET /ban-gio` | `tu, den, trang?` | `ma, ngay, ho, gio` (0–23), `so_ly, tien_mon` (giá ghi trên dòng món: món thường = giá GỐC, chưa trừ Giờ vàng, đợt giảm giá, hạng thẻ, mã, giảm chung; món trong combo = phần giá combo chia cho món; món lấy từ gói = 0; chưa trừ hoàn — KHÔNG phải doanh thu, doanh thu lấy ở `/doanh-thu`) — không topping, không dòng bán gói / thẻ | `bg:<ngay>:<ho>:<gio hai số>` |
| `GET /khuyen-mai` | `trang?` | mỗi khuyến mãi × hộ một dòng, xem mục "Khuyến mãi có hiệu quả không" | `km:<ho>:<mã>` |

### Phiếu xuất pha chế (`/pha-che`)
- Chỉ phiếu ĐÃ DUYỆT; phiếu chờ duyệt, đã huỷ, phiếu phát sinh không vào. Không trả giá vốn.
- `so_ra` lặp lại ở mọi dòng thành phần của cùng phiếu × món → cộng số phần theo phiếu × món, đừng cộng theo dòng. `so_ra` có thể bằng 0 (mẻ hỏng hết) — đừng chia cho 0.
- Dòng phiếu rất cũ không ghi làm cho món nào: `mon_id`, `mon`, `so_ra` = `null`, chỗ `<mon_id>` trong `ma` là `-`. POS không đoán.
- Khớp: Σ `luong` của một `ma_nl` trong một ngày BẰNG `/tieu-hao` loại `pha_che` cùng nguyên liệu, cùng ngày. Dòng `tp_mon_id` không có ở `/tieu-hao` (cửa đó chỉ kể nguyên liệu).

### Phí giao, giảm sàn, tiền gói (`/doanh-thu` bản 2)
- `phi_giao_that` = phí Ahamove thật của các chuyến ĐÃ CHẠY (đã lấy hàng hoặc đã xong); `phi_huy_giao` = phí huỷ chuyến. Theo ngày và hộ của ĐƠN. Gồm cả đơn thử và đơn huỷ,
  vì tiền thật đã chi. Σ mọi hộ một ngày BẰNG POS › Báo cáo › Đối soát › Giao hàng. Ngày chỉ có phí giao vẫn có dòng, các số khác 0.
- `giam_san` = khoản quán giảm trên đơn sàn còn tính doanh thu (không nằm trong `giam`).
- **Phép kiểm:** Σ `/ban.doanh_thu` − `giam` − `giam_san` + `phi_ship` = `doanh_thu`, đúng cho mọi ngày × hộ. Lệch duy nhất đã biết: đơn lấy từ gói tổng 0 đồng mà có thêm món tính
  tiền được giảm hết — Báo cáo › Hàng ngày không đếm đơn này (nên `giam` không có khoản giảm), còn báo cáo sản phẩm (cửa nhân viên `GET /api/pos/reports/products`) vẫn đếm món. Lệch đúng bằng tiền món đó; POS không nắn số.
- `tien_goi` = phần của `doanh_thu` là tiền khách đã trả cho gói trả trước (sau phần giảm chia về dòng gói; đơn cũ còn nợ thì gồm cả phần nợ, như `doanh_thu`). KHÔNG gồm thẻ hạng: thẻ hạng cũng nằm trong `doanh_thu` nhưng không phải gói.

### Gói trả trước (`/goi`)
- `giao` = lượt khách lấy từ gói, kể cả lấy ngay trong đơn mua. `tra_lai` = phần còn lại khi kết thúc gói CÓ hoàn. `het_quyen` = phần còn lại khi kết thúc KHÔNG hoàn hoặc
  khách xoá tài khoản; kết thúc có chọn hoàn mà số hoàn bằng 0 (đơn đã đền hết) cũng là `het_quyen`.
- Giá trị một lượt = tiền khách đã trả cho gói ÷ tổng lượt, cộng dồn từng đồng: với mỗi gói, Σ `giao` + `tra_lai` + `het_quyen` + phần chưa lấy = `tien_goi` của gói đó, lượt cuối
  nhận phần lẻ. Một dòng đơn mua nhiều gói: tiền chia nguyên đồng cho từng gói.
- `tra_lai` là GIÁ TRỊ phần còn lại. Tiền POS hoàn vào ví có thể ít hơn (đơn đã được đền bù một phần), hoặc lệch 1 đồng khi một đơn mua nhiều gói không chia hết.
  Hai gói của CÙNG một đơn kết thúc trong cùng một giây, một có hoàn một không, thì cả hai vào `tra_lai` (rất hiếm).
- Đơn mua gói bị huỷ (hoặc xoá): cả gói rời `doanh_thu` và `tien_goi`, nên lượt đã lấy của gói đó cũng không còn ở số nào. Vì vậy phải THAY cả khoảng khi kéo lại.
- Đơn lấy bị huỷ khi gói còn dùng: lượt về lại gói, dòng `giao` giảm; các lượt sau của gói có thể đổi 1 đồng. Huỷ sau khi gói đã kết thúc: gói không nhận lại lượt, giá trị lượt đó
  chuyển sang `het_quyen` ngày kết thúc.
- Lượt giao kiểu rất cũ (trước khi lượt lấy là một đơn) không biết ngày giao: gói còn dùng hoặc đã lấy hết thì không có dòng nào (tổng của gói thiếu đúng phần đó); gói bị kết thúc thì nằm ở `het_quyen`.

### Khung giờ và khuyến mãi (bản 5)
- Cộng `/ban-gio` theo khung của `/khung-gio` ra đúng "Khung giờ bán chạy" ở POS › Báo cáo › Món & người bán; giờ không thuộc khung nào là "Ngoài các giờ trên". Chủ quán sửa khung ở POS thì lần lấy
  sau `/khung-gio` đổi theo, số của `/ban-gio` giữ nguyên. Kéo `/khung-gio` và `/khuyen-mai` thì THAY CẢ bảng (không theo ngày).
- `/khuyen-mai` là đúng số POS đang hiện, POS tính, Linh Mai chỉ hiện. `loai`: `gio_vang` (mỗi lần chạy liền một khung giờ là một dòng, `gio_tu` – `gio_den`), `dot_giam` (đợt giảm giá), `chuong_trinh`, `voucher` (mẫu voucher).
- `gio_vang`, `dot_giam`: so `so_ngay_so` ngày đầu (7, 14, 21 hoặc 28) với ngần ấy ngày liền trước. Trung bình MỖI NGÀY CÓ BÁN: `ly_truoc` / `ly_sau` = ly trong giờ vàng (hoặc của các món giảm), `ly_ngay_*` = ly cả ngày,
  `tien_ngay_*` = tiền món khách trả cả ngày sau mọi giảm giá, đã trừ hoàn, gói tính khi khách lấy, KHÔNG gồm tiền bán gói, thẻ, phí giao; chưa trừ nguyên liệu. `da_giam` = tổng đã giảm cả lần chạy.
  `ket_luan`: `tot` (có hiệu quả) / `xau` (chưa hiệu quả) / `ngang` (không đổi, hoặc thu thêm mà không chắc nhờ khuyến mãi) / `cho` (chưa so được, các cặp số = `null`). "Đông hơn" = phần khuyến mãi thêm ít nhất nửa ly một ngày và 5%.
  `ly_do` của `tot`: `dong_hon` · của `xau`: `doi_gio` (chủ yếu khách dời từ giờ / món khác sang, không thu thêm), `giam_nhieu` (bán thêm thật nhưng không bù được phần giảm), `khong_dong` · của `ngang`: `khong_nho` (thu thêm, phần khuyến mãi
  không đông hơn), `khac_nhieu` (thu thêm, số ly tăng chủ yếu ở giờ / món khác), `viec_khac` (đông hơn mà thu ít đi, chủ yếu do chuyện khác), `dong_khong_loi`, `khong_doi` · của `cho`: `moi_chay` (chưa đủ 7 ngày), `truoc_it` / `sau_it` (quá ít ngày có bán), `chua_giam` (những ngày đem so
  quá ít ngày khách mua giá giảm), `truoc_da_giam` (trước đó cùng giờ / cùng món vừa giảm giá, chưa trọn một tuần giá thường để so). Gặp `ly_do` lạ (bản sau thêm) thì chỉ hiện theo `ket_luan`.
- `chuong_trinh`, `voucher`: 90 ngày qua (`tu_ngay` – `den_ngay`): `so_don`, `da_giam` (đã tặng), `khach_tra` (không gồm phí giao, đã trừ phần hoàn của tiền món; đơn đã hoàn hết thì không đếm), `khach_moi` (chưa từng mua trước đó). Không so trước sau, `ket_luan` = `null`.
- `tu_ngay` – `den_ngay` của `gio_vang`, `dot_giam`: ngày đầu và ngày cuối có giảm (đang chạy → hôm qua; `den_ngay` = `null` khi vừa bật hôm nay). Một ngày Giờ vàng mở từ 8 phần 10 khung trở lên mới là ngày trọn.
- Không có tên, số điện thoại khách. Mỗi loại tối đa 6 dòng gần nhất × hộ.

### Nghĩa từng loại tiêu hao (`/tieu-hao` · `loai`)
- `ban` — nguyên liệu trừ khi bán món pha tại chỗ (phiếu bán của đơn; hộ của đơn).
- `pha_che` — nguyên liệu xuất để làm món làm sẵn (phiếu xuất).
- `hao_hut` — phát sinh hỏng / đổ vỡ / hết hạn / nội bộ / khác, làm lại ly (hộ của đơn được làm lại), đồ đã pha rồi bỏ đi của đơn huỷ (hộ của đơn).
- `kiem_ke` — chênh lệch kiểm kê (thiếu dương, dư âm).
- `xuat_chi_mai` — phiếu phát sinh lý do "Xuất sang Chi Mai" (kho chung, `ho: null`). Không vào hao hụt, giá vốn hao hụt hay báo cáo hao hụt của POS.
- Phiếu nhận hàng, phiếu bị huỷ, phiếu chờ duyệt không vào. Làm lại xin 23:50 duyệt 00:10 hôm sau → nằm ở ngày DUYỆT (khác khối Hao hụt của
  Đối soát POS, ngày theo lúc xin).

### Món làm sẵn bỏ đi (`/mon-bo` · `loai`)
`/tieu-hao` chỉ kể NGUYÊN LIỆU; cửa này kể MÓN LÀM SẴN ra khỏi tủ mà không bán được.
- `hong` — phiếu phát sinh hỏng hoặc đổ vỡ · `het_han` · `noi_bo` · `khac`.
- `lam_lai` — làm lại ly bằng món làm sẵn, và đồ đã pha rồi bỏ đi của đơn huỷ (loại sau nằm ở ngày BÁN, vì phiếu kho là phiếu bán của ngày đó).
- `kiem_ke` — chênh lệch kiểm kê, chỉnh tay (thiếu dương, dư âm).
- Bán thường, đơn huỷ mà hàng về lại tủ, và phần lấy làm thành phần của món làm sẵn khác (đã ở `/pha-che`, `tp_mon_id`) KHÔNG vào.

**Phép kiểm theo từng món làm sẵn**, từ phiếu đầu tiên: Σ `/pha-che.so_ra` (mỗi phiếu × món MỘT lần) − Σ `/ban.so_ly` − Σ `/mon-bo.so_phan` − Σ `/pha-che.luong` của các dòng `tp_mon_id` = món đó
BẰNG tồn POS. Ví dụ (số của bài thử, ca M8): 100 − 5 − 25 − 8 = 62. Các lý do lệch đã biết, POS không nắn số:
- **Cỡ có hệ số cỡ khác 1:** kho trừ số ly × hệ số cỡ, `/ban` đếm ly (2 ly cỡ hệ số 1,5 trừ 3 phần). Từ bản 4: Σ (`so_ly` × `he_so_co`) = số phần kho trừ. Hệ số là số đang cài lúc kéo: chủ quán đổi hệ số thì các ngày cũ kéo lại cũng mang số mới, còn kho giữ số lúc bán.
- **Bật "Bán không kiểm kho":** đơn bán lúc đó không trừ kho, `/ban` vẫn đếm.
- **Đơn cũ:** đơn bán trước ngày POS bắt đầu trừ kho có ở `/ban` mà không có phiếu kho; đơn hoàn tiền toàn bộ kiểu cũ không có ở `/ban` mà kho đã trừ.
- **Món đổi kiểu kho** (pha tại chỗ ↔ làm sẵn): ly bán lúc đang là món pha tại chỗ có ở `/ban` mà chỉ trừ nguyên liệu, không trừ phần nào.
- **Phiếu pha chế rất cũ** có `so_ra` = null (xem `/pha-che`): không cộng được số làm ra.
- **Kết quả pha thực ít hơn số đã bán từ lô đó:** lô thành âm, mà tồn POS chỉ cộng các lô còn hàng.

Không phải lệch: kiểm kê thiếu khi phiếu pha chế còn CHỜ duyệt thì POS giảm thẳng số phần của phiếu đó → `so_ra` nhỏ đi, không có dòng `kiem_ke`; phép kiểm vẫn khớp.

### Món pha tại chỗ có thành phần là món làm sẵn (câu hỏi của Chi Mai, đã đọc code và có ca thử Q1–Q3)
- **CÓ dòng ở cả hai cửa.** `/cong-thuc` và `/tieu-hao` loại `ban` đã mở thành phần ra NGUYÊN LIỆU THÔ. Ví dụ: Cam đá xay = 2 phần Nước cam sẵn (mỗi phần 10 g cam) + 50 g đá → `/cong-thuc` ghi 20 g cam
  + 50 g đá cho một ly; bán 3 ly → `/tieu-hao` có 60 g cam + 150 g đá. Vì vậy không cần cửa riêng.
- **Coi chừng đếm hai lần:** lúc bán ly đó, POS trừ nguyên liệu thô, KHÔNG trừ món làm sẵn trong tủ. Nếu quầy pha thật bằng món đã làm sẵn từ trước, thì nguyên liệu đã xuất một lần lúc làm (`pha_che`) và trừ thêm
  một lần lúc bán (`ban`), còn tồn món làm sẵn trên POS cao hơn thật cho tới lần kiểm kê sau: khi đó món thiếu hiện ở `/mon-bo` loại `kiem_ke`, nguyên liệu dư hiện ở `/tieu-hao` loại `kiem_ke` (số âm).
  Cộng đủ mọi loại, kể cả `kiem_ke`, thì tổng đúng lại sau kiểm kê.

### Số khớp POS
- `/doanh-thu`: Σ mọi hộ của một ngày BẰNG POS › Báo cáo › Hàng ngày ngày đó ở mọi trường (cùng biểu thức máy chủ): `so_don` = Tổng đơn (gồm đơn huỷ),
  `don_huy` = đơn huỷ + hoàn tiền, `doanh_thu` = Doanh thu, `giam`, `phi_ship`, sáu cách trả (`tien_mat` đã cộng phần làm tròn và tiền trả lại khách để lại; `lam_tron`,
  `tien_thoi` ghi riêng để đối chiếu — `tien_thoi` KHÔNG phải doanh thu, là tiền quán giữ hộ khách). `hoan` = tiền hoàn trả theo **ngày hoàn** (đơn hoàn tiền vẫn ở doanh thu ngày bán; ngày hoàn có thể chỉ có `hoan`, các số khác 0).
- `/ban`: Σ theo món × cỡ BẰNG báo cáo sản phẩm của máy chủ POS (`GET /api/pos/reports/products`) cùng khoảng (không đơn huỷ, không gói nạp).
  POS chưa có màn nào hiện đủ số này; thẻ "Sản phẩm bán chạy" ở Báo cáo › Hàng ngày chỉ có năm món đầu và bỏ vài loại đơn, đừng dùng để so.
- `/vi`: `nap` = tổng nạp ví (bằng Báo cáo › Hàng ngày "tổng nạp"); `tieu` = trừ tài khoản (ví + ví người thân) của đơn hoàn thành — cùng định nghĩa
  Đối soát POS (màn Báo cáo › Đối soát xem theo Tháng, dòng "Ví: nạp · khách dùng mua hàng": Σ các ngày BẰNG nhau). Từ bản 2, ngày × hộ chỉ có `vao_that` / `ra_that` cũng có dòng, `nap` và `tieu` = 0.
- `/vi` bản 2, từ ngày đầu, mọi hộ: POS › Báo cáo › Sổ sách › "Quán đang giữ hộ khách · Tiền nạp" = Σ `vao_that` − Σ `ra_that` + điều chỉnh tay (`adjust`; giảm tay là số âm) − dòng trừ không gắn đơn
  − số dư bỏ khi khách xoá tài khoản − tiền gift card đã bán mà mã chưa nhập (kể cả thẻ hết hạn, thẻ đã huỷ mã). Mọi khoản CHỈ tính phần tiền thật, bỏ thưởng và quà: ví 110.000 (thưởng 10.000)
  bị xoá thì trừ 100.000. Ví dụ (số của bài thử, ca V16): 866.790 + 5.000 − 3.000 − 150.000 − 225.000 = 493.790.
- `/tieu-hao` + `/phieu-nhap`: với mỗi nguyên liệu, Σ `so_luong` nhận − Σ `luong` tiêu hao (mọi loại, mọi hộ, từ phiếu đầu tiên) BẰNG tồn POS (Kho › Tồn kho) —
  cùng tập phiếu kho đã duyệt.

- `/tien`: Σ mọi hộ của một ngày và một `cach` BẰNG Đối soát POS từng cột: `ban` + `nap` ở đây = bán + nạp ví ở Đối soát; `thu_no`, `tra_ra`, `rong` bằng nhau.
  So trên màn Báo cáo › Đối soát: tiền mặt xem theo Ngày hoặc Tháng; chuyển khoản chỉ hiện theo Tuần hoặc Tháng → cộng các ngày của kỳ đó lại rồi so.
- `/san-ve`: bằng số "Sàn đã chuyển" quán ghi ở POS › Báo cáo › Kênh bán (xem theo tuần). `/giu-khach`: `tien_nap`, `thuong_nap`, `qua` bằng POS › Báo cáo › Sổ sách › "Quán đang giữ hộ khách" tính tới hôm nay.
- `goi_chua_lay` và `/goi`, từ ngày đầu, mọi hộ: Σ `/goi.gia_tri` (`giao` + `tra_lai` + `het_quyen`) + `goi_chua_lay` = Σ `/doanh-thu.tien_goi`, từng đồng. Lệch duy nhất đã biết: lượt giao kiểu rất cũ
  không biết ngày giao (xem mục Gói trả trước) đã trừ khỏi `goi_chua_lay` mà không có dòng ở `/goi`.

## Tiền mặt và tiền tài khoản
`/tien` là tiền VÀO và RA theo sổ POS, tách từng ngày, từng hộ, tiền mặt riêng, chuyển khoản riêng.
- **KHÔNG phải số dư ngân hàng, cũng không phải số tiền đang có trong két.** Muốn ra số dư phải có số đầu kỳ, và phải trừ những khoản POS không biết.
- **Tiền quán chi ngoài POS không có ở đây:** tiền nhập hàng, lương, thuê nhà, rút tiền về, nộp tiền mặt vào ngân hàng, phí ngân hàng… Chi Mai tự ghi các khoản đó.
- `ban` = tiền bán hàng thu ngay (gồm bán gói trả trước, thẻ hạng; gồm phần làm tròn và tiền thừa khách để lại — tiền thật nằm trong két). Phần trả bằng ví và đơn sàn không có: không có tiền mặt / chuyển khoản nào vào.
  Theo ngày BÁN; đơn huỷ sau đó vẫn giữ ở ngày bán, tiền trả lại nằm ở `tra_ra` ngày trả. Đơn thử không tính.
- `thu_no` = khách trả nợ đơn cũ, theo ngày THU (phần đó không nằm ở `ban` của ngày bán). `ban` có thể âm trong một trường hợp cũ rất hiếm: đơn thu nợ bằng chuyển khoản rồi đổi sang tiền mặt. Đối soát POS cũng ra đúng số đó.
- `nap` = tiền khách nạp vào ví: nạp tay, gói nạp, và bán gift card. Đây là tiền thật vào quán nhưng CHƯA phải doanh thu — quán còn nợ khách.
- `tra_ra` = tiền thật trả lại khách: hoàn tiền có duyệt, huỷ đơn khách lẻ, đơn huỷ kiểu cũ trả tận tay. Huỷ / hoàn vào ví KHÔNG ra két nên không có ở đây.
  Huỷ MÃ gift card rồi trả tiền lại khách: POS không ghi vào sổ két, nên cũng không có ở đây (Đối soát POS cũng vậy) — phải trừ tay.
- **Hộ:** tiền gắn với đơn thì theo hộ của ĐƠN, kể cả khi hoàn / huỷ / thu nợ lúc hộ kia đang mở cửa. Nạp tay theo hộ lúc nạp. Không ghi hộ, hoặc đơn đã xoá hẳn = hộ 1.
- Ngày × hộ × cách không có đồng nào thì không có dòng.
- **Tiền sàn KHÔNG nằm trong `/tien`.** Sàn thu tiền của khách rồi chuyển gộp cho quán; quán ghi số đó theo TUẦN, POS không biết tiền về ngày nào → đọc ở `/san-ve`. Mỗi kênh × tuần chỉ trả số ghi MỚI NHẤT (ghi sai rồi sửa
  thì số cũ không còn); `so_tien` = 0 nghĩa là đã ghi "tuần đó sàn không chuyển". Tuần chưa ghi thì không có dòng. `/san-ve` không có hộ: POS không ghi sàn chuyển cho hộ nào. Chủ quán đổi tiền tố kênh thì `kenh` và `ma` đổi theo.
- **`/giu-khach` = tiền quán đang giữ của khách, tính tới lúc kéo**, chung hai hộ: `tien_nap` (tiền thật khách nạp còn trong ví), `thuong_nap` và `qua` (quán tặng, chưa dùng), `gift_chua_nhap` (tiền khách đã trả cho gift card còn
  hạn, chưa nhập, chưa huỷ mã), `goi_chua_lay` (giá trị các lượt chưa lấy của gói đang dùng; gói không gắn với đơn mua nào thì không có giá trị). Phần khách đã trả thật = `tien_nap` + `gift_chua_nhap` + `goi_chua_lay`
  (gói mua bằng tài khoản có thưởng nạp thì `goi_chua_lay` gồm cả phần thưởng đã dùng để mua, như `/doanh-thu.tien_goi`).

Ví dụ một ngày (số của bài thử, ca T1–T4):

| ho | cach | ban | thu_no | nap | tra_ra | rong |
|---|---|---|---|---|---|---|
| 1 | tien_mat | 158.000 | 25.000 | 245.000 | 82.000 | 346.000 |
| 1 | chuyen_khoan | 25.000 | 0 | 0 | 9.000 | 16.000 |
| 2 | tien_mat | 60.000 | 0 | 20.000 | 0 | 80.000 |
| 2 | chuyen_khoan | 0 | 15.000 | 90.000 | 0 | 105.000 |

Hộ 1 trả ra 82.000 + 9.000 dù lúc trả hộ 2 đang bán: các đơn đó của hộ 1.

## Bù trừ hai hộ
Ví khách dùng chung hai hộ: khách nạp ở hộ này, tiêu ở hộ kia. Hộ nhận tiền lúc nạp đang giữ hộ tiền cho hộ bán hàng.
- `vao_that` = tiền THẬT hộ đã nhận (hoặc tự chịu) mà thành số dư ví của khách: tiền nạp, tiền bán gift card (tính ở ngày và hộ BÁN thẻ, lúc khách nhập mã không tính lại), phần tiền
  lẻ / tiền thừa khách để vào ví (thu hồi thì âm), tiền mặt và chuyển khoản của đơn huỷ / hoàn / kết thúc gói được trả vào ví, và tiền đền bù.
- `ra_that` = tiền THẬT khách tiêu từ ví ở đơn của hộ, trừ phần đã hoàn lại ví. Gồm cả ví người thân. Ngày hoàn có thể âm.
- Cả hai đã BỎ tiền thưởng và tiền quà: đó là phần quán tặng, không hộ nào nhận nên không ai phải trả ai.
  Hoàn CÓ DUYỆT vào ví (và đền bù) cho đơn trả một phần bằng ví có thưởng: sổ ví trả lại cả phần thưởng, nên `vao_that` của lần hoàn nhỏ hơn số tiền hoàn / đền đúng phần thưởng đó.
- Dòng ví của một đơn tính vào hộ của ĐƠN, dù lúc huỷ / hoàn hộ kia đang mở cửa. Không ghi hộ = hộ 1.
- **Hộ thiếu = Σ `ra_that` − Σ `vao_that` − số đã chuyển**, cộng dồn từ ngày đầu tiên (không tính riêng từng tháng). Dương = hộ đã bán hàng trừ ví nhiều hơn tiền nhận được → hộ kia chuyển
  cho số đó. Âm = hộ đang giữ dư: phần khách chưa tiêu cộng phần nợ hộ kia. Chỉ chuyển phần hộ kia đang thiếu.
- **Vì sao đền bù nằm trong `vao_that`:** hộ làm hỏng là hộ chịu. Hộ 2 đền 20.000 rồi khách tiêu 20.000 đó ở hộ 2 → vào 20.000, ra 20.000, không đòi hộ 1. Khách tiêu ở hộ 1 thì hộ 2 trả hộ 1.
- KHÔNG tính: điều chỉnh tay, dòng trừ không gắn đơn, bỏ số dư khi xoá tài khoản, quà chào mừng, quà hết hạn, trả nợ — không có tiền chuyển giữa khách và hộ nào.
- **Huỷ MÃ gift card** (quán trả tiền mặt / chuyển khoản lại cho khách): `vao_that` KHÔNG trừ khoản trả lại đó — nó vẫn nằm ở hộ và ngày bán thẻ. Lúc chốt bù trừ phải trừ tay: "hộ thiếu"
  của hộ bán thẻ cộng thêm đúng số đã trả lại khách.
- **Gói trả trước mua hộ này, lấy hộ kia** KHÔNG nằm trong công thức trên (lấy từ gói không đụng ví). Số đó đọc ở `/goi`: các dòng `giao` có `ho` khác `ho_ban` — `ho_ban` đã nhận tiền, `ho` đã giao hàng.
- Đơn đã XOÁ hẳn thì dòng ví của nó không còn tra được hộ của đơn → tính theo hộ ghi trên dòng, không có thì hộ 1.

## Khối máy đọc
<!-- HOP_DONG_MAY_DOC:BAT_DAU -->
```json
{
  "phien_ban": 5,
  "cua": {
    "/nguyen-lieu": ["ma", "ma_nl", "ten", "don_vi_luu", "nhom", "dang_dung"],
    "/cong-thuc": ["ma", "mon_id", "mon", "co", "ma_nl", "luong"],
    "/tieu-hao": ["ma", "ngay", "ho", "ma_nl", "loai", "luong"],
    "/pha-che": ["ma", "so_phieu", "ngay", "mon_id", "mon", "so_ra", "ma_nl", "tp_mon_id", "luong"],
    "/ban": ["ma", "ngay", "ho", "mon_id", "mon", "co", "kenh", "so_ly", "doanh_thu", "he_so_co"],
    "/doanh-thu": ["ma", "ngay", "ho", "so_don", "don_huy", "doanh_thu", "giam", "phi_ship", "hoan", "tien_mat", "chuyen_khoan", "tru_tai_khoan", "san", "con_no", "lam_tron", "tien_thoi", "phi_giao_that", "phi_huy_giao", "giam_san", "tien_goi"],
    "/goi": ["ma", "ngay", "ho", "ho_ban", "loai", "so_luot", "gia_tri"],
    "/phieu-nhap": ["ma", "so_phieu", "ngay", "ma_nl", "so_luong", "don_vi", "gia"],
    "/vi": ["ma", "ngay", "ho", "nap", "tieu", "vao_that", "ra_that"],
    "/tien": ["ma", "ngay", "ho", "cach", "ban", "thu_no", "nap", "tra_ra", "rong"],
    "/san-ve": ["ma", "kenh", "tuan_tu", "tuan_den", "so_tien", "ngay_ghi"],
    "/giu-khach": ["ma", "ngay", "tien_nap", "thuong_nap", "qua", "gift_chua_nhap", "goi_chua_lay"],
    "/mon-bo": ["ma", "ngay", "mon_id", "mon", "loai", "so_phan"],
    "/khung-gio": ["ma", "thu_tu", "ten", "tu", "den"],
    "/ban-gio": ["ma", "ngay", "ho", "gio", "so_ly", "tien_mon"],
    "/khuyen-mai": ["ma", "ho", "loai", "ten", "gio_tu", "gio_den", "tu_ngay", "den_ngay", "dang_chay", "ket_luan", "ly_do", "so_ngay_so", "ly_truoc", "ly_sau", "ly_ngay_truoc", "ly_ngay_sau", "tien_ngay_truoc", "tien_ngay_sau", "da_giam", "so_don", "khach_tra", "khach_moi"]
  }
}
```
<!-- HOP_DONG_MAY_DOC:HET -->

## Nhật ký
- v1 (25.12.2026, DOC-BAO-CAO-1): bảy cửa chỉ đọc, khoá `cmk_`, trần 60 / phút / IP, 500 dòng / trang, ≤ 366 ngày, nhật ký mỗi lần đọc.
- v2 (26.12.2026, DOC-BAO-CAO-2): chỉ THÊM, mọi trường bản 1 giữ tên, nghĩa, số. Cửa mới `/pha-che`, `/goi`; `/doanh-thu` thêm `phi_giao_that`, `phi_huy_giao`, `giam_san`, `tien_goi`;
  `/vi` thêm `vao_that`, `ra_that`. `/doanh-thu` và `/vi` có thể có thêm dòng (ngày × hộ chỉ có số mới), các số bản 1 của dòng đó = 0. Mục "Bù trừ hai hộ".
- v3 (26.12.2026, DOC-BAO-CAO-3): chỉ THÊM bốn cửa `/tien`, `/san-ve`, `/giu-khach`, `/mon-bo`; chín cửa bản 2 giữ nguyên tên, trường, nghĩa, số. Mục "Tiền mặt và tiền tài khoản", phép kiểm tồn món làm sẵn,
  câu trả lời về món pha tại chỗ có thành phần là món làm sẵn.
- v4 (29.12.2026, CHIMAI-4): chỉ THÊM trường `he_so_co` ở `/ban` (món làm sẵn bán cỡ hệ số 1,5 thì kho trừ 1,5 phần). Số ly, doanh thu, `ma`, mọi cửa khác giữ nguyên.
- v5 (02.01.2027, BAOCAO-KM-1): chỉ THÊM ba cửa `/khung-gio`, `/ban-gio`, `/khuyen-mai` (chủ quán 02.01: "đảm bảo dữ liệu cũng được gọi sang Chi Mai"); mười ba cửa bản 4 giữ nguyên tên, trường, nghĩa, số.
