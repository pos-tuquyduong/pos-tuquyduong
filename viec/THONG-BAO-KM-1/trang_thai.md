# THONG-BAO-KM-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/THONG-BAO-KM-1 · cây sạch · HEAD 5191c25 = FETCH_HEAD 5191c25 (không kéo; kho nông `true`, không cần tải thêm).
- `git log --oneline -3`:
  - 5191c25 PHIEU: THONG-BAO-KM-1 — Phạm vi: thư mục QuanLy
  - 01c8531 PHIEU: THONG-BAO-KM-1 — bảng gửi thông báo cho khách (chờ duyệt kế hoạch)
  - 8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
- Mốc cổng: 01c8531 (commit `PHIEU:` đầu tiên) · main 8a1b696.

## Tiến độ
- 08.12 — bước 2 (đọc) xong; bước 3: viết `ke_hoach.md`, agent phụ soát kế hoạch. Phiếu "CHỜ DUYỆT KẾ HOẠCH" → commit, push, DỪNG.
- Máy KHÔNG mở được demo (người gác chặn công cụ đọc artifact) — kế hoạch dựa theo mô tả B7 của phiếu.

- 08.12 — agent phụ chỉ đọc soát kế hoạch (4 câu): bắt 1 lỗi lời (Q8a trái B7), 7 ca thiếu, 8 lỗ thiết kế / đường song song (settings.js ghi mọi
  khoá với manage_settings; khách bị xoá hẳn; công tắc tắt nuốt lời rút đồng ý; hàng đợi 200 việc; gửi tiếp sau khởi động lại vượt giờ im lặng / ngày).
  Máy đã kiểm lại bằng code và gộp hết vào `ke_hoach.md` mục 7 + Q9. Chờ chủ quán duyệt.
- 08.12 — chủ quán chuyển bổ sung của chat POS (thư App iPhone + App KH): dạng tin APNs (không badge / content-available, trường riêng ngoài aps),
  không chèn dữ liệu nhạy cảm, câu xin phép một công tắc — ghi vào `ke_hoach.md` mục 8 + 3 ca, 3 đột biến. Vẫn chờ duyệt.
- 08.12 tối — kéo 319718b (tư liệu thư App KH 08.12e, chủ quán duyệt 19:02). VIẾT LẠI `ke_hoach.md` bản 3: hai công tắc (don_hang / uu_dai), hộp tin
  (GET /thong-bao, POST /thong-bao/:id/cham), `mo` mở rộng, trần 2, tiêu đề 40 / nội dung 120; chia đợt 1 (trước 20:00 09.12) / đợt 2 (sau khai trương);
  11 câu hỏi có đề xuất. Lệch thư ghi rõ: mã món / chương trình của POS là chữ thường có `_` (thư ghi chỉ chữ in hoa); POS chưa có "mã giảm giá công khai".
  Vẫn chờ duyệt.
- 08.12 tối — agent phụ soát bản 3: gộp vào `ke_hoach.md` mục 7 (cửa hộp tin trong `server/thong_bao/`, giữ `loai`, Q9 dùng `updated_at` của
  `tb_bat`, phân biệt đang gửi / gửi dở bằng `nhip_luc`, ghép tin đơn theo SĐT hiện tại, chỉ mục + xoá dòng > 30 ngày). Máy đã đọc lại `settings.js:286-292`,
  `xoaTaiKhoan.js:55`. Vẫn chờ duyệt.
- 08.12 tối — kéo 6822f9b (tư liệu chủ quán 19:34). VIẾT LẠI `ke_hoach.md` bản 4: một màn theo demo bản 4 (Gợi ý hôm nay · Sắp gửi · Đã gửi + báo cáo ·
  Tự động; tấm Gửi 2 bước), đếm mở không danh tính / mỗi máy một lần / tách nền tảng, 8 luật cấu trúc (bảng loại tin, thư mục luat/, nhomKhach.js, mo.js,
  kenh/, hangSo.js, 3 bảng số liệu, trường hợp đồng tuỳ chọn). Giữ chia đợt; 12 câu hỏi. Vẫn chờ duyệt.
- 08.12 tối — agent phụ soát bản 4; máy đọc lại `database.js:585`, `thu_HOPDONG_KH.js:427`, `thongTinQuan.js:33-44` rồi gộp vào bản 4:
  - Q9 bỏ cách dùng `updated_at` (mọi lần Lưu đều làm mới mốc, sai dạng giờ) → nhịp ghi lúc công tắc chuyển tắt → bật, lưu trong CSDL;
  - gửi thử chỉ chủ quán + chuẩn hoá SĐT quán;
  - `cham` kiểm công tắc / tuổi tin, % mở chỉ tính chạm từ màn khoá;
  - kiểm lại `mo` lúc gửi; hằng số kênh dời sang `hangSo.js` (tránh `require` vòng);
  - màn đọc số luật / tham số nhóm từ máy chủ; khối Tự động đợt 1 chỉ một dòng;
  - thêm `thu_HOPDONG_KH.js` vào bài cũ phải sửa; thêm 14 ca, 6 đột biến; "lặp lại" ghi vào đợt 2.
  Vẫn chờ duyệt.

## Phiên 10.12 (làm tiếp sau khi chủ quán duyệt kế hoạch)
- Bước 1.1–1.4: nhánh viec/THONG-BAO-KM-1 · cây sạch · HEAD 23ee633 = FETCH_HEAD 23ee633 (không kéo).
- `git log --oneline -3`:
  - 23ee633 PHIEU: THONG-BAO-KM-1 — chủ quán trả lời bổ sung 10.12 16:26
  - cd10160 PHIEU: THONG-BAO-KM-1 — chủ quán duyệt kế hoạch 10.12 (câu 2 làm ô chỉnh + bỏ giới hạn giờ, câu 3 gửi bù trừ ưu đãi đã hết, câu 12 có nút Sửa)
  - 5f039d2 PHIEU: THONG-BAO-KM-1 — B12 ưu đãi chung cho khách chưa đăng nhập (chủ quán 10.12 14:34)
- Ghép main: KHÔNG làm được — `git fetch origin main` bị người gác chặn `[GIT-KEO]`, luật `GIT-LENH` ghi "gộp là việc của chủ quán". Xem Câu hỏi C1.
- Kế hoạch bản 5 (đầu `ke_hoach.md`): gộp trả lời chủ quán 16:10 + bổ sung 16:26 + B8–B12. Làm tiếp bước 1 (máy chủ + hợp đồng), không chờ duyệt lại.

- Bước 1 (máy chủ + hợp đồng) — làm 10.12:
  - Bài thử mới `cong_cu/thu_THONGBAOKM1.js` viết TRƯỚC, đỏ trên gốc (3 đạt · 33 hỏng — `bang_chung_do.txt`), xanh trên code đã vá 130 đạt · 0 hỏng.
  - Code: bước `076_thong_bao_km.js`; mục `server/thong_bao/` (9 tệp); sửa `utils/thongBao.js`, `routes/kh/thietBi.js`, `routes/kh/index.js`, `index.js`,
    `danhSachQuyen.js`, `settings.js`, `backup.js`; hợp đồng v48 (số tạm).
  - `npm test` lần đầu đỏ 9 bài — 3 bài do kho nông (đã `git fetch --unshallow`), còn lại lỗi THẬT của mình: (1) đưa 6 bảng vào danh sách chặn khôi phục →
    `tb_km_loai` luôn có dòng mẫu nên MỌI tệp sao lưu bị chặn (SAOLUU2, KHO1, KHO2b) → đổi sang bỏ qua trang; (2) chép chèn dòng làm dời chú thích
    VIEC-DUYET-1 trong `index.js` (NDAPI1) — rà toàn diff, chỉ chỗ đó; (3) chú thích nhắc tên bảng sổ đồng ý chính sách (DONGY1 T1b); (4) chú thích tên danh sách
    trang tiền đứng trước chỗ khai báo (P17 C1b); (5) chú thích "21:00–08:00" giống số dòng cứng (E15). Danh sách trắng QUYENRA1 + số dòng NDAPI1 sửa theo
    LUAT §6.7. Sau sửa: `npm test` PASS 211 · FAIL 0 · CẢNH BÁO 2 (cũ: packages.js GET-ghi; số dòng cứng 6 → về 5 sau khi sửa chú thích).
  - Bài cũ sửa: `thu_HOPDONG_KH.js` (bản mới xanh trên gốc → thêm ca v48 đỏ trên gốc, §6.9), `thu_QUYENRA1.js`, `thu_NDAPI1.js` — đều đỏ trên gốc, xanh trên mới.
- Người gác: `B-BIMAT-CHU` (chạy bài có chữ khoá trước khi commit) · `B-PHANTICH` (lệnh chạy script phải đứng riêng) · `GIT-ADD` (thư mục) · `B-DICHCHU` (đích
  ghi là biến) · `GIT-LENH` (worktree) · `SED-I` — đều làm lại đúng hướng dẫn.


## Đột biến bước 1 (`python3 viec/THONG-BAO-KM-1/dot_bien.py` — đối chứng xanh 131 đạt · 0 hỏng; 45/45 BẮT, 10.12)
Lần chạy đầu 42/44: SỐNG BV-GIANH-NHAN (không ca nào chạy hai vòng gửi song song → thêm G6l, xuất `guiTin`) và VS-NEN-TANG (ca G8j tên nói "iPhone chưa báo" mà
dữ liệu không kiểm khách đó — K3; và luật nền tảng viết hai chỗ JS / SQL — K4 → gom về `H.NEN_TANG_CHUA_BAO` + `tinh.NEN_TANG_SQL`, thêm VS-NEN-TANG-RIENG).

| Chỗ vá | Đột biến |
|---|---|
| trần tin / ngày `nhomKhach.js` TRANG_THAI_NHAN, cauKhach (chặn trên ngày) | BV-TRAN-NGAY · VS-TRAN-KHONG-CHAN-TREN |
| vị từ máy ưu đãi + mốc bật lại `nhomKhach.js` mayUuDai | BV-MAY-UU-DAI · BV-BAT-LAI |
| bỏ khách XOA- · nhóm lâu chưa ghé | BV-XOA-KHACH · BV-LAU-DON-CUOI |
| giờ yên lặng lúc tạo `duLieu.js` taoTin | BV-GIO-YEN-GUI-NGAY · BV-DOI-HEN · BV-HEN-QUA-KHU |
| giờ yên lặng lúc gửi `gui.js` | BV-YEN-TRONG-VONG · BV-YEN-BAT-DAU |
| giờ yên lặng `tinh.js` trongGioYen · cài đặt kiemCaiDatKm | VS-YEN-BIEN · BV-BO-GIO-YEN · VS-TOI-DA-6 |
| lỡ giờ / công tắc / chỗ mở lúc tới giờ `gui.js` | BV-LO-GIO-VONG · BV-LO-GIO-BAT-DAU · BV-CONG-TAC-NHIP · BV-KIEM-MO-NHIP |
| chống gửi đôi / làn chết / dọn hộp `gui.js` | BV-GIANH-NHAN · BV-NHIP-CU · BV-XOA-HOP-30 |
| nhịp chạy sau initDatabase `index.js` | BV-NHIP-INDEX |
| thân tin APNs · giới hạn chữ · nền tảng | VS-APNS-BADGE · VS-TIEU-DE-41 · VS-NEN-TANG · VS-NEN-TANG-RIENG |
| quyền bảng · gửi thử chỉ chủ quán `duong.js` | BV-QUYEN-BANG · BV-THU-CHU-QUAN |
| hộp tin của mình · tin đơn theo SĐT `duLieu.js` | BV-HOP-CUA-MINH · BV-HOP-DON-SDT |
| cửa chung (B12) `duLieu.js` hopChung · `cuaKhach.js` | BV-CHUNG-TAT-CA · BV-CHUNG-HET-HAN · BV-CHUNG-GIOI-HAN · BV-CONG-TAC-HOP |
| chạm tin quá 30 ngày `duLieu.js` ghiCham | BV-CHAM-30 |
| sổ đồng ý `utils/thongBao.js` goMay · `routes/kh/thietBi.js` | BV-SO-GO-MAY · BV-SO-DOI · VS-SO-DOI-LUON · VS-UU-DAI-MAC-DINH |
| cài đặt `routes/settings.js` (Q9, câu 2) | BV-KHOA-RIENG · BV-TBKM-CHU · BV-TBKM-HOP-LE · BV-MOC-BAT-LAI |
| sao lưu `routes/backup.js` (câu 10) | BV-KHOI-PHUC-BO-QUA · VS-KHOI-PHUC-CHAN |

## Câu hỏi
- **C1 (10.12) — nhờ chat ghép main vào nhánh.** Máy không được ghép (người gác `GIT-LENH` / `GIT-KEO`). Việc cần: ghép main 194b4f39
  (XOA-TB-1 v46 + QUAN-TT-2 v47) vào `viec/THONG-BAO-KM-1` rồi push. Máy push sau MỖI commit nên chat ghép lên trên HEAD đã push; máy kéo về bằng
  `git pull --no-rebase --ff-only`. Sau khi ghép máy làm B11 (xoá hộp tin trong đúng chỗ XOA-TB-1 xoá `tb_thiet_bi`) và đánh lại số bước / PHIEN_BAN nếu trùng
  (máy tạm dùng bước 076, hợp đồng v48).
- (cũ, đã được trả lời 10.12)Xem mục "Câu hỏi cho chủ quán" trong `ke_hoach.md` (mỗi câu có đề xuất — bạn chỉ cần trả "đồng ý" hoặc sửa câu nào).

## Phát hiện
- `server/utils/xoaTaiKhoan.js` (ngoài Phạm vi): khách tự xoá tài khoản thì dòng khách được ẩn danh (`phone = 'XOA-<id>'`, dòng 150) nhưng máy nhận
  thông báo trong `tb_thiet_bi` KHÔNG bị gỡ (grep `tb_thiet_bi` chỉ ra 047_thong_bao.js, thongBao.js, backup.js, thietBi.js). Việc này tự chặn ở câu chọn
  người nhận (bỏ khách `XOA-`), nhưng nên gỡ máy ngay lúc xoá ở một việc sau.
- `server/routes/backup.js` (ngoài Phạm vi): bảng mới của việc này nằm ở bước nâng cấp, không ở `database.js` → phép E8 không đòi; xem câu hỏi Q7.
- (10.12, bước 1) `viec/THONG-BAO-1/dot_bien.py`: sau khi gom đường gửi vào `guiMay` (B1 "một quy tắc — một hàm"), vài neo cũ không còn khớp (vd VS-LOG-MAY
  `loi.push(\`${may.loai}:${kq.loi || kq.ma}\`)` → nay `${kq.ma}`). Bài `thu_THONGBAO1.js` vẫn 138 đạt · 0 hỏng; bộ đột biến của việc cũ không thuộc việc này —
  `kiem_neo.py` (HOC-2b) chưa quét bộ THONG-BAO-1.
- (10.12) Khôi phục sao lưu ghi đè cả trang Cài đặt (`pos_settings`) — tệp cũ có thể đặt lại `tbkm_*` / `tb_bat` / `tbkm_bat_lai_luc` mà không qua cổng "chỉ chủ
  quán" của `PUT /settings`. Chỉ chủ quán khôi phục được (`/restore` owner-only) nên không lộ quyền; mốc bật lại cũ có thể làm máy chưa báo lại vẫn được đẩy.
- (10.12) Trần tin / ngày: hai tin KHÁC nhau được lập danh sách cùng lúc (hai nhịp chồng nhau — "Gửi ngay" gọi nhịp đúng lúc nhịp phút đang chạy, hoặc
  nhịp trước gửi lâu hơn 1 phút) có thể đẩy quá trần MỘT tin cho một khách — `da_day` đếm lúc lập danh sách. Trong MỘT nhịp các tin chạy tuần tự
  (`gui.js` chayNhip). Không đụng tiền; nếu cần chặn hẳn: xếp các nhịp nối đuôi nhau trong `gui.js`.
- (10.12) `/api/kh/hang`, `/gio-vang`, `/gio-hoat-dong` không token mà không qua `giuLuotMenu` (khác `/menu`, `/chuong-trinh`, `/thong-bao/chung`). Ngoài việc này.

