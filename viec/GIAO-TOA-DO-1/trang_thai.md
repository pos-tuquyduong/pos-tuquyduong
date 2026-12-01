# GIAO-TOA-DO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (01.12.2026)
- Nhánh: viec/GIAO-TOA-DO-1 · cây sạch · HEAD 169b686 = FETCH_HEAD 169b686 (không kéo)
- git log --oneline -3:
  - 169b686 PHIEU: GIAO-TOA-DO-1 — bao phi giao tra them toa_do ghim (thu App 01.12 cau 2; Opus, viec thuong) — chat ban 44
  - 7e14544 Merge pull request #120 from pos-tuquyduong/viec/HAO-HUT-1
  - e760add HAO-HUT-1: chat soat lan cuoi + ghep main, HEAD DA KIEM 6b395858 — chat ban 43

## Bước 2–3 — đọc + kế hoạch
- Đã đọc giaoHang.js taoBaoPhi, ahamove.js baoPhi / so / chiTietDiaChi, routes/kh/giao.js, routes/giao-hang.js, thu_HOPDONG_KH.js — xem ke_hoach.md mục 0.
- Agent phụ soát kế hoạch: ke_hoach.md mục 6 (thêm A6 vào danh sách kiểm; đường `danhSach` → Phát hiện).

## Bước 4–5 — bài thử + vá
- `cong_cu/thu_GIAOTOADO1.js`: gốc 2 đạt · 35 hỏng (bang_chung_do.txt) → sau vá 37 đạt · 0 hỏng. (Sau vòng sửa 1: gốc 1 · 36, vá 37 · 0; sau vòng sửa 2: xem mục Vòng sửa 2.)
- Người gác chặn 4 lệnh (đều làm lại đúng cách, không lách): [B-BIMAT-CHU] grep khachAuth có chữ SECRET → đọc bằng Read; [B-CD-VITRI] heredoc nhiều
  lệnh → dùng Write; [B-BIMAT-CHU] chạy bài thử chưa commit (có KH_JWT_SECRET) → commit e1b15b1 trước; [GIT-LENH] worktree / [GIT-TUYCHON] git -C để
  dựng bản gốc → chép server/ vào nháp rồi `git show 169b686:<file>` cho 3 file đã đổi.

### Chỗ vá → đột biến (viec/GIAO-TOA-DO-1/dot_bien.py — lần đầu 10/10 BẮT; số mới nhất ở mục Vòng sửa 2)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| giaoHang.js taoBaoPhi `toa_do: toaDo` (cùng biến lat/lng đã lưu) | VS-tra-bp-lat · VS-luu-bp-lat | T8 gợi ý |
| giaoHang.js `toaDoXem` khung VN | BV-khung · VS-khung-mot-phia · VS-khung-mo-can · VS-chi-kiem-lat | T7 lat 7.99 · T7 lat 24.01 · T7 sát khung dưới · T7 lng 101.99 |
| giaoHang.js trả `toa_do` cho quầy | BV-quay-truong | T1 quầy |
| routes/kh/giao.js danh sách trắng `toa_do` | BV-kh-truong | T10 App |
| giaoHang.js log `[GIAO] toa_do co|khong` | BV-log · VS-log-lo-toa-do | T11 log |
| giaoHang.js log đứng TRƯỚC chặn quá km (vòng sửa 1) | VS-log-sau-qua-km | T12 quá km |
| giaoHang.js log quá km giữ đúng co / khong (vòng sửa 2) | VS-qua-km-log-khong | T12b quá km |

Tên đột biến: VS-tra-bp-lat, VS-luu-bp-lat, BV-khung, VS-khung-mot-phia, VS-khung-mo-can, VS-chi-kiem-lat, BV-kh-truong, BV-quay-truong, BV-log, VS-log-sau-qua-km, VS-qua-km-log-khong, VS-log-lo-toa-do.
(Vòng sửa 1: 11/11 BẮT, đối chứng XANH 37 đạt.)

## Bước 6 — kiểm
- Lần 1 `npm test` (Stop hook) ĐỎ 3 bài: thu_KHMUA2 A2a (khoá ĐÚNG danh sách trường báo phí App — LUAT §6.7: thêm `toa_do`, vẫn so bằng; ĐỎ trên gốc,
  `SỐ CA` trong bang_chung_do.txt; file ngoài Phạm vi phiếu — luật §6.7 cho sửa đúng dòng danh sách, không hỏi); thu_BH2 G1 + thu_NDAPI1 A2: kho NÔNG
  (`fatal: bad revision 'cbbb809..HEAD'`) → `git fetch -q --unshallow origin viec/GIAO-TOA-DO-1` (chỉ thêm lịch sử) → xanh.
- `npm test`: PASS 144 · FAIL 0 · CẢNH BÁO 1. `--day-du`: PASS 148 · FAIL 0 · CẢNH BÁO 1 (ở b0fb8ab1). Cảnh báo: `route GET có lệnh ghi (1) — packages.js:196`
  — file không đụng (xem Phát hiện).
- Không đụng client/src → không build.

## Phát hiện
- Nhánh Ahamove báo phí 0 / âm (`[GIAO] phi_0`, GIAO-4) không có dòng `[GIAO] toa_do` — Ahamove đã trả lời nhưng báo phí hỏng; phiếu A4 không nói nhánh này (soát vòng 2 nghi ngờ). Để nguyên.
- Bộ kiểm cảnh báo sẵn `route GET có lệnh ghi (1) — packages.js:196` (file ngoài Phạm vi, việc này không đụng).
- `danhSach` (server/utils/giaoHang.js, `SELECT c.*` pos_giao_chuyen) trả lat / lng thô (không kiểm khung VN) cho màn Giao hàng quầy từ GIAO-1 — không phải
  trả lời báo phí, ngoài mục tiêu việc này; để nguyên.
- Ahamove giả của bài thử: lat chữ số ("10.5") được `so()` (ahamove.js:53) đổi thành số trước khi lưu → `toa_do` có (khớp dòng đã lưu). Phiếu ghi "chuỗi →
  null" — bài khoá: chuỗi KHÔNG phải số ("abc", "", "NaN") → null; chuỗi số thì đã thành số ở tầng Ahamove (không sửa ahamove.js — Cấm).

## Soát độc lập — /ra-soat vòng 1 (agent general-purpose, mốc 169b686, HEAD 7e72290 trước vòng sửa) — chép nguyên
ĐẠT (còn vài điểm nhẹ, không đụng tiền)

LỖI TÌM ĐƯỢC:
- server/utils/giaoHang.js:123 — vế `Number.isFinite(x) &&` trong `trongKhung` không có ca thử và không có đột biến nào khoá nó (toạ độ đã qua `so()` ahamove.js:53 / tomDiaChi :124 → số hữu hạn hoặc null; `null >= 8` false). T3 / T4 / T5 xanh cả khi bỏ vế này — chúng khoá `so()` cũ. Đột biến "bỏ Number.isFinite" sẽ SỐNG. Khuôn K3, nhẹ. Cách gọn: bỏ vế isFinite, hoặc thêm ca gọi thẳng `toaDoXem('21', 105)` kèm đột biến.
- HOP_DONG_API_KH.md:71 — mục "Ghi chú v25" nằm giữa v22 (:56) và v23 (:79), lệch thứ tự phiên bản. Nhẹ, tài liệu.
- cong_cu/thu_KHMUA2.js:280–282 — ngoài Phạm vi nhưng LUAT §6.7 cho phép, vẫn so bằng. Dòng này còn thêm `&& r.j.toa_do === null`, quá phần "đúng dòng danh sách" §6.7 cho. Vô hại, có SỐ CA 72. Khuôn K6, nhẹ.

NGHI NGỜ:
- giaoHang.js:142 → :148 — log `[GIAO] toa_do co|khong` chỉ chạy khi báo phí thành công; ca quá km (QUA_KHOANG_CACH :142) trả về trước khi log — đúng ca "ghim bị đẩy ra 13 km" phiếu nhắc. T12 (thu_GIAOTOADO1.js:183) khoá luôn "không log". A4 "mỗi lần báo phí" đọc theo nghĩa "báo phí đã lưu" cũng được; lựa chọn thiết kế chưa ghi trong phiếu.
- Bằng chứng ĐỎ trên gốc: người soát không tự dựng lại được bản gốc (người gác chặn nối node_modules trong nháp) — dựa vào bang_chung_do.txt; các đột biến BV- đỏ đúng ca, khớp.

Soát theo từng mục: 1 K3 — HTTP thật + đọc lại dòng pos_giao_bao_phi so bằng; ngưỡng có ca hai phía; dot_bien.py đối chứng XANH 37/37, 10/10 BẮT; lỗ duy nhất vế isFinite. 2 K4 — `grep taoBaoPhi server` 3 chỗ (giaoHang.js:128, routes/giao-hang.js:25 qua `...kq` :15, routes/kh/giao.js:53–56) — đủ; lat/lng tính một lần (:144) dùng cho INSERT (:146) và trả (:147); danhSach ở Phát hiện. 3 K5 — không phép chặn mới; mọi luồng (chữ có / không toạ độ, gợi ý, quầy, App, quá km) đi như cũ (T1, T2, T8, T10, T12); KhungGiao.jsx:45 chỉ chép trường nó dùng; thu_HOPDONG_KH 122 đạt. 4 K1 — chú thích giaoHang.js:144 đúng (:177–178), kh/giao.js:8 đã sửa, ke_hoach trích đúng. 5 Tiền — không trường tiền mới; T9 khoá km / phí / can_xac_nhan / loai_xe / het_han; không sửa ahamove.js. 6 P1 — không đụng client/src. 8 Đơn giản — mã gọn (3 + 4 dòng); bài thử 225 dòng > ngân sách ~150 nhưng chủ yếu bảng ca; vế isFinite là phần thừa duy nhất.

NGHIỆM THU: 6/6 mục có bằng chứng · mục thiếu: không (A1 giaoHang.js:122–124, 144–150, T1 T7 T8 T9 H1; A2 kh/giao.js:56, HOP_DONG :3 :50 :71–77 :435 :463 :581, T10 T13, thu_HOPDONG_KH 122; A3 routes/giao-hang.js:15,25, T1 T9; A4 giaoHang.js:148, T11, VS-log-lo-toa-do; A5 bang_chung_do.txt + VS-tra-bp-lat, BV-khung, BV-kh-truong BẮT; A6 npm test 144/0, --day-du 148/0, BAO_APPKH.md — cổng ở 11.4)

CHƯA SOÁT ĐƯỢC: không tự chạy bài trên bản gốc 169b686; không chạy npm test / --day-du / cong.js; Ahamove thật có trả lat/lng ở estimate không.

BÀI HỌC:
- KHOÁ: mỗi vế của một điều kiện chặn / lọc mới phải có một đột biến gỡ riêng vế đó; vế mà tầng trên đã chuẩn hoá (so()) thì bỏ vế, hoặc thử thẳng hàm thuần.
- NGUYÊN TẮC (K3): ca thử đầu vào hỏng phải ghi rõ tầng nào chặn; tầng cũ đã chặn thì tên ca không được ngầm nói phần vá mới chặn.
- NGUYÊN TẮC (K5/A4): log chẩn đoán "mỗi lần X" phải nói rõ có tính nhánh bị chặn sau khi bên ngoài đã trả lời hay không — thường là ca cần chẩn đoán nhất.

## Vòng sửa 1 (theo /ra-soat vòng 1 — chỉ các điểm soát nêu)
- giaoHang.js `trongKhung`: bỏ vế `Number.isFinite` (thừa — lat / lng đã qua `so()` ahamove.js:53; null >= 8 là false); chú thích nói rõ lý do.
- giaoHang.js: tính `toaDo` + log `[GIAO] toa_do co|khong` TRƯỚC chặn quá km → ca "ghim bị đẩy ra xa" (Ahamove đã trả lời, bị chặn quá km) vẫn có
  một dòng log; trả lời lỗi không đổi (không `toa_do`). Bài T12 đổi theo; đột biến VS-log-sau-qua-km đưa ĐÚNG lỗi cũ trở lại → BẮT.
- thu_GIAOTOADO1.js: ghi chú T3–T6 đi qua `so()` (tầng cũ), không ngầm nói phần vá chặn.
- HOP_DONG_API_KH.md: "Ghi chú v25" dời lên trước "Ghi chú v22".
- thu_KHMUA2.js A2a: bỏ điều kiện thêm `r.j.toa_do === null` — chỉ sửa đúng dòng danh sách (LUAT §6.7).
- Bằng chứng đỏ trên gốc chạy lại cho cả hai bài đổi (bang_chung_do.txt mục "Vòng sửa 1"); số ca không đổi (37, 72).
- Kiểm sau vòng sửa 1 (HEAD 8459c35f): `--day-du` chạy NỀN lần đầu đỏ 1 bài `thu_gia_lap.js` "data/ không đổi" (pos_thu.db đổi lúc 04:57:59 UTC) —
  truy nguyên (K2): chạy riêng thu_gia_lap 179 đạt · 0 hỏng; thu_GIAOTOADO1 chạy riêng không đổi giờ sửa pos_thu.db; trùng lúc Stop hook chạy bộ kiểm
  chồng lên lượt nền. Chạy lại `--day-du` ở tiền cảnh, một mình: PASS 148 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có sẵn).

## Soát độc lập — /ra-soat vòng 2 (agent general-purpose, HEAD 0afa4126) — chép nguyên
ĐẠT. Còn 3 lỗi nhẹ, không lỗi nào đụng tiền. Đáng chú ý nhất: một đột biến người soát tự dựng vẫn SỐNG (ca quá km mà Ahamove có trả toạ độ).

Năm điểm vòng 1 nêu đều đã sửa đúng: bỏ vế `Number.isFinite` (giaoHang.js:123; chú thích "đã qua so()" đúng: ahamove.js:53, :76, :124, :134); log chạy TRƯỚC chặn
quá km (giaoHang.js:144 trước :145); "Ghi chú v25" đầu mục ghi chú (HOP_DONG_API_KH.md:56); thu_KHMUA2.js:280–282 chỉ đổi đúng dòng danh sách (§6.7);
chú thích T3–T6 ghi đúng tầng so() (thu_GIAOTOADO1.js:149).
Người soát tự chạy: thu_GIAOTOADO1 37/0; dot_bien.py đối chứng XANH 37, 11/11 BẮT; thu_HOPDONG_KH 122/0; 3 đột biến tự thêm: X-tren-mo (`x < b`) BẮT ở T7 sát
khung trên; X-dao (đảo lat/lng) BẮT ở T1; X-qua-km-log-khong SỐNG.

LỖI TÌM ĐƯỢC:
- cong_cu/thu_GIAOTOADO1.js:182–185 (T12) + :69 (XA không có trong DEN) — ca quá km chỉ thử khi Ahamove KHÔNG trả toạ độ; đột biến "quá km thì luôn log
  `[GIAO] toa_do khong`" làm bài xanh trọn — bỏ sót đúng ca vòng sửa 1 nhắm tới (ghim bị đẩy ra xa, Ahamove CÓ trả toạ độ → log phải `co`). Sửa: thêm địa chỉ
  xa CÓ toạ độ vào DEN, ca 400 QUA_KHOANG_CACH, không `toa_do`, log đúng một dòng `[GIAO] toa_do co`; thêm đột biến. — K3, nhẹ.
- viec/GIAO-TOA-DO-1/ke_hoach.md:12–13 ("log … sau khi lưu") và :32 ("T12 quá km → 400 như cũ, không log toa_do") — trái code hiện tại và T12 mới. — K4, nhẹ.
- viec/GIAO-TOA-DO-1/trang_thai.md:20 tiêu đề còn "10/10 BẮT" (bảng có 11, :31 ghi 11/11); :16 còn "gốc 2 đạt · 35 hỏng" trong khi gốc sau vòng sửa 1 là
  1 · 36 (bang_chung_do.txt:59 đúng). — K1 (cập nhật lại MỌI số sau vòng sửa), nhẹ.

NGHI NGỜ:
- giaoHang.js:138–141 — nhánh AHAMOVE_PHI_0 trả về trước dòng log :144: Ahamove đã trả lời mà không có dòng `toa_do`. A4 "mỗi lần báo phí", phiếu không nói nhánh
  này. Nhẹ, cách hiểu chứ không phải lỗi chắc chắn.
- "toa_do = ĐÚNG điểm Ahamove dùng tính km" (HOP_DONG_API_KH.md:57, BAO_APPKH.md:5) ở cách chữ — path[1] có đúng là điểm tính km không thì chưa kiểm với Ahamove
  thật; hồ sơ đã ghi CHƯA KIỂM (BAO_APPKH.md:8).

Soát theo 8 mục: 1 K3 — HTTP thật + đọc lại dòng so bằng (:134, :166, :191, :197, :208); ngưỡng 4 cận hai phía (:154–159); gốc đỏ 1 · 36; lỗ duy nhất ca quá km có
toạ độ. 2 K4 — taoBaoPhi 3 chỗ đã xử lý; lat/lng một lần (:142) cho INSERT (:147) và trả (:150); gọi xe chép cột (:182); danhSach ở Phát hiện; sót hai câu ke_hoach.
3 K5 — không phép chặn mới; mọi luồng (T1, T2, T2b, T8, T9, T10, T12, H1) như cũ. 4 K1 — chú thích code đúng; lệch chỉ ở hồ sơ. 5 Tiền — không trường tiền mới,
T9 khoá. 6 P1 — không đụng client/. 8 Đơn giản — code gọn; bài 226 dòng vượt ~150 nhưng chủ yếu bảng ca.

NGHIỆM THU: 6/6 mục có bằng chứng · mục thiếu: không (A6 còn chờ cổng ở 11.4). A1 giaoHang.js:122–124, :142–150, T1 T7 T8 H1 T9; A2 kh/giao.js:56, HOP_DONG :3 :50
:56–62 :441 :463 :581, T10 T13, thu_HOPDONG_KH 122/0; A3 routes/giao-hang.js:15, :25, T1 T9; A4 giaoHang.js:144, T11 T12, BV-log VS-log-lo-toa-do VS-log-sau-qua-km;
A5 bang_chung_do.txt + VS-tra-bp-lat BV-khung BV-kh-truong BẮT; A6 npm test 144/0 (b0fb8ab1), --day-du 148/0 (8459c35f), BAO_APPKH.md, CHƯA KIỂM Ahamove thật.

CHƯA SOÁT ĐƯỢC: không dựng bản gốc 169b686 (dựa bang_chung_do.txt); không chạy npm test / --day-du / cong.js; Ahamove thật; không chạy thu_KHMUA2.js.

BÀI HỌC:
- KHOÁ: vòng sửa đổi một nhánh CÓ GIÁ TRỊ (log co / khong) ở đường mới (quá km) → ca cho MỖI giá trị trên đường đó + đột biến "đường mới luôn trả một giá trị cố định".
- NGUYÊN TẮC (K4): vòng sửa đổi hành vi → grep ke_hoach.md và trang_thai.md tìm câu cũ trái nghĩa và con số cũ (10/10, 2 · 35), sửa cùng commit.
- NGUYÊN TẮC (A4): log chẩn đoán "mỗi lần gọi X" cần nói rõ nhánh nào ngoài X đã trả lời mà không log (ở đây: phí 0).

## Vòng sửa 2 (theo /ra-soat vòng 2 — chỉ các điểm soát nêu)
- thu_GIAOTOADO1.js: thêm địa chỉ xa CÓ toạ độ (XA_CO) + ca T12b (400 QUA_KHOANG_CACH, không `toa_do`, log đúng một dòng `co`); gốc 1 · 37, vá 38 · 0
  (bang_chung_do.txt, `SỐ CA` 38). Đột biến VS-qua-km-log-khong (đột biến SỐNG của người soát) → BẮT ở T12b. dot_bien.py: 12/12 BẮT, đối chứng XANH 38.
- ke_hoach.md mục 1 + dòng T12: sửa câu cũ trái nghĩa ("log sau khi lưu", "T12 không log"). trang_thai.md: số cũ (10/10, 2 · 35) ghi rõ là số lần đầu.
- Nghi ngờ nhánh AHAMOVE_PHI_0 (giaoHang.js, trả về trước log): KHÔNG đổi — A4 "mỗi lần báo phí"; phí 0 là báo phí hỏng, đã có log riêng `[GIAO] phi_0`
  (GIAO-4). Ghi Phát hiện để chat / chủ quán chọn nếu cần.

## Kiểm sau vòng sửa 2
- `node cong_cu/thu_GIAOTOADO1.js` 38 · 0; `dot_bien.py` 12/12 BẮT (đối chứng XANH 38); `--day-du` (tiền cảnh, a01a56a9): PASS 148 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có sẵn).
- Không gọi soát vòng 3: vòng 1 và vòng 2 đều ĐẠT (chỉ lỗi nhẹ, không tiền / bảo mật); vòng sửa 2 chỉ thêm một ca + một đột biến + sửa hồ sơ đúng điểm soát nêu.
- Soát bảo mật (bước 8b): phiếu ghi `không` → bỏ qua.

## Nghiệm thu — đếm từng mục
- A1 taoBaoPhi trả `toa_do` = đúng cặp đã lưu, null khi thiếu / không số / ngoài khung; không đổi km, phí, can_xac_nhan, hạn, mã: giaoHang.js (KHUNG_VN, toaDoXem, taoBaoPhi);
  ca T1, T2, T2b, T3–T7 (gồm sát khung hai phía), T8, T9, T12, T12b, H1; đột biến VS-tra-bp-lat, VS-luu-bp-lat, BV-khung, VS-khung-*, VS-chi-kiem-lat.
- A2 `/api/kh/giao/bao-phi` trả `toa_do` + hợp đồng (bảng cửa, Ghi chú v25, nhật ký v25, PHIEN_BAN 25, JSON phien_ban 25 + `tra`): kh/giao.js; ca T10 ×3, T13;
  thu_HOPDONG_KH.js 122 · 0 (bài khoá có mặt, không khoá danh sách → không phải sửa); đột biến BV-kh-truong.
- A3 quầy nhận `toa_do` (routes/giao-hang.js `...kq`, không đổi màn quầy): ca T1, T9; đột biến BV-quay-truong.
- A4 log `[GIAO] toa_do co|khong` không toạ độ / địa chỉ: ca T11 (mọi ca), T12, T12b; đột biến BV-log, VS-log-lo-toa-do, VS-log-sau-qua-km, VS-qua-km-log-khong.
- A5 bài đỏ trên gốc + 3 đột biến phiếu đòi + thu_HOPDONG_KH xanh: bang_chung_do.txt (gốc 1 · 37 → vá 38 · 0); VS-tra-bp-lat · BV-khung · BV-kh-truong BẮT.
- A6 npm test / --day-du / cổng / BAO_APPKH.md / CHƯA KIỂM Ahamove thật: npm test PASS 144 · FAIL 0 (b0fb8ab1); --day-du 148 · 0 (a01a56a9); cổng — dòng dưới;
  BAO_APPKH.md có; CHƯA KIỂM ghi ở BAO_APPKH.md và báo cáo.

## Bài học
1. Soát vòng 1: vế `Number.isFinite` không ca / không đột biến khoá (tầng `so()` đã chuẩn hoá) → **NGUYÊN TẮC** (K3, đã có ý ở bổ sung 11.11 "đột biến cho TỪNG vế
   kiểm" — đề xuất nối thêm: "vế mà tầng trên đã chuẩn hoá thì bỏ, đừng giữ vế không thử được"). Ngoài Phạm vi (KHUON_LOI.md) → đề xuất, máy không sửa.
2. Soát vòng 1–2: log chẩn đoán đặt sau nhánh chặn (quá km) bỏ sót đúng ca cần chẩn đoán; rồi ca mới chỉ phủ MỘT giá trị (khong) trên đường mới → **KHOÁ** (đã làm
   trong Phạm vi): T12 + T12b + đột biến VS-log-sau-qua-km, VS-qua-km-log-khong. **NGUYÊN TẮC** đề xuất cho KHUON_LOI.md K3: "đổi nhánh có giá trị (co / khong)
   sang đường mới → một ca cho MỖI giá trị trên đường đó + đột biến 'đường mới luôn một giá trị'".
3. Soát vòng 2: hồ sơ (ke_hoach, trang_thai) còn câu cũ trái nghĩa và số cũ sau vòng sửa → **BỎ** — K4 / K1 bổ sung 11.11 đã ghi đúng điều này; lỗi của máy là không
   làm theo, không cần luật mới.
4. Bộ kiểm đỏ `thu_BH2` / `thu_NDAPI1` vì kho NÔNG (`bad revision cbbb809..HEAD`) → **KHOÁ đề xuất** (ngoài Phạm vi — `tu_chay/`): hook mở phiên hoặc bước 1.3 của
   /lam-viec chạy `git fetch -q --unshallow` khi `--is-shallow-repository` = true, kể cả khi HEAD = FETCH_HEAD (hôm nay bước 1.3 chỉ unshallow khi lệch hai phía).
5. `--day-du` chạy NỀN đỏ `thu_gia_lap` "data/ không đổi" — trùng lúc Stop hook chạy bộ kiểm chồng lên → **NGUYÊN TẮC** đề xuất (K3 "lỗi thất thường"): không chạy bộ
   kiểm ở nền rồi kết thúc lượt (Stop hook chạy chồng); chạy `--day-du` ở tiền cảnh. Ngoài Phạm vi → đề xuất.
6. Người gác chặn 8 loại lệnh (B-BIMAT-CHU ×3, B-CD-VITRI ×3, B-PHANTICH ×5, GIT-LENH, GIT-TUYCHON ×2, SED-I, B-DICHCHU, G5-NGOAIPV — gồm cả của agent phụ) → **BỎ**:
   luật người gác đúng, máy làm lại theo hướng dẫn; riêng việc dựng bản gốc để lấy bằng chứng đỏ (worktree / `git -C` bị chặn) đã có cách: chép server/ vào nháp
   + `git show <gốc>:<file>`.
- Dọn (11.3): không có lời dặn nào trong KHUON_LOI.md / CLAUDE.md được phép kiểm mới làm thay trong việc này.

## Báo cáo 7 mục
VIỆC:        GIAO-TOA-DO-1 — báo phí giao trả thêm toạ độ ghim `toa_do` để App KH cho khách "Xem chỗ ghim" trước khi đặt
ĐÃ SỬA:      server/utils/giaoHang.js — KHUNG_VN + toaDoXem (khung VN lat 8–24, lng 102–110); taoBaoPhi tính lat/lng MỘT lần cho INSERT và `toa_do`, log
             `[GIAO] toa_do co|khong` trước chặn quá km; trả `toa_do` (quầy nhận qua `...kq` routes/giao-hang.js — không sửa file đó).
             server/routes/kh/giao.js — danh sách trắng thêm `toa_do`, sửa chú thích đầu file. HOP_DONG_API_KH.md — v25 (bảng cửa, Ghi chú v25, JSON, nhật ký).
             kiem_tra_truoc_khi_giao.js — chạy thu_GIAOTOADO1.js. cong_cu/thu_GIAOTOADO1.js mới. cong_cu/thu_KHMUA2.js A2a — danh sách trắng thêm `toa_do` (LUAT §6.7).
BÀI THỬ:     thu_GIAOTOADO1.js trên gốc → ĐỎ 1 · 37 (T1…T13, T12b, H1); sau vá → XANH 38 · 0. thu_KHMUA2.js gốc ĐỎ ở A2a → vá 72 · 0. Đột biến 12/12 BẮT.
             npm test PASS 144 · FAIL 0; --day-du PASS 148 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 có sẵn).
ĐÃ RÀ K4:    grep "taoBaoPhi" server → 3 chỗ (định nghĩa, routes/giao-hang.js spread, routes/kh/giao.js danh sách trắng) — đã xử lý hết; `danhSach` trả lat/lng thô
             pos_giao_chuyen (có từ GIAO-1) → Phát hiện, không sửa.
CHƯA KIỂM:   Ahamove THẬT có trả lat/lng trong trả lời báo phí (estimate, cách chữ) không — tài liệu không hứa; hộp cát chỉ có Ahamove giả. Xem log `[GIAO] toa_do`
             trên Render sau khi gộp. path[1] có đúng là điểm Ahamove dùng tính km không — chưa đối chiếu Ahamove thật. Bằng chứng đỏ dựng từ bản chép server/ + 3 file
             gốc trong nháp (không chạy trên checkout gốc thật — client/dist không có ở bản chép). Không thử tay trên điện thoại (không đổi màn).
GIT:         xem `git log --oneline -2` ở câu trả lời cuối.
BÀI HỌC:     KHOÁ 2 (1 đã làm: T12/T12b + đột biến; 1 đề xuất: unshallow) · NGUYÊN TẮC 3 (đề xuất KHUON_LOI.md K3) · BỎ 2 — chi tiết ở ## Bài học

## Cổng (bước 11.4)
`node tu_chay/cong.js chay . 169b686^ HEAD viec/GIAO-TOA-DO-1` ở HEAD 50463c02, cây sạch:
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: 50463c02

## Chat bàn 44 soát lần cuối (01.12.2026)
- Đọc diff: giaoHang.js tính lat/lng MỘT lần cho INSERT + toa_do (khung VN có tên), log trước chặn km; routes/kh/giao.js thêm toa_do vào danh sách trắng; quầy nhận qua ...kq.
- A6: cong_cu/thu_KHMUA2.js (bài khoá danh sách, LUAT §6.7) → chat thêm vào Phạm vi bằng commit `PHIEU: GIAO-TOA-DO-1`.
- Ghép main 42fe28e4 (#121, #122 ANH-MON-2 v25): hợp đồng việc này đổi **v25 → v26** (Ghi chú v26 trên v25, bảng cửa trỏ "Ghi chú v26", nhật ký v26 sau v25,
  PHIEN_BAN 26, JSON 26). Chạy trên head: thu_GIAOTOADO1 38/0 · thu_KHMUA2 72/0 · thu_HOPDONG_KH 124/0 · thu_ANHMON2 26/0 · thu_ANHMON1 80/0 · thu_KH1 157/0
  (SỐ CA không đổi). `--day-du`: PASS 148 · FAIL 1 (thu_NDAPI1 — lỗi môi trường hộp cát chat, y trên main; PR chạy xanh).
- Phát hiện máy giữ nguyên (việc sau): báo phí 0đ chưa có dòng log toa_do; danhSach màn Giao hàng trả lat/lng thô.

HEAD ĐÃ KIỂM: 7d0e45d3
