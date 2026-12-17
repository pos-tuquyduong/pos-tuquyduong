# LAM-LAI-1 — Nút "Làm lại" (pha nhầm / đổ / khách đổi ý) + hao hụt kho hiện ở Đối soát (gộp HAO-HUT-DS-1)

<!-- Chat POS bàn 51 soạn 17.12.2026 08:00. Chủ quán duyệt demo 17.12 07:43–07:56: "Ok duyệt, đảm bảo logic chuẩn và phải sync với toàn hệ thống".
     Việc KHO + giá vốn (không tiền khách, không điểm) → **CHỜ DUYỆT KẾ HOẠCH** (chat duyệt nếu đúng luật dưới). Model: **Opus**.
     Code SAU khi KHO-2c (PR #238, sửa phiếu kho) gộp — chat ghép main rồi gửi tiep.
     Đọc trước: server/kho/ (phiếu phát sinh PS: duong.js :283–299, duLieu.js, tinh.js — công thức trừ theo cỡ ly / hệ số, banHang.js trừ kho lúc bán), hạn mức dùng nội bộ
     theo NGƯỜI theo NGÀY (luật 31.10 KHO-2b, mặc định 50.000đ giá vốn, Cài đặt chỉ chủ quán đổi), in phiếu pha chế + tem (client/src/utils/inPhieu.js, hàng đợi in / trạm in P17),
     màn Đơn (DON-GOP-1) + màn Pha chế (PHA-CHE-GON-1), Đối soát (doiSoat.js), Cần duyệt (VIEC-DUYET-1 / CAN-DUYET-2), ban_mau_pos/DAC_TA.md (luật in: "IN LẠI · LẦN n"). -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu — đúng demo chủ quán duyệt
1. **Một nút "Làm lại" ở đầu đơn** (màn Đơn và màn Pha chế, đơn đã thu hoặc đang pha, cả đơn quầy / App / giao / sàn): mở hộp liệt kê MỌI món của đơn; tích món cần làm lại; món ≥ 2 ly
   chọn số ly (−/+, không quá số ly của dòng trừ số đã làm lại trước đó); **lý do cho từng món**: Pha nhầm · Làm đổ · Khách đổi ý · Khác (Khác bắt ghi chú ngắn).
   Topping đi theo ly (làm lại ly có topping thì trừ cả topping). Nút "In phiếu làm lại" chỉ chạy khi mọi món đã tích có lý do.
2. **In một lần:** MỘT phiếu pha chế gom các món làm lại + mỗi ly một tem, đầu phiếu / tem có chữ **"LÀM LẠI"**, lý do, người làm, giờ, mã đơn; dòng "Không thu thêm tiền".
   Đi đúng hàng đợi in hiện có (trạm in); lệnh in không mất, máy báo lỗi KHÔNG tự in lại (luật in 5).
3. **Kho:** máy chủ tự tạo **phiếu phát sinh** (loại / lý do "làm lại") trừ nguyên liệu theo ĐÚNG công thức + cỡ ly + hệ số như lúc bán (gọi hàm trừ kho của bán hàng — không chép
   công thức); khi đang bật "Bán không kiểm kho" thì theo đúng cách đường bán đang xử lý. Ghi người, lý do, mã đơn, dòng món.
4. **Tiền và điểm của đơn KHÔNG đổi.** Không tạo đơn mới, không đổi doanh thu.
5. **Hạn mức:** dùng CHUNG hạn mức dùng nội bộ theo người theo ngày (mặc định 50.000đ giá vốn, chủ quán đổi ở Cài đặt) — cộng dồn giá vốn làm lại vào hạn mức đó. Vượt → nút thành
   "Gửi quản lý duyệt" (Cần duyệt, chọn người duyệt như HOAN-TIEN-2); món chưa có giá vốn coi như vượt (luật 31.10). Chủ quán không giới hạn.
6. **Đối soát (ngày / tuần / tháng):** dòng **"Làm lại: N ly · giá vốn X đ"** chia theo lý do và theo nhân viên, bấm xem từng ly. Đồng thời **hao hụt kho** (kiểm kê thiếu, phiếu phát
   sinh khác — HAO-HUT-DS-1) hiện ở Đối soát cùng khối "Hao hụt", tách "làm lại" với "hao hụt kiểm kê".
7. **Chống bấm hai lần** (ma_gui như CHONG-TRUNG-1); một ly không bị làm lại vượt số ly của dòng. Huỷ đơn SAU khi đã làm lại: phần nguyên liệu đã làm lại KHÔNG trả về kho.
8. **Đồng bộ (chủ quán):** đơn App / giao: App KH không thấy gì mới (không đổi /api/kh). Đơn sàn (KENH-1): làm lại như đơn quầy. Không đụng LAM-TRON / HOAN-TIEN.

## Ca thử (số tay)
Đơn 4 món: làm lại 1/2 ly cam + 1 trà (2 lý do khác nhau) → một phiếu, kho trừ đúng công thức cỡ L + topping; hạn mức ngay dưới / ngay trên (40.200 còn lại: 40.200 qua, 40.201 → gửi duyệt);
làm lại lần 2 vượt số ly → chặn; bấm 2 lần → một phiếu; huỷ đơn sau làm lại → kho không trả phần đã làm lại; tiền / điểm / doanh thu đơn không đổi; Đối soát đếm đúng theo lý do + người;
nhân viên không quyền xem Đối soát → 403. Đột biến mỗi vế.

## Phạm vi
- viec/LAM-LAI-1/**
- server/**
- client/src/pages/Orders.jsx
- client/src/pages/Don/**
- client/src/pages/Kho/**
- client/src/pages/DoiSoat/**
- client/src/components/**
- client/src/utils/**
- client/dist/**
- ban_mau_pos/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- client/src/pages/TramIn/index.jsx
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/thu_lamlai.js

## Ngân sách
Vừa (~700 dòng gồm bài thử).

## Đổi cấu trúc DB
có thể (bước nâng cấp kế tiếp, chỉ THÊM)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không đổi tiền / điểm / doanh thu đơn. `ban_mau_pos/` (màn Đơn đã chốt): kế hoạch nêu thay đổi bản mẫu cần có, sửa bản mẫu SAU khi được duyệt.

## Chat duyệt kế hoạch 517dc6e2 (17.12.2026 09:25, chat POS bàn 51) — LUẬT
Kế hoạch khớp luật chủ quán duyệt 17.12 (sổ SO-QUYET-DINH-9 mục "Làm lại"). Duyệt phương án A ở 2.1 / 2.4 / 3. Trả lời:
- **Q1:** chỉ đặt nút ở màn 📦 Đơn (`Orders.jsx`) — chủ quán xem demo với nút ở đầu đơn. Không làm ô ở Pha chế.
- **Q2:** theo đề xuất — mọi đơn chưa huỷ / chưa hoàn, kể cả bill chưa thu; đơn App chỉ sau khi quầy đã "Nhận".
- **Q3:** theo đề xuất — cột `pos_yeu_cau.nguoi_duyet_chon`, danh sách = chủ quán + quản lý đang làm (trừ người gửi), chỉ người được chọn + chủ quán thấy / duyệt.
  Viết thành MỘT hàm dùng chung (đặt ở `server/viec/`) để HOAN-TIEN-2 gọi lại, không chép.
- **Q4:** theo đề xuất — thiếu nguyên liệu thì chặn như đường bán (trừ món "bán khi thiếu").
- **Q5:** làm một phiếu, ngân sách nâng lên ~1.200 dòng.
- **Phạm vi:** thêm `pages/TramIn/index.jsx` (nhãn "Làm lại" cho lệnh `to_so < 0`) và đúng tên 3 file bản mẫu (người gác không mở file luật bằng glob). Bản mẫu được
  sửa đúng phần nút / hộp Làm lại / tờ in "LÀM LẠI" như §5 — chủ quán đã duyệt demo. Bài bản mẫu chạy ĐỎ trên bản mẫu gốc trước.
- **Số bước nâng cấp:** LAM-TRON-1 đang dùng `090_lam_tron.js`. Dùng số TRỐNG kế tiếp SAU khi chat ghép main mới nhất (dự kiến `091_lam_lai.js`); trùng số là
  BUOC-KHOA-1 chặn. Nếu lúc code main chưa có 090 thì vẫn đặt 091 để khỏi đụng LAM-TRON-1.
- Code bắt đầu ngay (KHO-2c đã gộp #238; chat đã ghép main tới #240).
