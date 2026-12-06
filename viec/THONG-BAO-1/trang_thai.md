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

## Soát độc lập — vòng 3 (agent /ra-soat, HEAD 7f3e9bd, trích nguyên các mục chính)
```
KHÔNG ĐẠT — nhưng chỉ còn lỗi NHẸ, toàn ở giấy tờ: không lỗi nào đụng tiền, điểm, ví, bảo mật hay ra ngoài Phạm vi. Theo LUAT_XAY_APP §6.5 việc này đủ
điều kiện làm vòng sửa 4 / chat soát thay. Vòng sửa 2 sửa đúng cả ba lỗi của vòng 2 (khoaThongBao.js:14 __proto__: null, :44 biến thiếu / sai / hoa thường
→ chưa cài, :36 P-256; T33 thêm ca, T34; dot_bien tách vế; BAO_APPKH; quay.js). Tự chạy thu_THONGBAO1 trên HEAD: 138 đạt · 0 hỏng.
LỖI TÌM ĐƯỢC:
- viec/THONG-BAO-1/bang_chung_do.txt:36 — vẫn ghi "đối chứng xanh 132 đạt · 51/51 bị bắt"; nay 138 ca, 56 đột biến; 56/56 không có trong hồ sơ. — K1 — NHẸ
- trang_thai.md:69, :71-75 — bảng + danh sách "Tên đột biến (51)" còn BV-KIEM-VAPID (đã bỏ), thiếu 6 đột biến mới. — K1 / K4 — NHẸ
- trang_thai.md — A9 chưa ghi sau vòng sửa 2 (npm test / --day-du / cong.js; CHƯA KIỂM của máy; 1–3 thao tác thử tay). — K6 / CLAUDE.md §7 — NHẸ
NGHI NGỜ: gõ ĐÚNG chữ nhưng chọn SAI môi trường ("sandbox" cho TestFlight) vẫn làm Apple trả BadDeviceToken → tự gỡ mọi máy iPhone ngay lần "Xong" đầu
  (nên ghi Phát hiện: chưa gỡ khi BadDeviceToken rơi ĐỒNG LOẠT mọi máy) · thiếu APNS_MOI_TRUONG cảnh báo ghi "sai dạng" chứ không "thiếu" (câu chữ) ·
  .p8 dán thành một dòng / thụt đầu dòng → "chưa cài" (có cảnh báo; hướng dẫn chưa nói cách dán) · "MAILTO:" viết hoa bị coi là sai (web-push nhận).
NGHIỆM THU: 8/9 · thiếu A9.
BÀI HỌC: KHOÁ — cổng A11/A16 so số đột biến trong bang_chung_do.txt với số mục của dot_bien.py và số ca đối chứng với dòng SỐ CA. NGUYÊN TẮC — vòng sửa
  đổi / bỏ một đột biến thì grep tên cũ trong trang_thai.md + bang_chung_do.txt. NGUYÊN TẮC — cơ chế tự xoá theo mã lỗi bên ngoài: kiểm dạng chỉ chặn "gõ
  sai"; "gõ đúng nhưng chọn sai" vẫn xoá hàng loạt — cần ngưỡng "lỗi đồng loạt thì không xoá".
```

## Vòng sửa 4 — chat soát thay (LUAT_XAY_APP §6.5: hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ, không tiền / bảo mật / ngoài Phạm vi)
- Chỉ sửa đúng ba lỗi lần soát nêu — đều là hồ sơ, không đổi code → không cần ca thử / đột biến mới:
  bang_chung_do.txt ghi 56/56 + đối chứng 138/0 (commit ff236b9); bảng + danh sách 56 tên đột biến ở trang_thai.md (ff236b9); A9 ghi đủ dưới đây.
- Cổng A16 đòi SỐ CA của 6 bài thử do commit ghép main cf79c39 đổi (thu_BAO1a, thu_KHO2b, thu_KHODONVI1, thu_KHOGON2, thu_KHOMON1, thu_KHOTHE1 — máy
  không đụng, `git diff da56a39 HEAD` rỗng) → chạy trên HEAD, ghi SỐ CA kèm chú thích nguồn (dcbd170).
- Nghi ngờ vòng 3 → Phát hiện: PH15 gõ đúng chữ nhưng chọn SAI môi trường APNs → Apple trả BadDeviceToken cho mọi máy → POS tự gỡ hết máy iPhone (App mở
  lại tự đăng ký lại; không tiền). Đề xuất việc sau: không gỡ khi BadDeviceToken rơi đồng loạt mọi máy của một lượt gửi. Đã ghi rõ trong BAO_APPKH.md
  (TestFlight + App Store = production). PH16 câu cảnh báo khi THIẾU APNS_MOI_TRUONG ghi "sai dạng" (câu chữ). PH17 .p8 dán thành một dòng / thụt đầu dòng
  → "chưa cài" (an toàn, có cảnh báo tên biến) — hướng dẫn cài nên dặn "dán nguyên tệp, giữ xuống dòng". PH18 "MAILTO:" viết hoa → "chưa cài" (web-push
  nhận) — chặn oan rất nhỏ, thấy được trên màn hình.
- `npm test -- --day-du` lượt đầu ở HEAD 7f3e9bd: PASS 151 · FAIL 1 — `thu_gia_lap` "data/ không đổi (pos_thu.db …)" do chạy CHỒNG với agent soát vòng 3
  (agent chạy bài thử cùng lúc); chạy lại một mình ở HEAD ff236b9: PASS 152 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có từ trước — PH11). Một lượt khác
  lúc máy chạy đột biến: thu_VOUCHER2 A4 đỏ (ca giao diện); chạy riêng 146 đạt · 0 hỏng — đỏ do máy bận, không phải mã việc này (K3 "ca thời gian không
  chạy chung đợt nặng").

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật — lần 2 (sau vòng sửa 2; agent độc lập chỉ đọc, `git diff 05ebe5b HEAD -- server client/src` + đọc lại `da56a39..HEAD -- server`)
Số điểm nghi trước lọc: 6 · sau lọc (≥ 8): 0. Nguyên văn sau lọc:

> | # | Chỗ | Nghi gì | Điểm |
> |---|---|---|---|
> | 1 | `khoaThongBao.js`: `e.APNS_MOI_TRUONG in MAY_CHU_APNS` | Nguyên mẫu lọt qua `in` | 1 (đã có `__proto__: null`, và biến môi trường là tin cậy) |
> | 2 | `thietBi.js` `ghiMay`: ON CONFLICT chuyển chủ | Chiếm máy của khách khác | 2 (phải biết token bí mật; ảnh hưởng chỉ là tin báo) |
> | 3 | `thongBao.js` `guiApns`: `':path': '/3/device/' + may.dia_chi` | Chèn đường dẫn | 1 (đã kiểm hex lúc đăng ký) |
> | 4 | `thongBao.js` `guiWeb`: fetch tới endpoint khách gửi | SSRF | 2 (danh sách trắng, https, không cổng, không đi theo chuyển hướng) |
> | 5 | `quay.js` `GET /thong-bao` | Lộ khoá | 1 (chỉ trả cờ đúng/sai) |
> | 6 | `backup.js` thêm bảng `tb_*` | Lộ token qua bản sao lưu | 1 (`boCot` bỏ đủ 3 cột, bảng không khôi phục) |
>
> **Không có lỗ hổng nào đạt ngưỡng tin cậy ≥ 8.**
> CHƯA KIỂM: chưa mở middleware/khachAuth.js (nhánh không đổi file đó); không chạy bài thử (chỉ đọc).

SOÁT BẢO MẬT: ĐẠT

## A9 — kiểm cuối (HEAD dcbd170)
- `node cong_cu/thu_THONGBAO1.js`: 138 đạt · 0 hỏng · trên server/ gốc da56a39: 7 đạt · 93 hỏng (bang_chung_do.txt).
- `node cong_cu/thu_HOPDONG_KH.js`: 135 đạt · 0 hỏng · bản mới trên kho gốc: 124 · 2 hỏng.
- `python3 viec/THONG-BAO-1/dot_bien.py`: đối chứng 138/0 · 56/56 đột biến bị bắt.
- `npm test -- --day-du` (HEAD ff236b9 — sau đó chỉ đổi viec/): PASS 152 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có từ trước).
- `node tu_chay/cong.js chay . 095cfb3^ HEAD viec/THONG-BAO-1` (HEAD dcbd170, cây sạch): ✓ CỔNG CHẠY ĐẠT
  (lượt đầu ở ff236b9: ✗ [A16] ×6 — thiếu SỐ CA của 6 bài thử do commit ghép main đổi → ghi ở dcbd170).
- `/ra-soat` 3 vòng (KHÔNG ĐẠT · KHÔNG ĐẠT · KHÔNG ĐẠT chỉ lỗi nhẹ) → vòng sửa 4, SOÁT LẦN CUỐI: chat soát thay. `/soat-bao-mat` 2 lần: ĐẠT · ĐẠT.
- Chủ quán thử tay trên điện thoại (sau khi cài khoá trên Render):
  1. Quản lý › Cài đặt quán › App khách hàng → khối "🔔 Gửi thông báo cho khách" hiện "App iPhone (APNs): đã cài · App web (Web Push): đã cài".
  2. Tick "Gửi thông báo cho khách" → Lưu → thấy báo "Đã lưu — gửi thông báo cho khách: BẬT".
  3. Dùng App đặt một đơn nhận tại quán (cho phép thông báo) → quầy bấm "Đang làm" rồi "Xong" → điện thoại hiện "Đơn đã sẵn sàng", chạm vào mở đúng đơn.

## Nghiệm thu — đếm từng mục
- A1 cửa đúng hợp đồng, gộp trùng, chuyển chủ, 10 máy, 404 máy người khác, kiểm đầu vào, SSRF → T1–T11 (+ T4 máy vừa đăng ký không bị gỡ), thu_HOPDONG_KH 135/0.
- A2 bảng ở nhờ (044, chỉ THÊM), bí mật không trả ra / không vào Excel, không khôi phục → T12, T13, T30; XOA-TK-1 → PH5.
- A3 một tin, nền, sau khi trả lời quầy, lỗi không ném, giới hạn tốc độ, tự gỡ 410 / BadDeviceToken / 404, nhật ký không bí mật → T14–T20, T28, T29, T32.
- A4 nội dung (mặc định có tên, sửa ở Cài đặt, dạng APNs / Web Push aes128gcm qua web-push) → T21, T22, T23.
- A5 khoá một module, thiếu / sai dạng → bỏ loại đó + cảnh báo một lần, trạng thái "đã cài / chưa cài" → T24, T25, T26, T31, T33, T34; giao diện: thử tay 1.
- A6 công tắc mặc định TẮT → 404, không gửi → T27.
- A7 hợp đồng v27 + thu_HOPDONG_KH xanh + BAO_APPKH.md → thu_HOPDONG_KH (v27 đỏ trên gốc, xanh HEAD), viec/THONG-BAO-1/BAO_APPKH.md.
- A8 bài đỏ trên gốc, APNs / Web Push giả, mọi ca + đột biến đối chứng → bang_chung_do.txt (7 · 93), dot_bien.py 56/56.
- A9 soát + kiểm → mục "A9 — kiểm cuối" ở trên. CHƯA KIỂM: gửi thật tới Apple / Google.
9/9 mục có bằng chứng.

## Bài học (bước 11)
Sự cố của việc này: (1) soát vòng 1 bắt `redirect: 'manual'` không có ca / đột biến; (2) khoá cài sai dạng bị nuốt thành "lỗi mạng" trong khi màn hình báo
"đã cài"; (3) vòng 2 bắt APNS_MOI_TRUONG sai → im lặng dùng sandbox → Apple trả BadDeviceToken → tự gỡ mọi máy; câu "TestFlight = sandbox" sai trong
thư; (4) vòng 3 bắt số đột biến / danh sách tên cũ trong hồ sơ; (5) đột biến "chờ gửi" quá hạn 400 s (lần 1: 45/47); (6) người gác chặn 18 lệnh
(B-PHANTICH 6, B-BIMAT-CHU 5 — tên đột biến chứa "TOKEN", B-CD-VITRI 4, B-CHUONGTRINH 2 `time` / `until`, B-DICHCHU 1); (7) kho nông làm 2 bài cũ đỏ
(thu_BH2, thu_NDAPI1) tới khi `--unshallow`; (8) bài cũ đỏ thất thường khi chạy chồng (thu_gia_lap, thu_VOUCHER2); (9) cổng A16 đòi SỐ CA của bài do
commit ghép main đổi.
- **KHOÁ** (đề xuất — ngoài Phạm vi, `tu_chay/cong.js`): A16 so số đột biến ghi trong bang_chung_do.txt (`n/n bị bắt`) với số dòng `('VS-|BV-` của
  dot_bien.py, và số ca đối chứng với dòng SỐ CA — lệch thì đỏ. Ca đỏ: hồ sơ 51/51 khi dot_bien.py có 56 (đúng lỗi vòng 3). Lý do KHOÁ: lệch số đã lặp
  (K1 bổ sung 11.11 là lời dặn, vẫn tái phạm).
- **KHOÁ** (đề xuất — ngoài Phạm vi, `tu_chay/cong.js`): A16 chỉ đòi SỐ CA cho bài thử mà commit KHÔNG-ghép trên nhánh đổi so với cha thứ nhất của commit
  ghép (hoặc trừ các file chỉ đến qua commit "Ghep main"). Ca đỏ: nhánh này (6 bài KHO-THE-1… do cf79c39 mang vào). Lý do: chat ghép main giữa việc sẽ
  còn lặp; ghi SỐ CA bài của việc khác là giấy tờ vô ích.
- **NGUYÊN TẮC** (đề xuất cho KHUON_LOI.md — ngoài Phạm vi): K4 — "có biến ≠ biến dùng được": nhóm cấu hình dịch vụ ngoài (khoá, môi trường, liên hệ)
  thì MỌI biến theo "thiếu HOẶC sai dạng → chưa cài", màn trạng thái đọc CÙNG hàm với đường gửi; có ca KHÔNG đặt biến ghi đè máy chủ thử để chạy nhánh
  chọn máy chủ thật. Đã gây: THONG-BAO-1 vòng 1 + 2 (VAPID_LIEN_HE thiếu mailto, APNS_MOI_TRUONG gõ sai → tự gỡ máy). Có thể gộp vào K4 hiện có
  (dòng "cổng bắt buộc có X kiểm cùng biểu thức với chỗ dùng X") để không vượt `khuon_loi_toi_da`.
- **NGUYÊN TẮC** (đề xuất cho KHUON_LOI.md K5 — ngoài Phạm vi): cơ chế TỰ XOÁ dữ liệu theo mã lỗi bên ngoài phải liệt kê mọi nguyên nhân sinh mã đó
  (máy hỏng thật VÀ cấu hình sai môi trường); nguyên nhân do cấu hình chặn ở bước kiểm khoá, còn "gõ đúng nhưng chọn sai" cần ngưỡng đồng loạt (PH15).
- **NGUYÊN TẮC** (đề xuất cho KHUON_LOI.md K1 — ngoài Phạm vi): lời dặn chủ quán về dịch vụ ngoài (Apple, Google…) cũng là khẳng định — kèm nguồn.
  Đã gây: "TestFlight dùng sandbox" trong BAO_APPKH.md (sai; TestFlight = production).
- **BỎ**: người gác chặn tên đột biến chứa "TOKEN" — một lần, đổi tên là xong. Đột biến quá hạn 400 s — một lần, đã sửa T28 dừng sớm. Kho nông — hook
  mở phiên đã có cách xử lý (bước 1.3), lần này do bài cũ cần commit rất cũ; một lần. Bài đỏ thất thường khi chạy chồng — K3 đã có lời dặn "ca thời gian
  không chạy chung đợt nặng"; lỗi của máy (chạy chồng), không cần luật mới.
- Dọn: không có lời dặn nào trong KHUON_LOI.md / CLAUDE.md được phép kiểm mới của việc này làm thay.

## Báo cáo (CLAUDE.md §7)
```
VIỆC:        THONG-BAO-1 — Thông báo "Đơn đã sẵn sàng" về điện thoại khách (APNs · Web Push)
ĐÃ SỬA:      server/nang_cap/044_thong_bao.js (mới) — bảng tb_thiet_bi + tb_da_gui (ở nhờ, chỉ THÊM)
             server/utils/khoaThongBao.js (mới) — MỘT chỗ đọc khoá APNs / VAPID; thiếu hoặc sai dạng → chưa cài; JWT ES256
             server/utils/thongBao.js (mới) — donXong: lọc đơn giao / công tắc / khoá chống trùng; hàng đợi nền; gửi APNs (http2) + Web Push (web-push, redirect manual); tự gỡ máy hỏng
             server/routes/kh/thietBi.js (mới) — 3 cửa: kiểm đầu vào, danh sách trắng dịch vụ đẩy, gộp trùng / chuyển chủ / 10 máy, khách từ token
             server/routes/kh/index.js — khai 3 route sau xacThucKhach · server/routes/kh/quay.js — móc donXong SAU res.json của "Xong" + GET /thong-bao
             server/routes/backup.js — tb_thiet_bi bỏ cột bí mật; hai bảng không khôi phục
             client/src/pages/CaiDat/ThongBaoKhach.jsx (mới) + AppKhachHang.jsx + utils/api.js — công tắc, câu tin, "đã cài / chưa cài"; client/dist build lại
             HOP_DONG_API_KH.md v27 · cong_cu/thu_HOPDONG_KH.js (gọi 3 cửa, phép v27) · cong_cu/thu_THONGBAO1.js (mới)
BÀI THỬ:     thu_THONGBAO1 trên bản chưa vá → ĐỎ 7 đạt · 93 hỏng (T1… cửa 404, bảng không có, T15 0 tin, T26 404, T33/T34…); sau vá → XANH 138/0.
             thu_HOPDONG_KH bản mới trên gốc → ĐỎ ở v27 + nguồn mã thietBi.js; sau vá 135/0. Đột biến 56/56 bị bắt (đối chứng 138/0).
ĐÃ RÀ K4:    grep "tien_trinh_quay = 'xong'|doiTienTrinh" server/ → 3 chỗ (donApp tự xong 2 — đúng không gửi; doiTienTrinh 1 — chỗ móc, gọi duy nhất từ quay.js)
             grep "APNS_|VAPID_" server/ → 1 file (khoaThongBao.js; T31 canh) · đường xoá máy → 4 trong việc (DELETE, tự gỡ, quá 10, chuyển chủ) + 1 ngoài
             Phạm vi (registrations.js xoá khách, XOA-TK-1 → PH4/PH5) · đường xuất sao lưu → 3 (export-all, export/:table, tu-dong) cùng docBang có boCot.
CHƯA KIỂM:   Gửi THẬT tới Apple APNs / Google·Mozilla·Apple·Microsoft Web Push (chưa có khoá — chỉ thử với máy chủ giả trên 127.0.0.1). Giao diện thẻ
             Cài đặt trên điện thoại (chỉ build + đọc mã; 3 thao tác thử tay ở trên). Khoá thật dán trên Render (định dạng .p8 nhiều dòng — đã thử LF / CRLF / "\n"
             bằng khoá sinh, không bằng khoá Apple thật). Node trên Render có chạy import() gói ESM web-push (chạy được trên Node 22 ở đây; Render chưa đo).
             Nhánh `!d.khach_id` (khách đã bị xoá) không có ca (PH12). Gõ đúng chữ nhưng chọn sai môi trường APNs → tự gỡ máy (PH15, chưa chặn).
GIT:         dcbd170e THONG-BAO-1: SO CA cho 6 bai thu do commit ghep main doi (cong A16)
             ff236b96 THONG-BAO-1 vong sua 4 (chat soat thay): cap nhat so dot bien 56/56, danh sach ten dot bien
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 4 — chi tiết ở ## Bài học
```

HEAD ĐÃ KIỂM: dcbd170e

## Chat POS bàn 47 — VÒNG GHÉP MAIN (06.12.2026 17:20) — máy làm
Việc đã ĐẠT từ 01–02.12; main đã đi thêm ~5 ngày (hợp đồng /api/kh nay v36: VI-QUA-1/2, QUA-TANG-1 gift card, GIOI-THIEU-1, HO-SO-2, DANH-GIA-1, GIAO-MA-1…).
Thử ghép có xung đột ở cửa /api/kh + backup + hợp đồng → máy làm vòng ghép (chat không tự ghép cửa khách):
1. `git merge origin/main`, giữ ĐỦ cả hai phía (mọi cửa / trường / mã lỗi / bảng sao lưu của main + của việc này). Bài thử cũ khoá danh sách trường → sửa đúng dòng (§6.7), ghi SỐ CA.
2. K4: đọc lại phần việc này đụng tới trên main mới (cửa mới của main có cần theo luật việc này không — vd đăng ký có `ma_gioi_thieu`, hồ sơ HO-SO-2, xoá tài khoản XOA-TK-1 đang ghép song song).
   Chỗ nguyên tắc cũ không trả lời được → `## Câu hỏi` + đề xuất, DỪNG.
3. Hợp đồng: ghi số TẠM trong nhánh (chat đánh lại lúc gộp, thứ tự lô: XOA-TK-1 → THONG-BAO-1 → WALLET-1 → DONG-Y-1). Build dist, `npm test`, `--day-du`, `/ra-soat`,
   (`/soat-bao-mat` nếu phiếu có), `cong.js chay` ĐẠT, HEAD ĐÃ KIỂM, báo cáo, push, DỪNG.
Hạn: TRƯỚC TRƯA T2 07 (App KH chờ tên trường để làm KH-TB-WEB).

## Bước 1 (lượt vòng ghép main, `tiep`) — đối chiếu bản chụp (06.12.2026)
- Nhánh viec/THONG-BAO-1 · cây sạch · HEAD b73619d · FETCH_HEAD b73619d → bằng nhau, không kéo.
- `git log --oneline -3`:
  - b73619d THONG-BAO-1: chat ban 47 giao vong ghep main cho may
  - 27b8b79 THONG-BAO-1: trang_thai — soat vong 3, vong sua 4 (chat soat thay), soat bao mat lan 2, A9, nghiem thu 9/9, bai hoc, bao cao 7 muc, HEAD DA KIEM dcbd170
  - dcbd170 THONG-BAO-1: SO CA cho 6 bai thu do commit ghep main doi (cong A16)

## Câu hỏi (vòng ghép main — 06.12.2026)
Q5 — Máy KHÔNG ghép được main: người gác chặn ngay bước đầu.
- `git fetch origin main` → `[GIT-KEO] người gác chặn: kéo nhánh chỉ đúng hai dạng: git fetch [-q] origin viec/<MÃ> và git pull --no-rebase --ff-only
  [-q] origin viec/<MÃ> … (merge, rebase vẫn cấm)`. Kho máy không có sẵn `origin/main` (`git branch -r` chỉ có origin/viec/THONG-BAO-1).
- `git merge` nằm trong danh sách cấm cứng (phần permissions của khung tự chạy; `tu_chay/THIET_KE.md:273`; CLAUDE.md §6 "không `git merge`").
  Máy không lách (không tải main qua đường khác).
- Đề xuất (chọn một — mình đề xuất cách 1, không phải đổi khung tự chạy đang đóng băng):
  1. **Chat ghép, máy gỡ xung đột.** Chat chạy `git merge origin/main` trên nhánh `viec/THONG-BAO-1`; file xung đột để NGUYÊN dấu `<<<<<<<` / `=======` /
     `>>>>>>>`, commit "Ghep main <sha> vao viec/THONG-BAO-1 — con xung dot, may go" và push. Máy mở `/lam-viec THONG-BAO-1 tiep`: gỡ từng dấu giữ đủ hai
     phía, K4 (ma_gioi_thieu, HO-SO-2, XOA-TK-1), bài thử khoá danh sách trường (§6.7, SỐ CA), hợp đồng số tạm, build dist, npm test, --day-du, /ra-soat,
     /soat-bao-mat, cong.js chay, HEAD ĐÃ KIỂM, push, dừng. (Chat đã ghép main vào nhánh này một lần — cf79c39 ngày 01.12.)
  2. Chủ quán mở ngoại lệ một lần trong người gác cho `git fetch origin main` + `git merge --no-ff origin/main` trên nhánh này (sửa `tu_chay/`, khung
     đang đóng băng → cần chủ quán duyệt).
- Hạn trưa T2 07.12 (App KH chờ tên trường): tên trường THONG-BAO-1 KHÔNG đổi khi ghép — đã chốt ở hợp đồng v27 tạm của nhánh và
  `viec/THONG-BAO-1/BAO_APPKH.md`; App KH có thể làm KH-TB-WEB theo đó ngay, chỉ số PHIEN_BAN đổi lúc gộp.
- Stop hook báo `npm test` đỏ 3 bài (thu_BH2 G1 `bad revision 'cbbb809..HEAD'`, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) — kho NÔNG như lượt 01.12 →
  `git fetch -q --unshallow origin viec/THONG-BAO-1` (chỉ tải lịch sử) → `npm test` ở a89a91b: PASS 148 · FAIL 0 · CẢNH BÁO 1.
- Q5 đã trả lời (chat bàn 47): cách 1 — chat ghép main ed47b492 (commit c32b5fea, còn dấu xung đột), máy gỡ.

## Bước 1 (lượt gỡ xung đột, `tiep`) — đối chiếu bản chụp (06.12.2026)
- Hook mở phiên đã kéo 1be1c6b6 → c32b5fea. Nhánh viec/THONG-BAO-1 · cây sạch · HEAD c32b5fea · FETCH_HEAD c32b5fea → bằng nhau, không kéo. Kho không nông.
- `git log --oneline -3`:
  - c32b5fea Ghep main ed47b492 vao viec/THONG-BAO-1 — con xung dot, may go (chat ban 47)
  - 1be1c6b6 THONG-BAO-1: ghi kho nong lam 3 bai cu do, unshallow, npm test xanh
  - a89a91b8 THONG-BAO-1: vong ghep main — nguoi gac chan fetch main + merge, ghi Cau hoi Q5 + de xuat, DUNG

## Vòng ghép main ed47b492 — gỡ xung đột (06.12.2026, commit 48808062)
1. Giữ ĐỦ hai phía (không bỏ dòng nào của main):
   - `server/routes/kh/index.js`: require `hoSoKhach` (HO-SO-2) + `thietBi`; ba cửa DANH-GIA-1 + ba cửa `/thiet-bi` (vẫn trước bắt-đường-lạ 404).
   - `server/routes/kh/quay.js`: require `danhGia` + `thongBao` / `khoaThongBao`; cửa `GET /thong-bao` + `GET /danh-gia/nhat-ky`. Nút "Xong" (`doiBuoc`) không xung đột.
   - `server/routes/backup.js`: danh sách bảng KHÔNG khôi phục = `tb_thiet_bi`, `tb_da_gui` + `pos_goi_nap` + ba bảng gift card QUA-TANG-1.
   - `HOP_DONG_API_KH.md`: đầu tệp + khối máy đọc + nhật ký lấy bản main (v36) rồi thêm THONG-BAO-1; ba cửa `/thiet-bi` đứng sau ba cửa `/danh-gia`.
   - `cong_cu/thu_HOPDONG_KH.js` (bài cũ khoá danh sách cửa — §6.7): giữ mọi phép của main + phép THONG-BAO-1; `:id` theo cửa (`/thiet-bi/:id` → máy vừa
     đăng ký, `/qua/:id/doi` → quà mẫu); `tb_bat` cùng vòng cài đặt mẫu; ca lỗi dò thêm của cả hai; biến phép đổi tên `thieuTb` / `ghiTb` (main đã dùng `thieuV27`).
   - `client/dist`: build lại từ src đã ghép, không gỡ tay (48808062: `index-BBbjYZEW.js`; sau sửa thẻ GIAO-DIEN-5 e4f8b0c8: `index-DSXuIhMc.js` — bản đang trỏ).
2. Số bước nâng cấp: main có `044_am_thanh.js` → `044_thong_bao.js` trùng số (chay.js `kiemSoBuoc` chặn → kho 503). Đổi **047**: chủ quán dành dải 044–049
   (QUYET_DINH_CHU_QUAN.md:448–449 "Số bước đã dùng / dành: 044–049; việc mới từ 050"); phiếu BUOC-KHOA-1 do chat soạn gán 047 cho THONG-BAO-1 (viec/BUOC-KHOA-1/phieu.md:9). Chú thích backup.js theo.
3. Hợp đồng: số **TẠM v37** (main v36; chat đánh lại lúc gộp theo lô XOA-TK-1 → THONG-BAO-1 → WALLET-1 → DONG-Y-1). "Ghi chú v27" của việc này đổi
   "Ghi chú v37" (v27 của main là NGHI-LE-1); tham chiếu bảng cửa + "Đã hẹn" theo. Tên trường / cửa / mã lỗi KHÔNG đổi.
4. K4 trên main mới (đọc trong lượt này):
   - `donApp.doiTienTrinh` (`server/utils/donApp.js:597–608`): bước 'xong' vẫn là UPDATE có điều kiện, trả `changes === 1` — chỗ móc tin không đổi nghĩa.
   - Đăng ký có `ma_gioi_thieu` (`kh/index.js:114`) và HO-SO-2: không đụng máy nhận thông báo — không cần luật việc này.
   - XOA-TK-1 CHƯA có trên main (grep `xoa-tai-khoan` trong server/ rỗng) → nối "xoá tài khoản xoá máy" vẫn là PH5, chat nối khi gộp.
   - `registrations.js` (main thêm `pos_doi_qua` vào DAU_VET_KHACH — bảng theo SĐT): `tb_thiet_bi` theo khach_id, không thuộc danh sách đó; xoá khách quầy
     để lại máy mồ côi vẫn là PH4.
   - `settings.js:157–169`: main nay khoá ở máy chủ các công tắc chỉ-chủ-quán (kho_, hoá đơn, danh_gia_) → PH13 (`tb_*` chưa khoá) có khuôn sẵn để chat
     thêm một khối `tb_` khi muốn (settings.js ngoài Phạm vi).
5. Luật mới của main làm bài của việc này đỏ: `npm test -- --day-du` ở 48808062 → PASS 181 · FAIL 1 · CẢNH BÁO 1 — `thu_GIAODIEN5` E1a (5 mã màu hex
   cứng) + E1b (emoji 🔔 ở tiêu đề) trong `CaiDat/ThongBaoKhach.jsx` (thẻ viết trước GIAO-DIEN-5). Sửa (e4f8b0c8): màu qua biến chung `var(--luc)` /
   `var(--vang-dam)` / `var(--vien)` / `var(--phu)` (index.css:41–59), icon lucide `Bell` theo khuôn `AppKhachHang.jsx:51`; build lại dist →
   `thu_GIAODIEN5` 81 đạt · 0 hỏng. Không đổi hành vi (chỉ màu chữ / icon).

## Kiểm sau gỡ xung đột (HEAD d4c4cd1e)
- `npm test -- --day-du`: PASS 182 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có từ trước — PH11).
- `node cong_cu/thu_THONGBAO1.js`: 138 đạt · 0 hỏng. `node cong_cu/thu_HOPDONG_KH.js`: 167 đạt · 0 hỏng (main thêm cửa / phép: 135 → 167).
- `python3 viec/THONG-BAO-1/dot_bien.py`: đối chứng xanh (script dừng nếu đỏ — dot_bien.py:158–160) · 56/56 bị bắt.
- Bằng chứng đỏ trên gốc MỚI ed47b492 (cổng tính mốc merge-base main HEAD): thu_HOPDONG_KH 156 · 2 hỏng (phép v37 + nguồn mã thietBi.js); thu_THONGBAO1
  7 · 93 — ghi ở bang_chung_do.txt mục "VÒNG GHÉP MAIN", SỐ CA thu_HOPDONG_KH 135 → 167.
- `node tu_chay/cong.js tinh . 095cfb3^ HEAD viec/THONG-BAO-1` (mốc theo skill = cha PHIEU) → 537 lý do: mọi tệp main mang vào qua hai commit ghép bị coi
  là của việc này (A6 Phạm vi …). Với mốc = main ed47b492 (cổng PR so với main — tu_chay/cong.js:124 `merge-base base head`) → chỉ còn ✗ [A19] (đúng lúc này).
  → Cổng của vòng này chạy với base `ed47b492` (đề xuất KHOÁ ở Bài học: skill dùng merge-base với main khi nhánh đã ghép main).

## Soát độc lập — vòng ghép, lần 1 (agent /ra-soat, HEAD d4c4cd1e, nguyên văn)
```
KHÔNG ĐẠT (mã gỡ xung đột đúng, không mất gì của main hay của việc này; nhưng còn 3 lỗi NHẸ ở hồ sơ / bằng chứng, trong đó lỗi 1 chắc chắn làm `cong.js chay` ĐỎ ở A16)

LỖI TÌM ĐƯỢC:
1. viec/THONG-BAO-1/bang_chung_do.txt (dòng "SỐ CA cong_cu/thu_HOPDONG_KH.js: 135") — số này chưa cập nhật sau vòng ghép. Mình đã tự chạy `node cong_cu/thu_HOPDONG_KH.js` ở HEAD d4c4cd1e và ra **167 đạt · 0 hỏng**. Cổng tính mốc = `git merge-base main HEAD` (tu_chay/cong.js:124), giờ là ed47b492, nên thu_HOPDONG_KH.js nằm trong diff. Bài này ĐỎ trên gốc (gốc chưa có phép v37, chưa có thietBi.js), vậy cổng sẽ so số ca (tu_chay/cong.js:346): "SỐ CA … 135 ≠ 167 ca ở head" → A16 ĐỎ. Thêm nữa, phần bằng chứng đỏ của bài này vẫn trích tên phép cũ "✗ v27: …" và gốc cũ da56a39 ("124 đạt · 2 hỏng"); gốc bây giờ là ed47b492. Khuôn K1/K7 (bổ sung 11.11: "sau mỗi vòng sửa cập nhật lại MỌI số"). — NHẸ
2. viec/THONG-BAO-1/BAO_APPKH.md:1, :10, :21 — thư gửi App KH vẫn ghi "hợp đồng v27", "mục 'Ghi chú v27'" và "Số phiên bản 27 là TẠM". Trong hợp đồng không còn mục "Ghi chú v27" (đã đổi thành v37 ở HOP_DONG_API_KH.md:68), còn v27 của main là NGHI-LE-1 (HOP_DONG_API_KH.md:754). App KH đang chờ thư này trước trưa T2 07.12; nếu chuyển nguyên thư thì App KH sẽ tra sai mục. Đây là đường song song của lần đổi v27→v37 mà máy chưa grep tới. Khuôn K4 ("sửa / phủ định một câu tài liệu → grep CẢ FILE / hồ sơ"). — NHẸ (giao nhận, không tiền / bảo mật)
3. viec/THONG-BAO-1/trang_thai.md:358 — ghi "client/dist: build lại … (`index-BBbjYZEW.js`)". Tên đó đúng ở 48808062, nhưng e4f8b0c8 đã build lại thành `index-DSXuIhMc.js` (client/dist/index.html hiện trỏ DSXuIhMc). Mục 5 (dòng 371–374) không nêu tên bundle mới. Mục vòng ghép cũng không ghi kết quả thu_HOPDONG_KH sau ghép (167) và không nhắc BAO_APPKH. Khuôn K1. — NHẸ

NGHI NGỜ:
- server/nang_cap/047_thong_bao.js:2 và trang_thai.md:359–360 viết "047 chủ quán dành cho THONG-BAO-1". Thật ra QUYET_DINH_CHU_QUAN.md:448–449 chỉ ghi "Số bước đã dùng / dành: 044–049; việc mới từ 050". Còn việc gán cụ thể "047 THONG-BAO-1" nằm ở viec/BUOC-KHOA-1/phieu.md:9–10, là phiếu do chat soạn. Số 047 vẫn đúng và không trùng: `ls server/nang_cap` có 044_am_thanh, 045, 047, 049…; kiemSoBuoc ở chay.js:35–46 không thấy trùng. Chỉ có lời dẫn nguồn là hơi quá.
- Kho thử Replit `data/pos_thu.db`: nếu nhánh này từng chạy trên Replit thì bảng pos_nang_cap còn dòng 44='044_thong_bao'. Khi đó bước 044_am_thanh của main bị bộ chạy báo "bước 044 đã chạy là 044_thong_bao … đánh số lại" (chay.js:55–58, 66–69) → đường kho trên Replit trả 503. Bản ghi viec/BUOC-KHOA-1/trang_thai.md:36–38 đã nêu đúng rủi ro này, nhưng mục vòng ghép của THONG-BAO-1 không ghi. Production không bị, vì nhánh chưa từng gộp. Đề xuất ghi một dòng CHƯA KIỂM.
- server/routes/kh/quay.js:53: `GET /thong-bao` dùng `checkPermission('manage_settings')`, tức quản lý cũng đọc được. Trong khi đó thẻ chỉ hiện cho chủ quán (client/src/pages/CaiDat/theCaiDat.js:8 `appKh: 'chi_chu_quan'`), và khuôn mới của main ở quay.js:58 dùng `chi_chu_quan`. Cửa chỉ trả true/false + câu mặc định, không lộ khoá, nên không phải lỗi bảo mật; chỉ lệch khuôn. Bài thử T26 ("nhân viên thường → 403") và đột biến BV-QUYEN-TRANG-THAI đang khoá đúng hành vi hiện tại. Còn PH13 (settings.js:146–184 cho quản lý ghi tb_*, trong khi main đã khoá kho_/hoá đơn/danh_gia_/qua_chao_mung_/gioi_thieu_ chỉ chủ quán) vẫn ngoài Phạm vi, đã ghi Phát hiện.

NGHIỆM THU: 7/9 mục có bằng chứng · mục thiếu: A7, A9
- A1 có: thu_THONGBAO1 T1–T11, T5/T6 (khách A gỡ máy khách B → 404).
- A2 có: T12 (gồm chạy lại chayNangCap, bước *_thong_bao) + T13/T30 sao lưu.
- A3 có: T14–T19, T28, T29.
- A4 có: T21–T23.
- A5 có: T24–T26, T31, T33, T34.
- A6 có: mục [A6] của thu_THONGBAO1 + 404 KHONG_TIM_THAY khi công tắc tắt.
- A7 thiếu một phần: thu_HOPDONG_KH 167/0 do mình tự chạy (phép v37 xanh), nhưng BAO_APPKH.md còn trỏ "Ghi chú v27" (lỗi 2).
- A8 có: thu_THONGBAO1 138 ca (máy báo; mình không chạy lại) + dot_bien.py 56/56 (máy báo); neo dot_bien.py:25/64/88/89 vẫn khớp code sau ghép.
- A9 chưa xong: /soat-bao-mat và cong.js chay chạy sau, chỉ ghi nhận. Nhưng biết trước cong.js sẽ ĐỎ A16 (lỗi 1) và A19 (dòng "HEAD ĐÃ KIỂM: dcbd170e" ở trang_thai.md:305 đã cũ).

CHƯA SOÁT ĐƯỢC:
- Tự build dist để so băm: người gác chặn `npx` → dựa vào D5 `--day-du` máy báo PASS 182 ở d4c4cd1e cộng phần soát nội dung bundle ở trên.
- Không chạy lại thu_THONGBAO1.js, dot_bien.py, npm test (theo dặn).
- Chưa chạy thu_HOPDONG_KH bản HEAD trên cây gốc ed47b492 để lấy số đỏ mới.
- Không xem được kho thử Replit (`data/` không có trong máy mây) để biết có dòng 44='044_thong_bao' hay không.
- Gửi thật tới APNs / Web Push: chưa có khoá (đúng như phiếu A9).

BÀI HỌC:
- KHOÁ: vòng ghép main làm số ca của bài thử khoá danh sách cửa tăng, mà bang_chung_do vẫn giữ số cũ. Đề xuất bước tiep/ghép tự chạy lại mọi bài trong diff `merge-base..HEAD` rồi ghi lại dòng SỐ CA trước khi push (hoặc chạy `cong.js tinh` A16 sớm), đừng chờ tới cong.js chay.
- NGUYÊN TẮC: đổi số phiên bản hợp đồng (vNN tạm → vMM) thì grep MỌI tệp của việc, nhất là thư gửi App (`BAO_APPKH.md`, `TRA_LOI_POS_*`). Thư đi ra ngoài là đường song song của hợp đồng (K4).
- NGUYÊN TẮC: đổi số bước nâng cấp thì ghi rõ CHƯA KIỂM cho các kho đã chạy tên cũ (kho thử Replit), như BUOC-KHOA-1 đã ghi.
```
(Bản trên trích đủ các mục; phần "Trả lời từng mục 1–8" của agent: K3 phép v37 cắt đúng mục, `:id` theo cửa chạy thật 200 cả hai cửa; K4 server/ chỉ THÊM
dòng so với main; K5 không luồng nào bị chặn oan; tiền không đụng; P1 dist trỏ DSXuIhMc, không còn dấu xung đột.)

## Vòng sửa 1 của vòng ghép (theo soát lần 1 — cả ba lỗi NHẸ, chỉ hồ sơ; không đổi code → không cần ca / đột biến mới)
1. bang_chung_do.txt: mục "VÒNG GHÉP MAIN ed47b492" — chạy bản HEAD của thu_HOPDONG_KH trên cây gốc ed47b492 → 156 đạt · 2 hỏng (✗ v37 …, ✗ thietBi.js 0 mã);
   thu_THONGBAO1 trên server/ ed47b492 → 7 · 93; `SỐ CA cong_cu/thu_HOPDONG_KH.js` 135 → 167; dòng đột biến thêm lần chạy sau ghép.
2. BAO_APPKH.md: "hợp đồng v37 — số TẠM", mục "Ghi chú v37" (nhắc v27 nay là NGHI-LE-1), số tạm 37 + thứ tự lô. grep `v27` trong viec/THONG-BAO-1/BAO_APPKH.md,
   ke_hoach.md, dot_bien.py, server/, cong_cu/thu_THONGBAO1.js → còn kh/index.js:429 (chú thích DANH-GIA-1 của main — không thuộc việc này) và BAO_APPKH.md:10, :21 (cố ý: "v27 của hợp
   đồng nay là NGHI-LE-1", "viết v27 ngày 01.12" — chú giải lịch sử, đúng nội dung).
3. trang_thai.md: tên bundle `index-DSXuIhMc.js`; kết quả sau ghép (mục "Kiểm sau gỡ xung đột" ở trên); nguồn số 047 ghi đúng (dải 044–049 của chủ quán +
   phiếu BUOC-KHOA-1 của chat).
- Nghi ngờ → Phát hiện / CHƯA KIỂM:
  - PH19: `GET /api/pos/kh/thong-bao` dùng `manage_settings` (quản lý đọc được cờ "đã cài / chưa cài" + câu mặc định — không lộ khoá) trong khi thẻ chỉ chủ quán
    và khuôn mới của main (quay.js `danh-gia/nhat-ky`) dùng `chi_chu_quan`. Đổi là đổi hành vi đã duyệt (T26, BV-QUYEN-TRANG-THAI khoá) → không làm trong vòng
    ghép; chat gom cùng PH13 (settings.js khoá `tb_*` chỉ chủ quán) nếu muốn.
  - CHƯA KIỂM: kho thử Replit `data/pos_thu.db` — nếu nhánh này từng chạy ở Replit thì pos_nang_cap còn dòng 44 = '044_thong_bao' → bước 044_am_thanh của main
    báo "đánh số lại" (chay.js:55–58) và DỪNG mọi bước sau, cả 045 / 047 / 049… (chay.js:66–68 `return { hong }`) → đường kho trên Replit 503,
    quầy vẫn mở (database.js:22, :58). Trước khi thử nhánh trên Replit: xoá dòng `so = 44 AND ten = '044_thong_bao'`
    (bảng tb_* đã có, bước 047 CREATE IF NOT EXISTS chạy được). Production chưa từng chạy 044_thong_bao (nhánh chưa gộp) — không bị.

## Soát độc lập — vòng ghép, lần 2 (agent /ra-soat, HEAD 67de05fe, trích nguyên các mục chính)
```
KHÔNG ĐẠT. Vòng sửa 1 (67de05fe) đã sửa đúng cả ba lỗi của soát lần 1, và code không đổi hành vi. Còn 3 lỗi NHẸ, đều ở hồ sơ, không làm cổng đỏ khi base = ed47b492. Mỗi lỗi sửa trong khoảng một dòng.

LỖI TÌM ĐƯỢC:
1. viec/THONG-BAO-1/trang_thai.md:383 — dẫn "tu_chay/cong.js:123 `merge-base base head`", nhưng dòng đúng là tu_chay/cong.js:124 (`const moc = git(thuMuc, 'merge-base', base, head)`). Dòng 123 là `rev-parse`. — K1 — NHẸ
2. viec/THONG-BAO-1/trang_thai.md:429–430 — ghi rằng grep `v27` … "chỉ còn kh/index.js:429". Thật ra BAO_APPKH.md:10 và :21 vẫn có "v27". Đó là câu lịch sử cố ý, nội dung đúng, nhưng câu báo kết quả grep thì sai chữ. — K1 — NHẸ
3. viec/THONG-BAO-1/bang_chung_do.txt:45–47 — vẫn khẳng định "`git diff da56a39 HEAD` cho sáu bài = rỗng", kèm sáu dòng SỐ CA "chạy trên HEAD ff236b9". Sau lần ghép ed47b492 câu này sai (main đã sửa chúng, vd 07ba2d35 PHA-CHE-GON-1, 28d23307 HUONG-DAN-PHA-1). Với base ed47b492 sáu bài không vào doGoc — chỉ thừa phần tử, không làm cổng đỏ. Nên xoá khối này hoặc ghi rõ "chỉ có hiệu lực với mốc 095cfb3^, số đã cũ sau ghép ed47b492". — K4 — NHẸ

TRẢ LỜI TỪNG MỤC (tóm): K3 SỐ CA 138 / 167 mỗi bài đúng một dòng, bằng chứng đỏ gốc mới khớp tên phép v37 (thu_HOPDONG_KH.js:199); cong.js chay sẽ in CẢNH BÁO A16 C2 (không đỏ) vì số ca trên gốc khác head. K4 trong server/, cong_cu/thu_THONGBAO1.js, HOP_DONG_API_KH.md, client không còn số sai. K5 047_thong_bao.js chỉ khác chú thích. K1 đúng trừ cong.js:123; CHƯA KIỂM Replit trích chưa đủ (chỗ dừng thật chay.js:66–68, dừng mọi bước sau; "quầy vẫn mở, kho 503" ở database.js:22, :58). Tiền không đụng. P1 client không đổi sau e4f8b0c8, dist trỏ DSXuIhMc.

NGHI NGỜ: A9 — "SOÁT BẢO MẬT: ĐẠT" cuối cùng có từ trước vòng ghép; /soat-bao-mat đang chạy lại là cần thiết. CHƯA KIỂM Replit nên nói thêm 045/047/049 cũng không chạy.
NGHIỆM THU: 8/9 · thiếu A9 (chờ /soat-bao-mat + cong.js chay; HEAD ĐÃ KIỂM cuối còn dcbd170e).
CHƯA SOÁT ĐƯỢC: không chạy bài thử / npm test / dot_bien / cong.js (theo dặn); data/pos_thu.db Replit; sáu số SỐ CA KHO/BAO1a ở HEAD; gửi thật APNs / Web Push.
BÀI HỌC: KHOÁ — sau ghép main, liệt kê bài thử trong merge-base..HEAD và so với dòng SỐ CA; dòng SỐ CA của bài không còn trong diff thì `tinh` báo "dòng thừa".
  NGUYÊN TẮC — trích số dòng tệp người khác thì `grep -n` lại lúc ghi. NGUYÊN TẮC — câu báo kết quả grep ghi đúng những gì grep in ra, kể cả chỗ cố ý giữ.
```

## Vòng sửa 2 của vòng ghép (theo soát lần 2 — ba lỗi NHẸ, chỉ hồ sơ; không đổi code)
1. trang_thai.md: `tu_chay/cong.js:124` (grep -n lại: dòng 124 `const moc = git(thuMuc, 'merge-base', base, head)`).
2. trang_thai.md: câu kết quả grep `v27` ghi đủ — còn kh/index.js:429 (main) và BAO_APPKH.md:10, :21 (cố ý, chú giải lịch sử).
3. bang_chung_do.txt: khối sáu bài KHO-* / BAO1a ghi rõ LỊCH SỬ — chỉ có hiệu lực với mốc 095cfb3^, số đã cũ sau ghép ed47b492 (đã kiểm `git show --stat
   07ba2d35 28d23307 -- cong_cu/`: đổi thu_KHOGON2, thu_KHOTHE1); cổng vòng ghép chạy base ed47b492 nên không so.
- Nghi ngờ: CHƯA KIỂM Replit ghi thêm chỗ dừng thật (chay.js:66–68 — dừng cả 045 / 047 / 049…) và database.js:22, :58.

## Soát bảo mật — vòng ghép (lần 3)
Agent độc lập chỉ đọc, `git diff ed47b492 HEAD -- server client/src package.json` + đọc chỗ gắn route, backup.js, donApp.js, settings.js; tự lọc báo nhầm
theo FALSE POSITIVE FILTERING — một agent làm cả bước 2 + 3.
Số điểm nghi trước lọc: 10 · sau lọc (≥ 8): 0. Nguyên văn sau lọc (bảng (a) tóm điểm + lý do):

> | # | Điểm nghi | Vị trí | Điểm |
> |---|---|---|---|
> | 1 | Khách A chiếm máy của khách B (ON CONFLICT chuyển chủ) | thietBi.js ghiMay | 3 — chuyển chủ là hành vi phiếu duyệt; phải biết token / endpoint bí mật của B; hậu quả chỉ là tin báo |
> | 2 | SSRF qua endpoint Web Push | thietBi.js endpointHopLe / hostDay, thongBao.js guiWeb | 2 — chỉ https, không user/cổng, danh sách trắng đúng tên, redirect: 'manual' |
> | 3 | Chèn đường dẫn `:path` APNs | thongBao.js guiApns | 1 — token ép hex 64–200 lúc ghi; bảng không khôi phục từ tệp |
> | 4 | Sao lưu Excel lộ token / endpoint / khoá máy | backup.js:179 | 1 — boCot áp ở readTablePaged (backup.js:40), cả ba đường xuất qua docBang |
> | 5 | Khôi phục ghi đè máy / khoá chống trùng | backup.js BANG_KHONG_KHOI_PHUC | 1 — cả tb_thiet_bi, tb_da_gui trong danh sách |
> | 6 | Tin gửi nhầm người (c.phone = a.phone) | thongBao.js donXong | 2 — a.phone lấy từ token lúc đặt đơn (donApp.js:344) |
> | 7 | Quyền manage_settings (không phải chủ quán) sửa câu tin | settings.js:139, ThongBaoKhach.jsx:34 | 3 — quyền đã giao; chữ thường của thông báo; làm cứng thêm → Phát hiện (PH13) |
> | 8 | Lộ khoá APNs / VAPID qua log / câu trả lời | khoaThongBao.js canh, quay.js GET /thong-bao, thietBi.js khoaWeb | 1 — log chỉ TÊN biến; cửa chỉ true/false; khoá VAPID công khai |
> | 9 | Gỡ máy người khác / dò id | thietBi.js go | 1 — WHERE id AND khach_id (req.khach); cùng 404 |
> | 10 | p256dh độc làm web-push ném lỗi | thongBao.js guiWeb / guiDon | 1 — lỗi bắt ở guiDon → chayHang → donXong |
>
> ## (b) Báo cáo sau lọc
> Không có lỗ hổng nào đạt ngưỡng tin cậy ≥ 8.
> Đối chiếu tiền lệ của kho: không thêm webhook; không đụng tiền / giá / điểm; phân quyền theo phiên đạt (khách luôn từ req.khach); không thêm mã ngắn; không lộ khoá / token.
>
> ## (c) Chưa kiểm
> Không chạy bài thử (chỉ đọc) · chưa đọc mã web-push 4.x generateRequestDetails (gửi thật dùng fetch redirect: 'manual' nên không phụ thuộc) · chưa đọc
> kh/loi.js loiMayChu trong lượt này · chiếm tên miền con *.notify.windows.com (rủi ro của Microsoft) · không đọc bài thử / dist / hợp đồng (tài liệu).

SOÁT BẢO MẬT: ĐẠT

## Soát độc lập — vòng ghép, lần 3 (agent /ra-soat, HEAD 05578c17, trích nguyên các mục chính)
```
ĐẠT
LỖI TÌM ĐƯỢC:  (không có lỗi NẶNG; một lỗi NHẸ định dạng, không chặn)
  viec/THONG-BAO-1/trang_thai.md:468–469 — tiêu đề "## Soát bảo mật — vòng ghép (lần 3; …" bị ngắt thành HAI dòng `## `, nên dòng 469
  "## backup.js, donApp.js, settings.js; tự lọc …" thành một tiêu đề giả. Cổng không đọc chỗ này: A20 đọc dòng "SOÁT BẢO MẬT:" cuối
  (tu_chay/cong.js:141, trang_thai.md:493 = ĐẠT), còn mucBaoMat chỉ đọc phiếu (cong.js:135). Gộp lại một dòng khi ghi A9. — K7 (giao nhận) — NHẸ
NGHI NGỜ:
- trang_thai.md:280–305: "## Báo cáo" duy nhất vẫn là bản trước ghép (044_thong_bao.js, "HOP_DONG v27", "sau vá 135/0", GIT dcbd170e, "HEAD ĐÃ KIỂM:
  dcbd170e"). Bước A9 phải ghi báo cáo 7 mục MỚI của vòng ghép; dòng "HEAD ĐÃ KIỂM" mới ghi SAU dòng :305 (cong.js:233 lấy dòng cuối bằng `.pop()`).
- bang_chung_do.txt:51–56: sáu dòng "SỐ CA …KHO*/BAO1a" vẫn khớp regex của cổng (cong.js:337) — vô hại: cổng chỉ so bài trong doGoc, không có phép
  "dòng thừa" (cong.js:340–346); chỉ đúng khi base = ed47b492 hoặc mới hơn; ghi chú LỊCH SỬ ở :45–47 đã nói rõ.
- Ngoài vòng ghép: HOP_DONG_API_KH.md:124 (ghi chú DANH-GIA-1 của main) còn "THONG-BAO-1 chưa gộp; khi gộp, POS nhờ App gửi" — lỗi thời khi gộp, thuộc
  mục v29 của main. ke_hoach.md:100 "T12 bước 043" là kế hoạch đã duyệt (lịch sử).
- thu_HOPDONG_KH.js:200 so `HD.phien_ban >= 37` (một chiều) — cố ý vì số tạm, cùng khuôn v29/v32 của main. Không tính lỗi.
TRẢ LỜI TỪNG MỤC (tóm): K3 bằng chứng đỏ gốc mới đúng, phép v37 kiểm VẮNG đặc tả cũ, T12 LIKE '%_thong_bao', neo đột biến quay.js khớp. K4 grep sạch
  trong hồ sơ hiện hành. K5 ghép chỉ THÊM dòng so với main; nút "Xong" không đổi (quay.js:44–45). K1 tự grep -n mọi số trích — đúng. Tiền không đụng.
  P1 client/src không đổi sau e4f8b0c8, dist trỏ DSXuIhMc. Đơn giản: gỡ theo cách nhỏ nhất.
NGHIỆM THU: 8/9 · thiếu A9 (cong.js chay + HEAD ĐÃ KIỂM ghi SAU lần soát này — chỉ ghi nhận; /soat-bao-mat vòng ghép ĐẠT; /ra-soat lần này ĐẠT).
CHƯA SOÁT ĐƯỢC: không chạy bài thử / npm test / dot_bien / cong.js (theo dặn) · không build lại dist so băm · data/pos_thu.db Replit · gửi thật APNs / Web Push.
BÀI HỌC: NGUYÊN TẮC — tiêu đề dài trong trang_thai giữ MỘT dòng `## …`. NGUYÊN TẮC — vòng ghép main xong thì báo cáo 7 mục + HEAD ĐÃ KIỂM viết MỚI.
```
- Lỗi định dạng: đã gộp tiêu đề "## Soát bảo mật — vòng ghép (lần 3)" thành một dòng (chú thích chuyển xuống dòng thường).
- HOP_DONG_API_KH.md:124 ("THONG-BAO-1 chưa gộp") → PH20: chat sửa câu này lúc gộp (cùng lúc đánh lại số v37).

## A9 — kiểm cuối của vòng ghép (HEAD 05578c17; sau 67de05fe chỉ đổi viec/)
- `npm test -- --day-du` ở 67de05fe: PASS 182 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 — PH11). (Ở 48808062: PASS 181 · FAIL 1 thu_GIAODIEN5 → sửa e4f8b0c8;
  ở d4c4cd1e: PASS 182 · FAIL 0.)
- `node cong_cu/thu_THONGBAO1.js` 138 đạt · 0 hỏng · trên gốc ed47b492 7 · 93. `node cong_cu/thu_HOPDONG_KH.js` 167 · 0 · trên gốc ed47b492 156 · 2.
- `python3 viec/THONG-BAO-1/dot_bien.py`: đối chứng xanh · 56/56 bị bắt (ở d4c4cd1e; sau đó code chỉ đổi chú thích 047_thong_bao.js:2).
- `node tu_chay/cong.js chay . ed47b492 HEAD viec/THONG-BAO-1` (HEAD 05578c17, cây sạch): ✓ CỔNG CHẠY ĐẠT, kèm hai dòng
  `· CẢNH BÁO A16: thu_HOPDONG_KH.js chạy trên gốc in 158 ca ≠ 167 ca ở head` và `· CẢNH BÁO A16: thu_THONGBAO1.js chạy trên gốc in 100 ca ≠ 138 ca ở head`
  — bài DỪNG SỚM / bỏ ca trên gốc (158 = 156 + 2; 100 = 7 + 93 — thiếu bảng / cửa nên các ca sau không chạy), đúng trường hợp "bỏ qua" của cảnh báo.
  Base = main ed47b492 thay cho mốc skill 095cfb3^ (mốc đó coi mọi tệp main mang vào là của việc này → `tinh` 537 lý do; xem "Kiểm sau gỡ xung đột").
- `/ra-soat` vòng ghép 3 lần: KHÔNG ĐẠT (3 nhẹ, hồ sơ) · KHÔNG ĐẠT (3 nhẹ, hồ sơ) · ĐẠT. `/soat-bao-mat` vòng ghép: ĐẠT (10 điểm nghi, 0 ≥ 8).
- CHƯA KIỂM: gửi thật tới APNs / Web Push (chưa có khoá — như phiếu A9); kho thử Replit (dòng 44 cũ, xem trên); giao diện thẻ trên điện thoại (chỉ build +
  bài GIAO-DIEN-5). Chủ quán thử tay: 3 thao tác ở mục "A9 — kiểm cuối" cũ (không đổi — thẻ chỉ đổi màu / icon).

## Nghiệm thu — đếm từng mục (sau vòng ghép main ed47b492)
- A1 cửa đúng hợp đồng, gộp trùng, chuyển chủ, 10 máy, 404 máy người khác, kiểm đầu vào, SSRF → thu_THONGBAO1 T1–T11 (138/0); thu_HOPDONG_KH 167/0 (gọi thật 3 cửa).
- A2 bảng ở nhờ, chỉ THÊM — bước nay **047_thong_bao.js** (không trùng: kiemSoBuoc trong cổng / npm test xanh) → T12 (tìm theo `%_thong_bao`, chạy lại bộ
  nâng cấp không hỏng), T13, T30; XOA-TK-1 → PH5 (chưa có trên main).
- A3 một tin, nền, sau trả lời quầy, lỗi không ném, tốc độ, tự gỡ, nhật ký không bí mật → T14–T20, T28, T29, T32; nút "Xong" không đổi sau ghép (quay.js doiBuoc).
- A4 nội dung → T21–T23. A5 khoá một module, "đã cài / chưa cài" → T24–T26, T31, T33, T34. A6 công tắc → T27.
- A7 hợp đồng **v37 tạm** (HOP_DONG_API_KH.md PHIEN_BAN 37, "Ghi chú v37", nhật ký v37) + thu_HOPDONG_KH 167/0 (đỏ trên gốc ed47b492) + BAO_APPKH.md v37.
- A8 bài đỏ trên gốc (7 · 93 trên ed47b492), APNs / Web Push giả, đột biến 56/56 đối chứng xanh.
- A9 → mục "A9 — kiểm cuối của vòng ghép" ở trên. CHƯA KIỂM: gửi thật.
9/9 mục có bằng chứng.

## Bài học — vòng ghép main (bước 11)
Sự cố: (1) người gác chặn máy tự ghép (`git fetch origin main`, `git merge` — GIT-KEO, luật cứng) → hỏi Q5, chat ghép; (2) bước nâng cấp 044 trùng 044_am_thanh
của main (BUOC-KHOA-1 đã báo trước); (3) luật mới GIAO-DIEN-5 của main làm thẻ của việc đỏ; (4) soát lần 1: SỐ CA 135 ≠ 167, thư App KH còn v27, tên bundle cũ;
(5) soát lần 2: số dòng trích sai (cong.js:123), câu grep thiếu chỗ cố ý, khối SỐ CA cũ; (6) mốc skill 095cfb3^ làm `cong.js tinh` 537 lý do; (7) người gác chặn
~10 lệnh (GIT-KEO 1, GIT-LENH `mv` 1, B-MANOI 2 — script nhắc tên tệp bảo vệ, B-BIMAT-CHU 2, B-CD-VITRI 2, B-CHUONGTRINH `for` 1, B-PHANTICH 1); (8) kho nông
làm 3 bài cũ đỏ (lặp lượt 01.12).
- **KHOÁ** (đề xuất — ngoài Phạm vi, `tu_chay/skill_lam_viec.md` + `tu_chay/lenh_ra_soat.md`): khi nhánh có commit ghép main, mốc = `git merge-base <cha thứ
  hai của commit ghép mới nhất> HEAD` (= main lúc ghép), không phải cha của PHIEU. Ca đỏ: nhánh này — mốc 095cfb3^ → `cong.js tinh` 537 lý do; mốc ed47b492 →
  1 (A19). Lý do KHOÁ: đã lặp hai lần (A16 ×6 lượt 02.12, 537 lý do lượt này); cổng PR (cong.yml) đã dùng base của PR.
- **KHOÁ** (đề xuất — ngoài Phạm vi, `tu_chay/cong.js` `tinh`): sau ghép main, A16 chạy được ở `tinh` cho bài trong diff mốc..HEAD (so số ca head với dòng
  SỐ CA) — lệch số lộ ngay lúc gỡ, không chờ soát (soát lần 1 bắt 135 ≠ 167). Ca đỏ: bang_chung_do 135 khi bài in 167.
- **NGUYÊN TẮC** (đề xuất cho KHUON_LOI.md K4 — ngoài Phạm vi): đổi số tạm (bước nâng cấp, PHIEN_BAN hợp đồng) khi ghép → grep MỌI tệp của việc, cả thư gửi
  ra ngoài (BAO_APPKH.md / TRA_LOI_POS_*) và chú thích code; câu báo kết quả grep ghi đúng mọi chỗ grep in ra, kể cả chỗ cố ý giữ. Đã gây: BAO_APPKH.md
  còn "Ghi chú v27" (App KH sẽ tra nhầm NGHI-LE-1). Gộp vào dòng K4 "Sửa / phủ định một câu tài liệu → grep CẢ FILE" để không vượt khuon_loi_toi_da.
- **NGUYÊN TẮC** (đề xuất cho KHUON_LOI.md K1 — ngoài Phạm vi): số dòng trích tệp người khác thì `grep -n` lại lúc ghi, không chép từ báo cáo soát (cong.js:123
  thay vì :124). Có thể gộp vào K1 TU-CHAY-6 "Số dòng trích … kiểm lại".
- **BỎ**: tiêu đề `##` ngắt hai dòng — một lần, đã sửa. GIAO-DIEN-5 làm thẻ đỏ — bộ kiểm đã bắt đúng lúc (hệ thống chạy đúng), không cần luật mới. Kho nông —
  lặp lượt 01.12 nhưng hook mở phiên + skill bước 1.3 đã có cách xử lý; lần này là bài cũ cần commit rất cũ, máy tự `--unshallow` đúng luật.
- Dọn: không lời dặn nào trong KHUON_LOI.md / CLAUDE.md được phép kiểm mới của vòng này làm thay.

## Báo cáo vòng ghép (CLAUDE.md §7)
```
VIỆC:        THONG-BAO-1 — Thông báo "Đơn đã sẵn sàng" (APNs · Web Push) — VÒNG GHÉP MAIN ed47b492 (chat bàn 47)
ĐÃ SỬA:      server/routes/kh/index.js — giữ require hoSoKhach (HO-SO-2) + thietBi; 3 cửa /danh-gia (main) + 3 cửa /thiet-bi
             server/routes/kh/quay.js — require danhGia + thongBao/khoaThongBao; GET /thong-bao + GET /danh-gia/nhat-ky
             server/routes/backup.js — không khôi phục: tb_thiet_bi, tb_da_gui + pos_goi_nap + 3 bảng gift card; chú thích bước 047
             server/nang_cap/044_thong_bao.js → 047_thong_bao.js (044 trùng 044_am_thanh của main; dải 044–049 chủ quán dành, phiếu BUOC-KHOA-1 gán 047)
             HOP_DONG_API_KH.md — bản main v36 + THONG-BAO-1 = v37 TẠM ("Ghi chú v37", 3 cửa máy đọc, nhật ký v37)
             cong_cu/thu_HOPDONG_KH.js — giữ mọi phép main + phép v37 (biến thieuTb/ghiTb), :id theo cửa, tb_bat, ca lỗi hai phía
             client/src/pages/CaiDat/ThongBaoKhach.jsx — màu var(--…) + icon Bell (luật GIAO-DIEN-5 của main); client/dist build lại (index-DSXuIhMc.js)
             viec/THONG-BAO-1/BAO_APPKH.md — v37 tạm; bang_chung_do.txt — bằng chứng đỏ trên gốc ed47b492, SỐ CA 167
BÀI THỬ:     thu_HOPDONG_KH bản HEAD trên gốc ed47b492 → ĐỎ 156 · 2 (✗ v37 …, ✗ thietBi.js 0 mã); HEAD → XANH 167/0.
             thu_THONGBAO1 trên server/ ed47b492 → ĐỎ 7 · 93; HEAD → XANH 138/0. thu_GIAODIEN5 ĐỎ ở 48808062 (E1a/E1b ThongBaoKhach.jsx) → XANH 81/0.
             Đột biến 56/56 bị bắt, đối chứng xanh. npm test --day-du PASS 182 · FAIL 0. cong.js chay (base ed47b492) ✓ ĐẠT.
ĐÃ RÀ K4:    grep dấu xung đột `^<<<<<<< |^>>>>>>> origin` cả kho → 0. grep "044_thong_bao|044" → đổi 047 ở tệp bước + backup.js:178; chỗ còn lại là lịch sử.
             grep "v27" (phần THONG-BAO-1) → hợp đồng 4 chỗ + BAO_APPKH 3 chỗ đổi v37; còn kh/index.js:429 (main) + BAO_APPKH :10/:21 (chú giải cố ý).
             Cửa / đường main mới so với luật việc: doiTienTrinh (donApp.js:597–608) không đổi nghĩa; ma_gioi_thieu, HO-SO-2 không đụng máy; XOA-TK-1 chưa
             có (PH5); registrations.js (PH4); settings.js khoá chỉ-chủ-quán của main → PH13 (tb_*), PH19 (GET /thong-bao manage_settings).
CHƯA KIỂM:   Gửi THẬT tới APNs / Web Push (chưa có khoá — máy chủ giả 127.0.0.1). Giao diện thẻ trên điện thoại (build + bài GIAO-DIEN-5, chưa thử tay).
             Kho thử Replit: nếu từng chạy nhánh này thì pos_nang_cap còn dòng 44 = '044_thong_bao' → bước 044_am_thanh báo "đánh số lại", DỪNG mọi bước sau
             (chay.js:66–68) → kho Replit 503 (quầy vẫn mở) — xoá dòng đó trước khi thử. Số v37 / bước 047 là TẠM theo lô gộp — chat đánh lại / xác nhận.
             HOP_DONG_API_KH.md:124 (ghi chú DANH-GIA-1 của main) còn "THONG-BAO-1 chưa gộp" (PH20). Cổng chạy với base ed47b492, không theo mốc skill.
GIT:         05578c17 THONG-BAO-1: vong ghep — soat lan 2 + vong sua 2 (ho so: cong.js:124, cau grep v27, khoi SO CA cu la lich su), soat bao mat vong ghep DAT
             67de05fe THONG-BAO-1: vong ghep — sua theo soat lan 1 (SO CA thu_HOPDONG_KH 167 + bang chung do tren goc ed47b492, BAO_APPKH v37, …)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 · BỎ 3 — chi tiết ở ## Bài học — vòng ghép main
```

HEAD ĐÃ KIỂM: 05578c17

## Gộp (06.12.2026 20:30 — chat POS bàn 47)
- Hợp đồng đánh lại **v38** (sau NHU-CAU-1 v37): "Ghi chú v38", nhật ký v38, PHIEN_BAN 38, bảng cửa /thiet-bi → v38; `thu_HOPDONG_KH.js` khối THONG-BAO-1 đổi v37 → v38.
- `thu_NHUCAU1.js` (đã gộp) SẬP sau ghép vì bài đó giả `utils/api` không có `thongBaoKhachApi` (AppKhachHang.jsx nay nhập ThongBaoKhach). Không sửa bài cũ (A11): ThongBaoKhach.jsx
  gọi `api.get('/kh/thong-bao')` (đúng đường cũ), bỏ `thongBaoKhachApi` khỏi utils/api.js (không còn chỗ dùng). NHUCAU1 146/146, HOPDONG_KH 167/167.


## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 4c2a0f5d không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 7a353330
