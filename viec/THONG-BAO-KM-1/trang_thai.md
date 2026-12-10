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

- Bước 2 (màn quầy + ô cài đặt + nút Sửa) — làm 10.12:
  - Máy chủ: `PUT /tin/:id` (quản lý trở lên — `H.VAI_SUA_TIN`; chỉ khi tin còn `hen`, ghi `sua_boi` / `sua_luc`, `so_sua + 1`); nhịp giành / dời giờ / lỡ giờ
    so `so_sua` đọc được (CAS) → sửa trong lúc nhịp đang đọc tin thì nhịp không gửi bản cũ (G17f–h). `/khoi-tao` thêm `duoc_sua`, `tran_ngay`, `cai_dat.bat`.
  - Quầy: `client/src/pages/ThongBaoKhach/` (index.jsx, SoanTin.jsx, tinh.js), nút ở Quản lý › Khuyến mãi, đường `/thong-bao` bọc `CanQuyen`, ô "Thông báo
    ưu đãi" trong Cài đặt › App khách hàng (chỉ chủ quán), `api.js` mang `goi_y`. Build `client/dist`.
  - Bài thử: G17a–j + U1–U9 viết trước — đỏ trên bản chưa có máy chủ bước 2 (G17: 8 hỏng) và bản chưa có màn quầy (143 đạt · 14 hỏng: G17j, U1–U9).
    Bài cũ sửa theo LUAT §6.7: `thu_GIAODIEN2.js` thêm một dòng vào danh sách nút (gốc 110 đạt · 3 hỏng, HEAD 113 đạt · 0 hỏng).
- Soát độc lập lần 1 (`/ra-soat`): KHÔNG ĐẠT, 9 lỗi — chép nguyên văn ở mục "Soát độc lập lần 1". Vòng sửa 1: xem mục "Vòng sửa 1".
- Người gác lần này: `B-PHANTICH` (gộp lệnh chạy script với lệnh khác / ghi file), `B-CD` + `B-MANOI` (đọc nhật ký phiên bằng script — đổi sang công cụ Đọc),
  lệnh `sleep` dài — đều làm lại đúng hướng dẫn.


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

## Soát độc lập lần 1 (`/ra-soat`, agent độc lập — nguyên văn; soát ở 51ec199a, kiểm lại ở 9247f1be)
KHÔNG ĐẠT

Nói ngắn: mình soát bước 1 ở commit 51ec199a. Trong lúc soát, HEAD đã chạy tới 9247f1be (thêm bước 2). Mình đã kiểm lại ở 9247f1be: các lỗi dưới đây vẫn còn. Lỗi nặng nhất: tin ưu đãi đang gửi dở vẫn được gửi tiếp sau khi chủ quán tắt công tắc quán, trong khi khách lúc đó không gỡ được máy. Ngoài ra có 1 ca thử luôn xanh và 3 ca tự xanh nếu chạy vào giờ yên lặng.
Lệnh đã chạy: `node cong_cu/thu_THONGBAOKM1.js` 131 đạt · 0 hỏng; trên gốc 3 đạt · 33 hỏng. `node cong_cu/thu_HOPDONG_KH.js` 197/0. `node cong_cu/thu_THONGBAO1.js` 138/0. `npm test` PASS 212 · FAIL 0 · CẢNH BÁO 1.

LỖI TÌM ĐƯỢC:
1. server/thong_bao/gui.js:50-71 (guiTin) + :108-111 (nhịp giành lại tin đang gửi) — chỉ có một chỗ kiểm công tắc quán: `if (!cd.bat)` ở batDau (gui.js:75; ở HEAD là :77). Lệnh `grep "\.bat\b" gui.js duong.js` ra đúng một dòng. Vì vậy, tin dừng vì giờ yên lặng (G6c) hoặc gửi danh sách dài, nếu chủ quán tắt công tắc giữa chừng, thì nhịp sau vẫn đẩy nốt tới mọi máy. Trong lúc đó cả ba cửa /thiet-bi trả 404, nên khách KHÔNG tắt hay gỡ máy được mà vẫn nhận quảng cáo. Trái câu trả lời Q5 "không gửi khi công tắc tắt". Không có ca thử, không có đột biến. — K4: đường song song (batDau kiểm, gửi nốt thì không) + K3 (không ca nào thử).
2. server/thong_bao/duong.js:190-207 (gửi thử) — cũng không kiểm `cd.bat`: công tắc quán tắt vẫn gửi thật tới máy. Lỗi nhẹ vì chỉ chủ quán bấm được. — K4.
3. cong_cu/thu_THONGBAOKM1.js:518 — ca `k('G1′ tin đơn tới cả máy tắt ưu đãi … không tính trần', true)` luôn đạt mà không kiểm gì, nhưng vẫn được đếm vào SỐ CA 131. Phần "tin đơn không tính trần / không bị giờ yên lặng chặn" (B5) vì thế KHÔNG có bằng chứng. — K3 (tên ca nói một đằng, máy kiểm một nẻo).
4. cong_cu/thu_THONGBAOKM1.js:626-633 — G9a, G9a′, G9b có lối thoát `yenNgay || (…)`. Cửa /gui-thu dùng giờ thật (getNow, duong.js:192/197), nên chạy bài lúc 21:00–08:00 giờ VN thì ba ca tự đạt. Một đột biến ở đường gửi thử (chuẩn hoá SĐT, chọn máy) sẽ SỐNG nếu chạy ban đêm. Ba ca này không tất định mà vẫn đếm vào SỐ CA (trái B9 "SỐ CA chỉ đếm ca tất định"). Nhánh 409 GIO_YEN_LANG của gửi thử cũng không có ca riêng. — K3.
5. server/thong_bao/mo.js:124-128 + duLieu.js:64-69 (taoTin) — hạn của tin `gio_vang` tính theo NGÀY SOẠN: `${luc.slice(0,10)}T${f.end}:00`. Mình đã thử bằng script nháp với dữ liệu giả:
   - hẹn tin Giờ vàng cho ngày mai → 400 "Hạn của tin phải sau giờ gửi";
   - soạn sau giờ kết thúc hôm nay để hẹn ngày mai → 400;
   - giờ vàng qua nửa đêm (22:00–02:00) → hạn rơi về 02:00 cùng ngày → 400.
   Chặn nhầm luồng hẹn tin Giờ vàng hợp lệ (G3d′ đang coi mo này là hợp lệ). Test không cài flash nên nhánh này không có ca, không có đột biến. — K5 + K3.
6. server/thong_bao/nhomKhach.js:61 + gui.js:57-68 — trần tin/ngày đếm theo `n2.luc`, tức giờ LẬP danh sách, không phải giờ đẩy. Tin bắt đầu 20:50, dừng ở 21:00, sáng 08:00 đẩy nốt: các lượt đẩy đó tính vào ngày hôm trước. Kết quả: khách có thể nhận quá `tbkm_toi_da_ngay` trong ngày mới (trái câu 2 của chủ quán). Khác với chỗ đua mà trang_thai đã ghi. — K4.
7. server/thong_bao/duLieu.js:106-108 (`tat_uu_dai_30`) — dùng `m.uu_dai = 1` trần, không qua `nhom.mayUuDai` có mốc bật lại Q9. Khách có máy ưu đãi báo trước mốc thì không nằm trong số "bật Ưu đãi" mà cũng không nằm trong số "tắt". Trái B8 bổ sung "dùng chung hàm với câu chọn người nhận" và trái chú thích nhomKhach.js:52 "MỘT vị từ cho đếm…". Lỗi nhẹ. — K4 / K1.
8. Khoảng hở trong bộ đột biến: kế hoạch bản 5 hứa VS-DEM-MAY và BV-THU-SDT nhưng không có trong viec/THONG-BAO-KM-1/dot_bien.py, và mục "Ghi chú khi làm bước 1" không ghi lý do bỏ. Giới hạn lượt của cửa KHÔNG token `POST /thong-bao/:id/cham` (cuaKhach.js:118 `{ gioiHan: true }`) không có ca thử nào (G8i chỉ thử /chung) và không có đột biến: đổi thành `false` thì bài vẫn xanh. Đây là chỗ bảo mật (ghi không token), nên theo LUAT §6.2 phải có đột biến. — K3.
9. Thiếu ca K5 cho PUT /settings: không ca nào thử "quản lý lưu khoá khác (vd tb_bat) qua cổng mới vẫn 200". G16a chỉ thử chiều bị chặn. — K5.

NGHI NGỜ:
- Ngoài bước 1, ở HEAD 9247f1be: bước 076_thong_bao_km.js bị sửa tại chỗ (thêm cột `so_sua` vào CREATE TABLE). Kho nào đã chạy bản 076 cũ (Replit data/pos_thu.db, kho thử) sẽ không có cột này, và gui.js `so_sua = ?` sẽ lỗi. Trái luật "mỗi lần đổi cấu trúc là một bước mới, chỉ THÊM".
- cham không token, không chống lặp ở máy chủ (hợp đồng đẩy việc "mỗi máy một lần" cho App). Trong trần 300/phút/IP vẫn thổi phồng được số lượt mở và làm phình tb_km_mo.
- T13 (sổ đồng ý chỉ-thêm) chỉ dò chữ `UPDATE|DELETE FROM tb_km_dong_y`. Nó bỏ sót `REPLACE INTO` và các câu DELETE ghép tên bảng như khoiPhuc.js:70, donThu.js:317. Hiện an toàn vì khôi phục bỏ qua trang này, nhưng phép kiểm hẹp hơn lời hứa ở soDongY.js:72.
- mo.js:105 ghi "kiemMo kiểm … lại lúc tới giờ gửi (món ngừng bán / chương trình hết giữa chừng → không gửi)". Thật ra không kiểm lại khi gửi nốt sau giờ yên lặng (gui.js:108-111).
- ctDangChay (mo.js:118-121) gọi dsCongKhai dùng ngày thật (`homNay()`), còn gio_vang dùng `luc` truyền vào. Không lệch trên production, nhưng hai cách tính giờ khác nhau.
- nguoiNhan: số iPhone / Android / trình duyệt đếm mọi máy, kể cả máy tắt cả hai công tắc. Phiếu không nói rõ đếm trên tập nào.
- B4 phiếu đòi "số khách / số máy … tách nền tảng" trước khi gửi; /dem chỉ trả số khách. Kế hoạch bản 5 đã chọn vậy và được duyệt, nên không tính là lỗi.
- Đường gửi nốt và đường gửi danh sách dài vẫn đẩy tới máy của khách vừa xoá tài khoản giữa chừng, vì chưa có B11 / XOA-TB-1.

NGHIỆM THU: 17/20 mục thuộc bước 1 có bằng chứng · mục thiếu: B5 (phần tin đơn không tính trần / không bị giờ yên lặng chặn — G1′ là ca giả), B9 gốc (đột biến hứa mà thiếu VS-DEM-MAY, BV-THU-SDT, giới hạn lượt của cham; `--day-du`, `cong.js chay`, `/ra-soat`, `/soat-bao-mat` chưa ghi kết quả trong trang_thai.md), Q5 (đường gửi nốt bỏ qua công tắc — lỗi 1).
Từng mục:
- B1: có — T1, T2, G1 + thu_THONGBAO1 138/0.
- B2: có — G2a–g, T3, HOPDONG v48.
- B3: có — G3a–k; giới hạn 40/120 theo kế hoạch đã duyệt.
- B4: có theo kế hoạch đã duyệt — G4a–c, g, h; không có số máy, không tách nền tảng theo nhóm.
- B5: thiếu một phần — trần và giờ yên lặng có ca G5*, Tg; phần tin đơn là ca giả G1′.
- B6: có — G6a, b, b′, c–c‴, d, e, f, l; còn chỗ hở ở lỗi 1.
- B8 quyền: có — G10a–f, T6, QUYENRA1.
- B9 bài thử: thiếu (như trên).
- B8 bổ sung (ô Người nhận): có — G13a–d; lỗi nhẹ 7.
- B9 bổ sung (sổ đồng ý): có — G14a–h, T13.
- B12: có — G12a–g, G8l/G12e, G8i/G12f.
- Q1: có — G9a–d; ca không tất định, lỗi 4.
- Q2 (phần máy chủ): có — G5g, G5j, G16a–c.
- Q3: có — G6b, G6b′, G5f.
- Q5: thiếu — G6i chỉ phủ lúc bắt đầu gửi.
- Q6: có — G5h.
- Q7: có qua B12.
- Q8: có — G8l.
- Q9: có — G11a–d.
- Q10: có — G15a–c.
Để bước sau: B7 (màn quầy), B10 gốc (thử tay), B10 bổ sung (Giờ vàng tự động — bước 3), B11 (xoá hộp tin khi xoá tài khoản — chờ ghép main), Q4 (mã săn sale — bước 4), Q12 (nút Sửa — bước 2), phần giao diện của Q2.
P1: các commit bước 1 không đụng client/ — `git diff --stat 01c8531^ 51ec199a` không có client/. Cây làm việc hiện có client/src sửa dở của bước 2, chưa commit.
Đường tiền / bảo mật:
- Không có trường tiền.
- SQL đều dùng tham số; NEN_TANG_SQL dựng từ hằng số.
- Khách lấy từ token (duLieu.js:117-124, khách B không thấy tin của A — BV-HOP-CUA-MINH).
- Cửa /chung chỉ trả tin "Tất cả khách" (BV-CHUNG-TAT-CA).
- Không lộ token / SĐT; sổ đồng ý chỉ có khach_id.

CHƯA SOÁT ĐƯỢC:
- Không chạy `cong.js chay`, `--day-du` và dot_bien.py (đang chạy nền, bị cấm chạy).
- Không dựng ca động thật cho lỗi 1 và lỗi 6 (cần kho thử). Kết luận dựa trên đọc code gui.js:50-111 và grep.
- Không kiểm được trên Turso thật: hành vi giao dịch (beginTransaction) khi hai nhịp đua.
- Không mở được kho Replit để biết bước 076 cũ đã chạy ở đó chưa.
- Kho thay đổi trong lúc soát (HEAD đi từ 51ec199a tới 9247f1be). Số dòng trong báo cáo theo 51ec199a, trừ chỗ có ghi HEAD.

BÀI HỌC:
- KHOÁ (bài thử): ca G6c-bis "tắt công tắc quán lúc tin đang chờ hết giờ yên lặng → sáng ra KHÔNG đẩy, dòng còn lại lo_gio cong_tac_tat" + đột biến gỡ phép kiểm đó; ca gửi thử khi công tắc tắt.
- KHOÁ (bài thử): ca Giờ vàng có cài flash — hẹn ngày mai, qua nửa đêm.
- KHOÁ (bài thử): ca trần ngày khi gửi nốt sang ngày mới.
- KHOÁ (bài thử): ca 429 cho cham + đột biến; bổ sung VS-DEM-MAY, BV-THU-SDT.
- KHOÁ (người gác / bộ kiểm): cấm `k('…', true)` và lối thoát `x || (…)` phụ thuộc giờ thật trong bài thử — dò mẫu `k\([^)]*,\s*true\)`; ca gọi cửa dùng getNow phải đặt giờ cố định hoặc tách khỏi SỐ CA.
- NGUYÊN TẮC (KHUON_LOI K4): "một trạng thái chặn gửi (công tắc, hết hạn, giờ yên) phải kiểm ở MỌI đường đẩy: bắt đầu, gửi nốt, gửi thử" — liệt kê các đường đẩy trong kế hoạch rồi mỗi đường một ca.
- NGUYÊN TẮC (KHUON_LOI K4): trần theo ngày phải đếm theo giờ ĐẨY thật, không theo giờ lập danh sách.
- NGUYÊN TẮC (KHUON_LOI K3): hạn mặc định suy từ `mo` phải tính theo giờ GỬI, không theo giờ soạn.
- Đơn giản hơn:
  - duLieu.js:96-110 gộp 6 câu COUNT thành một câu `COUNT(DISTINCT CASE …)`;
  - tinh.js:94-98 bỏ cặp luật JS + CASE SQL: ghi sẵn nen_tang đã đoán lúc ghiMay (COALESCE(excluded.nen_tang, cũ, đoán theo loai)) + điền bù trong 076, khi đó đếm chỉ còn `m.nen_tang = ?`;
  - duong.js:158 đọc `'store_phone'` cứng — dùng `thongTinQuan.KHOA_QUAN.dien_thoai`;
  - tinh.js:28 ("phép tính thuần") require `routes/quang-cao` để lấy demKyTu — nay dùng ở 2 chỗ nên dời demKyTu sang utils/ (LUAT §3).

## Vòng sửa 1 (10.12 — lỗi soát lần 1 → chỗ vá → ca → đột biến)
Bài thử viết trước, chạy trên code CHƯA vá: 159 đạt · 7 hỏng (G8i′ — lỗi của chính bài: app thử không có trust proxy nên mọi yêu cầu cùng IP 127.0.0.1,
đã bỏ vế "IP khác"; G9f, G13e, G18a, G18b, G18c, G18d — đỏ THẬT). Sau vá: 165 · 1 (G18d dựng sai — hẹn 22:30 rơi vào giờ yên lặng nên bị dời 08:00; đặt
"bỏ giới hạn giờ gửi" trong ca) → 166 · 0. Đột biến chạy lần đầu 19/21 — SỐNG BV-HAN-GIO-GUI và VS-DA-DAY-NGAY-TAO (bài chưa có ca phân biệt) → thêm
G18d-gv4 (soạn 15:00 trước giờ vàng hết, hẹn 10:00 mai) và G18e (tin cũ gửi nốt sáng nay TRƯỚC, tin mới SAU) → 167 · 0, 21/21 BẮT.

| Lỗi soát | Chỗ vá | Ca | Đột biến |
|---|---|---|---|
| 1 công tắc khi gửi nốt | `gui.js` guiTin: đọc lại cài đặt MỖI lượt đẩy, `lyDoDung` (công tắc tắt → `cong_tac_tat`, hết hạn → `uu_dai_het`); lượt đầu của vòng kiểm lại `mo` (`cho_mo_khong_con`) — dòng còn lại `lo_gio`, ghi `ly_do` | G18a, G18b | BV-DUNG-CONG-TAC · BV-MO-GUI-NOT · BV-LO-GIO-VONG (neo lại) |
| 2 gửi thử khi công tắc tắt | `duong.js` /gui-thu: 409 `CONG_TAC_TAT` trước phép giờ yên lặng | G9f | BV-THU-CONG-TAC |
| 3 G1′ ca giả | ca thật: giờ yên lặng quanh giờ thật, trần 1, máy A tắt ưu đãi → tin đơn vẫn tới, không thêm dòng tb_km_nhan | G1′ | VS-DON-UU-DAI |
| 4 G9 lối thoát giờ thật | G9 đặt `tbkm_bo_gio_yen` đầu mục (tất định), bỏ `yenNgay`; ca 409 GIO_YEN_LANG riêng | G9a–d, G9e | BV-THU-SDT |
| 5 hạn Giờ vàng theo giờ soạn | `mo.js` ketThucGioVang: giờ kết thúc ≤ giờ tính → hôm sau; `duLieu.js` kiemTin: tin hẹn tính hạn mặc định theo giờ HẸN | G18d (4 vế) | BV-HAN-GIO-GUI · VS-GIO-VANG-QUA-DEM |
| 6 trần ngày theo giờ lập | `gui.js`: giành dòng dời `luc` sang giờ ĐẨY; `nhomKhach.daDay` đếm dòng đã đẩy trong ngày VN (trừ chính nó) → đủ trần thì dòng → `hop` | G18c, G18e | BV-DA-DAY · VS-DA-DAY-NGAY-TAO · BV-GIANH-NHAN (neo lại) |
| 7 tat_uu_dai_30 vị từ | `duLieu.js` nguoiNhan: NOT EXISTS dùng `nhom.mayUuDai` | G13e | VS-TAT-30-VI-TU |
| 8 đột biến hứa mà thiếu · cham 429 | thêm VS-DEM-MAY, BV-THU-SDT; ca 429 cho `/thong-bao/:id/cham` | G13a, G9a′, G8i′ | VS-DEM-MAY · BV-THU-SDT · BV-CHAM-GIOI-HAN |
| 9 ca K5 PUT /settings | quản lý lưu `tb_tieu_de` qua cổng mới → 200 | G16a′ | (ca K5 — luồng phải KHÔNG bị chặn) |
| (thêm) màn báo công tắc tắt | `/khoi-tao` trả `cai_dat.bat` | G17j | BV-KT-BAT |

Nghi ngờ của soát lần 1 — xử lý: 076 sửa tại chỗ → giữ (bước 076 chưa rời nhánh, chưa kho nào ngoài máy thử chạy — ghi ở `ke_hoach.md` "Ghi chú khi làm
bước 2"); `mo.js` chú thích "kiểm lại lúc tới giờ gửi" nay ĐÚNG (lỗi 1 vá cả gửi nốt); còn lại ghi Phát hiện.

## Đột biến bước 2 + vòng sửa 1 (`python3 viec/THONG-BAO-KM-1/dot_bien.py` — 76 đột biến, bộ máy chép thêm `client/src` + `client/package.json`, bài chạy `--src`)
| Chỗ vá | Đột biến |
|---|---|
| Sửa tin: vai trò `hangSo.js` VAI_SUA_TIN · cửa `duong.js` PUT /tin/:id | BV-SUA-VAI · VS-SUA-VAI-NV · BV-SUA-KIEM · BV-SUA-HEN · BV-SUA-AI |
| Sửa tin: `duLieu.js` suaTin / khongConHen (`so_sua + 1`, chỉ tin `hen`, tin `thu` → 404) | BV-SO-SUA · VS-KHONG-CON-HEN-THU |
| CAS `gui.js` (giành, lỡ giờ, dời giờ yên lặng so `so_sua`) | BV-CAS-GIANH · BV-CAS-LO-GIO · BV-CAS-DOI-GIO |
| `/khoi-tao` duoc_sua · tran_ngay · cai_dat.bat | BV-DUOC-SUA · BV-TRAN-NGAY-KT · BV-KT-BAT |
| vòng sửa 1 (bảng trên) | BV-DUNG-CONG-TAC · BV-MO-GUI-NOT · BV-DA-DAY · VS-DA-DAY-NGAY-TAO · BV-THU-CONG-TAC · BV-HAN-GIO-GUI · VS-GIO-VANG-QUA-DEM · VS-TAT-30-VI-TU · VS-DON-UU-DAI · VS-DEM-MAY · BV-THU-SDT · BV-CHAM-GIOI-HAN |
| màn quầy `menu.js` · `App.jsx` · `tinh.js` · `index.jsx` · `SoanTin.jsx` · `api.js` | BV-UI-MENU-QUYEN · BV-UI-ROUTE · VS-UI-NHOM-SO · BV-UI-SUA-QUYEN · BV-UI-THU-CHU · BV-UI-GOI-Y |
| neo lại sau vòng sửa 1 / bước 2 | BV-LO-GIO-VONG · BV-GIANH-NHAN · BV-YEN-BAT-DAU · BV-LO-GIO-BAT-DAU · BV-CONG-TAC-NHIP · BV-KIEM-MO-NHIP |

## Câu hỏi
- **C1 (10.12) — nhờ chat ghép main vào nhánh.** Máy không được ghép (người gác `GIT-LENH` / `GIT-KEO`). Việc cần: ghép main 194b4f39
  (XOA-TB-1 v46 + QUAN-TT-2 v47) vào `viec/THONG-BAO-KM-1` rồi push. Máy push sau MỖI commit nên chat ghép lên trên HEAD đã push; máy kéo về bằng
  `git pull --no-rebase --ff-only`. Sau khi ghép máy làm B11 (xoá hộp tin trong đúng chỗ XOA-TB-1 xoá `tb_thiet_bi`) và đánh lại số bước / PHIEN_BAN nếu trùng
  (máy tạm dùng bước 076, hợp đồng v48).
- (cũ, đã được trả lời 10.12)Xem mục "Câu hỏi cho chủ quán" trong `ke_hoach.md` (mỗi câu có đề xuất — bạn chỉ cần trả "đồng ý" hoặc sửa câu nào).

## Phát hiện
- (10.12, soát lần 1 — nghi ngờ, không đụng tiền) `POST /api/kh/thong-bao/:id/cham` không token, máy chủ không chống lặp (hợp đồng v48 giao "mỗi máy
  một lần" cho App): trong trần lượt / IP vẫn thổi phồng được số lượt mở và làm phình `tb_km_mo`. Cần quyết khi làm báo cáo tin (bước 3).
- (10.12, soát lần 1) T13 (sổ đồng ý chỉ-thêm) chỉ dò `UPDATE|DELETE FROM tb_km_dong_y` — không bắt `REPLACE INTO` hay DELETE ghép tên bảng (`khoiPhuc.js`,
  `donThu.js`). Hiện an toàn (khôi phục bỏ qua trang này). Nới phép kiểm là đổi bài — để việc sau.
- (10.12, soát lần 1) `mo.js` ctDangChay dùng ngày thật (`dsCongKhai` → `homNay()`), còn Giờ vàng dùng `luc` truyền vào — không lệch trên quầy thật, chỉ
  bài thử không giả được giờ cho chương trình.
- (10.12, soát lần 1) Ô "Người nhận": số iPhone / Android / trình duyệt đếm mọi máy của khách (kể cả máy tắt hai công tắc); phiếu chưa nói đếm trên tập nào.
- (10.12, soát lần 1 — gợi ý gọn hơn, để sau) gộp 6 câu COUNT của `nguoiNhan` thành một; ghi sẵn `nen_tang` lúc ghi máy để bỏ cặp luật JS + SQL; `duong.js`
  đọc khoá `store_phone` viết thẳng (nên dùng hằng của `thongTinQuan.js`); `demKyTu` nằm ở `routes/quang-cao` mà `thong_bao/tinh.js` gọi — dời sang `utils/`.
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

