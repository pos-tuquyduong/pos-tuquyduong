# DONG-Y-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (02.12.2026)
- Nhánh: `viec/DONG-Y-1`; cây sạch (không dòng sửa dở).
- `git rev-parse --short HEAD FETCH_HEAD`: HEAD `4ae8379` · FETCH_HEAD `4ae8379` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  4ae8379 PHIEU: DONG-Y-1 — ghi khach dong y Chinh sach rieng tu khi dang ky App (bang chi them dong + dong_y_chinh_sach / dong_y_phien_ban / POST /toi/dong-y) (Opus, cho duyet ke hoach) — chu quan dong y 02.12 17:27 — chat ban 45
  9d63f72 Merge pull request #131 from pos-tuquyduong/viec/GIAO-DIEN-5
  28b2214 GIAO-DIEN-5: chep lai SO CA thu_GIAODIEN2 (107 → 109) sau ghep main — cong chay PR #131 do A16, khong doi code — chat ban 44
  ```

## Bước 2–3
- Đã đọc phiếu, CLAUDE.md, LUAT_XAY_APP.md, KHUON_LOI.md và code thật (danh sách file + dòng trong `ke_hoach.md` mục 1).
- Ba thư phiếu dẫn (`claude/TRA_LOI_POS_02122026c.md`, `…b.md`, `claude/YEU_CAU_*_02122026.md`) KHÔNG có trong kho (thư mục `claude/` không tồn tại) —
  kế hoạch bám đúng tên trong phiếu (`dong_y_chinh_sach`, `dong_y_phien_ban`, `POST /toi/dong-y` `{ phien_ban }`, `YEU_CAU_KHONG_HOP_LE`, `CHUA_DONG_Y`).
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **Chờ duyệt kế hoạch** → dừng ở bước 3.

## Câu hỏi
Q1–Q2 (`ke_hoach.md` mục 7): chủ quán ĐÃ TRẢ LỜI 02.12 19:15 (phiếu, commit 6b59a859) — Q1 một luật "chỉ ghi khi lớn hơn" cho cả ba cửa · Q2 không
trigger. Không còn câu hỏi mở.

Q3 (06.12.2026, máy — vòng ghép main chat bàn 47 giao) — MÁY KHÔNG GHÉP ĐƯỢC, DỪNG:
- Người gác chặn đúng hai lệnh cần cho bước 1 của vòng ghép:
  `git fetch origin main` → `[GIT-KEO] kéo nhánh chỉ đúng hai dạng: git fetch [-q] origin viec/<MÃ> … (merge, rebase vẫn cấm)`;
  `git merge …` nằm trong danh sách cấm (`[GIT-LENH] … gộp là việc của chủ quán`, `tu_chay/nguoi_gac.js:60`; `Bash(git merge *)` bị từ chối,
  `tu_chay/cai_dat.js:28`); `gh api …/compare` để chỉ XEM main cũng bị chặn (`[B-CHUONGTRINH] … gh`). CLAUDE.md §6 cũng ghi "không `git merge`".
  Máy không lách (luật cứng của /lam-viec). Lần ghép trước (69b6312) cũng do chat bàn 45 làm, không phải máy.
- ĐỀ XUẤT (bạn chỉ cần xác nhận): chat POS làm ĐÚNG bước 1 như lần 69b6312 — `git merge origin/main` vào `viec/DONG-Y-1`, gỡ xung đột giữ ĐỦ hai phía
  (cửa /api/kh, `backup.js` BACKUP_TABLES + BANG_KHONG_KHOI_PHUC, hợp đồng: lấy bản v36 của main rồi thêm lại phần DONG-Y-1 với số TẠM), build dist, push.
  Sau đó dán `/lam-viec DONG-Y-1 tiep` — máy làm bước 2–3 của vòng ghép: rà K4 cửa mới của main (đăng ký `ma_gioi_thieu`, HO-SO-2, XOA-TK-1),
  sửa bài thử khoá danh sách trường (§6.7) + SỐ CA, `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay`, HEAD ĐÃ KIỂM, báo cáo.
  Cách khác: chủ quán cho máy một lần ngoại lệ người gác cho `git fetch origin main` + `git merge --no-edit FETCH_HEAD` (sửa `tu_chay/`, đóng băng
  tới khai trương — mình KHÔNG đề xuất cách này).

## Phát hiện
- Xoá khách (dọn khách thử `server/utils/donThu.js:42–58`, xoá khách trắng `server/routes/registrations.js:36`, khôi phục Excel `pos_customers`) để lại dòng
  `pos_kh_dong_y` mồ côi theo `khach_id` — chủ ý (chủ quán 02.12: giữ dòng đồng ý, chỉ id). id AUTOINCREMENT nên không trỏ sang khách khác.
- (soát vòng 3) Khôi phục `pos_customers` từ file của KHO KHÁC hoặc file sửa tay: `server/utils/khoiPhuc.js` thucHien chèn lại `id` y như file → dòng đồng ý
  cũ có thể gắn sang người khác. Chỉ chủ quán khôi phục được (owner), rủi ro thấp; không sửa (ngoài mục tiêu phiếu).
- (soát vòng 1–3) `POST /toi/dong-y` không giới hạn số lần gọi; POS không biết bản hiện hành nên khách tự gửi 9999 thì `/toi` báo đã đồng ý mọi bản sau.
  Đúng phiếu (App KH giữ số bản; mỗi khách chỉ ghi cho chính mình, tối đa 9999 dòng). Báo chủ quán để biết.

## Soát kế hoạch (agent phụ, 4 câu)
- Ngoài Phạm vi: không. Ngắn hơn: thiết kế đã tối thiểu. Thiếu: D4, ca chữ hợp đồng v27, T2h (khách cũ cùng giao dịch), danh sách bài KH-*. Song song: lỗi phạm vi
  biến `t` (ReferenceError cho mọi khách mới) + dòng mồ côi khi xoá khách. ĐÃ SỬA hết vào `ke_hoach.md`.

## Bước 4–6 (làm tiếp sau khi duyệt, 02.12.2026)
- Kéo nhánh: 51a73897 → 6b59a859 (hook mở phiên). Bài thử viết TRƯỚC: `cong_cu/thu_DONGY1.js` (c6026c30) — trên gốc 4 đạt · 31 hỏng.
- Bằng chứng đỏ + `SỐ CA`: `bang_chung_do.txt` (4 bài: thu_DONGY1 39 sau soát vòng 2 (35 → 37 → 39) · thu_HOPDONG_KH 128 · thu_KH1 157 · thu_ANHMON2 26 — cả 3 bài cũ sửa đều ĐỎ trên gốc →
  bài sửa thường LUAT §6.8, không cần `## Bài thử cũ sửa`).
- Code: `server/nang_cap/048_dong_y_chinh_sach.js` (16 dòng) · `server/utils/dongY.js` (28) · `server/utils/maKhach.js` (+9 −2) · `server/routes/kh/index.js` (+17 −2) ·
  `server/routes/backup.js` (+2) = 72 dòng thêm (`git diff --numstat 4ae83794^ HEAD -- server/`, sau vòng sửa 4; ngân sách ~120). `HOP_DONG_API_KH.md` v27 TẠM. `kiem_tra_truoc_khi_giao.js` +1 dòng đăng ký bài.
- `npm test -- --day-du`: số cuối ghi ở mục "Vòng sửa 4" dưới (lần đầu PASS 157 · FAIL 0 · CẢNH BÁO 1 — cảnh báo có sẵn trước việc này). Không đụng `client/src` → không build.
- Bộ kiểm bắt ĐÚNG (K8): `thu_KHO1` B7 — chú thích bước 048 có chữ câu xoá viết thẳng → viết lại chú thích (952ce38e), không đụng phép kiểm.
- K3: bản đầu T4c (10 lần gửi song song) KHÔNG lộ được khe đua — kho thử cục bộ chạy yêu cầu nối nhau, đột biến "đọc rồi mới ghi" SỐNG. Thêm RÀO tất định
  (10 câu đọc MAX cùng chờ rồi mới chạy, 21dc3be7) → đột biến BẮT 3/3 lần chạy riêng.

### Chỗ vá → đột biến (`python3 viec/DONG-Y-1/dot_bien.py` — sau vòng sửa 4: xem kết quả ở mục "Vòng sửa 4")
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| maKhach.js ghi `dang_ky` / `dang_nhap` trong giao dịch | BV-GHI-DANG-KY · VS-GHI-SAU-COMMIT · VS-NGUON-DANG-KY · VS-TRUNG-LA-MOI | T2a · T2i · T3a · T3f |
| maKhach.js kiểm kiểu cùng chỗ XUNG_HO_SAI | BV-KIEM-KIEU · VS-KIEM-SAU-LUOT | T2c |
| dongY.js `chuanPhienBan` | VS-NHAN-CHUOI | T2c |
| dongY.js điều kiện "lớn hơn" trong câu INSERT | BV-CHAN-NHO-HON · VS-CHONG-GHI-DOI · VS-DOC-ROI-GHI · VS-DOC-ROI-GHI-2 | T3a · T3a · T4c · T4c |
| sổ chỉ-thêm (một nơi ghi) | VS-UPDATE-BANG · VS-DELETE-BANG | T1b |
| index.js POST /toi/dong-y khách từ token | VS-KHACH-TU-THAN | T4e |
| index.js /toi `dong_y_phien_ban` của chính khách, hoSo không đổi | BV-TOI · VS-TOI-ID-TU-QUERY · VS-HOSO-CO-TRUONG | T2a · T4f · T5a |
| backup.js BACKUP_TABLES + BANG_KHONG_KHOI_PHUC | BV-SAO-LUU-XUAT · BV-SAO-LUU-KHOI-PHUC | T6a |

Tên đột biến (19): BV-GHI-DANG-KY, VS-GHI-SAU-COMMIT, BV-KIEM-KIEU, VS-KIEM-SAU-LUOT, VS-NGUON-DANG-KY, VS-TRUNG-LA-MOI, VS-NHAN-CHUOI, BV-CHAN-NHO-HON, VS-CHONG-GHI-DOI,
VS-DOC-ROI-GHI, VS-DOC-ROI-GHI-2, VS-UPDATE-BANG, VS-DELETE-BANG, VS-KHACH-TU-THAN, VS-TOI-ID-TU-QUERY, BV-TOI, VS-HOSO-CO-TRUONG, BV-SAO-LUU-KHOI-PHUC, BV-SAO-LUU-XUAT.

## Soát độc lập — vòng 1 (agent /ra-soat, 02.12.2026) — báo cáo chép nguyên
```
KHÔNG ĐẠT (một lỗi K3 nhẹ, không đụng tiền / bảo mật — xử lý được bằng vòng sửa theo LUAT §6.5)

LỖI TÌM ĐƯỢC:
- cong_cu/thu_DONGY1.js:217-224 (T2g) + viec/DONG-Y-1/dot_bien.py dòng VS-NGOAI-GIAO-DICH — K3 (bài báo xanh oan).
  - T2g cho commit ném lỗi rồi kiểm "không có dòng". Một bản vá ghi ngoài giao dịch nhưng đặt SAU `tx.commit()` sẽ lọt qua mọi ca. Tôi chép server/ ra
    thư mục nháp, sửa maKhach.js để `await tx.commit();` đứng trước rồi mới tới `ghiDongY(require('../database'), …)`, chạy
    `node cong_cu/thu_DONGY1.js --may-chu <nháp>/server` → 35 đạt · 0 hỏng (SỐNG).
  - Đột biến VS-NGOAI-GIAO-DICH (ghi bằng module database TRƯỚC commit) bị bắt vì một lý do khác: `HTTP 409 · KHO_BAN` — kho thử bị khoá vì giao dịch
    đang giữ quyền ghi, không phải vì "còn sót dòng sau khi commit hỏng". Mục D3 "ghi ngoài giao dịch tạo khách" chỉ bắt được nhờ kho thử khoá ghi.
  - Cách sửa gọn: thêm một ca cho câu `INSERT INTO pos_kh_dong_y` trong giao dịch ném lỗi một lần, rồi kiểm 500, KHÔNG có khách, mã chưa `dung_luc`.
    Thêm đột biến dạng "ghi sau commit" vào dot_bien.py.
- viec/DONG-Y-1/ke_hoach.md bảng ca T3d ghi "qua `POST /api/pos/customers-v2` thật", phiếu D1 ghi "(customers-v2)". Bài thật cong_cu/thu_DONGY1.js:263 gọi
  `POST /api/pos/customers` (customers.js:330; customers-v2 gắn ở /api/pos/v2/customers, server/index.js:112). Hai đường cùng gọi `taoKhach`, phủ tương
  đương, nhưng hồ sơ lệch code — K1 nhẹ.
- HOP_DONG_API_KH.md, Ghi chú v27, gạch con thứ hai: "Khách cũ: đúng → ghi `dang_nhap`" chưa nêu luật Q1 (chỉ ghi khi LỚN HƠN) — K1/K4 nhẹ.
- viec/DONG-Y-1/trang_thai.md "Bước 4–6", dòng "Code:" ghi 048 "17 dòng", dongY.js "31"; `wc -l` cho 16 và 29 — K1 nhẹ.

NGHI NGỜ:
- server/nang_cap/048_dong_y_chinh_sach.js:3 viện lý do "khoá ngoại sẽ chặn khôi phục Excel". `grep foreign_keys server` → 0 chỗ bật PRAGMA. Lý do này
  chưa có căn cứ; quyết định không dùng khoá ngoại vẫn đúng nhờ lý do (ii) (xoá tài khoản giữ dòng).
- POST /toi/dong-y không giới hạn số lần gọi, POS không biết bản hiện hành — khách tự gửi 9999 thì /toi báo đã đồng ý mọi bản sau. Chủ ý của phiếu (App
  giữ số bản), mỗi khách chỉ ghi cho chính mình, tối đa 9999 dòng / khách. Báo để chủ quán biết.
- Số 9999 ở hai chỗ: CHECK trong 048:12 và PHIEN_BAN_TOI_DA ở dongY.js:9 — bước nâng cấp không đọc được hằng số nên chấp nhận được.

8 mục: (1) K3 bang_chung_do 4 · 31 trên gốc; 4 ca xanh trên gốc là ca "phải KHÔNG X"; kiểm hành vi, không marker; lỗ "cùng giao dịch" (LỖI 1).
(2) K4 xacMinhMa 1 nơi gọi; hoSo 4 chỗ, chỉ /toi đổi (T5a); pos_kh_dong_y đúng 3 file; khoiPhuc.js:69 chặn bằng BANG_KHONG_KHOI_PHUC; donThu.js:308,
registrations.js:36 để dòng mồ côi (chủ ý); không chỗ nào chưa xử lý. (3) K5 không chặn oan: T2b, T2f, T2c, T7, T3b, T3d, MATKHAU1, SAOLUU2; `t.trung`
→ dang_nhap đúng lôgic, không ca riêng. (5) không đụng tiền. (6) không sửa client/src. (8) gọn; rườm nhỏ: maKhach.js:212 `let laMoi = !khach` → `false`;
PHIEN_BAN_TOI_DA export không ai dùng.

NGHIỆM THU: 10/10 mục có bằng chứng (D4 tính phần đã tới bước) · mục thiếu: không. Nhưng D3 "ghi ngoài giao dịch" bắt sai lý do — LỖI 1.

CHƯA SOÁT ĐƯỢC: hành vi trên Turso thật (INSERT…SELECT song song qua mạng, khoá ghi, khoá ngoại); không chạy --day-du và cong.js chay; không đọc được
ba thư claude/…; không soát App KH.

BÀI HỌC:
- KHOÁ: ca "cùng giao dịch" phải làm hỏng CHÍNH câu ghi bên trong giao dịch, không chỉ commit. Đột biến "ghi ngoài giao dịch" phải có dạng "ghi SAU
  commit". Đột biến BẮT phải khớp lý do, không chỉ khớp tên ca (mẫu `✗ T2[gh] ` khớp nhưng lý do là 409 KHO_BAN).
- NGUYÊN TẮC (K3): "ghi trong cùng giao dịch" có hai cách vi phạm — trước commit bằng kết nối khác (kho thử tự khoá → BẮT oan lý do) và sau commit (SỐNG).
- NGUYÊN TẮC (K1): đổi đường gọi trong bài thử thì sửa luôn ke_hoach / trang_thai cùng commit.
```

## Soát độc lập — vòng 2 (agent /ra-soat) — báo cáo chép nguyên (phần kết luận)
```
KHÔNG ĐẠT (nhẹ). Code máy chủ đúng, không đụng tiền, không có lỗ thật. Còn 2 khe bài thử (một khe thuộc luật bảo mật §4) và hồ sơ còn sót.
Ba lỗi vòng 1: K3 "cùng giao dịch" ĐÃ SỬA ĐÚNG (T2i thu_DONGY1.js:66-67, :235-244; VS-GHI-SAU-COMMIT dot_bien.py:27-31 bắt đúng lý do; tự dựng
"nuốt lỗi" → T2i BẮT, "ghi trước giao dịch cho khách cũ" → T2h BẮT). Hồ sơ: T3d ke_hoach:88, v27 "đúng VÀ lớn hơn", số dòng 16/29 — đã đúng; còn sót (3, 4).

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_DONGY1.js (không có ca) — K3 / LUAT §4 "khách A đọc của khách B": sửa index.js:238 thành
   `docDongY({ queryOne }, req.query.khach_id ?? req.khach.id)` → 37 · 0 SỐNG. T4e chỉ khoá chiều GHI; thu_KH1 E1 thử ?sdt / ?phone, không ?khach_id.
   Sửa: T4e thêm GET /toi?khach_id=<B>&id=<B> bằng token A, phải trả số của A + đột biến VS- tương ứng.
2. server/utils/maKhach.js:216 `laMoi = !t.trung` — K3, nhánh không ca: đột biến `laMoi = true` → SỐNG. Chỉ sai nhãn nguon khi đua. Sửa: chèn khách cùng SĐT
   trong lúc giao dịch chạy (bọc beginTransaction như T2g); không làm được thì CHƯA KIỂM.
3. viec/DONG-Y-1/ke_hoach.md — K4 / K1: :106 còn VS-NGOAI-GIAO-DICH … T2g; :83 T2g còn "(ghi ngoài giao dịch thì dòng còn sót)" (vòng 1 chứng minh sai);
   bảng ca thiếu T2i, T3e; :124 "quầy customers-v2 … ca T3d" (T3d là /api/pos/customers, customers-v2 là T3e); bảng đột biến 12 tên, dot_bien.py 16.
4. viec/DONG-Y-1/trang_thai.md:33 — K1: còn "thu_DONGY1 35", SỐ CA là 37.
5. cong_cu/thu_DONGY1.js:231 — K3 nhẹ: tên T2g "(ghi trong CÙNG giao dịch)" nói quá — T2g một mình không phân biệt "ghi sau commit" (T2i làm).

NGHI NGỜ: ghi bằng module TRƯỚC commit đỏ vì KHO_BAN ở kho cục bộ, Turso chưa đo → CHƯA KIỂM. 048:4 "libsql bật khoá ngoại": đo PRAGMA foreign_keys
cục bộ → 1, Turso chưa đo. POST /toi/dong-y không giới hạn lượt (≤ 9999 dòng / khách, chỉ của mình) — báo chủ quán.
NGHIỆM THU: 10/11 mục có bằng chứng · mục thiếu: không (D4 /soat-bao-mat, cong.js chay: chưa tới bước).
CHƯA SOÁT ĐƯỢC: Turso thật; ba thư claude/…; App KH / iPhone; nhánh XOA-TK-1 chưa gộp (T1b sẽ bắt nếu thêm DELETE vào bảng).
Đơn giản: ghiDongY trả boolean không ai dùng; index.js:249 `!phienBan` vs maKhach.js:191 `??` — một dạng; docDongY viết gọn `r?.n == null ? null : Number(r.n)`.
BÀI HỌC:
- KHOÁ: thêm trường vào câu trả có token → ca ĐỌC chéo A/B (khach_id / id / sdt trên query) + đột biến "lấy id từ query"; ca ghi A/B không thay được.
- NGUYÊN TẮC (K4): sửa theo lời soát → grep tên cũ (VS-NGOAI-GIAO-DICH, T2g, "customers-v2") trong ke_hoach / trang_thai, không chỉ dòng soát trích.
- NGUYÊN TẮC (K3): nhánh rẽ theo kết quả hàm dùng chung (`t.trung`) mà đổi nhãn ghi sổ → ca riêng hoặc ghi CHƯA KIỂM.
```

## Soát độc lập — vòng 3 (agent /ra-soat) — báo cáo chép nguyên (phần kết luận)
```
KHÔNG ĐẠT (chỉ có lỗi NHẸ, không đụng tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không đụng file Cấm. Theo LUAT §6.5 → vòng sửa 4 rồi
chat soát thay). Ba lỗi vòng 2 đã sửa đúng: thu_DONGY1 39 · 0 trên vá; 4 · 35 trên gốc 6b59a859; dot_bien 18/18 BẮT (VS-TRUNG-LA-MOI → T3f dang_ky,
VS-TOI-ID-TU-QUERY → T4f trả 7, VS-GHI-SAU-COMMIT → T2i khách true).

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_DONGY1.js:81-92 (rào T4c) — K3 — NHẸ: rào chỉ giữ câu có chữ `MAX(phien_ban)` (dòng 84). Bản vá sai "đọc rồi mới ghi" với câu đọc khác
   (`SELECT phien_ban … ORDER BY phien_ban DESC LIMIT 1`, kiểm `>=`, rồi INSERT … VALUES) trong ghiDongY → 39 · 0 SỐNG. Code máy chủ vẫn ĐÚNG; lỗ ở bài
   thử. Sửa: rào giữ MỌI câu đọc có `FROM pos_kh_dong_y` ở cả db.queryOne và db.query; thêm VS-DOC-ROI-GHI-2 dùng câu đọc ORDER BY … LIMIT 1.
2. viec/DONG-Y-1/bang_chung_do.txt (dòng ✗ của T2g) — K1 / A16 — NHẸ: dòng ghi "(tên cũ — nay: …)" là sửa tay, không phải đầu ra máy; tiêu đề khối
   "31 dòng giữ từ lần chạy 21dc3be7 — cùng ca, cùng kết quả" nhưng tên ca đã đổi. Sửa: dán lại nguyên đầu ra lần chạy trên gốc.
3. viec/DONG-Y-1/ke_hoach.md — K4 / K1 — NHẸ: :71 cờ `--goc` (thật `--may-chu`, thu_DONGY1.js:20); :76, :137 còn ca T1c (đã gộp vào T1b,
   thu_DONGY1.js:179); :46 `let laMoi = !khach` (code `let laMoi = false`, maKhach.js:212); :98 nói T5a canh cả mat-khau (T5a chỉ xac-minh + PUT /toi;
   mat-khau dùng chung hoSo — VS-HOSO-CO-TRUONG phủ gián tiếp); :123 BV-TOI bắt ở "T2a, T5a" (T5a không bắt BV-TOI).
4. viec/DONG-Y-1/trang_thai.md:35 — K1 — NHẸ: dongY.js (29) / index.js (+16) — thực tế 28 / +17 sau bf0db18c, "≈ 75" lệch; :37 PASS 157 ghi trước các vòng sửa.
5. server/nang_cap/048_dong_y_chinh_sach.js:4 — LUAT §3 "không chú thích số dòng cứng" — NHẸ: "chú thích dòng 5" → nêu tên hàm thucHien.

NGHI NGỜ: T1b quét theo mẫu chữ — không bắt `UPDATE OR IGNORE pos_kh_dong_y` hay tên bảng ghép từ biến (đường xoá chung khoiPhuc.js do T6a canh).
ke_hoach.md:139 "dòng không bao giờ trỏ sang khách khác" chỉ đúng khi file khôi phục pos_customers lấy từ chính kho này (khoiPhuc.js chèn lại id y file) —
ghi Phát hiện. POST /toi/dong-y không giới hạn lượt (chủ ý phiếu) — báo chủ quán. 9999 ở hai chỗ — chấp nhận.
NGHIỆM THU: 10/11 mục có bằng chứng · mục thiếu: D4 (chưa tới bước; agent không chạy xong --day-du).
CHƯA SOÁT ĐƯỢC: --day-du (chạy chưa ra kết quả); Turso thật; ba thư claude/; App KH / iPhone; nhánh XOA-TK-1 chưa gộp.
Đơn giản: khối mô tả T2g/T2i và ghi chú dot_bien.py dài vì kể lịch sử soát; bảng ca ke_hoach không theo thứ tự (T3f, T4f trước T3d).
BÀI HỌC:
- KHOÁ (K3): rào đua phải giữ MỌI câu đọc chạm tới bảng (khớp tên bảng), không khớp đúng câu SQL của bản vá; kèm đột biến "đọc rồi mới ghi" viết câu
  SQL khác hẳn bản vá.
- NGUYÊN TẮC (K1 / A16): bang_chung_do.txt chỉ chứa đầu ra máy in ra, không sửa tay dòng ✗. Đổi tên ca → chạy lại trên gốc, dán lại nguyên đầu ra.
- NGUYÊN TẮC (K4): sau mỗi vòng sửa, grep hồ sơ tìm tên cờ, tên ca, số dòng code đã đổi — không chỉ chỗ người soát trích.
```
- Stop hook (02.12, trong lúc agent vòng 3 chạy --day-du song song): `thu_VOUCHER2` A4 đỏ một lần. Việc này không đụng voucher / client
  (`git diff --name-only 4ae83794^ HEAD -- client` rỗng). Chạy riêng 2/2 lần: 146 · 0. Xếp: đỏ thất thường khi máy bận (K3 "ca thời gian không chạy chung đợt nặng"),
  lần 3 trong `npm test` cuối của vòng 4.

## Vòng sửa 4 (LUAT §6.5 — soát vòng 3 chỉ còn lỗi NHẸ, máy sửa luôn, không gọi agent soát nữa)
- Lỗi 1 (K3 rào T4c): rào giữ MỌI câu đọc `FROM pos_kh_dong_y` qua `db.queryOne` lẫn `db.query` (06bc5233); đột biến mới VS-DOC-ROI-GHI-2 (câu đọc
  `ORDER BY … LIMIT 1`) — bản rào cũ để SỐNG (agent soát vòng 3 dựng), bản rào mới BẮT.
- Lỗi 2 (A16): `bang_chung_do.txt` khối thu_DONGY1 thay bằng NGUYÊN đầu ra lần chạy gốc 02.12 20:36 (bản bài 06bc5233): 4 đạt · 35 hỏng.
- Lỗi 3 (K4 hồ sơ): `ke_hoach.md` — cờ `--may-chu`, bỏ ca T1c (gộp vào vế 2 của T1b), `let laMoi = false`, T5a không phủ mat-khau trực tiếp, BV-TOI bắt ở
  T2a / T2b, sắp bảng ca theo thứ tự, bảng đột biến 19 tên. Grep thêm: `T1c`, `--goc`, `laMoi = !khach` → 0 chỗ còn lại ngoài phần chép báo cáo soát.
- Lỗi 4 (K1 số): số dòng code (16 / 28 / +9 / +17 / +2 = 72, `git diff --numstat`); số `--day-du` ghi lại dưới.
- Lỗi 5 (LUAT §3): chú thích 048 nêu tên hàm `thucHien`, bỏ số dòng cứng (4c5791e2).
- Kết quả sau vòng 4: `node cong_cu/thu_DONGY1.js` 39 đạt · 0 hỏng (gốc 4 · 35) · `python3 viec/DONG-Y-1/dot_bien.py` ĐỐI CHỨNG xanh 39 · 0, ĐỘT BIẾN 19/19 bị bắt ·
  `npm test -- --day-du` PASS 157 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn trước việc này; `thu_VOUCHER2` xanh lần 3/3 khi chạy riêng đợt).

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
`/soat-bao-mat` (bước 8b — phiếu `## Soát bảo mật: có`). Mốc 4ae83794^..HEAD (28 commit). Bước 2 (subagent tìm lỗ, chỉ đọc) nộp báo cáo; số lỗ hổng
trước lọc: 0 → không cần bước 3 (lọc báo nhầm); sau lọc: 0. Báo cáo chép nguyên văn:

```
## Kết quả soát bảo mật DONG-Y-1 (nhánh viec/DONG-Y-1, mốc 4ae83794^..HEAD)

**Không có lỗ hổng** đạt ngưỡng tin cậy để báo (không có mục HIGH hay MEDIUM nào).

### Những gì đã kiểm (đọc trong lượt này)
1. Khách chỉ ghi và đọc cho chính mình. POST /toi/dong-y nằm ở server/routes/kh/index.js:246, sau router.use(xacThucKhach) ở dòng 216 — cần token khách.
   Mã khách lấy từ req.khach.id; từ thân chỉ đọc phien_ban. GET /toi (dòng 225) đọc docDongY(..., req.khach.id). Không tham số nào trỏ sang khách khác.
2. Đường đăng ký và đăng nhập (server/utils/maKhach.js khoảng 188–220): sổ ghi cho kh.id, tra lại theo sdt trong giao dịch, chỉ sau khi mã OTP đúng (dung)
   và mã đã bị chiếm (changes === 1). Không ghi được cho SĐT mà mình không có mã.
3. Lộ việc SĐT đã là khách qua mã lỗi mới? YEU_CAU_KHONG_HOP_LE chỉ trả trong nhánh dung && !khach; mã sai thì tăng so_lan_thu, trả MA_SAI. Kẻ không có mã đúng
   không phân biệt được; không mở đường đoán mã không bị đếm lượt. Cùng khuôn XUNG_HO_SAI / DIA_CHI. Người có mã đúng vốn là chủ SĐT.
4. Kiểu dữ liệu lạ vào SQL: chuanPhienBan (server/utils/dongY.js:13) chỉ nhận số nguyên thật 1…9999; mọi câu SQL trong dongY.js dùng tham số `?`; bảng 048 có
   CHECK cho phien_ban và nguon.
5. Ghi đôi / gửi cùng lúc: INSERT … SELECT … WHERE ? > COALESCE((SELECT MAX…),0) là một câu ghi, điều kiện trong câu; đường đăng nhập chạy trong giao dịch đã
   chiếm mã. Nếu lọt, tệ nhất là thêm một dòng bằng chứng của chính khách — không tiền, không vượt quyền.
6. Sao lưu / khôi phục (server/routes/backup.js): pos_kh_dong_y vào BACKUP_TABLES và BANG_KHONG_KHOI_PHUC; bảng chỉ khach_id, số bản, giờ, nguồn.
7. Lộ dữ liệu: câu trả chỉ thêm dong_y_phien_ban của chính khách; lỗi máy chủ qua loiMayChu sẵn có.
8. Phần còn lại là tài liệu và bài thử — ngoài phạm vi tìm lỗ.

### Chưa kiểm
- Không chạy máy chủ, không thử khai thác thật — kết luận dựa trên đọc code.
- Chưa đọc lại bên trong xacThucKhach (middleware có từ trước, PR không đổi), mặc định nó gắn req.khach đúng theo token.
```
Ghi chú máy: phần "khách A đọc / ghi của khách B" đã có ca chạy thật (T4e ghi, T4f đọc) + đột biến VS-KHACH-TU-THAN, VS-TOI-ID-TU-QUERY (BẮT).

SOÁT BẢO MẬT: ĐẠT

## Cổng
`node tu_chay/cong.js chay . 4ae83794^ HEAD viec/DONG-Y-1` ở HEAD 3d52d7d2, cây sạch:
```
· CẢNH BÁO A16: `cong_cu/thu_HOPDONG_KH.js` chạy trên gốc in 125 ca ≠ 128 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```
Giải thích cảnh báo A16 (đã xem lại bằng chứng): bài không dừng sớm. Hợp đồng GỐC chưa có cửa `POST /toi/dong-y` → vòng [I2] "gọi TỪNG cửa" ít ca hơn
(không gọi cửa mới), ca chữ v27 vẫn chạy. `bang_chung_do.txt` ghi gốc 124 đạt · 1 hỏng = 125, HEAD 128 — đúng số cổng đo.

## Nghiệm thu — đếm từng mục
- A1 bảng chỉ-thêm, 5 cột, chỉ mục, không SĐT / tên → T1a (cột + chỉ mục + CHECK), T1b (quét: không UPDATE / DELETE / REPLACE / DROP) · VS-UPDATE-BANG, VS-DELETE-BANG BẮT.
- A2 một hàm đọc + một hàm ghi, ba cửa gọi chung → `server/utils/dongY.js` docDongY / ghiDongY; T1b vế 2 (tên bảng chỉ ở 048, backup.js, dongY.js).
- B1 xac-minh `dong_y_chinh_sach` → T2a (dang_ky đúng số, giờ getNow), T2b (không trường), T2c (9 giá trị sai → 400, không tạo khách, không tốn lượt, mã dùng lại),
  T2d, T2e, T2f (1 / 9999), T2g / T2h / T2i (cùng giao dịch, mới + cũ), T3a (dang_nhap, Q1 chỉ khi lớn hơn), T3b (khách cũ gửi sai → bỏ qua), T3c (trường lạ), T3f (trùng).
- B2 `GET /toi` `dong_y_phien_ban` số | null, không vào hoSo → T2a, T2b, T4a, T4f (đọc chéo A/B), T5a (xac-minh / PUT /toi không có).
- B3 `POST /toi/dong-y` → T4a (lớn hơn / bằng / nhỏ hơn), T4b (sai kiểu, ngưỡng), T4c (10 lần song song → 1 dòng, rào tất định), T4d (401), T4e (A ghi cho B).
- B4 hợp đồng v27 + BAO_APPKH → `HOP_DONG_API_KH.md` (bảng cửa, Ghi chú v27, Đã hẹn `CHUA_DONG_Y`, JSON, nhật ký); `thu_HOPDONG_KH` ca v27 + THAN, 128 · 0; `viec/DONG-Y-1/BAO_APPKH.md`.
- C1 sao lưu → `server/routes/backup.js` BACKUP_TABLES + BANG_KHONG_KHOI_PHUC; T6a (xuất có trang; khôi phục có trang → 400, sổ không đổi); `thu_SAOLUU2` D2c xanh (trong npm test).
- D1 `cong_cu/thu_DONGY1.js` đỏ trên gốc (4 · 35), đủ ca phiếu kê: có trường T2a · không trường T2b · sai kiểu T2c · khách cũ sai T3b · lớn / bằng / nhỏ T4a · song song T4c ·
  401 T4d · A/B T4e (+ đọc T4f) · khách quầy tạo T3d (POST /api/pos/customers) + T3e (customers-v2) · ngưỡng T2f, T2c, T4b.
- D2 K5 không bị chặn → T2b, T7, T3b, T3d, T3e, T2c (mã dùng lại); `npm test --day-du` PASS 157 · FAIL 0 (gồm KH1, KHAPI2/3, KHSDT1, KHQUAY1/2, MATKHAU1, KHACHAPP1,
  SAOLUU2, HOPDONG_KH, ANHMON2).
- D3 đột biến VS + BV, đối chứng → `python3 viec/DONG-Y-1/dot_bien.py`: ĐỐI CHỨNG 39 · 0, 19/19 BẮT; đủ 8 loại phiếu kê (bỏ ghi đăng ký BV-GHI-DANG-KY · ngoài giao dịch
  VS-GHI-SAU-COMMIT · chuỗi "1" VS-NHAN-CHUOI · bỏ chặn nhỏ hơn BV-CHAN-NHO-HON · chống ghi đôi VS-CHONG-GHI-DOI / VS-DOC-ROI-GHI / -2 · khách từ thân VS-KHACH-TU-THAN ·
  kiểm sau lượt VS-KIEM-SAU-LUOT · UPDATE / DELETE VS-UPDATE-BANG / VS-DELETE-BANG).
- D4 → `/soat-bao-mat` ĐẠT (0 lỗ); `/ra-soat` 3 vòng + vòng sửa 4 (chat soát thay); `npm test --day-du` 157 · 0; `cong.js chay` ĐẠT. Không đổi giao diện quầy → không thử tay.
11/11 mục có bằng chứng.

## Báo cáo 7 mục
```
VIỆC:        DONG-Y-1 — ghi lại khách đồng ý Chính sách riêng tư khi đăng ký App (NĐ 356/2025)
ĐÃ SỬA:      server/nang_cap/048_dong_y_chinh_sach.js (mới) — bảng pos_kh_dong_y chỉ-thêm (CHECK phien_ban 1–9999, nguon 3 giá trị) + chỉ mục khach_id
             server/utils/dongY.js (mới) — chuanPhienBan, docDongY, ghiDongY (INSERT … SELECT … WHERE ? > MAX: chỉ ghi khi lớn hơn — chủ quán Q1)
             server/utils/maKhach.js xacMinhMa — nhận dongY; sai kiểu → YEU_CAU_KHONG_HOP_LE cùng chỗ XUNG_HO_SAI (khách mới); ghi dang_ky / dang_nhap TRONG giao dịch
             server/routes/kh/index.js — xac-minh truyền dong_y_chinh_sach; GET /toi dong_y_phien_ban; cửa mới POST /toi/dong-y (khách từ token)
             server/routes/backup.js — pos_kh_dong_y vào BACKUP_TABLES + BANG_KHONG_KHOI_PHUC
             HOP_DONG_API_KH.md v27 TẠM; kiem_tra_truoc_khi_giao.js đăng ký thu_DONGY1; thu_KH1 / thu_ANHMON2 / thu_HOPDONG_KH thêm trường / cửa / ca v27
BÀI THỬ:     chạy trên bản chưa vá → ĐỎ: thu_DONGY1 4 đạt · 35 hỏng (T1a…T7), thu_HOPDONG_KH 124 · 1 (v27), thu_KH1 156 · 1 (E1), thu_ANHMON2 25 · 1 (E6);
             sau khi vá → XANH: 39 · 0 · 128 · 0 · 157 · 0 · 26 · 0; đột biến 19/19 BẮT; npm test --day-du PASS 157 · FAIL 0; cổng ĐẠT
ĐÃ RÀ K4:    grep "pos_kh_dong_y" trong server/ → 3 file (048, backup.js, dongY.js) — T1b khoá; grep "xacMinhMa(" → 1 nơi gọi; grep "hoSo(" → 4 chỗ (xac-minh, mat-khau,
             PUT /toi, matKhau.js) không đổi, chỉ /toi thêm trường — T5a / VS-HOSO-CO-TRUONG; đường tạo khách: App T2*, quầy T3d, customers-v2 T3e, trùng T3f;
             đường xoá chung khoiPhuc.js thucHien → chặn bằng BANG_KHONG_KHOI_PHUC (T6a); donThu / registrations để dòng mồ côi (chủ ý, Phát hiện)
CHƯA KIỂM:   - Turso thật: INSERT…SELECT song song qua mạng (kho thử cục bộ chạy yêu cầu nối nhau — T4c dùng rào tất định thay), khoá ghi, khoá ngoại.
             - Ghi sổ bằng kết nối khác TRƯỚC commit: ở kho thử bị khoá ghi (409 KHO_BAN) nên đỏ; trên Turso chưa đo — chỉ bản "ghi sau commit" được khoá đúng lý do (T2i).
             - Ba thư claude/TRA_LOI_POS_02122026c.md, …b.md, YEU_CAU_*_02122026.md không có trong kho — tên làm theo phiếu, chưa đối chiếu "bảng tên chốt".
             - App KH / App iPhone (không thuộc kho này); gộp với nhánh XOA-TK-1 / THONG-BAO-1 / WALLET-1 chưa chạy thử (PHIEN_BAN 27 tạm, chat đánh lại khi gộp).
             - T1b quét theo mẫu chữ: không bắt `UPDATE OR IGNORE pos_kh_dong_y` hay tên bảng ghép từ biến.
             - Soát bảo mật chỉ đọc code, không thử khai thác trên máy chủ chạy thật.
GIT:         git log --oneline -2 lúc ghi báo cáo (trước commit ghi báo cáo này):
             3d52d7d2 DONG-Y-1: soat bao mat — 0 lo hong (truoc / sau loc), SOAT BAO MAT: DAT
             1ca76e97 DONG-Y-1: trang thai vong sua 4 (19/19 dot bien, --day-du 157 · 0), SOAT LAN CUOI: chat soat thay
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 4 · BỎ 4 — chi tiết ở ## Bài học
```

## Bài học
Sự cố của việc này (11.1): agent soát kế hoạch bắt lỗi phạm vi biến `t` (ReferenceError mọi khách mới); bộ kiểm đỏ vì kho nông (bad revision) → tải thêm lịch sử;
`thu_KHO1` B7 bắt chữ câu xoá trong chú thích bước 048 (bắt đúng — K8); T4c song song không lộ khe đua (cần rào) rồi rào quá hẹp (soát vòng 3); soát vòng 1:
T2g không bắt "ghi sau commit", đột biến bắt sai lý do (409); soát vòng 2: thiếu ca đọc chéo A/B qua query + nhánh `t.trung`; soát vòng 2–3: hồ sơ còn tên / số cũ,
bằng chứng sửa tay; tự ghi "403" cho CHUA_DONG_Y không có căn cứ (tự bắt, gỡ); `thu_VOUCHER2` đỏ một lần khi agent chạy --day-du song song; người gác chặn:
B-PHANTICH ×3 (nối lệnh), B-BIMAT-CHU ×2 (chạy bài có cụm bí mật chưa commit; ghi chữ cụm đó trong lệnh), B-CD-VITRI ×1, GIT-LENH ×1 (worktree).

KHOÁ (đã làm trong Phạm vi):
1. `cong_cu/thu_DONGY1.js` T2i — làm hỏng CHÍNH câu ghi sổ trong giao dịch (bọc tx.run), không chỉ commit; đỏ trên gốc, VS-GHI-SAU-COMMIT BẮT đúng lý do.
2. `cong_cu/thu_DONGY1.js` T4c rào tất định giữ MỌI câu đọc `FROM pos_kh_dong_y` (queryOne + query); VS-DOC-ROI-GHI + VS-DOC-ROI-GHI-2 BẮT.
3. `cong_cu/thu_DONGY1.js` T4f đọc chéo A/B qua query (`khach_id / id / sdt / phone`); VS-TOI-ID-TU-QUERY BẮT.
Đề xuất KHOÁ ngoài Phạm vi (máy không làm — chat soát duyệt):
- `tu_chay/` khuôn dot_bien chung (đóng băng tới khai trương → làm sau): mẫu BẮT phải khớp phần LÝ DO sau "—" của dòng ✗, không chỉ tên ca (vòng 1: `✗ T2[gh] ` khớp
  nhưng lý do là 409 KHO_BAN). Ca đỏ: đột biến đỏ vì lý do khác → dot_bien báo LẠC.
- `tu_chay/` bước 1.3 của /lam-viec: kho nông mà bộ kiểm cần lịch sử (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 đỏ vì `bad revision`) → luôn tải thêm lịch sử
  khi `is-shallow-repository` = true, không chỉ khi lệch hai phía. Ca đỏ: phiên mở nông, chạy npm test → đỏ 3 bài.

NGUYÊN TẮC (đề xuất thêm vào KHUON_LOI.md — ngoài Phạm vi, chat gộp; file gần trần `khuon_loi_toi_da` thì gộp vào K3 / K4 sẵn có):
1. K3 — "ghi trong CÙNG giao dịch" có hai cách vi phạm: ghi bằng kết nối khác TRƯỚC commit (kho thử tự khoá → BẮT oan lý do) và ghi SAU commit (SỐNG). Ca phải làm hỏng
   CHÍNH câu ghi bên trong giao dịch. Đã gây: DONG-Y-1 T2g xanh với bản ghi sau commit.
2. K3 — ca song song trên kho thử cục bộ: yêu cầu chạy nối nhau, khe đua không tự lộ → rào tất định; rào khớp TÊN BẢNG, không khớp câu SQL của bản vá. Đã gây:
   DONG-Y-1 T4c xanh với "đọc rồi ghi" (lần 1 không rào, lần 2 rào chỉ khớp MAX(phien_ban)).
3. K4 — thêm trường vào câu trả có token → ca ĐỌC chéo A/B qua tham số query, ca ghi A/B không thay được. Đã gây: DONG-Y-1 vòng 2.
4. K1 / K4 — sau mỗi vòng sửa grep hồ sơ (ke_hoach, trang_thai, bang_chung) tìm MỌI tên ca / tên đột biến / cờ / số đã đổi; bang_chung chỉ chứa đầu ra máy, đổi
   tên ca thì chạy lại và dán nguyên. Đã gây: DONG-Y-1 vòng 2 và 3 đều bắt hồ sơ cũ (T1c, `--goc`, 35 ca, VS-NGOAI-GIAO-DICH, dòng ✗ sửa tay).

BỎ:
1. Chú thích bước 048 có chữ câu xoá → B7 bắt ngay trong npm test (đã có khoá, chỉ một lần).
2. Tự ghi "403" cho CHUA_DONG_Y — tự bắt trước commit; K1 sẵn có đủ.
3. `thu_VOUCHER2` đỏ một lần khi agent chạy --day-du song song — K3 sẵn có ("ca thời gian không chạy chung đợt nặng"); chạy riêng 3/3 xanh.
4. Người gác chặn cú pháp lệnh (B-PHANTICH, B-CD-VITRI, GIT-LENH, B-BIMAT-CHU) — luật sẵn có, làm theo hướng dẫn; không lách.

Dọn (11.3): không đề xuất xoá lời dặn nào — các lời dặn chạm tới (K3 thời gian, K8) chưa có phép máy làm thay đủ.

HEAD ĐÃ KIỂM: 3d52d7d2

## Chat bàn 45 soát lần cuối (03.12.2026 07:00)
- Ghép main e098d91a (#132 BAO-MAT-POS-1, #133 AM-THANH-SUA-1): tự ghép êm (backup.js, kiem_tra_truoc_khi_giao.js khác dòng). Số bước: 044 / 045 main, 048 việc này —
  không trùng (`ls server/nang_cap | cut -c1-3 | sort | uniq -d` rỗng). dist khớp main.
- Đọc diff: dongY.js (chuanPhienBan / docDongY / ghiDongY — INSERT … SELECT … WHERE ? > MAX), maKhach.js:191–220 (kiểm `dy` cùng chỗ XUNG_HO_SAI; ghi trong giao dịch
  bước 5; laMoi = !t.trung), kh/index.js (GET /toi dong_y_phien_ban; POST /toi/dong-y khách từ token), backup.js (BACKUP_TABLES + BANG_KHONG_KHOI_PHUC). Đúng phiếu + Q1/Q2.
- Lưu ý cho App KH (ghi vào thư): `dong_y_chinh_sach: null` là SAI KIỂU (SĐT mới → 400) — không đồng ý thì BỎ HẲN trường (maKhach.js:191 `dongY === undefined`).
- Trên head: SỐ CA khớp — DONGY1 39 · HOPDONG_KH 128 · KH1 157 · ANHMON2 26; thêm BAOMATPOS1 70/0 · AMTHANHSUA1 29/0. `--day-du` PASS 158 · FAIL 1 (thu_NDAPI1 —
  môi trường máy cát, y hệt main).
- GỘP: tối CN 06.12, SAU XOA-TK-1 → THONG-BAO-1 → WALLET-1 và sau khi chat App KH báo "App đã gộp"; đánh lại PHIEN_BAN hợp đồng (27 tạm → 30) lúc đó → soát lại.
HEAD ĐÃ KIỂM: 69b6312a

## Chat POS bàn 47 — VÒNG GHÉP MAIN (06.12.2026 17:20) — máy làm
Việc đã ĐẠT từ 01–02.12; main đã đi thêm ~5 ngày (hợp đồng /api/kh nay v36: VI-QUA-1/2, QUA-TANG-1 gift card, GIOI-THIEU-1, HO-SO-2, DANH-GIA-1, GIAO-MA-1…).
Thử ghép có xung đột ở cửa /api/kh + backup + hợp đồng → máy làm vòng ghép (chat không tự ghép cửa khách):
1. `git merge origin/main`, giữ ĐỦ cả hai phía (mọi cửa / trường / mã lỗi / bảng sao lưu của main + của việc này). Bài thử cũ khoá danh sách trường → sửa đúng dòng (§6.7), ghi SỐ CA.
2. K4: đọc lại phần việc này đụng tới trên main mới (cửa mới của main có cần theo luật việc này không — vd đăng ký có `ma_gioi_thieu`, hồ sơ HO-SO-2, xoá tài khoản XOA-TK-1 đang ghép song song).
   Chỗ nguyên tắc cũ không trả lời được → `## Câu hỏi` + đề xuất, DỪNG.
3. Hợp đồng: ghi số TẠM trong nhánh (chat đánh lại lúc gộp, thứ tự lô: XOA-TK-1 → THONG-BAO-1 → WALLET-1 → DONG-Y-1). Build dist, `npm test`, `--day-du`, `/ra-soat`,
   (`/soat-bao-mat` nếu phiếu có), `cong.js chay` ĐẠT, HEAD ĐÃ KIỂM, báo cáo, push, DỪNG.
Hạn: tối CN 06 / sáng T2 07 (nộp Apple T3 08).

## Máy — vòng ghép main (06.12.2026)
- Bước 1: nhánh `viec/DONG-Y-1`, cây sạch; HEAD `297fa45` · FETCH_HEAD `297fa45` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  297fa45 DONG-Y-1: chat ban 47 giao vong ghep main cho may
  a1dbd3c DONG-Y-1: chat ban 45 soat lan cuoi, HEAD DA KIEM 69b6312a
  69b6312 Ghep main e098d91a (#132 BAO-MAT-POS-1, #133 AM-THANH-SUA-1) vao viec/DONG-Y-1 — tu ghep em, dist khop main, buoc 048 khong trung — chat ban 45
  ```
- Vòng ghép: người gác chặn `git fetch origin main` (GIT-KEO), `git merge` (GIT-LENH), `gh api` (B-CHUONGTRINH) → ghi `## Câu hỏi` Q3, DỪNG.
  Không đổi code; HEAD ĐÃ KIỂM cũ (69b6312a) vẫn đúng cho code hiện tại.
- Stop hook: npm test đỏ 3 bài (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — `bad revision`, kho nông) → `git fetch -q --unshallow origin viec/DONG-Y-1` → npm test PASS 155 · FAIL 0 · CẢNH BÁO 1. Không đổi code.

## Máy — vòng ghép main, bước 2–3 (06.12.2026, sau khi chat ghép ffbeef6a)
### Bước 1 — đối chiếu
- Nhánh `viec/DONG-Y-1`, cây sạch. HEAD `28ab6d89` · FETCH_HEAD `ffbeef6a` — HEAD là tổ tiên → `git pull --no-rebase --ff-only origin viec/DONG-Y-1`.
- `git log --oneline -3` sau khi kéo:
  ```
  ffbeef6a Ghep main ed47b492 vao viec/DONG-Y-1 — con xung dot, may go (chat ban 47)
  28ab6d89 DONG-Y-1: ghi npm test xanh sau khi tai them lich su (kho nong)
  aff68602 DONG-Y-1: vong ghep main — nguoi gac chan fetch main / merge, ghi Cau hoi Q3, dung
  ```
- Q3 đã trả lời (chat bàn 47: "Q3 = đề xuất của máy" — chat ghép, máy gỡ xung đột + bước 2–3).

### Gỡ xung đột (commit 5569ed37) — giữ ĐỦ hai phía
- `server/utils/maKhach.js`: require cả `quaChaoMung` / `gioiThieu` (main) và `dongY`; `xacMinhMa(…, { ten, xungHo, diaChi, maGioiThieu, dongY })`;
  trong giao dịch: `laMoi = !t.trung` rồi `if (laMoi) { phatQua; ghiKhiDangKy }` (cùng vị từ `!t.trung` của main — K4 "MỘT vị từ"), sau đó `ghiDongY` trước commit
  → ghi sổ hỏng thì quà / giới thiệu cũng rollback.
- `server/routes/kh/index.js`: require `hoSoKhach` + `dongY`; xac-minh truyền cả `ma_gioi_thieu` và `dong_y_chinh_sach`; `GET /toi` qua `themHoaDon` của main + `gioi_thieu`
  + `dong_y_phien_ban`.
- `server/routes/backup.js`: BACKUP_TABLES có cả `pos_kh_dong_y` và `pos_khach_hoa_don`; BANG_KHONG_KHOI_PHUC giữ `pos_kh_dong_y` (ghép êm).
- `HOP_DONG_API_KH.md`: bản v36 của main + DONG-Y-1 đánh lại **v37 TẠM** (PHIEN_BAN, DOC_TU_CODE, bảng cửa xac-minh / `/toi` / `POST /toi/dong-y`, "Ghi chú v37"
  đứng trước v36, "Đã hẹn" CHUA_DONG_Y, JSON máy đọc, nhật ký v37). Thứ tự lô khi gộp: XOA-TK-1 → THONG-BAO-1 → WALLET-1 → DONG-Y-1 — chat đánh lại số lúc đó.
- Bài thử (LUAT §6.7, vẫn so BẰNG): `thu_KH1` E1 15 trường của main + `dong_y_phien_ban` = 16; `thu_ANHMON2` E6 danh sách trắng main + `dong_y_phien_ban`;
  `thu_HOPDONG_KH` giữ ca v29 / v32 / v35 của main, ca DONG-Y-1 đổi v27 → v37 (biến riêng `thieuV37` / `ghiV37` — main đã dùng tên `thieuV27`).
- Số bước: `ls server/nang_cap | cut -c1-3 | sort | uniq -d` rỗng; 048 vẫn trống trên main; `chay.js:56–66` chạy mọi bước chưa chạy, không theo thứ tự → 048 nằm
  dưới 066 vẫn chạy.
- K4 cửa mới của main: đường tạo khách App duy nhất vẫn là `xacMinhMa` (`maKhach.js:216` taoKhach); đường khác đều ở quầy (customers.js, customers-v2.js, registrations.js,
  bước 020 / 022 → khách quầy = null, đúng chủ quán); `server/nd/duong.js:45` `/dang-nhap` là người soạn nội dung, không phải khách. Gift card, quà, đánh giá, mật khẩu,
  PUT /toi HO-SO-2: không cần luật đồng ý khi CHUA_DONG_Y chưa bật.
- `client/dist`: `(cd client && npm run build)` → không đổi tệp nào (khớp nguồn).

### Bằng chứng + đột biến (commit 5d32ddd7)
- Gốc mới = main `ed47b492` (cha thứ hai của ffbeef6a). Trên gốc: DONGY1 4 · 35 · HOPDONG_KH 156 · 1 · KH1 156 · 1 · ANHMON2 25 · 1 (`bang_chung_do.txt`, mục VÒNG GHÉP).
  Trên code ghép: 39 · 0 · 160 · 0 · 157 · 0 · 26 · 0. `SỐ CA cong_cu/thu_HOPDONG_KH.js` 128 → 160 (ca sinh theo cửa của hợp đồng — +32 do cửa của main).
- Neo đột biến đổi theo code ghép (tên KHÔNG đổi): VS-TRUNG-LA-MOI (`laMoi = !t.trung;   // DONG-Y-1`), VS-TOI-ID-TU-QUERY và BV-TOI (`}, phone) });` của themHoaDon),
  VS-HOSO-CO-TRUONG (`gioi_tinh: kh.gioi_tinh ?? null });` — hoSo HO-SO-2).
- `python3 viec/DONG-Y-1/dot_bien.py`: ĐỐI CHỨNG xanh 39 · 0; **19/19 BẮT** (đủ 19 tên như bảng cũ: BV-GHI-DANG-KY, VS-GHI-SAU-COMMIT, BV-KIEM-KIEU, VS-KIEM-SAU-LUOT,
  VS-NGUON-DANG-KY, VS-TRUNG-LA-MOI, VS-NHAN-CHUOI, BV-CHAN-NHO-HON, VS-CHONG-GHI-DOI, VS-DOC-ROI-GHI, VS-DOC-ROI-GHI-2, VS-UPDATE-BANG, VS-DELETE-BANG,
  VS-KHACH-TU-THAN, VS-TOI-ID-TU-QUERY, BV-TOI, VS-HOSO-CO-TRUONG, BV-SAO-LUU-KHOI-PHUC, BV-SAO-LUU-XUAT).
- `npm test -- --day-du` (HEAD 5d32ddd7): PASS 183 · FAIL 0 · CẢNH BÁO 1 (`packages.js:196` route GET có lệnh ghi — có sẵn trên main, ngoài Phạm vi → Phát hiện).

### Soát độc lập vòng ghép (/ra-soat)
- Lần 1: agent kết thúc KHÔNG nộp báo cáo (không qua SubagentHandback); nhắn lại agent bị người gác chặn (CC-LA SendMessage) → khởi chạy lại (luật /ra-soat).
- Lần 2 — báo cáo chép nguyên (bỏ thụt lề):
```
ĐẠT (còn 3 lỗi nhẹ, không cái nào đụng tiền / bảo mật)

Nói ngắn: lần gỡ xung đột giữ đủ cả hai phía. Nhánh không làm mất cửa, trường, mã lỗi, bảng sao lưu hay ca thử nào của main hoặc của DONG-Y-1. Thứ tự ghi trong giao dịch đúng. `laMoi` cùng nghĩa với `!t.trung` của main. Mình tự chạy lại 3 bài: thu_DONGY1 39·0, thu_HOPDONG_KH 160·0, thu_KH1 157·0. Ba lỗi còn lại là chuyện chữ và hồ sơ, sửa vài dòng là xong.

LỖI TÌM ĐƯỢC:
- viec/DONG-Y-1/BAO_APPKH.md:9-17 — Chat bàn 45 dặn "ghi vào thư" (trang_thai.md:320): `dong_y_chinh_sach: null` là sai kiểu (SĐT mới nhận 400). Không đồng ý thì phải bỏ hẳn trường. Thư gửi App KH chưa có câu này: grep "null|bỏ hẳn" trong BAO_APPKH.md chỉ ra dòng 14-15, mà hai dòng đó nói về `/toi`. Hợp đồng thì có (HOP_DONG_API_KH.md, "Ghi chú v37": null nằm trong danh sách giá trị sai). Nếu App gửi `null` khi khách chưa tích, khách mới sẽ không đăng ký được. — K4/K5 (lời dặn chưa làm)
- server/nang_cap/048_dong_y_chinh_sach.js:4 — chú thích "Số bước 045–047 để cho các nhánh chờ gộp" đã sai: 045 đã có (045_phien_nhan_vien.js, commit 44cfb86b, có trên nhánh từ trước vòng ghép). — K1 (chú thích là khẳng định)
- viec/DONG-Y-1/trang_thai.md:336-346 — chưa có ghi chép nào của vòng ghép: không kết quả `npm test --day-du`, `cong.js chay`, HEAD ĐÃ KIỂM, `/soat-bao-mat`. Hai commit 5569ed37 và 5d32ddd7 không đụng trang_thai.md. Số liệu máy chạy hiện chỉ nằm trong lời giao việc và bang_chung_do.txt:65-77. — K6 (thiếu hồ sơ D4)

NGHI NGỜ:
- cong_cu/thu_HOPDONG_KH.js:378 sinh ca theo từng cửa trong khối JSON của hợp đồng. Hợp đồng là file PR sửa, nên số ca thay theo PR: chạy bài HEAD trên gốc ed47b492 ra 156+1 = 157 ca, trên HEAD ra 160. Đây là khuôn TU-CHAY-5 "số ca sinh từ nội dung file PR sửa", có sẵn từ main, không do việc này tạo ra. bang_chung_do.txt:61 ghi 160 = đúng số trên HEAD. Báo để chat biết khi so SỐ CA.
- Dòng bảng cửa xac-minh (HOP_DONG_API_KH.md:28) vẫn ghi "khách cũ: ba trường bị bỏ qua", trong khi thân giờ có 5 trường tuỳ chọn. Riêng `dong_y_chinh_sach` của khách cũ không bị bỏ qua (ghi `dang_nhap`). Ghi chú v37 nói rõ, nhưng câu ở bảng dễ đọc nhầm. Chữ nhẹ.

Soát theo thứ tự:
1. K3. thu_DONGY1 trên gốc ed47b492 ra 4·35 (bang_chung_do.txt:70). Bốn ca xanh trên gốc đều là ca "phải KHÔNG X" (dòng 47). Bài kiểm hành vi thật qua máy chủ và kho thử, kể cả vắng mặt mẫu nguy hiểm: T1b quét UPDATE/DELETE/REPLACE/DROP (thu_DONGY1.js:284), T2c kiểm không tạo khách và không tốn lượt (:321). Ba bài cũ khoá danh sách trường vẫn so BẰNG: thu_KH1 E1 (16 trường, `bang(...)`), thu_ANHMON2 E6 (`=== '...dong_y_phien_ban...'`). Cả ba đỏ trên gốc (bang_chung_do.txt:71-76). Neo đột biến trong dot_bien.py:19-68 mình đã đối chiếu với code hiện tại: GHI khớp maKhach.js:227; cặp commit/return :228-229 và `giu.changes` :206 mỗi cái khớp đúng 1 lần (grep); `laMoi = !t.trung;   // DONG-Y-1` ở :218; BV-TOI và TOI-ID neo index.js:257; VS-HOSO neo `gioi_tinh: kh.gioi_tinh ?? null });` theo hoSo mới của main. BV-TOI sau khi thay vẫn là JS hợp lệ vì :256 kết thúc bằng chú thích dòng.
2. K4. So `git diff ed47b492 HEAD` thì mọi dòng main bị đổi đều được thay bằng bản lớn hơn: HOP_DONG dòng 13/22/31/81 cũ, index.js xac-minh, thu_KH1 E1, thu_ANHMON2 E6. backup.js chỉ thêm (:130, :204). Không còn dấu xung đột (git grep rỗng). Phía DONG-Y-1: `git diff 28ab6d89 HEAD` của thu_DONGY1.js, dongY.js, 048 rỗng. Ghi chú v37 giống nguyên văn Ghi chú v27 cũ. maKhach.js:214-227: `laMoi` mặc định false và chỉ gán `!t.trung` trong nhánh `if (!khach)`, nên phatQua và ghiKhiDangKy chạy đúng điều kiện cũ của main (ed47b492 maKhach.js `if (!t.trung)` cùng chỗ). ghiDongY chạy sau hai hàm đó, trước commit, cùng `tx`: ghi sổ hỏng thì quà và giới thiệu cũng rollback. Cửa mới của main (gift-card, qua, danh-gia, mat-khau, PUT /toi HO-SO-2) không cần luật đồng ý vì CHUA_DONG_Y chưa bật. Khách đăng nhập mật khẩu đồng ý qua /toi/dong-y.
3. K5. Các luồng qua điều kiện `dy` (maKhach.js:193-196, :227): App cũ không gửi → undefined, bỏ qua (T2b). SĐT mới hợp lệ (T2a). CAN_TEN rồi gửi lại (T2d, T2c). Khách cũ gửi sai → bỏ qua (T3b). Quầy tạo trùng → `dang_nhap` (T3f). Khách quầy tạo hộ → /toi null rồi đi cửa dong-y (T3d, T3e). Đăng nhập mật khẩu không đọc trường. Gửi kèm ma_gioi_thieu → độc lập. Không thấy chặn oan. Riêng `null` từ App thì xem lỗi 1.
4. K1. Chú thích maKhach.js:175-176 và index.js:257, :263-264 khớp code. 048:4 sai như đã nêu.
5. Đường tiền. Không có trường tiền nào từ client. phatQua (quà chào mừng) vẫn ở trong giao dịch, thứ tự không đổi.
6. P1. Diff không có file nào trong client/ (17 file, không client/src, không dist).
7. Nghiệm thu (đếm): A1 048 + T1a ✓ · A2 dongY.js + T1b ✓ · B1 maKhach.js:193-227 + T2/T3 ✓ · B2 index.js:257, hoSo không có trường (T5a) ✓ · B3 index.js:265-274 + T4a–T4f ✓ · B4 hợp đồng (bảng :28/:39/:41, Ghi chú v37, Đã hẹn :562-563, JSON :607-608, nhật ký v37, PHIEN_BAN 37) + thu_HOPDONG_KH 160·0 (mình tự chạy) ✓, nhưng thư BAO_APPKH thiếu câu null · C1 backup.js:130 + :204 + T6a ✓ (thu_SAOLUU2 D2c mình không tự chạy, chỉ có lời máy "npm test PASS 183") · D1 ✓ (bang_chung_do:70) · D2 ✓ theo lời máy, mình chỉ tự chạy KH1 và HOPDONG · D3 19/19 theo lời máy, neo mình đã đọc khớp · D4 ✗ chưa ghi trong trang_thai cho vòng ghép.
8. Đơn giản. Không có chỗ thừa đáng kể. `dy` ba trạng thái (undefined | số | {loi}) ở maKhach.js:193 hơi gọn quá mức, nhưng dùng lại đúng mảng `.find(x => x && x.loi)` có sẵn — chấp nhận được.

NGHIỆM THU:    10/11 mục có bằng chứng · mục thiếu: D4 (chưa ghi cong.js chay / --day-du / soát bảo mật / HEAD ĐÃ KIỂM của vòng ghép vào trang_thai.md). Ngoài ra B4 thiếu một câu trong thư App KH.

CHƯA SOÁT ĐƯỢC: không chạy đột biến, `--day-du`, `cong.js chay`, thu_ANHMON2, thu_SAOLUU2, thu_MATKHAU1, thu_VIQUA1/GIOITHIEU1 (người gác và ngân sách lượt) — các kết quả đó là lời máy. Chưa kiểm hành vi trên Turso thật (INSERT…SELECT song song qua mạng). Không có ca thử nào đăng ký với cả `ma_gioi_thieu` và `dong_y_chinh_sach` trong một lần để xem quà, giới thiệu và sổ đồng ý cùng ghi đủ. Mình chỉ suy ra từ thứ tự code ở maKhach.js:219-227.

BÀI HỌC:       NGUYÊN TẮC (K4): lời dặn "ghi vào thư" của chat là việc của vòng sau. Vòng ghép sửa file thư (BAO_APPKH.md) thì grep trang_thai tìm mọi "ghi vào thư" chưa làm. · KHOÁ (đề xuất, không sửa bộ kiểm): chú thích số bước "để trống cho nhánh khác" sẽ cũ sau mỗi lần ghép main. Đừng viết số bước trống vào chú thích. · NGUYÊN TẮC (K3): khi so SỐ CA gốc và HEAD của thu_HOPDONG_KH, nhớ rằng ca sinh theo cửa của hợp đồng (:378), nên lệch số là do cửa mới, không phải do bài đổi.
```
- Sửa theo soát (commit 90ca0286): lỗi 1 — `BAO_APPKH.md` thêm câu "Khách KHÔNG tích đồng ý → BỎ HẲN trường, đừng gửi `null`"; lỗi 2 — chú thích 048 bỏ câu số bước
  045–047; nghi ngờ 2 — bảng cửa xac-minh ghi rõ "khách cũ: `ten`, `xung_ho`, `dia_chi` bị bỏ qua"; lỗi 3 — mục này. Lỗi nhẹ (chữ / hồ sơ, không tiền / bảo mật) →
  máy sửa luôn (LUAT §6.5), không gọi agent soát lại. Nghi ngờ 1 (số ca HOPDONG_KH sinh theo cửa) — đúng, ghi để chat so SỐ CA.

### Soát bảo mật vòng ghép (/soat-bao-mat, mốc ed47b492, HEAD 90ca0286)
Trước lọc: 0 lỗ hổng · sau lọc: 0 (không cần bước lọc). Báo cáo chép nguyên (bỏ thụt lề):
```
# Soát bảo mật DONG-Y-1 (diff ed47b492..HEAD): không tìm thấy lỗ hổng

Mình đã đọc hết `/tmp/claude-0/s/529805923629/scratchpad/diff_bao_mat.txt` (1128 dòng). Mình cũng đọc code thật trong lượt này ở `server/routes/kh/index.js` (thứ tự gắn middleware), `server/utils/maKhach.js:165-235` (`xacMinhMa`) và `server/middleware/khachAuth.js:41-44`.

**Ba ứng viên mình đã xét rồi loại. Không cái nào đạt ngưỡng tin cậy ≥ 7.**

1. **Cửa mới `POST /toi/dong-y` có cần đăng nhập không, và có ghi được cho người khác không?** Có cần đăng nhập, không ghi được cho người khác.
   - Route nằm ở `index.js:265`, sau `router.use(xacThucKhach)` ở `index.js:230`, nên bắt buộc có token khách.
   - Mã khách lấy từ `req.khach.id`. Middleware nạp giá trị này bằng `SELECT * FROM pos_customers WHERE id = ?` theo id trong token (`khachAuth.js:41-44`).
   - Thân yêu cầu chỉ đọc `phien_ban`. Không có trường khách / SĐT nào lấy từ thân hay tham số, nên khách A không ghi hay đọc được sổ đồng ý của khách B.
   - `GET /toi` (`index.js:243`) cũng đọc `docDongY` theo `req.khach.id`.

2. **Kiểm `dong_y_chinh_sach` ở `xac-minh` có làm lộ thông tin để dò mã 6 số không?** Không.
   - Lỗi `YEU_CAU_KHONG_HOP_LE` chỉ trả trong nhánh `if (dung && !khach)` (`maKhach.js:195-197`), tức là chỉ khi mã đã đúng.
   - Mã sai vẫn đi tiếp tới câu giữ lượt `so_lan_thu + 1` rồi trả `MA_SAI`, nên vẫn tốn lượt như cũ.
   - Kẻ đoán mã không học thêm được gì. Đây là cùng khuôn với `XUNG_HO_SAI` / `DIA_CHI_QUA_DAI` đã có từ trước.
   - Việc ghi sổ (`ghiDongY(tx, kh.id, …)`) nằm trong giao dịch, sau khi đã chiếm mã có kiểm `changes`. Mã khách lấy từ hồ sơ của SĐT vừa xác minh, không lấy từ đầu vào.

3. **Câu SQL, dữ liệu vào và sao lưu.**
   - Mọi câu SQL mới trong `dongY.js` và bước 048 đều dùng tham số `?`, không ghép chuỗi đầu vào.
   - `chuanPhienBan` chỉ nhận số nguyên thật trong khoảng 1–9999. Bảng có thêm `CHECK` cho `phien_ban` và `nguon`.
   - Bảng `pos_kh_dong_y` chỉ chứa mã khách (không SĐT, không tên) và được thêm vào sao lưu. Sao lưu là chức năng quầy có sẵn, chỉ người có quyền dùng.
   - Khôi phục bằng file bị chặn qua `BANG_KHONG_KHOI_PHUC`. Thay đổi này chỉ siết thêm, không mở thêm cửa.

**Ghi chú ngoài phạm vi bảo mật (không xếp hạng):** bảng không có khoá ngoại tới `pos_customers`, theo đúng ý chủ quán (xoá tài khoản vẫn giữ dòng đồng ý). Nếu mã khách bị dùng lại sau khi xoá, khách mới có thể kế thừa dòng đồng ý của khách cũ. Mình chưa đọc xem `pos_customers` có dùng `AUTOINCREMENT` không. Đây là chuyện đúng đắn của bằng chứng đồng ý, không có đường khai thác, nên không tính là lỗ hổng.

**Kết luận: không tìm thấy lỗ hổng (0 mục).**
```
Ghi chú máy: id khách dùng lại — đã có ở `## Phát hiện` (pos_customers id AUTOINCREMENT, phần khôi phục file kho khác).

SOÁT BẢO MẬT: ĐẠT

### Phát hiện (vòng ghép)
- `--day-du` CẢNH BÁO 1: `server/routes/packages.js:196` route GET có lệnh ghi (thiếu `// GET-ghi:`) — có sẵn trên main ed47b492, việc này không đụng; ngoài Phạm vi.
- `/lam-viec` bước 4 / 11.4 ghi mốc cổng `<mốc PHIEU>^` — sau khi nhánh đã ghép main, mốc đó là main CŨ nên diff kéo theo toàn bộ thay đổi của main. Vòng này chạy cổng
  với base = main `ed47b492` (đúng mốc của PR). Đề xuất (ngoài Phạm vi, `tu_chay/` đóng băng): skill dùng mốc = cha thứ hai của commit ghép main mới nhất khi có.

- `npm test -- --day-du` lại sau khi sửa theo soát (HEAD 90ca0286): PASS 183 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, như trên).

### Cổng vòng ghép
`node tu_chay/cong.js chay . ed47b492 HEAD viec/DONG-Y-1` (HEAD abf378b5, cây sạch; base = main ed47b492 — xem Phát hiện về mốc):
```
· CẢNH BÁO A16: `cong_cu/thu_HOPDONG_KH.js` chạy trên gốc in 157 ca ≠ 160 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```
Cảnh báo A16: bài sinh ca theo cửa trong khối JSON của hợp đồng (thu_HOPDONG_KH.js:378 — soát nghi ngờ 1); hợp đồng ở gốc ít cửa hơn → 157, không phải bằng chứng sai.

### Nghiệm thu — đếm lại sau vòng ghép (mỗi mục một dòng)
- A1 bảng 048 chỉ thêm, 5 cột, chỉ mục khach_id — thu_DONGY1 T1a ✓ (39 · 0 trên code ghép)
- A2 một hàm đọc + một hàm ghi (utils/dongY.js) — T1b + VS-UPDATE-BANG / VS-DELETE-BANG BẮT ✓
- B1 xac-minh nhận dong_y_chinh_sach (cùng ma_gioi_thieu của main) — T2a–T2i, T3a–T3f ✓; VS-KIEM-SAU-LUOT, VS-GHI-SAU-COMMIT, VS-TRUNG-LA-MOI BẮT
- B2 GET /toi dong_y_phien_ban (qua themHoaDon của main), hoSo không đổi — T2a, T5a, thu_KH1 E1 (16 trường), thu_ANHMON2 E6 ✓; BV-TOI, VS-HOSO-CO-TRUONG BẮT
- B3 POST /toi/dong-y khách từ token, chỉ ghi khi lớn hơn, song song một dòng — T4a–T4f ✓; VS-KHACH-TU-THAN, VS-TOI-ID-TU-QUERY, VS-DOC-ROI-GHI(-2) BẮT
- B4 hợp đồng v37 TẠM (bảng chữ, Ghi chú v37, Đã hẹn CHUA_DONG_Y, JSON, nhật ký) + BAO_APPKH.md (thêm câu null) — thu_HOPDONG_KH 160 · 0 ✓
- C1 sao lưu có pos_kh_dong_y, khôi phục bị chặn — T6a ✓; BV-SAO-LUU-XUAT, BV-SAO-LUU-KHOI-PHUC BẮT; thu_SAOLUU2 trong --day-du PASS
- D1 thu_DONGY1 đỏ trên gốc ed47b492 (4 · 35) — bang_chung_do.txt mục VÒNG GHÉP ✓
- D2 K5 luồng hợp lệ (T2b App cũ, T7 khách cũ không gửi, T3b khách cũ gửi sai) + bộ kiểm cũ xanh — `npm test -- --day-du` PASS 183 · FAIL 0 ✓
- D3 đột biến VS- + BV- có đối chứng — 19/19 BẮT ✓
- D4 /soat-bao-mat ĐẠT (0 lỗ hổng) · /ra-soat ĐẠT (lần 2) · npm test / --day-du xanh · cổng ĐẠT ✓

### Báo cáo 7 mục — vòng ghép main
```
VIỆC:        DONG-Y-1 — vòng ghép main ed47b492 (chat bàn 47 giao; chat ghép ffbeef6a, máy gỡ xung đột + bước 2–3)
ĐÃ SỬA:      server/utils/maKhach.js — xacMinhMa nhận cả maGioiThieu + dongY; laMoi = !t.trung điều khiển cả phatQua / ghiKhiDangKy (main) lẫn nguồn sổ; ghiDongY trước commit
             server/routes/kh/index.js — xac-minh truyền ma_gioi_thieu + dong_y_chinh_sach; GET /toi = themHoaDon(… gioi_thieu, dong_y_phien_ban)
             server/routes/backup.js — BACKUP_TABLES giữ cả pos_kh_dong_y và pos_khach_hoa_don
             server/nang_cap/048_dong_y_chinh_sach.js — chú thích bỏ câu số bước 045–047 đã cũ (soát)
             HOP_DONG_API_KH.md — v36 main + DONG-Y-1 đánh lại v37 TẠM; bảng xac-minh ghi rõ ba trường bị bỏ qua
             cong_cu/thu_HOPDONG_KH.js (ca v37), thu_KH1 E1 (16 trường), thu_ANHMON2 E6 — LUAT §6.7, so BẰNG
             viec/DONG-Y-1/BAO_APPKH.md (v37 + câu "bỏ hẳn trường, đừng gửi null"), dot_bien.py (4 neo), bang_chung_do.txt (gốc ed47b492, SỐ CA HOPDONG_KH 160)
BÀI THỬ:     chạy trên gốc main ed47b492 → ĐỎ: thu_DONGY1 4 · 35, thu_HOPDONG_KH 156 · 1 (v37), thu_KH1 156 · 1 (E1), thu_ANHMON2 25 · 1 (E6);
             trên code ghép → XANH: 39 · 0 · 160 · 0 · 157 · 0 · 26 · 0; đột biến 19/19 BẮT (đối chứng xanh); --day-du PASS 183 · FAIL 0 · CẢNH BÁO 1; cổng ĐẠT
ĐÃ RÀ K4:    git grep "^<<<<<<< " → 0 chỗ còn dấu; grep "taoKhach(\|xacMinhMa(" trong server/ → 1 đường tạo khách App (maKhach.js:216), còn lại ở quầy / bước 020, 022;
             grep "pos_kh_dong_y" trong server/ → 3 file như trước; ls server/nang_cap | uniq -d số bước → rỗng; neo đột biến khớp đúng 1 lần (dot_bien tự kiểm)
CHƯA KIỂM:   - Chưa có ca đăng ký gửi CÙNG LÚC ma_gioi_thieu + dong_y_chinh_sach (quà + giới thiệu + sổ cùng ghi đủ) — chỉ suy từ thứ tự code maKhach.js:219–227.
             - Turso thật (INSERT … SELECT song song qua mạng, khoá ghi) — như các vòng trước.
             - Ghép với XOA-TK-1 / THONG-BAO-1 / WALLET-1 chưa chạy; PHIEN_BAN 37 là TẠM — chat đánh lại lúc gộp. Bước 048 trên Turso: nếu máy chủ đã ghi số 048
               với tên khác thì bộ chạy báo "đánh số lại" (chay.js) — chưa xem được bảng pos_nang_cap thật.
             - App KH / App iPhone (ngoài kho).
GIT:         git log --oneline -2 lúc ghi báo cáo:
             abf378b5 DONG-Y-1: trang thai vong ghep — go xung dot, bang chung, 19/19 dot bien, soat doc lap DAT, SOAT BAO MAT: DAT
             90ca0286 DONG-Y-1: soat vong ghep — thu App KH dan bo han truong thay vi null, chu thich 048 het so buoc cu, bang cua xac-minh ghi ro ba truong bi bo qua
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 · BỎ 3 — chi tiết ở ## Bài học — vòng ghép
```

## Bài học — vòng ghép
Sự cố: máy không ghép được (người gác GIT-KEO / GIT-LENH / B-CHUONGTRINH gh) → Q3, chờ chat ghép; kho nông làm 3 bài đỏ `bad revision` (thu_BH2, thu_SAOLUUDEM1,
thu_NDAPI1) → tải thêm lịch sử; agent /ra-soat lần 1 không nộp báo cáo, nhắn lại bị chặn (CC-LA) → chạy lại; mốc cổng của skill (`<PHIEU>^`) sai sau khi ghép main;
soát bắt 3 lỗi nhẹ (lời dặn "ghi vào thư" chưa làm, chú thích số bước cũ, hồ sơ chưa ghi); người gác chặn cú pháp: B-PHANTICH ×1, SED-I ×1, B-CHUONGTRINH ×3 (for, until, gh).

KHOÁ (đề xuất ngoài Phạm vi — `tu_chay/` đóng băng, máy không làm):
1. `tu_chay/skill_lam_viec.md` bước 4 / 11.4 + `/ra-soat`, `/soat-bao-mat` bước 1: nhánh có commit ghép main (≥ 2 cha) thì mốc = cha thứ hai của commit ghép MỚI NHẤT, không phải
   `<PHIEU>^`. Ca đỏ: `thu_cong.js` dựng nhánh có commit ghép main rồi chạy `cong.js chay . <PHIEU>^` → Phạm vi đỏ vì file của main.
2. Bộ kiểm (`kiem_tra_truoc_khi_giao.js`, chỉ THÊM phép): chú thích bước nâng cấp không được nhắc số bước khác "để trống / chờ gộp". Ca đỏ: 048 bản 90ca0286^ (câu 045–047).
NGUYÊN TẮC (đề xuất thêm vào KHUON_LOI.md — ngoài Phạm vi, chat gộp):
1. K4 — lời dặn của chat ở vòng trước ("ghi vào thư", "báo App") là việc còn nợ: vòng sau đụng file đó thì grep trang_thai tìm mọi lời dặn chưa làm. Đã gây: DONG-Y-1
   vòng ghép — thư App KH thiếu câu `null` dù chat bàn 45 đã dặn.
2. K3 — SỐ CA của bài sinh ca từ nội dung file PR sửa (thu_HOPDONG_KH theo cửa hợp đồng) lệch giữa gốc và head là do dữ liệu, không do bài đổi — so bằng chứng đỏ theo câu
   kết luận ✗, không theo số ca. Đã gây: cảnh báo A16 157 ≠ 160 vòng ghép.
BỎ:
1. Người gác chặn fetch main / merge — đúng luật (gộp là việc của chủ quán); đã xử lý bằng Q3, không lặp lại.
2. Kho nông → `bad revision` — đã có đề xuất KHOÁ ở Bài học trước (bước 1.3 luôn tải thêm lịch sử khi nông).
3. Người gác chặn cú pháp (for, until, sed -i, gh, SendMessage) — luật sẵn có, làm theo hướng dẫn; agent không nộp báo cáo → luật /ra-soat đã có (chạy lại).
Dọn (11.3): không đề xuất xoá lời dặn nào.

✓ CỔNG CHẠY ĐẠT
HEAD ĐÃ KIỂM: abf378b5

## Gộp (06.12.2026 21:10 — chat POS bàn 47)
- Hợp đồng đánh lại **v39** (sau THONG-BAO-1 v38): "Ghi chú v39" (dời lên trước v38), nhật ký v39, PHIEN_BAN 39, bảng cửa xac-minh / toi / toi/dong-y → v39;
  `thu_HOPDONG_KH.js` khối DONG-Y-1 đổi v37 → v39 (giữ khối THONG-BAO-1 v38 của main). kh/index.js giữ cả require dongY + thietBi + nhuCau.
- Máy chat: HOPDONG_KH 171/171 · NHUCAU1 146/146 · GIOITHIEU1 50/50 · KH1 157/157 (DONGY1, THONGBAO1 cần xlsx — cổng GitHub chạy).


## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main b664f9f7 không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 401d40d9

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main b664f9f7 không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 7df62ccf
