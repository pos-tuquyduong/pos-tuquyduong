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

## Chỗ vá → đột biến (viec/NHU-CAU-BANG-1/dot_bien.py)
| Chỗ vá | Đột biến |
|---|---|
| nhuCauBang.js `theoTen` so tiếng Việt | VS-TEN-SO-THO |
| xếp Ít nhu cầu: hoà → tên; tính thay đổi chưa lưu | VS-IT-HOA-THU-TU-MAY · VS-IT-SO-DA-LUU |
| lọc "chỉ món chưa gắn" (ncCua) | VS-CHUA-GAN-DA-LUU · BV-CHUA-GAN |
| lọc nhóm | BV-LOC-NHOM |
| Theo nhóm: đang bán trước trong nhóm; dòng nhóm đếm sau lọc; có dòng nhóm | VS-NHOM-KHONG-DANG-BAN · VS-NHOM-DEM-TRUOC-LOC · BV-DONG-NHOM |
| Đang bán trước giữ thứ tự máy chủ | VS-BAN-THEO-TEN |
| dsNhom: nhóm lạ theo mã; chỉ nhóm có món | VS-NHOM-LA-THEO-XUAT-HIEN · VS-NHOM-KHONG-MON-CON |
| NhuCau.jsx số món mỗi cột (chưa lưu) | VS-COT-DEM-DA-LUU |
| tên nhóm nhỏ chỉ khi xếp khác Theo nhóm | BV-NHOM-NHO · VS-NHOM-NHO-LUON-HIEN |
| "đã ẩn" | BV-DA-AN |
| "Đang hiện x / y" đếm món, không đếm dòng nhóm | VS-DEM-HIEN-GOM-NHOM |
| Lưu đếm / gửi cả món bị lọc | VS-DEM-LUU-CHI-MON-DANG-HIEN · VS-GUI-CHI-MON-DANG-HIEN |
| tô hàng–cột: ô cột, chạm/bàn phím, rời khung | BV-TRO-COT · VS-TRO-CHI-CHUOT · BV-ROI-KHUNG |
| tải nhóm: nguồn thật; hỏng thì báo trong dòng, không báo nổi | BV-NHOM-THAT · VS-LOI-NHOM-BAO-NOI |
| index.css dính đầu cột / tên / góc | BV-DINH-DAU-COT · BV-DINH-TEN · VS-GOC-KHONG-TRAI |
| khung cuộn riêng 65vh | BV-KHUNG |
| ô sát tên: bảng rộng theo nội dung, tên ≤ 320 px | VS-SAT-TEN-GIAN · VS-TEN-KHONG-TRAN |
| 390 px: dòng công cụ xuống dòng, ô ≥ 40 px | VS-390-KHONG-XUONG-DONG · VS-390-O-THAP |
| npm test chạy bài | BV-BO-KIEM |

Tên đột biến (33): VS-TEN-SO-THO, VS-IT-HOA-THU-TU-MAY, VS-IT-SO-DA-LUU, VS-CHUA-GAN-DA-LUU, BV-CHUA-GAN, BV-LOC-NHOM, VS-NHOM-KHONG-DANG-BAN,
VS-NHOM-DEM-TRUOC-LOC, VS-BAN-THEO-TEN, VS-NHOM-LA-THEO-XUAT-HIEN, VS-NHOM-KHONG-MON-CON, BV-DONG-NHOM, VS-COT-DEM-DA-LUU, BV-NHOM-NHO,
VS-NHOM-NHO-LUON-HIEN, BV-DA-AN, VS-DEM-HIEN-GOM-NHOM, VS-DEM-LUU-CHI-MON-DANG-HIEN, VS-GUI-CHI-MON-DANG-HIEN, BV-TRO-COT, VS-TRO-CHI-CHUOT,
BV-ROI-KHUNG, VS-LOI-NHOM-BAO-NOI, BV-NHOM-THAT, BV-DINH-DAU-COT, BV-DINH-TEN, VS-GOC-KHONG-TRAI, BV-KHUNG, VS-SAT-TEN-GIAN, VS-TEN-KHONG-TRAN,
VS-390-KHONG-XUONG-DONG, VS-390-O-THAP, BV-BO-KIEM
- Lần chạy đầu: 31 BẮT · 2 LẠC — VS-COT-DEM-DA-LUU (ca B3b chọn hai thay đổi bù nhau −1 +1 → số cột trùng số đã lưu, che lỗi: K3) và
  VS-TRO-CHI-CHUOT (bài sập vì gọi onFocus không có, thay vì báo đỏ ca B5d). Sửa bài: B3b đo sau MỘT thay đổi; B5d gọi an toàn. Chạy lại 2 tên → BẮT.

## Phát hiện (không sửa — ngoài phiếu)
- `NhuCau.jsx` `soMon` (danh sách nhu cầu phía trên, "N món đang gắn") chỉ đếm nhu cầu ĐÃ LƯU, còn đầu cột bảng (A4) tính cả thay đổi chưa lưu →
  khi đang tick dở hai con số trên cùng màn khác nhau. Phiếu cấm đụng phần danh sách phía trên — chủ quán quyết có cần đồng bộ không.
- `<span class="nc-nhan">` (tên nhu cầu trong ô tick) nay ẩn ở MỌI bề rộng (đầu cột dính luôn thấy; aria-label của ô đã đọc tên) — giữ lại chỉ vì bài
  cũ `cong_cu/thu_NHUCAU1.js` A3f khoá chữ trong ô; bỏ hẳn cần mục `## Bài thử cũ sửa` ở một phiếu sau.
- Lọc "Chỉ món chưa gắn" và xếp "Ít nhu cầu trước" tính theo trạng thái ĐANG tick (phiếu A5/A8): tick một ô là món rời khỏi danh sách / đổi chỗ ngay.
  Đúng phiếu; nếu bản demo giữ món tại chỗ tới khi Lưu thì báo lại (máy không đọc được bản demo).
