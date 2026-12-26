# DOC-BAO-CAO-2 — cửa đọc Chi Mai bản 2: giá vốn món làm sẵn, tiền trả Ahamove, tách tiền gói, bù trừ ví hai hộ

<!-- Chat POS bàn 53 soạn 26.12.2026 từ thư `YEU_CAU_CHIMAI_GUI_POS_26122026.md`. Chủ quán giao việc kết nối báo cáo cho chat Chi Mai (26.12 14:21).
     Model: **Opus**. CHẠY THẲNG tới hết: chỉ ĐỌC, không đường tiền nào đổi. -->

**Đọc trước:** `HOP_DONG_CHI_MAI.md`, `server/chimai/*`, `viec/DOC-BAO-CAO-1/phieu.md` (hai mục "Chủ quán" cuối file), `server/utils/doanhThuNgay.js`, `server/utils/tienDaTra.js`, `server/utils/viKhach.js`,
`server/routes/wallets.js` (`ghiVi`, `ghiHoan`), `server/utils/giaoHang.js` (`doiSoatGiao`, `daChay`), `server/kho/duLieu.js` (duyệt phiếu xuất), `server/utils/giftCard.js`.

## Việc
Chỉ THÊM cửa và trường; mọi trường v1 giữ nguyên tên, nghĩa và số. `PHIEN_BAN: 2`, ghi nhật ký, cập nhật khối máy đọc và `tinh.CUA` (thẻ Kết nối Chi Mai tự hiện theo).

1. **Cửa mới `GET /pha-che?tu&den`** — phiếu xuất pha chế ĐÃ DUYỆT, theo ngày duyệt (cùng vị từ `/tieu-hao` loại `pha_che`): mỗi phiếu × món × thành phần một dòng.
   `ma` = `pc:<phiếu>:<món>:<nl<id>|m<id>>`, `so_phieu, ngay, mon_id, mon, so_ra, ma_nl, tp_mon_id, luong`.
   - `so_ra` = số phần thực ra: dòng `thanh_pham` + dòng `ket_qua` của món đó. `ma_nl` và `tp_mon_id`: đúng một cái có giá trị, cái kia `null` (thành phần là món làm sẵn khác).
   - Một nguyên liệu tách nhiều lô → cộng lại một dòng. Không trả giá vốn POS.
   - Khớp: Σ `luong` của `ma_nl` trong một ngày BẰNG `/tieu-hao` loại `pha_che` của nguyên liệu đó, ngày đó.
2. **`/doanh-thu` thêm ba trường:**
   - `phi_giao_that` = Σ `phi_that` các chuyến ĐÃ CHẠY, `phi_huy_giao` = Σ `phi_huy`; theo ngày của đơn × hộ của đơn. Dùng CHUNG vị từ với `doiSoatGiao` (`daChay`), gồm cả đơn thử như Đối soát.
     Σ mọi hộ một ngày BẰNG Đối soát › Giao hàng. Ngày chỉ có phí giao, không có đơn tính doanh thu → vẫn có dòng, các số khác 0.
   - `giam_san` = phần quán giảm trên đơn sàn (`pos_don_kenh.giam_quan`) của đơn tính doanh thu. Lý do: đơn sàn ghi `discount` = 0 và `total` đã trừ giảm (`server/kenh/duLieu.js`), nên
     Σ `/ban` − `giam` + `phi_ship` lớn hơn `doanh_thu` đúng bằng số này. Sau khi thêm, phép kiểm **Σ ban − giam − giam_san + phi_ship = doanh_thu** phải đúng mọi ngày × hộ: viết thành ca thử với đơn thường,
     combo, chương trình, gói, thẻ, sàn có giảm, đơn hoàn. Lệch ở ca nào thì ghi nguyên nhân vào hợp đồng, không nắn số.
   - `tien_goi` = tiền khách ĐÃ TRẢ cho dòng gói trả trước nằm trong `doanh_thu` (sau phần giảm chia về dòng gói — dùng `tienDaTraTheoDong`, không viết phép chia thứ hai). KHÔNG gồm thẻ hạng (nói rõ trong hợp đồng).
3. **Cửa mới `GET /goi?tu&den`** — giá trị gói theo ngày × hộ × hộ bán: `ma` = `goi:<ngày>:<hộ>:<hộ bán>:<loại>`, `ngay, ho, ho_ban, loai, so_luot, gia_tri`.
   - `loai` = `giao` (lượt lấy từ gói, kể cả lần lấy ngay trong đơn mua; `ho` = hộ của đơn lấy), `tra_lai` (kết thúc gói có hoàn), `het_quyen` (kết thúc gói không hoàn, xoá tài khoản).
   - Giá trị một lượt = tiền đã trả cho gói ÷ tổng lượt, cùng phép với `soTienHoan` / `soTienHoanGoi`. Làm tròn sao cho lượt cuối lấy phần dư: Σ `giao` + `tra_lai` + `het_quyen` + còn lại = `tien_goi` của gói đó, đúng từng đồng.
   - Đơn mua bị huỷ → lượt đã lấy không còn nằm trong bất kỳ số nào (đơn mua cũng rời `doanh_thu`): chốt nghĩa, ghi hợp đồng, có ca thử. Loại nào dữ liệu hôm nay không suy được thì không trả, ghi Phát hiện — không đoán.
4. **`/vi` thêm `vao_that`, `ra_that`** (tiền THẬT, để hai hộ bù trừ cho nhau):
   - `vao_that` — tiền hộ đó đã nhận (hoặc tự nhận trả) mà thành số dư ví, theo ngày của dòng sổ: `topup` = `amount − thuong − qua`; bán gift card = tiền khách trả ở ĐƠN BÁN thẻ (ngày bán, hộ bán; dòng `gift_card` lúc nhập
     mã KHÔNG tính nữa); `tien_le`, `tien_thua` (kể cả dòng âm thu hồi); `refund` cách `hoan_goi`, `huy_tien_mat`, `huy_ck` (hộ của đơn gốc); `compensation` (đền — hộ của đơn được đền chịu).
   - `ra_that` — phần tiền thật khách tiêu ở đơn của hộ: `purchase` gắn đơn = `−(amount) − phần thưởng − phần quà`, trừ đi dòng `refund` trả lại phần ví (mọi cách khác ba cách trên), cũng bỏ thưởng / quà. Gồm cả ví người thân.
   - KHÔNG tính: `adjust`, `purchase` không gắn đơn, `xoa_tai_khoan`, `qua_chao_mung`, `qua_het_han`, `debt_payment`.
   - Danh sách trắng theo `type` ở MỘT chỗ; loại mới của `LOAI_TINH_VAO_VI` chưa được xếp → bài thử ĐỎ (buộc người thêm loại phải quyết).
   - Khớp: Σ mọi hộ, từ đầu: `vao_that − ra_that` + các khoản không tính (phần thật) + gift card đã bán chưa nhập = tiền thật quán đang giữ hộ (`doiSoat.soSach().giu_ho.tien_nap`). Viết thành ca thử, kể ra từng khoản lệch.
   - `ho` NULL = hộ 1, như v1.
5. Hợp đồng ghi thêm một mục "Bù trừ hai hộ" bằng lời thường: hộ thiếu = Σ `ra_that` − Σ `vao_that` − đã chuyển, cộng dồn từ đầu; vì sao đền bù phải nằm trong `vao_that` (hộ đền là hộ chịu).

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh, đột biến VS- + BV- từng vế, có đối chứng. Ca K5: bảy cửa v1 trả y nguyên số cũ (so từng dòng trước / sau trên cùng dữ liệu; chỉ khác đúng các trường mới).
- Kịch bản hai hộ: nạp ở hộ 1 (có thưởng), tiêu ở hộ 2, huỷ một phần; gift card bán hộ 1 nhập rồi tiêu ở hộ 2; đền ở hộ 2 rồi tiêu ở hộ 2 (không được đòi hộ 1); gói mua hộ 1 lấy hộ 2. Số tính TAY, không chép công thức.
- Không SĐT, tên khách, từng đơn. Trần, trang, 366 ngày, nhật ký như v1. Đo cỡ một lần kéo 7 ngày đủ 9 cửa.
- `npm test -- --day-du`, `node tu_chay/cong.js chay` ĐẠT.

## Phạm vi
- viec/DOC-BAO-CAO-2/**
- server/chimai/**
- server/utils/doanhThuNgay.js
- server/utils/tienDaTra.js
- server/utils/viKhach.js
- server/utils/giaoHang.js
- server/utils/giftCard.js
- server/kho/duLieu.js
- HOP_DONG_CHI_MAI.md
- cong_cu/thu_*.js
- client/src/pages/CaiDat/KetNoiChiMai.jsx
- client/dist/**
- kiem_tra_truoc_khi_giao.js

(Các file `server/utils`, `server/kho` chỉ được TÁCH / XUẤT hàm đọc dùng chung, không đổi hành vi.)

## Việc song song
COMBO-1b (`giuCho.js`, `orders.js`, màn quầy), CONG-HO-1 (chờ gộp). Không trùng file, trừ `kiem_tra_truoc_khi_giao.js` (chỉ thêm dòng chạy bài) và `client/dist`.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không cửa ghi. Không đổi trường v1. Không trả dữ liệu cá nhân, giá vốn POS. Không ghi khoá thật vào bất cứ đâu; bài thử dùng khoá giả.
- Chỉ push `git push -u origin viec/DOC-BAO-CAO-2`. Không đụng `main`, không merge, không tạo PR.
