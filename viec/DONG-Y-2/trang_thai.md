# DONG-Y-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (08.12.2026)
- HEAD: bd037d1 · FETCH_HEAD (origin/viec/DONG-Y-2): bd037d1 — bằng nhau, không kéo.
- git log --oneline -3:
```
bd037d1 PHIEU: DONG-Y-2 — chờ duyệt kế hoạch
f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
```

## Bước 2–3 — đọc code + kế hoạch (08.12.2026)
- Đã đọc: dongY.js, maKhach.js xacMinhMa, routes/kh/index.js (xac-minh, /toi, /toi/dong-y, POST /don, xoá TK), loi.js, donApp.datDon, settings.js (khuôn so_ngay_mon_moi),
  CaiDat/AppKhachHang.jsx, HOP_DONG_API_KH.md (v39, Mã lỗi, Đã hẹn, máy đọc), thu_HOPDONG_KH.js, thu_DONGY1.js, thu_NHUCAU1.js, QUYET_DINH_CHU_QUAN.md 02.12.
- Kế hoạch: `viec/DONG-Y-2/ke_hoach.md`. Agent phụ chỉ đọc đã soát theo 4 câu; các điểm của nó đã sửa vào kế hoạch (mục 7b).
- Phiếu dặn CHỜ DUYỆT KẾ HOẠCH → commit, push, DỪNG.

## Câu hỏi
1. Thêm `server/utils/maKhach.js` vào `## Phạm vi` của phiếu (~2 dòng code + chú thích). Chặn khách MỚI chưa đồng ý chỉ làm đúng được ở đây (sau khi biết mã đúng,
   trước khi tạo khách / phát quà); chặn ở route trong phạm vi hiện tại sẽ lộ "SĐT nào là khách". Đề xuất: thêm. (ke_hoach.md mục 3 P2, mục 8 câu 1)
2. Khách cũ chưa đồng ý: chỉ chặn `POST /don` (đặt đơn) bằng 403 `CHUA_DONG_Y`; đăng nhập / xem / nhận điểm / đổi quà vẫn được. Đề xuất: đúng vậy. (mục 8 câu 2)
