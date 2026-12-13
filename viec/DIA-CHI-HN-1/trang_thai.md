# DIA-CHI-HN-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (13.12.2026)
- Nhánh `viec/DIA-CHI-HN-1`, cây sạch (`git status --short` rỗng) · HEAD = FETCH_HEAD = `9bdf0be` (đã đủ commit của origin, không kéo).
- `git log --oneline -3`:
  - `9bdf0be PHIEU: DIA-CHI-HN-1 — tự nối ', Hà Nội' địa chỉ gửi Ahamove + dọn mã chờ khoá gợi ý`
  - `961212f Merge pull request #227 from pos-tuquyduong/viec/TAM-DUNG-BH-2`
  - `c1945ef PHIEU: TAM-DUNG-BH-2 — SỐ CA thu_TRAMMAC1 = 53 (cách đếm của A16, như TRAM-MAC-1 / TRAM-GON-1)`
- Có commit `PHIEU: DIA-CHI-HN-1` (9bdf0be) → đi tiếp.

## Ghi chú máy
- Người gác chặn hai lệnh `grep -r` ở gốc (B-BIMAT-CHU: grep đệ quy chạm `.replit`) → dùng công cụ Grep với `glob` loại `node_modules/.git/dist/viec`; không lách. Vì thế **`.replit` CHƯA được rà** tìm `AHAMOVE_DIA_CHI_*` (xem CHƯA KIỂM).
- Kho mở ở dạng nông (`--is-shallow-repository` = true) → ba phép của `npm test` về lịch sử git (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2: `git log cbbb809..HEAD` — commit không có trong kho nông) đỏ "không đo được". Làm theo bước 1.3 của /lam-viec: `git fetch --unshallow` (chỉ tải lịch sử, không đổi file); chạy lại ba bài → 100 · 40 · 90 đạt, 0 hỏng.
- Một lần chạy `npm test` nền trên gốc bị lẫn code mới giữa chừng (tôi sửa file lúc nó chạy) → bỏ, không dùng làm số đối chiếu; bằng chứng gốc lấy từ bản `git archive 9bdf0be` riêng (bang_chung_do.txt).

## Danh sách mã chờ khoá gợi ý địa chỉ đã BỎ (nghiệm thu 3) — bên máy chủ
Căn cứ: QUYET_DINH_CHU_QUAN 30.11 — Ahamove không có API gợi ý địa chỉ; "dọn mã chờ khoá gợi ý" sau khai trương.
- `server/utils/ahamove.js`: `coGoiY` (đọc biến `AHAMOVE_DIA_CHI_URL` + `AHAMOVE_DIA_CHI_KHOA`), `goiDiaChi`, `tomDiaChi`, `dsDiaChi`, `goiYDiaChi`, `chiTietDiaChi` (gọi `/dplaces/web/v2/autocomplete`, `/gplaces/web/v2/detail`), dòng chú thích đầu file nói hai biến đó, và khỏi `module.exports`.
- `server/utils/giaoHang.js`: nhánh cách 1 của `phanGiaiDiaChi` (tham số `ma_goi_y`, mã lỗi `DIA_CHI_PHAI_CHON_GOI_Y`, `GOI_Y_KHONG_CO`); `goiY(q)` thành hằng `{ cach: 'xac_nhan', goi_y: [] }`; chú thích `nguon: goi_y` của `ghiLoiAhamove`.
- `server/routes/giao-hang.js`: `goi_y: aha.coGoiY()` → `goi_y: false`; `/dia-chi` trả thẳng hằng.
- `server/routes/kh/giao.js`: `goi_y: aha.coGoiY()` → `goi_y: false`; `diaChi` trả `{ success, goi_y: false, data: [] }` (bỏ nhánh `kq.loi` / `kq.cach` chết); `ma_goi_y` không còn chuyển vào `taoBaoPhi`; chú thích đầu file.
- GIỮ (không phải mã chờ khoá — đang dùng): cửa `GET /giao-hang/dia-chi` + `GET /kh/giao/dia-chi` + trường `goi_y` ở hai `cai-dat` (hình dạng cho màn quầy và App KH cũ), trần lượt `GOI_Y_*` của cửa App, `goi_luc_goi_y` (giờ gợi ý của thẻ giao — việc khác), `goi_y` của `thong_bao/`, `kho/`.
- Hợp đồng `/api/kh`: hình dạng + tập trường KHÔNG đổi (`goi_y` luôn false; `data` luôn `[]`; hai mã lỗi chọn-gợi-ý không còn phát ra, App không bao giờ nhận được) → không tăng PHIEN_BAN; `thu_HOPDONG_KH.js` xanh (npm test).

## Nối ", Hà Nội" (nghiệm thu 1, 2)
- `server/utils/ahamove.js`: hằng `THANH_PHO` + `diaChiGuiAhamove` + `diemGiao` (dòng 91–99); `baoPhi` và `taoChuyen` dựng điểm giao bằng `diemGiao(giao)` — MỌI đường (quầy / App Tính phí, thử mã giảm `thuMa`, gọi xe, tìm lại, gọi lại: `giaoHang.js:216,335,650` — đo lại bằng Grep trên HEAD cuối) đều qua hai hàm này. Điểm lấy hàng của quán không đụng.
- Chữ LƯU ở `pos_giao_bao_phi.dia_chi` và chữ TRẢ ra màn / App không đổi — CÓ ca đo (T3, T3b, T3c; đột biến VS-luu-da-noi, VS-tra-da-noi). `pos_giao_chuyen.dia_chi` là bản chép `bp.dia_chi` (`giaoHang.js:425`) nên không đổi theo cấu trúc, nhưng KHÔNG có ca đo riêng (xem CHƯA KIỂM); sổ địa chỉ không đi qua hàm nối.
- Đường `thuMa` → `aha.baoPhi` (kế hoạch ghi "T4") chỉ có ca ở tầng `aha.baoPhi` có `maKm` (T1c): mock DB của bài mới để `ma_bat` tắt nên không chạy qua `gh.thuMa` — ca T4 của kế hoạch đã rớt, ghi ở CHƯA KIỂM.

## Bảng chỗ vá → đột biến (`python3 viec/DIA-CHI-HN-1/dot_bien.py` — 22 đột biến, đối chứng XANH, BẮT 22 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến (VS = vá sai · BV = bỏ vá) | Ca bắt |
|---|---|---|
| `baoPhi` dùng `diemGiao` (ahamove.js:108) | `BV-bo-noi-bao-phi` · `VS-noi-ca-diem-lay` | T1 · T1b |
| `taoChuyen` dùng `diemGiao` (ahamove.js:121) | `BV-bo-noi-tao-chuyen` | T2 |
| nối cuối chuỗi (ahamove.js:96) | `BV-bo-ham` · `VS-phay-cuoi` | U1 · U2 |
| kiểm "đã có thành phố" (ahamove.js:95) | `VS-noi-hai-lan` · `VS-so-co-dau` · `VS-khong-chu-thuong` · `VS-bo-hn` · `VS-bo-ha-noi` · `VS-mot-khoang-trang` | U4 |
| biên của từ (ahamove.js:91) | `VS-bien-truoc` · `VS-bien-sau` | U5 · U5b |
| không phải chuỗi / rỗng (ahamove.js:95) | `VS-khong-kiem-chuoi` · `VS-khong-kiem-rong` | U6 · U6d |
| chữ LƯU / TRẢ giữ nguyên (giaoHang.js:348, 350) | `VS-luu-da-noi` · `VS-tra-da-noi` | T3 · T3b |
| bỏ cách 1 (giaoHang.js:276, 300) | `BV-cach1-con` · `VS-goi-y-van-dung` | C2b · C2 |
| `goi_y: false` cửa quầy (giao-hang.js:35) | `VS-quay-cai-dat-goi-y` | thu_GIAO1 C3b |
| `goi_y: false` cửa App (kh/giao.js:36, 45) | `VS-app-cai-dat-goi-y` · `VS-app-dia-chi-goi-y` | thu_KHMUA2 A6a2 · A1a |

Tên đột biến (đủ): BV-bo-noi-bao-phi · BV-bo-noi-tao-chuyen · BV-bo-ham · VS-noi-hai-lan · VS-so-co-dau · VS-khong-chu-thuong · VS-bien-truoc · VS-bien-sau · VS-bo-hn · VS-bo-ha-noi · VS-mot-khoang-trang · VS-phay-cuoi · VS-noi-ca-diem-lay · VS-khong-kiem-chuoi · VS-khong-kiem-rong · VS-luu-da-noi · VS-tra-da-noi · BV-cach1-con · VS-goi-y-van-dung · VS-quay-cai-dat-goi-y · VS-app-cai-dat-goi-y · VS-app-dia-chi-goi-y

## Phát hiện (ngoài Phạm vi — KHÔNG sửa)
1. `client/src/pages/BanHang/KhungGiao.jsx:98,130` và `client/src/pages/CaiDat/GiaoHang.jsx:75,102,105`: nhánh `ahamove.goi_y` giờ không bao giờ chạy (máy chủ luôn trả false); `GiaoHang.jsx:75` còn liệt kê hai biến `AHAMOVE_DIA_CHI_URL` / `_KHOA` trong chữ hướng dẫn. Việc sau: dọn phía màn (đụng `client/src` → build `dist`).
2. `cong_cu/tu_thu/ahamove_gia.js:41–50` đặt hai biến gợi ý và `cong_cu/tu_thu/kich_ban/07_giao_hang.js:9–24` bấm nút gợi ý (và `cong_cu/tu_thu/thu_tu_thu.js:77` còn đọc `BIEN.AHAMOVE_DIA_CHI_URL`): kịch bản trình duyệt CHẠY TAY (không nằm trong `npm test`) sẽ đỏ ở kịch bản 07 vì App / quầy giờ chỉ có ô chữ. Cần việc riêng sửa kịch bản.
3. `HOP_DONG_API_KH.md` dòng 61, 520, 537, 861, 972 còn mô tả `goi_y` true + `ma_goi_y` + hai mã lỗi chọn-gợi-ý. Hình dạng không đổi nên không bump; lần đổi hợp đồng kế tiếp nên ghi "Ghi chú: gợi ý địa chỉ đã bỏ vĩnh viễn, App chỉ gõ chữ" và bỏ hai mã khỏi `ma_loi`.
4. Địa chỉ ngoài Hà Nội ("…, HCM", tỉnh khác) bị nối thêm ", Hà Nội" ở chuỗi gửi — đúng theo phiếu (chỉ kiểm "có Hà Nội"), quán chỉ giao ≤ `km_toi_da` quanh Hà Nội nên không luồng thật; nếu sau này mở giao liên tỉnh thì phải đổi quy tắc.
5. Tên thành phố là hằng `THANH_PHO` trong `ahamove.js` (quán khác muốn đổi phải sửa code). Nếu cần đóng gói cho quán khác: chuyển sang khoá Cài đặt (đụng màn Cài đặt — ngoài Phạm vi).
6. `ahamove.js:96` `chu.replace(/[\s,.;]+$/, '')` là O(n²) với chuỗi rất dài nhiều khoảng trắng (soát đo 100.000 khoảng trắng ≈ 4,6 s). Không khai thác được hôm nay: mọi đường vào đã bị chặn ≤ 200 / 300 ký tự (`phanGiaiDiaChi`); chỉ cần xử lý nếu sau này có chỗ gọi `diaChiGuiAhamove` (đang export, chỉ bài thử dùng) với chuỗi không giới hạn.
7. Hai hàm cùng tên `diemGiao` khác nghĩa: `ahamove.js:99` (nối thành phố, dựng điểm gửi) và `giaoHang.js:558` (dựng object điểm từ chuyến). Dễ nhầm khi đọc; đổi tên một trong hai ở việc sau.
8. Mock còn `coGoiY` / `chiTietDiaChi` (thu_GIAOMADAU1.js, thu_SODIACHI1.js) và handler `/dplaces` `/gplaces` (thu_GIAO1.js, thu_GIAOTOADO1.js, thu_KHMUA2.js) là CÓ CHỦ Ý: "dây vấp" — ai dựng lại cách gợi ý thì ca lật bị đỏ. Đừng xoá khi dọn.
9. Trần độ dài địa chỉ (200 / 300) kiểm TRƯỚC khi nối nên chuỗi gửi có thể dài hơn 9 ký tự; chưa biết Ahamove có trần riêng.

## Soát độc lập (/ra-soat) — báo cáo của agent, chép lại (13.12.2026)
ĐẠT. Agent chạy lại thu_DIACHIHN1 51 đạt · 0 hỏng, thu_HOPDONG_KH 220, GIAOTOADO1 39, KHMUA2 73, GIAOMADAU1 59, SODIACHI1 122, GIAOMATAI1 59, GIAO1 137 (khớp dòng `SỐ CA`); chạy 4 đột biến (VS-bien-truoc, VS-luu-da-noi, VS-khong-kiem-chuoi, BV-cach1-con) → BẮT 4.
LỖI TÌM ĐƯỢC (đều nhẹ, đã SỬA ở commit 0906ef4e + trang_thai):
1. trang_thai.md — K1: số dòng `giaoHang.js:216,345,660` sai (thật 216, 335, 650) → đã đo lại bằng Grep trên HEAD.
2. trang_thai.md — K1/K3: câu "chữ LƯU `pos_giao_chuyen.dia_chi` không đổi (ca T3…)" không có ca đo → đã sửa lời, ghi CHƯA KIỂM.
3. kh/giao.js:20 — chú thích "gợi ý: App hỏi theo từng chữ gõ" đã cũ → đã sửa.
4. giaoHang.js:277 — `const t =maViTriLenDau(` thiếu khoảng trắng → đã sửa.
5. trang_thai.md Phát hiện 2 — K4: sót `cong_cu/tu_thu/thu_tu_thu.js:77` → đã thêm.
NGHI NGỜ (đã xử lý): `.replace(/đ/gi,'d')` là mã chết (mẫu không chứa chữ d) → ĐÃ BỎ, neo đột biến VS-khong-chu-thuong đổi theo, chạy lại 22/22 BẮT; `replace(/[\s,.;]+$/)` O(n²) nhưng mọi đường vào ≤ 200/300 ký tự → Phát hiện 6; "Hà-Nội" gạch nối → nối thừa vô hại, "Tòa HN-01" không nối (hn là từ riêng theo phiếu); ca T4 thuMa của kế hoạch rớt → CHƯA KIỂM; hợp đồng còn chữ cũ → Phát hiện 3; hai hàm cùng tên `diemGiao` → Phát hiện 7; mock "dây vấp" → Phát hiện 8.
NGHIỆM THU: 4/4 mục có bằng chứng · mục thiếu: không. Chuyến báo phí TRƯỚC deploy rồi gọi xe SAU deploy gửi chuỗi có ", Hà Nội" trong khi `phi_khach` tính theo chuỗi cũ → `chenh` có thể lệch nhẹ (CHƯA KIỂM thật).

## Kết quả kiểm cuối (HEAD 55728725 — mọi code đã nằm trước SHA này)
- `npm test` trên code cuối (sau soát): PASS 224 · FAIL 0 · CẢNH BÁO 2 (hai cảnh báo CHƯA đối chiếu với gốc: lần chạy gốc bị lẫn nên bỏ; việc này không đụng `client/src`, không thêm `fetch`).
- `node tu_chay/cong.js chay . 9bdf0be^ HEAD viec/DIA-CHI-HN-1` → `✓ CỔNG CHẠY ĐẠT`.
- Không đụng `client/src` → không cần build `dist`, không cần `--day-du`.

## Bài học
- **NGUYÊN TẮC (đề xuất cho KHUON_LOI.md, K4 — ngoài Phạm vi, máy KHÔNG tự làm):** đổi chuỗi GỬI ra hệ thống ngoài (địa chỉ Ahamove) → grep MỌI mock tra bảng theo chuỗi nguyên văn đó (thu_GIAOTOADO1 `DEN[gui.address]` vỡ 15 ca; kế hoạch bản đầu sót, agent soát kế hoạch bắt được). Ví dụ: DIA-CHI-HN-1.
- **NGUYÊN TẮC (đề xuất, K1 đã có — lặp):** số dòng trích trong hồ sơ viết SAU khi vá phải đo lại bằng Grep trên HEAD cuối (lỗi 1 của soát).
- **KHOÁ (đề xuất, chưa làm — cần dựng DB giả nặng, ngoài ngân sách "Nhỏ"):** việc "tách chữ lưu / chữ gửi" thêm ca đo luôn bảng đích thứ hai `pos_giao_chuyen.dia_chi` qua `ghiChuyenDon`, hoặc đột biến đưa `diaChiGuiAhamove` vào `ghiChuyenDon`; và ca `gh.thuMa` thật với `ma_bat` bật (T4 của kế hoạch). Gom vào việc `HOC-<n>`.
- **BỎ:** kho mở dạng nông làm 3 phép lịch sử đỏ (bước 1.3 /lam-viec đã có cách `--unshallow`; một lần, môi trường); chạy `npm test` nền lúc đang sửa file nên số liệu lẫn (một lần, tự phát hiện, đã bỏ số đó); người gác chặn `grep -r` ở gốc (đã có luật rõ trong thông báo; dùng Grep có glob).
- Dọn lời dặn: không có lời dặn nào của KHUON_LOI.md / CLAUDE.md đã có phép máy làm thay trong việc này để đề xuất xoá.
- Tóm: KHOÁ 1 (đề xuất) · NGUYÊN TẮC 2 (đề xuất) · BỎ 3.

## BÁO CÁO (CLAUDE.md §7)
VIỆC:        DIA-CHI-HN-1 — máy chủ tự nối ", Hà Nội" vào địa chỉ gửi Ahamove khi thiếu + dọn mã chờ khoá gợi ý địa chỉ
ĐÃ SỬA:      `server/utils/ahamove.js:91–99,108,121` (THANH_PHO + diaChiGuiAhamove + diemGiao; baoPhi / taoChuyen dựng điểm giao qua đó; bỏ coGoiY / goiDiaChi / tomDiaChi / dsDiaChi / goiYDiaChi / chiTietDiaChi) · `server/utils/giaoHang.js:276,300` (phanGiaiDiaChi chỉ còn cách chữ; goiY là hằng) · `server/routes/giao-hang.js:35,37` và `server/routes/kh/giao.js:36,45` (goi_y: false, hình dạng giữ) · bài mới `cong_cu/thu_DIACHIHN1.js` + 1 dòng đăng ký ở `kiem_tra_truoc_khi_giao.js` · 6 bài cũ lật ca / sửa mock (GIAO1, GIAOTOADO1, GIAOMADAU1, SODIACHI1, KHMUA2, GIAOMATAI1)
BÀI THỬ:     chạy trên bản chưa vá (git archive 9bdf0be) → ĐỎ: thu_DIACHIHN1 5 đạt · 46 hỏng (hàm chưa có; gửi không có ", Hà Nội"; cách 1 còn chạy); 6 bài cũ mỗi bài 1–4 ca lật đỏ (GIAO1 4, GIAOTOADO1 2, KHMUA2 2, GIAOMADAU1 1, SODIACHI1 1, GIAOMATAI1 1); sau khi vá → XANH cả 7 (51·39·137·59·122·73·59). Đột biến 22/22 BẮT, đối chứng xanh. `npm test` 224 đạt · 0 hỏng; `cong.js chay` ĐẠT.
ĐÃ RÀ K4:    Grep `\.(baoPhi|taoChuyen)\(` trong server/ → 3 chỗ gọi (giaoHang.js:216, 335, 650), cùng đi qua hai hàm của ahamove.js, đã xử lý ở một chỗ; Grep `AHAMOVE_DIA_CHI|coGoiY|goiYDiaChi|chiTietDiaChi|dplaces|gplaces|DIA_CHI_PHAI_CHON_GOI_Y|GOI_Y_KHONG_CO` trong server/ → 0 chỗ (ca C1 canh tĩnh); `path: [` trong ahamove.js → 2 chỗ, cả hai `diemGiao(giao)` (ca T5); `goi_y` ở thong_bao/, kho/, `goi_luc_goi_y` là việc khác, giữ.
CHƯA KIỂM:   (1) Ahamove THẬT với chuỗi có ", Hà Nội": km / phí / geocode có đổi không, và Ahamove có trần độ dài địa chỉ riêng không (chuỗi gửi dài hơn tối đa 9 ký tự so với trần 200/300) — không gọi Ahamove thật theo luật phiếu; chuyến báo phí trước deploy rồi gọi xe sau deploy có thể lệch `chenh` nhẹ. (2) Đường `gh.goiXe → taoChuyenMoi` thật và `gh.thuMa` với mã bật: chỉ có ca tĩnh T5 + ca ở tầng `aha.baoPhi` / `aha.taoChuyen` thật (T1c, T2). (3) `pos_giao_chuyen.dia_chi` không đổi theo cấu trúc (bản chép `bp.dia_chi`) nhưng không có ca đo riêng. (4) `.replit` / biến môi trường Render có đặt `AHAMOVE_DIA_CHI_*` hay không: người gác chặn grep đệ quy, chưa rà (nếu có đặt thì giờ vô hại). (5) Màn quầy và App KH thật khi `goi_y` luôn false — chỉ suy từ mã, chưa chạy trên điện thoại / trình duyệt; kịch bản tay `cong_cu/tu_thu/kich_ban/07_giao_hang.js` sẽ đỏ (Phát hiện 2, ngoài Phạm vi). (6) Hai CẢNH BÁO của `npm test` chưa đối chiếu với gốc. (7) `HOP_DONG_API_KH.md` còn chữ cũ về `goi_y` true — chưa sửa, chờ chủ quán quyết có làm v57 không.
GIT:         xem dòng log ngay dưới (đẩy lên origin/viec/DIA-CHI-HN-1)
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 2 · BỎ 3 — chi tiết ở ## Bài học phía trên

HEAD ĐÃ KIỂM: 55728725
