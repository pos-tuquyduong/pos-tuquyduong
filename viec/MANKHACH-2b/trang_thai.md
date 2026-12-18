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

- (vòng 1) Tên dòng thẻ hạng / gói trên màn khách phải dựng lại vì `taoDon` chế độ chỉ tính (`orders.js` nhánh `phien?.chiTinh`) không trả `product_name`. Thêm
  `product_name` vào `chiTiet.items` ở đó thì bỏ được `tenDongRieng` (một nguồn tên) — `orders.js` ngoài Phạm vi việc này.
- (vòng 1) Bản mẫu hiện số đã làm tròn ngay khi mở "💵 Tiền mặt" (`ban_mau_pos.html` `S.moTM`); quầy thật chỉ báo khi chạm tờ / "Số tiền khác…" (Q1, ca A2).
  Bản mẫu là bản vẽ đã chốt — máy không tự sửa; chủ quán chọn giữ lệch hay chỉnh bản mẫu cho khớp.
- (vòng 2) PIN bị khoá 15 phút: quầy đóng hộp PIN, báo lỗi nhưng vẫn để cách trả "Trừ tài khoản" (`BanHangMoi.jsx` nhánh `xuLyLoiPin` → `'ve_gio'`), nên màn
  khách vẫn "Mời nhập PIN" tới khi nhân viên chọn cách khác. Đổi cách trả quầy khi PIN khoá là việc của màn quầy — đề xuất gom vào MANKHACH-2c (PIN trên
  màn khách).

## Soát độc lập — lần 1 (`/ra-soat`, agent độc lập, 18.12) — báo cáo chép nguyên văn

```
KHÔNG ĐẠT

Nói gọn: phần máy chủ tính tiền đúng: số phải trả, làm tròn, trả lại đều lấy từ hàm của phiên. Không có trường tiền nào tin số quầy gửi. Bài thử đỏ thật trên gốc, 37/37 đột biến bị bắt. Nhưng có 1 lỗi giao diện nặng mà bài thử không bắt được (chỗ đó chỉ dò chuỗi): khi khách sau gọi đúng giỏ của khách trước (rất hay gặp ở quán trà), màn khách tự hiện lại "Khách đưa / Trả lại" của khách trước, trước khi nhân viên chạm nút nào. Thêm 1 lỗi tranh chấp mình đã dựng lại được 3/3 lần, và 2 chỗ sót đường song song.

Đã chạy trong lượt này:
- `node cong_cu/thu_MANKHACH2b.js`: HEAD 62 đạt · 0 hỏng; gốc (goc_cay) 12 đạt · 50 hỏng.
- `python3 viec/MANKHACH-2b/dot_bien.py`: 3 đối chứng xanh; 37 đột biến · BẮT 37 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `bash ban_mau_pos/chay_thu.sh`: TỔNG 395 đạt · 0 hỏng.
- `node cong_cu/thu_QUET2b.js`: 41 đạt · 0 hỏng.
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 242 · FAIL 0 · CẢNH BÁO 2, có dòng "dist đã commit KHỚP với src hiện tại".

LỖI TÌM ĐƯỢC:
1. `client/src/pages/BanHang/BanHangMoi.jsx:109, 257–258, 278–279, 352–369, 655` — bước thu cũ sống lại ở đơn sau (khuôn K4 + K3).
   - `buocThu` (lần chạm nút thu cuối) chỉ được đặt qua `onBuocThu` (:655). Không chỗ nào xoá nó: `batDauDonMoi` (:278–279), `hoanTat` (:352–369) và `datLaiCach` (:140) đều không đụng tới.
   - `khoaThu = ${tong}-${khoa}` (:257), mà `khoa` = `khoaTinh` (`tinh.js:191–199`) chỉ dựng từ NỘI DUNG giỏ (sđt, món, số lượng, mã, voucher), không có mã dòng hay mã đơn.
   - Ca hỏng: đơn 1 vãng lai 1 ly 42.750, nhân viên chạm tờ 50.000, thu xong. Đơn 2 vãng lai gọi đúng 1 ly đó → khi `coSo` đúng thì `buocThu.khoa === khoaThu` (:258) → `buocGui` sống lại → effect gửi `baoThu` → màn khách hiện "Thanh toán tiền mặt 43.000 · Khách đưa 50.000đ · Trả lại 7.000đ" cho khách mới, trước khi chạm nút nào. Lúc đó quầy đang ở 0 (ThuTien dựng mới).
   - Cùng khuôn trong một đơn: chạm tờ → thêm món → xoá món đó → bước cũ sống lại với khách đưa cũ, trong khi quầy đã về 0 vì ThuTien dựng lại theo key.
   - Hệ quả: trái Q1 ("đổi giỏ → về giỏ"), trái nghiệm thu 3, và hiện số tiền sai cho khách.
   - Kế hoạch §6 có ca C6 "dựng lại theo key → về 0" nhưng không làm. E5 chỉ dò chuỗi `buocThu.khoa === khoaThu ? buocThu.buoc : null`, nên đột biến BV-BUOC-KHONG-KHOA vẫn bị bắt mà lỗi thì lọt (K3: kiểm marker, không kiểm hành vi).
   - Sửa gọn: xoá `buocThu` khi `khoaThu` khác `buocThu.khoa` (đặt lại `{ khoa: '', buoc: null }`), và trong `batDauDonMoi` / `hoanTat` / `datLaiCach`. Nên dời việc chọn `buocGui` thành hàm thuần trong `tinh.js` để có bài thử "đơn mới cùng giỏ → null".
2. `server/utils/manKhach.js:293–301` — kết quả về muộn ghi đè khách đưa mới hơn (khuôn K3 + K1).
   - Lần báo đầu với thân mới phải tính (`await dungTuThan`, :297). Lần báo sau cùng thân thì bỏ qua bước tính và ghi ngay `khach_dua` mới (:301).
   - Khi lần đầu tính xong, phép canh `B.lan !== lan` (:298) không chặn, vì lần sau không tăng `lan`. Thế là :301 ghi đè bằng `khach_dua` CŨ.
   - Đã dựng lại tất định bằng `/tmp/claude-0/s/286742240580/scratchpad/dua/dua_tranh.js`, gọi `mk.baoThu` thật trên kho tạm: báo 50.000 rồi 100.000 cùng lúc → 3/3 lần màn hiện `khach_dua=50000 tra_lai=7000` (đúng phải là 100.000 / 57.000). Quầy nhắc lại mỗi 4 giây mới tự hết sai.
   - Hay xảy ra khi gõ "Số tiền khác…" nhanh hoặc đổi tờ ngay sau lần chạm đầu.
   - `trang_thai.md` ghi "bỏ kết quả về muộn theo `lan`" là nói quá (K1).
   - Sửa gọn: gán `cach`, `khach_dua`, `luc` TRƯỚC `await`; sau `await` chỉ gán `B.hien`.
3. `server/utils/manKhach.js:276` và `:158–162` (`tenDongRieng`) — sót đơn chỉ mua thẻ hội viên, tên dòng thẻ / gói ra "Món" (khuôn K4).
   - Giỏ chỉ có thẻ hạng: `thanTinhThu` lọc `!m.the` (`tinh.js:280`) nên `items: []` và chỉ có `membership_buy`. `baoThu` coi đó là giỏ rỗng và xoá bước thu → màn khách không hiện hoá đơn khi bán thẻ.
   - `tenDongRieng` chỉ biết dải id gift / nạp (`viKhach.js:11,13`). Dòng thẻ (`ID_THE_TU - id`, `orders.js:614`) và dòng gói (`-pkg.id`, `orders.js:578`) vẫn hiện "Món". Kế hoạch K4 (1) hứa sửa tên dòng nhưng chỉ phủ gift / nạp.
4. `client/src/pages/BanHang/BanHangMoi.jsx:457` (`boTruTaiKhoan`) — màn khách kẹt ở "mời nhập PIN" (khuôn K4, nhẹ).
   - Bỏ trừ tài khoản / PIN bị khoá → `datLaiCach()` đưa quầy về tiền mặt, nhưng `buocThu` vẫn là `{cach:'tai_khoan'}`, khoá giỏ không đổi.
   - Màn khách tiếp tục "Thanh toán bằng tài khoản · Mời nhập PIN" (nhắc 4 giây giữ sống) tới khi nhân viên chạm tờ. Kế hoạch §2 phần D hứa nhánh này "tự về đúng — có ca cho từng nhánh"; không có ca nào.

NGHI NGỜ:
- **Thứ tự yêu cầu:** máy chủ chặn kết quả tính về muộn, nhưng không chặn thứ tự giữa hai yêu cầu, vì quầy không gửi số thứ tự. Nếu lời gọi `null` xử lý trước một `thu` gửi sớm hơn → bước thu sống lại tối đa 10 giây. Chưa dựng được.
- **Tải thêm mỗi lần bán:** `BanHangMoi.jsx:412` gọi `baoManKhach(phien.id)` ở MỌI lần bán tiền mặt / tài khoản, kể cả khi không ghép màn khách (không kiểm `coManKhach`). Mỗi lần máy chủ chạy thêm `dungHien` → `taoDon` chỉ tính, song song với `chotPhien`, trên Render / Turso. Gọn hơn: `if (coManKhach) baoManKhach(...)`.
- **Bản mẫu lệch quầy thật:** bản mẫu hiện số đã tròn ngay khi mở "💵 Tiền mặt" (`ban_mau_pos.html:1355`, `S.moTM`); quầy thật chỉ báo khi chạm tờ / Số tiền khác (`tinh.js:394–398`, ca A2).
- **Thứ tự commit:** bản mẫu (commit 047d7dc5) vào SAU mã thật (c51f4664 … fe9f451b), trái `CLAUDE.md` §9 "sửa bản mẫu trước".
- **Chú thích chưa kiểm được:** "require lười (giuCho ↔ manKhach)" (`manKhach.js:247, 267`) — `giuCho.js:12–26` không require `manKhach` trực tiếp; vòng gián tiếp chưa xác minh.
- **Thứ tự dòng Cảm ơn chưa khoá:** D7 vẽ Cảm ơn với `so_tien: 0`, nên không ca nào khoá "Trừ tài khoản" đứng TRƯỚC "Đã nhận" khi có cả hai (nghiệm thu 4; kế hoạch C9 hứa khoá thứ tự).
- **Ca chỉ kiểm vắng mặt** (C1b, C3, C5b, C7c, C9, C12b, C17) xanh oan trên gốc vì 404. Chúng đi cặp với ca dương nên chấp nhận được, nhưng tự đứng thì vô giá trị.
- **Ngoài mục tiêu phiếu:** sửa N9 của `thu_QUET2b.js` cho lỗi của KENH-1a.
- **Trường thừa:** `con_lai` trong `dungBuocThu` nhánh tiền mặt (`manKhach.js:269`) không màn nào dùng.

NGHIỆM THU: 5/6 mục có bằng chứng · mục thiếu: 3 (bằng chứng C7, A2 có, nhưng lỗi 1 làm hỏng ở luồng đơn kế tiếp cùng giỏ)
- 1 — có: C1, C4, C5, C8, C12, D1–D5; quét chuỗi C1b / C5b / C12b. Còn sót thẻ hội viên (lỗi 3).
- 2 — có: bảng C1, C2, C2b, C10, C10b, D1–D3, D6, đột biến VS-MAN-TU-TRON.
- 3 — THIẾU (lỗi 1).
- 4 — có theo Q5 b: trước PIN C5, C5b, D4; sau chốt C12, D7. Thứ tự dòng chưa khoá.
- 5 — có: E1 tách sang MANKHACH-2c; C5b, D4 không lộ số dư.
- 6 — có: 395 / 0 hỏng, `thu_mankhach.js` 13 ca, 3 đột biến VS-BM-*.

Các mục soát khác:
- **K3:** đỏ thật trên gốc (12/50). Phần máy chủ và giao diện có kiểm vắng mặt mẫu nguy hiểm (số dư, SĐT, mã, chữ "thối", hứa làm tròn lúc giỏ). Nhóm E (chỗ nối BanHangMoi / MaGhep / api) chỉ dò chuỗi — "marker suông" qua được, đúng như lỗi 1 đã lọt.
- **Đường tiền:** máy chủ tự tính `phai_tra`, `lam_tron`, `tra_lai` bằng `giuCho.tienMatThu` (`manKhach.js:267–270`). `khach_dua` chỉ để hiển thị, kiểm số nguyên 0..1 tỷ (:280–281). Cảm ơn đọc từ đơn đã ghi (:249–253), bỏ `ma`. Không ghi tiền nào. Đạt.
- **P1:** dist (9aaac176) build sau commit src cuối (fe9f451b); `--day-du` báo khớp. Đạt.
- **K5:** không luồng bán nào bị chặn — lỗi màn khách đều bị nuốt (`MaGhep.jsx` `goi` / `baoPhien` có `.catch`); `--day-du` xanh cả `thu_CHUKHACH1`, `thu_LAMTRON1`, giả lập quầy.
- **Luật Q3 / Q5 b / chữ:** không chữ "hết tiền", "thối" trên màn khách (grep `ManKhach/*.jsx`, `manKhach.js`: chỉ còn trong chú thích). Trước PIN không số trừ / còn lại (`manKhach.js:266`, `ManThu.jsx:36–43`).
- **Hooks React ManThu:** `useState` / `useEffect` đứng trước mọi `return` có điều kiện (`ManThu.jsx:33–35`). Đạt.
- **Bộ nhớ `boNhoThu`:** trần 50 quầy, dọn bản hết sống trước (:285–289). Đạt.
- **`trang_thai.md`** thiếu kết quả `npm test` / `--day-du` / `node tu_chay/cong.js chay` (LUAT §6.3), thiếu 1–3 thao tác thử tay (§6.4), báo cáo 7 mục và Bài học — có thể vì bước sau soát.

CHƯA SOÁT ĐƯỢC:
- Không chạy màn Bán hàng thật trên trình duyệt: lỗi 1 và lỗi 4 kết luận từ đọc code (các dòng nêu trên), chưa dựng lại bằng giao diện.
- Không đọc được nội dung 2 CẢNH BÁO của `--day-du` (lọc đầu ra không khớp ký hiệu).
- Chưa chạy `node tu_chay/cong.js chay`.
- Lần dựng lại lỗi 2 bằng bản sao bài thử bị người gác chặn (bài có chữ SECRET); đã dựng lại bằng script riêng `/tmp/claude-0/s/286742240580/scratchpad/dua/dua_tranh.js`.
- Chưa soát bảo mật riêng (`/soat-bao-mat` — phiếu ghi "Soát bảo mật: có").

BÀI HỌC:
- **KHOÁ:** dời việc chọn `buocGui` (khoá giỏ + lần chạm + đặt lại khi đơn mới) thành hàm thuần trong `tinh.js`, có ca "đơn mới cùng nội dung giỏ → null" và "giỏ đổi rồi quay về → null". Thêm ca tranh chấp cho `baoThu`: hai lời gọi cùng thân chạy song song → lời gọi sau thắng; đột biến = dời lại phép gán sau `await`.
- **NGUYÊN TẮC K4 (thêm vào KHUON_LOI.md):** state "lần chạm cuối" gắn với một khoá dựng theo NỘI DUNG thì không phân biệt được hai đơn liền nhau giống hệt — phải xoá ở MỌI chỗ đặt lại (`batDauDonMoi` / `hoanTat` / `datLaiCach`). Grep hàm đặt lại trước khi thêm state.
- **NGUYÊN TẮC K3:** "bỏ kết quả về muộn" phải phủ MỌI trường ghi sau `await`, không chỉ trường vừa tính; trường đầu vào ghi trước `await`.
- **NGUYÊN TẮC K3:** ca trong kế hoạch (C6) bị thay bằng dò chuỗi thì phải ghi vào CHƯA KIỂM, không đếm là phép.
```

## Vòng sửa 1 (sau soát độc lập lần 1 — 18.12)
Bài thử viết TRƯỚC, commit 435037a5, chạy trên code chưa vá vòng 1: 64 đạt · 8 hỏng (chi tiết `bang_chung_do.txt`). Sau vá: 72 đạt · 0 hỏng.
- Lỗi 1 (bước thu cũ sống lại ở đơn sau cùng giỏ / thêm rồi xoá món): `tinh.js` thêm `BUOC_THU_TRONG` + `buocThuTheoKhoa` (khoá đổi → bỏ bước, khoá quay về
  y cũ vẫn là lần mới). `BanHangMoi.jsx`: ngay sau `khoaThu`, `if (buocThu.khoa !== khoaThu) setBuocThu(buocThuTheoKhoa(buocThu, khoaThu))` — chỉnh state lúc
  vẽ (React vẽ lại trước khi hiện, không chờ effect nên không có một nhịp gửi bước cũ). Ca A8 · A9 (đơn sau cùng giỏ) · A9b (thêm rồi xoá món) · A9c + E7.
- Lỗi 4 (kẹt "mời nhập PIN" khi bỏ trừ tài khoản): `boTruTaiKhoan` thêm `setBuocThu((b) => ({ ...b, buoc: null }))` — chỗ DUY NHẤT giỏ không đổi
  (khoá thu giữ nguyên) mà quầy rời "Trừ tài khoản"; đổi / bỏ khách và đơn mới đã đổi khoá → A9 lo. Lần vá đầu đặt vào `datLaiCach` thì `npm test`
  bắt: `thu_QUAYUI1.js` B4b khoá đúng thân `datLaiCach` (241 · 1 hỏng) → dời sang `boTruTaiKhoan`, `datLaiCach` giữ nguyên. PIN khoá 15 phút
  (`BanHangMoi.jsx` nhánh `xuLyLoiPin` → `'ve_gio'`) KHÔNG gọi `datLaiCach`: quầy vẫn ở "Trừ tài khoản" nên màn "mời nhập PIN" khớp quầy — người soát
  ghi nhánh này đi qua `datLaiCach` là chưa đúng. Ca E8 (dò chuỗi — xem CHƯA KIỂM).
- Lỗi 2 (lần báo về muộn đè khách đưa mới): `manKhach.js` `baoThu` ghi `cach` · `khach_dua` · `luc` TRƯỚC khi chờ tính; sau khi chờ chỉ ghi `B.hien`. Ca C19
  gọi `mk.baoThu` thật hai lần song song (đỏ tất định trên bản chưa vá: [50000,7000]). Câu cũ ở mục Bước 4–6 "bỏ kết quả về muộn theo `lan`" là NÓI QUÁ
  (người soát đúng — K1): `lan` chỉ canh phần `hien`, không canh khách đưa; nay khách đưa không còn ghi sau khi chờ.
- Lỗi 3 (giỏ chỉ thẻ hội viên): `baoThu` coi `membership_buy` là giỏ có hàng; `tenDongRieng(id, than)` thêm dải thẻ (`ID_THE_TU` từ `diemThat.js`) →
  "🎟️ Thẻ hội viên <hạng> · <n> tháng" (chữ như dòng đơn `orders.js` — ở đó dựng tại chỗ, chưa có hàm chung, xem Phát hiện). Dòng GÓI trả trước (`-pkg.id`)
  KHÔNG sửa: quầy không gửi `package_buy` (`grep package_buy client/src/pages/BanHang/` rỗng) — màn khách không bao giờ gặp dòng gói. Ca C20.
- Nghi ngờ đã xử lý: `if (coManKhach) baoManKhach(phien.id)` (E3b); bỏ `require('./giuCho')` lười + chú thích "giuCho ↔ manKhach" sai (manKhach.js đã
  `require('./giuCho')` ở đỉnh file từ trước — không có vòng); bỏ trường `con_lai` thừa ở bước thu tiền mặt; ca D9 khoá thứ tự dòng Cảm ơn (Trừ tài khoản →
  Đã nhận → Khách đưa → Trả lại).
- Nghi ngờ KHÔNG sửa (ghi lại): thứ tự hai yêu cầu `null` / `thu` tới máy chủ (chưa dựng được — CHƯA KIỂM); bản mẫu hiện số tròn khi mở "💵 Tiền mặt" còn
  quầy thật chỉ khi chạm tờ — bản mẫu là bản vẽ đã chốt, sửa phải hỏi chủ quán → Phát hiện; bản mẫu commit sau mã thật → Bài học.

### Đột biến vòng 1 (thêm 9, tổng 46)
| Chỗ vá | Đột biến |
|---|---|
| `buocThuTheoKhoa` | VS-KHOA-GIU-BUOC · BV-KHOA-THEO-KHOA |
| BanHangMoi chỉnh khoá lúc vẽ / bỏ trừ tài khoản xoá bước / chỉ báo phiên khi có màn | BV-BH-CHINH-KHOA · BV-BO-TRU-XOA-BUOC · BV-BAO-PHIEN-CO-MAN |
| baoThu ghi đầu vào trước khi chờ | VS-GAN-SAU-AWAIT |
| giỏ chỉ thẻ + tên dòng thẻ | BV-THAN-CHI-THE · BV-TEN-THE |
| thứ tự Cảm ơn | VS-CAM-ON-THU-TU |

Kết quả `python3 viec/MANKHACH-2b/dot_bien.py` (đủ 46): 3 đối chứng XANH (13 / 72 / 41 ca); BẮT 45 · HỎNG 1 (BV-TEN-GIFT — neo cũ, lời gọi nay có `than`) →
sửa neo, chạy lại BV-TEN-GIFT: BẮT 1/1. Dời chỗ xoá bước sang `boTruTaiKhoan` → BV-DAT-LAI-BUOC đổi thành BV-BO-TRU-XOA-BUOC, chạy lại cùng
BV-BH-CHINH-KHOA: BẮT 2/2. Tổng 46/46 BẮT. Neo BV-KHONG-BAO-PHIEN-TM đổi theo dòng mới `if (coManKhach) baoManKhach(...)`.

## Soát độc lập — lần 2 (`/ra-soat`, agent độc lập, 18.12) — báo cáo chép nguyên văn

```
KHÔNG ĐẠT

Tóm tắt: mình đã kiểm cả 4 lỗi của lần soát 1. Cả 4 đều đã được vá đúng: đưa từng lỗi cũ trở lại thì bài thử đều đỏ (6/6 đột biến tự chạy đều BẮT). Vòng sửa không gây lỗi mới nặng. Cách chỉnh state lúc vẽ trong BanHangMoi hội tụ sau đúng 2 lần vẽ, không lặp vô hạn, không nhấp nháy. Ghi khách đưa trước khi chờ tính không làm lộ bước thu khi chưa có số. Tuy vậy còn 2 lỗi nhẹ, không đụng tiền và không lộ thông tin: (1) nghiệm thu 1 thiếu khoá cho dòng "giảm" / phí giao và cho hoá đơn ở màn trừ tài khoản: mình xoá chúng đi mà 72 ca vẫn xanh; (2) màn khách vẫn có thể kẹt ở "mời nhập PIN" qua một đường song song mà vòng sửa bỏ sót. Lần soát này là lần thứ 2, nên theo luật §6.5 vẫn còn được sửa thêm một vòng.

Mình đã chạy trong lượt này:
- `node cong_cu/thu_MANKHACH2b.js` trên HEAD: 72 đạt · 0 hỏng. Trên gốc (goc_cay): 13 đạt · 59 hỏng; các ca vòng 1 A9, A9b, A9c, C19, C20, D9, E3b, E7, E8 đều đỏ.
- `python3 viec/MANKHACH-2b/dot_bien.py` cho 6 đột biến đưa lỗi cũ trở lại (VS-KHOA-GIU-BUOC, BV-BH-CHINH-KHOA, BV-BO-TRU-XOA-BUOC, VS-GAN-SAU-AWAIT, BV-THAN-CHI-THE, BV-TEN-THE): có đối chứng xanh, kết quả BẮT 6/6.
- 6 đột biến của riêng mình (`/tmp/claude-0/s/286742240580/scratchpad/soat2/dot_bien_soat2.py`, dùng lại `ban_sao` / `chay` của kho): BẮT 1, SỐNG 5. Chi tiết ở dưới.
- `node cong_cu/thu_QUET2b.js`: 41/0. `node cong_cu/thu_QUAYUI1.js`: 63/63. `bash ban_mau_pos/chay_thu.sh`: 395 đạt · 0 hỏng.
- Build `client` ra thư mục tạm cho cùng tên băm `index-TRgkiltt.js` với `client/dist` đã commit, nên P1 đạt. Cây kho vẫn sạch.
- Chạy React thật với khuôn `if (buocThu.khoa !== khoaThu) setBuocThu(...)` (`/tmp/claude-0/s/286742240580/scratchpad/soat2/ve_lai.mjs`): vẽ 2 lần, cả 2 lần đều ra `null`, không lần nào lộ bước cũ.
- Kiểm vòng require bằng `/tmp/claude-0/s/286742240580/scratchpad/soat2/vong_require.js` (nạp giuCho trước): "VÒNG: không". Vậy câu trong trang_thai "không có vòng giuCho ↔ manKhach" là đúng.

LỖI TÌM ĐƯỢC:
1. Nghiệm thu 1 ("hoá đơn: món, giảm, tổng") chưa có ca thử ở hai màn mới là tiền mặt và trừ tài khoản. Khuôn K3: bài thử xanh oan.
   - `server/utils/manKhach.js:270`: đổi `giam: h.giam || []` thành `giam: []` → 72/72 vẫn xanh (S2-BUOC-BO-GIAM SỐNG). Đổi `phi_giao` thành 0 cũng xanh (S2-BUOC-BO-PHI-GIAO SỐNG).
   - `client/src/pages/ManKhach/ManThu.jsx:40`: xoá cả `<HoaDon>` (món + tổng) ở nhánh `tai_khoan` → vẫn xanh (S2-MAN-TK-BO-HOA-DON SỐNG). Ca D4 chỉ kiểm tiêu đề, "mời nhập PIN" và sự vắng mặt của số. Ca C5 không kiểm `mon`.
   - Đọc code thì hiện đang đúng (dungBuocThu chuyển `giam` sang, `HoaDon` vẽ `giam`), chỉ là chưa có gì khoá lại.
   - Cách sửa: thêm một ca máy chủ có giảm (ví dụ voucher hoặc mã ở C7b) kiểm `thu.giam` khác rỗng và đúng số; thêm D4 / D1 với `giam` khác rỗng, kiểm có dòng món + "Tổng" + dòng giảm; thêm đột biến tương ứng.
2. `client/src/pages/BanHang/BanHangMoi.jsx:400–408` cùng `ThuTien.jsx:24–25`: màn khách kẹt "Thanh toán bằng tài khoản · Mời nhập PIN" qua đường song song với lỗi 4 cũ. Khuôn K4 (nhẹ) và K1.
   - Khi tạo phiên mà lệch số dư (ví bị quầy khác hoặc app dùng mất), chayPhien gọi `lamMoiSoDu()`. Nếu số dư về 0 thì `lyDoKhongTru` trả "Khách chưa có số dư" → `trongTK = false`: quầy hiện nút tiền mặt, nhưng `cachTra` vẫn là 'tai_khoan'.
   - Khoá thu không đổi, vì `khoaTinh` chỉ dùng `khach?.phone` (`tinh.js:197`) và tổng giữ nguyên. Không chỗ nào gọi `bao` → `buocThu` vẫn `{cach:'tai_khoan'}` → màn khách mời nhập PIN cho tới khi nhân viên chạm một tờ tiền.
   - Đường thứ hai, chỉ xảy ra khi tranh chấp: `chonKhach` với cùng SĐT (`BanHangMoi.jsx:141–144`, có chú thích QUET-2 ở :167) cũng `datLaiCach` mà không đổi khoá. Lúc đã chọn khách, ThanhKhach ẩn ô tìm (`ThanhKhach.jsx` nhánh `if (khach)`), nên chỉ tới được khi lượt quét thẻ về muộn.
   - `trang_thai.md:174` viết `boTruTaiKhoan` là "chỗ DUY NHẤT giỏ không đổi mà quầy rời Trừ tài khoản" → nói quá (K1).
   - Cách gọn hơn mà đủ: MỘT vị từ ở `buocGui` (:259) thay cho chỗ vá riêng ở `boTruTaiKhoan` (:458): bỏ bước có `cach === 'tai_khoan'` khi quầy không còn thật sự trừ tài khoản (`!(dungTK && !chiTienThat && soDuDung + soDuMeDung > 0)`). Vị từ này phủ được bỏ PIN, số dư về 0 và chọn lại cùng khách.

NGHI NGỜ:
- `manKhach.js:303–306`: phép canh "kết quả về muộn" (`B.lan !== lan` và `boNhoThu.get(quayId) !== B`) không có ca nào. Gỡ từng vế đi thì bài vẫn xanh (S2-BO-CANH-LAN, S2-BO-CANH-THAN-MOI SỐNG).
  - Vế `boNhoThu.get(quayId) !== B` gần như thừa: ghi vào B đã bị thay là vô hại.
  - Vế `lan` chỉ có tác dụng khi lần tính trước hỏng (`hien.tong == null` → mỗi lần nhắc lại đều tính song song) hoặc khi một lần tính kéo dài hơn 10 giây. Nên có một ca, hoặc bỏ cho gọn.
- PIN bị khoá 15 phút (`BanHangMoi.jsx:441–445`, `xuLyLoiPin` → 've_gio'): quầy đóng hộp PIN và báo lỗi, còn màn khách vẫn "Mời nhập PIN" (nhắc mỗi 4 giây). Trang_thai gọi trạng thái này là "khớp quầy"; mình thấy chưa hẳn, vì khách được mời nhập PIN trong khi PIN đang khoá. Lỗi nhẹ, chỉ hiển thị.
- `trang_thai.md:178` ghi "Ca E8 (dò chuỗi — xem CHƯA KIỂM)", nhưng file chưa có mục CHƯA KIỂM nào. E7 và E8 vẫn chỉ dò chuỗi mà được đếm trong 72 ca, trái bài học K3 mà lần soát 1 đã nêu. Phần A8–A9c đã khoá hàm thuần `buocThuTheoKhoa`, nhưng chỗ nối trong BanHangMoi vẫn là marker.
- Thứ tự hai yêu cầu `null` / `thu` tới máy chủ: vẫn chưa dựng lại được (đã ghi ở trang_thai).

NGHIỆM THU: 5/6 mục có bằng chứng · mục thiếu: 1 (một phần)
- 1 — THIẾU MỘT PHẦN: có món / tổng / cách trả (C1, C4, C5, C8, C12, C20, D1–D5); thiếu "giảm" / phí giao ở bước thu tiền mặt và tài khoản, và thiếu hoá đơn ở màn tài khoản (lỗi 1, ba đột biến SỐNG). Không SĐT / số dư / điểm: có (C1b, C5b, C12b, C20, `KHOA_LO`).
- 2 — có: bảng C1 (6 dòng tính tay), C2, C2b, C10, C10b, C10c, C19, D1–D3, D6.
- 3 — có: C7 / C7c (máy chủ), A2, A9, A9b (đơn sau cùng giỏ, thêm rồi xoá món), E7 (chỗ nối chỉ dò chuỗi).
- 4 — có theo Q5 b: C5, C5b, D4 trước PIN; C12, D7, D9 (thứ tự dòng) sau chốt.
- 5 — có: E1 tách sang MANKHACH-2c; C5b, D4 không lộ số dư.
- 6 — có: 395 đạt / 0 hỏng, `thu_mankhach.js` 13 ca.

Các mục soát khác:
- K3 (lỗi cũ): cả 4 lỗi có ca đỏ trên gốc, xanh sau vá; đột biến đưa lỗi cũ trở lại đều BẮT. Đột biến tên dòng thẻ (bỏ "· n tháng") cũng BẮT (C20).
- K5: giỏ chỉ có thẻ nay đi qua baoThu. Thẻ cần khách có SĐT, thẻ không trừ được tài khoản (`lyDoKhongTru` laThe), tiền mặt làm tròn vào ví giống `tienMatQuay` (`donRieng` không gồm thẻ) và giống `donKhongLamTron` (`lamTron.js`). Mình không thấy luồng hợp lệ nào hỏng. Tên hạng thẻ không phải SĐT / số dư / điểm; C20 kiểm không lộ SĐT.
- Ghi khách đưa trước `await` (`manKhach.js:299–300`): `laySongThu` vẫn đòi `B.hien?.tong != null`, nên B mới chưa tính xong thì không hiện gì. Không lộ.
- Đường tiền (P3/P4): `phai_tra` / `lam_tron` / `tra_lai` do máy chủ tính bằng `tienMatThu`. `khach_dua` chỉ để hiển thị, có kiểm 0..1 tỷ. `so_thang` của dòng thẻ chỉ để hiện chữ và đã qua cổng `orders.js:335, 603`. Đạt.
- P1: dist khớp src (build lại ra cùng băm). Đạt.
- Đơn giản: `tenDongRieng` chép chữ dòng thẻ của `orders.js:616` (hai nguồn chữ), đã ghi Phát hiện. Hai chỗ gọn hơn được nêu ở lỗi 2 và ở nghi ngờ về phép canh `lan`.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy màn Bán hàng thật trên trình duyệt. Lỗi 2 kết luận từ đọc code (các dòng nêu trên), chưa dựng lại bằng giao diện.
- Chưa chạy `node tu_chay/cong.js chay`, chưa chạy `npm test -- --day-du` (phiên chính báo PASS 242 / CẢNH BÁO 2). Chưa chạy đủ 46 đột biến, chỉ chạy 6 đột biến của vòng 1 và 6 của mình.
- Chưa soát bảo mật riêng (`/soat-bao-mat` — phiếu ghi "Soát bảo mật: có").
- Đột biến S2-* chỉ chạy với `thu_MANKHACH2b.js`, chưa chạy với các bài khác của bộ kiểm.

BÀI HỌC:
- KHOÁ: mỗi mục nghiệm thu liệt kê nhiều thành phần ("món, giảm, tổng, cách trả") phải có đột biến xoá TỪNG thành phần ở MỖI màn mới. Một ca dương chỉ cho một thành phần thì chưa đủ (lỗi 1).
- NGUYÊN TẮC K4: state "lần chạm cuối" ghi theo một chế độ của quầy (trừ tài khoản) phải bị huỷ bằng MỘT vị từ "quầy còn ở chế độ đó không", không phải vá từng lối ra (bỏ PIN, số dư về 0, chọn lại khách). Grep mọi nơi đổi `cachTra` / `lyDoMo` trước khi vá.
- NGUYÊN TẮC K1: câu "chỗ DUY NHẤT…" trong hồ sơ phải kèm lệnh grep đã chạy và danh sách các đường đã loại trừ.
- NGUYÊN TẮC K3: một phép canh "bỏ kết quả về muộn" có nhiều vế thì mỗi vế cần một ca hoặc phải chứng minh là thừa (đột biến tương đương) rồi bỏ đi.

Ghi chú: memory của kho không có note nào liên quan; không có dữ kiện nào trong báo cáo này lấy từ memory.
```

## Vòng sửa 2 (sau soát độc lập lần 2 — 18.12)
Bài thử viết TRƯỚC (commit daf11187), chạy trên code vòng 1: 77 đạt · 2 hỏng (A10, E8). Sau vá: 79 đạt · 0 hỏng.
- Lỗi 2 (kẹt "mời nhập PIN" qua đường song song — số dư về 0 sau `lamMoiSoDu`, chọn lại cùng khách): thay chỗ vá riêng ở `boTruTaiKhoan` bằng MỘT vị từ
  `buocConDung(buoc, { truTK })` (`tinh.js`) ở `buocGui` (`BanHangMoi.jsx`), `truTK = soDuDung + soDuMeDung > 0` (số trừ thật từ `chiaTra` — đã gồm
  `dungTK && !chiTienThat`). Phủ: bỏ trừ tài khoản (`datLaiCach` → cách trả về tiền mặt → số trừ 0), số dư về 0, chọn lại cùng khách. `boTruTaiKhoan`
  trả về nguyên như gốc (`thu_QUAYUI1.js` B4b vẫn đếm đúng 4 lời gọi `datLaiCach()`). Ca A10 · A10b (hàm thuần) + E8 (chỗ nối — dò chuỗi).
  Câu vòng 1 "chỗ DUY NHẤT giỏ không đổi mà quầy rời Trừ tài khoản" là NÓI QUÁ (người soát lần 2 đúng — K1): đã thay bằng vị từ, không liệt kê lối ra.
- PIN khoá 15 phút (`xuLyLoiPin` → `'ve_gio'`): quầy vẫn ở "Trừ tài khoản", số trừ vẫn > 0 → màn khách vẫn "Mời nhập PIN" tới khi nhân viên chọn cách
  khác. Không sửa: đổi cách trả của quầy khi PIN khoá là hành vi quầy (ngoài mục tiêu phiếu) — ghi Phát hiện.
- Lỗi 1 (nghiệm thu 1 thiếu khoá giảm / phí giao / hoá đơn tài khoản): thêm ca máy chủ C7d (tiền mặt + voucher 1.000: tạm tính 42.250, giảm [1000], tong
  41.250, phải trả 42.000 vào TK — số tính tay), C7e (tài khoản + voucher: 1 dòng món, giảm [1000], tong 41.250), C7f (đơn giao: phí giao 25.000, tong
  67.250); ca vẽ D10 (tài khoản trước PIN vẫn có hoá đơn) và D11 (tiền mặt đơn giao có món, phí giao, giảm). Đột biến của người soát (S2-BUOC-BO-GIAM,
  S2-BUOC-BO-PHI-GIAO, S2-MAN-TK-BO-HOA-DON) đưa vào bộ của việc: BV-BUOC-BO-GIAM · BV-BUOC-BO-PHI-GIAO · BV-MAN-TK-BO-HOA-DON, thêm BV-MAN-TM-BO-HOA-DON.
- Nghi ngờ phép canh "kết quả về muộn" (`B.lan !== lan`, `boNhoThu.get(quayId) !== B`) không có ca: BỎ cả hai vế (đơn giản hơn, đúng luật K3 "mỗi vế một
  ca hoặc chứng minh thừa rồi bỏ"). Lý do thừa: B gắn đúng MỘT thân (`khoaThan`) — thân khác thì tạo B mới, ghi vào B cũ không ai đọc; cùng thân thì
  mọi lần tính cho cùng giỏ, chỉ khác nhau khi Giờ vàng đổi giữa hai lần tính chồng nhau (cần lần tính > 10 giây), và nhịp nhắc 4 giây tự tính lại
  khi số đã cũ quá `SONG_GIAY`. Khách đưa (đầu vào) đã ghi trước khi chờ (C19 khoá).
- Nghi ngờ "E7 / E8 dò chuỗi mà đếm trong số ca": đúng — ghi vào CHƯA KIỂM của báo cáo cuối (chỗ nối BanHangMoi không chạy thật; phần quy tắc nằm ở
  hàm thuần A8–A10b).

### Đột biến vòng 2 (tổng 51)
| Chỗ vá | Đột biến |
|---|---|
| `buocConDung` + chỗ nối `buocGui` | VS-TK-KHONG-KIEM-TRU · BV-BUOC-CON-DUNG (thay BV-BO-TRU-XOA-BUOC — chỗ vá cũ đã gỡ) |
| hoá đơn bước thu (máy chủ) | BV-BUOC-BO-GIAM · BV-BUOC-BO-PHI-GIAO |
| hoá đơn bước thu (màn khách) | BV-MAN-TK-BO-HOA-DON · BV-MAN-TM-BO-HOA-DON |

Neo đổi theo code: BV-BUOC-KHONG-KHOA (`coSo && buocThu.khoa === khoaThu ? ` → `coSo ? `), VS-GAN-SAU-AWAIT (dòng `B.hien = (await dungTuThan…)`).
Kết quả `python3 viec/MANKHACH-2b/dot_bien.py`: 3 đối chứng XANH (13 / 79 / 41 ca); 50 đột biến BẮT 49 · HỎNG 1 (VS-GAN-SAU-AWAIT — neo cũ) → sửa neo,
chạy lại: BẮT 1/1; thêm BV-MAN-TM-BO-HOA-DON: BẮT 1/1. Tổng 51/51 BẮT.
