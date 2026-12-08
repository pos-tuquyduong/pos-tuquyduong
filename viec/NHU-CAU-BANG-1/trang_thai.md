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

## Chỗ vá → đột biến (viec/NHU-CAU-BANG-1/dot_bien.py — bản sau vòng soát 2)
| Chỗ vá | Đột biến | Bài bắt |
|---|---|---|
| nhuCauBang.js `theoTen` so tiếng Việt | VS-TEN-SO-THO | NHUCAUBANG1 A3 |
| xếp Ít nhu cầu: hoà → tên; theo ĐÃ LƯU (không nhảy hàng; `|| []` phòng thủ) | VS-IT-HOA-THU-TU-MAY · VS-IT-SO-CHUA-LUU | A4 · A4b |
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
| tô hàng–cột phần NHÌN THẤY (vòng 2): nền nhạt ô cùng hàng + cùng cột, tên đậm chỉ hàng đó, đầu cột đổi màu | BV-TO-NEN · VS-TO-CHI-HANG · BV-TO-DAU-COT · BV-TO-TEN-DAM · VS-TO-DAM-MOI-HANG | C4 (Chromium) ×5 |
| ô tick không nhãn trong ô (tên ở đầu cột dính) | VS-NHAN-TRONG-O | NHUCAU1 A3f |
| tải nhóm: nguồn thật; hỏng thì báo trong dòng, không báo nổi | BV-NHOM-THAT · VS-LOI-NHOM-BAO-NOI | B1 · B6 |
| index.css dính đầu cột / tên / góc | BV-DINH-DAU-COT · BV-DINH-TEN · VS-GOC-KHONG-TRAI | C1 (Chromium) |
| khung cuộn riêng 65vh | BV-KHUNG | C1b (Chromium) |
| ô sát tên: bảng rộng theo nội dung, tên ≤ 320 px | VS-SAT-TEN-GIAN · VS-TEN-KHONG-TRAN | C2 (Chromium) |
| 390 px: dòng công cụ xuống dòng, ô ≥ 40 px, khối điện thoại không đổi chiều cao | VS-390-KHONG-XUONG-DONG · VS-390-O-THAP · VS-O-DIEN-THOAI-DOI-CAO | C3b · C3 (Chromium) · NHUCAU1 A3i3 |
| thu_DTDINH1 A2f/A2g: miễn đầu cột chỉ khi .nc-bang là khung cuộn ở MỌI bề rộng (css đã build) | VS-DT-KHUNG-MEDIA-BO-CUON · VS-DT-KHUNG-LUAT-SAU · VS-DT-KHUNG-MEDIA-MAXH-NONE · BV-DT-KHUNG-HET-CUON · VS-DT-THANH-KHAC-DINH · VS-DT-MIEN-CA-NHOM | DTDINH1 A2g ×3 · A2f ×3 |
| npm test chạy bài | BV-BO-KIEM | K1 |

Tên đột biến (47): VS-TEN-SO-THO, VS-IT-HOA-THU-TU-MAY, VS-IT-SO-CHUA-LUU, VS-CHUA-GAN-DA-LUU, BV-CHUA-GAN, BV-LOC-NHOM, VS-NHOM-KHONG-DANG-BAN,
VS-NHOM-DEM-TRUOC-LOC, VS-BAN-THEO-TEN, VS-NHOM-LA-THEO-XUAT-HIEN, VS-NHOM-KHONG-MON-CON, BV-DONG-NHOM, VS-COT-DEM-DA-LUU, BV-NHOM-NHO,
VS-NHOM-NHO-LUON-HIEN, BV-DA-AN, VS-DEM-HIEN-GOM-NHOM, VS-DEM-LUU-CHI-MON-DANG-HIEN, VS-GUI-CHI-MON-DANG-HIEN, BV-TRO-COT, VS-TRO-CHI-CHUOT,
BV-ROI-KHUNG, VS-ROI-KHUNG-CA-CHAM, VS-NHAN-TRONG-O, VS-LOI-NHOM-BAO-NOI, BV-NHOM-THAT, BV-DINH-DAU-COT, BV-DINH-TEN, VS-GOC-KHONG-TRAI, BV-KHUNG,
BV-TO-NEN, VS-TO-CHI-HANG, BV-TO-DAU-COT, BV-TO-TEN-DAM, VS-TO-DAM-MOI-HANG,
VS-SAT-TEN-GIAN, VS-TEN-KHONG-TRAN, VS-390-KHONG-XUONG-DONG, VS-390-O-THAP, VS-O-DIEN-THOAI-DOI-CAO, VS-DT-KHUNG-MEDIA-BO-CUON, VS-DT-KHUNG-LUAT-SAU,
VS-DT-KHUNG-MEDIA-MAXH-NONE, BV-DT-KHUNG-HET-CUON, VS-DT-THANH-KHAC-DINH, VS-DT-MIEN-CA-NHOM, BV-BO-KIEM
- Lần chạy đầu (33 tên, HEAD trước vòng 1): 31 BẮT · 2 LẠC — VS-COT-DEM-DA-LUU (ca B3b chọn hai thay đổi bù nhau −1 +1 → che lỗi: K3) và
  VS-TRO-CHI-CHUOT (bài sập thay vì báo đỏ B5d). Sửa bài, chạy lại → BẮT.
- Sau vòng 1 (42 tên): đối chứng 3 bài xanh (DTDINH1 23/0 · NHUCAU1 148/0 · NHUCAUBANG1 39/0) → 41 BẮT · 1 HỎNG (VS-IT-HOA-THU-TU-MAY neo chuỗi cũ
  sau khi đổi `it` sang đã lưu — K4 neo đột biến); sửa neo, chạy lại riêng → BẮT. Tổng 42/42 BẮT.
- Sau vòng 2 (47 tên; neo VS-IT-HOA-THU-TU-MAY + VS-IT-SO-CHUA-LUU đổi theo `|| []` TRƯỚC khi chạy): đối chứng 3 bài xanh → tổng 47 · BẮT 47 · SỐNG 0 · HỎNG 0 · LẠC 0.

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

## Vòng sửa 2 (sau soát vòng 2 — chỉ lỗi nhẹ)
- Lỗi 1: chú thích đầu khối NHU-CAU-1 `index.css` ("điện thoại: mỗi món một thẻ, hàng nút có nhãn") → trỏ xuống khối NHU-CAU-BANG-1. Build lại:
  css đã build KHÔNG đổi (chú thích bị bỏ khi thu gọn), js đổi do `nhuCauBang.js`.
- Lỗi 2: `ke_hoach.md` thêm khung "Đã đổi ở các vòng sửa" ở đầu + gạch 5 câu quyết định cũ (Ít nhu cầu, rời khung, nc-nhan, min-height,
  NHUCAU1 không sửa) kèm câu thay.
- Lỗi 3: ca C4 (Chromium, 1200 + 390 px): dựng trang ở trạng thái đang trỏ ô (món 105, cột 4) bằng `onPointerEnter` THẬT của JSX, đọc
  getComputedStyle: nền ô cùng hàng + ô cùng cột = #eef2ff, ô khác trắng; tên món hàng đó 700, hàng khác < 700; màu đầu cột đó ≠ cột khác.
  5 đột biến có tên (bỏ từng luật + 2 vá sai) — đều BẮT. Đỏ trên gốc 7510794 (bang_chung_do mục 1: phần C 10 hỏng, có C4).
- Nghi ngờ đã xử lý: `nhuCauBang.js` `it:` đọc `(m.nhu_cau || [])` như các chỗ khác. Còn lại → Phát hiện.

## Phát hiện (không sửa — ngoài phiếu)
- `NhuCau.jsx` `soMon` (danh sách nhu cầu phía trên, "N món đang gắn") chỉ đếm nhu cầu ĐÃ LƯU, còn đầu cột bảng (A4) tính cả thay đổi chưa lưu →
  khi đang tick dở hai con số trên cùng màn khác nhau. Phiếu cấm đụng phần danh sách phía trên — chủ quán quyết có cần đồng bộ không.
- Lọc "Chỉ món chưa gắn" tính theo trạng thái ĐANG tick (phiếu A8: "ca món có thay đổi chưa lưu làm nó hết / có nhu cầu"): tick một ô là món rời
  danh sách ngay — muốn gắn 2 nhu cầu cho một món thì bỏ lọc. Xếp "Ít nhu cầu" theo ĐÃ LƯU (lựa chọn của máy, xem Vòng sửa 1). Máy không đọc được bản demo.
- Bài cũ thu_NHUCAU1 A3e ("món tắt bán nằm SAU mọi món đang bán") vẫn xanh nhờ dữ liệu thử (api giả ném lỗi nhóm → nhóm theo mã, juice trước tea);
  mặc định nay là Theo nhóm (món ẩn cuối NHÓM) — tên ca rộng hơn hành vi. Chưa sửa vì bài vẫn đúng trên dữ liệu đó và xanh trên gốc (đổi cần `## Bài thử cũ sửa`).
  Người soát vòng 2 đề nghị ghi vào `## Bài thử cũ sửa` — mục đó nằm trong PHIẾU (máy không sửa phiếu): đề xuất chủ quán thêm khi gom việc sau.
- `NhuCau.jsx` ô tick có `onFocus` đặt vệt tô nhưng không `onBlur`: Tab ra khỏi bảng thì vệt tô còn tới lần trỏ sau. Nhẹ, phiếu không đòi —
  không thêm để khỏi đổi hành vi chạm (B5f giữ vệt sau khi nhấc tay).
- `thu_DTDINH1.js` `laKhungCuon` chỉ chặn đúng `max-height: none`; `initial` / `unset` / `revert` trong @media lọt A2g. Đầu cột vẫn bám khung
  (overflow auto còn canh) nên A2f không hở; chiều cao khung (A1) ở cổng không Chromium thì chỉ còn thử tay.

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

## Soát độc lập — vòng 2 (/ra-soat, agent general-purpose, HEAD 8dfa8b10) — nguyên văn
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví hay bảo mật, không ra ngoài Phạm vi)

Nói ngắn: cả bốn lỗi vòng 1 đã được sửa thật, mình đọc code và chạy lại để xác nhận. Ba bài thử đều xanh: NHUCAUBANG1 39/0 (máy này có Chromium nên phần C chạy được, 10/10), NHUCAU1 148/0, DTDINH1 23/0. Mình chạy lại đủ 42 đột biến: bắt 42/42, đối chứng cả 3 bài xanh. Bản `client/dist` khớp `src`. Vẫn KHÔNG ĐẠT vì còn một chú thích trong code nói sai (khuôn K1, đúng loại đã có luật khoá), hồ sơ kế hoạch vẫn lệch với code dù vòng 1 đã nêu, và phần tô hàng–cột (A3) chưa có phép đo nào cho phần nhìn thấy. Cả ba sửa trong vài phút.

LỖI TÌM ĐƯỢC:
1. `client/src/index.css:1064`: chú thích đầu khối vẫn ghi "bảng tick (điện thoại: mỗi món một thẻ, hàng nút có nhãn)". Vòng sửa 1 đã bỏ hẳn kiểu thẻ có nhãn trên điện thoại. Chính chú thích mới ở dòng 1073–1075 cùng file viết ngược lại: "bỏ kiểu thẻ có nhãn trong ô". Hai câu trái nhau, cách nhau 10 dòng. Thuộc K1 (TU-CHAY-6: chú thích trong code cũng là khẳng định, sai thì sửa cùng dòng vá) và K4 (phủ định một câu tài liệu thì grep cả file). Mình tìm ra bằng Grep `nc-nhan|hàng nút có nhãn` (bỏ qua client/dist). Sửa xong nên build lại rồi chạy `--day-du`. Bản build thu gọn có lẽ đã bỏ chú thích nên tên file css không đổi, nhưng phải kiểm.
2. `viec/NHU-CAU-BANG-1/ke_hoach.md`: vòng 1 đã chỉ ra dòng 30 sai, nhưng tới HEAD 8dfa8b10 vẫn chưa sửa, và còn thêm vài dòng lệch code:
   - :19 ghi "`ncCua` … MỘT vị từ cho … xếp Ít nhu cầu trước". Code nay xếp theo nhu cầu ĐÃ LƯU (`nhuCauBang.js:27` `a.nhu_cau.length`).
   - :28 ghi "chạm cũng phát pointerenter, rời khung thì xoá". Nay chỉ xoá vệt tô khi CHUỘT rời khung (`NhuCau.jsx:190`).
   - :30–31 ghi "Giữ span nc-nhan … Giữ … min-height 40px". Cả hai đã bỏ.
   - :45 ghi "thu_NHUCAU1.js phải còn xanh (không sửa)". Bài này đã sửa A3f và A3i3.
   Người sau đọc kế hoạch dễ "sửa lại" về hành vi cũ. Cách gọn: thêm một dòng ở đầu file, "Đã đổi ở Vòng sửa 1, xem trang_thai.md", và gạch các câu trên. Thuộc K1 và K4.
3. A3, phần CSS của vệt tô, không có phép kiểm hay đột biến nào. Bài B5–B5f (`thu_NHUCAUBANG1.js:196-214`) chỉ kiểm lớp `nc-tro`. Phần C (dòng 257–275) chỉ đo vị trí dính, khung cuộn và chiều cao ô. Vì vậy xoá bất kỳ luật nào sau đây thì mọi bài vẫn xanh:
   - `index.css:1093` (nền #eef2ff cho hàng / cột),
   - `:1094` (tiêu đề cột đổi màu),
   - `:1095` (tên món đậm).
   Phiếu A3 đòi đúng ba hiệu ứng đó ("tên món đậm, tiêu đề cột đổi màu"). A8 đòi "đột biến từng vế". Bảng "Chỗ vá → đột biến" trong `trang_thai.md` ghi tô hàng–cột đã phủ, nhưng thật ra mới phủ lớp, chưa phủ phần nhìn thấy. Khuôn K3. Cách gọn: ở phần C, đặt lớp `nc-tro` lên một hàng rồi đọc `getComputedStyle` (fontWeight, backgroundColor, color của th), thêm 1–2 đột biến `BV-TO-*`. Nếu không làm thì ghi rõ CHƯA KIỂM, đừng để bảng ngụ ý đã phủ.

NGHI NGỜ:
- `thu_NHUCAU1.js:557` ca A3e có tên "món tắt bán nằm SAU mọi món đang bán". Mặc định nay là "Theo nhóm", nên món ẩn chỉ nằm cuối NHÓM của nó. Ca vẫn xanh là nhờ dữ liệu thử (người làm đã ghi ở Phát hiện). Tên ca nói một đằng, máy kiểm một nẻo (K3). Theo LUAT §6.9 thì bản gốc còn xanh trên code mới, nên muốn sửa phải ghi vào mục `## Bài thử cũ sửa`. Người làm chọn chưa sửa. Mình chấp nhận được, nhưng nên ghi vào mục đó cho minh bạch.
- `thu_DTDINH1.js:129-130` (`laKhungCuon`) chỉ chặn đúng giá trị `max-height: none`. Các giá trị như `initial`, `unset` hay `revert` trong @media vẫn lọt A2g. Với mục đích của A2f thì không nguy hiểm, vì chỉ cần overflow auto là đầu cột đã bám khung chứ không bám đỉnh màn. Nhưng A1 (khung cao vừa màn) ở cổng PR không có Chromium thì không còn gì canh.
- `NhuCau.jsx:220`: `onFocus` đặt vệt tô nhưng không có `onBlur`. Dùng bàn phím Tab ra khỏi bảng thì vệt tô còn mãi. Nhẹ, phiếu không đòi.
- `nhuCauBang.js:27` đọc `a.nhu_cau.length` trần, trong khi các chỗ khác trong NhuCau.jsx đều có `|| []` (dòng 60, 75, 96). Hiện không lỗi vì máy chủ luôn trả mảng (`server/utils/nhuCau.js:57` `docMang(...).filter`), chỉ lệch kiểu phòng thủ.
- Ý định "Ít nhu cầu" xếp theo ĐÃ LƯU còn "Chỉ món chưa gắn" lọc theo trạng thái ĐANG tick là lựa chọn của máy, đã ghi để chủ quán xác nhận khi thử tay. Chưa so được với bản demo.

Soát theo 8 mục:
1. K3: Bài mới chạy trên gốc 7510794 thì ĐỎ (`bang_chung_do.txt:6-23`). Mình chạy lại `--cay-goc 7510794 cong_cu/thu_DTDINH1.js`, ra thoát 1, đỏ đúng A2g, 22/1. Bài thử đo hành vi thật (dựng màn rồi so thứ tự tính tay, đọc getComputedStyle), không dò marker, nên marker suông không làm nó xanh được. Đột biến 42/42 BẮT, trong đó các đột biến mới của vòng sửa (VS-DT-KHUNG-MEDIA-BO-CUON, LUAT-SAU, MAXH-NONE, VS-ROI-KHUNG-CA-CHAM, VS-IT-SO-CHUA-LUU, VS-NHAN-TRONG-O, VS-O-DIEN-THOAI-DOI-CAO) đều bắt. Lỗ còn lại: CSS của vệt tô (lỗi 3).
2. K4:
   - Lớp tên cũ: grep `nc-nhan|nc-dau-tick|nc-dau|--so-cot` trong client/src và cong_cu ra 0 chỗ. `min-height` trong khối nc- chỉ còn `.nc-tich` (`index.css:1078`, có lý do: ô tích ≥ 40 px).
   - Câu cùng nghĩa: grep `nc-nhan|hàng nút có nhãn` ra 1 chỗ trong mã thật chưa xử lý, là `index.css:1064` (lỗi 1). Các chỗ còn lại nằm trong hồ sơ việc cũ viec/NHU-CAU-1, là lịch sử nên không tính.
   - Đổi `it` sang đã lưu: `ncCua` vẫn là nguồn cho đếm cột (`NhuCau.jsx:198`), lọc (`nhuCauBang.js:30`) và `monDoi` (`:96`). Riêng `soMon` (`:60`) đã ghi ở Phát hiện.
   - `onPointerLeave` chỉ chuột: chạm nhấc tay thì giữ vệt tô (B5f), chuột rời khung thì xoá (B5e).
3. K5: không thêm điều kiện chặn nào, chỉ có lọc hiển thị. Các luồng hợp lệ vẫn đi qua:
   - tick, Lưu, Bỏ thay đổi (các bài cũ A3d* xanh);
   - Lưu khi đang lọc mất món đã đổi (B4d);
   - tải nhóm hỏng (B6);
   - món thuộc nhóm lạ (A1, A6b);
   - món ẩn (B1f);
   - tìm (A8, A3e4);
   - chạm rồi nhấc tay (B5f).
   Gây khó (đúng phiếu A8): đang bật "chỉ chưa gắn" thì muốn gắn 2 nhu cầu cho một món phải tắt lọc trước.
4. K1: chú thích sai ở `index.css:1064` và `ke_hoach.md` (lỗi 1, 2). Các chỗ đã đúng:
   - chú thích `thu_DTDINH1.js:122-125` nay khớp code ở dòng 126–131;
   - `bang_chung_do.txt:24-25` ghi "10 dòng" C, khớp lần mình chạy;
   - `nhuCauBang.js:3-4` khớp code;
   - `products.js:297`, `database.js:171` (category NOT NULL) và `nhuCau.js:52-57` đều khớp.
5. Đường tiền: diff không đụng `server/`. `luuBang` (`NhuCau.jsx:98-103`) không đổi. Không có trường tiền nào.
6. P1: commit af35cb20 sửa cả src lẫn dist. Các commit sau chỉ đụng cong_cu và viec. Trong dist `index-Bx7WvN8D.js` có `pointerType==="mouse"` và `it:(C,B)=>C.nhu_cau.length-B.nhu_cau.length||…`. css dist không còn `nc-nhan`. Mình không build lại được để so (người gác chặn `npx`), nhưng sửa lỗi 1 thì phiên chính phải build và chạy `--day-du`.
7. Nghiệm thu: xem dòng NGHIỆM THU bên dưới.
8. Đơn giản:
   - `nhuCauBang.js` 36 dòng, gọn. `locXep` đã đếm bằng Map như vòng 1 gợi ý.
   - `TRONG_KHUNG` (`thu_DTDINH1.js:126`) là bảng tra cho đúng một bộ chọn, hơi tổng quát hoá sớm nhưng chấp nhận được.
   - Không thấy phần nào lan ra ngoài phiếu.

NGHIỆM THU:    7/9 mục có bằng chứng · mục thiếu: A8 (bài thử đỏ trên gốc, 42/42 đột biến và K1 npm test có chạy bài thì ĐỦ; còn thiếu kết quả `npm test`, `--day-du`, `cong.js chay` và vòng /ra-soat ĐẠT, đây là bước 10–11 của phiên chính, chưa tới) · A9 (trang_thai.md chưa có mục 1–3 thao tác thử tay cho chủ quán; cũng là bước 11. Nên thêm thao tác: chạm một ô trên iPhone, xem hàng và cột còn tô sau khi nhấc tay)
   Từng mục:
   - A1 ✓: C1, C1b, C1c ở 1200 và 390 px, BV-DINH-*, BV-KHUNG, VS-GOC-KHONG-TRAI. Ở cổng không có Chromium thì có A2g canh.
   - A2 ✓: C2, VS-SAT-TEN-GIAN, VS-TEN-KHONG-TRAN.
   - A3 ✓ một phần: B5–B5f chỉ kiểm lớp. Chưa đo hiệu ứng CSS (lỗi 3) và chạm trên iOS thật.
   - A4 ✓: B3, B3b, B3c.
   - A5 ✓: A1–A8, B1–B2e.
   - A6 ✓: B4–B4d.
   - A7 ✓: C1–C3b ở 390 px, NHUCAU1 A3i3, VS-390-*.
   - A8, A9: thiếu như trên.

CHƯA SOÁT ĐƯỢC:
- Bản demo artifact 11f96049…: không đọc được (người gác chặn), nên không so được màu tô, cách xếp "Ít nhu cầu" và chữ "· n món".
- Không có iPhone / Safari thật: chưa kiểm chuỗi pointer khi chạm, vệt tô sau khi nhấc tay, dải giờ / pin khi cuộn lồng nhau.
- Không chạy `npm test` đầy đủ, `--day-du` hay `cong.js chay` (theo dặn).
- Không build lại dist để so băm (người gác chặn `npx`). Chỉ đối chiếu chuỗi trong bundle.

BÀI HỌC:
- KHOÁ: phiếu đòi một hiệu ứng nhìn thấy được ("đậm", "đổi màu", "tô nhạt") thì phần Chromium phải đọc getComputedStyle của hiệu ứng đó và có đột biến BV- xoá luật CSS. Kiểm lớp `className` không phủ được CSS (lỗi 3).
- NGUYÊN TẮC (K1/K4, TU-CHAY-6): bỏ hay đổi một kiểu giao diện thì grep cả file CSS và JSX tìm chú thích mô tả kiểu cũ, kể cả chú thích đầu khối của việc trước (NHU-CAU-1 ở `index.css:1064`). Chú thích mới viết ngay bên dưới không thay được việc sửa câu cũ.
- NGUYÊN TẮC (K1): vòng sửa đổi quyết định đã ghi trong `ke_hoach.md` thì phải đánh dấu câu cũ trong kế hoạch là đã thay, hoặc gạch đi. Người soát đã chỉ ra một dòng sai thì grep cả kế hoạch tìm các câu cùng quyết định (lỗi 2: vòng 1 nêu dòng 30, còn bốn chỗ khác cùng loại).
- NGUYÊN TẮC (K3): ca cũ có tên rộng hơn hành vi mới mà vẫn xanh nhờ dữ liệu (A3e) thì ghi vào `## Bài thử cũ sửa` ngay trong việc, không để ở Phát hiện.
