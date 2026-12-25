# DOC-BAO-CAO-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/DOC-BAO-CAO-1` · cây sạch · HEAD `194ef5d` = FETCH_HEAD `194ef5d` (không cần kéo).
- `git log --oneline -3`:
  ```
  194ef5d PHIEU: DOC-BAO-CAO-1 — cửa chỉ đọc cho Chi Mai, Xuất sang Chi Mai, khung Cài đặt riêng (chủ quán chốt 24–25.12)
  92d60eb Merge pull request #265 from pos-tuquyduong/viec/BAN-SAO-1
  cb01c21 BAN-SAO-1: trang_thai — chat ghép main 196cf8a2f, HEAD ĐÃ KIỂM e8a107b60
  ```
- Commit `PHIEU: DOC-BAO-CAO-1` có trong lịch sử.

## Đối chiếu bản chụp — làm tiếp 25.12 (bước 1)
- Nhánh: `viec/DOC-BAO-CAO-1` · cây sạch · HEAD `a7c24d1` = FETCH_HEAD `a7c24d1` (không cần kéo).
- `git log --oneline -3`:
  ```
  a7c24d1 PHIEU: DOC-BAO-CAO-1 — chủ quán duyệt kế hoạch 25.12 (phiếu xuất bình thường, kéo khi bấm, thêm cửa doanh thu ngày)
  5c21a60 DOC-BAO-CAO-1: kế hoạch (chờ duyệt) + trạng thái + câu hỏi Q1–Q8
  194ef5d PHIEU: DOC-BAO-CAO-1 — cửa chỉ đọc cho Chi Mai, Xuất sang Chi Mai, khung Cài đặt riêng (chủ quán chốt 24–25.12)
  ```
- Kho mở ở dạng NÔNG (thiếu lịch sử): 3 bài cũ đọc lịch sử git (`thu_BH2` cbbb809, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2) đỏ "bad revision" →
  `git fetch -q --unshallow origin viec/DOC-BAO-CAO-1` (chỉ tải lịch sử, không đổi file) → BH2 100/0, SAOLUUDEM1 40/0; NDAPI1 còn đỏ A2 đúng như
  kế hoạch dự (index.js thêm 4 dòng — bài sửa thường, đỏ trên gốc, `SỐ CA` trong `bang_chung_do.txt`).

## Giai đoạn
- 25.12 — bước 2 (đọc) + bước 3 (kế hoạch). Phiếu: việc BẢO MẬT → **CHỜ DUYỆT KẾ HOẠCH** — dừng sau khi push `ke_hoach.md`.
- 25.12 — `ke_hoach.md` viết xong (~640 dòng code + ~450 bài thử + ~150 hợp đồng); agent phụ chỉ đọc soát theo 4 câu (kết quả + sửa: mục "Soát kế hoạch").
- DỪNG — chờ chủ quán duyệt kế hoạch (phiếu: việc bảo mật).
- 25.12 20:54 — chủ quán duyệt kế hoạch (mục cuối `phieu.md`, THẮNG `ke_hoach.md`): Q1 hộ null · Q2 như phiếu xuất bình thường · Q3 quyền như phát sinh
  khác · Q4 hao_hut · Q5 kéo khi bấm, không đẩy / không chạy nền · Q6 gọi từ máy chủ · Q7 thêm `/doanh-thu` ngày × hộ BẰNG Báo cáo › Hàng ngày · Q8 một phiếu.
- 25.12 — làm tiếp bước 4 → 11 (`/lam-viec DOC-BAO-CAO-1 tiep`).

## Câu hỏi
Q1–Q8 (chi tiết ở `ke_hoach.md` mục 7) — **ĐÃ TRẢ LỜI**: chủ quán duyệt 25.12 (mục cuối `phieu.md`). Không còn câu hỏi mở.

## Soát kế hoạch (agent phụ chỉ đọc, 4 câu)
Không lỗi NẶNG; không file ngoài Phạm vi. Đã sửa `ke_hoach.md` theo các điểm NHẸ:
- Ngắn hơn: bỏ tách `utils/demLuot.js` (bộ đếm ngay trong `chimai/duong.js`, không đụng `khoaSaoLuuPos.js`); `/cong-thuc` gọi thẳng `banHang.canCuaItems`
  (món làm sẵn không ra NL — khỏi cộng đôi); khối Hao hụt `lamLai.js:176` THÊM vế `AND p.su_co <> ?` thay vì viết lại `NOT IN`.
- Neo đột biến việc cũ (ngoài Phạm vi): tránh sửa đúng dòng neo LAM-LAI-1 (`lamLai.js:176`), KHO-2b (`phatSinh.js:17`), SAOLUU-DEM-1 (`khoaSaoLuuPos.js`, `backup.js:469`).
- Bài cũ sẽ đỏ: `thu_NDAPI1.js` A2 (khoá số dòng thêm vào `index.js` = 37) → bài sửa thường, ghi `SỐ CA`; chú thích `index.js` tránh chữ `thu_SAOLUUDEM1` B3 dò.
- Ca thử chặt hơn (K3): B0 mỗi cửa / mỗi loại tiêu hao ≥ 1 dòng + khoá tầng ngoài; C2 501 dòng → 2 trang; C3 dòng mới xếp GIỮA; D3 chốt kiểm kê SAU
  phiếu; D1b chờ duyệt → duyệt, D1c sửa phiếu; E1 truyền `limit`; E7 làm lại qua 0 giờ; H7 + BV-CHI-MUC khoá chỉ mục một phần; H8 cửa được đo.
- Sao lưu: thêm `BANG_CHI_CHU_XEM`; tạo / thu hồi khoá ghi Nhật ký Cài đặt (như khoá sao lưu tự động); `traLoiKho` cho lỗi mạng tới kho.
- Ghi rõ: `bang_noi.js` không thêm nơi (lý do ở kế hoạch mục 5); giá nhập ra ngoài = ngoại lệ chủ quán chốt (LUAT §4); ảnh → mục `## Ảnh để chủ quán chốt`;
  "vào lại phải gõ PIN" phía trình duyệt sẽ ghi CHƯA KIỂM.

## Ảnh hưởng (LUAT §9.1 — rà bằng grep tên thật)
ĐỔI:
- Lý do phát sinh mới `chi_mai` (`server/kho/tinh.js` SU_CO + SU_CO_CHI_MAI) — nơi đọc SU_CO: `phatSinh.js` (kiểm lý do, gợi ý, ghi kho), `client/src/pages/Kho/chung.js`
  (nhãn). Phiếu chi_mai: chỉ nguyên liệu (`DONG_SAI`), lô theo `duLieu.loNguyenLieuXuat` = CÙNG câu mà `ghiKho` của phiếu xuất dùng (câu đó dời vào hàm, ghiKho gọi hàm).
- Đối soát › Hao hụt (`lamLai.doiSoat`): khối phát sinh thêm vế `AND p.su_co <> ?` (chi_mai). Vị từ "đồ pha bỏ của đơn huỷ" thành hằng `SQL_DO_PHA_BO` (chuỗi y hệt).
- `routes/reports.js`: cột cách trả, tổng đơn ngày (/daily) và vế lọc dòng món (/products) dời sang `utils/doanhThuNgay.js` — CHUỖI SQL y hệt; Báo cáo dùng lại,
  cửa `/doanh-thu` và `/ban` dùng chung. Bài cũ canh số Báo cáo (SUATIEN1, KHOPTIEN2, NAP1, HOANTIEN2…) chạy trong `npm test`.
- `server/index.js` +4 dòng (chú thích, đo yêu cầu, gắn `/api/chimai` trước cors, gắn `/api/pos/cai-dat-rieng`) → bài cũ `thu_NDAPI1` A2 37 → 41.
- Bước nâng cấp 110 (CHỈ thêm 2 bảng + 1 chỉ mục): `pos_chimai_khoa`, `pos_chimai_nhat_ky`.
- Sao lưu (`routes/backup.js`): 2 bảng vào BACKUP_TABLES (khoá: bỏ cột `ma_bam`), BANG_CHI_CHU_XEM, BANG_KHONG_KHOI_PHUC, LUON_BO_SO_TIEN (khoá).
- Nhật ký Cài đặt (`utils/nhatKyCaiDat.js`): `khoa_chi_mai` vào BI_MAT (sổ ghi "đã đổi / đã xoá", không ghi giá trị).
- Màn Cài đặt › PIN chủ quán (`PinChuQuan.jsx`): thêm ô "Cài đặt riêng" (chỉ chủ quán, khi đã đặt PIN) → `CaiDatRieng.jsx` + `KetNoiChiMai.jsx`.

PHẢI GIỮ NGUYÊN (có ca / bài canh):
- Phiếu xuất (`ghiKho`) chia lô y như cũ (cùng câu, chỉ gọi qua hàm) — bài kho cũ trong `npm test`; ca D1a so lô chi_mai với đúng luật đó.
- 5 lý do phát sinh cũ: lô, tự duyệt, hạn mức nội bộ, vào khối Hao hụt — ca K5 D2b, D5, D6 (xanh cả trên gốc).
- Cửa `/api/kh` (hợp đồng + PHIEN_BAN không đổi), `/api/nd`, đường tạo đơn / tiền / ví / điểm: không đụng.
- Số Báo cáo › Hàng ngày / Sản phẩm: chuỗi SQL không đổi; ca E1, E8 so cửa Chi Mai BẰNG chính các route đó.
- File sao lưu cũ (không có 2 bảng mới) khôi phục như trước; 2 bảng mới không bao giờ khôi phục (máy mới không nhận khoá).
- Bản mẫu `ban_mau_pos/` không đụng (màn Cài đặt riêng không thuộc bản vẽ đã chốt).
- Việc song song (LUAT §9.3): người gác chặn `git ls-remote` — chưa rà được; số bước 110 và tên `/api/chimai` dùng như phiếu cho (Phát hiện).

## Đo (chủ quán Q5)
- Một lần kéo 7 ngày (đủ 7 cửa, trang 1, kho thử 501 nguyên liệu): **46.667 byte** JSON. Một dòng nhật ký đọc ≈ **58 byte**. (Ca H8 của bài thử in số này.)

## Đột biến (`viec/DOC-BAO-CAO-1/dot_bien.py`) — 27/27 BẮT, đối chứng bản sao chưa đột biến 77 đạt · 0 hỏng
| Chỗ vá | Đột biến |
|---|---|
| `server/chimai/duong.js` — chặn khoá thiếu / sai (401) | BV-KHOA |
| `server/chimai/khoa.js` — chỉ khoá chưa thu hồi | VS-KHOA-THU-HOI |
| `server/chimai/khoa.js` — lưu băm, không lưu khoá | VS-BAM |
| `server/nang_cap/110_chi_mai.js` — chỉ mục "tối đa một khoá đang dùng" | BV-CHI-MUC |
| `server/chimai/duong.js` — chỉ GET, mọi cửa ghi 404 | VS-CUA-GHI, BV-404 |
| `server/chimai/duong.js` — trần 60 / phút / IP | BV-TRAN, VS-TRAN-LECH-MOT |
| `server/chimai/duong.js` — nhật ký mỗi lần đọc, IP thật | BV-NHAT-KY, VS-NHAT-KY-IP |
| `server/chimai/khoa.js` — nhật ký trả ra không lộ mã khoá | VS-LO-KHOA-ID |
| `server/chimai/tinh.js` — danh sách trắng trường | VS-TRUONG-THUA |
| `server/chimai/tinh.js` — cắt trang 500 | VS-TRANG-CAT |
| `server/chimai/duLieu.js` — mã dòng ổn định (kéo lại không cộng đôi) | VS-MA-DONG |
| `server/chimai/caiDat.js` — PIN mỗi lần | VS-PIN |
| `server/chimai/caiDat.js` — chỉ chủ quán | BV-CHU-QUAN |
| `server/routes/backup.js` — sao lưu bỏ băm khoá | BV-SAO-LUU-BAM |
| `server/kho/tinh.js` — lý do chi_mai | BV-SU-CO |
| `server/kho/phatSinh.js` — chi_mai chỉ nguyên liệu | BV-CHI-NGUYEN-LIEU |
| `server/kho/phatSinh.js` + `kho/duLieu.js` — lô như phiếu xuất | VS-LO-CHI-MAI |
| `server/kho/lamLai.js` — Hao hụt không tính chi_mai | BV-HAO-HUT |
| `server/chimai/duLieu.js` — doanh thu cùng vị từ Báo cáo | VS-DT-KHONG-LOC |
| `server/chimai/duLieu.js` + `utils/doanhThuNgay.js` — bán không tính nạp | VS-BAN-NAP |
| `server/chimai/duLieu.js` — hoàn tiền ở ngày hoàn | VS-HOAN-NGAY-BAN |
| `server/chimai/duLieu.js` — tiêu hao theo ngày duyệt | VS-TIEU-HAO-NGAY-TAO |
| `server/chimai/duLieu.js` — đồ pha bỏ = hao_hut | VS-DO-PHA-BO-LA-BAN |
| `server/chimai/duLieu.js` — công thức theo cỡ | VS-CONG-THUC-CO |

Mọi tên: BV-KHOA, VS-KHOA-THU-HOI, VS-BAM, BV-CHI-MUC, VS-CUA-GHI, BV-404, BV-TRAN, VS-TRAN-LECH-MOT, BV-NHAT-KY, VS-NHAT-KY-IP, VS-LO-KHOA-ID,
VS-TRUONG-THUA, VS-TRANG-CAT, VS-MA-DONG, VS-PIN, BV-CHU-QUAN, BV-SAO-LUU-BAM, BV-SU-CO, BV-CHI-NGUYEN-LIEU, VS-LO-CHI-MAI, BV-HAO-HUT,
VS-DT-KHONG-LOC, VS-BAN-NAP, VS-HOAN-NGAY-BAN, VS-TIEU-HAO-NGAY-TAO, VS-DO-PHA-BO-LA-BAN, VS-CONG-THUC-CO.

## Ảnh để chủ quán chốt
Ảnh màn THẬT (máy chủ chạy trong `viec/DOC-BAO-CAO-1/chup.js`, kho thử), trong `viec/DOC-BAO-CAO-1/anh/`:
- `1_o_cai_dat_rieng_390.png` · `1_o_cai_dat_rieng_1024.png` — ô "Cài đặt riêng" dưới PIN chủ quán.
- `2_hoi_pin_390.png` · `2_hoi_pin_1024.png` — bấm "Vào Cài đặt riêng" → hỏi PIN.
- `3_khoa_moi_390.png` — vừa tạo khoá: khoá hiện MỘT lần (trong ảnh đã che chuỗi khoá).
- `4_nhat_ky_loai_du_lieu_390.png` · `4_nhat_ky_loai_du_lieu_1024.png` — nhật ký đọc (2 lần Chi Mai đọc thử) + danh sách loại dữ liệu.

Không tràn ngang ở cả 390 và 1024 px; đóng màn thì thẻ biến mất, vào lại phải gõ PIN.

Bạn thử tay trên điện thoại (3 thao tác):
1. Cài đặt › PIN chủ quán → bấm **Vào Cài đặt riêng** → gõ PIN → thấy thẻ **Kết nối Chi Mai** ("Chưa có khoá").
2. Bấm **Tạo khoá** → gõ PIN → khoá `cmk_…` hiện một lần → bấm **Chép**, dán vào phần cài đặt máy chủ app Chi Mai (không gửi qua chat).
3. Kho › Phát sinh → lý do **Xuất sang Chi Mai** → chọn một nguyên liệu → lưu → tồn giảm; Đối soát › Hao hụt KHÔNG có dòng này.

## Phát hiện
- Người gác chặn `git ls-remote` (GIT-LENH) → chưa rà được nhánh `viec/*` đang mở (LUAT §9.3); bước CSDL dùng số tạm 110 như phiếu cho.
- Đã có 4 bộ đếm lượt trong bộ nhớ làm cùng một việc (`utils/gioiHanDangNhap.js`, `utils/khoaSaoLuuPos.js`, `utils/khoaTramIn.js`, `server/nd/`) — việc này
  thêm bộ thứ 5 nhỏ trong `server/chimai/duong.js`; đề xuất việc sau gom về một hàm (LUAT §9.2).
- `viec/HOC-2b/kiem_neo.py` chỉ canh neo của 6 bộ đột biến; neo trong `viec/<việc khác>/dot_bien.py` mất thì chết im lặng (vd LAM-LAI-1, KHO-2b, SAOLUU-DEM-1).
- Dời biểu thức ra khỏi `routes/reports.js` làm chết neo đột biến của việc cũ (ngoài Phạm vi, không sửa): HOAN-TIEN-2 `BV-SAN-PHAM-DT`, KHOP-TIEN-1
  `VS-BAO-CAO-SO-DON`, NAP-1 `BV-doanh-thu-daily`, SUA-TIEN-1 `BV-P2-LAMTRON`, `VS-P2-LAMTRON-DAU`, `BV-P2-VIME` (chuỗi neo nay ở `server/utils/doanhThuNgay.js`;
  đã grep `viec/*/dot_bien.py`). Đề xuất việc sau trỏ các neo đó sang file mới.
- TIEN-THUA-2 (theo phiếu, đổi `COT_CACH_TRA`): khi gộp, sửa ở `server/utils/doanhThuNgay.js` (không còn ở reports.js) — cửa `/doanh-thu` theo luôn.
- `cong_cu/khop/bang_noi.js` không thêm nơi: cửa `/api/chimai` chỉ đọc, không là nơi ghi tiền / kho mới (lý do đầy đủ ở `ke_hoach.md` mục 5).
- Phiên máy mây mở ở kho NÔNG: 3 bài cũ đọc lịch sử git (BH2, SAOLUUDEM1, NDAPI1) đỏ "bad revision" tới khi `--unshallow` — báo "git lỗi", không phải lỗi mã.
