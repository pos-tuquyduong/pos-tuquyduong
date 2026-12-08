# TAM-DUNG-BH-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/TAM-DUNG-BH-1 · cây sạch · HEAD fda3eaa = FETCH_HEAD fda3eaa (không kéo — đã đủ)
- git log --oneline -3:
  - fda3eaa PHIEU: TAM-DUNG-BH-1 — Phạm vi ghi đúng tên tệp bản mẫu
  - bbd7d6f PHIEU: TAM-DUNG-BH-1 — nút Tạm dừng in đơn App ở màn Bán hàng (chủ quán ok 14:42)
  - b2fb2e3 Merge pull request #195 from pos-tuquyduong/viec/QUAN-TT-1
- Bản mẫu trước khi sửa: `bash ban_mau_pos/chay_thu.sh` → TỔNG: 224 đạt · 0 hỏng.

## Tiến độ
- [x] 1 đối chiếu · [x] 2 đọc · [x] 3 kế hoạch (ke_hoach.md + soát bằng agent phụ chỉ đọc — đổi cách làm, xem "Sau soát kế hoạch")
- [x] 4 bài thử trước: `ban_mau_pos/thu/thu_td.js` (gốc 5 đạt · 14 hỏng), `cong_cu/thu_TAMDUNGBH1.js` (gốc 9 đạt · 23 hỏng) — bang_chung_do.txt
- [x] 5 sửa: bản mẫu trước (243 đạt · 0 hỏng), rồi màn thật (thu_TAMDUNGBH1 50 đạt · 0 hỏng); build client/dist
- [ ] 6 kiểm · 7 commit · 8 /ra-soat · 9 push · 10 báo cáo · 11 bài học

## Chỗ vá → đột biến (viec/TAM-DUNG-BH-1/dot_bien.py — 23 đột biến, chạy được từng tên, có ĐỐI CHỨNG)
| Chỗ vá | Đột biến |
|---|---|
| NutTamDungApp.jsx — hỏi lại CHỈ khi Tạm dừng | BV-TDBH1-HOI · VS-TDBH1-HOI-CA-HAI · VS-TDBH1-IN-TIEP-DAO |
| NutTamDungApp.jsx — trạm chưa bật → không vẽ | BV-TDBH1-BAT |
| NutTamDungApp.jsx — lỗi: báo chuẩn, không đổi giả, khoá khi gửi | BV-TDBH1-BAO-LOI · VS-TDBH1-DAT-GIA · VS-TDBH1-MAT-MANG-XOA · BV-TDBH1-KHOA |
| NutTamDungApp.jsx — đọc lại máy chủ, nhịp, số đơn App chờ | BV-TDBH1-DOC-LAI · BV-TDBH1-NHIP · VS-TDBH1-SO-CHO |
| BanHangMoi.jsx — gắn trong hàng trên | BV-TDBH1-GAN · VS-TDBH1-GAN-SAI-CHO |
| NutTamDungApp.jsx + banHang.css — điện thoại / ô bấm / chữ máy tính | BV-TDBH1-AN-DT · VS-TDBH1-CAO · VS-TDBH1-O-BAM · VS-TDBH1-AN-CA-MAY-TINH |
| ban_mau_pos.html — hỏi lại, giữ đơn App, In tiếp, quầy giao, làm lại | BV-TD-BAN-MAU-HOI · VS-TD-BAN-MAU-HOI-IN-TIEP · BV-TD-BAN-MAU-GIU · BV-TD-BAN-MAU-IN-TIEP · VS-TD-BAN-MAU-QUAY-GIAO · BV-TD-BAN-MAU-LAM-LAI |

Kết quả `python3 viec/TAM-DUNG-BH-1/dot_bien.py`: ĐỐI CHỨNG XANH (thu_td 20 đạt · 0 hỏng · thu_TAMDUNGBH1 50 đạt · 0 hỏng) ·
TỔNG 23 đột biến · BẮT 23 · SỐNG 0 · HỎNG 0 · LẠC 0.

## Phát hiện (không sửa — ngoài Phạm vi)
- Màn Bán hàng giờ có HAI vòng hỏi `GET /in/tom-tat` mỗi 10 s: `components/ThanhTramIn.jsx` (Layout) và `NutTamDungApp.jsx`. Gộp được bằng một
  kho trạng thái dùng chung (ThanhTramIn ghi, nút đọc) — cần sửa `components/ThanhTramIn.jsx` (ngoài Phạm vi). Khi tạm dừng, máy tính thấy cả dải vàng
  trạm in đầu trang lẫn dải ở hàng trên (cùng ý) — phiếu đòi dải ở Bán hàng nên giữ; điện thoại chỉ còn nút "In tiếp" nên không lặp chữ.
- `CLAUDE.md` §3 và §9 còn ghi "186 phép" cho bản mẫu — thực tế trước việc này đã 224, nay 243 (DAC_TA.md mục 7 đã cập nhật). CLAUDE.md máy không sửa.
- Bản mẫu chưa mô phỏng "Trạm in chưa bật" (không có khái niệm trạm) — ca "trạm chưa bật → không có nút" chỉ khoá ở màn thật (A1).
