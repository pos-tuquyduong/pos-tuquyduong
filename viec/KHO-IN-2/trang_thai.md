# KHO-IN-2 — trạng thái

## Bước 1 · đối chiếu bản chụp (23.12.2026)
- Nhánh: `viec/KHO-IN-2`, cây sạch. `git fetch origin viec/KHO-IN-2` → HEAD `6f0f522` · FETCH_HEAD `6f0f522` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `6f0f522 PHIEU: KHO-IN-2 — phiếu kho in đẹp, gọn (chủ quán 23.12: IN 1B A5, 2A giá chỉ phiếu nhận, 3A bố cục)`
  - `5193260 Merge pull request #260 from pos-tuquyduong/viec/KHUNG-GIO-2`
  - `5eaf080 GOP-KHUNG-GIO-2: chủ quán cài khung 8c03d717 + ghép main bc43ad4f + HEAD ĐÃ KIỂM`

## Ảnh hưởng (LUAT §9.1 — rà bằng grep tên thật)
- ĐỔI: khối in của `client/src/pages/Kho/XemPhieu.jsx` (tờ in mới `ToInPhieu`, vẽ qua portal vào `body` chỉ lúc in) · `inPhieuKho.css` (kiểu tờ in mới) ·
  `server/kho/duLieu.js` docPhieuNhap: phiếu nhận trả thêm `thanh_tien` từng dòng + `tong_thanh_tien` + `don_vi_gia` · `server/kho/tinh.js` KHOA_GIA thêm `thanh_tien`, `tong_thanh_tien`
  (tên `tong_tien` bỏ sau soát kế hoạch: trùng nghĩa khác với `tong_tien` của haoHut.js)
  (nhân viên bị gỡ như mọi khoá giá — boGia).
- PHẢI GIỮ NGUYÊN: màn xem phiếu (khối `noiDung`), nút In / In thử, `POST /kho/phieu/:id/in` (đếm lần in), `docInPhieuKho` / `KHO_PHIEU_KHO` / số bản,
  bảng chốt kiểm kê `KiemKe.jsx` (dùng chung lớp `.kho-in` / `.kho-ban` cũ — các luật CSS cũ giữ nguyên), sổ kho, cách duyệt, giá vốn không ra phiếu xuất / phát sinh.
- Không kiểm được nhánh song song: `git ls-remote` và `gh` bị người gác chặn ([GIT-LENH], [B-CHUONGTRINH]) — ghi Phát hiện.

## Bước 3–6 · kế hoạch, bài thử, sửa, kiểm
- Kế hoạch `ke_hoach.md` (phương án A portal + tờ in riêng, có soát kế hoạch bằng agent chỉ đọc — kết quả ghi cuối file kế hoạch).
- Chủ quán chốt thêm 23.12 21:10 (commit `cea56a90` sửa phiếu việc trên nhánh mây, thấy khi push): thiết kế cho A5, BỎ ghép hai liên một tờ A4.
  Đã làm: bài V9, C4 đổi trước (đỏ trên code cũ 37 · 2), rồi bỏ lớp `doi` + luật CSS ghép; A4 mỗi liên một tờ, chữ 12,5pt, cao 262 mm.
- Bài thử mới `cong_cu/thu_KHOIN2.js` (39 ca: máy chủ thật S · vẽ thật bằng React V · nguồn C) — đỏ trên gốc 8 đạt · 31 hỏng, xanh 39/39 (`bang_chung_do.txt`).
- Bài cũ sửa theo LUAT §6.8: `thu_KHOIN1.js` (ca B, D4) · `thu_GIAODIEN4b.js` (A4b) — đỏ trên gốc, xanh trên code vá.
- Kiểm mắt bằng Chromium thật (kịch bản nháp, dữ liệu giả, in PDF `preferCSSPageSize`):
  - PN A5 2 liên → 2 tờ, mỗi tờ một liên: đầu phiếu · LIÊN 1 · GIAO / LIÊN 2 · LƯU · IN LẠI · LẦN 2 · bảng Đơn giá / Thành tiền / Tổng · ô ký có tên dưới đáy.
  - PN A4 2 liên → (bản đầu: 1 tờ hai nửa có đường cắt; sau chủ quán chốt 23.12 bỏ ghép) 2 tờ, mỗi liên giãn cả tờ A4, ô ký dưới đáy. PN A4 1 liên → 1 tờ. PX A5 1 liên → 1 tờ (A, B, C, ô ký).
  - Phiếu 40 dòng A5 → đầu bảng lặp mỗi tờ, không dòng nào bị cắt, Tổng ở dòng cuối.
  - Lần dựng đầu phát hiện tờ PHÍ GIẤY: `overflow-wrap: anywhere` ở gốc tờ in cho trình duyệt bóp cột hẹp tới từng chữ — "Lô 2", "22/06/2027", số "10",
    tiêu đề "Thực ra" gãy dòng, mỗi dòng cao gấp đôi; phiếu 40 dòng 4 tờ, PX lấn sang tờ 2. Sửa: gốc `break-word`, ô lô / hạn `.n` một dòng, cột tên `th.t`
    nhận chỗ thừa, chữ bảng 0,9em → phiếu 40 dòng 3 tờ (ô ký cùng tờ cuối), PX 1 tờ. Khoá bằng ca C7 + đột biến VS-26, BV-27, BV-28.
  - (Kịch bản dựng ban đầu in PDF sau khi trả media về `screen` nên 4 tệp sau là bản màn hình — lỗi của kịch bản nháp, đã sửa, không phải của tờ in.)

## Chỗ vá → đột biến (`viec/KHO-IN-2/dot_bien.py`, 28 đột biến · BẮT 28 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng 39 đạt · 0 hỏng)
| Chỗ vá | Đột biến |
|---|---|
| Bảng cột Lô / Hạn dùng (chỉ khi có dữ liệu) | BV-1-bo-cot-han-dung · BV-2-bo-cot-lo · VS-3-in-cot-lo-han-rong-o-DH |
| Giá chỉ phiếu nhận, chỉ khi máy chủ trả | VS-4-gia-theo-co-don-gia-in-ca-PS · VS-5-gia-chi-khi-tong-co-so |
| Máy chủ: tổng chỉ PN, thành tiền làm tròn, tổng null khi thiếu giá | VS-6-tong-cho-moi-loai-phieu · VS-7-thanh-tien-khong-lam-tron · VS-8-tong-bo-dong-thieu-gia |
| Máy chủ: khoá giá gỡ cho nhân viên / trả thành tiền | BV-9-nhan-vien-thay-thanh-tien · BV-10-may-chu-khong-tra-thanh-tien |
| Đầu phiếu (tên quán Cài đặt, tên loại PX) | VS-11-ten-quan-viet-cung · VS-12-px-dung-ten-loai-chung |
| Khối thông tin | BV-13-bo-ly-do |
| Nhãn liên | BV-14-bo-nhan-lien · VS-15-nhan-lien-ca-khi-1-lien |
| IN LẠI · LẦN n | VS-16-in-lai-tu-lan-1 |
| Ô ký có tên | BV-17-mat-ten-o-ky · VS-18-o-ky-PN-dung-bo-chung · VS-19-ten-chu-null |
| Khổ A5 / A4 — mỗi liên một tờ, không ghép | VS-20-ghep-hai-lien-A4-tro-lai |
| In qua portal, ẩn phần khác | BV-21-bo-an-phan-khac-khi-in · VS-22-to-in-luon-ve-tren-man |
| CSS lặp đầu bảng / A4 giãn cả tờ | BV-23-bo-lap-dau-bang · BV-24-A4-khong-gian-ca-to |
| PX bảng con định lượng | VS-25-px-mat-bang-con |
| Tờ gọn (không bóp cột, lô / hạn một dòng, cột tên nhận chỗ thừa) | VS-26-goc-tro-lai-anywhere · BV-27-bo-mot-dong-o-lo-han · BV-28-cot-ten-mon-px-khong-nhan-cho-thua |

## Phát hiện
- Không đọc được nhánh `viec/*` đang mở / PR chưa gộp: `git ls-remote` ([GIT-LENH]) và `gh` ([B-CHUONGTRINH]) bị người gác chặn. Chat xếp thứ tự gộp nếu có
  việc khác cùng đụng `XemPhieu.jsx` / `inPhieuKho.css` / `server/kho/duLieu.js`.
- Phiếu xuất pha chế (PX): bảng A vẽ từ `tong`, mà số lô chỉ được gắn vào `dong` (`server/kho/duong.js:227` gọi `loNguyenLieu.ganSoLo(csdl, p.dong)`), nên tờ in PX không có cột Lô (bảng tự bỏ cột khi không có dữ liệu). Muốn in lô ở PX thì
  cần việc riêng ở `server/kho/` (ngoài mục đích "chỉ thêm trường để in" của phiếu này).
- Hai cách cộng tổng khác nhau: đơn đặt (DH) `tong_uoc_tinh` làm tròn TỔNG; phiếu nhận `tong_thanh_tien` cộng các dòng ĐÃ làm tròn (để tổng khớp số in trên
  giấy). Lệch tối đa vài đồng giữa hai loại phiếu — chỉ ghi lại, không đổi DH.
- Kho mây mở nông (shallow): `thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1` đỏ vì thiếu commit `cbbb809` trong lịch sử; `git fetch -q --unshallow origin viec/KHO-IN-2`
  xong thì cả ba xanh khi chạy riêng (100 / 40 / 90 đạt). Không phải lỗi mã.

## Câu hỏi
- **Chưa push được — cần chủ quán (hoặc chat soát) gộp.** Nhánh mây `origin/viec/KHO-IN-2` có commit `cea56a90` (chủ quán chốt thêm vào phiếu việc, 23.12 21:10)
  mà máy chưa có; máy có các commit việc chưa push. `git push -u origin viec/KHO-IN-2` bị GitHub từ chối (không tiến thẳng được); `git rebase` bị người gác chặn
  ([GIT-LENH] "gộp là việc của chủ quán"), `git merge` cấm. Máy KHÔNG lách (không cherry-pick, không đẩy nhánh khác). Nội dung chốt thêm ĐÃ làm theo (mục Bước 3–6).
  Đề xuất: chủ quán cho phép một lần `git pull --no-rebase origin viec/KHO-IN-2` (commit kia chỉ thêm 4 dòng cuối phiếu việc, máy không sửa file đó — không xung đột),
  hoặc chat soát kéo nhánh máy về rồi ghép.
