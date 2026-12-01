# THONG-BAO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (01.12.2026)
- Nhánh: viec/THONG-BAO-1 · cây sạch · fetch được.
- HEAD 095cfb3 · FETCH_HEAD 095cfb3 → bằng nhau, không kéo.
- `git log --oneline -3`:
  - 095cfb3 PHIEU: THONG-BAO-1 — phieu (chat ban 44, 01.12)
  - 00ce143 Merge pull request #124 from pos-tuquyduong/viec/GON-MENU-1
  - d11f633 GON-MENU-1: chat ban 44 soat lan cuoi, HEAD DA KIEM 974b29d7

## Bước 2–3 — đọc + kế hoạch
- Phiếu ghi "Chờ duyệt kế hoạch" → viết `ke_hoach.md`, commit, push, DỪNG.
- Kế hoạch: `viec/THONG-BAO-1/ke_hoach.md` (có mục Câu hỏi cho chủ quán / chat).

## Bước 1 (lượt 2, `tiep`) — đối chiếu bản chụp (01.12.2026)
- Nhánh viec/THONG-BAO-1 · cây sạch · HEAD da56a39 · FETCH_HEAD da56a39 → bằng nhau, không kéo.
- `git log --oneline -3`:
  - da56a39 PHIEU: THONG-BAO-1 — chu quan duyet ke hoach + ngoai le LUAT 2 (01.12 19:10), theo hop dong chot, them Pham vi ThongBaoKhach.jsx + AppKhachHang.jsx — chat ban 44
  - f22530e THONG-BAO-1: chat them web-push ^4.0.0 (MPL-2.0; node >= 16) vao package.json + package-lock.json — phieu cho phep, nguoi gac chan may cai — chat ban 44
  - cf79c39 Ghep main 159e8aed (#125 hop dong Da hen iPhone, #126 KHO-THE-1) vao viec/THONG-BAO-1 khi may dang dung — chat ban 44
- Hook mở phiên đã chạy `npm ci` → node_modules/web-push 4.0.0 có mặt.

## Câu hỏi
Q1–Q4 của `ke_hoach.md`: chủ quán đã trả lời 01.12 19:10 (phiếu mục "Chủ quán duyệt kế hoạch"). Không còn câu hỏi mở.

## Đổi so với kế hoạch (theo trả lời chủ quán + code mới ghép)
- Bước nâng cấp: `043` đã bị KHO-THE-1 dùng (`043_the_nguyen_lieu.js`) → bước mới là `044_thong_bao.js`.
- Tên theo hợp đồng chốt: `loai` 'apns' | 'webpush'; `token`; `subscription { endpoint, keys { p256dh, auth } }`; `ten_may` ≤ 40; `cho_phep { don_san_sang }`;
  POST → `{ id }`; DELETE → `{ da_xoa: true }`; `khoa-web` → `{ khoa_cong_khai }`; loại tin `don_san_sang`.
- Giao diện: `CaiDat/ThongBaoKhach.jsx` gắn vào `CaiDat/AppKhachHang.jsx` (thẻ chỉ chủ quán) — Settings.jsx KHÔNG đổi.
- Route khai thẳng ở `kh/index.js` (bài thử hợp đồng quét file đó), xử lý ở `kh/thietBi.js`.
- `web-push` là gói ESM → nạp bằng `import()` lúc gửi (chạy được cả Node không hỗ trợ require ESM).

## Phát hiện
- PH1: Hợp đồng "Đã hẹn" bản chốt của THONG-BAO-1 (phiếu ghi PR #125) KHÔNG có trong nhánh này — `HOP_DONG_API_KH.md` mục "Đã hẹn"
  (dòng 424–437) chưa có `thiet-bi`; thư mục `claude/` (thư iOS, thư POS, cầu nối hàm 9–10) cũng không có trong kho. Máy không đọc được
  PR #125 (người gác chặn `gh`, `git ls-remote`). → Q1.
- PH2: Thẻ Cài đặt "📱 App khách hàng" vẽ ở `client/src/pages/CaiDat/AppKhachHang.jsx` (Settings.jsx:1846–1847 chỉ gọi nó) — file đó
  KHÔNG trong Phạm vi. → Q2.
- PH3: Giỏ không cần pha chế (chỉ thẻ / nạp) tự `xong` lúc đã thu (INSERT donApp.js:358-359 với giá trị chọn ở :390, không qua doiTienTrinh) → không có tin "sẵn sàng".
  Đúng ý (không có gì để lấy), ghi lại để chat biết.
- PH4: Đường xoá khách của quầy `server/routes/registrations.js:36` (ngoài Phạm vi) sẽ để lại dòng `tb_thiet_bi` mồ côi — chat nối cùng XOA-TK-1 lúc gộp.
- PH1, PH2 đã xong (chủ quán trả lời 01.12 19:10). PH5 (A2): XOA-TK-1 xoá tài khoản phải xoá máy của khách — một câu
  `DELETE FROM tb_thiet_bi WHERE khach_id = ?` trong giao dịch xoá; chat nối khi gộp cả hai (máy không làm — ngoài Phạm vi).
- PH6: PUT /api/pos/settings (`server/routes/settings.js`, ngoài Phạm vi) không kiểm `tb_bat` / `tb_tieu_de` / `tb_noi_dung` — giá trị lạ không hại: máy chủ chỉ coi
  `tb_bat === '1'` là bật và cắt độ dài câu lúc đọc (`utils/thongBao.js` docCaiDat). Ghi lại; thêm kiểm ở settings.js là việc khác nếu chủ quán muốn.

## Bước 4–5 — bài thử trước, rồi code
- `cong_cu/thu_THONGBAO1.js` viết TRƯỚC (commit 9839b93), chạy trên server/ gốc → ĐỎ (chi tiết + số ca ở `bang_chung_do.txt`).
- Code: `server/nang_cap/044_thong_bao.js`, `server/utils/khoaThongBao.js`, `server/utils/thongBao.js`, `server/routes/kh/thietBi.js`, móc + cửa trạng thái ở
  `server/routes/kh/quay.js`, route ở `server/routes/kh/index.js`, `server/routes/backup.js` (bỏ cột bí mật + không khôi phục), `client/src/pages/CaiDat/ThongBaoKhach.jsx`
  (gắn ở `AppKhachHang.jsx`), `client/src/utils/api.js`, `HOP_DONG_API_KH.md` v27, `cong_cu/thu_HOPDONG_KH.js`.
- `server/utils/donApp.js` KHÔNG sửa (móc ở route, sau khi trả lời quầy — phương án A của kế hoạch).

## Chỗ vá → đột biến (`viec/THONG-BAO-1/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| khoá chống trùng tb_da_gui (thongBao.donXong) | BV-CHONG-TRUNG |
| gửi SAU khi trả lời quầy, ngoài giao dịch, có hết giờ | VS-GUI-TRUOC-TRA · VS-GUI-TRONG-GD · VS-HET-GIO-60 |
| lọc đơn giao / đúng khách / cho_phep / công tắc | BV-LOC-GIAO · BV-LOC-KHACH-GUI · BV-CHO-PHEP · BV-CONG-TAC-GUI · BV-CONG-TAC-CUA |
| tự gỡ máy hỏng | BV-GO-410 · BV-GO-BAD · BV-GO-WEB · VS-GO-500 |
| hàng đợi + tốc độ | BV-HANG-DOI · VS-HANG-DOI-201 · VS-HANG-DOI-199 · BV-TOC-DO · VS-TOC-DO-40 |
| nội dung tin | BV-MA-MOI-CHO · BV-CAT-TIEU-DE · VS-LOAI-TIN |
| khoá một module, JWT, cảnh báo một lần, quyền cửa trạng thái | BV-JWT-KID · BV-CANH-MOT-LAN · VS-DOC-KHOA-NGOAI · BV-QUYEN-TRANG-THAI |
| cửa khách: khách từ token, chuyển chủ, 10 máy | BV-KHACH-DELETE · VS-KHACH-THAN · BV-CHUYEN-CHU · VS-TOI-DA-11 · VS-TOI-DA-9 · VS-GO-MAY-MOI · BV-GIU-MAY-VUA-DK |
| chặn SSRF endpoint | BV-CHAN-NOI-BO · VS-HAU-TO-HOST · VS-HAU-TO-KHONG-CHAM · VS-HTTP · BV-CONG |
| kiểm đầu vào token / khoá / tên máy / cho_phep | VS-MA-MAY-63 · VS-MA-MAY-201 · BV-MA-MAY-THUONG · BV-P256DH-04 · VS-AUTH-15 · VS-TEN-MAY-41 · BV-CHO-PHEP-KIEU |
| không lộ bí mật (log, sao lưu, khôi phục) | VS-LOG-MAY · BV-BO-COT · BV-KHONG-KHOI-PHUC |
| (vòng sửa 1 + 2) khoá có mà sai dạng = chưa cài (từng vế) · môi trường APNs · không theo chuyển hướng khi gửi Web Push | BV-KIEM-P8 · VS-P8-EC · BV-MOI-TRUONG · VS-MOI-TRUONG-PROTO · VS-MOI-TRUONG-NGUOC · BV-KIEM-VAPID-CK · BV-KIEM-VAPID-BM · VS-LIEN-HE · BV-REDIRECT |

Tên đột biến (56, bản sau vòng sửa 2 — kết quả 56/56 bị bắt, đối chứng 138/0): BV-CHONG-TRUNG, VS-GUI-TRUOC-TRA, VS-GUI-TRONG-GD, VS-HET-GIO-60, BV-LOC-GIAO, BV-LOC-KHACH-GUI, BV-CHO-PHEP, BV-CONG-TAC-GUI,
BV-CONG-TAC-CUA, BV-GO-410, BV-GO-BAD, BV-GO-WEB, VS-GO-500, BV-HANG-DOI, VS-HANG-DOI-201, VS-HANG-DOI-199, BV-TOC-DO, VS-TOC-DO-40, BV-MA-MOI-CHO,
BV-CAT-TIEU-DE, VS-LOAI-TIN, BV-JWT-KID, BV-CANH-MOT-LAN, VS-DOC-KHOA-NGOAI, BV-KIEM-P8, VS-P8-EC, BV-MOI-TRUONG, VS-MOI-TRUONG-PROTO, VS-MOI-TRUONG-NGUOC,
BV-KIEM-VAPID-CK, BV-KIEM-VAPID-BM, VS-LIEN-HE, BV-REDIRECT, BV-QUYEN-TRANG-THAI,
BV-KHACH-DELETE, VS-KHACH-THAN, BV-CHUYEN-CHU, VS-TOI-DA-11, VS-TOI-DA-9, VS-GO-MAY-MOI, BV-GIU-MAY-VUA-DK, BV-CHAN-NOI-BO, VS-HAU-TO-HOST,
VS-HAU-TO-KHONG-CHAM, VS-HTTP, BV-CONG, VS-MA-MAY-63, VS-MA-MAY-201, BV-MA-MAY-THUONG, BV-P256DH-04, VS-AUTH-15, VS-TEN-MAY-41, BV-CHO-PHEP-KIEU,
VS-LOG-MAY, BV-BO-COT, BV-KHONG-KHOI-PHUC.

## Bước 6 — kiểm
- `npm test -- --day-du` (HEAD ba50db6, trước vòng sửa 1): ĐẾM PASS 152 · FAIL 0 · CẢNH BÁO 1. Hai bài cũ (thu_BH2 G1, thu_NDAPI1 A2) đỏ lúc đầu
  vì kho NÔNG (thiếu commit cbbb809 …) — đã `git fetch --unshallow origin viec/THONG-BAO-1` (chỉ tải lịch sử), sau đó xanh.
- Đột biến lần 1: 45/47 (2 quá hạn 400 s — đột biến "chờ gửi" làm T28 xếp 202 × 5 s) → sửa T28 dừng sớm khi xếp chậm; lần 2: 47/47 bị bắt.

## Soát độc lập — vòng 1 (agent /ra-soat, nguyên văn)
```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
- viec/THONG-BAO-1/trang_thai.md:49 — ghi "chi tiết + số ca ở `bang_chung_do.txt`", nhưng tệp viec/THONG-BAO-1/bang_chung_do.txt KHÔNG có (ls và git ls-files đều không thấy). LUAT §6.1 bắt buộc có tệp này, đủ dòng SỐ CA. — K1 (khẳng định không có căn cứ) + K6
- trang_thai.md — mục A9 trống: không có kết quả npm test, --day-du, `node tu_chay/cong.js chay`, /ra-soat, /soat-bao-mat, cũng không có dòng "CHƯA KIỂM" (gửi thật tới Apple / Google); grep các từ đó trong trang_thai.md chỉ ra dòng 55 (tiêu đề bảng đột biến). — K6 / mẫu báo cáo mục 7
- server/utils/thongBao.js:89 — `redirect: 'manual'` là lá chắn SSRF thứ hai (dịch vụ đẩy trả 3xx thì không đi theo), nhưng không có ca nào trong cong_cu/thu_THONGBAO1.js (máy chủ Web Push giả ở dòng 96–106 không bao giờ trả 3xx) và không có đột biến nào trong dot_bien.py:24–80. Gỡ `redirect: 'manual'` thì bài vẫn xanh. — K3 (lá chắn không có phép canh)
- server/utils/thongBao.js:111–112 — mọi lỗi ném ra từ guiWeb / guiApns bị gom thành 'mang' hoặc 'het_gio', bỏ mất e.message. Ví dụ VAPID_LIEN_HE thiếu "mailto:" (web-push validateSubject ném lỗi: node_modules/web-push/src/vapid-helper.js:66–87), khoá .p8 hỏng (jwtApns ném lỗi trong khi tạo Promise, khoaThongBao.js:44), khoá VAPID sai độ dài. Khi đó MỌI tin ghi "webpush:mang" mãi mãi, trong khi màn Cài đặt vẫn hiện "đã cài" (quay.js:53 chỉ xét có hay không có biến). Lỗi cấu hình bị nuốt im lặng nên chủ quán không biết sửa ở đâu. — K4 (bổ sung 12–14.11: lỗi nuốt im lặng) / K7. Cách gọn: kiểm subject và độ dài khoá ngay trong khoaWeb() / khoaApns() (sai thì trả null + warn một lần với TÊN biến), hoặc log e.message (thông điệp không chứa khoá).

NGHI NGỜ:
- thietBi.js:120–122 + A6: công tắc tắt thì cả DELETE cũng trả 404. Khách đăng xuất lúc công tắc đang tắt thì máy không gỡ được; khi bật lại, tin đơn của khách cũ vẫn tới máy đó (có thể người khác đang dùng). Phiếu chốt như vậy nên đây không phải lỗi; ghi làm Phát hiện để chat cân nhắc cho DELETE đi qua dù công tắc tắt.
- thongBao.js:126 — lọc đơn giao bằng `EXISTS pos_giao_chuyen`, không xét trạng thái chuyến. Chuyến giao bị huỷ, khách tự đến lấy → không có tin. Hướng an toàn (thiếu tin chứ không gửi nhầm); chưa có ca thử, chưa hỏi chủ quán.
- thongBao.js:63–80 — mỗi máy, mỗi tin mở một kết nối http2 / TLS mới tới APNs rồi đóng ngay. Tài liệu Apple yêu cầu giữ kết nối và coi việc mở / đóng liên tục là tấn công từ chối dịch vụ. Với lưu lượng một quán thì gần như chắc vô hại, nhưng nên ghi lại.
- Nhánh `!d.khach_id` (thongBao.js:129: đơn App mà khách không còn trong pos_customers) không có ca thử và không có đột biến.
- ke_hoach.md T13 hứa phủ cả ba đường xuất, kể cả `GET /tu-dong`, nhưng bài chỉ gọi export-all và export/:table (thu_THONGBAO1.js:553, 564). Rủi ro thấp: /tu-dong dùng chung dungTepSaoLuu với export-all (backup.js:311–334).
- T17 (thu_THONGBAO1.js:445) chỉ thử id lạ 999999, không dựng một đơn quầy thật. Không sao về mặt cấu trúc: cửa "Xong" chỉ nhận id pos_don_app.
- --day-du: PASS 152 · FAIL 0 · CẢNH BÁO 1. Mình chỉ lưu 15 dòng cuối nên không đọc được nội dung cảnh báo đó.

NGHIỆM THU:    8/9 mục có bằng chứng · mục thiếu: A9

CHƯA SOÁT ĐƯỢC: gửi thật tới APNs / Web Push (chưa có khoá) · kết quả dot_bien.py lần 2 · `node tu_chay/cong.js chay` · nội dung CẢNH BÁO 1 của --day-du · giao diện ThongBaoKhach.jsx trên điện thoại · cách Node fetch xử lý redirect:'manual' khi gặp 3xx thật.

BÀI HỌC:
- KHOÁ: mỗi lá chắn SSRF (danh sách trắng lúc đăng ký VÀ không đi theo chuyển hướng lúc gửi) phải có ca thử + đột biến riêng.
- KHOÁ: cổng A11/A12 nên kiểm tệp bang_chung_do.txt có mặt khi trang_thai.md nhắc tới nó.
- NGUYÊN TẮC: lỗi cấu hình khoá (định dạng sai) phải lộ ra ở màn trạng thái "đã cài", không được gom chung thành lỗi mạng. "Có biến" ≠ "biến dùng được".
```

## Vòng sửa 1 (theo soát vòng 1)
- bang_chung_do.txt: đã viết (bản đầu chưa commit lúc soát chạy) — nay có, đủ dòng SỐ CA.
- `redirect: 'manual'`: ca T32 (Web Push giả trả 302 → không đi theo, máy còn, ghi lỗi `webpush:302`) + đột biến BV-REDIRECT.
- Khoá có mà sai dạng: `khoaThongBao.js` kiểm .p8 đọc được (EC), VAPID công khai 65 byte / bí mật 32 byte, liên hệ `mailto:` / `https://` — sai → null
  ("chưa cài" ở màn Cài đặt, không gửi, cảnh báo một lần nêu TÊN biến). Ca T33 + đột biến BV-KIEM-P8, BV-KIEM-VAPID, VS-LIEN-HE.
- Nghi ngờ → Phát hiện (không sửa, phiếu đã chốt / ngoài mục tiêu): PH7 DELETE cũng 404 khi công tắc tắt (phiếu A6 chốt "cả ba cửa"); PH8 đơn có
  thẻ giao bị huỷ chuyến rồi khách tự lấy → không có tin (hướng an toàn); PH9 mỗi tin APNs một kết nối http2 mới (Apple khuyên giữ kết nối — lưu
  lượng một quán thì vô hại; tối ưu khi cần); PH10 T13 không gọi `/tu-dong` (cùng hàm dungTepSaoLuu với export-all — thu_SAOLUUDEM1 A1b canh).
- Cảnh báo duy nhất của `--day-du`: `! route GET có lệnh ghi (1) — packages.js:196` — có từ trước, không thuộc việc này (PH11).

## Soát bảo mật
Lần 1 (HEAD 05ebe5b, agent độc lập chỉ đọc; tự lọc báo nhầm theo FALSE POSITIVE FILTERING — gộp bước 2 + 3 vào một agent vì bước 2 chỉ ra 3 điểm,
đều ≤ 3 điểm). Số lỗi trước lọc: 3 · sau lọc (≥ 8): 0. Nguyên văn sau lọc:

> ### (a) Các điểm nghi trước khi lọc, kèm điểm tin cậy
> | # | Điểm nghi | Chỗ | Điểm | Lý do loại |
> |---|---|---|---|---|
> | 1 | Khách B giành máy nhận thông báo của khách A (ON CONFLICT … khach_id = excluded.khach_id) | `server/routes/kh/thietBi.js:57-60` | 3 | Phải biết token APNs / endpoint của máy nạn nhân — địa chỉ bí mật, không cửa nào trả ra, sao lưu bỏ cột; hậu quả chỉ là A ngừng nhận tin; "chuyển chủ" là chủ ý (hợp đồng chốt). |
> | 2 | SSRF qua endpoint Web Push | `thietBi.js:22-28`, `thongBao.js` guiWeb | 2 | Chỉ https, không user/mật khẩu/cổng, danh sách trắng chính xác (+ đuôi `.notify.windows.com` có dấu chấm), `redirect: 'manual'`. |
> | 3 | Chèn đường dẫn APNs qua token | `thongBao.js` guiApns | 1 | Token ép `^[0-9a-fA-F]{64,200}$`. |
>
> ### (b) Báo cáo sau khi lọc
> **Không có lỗ hổng nào đạt ngưỡng tin cậy ≥ 8.**
>
> CHƯA KIỂM: chỉ đọc code, không chạy thử · không soát bên trong thư viện web-push · không đọc server/middleware/khachAuth.js (có từ trước, diff không đổi).

SOÁT BẢO MẬT: ĐẠT

## Soát độc lập — vòng 2 (agent /ra-soat, HEAD 0b9ef1a, trích nguyên các mục chính)
```
KHÔNG ĐẠT
Tóm tắt: vòng sửa 1 đã đóng đủ bốn điểm (a)–(d) của vòng 1, và các con số tự chạy lại đều khớp. Còn 3 lỗi nhẹ (không đụng tiền, điểm, ví hay bảo mật)
quanh một chỗ: biến môi trường APNs `APNS_MOI_TRUONG`. Mục A9 vẫn chưa ghi đủ trong trang_thai.
Đã tự chạy: thu_THONGBAO1.js HEAD 132/0 · trên gốc 7/87 (khớp bang_chung_do.txt) · thu_HOPDONG_KH.js 135/0 · build client ra đúng index-CvNkOHO_.js.
LỖI TÌM ĐƯỢC:
- server/utils/khoaThongBao.js:43 — APNS_MOI_TRUONG thiếu / gõ sai / thừa khoảng trắng → im lặng dùng sandbox; màn Cài đặt vẫn "đã cài"; token production
  gửi sang sandbox bị Apple trả 400 BadDeviceToken → thongBao.js canGo tự XOÁ mọi máy iPhone của khách ngay lần "Xong" đầu. Khuôn (d) của vòng 1 chưa phủ
  biến này. Kho có khuôn đúng: tingee.js:15,21; ahamove.js:12. — K4 · NHẸ.
- viec/THONG-BAO-1/BAO_APPKH.md:24 — dặn `sandbox` "khi thử TestFlight / Xcode": sai, TestFlight dùng APNs PRODUCTION. — K1 · NHẸ.
- cong_cu/thu_THONGBAO1.js:47,:121 — bài luôn đặt APNS_MAY_CHU nên nhánh chọn máy chủ theo APNS_MOI_TRUONG không bao giờ chạy; không ca nào cho
  APNS_MOI_TRUONG thiếu / sai. — K3 · NHẸ.
NGHI NGỜ: .p8 chỉ kiểm 'ec' không kiểm P-256 (P-384 qua được rồi jwt.sign ném) · thongBao.js:112 bỏ e.message (cặp VAPID không cùng cặp vẫn lọt) ·
  BV-KIEM-VAPID gỡ cả ba vế, chỉ vế liên hệ có đột biến riêng · nhánh `!d.khach_id` chưa ca / chưa Phát hiện · settings.js cho manager ghi tb_* trong khi
  thẻ "chỉ chủ quán" · quay.js require middleware/auth hai lần.
NGHIỆM THU: 8/9 · thiếu A9 (npm test / --day-du / cong.js sau vòng sửa; CHƯA KIỂM của máy; 3 thao tác thử tay).
BÀI HỌC: KHOÁ — mọi biến của một nhóm cấu hình theo "có mà sai → chưa cài", kể cả *_MOI_TRUONG; bài phải có ca KHÔNG đặt biến ghi đè máy chủ.
  NGUYÊN TẮC — lời dặn chủ quán về dịch vụ ngoài cũng là khẳng định (K1). NGUYÊN TẮC — cơ chế TỰ XOÁ theo mã lỗi bên ngoài: liệt kê mọi nguyên nhân
  sinh mã đó; nguyên nhân do cấu hình phải chặn ở bước kiểm khoá.
```

## Vòng sửa 2 (theo soát vòng 2)
- `APNS_MOI_TRUONG` BẮT BUỘC đúng `sandbox` | `production` (bảng không prototype — "toString" không lọt); thiếu / sai / chữ hoa → "chưa cài", không gửi,
  không chạm tới chỗ tự gỡ máy. Bỏ mặc định sandbox. `.p8` phải là EC P-256 (`namedCurve === 'prime256v1'`).
- Ca T33 thêm: MOI_TRUONG thiếu / "prod" / "Production" / "toString", khoá P-384. Ca T34 (không đặt APNS_MAY_CHU): production → api.push.apple.com,
  sandbox → api.sandbox.push.apple.com.
- Đột biến mới / tách vế: BV-KIEM-P8 (neo mới), VS-P8-EC, BV-MOI-TRUONG, VS-MOI-TRUONG-PROTO, VS-MOI-TRUONG-NGUOC, BV-KIEM-VAPID-CK, BV-KIEM-VAPID-BM
  (thay BV-KIEM-VAPID gỡ cả ba vế).
- BAO_APPKH.md: `production` cho TestFlight + App Store; `sandbox` chỉ bản chạy thẳng từ Xcode.
- quay.js: gộp hai dòng require middleware/auth.
- Nghi ngờ còn lại → Phát hiện: PH12 nhánh `!d.khach_id` (đơn App mà khách đã bị xoá) → không gửi, không ghi tb_da_gui — hướng an toàn, chưa có ca
  (khách bị xoá chỉ qua registrations.js / XOA-TK-1 — chat nối lúc gộp). PH13 PUT /settings cho cả manager ghi tb_* (settings.js ngoài Phạm vi; thẻ
  giao diện nằm trong thẻ chỉ chủ quán). PH14 cặp VAPID đúng độ dài nhưng không cùng cặp → Web Push báo 401/403, ghi `webpush:403` ở tb_da_gui (thấy
  được qua nhật ký, màn Cài đặt vẫn "đã cài") — kiểm cặp khoá cần ký thử, để sau.
