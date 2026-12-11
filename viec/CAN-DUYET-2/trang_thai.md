# CAN-DUYET-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (08.12.2026)
- Nhánh: `viec/CAN-DUYET-2` · cây sạch · `git fetch origin viec/CAN-DUYET-2` → HEAD `4d9c40b` = FETCH_HEAD `4d9c40b` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  4d9c40b PHIEU: CAN-DUYET-2 — chỉnh ví tay, Kim Cương, huỷ gift card qua Cần duyệt (chờ duyệt kế hoạch)
  8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
  0f5362e PHIEU: NHU-CAU-BANG-1 — chat bàn 49 ghép main 65ad9eaf, HEAD ĐÃ KIỂM e50e1ed5
  ```
- Phiếu dặn "Nếu HUY-LIEN-2 đã gộp lúc làm → ghép main trước": máy **không kiểm được** — người gác chặn `git fetch origin main`
  (GIT-KEO), `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH). Nhánh đứng trên main `8a1b696f` (đúng mốc chủ quán ghi). Ghép main là việc
  của chủ quán / chat (máy cấm `git merge`) — xem `ke_hoach.md` mục 9.

## Bước 3 — kế hoạch
- `ke_hoach.md` viết xong; phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG ở đây.
- Soát kế hoạch bằng agent phụ chỉ đọc (4 câu): nhận cách ngắn hơn cho C3 (quản lý xin + duyệt một giao dịch, 4 route cũ giữ nguyên), thêm ca
  và đường song song sót (ViecNoi, CaiDatViec ô để biết, Customers.jsx, xoá tài khoản) — chi tiết `ke_hoach.md` mục 10.

## Phát hiện
- `server/routes/backup.js:84` (ngoài Phạm vi): nhãn "Yêu cầu duyệt · sổ in gift card" — sau việc này bảng còn chứa yêu cầu ví / hạng / huỷ gift;
  chỉ là chữ hiển thị, không sửa.
- Neo đột biến việc cũ do việc này làm lệch (đếm số lần khớp trên gốc 8a1b696f và HEAD; neo lệch sẵn trên gốc không tính) — 6 neo, ngoài Phạm vi,
  bộ đột biến cũ cần neo mới ở việc sau: VIEC-DUYET-1 `VS-DE-BIET-LUON` (chi tiết dưới); TIEN-KHOA-2 `VS-PIN-TRUOC-KIEM-DU-LIEU`, `VS-ADJUST-AM`
  (wallets.js /adjust tách ra kiemChinhVi / chinhVi); HANG-1 `VS-cap-khong-pin`, `VS-thu-hoi-khong-pin`, `VS-cap-thieu-thang-vo-han` (membership.js tách
  kiemHang). Bài thử của các việc đó vẫn xanh (VIECDUYET1 94/0 · TIENKHOA2 29/0 · HANG1 145/0) — chỉ lưới đột biến cũ chết im lặng. Neo BV-PIN-DUYET
  (VIEC-DUYET-1) đã khớp lại (đổi tên biến ở nhánh mật khẩu).
- Quy tắc dùng ≥ 2 chỗ nằm trong file route (`kiemChinhVi`, `chinhVi` ở routes/wallets.js; `kiemHang` ở routes/membership.js) được viec/duLieu.js require —
  LUAT §3 muốn ở `server/utils/`. Dời là việc riêng (đụng thêm neo đột biến TIEN-KHOA-2 / HANG-1).
- `server/viec/tinh.js` hàm `tien` là hàm định dạng tiền thứ tư (doiSoat.js, giftCard.js, nhatKyDon.js) — gom một hàm là việc riêng.
- `server/utils/doiSoat.js` chú thích phép DC ghi "điều chỉnh ví (PIN chủ quán…)" — nay còn đường duyệt / quản lý mật khẩu. (Sửa lời cũ: dòng này
  trước ghi "ngoài Phạm vi" là SAI — Phạm vi có `server/utils/**`; vòng sửa 4 đã sửa chú thích.)
- Đối soát đường mới (chờ chủ quán xác nhận khi xem, không chặn giao việc — LUAT §5): duyệt chỉnh ví và quản lý gõ mật khẩu đều ghi dòng sổ ví
  'adjust' như /adjust → vào phép DC "luôn CẦN XEM" có sẵn của màn Đối soát, ghi chú sổ có "xin: <tên>, yêu cầu #n"; huỷ gift vào số liệu gift card
  có sẵn. Việc này KHÔNG thêm quy tắc đối soát riêng.
- Soát bảo mật (điểm lọc 4/10, đã bỏ — xem `## Soát bảo mật`): tên khách trong yêu cầu chỉnh ví là chữ quầy gửi (`customer_name`, như /adjust cũ),
  đứng TRƯỚC số tiền trong dòng mô tả của thẻ duyệt → nhân viên gõ tên kiểu "Lan): +50.000đ" làm thẻ đọc lẫn số giả trước số thật (số thật vẫn hiện,
  máy chủ ghi đúng số đã lưu). Làm cứng rẻ, việc sau: đặt số tiền lên ĐẦU mô tả, hoặc tra tên theo SĐT ở máy chủ, hoặc cắt tên ~60 ký tự.
- `viec/VIEC-DUYET-1/dot_bien.py` (ngoài Phạm vi): neo `VS-DE-BIET-LUON` (`vaiTro === 'owner' && cd.in_gift.de_biet === 1`) không còn khớp — `tomTat` nay
  đọc "để biết" của MỌI loại (`biet = … loaiYc.filter((ma) => cd[ma].de_biet === 1)`). Bài `thu_VIECDUYET1.js` vẫn xanh 94/94; chỉ bộ đột biến cũ cần neo mới.
- `xoaTaiKhoan` (Q9) đổi yêu cầu chờ sang "Từ chối"; cột `pos_yeu_cau.khach_sdt` của yêu cầu ĐÃ XỬ LÝ vẫn giữ SĐT cũ (bảng không nằm trong
  `BANG_AN_DANH` từ VIEC-DUYET-1 — yêu cầu in gift cũng vậy). Ẩn danh bảng này là việc riêng về dữ liệu khách — không sửa ở đây.
- Kho mây mở NÔNG (shallow): 3 bài đọc lịch sử git (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2) đỏ "bad revision" — không phải lỗi mã.
  Đã `git fetch --unshallow origin viec/CAN-DUYET-2` (chỉ tải lịch sử, không đổi file) rồi chạy lại.

## Làm tiếp 10.12.2026 (`/lam-viec CAN-DUYET-2 tiep`)
- Bước 1: nhánh `viec/CAN-DUYET-2`, cây sạch, HEAD `6411a6c` = FETCH_HEAD `6411a6c` (bằng nhau, không kéo — hook mở phiên đã kéo d8ea553 → 6411a6c).
  ```
  6411a6c PHIEU: CAN-DUYET-2 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
  d8ea553 CAN-DUYET-2: kế hoạch sửa theo soát kế hoạch (agent phụ chỉ đọc) — chờ chủ quán duyệt
  f346325 CAN-DUYET-2: ke_hoach.md + trang_thai.md — chờ chủ quán duyệt kế hoạch
  ```
- Chủ quán đồng ý cả 9 câu (phiếu mục "Chủ quán trả lời kế hoạch"). Hạn: cổng ĐẠT trước 18:00 11.12.
- Bước 4: `cong_cu/thu_CANDUYET2.js` 76 ca — đỏ trên gốc 8 đạt · 68 hỏng (`bang_chung_do.txt`, chạy lại lần 2 sau khi siết T6 · T7 · C4 hộp).
- Bước 5: máy chủ (076 · viec/tinh · viec/duLieu · viec/duong · wallets · membership · giftCard · gift-card · amThanh · xoaTaiKhoan) + quầy (api ·
  xinDuyet mới · HoiPin · ViKhach · CapHang · GiftCardKhach · ViecNoi · HopDuyet · CaiDatViec) + build dist → 76/76 xanh.
- Bài cũ sửa (hành vi chủ quán duyệt đổi — LUAT §6 mục 7–9, KHÔNG thuộc `## Bài thử cũ sửa`): `thu_AMTHANH1` E2 (danh sách trắng + duyet_tien),
  `thu_BAO1b` D2c (điều kiện ô mật khẩu) + ca mới D2c2 đỏ trên gốc. `thu_TIENKHOA2` A2i giữ nguyên — sửa ViKhach cho đúng khuôn cũ (cờ `hoiPin` boolean).
- Bài tự soát mình bắt: bài C3 để `huy_gift` ở "ql" làm nhóm gift sau đỏ oan (43e3c7a); đột biến `VS-HOP-DOC-THE-MOI-LOAI` SỐNG → C4 hộp cho số đối
  tượng của yêu cầu ví TRÙNG id thẻ gift có thật (6eaaf9ea); T6 / T7 dò chuỗi lỏng → khoá đúng nhánh vẽ (9b68ab2f).

## Đột biến (`python3 viec/CAN-DUYET-2/dot_bien.py` — sau vòng sửa 4: đối chứng 90/90 xanh, 53/53 BẮT; vòng 2: 88/88 · 51/51; vòng 1: 80/80 · 41/41; đầu: 76/76 · 34/34)
| Chỗ vá | Đột biến |
|---|---|
| tinh.gopCaiDat — Kim Cương đọc luôn "chu" | BV-KHOA-KIM-CUONG-DOC |
| tinh.kiemCaiDat — không lưu Kim Cương ≠ chu | BV-KHOA-KIM-CUONG-LUU |
| tinh.cachLam — quản lý chỉ mat_khau khi cài ql | VS-CACH-LAM-QL-BO-CAI-DAT |
| amThanh — tiếng duyet_tien | BV-AM-DUYET-TIEN |
| duLieu.xinViec — chủ quán / quản lý (ql) không xin | BV-TU-LAM-DUOC |
| 076 — một yêu cầu chờ / khách | BV-UNIQUE-SDT |
| duLieu.kiemViec — trừ quá khả dụng lúc xin | BV-SO-DU-XIN |
| wallets.kiemChinhVi — lý do ≥ 3 ký tự | BV-KIEM-LY-DO-VI |
| membership.kiemHang — thu hồi khi không giữ | BV-THU-HOI-KHONG-CO-HANG |
| duong + duLieu — làm thẳng bằng mật khẩu chỉ khi cài ql | BV-QL-MAT-KHAU-QUYEN |
| duong — kiểm mật khẩu | BV-MAT-KHAU-XIN |
| duong — làm thẳng qua motLan (chống gửi trùng) | BV-MOT-LAN-LAM-THANG |
| duong — làm thẳng BẮT BUỘC mã lượt bấm | BV-BAT-BUOC-MA-GUI |
| duong — tra mã (daGhi) TRƯỚC phép kiểm theo trạng thái | BV-TRA-MA-TRUOC-KIEM · VS-KIEM-TRANG-THAI-TRUOC-TRA-MA |
| duong — kết quả lưu chống trùng gọn (không SĐT / tên) | BV-KET-QUA-GON |
| duong — lỗi trong giao dịch làm thẳng → rollback, không lưu mã | BV-LOI-LAM-THANG-KHONG-HUY |
| duong — thân băm không mật khẩu | VS-THAN-CO-MAT-KHAU |
| duong — quyền (cài đặt) trước mật khẩu | VS-QUYEN-SAU-MAT-KHAU |
| duLieu.xinViec — làm thẳng khi đang có yêu cầu chờ | BV-DANG-CHO-DUYET |
| duLieu.duyet — việc thật trong giao dịch duyệt | BV-LAM-VIEC-KHI-DUYET |
| duLieu.lamViec — số dư đổi từ lúc xin | BV-SO-DU-DA-DOI · VS-SO-DU-DA-DOI-MOT-CHIEU |
| wallets.chinhVi — trừ không quá khả dụng | BV-CHINH-VI-KHONG-AM |
| duLieu.lamViec — sổ ghi người duyệt + ghi chú người xin | VS-SO-VI-NGUOI-XIN · VS-GHI-CHU-THIEU-NGUOI-XIN |
| duLieu.lamViec — hạng đổi / thôi chỉ cấp từ lúc xin | BV-HANG-DA-DOI · BV-HANG-KIEM-LAI |
| duLieu.lamViec — huỷ gift qua huyThe | BV-HUY-GIFT-LAM |
| duLieu.lamViec / kiemViec — loại lạ không rơi vào nhánh huỷ gift | VS-LOAI-LA-LAM-HUY-GIFT · VS-LOAI-LA-KIEM-HUY-GIFT |
| xoaTaiKhoan — tự từ chối yêu cầu chờ | BV-XOA-TK-TU-CHOI |
| duLieu.tomTat — kêu mọi loại · để biết mọi loại · cach_lam cả nhân viên | VS-TOM-TAT-CHI-GIFT · BV-DE-BIET-LOAI-MOI · BV-CACH-LAM-NHAN-VIEN |
| duLieu.hop — chỉ loại gift đọc thẻ | VS-HOP-DOC-THE-MOI-LOAI |
| api.js · ViKhach · CapHang · GiftCardKhach · HoiPin · HopDuyet · CaiDatViec · ViecNoi | BV-API-XIN · VS-VI-NUT-CHI-QUYEN · BV-CAP-HANG-XIN · VS-GIFT-HUY-CHI-CHU · BV-HOI-PIN-MAT-KHAU · BV-HOP-MO-TA · BV-CAI-DAT-KHOA · VS-VIEC-NOI-KEU-GIFT |
| ViecNoi — kêu theo loại đầu tiên không im lặng trong MỌI id mới | VS-VIEC-NOI-CHI-ID-DAU |
| HopDuyet — cảnh báo hoàn tay khi duyệt huỷ gift | BV-HOP-CANH-BAO-HOAN-TAY |
| api.js — lamThang qua ghiTien · vanTay bỏ mat_khau | BV-LAM-THANG-GHI-TIEN · BV-VAN-TAY-MAT-KHAU |
| xinDuyet — đọc chung tom-tat theo người đăng nhập | VS-CACHE-BO-NGUOI |
| ViKhach / GiftCardKhach — đường mật khẩu báo trung theo CHONG-TRUNG-1 Câu 4 | VS-VI-MAT-KHAU-DONG-HOP · BV-GIFT-BAO-TRUNG |
| duLieu.xinViec — chốt quyền kiểm lại TRONG giao dịch (riêng) | VS-TX-BO-KIEM-QUYEN |
| duong — kiểm thân không trạng thái (kiemThan) TRƯỚC mật khẩu | BV-KIEM-THAN-TRUOC-MAT-KHAU |

## Soát độc lập — vòng 1 (`/ra-soat`, agent độc lập, 10.12) — chép nguyên văn

KHÔNG ĐẠT

Tóm tắt lời thường: hệ thống đúng ở phần chính (xin → duyệt ghi tiền đúng một lần, kiểm lại dữ liệu lúc duyệt, bài thử đỏ trên gốc 8/68, xanh trên HEAD 76/76, 34/34 đột biến BẮT, --day-du xanh PASS 217 · FAIL 0 · CẢNH BÁO 1 — mình không xem được cảnh báo vì đầu ra bị cắt), nhưng còn MỘT lỗi tiền thật: đường "quản lý làm thẳng chỉnh ví bằng mật khẩu" không có chống gửi trùng — mình đo được gửi lại đúng thân đó thì ví cộng HAI lần. Thêm: trang_thai.md chưa ghi kết quả cổng.

LỖI TÌM ĐƯỢC:
1. [TIỀN · K4 + K7] server/viec/duLieu.js:134–157 (xinViec nhánh tuLam) + server/viec/duong.js:58–70 + client/src/components/xinDuyet.js (lamBangMatKhau → viecApi.xin = api.post trần, không ma_gui) + ViKhach.jsx (chinhMatKhau) — đường cũ /wallets/adjust có CHONG-TRUNG-1 (máy chủ motLan, quầy api.ghiTien + ma_gui, client/src/utils/api.js:270–285, :372); đường mới "quản lý + mật khẩu" ghi ví qua V.chinhVi KHÔNG có cả hai. Phép DANG_CHO_DUYET (duLieu.js:146) chỉ tìm dòng 'cho', còn đường này chèn thẳng dòng 'duyet' → lần gửi thứ hai lọt. Đo thật (/tmp/claude-0/s/704172583543/scratchpad/thu_hai_lan.js gọi xinViec tuLam:true hai lần cùng thân): "lan1 ok · lan2 ok · so du 200000 (truoc 0) · 2 dong adjust". Tình huống thật: mạng Render→Turso rớt sau khi ghi, HoiPin đóng ô báo lỗi (loiKhac), quản lý bấm lại → ví cộng hai lần. Bài thử không có ca "gửi lại cùng lệnh làm thẳng". (Huỷ gift bằng mật khẩu an toàn: lần hai huyThe trả GIFT_DA_HUY.)
2. [NGHIỆM THU] viec/CAN-DUYET-2/trang_thai.md không có kết quả npm test / --day-du / node tu_chay/cong.js chay / /soat-bao-mat — phiếu C4 và LUAT §6.3 bắt ghi.
3. [K4 · ẩn — nhánh mặc định không chặn, đụng tiền] duLieu.js:126: lamViec — mọi loại không phải chinh_vi/kim_cuong rơi xuống G.huyThe(doi_tuong_id); duLieu.js:197 duyet gọi lamViec cho mọi loai !== 'in_gift'; kiemViec (:97–104) cũng rơi xuống nhánh gift. Phiếu đã báo trước HUY-LIEN-2 thêm huy_hoan_ngoai_may "cùng khuôn" → khi gộp, duyệt một yêu cầu loại đó sẽ HUỶ gift card có id = doi_tuong_id. Nên `if (y.loai === 'huy_gift')` tường minh + loại lạ trả lỗi.
4. [K4 / K1 — neo đột biến cũ] PR làm chết 7 neo của bộ đột biến việc cũ (so gốc vs HEAD bằng /tmp/claude-0/s/704172583543/scratchpad/neo_viecduyet1.py): VIEC-DUYET-1 BV-PIN-DUYET (duong.js nay khớp 2 lần, cần 1 — dòng xacNhan mới :66), VS-DE-BIET-LUON; TIEN-KHOA-2 VS-PIN-TRUOC-KIEM-DU-LIEU, VS-ADJUST-AM (refactor wallets.js); HANG-1 VS-cap-khong-pin, VS-thu-hoi-khong-pin, VS-cap-thieu-thang-vo-han (refactor membership.js). Phát hiện chỉ ghi 1/7 (VS-DE-BIET-LUON). Lưới đột biến của /adjust, /cap cũ nay chết im lặng.
5. [K1 — chú thích sai sau vá] server/routes/wallets.js:228 "trừ / sửa tiền tài khoản luôn cần PIN" (nay quản lý mật khẩu được); server/utils/giftCard.js:182 huyThe "chủ quán, đã qua PIN ở route" (nay cả quản lý mật khẩu + đường duyệt gọi); server/viec/duLieu.js:2 "hôm nay loại in_gift" và docstring duyet :188–191 chỉ tả in gift; server/viec/duong.js:8 duyệt "→ lệnh trạm in"; server/routes/membership.js:2–6 cấp hạng chỉ cap_hang + PIN.
6. [K1 — lệch kế hoạch đã duyệt, không ghi lại] ke_hoach P4: "quản lý làm thẳng đi qua đúng duLieu.duyet (kiemDuyet vẫn kiểm)" — code thật gọi thẳng lamViec (duLieu.js:153–156), chỉ chặn bằng cachLam === 'mat_khau' (tương đương về logic vì cachLam 'mat_khau' ⇒ duocDuyet, nhưng trang_thai không nói). Danh sách đột biến ke_hoach §3 (BV-CHOT-DK, BV-CHOT-CHANGES, VS-CHOT-SAU, BV-CONG-CU, VS-MK-CHU, BV-NUT-GUI…) khác bộ đã giao, không ghi lý do.
7. [K3 nhẹ] Hai ca xanh cả trên gốc vì chỉ so HTTP 400, không so `code`: "C2 dữ liệu sai" và "C4 loại lạ → 400" (trên gốc rơi vào nhánh in_gift, 400 "Chọn thẻ gift card"). Ca "C3 cài lại Chỉ chủ quán → 403" dùng chung khách K với yêu cầu rQl đang chờ — đột biến BV-QL-MAT-KHAU-QUYEN bị bắt vì 409 DANG_CHO_DUYET ≠ 403, không phải vì cổng (phép khác che đúng phép đang thử) → nên khách riêng.
8. [Nhẹ] client/src/components/ViecNoi.jsx:41 chỉ kêu theo loại của id mới ĐẦU TIÊN — đợt mới nhiều loại thì cờ im lặng / tiếng có thể sai.

NGHI NGỜ:
- server/utils/gioiHanMatKhau.js:7: soMatKhauNhanVien trả `phien` để "người gọi ghi có điều kiện theo số này"; xacNhan (duong.js:49–52) bỏ qua rồi đường làm thẳng ghi tiền ở giao dịch riêng (khuôn có sẵn từ đường duyệt cũ, nay dùng cho ghi ví).
- Huỷ gift qua đường xin: nhân viên (GiftCardKhach nhánh guiXin) và chủ quán duyệt từ xa (HopDuyet chỉ hiện mo_ta) đều không thấy câu "tiền KHÔNG tự hoàn — hoàn tay và ghi Đối soát" như đường PIN → dễ quên hoàn cho khách.
- Đối soát: chinh_vi vẫn ghi dòng 'adjust' → vẫn hiện ở phép DC "luôn CẦN XEM" (server/utils/doiSoat.js:395–398); huỷ gift nằm trong giftCard.soLieu có sẵn. Không có quy tắc đối soát MỚI riêng cho đường quản lý làm thẳng.
- Q1 "riêng ví: người xem được ví khách": máy chủ không kiểm view_customer_balance khi xin chinh_vi — hôm nay mọi vai trò đều có (server/database.js:1070/1083/1097) và ô quyền đã bỏ khỏi màn (server/utils/danhSachQuyen.js:7) nên chưa thành lỗi.

NGHIỆM THU: 15/17 mục có bằng chứng · mục thiếu: C4-cổng (npm test / build / --day-du / cong.js chay / /soat-bao-mat ĐẠT — trang_thai không ghi; --day-du người soát tự chạy thì xanh), C5 thử tay (việc của chủ quán, chưa làm). Có: C1 ba loại (C1a) · chinh_vi mặc định chu đổi được (C1b, C1c) · kim_cuong khoá (C1d, C1e, T8) · huy_gift (C1b, C1c) · C2 nút cũ + "Gửi chủ quán duyệt" (T3–T5, chỉ tĩnh) · một yêu cầu chờ / đối tượng (CÙNG LÚC ×3) · duyệt chạy hàm cũ ghi người xin + duyệt · kiểm lại lúc duyệt (SO_DU_DA_DOI, SO_DU_KHONG_DU, HANG_DA_DOI, KHONG_CO_HANG_DE_THU_HOI, HANG_KHONG_PHAI_CHI_CAP, GIFT_DA_NHAP) · duyệt hai lần → một ghi · C3 chủ quán PIN như cũ ([K5] ×4) · C3 quản lý ql mật khẩu · C4 đỏ trên gốc (chạy lại 8/68) · C4 ca mỗi loại · C4 đột biến + đối chứng (chạy lại 34/34, 76/76) · C4 ca K5.

Từng mục: (1) K3 — bài kiểm hành vi thật, không marker; T9 kiểm VẮNG `t.am?.in_gift`; tự đo thêm: cấp Kim Cương vô hạn → duyệt → thu hồi đúng (expires_at 9999-12-31…, 2 dòng); gửi lại lệnh làm thẳng → hai lần ghi (lỗi 1). (2) K4 — pos_yeu_cau ngoài duLieu.js: 076, xoaTaiKhoan.js:236, backup.js:84 và :226 (không khôi phục bảng — an toàn); soIn/choThe lọc in_gift; hop/tomTat đã sửa; ghiVi qua chinhVi chung /adjust + duyệt; ghiDongThe qua kiemHang chung /cap /thu-hoi + duyệt; huyThe chung /huy + duyệt + làm thẳng. Chưa xử lý: lỗi 1, 3, 4. Bài cũ chạy lại xanh: VIECDUYET1 94/0 · TIENKHOA2 29/0 · HANG1 145/0 · XOATK1 111/0 · AMTHANH1 152/0 · BAO1b 130/0. QUATANG1 đỏ 2 ca (D1, D2) — đỏ sẵn trên main (xoaTaiKhoan.js 2 chỗ pos_gift_card cả main lẫn HEAD), không do PR, bài không nằm trong bộ kiểm. (3) K5 — không chặn oan: in_gift không gửi loai → nhánh cũ (duong.js:55); chủ quán / nhân viên có quyền dùng PIN ở 4 route cũ; motLan /adjust giữ dấu vân tay `than`; khách chỉ có ở SX vẫn cấp hạng; hai khách khác nhau có yêu cầu riêng; ví chưa có dòng vẫn tạo. Kim Cương một yêu cầu chờ / SĐT đúng thiết kế. kiemChinhVi nay 400 khi SĐT không phải chuỗi (trước 500). (5) Đường tiền — du_lieu do máy chủ ghi từ dữ liệu đã kiểm (duLieu.js:81–105), lúc duyệt đọc lại CSDL (:111–127), kiểm lại trong cùng giao dịch với câu chốt có điều kiện + changes (:182–186, :192–200); không trường nào từ client lúc duyệt (customer_name như route cũ); riêng đường làm thẳng không chống trùng (lỗi 1). (6) P1 — một commit chạm client/src + dist (204f5554), bundle có chuỗi mới. (8) Đơn giản — duLieu.js:11–12 require routes/wallets.js + routes/membership.js: quy tắc dùng ≥ 2 chỗ (kiemChinhVi, chinhVi, kiemHang) nên ở server/utils/ (LUAT §3; nợ cũ: xoaTaiKhoan đã require ghiDongThe từ route); "loại theo SĐT" rải 4 chỗ (076 bắt buộc, xoaTaiKhoan.js:236 viết cứng, duLieu.js:243, xinViec) → nên một cờ trong tinh.LOAI (vd theoSdt); duLieu.js:102 chép bảng "trạng thái → mã lỗi" của huyThe (giftCard.js:186) → export một hàm dùng chung; xinDuyet.js useCachLam: mỗi lần mở ViKhach / CapHang / GiftCardKhach đều GET /viec/tom-tat (mở một khách = 3 lần, màn kết thúc bán thêm 1 / đơn; quản lý tom-tat còn đọc phiếu kho) → dùng chung một lần đọc; tinh.js:69 `tien` là hàm định dạng tiền thứ tư (doiSoat.js:61, giftCard.js:40, nhatKyDon.js:30).

CHƯA SOÁT ĐƯỢC: node tu_chay/cong.js chay và /soat-bao-mat (không chạy); giao dịch Turso "mở lười" thật (P26d — bài chạy libsql file cục bộ); mất mạng thật giữa ghi và trả lời (chỉ dựng bằng gọi thẳng hàm); giao diện điện thoại (C5) / bấm thật (không Chromium); gộp với HUY-LIEN-2; cảnh báo 1 của --day-du là gì.

BÀI HỌC:
- KHOÁ: mọi đường GHI tiền mới phải có ca "gửi lại đúng thân hai lần → đúng một dòng sổ"; bộ kiểm nên bắt lời gọi ghiVi / chinhVi mới nằm ngoài motLan mà không có khoá idempotent → đỏ.
- KHOÁ: refactor một route → tự chạy kiểm neo viec/*/dot_bien.py của MỌI việc cũ (gốc vs HEAD) — mở rộng viec/HOC-2b/kiem_neo.py thêm VIEC-DUYET-1, TIEN-KHOA-2, HANG-1… — ghi đủ neo chết vào Phát hiện.
- NGUYÊN TẮC (K4): hàm rẽ nhánh theo `loai` có làm việc tiền / thẻ thì KHÔNG có nhánh mặc định làm việc thật — loại lạ → lỗi. Thêm "đường tắt" (làm thẳng) cạnh đường cũ → chép luôn lớp chống trùng (motLan + ma_gui ở quầy).
- NGUYÊN TẮC (K3): ca chặn phải dùng đối tượng riêng để phép đang thử là phép DUY NHẤT có thể làm nó đỏ.

## Vòng sửa 1 (10.12, theo soát vòng 1)
Xử lý từng lỗi người soát báo:
1. **[TIỀN] làm thẳng không chống trùng** → `server/viec/duong.js` (POST /yeu-cau nhánh mật khẩu) bọc `duLieu.xinViec` trong `motLan` (CHONG-TRUNG-1,
   `server/utils/chongTrung.js`) với `ma_gui` + thân bỏ `mat_khau`; quầy `viecApi.lamThang` đi qua `api.ghiTien` (mã lượt bấm giữ trong sessionStorage,
   bấm lại cùng lệnh → `trung`). Tự bắt thêm: `vanTay` (khoá sessionStorage) trước đây chỉ bỏ `pin` → nay bỏ cả `mat_khau` (mật khẩu đăng nhập
   không nằm trong sessionStorage). Ca mới: "C3 gửi lại lệnh làm thẳng cùng ma_gui → 200 trung, ví +5.000 một lần"; T10 (tĩnh). Đột biến:
   BV-MOT-LAN-LAM-THANG · BV-LAM-THANG-GHI-TIEN · BV-VAN-TAY-MAT-KHAU.
2. **trang_thai thiếu kết quả kiểm** → ghi ở mục "Kiểm" dưới.
3. **[K4] nhánh mặc định rơi vào huỷ gift** → `lamViec` chỉ gọi `G.huyThe` khi `y.loai === 'huy_gift'`, loại khác → 400 YEU_CAU_KHONG_HOP_LE; `kiemViec`
   cũng vậy. Ca mới: duyệt một dòng `pos_yeu_cau` loại lạ trỏ vào thẻ gift có thật → 400, thẻ không huỷ / không in, yêu cầu vẫn chờ (trên gốc: 200 và
   thẻ bị IN — `lan_in` 1); `kiemViec` gọi thẳng với loại lạ + thân huỷ gift hợp lệ → loi 400 (route đã chặn loại lạ trước, nên chốt thứ hai chỉ thử được
   bằng gọi thẳng — đột biến VS-LOAI-LA-KIEM-HUY-GIFT lần đầu SỐNG vì vậy). Đột biến: VS-LOAI-LA-LAM-HUY-GIFT · VS-LOAI-LA-KIEM-HUY-GIFT.
4. **neo đột biến việc cũ chết** → đổi tên biến `sai` → `saiMk` ở nhánh mật khẩu của duong.js: neo VIEC-DUYET-1 BV-PIN-DUYET khớp lại đúng 1 lần.
   Còn 6 neo do việc này làm lệch (đo bằng đếm neo trên gốc 8a1b696f và HEAD — các neo lệch sẵn trên gốc không tính): ghi ở Phát hiện.
5. **chú thích sai** → sửa: wallets.js (/adjust), giftCard.js (huyThe), membership.js (đầu file), viec/duLieu.js (đầu file + duyet), viec/duong.js (đầu file).
6. **lệch kế hoạch không ghi** → ghi ở mục "Lệch kế hoạch" dưới.
7. **[K3] ca yếu** → "C2 dữ liệu sai" so `code` (SO_TIEN_KHONG_HOP_LE / CAN_LY_DO / SDT_KHONG_HOP_LE); "C4 loại lạ" so `code` + câu "Loại yêu cầu";
   "C3 cài lại Chỉ chủ quán → 403" dùng khách riêng (không còn yêu cầu chờ che phép).
8. **ViecNoi kêu theo id đầu** → chọn loại đầu tiên KHÔNG im lặng trong mọi id mới. Đột biến: VS-VIEC-NOI-CHI-ID-DAU.

Nghi ngờ của người soát:
- Cảnh báo "tiền KHÔNG tự hoàn" khi huỷ gift qua đường xin → thêm một dòng trên thẻ chờ của hộp Cần duyệt (HopDuyet, loại huy_gift); T7 khoá, đột biến
  BV-HOP-CANH-BAO-HOAN-TAY.
- `soMatKhauNhanVien` trả `phien` mà xacNhan không dùng: khuôn có sẵn của đường duyệt cũ (VIEC-DUYET-1), đường làm thẳng nay có thêm motLan — không đổi.
- Đối soát: dòng `adjust` của ví vẫn hiện ở phép DC "luôn CẦN XEM" (doiSoat.js — đọc theo `type = 'adjust'`), sổ ghi người làm + "xin: <tên>, yêu cầu #n";
  huỷ gift nằm trong số liệu gift card có sẵn. Không thêm quy tắc đối soát mới (phiếu không đòi).
- Q1 quyền xem ví: hôm nay mọi vai trò có `view_customer_balance` — chưa thành lỗi, không đổi.

Gợi ý đơn giản hoá KHÔNG làm, lý do:
- Dời kiemChinhVi / chinhVi / kiemHang sang `server/utils/`: đúng LUAT §3 nhưng dời là sửa thêm 2 route + bộ đột biến cũ (neo TIEN-KHOA-2, HANG-1 đã lệch
  thêm) — để việc sau, ghi Phát hiện.
- Cờ `theoSdt` trong tinh.LOAI: chỉ 2 loại, 076 phải viết cứng trong chỉ mục (SQL), xoaTaiKhoan viết cứng → cờ không bớt chỗ viết cứng nào.
- Bảng "trạng thái → mã lỗi" chép trong kiemViec: bộ đột biến QUA-TANG-1 neo đúng dòng huyThe / nhapMa — tách hàm làm chết neo cũ.
- `tien` định dạng thứ tư: ghi Phát hiện (gom một hàm là việc riêng).
- useCachLam đọc tom-tat nhiều lần: đã sửa — xinDuyet.js giữ một lần đọc chung 30 giây theo token (lỗi → bỏ giữ).

## Lệch kế hoạch đã duyệt (ghi theo soát vòng 1)
- P4: kế hoạch ghi "quản lý làm thẳng đi qua duLieu.duyet". Code: xinViec (tuLam) chèn dòng 'duyet' rồi gọi thẳng `lamViec` trong CÙNG giao dịch.
  Tương đương về quyền (cachLam 'mat_khau' chỉ khi vai trò manager + cài ql ⇒ duocDuyet) và gọn hơn một vòng chèn-chờ-rồi-chốt; nay thêm motLan.
- Danh sách đột biến kế hoạch §3 (BV-CHOT-DK, BV-CHOT-CHANGES, VS-CHOT-SAU, BV-CONG-CU, VS-MK-CHU, BV-NUT-GUI…) đặt theo bản phác; bộ thật đặt tên theo
  chỗ vá thật (bảng "Đột biến" trên). Câu chốt có điều kiện + changes của `chot` là code CŨ (VIEC-DUYET-1) — bộ cũ đã canh; việc này canh qua ca
  "duyệt hai lần CÙNG LÚC" mỗi loại (BV-LAM-VIEC-KHI-DUYET).

## Soát độc lập — vòng 2 (`/ra-soat`, agent độc lập, 10.12) — chép nguyên văn

KHÔNG ĐẠT

Tóm tắt: Vòng sửa 1 đã làm thật cả 8 lỗi. Bài thử đúng như báo: 80/80 xanh trên HEAD, 6 đạt · 74 hỏng trên gốc 8a1b696f. Mình chạy lại một đột biến của vòng sửa (BV-MOT-LAN-LAM-THANG) và nó bị bắt. Việc ví bị cộng hai lần ở đường "quản lý làm thẳng" đã được chặn.
Nhưng còn một lỗi trên đường ví mà vòng sửa tạo ra, mình đo được: quản lý làm thẳng một khoản TRỪ ví, mạng rớt, bấm lại cùng lệnh. Máy không trả "lệnh đã làm" mà trả lỗi 400 SO_DU_KHONG_DU. Tiền không bị trừ hai lần, nhưng nhân viên được báo sai là chưa làm được. Thêm: bảng chống trùng nay lưu SĐT và tên khách dạng chữ thường, trái với lời hứa của bảng này.

LỖI TÌM ĐƯỢC:
1. server/viec/duong.js:67-68 (kiểm dữ liệu chạy TRƯỚC motLan ở :73) + server/viec/duLieu.js:86-88 (kiểm khả dụng lúc xin) + duLieu.js:104 (thẻ đã huỷ → GIFT_DA_HUY).
   - Lỗi: gửi lại lệnh làm thẳng cùng ma_gui sau khi lần đầu ĐÃ ghi thì bị kiemViec chặn trước khi tới motLan, nên không trả `trung`.
   - Đo bằng /tmp/claude-0/s/704172583543/scratchpad/thu_lai_am.js:
     - Làm thẳng −30.000 khi số dư 30.000: "lan1 200 · lan2 400 SO_DU_KHONG_DU" (số dư 0, 1 dòng sổ).
     - Đối chứng /wallets/adjust cùng tình huống: "lan2 200 trung=true".
   - huy_gift theo code: lần hai trả 409 GIFT_DA_HUY thay vì trung (chưa chạy thử, đọc duLieu.js:104).
   - Quầy: ghiTien (api.js:271-285) giữ mã vì đang "chưa rõ" → HoiPin đóng ô và báo "Không thể giảm quá số dư khả dụng". Ví trên màn chưa tải lại (onDoi chỉ gọi khi thành công, ViKhach.jsx:65). Nhân viên tưởng chưa trừ được.
   - Chú thích duong.js:71 "gửi lại … trả kết quả lần đầu" và trang_thai "Vòng sửa 1" mục 1 nói sai với khoản trừ và huỷ gift.
   - Bài thử chỉ có ca gửi lại khoản CỘNG +5.000 (thu_CANDUYET2.js:274-280).
   - Khuôn: K4 (chép lớp chống trùng nhưng không chép đúng thứ tự của /adjust — /adjust chỉ kiểm thân không trạng thái trước motLan, wallets.js:235, còn khả dụng nằm TRONG motLan) + K3 (ca chỉ phủ nhánh cộng) + K1 (chú thích).
   - Mức: NẶNG (ví — báo sai việc đã ghi hay chưa; KHÔNG ghi hai lần).
   - Cách gọn: khi kiemViec hoặc cổng quyền ở route báo lỗi mà thân có ma_gui → tra pos_chong_trung (chỉ đọc, export daCo của chongTrung.js) trước khi trả lỗi. Thêm ca: "trừ đúng bằng số dư, gửi lại cùng ma_gui → 200 trung" và "huỷ gift làm thẳng, gửi lại → trung".
2. server/viec/duong.js:73-76 + server/utils/chongTrung.js:54.
   - Lỗi: kết quả lưu vào pos_chong_trung.ket_qua là cả `yeu_cau` (khach_sdt, du_lieu.ten, so_du, mo_ta có SĐT).
   - Đo: "pos_chong_trung viec/yeu-cau: 2 dong · co SDT: true · co ten: true".
   - Trái lời hứa ở nang_cap/070_chong_trung.js:2 ("không SĐT, không PIN"), backup.js:125 và chongTrung.js:9. Bảng này đi vào bản sao lưu, và xoá tài khoản (xoaTaiKhoan.js BANG_AN_DANH :38) không dọn nó — giữ 7 ngày. Các đường cũ (topup/adjust) chỉ lưu {success, balance, …}.
   - Khuôn: K4 (dùng lại khối có sẵn mà không giữ ràng buộc của nó) + K1 (chú thích chongTrung.js:2 chưa thêm đường viec/yeu-cau).
   - Mức: NẶNG mức thấp (dữ liệu khách; SĐT vốn cũng nằm ở pos_yeu_cau — đã ghi Phát hiện).
   - Cách gọn: thân trả của đường làm thẳng chỉ { success, yeu_cau: { id, trang_thai } } hoặc bỏ khach_sdt/du_lieu/mo_ta trước khi lưu; quầy báo câu chung khi trung.
3. client/src/components/ViKhach.jsx:65 (chinhMatKhau) + xinDuyet.js:44.
   - Lỗi: khi máy chủ trả `trung`, đường mật khẩu báo một thông báo nổi rồi ĐÓNG hộp. Đường PIN ngay trong cùng hộp (ViKhach.jsx:53-54) làm theo chủ quán chốt CHONG-TRUNG-1 Câu 4 (B) (api.js:379-384): câu VÀNG cauDaGhi có số dư đọc lại, hộp vẫn mở.
   - Khuôn: K4 (đường song song lệch luật đã chốt).
   - Mức: NHẸ (giao diện; tiền không đổi).
4. Lỗ bài thử — mình tự chạy 4 đột biến (/tmp/claude-0/s/704172583543/scratchpad/dot_bien_soat2.py, dùng lại máy chạy dot_bien.py), cả 4 SỐNG:
   - S2-LAM-THANG-LOI-KHONG-HUY: bỏ `huy: true` ở duong.js:75. Lỗi trong giao dịch làm thẳng sẽ KHÔNG rollback dòng 'duyet' đã chèn, và lưu mã kèm câu lỗi. Không ca nào đi qua nhánh này có ma_gui.
   - S2-THAN-CO-MAT-KHAU: không bỏ mat_khau khỏi thân băm ở duong.js:72 → băm SHA-256 không muối của thân có mật khẩu sẽ nằm trong CSDL và bản sao lưu.
   - S2-CACHE-BO-NGUOI: bỏ so khớp người đăng nhập ở cache xinDuyet.js:12.
   - S2-ROUTE-BO-KIEM-QUYEN: bỏ cổng quyền trước mật khẩu ở duong.js:64 → người không làm thẳng được vẫn tốn lượt gõ mật khẩu. Chỉ có đột biến gộp hai vế (BV-QL-MAT-KHAU-QUYEN).
   - Khuôn: K3. Mức: NHẸ (code hiện đúng, chỉ thiếu khoá).
5. viec/CAN-DUYET-2/trang_thai.md "Vòng sửa 1" mục 2 ghi "ghi ở mục Kiểm dưới" nhưng file không có mục "Kiểm" — K1, NHẸ (chờ phiên chính ghi).

NGHI NGỜ:
- duong.js:61: tuLam = "có trường mat_khau". Chủ quán gửi kèm mat_khau nhận 403 với câu "bấm Gửi chủ quán duyệt" — câu sai người. Chỉ xảy ra khi gọi tay; màn không gửi.
- Lần gửi lại sau khi chủ quán đổi cài đặt về "Chỉ chủ quán" trả 403 thay vì trung (đo: "DOI CAI DAT GIUA: lan2 403 KHONG_CO_QUYEN"). Cùng gốc với lỗi 1.
- Đường làm thẳng nhận lệnh KHÔNG có ma_gui: hai lần gửi = hai lần ghi (đo: "+5000 x2 · so du 10000 · dong 2"). Giống thiết kế CHONG-TRUNG-1 ("không gửi mã → như trước"), nhưng đây là cửa MỚI, không có quầy cũ nào phải giữ tương thích → có thể bắt buộc ma_gui.
- Q1 "riêng ví: người xem được ví khách": máy chủ không kiểm view_customer_balance khi xin chinh_vi. Hôm nay mọi vai trò đều có quyền này (database.js:1070/1083/1097) và ô quyền đã bỏ khỏi màn (danhSachQuyen.js:7) → chưa thành lỗi.
- T3–T10 là dò chuỗi nguồn (không Chromium). VS-VIEC-NOI-CHI-ID-DAU chỉ bị bắt bởi regex T9, không khoá hành vi.

Từng mục soát:
(1) K3:
- Bài chạy trên gốc: 6 đạt · 74 hỏng (mình chạy lại). 6 ca xanh trên gốc đều là ca "route cũ giữ nguyên" — đúng phải xanh.
- Bài kiểm HÀNH VI (số dư, số dòng sổ, trạng thái yêu cầu), không marker; marker suông không làm xanh được.
- Hai ca yếu của vòng 1 nay so `code` (thu_CANDUYET2.js:181, :421). Ca 403 "cài lại chu" dùng khách riêng Kr (:293).
- Lỗ: lỗi 1 và 4.
(2) K4:
- grep `loai ===|!==` trong server/viec + client Viec/ViecNoi → 22 chỗ. Nhánh loại lạ nay tường minh ở duLieu.js:99 và :128-129. duyet → lamViec (:200-201) trả lỗi cho loại lạ, có rollback (ca :436). tinh.moTa :78 có nhánh mặc định chỉ để hiển thị.
- pos_yeu_cau dùng ở 6 file server/client (duLieu, 067, 076, xoaTaiKhoan, backup, HopDuyet) — đều đã xét.
- motLan có 4 chỗ gọi (damages, topup, adjust, viec). Chỉ chỗ viec đặt kiểm trạng thái trước motLan và lưu dữ liệu khách → lỗi 1, 2.
(3) K5 — mọi luồng hợp lệ đi qua điều kiện mới:
- in_gift không gửi loai → nhánh cũ (duong.js:58, :82).
- Chủ quán ở 4 route cũ bằng PIN (ca :233, :356, :399).
- Nhân viên có adjust_balance + PIN (:237).
- Quản lý (ql) + mật khẩu (:272, :395).
- Nhân viên / quản lý (chu) xin (:169, :179).
- Khách chỉ có ở SX cấp hạng (kiemHang không đòi pos_customers).
- /adjust: thân băm giữ đúng khoá và thứ tự cũ (wallets.js:241) → mã đang dở lúc triển khai vẫn khớp.
- /thu-hoi vẫn ghi soThang null (membership.js kiemHang: viec !== 'cap' → null).
- Không thấy luồng nào bị chặn oan, trừ lần gửi lại ở lỗi 1.
(5) Đường tiền:
- du_lieu do máy chủ tính (duLieu.js:84-106); so_du đọc CSDL (:89).
- Lúc duyệt không lấy trường nào từ client: đọc lại số dư (:117-118), hạng (:122-124), thẻ (huyThe giftCard.js:184-190), cùng giao dịch với câu chốt có điều kiện + changes (:186-188).
- `customer_name` từ client như route cũ. Không thấy tin số client gửi.
(6) P1: client/src đổi ở 204f5554 và 4a3155f1, cả hai commit có client/dist. Sau 4a3155f1 không commit nào đụng client/src. Bundle index-De6N_eaC.js có chuỗi mới ("Lệnh này đã làm từ lần bấm trước", "hoàn tay cho khách và ghi Đối soát."). So băm dist: chờ --day-du của phiên chính.
(7) Nghiệm thu: xem dòng dưới.
(8) Đơn giản:
- xinDuyet.js:8-18 dựng cache tom-tat riêng 30 giây, trong khi useViec (ViecNoi.jsx) đã hỏi /viec/tom-tat theo nhịp. Hơn nữa tom-tat của chủ/quản lý còn đọc phiếu kho + "để biết" chỉ để lấy cach_lam. Gọn hơn: lấy cach_lam từ nhịp hỏi sẵn có (context của useViec), hoặc một GET nhẹ chỉ trả cach_lam.
- duong.js:62-79 lặp cổng quyền + kiemViec mà xinViec cũng làm lại (duLieu.js:138-145). Chấp nhận được vì mục đích là không tốn lượt mật khẩu, nhưng chính chỗ lặp này gây lỗi 1.
- Đối soát: không có quy tắc đối soát MỚI cho đường quản lý tự chỉnh ví bằng mật khẩu (LUAT §5 "tính năng tiền mới phải kèm quy tắc đối soát"). Dòng 'adjust' vẫn rơi vào phép DC "luôn CẦN XEM" (doiSoat.js — theo trang_thai, mình chưa đọc lại dòng). Nên ghi rõ đây là quyết định, hoặc thêm cột "người làm qua mật khẩu quản lý" ở DC.
- Các chỗ đơn giản hoá vòng 1 đã nêu và trang_thai đã ghi lý do không làm (dời kiemChinhVi/kiemHang sang utils, hàm tien thứ tư): giữ ở Phát hiện, không tính lỗi.

Đã xác nhận 8 lỗi vòng 1:
1. Ghi ví hai lần: ĐÃ SỬA — cộng gửi lại → trung (ca :277; đột biến BV-MOT-LAN-LAM-THANG mình chạy: BẮT). Còn lỗi 1 mới (khoản trừ / huỷ gift).
2. Ghi kết quả cổng: chờ phiên chính.
3. Loại lạ: ĐÃ SỬA (duLieu.js:99, :128-129; ca :427, :436).
4. Neo đột biến cũ: BV-PIN-DUYET khớp 1 lần (đếm grep). 6 neo còn lại ghi Phát hiện.
5. Chú thích sai: ĐÃ SỬA (wallets.js:228-230, giftCard.js:182-183, membership.js:7-8, duLieu.js:2/:192, duong.js:5-10). Chỉ còn chongTrung.js:2 chưa nói tới đường viec.
6. Lệch kế hoạch: đã ghi lại.
7. Ca yếu: ĐÃ SỬA.
8. ViecNoi kêu theo id đầu: ĐÃ SỬA (ViecNoi.jsx:42-43).

NGHIỆM THU: 21/23 mục có bằng chứng · mục thiếu: C4-cổng (npm test / build / --day-du / /ra-soat / /soat-bao-mat / cong.js chay — chờ phiên chính) · C5 thử tay (chủ quán).
Có bằng chứng (số dòng của thu_CANDUYET2.js):
- C1 ba loại: C1a :139. chinh_vi chu đổi được: C1b/C1c :142/:146. kim_cuong khoá (máy chủ + màn): C1d/C1e/C1f :150-154 + T8. huy_gift: C1b/C1c.
- C2: nút cũ + "Gửi chủ quán duyệt" (T3–T5, chỉ tĩnh) · một yêu cầu chờ / đối tượng (:173, :176, :320, :375) · duyệt có xác nhận lại (PIN / mật khẩu, :189/:289) · chạy đúng hàm cũ (chinhVi / kiemHang+ghiDongThe / huyThe) · ghi người xin + người duyệt (:196, :199, :327, :381) · kiểm lại lúc duyệt (:209, :221, :336, :342, :348, :386) · duyệt hai lần / hai người → một lần ghi (:194, :289, :327, :381).
- C3: chủ quán PIN như cũ (:233, :356, :399) · quản lý ql mật khẩu (:272, :395).
- C4: đỏ trên gốc (6/74, mình chạy lại) · mỗi loại xin→duyệt→một lần · từ chối không đổi (:213, :350, :389) · quản lý duyệt khi chu → 403 (:189, :322, :378) · Kim Cương không đổi sang ql (:150) · route cũ không quyền → 403/PIN (:230, :353, :391) · đột biến 41 + đối chứng (đếm --liet-ke 41; trang_thai ghi 41/41) · ca K5.

CHƯA SOÁT ĐƯỢC:
- Chạy trọn 41 đột biến (chỉ chạy 1 của bộ + 4 của mình).
- Kiểm 6 neo đột biến việc cũ ghi ở Phát hiện (chưa chạy viec/HOC-2b/kiem_neo.py).
- Turso thật / giao dịch mở lười, mất mạng thật giữa ghi và trả lời (mình dựng lại bằng gửi hai lần).
- Bấm thật trên điện thoại (C5, không Chromium).
- So băm dist với src (--day-du ở phiên chính).
- Gộp với HUY-LIEN-2.
- Lần gửi lại huy_gift chỉ suy từ code (duLieu.js:104), chưa đo.
- Dòng doiSoat.js về phép DC chưa đọc lại trong lượt này.
- Ghi chú: script nháp thu_lai_am.js thay xác thực bằng bản giả (người dùng lấy từ header thử) — không đụng khoá thật.

BÀI HỌC:
- KHOÁ: mọi đường ghi tiền / thẻ có ma_gui phải có ca "gửi lại cùng mã sau khi đã ghi" cho TỪNG chiều (cộng, trừ sát số dư, huỷ). Ca so `trung === true`, không chỉ "không ghi thêm".
- KHOÁ: bài thử hoặc bộ kiểm canh pos_chong_trung.ket_qua không chứa SĐT (giữ lời hứa của bước 070).
- NGUYÊN TẮC (K4): chép lớp chống trùng thì chép cả THỨ TỰ — trước motLan chỉ kiểm thân (không trạng thái); kiểm theo trạng thái CSDL (số dư, thẻ, yêu cầu chờ) phải nằm sau lần tra mã, nếu không lần gửi lại bị chặn bởi chính kết quả của lần đầu.
- NGUYÊN TẮC (K4): dùng lại một khối có ràng buộc đã hứa ("không SĐT, không PIN") thì đọc lời hứa đó và kiểm thứ mình đưa vào có giữ được không.

## Vòng sửa 2 (10.12, theo soát vòng 2)
1. **[VÍ] gửi lại khoản trừ / huỷ gift bị báo lỗi thay vì "đã làm"** → `server/viec/duong.js` nhánh làm thẳng: tra mã lượt bấm (`daGhi` — hàm chỉ đọc
   mới export ở `server/utils/chongTrung.js`, cùng `daCo` + băm của motLan) TRƯỚC mọi phép kiểm theo trạng thái; bỏ phép `kiemViec` đứng trước motLan
   (xinViec đã kiểm dữ liệu + trạng thái TRONG giao dịch, lỗi → rollback, không lưu mã). Thứ tự nay: loại → mã bắt buộc → tra mã → quyền (cài đặt) →
   mật khẩu → motLan(xinViec). Sửa luôn câu sai ở mục "Vòng sửa 1" số 1: trước vòng 2, "gửi lại trả kết quả lần đầu" chỉ đúng cho khoản CỘNG.
   Ca mới: trừ đúng bằng số dư rồi gửi lại → 200 trung; huỷ gift gửi lại → 200 trung; gửi lại sau khi chủ quán đổi cài đặt về "Chỉ chủ quán" → 200
   trung (nghi ngờ 2 của người soát). Đột biến: BV-TRA-MA-TRUOC-KIEM · VS-KIEM-TRANG-THAI-TRUOC-TRA-MA.
2. **[DỮ LIỆU KHÁCH] kết quả lưu chống trùng có SĐT / tên** → đường làm thẳng chỉ trả (và lưu) `{ success, yeu_cau: { id, loai, trang_thai } }`;
   chongTrung.js đầu file ghi rõ "kết quả lưu cũng không SĐT / tên khách". Ca: danh sách trắng khoá của câu trả lời + `pos_chong_trung.ket_qua`
   không chứa SĐT / tên. Đột biến: BV-KET-QUA-GON.
3. **ViKhach đường mật khẩu đóng hộp khi trung** → `chinhMatKhau` đi qua chính `xong(...)` của đường PIN (trung → câu VÀNG cauDaGhi, hộp mở;
   thành công → báo + đóng, onDoi đọc lại số dư vì đường này không trả số dư); `xinDuyet.lamBangMatKhau` chỉ trả kết quả, nơi gọi báo;
   GiftCardKhach báo "đã huỷ từ lần bấm trước". T11 (tĩnh). Đột biến: VS-VI-MAT-KHAU-DONG-HOP · BV-GIFT-BAO-TRUNG.
4. **4 đột biến SỐNG của người soát** → thêm ca + đột biến: lỗi trong giao dịch không lưu mã (gửi lại sau khi hết yêu cầu chờ → làm thật; BV-LOI-LAM-THANG-KHONG-HUY);
   gửi lại gõ mật khẩu KHÁC vẫn trung (mật khẩu không thuộc thân băm; VS-THAN-CO-MAT-KHAU); T2 khoá đọc chung theo người đăng nhập (VS-CACHE-BO-NGUOI);
   cài "Chỉ chủ quán" + gõ SAI mật khẩu → 403 không phải 400 (VS-QUYEN-SAU-MAT-KHAU).
5. **thiếu mục Kiểm** → mục "## Kiểm" dưới.
Nghi ngờ: đường làm thẳng không mã → nay BẮT BUỘC `ma_gui` (400 KHOA_GUI_SAI; cửa mới, quầy luôn gửi qua api.ghiTien) — ca + BV-BAT-BUOC-MA-GUI.
"Chủ quán gửi kèm mat_khau → câu sai người": chỉ gọi tay, màn không gửi — để nguyên. Cache tom-tat: giữ — useViec (Layout.jsx gọi cho mọi người đăng nhập) giữ kết quả trong state của
Layout, không có context; dùng lại phải dựng context mới qua Layout, nhiều dòng hơn bộ đọc chung ~10 dòng ở xinDuyet.js; đối soát: dòng 'adjust' của đường mới vẫn vào phép DC "luôn CẦN XEM" (doiSoat.js — câu đọc
`type = 'adjust'`), ghi chú sổ có "xin: <tên>, yêu cầu #n" — không thêm quy tắc mới, ghi rõ là quyết định của việc này.

## Soát độc lập — vòng 3 (`/ra-soat`, agent độc lập, 10.12 — vòng soát CUỐI) — chép nguyên văn

KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không lỗi nào đụng tiền, điểm, ví hay bảo mật trong code; đủ điều kiện làm vòng sửa 4 theo LUAT §6.5)

Tóm lại: cả 5 lỗi của vòng 2 đã được sửa trong code thật. Gửi lại khoản trừ ví hoặc lệnh huỷ gift nay nhận "đã làm" (200 trung). Kết quả lưu chống trùng không còn SĐT hay tên khách. Đường mật khẩu ở ViKhach nay báo trùng như đường PIN. Mình không tìm ra cửa nào ghi tiền hai lần, cũng không thấy lộ dữ liệu. Còn lại 4 lỗi nhẹ: một chốt quyền trong giao dịch chưa có bài thử khoá, kiểm dữ liệu nay chạy sau mật khẩu, và hai câu trong trang_thai sai với thực tế.

LỖI TÌM ĐƯỢC:
1. server/viec/duLieu.js:140 — Đường làm thẳng có hai chốt quyền: chốt ở route (duong.js:70) và chốt kiểm lại trong giao dịch ở xinViec (`if (tuLam && cach !== 'mat_khau') return 403`). Chốt thứ hai đỡ trường hợp chủ quán đổi cài đặt về "Chỉ chủ quán" đúng lúc lệnh đang đi giữa route và giao dịch, nhưng không ca nào khoá nó. Mình đặt đột biến riêng S3-TX-BO-KIEM-QUYEN (thay dòng này bằng `if (false) return`), chạy bằng /tmp/claude-0/s/704172583543/scratchpad/dot_bien_soat3.py: SỐNG, bài vẫn xanh trọn. Đột biến BV-QL-MAT-KHAU-QUYEN có tắt dòng này nhưng tắt chung với chốt route, nên không đo được riêng chốt này. Cách khoá: thêm một ca gọi thẳng `duLieu.xinViec(tx, { tuLam: true, vaiTro: 'manager' … })` khi loại đang cài "chu" → mong 403 KHONG_CO_QUYEN, không ghi gì (cùng khuôn ca "kiemViec gọi thẳng", thu_CANDUYET2.js:471). Khuôn K3. Mức NHẸ (code đúng, chỉ thiếu khoá).
2. server/viec/duong.js:59–75 — Vòng sửa 2 bỏ hẳn phép `kiemViec` đứng trước motLan. Bỏ như vậy là đúng với phần kiểm theo trạng thái (số dư, thẻ), nhưng bỏ luôn cả phần kiểm thân không trạng thái (SĐT, số tiền, lý do, việc cấp/thu hồi, lý do huỷ). Nay thân sai chỉ bị báo sau khi đã kiểm mật khẩu, nên gõ sai mật khẩu kèm thân sai vẫn tính một lần sai vào bộ đếm. Cách này lệch khuôn của /adjust (wallets.js:236–238: kiểm dữ liệu trước, PIN sau, "gõ sai không tốn lượt"). Cách gọn: gọi phần kiểm thân không trạng thái (kiemChinhVi, kiemLyDoHuy, kiểm `viec`) trước xacNhan. Phần trạng thái vẫn để trong xinViec như hiện nay. Khuôn K4. Mức NHẸ.
3. viec/CAN-DUYET-2/trang_thai.md:299 — Ghi "mục '## Kiểm' dưới" nhưng file không có mục đó (grep "## Kiểm" chỉ ra đúng dòng 299, file hết ở dòng 304). Câu này sai lần thứ hai, giống lỗi 5 vòng 2. Khuôn K1. Mức NHẸ; phần ghi kết quả là việc chờ phiên chính.
4. viec/CAN-DUYET-2/trang_thai.md:32 — Mục Phát hiện ghi chú thích ở doiSoat.js là "ngoài Phạm vi, chỉ là chữ". Sai: phiếu có `server/utils/**` trong Phạm vi. Chú thích ở server/utils/doiSoat.js:395 "điều chỉnh ví (PIN chủ quán, sổ ví 'adjust')" vẫn sai, vì nay còn đường duyệt và đường quản lý gõ mật khẩu. Cùng loại với lỗi 5 vòng 1 (chú thích sai sau vá), nay lại kèm một lý do không đúng để bỏ qua. Khuôn K1. Mức NHẸ.

NGHI NGỜ:
- Trả "trung" trước khi kiểm quyền và mật khẩu (duong.js:68–69). Mình thấy không lộ gì đáng kể và không cho ai ghi được gì:
  - Câu trả lời chỉ có { success, yeu_cau: { id, loai, trang_thai }, trung }.
  - Muốn nhận được phải có đúng mã (UUID ngẫu nhiên, nằm trong sessionStorage của chính tab đó) và đúng thân.
  - Đường này không bao giờ ghi.
  - Mọi người đã đăng nhập (kể cả nhân viên) đều nhận được nếu có đủ hai thứ trên. Điều này đúng với Câu 5 A của CHONG-TRUNG-1 ("khác người vẫn là đã ghi").
  - Câu 409 KHOA_GUI_DA_DUNG (cho biết một mã đã có) đòi đoán được UUID.
  - Lần gửi lại gõ sai mật khẩu vẫn nhận 200 "đã làm". Đây là chủ ý, có ca khoá ở thu_CANDUYET2.js:295.
- Cửa đua giữa daGhi (ngoài giao dịch) và motLan (tra lại trong giao dịch): không thấy cửa nào ghi hai lần.
  - daGhi chỉ là lối tắt chỉ đọc. Nếu nó tra trúng thì kết quả đó đã được ghi chắc chắn.
  - Nếu tra trượt vì lần đầu chưa ghi xong thì lệnh đi tiếp. Tới motLan, câu đầu giao dịch tra lại mã (chongTrung.js:54); kho không xếp hàng giao dịch thì lệnh đụng khoá chính và cả giao dịch rollback (:65).
  - Trường hợp xấu nhất: chủ quán đổi cài đặt đúng vào khe hẹp đó, lần gửi lại nhận 403 thay vì trung. Tiền không đổi, quầy vẫn giữ mã.
  - Turso thật chưa kiểm (đã ghi CHƯA KIỂM ở chongTrung.js:9).
- GiftCardKhach.jsx:77: lý do huỷ hỏi lại bằng `window.prompt` trống mỗi lần bấm. Bấm lại sau mất mạng mà gõ lý do khác đi thì sinh mã mới, máy chủ trả 409 GIFT_DA_HUY "Mã này đã bị huỷ" (giftCard.js:25) thay vì "đã huỷ từ lần bấm trước". Câu báo vẫn đúng sự thật, không đụng tiền. Ca :439 chỉ phủ trường hợp thân giống hệt.
- Hành vi màn ở đường mật khẩu (ViKhach: báo trùng mà hộp vẫn mở; GiftCardKhach: báo trùng) chỉ được khoá bằng dò chuỗi (T11). Bài thu_CHONGTRUNG1.js đã dựng màn ViKhach thật bằng esbuild, không cần Chromium, nhưng chỉ cho đường PIN. Có thể mở rộng sang đường mật khẩu.
- Đối soát: không có quy tắc mới cho đường quản lý tự làm. Dòng 'adjust' vẫn vào phép DC "luôn CẦN XEM" (doiSoat.js:398 đọc mọi `type = 'adjust'`), huỷ gift nằm trong giftCard.soLieu. trang_thai:303–304 ghi đây là quyết định của việc, nhưng chưa có chủ quán xác nhận (LUAT §5).

Từng mục soát:
(1) K3 — bài thử:
- Mình chạy lại trên HEAD: 88/0. Trên bản gốc main 8a1b696f: 6 đạt · 82 hỏng; 6 ca xanh trên gốc đều là ca route cũ giữ nguyên, đúng ra phải xanh.
- Bài kiểm hành vi thật (số dư, số dòng sổ, `trung === true`, danh sách trắng khoá của câu trả lời và của pos_chong_trung.ket_qua ở :289), không dò marker; gắn marker suông không làm xanh được.
- Đột biến mình chạy: VS-KIEM-TRANG-THAI-TRUOC-TRA-MA, BV-KET-QUA-GON, BV-LOI-LAM-THANG-KHONG-HUY đều BẮT, có đối chứng 88/88 xanh. Bộ có 51 tên (--liet-ke).
- Đột biến riêng của mình: S3-DA-GHI-SAU-QUYEN BẮT (bị ca :335 bắt), S3-DA-GHI-THAN-RONG BẮT (bị ca :295 bắt), S3-TX-BO-KIEM-QUYEN SỐNG (lỗi 1).
(2) K4 — đường song song:
- motLan có 4 chỗ gọi: damages.js:181, wallets.js:216, wallets.js:241, duong.js:75.
- Chỉ đường viec làm thẳng phải tra mã trước phép kiểm theo trạng thái; ba đường cũ trước motLan chỉ kiểm thân.
- Kết quả lưu của cả 4 đường không có SĐT hay tên: topup {success, balance, amount}, adjust {success, balance, adjusted}, damages {success, message}, viec gọn.
- Vòng sửa 2 chỉ THÊM daGhi và chú thích vào chongTrung.js, motLan không đổi. Thân băm của /adjust giữ đúng khoá và thứ tự cũ (wallets.js:241). thu_CHONGTRUNG1 mình chạy trên HEAD: 57/0.
- /topup và damages không bị nhánh này đụng.
- Có 2 chỗ gọi lamBangMatKhau (ViKhach.jsx:67, GiftCardKhach.jsx:85), cả hai đã tự báo khi trùng. CapHang chỉ gọi guiXin vì Kim Cương bị khoá "chu".
(3) K5 — luồng hợp lệ qua cổng "bắt buộc mã":
- Màn chỉ đi tới đường làm thẳng qua viecApi.lamThang, và lamThang luôn đi qua api.ghiTien (api.js:619, :271–285).
- Mã là randomUUID, hoặc chuỗi dự phòng Date.now()-base36 khoảng 25 ký tự; cả hai khớp MAU_MA_GUI.
- guiXin, xin in (HopXinIn) và duyệt không gửi mat_khau, nên không chịu cổng này.
- Không thấy luồng nào bị chặn oan. Riêng gọi tay thiếu mã thì nhận 400 KHOA_GUI_SAI thay vì 403.
(4) K1: lỗi 3 và 4. Các câu còn lại của "Vòng sửa 2" khớp code:
- Thứ tự loại → mã → tra mã → quyền → mật khẩu → motLan: duong.js:60, :64, :68, :70, :73, :75.
- Kết quả gọn: duong.js:79.
- daGhi: chongTrung.js:36.
- useViec nằm trong state của Layout: Layout.jsx:103.
(5) Đường tiền:
- Số dư lúc xin đọc từ CSDL (duLieu.js:89); lúc duyệt đọc lại số dư (:117), hạng (:122) và thẻ (huyThe), trong cùng giao dịch.
- Số tiền điều chỉnh là số người nhập (giống /adjust), không phải giá. Không trường tiền nào được tin theo client.
(6) P1:
- Commit cuối chạm client/src là 2f32d888; f1547351 build lại dist sau đó.
- Bundle index-CuMlpf_8.js có chuỗi mới "đã huỷ từ lần bấm trước" (1 lần), không còn chuỗi cũ "Lệnh này đã làm từ lần bấm trước".
- So băm dist với src: chờ --day-du của phiên chính.
(8) Đơn giản:
- duong.js:57–89: một handler gánh ba nhánh (xin in, xin, làm thẳng). Tách nhánh làm thẳng thành hàm có tên sẽ dễ đọc hơn.
- daGhi chỉ có ích khi lần gửi lại gõ khác mật khẩu, hoặc cài đặt đã đổi giữa hai lần gửi; phần kiểm trạng thái motLan đã tự lo. Đáng giữ (3 dòng).
- Đối soát: xem NGHI NGỜ.

NGHIỆM THU: 22/24 mục có bằng chứng · mục thiếu: C4-cổng (npm test / build / --day-du / /ra-soat / /soat-bao-mat / cong.js chay — chờ phiên chính) · C5 thử tay (việc của chủ quán).
Có bằng chứng (số dòng của thu_CANDUYET2.js):
- C1: ba loại :147; chinh_vi mặc định chu, đổi được :150/:154; Kim Cương khoá, máy chủ từ chối đổi :158/:161/:162; màn khoá T8; huy_gift :150/:154.
- C2:
  - nút cũ + "Gửi chủ quán duyệt": T3–T5 (chỉ tĩnh);
  - một yêu cầu chờ mỗi đối tượng: :181/:184/:359/:414;
  - duyệt có xác nhận lại: :202/:317;
  - chạy đúng hàm cũ: chinhVi, kiemHang + ghiDongThe, huyThe;
  - ghi người xin + người duyệt: :204/:207/:366/:420;
  - kiểm lại lúc duyệt: :217/:229/:375/:381/:387/:425;
  - duyệt hai lần → một lần ghi: :202/:317/:366/:420.
- C3: chủ quán PIN như cũ :241/:395/:443; quản lý cài ql gõ mật khẩu :284/:435.
- C4:
  - đỏ trên gốc: 6/82, mình chạy lại;
  - mỗi loại xin → duyệt → ghi một lần: :212/:366/:420;
  - từ chối không đổi gì: :221/:389/:428;
  - quản lý duyệt khi "chu" → 403: :197/:361/:417;
  - Kim Cương không đổi sang ql: :158;
  - route cũ không quyền → 403 / PIN: :238/:392/:430;
  - đột biến 51 + đối chứng: mình chạy 3 tên + 3 riêng;
  - ca K5: :187/:241/:245/:338/:395/:443.

CHƯA SOÁT ĐƯỢC:
- Chạy trọn 51 đột biến (chỉ chạy 3 tên trong bộ + 3 đột biến riêng).
- So băm dist bằng --day-du (phiên chính).
- Turso thật / giao dịch mở lười, và mất mạng thật giữa lúc ghi và lúc trả lời.
- Bấm thật trên điện thoại (C5).
- Gộp với HUY-LIEN-2.
- Hành vi màn của đường mật khẩu khi chạy thật (chỉ có dò chuỗi).

BÀI HỌC:
- KHOÁ: mỗi chốt quyền kiểm lại trong giao dịch (chống chuyện đổi cài đặt giữa chừng) cần một ca gọi thẳng hàm và một đột biến chỉ tắt riêng chốt đó; đột biến gộp hai vế không chứng minh từng vế.
- NGUYÊN TẮC (K4): dời phép kiểm ra sau lần tra mã thì chỉ dời phần đọc TRẠNG THÁI. Phần kiểm thân không trạng thái giữ trước mật khẩu/PIN như khuôn /adjust, không bỏ cả khối.
- NGUYÊN TẮC (K1): ghi "ngoài Phạm vi" phải đối chiếu danh sách Phạm vi của phiếu; trang_thai hứa "mục X dưới" thì mục đó phải có trong cùng commit.

## Vòng sửa 4 (10.12 — LUAT §6.5: hết 3 vòng soát, lần soát cuối chỉ còn lỗi NHẸ → sửa đúng các lỗi lần soát nêu, không gọi agent soát nữa)
1. **chốt quyền trong giao dịch chưa khoá** → ca mới "C3 (K4) xinViec gọi thẳng: quản lý làm thẳng khi đang Chỉ chủ quán → loi 403 KHONG_CO_QUYEN, không ghi";
   đột biến chỉ tắt riêng chốt đó: VS-TX-BO-KIEM-QUYEN.
2. **thân sai báo sau mật khẩu** → `duLieu.kiemThan(loai, b)` (mới, chỉ gọi lại kiemChinhVi / kiemLyDoHuy — không đọc CSDL) chạy ở route SAU quyền,
   TRƯỚC mật khẩu (khuôn /adjust); phần trạng thái vẫn trong xinViec sau lần tra mã. Kim Cương không làm thẳng được nên không có nhánh. Ca mới "C3 cài ql:
   thân sai (lý do 2 ký tự) + mật khẩu sai → 400 CAN_LY_DO". Đột biến: BV-KIEM-THAN-TRUOC-MAT-KHAU.
3. **mục "## Kiểm" hứa mà không có** → có ở cuối file (cùng commit với báo cáo).
4. **chú thích doiSoat.js** → Phạm vi có `server/utils/**` (lời Phát hiện cũ "ngoài Phạm vi" sai) → sửa chú thích phép DC: điều chỉnh ví gồm /adjust (PIN),
   duyệt yêu cầu và quản lý gõ mật khẩu, ghi chú sổ có "xin: <tên>, yêu cầu #n".
Nghi ngờ vòng 3 không sửa (không phải lỗi; ghi để chủ quán biết): trả "đã làm" trước mật khẩu là chủ ý (cần đúng mã ngẫu nhiên của tab + đúng thân, không
ghi gì); GiftCardKhach hỏi lại lý do bằng window.prompt — gõ lý do khác là lệnh khác, máy chủ báo đúng "Mã này đã bị huỷ"; đối soát đường mới: dùng phép DC
có sẵn — ghi ở Phát hiện để chủ quán xác nhận khi xem (không chặn giao việc).
SOÁT LẦN CUỐI: chat soát thay

## Kiểm (trên code cuối — cb47fe60, vòng sửa 4)
- `node cong_cu/thu_CANDUYET2.js`: 90 đạt · 0 hỏng · tổng 90 ca. Trên gốc 8a1b696f: 6 đạt · 84 hỏng (`bang_chung_do.txt` lần 5; 6 ca xanh là route cũ giữ nguyên).
- `python3 viec/CAN-DUYET-2/dot_bien.py`: đối chứng 90/90 xanh, 53/53 BẮT.
- `npm test -- --day-du`: PASS 217 · FAIL 0 · CẢNH BÁO 1 — gồm "dist đã commit KHỚP với src hiện tại" và thu_CANDUYET2 xanh. Cảnh báo duy nhất:
  "route GET có lệnh ghi (1) — packages.js:196" — file việc này không đụng (có sẵn trên gốc).
- Bài cũ liên quan, chạy trên code cuối: VIEC-DUYET-1 94/0 · XOA-TK-1 111/0; trong bộ kiểm: TIENKHOA2, HANG1, CHONGTRUNG1, AMTHANH1, BAO1b xanh.
- Vòng sửa 4 không đụng `client/src/` → dist giữ bản f1547351 (`index-CuMlpf_8.js`), --day-du so băm khớp.

## Soát bảo mật (`/soat-bao-mat`, 10.12 — agent tìm độc lập + agent lọc riêng)
Số lỗi: 1 trước lọc · 0 sau lọc (agent lọc chấm Vuln 1 = 4/10 < 8 → bỏ: số thật luôn hiện ở cuối chuỗi, thẻ không cắt chữ (index.css flex-wrap,
không overflow), máy chủ ghi đúng số đã lưu và kiểm số dư lúc duyệt, người xin hiện tên trên thẻ và trong sổ ví; ô lý do tự do cũng gây hiểu lầm được
ở mọi hệ duyệt — là làm cứng, không phải lỗ cụ thể). Ghi làm cứng ở `## Phát hiện`.

Báo cáo bước tìm (chép nguyên văn, trước lọc):

````markdown
# Soát bảo mật nhánh `viec/CAN-DUYET-2` (mốc `4d9c40b^`..HEAD)

Mình tìm thấy một chỗ yếu đáng nêu, mức Trung bình, độ tin cậy 6/10, tức là dưới ngưỡng 8/10 mà lời nhắc yêu cầu. Bước lọc nên quyết có giữ nó hay không. Ngoài chỗ đó, mình không thấy lỗ hổng nào đạt chuẩn: không có lối vượt quyền, không lộ PIN hay mật khẩu, không có SQL injection.

---

# Vuln 1: Thẻ duyệt chỉnh ví hiện sai số tiền vì tên khách do nhân viên tự gõ (giả mạo nội dung trên màn duyệt): `server/viec/tinh.js:642` (nguồn ở `server/routes/wallets.js:192`, hiển thị ở `client/src/pages/Viec/HopDuyet.jsx:97`)

* **Mức:** Trung bình · **Độ tin cậy:** 6/10 (0.65)
* **Mô tả:**
  - `kiemChinhVi` lấy `ten: b.customer_name || null` thẳng từ thân yêu cầu (`wallets.js:192`). Máy chủ không tra lại tên từ dữ liệu khách và không giới hạn độ dài.
  - Mọi nhân viên đã đăng nhập đều xin được `chinh_vi` qua `POST /api/pos/viec/yeu-cau` (`duong.js:57-86`). Giá trị đó lưu vào `pos_yeu_cau.du_lieu.ten` (`duLieu.js:387`).
  - `tinh.moTa` dựng chuỗi `Chỉnh ví ${sdt} (${d.ten}): ${+/-}${tien(so_tien)}` (`tinh.js:642`).
  - Thẻ trong hộp Cần duyệt chỉ hiện số tiền qua đúng chuỗi `mo_ta` này (`HopDuyet.jsx:97`). Không có ô số tiền riêng.
  - Vì vậy người xin chèn được một "số tiền giả" nằm ngay chỗ người duyệt đọc số tiền. Khi chủ quán gõ PIN, máy chủ ghi `d.so_tien` thật vào ví (`duLieu.js:416`, gọi `V.chinhVi`).
  - Dòng thông báo "để biết" gửi chủ quán cũng dùng chuỗi `mo_ta` này (`duLieu.js:521`, `ViecNoi.jsx:77`).
* **Kịch bản khai thác:**
  1. Nhân viên (không có `adjust_balance`, không biết PIN) gửi `POST /api/pos/viec/yeu-cau` kèm `{loai:'chinh_vi', phone:'<SĐT người quen>', amount: 5000000, customer_name:'Lan): +50.000đ', reason:'khách nạp nhầm, hoàn lại'}`.
  2. Thẻ duyệt hiện: **"Chỉnh ví 09xx (Lan): +50.000đ): +5.000.000đ"**. Với tên dài hơn (đệm ký tự), số thật bị đẩy xuống cuối hoặc xuống dòng.
  3. Chủ quán đọc "+50.000đ", gõ PIN, và ví được cộng 5.000.000đ.
  - Đây đúng là loại gian lận nội bộ mà luật "chỉnh ví luôn cần PIN chủ quán" (TIEN-KHOA-2) muốn chặn.
  - Lý do độ tin cậy chỉ 6/10: số thật vẫn nằm trong chuỗi, nên cần người duyệt đọc lướt mới thành công.
* **Khuyến nghị:**
  - Máy chủ không lưu `customer_name` client gửi vào `du_lieu`. Tra tên từ `pos_customers` hoặc `pos_wallets` theo SĐT đã chuẩn hoá, hoặc bỏ tên khỏi `mo_ta`.
  - Nếu vẫn giữ tên thì cắt độ dài và đặt ở cuối chuỗi.
  - Trả `so_tien` thành trường riêng để thẻ duyệt và ô xác nhận PIN hiện số tiền ở chỗ cố định, tách khỏi chữ người xin gõ.

---

## Những gì đã soát, không thấy lỗ hổng đạt chuẩn

**Quyền làm thẳng và quyền duyệt**
- `duong.js:57-86`:
  - `tuLam` chỉ đi tiếp khi `cachLam(role, cd) === 'mat_khau'` (quản lý và loại đang cài `ql`). Phép này kiểm trước khi hỏi mật khẩu, và `xinViec` kiểm lại trong giao dịch (`duLieu.js:435-440`).
  - Nhân viên hoặc chủ quán gửi kèm `mat_khau` → 403. Chủ quán hoặc quản lý (khi loại cài `ql`) gửi xin thường → 409 `TU_LAM_DUOC`.
- `tinh.js:606, 618, 626`: Kim Cương có `khoaAiDuyet:'chu'`. Cả `gopCaiDat` (đọc dòng cũ trong CSDL) lẫn `kiemCaiDat` (`PUT /cai-dat`) đều không mở được cho quản lý. Mặc định của `chinh_vi` và `huy_gift` là `chu`, và chỉ chủ quán đổi được, phải có PIN (`duong.js:119-127`).
- `duLieu.js` (hàm `kiemDuyet`, `chot`, `duyet`):
  - Chặn tự duyệt: `nguoi_xin === nguoi` → 403, câu chốt có thêm `nguoi_xin <> ?`.
  - `duocDuyet` được kiểm cả ngoài lẫn trong giao dịch.
  - Bước duyệt chạy `lamViec` trong cùng giao dịch với câu chốt.

**Dữ liệu dùng khi duyệt**
- `lamViec` (`duLieu.js:410-427`) dùng `du_lieu` máy chủ đã kiểm lúc xin, không dùng thân yêu cầu lúc duyệt:
  - Kiểm lại số dư (`SO_DU_DA_DOI`) và hạn hạng (`HANG_DA_DOI`).
  - `huyThe` kiểm lại trạng thái thẻ.
  - Loại lạ thì không làm gì.
- `kiemViec` (`duLieu.js:379-404`) dùng chung các hàm kiểm của route cũ: `kiemChinhVi`, `kiemHang` (bắt hạng `chi_cap`), `kiemLyDoHuy`.
- Các route cũ vẫn giữ quyền + PIN:
  - `/wallets/adjust`: `wallets.js:142-183`.
  - `/membership/cap` và `/membership/thu-hoi`: `membership.js:102-124`.
  - `/gift-card/:id/huy`: `gift-card.js:141` (chiChuQuan + PIN).

**Bí mật, chống gửi trùng, đoán mã**
- `chongTrung.js`, hàm `daGhi`, `motLan`:
  - Phần băm thân yêu cầu bỏ `mat_khau` và `ma_gui` (`duong.js:63`).
  - Kết quả lưu chỉ có `{id, loai, trang_thai}`.
  - `daGhi` chạy trước bước kiểm quyền, nhưng chỉ trả lại kết quả cũ, không ghi gì, nên không lộ dữ liệu.
- Phía quầy:
  - `api.js` (hàm `vanTay`) bỏ `pin` và `mat_khau` khỏi khoá lưu sessionStorage.
  - Diff `client/src` không có `dangerouslySetInnerHTML`.
- Lượt đoán PIN và mật khẩu đi qua bộ đếm có sẵn (`kiemPinChuQuan`, `soMatKhauNhanVien`, `duong.js:52-55`).

**Truy vấn SQL**
- `duLieu.js:505-516` (`tomTat`): danh sách `IN (...)` chỉ ghép dấu `?` sinh từ khoá hằng của `tinh.LOAI`.
- Nâng cấp `076_yeu_cau_du_lieu.js` và `xoaTaiKhoan.js:235-237` dùng tham số.
- `hop` (`duLieu.js:251-260`) không trả mã gift card đầy đủ, chỉ `ma_cuoi`.
````

Báo cáo sau lọc: không còn lỗ hổng nào (0).

SOÁT BẢO MẬT: ĐẠT

## Cổng (`node tu_chay/cong.js chay . 4d9c40b^ HEAD viec/CAN-DUYET-2`, cây sạch, HEAD ed45a98d)
✓ CỔNG CHẠY ĐẠT

## Báo cáo (CLAUDE.md §7)
```
VIỆC:        CAN-DUYET-2 — đưa 3 việc khoá PIN (chỉnh ví tay · cấp/thu hồi Kim Cương · huỷ gift card) vào Cần duyệt (pos_yeu_cau)
ĐÃ SỬA:      server/viec/tinh.js — LOAI thêm chinh_vi / kim_cuong (khoaAiDuyet 'chu') / huy_gift; gopCaiDat + kiemCaiDat khoá Kim Cương; cachLam (quản lý mat_khau khi cài ql); moTa
             server/viec/duLieu.js — kiemThan / kiemViec / xinViec (làm thẳng: kiểm quyền lại TRONG giao dịch) / lamViec (gọi chinhVi · kiemHang+ghiDongThe · huyThe) / duyet / tomTat / hop
             server/viec/duong.js — POST /yeu-cau nhánh làm thẳng: loại → ma_gui bắt buộc → daGhi → quyền → kiemThan → mật khẩu → motLan(xinViec), kết quả gọn
             server/routes/wallets.js — tách kiemChinhVi / chinhVi (route /adjust giữ PIN như cũ); membership.js — tách kiemHang; gift-card.js + utils/giftCard.js — kiemLyDoHuy / huyThe dùng chung
             server/utils/chongTrung.js — daGhi (chỉ đọc); amThanh.js — tiếng duyet_tien; xoaTaiKhoan.js — tự từ chối yêu cầu chờ (Q9); doiSoat.js — chú thích DC
             server/nang_cap/076_yeu_cau_du_lieu.js — cột du_lieu + ux_yeu_cau_cho_sdt (một yêu cầu chờ / khách)
             client/src: xinDuyet.js (mới), ViKhach · CapHang · GiftCardKhach (nút "Gửi chủ quán duyệt" / mật khẩu quản lý), HoiPin, HopDuyet (cảnh báo hoàn tay huỷ gift),
             CaiDatViec (Kim Cương khoá), ViecNoi (một tiếng), utils/api.js (lamThang qua ghiTien, vanTay bỏ mat_khau); dist build lại (f1547351)
BÀI THỬ:     cong_cu/thu_CANDUYET2.js 90 ca — gốc 8a1b696f: 6 đạt · 84 hỏng (6 ca route cũ giữ nguyên); HEAD: 90/0. Bài cũ đổi vì hành vi chủ quán duyệt đổi:
             thu_AMTHANH1 (152) · thu_BAO1b (130, ca D2c2 đỏ trên gốc). Đột biến 53/53 BẮT, đối chứng 90/90.
ĐÃ RÀ K4:    grep "pos_yeu_cau" ngoài viec/ → 076, xoaTaiKhoan.js, backup.js (nhãn — Phát hiện); grep "motLan(" → 4 chỗ gọi (damages, wallets ×2, duong) — chỉ đường viec
             cần tra mã trước kiểm trạng thái, kết quả lưu cả 4 không SĐT/tên; grep "lamBangMatKhau" → 2 chỗ (ViKhach, GiftCardKhach) đều báo trùng; mỗi chỗ gọi
             chinhVi / kiemHang / huyThe (route cũ + duyệt + làm thẳng) có ca riêng.
CHƯA KIỂM:   Turso thật (giao dịch mở lười, mất mạng giữa ghi và trả lời — bài chạy libsql file); bấm thật trên điện thoại (C5 — chủ quán thử tay; máy không có
             Chromium, hành vi màn đường mật khẩu chỉ khoá bằng dò chuỗi T11); gộp với HUY-LIEN-2; neo đột biến 6 tên của việc cũ đã chết (Phát hiện, ngoài Phạm vi);
             đối soát đường mới dùng phép DC có sẵn — chờ chủ quán xác nhận.
GIT:         ed45a98d CAN-DUYET-2: soát vòng 3 + vòng sửa 4, mục Kiểm, soát bảo mật (1 trước lọc / 0 sau lọc — ĐẠT) vào trang_thai
             0fe99beb CAN-DUYET-2: bằng chứng đỏ lần 5 (90 ca)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học
```

## Nghiệm thu — đếm từng mục
- C1 ba loại + mặc định + Kim Cương khoá (máy chủ + màn): thu_CANDUYET2 nhóm C1 + T8; đột biến BV-KHOA-KIM-CUONG-DOC / -LUU. CÓ.
- C2 nút cũ + "Gửi chủ quán duyệt" · một yêu cầu chờ / đối tượng · duyệt chạy đúng hàm cũ · ghi người xin + người duyệt · kiểm lại lúc duyệt · duyệt hai lần → một lần ghi:
  nhóm C2 + T3–T5; đột biến BV-UNIQUE-SDT, BV-LAM-VIEC-KHI-DUYET, BV-SO-DU-DA-DOI, BV-HANG-DA-DOI, BV-HUY-GIFT-LAM, VS-SO-VI-NGUOI-XIN. CÓ.
- C3 chủ quán PIN như cũ · quản lý cài ql gõ mật khẩu: nhóm C3 (route cũ + làm thẳng, chống gửi trùng, kiemThan trước mật khẩu, chốt quyền trong giao dịch). CÓ.
- C4 đỏ trên gốc (6/84) · mỗi loại xin → duyệt → ghi một lần · từ chối · quản lý duyệt khi "chu" → 403 · Kim Cương không đổi sang ql · route cũ không quyền → 403/PIN ·
  đột biến 53/53 + đối chứng · ca K5 · npm test / build / --day-du · /ra-soat (3 vòng + vòng sửa 4 chat soát thay) · /soat-bao-mat ĐẠT · cong.js chay: ✓ CỔNG CHẠY ĐẠT (HEAD ed45a98d).
- C5 thử tay: việc của chủ quán (3 thao tác dưới).
=> 4/5 mục máy có bằng chứng; C5 chờ chủ quán.

Thử tay cho chủ quán (điện thoại):
1. Đăng nhập tài khoản quản lý → mở một khách thử → Ví → điều chỉnh +10.000đ, lý do bất kỳ → bấm "Gửi chủ quán duyệt".
2. Đăng nhập chủ quán → Việc › Cần duyệt → thấy thẻ "Chỉnh ví … +10.000đ" (có tiếng báo) → Duyệt, gõ PIN.
3. Mở lại ví khách thử: số dư +10.000đ, lịch sử ví có MỘT dòng điều chỉnh ghi "xin: <tên quản lý>".

## Bài học
- KHOÁ (đã làm, trong Phạm vi): chốt quyền kiểm lại TRONG giao dịch có ca gọi thẳng `xinViec` + đột biến chỉ tắt riêng chốt đó (VS-TX-BO-KIEM-QUYEN) —
  vòng 3 bắt đột biến gộp hai vế (BV-QL-MAT-KHAU-QUYEN) không chứng minh từng vế.
- KHOÁ (đề xuất, ngoài Phạm vi): `viec/<MÃ>/dot_bien.py` của việc cũ chết neo im lặng khi việc sau dời code (6 neo ở đây). Đề xuất cho bộ khung (sau
  khai trương — khung đóng băng): cổng chạy `kiem_neo` của MỌI việc cũ có file đụng tới, ✗ khi một neo khớp 0 lần trên HEAD mà khớp 1 lần trên gốc.
- NGUYÊN TẮC (K4 — đề xuất thêm vào KHUON_LOI.md): dời phép kiểm ra sau lần tra mã chống trùng thì chỉ dời phần đọc TRẠNG THÁI; phần kiểm thân không trạng
  thái giữ TRƯỚC mật khẩu / PIN như khuôn /adjust (vòng 2 bỏ cả khối → vòng 3 bắt "gõ sai mật khẩu kèm thân sai tốn một lượt").
- NGUYÊN TẮC (K4/K7 — đề xuất): đường ghi tiền MỚI dùng chống trùng thì "gửi lại" phải trả "đã làm" cho MỌI loại (cộng, trừ đúng bằng số dư, huỷ) — ca thử
  gửi lại cho khoản làm thay đổi điều kiện của chính nó (vòng 2: trừ hết số dư rồi gửi lại báo lỗi thay vì trung); kết quả lưu chống trùng không chứa dữ liệu khách.
- NGUYÊN TẮC (K1 — đề xuất): ghi "ngoài Phạm vi" phải đối chiếu danh sách Phạm vi của phiếu; hồ sơ hứa "mục X dưới" thì mục đó phải có trong CÙNG commit
  (sai 2 lần ở việc này: doiSoat.js, mục "## Kiểm").
- BỎ: bài C3 để huy_gift ở "ql" làm nhóm sau đỏ oan — thứ tự ca trong một bài, tự bắt ngay, một lần.
- BỎ: kho mây mở nông làm 3 bài đọc lịch sử git đỏ "bad revision" — `--unshallow` đã có trong skill bước 1.3, một lần.
- Người gác chặn trong việc này: B-PHANTICH (python heredoc → viết file nháp rồi chạy), B-CHUONGTRINH (Monitor `until` → chờ thông báo), B-CD-VITRI (cd giữa lệnh),
  B-MANOI (script nháp nhắc đường dẫn được bảo vệ → dùng grep đọc), CC-LA (SendMessage không trong danh sách) — đều làm theo hướng dẫn, không lách.

HEAD ĐÃ KIỂM: ed45a98d

## Chat POS bàn 50 — ghép main 9f8471d9 (11.12.2026)
- Xung đột với GIAO-VIEC-1 (đã gộp main): `server/viec/tinh.js` giữ cả 3 loại mới + `giao_viec`, export hợp hai bên; `CaiDatViec.jsx` ô Ai duyệt `{!l.khongDuyet && …disabled={!laChu || !!l.khoaAiDuyet}}`;
  `duLieu.js` tomTat `loaiYc` bỏ loại `khongDuyet` (giao_viec ở bảng riêng — trước đó chỉ thêm một vế IN vô hại).
- Bài cũ khoá danh sách trắng (LUAT §6.7): `thu_CANDUYET2.js` C1a 5 → 6 loại (thêm `giao_viec`), vẫn so BẰNG. Số ca không đổi.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 1aeaa58b
- Cổng lần 1 (d28a185f) ĐỎ A13: trùng số bước 076 (main có `076_giao_viec.js`) → NANG_CAP_HONG kéo theo 11 bài. Đánh lại `078_yeu_cau_du_lieu.js` (+ chú thích đầu file, neo `dot_bien.py`).
HEAD ĐÃ KIỂM: 98f51100
