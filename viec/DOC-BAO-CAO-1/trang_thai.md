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
- Số Báo cáo › Hàng ngày / Sản phẩm: chuỗi SQL không đổi; ca E1, E8 so cửa Chi Mai BẰNG chính các route đó (VS-BAN-NAP, VS-DT-KHONG-LOC).
- Ví = Đối soát (ca E6b + số tay E6c; VS-VI-TIEU-HUY, BV-VI-NGUOI-THAN, VS-VI-NAP-HOAN, VS-VI-NAP-HO-1, BV-NAP-TAY-HO); tồn kho = nhận − tiêu hao (ca E14 + E11;
  VS-TH-SOT-PHA-CHE, VS-TH-PHIEU-HUY, VS-PN-KHONG-LOC). Kênh APP / QUAY / sàn (E1c, E1b; VS-KENH-APP-QUAY).
- Dữ liệu cũ: đơn chưa có hộ = hộ 1 ở /ban, /doanh-thu, /tieu-hao; ngày chỉ có hoàn vẫn ra dòng (ca E15; BV-HO-NULL-*, BV-NGAY-CHI-HOAN).
- `/backup/info`: quản lý không thấy 2 bảng Chi Mai (ca H2c, BV-CHU-XEM). "Đã dùng" kiểm kê tối không tính Chi Mai (ca D3 động, VS-DA-DUNG-TINH-CHI-MAI).
- File sao lưu cũ (không có 2 bảng mới) khôi phục như trước (CHƯA KIỂM bằng ca riêng — bài sao lưu cũ trong `npm test`); 2 bảng mới không khôi phục vào máy
  đang bán (ca H2b + BV-KP-KHOA / BV-KP-NHAT-KY); máy mới không nhận khoá (LUON_BO_SO_TIEN — CHƯA KIỂM bằng ca riêng).
- Bản mẫu `ban_mau_pos/` không đụng (màn Cài đặt riêng không thuộc bản vẽ đã chốt).
- Việc song song (LUAT §9.3): người gác chặn `git ls-remote` — chưa rà được; số bước 110 và tên `/api/chimai` dùng như phiếu cho (Phát hiện).

## Đo (chủ quán Q5)
- Một lần kéo 7 ngày (đủ 7 cửa, trang 1, kho thử 501 nguyên liệu): **46.667 byte** JSON. Một dòng nhật ký đọc ≈ **58 byte**. (Ca H9 của bài thử và dòng `· ĐO:` in số này.)

## Đột biến (`viec/DOC-BAO-CAO-1/dot_bien.py`) — 47/47 BẮT, đối chứng bản sao chưa đột biến 85 đạt · 0 hỏng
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
| `server/utils/nhatKyCaiDat.js` — khoá Chi Mai là bí mật (BI_MAT) | BV-BI-MAT |
| `server/chimai/caiDat.js` — tạo / thu hồi ghi Nhật ký Cài đặt (chup) | BV-NK-CHUP |
| `server/routes/backup.js` — không khôi phục bảng khoá / bảng nhật ký | BV-KP-KHOA, BV-KP-NHAT-KY |
| `server/chimai/duLieu.js` — tiêu ví = đơn hoàn thành (như Đối soát) | VS-VI-TIEU-HUY |
| `server/chimai/duLieu.js` — tiêu hao đủ loại dòng, chỉ phiếu đã duyệt (DA_DUYET) | VS-TH-SOT-PHA-CHE, VS-TH-PHIEU-HUY |
| `server/chimai/duLieu.js` — nhận hàng chỉ phiếu đã duyệt (DA_DUYET) | VS-PN-KHONG-LOC |
| `server/chimai/duLieu.js` — ví: tiêu gồm ví người thân, nạp chỉ topup, hộ của tiền nạp | BV-VI-NGUOI-THAN, VS-VI-NAP-HOAN, VS-VI-NAP-HO-1 |
| `server/chimai/duLieu.js` — kênh APP | VS-KENH-APP-QUAY |
| `server/chimai/duLieu.js` — đơn cũ chưa có hộ = hộ 1 ở TỪNG cửa (bán · hoàn · tiêu ví / tiêu hao / doanh thu) | BV-HO-NULL-BAN, BV-HO-NULL-TIEU-HAO, BV-HO-NULL-DOANH-THU |
| `server/chimai/duLieu.js` — ngày × hộ chỉ có hoàn vẫn ra dòng | BV-NGAY-CHI-HOAN |
| `server/chimai/duLieu.js` — hộ của nạp tay (`t.ho_id`) | BV-NAP-TAY-HO |
| `server/chimai/duLieu.js` — tiêu hao chỉ dòng có nguyên liệu | BV-TH-KHONG-NL |
| `server/routes/backup.js` — chỉ chủ quán thấy 2 bảng ở /backup/info (BANG_CHI_CHU_XEM) | BV-CHU-XEM |
| dòng phiếu Chi Mai là `phat_sinh` (`server/kho/phatSinh.js`) → "đã dùng" kiểm kê tối (`kho/haoHut.js`, không đổi) không tính; đột biến đặt ở haoHut.js | VS-DA-DUNG-TINH-CHI-MAI |

Mọi tên: BV-KHOA, VS-KHOA-THU-HOI, VS-BAM, BV-CHI-MUC, VS-CUA-GHI, BV-404, BV-TRAN, VS-TRAN-LECH-MOT, BV-NHAT-KY, VS-NHAT-KY-IP, VS-LO-KHOA-ID,
VS-TRUONG-THUA, VS-TRANG-CAT, VS-MA-DONG, VS-PIN, BV-CHU-QUAN, BV-SAO-LUU-BAM, BV-SU-CO, BV-CHI-NGUYEN-LIEU, VS-LO-CHI-MAI, BV-HAO-HUT,
VS-DT-KHONG-LOC, VS-BAN-NAP, VS-HOAN-NGAY-BAN, VS-TIEU-HAO-NGAY-TAO, VS-DO-PHA-BO-LA-BAN, VS-CONG-THUC-CO, BV-BI-MAT, BV-NK-CHUP, BV-KP-KHOA,
BV-KP-NHAT-KY, VS-VI-TIEU-HUY, VS-TH-SOT-PHA-CHE, VS-TH-PHIEU-HUY, VS-PN-KHONG-LOC, BV-VI-NGUOI-THAN, VS-VI-NAP-HOAN, VS-VI-NAP-HO-1, VS-KENH-APP-QUAY,
BV-CHU-XEM, VS-DA-DUNG-TINH-CHI-MAI, BV-HO-NULL-BAN, BV-HO-NULL-TIEU-HAO, BV-HO-NULL-DOANH-THU, BV-NGAY-CHI-HOAN, BV-NAP-TAY-HO, BV-TH-KHONG-NL.

## Ảnh để chủ quán chốt
Ảnh màn THẬT (máy chủ chạy trong `viec/DOC-BAO-CAO-1/chup.js`, kho thử), trong `viec/DOC-BAO-CAO-1/anh/`:
- `1_o_cai_dat_rieng_390.png` · `1_o_cai_dat_rieng_1024.png` — ô "Cài đặt riêng" dưới PIN chủ quán.
- `2_hoi_pin_390.png` · `2_hoi_pin_1024.png` — bấm "Vào Cài đặt riêng" → hỏi PIN.
- `3_khoa_moi_390.png` · `3_khoa_moi_1024.png` — vừa tạo khoá: khoá hiện MỘT lần (trong ảnh đã che chuỗi khoá); lần 1024 đã có khoá nên hỏi "Vẫn tạo khoá mới".
- `4_nhat_ky_loai_du_lieu_390.png` · `4_nhat_ky_loai_du_lieu_1024.png` — nhật ký đọc (2 lần Chi Mai đọc thử) + danh sách loại dữ liệu.

Không tràn ngang ở cả 390 và 1024 px; đóng màn thì thẻ biến mất, vào lại phải gõ PIN.

Bạn thử tay trên điện thoại (3 thao tác):
1. Cài đặt › PIN chủ quán → bấm **Vào Cài đặt riêng** → gõ PIN → thấy thẻ **Kết nối Chi Mai** ("Chưa có khoá").
2. Bấm **Tạo khoá** → gõ PIN → khoá `cmk_…` hiện một lần → bấm **Chép**, dán vào phần cài đặt máy chủ app Chi Mai (không gửi qua chat).
3. Kho › Phát sinh → lý do **Xuất sang Chi Mai** → chọn một nguyên liệu → lưu → tồn giảm; Đối soát › Hao hụt KHÔNG có dòng này.

## Soát độc lập (/ra-soat)

### Vòng 1 — báo cáo người soát (nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt: phần lõi (cửa /api/chimai, khoá băm, 401/404/429, danh sách trắng, Xuất sang Chi Mai, /doanh-thu bằng Báo cáo) đúng và có bài thử thật. Bản soát vẫn KHÔNG ĐẠT vì hai lý do. Thứ nhất, ba chỗ vá bảo mật / sao lưu không có ca nào khoá: mình tự cài đột biến vào bản sao trong thư mục nháp thì bài vẫn 77 đạt · 0 hỏng, trong khi trang_thai.md ghi các chỗ này là "có ca / bài canh". Thứ hai, nghiệm thu "tiêu hao khớp báo cáo POS cùng ngày (cùng hàm)" chưa có bằng chứng.

Đã chạy: `node cong_cu/thu_DOCBAOCAO1.js` trên HEAD → 77 đạt · 0 hỏng. `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 260 · FAIL 0 · CẢNH BÁO 2 (chỉ bắt được phần đuôi đầu ra; nội dung 2 cảnh báo xem ở mục CHƯA SOÁT ĐƯỢC).

LỖI TÌM ĐƯỢC:
- server/routes/backup.js:277 (2 bảng Chi Mai trong BANG_KHONG_KHOI_PHUC), server/utils/nhatKyCaiDat.js:19 (`khoa_chi_mai` trong BI_MAT), server/chimai/caiDat.js:15 (`chup: K.chup` — ghi Nhật ký Cài đặt khi tạo / thu hồi khoá) — cả ba KHÔNG có ca khoá. Mình chép server/ + client/src/ + HOP_DONG_CHI_MAI.md ra /tmp/claude-0/s/739937693281/scratchpad/m1, cài cùng lúc 3 đột biến (bỏ `khoa_chi_mai` khỏi BI_MAT; bỏ 2 bảng khỏi BANG_KHONG_KHOI_PHUC; `chup: async () => ({})`), rồi chạy `node cong_cu/thu_DOCBAOCAO1.js --goc <bản sao>` → 77 đạt · 0 hỏng (SỐNG). Nếu BI_MAT mất `khoa_chi_mai` thì băm khoá vào sổ Nhật ký Cài đặt ở dạng đọc được, bài không thấy. dot_bien.py chỉ có BV-SAO-LUU-BAM cho sao lưu. Thuộc K3 (xanh oan) + K1 (trang_thai.md:61,66 ghi "PHẢI GIỮ NGUYÊN (có ca / bài canh) … 2 bảng mới không bao giờ khôi phục" nhưng không có ca; trang_thai.md:44 hứa "tạo / thu hồi khoá ghi Nhật ký Cài đặt" — không ca nào kiểm pos_nhat_ky_cai_dat).
- cong_cu/thu_DOCBAOCAO1.js:439-442 (ca E6) — ke_hoach.md:161 hứa "E6 Σ ví mọi hộ == doiSoat.tongHop(tu,den).vi". Bài chỉ so `nap` với Báo cáo › Hàng ngày; `tieu` chỉ so số tay 40.000, không so với Đối soát. Định nghĩa trong code thì đúng: server/chimai/duLieu.js:91-94 khớp server/utils/doiSoat.js:190-191. Nhưng câu "cùng định nghĩa Đối soát POS" (HOP_DONG_CHI_MAI.md:59-60, duLieu.js:4) không có ca khoá: ai đổi một bên thì không bài nào đỏ. Thuộc K3/K1.
- Nghiệm thu "tiêu hao khớp báo cáo POS cùng ngày (cùng hàm)" (phieu.md:32): server/chimai/duLieu.js:38-50 viết câu SQL riêng, không gọi hàm báo cáo nào. Bài chỉ so số tay (E4/E5/E7, thu_DOCBAOCAO1.js:428-436). Không có ca đối chiếu nào với số POS, ví dụ Σ nhận − Σ tiêu hao = tồn của GET /kho/ton cho từng nguyên liệu. Còn lệch có chủ ý: làm lại xin trước 0 giờ, duyệt sau 0 giờ thì cửa đọc xếp ngày DUYỆT (duLieu.js:39,47), còn Đối soát › Hao hụt xếp ngày XIN (server/kho/lamLai.js:171 `substr(l.luc,1,10)`). Hợp đồng có ghi lệch này (HOP_DONG_CHI_MAI.md:51-52), nhưng nó trái với câu nghiệm thu, và phần chủ quán duyệt không nói gì về ngày của làm lại. Thuộc K1 (thiếu nghiệm thu).
- Ảnh: phieu.md:33 đòi ảnh 390 + 1024. Cảnh "khoá mới" chỉ có `3_khoa_moi_390.png`, thiếu bản 1024. Trong ảnh 390, thông báo nổi che mất nút Chép / Đóng của hộp khoá. Lỗi nhẹ.

NGHI NGỜ:
- server/chimai/caiDat.js:21-27: gửi thiếu PIN vẫn gọi kiemPinChuQuan, nên tốn một lượt thử. server/ho/duong.js:34-40 thì chặn trước bằng 403 CAN_PIN_CHU_QUAN. Bài F1 khoá luôn hành vi tốn lượt này (thiếu PIN → 400 PIN_CHU_QUAN_SAI). Chỉ chủ quán gọi được nên rủi ro thấp; chép theo khuôn nd/khoaSaoLuu.js:16-21 nên chép cả lỗ của nó (K4).
- server/chimai/tinh.js:137-140 + duong.js:46: mỗi trang tính lại toàn bộ rồi cắt. Nếu giữa hai lần gọi trang có một dòng biến mất (đơn huỷ làm mất cả nhóm `ban` / `th`), các dòng sau dịch lên và một dòng ở ranh giới trang bị bỏ sót. Hợp đồng dặn "THAY cả khoảng" nên lần kéo sau sẽ tự sửa. Hiếm; chưa có ca.
- server/chimai/duLieu.js:57-62: GROUP BY dùng `COALESCE(oi.co_ma,'')`, còn `ma` lấy `d.co ?? '-'` từ một dòng bất kỳ trong nhóm. Nếu cùng nhóm có cả co_ma `''` lẫn NULL thì `ma` có thể đổi giữa hai lần kéo. Hiếm.
- client/src/pages/Kho/TheNguyenLieu.jsx:217 hiện nút "Ghi xuất sang chi mai" (toLowerCase làm thường tên riêng). Chỉ là chữ trên nút.
- HOP_DONG_CHI_MAI.md:29 ghi "≈ 60 byte", trang_thai.md:71 và bài đo ra 58. HOP_DONG_CHI_MAI.md:30 ghi "không giá vốn" trong khi /phieu-nhap trả giá nhập POS — ngoại lệ chủ quán đã chốt, nhưng câu chữ nên ghi rõ ngoại lệ.

NGHIỆM THU: 16/18 mục có bằng chứng. Mục thiếu: (1) "tiêu hao khớp báo cáo POS cùng ngày (cùng hàm)" — không ca đối chiếu, không dùng chung hàm, làm lại lệch ngày với Đối soát; (2) ảnh 1024 cho cảnh "khoá mới". Thêm: ca E6 so ví với Đối soát mà ke_hoach.md:161 hứa thì chưa làm.

CHƯA SOÁT ĐƯỢC: chưa chạy dot_bien.py, tu_chay/cong.js chay, ban_mau_pos/chay_thu.sh; chưa xem 2 CẢNH BÁO của --day-du; chưa rà nhánh viec/* song song (git ls-remote bị chặn); chưa thử khôi phục thật một tệp có trang pos_chimai_khoa; chưa thử tay trên điện thoại.

BÀI HỌC:
- KHOÁ: thêm vào thu_DOCBAOCAO1.js (a) ca Nhật ký Cài đặt sau tạo / thu hồi khoá … kèm đột biến bỏ BI_MAT và bỏ chup; (b) ca khôi phục tệp có trang pos_chimai_khoa / pos_chimai_nhat_ky → bị chặn / bỏ, kèm đột biến bỏ khỏi BANG_KHONG_KHOI_PHUC; (c) ca so /vi với doiSoat (vi.nap, vi.chi) và ca Σ nhận − Σ tiêu hao = tồn cho từng nguyên liệu.
- NGUYÊN TẮC (KHUON_LOI K3/K1): mỗi dòng "PHẢI GIỮ NGUYÊN (có ca / bài canh)" trong trang_thai phải ghi TÊN ca + TÊN đột biến. Không chỉ ra được thì chuyển sang CHƯA KIỂM. Mỗi danh sách cấu hình bảo mật được thêm một mục (BI_MAT, BANG_KHONG_KHOI_PHUC, LUON_BO_SO_TIEN, BANG_CHI_CHU_XEM) là một chỗ vá cần đột biến riêng.
- NGUYÊN TẮC (K1): ca nào ke_hoach.md hứa mà bài làm khác đi (E6) thì phải ghi lý do đổi ở trang_thai; câu nghiệm thu nào kế hoạch thay bằng "số tay" thì phải nói rõ là đã thay.
```
(Phần "Trả lời từng mục 1–8" của người soát rút gọn ở đây: K4 / K5 / đường tiền / P1 không thấy lỗi; đơn giản: `/cong-thuc` gọi cả docKhaNang, bộ đếm lượt thứ 5, `hoan.find` trong vòng lặp, chú thích nối nhau ở backup.js:253.)

### Vòng sửa 1 — đã làm
- Ca mới (bài thử `cong_cu/thu_DOCBAOCAO1.js`, 77 → 81 ca; đỏ trên gốc, `bang_chung_do.txt` chạy lại): **A6b** Nhật ký Cài đặt (đúng 3 dòng `khoa_chi_mai`, kiểu
  bi_mat, chỉ "đã đổi / đã xoá", không băm / khoá) · **H2b** khôi phục tệp có trang Khoá / Nhật ký Chi Mai → 400 KHOI_PHUC_TRANG_TIEN_BI_CHAN, hai bảng
  không đổi (mỗi trang một lần gửi) · **E6b** `/vi` mỗi ngày = Đối soát (tiền › ví: nạp · chi); gieo thêm đơn huỷ trả bằng ví để ca nhạy · **E14** Cam · Trà ·
  Đường: Σ nhận − Σ tiêu hao = tồn POS (`/kho/ton`).
- Đột biến mới (34/34 BẮT): BV-BI-MAT, BV-NK-CHUP (A6b) · BV-KP-KHOA, BV-KP-NHAT-KY (H2b) · VS-VI-TIEU-HUY (E6b) · VS-TH-SOT-PHA-CHE, VS-TH-PHIEU-HUY (E14 / E5).
- `server/chimai/duLieu.js`: tiêu hao + nhận hàng dùng CHUNG vị từ kho `DA_DUYET` (cùng vị từ tồn kho dùng — "cùng hàm" của nghiệm thu); hoàn tiền tra bằng Map.
- `HOP_DONG_CHI_MAI.md`: 58 byte; "không giá vốn bán" + ngoại lệ giá nhập POS; thêm hai dòng khớp (ví = Đối soát, tồn = nhận − tiêu hao).
- `client/src/pages/Kho/TheNguyenLieu.jsx`: nút "Ghi xuất sang Chi Mai" (chỉ viết thường chữ đầu; lý do cũ ra y như trước) + dựng lại `client/dist`.
- Ảnh: thêm `3_khoa_moi_1024.png`; kịch bản chụp chờ thông báo nổi tắt rồi mới chụp (không che nút Chép / Đóng); lần 1024 đi qua bước "Vẫn tạo khoá mới".
- `dot_bien.py`: bản sao chép thêm `cong_cu/gia_lap` (Đối soát nạp `../../cong_cu/gia_lap/bat_bien.js` — thiếu thì E6b đỏ ở đối chứng).
- Không sửa (ghi lý do): ngày của làm lại = ngày DUYỆT — chủ quán Q1 chốt "tiêu hao lấy từ phiếu kho đã duyệt", và E14 khoá đúng nghĩa đó (khớp tồn kho);
  khối Hao hụt của Đối soát xếp làm lại theo lúc xin — lệch này ghi rõ trong hợp đồng (Phát hiện). Thiếu PIN tốn một lượt: chép đúng khuôn khoá sao lưu
  (`nd/khoaSaoLuu.js`), chỉ chủ quán gọi được — ghi Phát hiện, không đổi riêng một chỗ. Lệch ranh giới trang khi dữ liệu đổi giữa hai lần gọi: hợp đồng dặn
  THAY cả khoảng ở lần bấm sau. `co_ma` '' lẫn NULL cùng nhóm: dữ liệu quầy ghi NULL cho món không cỡ — ghi CHƯA KIỂM. `/cong-thuc` gọi docKhaNang: chỉ chạy
  khi Chi Mai bấm, dùng lại đúng phép bán hàng — tách hàm là việc sau.

### Vòng 2 — báo cáo người soát (nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt bằng lời thường: phần code của vòng sửa 1 đúng. A6b, H2b, E6b, E14 đều đỏ trên gốc và bắt đúng lỗi của từng đột biến; client/dist khớp src; bài thử trên HEAD 81 đạt · 0 hỏng. Bản soát vẫn KHÔNG ĐẠT vì hai bài học của vòng 1 chưa làm đủ. Mình tự cài 8 đột biến thì 6 cái bài vẫn xanh (1 cái đã được ghi CHƯA KIỂM từ trước), trong đó có 3 chỗ trang_thai.md ghi là "có ca canh". Ngoài ra còn vài câu chữ không khớp code. Không có lỗi code làm sai số tiền. Mọi lỗi đều thuộc loại NHẸ: thiếu ca thử hoặc câu chữ sai. Sửa được trong một vòng.

Đã chạy:
- `node cong_cu/thu_DOCBAOCAO1.js` trên HEAD 986dae49 → 81 đạt · 0 hỏng.
- `dot_bien.py` với BV-BI-MAT, BV-NK-CHUP, BV-KP-KHOA, VS-VI-TIEU-HUY, VS-TH-PHIEU-HUY → đối chứng xanh, 5/5 BẮT. Riêng VS-TH-PHIEU-HUY bị E5 bắt, không phải E14.
- Đột biến riêng của mình: `/tmp/claude-0/s/739937693281/scratchpad/r2/db_r2.py`. Script này dùng lại ban_sao/chay của dot_bien.py, không đụng kho.
- Dựng client ra thư mục nháp: ra đúng `index-BHsAApYw.js` + `index-ya-0_MEh.css`, trùng client/dist.

LỖI TÌM ĐƯỢC:
- Đột biến R5 sống (K3 + K1). Mình bỏ `${DA_DUYET}` trong `/phieu-nhap` (server/chimai/duLieu.js:87, sửa thành `p.loai = 'PN' AND d.loai = 'nhap'`) → bài vẫn 81/0.
  - trang_thai.md:167 ghi vòng sửa 1 cho "tiêu hao + nhận hàng dùng CHUNG vị từ DA_DUYET". trang_thai.md:66 ghi "tồn = nhận − tiêu hao (ca E14, VS-TH-SOT-PHA-CHE, VS-TH-PHIEU-HUY)". Tên ca E14 ở thu_DOCBAOCAO1.js:479 còn hứa "không sót / không thừa phiếu kho nào".
  - Thực tế dữ liệu gieo không có phiếu nhận bị huỷ hay bị sửa, nên vế "nhận" của E14 không bị kiểm. Hai đột biến được nêu tên chỉ đụng vế tiêu hao.
  - Nếu lỗi này lọt lên: sửa một phiếu nhận (huỷ cũ + tạo mới) thì Chi Mai cộng hàng nhận hai lần.
- Đột biến R4 sống (K3 + K1). Mình bỏ `+ COALESCE(o.parent_balance_amount, 0)` trong `/vi` (duLieu.js:95) → bài vẫn xanh.
  - E6b (thu_DOCBAOCAO1.js:451-459) hứa "/vi cùng định nghĩa Đối soát" (trang_thai.md:66, HOP_DONG_CHI_MAI.md:59-60). Nhưng dữ liệu gieo không có đơn trả bằng ví người thân, nên chỉ vế `balance_amount` được kiểm.
  - Vế nạp cũng vậy: đột biến R8 (`type IN ('topup','refund')`) và R3 (`ho` của tiền nạp thành hằng 1, duLieu.js:93) đều sống. Cách gán hộ cho tiền nạp là thứ Chi Mai dùng để bù trừ giữa các hộ, mà chưa có ca nào.
  - Đây đúng là bài học vòng 1 ("E6 phải so với Đối soát"): ca có so rồi, nhưng dữ liệu chưa đi qua đủ các nhánh.
- Đột biến R1 sống (K3). Mình bỏ 2 bảng Chi Mai khỏi `BANG_CHI_CHU_XEM` (server/routes/backup.js:241) → bài vẫn xanh.
  - Bài học vòng 1 nêu rõ: BI_MAT, BANG_KHONG_KHOI_PHUC, LUON_BO_SO_TIEN, BANG_CHI_CHU_XEM, mỗi mục cần đột biến riêng.
  - Vòng sửa 1 làm hai mục đầu. LUON_BO_SO_TIEN được ghi CHƯA KIỂM (trang_thai.md:68; đột biến R2 của mình cũng sống, khớp với lời khai đó). Riêng BANG_CHI_CHU_XEM không có ca, cũng không được ghi CHƯA KIỂM: trang_thai.md:57 chỉ liệt kê nó ở mục "ĐỔI".
- Đột biến R7 sống (K3). Mình cho `KENH` luôn ra 'QUAY' (duLieu.js:53-54) → bài vẫn xanh.
  - Hợp đồng (HOP_DONG_CHI_MAI.md:40) hứa `kenh` = `QUAY` / `APP` / tiền tố sàn, nhưng chưa ca nào có đơn App.
  - Đây là luật phân kênh viết mới, không phải hàm dùng chung, nên càng cần một ca.
- K4 + K1: sửa câu trong hợp đồng mà chưa grep chỗ cùng nghĩa. Vòng sửa 1 đã sửa HOP_DONG_CHI_MAI.md:30 thành "không giá vốn bán + ngoại lệ giá nhập POS". Hai chỗ khác vẫn để câu cũ:
  - server/chimai/duLieu.js:3: "Không trả … giá vốn".
  - client/src/pages/CaiDat/KetNoiChiMai.jsx:83, chữ hiện cho chủ quán: "Không có … hay giá vốn". Ảnh 3_khoa_moi_390.png cho thấy dòng này nằm ngay dưới mục "Phiếu nhận hàng … giá nhập POS", tức là màn hình tự mâu thuẫn.
- K1: tên ca không có thật. trang_thai.md:73 ghi "(Ca H8 của bài thử in số này)", nhưng bài thử không có ca H8. Số đo được in ở dòng `· ĐO:` và ca H9 (thu_DOCBAOCAO1.js:629-635). Ca H8 của kế hoạch (ke_hoach.md:175: cửa Chi Mai được đếm ở `/health` ket_noi) chưa làm. Hiện chỉ có G1 dò tĩnh là `doYeuCau` có được gắn.

NGHI NGỜ:
- D3 chỉ dò tĩnh. Tại thu_DOCBAOCAO1.js:399-401, D3 kiểm loại dòng của phiếu chi_mai rồi dò regex `LOAI_DUNG`. Kế hoạch (ke_hoach.md:157) hứa một ca động: chốt kiểm kê tối SAU phiếu, rồi kiểm ảnh chốt `da_dung` không có 300 g. Chỗ đổi này không được ghi lý do ở trang_thai.
- Xuất sang Chi Mai có thể làm tồn âm. Phiếu "Xuất sang Chi Mai" ghi được quá số tồn: nguyên liệu không có lô thì vẫn ghi phần thiếu (server/kho/phatSinh.js ghiKhoPhatSinh chỉ chặn thành phẩm thiếu lô). Phiếu xuất (PX) thì lúc duyệt bị chặn khi kho không đủ (server/kho/duLieu.js duyetPhieu, nhánh `kiemDuKho`). Chủ quán chốt "như một phiếu xuất bình thường" cho luật lô FIFO; còn chuyện chặn thiếu tồn thì chưa ai nói. Nên ghi Phát hiện để chủ quán chốt, không tự đổi.
- Ngày của làm lại lệch với Đối soát (cửa đọc xếp theo ngày duyệt; Đối soát › Hao hụt xếp theo lúc xin — server/kho/lamLai.js:171). Đã ghi Phát hiện ở trang_thai.md:191-192 và hợp đồng :51-52. Chờ chủ quán.
- Phân trang có thể sót dòng ở ranh giới trang nếu dữ liệu đổi giữa hai lần gọi (tinh.js catTrang); `co_ma` '' lẫn NULL trong cùng nhóm (duLieu.js:62). Giữ như vòng 1: hiếm, hợp đồng dặn THAY cả khoảng.
- Thiếu PIN vẫn tốn một lượt (caiDat.js:21-27, khuôn của khoá sao lưu). Đã ghi Phát hiện.

Trả lời 8 mục:
1. K3. A6b, E6b, E14, H2b đỏ trên gốc (bang_chung_do.txt: 7 đạt · 74 hỏng). Các ca này kiểm hành vi thật (sổ pos_nhat_ky_cai_dat, khôi phục qua HTTP, so với Đối soát, so với /kho/ton), không dò marker. Mình cài 8 đột biến: 1 BẮT (R6, gỡ hộ của làm lại → E7 đỏ), 7 SỐNG. R2 đã khai CHƯA KIỂM; 6 cái còn lại là lỗ thật, liệt kê ở trên.
2. K4. DA_DUYET dùng ở tieuHao (duLieu.js:47) và phieuNhap (:87); tồn kho cũng dùng nó (kho/duLieu.js COT_TON_NL). Mọi loại dòng kho có nguyên liệu đã rà: ban, phat_sinh, xuat, kiem_ke, nhap. Riêng 'chuyen_lo' (kho/loDaDung.js) cộng một bên trừ một bên trong cùng nguyên liệu nên tổng bằng 0, không lệch tồn. BI_MAT: khoá chụp `khoa_chi_mai` (khoa.js:37) nằm trong BI_MAT (nhatKyCaiDat.js:19); giauGiaTri ẩn giá trị; khôi phục bị chặn theo kiểu bi_mat. BANG_KHONG_KHOI_PHUC / LUON_BO / BANG_CHI_CHU_XEM: code đúng (backup.js:241, 276-277, 286-287), lỗ chỉ là thiếu ca như trên. Câu "giá vốn": lỗi K4 như trên.
3. K5. Nút ở TheNguyenLieu.jsx:217: với 5 lý do cũ, chữ ra y như cũ ("Ghi hỏng / đổ vỡ / hết hạn / dùng nội bộ / khác"). Sửa phiếu chi_mai: thanSua (client/src/pages/Kho/suaPhieu.js:29-30) chỉ gửi lo_id cho het_han, nên không vướng chặn DONG_SAI; D1c canh. DA_DUYET loại DH không chặn luồng nào vì cả hai câu đã lọc theo loại phiếu. Khôi phục tệp: tệp toàn bộ vốn đã bị chặn vì có pos_orders; xuất từng bảng chỉ chủ quán làm được. Tệp cũ không có trang Chi Mai nên vẫn khôi phục như trước (backup.js:308 chỉ đòi trang có trong danh sách meta của tệp).
4. K1. Các chỗ lệch đã nêu: trang_thai.md:66, :73; E14 tên ca; duLieu.js:3; KetNoiChiMai.jsx:83. Đã kiểm khớp code: HOP_DONG_CHI_MAI.md:31-32 (`ho: null`), :48, :51; index.js:69-71; caiDat.js:3.
5. Đường tiền. Server không nhận số nào từ client: chỉ đọc tu, den, trang. Số tiền lấy chung biểu thức với Báo cáo (utils/doanhThuNgay.js; reports.js:38 và :195 dùng lại, chuỗi SQL y hệt), E8 và E1 so BẰNG. /vi: chuỗi SQL khớp chữ với doiSoat.js:190-191 nhưng là bản chép công thức, không gọi hàm chung (LUAT §2). Vì vậy độ phủ của E6b càng quan trọng. Tồn: E14 đúng trên dữ liệu gieo.
6. P1. Dựng lại ra thư mục nháp được đúng tên băm như client/dist → dist khớp src.
7. Nghiệm thu. Đếm như dưới.
8. Đơn giản.
   - Bộ đếm lượt thứ 5 (duong.js:15-27) và `/cong-thuc` gọi cả docKhaNang: đã ghi Phát hiện, chấp nhận.
   - tieuHao dùng hai truy vấn con lồng trong mỗi dòng, và kho_lam_lai.phieu_id không có chỉ mục. Ổn ở cỡ quán; nếu chậm thì đo trước.
   - Chú thích nối nhau ở backup.js:241 ("// + DOC-BAO-CAO-1 … // QUYEN-THEM-1 …") vẫn còn.

NGHIỆM THU: 22/24 mục có bằng chứng. Cụ thể:
- Có bằng chứng: đỏ→xanh; 401 thiếu / sai / thu hồi; 200; không cửa ghi; danh sách trắng so BẰNG; không lộ; kéo lại không cộng đôi; Xuất sang Chi Mai trừ kho; không vào hao hụt / giá vốn / báo cáo hao hụt (D2, D3); có loại riêng ở cửa đọc; K5 lý do cũ; số bán khớp Báo cáo; không PIN → không vào; quản lý / nhân viên → 403; ảnh 390 + 1024 (8 tệp); mục "Ảnh để chủ quán chốt"; lô đúng luật phiếu xuất (D1a); đo byte (H9); /doanh-thu BẰNG /reports/daily (E8); hoàn tiền khác ngày bán (E10); hợp đồng + cách kéo 7 ngày; trần 60 · 366 ngày · 500 dòng.
- Mục thiếu (1): "tiêu hao khớp báo cáo POS (cùng hàm)" mới đúng một phần. Máy thay bằng "khớp tồn" (E14), nhưng vế nhận hàng không có ca (R5); ngày làm lại vẫn lệch Đối soát, đang chờ chủ quán.
- Mục thiếu (2): "đột biến tương ứng" chưa đủ: thiếu cho BANG_CHI_CHU_XEM, parent_balance và vế nạp của /vi, kênh APP, vị từ của phiếu nhận.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `npm test -- --day-du`, `tu_chay/cong.js chay`, `ban_mau_pos/chay_thu.sh` (được dặn không chạy bộ đầy đủ song song).
- Chưa rà nhánh `viec/*` đang mở (`git ls-remote` bị chặn).
- Chưa thử khôi phục chế độ sổ tiền (máy trống) với tệp có trang Chi Mai.
- Chưa thử tay trên điện thoại.
- Chưa kiểm được việc chuyển hướng www / không www ở Cloudflare cho máy chủ gọi kèm Authorization.
- Chưa chạy lại đủ 34/34 đột biến của dot_bien.py: chỉ chạy 5 cái của vòng sửa 1.

BÀI HỌC:
- KHOÁ (thêm vào thu_DOCBAOCAO1.js):
  - (a) Gieo một phiếu nhận rồi sửa nó (phiếu cũ thành 'huy') trước E14, kèm đột biến bỏ DA_DUYET ở /phieu-nhap.
  - (b) Gieo một đơn hoàn thành trả bằng ví người thân, một dòng ví 'refund', một lần nạp gắn đơn của hộ 2. Kèm đột biến bỏ parent_balance, nạp tính cả refund, hộ của tiền nạp = 1.
  - (c) Ca /backup/info với quản lý có quyền export_data: không thấy 2 bảng Chi Mai. Kèm đột biến gỡ khỏi BANG_CHI_CHU_XEM.
  - (d) Gieo một đơn App (phiên đã thu + pos_don_app) → `kenh` = 'APP'.
- NGUYÊN TẮC (K3): ca "khớp nguồn khác" (so Đối soát, so tồn) chỉ chứng minh được những nhánh mà dữ liệu gieo đi qua. Mỗi vế của công thức (từng cột cộng, từng vị từ lọc ở CẢ HAI phía) phải có dữ liệu làm vế đó khác 0, và có một đột biến gỡ đúng vế đó.
- NGUYÊN TẮC (K4): sửa một câu trong hợp đồng thì grep câu cùng nghĩa ở chú thích code VÀ ở chữ trên giao diện (rồi dựng lại dist).
- NGUYÊN TẮC (K1): tên ca trích trong trang_thai phải là tên có thật trong bài thử. Phép máy làm được: dò mọi mã ca trích trong trang_thai và đối chiếu với các tên `k('…` trong bài thử.
```

### Vòng sửa 2 — đã làm
- Dữ liệu gieo mới (ngày N2, hộ 2 — không đụng số tay N1 / hộ 1 N2): đơn hoàn thành trả 10.000 ví + 20.000 ví người thân · đơn nạp của hộ 2 + dòng nạp
  50.000 gắn đơn đó · dòng hoàn ví 15.000 (refund) · đơn App (phiên đã thu + đơn App) · phiếu nhận đã SỬA (bản cũ 'huy', 77 g Cam, ngày N1).
- Ca mới (84 ca, đỏ trên gốc — `bang_chung_do.txt` chạy lại 7 đạt · 77 hỏng): **E1c** kênh APP / QUAY tách dòng · **E6c** số tay ví N2 từng hộ (nạp theo hộ của
  đơn nạp, tiêu gồm ví người thân, hoàn ví không là nạp) · **H2c** `/backup/info`: quản lý (export_data) không thấy 2 bảng Chi Mai, chủ quán thấy cả 2 ·
  **D3** thành ca ĐỘNG như kế hoạch: chạy đúng hàm "đã dùng" của kiểm kê tối (`haoHut.choKiemKe`) trên CSDL thử — Cam 0 g dù đã xuất 220 g sang Chi Mai,
  đối chứng Trà 128 g dòng bán (không gọi qua chốt kiểm kê thật vì chốt cần đếm đủ mọi nguyên liệu; hàm được gọi là đúng hàm chốt dùng — kiemKe.js:203).
- Đột biến mới (41/41 BẮT): VS-PN-KHONG-LOC (E11 / E14) · BV-VI-NGUOI-THAN, VS-VI-NAP-HOAN (E6b / E6c) · VS-VI-NAP-HO-1 (E6c) · VS-KENH-APP-QUAY (E1c) ·
  BV-CHU-XEM (H2c) · VS-DA-DUNG-TINH-CHI-MAI (D3).
- Câu "giá vốn" (K4): `server/chimai/duLieu.js:3` và chữ màn hình `KetNoiChiMai.jsx` → "giá vốn bán" + chỉ phiếu nhận có giá nhập; dựng lại `client/dist`; ảnh chụp lại.
- Tên ca: số đo byte in ở ca H9 (và dòng `· ĐO:`), không phải "H8"; ca H8 của kế hoạch (cửa Chi Mai được đếm ở `/health`) KHÔNG làm thành ca động — chỉ G1 dò
  tĩnh `doYeuCau` được gắn → ghi CHƯA KIỂM.
- LUON_BO_SO_TIEN (máy trống, chế độ sổ tiền không nhận khoá Chi Mai) vẫn CHƯA KIỂM bằng ca riêng.
- Không sửa (Phát hiện, chờ chủ quán): Xuất sang Chi Mai ghi được quá tồn như mọi phiếu phát sinh (phiếu xuất PX thì chặn lúc duyệt).

### Vòng 3 — báo cáo người soát (nguyên văn)
```
KHÔNG ĐẠT (mọi lỗi đều NHẸ: thiếu ca thử, code đúng. Theo LUAT §6.5, máy tự làm vòng sửa 4, không cần hỏi chủ quán)

Lời thường: code của vòng sửa 2 đúng. Mình đã chạy lại: bài thử trên HEAD bfd7a047 ra 84 đạt · 0 hỏng. Chạy `dot_bien.py` đủ 41 đột biến: đối chứng 84/0, bắt được cả 41/41 (lần đầu có người soát chạy đủ). client/dist khớp src. Còn lại hai lỗ thử. (1) Hợp đồng hứa "đơn cũ chưa có hộ = hộ 1" và "ngày hoàn có thể chỉ có `hoan`", nhưng không ca nào khoá hai câu này. Ca thứ hai từng được E10 phủ ngầm, rồi mất từ vòng sửa 1 khi gieo thêm đơn o8. (2) Vế `t.ho_id` (hộ của lần nạp tay) chưa có ca. Mình cài 8 đột biến riêng, cả 8 đều SỐNG. Trong đó 5 cái là lỗ thật, 1 cái đã được khai CHƯA KIỂM, 2 cái gần như không đổi hành vi.

Đã chạy (cây làm việc vẫn sạch):
- `node cong_cu/thu_DOCBAOCAO1.js` → 84 đạt · 0 hỏng.
- `python3 viec/DOC-BAO-CAO-1/dot_bien.py` (đủ 41) → ĐỐI CHỨNG 84/0, 41/41 BẮT. Mỗi đột biến bị bắt đúng ca ghi trong mẫu.
- Đột biến riêng: /tmp/claude-0/s/739937693281/scratchpad/r3/db_r3.py (dùng lại ban_sao/chay của dot_bien.py, không đụng kho) → 8/8 SỐNG.
- Dựng client bằng `node node_modules/vite/bin/vite.js build` ra /tmp/claude-0/s/739937693281/scratchpad/r3/dist → index.html và index-DKJk7VqH.js trùng từng byte với client/dist.

LỖI TÌM ĐƯỢC:
- server/chimai/duLieu.js:57-71 (/doanh-thu, dòng 74 thêm dòng cho ngày chỉ có hoàn) + cong_cu/thu_DOCBAOCAO1.js:273. Đột biến Q5 xoá dòng 74 → bài vẫn xanh.
  - HOP_DONG_CHI_MAI.md:57 hứa "ngày hoàn có thể chỉ có `hoan`, các số khác 0".
  - Trước vòng sửa 1, E10 phủ ngầm nhánh này: hàng N2 hộ 1 chỉ có tiền hoàn.
  - Commit 3de2516e (vòng sửa 1) gieo o8 = đơn huỷ ở N2 hộ 1. Đơn huỷ vẫn được đếm trong so_don, nên từ đó hàng N2 hộ 1 luôn có, và E10 xanh oan với đúng vế nó hứa.
  - Đúng khuôn "dữ liệu gieo mới che ca cũ". Nếu lỗi này lọt: tiền hoàn ở ngày một hộ không bán đơn nào sẽ biến mất khỏi /doanh-thu.
  - K3 (+K1: tên ca E10 và câu hợp đồng không còn được khoá). NHẸ (code đúng, thiếu ca; nằm trên số tiền chỉ đọc).
- server/chimai/duLieu.js:16 (`HO = COALESCE(o.ho_id, 1)`, dùng ở /ban, phần hoàn của /doanh-thu, tiêu ví), :41 (hộ của /tieu-hao), :69 (hộ của /doanh-thu).
  - Đột biến Q2 / Q3 / Q4 bỏ COALESCE → 3/3 SỐNG.
  - HOP_DONG_CHI_MAI.md:31 hứa "đơn cũ trước khi có hộ = 1". Không đơn gieo nào có ho_id NULL ở /ban, /doanh-thu, /tieu-hao. Chỉ E6 phủ trường hợp này cho lần nạp.
  - Trên production chắc chắn có đơn trước bước 099 mang ho_id NULL (bước 099 không điền lại; server/routes/orders.js:1155 chỉ điền cho đơn mới), nằm trong khoảng 366 ngày Chi Mai được kéo.
  - Đây là luồng dữ liệu cũ theo K5 nhưng không có ca "phải KHÔNG đổi". K3/K5. NHẸ.
- server/chimai/duLieu.js:93 (/vi: hộ của tiền nạp = `COALESCE(hộ đơn, t.ho_id, 1)`). Đột biến Q1 bỏ vế `t.ho_id` → SỐNG.
  - t.ho_id được ghi thật cho lần nạp tay không gắn đơn (server/routes/wallets.js:143-145; nang_cap/099_ho_kinh_doanh.js:5-6).
  - VS-VI-NAP-HO-1 thay CẢ biểu thức bằng 1, nên chỉ khoá vế hộ của đơn.
  - trang_thai.md:66 và :110 ghi "hộ của tiền nạp" có ca + đột biến canh — mới đúng một nửa.
  - Chưa làm đủ nguyên tắc vòng 2 "mỗi vế công thức có dữ liệu khác 0 + một đột biến gỡ đúng vế đó". K3/K1. NHẸ.
- server/chimai/duLieu.js:47 (`d.nguyen_lieu_id IS NOT NULL` ở /tieu-hao). Đột biến Q6 bỏ vế này → SỐNG.
  - Dữ liệu gieo không có dòng phát sinh / bán của thành phẩm, nên dòng `ma_nl: null` lọt ra mà không ca nào thấy: B1 chỉ đếm trường, E14 lọc theo từng ma_nl.
  - K3. NHẸ.

NGHI NGỜ:
- Đột biến Q7 (bỏ `pt.trang_thai = 'da_thu'` trong KENH, duLieu.js:54) SỐNG. Có thể không đổi hành vi: 'da_thu' là trạng thái cuối (server/utils/giuCho.js:208), và các chỗ khác nhận đơn App không đòi trạng thái này (utils/lichSuVi.js:41, utils/hangDoiIn.js:156). Không tính là lỗi. Nhưng KENH là luật phân kênh viết thêm một bản, không gọi hàm chung (LUAT §2) — đáng ghi Phát hiện.
- Đột biến Q8 (bỏ pos_chimai_khoa khỏi LUON_BO_SO_TIEN) SỐNG — khớp lời khai CHƯA KIỂM ở trang_thai.md:70 và :274. Không tính lỗi mới.
- Ảnh 4_nhat_ky_loai_du_lieu_390.png: bảng nhật ký bị cắt cột "Máy (IP)" (chỉ thấy "12…"), phải vuốt ngang trong khung `overflowX: auto` (KetNoiChiMai.jsx:64). Trang không tràn ngang, nên câu "Không tràn ngang" ở trang_thai.md:128 vẫn đúng chữ. Nhưng ở 390 px chủ quán không thấy IP nếu không vuốt. NHẸ (giao diện); đã ghi để chủ quán chốt khi xem ảnh.
- Các điểm đã nêu ở vòng 1–2 vẫn còn, máy đã ghi Phát hiện: làm lại lệch ngày với Đối soát; Xuất sang Chi Mai ghi được quá tồn; thiếu PIN vẫn tốn một lượt; ranh giới trang khi dữ liệu đổi giữa hai lần gọi; co_ma '' lẫn NULL; /vi chép công thức Đối soát.

Trả lời 8 mục:
1. K3.
   - E1c, E6c, H2c, D3 đều đỏ trên gốc (bang_chung_do.txt: 7 đạt · 77 hỏng · 84 ca). Bài thử commit cuối là 26830b48, khớp tiêu đề bằng chứng.
   - E1c (thu_DOCBAOCAO1.js:436-439), E6c (:482-484), H2c (:650-653) kiểm hành vi qua HTTP, không dò dấu.
   - D3 (:412-419) gọi đúng haoHut.choKiemKe — chính hàm mà server/kho/kiemKe.js:203 gọi lúc chốt. Đỏ trên gốc vì chưa có dòng chi_mai. Đột biến VS-DA-DUNG-TINH-CHI-MAI bắt được.
   - Dữ liệu gieo vòng sửa 2 toàn ở N2 hộ 2: không đổi số tay E9 (N1), E10 (N2 hộ 1), E1 / E1b (N1). Nhưng o8 của vòng sửa 1 đã che vế "ngày chỉ có hoàn" của E10 (lỗi 1).
   - 8 đột biến riêng: 8 SỐNG (Q1–Q6 là lỗ thật, Q7 gần như không đổi hành vi, Q8 đã khai CHƯA KIỂM).
2. K4.
   - Câu "giá vốn": HOP_DONG_CHI_MAI.md:30, duLieu.js:3, KetNoiChiMai.jsx:83, tinh.js:14 khớp nhau; dist đã dựng lại; ảnh 390 cho thấy chữ mới.
   - Danh sách sao lưu: BACKUP_TABLES (backup.js:221-223), BANG_CHI_CHU_XEM (:241, chỉ dùng ở /info :384), BANG_KHONG_KHOI_PHUC (:277), LUON_BO_SO_TIEN (:286-287). /export-all (:457) và /export/:table (:526) chỉ chủ quán, nên không có đường lộ song song.
   - DA_DUYET (kho/duLieu.js:109) có ở cả /tieu-hao (:47) và /phieu-nhap (:87).
   - ghiKhoPhatSinh đổi chữ ký: cả 2 chỗ gọi đều truyền `luc` (kho/duLieu.js:277, phatSinh.js:129).
   - Dòng chuyen_lo cộng-trừ trong cùng nguyên liệu nên tổng bằng 0 (kho/tinh.js:121-130).
   - Các vế còn hở của /vi, /ban, /doanh-thu, /tieu-hao: xem phần lỗi.
3. K5. Không thấy luồng hợp lệ nào bị chặn oan:
   - nhãn nút ở TheNguyenLieu.jsx:217 với 5 lý do cũ ra như cũ;
   - D2b, D5, D6 xanh;
   - chuỗi SQL ở reports.js y hệt (COT_TONG_DON / DK_TONG_DON / DK_DONG_BAN so với bản cũ trong diff);
   - index.js chỉ thêm dòng (thu_NDAPI1 A2 = 41).
   - Lỗ K5 duy nhất là ca dữ liệu cũ ho_id NULL (lỗi 2).
4. K1.
   - Mọi mã ca trích trong trang_thai.md đều có thật trong bài thử: D2b, D5, D6, E1, E8, E6b, E6c, E14, E11, E1c, E1b, H2c, D3, H2b, H9, A6b. Riêng "H8" ở :42 thuộc phần mô tả kế hoạch, và :272 đã ghi rõ không làm.
   - kiemKe.js:203 được trích đúng.
   - Câu lệch: trang_thai.md:66 và :110 ("hộ của tiền nạp" — thiếu vế t.ho_id); HOP_DONG_CHI_MAI.md:31 và :57 hứa mà không ca khoá; tên ca E10 không còn chứng minh được "ngày chỉ có hoàn".
5. Đường tiền.
   - Máy chủ không nhận số nào từ client (duong.js:39-46 chỉ đọc tu, den, trang).
   - Số tiền: /ban và /doanh-thu dùng chung biểu thức Báo cáo (utils/doanhThuNgay.js; reports.js:25, :38, :195); E1, E8 so BẰNG.
   - /vi khớp chữ với doiSoat.js:190-191; E6b so BẰNG.
   - Tồn: E14 đúng.
   - Không thấy số nào bị sai trên dữ liệu gieo. Lỗ chỉ là dữ liệu cũ và ngày chỉ có hoàn chưa được thử.
6. P1. Dựng lại ra thư mục nháp thì trùng từng byte với client/dist (index-DKJk7VqH.js); src sửa lần cuối ở 3cb76931, dist dựng lại ở 616e505d.
7. Nghiệm thu: đếm dưới đây.
8. Đơn giản.
   - Không có gì mới.
   - Chú thích nối nhau ở backup.js:241 ("// + DOC-BAO-CAO-1 … // QUYEN-THEM-1 …") vẫn còn.
   - Bộ đếm lượt thứ 5 và luật KENH riêng đã / nên ghi Phát hiện.

NGHIỆM THU: 29/30 mục có bằng chứng.
- Có bằng chứng:
  - Đỏ→xanh; 401 khi thiếu / sai / thu hồi khoá (A1–A7); 200 (A8); không cửa ghi (A9, A9b).
  - Danh sách trắng so BẰNG (B1, B1a, F5); không lộ (B2); kéo lại không cộng đôi (C1, C3).
  - Xuất sang Chi Mai: trừ kho (D1); không vào hao hụt / "đã dùng" (D2 + BV-HAO-HUT, D3); có loại riêng ở cửa đọc (D4, D4b); lý do cũ như cũ (D2b, D5, D6).
  - Số bán khớp Báo cáo (E1, E8); không PIN thì không vào (F1); quản lý / nhân viên 403 (F3).
  - Ảnh: 8 tệp 390 + 1024; mục "## Ảnh để chủ quán chốt".
  - Q1 hộ null (D4, E5) + chỉ phiếu đã duyệt (E5, D1b, E14); Q2 lô như phiếu xuất (D1a, VS-LO-CHI-MAI); Q3 duyệt (D1b); Q4 hao_hut (E5, E7).
  - Q5 trần 60 / 366 ngày / 500 dòng (H3, H3b, C4, C2, C2a) + đo byte (H9, dòng ĐO) + cách kéo 7 ngày trong hợp đồng.
  - Q7 /doanh-thu BẰNG /reports/daily (E8, E9) + dùng chung biểu thức + Phát hiện TIEN-THUA-2; hoàn ở ngày khác ngày bán (E10).
  - Hợp đồng (B1a); bước 110 chỉ thêm (H7); khoá băm, hiện một lần (H1, A0, B3); nhật ký (H4); không cửa ghi.
- Mục thiếu: "tiêu hao khớp báo cáo POS cùng ngày (cùng hàm)". Vẫn chỉ đạt một phần: thay bằng "khớp tồn" (E14) vì POS không có báo cáo tiêu hao nào (grep "tiêu hao" chỉ ra KetNoiChiMai.jsx); ngày làm lại lệch Đối soát, chờ chủ quán.
- Thêm (không tính là mục riêng): "đột biến tương ứng" còn thiếu cho vế NULL→hộ 1, vế t.ho_id, ngày chỉ có hoàn.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `npm test -- --day-du` (được dặn không chạy), `node tu_chay/cong.js chay`, `bash ban_mau_pos/chay_thu.sh`.
- Chưa rà các nhánh viec/* đang mở (người gác chặn git ls-remote).
- Chưa thử khôi phục chế độ sổ tiền (máy trống) với tệp có trang Chi Mai.
- Chưa thử tay trên điện thoại.
- Chưa kiểm chuyển hướng www / không www trên Cloudflare cho máy chủ Chi Mai gọi kèm Authorization.
- Không dựng lại được bằng `npx` (người gác chặn); đã dựng bằng `node node_modules/vite/bin/vite.js` mà không đặt NODE_ENV — kết quả vẫn trùng từng byte với dist.

BÀI HỌC (đầu vào bước 11):
- KHOÁ (vòng sửa 4, cùng thu_DOCBAOCAO1.js + dot_bien.py):
  - (a) Gieo một đơn ho_id NULL có món bán, phiếu bán kho và tiền hoàn; ca số tay: /ban, /doanh-thu, /tieu-hao đều ra hộ 1. Kèm đột biến bỏ COALESCE ở duLieu.js:16, :41, :69 (mỗi chỗ một đột biến).
  - (b) Gieo một lần hoàn vào ngày × hộ KHÔNG có đơn nào (hoặc dời o8 sang hộ / ngày khác); ca: hàng `dt:` chỉ có `hoan`. Kèm đột biến xoá duLieu.js:74.
  - (c) Gieo một lần nạp tay của hộ 2 (order_id NULL, ho_id 2); ca E6c mở rộng. Kèm đột biến bỏ vế `t.ho_id`.
  - (d) Gieo một dòng phát sinh thành phẩm; ca /tieu-hao không có ma_nl null. Kèm đột biến bỏ `d.nguyen_lieu_id IS NOT NULL`.
- NGUYÊN TẮC (K3): thêm dữ liệu gieo cho ca mới thì chạy lại đột biến "gỡ vế" của MỌI ca cũ đọc cùng ngày × hộ đó. Dữ liệu mới có thể làm nhánh cũ luôn đúng: o8 đã che "ngày chỉ có hoàn" của E10.
- NGUYÊN TẮC (K3/K5): mỗi câu hợp đồng về dữ liệu cũ ("đơn cũ = hộ 1", "ngày chỉ có hoàn") là một luồng "phải KHÔNG đổi" — cần một ca + một đột biến ở TỪNG cửa dùng câu đó, không chỉ một cửa.
- NGUYÊN TẮC (K3): đột biến "thay cả biểu thức bằng hằng" chỉ khoá vế bị ảnh hưởng trên dữ liệu gieo. COALESCE nhiều vế cần một đột biến gỡ TỪNG vế.
```

### Vòng sửa 4 — chat soát thay (LUAT §6.5: hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ — không đụng tiền / ví / điểm, không lộ thông tin, không ngoài Phạm vi)
Chỉ đúng các lỗi lần soát 3 nêu, + ca thử + đột biến; không gọi agent soát nữa.
- Dữ liệu gieo ngày N3 (03.12): đơn CŨ chưa có hộ (ho_id NULL, trạng thái hoàn tiền) có món + phiếu bán kho (Đường 15 g) + hoàn 30.000 · hộ 2 ngày N3 không đơn
  nào, chỉ có hoàn 20.000 (của đơn N2) · phiếu hỏng THÀNH PHẨM (dòng không nguyên liệu). Ngày N2: nạp tay hộ 2 không gắn đơn (`ho_id` 2) 20.000.
- Ca mới **E15** (lỗi 1, 2, 4): đơn chưa có hộ → hộ 1 ở /ban, /doanh-thu, /tieu-hao; dòng `dt:N3:2` chỉ có hoàn; không dòng tiêu hao nguyên liệu trống. **E6c** nạp hộ 2
  = 70.000 (lỗi 3). E8 (so Báo cáo › Hàng ngày) và E14 (khớp tồn) mở tới N3. Bài thử 85 ca; gốc 7 đạt · 78 hỏng (`bang_chung_do.txt` chạy lại); đã vá 85 đạt · 0 hỏng.
- Đột biến mới, MỖI VẾ một cái (47/47 BẮT, đối chứng 85/0): BV-HO-NULL-BAN (duLieu.js HO), BV-HO-NULL-TIEU-HAO, BV-HO-NULL-DOANH-THU, BV-NGAY-CHI-HOAN (E8 / E15),
  BV-NAP-TAY-HO (E6c), BV-TH-KHONG-NL (E15).
- Nghi ngờ của lần soát 3 → Phát hiện (không sửa): luật KENH viết một bản riêng (không có hàm chung để gọi); bảng nhật ký 390 px phải vuốt ngang mới thấy cột IP
  (ghi vào mục Ảnh để chủ quán chốt).

SOÁT LẦN CUỐI: chat soát thay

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
- `cong_cu/thu_CHONGTRUNG1.js` X12 đỏ một lần trong `npm test` (lần 2), chạy riêng 2 lần xanh: phép dò chuỗi PIN `2468` trong bảng mã chống trùng có cột
  băm hex ngẫu nhiên — băm tình cờ chứa "2468" (~3 % một lần chạy). Nhánh này không đụng đường chống trùng. Bài thử ngẫu nhiên (K3), ngoài Phạm vi.
- Làm lại: cửa đọc xếp theo ngày DUYỆT (phiếu kho, khớp tồn — ca E14), khối Hao hụt của Đối soát xếp theo lúc XIN (`kho/lamLai.js` doiSoat) → làm lại
  xin trước 0 giờ, duyệt sau 0 giờ lệch một ngày giữa hai nơi; hợp đồng ghi rõ. Cần chủ quán chốt nếu muốn hai nơi cùng một ngày.
- Thiếu PIN vẫn tốn một lượt PIN (khuôn `nd/khoaSaoLuu.js` có sẵn, nay thêm Cài đặt riêng); `ho/duong.js` chặn trước bằng 403 — đề xuất gom một cách.
- Xuất sang Chi Mai (như mọi phiếu phát sinh) ghi được quá số tồn: nguyên liệu không còn lô vẫn ghi phần thiếu (`kho/phatSinh.js` chỉ chặn thành phẩm thiếu lô);
  phiếu xuất PX thì bị chặn lúc duyệt khi kho không đủ. Chủ quán chốt "như phiếu xuất" cho luật lô — chuyện chặn thiếu tồn chưa chốt. Không tự đổi.
- `/vi` chép công thức Đối soát (doiSoat.js vi.nap / vi.chi) thay vì gọi hàm chung — Đối soát trả tổng một kỳ, cửa đọc cần theo ngày × hộ. Ca E6b + E6c
  + 4 đột biến khoá hai bên khớp; gom một hàm chung là việc sau (LUAT §2).
- Luật kênh của cửa đọc (`chimai/duLieu.js` KENH: sàn → tiền tố, phiên đã thu + đơn App → APP, còn lại QUAY) là một bản viết riêng — POS chưa có hàm chung
  "kênh của đơn" để gọi. Ca E1b / E1c khoá. Gom hàm chung khi có chỗ thứ hai cần (LUAT §2).
- Ảnh `4_nhat_ky_loai_du_lieu_390.png`: bảng nhật ký đọc ở 390 px phải vuốt ngang trong khung mới thấy cột "Máy (IP)" (trang không tràn). Chủ quán xem ảnh chốt.

## Soát bảo mật
`/soat-bao-mat` (bước 8b, phiếu ghi `có`) — một subagent độc lập chỉ đọc, soát diff `194ef5d6^..HEAD` (trừ `client/dist`, ảnh). Lỗ hổng trước lọc: **0** · sau lọc: **0**
(bước 2 không tìm được lỗ hổng nào nên không cần bước 3 lọc báo nhầm; mục duy nhất người soát tự xét là 3/10, dưới ngưỡng 8, người soát tự gạt). Báo cáo nguyên văn:

```
Mình đã soát toàn bộ diff của nhánh `viec/DOC-BAO-CAO-1` (từ `194ef5d6^` tới HEAD, trừ `client/dist` và ảnh) và **không tìm thấy lỗ hổng nào** đạt mức tin cậy cần báo (từ 8/10 trở lên). Chỉ đọc: không sửa file, không commit.

# Không tìm thấy lỗ hổng nào

## Những gì đã kiểm (đọc diff, các dòng dưới đây đọc trong lượt này)

**Cửa chỉ đọc `/api/chimai/*`** (`server/chimai/duong.js`, gắn ở `server/index.js:70-71`)
- **Thứ tự:** cửa gắn trước cors chung, trước `express.json` và trước bộ ghi log yêu cầu. Bộ xử lý của router luôn tự trả lời, nên yêu cầu không lọt xuống các route `/api/pos` phía sau. Không có tiêu đề CORS, nên trình duyệt (qua bước hỏi trước của `Authorization`) không gọi được.
- **Chỉ đọc:** chỉ nhận GET và chỉ đúng các cửa trong `tinh.CUA`. Mọi thứ khác trả 404, nên không có cửa ghi.
- **Khoá:**
  - Khoá sinh từ `crypto.randomBytes(32)` (256 bit), CSDL chỉ giữ băm SHA-256 (`khoa.js:461-464`).
  - So khoá bằng `timingSafeEqual` trên hai chuỗi băm cùng độ dài; nếu chưa có khoá thì so với băm giả (`khoa.js:478-484`). Phải đúng tiền tố `cmk_` và khoá còn đang dùng.
  - Chỉ mục duy nhất một phần (`110_chi_mai.js:16`) giữ tối đa một khoá đang dùng.
  - Thu hồi có hiệu lực ngay, vì mỗi yêu cầu đều đọc dòng có `thu_hoi_luc IS NULL`.
- **SQL:** mọi câu trong `duLieu.js` đều truyền tham số. Phần ghép chuỗi chỉ là hằng (`SQL_DO_PHA_BO`, `DA_DUYET`, `DK_*`, `NHAT_KY_HIEN`). `tu`/`den` đi qua `khoangNgay` (`kho/haoHut.js:131-139`, kiểm mẫu ngày, ngày có thật, tối đa 366 ngày). `trang` đi qua `docTrang` (mẫu chặt; tham số mảng ra chuỗi "1,2" nên trượt mẫu và bị từ chối).
- **Lộ dữ liệu:** `theoTruong` lọc theo danh sách trắng các trường. Không có SĐT, tên khách hay từng đơn. Giá nhập ở `/phieu-nhap` và công thức món là phần chủ quán đã chốt cho trả ra.
- **Log:** không ghi khoá hay tiêu đề `Authorization`. Lúc lỗi chỉ log `req.path` và `e.message`.
- **IP trong nhật ký** lấy từ `ipKhach` (`utils/ipKhach.js`). Nếu không có `CF-Connecting-IP` thì `True-Client-IP` có thể bị giả, nhưng đó chỉ là giả mạo log (thuộc loại trừ). Trần lượt cũng thuộc loại trừ, và khoá 256 bit thì không dò được.

**Màn "Cài đặt riêng" `/api/pos/cai-dat-rieng`** (`server/chimai/caiDat.js`)
- `router.use(authenticate, role === 'owner')` chạy trước mọi đường. Quản lý / nhân viên bị 403 trước khi kiểm PIN, nên không tốn lượt PIN của quán.
- Cả ba đường `/vao`, `/chimai/khoa`, `/chimai/khoa/thu-hoi` đều qua `kiemPinChuQuan` (`utils/pinChuQuan.js`). Hàm này giữ chỗ lượt thử bằng một câu ghi trước khi so bcrypt; sai 5 lần thì khoá 15 phút, gửi dồn cùng lúc cũng không vượt được. Vậy PIN ngắn ở đây đã có giới hạn số lần sai.
- Câu trả lời `/vao` không có băm (`trangThai` chỉ chọn `tao_luc`, `tao_boi`). Khoá thật chỉ trả một lần, trong câu trả lời tạo khoá.
- Nhật ký Cài đặt chụp băm dưới tên `khoa_chi_mai`, đã thêm vào `BI_MAT` (`nhatKyCaiDat.js:19`), nên sổ chỉ ghi "đã đổi" / "đã xoá". Cửa này không có trong `KHOI_PHUC_DUOC` hay `yeuCauKhoiPhuc`, và `khoiPhucDuoc` cũng loại kiểu `bi_mat`, nên không thể dùng nút khôi phục để làm sống lại khoá cũ.

**Sao lưu / khôi phục** (`server/routes/backup.js`)
- `pos_chimai_khoa` xuất ra có bỏ cột `ma_bam`.
- Cả hai bảng nằm trong `BANG_KHONG_KHOI_PHUC`, nên tệp cũ không làm sống lại khoá đã thu hồi.
- `pos_chimai_khoa` nằm trong `LUON_BO_SO_TIEN`.
- `/backup/info` ẩn hai bảng với người không phải chủ quán, theo đúng tiền lệ `pos_quyen_them_nk`.

**Kho, lý do "Xuất sang Chi Mai"** (`server/kho/phatSinh.js`, `tinh.js`, `duLieu.js`, `lamLai.js`)
- Lý do mới đi chung đường duyệt với các lý do cũ: `tuDuyet = ep || (!vuot && (quanLy || XUAT_KHONG_DUYET))` (`phatSinh.js:122`). Không có đường tắt bỏ qua duyệt. Hạn mức chỉ áp cho `noi_bo`, như các lý do khác.
- Chỉ nhận nguyên liệu (`phatSinh.js:115`). Lô dùng chung luật với phiếu xuất (`loNguyenLieuXuat`). Đối soát Hao hụt loại `chi_mai` bằng tham số.

**Báo cáo** (`server/routes/reports.js`, `server/utils/doanhThuNgay.js`)
- Chỉ dời biểu thức SQL sang một chỗ dùng chung, toàn hằng, không có đầu vào người dùng. Route vẫn giữ `authenticate` + `checkPermission('view_reports')`.

**Giao diện** (`CaiDatRieng.jsx`, `KetNoiChiMai.jsx`, `PinChuQuan.jsx`)
- React, không dùng `dangerouslySetInnerHTML`. Khoá chỉ giữ trong state của màn, không lưu vào trình duyệt.

## Đã xét và gạt bỏ (dưới mức tin cậy cần báo)
- Người có quyền `export_data` (không phải chủ quán) xuất được tệp toàn bộ gồm nhật ký đọc Chi Mai (giờ, cửa, IP máy chủ Chi Mai), vì `BANG_CHI_CHU_XEM` chỉ ẩn ở `/backup/info`. Đây là cùng khuôn có sẵn với `pos_quyen_them_nk`, không chứa băm hay khoá, và IP của máy chủ đối tác không phải dữ liệu cá nhân của khách. Điểm tin cậy 3/10, không báo.

## Chưa kiểm
- Không chạy máy chủ hay bài thử nào. Kết luận dựa trên đọc code theo yêu cầu.
- Bộ gác chặn `node -e`, nên mình không đo thực tế xem Express có phân biệt hoa thường với `req.path` của router hay không. Dù sao danh sách trắng `T.CUA.find` so bằng tuyệt đối, nên đường lạ chỉ ra 404.
```
(Ghi chú phiên chính, đọc lại code: tiền đề của mục "đã gạt bỏ" không đúng — `routes/backup.js` `router.get('/export-all'` và `router.get('/export/:table'`
đều trả 403 khi `req.user.role !== 'owner'`, nên người có `export_data` KHÔNG xuất được tệp; họ chỉ xem `/backup/info`, nơi 2 bảng bị ẩn (ca H2c). Kết luận không đổi.)

SOÁT BẢO MẬT: ĐẠT

## Báo cáo 7 mục
```
VIỆC:        DOC-BAO-CAO-1 — cửa chỉ đọc cho Chi Mai (/api/chimai/*), lý do kho "Xuất sang Chi Mai", màn Cài đặt riêng (+ hợp đồng HOP_DONG_CHI_MAI.md)
ĐÃ SỬA:      server/chimai/duong.js — cửa GET chỉ đọc 8 cửa, khoá Bearer cmk_, trần 60/phút/IP, 366 ngày, 500 dòng/trang, nhật ký mỗi lần đọc
             server/chimai/khoa.js — sinh khoá 256 bit, lưu băm SHA-256, so timingSafeEqual, thu hồi; server/chimai/tinh.js — danh sách trắng trường, cắt trang
             server/chimai/duLieu.js — 7 câu đọc (nguyen-lieu, cong-thuc, tieu-hao, ban, doanh-thu, phieu-nhap, vi), dùng chung DA_DUYET / doanhThuNgay / hằng kho
             server/chimai/caiDat.js — /api/pos/cai-dat-rieng (chỉ chủ quán + PIN mỗi lần), ghi Nhật ký Cài đặt khi tạo / thu hồi
             server/nang_cap/110_chi_mai.js — 2 bảng + chỉ mục một phần (tối đa 1 khoá đang dùng); server/index.js +4 dòng (gắn cửa trước cors)
             server/kho/tinh.js (SU_CO_CHI_MAI) · phatSinh.js (chỉ nguyên liệu, lô theo loNguyenLieuXuat) · duLieu.js (loNguyenLieuXuat tách từ ghiKho, y câu cũ)
             · lamLai.js (Hao hụt loại chi_mai; SQL_DO_PHA_BO) · banHang.js (SU_CO_BAN dùng chung)
             server/utils/doanhThuNgay.js + routes/reports.js — biểu thức Báo cáo dời sang hàm chung, chuỗi SQL y hệt
             server/routes/backup.js — 2 bảng vào BACKUP_TABLES (bỏ ma_bam), BANG_CHI_CHU_XEM, BANG_KHONG_KHOI_PHUC, LUON_BO_SO_TIEN
             server/utils/nhatKyCaiDat.js — khoa_chi_mai vào BI_MAT
             client/src/pages/CaiDat/{PinChuQuan,CaiDatRieng,KetNoiChiMai}.jsx, Kho/{chung.js,TheNguyenLieu.jsx} + client/dist dựng lại
             Code chạy thật: +555 / −51 dòng (21 file) — dưới ngân sách ~700. Bài thử + hợp đồng + đăng ký bộ kiểm: +795 dòng.
BÀI THỬ:     cong_cu/thu_DOCBAOCAO1.js (85 ca) trên gốc a7c24d19 → ĐỎ 7 đạt · 78 hỏng (7 ca K5 "phải KHÔNG đổi" + G5); sau vá → XANH 85 đạt · 0 hỏng.
             cong_cu/thu_NDAPI1.js (bài cũ sửa thường: A2 37 → 41) trên gốc → ĐỎ ở A2 (89/1); sau vá 90/0. Bằng chứng + SỐ CA: bang_chung_do.txt.
             Đột biến dot_bien.py: 47/47 BẮT, đối chứng 85/0. npm test -- --day-du: PASS 260 · FAIL 0 · CẢNH BÁO 2 (lần cuối: xem dòng dưới mục Bài học).
ĐÃ RÀ K4:    grep "SU_CO_CHI_MAI|ghiKhoPhatSinh(|loNguyenLieuXuat(" server/ → 11 chỗ (phatSinh 4, lamLai 1, duLieu 2, tinh 3, chimai 1) — cả 2 chỗ gọi
             ghiKhoPhatSinh truyền luc; grep "COT_TONG_DON|DK_TONG_DON|DK_DONG_BAN|COT_CACH_TRA" routes/reports.js → 4 chỗ, đều gọi hàm chung (E1, E8 so BẰNG);
             grep "DA_DUYET|COALESCE(ho_id, 1)|giá vốn" chimai/duLieu.js → 7 chỗ, mỗi vế có ca + đột biến riêng (bảng Đột biến); câu "giá vốn" khớp ở hợp đồng,
             chú thích, chữ màn hình. Danh sách cấu hình bảo mật: BI_MAT (A6b), BANG_KHONG_KHOI_PHUC (H2b), BANG_CHI_CHU_XEM (H2c), LUON_BO_SO_TIEN (CHƯA KIỂM).
             Vùng ảnh hưởng (mục "Ảnh hưởng"): ĐỔI / PHẢI GIỮ NGUYÊN, mỗi dòng giữ nguyên ghi tên ca + đột biến; /api/kh, /api/nd, đường tạo đơn / tiền / ví / điểm,
             luật lô phiếu xuất, 5 lý do phát sinh cũ, số Báo cáo — KHÔNG đổi.
CHƯA KIỂM:   - Thử tay trên điện thoại (3 thao tác ở mục "Ảnh để chủ quán chốt"); máy chủ Chi Mai thật gọi qua Cloudflare (IP thật, chuyển hướng www có giữ
               Authorization không) — chưa có Chi Mai thật, chưa chạy trên Render / Turso.
             - LUON_BO_SO_TIEN (máy trống, chế độ sổ tiền không nhận khoá Chi Mai) và "file sao lưu cũ khôi phục như trước" — không có ca riêng.
             - Ca H8 của kế hoạch (cửa Chi Mai được đếm ở /health) — chỉ dò tĩnh (G1), không ca động.
             - Nghiệm thu "tiêu hao khớp báo cáo POS cùng ngày (cùng hàm)": POS KHÔNG có báo cáo tiêu hao → thay bằng E14 (Σ nhận − Σ tiêu hao = tồn, cùng vị từ
               DA_DUYET) + số tay E4/E5/E7. Làm lại xếp ngày DUYỆT ở cửa đọc, Đối soát › Hao hụt xếp ngày XIN → lệch một ngày khi qua 0 giờ (Phát hiện, chờ chủ quán).
             - Việc song song (LUAT §9.3): người gác chặn git ls-remote — không rà được nhánh viec/* đang mở (số bước 110, tên /api/chimai).
             - Ranh giới trang khi dữ liệu đổi giữa hai lần gọi; co_ma '' lẫn NULL cùng nhóm — không ca.
             - thu_CHONGTRUNG1 X12 đỏ thất thường 1 lần (ngoài Phạm vi, Phát hiện).
GIT:         (xem dòng `git log --oneline -2` ngay dưới, ghi lúc commit báo cáo)
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 3 · BỎ 3 — chi tiết ở ## Bài học
```

Nghiệm thu — đếm từng mục (phiếu `## Nghiệm thu` + mục chủ quán duyệt 25.12):
1. Bài thử đỏ trên gốc → xanh — `bang_chung_do.txt` (7/78 → 85/0; NDAPI1 89/1 → 90/0). ✓
2. Không khoá / sai / đã thu hồi → 401; khoá đúng → 200; cửa ghi → không có — A1–A7, A8, A9 / A9b. ✓
3. Không lộ (danh sách trắng so BẰNG) — B1, B1a, B2, F5. ✓
4. Kéo lại không cộng đôi (mã ổn định) — C1, C3. ✓
5. Xuất sang Chi Mai trừ kho — D1, D1b, D1c, D8. ✓
6. KHÔNG vào hao hụt / giá vốn quán / báo cáo hao hụt — D2, D1c, D3 (động, haoHut.choKiemKe). ✓
7. Có ở cửa đọc, loại riêng — D4, D4b, B0. ✓
8. K5 lý do phát sinh cũ như cũ — D2b, D5, D6 (xanh cả trên gốc). ✓
9. Số bán khớp báo cáo POS cùng ngày (cùng hàm) — E1, E1b, E1c, E8 (utils/doanhThuNgay.js dùng chung). ✓
10. Tiêu hao khớp báo cáo POS cùng ngày (cùng hàm) — MỘT PHẦN: E14 (khớp tồn, cùng DA_DUYET) + E4 / E5 / E7 / E15; ngày làm lại lệch Đối soát chờ chủ quán (CHƯA KIỂM).
11. Màn Cài đặt riêng: không PIN → không vào — F1 + chup.js (đóng màn → thẻ biến mất). ✓
12. Quản lý / nhân viên → 403 — F3. ✓
13. Ảnh 390 + 1024 + mục "Ảnh để chủ quán chốt" — 8 tệp `anh/`. ✓
14. Q1 hộ null + chỉ phiếu đã duyệt — D4, E5, E14, D1b. ✓
15. Q2 lô như phiếu xuất (dùng lại câu) — D1a + VS-LO-CHI-MAI. ✓
16. Q3 quyền / duyệt như phát sinh — D1b, D6. ✓
17. Q4 hao_hut — E5, E7. ✓
18. Q5 trần 60 / 366 ngày / 500 dòng + đo byte + cách kéo 7 ngày — H3, H3b, C4, C2, C2a, H9 + dòng ĐO (46.667 byte / 58 byte), hợp đồng. ✓
19. Q7 /doanh-thu BẰNG /reports/daily từng ngày — E8, E9, E15; hoàn khác ngày bán — E10. ✓
20. Ca thêm: danh sách trắng · không lộ · hoàn khác ngày bán — B1, B2, E10. ✓
21. Đột biến tương ứng — 47/47 BẮT. ✓
→ 20/21 đủ bằng chứng, 1 một phần (mục 10 — nói thẳng ở CHƯA KIỂM).

## Bài học
Gom sự cố: soát độc lập 3 vòng KHÔNG ĐẠT (+ vòng sửa 4 chat soát thay) — cả ba vòng cùng một gốc: ca "khớp nguồn khác" xanh nhưng dữ liệu gieo không đi qua
vế công thức đang canh; người gác chặn B-BIMAT-CHU (chạy bài thử chưa commit có cụm bí mật → commit trước), B-PHANTICH (nối script với commit), B-CD-VITRI,
B-MANOI (script nhắc file cấm → dùng Write); đối chứng đột biến đỏ vì bản sao thiếu `cong_cu/gia_lap`; ảnh chụp bấm nhầm nút / thông báo nổi che nút.
- **KHOÁ** (đề xuất, ngoài Phạm vi — `tu_chay/cong.js`): phép mới đối chiếu MỌI mã ca trích trong `trang_thai.md` (dạng `ca X`, `(X, Y)`) với tên `k('X …` có
  thật trong bài thử của việc; ca đỏ: trang_thai trích "H8" mà bài không có (vòng 2 bắt tay). Ca thử trong Phạm vi ĐÃ làm trong việc này (A6b, H2b/H2c, E6b/E6c,
  E14, E15, E1c, D3 động + 20 đột biến).
- **NGUYÊN TẮC** (đề xuất `KHUON_LOI.md` K3, ngoài Phạm vi): "Ca khớp nguồn khác chỉ chứng minh nhánh mà dữ liệu gieo đi qua. Đã gây: DOC-BAO-CAO-1 — E6b so
  Đối soát xanh khi bỏ ví người thân / nạp tính cả hoàn / hộ nạp tay; E14 xanh khi bỏ lọc phiếu nhận huỷ; đơn o8 gieo thêm che 'ngày chỉ có hoàn' của E10.
  Chặn: mỗi vế công thức (từng cột cộng, từng vị từ lọc, TỪNG vế COALESCE) có dữ liệu làm nó khác 0 + một đột biến gỡ đúng vế; thêm dữ liệu gieo → chạy lại
  đột biến của ca cũ cùng ngày × hộ."
- **NGUYÊN TẮC** (đề xuất K4): "Thêm một mục vào danh sách cấu hình bảo mật (BI_MAT, BANG_KHONG_KHOI_PHUC, LUON_BO_SO_TIEN, BANG_CHI_CHU_XEM) là MỘT chỗ vá
  riêng — cần ca + đột biến, hoặc ghi CHƯA KIỂM; dòng 'PHẢI GIỮ NGUYÊN' nào cũng ghi tên ca + đột biến. Đã gây: vòng 1, 3 chỗ vá sống với đột biến gộp."
- **NGUYÊN TẮC** (đề xuất K4): "Sửa một câu hợp đồng → grep câu cùng nghĩa ở chú thích code VÀ chữ giao diện (rồi dựng dist). Đã gây: 'giá vốn' sửa ở hợp đồng,
  còn ở duLieu.js và màn hình — màn tự mâu thuẫn."
- **BỎ**: bản sao đột biến thiếu `cong_cu/gia_lap` (một lần, đã sửa `dot_bien.py`); ảnh bấm nhầm nút "Đóng" / thông báo nổi che nút (kịch bản chụp riêng của việc);
  kho nông "bad revision" (skill đã có bước `--unshallow`).
- Dọn: không đề xuất xoá lời dặn nào (chưa có phép máy thay cho các nguyên tắc trên).

## Kiểm cuối (bước 6 + 11.4)
- `npm test -- --day-du` trên HEAD 3f701f72 (sau vòng sửa 4): PASS 259 · FAIL 1 · CẢNH BÁO 2. FAIL duy nhất: `cong_cu/thu_KHMUA1.js` B3 "ngay dưới mốc ngừng (ngừng trước
  19 phút) → còn nhận" → 400 QUA_GIO_NHAN_DON. Truy nguyên (K2): chạy riêng 3 lần → 122 đạt · 0 hỏng cả 3; nhánh không đụng `server/routes/kh`, middleware, giữ chỗ
  (`git diff --stat` rỗng); B3 dựng giờ bằng `hhmm` cắt tới PHÚT (`thu_KHMUA1.js` hàm hhmm) → khe thật 0–60 giây, trượt khi bộ kiểm chạy nặng qua ranh phút →
  ca thời gian thất thường, ngoài Phạm vi (Phát hiện dưới). Bộ `--day-du` mà cổng tự chạy lại ngay sau đó: xanh. Hai lần chạy đủ trước vòng 4: PASS 260 · FAIL 0.
- 2 CẢNH BÁO là cảnh báo có sẵn: GET có lệnh ghi `packages.js`; chú thích trỏ số dòng cứng 6 > 5 (`server/kho/tinh.js` dòng LY_DO_KIEM_KE là chú thích CŨ, chỉ dời
  xuống 2 dòng vì việc này thêm 2 dòng phía trên — không do nhánh này viết).
- Phát hiện: `thu_KHMUA1.js` B3 — khe 1 phút cắt theo phút, đỏ thất thường khi chạy chung đợt nặng; đề xuất dựng mốc có giây hoặc khe rộng hơn (việc sau, chat duyệt).
- GIT (`git log --oneline -2` lúc ghi báo cáo):
  ```
  3f701f72 DOC-BAO-CAO-1: trang_thai — soát bảo mật (0 lỗi, ĐẠT), báo cáo 7 mục + đếm nghiệm thu, bài học
  6f5678fc DOC-BAO-CAO-1: trang_thai — soát vòng 3 (nguyên văn) + vòng sửa 4 (chat soát thay), bảng đột biến 47
  ```
- Không có Stop hook nào đòi git config / đổi tác giả / amend / rebase trong phiên này.
- `node tu_chay/cong.js chay . 194ef5d^ HEAD viec/DOC-BAO-CAO-1` (HEAD 3f701f72, cây sạch; A13 `--day-du` 1019 s / trần 1800 s):

✓ CỔNG CHẠY ĐẠT

## Chat POS bàn 53 — ghép main 48564c711 + chuyển hộ vào Cài đặt riêng (26.12.2026)
- Ghép: bước nâng cấp 110 → **112** (110 là FACEID-1; mọi chỗ ghi "110" ở trên nay là 112); `tien_thoi` vào `server/utils/doanhThuNgay.js` + cửa `/doanh-thu` + hợp đồng Chi Mai (v1, chưa phát hành nên giữ số 1).
- Chuyển thẻ Hộ kinh doanh vào Cài đặt riêng (chủ quán 26.12); hành vi thẻ không đổi. Bản sao toàn hệ, kịch bản 17_doi_ho trên trình duyệt: 5/5.
- Chạy trên bản ghép, 0 hỏng: DOCBAOCAO1 87 · TIENTHUA2 76 · NHATKY1 105 · DONVI1a 69 · SAOLUU2 42 · KHOIPHUC1 62 · CT1b 132 · FACEID1 86 · QUYENTHEM1 147 · QUYENTHEM2 72 · GONMENU1 79 · GONMENU2 63 · GIAODIEN2 127 ·
  QUANTT1 191 · KHOPTIEN2 109 · SUATIEN1 58 · HOPDONG_KH 245.
- Đột biến mới 4/4 BẮT, đối chứng xanh 87 · 0: `BV-TIEN-THOI-CUA` · `BV-TIEN-THOI-TM` · `BV-HO-CAI-DAT-RIENG` · `VS-HO-HAI-CHO`.
SOÁT LẦN CUỐI: chat soát thay

## Chat POS bàn 53 — ghép main sau DT-DINH-2 #275 (26.12.2026 13:10)
Không xung đột nguồn, dựng lại `client/dist`. Chạy lại, 0 hỏng: DOCBAOCAO1 87 · DTDINH1 24 · DONVI1a 69 · GIAODIEN2 127.
SOÁT LẦN CUỐI: chat soát thay

## Chat POS bàn 53 — lịch chuyển hộ rõ hơn + ghép main sau COMBO-1a #276 (26.12.2026 14:00)
Chủ quán 13:17: "Phần chuyển hộ chưa thấy cài đặt lịch chuyển". Mục cũ chỉ hiện khi có ≥ 2 hộ, tên "Khung giờ tự đổi hộ". Nay tên "Lịch chuyển hộ theo giờ", LUÔN hiện (một hộ thì nói cần thêm hộ thứ hai),
hai ô giờ một hàng, hộ hàng dưới. Máy chủ và cách lưu KHÔNG đổi. Ca G3c + đột biến `BV-LICH-LUON-HIEN` BẮT (đối chứng 88 · 0). Kịch bản 17_doi_ho thêm bước đặt lịch bằng tay rồi đọc lại: 6/6.
Ghép main không xung đột, dựng lại `client/dist`. 0 hỏng: DOCBAOCAO1 88 · COMBO1a 79 · CT1b 132 · SAOLUU2 42 · KHOIPHUC1 · NHATKY1 105 · DONVI1a 69 · GIAODIEN2 127 · HOPDONG_KH 245 · KHOPTIEN2 109.
SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: 8790d296
