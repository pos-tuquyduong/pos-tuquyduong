# HUY-LIEN-1 (đợt A) — kế hoạch

Code đã đọc lượt này: `client/src/components/HopHuyDon.jsx:27` (`du`), `:31` (`if (!du || dangGui) return;`), `:59–60` (ô ghi: chỉ `setGhiThem`),
`:67` (`disabled={!du || dangGui}`); bản mẫu `ban_mau_pos/ban_mau_pos.html:525` (`huyDuoc`), `:532–533` (ô `#ghi-them-huy`, `oninput` chỉ bật/tắt nút,
KHÔNG vẽ lại để giữ con trỏ), `:538` (`xacNhanHuyDon` gọi `huyDuoc()`); bài bản mẫu `ban_mau_pos/thu/thu_hd.js` (13 phép).

## Phần 1 — bản mẫu (làm TRƯỚC)
- **A (chọn):** hàm `goGhiHuy(v)` — ghi `S.ghiThemHuy`; nếu CHƯA chọn lý do và `v.trim()` ≠ rỗng → `S.lyDoHuy='khac'`, `ve()` rồi trả con trỏ về ô
  (focus + cuối chữ); ngược lại giữ như cũ (chỉ bật / tắt nút, không vẽ lại). Chữ gợi ý ba nhánh. `oninput="goGhiHuy(this.value)"`. ~4 dòng.
  `huyDuoc` không đổi (một vị từ cho nút + `xacNhanHuyDon`).
- B: luôn `ve()` mỗi lần gõ — đơn giản hơn 1 dòng nhưng mỗi phím vẽ lại cả màn, mất con trỏ trên máy thật. Loại.
- Bài `thu/thu_hd.js` +11 phép (gọi ĐÚNG chuỗi `oninput` đang vẽ ra, KHÔNG tự vẽ lại; phần tử giả mới sau mỗi lần vẽ): gợi ý · khoảng trắng ·
  gõ → Khác sáng · trả con trỏ · nút sáng · xoá chữ giữ Khác + nút mờ · đúng 1 ký tự · " x" con trỏ cuối chữ thật · thoát dấu " · đã chọn Bấm nhầm · lý do khi huỷ → 235.
  DAC_TA.md thêm 1 dòng dẫn `thu/thu_hd.js`.

## Phần 2 — HopHuyDon.jsx
- **A (chọn):** `onChange` → `{ const v = e.target.value; setGhiThem(v); if (!ma && v.trim()) setMa('khac'); }` + chữ gợi ý ba nhánh. `du` giữ
  nguyên — nút (`disabled={!du…}`) và gửi (`if (!du…) return`) cùng một vị từ (A2). ~3 dòng đổi.
- B: tính "lý do hiệu lực" `maHL = ma || (ghiThem.trim() ? 'khac' : null)` không lưu state — xoá chữ thì "Khác" mất → trái A1 ("vẫn giữ Khác"). Loại.

## Phần 3 — bài thử `cong_cu/thu_HUYLIEN1.js` (khung chạy màn thật — rút từ `thu_HANCHO1.js` khungManHinh; `ordersApi` giả ghi lại lệnh gửi)
Mỗi ca dựng hộp MỚI. Ánh xạ nghiệm thu:
| Ca | Nghiệm thu | Kiểm |
|---|---|---|
| H1 | A1 chữ gợi ý | chưa chọn → placeholder "Ghi lý do (gõ vào đây hoặc chọn ô trên)" |
| H2 | A1, A4 gõ khi chưa chọn | ô "Khác" sáng + nút Huỷ đơn bật + bấm → gửi `{ly_do_ma:'khac', ghi_them:'đang test'}` |
| H3 | A1, A4 đã chọn "Bấm nhầm" | gõ → "Bấm nhầm" vẫn sáng, "Khác" không; bấm → `ly_do_ma:'bam_nham'` kèm chữ |
| H4 | A1, A4 chỉ khoảng trắng | không ô nào sáng, nút mờ; gọi onClick → KHÔNG gửi |
| H5 | A1, A4 tự chọn rồi xoá chữ | "Khác" vẫn sáng, nút mờ; gọi onClick → KHÔNG gửi |
| H6 | A2 một vị từ | đếm tĩnh: đúng 1 `const du =`, nút `disabled={!du`, gửi `if (!du` (hành vi đã khoá ở H4/H5 — onClick gọi thẳng, không qua `disabled`) |
| H7 | K5 luồng cũ | bấm "Khác" trước rồi gõ → gửi `khac`; chọn "Pha nhầm món" không gõ → gửi `pha_nham`, `ghi_them:''` |
A3 → `bash ban_mau_pos/chay_thu.sh` (235 · 0 hỏng; đầu phiên 224). A5 → thử tay của chủ quán (ghi ở trang_thai). Máy chủ không đổi → `thu_HUY1.js` C1–C4 vẫn canh "khác phải có chữ".

## Đột biến (`viec/HUY-LIEN-1/dot_bien.py`, khuôn XOA-MON-1) — 21 đột biến, bảng đầy đủ ở trang_thai.md
- JSX (10): VS-CAT-TRANG-KHI-GO · BV-TU-CHON-KHAC · VS-TU-CHON-DE-LY-DO · VS-KHONG-CAT-TRANG · VS-XOA-CHU-BO-KHAC · VS-TU-CHON-SAI-MA · VS-NGUONG-2 ·
  VS-NUT-VI-TU-RIENG · VS-GUI-VI-TU-RIENG · BV-CHU-GOI-Y.
- Bản mẫu (11): VS-MAU-CON-TRO-CAT-TRANG · BV-MAU-TU-CHON · VS-MAU-DE-LY-DO · VS-MAU-KHONG-CAT-TRANG · VS-MAU-KHONG-VE-LAI · BV-MAU-NUT-TAT · VS-MAU-NGUONG-2 ·
  BV-MAU-CON-TRO · VS-MAU-LAY-O-TRUOC-VE · BV-MAU-THOAT-NGOAC · BV-MAU-GOI-Y.

## Đường song song (K4)
- Client dựng HopHuyDon ĐÚNG một chỗ `client/src/pages/Orders.jsx:842`, mở từ hai đường: nút chi tiết đơn (`:732`) và "Mở Huỷ đơn" ở hộp
  Xoá hẳn (`moHuyTuHopXoa` `:185`, DON-HOP-1) — cùng component, sửa một chỗ là đủ (agent soát kế hoạch chỉ ra; "thẻ đơn App" chỉ có ở bản mẫu).
- Giống chữ nhưng KHÔNG cùng khuôn (soát lần 1 chỉ ra): `Kho/PhatSinh.jsx` chọn sự cố ở bước 1 (`:56`), ô ghi chú chỉ hiện ở bước 4 (`:92`);
  `Kho/TheNguyenLieu.jsx` chọn sẵn `su_co: 'hong'` (`:160`, `:172`) — không có trạng thái "chưa chọn mà gõ".
- Bản mẫu: `khungHuyDon` dùng ở 2 chỗ (`:747` thẻ App, `:879` Lịch sử) — cùng hàm.
- Hộp "Huỷ bill" chưa thu (bản mẫu `:722–728`, không có ô ghi) và HopXinIn (lý do mặc định chọn sẵn) — không cùng khuôn, phiếu dặn không đổi.

## Luồng hợp lệ KHÔNG bị chặn (K5)
Chọn lý do có sẵn không gõ (H7) · chọn rồi gõ ghi thêm (H3) · bấm "Khác" trước rồi gõ (H7) · máy chủ nhận đúng thân cũ `{ly_do_ma, ghi_them}`.
Luồng MỚI mở ra (soát lần 1): tải danh sách lý do lỗi (`HopHuyDon.jsx:25`, `dsLyDo = []`) → gõ chữ vẫn chọn ngầm "khac", nút sáng, máy chủ
nhận ("khac" + chữ là thân hợp lệ, `thu_HUY1.js` C4). Trước bản vá hộp này không huỷ được; nay huỷ được với lý do tự ghi — chấp nhận, không thêm ca.

## Ngân sách
Code ~7 dòng (jsx 3–4, bản mẫu 4) · thử thật: `thu_HUYLIEN1.js` 208 dòng (`wc -l`) + `thu_hd.js` +~35 dòng (khung chạy màn ~70 dòng chép rút gọn
từ HAN-CHO-1 — không có module chung để gọi) — vượt ~120 của phiếu khoảng 120 dòng, chấp nhận vì bài phải dựng component THẬT (phiếu A4). Bài đăng ký ở `kiem_tra_truoc_khi_giao.js` để npm test chạy.
