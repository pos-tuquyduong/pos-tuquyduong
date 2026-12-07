# WALLET-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/WALLET-2 · cây sạch
- HEAD 057cea6 · FETCH_HEAD 057cea6 (bằng nhau — không kéo)
- git log --oneline -3:
  - 057cea6 PHIEU: WALLET-2 — /toi them khach.the_vi (hop dong v44)
  - 37a7d67 Merge pull request #189 from pos-tuquyduong/viec/THONG-TIN-MON-1
  - cb42702 THONG-TIN-MON-1: chat ban 48 — HEAD DA KIEM 3c693ecf

## Ghi chú môi trường
- Kho mở ở dạng NÔNG (shallow) → `git fetch -q --unshallow origin viec/WALLET-2` trước `npm test` (phiếu dặn; chỉ tải lịch sử, không đổi file).

## Kế hoạch
- `viec/WALLET-2/ke_hoach.md`. Agent phụ soát kế hoạch (chỉ đọc): không ra ngoài Phạm vi, không sót đường song song; góp 3 ý đã làm — thêm ca "/toi KHÔNG
  dựng tệp thẻ" (T6, đếm `theVi.dungThe`), chèn "Ghi chú v44" NGAY TRÊN "Ghi chú v41" (không chen giữa cặp v40/v39 mà thu_HOPDONG_KH cắt), thêm đột biến
  VS-WALLET2-DEM-LUOT-TRUOC giữ thứ tự 503 → 429 (chạy bằng thu_WALLET1 [F]). Ý "gộp vào thu_WALLET1 cho ngắn" không làm: bài riêng rõ hơn, phần dựng chứng
  chỉ giả chép lại ~20 dòng.

## Chỗ vá → đột biến (viec/WALLET-2/dot_bien.py — 17 BẮT / 17, đối chứng xanh: thu_WALLET1 84/0 · thu_WALLET2 30/0)
| Chỗ vá | Đột biến |
|---|---|
| server/utils/theVi.js — theViDungDuoc (vế công tắc, vế chứng chỉ, thứ tự, đọc khi tắt) | VS-WALLET2-HAM-BO-VE-BAT · VS-WALLET2-HAM-BO-VE-CAI · VS-WALLET2-DAO-THU-TU · VS-WALLET2-DOC-KHI-TAT |
| server/routes/kh/index.js — /toi the_vi (coTheVi) | BV-WALLET2-TOI · VS-WALLET2-BO-VE-BAT · VS-WALLET2-BO-VE-CAI · VS-WALLET2-CHUOI · BV-WALLET2-BAT-LOI · VS-WALLET2-TOI-TON-LUOT · VS-WALLET2-TOI-DUNG-THE |
| server/routes/kh/index.js — cuaTheVi dùng hàm chung | BV-WALLET2-CUA-HAM-CHUNG · VS-WALLET2-DOC-HAI-LAN · VS-WALLET2-DEM-LUOT-TRUOC |
| HOP_DONG_API_KH.md — v44 | BV-WALLET2-HD-MAY-DOC · BV-WALLET2-HD-PHIEN-BAN · BV-WALLET2-HD-GHI-CHU |

## Bài thử
- Mới: `cong_cu/thu_WALLET2.js` (30 ca; không dùng Chromium — số ca cố định), đăng ký ở `kiem_tra_truoc_khi_giao.js` (chayBaiThat, trước thu_WALLET1).
- Sửa (danh sách trắng khoá /toi, LUAT §6.7): `cong_cu/thu_KH1.js` E1 (16 → 17 khoá), `cong_cu/thu_ANHMON2.js` E6.
- Sửa (LUAT §6.8–6.9): `cong_cu/thu_THONGTINMON1.js` C5 khoá cứng `PHIEN_BAN: 42` → đỏ trên code mới (44) trong `npm test` → bài sửa thường: C5 so ≥ 42
  (như thu_HOPDONG_KH), thêm C5b (v44 không đụng /menu của v42) — đỏ trên gốc.
- Bằng chứng: `viec/WALLET-2/bang_chung_do.txt` (4 bài đỏ trên cây gốc 057cea6, 4 dòng SỐ CA).

## Phát hiện
- `viec/WALLET-1/dot_bien.py`: 3 đột biến BV-WALLET-CONG-TAT, BV-WALLET-503, VS-WALLET-DEM-CA-503 neo vào hai dòng cũ của `cuaTheVi` (`theVi.theViBat()` /
  `theVi.docChungChi()`) — sau WALLET-2 neo khớp 0 lần → HỎNG nếu chạy lại. Hồ sơ việc cũ, ngoài Phạm vi; ba vế đó nay do VS-WALLET2-HAM-BO-VE-BAT,
  VS-WALLET2-HAM-BO-VE-CAI, VS-WALLET2-DEM-LUOT-TRUOC phủ. (Neo các việc cũ trôi là chuyện thường — `viec/HOC-2b/kiem_neo.py` đã báo nhiều HỎNG ở AUDIT-1, P26b.)
- `/toi` khi công tắc BẬT: mỗi lần gọi mở .p12 một lần (forge, thuần JS) để biết chứng chỉ dùng được — cùng cách cửa trạng thái nhân viên (`quay.js` daCai)
  đang làm. Chưa đo trên chứng chỉ thật của Apple; nếu thấy /toi chậm thì việc sau có thể nhớ kết quả theo giá trị biến môi trường (không làm ở đây — phiếu
  không đòi, thêm trạng thái).
