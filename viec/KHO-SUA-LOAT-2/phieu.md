# KHO-SUA-LOAT-2 — Bảng sửa hàng loạt nguyên liệu: sửa được "Đang có" (chỉnh tồn hàng loạt) + ô "Chọn tất cả" + bấm tiêu đề "Tên" để sắp A→Z / Z→A

<!-- Phiếu do chat POS soạn 03.12.2026 07:35 (bàn 45, main d5717a18 — đã có KHO-SUA-LOAT-1 #134). Máy: Claude Code · OPUS. Đụng TỒN KHO (LUAT §5) →
     "Chờ duyệt kế hoạch". CHỦ QUÁN ĐÃ CHỐT 03.12 07:22 ("đồng ý" đề xuất chat): (1) "Đang có" gõ SỐ THẬT, máy tính chênh — ghi y như "Chỉnh tồn tay" hôm nay (phiếu
     KK, Diễn biến, lý do); một nút "Xem lại & lưu", MỘT lý do cho cả lượt, một dòng lỗi → cả lượt không lưu; quyền = "Chỉnh tồn tay" (kho_chinh_tay: chủ quán luôn,
     quản lý khi được tick, nhân viên không) — không có quyền thì cột CHỈ XEM; tồn đổi trong lúc gõ → báo đúng dòng, không ghi sai. (2) bấm chữ "Tên" ở đầu cột
     đổi A→Z ↔ Z→A, có ▲▼ (ô chọn sắp xếp "Theo tên…" góc phải GIỮ). (3) ô tick ở đầu cột tick = tick mọi dòng ĐANG HIỆN (theo nhóm + ô tìm); bấm lại bỏ hết.
     Cần cho kiểm kê đầu kỳ 04.12 — làm gọn, đúng hạn.
     CHAT ĐÃ ĐỌC (main d5717a18): client/src/pages/Kho/SuaLoat.jsx (163 dòng; COT dòng 19–26, "Đang có" chỉ xem; MỘT PUT /kho/nguyen-lieu qua HopLyDo);
     server/kho/duong.js:85 PUT /nguyen-lieu → ghiNguyenLieu.sua; duong.js:462–465 POST /chinh-tay (QUAN_LY + lý do + duocChinhTay → kiemKe.chinhTay);
     server/kho/kiemKe.js:229–259 chinhTay MỘT thứ: maGui chống bấm đôi, quyCach.boDoi (đơn vị hiện → lưu), kiemMoc / gocCua (mốc — tồn đổi → 409 KHO_TON_DOI),
     ghiKK phiếu 'KK' ghi chú "Chỉnh tồn tay", Diễn biến 'chinh_tay' chuY, kho_chot 'chinhtay'. luuKiem (kiemKe.js ~150–225) ghi NHIỀU dòng một phiếu KK.
     NguyenLieu.jsx:25–49 sắp xếp (SAP_XEP_NL chung.js:83) + bảng nhận danh sách đã lọc. -->

**Chờ duyệt kế hoạch:** viết `viec/KHO-SUA-LOAT-2/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Nghiệm thu
### A. "Đang có" sửa hàng loạt
- A1 Cột "Đang có" thành ô gõ (đơn vị HIỆN, như ChinhTonTay.jsx) khi `duoc_chinh_tay`; ô đổi tô vàng như cột khác; không quyền → chữ chỉ xem như hôm nay.
- A2 Lưu: MỘT lần "Xem lại & lưu" + MỘT lý do. Có cả ô thông tin lẫn ô "Đang có" → cả hai cùng MỘT giao dịch, tất cả hoặc không (kế hoạch chọn: một đường mới gom
  hai việc, hay đường chinh-tay nhận nhiều dòng gọi trong cùng ghiKho — nêu lý do, chọn cách ÍT code nhất mà vẫn một giao dịch).
- A3 Chỉnh tồn nhiều dòng dùng LẠI hàm của chinhTay / luuKiem (KHÔNG chép công thức): boDoi, kiemMoc + gocCua từng dòng (tồn đổi → 409 KHO_TON_DOI kèm `id` dòng,
  màn tô đỏ dòng đó, GIỮ ô đang gõ), MỘT phiếu KK nhiều dòng (ghi chú "Chỉnh tồn tay"), Diễn biến 'chinh_tay' chuY (một dòng tóm tắt "N nguyên liệu: A x → y; …
  (lý do)"), kho_chot 'chinhtay'. Dòng không đổi → không vào phiếu. maGui chống bấm đôi.
- A4 Quyền kiểm ở máy chủ (quyenKho kho_chinh_tay) — có dòng "Đang có" mà không quyền → 403 cả lượt, không ghi gì. Ô thông tin vẫn theo quyền kho_sua_nguyen_lieu.
- A5 Số < 0, không phải số → 400 đúng dòng. Nguyên liệu đang có phiếu chờ: theo đúng luật Q4 / Q11 của chinhTay (tonKiemCoCho) — kế hoạch nêu rõ.
### B. Chọn tất cả
- B1 Ô tick ở ô tiêu đề cột tick: tick = mọi dòng ĐANG HIỆN; một phần đang tick → hiện dấu "–" (indeterminate), bấm → tick hết; tick hết → bấm → bỏ hết. Dòng bị
  lọc ẩn KHÔNG bị tick / bỏ. "Áp ±%" chỉ áp dòng đã tick (như hôm nay).
### C. Sắp theo tên
- C1 Bấm chữ "Tên" ở tiêu đề: A→Z ↔ Z→A (so tiếng Việt như theoTen — chung.js), mũi tên ▲ / ▼. Ô chọn sắp xếp góc phải giữ; chọn ở đó thì bỏ mũi tên. Không làm
  mất ô đang sửa khi đổi thứ tự.
### D. Kiểm
- D1 Bài thử `cong_cu/thu_KHOSUALOAT2.js` ĐỎ trên gốc: chỉnh nhiều dòng một lượt → một phiếu KK đúng chênh từng dòng (có ca đơn vị kg ↔ g), Diễn biến, kho_chot;
  một dòng sai → không dòng nào ghi (cả ô thông tin); tồn đổi giữa chừng → 409 + id; không quyền → 403 không ghi; bấm đôi cùng maGui → một phiếu; dòng không đổi
  → không vào phiếu. K5 phải KHÔNG bị chặn: sửa chỉ ô thông tin như KHO-SUA-LOAT-1 (bài thu_KHOSUALOAT1 xanh), chỉnh tồn MỘT thứ ở thẻ / Tồn kho (đường cũ) xanh.
- D2 Giao diện: ca khoá nhánh vẽ — cột "Đang có" là ô gõ khi có quyền / chữ khi không; ô chọn tất cả 3 trạng thái; sắp ▲▼. Chụp 390 / 820 / 1.280 px không tràn.
- D3 Đột biến VS- + BV- mỗi chỗ vá (bỏ kiểm quyền chỉnh tay, ghi ngoài giao dịch, bỏ 409 tồn đổi, chép công thức chênh thay vì gọi hàm, chọn tất cả tick cả dòng ẩn…).
- D4 `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `node tu_chay/cong.js chay` ĐẠT.
- D5 Thử tay (chủ quán, điện thoại / máy tính): (1) Sửa hàng loạt → tick "chọn tất cả" ở nhóm Rau củ quả → chỉ rau củ quả được tick. (2) Gõ "Đang có" 2 nguyên liệu
  → Xem lại & lưu → lý do "Kiểm kê đầu kỳ" → thẻ nguyên liệu thấy số mới, Diễn biến có dòng cam. (3) Bấm chữ "Tên" → Z→A, bấm lại → A→Z.

## Phạm vi
- viec/KHO-SUA-LOAT-2/**
- client/src/pages/Kho/**
- client/dist/**
- server/kho/**
- cong_cu/thu_KHOSUALOAT2.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~120 dòng code + ~350 dòng thử. **Phương án đơn giản nhất:** dùng lại chinhTay / ghiKK / boDoi / kiemMoc, không bảng mới, không cột mới, không quyền mới.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có (quyền chỉnh tồn, ghi một giao dịch)

## Cấm
- KHÔNG đổi luật chinhTay / kiểm kê tối / bàn giao (chỉ gọi lại); KHÔNG đổi đường tiền, đơn, giá bán; KHÔNG thêm bước nâng cấp.
- KHÔNG gộp, KHÔNG đụng main.

## Chủ quán duyệt kế hoạch — 03.12.2026 08:10 (chat bàn 45 chép; chủ quán đã chốt hướng 07:22 "đồng ý")
- Duyệt `ke_hoach.md` @48384910 đúng như viết (A2 phương án A: CÙNG `PUT /kho/nguyen-lieu` thêm `chinh_ton`, một giao dịch; `chinhTayLoat` mới, `chinhTay` cũ để
  nguyên văn; maGui dò cả kho_phieu lẫn kho_chot; lý do kiểm trong nhánh mới).
- Điểm 1 đồng ý: ô "Đang có" hiện ĐÚNG số máy chủ dùng (gồm phiếu chờ), kèm chữ nhỏ "gồm phiếu chờ ±x".
- Điểm 2 đồng ý: gõ bằng số đang hiện = không sửa (không vàng, không gửi); dòng gửi mà máy tính ra không chênh → không vào phiếu KK, vẫn ghi dấu vết kho_chot (Q14).
- Điểm 3 đồng ý: gõ theo đơn vị HIỆN, không ô chọn đơn vị trong bảng; gói / chai dùng "Chỉnh tồn tay" ở thẻ.
- Sổ quyết định: QUYET_DINH_CHU_QUAN.md dòng 403 (01.12 "không sửa 'Đang có' trong bảng") đã được thay bằng quyết định 03.12 — chat ghi sổ ở lần ghi sổ kế tiếp
  (máy không sửa sổ).
