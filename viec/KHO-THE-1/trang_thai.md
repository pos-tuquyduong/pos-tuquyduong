# KHO-THE-1 — trạng thái

## Đối chiếu bản chụp (bước 1, 01.12.2026)
- Nhánh: viec/KHO-THE-1 · cây sạch · HEAD 6603a11 = FETCH_HEAD 6603a11 → không kéo.
- git log --oneline -3:
  - 6603a11 PHIEU: KHO-THE-1 — them A6 (doi nhom nguyen lieu ghi Dien bien, sau HAO-HUT-1) — chat ban 43
  - 383f1d8 Ghep main (#120 HAO-HUT-1) vao viec/KHO-THE-1 truoc khi may chay — chat ban 43
  - 7e14544 Merge pull request #120 from pos-tuquyduong/viec/HAO-HUT-1

## Tiến độ
- Bước 1–2 xong. Bước 3: kế hoạch ở `ke_hoach.md` — phiếu "Chờ duyệt kế hoạch" → DỪNG chờ chủ quán duyệt.
- Soát kế hoạch (agent độc lập chỉ đọc, 4 câu): góp ý ghi ở `ke_hoach.md` mục 12 (số lô tính lúc đọc thay vì cột; đường ghi tách file; khoá giá theo
  KHOA_GIA; D1 dùng khuôn lô thành phẩm; sửa đúng vị từ tenQuyCachThemDuoc; trần ảnh 23 KB; ca bổ sung cho C1–C3, D1, B1, E1, F4).
- Stop hook báo `npm test` đỏ (thu_BH2 G1 "bad revision cbbb809", thu_NDAPI1 A2): do kho NÔNG (phiên mở thiếu lịch sử). Đã `git fetch --unshallow`
  (chỉ tải lịch sử, không đổi file) → `npm test` PASS 143 · FAIL 0.

- 01.12 (tiep): chủ quán DUYỆT 1A 2A 3A 4A 5A + mục 12 + ngân sách ~730 (ghi đầu ke_hoach.md). Đồng bộ: HEAD 54362560 = FETCH_HEAD 54362560.
  - 54362560 KHO-THE-1: ke hoach (cho duyet) + trang thai
  - 6603a11a PHIEU: KHO-THE-1 — them A6 (doi nhom nguyen lieu ghi Dien bien, sau HAO-HUT-1) — chat ban 43
  - 383f1d89 Ghep main (#120 HAO-HUT-1) vao viec/KHO-THE-1 truoc khi may chay — chat ban 43
- Bước 4–6 (01.12): bài mới `cong_cu/thu_KHOTHE1.js` đỏ trên gốc (17 đạt · 73 hỏng), xanh sau vá (90 đạt · 0 hỏng); 5 bài cũ sửa theo hành vi chủ
  quán đã duyệt (BAO1a, KHO2b, KHODONVI1, KHOGON2, KHOMON1 — LUAT §6.8, bản gốc mỗi bài đỏ trên code mới). Bằng chứng: `bang_chung_do.txt`.
  `npm test -- --day-du` PASS 148 · FAIL 0. Đột biến: 28 / 28 BẮT (đối chứng xanh). F4 Chrome: `node viec/KHO-THE-1/chup_f4.js <thư mục>` —
  12 ảnh (thẻ mới, thẻ đang có + khối nhập, Tồn kho, món Đào giao × 390 / 820 / 1.280 px), tràn ngang 0 px ở cả 12.

## Đột biến (cổng A17 / A18) — `python3 viec/KHO-THE-1/dot_bien.py`
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| giá theo đơn vị (quyCach.boDoi .gia) | VS-TIN-GIA-MAN | T8a |
| tinh.giaVeLuu | VS-GIA-KHONG-QUY-KG | T8a |
| tạo + nhập một giao dịch (ghiNguyenLieu.tao) | VS-HAI-GIAO-DICH | T3 |
| số lô theo nguyên liệu (loNguyenLieu.soLo) | VS-SO-LO-TOAN-KHO | T18a |
| vị từ tên quy cách (tinh.tenQuyCachHopLe) | VS-QUY-CACH-TRUNG | T12d |
| trạng thái món = menu quầy (mon.trangThaiBan) | VS-TRANG-THAI-RIENG | T15b |
| quyền công thức (mon.kiemLuuMon) | BV-QUYEN-CONG-THUC | T14b |
| bấm Lưu hai lần (ma_gui) | BV-MA-GUI-A1 | T1g |
| 1A giá / hạn theo lô mới nhất (ghiKhoNhan) | BV-GIA-NHAP-LO-MOI | T1f |
| hạn theo số ngày | VS-HAN-BO-NGAY | T1c |
| PUT chỉ ô có gửi | VS-PUT-GHI-DE | T5 |
| khoá đổi đơn vị | BV-DON-VI-DA-DUNG | T6b |
| A6 Diễn biến đổi nhóm | BV-DIEN-BIEN-NHOM · VS-CHU-Y-SAI | T10a |
| số lô kế thừa khi sửa phiếu | VS-SO-LO-KHONG-KE-THUA · VS-SO-LO-BO-HUY | T9b |
| số lô trên phiếu in | BV-SO-LO-PHIEU | T9g |
| huỷ phiếu nhận → giá lùi về lô còn lại | BV-HUY-GIA | T9i |
| nhà cung cấp / nhóm trùng không dấu | VS-NCC-CO-DAU | T13a |
| gợi ý tên đơn vị chung | VS-GOI-Y-CHUNG | T12a |
| lô ở Tồn kho | BV-LO-TOM | T18a |
| sắp xếp hạn gần | VS-SAP-XEP-HAN | T19a |
| thêm món kèm ảnh không tạo hai lần | VS-ANH-GUI-LAI-MON | T17b |
| ảnh: byte đầu · quyền trước khi đọc · quyền ghi · nhân viên xem · xoá kèm nguyên liệu | BV-ANH-BYTE · VS-ANH-DOC-TRUOC-QUYEN · BV-ANH-QUYEN · BV-ANH-NV · BV-XOA-ANH-NL | T20b · T20c2 · T20c · T20a · T20g |

Tên đột biến: VS-TIN-GIA-MAN · VS-GIA-KHONG-QUY-KG · VS-HAI-GIAO-DICH · VS-SO-LO-TOAN-KHO · VS-QUY-CACH-TRUNG · VS-TRANG-THAI-RIENG · BV-QUYEN-CONG-THUC ·
BV-MA-GUI-A1 · BV-GIA-NHAP-LO-MOI · VS-HAN-BO-NGAY · VS-PUT-GHI-DE · BV-DON-VI-DA-DUNG · BV-DIEN-BIEN-NHOM · VS-CHU-Y-SAI · VS-SO-LO-KHONG-KE-THUA ·
VS-SO-LO-BO-HUY · BV-SO-LO-PHIEU · BV-HUY-GIA · VS-NCC-CO-DAU · VS-GOI-Y-CHUNG · BV-LO-TOM · VS-SAP-XEP-HAN · VS-ANH-GUI-LAI-MON · BV-ANH-BYTE ·
VS-ANH-DOC-TRUOC-QUYEN · BV-ANH-QUYEN · BV-ANH-NV · BV-XOA-ANH-NL
Kết quả: TỔNG 28 đột biến · BẮT 28 · SỐNG 0 · HỎNG 0 · LẠC 0 (ĐỐI CHỨNG XANH · 90 đạt · 0 hỏng).
Đổi tên so với kế hoạch: VS-HAN-THEO-MAY → VS-HAN-BO-NGAY (đồng hồ giả một mốc — lệch múi giờ chỉ lộ gần nửa đêm, không dựng được đỏ tất định).
