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
- /ra-soat vòng 1: KHÔNG ĐẠT (8 lỗi) → vòng sửa 1 (mục "## Soát"). Tiếp: soát vòng 2, soát bảo mật, cổng `chay`.

## B1–B5 — đã làm
| Nghiệm thu | Chỗ vá | Ca thử | Đột biến |
|---|---|---|---|
| B1 một hàm `cachHuyDon` (màn + cổng) | `server/utils/giaoHang.js` (`cachHuyDon`, `kiemHuyDonGiao` gọi nó, nhóm trạng thái dùng chung) · `donQuay.ganThongTinDon` gắn `giao.cach_huy` theo người xem · `orders.js` GET danh sách / chi tiết truyền `req.user` | A0–A1z, A12–A16c | VS-CACH-BO-DOI-TAI-XE · VS-CACH-DA-DONG-CON-HUY · VS-DUOC-QUAN-LY · BV-KIEM-CHEP-DIEU-KIEN · BV-KIEM-HUY-CHUYEN · BV-CACH-HUY-THAN-LOI · BV-KIEM-KHAC-NHANH · VS-KIEM-QUAN-LY-HOAN · VS-KIEM-HOAN-LA · BV-CACH-HUY-DANH-SACH · VS-CACH-HUY-KHONG-VAI-TRO · BV-HUY-CHUYEN-DA-DONG |
| B2 hoàn ngoài máy — chỉ chủ quán + PIN, máy chủ tính số | `giaoHang.kiemHoanNgoaiMay` (trước giao dịch: quyền → cách → đơn đúng nhánh → PIN) · `orders.js` route huỷ + `hoanVi` ghi cột `cach` · bước `075_hoan_ngoai_may.js` | C1–C1c, C2, C3–C3d, C4–C7c, C9, C10 | BV-CHI-CHU-QUAN · BV-PIN · VS-PIN-TRUOC-QUYEN · VS-PIN-TRUOC-NHANH · BV-KIEM-TRUOC-GIAO-DICH · BV-CACH-CK · VS-SO-TIEN-CHI-TIEN-MAT · BV-HOAN-NGOAI-TRUYEN · VS-MAC-DINH-CACH |
| B2 hộp Huỷ đơn theo cách huỷ (chuỗi huỷ chuyến + huỷ đơn, chọn đồ đã pha, đổi nhánh giữ chữ) | `HopHuyDon.jsx` (viết lại) · `api.js` `buildApiError` chép `cach_huy` · `Orders.jsx` truyền `giao` + `moSuCo` | B0–B10, B2h, B3b, B7b | VS-CHUOI-GOI-LAI · VS-CHUOI-QUEN-BUOC-1 · VS-DOI-NHANH-XOA-CHU · BV-DOI-NHANH · BV-HOP-KHONG-DUOC · VS-HOP-PIN-LUON-TIEN-MAT · BV-API-CACH-HUY |
| B3 chữ "Xử lý sự cố" (hết "Báo sự cố") + nút "Xử lý sự cố →" mang lý do | `giaoHang.js` hai câu lỗi · `HopHuyDon.jsx` nhánh xu_ly_su_co · `Orders.jsx` `moSuCoTuHuy`, `openDamageModal(order, ghiChu)`, biến `coQuyenSuCo` | B5, B11–B11c, D1, A15 | BV-SU-CO-CON-NUT-HUY · BV-NUT-SU-CO · VS-SU-CO-MAT-GHI-CHU · BV-CHU-BAO-SU-CO |
| B4 Đối soát + két tách theo cách | `doiSoat.js` (`tienTheoSo` trừ đúng sổ, `tongHop` thêm `hoan_chuyen_khoan`) · `donThu.js` (két chỉ tính `cach = 'tien_mat'`) · `DoiSoat.jsx` dòng hoàn CK | C2b (ngày / tuần / tháng — tiền mặt 150.000 ≠ CK 75.000), C2c, D2 | VS-DOISOAT-CK-KHONG-TRU · BV-DOISOAT-LOC-CACH · BV-DOISOAT-CK · BV-DONTHU-LOC-CACH · BV-DOISOAT-MAN |
| B5 bài thử + đột biến | `cong_cu/thu_HUYLIEN2.js` (83 ca lúc B5; nay 141 gồm B6, trong bộ kiểm) · `viec/HUY-LIEN-2/dot_bien.py` (37 đột biến lúc B5; nay 85, có đối chứng, `--cay-goc`) | — | — |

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
| Duyệt (chủ quán PIN, quản lý mật khẩu) → huỷ bằng CHÍNH hàm huỷ của quầy, cách = cách đã xin, ghi người xin + duyệt; kiểm lại lúc duyệt → "Hết hiệu lực"; hai lần duyệt = một lần huỷ | `orders.js huyDonTrongGiaoDich` (hàm chung route + duyệt; cổng `cancel_order` trong hàm) · `duLieu.duyetHuy` / `ghiHetHieuLuc` / `DON_DA_DOI` · `duong.js` duyệt rollback rồi ghi hết hiệu lực · `utils/xacNhanDuyet.js` | E1b, E1d, E3, E4 ×6, E4d, E5a, E5b, E5d, E5e, E5c, E6b, E8, E8b, E8c | BV-DUYET-HUY · BV-DUYET-ROLLBACK · BV-GHI-HET-HIEU-LUC · VS-HET-HIEU-LUC-MOI-LOI · BV-KHOA-TRUNG · BV-DUYET-QUYEN-HUY · VS-HET-HIEU-LUC-BO-404 · VS-DON-DOI-BO-DANG-GIAO · VS-DON-DOI-BO-HUY-CHUYEN · VS-DON-DOI-BO-CHON-DO · VS-DON-DOI-BO-DA-HUY · VS-DON-DOI-BO-KHONG-HOAN |
| Người tự huỷ được (chủ quán PIN; quản lý mật khẩu khi Cài đặt "ql") làm thẳng tại quầy; nhân viên gửi thẳng vào route huỷ → 403 | `giaoHang.cachHuyDon` (`duoc` theo cài đặt, `xac_nhan`) · `kiemHoanNgoaiMay` (đọc cài đặt, `xacNhanNguoiDuyet`) · `HopHuyDon.jsx` ô mật khẩu / PIN | E6a, E6b, E6c, E6d, E10e | VS-DUOC-BO-CAI-DAT · VS-KIEM-GIAO-MAC-DINH · VS-KIEM-HOAN-MAC-DINH · VS-QL-KHONG-MAT-KHAU · VS-XAC-NHAN-PIN-CHO-QL · VS-HOP-MAT-KHAU-PIN |
| Màn Cần duyệt: thẻ huỷ (mã đơn, khách, số hoàn MÁY CHỦ tính, cách, đồ đã pha, còn n phút) | `duLieu.hop` / `donHuy` (số qua `chiaHoan`) · `HopDuyet.jsx` | E9a, E9f, E9g | BV-HOP-SO-TIEN · BV-HOP-DUYET-THE-HUY · VS-HOP-DUYET-SO-HOAN |
| Máy quầy thấy kết quả (duyệt / từ chối / hết hiệu lực / hết hạn); tiếng theo loại; chủ quán "để biết" khi quản lý duyệt | `duLieu.tomTat` (ket_qua của chính mình, cho_loai, để biết theo loại) · `ViecNoi.jsx` (`loiKetQua`, dải, dòng để biết) · `CaiDatViec.jsx` ô để biết | E9c, E9d, E9e, E9h, E9i, E9j, E9k, E9l | BV-KET-QUA · VS-KET-QUA-NGUOI-KHAC · VS-KET-QUA-LOI · VS-KEU-LOAI-GIFT · BV-DAI-KET-QUA · BV-DE-BIET-HUY · VS-DE-BIET-BO-CAI-DAT · BV-DAI-BIET-HUY · BV-CAI-DAT-BIET-HUY |

- Bằng chứng đỏ (`bang_chung_do.txt`, bài bản cuối): gốc 53c24762 → thu_HUYLIEN2 4 đạt · 133 hỏng (137 ca in — 4 ca B1/B2/B3/B1b cần huyTheoChuoi), DONGOP1 C9,
  QUYENRA1 T3g, AMTHANH1 E2 đỏ; gốc 300d6b61 (trước B6) → thu_HUYLIEN2 84 đạt · 57 hỏng, AMTHANH1 E2 đỏ. Sau vá: 141 · 80 · 77 · 152 đạt, 0 hỏng.
- Đột biến: `python3 viec/HUY-LIEN-2/dot_bien.py` → ĐỐI CHỨNG XANH (141 đạt · 0 hỏng) · TỔNG 85 · BẮT 83 · HỎNG 2 (BV-XIN-TU-HUY-DUOC, BV-XIN-NHANH lạc neo sau
  vòng sửa 1 đổi thân lỗi xin) → neo lại (d1fcba88), chạy riêng 2 cái: BẮT 2. Tổng: 85/85 BẮT.
  Bỏ khỏi bộ: BV-CHOT-DIEU-KIEN (gỡ `AND trang_thai='cho'` của câu chốt) SỐNG — libsql cục bộ tuần tự hoá, không dựng được đua tất định → Chưa kiểm.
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

## Câu hỏi
- 4 câu của kế hoạch B1–B5: chủ quán đã trả lời (OK cả 4).
- 3 câu B6: chủ quán đã trả lời 10.12 16:10 (đồng ý cả 3 đề xuất). Không còn câu hỏi mở.

## Chưa kiểm (máy không kiểm được — nói thẳng)
- Cổng trong giao dịch của route huỷ `hoan_ngoai_may` mà đơn KHÔNG giao (`orders.js`, nhánh `!huyGiao` → 409): chỉ tới được khi thẻ giao bị xoá giữa bước kiểm
  trước giao dịch và giao dịch (đua) — chưa dựng được ca tất định, không có đột biến. Vế cùng loại của `kiemHuyDonGiao` (đơn đổi nhánh) có ca A16–A16c.
- Ô PIN nằm trong khung hộp (bấm ô PIN không đóng hộp): bài dựng hộp bằng bộ hook tối giản, không có sự kiện DOM lan ra lớp nền — cần thử tay.
- Giao diện trên điện thoại thật (3 thao tác cho chủ quán thử, mục báo cáo).
- B6 đua thật: điều kiện `trang_thai = 'cho'` trong câu chốt yêu cầu (duyệt hai máy cùng lúc) — libsql cục bộ tuần tự hoá, E3 chỉ chứng hành vi (một 200), đột biến
  gỡ điều kiện SỐNG; điều kiện `AND trang_thai = 'cho'` của `ghiHetHieuLuc` cũng không có ca tất định. Chưa thử trên Turso thật.
- B6 ô mật khẩu / PIN của hộp Huỷ đơn và thẻ Cần duyệt với sự kiện DOM thật (bài dựng bằng bộ hook tối giản).
- Cắt lý do 240 ký tự trước khi nối "xin: <người>" — không có ca (lý do > 240 ký tự).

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
- Quản lý (Cài đặt "ql") tự huỷ tại quầy không tạo dòng `pos_yeu_cau` nên KHÔNG có "để biết" cho chủ quán — vẫn thấy ở sổ hoàn / Đối soát (người huỷ, cách).
- `server/routes/backup.js:147` nhãn bảng "Hoàn tiền mặt khách lẻ" và chú thích `server/nang_cap/025_huy_don.js:3` sẽ nói thiếu khi sổ có khoản chuyển khoản — ngoài Phạm vi, không sửa.
