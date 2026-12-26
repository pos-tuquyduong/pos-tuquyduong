# OTP-QUAY-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (24.12.2026)
- Nhánh: `viec/OTP-QUAY-2`; cây sạch.
- `git fetch origin viec/OTP-QUAY-2` → HEAD `d5f407f` · FETCH_HEAD `d5f407f` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  d5f407f PHIEU: OTP-QUAY-2 — chủ quán chốt 24.12
  28c4dbf Merge pull request #261 from pos-tuquyduong/viec/QUYEN-THEM-1
  27dbb59 QUYEN-THEM-1: trang_thai — ghép main 7b90b33d6, HEAD ĐÃ KIỂM 9e50a7f23
  ```
- Có commit `PHIEU: OTP-QUAY-2` (mốc `d5f407f`).

## Bước 1 — lượt `tiep` (24.12.2026, sau khi chủ quán duyệt kế hoạch 21:09)
- `git pull --ff-only` → HEAD `c63ab5a` (chat ghi mục duyệt vào `phieu.md`); cây sạch. Chủ quán duyệt (a)–(d) đúng đề xuất: trần 30 mã / người cấp / ngày,
  5 mã / SĐT / ngày, sửa được ở Cài đặt; Câu hỏi 3 → theo công tắc thông báo quán (`tb_bat`) như tin đơn.

## Bước 1 — lượt `tiep` 25.12 (chủ quán đổi hướng sau khi xem ảnh)
- Hook phiên đã `git pull --ff-only` → HEAD `cb2a6a2` (chat ghi mục "Chủ quán xem ảnh 25.12" vào `phieu.md`); cây sạch. Việc bảo mật → ghi phần đổi vào `ke_hoach.md`
  mục 14 (commit `7aa9c77`) rồi làm luôn (chủ quán đã chốt hướng).

## Bước đang làm
- Xong (24.12): bài thử đỏ → vá → xanh; bài cũ sửa; hợp đồng v67 + thư App KH; client build; ảnh; đột biến; soát vòng 1–3 + vòng sửa 2–4.
- Xong (25.12): phần đổi "Cấp mã App" — mục `## Đổi 25.12` dưới; ảnh chụp lại 18 tấm.
- Xong (25.12): soát độc lập phần đổi 3 vòng + vòng sửa 1, 2, 4 (SOÁT LẦN CUỐI: chat soát thay); soát bảo mật 2 lượt ĐẠT; cổng; báo cáo. DỪNG — chờ chủ quán thử tay + chat gộp.

## Phát hiện
- Người gác chặn `git ls-remote` và `gh` → máy không tự liệt kê được nhánh `viec/*` đang mở (LUAT §9.3). Dựa vào mục "Việc song song" của phiếu; số bước nâng cấp
  (104) và `PHIEN_BAN` (67) chat kiểm trùng lúc gộp.
- Ghi chú cũ "mã quầy không bị giới hạn lượt xin (Q7)" đã đổi theo quyết định chủ quán 24.12 (`server/routes/kh/quay.js`, `server/utils/maKhach.js`) — chat ghi vào
  `QUYET_DINH_CHU_QUAN.md` (máy không sửa sổ đó).
- Mã quầy đúng hôm nay cấp token có `xm` → đặt lại mật khẩu / PIN App không cần cái cũ (`routes/kh/index.js:166`): việc này bịt ở cửa cấp mã, không đổi luật `xm`.
- **Câu hỏi 2 cũ (`## Bài thử cũ sửa`) không cần nữa:** theo LUAT §6.9 đã chạy bản GỐC của từng bài cũ trên code mới — đều ĐỎ (npm test 24.12: KH1 B1, KHAPI3 B8,
  SODIACHI1 M9, MATKHAU1 M3e, DONGY1 T3a, CANDUYET2 C4, TANGTAY1 N5d) → bài sửa thường, mỗi bài thêm một ca luật mới đỏ trên gốc (B1, B8b, S23, M0, T0; CANDUYET2 /
  TANGTAY1 là danh sách trắng §6.7). `thu_KHQUAY2.js` không phải sửa (vẫn xanh).
- **Lệch kế hoạch (chọn cách đơn giản hơn, cùng nghĩa):** (1) tiêu lượt vượt không dùng `json_set da_dung` mà bằng MỘT câu `INSERT … SELECT … NOT EXISTS (mã có
  vuot_yc_id = id)` + chỉ mục duy nhất `ux_kh_ma_vuot` (không cần giao dịch hai câu); (2) yêu cầu vượt đang chờ là duy nhất theo (SĐT, NGƯỜI XIN) — hai nhân viên
  xin cùng số là hai yêu cầu (ca C3c), vì lượt vượt gắn người xin; (3) âm báo Cần duyệt dùng lại `duyet_tien` (không thêm âm mới — `amThanh.js` + bài AMTHANH1 giữ
  nguyên); (4) báo khách xét LÚC DÙNG mã bằng đúng vị từ của cửa cấp mã (`daCoTaiKhoan`), không theo "hồ sơ mới / cũ" (vòng sửa 3; `so_cu` chỉ còn là chép lại lúc cấp);
  (5) dùng một mã → mọi mã khác còn sống của SĐT đó hết hạn (vòng sửa 3 — bịt cửa sau mã cũ hơn).
- Người gác chặn chạy file có chữ khoá (SECRET / TOKEN) chưa commit → bài thử phải commit trước mỗi lần chạy; `sed -i`, heredoc có `$` bị chặn → sửa bằng script Python
  ở nháp. `memory_list` bị chặn (không đọc được ghi nhớ).
- Dòng "bị chặn" (`nguon 'quay_chan'`) không có trần: một nhân viên bấm liên tục cho số cũ đẻ nhiều dòng (không đụng tiền; mỗi lần bấm một dòng — đúng luật ghi chép
  chủ quán duyệt (c)). Để sau nếu cần.
- Dữ liệu cũ: dòng mã cấp TRƯỚC khi nâng cấp có `so_cu` NULL → vẫn đăng nhập được (ca G2); báo khách xét lúc dùng nên dùng vào số đã có tài khoản thì CÓ báo như mã
  mới (mã sống 5 phút, CAN_TEN thêm 10 phút); vẫn đếm vào trần ngày (ca G2b).
- Xoá tài khoản ở quầy cho khách không mật khẩu (chế độ mã quầy): nay mã phải do quản lý (PIN duyệt) / chủ quán (PIN) cấp vì số đó đã có tài khoản — đúng luật chủ
  quán, ghi để chủ quán biết.
- Ba bài cũ đỏ trong `--day-du` vì kho clone nông (thiếu lịch sử git — tự bài ghi "kho nông"): `thu_BH2` G1 (`bad revision cbbb809`), `thu_SAOLUUDEM1` B3,
  `thu_NDAPI1` A2 — không thuộc việc này; cổng PR chạy trên kho đủ lịch sử.
- **Để chủ quán biết / chat hỏi (soát vòng 3):**
  - Lỗ còn lại sau vá — **báo, không chặn:** nhân viên cấp mã lúc số còn mới (không PIN), trong lúc mã còn sống (5 phút, CAN_TEN kéo thêm 10) tự làm số có giá trị
    (nạp ví / tính đơn) rồi dùng mã → vào được, có token `xm`. Khách có tin trong hộp tin App (ca Z2); tin đẩy chỉ khi máy đã đăng ký nhận và `tb_bat` bật.
  - Lỗ lớn hơn, NGOÀI việc này: nhân viên cấp mã cho số mới (luật 1 cho phép), tự đăng ký, đặt mật khẩu bằng `xm`; về sau khách thật tích ví / điểm trên số đó →
    nhân viên đăng nhập bằng mật khẩu (`routes/kh/index.js` đăng nhập mật khẩu) bất cứ lúc nào, không tin báo; khách đăng nhập bằng mã không xoá mật khẩu.
    Đề xuất mở việc riêng.
  - Báo thừa (lệch kế hoạch §6 "không báo lần đăng ký đầu"): ngoài số có sẵn ví / điểm / đơn từ trước, còn luồng nhân viên cấp mã cho số mới rồi trong 5 phút
    tính đơn cho chính số đó (đơn vào `pos_orders.customer_phone` — DAU_VET) → khách đăng ký lần đầu vẫn nhận "Tài khoản của bạn vừa đăng nhập bằng mã cấp tại
    quầy". Đề xuất chấp nhận (báo thừa an toàn hơn bỏ sót) — chủ quán chốt.
  - Hiệu năng: vị từ báo khách chạy trong giao dịch ghi (BEGIN IMMEDIATE) với ~15 EXISTS; `pos_phien_thanh_toan(phone)` và
    `pos_membership_purchases(customer_phone)` chưa có chỉ mục theo SĐT → quét bảng trong khoá ghi, chỉ với mã quầy. Nhỏ hôm nay; để sau nếu đo thấy chậm.
  - Đua giữa lúc kiểm và lúc chèn ở cửa cấp mã (khách đăng ký xong đúng giữa hai câu): mã còn `so_cu` 0 — vá (b) vẫn báo khi dùng; chưa có ca tất định.

## Ảnh hưởng (LUAT §9.1 — grep tên thật)
- ĐỔI: `POST /api/pos/kh/cap-ma` (chặn số đã có tài khoản / PIN / trần / lượt vượt — `server/utils/capMaQuay.js`); `xacMinhMa` (ghi `bao_khach`, báo khách khi
  mã quầy dùng vào số đã có tài khoản — xét lúc dùng; tham số `baoQuay` mặc định true — lời gọi cũ không đổi dạng; **dùng một mã → mã khác còn sống của
  SĐT đó hết hạn**: App gửi mã CŨ HƠN sau khi mã mới đã dùng nay ra `MA_HET_HAN` (trước: 200) — mã SĐT khác không đụng, ca Z3); `GET /api/kh/thong-bao` thêm tin `nhom: "tai_khoan"`; tin đẩy `loai: "dang_nhap_quay"`;
  `PUT /settings` thêm khoá `ma_quay_nguoi_ngay` / `ma_quay_sdt_ngay` (chỉ chủ quán, 1–999); hộp Cần duyệt thêm loại `vuot_cap_ma` (chỉ chủ quán duyệt);
  bảng `pos_kh_ma_dang_nhap` thêm 3 cột (`so_cu`, `vuot_yc_id`, `bao_khach`) + 2 chỉ mục, `pos_yeu_cau` thêm chỉ mục chờ duy nhất (bước 104, chỉ THÊM, tự sao lưu);
  danh sách dấu vết khách dời sang `server/utils/dauVetKhach.js` (dùng chung với xoá khách trắng ở `registrations.js` — cùng nghĩa, cùng số tham số).
- GIỮ NGUYÊN: luồng App tự xin mã `xinMaGui` (trần 60 s / ngày / IP — ca G1, KH1 B1), luật token `xm`, mã lỗi cũ, khôi phục sao lưu (lấy giao cột — sao lưu cũ thiếu
  3 cột mới vẫn khôi phục: `utils/khoiPhuc.js`), xoá khách trắng (`registrations.js` — cùng câu), âm thanh, màn Bán hàng / bản mẫu (432 đạt · 0 hỏng), App KH bản
  đang chạy (không cửa mới, không trường mới — `nhom` lạ hiện như tin thường).

## Soát kế hoạch (bước 3)
- Agent soát độc lập (chỉ đọc, 4 câu): không ra ngoài Phạm vi; bắt 10+ điểm — đã sửa vào `ke_hoach.md` (đánh dấu ⟵soát).
- Agent rà bài thử cũ: 13 bài gọi `cap-ma`; 6 bài phải sửa (bảng mục 11 kế hoạch).

## Đột biến (`viec/OTP-QUAY-2/dot_bien.py`) — chỗ vá → đột biến
Mỗi đột biến chạy riêng trên bản sao kho, có ĐỐI CHỨNG (bản chưa đột biến xanh), BẮT = `thu_OTPQUAY2.js` đỏ ĐÚNG ca nêu (khớp câu ca, không chỉ mã thoát).

| Chỗ vá | Đột biến (VS- = vá sai · BV- = bỏ vá) |
|---|---|
| Nhân viên + số đã có tài khoản → 403 + dòng chặn (`utils/capMaQuay.js`) | BV-QUYEN · VS-QUYEN-VAI · VS-VUOT-MO-QUYEN · BV-CHAN-GHI · VS-CHAN-SONG |
| Quản lý / chủ quán + số cũ → PIN (`xacNhanNguoiDuyet`) | BV-PIN · BV-CAN-PIN · VS-PIN-TRUOC · VS-CHU-KHONG-PIN · VS-SO-CU-QL · VS-SO-CU-CHU |
| Trần ngày người cấp / SĐT, chủ quán không trần | BV-TRAN-NGUOI · BV-TRAN-SDT · VS-TRAN-LE · VS-TRAN-NGAY · VS-TRAN-DEM-CHAN · VS-TRAN-DOC-RIENG · BV-CHU-KHONG-TRAN · BV-GIOI-HAN-DOC · VS-MAC-DINH-NGUOI · VS-MAC-DINH-SDT · VS-SDT-THO |
| Xin chủ quán vượt trần — một duyệt = một mã | BV-VUOT-1-LAN · VS-VUOT-NGUOI · VS-VUOT-SDT · VS-VUOT-NGAY · BV-VUOT-ID · VS-VUOT-GOP · BV-VUOT-KHOA-CHU · BV-VUOT-CHI-MUC · VS-VUOT-THEO-SDT · BV-VUOT-THEO-NGUOI |
| Vị từ "số đã có tài khoản" — từng vế + vế loại trừ | BV-VT-MA-DUNG · VS-VT-MA-GUI · VS-VT-MA-CHUA-DUNG · BV-VT-APP · BV-VT-MAT-KHAU · BV-VT-THIET-BI · BV-VT-VI · BV-VT-DAU-VET · VS-VT-PIN-CODE · VS-VT-VI-KHONG · VS-VT-DAU-VET-MA |
| Báo khách (hộp tin + tin đẩy), xét lúc dùng mã | BV-BAO-HOP · BV-BAO-DAY · VS-BAO-THEO-HO-SO · VS-BAO-MOI-QUAY · VS-BAO-GUI · VS-BAO-LUC-CAP · BV-BAO-XOA-TK · VS-BAO-MAC-DINH · BV-BAO-TB-BAT · VS-BAO-MAY-TAT · VS-BAO-CAU |
| Dùng một mã → mã khác của SĐT hết hạn (`maKhach.js xacMinhMa`) — chỉ CÙNG SĐT | BV-MA-KHAC-HET-HAN · VS-MA-KHAC-CHI-GUI · VS-MA-KHAC-MOI-SDT |
| Cài đặt `ma_quay_*` chỉ chủ quán, 1–999 | BV-CAI-DAT-CHU · VS-CAI-DAT-DUOI · VS-CAI-DAT-TREN · VS-CAI-DAT-KHOA-LA |

Lần chạy cuối (`python3 viec/OTP-QUAY-2/dot_bien.py`, sau vòng sửa 4 — code như HEAD `b41df61`):
```
ĐỐI CHỨNG thu_OTPQUAY2.js (bản chưa đột biến): XANH · 73 đạt · 0 hỏng
TỔNG 61 đột biến · BẮT 61 · SỐNG 0 · HỎNG 0 · LẠC 0
```
BV-BAO-XOA-TK (nghi ngờ F7 của soát vòng 2) chạy riêng thêm 3 lần: BẮT 3/3.

## Kết quả chạy
- (25.12, HEAD `a543c1c`) `node cong_cu/thu_OTPQUAY2.js`: `91 đạt · 0 hỏng`; gốc `c63ab5a` `16 đạt · 75 hỏng`; `cc382f2` `77 đạt · 14 hỏng`. Đột biến: 79 · BẮT 79 · SỐNG 0 · HỎNG 0 · LẠC 0.
  `thu_QUYENTHEM1` 147/0 · `thu_CANDUYET2` 90/0 · `thu_KHQUAY2` 55/0. `--day-du`: `PASS 254 · FAIL 3 · CẢNH BÁO 2`, dist KHỚP (ba FAIL kho nông). `chup.js` 22/22 ✓.
  `ban_mau_pos/chay_thu.sh` không chạy lại — phần đổi không đụng màn bản mẫu. Các dòng dưới là số 24.12.
- `node cong_cu/thu_OTPQUAY2.js`: `73 đạt · 0 hỏng` sau vòng sửa 4 (trước đó 72/72 ở vòng sửa 3, đối chứng của 5 lần chạy đột biến). Bản 69 ca (trước vòng sửa 3) chạy lặp 3 lần liền lúc máy chạy đột biến song song: 69/69 cả 3.
- Trên bản gốc `c63ab5a` (bản chụp `git archive`): `16 đạt · 57 hỏng` (73 ca) — `bang_chung_do.txt`.
- `node kiem_tra_truoc_khi_giao.js --day-du`: `PASS 254 · FAIL 3 · CẢNH BÁO 3`; `dist đã commit KHỚP với src hiện tại`; `thu_OTPQUAY2.js xanh`. Ba FAIL là ba bài cần lịch sử git
  đủ (kho nông — Phát hiện): `thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2.
- `bash ban_mau_pos/chay_thu.sh`: `432 đạt · 0 hỏng` (chạy trước vòng sửa 2; việc này không đụng màn bản mẫu).
- Bài cũ sửa (bản mới trên code mới): CANDUYET2 90 · TANGTAY1 57 · KH1 158 · KHAPI3 68 · SODIACHI1 123 · MATKHAU1 96 · DONGY1 41 — số đếm lúc ghi bằng chứng; lần `--day-du` cuối: cả 7 bài "xanh".

## Bài thử cũ sửa
(không có — mọi bài cũ đổi đều ĐỎ khi chạy bản gốc trên code mới → bài sửa thường, LUAT §6.8–6.9; bằng chứng đỏ + `SỐ CA` ở `bang_chung_do.txt`)

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose; báo cáo chép nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt: phần máy chủ của bản vá đúng và chắc. Bài thử đỏ trên gốc (52 hỏng), xanh trên HEAD (67 đạt · 0 hỏng, mình chạy lại). Mình chạy `python3 viec/OTP-QUAY-2/dot_bien.py`: đối chứng xanh, 54 đột biến · BẮT 54 · SỐNG 0 · LẠC 0. `client/dist` khớp `src` (`--day-du`: "dist đã commit KHỚP với src hiện tại"). KHÔNG ĐẠT vì ba lẽ: hồ sơ `trang_thai.md` chưa cập nhật (thiếu mục nghiệm thu chủ quán đòi); bài thử mới chưa được gắn vào `npm test`; và một vị từ báo khách lệch với vị từ "số đã có tài khoản".

LỖI TÌM ĐƯỢC:
1. viec/OTP-QUAY-2/trang_thai.md (cả file, 42 dòng) — hồ sơ dừng ở bước 3: dòng "Máy dừng ở đây, chưa viết bài thử / sửa code" nay đã sai so với code. Thiếu cả bốn thứ:
   - mục `## Ảnh để chủ quán chốt` (phiếu, phần "Chủ quán duyệt" mục 2). 12 ảnh đã có trong `anh/` nhưng chưa được liệt kê.
   - kết quả cổng `node tu_chay/cong.js chay` (LUAT §6.3).
   - kết quả đột biến.
   - mục "Ảnh hưởng" + Phát hiện ghi các chỗ lệch kế hoạch: tiêu lượt vượt bằng `NOT EXISTS` + `ux_kh_ma_vuot` thay `json_set da_dung`; yêu cầu chờ theo từng người xin, không theo SĐT; `am: 'duyet_tien'` thay `duyet_ma`; không sửa `thu_KHQUAY2`; bỏ Câu hỏi 2.
   Khuôn: K1 (hồ sơ sai so với code) + thiếu nghiệm thu.
2. kiem_tra_truoc_khi_giao.js — chưa có dòng `chayBaiThat('cong_cu/thu_OTPQUAY2.js', …)`. Trong output `--day-du` không có OTPQUAY2, trong khi TANG-TAY-1 (:1165) và QUYEN-THEM-1 (:1167) đều đã gắn. Sau khi gộp, `npm test` và pre-commit sẽ không canh: dòng chặn, lượt vượt, gửi dồn, báo khách, Cài đặt chỉ chủ quán, PIN quản lý. Bài cũ chỉ canh lẻ tẻ (KHAPI3 B8b, MATKHAU1 M0, SODIACHI1 S23, KH1 B1, DONGY1 T0). Phạm vi cho sửa file này, và CLAUDE.md §6 cho THÊM phép kiểm. Khuôn: K6 / "bịt bằng KHOÁ".
3. server/utils/maKhach.js:246 `const baoKhach = dong.nguon === 'quay' && !laMoi` — vị từ "báo khách" khác vị từ "số đã có tài khoản" (`daCoTaiKhoan` / cột `so_cu`). Khuôn: K4 (MỘT vị từ; hàm chung thì mỗi chỗ gọi là một chỗ vá) + K5. Bài thử không có ca nào phủ (a) và (b):
   (a) Hồ sơ "Thêm khách" chưa giao dịch (số mới, `so_cu = 0`), lần đầu vào App bằng mã quầy vẫn có `laMoi = false`. Khách bị báo "vừa đăng nhập bằng mã cấp tại quầy" — đúng kiểu báo thừa mà ke_hoach §6 định tránh. F1b chỉ thử khách chưa có hồ sơ.
   (b) `xacMinhMa` còn được gọi ở `POST /toi/xoa-tai-khoan` (server/routes/kh/index.js:625), để khách không có mật khẩu xác nhận xoá. Mã quầy ở đó vẫn đánh `bao_khach = 1` và xếp tin đẩy "vừa đăng nhập". Tin này đua với lệnh xoá `tb_thiet_bi` (xoaTaiKhoan.js:14,263), nên khách đang xoá tài khoản có thể nhận một tin sai nội dung.
   Gợi ý: báo theo `so_cu = 1` của dòng mã, và chỉ ở đường `/dang-nhap/xac-minh`.
4. server/viec/vuotCapMa.js:3-4 — chú thích ghi "đánh dấu du_lieu.da_dung trong cùng giao dịch chèn mã". Code thật tiêu lượt bằng `NOT EXISTS … m.vuot_yc_id = y.id` (capMaQuay.js:55-57) + chỉ mục `ux_kh_ma_vuot` (104_otp_quay.js:19); không có `da_dung` nào. Khuôn: K1.
5. HOP_DONG_API_KH.md:4 — `NGAY: 2026-12-22` chưa đổi dù `PHIEN_BAN` lên 67 (nhật ký dòng 1297 ghi 24.12). LOI-NHO-1 từng bị soát bắt đúng lỗi này (commit dd276c0). Khuôn: K4.
6. client/src/components/GioiHanMaQuay.jsx:2-3 — ghi "máy chủ cũng chỉ cho chủ quán đọc / ghi khoá ma_quay_*". Sai: `GET /api/pos/settings` (settings.js:106-109) trả mọi khoá cho bất kỳ ai đã đăng nhập; chỉ đường ghi và `/gioi-han-ma` là chỉ chủ quán. Khuôn: K1 (nhẹ, giá trị không nhạy cảm).
7. server/utils/capMaQuay.js:39 ghi "(ke_hoach mục 2)" cho định nghĩa vị từ — đúng ra là mục 1. capMaQuay.js:74 ghi "Thứ tự (ke_hoach mục 3)" — đúng ra là mục 2. Khuôn: K1 (nhẹ).

NGHI NGỜ:
- K5, cần chủ quán biết: khách không đặt mật khẩu muốn xoá tài khoản ở quầy (chế độ `quay`, mã chỉ lấy ở quầy) nay cần quản lý + PIN, vì nhân viên bị 403. Hợp luật chủ quán, nhưng kế hoạch §10 không liệt kê luồng này là luồng đổi.
- Luật 4 phụ thuộc công tắc `tb_bat` (chủ quán chọn theo Câu hỏi 3). Nếu production đang tắt thông báo thì không có tin đẩy, hộp tin cũng 404 → khách không được báo gì. Mình không kiểm được giá trị trên máy thật.
- Dòng `quay_chan` không có trần: một nhân viên bấm liên tục cho số cũ sẽ đẻ ra vô số dòng. Không đụng tiền.
- Đột biến BV-VUOT-1-LAN bị bắt bằng HTTP 500 (`ux_kh_ma_vuot`), không phải 429. Tức là chỉ mục mới là thứ thật sự chặn khi bỏ `NOT EXISTS`. Ngược lại, không có đột biến nào bỏ riêng chỉ mục khi `NOT EXISTS` còn → tác dụng riêng của chỉ mục chưa được chứng minh (có thể là chặn thừa).
- F4 (thu_OTPQUAY2.js, ca "công tắc tắt → không tin đẩy") kiểm "phải KHÔNG" bằng `ngu(600)`: máy chậm thì có thể xanh oan. Đột biến BV-BAO-TB-BAT vẫn bị bắt khi mình chạy 4 luồng song song.
- K5-9 (sao lưu cũ thiếu 3 cột mới) có trong bảng ca của kế hoạch §9 nhưng bài thử không có ca. Đọc code thì an toàn: khôi phục lấy giao của cột trong file với cột của bảng (utils/khoiPhuc.js:4,94,121).

NGHIỆM THU: 10/12 mục có bằng chứng · mục thiếu: (10) liệt kê ảnh trong `trang_thai.md` `## Ảnh để chủ quán chốt`; (12) kết quả `cong.js chay` ghi vào `trang_thai.md`.
1. Đỏ trên gốc → xanh: bang_chung_do.txt (52 hỏng trên c63ab5a) + mình chạy lại `node cong_cu/thu_OTPQUAY2.js` = 67 đạt · 0 hỏng. ✔
2. Đột biến từng vế — nhân viên + số cũ (BV-QUYEN, VS-QUYEN-VAI) · quản lý không PIN (BV-CAN-PIN, BV-PIN) · quá trần (BV-TRAN-NGUOI/SDT, VS-TRAN-LE) · chủ quán vượt trần (BV-CHU-KHONG-TRAN) · số mới (VS-VT-MA-CHUA-DUNG, VS-VT-PIN-CODE, VS-VT-VI-KHONG): mình chạy, BẮT 54/54. ✔ Nhưng kết quả chưa ghi vào hồ sơ.
3. K5: nhân viên cấp số mới (A1/A2) · quản lý + PIN cấp số cũ (A7/A7b) · đăng nhập như cũ (F1/F2/G2) · `xinMaGui` không đổi (G1 + diff maKhach.js không chạm `xinMaGui`; thu_KH1 B1 phủ trần 20 IP). ✔
4. 1–3 thao tác thử tay: ke_hoach.md §13 (chưa chép sang trang_thai). ✔
5. Nhân viên + số có ví → 403, không mã, có dòng chặn: A3/A3b/A3c. ✔
6. Sai PIN nhiều lần → khoá: A9 (quản lý 429), A10 (chủ quán 423). ✔
7. Dồn 20 yêu cầu còn 1 lượt: D1 + đột biến VS-TRAN-DOC-RIENG (trễ 30 ms, tất định). ✔
8. Một lần duyệt = một mã: C2b, C4, D2. ✔
9. SĐT khác dạng: B6/B6b. ✔
10. Ảnh 390 + 1024 px: 12 file có trong viec/OTP-QUAY-2/anh/, nhưng trang_thai không liệt kê. ✗
11. Hợp đồng + PHIEN_BAN + thư App KH: HOP_DONG v67 + thu_app_kh.md. ✔ (NGAY cũ — lỗi 5)
12. `node tu_chay/cong.js chay` ghi vào trang_thai (LUAT §6.3). ✗

Các điểm khác đã soát (file:dòng):
- K3 (bài thử có giá trị): bài kiểm hành vi qua HTTP + giá trị cột, không dựa marker; marker suông không làm xanh được. Mỗi vế vị từ một ca riêng (A4 ×12, loại trừ A5); thời gian tất định (lùi cột bằng strftime).
- K4 (đường song song):
  - Đường cấp mã: 3 (cap-ma quầy → `capMaCoKiem`; `maKhach.capMaQuay` chỉ là nhánh chủ quán + bài thử gọi thẳng; App `xinMaGui` không đổi). Đường ra token `xm`: 1 (kh/index.js:167).
  - Chỗ ghi `pos_kh_ma_dang_nhap`: capMaQuay.js 85/105/108, maKhach.js 111/123/214/221/228/247, backup (owner), donThu, xoaTaiKhoan.
  - Đường duyệt `vuot_cap_ma`: `xinViec` / `duyet` chung (viec/duLieu.js); quản lý → CAN_CHU_QUAN (C1b).
  - Ghi Cài đặt `ma_quay_*`: chỉ `PUT /settings` (settings.js:206-213); khôi phục nhật ký chỉ `flash_`/`doi_qua_bat`; khôi phục sao lưu chỉ chủ quán (backup.js:592); đọc trần sai thì về mặc định (`gioiHanHopLe`).
  - Mọi màn khác gọi `PUT /settings` chỉ gửi khoá của riêng màn đó → quản lý không bị chặn oan.
- Bảo mật: vai trò đọc từ CSDL (auth.js:55), SĐT qua `chuanSdt`, trần và lượt vượt nằm trong một câu INSERT…SELECT, dòng chặn không chứa mã, log không in mã.
- P1: commit src cuối 6c6cc76, dist cuối 89d5d9a; `--day-du` xác nhận dist khớp.

Đơn giản (gọn hơn mà vẫn đúng):
- server/routes/kh/quay.js:27 kiểm `chuanSdt` lần hai, trùng capMaQuay.js:77-78, mỗi chỗ một câu lỗi riêng → bỏ một chỗ.
- capMaQuay.js:29 (`GIO`), :80 (tự kiểm dạng `getNow`), :104 (`+${HAN_MA_PHUT} minutes`) chép lại `GIO`/`bayGio`/`hanMa` của maKhach.js:45-51,105 → export rồi dùng lại (LUAT §2 "một quy tắc — một hàm").
- `GET /gioi-han-ma` chỉ để màn Cài đặt đọc trần đang áp. Chấp nhận được, nhưng chú thích phải sửa (lỗi 6).

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `node tu_chay/cong.js chay`: kho là bản clone nông (`git rev-parse --is-shallow-repository` = true).
- `--day-du` ra PASS 253 · FAIL 3 · CẢNH BÁO 3. Ba FAIL do thiếu lịch sử git ("bad revision cbbb809", "không đo được"): thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — không thuộc việc này nhưng chưa loại trừ được trên bản đầy đủ. Cảnh báo `thu_gia_lap` 96,8 s > 80 % hạn là chuyện cũ.
- Chưa chạy `bash ban_mau_pos/chay_thu.sh` (việc này không đụng màn bản mẫu).
- Chưa xem tận mắt 12 ảnh, chưa thử tay trên điện thoại.
- Chưa kiểm dữ liệu production: `tb_bat` đang bật hay tắt, và SĐT dạng chưa chuẩn trong `pos_orders`/`pos_wallets` cũ có làm vị từ hụt không.
- Chưa đọc các nhánh `viec/*` song song (số bước 104 và v67 có thể trùng).

BÀI HỌC:
- KHOÁ: bộ kiểm (hoặc cổng) nên đỏ khi phiếu thêm `cong_cu/thu_<VIỆC>.js` mà không có dòng `chayBaiThat` tương ứng trong kiem_tra_truoc_khi_giao.js — đúng lỗ ở lỗi 2.
- KHOÁ: cổng nên kiểm `trang_thai.md` có `## Ảnh để chủ quán chốt` khi phiếu đòi ảnh, và đầu hợp đồng có `NGAY` đổi cùng `PHIEN_BAN` (lỗi 5 đã lặp lần 2).
- NGUYÊN TẮC (KHUON_LOI K4): thêm tác dụng phụ vào một hàm dùng chung (`xacMinhMa` → báo khách) thì liệt kê MỌI chỗ gọi (đăng nhập, xoá tài khoản…). Vị từ "khi nào làm X" phải dùng lại vị từ nghiệp vụ đã có (`so_cu`), không đặt vị từ thứ hai (`!laMoi`).

Không có điều gì từ memory được dùng trong bản soát này; không có điều mới cần lưu.
```

### Vòng sửa 2 (sau soát vòng 1)
- Lỗi 3: báo khách theo `so_cu = 1` của dòng mã (`server/utils/maKhach.js` — một vị từ với cửa cấp mã); tham số `baoQuay` (mặc định true); xoá tài khoản gọi
  `xacMinhMa(..., { baoQuay: false })` (`server/routes/kh/index.js`). Ca mới F6, F7 — ĐỎ trước khi sửa (67 đạt · 2 hỏng), XANH sau (69 · 0). Đột biến mới:
  VS-BAO-THEO-HO-SO, VS-BAO-MOI-QUAY, VS-BAO-GUI, BV-BAO-XOA-TK, VS-BAO-MAC-DINH.
- Lỗi 2: `kiem_tra_truoc_khi_giao.js` thêm `chayBaiThat('cong_cu/thu_OTPQUAY2.js', MT_SACH)` (THÊM phép kiểm — CLAUDE.md §6).
- Lỗi 4, 6, 7: sửa chú thích. Lỗi 5: `NGAY: 2026-12-24`. Lỗi 1: hồ sơ này.
- Nghi ngờ F4: dò tất định (bật lại công tắc, một tin dò; hàng đợi FIFO) thay `ngu(600)`.
- Gợi ý đơn giản chưa làm: `chuanSdt` ở `quay.js` giữ để câu lỗi `SDT_KHONG_HOP_LE` của cửa cũ không đổi (bài KHQUAY2 / KH1 canh); `GIO` / kiểm dạng `getNow` /
  hạn mã trong `capMaQuay.js` — xem vòng 2.

## Soát độc lập — vòng 2 (/ra-soat, agent general-purpose; báo cáo chép nguyên văn)
```
**Kết luận: KHÔNG ĐẠT.** Còn một lỗi NẶNG (bảo mật) do chính vòng sửa 1 gây ra. Báo khách giờ dựa vào `so_cu`, tức tình trạng của số lúc **cấp mã**, chứ không phải lúc **dùng mã**. Nhân viên lợi dụng được chỗ này để vào tài khoản khách mà khách không nhận được tin báo nào.

Lưu ý: trong lúc mình soát, phiên chính đã commit thêm `10c089d` (sửa F4). Mình soát trên `0380d3b`, riêng F4 thì kiểm thêm trên `10c089d`.

KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
 1. server/utils/maKhach.js:249 `const baoKhach = baoQuay && Number(dong.so_cu) === 1;`
    — vị từ báo khách tính theo lúc CẤP mã, không theo lúc DÙNG mã — K4 (đường song song theo thời gian) + K5 —
    NẶNG (bảo mật, đụng luật 4 chủ quán đã chốt: báo "mỗi lần mã quầy được dùng để đăng nhập").
    Kịch bản (đọc code, chưa chạy được — xem CHƯA SOÁT):
      a) Nhân viên cấp mã A cho số mới, mã A có so_cu 0. Mã A chưa dùng nên không tính là "số cũ" (capMaQuay.js:44, :104-106).
      b) Nhân viên cấp tiếp mã B, vẫn so_cu 0. Đưa B cho khách, khách đăng ký bằng B: xacMinhMa lấy mã MỚI NHẤT còn sống
         (maKhach.js:197-199), tức B.
      c) Mã A vẫn sống tới 5 phút: chỉ B bị chiếm (maKhach.js:229-230), không câu nào làm chết mã khác của cùng SĐT
         (đã grep mọi câu ghi pos_kh_ma_dang_nhap). Nhân viên nhập A, vào tài khoản ĐÃ CÓ.
      d) Nhân viên nhận token `xm` (kh/index.js:167). Token này cho đặt mật khẩu App không cần mật khẩu cũ (kh/matKhau.js:40,
         matKhauKhach.js:58-61) và tăng phien_so, tức đá khách ra.
      e) so_cu(A) = 0 nên KHÔNG báo gì.
    Vị từ cũ ở vòng 1 (`nguon==='quay' && !laMoi`) vẫn báo trong kịch bản này. Vòng sửa đã bỏ mất lớp phát hiện duy nhất.
    Lỗ ở cổng cấp mã (vào tài khoản đã có mà không cần PIN, nhờ mã cấp sẵn) có từ vòng 1, vòng 1 không bắt.
    Đề xuất đơn giản, bịt được cả hai lỗ: trong giao dịch chiếm mã của xacMinhMa, thêm MỘT câu
    `UPDATE pos_kh_ma_dang_nhap SET het_han = ? WHERE sdt = ? AND dung_luc IS NULL AND id <> ?` (cho mã khác của SĐT hết hạn).
      • Không chặn oan ai: xacMinhMa vốn chỉ nhận mã mới nhất, nên mã cũ hơn đằng nào cũng không dùng được.
      • Sau đó so_cu lúc cấp ≈ tình trạng lúc dùng.
      • Thêm ca thử Z1 (đỏ trên HEAD) + đột biến gỡ câu đó.
    Là việc bảo mật → theo LUAT §6.5 phải dừng hỏi chủ quán / chat, máy không tự quyết.
 2. HOP_DONG_API_KH.md:84 + :87 (Ghi chú v67), :1297; viec/OTP-QUAY-2/thu_app_kh.md dòng "Việc gì"; nang_cap/104_otp_quay.js:5;
    ke_hoach.md:88 — văn bản lệch code — K1 — NHẸ. Hai chiều:
      a) Hợp đồng ghi "khi tài khoản ĐÃ CÓ vừa đăng nhập…": kịch bản lỗi 1 là tài khoản đã có mà KHÔNG có tin.
      b) Hợp đồng ghi "Lần ĐĂNG KÝ mới bằng mã quầy… KHÔNG có tin": số có ví / điểm / đơn nhưng CHƯA có hồ sơ được cấp với
         so_cu 1 (VI_CO_GIA_TRI / DAU_VET, capMaQuay.js:47-48). Khách đăng ký lần đầu bằng mã đó thì laMoi = true mà vẫn có
         tin (maKhach.js:249 không xét laMoi).
    ke_hoach §6 (:88) vẫn ghi "không báo lần đăng ký đầu (laMoi)". Báo theo so_cu có thể chấp nhận được, nhưng phải sửa văn
    bản cho khớp và ghi vào trang_thai là đã đổi khỏi kế hoạch đã duyệt.
 3. cong_cu/thu_OTPQUAY2.js F4 ở 0380d3b — XANH OAN — K3 — NHẸ, ĐÃ SỬA ở 10c089d.
    Mình chạy dot_bien.py: BV-BAO-TB-BAT ra **SỐNG** ("bài xanh trọn").
    Lý do: hàng đợi tin giãn 50 ms (thongBao.js:23, :43-47), còn `cho` dò mỗi 20 ms. Tin "lúc tắt" tới trước nên đếm ra
    truoc+1 trước khi tin dò kịp tới.
    Ở 10c089d (tin dò gửi tới máy của khách KHÁC, đếm riêng máy của khách s), mình chạy lại đột biến một mình: **BẮT**.
    Bằng chứng đỏ (bang_chung_do.txt:52) còn câu F4 cũ. SỐ CA vẫn 69 nên A16 không vướng; nên chạy lại cho câu khớp.
NGHI NGỜ:
 - F7 (thu_OTPQUAY2.js, ca F7): đỏ dưới đột biến dựa vào thứ tự đọc / ghi trong cùng tiến trình. Hai việc chạy chen nhau:
   một bên là việc đọc danh sách máy, chạy trong hàng đợi (thongBao.js gui → query tb_thiet_bi), bên kia là câu xoá máy
   của xoaTaiKhoan, chạy ngay sau trong cùng yêu cầu. Lần chạy của mình: BV-BAO-XOA-TK BẮT. Không chứng minh được là tất
   định (K3 "thất thường"); nên chạy lặp ≥ 3 lần.
 - Hệ quả của luật 2, không phải lỗi vòng này: khách KHÔNG mật khẩu muốn xoá tài khoản giờ cần quản lý / chủ quán + PIN cấp mã.
   Lý do: chế độ `quay` → layMaTaiQuay, mà số đã có TK thì nhân viên bị chặn (kh/index.js:625 + capMaQuay.js:83). Kế hoạch
   §10 GIỮ NGUYÊN không nhắc luồng này; nên ghi Phát hiện.
 - Dòng 'quay_chan' (capMaQuay.js:85) không có trần: nhân viên bấm liên tục là đẻ dòng. Kế hoạch đã chọn vậy, nhẹ.
NGHIỆM THU:    15/17 · mục thiếu: (a) 1–3 thao tác chủ quán thử tay — ke_hoach §13 có, chờ trang_thai;
               (b) ảnh 390/1024 cho chủ quán chốt — chờ trang_thai.
   Đã đếm:
   - Đỏ gốc → xanh: bang_chung_do.txt gốc 14 đạt · 55 hỏng; HEAD 69 đạt · 0 hỏng (mình chạy, và đối chứng của dot_bien).
   - 5 vế đột biến có tên trong dot_bien.py:
     • nhân viên + số cũ: BV-QUYEN / VS-QUYEN-VAI
     • quản lý không PIN: BV-CAN-PIN / BV-PIN
     • quá giới hạn: BV-TRAN-NGUOI / BV-TRAN-SDT
     • chủ quán không bị trần: BV-CHU-KHONG-TRAN
     • số mới: VS-VT-MA-CHUA-DUNG / VS-VT-PIN-CODE / VS-VT-VI-KHONG / VS-VT-DAU-VET-MA
     Mình chỉ CHẠY 5 đột biến báo khách (VS-BAO-THEO-HO-SO, BV-BAO-XOA-TK, VS-BAO-MAC-DINH: BẮT; BV-BAO-TB-BAT: SỐNG ở bản
     cũ, BẮT ở 10c089d). Cả bộ: chờ trang_thai.
   - 4 luồng K5: nhân viên cấp số mới · quản lý / chủ quán + PIN cấp số cũ · khách đăng nhập như cũ (F1/F2/G2) ·
     xinMaGui không đổi (G1; maKhach.js:120-135 không có trong diff).
   - 5 dòng bảng tình huống: A3c / N2b-c / D1 / C2b / B6.
   Riêng luật 4 (không thuộc danh sách Nghiệm thu, là luật chủ quán đã chốt) đang có lỗ: lỗi 1.
CHƯA SOÁT ĐƯỢC:
 - Kịch bản lỗi 1 và 2b chỉ suy từ đọc code. Mình đã dựng một ca thử phụ trong scratchpad
   (/tmp/claude-0/s/407594089454/scratchpad/thu_z.js) nhưng người gác chặn chạy vì file có chữ SECRET (dòng đặt khoá thử
   của harness). Mình không lách. Phiên chính chạy được ca này trong cong_cu/.
 - Chưa chạy cả bộ dot_bien.py, `npm test`, `--day-du` toàn phần, `node tu_chay/cong.js chay`.
 - P1: đã build client ra thư mục tạm (/tmp/claude-0/s/407594089454/scratchpad/dist_thu). Tên bundle index-CNgvbNse.js và
   index-BG51JpTU.css TRÙNG client/dist → dist khớp src. Cây kho không đổi; chỉ còn trang_thai.md do phiên chính đang sửa.
BÀI HỌC:
 - K4 / K5: vị từ ghi lúc cấp (so_cu) dùng ở bước sau (lúc dùng mã) là hai thời điểm. Trạng thái có thể đổi trong lúc mã còn
   sống, cụ thể là mã cũ hơn vẫn sống sau khi mã mới được dùng. "Một vị từ" phải là một vị từ ở cùng thời điểm hành động.
 - K3: dò tất định bằng "chờ có thêm một tin" chỉ đúng khi tin dò phân biệt được với tin đang thử (máy / khách khác). Đếm
   tổng sẽ xanh oan khi hàng đợi có giãn cách lớn hơn bước dò.
 - Đơn giản (NHẸ, không chặn việc): chuanSdt bị kiểm hai lần (quay.js:27 và capMaQuay.js:77-78). Nên giữ một chỗ: route kiểm
   để giữ câu lỗi chung `bao(...)`, capMaCoKiem chỉ chuẩn hoá. capMaQuay.js:26 (GIO), :80 (kiểm dạng getNow), :104
   (`+N minutes`) chép lại GIO / bayGio / hanMa của maKhach.js:45-51, :105. Nên export ba thứ đó từ maKhach.js rồi dùng lại
   (luật "một quy tắc — một hàm"). Không gấp: số nguồn GIOI_HAN.HAN_MA_PHUT vẫn chung.

Vòng 2 không có chỗ nào tin số client gửi hay làm lộ mã. Cổng trần và lượt vượt vẫn ghi bằng một câu INSERT … SELECT, không đua lọt; D1/D2 xanh khi mình chạy.
```

### Vòng sửa 3 (sau soát vòng 2)
- **Vì sao máy sửa mà không dừng hỏi:** LUAT §6.5 chỉ buộc dừng khi HẾT 3 vòng mà còn lỗi tiền / bảo mật; đây là vòng 2. Cách sửa không đổi luật chủ quán đã duyệt,
  chỉ làm luật đó kín (nhân viên không vào được tài khoản đã có; mỗi lần mã quầy vào tài khoản đã có thì báo khách), và không chặn oan luồng nào (xem K5 dưới).
- Lỗi 1 — `server/utils/maKhach.js` `xacMinhMa`, hai câu trong cùng giao dịch chiếm mã:
  (a) dùng một mã → **mọi mã khác còn sống của SĐT đó hết hạn ngay** (đúng đề xuất người soát). K5: không ai mất gì — `xacMinhMa` chỉ nhận mã MỚI NHẤT còn sống,
  mã cũ hơn vốn không dùng được khi mã mới còn; chỉ sau khi mã mới đã dùng thì mã cũ mới "sống lại" — đúng chỗ bịt.
  (b) **báo khách xét LÚC DÙNG mã** bằng đúng vị từ của cửa cấp mã (`daCoTaiKhoan`, `utils/capMaQuay.js`), đọc TRƯỚC câu chiếm (sau câu chiếm chính mã này đã
  là "mã đã dùng"). Bỏ dùng `so_cu` để báo (`so_cu` vẫn ghi để chép lại lúc cấp). Trường hợp số có giá trị (ví / điểm / đơn) TRONG lúc mã còn sống: câu (b) chỉ BÁO khách, KHÔNG chặn — nhân viên vẫn vào được không PIN (xem Phát hiện).
  Ca mới: Z1 (mã A cấp lúc số mới; khách đăng ký bằng mã B → A: 400 MA_HET_HAN), Z1b (K5: mã đúng luật cấp sau đó vẫn vào được), Z2 (mã cấp lúc số mới, có ví
  trước khi dùng → có tin). ĐỎ trước khi vá (`70 đạt · 2 hỏng`: Z1 HTTP 200 — nhân viên vào được tài khoản; Z2 không tin), XANH sau (`72 đạt · 0 hỏng`).
  Đột biến mới: BV-MA-KHAC-HET-HAN, VS-MA-KHAC-CHI-GUI (Z1), VS-BAO-LUC-CAP (đưa đúng lỗi cũ — báo theo `so_cu` — trở lại; Z2); VS-BAO-THEO-HO-SO / VS-BAO-MOI-QUAY
  / VS-BAO-GUI neo lại theo dòng mới.
- Lỗi 2 — hợp đồng Ghi chú v67 + nhật ký v67, thư App KH, chú thích bước 104: "khi mã quầy được dùng vào số đã có tài khoản / giá trị (xét lúc dùng)"; số mới (kể cả
  hồ sơ "Thêm khách" chưa giao dịch), mã App, mã xác nhận xoá TK không có tin. **Lệch kế hoạch §6** ("không báo lần đăng ký đầu (laMoi)"): số CHƯA có hồ sơ nhưng
  đã có ví / điểm / đơn mà đăng ký lần đầu bằng mã quầy → CÓ tin (người dùng mã đã vào số có giá trị — đúng mục đích luật 4). `ke_hoach.md` là bản đã duyệt nên
  máy không sửa — ghi ở đây.
- Lỗi 3 — F4 đã sửa ở `10c089d`; bằng chứng đỏ chạy lại (câu F4 mới, 72 ca).
- Nghi ngờ F7: chạy lặp 3 lần — xem "Kết quả chạy".

## Soát độc lập — vòng 3 (/ra-soat, agent general-purpose; báo cáo chép nguyên văn)
```
KHÔNG ĐẠT — chỉ còn lỗi NHẸ, không có lỗi NẶNG. Theo LUAT §6.5 đây là trường hợp máy tự làm vòng sửa 4, không phải dừng hỏi chủ quán.

Đã đọc code thật ở HEAD c65140b: server/utils/maKhach.js (cả file), server/utils/capMaQuay.js (cả file), server/utils/dauVetKhach.js, database.js (beginTransaction, dòng 1754–1785). Đã đọc phieu, ke_hoach, trang_thai, diff 10c089d..HEAD và diff hợp đồng / thư / bài thử / dot_bien.

Mình đã chạy:
- `node cong_cu/thu_OTPQUAY2.js`: 72 đạt · 0 hỏng.
- Bài mới chạy trên maKhach.js bản 10c089d: 70 đạt · 2 hỏng (Z1 HTTP 200, Z2 không có tin). Khớp số trang_thai ghi.
- `dot_bien.py` với BV-MA-KHAC-HET-HAN, VS-MA-KHAC-CHI-GUI, VS-BAO-LUC-CAP, VS-BAO-THEO-HO-SO, VS-BAO-GUI: đối chứng xanh, BẮT 5/5.
- Ba đột biến tự dựng (chép thư mục tạm qua `dot_bien.ban_sao`, script ở /tmp/claude-0/s/407594089454/scratchpad/db_soat.py), kết quả ở dưới.
- `--day-du`: PASS 254 · FAIL 3 · CẢNH BÁO 2. Đầu ra bị cắt chỉ còn phần cuối, nên mình KHÔNG thấy tên ba bài FAIL. Số đếm khớp phiên chính.

LỖI TÌM ĐƯỢC:
1. Câu (a) thiếu ca thử K5 "mã của SĐT KHÁC không bị đụng". File: cong_cu/thu_OTPQUAY2.js (khối Z1/Z1b); câu SQL ở server/utils/maKhach.js:237 — K3/K5 — NHẸ (code đúng, chỉ bài thử thiếu).
   - Mình dựng đột biến X-HET-HAN-MOI-SDT: thay `WHERE sdt = ? AND id <> ?` bằng `WHERE ? IS NOT NULL AND id <> ?`. Như vậy hễ một khách đăng nhập là mã đang sống của MỌI khách khác chết theo. Kết quả: SỐNG (bài xanh trọn).
   - Ngoài đời: quầy đông, hai khách cùng đang cầm mã. Một người vào App xong thì mã của người kia báo MA_HET_HAN. Không bài nào bắt được.
   - Nguyên nhân: mọi ca chạy tuần tự với `sdtMoi()`, nên không ca nào có mã của số khác đang sống lúc có người đăng nhập.
   - Cần một ca: cấp mã cho số s1 và s2; s1 đăng nhập; rồi s2 dùng mã của mình phải 200. Kèm đột biến trên vào dot_bien.py.
2. viec/OTP-QUAY-2/trang_thai.md còn câu lệch code sau vòng sửa 3 — K1 — NHẸ:
   - Dòng 34, Phát hiện "Lệch kế hoạch (4)": còn ghi "báo khách theo cột `so_cu` của dòng mã (vòng sửa 2…)". Code nay báo theo `daCoTaiKhoan` xét LÚC DÙNG mã (maKhach.js:231).
   - Dòng 39: "dòng mã cấp TRƯỚC khi nâng cấp có `so_cu` NULL → dùng sau nâng cấp không báo khách (mã sống 10 phút…)". Nay sai cả hai vế:
     - mã cũ dùng vào số đã có tài khoản thì CÓ báo, vì không còn đọc `so_cu`;
     - mã sống 5 phút (`HAN_MA_PHUT` 5, maKhach.js:20), chỉ CAN_TEN mới thêm 10 phút.
   - Dòng 47–48, mục Ảnh hưởng: "báo khách khi `so_cu = 1`" là sai. Mục này cũng thiếu ở phần ĐỔI hành vi mới "dùng một mã → mọi mã khác còn sống của SĐT đó hết hạn". Đây là đổi thấy được: App gửi mã cũ hơn sau khi mã mới đã dùng → nay ra MA_HET_HAN, trước đó là 200.
   - Dòng 18–20, "Bước đang làm": còn ghi "Còn: soát vòng 2 · soát bảo mật…".
   - Phần Vòng sửa 3, câu "(b)… Còn bịt luôn trường hợp số có giá trị TRONG lúc mã còn sống": nói quá. Câu (b) chỉ BÁO khách, không CHẶN. Nhân viên vẫn vào được mà không cần PIN — xem NGHI NGỜ 1.
3. Hành vi lệch kế hoạch §6 đã được chủ quán duyệt ("Không báo lần đăng ký đầu"). File: maKhach.js:231 + Ghi chú v67 trong hợp đồng — K5 — NHẸ (chỉ là tin báo, không đụng tiền), nhưng cần chat nêu với chủ quán.
   - trang_thai có ghi việc lệch này, nhưng chỉ nói về "số đã có ví/điểm/đơn sẵn từ trước".
   - Thật ra còn một luồng hợp lệ nữa bị báo oan: nhân viên cấp mã cho số mới ở màn Khách hàng, rồi trong 5 phút tính đơn cho chính số đó (đơn vào `pos_orders.customer_phone`, nằm trong DAU_VET_KHACH). Khách đăng ký lần đầu → `daCoTaiKhoan` ra 1 → khách nhận "Tài khoản của bạn vừa đăng nhập bằng mã cấp tại quầy". Đây đúng loại báo thừa mà kế hoạch muốn tránh.
   - Nên ghi luồng này vào trang_thai để chat hỏi chủ quán. Đề xuất: chấp nhận, vì báo thừa còn an toàn hơn bỏ sót.

NGHI NGỜ:
1. Câu hỏi 3 — lỗ còn lại sau vá (b), là lỗ CHẤP NHẬN ĐƯỢC theo luật 4, nhưng phải nói đúng là "báo, không chặn".
   - Kịch bản: nhân viên cấp mã A lúc số còn mới (không cần PIN). Có thể kéo dài mã thêm 10 phút bằng CAN_TEN (gửi mã đúng mà thiếu tên, khi số chưa có hồ sơ — maKhach.js:214–217). Trong lúc đó nhân viên tự làm số có giá trị (nạp ví / tạo đơn), rồi dùng A. Kết quả: nhân viên vào được tài khoản, có token `xm`, KHÔNG cần PIN.
   - Khách được báo. Ca Z2 khoá đúng điều này, đột biến VS-BAO-LUC-CAP bắt được.
   - Nhưng số vừa mới thường chưa có máy nhận thông báo (`tb_thiet_bi`), nên chỉ có tin trong hộp tin App, khách mở App mới thấy. Nếu `tb_bat` tắt thì không có gì cả.
2. Lỗ lớn hơn, NGOÀI vòng này — chủ quán nên biết:
   - Kịch bản: nhân viên cấp mã cho số mới (luật 1 cho phép), tự đăng ký (lần đầu, đúng luật không báo), đặt mật khẩu bằng token `xm`. Về sau khách thật mua hàng, tích ví / điểm trên số đó. Nhân viên đăng nhập bằng mật khẩu (routes/kh/index.js:173) bất cứ lúc nào.
   - Đăng nhập mật khẩu không có tin báo nào. Khách thật đăng nhập bằng mã cũng KHÔNG xoá mật khẩu (`tokenXacMinh` ở matKhau.js:17 chỉ ký token).
   - Đề xuất: ghi Phát hiện để mở việc riêng.
3. Đua giữa lúc kiểm và lúc chèn ở cửa cấp mã (capMaQuay.js:82 đọc `soCu`, :105 chèn): nếu khách đăng ký xong (commit) đúng giữa hai câu thì mã C còn sống với `so_cu` 0 trong khi số đã có tài khoản. Vá (b) vẫn báo khi C được dùng. Chỉ xảy ra khi hai yêu cầu chen nhau từng mili-giây; chưa có ca thử, mà cũng khó dựng tất định.
4. maKhach.js:237 dùng `id <> ?`, nên một mã MỚI HƠN được chèn đúng lúc giao dịch đang chạy cũng bị giết (ví dụ quản lý vừa cấp kèm PIN → phí PIN và một lượt trần). Nhẹ. Chính cách này lại an toàn hơn: đừng ai "tối ưu" thành `id < ?`, vì như vậy mở lại đúng cửa sau mà vòng 2 bắt. Nên ghi vào chú thích.
5. Câu (b) chạy trong BEGIN IMMEDIATE (`db.transaction("write")`, database.js:1761).
   - Hai yêu cầu đua cùng một mã bị xếp hàng: bên sau đọc thấy 1 nhưng câu chiếm trả changes 0 → rollback, ra MA_HET_HAN. An toàn.
   - Cái giá: thêm một lượt gọi Turso với CAU_SO_CU (2 EXISTS + 1 JOIN + ví + 11 bảng DAU_VET) trong lúc đang giữ khoá ghi của cả kho. Hai bảng không có chỉ mục theo SĐT: `pos_phien_thanh_toan(phone)` và `pos_membership_purchases(customer_phone)` → quét toàn bảng ngay trong khoá ghi. Chỉ chạy với mã quầy; hiện nhỏ, nhưng `pos_phien_thanh_toan` lớn dần.
6. Đột biến X-BAO-NGOAI-TX (`daCoTaiKhoan(sdt)` không truyền tx) SỐNG. Trên kho file thì tương đương; không bắt buộc phải có ca.
7. `require('./capMaQuay')` gọi trễ trong hàm là an toàn: maKhach không nạp capMaQuay ở đầu file, lúc gọi thì cả hai module đã nạp xong, và require có bộ nhớ đệm. `tx.queryOne` có sẵn (database.js:1777). Đột biến X-DOC-SAU-CHIEM (đọc SAU câu chiếm) bị F1b BẮT, nên thứ tự "đọc trước chiếm" đã được khoá.
8. K5 câu (a) — đã grep MỌI chỗ đọc `het_han` của bảng mã: chỉ có maKhach.js:198 (chọn mã), :215 (CAN_TEN) và :237. Từng luồng:
   - xinMaGui (:123–128) chỉ đếm theo `tao_luc` → mã hết hạn sớm KHÔNG mở cửa xin liên tục.
   - Trần SAI_SDT_GIO (:202) theo `tao_luc` / `so_lan_thu` / `dung_luc` → không ảnh hưởng.
   - Trần ngày cấp mã quầy (capMaQuay.js:53–54) theo `tao_luc` → không ảnh hưởng.
   - CAN_TEN cần `het_han` = hạn gốc → mã đã bị giết không gia hạn lại được (đúng ý).
   - Xoá tài khoản (index.js:625) và khôi phục sao lưu: không ảnh hưởng.
   - Khách xin mã App hai lần: mã cũ vốn đã không dùng được.

NGHIỆM THU: 11/13 có bằng chứng · thiếu: cổng `node tu_chay/cong.js chay` (phiên chính chạy sau soát — "chờ"); soát bảo mật (phiếu ghi "Soát bảo mật: có", trang_thai:20 vẫn ghi "Còn: … soát bảo mật", chưa thấy kết quả). Báo cáo 7 mục: chờ.
- (1) Đỏ trên gốc → xanh: bang_chung_do 15·57 trên c63ab5a; HEAD 72·0, mình chạy lại. ✔
- (2) Đột biến từng vế — nhân viên + số cũ, quản lý không PIN, quá trần, chủ quán vượt trần, số mới — đều có tên trong dot_bien.py. trang_thai ghi 60/60; mình chạy lại 5 cái mới. ✔
- (3) K5 bốn luồng — nhân viên cấp số mới, quản lý / chủ quán + PIN cấp số cũ, khách đăng nhập như cũ (F1/F2/G2), xinMaGui không đổi (diff cả nhánh chỉ đổi dòng export). ✔
- (4) Thao tác thử tay: trang_thai "## Chủ quán thử tay". ✔
- (5)–(9) Năm dòng bảng tình huống: A3c / A9-A10 / D1 / C2b-C4-D2 / B6. ✔
- (10) Ảnh: 12 file có trong anh/, liệt kê đủ ở "## Ảnh để chủ quán chốt". ✔ Mình chưa mở xem tận mắt.
- (11) Hợp đồng v67 + NGAY 2026-12-24 + thư App KH đã sửa theo luật báo mới. ✔

CHƯA SOÁT ĐƯỢC:
- Tên ba bài FAIL trong `--day-du` (đầu ra mình đọc chỉ còn phần cuối). Số đếm khớp lời phiên chính "ba bài cần lịch sử git".
- Cả bộ 60 đột biến (mình chỉ chạy 5 cái có tên + 3 cái tự dựng), `cong.js chay` (kho clone nông), `ban_mau_pos/chay_thu.sh`.
- Đua giữa lúc kiểm và lúc chèn (NGHI NGỜ 3) và mã mới hơn bị giết (NGHI NGỜ 4): chưa dựng được ca tất định.
- Dữ liệu production (`tb_bat`), ảnh tận mắt, thử tay trên điện thoại.

BÀI HỌC:
- KHOÁ (K3/K5): câu UPDATE hàng loạt có điều kiện phạm vi (`WHERE sdt = ?`) → bắt buộc có đột biến BỎ điều kiện phạm vi + ca "đối tượng KHÁC phải KHÔNG đổi". Bài chạy tuần tự với số mới mỗi ca sẽ không bao giờ bắt được lỗi "lan sang khách khác".
- NGUYÊN TẮC (K1): sau mỗi vòng sửa đổi vị từ, grep trang_thai / hợp đồng tìm TÊN vị từ cũ (`so_cu`) và mọi câu suy ra từ nó ("không báo", "10 phút"). Vòng 3 sửa hợp đồng và thư, nhưng sót Phát hiện + Ảnh hưởng của chính trang_thai.
- NGUYÊN TẮC: phân biệt "bịt" (chặn) với "báo" (phát hiện) khi viết cho chủ quán. Vá (b) là phát hiện, nhân viên vẫn vào được.
- ĐƠN GIẢN (nhẹ, tuỳ chọn): dời `CAU_SO_CU` / `daCoTaiKhoan` sang utils/dauVetKhach.js (không phụ thuộc gì) → capMaQuay và maKhach cùng nạp ở đầu file, bỏ được `require` trễ và vòng nạp lẫn nhau.

Không dùng gì từ memory (ảnh chụp memory rỗng); không có điều mới cần lưu. Không sửa file nào trong kho, không commit.
```

### Vòng sửa 4 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ; chỉ đúng các lỗi vòng 3 nêu)
- Lỗi 1: ca Z3 (mã cấp cho s1 và s2; s1 đăng nhập; s2 dùng mã của mình → 200) + đột biến VS-MA-KHAC-MOI-SDT (bỏ điều kiện `sdt = ?` — chính đột biến người soát
  dựng) → BẮT ở Z3. Bài: `73 đạt · 0 hỏng`.
- Lỗi 2: sửa các câu `trang_thai.md` người soát chỉ (Bước đang làm, Lệch kế hoạch (4)(5), Dữ liệu cũ, Ảnh hưởng + hành vi mới "mã khác hết hạn", câu "chỉ BÁO
  không chặn" ở vòng sửa 3).
- Lỗi 3: ghi luồng báo thừa (cấp mã → tính đơn cho số đó trong 5 phút → đăng ký lần đầu có tin) vào Phát hiện "Để chủ quán biết / chat hỏi", đề xuất chấp nhận.
- Nghi ngờ 1, 2, 3, 5 → Phát hiện. Nghi ngờ 4 → chú thích `id <> ?` cố ý trong `maKhach.js`. Nghi ngờ 6, 7, 8: không cần sửa (người soát đã xác nhận).
- Gợi ý đơn giản (dời `daCoTaiKhoan` sang `dauVetKhach.js`): KHÔNG làm ở vòng 4 — §6.5 chỉ cho sửa đúng lỗi lần soát nêu; ghi để việc sau.

SOÁT LẦN CUỐI: chat soát thay

## Đổi 25.12 — quyền đích danh "Cấp mã App" (chủ quán xem ảnh 08:07, đồng ý đề xuất 08:19 — mục cuối `phieu.md`; kế hoạch `ke_hoach.md` mục 14)
**Việc đổi:** trước đây MỌI quản lý cấp được mã cho số đã có tài khoản và CHỈ chủ quán duyệt "cấp thêm" khi nhân viên quá trần. Nay theo QUYỀN chủ quán trao
từng người (★ Quyền thêm "Cấp mã App"): người có quyền mới cấp số cũ (vẫn hỏi PIN của chính họ); quá trần thì nhân viên chọn ĐÍCH DANH một người có quyền
(chủ quán đứng đầu danh sách) — người đó thấy ở Việc › Cần duyệt, duyệt bằng PIN duyệt của mình; chủ quán vẫn duyệt được mọi yêu cầu.

### Cách hiểu đã chọn (ghi lại để chủ quán biết)
- **Người được trao = quản lý.** Phiếu ghi "dùng lại `server/utils/quyenThem.js`" + "PIN duyệt 6 số của chính họ". Trong code hiện tại quyền thêm CHỈ trao được cho
  quản lý (`server/routes/users.js` PUT `/:id/quyen-them` → 400 `CHI_TRAO_QUAN_LY`; `docQuyenThem` trả rỗng với vai khác — `quyenThem.js`) và PIN duyệt chỉ quản lý có.
  Lời nhắn của chat ghi "không chỉ quản lý/chủ quán" — máy làm theo phiếu: chủ quán + quản lý được trao. Muốn trao cho NHÂN VIÊN thì là việc riêng (nhân viên cần
  PIN duyệt + quyền thêm cho vai nhân viên) — xem Phát hiện 25.12-a.
- **Chỗ bật quyền:** phiếu ghi "Cài đặt › Ai được làm gì" — màn đó (bảng tick theo VAI) có thật nhưng không trao được cho TỪNG người; phiếu cũng ghi "cùng khuôn
  QUYEN-THEM-1" → quyền nằm ở Cài đặt › Tài khoản nhân viên › Sửa quản lý › **★ Quyền thêm** (ảnh `6_quyen_them_*`, bước thử tay 1). Chủ quán tìm ở đó.
- Quản lý được trao **vẫn chịu trần ngày** như trước; quá trần thì xin NGƯỜI KHÁC (không tự duyệt cho mình — `cachLamLoai` trả 'xin', ca Q11).

### Phát hiện (25.12)
- **a.** Lệch lời giữa tin nhắn chat ("không chỉ quản lý/chủ quán") và phiếu (dùng lại quyền thêm + PIN duyệt = quản lý) — làm theo phiếu, như trên. Chủ quán muốn nhân viên
  cũng giữ quyền này thì chat mở việc riêng.
- **b.** Màn Việc › Cài đặt việc (`client/src/pages/Viec/CaiDatViec.jsx` — NGOÀI Phạm vi) hiện dòng "Cấp thêm mã đăng nhập App": ô Ai duyệt khoá ở "Quản lý hoặc chủ quán"
  (đúng với máy chủ: vai quản lý qua cổng vai, rồi lọc theo quyền đích danh) nhưng không nói rõ "chỉ quản lý có quyền Cấp mã App". Màn này cũng ẩn ô "để biết" với mọi loại có
  `khoaAiDuyet` (`CaiDatViec.jsx` — soát 25.12) → chủ quán không bật được "báo để biết" cho loại này; chú thích đầu file ("khoaAiDuyet (Kim Cương — chỉ chủ quán)") đã cũ.
  Đổi cần thêm file đó vào Phạm vi.
- **c. QUYEN-THEM-2 CHƯA gộp — chat xếp thứ tự gộp.** `HopGuiDuyet` / `chonNguoiDuyet.jsx` mà việc này dùng lại là của QUYEN-THEM-1 (đã ở main: `fb7e732`, `3112368`);
  `git log --all --grep=QUYEN-THEM-2` không ra commit nào trong kho này. Mục "Việc song song" của phiếu: QUYEN-THEM-2 sửa `server/viec/` (loại chọn người duyệt) — đúng chỗ việc
  này sửa: `tinh.js` (`LOAI_CHON` thêm `vuot_cap_ma`; `LOAI.vuot_cap_ma` thêm `quyenThem`, khoá `ql`) và `duLieu.js` (`nguoiDuyetChon`, `kiemDuyet`, `hop`, `tomTat`, `cachLamLoai`
  thêm vế `coMaThem` / `nguoiCoMaThem`). Gộp sau QUYEN-THEM-2 thì xung đột Ý NGHĨA có thể ở các hàm đó (LUAT §9.6): giữ cả hai luật, chạy lại `thu_OTPQUAY2.js` (nhóm [Q]) +
  bài của QUYEN-THEM-2. (Bản đầu Phát hiện này ghi sai "QUYEN-THEM-2 đã có trên nhánh" — soát 25.12 lỗi 1.)
- **d. Lỗi thật tìm ra khi chụp lại ảnh (có từ vòng đầu của việc này):** ô "Mã đăng nhập App cho số mới" (`MaAppSoMoi.jsx`) bọc `MaDangNhapApp` TRONG `<form>` của nó;
  hộp hỏi PIN (`HoiPin`) và hộp chọn người duyệt (`HopGuiDuyet`) có `<form>` riêng → form lồng form: bấm Xác nhận / Gửi yêu cầu làm trình duyệt gửi FORM NGOÀI (trang tải
  lại `/customers?`), không có mã, không gửi yêu cầu. Ảnh 24.12 chỉ kiểm "có ô PIN", không kiểm bấm Xác nhận ra mã → lọt (K3). Đã vá: đưa `MaDangNhapApp` ra ngoài
  `<form>`; khoá bằng ca Q12 (đọc nguồn) + đột biến BV-SO-MOI-LONG-FORM + hai phép màn thật trong `chup.js` (gõ PIN → ra mã, không tải lại; gửi yêu cầu → "Đã gửi yêu cầu").
  Bằng chứng đỏ trên bản lồng form ở `bang_chung_do.txt`. Màn chi tiết khách (`Customers.jsx`, chỗ gắn `MaDangNhapApp`) không nằm trong form nào (grep `<form` cả file: một
  form duy nhất — form Thêm / Sửa khách). Chưa rà toàn app tìm hộp có form khác bị lồng (ngoài hai chỗ gắn `MaDangNhapApp`).
- **e.** Yêu cầu `vuot_cap_ma` đang chờ lúc nâng cấp (`nguoi_duyet_chon` NULL — chỉ có nếu bản 24.12 từng chạy thật; nhánh chưa gộp nên thực tế chưa có): chủ quán + mọi
  quản lý có quyền duyệt được (vị từ `CHON` có sẵn coi NULL là ai cũng được, rồi lọc quyền đích danh); quản lý không quyền → 403 `KHONG_CO_QUYEN` (ca Q10b).
- **f. (có từ trước, không do phần đổi)** Hộp Cần duyệt phần "đã xử lý hôm nay" (`hop`, `duLieu.js`) cho MỌI quản lý thấy thẻ đã xử lý của loại khác `hoan_tien` — nay gồm
  thẻ `vuot_cap_ma` kèm SĐT. Không lộ mã; chỉ là SĐT khách đã được cấp thêm. Muốn lọc theo người được chọn như `hoan_tien` thì là việc riêng.
- **h.** Cổng làm thẳng (gửi kèm PIN ở cửa xin) có HAI lớp: cửa (`duong.js` — quyền trước PIN, không tốn lượt; khoá bằng Q11c + VS-QT-LAM-CUA) và trong giao dịch
  (`xinViec` của `duLieu.js` — code chung của mọi loại, có từ trước). Lớp trong chỉ đo được khi lớp cửa đã gỡ (VS-QT-LAM-THANG → Q11b); không có ca riêng cho nó.
  Ngoài nhánh: neo `cach !== 'mat_khau'` của `viec/CAN-DUYET-2/dot_bien.py` không còn khớp `duLieu.js` (người soát vòng 2: từ `55bae8a`) → đột biến lớp trong của
  CAN-DUYET-2 đã hỏng; việc này không sửa file đó (không trong Phạm vi của phần đổi), chat xem có cần làm lại neo.
- **g.** Chữ tên quyền "… duyệt cấp thêm mã khi nhân viên quá giới hạn ngày": "nhân viên" hiểu là mọi tài khoản quầy (như mục Cài đặt › Tài khoản nhân viên — có cả quản lý);
  quản lý được trao cũng xin cấp thêm khi quá trần (Q11). Chủ quán muốn chữ khác thì đổi một dòng trong `QUYEN_THEM`.

### Ảnh hưởng (LUAT §9.1 — grep tên thật)
- ĐỔI: `POST /api/pos/kh/cap-ma` — quản lý CHƯA được trao + số cũ: trước hỏi PIN / ra mã → nay 403 `SO_DA_CO_TAI_KHOAN` + dòng chặn (Q1). `GET /viec/nguoi-duyet?loai=vuot_cap_ma`
  — trước `[]` → nay chủ quán + quản lý có quyền (Q4). `POST /viec/yeu-cau {loai:'vuot_cap_ma', nguoi_duyet}` — kiểm người chọn (Q5, Q9). Duyệt `vuot_cap_ma` — người được
  chọn có quyền (Q6), người khác 403 (Q7, Q8). `GET /users/quyen-them` thêm một dòng (QUYENTHEM1 A6). Lời báo: "nhờ người có quyền "Cấp mã App"", nút "Xin cấp thêm".
- GIỮ NGUYÊN (ca khoá): số mới — nhân viên cấp như cũ (A1, A2…); chủ quán cấp số cũ bằng PIN chủ quán, không trần; trần + Cài đặt trần (B*, E*); một duyệt = một mã
  (C2, C2b, C4); báo khách (F*); mã App tự xin (G*); các loại Cần duyệt khác — `coMaThem` trả true với loại không có `quyenThem` (QUYENTHEM1 G1–G8, CANDUYET2 90 ca, cả bộ
  `--day-du`); hợp đồng `/api/kh` không đổi → không tăng `PHIEN_BAN` (v67 giữ nguyên).
- `grep "duocDuyetLoai\|coQuyenLoai\|cachLamLoai\|nguoiDuyetChon\|tinh.duocDuyet\|LOAI_CHON" server` → mọi chỗ quyết "ai duyệt": `nguoiDuyetChon` (danh sách + cổng xin qua
  `chonNguoiDuyet`), `kiemDuyet` (cổng duyệt, gọi lại trong `chot`), `hop`, `tomTat`, `cachLamLoai` (cổng làm thẳng + nút) — cả năm đã thêm vế đích danh. `phieuKhoCho`
  (`tinh.duocDuyet` cho phiếu kho) không liên quan (phiếu kho không có `quyenThem`). `server/kho/lamLai.js`, `server/hoan/duLieu.js` gọi `nguoiDuyetChon` cho loại của họ — không
  có `quyenThem` → kết quả như cũ (bài LAMLAI / HOANTIEN trong `--day-du`).

### Bài thử + đột biến
- Ca mới nhóm [Q] trong `cong_cu/thu_OTPQUAY2.js` (Q0–Q13, gồm Q10b, Q11b, Q11c — 91 ca) + C1b đổi theo luật mới. Bài thử viết và commit TRƯỚC khi vá (`043b147`, sửa giả định kho thử `6696adb`; code vá
  `09ae802`), chạy trên code cũ: ĐỎ 11 ca (Q0, Q1, Q3–Q10, C1b); Q12 thêm sau khi chụp ảnh lộ lỗi form lồng form — đỏ trên bản lồng form. Trên `cc382f2` (cây git archive,
  bài HEAD đè lên): `75 đạt · 12 hỏng`; trên gốc `c63ab5a`: `16 đạt · 71 hỏng`. Sau vòng sửa soát 25.12 (bài `7376f94`, 90 ca): trên `cc382f2` `76 đạt · 14 hỏng`
  (thêm Q10b, Q13 đỏ; Q3 nay đỏ `HTTP 200` — thiếu cổng quyền, không còn 429; Q11b xanh trên `cc382f2` là đúng — ca "phải vẫn bị chặn", khoá bằng VS-QT-LAM-THANG);
  trên gốc `c63ab5a` `16 đạt · 74 hỏng`; trên HEAD `90 đạt · 0 hỏng`. Sau vòng sửa 2 (bài `ef99d65`, 91 ca — Q13 khoá cả nút → hộp → gửi, thêm Q11c): trên `cc382f2`
  `77 đạt · 14 hỏng` (Q11c xanh trên cũ — ca "phải vẫn bị chặn", khoá bằng VS-QT-LAM-CUA); trên gốc `16 đạt · 75 hỏng`; trên HEAD `91 đạt · 0 hỏng` — dòng ✗ ở `bang_chung_do.txt`.
- `cong_cu/thu_QUYENTHEM1.js` A6 (15 mã) + G8 (LOAI_CHON có vuot_cap_ma): danh sách trắng thêm đúng mục phiếu, vẫn so BẰNG (LUAT §6.7–6.8); bản mới đỏ trên gốc và trên `cc382f2`
  (`145 đạt · 2 hỏng`).
- Đột biến mới: BV-QT-CAP (cổng theo vai cũ → Q1) · VS-QT-MA (sai mã quyền → Q2) · BV-QT-DS (danh sách không lọc quyền → Q4) · BV-QT-DS-CHU (bỏ chủ quán khỏi danh sách → Q4) ·
  BV-QT-CHON (bỏ vuot_cap_ma khỏi LOAI_CHON → Q5) · BV-QT-DUYET (cổng duyệt không kiểm quyền → Q8) · BV-QT-HOP (hộp không lọc → Q8) · BV-QT-CHUONG (chuông không lọc → Q8) ·
  VS-QT-TU-LAM (quản lý được trao làm thẳng → Q11) · VS-QT-DOC-CU (đọc quyền không theo dòng mới → Q8) · BV-SO-MOI-LONG-FORM (MaDangNhapApp lại vào form → Q12). Đột biến cũ đổi neo
  theo code mới: BV-QUYEN · VS-QUYEN-VAI · VS-VUOT-MO-QUYEN (chuỗi cổng mới); BV-VUOT-KHOA-CHU nay đưa khoá "chỉ chủ quán" cũ trở lại → bắt ở Q6.
  Thêm sau soát 25.12: VS-QT-LOAI-MA (mã của loại lệch hằng → Q0) · BV-XIN-KHONG-CHON (màn bỏ người đã chọn → Q13) · VS-QT-LAM-THANG (gỡ hai lớp cổng làm thẳng → Q11b);
  VS-QT-MA nay đổi mã ngay ở cổng; BV-QT-DS-CHU nay bỏ chủ quán trong `coMaThem` (mọi chỗ dùng — danh sách, cổng duyệt, hộp, chuông; Q4 bắt đầu tiên).
  Thêm sau soát vòng 3: VS-QT-BAT-KY-CAP (cổng cấp mã nhận quyền thêm bất kỳ → Q1) · VS-QT-BAT-KY-DUYET (`coMaThem` nhận quyền bất kỳ → Q10b) — người "chưa
  được trao" trong bài nay giữ MỌI quyền thêm khác.
  Thêm sau soát vòng 2: BV-NUT-BO-HOP (nút gọi thẳng `xinThem()`, đi vòng qua hộp → Q13) · VS-QT-LAM-CUA (gỡ riêng lớp cửa của cổng làm thẳng → Q11c: PIN sai ra 400).
- Lần chạy đủ bộ đột biến (`python3 viec/OTP-QUAY-2/dot_bien.py`): trên `9f30c80` 87 ca / 72 BẮT 72; sau vòng sửa 1 (`8702b73`) 90 ca / 75 BẮT 75; lần cuối, code + bài
  như HEAD `ef99d65` (sau vòng sửa 2) 91 ca / 77 BẮT 77; lần cuối, code + bài như HEAD `a543c1c` (sau vòng sửa 4; chạy RIÊNG — một lần chạy song song với cổng
  sập đối chứng vì `Cannot find module 'express'` trong bản sao, công cụ từ chối chạy đột biến, không tính):
```
ĐỐI CHỨNG thu_OTPQUAY2.js (bản chưa đột biến): XANH · 91 đạt · 0 hỏng
TỔNG 79 đột biến · BẮT 79 · SỐNG 0 · HỎNG 0 · LẠC 0
```

### Soát độc lập phần đổi 25.12 — vòng 1 (/ra-soat, agent general-purpose, `cc382f2..9f30c80`; báo cáo chép nguyên văn)
Tóm tắt: mình đã soát phần đổi `cc382f2..HEAD` (10 commit, tới `9f30c80`). Phần code về tiền và bảo mật chặt: mình không tìm ra đường nào để người không có quyền cấp mã cho số cũ hay duyệt `vuot_cap_ma`. Bài thử 87/87 xanh, 15 đột biến chạy lại đều BẮT, dist khớp src. Còn lại là lỗi NHẸ ở hồ sơ, bằng chứng và độ phủ bài thử: một Phát hiện ghi sai (phiếu mục 2), bằng chứng đỏ chưa commit, vài chỗ kế hoạch lệch với bài thử. Nên mình ghi KHÔNG ĐẠT, nhưng lỗi nào cũng sửa được ngay trong phiếu theo LUAT §6.5.

```
KHÔNG ĐẠT  (toàn lỗi NHẸ — không có lỗi tiền / điểm / ví / bảo mật / ngoài Phạm vi)

LỖI TÌM ĐƯỢC:
1. viec/OTP-QUAY-2/trang_thai.md:412 (chưa commit) + ke_hoach.md:220 — ghi "QUYEN-THEM-2 (HopGuiDuyet, chonNguoiDuyet.jsx) ĐÃ có trên nhánh
   (từ main) → không có gì để chat ghép". Sai: lệnh `git log --all --grep=QUYEN-THEM-2` không ra commit nào. HopGuiDuyet do QUYEN-THEM-1
   làm (fb7e732, 3112368). Phiếu mục 2 bắt "QUYEN-THEM-2 chưa gộp → ghi Phát hiện để chat ghép". Mục "Việc song song" của phiếu cũng ghi
   QUYEN-THEM-2 sửa server/viec/ (loại chọn người duyệt), tức đúng chỗ việc này sửa: LOAI_CHON (tinh.js:37) và nguoiDuyetChon
   (duLieu.js:43-50). Lúc gộp có nguy cơ xung đột về nghĩa (LUAT §9.3) mà Phát hiện lại bảo chat là không có gì. — K1 — NHẸ
2. viec/OTP-QUAY-2/bang_chung_do.txt + trang_thai.md — bằng chứng ĐỎ của nhóm [Q], C1b, QUYENTHEM1 A6/G8 (trên cc382f2 và gốc c63ab5a),
   dòng SỐ CA 87/147 và mục "## Đổi 25.12" CHỈ nằm ở cây làm việc (`git status`: M hai file). Ở HEAD 9f30c80, bang_chung_do.txt
   vẫn là bản b41df61 (73 ca, không có Q). trang_thai.md:24 (đã commit) trỏ tới mục "## Đổi 25.12" không có ở HEAD. Phải commit
   trước khi push / báo xong. — K7 — NHẸ
3. ke_hoach.md:250 — Q10 hứa "của quản lý chưa trao: không thấy", nhưng ca Q10 thật (thu_OTPQUAY2.js:440-441) chỉ kiểm phía qlA thấy;
   không có ca nào đọc hộp / chuông của qlK. Kế hoạch và bài thử lệch nhau. — K3 — NHẸ
4. ke_hoach.md:257-258 — tên và ca đích của đột biến lệch với dot_bien.py: kế hoạch ghi BV-QT-CHON-CHU (→ Q4/Q9), script là BV-QT-DS-CHU (→ Q4);
   kế hoạch ghi BV-QT-HOP → Q10, script → Q8. — K4 (đổi tên mà không grep hồ sơ) — NHẸ
5. ke_hoach.md:215 và quyenThem.js:32 — tên quyền trong kế hoạch ("Cấp mã đăng nhập App …; duyệt cấp thêm khi quá giới hạn ngày") khác chữ trong code.
   Chữ trong code còn ghi "khi NHÂN VIÊN quá giới hạn ngày", trong khi quản lý cũng xin cấp thêm được (Đ5, ca Q11). Chữ này lên màn ★ Quyền thêm
   (ảnh 6_quyen_them) và /auth/me. — K1 — NHẸ
6. cong_cu/thu_OTPQUAY2.js:331→508 — cả nhóm [Q] chạy trong lúc trần người cấp = 1 (đặt cho nhóm C, đến dòng 508 mới trả về). Vì vậy Q3 trên
   cc382f2 đỏ vì 429 QUA_GIOI_HAN_CAP_MA (bang_chung_do: "Q3 … — HTTP 429"), không phải vì thiếu cổng quyền. Bằng chứng đỏ của Q3 không chứng
   minh đúng câu kết luận của ca. Q2 xanh chỉ nhờ qlA chưa cấp mã nào trước đó, nên các ca phụ thuộc thứ tự chạy, dễ vỡ. — K3 — NHẸ
7. client/src/components/MaDangNhapApp.jsx:78,109 — chỗ nối MaDangNhapApp → HopGuiDuyet và việc gửi `nguoi_duyet: nguoiDuyet` không có bài thử nào
   trong npm test khoá (grep cong_cu: chỉ thu_KHQUAY2 / BAO1a / GIAODIEN2 đọc file này, không kiểm HopGuiDuyet / nguoi_duyet). Bỏ tham số
   này thì mọi yêu cầu lặng lẽ về chủ quán (Q9 vẫn xanh), chỉ chup.js (chụp tay, không nằm trong npm test) bắt được. Lỗi rơi về phía an toàn. — K3 — NHẸ
8. server/utils/capMaQuay.js:74-78 — `const QUYEN_CAP_MA` đặt giữa khối JSDoc "POST /api/pos/kh/cap-ma …" và `async function capMaCoKiem`,
   nên JSDoc giờ gắn vào hằng chứ không gắn vào hàm. Thêm nữa: cổng bảo mật của cửa cấp mã lấy mã quyền từ một trường cấu hình Cần duyệt
   (`tinh.LOAI.vuot_cap_ma.quyenThem`). Gỡ trường đó thì cổng âm thầm thành "chỉ chủ quán" (vẫn đóng, nhưng khó đoán). Đơn giản hơn: đặt
   hằng có tên trong quyenThem.js, rồi cả tinh.js lẫn capMaQuay.js dùng hằng đó. — Đơn giản / K7 — NHẸ

NGHI NGỜ:
- duLieu.js:53 `coMaThem` và quyenThem.js:42 `duocLam` là HAI vị từ. Hôm nay hai hàm cho cùng kết quả (cả hai dựa trên docQuyenThem; docQuyenThem trả rỗng với
  vai khác manager và lọc theo MA_HOP_LE), nhưng ke_hoach §14.1 lại ghi "Một vị từ". Gọi `duocLam({ role, quyen_them: docQuyenThem(dong) }, ma)` sẽ đúng là một chỗ (K4: hai biểu thức sẽ lệch nhau theo thời gian).
- Đường làm thẳng POST /viec/yeu-cau {loai:'vuot_cap_ma', pin_duyet} của quản lý được trao: code chặn (duong.js:117 so cachLamLoai, duLieu.js:296 trả 'xin'
  ≠ 'mat_khau' → 403). Không có ca gọi thẳng đường này. Nó chỉ được khoá gián tiếp qua Q11 + VS-QT-TU-LAM (gỡ dòng 296 thì mở đường tự cấp lượt vượt
  cho mình và Q11 đỏ 409). Mình thấy vậy là đủ, nhưng một ca 403 trực tiếp sẽ khớp đúng câu "người được trao không tự duyệt cho mình".
- CaiDatViec.jsx:93 ẩn ô "để biết" với mọi loại có khoaAiDuyet. Nay vuot_cap_ma để quản lý duyệt, nên chủ quán không bật được "báo để biết"
  cho loại này. Phát hiện b chỉ nói chuyện nhãn "Quản lý hoặc chủ quán". Chú thích CaiDatViec.jsx:7 ("khoaAiDuyet (Kim Cương — chỉ chủ quán)") cũng đã cũ.
  File nằm NGOÀI Phạm vi, nên chỉ ghi Phát hiện.
- Ảnh 2b_chon_nguoi_390.png chụp ô chọn đang đóng, chỉ thấy "Owner (chủ quán)". Ảnh không cho chủ quán thấy danh sách có Hùng / không có Tuấn
  (phép này chỉ nằm trong chup.js). Nên thêm một dòng chú thích dưới ảnh hoặc chụp danh sách dạng chữ.
- hop() (duLieu.js:452-456): danh sách "đã xử lý hôm nay" cho MỌI quản lý thấy thẻ vuot_cap_ma kèm SĐT (chỉ hoan_tien lọc CHON). Lỗi này có từ trước, không do phần đổi.

NGHIỆM THU:    4/5 mục có bằng chứng · mục thiếu: mục 2 (phần "ghi Phát hiện để chat ghép" — Phát hiện c ghi sai, lỗi 1)
  1. Quyền "Cấp mã App"; người có quyền cấp số cũ có PIN; số mới nhân viên cấp như cũ — quyenThem.js:32, capMaQuay.js:87-95; ca Q0, Q1, Q2, Q3, A1/A2; BV-QT-CAP,
     VS-QT-MA BẮT (mình chạy lại). Ghi chú: phiếu ghi "trong Cài đặt › Ai được làm gì", code đặt ở Cài đặt › Tài khoản nhân viên › Sửa quản lý › ★ Quyền thêm
     (Settings.jsx:94-125, cùng khuôn QUYEN-THEM-1 như phiếu yêu cầu). Có thể coi là đạt, nên nói rõ với chủ quán. — CÓ
  2. Quá trần → chọn đích danh; danh sách = người có quyền + chủ quán đứng đầu; dùng lại HopGuiDuyet — tinh.js:37, duLieu.js:43-50 (ORDER BY role='owner' DESC),
     MaDangNhapApp.jsx:106-109; ca Q4, Q5, Q9; BV-QT-DS, BV-QT-DS-CHU, BV-QT-CHON BẮT. Phần "QUYEN-THEM-2 chưa gộp → ghi Phát hiện để chat ghép": THIẾU / SAI (lỗi 1). — THIẾU MỘT PHẦN
  3. Người được chọn thấy ở Cần duyệt, duyệt bằng PIN của họ; chủ quán duyệt mọi yêu cầu — duLieu.js:285 (kiemDuyet), :442 (hop), :478 (tomTat), vị từ CHON :29;
     ca Q10, Q6, Q7, Q7b, Q8; BV-QT-DUYET, BV-QT-HOP, BV-QT-CHUONG, VS-QT-DOC-CU, BV-VUOT-KHOA-CHU BẮT. — CÓ
  4. Ca thử: không quyền gọi thẳng API → 403 (Q1); có quyền → ra mã (Q2); xin người không quyền → 400 (Q5); mỗi vế một đột biến (11 đột biến mới + 4 đột biến cũ
     đổi neo — mình chạy 15/15 BẮT, đối chứng 87 xanh); K5 luồng cũ (A/B/C/E/F/G xanh; QUYENTHEM1 147/147; CANDUYET2 90/90 — mình chạy lại). Bằng chứng đỏ
     chưa commit (lỗi 2). — CÓ (kèm lỗi 2)
  5. Chụp lại ảnh 390 + 1024: ★ Quyền thêm (6_quyen_them_*), hộp có ô chọn người (2b_chon_nguoi_*), Cần duyệt của người được chọn (5_can_duyet_*) — đủ file. — CÓ

CHI TIẾT TÁM MỤC SOÁT:
 1 K3: thu_OTPQUAY2 nhóm Q kiểm HÀNH VI qua HTTP thật (mã lỗi, có / không có mã, dòng chặn, nguoi_duyet_chon, duoc_duyet), không kiểm marker → marker suông không làm
   bài xanh được. Trên cc382f2: 12 ca đỏ (75 đạt · 12 hỏng, bản chưa commit). Q2 và Q11 xanh trên gốc là đúng: đó là ca K5 "phải KHÔNG bị chặn". Mỗi vế chặn có đột
   biến riêng. Ba đột biến (BV-QT-HOP, BV-QT-CHUONG, BV-QT-DUYET) cùng bắt ở Q8 vì Q8 gom ba điều kiện vào một ca; vẫn bắt được từng cái. Mình chạy lại
   `python3 viec/OTP-QUAY-2/dot_bien.py` cho 15 đột biến (BV-QT-*, VS-QT-*, BV-SO-MOI-LONG-FORM, BV-VUOT-KHOA-CHU, BV-QUYEN, VS-QUYEN-VAI,
   VS-VUOT-MO-QUYEN): BẮT 15 · SỐNG 0 · LẠC 0. Lỗ hổng bài thử: lỗi 3, 6, 7.
 2 K4: grep "duocDuyetLoai|coQuyenLoai|cachLamLoai|nguoiDuyetChon|tinh.duocDuyet|LOAI_CHON|kiemDuyet" server → các chỗ quyết "ai duyệt": nguoiDuyetChon
   (:43; gọi từ chonNguoiDuyet :62, duong.js:144, kho/lamLai.js:71, hoan/duLieu.js:59), kiemDuyet (:265; gọi lại trong chot :310, duyet :318, tuChoi :396,
   duong.js:152), hop :442, tomTat :478, cachLamLoai :296 (duong.js:117, xinViec :231, tomTat :473). phieuKhoCho :424 (phiếu kho) không liên quan.
   Không chỗ nào sót. `UPDATE pos_yeu_cau SET` ngoài viec/: chỉ có xoaTaiKhoan.js:257 (từ chối hàng loạt). Không đường duyệt thứ hai.
   "Ai cấp mã số cũ": chỉ một cửa (routes/kh/quay.js:25 → capMaCoKiem). maKhach.capMaQuay (chèn không kiểm) chỉ được gọi từ capMaQuay.js:106 (nhánh chủ quán).
   Form lồng form: giao file có <HoiPin|<HopGuiDuyet với file có <form → GiftCardKhach, TangKhach, ViKhach (hộp nằm ngoài form), GiaoViec / DiscountCodes /
   Login (không chứa hộp), Customers.jsx (form duy nhất 539-643 là form Thêm khách; MaDangNhapApp :461 không nằm trong form). 1 chỗ lồng (MaAppSoMoi) — đã vá, khoá bằng Q12.
 3 K5: nhân viên cấp số mới — A1/A2 xanh. Chủ quán cấp số cũ — duocLam owner + PIN chủ quán. Quản lý được trao — Q2. Yêu cầu chờ có nguoi_duyet_chon NULL —
   không còn tạo ra được: xinViec :238 luôn chonNguoiDuyet; loại này mới, chưa lên main nên production không có dòng cũ (đúng Phát hiện e). Theo code:
   chủ quán và người có quyền duyệt được, người không quyền nhận 403. Loại Cần duyệt khác: coMaThem/nguoiCoMaThem trả true khi loại không có quyenThem → kết quả như cũ
   (QUYENTHEM1 147/147, CANDUYET2 90/90 mình chạy lại). Huỷ đơn / hoàn tiền / làm lại / tặng tay đi đường riêng, không đổi. Cài đặt việc: client chỉ gửi dòng đã
   đổi (CaiDatViec.jsx:41), gopCaiDat :51 ép khoá, dòng CSDL cũ 'chu' bị đè thành 'ql' → không chặn oan. App khách: /api/kh không đổi. Không thấy luồng nào bị chặn oan.
 4 K1: lỗi 1, 3, 4, 5; chú thích ở capMaQuay.js:74-78 (lỗi 8). Các chú thích mới còn lại khớp code đã đọc.
 5 Bảo mật: gọi thẳng API → capMaQuay.js:87 kiểm duocLam TRƯỚC PIN và trần. Quyền đọc lại MỖI lần gọi (auth.js:55-56 docQuyenThem). Đổi vai → docQuyenThem
   trả rỗng; tài khoản tắt → auth chặn, nguoiDuyetChon lọc is_active=1. Tự chọn mình → username <> ? (:46) → 400. Chọn người không có quyền → coMaThem → 400.
   Người được chọn rồi bị thu quyền → kiemDuyet :285 → 403. Làm thẳng kèm pin_duyet → 403 (duong.js:117). Chủ quán xin → 409 TU_LAM_DUOC. Chỉ chủ quán trao
   được quyền (users.js:352 chiChu, CHI_TRAO_QUAN_LY). Không tìm ra lỗ.
 6 P1: dựng lại client vào scratchpad → index-XQg4ppYE.js + index-BG51JpTU.css, TRÙNG với client/dist/assets → khớp.
 8 Đơn giản: lỗi 8, NGHI NGỜ 1. Phần đổi gọn, dùng lại HopGuiDuyet / chonNguoiDuyet / CHON có sẵn, không lan ra ngoài phiếu.

CHƯA SOÁT ĐƯỢC: không chạy `npm test --day-du`, `node tu_chay/cong.js chay`, `bash ban_mau_pos/chay_thu.sh` hay đủ bộ 72 đột biến (chỉ 15 đột biến liên quan
  phần đổi). Không chạy chup.js / Chromium (không kiểm được bấm thật trên màn: Gửi yêu cầu, gõ PIN ra mã). Không thấy được nhánh QUYEN-THEM-2 (không có
  trong kho local) để so xung đột thật. trang_thai.md / bang_chung_do.txt đang được phiên chính sửa dở (chưa commit) — mình soát theo bản đang có trên đĩa lúc đọc.

BÀI HỌC:
- KHOÁ: bằng chứng đỏ phải nằm trong commit trước khi gọi soát hoặc báo xong (cổng: `git status --porcelain viec/<MÃ>/bang_chung_do.txt` phải rỗng).
- NGUYÊN TẮC (K1): phiếu ghi "thành phần X của việc Y" thì `git log --grep=Y -- <file X>` trước khi viết "Y đã có trên nhánh". Gán nhầm việc làm mất Phát hiện mà chat cần để xếp thứ tự gộp.
- NGUYÊN TẮC (K3): ca "phải ĐỎ" trên gốc phải đỏ ĐÚNG vì lý do của ca. Ca chặn chạy chung khối với trần tạm thì phải đưa trần về mức thường trong khối đó
  (Q3 đỏ vì 429 chứ không phải vì thiếu cổng).
- NGUYÊN TẮC (K3): phép kiểm màn thật nằm ngoài npm test (chup.js) chưa tính là khoá. Chỗ nối màn ↔ máy chủ (gửi tham số nào) cần một phép tĩnh trong bài thử.
```

#### Vòng sửa 1 phần đổi 25.12 (toàn lỗi NHẸ — sửa ngay trong phiếu; bài `7376f94` trước, code `c9168d3` sau)
| Lỗi soát | Đã làm |
|---|---|
| 1 Phát hiện c sai việc | Sửa Phát hiện 25.12-c (QUYEN-THEM-2 CHƯA gộp, cùng sửa `server/viec/` — chat xếp thứ tự gộp) + `ke_hoach.md` Đ6 |
| 2 bằng chứng chưa commit | Đã commit ở `5ea2041` (trang_thai + bằng chứng), bằng chứng sinh lại sau vòng sửa và commit cùng trang_thai — `git status` sạch trước khi gọi soát vòng 2 |
| 3 Q10 lệch kế hoạch | Ca mới **Q10b**: yêu cầu chưa chọn người — qlK thẻ không duyệt được, chuông không đếm, duyệt 403; qlA duyệt được. Kế hoạch 14.3 ghi đúng ca |
| 4 tên đột biến lệch | `ke_hoach.md` 14.4 sửa theo `dot_bien.py` (BV-QT-DS-CHU → Q4, BV-QT-HOP → Q8) + liệt kê đột biến thêm |
| 5 chữ tên quyền | Kế hoạch Đ1 chép đúng chữ trong code; giữ chữ code ("nhân viên" = mọi tài khoản quầy — cùng nghĩa mục "Tài khoản nhân viên" chứa cả quản lý) — không đổi chữ nên không chụp lại ảnh 6 |
| 6 Q3 đỏ sai lý do | Q1–Q3 chạy với trần thường (999), trần 1 đặt lại trước Q4. Trên `cc382f2` Q3 nay đỏ vì `HTTP 200` (thiếu cổng quyền), không còn 429 |
| 7 chỗ nối màn ↔ máy chủ | Ca **Q13** (đọc nguồn `MaDangNhapApp.jsx`: `HopGuiDuyet loai="vuot_cap_ma" gui={xinThem}` + `guiXin('vuot_cap_ma', { sdt, nguoi_duyet: <người chọn> })`) + đột biến BV-XIN-KHONG-CHON |
| 8 hằng giữa JSDoc / cổng lấy mã từ cấu hình Cần duyệt | Hằng `QT_CAP_MA_APP` đặt MỘT chỗ ở `utils/quyenThem.js` (cửa cấp mã + danh sách quyền dùng hằng); `tinh.js` (file thuần, không nạp CSDL) viết chuỗi, **Q0** so bằng hằng = mã = `quyenThem` của loại + đột biến VS-QT-LOAI-MA; JSDoc về lại đúng hàm |
| Nghi ngờ 1 hai vị từ | `duocLamDong(dòng, mã)` trong `quyenThem.js` = `duocLam` trên dòng `pos_users`; `coMaThem` gọi nó — một vị từ |
| Nghi ngờ 2 làm thẳng | Ca **Q11b** (quản lý được trao gửi kèm PIN duyệt → 403 `KHONG_CO_QUYEN`, 0 dòng duyệt) + đột biến VS-QT-LAM-THANG. Lần chạy đầu gỡ RIÊNG cổng ở cửa → SỐNG: xinViec kiểm lại trong giao dịch (hai lớp, đúng thiết kế) → đột biến gỡ cả hai lớp → BẮT (Q11b: HTTP 200 · 1 dòng duyệt) |
| Nghi ngờ 3 Cài đặt việc | Thêm vào Phát hiện 25.12-b (ngoài Phạm vi) |
| Nghi ngờ 4 ảnh 2b | Thêm chú thích dưới bảng ảnh |
| Nghi ngờ 5 "đã xử lý hôm nay" | Phát hiện 25.12-f (có từ trước, không do phần đổi) |
Thêm (không do soát): `npm test --day-du` đỏ `thu_KHQUAY2` A2 vì chú thích mới ở `MaAppSoMoi.jsx` có chữ "/customers?" (phép cấm chữ "customers" trong ô) — truy nguyên: chú thích,
không phải code; sửa chú thích (K8: không đụng bài), `thu_KHQUAY2` 55/0.

### Soát độc lập phần đổi 25.12 — vòng 2 (/ra-soat, agent general-purpose, `9f30c80..3e1e8ad`; báo cáo chép nguyên văn)
Tóm tắt: mình đã soát vòng 2 phần sửa `9f30c80..HEAD` (3 commit, tới `3e1e8ad`, cây sạch). Cả 8 lỗi và 5 nghi ngờ của vòng 1 đều đã được xử lý, và phần sửa không làm hỏng chỗ nào về tiền hay bảo mật. Mình chạy lại đủ bộ đột biến: đối chứng 90 đạt, 75/75 BẮT. Nhưng mình tự cài thêm 3 đột biến thử thì cả 3 SỐNG. Một trong số đó cho thấy lỗi 7 mới được bịt một nửa. Thêm nữa, hồ sơ còn ghi số đột biến cũ. Vì vậy mình ghi KHÔNG ĐẠT, nhưng mọi lỗi đều NHẸ và sửa được ngay trong phiếu.

```
KHÔNG ĐẠT  (toàn lỗi NHẸ — không có lỗi tiền / điểm / ví / bảo mật / ngoài Phạm vi)

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_OTPQUAY2.js:518-525 (Q13) + client/src/components/MaDangNhapApp.jsx:106 — lỗi 7 vòng 1 mới sửa NỬA VỜI. Q13 chỉ đọc nguồn
   để thấy hai chuỗi: `<HopGuiDuyet loai="vuot_cap_ma" … gui={xinThem}` và `xinThem` gửi `nguoi_duyet`. Nó không khoá việc nút "Xin cấp thêm"
   có mở hộp hay không. Mình cài đột biến thử R2-NUT-BO-HOP: đổi `onClick={() => setChonNguoi(true)}` (dòng 106) thành `onClick={() => xinThem()}`.
   Kết quả SỐNG (bài xanh trọn 90/90). Với đột biến này mọi yêu cầu lại lặng lẽ về chủ quán (nguoi_duyet undefined → ds[0], duLieu.js:65),
   đúng cái hỏng mà lỗi 7 nêu. Gợi ý: Q13 khoá thêm `onClick={() => setChonNguoi(true)}` + `{chonNguoi && <HopGuiDuyet`; hoặc đếm số lần gọi:
   `xinThem` chỉ xuất hiện ở định nghĩa + prop `gui`, và `guiXin('vuot_cap_ma'` đúng 1 lần.
   Thêm một đột biến cho nhánh này. — K3 / K4 — NHẸ (lỗi rơi về phía an toàn)
2. viec/OTP-QUAY-2/trang_thai.md:458-461 — vẫn ghi "Lần chạy đủ bộ đột biến sau phần đổi (code như HEAD 9f30c80): ĐỐI CHỨNG 87 · TỔNG 72 · BẮT 72".
   Sau vòng sửa 1 bộ đột biến đã là 75 (`dot_bien.py --liet-ke | wc -l` = 75) và bài đã là 90 ca, nhưng trang_thai không có lần chạy đủ nào trên code mới.
   Mình đã chạy `python3 viec/OTP-QUAY-2/dot_bien.py` trên HEAD 3e1e8ad, ra: `ĐỐI CHỨNG … XANH · 90 đạt · 0 hỏng` /
   `TỔNG 75 đột biến · BẮT 75 · SỐNG 0 · HỎNG 0 · LẠC 0`. Cần ghi lại số này. KHUON_LOI bổ sung 11.11 ghi: "Sau mỗi vòng sửa cập nhật lại MỌI số". — K1 — NHẸ
3. server/viec/duong.js:117 + server/viec/duLieu.js:232 — cổng làm thẳng có hai lớp, và từng lớp gỡ RIÊNG đều không bị bắt. Mình cài thử:
   R2-CHI-CUA (chỉ gỡ lớp cửa) SỐNG; R2-CHI-TRONG (chỉ gỡ lớp trong xinViec) SỐNG. VS-QT-LAM-THANG gỡ cả hai lớp cùng lúc nên BẮT
   (chạy lại: "Q11b … HTTP 200 · 1 dòng"). Vậy lời trong bảng vòng sửa là đúng: gỡ riêng lớp cửa thì lớp trong vẫn chặn. Nhưng không lớp nào có
   đột biến riêng, trái với dòng VI-ME-1 trong KHUON_LOI ("Chặn ở máy chủ phải có đột biến cho TỪNG vế kiểm").
   Tính chất "quyền trước PIN, không tốn lượt gõ" (chú thích duong.js:117) của loại vuot_cap_ma chưa bài nào khoá. Khi lớp cửa bị gỡ, PIN sai sẽ ra
   400 PIN_DUYET_SAI và tốn lượt (duong.js:121 xacNhan chạy trước xinViec). Gợi ý: Q11b-bis gửi PIN SAI, mong 403 KHONG_CO_QUYEN (không phải 400 PIN_DUYET_SAI)
   để khoá lớp cửa. Lớp trong là code chung có từ trước, chỉ cần ghi Phát hiện. Kèm một chi tiết có từ trước, NGOÀI nhánh này: neo `cach !== 'mat_khau'`
   của viec/CAN-DUYET-2/dot_bien.py:41,44 không còn khớp từ 55bae8a (grep -c trong duLieu.js = 0), nên đột biến lớp trong của CAN-DUYET-2 đã HỎNG. — K3 — NHẸ

NGHI NGỜ:
- Phiếu mục 1 và mục 5 ghi "Cài đặt › Ai được làm gì". Đó là một màn có thật (Settings.jsx:135 `permissions: 'Ai được làm gì'`, :1085 — bảng tick theo vai),
  và màn đó KHÔNG có dòng "Cấp mã App". Code đặt quyền ở Tài khoản nhân viên › Sửa quản lý › ★ Quyền thêm (Settings.jsx:91-125), đúng như phiếu cũng ghi
  "cùng khuôn QUYEN-THEM-1". Vòng 1 đã ghi chú "nên nói rõ với chủ quán", nhưng bảng vòng sửa 1 bỏ qua; mục "Cách hiểu đã chọn" (trang_thai:400-405) không
  có dòng nào nói chỗ đặt lệch chữ phiếu. Ảnh và các bước thử tay có ghi đúng đường vào ★, nên chủ quán vẫn tìm được. Nên thêm một dòng "Cách hiểu".
- Regex Q13 (thu_OTPQUAY2.js:522) dễ đỏ oan khi định dạng lại code (K2). Nó bắt buộc đúng dạng `const xinThem = async (x) => {`, và không được có `}` nào
  giữa `{` và `guiXin`.
- BV-QT-DS-CHU (dot_bien.py:120) tên là "bỏ chủ quán khỏi danh sách", nhưng nay đột biến bỏ chủ quán khỏi `coMaThem` ở MỌI chỗ (danh sách, cổng duyệt, hộp,
  chuông). Q4 vẫn bắt đầu tiên. Vế chủ quán thật nay nằm ở `duocLam` (quyenThem.js:49), dùng chung với QUYEN-THEM-1. Không sai, chỉ là tên rộng hơn.
- "Kết quả chạy" (trang_thai:100-106), "Cổng" và "Báo cáo 7 mục" vẫn là số 24.12 (73 ca, 61 đột biến, HEAD 527d9c2). "Bước đang làm" (trang_thai:25) đã ghi
  "Còn: soát · cổng · báo cáo", nên đây chỉ là nhắc phải cập nhật trước khi báo xong.

ĐỐI CHIẾU VÒNG 1 (file:dòng đã đọc lượt này):
 L1 Phát hiện c: ĐÚNG. trang_thai:414-418 và ke_hoach:220 đã sửa. Mình kiểm lại: `git log --all --grep=QUYEN-THEM-2` rỗng; fb7e732 và 3112368 là QUYEN-THEM-1.
 L2 bằng chứng: ĐÚNG. Đã nằm trong 3e1e8ad; `git status --short` rỗng (cả sau khi mình chạy bài).
 L3 Q10: ĐÚNG. Q10b (thu:482-496) đo đúng nhánh NULL, tức nhánh duy nhất mà qlK có thể thấy (vị từ CHON duLieu.js:29). ke_hoach:250-251 đã khớp.
 L4 tên đột biến: ĐÚNG (ke_hoach:259-263 khớp dot_bien.py:115-141).
 L5 chữ tên quyền: giữ chữ code, ghi lý do + Phát hiện g. Chấp nhận được.
 L6 trần Q1–Q3: ĐÚNG. thu:403 đặt 999, thu:422 trả về 1. C chạy ở trần 1 (thu:331); D cũng ở trần 1 (thu:422 → 544). Q2 không còn phụ thuộc thứ tự chạy.
    Mình dựng lại cây cc382f2 (git archive) + bài HEAD: `76 đạt · 14 hỏng`, Q3 "HTTP 200" (không còn 429), danh sách 14 ca TRÙNG bang_chung_do.
 L7 Q13 + BV-XIN-KHONG-CHON: đột biến BẮT, nhưng mới bịt nửa đường — xem LỖI 1.
 L8 hằng: ĐÚNG. QT_CAP_MA_APP ở quyenThem.js:18; dùng ở :35 và capMaQuay.js:18,85. JSDoc về lại đúng hàm (capMaQuay.js:74-78).
    tinh.js:32 vẫn viết chuỗi; lý do "file thuần" là đúng (tinh.js chỉ require ../hoan/tinh, dòng 5). Q0 so bằng ba giá trị; VS-QT-LOAI-MA BẮT.
 NN1 một vị từ: ĐÚNG. duocLamDong (quyenThem.js:51) = duocLam(role, docQuyenThem(dòng)), tương đương hẳn coMaThem cũ (docQuyenThem :41-42 trả rỗng
    với vai khác manager và lọc MA_HOP_LE; dòng null → []). coMaThem (duLieu.js:53) gọi nó. VS-QT-DOC-CU BẮT.
 NN2: Q11b + VS-QT-LAM-THANG có, nhưng từng lớp chưa khoá riêng — xem LỖI 3.
 NN3, NN4, NN5: đã ghi vào Phát hiện b / chú thích ảnh / Phát hiện f.

BẰNG CHỨNG (mục 3): bang_chung_do.txt nằm trong commit 3e1e8ad và khớp lời trang_thai:449. Trên gốc: `16 đạt · 74 hỏng`. Trên cc382f2: `76 đạt · 14 hỏng`
(mình tái hiện được đúng). Q3 trên cc382f2: HTTP 200. SỐ CA: OTPQUAY2 90, QUYENTHEM1 147. Mình chạy lại: QUYENTHEM1 147/0, CANDUYET2 90/0, KHQUAY2 55/0.

NGHIỆM THU:    5/5 mục có bằng chứng · mục thiếu: không có. Kèm ghi chú: mục 2 phần nối màn → máy chủ mới khoá một nửa (LỖI 1); mục 1 và 5 đặt / chụp ở
               ★ Quyền thêm chứ không ở màn "Ai được làm gì" như chữ phiếu (NGHI NGỜ 1).
  1 Quyền "Cấp mã App": quyenThem.js:18,35; capMaQuay.js:85; ca Q0, Q1, Q2, Q3; BV-QT-CAP, VS-QT-MA, VS-QT-LOAI-MA BẮT.
  2 Quá trần chọn đích danh: tinh.js LOAI_CHON; duLieu.js:43-50,62-66; MaDangNhapApp.jsx:78,106,109; ca Q4, Q5, Q9, Q13; Phát hiện c đã đúng.
  3 Cần duyệt của người được chọn, chủ quán duyệt mọi yêu cầu: duLieu.js:285 (kiemDuyet), :442 (hop), :478 (tomTat); ca Q6, Q7, Q7b, Q8, Q10, Q10b.
  4 Ca thử: 403 (Q1), ra mã (Q2), 400 (Q5); đủ bộ 75/75 BẮT; K5: A, B, C, D, E, F, G xanh, QUYENTHEM1 147, CANDUYET2 90.
  5 Ảnh: anh/6_quyen_them_*, 2b_chon_nguoi_*, 5_can_duyet_* (390 + 1024), commit 9f30c80.

ĐƠN GIẢN (mục 5): phần sửa gọn — hằng một chỗ, duocLamDong một dòng, không thêm đường mới. Không thấy gì phức tạp thừa.

CHƯA SOÁT ĐƯỢC: không chạy `npm test --day-du`, `node tu_chay/cong.js chay`, `ban_mau_pos/chay_thu.sh`, chup.js / Chromium. Không dựng lại client/dist:
  từ 9f30c80 tới HEAD, client/src chỉ đổi MỘT dòng chú thích (MaAppSoMoi.jsx:5). Theo lý thuyết bản đóng gói (đã thu gọn) không đổi, nhưng mình CHƯA đo băm.
  Không thấy được nhánh QUYEN-THEM-2 để so xung đột thật.
  Mình đã chạy: đủ 75 đột biến; 10 đột biến đổi / mới chạy riêng; 3 đột biến thử của mình (bản sao tạm qua ban_sao của dot_bien.py, không đụng kho);
  bài HEAD trên cây cc382f2; QUYENTHEM1, CANDUYET2, KHQUAY2.

BÀI HỌC:
- NGUYÊN TẮC (K3): sửa lỗi "chỗ nối màn ↔ máy chủ" bằng phép đọc nguồn thì phải khoá MỌI đường tới lời gọi (nút → hộp → gửi), không chỉ dòng gửi.
  Thử bằng một đột biến đi vòng qua hộp (R2-NUT-BO-HOP).
- NGUYÊN TẮC (K3, VI-ME-1): cổng hai lớp không được khoá bằng một đột biến gỡ cả hai lớp. Mỗi lớp cần một ca phân biệt được nó (lớp cửa: PIN sai vẫn ra 403
  KHONG_CO_QUYEN, không tốn lượt); lớp nào là code chung có từ trước thì ghi Phát hiện.
- KHOÁ (đề xuất): cổng đối chiếu số "TỔNG n đột biến" ghi trong trang_thai với `dot_bien.py --liet-ke | wc -l` của HEAD.
```

#### Vòng sửa 2 phần đổi 25.12 (toàn lỗi NHẸ — commit `ef99d65`)
| Lỗi soát | Đã làm |
|---|---|
| 1 Q13 mới khoá nửa đường | Q13 khoá CẢ đường: nút "Xin cấp thêm" chỉ `setChonNguoi(true)`; `{chonNguoi && <HopGuiDuyet loai="vuot_cap_ma" gui={xinThem}`; `xinThem` xuất hiện đúng 2 lần (định nghĩa + `gui`), `guiXin(` đúng 1 lần; gửi `nguoi_duyet` = tham số. Regex nới khoảng trắng / không cấm `}` (nghi ngờ 2). Đột biến **BV-NUT-BO-HOP** (nút gọi thẳng `xinThem()`) → BẮT ở Q13 |
| 2 số đột biến cũ | Khối "lần chạy đủ bộ đột biến" ghi lại số chạy trên HEAD mới (dưới mục Bài thử + đột biến) |
| 3 cổng hai lớp | Ca **Q11c**: quản lý được trao làm thẳng với PIN duyệt SAI → 403 `KHONG_CO_QUYEN` (quyền trước PIN, không tốn lượt). Đột biến **VS-QT-LAM-CUA** (gỡ riêng lớp cửa) → BẮT ở Q11c (`HTTP 400 · PIN_DUYET_SAI`). Lớp trong (`xinViec`, code chung có từ trước) → Phát hiện 25.12-h; neo hỏng của `viec/CAN-DUYET-2/dot_bien.py` (ngoài nhánh) → cũng ghi ở h |
| Nghi ngờ 1 chỗ đặt quyền | Thêm dòng vào "Cách hiểu đã chọn" |
| Nghi ngờ 3 tên BV-QT-DS-CHU | Giữ tên; ghi đúng phạm vi trong mục Bài thử (bỏ chủ quán trong `coMaThem` — Q4 bắt đầu tiên) |
| Nghi ngờ 4 số 24.12 | Cập nhật "Kết quả chạy", "Cổng", "Báo cáo 7 mục" ở cuối lượt này |

### Soát độc lập phần đổi 25.12 — vòng 3, vòng cuối (/ra-soat, agent general-purpose, `cc382f2..abf9615`; báo cáo chép nguyên văn)
Tóm tắt: mình đã soát vòng 3, toàn phần đổi 25.12 (`cc382f2..abf9615`, cây sạch). Phần code về tiền và bảo mật đúng; mình không tìm ra đường nào để người không có quyền cấp mã cho số đã có tài khoản hay duyệt `vuot_cap_ma`. Mình chạy lại đủ 77 đột biến: 77/77 BẮT. Các số trong hồ sơ (91 ca · 77/14 · 16/75) mình tái hiện được đúng. Tuy vậy, mình tự cài 2 đột biến vào cổng quyền thì cả hai SỐNG (bài xanh 91/0). Lý do: người dùng thử "quản lý chưa được trao" (qlK) không có quyền thêm nào cả, nên bài thử không phân biệt được "có ĐÚNG quyền Cấp mã App" với "có BẤT KỲ quyền thêm nào". Code hiện tại vẫn đúng, chỉ thiếu khoá. Ngoài ra hồ sơ còn vài chỗ cũ. Cả 3 lỗi đều NHẸ, sửa được ngay trong phiếu (vòng sửa 4 theo LUAT §6.5).

```
KHÔNG ĐẠT  (toàn lỗi NHẸ — code đúng; không có lỗ tiền / điểm / ví / bảo mật / ngoài Phạm vi / file Cấm)

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_OTPQUAY2.js:101,106-108 (đồ thử: qlK là quản lý KHÔNG có quyền thêm nào; traoQ(..., false) ghi '' → qlA/qlB khi bị thu cũng rỗng)
   — Q1, Q3, Q8, Q10b không khoá vế "ĐÚNG mã qt_cap_ma_app". Mình cài 2 đột biến (bản sao qua ban_sao của dot_bien.py, không đụng kho):
     • R3-QT-BAT-KY-CAP: capMaQuay.js:85 `!duocLam(user, QT_CAP_MA_APP)` → `!(owner || (manager && (user.quyen_them||[]).length > 0))` → SỐNG (91 đạt · 0 hỏng)
     • R3-QT-BAT-KY-DUYET: duLieu.js:53 coMaThem → `owner || (manager && !!dong.quyen_them)` → SỐNG (91 đạt · 0 hỏng)
   Nếu một trong hai lỗi này lọt lên quầy thật, một quản lý được trao quyền khác (ví dụ "Gửi thông báo") sẽ cấp được mã cho số đã có tài khoản và duyệt được cấp thêm mã. Code
   hôm nay đúng: quyenThem.js:49 `duocLam` kiểm `includes(ma)`; duocLamDong :51. Bài cùng khuôn thu_QUYENTHEM1.js:7-8 dùng "quản lý có MỌI mã TRỪ mã này (403 — đúng một phép)",
   còn thu_OTPQUAY2 không chép khuôn đó. VS-QT-MA (dot_bien.py:116) chỉ thử chiều ngược lại (cổng đòi mã khác → qlA bị chặn).
   Gợi ý: trao cho qlK MỌI mã trong QUYEN_THEM trừ qt_cap_ma_app (traoQ false = các mã còn lại, không phải ''), rồi thêm 2 đột biến như trên, BẮT ở Q1 và ở Q8/Q10b.
   Nghiệm thu mục 4 ("mỗi vế một đột biến") vì vậy mới đủ một phần. — K3 (mỗi ca chặn chỉ vi phạm đúng một phép) — NHẸ (thiếu khoá, code không sai).
2. viec/OTP-QUAY-2/ke_hoach.md:238-263 — bảng 14.3 thiếu Q11c và Q12; dòng Q13 vẫn mô tả bản cũ ("HopGuiDuyet + gửi nguoi_duyet"). Mục 14.4 thiếu VS-QT-LAM-CUA và BV-NUT-BO-HOP.
   Đây cùng loại lỗi 4 của vòng 1 (kế hoạch lệch dot_bien.py), lặp lại sau vòng sửa 2. — K4 / K1 — NHẸ
3. viec/OTP-QUAY-2/trang_thai.md:100-106 ("Kết quả chạy": 73 ca, 61 đột biến), :795-803 ("Cổng" trên HEAD 527d9c2), :805-837 ("Báo cáo 7 mục": 73 ca, 61/61, ":815 loại vuot_cap_ma
   (chỉ chủ quán)", ":819 nút xin chủ quán", GIT 527d9c2) — vẫn là số / luật 24.12. Bảng vòng sửa 2 (:681) hứa "cập nhật ở cuối lượt này" mà chưa làm. "Bước đang làm" (:25)
   có ghi là còn phải làm, nên đây là việc dở chứ không phải ghi sai. Nhưng phải xong trước khi báo xong (KHUON_LOI bổ sung 11.11: "cập nhật lại MỌI số"). — K1 — NHẸ

NGHI NGỜ:
- Q13 (thu_OTPQUAY2.js:528-534) chỉ đọc nguồn nên còn đường vòng. Mình cài R3-XIN-XOA-NGUOI: thêm `nguoiDuyet = undefined;` vào đầu thân xinThem (MaDangNhapApp.jsx:78) → SỐNG 91/0.
  chup.js:180-194 bắt được trên màn thật: Hùng chỉ thấy thẻ khi nguoi_duyet_chon = Hùng (CHON duLieu.js:29). Nhưng chup.js không chạy trong npm test hay trên cổng. Đây là giới hạn
  của phép đọc nguồn; không cần sửa, chỉ nên ghi một câu rằng chup.js là lớp khoá thứ hai.
- Q13 regex `nut` (thu:530) đòi đúng `onClick={() => setChonNguoi(true)}>Xin cấp thêm<` liền nhau. Chỉ cần định dạng lại (dấu `>` xuống dòng) là ĐỎ OAN (K2, rơi về phía an toàn).
  Vòng sửa 2 đã nới khoảng trắng cho `gui` nhưng chưa nới cho `nut`.
- K5 vận hành: sau khi gộp, CHƯA quản lý nào có qt_cap_ma_app. Từ lúc đó tới khi chủ quán trao quyền, chỉ chủ quán cấp được mã cho số đã có tài khoản và duyệt được cấp thêm.
  Hôm nay ở production ai cũng cấp được (bản 24.12 chưa gộp). Đúng ý chủ quán, và bước thử tay 1 (trang_thai:756) có bật quyền. Nhưng hồ sơ chưa có dòng "việc phải làm ngay
  sau khi gộp" cho chủ quán / chat. Nên thêm một dòng.
- trang_thai.md:682-733 dán báo cáo soát bảo mật 25.12 bằng tiêu đề `##` (Dưới ngưỡng / Những đường đã lần theo / Chưa kiểm) mà không bọc khối mã. Các tiêu đề đó trông như mục
  cấp cao của chính trang_thai, nhất là "## Chưa kiểm" ở :726. Chỉ là trình bày.

ĐỐI CHIẾU VÒNG 2 (file:dòng đã đọc lượt này):
 L1 Q13: ĐÚNG. thu:530-533 khoá nút (MaDangNhapApp.jsx:106 chỉ setChonNguoi(true)), hộp (:109 `{chonNguoi && <HopGuiDuyet loai="vuot_cap_ma" … gui={xinThem}`),
    xinThem đúng 2 lần + guiXin( đúng 1 lần, gửi `nguoi_duyet: <tham số>` (:78). HopGuiDuyet.jsx:15-17 gọi gui(n) bằng người đã chọn. BV-NUT-BO-HOP BẮT ở Q13. Còn đường vòng: xem NGHI NGỜ 1.
 L2 số đột biến: ĐÚNG ở mục Đổi 25.12 (trang_thai:465-470). `dot_bien.py --liet-ke | wc -l` = 77. Mình chạy đủ: "ĐỐI CHỨNG … XANH · 91 đạt · 0 hỏng" /
    "TỔNG 77 đột biến · BẮT 77 · SỐNG 0 · HỎNG 0 · LẠC 0". Các khối 24.12 vẫn số cũ: LỖI 3.
 L3 Q11c + VS-QT-LAM-CUA: ĐÚNG. thu:518-522; cổng cửa ở duong.js:117-119 chạy trước kiemThan (:120) và xacNhan (:122). VS-QT-LAM-CUA BẮT ("HTTP 400 · PIN_DUYET_SAI").
    Mình thêm R3-CUA-SAU-PIN (dời cổng xuống sau xacNhan): BẮT ở Q11c. Câu hỏi "PIN sai có làm hỏng ca sau không": code chưa đột biến trả 403 trước xacNhan, nên bộ đếm của qlA
    không tăng. Ở bản gỡ riêng lớp cửa (R3-LAM-CUA-XEM-HET), mình in mọi dòng ✗: chỉ Q11c đỏ (90 đạt · 1 hỏng), nên một lần PIN sai được đếm cũng không lan sang ca nào.
    qlA không được dùng sau dòng 520 (grep). Không đỏ oan, không xanh oan.
 BV-NUT-BO-HOP / VS-QT-LAM-CUA trong dot_bien.py:142-147: neo khớp đúng 1 lần (không HỎNG); mẫu ✗ đúng ca.
 NN1 "Cách hiểu": ĐÚNG. trang_thai:405-406 ghi rõ chỗ bật quyền là ★ Quyền thêm, không phải "Ai được làm gì".
 Phát hiện h: ĐÚNG. trang_thai:429-432 (hai lớp; lớp trong là code chung; neo CAN-DUYET-2 hỏng, ngoài nhánh).

TOÀN PHẦN ĐỔI cc382f2..HEAD (mục 3) — không thấy lỗ tiền / bảo mật:
 - Cửa cấp mã: capMaQuay.js:85 duocLam(req.user, QT_CAP_MA_APP). req.user.quyen_them đọc lại mỗi lần gọi (auth.js:52-56). Chặn xong mới tới PIN (:91) và trần (:98+).
   Lượt vượt không mở chặn (LUOT_VUOT :58-59 không đổi).
 - Người duyệt: nguoiDuyetChon duLieu.js:43-50 (lọc coMaThem, bỏ cột quyen_them trước khi trả); kiemDuyet :278 (vai) → :285 (đích danh, đọc dòng mới có is_active);
   duyet/tuChoi/chot đều gọi lại kiemDuyet (:309, :317). Hộp :442 và chuông :478 có cùng vế.
 - Làm thẳng: cachLamLoai :296 trả 'xin' cho mọi quản lý. Cửa duong.js:117 chặn 403 trước PIN.
 - Cài đặt: gopCaiDat tinh.js:52 ép ai_duyet = khoaAiDuyet 'ql' (dòng CSDL cũ 'chu' cũng bị ép); kiemCaiDat :68 không cho đổi.
 - Đường song song dùng duocDuyet theo vai (kho/duong.js:302,332; giaoHang.js:452,484; phieuKhoCho :424) không chạm vuot_cap_ma.
 - K5: Q9 (không gửi nguoi_duyet → chủ quán), Q10b (yêu cầu chờ NULL), các loại khác (coMaThem trả true khi không có quyenThem — CANDUYET2 / QUYENTHEM1 xanh trong --day-du).

SỐ (mục 4) — khớp, mình tái hiện được:
 - HEAD: `node cong_cu/thu_OTPQUAY2.js` → 91 đạt · 0 hỏng.
 - cc382f2 (git archive + bài HEAD đè): 77 đạt · 14 hỏng. 14 dòng ✗ (C1b, Q0, Q1, Q3, Q4, Q5, Q10, Q6, Q7, Q8, Q9, Q10b, Q12, Q13) trùng bang_chung_do.txt.
 - gốc c63ab5a: 16 đạt · 75 hỏng (Q11c "HTTP 400 · YEU_CAU_KHONG_HOP_LE", Q13 đỏ — trùng bang_chung_do:64-65).
 - SỐ CA thu_OTPQUAY2 91 (bang_chung_do:153). Đột biến 77/77.
 - `node kiem_tra_truoc_khi_giao.js --day-du` trên HEAD: PASS 254 · FAIL 3 · CẢNH BÁO 2. "dist đã commit KHỚP với src hiện tại"; OTPQUAY2, QUYENTHEM1, CANDUYET2 xanh.
   3 FAIL là 3 bài cần lịch sử git, vì kho clone nông (thu_BH2 G1 "bad revision cbbb809", thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) — đúng như Phát hiện.
   (trang_thai 24.12 ghi CẢNH BÁO 3; nay là 2.)

NGHIỆM THU:    5/5 mục có bằng chứng · mục thiếu: mục 4 mới đủ một phần (vế "đúng mã quyền" chưa có đột biến BẮT — LỖI 1)
  1 Quyền "Cấp mã App": quyenThem.js:18,35; ảnh 6_quyen_them_390 (đã xem: dòng "Cấp mã App…" đang tick, kèm "PIN duyệt: đã đặt"); Q0, QUYENTHEM1 A6. Chỗ đặt ★ ≠ chữ phiếu
    "Ai được làm gì": đã ghi ở Cách hiểu (:405).
  2 Chọn đích danh: tinh.js LOAI_CHON; duLieu.js:43-66; MaDangNhapApp.jsx:78,106,109; Q4, Q5, Q9, Q13; ảnh 2b/2c; Phát hiện c (QUYEN-THEM-2 chưa gộp).
  3 Người được chọn duyệt bằng PIN của họ, chủ quán duyệt mọi yêu cầu: CHON duLieu.js:29, kiemDuyet :285; Q6, Q7, Q7b, Q8, Q10, Q10b; ảnh 5_can_duyet_390 (đã xem: thẻ "Cấp thêm
    1 mã… (người xin: nv_lan)" có Duyệt / Từ chối).
  4 Ca thử 403 (Q1) / ra mã (Q2) / 400 (Q5); 77/77 BẮT; K5 xanh. Thiếu khoá: LỖI 1.
  5 Ảnh 390 + 1024: anh/6_quyen_them_*, 2b_chon_nguoi_*, 5_can_duyet_* có trong commit 9f30c80.

CHƯA SOÁT ĐƯỢC: không chạy `node tu_chay/cong.js chay`, `bash ban_mau_pos/chay_thu.sh`, chup.js / Chromium (không chụp lại ảnh; chỉ xem 2 ảnh 390).
  Không thấy nhánh QUYEN-THEM-2 để so xung đột thật. Cổng trên kho đủ lịch sử chưa ai chạy (kho ở đây nông).
  Mình đã chạy: đủ 77 đột biến; 5 đột biến tự cài (R3-QT-BAT-KY-CAP SỐNG, R3-QT-BAT-KY-DUYET SỐNG, R3-XIN-XOA-NGUOI SỐNG, R3-CUA-SAU-PIN BẮT, R3-LAM-CUA-XEM-HET chỉ Q11c đỏ);
  bài HEAD trên cc382f2 và gốc; `--day-du` đủ. Script đột biến của mình nằm ở /tmp/claude-0/s/407594089454/scratchpad/r3/chay_r3.py (ngoài kho). Không sửa file nào trong kho,
  không commit; `git status --short` rỗng.

BÀI HỌC:
- NGUYÊN TẮC (K3): ca "người CHƯA được trao bị chặn" phải dùng người có MỌI quyền khác trừ quyền đang thử (khuôn thu_QUYENTHEM1 "đúng một phép"). Người không có quyền nào
  thì không phân biệt được "đúng mã" với "có mã bất kỳ". Thử bằng đột biến "cổng nhận mọi quyền thêm".
- KHOÁ (đề xuất): mỗi vòng sửa thêm ca / đột biến thì cổng đối chiếu tên ca + tên đột biến giữa ke_hoach (mục ca / đột biến) và bài / dot_bien.py. Lỗi lệch này đã lặp 2 vòng.
- Từ memory: không dùng gì (ảnh chụp memory rỗng). Không có điều mới cần lưu.
```

#### Vòng sửa 4 phần đổi 25.12 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ; chỉ đúng các lỗi vòng 3 nêu; commit `a543c1c`)
| Lỗi soát | Đã làm |
|---|---|
| 1 không khoá vế "ĐÚNG mã" | Người "chưa được trao" (qlK; qlA / qlB lúc bị thu) nay giữ MỌI quyền thêm khác (`traoQ(…, false)` = danh sách `QUYEN_THEM` trừ `qt_cap_ma_app` — khuôn `thu_QUYENTHEM1` "đúng một phép"). Đột biến **VS-QT-BAT-KY-CAP** (cổng cấp mã nhận quyền bất kỳ) → BẮT ở Q1; **VS-QT-BAT-KY-DUYET** (`coMaThem` nhận quyền bất kỳ) → BẮT ở Q10b. Bài vẫn 91/91 |
| 2 kế hoạch lệch bài / đột biến | `ke_hoach.md` 14.3 thêm Q11c, Q12, mô tả Q13 bản mới; 14.4 thêm VS-QT-LAM-CUA, BV-NUT-BO-HOP, VS-QT-BAT-KY-CAP, VS-QT-BAT-KY-DUYET |
| 3 số 24.12 ở cuối file | "Kết quả chạy", "Cổng", "Báo cáo 7 mục", "Bài học", "Bước đang làm" cập nhật theo lượt 25.12 |
| Nghi ngờ 1 Q13 đường vòng | Chú thích trong Q13: đổi thân `xinThem` phép đọc nguồn không thấy; lớp khoá thứ hai là `chup.js` (ngoài npm test) |
| Nghi ngờ 2 regex nút | Nới khoảng trắng quanh `=>`, `>` và chữ nút |
| Nghi ngờ 3 K5 vận hành | Thêm mục "Việc ngay sau khi gộp" (dưới bảng ảnh) |
| Nghi ngờ 4 tiêu đề `##` của báo cáo bảo mật dán vào | Bọc hai báo cáo bảo mật 25.12 trong khối mã (nội dung giữ nguyên văn) |

SOÁT LẦN CUỐI: chat soát thay

### Soát bảo mật phần đổi 25.12 (/soat-bao-mat — subagent general-purpose, chỉ đọc; báo cáo chép nguyên văn; lỗi trước lọc 2 · sau lọc 0)
````markdown
Soát xong: không có lỗ hổng nào đạt điểm ≥ 8. Phần đổi `cc382f2..HEAD` chỉ thu hẹp quyền cấp mã cho số đã có tài khoản. Nó cũng chuyển quyền duyệt "cấp thêm mã" từ "chỉ chủ quán" sang "chủ quán và quản lý được trao đích danh". Mình đã lần hết các đường duyệt, từ chối, làm thẳng, chuông và tin báo; đường nào cũng có lọc đích danh. Mình chỉ đọc code, không sửa file, không commit.

# Báo cáo soát bảo mật — nhánh `viec/OTP-QUAY-2`, phần `cc382f2..HEAD`

Không tìm thấy lỗ hổng nào có điểm tin cậy ≥ 8.

## Dưới ngưỡng (điểm < 8, không đưa vào báo cáo chính)

### D1: Hai quản lý cùng có quyền "Cấp mã App" duyệt chéo yêu cầu vượt trần của nhau — `server/viec/duLieu.js:285`, `server/viec/tinh.js:31`
* Mức: Thấp · Điểm tin cậy: 2/10
* Mô tả: Trước đây chỉ chủ quán duyệt loại `vuot_cap_ma`. Nay `khoaAiDuyet` là `'ql'` và có lọc đích danh `qt_cap_ma_app`. Vì vậy hai quản lý cùng được trao có thể duyệt cho nhau và vượt trần ngày.
* Vì sao không phải lỗ hổng: đây là đúng ý chủ quán (25.12), và chỉ chủ quán trao được quyền này (`server/routes/users.js:352`, gắn `chiChu`). Lượt vượt không mở chặn "số đã có tài khoản": bước kiểm quyền ở `capMaQuay.js:87` chạy trước bước kiểm trần ở `capMaQuay.js:98-101`. Người không có quyền dù có lượt vượt vẫn chỉ cấp được mã cho số MỚI. Người đã có quyền thì vốn tự cấp được bằng PIN của mình. Không có đường chiếm tài khoản khách.

### D2: Nhân viên bất kỳ xem được danh sách quản lý có quyền "Cấp mã App" — `server/viec/duong.js:142-145`
* Mức: Thấp · Điểm tin cậy: 1/10
* Mô tả: `GET /viec/nguoi-duyet?loai=vuot_cap_ma` trả về username, tên và vai của những người duyệt được.
* Vì sao không phải lỗ hổng: tính năng chọn đích danh cần danh sách này. Câu trả lời không có `quyen_them`, PIN hay băm (`duLieu.js:49` bỏ cột `quyen_them`, route chỉ lấy 3 trường). Các loại khác trong `LOAI_CHON` dùng cùng khuôn này từ trước.

## Những đường đã lần theo và kết luận (có file:dòng)

1. **Cửa cấp mã `POST /api/pos/kh/cap-ma`** (`server/routes/kh/quay.js:25-33`) gọi `capMaCoKiem` (`server/utils/capMaQuay.js:80-117`).
   - Chặn số đã có tài khoản: điều kiện đổi từ `!chu && role !== 'manager'` sang `!duocLam(user, QUYEN_CAP_MA)` (`capMaQuay.js:87`). Đây là thu hẹp: quản lý chưa được trao nay bị chặn, và có ghi dòng `quay_chan` (dòng 89-91).
   - `QUYEN_CAP_MA` = `'qt_cap_ma_app'`, lấy từ `tinh.LOAI.vuot_cap_ma.quyenThem` (`capMaQuay.js:78`, `tinh.js:31`). Mã này có trong `MA_HOP_LE` (`quyenThem.js:32,34`).
   - `duocLam` (`quyenThem.js:46`): chủ quán luôn được; quản lý chỉ khi được trao đúng mã. `req.user.quyen_them` đọc lại từ CSDL mỗi lần gọi (`middleware/auth.js:54-56`, qua `docQuyenThem`, chỉ áp cho vai manager — `quyenThem.js:40-41`). Đổi vai thì xoá cột này (`users.js:177`).
   - PIN vẫn bắt buộc với số cũ. Thiếu PIN trả 400 (`capMaQuay.js:93-96`). PIN được kiểm sau bước trần (dòng 102-105) qua `xacNhanNguoiDuyet`: chủ quán gõ PIN chủ quán, quản lý gõ PIN duyệt; cả hai có bộ đếm sai, khoá sau 5 lần / 15 phút (`xacNhanDuyet.js:10-13`, `quyenThem.js:55-63`).
   - Kết luận: không có đường nào cho người không có quyền cấp mã cho số đã có tài khoản.
2. **Ai được trao `qt_cap_ma_app`**: chỉ chủ quán, qua `PUT /users/:id/quyen-them` có `chiChu` (`users.js:352-376`); chỉ trao cho vai manager (dòng 359) và ghi nhật ký riêng (dòng 369). Không có đường tự trao.
3. **Duyệt hoặc từ chối `vuot_cap_ma`** (`viec/duong.js:150-175`, gắn `QUAN_LY`, đi qua `duLieu.kiemDuyet`):
   - `kiemDuyet` (`duLieu.js:265-287`) kiểm theo thứ tự: cấm tự duyệt (dòng 273) → điều kiện `CHON` theo người được chọn (dòng 275) → `duocDuyet` theo vai (dòng 278) → `nguoiCoMaThem` đọc dòng người dùng mới nhất, có `is_active = 1` (dòng 285; hàm ở dòng 55-56).
   - `duyet` gọi lại `kiemDuyet` trong giao dịch (dòng 318); câu chốt có điều kiện (dòng 307-311). `tuChoi` cũng đi qua `kiemDuyet` (dòng 396).
   - Quản lý chưa được trao nhận 403 ở cả Duyệt lẫn Từ chối, và bị chặn trước khi gõ PIN (`duong.js:152`).
4. **Làm thẳng `vuot_cap_ma`** (`duong.js:104-133`): `cachLamLoai` với loại có `quyenThem` trả `tinh.cachLam(vai, cd, false)` (`duLieu.js:296`). Quản lý vì thế luôn là `'xin'`; gửi `pin_duyet` sẽ bị 403 (`duong.js:117`). Chủ quán là `'pin'`, nhưng nhánh `tuLam='pin'` chỉ mở cho loại có `quyen` (dòng 109), nên chủ quán nhận 409 `TU_LAM_DUOC` (`duLieu.js:233-235`). Không có đường tự tạo dòng `duyet`.
5. **Xin vượt trần và chọn người duyệt**: `vuot_cap_ma` đã vào `LOAI_CHON` (`tinh.js:37`). `xinViec` gọi `chonNguoiDuyet`, rồi `nguoiDuyetChon` (`duLieu.js:238, 61-65, 43-50`), lọc thêm `coMaThem` (dòng 53). Chọn người không có quyền thì 400 `NGUOI_DUYET_SAI`. Nếu người được chọn bị thu quyền sau đó, lúc duyệt vẫn bị chặn ở dòng 285.
6. **Dùng lượt vượt**: `LUOT_VUOT` (`capMaQuay.js:58-59`) ràng đúng người xin, đúng SĐT, duyệt trong hôm nay và chưa dùng. Phần này không đổi trong `cc382f2..HEAD`, và lượt vượt không mở chặn ở bước 1.
7. **Cài đặt việc**: `gopCaiDat` ép `ai_duyet = khoaAiDuyet` (`tinh.js:51`); `kiemCaiDat` không cho đổi (`tinh.js:67`). Quản lý có `qt_giao_viec` chỉ đổi được hạn, "để biết" và "im ngoài giờ" của loại này. Không có tác động bảo mật.
8. **Lộ dữ liệu ở hộp, chuông, tin báo**:
   - `hop` (`duLieu.js:442`) và `tomTat` (`duLieu.js:478`) đều thêm `nguoiCoMaThem`.
   - Tin báo nhân viên dựa trên `tomTat` của chính chủ máy (`thong_bao_nv/duong.js:88`, `tinh.js:32`), nội dung không có SĐT (`thong_bao_nv/tinh.js:37`).
   - Danh sách "để biết" chỉ chủ quán thấy (`duLieu.js:484`).
   - `nguoiDuyetChon` bỏ cột `quyen_them` trước khi trả về (dòng 49), nên `kho/lamLai.js:71` và `hoan/duLieu.js:59` (trả nguyên mảng) cũng không lộ cột này.
9. **Client** (`MaDangNhapApp.jsx`, `MaAppSoMoi.jsx`, `GioiHanMaQuay.jsx`): chỉ đổi giao diện và gửi thêm `nguoi_duyet`, không có `dangerouslySetInnerHTML`. Máy chủ kiểm lại mọi thứ (mục 5).
10. **Đường song song dùng `duocDuyet` theo vai mà không lọc đích danh**: `utils/giaoHang.js:452,484` chỉ dùng cài đặt `huy_hoan_ngoai_may`; `kho/duong.js:302,332` chỉ dùng `phieu_kho`. Không đường nào chạm `vuot_cap_ma`.

## Chưa kiểm

- Không chạy bài thử hay giả lập; kết luận chỉ dựa trên đọc code (lời nhắc dặn không dùng bash để tái hiện).
- Không soát lại phần đầu nhánh (`d5f407f^..cc382f2`, đã qua soát trước). Mình chỉ đọc những chỗ phần mới dựa vào: `daCoTaiKhoan`, `LUOT_VUOT`, câu chèn có điều kiện.
- Không đọc component `HopGuiDuyet.jsx` (có sẵn, không đổi trong diff này), cũng không đọc `client/dist` (bản build).
- Không có công cụ tạo subagent nên không làm được bước 1–2 của START ANALYSIS (một subagent tìm lỗi, mỗi lỗi một subagent lọc). Mình tự chấm điểm theo mục FALSE POSITIVE FILTERING như phiếu giao.
- Kho có thay đổi chưa commit: `viec/OTP-QUAY-2/bang_chung_do.txt`. Đây là tài liệu bằng chứng, không phải code, nên không soát.
````

### Soát bảo mật phần sửa sau soát 25.12 (`9f30c80..abf9615` — /soat-bao-mat, subagent general-purpose, chỉ đọc; báo cáo chép nguyên văn; lỗi trước lọc 0 · sau lọc 0)
````markdown
# Soát bảo mật — `viec/OTP-QUAY-2`, phần `9f30c80..HEAD`

**Không có lỗ hổng nào đạt ngưỡng tin cậy ≥ 8.**

Phần sửa sau `9f30c80` chỉ gom tên và gom vị từ, cổng không đổi hành vi. Mình đã đối chiếu vị từ mới với vị từ cũ trên 129 ca: kết quả trùng khớp ở cả 129, không có ca nào mà cổng nay **mở hơn** trước.

Phạm vi đã soát: `git diff 9f30c80 HEAD -- server client/src` trên nhánh `viec/OTP-QUAY-2`. Có 7 commit, từ `5ea2041` tới `abf9615`. `git status --short` sạch.

## Dưới ngưỡng
Không có. Mình không tìm ra phát hiện nào, kể cả ở mức tin cậy thấp. Lý do nằm ở các đường đã lần theo dưới đây.

## Những đường đã lần theo và kết luận (có file:dòng)

1. **Hằng `QT_CAP_MA_APP` (`server/utils/quyenThem.js:18`) có cùng giá trị với mã cũ không.**
   - Mã cũ là `QUYEN_CAP_MA = require('../viec/tinh').LOAI.vuot_cap_ma.quyenThem`, tức chuỗi `'qt_cap_ma_app'` ở `server/viec/tinh.js:32`.
   - Hằng mới cũng là `'qt_cap_ma_app'`. Mình chạy thử: `QT_CAP_MA_APP` và `tinh.LOAI.vuot_cap_ma.quyenThem` cùng in ra `qt_cap_ma_app`.
   - Hằng này vẫn có trong danh sách quyền (`quyenThem.js:35`), nên vẫn nằm trong `MA_HOP_LE` (`:37`). Vì vậy `duocLam` không rơi về "chỉ chủ quán" vì mã lạ, và cũng không mở rộng thêm.
   - Kết luận: không đổi.

2. **Cổng cửa cấp mã, `server/utils/capMaQuay.js:85`.**
   - Dòng này chỉ đổi đối số thành `duocLam(user, QT_CAP_MA_APP)`. Thứ tự các bước không đổi: số cũ → chặn vai → thiếu PIN → trần → `xacNhanNguoiDuyet` (`:90–103`). Dấu vết lần bị chặn (`:87–88`) và mã lỗi 403 `SO_DA_CO_TAI_KHOAN` giữ nguyên.
   - `req.user.quyen_them` được dựng bằng `docQuyenThem(dong)`, đọc lại dòng người dùng ở mỗi yêu cầu (`server/middleware/auth.js:54–56`).
   - Bỏ `require('../viec/tinh')` khỏi file này không tạo vòng nạp mới và không ảnh hưởng gì về bảo mật.

3. **`duocLamDong` (`quyenThem.js:51`) có tương đương hẳn vị từ cũ của `coMaThem` không.**
   - Cũ: `!ma || dong?.role === 'owner' || docQuyenThem(dong).includes(ma)`.
   - Mới: `!ma || duocLam({ role: dong?.role, quyen_them: docQuyenThem(dong) }, ma)`, ở `server/viec/duLieu.js:53`.
   - **Chủ quán:** cả hai luôn trả true.
   - **Vai khác manager** (nhân viên, `'Owner'`, `'manager '` có dấu cách, rỗng, undefined): cũ thì `docQuyenThem` trả `[]` (`quyenThem.js:43`) nên ra false. Mới cũng false vì `duocLam` đòi đúng `role === 'manager'` (`:49`).
   - **Manager:** `docQuyenThem` chỉ giữ mã có trong `QUYEN_THEM`, nên khi `includes(ma)` đúng thì `MA_HOP_LE.has(ma)` cũng đúng. Vế thêm trong `duocLam` vì thế không đổi kết quả.
   - **Khoảng trắng và mã lạ:** cả hai cùng qua `split(',')` không cắt khoảng trắng, nên `' qt_cap_ma_app'`, `'qt_cap_ma_app '` và `'QT_CAP_MA_APP'` đều ra false ở cả hai. `'x,qt_cap_ma_app,y'` và `'qt_cap_ma_app,'` đều ra true ở cả hai.
   - **Dòng null / tài khoản tắt:** truy vấn có `is_active = 1` nên trả `null` (`duLieu.js:56`, và `:44` cho danh sách). Với `null`, cả hai đều false.
   - Đã chạy thử (`/tmp/claude-0/s/407594089454/scratchpad/eq.js`): 9 vai × 14 giá trị `quyen_them` (gồm số và mảng), cộng thêm `null`, `undefined`, `{}`. Tổng 129 ca, **0 ca lệch**, 19 ca true (14 chủ quán + 5 manager có đúng mã). Thêm một ca mã ngoài danh sách (`'qt_la'`): false.
   - Kết luận: tương đương tuyệt đối. Cổng mới **không mở hơn**, cũng không chặt hơn.

4. **Mọi chỗ gọi `coMaThem` / `nguoiCoMaThem`** (`duLieu.js:49, 285, 442, 478`).
   - Chúng vẫn gọi hàm như trước, chỉ thân hàm đổi. Vế quyền theo vai `duoc[n.role]` / `duocDuyetLoai` vẫn chạy trước.
   - Cột `quyen_them` vẫn bị bỏ khỏi dữ liệu trả ra (`:49`).
   - `cachLamLoai` (`:295–296`) không đổi: loại có `quyenThem` thì không ai làm thẳng.

5. **Phần còn lại trong `server/` và `client/src/`.**
   - `server/viec/tinh.js:31` chỉ thêm chú thích.
   - `client/src/components/MaAppSoMoi.jsx:5` chỉ sửa chú thích.
   - Không có đường dữ liệu mới, không có SQL mới, không có trường mới trả ra ngoài.

6. **Đối chiếu với "Tiền lệ của kho này":** không đụng webhook, tiền, chiết khấu hay điểm, không lấy SĐT hay mã khách từ thân yêu cầu thay cho phiên đăng nhập. Bộ đếm sai PIN / OTP và đường trả lỗi không đổi. Không lộ khoá hay PIN.

## Chưa kiểm
- Mình không chạy `npm test`, `--day-du`, `cong_cu/thu_OTPQUAY2.js`, bộ đột biến hay `tu_chay/cong.js`. Lượt soát chỉ đọc code và chạy một script so vị từ trong thư mục nháp.
- Không đọc nội dung bài thử, tài liệu và hồ sơ (`cong_cu/thu_OTPQUAY2.js`, `viec/OTP-QUAY-2/*`). Các file này nằm ngoài phạm vi theo loại trừ 11 và 16 của bản gốc.
- Không soát lại phần trước `9f30c80` (đã soát ở lượt trước), gồm `xacNhanNguoiDuyet`, `kiemPinDuyet` và luồng duyệt `vuotCapMa`. Lượt này chỉ xác nhận diff không chạm vào chúng.
- Không đối chiếu `client/dist` với `src`. Chỗ đổi bên client chỉ là chú thích, nên bản build có thể không đổi.
- Tương đương được chứng minh cho mã `qt_cap_ma_app`. Với mã khác ngoài danh sách thì `duocLamDong` trả false cho manager. Hiện chưa có loại nào khác mang `quyenThem` (theo grep `quyenThem:` trong `tinh.js`, chỉ có dòng 32).

## Ghi chú cho phiên chính
- Mình không khởi chạy được subagent con cho các bước 1–2 của START ANALYSIS (không có công cụ Agent). Mình tự làm cả phần tìm lỗ hổng lẫn phần lọc báo nhầm và tự chấm điểm, như phiếu giao cho phép.
- Không có điều gì mới cần lưu vào bộ nhớ.
````
SOÁT BẢO MẬT: ĐẠT

## Ảnh để chủ quán chốt
Chụp màn THẬT (máy chủ thật trên kho tạm, dữ liệu giả qua API thật) bằng `node viec/OTP-QUAY-2/chup.js viec/OTP-QUAY-2/anh` — chụp lại 25.12 sau phần đổi:
22 phép hành vi ✓, tràn ngang 0 px ở cả 18 ảnh. Dữ liệu ảnh: quản lý **Hùng** được trao ★ "Cấp mã App", quản lý **Tuấn** chưa; trần người cấp đặt tạm 1 để chụp "đủ trần".
Mỗi màn hai cỡ: `_390.png` (điện thoại) và `_1024.png` (máy tính bảng / máy tính).

| Ảnh | Màn | Vào bằng | Mới / đổi gì |
|---|---|---|---|
| `anh/1_nhan_vien_so_cu_*.png` | Khách hàng › ô "Mã đăng nhập App cho số mới" (nhân viên) | Nhân viên gõ SĐT khách đã có ví / đã dùng App → Cấp mã | Không ra mã; dòng cam "Số này đã có tài khoản App — nhờ người có quyền "Cấp mã App" cấp mã (cần PIN)" |
| `anh/2a_du_tran_*.png` | Như trên, nhân viên đã cấp đủ trần ngày | Nhân viên cấp mã lần quá trần | Dòng cam "Bạn đã cấp đủ N mã đăng nhập App hôm nay — bấm "Xin cấp thêm"" + nút **Xin cấp thêm** |
| `anh/2b_chon_nguoi_*.png` | Hộp "Gửi ai duyệt" (MỚI 25.12) | Bấm "Xin cấp thêm" | Ô chọn người duyệt: chủ quán đứng đầu (mặc định) + quản lý CÓ quyền "Cấp mã App" (Hùng); không có Tuấn. Chỉ một người còn quyền → gửi thẳng, không hỏi |
| `anh/2c_da_xin_*.png` | Như trên, sau khi gửi | Chọn Hùng → Gửi yêu cầu | "Đã gửi yêu cầu. Khi người duyệt đồng ý, bấm lấy mã lại." |
| `anh/3_quan_ly_hoi_pin_*.png` | Khách hàng (quản lý có quyền) | Hùng gõ SĐT đã có tài khoản → Cấp mã | Ô hỏi **PIN duyệt 6 số** (chủ quán: ô PIN chủ quán) |
| `anh/3b_quan_ly_co_ma_*.png` | Như trên, sau khi gõ PIN (MỚI 25.12) | Gõ PIN duyệt → Xác nhận | Hiện mã 6 số + đồng hồ đếm ngược ngay trên ô (trước vá: trang tải lại, không có mã — Phát hiện 25.12-d) |
| `anh/4_cai_dat_gioi_han_*.png` | Cài đặt › App khách hàng (chỉ chủ quán) | Cài đặt → App khách hàng | Ô "Giới hạn cấp mã đăng nhập App ở quầy (mỗi ngày)"; lời dưới ô: nhân viên "Xin cấp thêm" và chọn bạn hoặc quản lý có quyền "Cấp mã App" |
| `anh/5_can_duyet_*.png` | Việc › Cần duyệt **của Hùng** (người được chọn) | Hùng → Việc → Cần duyệt | Thẻ "Cấp thêm 1 mã đăng nhập App cho <SĐT> (người xin: …)" — Duyệt (PIN duyệt của Hùng) / Từ chối. Tuấn mở Cần duyệt: không thấy thẻ (phép trong chup.js) |
| `anh/6_quyen_them_*.png` | Cài đặt › Tài khoản nhân viên › Sửa quản lý › ★ Quyền thêm (chỉ chủ quán, MỚI 25.12) | Sửa Hùng | Dòng mới "Cấp mã App cho số đã có tài khoản; duyệt cấp thêm mã khi nhân viên quá giới hạn ngày" — bật / tắt có hiệu lực ngay |

Ảnh `2b_chon_nguoi_*` chụp ô chọn đang ĐÓNG (trình duyệt không chụp được danh sách thả xuống của ô chọn) nên chỉ thấy người đầu danh sách (chủ quán). Danh sách đầy đủ
do `chup.js` kiểm bằng phép: có chủ quán + Hùng, KHÔNG có Tuấn (và ca Q4 ở máy chủ).

## Việc ngay sau khi gộp (chủ quán / chat)
- Lúc mới gộp CHƯA quản lý nào có ★ "Cấp mã App" → chỉ chủ quán cấp được mã cho số đã có tài khoản và duyệt "Xin cấp thêm" (đúng ý chủ quán 25.12). Chủ quán trao quyền
  cho quản lý nào cần (bước thử tay 1) — bản 24.12 chưa gộp nên quầy thật hôm nay mọi quản lý cấp được; sau gộp thì không.
- Gộp sau QUYEN-THEM-2 (chưa gộp, cùng sửa `server/viec/`): giữ cả hai luật, chạy lại `thu_OTPQUAY2.js` nhóm [Q] + bài của QUYEN-THEM-2 (Phát hiện 25.12-c).

## Chủ quán thử tay trên điện thoại (LUAT §6.4)
1. Chủ quán → Cài đặt → Tài khoản nhân viên → Sửa một quản lý → ★ Quyền thêm: bật "Cấp mã App…".
2. Đăng nhập **nhân viên** → Khách hàng → ô "Mã đăng nhập App cho số mới" gõ SĐT một khách đang có số dư → Cấp mã: KHÔNG ra mã, dòng cam "nhờ người có quyền "Cấp mã App"".
   Đăng nhập quản lý vừa được trao, làm lại cùng SĐT: hiện ô PIN duyệt → gõ PIN → ra mã 6 số ngay trên ô (trang không tải lại).
3. Chủ quán → Cài đặt → App khách hàng: đặt "mỗi người cấp tối đa" = 1 → nhân viên cấp 2 số mới → lần 2 bấm "Xin cấp thêm" → chọn quản lý ở bước 1 → Gửi → quản lý đó
   mở Việc › Cần duyệt thấy thẻ, Duyệt bằng PIN duyệt → nhân viên bấm lấy mã lại được 1 mã. (Nhớ đặt lại trần 30.)

## Soát bảo mật (/soat-bao-mat — subagent general-purpose, chỉ đọc; báo cáo chép nguyên văn)
Số lỗ hổng: trước lọc 0 · sau lọc 0 (bước 2 không tìm được gì → không cần bước 3 lọc báo nhầm). Soát trên HEAD `b41df61` (code giống HEAD cuối — sau đó chỉ đổi `trang_thai.md`).

```
# Kết quả soát bảo mật — nhánh `viec/OTP-QUAY-2` (HEAD b41df61, mốc d5f407f^)

**Không tìm thấy lỗ hổng** nào đủ ngưỡng tin cậy (≥ 0.8) do nhánh này đưa vào.

Mình chỉ đọc, không sửa file nào. Đã đọc diff đầy đủ của `server/`, `kiem_tra_truoc_khi_giao.js` và soi `client/src` tìm các mẫu nguy hiểm. Mình cũng mở code xung quanh mà diff gọi tới để lần theo đường dữ liệu.

## Những đường đã lần theo và kết luận (có file:dòng)

1. **Nhân viên vượt chặn "số đã có tài khoản"** (`server/utils/capMaQuay.js:83-89`): xét theo `req.user.role` lấy từ JWT, không lấy từ thân yêu cầu. Vai trò nào không phải `owner`/`manager` đều bị chặn (chặn kín). Lượt vượt (`LUOT_VUOT`) chỉ được xét SAU bước chặn vai, nên không mở được chặn này. Câu chèn của nhánh vượt (dòng 108-111) cũng chỉ tới được khi đã qua bước kiểm `soCu`/PIN.
2. **PIN quản lý / chủ quán** (`capMaQuay.js:98-101` → `server/utils/xacNhanDuyet.js:10-13` → `server/utils/quyenThem.js:53-61`): có sẵn bộ đếm sai `giuLuot` (`QUA_NHIEU_LAN`), so bằng bcrypt. Thiếu PIN thì trả 400 `CAN_PIN` mà không ghi gì. Không thấy chỗ nào lộ PIN trong câu trả lời hay nhật ký.
3. **Tự duyệt lượt vượt** (`server/viec/tinh.js:29,33,86-88`; `server/viec/duLieu.js:222-228`): `vuot_cap_ma` có `khoaAiDuyet: 'chu'` mà không có `quyen`. Vì vậy `cachLam` cho quản lý và nhân viên luôn ra `'xin'`. Gửi `tuLam` thì bị 403 `KHONG_CO_QUYEN`. `gopCaiDat` ép `ai_duyet='chu'` ngay cả khi dòng CSDL bị sửa tay (`tinh.js:49`).
4. **Dòng "bị chặn" `quay_chan`** (`capMaQuay.js:85`): `ma_bam='chan'`, `dung_luc=het_han=now`. Dòng này không bao giờ khớp câu chọn mã của `xacMinhMa` (`maKhach.js:197-199`, vì `dung_luc IS NULL AND het_han > now`). Nó không làm méo bộ đếm sai theo SĐT (`maKhach.js:202-203` chỉ đếm `nguon='gui'`). Nó cũng không tính là "đã đăng nhập" trong `CAU_SO_CU` (`nguon IN ('quay','gui')`).
5. **Hộp tin `tai_khoan`** (`server/thong_bao/duLieu.js:179-183`): lọc theo `khach.phone` lấy từ token, không thấy đường IDOR. Id `'q…'` bị `ghiCham` loại bằng regex `^\d{1,12}$` (`duLieu.js:195`), nên không ghi chéo được sang bảng khác.
6. **Khoá Cài đặt `ma_quay_*`** (`server/routes/settings.js:206-213`): chỉ `role === 'owner'`, có kiểm giá trị 1–999. Ngoài `PUT /settings` mình không thấy route nào khác ghi các khoá này.
7. **SQL ghép chuỗi** (`capMaQuay.js:43-50`, `server/utils/dauVetKhach.js`, `registrations.js:128-131`): tên bảng / cột chỉ ghép từ hằng số `DAU_VET_KHACH`, còn mọi giá trị đều đi qua tham số `?`. Không có đường tiêm SQL.
8. **Client** (`GioiHanMaQuay.jsx`, `MaDangNhapApp.jsx`, `Settings.jsx`): không có `dangerouslySetInnerHTML`, không lưu PIN vào localStorage hay sessionStorage, không có `fetch` trần. PIN chỉ được gửi qua `api.post('/kh/cap-ma')`.
9. **`GET /api/pos/kh/gioi-han-ma`**: chỉ trả 2 con số trần, có `checkPermission('chi_chu_quan')`. Không lộ dữ liệu nhạy cảm.

## Ghi chú, không phải lỗ hổng (độ tin dưới ngưỡng, để phiên chính tham khảo)
- `daCoTaiKhoan` (`capMaQuay.js:43-52`) không tính tài khoản App chỉ có hồ sơ do quầy tạo, đã đăng nhập App, nhưng các dòng mã đã bị xoá và không có đơn / ví / điểm / máy nhận tin / mật khẩu. Tài khoản như vậy gần như không có giá trị (không tiền, không điểm), nên không xếp là lỗ.
- Phản hồi 403 `SO_DA_CO_TAI_KHOAN` cho nhân viên biết một số đã có tài khoản hay chưa. Nhân viên vốn đã xem được danh sách khách nên đây không phải lộ thông tin mới.

## Chưa kiểm
- Mình không chạy bài thử, không dựng máy chủ, không thử khai thác thật. Mọi kết luận ở trên là từ đọc code.
- Mình không đối chiếu `chuanSdt` với mọi chỗ ghi `pos_customers.phone`. Mình giả định cùng một kiểu chuẩn hoá số; nếu có chỗ ghi số dạng khác (ví dụ +84) thì `daCoTaiKhoan` có thể lọt.
- Mình chưa đọc `HOP_DONG_API_KH.md` kỹ (tài liệu, ngoài phạm vi báo lỗ).
```

SOÁT BẢO MẬT: ĐẠT

## Cổng (`node tu_chay/cong.js chay . d5f407f^ HEAD viec/OTP-QUAY-2`)
Lần cuối trên HEAD `a543c1c` (commit code cuối, sau vòng sửa 4 của phần đổi 25.12):
```
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 895 s / trần 1800 s
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
  ĐẾM (không đoán):  PASS 254  ·  FAIL 3  ·  CẢNH BÁO 2
✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
- Lý do duy nhất A13: ba FAIL là ba bài cần lịch sử git (kho clone nông) — lần `--day-du` riêng (code như `c9168d3`; sau đó chỉ đổi bài thử / đột biến / hồ sơ) in rõ tên:
  `thu_BH2` G1 (`bad revision 'cbbb809..HEAD'`), `thu_SAOLUUDEM1` B3 ("không đo được"), `thu_NDAPI1` A2 ("cũ 0 khớp 0"); cùng lần đó `dist đã commit KHỚP với src hiện tại`,
  `thu_OTPQUAY2` / `thu_QUYENTHEM1` / `thu_CANDUYET2` / `thu_KHQUAY2` xanh. Người soát vòng 3 chạy `--day-du` trên `abf9615`: cùng ba bài. Mọi phép khác của cổng (A11, A16, A17/A18,
  A19, A20) không báo lý do. Cổng PR (kho đủ lịch sử) cần chạy lại để xác nhận.
- Lần trước: trên `abf9615` cùng kết quả (A13, PASS 254 · FAIL 3); trên `527d9c2` (24.12) cùng kết quả.

## Báo cáo 7 mục
```
VIỆC:        OTP-QUAY-2 — siết cấp mã đăng nhập App ở quầy; đổi 25.12: quyền đích danh "Cấp mã App" (cấp số đã có tài khoản + duyệt cấp thêm, nhân viên chọn đích danh người duyệt)
ĐÃ SỬA:      (24.12 — chi tiết các mục trên) server/utils/capMaQuay.js, maKhach.js, routes/kh/quay.js, kh/index.js, nang_cap/104_otp_quay.js, viec/vuotCapMa.js,
             routes/settings.js, utils/nhatKyCaiDat.js, thongBao.js, thong_bao/duLieu.js, utils/dauVetKhach.js, routes/registrations.js, client MaDangNhapApp / GioiHanMaQuay /
             Settings + dist, HOP_DONG_API_KH.md v67, kiem_tra_truoc_khi_giao.js (THÊM chayBaiThat).
             (25.12) server/utils/quyenThem.js — hằng QT_CAP_MA_APP + dòng ★ "Cấp mã App" trong QUYEN_THEM + duocLamDong (một vị từ cho dòng pos_users);
             server/utils/capMaQuay.js — số cũ: !duocLam(user, QT_CAP_MA_APP) → 403 SO_DA_CO_TAI_KHOAN (trước: theo vai quản lý); lời "nhờ người có quyền Cấp mã App", "Xin cấp thêm";
             server/viec/tinh.js — vuot_cap_ma: khoaAiDuyet 'ql', quyenThem, vào LOAI_CHON; server/viec/duLieu.js — coMaThem / nguoiCoMaThem trong nguoiDuyetChon, kiemDuyet, hop,
             tomTat, cachLamLoai (không ai làm thẳng); client MaDangNhapApp.jsx (nút Xin cấp thêm → HopGuiDuyet chọn người), GioiHanMaQuay.jsx (lời), MaAppSoMoi.jsx (MaDangNhapApp ra
             ngoài <form> — lỗi form lồng form từ vòng đầu, chụp ảnh lộ ra) + client/dist; ảnh 18 tấm chụp lại.
BÀI THỬ:     cong_cu/thu_OTPQUAY2.js 91 ca: gốc c63ab5a → ĐỎ 16 đạt · 75 hỏng; code ngay trước phần đổi 25.12 (cc382f2) → ĐỎ 77 đạt · 14 hỏng (C1b, Q0, Q1, Q3 HTTP 200, Q4–Q10,
             Q10b, Q12, Q13); HEAD → XANH 91 · 0. thu_QUYENTHEM1 147 (A6/G8 danh sách trắng — đỏ trên gốc và cc382f2: 145 · 2). Bài cũ 24.12 (7 bài) như cũ — SỐ CA ở bang_chung_do.txt.
             chup.js (màn thật, Chromium) 22/22 ✓ trên bản vá; trên bản form lồng form ĐỎ ở gửi yêu cầu / gõ PIN / Cần duyệt (cả hai cỡ).
             Đột biến: 79 · BẮT 79 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng xanh 91 ca; mỗi vế một đột biến, gồm "cổng nhận quyền bất kỳ" và từng lớp cổng làm thẳng).
             --day-du: PASS 254 · FAIL 3 (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — kho nông) · dist KHỚP src. Soát độc lập phần đổi 3 vòng + vòng sửa 4 (SOÁT LẦN CUỐI: chat
             soát thay). Soát bảo mật phần đổi (hai lượt: tới 9f30c80 và 9f30c80..abf9615): 0 lỗ hổng ≥ 8.
ĐÃ RÀ K4:    grep "duocDuyetLoai|coQuyenLoai|cachLamLoai|nguoiDuyetChon|tinh.duocDuyet|LOAI_CHON|kiemDuyet" server → 5 chỗ quyết "ai duyệt" (nguoiDuyetChon, kiemDuyet, hop,
             tomTat, cachLamLoai) — cả 5 thêm vế đích danh; phieuKhoCho / kho / giaoHang không chạm vuot_cap_ma. "Ai cấp mã số cũ": một cửa (quay.js → capMaCoKiem). Form lồng form:
             mọi file gắn <HoiPin / <HopGuiDuyet cùng file có <form → 1 chỗ lồng (MaAppSoMoi) — đã vá (người soát vòng 1 đếm). KHÔNG đổi: số mới (nhân viên cấp như cũ), chủ quán
             không trần, trần + Cài đặt trần, lượt vượt một duyệt = một mã, báo khách, App tự xin mã, /api/kh (PHIEN_BAN v67 giữ), các loại Cần duyệt khác (QUYENTHEM1 147, CANDUYET2 90).
CHƯA KIỂM:   cong.js trên kho đủ lịch sử (ở đây nông — chỉ đỏ A13 vì ba bài cần lịch sử git); thử tay trên điện thoại; nhánh QUYEN-THEM-2 (chưa gộp, cùng sửa server/viec/ —
             chat xếp thứ tự gộp, Phát hiện 25.12-c); trao quyền cho NHÂN VIÊN (ngoài khuôn quyền thêm — Phát hiện 25.12-a); đổi thân xinThem chỉ chup.js bắt (ngoài npm test);
             lớp trong của cổng làm thẳng không có ca riêng (Phát hiện 25.12-h); Cài đặt việc hiện "Quản lý hoặc chủ quán" (ngoài Phạm vi — Phát hiện 25.12-b); phần 24.12 như cũ:
             dữ liệu production, đua kiểm–chèn ở cửa cấp mã, lỗ "báo, không chặn" và đăng nhập mật khẩu (Phát hiện).
GIT:         0976096 OTP-QUAY-2: ke_hoach 14.3/14.4 khớp bài + đột biến; bằng chứng đỏ bài cuối (vòng sửa 4) · a543c1c (commit code cuối = HEAD ĐÃ KIỂM) · sau đó chỉ trang_thai
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 7 · BỎ 0 — chi tiết ở ## Bài học
```

## Bài học
- **KHOÁ** (đề xuất cho chủ quán / chat — máy không tự sửa bộ khung đang đóng băng):
  1. Bộ kiểm đỏ khi phiếu thêm `cong_cu/thu_<VIỆC>.js` mà `kiem_tra_truoc_khi_giao.js` không có `chayBaiThat` tương ứng (vòng 1 lỗi 2).
  2. Đột biến bắt buộc cho câu UPDATE hàng loạt có điều kiện phạm vi (`WHERE sdt = ?`): bỏ điều kiện phạm vi + ca "đối tượng KHÁC không đổi" (vòng 3 lỗi 1).
  3. (25.12) Cổng: `viec/<MÃ>/bang_chung_do.txt` phải sạch (`git status --porcelain`) trước khi gọi soát / báo xong; số "TỔNG n đột biến" ghi trong trang_thai so với
     `dot_bien.py --liet-ke | wc -l` của HEAD.
  4. (25.12) Cổng đối chiếu tên ca + tên đột biến giữa `ke_hoach.md` và bài / `dot_bien.py` (lệch lặp 2 vòng).
- **NGUYÊN TẮC** (KHUON_LOI):
  1. K4 — vị từ "khi nào làm X" phải xét ĐÚNG THỜI ĐIỂM hành động: cột ghi lúc cấp (`so_cu`) dùng ở bước sau là hai thời điểm; trong lúc mã còn sống trạng thái đổi
     (mã cũ hơn "sống lại" sau khi mã mới được dùng). Thêm tác dụng phụ vào hàm dùng chung → liệt kê MỌI chỗ gọi (vòng 1 lỗi 3, vòng 2 lỗi 1).
  2. K1 — sau mỗi vòng sửa đổi vị từ, grep tên vị từ cũ và mọi câu suy ra từ nó trong CẢ trang_thai / hợp đồng / thư (vòng 3 lỗi 2).
  3. K3 — dò tất định "chờ thêm một tin" chỉ đúng khi tin dò phân biệt được với tin đang thử (máy / khách khác); viết cho chủ quán phân biệt "bịt" với "báo".
  4. (25.12) K3 — ảnh "có ô PIN" không phải bằng chứng màn chạy: phép màn thật phải BẤM tới kết quả (gõ PIN → có mã, gửi → "Đã gửi"); hộp có `<form>` không được lồng trong
     `<form>` khác (form lồng form — bấm nút trong hộp gửi form ngoài, tải lại trang).
  5. (25.12) K3 — ca "người CHƯA được trao bị chặn" dùng người có MỌI quyền khác trừ quyền đang thử ("đúng một phép"); ca "phải đỏ" trên gốc phải đỏ ĐÚNG lý do (Q3 từng đỏ vì 429).
  6. (25.12) K3 — sửa "chỗ nối màn ↔ máy chủ" bằng phép đọc nguồn thì khoá MỌI đường tới lời gọi (nút → hộp → gửi); cổng HAI lớp thì mỗi lớp một ca phân biệt được
     (lớp cửa: PIN sai vẫn 403, không tốn lượt).
  7. (25.12) K1 — phiếu ghi "thành phần X của việc Y" thì `git log --grep=Y -- <file X>` trước khi viết "Y đã có trên nhánh" (HopGuiDuyet là QUYEN-THEM-1, không phải -2).
- **BỎ:** không.

## Chat POS bàn 53 — ghép main f4bebd32 + soát thay (26.12.2026)
Bước nâng cấp 104 → **114**; hợp đồng `/api/kh` v67 tạm → **v73**. Giữ cả hai bên ở mọi chỗ xung đột: `quay.js` (chặn khách đang khoá TRƯỚC mọi phép của việc này), `settings.js`, `quyenThem.js` (chữ mới của KHOA-KH-1
+ quyền "Cấp mã App"), `viec/tinh.js` (LOAI_CHON 6 loại, vị từ CHON của QUYEN-THEM-2).
Thêm: màn Nhật ký hoạt động hiện cả lần BỊ CHẶN ("Bị chặn: xin mã App cho số đã có tài khoản") và mã cấp nhờ lượt vượt. Ca GM1–GM4; đột biến `BV-GHEP-KHOA`, `BV-GHEP-NK-CHAN`, `VS-GHEP-NK-GOP`, `BV-GHEP-NK-VUOT`.
Tổng 83/83 BẮT, đối chứng 95 · 0. Chạy sau ghép, 0 hỏng: NHATKY1 105 · QUYENTHEM1 147 · QUYENTHEM2 72 + 47 · KHOAKH1 99 · HOPDONG_KH 245 · TANGTAY1 57 · KH1 158 · KHAPI3 68 · KHQUAY2 55 · FACEID1 86 · SAOLUU2 42 · CANDUYET2 90 ·
THONGBAO1 138 · XOATK1 111 · TIENTHUA2 76 · SODIACHI1 123 · MATKHAU1 97 · DONGY1 41.
SOÁT LẦN CUỐI: chat soát thay

## Chat POS bàn 53 — ghép main 6c703bf6 sau DOC-BAO-CAO-1 #274 (26.12.2026 14:40)
Không xung đột nguồn, dựng lại `client/dist`. 0 hỏng: OTPQUAY2 95 · DOCBAOCAO1 88 · NHATKY1 105 · QUYENTHEM1 147 · QUYENTHEM2 72 · DONVI1a 69 · KHOAKH1 99 · HOPDONG_KH 245 · SAOLUU2 42 · KHOIPHUC1 62 · COMBO1a 79 · TIENTHUA2 76 · GIAODIEN2 127 · CANDUYET2 90.
SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: f4e7c1b9
