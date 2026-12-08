# NHU-CAU-BANG-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/NHU-CAU-BANG-1 · cây sạch
- HEAD 7510794 · FETCH_HEAD 7510794 (bằng nhau — không kéo)
- git log --oneline -3:
  - 7510794 PHIEU: NHU-CAU-BANG-1 — bảng Gắn nhu cầu cho món: dính tiêu đề, lọc nhóm, xếp
  - f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  - 5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c

## Ghi chú phiên
- Bản demo artifact (slug 11f96049…) KHÔNG đọc được: người gác chặn `mcp__claude-artifacts__list_files` (`[CC-LA]` — công cụ không có trong
  danh sách cho phép). Làm theo mô tả hành vi trong mục Nghiệm thu của phiếu (đủ chi tiết); chủ quán so tay với bản demo (CHƯA KIỂM).
- Agent phụ soát kế hoạch: không ngoài Phạm vi; gợi ý dùng lại `boDau` có sẵn (đã làm: `nhuCauBang.js` nhập từ `Kho/chung.js`, bỏ bản
  riêng trong NhuCau.jsx); phần CSS dính chỉ đo được khi có Chromium (cổng PR không có → CHƯA KIỂM); `soMon` ở danh sách trên chỉ đếm đã lưu (Phát hiện).

## Chỗ vá → đột biến (viec/NHU-CAU-BANG-1/dot_bien.py — bản sau vòng soát 1)
| Chỗ vá | Đột biến | Bài bắt |
|---|---|---|
| nhuCauBang.js `theoTen` so tiếng Việt | VS-TEN-SO-THO | NHUCAUBANG1 A3 |
| xếp Ít nhu cầu: hoà → tên; theo ĐÃ LƯU (không nhảy hàng) | VS-IT-HOA-THU-TU-MAY · VS-IT-SO-CHUA-LUU | A4 · A4b |
| lọc "chỉ món chưa gắn" (ncCua) | VS-CHUA-GAN-DA-LUU · BV-CHUA-GAN | A7b · A7 |
| lọc nhóm | BV-LOC-NHOM | A6 |
| Theo nhóm: đang bán trước trong nhóm; dòng nhóm đếm sau lọc; có dòng nhóm | VS-NHOM-KHONG-DANG-BAN · VS-NHOM-DEM-TRUOC-LOC · BV-DONG-NHOM | A2 · A7 · A2 |
| Đang bán trước giữ thứ tự máy chủ | VS-BAN-THEO-TEN | A5 |
| dsNhom: nhóm lạ theo mã; chỉ nhóm có món | VS-NHOM-LA-THEO-XUAT-HIEN · VS-NHOM-KHONG-MON-CON | A1b · A1 |
| NhuCau.jsx số món mỗi cột (chưa lưu) | VS-COT-DEM-DA-LUU | B3b |
| tên nhóm nhỏ chỉ khi xếp khác Theo nhóm | BV-NHOM-NHO · VS-NHOM-NHO-LUON-HIEN | B2 · B1e |
| "đã ẩn" | BV-DA-AN | B1f |
| "Đang hiện x / y" đếm món, không đếm dòng nhóm | VS-DEM-HIEN-GOM-NHOM | B1b |
| Lưu đếm / gửi cả món bị lọc | VS-DEM-LUU-CHI-MON-DANG-HIEN · VS-GUI-CHI-MON-DANG-HIEN | B4b · B4d |
| tô hàng–cột: ô cột, chạm/bàn phím, chuột rời khung xoá, chạm nhấc tay giữ | BV-TRO-COT · VS-TRO-CHI-CHUOT · BV-ROI-KHUNG · VS-ROI-KHUNG-CA-CHAM | B5b · B5d · B5e · B5f |
| ô tick không nhãn trong ô (tên ở đầu cột dính) | VS-NHAN-TRONG-O | NHUCAU1 A3f |
| tải nhóm: nguồn thật; hỏng thì báo trong dòng, không báo nổi | BV-NHOM-THAT · VS-LOI-NHOM-BAO-NOI | B1 · B6 |
| index.css dính đầu cột / tên / góc | BV-DINH-DAU-COT · BV-DINH-TEN · VS-GOC-KHONG-TRAI | C1 (Chromium) |
| khung cuộn riêng 65vh | BV-KHUNG | C1b (Chromium) |
| ô sát tên: bảng rộng theo nội dung, tên ≤ 320 px | VS-SAT-TEN-GIAN · VS-TEN-KHONG-TRAN | C2 (Chromium) |
| 390 px: dòng công cụ xuống dòng, ô ≥ 40 px, khối điện thoại không đổi chiều cao | VS-390-KHONG-XUONG-DONG · VS-390-O-THAP · VS-O-DIEN-THOAI-DOI-CAO | C3b · C3 (Chromium) · NHUCAU1 A3i3 |
| thu_DTDINH1 A2f/A2g: miễn đầu cột chỉ khi .nc-bang là khung cuộn ở MỌI bề rộng (css đã build) | VS-DT-KHUNG-MEDIA-BO-CUON · VS-DT-KHUNG-LUAT-SAU · VS-DT-KHUNG-MEDIA-MAXH-NONE · BV-DT-KHUNG-HET-CUON · VS-DT-THANH-KHAC-DINH · VS-DT-MIEN-CA-NHOM | DTDINH1 A2g ×3 · A2f ×3 |
| npm test chạy bài | BV-BO-KIEM | K1 |

Tên đột biến (42): VS-TEN-SO-THO, VS-IT-HOA-THU-TU-MAY, VS-IT-SO-CHUA-LUU, VS-CHUA-GAN-DA-LUU, BV-CHUA-GAN, BV-LOC-NHOM, VS-NHOM-KHONG-DANG-BAN,
VS-NHOM-DEM-TRUOC-LOC, VS-BAN-THEO-TEN, VS-NHOM-LA-THEO-XUAT-HIEN, VS-NHOM-KHONG-MON-CON, BV-DONG-NHOM, VS-COT-DEM-DA-LUU, BV-NHOM-NHO,
VS-NHOM-NHO-LUON-HIEN, BV-DA-AN, VS-DEM-HIEN-GOM-NHOM, VS-DEM-LUU-CHI-MON-DANG-HIEN, VS-GUI-CHI-MON-DANG-HIEN, BV-TRO-COT, VS-TRO-CHI-CHUOT,
BV-ROI-KHUNG, VS-ROI-KHUNG-CA-CHAM, VS-NHAN-TRONG-O, VS-LOI-NHOM-BAO-NOI, BV-NHOM-THAT, BV-DINH-DAU-COT, BV-DINH-TEN, VS-GOC-KHONG-TRAI, BV-KHUNG,
VS-SAT-TEN-GIAN, VS-TEN-KHONG-TRAN, VS-390-KHONG-XUONG-DONG, VS-390-O-THAP, VS-O-DIEN-THOAI-DOI-CAO, VS-DT-KHUNG-MEDIA-BO-CUON, VS-DT-KHUNG-LUAT-SAU,
VS-DT-KHUNG-MEDIA-MAXH-NONE, BV-DT-KHUNG-HET-CUON, VS-DT-THANH-KHAC-DINH, VS-DT-MIEN-CA-NHOM, BV-BO-KIEM
- Lần chạy đầu (33 tên, HEAD trước vòng 1): 31 BẮT · 2 LẠC — VS-COT-DEM-DA-LUU (ca B3b chọn hai thay đổi bù nhau −1 +1 → che lỗi: K3) và
  VS-TRO-CHI-CHUOT (bài sập thay vì báo đỏ B5d). Sửa bài, chạy lại → BẮT.
- Sau vòng 1 (42 tên): đối chứng 3 bài xanh (DTDINH1 23/0 · NHUCAU1 148/0 · NHUCAUBANG1 39/0) → 41 BẮT · 1 HỎNG (VS-IT-HOA-THU-TU-MAY neo chuỗi cũ
  sau khi đổi `it` sang đã lưu — K4 neo đột biến); sửa neo, chạy lại riêng → BẮT. Tổng 42/42 BẮT.

## Vòng sửa 1 (sau soát vòng 1)
- Lỗi 1 (A2g lỗ @media / luật sau): `laKhungCuon` đòi MỌI luật nhắm `.nc-bang` (cả @media, cả luật sau) giữ overflow auto/scroll và không max-height none
  + luật chung có max-height; chú thích nói rõ giới hạn "selector so nguyên văn". 3 đột biến A2g có tên (đúng ca người soát dựng lại: VS-DT-KHUNG-MEDIA-BO-CUON).
- Lỗi 2 (giữ nhãn ẩn để bài cũ xanh): bỏ `<span class="nc-nhan">` + lớp `nc-dau-tick` không còn CSS + `.nc-nhan` + `min-height` thừa trong @media;
  sửa bài cũ thu_NHUCAU1 A3f / A3i3 là bài sửa thường (bản gốc đỏ trên code mới — bang_chung_do mục 3), cùng cách với thu_DTDINH1.
- Lỗi 3: đột biến DTDINH1 vào dot_bien.py có tên + đối chứng từng bài. Lỗi 4: "11 ✓" → 10 dòng C (bang_chung_do mục 1).
- Nghi ngờ chạm iOS: khung chỉ xoá vệt tô khi CHUỘT rời (`pointerType === 'mouse'`); chạm nhấc tay giữ vệt tới ô chạm sau (ca B5f + VS-ROI-KHUNG-CA-CHAM).
  Safari iOS thật vẫn chưa đo → thử tay A9.
- Nghi ngờ "Ít nhu cầu" nhảy hàng: xếp theo nhu cầu ĐÃ LƯU (ca A4b đổi); số món mỗi cột + lọc "chỉ chưa gắn" vẫn tính chưa lưu (phiếu A4, A8).
  Đây là lựa chọn của máy (phiếu không nói cách xếp) — chủ quán xác nhận khi thử tay; muốn tính chưa lưu thì đổi một dòng `nhuCauBang.js` (`it:`).
- Nhỏ: `locXep` đếm số món nhóm bằng một Map thay vì `filter` lồng. Màu tiêu đề cột khi tô giữ `var(--do)` (đỏ thương hiệu = --primary) — thử tay.

## Phát hiện (không sửa — ngoài phiếu)
- `NhuCau.jsx` `soMon` (danh sách nhu cầu phía trên, "N món đang gắn") chỉ đếm nhu cầu ĐÃ LƯU, còn đầu cột bảng (A4) tính cả thay đổi chưa lưu →
  khi đang tick dở hai con số trên cùng màn khác nhau. Phiếu cấm đụng phần danh sách phía trên — chủ quán quyết có cần đồng bộ không.
- Lọc "Chỉ món chưa gắn" tính theo trạng thái ĐANG tick (phiếu A8: "ca món có thay đổi chưa lưu làm nó hết / có nhu cầu"): tick một ô là món rời
  danh sách ngay — muốn gắn 2 nhu cầu cho một món thì bỏ lọc. Xếp "Ít nhu cầu" theo ĐÃ LƯU (lựa chọn của máy, xem Vòng sửa 1). Máy không đọc được bản demo.
- Bài cũ thu_NHUCAU1 A3e ("món tắt bán nằm SAU mọi món đang bán") vẫn xanh nhờ dữ liệu thử (api giả ném lỗi nhóm → nhóm theo mã, juice trước tea);
  mặc định nay là Theo nhóm (món ẩn cuối NHÓM) — tên ca rộng hơn hành vi. Chưa sửa vì bài vẫn đúng trên dữ liệu đó và xanh trên gốc (đổi cần `## Bài thử cũ sửa`).

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose, HEAD 1898e7c3) — nguyên văn
KHÔNG ĐẠT

Nói ngắn: phần code của phiếu chạy đúng. Bài thử mới đỏ trên gốc và xanh trên code mới; mình chạy lại cả 33 đột biến, bắt đủ 33/33; `client/dist` build khớp `src`. Không đạt vì hai lẽ. (1) Mục A8 (npm test · --day-du · /ra-soat · cong.js chay) và A9 (các bước thử tay) chưa có bằng chứng trong `trang_thai.md`. (2) Phép miễn mới thêm vào `thu_DTDINH1.js` có một lỗ: mình đã dựng lại được, chi tiết ở dưới. Không có lỗi tiền, không có lỗi bảo mật.

LỖI TÌM ĐƯỢC:
1. `cong_cu/thu_DTDINH1.js:124` (`laKhungCuon`) + `:129` (ca A2g) — phép miễn A2f chỉ đòi CÓ MỘT luật `.nc-bang` (không nằm trong @media) có max-height + overflow auto, chứ không kiểm luật thực sự có hiệu lực. Tên ca A2g ghi "(không @media)" nhưng máy không kiểm điều đó. Đã dựng lại: chép `client/dist` ra thư mục nháp, nối thêm `@media (max-width:640px){.nc-bang{overflow:visible}}` vào css đã build. Chạy `node cong_cu/thu_DTDINH1.js --goc <bản nháp>` → A2f ✓, A2g ✓, 23 đạt · 0 hỏng. Lúc đó trên điện thoại (≤ 640 px, đúng iPhone) đầu cột dính theo khung nhìn chứ không theo khung bảng — đúng cái lỗ A2f canh. Phần C của `thu_NHUCAUBANG1` bắt được lỗi này (C1b ở 390 px), nhưng chỉ khi máy có Chromium; cổng PR không có Chromium → ở cổng không còn gì canh. Chú thích dòng 122–123 ("chỉ khi khung của nó còn là khung cuộn") vì vậy là một khẳng định sai. — K3 (tên ca nói một đằng, máy kiểm một nẻo; thiếu đột biến "nới phép" theo @media / luật sau) + K1 (chú thích code).
   Theo K8: miễn A2f tự nó KHÔNG phải nới phép để tắt cảnh báo. Đầu cột dính bám vào khung cuộn gần nhất (`.nc-bang` overflow:auto, `index.css:1079`), không bám đỉnh màn, nên không đè dải và không bị dải giờ/pin che. Phép miễn hẹp: đúng một bộ chọn, ghép bộ chọn khác vào là hết miễn. Chỉ có điều kiện khung chưa đủ chặt như nói trên.
2. `client/src/pages/CaiDat/NhuCau.jsx:221` + `client/src/index.css:1099` (`.nc-nhan{display:none}` ở mọi bề rộng) + `:1102` (`.nc-o{min-height:40px}` trong @media — thừa, vì luật chung dòng 1097 đã có `height:40px`) — các phần này giữ lại CHỈ để bài cũ `thu_NHUCAU1.js` A3f (dòng 585–586) và A3i3 (dòng 562–563) còn xanh. A3f tên là "điện thoại: hàng nút có nhãn", nay nhãn đó ẩn ở mọi máy → bài cũ xanh oan theo đúng tên ca của nó. `ke_hoach.md:30` ghi "đổi bài cũ xanh-trên-gốc phải xin ## Bài thử cũ sửa" — hiểu ngược LUAT §6 mục 8–9: bỏ span thì bản gốc A3f ĐỎ trên code mới → đó là bài sửa thường, đúng như cách chính việc này đã làm với `thu_DTDINH1`. Hai bài cũ bị xử lý không nhất quán. Còn `className="nc-dau-tick"` (dòng 221) thì không còn luật CSS nào. — K6 (LUAT §3 "không để code chết") + K1.
3. `viec/NHU-CAU-BANG-1/bang_chung_do.txt:42-43` — bốn đột biến cho bài `thu_DTDINH1` (bỏ max-height, overflow visible, thêm thanh mới, ghép bộ chọn) làm tay, không có tên, không nằm trong `dot_bien.py` → không chạy lại được từng tên, không có đối chứng. Bảng "Chỗ vá → đột biến" trong `trang_thai.md` cũng không nhắc gì đến việc sửa `thu_DTDINH1`. — K3 (TOC-DO-1 / GOI-2: bộ đột biến chạy được TỪNG TÊN).
4. `bang_chung_do.txt:25` ghi "phần C Chromium 11 ✓". Mình chạy thật thì phần C có 10 dòng: C1, C1b, C1c, C3, C2 ở 1200 px + C1, C1b, C1c, C3, C3b ở 390 px. K1 là ca trong SỐ CA, không thuộc phần C. — K1 (số liệu trong hồ sơ).

NGHI NGỜ:
- A3 trên iPhone (chưa đo được). Tô hàng–cột dựa vào `onPointerEnter` / `onFocus` (`NhuCau.jsx:217-219`) và `onPointerLeave` của khung (`:190`). Trên màn cảm ứng, theo chuẩn Pointer Events, nhấc ngón tay xong (pointerup) thì máy phát pointerleave cho cả khung → `setTro(null)`. Safari iOS lại không đưa focus vào nút khi chạm → trên iPhone vệt tô có lẽ tắt ngay khi nhấc tay. Android/Chromium thì focus đến SAU pointerleave nên vệt tô còn. Bài B5 gọi thẳng hàm xử lý, không mô phỏng chuỗi sự kiện chạm thật. `ke_hoach.md:28` ("chạm cũng phát pointerenter") chưa tính tới bước leave này. Nên thêm A3 vào danh sách thử tay A9.
- Xếp "Ít nhu cầu trước" tính cả thay đổi chưa lưu (`nhuCauBang.js:26`, ca A4b): bấm một ô là hàng đó nhảy chỗ ngay dưới ngón tay, bấm tiếp dễ tick nhầm món khác. Phiếu A8 chỉ đòi tính thay đổi chưa lưu cho "chỉ món chưa gắn", KHÔNG nói gì về cách xếp. Vậy câu `trang_thai.md:106` "(phiếu A5/A8)" không có căn cứ cho phần xếp. Đây là quyết định thiết kế máy tự chọn, chưa so được với bản demo → cần chủ quán chốt. Đề xuất: xếp theo nhu cầu ĐÃ LƯU, đếm cột vẫn tính cả thay đổi chưa lưu.
- Lọc "Chỉ món chưa gắn": tick một ô là món biến mất → muốn gắn 2 nhu cầu cho cùng một món thì phải bỏ lọc. Phiếu đòi đúng vậy (A8), nhưng nên ghi vào A9 để chủ quán biết.
- Tiêu đề cột khi được tô dùng `color: var(--do)` (`index.css:1094`, `--do: #b91c1c` = màu báo lỗi). Đúng chữ phiếu ("đổi màu") nhưng có thể gây hiểu lầm là lỗi. Chưa so được với demo.
- `index.css:1079` `max-height:65vh` + khung cuộn trong trang cuộn: trên iPhone, nếu kéo trang làm đỉnh khung chui dưới dải giờ/pin thì đầu cột dính cũng chui theo. Đây là chuyện chung của mọi nội dung, không phải lỗi A2f, ghi để thử tay.

ĐÃ RÀ (tóm tắt theo 8 mục):
1. K3: `thu_NHUCAUBANG1` chạy trên gốc 7510794 → 1 đạt · 8 hỏng + phần C 8 hỏng (`bang_chung_do.txt:6-23`). Trên HEAD: 38 đạt · 0 hỏng (mình chạy, có Chromium, C 10/10). Bài kiểm hành vi thật: dựng màn, so thứ tự TÍNH TAY, getComputedStyle — không dò marker. Đột biến: mình chạy `dot_bien.py` đủ 33 tên → BẮT 33 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng 38/0. Bản gốc `thu_DTDINH1` chạy trên code mới → ĐỎ đúng A2f (`.nc-bang thead th`, 21/1, mình chạy) → đúng là bài sửa thường. `thu_DTDINH1` HEAD 23/0. `thu_NHUCAU1` 148/0.
2. K4: `grep nhu_cau` trong NhuCau.jsx ra 9 dòng. Đếm cột, lọc, xếp, monDoi đều qua `ncCua` (dòng 95). Riêng `soMon` (dòng 60, danh sách phía trên) chỉ đếm đã lưu — người làm đã ghi Phát hiện, phiếu cấm đụng. Món ẩn / cột ẩn mờ NỘI DUNG chứ không mờ ô dính: đã xử lý cả hai chỗ (`index.css:1085`, `:1091`). `boDau` bản riêng đã bỏ, dùng `Kho/chung.js:6`.
3. K5: không có điều kiện CHẶN nào mới, chỉ có lọc hiển thị. Các luồng hợp lệ: tick / Lưu / Bỏ thay đổi (bài cũ A3d* xanh) · Lưu khi đang lọc (B4d) · tải nhóm hỏng (B6) · món nhóm lạ (A1, A6b) · món ẩn (B1f) · tìm (A8, A3e4). Cái làm khó luồng hợp lệ: "chỉ chưa gắn" + gắn nhiều nhu cầu, và xếp "Ít nhu cầu" nhảy hàng (xem NGHI NGỜ).
4. K1: các dòng trích đã đối chiếu đều đúng — `products.js:297`, `database.js:171`, `DanhSachMon.jsx:39`, `nhuCau.js:52-55`. Sai: "11 ✓", chú thích `thu_DTDINH1:122-123`, `ke_hoach.md:30`, `trang_thai.md:106` (xem trên).
5. Đường tiền: diff không đụng `server/`; `luuBang` (`NhuCau.jsx:98-103`) không đổi. Không có trường tiền nào.
6. P1: mình build lại ra thư mục nháp → `index-Bz782Mhi.js` + `index-B8Zuiv2M.css`, trùng đúng tên trong `client/dist`. Commit sau build (1898e7c3) không đụng `client/src`.
7. Phạm vi: mọi file đổi đều nằm trong Phạm vi của phiếu.
8. Đơn giản: `nhuCauBang.js` (33 dòng) gọn và đúng chỗ. Phần rườm rà là span `.nc-nhan` ẩn + `min-height` thừa (lỗi 2). Nhỏ: `locXep` dòng 31–32 đếm mỗi nhóm bằng `ds.filter` lồng trong `flatMap` — đếm trước một `Map` thì dễ đọc hơn. Không có tính năng tiền → không cần quy tắc đối soát.

NGHIỆM THU:    7/9 mục có bằng chứng · mục thiếu: A8 (phần "npm test, --day-du, /ra-soat, cong.js chay ĐẠT" chưa ghi kết quả trong `trang_thai.md`; phần bài thử + đột biến thì ĐỦ), A9 (chưa ghi 1–3 thao tác thử tay cho chủ quán, LUAT §6.4)
   A1 C1/C1b/C1c (1200 + 390) + BV-DINH-*, BV-KHUNG, VS-GOC-KHONG-TRAI ✓ · A2 C2 + VS-SAT-TEN-GIAN, VS-TEN-KHONG-TRAN ✓ · A3 B5–B5e ✓ (chỉ lớp `nc-tro`; hiệu ứng CSS chữ đậm / màu tiêu đề và chạm trên iOS chưa đo) · A4 B3/B3b/B3c ✓ · A5 A1–A8 + B1–B2e ✓ · A6 B4–B4d ✓ · A7 C1/C1b/C1c/C3/C3b ở 390 px ✓ · A8 thiếu như trên · A9 thiếu như trên.

CHƯA SOÁT ĐƯỢC: Không đọc được bản demo artifact 11f96049… — người gác chặn `read_artifact` (`[CC-LA]`), nên không so được hành vi với demo (xếp / lọc có tính thay đổi chưa lưu không, màu tô, chữ "· n món" ở đầu cột). Không chạy `npm test` đầy đủ / `--day-du` / `cong.js chay` (theo dặn). Không có iPhone / Safari thật để kiểm A3 khi chạm, dải giờ/pin, cuộn lồng nhau. Cổng PR không có Chromium → ở cổng, A1/A2/A7 chỉ còn A2g tĩnh canh, mà A2g có lỗ (lỗi 1).

BÀI HỌC:
- KHOÁ: phép miễn trong bài đọc CSS (A2g) phải kiểm luật CÓ HIỆU LỰC — mọi luật cùng bộ chọn, kể cả trong @media, luật sau thắng — chứ không phải "có một luật đúng". Thêm đột biến có tên vào `dot_bien.py`: nối `@media(max-width:640px){.nc-bang{overflow:visible}}` → A2g phải ĐỎ.
- KHOÁ: đột biến cho bài cũ sửa (`thu_DTDINH1`) phải nằm trong `dot_bien.py`, có tên + đối chứng, không chỉ tả trong `bang_chung_do`.
- NGUYÊN TẮC (KHUON_LOI K6 / K3): không giữ phần tử ẩn hay khai báo thừa chỉ để bài cũ xanh. Hành vi đổi theo phiếu đã duyệt thì sửa bài cũ như bài sửa thường (LUAT §6.8–9) và áp nhất quán cho MỌI bài cũ của cùng việc.
- NGUYÊN TẮC (K3): tương tác "chạm" phải thử theo chuỗi sự kiện thật (pointerup → pointerleave trên cảm ứng; Safari iOS không focus nút khi chạm). Bài gọi thẳng hàm xử lý không phủ được chuyện này → ghi CHƯA KIỂM + đưa vào thử tay.
- NGUYÊN TẮC (K1): thứ tự xếp / lọc "tính cả thay đổi chưa lưu" là quyết định thiết kế; phiếu không nói thì ghi Câu hỏi cho chủ quán, đừng dẫn "phiếu A5/A8" làm căn cứ.
