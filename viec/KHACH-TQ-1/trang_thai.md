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

## Việc này là gì (lời thường)
Tab Khách làm lại: ô tìm ở trên cùng, một dòng cho biết quán tuần này đông lên hay vắng đi, sáu ô nhóm khách vừa là số vừa là bộ lọc, màn một khách gọn với bốn nút chính. Nhắn tin nhóm hay một khách đều gọi đúng tên từng người. Nhân viên không còn thấy tiền của khách ở danh sách; mở từng khách vẫn thấy để bán bằng ví.

## Bảng rà tiền của khách (mục D)
"Bỏ tiền" = bỏ hẳn `balance`, `total_topup`, `total_spent`, `parent_balance`, `total_balance`, `total_debt`, `current_balance` khỏi câu trả khi người gọi không có quyền xem báo cáo (`server/khach/tien.js`, một hàm).

| Cửa máy chủ | Nơi đang đọc | Trước | Sau |
|---|---|---|---|
| `GET /v2/customers` | tab Khách cũ (nay không gọi nữa) | mọi nhân viên thấy tiền | bỏ tiền |
| `GET /v2/customers/search/:q` | Bán hàng (`ThanhKhach`, `BanHangMoi`), hộp Thêm khách | thấy tiền | bỏ tiền; Bán hàng gắn khách ngay như cũ rồi tự đọc `GET /v2/customers/:phone` của riêng khách đó (chưa có số dư thì chưa cho thu) |
| `GET /customers`, `/search`, `/stats`, `/:id/children` | không màn nào của quầy đọc tiền ở đây | thấy tiền (`/stats` lỗi 500 trên kho mới, nay chạy) | bỏ tiền |
| `GET /wallets` | không màn nào gọi | mọi ví của quán | cần `view_reports` → 403 |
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
| Bỏ tiền ở từng cửa danh sách | `BV-TIEN-V2-DS` `BV-TIEN-V2-TIM` `BV-TIEN-V1-DS` `BV-TIEN-V1-TIM` `BV-TIEN-V1-STATS` `BV-TIEN-V1-CON` `BV-TIEN-DS-MOI` `BV-TIEN-TONG-QUAN` `BV-TIEN-MOI-VI` `VS-TIEN-CHI-BO-BALANCE` `VS-TIEN-CHAN-CA-MOT-KHACH` `VS-TIEN-AN-CA-CHU` `BV-HOAN-TIEN-LO-VI` |
| Quyền ở cửa mới | `BV-NHOM-VI-CAN-QUYEN` `BV-CUA-MOI-DANG-NHAP` `BV-NHOM-VI-GUI` |
| Tổng quan tuần | `VS-TUAN-SO-CA-TUAN` `VS-GHE-DEM-DON-HUY` `VS-TUAN-TU-CHU-NHAT` `VS-CHIEU-NGUOC` `BV-CHUA-DU-SO` `BV-QUAN-MOI-MO` `VS-QUAY-LAI-CUNG-NGAY` `VS-TONG-VI-TRU-AM` |
| Sáu ô, danh sách từng trang | `VS-RUOT-DEM-DON` `VS-SINH-NHAT-6-NGAY` `BV-SINH-29-02` `VS-THE-SAP-HET-CA-HET` `VS-VI-CA-QUA-HET-HAN` `BV-KHACH-DA-XOA` `VS-TRANG-LECH` `VS-NHOM-LA-TAT-CA` `BV-XEM-THEM-TRUNG` `VS-RUOT-61-NGAY` `BV-NHAN-HET-HAN` |
| Tìm khách | `BV-TIM-KHONG-DAU` `VS-TIM-CO-DAU-BO-DAU` `BV-TIM-SO-CACH` `BV-TIM-84` `VS-DANG-KY-TRANG-LAP` |
| Tin mang tên | `BV-GUI-THAY-TEN` `VS-TEN-THAY-CHUOI` `BV-TEN-MAC-DINH` `BV-XUNG-HO-SAN` `BV-TEN-DAI` `BV-CHI-NGUOI-NHAN` `BV-HOP-THAY-TEN` `BV-GUI-HAI-LAN` `VS-CHAN-LAP-TIN-THUONG` `BV-CONG-TAC-TAT` `BV-NHOM-CHI-XEM` `BV-LOI-DAI` |
| Màn Thông báo mở lại tin một khách / nhóm tiền ví | `VS-MA-KHACH-THAY-CHU` `BV-MUC-MOT-KHACH` `VS-NHOM-VI-GIAU-CHU` `BV-NHOM-VI-LO-O-GUI` `BV-NHOM-VI-LO-MA` `BV-BAO-CAO-LO-MA` `VS-BAO-CAO-CHE-CA-CHU` |
| Tin sinh nhật chỉ gửi trong ngày, chống trùng theo ngày gửi | `BV-SINH-NHAT-QUA-DEM` `VS-CHI-CHAN-HEN-NGAY-KHAC` `VS-CHI-CHAN-GIO-YEN` `BV-LO-QUA-NGAY` `VS-QUA-NGAY-CHI-LUC-NHIP` `BV-GUI-NOT-QUA-NGAY` `VS-QUA-NGAY-MOI-NHOM` `BV-CAU-TRUNG-DANG-HEN` `BV-CAU-TRUNG` `VS-TRUNG-THEO-NGAY-TAO` |
| Bán hàng đọc ví sau khi chọn | `BV-CHON-DOC-VI` `BV-VI-NGUOI-THAN` `VS-GAN-SAU-KHI-DOC` `VS-DOC-VI-HONG-GAN-THIEU` `BV-SDT-CU-404` `BV-THU-KHI-CHUA-BIET-VI` `BV-CHU-DANG-DOC` `BV-LAM-MOI-SAI-KHACH` `BV-DOI-KENH-CON-KHACH` `BV-DON-MOI-KHONG-TANG-LUOT` `BV-CHON-SAN-CHEN-NGANG` `BV-QUET-MUON-DE` `BV-DONG-QUET-CON-GAN` `BV-VI-HONG-MUON-BO-KHACH` `BV-CHON-SAN-HONG-MUON` `VS-QUET-GAN-THANG` `BV-CHON-SAN-KHOA` `BV-CHON-SAN-NHOM` `VS-CHON-SAN-HANG-TRONG` `VS-LAM-MOI-QUA-TIM` |
| Tab Khách | `BV-MO-KHACH-CAU-MUON` `BV-SO-LA-TREO` `VS-SO-GUI-CA-7-NGAY` `BV-GHI-CHU-CHUA-DOC` `VS-GHI-CHU-MO-TRONG` `BV-XUNG-HO-MAN-KHACH` |
| Ngăn soạn, Zalo, chữ | `BV-HOI-LAI` `VS-ZALO-MO-TRUOC` `VS-ZALO-LOI-KHONG-TEN` `BV-TAT-UU-DAI` `VS-CAU-MAU-DAI` `VS-SO-8-CHU` `BV-LOI-XUONG-DONG` `VS-DANG-KY-CHUA-MUA` |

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

10. **Quản lý được gửi tin nhưng không được xem báo cáo** mở "Gửi lại" một tin cũ của nhóm "còn tiền ví": ô "Gửi cho" ở màn Thông báo (ngoài Phạm vi) hiện mục đầu tiên dù chưa chọn gì, nút gửi vẫn khoá nên không gửi nhầm. Nên thêm dòng "Chọn nhóm" ở màn đó.
11. Từ tab Khách bấm "Bán hàng" lúc mạng chậm: tới khi khách hiện ra, đơn vẫn là khách lẻ. Thu ngân thêm món và thu ngay trong lúc đó thì ra đơn khách lẻ, không gắn nhầm khách.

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
