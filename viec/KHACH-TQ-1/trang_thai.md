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
- Bước 4: `bang_chung_do.txt` (9 bài, đủ `SỐ CA`), `dot_bien.py` (64 đột biến, đối chứng xanh, 64/64 bị bắt). Lần chạy đầu 3 đột biến sống → bổ sung tình huống cho D3, D6 (kho lâu năm còn cột số dư cũ), H10 (danh sách dịch giữa hai trang).
- Bước 5: xong máy chủ + màn + kịch bản bản sao.

## Việc này là gì (lời thường)
Tab Khách làm lại: ô tìm ở trên cùng, một dòng cho biết quán tuần này đông lên hay vắng đi, sáu ô nhóm khách vừa là số vừa là bộ lọc, màn một khách gọn với bốn nút chính. Nhắn tin nhóm hay một khách đều gọi đúng tên từng người. Nhân viên không còn thấy tiền của khách ở danh sách; mở từng khách vẫn thấy để bán bằng ví.

## Bảng rà tiền của khách (mục D)
"Bỏ tiền" = bỏ hẳn `balance`, `total_topup`, `total_spent`, `parent_balance`, `total_balance`, `total_debt`, `current_balance` khỏi câu trả khi người gọi không có quyền xem báo cáo (`server/khach/tien.js`, một hàm).

| Cửa máy chủ | Nơi đang đọc | Trước | Sau |
|---|---|---|---|
| `GET /v2/customers` | tab Khách cũ (nay không gọi nữa) | mọi nhân viên thấy tiền | bỏ tiền |
| `GET /v2/customers/search/:q` | Bán hàng (`ThanhKhach`, `BanHangMoi`), hộp Thêm khách | thấy tiền | bỏ tiền; hai màn Bán hàng đọc `GET /v2/customers/:phone` sau khi chọn |
| `GET /customers`, `/search`, `/stats`, `/:id/children` | không màn nào của quầy đọc tiền ở đây | thấy tiền (`/stats` lỗi 500 trên kho mới, nay chạy) | bỏ tiền |
| `GET /wallets` | không màn nào gọi | mọi ví của quán | cần `view_reports` → 403 |
| `GET /refunds/pending` | không màn nào đọc `current_balance` | số dư từng khách | bỏ tiền |
| `GET /khach/tong-quan`, `/khach/ds` (mới) | tab Khách | — | bỏ tiền; ô thứ sáu thành "Tất cả"; gọi thẳng nhóm `co_tien_vi` → 403 |
| `GET /thong-bao/dem`, `/tin-ten`, `POST` / `PUT /thong-bao/tin` với nhóm `co_tien_vi` | ngăn soạn, màn Thông báo | — | cần `view_reports` → 403 |
| MỘT khách: `/v2/customers/:phone`, `/customers/:id`, `/phone/:p`, `/qr/:c`, `/wallets/:phone` | Bán hàng, màn một khách, `TheKhach`, `ViKhach`, `HoSoKhach`, đơn | có tiền | GIỮ NGUYÊN (bán bằng ví, ví người thân) |
| `POST /wallets/reconcile-all` | nút đối soát, đã có quyền riêng | có số dư | không đổi, xem Phát hiện 3 |
| `GET /viec/hop` (`du_lieu.so_du`) | hộp việc duyệt | số dư MỘT khách của việc đang xin | không đổi, xem Phát hiện 3 |

## Ảnh hưởng (LUAT §9)
- **ĐỔI:** các cửa trong bảng trên với người không xem báo cáo · tab Khách · cách màn Bán hàng lấy ví (chọn khách rồi đọc một khách) · tìm khách gõ không dấu cũng ra · ô "Gửi cho" ở màn Thông báo có thêm "Sinh nhật hôm nay", "Thẻ sắp hết hạn", "Khách ruột" · tin có tên mang đúng tên từng người ở tin đẩy và hộp tin.
- **PHẢI GIỮ NGUYÊN (có ca khoá):** một khách vẫn có ví (D9) · chủ quán, quản lý vẫn thấy tiền (D10) · nhãn khoá, đăng ký chờ, ghi chú ở tìm kiếm (D14) · tin thường gửi y như cũ, gửi lại cùng lời được, khách không có App vẫn thấy trong hộp tin (N17) · khách bị khoá không gắn vào đơn (G4, G7) · trần tin, giờ yên lặng, công tắc (N9–N11) · `/api/kh`: không đổi cửa, trường, mã lỗi · cấu trúc CSDL: không đổi.
- **Việc song song:** không xem được nhánh / PR khác (`git ls-remote` bị người gác chặn). Với COMBO-1b: `utils/api.js`, `KhungChonMon.jsx`, `banHang.css` KHÔNG sửa; `BanHangMoi.jsx` sửa ba chỗ (Phát hiện 1).

## Chỗ vá → đột biến
| Chỗ vá | Đột biến |
|---|---|
| Bỏ tiền ở từng cửa danh sách | `BV-TIEN-V2-DS` `BV-TIEN-V2-TIM` `BV-TIEN-V1-DS` `BV-TIEN-V1-TIM` `BV-TIEN-V1-STATS` `BV-TIEN-V1-CON` `BV-TIEN-DS-MOI` `BV-TIEN-TONG-QUAN` `BV-TIEN-MOI-VI` `VS-TIEN-CHI-BO-BALANCE` `VS-TIEN-CHAN-CA-MOT-KHACH` `VS-TIEN-AN-CA-CHU` |
| Quyền ở cửa mới | `BV-NHOM-VI-CAN-QUYEN` `BV-CUA-MOI-DANG-NHAP` `BV-NHOM-VI-GUI` |
| Tổng quan tuần | `VS-TUAN-SO-CA-TUAN` `VS-GHE-DEM-DON-HUY` `VS-TUAN-TU-CHU-NHAT` `VS-CHIEU-NGUOC` `BV-CHUA-DU-SO` `BV-QUAN-MOI-MO` `VS-QUAY-LAI-CUNG-NGAY` |
| Sáu ô, danh sách từng trang | `VS-RUOT-DEM-DON` `VS-SINH-NHAT-6-NGAY` `BV-SINH-29-02` `VS-THE-SAP-HET-CA-HET` `VS-VI-CA-QUA-HET-HAN` `BV-KHACH-DA-XOA` `VS-TRANG-LECH` `VS-NHOM-LA-TAT-CA` `BV-XEM-THEM-TRUNG` |
| Tìm khách | `BV-TIM-KHONG-DAU` `VS-TIM-CO-DAU-BO-DAU` `BV-TIM-SO-CACH` `BV-TIM-84` |
| Tin mang tên | `BV-GUI-THAY-TEN` `VS-TEN-THAY-CHUOI` `BV-TEN-MAC-DINH` `BV-XUNG-HO-SAN` `BV-TEN-DAI` `BV-CHI-NGUOI-NHAN` `BV-HOP-THAY-TEN` `BV-GUI-HAI-LAN` `VS-CHAN-LAP-TIN-THUONG` `BV-CONG-TAC-TAT` `BV-NHOM-CHI-XEM` `BV-LOI-DAI` `BV-TEN-NHOM-AN` |
| Bán hàng đọc ví sau khi chọn | `BV-CHON-DOC-VI` `BV-CHON-CAU-MUON` `VS-DOC-VI-HONG-GAN-THIEU` `BV-CHON-SAN-KHOA` `BV-CHON-SAN-NHOM` `VS-CHON-SAN-HANG-TRONG` `VS-LAM-MOI-QUA-TIM` |
| Tab Khách | `BV-MO-KHACH-CAU-MUON` `BV-SO-LA-TREO` `VS-SO-GUI-CA-7-NGAY` |
| Ngăn soạn, Zalo, chữ | `BV-HOI-LAI` `VS-ZALO-MO-TRUOC` `VS-ZALO-LOI-KHONG-TEN` `BV-TAT-UU-DAI` `VS-CAU-MAU-DAI` `VS-SO-8-CHU` |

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

## Phát hiện (không sửa trong việc này)
1. **Chồng với COMBO-1b.** Trong `BanHangMoi.jsx`: `chonKhach` thêm tham số `hangQuan = dsHang`; khối `chonSan` mới ngay sau nó; ba dòng trong `lamMoiSoDu`. Khi ghép: chạy lại `thu_KHACHTQ1.js` nhóm G và bài của COMBO-1b.
2. **Tự thử `cong_cu/tu_thu/kich_ban/03_khach.js` (ngoài Phạm vi) theo màn cũ.** Chỉ nút Tổng duyệt chạy, cổng PR không chạy. Bước chi tiết sẽ đỏ ở ba chỗ: ô "Số dư" → `.kq-b3 > div` đầu, thẻ `b`; bỏ bước bấm "Thêm…"; nút "🎫 Đổi quà" → nút "Đổi quà" trong `.kq-v4`.
3. **Hai cửa vẫn trả số dư cho người có quyền riêng của chúng:** `POST /wallets/reconcile-all` và `GET /viec/hop` (`du_lieu.so_du`, từng khách của việc đang xin). Không phải danh sách khách nên giữ; chủ quán muốn siết thì làm việc riêng.
4. **`HOP_DONG_API_KH.md` (ngoài Phạm vi) có câu tả tin "không chèn tên khách".** Nay tin gửi từ tab Khách có tên của chính người nhận; dạng câu trả không đổi nên không tăng `PHIEN_BAN`. Đề nghị chat sửa câu tả. Tin mang tên cũng không vào hộp tin của người tắt Ưu đãi, khác tin thường.
5. **Bộ so khớp tiền của bản sao đỏ sẵn:** kịch bản `10_` đỏ y hệt trên bản gốc với dòng "Điểm hứa ở ô mã bill"; kịch bản 19 mới gặp đúng dòng đó (`cong_cu/khop/**` ngoài Phạm vi).
6. **Bài cũ đỏ sẵn trên bản gốc, ngoài bộ kiểm chính (số hỏng y hệt trước và sau việc này):** ANHAPP1 1 · COLY1 1 · DOIQUATAT1 1 · GIAMDOT1 15 · GIAOMA1 12 · QUATANG1 4 · VIECDUYET1 20 · VIQUA1 2 · THONGBAOKM1 1; P15QR trỏ file không còn.
7. Khách mới chỉ đăng ký trên App (chưa duyệt) chỉ hiện khi tìm, không nằm trong sáu ô. Quán không có gói nạp nào đang bán thì nút "Nạp tiền" mở nhóm Nạp tiền trống.
8. Màn Thông báo cho khách hiện nguyên chữ "Tên từng khách ơi," ở tin mang tên (màn đó ngoài Phạm vi).

## Người gác chặn
- `git ls-remote` [GIT-LENH] và `git fetch origin main` [GIT-KEO]: không xem được nhánh và PR khác đang mở.
- `git worktree` [GIT-LENH]: chạy bài đỏ trên cây `git archive` thay thế.
- Công cụ trí nhớ [CC-LA]: không dùng.
- `nproc`, vòng `for`, `cd …;` [B-CHUONGTRINH] [B-CD-VITRI]: đổi sang lệnh đơn. `sed -i` [SED-I]: dùng công cụ Edit.
- `git add client/dist` [GIT-ADD]: ghi tên từng file.
- Chạy bài thử có cụm khoá khi chưa commit [B-BIMAT-CHU]: commit rồi chạy.
- Đọc nhật ký phiên bằng Python [B-MANOI]: soạn lại file.
