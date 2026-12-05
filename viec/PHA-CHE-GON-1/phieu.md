# PHA-CHE-GON-1 — Kho › Pha chế: thẻ món xếp theo việc cần làm, công thức & cách pha nhân theo số phần, Sổ cách pha

<!-- Phiếu do chat POS bàn 46 soạn 04.12.2026 (sau khi gộp HUONG-DAN-PHA-1 #148). Máy: Claude Code · SONNET. Việc THƯỜNG (giao diện) → chạy thẳng tới hết.
     Chủ quán 04.12 15:07 "Nên cho vào phần pha chế. Bố trí có vẻ chưa tối ưu về giao diện, độ tiện dụng, thông tin hiển thị" → chat dựng demo
     "Pha chế gọn hơn" (artifact 71ef2ee4-777b-4da7-9cc0-9c065e3bd76d) → chủ quán 16:51 "đồng ý làm theo đề xuất của bạn" (cả 4 câu).
     CHAT ĐÃ ĐỌC: client/src/pages/Kho/PhaChe.jsx (127 dòng, main fb36fcf): ô tick + − [số] + · "Có x · tối đa n · định mức · cần làm" một dòng xám ·
     tên gạch chân mở định lượng 1 phần · chân dính đáy "Thiếu: …" + "Xem phiếu & in" · món nồi (me_ra) nhập theo nồi. Dữ liệu GET /kho/pha-che
     (server/kho/duong.js) đã có: mon[].{san_pham_id, ten, nhom_id, dang_co, dinh_muc, can_lam, toi_da, co_cong_thuc, me_ra, me_ghi, mot_phan[]}, kho[].{khoa, ten, ton, don_vi, he_so_doi}.
     Cách pha từ HUONG-DAN-PHA-1: components/useCachPha.js + CachPha.jsx (NutCachPha / HopCachPha). -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu. Bố cục chép HÀNH VI từ demo (không chép mã demo; dữ liệu demo là giả).

## Nghiệm thu
- B1 **Ba nhóm** trong "Cho hôm nay" / "Cho ngày mai": (1) **Cần làm** — món có công thức, định mức > 0 và (cần làm > 0 hoặc đang nhập số > 0), xếp cần làm giảm dần;
  (2) **Đã đủ** — gập sẵn, mỗi dòng: tên · "có x/định mức" · nút "Vẫn làm thêm" (đặt số 1 → món lên nhóm 1) · nút Cách pha;
  (3) **Chưa làm được** — mở sẵn, mỗi dòng nêu lý do: "Chưa có công thức" (nút tới Kho › Món & công thức đúng món đó) / "Chưa đặt mức cần giữ" (nút tới tab Định mức). Hai nút này chỉ hiện cho `quanLy` (Kho/index.jsx: tab sp / dm chỉ vẽ khi quanLy); nhân viên chỉ thấy lý do.
  `PhaChe` nhận thêm prop mở tab (index.jsx truyền vào).
  Lọc nhóm (Tất cả / Nước ép / Trà …) giữ như hôm nay.
- B2 **Thẻ món** (lưới tự xuống dòng: máy tính nhiều cột, điện thoại 1 cột, nút ≥ 44 px): tên to + nhãn nhóm · "Cần làm **N** phần" chữ to (đủ thì "Đã đủ") ·
  thanh "Đang có x / Mức cần giữ y" · dòng kho: xanh "Kho đủ làm tối đa n phần" hoặc đỏ "Thiếu <tên nguyên liệu…> — kho chỉ đủ làm n phần" (tên nguyên liệu
  thiếu tính từ mot_phan × số đang nhập so với kho[].ton — chỉ để HIỆN) · − [số] + · nút "Công thức & cách pha". Món nồi: ô số là số NỒI, ghi "nồi" và "= k phần" như hôm nay.
- B3 **Bỏ ô tick**: số > 0 = có làm, 0 = không làm. Mở màn: tự điền số cần làm (món nồi làm tròn lên số nồi) như hôm nay. Gửi phiếu chỉ các món số > 0.
- B4 **Hộp "Công thức & cách pha"**: bảng nguyên liệu NHÂN theo số đang nhập trên thẻ (0 → hiện cho 1 phần; món nồi → theo số nồi × me_ra) kèm "kho có …",
  dòng thiếu tô đỏ · dưới là các bước cách pha (HUONG-DAN-PHA-1). Món chưa có cách pha: vẫn mở được bảng nguyên liệu, phần bước ghi "Chưa có cách pha — thêm ở Kho › Món & công thức".
  Dùng lại `useCachPha` / phần vẽ hộp sẵn có (thêm tham số có mặc định, không đổi lời gọi cũ ở Đơn App / khung chọn món).
- B5 **Sổ cách pha**: nút thứ ba cạnh "Cho hôm nay / Cho ngày mai" → lưới mọi món ĐANG BÁN có cách pha (kể cả món pha tại chỗ như Cà phê đen), ô tìm theo tên, bấm mở hộp B4 (1 phần).
  Không có chân dính đáy ở mục này.
- B6 **Chân dính đáy** giữ hành vi cũ: "k món · n phần" · "Thiếu: …" · nút "Xem phiếu & in" khoá khi thiếu / vượt / không món nào; ma_gui chống bấm đôi giữ nguyên.
  Máy chủ KHÔNG đổi (vẫn tự chặn 409 THIEU_NGUYEN_LIEU / KHONG_DU_TON).
- B7 Bài thử `cong_cu/thu_PHACHEGON1.js` ĐỎ trên gốc: phân nhóm (mỗi điều kiện vào/ra nhóm một ca, kể cả "Đã đủ" bấm "Vẫn làm thêm" → lên nhóm 1, định mức 0, chưa công thức);
  xếp cần làm giảm dần; tên nguyên liệu thiếu (ca ngay trên / ngay dưới tồn); nhân lượng theo số (cả món nồi); số 0 không gửi; tự điền khi mở; Sổ cách pha lọc theo tên.
  Đột biến cho từng vế. `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- B8 Thử tay (chủ quán, điện thoại + máy tính): (1) Kho › Pha chế → thấy nhóm "Cần làm" trên cùng, đổi số một món → hộp "Công thức & cách pha" nhân đúng.
  (2) Món chưa đặt mức nằm ở "Chưa làm được", bấm "Đặt mức →" mở tab Định mức. (3) Sổ cách pha → tìm "cà phê" → mở được cách pha.

## Phạm vi
- viec/PHA-CHE-GON-1/**
- client/src/pages/Kho/PhaChe.jsx
- client/src/pages/Kho/phaChe*.js
- client/src/pages/Kho/kho.css
- client/src/pages/Kho/index.jsx
- client/src/components/CachPha.jsx
- client/src/components/useCachPha.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~250 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG đổi máy chủ (server/**), công thức, cách tính cần làm / tối đa, trừ kho, phiếu xuất. Phép tính "thiếu gì" ở màn chỉ để HIỆN.
- KHÔNG đổi màn Bán hàng, Đơn App (chỉ được thêm tham số có mặc định ở CachPha.jsx / useCachPha.js).
- KHÔNG gộp, KHÔNG đụng main.

## Chat POS bàn 46 trả lời (05.12.2026 08:40) — không cần máy chạy lại
- Sổ cách pha KHÔNG cần cột "kho có" (hộp Công thức & cách pha đã có). Nút "Thêm công thức →" mở tab Món & công thức là đủ (tới đúng món: việc sau). Mất số khi đổi tab: giữ như cũ.
