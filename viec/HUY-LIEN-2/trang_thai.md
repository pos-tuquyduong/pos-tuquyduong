# HUY-LIEN-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/HUY-LIEN-2 · cây sạch
- HEAD 6483142 · FETCH_HEAD 6483142 (bằng nhau — không kéo)
- git log --oneline -3:
  - 6483142 PHIEU: HUY-LIEN-2 đợt B — hộp Huỷ đơn biết trước cách huỷ đơn giao + Huỷ đã hoàn tiền ngoài máy (chờ duyệt kế hoạch)
  - f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  - 5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
- Phiên `tiep` 10.12 (B6): mở với HEAD 300d6b61; hook mở phiên kéo tới 048d215c. Bước 1: nhánh viec/HUY-LIEN-2, cây sạch, HEAD 048d215c · FETCH_HEAD 048d215c
  (bằng nhau — không kéo thêm). git log --oneline -3:
  - 048d215c PHIEU: HUY-LIEN-2 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
  - 300d6b61 HUY-LIEN-2: trạng thái — kết quả --day-du và cổng tĩnh
  - bd5476c2 HUY-LIEN-2: bằng chứng đỏ, trạng thái B1–B5, kế hoạch phần B6 (chờ chủ quán duyệt)

## Tiến độ
- Bước 2: đọc phiếu, CLAUDE.md, KHUON_LOI.md, code giaoHang.js / orders.js (huỷ, hoanVi, GET /:id) / donQuay.js / doiSoat.js / donThu.js / pinChuQuan.js /
  HopHuyDon.jsx / Orders.jsx / DoiSoat.jsx / api.js (số dòng ghi trong ke_hoach.md).
- Bước 3: viết ke_hoach.md; agent phụ chỉ đọc soát 4 câu → 9 ý bổ sung, máy kiểm lại từng ý trên code rồi ghép vào mục "Bổ sung sau soát kế hoạch".
- Kho mở từ bản chụp NÔNG: 3 bài chạy thật (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) đỏ vì thiếu commit cũ (cbbb809). Đã `git fetch -q --unshallow origin viec/HUY-LIEN-2`
  (chỉ tải lịch sử, không đổi file) → `npm test`: PASS 205 · FAIL 0 · CẢNH BÁO 1.
- **DỪNG — việc TIỀN, chờ chủ quán duyệt kế hoạch + trả lời 4 câu hỏi (cuối ke_hoach.md).** Chưa sửa code, chưa viết bài thử.
- 08.12 15:14 chủ quán DUYỆT kế hoạch (phiếu mục "## Chủ quán trả lời kế hoạch", commit 53c24762): 4 câu OK; câu 4 mở rộng thành B6 (Cần duyệt) — B6 là
  việc tiền: bổ sung kế hoạch rồi dừng chờ duyệt lại.
- B1–B5 XONG (mã + bài thử + đột biến) — chi tiết dưới. B6: kế hoạch ở cuối `ke_hoach.md` ("## Phần B6"), dừng chờ duyệt.
- 10.12 16:10 chủ quán DUYỆT phần B6 (phiếu commit 048d215c, đồng ý cả 3 đề xuất; hạn cổng ĐẠT trước 18:00 11.12). Phiên `tiep` làm B6 — XONG (mục "## B6").
- /ra-soat vòng 1: KHÔNG ĐẠT (8 lỗi) → vòng sửa 1. Vòng 2: KHÔNG ĐẠT, 8 lỗi NHẸ → vòng sửa 2. Vòng 3 (cuối): KHÔNG ĐẠT, 3 lỗi NHẸ → vòng sửa 4 theo LUAT §6.5,
  SOÁT LẦN CUỐI: chat soát thay (mục "## Soát"). Tiếp: soát bảo mật, cổng `chay`.

## B1–B5 — đã làm
| Nghiệm thu | Chỗ vá | Ca thử | Đột biến |
|---|---|---|---|
| B1 một hàm `cachHuyDon` (màn + cổng) | `server/utils/giaoHang.js` (`cachHuyDon`, `kiemHuyDonGiao` gọi nó, nhóm trạng thái dùng chung) · `donQuay.ganThongTinDon` gắn `giao.cach_huy` theo người xem · `orders.js` GET danh sách / chi tiết truyền `req.user` | A0–A1z, A12–A16c | VS-CACH-BO-DOI-TAI-XE · VS-CACH-DA-DONG-CON-HUY · VS-DUOC-QUAN-LY · BV-KIEM-CHEP-DIEU-KIEN · BV-KIEM-HUY-CHUYEN · BV-CACH-HUY-THAN-LOI · BV-KIEM-KHAC-NHANH · VS-KIEM-QUAN-LY-HOAN · VS-KIEM-HOAN-LA · BV-CACH-HUY-DANH-SACH · VS-CACH-HUY-KHONG-VAI-TRO · BV-HUY-CHUYEN-DA-DONG |
| B2 hoàn ngoài máy — chỉ chủ quán + PIN, máy chủ tính số | `giaoHang.kiemHoanNgoaiMay` (trước giao dịch: quyền → cách → đơn đúng nhánh → PIN) · `orders.js` route huỷ + `hoanVi` ghi cột `cach` · bước `075_hoan_ngoai_may.js` | C1–C1c, C2, C3–C3d, C4–C7c, C9, C10 | BV-CHI-CHU-QUAN · BV-PIN · VS-PIN-TRUOC-QUYEN · VS-PIN-TRUOC-NHANH · BV-KIEM-TRUOC-GIAO-DICH · BV-CACH-CK · VS-SO-TIEN-CHI-TIEN-MAT · BV-HOAN-NGOAI-TRUYEN · VS-MAC-DINH-CACH |
| B2 hộp Huỷ đơn theo cách huỷ (chuỗi huỷ chuyến + huỷ đơn, chọn đồ đã pha, đổi nhánh giữ chữ) | `HopHuyDon.jsx` (viết lại) · `api.js` `buildApiError` chép `cach_huy` · `Orders.jsx` truyền `giao` + `moSuCo` | B0–B10, B2h, B3b, B7b | VS-CHUOI-GOI-LAI · VS-CHUOI-QUEN-BUOC-1 · VS-DOI-NHANH-XOA-CHU · BV-DOI-NHANH · BV-HOP-KHONG-DUOC · VS-HOP-PIN-LUON-TIEN-MAT · BV-API-CACH-HUY |
| B3 chữ "Xử lý sự cố" (hết "Báo sự cố") + nút "Xử lý sự cố →" mang lý do | `giaoHang.js` hai câu lỗi · `HopHuyDon.jsx` nhánh xu_ly_su_co · `Orders.jsx` `moSuCoTuHuy`, `openDamageModal(order, ghiChu)`, biến `coQuyenSuCo` | B5, B11–B11c, D1, A15 | BV-SU-CO-CON-NUT-HUY · BV-NUT-SU-CO · VS-SU-CO-MAT-GHI-CHU · BV-CHU-BAO-SU-CO |
| B4 Đối soát + két tách theo cách | `doiSoat.js` (`tienTheoSo` trừ đúng sổ, `tongHop` thêm `hoan_chuyen_khoan`) · `donThu.js` (két chỉ tính `cach = 'tien_mat'`) · `DoiSoat.jsx` dòng hoàn CK | C2b (ngày / tuần / tháng — tiền mặt 150.000 ≠ CK 75.000), C2c, D2 | VS-DOISOAT-CK-KHONG-TRU · BV-DOISOAT-LOC-CACH · BV-DOISOAT-CK · BV-DONTHU-LOC-CACH · BV-DOISOAT-MAN |
| B5 bài thử + đột biến | `cong_cu/thu_HUYLIEN2.js` (83 ca lúc B5; nay 151 gồm B6 + các vòng sửa, trong bộ kiểm) · `viec/HUY-LIEN-2/dot_bien.py` (37 đột biến lúc B5; nay 99, có đối chứng, `--cay-goc`) | — | — |

- (Lúc xong B5 — số mới nhất ở mục B6.) Bằng chứng đỏ lúc đó: gốc 53c24762, thu_HUYLIEN2 3 đạt · 76 hỏng; DONGOP1 C9 đỏ; QUYENRA1 T3g đỏ. Sau vá: 83 · 80 · 77 đạt.
- Đột biến lúc đó: ĐỐI CHỨNG XANH (83 đạt) · TỔNG 37 · BẮT 37.
  Lần chạy đầu: 34/37 — lọt VS-DOISOAT-CK-KHONG-TRU (C2b hai khoản cùng 75.000 che lỗi trừ nhầm sổ → thêm khoản tiền mặt thứ hai, C1c), lọt BV-NUT-SU-CO (B11c chỉ
  soi `moSuCo={` → soi đúng biểu thức), lạc VS-PIN-TRUOC-QUYEN (C3 quản lý gửi PIN ĐÚNG nên kiểm PIN trước quyền không tốn lượt → gửi PIN sai).
- Bài cũ sửa (bài sửa thường, ĐỎ trên gốc — LUAT §6.7 / §6.8): `thu_DONGOP1.js` C9 thêm `cach_huy` vào danh sách trắng khối giao (trường phiếu thêm);
  `thu_QUYENRA1.js` T3g soi biến `coQuyenSuCo` (cùng biểu thức vai quản lý VÀ `manage_orders`) + nút dùng biến — điều kiện gom một chỗ cho nút ở chi tiết và lối
  "Xử lý sự cố →" của hộp Huỷ đơn (K4 một vị từ).
- `node kiem_tra_truoc_khi_giao.js --day-du` (trên mã commit 7a9304e5; sau đó chỉ đổi tài liệu viec/): PASS 210 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ
  `packages.js:196` route GET có lệnh ghi — ngoài Phạm vi).
- Cổng `node tu_chay/cong.js tinh . f17fa62e HEAD viec/HUY-LIEN-2`: chỉ đỏ A20 (chưa soát bảo mật) + A19 (chưa ghi HEAD ĐÃ KIỂM) — hai bước cuối phiếu, làm sau
  B6 (soát bảo mật + /ra-soat cả nhánh một lần). `cong.js chay` chạy cùng lúc đó.
- Sửa ngoài kế hoạch (vòng tự rà): ô PIN của hộp nằm NGOÀI khung có `stopPropagation` → bấm vào ô PIN lan ra lớp nền đóng cả hộp; đã dời vào trong khung.

## B6 — xin chủ quán duyệt huỷ (đã làm, phiên `tiep` 10.12)
| Nghiệm thu B6 | Chỗ vá | Ca thử | Đột biến |
|---|---|---|---|
| Loại `huy_hoan_ngoai_may` trong LOAI, mặc định chủ quán · để biết 1 · 30 phút · không im ngoài giờ; đổi được ở Cài đặt | `server/viec/tinh.js` (LOAI, `conPhut`) · `server/utils/amThanh.js` (việc `duyet_huy`) · bước `076_yeu_cau_huy.js` (cột cach_hoan, do_da_pha) | E5a, E6a, E9b, E1, AMTHANH1 E2 | VS-MAC-DINH-QL · VS-GAN-CAI-DAT-MAC-DINH · BV-COT-DO-DA-PHA · VS-AM-LOAI · BV-CHO-LOAI |
| Người không tự huỷ được → hộp "Gửi chủ quán duyệt" → MỘT yêu cầu / đơn, "Đã gửi, chờ duyệt (còn n phút)" | `duong.js` POST /yeu-cau nhánh loại huỷ (cổng `cancel_order`) · `duLieu.xinHuy` (kiểm `cachHuyDon`, ON CONFLICT) · `donQuay.ganThongTinDon` gắn `cach_huy.yeu_cau` · `HopHuyDon.jsx` · `api.js viecApi.xinHuy` | E1, E1c, E2, E7a, E7 ×11, E7b, E7c, E7d, E10–E10e, B6, B6c | BV-XIN-CAN-QUYEN · BV-XIN-TU-HUY-DUOC · BV-XIN-NHANH · BV-XIN-CHON-DO · VS-XIN-LUON-TIEN-MAT · VS-THAN-HUY-MAT-DO · BV-GAN-YEU-CAU · BV-HOP-GUI-DUYET · BV-HOP-DA-GUI · VS-HOP-YEU-CAU-CU · VS-HOP-GUI-THIEU-DO · BV-XIN-CACH-HUY-LOI · BV-TRA-LOI-THEM |
| Duyệt (chủ quán PIN, quản lý mật khẩu) → huỷ bằng CHÍNH hàm huỷ của quầy, cách = cách đã xin, ghi người xin + duyệt; kiểm lại lúc duyệt → "Hết hiệu lực"; hai lần duyệt = một lần huỷ | `orders.js huyDonTrongGiaoDich` (hàm chung route + duyệt; cổng `cancel_order` trong hàm) · `duLieu.duyetHuy` / `ghiHetHieuLuc` / `DON_DA_DOI` · `duong.js` duyệt rollback rồi ghi hết hiệu lực · `utils/xacNhanDuyet.js` | E1b, E1d, E3, E4 ×8, E4d, E5a, E5b, E5d, E5e, E5c, E6b, E8, E8b, E8c | BV-DUYET-HUY · BV-DUYET-ROLLBACK · BV-GHI-HET-HIEU-LUC · VS-HET-HIEU-LUC-MOI-LOI · BV-KHOA-TRUNG · BV-DUYET-QUYEN-HUY · VS-HET-HIEU-LUC-BO-404 · VS-DON-DOI-BO-DANG-GIAO · VS-DON-DOI-BO-HUY-CHUYEN · VS-DON-DOI-BO-CHON-DO · VS-DON-DOI-BO-DA-HUY · VS-DON-DOI-BO-KHONG-HOAN |
| Người tự huỷ được (chủ quán PIN; quản lý mật khẩu khi Cài đặt "ql") làm thẳng tại quầy; nhân viên gửi thẳng vào route huỷ → 403 | `giaoHang.cachHuyDon` (`duoc` theo cài đặt, `xac_nhan`) · `kiemHoanNgoaiMay` (đọc cài đặt, `xacNhanNguoiDuyet`) · `HopHuyDon.jsx` ô mật khẩu / PIN | E6a, E6b, E6c, E6d, E10e | VS-DUOC-BO-CAI-DAT · VS-KIEM-GIAO-MAC-DINH · VS-KIEM-HOAN-MAC-DINH · VS-QL-KHONG-MAT-KHAU · VS-XAC-NHAN-PIN-CHO-QL · VS-HOP-MAT-KHAU-PIN |
| Màn Cần duyệt: thẻ huỷ (mã đơn, khách, số hoàn MÁY CHỦ tính, cách, đồ đã pha, còn n phút) | `duLieu.hop` / `donHuy` (số qua `chiaHoan`) · `HopDuyet.jsx` | E9a, E9f, E9g | BV-HOP-SO-TIEN · BV-HOP-DUYET-THE-HUY · VS-HOP-DUYET-SO-HOAN |
| Vòng sửa 2: lỗi xin / quyền kèm `cach_huy` (hộp tự sang nhánh) · MỘT vị từ duyệt huỷ (Cài đặt việc + quyền Huỷ đơn) cho thẻ, chuông, kiểm trước mật khẩu và hàm huỷ · huỷ / xoá đơn ở quầy đóng yêu cầu chờ · lý do cắt 240 lúc xin · mã `DON_KHONG_HOP_LE` | `duLieu.xinHuy` / `kiemDuyet` / `coQuyenLoai` / `duocDuyetLoai` / `hop` / `tomTat` / `dongYeuCauHuy` / `LY_DO_TOI_DA` · `orders.js coQuyenHuy` + gọi `dongYeuCauHuy` ở hàm huỷ và route xoá · `giaoHang.kiemHoanNgoaiMay` · `duong.js` | E7e, E10f, E6e, E5e, E5f, E4e ×2, E4f, E7f, E7 mã đơn, E10c, E4 refunded / đơn mất | VS-XIN-CHON-DO-KHONG-CACH · BV-HOAN-QUYEN-CACH · BV-MOT-VI-TU-KIEM · BV-MOT-VI-TU-HOP · BV-MOT-VI-TU-TOM-TAT · VS-QUYEN-LOAI-BO-HUY · BV-HUY-DONG-YEU-CAU · BV-XOA-DONG-YEU-CAU · VS-DONG-YEU-CAU-DE-DA-DUYET · BV-GHI-HHL-DIEU-KIEN · VS-LY-DO-CAT-300 · BV-MA-DON-RIENG |
| Vòng sửa 4: câu đóng yêu cầu khoá theo ĐƠN và theo LOẠI | `duLieu.dongYeuCauHuy` | E4e ×2 (đơn khác + yêu cầu in gift cùng số giữ `cho`) | VS-DONG-YEU-CAU-MOI-DON · VS-DONG-YEU-CAU-MOI-LOAI |
| Máy quầy thấy kết quả (duyệt / từ chối / hết hiệu lực / hết hạn); tiếng theo loại; chủ quán "để biết" khi quản lý duyệt | `duLieu.tomTat` (ket_qua của chính mình, cho_loai, để biết theo loại) · `ViecNoi.jsx` (`loiKetQua`, dải, dòng để biết) · `CaiDatViec.jsx` ô để biết | E9c, E9d, E9e, E9h, E9i, E9j, E9k, E9l | BV-KET-QUA · VS-KET-QUA-NGUOI-KHAC · VS-KET-QUA-LOI · VS-KEU-LOAI-GIFT · BV-DAI-KET-QUA · BV-DE-BIET-HUY · VS-DE-BIET-BO-CAI-DAT · BV-DAI-BIET-HUY · BV-CAI-DAT-BIET-HUY |

- Bằng chứng đỏ (`bang_chung_do.txt`, bài BẢN CUỐI sau vòng sửa 4): gốc 53c24762 → thu_HUYLIEN2 4 đạt · 143 hỏng (147 ca in — 4 ca B1/B2/B3/B1b cần
  huyTheoChuoi), DONGOP1 C9, QUYENRA1 T3g, AMTHANH1 E2 đỏ; gốc 300d6b61 (trước B6) → thu_HUYLIEN2 84 đạt · 67 hỏng, AMTHANH1 E2 đỏ.
  Sau vá: 151 · 80 · 77 · 152 đạt, 0 hỏng.
- Đột biến (bản cuối, chạy trọn một lần trên mã sau vòng sửa 4): ĐỐI CHỨNG XANH (151 đạt · 0 hỏng) · TỔNG 99 · BẮT 99 · SỐNG 0 · HỎNG 0 · LẠC 0.
  Lịch sử: lần đầu sau vòng sửa 1 — 83/85 (2 lạc neo, neo lại d1fcba88); sau vòng sửa 2 — 94/97 (2 lạc neo + 1 SỐNG, xem mục Soát); vòng sửa 4 thêm 2.
  Bỏ khỏi bộ: BV-CHOT-DIEU-KIEN (gỡ `AND trang_thai='cho'` của câu chốt) SỐNG — libsql cục bộ tuần tự hoá, không dựng được đua tất định → Chưa kiểm.
- `node kiem_tra_truoc_khi_giao.js --day-du` trên mã cuối (5c873447; sau đó chỉ đổi viec/): PASS 210 · FAIL 0 · CẢNH BÁO 1 (packages.js cũ), dist KHỚP src.
- Bài thử cũ sửa (bài sửa thường, ĐỎ trên gốc): `thu_AMTHANH1.js` E2 danh sách trắng việc thêm `duyet_huy` (LUAT 6.7).
- Lệch kế hoạch B6: (1) ca B6 viết thêm vào `thu_HUYLIEN2.js` (không tách bài mới — dùng chung khung dựng hộp / máy chủ); (2) `docLyDoHuy` KHÔNG dời sang utils/
  (duLieu require lười routes/orders — Phát hiện); (3) thân `huyDonTrongGiaoDich` giữ thụt lề + `[lyDo.chu,` cũ để neo M11 của `thu_gia_lap.js` (file luật, ngoài
  Phạm vi) còn khớp — "xin: <người>" nối vào ghi_them ở duLieu thay vì sửa câu UPDATE; (4) `ganThongTinDon` gộp cài đặt + yêu cầu chờ vào câu giao (LEFT JOIN)
  để giữ ≤ 2 truy vấn (DONGOP1 C20).

## Soát (/ra-soat)
### Vòng 1 (10.12, cả nhánh 6483142b^..511c0100) — báo cáo nguyên văn
KHÔNG ĐẠT

Tóm tắt: code B6 chạy đúng ở đường chính. Mình tự chạy lại: thu_HUYLIEN2 được 133 đạt · 0 hỏng; đột biến 72 · BẮT 72; `--day-du` được PASS 210 · FAIL 0 · CẢNH BÁO 1; thu_VIECDUYET1 được 94 đạt. Đường tiền (máy chủ tự tính, một giao dịch, chống đua) đứng vững. KHÔNG ĐẠT vì hai lý do. Một: hồ sơ B6 chưa xong — chưa ghi bằng chứng đỏ, trang_thai còn cũ, cổng tĩnh đỏ 3 lý do. Hai: có 1 lỗ K4 về quyền và 1 cài đặt "để biết" không có tác dụng.

LỖI TÌM ĐƯỢC:
1. server/viec/duLieu.js:240-241 (tomTat chỉ đọc `loai = 'in_gift'` cho dải "để biết") + server/viec/tinh.js:11 (loại mới đặt `de_biet: 1` theo phiếu) + client/src/pages/Viec/CaiDatViec.jsx:89 (ô "để biết" chỉ hiện cho in_gift).
   - Cài đặt "để biết" của loại huy_hoan_ngoai_may không có tác dụng.
   - Khi cài "Quản lý hoặc chủ quán", quản lý duyệt huỷ (tiền đã ra két hoặc chuyển khoản) thì chủ quán không nhận thông báo nào.
   - Quản lý tự huỷ tại quầy thì cũng không có dòng pos_yeu_cau nào để báo.
   - Kế hoạch K4 đã liệt kê tomTat, nhưng phần deBiet chưa được lọc theo loại. — K4.
2. server/viec/duLieu.js:153 và server/viec/duong.js:68-80: đường DUYỆT gọi huyDonTrongGiaoDich mà không kiểm `checkPermission('cancel_order')` của người duyệt.
   - Route PUT /:id/cancel có cổng này ở orders.js:1936, nhưng cổng nằm ở middleware, không nằm trong hàm chung.
   - Hậu quả: quản lý bị chủ quán tắt quyền "Huỷ đơn" vẫn huỷ được (kèm ghi sổ hoàn) qua nút Duyệt, khi Cài đặt việc để "ql".
   - Không có ca thử, không có đột biến. — K4 (đường song song mất cổng của route).
3. Bài thử E10c xanh oan (K3 + K1).
   - Bài ở cong_cu/thu_HUYLIEN2.js:549-558 giả lập máy chủ trả KHONG_HOAN_NGOAI_MAY kèm `cach_huy` cho lối "Gửi chủ quán duyệt".
   - Máy chủ thật (duLieu.js:135-136, trả qua traLoi ở duong.js:35) chỉ trả `{error, code}`, không có cach_huy.
   - Thực tế: đơn đổi bước lúc nhân viên bấm gửi thì hộp KHÔNG tự chuyển nhánh (HopHuyDon.jsx:106/143), chỉ hiện lời "đóng hộp, mở lại".
   - Phiếu B2 "hộp tự chuyển sang nhánh đúng" không đúng ở lối xin, mà bài vẫn báo đạt.
4. Ca "E7 xin: mã đơn không phải số" XANH trên cây trước B6 (048d215c), vì đường gift cũ cũng trả 400 YEU_CAU_KHONG_HOP_LE. Ca này không phân biệt được bản vá. — K3.
5. Hồ sơ B6 chưa làm (K1/K4 — chạy lại bằng chứng mà chưa cập nhật số):
   - viec/HUY-LIEN-2/bang_chung_do.txt chỉ có đợt B1–B5 (SỐ CA thu_HUYLIEN2 = 83), không có mục E, không có thu_AMTHANH1.
   - Mình chạy `dot_bien.py --cay-goc 048d215c`: thu_HUYLIEN2 85 đạt · 48 hỏng; thu_AMTHANH1 E2 đỏ. Đỏ tái lập được nhưng chưa ghi.
   - trang_thai.md còn ghi "B6 … DỪNG chờ chủ quán duyệt", "83 ca", "TỔNG 37 · BẮT 37", và mục Câu hỏi B6 "chờ duyệt". Cả bốn đều đã sai với HEAD.
   - Mục "Chưa kiểm" không có gì của B6.
   - `node tu_chay/cong.js tinh . f17fa62e HEAD viec/HUY-LIEN-2` đỏ: A17 (35 tên đột biến B6 chưa ghi vào trang_thai), A19 (thiếu HEAD ĐÃ KIỂM), A20 (chưa soát bảo mật).
6. server/routes/orders.js:2105: chú thích "duyệt huỷ ở mục Việc gọi CHÍNH hàm huỷ này" gắn nhầm vào dòng `chiaHoan`, lẽ ra thuộc huyDonTrongGiaoDich ở dòng 2104. — K1 nhẹ.
7. server/viec/duLieu.js:154 nối thêm " · xin: <người>" vào ghi_them, rồi docLyDoHuy (orders.js:1793) cắt còn 300 ký tự. Lý do dài thì mất dấu người xin trong cancelled_reason và trong sổ hoàn (vẫn còn ở pos_yeu_cau.nguoi_xin). — nhẹ.
8. Đột biến dự kiến trong kế hoạch mà chưa có:
   - BV-CHOT-DIEU-KIEN, BV-HUY-CHUNG-CHEP, BV-KIEM-LAI-LUC-DUYET.
   - Danh sách DON_DA_DOI (duLieu.js:21): hai mã HUY_CHUYEN_TRUOC, KHONG_HOAN_NGOAI_MAY và vế `status === 404` (duLieu.js:157) không có ca. Gỡ từng vế ra thì sẽ sống.
   - Điều kiện `AND trang_thai = 'cho'` của ghiHetHieuLuc (duLieu.js:164-165) không có đột biến. — K3 nhẹ.

NGHI NGỜ:
- K5 / cần chủ quán biết: quyền cancel_order của nhân viên mặc định = 0 (server/database.js:1092; bước 025 đặt về 0). Vì vậy mặc định NHÂN VIÊN không gửi được "Gửi chủ quán duyệt" (cổng QUYEN_HUY ở duong.js:51), chỉ quản lý (khi cài "Chỉ chủ quán") gửi được. Câu 1 của kế hoạch B6 không nói mặc định này. Muốn nhân viên gửi được thì phải bật cho nhân viên quyền huỷ thẳng mọi đơn quầy (trả tiền mặt từ két). Bài thử E bật quyền tay (`quyenNV(true)`).
- Đối soát (LUAT §5):
  - Sổ hoàn ghi theo giờ DUYỆT, còn tiền mặt ra két lúc nhân viên trả. Lần đếm két rơi giữa hai mốc thì lệch.
  - Yêu cầu bị từ chối hoặc hết hạn sau khi nhân viên "đã hoàn" thì két hụt mà không có dòng sổ nào. Chưa có quy tắc đối soát cho yêu cầu huỷ không được duyệt.
- Bố trí (mục 8 · LUAT §3): viec/duLieu.js require lười routes/orders (docLyDoHuy, chiaHoan, huyDonTrongGiaoDich — dòng 52, 129, 153, 192); giaoHang.js:438 require lười viec/duLieu → thành vòng route ↔ utils ↔ viec. Kế hoạch hứa "dời docLyDoHuy vào utils/" nhưng chưa làm. Gọn hơn: đặt huyDonTrongGiaoDich, docLyDoHuy, chiaHoan vào một server/utils/huyDon.js.
- server/routes/orders.js:1839: thụt lề sai giữ nguyên chỉ để khớp neo đột biến M11 của thu_gia_lap.js — mã chạy thật đang bị bài thử định hình.
- donQuay.js:43-46 đọc ai_duyet bằng câu con riêng + gopCaiDat với dòng giả, trong khi giaoHang.docCaiDatHuy cũng đọc cùng cài đặt đó → hai cách đọc một cài đặt (chủ ý để giữ ≤ 2 truy vấn, chấp nhận được).

TRẢ LỜI 8 MỤC:
1. K3: B1–B5 có ghi đỏ trên gốc (bang_chung_do 76 hỏng). B6 đỏ tái lập được (48 hỏng trên 048d215c) nhưng CHƯA ghi. Bài kiểm vắng mẫu nguy hiểm ở A14 (không chép điều kiện) và D1 (không còn "Báo sự cố"). Ca B6 chủ yếu chạy hành vi thật trên máy chủ thật, nên marker suông không làm xanh được. Lỗ: E10c (giả lập lệch máy chủ thật), ca E7 "mã đơn không phải số", các vế DON_DA_DOI ở mục 8.
2. K4: grep `pos_yeu_cau` ngoài duLieu ra 3 chỗ (donQuay.js:44 đã lọc theo loại; backup.js:84 và :225 chỉ là nhãn / danh sách bảng). Trong duLieu: soIn, choThe, conLenhCho vẫn giữ in_gift (đúng); hop và tomTat cho_ids đã theo loại; deBiet chưa (lỗi 1). Gọi xacNhanNguoiDuyet ở 2 chỗ (duong.js:49, giaoHang.js:484); kiemPinChuQuan ở duong.js:102 (Cài đặt, chỉ chủ quán, đúng). Lối huỷ: huyDonTrongGiaoDich có 2 nơi gọi (orders.js:1949, duLieu.js:153) — nơi thứ hai thiếu cổng cancel_order (lỗi 2).
3. K5:
   - xin in gift cũ: thân không có `loai` → next() (duong.js:53), E7a + thu_VIECDUYET1 94 đạt.
   - huỷ đơn thường, đơn có tài khoản: C7, C7b.
   - chủ quán tự huỷ bằng PIN: C1, C2.
   - quản lý huỷ đơn giao thường: C7c.
   - quản lý (ql) tự huỷ bằng mật khẩu: E6d.
   - duyệt đơn ngày trước: E5d giữ 'cho'.
   - Không thấy chặn oan nào trong code; điểm cần chủ quán biết là quyền nhân viên mặc định (mục NGHI NGỜ).
4. K1: lỗi 5 (trang_thai cũ), lỗi 6 (chú thích sai dòng). Chú thích donQuay "≤ 2 truy vấn / LEFT JOIN không nhân dòng" đúng (ux_yeu_cau_cho là chỉ mục duy nhất theo (loai, doi_tuong_id) WHERE cho, ở 067:32).
5. Đường tiền:
   - Số hoàn = chiaHoan → soTienHoan, chỉ đọc (tienDaTra.js:44-60). Thân gửi so_tien bị bỏ qua (C4, E1).
   - Duyệt: một trongGiaoDich (duong.js:76) gồm chot có điều kiện (duLieu.js:99) + huyDonTrongGiaoDich (UPDATE … status='completed' + kiểm changes, orders.js:1840-1851) + sổ (order_id UNIQUE, 025:15) + kho + ví + điểm. Hỏng thì rollback rồi mới ghiHetHieuLuc có điều kiện.
   - Hai người cùng duyệt / cùng xin: E3, E2 → một lần.
   - Không thấy trường tiền nào lấy từ màn hình.
6. P1: client/src đổi lần cuối ở c1a67421, cùng commit dist. `--day-du` PASS 210 · FAIL 0 (có so băm dist).
7. Nghiệm thu: bảng dưới.
8. Đơn giản: vòng require + đặt sai lớp, thụt lề vì neo đột biến, hai cách đọc cài đặt (mục NGHI NGỜ). Tính năng tiền B6 chưa có quy tắc đối soát cho yêu cầu bị từ chối / hết hạn.

NGHIỆM THU: 21/26 mục có bằng chứng · mục thiếu:
- B4 "Bài thử ĐỎ trên gốc" cho phần B6 — chưa ghi bang_chung_do (lỗi 5).
- B4 "/ra-soat, /soat-bao-mat, cong.js chay ĐẠT" — cổng tĩnh đỏ A17/A19/A20, chưa có kết quả `cong.js chay`.
- B2 "đơn vừa đổi bước → hộp tự chuyển nhánh" — chỉ đúng ở lối huỷ (B7); lối "Gửi chủ quán duyệt" không đúng (lỗi 3).
- B6 "de_biet: 1" — giá trị có nhưng không có tác dụng (lỗi 1).
- B5 thử tay — việc của chủ quán, chưa làm.

Các mục có bằng chứng:
- B1: A0–A1z, A12–A14, A16.
- B2: B4, B5, B6, B6b, B8, B2h, B9, B10, C1–C7c.
- B3: D1.
- B4: C2b (ngày / tuần / tháng); đột biến 72/72; `--day-du`.
- B6: E1b, E2, E3, E4×3 + E4d, E5a, E5b, E5c, E6a–d, E7×11, E8–E8c, E9a–i, E10–E10e.

CHƯA SOÁT ĐƯỢC:
- Không có origin/main ở máy này (người gác chặn ls-tree) → chưa kiểm số bước 075 / 076 có trùng main lúc gộp không.
- Đua trên Turso thật (bài chạy kho SQLite tạm).
- Giao diện trên điện thoại, ô mật khẩu / PIN trong khung với sự kiện DOM thật.
- `node tu_chay/cong.js chay` (chỉ chạy `tinh`).
- Soát bảo mật cả nhánh (A20).

BÀI HỌC:
- KHOÁ: bài thử giả lập máy chủ cho màn phải dùng ĐÚNG thân lỗi mà máy chủ thật trả. Cách khoá: một ca máy chủ thật cho cùng tình huống so dạng thân lỗi với bản giả (vụ E10c).
- KHOÁ: hàm huỷ / ghi tiền gọi từ ≥ 2 đường phải tự mang cổng quyền của route (không để cổng ở middleware), kèm ca "người duyệt không có quyền huỷ → 403".
- NGUYÊN TẮC (K4, KHUON_LOI): thêm một loại vào máy có sẵn → grep MỌI chỗ lọc theo loại cũ, kể cả cài đặt phụ (de_biet), và ô Cài đặt đang ẩn theo loại.
- NGUYÊN TẮC (K3): ca mã lỗi trên cửa vào dùng chung (cùng route, phân nhánh theo thân) phải có code KHÁC với nhánh cũ, nếu không sẽ xanh trên gốc.
- NGUYÊN TẮC: câu hỏi xin chủ quán quyết về quyền phải nêu giá trị MẶC ĐỊNH hiện tại của quyền đó.

**Vòng sửa 1 (máy):** lỗi 1 → tomTat "để biết" theo loại (`loaiBiet`), dải ViecNoi viết theo loại, ô Cài đặt việc hiện cho loại huỷ (ca E9j, E9k, E9l). Lỗi 2 → cổng quyền
`cancel_order` nằm TRONG `huyDonTrongGiaoDich` (ca E5e). Lỗi 3 → lỗi xin (`KHONG_HOAN_NGOAI_MAY`, `TU_HUY_DUOC`) mang `cach_huy` hiện tại, `traLoi` chép trường thêm
(ca máy chủ thật E7d). Lỗi 4 → ca so thêm lời "Chọn đơn". Lỗi 5 → hồ sơ này + bang_chung_do. Lỗi 6 → chú thích về đúng dòng. Lỗi 7 → lý do cắt 240 trước khi nối
"xin: …". Lỗi 8 → thêm ca E4 tim_xe / gắn tài khoản / đơn bị xoá + đột biến từng vế DON_DA_DOI và vế 404; BV-CHOT-DIEU-KIEN SỐNG (xem Chưa kiểm) — không đưa vào bộ;
BV-HUY-CHUNG-CHEP / BV-KIEM-LAI-LUC-DUYET không dựng (duyệt gọi đúng hàm chung — BV-DUYET-HUY; kiểm lại lúc duyệt = các vế DON_DA_DOI). Nghi ngờ: ghi Phát hiện.

### Vòng 2 (10.12, cả nhánh 6483142b^..a0466c0f) — báo cáo nguyên văn
KHÔNG ĐẠT (lỗi còn lại đều [NHẸ] — không lỗi tiền / điểm / ví / bảo mật; theo LUAT §6.5 làm được vòng sửa 2 ngay trong phiếu)

Tóm tắt: 8 lỗi vòng 1 đã sửa thật. Mình tự chạy lại trên HEAD a0466c0f và tất cả đều xanh:
- thu_HUYLIEN2: 141 đạt · 0 hỏng.
- Đột biến chạy đủ bộ trên HEAD: ĐỐI CHỨNG XANH · TỔNG 85 · BẮT 85 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `--day-du`: PASS 210 · FAIL 0 · CẢNH BÁO 1, có dòng "dist đã commit KHỚP với src hiện tại".
- `cong.js tinh`: chỉ còn đỏ A19 và A20, đều là bước cuối phiếu.

Đường tiền đứng vững. Còn KHÔNG ĐẠT vì lỗi 3 của vòng 1 chỉ được sửa nửa: lối "Gửi chủ quán duyệt" vẫn không tự chuyển nhánh ở tình huống hay gặp nhất (đơn vừa sang "đang pha"). Ngoài ra có vài lỗi nhẹ về K4 / K3.

LỖI TÌM ĐƯỢC:
1. [NHẸ] server/viec/duLieu.js:141 — K4 (sửa nửa vời lỗi 3 vòng 1).
   - Dòng này: `return loi(400, 'CHON_DO_DA_PHA', …)` không kèm `cach_huy`. Hai dòng 136–137 (KHONG_HOAN_NGOAI_MAY, TU_HUY_DUOC) thì đã kèm.
   - Đường song song là route huỷ: mọi lỗi `chan()` ở giaoHang.js (kiemHuyDonGiao) đều kèm `cach_huy`, kể cả CHON_DO_DA_PHA.
   - Hậu quả: nhân viên mở hộp lúc thẻ còn "moi", bếp bắt đầu pha (thẻ sang dang_pha), nhân viên bấm "Gửi chủ quán duyệt". Máy chủ trả 400 "Chọn đồ đã pha…" nhưng hộp không đổi `cach`. Hai nút đồ đã pha chỉ hiện khi `cach.chon_do` (HopHuyDon.jsx:145), nên nhân viên kẹt: lời bảo chọn mà không có nút để chọn, phải đóng hộp mở lại.
   - Nghiệm thu B2 "Đơn vừa đổi bước … hộp tự chuyển sang nhánh đúng, GIỮ chữ đã gõ" chưa đúng ở lối xin.
   - Không có ca E nào cho moi → dang_pha ở lối xin. E10c chỉ thử xu_ly_su_co.
   - Cách sửa: thêm `{ cach_huy: k }` vào lỗi đó (dùng dạng `{ loi: [..., { cach_huy: k }] }`), kèm ca máy chủ thật, ca hộp, và đột biến.
2. [NHẸ] server/giaoHang.js (kiemHoanNgoaiMay, dòng `if (!viecTinh.duocDuyet(...)) return loi(403, 'PERMISSION_DENIED', …)`) — cùng khuôn với lỗi 1.
   - Lỗi 403 này không kèm `cach_huy`.
   - Tình huống: quản lý đang mở hộp với nút "Huỷ — đã hoàn ngoài máy" (Cài đặt "ql"), chủ quán đổi Cài đặt sang "chu". Hộp báo "nhân viên bấm 'Gửi chủ quán duyệt'" nhưng không đổi sang nút đó. Hiếm gặp.
3. [NHẸ] server/viec/duLieu.js:208 (hop `duoc_duyet`), :236 (tomTat `loaiDuyet`) và duong.js:71 (kiemDuyet trước mật khẩu) — K4 "một vị từ cho cả 'có gì để làm' và 'làm'" (BAN-HANG-1).
   - Cổng mới `cancel_order` nằm trong huyDonTrongGiaoDich (orders.js:1807–1813), nhưng ba chỗ trên vẫn chỉ xét `duocDuyet`.
   - Hậu quả: quản lý bị tắt quyền Huỷ đơn vẫn nghe chuông (cho_ids), vẫn thấy nút Duyệt, gõ mật khẩu xong mới nhận 403 (E5e). Không mất tiền, nhưng vẫn tốn một lượt mật khẩu.
4. [NHẸ] server/routes/orders.js:1925–1929 (huyDonTrongGiaoDich) — K4 khuôn A4.
   - Huỷ đơn đã đóng `pos_refund_requests` đang chờ trong cùng giao dịch, nhưng không đóng `pos_yeu_cau` loại huỷ đang chờ của đơn đó.
   - Chủ quán huỷ thẳng ở quầy (hoặc xoá đơn) thì yêu cầu vẫn ở hộp Cần duyệt, vẫn kêu chuông, vẫn hiện "Đã hoàn cho khách …" tới lúc có người bấm Duyệt mới thành het_hieu_luc. Không mất tiền nhờ E4 "đơn đã huỷ".
5. [NHẸ] Sửa lỗi 7 vòng 1 (duLieu.js:155, cắt 240 ký tự) không có ca, không có đột biến — K3 (TACH-GL: phải có đột biến đưa đúng lỗi cũ trở lại).
   - trang_thai "Chưa kiểm" ghi lý do là máy không kiểm được. Sai: một lý do 300 ký tự là ca tất định — K1.
   - Ngoài ra lúc xin vẫn lưu 300 ký tự (duLieu.js:143), lúc duyệt cắt 240. Người duyệt đọc lý do dài hơn chữ ghi vào đơn và sổ. Gọn hơn: cắt 240 ngay lúc xin.
6. [NHẸ] trang_thai "Chưa kiểm" ghi `AND trang_thai = 'cho'` của ghiHetHieuLuc (duLieu.js:165–166, mã MỚI của nhánh) "không có ca tất định" — K1/K3.
   - Thực ra gọi thẳng `duLieu.ghiHetHieuLuc` trên một dòng đã 'duyet' là ca tất định, và đột biến gỡ điều kiện sẽ bị bắt.
   - BV-CHOT-DIEU-KIEN (`chot`) là mã cũ VIEC-DUYET-1, không bắt buộc ở việc này.
7. [NHẸ] cong_cu/thu_HUYLIEN2.js:853 — sửa lỗi 4 bằng cách dò chữ `/Chọn đơn/` trong lời mình viết (E12 CHECKLIST_CODE.md:214).
   - Bài học vòng 1 đã ghi nguyên tắc: nhánh mới trên cửa vào dùng chung phải có `code` KHÁC. Hai nhánh hiện vẫn cùng YEU_CAU_KHONG_HOP_LE (duong.js:56 và :63).
   - Gọn và đúng hơn: đổi code nhánh huỷ, ví dụ `DON_KHONG_HOP_LE`, rồi so code.
8. [NHẸ] cong_cu/thu_HUYLIEN2.js:557 (E10c) — tên ca nói "lời máy chủ trong hộp", nhưng regex `/Tài xế đã lấy hàng/` khớp luôn câu cố định của nhánh xu_ly_su_co (HopHuyDon.jsx:173). Ca vẫn xanh nếu lời lỗi không hiện — K3 (tên ca một đằng, máy kiểm một nẻo).

NGHI NGỜ (cần chủ quán biết, không phải lỗi mã):
- K5 / đúng mục tiêu B6: quyền `cancel_order` của nhân viên mặc định = 0 (server/database.js:1092; bước 025).
  - Vì vậy mặc định NHÂN VIÊN không thấy nút Huỷ (HopHuyDon.jsx:21 hienNutHuy) và không gửi được yêu cầu (duong.js:51–54).
  - Kịch bản phiếu B6 "chủ quán vắng, nhân viên xin duyệt" chỉ chạy khi bật quyền đó, mà bật thì nhân viên cũng tự huỷ được đơn quầy thường (trả tiền mặt từ két).
  - Máy đã ghi ở Phát hiện. Nên đưa vào báo cáo cho chủ quán thật rõ, trước bước B5 thử tay.
- Đối soát (LUAT §5, mục 8): yêu cầu bị từ chối / hết hạn / hết hiệu lực sau khi nhân viên ĐÃ trả tiền mặt cho khách thì két hụt mà không có dòng sổ nào. Sổ hoàn ghi theo giờ DUYỆT, có thể khác ngày tiền rời két. Chưa có quy tắc đối soát cho nhánh này; máy đã ghi Phát hiện, đề xuất phiếu sau.
- duLieu.js:144–148 (xinHuy ON CONFLICT): người thứ hai gửi cùng đơn với `hoan_ngoai_may` KHÁC vẫn nhận 200 "Đã gửi chủ quán duyệt", nhưng cách hoàn được giữ là của người gửi trước. Trả `moi: false` mà màn không đọc. Chỉ xảy ra khi hai người cùng hoàn cho một khách nên rất hiếm. Nếu cách khác nhau thì nên trả 409.
- Đơn giản: orders.js:1807–1813 chép lại thân `checkPermission` (auth.js:101–131) thay vì một hàm "có quyền" dùng chung. Cùng kiểu chép tay đã có cho `refund_package` ngay dưới, chấp nhận được.
- Đơn giản: danh sách loại có "để biết" viết cứng ở hai nơi, `['in_gift', HUY]` (duLieu.js:242) và `['in_gift','huy_hoan_ngoai_may']` (CaiDatViec.jsx:89). Gọn hơn: một cờ trong `LOAI` (tinh.js).
- Bố trí: vòng require lười routes/orders ↔ viec/duLieu ↔ utils/giaoHang, và thụt lề giữ để khớp neo M11. Đã ở Phát hiện.

TRẢ LỜI 8 MỤC:
1. K3:
   - Bằng chứng đỏ hai gốc có ghi (bang_chung_do.txt:141 "4 đạt · 133 hỏng" trên 53c24762; :216 "84 đạt · 57 hỏng" trên 300d6b61). Ca B6 duy nhất xanh trên gốc trước B6 là E6b: nó khoá cổng B2 đã có, như dự tính.
   - Ca B6 chạy máy chủ thật, nên marker suông không làm xanh được.
   - Bản giả lập lối xin (E10c) nay khớp thân lỗi máy chủ thật nhờ E7d (máy chủ thật trả cach_huy) và B7b (buildApiError thật chép cach_huy).
   - Lỗ còn lại: lỗi 5, 6, 7, 8 ở trên.
   - 13 đột biến mới của vòng 1 đều BẮT, chạy riêng và cả trong bộ 85.
2. K4:
   - Hàm huỷ có 2 nơi gọi, orders.js:1956 (route) và duLieu.js:154 (duyệt). Cả hai nay đều qua cổng `cancel_order` ở orders.js:1807, đã xử lý.
   - Lỗi xin có 5 mã: KHONG_HOAN_NGOAI_MAY và TU_HUY_DUOC đã kèm cach_huy. CHON_DO_DA_PHA thì chưa (lỗi 1). LY_DO_BAT_BUOC và HOAN_NGOAI_MAY_SAI không do đơn đổi, không cần.
   - kiemHoanNgoaiMay có 3 lối trả lỗi: KHONG_HOAN_NGOAI_MAY có cach_huy; PERMISSION_DENIED chưa có (lỗi 2); HOAN_NGOAI_MAY_SAI không cần.
   - Vị từ duyệt có 4 chỗ (hop, tomTat, kiemDuyet, hàm huỷ): 3 chỗ chưa xét cancel_order (lỗi 3).
   - Đóng yêu cầu chờ khi huỷ đơn: refund_requests có, pos_yeu_cau không (lỗi 4).
   - deBiet theo loại: đã sửa ở cả 3 lớp (duLieu.js:242, ViecNoi.jsx:92, CaiDatViec.jsx:89).
3. K5 — luồng hợp lệ đi qua các điều kiện mới:
   - Cổng `cancel_order` trong hàm huỷ:
     - route: chủ quán bỏ qua; quản lý / nhân viên có quyền — cùng phép middleware đã chạy trước (auth.js:112), không chặn thêm ai;
     - duyệt: chủ quán bỏ qua (E1b); quản lý "ql" có quyền huỷ (mặc định database.js:1106 = 1) qua được (E5b).
   - POST /yeu-cau theo `loai`: thân gift không có `loai` hoặc khác loại huỷ thì next() sang đường gift y nguyên (duong.js:53, E7a); loại huỷ thì QUYEN_HUY.
   - Các luồng khác: huỷ thường / đơn có tài khoản (C7, C7b); chủ quán PIN (C1, C2); quản lý mật khẩu (E6d); đơn ngày trước để chủ quán duyệt (E5d).
   - Không thấy chặn oan trong mã. Điểm K5 về mục tiêu là quyền nhân viên mặc định (NGHI NGỜ).
4. K1: lỗi 5, 6 ở trên. Câu "85/85 BẮT" trong trang_thai là ghép từ hai lần chạy, nhưng mình chạy lại trọn trên HEAD được 85/85, nên số đúng. Chú thích HopHuyDon.jsx:6 và duLieu.js:135 hứa "hộp tự sang nhánh", chưa đúng với CHON_DO_DA_PHA ở lối xin (lỗi 1).
5. Đường tiền — không thấy trường tiền nào lấy từ màn:
   - Số hoàn tính bằng `chiaHoan`/`soTienHoan` lúc duyệt (orders.js:1762–1770, :1883).
   - Thân yêu cầu dựng lại từ DB (`thanHuy(y)`, duLieu.js:22); thân của người duyệt chỉ dùng pin / mat_khau.
   - Duyệt nằm trong MỘT giao dịch (duong.js:77): chot có điều kiện + kiểm changes (duLieu.js:99–101), rồi UPDATE đơn `AND status='completed'` + changes (orders.js:1858–1868), sổ hoàn UNIQUE order_id, kho, ví, điểm. Hỏng thì rollback rồi mới ghi het_hieu_luc có điều kiện.
6. P1: commit cuối đổi client/src (bcc9e176) cũng là commit cuối đổi client/dist. `--day-du` có "dist đã commit KHỚP với src hiện tại".
7. Nghiệm thu — bảng dưới.
8. Đơn giản: xem NGHI NGỜ (chép checkPermission, danh sách "để biết" hai nơi, vòng require) và lỗi 5 (cắt lý do ở hai mốc). Tính năng tiền B6 chưa có quy tắc đối soát cho yêu cầu không được duyệt sau khi tiền đã ra két.

NGHIỆM THU: 17/20 mục có bằng chứng · mục thiếu: B2 "đơn vừa đổi bước → hộp tự chuyển nhánh" ở lối "Gửi chủ quán duyệt" khi thẻ sang dang_pha (lỗi 1) · chưa tới (không tính lỗi mã): B4 "/ra-soat, /soat-bao-mat, cong.js chay" và B5 thử tay
- B1 cachHuyDon một hàm, kiemHuyDonGiao gọi nó, cach_huy ở danh sách / chi tiết: A0–A1z, A12–A16c, đột biến BV-KIEM-CHEP-DIEU-KIEN (A14) — có.
- B2 huy: C7, C7b — có.
- B2 huy_chuyen_truoc (chuỗi, bước 2 lỗi không gọi lại bước 1): B1–B3, VS-CHUOI-GOI-LAI, VS-CHUOI-QUEN-BUOC-1 — có.
- B2 chon_do_da_pha: B4, B6b — có.
- B2 xu_ly_su_co (không nút Huỷ, Xử lý sự cố mang lý do): B5, B11–B11c — có.
- B2 hoan_ngoai_may (chủ quán PIN, máy chủ tính số, một giao dịch, bấm hai lần ra một khoản): C1–C7c, C9, C10 — có.
- B2 đơn đổi bước → hộp chuyển nhánh: lối huỷ B7 / B7b / A13 / E7d / E10c có; lối xin khi sang dang_pha THIẾU.
- B3 chữ "Xử lý sự cố": D1, A15, BV-CHU-BAO-SU-CO — có.
- B4 bài thử đỏ trên gốc: bang_chung_do.txt hai gốc — có.
- B4 đột biến VS- / BV- từng vế: 85/85 BẮT trên HEAD — có.
- B4 npm test + build dist + `--day-du`: PASS 210 · FAIL 0, dist khớp — có.
- B4 /ra-soat · /soat-bao-mat · cong.js chay: chưa tới.
- B5 thử tay: chưa tới.
- B6 loại mới trong LOAI (mặc định chu · de_biet 1 · 30 phút · không im ngoài giờ), đổi được ở Cài đặt: E5a, E9b, E9k, VS-MAC-DINH-QL — có. Đường PUT /cai-dat cho loại mới chỉ dựa vào kiemCaiDat chung, bài thử đặt cài đặt bằng câu SQL trực tiếp.
- B6 hộp gửi duyệt + một yêu cầu mỗi đơn + "Đã gửi, chờ duyệt (còn n phút)": E1, E1c, E2, E10–E10d — có.
- B6 duyệt = cùng hàm huỷ, ghi người xin + duyệt, kiểm lại lúc duyệt → hết hiệu lực, từ chối thì đơn giữ: E1b, E3, E4 ×6, E4d, E8 — có.
- B6 người xin thấy kết quả: E9c, E9d, E9e, E9i — có.
- B6 người tự huỷ được làm thẳng (chủ quán PIN, quản lý "ql" mật khẩu): E6a, E6c, E6d, E10e — có.
- B6 sáu ca bắt buộc: E1b, E2, E3, E4, E5a, E6b — có.
- B6 đột biến từng vế: có (BV-CHOT-DIEU-KIEN là mã cũ, máy ghi Chưa kiểm).

CHƯA SOÁT ĐƯỢC:
- Đua thật trên Turso (bài chạy kho SQLite / libsql cục bộ, tuần tự hoá).
- Hộp và thẻ Cần duyệt với sự kiện DOM thật trên điện thoại (bài dựng bằng bộ hook tối giản).
- Số bước 075 / 076 có trùng main lúc gộp không (không xem được origin/main).
- `node tu_chay/cong.js chay` và soát bảo mật (A20): bước sau vòng này.
- Mình không chạy `npm test` toàn bộ riêng, chỉ `--day-du` (đã gồm bộ kiểm: PASS 210).

BÀI HỌC:
- NGUYÊN TẮC (K4, KHUON_LOI): sửa kiểu "lỗi phải kèm trạng thái mới để màn tự chuyển" thì liệt kê MỌI mã lỗi "đơn đã đổi" của đường đó, đối chiếu với đường song song (kiemHuyDonGiao `chan()` kèm cả 4 mã; xinHuy mới kèm 2), mỗi mã một ca máy chủ thật.
- KHOÁ (bài thử): danh sách mã "đơn đã đổi" là MỘT hằng dùng chung — hiện là DON_DA_DOI (duLieu.js:21). Bài thử lặp qua hằng đó và đòi mỗi mã, ở cả route huỷ lẫn lối xin, đều kèm cach_huy.
- NGUYÊN TẮC (K4, BAN-HANG-1 mở rộng): thêm cổng quyền vào hàm làm ("làm") thì thêm cùng vị từ vào mọi chỗ "có gì để làm" (nút, chuông, kiểm trước PIN).
- NGUYÊN TẮC (K1): chỉ ghi "Chưa kiểm — không dựng được ca tất định" sau khi đã thử gọi thẳng hàm dưới đáy. Câu ghi có điều kiện gần như luôn thử được bằng cách gọi trên một dòng đã đổi trạng thái.
- NGUYÊN TẮC (K3/E12): sửa ca "xanh trên gốc" bằng `code` khác, đừng bằng dò chữ trong lời mình viết.

**Vòng sửa 2 (máy, LUAT §6.5 — lỗi đều nhẹ):** lỗi 1 → lỗi xin CHON_DO_DA_PHA kèm `cach_huy` (E7e máy chủ thật, E10f hộp). Lỗi 2 → 403 của `kiemHoanNgoaiMay` kèm
`cach_huy` (đọc đơn trước, E6e). Lỗi 3 → `duocDuyetLoai` = Cài đặt việc + `coQuyenLoai` (loại huỷ: `orders.coQuyenHuy`, CÙNG hàm cổng trong `huyDonTrongGiaoDich`)
dùng ở `hop`, `tomTat`, `kiemDuyet` (403 trước mật khẩu — E5e gửi mật khẩu sai vẫn 403 PERMISSION_DENIED). Lỗi 4 → `dongYeuCauHuy` trong hàm huỷ và route xoá đơn
(E4e ×2); hai vế DON_DA_DOI / 404 giữ đột biến nhờ hai ca E4 mới (đơn refunded, đơn mất khỏi CSDL). Lỗi 5 → `LY_DO_TOI_DA = 240` cắt lúc xin, bỏ cắt lúc duyệt (E7f).
Lỗi 6 → E4f gọi thẳng `ghiHetHieuLuc` trên dòng đã duyệt. Lỗi 7 → mã `DON_KHONG_HOP_LE` (cùng mã "đơn không hợp lệ" có sẵn ở orders.js / kh), ca so mã.
Lỗi 8 → E10c dùng lời máy chủ riêng. Chạy đủ bộ lần đầu: 94 BẮT · HỎNG 2 (BV-XIN-CHON-DO, BV-CHO-LOAI lạc neo — neo lại) · SỐNG 1
(BV-DUYET-QUYEN-HUY: nay `kiemDuyet` chặn trước nên ca E5e không còn tới cổng trong hàm huỷ → thêm E5f gọi thẳng hàm huỷ, đột biến trỏ E5f) → 3/3 BẮT. Nghi ngờ → Phát hiện (quyền nhân viên mặc định, đối soát, ON CONFLICT khác cách, danh sách "để biết" hai nơi).

### Vòng 3 (10.12, cả nhánh 6483142b^..fc6bb5dd + bản kiểm) — báo cáo nguyên văn
KHÔNG ĐẠT (còn 3 lỗi, đều [NHẸ]: không có lỗi tiền, điểm, ví, bảo mật hay ngoài Phạm vi. Theo LUAT §6.5, máy tự làm vòng sửa 4 được, không cần hỏi chủ quán)

Tóm tắt: cả 8 lỗi vòng 2 đã được sửa thật trong mã, và đường tiền vẫn đứng vững. Còn KHÔNG ĐẠT vì hai lý do: hàm mới `dongYeuCauHuy` có hai vế điều kiện không bài thử nào canh (mình tự đột biến thử, cả hai đều SỐNG), và hồ sơ bằng chứng chưa cập nhật sau vòng sửa 2 (`cong.js chay` sẽ đỏ ở A16).

LỖI TÌM ĐƯỢC:
1. [NHẸ] server/viec/duLieu.js:178–179 (`dongYeuCauHuy`, câu `WHERE loai = ? AND doi_tuong_id = ? AND trang_thai = 'cho' AND het_han > ?`) — K3 (KHUON_LOI bổ sung 11.11: "chặn ở máy chủ phải có đột biến cho TỪNG vế").
   - Bộ đột biến chỉ có VS-DONG-YEU-CAU-DE-DA-DUYET (vế `trang_thai`) và hai đột biến gỡ cả lời gọi.
   - Mình tự chạy hai đột biến trên bản sao ở thư mục nháp, bằng `node cong_cu/thu_HUYLIEN2.js --may-chu <bản sao>/server`:
     - (A) bỏ vế `doi_tuong_id = ?` (thay bằng `? > 0`): kết quả **151 đạt · 0 hỏng — SỐNG**. Nếu lỗi này xảy ra thật: huỷ hay xoá BẤT KỲ đơn nào cũng đóng mọi yêu cầu huỷ đang chờ của các đơn khác. Nhân viên nhận "hết hiệu lực — Đơn đã huỷ ở quầy" cho sai đơn, trong khi có thể đã trả tiền cho khách.
     - (B) bỏ vế `loai = ?`: **151 đạt · 0 hỏng — SỐNG**. Nếu lỗi này xảy ra thật: huỷ đơn số N sẽ đóng cả yêu cầu in gift card của thẻ số N.
   - E4e chỉ có một đơn mang yêu cầu, nên không ca nào bắt được hai đột biến trên.
   - Cách sửa: E4e thêm một đơn thứ hai có yêu cầu đang chờ, và một yêu cầu in_gift có `doi_tuong_id` bằng mã đơn bị huỷ. Cả hai phải còn `cho` sau khi huỷ / xoá. Thêm hai đột biến tương ứng.
2. [NHẸ] viec/HUY-LIEN-2/bang_chung_do.txt:216, :228, :230 vẫn ghi "SỐ CA cong_cu/thu_HUYLIEN2.js: 141" và "84 đạt · 57 hỏng", trong khi HEAD có 151 ca — K1 / K7 ("sau mỗi vòng sửa cập nhật lại MỌI số").
   - tu_chay/cong.js:346 (A16) sẽ đỏ khi chạy `cong.js chay`.
   - trang_thai.md cũng còn số cũ: dòng 46 ("nay 141 … nay 85"), dòng 63–65 ("Sau vá: 141", "ĐỐI CHỨNG XANH (141 đạt) · TỔNG 85"), dòng 58 ("E4 ×6", thực tế nay 8 ca E4).
   - Mình đã chạy lại `dot_bien.py --cay-goc` để có số đúng, máy chép vào:
     - Gốc 300d6b61: thu_HUYLIEN2 **84 đạt · 67 hỏng** (151 ca).
     - Gốc a0466c0f (trước vòng sửa 2): **144 đạt · 7 hỏng**. Bảy ca đỏ: E4e ×2, E7f, E7 mã đơn, E7e, E6e, E5e. Như vậy các ca của vòng sửa 2 đỏ đúng trên code trước khi vá.
3. [NHẸ] server/routes/orders.js — chú thích đặt sai chỗ (K1, chú thích cũng là khẳng định):
   - Dòng 1795–1805 (khối P26b, mô tả `huyDonTrongGiaoDich`) và 1806–1807 (mô tả `coQuyenHuy`) nay nằm ngay trên `const dongYeuCauHuy` (1808). Hàm `coQuyenHuy` (1810) mất chú thích, còn khối P26b bị tách khỏi hàm nó mô tả.
   - Dòng 2121–2122: chú thích "số hoàn ngoài máy hiện ở hộp Cần duyệt — cùng phép hoanVi" của `chiaHoan` bị dồn vào cuối dòng `module.exports.coQuyenHuy`, nên một dòng mang hai chú thích, cái thứ hai sai đối tượng.

NGHI NGỜ:
- Cùng khuôn với lỗi 3 vòng 2, nhưng chưa đủ căn cứ để tính lỗi. `duocDuyetLoai` (duLieu.js:102–104) chỉ gộp quyền Huỷ đơn. Hàm huỷ còn hai cổng theo vai trò mà thẻ và chuông không biết: `HUY_DON_NGAY_TRUOC` (orders.js:1830–1832) và `refund_package` (:1844–1851). Ví dụ: nhân viên xin lúc 23:50, quản lý duyệt lúc 00:05 → vẫn nghe chuông, thấy nút, gõ mật khẩu xong mới nhận 403. Đây là cổng theo từng đơn, không theo loại; ca E5d đã chủ ý giữ yêu cầu chờ. Không mất tiền.
- Thay đổi hành vi kèm theo: `kiemDuyet` (duLieu.js:95) chặn cả TỪ CHỐI (qua `tuChoi`, :181) với quản lý không có quyền Huỷ đơn. Trước vòng sửa 2 quản lý ("ql") vẫn từ chối được. Khớp với nút ẩn (HopDuyet.jsx:112 theo `duoc_duyet`), nhưng chủ quán chưa duyệt riêng điểm này.
- Lý do xin bị cắt 240 ký tự mà không báo (duLieu.js:152), trong khi ô nhập ở hộp cho gõ 300 (HopHuyDon.jsx:163). Ngoài ra trong mục viec có hai hằng cùng tên `LY_DO_TOI_DA`: duLieu.js:20 = 240 và tinh.js:17 = 100 (lý do từ chối / in_gift), dễ nhầm.
- refunds.js:166 cũng đưa đơn rời 'completed' (sang 'refunded') mà không đóng yêu cầu huỷ đang chờ. Đường song song với lỗi 4 vòng 2, nhưng hoàn tiền cần SĐT khách (refunds.js:159) và `donGiaoDangChay`, nên gần như không trùng đơn giao khách chưa tài khoản. Lúc duyệt vẫn về het_hieu_luc nhờ ca E4 refunded.
- Mấy docstring chưa theo kịp thứ tự kiểm mới (nhẹ): kiemDuyet (duLieu.js:78–81) chưa liệt kê PERMISSION_DENIED; kiemHoanNgoaiMay (giaoHang.js:471–473) vẫn tả "vai trò → cách → đọc đơn", trong khi nay đọc đơn trước (:476–477).
- Các mục vòng 1–2 đã chuyển vào Phát hiện, chỉ nhắc lại: quyền Huỷ đơn của nhân viên mặc định tắt (database.js:1092); chưa có quy tắc đối soát cho yêu cầu không được duyệt sau khi tiền đã ra két; vòng require lười; thụt lề giữ cho neo M11; ON CONFLICT với cách hoàn khác; danh sách "để biết" ở hai nơi.

TRẢ LỜI 8 MỤC:
1. K3:
   - Các ca vòng sửa 2 đỏ trên a0466c0f (7 ca, mình chạy `--cay-goc`).
   - Ba ca xanh trên gốc, đều hợp lý:
     - E10f: bài hộp giả lập; vế máy chủ do E7e lo.
     - E4f, E5f: khoá mã đã có sẵn trên a0466c0f.
   - Giả lập lỗi xin của E10f khớp thân lỗi thật: E7e chạy máy chủ thật trả `cach_huy` (duLieu.js:150).
   - Lỗ còn lại: lỗi 1 (hai vế SỐNG).
2. K4:
   - Lời gọi `dongYeuCauHuy`: có ở hàm huỷ (orders.js:1938) và route xoá (orders.js:2092).
   - Đường huỷ duy nhất là `huyDonTrongGiaoDich`, có 2 nơi gọi: orders.js:1964 và duLieu.js:163.
   - Đường 'refunded' (refunds.js:166) chưa đóng yêu cầu (NGHI NGỜ).
   - Vị từ duyệt: `duocDuyetLoai` dùng ở hop (:221), tomTat (:252), kiemDuyet (:95, gọi `coQuyenLoai`). Hàm huỷ dùng `coQuyenHuy` (orders.js:1818). Cả bốn chỗ cùng một hàm (orders.js:1810–1814, chép đúng checkPermission ở auth.js:101–125).
   - Lỗi kèm `cach_huy`:
     - xinHuy: KHONG_HOAN_NGOAI_MAY, TU_HUY_DUOC, CHON_DO_DA_PHA (duLieu.js:145, 146, 150).
     - kiemHoanNgoaiMay: PERMISSION_DENIED, KHONG_HOAN_NGOAI_MAY (giaoHang.js:479–480, 484–486).
     - Đủ các mã do "đơn đổi".
3. K5 — các luồng đi qua điều kiện mới:
   - `dongYeuCauHuy`:
     - Huỷ đơn thường hoặc đơn không giao → 0 dòng đổi.
     - Duyệt qua mục Việc: `chot` (duLieu.js:120) đã đặt 'duyet' TRƯỚC `duyetHuy`, nên 0 dòng đổi (VS-DONG-YEU-CAU-DE-DA-DUYET bắt).
     - Chủ quán huỷ hoặc xoá đơn có yêu cầu chờ → đóng (E4e).
     - Xoá đơn đã huỷ → 0 dòng đổi.
     - Bảng `pos_yeu_cau` có từ bước 067, và danh sách đơn (donQuay LEFT JOIN) đã phụ thuộc nó từ trước, nên không thêm rủi ro "bảng thiếu".
     - Không ném lỗi trong luồng thường. UPDATE có `trang_thai='cho'` dùng được chỉ mục ux_yeu_cau_cho.
   - kiemDuyet thêm quyền: chủ quán luôn qua; in_gift qua (`coQuyenLoai` trả true); quản lý có quyền qua (E5b).
   - kiemHoanNgoaiMay đọc đơn trước: đơn không có → `k = null`, mọi lối trả lỗi như cũ. Chủ quán + PIN (C1–C3), quản lý "ql" + mật khẩu (E6d) vẫn qua.
   - Mình không thấy chặn oan.
4. K1: lỗi 2 và 3, docstring cũ (NGHI NGỜ). Câu ở trang_thai "E4 refunded / đơn mất giữ hai vế DON_DA_DOI/404" là đúng: vì E4 "đã huỷ / đã xoá" nay về het_hieu_luc ở kiemDuyet (duLieu.js:86), không qua duyetHuy nữa.
5. Đường tiền — không thấy trường tiền nào lấy từ màn:
   - Số hoàn tính bằng `chiaHoan` (orders.js:1764–1771).
   - Sổ ghi `pos_hoan_tien_mat` với `cach` (:1776).
   - Cổng chống làm hai lần: `UPDATE … AND status='completed'` + kiểm `changes` (:1855–1867).
   - Duyệt trong MỘT giao dịch: `chot` có điều kiện + kiểm changes (duLieu.js:108–110). Đơn đổi thì rollback rồi `ghiHetHieuLuc` có điều kiện (duong.js:77–78).
   - `dongYeuCauHuy` chạy trong cùng tx của huỷ và xoá.
6. P1: lần cuối client/src đổi là bcc9e176, client/dist đổi cùng commit đó. Sau a0466c0f không đổi client/src. Dispatcher báo `--day-du` PASS 210.
7. Nghiệm thu: xem dưới.
8. Đơn giản: `coQuyenHuy` gộp đúng một chỗ, đạt yêu cầu. Còn hai hằng trùng tên `LY_DO_TOI_DA`. Tính năng tiền B6 vẫn thiếu quy tắc đối soát cho yêu cầu không được duyệt (đã ở Phát hiện).

NGHIỆM THU: 16/20 mục có bằng chứng · thiếu 2: B4 "bài thử đỏ trên gốc" (lỗi 2) và B4/B6 "đột biến từng vế" (lỗi 1) · chưa tới, không tính lỗi mã: B4 "/ra-soat, /soat-bao-mat, cong.js chay" và B5 thử tay
- Có bằng chứng:
  - B1 một hàm `cachHuyDon`, `cach_huy` ở danh sách / chi tiết.
  - B2 nhánh `huy`.
  - B2 nhánh `huy_chuyen_truoc`.
  - B2 nhánh `chon_do_da_pha`.
  - B2 nhánh `xu_ly_su_co`.
  - B2 nhánh `hoan_ngoai_may` (chủ quán PIN, máy chủ tính số, một khoản).
  - B2 đơn đổi bước → hộp chuyển nhánh: nay đủ cả lối xin, nhờ E7e và E10f.
  - B3 chữ "Xử lý sự cố".
  - B4 npm test + build dist + `--day-du`.
  - B6 loại mới trong LOAI.
  - B6 hộp gửi duyệt, một yêu cầu mỗi đơn.
  - B6 duyệt = hàm huỷ chung, kiểm lại lúc duyệt → hết hiệu lực.
  - B6 người xin thấy kết quả.
  - B6 người tự huỷ được làm thẳng.
  - B6 sáu ca bắt buộc: E1b, E2, E3, E4, E5a, E6b.
  - B6 quyền duyệt một vị từ: E5e, E5f.
- Thiếu:
  - B4 "bài thử đỏ trên gốc": bang_chung_do.txt cũ, SỐ CA 141 ≠ 151.
  - B4 / B6 "đột biến từng vế": hai vế `dongYeuCauHuy` SỐNG.
- Chưa tới: B4 "/ra-soat, /soat-bao-mat, cong.js chay"; B5 thử tay.

CHƯA SOÁT ĐƯỢC:
- Không chạy lại cả bộ 97 đột biến; chỉ chạy 2 đột biến tự dựng ở thư mục nháp.
- Không chạy `npm test` / `--day-du` (dispatcher đã chạy trên HEAD).
- Không chạy thu_HUY1, thu_GIAO1, thu_VIECDUYET1 riêng.
- Đua thật trên Turso.
- Hộp và thẻ trên điện thoại thật với sự kiện DOM thật.
- Số bước 075 / 076 có trùng với main lúc gộp không (không xem được origin/main).
- `cong.js tinh` trên HEAD chỉ đỏ A19 và A20 (bước cuối); A16 chỉ chạy ở chế độ `chay`.

BÀI HỌC:
- KHOÁ / NGUYÊN TẮC (K3): câu ghi theo đối tượng (`WHERE loai = ? AND doi_tuong_id = ?`) phải có ca "đối tượng KHÁC giữ nguyên" và đột biến gỡ từng vế khoá đối tượng. Một ca chỉ có MỘT đối tượng không bắt được câu ghi lan sang đối tượng khác.
- NGUYÊN TẮC (K1): vòng sửa thêm ca thì cùng commit chạy lại `--cay-goc` và chép lại SỐ CA vào bang_chung_do.txt. Nên đưa A16 vào `cong.js tinh` để máy bắt sớm, không đợi tới `chay`.
- NGUYÊN TẮC (K1): chèn hàm mới vào giữa khối chú thích và hàm nó mô tả thì dời chú thích theo; một dòng export chỉ mang một chú thích.

**Vòng sửa 4 (máy, LUAT §6.5 — lần soát cuối chỉ còn lỗi nhẹ; chỉ đúng các lỗi lần soát nêu):** lỗi 1 → E4e (cả hai đường huỷ / xoá) thêm đơn KHÁC có yêu cầu chờ
và một yêu cầu in_gift cùng số đối tượng — cả hai phải còn `cho`; đột biến VS-DONG-YEU-CAU-MOI-DON, VS-DONG-YEU-CAU-MOI-LOAI → BẮT. Lỗi 2 → chạy lại `--cay-goc` hai gốc
với bài bản cuối, chép số mới vào bang_chung_do.txt + trang_thai (E4f / E5f nay không làm sập bài trên gốc — hàm chưa có thì ca đỏ, bài chạy tiếp). Lỗi 3 → khối P26b về
trên `huyDonTrongGiaoDich`, chú thích `coQuyenHuy` về trên hàm của nó, mỗi dòng export một chú thích; cùng loại (nghi ngờ "docstring chưa theo kịp"): docstring
`kiemDuyet`, `kiemHoanNgoaiMay` viết lại theo thứ tự kiểm mới. Các nghi ngờ còn lại → Phát hiện.
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
/soat-bao-mat 10.12 trên cả nhánh 6483142b^..5c873447 (mã cuối). Bước 2 (subagent tìm lỗ hổng) — số lỗi trước lọc: 0 · sau lọc: 0 (không có gì để chạy bước 3 lọc).
Báo cáo nguyên văn:

No vulnerabilities found.

This was a read-only review. I edited no files and made no commits. I read the code diff from `6483142b^` to HEAD for `server/` and `client/src/`. Below is what I checked and why I am not reporting anything.

- **Cancel route `PUT /api/pos/orders/:id/cancel` (`server/routes/orders.js` ~1951–1975):**
  - Any request with `hoan_ngoai_may` that is not null or undefined goes through `giaoHang.kiemHoanNgoaiMay` before the transaction. That check enforces `viecTinh.duocDuyet(role, Cài đặt việc)`, the cash/transfer whitelist and the correct order branch, then asks for the owner PIN or the manager's password via `xacNhanNguoiDuyet`.
  - Inside the transaction, `kiemHuyDonGiao` (`server/utils/giaoHang.js` ~454–470) checks the branch again. It refuses the `hoan_ngoai_may` branch unless `k.duoc` is true and the value is `tien_mat` or `chuyen_khoan`.
  - The outer check tests `!= null` and the inner one uses `?? null`. These treat values the same way, so skipping the PIN by leaving the field out or sending a bad value is not possible.
  - The PIN lockout counter (`server/utils/pinChuQuan.js:57–68`) and the password counter are the existing ones.
- **Shared cancel function `huyDonTrongGiaoDich` (orders.js ~1816):** the `cancel_order` permission check now lives inside the function (`coQuyenHuy`). That covers both the route and the approval path. The amount is still computed by the server (`chiaHoan`/`hoanVi`); nothing comes from the client. The "already cancelled" guard (`UPDATE … AND status='completed'` plus a changes check) is unchanged.
- **Approval `POST /api/pos/viec/yeu-cau/:id/duyet` (`server/viec/duong.js`):**
  - Before the PIN or password, `QUAN_LY` and `kiemDuyet` (`server/viec/duLieu.js` ~83–98) block requests that are expired or already handled, block self-approval (also `nguoi_xin <> ?` in `chot`), and check the role setting and `cancel_order`.
  - The cancel then runs with the approver as the user, inside one transaction. `kiemHuyDonGiao` checks the branch again and reads the refund method from the stored request.
  - The "order changed" rollback plus `ghiHetHieuLuc` only updates rows still in `'cho'` status.
- **Request `POST /yeu-cau` with `loai=huy_hoan_ngoai_may`:** gated by `checkPermission('cancel_order')`. The order id is validated as an integer, the branch is checked with `cachHuyDon`, people who can cancel it themselves are refused, and the reason goes through `docLyDoHuy`. No amount is stored; it is computed when the request is approved.
- **SQL:** every new query is parameterized. The interpolated pieces are only constants (`'${HUY}'`) and placeholder lists built with `map(() => '?')`.
- **Data exposure:** `ganThongTinDon` is called only by the staff routes `GET /orders` and `GET /orders/:id`, not by `/api/kh`, so no customer sees it. `tomTat.ket_qua` is filtered by the logged-in username. `hop` (customer name and refund amount) is limited to owner and manager. No PIN or password appears in any response or log.
- **Client:** the changed React components use no `dangerouslySetInnerHTML`, `innerHTML` or `eval`.
- **Settings:** `PUT /cai-dat`, which decides whether managers may do this "refunded outside the till" cancel, still requires the owner role plus PIN.

One thing is by design: the requester chooses cash or transfer, and that choice goes into the refund ledger (`pos_hoan_tien_mat`) once approved. The approver confirms it with PIN or password and sees both the method and the amount the server computed. I do not count this as a vulnerability.

SOÁT BẢO MẬT: ĐẠT

## Câu hỏi
- 4 câu của kế hoạch B1–B5: chủ quán đã trả lời (OK cả 4).
- 3 câu B6: chủ quán đã trả lời 10.12 16:10 (đồng ý cả 3 đề xuất). Không còn câu hỏi mở.

## Chưa kiểm (máy không kiểm được — nói thẳng)
- Cổng trong giao dịch của route huỷ `hoan_ngoai_may` mà đơn KHÔNG giao (`orders.js`, nhánh `!huyGiao` → 409): chỉ tới được khi thẻ giao bị xoá giữa bước kiểm
  trước giao dịch và giao dịch (đua) — chưa dựng được ca tất định, không có đột biến. Vế cùng loại của `kiemHuyDonGiao` (đơn đổi nhánh) có ca A16–A16c.
- Ô PIN nằm trong khung hộp (bấm ô PIN không đóng hộp): bài dựng hộp bằng bộ hook tối giản, không có sự kiện DOM lan ra lớp nền — cần thử tay.
- Giao diện trên điện thoại thật (3 thao tác cho chủ quán thử, mục báo cáo).
- B6 đua thật: điều kiện `trang_thai = 'cho'` trong câu chốt yêu cầu (`chot`, mã cũ VIEC-DUYET-1; duyệt hai máy cùng lúc) — libsql cục bộ tuần tự hoá, E3 chỉ
  chứng hành vi (một 200), đột biến gỡ điều kiện SỐNG. Chưa thử trên Turso thật. (Điều kiện của `ghiHetHieuLuc` nay có ca E4f + BV-GHI-HHL-DIEU-KIEN — vòng 2.)
- B6 ô mật khẩu / PIN của hộp Huỷ đơn và thẻ Cần duyệt với sự kiện DOM thật (bài dựng bằng bộ hook tối giản).

## Phát hiện
- **Chủ quán nên biết:** quyền "Huỷ đơn" (`cancel_order`) của NHÂN VIÊN mặc định TẮT (`server/database.js:1092`; bước 025 đặt 0). Vì vậy mặc định nhân viên
  KHÔNG thấy nút "Gửi chủ quán duyệt" (cổng đúng như câu 1 đã duyệt) — chỉ quản lý gửi được (khi Cài đặt "Chỉ chủ quán"). Muốn nhân viên gửi được thì bật quyền
  Huỷ đơn cho nhân viên — nhưng bật quyền đó cũng cho nhân viên tự huỷ đơn quầy thường (trả tiền mặt từ két). Câu hỏi cho phiếu sau nếu cần tách hai quyền.
- Đối soát yêu cầu huỷ: sổ hoàn ghi theo giờ DUYỆT (tiền mặt ra két lúc nhân viên trả); yêu cầu bị từ chối / hết hạn sau khi nhân viên đã trả khách thì két hụt
  mà không có dòng sổ — chưa có quy tắc đối soát cho "yêu cầu huỷ không được duyệt" (LUAT §5). Đề xuất phiếu sau: màn Đối soát liệt kê yêu cầu huỷ tu_choi /
  het_han / het_hieu_luc trong kỳ.
- Bố trí: `server/viec/duLieu.js` require lười `routes/orders` (docLyDoHuy, chiaHoan, huyDonTrongGiaoDich) và `utils/giaoHang.js` require lười `viec/duLieu` →
  vòng route ↔ utils ↔ viec. Đề xuất sau khai trương: dời ba hàm huỷ vào `server/utils/huyDon.js`.
- `server/routes/orders.js` thân `huyDonTrongGiaoDich` giữ thụt lề lệch chỉ để neo M11 của `cong_cu/thu_gia_lap.js` còn khớp — đề xuất phiếu sau đưa
  `thu_gia_lap.js` vào Phạm vi để neo lại rồi sửa thụt lề.
- Hai người cùng gửi xin huỷ MỘT đơn với cách hoàn KHÁC nhau: người sau vẫn nhận "Đã gửi" (`moi: false`, màn không đọc) mà cách giữ là của người trước
  (`xinHuy` ON CONFLICT). Rất hiếm (hai người cùng hoàn cho một khách); đề xuất phiếu sau: cách khác → 409.
- Danh sách loại có ô "để biết" viết ở hai nơi (`duLieu.tomTat` và `CaiDatViec.jsx`) — gọn hơn: một cờ trong `LOAI` (tinh.js). Sau khai trương.
- (Soát vòng 3) Thẻ / chuông chỉ biết quyền "Huỷ đơn"; hai cổng THEO ĐƠN của hàm huỷ (đơn ngày trước — HUY_DON_NGAY_TRUOC; đơn mua gói — refund_package) quản lý
  chỉ thấy sau khi gõ mật khẩu (403, yêu cầu vẫn chờ — E5d). Không mất tiền; đề xuất sau: thẻ mang cờ "chỉ chủ quán" theo đơn.
- (Soát vòng 3) Từ vòng sửa 2, quản lý không có quyền "Huỷ đơn" cũng không TỪ CHỐI được yêu cầu huỷ (kiemDuyet dùng chung cho duyệt / từ chối; nút đã ẩn theo
  duoc_duyet). Chủ quán chưa duyệt riêng điểm này — cần thì tách vị từ từ chối.
- (Soát vòng 3) Lý do xin cắt 240 ký tự không báo, ô nhập ở hộp cho gõ 300; mục viec có hai hằng cùng tên `LY_DO_TOI_DA` (duLieu 240, tinh 100) — đề xuất đổi tên
  + giới hạn ô nhập theo hằng, sau khai trương.
- (Soát vòng 3) Đường hoàn tiền (`refunds.js`, đơn → 'refunded') không đóng yêu cầu huỷ chờ — gần như không trùng (hoàn cần SĐT khách); lúc duyệt vẫn về
  het_hieu_luc (ca E4 refunded).
- Quản lý (Cài đặt "ql") tự huỷ tại quầy không tạo dòng `pos_yeu_cau` nên KHÔNG có "để biết" cho chủ quán — vẫn thấy ở sổ hoàn / Đối soát (người huỷ, cách).
- `server/routes/backup.js:147` nhãn bảng "Hoàn tiền mặt khách lẻ" và chú thích `server/nang_cap/025_huy_don.js:3` sẽ nói thiếu khi sổ có khoản chuyển khoản — ngoài Phạm vi, không sửa.

## Bài học
Sự cố của việc: soát độc lập KHÔNG ĐẠT 3 vòng (8 + 8 + 3 lỗi, không lỗi tiền / bảo mật); đột biến lạc neo 4 lần sau khi đổi thân lỗi / dời code (HỎNG, không phải SỐNG);
1 đột biến SỐNG khi thêm cổng ở lớp trên (BV-DUYET-QUYEN-HUY); bài thử sập trên gốc 2 lần (E9g, E4f) làm mất ca phía sau; người gác chặn phiên 10.12: B-PHANTICH ×7
(gộp commit + chạy script / `cd … && grep … ; node …`), B-CHUONGTRINH ×3 (`paste`), B-BIMAT-CHU ×1, G-LUAT ×1 (sửa `thu_gia_lap.js` ngoài Phạm vi), GIT-LENH ×1,
B-CD-VITRI ×1; `--day-du` lần đầu B6 đỏ 2 phép (C20 ≤ 2 truy vấn, neo M11).

- **KHOÁ** (đã làm, trong Phạm vi): ca "đối tượng KHÁC giữ nguyên" cho câu ghi theo đối tượng (E4e: đơn khác + yêu cầu in gift cùng số) + đột biến TỪNG vế khoá
  đối tượng (VS-DONG-YEU-CAU-MOI-DON / -MOI-LOAI). Lý do: một ca một đối tượng không bắt được câu ghi lan sang đối tượng khác (soát vòng 3 lỗi 1).
- **KHOÁ** (đã làm): bài thử gặp hàm chưa có trên gốc thì ca ĐỎ rồi chạy tiếp (E4f, E5f, E9g) — bài sập trên gốc che các ca sau, bằng chứng đỏ thiếu ca.
- **KHOÁ** (đề xuất, ngoài Phạm vi — `tu_chay/cong.js`): đưa phép A16 (SỐ CA trong bang_chung_do = số ca bài in trên HEAD) vào chế độ `tinh`, ca đỏ: sửa bài thêm 1 ca
  mà không chép lại SỐ CA → `tinh` đỏ. Lý do: vòng sửa 2 thêm 10 ca, hồ sơ vẫn ghi 141 tới khi người soát bắt.
- **KHOÁ** (đề xuất, ngoài Phạm vi — `tu_chay/` hoặc `dot_bien` chung): bộ đột biến báo HỎNG (lạc neo) thì in kèm dòng gần nhất chứa phần đầu neo, để neo lại
  không phải dò tay. Lý do: 4 lần lạc neo trong việc này, mỗi lần một vòng chạy dài.
- **NGUYÊN TẮC** (đề xuất KHUON_LOI.md K4, ngoài Phạm vi): sửa "lỗi kèm trạng thái mới để màn tự chuyển nhánh" → liệt kê MỌI mã lỗi "đơn đã đổi" của đường đó,
  đối chiếu đường song song, mỗi mã một ca máy chủ thật. Đã gây: vòng 1 sửa 2/3 mã của lối xin, CHON_DO_DA_PHA sót (soát vòng 2 lỗi 1).
- **NGUYÊN TẮC** (đề xuất K4 — mở rộng "MỘT vị từ" BAN-HANG-1): thêm cổng quyền vào hàm "làm" thì cùng vị từ vào mọi chỗ "có gì để làm" (nút, chuông, kiểm trước
  PIN / mật khẩu); cổng ở lớp đáy vẫn giữ nhưng phải có ca gọi THẲNG lớp đáy (E5f) — nếu không, cổng lớp trên che nó và đột biến gỡ cổng đáy SỐNG.
- **NGUYÊN TẮC** (đề xuất K1): chỉ ghi "Chưa kiểm — không dựng được ca tất định" sau khi đã thử gọi thẳng hàm ở đáy (vòng 2 lỗi 6: `ghiHetHieuLuc` thử được ngay).
- **NGUYÊN TẮC** (đề xuất K3/E12): sửa ca "xanh trên gốc" bằng `code` lỗi riêng, không dò chữ trong lời mình viết (vòng 2 lỗi 7).
- **NGUYÊN TẮC** (đề xuất K1): câu hỏi xin chủ quán quyết về quyền phải nêu giá trị MẶC ĐỊNH hiện tại của quyền đó (câu 1 B6 không nói nhân viên mặc định tắt
  "Huỷ đơn" → kịch bản "nhân viên xin duyệt" mặc định không chạy).
- **BỎ**: chú thích lạc chỗ khi chèn hàm bằng thay chuỗi theo tiền tố (`module.exports.chiaHoan = chiaHoan;` khớp cả dòng có chú thích) — một lần; bài học
  chung (thay chuỗi phải gồm cả dòng) đã có ở F8/F9 CHECKLIST.
- **BỎ**: B-CHUONGTRINH (`paste`) / B-PHANTICH — luật người gác đã rõ trong skill; chỉ là thói quen gõ lệnh gộp, không cần phép mới.
- Dọn: không thấy lời dặn nào trong KHUON_LOI.md / CLAUDE.md mà việc này làm thay bằng phép kiểm.

## Cổng
- `node tu_chay/cong.js chay . f17fa62e HEAD viec/HUY-LIEN-2` trên a95e3952 (cây sạch): ✓ CỔNG CHẠY ĐẠT

## Báo cáo (7 mục)
VIỆC:        HUY-LIEN-2 (đợt B) — hộp Huỷ đơn biết trước cách huỷ đơn giao + chủ quán "Huỷ — đã hoàn tiền ngoài máy" + B6 xin chủ quán duyệt huỷ
ĐÃ SỬA:      server/utils/giaoHang.js — `cachHuyDon` một hàm (kiemHuyDonGiao gọi nó), `kiemHoanNgoaiMay` (lỗi kèm cach_huy), chữ "Xử lý sự cố"
             server/routes/orders.js — `huyDonTrongGiaoDich` (chỗ duy nhất huỷ đơn; cổng `coQuyenHuy` trong hàm; đóng yêu cầu chờ), `chiaHoan`, route xoá đóng yêu cầu
             server/utils/{donQuay,doiSoat,donThu,xacNhanDuyet,amThanh}.js — cach_huy theo người xem (≤ 2 truy vấn), Đối soát / két tách tiền mặt · chuyển khoản
             server/viec/{tinh,duLieu,duong}.js — loại `huy_hoan_ngoai_may`, xin / duyệt / hết hiệu lực / để biết / một vị từ quyền duyệt
             server/nang_cap/075, 076 — cột `cach` sổ hoàn, cột yêu cầu huỷ
             client/src: HopHuyDon.jsx, Orders.jsx, DoiSoat.jsx, ViecNoi.jsx, Viec/HopDuyet.jsx, Viec/CaiDatViec.jsx, utils/api.js + client/dist build lại
             (mã: 19 file, +697 / −252 so với f17fa62e — vượt ngân sách, chủ quán đã đồng ý câu 3 B6)
BÀI THỬ:     cong_cu/thu_HUYLIEN2.js 151 ca (+ sửa DONGOP1 C9, QUYENRA1 T3g, AMTHANH1 E2). Trên gốc 53c24762 → ĐỎ 143/147 ca in (+ C9, T3g, E2);
             gốc 300d6b61 (trước B6) → ĐỎ 67 ca B6; sau vá → XANH 151 · 80 · 77 · 152. Đột biến 99/99 BẮT (đối chứng 151 xanh). --day-du PASS 210 · FAIL 0.
ĐÃ RÀ K4:    grep `pos_yeu_cau` (duLieu, donQuay, backup — lọc theo loại đủ), lời gọi `huyDonTrongGiaoDich` 2 chỗ (route + duyệt) đều qua cổng quyền trong hàm,
             mã lỗi "đơn đã đổi" ở lối xin 3/3 + kiemHoanNgoaiMay 2/2 kèm cach_huy, vị từ duyệt 4 chỗ cùng hàm, đóng yêu cầu chờ ở huỷ + xoá (refunds.js ghi Phát hiện)
CHƯA KIỂM:   đua thật trên Turso (câu chốt `chot` — đột biến SỐNG trên libsql cục bộ tuần tự); hộp / thẻ Cần duyệt trên điện thoại thật với sự kiện DOM thật
             (bài dựng bằng bộ hook tối giản); số bước 075 / 076 có trùng main lúc gộp không (máy không xem được origin/main); cổng in-transaction `!huyGiao`
             của route huỷ khi thẻ giao bị xoá giữa hai bước; quyền "Huỷ đơn" của nhân viên mặc định TẮT → "Gửi chủ quán duyệt" mặc định chỉ quản lý gửi được
GIT:         a95e3952 HUY-LIEN-2: Bài học (bước 11)
             992f6c9e HUY-LIEN-2: bằng chứng đỏ bản cuối (151 ca), số đột biến 99/99, soát bảo mật ĐẠT
BÀI HỌC:     KHOÁ 4 (2 đã làm, 2 đề xuất ngoài Phạm vi) · NGUYÊN TẮC 5 (đề xuất) · BỎ 2 — chi tiết ở ## Bài học

Nghiệm thu — đếm từng mục:
- B1 một hàm cachHuyDon, kiemHuyDonGiao gọi nó, cach_huy ở danh sách / chi tiết theo người xem — A0–A1z, A12–A16c, BV-KIEM-CHEP-DIEU-KIEN ✓
- B2 nhánh huy — C7, C7b ✓ · huy_chuyen_truoc (chuỗi, không gọi lại bước 1) — B1–B3, B2h, VS-CHUOI-* ✓ · chon_do_da_pha — B4, B6b, C9 ✓
  · xu_ly_su_co (không nút Huỷ, mang lý do) — B5, B11–B11c ✓ · hoan_ngoai_may (chủ quán PIN, máy chủ tính số, một khoản) — C1–C7c, C10 ✓
  · đơn đổi bước → hộp tự chuyển nhánh, giữ chữ — B7, B7b, A13, E7d, E7e, E10c, E10f ✓
- B3 "Xử lý sự cố" mọi chỗ — D1, A15, BV-CHU-BAO-SU-CO ✓
- B4 đỏ trên gốc — bang_chung_do.txt hai gốc ✓ · đột biến từng vế — 99/99 ✓ · npm test + build + --day-du — PASS 210 ✓ · /ra-soat 3 vòng + vòng sửa 4
  (chat soát thay), /soat-bao-mat ĐẠT, cong.js chay ĐẠT ✓
- B5 thử tay — CHƯA (việc của chủ quán, 3 thao tác dưới)
- B6 loại mới + Cài đặt — E5a, E6a, E9b, E9k ✓ · hộp gửi duyệt, một yêu cầu / đơn, "Đã gửi, chờ duyệt" — E1, E1c, E2, E10–E10d ✓ · duyệt = hàm huỷ chung,
  ghi người xin + duyệt, kiểm lại lúc duyệt → hết hiệu lực, từ chối giữ đơn — E1b, E3, E4 ×8, E4d, E4e, E8 ✓ · người xin thấy kết quả — E9c, E9d, E9e, E9i ✓
  · người tự huỷ được làm thẳng — E6c, E6d, E10e ✓ · sáu ca bắt buộc — E1b, E2, E3, E4, E5a, E6b ✓ · đột biến từng vế ✓
→ 20/21 mục có bằng chứng; thiếu B5 (thử tay — chủ quán).

Thử tay cho chủ quán (điện thoại, quầy thật sau khi gộp):
1. Mở Huỷ đơn một đơn giao mà tài xế đã lấy hàng → hộp nói ngay "Tài xế đã lấy hàng" + nút "Xử lý sự cố →" (không phải điền xong mới báo).
2. Đơn giao khách chưa tài khoản đã trả tiền: đăng nhập chủ quán → hộp có "Tiền mặt (từ két)" / "Chuyển khoản" + "Huỷ — đã hoàn tiền ngoài máy" → PIN → báo số
   máy tính; Đối soát hôm nay có dòng hoàn đúng cách.
3. (Bật quyền "Huỷ đơn" cho nhân viên nếu muốn thử bằng nhân viên, hoặc dùng quản lý) gửi "Gửi chủ quán duyệt" → máy chủ quán kêu, mục Cần duyệt có thẻ huỷ
   đơn với số tiền → Duyệt bằng PIN → máy người xin hiện "đã duyệt huỷ — hoàn …".
HEAD ĐÃ KIỂM: a95e3952

## Chat POS bàn 50 — ghép main 2 lần + gộp (11.12)
- Xung đột lớn với CAN-DUYET-2 + GIAO-VIEC-1 (server/viec/*, amThanh, ViecNoi, HopDuyet, HopHuyDon, api) — giữ cả hai bên, một vị từ duocDuyetLoai cho mọi loại; xung đột với SO-DIA-CHI-1 (donQuay giao_ve). Bước 075/076 → 080/081.
- Bài sửa theo ghép (LUAT §6.7/6.8): thu_CANDUYET2 C1a 7 loại + T7 nhận tenDoiTuong; thu_AMTHANH1 E2 8 việc; thu_HUYLIEN2 stub icon/setDaGhiDen + C10 bước 080; thu_DONGOP1 C9 thêm giao_ve.
- Chạy trên máy chat: HUYLIEN2 151/0 · CANDUYET2 90/0 · VIECDUYET1 94/0 · GIAOVIEC1 91/0 · AMTHANH1 152/0 · HUY1 59/0 · DONGOP1 80/0 · SODIACHI1 103/0 · bản mẫu 260/0; npm test (trước ghép lần 2) 213 PASS / 2 FAIL — NDAPI1 đỏ cả trên main ở máy chat (môi trường), DONHOP1 chạy lại riêng 46/0.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 74395a11
HEAD ĐÃ KIỂM: d5b4f068
