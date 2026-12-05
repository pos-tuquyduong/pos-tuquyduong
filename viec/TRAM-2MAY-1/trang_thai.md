# TRAM-2MAY-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/TRAM-2MAY-1`; HEAD = FETCH_HEAD = `d5d25e0` (bằng nhau, không kéo). Kho mở ở dạng nông → đã `git fetch -q --unshallow origin viec/TRAM-2MAY-1` (chỉ tải lịch sử) để các phép kiểm lịch sử (G1/B3/A2) đo được.
- `git log --oneline -3` lúc mở:
  ```
  d5d25e0 PHIEU: TRAM-2MAY-1 — che do 2 may: phieu pha che ra may bill, khong chan ca lenh in (chat ban 46)
  493e22a Merge pull request #149 from pos-tuquyduong/viec/TRAM-IN-TEM-1
  aa11738 TRAM-IN-TEM-1: ket qua cong, bai hoc, bao cao 7 muc, HEAD da kiem
  ```
- Không có thông báo đổi model giữa phiên; Stop hook chỉ đòi push (đã push), không đòi `git config` / amend / rebase.

## Kế hoạch
`ke_hoach.md` (phương án A: một hàm `mayCuaTo`). Agent phụ soát kế hoạch → không ra ngoài Phạm vi; nhắc sửa số dòng, xoá `loaiCuaCheDo` khỏi `module.exports`, gộp `may_chan` theo MÁY — đã làm.

## Bảng "chỗ vá → đột biến" (viec/TRAM-2MAY-1/dot_bien.py — 16 đột biến, 16/16 BẮT, đối chứng XANH 19/0)
| Chỗ vá | Đột biến |
|---|---|
| `hangDoiIn.js` `mayCuaTo` (2 máy: pha_che → bill) | BV-PHA-CHE-2MAY-RA-PC · VS-PHA-CHE-2MAY-RA-TEM · VS-PHA-CHE-3MAY-CUNG-RA-BILL |
| `quayGuiIn` bỏ chặn 400 | BV-CHAN-400-TRO-LAI |
| `themDonApp` dùng `LOAI` | VS-DON-APP-LOC-PHA-CHE-2MAY |
| `tramNhan` `loaiSan` + `may` của lệnh | VS-LOAI-SAN-BO-PHA-CHE · VS-LOAI-SAN-THEO-BANG-CU · VS-LENH-MAY-THEO-BANG-CU |
| `tomTat` gộp `may_chan` theo MÁY | VS-MAY-CHAN-KHONG-CONG-DON · VS-MAY-CHAN-THEO-BANG-CU |
| Màn Trạm in: dòng chữ khi `cheDo === 2` | BV-DONG-CHU-BO · VS-DONG-CHU-LUON-HIEN · VS-DONG-CHU-CHI-O-3-MAY · VS-DONG-CHU-TRONG-COMMENT · VS-DONG-CHU-AN-DISPLAY-NONE · VS-DONG-CHU-LUON-FALSE |

## Bằng chứng đỏ
`bang_chung_do.txt`: trên cây gốc `d5d25e0` — `thu_P17.js` 103 đạt · 5 hỏng (B1, B6, B8, B8b, B15b: hành vi chủ quán duyệt đổi → bài SỬA thường, luật 6.8, không ghi vào "Bài thử cũ sửa"); `thu_TRAM2MAY1.js` 9 đạt · 10 hỏng. Sau soát vòng 1 chỉ đổi biểu thức ca C1 (vẫn đỏ trên gốc vì dòng chữ chưa tồn tại) — số ca vẫn 19.

## Soát độc lập `/ra-soat` — vòng 1 (nguyên văn tóm lược của agent soát)
KHÔNG ĐẠT — chỉ lỗi nhẹ về chất lượng bài thử, không lỗi hành vi ở máy chủ / trạm / đường tiền:
1. `cong_cu/thu_TRAM2MAY1.js:240` (C1) — K3, xanh oan: regex lỏng khớp cả dòng nằm trong comment, `display:none`, `&& false`. → ĐÃ SỬA: regex khoá đúng MỘT dòng JSX nguyên vẹn + 3 đột biến mới (TRONG-COMMENT, AN-DISPLAY-NONE, LUON-FALSE), cả ba BẮT.
2. `kiem_tra_truoc_khi_giao.js` — `thu_TRAM2MAY1.js` chưa đăng ký `chayBaiThat` nên `npm test` không phủ. → ĐÃ SỬA: thêm một dòng đăng ký (THÊM phép kiểm, được phép — CLAUDE.md §6).
Nghi ngờ (không chặn): (a) `so_app_cho` đếm LỆNH nhưng nhãn ghi "N đơn App chờ in" — lệch từ trước, nay 1 đơn = 3 → ghi Phát hiện; (b) ngân sách thử vượt; (c) phiếu A1 viết "dùng ở máy chủ VÀ trạm" — thực tế trạm không cần đổi.
Nghiệm thu: 4/5 có bằng chứng máy, A5 là thử tay.

## Nghiệm thu (đếm từng mục)
- A1: `thu_TRAM2MAY1.js` A1 (200, 3 lệnh), A2 (cả bill & phiếu pha chế `may = "bill"`), A3/A3b (tem không đi máy bill), A4 (đơn App 2 máy có pha_che), A5/A5b (bill hết giấy → hai lệnh chờ, `may_chan` một mục so 2, có giấy lại thì nhận), A6 (in lỗi → `loi`, không tự in lại), A7 (K5 luồng hợp lệ); `thu_P17.js` B1, B6, B8, B8b, B15b. ✓
- A2: `thu_TRAM2MAY1.js` B0–B4b (3 máy giữ nguyên; cấu hình cũ IP pc = IP bill lưu + trạm nhận đúng, mỗi tờ MỘT lệnh; đổi 3↔2 khi còn lệnh chờ không mất); `thu_P17.js` B16/B16b/B16c vẫn xanh. ✓
- A3: `thu_TRAM2MAY1.js` C1/C2 + 6 đột biến dòng chữ; bản dựng `client/dist` đã build (`--day-du` 170/0). ✓ (dò chuỗi nguồn JSX, không render — xem CHƯA KIỂM)
- A4: bài đỏ trên gốc (`bang_chung_do.txt`), 16/16 đột biến BẮT, `npm test` / `--day-du` / `tram_in/thu_tram.js` (32/0) xanh; `/ra-soat` vòng 1 xem trên; `cong.js chay` — xem cuối file. ✓
- A5: thử tay của chủ quán — CHƯA KIỂM bằng máy. `tram_in/*.js` KHÔNG đổi → KHÔNG phải chạy lại bộ cài trạm.

## Phát hiện (ngoài phạm vi, không sửa)
- `server/utils/hangDoiIn.js` `tomTat` `so_app_cho` + `client/src/pages/TramIn/index.jsx` nhãn "N đơn App chờ in": đếm lệnh, gọi là đơn (lệch từ trước; 2 máy giờ 3 lệnh/đơn). Chủ quán quyết nhãn.
- Phiếu A1 ghi "một hàm … VÀ trạm (`cacMay`)": `cacMay` (tram_in.js:61) là danh sách máy trạm HỎI trạng thái (2 máy = bill, tem — đúng, vì phiếu pha chế đi máy bill), trạm in vào `ip[lenh.may]` do máy chủ gửi → không cần đổi.
- Kho mở dạng nông làm 3 phép lịch sử đỏ (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2: "không đo được") — hết sau `--unshallow`; môi trường, không phải lỗi mã.

## Báo cáo 7 mục
```
VIỆC:        TRAM-2MAY-1 — Chế độ 2 máy: phiếu pha chế in ra MÁY BILL (không chặn cả lệnh in)
ĐÃ SỬA:      server/utils/hangDoiIn.js:37 — hàm mayCuaTo(loai, cheDo) (2 máy: pha_che → 'bill'; 3 máy: 'pc') thay loaiCuaCheDo;
             quayGuiIn (sau dòng LOAI_TO_SAI, ~:57) bỏ chặn 400 KHONG_CO_MAY_PHA_CHE; :84 themDonApp dùng LOAI; :136,:145 tramNhan loaiSan + may của lệnh qua mayCuaTo;
             :219-224 tomTat gộp may_chan theo MÁY. client/src/pages/TramIn/index.jsx:211 — dòng "Phiếu pha chế in ra máy bill" khi cheDo === 2
             (+ build client/dist). kiem_tra_truoc_khi_giao.js — đăng ký thu_TRAM2MAY1. cong_cu/thu_P17.js B1/B6/B8/B8b/B15b theo hành vi duyệt đổi.
BÀI THỬ:     chạy trên cây gốc d5d25e0 → ĐỎ: thu_TRAM2MAY1 A1 (HTTP 400 KHONG_CO_MAY_PHA_CHE), A2, A3b, A4, A5, A5b, A6, A7, B4, C1 (10 ca); thu_P17 B1, B6, B8, B8b, B15b.
             Sau khi vá → XANH: thu_TRAM2MAY1 19/0 · thu_P17 108/0 · tram_in/thu_tram.js 32/0 · 16/16 đột biến BẮT.
ĐÃ RÀ K4:    grep "loaiCuaCheDo" ở server/ client/src/ tram_in/ cong_cu/ kiem_tra → 0 chỗ còn lại; grep "MAY_CUA" → hangDoiIn.js (bảng nền, vòng `trang`, vòng gộp máy) + routes/in.js:118 (kiểm IP) — không còn chỗ dùng MAY_CUA[loai] cho lệnh; themDonApp/tomTat/tramNhan/quayGuiIn đã xử lý hết.
CHƯA KIỂM:   (1) A5 — thử tay trên máy thật: máy bill ra bill + phiếu pha chế cắt rời, khổ phiếu pha chế (mặc định 80 mm) khớp XP-Q80BS; máy không kiểm được phần cứng.
             (2) Dòng chữ màn Trạm in chỉ khoá bằng dò MỘT dòng JSX nguyên vẹn + đột biến, KHÔNG render component thật.
             (3) Trạm in thật (tram_in.js) không đổi nên chưa thử lại với lệnh pha_che may='bill' — chỉ máy chủ giả trạm (thu_TRAM2MAY1) và đọc code (tram_in.js:69 in vào ip[lenh.may]).
GIT:         xem dòng log ở cuối file.
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 1 · BỎ 2
```

## Bài học
- **KHOÁ (1)** — Bài thử mới của một phiếu phải được nối vào `kiem_tra_truoc_khi_giao.js` (`chayBaiThat`), không thì `npm test` xanh mà không phủ nó (soát vòng 1 bắt). Làm luôn (file trong Phạm vi): đã đăng ký `thu_TRAM2MAY1.js`. Đề xuất cho chat soát (ngoài việc này): một phép kiểm tự động "mọi `cong_cu/thu_*.js` mà phiếu ghi trong Phạm vi đều có `chayBaiThat`" + ca đỏ = bài chưa đăng ký.
- **NGUYÊN TẮC (1)** — K3 (lặp BAO-1a): ca "dòng chữ hiện / ẩn theo điều kiện" mà chỉ dò chuỗi nguồn JSX xanh oan với comment, `display:none`, `&& false`. Đề xuất ghi vào KHUON_LOI.md (ngoài Phạm vi): bài thử giao diện phải render thật HOẶC khoá đúng MỘT dòng nguyên vẹn + có đột biến "luôn không vẽ / nằm trong comment / ẩn".
- **BỎ (2)** — Kho mở nông làm 3 phép lịch sử đỏ oan (hết sau `--unshallow`; môi trường, một lần); người gác chặn lệnh chạy file script khi nối `&&`/`;` hay có chữ SECRET trong file chưa commit (làm theo hướng dẫn: commit trước, lệnh đứng một mình).

## Kết quả cổng (đứng ở HEAD 26ff0672, cây sạch, sau vòng sửa 1)
- `npm test`: PASS 167 · FAIL 0 · CẢNH BÁO 1 (đã gồm `thu_TRAM2MAY1.js`).
- `--day-du`: 170 đạt · 0 hỏng (chạy trước vòng sửa 1; vòng 1 chỉ đổi bài thử + đăng ký bài + `dot_bien.py`, không đổi `server/` / `client/src/`, dist vẫn khớp).
- `node tu_chay/cong.js chay . d5d25e0^ HEAD viec/TRAM-2MAY-1`:
✓ CỔNG CHẠY ĐẠT
- `/ra-soat`: vòng 1 KHÔNG ĐẠT (2 lỗi nhẹ chất lượng bài thử — đã sửa trong vòng sửa 1, xem trên); chưa gọi lại agent soát lần 2 (tối đa 3 vòng; còn dư) — chat soát có thể soát lại.

GIT (`git log --oneline -3` lúc ghi): 26ff0672 TRAM-2MAY-1: trang_thai, bao cao 7 muc, bai hoc (chua co ket qua cong) · 891ba0fa TRAM-2MAY-1: soat vong 1 … · c9dee1e2 TRAM-2MAY-1: bang chung do + SO CA

HEAD ĐÃ KIỂM: 26ff0672

## Chat bàn 46 soát lần cuối (05.12.2026 23:55)
- Ghép main (sau #150 GIAO-MA-1, #151 VI-QUA-2, #152 TU-THU-1, #153 LOGO-CHO-1): xung đột client/dist → build lại; kiem_tra_truoc_khi_giao.js giữ CẢ HAI dòng đăng ký (LOGO-CHO-1 + TRAM-2MAY-1).
- `--day-du` PASS 172 · FAIL 1 (thu_NDAPI1 — môi trường máy chat, main cùng lỗi) · CẢNH BÁO 1 (cũ). Sau gộp: chủ quán chuyển Trạm in về "2 máy" và thử A5.
HEAD ĐÃ KIỂM: 18500c80
