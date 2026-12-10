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
- `server/utils/doiSoat.js` chú thích phép DC ghi "điều chỉnh ví (PIN chủ quán…)" — nay còn đường duyệt / quản lý mật khẩu; ngoài Phạm vi, chỉ là chữ.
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

## Đột biến (`python3 viec/CAN-DUYET-2/dot_bien.py` — sau vòng sửa 1: đối chứng 80/80 xanh, 41/41 BẮT; trước đó 76/76 · 34/34)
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
