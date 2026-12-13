# DOI-QUA-TAT-1 — Công tắc "Cho khách đổi điểm lấy quà" (một chỗ ở POS, quầy và App cùng theo)

<!-- Phiếu do chat POS bàn 51 soạn 13.12.2026 15:30 (main 961212f3 sau #227). Việc ĐIỂM (chỉ chặn, không cộng / trừ gì mới) → **CHỜ DUYỆT KẾ HOẠCH**
     (chat POS duyệt thay theo luật dưới). Model: **Sonnet**.
     Nguồn: thư App KH `claude/YEU_CAU_APPKH_GUI_POS_12122026b.md` (Project) — chủ quán chốt 12.12 21:46: "bật / tắt Đổi quà ở POS (một chỗ, cả quầy lẫn App theo)".
     Đọc trước: server/routes/kh/index.js (GET /qua, POST /qua/:id/doi, GET /qua-da-doi), server/utils/doiQua.js (dsQua, doiQua — CÙNG hàm quầy), đường đổi quà ở quầy
     (grep doiQua.doiQua trong server/routes/), client/src/pages/CaiDat/AppKhachHang.jsx (khuôn công tắc chủ quán của DONG-Y-2 / HO-SO-2), utils/nhatKyCaiDat.js. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md` (lời thường), push, DỪNG.

## Nghiệm thu — luật chủ quán đã chốt (không đổi)
1. **Cài đặt › App khách hàng**: công tắc **"Cho khách đổi điểm lấy quà (quầy và App)"**. Mặc định **BẬT** (bước nâng cấp / giá trị mặc định: quán đang có quà bật thì hành vi y như hôm nay).
   Chỉ chủ quán đổi được (khuôn khoá chủ quán của DONG-Y-2 — máy chủ kiểm, không chỉ ẩn nút); ghi **Nhật ký Cài đặt** (NHATKY-CAIDAT-1), khôi phục được.
2. **TẮT:**
   - `GET /api/kh/qua` trả `data: []` — giữ nguyên các trường khác (vd `diem`) như hiện nay.
   - `POST /api/kh/qua/:id/doi` → **403** `{ error: "Quán đang tạm dừng đổi quà.", code: "DOI_QUA_TAT" }` — chặn ở MÁY CHỦ, trong hàm dùng chung (doiQua) hoặc ngay đầu cả hai cửa
     (App + quầy) — một vị từ, không chép hai biểu thức (K4).
   - **Quầy cũng theo** (chủ quán: "cả quầy lẫn App theo"): nút / màn đổi quà ở quầy ẩn hoặc mờ kèm câu "Quán đang tạm dừng đổi quà"; máy chủ chặn cửa đổi quà của quầy cùng mã `DOI_QUA_TAT`.
   - `GET /api/kh/qua-da-doi` giữ nguyên; phiếu quà / voucher ĐÃ đổi trước đó vẫn dùng được ở quầy (không đụng đường dùng quà đã đổi).
3. **BẬT:** y như hôm nay (quà đang bật, rẻ trước).
4. Hợp đồng `HOP_DONG_API_KH.md`: thêm mã `DOI_QUA_TAT`, ghi hành vi khi tắt; tăng `PHIEN_BAN` (số tạm 57 — chat đánh lại lúc gộp) + nhật ký cuối file. Không đổi / xoá trường nào.
5. Không đụng tiền, không đổi số điểm nào. Đối soát: không cần dòng mới (ghi một câu trong kế hoạch).

## Ca thử bắt buộc
- Tắt → GET /qua rỗng; POST /qua/:id/doi 403 DOI_QUA_TAT, điểm KHÔNG đổi, không dòng quà mới; quầy đổi quà 403 cùng mã; GET /qua-da-doi y nguyên.
- Bật → đổi quà App và quầy như cũ (K5, bài cũ của DOI-DIEM-1 xanh).
- Quản lý / nhân viên đổi công tắc → 403 (máy chủ); chủ quán đổi → có dòng Nhật ký Cài đặt.
- Chưa từng đặt khoá (dữ liệu cũ) → coi là BẬT.
- Đột biến VS- + BV- cho từng vế chặn (App, quầy, mặc định, quyền chủ quán).

## Phạm vi
- viec/DOI-QUA-TAT-1/**
- server/**
- client/src/pages/CaiDat/**
- client/src/pages/Customers.jsx
- client/src/pages/BanHang/**
- client/src/components/**
- client/src/utils/api.js
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Nhỏ (ước ~250 dòng gồm bài thử).

## Đổi cấu trúc DB
không (một khoá pos_settings; mặc định trong code = BẬT)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không đổi đường dùng quà / voucher đã đổi. Không đổi luật đổi quà khi BẬT. Nếu đổi quà ở quầy nằm trong `ban_mau_pos/` (bản vẽ đã chốt) → KHÔNG sửa bản mẫu, chỉ ẩn bằng điều kiện ở client thật và ghi Phát hiện.
