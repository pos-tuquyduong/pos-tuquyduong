# MANKHACH-2b — trạng thái

## Bước 1 — đối chiếu bản chụp (18.12.2026)
- Nhánh: `viec/MANKHACH-2b` · cây sạch · HEAD `6f4e7ff` = FETCH_HEAD `6f4e7ff` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  6f4e7ff PHIEU: MANKHACH-2b — màn khách khi thu tiền (chờ duyệt kế hoạch)
  d37c83d Merge pull request #245 from pos-tuquyduong/viec/LAM-TRON-1b
  4ce2343 PHIEU: LAM-TRON-1b — chat ghi đúng tên kich_ban.js + thu_P20.js vào Phạm vi (S7)
  ```
- Sổ việc (`python3 dong_tien_do.py`): `[ ] MANKHACH-2b` còn mở.

## Bước 2–3 — đọc code, lập kế hoạch
- Đã đọc: phiếu, `server/utils/manKhach.js`, `server/routes/man-khach.js`, `server/utils/giuCho.js`, `server/utils/lamTron.js`,
  `client/src/pages/ManKhach/*` (index, ManChay, ManThu, ManChonVoucher, MaGhep, luu), `client/src/pages/BanHang/ThuTien.jsx`, `ManPin.jsx`,
  `ManQr.jsx`, `ManKetThuc.jsx`, phần thu tiền của `BanHangMoi.jsx`, `tinh.js` (làm tròn, thanBaoGio), `server/routes/hoaDon.js` (dungMaNhanDiem),
  `server/utils/maBill.js`, `thiet_ke/demo_man_khach.html`, `ban_mau_pos/` (khung thu tiền + LAM-TRON-1), `QUYET_DINH_CHU_QUAN.md` đợt 31.10, 01–02.11, 16–17.12.
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG ở đây.

## Câu hỏi
Năm câu chờ chủ quán quyết — chi tiết + đề xuất ở `ke_hoach.md` mục 4 (Q1–Q5). Tóm tắt:
- **Q1** "Bấm Thanh toán" ở quầy thật là lúc nào (quầy thật không có nút Thanh toán riêng; tiền mặt là mặc định).
- **Q2** PIN trên màn khách CHƯA có (PIN đang nhập trên máy quầy) — làm trong 2b hay tách việc riêng.
- **Q3** Trừ tài khoản một phần: số trừ = số dư khách (lộ gián tiếp) — giữ như QR đang hiện, hay che.
- **Q4** Bản mẫu `ban_mau_pos/` chưa có màn khách — thêm khung màn khách vào bản vẽ đã chốt (phiếu cho phép, xin xác nhận lại).
- **Q5** Số trừ tài khoản hiện trước PIN (tiền mặt + trừ một phần) hay chỉ sau PIN.

## Soát kế hoạch (agent độc lập, 18.12)
- Bắt: bài cũ `thu_QUET2b.js` N2 sẽ đỏ (sửa danh sách trắng), phiên tiền mặt là biến cục bộ `chayPhien` (báo ở đó, không ở effect),
  "Cảm ơn" trả đủ tài khoản hiện 0đ, `ThuTien` dựng lại theo key làm `dua` về 0, số trừ hiện trước PIN (→ Q5), tách `chiaTaiKhoan` nên là hàm thuần,
  sai tên trường `het_han` → `het_han_luc`. Đã đưa hết vào `ke_hoach.md` mục 2, 6.

## Lần chạy 2 (`/lam-viec MANKHACH-2b tiep`, 18.12.2026) — bước 1
- Nhánh `viec/MANKHACH-2b` · cây sạch · HEAD `4b8fe47` = FETCH_HEAD `4b8fe47` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  4b8fe47 PHIEU: MANKHACH-2b — chat duyệt kế hoạch (Q1, Q2 E1, Q3, Q4 theo đề xuất; Q5 b kín hơn)
  24cb681 MANKHACH-2b: kế hoạch (chờ duyệt) — hiện trạng, phương án, 5 câu hỏi chủ quán
  6f4e7ff PHIEU: MANKHACH-2b — màn khách khi thu tiền (chờ duyệt kế hoạch)
  ```
- Chat duyệt (phiếu, commit `4b8fe47`): PA A1 · Q1 chạm nút thu · Q2 = E1 (PIN màn khách tách MANKHACH-2c, không đổi đường PIN) · Q3 trừ tài khoản chỉ
  SAU PIN, không số dư, không chữ "hết tiền" · Q4 thêm MỘT khung Màn khách vào bản mẫu · Q5 = b: trước PIN chỉ hoá đơn + "mời nhập PIN".
- Đổi so với kế hoạch do Q5 b: KHÔNG tách `chiaTaiKhoan` khỏi `giuCho.js` (bước thu không tính gì về tài khoản) → không đụng đường tiền `giuCho`.
- Người gác chặn `memory_list` (công cụ không trong danh sách) — bỏ qua, không cần cho việc.

## Bước 4–6 — bài thử, vá, kiểm
- Bài thử mới `cong_cu/thu_MANKHACH2b.js` (62 ca: A hàm thuần · B ThuTien.jsx THẬT bấm nút · C máy chủ thật kho tạm · D ManThu / ManCamOn vẽ thật · E chỗ nối dò chuỗi)
  + `ban_mau_pos/thu/thu_mankhach.js` (13 ca) + `cong_cu/thu_QUET2b.js` N2 (thêm baoThu; N9 đỏ sẵn trên gốc — khớp kenhId). Bằng chứng: `bang_chung_do.txt`.
- Vá:
  - `server/utils/manKhach.js`: `baoThu` + `boNhoThu` (bộ nhớ, sống `SONG_GIAY`, tính lại khi thân mới / hỏng / cũ quá 10 giây, bỏ kết quả về muộn theo `lan`),
    `dungBuocThu` (tiền mặt = `giuCho.tienMatThu` — CÙNG hàm phiên; tài khoản → `cho_pin`, không số), `dungCamOn` (khách đưa / trả lại / tiền thừa +
    `het_han_chu` qua `hoaDon.dungMaNhanDiem` — không `ma`; `tru_tai_khoan` sau chốt), `tenDongRieng` (tên gift / nạp bằng hàm tên taoDon).
    Thứ tự `trangThai`: QR → cảm ơn → bước thu → chọn voucher → rảnh.
  - `server/routes/man-khach.js`: `POST /quay/thu` (authenticate).
  - `client/src/pages/BanHang/tinh.js`: `phimTien`, `buocThuManKhach`, `NHIP_BAO_THU_MS`. `ThuTien.jsx`: `onBuocThu` gọi trong hàm bấm (không useEffect —
    bài KET-NOI-1). `BanHangMoi.jsx`: bước thu gắn khoá `${tong}-${khoa}`, gửi + nhắc 4 giây, null khi hết; `baoManKhach(phien.id)` sau phép so giá, trước chốt.
  - `MaGhep.jsx` `baoThu`, `api.js` `manKhachApi.baoThu`. `ManThu.jsx`: nhánh tiền mặt / tài khoản + `ManCamOn`; `ManChay.jsx` dùng `ManCamOn`.
  - `ban_mau_pos/ban_mau_pos.html`: khung `#mankhach` (giỏ → tiền mặt / QR → Cảm ơn); `DAC_TA.md` §1 + §7 (382 → 395).
  - `kiem_tra_truoc_khi_giao.js`: THÊM `chayBaiThat('cong_cu/thu_MANKHACH2b.js')`.
- Bỏ một tối ưu sau khi `npm test` bắt: `baoPhien` bỏ dựng danh sách món cho phiên không QR làm `thu_CHUKHACH1.js` D1/D2/D4 đỏ → trả về như cũ (K5).

### Chỗ vá → đột biến (`dot_bien.py`, 37 tên)
| Chỗ vá | Đột biến |
|---|---|
| bước thu tiền mặt theo hàm phiên (vào ví / tiền thừa / trả lại) | VS-TRON-KHONG-VAO-VI · BV-TIEN-THUA-VANG-LAI · VS-TRA-LAI-AM |
| tài khoản trước PIN chỉ `cho_pin` (Q5 b) | BV-Q5-CHO-PIN · VS-HIEN-SO-DU |
| tên dòng gift / nạp | BV-TEN-GIFT |
| kiểm đầu vào / quyền / sống | BV-CACH-HOP-LE · VS-KHACH-DUA-NOI · VS-KHACH-DUA-TRAN · BV-SONG-THU · BV-ROUTE-XAC-THUC |
| Cảm ơn | BV-CAM-ON-KHACH-DUA · VS-HIEN-MA-BILL · BV-CAM-ON-GIO-HET · BV-CAM-ON-TRU-TK |
| `buocThuManKhach` (Q1) | VS-GIO-HUA-TRON · BV-TK-KHONG-SO |
| ThuTien báo khi chạm | BV-KHONG-BAO-THU · VS-PHIM-BAO-CU · BV-CHON-CACH-KHONG-BAO · VS-BAO-KHONG-AN-TOAN |
| BanHangMoi / MaGhep / api | BV-KHONG-BAO-PHIEN-TM · BV-BUOC-KHONG-KHOA · BV-KHONG-NHAC-LAI · VS-THAN-KHAC-PHIEN · BV-API-BAO-THU · BV-MAGHEP-BAO-THU · BV-MAGHEP-TRA-BAO-THU |
| ManThu / ManCamOn / ManChay | VS-MAN-TU-TRON · BV-DONG-LAM-TRON · VS-CHU-THOI · BV-MAN-TK-CHO-PIN · VS-CAM-ON-DA-NHAN-0 · BV-CAM-ON-CU |
| bản mẫu khung Màn khách | VS-BM-GIO-HUA-TRON · VS-BM-HIEN-MA · VS-BM-CHU-THOI |

Kết quả: lượt đầu 36 đột biến BẮT 34 · SỐNG 1 (BV-MAGHEP-BAO-THU nhắm nhầm dòng — dòng `return` do QUET2b N2 canh → tách thành BV-MAGHEP-BAO-THU +
BV-MAGHEP-TRA-BAO-THU) · HỎNG 1 (VS-BM-CHU-THOI khớp 2 chỗ); chạy lại 3 tên đó: BẮT 3/3. Đối chứng xanh cả 3 bài.

## Phát hiện
- `cong_cu/thu_QUET2b.js` N9 đỏ sẵn trên gốc từ KENH-1a (thêm `kenhId` vào phụ thuộc effect báo giỏ, bài không sửa theo) và bài này KHÔNG nằm trong
  `npm test` (không có dòng `chayBaiThat`) nên không ai thấy. Việc này sửa N9 cho khớp; đưa QUET2b vào bộ kiểm là việc sau.
- `CLAUDE.md` §3 còn ghi "186 phép của bản mẫu" — số thật 395 (`DAC_TA.md` §7). Máy không sửa CLAUDE.md.
