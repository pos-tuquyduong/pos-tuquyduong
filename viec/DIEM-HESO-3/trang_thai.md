# DIEM-HESO-3 — trạng thái

## Bước 1 — đối chiếu bản chụp (19.12.2026)
- Nhánh: `viec/DIEM-HESO-3`; cây sạch; `git fetch origin viec/DIEM-HESO-3` → HEAD `29d03e1` = FETCH_HEAD `29d03e1` → tiếp, không kéo.
- `git log --oneline -3`:
```
29d03e1 PHIEU: DIEM-HESO-3 — hệ số điểm linh hoạt (số lẻ nửa, mức cao nhất, theo đợt) + bỏ dòng ×2 cũ (chờ duyệt kế hoạch)
d8cac8c Merge pull request #252 from pos-tuquyduong/viec/DONVI-1
6ec10bc GOP-DONVI-1: trạng thái sau ghép main + HEAD ĐÃ KIỂM
```

## Bước 3 — kế hoạch
Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → viết `ke_hoach.md`, push, DỪNG. Chưa sửa code.
- `ke_hoach.md` viết xong 19.12.2026; agent phụ chỉ đọc soát theo 4 câu → đã sửa (mục 13 của kế hoạch).
- 9 điểm chờ chủ quán duyệt ở mục 9 của `ke_hoach.md`. Chưa viết bài thử, chưa sửa code.

## Làm tiếp 20.12.2026 (`/lam-viec DIEM-HESO-3 tiep`) — bước 1
- Hook mở phiên kéo 9ae5552 → fbcec6e; `git fetch` → HEAD `fbcec6e` = FETCH_HEAD `fbcec6e` → tiếp.
```
fbcec6e PHIEU: DIEM-HESO-3 — chủ quán duyệt kế hoạch (20.12): bỏ mức cao nhất, + Tất cả món, 2 nút đợt, lấy số lớn hơn, bill in ×k
9ae5552 DIEM-HESO-3: kế hoạch (chờ duyệt) — hệ số lẻ bậc nửa, mức cao nhất, đợt nhân điểm, bảng tình huống lỗi
29d03e1 PHIEU: DIEM-HESO-3 — hệ số điểm linh hoạt (số lẻ nửa, mức cao nhất, theo đợt) + bỏ dòng ×2 cũ (chờ duyệt kế hoạch)
```
- Kế hoạch sửa theo duyệt: `ke_hoach.md` mục 2.2 BỎ + mục 14.

## Làm tiếp 20.12 — bước 4–7
- Bài mới `cong_cu/thu_DIEMHESO3.js` (71 ca) — trên gốc 5 đạt · 55 hỏng (`bang_chung_do.txt`); 5 ca xanh trên gốc là ca K5 / hồi quy
  (D2b đợt điểm không đổi giá, P3 / P9 trừ điểm theo hệ số LÚC bán, P7 I8 0 lệch, B1b không khoá khi Flash / tắt điểm).
- Bản lưu trước khi vá: nháp `truoc/` (server, src, gia_lap, HOP_DONG) — không trong kho.
- Commit: 2e2816a bằng chứng đỏ · 917d7fe hệ số + đợt (101, diemThat, dotGiam utils + route) · ecb338a orders / products / kh / hoaDon / kho ·
  a726429 Đối soát, I8, KB34, móc GIOVANG1 · 0516983 màn + dist · fa0cc30 hợp đồng v65 + thư App KH · ea4a619, 6c7a17d5, 51e466af bài cũ ·
  1f1e462e dot_bien.py.
- Kho nông (bản chụp) làm thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1 đỏ "git lỗi / không đo được" (không thấy commit cũ như cbbb809) →
  `git fetch -q --unshallow origin viec/DIEM-HESO-3` (chỉ tải lịch sử, không đổi file).

## Bài thử cũ đổi (LUAT §6.8 — hành vi ĐÃ DUYỆT đổi → bài sửa thường; ĐỎ trên gốc fbcec6e, `SỐ CA` trong `bang_chung_do.txt`)
| Bài | Đổi | Đỏ trên gốc ở |
|---|---|---|
| thu_DIEMHESO2.js | trần 5 → 10, bước 0,5 (H3a giá trị sai mới, H3b biên 10 / 1,5, H8 ô 19 mức, M11c 10,5, M11d ×10, M11e trần 10), A4 PHIEN_BAN 65 | H3b H8 M11c M11d M11e A4 |
| thu_KH1.js · thu_KHAPI2.js · thu_THONGTINMON1.js · thu_KHSP1.js · thu_ANHMON1.js | danh sách trắng /menu thêm `nhan_diem_dot` (LUAT §6.7, vẫn so BẰNG) | E5 · E3 · C3 · C3 · F2 |
| thu_HD1.js | G80 phủ khoá `nhan_he_so`; G86 mới (nhãn ×1,5 / ×1 / topping ×10 / ẩn) | G86 |
| thu_GIOVANG1.js | móc `docDotNgay` (tên mới); C30f đòi móc đã chạy (`mocDaChay === 1`); C24 PHIEN_BAN 65 | C24 C30f |
| thu_TANGTAY1.js | N5d PHIEN_BAN 65 | N5d |
| thu_gia_lap.js | SO_KB 33 → 34 (KB34 mới: món ×2,5 + đợt nhân điểm ×1,5 + đền món hệ số lẻ — I8 chạy qua hệ số lẻ, lượt 2) | dòng tổng, T2 |
Không bài nào vào `## Bài thử cũ sửa` (mọi bài đổi đều đỏ trên gốc — LUAT §6.9).

## Phát hiện
- thu_GIOVANG1 C30f (trước việc này): xanh cả khi móc đổi giờ KHÔNG chạy (giờ đứng 20:59:59 vẫn ra 24.000) — đổi tên hàm đọc đợt sẽ làm ca rỗng mà
  vẫn xanh. Đã khoá trong phạm vi (C30f đòi `mocDaChay === 1`; gốc đỏ "móc 0").
- `luuDot` (utils/dotGiam.js): điều kiện kiểu trong câu UPDATE (`(he_so_diem IS NULL) = (? IS NULL)`) là chốt phụ — route chặn DOT_DOI_KIEU trước,
  nên không ca nào chạm riêng chốt này. **Vòng sửa 1: đã BỎ** (người soát: code chết theo LUAT §3 — kiểu chỉ ghi lúc tạo, không lệnh nào đổi được).
- **Neo đột biến của việc cũ bị việc này làm hỏng** (soát 1, lỗi 2 — file NGOÀI Phạm vi, không sửa). Đo bằng bộ đếm neo tạm (đọc bảng DOT_BIEN, đếm chuỗi
  gốc trên file hiện tại; so cây gốc fbcec6e):
  · `viec/GIAM-DOT-1/dot_bien.py`: 6 neo hỏng DO việc này (docDotChay → docDotNgay, câu SQL đổi) — VS-NGAY-CUOI, VS-KENH-MOI-KENH, VS-KENH-BO-CA-HAI,
    VS-HAI-DOT-THAP, VS-HAI-DOT-MOI, BV-TAT (utils/dotGiam.js). 7 neo khác đã hỏng TỪ TRƯỚC trên gốc (VS-GV-LUON-THANG, VS-GV-BANG-THANG,
    VS-GV-KHONG-LUOT-HAI, VS-GV-KHONG-XET-DOT, VS-MENU-UU-DAI-BO-GV, BV-BAN-MAU-CHIP, BV-GIO-DOT).
  · `viec/DIEM-HESO-2/dot_bien.py`: 9 neo / 8 tên hỏng DO việc này (gốc 0) — BV-HE-SO-TIEN-HANG (2 neo), VS-TRAN-CU, VS-LAM-TRON-TUNG-DONG,
    VS-KIEM-HE-SO-LE (diemThat.js); VS-DU-KIEN-FLASH, BV-DU-KIEN-NAP, BV-DU-KIEN-GIFT (orders.js donCoDiem); VS-I8-TRAN-LECH (bat_bien.js).
  Đề xuất: việc sau (HOC-n) nối lại neo hai bộ theo code mới, hoặc cho `viec/HOC-2b/kiem_neo.py` phủ mọi `viec/*/dot_bien.py` (xem Bài học).
- Nhãn ×k trên bill đọc công tắc tích điểm LÚC IN (không có cột lưu "đơn này có tích điểm" lúc bán): chủ quán tắt tích điểm thì tờ in lại của đơn cũ không
  còn nhãn. Chỉ chữ in, không đổi điểm. Ghi rõ trong chú thích `routes/hoaDon.js`.
- Đọc cài đặt điểm: **vòng sửa 2 đã gom** lúc bán (`orders.js docCauHinhDiem`), nhãn bill (`routes/hoaDon.js`), màn Kho (`kho/duong.js`) về MỘT hàm
  `tienMoiDiem` (utils/diemThat.js). Còn `utils/nhanDiem.js` (nhập mã bill) giữ luật cũ nhận cả '1' với mã lỗi riêng (TICH_DIEM_DANG_TAT / CAU_HINH_DIEM_SAI):
  màn Cài đặt chỉ ghi 'true' / 'false' (`client/src/pages/Settings.jsx:455`) nên hôm nay không lệch; đổi luật đó là đổi hành vi cửa nhập mã bill — việc sau
  (bài đỏ riêng). Vị từ "loại đơn có tích điểm": thu nợ (`orders.js` pay-debt) nay gọi `loaiDonTichDiem`; phát mã bill (`orders.js`, đơn Giờ vàng vẫn có
  mã) và nhập mã bill (`nhanDiem.js`, mã lỗi DON_FLASH_KHONG_DIEM) cố ý không gọi — ghi trong chú thích hàm.
- (soát 2, nghi ngờ) Nhãn ×k vẫn in trên tờ của đơn sẽ không ra điểm thật: đơn trả hết bằng quà chào mừng, đơn đã huỷ khi in lại. Chỉ chữ in; phiếu 5B không
  nêu hai trường hợp này → giữ như phiếu, chủ quán muốn khác thì mở việc sau.
- (soát 2, nghi ngờ) Lỗi ghi điểm thì đơn vẫn hoàn tất mà mất điểm im lặng (luật LOY-1 có sẵn, `orders.js` khối cộng điểm bọc try/catch chỉ ghi log) — T21b
  khoá luật cũ này; không phải hồi quy của việc. Đề xuất việc sau: báo cho nhân viên / Đối soát khi điểm không ghi được.
- `CẢNH BÁO 2` của bộ kiểm (packages.js:201 GET có lệnh ghi; 6 chú thích trỏ số dòng cứng ở kho/tinh.js, thu_P20, thu_P26c, thu_THONGBAOKM2): cả 5 file KHÔNG
  nằm trong diff của nhánh (`git diff --name-only 29d03e1^ HEAD` không có) — có từ trước.
- Kế hoạch mục đột biến có VS-hoan-he-so-moi, VS-ma-bill-doc-lai, VS-tin-may-khach: ba đường này (trừ điểm khi hoàn / đền, nhân mã bill, không tin số
  máy khách) KHÔNG đổi code trong việc này (đọc `tich_diem` / `tien_hang_diem` đã lưu như DIEM-HESO-2) → không có chỗ vá để đột biến; hành vi canh
  bằng ca P3, P4, P2, P2b, P8 (xanh).
- (soát 2, đơn giản) `client/src/pages/CaiDat/DotGiam.jsx` và `dotGiamTinh.js` nhập `HE_SO_DIEM` / `chuHeSo` từ `pages/Kho/chung.js`; cách viết "1,5" có ở
  `Kho/chung.js chuHeSo` và `utils/hoaDon.js` (`.replace('.', ',')`). Đề xuất việc dọn sau: dời phần dùng chung sang `client/src/utils/` (LUAT §3).
- (soát bảo mật, ghi chú ngoài bảo mật) Quản lý tự đặt được hệ số món tới ×10 ở Kho › Món (quyền có từ DIEM-HESO-2, `QUYET_DINH_CHU_QUAN.md`),
  tức như một đợt nhân điểm vĩnh viễn trên món, trong khi đợt nhân điểm chỉ chủ quán làm. Việc này không đổi quyền; chủ quán muốn hai thứ cùng một luật
  quyền thì quyết ở việc sau.

## Bảng chỗ vá → đột biến (`viec/DIEM-HESO-3/dot_bien.py`, bài `thu_DIEMHESO3.js`)
| Chỗ vá | Đột biến | Ca đỏ (lần chạy 20.12) |
|---|---|---|
| diemThat.js tienHangDiem — làm tròn MỘT lần trên tổng | VS-LAM-TRON-TUNG-DONG | L3 (+ L5 L7 L4) |
| diemThat.js — trọng số ×2 giữ phần nửa | VS-HE-SO-NGUYEN | L5 S1a L3 L4 P2–P5 T13 L7 |
| diemThat.js heSoDiemHopLe — bước 0,5 | VS-BUOC-NUA-SAI | L2 (+ L9 K0) |
| diemThat.js heSoDiemHopLe — trần 10 | VS-TRAN-10 | L7b L2 D10 (+ L9 K0) |
| diemThat.js nhanChia — số nguyên lớn | VS-BO-BIGINT | L7 |
| diemThat.js heSoDong — dòng cũ NULL = ×1 | VS-DONG-CU | L5 |
| diemThat.js heSoBan — lấy số lớn hơn, không nhân dồn (4A) | VS-DOT-CONG-DON | D3 (+ D7 P8) |
| diemThat.js heSoBan — món tắt điểm giữ 0 | VS-DOT-BAT-MON-TAT | D12 |
| utils/dotGiam.js docDotNgay — đợt điểm không vào bản đồ giá | BV-DOT-LOC-GIA | S1a S1 D2 D2b D4 D5 D12 D7 A1b P8 D8a P2 B1 … |
| docDotNgay — k lớn nhất khi chồng đợt | VS-DOT-K-NHO | D4 D4b |
| docDotNgay — chỉ đợt bật | VS-DOT-BO-LOC-BAT | D9 (+ nhiều) |
| docDotNgay — đúng kênh | VS-DOT-KENH | D7 A1b |
| utils/dotGiam.js kiemDot — k 1,5 … 10 | VS-DOT-K-SAI | D10 |
| kiemDot — đợt điểm không đòi % | BV-DOT-BO-PT | D1d (+ nhiều) |
| routes/dotGiam.js POST — đợt điểm chỉ chủ quán | BV-DOT-CHU-QUAN | D1 D10 |
| routes/dotGiam.js PUT — xét kiểu đợt ĐANG CÓ, không chỉ thân gửi | VS-DOT-QUYEN-THAN | D1c |
| routes/dotGiam.js PUT — DOT_DOI_KIEU | VS-KIEU-DOI | D11 |
| orders.js — vòng gán hệ số đợt vào dòng | BV-DOT-DIEM-DON | S1a S1 D2 D4 D5 D12 D7 P8 D8a P2 B1 |
| orders.js — đợt theo ngày TẠO phiên | VS-DOT-NGAY-CHOT | D8a D8b |
| nang_cap/101_he_so_le.js | BV-101 | O1 (+ nhiều) |
| kh/index.js — nhan_diem_dot | BV-API-DOT | A1b A1c |
| kh/index.js — nhan_diem_dot chỉ khi k > hệ số món | VS-API-DOT-SO-SANH | A1b |
| kh/index.js — he_so_diem lẻ | VS-API-HE-SO | A1 |
| doiSoat.js diem_he_so — chỉ đơn completed | VS-DOI-SOAT-DON-HUY | S1 |
| doiSoat.js diem_he_so — chỉ đơn có cộng điểm | VS-DOI-SOAT-BO-EARN | S1 |
| doiSoatDot.js dongDiemHeSo | BV-DOI-SOAT-DONG | S3 |
| routes/hoaDon.js — he_so_diem trên dòng | BV-BILL-HE-SO | A3 B1 B4 B2 B2b P6 |
| routes/hoaDon.js — không khoá khi Flash (qua vị từ chung) | VS-BILL-FLASH | B1b |
| routes/hoaDon.js — không khoá khi tắt tích điểm | VS-BILL-TAT-DIEM | B1b B1c B1d |
| routes/hoaDon.js — công tắc đọc như lúc bán (đúng 'true') — vòng 1 | VS-BILL-CONG-TAC-1 | B1c B1d |
| routes/hoaDon.js — đơn không SĐT vẫn in (điểm qua mã bill) — vòng 1 | VS-BILL-CAN-SDT | B4 |
| routes/hoaDon.js — dòng 0đ (lấy từ gói) không nhãn — vòng 1 | BV-BILL-GIA-0 | B5 |
| diemThat.js loaiDonTichDiem — một vị từ cho lúc bán + bill — vòng 1 | VS-LOAI-DON-FLASH | D6 P7 P7b B1b |
| loaiDonTichDiem — vế đơn nạp — vòng 2 (bài thu_DIEMHESO2) | VS-LOAI-DON-NAP | A2 A5 (thu_DIEMHESO2) |
| loaiDonTichDiem — vế bán gift card — vòng 2 (bài thu_DIEMHESO2) | VS-LOAI-DON-GIFT | A2b A5 (thu_DIEMHESO2) |
| orders.js pay-debt — thu nợ gọi vị từ chung (vế Flash) — vòng 2 (bài thu_P2223) | VS-THU-NO-FLASH | C3 F1 (thu_P2223) |
| diemThat.js tienMoiDiem — một luật công tắc (đúng 'true' + số ≥ 1) — vòng 2 | VS-TIEN-MOI-DIEM-0 | B1d B1e |
| orders.js docCauHinhDiem — lúc bán gọi tienMoiDiem (vế "tiền mỗi điểm ≥ 1") — vòng 4 | VS-BAN-CONG-TAC | B1e |
| orders.js docCauHinhDiem — lúc bán gọi tienMoiDiem (vế công tắc) — vòng 4 (bài thu_DIEMHESO2) | VS-BAN-TAT-DIEM | A2 (thu_DIEMHESO2) |
| routes/hoaDon.js — nhãn bill gọi tienMoiDiem, không chép luật — vòng 2 | VS-BILL-TIEN-MOI-DIEM | B1d |
| diemThat.js tienHangDiem nhánh gói — hệ số bậc nửa — vòng 1 | VS-GOI-BAC-NUA | L6g L6g2 |
| routes/dotGiam.js PUT — quản lý vẫn sửa / tắt đợt GIẢM (K5) — vòng 1 | BV-DOT-QL-SUA-GIAM | D1e (+ D6 D12 P8 D9 …) |
| client utils/hoaDon.js — nhãn nối vào tên | BV-NHAN-TEN | B2 B2b B3b |
| client utils/hoaDon.js — ẩn được nhãn | VS-NHAN-AN | B2b |
| Kho/chung.js dongTinhDiem — làm tròn xuống | VS-TINH-SAN-TRON | K1 K1b |
| Kho/chung.js HE_SO_DIEM — 19 mức bước 0,5 | VS-O-KHO-BUOC | K2 |
| kho/duong.js — tien_moi_diem (vòng 2: gọi tienMoiDiem) | BV-TIEN-MOI-DIEM | K0 K0b |
| kho/duong.js — quán tắt điểm → null — vòng 1 (vòng 2: neo theo lời gọi tienMoiDiem) | VS-KHO-TAT-DIEM | K0b |
| kho/duLieu.js docSanPham — mang tich_diem — vòng 1 | BV-KHO-TICH-DIEM | K0c |
| Kho/SanPham.jsx — ẩn dòng tính sẵn khi món tắt điểm — vòng 1 (dò chuỗi) | BV-KHO-AN-DONG | K2b |
| CaiDat/DotGiam.jsx — tiêu đề cảnh báo theo kiểu đợt — vòng 1 (dò chuỗi) | VS-TIEU-DE-TRUNG | D15b |
| CaiDat/dotGiamTinh.js tatCaMon — không lặp | BV-TAT-CA-MON | D14 |
| CaiDat/dotGiamTinh.js thanDot — đợt điểm chỉ product_id | VS-THAN-DOT-PT | D14b |
| gia_lap/bat_bien.js I8 — bậc 0,5 hợp lệ | VS-I8-NGUYEN | P7 P7b |
| bat_bien.js I8 — dưới 1 (trừ 0) là lạ | VS-I8-DUOI-1 | P7b |
| bat_bien.js I8 — trần trọng tài = trần máy chủ | VS-I8-TRAN-LECH | P7b P7c |

Chỗ vá KHÔNG có đột biến (ghi thẳng): màn DotGiam.jsx / SanPham.jsx / DoiSoat.jsx / Settings.jsx chỉ khoá bằng dò chuỗi (D15, D15b, K2, K2b, S3b, C1) —
hành vi vẽ không có bài thử giao diện (CHƯA KIỂM, thử tay). (Chốt kiểu của `luuDot` đã bỏ ở vòng 1.)

`python3 viec/DIEM-HESO-3/dot_bien.py` (vòng sửa 4, 20.12) → ĐỐI CHỨNG thu_DIEMHESO2.js XANH · 43 · 0; thu_DIEMHESO3.js XANH · 93 · 0; thu_P2223.js XANH · 45 · 0;
TỔNG 56 đột biến · BẮT 56 · SỐNG 0 · HỎNG 0 · LẠC 0.
(Vòng sửa 2: 54 đột biến, đối chứng 92 · 0, BẮT 54.)
(Vòng sửa 1: 49 đột biến, đối chứng 89 · 0, BẮT 49.)
(Lần trước vòng sửa: 39 đột biến, đối chứng 71 · 0, BẮT 39.)
(Commit 1f1e462e ghi "40 đột biến" — số đúng là 39.)

## Kiểm (bước 6)
- `npm test -- --day-du` (sau mọi sửa, trước SO_KB 34): PASS 246 · FAIL 1 (thu_gia_lap đòi 33 kịch bản) · CẢNH BÁO 2 → sửa SO_KB 34, thu_gia_lap 210 đạt · 0 hỏng.
- `(cd client && npm run build)` sau mọi sửa client/src; dist commit 0516983.
- `npm test -- --day-du` (sau SO_KB 34, trước vòng sửa 1 — HEAD 23391723): **PASS 247 · FAIL 0 · CẢNH BÁO 2** (hai cảnh báo có từ trước — Phát hiện).
- Vòng sửa 1: client build lại (dist `index-CMmgkKH2.js`, commit ab620dcc).
- `npm test -- --day-du` sau vòng sửa 1 (HEAD f4cf892a): **PASS 247 · FAIL 0 · CẢNH BÁO 2** (cùng hai cảnh báo có từ trước; `--day-du` so băm dist với src đạt).
- Vòng sửa 2: không đổi `client/src/` (dist giữ `index-CMmgkKH2.js`). `npm test -- --day-du` sau vòng sửa 2 (HEAD e71303a6): **PASS 247 · FAIL 0 · CẢNH BÁO 2**
  (cùng hai cảnh báo có từ trước).
- Vòng sửa 4: không đổi `client/src/`. `npm test -- --day-du` sau vòng sửa 4 (code ở d2a37fe6): **PASS 247 · FAIL 0 · CẢNH BÁO 2** (cùng hai cảnh báo có từ trước).

## Soát độc lập (`/ra-soat`) — lần 1 (20.12.2026, mốc `29d03e1^..23391723`) — chép nguyên báo cáo

Mình đã soát cả nhánh DIEM-HESO-3. Phần tính điểm chạy đúng. Mình tính tay lại các nhánh gói, đơn lớn và hoàn, đều khớp với code. Bài thử mới đỏ trên bản chưa vá (chạy lại ra 5 đạt · 55 hỏng, khớp bằng chứng) và xanh trên HEAD (71 đạt · 0 hỏng). Mình vẫn chấm KHÔNG ĐẠT vì ba lẽ: kế hoạch ghi một số tình huống "đã có ca khoá" nhưng trong bài thử không có ca đó; vài tình huống phiếu bắt phải giả lập vẫn chưa có bài thử; kết quả cổng PR chưa ghi vào trang_thai. Mình không thấy lỗi tính tiền hay tính điểm nào. Tất cả đều sửa được ngay trong phiếu, không cần chủ quán quyết.

```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. viec/DIEM-HESO-3/ke_hoach.md:122 (T8), :147 (L4, L6), :150 (P1, P6), :167–168 (L6b), :129 (T11: P4b/P4c), :134 (T23: O3)
   — kế hoạch nói các ca này khoá tình huống, nhưng cong_cu/thu_DIEMHESO3.js không có hoặc không kiểm đúng điều đó:
     · L4 (:448) chỉ có mã giảm 5.000. KHÔNG có voucher tiền, KHÔNG có làm tròn tiền thừa.
     · L6 (:451) chỉ có topping, KHÔNG có gói. L6b, P1, P4b, P4c, P6 không có trong file.
     · O3 (:536–545) chỉ đọc file Excel xuất ra, KHÔNG khôi phục ngược lại.
   Vậy các dòng sau của "Bảng tình huống lỗi phải giả lập" trong phiếu chưa được giả lập:
     · hệ số lẻ đi cùng voucher, tiền thừa làm tròn hoặc gói. Riêng nhánh gói `du` của tienHangDiem (diemThat.js:56–60) đã đổi code
       mà không có ca nào chạy hệ số lẻ qua nó; chỉ thu_DIEMHESO2 D5 chạy nó với hệ số nguyên ×3.
     · khách đã tiêu bớt điểm rồi mới hoàn / đền.
     · sao lưu → khôi phục.
     · lỗi giữa lúc ghi đơn và lúc cộng điểm.
   Mình tính tay một ca: gói 100.000 + món ×1,5 giá 25.000 giảm món 5.000 → code ra 130.000, khớp số tay. Tức là code đúng, chỉ thiếu khoá.
   — K1 + K3 — vùng ĐIỂM. Đây là THIẾU KHOÁ, không phải sai số đã thấy. Sửa trong phiếu được: thêm ca, hoặc ghi CHƯA KIỂM và sửa lời kế hoạch.
2. viec/GIAM-DOT-1/dot_bien.py:23 (CHAY, đuôi `ORDER BY m.pt DESC, d.id ASC`) và viec/DIEM-HESO-2/dot_bien.py:23, 27, 33–34, 66
   — việc này đổi tên docDotChay → docDotNgay, đổi câu SQL (dotGiam.js:39) và đổi diemThat / bat_bien. Neo của hai bộ đột biến cũ
   vì thế đã hỏng: 6 đột biến của GIAM-DOT-1 dùng CHAY; LAM_TRON_MOT, TRAN_MOI, BV-HE-SO-TIEN-HANG, VS-I8-TRAN-LECH của DIEM-HESO-2.
   trang_thai không có dòng Phát hiện nào về chuyện này. KHUON_LOI K4 (TU-CHAY-5) bắt grep neo `viec/*/dot_bien.py` — K4 — NHẸ.
3. server/routes/hoaDon.js:149 `inHeSo` — tự viết một vị từ "đơn có tích điểm" thứ hai, lệch với orders.js:69 (docCauHinhDiem chỉ nhận
   'true', ở đây nhận cả '1') và orders.js:1082 (donCoDiem). Vị từ này đọc loyalty_enabled LÚC IN chứ không phải lúc bán, nên tắt hay bật
   tích điểm xong thì tờ in lại đổi nhãn. Nó còn in "×1,5" cho dòng lấy từ gói giá 0đ (from_package; tich_diem vẫn ghi heSoMon ở
   orders.js:555), dù dòng đó không sinh điểm — K4 ("MỘT vị từ") — NHẸ (chỉ chữ in, không đụng số điểm).
4. viec/DIEM-HESO-3/trang_thai.md:105–107 — lần chạy `npm test -- --day-du` cuối cùng được ghi là TRƯỚC khi sửa SO_KB 34.
   Sau đó chỉ ghi chạy riêng thu_gia_lap. "CẢNH BÁO 2" không giải thích. Không có kết quả `node tu_chay/cong.js chay`
   (LUAT §6.3 bắt ghi) — K6 — NHẸ (quy trình).
5. HOP_DONG_API_KH.md:4 — `NGAY: 2026-12-18` chưa đổi theo v65 (20.12); DOC_TU_CODE chưa thêm utils/dotGiam.js, routes/products.js.
   Ghi chú v65 không nhắc rằng tờ hoá đơn App (`GET /don/:ma` → hoa_don[]) nay có "×1,5" trong chữ tên món
   (utils/dongHoaDon.js:51 dẹt `m.ten` đã nối nhãn ở client/src/utils/hoaDon.js:325) — K1 — NHẸ.
6. client/src/pages/CaiDat/DotGiam.jsx:56 — tiêu đề cảnh báo trùng vẫn là "(máy lấy % cao hơn)" cả khi trùng đợt nhân điểm
   (đúng ra là ×k lớn hơn). client/src/pages/Kho/SanPham.jsx:282 — dòng tính sẵn vẫn hiện "= N điểm" khi món đang tắt tích điểm
   hoặc khi cả quán tắt điểm — K1 (chữ màn hình) — NHẸ.

NGHI NGỜ:
- K5 "quản lý SỬA / TẮT đợt GIẢM giá → 200": không ca nào kiểm. D1b (thu_DIEMHESO3.js:239) chỉ kiểm TẠO. Dòng :323 cho quản lý PUT tắt
  đợt giảm nhưng không kiểm kết quả. Nếu PUT bị chặn oan thì đợt giảm vẫn bật, D12 sẽ đỏ (A còn 24.000) — tức là chỉ được che gián tiếp.
  Nên thêm một ca kiểm trực tiếp, kèm đột biến chặn quản lý ở PUT.
- Chưa có ca nào tạo đơn App THẬT (chốt phiên App) để thấy đợt kênh App ra điểm. D7 chỉ là báo giá App. Đường kênh dùng chung
  docDotNgay với giá nên khả năng lệch thấp, nhưng điểm của đơn App thật chưa đo.
- giuCho.js:200 xác định kênh App bằng dòng pos_don_app; đường này không có ca nào kết hợp với đợt nhân điểm.

NGHIỆM THU:    11/11 mục có bằng chứng · mục thiếu: không (thiếu nằm ở Bảng tình huống của phiếu, xem lỗi 1)
  1 Số lẻ nửa + làm tròn một lần + dữ liệu cũ: L1, L2/L8, L3, L4, L5, L7, K2 — có
  2 (1B) trần cứng 10 ở mọi cửa ghi món / đợt: L7b, L8b (:220), L2 (:216), D10, D10b — có
  3 Đợt nhân điểm (kênh, thời gian, lấy số lớn hơn, mã bill ×2, Giờ vàng 0, phiên theo giờ tạo): D1–D12, D3, D4/D4b, D6, D7, D8a/b, D9, P2 — có
  4 Mọi đường dùng cùng hàm: S1a (quầy), D7/P8 (báo giá App), P2 + P2b (hai cửa mã bill), P5 (thu nợ), P3/P4/P9 (đền/hoàn/huỷ), S1, P7 (I8) — có
  5 /api/kh: A1, A1b, A1c, A2 + viec/DIEM-HESO-3/thu_app_kh.md — có
  6 Bỏ dòng ×2: C1 (:531); grep "therapy|trị liệu nhân đôi" trong server + client/src = 0 chỗ — có
  7 Dòng Đối soát: S0b, S1, S3, S3b — có
  2A "+ Tất cả món": D14 (phép thuần) + D15 (dò chuỗi) — có (màn chỉ dò chuỗi)
  3A hai nút / nhãn / form: D15 dò chuỗi — có (yếu, đã ghi CHƯA KIỂM)
  5B nhãn trên bill: B1, B1b, B2, B2b, B3, B3b + thu_HD1 G86 — có
  Kho dòng tính sẵn: K0, K1, K1b, K2 — có

K4 — các đường song song đã đếm:
- đọc đợt: docDotNgay có 2 chỗ gọi (orders.js:810, products.js:72) — cả hai đã sửa. Tên cũ docDotChay không còn trong code chạy,
  chỉ còn trong hồ sơ viec/ (xem lỗi 2).
- ghi tich_diem lúc bán: orders.js:555 (món), topping.js:78 (topping), :589 (gói, id âm), :625 (thẻ), :636 (nạp), :663 (gift),
  kenh/duLieu.js:74, 80 (sàn = 0). Vòng áp đợt (orders.js:814) chỉ chạy trên product_id > 0 — đủ.
- kiểm / kẹp hệ số: heSoDiemHopLe ở kho/mon.js:85, dotGiam.js:61, heSoMon, heSoDong, heSoBan; I8 có trần chép riêng (bat_bien.js:188),
  khoá bằng P7c — đủ.
- trả he_so_diem ra ngoài: kh/index.js:95 (App), kho/duLieu.js:62 (Kho), hoaDon.js:169 (bill, mới) — đủ.

Đường tiền: không thấy trường điểm nào máy chủ tin số client gửi (P8 khoá; k của đợt chỉ chủ quán gửi và có kiểm). Điểm tính bằng
số nguyên ×2 rồi chia một lần bằng số nguyên lớn (diemThat.js:51–63). Mã lỗi mới đều có `code` (DOT_HE_SO_SAI, DOT_DOI_KIEU,
KHONG_CO_QUYEN). Giờ ghi qua getNow (dotGiam.js luuDot, orders.js:810). Không đụng ban_mau_pos/. Không xoá trường /api/kh nào.
Luật Giờ vàng = 0 điểm và luật thu điểm khi hoàn giữ nguyên. Mọi file đổi đều nằm trong Phạm vi.

P1: client/dist/index.html trỏ assets/index-D3TeQmaa.js. Bundle có "+ Đợt nhân điểm" (1), "Tất cả món" (2), "nhan_he_so" (5),
"Điểm nhờ hệ số" (1), không còn "trị liệu nhân đôi". Lần sửa client/src cuối và lần build dist cùng nằm trong commit 05169839 — đạt.

Đơn giản (định hướng chủ quán):
- utils/dotGiam.js:122–123: chốt kiểu `(he_so_diem IS NULL) = (? IS NULL)` trong câu UPDATE không bao giờ chạy tới. Kiểu đợt chỉ ghi
  lúc tạo, và route chặn DOT_DOI_KIEU trước (trang_thai cũng nhận không đột biến nào bắt được). Đây là code chết theo LUAT §3 → bỏ.
- routes/hoaDon.js:149 `&& !dk` thừa: dòng đơn sàn luôn có tich_diem 0, nên heSoDong = 0 thì không bao giờ > 1. Nên thay cả vị từ
  bằng một hàm chung với orders.js (xem lỗi 3).
- kho/duong.js:94–96 chép lại cách đọc loyalty_earn_per_amount của orders.js:68 → tách một hàm đọc chung.
- Định dạng "1,5" viết hai nơi: Kho/chung.js:47 (chuHeSo) và utils/hoaDon.js:323 (`.replace('.', ',')`). Chấp nhận được, vì hoaDon.js
  còn chạy phía máy chủ.
- Quy tắc đối soát cho tính năng mới: có (dòng Đối soát diem_he_so + I8 bậc 0,5, trần 10) — đạt.

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test, --day-du, tu_chay/cong.js (phiên chính đang chạy npm test).
- Không chạy đột biến nào. Mình chỉ đọc neo của bảng DOT_BIEN (dot_bien.py:24–60), thấy đều neo chuỗi ngắn, đúng chỗ vá.
- Hành vi vẽ của DotGiam.jsx, SanPham.jsx, DoiSoat.jsx chỉ có bài dò chuỗi, cần chủ quán thử tay.
- Turso thật: cột INTEGER chứa 1.5 — đã chạy trên libsql cục bộ, chưa thử trên Turso.

BÀI HỌC:
- KHOÁ: bài thử canh `ke_hoach.md` — mỗi mã ca trong "Bảng tình huống" và mục 5 phải có `k('<mã> ` trong bài mới, hoặc ghi CHƯA KIỂM.
  Lần này kế hoạch hứa L4 voucher, L6 gói, L6b, P1, P4b/c, P6 mà bài không có.
- KHOÁ: cổng tự chạy `viec/HOC-2b/kiem_neo.py` (hoặc bản phủ mọi `viec/*/dot_bien.py`) để báo neo đột biến cũ bị hỏng khi đổi tên hàm
  hoặc câu SQL dùng chung.
- NGUYÊN TẮC (K1): ca "sao lưu → khôi phục" phải chạy cả chiều khôi phục; chỉ đọc file xuất ra thì không được ghi là "đi qua nguyên giá trị".
- NGUYÊN TẮC (K4): "đơn có tích điểm" phải là MỘT hàm dùng chung cho tính điểm, báo giá và in bill; không chép điều kiện sang chỗ in.
```

## Vòng sửa 1 (20.12) — xử lý từng điểm của soát lần 1
| Điểm soát | Xử lý | Bằng chứng |
|---|---|---|
| Lỗi 1 — kế hoạch hứa ca mà bài không có (T8 L4/L6, T11 P4b/P4c, T21, T23 O3, P1, P6, L6b) | THÊM ca: L4b (voucher tiền + làm tròn tiền mặt) · L6g / L6g2 (nhánh gói `du` với hệ số lẻ) · L6b · P1 (đơn App thật, đợt App) · P4b · P4c · P6 (in lại) · T21b (lỗi ghi điểm) · O3b (khôi phục trang đợt); kế hoạch ghi mục "Cập nhật sau soát lần 1" | thu_DIEMHESO3 89 · 0; VS-GOI-BAC-NUA BẮT L6g L6g2 |
| Lỗi 1 — khôi phục `tich_diem` 1.5 (trang Chi tiết đơn) | Trang này là sổ tiền: chỉ khôi phục vào máy TRỐNG + PIN → không dựng được trong bài này | **CHƯA KIỂM** (O3 chỉ kiểm chiều xuất; O3b kiểm chiều khôi phục của trang đợt) |
| Lỗi 2 — neo đột biến cũ hỏng (GIAM-DOT-1, DIEM-HESO-2) | File ngoài Phạm vi → ghi Phát hiện với danh sách đo được (6 + 9 neo do việc này; 7 neo GIAM-DOT-1 hỏng từ trước) | Phát hiện |
| Lỗi 3 — vị từ bill riêng, nhận '1', in ×k dòng 0đ | MỘT vị từ `loaiDonTichDiem` (diemThat.js) cho lúc bán (`donCoDiem` = có SĐT + vị từ) và bill; công tắc đúng 'true' như `docCauHinhDiem`; dòng giá 0 không nhãn (cột `from_package` không lưu ở dòng đơn — dùng giá 0); bỏ `&& !dk` thừa. KHÔNG thêm điều kiện SĐT ở bill: phiếu 5B chỉ loại Giờ vàng / Flash / sàn / món tắt điểm, đơn không SĐT vẫn được điểm qua mã bill | B1c B4 B5 + VS-BILL-CONG-TAC-1 · VS-BILL-CAN-SDT · BV-BILL-GIA-0 · VS-LOAI-DON-FLASH BẮT |
| Lỗi 3 — công tắc đọc lúc in | Không có dữ liệu lúc bán để đọc → ghi giới hạn ở chú thích + Phát hiện | Phát hiện |
| Lỗi 4 — kết quả bộ kiểm / cổng chưa ghi | Ghi `npm test -- --day-du` PASS 247 · FAIL 0 · CẢNH BÁO 2 (giải thích 2 cảnh báo); chạy lại sau vòng 1 + cổng ở cuối | mục Kiểm |
| Lỗi 5 — hợp đồng: NGAY, DOC_TU_CODE, `hoa_don[]` có nhãn | NGAY 2026-12-20; DOC_TU_CODE thêm DIEM-HESO-3 (dotGiam.js, products.js, diemThat.js, hoaDon.js + dongHoaDon.js); Ghi chú v65 thêm dòng `GET /don/:ma → hoa_don[]`; thư App KH mục 4 | HOP_DONG_API_KH.md, thu_app_kh.md |
| Lỗi 6 — tiêu đề cảnh báo trùng; dòng tính sẵn khi tắt điểm | Tiêu đề theo kiểu đợt ("hệ số ×k lớn hơn" / "% cao hơn"); `/kho/san-pham` trả `tich_diem` của món và `tien_moi_diem` null khi quán tắt điểm; màn ẩn dòng | D15b K0b K0c K2b + VS-TIEU-DE-TRUNG · VS-KHO-TAT-DIEM · BV-KHO-TICH-DIEM · BV-KHO-AN-DONG BẮT |
| Nghi ngờ K5 — quản lý sửa / tắt đợt GIẢM | Ca D1e trực tiếp + đột biến chặn quản lý ở PUT | D1e + BV-DOT-QL-SUA-GIAM BẮT |
| Nghi ngờ — đơn App thật chưa đo | P1: đơn App trả bằng tài khoản, đợt App ×3 → dòng ×3, 7 điểm = `diem_du_kien` | P1 |
| Nghi ngờ — giuCho.js:200 kênh App qua `pos_don_app` | P1 đi qua đường này (đơn App tạo phiên kênh App rồi chốt) | P1 |
| Đơn giản — chốt UPDATE chết trong `luuDot` | Bỏ | commit 23e9c4f7 |
| Đơn giản — kho/duong.js chép cách đọc cài đặt điểm | Giữ một câu đọc, chép ĐÚNG luật của docCauHinhDiem; gom ba chỗ đọc là việc dọn ngoài mục tiêu → Phát hiện | Phát hiện |

Bằng chứng đỏ của ca thêm: `bang_chung_do.txt` mục "Vòng sửa 1" — gốc 10 đạt · 68 hỏng; code TRƯỚC vòng sửa 83 · 6 (đúng 6 ca của 6 chỗ sửa: B1c B5 K0b K0c K2b D15b);
sau vá 89 · 0. Ca xanh trên gốc trong số ca thêm: D1e (luồng hợp lệ K5), P4b · P4c (khoá luật cũ; phần ×1,5 của phép trừ có P3 đỏ trên gốc).
**Đính chính (soát 2, lỗi 4 — đếm từ danh sách ✓ thật):** còn B1c · B5 xanh trên gốc (kiểm VẮNG khoá he_so_diem). Gốc 10 đạt = 5 ca cũ (D2b P3 P9 P7 B1b)
+ 5 ca thêm (D1e P4b P4c B1c B5); B1c · B5 đỏ trên code trước vòng sửa 1.

## Soát độc lập (`/ra-soat`) — lần 2 (20.12.2026, mốc `29d03e1^..8c9ec7d3`) — chép nguyên báo cáo

Mình soát lại cả nhánh DIEM-HESO-3 trên code thật, chỉ chạy `dot_bien.py --liet-ke`, không chạy bài thử. Mình không thấy lỗi tính điểm hay tiền nào. Các chỗ vòng sửa 1 ghi đã làm đều có trong code, có ca thử kèm đột biến. Cách số tay trong tên ca đều khớp khi mình tính lại. Mình vẫn chấm KHÔNG ĐẠT vì 5 lỗi nhẹ về hồ sơ, quy trình và bằng chứng, cộng một chỗ thiếu ca thử. Đáng kể nhất: kết quả cổng PR vẫn chưa ghi, kế hoạch vẫn hứa vài ca không có trong bài, và bộ đột biến chỉ canh một trong ba vế của vị từ mới. Tất cả sửa được ngay trong phiếu, không cần chủ quán quyết.

```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. viec/DIEM-HESO-3/trang_thai.md:247 (bảng Vòng sửa 1, dòng "Lỗi 4") hứa "cổng ở cuối", nhưng mục Kiểm (:100–110) không có
   kết quả `node tu_chay/cong.js chay`. grep "cong.js" trong trang_thai chỉ ra các dòng chép báo cáo soát 1. LUAT §6.3 bắt ghi
   trước khi báo xong — lỗi 4 của soát 1 mới sửa một nửa — K6 — NHẸ (quy trình).

2. Vị từ "công tắc tích điểm đang bật" bị CHÉP, không gom một hàm (LUAT §2 "Một quy tắc — một hàm"; K4 BAN-HANG-1):
   · server/routes/orders.js:69 docCauHinhDiem (`=== 'true'` + per ≥ 1)
   · server/routes/hoaDon.js:152 inHeSo (`st.loyalty_enabled === 'true'`, chép lại ở vòng 1)
   · server/kho/duong.js:150–153 (chép lại lần thứ ba ở vòng 1)
   · server/utils/nhanDiem.js:33 dùng luật KHÁC (nhận cả '1').
   Hệ quả nếu công tắc lưu '1': cùng một tờ bill vẫn in "MÃ NHẬN ĐIỂM +N điểm" (tinhDiemNhanMa nhận '1') nhưng KHÔNG in nhãn ×k (B1c khoá đúng chiều này).
   `loaiDonTichDiem` (server/utils/diemThat.js:39) cũng chưa phải "MỘT vị từ" như chú thích :37 nói: còn ba chỗ tự viết điều kiện "đơn có tích điểm"
   — orders.js:1764 (thu nợ: `!(flash_discount > 0)`), nhanDiem.js:30 (mã bill: kiểm Flash riêng), orders.js:1522 (phát mã bill: `!goiNap && !giftBan`).
   Hôm nay cả ba cho cùng kết quả (nạp / gift không ghi nợ, không có mã bill), nên không sai số điểm.
   Trang_thai ghi việc gom là Phát hiện "ngoài mục tiêu", nhưng chính vòng 1 lại đẻ thêm hai bản chép — K4 — NHẸ (không đổi số điểm).

3. viec/DIEM-HESO-3/dot_bien.py: chỉ có VS-LOAI-DON-FLASH cho vị từ chung mới (diemThat.js:39). Hai vế `nap`, `gift` (dời từ orders.js donCoDiem
   sang đây) KHÔNG còn đột biến nào chạy được: BV-DU-KIEN-NAP / BV-DU-KIEN-GIFT của viec/DIEM-HESO-2/dot_bien.py:62–63 neo vào dòng donCoDiem cũ, nay đã
   HỎNG (trang_thai tự đo). Hành vi vẫn có bài canh (thu_DIEMHESO2.js:356 A2 "nạp → 0", :365 A2b "gift → 0"). Nhưng KHUON bổ sung 11.11 (VI-ME-1)
   bắt "chặn ở máy chủ phải có đột biến cho TỪNG vế kiểm". dot_bien.py nằm trong Phạm vi, thêm VS-LOAI-DON-NAP / -GIFT nhắm A2 / A2b của
   thu_DIEMHESO2 được ngay — K3 (TU-CHAY-5) — NHẸ (vùng điểm, thiếu bằng chứng, không thấy sai).

4. viec/DIEM-HESO-3/trang_thai.md:262 và bang_chung_do.txt mục (a) ghi "Ca XANH trên gốc trong số ca thêm: D1e · P4b · P4c". Thiếu B1c và B5:
   hai ca này kiểm VẮNG khoá he_so_diem, mà gốc chưa trả khoá đó nên cả hai xanh trên gốc.
   Đếm lại: gốc 10 đạt = 5 ca cũ (D2b P3 P9 P7 B1b) + 5 ca mới (D1e P4b P4c B1c B5).
   Hai ca này chỉ đỏ trên code TRƯỚC vòng sửa (mục b), vẫn hợp lệ theo A16, nhưng câu trong hồ sơ sai số — K1 — NHẸ.

5. viec/DIEM-HESO-3/ke_hoach.md mục 4–6 vẫn hứa ca / đột biến không có, hoặc mang nghĩa khác — cùng khuôn lỗi 1 soát lần 1:
   · :133 T20 "T20a · T20b" — bài chỉ có T20 (thu_DIEMHESO3.js:285)
   · :136 T22 "O1 · O2" — không có O2
   · :115 T6 "VS-flash-co-diem", :125 T15 "VS-he-so-nguyen" — VS-HE-SO-NGUYEN đột biến tienHangDiem, không đột biến cửa sửa món
   · :135 T21 "(khoá sẵn ở thu_P3)"
   · :150 P5 "orders.js:1690" — thực tế là đầu chú thích pay-debt, chỗ cộng điểm ở :1764
   · mục 6 :169 "Đơn chỉ gói / thẻ / nạp: không đổi (L6, P1)" — L6 là ca topping, P1 nay là đơn App
   Mục 14 và mục "Cập nhật sau soát lần 1" không đính chính các dòng này — K1 — NHẸ.

6. Thiếu khoá cho một dòng của Bảng tình huống phiếu: "Hoàn một phần, huỷ đơn SAU khi chủ quán đã đổi hệ số / đợt đã hết".
   Chỉ đền có đổi hệ số giữa lúc bán và lúc trả lại (P3, thu_DIEMHESO3.js:432–437). P4 (:438) và P9 (:443) bán rồi trả lại liền, không đổi gì ở giữa.
   Không ca nào hoàn / huỷ một đơn bán TRONG đợt sau khi đợt đã tắt. ke_hoach :121 T10 ghi "P3 · P4" như đã khoá.
   Code đọc tich_diem / tien_hang_diem đã lưu (diemThat.js tienHoanTinhDiem; huỷ trừ tổng điểm đơn) nên mình tin là đúng — K3 (thiếu khoá) — NHẸ.

NGHI NGỜ:
- HOP_DONG_API_KH.md "Ghi chú v65" hứa `GET /don/:ma → hoa_don[]` có "×1,5" trong `trai`, nhưng không ca nào gọi cửa App này. Chỉ suy ra được vì
  utils/dongHoaDon.js:61 gọi cùng dungHoaDon.
- Nhãn ×k vẫn in trên tờ của đơn sẽ không ra điểm thật: đơn trả hết bằng quà chào mừng (tienTraDon trừ qua_amount), đơn đã huỷ khi in lại.
  Chỉ là chữ in; phiếu 5B không nêu hai trường hợp này.
- T21b (thu_DIEMHESO3.js:661–666) khoá luôn chuyện lỗi ghi điểm thì đơn hoàn tất mà mất điểm im lặng (luật LOY-1 có sẵn, orders.js:1453–1465).
  Phiếu ghi "(một giao dịch)"; điểm đúng là ghi trong cùng giao dịch nhưng lỗi bị nuốt. Không phải hồi quy của việc này.
- Dòng Đối soát diem_he_so (utils/doiSoat.js:230–235) lấy giá dot_unit_price/unit_price (bỏ qua giá hạng) và "tiền mỗi điểm" HIỆN TẠI. Đã ghi "ước", chấp nhận được.

K4 — đã đếm:
- docDotNgay: 2 chỗ gọi (orders.js:810, products.js:72), cả hai đã đổi; grep docDotChay trong server, cong_cu, client/src = 0 chỗ.
- Ghi tich_diem lúc bán:
  · orders.js:555 (món), topping.js:78 (topping): đợt áp một vòng ở orders.js:814 cho mọi dòng product_id > 0.
  · gói :589 / thẻ :625: giữ 1.
  · nạp / gift: NULL — đơn riêng, kiểm ở orders.js:295 và :308.
  · sàn: kenh/duLieu.js:74, 80 giữ 0.
- Đọc trực tiếp pos_dot_giam ngoài utils/dotGiam.js: chỉ routes/dotGiam.js:44 (cổng quyền) và backup.js:96 — đợt điểm không lọt vào giá.
- So sánh tich_diem dạng số nguyên: chỉ bat_bien.js:195 (= 0) và :203, đã đổi sang bậc 0,5.
- "Đơn có tích điểm": 2 chỗ dùng vị từ chung, 3 chỗ tự viết (xem lỗi 2).

K5 — luồng hợp lệ, không thấy chặn oan:
- Bill: đơn có SĐT (B1), không SĐT (B4), in lại (P6), topping ×k (thu_HD1 G86). Dòng 0đ lấy từ gói (B5), Giờ vàng, tắt điểm (B1b) không có nhãn — đúng.
- Kho: quán bật / tắt điểm (K0, K0b); món tắt / bật (K0c); món mới (sp null) vẫn hiện dòng tính sẵn. Màn không gửi tich_diem về (oCua không có khoá này).
- PUT đợt:
  · Chủ quán sửa / tắt đợt điểm: D4b, D9, T20.
  · Quản lý sửa / tắt đợt GIẢM: D1e, kèm đột biến BV-DOT-QL-SUA-GIAM.
  · Quản lý chạm đợt điểm → 403 (D1c); đổi kiểu đợt → 400 (D11).
  · Kiểu đợt không đổi được, nên đọc `cu` ngoài giao dịch không gây đua.

ĐƯỜNG TIỀN:
- Không trường điểm nào máy chủ tin client gửi: P8 khoá. k đợt kiểm ở utils/dotGiam.js:61, chỉ chủ quán ghi (routes/dotGiam.js:37, 49).
- donCoDiem: cũ `!!phone && !flashApplied && !goiNap && !giftBan`, mới (orders.js:1082) `!!phone && loaiDonTichDiem({flash, nap, gift})`,
  với loaiDonTichDiem = `!flash && !nap && !gift` — tương đương từng vế, KHÔNG đổi hành vi điểm.
- Phép tính: số nguyên ×2 rồi chia một lần bằng BigInt (diemThat.js:56–66).
- Số tay mình tự tính lại đều khớp: L3, L4, L4b, L6, L6g, L6g2, L6b, P3, P4, P4b, P4c, S1, D5, D7, P1, L7 (855.033.193).

P1: client/dist/index.html trỏ assets/index-CMmgkKH2.js. Lần sửa src cuối và dist cùng commit ab620dcc.
Bundle có "+ Đợt nhân điểm" (1), "Tất cả món" (2), "hệ số ×k lớn hơn" (1), "nhan_he_so" (5), "tien_moi_diem" (2), "tich_diem" (5), "Điểm nhờ hệ số" (1).

ĐƠN GIẢN:
- client/src/pages/CaiDat/DotGiam.jsx:12 và dotGiamTinh.js:5 nhập hàm của màn khác (pages/Kho/chung.js). Phần dùng chung nên ở utils/ (LUAT §3).
- Kiểu viết "1,5" ở hai nơi: Kho/chung.js chuHeSo và utils/hoaDon.js:323 `.replace('.', ',')`.
- Hằng 10 chép ở client (Kho/chung.js:44); có bài thử K2 / H8 canh nên chấp nhận được.
- Quy tắc đối soát cho tính năng mới: có (dòng diem_he_so + I8 bậc 0,5, trần 10).

NGHIỆM THU:    13/13 mục có bằng chứng · mục thiếu: không (2A, 3A phần giao diện chỉ dò chuỗi — yếu)
  NT1 số lẻ nửa + làm tròn một lần + dữ liệu cũ: L1 L2 L3 L5 L7 — có
  NT2 (đổi theo 1B: chỉ trần cứng 10): L7b, L8b, L2 (10,5 / 11), D10, D10b — có
  NT3 đợt: D1–D12, D3, D4/D4b, D6, D8a/b, P2 — có
  NT4 mọi đường cùng hàm: S1a, D7, P1, P2, P2b, P5, P3, P4, P9, S1, P7 — có (thiếu ca hoàn / huỷ sau đổi, xem lỗi 6)
  NT5 /api/kh: A1, A1b, A1c, A2 + thu_app_kh.md — có
  NT6 bỏ dòng ×2: C1; grep "therapy|trị liệu nhân đôi" trong server + client/src = 0 chỗ — có
  NT7 Đối soát: S0b, S1, S3, S3b — có
  1B: L7b, L8b, D10b — có
  2A: D14 (phép thuần), D15 (dò chuỗi) — có, yếu
  3A: D15 (dò chuỗi), D1, D1c, D11, D11b — có, yếu
  4A: D3, D4b — có
  5B: B1, B1b, B1c, B2, B2b, B3, B3b, B4, B5, P6 + thu_HD1 G86 — có
  Kho dòng tính sẵn: K0, K0b, K0c, K1, K1b, K2, K2b — có

CHƯA SOÁT ĐƯỢC:
- Không chạy thu_DIEMHESO3.js, đột biến, npm test, --day-du hay cong.js. Số 89·0 và 49/49 BẮT là số phiên chính ghi; mình chỉ đếm danh sách đột biến (49 tên).
- Không kiểm trên Turso thật (cột INTEGER chứa 1.5).
- Màn DotGiam.jsx, SanPham.jsx, DoiSoat.jsx: chỉ có bài dò chuỗi — cần chủ quán thử tay.
- Khôi phục trang "Chi tiết đơn" (tich_diem 1.5) vào máy trống: CHƯA KIỂM, phiên chính đã tự ghi.

BÀI HỌC:
- KHOÁ: bài thử đọc ke_hoach.md — mọi mã ca trong cột "Ca khoá" của Bảng tình huống phải có `k('<mã> ` trong bài mới, hoặc ghi CHƯA KIỂM.
  Soát 1 đã đề nghị khoá này; lần 2 vẫn lọt T20a / T20b / O2.
- KHOÁ: dot_bien.py tự đối chiếu — mỗi vế `&&` / `||` của một vị từ máy chủ trong diff (vd loaiDonTichDiem) phải có một đột biến gỡ đúng vế đó.
- NGUYÊN TẮC (K4): sửa "lệch luật đọc" bằng cách GỌI một hàm chung đặt ở utils/, không chép thêm một bản "cho giống". Vòng 1 sửa lệch bằng cách đẻ thêm 2 bản chép.
- NGUYÊN TẮC (K1): câu "ca xanh trên gốc" phải lấy từ danh sách ✓ thật của lần chạy, không liệt kê theo trí nhớ.
```

Không dùng thông tin nào từ memory: ảnh chụp memory của phiên này rỗng.

## Vòng sửa 2 (20.12) — xử lý từng điểm của soát lần 2
| Điểm soát | Xử lý | Bằng chứng |
|---|---|---|
| Lỗi 1 — kết quả cổng PR chưa ghi | Cổng `node tu_chay/cong.js chay` chạy ở HEAD sạch SAU lần sửa cuối (bước 11.4) — kết quả chép NGUYÊN vào mục "Cổng" cuối file trước dòng `HEAD ĐÃ KIỂM`; chưa báo xong trước khi có dòng đó | mục Cổng (cuối file) |
| Lỗi 2 — luật công tắc tích điểm chép 3 chỗ | MỘT hàm `tienMoiDiem` (utils/diemThat.js) — lúc bán (`docCauHinhDiem`), bill (`hoaDon.js`, nay đọc thêm "tiền mỗi điểm": cài sai → không nhãn, như lúc bán không cộng điểm), màn Kho (`kho/duong.js`) cùng gọi. Thu nợ (`orders.js` pay-debt) gọi vị từ chung `loaiDonTichDiem` (tương đương: nạp / gift không ghi nợ). Chú thích hàm ghi rõ hai chỗ cố ý không gọi (phát mã bill, nhập mã bill) và lý do. `nhanDiem.js` (luật '1', mã lỗi riêng) → Phát hiện, việc sau | B1d + VS-TIEN-MOI-DIEM-0 · VS-BILL-TIEN-MOI-DIEM · VS-THU-NO-FLASH BẮT; K0 K0b xanh (BV-TIEN-MOI-DIEM · VS-KHO-TAT-DIEM nối neo mới, BẮT) |
| Lỗi 3 — vế `nap`, `gift` của vị từ chung không có đột biến | Thêm VS-LOAI-DON-NAP / VS-LOAI-DON-GIFT nhắm bài thu_DIEMHESO2 (A2 · A2b · A5) — `dot_bien.py` chạy đối chứng cho từng bài | BẮT (đỏ A2 A5 / A2b A5); đối chứng thu_DIEMHESO2 43 · 0 |
| Lỗi 4 — "ca xanh trên gốc" thiếu B1c · B5 | Đính chính ở `bang_chung_do.txt` (mục a vòng 1) và mục Vòng sửa 1 ở trên, đếm từ danh sách ✓ thật; vòng 2 chép nguyên danh sách ✓ của lần chạy gốc | bang_chung_do.txt |
| Lỗi 5 — kế hoạch hứa ca / đột biến không có | Đối chiếu BẰNG MÁY mọi mã ca mục 4–6 với tên ca trong bài → bảng "Đính chính sau soát lần 2" ở cuối `ke_hoach.md` (T6, T10, T15, T20, T21, T22, P5, S2, mục 6, M2/M2b/M5b, tên đột biến) | ke_hoach.md |
| Lỗi 6 — thiếu ca hoàn / huỷ sau khi đợt đã tắt | P4d: B bán trong đợt ×4 (25.000 → 10 điểm, dòng [4]); TẮT đợt; hoàn có duyệt 10.000 → trừ ceil(10 × 10.000 / 25.000) = 4 → còn 6; đơn thứ hai huỷ → 0. Đường hoàn / huỷ không đổi code (đọc số lưu) → ca khoá, không đột biến riêng | P4d (đỏ trên gốc; VS-DOT-CONG-DON cũng làm P4d đỏ) |
| Nghi ngờ — `GET /don/:ma → hoa_don[]` chưa có ca | A3: đơn App thật trong đợt App ×3 → `hoa_don[]` đúng một dòng món, kết thúc " ×3" | A3 (đỏ trên gốc; BV-BILL-HE-SO · BV-NHAN-TEN làm A3 đỏ) |
| Nghi ngờ — nhãn trên đơn trả bằng quà / đơn huỷ; T21b mất điểm im lặng; Đối soát "ước" | Giữ như phiếu / luật cũ → Phát hiện | Phát hiện |
| Đơn giản — DotGiam.jsx, dotGiamTinh.js nhập hàm từ `pages/Kho/chung.js`; "1,5" viết ở hai nơi | Giữ: chuyển sang `utils/` là dời file của màn Kho đang dùng (thêm rủi ro, không đổi hành vi) — ghi Phát hiện cho việc dọn sau | — |

Bằng chứng đỏ vòng 2 (`bang_chung_do.txt` mục "Vòng sửa 2"): gốc 11 đạt · 70 hỏng (A3, P4d đỏ); code TRƯỚC vòng 2 (41df0b11) 91 · 1 — đúng B1d; sau vá 92 · 0.
`SỐ CA cong_cu/thu_DIEMHESO3.js: 92`.

## Soát độc lập (`/ra-soat`) — lần 3 (20.12.2026, mốc `29d03e1b^..220be7d3`) — chép nguyên báo cáo

Mình đã soát lần 3 cả nhánh DIEM-HESO-3 trên code thật. Mình tự chạy `node cong_cu/thu_DIEMHESO3.js`, ra **92 đạt · 0 hỏng**. Kiểm bằng máy thì cả 54 neo đột biến đều khớp đúng số lần ghi sẵn. Mình tính tay lại L3, L6g, P4d, KB34, đều khớp. Mình không thấy lỗi tính điểm hay tiền nào, và mọi điểm của soát 1 và 2 đều đã có trong code. Mình vẫn chấm KHÔNG ĐẠT vì còn 2 lỗi nhẹ:
- Chỗ gọi hàm chung mới ở lúc bán (`orders.js` docCauHinhDiem) chưa có đột biến riêng.
- Tên ca P4d hứa nhiều hơn điều nó thật sự kiểm.

Cả hai không đụng tiền, điểm hay bảo mật. Theo LUAT §6.5, máy làm luôn vòng sửa 4 trong phiếu, không cần hỏi bạn.

```
KHÔNG ĐẠT  (chỉ còn lỗi NHẸ — đủ điều kiện vòng sửa 4 theo LUAT §6.5)

LỖI TÌM ĐƯỢC:
1. server/routes/orders.js:68 `const per = tienMoiDiem(loy)` (vòng 2 viết lại dòng này)
   — Đây là chỗ gọi quan trọng nhất của hàm chung mới (đường cộng điểm thật), nhưng không có dòng nào trong bảng "chỗ vá → đột biến"
     (trang_thai.md) và không có đột biến nào trong viec/DIEM-HESO-3/dot_bien.py. Hai chỗ gọi kia đều có: hoaDon.js:152 có VS-BILL-TIEN-MOI-DIEM,
     kho/duong.js:152 có BV-TIEN-MOI-DIEM và VS-KHO-TAT-DIEM.
   — VS-TIEN-MOI-DIEM-0 (sửa diemThat.js:47 `per >= 1` → `>= 0`) chỉ bị B1d bắt, mà B1d chỉ đo bill
     (thu_DIEMHESO3.js:557–561). Vế "tiền mỗi điểm ≥ 1" ở LÚC BÁN không ca nào khoá. Mình đã grep mọi cong_cu/thu_*.js:
     ca "earn_per_amount 0" chỉ có ở thu_KH1:801 (cửa /nhan-diem, nhanDiem.js), thu_DIEMMON1:408 (I8) và B1d (bill).
   — Sửa gọn: thêm `VS-BAN-CONG-TAC` thay `tienMoiDiem(loy)` → `parseInt(loy.loyalty_earn_per_amount, 10)` ở orders.js. Đột biến này sẽ bị
     thu_DIEMHESO2 A2 bắt (:353–358: "tích điểm tắt → diem_du_kien 0"). Nếu muốn khoá cả vế ≥ 1 thì thêm một ca báo giá / bán khi per = '0' → 0 điểm.
   — K3/K4 (KHUON K4 "gom về hàm chung → mỗi CHỖ GỌI là chỗ vá riêng"; bổ sung 11.11 VI-ME-1 "đột biến cho TỪNG vế") — NHẸ.
     Hành vi giống hệt luật cũ (orders.js trước vòng 2: `!== 'true' || !isFinite || per < 1`), không sai điểm.
2. cong_cu/thu_DIEMHESO3.js:452–462 (P4d) + viec/DIEM-HESO-3/ke_hoach.md "Đính chính sau soát lần 2", dòng T10
   — Chú thích và kế hoạch nói P4d khoá "trừ theo số lưu lúc bán, không tính lại theo hệ số hiện tại". Nhưng với hoàn KHÔNG gắn dòng (không đền),
     hệ số triệt tiêu về mặt toán:
     · tienHoanTinhDiem (diemThat.js:149–151) trả tu = hoàn × tienDiem, mau = tiền trả.
     · diemTruKhiHoan (:100–105) ra ceil(điểm × hoàn / tiền trả), không phụ thuộc hệ số.
     · Huỷ thì trừ hết.
     Nên P4d không phân biệt được "đọc hệ số lúc bán" với "tính lại theo hệ số hiện tại" ở phép trừ. Nó chỉ khoá "điểm đã cộng (đọc sổ earn)
     + phép trừ theo tỉ lệ". Đỏ trên gốc là do gốc không tạo được đợt (bước dựng ca), không phải do phép trừ. Phần hệ số lúc bán thật sự chỉ
     có nghĩa ở đền gắn dòng, và phần đó P3 khoá (:441).
   — K3 ("tên ca nói một đằng, máy kiểm một nẻo") + K1 (lời hồ sơ) — NHẸ. Sửa chữ của ca, chú thích và dòng T10; không cần đổi code.

NGHI NGỜ:
- server/utils/doiSoat.js:233 + :266: dòng Đối soát đọc thẳng `loyalty_earn_per_amount` (so()/Number), không qua tienMoiDiem. Chú thích
  "MỘT luật đọc công tắc" ở diemThat.js:42–44 chỉ kê 3 chỗ gọi và nhanDiem.js. Mình nghĩ đọc thẳng là ĐÚNG, vì Đối soát đếm điểm đã phát
  trong kỳ, kể cả khi bây giờ đã tắt. Chỉ nên ghi thêm vào chú thích cho khỏi hiểu lầm.
- Nhãn ×k in theo công tắc LÚC IN, kể cả trên đơn trả hết bằng quà hoặc đơn đã huỷ (hoaDon.js:148–152). Đã ghi Phát hiện; phiếu 5B không nêu.

1. K3 — bài thử có giá trị không:
   · Chạy HEAD: 92 · 0, khớp `SỐ CA cong_cu/thu_DIEMHESO3.js: 92` (bang_chung_do.txt:155).
   · Bằng chứng đỏ vòng 2 (bang_chung_do.txt "Vòng sửa 2"):
     · gốc 11 · 70; A3 và P4d đỏ, kèm danh sách ✓ chép thật;
     · code trước vòng 2 (41df0b11) 91 · 1, đúng B1d — B1d đỏ vì đúng lỗi cũ (bill chép luật riêng);
     · sau vá 92 · 0.
   · Kiểm vắng mặt mẫu nguy hiểm:
     · B1d (:557–561) và B1c (:552–556) kiểm VẮNG khoá he_so_diem;
     · A3 (:364–368) kiểm hành vi thật `/ ×3$/` trên cửa App.
   · Marker suông không làm xanh được, vì không ca nào dò marker cho phần vòng 2.
   · 54/54 neo khớp đúng số lần: mình nạp DOT_BIEN và đếm từng chuỗi trên HEAD, 0 lệch.
   · dot_bien.py (:131–186) có đối chứng cho từng bài và luật sập rõ (LẠC / HỎNG). Mình không chạy đột biến; số 54/54 BẮT là số phiên chính ghi.
   · Thiếu: lỗi 1 và lỗi 2 ở trên.
2. K4 — đường song song:
   · grep `loyalty_enabled|loyalty_earn_per_amount` trong server: 6 file.
     · orders.js:66 → tienMoiDiem
     · hoaDon.js:123 → tienMoiDiem
     · kho/duong.js:151 → tienMoiDiem
     · nhanDiem.js:33–37: luật cũ nhận '1', đã ghi Phát hiện. Settings.jsx:455 chỉ ghi 'true' / 'false' — đã đọc, đúng.
     · doiSoat.js:233: đọc thẳng, xem phần nghi ngờ.
     · database.js:1282: seed.
   · grep `loaiDonTichDiem`: orders.js:1082 (bán / báo giá), :1764 (thu nợ — vòng 2), hoaDon.js:152. Hai chỗ cố ý không gọi:
     · orders.js:1522 phát mã bill (đơn Flash vẫn có mã);
     · nhanDiem.js:30 (mã lỗi riêng).
     Cả hai đã ghi trong chú thích diemThat.js:37–41.
   · Thu nợ chỉ truyền vế flash. Mình đã kiểm orders.js:300 và :310: nạp và gift chặn `debt_amount > 0`, nên tương đương thật.
   · grep `tich_diem` so số: doiSoat.js:234 (> 1), bat_bien.js:195/198/203 (đã đổi sang bậc 0,5) — đủ.
   · grep `pos_dot_giam`: chỉ utils/dotGiam.js, routes/dotGiam.js:44 và backup.js:96–97 — đợt điểm không lọt vào bản đồ giá.
3. K5 — luồng hợp lệ qua điều kiện mới (vòng 2):
   · Bill khi per hợp lệ:
     · đơn có SĐT: B1;
     · không SĐT: B4;
     · in lại: P6;
     · App hoa_don[]: A3;
     · topping: thu_HD1 G86.
   · Kho khi quán bật / tắt: K0, K0b; món bật / tắt: K0c.
   · Thu nợ đơn thường → cộng điểm: P5 (:448). thu_P2223 đối chứng xanh 45 · 0 (số ghi).
   · Không thấy chặn oan.
4. K1 — các câu trong hồ sơ, mình đã đối chiếu:
   · "orders.js:1764 chỗ cộng điểm thu nợ" — đúng;
   · "Settings.jsx:455 chỉ ghi true/false" — đúng;
   · "nạp/gift không ghi nợ" — orders.js:300, 310, đúng;
   · danh sách ✓ trên gốc trong bang_chung — hợp lý với ca kiểm vắng.
   · Sai: câu của P4d / T10 (lỗi 2).
5. Đường tiền:
   · Không trường điểm nào máy chủ tin số client gửi: P8 khoá (:386).
   · k của đợt chỉ chủ quán ghi (routes/dotGiam.js:37 POST, :43–49 PUT đọc kiểu đợt đang có), kiểm ở utils/dotGiam.js:61.
   · Hệ số món kiểm ở kho/mon.js:84–86.
   · Phép tính số nguyên ×2 + BigInt một lần (diemThat.js:61–75).
   · Hoàn / đền đọc tich_diem / tien_hang_diem đã lưu (:116–152).
   · Giờ ghi đều qua getNow. Không đụng ban_mau_pos/. Không xoá trường /api/kh.
6. P1: vòng 2 không đổi client/src (git log -1 -- client/src = ab620dcc = git log -1 -- client/dist). index.html trỏ index-CMmgkKH2.js.
   Bundle có "nhan_he_so" và "Tất cả món" (×2). Đạt.
7. NGHIỆM THU:    13/13 mục có bằng chứng · mục thiếu: không
   NT1 số lẻ nửa, tròn một lần, dữ liệu cũ: L1 :209, L3 :477, L5 :195, L7 — có
   NT2 → 1B trần cứng 10: L7b :199, L2 :219 (10,5 / 11), L8b :223 (10 qua), D10 :258, D10b :261 — có
   NT3 đợt (kênh, ngày tạo phiên, số lớn hơn, mã bill ×2, Giờ vàng 0): D1–D12, D7 :351, D8a/b :422–424, D9 :399, D6 :333, P2 :432 — có
   NT4 mọi đường cùng hàm: S1a :287, P1, D7, P2 / P2b :432–435, P5 :448, P3 :441, P4, P4d, P9, S1 :293, P7 :522 (I8) — có
   NT5 /api/kh: A1 :372, A1b :374, A1c :378, A2 :380, A3 + thu_app_kh.md — có
   NT6 bỏ dòng ×2: C1 :633 (Settings.jsx đã xoá khối, database.js bỏ therapy) — có
   NT7 Đối soát: S0b, S1 :293, S3 :297, S3b :300 — có
   1B: L7b, L8b, D10b — có
   2A "+ Tất cả món": D14 :618 (phép thuần), D15 :627 (dò chuỗi) — có, phần màn yếu
   3A hai nút / nhãn / kiểu cố định: D15, D1 :240, D1c :254, D11, D11b :268 — có, phần màn yếu
   4A số lớn hơn: D3 :315, D4b :323 — có
   5B nhãn bill: B1–B5, B1c, B1d, P6 :584, A3, thu_HD1 G86 — có
   Kho dòng tính sẵn: K0, K0b, K0c, K1, K1b, K2 :603, K2b — có
   Bảng tình huống lỗi của phiếu (10 dòng):
   · Đủ ca: T1 / D9 / D8; D4 / D5 / D6; L4 / L4b / L6g; P3 / P4d / P4b / P4c; P2 / T13; L2 / D10; L9 / D1;
     T20 / T21 / T21b; L5 / O1 / O3 / O3b; P8.
   · Riêng "khôi phục trang Chi tiết đơn" đã ghi CHƯA KIỂM.
8. Đơn giản:
   · tienMoiDiem gom gọn, đúng chỗ (utils/diemThat.js:45–48).
   · Nhỏ: kho/duong.js:150–152 đặt tên mảng dòng cài đặt là `per`, trùng nghĩa với "tiền mỗi điểm" ở chỗ khác → đổi tên `caiDat`.
   · Đã ghi Phát hiện:
     · DotGiam.jsx:13 và dotGiamTinh.js:5 nhập hàm từ pages/Kho/chung.js (nên dời sang utils/, LUAT §3);
     · "1,5" viết hai nơi (Kho/chung.js:48 chuHeSo, utils/hoaDon.js:323).
   · Quy tắc đối soát cho tính năng mới: có — dòng diem_he_so (doiSoat.js:230–235, 265–266) + I8 bậc 0,5, trần 10 (bat_bien.js:188, 203).

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test, --day-du, đột biến, thu_DIEMHESO2 / thu_P2223 (theo lệnh giao). Số 247·0·2, 54/54 BẮT, đối chứng 43·0 / 45·0 là số
  phiên chính ghi.
- Cổng `node tu_chay/cong.js chay`, soát bảo mật (8b), báo cáo 7 mục và ## Bài học chưa có trong trang_thai.md. Theo /lam-viec, cổng ở bước 11.4,
  soát bảo mật ở 8b, báo cáo ở 10 — đều sau bước soát này, nên chưa tính là lỗi. Nhưng phải có đủ trước khi báo xong.
- Turso thật: cột INTEGER chứa 1.5 — chỉ thử trên libsql cục bộ.
- Màn DotGiam.jsx, SanPham.jsx, DoiSoat.jsx: chỉ có bài dò chuỗi, cần chủ quán thử tay.

BÀI HỌC:
- KHOÁ: dot_bien.py (hoặc cổng A17) tự đối chiếu: mỗi chỗ GỌI một hàm chung vừa gom trong diff phải có ít nhất một đột biến neo ở chính
  chỗ gọi đó. Lần này hoaDon.js và kho/duong.js có, orders.js thì không.
- NGUYÊN TẮC (K3): trước khi viết tên ca "khoá X không đổi khi Y đổi", tính xem Y có thật sự đi vào công thức của X không. Hệ số triệt tiêu
  trong phép trừ khi hoàn không gắn dòng, nên ca đó chỉ khoá "đọc sổ đã lưu".
```

Memory: không dùng thông tin nào từ memory (ảnh chụp của phiên này rỗng). Không có ghi chú mới nào cần lưu.

## Vòng sửa 4 (20.12) — LUAT §6.5: soát lần 3 chỉ còn lỗi NHẸ (không tiền / điểm / ví / bảo mật / ngoài Phạm vi / file Cấm) → sửa ngay trong phiếu, không gọi agent soát nữa
| Điểm soát 3 | Xử lý | Bằng chứng |
|---|---|---|
| Lỗi 1 — chỗ gọi tienMoiDiem LÚC BÁN (`orders.js` docCauHinhDiem) không có đột biến; vế "≥ 1" lúc bán không ca nào khoá | Ca B1e (cùng cài 0: tính thử quầy → diem_du_kien 0; bán thật → đơn tạo được, 0 điểm) + đột biến VS-BAN-CONG-TAC (chép luật riêng, bỏ vế ≥ 1) và VS-BAN-TAT-DIEM (bỏ vế công tắc, nhắm A2 thu_DIEMHESO2) | VS-BAN-CONG-TAC BẮT (đỏ B1e) · VS-BAN-TAT-DIEM BẮT (đỏ A2) · VS-TIEN-MOI-DIEM-0 nay đỏ B1d B1e |
| Lỗi 2 — tên / chú thích P4d hứa "không tính lại theo hệ số hiện tại" | Sửa chữ ca + chú thích: P4d khoá "trừ theo điểm ĐÃ CỘNG + tỉ lệ tiền hoàn" (hoàn không gắn dòng: hệ số triệt tiêu); phần hệ số lúc bán do P3 khoá. Dòng T10 ở `ke_hoach.md` (bảng đính chính) sửa theo | thu_DIEMHESO3.js, ke_hoach.md; P4d vẫn đỏ trên gốc |
| Nghi ngờ — Đối soát đọc thẳng "tiền mỗi điểm" | Giữ (đúng: đếm điểm đã phát trong kỳ); ghi lý do vào chú thích `tienMoiDiem` | diemThat.js |
| Đơn giản — `kho/duong.js` tên biến `per` | Đổi `caiDat`; neo BV-TIEN-MOI-DIEM / VS-KHO-TAT-DIEM nối theo | hai đột biến BẮT |

Bằng chứng (`bang_chung_do.txt` mục "Vòng sửa 4"): gốc 12 đạt · 70 hỏng (P4d đỏ; B1e xanh — khoá hành vi cũ, phần đỏ ở đột biến); sau vá 93 · 0. `SỐ CA cong_cu/thu_DIEMHESO3.js: 93`.
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
Lần 1 (20.12, subagent độc lập, lời nhắc `/soat-bao-mat`, mốc `29d03e1b^..d2a37fe6`). Lỗ hổng trước lọc: 0 → không cần bước lọc → sau lọc: 0. Báo cáo chép nguyên:

**Kết luận: không tìm thấy lỗ hổng bảo mật nào đạt ngưỡng (≥ 0,8) trong nhánh `viec/DIEM-HESO-3`.**

Mình chỉ đọc. Không sửa file, không commit, không push, không chạy bài thử. Phạm vi soát: `git diff 29d03e1b^ HEAD -- server client/src HOP_DONG_API_KH.md` (22 file, +234/−96), cùng các file liên quan quanh đó.

### Những vùng đã soát và lý do không xếp thành lỗi

**1. Cổng quyền đợt nhân điểm — `server/routes/dotGiam.js:14-50`**
- Cửa tạo đợt mới (POST) dùng `dotGiam.laDotDiem(req.body)`. Đây cũng là vị từ mà `kiemDot` dùng (`server/utils/dotGiam.js:37` và `:65`), nên cổng quyền và bước kiểm dữ liệu không lệch nhau.
  - Thử các giá trị lạ cho `he_so_diem`: `false`, `0`, chuỗi đều bị coi là "đợt điểm". Người không phải chủ quán gửi lên thì bị chặn 403; chủ quán gửi lên thì `heSoDiemHopLe` trả 400.
- Cửa sửa đợt (PUT) đọc kiểu đợt đang lưu trước khi kiểm. Nếu đợt cũ hoặc thân yêu cầu là đợt điểm mà người gửi không phải chủ quán thì trả 403. Nếu thân yêu cầu đổi kiểu đợt thì trả 400 `DOT_DOI_KIEU`.
  - Câu UPDATE ở `utils/dotGiam.js:124` ghi `he_so_diem` từ `kiemDot`. Vì kiểu khớp với kiểu đã lưu, quản lý không thể biến một đợt giảm giá thành đợt nhân điểm.
  - Khe hở giữa lúc đọc và lúc ghi không khai thác được, vì kiểu đợt không đổi qua cửa nào.
- Grep toàn `server/` những chỗ ghi vào `pos_dot_giam` / `pos_dot_giam_mon`: chỉ có `luuDot` (`utils/dotGiam.js:120-130`) và cửa khôi phục sao lưu. Cửa khôi phục chỉ chủ quán dùng được (`routes/backup.js:545`, `:577`).

**2. Máy chủ tự tính điểm, không tin số máy khách gửi — `server/routes/orders.js:552`, `:810-814`, `:1082`, `:1764`**
- `tich_diem` của dòng lấy từ món trong CSDL. Hệ số đợt lấy từ `docDotNgay` trong CSDL, theo kênh của phiên phía máy chủ. `heSoBan` kẹp hệ số tối đa ở 10 (`server/utils/diemThat.js:329-330`).
- Thân yêu cầu không có trường nào chạm vào hệ số.
- `loaiDonTichDiem` chỉ gom lại các điều kiện cũ: không Flash / không nạp / không bán gift card. Điều kiện không bị nới.

**3. Đợt nhân điểm không lọt vào bảng giá — `server/utils/dotGiam.js:44-56`**
- Dòng có `he_so_diem` khác NULL chỉ vào bản đồ `diem`; bản đồ `gia` chỉ lấy dòng có `he_so_diem` NULL.
- Grep `docDotChay` không còn chỗ gọi nào, nên không có đường nào đọc dòng `pt 0` của đợt điểm thành giảm giá.

**4. `heSoDiemHopLe` — `server/utils/diemThat.js:325`**
- Đã xét `typeof number`, NaN, Infinity, số âm, bậc 0,5.
- Cửa ghi món (`server/kho/mon.js:84`) vẫn giữ nguyên quyền như cũ. Quản lý đã được đặt hệ số món từ DIEM-HESO-2; nhánh này chỉ nâng trần từ 5 lên 10 theo quyết định của chủ quán, không mở thêm quyền mới.

**5. Phép tính số nguyên lớn — `server/utils/diemThat.js:66-76`**
- `nhanChia` dùng BigInt. Không có đường nào cho kẻ tấn công điều khiển đầu vào.

**6. SQL — `server/utils/doiSoat.js:230-235`, `:255`; `server/utils/dotGiam.js:39`, `:85-89`, `:120-125`**
- Mọi giá trị đều đi qua tham số `?`. Phần nội suy chuỗi chỉ ghép dãy `?` theo số lượng `ids`.
- Đã đếm lại số cặp tham số: 17 cặp khớp với 17 truy vấn con dùng `tu`, `den`.

**7. Lộ dữ liệu**
- `/api/kh/menu` (`server/routes/kh/index.js:96-98`) chỉ trả `{ he_so, den }` của đợt, không trả id hay tên đợt.
- `dot_diem` chỉ thêm khi menu được gọi với `cho === 'app'` (`server/routes/products.js:104`).
- Hoá đơn (`server/routes/hoaDon.js:161`, `:173`, `:182`) đọc thêm hai khoá công khai `loyalty_*` và chỉ thêm số `he_so_diem` vào dòng của chính đơn đó. Phân quyền đọc hoá đơn của App KH không đổi.
- Màn Kho (`server/kho/duong.js:54-59`) cần quyền `QUAN_LY` và chỉ trả số "bao nhiêu tiền = 1 điểm".

**8. Giao diện — `client/src/utils/hoaDon.js:322-325`, `pages/CaiDat/DotGiam.jsx`, `pages/Kho/*`, `components/DoiSoat.jsx`**
- Nhánh không thêm `dangerouslySetInnerHTML` hay `innerHTML`.
- Nhãn `×k` ghép từ mẫu chữ trong Cài đặt (do chủ quán đặt) và một con số máy chủ gửi. Không có chuỗi nào từ khách đi vào nhãn này.

**9. Bước nâng cấp `server/nang_cap/101_he_so_le.js`**: chỉ thêm cột qua `themCot`, không có đầu vào từ bên ngoài.

**10. Đã đối chiếu với các tiền lệ riêng của kho:**
- Nhánh không thêm webhook nào.
- Không có số tiền / điểm nào lấy từ máy khách.
- Không có chỗ đọc dữ liệu người khác qua tham số.
- Không thêm mã ngắn nào.
- Không lộ khoá, PIN hay token.

### Ghi chú ngoài phạm vi bảo mật (không phải lỗ hổng)
- Quản lý vẫn tự đặt được hệ số món tới ×10 ở Kho › Món. Về mặt "khách được bao nhiêu điểm", việc này tương đương một đợt nhân điểm vĩnh viễn trên món đó, trong khi đợt nhân điểm lại chỉ chủ quán làm được. Quyền này đã có từ DIEM-HESO-2 (`QUYET_DINH_CHU_QUAN.md:522`) và nhánh không đổi quyền, nên mình không xếp vào lỗi. Nếu chủ quán muốn đợt và hệ số món theo cùng một luật quyền, nên ghi thành một Phát hiện để chủ quán quyết.

Mình không đọc bộ nhớ (memory) cho việc này, và không có điều gì mới cần lưu.

SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu — đếm từng mục (phiếu + duyệt kế hoạch 20.12)
| Mục | Bằng chứng | Có / thiếu |
|---|---|---|
| NT1 số lẻ bậc 0,5, làm tròn MỘT lần, dữ liệu cũ | L1 · L3 (số tay) · L5 (dòng NULL / 1 / 3) · L7 (BigInt) · L4 · L4b · L6 · L6g · L6g2 + VS-LAM-TRON-TUNG-DONG · VS-HE-SO-NGUYEN · VS-BO-BIGINT · VS-DONG-CU · VS-GOI-BAC-NUA | có |
| NT2 → 1B trần cứng 10, bậc 0,5 | L7b · L2 (10,5 / 11 → 400) · L8b · D10 · D10b + VS-TRAN-10 · VS-BUOC-NUA-SAI · VS-I8-TRAN-LECH | có |
| NT3 đợt nhân điểm (kênh, ngày tạo phiên, tắt, số lớn hơn, Giờ vàng 0, món tắt điểm) | D1–D12 · D8a/b · D9 · D6 · D13 + nhóm đột biến VS-DOT-* / BV-DOT-* | có |
| NT4 mọi đường cùng hàm (quầy, App, phiên chờ, mã bill, thu nợ, đền, hoàn, huỷ, I8) | S1a · D7 · P1 · P2 · P2b · P5 · P3 · P4 · P4b · P4c · P4d · P9 · T21 · T21b · P7 | có |
| NT5 /api/kh (he_so_diem lẻ, nhan_diem_dot, hợp đồng v65, hoá đơn App) | A1 · A1b · A1c · A2 · A3 + thư `thu_app_kh.md` | có |
| NT6 bỏ dòng "Món trị liệu nhân đôi" | C1 | có |
| NT7 Đối soát | S0b · S1 · S3 · S3b + VS-DOI-SOAT-* · BV-DOI-SOAT-DONG | có |
| 1B | L7b · L8b · D10b | có |
| 2A "+ Tất cả món" | D14 (phép thuần) · D15 (dò chuỗi màn) + BV-TAT-CA-MON | có (phần màn chỉ dò chuỗi — thử tay) |
| 3A hai nút, kiểu cố định, nhãn danh sách | D1 · D1c · D1e · D11 · D11b · D15 + BV-DOT-CHU-QUAN · VS-DOT-QUYEN-THAN · VS-KIEU-DOI · BV-DOT-QL-SUA-GIAM | có (phần màn chỉ dò chuỗi — thử tay) |
| 4A số lớn hơn, không nhân dồn | D3 · D4 · D4b + VS-DOT-CONG-DON · VS-DOT-K-NHO | có |
| 5B nhãn ×k trên bill | B1 · B1b · B1c · B1d · B2 · B2b · B3 · B3b · B4 · B5 · P6 · A3 + thu_HD1 G86 + BV-BILL-* / VS-BILL-* · BV-NHAN-TEN · VS-NHAN-AN | có |
| Kho dòng tính sẵn | K0 · K0b · K0c · K1 · K1b · K2 · K2b + VS-TINH-SAN-TRON · VS-O-KHO-BUOC · BV-TIEN-MOI-DIEM · VS-KHO-TAT-DIEM · BV-KHO-* | có |
13/13 mục có bằng chứng. Chỗ yếu nói thẳng: hành vi vẽ của màn DotGiam / SanPham / DoiSoat / Settings chỉ khoá bằng dò chuỗi (CHƯA KIỂM bên dưới).

## Báo cáo 7 mục
```
VIỆC:        DIEM-HESO-3 — Hệ số điểm số lẻ (bậc 0,5, trần 10) + đợt nhân điểm + nhãn ×k trên bill + dòng tính sẵn ở Kho
ĐÃ SỬA:      server/utils/diemThat.js:30 HE_SO_DIEM_TOI_DA 10 · :35 heSoBan (số lớn hơn, kẹp 10) · :41 loaiDonTichDiem · :46 tienMoiDiem ·
               :76 nhanChia BigInt (trọng số ×2, làm tròn một lần)
             server/utils/dotGiam.js:31 laDotDiem · :38 docDotNgay ({gia, diem}, đợt điểm không vào giá) · :61 DOT_HE_SO_SAI · :114 luuDot
             server/routes/dotGiam.js:37 POST đợt điểm chỉ chủ quán · :47–48 PUT xét kiểu đợt đang có, DOT_DOI_KIEU
             server/routes/orders.js:68 docCauHinhDiem gọi tienMoiDiem · :810–814 đợt theo ngày tạo phiên, gán hệ số dòng ·
               :1082 donCoDiem (vị từ chung) · :1764 thu nợ (vị từ chung)
             server/routes/hoaDon.js:152 inHeSo · :173 he_so_diem trên dòng (dòng có giá, hệ số > 1)
             server/kho/duong.js:152 tien_moi_diem · server/kho/duLieu.js docSanPham + tich_diem · server/kho/mon.js (trần 10)
             server/routes/kh/index.js:98 nhan_diem_dot · server/routes/products.js (dot_diem kênh App) · server/utils/doiSoat.js:235, :265 diem_he_so
             server/nang_cap/101_he_so_le.js (cột pos_dot_giam.he_so_diem) · server/database.js:1239 invoice_chu_nhan_he_so (bỏ khoá trị liệu)
             client/src: Kho/chung.js:45 HE_SO_DIEM · :50 dongTinhDiem · Kho/SanPham.jsx · CaiDat/DotGiam.jsx:61 "+ Đợt nhân điểm" · :98 "+ Tất cả món" ·
               CaiDat/dotGiamTinh.js · utils/hoaDon.js nhan_he_so · components/DoiSoat.jsx + doiSoatDot.js · Settings.jsx; client/dist build lại (index-CMmgkKH2.js)
             HOP_DONG_API_KH.md PHIEN_BAN 65 · cong_cu/gia_lap/bat_bien.js I8 (bậc 0,5, trần 10) · kich_ban.js KB34
BÀI THỬ:     cong_cu/thu_DIEMHESO3.js (93 ca) — gốc fbcec6e: 12 đạt · 70 hỏng (bang_chung_do.txt); code trước vòng sửa 1: 83 · 6; trước vòng 2: 91 · 1
               (B1d); sau vá: 93 · 0. 10 bài cũ đổi theo hành vi đã duyệt, mỗi bài đỏ trên gốc (SỐ CA trong bang_chung_do.txt).
             Đột biến viec/DIEM-HESO-3/dot_bien.py: 56 · BẮT 56 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng thu_DIEMHESO3 93·0, thu_DIEMHESO2 43·0, thu_P2223 45·0).
             npm test -- --day-du: PASS 247 · FAIL 0 · CẢNH BÁO 2 (hai cảnh báo có từ trước, file ngoài nhánh).
ĐÃ RÀ K4:    grep "docDotChay|docDotNgay" server cong_cu client/src → 2 chỗ gọi (orders.js:810, products.js), đã đổi hết, docDotChay 0 chỗ.
             grep "loyalty_enabled" server → orders.js / hoaDon.js / kho/duong.js gọi tienMoiDiem; nhanDiem.js luật cũ (Phát hiện); doiSoat.js đọc thẳng
               (cố ý, ghi chú thích); database.js seed.
             grep "loaiDonTichDiem" → orders.js:1082, :1764, hoaDon.js:152; hai chỗ cố ý không gọi (phát mã bill, nhanDiem.js) ghi trong chú thích.
             grep "tich_diem" so số nguyên → bat_bien.js I8 đã đổi bậc 0,5. grep "pos_dot_giam" → chỉ utils/dotGiam.js, routes/dotGiam.js, backup.js.
CHƯA KIỂM:   - Màn DotGiam / SanPham / DoiSoat / Settings: chỉ dò chuỗi, hành vi vẽ chưa có bài thử — cần chủ quán thử tay (3 thao tác dưới).
             - Khôi phục cột tich_diem 1.5 từ trang "Chi tiết đơn" của file sao lưu: trang sổ tiền chỉ khôi phục vào máy TRỐNG + PIN — chưa dựng được.
             - Turso thật: cột INTEGER chứa 1.5 — chỉ thử trên libsql cục bộ.
             - Máy in thật (nhãn "×1,5" trên giấy 58/80 mm).
             - Nhãn ×k đọc công tắc tích điểm LÚC IN: tắt tích điểm thì tờ in lại đơn cũ mất nhãn (chữ in, không đổi điểm) — giới hạn đã ghi.
             - Quay lại bản cũ sau khi đã bán ×1,5 (T26): không chạy bản cũ trên dữ liệu mới.
GIT:         (dòng git log --oneline -2 ở cuối file, sau commit cuối)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 4 · BỎ 4 — chi tiết ở ## Bài học
```
Chủ quán thử tay trên điện thoại:
1. Cài đặt › Đợt giảm giá: bấm "+ Đợt nhân điểm", chọn ×1,5, bấm "+ Tất cả món", lưu → danh sách ghi "Nhân điểm".
2. Kho › Món: chọn một món, đổi ô hệ số sang ×2,5 → dưới ô hiện "1 ly … × 2,5 ÷ 10.000đ = N điểm".
3. Bán một ly món ×1,5 cho khách có SĐT, in bill → tên món có "×1,5" ở cả hai liên.

## Bài học
Sự cố gom từ việc này (soát 1–3, bằng chứng đỏ, người gác):
**KHOÁ** (ngoài Phạm vi — đề xuất cho việc HOC sau, máy không tự làm):
1. Kế hoạch hứa ca mà bài không có — lọt ở CẢ soát 1 lẫn soát 2 (T8 L4/L6, T20a/b, O2…). Đề xuất: phép trong `tu_chay/cong.js` (hoặc bài
   `cong_cu/thu_KEHOACH.js`) đọc `viec/<MÃ>/ke_hoach.md` mục "Bảng tình huống" / "Ca thử", mỗi mã ca phải có `k('<mã> ` trong bài mới của việc hoặc nằm
   trong dòng có chữ CHƯA KIỂM / BỎ. Ca đỏ: kế hoạch ghi "T20a" mà bài chỉ có T20 → đỏ.
2. Neo đột biến của việc cũ chết im lặng khi việc sau đổi code (GIAM-DOT-1 6 neo, DIEM-HESO-2 9 neo). Đề xuất: `viec/HOC-2b/kiem_neo.py` (hoặc phép cổng)
   quét MỌI `viec/*/dot_bien.py`, báo neo khớp ≠ số ghi; ca đỏ: chạy trên HEAD nhánh này → báo 15 neo.
3. Gom về hàm chung mà chỗ gọi không có đột biến (soát 2: vế nạp / gift; soát 3: chỗ gọi tienMoiDiem lúc bán). Đề xuất: phép A17 mở rộng — mỗi hàm mới /
   đổi trong diff phải có ít nhất một đột biến neo ở TỪNG chỗ gọi và TỪNG vế `&&` / `||`; ca đỏ: dot_bien.py trước vòng 4 (thiếu orders.js:68).
   (Đã làm trong Phạm vi: thu_GIOVANG1 C30f đòi móc đổi giờ đã chạy — trước đây xanh cả khi móc không chạy.)
**NGUYÊN TẮC** (đề xuất thêm vào `KHUON_LOI.md`, ngoài Phạm vi; gộp vào khuôn sẵn, không mở khuôn mới):
1. K4 — Sửa "lệch luật đọc" bằng cách GỌI một hàm chung ở `utils/`, không chép thêm một bản "cho giống". Đã gây: vòng sửa 1 chép luật công tắc
   sang hoaDon.js + kho/duong.js (3 bản) — soát 2 bắt; vòng 2 gom về `tienMoiDiem`.
2. K1 — Câu "ca X xanh trên gốc" lấy từ danh sách ✓ THẬT của lần chạy, không liệt kê theo trí nhớ. Đã gây: hồ sơ vòng 1 thiếu B1c · B5 (soát 2).
3. K3 — Trước khi đặt tên ca "khoá X không đổi khi Y đổi", tính xem Y có đi vào công thức của X không. Đã gây: P4d hứa "không tính lại theo hệ số hiện
   tại" trong khi hệ số triệt tiêu ở phép trừ khi hoàn không gắn dòng (soát 3).
4. K3 — Ca sao lưu phải chạy cả chiều KHÔI PHỤC, không chỉ chiều xuất. Đã gây: O3 chỉ kiểm file xuất (soát 1) → thêm O3b khôi phục trang đợt.
**BỎ** (một lần, hoặc luật đã có làm thay):
1. Dữ liệu giả của ca P4b / P4c / T21b làm trọng tài I8 báo lệch → dời xuống sau P7. Chỉ việc này.
2. Kho nông làm hỏng bài đọc lịch sử git → skill bước 1.3 đã có `--unshallow`.
3. PHIEN_BAN ghim bằng `=` ở 4 bài — thiết kế cố ý (đổi hợp đồng phải sửa bài canh).
4. Người gác chặn: B-PHANTICH (gộp heredoc + chạy script, 2 lần), B-BIMAT-CHU (chạy bài chưa commit; chữ "environ"), B-DICHCHU (đích ghi qua biến),
   B-CHUONGTRINH (xargs), CC-LA (công cụ memory). Luật và hướng dẫn đã có trong skill — làm theo, không lách.

## Cổng (bước 11.4)
`node tu_chay/cong.js chay . 29d03e1b^ HEAD viec/DIEM-HESO-3` ở HEAD 845205d5, cây sạch (20.12, ~30 phút; lần chạy đầu với giới hạn 1700 s bị dừng vì quá giờ, chạy lại không giới hạn ngắn):
· CẢNH BÁO A16: `cong_cu/thu_DIEMHESO3.js` chạy trên gốc in 82 ca ≠ 93 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
(Cảnh báo A16 đúng như đã ghi: trên gốc vài mục bài dừng sớm vì chưa có cột / đợt nhân điểm — 12 đạt · 70 hỏng = 82 ca; head 93 ca = SỐ CA.)

GIT (git log --oneline -2 trước commit ghi dòng này):
845205d5 DIEM-HESO-3: vòng sửa 4 (LUAT 6.5) — đột biến 56/56 BẮT, SỐ CA 93, đính chính T10; soát bảo mật ĐẠT; nghiệm thu 13/13, báo cáo 7 mục, bài học
d2a37fe6 DIEM-HESO-3: vòng sửa 4 — chú thích tienMoiDiem ghi vì sao Đối soát đọc thẳng; kho/duong.js đổi tên biến per → caiDat

HEAD ĐÃ KIỂM: 845205d5

## Gộp (chat POS bàn 52, 21.12.2026)
Ghép main 2be43895 + DOISOAT-XULY-1 (PR #255, d59a0ce8): chỉ xung đột dist (dựng lại). Bài: DIEMHESO3 93·0, DIEMHESO2 43·0, GIOVANG1 67·0, TANGTAY1 57·0, DOISOATXULY1 64·0, KHOIPHUC1b 22·0, KHOIPHUC1 61·0, NHATKYCAIDAT1 83·0, DOISOAT1 141·0, HOPDONG_KH 225·0.
npm test máy chat: 242·1 — thu_NDAPI1 đỏ cả trên main ở máy chat (môi trường) — cổng PR là trọng tài.
HEAD ĐÃ KIỂM: 8d5e6bae
