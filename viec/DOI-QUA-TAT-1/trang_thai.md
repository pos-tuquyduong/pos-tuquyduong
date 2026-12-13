# DOI-QUA-TAT-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/DOI-QUA-TAT-1`. Cây sạch lúc mở phiên. HEAD = `97e8e59`, FETCH_HEAD = `97e8e59` (bằng nhau, không cần kéo).
- Ba dòng log đầu:
  - `97e8e59 PHIEU: DOI-QUA-TAT-1 — công tắc đổi điểm lấy quà (quầy + App), thư App KH 12.12b`
  - `961212f Merge pull request #227 from pos-tuquyduong/viec/TAM-DUNG-BH-2`
  - `c1945ef PHIEU: TAM-DUNG-BH-2 — SỐ CA thu_TRAMMAC1 = 53 (cách đếm của A16, như TRAM-MAC-1 / TRAM-GON-1)`
- Có commit `PHIEU: DOI-QUA-TAT-1` (`97e8e59`).
- Kho mở ở dạng nông (thiếu commit `cbbb809`) làm 3 bài `thu_BH2.js`, `thu_SAOLUUDEM1.js`, `thu_NDAPI1.js` đỏ oan; `git fetch -q --unshallow origin viec/DOI-QUA-TAT-1` (đúng lệnh bước 1.3 cho phép) rồi cả ba xanh (100/0, 40/0, 90/0).

## Tiến độ
- 13.12.2026: viết `ke_hoach.md`, agent độc lập soát kế hoạch (5 điểm, đã nhận hết), push, dừng chờ duyệt.
- Chat POS bàn 51 duyệt kế hoạch (commit `d559d21`, cuối `phieu.md`): mở khôi phục cho đúng khoá `doi_qua_bat`; chấp nhận giới hạn "lần tắt đầu tiên chưa có giá trị cũ nên không khôi phục được"; không có bước nâng cấp DB; chấp nhận vượt ngân sách.
- Đã làm: bài thử `cong_cu/thu_DOIQUATAT1.js` (28 ca), sửa code, 17 đột biến, `--day-du`, `/ra-soat` (1 vòng sửa), `/soat-bao-mat`.

## Bài thử đỏ → xanh
- Trên bản chưa vá (`97e8e59`): 10 đạt · 18 hỏng, tổng 28. 10 ca xanh là ca luồng hợp lệ / chưa đụng tới (K5: C1a, C5a, C5c, C6b, C11b, C11c, C12–C15) — cố ý xanh cả hai bên. Chi tiết: `bang_chung_do.txt`.
- Trên code đã vá: 28 đạt · 0 hỏng. Dòng `SỐ CA thu_DOIQUATAT1.js: 28` ở `bang_chung_do.txt`.
- `thu_HOPDONG_KH.js` 220/0 sau khi sửa hợp đồng (v57).

## Bảng "chỗ vá → đột biến" (`dot_bien.py`, 17/17 BẮT, 0 SỐNG, đối chứng 28/0)
| Chỗ vá | Đột biến |
|---|---|
| `doiQua.js` dòng đầu `doiQua()` — cổng chặn | BV-CHAN-DOI (gỡ cổng) · VS-CHAN-SAU-PIN (đặt cổng sau tra quà / kiểm PIN) · VS-CHI-CHAN-APP (chỉ chặn đường App) · VS-CHI-CHAN-QUAY (chỉ chặn đường quầy) · VS-CHAN-GIAO-QUA (chặn nhầm cả giao quà đã đổi) |
| `doiQua.js` `dsQua()` danh sách rỗng | BV-DS-RONG (không rỗng khi tắt) · VS-DS-MAT-DIEM (rỗng nhưng mất `diem`) |
| `doiQua.js` `doiQuaBat()` mặc định | VS-MAC-DINH-TAT (thiếu dòng = TẮT) |
| `settings.js` chỉ chủ quán + kiểm 0\|1 | BV-QUYEN-CHU (gỡ cổng owner) · VS-QUYEN-QUAN-LY (cho cả quản lý) · BV-KIEM-0-1 (gỡ kiểm giá trị) |
| `nhatKyCaiDat.js` khôi phục + màn | BV-KHOI-PHUC (đóng lại khôi phục) · BV-NHAT-KY-MAN (nhật ký ghi sai màn) |
| `kh/index.js` GET /qua | VS-APP-LUON-BAT (App luôn bật) |
| `DoiQua.jsx` quầy | BV-QUAY-NUT (nút không xám) · VS-QUAY-AN-QUA-CHO-NHAN (ẩn luôn Quà chờ nhận) · BV-QUAY-DONG-MO (không đóng kho quà khi tắt giữa chừng) |

## Soát độc lập `/ra-soat`
**Lần 1 (soát kế hoạch, agent độc lập)** — 5 điểm, đã nhận cả 5: (1) C2 không được chờ `CHI_CHU_QUAN` với nhân viên (dừng sớm ở `PERMISSION_DENIED`); (2) `dsQua` đọc công tắc đúng một lần; (3) không thêm ca mới vào `thu_HOPDONG_KH`; (4) lần tắt đầu không khôi phục được — ghi rõ; (5) mẫu đột biến phía client chép theo kiểu DOI-DIEM-1.

**Lần 2 (soát code, agent độc lập)** — kết luận ĐẠT kèm 5 việc sửa được, đều đã xử lý ở vòng sửa 1 (commit 316b24ec…303dcf83):
1. `DoiQua.jsx` `setMo(false)` chưa có đột biến khoá → thêm ca C11d + đột biến BV-QUAY-DONG-MO.
2. Biểu thức đọc ở `AppKhachHang.jsx` chưa khoá chặt → siết C5d + đột biến VS-APP-LUON-BAT.
3. Dòng `NGAY` của hợp đồng cũ → `2026-12-13`.
4. Chú thích cũ ở `DoiQua.jsx` và `loyalty.js` → sửa.
5. `trang_thai.md` cũ → file này.
Thêm: bỏ nạp lười `require('./doiQua')` trong `nhatKyCaiDat.js` (dùng chuỗi khoá như hai chỗ cùng file); thêm đột biến chính thức cho khôi phục, màn nhật ký và kiểm 0|1.
(Báo cáo trên là bản tóm theo nội dung đã nhận; không giữ nguyên văn từng dòng của agent soát.)

## Soát bảo mật
Soát độc lập chỉ đọc (một agent), đối chiếu diff `97e8e59^..HEAD` cho `server/` + `client/src/` với code thật ở HEAD `303dcf83`.
Số lỗi trước lọc: 0 · sau lọc: 0 (không còn lỗ nào để lọc, bước 3 không cần chạy).

> Không tìm thấy lỗ hổng (độ tin cậy 0.7 trở lên). Các cửa đã đối chiếu:
> 1. Ghi `doi_qua_bat` qua `PUT /api/settings`: `settings.js:160` (authenticate + `manage_settings` + `nk.choKhoiPhuc`), `:214–217` cổng owner → 403 `CHI_CHU_QUAN`, `:273–275` chỉ '0'|'1', `:320–337` ghi cùng giao dịch với nhật ký. Tên khoá khác hoa/thường hay có khoảng trắng không khớp `key = ?` của `doiQuaBat` nên không lật được công tắc.
> 2. Khôi phục Nhật ký Cài đặt: `nhatKyCaiDat.js:25, 148–162, 178` — owner, rồi PIN chủ quán, rồi dòng phải thuộc cửa `cai_dat` và `khoiPhucDuoc`; đường khôi phục dựng lại một `PUT /settings` nên vẫn qua cổng owner + kiểm 0|1. `nhat-ky-cai-dat.js:45–51` cũng chỉ owner.
> 3. Các cửa ghi `pos_settings` khác: `backup.js:515–518` (restore, owner), mọi nơi còn lại dùng khoá cố định; `PUT /api/settings` là cửa duy nhất nhận tên khoá từ người gọi.
> 4. Đường đổi quà không qua `doiQua()`: không có — mọi lệnh ghi điểm `redeem` + trừ `con` chỉ ở `doiQua.js:141–146`, sau cổng dòng 122; ba cửa gọi vào là `kh/index.js:480`, `loyalty.js:78`, `loyalty.js:103`.
> 5. Lộ thông tin / chéo khách: `GET /api/kh/qua` lấy `req.khach.phone` từ token, phản hồi không có `doi_qua_bat`; `GET /loyalty/qua/:phone` là route nhân viên, chỉ thêm một cờ toàn quán.
> 6. Phía quầy (nút xám, công tắc Cài đặt) chỉ hiển thị; máy chủ vẫn chặn bằng 403.
>
> Không báo (loại trừ hoặc có từ trước): lượt đua lý thuyết khi công tắc đổi đúng lúc khách bấm (không có hậu quả tiền); `canPin: false` ở đường App là quyết định cũ của DOI-DIEM-1.

SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu (đếm từng mục của phiếu)
Bằng chứng chung: `cong_cu/thu_DOIQUATAT1.js` (28 ca), `dot_bien.py` (17 đột biến), `HOP_DONG_API_KH.md` v57.
- Công tắc lưu ở `pos_settings.doi_qua_bat`, mặc định BẬT khi chưa có dòng — ca C1a, C1b, C11c (khoá vắng vẫn đổi được); đột biến VS-MAC-DINH-TAT.
- Chỉ chủ quán đổi, kiểm ở máy chủ, giá trị 0|1 — ca C2a–c, C3a; đột biến BV-QUYEN-CHU, VS-QUYEN-QUAN-LY, BV-KIEM-0-1.
- Có ghi Nhật ký Cài đặt, khôi phục được (trừ lần tắt đầu) — ca C4, C5a, C5b, C5c; đột biến BV-KHOI-PHUC, BV-NHAT-KY-MAN.
- Tắt: `GET /api/kh/qua` `data: []`, giữ `diem` và các trường khác, không lộ `doi_qua_bat` — ca C6a, C6b; đột biến BV-DS-RONG, VS-DS-MAT-DIEM, VS-APP-LUON-BAT.
- Tắt: `POST /api/kh/qua/:id/doi` → 403 `DOI_QUA_TAT` + câu đúng phiếu — ca C7, C7b (cổng đồng ý chạy trước), C17 (ba lượt cùng lúc); đột biến BV-CHAN-DOI, VS-CHI-CHAN-QUAY, VS-CHAN-SAU-PIN.
- Quầy theo công tắc (máy chủ cùng mã, trước PIN; nút xám) — ca C8, C9 (`/redeem` cũ), C10, C11a–d; đột biến VS-CHI-CHAN-APP, BV-QUAY-NUT, BV-QUAY-DONG-MO.
- `GET /api/kh/qua-da-doi` không đổi; quà đã đổi vẫn dùng / giao / hoàn hết hạn — ca C12, C13, C14, C15; đột biến VS-CHAN-GIAO-QUA, VS-QUAY-AN-QUA-CHO-NHAN.
- Bật lại: hành vi như cũ — ca C16, C1a, C11c (xanh cả trên bản chưa vá).
- Hợp đồng: mã `DOI_QUA_TAT`, `PHIEN_BAN` 57, dòng nhật ký, không xoá / đổi tên trường — `thu_HOPDONG_KH.js` 220/0.
- Không đổi tiền / điểm: C7–C9, C17 so điểm / phiếu / ví / còn trước–sau; C15 hoàn đúng 100 điểm, một dòng `hoan_qua`.
- Soát bảo mật: ĐẠT (mục trên).

## Ngân sách
Phiếu ước ~250 dòng. Thực tế: code chạy thật ≈ 42 dòng, hợp đồng ≈ 15, bài thử ≈ 280, đột biến ≈ 70 — vượt, chat POS bàn 51 đã chấp nhận (`d559d21`).

## Phát hiện (ngoài phạm vi — không sửa)
- `POST /backup/restore` (chỉ owner) có thể lật công tắc khi khôi phục toàn bộ `pos_settings`.
- `ban_mau_pos/DAC_TA_BAN_HANG_2410.md:43,57` và `demo_2410/logic_ban_hang.js:369` nhắc "đổi quà" chỉ như phần hiển thị; bản mẫu chưa có công tắc.
- Thư trả lời App KH (`TRA_LOI_POS_*.md`) là việc của chat POS, không làm ở đây.
- `PHIEN_BAN` 57 là số tạm — chat soát có thể đổi nếu trùng việc khác.

## Bài học
- **KHOÁ 1** — ca "đóng kho quà khi tắt giữa chừng" (C11d) + đột biến BV-QUAY-DONG-MO: soát độc lập bắt được dòng `setMo(false)` không ai khoá; đã làm trong Phạm vi.
- **KHOÁ 2** — siết C5d (biểu thức `value !== '0'` ở màn Cài đặt) + VS-APP-LUON-BAT: ca chỉ dò chuỗi lỏng thì đột biến "luôn bật" lọt.
- **NGUYÊN TẮC 1** — K4: công tắc "tắt một tính năng" phải chặn ở MỘT hàm chung (`doiQua()`), không rải từng route; kho này có ba cửa vào cùng một việc (App, quầy, `/redeem` cũ). Đề xuất bổ sung một dòng vào K4 (ngoài Phạm vi — chờ chat soát).
- **NGUYÊN TẮC 2** — K5: luôn có ca "dữ liệu cũ / luồng đã có" khi chặn một tính năng (quà đã đổi vẫn dùng được) — đã làm ở C12–C15; không cần mục mới.
- **BỎ** — 3 bài đỏ oan do kho nông: sự cố môi trường, đã có lệnh `--unshallow` ở bước 1.3.
- **BỎ** — vài lệnh bị người gác chặn (cd trong lệnh ghép, chạy file có cụm SECRET trước khi commit, `git rev-list`): làm theo hướng dẫn của người gác, không lỗi nghiệp vụ.

## Báo cáo 7 mục
```
VIỆC:        DOI-QUA-TAT-1 — công tắc "Cho khách đổi điểm lấy quà (quầy và App)"
ĐÃ SỬA:      server/utils/doiQua.js — KHOA_DOI_QUA, LOI.DOI_QUA_TAT, doiQuaBat(), cổng ở dòng đầu doiQua(), dsQua() rỗng + doi_qua_bat
             server/routes/kh/index.js — GET /qua không đưa doi_qua_bat ra App
             server/routes/loyalty.js — GET /qua/:phone thêm doi_qua_bat
             server/routes/settings.js — chỉ chủ quán + giá trị 0|1
             server/utils/nhatKyCaiDat.js — khôi phục được, màn "App khách hàng", nhãn cột
             client/src/components/DoiQua.jsx — nút xám, đóng kho quà khi tắt
             client/src/pages/CaiDat/AppKhachHang.jsx — công tắc; client/dist đã build
             HOP_DONG_API_KH.md — v57, mã DOI_QUA_TAT, dòng nhật ký
BÀI THỬ:     thu_DOIQUATAT1.js chạy trên bản chưa vá → ĐỎ 18/28 ca (danh sách ở bang_chung_do.txt); sau vá → XANH 28/28. Đột biến 17/17 BẮT.
ĐÃ RÀ K4:    grep "pos_reward_catalog|points_cost|pos_doi_qua|doi-qua|redeem" trong server/ → mọi lệnh đổi chỉ ở doiQua.js, ba cửa vào đều qua cổng; các cửa ghi pos_settings khác không nhận tên khoá từ người gọi.
CHƯA KIỂM:   (a) đua khi công tắc đổi giữa lúc một lượt đổi đang chạy — chỉ kiểm ở đầu doiQua(); (b) gửi lại cùng ma_bam ngay sau khi tắt trả DOI_QUA_TAT thay vì DA_DOI_ROI; (c) chưa thử tay trên điện thoại / màn Cài đặt thật (màn Cài đặt chỉ kiểm tĩnh + đúng biểu thức); (d) lần tắt đầu tiên không khôi phục được (giới hạn đã được duyệt); (e) POST /backup/restore có thể lật công tắc (Phát hiện); (f) thư trả lời App KH chưa viết (việc chat POS); (g) PHIEN_BAN 57 là số tạm.
GIT:         xem dòng git log cuối phiên trong câu trả lời
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 1 (đề xuất) · BỎ 2 — chi tiết ở ## Bài học
```
Chủ quán thử tay (3 thao tác): Cài đặt › App khách hàng, bỏ tick "Cho khách đổi điểm lấy quà" → mở App phần Quà (danh sách trống) → ở quầy mở khách có điểm, nút "Đổi quà" xám.

## Chat POS bàn 51 — ghi HEAD đã kiểm (13.12.2026 17:20)
Máy dừng sau báo cáo 7 mục mà chưa ghi dòng dưới (cổng A19 đỏ). HEAD bbb1f1b là commit cuối của máy, chỉ sửa trang_thai.md sau lần kiểm cuối (--day-du, /ra-soat vòng 1, /soat-bao-mat ĐẠT); code ngoài viec/ không đổi sau đó. Cổng chạy GitHub kiểm lại toàn bộ.
HEAD ĐÃ KIỂM: bbb1f1bc
