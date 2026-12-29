# CHIMAI-4 — `/api/chimai` bản 4: hệ số cỡ ly ở `/ban`

<!-- Chat POS bàn 55 soạn và làm 29.12.2026 (main 0d4c04b0). Chat Chi Mai xin 27.12 (YEU_CAU_CHIMAI_GUI_POS_27122026.md mục 1), POS đã nhận; chủ quán 29.12 18:42 bảo làm luôn. Việc thường, chỉ đọc, chỉ thêm. -->
Món làm sẵn bán cỡ hệ số 1,5 thì kho trừ 1,5 phần; Chi Mai tính tiền nguyên liệu theo số ly nên thiếu nửa phần.

## Nghiệm thu
- A1 `/ban` thêm `he_so_co`: hệ số nguyên liệu của cỡ (đang cài ở món), món một cỡ hoặc cỡ gốc = 1, cỡ đã gỡ khỏi món = 1. Số ly, doanh thu, `ma`, số dòng KHÔNG đổi.
- A2 Σ (`so_ly` × `he_so_co`) của món làm sẵn = số phần kho trừ khi bán.
- A3 Hợp đồng PHIEN_BAN 4, ghi rõ nghĩa và cách kéo số của Chi Mai (35 ngày mỗi lần bấm).

## Phạm vi
- viec/CHIMAI-4/**
- server/chimai/tinh.js
- server/chimai/duLieu.js
- HOP_DONG_CHI_MAI.md
- cong_cu/thu_DOCBAOCAO1.js
- cong_cu/thu_DOCBAOCAO2.js
- cong_cu/thu_DOCBAOCAO3.js

## Ngân sách
~10 dòng mã.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đổi trường, số của bản 3. Không thêm dữ liệu khách.
