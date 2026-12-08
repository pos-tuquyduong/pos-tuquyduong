# HUY-LIEN-1 (đợt A) — Hộp Huỷ đơn: gõ lý do là nút Huỷ sáng (tự chọn "Khác")

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 11:10 (main f17fa62e). Việc THƯỜNG (giao diện, KHÔNG đổi đường tiền / máy chủ) → chạy thẳng.
     Chủ quán 08.12 10:06 (ảnh hộp Huỷ đơn ORD-20261129-HD0001): "Khi bấm vào ô để điền lý do thì nút huỷ đơn nên tự sáng luôn". Chat đề xuất A, chủ quán 11:03 "ok A".
     (Đợt B — hộp biết trước cách huỷ đơn giao — CHƯA duyệt, KHÔNG làm ở phiếu này.)
     CHAT ĐÃ ĐỌC (main f17fa62e):
     - client/src/components/HopHuyDon.jsx:27 `du = !!ma && (ma !== 'khac' || !!ghiThem.trim())`; ô ghi (dòng 59–60) chỉ setGhiThem; chưa chọn ô lý do → nút mờ dù đã gõ.
     - Bản mẫu ban_mau_pos/ban_mau_pos.html:525–533 cùng luật (huyDuoc, ô #ghi-them-huy oninput) → hộp huỷ thuộc bản vẽ đã chốt: SỬA BẢN MẪU TRƯỚC (chủ quán đã đồng ý "ok A").
     - K4: client/src/components/HopXinIn.jsx có lý do MẶC ĐỊNH chọn sẵn ('mat_phieu', dòng 13) → gõ chữ ở đó là ghi thêm cho lý do đã chọn, nút đã sáng → KHÔNG đổi (ghi Phát hiện nếu thấy khác).
     - Máy chủ orders.js ~1784–1787 nhận ly_do_ma + ghi_them, "khac" bắt buộc ghi thêm — không đổi. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Hộp Huỷ đơn (HopHuyDon.jsx — dùng ở chi tiết đơn và thẻ đơn App): gõ chữ (sau khi bỏ khoảng trắng còn ≥ 1 ký tự) vào ô lý do khi CHƯA chọn ô lý do nào → tự chọn ô **"Khác"**
  (ô sáng như khi bấm) → nút **Huỷ đơn** sáng ngay. Đã chọn một lý do khác (vd "Bấm nhầm") → gõ chữ chỉ là ghi thêm, KHÔNG đổi lý do đã chọn. Xoá hết chữ sau khi tự chọn "Khác"
  → vẫn giữ "Khác", nút mờ lại (Khác bắt buộc ghi — luật cũ). Chữ ô gợi ý khi chưa chọn: "Ghi lý do (gõ vào đây hoặc chọn ô trên)".
- A2 Một vị từ cho "nút sáng" và "gửi được" (K4 BAN-HANG-1) — không viết hai biểu thức. Máy chủ không đổi (vẫn kiểm "Khác" phải có chữ).
- A3 **Bản mẫu trước**: ban_mau_pos.html hộp huỷ đơn cùng hành vi A1; `bash ban_mau_pos/chay_thu.sh` đạt, số phép KHÔNG giảm (thêm phép cho hành vi mới); DAC_TA.md ghi một dòng.
- A4 Bài thử ĐỎ trên gốc (dựng HopHuyDon thật bằng bundle như bài HUY-1 hiện có — tìm `cong_cu/thu_HUY*.js`): gõ khi chưa chọn → "Khác" được chọn + nút bật + gửi ly_do_ma "khac" kèm chữ;
  đã chọn "Bấm nhầm" rồi gõ → vẫn "bam_nham"; chỉ gõ khoảng trắng → không tự chọn, nút mờ; tự chọn rồi xoá chữ → nút mờ. Đột biến từng vế. `npm test`, build dist, `--day-du`,
  `/ra-soat`, `cong.js chay` ĐẠT.
- A5 Thử tay (chủ quán): mở Huỷ đơn một đơn thử → gõ "đang test" vào ô (không bấm ô nào) → ô Khác sáng, nút Huỷ đơn sáng.

## KHÔNG làm
- Không đổi máy chủ, đường huỷ / hoàn tiền, HopXinIn, danh sách lý do. Không làm đợt B.

## Phạm vi
- viec/HUY-LIEN-1/**
- client/src/components/HopHuyDon.jsx
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/thu/thu_hd.js
- ban_mau_pos/DAC_TA.md
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~20 dòng code + ~120 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
