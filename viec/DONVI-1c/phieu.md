# DONVI-1c — Báo cáo, Đơn chỉ thấy hộ đang bán; tab Thuế + xuất Excel

<!-- Chat POS bàn 54 soạn 27.12.2026, ngay sau khi DONVI-1b gộp. Phần 2 của DONVI-1: chủ quán đồng ý chia 1b / 1c (Q1, 25.12 20:54). Mọi quyết định ở `viec/DONVI-1b/phieu.md` (đọc CẢ file; mục sau thắng mục trước) — không hỏi lại.
     Model: **Opus**. Việc này CHỈ ĐỌC, thêm điều kiện lọc hộ vào câu đọc. Lần chạy đầu: đọc + `ke_hoach.md` + agent soát kế hoạch rồi CHẠY THẲNG; chỉ dừng khi phải đổi luật tiền hoặc ghi vào sổ. -->

**Đọc trước:** `viec/DONVI-1b/phieu.md` (luật 7, 8, 9; Q6 phần "Đơn của hộ"), `viec/DONVI-1b/ke_hoach.md` mục 1, `server/ho/{duLieu,doi,ket,cong}.js`, `server/routes/reports.js`, `server/utils/{doanhThuNgay,doiSoat,tienDaTra,donQuay}.js`, `server/kenh/`, `server/routes/packages.js`, `server/chimai/duLieu.js` (hộ của từng dòng tiền: đã có `HO`, `HO_VI`, `locHo`), `client/src/pages/Reports.jsx`, `Orders.jsx`, màn Hôm nay.

## Việc
1. **MỘT hàm "hộ nào đang được xem"** ở máy chủ: quán một hộ → không lọc gì (câu cũ y nguyên); quán hai hộ → hộ đang bán (`hoLuc`). Mọi cửa báo cáo gọi hàm này; màn hình không tự gửi hộ.
2. **Lọc theo hộ đang bán:** Hôm nay, Báo cáo Hàng ngày, Chiết khấu, Gói SP, Sản phẩm, Kênh bán, Sổ sách, Đối soát (tổng hợp tiền). Hộ của một dòng tiền = hộ của ĐƠN; nạp tay = hộ ghi trên dòng ví; không ghi → hộ 1. Dùng lại biểu thức hộ đang có, không viết cái thứ ba (gom `server/chimai/duLieu.js` `HO` / `HO_VI` / `locHo` và `server/ho/ket.js` về một chỗ nếu gọn).
   - **Đối soát: các bất biến sổ sách vẫn chạy trên CẢ quán** (chúng bảo vệ dữ liệu, không phải báo cáo); chỉ phần tiền tổng hợp lọc theo hộ. Dòng lệch của hộ kia vẫn phải hiện, ghi rõ hộ.
   - Số của CẢ quán không chia được theo hộ (vd "quán đang giữ hộ khách", tồn kho, tổng ví) → giữ số cả quán, ghi chữ "cả quán" cạnh số. Không bịa cách chia.
3. **Màn Đơn:** danh sách, đếm, ô tìm chỉ hiện đơn của hộ đang bán. Người có quyền `qt_don_ho_khac` thấy ô **"Đơn của hộ: …"** để tìm đơn hộ kia mà huỷ / hoàn / đền (cổng PIN của 1b giữ nguyên). **Bill CHƯA THU và đơn App / giao đang chờ làm của hộ kia KHÔNG được biến mất:** vẫn hiện, có nhãn hộ — giấu đi là mất đơn của khách.
4. **Tab "Thuế"** trong Báo cáo (cần quyền xem báo cáo), theo luật 9: doanh thu tính thuế từng tháng của hộ đang bán, chia theo cách trả, đã trừ hoàn · luỹ kế năm so với ngưỡng (hằng số có tên, sửa được một chỗ; thanh đo, nhắc từ 80 %) · tiền nhận trước (nạp ví trong tháng) · ô "Hoá đơn điện tử: chưa dùng" · nút **Xuất sổ doanh thu (Excel)** (mỗi ngày một dòng, dòng tổng; dùng `xlsx` đã có ở máy chủ). KHÔNG có bù trừ giữa hai hộ. Mọi số từ hàm chung đang có.
   Ngưỡng và tên nghị định: chỉ lấy đúng số trong phiếu 1b, ghi chú "chủ quán xác nhận với kế toán"; máy không tự khẳng định luật thuế.
5. **Đếm két gọn, hết đoán** (phát hiện của 1b): khi trong ngày đã có một lần đếm của khay, màn hỏi rõ hai nút: **"Sửa số vừa đếm"** và **"Đếm lần mới"**, máy chủ ghi lựa chọn đó (thêm cột, bước nâng cấp **122**). `ketHo` dùng lựa chọn này thay cho phép đoán theo con số; dòng cũ không có lựa chọn thì giữ cách tính của 1b. Lần đếm mới lệch thì dòng lệch luôn còn.

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh; đột biến VS- + BV- từng cửa, có đối chứng.
- **Σ hai hộ = cả quán, từng đồng,** cho MỌI số tiền ở mục 2 và 4 (tiền mặt, chuyển khoản, ví, sàn, hoàn, nợ, làm tròn, tiền thừa, phí giao, combo, gói, thẻ, gift). So thêm với cửa Chi Mai `/tien`, `/doanh-thu` cùng ngày.
- Ca "phải KHÔNG đổi": quán một hộ, mọi câu trả lời báo cáo giống từng byte. Đơn cũ chưa ghi hộ → hộ 1.
- Đơn của hộ B: hộ A không thấy ở danh sách, đổi về B thấy lại; bill chưa thu, đơn App, đơn giao của hộ kia vẫn hiện có nhãn. Hoàn / đền sau khi đổi hộ → trừ ở báo cáo hộ của bill gốc.
- Ngưỡng: ngay dưới 80 %, đúng 80 %, ngay trên. Tệp Excel mở lại đọc ra đúng tổng.
- Két: hai nút, mỗi nút một ca; dãy "thừa rồi mất đúng bằng số thừa" nay PHẢI báo lệch khi chọn "Đếm lần mới".
- Ảnh màn thật 390 + 1024 vào `viec/DONVI-1c/anh/` (Hôm nay, Hàng ngày, Đơn có ô chọn hộ, tab Thuế, hai nút đếm két), mục `## Ảnh để chủ quán chốt`.
- `npm test -- --day-du`, `bash ban_mau_pos/chay_thu.sh`, `node tu_chay/cong.js chay` ĐẠT.

## Phạm vi
- viec/DONVI-1c/**
- server/ho/**
- server/routes/reports.js
- server/routes/orders.js
- server/routes/packages.js
- server/routes/don-mo-rong.js
- server/kenh/**
- server/chimai/duLieu.js
- server/utils/doanhThuNgay.js
- server/utils/doiSoat.js
- server/utils/donQuay.js
- server/utils/tienDaTra.js
- server/nang_cap/122_ket_lan_dem.js
- server/index.js
- client/src/**
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/ban_sao/**
- kiem_tra_truoc_khi_giao.js

(`orders.js`: CHỈ câu đọc danh sách / thống kê; không đụng đường tạo, huỷ, thu.)

## Việc song song
KH-THEM-TT-2 (`/api/kh` v75: `donApp.js`, hợp đồng, `cong_cu/khop/`): không chung tệp, trừ `kiem_tra_truoc_khi_giao.js`. Chat xếp thứ tự gộp.

## Đổi cấu trúc DB
có: chỉ THÊM một cột vào `pos_doi_soat_ghi` (bước 122).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không đổi công thức tiền, luật doanh thu, `/api/kh`, hợp đồng Chi Mai. Không ghi / sửa đơn, ví, điểm, kho.
- Không ghi số điện thoại, tên khách thật. Chỉ push `git push -u origin viec/DONVI-1c`. Không đụng `main`, không merge, không tạo PR.
