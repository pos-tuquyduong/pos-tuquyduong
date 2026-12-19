# MANKHACH-2c — Trạng thái

## Đối chiếu bản chụp (bước 1)

- Nhánh: `viec/MANKHACH-2c`; cây sạch.
- `git rev-parse --short HEAD FETCH_HEAD`: `aac6ae7` · `aac6ae7` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  aac6ae7 PHIEU: MANKHACH-2c — khách nhập PIN trên màn khách (chờ duyệt kế hoạch)
  257240e Merge pull request #251 from pos-tuquyduong/viec/DIEM-HESO-2
  2d62552 GOP-DIEM-HESO-2: trạng thái sau ghép main + HEAD ĐÃ KIỂM
  ```

## Đối chiếu bản chụp — phiên làm tiếp (sau duyệt kế hoạch)

- Nhánh `viec/MANKHACH-2c`; cây sạch. `git rev-parse --short HEAD FETCH_HEAD`: `76fa57f` · `611bee1` → HEAD là tổ tiên → `git pull --ff-only`.
- `git log --oneline -3` sau kéo:
  ```
  611bee1 PHIEU: MANKHACH-2c — thêm ban_mau_pos/thu/thu_mankhach.js vào Phạm vi
  76fa57f PHIEU: MANKHACH-2c — chat duyệt kế hoạch
  4006830 MANKHACH-2c: trạng thái — đối chiếu bản chụp, soát kế hoạch, 6 câu hỏi chờ duyệt
  ```
- Máy chứa khởi động lại giữa phiên (lúc chạy `npm test`) — cây giữ nguyên, chạy lại bộ kiểm.
- Gọi lại `/lam-viec MANKHACH-2c tiep` giữa vòng soát: nhánh đúng, cây sạch; `git fetch` → HEAD `1eee1853` · FETCH_HEAD `611bee15` (FETCH_HEAD là tổ tiên —
  máy có commit chưa push → tiếp, không kéo). `git log --oneline -3`:
  ```
  1eee1853 MANKHACH-2c: trạng thái — tiến độ, bảng chỗ vá → đột biến, Phát hiện
  fcfdb4b5 MANKHACH-2c: bằng chứng đỏ trên gốc + SỐ CA
  1bb36739 MANKHACH-2c: DAC_TA — số phép bản mẫu 432
  ```

## Tiến độ

- Bước 2 (đọc) xong · bước 3 kế hoạch `ke_hoach.md` xong · soát kế hoạch bằng agent độc lập (mục dưới).
- Soát kế hoạch (agent độc lập chỉ đọc): không ngoài Phạm vi (trừ `thu_mankhach.js` đã xin), không phạm Cấm. 1 lỗi NẶNG đã kiểm lại trong code
  và sửa trong kế hoạch: sai PIN 2 lần liên tiếp → `key` của `ManPin` không đổi (`BanHangMoi.jsx:428`, `:698`) → kẹt; thêm đếm lần `lan`. 9 điểm nhẹ đã
  đưa vào — `ke_hoach.md` mục 8.
- Phiếu ghi **CHỜ DUYỆT KẾ HOẠCH** → commit, push, **DỪNG** ở đây. Chưa viết bài thử, chưa sửa code.
- Phiên làm tiếp (sau duyệt): bài thử `cong_cu/thu_MANKHACH2c.js` viết trước, commit `d24b1fe` + `d156b21` (B7c), ĐỎ trên gốc `611bee1`
  (13 đạt · 57 hỏng) → code → XANH 69 đạt · 0 hỏng. `thu_QUET2b.js` N2 (danh sách hàm trả của `useQuayManKhach`) sửa thường: đỏ trên gốc (40 · 1),
  xanh 41 · 0. Bản mẫu `thu_mankhach.js` +11 ca (13 → 24): đỏ trên gốc (18 · 6), xanh 24 · 0; `bash ban_mau_pos/chay_thu.sh` 421 → 432 đạt · 0 hỏng.
  Bằng chứng: `bang_chung_do.txt`.
- Đột biến `dot_bien.py`: 61 · BẮT 61 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng ba bài xanh). Vòng đầu 58/61: `BV-TAY-KHONG-DONG` SỐNG → dòng `dong()`
  thừa ở nhánh `tay` của `choPinManKhach` (hàm dừng đã đóng lượt) — bỏ dòng, bỏ đột biến; `VS-LUU-MAY` làm sập bài (localStorage trong node) → viết lại
  đột biến dạng chữ; `BV-BM-DAT-LAI` SỐNG → ca bản mẫu "đặt lại quầy" siết (bán đơn mới sau đặt lại), thêm ca "In xong" + `BV-BM-IN-KHONG-XOA`.
- `npm test`: 3 hỏng lúc đầu đều do kho NÔNG (`fatal: bad revision 'cbbb809..HEAD'` — thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1 tra lịch sử git) →
  `git fetch --unshallow` → ba bài chạy riêng xanh (100 · 40 · 90). 2 cảnh báo có sẵn (packages.js:201 GET-ghi, chú thích số dòng 6 > 5) — không thuộc việc này.
- `node kiem_tra_truoc_khi_giao.js --day-du` (trước vòng soát 1): PASS 246 · FAIL 0 · CẢNH BÁO 2 (hai cảnh báo có sẵn như trên), "dist đã commit KHỚP với src hiện tại".
- **Vòng soát 1 (`/ra-soat`): KHÔNG ĐẠT** — báo cáo nguyên văn ở `## Soát độc lập — vòng 1`. Vòng sửa 1:
  - Chỗ nối chưa thử (4 đột biến người soát tự dựng SỐNG): thêm `[B2]` ManPin chạy hiệu ứng bằng React giả (M1–M5) và `[C2]` ManThu → ManChay →
    `manKhachApi.guiPin` (W1–W3); đột biến `BV-MANPIN-KHONG-HIEU-UNG`, `VS-NHAN-THANH-BO`, `VS-HUY-KHONG-BO`, `BV-TAY-KHONG-BAO-CHA`, `BV-BAT-DAU-TAY`,
    `BV-NUT-TAY-KHONG-NOI`, `VS-MANTHU-KHONG-NOI`, `BV-MANCHAY-KHONG-GUI`, `BV-MANCHAY-MAT-QUYEN`. Đầu bài thử ghi rõ `[B]` dựng tĩnh không chạy `useEffect`.
  - K5 "Nhập trên máy này" mất khi ManPin dựng lại: `hoiPinMoi` giữ `tay` suốt lượt hỏi PIN; ManPin `batDauTay` + `onTay`; BanHangMoi truyền + nhớ;
    đặt PIN lần đầu xong (Q2) đặt `tay: true` (G10, G12, M3–M5).
  - Hằng số / chặn chạm chép trùng: tách `server/utils/nhipManKhach.js` (SONG_GIAY, NHIP_CHAM_MS, TOI_DA_QUAY_NHO, `chamQuaNhanh`), `manKhach.js` và
    `pinManKhach.js` cùng gọi (voucher và PIN chung một mốc chạm mỗi màn); thu_QUET2b / thu_MANKHACH1 / thu_MANKHACH2b vẫn xanh.
  - Nghi ngờ "lượt chết khi thu chậm > 10 s": lượt đã lấy PIN sống tới HAN_PIN_GIAY 60 s (C5c: 15 s · 58 s còn, 61 s mất). Nghi ngờ "mở lại mang `lai` cũ":
    lượt mở lại sau thoát im đặt `lai` false (G11).
  - Chú thích ManThu trả về dòng `import TheQr`. Mục Câu hỏi sửa: Q6 chưa có câu trả lời riêng (không ghi "không còn câu hỏi mở").
  - Bài thử 69 → 81 ca, đỏ trên gốc 14 · 68, xanh 81 · 0; đột biến 61 → 77 · BẮT 77.
- `npm test` sau vòng sửa 1: PASS 241 · FAIL 0 · CẢNH BÁO 2 (hai cảnh báo có sẵn).
- **Vòng soát 2 (`/ra-soat`): KHÔNG ĐẠT** — báo cáo nguyên văn ở `## Soát độc lập — vòng 2`. Code đúng ở cả 3 chỗ đường chính, nhưng bài thử
  chưa khoá (6 đột biến người soát tự dựng SỐNG). Không lỗi tiền / bảo mật. Vòng sửa 2:
  - React giả có vòng đời (`gan()` trong bài thử): vẽ lại so mảng phụ thuộc, hàm dọn cũ rồi hiệu ứng mới, gỡ → mọi hàm dọn, `useRef` giữ qua lần vẽ.
    M5: bấm "Nhập trên máy này" → cha ghi `nhapTay` → vẽ lại ĐÓNG lượt ngay (trước khi gỡ). M6: gỡ ManPin → đóng lượt.
    Đột biến `VS-HIEU-UNG-DEPS-RONG` (M5), `BV-KHONG-TRA-HAM-DUNG` (M6). Lần chạy đầu `VS-HIEU-UNG-DEPS-RONG` SỐNG — M5 kiểm "có dong" SAU khi gỡ
    (gỡ luôn đóng lượt) → sửa M5 / M6 kiểm đóng lượt TRƯỚC khi gỡ; bỏ phần "thôi hỏi trong 40 ms" (nhịp hỏi thật 1 s — không chứng minh gì).
  - Vế "hỏi đều thì sống": F3c quầy hỏi mỗi 6 s, khách gõ sau 18 s → quầy vẫn nhận PIN; đột biến `BV-LAY-KHONG-LAM-MOI`.
  - Huỷ thôi bàn phím ngay (C4c, `VS-HUY-VAN-PHIM`); bước mẹ không mang "PIN chưa đúng" (G2b, `VS-ME-MANG-SAI`); bàn phím mang key = ma_luot
    (W1b, `BV-BANPHIM-KHONG-KEY`; React giả giữ key của phần tử).
  - Gọn (mục 8 của người soát): ManPin bỏ state `tay` riêng — `tay = !manKhach || dat || !!nhapTay`, cha (`hoiPin.tay`) là MỘT nguồn; prop
    `batDauTay` đổi tên `nhapTay`. Bài thử dựng BanPhimPin bằng `dungGia` (bỏ bộ React giả thứ hai).
  - Không làm: gom đoạn "bộ nhớ đầy bỏ quầy cũ" (chép 3 lần: `manKhach.js` ×2 có từ việc trước + `pinManKhach.moPin`) — ghi Phát hiện; lệch nhỏ
    bản mẫu `mkNhapTay` về giỏ "Tổng" — ghi Phát hiện.
  - Bài thử 81 → 86 ca: đỏ trên gốc 14 · 73, xanh 86 · 0. Đột biến 77 → 83 · BẮT 83 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng ba bài xanh).

## Chỗ vá → đột biến

| Chỗ vá | Đột biến (bài · ca bắt) |
|---|---|
| `pinManKhach.trangThaiPin` không trả PIN / luot | VS-PIN-RA-TRANG-THAI (B8) |
| `layPin` một lần, đúng luot, đúng tài khoản | VS-LAY-HAI-LAN (B2) · VS-KHONG-KIEM-LUOT (B5) · VS-KHONG-KIEM-NGUOI (G6) · VS-QUAY-SAI-NGUOI (B1) |
| `dongPin` đúng luot + tài khoản | VS-DONG-KHONG-KIEM-LUOT (G9) · VS-DONG-KHONG-KIEM-NGUOI (G6b) |
| `ghiPin` quầy từ khoá màn, đúng ma_luot, ghi một lần, huỷ chỉ khi chưa gửi | VS-QUAY-TU-MA-LUOT (B4) · VS-KHONG-KIEM-MA-LUOT (G7) · VS-GHI-DE (B13) · VS-HUY-SAU-PIN (G3) |
| `ghiPin` không trả PIN, kiểm dạng, nhịp chạm, không log | VS-TRA-PIN-CHO-MAN (B1a) · VS-KHONG-KIEM-DANG (B12) · BV-KHONG-NHIP-CHAM (B14) · VS-LOG-PIN (B8c) |
| PIN xoá sau 60 s · lượt chết sau 10 s · huỷ về quầy | BV-KHONG-HEN-GIO-XOA (B3a) · VS-R-SONG-MAI (F3) · VS-HUY-KHONG-VE (C4b) |
| `moPin` chỉ quầy có thật, bước hợp lệ, cờ lai | BV-QUAY-KHONG-CHO (B7c) · VS-BUOC-LA (B7b) · VS-LAI-MAT (G1d) |
| routes: no-store · khoá màn · JWT | BV-KHONG-NO-STORE (B1) · BV-KHONG-KHOA-MAN (B6) · BV-QUAY-KHONG-JWT (B7) |
| `manKhach.trangThai` thứ tự QR → PIN → Cảm ơn | BV-PIN-TRANG-THAI (A1c) · VS-CAM-ON-THANG (F1) · VS-R-CHE-QR (G5) |
| `tinh.js` xetLayPin / hoiPinMoi / choPinManKhach | VS-HUY-KHI-GUI (G4) · VS-MAT-MANG-CHO (A4) · VS-LAN-KHONG-TANG (G1) · BV-NHAN-KHONG-MO-LAI (G8) · VS-NHAN-MO-LAI-KHI-GUI (A6b) · BV-DUNG-KHONG-DONG (A5) · VS-HUY-THANH-TAY (C4) |
| `ManPin` chờ màn khách, đặt PIN ở quầy | BV-MANPIN-KHONG-CHO (A2) · VS-DAT-O-MAN-KHACH (A3b) |
| `BanHangMoi` key có lan · lai từ cờ sai · manKhach khi ghép | BV-KEY-KHONG-LAN (G1b) · VS-LAI-SUY-TU-LOI (G2) · VS-MAN-KHACH-KHI-KHONG-GHEP (F2b) |
| `api.js` PIN trong thân POST · `MaGhep` trả hàm PIN | VS-PIN-TRONG-DUONG (B8b) · BV-MAGHEP-TRA-PIN (thu_QUET2b N2) |
| `BanPhimPin` / `ManThu` màn khách | BV-KHONG-BAN-PHIM (C1) · VS-PHIM-XAO (C1) · VS-TU-GUI (C3) · VS-HIEN-SO-GO (C2) · VS-NHAN-ME (F2) · BV-LAI-KHONG-HIEN (G1c) · VS-DA-GUI-VAN-PHIM (C5) · VS-HUY-SAI-THAN (C2b) · VS-LUU-MAY (C8) · VS-TONG-0 (C7) |
| vòng soát 1 — ManPin chạy hiệu ứng / nút nhập tay | BV-MANPIN-KHONG-HIEU-UNG (M1) · VS-NHAN-THANH-BO (M1) · VS-HUY-KHONG-BO (M2) · BV-TAY-KHONG-BAO-CHA (M3) · BV-BAT-DAU-TAY (M4) · BV-NUT-TAY-KHONG-NOI (M5) |
| vòng soát 1 — giữ nhập tay · mở lại không mang lai | VS-TAY-MAT-KHI-DUNG-LAI (G10) · BV-BH-KHONG-NHO-TAY (G12) · BV-DAT-KHONG-TAY (G12) · VS-MO-LAI-GIU-LAI (G11) |
| vòng soát 1 — ManThu → ManChay → api | VS-MANTHU-KHONG-NOI (W1) · BV-MANCHAY-KHONG-GUI (W2) · BV-MANCHAY-MAT-QUYEN (W3) |
| vòng soát 1 — nhịp chung · lượt đã lấy sống 60 s | VS-NHIP-CHAM-NOI (B14) · VS-DA-LAY-CHET-SOM (C5c) · VS-DA-LAY-SONG-MAI (C5c) |
| vòng soát 2 — vòng đời ManPin · hỏi đều thì sống · huỷ thôi phím · bước mẹ · key bàn phím | VS-HIEU-UNG-DEPS-RONG (M5) · BV-KHONG-TRA-HAM-DUNG (M6) · BV-LAY-KHONG-LAM-MOI (F3c) · VS-HUY-VAN-PHIM (C4c) · VS-ME-MANG-SAI (G2b) · BV-BANPHIM-KHONG-KEY (W1b) |
| bản mẫu khung Màn khách | VS-BM-PHIM-XAO · VS-BM-TU-GUI · VS-BM-HIEN-SO · VS-BM-GUI-VAN-PHIM · BV-BM-HUY · BV-BM-TAY · BV-BM-DAT-LAI · VS-BM-ME-TEN · BV-BM-IN-KHONG-XOA · BV-BM-DONG-QUAY |

## Câu hỏi

Đã trả lời (chat duyệt kế hoạch, commit `76fa57f`): Q1 phím cố định · Q2 đặt PIN lần đầu ở quầy · Q3 "Mời nhập PIN tài khoản mẹ", không tên ·
Q4 nút "Xác nhận" khi đủ 4 số · Q5 đổi quà để sau (ghi Phát hiện). Phạm vi đã thêm `ban_mau_pos/thu/thu_mankhach.js` (`611bee1`).
**Q6 CHƯA có câu trả lời riêng của chủ quán** (phiếu chỉ duyệt Q1–Q5). Máy làm theo đề xuất trong kế hoạch đã duyệt: chấp nhận ở mức kế hoạch, đưa vào
soát bảo mật (bước 8b); soát coi là lỗi thật thì chặn. Kết luận cuối do chủ quán chốt.

<details><summary>Câu hỏi gốc (đã trả lời)</summary>

Sáu câu chờ chủ quán xác nhận — chi tiết + đề xuất ở `ke_hoach.md` mục 4 (Q1–Q5) và mục 8 (Q6):
- **Q1** bàn phím màn khách cố định (đề xuất) hay xáo trộn.
- **Q2** khách CHƯA có PIN (đặt lần đầu): giữ ở máy quầy (đề xuất).
- **Q3** bước PIN tài khoản mẹ: "Mời nhập PIN tài khoản mẹ", không tên (đề xuất).
- **Q4** gửi PIN bằng nút "Xác nhận" khi đủ 4 số (đề xuất), không tự gửi.
- **Q5** đổi quà ở màn Khách hàng (`DoiQua.jsx`, cũng xoay máy quầy): để sau (đề xuất).
- **Q6** (rủi ro 5, mục 8): nhân viên có tài khoản + biết mã quầy của quầy khác có thể thay lượt PIN đang mở của quầy đó. Đề xuất: chấp nhận ở
  kế hoạch (cần tài khoản nhân viên; nhân viên đứng quầy hôm nay vốn thấy PIN khi xoay máy), đưa vào soát bảo mật; soát coi là lỗi thật thì chặn.

Xin sửa phiếu: thêm `ban_mau_pos/thu/thu_mankhach.js` vào `## Phạm vi` (NT5 — phép bản mẫu cho khung Màn khách nằm ở file này; 2b đã sửa đúng file này).

</details>

## Phát hiện

- `ban_mau_pos/DAC_TA_BAN_HANG_2410.md:36` (mục 12) ghi "nhân viên xoay máy" cho PIN khách — sẽ cũ một phần sau việc này; ngoài Phạm vi, không sửa.
- (Q5, chủ quán chốt để sau) Đổi quà ở màn Khách hàng (`client/src/components/DoiQua.jsx`) vẫn dùng `ManPin` KHÔNG truyền `manKhach` → vẫn xoay máy
  quầy như hôm nay. Muốn khách gõ trên màn khách ở đó thì mở việc sau (truyền `manKhach` + `buoc`).
- `CLAUDE.md` §3 / §9 còn ghi "186 phép" cho bản mẫu — thực tế 432 sau việc này (421 trước); `DAC_TA.md` mục 7 đã ghi đúng. Ngoài Phạm vi.
- Neo đột biến của việc CŨ lệch vì việc này (ngoài Phạm vi, không sửa): `viec/QUET-2/dot_bien.py:58` (`VS-Q2-NHIP-CHAM` tìm
  `if (bayMs() - truoc < NHIP_CHAM_MS) return` trong `manKhach.js` — nay ở `nhipManKhach.chamQuaNhanh`); `viec/MANKHACH-2b/dot_bien.py:72-73` (tìm
  `chotVoucher, baoThu };` trong `MaGhep.jsx` — nay thêm `moPin, layPin, dongPin`). Chạy lại các bộ đó sẽ báo HỎNG ở đúng các đột biến này.
- `cong_cu/thu_QUET2.js` (KHÔNG nằm trong bộ kiểm) hỏng 3 ca T5/T6/T6a (mã `VUOT_SO_VOUCHER` thay `QUA_SO_VOUCHER`, trần voucher) — hỏng y hệt trên gốc
  `611bee1` (40 đạt · 3 hỏng, chạy bằng `dot_bien.py --goc`), không do việc này. Ca nhịp chạm của bài này vẫn xanh sau khi gom nhịp chung.
- `viec/MANKHACH-2c/__pycache__/` (bản dịch Python do người soát nạp `dot_bien.py`) — bị `.gitignore` bỏ qua, người gác không cho xoá ngoài nháp.
- Đoạn "bộ nhớ đầy thì bỏ quầy cũ nhất" chép ba lần: `server/utils/manKhach.js` (hai chỗ, có từ QUET-2 / MANKHACH-2b) và `pinManKhach.moPin`
  (việc này chép theo khuôn). Nên gom thành một hàm trong `nhipManKhach.js` ở việc sau — sửa hai chỗ cũ là ngoài mục tiêu phiếu (người soát vòng 2).
- Bản mẫu `mkNhapTay` đưa khung Màn khách về giỏ "Tổng"; mã thật về "Thanh toán bằng tài khoản · Mời nhập PIN" (`ManThu.jsx` nhánh không `nhap_pin`).
  Lệch nhỏ, không đụng hành vi đã chốt; sửa bản mẫu cần hỏi chủ quán (CLAUDE.md §9) nên để nguyên.

## Soát độc lập — vòng 1

(chép nguyên văn báo cáo agent soát; phiên chính không sửa chữ)

```
KHÔNG ĐẠT

Nói ngắn: phần máy chủ chắc chắn. PIN chỉ nằm trong bộ nhớ, lấy được một lần, gắn đúng quầy, đúng lượt, đúng tài khoản; mình không thấy PIN lọt ra câu trả lời hay log nào. Mình chạy lại bài thử: 69 đạt · 0 hỏng. Chạy 61 đột biến: BẮT 61. Chạy `--day-du`: PASS 246 · FAIL 0, có dòng "dist đã commit KHỚP với src hiện tại". Nhưng mình dựng thêm 5 đột biến trên bản chép trong thư mục tạm, và **4 cái SỐNG**, đều nằm trên đường chính của tính năng. Gỡ hẳn chỗ máy quầy nhận PIN từ màn khách, hoặc chỗ màn khách gửi PIN đi, thì bài thử vẫn xanh trọn. Phiếu ghi "Đột biến mỗi vế" nên chưa đạt. Có thêm vài lỗi nhẹ ở dưới.

LỖI TÌM ĐƯỢC:
- `client/src/pages/BanHang/ManPin.jsx:22-25` (đoạn `useEffect` gọi `choPinManKhach`, nối `nhan→onXong`, `huy→onBo`) — **không bài thử nào chạy đoạn này** — khuôn K3.
  - Ca A2/A3 dựng ManPin bằng `renderToStaticMarkup`, mà cách dựng này không chạy `useEffect` (`thu_MANKHACH2c.js:157-167`).
  - Đột biến tự dựng, chạy bằng đúng hàm `chay()` của `dot_bien.py`:
    - `S-BO-EFFECT` (thêm `false &&` trước `useEffect`) → SỐNG.
    - `S-NHAN-THANH-BO` (`nhan: (p) => moi.current.onBo(p)`) → SỐNG.
  - Nghĩa là máy quầy có thể không bao giờ lấy PIN, hoặc lấy được PIN rồi lại bỏ trừ tài khoản, mà 69 ca vẫn xanh.
  - Kế hoạch `ke_hoach.md:191` hứa ca A5 "dựng `ManPin` THẬT bằng React tối giản … bấm nút … có lời gọi `dongPin`". Thực tế A5 (`thu:126-133`) chỉ thử hàm thuần `choPinManKhach`.
- `client/src/pages/ManKhach/ManThu.jsx:42` (`onGui={onGuiPin}`) và `client/src/pages/ManKhach/ManChay.jsx:39-45` (`guiPin` gọi `manKhachApi.guiPin`) — đường gửi PIN của màn khách không có ca và không có đột biến — khuôn K3.
  - `S-MANTHU-KHONG-NOI` (`onGui={async () => {}}`) → SỐNG.
  - `S-MANCHAY-KHONG-GUI` (bỏ lời gọi `guiPin`) → SỐNG.
  - Ca C2b gọi thẳng `BanPhimPin.onGui` (`thu:229-236`), không đi qua ManThu, cũng không qua ManChay.
- `cong_cu/thu_MANKHACH2c.js:8` — đầu bài ghi "[B] ManPin.jsx THẬT (react-dom/server)", đọc như thể ManPin đã được thử thật. Không có dòng nào nói phần hiệu ứng chờ / lấy PIN **không** chạy — khuôn K1/K3.
  - `trang_thai.md` cũng không có mục CHƯA KIỂM. Kế hoạch `ke_hoach.md:192-193` dặn phải ghi CHƯA KIỂM cho phần "không chạy màn Bán hàng thật" và cho B8 (bài dựng app express riêng, không qua bộ ghi log của `server/index.js`).
- `client/src/pages/BanHang/ManPin.jsx:19` (`useState(!manKhach || dat)`) cộng với `BanHangMoi.jsx:428,445,455` (mỗi lần đặt màn PIN là `lan` mới, ManPin dựng lại) — khuôn K5, nhẹ.
  - Hễ ManPin dựng lại là lựa chọn "Nhập trên máy này" mất. Các lúc dựng lại: sang bước mẹ, PIN sai nhập lại, đặt PIN xong cần nhập lại để xác nhận.
  - Màn khách chết (máy chủ không biết) → nhân viên phải bấm "Nhập trên máy này" lại ở **mỗi** bước / mỗi lần nhập lại. Trong lúc đó máy quầy hiện "Đang chờ khách…" mãi.
  - Đặt PIN lần đầu ở quầy (Q2) xong thì bước "nhập lại để xác nhận" lại nhảy sang màn khách, dù khách đang đứng gõ ở máy quầy.
  - Cách gọn: giữ cờ "tay" trong `hoiPin` (truyền ManPin `batDauTay`) cho tới khi `setHoiPin(null)`.
- `server/utils/pinManKhach.js:11-14, 51-55` — chép lại hằng số `SONG_GIAY`, `NHIP_CHAM_MS`, `TOI_DA_QUAY_NHO` và khối giới hạn nhịp chạm (Map `lanGui`) của `server/utils/manKhach.js:46-48, 398-401` — vi phạm LUAT §2 "một quy tắc — một hàm" và §3 "hằng số một chỗ"; khuôn K1 vì kế hoạch nói khác code.
  - `ke_hoach.md:33` ghi "Nhịp chạm như `latTuMan` (dùng chung hàm nhịp)", code thì chép riêng.
  - Cách gọn: xuất `SONG_GIAY` / `NHIP_CHAM_MS` / `TOI_DA_QUAY_NHO` và một hàm `chanNhipCham(mayId)` từ một chỗ, để cả hai file gọi.
- `client/src/pages/ManKhach/ManThu.jsx:10-11` — chú thích "GIAO-DIEN-1 F: thẻ QR thương hiệu dùng chung" bị dời sang dòng `import BanPhimPin`. Dòng `import TheQr` mất chú thích. Chú thích sai — khuôn K1 (TU-CHAY-6), nhẹ.
- `viec/MANKHACH-2c/trang_thai.md` (mục Câu hỏi) ghi "Không còn câu hỏi mở". Nhưng Q6 chưa được chủ quán trả lời: phiếu `phieu.md:57-62` chỉ duyệt Q1–Q5. Q6 hỏi về việc nhân viên quầy khác thay lượt PIN của quầy đang hỏi (xem NGHI NGỜ) — khuôn K1.

NGHI NGỜ:
- **Bảo mật (Q6).** `pinManKhach.js:35-47` cho mọi JWT nhân viên gọi `moPin` cho bất kỳ `quay_id` nào. Lời gọi đó xoá lượt đang mở rồi tạo lượt mới; luot bí mật mới thuộc về người gọi.
  - Nhân viên ở máy khác biết `quay_id` của quầy A (16 ký tự hex, nằm trong localStorage máy A) có thể chen ngang. Khách gõ PIN vào lượt mới, người chen ngang lấy được PIN. Quầy A chỉ thấy chuyển sang nhập tay.
  - Muốn chen ngang phải có tài khoản nhân viên và có `quay_id`. Đường cũ (xoay máy quầy) nhân viên vốn cũng nhìn thấy PIN. Mình xếp nhẹ, nhưng việc chấp nhận rủi ro này phải do soát bảo mật / chủ quán chốt, máy không tự chốt được.
- `tinh.js` nhánh `'nhan'`: lấy được PIN là máy quầy thôi hỏi, nên `R.luc` không được làm mới. Nếu `taoPhien` chậm quá 10 s (Render ngủ / Turso chậm; hạn chờ phiên là 60 s), lượt chết. Màn khách đang "Đang kiểm tra PIN…" lùi về dòng chữ "Mời nhập PIN" (không có phím). Chỉ ảnh hưởng hiển thị, không sai tiền.
- `tinh.js` hàm `mo()` mở lại sau 2 nhịp (ca "thoát im") dùng lại `lai` cũ. Nếu lượt trước là lượt nhập lại sau PIN sai, màn khách lại hiện "PIN chưa đúng", dù lý do lần này không phải PIN sai.
- Đột biến `BV-KHONG-KHOA-MAN` bị bắt vì máy chủ trả HTTP 500 (`req.manKhach` không có), không phải 401 — vẫn tính là BẮT, nhưng ca B6 không phân biệt "chặn" với "sập".

NGHIỆM THU: 13/14 mục có bằng chứng · mục thiếu: "Đột biến mỗi vế"
- NT1 — có: A1c, A1b/C1, A2, A3, A4/A4b/A4c, A5. Đoạn ManPin chạy thật thì chưa thử (lỗi 1).
- NT2 — có ở máy chủ: B1, B2, B3/B3a/B3b, B4, B5, G6, B8, B8c, B10, B11. Chuỗi phía máy quầy chưa thử.
- NT3 — có: C1 (phím cố định), C2 (ẩn số), C3 (Xoá/Huỷ), C4/C4b (huỷ → quầy về chọn cách trả).
- NT4 — có: D1a, D1b, D1.
- NT5 — có: phép bản mẫu trong `thu_mankhach.js`, 24 ca. Đối chứng xanh trong lúc chạy đột biến. `DAC_TA.md` ghi 432.
- Ca thử bảo mật:
  - khoá màn sai → 401: B6/B6b.
  - màn khách quầy A gửi cho phiên quầy B: B4.
  - lấy 2 lần: B2.
  - quá 60 s: B3/B3b.
  - PIN không có trong câu trả lời / log: B8/B8b/B8c (log chỉ phủ các route, không phủ `index.js`).
  - sai PIN đếm chung giới hạn: B11.
  - khách không tài khoản / ví không đủ: A6 (chỉ dò chuỗi).
  - màn khách mất kết nối → quầy nhập tay: A4, A5, A2.
  - **"Đột biến mỗi vế": THIẾU** — 4 đột biến SỐNG ở chỗ nối ManPin, ManThu, ManChay.

Phần soát theo thứ tự:
- **K3.** Bài thử đỏ trên gốc 611bee1 (13 đạt · 57 hỏng, `bang_chung_do.txt:115`). Mình chạy lại thấy xanh 69 · 0. Chạy lại đột biến: 61 · BẮT 61 · SỐNG 0, đối chứng ba bài đều xanh.
  - Các ca "vắng mặt" (B8, B8c, G5, F3…) xanh sẵn trên gốc, nhưng ca nào cũng có đột biến riêng bắt được → có giá trị.
  - Lỗ hổng duy nhất là chỗ nối giao diện (bốn đột biến SỐNG ở trên).
- **K4.**
  - `setHoiPin` trong `BanHangMoi.jsx`: 11 chỗ (370, 396, 406, 411, 424, 428, 429, 430, 439, 445, 455). Chỗ nào cũng là `null` hoặc đi qua `hoiPinMoi` → đủ.
  - Chỗ dùng ManPin: 2 chỗ. Chỗ thứ hai là `components/DoiQua.jsx:143`, không truyền `manKhach` → nhập tay như cũ; Q5 đã chốt để sau, có ghi Phát hiện.
  - `trangThai` (`manKhach.js:228-250`): 6 lối trả; nhánh PIN đặt sau QR, trước Cảm ơn → đúng, có ca G5 và F1.
  - Mọi lối thoát của `chayPhien` (`BanHangMoi.jsx:384-434`) đều đổi `hoiPin` → không kẹt màn chờ.
- **K5.**
  - Khách không tài khoản: không đổi (`:439`).
  - Quầy không ghép màn khách: `tay = true`, như cũ.
  - Quầy mất mạng: `moPin` trả `{mang}` → chuyển nhập tay.
  - Màn khách mất mạng: phải bấm tay, và phải bấm lại mỗi lần ManPin dựng lại (lỗi 4).
  - Hai bước PIN (khách + mẹ): dựng lại theo `i`; `dong` gửi trước `mo` mới → không đua.
  - PIN sai: lượt mới với `lai`.
  - Đặt PIN lần đầu: ở quầy, nhưng bước xác nhận nhảy sang màn khách (lỗi 4).
  - Phiên QR: QR thắng (G5).
  - Phí giao: `thu()` chặn từ trước, chưa mở màn PIN.
- **Đường tiền.**
  - Không trường tiền mới nào nhận từ máy khách.
  - Kiểm PIN vẫn ở `taoPhien` (B11 chạy đường thật).
  - Màn khách không dò được PIN: `ghiPin` không trả kết quả; mỗi lần đoán đều tốn một lần sai của giới hạn chung.
  - PIN chỉ đi trong thân POST. `index.js:88` chỉ log đường dẫn. `pin-lay` có `no-store`.
  - Máy khác lấy PIN: cần đúng `luot` và đúng tài khoản, trừ đường chen ngang Q6.
- **P1.** Lần sửa `client/src` cuối là b7814d2a, lần build dist ngay sau là 58abdcb6. `--day-du`: "dist đã commit KHỚP với src hiện tại".
- **React.**
  - Thứ tự hook trước `return` sớm đúng.
  - Ref callback mới nhất đúng.
  - Hàm dừng đóng lượt, và đóng cả lượt mở về muộn (`mo`: `if (dung) dongPin(l)`).
  - `setState` sau `await` trong BanPhimPin: React 18 bỏ qua im lặng, không lỗi.
  - Còn lại: PIN đang lấy dở lúc dừng thì bị bỏ (khách gõ lại).
- **Đối soát.** Không có quy tắc tiền mới → không cần mục đối soát.

CHƯA SOÁT ĐƯỢC:
- Không chạy màn Bán hàng / màn khách thật trên trình duyệt hay máy tính bảng.
- Không chạy `bash ban_mau_pos/chay_thu.sh` (432) — chỉ thấy đối chứng `thu_mankhach.js` 24 xanh.
- Không chạy `node tu_chay/cong.js chay`, không chạy `npm test` toàn bộ.
- Không kiểm log truy cập của Render / Cloudflare (chỉ đọc `index.js`).
- Chưa đo thời gian `taoPhien` thật trên Render để biết hạn 10 s có bị chạm không.

BÀI HỌC:
- KHOÁ: bài thử thành phần React có hiệu ứng phải chạy hiệu ứng (dựng React tối giản hoặc dựng thật) và bấm nút. `renderToStaticMarkup` không chạy `useEffect`, nên ca dựng tĩnh **không được tính** là phủ chỗ nối. Thêm vào `dot_bien.py` đột biến "gỡ hiệu ứng" và "đổi callback" cho mỗi thành phần có vòng chờ.
- KHOÁ: mỗi đường gửi bí mật / tiền từ màn hình phải có một ca đi trọn từ nút bấm tới lời gọi api (ManThu → BanPhimPin → ManChay → api).
- NGUYÊN TẮC (K3, KHUON_LOI): "Hàm thuần đã thử ≠ chỗ gọi đã thử". Kế hoạch hứa dựng thành phần thật mà bài chỉ thử hàm thì phải ghi CHƯA KIỂM, không được đếm là phép.
- NGUYÊN TẮC (K5): trạng thái người dùng tự chọn (nhập tay) không được mất khi thành phần dựng lại theo `key`. Liệt kê mọi lần dựng lại và hỏi "lựa chọn của nhân viên còn không?".
- NGUYÊN TẮC (K1): câu "dùng chung hàm X" trong kế hoạch là một lời hứa — người soát grep xem code có thật sự gọi X không.

Ghi chú: các đột biến tự dựng ở script nháp `/tmp/claude-0/s/406446743717/scratchpad/dot_them.py`; script chạy hàm `chay()` của `viec/MANKHACH-2c/dot_bien.py` trên bản chép trong thư mục tạm. Không sửa file nào trong kho.
```

## Soát độc lập — vòng 2

(chép nguyên văn báo cáo agent soát; phiên chính không sửa chữ)

```
KHÔNG ĐẠT

Nói ngắn: vòng sửa 1 vá được 4 lỗi vòng trước nêu (đột biến đưa đúng lỗi cũ trở lại đều bị bắt). Mình chạy lại bài thử: 81 đạt · 0 hỏng. Chạy lại bộ 77 đột biến: BẮT 77 · SỐNG 0, ba bài đối chứng xanh. Bản dist dựng lại ra đúng tên băm đã commit. Nhưng mình dựng thêm 8 đột biến trên bản chép tạm thì **6 cái SỐNG**, trong đó **3 cái nằm trên đường chính của tính năng**: (1) khách gõ PIN chậm hơn 10 giây thì lượt chết; (2) bấm "Nhập trên máy này" mà màn khách vẫn còn bàn phím; (3) gỡ màn PIN không đóng lượt, làm hỏng bước PIN tài khoản mẹ. Cả 3 trường hợp bài thử vẫn xanh trọn. Code hiện tại ĐÚNG ở cả 3 chỗ, chỉ là bài thử không khoá được. Phiếu ghi "Đột biến mỗi vế" nên mục này vẫn thiếu. Không có lỗi nào đụng tiền hay bảo mật → sửa thêm một vòng: thêm 3 ca và 3 đột biến.

LỖI TÌM ĐƯỢC:
- `server/utils/pinManKhach.js:65` (`R.luc = bayMs();` trong `layPin`) — không ca nào khoá dòng này. Khuôn K3, ngưỡng chỉ thử một phía.
  - Đột biến S-LAY-KHONG-LAM-MOI (xoá dòng) → SỐNG.
  - Hậu quả thật: lượt chỉ còn sống 10 s kể từ lúc quầy mở (`laySong` ở `:26` đo theo `R.luc`). Khách gõ chậm hơn 10 s là màn khách mất bàn phím, quầy nhận `het` rồi tự về nhập tay. Người lớn tuổi gõ chậm sẽ gặp thường xuyên.
  - F3 (`thu_MANKHACH2c.js:552`) chỉ thử "quầy KHÔNG hỏi > 10 s → chết". Thiếu ca ngược lại "quầy hỏi đều, khách gõ 15 s → lượt vẫn sống, quầy vẫn nhận PIN".
  - C5c (`:478`) cũng không bắt được: mở, gửi và lấy cách nhau chỉ 400 ms.
- `client/src/pages/BanHang/ManPin.jsx:22-25` (`useEffect(..., [tay])` và hàm dừng nó trả về) — React giả trong bài thử (`thu_MANKHACH2c.js:86-108`) bỏ qua mảng phụ thuộc. Ca M1–M5 (`:236-268`) có gọi hàm dọn (`dung.forEach(f => f())`) nhưng không kiểm hậu quả của nó. Khuôn K3: lỗi 1 vòng trước mới vá một nửa.
  - S-HIEU-UNG-DEPS-RONG (`[tay]` → `[]`) → SỐNG. Với React thật, bấm "Nhập trên máy này" thì vòng chờ vẫn chạy và màn khách vẫn hiện bàn phím. Khách gõ trên màn khách sẽ đẩy PIN vào `onXong` ngay lúc nhân viên đang gõ ở quầy.
  - S-KHONG-TRA-HAM-DUNG (hiệu ứng trả `undefined`) → SỐNG. Gỡ ManPin không đóng lượt, vòng chờ chạy mãi.
    - Ở bước khách → mẹ: hẹn 2 nhịp của vòng cũ (`tinh.js` nhánh `'nhan'`) thấy `dangGui` false, gọi `mo()` mở lại lượt `'khach'` và thay mất lượt `'me'`.
    - Kết quả: màn khách hiện lại "Mời quý khách nhập PIN", quầy nhận `het` rồi về nhập tay.
  - Kế hoạch `ke_hoach.md` mục 8 (A5) hứa "bấm nút … có lời gọi `dongPin`". M5 (`:263-267`) chỉ kiểm `setTay(true)` và `onTay`, không kiểm `dongPin`.
  - Chú thích `tinh.js` nhánh `'tay'` ("lượt còn mở đóng ở hàm dừng (ManPin đổi sang nhập tay → dọn hiệu ứng)") là một khẳng định chưa được khoá (K1).
- `client/src/pages/BanHang/BanHangMoi.jsx:445` (`sai: false` khi sang bước mẹ) — S-ME-MANG-SAI → SỐNG. Nhẹ, K3.
  - Hậu quả: sau một lần PIN_SAI, bước mẹ hiện "PIN chưa đúng — mời nhập lại" dù khách chưa gõ sai ở bước mẹ.
  - G2 (`:204`) chỉ dò hai nhánh `nhap_lai` và `dat_pin`.
- `server/utils/pinManKhach.js:84` (`!R.huy` trong `trangThaiPin`) — S-HUY-VAN-PHIM → SỐNG. Nhẹ, K3: khách bấm Huỷ rồi mà màn khách vẫn hiện bàn phím tới lần quầy hỏi sau (khoảng ≤ 1 s).
- `client/src/pages/ManKhach/ManThu.jsx` (`key={thu.nhap_pin.ma_luot}` của BanPhimPin) — S-BANPHIM-KHONG-KEY → SỐNG. Rất nhẹ: số khách gõ dở (chưa gửi) theo sang lượt mới khi quầy mở lại.
- `viec/MANKHACH-2c/trang_thai.md` — vẫn chưa có mục CHƯA KIỂM. Vòng 1 đã nêu; vòng sửa chỉ ghi giới hạn ở đầu bài thử (`thu_MANKHACH2c.js:8-11`). Khuôn K1, nhẹ — phải có trong báo cáo 7 mục.
  - Cần ghi: React giả không mô phỏng deps / dựng lại; không chạy màn Bán hàng thật; B8 không qua bộ ghi log của `index.js`.
- Chạy được bằng: `cd /home/user/pos-tuquyduong && python3 /tmp/claude-0/s/406446743717/scratchpad/dot_them_v2.py`. Script dùng hàm `chay()` của `dot_bien.py` trên bản chép tạm. Hai đột biến đối chứng bị BẮT: S-GHI-SAU-LAY (G3) và S-MO-KHONG-NGUOI (B1).

NGHI NGỜ:
- **Q6 vẫn mở** (`pinManKhach.js:31-43`, `man-khach.js:161`): bất kỳ JWT nhân viên nào có `quay_id` cũng gọi được `pin-mo` và thay lượt của quầy khác. Đã ghi đúng là câu hỏi chưa trả lời. Phải để soát bảo mật / chủ quán chốt, mình không kết luận.
- Màn khách tắt mà máy chủ không biết: quầy hiện "Đang chờ khách…" mãi cho tới khi nhân viên bấm nút. Đúng thiết kế đã duyệt (nút luôn bấm được, `ManPin.jsx:34`), nhưng không có tự phát hiện. NT1 chấp nhận theo chữ "đường cũ vẫn còn".
- Bản mẫu: `mkNhapTay` (`ban_mau_pos.html`, cuối khung Màn khách) đưa khung về giỏ "Tổng". Kế hoạch Phần D ghi "khung về 'Mời nhập PIN' không phím"; code thật cũng về "Thanh toán bằng tài khoản · Mời nhập PIN" (`ManThu.jsx` nhánh không `nhap_pin`). Lệch nhỏ giữa bản mẫu, kế hoạch và mã thật, không đụng hành vi đã chốt.

NGHIỆM THU: 13/14 mục có bằng chứng · mục thiếu: "Đột biến mỗi vế" (3 đột biến trên đường chính SỐNG — ở trên).
- NT1 — có: A1c, A1b/C1, A2, M1–M5, A4/A4b/A4c. Riêng "Nhập trên máy này → màn khách thôi bàn phím" chưa khoá ở tầng ManPin.
- NT2 — có: B1, B2, B3/B3a/B3b/B3c, B4, B5, G6/G6b, G7, B8, B8b, B8c, B10, B11.
  - Log: `index.js:88` chỉ ghi `req.path`, đã đọc.
  - Thiếu ca "khách gõ > 10 s mà quầy hỏi đều".
- NT3 — có: C1, C2, C2b, C3, C4/C4b, M2.
- NT4 — có: D1a, D1b, D1.
- NT5 — có: `thu_mankhach.js` 24 ca, đối chứng xanh; `DAC_TA.md` ghi 432.
- Ca thử bảo mật:
  - khoá màn sai → 401: B6/B6b.
  - quầy A gửi cho quầy B: B4.
  - lấy 2 lần: B2.
  - quá 60 s: B3.
  - PIN không có trong câu trả lời / log: B8/B8b/B8c.
  - sai PIN đếm chung giới hạn: B11.
  - khách không tài khoản / ví 0: A6 (dò chuỗi).
  - màn khách mất kết nối → quầy nhập tay: A4/A4c/M3.
- Đột biến mỗi vế: **THIẾU**.

Phần soát theo thứ tự:
1. **K3**
   - Đỏ trên gốc `611bee1`: 14 đạt · 68 hỏng (`bang_chung_do.txt:4,131`). Ca thứ 82 là dòng "C0b dựng được BanPhimPin.jsx" chỉ có trên gốc, khớp SỐ CA 81.
   - Mình chạy lại: 81 · 0. Chạy lại 77 đột biến: BẮT 77.
   - Các ca vắng mặt (B8, B8c, G5, F3) có đột biến riêng bắt được, nên marker suông không làm bài xanh được.
   - Lỗ còn lại: 3 đột biến đường chính + 3 nhẹ, như trên.
2. **K4**
   - `setHoiPin` trong `BanHangMoi.jsx`: 11 chỗ (370, 396, 406, 411, 424, 428, 429, 430, 439, 445, 455) + `onTay` ở `:699`. Mọi chỗ khác `null` đều qua `hoiPinMoi`, hoặc spread giữ `tay` → đủ.
   - Hằng số nhịp: grep `SONG_GIAY|NHIP_CHAM_MS|TOI_DA_QUAY_NHO|lanChamMan` trong `server/` chỉ còn định nghĩa ở `nhipManKhach.js:5-10`; `manKhach.js:46,394` và `pinManKhach.js:10,48` đều gọi chung → đã gom.
   - Đoạn "bộ nhớ đầy thì bỏ quầy cũ nhất" vẫn chép ba lần (`manKhach.js:294-296`, `:347-349`, `pinManKhach.js:37-40`) — xem mục 8.
3. **K5** — luồng hợp lệ:
   - không ghép màn khách: A3, `tay` = true;
   - khách chưa có PIN: A3b; đặt xong vẫn ở quầy: G12, `BanHangMoi.jsx:455`;
   - màn khách / máy chủ hỏng: A4, M3; đã chọn nhập tay → giữ qua bước mẹ và qua nhập lại: G10, M4;
   - Huỷ: C4, M2; Huỷ muộn khi đang thu: G4, G3;
   - phiên QR: G5; đơn trước còn "Cảm ơn": F1; thoát im: G8.
   - Không thấy luồng hợp lệ nào bị chặn oan.
   - Nhịp chạm giờ chung voucher + PIN (`nhipManKhach.js:13-17`): chỉ chặn khi hai lần chạm cách nhau dưới 300 ms trên cùng một màn — không có luồng thật nào như vậy.
   - Luồng "khách gõ chậm" đang chạy đúng nhưng chưa được khoá (lỗi 1).
4. **K1**
   - Số trong `trang_thai.md` khớp: 81 ca, 77 đột biến BẮT 77, dist khớp.
   - Hai khẳng định chưa khoá: chú thích `tinh.js` nhánh `'tay'`, và lời hứa A5 về `dongPin`.
   - `--day-du` trong `trang_thai.md:48` là số TRƯỚC vòng soát 1; sau vòng sửa chưa ghi lại.
5. **Đường tiền**
   - Không có trường tiền mới nào nhận từ máy khách.
   - Kiểm PIN vẫn ở `taoPhien` (B11 chạy đường thật).
   - `ghiPin` không trả đúng / sai.
   - PIN chỉ đi trong thân POST.
6. **P1**
   - Lần sửa `client/src` cuối là `47e96513`, build ngay sau là `45977e5d`; `git diff 45977e5d HEAD -- client/src client/dist` rỗng.
   - Mình tự dựng vào thư mục nháp ra `index-D3XbXxJM.js` / `index-BG51JpTU.css`, trùng hệt `client/dist/assets` → không quên build.
7. **Nghiệm thu**: như trên, 13/14.
8. **Đơn giản**
   - `ManPin.jsx:19-21`: `tay` có hai nguồn — state riêng của ManPin và `hoiPin.tay` của cha, đồng bộ qua `batDauTay` + `onTay`.
     - Gọn hơn: `const tay = !manKhach || dat || !!batDauTay`, `chonTay = onTay`. Cha là nguồn duy nhất; effect vẫn theo `[tay]`.
     - DoiQua không truyền `manKhach` nên luôn `tay`, không cần `onTay`.
     - Bỏ được một state và một chỗ có thể lệch.
   - Đoạn bỏ quầy cũ khi bộ nhớ đầy chép lần thứ ba (`pinManKhach.js:37-40`) → nên thành một hàm `donBoNho(map, laySong)` trong `nhipManKhach.js` (LUAT §2 "một quy tắc — một hàm").
   - Bài thử có HAI bộ React giả gần giống nhau: `__MK2C_REACT` dựng BanPhimPin ở `:280-292` và `dungGia`/`__MK2C_RG` ở `:86-108`; hàm tìm nút cũng hai bản (`chu`/`nut` và `chuRG`/`timRG`). Dựng BanPhimPin bằng `dungGia` thì bỏ được ~15 dòng.
     - Muốn khoá lỗi 2 thì `dungGia` nên mô phỏng deps: chạy lại hiệu ứng khi deps đổi, gọi hàm dọn rồi kiểm log `dong`.
   - Ngân sách phiếu "Vừa (~600 dòng gồm bài thử)": thực tế code ~300 + bài thử 655 + bản mẫu ~55 ≈ 1.000 dòng. Vượt; phần lớn do vòng sửa thêm bài thử.
   - Không có quy tắc tiền mới → không cần mục đối soát.

CHƯA SOÁT ĐƯỢC:
- Không chạy màn Bán hàng / màn khách thật trên trình duyệt hay máy tính bảng. Hành vi React thật (deps, dựng lại, StrictMode lúc dev) chỉ suy từ đọc code.
- Không chạy `npm test`, `node kiem_tra_truoc_khi_giao.js --day-du`, `node tu_chay/cong.js chay` (phiên chính đang chạy); chưa thấy số sau vòng sửa 1.
- Không chạy `bash ban_mau_pos/chay_thu.sh` (432) — chỉ thấy đối chứng `thu_mankhach.js` 24 xanh.
- Q6 (chen lượt PIN của quầy khác): phần của soát bảo mật / chủ quán.
- Không kiểm log Render / Cloudflare.

BÀI HỌC:
- KHOÁ (bài thử): React giả dùng để thử chỗ nối phải mô phỏng mảng phụ thuộc + hàm dọn. Mỗi ca có hàm dọn phải KHẲNG ĐỊNH hậu quả của nó: log có `dong`, và sau khi dọn không còn lời gọi `layPin` / `moPin` nào. Gọi hàm dọn mà không kiểm = chưa thử. Thêm vào `dot_bien.py`: "deps rỗng", "không trả hàm dừng", "bỏ làm mới `R.luc`".
- NGUYÊN TẮC (K3, KHUON_LOI): hạn sống "theo nhịp" luôn có HAI vế — không hỏi quá N giây thì chết, HỎI ĐỀU quá N giây thì vẫn sống. Dòng làm mới mốc là một vế riêng, cần ca và đột biến riêng. Đây đúng là luật "ngưỡng → ca ngay trên + ngay dưới", áp cho trục thời gian.
- NGUYÊN TẮC (K3/K1): vá lỗi "chỗ nối chưa thử" xong, người sửa tự dựng thêm đột biến "dọn / dựng lại" cho chính chỗ nối đó trước khi gọi soát. Vòng 1 bắt "không chạy hiệu ứng"; vòng 2 lại bắt "chạy hiệu ứng nhưng không kiểm phần dọn" — cùng một lỗ, sâu thêm một tầng.
- NGUYÊN TẮC (LUAT §2): một trạng thái người dùng chọn (nhập tay) chỉ nên có MỘT nguồn (cha). Hai state đồng bộ bằng callback là chỗ lệch tiềm tàng.
```
