# THONG-BAO-POS-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/THONG-BAO-POS-1 · cây sạch
- HEAD 65f5790 · FETCH_HEAD 65f5790 (bằng nhau — không kéo)
- git log --oneline -3:
  - 65f5790 PHIEU: THONG-BAO-POS-1 — thông báo đẩy về điện thoại chủ quán / nhân viên (kế hoạch ngắn rồi làm)
  - 8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
  - 0f5362e PHIEU: NHU-CAU-BANG-1 — chat bàn 49 ghép main 65ad9eaf, HEAD ĐÃ KIỂM e50e1ed5

## Câu hỏi
1. **Xin thêm `server/routes/backup.js` vào `## Phạm vi`** (2 dòng, không đổi hành vi bảng cũ). Phiếu đòi bảng MỚI (P1) ở bước nâng cấp
   `server/nang_cap/076_thong_bao_nv.js`; luật sao lưu của kho bắt MỌI bảng của `nang_cap/` phải có trong `BACKUP_TABLES` — phép
   `cong_cu/thu_SAOLUU2.js` D2c (dòng 87–111, chạy trong `npm test`) đỏ nếu thiếu. `backup.js` không nằm trong Phạm vi nên máy KHÔNG sửa.
   Hai dòng cần thêm (cùng khuôn `tb_thiet_bi` của THONG-BAO-1, `backup.js:187` và `:223`):
   - trong `BACKUP_TABLES`: `{ name: 'nv_tb_may', label: 'POS - Máy nhân viên nhận thông báo', key: 'id', boCot: ['dia_chi', 'p256dh', 'auth'] },`
     và `{ name: 'nv_tb_da_gui', label: 'POS - Tin đã báo nhân viên', key: 'su_kien' },`
   - trong danh sách KHÔNG khôi phục (cạnh `'tb_thiet_bi', 'tb_da_gui',`): `'nv_tb_may', 'nv_tb_da_gui',` (tệp không mang khoá máy → khôi phục là máy vô dụng;
     khôi phục tin đã báo làm lệch khoá chống trùng).
   Đề xuất: chủ quán thêm `- server/routes/backup.js` vào Phạm vi phiếu; máy chạy `/lam-viec THONG-BAO-POS-1 tiep` thêm đúng hai dòng này + ca thử.
   Mọi phần khác của phiếu máy đã làm trong phiên này (xem dưới); lúc dừng `npm test` chỉ đỏ ở MỘT bài `cong_cu/thu_SAOLUU2.js` — 7 ca, cùng một gốc
   (thiếu nv_tb_may / nv_tb_da_gui trong BACKUP_TABLES): ✗ D2c · ✗ D2f · ✗ D2g · ✗ D2h · ✗ D2a · ✗ D2b · ✗ D2d (sáu ca sau là phép tự-kiểm của D2c,
   chạy trên bản sao backup.js đang thiếu hai bảng nên không còn "thiếu ĐÚNG một bảng"). Thêm hai dòng trên thì cả 7 ca hết đỏ.
   **ĐÃ TRẢ LỜI 09.12: chủ quán ĐỒNG Ý** — phiếu 5f5bbdad thêm `server/routes/backup.js` vào Phạm vi; làm ở mục "Làm tiếp 09.12" cuối tệp.
   Nhãn đề xuất "POS - Máy nhân viên nhận thông báo" dài 34 ký tự > 31 (tên trang Excel bị cắt → khôi phục không nhận ra trang) → dùng nhãn ngắn.

## Tiến độ (08.12.2026)
- Bước 1: kho nông làm hỏng BH2 / SAOLUUDEM1 ("bad revision") → `git fetch -q --unshallow origin viec/THONG-BAO-POS-1` (chỉ tải thêm lịch sử).
- Bước 3–5: kế hoạch `ke_hoach.md` (phương án B: một lượt quét + móc `/api`), bài thử `cong_cu/thu_THONGBAOPOS1.js` (gốc 3/46 đỏ → HEAD 72/0),
  code ở các commit 4b723743 · 8fd7c6ea · 43c433b0 · ad02a871 · 752c0e64 · 40de8ea5.
- `cong_cu/thu_NDAPI1.js` A2 khoá ĐÚNG số dòng thêm vào `index.js` (28 → 31, móc mới thêm 3 dòng): bài sửa THƯỜNG (§6.7, §6.9) — bản gốc
  của bài đỏ trên code mới, bản mới đỏ trên gốc (bằng chứng ở `bang_chung_do.txt`).

## Đột biến (`viec/THONG-BAO-POS-1/dot_bien.py` — chép server/ + client/ ra thư mục tạm, chạy bài với --may-chu / --src) — BẢN HIỆN HÀNH (sau vòng sửa 4)
| Chỗ vá | Đột biến |
|---|---|
| `duLieu.gianh` — INSERT OR IGNORE + changes === 1 (một tin / sự kiện) | BV-GIANH |
| `duong.quetThat` — giành + xếp gửi TỪNG sự kiện (lệnh giành thứ k hỏng không làm mất sự kiện đã giành) | BV-GIANH-TUNG |
| `duong.quetThat` — mọi câu ĐỌC (sự kiện, tomTat người duyệt) TRƯỚC khi giành (lỗi mạng không mất tin) | BV-DOC-TRUOC-GIANH |
| `tinh.nhanDuoc` — Cần duyệt chỉ người có trong tomTat (không tới người xin) | BV-NGUOI-DUYET, VS-VAI-TRO-CHU |
| `tinh.kiemLoaiTin` / `loaiDuoc` — nhân viên không bật Cần duyệt, loại sắp có không bật | VS-NV-CAN-DUYET, BV-SAP-CO, BV-LOAI-VAI-TRO |
| `tinh.nhanDuoc` — chỉ loại máy đã bật | BV-LOAI-TIN |
| `duLieu.mayNhan` — chỉ tài khoản is_active = 1 | BV-NGUOI-KHOA |
| `duLieu.suKien` — phiếu kho chờ duyệt | BV-PHIEU-KHO |
| `donApp.SQL_DON_MOI` — đơn đã thu, chưa bấm Đang làm, chưa huỷ / hoàn | BV-DON-DANG-LAM, VS-DON-CHUA-TRA, BV-DON-HUY |
| `tinh.NV.CUA_SO_PHUT` = 15 + vế cửa sổ của từng nguồn (ca biên 14:30 / 15:30 cho yc / pk / app) | VS-CUA-SO-16, VS-CUA-SO-14, BV-CUA-SO-PK, BV-CUA-SO-APP |
| bước 076 — chỉ mục phiếu kho chờ / phiên đã thu (soi EXPLAIN trên ĐÚNG câu SQL_PHIEU_CHO / SQL_DON_MOI) | BV-CHI-MUC-PK, BV-CHI-MUC-APP, VS-CHI-MUC-SQL-APP |
| `tinh.noiDung` — số HĐ, đường chạm | VS-NOI-DUNG-MA, VS-URL-DUYET |
| `duong.guiSuKien` — gỡ máy 404/410, giữ máy lỗi khác, log không endpoint | BV-GO-MAY, VS-GO-MOI-LOI, VS-LOG-MAY |
| `duLieu.xoaMay` / `dsMay` / `ghiMay` — máy của chính mình | BV-CHU-XOA, BV-CHU-DS, BV-CHUYEN-CHU |
| `duong` — lời lỗi của POS (không mượn lời App KH) | VS-LOI-MUON-KH |
| `thietBi.docWebPush` — endpoint hợp lệ, một hàm chung | BV-KIEM-ENDPOINT, BV-DOC-WEBPUSH-CHUNG |
| `duong` POST /may — ten_may ≤ 40 | VS-TEN-MAY-41 |
| `duLieu.ghiMay` — tối đa 10 máy / người | VS-TOI-DA-11, BV-TOI-DA |
| `duong.quetSau` — chỉ lần ghi < 400 + nhịp GET tom-tat | BV-MOC-400, VS-MOC-GET, BV-NHIP-TOMTAT |
| `duong.quet` — khoảng giãn CHUNG 15 s, lượt bù cuối khoảng, quetLai khi đang quét, bộ hẹn trả lại sau lượt bù | BV-GIAN, VS-GIAN-CHI-TOMTAT, BV-HEN-BU, VS-GIAN-14, BV-QUETLAI, BV-HEN-RESET |
| `index.js` — móc đứng TRƯỚC route /api | BV-MOC-INDEX, VS-MOC-SAU-ROUTE |
| `sw.js` — push + notificationclick, chỉ mở url cùng gốc, tag, focus cửa sổ, navigate bị từ chối → mở cửa sổ mới | BV-SW-PUSH, VS-SW-GOC, VS-SW-TAG, BV-SW-FOCUS, BV-SW-NAV-LOI |
| `baoDienThoaiTinh.js` — hướng dẫn iPhone / iPad, loaiHien | BV-IPHONE-STANDALONE, VS-IPAD-CHAM, BV-LOAI-HIEN |
| `Layout.jsx` / `BaoDienThoai.jsx` — nút mở hộp, Tắt = xoá + unsubscribe | BV-HOP-LAYOUT, BV-TAT-UNSUB |
| `backup.js` — hai bảng trong BACKUP_TABLES (nv_tb_may bỏ cột endpoint / khoá, nhãn ≤ 31 ký tự) + cả hai trong BANG_KHONG_KHOI_PHUC (Câu hỏi 1) | BV-SAOLUU-BANG, BV-SAOLUU-BOCOT, VS-SAOLUU-NHAN-DAI, BV-SAOLUU-KHONG-KP, VS-SAOLUU-THIEU-TIN |

Tên đột biến (61): BV-SAOLUU-BANG BV-SAOLUU-BOCOT VS-SAOLUU-NHAN-DAI BV-SAOLUU-KHONG-KP VS-SAOLUU-THIEU-TIN BV-GIANH-TUNG BV-DOC-TRUOC-GIANH BV-QUETLAI BV-HEN-RESET BV-DON-HUY VS-CHI-MUC-SQL-APP BV-GIANH BV-NGUOI-DUYET VS-VAI-TRO-CHU VS-NV-CAN-DUYET
BV-LOAI-TIN BV-NGUOI-KHOA BV-PHIEU-KHO BV-DON-DANG-LAM VS-DON-CHUA-TRA VS-CUA-SO-16 VS-CUA-SO-14 BV-CUA-SO-PK BV-CUA-SO-APP BV-CHI-MUC-PK BV-CHI-MUC-APP
VS-NOI-DUNG-MA VS-URL-DUYET BV-GO-MAY VS-GO-MOI-LOI VS-LOG-MAY BV-CHU-XOA BV-CHU-DS BV-CHUYEN-CHU BV-KIEM-ENDPOINT VS-TEN-MAY-41 BV-SAP-CO VS-TOI-DA-11
BV-TOI-DA BV-LOAI-VAI-TRO BV-MOC-400 VS-MOC-GET BV-NHIP-TOMTAT BV-GIAN VS-GIAN-CHI-TOMTAT BV-HEN-BU VS-GIAN-14 BV-MOC-INDEX VS-MOC-SAU-ROUTE
BV-DOC-WEBPUSH-CHUNG BV-SW-PUSH VS-SW-GOC VS-SW-TAG BV-SW-FOCUS BV-SW-NAV-LOI VS-LOI-MUON-KH BV-IPHONE-STANDALONE VS-IPAD-CHAM BV-LOAI-HIEN BV-HOP-LAYOUT
BV-TAT-UNSUB

Kết quả hiện hành (làm tiếp 09.12, bài 49067594, code 6f209ea0, dot_bien 9bd8eb40): đối chứng 92/0 · **61/61 BẮT**.
Vòng sửa 4 (bài 6e3e4af3, code 255b5dbb): đối chứng 87/0 · 56/56 BẮT (máy đang chạy việc khác song song).
Vòng sửa 2 (bài 486d0f88, code 33554b27): đối chứng 86/0 · 55/55 BẮT — chạy hai lần: máy rảnh (54/55 + HỎNG neo
BV-CUA-SO-PK sau khi câu SQL thành hằng → sửa neo → BẮT 1/1) và lần đủ 55/55 khi máy ĐANG chạy `npm test -- --day-du` song song (soát vòng 2 lỗi 3).
Lịch sử: lượt 1 (bài 752c0e64) 39/40 — SỐNG VS-CUA-SO-14 (ca biên 14 phút đúng biên) → sửa bài 40de8ea5, VS-CUA-SO-21 đổi thành VS-CUA-SO-16 → 40/40.
Vòng sửa 1: 50/50 (BV-NHIP bỏ — thay bằng BV-NHIP-TOMTAT và nhóm khoảng giãn).

## Soát độc lập (/ra-soat) — vòng 1 (agent độc lập, chép nguyên văn)
**Kết quả: KHÔNG ĐẠT.** Code chính chạy đúng: đăng ký máy, gửi tin đúng người, không trùng tin, không lộ SĐT/tên/số tiền, chạm tin mở đúng màn. Có ba lý do chưa đạt:
- `npm test` còn đỏ: `thu_SAOLUU2.js` hỏng 7 ca, chứ không phải chỉ D2c như `trang_thai.md` ghi.
- Chưa có kết quả `/soat-bao-mat` và `cong.js chay`.
- Có một lỗ ở bài thử (K3) và một lo ngại về tải lên Turso (K5).

```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
 1. viec/THONG-BAO-POS-1/trang_thai.md (mục Câu hỏi: "npm test chỉ đỏ ở D2c") — sai số liệu. Mình chạy lại `node cong_cu/thu_SAOLUU2.js`
    → 33 đạt · 7 hỏng: D2c, D2f, D2g, D2h, D2a, D2b, D2d. Sáu ca sau đều do cùng gốc: thiếu nv_tb_may / nv_tb_da_gui trong BACKUP_TABLES.
    `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 216 · FAIL 1 · CẢNH BÁO 1. FAIL đúng là thu_SAOLUU2. Cảnh báo là packages.js:196,
    có từ trước, không thuộc nhánh này. Hồ sơ phải ghi đủ 7 ca. — K1

 2. K3 — cửa sổ 15 phút CHỈ được khoá cho yêu cầu Cần duyệt, chưa khoá cho phiếu kho và đơn App. Mình tự đột biến trên bản chép ở scratchpad, kho không đụng:
    (a) server/thong_bao_nv/duLieu.js:45 bỏ `AND tao_luc >= ?` → thu_THONGBAOPOS1 vẫn 72 đạt · 0 hỏng (SỐNG).
    (b) server/utils/donApp.js:612–613 đổi `p.luc_chot >= ?` thành `(p.luc_chot >= ? OR 1)` → 72/0 (SỐNG).
    Hậu quả nếu sau này có người phá: lần quét đầu sau khi triển khai sẽ báo dồn mọi phiếu kho đang chờ và mọi đơn App đã trả mà chưa bấm Đang làm.
    Kế hoạch (N17 "sự kiện cũ hơn cửa sổ → không báo") hứa theo đối tượng "sự kiện", nhưng bài chỉ phủ yc:. Cần thêm ca 15:30 / 14:30 cho pk: và app:,
    kèm đột biến BV-CUA-SO-PK / BV-CUA-SO-APP. — K3 / K4

 3. K5 / hiệu năng — server/thong_bao_nv/duong.js:104–107: lượt quét chạy sau MỌI lần ghi < 400 dưới /api, không có giãn tối thiểu.
    QUET_NHIP_MS (tinh.js:15) chỉ giãn nhánh GET tom-tat.
    Luồng hợp lệ dày nhất: trạm in gửi `POST /api/pos/in/may/nhan` mỗi nhịp (tram_in/tram_in.js:139 + :161 — nhipMs, mặc định 5 s, tối đa 15 s),
    luôn trả 200 (server/routes/in.js:60). Nghĩa là quét liên tục khoảng 17.000 lượt / ngày / trạm, ngay khi có một máy bật thông báo.
    Mỗi lượt gồm: mayNhan (JOIN pos_users) + 3 câu suKien + gianh.
    - duLieu.js:45 quét toàn bảng kho_phieu: không có chỉ mục trang_thai / tao_luc (grep CREATE INDEX trong nang_cap/), mà mỗi đơn bán tạo
      một phiếu PS (server/kho/banHang.js:116).
    - dsDonMoi (donApp.js:612) đọc mọi phiên `da_thu`: chỉ mục chỉ có (trang_thai, het_han), database.js:1015.
    Turso tính tiền theo số dòng đọc, và đã từng có lỗi "socket hang up" (BAO-1b). Mình CHƯA ĐO trên Turso thật.
    Cách gọn: một mốc giãn chung cho MỌI lượt quét (vd ≥ 3 s, giữ quetLai để quét bù cuối), hoặc bỏ qua /api/pos/in/may/*;
    thêm chỉ mục kho_phieu(trang_thai, tao_luc) vào bước 076. — K5 (luồng hợp lệ bị đè tải)

 4. K1 nhẹ — ke_hoach.md:
    - Ghi "N10 yêu cầu Cần duyệt mới (POST /viec/yeu-cau thật)", nhưng bài dựng thẳng trong CSDL (cong_cu/thu_THONGBAOPOS1.js:13, :138).
      Không ca nào đi qua route tạo thật + móc trong index.js thật; thứ tự móc chỉ soi tĩnh (N18).
    - Kế hoạch ghi `components/baoDienThoai.js`, file thật là baoDienThoaiTinh.js.
    - Mã ca lệch: N20 vừa là Layout vừa là móc quét, dist là N22.
    Mục "Luồng hợp lệ KHÔNG bị chặn: POST /viec/yeu-cau vẫn 200" chưa có ca nào.

NGHI NGỜ:
 - duong.js:81 truyền `dangMo: true` và bỏ qua `im` của tomTat. Tin đẩy vì vậy bỏ qua cài đặt "im lặng ngoài giờ" (viec/tinh.js:74) — đêm vẫn kêu.
   Có thể đúng ý (chủ quán vắng mặt) nhưng phiếu chưa chốt → nên hỏi chủ quán. Tham số `dangMo: true` là nhiễu.
 - Đăng xuất không gỡ máy: sau khi chủ quán đăng nhập trên máy người khác và bấm Bật, máy đó tiếp tục nhận tin Cần duyệt của chủ quán.
   Nội dung tin ít (không SĐT / tên / tiền) nên rủi ro thấp; nên ghi Phát hiện.
 - sw.js: `includeUncontrolled: true` + `cua.navigate(dich)`. WindowClient.navigate từ chối với cửa sổ chưa do SW điều khiển (vd sau khi tải lại cứng)
   → cửa sổ được đưa lên nhưng không chuyển màn. Hiếm gặp.
 - Lượt quét được gọi trong `finish` nên chạy trong bối cảnh AsyncLocalStorage `doDo` của yêu cầu vừa xong (database.js:1599).
   Câu kho của lượt quét có thể bị cộng vào dòng [CHAM] của yêu cầu đó → số đo sai lệch. Chưa đo.
 - Ghi thành công nhưng route trả ≥ 400 (vd datDon chốt ví xong rồi `UPDATE … xong = 1` lỗi mạng, donApp.js:413–416) → lần ghi đó không quét.
   Lần ghi sau hoặc nhịp tom-tat trong 15 phút sẽ vớt lại. Nếu POS đóng và không có lần ghi nào trong 15 phút thì mất tin.
 - duLieu.js:44 `het_han > ?` là thừa: tomTat (viec/duLieu.js:170) đã lọc. Đột biến bỏ vế này vẫn 72/0 nhưng hành vi giống hệt, nên không phải lỗi.

NGHIỆM THU:    13/18 mục có bằng chứng · mục thiếu: P5-npm test ĐẠT, P5-/soat-bao-mat, P5-cong.js chay, P5-/ra-soat (đang chạy — bản này), P6 thử tay (không thể có bằng chứng máy)
 P1a bảng mới chỉ THÊM, đủ cột — N1 (thu_THONGBAOPOS1:160–172) ✓
 P1b cửa authenticate, không đăng nhập → 401 — N8 (:236) ✓
 P1c chỉ thấy / xoá máy của mình — N4 (:201), N5 (:198) ✓
 P1d dùng lại hàm gửi + gỡ máy (guiMay / canGo / docWebPush chung) — N9 (:253–256), N16 (:384–385) ✓
 P2a nút Bật / Tắt, xin quyền, subscribe, unsubscribe — N20 tĩnh (:463–469) ✓ (hành vi thật = thử tay)
 P2b Cần duyệt chỉ hiện cho người duyệt; Việc được giao để sẵn — N2 (:179), N21 loaiHien (:457) ✓
 P2c máy dùng chung — cờ chưa có, kế hoạch nói bỏ qua (phiếu cho phép) ✓
 P2d iPhone hướng dẫn 3 bước — N21 (:450–454) ✓
 P3a Cần duyệt → đúng người theo ai_duyet, không người xin, nhân viên không — N10 (:270–273), N11 (:291), N12 (:301) ✓
 P3b đơn App mới → người bật loại này — N13 (:312, :318) ✓
 P3c chạm tin mở đúng màn — N19 (:433, :439) + N15 url; route có thật: App.jsx:89 và :98, Viec/index.jsx:26 (tab can-duyet), Orders/donGop.js:13 (loc app) ✓
 P3d một sự kiện một tin / máy khi đua — N14 (:339); mình chạy lại đột biến BV-GIANH → BẮT ✓
 P3e không SĐT / tên / số tiền — N15 (:323) ✓
 P4 sw.js push + notificationclick, giữ cache — N19 (:417–439), N22 dist/sw.js = public ✓
 P5a đỏ trên gốc — mình chạy lại: gốc 3 đạt · 46 hỏng, HEAD 72 · 0 ✓; đột biến 40/40 (hồ sơ; mình chạy lại BV-MOC-INDEX + BV-GIANH → 2/2 BẮT) ✓
 P5b npm test ĐẠT — ✗ (thu_SAOLUU2 7 ca đỏ, chờ Câu hỏi backup.js)
 P5c build + --day-du — dist khớp src ✓ (mình chạy: "✓ dist đã commit KHỚP với src hiện tại"); /ra-soat, /soat-bao-mat, cong.js chay — ✗ chưa ghi trong trang_thai.md
 P6 thử tay chủ quán — không có bằng chứng máy (mục thử tay)

CHƯA SOÁT ĐƯỢC:
 - Tải thật lên Turso (số dòng đọc mỗi lượt quét, độ trễ) — không có kho Turso ở đây.
 - Web Push thật trên Android / iOS: quyền, standalone, navigate.
 - Không chạy lại 38/40 đột biến còn lại, chỉ tin hồ sơ.
 - Chưa chạy `cong.js chay`.
 - Lúc mình chạy --day-du có một tiến trình kiem_tra khác chạy song song (của phiên chính?) — kết quả vẫn xanh trừ SAOLUU2.

Các mục soát còn lại — không thấy lỗi:
 - K4: mọi chỗ ghi 'da_thu' chỉ có server/utils/giuCho.js:181. chotPhien có 4 chỗ gọi, đều là POST dưới /api
   (thanh-toan.js:112, :140, :248, donApp.js:413); ba webhook gắn dưới /api (index.js:150, :151, :155).
   Chỗ tạo phiếu kho chờ duyệt: kho/duLieu.js:157, :178.
   Chỗ tạo yêu cầu chờ: viec/duLieu.js:64 (dòng :126 là 'duyet', không phải chờ).
   Không có setInterval / tác vụ nền nào trong server/ (grep chỉ ra database.js / thongBao.js).
 - Máy khách cũ vẫn đăng ký được: docMay giữ nguyên hành vi (thietBi.js `w && {...}`). thu_THONGBAO1 138/0, thu_HOPDONG_KH 187/0.
 - Đường tiền: không có trường tiền mới; nội dung tin chỉ chứa số HĐ.
 - P1: dist khớp src.

BÀI HỌC:
 - KHOÁ: phép "cửa sổ thời gian" phải có ca biên cho TỪNG nguồn sự kiện (yc / pk / app), kèm đột biến bỏ vế cửa sổ của từng nguồn.
   K4 áp cho bài thử: lời hứa theo đối tượng thì phép theo đối tượng.
 - NGUYÊN TẮC (K5): móc chạy theo "mọi lần ghi" phải liệt kê các lần ghi ĐỊNH KỲ đang có — trạm in nhịp 5 s, màn khách, Ahamove — và đặt mốc giãn
   chung, đừng chỉ giãn một nhánh.
 - NGUYÊN TẮC (K1): khi báo "npm test chỉ đỏ ở X", chép đủ mọi dòng ✗ của bài, không gọi theo tên ca đầu tiên.
 - Đơn giản:
   · tinh.js:31 `truPhut` chép lại helpers.js:140 `truGiay` → dùng truGiay(NV.CUA_SO_PHUT * 60).
   · duong.js:49 mượn mã lỗi App KH (routes/kh/loi.js:21) nên thông báo của KHONG_TIM_THAY là "Không có chức năng này" cho máy không tìm thấy
     — dùng `{ error, code }` riêng của POS.
   · index.js:64–66: chú thích ND-API-1 nay nằm cách xa dòng code của nó → đặt hai dòng mới lên trên chú thích đó.
```

## Vòng sửa 1 (theo soát vòng 1)
- Lỗi 1 (K1 — hồ sơ ghi "chỉ D2c"): Câu hỏi 1 sửa, chép đủ 7 ca ✗ của thu_SAOLUU2.
- Lỗi 2 (K3/K4 — cửa sổ chỉ khoá cho yc:): ca N17b (phiếu kho + đơn App, 15:30 ngoài / 14:30 trong) + đột biến BV-CUA-SO-PK, BV-CUA-SO-APP (đều BẮT).
- Lỗi 3 (K5 — quét sau MỌI lần ghi, trạm in nhịp 5 s): `duong.quet()` giữ hai lượt cách nhau ≥ `NV.QUET_NHIP_MS` (15 s) DÙ AI GỌI; gọi giữa khoảng →
  hẹn MỘT lượt bù cuối khoảng (`setTimeout(...).unref()`); `quetSau` bỏ phép nhịp riêng của tom-tat. Chỉ mục: `idx_kho_phieu_cho` kho_phieu(trang_thai,
  tao_luc) ở bước 076; `idx_phien_chot` pos_phien_thanh_toan(trang_thai, luc_chot) ở `database.js` cạnh `idx_phien_giu` (lần đầu đặt ở 076 làm đỏ
  thu_KHAPI3 C4b / thu_KHO2a E6b — kho trần chưa có bảng pos_phien_thanh_toan, bảng đó do database.js tạo; dời về đúng chỗ tạo bảng, fd8b8674).
  Ca: N20 khoảng giãn mặc định = 15 000 · N20 dày trong khoảng giãn → 1 lượt · N20 lượt bù đúng 1 · N1 EXPLAIN QUERY PLAN ×2.
  Đột biến: BV-GIAN, VS-GIAN-CHI-TOMTAT, BV-HEN-BU, VS-GIAN-14, BV-NHIP-TOMTAT (thay BV-NHIP), BV-CHI-MUC-PK, BV-CHI-MUC-APP.
  Số lượt / ngày sau sửa: tối đa 86 400 / 15 = 5 760 lượt (trước: theo nhịp trạm in 5 s ≈ 17 280 / trạm), mỗi lượt đọc qua chỉ mục. CHƯA ĐO trên Turso.
- Lỗi 4 (K1 — ke_hoach): sửa tên `baoDienThoaiTinh.js`, ghi rõ N10 dựng trong CSDL; thêm ca N20 POST `/api/pos/viec/yeu-cau` THẬT (route Việc
  thật gắn sau móc trong bài) → 200 + tin; ghi mã ca N20 / N20b / N22.
- Nghi ngờ đã xử lý: `dangMo: true` bỏ (nhiễu); sw.js `navigate` bị từ chối → `openWindow` (ca N19, đột biến BV-SW-NAV-LOI). Đơn giản: `truPhut` bỏ,
  dùng `helpers.truGiay`; lời lỗi của cửa là lời POS riêng (`SAI` / `KHONG_CO` trong duong.js — không mượn `bao` của App KH; ca N4, đột biến VS-LOI-MUON-KH);
  `index.js` hai dòng móc dời lên TRÊN chú thích ND-API-1 (chú thích về sát dòng của nó; thu_NDAPI1 vẫn 90/0, vẫn thêm 31).
- Bài thử ổn định: N16 đọc nhật ký sớm dưới tải (`npm test` chạy song song) → null (K3 thất thường, lỗi của bài) → chờ `so_may` có số (5aa4c203).
- Kết quả: bài gốc 3/50 · HEAD 82/0 ×3 · đột biến **50/50 BẮT** (đối chứng 82/0) · `npm test -- --day-du`: PASS 216 · FAIL 1 (thu_SAOLUU2 — Câu hỏi 1) ·
  CẢNH BÁO 1 (packages.js:196, có từ trước, ngoài việc này) · dist khớp src.

## Phát hiện (không sửa — ngoài mục tiêu / chờ chủ quán)
- Tin đẩy KHÔNG theo cài đặt "im lặng ngoài giờ" của Việc (viec/tinh.js `imLang` — chỉ cho tiếng chuông trong máy đang mở). Phiếu chưa nói; tin đẩy do
  từng người tự bật trên máy mình và điện thoại có chế độ Không làm phiền. Đề xuất: giữ như hiện tại; muốn im ban đêm thì làm phiếu sau (gửi `silent`).
- Đăng xuất không gỡ máy: chủ quán đăng nhập trên máy người khác và bấm Bật thì máy đó nhận tin Cần duyệt của chủ quán tới khi bấm Tắt / người khác đăng
  nhập rồi Bật (máy chuyển chủ). Tin không có SĐT / tên / tiền. Đề xuất: phiếu sau gỡ máy khi bấm Đăng xuất (Layout — cần thêm một lời gọi).
- Lượt quét chạy trong bối cảnh đo `doDo` (database.js) của yêu cầu vừa xong: câu kho của lượt quét có thể cộng vào dòng [CHAM] của yêu cầu đó. Chỉ
  ảnh hưởng số đo, không hành vi. CHƯA ĐO.
- Lần ghi thành công mà route trả ≥ 400 (vd lỗi mạng sau khi chốt) không gọi quét; lần ghi sau hoặc nhịp tom-tat trong 15 phút vớt lại. POS đóng và
  không có lần ghi nào trong 15 phút → mất tin đó.

## Soát độc lập (/ra-soat) — vòng 2 (agent độc lập, chép nguyên văn)
Tóm tắt: Vòng sửa 1 đã sửa đúng cả bốn lỗi của vòng 1. Mình chạy lại được: bài thử mới đỏ 6 ca trên code trước khi sửa, xanh 82/0 trên HEAD (4 lần, có lần máy đang chạy việc nặng), 9/9 đột biến mới bị bắt. Khoảng giãn `quet()` mình rà chưa thấy lượt nào bị lỡ vĩnh viễn hay vòng hẹn vô hạn. Nhưng mình tìm ra một lỗ làm MẤT tin thật trong `quetThat`, và ba chỗ bài thử chưa khoá được (có đột biến sống). Thêm một lỗi đặt sai chỗ: chỉ mục để trong `database.js`, trái luật "đổi cấu trúc = bước nang_cap". Tất cả đều NHẸ, không đụng tiền và không lộ thông tin. Nhưng vẫn phải sửa ở vòng 3.

```
KHÔNG ĐẠT  (chỉ lỗi NHẸ — không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm)

LỖI TÌM ĐƯỢC:
 1. server/thong_bao_nv/duong.js:79 rồi :82–86 — NHẸ — K7/K4. Lượt quét GIÀNH sự kiện trước (gianh ghi nv_tb_da_gui, duLieu.js:60),
    rồi mới gọi viec.tomTat cho từng người duyệt (duong.js:84, đọc kho).
    Nếu tomTat ném (Turso quá hạn / "socket hang up" — KHUON_LOI K7, KHO-CHAM-1 có AbortSignal.timeout ở database.js:1621)
    thì cả lượt rơi vào catch (duong.js:103). Mọi sự kiện vừa giành trong lượt đó, kể cả đơn App, KHÔNG BAO GIỜ được gửi:
    các lượt sau bỏ qua vì su_kien đã có (duLieu.js:57, :60).
    Đây chính là "lượt bị lỡ vĩnh viễn". Lỗi có từ vòng 1, soát vòng 1 không bắt.
    Cách gọn: tính `tt` (tomTat) TRƯỚC gianh — chỉ khi danh sách sự kiện ĐỌC được có can_duyet. Hoặc lỗi thì xoá các dòng vừa giành.
    Cần ca: tomTat ném một lần → lượt sau vẫn gửi đúng 1 tin.
 2. cong_cu/thu_THONGBAOPOS1.js (N20, :401–419) — NHẸ — K3. Bài chỉ thử MỘT lượt bù. Hai nhánh giữ "không lỡ" của quet() chưa bị khoá.
    Mình đột biến trên bản chép (kho không đụng), cả hai SỐNG (82/0):
    - R-QUETLAI-BO: duong.js:105 bỏ `if (quetLai) { …quet(); }`. Lần ghi tới lúc đang quét → không hẹn lượt bù → sự kiện chờ lần ghi sau,
      POS đóng thì mất.
    - R-HEN-KHONG-RESET: duong.js:99 bỏ `hen = null`. Sau lượt bù đầu tiên, không bao giờ hẹn bù nữa.
    Cần ca "đang quét thì có ghi → đúng 1 lượt bù" và ca "lượt bù thứ HAI vẫn chạy". Thêm đột biến tương ứng vào dot_bien.py.
 3. cong_cu/thu_THONGBAOPOS1.js:430–431 (N16 "500 → GIỮ máy") — NHẸ — K3 thất thường, K4 trong cùng ca.
    Ca này kiểm m500 ngay khi 410/404 đã gỡ. Lúc đó guiSuKien có thể CHƯA xử lý kết quả của m500 (máy cuối, sau choLuot).
    Mình chạy đủ 50 đột biến khi máy đang chạy --day-du: 49/50, SỐNG VS-GO-MOI-LOI. Chạy riêng thì BẮT.
    Hồ sơ ghi "50/50 BẮT" chỉ đúng khi máy rảnh.
    Sửa: dời khối chờ nhật ký (`so_may !== null`, :432–433 — chính bản sửa 5aa4c203) lên TRƯỚC phép GIỮ máy.
 4. cong_cu/thu_THONGBAOPOS1.js:174–180 (N1 EXPLAIN) — NHẸ — K3 "trọng tài chép công thức".
    Phép soi kế hoạch chạy trên câu SQL CHÉP TAY, không phải câu thật của utils/donApp.dsDonMoi (donApp.js:612–613) / duLieu.suKien.
    Đột biến R-DSDONMOI-PHA-CHI-MUC (đổi câu thật thành `p.luc_chot || '' >= ?`, chỉ mục vô dụng) → bài vẫn 82/0, SỐNG.
    Sửa: xuất câu SQL thành hằng, hoặc EXPLAIN đúng câu hàm dùng.
 5. server/database.js:1016–1017 (idx_phien_chot) — NHẸ — K6.
    LUAT_XAY_APP §3 và QUYET_DINH_CHU_QUAN.md:473 (28.10): từ KHO-1, mọi đổi cấu trúc là một bước nang_cap đánh số.
    git log -G"CREATE (INDEX|TABLE)" -- server/database.js: từ KHO-1 (2e9f9acb, 28.10) tới nay chỉ có fd8b8674 của nhánh này.
    Lý do "kho trần không có bảng" đã có khuôn sẵn: guard sqlite_master (nang_cap/003:9, 005:7, 013:19–20, 017:53).
    Production chạy createTables TRƯỚC chayNangCap (database.js:55, :58), nên 076 có guard vẫn tạo được chỉ mục.
    Sửa: đưa chỉ mục về 076 kèm `if (await coBang('pos_phien_thanh_toan'))`.
    Mình đã chạy thu_KHAPI3 67/0 và thu_KHO2a 86/0 trên HEAD — cần chạy lại sau khi dời.
 6. Hồ sơ / chú thích lệch — NHẸ — K1/K4 (dời bước mà không grep tài liệu):
    - viec/THONG-BAO-POS-1/ke_hoach.md:57 ghi "Bước 076 thêm chỉ mục kho_phieu(…) + pos_phien_thanh_toan(…)". Chỉ mục sau nằm ở database.js
      (commit b48bf4ed sửa ke_hoach TRƯỚC fd8b8674).
    - trang_thai.md:49 (bảng Đột biến) còn tên BV-NHIP (không còn trong dot_bien.py), không có 10 tên mới. Dòng :62 "Tổng: 40/40" để như kết quả hiện hành.
    - duong.js:94 "Đang quét → MỘT lượt nữa ngay sau": sai từ khi có khoảng giãn. Lượt sau rơi vào nhánh hẹn, chạy ở CUỐI khoảng (≤ 15 s).
 7. server/utils/donApp.js:612–613 — NHẸ — K3. Vế `${DON_CON}` (đơn huỷ / hoàn không báo) không ca nào khoá.
    Đột biến R-DON-HUY (bỏ vế) → 82/0, SỐNG.
 8. server/utils/thongBao.js:50 — NHẸ. Việc của tin NHÂN VIÊN lỗi trong hàng đợi chung vẫn ghi log "Thông báo khách: lỗi gửi".
    Nhãn log sai đối tượng; nên đổi thành nhãn chung.

NGHI NGỜ:
 - duong.js:97, :102 dùng Date.now() (đồng hồ treo tường). Đồng hồ máy lùi (NTP) thì `con` lớn → các lượt quét bị hoãn tới khi đồng hồ đuổi kịp.
   Dùng performance.now() thì miễn. Chưa đo.
 - Lượt bù nằm trong bộ nhớ (setTimeout). Render khởi động lại / triển khai trong ≤ 15 s đó → mất lượt bù.
   Sự kiện chỉ còn được vớt nếu có lần ghi / nhịp tom-tat trong cửa sổ 15 phút.
   Cùng họ với Phát hiện "trả ≥ 400 / khách bỏ kết nối không finish" — nên gộp một dòng Phát hiện.
   Render ngủ khi idle KHÔNG gây mất: khoảng giãn 15 s, còn ngủ sau 15 phút không có yêu cầu; mọi sự kiện đều tới từ yêu cầu HTTP.
 - N20 (:406–415) ăn thời gian: khoảng giãn 1500 ms, trừ 400 ms ngủ, còn ~1,1 s cho 1 INSERT + 6 yêu cầu.
   Mình chạy 4 lần (2 lần khi --day-du + 3 luồng đột biến chạy song song): đều xanh. Máy CI chậm hơn có thể đỏ oan.
 - N4 (:213) dò `/máy/i` trong lời do chính mình viết (CHECKLIST E12). Lời "Lỗi máy chủ, thử lại sau" (routes/kh/loi.js:84) cũng khớp.
   Đã có kiểm 404 + code nên chưa thành lỗ.
 - Không thấy vòng hẹn vô hạn: hen chỉ đặt khi !hen; nhánh quetLai đi qua phép khoảng giãn; timer bắn sớm 1 ms thì chỉ hẹn lại 1 ms.
 - Bước 076 trên production: CREATE INDEX IF NOT EXISTS trên kho_phieu (bảng của 001) trong giao dịch — an toàn, chạy lại không đổi gì.
   Chưa đo thời gian trên Turso với số phiếu thật.

NGHIỆM THU:    16/21 mục có bằng chứng · mục thiếu: P5-npm test ĐẠT, P5-/ra-soat (vòng này KHÔNG ĐẠT), P5-/soat-bao-mat (chưa chạy),
               P5-cong.js chay (chưa chạy), P6 thử tay
 P1a bảng chỉ THÊM (076) — N1 ✓ · P1b authenticate / 401 — N8 ✓ · P1c chỉ thấy / xoá máy mình — N4, N5 ✓
 P1d dùng lại guiMay / canGo / docWebPush — N9, N16 (thongBao.js:97–105, thietBi.js:30–37) ✓
 P2a Bật / Tắt, xin quyền, subscribe / unsubscribe — N20b tĩnh ✓ (hành vi thật = thử tay)
 P2b Cần duyệt chỉ cho người duyệt, Việc giao để sẵn — N2, N21 ✓ · P2c máy dùng chung: cờ chưa có, kế hoạch nói bỏ qua ✓
 P2d iPhone 3 bước — N21 ✓
 P3a đúng ai_duyet, không người xin, nhân viên không — N10, N11, N12, N20 route thật ✓ · P3b đơn App → người bật — N13 ✓
 P3c chạm tin mở đúng màn — N19 (+ ca navigate bị từ chối), N15 ✓ · P3d một sự kiện một tin — N14, BV-GIANH BẮT ✓
 P3e không SĐT / tên / tiền — N15 ✓ · P4 sw push + notificationclick, giữ cache, dist = public — N19, N22 ✓
 P5a đỏ trên gốc + đột biến — mình chạy lại: gốc 3/50 · trước vòng sửa 76/6 (đúng 6 ca bang_chung_do.txt ghi) · HEAD 82/0 ·
     đủ 50 đột biến: 49/50 dưới tải (VS-GO-MOI-LOI SỐNG, xem lỗi 3) ✓ có điều kiện
 P5c build + --day-du — mình chạy --day-du: PASS 216 · FAIL 1 · CẢNH BÁO 1. FAIL = thu_SAOLUU2: mình chạy riêng → 33/7, đủ 7 ca như
     Câu hỏi 1. client/src không đổi từ commit build 43c433b0; dist/sw.js = public/sw.js ✓
 P5b npm test ĐẠT — ✗ (thu_SAOLUU2 7 ca, backup.js NGOÀI Phạm vi — Câu hỏi 1, không tính lỗi vòng này)
 P5d /ra-soat ✗ (bản này) · P5e /soat-bao-mat ✗ chưa có · P5f cong.js chay ✗ chưa có · P6 thử tay chủ quán (không có bằng chứng máy)

Các mục soát còn lại — không thấy lỗi:
 - K3 / mục (a): cả 4 lỗi vòng 1 đã sửa đúng. Mình chạy lại BV-CUA-SO-PK, BV-CUA-SO-APP, BV-CHI-MUC-PK, BV-CHI-MUC-APP, BV-GIAN,
   VS-GIAN-CHI-TOMTAT, BV-HEN-BU, BV-SW-NAV-LOI, VS-LOI-MUON-KH → 9/9 BẮT.
 - K4: kho_phieu chỉ vào 'cho_duyet' lúc INSERT (kho/duLieu.js:158, :178) — không có đường chuyển trạng thái sang chờ, nên cửa sổ theo tao_luc đúng.
   pos_yeu_cau chỉ tạo ở viec/duLieu.js:64, xin_luc = luc.
 - K5: thu_THONGBAO1 138/0, thu_HOPDONG_KH 187/0, thu_KHAPI3 67/0, thu_KHO2a 86/0. Ca N20 route Việc thật → 200 + tin.
   Lượt quét chạy sau 'finish', không chặn câu trả lời.
 - Đường tiền: không có trường tiền mới. Tin chỉ có số HĐ / tên loại (tinh.js:35–38). Log không có endpoint (N16).
 - Bỏ `dangMo` an toàn: dangMo chỉ ảnh hưởng `im` (viec/duLieu.js:166), không ảnh hưởng cho_ids / phieu_ids.

Đơn giản:
 - database.js:1016 → 076 kèm guard (lỗi 5).
 - Đổi thứ tự trong quetThat (lỗi 1) làm code an toàn hơn mà không thêm dòng.
 - Ngân sách: code thêm ~479 dòng (phiếu ~350), thử 539 (phiếu ~450). Vượt chủ yếu do chú thích dài; chưa thấy phần thừa về logic.

CHƯA SOÁT ĐƯỢC:
 - Tải và độ trễ thật trên Turso (số dòng đọc mỗi lượt quét, thời gian tạo chỉ mục 076 trên dữ liệu thật).
 - Web Push thật trên Android / iPhone (quyền, standalone, navigate, openWindow).
 - Không xem được dòng "dist KHỚP src" trong lần --day-du của mình (đầu ra bị cắt). Suy ra từ: FAIL 1 = SAOLUU2 và client/src không đổi
   từ commit build.
 - Có một tiến trình kiem_tra khác (của phiên chính?) chạy song song lúc mình chạy.
 - Lỗi 1 kết luận từ đọc code (duong.js:79–86, duLieu.js:57–60), chưa dựng ca chạy thật.

BÀI HỌC:
 - KHOÁ: mỗi nhánh "không lỡ" của một bộ điều phối (đang quét → quét lại; hẹn → reset hẹn; lượt bù thứ 2) phải có đột biến riêng làm bài ĐỎ.
   Thử một lượt bù không khoá vòng đời của bộ hẹn (K3).
 - KHOÁ: ca "GIỮ X" trong luồng bất đồng bộ phải chờ dấu HOÀN TẤT của cả lô (nhật ký ghi xong) rồi mới kiểm.
   Kiểm sự vắng mặt quá sớm là xanh oan (VS-GO-MOI-LOI sống dưới tải). Bộ đột biến nên chạy thêm một lần khi máy đang tải.
 - NGUYÊN TẮC (K7): "giành rồi mới gửi" thì mọi bước đọc có thể hỏng phải nằm TRƯỚC lúc giành, hoặc hỏng thì trả lại.
   Không thì một lỗi mạng làm mất sự kiện vĩnh viễn.
 - NGUYÊN TẮC (K3): phép soi kế hoạch / chỉ mục phải chạy trên ĐÚNG câu SQL của hàm, không chép tay.
 - NGUYÊN TẮC (K6): gặp "kho trần thiếu bảng" thì dùng guard sqlite_master trong bước nang_cap (khuôn 003 / 013 / 017).
   Không lùi về createTables của database.js.
```

## Vòng sửa 2 (theo soát vòng 2 — mọi lỗi NHẸ)
- Lỗi 1 (K7 — giành rồi mới đọc người duyệt → lỗi mạng mất tin vĩnh viễn): `duLieu.gianh` tách thành `chuaGui` (chỉ đọc) + `gianh` (chỉ INSERT OR
  IGNORE); `duong.quetThat` đọc sự kiện → lọc chưa gửi → đọc tomTat người duyệt → RỒI mới giành. Ca N14b (tomTat ném một lần → lượt sau đúng 1 tin;
  ĐỎ "0 rồi 0" trên code trước vòng 2), đột biến BV-DOC-TRUOC-GIANH.
- Lỗi 2 (K3 — quetLai / reset bộ hẹn không khoá): ca N20 "lần ghi tới lúc ĐANG quét → đúng MỘT lượt nữa" (suKien chậm 400 ms) + "lượt bù THỨ HAI";
  đột biến BV-QUETLAI, BV-HEN-RESET (BẮT).
- Lỗi 3 (K3 thất thường — N16 GIỮ máy kiểm sớm): chờ nhật ký `so_may` có số (dấu HOÀN TẤT cả lô) TRƯỚC ca GIỮ; bộ đột biến chạy lại khi máy đang
  chạy `--day-du`: 55/55.
- Lỗi 4 (K3 — EXPLAIN trên SQL chép tay): `duLieu.SQL_PHIEU_CHO` (+ `SQL_YEU_CAU`) và `donApp.SQL_DON_MOI` thành hằng xuất ra; N1 soi đúng hằng đó;
  đột biến VS-CHI-MUC-SQL-APP (đổi câu thật cho chỉ mục vô dụng → BẮT).
- Lỗi 5 (K6 — chỉ mục ở database.js): `idx_phien_chot` về bước 076 kèm guard sqlite_master (khuôn bước 003); `database.js` trở lại nguyên như gốc
  (git diff 65f57903^ HEAD -- server/database.js rỗng). thu_KHAPI3 67/0 · thu_KHO2a 86/0.
- Lỗi 6 (K1/K4 hồ sơ): ke_hoach ghi guard; bảng đột biến trong trang_thai viết lại theo bản hiện hành (55 tên, bỏ BV-NHIP); chú thích `duong.quet`
  sửa ("nhớ MỘT lượt nữa sau khi xong … cuối khoảng ≤ QUET_NHIP_MS").
- Lỗi 7 (K3 — vế DON_CON): ca N13 đơn huỷ / hoàn → không báo; đột biến BV-DON-HUY.
- Lỗi 8 (nhãn log): `thongBao.js` hàng đợi chung ghi "Thông báo (hàng đợi chung khách + nhân viên): lỗi gửi" (grep cong_cu: không bài nào khoá chữ cũ).
- Nghi ngờ đồng hồ: khoảng giãn theo `performance.now()` (đồng hồ đơn điệu), `lanQuet` khởi đầu `-Infinity` (lượt đầu sau khởi động chạy ngay).
  Nghi ngờ N20 ăn thời gian: khoảng giãn thử 1500 → 2500 ms. Nghi ngờ N4: dò "không tìm thấy máy" thay vì "máy".
- Kết quả: bài gốc 3/51 · code trước vòng 2: 83/3 · HEAD 86/0 · đột biến 55/55 (cả khi máy tải).

## Phát hiện (bổ sung vòng 2)
- Lượt bù nằm trong bộ nhớ (setTimeout): Render khởi động lại / triển khai trong ≤ 15 s đó → mất lượt bù; sự kiện còn được vớt nếu có lần ghi / nhịp
  tom-tat trong cửa sổ 15 phút. Cùng họ với "lần ghi trả ≥ 400 / khách bỏ kết nối trước finish" ở trên — một rủi ro: POS đóng hẳn + không lần ghi nào
  trong 15 phút sau sự kiện → tin đó không gửi. Render ngủ khi idle KHÔNG gây mất (mọi sự kiện tới từ một yêu cầu HTTP, khoảng giãn 15 s ≪ 15 phút ngủ).

## Soát độc lập (/ra-soat) — vòng 3 (agent độc lập, chép nguyên văn)
Tóm tắt dễ hiểu: Vòng sửa 2 đã sửa đúng cả 8 lỗi của vòng 2. Mình tự chạy lại bài thử: bản gốc 3 đạt · 51 hỏng, bản trước vòng sửa 2 là 83 đạt · 3 hỏng, HEAD 86 đạt · 0 hỏng. Đủ 55 đột biến đều BẮT, kể cả lúc máy đang chạy `--day-du` song song. Còn sót **một lỗi NHẸ** cùng họ với lỗi 1 vòng 2: lượt quét giành MỘT LÔ sự kiện rồi mới xếp gửi. Nếu kho rớt mạng ở giữa lô, các sự kiện đã giành trước đó mất tin vĩnh viễn. Lỗi không đụng tiền và không lộ thông tin, nên theo §6.5 chat làm vòng sửa 4.

```
KHÔNG ĐẠT  (chỉ lỗi NHẸ — không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm)

LỖI TÌM ĐƯỢC:
 1. server/thong_bao_nv/duong.js:89–93 + server/thong_bao_nv/duLieu.js:66–71 — K4 (vá nửa vời lỗi 1 vòng 2) + K1 (chú thích) — NHẸ
    Cách chạy: `gianh` chạy MỘT vòng INSERT OR IGNORE cho cả lô `chua`. Mỗi lệnh `run` tự ghi luôn, không nằm trong giao dịch.
    Chỉ khi cả vòng xong, `quetThat` mới `xep` gửi (duong.js:90–93).
    Hỏng ở đâu: lô có ≥ 2 sự kiện (vd một yêu cầu Cần duyệt + một đơn App trong cùng 15 giây). INSERT thứ 1 ghi xong, INSERT thứ 2 ném
    (Turso "socket hang up" — K7, BAO-1b). Lúc đó `gianh` ném, cả lượt rơi vào catch (duong.js:107). Sự kiện 1 đã có dòng nv_tb_da_gui mà
    chưa xếp gửi. Lượt sau `chuaGui` (duLieu.js:59–63) loại nó ra → không bao giờ báo. Đúng dạng "giành rồi hỏng thì mất" mà vòng 2 vừa
    vá cho tomTat, nay còn ở chính vòng giành.
    Chú thích duong.js:74 "lỗi mạng giữa chừng → chưa giành gì, lượt sau làm lại" vì vậy SAI với lỗi rơi vào INSERT thứ k ≥ 2.
    Chưa có ca, chưa có đột biến.
    Cách gọn (không thêm dòng): giành-rồi-xếp TỪNG sự kiện: `for (const s of chua) if (await gianh1(s)) xep(...)`. Hoặc để gianh trả phần
    đã giành khi ném. Cần ca: "INSERT thứ 2 lỗi một lần → sau hai lượt máy chủ quán đủ 2 tin", kèm đột biến đưa lại vòng giành cả lô.
    Còn một ca không tránh được: INSERT đã ghi nhưng mất câu trả lời. Đó là giới hạn "nhiều nhất một lần" → ghi một dòng Phát hiện.
    Căn cứ: đọc code, đường đi tất định. Mình dựng ca chạy thật trong thư mục nháp (bọc dl.gianh: ghi phần tử đầu rồi ném) nhưng người gác
    chặn chạy tệp nháp vì trong tệp có chữ SECRET (JWT thử). Nên lỗi này CHƯA CHẠY, chỉ suy từ code.

NGHI NGỜ:
 - `lanQuet = -Infinity` (duong.js:96) chưa có ca khoá. Ca thường đặt QUET_NHIP_MS = 0 (bài :158). N20 ngủ 2600 ms trước lượt đầu (:444).
   Vậy đột biến `lanQuet = 0` sẽ SỐNG. Hậu quả chỉ là lượt đầu trong 15 giây sau khởi động bị trễ tối đa 15 giây, không mất tin.
   K3 "giá trị mặc định là hành vi". Mình chưa chạy đột biến này. `performance.now()` thay `Date.now()` cũng không có ca (khó dựng), vô hại.
 - duong.js:67: `goMay` ném (lỗi mạng khi gỡ máy 404/410) → các máy SAU của cùng sự kiện không được gửi, không ghi `ghiKetQua`.
   Đây là chép khuôn `guiDon` (thongBao.js, nhánh `if (kq.go) await run(DELETE …)`), K4 "chép cổng có sẵn thì chép luôn lỗ". Hiếm.
 - Đánh đổi của bản sửa vòng 2: `tomTat` hỏng KÉO DÀI làm hỏng cả lượt, nên tin Đơn App cũng bị chặn theo (chung lượt). Hỏng quá 15 phút
   thì sự kiện ra ngoài cửa sổ, mất im lặng. Trước vòng 2 cũng mất (đã giành), nên không tệ hơn. Chỉ nên ghi Phát hiện.
 - Ca N20 phần lượt bù (bài :444–461): vế "sự kiện không lỡ" dựa vào `toi(O) > truoc`, có thể được thoả bởi tin TRỄ trong hàng đợi.
   Đột biến BV-HEN-RESET in "2 lượt · 2 tin" dù không có lượt thứ 3, tức số tin bị lẫn. Khoá thật nằm ở vế đếm lượt (`luot === 2 / 3`),
   vẫn bắt. Chưa thành lỗ.
 - SQL_YEU_CAU (duLieu.js:43) không lọc `loai`. `tomTat` chỉ đưa `in_gift` vào cho_ids (viec/duLieu.js:169–171). Hôm nay chỉ có in_gift
   (viec/tinh.js:7–10), nên không sao. Một loại yêu cầu MỚI (CAN-DUYET-2) mà chưa thêm vào tomTat sẽ bị giành mà không ai nhận.
   Hợp với kế hoạch "một vị từ với huy hiệu", nên ghi Phát hiện cho phiếu sau.

(a) 8 lỗi vòng 2 — đều đã sửa đúng, mình chạy lại:
 1. duong.js:81–89: thứ tự chuaGui → tomTat → gianh. N14b (bài :352) đỏ "0 rồi 0" trên v2, xanh HEAD. BV-DOC-TRUOC-GIANH BẮT.
    Hai / ba lượt đua vẫn đúng 1 tin: INSERT OR IGNORE + changes === 1 (duLieu.js:69). N14 xanh, BV-GIANH BẮT ("3").
    Còn sót đường giành cả lô → LỖI 1 ở trên.
 2. BV-QUETLAI BẮT ("1 lượt · 0 tin"), BV-HEN-RESET BẮT. Ca ở bài :438, :461.
 3. N16 chờ `so_may !== null` (bài :475) TRƯỚC ca GIỮ máy (:476). Đủ 55 đột biến chạy lúc `--day-du` song song → VS-GO-MOI-LOI BẮT.
 4. Hằng SQL_PHIEU_CHO (duLieu.js:44) và SQL_DON_MOI (donApp.js:612–613), bài soi đúng hằng (:177, :180). VS-CHI-MUC-SQL-APP BẮT.
    SQL_DON_MOI giống từng chữ câu cũ của dsDonMoi → hành vi không đổi. DON_CON khai ở donApp.js:59, trước dòng 612, nên không lỗi lúc nạp module.
 5. Chỉ mục `idx_phien_chot` về bước 076 kèm guard sqlite_master (076:34–36, khuôn bước 003:9; tx.queryOne có sẵn, chay.js:80–92).
    `git diff 65f57903^ HEAD -- server/database.js` rỗng. createTables chạy trước chayNangCap (database.js:55, :58), bảng ở :990.
    --day-du: thu_KHAPI3 và thu_KHO2a xanh. BV-CHI-MUC-APP BẮT.
 6. ke_hoach có ghi guard. Bảng đột biến trong trang_thai đủ 55 tên. Chú thích duong.js:97 sửa đúng.
 7. N13 đơn huỷ / hoàn (bài :331). BV-DON-HUY BẮT ("2,2,0,2").
 8. thongBao.js:50 nhãn log chung. grep cong_cu/ server/: không còn chữ cũ, không bài nào khoá chữ cũ.

(c) Toàn nhánh theo 8 mục:
 1. K3: gốc 3/51 · v2 83/3 · HEAD 86/0 (mình chạy cả ba). Đột biến 55/55 BẮT, đối chứng 86/0, chạy dưới tải. Lỗ: LỖI 1 và lanQuet (nghi ngờ).
 2. K4: LỖI 1. goMay (nghi ngờ). docWebPush là MỘT hàm (thietBi.js, docMay gọi nó). guiMay dùng chung (thongBao.js).
 3. K5: --day-du PASS 216 · FAIL 1 (đúng thu_SAOLUU2, 7 ca D2c/f/g/h/a/b/d, trùng Câu hỏi 1) · CẢNH BÁO 1 (packages.js:196, có từ trước,
    không thuộc nhánh). thu_THONGBAOPOS1 xanh trong --day-du. Ca POST /api/pos/viec/yeu-cau thật → 200 + tin.
 4. K1: chú thích duong.js:74 (LỖI 1). Còn lại các số trong hồ sơ khớp lần chạy của mình (3/51, 83/3, 86/0, 55/55).
 5. Đường tiền: không có trường tiền mới. Tin chỉ có số HĐ / tên loại (tinh.js:35–38). N15 giải mã thật: không SĐT / tên / số tiền.
    Log không endpoint (N16, VS-LOG-MAY BẮT).
 6. P1: "dist đã commit KHỚP với src hiện tại" (--day-du). client/ không đổi ở vòng 2. N22 dist/sw.js = public/sw.js.
    Layout.jsx có import Bell (dòng 20).
 7. Mọi tệp đổi đều nằm trong Phạm vi (đối chiếu `git diff --name-only`). kiem_tra_truoc_khi_giao.js chỉ THÊM một dòng chayBaiThat.
    thu_NDAPI1 đổi đúng con số 28 → 31 có ghi lý do.
 8. Đơn giản: tách chuaGui / gianh gọn. Gộp "giành + xếp từng sự kiện" vừa sửa LỖI 1 vừa bớt một vòng lặp.
```
NGHIỆM THU: 16/21 mục có bằng chứng · mục thiếu: P5b npm test ĐẠT (thu_SAOLUU2 7 ca, backup.js NGOÀI Phạm vi, Câu hỏi 1 — không tính lỗi vòng này) · P5d /ra-soat (vòng này KHÔNG ĐẠT) · P5e /soat-bao-mat (bước sau) · P5f cong.js chay (bước sau) · P6 thử tay chủ quán (không có bằng chứng máy).
- Có bằng chứng: P1a N1 · P1b N8 · P1c N4 / N5 · P1d N9 / N16 · P2a N20b tĩnh (hành vi thật là thử tay) · P2b N2 / N21 · P2c cờ chưa có, kế hoạch nói bỏ qua · P2d N21 · P3a N10 / N11 / N12 / N20 route thật · P3b N13 · P3c N19 / N15 · P3d N14 + BV-GIANH · P3e N15 · P4 N19 / N22 · P5a đỏ trên gốc + 55/55 đột biến · P5c build + --day-du, dist khớp.

CHƯA SOÁT ĐƯỢC:
- LỖI 1 chưa chạy ca thật, vì người gác chặn chạy bài nháp có chữ SECRET. Kết luận từ code.
- Tải / độ trễ thật trên Turso. Thời gian tạo hai chỉ mục 076 trên dữ liệu thật.
- Web Push thật trên Android / iPhone.
- Không kiểm được số bước 076 có trùng với main không: người gác chặn fetch / ls-tree main (phiếu ghi "số bước kế tiếp lúc gộp").
- Đột biến `lanQuet = 0` chưa chạy, chỉ suy từ bài :158 và :444.

BÀI HỌC:
- KHOÁ (K4): "giành rồi mới gửi" phải giành-xếp TỪNG phần tử. Hoặc dựng đột biến "lệnh ghi thứ k ≥ 2 của vòng giành ném" làm bài ĐỎ. Vá "đọc trước khi giành" mà vẫn giành cả lô trong một vòng là vá nửa vời.
- NGUYÊN TẮC (K1): chú thích kiểu "lỗi mạng giữa chừng → chưa giành gì" là khẳng định. Phải liệt kê mọi lệnh ghi có thể hỏng sau lần ghi đầu, rồi mới được viết.
- NGUYÊN TẮC (K3): giá trị khởi đầu của bộ điều phối (`lanQuet = -Infinity`) là hành vi. Khoá bằng ca chạy với khoảng giãn THẬT ngay sau khi nạp module.
- NGUYÊN TẮC (K3): ca đếm "tin tới" sau một mốc trong luồng có hàng đợi phải chờ hàng đợi rỗng trước khi đặt mốc, nếu không tin trễ làm lẫn số (đầu ra BV-HEN-RESET "2 tin").

## Vòng sửa 4 (theo soát vòng 3 — LUAT §6.5: lần soát cuối chỉ còn lỗi NHẸ, không đụng tiền / điểm / ví, không lộ thông tin → chat soát thay)
Soát vòng 3 nêu MỘT lỗi: `duong.quetThat` giành CẢ LÔ trong một vòng rồi mới xếp gửi. Nếu lệnh giành thứ k ≥ 2 hỏng (mạng Turso) thì các sự kiện
1..k−1 đã giành mà không gửi → mất tin vĩnh viễn. Chú thích cũ "lỗi mạng giữa chừng → chưa giành gì" sai (K1).
- Bài thử trước (commit 6e3e4af3): ca N14c `cong_cu/thu_THONGBAOPOS1.js:369`. Lô hai sự kiện (yc + app); trigger SQLite `thu_gianh_hong`
  (`RAISE(ABORT)` trên lệnh giành sự kiện app, :375) làm lệnh giành THỨ HAI hỏng một lần, gỡ ở :379 → sự kiện đã giành vẫn phải gửi, lượt sau gửi nốt.
  - Trên GỐC 65f5790: 3 đạt · 52 hỏng (N14c: no such table nv_tb_da_gui).
  - Trên code CHƯA sửa vòng 4 (code 33554b27): 86 đạt · 1 hỏng — `✗ N14 lô hai sự kiện, lệnh giành THỨ HAI hỏng … — 0 rồi 1`.
  - Trên HEAD 255b5dbb: 87 đạt · 0 hỏng. `SỐ CA cong_cu/thu_THONGBAOPOS1.js: 87` (bang_chung_do.txt).
- Sửa (commit 255b5dbb): `server/thong_bao_nv/duong.js:91–95`. Giành + xếp gửi TỪNG sự kiện trong cùng một vòng; lệnh giành thứ k hỏng chỉ dừng
  lượt ở k (các sự kiện trước đã vào hàng đợi). Chú thích :73–76 viết lại đúng, nêu rõ giới hạn còn lại (nhiều nhất MỘT lần).
- Đột biến mới BV-GIANH-TUNG (`dot_bien.py:29`, đưa lại đúng lỗi cũ: giành cả lô rồi mới xếp) → BẮT. Cả bộ 56/56 BẮT, đối chứng 87/0
  (chạy khi máy đang làm việc khác song song).
- Không đổi client/ ở vòng này (dist không cần build lại).

SOÁT LẦN CUỐI: chat soát thay

## Phát hiện (bổ sung vòng 4 — không sửa, ghi để chủ quán / việc sau)
- Giới hạn "nhiều nhất một lần": lệnh giành đã ghi vào Turso mà mất câu trả lời (socket hang up SAU khi ghi) → sự kiện đó không gửi. Chủ ý chọn
  thiếu một tin hơn báo trùng; muốn "ít nhất một lần" thì cần cột trạng thái gửi + lượt quét lại — việc riêng.
- `lanQuet = -Infinity` (duong.js:98) chưa có đột biến riêng khoá giá trị khởi đầu (soát vòng 3 nghi ngờ; chỉ suy từ bài N20).
- `guiSuKien`: `goMay` ném lỗi (mạng) giữa vòng máy thì các máy còn lại của sự kiện đó không được gửi (hàng đợi bắt lỗi, không sập máy chủ).
- `viec.tomTat` hỏng kéo dài (mạng kho) → cả lượt dừng trước khi giành, kể cả sự kiện Đơn App trong cùng lượt; hết hỏng thì gửi bù (còn trong cửa sổ 15 phút).
- `SQL_YEU_CAU` (duLieu.js:43) không lọc theo `loai`: mọi loại yêu cầu Cần duyệt đều thành sự kiện; người nhận vẫn do `tomTat` quyết (đúng
  người duyệt). Loại Cần duyệt mới sau này (CAN-DUYET-2) tự được báo — kiểm lại khi mở việc đó.
- Ca N20 đếm "tin tới" có lúc lẫn tin trễ của ca trước ("2 tin") — phép kiểm chỉ dựa số LƯỢT nên không sai kết luận; dọn khi chạm tới.
- `npm test -- --day-du` vẫn đỏ ĐÚNG thu_SAOLUU2 (7 ca) vì `server/routes/backup.js` (ngoài Phạm vi) chưa có hai bảng mới — xem Câu hỏi 1.

## Soát bảo mật (/soat-bao-mat — bước 8b; subagent độc lập, chỉ đọc; diff `65f57903^..HEAD`)
Số lỗ hổng: bước 2 tìm được 0 · sau lọc (bước 3) 0 — không có lỗ hổng nên không cần subagent lọc.
Báo cáo chép nguyên văn:

```
No vulnerabilities found. I found nothing that meets the >80% confidence bar for the THONG-BAO-POS-1 changes (`65f57903^..HEAD`). This was a read-only review: no edits, commits or git writes.

**What I checked**
- **Authentication on `/api/pos/thong-bao-nv/*`** (`server/thong_bao_nv/duong.js`): the whole router runs `router.use(authenticate)`. `authenticate` (`server/middleware/auth.js:35-67`) reloads the user from `pos_users` on every request and rejects inactive accounts. Unauthenticated calls get 401.
- **Device ownership (IDOR):**
  - `GET /may` lists only the caller's devices (`dsMay(req.user.id)`) and returns no endpoint or keys.
  - `DELETE /may/:id` deletes `WHERE id = ? AND user_id = ?`, and any other device returns 404 KHONG_TIM_THAY.
  - `POST /may` takes `user_id` from the token, not the body.
  - When an endpoint is already registered, the upsert (`ON CONFLICT (dia_chi)`) moves it to the caller. Exploiting that needs the victim's secret push endpoint URL, which is an unguessable capability URL, so it is not practical.
- **Who gets "Cần duyệt" (approval) notifications:** checked on the server at send time.
  - `kiemLoaiTin` strips `can_duyet` from staff, and uses `Object.hasOwn`, so no `__proto__` tricks.
  - `mayNhan` joins `pos_users` with `is_active = 1` and reads the role at send time.
  - `nhanDuoc` requires the event id to be in that device owner's own `viec.tomTat(...)` (`server/viec/duLieu.js:164-178`). That function excludes the requester (`nguoi_xin <> ?`) and returns nothing for non-approver roles. So a requester never gets their own request, and staff never get approvals.
- **SSRF:** endpoints go through the existing whitelist `docWebPush`/`endpointHopLe` (`server/routes/kh/thietBi.js:20-37`): https only, no user/password, no port, push-service hosts only. Keys must be the right length. `guiWeb` uses `redirect: 'manual'`.
- **Data exposure:**
  - Notification text has no phone number, customer name or amount: only the order number or the request type, plus a fixed URL and tag.
  - Logs contain only the event id, device counts and HTTP status or `het_gio`/`mang` — no endpoint, keys or content.
  - Errors go through `loiMayChu`, which returns a generic 500 with `code`.
  - The VAPID public key is the only key returned.
- **SQL:** all queries are parameterised. The `IN (...)` list builds `?` placeholders only.
- **Service worker** (`client/public/sw.js`, `client/dist/sw.js`): `notificationclick` accepts only same-origin paths starting with a single `/` (no `//`, no `\`, no `javascript:`). Push payloads are VAPID-encrypted and the server builds them from constants. No XSS sink.
- **Client** (`BaoDienThoai.jsx`, `baoDienThoaiTinh.js`): React rendering only, no `dangerouslySetInnerHTML`, and calls go through `utils/api.js`.
- **`quetSau` middleware** (mounted before every `/api` route, including unauthenticated ones): it only triggers a throttled scan after the response, and it does not change the request or response. Unauthenticated callers can trigger scans, but that falls under the DoS/rate-limit exclusions and the 15-second gap still applies.
- **Repo precedents:** no inbound webhook was added, no money, price or points input, no short guessable codes, and no keys, PINs or tokens in responses or logs.

**Not reported (low impact or by design)**
- A browser that stays subscribed after logout on a shared device keeps receiving minimal-content notifications. This is a low-sensitivity design choice, not a vulnerability.
```

SOÁT BẢO MẬT: ĐẠT

## Bài học (bước 11 — đề xuất ngoài Phạm vi máy KHÔNG tự làm)
KHOÁ:
1. Giành rồi gửi theo lô (vòng 3, LỖI 1) — ĐÃ khoá trong Phạm vi: ca N14c (trigger `RAISE(ABORT)` làm hỏng lệnh ghi THỨ k của vòng) + đột biến
   BV-GIANH-TUNG. Khuôn chung "lệnh ghi thứ k ≥ 2 hỏng" nên thành mẫu ca cho mọi vòng ghi nhiều dòng ngoài giao dịch.
2. Khoảng giãn phải phủ MỌI nguồn gọi (vòng 1: trạm in POST mỗi 5 giây đi vòng qua nhịp chỉ đặt cho GET tom-tat) — ĐÃ khoá: ca N20 đếm lượt qua
   `mayNhan` + BV-GIAN / VS-GIAN-CHI-TOMTAT.
3. Chỉ mục mới phải soi EXPLAIN trên ĐÚNG câu SQL chạy thật (vòng 2: bài chép tay câu SQL) — ĐÃ khoá: hằng SQL_PHIEU_CHO / SQL_DON_MOI xuất ra,
   N1 soi hằng, VS-CHI-MUC-SQL-APP.
4. Đề xuất ngoài Phạm vi: `cong_cu/thu_SAOLUU2.js` đã bắt được bảng mới thiếu trong `BACKUP_TABLES` — tốt; đề xuất thêm vào lời dặn của phiếu mẫu:
   "bước nang_cap thêm bảng → Phạm vi có `server/routes/backup.js`" (việc này phải dừng ở Câu hỏi 1 vì phiếu thiếu file đó).
NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md`, chat soát duyệt):
1. K1 — chú thích "lỗi giữa chừng → chưa làm gì" là khẳng định: liệt kê mọi lệnh ghi có thể hỏng SAU lần ghi đầu rồi mới viết (vòng 3: chú thích
   duong.js "chưa giành gì" sai khi lệnh giành thứ hai hỏng).
2. K3 — ca kiểm "GIỮ / không xoá" trong luồng bất đồng bộ phải chờ dấu HOÀN TẤT của lô trước khi kiểm (vòng 2: N16 xanh oan khi máy bận, đọc trước
   lúc gỡ máy).
3. K3 — giá trị khởi đầu của bộ điều phối (`lanQuet = -Infinity`) là hành vi; khoá bằng ca chạy khoảng giãn thật ngay sau khi nạp module (soát vòng 3
   nghi ngờ, chưa khoá — Phát hiện).
4. K6 — bước nâng cấp dữ liệu đụng bảng có thể chưa tồn tại trên kho thử thì dùng guard `sqlite_master` ngay trong bước (khuôn bước 003), không dời
   sang `database.js` (vòng 1 → vòng 2).
BỎ:
1. Tên file trùng khi bỏ dấu / hoa thường (một lần, đổi tên là xong).
2. Kho nông làm hỏng BH2 / SAOLUUDEM1 lúc mở phiên — bước 1.3 của skill đã có `--unshallow`, chỉ cần làm theo.
3. Người gác chặn lệnh nối sau script / `cd` giữa lệnh / heredoc có chữ SECRET / vòng `until`·`while` trong Monitor — luật đã ghi rõ, do mình
   viết lệnh sai dạng; dùng Edit cho file có chữ bí mật, lệnh đứng một mình.

## Cổng (`node tu_chay/cong.js chay . 8a1b696f HEAD viec/THONG-BAO-POS-1`, đứng ở HEAD 35b01875, cây sạch)
Lần 1 (HEAD 5e5413b4): 4 lý do — 2 × A13 (như dưới) + 2 × A16 (dòng `SỐ CA` ghi tên bài thiếu `cong_cu/`) → sửa bang_chung_do.txt (7e8596c1).
Lần 2 (HEAD 35b01875), nguyên văn mọi dòng ✗:
```
✗ [A13] `npm test` đỏ:
  ✗ CÓ LỖI — sửa xong rồi commit. Đọc CHECKLIST_CODE.md.
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
  ✗ CÓ LỖI — sửa xong rồi commit. Đọc CHECKLIST_CODE.md.
✗ CỔNG ĐỎ (CHẠY) — 2 lý do
```
Hai dòng A13: `ĐẾM PASS 212 · FAIL 1 · CẢNH BÁO 1` và `--day-du` `PASS 216 · FAIL 1 · CẢNH BÁO 1`. Cổng không in tên phép hỏng. Lần chạy `--day-du` riêng
(code giống HEAD, sau 255b5dbb chỉ đổi file trong viec/) in đúng phép hỏng là `✗ bài chạy thật cong_cu/thu_SAOLUU2.js` — `D2c … thiếu: nv_tb_may,
nv_tb_da_gui` → **Câu hỏi 1** (`server/routes/backup.js` ngoài Phạm vi). CẢNH BÁO 1 = packages.js:196, có từ trước, không thuộc nhánh.

## Báo cáo (7 mục)
```
VIỆC:        THONG-BAO-POS-1 — Báo về điện thoại cho chủ quán / quản lý / nhân viên (Web Push): Cần duyệt mới + Đơn App mới
ĐÃ SỬA:      server/nang_cap/076_thong_bao_nv.js — bảng nv_tb_may, nv_tb_da_gui (chỉ THÊM) + 2 chỉ mục (idx_phien_chot có guard sqlite_master)
             server/thong_bao_nv/tinh.js — loại tin, hằng NV (cửa sổ 15 phút, khoảng giãn 15 s, tối đa 10 máy), laNguoiDuyet, kiemLoaiTin, nhanDuoc, noiDung
             server/thong_bao_nv/duLieu.js — ghiMay / dsMay / xoaMay (chỉ máy của mình), mayNhan (is_active), suKien, chuaGui, gianh (INSERT OR IGNORE)
             server/thong_bao_nv/duong.js — /api/pos/thong-bao-nv/* (authenticate), quetThat (đọc trước, giành + xếp TỪNG sự kiện :91–95), quet (khoảng
               giãn chung, lượt bù, quetLai), quetSau (lần ghi < 400 + nhịp GET tom-tat)
             server/index.js — móc `app.use('/api', quetSau)` TRƯỚC mọi route /api
             server/routes/kh/thietBi.js — tách docWebPush dùng chung (một hàm kiểm endpoint cho khách và nhân viên)
             server/utils/thongBao.js — xuất guiMay / xep (hàng đợi chung, không chép hàm gửi)
             server/utils/donApp.js — SQL_DON_MOI xuất ra (dsDonMoi dùng; bỏ đơn huỷ / hoàn)
             client/public/sw.js (+ dist) — push + notificationclick (chỉ url cùng gốc, focus → navigate, lỗi → mở cửa sổ mới)
             client/src/components/BaoDienThoai.jsx, baoDienThoaiTinh.js, Layout.jsx — màn "Báo về điện thoại này", hướng dẫn iPhone 3 bước; dist build lại
             kiem_tra_truoc_khi_giao.js — THÊM một dòng chạy bài thật thu_THONGBAOPOS1
BÀI THỬ:     cong_cu/thu_THONGBAOPOS1.js — trên GỐC 65f5790: 3 đạt · 52 hỏng (ĐỎ, phần tĩnh đỏ trên gốc); HEAD: 87 đạt · 0 hỏng.
             cong_cu/thu_NDAPI1.js (bài sửa thường, khoá số dòng index.js 28 → 31): bản mới đỏ trên gốc, HEAD 90/0.
             Đột biến 56/56 BẮT, đối chứng 87/0. Vòng sửa 4: N14c đỏ "0 rồi 1" trên code chưa sửa → xanh.
             npm test -- --day-du: PASS 216 · FAIL 1 (thu_SAOLUU2 — Câu hỏi 1) · dist KHỚP src.
ĐÃ RÀ K4:    grep "guiMay\|docWebPush" server/ → một hàm gửi, một hàm kiểm endpoint, khách + nhân viên cùng gọi;
             grep "gianh(" server/thong_bao_nv → 1 chỗ gọi, nằm trong vòng từng sự kiện;
             grep "quet(" duong.js → mọi nguồn (móc ghi, nhịp tom-tat, hẹn bù, quetLai) đi qua MỘT hàm quet có khoảng giãn;
             grep "CUA_SO_PHUT" → 3 nguồn (yc / pk / app) cùng mốc, ca biên 14:30 / 15:30 mỗi nguồn; nhãn log hàng đợi cũ — 0 chỗ còn.
CHƯA KIỂM:   - Web Push THẬT trên điện thoại Android / iPhone (máy mây không có trình duyệt có dịch vụ đẩy; bài dùng máy đẩy giả + giải mã thật) — P6 chủ quán thử tay.
             - Tải / độ trễ trên Turso thật; thời gian tạo 2 chỉ mục bước 076 trên dữ liệu thật.
             - Số bước 076 có trùng bước khác trên main không (người gác chặn đọc main).
             - npm test chưa xanh: thu_SAOLUU2 cần thêm 2 bảng vào BACKUP_TABLES (server/routes/backup.js — NGOÀI Phạm vi, Câu hỏi 1); cổng đỏ A13 vì đó.
             - lanQuet = -Infinity chưa có đột biến riêng (Phát hiện).
             - Giới hạn "nhiều nhất một lần": lệnh giành đã ghi mà mất câu trả lời → sự kiện đó không báo (chủ ý, Phát hiện).
GIT:         35b01875 THONG-BAO-POS-1: trang_thai — SỐ CA ghi đủ đường dẫn
             7e8596c1 THONG-BAO-POS-1: bằng chứng — dòng SỐ CA ghi đủ đường dẫn bài thử (cổng A16)
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 4 · BỎ 3 — chi tiết ở ## Bài học
```

Nghiệm thu — đếm từng mục:
- P1 bảng máy NV (076) + `/api/pos/thong-bao-nv/*` authenticate, chỉ máy của mình, dùng lại hàm gửi: CÓ — N1, N4 / N5 (B không xoá máy A → 404), N8, N9 / N16; BV-CHU-XOA, BV-CHU-DS, BV-DOC-WEBPUSH-CHUNG.
- P2 màn "Báo về điện thoại này", Bật / Tắt, loại tin theo vai trò, hướng dẫn iPhone: CÓ (tĩnh + hàm) — N2 / N20b / N21; BV-IPHONE-STANDALONE, VS-IPAD-CHAM, BV-LOAI-HIEN, BV-HOP-LAYOUT, BV-TAT-UNSUB.
  Cờ "Máy dùng chung ở quầy" chưa có (GIAO-VIEC-1) → bỏ qua như ke_hoach ghi. Hành vi trên máy thật = P6.
- P3 tin Cần duyệt chỉ tới người duyệt, không tới người xin; đơn App mới; một sự kiện một tin; không SĐT / tên / tiền: CÓ — N10 / N11 / N12 / N20 (POST /api/pos/viec/yeu-cau thật), N13, N14 / N14b / N14c + BV-GIANH / BV-GIANH-TUNG, N15 (giải mã thật).
- P4 sw.js push + notificationclick, giữ cache: CÓ — N19 / N22 (dist = public), BV-SW-PUSH, VS-SW-GOC, VS-SW-TAG, BV-SW-FOCUS, BV-SW-NAV-LOI.
- P5 bài đỏ trên gốc + đột biến: CÓ (3/52 gốc, 56/56). build + --day-du: CÓ (dist KHỚP). /ra-soat: 3 vòng + vòng sửa 4 chat soát thay. /soat-bao-mat: ĐẠT.
  `npm test` / `cong.js chay`: CHƯA ĐẠT — chỉ thu_SAOLUU2 (Câu hỏi 1, file ngoài Phạm vi).
- P6 thử tay chủ quán: CHƯA — việc của chủ quán.
Kết luận: 4/6 mục đủ bằng chứng máy; P5 thiếu đúng phần chờ Câu hỏi 1; P6 là thử tay. Việc DỪNG chờ chủ quán trả lời Câu hỏi 1.

HEAD ĐÃ KIỂM: 35b01875

## Làm tiếp 09.12 (`/lam-viec THONG-BAO-POS-1 tiep` — Câu hỏi 1 chủ quán ĐỒNG Ý, phiếu 5f5bbdad)
Bước 1: phiên mở đã kéo nhánh (hook mở phiên: ede799c0 → 5f5bbdad); `git fetch` + so: HEAD = FETCH_HEAD = 5f5bbdad; cây sạch.
- Bài thử trước (f7b4edee): ca N23 `cong_cu/thu_THONGBAOPOS1.js` — sao lưu Excel qua cửa THẬT `/api/pos/backup`: xuất nv_tb_may đủ dòng, không cột /
  không ô nào chứa endpoint / khoá thật (so với giá trị trong kho); xuất nv_tb_da_gui; khôi phục bằng tệp mang ĐÚNG tên trang máy xuất → 400
  KHOI_PHUC_TRANG_TIEN_BI_CHAN, không đổi gì. Gốc 3/53 · code chưa sửa 87/5 (đúng 5 ca N23) · HEAD 92/0 (bang_chung_do.txt).
- K2 trên đường: lần chạy đầu đỏ cả N3–N20 "database is locked". Truy nguyên bằng bản nháp (không đoán): N1 chạy EXPLAIN qua kết nối CHUNG khi thư
  viện xlsx đã nạp → kho tệp khoá mọi lần ghi sau; xlsx riêng / EXPLAIN riêng → không. Máy chủ không chạy EXPLAIN (grep server/: 0 câu) → lỗi của
  bài: N1 soi trên kết nối riêng rồi đóng (49067594). Không đổi mã.
- Sửa (6f209ea0) `server/routes/backup.js`: BACKUP_TABLES thêm `nv_tb_may` (boCot dia_chi / p256dh / auth — cùng khuôn tb_thiet_bi) + `nv_tb_da_gui`
  (key su_kien); BANG_KHONG_KHOI_PHUC thêm cả hai. Nhãn "POS - Máy NV nhận thông báo" (27) / "POS - Tin đã báo nhân viên" (26) — ≤ 31 ký tự vì tên
  trang Excel bị cắt ở 31 (`label.substring(0, 31)`), mà khôi phục so trang với NGUYÊN nhãn → nhãn dài thì trang không được nhận ra (đột biến
  VS-SAOLUU-NHAN-DAI = nhãn đề xuất ở Câu hỏi 1, 34 ký tự → BẮT).
- Đột biến mới (9bd8eb40): BV-SAOLUU-BANG, BV-SAOLUU-BOCOT, VS-SAOLUU-NHAN-DAI, BV-SAOLUU-KHONG-KP, VS-SAOLUU-THIEU-TIN. Cả bộ **61/61 BẮT**, đối chứng 92/0.
- `cong_cu/thu_SAOLUU2.js`: 40 đạt · 0 hỏng (trước đỏ D2c… — Câu hỏi 1).

## Phát hiện (bổ sung 09.12 — không sửa)
- `backup.js:142–143` hai nhãn có từ trước dài hơn 31 ký tự ("Giao hàng - Kho mã giảm phí Ahamove" 35, "Giao hàng - Lượt dùng mã Ahamove" 32): tên trang
  xuất bị cắt → khôi phục / xem trước không nhận ra trang (bỏ qua "không nhận ra", không ghi gì — không phải lỗ, nhưng tệp sao lưu của hai bảng đó
  không khôi phục được và phép chặn trang tiền không hiện tên). Đề xuất: một phép trong thu_SAOLUU2 "mọi nhãn ≤ 31 ký tự" + rút gọn hai nhãn — việc sau.

## Soát bảo mật lần 2 (09.12 — backup.js là mã ngoài viec/ đổi SAU lần soát 1; subagent độc lập, chỉ đọc; cả nhánh `65f57903^..HEAD`, trọng tâm backup.js)
Số lỗ hổng: bước 2 tìm được 0 · sau lọc 0 — không cần subagent lọc. Báo cáo chép nguyên văn:

```
No vulnerabilities found. I made no edits, ran no git write commands, and only read the code.

**What I checked, starting with the new backup.js change:**

- **Every export path drops the device secrets.** `/export-all`, `/export/:table` and the automatic `/tu-dong` route all read tables through `docBang` → `readTablePaged(t.name, t.key, t.boCot)` (server/routes/backup.js:33-52). That function deletes `dia_chi`, `p256dh` and `auth` from each row before it goes into the sheet. `/tu-dong` uses the same `dungTepSaoLuu()` builder as `/export-all` (lines 312-343, 373-394), so there is no second build path that could skip the drop.
  - `query()` returns plain copies of each row (`{...row}`, server/database.js:1658).
  - libsql defines the numeric index properties of a row as non-enumerable (node_modules/@libsql/client/lib-cjs/sqlite3.js:247-259 and hrana-client result.js:38-50). So the secret values cannot reappear under columns named "0", "1", "2".
- **Other backup outputs don't carry the secrets either.**
  - The "Nội dung App (JSON)" sheet comes from `nd/duLieu.xuat()` (server/nd/duLieu.js:107+), which reads only `nd_*` tables.
  - `/info` returns row counts only.
  - Preview-restore returns plan metadata and counts; it drops `dong`/`cot` (line 459).
- **Restore cannot write the two new tables.** `chanTrangTien` (lines 241-250) and `lapKeHoach` (server/utils/khoiPhuc.js:35) both match a sheet to a table by the exact full label.
  - The new labels, 'POS - Máy NV nhận thông báo' (27 chars) and 'POS - Tin đã báo nhân viên' (26 chars), are in NFC form and 31 characters or fewer. So the exported sheet name (`label.substring(0,31)`) equals the label, and the block triggers. Both functions decide "has rows" with the same `docTrang`.
  - A sheet given any other name is not recognised and is skipped (`BANG_LA`), so it cannot write to the tables.
  - Preview-restore and restore are owner-only, and both call `chanTrangTien` before any write.
  - Two older labels are longer than 31 characters ('Giao hàng - Kho mã giảm phí Ahamove', 'Giao hàng - Lượt dùng mã Ahamove'). This predates the branch, and those sheets are skipped as unrecognised, not written, so it is not a bypass.
- **Nothing else outside the feature reads the secrets.** A grep of `server/` (excluding the nang_cap migrations) finds the secret columns only in thong_bao_nv/duLieu.js (`ghiMay`, `mayNhan`, `goMay`) and in the send call in duong.js. `dsMay` returns only id, ten_may, loai_tin, luc_tao and luc_dung.
- **`nv_tb_da_gui` holds no secrets.** Its columns are su_kien, luc, so_may, so_thanh_cong and loi, and loi only holds status codes or 'het_gio'/'mang'. Exporting it is fine.

**The rest of the branch diff, which I re-skimmed:**

- **Routes:** `/api/pos/thong-bao-nv` requires login (`router.use(authenticate)`). Listing and deleting devices are scoped to `req.user.id` (`DELETE ... WHERE id = ? AND user_id = ?`).
- **Registration input:** the subscription is checked by the shared `docWebPush`, with the push-service allowlist and key-length checks. `kiemLoaiTin` validates notification types against the role.
- **SQL:** all queries use parameters. The only built string is the `IN (?,?,...)` placeholder list.
- **Who gets "Cần duyệt" alerts:** filtered per device owner through `viec.tomTat`.
- **Notification text:** contains no customer phone numbers, names or amounts.
- **Logs:** record only the event code, device counts and result codes, never endpoints or keys.
- **Scan hook:** runs after the response is sent (`res.on('finish')`) and cannot change the response.
```

SOÁT BẢO MẬT: ĐẠT

## Kiểm 09.12 (HEAD 47b9d709, cây sạch)
- `npm test -- --day-du` (chạy riêng, máy rảnh): `PASS 217 · FAIL 0 · CẢNH BÁO 1` (packages.js:196 — có từ trước, không thuộc nhánh) ·
  "✓ dist đã commit KHỚP với src hiện tại". thu_SAOLUU2 40/0 (hết đỏ Câu hỏi 1). thu_THONGBAOPOS1 92/0 (19,2 s).
- Cổng `node tu_chay/cong.js chay . 8a1b696f HEAD viec/THONG-BAO-POS-1` — chạy HAI lần (lần 2 khi máy rảnh, tải 1,8 / 4 nhân), cả hai nguyên văn:
```
· CẢNH BÁO A16: `cong_cu/thu_THONGBAOPOS1.js` chạy trên gốc in 56 ca ≠ 92 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
  Truy nguyên (K2 — không kết luận "bộ kiểm sai" khi chưa đo): A13 chạy mỗi lệnh với `timeout: 900000` (`tu_chay/cong.js:322`), coi mọi mã thoát ≠ 0
  — kể cả bị cắt giờ — là đỏ; `kiem_tra_truoc_khi_giao.js` in TOÀN BỘ kết quả ở cuối (`:1143` `console.log(dong.join('\n'))`) → bị cắt giờ thì
  phần đuôi in ra RỖNG, đúng như hai lần trên. Tổng thời gian các bài chạy thật trong lần `--day-du` riêng: 925,1 s (149 bài) > 900 s — không tính
  phần soi tĩnh. Bài của phiếu này 19,2 s; bỏ nó ra vẫn ~906 s > 900 s → cắt giờ không do nhánh này gây ra. Lần chạy riêng cùng lệnh XANH (217 / 0).
  Lần cổng 08.12 (35b01875) `--day-du` còn chạy xong trong hạn (in được "PASS 216 · FAIL 1") — đang sát ngưỡng.
  CẢNH BÁO A16: trên gốc bài in 56 ca (3 đạt · 53 hỏng) vì nhiều ca ném lỗi sớm ("no such table") gộp thành một dòng — đúng dạng "bài dừng sớm trên gốc".
- KHÔNG sửa `tu_chay/` (ngoài Phạm vi, khung đóng băng tới khai trương — LUAT §7) và KHÔNG sửa bộ kiểm (K8) → ghi Phát hiện dưới.

## Phát hiện (bổ sung 09.12 — khung tự chạy)
- Cổng A13 cắt `--day-du` ở 900 s; trên máy mây hôm nay bộ kiểm cần ~925 s → cổng ĐỎ oan dù mọi phép xanh, và báo đỏ KHÔNG kèm dòng nào (vì
  kiem_tra in hết ở cuối). Đề xuất (việc khung sau khai trương, chủ quán duyệt): (1) A13 phân biệt "quá giờ" (status null) với "đỏ" và in rõ
  "quá giờ 900 s"; (2) nâng hạn hoặc chạy `--day-du` song song theo nhóm; (3) kiem_tra in từng dòng khi chạy xong phép (bị cắt vẫn thấy tới đâu).
  Cổng PR trên GitHub chạy trên máy khác — kết quả ở đó là căn cứ Merge.

## Báo cáo (7 mục) — làm tiếp 09.12
```
VIỆC:        THONG-BAO-POS-1 — Câu hỏi 1: đưa hai bảng mới vào sao lưu Excel (chủ quán đồng ý 09.12)
ĐÃ SỬA:      server/routes/backup.js:189–191 (chú thích + 2 dòng) — BACKUP_TABLES thêm nv_tb_may (boCot dia_chi / p256dh / auth, nhãn 27 ký tự) + nv_tb_da_gui (key su_kien);
             :227 — BANG_KHONG_KHOI_PHUC thêm 'nv_tb_may', 'nv_tb_da_gui'
             cong_cu/thu_THONGBAOPOS1.js — ca N23 (sao lưu qua cửa thật) + N1 soi EXPLAIN trên kết nối riêng
             viec/THONG-BAO-POS-1/dot_bien.py — 5 đột biến sao lưu (61 tổng)
BÀI THỬ:     thu_THONGBAOPOS1.js: gốc 3 đạt · 53 hỏng; code chưa sửa backup.js 87 đạt · 5 hỏng (đúng 5 ca N23); HEAD 92 đạt · 0 hỏng.
             thu_SAOLUU2.js 40/0. Đột biến 61/61 BẮT, đối chứng 92/0. npm test -- --day-du: PASS 217 · FAIL 0 · dist khớp.
ĐÃ RÀ K4:    grep "tb_thiet_bi" backup.js → 2 chỗ (BACKUP_TABLES, BANG_KHONG_KHOI_PHUC) — bảng mới thêm ĐỦ cả 2 chỗ cùng khuôn;
             grep "boCot" backup.js → readTablePaged là đường đọc DUY NHẤT của export-all / export/:table / tu-dong (soát bảo mật lần 2 xác nhận);
             grep "label.substring(0, 31)" → nhãn > 31 làm hỏng so trang khi khôi phục → nhãn mới 27 / 26 ký tự; 2 nhãn cũ > 31 ghi Phát hiện.
CHƯA KIỂM:   - Cổng chạy trên máy này ĐỎ vì A13 cắt --day-du ở 900 s (bộ kiểm cần ~925 s, in hết ở cuối nên đỏ không kèm dòng) — không do nhánh;
               cổng PR trên GitHub là căn cứ (Phát hiện 09.12).
             - Sao lưu / khôi phục trên Turso thật và tệp Excel mở bằng Excel thật (bài dùng thư viện xlsx đọc lại).
             - Mọi mục CHƯA KIỂM của báo cáo 08.12 vẫn giữ (Web Push thật trên điện thoại = P6; số bước 076 sẽ đánh lại khi ghép — main đã có 075, 076).
GIT:         47b9d709 THONG-BAO-POS-1: trang_thai — làm tiếp 09.12 (Câu hỏi 1), đột biến 61, phát hiện nhãn dài, soát bảo mật lần 2 ĐẠT
             48c26f68 THONG-BAO-POS-1: bằng chứng N23 — gốc 3/53, chưa sửa 87/5, HEAD 92/0; SỐ CA 92
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 3 · BỎ 0 — chi tiết ở ## Bài học (bổ sung 09.12)
```
Nghiệm thu (đếm lại): P1–P4 như 08.12 (đủ bằng chứng). P5: bài đỏ trên gốc + 61/61 đột biến · build + --day-du XANH (217/0, dist khớp) · npm test
XANH · /ra-soat 3 vòng + vòng 4 chat soát thay · /soat-bao-mat ĐẠT (2 lần) · cong.js chay: ĐỎ duy nhất A13 vì cắt giờ 900 s (không phải phép đỏ —
truy nguyên ở trên). P6: thử tay chủ quán.

## Bài học (bổ sung 09.12)
KHOÁ:
1. Tên trang Excel ≤ 31 ký tự — khoá trong Phạm vi bằng N23 (khôi phục dùng ĐÚNG tên trang máy xuất) + VS-SAOLUU-NHAN-DAI. Đề xuất ngoài Phạm vi:
   thu_SAOLUU2 thêm phép "mọi nhãn BACKUP_TABLES ≤ 31 ký tự" (hiện 2 nhãn cũ vi phạm — Phát hiện).
NGUYÊN TẮC (đề xuất KHUON_LOI.md):
1. K1 — đề xuất của chính mình trong `## Câu hỏi` cũng là khẳng định chưa kiểm: nhãn 34 ký tự đề xuất hôm qua sẽ làm phép chặn khôi phục không chạy.
   Trước khi đề xuất dòng code cho chủ quán duyệt, chạy thử nó (hoặc soi giới hạn của chỗ dùng: `substring(0, 31)`).
2. K2 / K5 — bài thử dựng nhiều route thật trong một tiến trình: thêm một route (kéo thêm thư viện) có thể đổi hành vi kho thử dùng chung (xlsx +
   EXPLAIN → kho tệp khoá). Đỏ hàng loạt sau khi chỉ THÊM một route → truy nguyên bằng bản nháp chia đôi (bisect) trước khi sửa mã.
3. (khung) Phép có hạn giờ phải báo "quá giờ" khác "đỏ" — đề xuất ở Phát hiện, không làm (khung đóng băng).

HEAD ĐÃ KIỂM: 47b9d709

## Chat POS bàn 50 — ghép main 194b4f39 + gộp (10.12 19:10)
Xung đột ngoài dist giải tay: kiem_tra_truoc_khi_giao.js (giữ cả dòng thu_TRAMHOC2 của main và thu_THONGBAOPOS1). Bước nâng cấp đánh lại 076_thong_bao_nv → 077_thong_bao_nv (main đã có 076_giao_viec; bài N1 nhận 07x). client/dist build lại.
CHƯA KIỂM tại máy chat: npm test / --day-du (npm ci gốc bị chặn cdn.sheetjs.com) — cổng GitHub là căn cứ.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 2df7c846
