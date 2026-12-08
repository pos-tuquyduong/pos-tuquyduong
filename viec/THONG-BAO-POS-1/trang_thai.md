# THONG-BAO-POS-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/THONG-BAO-POS-1 · cây sạch
- HEAD 65f5790 · FETCH_HEAD 65f5790 (bằng nhau — không kéo)
- git log --oneline -3:
  - 65f5790 PHIEU: THONG-BAO-POS-1 — thông báo đẩy về điện thoại chủ quán / nhân viên (kế hoạch ngắn rồi làm)
  - 8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
  - 0f5362e PHIEU: NHU-CAU-BANG-1 — chat bàn 49 ghép main 65ad9eaf, HEAD ĐÃ KIỂM e50e1ed5

## Câu hỏi
1. **Xin thêm `server/routes/backup.js` vào `## Phạm vi`** (2 dòng, không đổi hành vi bảng cũ). Phiếu đòi bảng MỚI (P1) ở bước nâng cấp
   `server/nang_cap/076_thong_bao_nv.js`; luật sao lưu của kho bắt MỌI bảng của `nang_cap/` phải có trong `BACKUP_TABLES` — phép
   `cong_cu/thu_SAOLUU2.js` D2c (dòng 87–111, chạy trong `npm test`) đỏ nếu thiếu. `backup.js` không nằm trong Phạm vi nên máy KHÔNG sửa.
   Hai dòng cần thêm (cùng khuôn `tb_thiet_bi` của THONG-BAO-1, `backup.js:187` và `:223`):
   - trong `BACKUP_TABLES`: `{ name: 'nv_tb_may', label: 'POS - Máy nhân viên nhận thông báo', key: 'id', boCot: ['dia_chi', 'p256dh', 'auth'] },`
     và `{ name: 'nv_tb_da_gui', label: 'POS - Tin đã báo nhân viên', key: 'su_kien' },`
   - trong danh sách KHÔNG khôi phục (cạnh `'tb_thiet_bi', 'tb_da_gui',`): `'nv_tb_may', 'nv_tb_da_gui',` (tệp không mang khoá máy → khôi phục là máy vô dụng;
     khôi phục tin đã báo làm lệch khoá chống trùng).
   Đề xuất: chủ quán thêm `- server/routes/backup.js` vào Phạm vi phiếu; máy chạy `/lam-viec THONG-BAO-POS-1 tiep` thêm đúng hai dòng này + ca thử.
   Mọi phần khác của phiếu máy đã làm trong phiên này (xem dưới); lúc dừng `npm test` chỉ đỏ ở D2c của thu_SAOLUU2.

## Tiến độ (08.12.2026)
- Bước 1: kho nông làm hỏng BH2 / SAOLUUDEM1 ("bad revision") → `git fetch -q --unshallow origin viec/THONG-BAO-POS-1` (chỉ tải thêm lịch sử).
- Bước 3–5: kế hoạch `ke_hoach.md` (phương án B: một lượt quét + móc `/api`), bài thử `cong_cu/thu_THONGBAOPOS1.js` (gốc 3/46 đỏ → HEAD 72/0),
  code ở các commit 4b723743 · 8fd7c6ea · 43c433b0 · ad02a871 · 752c0e64 · 40de8ea5.
- `cong_cu/thu_NDAPI1.js` A2 khoá ĐÚNG số dòng thêm vào `index.js` (28 → 31, móc mới thêm 3 dòng): bài sửa THƯỜNG (§6.7, §6.9) — bản gốc
  của bài đỏ trên code mới, bản mới đỏ trên gốc (bằng chứng ở `bang_chung_do.txt`).

## Đột biến (`viec/THONG-BAO-POS-1/dot_bien.py` — chép server/ + client/ ra thư mục tạm, chạy bài với --may-chu / --src)
| Chỗ vá | Đột biến |
|---|---|
| `duLieu.gianh` — INSERT OR IGNORE + changes === 1 (một tin / sự kiện) | BV-GIANH |
| `tinh.nhanDuoc` — Cần duyệt chỉ người có trong tomTat (không tới người xin) | BV-NGUOI-DUYET, VS-VAI-TRO-CHU |
| `tinh.kiemLoaiTin` / `loaiDuoc` — nhân viên không bật Cần duyệt, loại sắp có không bật | VS-NV-CAN-DUYET, BV-SAP-CO, BV-LOAI-VAI-TRO |
| `tinh.nhanDuoc` — chỉ loại máy đã bật | BV-LOAI-TIN |
| `duLieu.mayNhan` — chỉ tài khoản is_active = 1 | BV-NGUOI-KHOA |
| `duLieu.suKien` — phiếu kho chờ duyệt | BV-PHIEU-KHO |
| `donApp.dsDonMoi` — đơn đã thu, chưa bấm Đang làm | BV-DON-DANG-LAM, VS-DON-CHUA-TRA |
| `tinh.NV.CUA_SO_PHUT` = 15 (ca biên 14:30 / 15:30) | VS-CUA-SO-16, VS-CUA-SO-14 |
| `tinh.noiDung` — số HĐ, đường chạm | VS-NOI-DUNG-MA, VS-URL-DUYET |
| `duong.guiSuKien` — gỡ máy 404/410, giữ máy lỗi khác, log không endpoint | BV-GO-MAY, VS-GO-MOI-LOI, VS-LOG-MAY |
| `duLieu.xoaMay` / `dsMay` / `ghiMay` — máy của chính mình | BV-CHU-XOA, BV-CHU-DS, BV-CHUYEN-CHU |
| `thietBi.docWebPush` — endpoint hợp lệ, một hàm chung | BV-KIEM-ENDPOINT, BV-DOC-WEBPUSH-CHUNG |
| `duong` POST /may — ten_may ≤ 40 | VS-TEN-MAY-41 |
| `duLieu.ghiMay` — tối đa 10 máy / người | VS-TOI-DA-11, BV-TOI-DA |
| `duong.quetSau` — chỉ lần ghi < 400, nhịp tom-tat | BV-MOC-400, VS-MOC-GET, BV-NHIP |
| `index.js` — móc đứng TRƯỚC route /api | BV-MOC-INDEX, VS-MOC-SAU-ROUTE |
| `sw.js` — push + notificationclick, chỉ mở url cùng gốc, tag, focus cửa sổ | BV-SW-PUSH, VS-SW-GOC, VS-SW-TAG, BV-SW-FOCUS |
| `baoDienThoaiTinh.js` — hướng dẫn iPhone / iPad, loaiHien | BV-IPHONE-STANDALONE, VS-IPAD-CHAM, BV-LOAI-HIEN |
| `Layout.jsx` / `BaoDienThoai.jsx` — nút mở hộp, Tắt = xoá + unsubscribe | BV-HOP-LAYOUT, BV-TAT-UNSUB |

Tên đột biến (40): BV-GIANH BV-NGUOI-DUYET VS-VAI-TRO-CHU VS-NV-CAN-DUYET BV-LOAI-TIN BV-NGUOI-KHOA BV-PHIEU-KHO BV-DON-DANG-LAM VS-DON-CHUA-TRA
VS-CUA-SO-16 VS-CUA-SO-14 VS-NOI-DUNG-MA VS-URL-DUYET BV-GO-MAY VS-GO-MOI-LOI VS-LOG-MAY BV-CHU-XOA BV-CHU-DS BV-CHUYEN-CHU BV-KIEM-ENDPOINT
VS-TEN-MAY-41 BV-SAP-CO VS-TOI-DA-11 BV-TOI-DA BV-LOAI-VAI-TRO BV-MOC-400 VS-MOC-GET BV-NHIP BV-MOC-INDEX VS-MOC-SAU-ROUTE BV-DOC-WEBPUSH-CHUNG
BV-SW-PUSH VS-SW-GOC VS-SW-TAG BV-SW-FOCUS BV-IPHONE-STANDALONE VS-IPAD-CHAM BV-LOAI-HIEN BV-HOP-LAYOUT BV-TAT-UNSUB

Kết quả: lượt 1 (bài 752c0e64) đối chứng xanh 72/0, **39/40 bắt** — SỐNG VS-CUA-SO-14 (ca N17 đặt đúng 14 phút, `>=` vẫn khớp ở biên). Sửa bài
(40de8ea5): N17 dời về 14 phút 30 giây (trong) / 15 phút 30 giây (ngoài), VS-CUA-SO-21 đổi thành VS-CUA-SO-16. Chạy lại hai đột biến: đối chứng
72/0, **BẮT VS-CUA-SO-16, BẮT VS-CUA-SO-14 — 2/2**. Tổng: 40/40 bắt.
