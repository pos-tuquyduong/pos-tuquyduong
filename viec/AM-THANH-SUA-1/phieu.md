# AM-THANH-SUA-1 — Tải tiếng lên: báo đúng lỗi "tệp nặng quá" (không báo nhầm "dài quá")

<!-- Phiếu do chat POS soạn 02.12.2026 15:05 (bàn 44, main 9d63f722). Máy: Claude Code · SONNET. Việc THƯỜNG (không tiền, không đổi quyền) → chạy thẳng tới
     hết, KHÔNG chờ duyệt kế hoạch. Chỉ quầy — KHÔNG đổi /api/kh.
     LỜI CHỦ QUÁN 02.12 14:59: "sao tôi tải thử âm thanh lên có 1s mà máy lại báo là 'Tiếng dài quá — cắt còn dưới 5 giây rồi tải lại'".
     CHAT ĐÃ ĐO: tệp của chủ quán là WAV PCM 16 bit mono 44,1 kHz, 1,99 giây, 175.632 byte (> GIOI_HAN_AM_THANH 100 KB). Đổi sang mp3 96 kbps → 24.809 byte, 2,04 giây.
     CHAT ĐÃ ĐỌC (main 9d63f722): client/src/pages/CaiDat/AmThanh.jsx:12 LOI_DAI; :16 `kichThuoc > gioiHan.byte` → LOI_DAI (câu thời lượng cho lỗi DUNG LƯỢNG);
       :87 chonTep kiểm byte lần nữa → LOI_DAI; :134 dòng hướng dẫn có sẵn số giây + KB. server/routes/am-thanh.js:23 LOI_QUA_DAI; :32 413 AM_THANH_QUA_LON dùng
       câu thời lượng; :78 400 AM_THANH_QUA_DAI (đúng). Gốc lỗi ở PHIẾU AM-THANH-1 A3 (chat ghi một câu cho cả hai lỗi) — máy làm đúng phiếu. -->

## Mục tiêu
Tải tiếng lên mà tệp NẶNG quá thì báo đúng là nặng quá (kèm số KB của tệp và giới hạn) và chỉ cách sửa; câu "dài quá — dưới 5 giây" chỉ dùng khi tiếng thật sự dài.

## Nghiệm thu
- A1 Hai lỗi, hai câu, mỗi câu MỘT chỗ (hằng số / hàm có tên, máy chủ và quầy dùng cùng cách dựng câu — không viết số cứng 100 / 5 trong câu):
  - Nặng quá (quầy, trước khi gửi): "Tệp nặng {n} KB, tối đa {gioi_han} KB — tệp .wav thường nặng, hãy dùng .mp3 hoặc .m4a (ghi âm trên iPhone ra .m4a là vừa)".
    {n} = dung lượng tệp làm tròn LÊN theo KB (175.632 byte → "172 KB"; không bao giờ in số ≤ giới hạn cho tệp vượt giới hạn).
  - Nặng quá (máy chủ, 413 AM_THANH_QUA_LON — máy chủ chưa đọc hết thân nên không biết số byte): "Tệp nặng quá, tối đa {gioi_han} KB — hãy dùng .mp3 hoặc .m4a".
  - Dài quá (giữ nguyên ý, 400 AM_THANH_QUA_DAI và ở quầy): "Tiếng dài quá — cắt còn dưới {giây} giây rồi tải lại" (số giây lấy từ THOI_LUONG_TOI_DA_MS).
  - `code` giữ nguyên (AM_THANH_QUA_LON / AM_THANH_QUA_DAI). Thứ tự kiểm ở quầy giữ: byte trước, rồi đọc thời lượng.
- A2 `kiemTepTruocKhiGui` (export, AmThanh.jsx) trả câu nặng-quá cho tệp vượt byte và câu dài-quá cho tệp vượt thời lượng; `chonTep` không còn đường thứ hai
  dựng câu riêng (dùng chung hàm — K4: grep mọi chỗ `LOI_DAI` / `LOI_QUA_DAI`).
- A3 Không đổi giới hạn (100 KB, 6.000 ms phía máy chủ / 5 giây trong câu, 12 tiếng), không đổi bảng, không đổi đường.
- A4 Bài thử: `cong_cu/thu_AMTHANH1.js` A7 đổi theo hành vi chủ quán đã duyệt (LUAT §6.8 — bài sửa thường: bản mới ĐỎ trên gốc, ghi `SỐ CA`): 413 nhắc "KB" và
  ".mp3", KHÔNG nhắc "giây". Thêm ca (đỏ trên gốc): quầy 175.632 byte → câu có "172 KB" và "100 KB", không có "giây"; đúng 100 KB + 1 byte → nặng-quá (biên);
  đúng 100 KB → '' khi thời lượng hợp lệ (K5: tệp vừa đủ vẫn tải được); 6.001 ms → dài-quá, không có "KB"; 1.990 ms + 24.809 byte → '' (luồng của chủ quán
  sau khi đổi mp3). Đột biến có đối chứng: câu nặng-quá dùng lại câu dài-quá · làm tròn XUỐNG · bỏ số KB · máy chủ 413 dùng câu dài-quá.
- A5 `npm test`, build `client/dist`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT; `/ra-soat`. Thử tay (báo cáo): Quản lý › Âm thanh › tải một tệp .wav ~170 KB
  → thấy câu "Tệp nặng 1xx KB, tối đa 100 KB…"; tải tệp .mp3 2 giây → tải được.

## Phạm vi
- viec/AM-THANH-SUA-1/**
- client/src/pages/CaiDat/AmThanh.jsx
- server/routes/am-thanh.js
- server/utils/amThanh.js
- client/dist/**
- cong_cu/thu_AMTHANH1.js
- cong_cu/thu_AMTHANHSUA1.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~30 dòng code + ~60 dòng thử. **Phương án đơn giản nhất đã xét:** chỉ tách câu báo (không tự đổi định dạng tệp ở máy — trình duyệt không nén mp3 sẵn; không
nới giới hạn — mp3 / m4a 5 giây vẫn dưới 100 KB).

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không (chỉ đổi chữ báo lỗi; giới hạn, quyền, kiểm byte đầu giữ nguyên)

## Cấm
- KHÔNG đổi giới hạn byte / thời lượng / số tiếng, KHÔNG đổi quyền, bảng, đường.
- KHÔNG đổi /api/kh, App KH.
- KHÔNG gộp, KHÔNG đụng main.
- Neo đột biến cũ `viec/AM-THANH-1/dot_bien.py:115–118` (chuỗi `return LOI_DAI;`) có thể chết → ngoài Phạm vi, ghi Phát hiện (K4).
