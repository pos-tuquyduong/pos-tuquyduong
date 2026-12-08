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

## Tiến độ (08.12.2026)
- Bước 1: kho nông làm hỏng BH2 / SAOLUUDEM1 ("bad revision") → `git fetch -q --unshallow origin viec/THONG-BAO-POS-1` (chỉ tải thêm lịch sử).
- Bước 3–5: kế hoạch `ke_hoach.md` (phương án B: một lượt quét + móc `/api`), bài thử `cong_cu/thu_THONGBAOPOS1.js` (gốc 3/46 đỏ → HEAD 72/0),
  code ở các commit 4b723743 · 8fd7c6ea · 43c433b0 · ad02a871 · 752c0e64 · 40de8ea5.
- `cong_cu/thu_NDAPI1.js` A2 khoá ĐÚNG số dòng thêm vào `index.js` (28 → 31, móc mới thêm 3 dòng): bài sửa THƯỜNG (§6.7, §6.9) — bản gốc
  của bài đỏ trên code mới, bản mới đỏ trên gốc (bằng chứng ở `bang_chung_do.txt`).

## Đột biến (`viec/THONG-BAO-POS-1/dot_bien.py` — chép server/ + client/ ra thư mục tạm, chạy bài với --may-chu / --src)
| Chỗ vá | Đột biến |
|---|---|
| `duLieu.gianh` — INSERT OR IGNORE + changes === 1 (một tin / sự kiện) | BV-GIANH |
| `tinh.nhanDuoc` — Cần duyệt chỉ người có trong tomTat (không tới người xin) | BV-NGUOI-DUYET, VS-VAI-TRO-CHU |
| `tinh.kiemLoaiTin` / `loaiDuoc` — nhân viên không bật Cần duyệt, loại sắp có không bật | VS-NV-CAN-DUYET, BV-SAP-CO, BV-LOAI-VAI-TRO |
| `tinh.nhanDuoc` — chỉ loại máy đã bật | BV-LOAI-TIN |
| `duLieu.mayNhan` — chỉ tài khoản is_active = 1 | BV-NGUOI-KHOA |
| `duLieu.suKien` — phiếu kho chờ duyệt | BV-PHIEU-KHO |
| `donApp.dsDonMoi` — đơn đã thu, chưa bấm Đang làm | BV-DON-DANG-LAM, VS-DON-CHUA-TRA |
| `tinh.NV.CUA_SO_PHUT` = 15 (ca biên 14:30 / 15:30) | VS-CUA-SO-16, VS-CUA-SO-14 |
| `tinh.noiDung` — số HĐ, đường chạm | VS-NOI-DUNG-MA, VS-URL-DUYET |
| `duong.guiSuKien` — gỡ máy 404/410, giữ máy lỗi khác, log không endpoint | BV-GO-MAY, VS-GO-MOI-LOI, VS-LOG-MAY |
| `duLieu.xoaMay` / `dsMay` / `ghiMay` — máy của chính mình | BV-CHU-XOA, BV-CHU-DS, BV-CHUYEN-CHU |
| `thietBi.docWebPush` — endpoint hợp lệ, một hàm chung | BV-KIEM-ENDPOINT, BV-DOC-WEBPUSH-CHUNG |
| `duong` POST /may — ten_may ≤ 40 | VS-TEN-MAY-41 |
| `duLieu.ghiMay` — tối đa 10 máy / người | VS-TOI-DA-11, BV-TOI-DA |
| `duong.quetSau` — chỉ lần ghi < 400, nhịp tom-tat | BV-MOC-400, VS-MOC-GET, BV-NHIP |
| `index.js` — móc đứng TRƯỚC route /api | BV-MOC-INDEX, VS-MOC-SAU-ROUTE |
| `sw.js` — push + notificationclick, chỉ mở url cùng gốc, tag, focus cửa sổ | BV-SW-PUSH, VS-SW-GOC, VS-SW-TAG, BV-SW-FOCUS |
| `baoDienThoaiTinh.js` — hướng dẫn iPhone / iPad, loaiHien | BV-IPHONE-STANDALONE, VS-IPAD-CHAM, BV-LOAI-HIEN |
| `Layout.jsx` / `BaoDienThoai.jsx` — nút mở hộp, Tắt = xoá + unsubscribe | BV-HOP-LAYOUT, BV-TAT-UNSUB |

Tên đột biến (40): BV-GIANH BV-NGUOI-DUYET VS-VAI-TRO-CHU VS-NV-CAN-DUYET BV-LOAI-TIN BV-NGUOI-KHOA BV-PHIEU-KHO BV-DON-DANG-LAM VS-DON-CHUA-TRA
VS-CUA-SO-16 VS-CUA-SO-14 VS-NOI-DUNG-MA VS-URL-DUYET BV-GO-MAY VS-GO-MOI-LOI VS-LOG-MAY BV-CHU-XOA BV-CHU-DS BV-CHUYEN-CHU BV-KIEM-ENDPOINT
VS-TEN-MAY-41 BV-SAP-CO VS-TOI-DA-11 BV-TOI-DA BV-LOAI-VAI-TRO BV-MOC-400 VS-MOC-GET BV-NHIP BV-MOC-INDEX VS-MOC-SAU-ROUTE BV-DOC-WEBPUSH-CHUNG
BV-SW-PUSH VS-SW-GOC VS-SW-TAG BV-SW-FOCUS BV-IPHONE-STANDALONE VS-IPAD-CHAM BV-LOAI-HIEN BV-HOP-LAYOUT BV-TAT-UNSUB

Kết quả: lượt 1 (bài 752c0e64) đối chứng xanh 72/0, **39/40 bắt** — SỐNG VS-CUA-SO-14 (ca N17 đặt đúng 14 phút, `>=` vẫn khớp ở biên). Sửa bài
(40de8ea5): N17 dời về 14 phút 30 giây (trong) / 15 phút 30 giây (ngoài), VS-CUA-SO-21 đổi thành VS-CUA-SO-16. Chạy lại hai đột biến: đối chứng
72/0, **BẮT VS-CUA-SO-16, BẮT VS-CUA-SO-14 — 2/2**. Tổng: 40/40 bắt.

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
