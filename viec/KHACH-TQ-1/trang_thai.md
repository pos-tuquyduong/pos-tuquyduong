# KHACH-TQ-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/KHACH-TQ-1`; cây sạch.
- HEAD `26175ca` · FETCH_HEAD `26175ca`: bằng nhau, không kéo.
```
26175ca PHIEU: KHACH-TQ-1 — chủ quán duyệt bản 4 ngày 26.12 (chat bàn 53)
b605c1f Merge pull request #278 from pos-tuquyduong/viec/CONG-HO-1
0fdaa82 CONG-HO-1: trang_thai — HEAD DA KIEM 08454df5
```

## Tiến độ
- Bước 2–3: đọc phiếu, bản duyệt, code; `ke_hoach.md`; một agent chỉ đọc soát kế hoạch (4 câu). Agent bắt được: `GET /refunds/pending` có trả số dư (kế hoạch ghi không) → thêm cổng ở `server/index.js`.
- Bước 4: `bang_chung_do.txt` (9 bài, đủ `SỐ CA`), `dot_bien.py` (số cuối cùng ở báo cáo 7 mục). Lần chạy đầu 3 đột biến sống → bổ sung tình huống cho D3, D6 (kho lâu năm còn cột số dư cũ), H10 (danh sách dịch giữa hai trang).
- Bước 5: xong máy chủ + màn + kịch bản bản sao.
- Bước 8, soát độc lập lần 1 (trên `680c28fa`): KHÔNG ĐẠT → vòng sửa 1 (báo cáo và cách sửa ở `## Soát lần 1`). Bài thử thêm ca mới, chạy trên bản TRƯỚC vòng sửa thì đỏ, sau thì xanh.
- Soát lần 2 (trên `cc1708a1`): không còn lỗi nặng, 7 lỗi nhẹ + 2 ca thiếu → vòng sửa 2 (`## Soát lần 2`). Chạy trên bản trước vòng sửa 2: 6 ca đỏ; sau: 118/118 xanh.
- Soát lần 3 (trên `171f2b08`): ĐẠT, chỉ góp 4 nhóm ca thử còn thiếu. Soát bảo mật lần 1: 1 lỗ thật (Medium), `/wallets//` lọt cổng → vòng sửa 3: ca D8b đỏ trước (nhân viên lấy được mọi ví), vá xong xanh; thêm luôn N24, H1b, H2b, H2c, S9 theo soát lần 3.

## Việc này là gì (lời thường)
Tab Khách làm lại: ô tìm ở trên cùng, một dòng cho biết quán tuần này đông lên hay vắng đi, sáu ô nhóm khách vừa là số vừa là bộ lọc, màn một khách gọn với bốn nút chính. Nhắn tin nhóm hay một khách đều gọi đúng tên từng người. Nhân viên không còn thấy tiền của khách ở danh sách; mở từng khách vẫn thấy để bán bằng ví.

## Bảng rà tiền của khách (mục D)
"Bỏ tiền" = bỏ hẳn `balance`, `total_topup`, `total_spent`, `parent_balance`, `total_balance`, `total_debt`, `current_balance` khỏi câu trả khi người gọi không có quyền xem báo cáo (`server/khach/tien.js`, một hàm).

| Cửa máy chủ | Nơi đang đọc | Trước | Sau |
|---|---|---|---|
| `GET /v2/customers` | tab Khách cũ (nay không gọi nữa) | mọi nhân viên thấy tiền | bỏ tiền |
| `GET /v2/customers/search/:q` | Bán hàng (`ThanhKhach`, `BanHangMoi`), hộp Thêm khách | thấy tiền | bỏ tiền; Bán hàng gắn khách ngay như cũ rồi tự đọc `GET /v2/customers/:phone` của riêng khách đó (chưa có số dư thì chưa cho thu) |
| `GET /customers`, `/search`, `/stats`, `/:id/children` | không màn nào của quầy đọc tiền ở đây | thấy tiền (`/stats` lỗi 500 trên kho mới, nay chạy) | bỏ tiền |
| `GET /wallets` | không màn nào gọi | mọi ví của quán | cần `view_reports` → 403 (kể cả viết `/wallets//`, xem `## Soát bảo mật`) |
| `GET /refunds/pending` | không màn nào đọc `current_balance` | số dư từng khách | bỏ tiền |
| `GET /khach/tong-quan`, `/khach/ds` (mới) | tab Khách | — | bỏ tiền; ô thứ sáu thành "Tất cả"; gọi thẳng nhóm `co_tien_vi` → 403 |
| `GET /thong-bao/dem`, `/tin-ten`, `POST` / `PUT /thong-bao/tin` với nhóm `co_tien_vi` | ngăn soạn, màn Thông báo | — | cần `view_reports` → 403 |
| MỘT khách: `/v2/customers/:phone`, `/customers/:id`, `/phone/:p`, `/qr/:c`, `/wallets/:phone` | Bán hàng, màn một khách, `TheKhach`, `ViKhach`, `HoSoKhach`, đơn | có tiền | GIỮ NGUYÊN (bán bằng ví, ví người thân) |
| `POST /wallets/reconcile-all` | nút đối soát, đã có quyền riêng | có số dư | không đổi, xem Phát hiện 3 |
| `GET /viec/hop` (`du_lieu.so_du`) | hộp việc duyệt | số dư MỘT khách của việc đang xin | không đổi, xem Phát hiện 3 |

## Ảnh hưởng (LUAT §9)
- **ĐỔI:** các cửa trong bảng trên với người không xem báo cáo · tab Khách · cách màn Bán hàng lấy ví (một chạm là gắn khách, số dư tự về ngay sau; chưa về thì chưa thu được; không đọc được thì bỏ khách và báo chọn lại) · tìm khách gõ không dấu cũng ra · ô "Gửi cho" ở màn Thông báo có thêm "Sinh nhật hôm nay", "Thẻ sắp hết hạn", "Khách ruột" · tin có tên mang đúng tên từng người ở tin đẩy và hộp tin.
- **PHẢI GIỮ NGUYÊN (có ca khoá):** một khách vẫn có ví (D9) · chủ quán, quản lý vẫn thấy tiền (D10) · nhãn khoá, đăng ký chờ, ghi chú ở tìm kiếm (D14) · tin thường gửi y như cũ, gửi lại cùng lời được, khách không có App vẫn thấy trong hộp tin (N17) · khách bị khoá không gắn vào đơn (G4, G7) · trần tin, giờ yên lặng, công tắc (N9–N11) · `/api/kh`: không đổi cửa, trường, mã lỗi · cấu trúc CSDL: không đổi.
- **Việc song song:** không xem được nhánh / PR khác (`git ls-remote` bị người gác chặn). Với COMBO-1b: `utils/api.js`, `KhungChonMon.jsx`, `banHang.css` KHÔNG sửa; `BanHangMoi.jsx` sửa năm chỗ (Phát hiện 1).

## Chỗ vá → đột biến
| Chỗ vá | Đột biến |
|---|---|
| Bỏ tiền ở từng cửa danh sách | `BV-TIEN-V2-DS` `BV-TIEN-V2-TIM` `BV-TIEN-V1-DS` `BV-TIEN-V1-TIM` `BV-TIEN-V1-STATS` `BV-TIEN-V1-CON` `BV-TIEN-DS-MOI` `BV-TIEN-TONG-QUAN` `BV-TIEN-MOI-VI` `VS-TIEN-CHI-BO-BALANCE` `VS-TIEN-CHAN-CA-MOT-KHACH` `VS-TIEN-AN-CA-CHU` `BV-HOAN-TIEN-LO-VI` `VS-CONG-KHOP-DUONG-KHAC` |
| Quyền ở cửa mới | `BV-NHOM-VI-CAN-QUYEN` `BV-CUA-MOI-DANG-NHAP` `BV-NHOM-VI-GUI` |
| Tổng quan tuần | `VS-TUAN-SO-CA-TUAN` `VS-GHE-DEM-DON-HUY` `VS-TUAN-TU-CHU-NHAT` `VS-CHIEU-NGUOC` `BV-CHUA-DU-SO` `BV-QUAN-MOI-MO` `VS-QUAY-LAI-CUNG-NGAY` `VS-TONG-VI-TRU-AM` |
| Sáu ô, danh sách từng trang | `VS-RUOT-DEM-DON` `VS-SINH-NHAT-6-NGAY` `BV-SINH-29-02` `VS-THE-SAP-HET-CA-HET` `VS-VI-CA-QUA-HET-HAN` `BV-KHACH-DA-XOA` `VS-TRANG-LECH` `VS-NHOM-LA-TAT-CA` `BV-XEM-THEM-TRUNG` `VS-RUOT-61-NGAY` `BV-NHAN-HET-HAN` |
| Tìm khách | `BV-TIM-KHONG-DAU` `VS-TIM-CO-DAU-BO-DAU` `BV-TIM-SO-CACH` `BV-TIM-84` `VS-DANG-KY-TRANG-LAP` |
| Tin mang tên | `BV-GUI-THAY-TEN` `VS-TEN-THAY-CHUOI` `BV-TEN-MAC-DINH` `BV-XUNG-HO-SAN` `BV-TEN-DAI` `BV-CHI-NGUOI-NHAN` `BV-HOP-THAY-TEN` `BV-GUI-HAI-LAN` `VS-CHAN-LAP-TIN-THUONG` `BV-CONG-TAC-TAT` `BV-NHOM-CHI-XEM` `BV-LOI-DAI` |
| Màn Thông báo mở lại tin một khách / nhóm tiền ví | `VS-MA-KHACH-THAY-CHU` `BV-MUC-MOT-KHACH` `VS-NHOM-VI-GIAU-CHU` `BV-NHOM-VI-LO-O-GUI` `BV-NHOM-VI-LO-MA` `BV-BAO-CAO-LO-MA` `VS-BAO-CAO-CHE-CA-CHU` |
| Tin sinh nhật chỉ gửi trong ngày, chống trùng theo ngày gửi | `BV-SINH-NHAT-QUA-DEM` `VS-CHI-CHAN-HEN-NGAY-KHAC` `VS-CHI-CHAN-GIO-YEN` `BV-LO-QUA-NGAY` `VS-QUA-NGAY-CHI-LUC-NHIP` `BV-GUI-NOT-QUA-NGAY` `VS-QUA-NGAY-MOI-NHOM` `BV-CAU-TRUNG-DANG-HEN` `BV-CAU-TRUNG` `VS-TRUNG-THEO-NGAY-TAO` `VS-TIN-HUY-VAN-CHAN` `VS-TIN-LO-GIO-VAN-CHAN` |
| Bán hàng đọc ví sau khi chọn | `BV-CHON-DOC-VI` `BV-VI-NGUOI-THAN` `VS-GAN-SAU-KHI-DOC` `VS-DOC-VI-HONG-GAN-THIEU` `BV-SDT-CU-404` `BV-THU-KHI-CHUA-BIET-VI` `BV-CHU-DANG-DOC` `BV-LAM-MOI-SAI-KHACH` `BV-DOI-KENH-CON-KHACH` `BV-DON-MOI-KHONG-TANG-LUOT` `BV-CHON-SAN-CHEN-NGANG` `BV-QUET-MUON-DE` `BV-DONG-QUET-CON-GAN` `BV-VI-HONG-MUON-BO-KHACH` `BV-CHON-SAN-HONG-MUON` `VS-QUET-GAN-THANG` `BV-CHON-SAN-KHOA` `BV-CHON-SAN-NHOM` `VS-CHON-SAN-HANG-TRONG` `VS-LAM-MOI-QUA-TIM` |
| Tab Khách | `BV-MO-KHACH-CAU-MUON` `BV-SO-LA-TREO` `VS-SO-GUI-CA-7-NGAY` `BV-GHI-CHU-CHUA-DOC` `VS-GHI-CHU-MO-TRONG` `BV-XUNG-HO-MAN-KHACH` `BV-O-VE-MUON` `BV-HANG-VE-MUON` `BV-VOUCHER-VE-MUON` |
| Ngăn soạn, Zalo, chữ | `BV-HOI-LAI` `VS-ZALO-MO-TRUOC` `VS-ZALO-LOI-KHONG-TEN` `BV-TAT-UU-DAI` `VS-CAU-MAU-DAI` `VS-SO-8-CHU` `BV-LOI-XUONG-DONG` `VS-DANG-KY-CHUA-MUA` `BV-NUT-NHAN-QUYEN` `VS-TRUNG-BAO-DANG-GUI` |

## Bài cũ đã sửa theo hành vi mới (LUAT 6.8 — bản GỐC đỏ trên code mới, bản mới đỏ trên gốc)
GIAODIEN1 (C6, C7) · GIAODIEN2 (D: bộ lọc cũ → màn mới) · GOI1 (A4d) · KHACHCK1 (E1c) · KHQUAY2 (A2) · KHOAKH1 (N8c) · QUYENRA1 (T3f): tab Khách và cửa tìm đã đổi · NDAPI1 (A2): `server/index.js` thêm 5 dòng (44 → 49, so bằng).

## Số đo tốc độ (`node viec/KHACH-TQ-1/do_toc_do.js`, 2.000 khách, 20.000 đơn, kho thử)
| Thao tác | Chậm nhất trong 5 lần |
|---|---|
| Mở tab Khách tới khi thấy sáu ô + danh sách | 310 ms |
| Bấm ô Khách ruột / Lâu chưa ghé / Có tiền ví | 115 / 85 / 90 ms |
| Cửa tổng quan + sáu ô | 93 ms |
| Một trang của từng ô | 10–53 ms |
| Tìm khách | 37–40 ms |
| Cửa cũ tải hết khách (để so) | 126 ms, 928 kB; nay mỗi trang 3 kB |

Không cần thêm chỉ mục nào. Kho thử nằm cùng máy; trên Render mỗi câu hỏi tới Turso cộng một vòng mạng, các câu của một cửa đi song song.

## Ảnh để chủ quán chốt
Thư mục `viec/KHACH-TQ-1/anh/` (tên, số điện thoại, tiền đều bịa). `chu` = chủ quán, `nv` = nhân viên; `390` = điện thoại, `1024` = máy tính bảng.

| Ảnh | Màn |
|---|---|
| `1_danh_sach_*` | mở tab; so bản `nv` với bản `chu`: nhân viên không có tiền, ô cuối là "Tất cả" |
| `2_tong_quan_*` | bấm dòng tổng quan |
| `3_co_tien_vi_*`, `4_sinh_nhat_*` | bấm một ô |
| `5_nhan_nhom_*`, `9_nhan_mot_khach_*` | ngăn nhắn tin |
| `6_tim_*`, `10_so_moi_*` | ô tìm; số chưa có trong danh sách |
| `7_mot_khach_*`, `8_viec_khac_*` | màn một khách |

**Khác bản duyệt, và vì sao:**
1. "so với tuần trước" → "so với **cùng lúc** tuần trước". So với cả tuần trước thì đầu tuần nào cũng báo vắng.
2. Lời nhắn tối đa 89 ký tự; tên quá dài chỉ gọi chữ cuối ("Chị Thảo ơi,"). Một tin tối đa 120 ký tự là giới hạn đang có.
3. Ngăn nhóm ghi thêm số khách tắt Ưu đãi và số khách hôm nay đã nhận đủ tin, để số nhận cộng lại đủ số khách.
4. Kết quả tìm hiện đủ số điện thoại, vì nhiều khách trùng tên. Danh sách thường và màn một khách vẫn che số.
5. Nút "Thêm khách" thay "Thêm". Ô Voucher bấm được để xem từng voucher.
6. Hộp "Gửi bao nhiêu tin?" dùng hộp hỏi có sẵn của máy, như các màn khác.
7. Dòng dưới nút Zalo là câu trong phiếu: "Tin đi từ Zalo đang đăng nhập trên máy này."
8. "Sinh nhật hôm nay" chỉ gửi trong ngày: không hẹn sang ngày khác, và trong giờ yên lặng buổi tối thì màn mời mở từng khách nhắn Zalo. Hẹn sang mai thì người nhận sẽ là người sinh nhật ngày mai.

**Có ở màn cũ, nay đi đường khác — nhờ chủ quán gật:**
- Bộ lọc "Có hạng" và "Sinh nhật tháng này" của danh sách không còn; màn Thông báo cho khách vẫn gửi được cho hai nhóm này.
- Nút "Tải lại" không còn: danh sách tự tải khi mở tab, khi bấm ô, khi quay lại màn.
- Ngăn "Lịch sử đơn" của thẻ khách thay bằng nút "Đơn gần đây".
- Ô cấp mã App hiện khi tìm một số chưa có trong danh sách, không còn nằm sẵn ở đầu màn.

## Phát hiện (không sửa trong việc này)
1. **Chồng với COMBO-1b.** Trong `BanHangMoi.jsx`: hai hàm mới `ganVi`, `docVi` ngay trên `chonKhach`; `chonKhach` thêm tham số `hangQuan = dsHang` và một dòng gọi `docVi`; khối `chonSan` mới ngay sau nó; dòng `coSo` thêm điều kiện đã biết số dư; dòng đầu của `batDauDonMoi`; ba dòng trong `lamMoiSoDu`. Khi ghép: chạy lại `thu_KHACHTQ1.js` nhóm G và bài của COMBO-1b.
2. **Tự thử `cong_cu/tu_thu/kich_ban/03_khach.js` (ngoài Phạm vi) theo màn cũ.** Chỉ nút Tổng duyệt chạy, cổng PR không chạy. Bước chi tiết sẽ đỏ ở ba chỗ: ô "Số dư" → `.kq-b3 > div` đầu, thẻ `b`; bỏ bước bấm "Thêm…"; nút "🎫 Đổi quà" → nút "Đổi quà" trong `.kq-v4`.
3. **Hai cửa vẫn trả số dư cho người có quyền riêng của chúng:** `POST /wallets/reconcile-all` và `GET /viec/hop` (`du_lieu.so_du`, từng khách của việc đang xin). Không phải danh sách khách nên giữ; chủ quán muốn siết thì làm việc riêng.
4. **`HOP_DONG_API_KH.md` (ngoài Phạm vi) có câu tả tin "không chèn tên khách".** Nay tin gửi từ tab Khách có tên của chính người nhận; dạng câu trả không đổi nên không tăng `PHIEN_BAN`. Đề nghị chat sửa câu tả. Tin mang tên cũng không vào hộp tin của người tắt Ưu đãi, khác tin thường.
5. **Bộ so khớp tiền của bản sao đỏ sẵn:** kịch bản `10_` đỏ y hệt trên bản gốc với dòng "Điểm hứa ở ô mã bill"; kịch bản 19 mới gặp đúng dòng đó (`cong_cu/khop/**` ngoài Phạm vi).
6. **Bài cũ đỏ sẵn trên bản gốc, ngoài bộ kiểm chính (số hỏng y hệt trước và sau việc này):** ANHAPP1 1 · COLY1 1 · DOIQUATAT1 1 · GIAMDOT1 15 · GIAOMA1 12 · QUATANG1 4 · VIECDUYET1 20 · VIQUA1 2 · THONGBAOKM1 1; P15QR trỏ file không còn.
7. Khách mới chỉ đăng ký trên App (chưa duyệt) chỉ hiện khi tìm, không nằm trong sáu ô. Quán không có gói nạp nào đang bán thì nút "Nạp tiền" mở nhóm Nạp tiền trống.
8. Màn Thông báo cho khách (ngoài Phạm vi) hiện nguyên chữ "Tên từng khách ơi," ở tin mang tên. Ô "Gửi cho" của màn đó có thêm mục "Một khách: <tên>" cho các tin một khách đang có, để Sửa / Gửi lại vẫn đúng người.
9. **Khách lưu số điện thoại chưa chuẩn** (có dấu cách hoặc `+84…`, từ dữ liệu cũ): cửa đọc một khách trả "không có", nên nhân viên thấy ví 0, còn chủ quán vẫn thấy ví thật (cửa tìm trả cho người xem báo cáo). Nên đếm trên kho thật xem có dòng nào không rồi sửa dữ liệu; chưa đếm được từ đây.
10. **Quản lý được gửi tin nhưng không được xem báo cáo** mở "Gửi lại" một tin cũ của nhóm "còn tiền ví": ô "Gửi cho" ở màn Thông báo (ngoài Phạm vi) hiện mục đầu tiên dù chưa chọn gì, nút gửi vẫn khoá nên không gửi nhầm. Nên thêm dòng "Chọn nhóm" ở màn đó.
11. Từ tab Khách bấm "Bán hàng" lúc mạng chậm: tới khi khách hiện ra, đơn vẫn là khách lẻ. Thu ngân thêm món và thu ngay trong lúc đó thì ra đơn khách lẻ, không gắn nhầm khách.
12. Màn Thông báo cho khách (ngoài Phạm vi) khi gửi lại tin mang tên trùng lời in "Đã gửi đi — …" rồi mới tới "Lưu ý: Lời này hôm nay đã gửi rồi". Nửa đầu nên bỏ khi câu trả có `trung`.

## Soát lần 1 (`/ra-soat`, agent độc lập, trên `680c28fa`): KHÔNG ĐẠT
Bản rút gọn báo cáo của người soát (đủ mọi lỗi, không đủ nguyên văn: phiên bị nén bộ nhớ trước khi chép), và cách xử lý ở vòng sửa 1:

| # | Người soát tìm được | Đã sửa |
|---|---|---|
| 1 | NẶNG · `ThanhKhach.jsx:41` + `BanHangMoi.jsx:292,:452`: câu đọc ví về muộn gắn khách CŨ vào ĐƠN MỚI (đổi kênh); lúc chờ bấm Thu ra đơn khách lẻ | gắn khách ngay như cũ, một hàm `docVi` đọc ví theo lượt; đơn mới tăng lượt; chưa có số dư thì chưa thu (G1–G4b, G9) |
| 2 | NẶNG · `Khach/SoanTin.jsx:52` + `gui.js:101`: "Sinh nhật hôm nay" trong giờ yên lặng → hẹn 08:00 hôm sau, danh sách tính lại → gửi nhầm người | nhóm này chỉ gửi trong ngày: 409 `CHI_TRONG_NGAY`; lỡ qua ngày thì "Lỡ giờ", không ai nhận (N21, N22) |
| 3 | NẶNG · `thong_bao/duLieu.js:126` `doiTenNhom`: không Sửa / Gửi lại được tin "Một khách", "Còn tiền ví" ở màn Thông báo; N19 khoá hành vi sai | giữ nguyên mã, thêm mục tên vào `nhom_khach` (N19 viết lại, N20) |
| 4 | NHẸ, mất dữ liệu · `Customers.jsx:401`: bấm ghi chú khi chưa đọc xong rồi Lưu → ghi đè rỗng | nút khoá tới khi đọc xong (H5b) |
| 5 | K3 · 7 đột biến SỐNG: gỡ cổng `/refunds/pending`; quét thẻ gắn dòng thiếu ví; `chonSan` bỏ kiểm lượt; `lamMoiSoDu` bỏ kiểm đúng khách; ghi chú luôn mở ô trống; tổng ví bỏ `du > 0`; phân trang đăng ký chờ | D7c, G4b, G2c, G8, H5b, O4, M6 — bảy đột biến này nay có trong `dot_bien.py` |
| 6 | NHẸ · Enter trong ô lời nhắn → 400 | thành dấu cách (S8) |
| 7 | NHẸ · mọi đăng ký hiện "chưa mua lần nào" (số bịa) | "Đăng ký App, chưa có trong sổ khách" (C3) |
| 8 | NHẸ · mất chức năng cũ không khai | khai ở `## Ảnh để chủ quán chốt`; khôi phục nhãn "(hết hạn)", xưng hô (O3b, H5c) |
| 9 | NHẸ · "60 ngày" tính 61 ngày | đúng 60 ngày kể cả hôm nay (O1) |

- **NGHI NGỜ:** số điện thoại lưu chưa chuẩn đọc ra 0 dòng → Phát hiện 9, có ca G3b · quét thẻ A chậm đè B → sửa, G4b · chống trùng theo ngày TẠO → theo ngày GỬI, N23.
- **NGHIỆM THU:** 12/19 có bằng chứng; thiếu C2, `/refunds/pending`, D "y như cũ", "mọi cửa", kết quả kịch bản 19/20, `--day-du`, `cong.js chay`; ảnh thiếu bản nhân viên của `2_tong_quan`, `4_sinh_nhat`.
- **ĐÃ RÀ ỔN:** các cửa GET khác, đường tiền, `dist` giống từng byte, 8 bài cũ không nới, không file ngoài phạm vi.
- **CHƯA SOÁT ĐƯỢC:** Turso / Render, điện thoại, Zalo thật, COMBO-1b.
- **BÀI HỌC:** KHOÁ `/refunds/pending` vào ca · KHOÁ ca chọn khách chậm → đơn mới · KHOÁ ca tin hẹn qua nửa đêm · NGUYÊN TẮC K4: đổi thao tác tức thì sang chờ mạng thì rà MỌI chỗ đặt lại trạng thái · NGUYÊN TẮC K4: trường mã mà màn gửi ngược lên thì không thay bằng chữ, thêm trường mới.


## Soát lần 2 (`/ra-soat`, agent độc lập, trên `cc1708a1`): KHÔNG ĐẠT, không còn lỗi NẶNG
| # | Người soát tìm được | Đã sửa ở vòng 2 |
|---|---|---|
| 1 | NHẸ · `gui.js:75`: tin "Sinh nhật hôm nay" đang gửi dở lúc tới giờ yên lặng vẫn gửi nốt sáng hôm sau (đúng người, sai ngày) — đã tái hiện | điều kiện "đã qua ngày" vào `lyDoDung`, kiểm trước mỗi khách (N22b) |
| 2 | NHẸ · màn Thông báo báo "Đã gửi đi" khi máy chủ nhận ra tin trùng và không gửi | máy chủ nói rõ trong `canh_bao`, màn đó vốn hiện sẵn mục này (N6, N23) |
| 3 | NHẸ · `Khach/SoanTin.jsx:48`: tin mới chỉ hẹn mà nói "hôm nay đã gửi rồi" | "đã hẹn gửi lúc HH:MM" (N23) |
| 4 | NHẸ · nói "khách đang tắt Ưu đãi" với khách chưa mở lại App từ lúc quán bật lại công tắc — đã tái hiện | "đang không nhận Ưu đãi trong App", đúng cho cả hai (S6) |
| 5 | NHẸ · `chonSan` hỏng muộn báo lỗi giữa đơn của khách khác | kiểm lượt (G3a) |
| 6 | NHẸ · báo cáo tin và nút Gửi lại của nhóm tiền ví với người không xem báo cáo | báo cáo che tên nhóm như danh sách (N20); ô "Gửi cho": Phát hiện 10 |
| 7 | NHẸ · số cũ trong hồ sơ | cập nhật |
| K3 | 2 đột biến của người soát SỐNG: đọc ví hỏng muộn; đóng hộp quét mà không chọn ai | G3a, G4d + `BV-VI-HONG-MUON-BO-KHACH`, `BV-DONG-QUET-CON-GAN` |

- **NGHI NGỜ:** số điện thoại chưa chuẩn, hai vai thấy khác nhau → Phát hiện 9 · lúc `chonSan` đang đọc mà thu ngay → Phát hiện 11.
- **NGHIỆM THU:** 17/20 có bằng chứng; thiếu kết quả đủ bộ đột biến, `--day-du`, `cong.js chay` (chưa tới bước). `client/dist` khớp mã nguồn (người soát tự dựng lại và so).
- **Đơn giản hoá:** `tinTen` nối thừa một bảng con → bỏ.
- **CHƯA SOÁT ĐƯỢC:** Turso / Render, tin đẩy và Zalo trên điện thoại thật, dữ liệu cũ, COMBO-1b.
- **BÀI HỌC:** KHOÁ tin "chỉ trong ngày" gửi nốt qua đêm · KHOÁ câu trả về muộn nhánh HỎNG · NGUYÊN TẮC K4: điều kiện dừng một tin đặt ở phép kiểm chung chạy trước MỖI khách · NGUYÊN TẮC K4: máy chủ thêm kiểu trả lời mới trong mã 200 thì grep mọi màn gọi cửa đó · NGUYÊN TẮC K3: ca "về muộn" thử cả nhánh thành công lẫn nhánh hỏng.

## Soát lần 3 (`/ra-soat`, agent độc lập, trên `171f2b08`): ĐẠT
Bản rút gọn. Không có lỗi NẶNG; vòng sửa 2 không đẻ lỗi hành vi mới; 7 lỗi và 2 ca thiếu của lần 2 đã hết; dựng lại client từ HEAD giống hệt `client/dist`. Còn 4 chỗ NHẸ: mã đang đúng nhưng bài thử chưa khoá (người soát tự phá, bài vẫn xanh):
1. `Khach/SoanTin.jsx`, câu báo khi gửi trùng: mất nhánh này thì màn báo "Đang gửi N tin" dù không ai nhận (K3) → ca S9.
2. `thong_bao/duLieu.js`, `TIN_TRUNG`: chưa có ca "huỷ tin hoặc tin lỡ giờ rồi gửi lại cùng lời thì PHẢI gửi được" (K3/K5) → ca N24.
3. `Khach/DanhSach.jsx`, nút "Nhắn tin cho N khách này": bỏ phép kiểm quyền vẫn xanh (máy chủ vẫn chặn) (K3) → ca H1b.
4. Câu trả về muộn của danh sách ô, hạng, voucher: bỏ phép kiểm vẫn xanh, chỉ sai hiển thị (K3) → ca H2b, H2c.

Nghi ngờ (không tính lỗi): màn Thông báo cũ khi gửi trùng in "Đã gửi đi — … · Lưu ý: Lời này hôm nay đã gửi rồi…" (`ThongBaoKhach/`, ngoài Phạm vi, ghi Phát hiện 12); bỏ `cong_tac_tat` khỏi `lyDoDung` thì bài của việc này vẫn xanh (hành vi cũ); `luuNgaySinh` không kiểm khách đã đổi giữa chừng (có sẵn từ bản gốc). Nghiệm thu 12/14, hai mục thiếu là `--day-du` và `cong.js chay` (lúc soát đang chạy).

## Soát bảo mật
### Lần 1 (trên `171f2b08`): trước lọc 1 lỗi, sau lọc 1 lỗi (agent lọc chấm 9/10)

# Soát bảo mật KHACH-TQ-1: 1 lỗ hổng (Medium)

Phạm vi: `26175ca^..HEAD`. Chỉ đọc code, KHÔNG chạy code, nên lỗ hổng dưới đây suy ra từ mã Express / router trong `node_modules`. Người lọc nên cho chạy một lệnh gọi để xác nhận.

# Vuln 1: Authorization bypass: `server/index.js:109`

* **Severity:** Medium
* **Category:** `authorization_bypass` / `data_exposure`
* **Confidence:** 0.9 (9/10)

* **Description:** Cổng mới chặn "mọi ví của quán" là một route khớp ĐÚNG đường dẫn ở cấp app: `app.get('/api/pos/wallets', canXemTien)`. Cửa thật nằm trong router con: `app.use('/api/pos/wallets', walletsRoutes)` (`server/index.js:121`) → `router.get('/', authenticate, …)` trả `SELECT * FROM pos_wallets` (`server/routes/wallets.js:22-35`). Cửa thật chỉ kiểm đăng nhập, không kiểm quyền. Hai cấp này khớp đường dẫn khác nhau khi có **hai dấu `/` ở cuối**. Thư viện đang cài: express 5.2.1, router 2.2.0, path-to-regexp 8.4.2.

  Với `GET /api/pos/wallets//`:
  1. Cổng ở dòng 109 có mẫu `^(?:\/api\/pos\/wallets)(?:\/$)?$` (`path-to-regexp/dist/index.js`, hàm `pathToRegexp`, `end: true, trailing: true`). Mẫu này chỉ nhận tối đa MỘT dấu `/` cuối, nên **không khớp** và cổng bị bỏ qua.
  2. `app.use('/api/pos/wallets')` ở dòng 121 có mẫu `^(?:\/api\/pos\/wallets)(?:\/$)?(?=\/|$)` nên **khớp** tiền tố. `trimPrefix` (`router/index.js`) cắt `/api/pos/wallets`, còn lại `req.url = '//'`.
  3. `router.get('/')` có mẫu `^(?:\/)(?:\/$)?$` (hàm `loosen` trong `router/lib/layer.js` giữ nguyên đường `/`). Mẫu này **khớp `//`**, nên cửa chạy và chỉ cần đăng nhập.

  Ca thử D8 (`cong_cu/thu_KHACHTQ1.js:266-267`) chỉ thử `/pos/wallets` và `/pos/wallets/?has_balance=true` (một dấu `/`), nên không bắt được.

  Cửa này trước PR vốn mở cho mọi nhân viên. PR thêm cổng để đóng nó (phiếu mục D: "Không lộ tiền (máy chủ, không chỉ ẩn trên màn)"; `trang_thai.md` ghi "cần `view_reports` → 403"), nhưng cổng mới vòng qua được.

* **Exploit Scenario:** Nhân viên thường (vai `staff`, mặc định `view_reports = 0`, `server/database.js:1086`) lấy phiên đăng nhập của chính mình trong trình duyệt quầy rồi gọi `GET /api/pos/wallets//?has_balance=true`. Một lệnh trả toàn bộ ví của quán, xếp từ nhiều tiền nhất: `phone`, `balance`, `total_topup`, `total_spent`, `thuong`, `qua`… Đây đúng là thứ chủ quán chốt nhân viên không được thấy. Không cần quyền nào khác và không cần dò từng số.

* **Recommendation:** Không gắn cổng bằng cách khớp lại đường dẫn ở cấp khác. Có hai cách:
  * **Gốc, nên làm:** gắn quyền ngay tại cửa, `router.get('/', authenticate, checkPermission('view_reports'), …)` trong `server/routes/wallets.js:22`. File này NGOÀI Phạm vi phiếu nên cần chủ quán / chat cho phép.
  * **Trong Phạm vi:** đặt cổng ở chính tầng `app.use` ngay trước dòng 121, xét phần đường còn lại sau khi cắt tiền tố.
  * Thêm ca thử: nhân viên gọi `/pos/wallets//`, `/pos/wallets//?has_balance=true` và `/POS/WALLETS//` → 403; chủ quán → 200; `/pos/wallets/<sđt>` của nhân viên vẫn 200. Thêm đột biến đưa lại `app.get(...)` khớp đúng đường.

* **Chưa kiểm:** Cloudflare đứng trước Render có gộp `//` trước khi chuyển tới máy chủ không. Không nên dựa vào tầng đó, vì chính máy chủ đang hở.

(Hết phần lỗ hổng. Danh sách "đã rà, không thấy lỗ hổng" của báo cáo, tóm lại: cổng `/refunds/pending`, `/api/pos/khach`; SQL ghép chuỗi ở `khach/duLieu.js`, `nhomKhach.js`, `thong_bao/duLieu.js`, `docKhach.js`; hàm bỏ tiền và mọi cửa đọc `pos_wallets`; đường vòng qua nhóm "còn tiền ví"; quyền gửi tin; tin mang tên, hộp tin App; XSS, liên kết Zalo; mật khẩu App, Face ID. Chưa rà: bài thử, `client/dist`.)

**Đã vá (vòng sửa 3):** cổng là router gắn cùng tiền tố với cửa thật (`congMoiVi`, `congHoan` trong `server/khach/tien.js`), nên hai bên khớp đường dẫn y như nhau. Ca D8b đỏ trên bản chưa vá (HTTP 200, thấy ví), xanh sau vá. Đột biến `VS-CONG-KHOP-DUONG-KHAC` đưa lại đúng lỗi cũ.

### Lần 2 (trên `2b131962`, sau vá): trước lọc 0 lỗi, sau lọc 0 lỗi

**Không tìm thấy lỗ hổng** mức High / Medium nào đạt độ tin cậy ≥ 0,8.

Cách soát: chỉ đọc code. Mình không chạy máy chủ, không gửi yêu cầu thật, không chạy bài thử hay đột biến, nên kết luận về khớp đường dẫn dựa trên code của thư viện `router` đang cài. Đã đọc trọn `diff_ma.txt` và `diff_va.txt`.

**(a) Bản vá lỗ lần 1 (`/wallets//` lọt cổng): KÍN.** `server/khach/tien.js:28-29`, gắn ở `server/index.js:108` và `:119`.

Vì sao kín: `app.use(tiền_tố, cổng, cửaThật)` đưa cả hai vào cùng một danh sách, cùng tiền tố, cùng tuỳ chọn (`node_modules/router/index.js`, hàm `use`: `strict:false, end:false`). Hai router con đều là `express.Router()` không tuỳ chọn (`wallets.js:16`, `refunds.js:21`, `tien.js:28-29`) và khai cùng mẫu đường (`'/'`, `'/pending'`). Đường nào khớp cửa thật thì đã khớp cổng trước đó.

| Cách lách | Kết quả |
|---|---|
| `/wallets//`, `/wallets/`, `/WALLETS//`, `/refunds/pending//` | Cổng và cửa thật khớp như nhau, nên bị chặn (ví) hoặc bị bỏ số dư (hoàn) |
| `/pos//wallets` | Không khớp tiền tố của cả hai, rơi xuống 404 |
| `%2F`, `%77allets`, `%70ending` | Router khớp trên đường chưa giải mã. `/wallets/%2F` thành `/:phone` (một khách), không thành danh sách. Các dạng còn lại không khớp cửa nào |
| HEAD | Tuyến GET của cổng cũng nhận HEAD, nên vẫn qua đăng nhập + quyền |
| Đổi phương thức bằng header | Không có `method-override` trong `server/` và `package.json` |
| Nhiều handler | `congMoiVi` chạy `authenticate` rồi `checkPermission`; chỉ gọi `next()` khi đạt. `congHoan` bọc `res.json` trước khi cửa thật chạy; cửa thật trả thẳng mảng (`refunds.js:104`) nên phép bỏ tiền có tác dụng |

**Không chặn oan:** cổng chỉ khai GET `'/'` và GET `'/pending'`. Các cửa `/wallets/:phone`, `/:phone/transactions`, `/topup`, `/adjust`, `/:phone/reconcile`, `/reconcile-all`, `/refunds`, `/refunds/:id/approve`, `/:id/reject` không đi qua phép kiểm mới. Người không có `approve_refund` vẫn nhận 403 như cũ.

**(b) Soi lại cả nhánh từ đầu**

Tiền của nhiều khách, người gọi không có `view_reports`:
- `customers-v2.js:51` (tìm) và `:79` (danh sách): qua `theoQuyen`.
- `customers.js:106`, `:139`, `:192`, `:520`: qua `theoQuyen`. Danh sách trường bị bỏ (`tien.js:9`) phủ đủ tên cột tiền mà các câu SQL này và `docKhach.js:51-55` trả ra.
- `khach/duong.js:15-30`: `authenticate` cho cả router. `nhom=co_tien_vi` bị 403 kể cả khi kèm `q`; `co_tien_vi:` cũng bị nhận ra (`nhomKhach.js:78-80`); tham số dạng mảng bị bỏ. `khach/duLieu.js` chỉ thêm `balance` và `tong_vi` khi `xemTien`, thứ tự sắp xếp không theo tiền.
- `GET /refunds` (`refunds.js:41`): chỉ có số tiền của đơn và khoản hoàn, không có số dư ví.
- Cửa khác không trả số dư nhiều khách: `/orders` (`orders.js:99`), `/orders/cho-thu` (`don-mo-rong.js:22`), `/packages/customer-packages/*` (`packages.js:186-212`, giá gói chứ không phải ví). `/reports/*` cần `view_reports`. `/backup/export*` chỉ chủ quán. `/v2/customers/da-xoa` cần chủ quán hoặc quyền được trao.
- `POST /wallets/reconcile-all` và `GET /viec/hop` vẫn trả số dư theo quyền riêng của chúng. Hai cửa này có từ trước và đã ghi công khai ở Phát hiện 3 của `trang_thai.md`; nhánh không hứa bịt, nên không tính là lỗ mới.

Quyền ở `/thong-bao/*`:
- `duong.js:35`: đăng nhập + `gui_thong_bao_khach` cho mọi cửa.
- `thieuQuyenTien` đứng trước `/tin-ten`, `/dem`, `POST /tin`, `PUT /tin/:id` (`:80`, `:87`, `:96`, `:106`). Gửi mảng `['co_tien_vi']` vẫn bị 403 vì được ép về chuỗi; kiểu lạ khác thì `dieuKienNhom` trả null (`nhomKhach.js:91`).
- `dsTin`, `baoCao` và `/khoi-tao` không đưa mã nhóm "còn tiền ví" cho người không xem được tiền. Họ vẫn đọc được tên nhóm và số tổng của tin đã gửi, nhưng không biết là khách nào.
- `gui-thu` vẫn cần `qt_thong_bao`. Sửa tin vẫn cần quản lý trở lên.

SQL ghép chuỗi:
- `khach/duLieu.js`: phần ghép vào câu chỉ là hằng số (`GHE`, `LUC`, `CO_SDT`, `CON`, `SO_DU_DUNG`), chỉ số do máy sinh và số lượng dấu `?`. `q`, `tu`, SĐT đều truyền bằng tham số; `tu` chỉ nhận 1–6 chữ số.
- `nhomKhach.js:27-76`: danh sách mã nhóm cố định; số ngày, hạng và id khách qua regex rồi thành tham số.
- `thong_bao/duLieu.js` (`TIN_TRUNG`, `tinTen`, `nhomMotKhach`), `gui.js:112`, `docKhach.js:22-42`: giá trị người dùng đều là tham số.

Khách này thấy tên hoặc tin của khách khác:
- `duLieu.js:216-230`: hộp tin lọc theo `n.khach_id = khach.id`, với `req.khach` lấy từ phiên đăng nhập (`khachAuth.js:40-48`). Tên được điền từ chính bản ghi đó.
- `duLieu.js:233-237`: hộp tin chung chỉ lấy `gui_cho = 'tat_ca'` và luôn thành "Bạn ơi,". Tin `khach_<id>` không lọt vào đây.
- `gui.js:84-85`: tin đẩy đọc tên và máy theo cùng `n.khach_id`, mỗi vòng tạo bản sao riêng nên tên không dính sang người sau.

XSS và liên kết Zalo:
- Không có `dangerouslySetInnerHTML`, `innerHTML` hay `document.write` ở các file màn đã đổi. Tên, ghi chú, lời nhắn đều qua React.
- `Khach/tinh.js` `nhanZalo`: địa chỉ cố định `https://zalo.me/`, phần số chỉ giữ chữ số nên không chèn được `javascript:` hay tên miền khác. POS không gọi gì tới Zalo.
- `customersV2Api.get` (`utils/api.js:400`) không mã hoá SĐT, và nay nhận thẳng `?phone=` / `?khach=` từ địa chỉ trang. Tệ nhất là một lệnh GET bằng quyền của chính người bấm; không ghi được gì, không gửi dữ liệu ra ngoài, nên dưới ngưỡng báo cáo. Nếu có dịp chạm file đó thì thêm `encodeURIComponent` cho đồng bộ với các hàm bên cạnh. Không chặn việc giao.

Bí mật, nhật ký: không thấy khoá, PIN hay phiên đăng nhập nào mới bị trả ra hoặc ghi log. `gui-thu` và `gui.js` có `SELECT *` khách, nhưng chỉ dùng tên + xưng hô để điền lời gọi, không trả dòng đó ra ngoài.

Chưa kiểm: chưa gọi thật các đường dẫn ở phần (a) trên máy chủ đang chạy (ca D8b của `thu_KHACHTQ1.js` là chỗ kiểm việc này); không so `client/dist` với `client/src`.

(Phiên chính ghi thêm: trong lúc soát, `e18a5d8e` tách cổng thành dòng `app.use` riêng ngay trên dòng gắn cửa thật, cùng tiền tố. Thứ tự và cách khớp không đổi; D8b chạy lại xanh.)

SOÁT BẢO MẬT: ĐẠT

## Khối Face ID và mật khẩu App (chat POS nhắn thêm 26.12): đã giữ đủ, không phải sửa
- `Customers.jsx`: `FaceIdKhach`, nút `XoaMatKhauApp` (có `id`, `khiGo`), biến `lanGoMay` còn nguyên; nay nằm trong "Việc khác › Đăng nhập App". Cửa `xoa-mat-khau` trong `customers.js` (nhận `{ go_may, pin }`) không đổi dòng nào.
- `cong_cu/thu_FACEID1.js`: 86 đạt · 0 hỏng. `cong_cu/thu_MATKHAU1.js`: 97 đạt · 0 hỏng (thư ghi 96; hai bài thử không đổi trong việc này).

## Người gác chặn
- `git ls-remote` [GIT-LENH] và `git fetch origin main` [GIT-KEO]: không xem được nhánh và PR khác đang mở.
- `git worktree` [GIT-LENH]: chạy bài đỏ trên cây `git archive` thay thế.
- Công cụ trí nhớ [CC-LA]: không dùng.
- `nproc`, vòng `for`, `cd …;` [B-CHUONGTRINH] [B-CD-VITRI]: đổi sang lệnh đơn. `sed -i` [SED-I]: dùng công cụ Edit.
- `git add client/dist` [GIT-ADD]: ghi tên từng file.
- Chạy bài thử có cụm khoá khi chưa commit [B-BIMAT-CHU]: commit rồi chạy.
- Đọc nhật ký phiên bằng Python [B-MANOI]: soạn lại file.

## Bài học
Sự cố của việc: 3 lần soát độc lập + 2 lần soát bảo mật bắt lỗi mà bài của mình không thấy; 34 lệnh bị người gác chặn (đa số do cú pháp lệnh gộp, xem `## Người gác chặn`); hai lần `--day-du` chạy dở phải bỏ vì đổi code giữa chừng; bộ đột biến chạy lại một lần vì NDAPI1 khoá "index.js chỉ thêm dòng".

- **KHOÁ (đã làm trong việc này)**
  1. Cổng phân quyền đặt ngoài cửa thật phải gắn CÙNG tiền tố, cùng kiểu router với cửa đó. Ca D8b (viết `//`, chữ hoa) + đột biến `VS-CONG-KHOP-DUONG-KHAC`.
  2. Đọc dữ liệu SAU khi chọn khách thì mọi đường đổi đơn phải huỷ lượt đọc cũ: G3a, G4b, H2, H2b, H2c + các đột biến "về muộn".
  3. Tin mang nghĩa "hôm nay" không được gửi sang ngày khác, kể cả tin gửi nốt: N21, N22, N22b.
  4. Chống trùng phải có ca "phải KHÔNG bị chặn" (huỷ, lỡ giờ): N24.
- **KHOÁ (đề xuất, ngoài Phạm vi)**
  5. `kiem_tra_truoc_khi_giao.js`: phép tĩnh báo đỏ khi `server/index.js` có `app.get|post('/api/…', <kiểm quyền>)` trùng tiền tố của một `app.use` (mẫu nguy hiểm của lỗ `//`). Ca đỏ: `server/index.js` ở `171f2b08`.
- **NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md`, ngoài Phạm vi)**
  6. K4: hai chỗ cùng khớp một thứ (đường dẫn, mã nhóm, ngày) phải dùng CHUNG một phép khớp. Đã gây: cổng `/wallets` khớp đúng đường, cửa thật khớp tiền tố → `/wallets//` lọt.
  7. K3: lỗi hiện ở MÀN thì ca phải đọc chữ trên màn, không chỉ câu trả của máy chủ (câu "đã gửi rồi" có ở máy chủ mà màn vẫn có thể báo "Đang gửi").
- **BỎ**
  8. Hai ca G4b, H5b đỏ lúc đầu là lỗi bài thử (thiếu tiền tố mã thẻ, bấm nhầm dòng): chỉ xảy ra một lần, đã sửa.

Dọn: không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` thừa đi vì việc này.

## Đếm nghiệm thu (10/10 có bằng chứng, cổng chạy ở dòng cuối)
| # | Mục của phiếu | Bằng chứng |
|---|---|---|
| 1 | Đỏ trên gốc → xanh | `bang_chung_do.txt`: KHACHTQ1 gốc 111 đỏ → 124/124; 8 bài cũ đỏ trên gốc → xanh |
| 2 | Đột biến VS- + BV- có đối chứng | `dot_bien.py`: đối chứng xanh 124, 111/111 bị bắt |
| 3 | Nhân viên gọi thẳng mọi cửa danh sách không thấy tiền | D1–D8b (gồm `/refunds/pending`, `/wallets//`), H1; D9 = mở một khách vẫn thấy |
| 4 | Số trên ô = số dòng mở ra | nhóm O (máy chủ), H9 (màn, đủ 6 ô) |
| 5 | Tin đúng tên từng người (dấu nháy, thiếu tên, thiếu xưng hô) | nhóm N, S1, S3, S4 |
| 6 | Người tắt Ưu đãi không nhận | nhóm N, S6 |
| 7 | Bán bằng ví qua tài khoản nhân viên | nhóm G; kịch bản 19 trên máy tính và điện thoại, đủ 7 bước thao tác đạt |
| 8 | Kịch bản bản sao toàn hệ | 20 (nhắn sinh nhật): 4/4. 19: thao tác đạt, công cụ ghi KHÔNG ĐẠT vì 8 dòng so khớp "Điểm hứa ở ô mã bill", đỏ y hệt trên bản gốc với kịch bản 10 (Phát hiện 5) |
| 9 | 2.000 khách, 20.000 đơn dưới 1 giây | `do_toc_do.js` trên code cuối: mở tab 227 ms, bấm ô 88–105 ms, tổng quan 97 ms |
| 10 | `--day-du`, ảnh 390 + 1024 hai vai | PASS 267 · FAIL 0 · 3 cảnh báo có sẵn; 34 ảnh ở `anh/`, `## Ảnh để chủ quán chốt` |

Hồi quy thêm trên code cuối: `ban_mau_pos/chay_thu.sh` 460 đạt · 0 hỏng; FACEID1 86/86; MATKHAU1 97/97.

## Báo cáo 7 mục
```
VIỆC:        KHACH-TQ-1 — làm lại tab Khách: tìm nhanh, tổng quan một dòng, sáu ô, màn một khách, nhắn tin gọi đúng tên; nhân viên không
             thấy tiền của khách ở mọi danh sách.
ĐÃ SỬA:      Máy chủ: server/khach/{duong,duLieu,tinh,tien}.js (mới: tổng quan, sáu ô, danh sách từng trang, một phép bỏ tiền);
             server/routes/customers-v2.js, customers.js, server/index.js (bỏ tiền ở mọi cửa danh sách, cổng /refunds/pending và /wallets);
             server/thong_bao/{loiGoi,nhomKhach,duLieu,duong,gui,hangSo}.js (tin mang tên, nhóm mới, chống gửi trùng, không gửi trễ ngày);
             server/utils/docKhach.js (tìm không dấu, số có dấu cách, +84).
             Màn: client/src/pages/Customers.jsx + Khach/* (mới); BanHang/{BanHangMoi,ThanhKhach,tinh} (chọn khách rồi mới đọc ví);
             components/{TheKhach,DoiQua,MaAppSoMoi}; utils/ngayVN.js; bỏ QuanLy/locKhach.js; client/dist dựng lại.
             Thử: thu_KHACHTQ1.js (124 ca, đã gắn vào bộ kiểm), kịch bản bản sao 19 và 20.
BÀI THỬ:     chạy trên bản chưa vá → ĐỎ ở 111/124 ca; sau khi vá → XANH 124/124. 8 bài cũ sửa theo hành vi mới: đỏ trên gốc, xanh trên
             code mới. Đột biến 111/111 bị bắt. Bộ kiểm đầy đủ PASS 267 · FAIL 0.
ĐÃ RÀ K4:    grep "pos_wallets|balance" trong server/ → mọi cửa trả NHIỀU khách đã qua một phép bỏ tiền hoặc cần quyền riêng (bảng mục D);
             hai cửa còn trả số dư theo quyền riêng ghi ở Phát hiện 3. Mọi chỗ gắn khách vào đơn ở màn Bán hàng đều kiểm lượt.
             KHÔNG đổi: luật tiền, điểm, ví, trần tin; dạng câu trả /api/kh; cấu trúc DB; mở một khách vẫn thấy ví; khối FaceIdKhach,
             nút XoaMatKhauApp (id, khiGo), lanGoMay, cửa xoa-mat-khau { go_may, pin }.
CHƯA KIỂM:   điện thoại và Zalo thật; tin đẩy thật tới iPhone / Android; tốc độ trên Render + Turso thật (mới đo ở kho thử cùng máy); trên kho
             thật có khách nào lưu số điện thoại chưa chuẩn không (Phát hiện 9); nhánh và PR khác đang mở (người gác không cho xem), nhất là
             ghép với COMBO-1b. Mạng hỏng lúc đọc ví thì màn báo lỗi và bỏ khách khỏi đơn: thu ngân cần chọn lại khách, không thì đơn là khách lẻ.
GIT:         nhánh viec/KHACH-TQ-1, code cuối e18a5d8e; các commit sau chỉ là hồ sơ.
BÀI HỌC:     KHOÁ 5 (4 đã làm, 1 đề xuất) · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ## Bài học.
```

**Chủ quán thử tay trên điện thoại:**
1. Đăng nhập tài khoản nhân viên → tab Khách: gõ tên một khách có tiền ví. Danh sách không hiện số tiền; bấm vào khách thì thấy ví.
2. Vẫn tài khoản nhân viên → Bán hàng: chọn khách đó, thêm một món, thu "Trừ tài khoản".
3. Đăng nhập chủ quán → tab Khách → ô Sinh nhật → "Nhắn tin cho … khách này", xem lời mẫu rồi đóng lại (bấm Gửi là tin đi thật).

## Chat POS bàn 54 soát (26.12, 21:35)
Đọc toàn bộ thay đổi máy chủ (khach/, thong_bao/, docKhach, customers*, cổng ví) và màn (Customers, Khach/, BanHangMoi, ThanhKhach), xem ảnh 390.
Chạy lại tại chat trên 9ba52190: KHACHTQ1 124/124, FACEID1 86/86, MATKHAU1 97/97. Bộ kiểm đầy đủ 267·0 là máy việc chạy; cổng chạy do GitHub chạy ở PR.
Không thấy lỗi tiền, ví, quyền. Ghép thử với COMBO-1b / COMBO-1c / DONVI-1b: không vướng ở mã nguồn.

SOÁT LẦN CUỐI: chat soát thay
Ghép main 4d8c9e71 (LICH-HO-2): chỉ vướng `client/dist`, đã dựng lại. Chạy lại trên bản ghép 740541fa: KHACHTQ1 124, LICHHO2 66, DOCBAOCAO1 92, FACEID1 86, 0 hỏng.

HEAD ĐÃ KIỂM: 740541fa
