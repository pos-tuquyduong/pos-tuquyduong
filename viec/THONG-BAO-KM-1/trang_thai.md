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

## Soát độc lập lần 2 (`/ra-soat`, agent độc lập — nguyên văn; soát tới HEAD 546de998)
KHÔNG ĐẠT

Nói ngắn: mình soát cả nhánh tới HEAD 546de998, chú ý nhất phần từ 9247f1be (vòng sửa 1 và bước 2). Cả 9 lỗi của lần 1 đều đã vá. Mỗi chỗ vá có ca thử, và ca đó đỏ trên code chưa vá. Lần này còn 2 lỗi chặn việc và 3 lỗi nhẹ. Không lỗi nào đụng tới tiền hay bảo mật.
- Lỗi chặn thứ nhất: nút **Sửa** chặn oan luồng "dời giờ gửi" của tin Giờ vàng. Lỗi 5 của lần 1 đã vá ở đường Tạo tin, nhưng đường Sửa thì chưa.
- Lỗi chặn thứ hai: kho thử ngay trên máy này đã chạy bản 076 cũ. Bảng `tb_km_tin` ở đó không có cột `so_sua`, nên tin hẹn trên kho đó không bao giờ được gửi và không báo lỗi gì.

Lệnh đã chạy:
- `node cong_cu/thu_THONGBAOKM1.js` → 167 đạt · 0 hỏng.
- `node cong_cu/thu_GIAODIEN2.js` → 113/0.
- `node cong_cu/thu_THONGBAO1.js` → 138/0.
- Build `client` ra thư mục nháp → tên băm `index-B16Oae7z.js` TRÙNG với `client/dist` (P1 ổn).
- Hai script nháp chỉ đọc / dùng CSDL giả: `/tmp/claude-0/s/250596729288/scratchpad/soat2/thu_sua_gio_vang.js` và `/tmp/claude-0/s/250596729288/scratchpad/soat2/xem_kho2.js`.

LỖI TÌM ĐƯỢC:
1. **Nút Sửa: dời ngày một tin Giờ vàng (hoặc tin chương trình) → 400.**
   - Chỗ lỗi: client/src/pages/ThongBaoKhach/tinh.js:172-176 (`tuTin(t, true)` giữ `het_han: raO(t.het_han)`, `thanTin` gửi lại nó) cộng với server/thong_bao/duLieu.js:66-70.
   - Nguyên nhân: lúc tạo tin, máy chủ LƯU hạn mặc định suy từ `mo` vào cột `het_han` (duLieu.js:65, 82). Khi Sửa, màn gửi trả hạn đó như hạn tự đặt, nên phép "hạn tính theo giờ GỬI" của vòng sửa 1 không bao giờ chạy cho đường Sửa.
   - Đã thử bằng script nháp, CSDL giả: tạo tin `gio_vang` (14:00–16:00) hẹn 14:30 ngày 2 → hạn 16:00 ngày 2. Sửa dời sang 14:30 ngày 3, kèm hạn đã lưu → `[400,"TIN_KHONG_HOP_LE","Hạn của tin phải sau giờ gửi"]`. Cùng lệnh Sửa mà không gửi `het_han` → 200.
   - Hệ quả khác: Sửa đổi `mo` từ `gio_vang` sang `menu` mà giờ hẹn vẫn trước hạn cũ thì hạn Giờ vàng cũ dính lại im lặng. Tới hạn đó tin bị đánh "Lỡ giờ — ưu đãi đã hết".
   - Câu 12 của chủ quán cho "sửa chữ, **giờ gửi**, nhóm khách". Ca U3d (thu_THONGBAOKM1.js, mục U) đang KHOÁ đúng hành vi gây lỗi ("Sửa giữ giờ hẹn + hạn").
   - Khuôn: K4 (đường song song của lỗi 5 lần 1) + K5 (chặn nhầm luồng hợp lệ).
2. **Bước 076 sửa tại chỗ, trong khi kho thử ở máy này đã chạy bản 076 cũ.**
   - Chỗ lỗi: server/nang_cap/076_thong_bao_km.js:38 (thêm `so_sua` vào CREATE TABLE ở commit 9247f1be, 11:19 UTC). Câu chặn đua dùng cột này ở server/thong_bao/gui.js:48-49, 93, 101.
   - Bằng chứng (đọc thật): `data/pos_thu.db` có dòng `pos_nang_cap` `{so:76, ten:"076_thong_bao_km", luc:"2026-12-10T17:19:47"}` (= 10:19 UTC, ngay sau 959e9b13). `PRAGMA table_info(tb_km_tin)` ra 20 cột, KHÔNG có `so_sua`.
   - Trên kho đó, mọi `loGio` / giành / dời giờ của nhịp sẽ lỗi "no such column: so_sua". Lỗi chỉ bị `console.error` ở gui.js:121, tin hẹn nằm ở "Sắp gửi" mãi. `PUT /tin/:id` thì trả 500.
   - ke_hoach.md "Ghi chú khi làm bước 2" ghi "076 … chưa chạy trên Turso / Replit", còn trang_thai.md mục "Vòng sửa 1" ghi "chưa kho nào ngoài máy thử chạy". Nhưng chính máy thử đã chạy bản cũ, và B10 thử tay sẽ đụng đúng chỗ này.
   - Cách gọn: thêm bước 077 `themCot('tb_km_tin', 'so_sua INTEGER NOT NULL DEFAULT 0')`. Bước này lặp lại được, an toàn cho mọi kho.
   - Khuôn: K1 + K7.
3. **Ba vị từ "món có trên App" lệch nhau.**
   - server/thong_bao/mo.js:15-16 `coMon` chỉ xét `menuApp().some(p => p.unique_id === ma)`.
   - App thật lọc thêm `p.sellable && (!p.la_topping || p.gia_ban_rieng > 0)` (server/routes/kh/index.js:82).
   - Danh sách món của màn quầy chỉ lọc `sellable` (server/routes/products.js:326).
   - Hệ quả: tin `mon:<mã>` của món chưa công thức, chưa giá, hoặc topping không bán riêng vẫn qua máy chủ, kể cả lúc tới giờ gửi và gửi nốt. Khách bấm vào thì App không có món đó.
   - Chú thích mo.js:3 ("mã món đang có trên menu App") và mo.js:14 ("cùng hàm menuApp với /api/kh/menu") nói sai.
   - Khuôn: K4 (một vị từ, BAN-HANG-1) + K1. Đây là code bước 1, lần 1 chưa bắt.
4. **Bước 3 của nhịp thiếu try/catch theo từng tin.**
   - Ở bước 2, mỗi tin có try riêng (server/thong_bao/gui.js:121). Ở bước 3 thì không (server/thong_bao/gui.js:123-127: `await guiTin(...)` trần).
   - Một tin gửi nốt bị ném lỗi (vd `kiemMo` → `menuApp` lỗi kho) sẽ dừng mọi tin `dang_gui` đứng sau nó, lặp lại mỗi 2 phút.
   - Khuôn: K4 (nhẹ).
5. **trang_thai.md mục Phát hiện "(10.12) Trần tin / ngày: … có thể đẩy quá trần MỘT tin … `da_day` đếm lúc lập danh sách" đã CŨ** sau vòng sửa 1. Nay `nhom.daDay` kiểm lại lúc đẩy (gui.js:76), nên không còn đẩy quá trần. Rủi ro còn lại là ngược chiều: hai tin đua theo thứ tự giành–giành–đếm–đếm thì cả hai dòng đều thành `hop`, khách không được đẩy tin nào. Chú thích nhomKhach.js:44-45 không nói điều này. Khuôn: K1 (nhẹ).

NGHI NGỜ:
- **U9** (`client/dist` có chuỗi '/thong-bao/khoi-tao') vẫn xanh nếu dist cũ hơn src ở các lần sửa sau. Phép thật là D5 của `--day-du`; mình đã tự build và tên băm trùng.
- **Ca phụ thuộc lịch thật:** G8 / G12 dùng ngày cố định 2030 nhưng hộp tin và cửa chạm lọc theo `getNow() − 30 ngày`. Bài sẽ tự đỏ từ khoảng tháng 2.2030. G1′ và G9e đặt giờ yên lặng quanh giờ thật (±1–2 giờ); mình thấy đủ tất định.
- **Hộp tin còn hiện tin đã dừng:** `hopKhach` (duLieu.js:143-144) và `hopChung` (duLieu.js:155-156) vẫn trả tin `xong` đã dừng với lý do `cho_mo_khong_con` hoặc `cong_tac_tat` cho cả khách có dòng `lo_gio`. Hộp tin vì vậy có tin trỏ tới món đã ngừng bán.
- **Đường đẩy vẫn tới khách vừa xoá tài khoản:** `mayCua` (gui.js:29-32) không bỏ khách `XOA-`. Gửi nốt qua đêm kéo cửa sổ này lên khoảng 11 giờ. Chờ B11 / XOA-TB-1.
- **Sửa chỉ giữ người sửa cuối:** `sua_boi` / `sua_luc` ghi đè (duLieu.js:95-97), không giữ lịch sử từng lần sửa. Câu 12 "Ghi lại ai sửa, lúc nào" có thể hiểu là cần lịch sử. Kế hoạch đã duyệt chọn ghi đè.
- **Hai biểu thức cho cùng luật trần:** `cauKhach.da_day` (đếm 'cho','dang','da' theo giờ lập, nhomKhach.js:61) và `daDay` (đếm 'dang','da' theo giờ đẩy, nhomKhach.js:68-71). Hiện chúng lệch có chủ ý, nhưng là chỗ dễ lệch tiếp (K4, BAN-HANG-1).

NGHIỆM THU: 19/22 mục thuộc bước 1–2 có bằng chứng · mục thiếu: B7, B9, Q12 (chi tiết bên dưới). Không tính B10 gốc (chủ quán thử tay), B10 Giờ vàng (bước 3), B11 (chờ ghép main), Q4 (bước 4).
- **Thiếu (3 mục):**
  - B7: điện thoại 390 px không tràn — không có ca, chưa ai kiểm. Thao tác thử tay bước 2 chưa ghi trong trang_thai (LUAT §6.4).
  - B9: kết quả `npm test`, `--day-du`, `cong.js chay`, `/soat-bao-mat` sau bước 2 chưa ghi. Bảng 76 đột biến chưa có kết quả (phiên chính đang chạy).
  - Q12: lỗi 1 — "sửa giờ gửi" bị 400 với tin có hạn mặc định.
- **Có bằng chứng (19 mục):**
  - B1: T1, T2, G1; thu_THONGBAO1 138/0.
  - B2: G2a–g, T3.
  - B3: G3a–k.
  - B4: G4a–c, g, h, G13 (theo kế hoạch đã duyệt).
  - B5: G5a–j, Tg, G1′ (nay là ca thật), G18c, G18e.
  - B6: G6a–l, G18a.
  - B8 quyền: G10a–f, T6, U1, U2.
  - B8 bổ sung: G13a–e.
  - B9 bổ sung: G14a–h, T13.
  - B12: G12a–g, G8i, G8l.
  - Q1: G9a–f, U5.
  - Q2: G16a–c, G16a′, G5g, U8.
  - Q3: G6b, G6b′, G5f, G6c‴.
  - Q5: G6i, G18a, G9f, G17j.
  - Q6: G5h.
  - Q7: qua B12.
  - Q8: G8l.
  - Q9: G11a–d, G13e.
  - Q10: G15a–c.

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test`, `--day-du` toàn bộ, `cong.js chay`, `dot_bien.py` (bị cấm hoặc đang chạy). Chỉ tự build dist để so tên băm.
- Không biết kho Replit thật đã chạy 076 cũ chưa. Chỉ thấy kho thử trên máy này đã chạy.
- Không kiểm giao diện thật trên điện thoại (390 px); các ca U chỉ là phép tĩnh và hàm thuần.
- Không kiểm hai nhịp đua thật trên Turso.
- Lỗi 1 kiểm bằng CSDL giả qua `require.cache`, không qua cửa HTTP thật. Lỗi 4 kết luận từ đọc code gui.js:115-131.

BÀI HỌC:
- **KHOÁ (bài thử):**
  - Ca "Sửa tin Giờ vàng: dời sang ngày khác bằng đúng thân màn gửi (`thanTin(tuTin(t, true))`) → 200, hạn = giờ kết thúc NGÀY MỚI". Sửa U3d cho khớp.
  - Đột biến đưa lại hành vi "Sửa gửi lại hạn đã lưu".
  - Ca `mo: mon:<món chưa công thức / topping không bán riêng>` → 400 cộng ca lúc tới giờ.
- **KHOÁ (bộ kiểm hoặc người gác):** cấm sửa tệp `server/nang_cap/NNN_*.js` đã có ở commit trước trên nhánh. Muốn đổi thì mở bước mới; "chưa gộp main" không đủ vì kho thử cục bộ đã chạy.
- **NGUYÊN TẮC (KHUON_LOI K4):**
  - Giá trị MẶC ĐỊNH do máy chủ suy ra rồi lưu chung cột với giá trị người tự đặt thì mọi đường đọc-rồi-gửi-lại (Sửa, Gửi lại) phải tách hai loại. Nếu không, bản vá "tính lại mặc định" chỉ sống ở đường Tạo.
  - Vị từ "thứ khách thấy được" (món trên App) phải là MỘT hàm dùng chung cho cửa App, màn quầy và phép kiểm máy chủ.
- **NGUYÊN TẮC (K1):** trước khi ghi "bước nâng cấp chưa chạy ở kho nào", đọc `pos_nang_cap` của kho thử cục bộ (`data/pos_thu.db`).
- **Đơn giản hơn:**
  - Thay việc sửa 076 tại chỗ bằng bước 077 `themCot` (an toàn cho cả kho cũ lẫn mới).
  - gui.js:63-65: kiểm `kiemMo` một lần trước vòng `for` thay cho cờ `dau`.
  - Gom luật trần về MỘT chỗ lúc đẩy (`daDay`), để câu lập danh sách chỉ xét `co_may`.
  - Bọc try theo tin ở gui.js:123-127 giống dòng 121.

## Vòng sửa 2 (10.12 — lỗi soát lần 2 → chỗ vá → ca → đột biến)
Bài thử viết trước, chạy trên code CHƯA vá: 164 đạt · 9 hỏng (G3f, G6m, G17k, G17l, G19, G19′, U3d đỏ thật; G15a/G15b đỏ kéo theo — G19 gỡ cột so_sua mà chưa
có bước 077 nên nhịp hỏng, sao lưu thiếu dòng). Sau vá lần đầu 167 · 3: món thử `tea_9301` trong bài CHƯA có công thức kho — App thật không thấy món đó, bản vá
lỗi 3 đúng mà dữ liệu thử sai (K5: dữ liệu thử phải là luồng hợp lệ THẬT) → bài bật công tắc có sẵn "Bán không kiểm kho" (BAN-THU-1) → 173 · 0.

| Lỗi soát | Chỗ vá | Ca | Đột biến |
|---|---|---|---|
| 1 Sửa gửi lại hạn mặc định | cột `han_tu_dat` (bước 077); `duLieu.js` kiemTin trả `hanTuDat`, taoTin / suaTin ghi, dsTin trả; `client …/tinh.js` tuTin chỉ điền ô hạn khi `han_tu_dat = 1` — hạn mặc định để trống, máy chủ tính lại theo giờ gửi mới (cả khi đổi `mo`) | G17k, G17l, U3d (sửa — trước khoá đúng hành vi lỗi) | BV-HAN-TU-DAT-UI · VS-HAN-TU-DAT-LUON · BV-DS-HAN-TU-DAT |
| 2 076 sửa tại chỗ | 076 trả về ĐÚNG bản đầu (`git diff --stat 6c932228 -- server/nang_cap/076_thong_bao_km.js` rỗng); bước MỚI `077_tin_sua_han.js` themCot `so_sua` + `han_tu_dat` (kho đã có cột → bỏ qua) | G19, G19′ | BV-077-SO-SUA |
| 3 ba vị từ "món trên App" | `routes/kh/index.js` một hàm `hienTrenApp` (menuKhach dùng, xuất ra); `thong_bao/mo.js` coMon dùng chung | G3f | BV-MON-APP |
| 4 gửi nốt thiếu try theo tin | `gui.js` chayNhip bước 3: mỗi tin một try, `ORDER BY id` | G6m | BV-TRY-GUI-NOT (BV-NHIP-CU neo lại) |
| 5 Phát hiện trần ngày đã cũ | sửa dòng Phát hiện (nay ghi rủi ro ngược chiều: hai tin đua → cả hai `hop`) | — | — |
| (npm test) ba bài cũ danh sách trắng | `thu_GONMENU1.js` A3d, `thu_GONMENU2.js` B2c (Khuyến mãi 4 → 5 nút), `thu_DTLUI1.js` (đường `thong-bao` xếp loại `lui`, thêm vào danh sách màn đích cố định); màn `ThongBaoKhach/index.jsx` nút ← như Mã giảm giá: cố định về Quản lý, hiện MỌI cỡ (trước `chiDienThoai` — máy tính không có lối về vì `/thong-bao` không ở thanh trái) | A3d, B2c, A1a, A1d, A1e | (bài cũ — LUAT §6.7) |

Đột biến chạy đủ lần đầu (82): 79/82 — SỐNG BV-TRAN-NGAY (từ vòng sửa 1 lúc đẩy kiểm lại `daDay`, nên trần lúc LẬP danh sách không còn ca nào
phân biệt: G5a vẫn xanh) → thêm G5k (tin dừng vì giờ yên lặng trước lượt đẩy đầu → khách đủ trần đã `hop` ngay lúc lập — vào hộp tin qua đêm, khớp số
/dem); HỎNG BV-SUA-AI (neo lệch vì câu UPDATE thêm `han_tu_dat`) → neo lại; LẠC VS-HAN-TU-DAT-LUON (đột biến cài sai: mọi tin không hạn → 400) → đổi thành
"tạo tin luôn ghi han_tu_dat = 1". Chạy lại ba tên: 3/3 BẮT (BV-TRAN-NGAY khớp G5k). Bài: 174 đạt · 0 hỏng.

Nghi ngờ của soát lần 2 — xử lý: U9 chỉ dò chuỗi → phép thật là D5 của `--day-du` (chạy ở bước kiểm); ngày 2030 trong G8 / G12, hộp tin còn hiện tin đã
dừng, sửa chỉ giữ người sửa cuối, hai biểu thức trần → ghi Phát hiện. Gợi ý gọn "kiemMo một lần trước vòng for" — giữ cờ `dau`: kiểm trước vòng thì phải gọi
thêm đồng hồ (ca G6c dùng đồng hồ đếm lượt), không gọn hơn.

## Soát độc lập lần 3 (`/ra-soat`, agent độc lập — nguyên văn; soát tới HEAD 73dbb900)
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không lỗi nào đụng tiền, điểm, ví hay bảo mật, không lỗi nào ngoài Phạm vi, không chặn oan luồng hợp lệ nào. Theo LUAT §6.5, máy làm luôn vòng sửa 4.)

Nói ngắn: cả 5 lỗi của lần soát 2 đã vá đúng, và mỗi chỗ vá có ca thử đỏ trên bản chưa vá. Bài chạy lại ở HEAD 73dbb900 được 174 đạt · 0 hỏng. Còn một lỗ kiểm thật: máy chủ ghi cột `han_tu_dat` lúc **Sửa** mà không ca nào canh. Mình tự dựng 2 đột biến cho chỗ này, cả 2 đều SỐNG. Ngoài ra có vài chú thích sai hoặc thiếu, và 2 mục nghiệm thu cũ (B7, B9) vẫn chưa có bằng chứng.

Lệnh đã chạy (chỉ đọc, kho sạch: `git status --short` rỗng):
- `node cong_cu/thu_THONGBAOKM1.js` → 174/0
- `thu_HOPDONG_KH.js` 197/0 · `thu_GONMENU1.js` 79/0 · `thu_GONMENU2.js` 63/0 · `thu_DTLUI1.js` 50/0 · `thu_GIAODIEN2.js` 113/0
- Build client ra thư mục nháp bằng `node node_modules/vite/bin/vite.js build --outDir …/soat3/dist`: `index.html` và `index-D1RPXaRb.js` TRÙNG từng byte với `client/dist`
- Đọc một bản sao của `data/pos_thu.db`: có dòng `077_tin_sua_han` (19:00:50), bảng `tb_km_tin` đã có `so_sua` và `han_tu_dat`
- Đột biến tự dựng trên bản sao ở `/tmp/claude-0/s/250596729288/scratchpad/soat3/m1`, script `/tmp/claude-0/s/250596729288/scratchpad/soat3/dot.py`, bài chạy với `--may-chu` / `--src`

LỖI TÌM ĐƯỢC:
1. **[NHẸ · K3]** server/thong_bao/duLieu.js:96-98 — suaTin ghi `han_tu_dat` mà không ca hay đột biến nào canh.
   - Hai đột biến mình dựng đều SỐNG (174 đạt · 0 hỏng):
     - (a) bỏ `han_tu_dat = ?` cùng tham số `k.hanTuDat` khỏi câu UPDATE của suaTin;
     - (b) suaTin luôn ghi `0`.
   - Đối chứng: đột biến "bỏ try gửi nốt" trên cùng bản sao bị G6m bắt (173 · 1), vậy bản sao đúng là bản đang chạy.
   - G17k chỉ thử tin tạo với hạn mặc định rồi Sửa, giữ mặc định. G17l chỉ thử tin tạo với hạn tự đặt rồi Sửa, giữ tự đặt. Không ca nào đổi LOẠI hạn trong lúc Sửa rồi Sửa lần hai.
   - Nếu lùi về lỗi: tin hạn tự đặt, sau một lần Sửa bị coi là hạn mặc định. Lần Sửa sau ô hạn trống, máy chủ thay bằng hạn mặc định (với `mo=menu` là MẤT hạn), nên tin vẫn gửi sau khi ưu đãi đã hết (trái Q3).
   - Cách sửa: thêm ca G17m. Tạo tin hạn mặc định → Sửa đặt hạn tay → dsTin trả `han_tu_dat=1` → Sửa lần hai bằng `thanTin(tuTin(t,true))` vẫn giữ hạn. Chiều ngược: tạo hạn tự đặt → Sửa xoá hạn → `han_tu_dat=0`. Thêm hai đột biến (a) và (b) vào `dot_bien.py`.
2. **[NHẸ · K4 + K1]** Lời "MỘT vị từ món trên App" chưa đúng hết.
   - server/routes/kh/index.js:78 ghi "MỘT vị từ".
   - Nhưng server/utils/donApp.js:213 (đơn App) vẫn chép cùng luật dưới dạng phủ định: `!p.sellable || (p.la_topping && !(p.gia_ban_rieng > 0))`.
   - server/utils/manKhach.js:123 cũng chép lại (dùng cho màn khách ở quầy).
   - Hai file đó ngoài Phạm vi. Cần ghi Phát hiện (mục Phát hiện hiện chỉ nhắc products.js) và sửa chú thích dòng 78.
3. **[NHẸ · K1]** Chú thích sai hoặc thiếu:
   - duLieu.js:49 ghi kiemTin trả `{ nd, hen, hetHan }`, thực tế trả thêm `hanTuDat` (dòng 72).
   - routes/kh/index.js:74-77: khối JSDoc TOPPING-1 của menuKhach nay treo trước hienTrenApp, hai khối /** */ liền nhau.
   - nhomKhach.js:66-67 vẫn chỉ ghi "không bao giờ đẩy quá trần". Chưa nói rủi ro ngược chiều (hai tin đua thì cả hai dòng thành `hop`) mà lỗi 5 lần soát 2 nêu; vòng sửa 2 chỉ sửa mục Phát hiện.
4. **[NHẸ · quy trình, LUAT §6.3–6.4]** Hai mục lần 2 đã nêu mà vòng sửa 2 không xử lý, cũng không ghi lý do:
   - B7: kế hoạch hứa ca T10 "CSS không bề rộng cố định > 390 px" (ke_hoach.md:349, :311), nhưng bài không có ca T10 (grep `k('T` chỉ ra T1–T6, T11, T13). Thao tác thử tay bước 2 cũng chưa ghi trong trang_thai.md.
   - B9: kết quả `npm test`, `--day-du`, `cong.js chay`, `/soat-bao-mat` sau vòng 2 chưa ghi.
5. **[NHẸ · Đơn giản / sai chỗ, LUAT §3]**
   - `hienTrenApp` nằm trong file route. server/thong_bao/mo.js:16 lại `require('../routes/kh')`, tức mục nghiệp vụ nạp ngược vào file route 570 dòng. Quy tắc dùng ở ≥ 2 chỗ nên ở `utils/`, hoặc đặt cạnh `menuApp` trong products.js. Gom vào đó thì donApp, manKhach và products.js dùng chung được.
   - kiemTin gọi kiemMo hai lần (duLieu.js:32 và :65). Tin `mon:` vì vậy tính `menuApp()` (cả tồn kho) hai lần mỗi lần tạo hoặc sửa tin.

NGHI NGỜ:
- gui.js:92-93: khi nhịp dời tin vì giờ yên lặng, hạn mặc định không tính lại; còn kiemTin (duLieu.js:60, 65) thì tính hạn SAU khi dời. Cách nhịp làm khớp câu 3 của chủ quán (Giờ vàng đã hết thì lỡ giờ), nên mình không xếp vào lỗi. Hai đường lệch nhau thì nên có một câu ghi rõ.
- mo.js:29: Giờ vàng đang tắt thì `ketThucGioVang` trả null. Sửa một tin `gio_vang` có hạn mặc định đúng lúc đó → hạn biến mất im lặng, tin gửi không còn hạn.
- Tấm Sửa để ô hạn trống khi hạn là mặc định (SoanTin.jsx:151-152), không có dòng nhắc nào, trong khi danh sách Sắp gửi vẫn hiện "hết hạn …" (index.jsx:71). Chủ quán có thể tưởng hạn đã bị xoá.
- thu_THONGBAOKM1.js:197 bật `ban_khong_kiem_kho` cho CẢ bài, nên nhánh `chua_cong_thuc` của `sellable` (products.js:65) không còn đi qua trong bài này (đó là phần của menuApp).
- G19 chỉ thử kho thiếu CẢ hai cột. Kho đã có `so_sua` mà thiếu `han_tu_dat` (đã chạy 076 bản 9247f1be) không có ca; themCot (chay.js:27) bỏ qua cột đã có, theo cách chung.
- Cửa `PUT /tin/:id` không có khoá chống ghi đè khi hai quản lý cùng Sửa một tin (người lưu sau thắng) — ngoài lỗi vòng này.

NGHIỆM THU: 20/22 mục của bước 1–2 có bằng chứng · thiếu: B7 (không có ca T10 390 px như kế hoạch hứa, không ghi thử tay), B9 (chưa ghi npm test / --day-du / cong.js / soat-bao-mat sau vòng 2). Không tính B10 gốc (chủ quán thử tay), B10 Giờ vàng (bước 3), B11 (chờ ghép main), Q4 (bước 4), Q11.
- B1 có: T1, T2, G1.
- B2 có: G2a–g, T3.
- B3 có: G3a–k, thêm G3f mới.
- B4 có: G4a–c, G4g, G4h, G13.
- B5 có: G5a–d, f–k, G1′, G18c, G18e.
- B6 có: G6a–m, G18a, G19′.
- B8 quyền có: G10a–f, T6, U1, U2.
- B8 bổ sung có: G13a–e.
- B9 bổ sung có: G14a–h, T13.
- B12 có: G12a–g, G8i, G8l.
- Q1 có: G9a–f, U5.
- Q2 có: G16a–c, G16a′, G5g, U8.
- Q3 có: G6b, G6b′, G5f, G6c‴.
- Q5 có: G6i, G18a, G9f, G17j.
- Q6 có: G5h.
- Q7 có: qua B12.
- Q8 có: G8l.
- Q9 có: G11a–d, G13e.
- Q10 có: G15a–c.
- Q12 có: G17a–l, U3d, U4 — nhưng còn lỗ kiểm ở lỗi 1.
- Tên ca đều tra thấy bằng grep `k('G…` trong bài.
- K3: các ca mới G3f, G5k, G6m, G17k, G17l, G19, G19′, U3d có dòng đỏ trên bản chưa vá trong bang_chung_do.txt (164 · 9). Các ca này không phụ thuộc giờ thật: dùng `tao` với giờ cố định L('09:00'), `gioCo`, năm 2099 và `tbkm_bo_gio_yen=1`.
- K5: các luồng hợp lệ đều không bị chặn oan:
  - Sửa tin hạn mặc định (G17k) và hạn tự đặt (G17l); Gửi lại bỏ hạn (U3d).
  - Topping có giá bán riêng → 200 (G3f).
  - Món khi bật "Bán không kiểm kho": `tonMenu` cho `chua_cong_thuc:false` (kho/banHang.js:146-147).
  - Kho mới chạy 076+077 (bài dựng kho từ đầu); kho chạy 076 cũ (G19, và kho thật `data/pos_thu.db`).
- Đường tiền (P3/P4): không file tiền nào bị đụng. Mọi file đổi trên nhánh đều nằm trong Phạm vi. Ở routes/kh/index.js, /menu chỉ tách vị từ ra hàm riêng, kết quả trả không đổi (thu_HOPDONG_KH 197/0).
- P1: build nháp trùng từng byte với `client/dist`.
- 076 đúng là bản đầu: `git diff 959e9b13 6c932228` chỉ khác chú thích, `git diff 6c932228 HEAD` rỗng.

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test`, `--day-du`, `cong.js chay`, `dot_bien.py` (bị cấm, phiên chính đang chạy).
- Không kiểm giao diện thật ở 390 px trên điện thoại.
- Không biết kho Replit hay Turso đã chạy 076 chưa; chỉ thấy kho thử trên máy này đã chạy cả 077.
- Không thử hai nhịp đua thật trên Turso.
- Đột biến (a) và (b) chỉ chạy một lần mỗi cái (bài tất định).

BÀI HỌC:
- **KHOÁ (bài thử):**
  - Cột "loại" đi kèm một giá trị (`han_tu_dat` đi với `het_han`) phải có ca đổi LOẠI qua đường Sửa rồi đọc lại bằng đường Sửa thứ hai. Đột biến cho từng câu ghi cột đó: INSERT, UPDATE, SELECT; vòng này mới phủ INSERT và SELECT.
  - Mọi ca kế hoạch hứa (T10) phải có trong bài, hoặc ghi rõ lý do bỏ. Nên có phép đối chiếu mã ca trong bảng nghiệm thu của ke_hoach.md với mã `k('…` trong bài.
- **KHOÁ (người gác / cổng):** từ 1af8df42 tới 546de998, ba bài GONMENU1, GONMENU2, DTLUI1 đỏ qua nhiều commit (bước 2 thêm nút) mà soát lần 2 không bắt. Máy mây không có hook nên cần chặn push khi `npm test` đỏ (K6).
- **NGUYÊN TẮC (K4):** gom "một vị từ" thì grep dạng PHỦ ĐỊNH của nó nữa (`!p.sellable || (p.la_topping && !(…))`), không chỉ dạng khẳng định. Chỗ chép ngoài Phạm vi phải vào Phát hiện ngay trong vòng sửa đó.
- **NGUYÊN TẮC (K1):** lời soát đã nêu mà vòng sửa quyết không làm (B7/T10, chú thích nhomKhach.js) phải có một dòng "không làm vì …" trong bảng vòng sửa, đừng bỏ im lặng.

## Vòng sửa cuối (10.12 — sau soát lần 3, LUAT §6.5: chỉ còn lỗi NHẸ → sửa trong phiếu, KHÔNG gọi agent soát nữa; commit ghi "vòng sửa 4" theo lời soát)
Bài thử viết trước (commit eb3e7829), chạy trên code ĐANG có với từng đột biến của người soát: (a) bỏ `han_tu_dat` khỏi UPDATE → ✗ G17m; (b) suaTin
luôn ghi 0 → ✗ G17m. Bài trên code hiện tại 176 đạt · 0 hỏng (G17m, U10 xanh — hành vi máy chủ đã đúng từ vòng 2, chỉ thiếu ca canh).

| Lỗi soát | Chỗ vá | Ca | Đột biến |
|---|---|---|---|
| 1 suaTin ghi `han_tu_dat` không ca canh | không đổi code — thêm ca đổi LOẠI hạn qua Sửa rồi Sửa lần hai bằng đúng `tuTin`/`thanTin` của màn | G17m | BV-SUA-HAN-TU-DAT (= đột biến a) · VS-SUA-HAN-TU-DAT-0 (= đột biến b) |
| 2 "MỘT vị từ" chưa đúng hết | sửa chú thích `routes/kh/index.js` (hai chỗ gọi chung + donApp.js / manKhach.js còn chép, ngoài Phạm vi) + Phát hiện | — (chú thích) | — |
| 3 chú thích sai / thiếu | `duLieu.js` kiemTin trả `{ nd, hen, hetHan, hanTuDat }`; `routes/kh/index.js` khối TOPPING-1 về lại ngay trên menuKhach, hienTrenApp đứng trước; `nhomKhach.js` daDay ghi rủi ro ngược chiều (giành trước rồi mới kiểm → hai tin cùng giành thì cả hai `hop`, chỉ thiếu không thừa — đọc `gui.js` giành dòng rồi mới gọi daDay) | — (chú thích) | — |
| 4a B7: ca T10 390 px + thử tay | ca U10 (mã T10 kế hoạch): `ThongBaoKhach/index.jsx`, `SoanTin.jsx`, `CaiDat/ThongBaoKhach.jsx` không có `width` / `minWidth` cố định > 390 (`maxWidth` không tính — không gây tràn ngang); mục "Thử tay" dưới | U10 | VS-UI-RONG-CUNG (ô SĐT gửi thử 150 → 420 px) |
| 4b B9: kết quả kiểm chưa ghi | ghi ở mục "Kiểm sau vòng sửa cuối" dưới | — | — |
| 5a hienTrenApp nằm trong file route | KHÔNG làm vì: chỗ đúng (cạnh `menuApp` trong `routes/products.js`, hoặc một file `utils/` mới dùng chung với donApp / manKhach) đều ngoài Phạm vi; `utils/thongBao.js` có trong Phạm vi nhưng là file đẩy thông báo — đặt quy tắc menu vào đó còn khó tìm hơn. Ghi Phát hiện để việc sau gom một lần cả bốn chỗ | — | — |
| 5b kiemTin gọi kiemMo hai lần | KHÔNG làm vì: lần gọi thứ hai chỉ chạy khi tin HẸN giờ (`hen === luc` thì dùng lại kết quả lần một, duLieu.js:65); tạo / sửa tin là thao tác tay hiếm của quản lý; chưa đo thấy chậm (LUAT §1.3 — không tối ưu sớm). Ghi Phát hiện | — | — |

Nghi ngờ của soát lần 3 — xử lý (đều ghi Phát hiện, không sửa trong vòng cuối vì không phải lỗi soát nêu — LUAT §6.5 "chỉ đúng các lỗi lần soát nêu"):
gui.js dời tin vì giờ yên lặng không tính lại hạn mặc định (khớp câu 3 chủ quán — ghi rõ); Giờ vàng tắt lúc Sửa → hạn mặc định mất; ô hạn trống không nhắc;
`ban_khong_kiem_kho` bật cho cả bài; G19 không có kho thiếu riêng `han_tu_dat`; hai quản lý cùng Sửa → người lưu sau thắng.

## Thử tay cho chủ quán (bước 2 — trên điện thoại, LUAT §6.4)
1. Quản lý › Khuyến mãi › **Thông báo cho khách**: màn không bị tràn ngang, có nút ← về Quản lý.
2. Soạn một tin "Món mới", **hẹn giờ ngày mai**, bấm Lưu → tin hiện ở "Sắp gửi". Bấm **Sửa**, đổi tiêu đề, Lưu → dòng tin ghi "sửa bởi <tên> lúc <giờ>".
3. Bấm **Gửi thử** (chỉ chủ quán thấy nút này, ô SĐT điền sẵn số quán) → điện thoại cài App của quán nhận được tin. Xong bấm Huỷ tin hẹn ở bước 2.

## Câu hỏi
- **C1 (10.12) — nhờ chat ghép main vào nhánh.** Máy không được ghép (người gác `GIT-LENH` / `GIT-KEO`). Việc cần: ghép main 194b4f39
  (XOA-TB-1 v46 + QUAN-TT-2 v47) vào `viec/THONG-BAO-KM-1` rồi push. Máy push sau MỖI commit nên chat ghép lên trên HEAD đã push; máy kéo về bằng
  `git pull --no-rebase --ff-only`. Sau khi ghép máy làm B11 (xoá hộp tin trong đúng chỗ XOA-TB-1 xoá `tb_thiet_bi`) và đánh lại số bước / PHIEN_BAN nếu trùng
  (máy tạm dùng bước 076, hợp đồng v48).
- (cũ, đã được trả lời 10.12)Xem mục "Câu hỏi cho chủ quán" trong `ke_hoach.md` (mỗi câu có đề xuất — bạn chỉ cần trả "đồng ý" hoặc sửa câu nào).

## Phát hiện
- (10.12, soát lần 2) `routes/products.js` (ngoài Phạm vi) danh sách món "xem trước khách thấy" chỉ lọc `sellable`, không lọc topping không bán riêng —
  màn soạn tin cho chọn món đó thì máy chủ trả 400 rõ lời (vị từ App một chỗ ở `routes/kh/index.js` `hienTrenApp`). Nên cho xem trước dùng chung hàm đó.
- (10.12, soát lần 2) Hộp tin (`hopKhach`, `hopChung`) vẫn hiện tin đã dừng vì `cho_mo_khong_con` / `cong_tac_tat` — chạm vào có thể mở món đã ngừng bán
  (App gặp mã lạ → Trang chủ theo hợp đồng). Cần quyết khi làm báo cáo tin (bước 3).
- (10.12, soát lần 2) Bài G8 / G12 dùng ngày cố định 2030 nhưng hộp tin lọc theo `getNow() − 30 ngày` → bài tự đỏ từ khoảng 02.2030. Không gấp.
- (10.12, soát lần 2) Sửa tin chỉ giữ người sửa CUỐI (`sua_boi`, `sua_luc` ghi đè) — kế hoạch đã duyệt chọn vậy; cần lịch sử từng lần sửa thì mở việc sau.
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
- (10.12 — ĐÃ CŨ sau vòng sửa 1: `nhom.daDay` kiểm lại lúc ĐẨY nên không còn đẩy quá trần; rủi ro còn lại NGƯỢC chiều — hai tin đua theo thứ tự
  giành–giành–đếm–đếm thì cả hai dòng thành `hop`, khách không được đẩy tin nào hôm đó, tin vẫn vào hộp tin. Dòng gốc giữ để tra:) Trần tin / ngày: hai tin KHÁC nhau được lập danh sách cùng lúc (hai nhịp chồng nhau — "Gửi ngay" gọi nhịp đúng lúc nhịp phút đang chạy, hoặc
  nhịp trước gửi lâu hơn 1 phút) có thể đẩy quá trần MỘT tin cho một khách — `da_day` đếm lúc lập danh sách. Trong MỘT nhịp các tin chạy tuần tự
  (`gui.js` chayNhip). Không đụng tiền; nếu cần chặn hẳn: xếp các nhịp nối đuôi nhau trong `gui.js`.
- (10.12) `/api/kh/hang`, `/gio-vang`, `/gio-hoat-dong` không token mà không qua `giuLuotMenu` (khác `/menu`, `/chuong-trinh`, `/thong-bao/chung`). Ngoài việc này.
- (10.12, soát lần 3) Quy tắc "món khách thấy trên App" còn CHÉP ở `server/utils/donApp.js:213` (dạng phủ định `!p.sellable || (p.la_topping && !(p.gia_ban_rieng > 0))`,
  đơn App) và `server/utils/manKhach.js:123` (màn khách ở quầy) — ngoài Phạm vi. Cùng `routes/products.js` (xem trước) và `hienTrenApp` (đang ở
  `routes/kh/index.js`, `thong_bao/mo.js` nạp ngược vào file route): nên gom MỘT hàm vào `server/utils/` (hoặc cạnh `menuApp`) rồi bốn chỗ cùng gọi.
- (10.12, soát lần 3) `duLieu.js` kiemTin gọi `kiemMo` hai lần khi tin hẹn giờ (tin `mon:` tính `menuApp()` hai lần) — chưa đo chậm, để đó; gom khi đo thấy cần.
- (10.12, soát lần 3) Nhịp dời tin vì giờ yên lặng (`gui.js`) KHÔNG tính lại hạn mặc định, còn kiemTin lúc tạo / sửa thì tính theo giờ đã dời — chủ ý: khớp câu 3
  của chủ quán (Giờ vàng hết thì tin lỡ giờ, không gửi).
- (10.12, soát lần 3) Sửa một tin `gio_vang` hạn mặc định đúng lúc Giờ vàng đang TẮT → `ketThucGioVang` trả null → tin mất hạn, gửi không hạn. Hiếm (Sửa
  tin Giờ vàng khi đã tắt Giờ vàng); nên chặn 400 hoặc giữ hạn cũ — cần chủ quán chọn, việc sau.
- (10.12, soát lần 3) Tấm Sửa để ô hạn TRỐNG khi hạn là mặc định, không có dòng nhắc "để trống = hạn tự tính", trong khi "Sắp gửi" vẫn hiện "hết hạn …".
  Nên thêm một dòng nhắc nhỏ dưới ô hạn — việc giao diện sau.
- (10.12, soát lần 3) Bài `thu_THONGBAOKM1.js` bật `ban_khong_kiem_kho` cho cả bài → nhánh `chua_cong_thuc` của menuApp không đi qua trong bài này (bài kho
  riêng canh); G19 chỉ thử kho thiếu CẢ hai cột 077 (kho thiếu riêng `han_tu_dat` đi cùng đường `themCot` bỏ qua cột đã có).
- (10.12, soát lần 3) `PUT /pos/thong-bao/tin/:id`: hai quản lý cùng Sửa một tin → người lưu sau thắng (không khoá phiên bản). Không đụng tiền; nếu cần:
  thêm `so_sua` vào điều kiện UPDATE (cột đã có) và trả 409.

## Đột biến vòng sửa cuối (`python3 viec/THONG-BAO-KM-1/dot_bien.py` — đủ bộ, 10.12)
ĐỐI CHỨNG thu_THONGBAOKM1.js (bản sao chưa đột biến): xanh — 176 đạt · 0 hỏng · **ĐỘT BIẾN THONG-BAO-KM-1: 85/85 bị bắt** (82 cũ + BV-SUA-HAN-TU-DAT,
VS-SUA-HAN-TU-DAT-0, VS-UI-RONG-CUNG). Sau khi siết U10 (37908b37) chạy lại VS-UI-RONG-CUNG + BV-UI-ROUTE: 2/2 BẮT.

## Kiểm sau vòng sửa cuối (B9 — LUAT §6.3)
- `node cong_cu/thu_THONGBAOKM1.js`: 176 đạt · 0 hỏng (HEAD 37908b37); cây gốc 3 đạt · 52 hỏng.
- `npm test` (0f070fb7 — sau đó chỉ đổi bài thử và hồ sơ): ĐẾM PASS 212 · FAIL 0 · CẢNH BÁO 1.
- `node kiem_tra_truoc_khi_giao.js --day-du`: ĐẾM PASS 216 · FAIL 0 · CẢNH BÁO 1 (HEAD ad5f8c5e; lần chạy đầu bị dừng vì giới hạn 10 phút của lệnh nền, chạy lại xong).
- Bài cũ (vòng 2, không đổi từ đó): thu_HOPDONG_KH 197/0 · thu_GONMENU1 79/0 · thu_GONMENU2 63/0 · thu_DTLUI1 50/0 · thu_GIAODIEN2 113/0 (người soát lần 3 chạy lại ở 73dbb900).
- `/soat-bao-mat`: mục dưới — 0 lỗ hổng trước lọc, 0 sau lọc.
- `node tu_chay/cong.js chay . 01c85316^ HEAD viec/THONG-BAO-KM-1`: dòng kết quả ở cuối file.

## Soát bảo mật
(`/soat-bao-mat` — subagent độc lập chỉ đọc, nguyên văn; lỗ hổng trước lọc: 0 · sau lọc: 0 — bước lọc không cần chạy.)

# Kết quả soát bảo mật — nhánh viec/THONG-BAO-KM-1 (01c85316^..HEAD)

**Không có lỗ hổng nào** đạt ngưỡng tin cậy ≥ 0.8 (HIGH/MEDIUM). Mình đã đọc hết phần diff code: server/** (26 file đổi, ~1.300 dòng) và client/src. Phần build client/dist, bài thử cong_cu/thu_*.js và hồ sơ viec/** không soát, đúng như phạm vi được giao.

## Các vùng đã soát và căn cứ

1. **Phân quyền các route quầy mới — `server/thong_bao/duong.js`**
   - Dòng 25 (`router.use(authenticate, checkPermission('gui_thong_bao_khach'))`) chặn mọi cửa dưới `/api/pos/thong-bao` (mount ở server/index.js:138).
   - `checkPermission` (server/middleware/auth.js:101-126) cho chủ quán qua, các vai khác phải có dòng trong `pos_permissions`.
   - PUT `/tin/:id` kiểm thêm vai `VAI_SUA_TIN` (owner, manager). POST `/gui-thu` kiểm thêm `role === 'owner'`.
   - Huỷ và sửa đều có điều kiện `trang_thai = 'hen'` ngay trong câu ghi, và kiểm `changes`.
   - Mã tin `idCua` lọc bằng `^\d{1,12}$`.

2. **Khách A đọc hoặc sửa hộp tin của khách B — `server/thong_bao/cuaKhach.js` và `duLieu.hopKhach`**
   - GET `/thong-bao` nằm sau `xacThucKhach` (kh/index.js, đường khai sau `router.use(xacThucKhach)`).
   - `req.khach` đọc lại từ CSDL theo id trong token (khachAuth.js:41-44), không lấy từ tham số hay thân yêu cầu.
   - Tin ưu đãi lọc bằng `n.khach_id = khach.id`.
   - Tin đơn lọc bằng `a.phone = khach.phone`. Cách này cùng khuôn với các đường đơn App đang có (utils/donApp.js:444, 577).
   - Không có cửa nào cho khách sửa hộp tin.
   - Hai cửa không cần token:
     - `/thong-bao/chung` chỉ trả tin có `gui_cho = 'tat_ca'`. Tin gửi thử (`gui_cho = 'thu'`) và tin gửi theo nhóm không lọt ra.
     - `/thong-bao/:id/cham` chỉ thêm một dòng đếm, không mang danh tính, không trả dữ liệu.
   - `thietBi.go` (gỡ máy) vẫn lọc `khach_id = req.khach.id` trước khi gọi `goMay`.

3. **SQL ghép chuỗi — `server/thong_bao/nhomKhach.js`, `tinh.js`, `duLieu.js`**
   - Mọi giá trị đi qua tham số `?`.
   - Nhóm "Theo hạng thẻ" truyền danh sách SĐT qua `json_each(?)`. Nhóm "Lâu chưa ghé" truyền mốc ngày qua tham số.
   - Phần chữ được ghép vào SQL chỉ dựng từ hằng số trong code (`NEN_TANG_SQL`, `TRANG_THAI_NHAN`, `mayUuDai`, các dấu `?` trong `docCaiDatKm`).
   - `gui_cho` đi qua `dieuKienNhom`: phải là chuỗi, mã nhóm nằm trong danh sách trắng `NHOM`, số dạng `^\d{1,4}$`. Gửi `gui_cho` dạng mảng qua query thì bị từ chối (null).

4. **Chỗ mở trong App — `server/thong_bao/mo.js`**
   - Chỉ nhận các giá trị cố định trong `CO_DINH`, hoặc `mon:` / `ct:` kèm mã khớp `^[A-Za-z0-9_-]{1,64}$`.
   - Mã món phải đang hiện trên App, mã chương trình phải đang chạy.
   - `don:` không soạn tay được. Chỉ máy chủ tự dựng cho tin đơn, và chỉ dùng mã đơn của chính khách.

5. **Gửi thử**
   - Chỉ chủ quán (duong.js:631).
   - Gửi tới SĐT bất kỳ là đặc quyền chủ quán có chủ ý, và chỉ tới máy đã bật Ưu đãi (`mayCua`, dùng vị từ `mayUuDai`).
   - Tin thử mang `trang_thai = 'thu'`, nên không vào hộp tin chung và không đếm lượt mở được.

6. **Sao lưu — `server/routes/backup.js`**
   - Các bảng `tb_km_*` mới không chứa token, endpoint hay khoá. Sổ đồng ý chỉ có `khach_id`.
   - `tb_thiet_bi` vẫn bỏ cột `dia_chi`, `p256dh`, `auth` khi xuất.
   - Khôi phục bỏ qua các trang tin ưu đãi trong `lapKeHoachBoKhoa`. Hàm này được dùng chung cho cả `/preview-restore` lẫn `/restore` (dòng 481, 512).

7. **Cài đặt — `server/routes/settings.js:164-177`**
   - Khoá `tbkm_bat_lai_luc` bị chặn 403 (nó cũng mang tiền tố `tbkm_`).
   - Các khoá `tbkm_*` chỉ chủ quán đổi được, và phải qua `kiemCaiDatKm`.
   - Ngoài PUT `/` thì không có đường ghi `pos_settings` nào khác nhận khoá tuỳ ý (đã grep `INTO pos_settings`).

8. **Máy nhận thông báo — `routes/kh/thietBi.js`, `utils/thongBao.js`**
   - Công tắc `cho_phep` và `nen_tang` được kiểm kiểu và đối chiếu danh sách trắng.
   - Ghi máy và ghi sổ đồng ý nằm trong một giao dịch.
   - Log không chứa token, endpoint hay khoá. Thân tin đẩy chỉ có tiêu đề, nội dung, mã tin, nhóm và chỗ mở.
   - Việc chuyển máy sang khách khác theo token APNs / Web Push là hành vi đã có từ THONG-BAO-1, không phải do PR này thêm.

9. **Màn quầy — client/src**
   - Không dùng `dangerouslySetInnerHTML` hay `innerHTML`.
   - Mọi lời gọi máy chủ đi qua `utils/api.js`.

## Ghi chú (không phải lỗ hổng, không báo)

`/thong-bao/chung` và `/cham` giới hạn số lượt theo `req.ip`, mà sau Cloudflare thì `req.ip` là IP chung (KHUON_LOI K1). Khi đó kẻ phá có thể đếm khống lượt mở hoặc làm cạn chung trần lượt với `/menu`. Chuyện này thuộc nhóm giới hạn lượt / từ chối dịch vụ, nằm trong danh sách loại trừ nên mình không xếp thành lỗ hổng.

SOÁT BẢO MẬT: ĐẠT

SOÁT LẦN CUỐI: chat soát thay

## Báo cáo (bước 1–2 + ba vòng sửa)
```
VIỆC:        THONG-BAO-KM-1 — Bảng gửi thông báo cho khách (bước 1 máy chủ + hợp đồng v48; bước 2 màn quầy, ô cài đặt, nút Sửa)
ĐÃ SỬA:      server/thong_bao/{duong,duLieu,gui,tinh,nhomKhach,mo,cuaKhach,soDongY,hangSo}.js — mục nghiệp vụ mới (soạn/hẹn/sửa/huỷ/gửi tin,
             hộp tin khách, trần ngày, giờ yên lặng, sổ đồng ý); server/utils/thongBao.js — tách hàm gửi dùng chung; server/routes/kh/{index,thietBi}.js
             — cờ khuyen_mai, hộp tin, /thong-bao/chung, hienTrenApp; server/nang_cap/076_thong_bao_km.js + 077_tin_sua_han.js; routes/settings.js
             (khoá tbkm_*), routes/backup.js; utils/danhSachQuyen.js (gui_thong_bao_khach); HOP_DONG_API_KH.md v48;
             client/src/pages/ThongBaoKhach/{index.jsx,SoanTin.jsx,tinh.js}, CaiDat/ThongBaoKhach.jsx, QuanLy/menu.js, App.jsx, utils/api.js; client/dist.
             Vòng cuối: duLieu.js:48-50 chú thích kiemTin; routes/kh/index.js:74-80 thứ tự JSDoc + lời "một vị từ"; nhomKhach.js:66-69 rủi ro ngược của daDay.
BÀI THỬ:     cong_cu/thu_THONGBAOKM1.js — cây gốc 3 đạt · 52 hỏng (no such table tb_km_gui, U1/U10 không có tệp…); HEAD 176 đạt · 0 hỏng.
             Ca vòng cuối: G17m đỏ với BV-SUA-HAN-TU-DAT / VS-SUA-HAN-TU-DAT-0; U10 đỏ trên gốc + với VS-UI-RONG-CUNG.
             Đột biến 85/85 BẮT, đối chứng xanh. Bài cũ danh sách trắng GONMENU1/GONMENU2/DTLUI1/GIAODIEN2 đỏ trên gốc, xanh ở HEAD.
ĐÃ RÀ K4:    grep "han_tu_dat|hanTuDat" server/ client/src → INSERT (taoTin), UPDATE (suaTin), SELECT (dsTin), tuTin — 4 chỗ, mỗi chỗ một đột biến;
             grep "sellable" server/ → routes/kh/index.js (hienTrenApp, 2 chỗ gọi), utils/donApp.js:213, utils/manKhach.js:123, routes/products.js —
             3 chỗ ngoài Phạm vi → Phát hiện; grep "width|minWidth" 3 tệp màn → không chỗ nào > 390 (U10 canh).
CHƯA KIỂM:   - Thử tay trên điện thoại thật (390 px, nhận tin trên màn khoá, bấm mở đúng món) — chủ quán làm 3 bước ở mục "Thử tay".
             - APNs / Web Push thật: bài dùng máy giả, không gửi tin thật tới khách (phiếu Cấm).
             - Hai nhịp đua thật trên Turso (bài đua trên libsql cục bộ).
             - Kho Turso / Replit đã chạy bước 076 chưa — chỉ biết kho thử máy này đã chạy cả 077.
             - B11 (xoá hộp tin khi xoá tài khoản) chờ chat ghép main (câu hỏi C1); bước 3–4 chưa làm.
             - Giờ vàng tắt lúc Sửa tin gio_vang → mất hạn (Phát hiện, chưa có ca).
GIT:         (dòng git log --oneline -2 ở commit hồ sơ cuối — xem dưới)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 4 · BỎ 3 — chi tiết ở ## Bài học
```

## Bài học
Gom: soát lần 1–3 (lỗi bắt được), đột biến SỐNG / LẠC / HỎNG (BV-TRAN-NGAY, VS-HAN-TU-DAT-LUON, BV-SUA-AI), ba bài cũ đỏ qua nhiều commit,
dữ liệu thử sai (món không công thức), lệnh bị người gác chặn (B-PHANTICH, B-CHUONGTRINH, B-MANOI, B-CD-VITRI, GIT-TUYCHON, G0-NGOAI, B-BIMAT-CHU),
báo cáo soát lần 3 suýt mất sau khi phiên nén bộ nhớ, U10 xanh rỗng trên gốc.

**KHOÁ**
1. (Phạm vi — ĐÃ LÀM) Cột "loại" đi kèm giá trị (`han_tu_dat` ↔ `het_han`): ca đổi LOẠI qua Sửa rồi Sửa lần hai (G17m) + đột biến cho từng câu INSERT /
   UPDATE / SELECT / màn (VS-HAN-TU-DAT-LUON, BV-SUA-HAN-TU-DAT, VS-SUA-HAN-TU-DAT-0, BV-DS-HAN-TU-DAT, BV-HAN-TU-DAT-UI). Phép tĩnh trên tệp
   (U10) đỏ khi thiếu tệp — không xanh rỗng.
2. (Ngoài Phạm vi — đề xuất `tu_chay/nguoi_gac` / `cong.js`, sau khai trương vì khung đóng băng) Chặn `git push` khi `npm test` của HEAD đỏ: ca đỏ =
   phiên TB-KM-1 từ 1af8df42 tới 546de998 (GONMENU1 A3d, GONMENU2 B2c, DTLUI1 A1a đỏ qua nhiều commit, máy mây không có hook pre-commit).
3. (Ngoài Phạm vi — đề xuất `cong.js`) Phép đối chiếu mã ca trong bảng nghiệm thu `ke_hoach.md` với mã `k('…` trong bài thử của việc: ca đỏ = T10 kế hoạch
   hứa mà bài không có (soát lần 2 và 3 phải nêu hai lần).

**NGUYÊN TẮC** (đề xuất `KHUON_LOI.md` — ngoài Phạm vi)
1. K4 · Gom "một vị từ" thì grep cả dạng PHỦ ĐỊNH (`!p.sellable || (p.la_topping && !(…))`); chỗ chép ngoài Phạm vi vào Phát hiện ngay vòng đó
   (vòng 2 ghi "MỘT vị từ" trong khi donApp.js / manKhach.js còn chép).
2. K1 · Lời soát nêu mà vòng sửa không làm → một dòng "không làm vì …" trong bảng vòng sửa (B7/T10, chú thích nhomKhach.js bị bỏ im lặng ở vòng 2).
3. K5 · Dữ liệu thử phải là luồng hợp lệ THẬT: món thử không công thức thì App thật không thấy — bản vá đúng mà bài đỏ (vòng 2, 167 · 3).
4. K7 · Báo cáo soát / soát bảo mật chép vào `trang_thai.md` và commit NGAY khi nhận, trước mọi việc khác — phiên nén bộ nhớ làm mất nguyên văn,
   lấy lại từ nhật ký tốn nhiều lượt (người gác chặn script đọc nhật ký — đúng luật).

**BỎ**
1. G5k bản đầu sai điều kiện (mọi khách đã đủ trần) — đã có K3 "ca phải KHÔNG X đủ mọi điều kiện kích hoạt X"; chỉ một lần.
2. Lệnh bị người gác chặn (nối lệnh sau script, `until`/`while`, `git -C`, `cd` giữa lệnh): luật gác đúng, đổi lệnh là qua — không thành lỗi code.
3. Neo đột biến HỎNG sau khi câu UPDATE thêm cột (BV-SUA-AI) — bộ đột biến đã báo HỎNG rõ ràng, phép có sẵn làm việc đúng.
Dọn: không lời dặn nào trong KHUON_LOI / CLAUDE.md có phép máy làm thay mới ở việc này.

## Cổng (`node tu_chay/cong.js chay . 01c85316^ HEAD viec/THONG-BAO-KM-1`, HEAD ceb35780)
Lần đầu (c5209d70) ĐỎ 8 lý do A16: dòng `SỐ CA` ghi thiếu `cong_cu/` (dạng `SỐ CA thu_X.js`) — K2 truy nguyên: cổng đọc đúng đường dẫn bài. Chạy lại 8 bài ở HEAD,
ghi thêm khối `SỐ CA cong_cu/…` (ceb35780). Lần hai:
· CẢNH BÁO A16: `cong_cu/thu_HOPDONG_KH.js` chạy trên gốc in 188 ca ≠ 197 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_THONGBAOKM1.js` chạy trên gốc in 55 ca ≠ 176 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
(Hai cảnh báo: THONGBAOKM1 trên gốc ném lỗi ở khối máy chủ vì chưa có bảng `tb_km_*` nên dừng sớm; HOPDONG_KH trên gốc thiếu các khối hợp đồng v48
mới nên in ít ca hơn — bằng chứng đỏ đã ghi ở các khối trên.)

GIT (báo cáo 7 mục): `git log --oneline -2` →
ceb35780 THONG-BAO-KM-1 vòng sửa 4: SỐ CA đủ đường dẫn cho cổng A16
c5209d70 THONG-BAO-KM-1 vòng sửa 4: soát bảo mật, kiểm, báo cáo 7 mục, bài học
Bài học thêm (NGUYÊN TẮC K7, đề xuất): dòng `SỐ CA` chép ĐÚNG đường dẫn bài như cổng đọc (`cong_cu/thu_X.js`) — tự chạy `cong.js tinh` ngay sau lần ghi đầu.

HEAD ĐÃ KIỂM: ceb35780

## Chat POS bàn 50 — ghép main + HUY-LIEN-2 (nối đuôi) + gộp (11.12)
- Hợp đồng v48 → **v49** (sau SO-DIA-CHI-1 v48); bước 076/077 → **083/084**. thongBao.js: guiMayTho (gửi thô, dùng chung với tin nhân viên) + guiMay (khách: kênh, gỡ máy, sổ đồng ý).
- Chạy trên máy chat ở HEAD: THONGBAOKM1 176/0 · HOPDONG_KH 209/0 · THONGBAOPOS1 92/0 · QUYENRA1 77/0 · HUYLIEN2 151/0 (NDAPI1 đỏ ở máy chat cả trên main — môi trường).
- Phát hiện: kho thử Replit `data/pos_thu.db` đã chạy bước cũ số 76/77 tên 076_thong_bao_km / 077_tin_sua_han — trùng số với 076_giao_viec / 077_thong_bao_nv của main. Kho thử cần dọn sổ nâng cấp (không ảnh hưởng Turso).
- Bước 3–4 (báo cáo theo tin, gợi ý, Giờ vàng tự gửi, mã săn sale) + B11 → việc tiếp THONG-BAO-KM-2 sau khi gộp.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 2dcb78a5
HEAD ĐÃ KIỂM: 1615985c
