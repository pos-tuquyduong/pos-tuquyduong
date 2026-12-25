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
- Ví = Đối soát (ca E6b, VS-VI-TIEU-HUY); tồn kho = nhận − tiêu hao (ca E14, VS-TH-SOT-PHA-CHE, VS-TH-PHIEU-HUY).
- File sao lưu cũ (không có 2 bảng mới) khôi phục như trước (CHƯA KIỂM bằng ca riêng — bài sao lưu cũ trong `npm test`); 2 bảng mới không khôi phục vào máy
  đang bán (ca H2b + BV-KP-KHOA / BV-KP-NHAT-KY); máy mới không nhận khoá (LUON_BO_SO_TIEN — CHƯA KIỂM bằng ca riêng).
- Bản mẫu `ban_mau_pos/` không đụng (màn Cài đặt riêng không thuộc bản vẽ đã chốt).
- Việc song song (LUAT §9.3): người gác chặn `git ls-remote` — chưa rà được; số bước 110 và tên `/api/chimai` dùng như phiếu cho (Phát hiện).

## Đo (chủ quán Q5)
- Một lần kéo 7 ngày (đủ 7 cửa, trang 1, kho thử 501 nguyên liệu): **46.667 byte** JSON. Một dòng nhật ký đọc ≈ **58 byte**. (Ca H8 của bài thử in số này.)

## Đột biến (`viec/DOC-BAO-CAO-1/dot_bien.py`) — 34/34 BẮT, đối chứng bản sao chưa đột biến 81 đạt · 0 hỏng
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

Mọi tên: BV-KHOA, VS-KHOA-THU-HOI, VS-BAM, BV-CHI-MUC, VS-CUA-GHI, BV-404, BV-TRAN, VS-TRAN-LECH-MOT, BV-NHAT-KY, VS-NHAT-KY-IP, VS-LO-KHOA-ID,
VS-TRUONG-THUA, VS-TRANG-CAT, VS-MA-DONG, VS-PIN, BV-CHU-QUAN, BV-SAO-LUU-BAM, BV-SU-CO, BV-CHI-NGUYEN-LIEU, VS-LO-CHI-MAI, BV-HAO-HUT,
VS-DT-KHONG-LOC, VS-BAN-NAP, VS-HOAN-NGAY-BAN, VS-TIEU-HAO-NGAY-TAO, VS-DO-PHA-BO-LA-BAN, VS-CONG-THUC-CO, BV-BI-MAT, BV-NK-CHUP, BV-KP-KHOA,
BV-KP-NHAT-KY, VS-VI-TIEU-HUY, VS-TH-SOT-PHA-CHE, VS-TH-PHIEU-HUY.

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
