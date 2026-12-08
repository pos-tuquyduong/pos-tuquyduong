# GIAO-VIEC-1 (đợt 1) — Giao việc cho nhân viên: nút (+), giao một người / cả ca, ai xem được, cần ảnh, cần kiểm lại, nhắc + quá hạn trên POS, việc lặp lại

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 14:45 (main sau PR #195 QUAN-TT-1). Việc THƯỜNG (không tiền) → chạy thẳng; nhưng có lưu ẢNH + dọn dữ liệu →
     máy viết `ke_hoach.md` NGẮN trước (cấu trúc dữ liệu, dọn, sao lưu, bước nâng cấp), push, rồi LÀM TIẾP không dừng (chat chuyển chủ quán xem song song;
     chủ quán đổi gì → chat sửa phiếu bằng commit "PHIEU: GIAO-VIEC-1 …").
     Chủ quán trả lời trang "Đề xuất giao việc" 08.12 14:31 — 7 câu (nguyên văn ở mục "Chủ quán chốt"); hai ghi chú của chủ quán → chat đề xuất ở mục "Đề xuất chat".
     CHAT ĐÃ ĐỌC (main): mục Việc có sẵn = VIEC-DUYET-1 (server/viec/duong.js · tinh.js · duLieu.js, client/src/pages/Viec/, bước 067: pos_yeu_cau "Cần duyệt",
     pos_viec_cai_dat cài đặt theo loại: ai_duyet, de_biet, het_han_phut, im_ngoai_gio) + việc Kho (bước 033: kho_viec_mau MẪU lặp hằng ngày theo giao nv/sang/toi/ql/tat_ca,
     kho_viec bản việc theo NGÀY, unique (ngay, mau_id) — sinh bản hôm nay khi có người mở, KHÔNG cron vì Render ngủ). DÙNG LẠI hai khối này, không dựng hệ thứ ba. -->

## Chủ quán chốt (08.12 14:31)
1. Giao cho: **một người hoặc cả ca** (sáng / tối / cả quán) — ca dùng chung nhóm giao của Kho hiện có.
2. Ai bấm (+): **Chủ quán + Quản lý** (nhân viên chỉ nhận việc).
3. "Ai xem được" mặc định **+ Quản lý** (người làm, người giao, quản lý, chủ quán) — đổi được khi giao (Riêng người làm / + Quản lý / Cả quán). Chủ quán luôn thấy mọi việc.
4. Khi báo xong: **tuỳ việc** — khi giao bật "Cần kiểm lại" thì việc xong vào **Cần duyệt**, người giao bấm **Đạt** / **Làm lại** (kèm lý do); không bật thì báo xong là xong.
5. Nhắc trước hạn **15 phút**, chủ quán đổi được trong **Cài đặt việc**. (Ghi chú chủ quán: máy bán ở quầy dùng chung — không được kêu nhắc việc cho người đang bán → xem Đề xuất chat A.)
6. Việc lặp lại: **có, gộp với mẫu việc của Kho** (một chỗ sửa; thêm lặp theo thứ trong tuần nếu mẫu Kho chưa có).
7. **Làm ngay đợt 1 hôm nay** (kịp trước 20:00 thì gộp; không kịp thì tối 09.12 sau giờ bán). (Ghi chú chủ quán: lưu trữ thông minh, không thừa, dọn gọn, có cần sao lưu → Đề xuất chat B.)

## Đề xuất chat (mặc định của phiếu — chủ quán đang xem; đổi thì chat sửa phiếu)
**A. Nhắc việc trên máy dùng chung ở quầy**
- Nhắc gắn với NGƯỜI: chỉ hiện trên máy mà người được giao đang đăng nhập; đổi người / đăng xuất → thẻ nhắc của người trước biến mất ngay. Không bao giờ hiện việc của người khác.
- Mỗi máy có một lựa chọn lưu trên máy (chủ quán / quản lý bật một lần): **"Máy dùng chung ở quầy"**. Máy quầy: nhắc trước hạn và quá hạn chỉ hiện **số trên mục Việc + thẻ nhỏ im lặng**
  (KHÔNG tiếng); tiếng của máy quầy giữ cho đơn App / Cần duyệt như hôm nay. Máy không đánh dấu (điện thoại riêng) → có tiếng nhắc.
- Quá hạn báo **người giao + chủ quán** trên máy của họ khi họ mở POS (không phát ở máy quầy trừ khi chính họ đang đăng nhập ở đó). Ngoài giờ mở cửa: im lặng, gom lại khi mở (`im_ngoai_gio` có sẵn).
- Báo về điện thoại khi đã đóng POS: KHÔNG ở đợt này (THONG-BAO-POS-1).
**B. Lưu trữ gọn + dọn + sao lưu**
- Việc lặp lại: lưu MẪU một lần; bản việc chỉ sinh cho HÔM NAY khi có người mở POS (đúng khuôn kho_viec) — không sinh trước nhiều ngày, không cron.
- Ảnh khi xong: thu nhỏ trên máy trước khi gửi (cạnh dài ≤ 1000 px, ~100–150 KB, cùng cách ảnh món); **giữ 30 ngày** rồi tự xoá ẢNH (giữ dòng việc: ai, lúc nào, "đã có ảnh");
  dọn chạy khi có người mở POS (không cron), hằng số có tên trong Cài đặt việc. Ước tính trần ~45 MB (10 ảnh / ngày × 150 KB × 30 ngày).
- Dòng việc giữ **12 tháng** cho báo cáo; cũ hơn → xoá dòng (đợt 2 báo cáo sẽ tính từ dòng còn lại; nếu cần số năm, đợt 2 gộp số liệu tháng trước khi xoá).
- Sao lưu: **có** cho mẫu việc, việc, cài đặt việc (nhẹ — vào bản sao lưu như các bảng khác, `server/routes/backup.js`); **không** sao lưu ảnh việc (như ảnh thẻ ANH-THE-1 — mất ảnh không mất tiền).

## Nghiệm thu đợt 1 (đợt 2 sau: tab Báo cáo, báo về điện thoại)
- G1 Màn Việc: tab **Việc** + nút tròn **(+)** góc dưới phải (chỉ chủ quán + quản lý). Tờ giao một màn: Việc gì + ghi chú · Giao cho (từng nhân viên / Ca sáng / Ca tối / Cả quán) ·
  Hạn (Trong 1 giờ / Trước HH:MM / Cuối ca / Chọn ngày) · Khi xong (📷 Cần ảnh / Không cần) · Cần kiểm lại (bật/tắt) · Ai xem được (mặc định + Quản lý) · Lặp lại (Không / Hằng ngày / theo thứ).
- G2 Danh sách: lọc Tất cả / Tôi giao / theo người / theo ca; nhóm QUÁ HẠN (đỏ) · ĐANG CHỜ LÀM · XONG HÔM NAY; nhãn nhỏ: ai xem (tím), cần ảnh (xanh), hạn (vàng). Quyền xem đúng 3 mức + chủ quán thấy hết
  (máy chủ lọc theo người đăng nhập — KHÔNG lọc ở màn; ca thử nhân viên A không đọc được việc "Riêng người làm" của B → 403/không có trong danh sách).
- G3 "Việc của tôi" (nhân viên): việc mới trên cùng, quá hạn đỏ; gộp việc Kho hôm nay của người đó; bấm ô vuông báo xong — việc cần ảnh mở camera / chọn ảnh, không ảnh không báo xong được;
  máy chủ tự ghi tên + giờ xong (không tin giờ máy gửi). Việc cần kiểm lại → vào "Cần duyệt" (dùng pos_yeu_cau / khuôn VIEC-DUYET-1), Đạt / Làm lại + lý do → báo người làm.
- G4 Nhắc: trước hạn N phút (Cài đặt việc, mặc định 15) và quá hạn theo Đề xuất A; ngoài giờ im lặng; cờ "Máy dùng chung ở quầy" lưu trên máy.
- G5 Dữ liệu theo Đề xuất B: bước nâng cấp chỉ THÊM (số kế tiếp còn trống lúc gộp), mở rộng kho_viec / kho_viec_mau thay vì bảng mới nếu được (kế hoạch nêu lý do);
  dọn ảnh 30 ngày + dòng 12 tháng; sao lưu mang bảng việc, không mang ảnh.
- G6 Bài thử ĐỎ trên gốc + đột biến từng vế: quyền (+) (nhân viên → 403), ba mức xem (máy chủ), cần ảnh (không ảnh → chặn), cần kiểm lại (Đạt / Làm lại), quá hạn đúng mốc (ca ngay trước / ngay sau),
  máy quầy không tiếng / máy riêng có tiếng, đổi người → mất thẻ nhắc, lặp lại sinh đúng một bản / ngày (mở hai lần không thành hai), dọn ảnh đúng 30 ngày (29 giữ / 30 xoá — so bằng), sao lưu có bảng việc.
  `npm test`, build dist, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT. Ghi 1–3 thao tác thử tay cho chủ quán.

## KHÔNG làm (đợt 1)
- Tab Báo cáo (đợt 2), báo về điện thoại khi đóng POS (THONG-BAO-POS-1), chấm điểm, việc phụ thuộc nhau. Không đổi luồng Cần duyệt in gift card / phiếu kho đang có.

## Phạm vi
- viec/GIAO-VIEC-1/**
- server/viec/**
- server/kho/**
- server/routes/**
- server/utils/**
- server/nang_cap/07*_*.js
- server/nang_cap/chay.js
- server/database.js
- client/src/pages/Viec/**
- client/src/pages/Kho/**
- client/src/components/**
- client/src/utils/**
- client/src/index.css
- client/src/App.jsx
- client/src/components/Layout.jsx
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~450 dòng code + ~600 dòng thử (kế hoạch ước lại).

## Đổi cấu trúc DB
có (chỉ THÊM)

## Thư viện mới
không

## Soát bảo mật
có (quyền xem theo người, tải ảnh lên)

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
