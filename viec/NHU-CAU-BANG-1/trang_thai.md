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

## Chỗ vá → đột biến (viec/NHU-CAU-BANG-1/dot_bien.py — bản sau vòng sửa 4)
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
| màu của bảng lấy từ biến bảng màu (GIAO-DIEN-4) — vòng 4 | VS-MAU-CUNG-TO · VS-MAU-CUNG-NHOM · VS-MAU-CUNG-RGB | M1 ×3 |
| ô tick không nhãn trong ô (tên ở đầu cột dính) | VS-NHAN-TRONG-O | NHUCAU1 A3f |
| tải nhóm: nguồn thật; hỏng thì báo trong dòng, không báo nổi | BV-NHOM-THAT · VS-LOI-NHOM-BAO-NOI | B1 · B6 |
| index.css dính đầu cột / tên / góc | BV-DINH-DAU-COT · BV-DINH-TEN · VS-GOC-KHONG-TRAI | C1 (Chromium) |
| khung cuộn riêng 65vh | BV-KHUNG | C1b (Chromium) |
| ô sát tên: bảng rộng theo nội dung, tên ≤ 320 px | VS-SAT-TEN-GIAN · VS-TEN-KHONG-TRAN | C2 (Chromium) |
| 390 px: dòng công cụ xuống dòng, ô ≥ 40 px, khối điện thoại không đổi chiều cao | VS-390-KHONG-XUONG-DONG · VS-390-O-THAP · VS-O-DIEN-THOAI-DOI-CAO | C3b · C3 (Chromium) · NHUCAU1 A3i3 |
| thu_DTDINH1 A2f/A2g: miễn đầu cột chỉ khi .nc-bang là khung cuộn ở MỌI bề rộng (css đã build) | VS-DT-KHUNG-MEDIA-BO-CUON · VS-DT-KHUNG-LUAT-SAU · VS-DT-KHUNG-MEDIA-MAXH-NONE · BV-DT-KHUNG-HET-CUON · VS-DT-THANH-KHAC-DINH · VS-DT-MIEN-CA-NHOM | DTDINH1 A2g ×3 · A2f ×3 |
| npm test chạy bài | BV-BO-KIEM | K1 |

Tên đột biến (50): VS-TEN-SO-THO, VS-IT-HOA-THU-TU-MAY, VS-IT-SO-CHUA-LUU, VS-CHUA-GAN-DA-LUU, BV-CHUA-GAN, BV-LOC-NHOM, VS-NHOM-KHONG-DANG-BAN,
VS-NHOM-DEM-TRUOC-LOC, VS-BAN-THEO-TEN, VS-NHOM-LA-THEO-XUAT-HIEN, VS-NHOM-KHONG-MON-CON, BV-DONG-NHOM, VS-COT-DEM-DA-LUU, BV-NHOM-NHO,
VS-NHOM-NHO-LUON-HIEN, BV-DA-AN, VS-DEM-HIEN-GOM-NHOM, VS-DEM-LUU-CHI-MON-DANG-HIEN, VS-GUI-CHI-MON-DANG-HIEN, BV-TRO-COT, VS-TRO-CHI-CHUOT,
BV-ROI-KHUNG, VS-ROI-KHUNG-CA-CHAM, VS-NHAN-TRONG-O, VS-LOI-NHOM-BAO-NOI, BV-NHOM-THAT, BV-DINH-DAU-COT, BV-DINH-TEN, VS-GOC-KHONG-TRAI, BV-KHUNG,
BV-TO-NEN, VS-TO-CHI-HANG, VS-MAU-CUNG-TO, VS-MAU-CUNG-NHOM, VS-MAU-CUNG-RGB, BV-TO-DAU-COT, BV-TO-TEN-DAM, VS-TO-DAM-MOI-HANG,
VS-SAT-TEN-GIAN, VS-TEN-KHONG-TRAN, VS-390-KHONG-XUONG-DONG, VS-390-O-THAP, VS-O-DIEN-THOAI-DOI-CAO, VS-DT-KHUNG-MEDIA-BO-CUON, VS-DT-KHUNG-LUAT-SAU,
VS-DT-KHUNG-MEDIA-MAXH-NONE, BV-DT-KHUNG-HET-CUON, VS-DT-THANH-KHAC-DINH, VS-DT-MIEN-CA-NHOM, BV-BO-KIEM
- Lần chạy đầu (33 tên, HEAD trước vòng 1): 31 BẮT · 2 LẠC — VS-COT-DEM-DA-LUU (ca B3b chọn hai thay đổi bù nhau −1 +1 → che lỗi: K3) và
  VS-TRO-CHI-CHUOT (bài sập thay vì báo đỏ B5d). Sửa bài, chạy lại → BẮT.
- Sau vòng 1 (42 tên): đối chứng 3 bài xanh (DTDINH1 23/0 · NHUCAU1 148/0 · NHUCAUBANG1 39/0) → 41 BẮT · 1 HỎNG (VS-IT-HOA-THU-TU-MAY neo chuỗi cũ
  sau khi đổi `it` sang đã lưu — K4 neo đột biến); sửa neo, chạy lại riêng → BẮT. Tổng 42/42 BẮT.
- Sau vòng 2 (47 tên; neo VS-IT-HOA-THU-TU-MAY + VS-IT-SO-CHUA-LUU đổi theo `|| []` TRƯỚC khi chạy): đối chứng 3 bài xanh → tổng 47 · BẮT 47 · SỐNG 0 · HỎNG 0 · LẠC 0.
- Sau vòng 4 (50 tên; neo BV-TO-NEN đổi theo `var(--lam-nhat)` TRƯỚC khi chạy): đối chứng 3 bài xanh (NHUCAUBANG1 40/0) →
  tổng 50 · BẮT 50 · SỐNG 0 · HỎNG 0 · LẠC 0.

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
  getComputedStyle: nền ô cùng hàng + ô cùng cột = màu tô nhạt (vòng 2: #eef2ff; vòng 4: biến `--lam-nhat`), ô khác trắng; tên món hàng đó 700, hàng khác < 700; màu đầu cột đó ≠ cột khác.
  5 đột biến có tên (bỏ từng luật + 2 vá sai) — đều BẮT. Đỏ trên gốc 7510794 (bang_chung_do mục 1: phần C 10 hỏng, có C4).
- Nghi ngờ đã xử lý: `nhuCauBang.js` `it:` đọc `(m.nhu_cau || [])` như các chỗ khác. Còn lại → Phát hiện.

## Vòng sửa 4 (soát vòng 3 chỉ còn lỗi nhẹ — LUAT §6.5: làm luôn, không gọi soát nữa)
- Lỗi 1 (K6, GIAO-DIEN-4): màu bảng dùng biến — vệt tô `var(--lam-nhat)` (thay #eef2ff), dòng nhóm `var(--kem)` (thay #f8fafc), nền ô và
  nút tick `var(--trang)` (thay #fff). Ca M1 mới (SỐ CA 39 → 40): khối CSS NHU-CAU-BANG-1 (bỏ chú thích) không có `#hex` / `rgb(`;
  `.nc-o.bat` là dòng cũ NHU-CAU-1, không xét (Phát hiện). C4 đọc màu tô / trắng từ CHÍNH biến (không viết cứng rgb). 3 đột biến
  VS-MAU-CUNG-* (mã cứng CÙNG màu → Chromium vẫn xanh, chỉ M1 bắt) — đều BẮT. Đỏ trên gốc: bang_chung_do mục 1 (1 đạt · 9 hỏng, có M1).
- Lỗi 2 (K1/K4): `ke_hoach.md` gạch `boDau` trong danh sách hàm của `nhuCauBang.js` (nhập từ `Kho/chung.js`), khung "Đã đổi" thêm dòng
  vòng 4. Grep hồ sơ tìm câu trích màu cũ: `trang_thai.md` mục Vòng sửa 2 sửa "#eef2ff" thành ghi cả hai vòng.
- Lỗi 3 (Đơn giản): bỏ luật `.nc-chon { width: auto; }` và lớp `nc-chon` ở 2 ô chọn (`.form-input` không có luật bề rộng — grep).
- Build lại: css + js đã build đều đổi tên (màu đổi). `npm test -- --day-du`, cổng `cong.js chay` ở mục Kiểm cuối.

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
- `index.css` `.nc-o.bat` (ô đã tick, từ NHU-CAU-1) còn mã màu cứng xanh lá (#dcfce7 / #86efac / #166534) — trái GIAO-DIEN-4; bảng màu có
  `--luc` / `--luc-nhat` nhưng đổi là đổi màu ô đã duyệt ở NHU-CAU-1 → chủ quán quyết. Ca M1 miễn đúng dòng này.
- Mở màn: `/products/nhom` có thể về sau danh sách món → một nhịp dòng nhóm / ô Nhóm hiện MÃ nhóm rồi mới đổi sang tên. Không sai dữ liệu.
- Tên nhóm dính trái ở dòng nhóm (`position: sticky` trên span) không có ca thử; người soát vòng 3 đo tay Chromium 390 px ổn. Safari → thử tay.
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

## Soát độc lập — vòng 3 (/ra-soat, agent general-purpose, HEAD 3d369aa9) — nguyên văn
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không đụng tiền, điểm hay ví, không lộ thông tin, không ra ngoài Phạm vi, không chạm file Cấm)

Nói ngắn: cả ba lỗi vòng 2 đã sửa thật, mình đã đọc code và chạy lại để xác nhận. Bài thử mới xanh 39/0, có Chromium nên phần C chạy đủ 12 dòng, kể cả C4. Bài này đỏ trên gốc 7510794. Mình chạy lại đủ 47 đột biến: bắt 47/47, đối chứng cả 3 bài đều xanh. Mình cũng build lại `client/dist` ra thư mục nháp: hai file trùng từng byte với bản trong kho. Vẫn KHÔNG ĐẠT vì ba lỗi nhẹ: màu viết cứng ngoài bảng màu (trái luật GIAO-DIEN-4/5 ghi ngay trong index.css), một câu trong kế hoạch còn lệch code, và một luật CSS không có tác dụng.

LỖI TÌM ĐƯỢC:
1. `client/src/index.css:1093` (`background: #eef2ff`), `:1087` (`background: #f8fafc`), `:1081` (`background: #fff`) — NHẸ — K6 (vi phạm luật có sẵn của dự án).
   - Luật nằm ngay đầu file: `index.css:40` "GIAO-DIEN-4: bảng màu MỘT chỗ … JSX / CSS khác chỉ dùng biến, không rải mã màu". `index.css:57` có `--lam: #29406b` kèm chú thích "thay xanh dương / tím rải trong các màn"; biến nhạt đi kèm là `--lam-nhat: #dde4f1` (`:58`).
   - `#eef2ff` (tím xanh nhạt) và `#f8fafc` (xám xanh) đúng là loại màu GIAO-DIEN-5 đã dọn. Biến thay sẵn có: `var(--lam-nhat)` cho vệt tô, `var(--kem)` hoặc `var(--giay)` cho dòng nhóm, `var(--trang)` (`:59`) cho nền ô.
   - Sửa thì đổi theo: hằng `nhat = 'rgb(238, 242, 255)'` ở `cong_cu/thu_NHUCAUBANG1.js:287` (nên đọc giá trị tính được của biến thay vì viết cứng), và kiểm lại neo của BV-TO-NEN / VS-TO-CHI-HANG trong `dot_bien.py:59-60`.
   - Ghi thêm cho K4: khối NHU-CAU-1 cũ đã có sẵn hex (`index.css:1098` `.nc-o.bat`), không thuộc việc này. Dòng `:1097` `.nc-o … background: #fff` là dòng việc này chạm tới.
   - Tìm bằng: `git diff 7510794^ HEAD -- client/src/index.css | grep -E "^\+.*#[0-9a-fA-F]{3,6}\b"` → 4 dòng. JSX sạch: grep hex trong `NhuCau.jsx` và `nhuCauBang.js` ra 0.
2. `viec/NHU-CAU-BANG-1/ke_hoach.md:20` — NHẸ — K1 + K4 (cùng loại lỗi 2 của vòng 2, dọn chưa hết).
   - Kế hoạch ghi `nhuCauBang.js` chứa "(`boDau`, `KIEU_XEP`, `dsNhom`, `locXep`)". Code thật nhập `boDau` từ `Kho/chung.js` (`nhuCauBang.js:6`; hàm ở `Kho/chung.js:6`).
   - Khung "Đã đổi" ở `ke_hoach.md:3-5` không nhắc chuyện này, và câu cũng không bị gạch.
3. `client/src/index.css:1077` `.nc-chon { width: auto; }` + `className="form-input nc-chon"` ở `NhuCau.jsx:173` và `:177` — NHẸ — luật không có tác dụng (LUAT §3 "không để code chết"; tiêu chí Đơn giản).
   - `.form-input` không có luật bề rộng nào trong toàn bộ CSS. Grep `\.form-input` trong client/src chỉ ra 3 dòng @media (`index.css:735`, `:737`, `:1107`: font-size / min-height). `select` mặc định đã rộng `auto`.
   - Bỏ luật và lớp `nc-chon` thì hành vi không đổi.

NGHI NGỜ:
- `cong_cu/thu_NHUCAU1.js:557` ca A3e tên "món tắt bán nằm SAU mọi món đang bán". Mặc định nay là Theo nhóm, nên món ẩn chỉ nằm cuối NHÓM. Ca còn xanh là nhờ dữ liệu thử (K3: tên ca nói một đằng, máy kiểm một nẻo).
  - LUAT §6.9 cho máy đề xuất `## Bài thử cũ sửa` NGAY TRONG kế hoạch ("máy trong kế hoạch"). `ke_hoach.md` không đề xuất; chuyện này chỉ nằm ở Phát hiện trong `trang_thai.md`.
  - Vòng 2 đã chấp nhận cách xử lý này, mình giữ ở mức nghi ngờ.
- Lúc mở màn, `/products/nhom` có thể về sau `nhuCauApi.doc`. Trong khoảng đó `nhom = []` (`NhuCau.jsx:33`), nên `dsNhom` vẽ dòng nhóm và ô Nhóm bằng MÃ (`nhuCauBang.js:17`), rồi mới đổi sang tên thật.
  - Lúc này chưa có dòng báo "Chưa tải được tên nhóm", vì `loiNhom` rỗng.
  - Chỉ chớp một nhịp, không sai dữ liệu. Không có ca nào thử.
- Tên nhóm ở dòng nhóm dính trái bằng `position: sticky` trên `span` nội tuyến (`index.css:1088`). Bài thử không có ca nào kiểm. Mình đo riêng bằng Chromium ở 390 px (script nháp, không ghi vào kho): cuộn ngang hết cỡ thì tên vẫn ở x = 9 px. Chromium ổn; Safari iOS chưa đo.
- `NhuCau.jsx:220` có `onFocus` nhưng không có `onBlur` (đã ghi ở Phát hiện).

SOÁT THEO 8 MỤC:
1. K3 — bài thử có giá trị không:
   - `--cay-goc 7510794` → thoát 1, "1 đạt · 8 hỏng · phần C 10 hỏng", có C4 đỏ ở cả 1200 và 390 px (mình chạy, khớp `bang_chung_do.txt:6-25`).
   - HEAD: 39 đạt · 0 hỏng, C đủ 12 dòng ✓ (khớp `bang_chung_do.txt:26-27`).
   - Bản gốc `thu_DTDINH1` (7510794) mình chạy trên code HEAD → ĐỎ đúng A2f, 21/1 (khớp `bang_chung_do.txt:34-37`). Bản mới chạy trên HEAD 23/0.
   - Bài kiểm hành vi thật, không dò marker, nên marker suông không làm nó xanh được: dựng màn thật, so thứ tự TÍNH TAY (`thu_NHUCAUBANG1.js:119-134`), đọc getComputedStyle (`:259-290`).
   - C4 (`:252-253`, `:272-290`) dựng trạng thái tô bằng `onPointerEnter` thật của JSX, rồi đo nền ô cùng hàng, nền ô cùng cột, nền ô khác, độ đậm tên và màu đầu cột.
   - Đột biến: `dot_bien.py` đủ 47 tên → BẮT 47 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng NHUCAUBANG1 39/0, DTDINH1 23/0, NHUCAU1 148/0. Mình đọc dòng ✗ của 5 đột biến TO: mỗi cái đỏ đúng vế nó phá (tenDam 400 / tenThuong 700 / màu nền…).
   - Lỗ còn lại (đã ghi CHƯA KIỂM): cổng PR không có Chromium → C1–C4 không chạy ở cổng; chạm thật trên iOS chưa đo.
2. K4 — đường song song:
   - Grep `nc-nhan|nc-dau\b|nc-dau-tick|so-cot\b|hàng nút có nhãn|thẻ món` trong client/src + cong_cu → 0 chỗ còn sót của bảng cũ. Chữ "thẻ món" ở Kho / BanHang là màn khác.
   - Grep `nhu_cau` trong code mới: mọi chỗ đọc đều có `|| []` hoặc qua `ncCua` (`NhuCau.jsx:60`, `:75`, `:95`, `:96`; `nhuCauBang.js:27`).
   - Grep hex mới → 4 dòng, chưa xử lý (lỗi 1).
   - Grep `ke_hoach.md` tìm câu lệch code → còn `:20` (lỗi 2).
3. K5 — chặn nhầm: việc này không thêm điều kiện CHẶN nào, chỉ thêm lọc / xếp hiển thị. Các luồng hợp lệ đều có ca:
   - tick / Lưu / Bỏ thay đổi: bài cũ A3d*, xanh 148/0;
   - Lưu khi món đổi đang bị lọc khỏi danh sách: B4b, B4d;
   - tải nhóm hỏng: B6;
   - món thuộc nhóm lạ: A1, A6b;
   - món ẩn: B1f;
   - tìm: A8;
   - chạm rồi nhấc tay: B5f;
   - chuột rời khung: B5e.
   Bất tiện đúng phiếu A8: đang bật "chỉ chưa gắn" mà tick một ô thì món biến mất ngay.
4. K1 — khẳng định không có căn cứ:
   - Sai: `ke_hoach.md:20` (lỗi 2).
   - Đúng (đã đối chiếu): `trang_thai.md` "css đã build KHÔNG đổi" (commit 3d369aa9 chỉ đổi tên file js); chú thích `nhuCauBang.js:2-4`, `:12`; `NhuCau.jsx:6-8`, `:47`; `index.css:1064`, `:1073-1075`; `thu_DTDINH1.js:122-125`; `--do` = `--primary` = #b91c1c (`index.css:5`, `:41`); `server/utils/nhuCau.js:52-57` (lọc mã đã xoá); `products.js:297` (`/nhom` trả `data`).
5. Đường tiền: diff không đụng `server/`. `luuBang` (`NhuCau.jsx:98-103`) không đổi. Không có trường tiền nào.
6. P1: mình build lại bằng `node node_modules/vite/bin/vite.js build --outDir <nháp>` → `index-C5OeWqdU.js` và `index-Cx_ISM36.css`. `cmp` cho thấy trùng từng byte với `client/dist/assets` (KHOP). Kho không còn file index cũ sót lại.
7. Nghiệm thu: xem dòng NGHIỆM THU.
8. Đơn giản:
   - `nhuCauBang.js` (36 dòng) gọn, đặt đúng chỗ.
   - Luật thừa `.nc-chon` (lỗi 3).
   - Bài thử 315 dòng + sửa thêm DTDINH1 / NHUCAU1, vượt ngân sách "~200 dòng thử" của phiếu khoảng 60%. Phần thêm chủ yếu do người soát vòng 1–2 yêu cầu (C4, A2g), nên chấp nhận được. Bộ dựng màn `chayMan` chép theo khuôn các bài khác (cùng hàm này có ở 10 file trong cong_cu/).
   - Không thấy phần nào lan ra ngoài mục tiêu của phiếu.

NGHIỆM THU:    7/9 mục có bằng chứng · mục thiếu: A8 (phần "npm test, --day-du, /ra-soat, cong.js chay ĐẠT" — chờ bước 11; phần bài thử đỏ trên gốc + đột biến từng vế + dist khớp src thì ĐỦ) · A9 (thử tay chủ quán — chờ bước 11)
- A1 ✓: C1, C1b, C1c ở 1200 + 390 px; đột biến BV-DINH-*, BV-KHUNG, VS-GOC-KHONG-TRAI. Ở cổng không có Chromium thì có DTDINH1 A2g canh.
- A2 ✓: C2; đột biến VS-SAT-TEN-GIAN, VS-TEN-KHONG-TRAN.
- A3 ✓: B5–B5f (lớp + sự kiện) và C4 (phần nhìn thấy: nền, độ đậm, màu đầu cột); 5 đột biến BV-TO-* / VS-TO-*. Chạm trên iOS → thử tay.
- A4 ✓: B3, B3b, B3c; đột biến VS-COT-DEM-DA-LUU.
- A5 ✓: A1–A8, B1–B2e (4 kiểu xếp, ca hoà, món ẩn, lọc nhóm, dòng nhóm, tên nhóm nhỏ, "đã ẩn", "Đang hiện x / y").
- A6 ✓: B4–B4d.
- A7 ✓: C1, C1c, C3, C3b ở 390 px; NHUCAU1 A3i3; đột biến VS-390-*, VS-O-DIEN-THOAI-DOI-CAO.
- A8: một phần (như trên).
- A9: chờ bước 11.

CHƯA SOÁT ĐƯỢC:
- Bản demo artifact 11f96049… chưa đọc được, nên không so được màu tô, cách xếp "Ít nhu cầu" và chữ ở đầu cột với bản demo.
- Không có iPhone / Safari thật: chạm, `position: sticky` trên span nội tuyến, cuộn lồng nhau.
- Không chạy `npm test` đầy đủ, `--day-du`, `cong.js chay` (theo dặn). Riêng dist thì mình build lại và so byte.

BÀI HỌC:
- KHOÁ: bài thử bảng màu cho `index.css` — luật mới thêm vào index.css (diff so với gốc) không được có mã hex. Đã có phép tương tự cho JSX CaiDat (`thu_GIAODIEN5.js` E1a) và cho `kho.css` (`thu_GIAODIEN4b.js` A3a), nhưng chưa có cho index.css, nên ba vòng soát đều lọt.
- NGUYÊN TẮC (K6): trước khi viết CSS, đọc khối `:root` của index.css (luật bảng màu GIAO-DIEN-4/5 nằm ở đó). Màu tô / nền dùng biến có sẵn (`--lam-nhat`, `--kem`, `--giay`, `--trang`). Màu lấy theo demo mà không có trong bảng màu thì ghi Câu hỏi cho chủ quán.
- NGUYÊN TẮC (K1/K4): sửa kế hoạch theo lời người soát thì grep CẢ file kế hoạch tìm mọi câu tả code (không chỉ câu "quyết định"). Danh sách hàm trong một file là khẳng định về code (`ke_hoach.md:20` `boDau`).
- NGUYÊN TẮC (Đơn giản): thêm lớp CSS để "ghi đè" một lớp có sẵn thì grep xem lớp có sẵn có luật đó thật không (`.form-input` không có luật bề rộng → `.nc-chon` không có tác dụng).

SOÁT LẦN CUỐI: chat soát thay (vòng soát 3 KHÔNG ĐẠT chỉ còn lỗi NHẸ → vòng sửa 4 theo LUAT_XAY_APP §6.5; không gọi agent soát nữa)

## Nghiệm thu — đếm từng mục
- A1 khung cuộn riêng + dính (tiêu đề trên, cột tên trái, ô góc cả hai): ✓ C1 · C1b · C1c ở 1200 + 390 px (Chromium); đột biến BV-DINH-DAU-COT,
  BV-DINH-TEN, VS-GOC-KHONG-TRAI, BV-KHUNG. Cổng không Chromium: DTDINH1 A2f/A2g.
- A2 ô sát tên, cột tên ≤ ~320 px: ✓ C2; VS-SAT-TEN-GIAN, VS-TEN-KHONG-TRAN.
- A3 tô hàng–cột khi trỏ / chạm: ✓ B5–B5f (lớp, sự kiện, chạm nhấc tay giữ, chuột rời khung xoá) + C4 (nền, độ đậm, màu đầu cột); BV-TRO-COT,
  VS-TRO-CHI-CHUOT, BV-ROI-KHUNG, VS-ROI-KHUNG-CA-CHAM, BV-TO-*, VS-TO-*. Chạm iOS thật → thử tay 2.
- A4 "n món" đầu cột tính cả chưa lưu: ✓ B3 · B3b · B3c; VS-COT-DEM-DA-LUU.
- A5 dòng công cụ (tìm · nhóm · 4 kiểu xếp · dòng nhóm · chỉ chưa gắn · Đang hiện x / y · tên nhóm nhỏ · đã ẩn): ✓ A1–A8 (hàm thuần, thứ tự tính tay)
  + B1–B2e; VS-/BV- tương ứng trong bảng trên.
- A6 lưu như cũ, lọc không mất thay đổi: ✓ B4–B4d + bài cũ NHUCAU1 148/0 (A3d…); VS-DEM-LUU-CHI-MON-DANG-HIEN, VS-GUI-CHI-MON-DANG-HIEN.
- A7 390 px: ✓ C1 / C1c / C3 / C3b ở 390 px + NHUCAU1 A3i3; VS-390-*, VS-O-DIEN-THOAI-DOI-CAO.
- A8 bài đỏ trên gốc + đột biến + npm test + dist + --day-du + /ra-soat + cổng: ✓ bang_chung_do.txt (3 bài đỏ trên gốc; SỐ CA 40 / 23 / 148);
  dot_bien.py 50/50 BẮT có đối chứng; `npm test -- --day-du` và `cong.js chay` ở mục Kiểm cuối; /ra-soat 3 vòng + vòng sửa 4 (chat soát thay).
- A9 thử tay chủ quán: 3 thao tác ở mục dưới — CHỜ chủ quán.

## Thử tay cho chủ quán (A9) — điện thoại và máy tính
1. Cài đặt › App khách hàng › Nhu cầu: kéo bảng "Gắn nhu cầu cho món" xuống cuối rồi vuốt sang phải → tên nhu cầu vẫn ở trên cùng, tên món vẫn ở mép trái.
2. Trên iPhone chạm một ô: hàng và cột đó tô xanh nhạt, tên món đậm, tên nhu cầu đổi màu; nhấc tay vẫn còn tô. Tick ô đó: số "n món" ở đầu cột đổi ngay.
3. Chọn Xếp "Ít nhu cầu trước" và tích "Chỉ món chưa gắn", so với bản demo. Máy chọn: xếp theo nhu cầu ĐÃ LƯU (bấm ô thì hàng không nhảy),
   lọc theo đang tick (tick là món rời danh sách); màu tô là xanh lam nhạt của bảng màu quán (`--lam-nhat`). Khác demo thì báo lại.

## Bài học
- KHOÁ (đã làm, trong Phạm vi): ca M1 — khối CSS của việc không rải mã màu (3 đột biến VS-MAU-CUNG-*). Ca C4 — hiệu ứng nhìn thấy (nền, đậm, màu)
  đo bằng getComputedStyle + 5 đột biến; kiểm lớp `className` không phủ CSS. A2g — phép miễn kiểm luật CÓ HIỆU LỰC (cả @media, luật sau). Đột biến
  cho bài cũ sửa nằm trong `dot_bien.py`, có tên + đối chứng.
- KHOÁ (đề xuất, ngoài việc): phép chung cho `client/src/index.css` như `thu_GIAODIEN5.js` E1a (JSX) / `thu_GIAODIEN4b.js` A3a (kho.css): dòng CSS
  mới so với `main` không có `#hex` / `rgb(` ngoài khối `:root`. Ca đỏ: thêm `.x { color: #123456; }` vào index.css. Ba vòng soát mới bắt được — phiếu HOC.
- NGUYÊN TẮC (đề xuất KHUON_LOI K6): trước khi viết CSS đọc khối `:root` (luật bảng màu GIAO-DIEN-4/5); màu theo demo không có trong bảng màu → Câu hỏi.
  Ví dụ: NHU-CAU-BANG-1 #eef2ff / #f8fafc lọt 3 vòng soát.
- NGUYÊN TẮC (đề xuất KHUON_LOI K1/K4): người soát chỉ ra MỘT câu kế hoạch lệch code → grep CẢ file kế hoạch tìm mọi câu tả code (quyết định, danh sách
  hàm, "bài X không sửa"); vòng sửa đổi quyết định → gạch câu cũ + khung "Đã đổi" ở đầu. Ví dụ: vòng 1 nêu dòng 30, vòng 2 còn 4 câu, vòng 3 còn `boDau`.
- NGUYÊN TẮC (đề xuất KHUON_LOI K3/K6): không giữ phần tử ẩn / khai báo thừa chỉ để bài cũ xanh — hành vi đổi theo phiếu đã duyệt thì sửa bài cũ như bài
  sửa thường (LUAT §6.8–9) cho MỌI bài cũ của việc (span `.nc-nhan`, `min-height`, vòng 1). Cùng họ: lớp CSS "ghi đè" phải có thứ để ghi đè (`.nc-chon`).
- NGUYÊN TẮC (đề xuất KHUON_LOI K3): tương tác chạm thử theo chuỗi sự kiện thật (cảm ứng: pointerup → pointerleave; Safari iOS không focus nút khi chạm);
  bài gọi thẳng hàm xử lý không phủ → CHƯA KIỂM + thử tay. Ví dụ: vòng 1, vệt tô mất khi nhấc tay.
- BỎ: neo đột biến lệch sau khi đổi code (HỎNG ở vòng 1) — K4 TU-CHAY-5 đã có lời dặn "mẫu + neo `viec/*/dot_bien.py`", vòng 2 / 4 đã sửa neo trước khi
  chạy. Dọn: không đề xuất xoá lời dặn nào.
- BỎ: `npm test` FAIL ở BH2 / SAOLUUDEM1 / NDAPI1 do kho nông (môi trường một lần; `git fetch --unshallow` xong xanh).
- BỎ: người gác chặn lệnh ghép (B-CD-VITRI, B-PHANTICH ×3) — lỗi thao tác của máy, luật đã có trong skill; tách lệnh / dùng script nháp.
- Ngân sách: code ~134 dòng thêm (NhuCau.jsx 71 · nhuCauBang.js 36 · index.css 27) so với ~120; thử ~344 (NHUCAUBANG1 322 · DTDINH1 16 · NHUCAU1 6)
  so với ~200 — phần vượt do người soát đòi thêm (A2g, B5f, C4, M1).

## Báo cáo 7 mục
VIỆC:        NHU-CAU-BANG-1 — bảng "Gắn nhu cầu cho món": khung cuộn riêng, tiêu đề / cột tên dính, ô sát tên, tô hàng–cột, số món mỗi cột, lọc nhóm,
             4 kiểu xếp, chỉ món chưa gắn
ĐÃ SỬA:      client/src/pages/CaiDat/nhuCauBang.js (mới, 36 dòng) — KIEU_XEP, dsNhom, locXep (lọc tìm / nhóm / chưa gắn, xếp 4 kiểu, dòng nhóm);
             client/src/pages/CaiDat/NhuCau.jsx — dòng công cụ, tải tên nhóm `/products/nhom` (hỏng → báo trong dòng), bảng `<table>` trong `.nc-bang`,
             "n món" đầu cột, tô hàng–cột (pointerenter / focus; chuột rời khung xoá); client/src/index.css — khối NHU-CAU-BANG-1 (sticky, khung 65vh,
             tô, 390 px), màu từ biến; client/dist (build); kiem_tra_truoc_khi_giao.js — chạy bài mới; cong_cu/thu_DTDINH1.js A2f/A2g,
             cong_cu/thu_NHUCAU1.js A3f/A3i3 (bài cũ sửa thường)
BÀI THỬ:     cong_cu/thu_NHUCAUBANG1.js trên gốc 7510794 → ĐỎ (1 đạt · 9 hỏng · phần C 10 hỏng: A0, B1…, C1–C4, K1, M1); sau vá 40/0, phần C 12 ✓.
             thu_DTDINH1 gốc trên code mới ĐỎ A2f → 23/0; thu_NHUCAU1 gốc ĐỎ A3f/A3i3 → 148/0. Đột biến 50/50 BẮT (đối chứng 3 bài xanh).
ĐÃ RÀ K4:    grep "nc-nhan|nc-dau|hàng nút có nhãn" client/src + cong_cu → 0 chỗ sót; grep "nhu_cau" → mọi chỗ đọc có `|| []` / qua ncCua (5 chỗ);
             grep mã màu trong khối CSS của việc → 0 (trừ `.nc-o.bat` cũ — Phát hiện); grep "nc-chon" → 0; grep câu trích cũ ke_hoach / trang_thai đã sửa.
CHƯA KIỂM:   bản demo artifact 11f96049… không đọc được (người gác chặn) → chưa so màu tô, cách xếp "Ít nhu cầu", chữ đầu cột; Safari / iPhone thật (chạm,
             sticky lồng, dải giờ / pin) → thử tay A9; cổng PR không có Chromium → C1–C4 chỉ chạy ở máy có Chromium, ở cổng chỉ còn A2g / M1 tĩnh;
             lựa chọn "Ít nhu cầu theo đã lưu" là của máy — chủ quán xác nhận.
GIT:         38390d95 NHU-CAU-BANG-1: vòng sửa 4 — màu bảng từ biến bảng màu + ca M1, …
             3d369aa9 NHU-CAU-BANG-1: vòng sửa 2 — C4 đo màu tô hàng–cột, …
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 4 · BỎ 3 — chi tiết ở ## Bài học

## Kiểm cuối (HEAD 38390d95, cây sạch)
- `npm test -- --day-du`: PASS 210 · FAIL 0 · CẢNH BÁO 1; dist đã commit KHỚP src; 3 bài thật xanh (DTDINH1, NHUCAU1, NHUCAUBANG1).
- `node cong_cu/thu_NHUCAUBANG1.js`: 40 đạt · 0 hỏng, phần C 12 ✓ (máy có Chromium).
- `python3 viec/NHU-CAU-BANG-1/dot_bien.py`: tổng 50 · BẮT 50 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng 3 bài xanh).
- `node tu_chay/cong.js chay . 7510794^ HEAD viec/NHU-CAU-BANG-1`:
✓ CỔNG CHẠY ĐẠT
  kèm `· CẢNH BÁO A16: cong_cu/thu_NHUCAUBANG1.js chạy trên gốc in 10 ca ≠ 40 ca ở head` — bài DỪNG SỚM trên gốc (chưa có `nhuCauBang.js` → phần B
  sập ở "B: bài chạy hết mục", bang_chung_do mục 1), đúng trường hợp cổng ghi "bỏ qua".

HEAD ĐÃ KIỂM: 38390d95

## Chat POS bàn 49 — ghép main 65ad9eaf + gộp
Xung đột ngoài dist (index.css, NhuCau.jsx, kiem_tra_truoc_khi_giao.js) — giữ cả hai phía; chạy lại trên bản ghép: NHUCAUBANG1 40/0 (phần C không ✗), NHUCAU1 148/0, ANHXEM1 133/0 (máy có Chromium), DTDINH1 23/0.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: e50e1ed5
