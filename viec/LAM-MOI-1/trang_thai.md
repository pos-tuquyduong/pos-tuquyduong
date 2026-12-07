# LAM-MOI-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
Nhánh `viec/LAM-MOI-1`, cây sạch. HEAD = FETCH_HEAD = `f95a506` (đã đủ commit của origin, không kéo).
```
f95a506 PHIEU: LAM-MOI-1 — man Ban hang tu lam moi mon con / het (chat ban 47)
872e600 Merge pull request #171 from pos-tuquyduong/viec/TB-XEP-1
ffcea10 Merge pull request #173 from pos-tuquyduong/viec/KHO-CHAM-1
```

## Nhật ký
- Model phiên: sonnet (claude-sonnet-5-5).
- Agent soát kế hoạch (chỉ đọc) nêu: (1) thiếu đăng ký `chayBaiThat` vào `kiem_tra_truoc_khi_giao.js` → đã thêm; (2) đường (c) `hoanTat` không qua chốt chống chồng → thêm `luotSp` + `conHan` ở `napSanPham`; (3) `thu_VOUCHER2` Q14c dựng BanHangMoi thật, không có `document` → hook chịu thiếu `document`/`window.addEventListener` (xanh trong `npm test`); (4) `viec/BAN-THU-1/dot_bien.py` dò chuỗi `NHIP_DOC_MS`/`setInterval(doc…` trong BanKhongKiemKho.jsx → sẽ LẠC nếu chạy lại, file cũ ngoài Phạm vi (xem Phát hiện).
- Bài thử treo: bản đầu `toiNhip` đợi kết quả nhịp → đột biến `BV-bo-chan-goi-chong` làm bài treo, Node thoát 0 không dòng tổng, `dot_bien.py` ghi SỐNG oan. Sửa: bài không đợi nhịp + tự báo hỏng nếu chạy không tới cuối (thoát 3); `dot_bien.py` coi "thoát 0 không dòng tổng" là LẠC.
- Kho nông (shallow): `thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1` đỏ vì thiếu lịch sử git (không liên quan việc) → `git fetch --unshallow origin viec/LAM-MOI-1` (chỉ tải lịch sử) rồi xanh.

## Bảng chỗ vá → đột biến (`python3 viec/LAM-MOI-1/dot_bien.py` → 32/32 BẮT · SỐNG 0 · LẠC 0 · HỎNG 0; đối chứng 34 đạt)
| Chỗ vá | Đột biến |
|---|---|
| hook: bỏ qua khi tab ẩn | VS-bo-kiem-tab-an |
| hook: đang tải bỏ lượt | BV-bo-chan-goi-chong · VS-ket-co-dang-tai |
| hook: nghe visibilitychange / focus | BV-bo-nghe-visibilitychange · BV-bo-nghe-focus |
| hook: nhịp 60 000 ms một hằng số, truyền được | VS-nhip-sai · VS-nhip-bo-doi-so · VS-hang-so-nhip-sai |
| hook: dọn khi rời màn / đổi hàm | BV-bo-don-nhip · VS-quen-go-visibilitychange · VS-quen-go-focus · VS-khong-dung-lai-khi-doi-ham |
| napDanhSach: so nội dung | VS-luon-coi-la-doi · VS-so-theo-so-luong-mon · VS-mac-dinh-luon-het-han |
| napDanhSach: lỗi ngầm / lần đầu / bản muộn | VS-loi-ngam-van-bao · VS-loi-dau-khong-bao · BV-bo-ban-ve-muon · VS-loi-muon-van-bao |
| dải vàng dùng hook | BV-dai-bo-hook · VS-dai-nhip-rieng |
| BanHangMoi: gắn hook, một nhịp cho món + Flash | BV-bm-bo-hook · VS-bm-thieu-flash · VS-bm-lam-moi-co-bao-loi · VS-bm-flash-nhip-rieng |
| BanHangMoi: napSanPham so nội dung / lượt / không đụng giỏ | BV-bm-khong-datsp · VS-bm-luon-set-lai · BV-bm-bo-luot · VS-bm-lam-moi-xoa-gio |
| BanHangMoi: lần đầu báo lỗi, đơn xong làm mới ngầm | VS-bm-lan-dau-ngam · VS-bm-hoan-tat-khong-lam-moi-ngam · BV-bm-hoan-tat-khong-lam-moi |

Tên đột biến (đủ 32): VS-bo-kiem-tab-an, BV-bo-chan-goi-chong, BV-bo-nghe-visibilitychange, BV-bo-nghe-focus, VS-nhip-sai, VS-nhip-bo-doi-so, VS-hang-so-nhip-sai, BV-bo-don-nhip, VS-quen-go-visibilitychange, VS-quen-go-focus, VS-khong-dung-lai-khi-doi-ham, VS-ket-co-dang-tai, VS-luon-coi-la-doi, VS-so-theo-so-luong-mon, VS-loi-ngam-van-bao, VS-loi-dau-khong-bao, BV-bo-ban-ve-muon, VS-loi-muon-van-bao, VS-mac-dinh-luon-het-han, BV-dai-bo-hook, VS-dai-nhip-rieng, BV-bm-bo-hook, VS-bm-thieu-flash, VS-bm-lam-moi-co-bao-loi, VS-bm-flash-nhip-rieng, BV-bm-khong-datsp, VS-bm-luon-set-lai, BV-bm-bo-luot, VS-bm-lam-moi-xoa-gio, VS-bm-lan-dau-ngam, VS-bm-hoan-tat-khong-lam-moi-ngam, BV-bm-hoan-tat-khong-lam-moi.

## Kết quả kiểm
- `node cong_cu/thu_LAMMOI1.js`: gốc 3 đạt · 22 hỏng (ĐỎ); đã vá 34 đạt · 0 hỏng.
- `npm test`: PASS 187 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn từ trước). `npm test -- --day-du`: PASS 191 · FAIL 0. Build dist: `index-B_oSbd_j.js`.

## Phát hiện (ngoài phạm vi, không sửa)
- `viec/BAN-THU-1/dot_bien.py` (việc cũ) dò chuỗi `NHIP_DOC_MS` / `setInterval(doc, NHIP_DOC_MS)` / `.catch((e) => console.warn(…` trong `BanKhongKiemKho.jsx`: sau LAM-MOI-1 các đột biến VS-bo-doc-lai, VS-nhip-sai, VS-loi-xoa-trang-thai, VS-loi-ve-tat sẽ báo HỎNG nếu ai chạy lại. Bộ kiểm (`npm test`) không chạy các file `viec/*/dot_bien.py` cũ nên không đỏ; cần chủ quán / chat soát quyết có cập nhật neo không.
- App KH (tuquyduong.com) màn Menu có cùng lỗi — phiếu đã dặn chat POS gửi thư riêng; không làm ở đây.
- Màn Kho (`Kho/index.jsx`) có hai chỗ dùng `useCongTac` (dải + thẻ): khi quay lại tab đọc `/settings` hai lần (như nhịp cũ, mỗi nơi một vòng). Chấp nhận được; gộp một lần đọc là việc riêng.

## Soát độc lập — lần 1 (chép NGUYÊN VĂN báo cáo của agent soát, commit c8a13353)
```
KHÔNG ĐẠT (2 lỗi thật ở K5/K3, cả hai sửa gọn được; phần còn lại vững)

LỖI TÌM ĐƯỢC:
1. client/src/pages/BanHang/BanHangMoi.jsx:108 (kết hợp client/src/utils/lamMoiKhiQuayLai.js:32,40) — `khoaSp.current = await napDanhSach(...)` ghi đè khoá bằng giá trị trả về của MỌI lượt, kể cả lượt đã bị bỏ. Lượt bị bỏ (conHan false, dòng 32) hoặc lỗi ngầm (dòng 40) trả `khoaCu` đã chụp lúc BẮT ĐẦU lượt. Nếu lượt cũ về SAU lượt mới thì khoaSp lùi về khoá cũ trong khi `sp` đã là dữ liệu mới. Đã chạy mô phỏng đúng dòng 106–110 với module thật (scratchpad race.js):
   - Tải A, rồi hai lượt chồng nhau: nhịp (chậm 50 ms, khoaCu=A) và hoanTat (nhanh 10 ms, về B).
   - Kết quả: sp=B nhưng khoaSp=A.
   - Khi dữ liệu thật quay về A (nhập lại kho, tắt công tắc), `khoa === khoaCu` nên KHÔNG setSp: lưới món kẹt ở B ("hết"/"còn" sai) cho tới khi có món khác đổi.
   - Đường chồng thật: hoanTat (:319) và lần tải đầu (:116) không qua chốt `dangTai` của hook. Hoặc nhịp hook đang bay thì chủ quán thu đơn xong.
   - D6 (thu_LAMMOI1.js:182–183) còn khoá đúng hành vi lỗi: nó đòi "khoá cũ giữ" khi bản về muộn.
   - Không có ca nào cho thứ tự về ngược.
   - Cách gọn: chỉ gán `khoaSp.current` khi `luot === luotSp.current`. Hoặc cho napDanhSach nhận `datKhoa` và tự ghi khoá khi conHan. Thêm ca "lượt 1 chậm, lượt 2 nhanh, rồi dữ liệu về lại khoá cũ → phải setSp".
   Khuôn: K3 (bài thử khoá nhầm hành vi) + K4.
2. client/src/utils/lamMoiKhiQuayLai.js:12–16 — cờ `dangTai` không có hạn. Nếu một lời gọi treo mãi (không bao giờ settle), cờ kẹt true, nên mọi sự kiện/nhịp sau bị bỏ và màn hết tự làm mới cho tới khi tải lại trang.
   - `api.get` mặc định không có hạn: utils/api.js:177 `request(endpoint,{thuLai,han,...})` chỉ huỷ khi có `han`, và `productsApi.list`, `api.get('/flash')`, `api.get('/settings')` không truyền `han`.
   - Mã cũ (setInterval trần) KHÔNG bị hiệu ứng này. Đây là hồi quy do chốt chống chồng mới, và nó trúng đúng ca điện thoại bị đưa nền (A5).
   - H6 chỉ thử lời hứa bị từ chối, không thử lời hứa treo.
   - Cách gọn: truyền `han` cho ba lời gọi, hoặc cho `dangTai` hết hiệu lực sau một ngưỡng có tên (vd 2 × nhịp). Thêm một ca treo-mãi → nhịp sau vẫn gọi được.
   Khuôn: K5 (luồng hợp lệ: quay lại từ nền) + K3.

NGHI NGỜ (nhẹ, chưa phải lỗi chắc):
- BanKhongKiemKho.jsx:19 `doc`: lượt đọc bay trước lúc chủ quán bấm đổi công tắc ở thẻ (:42–43) có thể về sau và ghi đè giá trị vừa đặt bằng giá trị cũ. Lỗi này có từ BAN-THU-1 nhưng tần suất tăng do thêm sự kiện focus/visibility. Ảnh hưởng chỉ ở dải nhắc, tự sửa ở nhịp sau.
- Lần tải đầu (:116, không ngầm) bị một lượt ngầm chồng lên rồi lượt ngầm lỗi: lỗi lượt đầu bị nuốt (conHan false) và danh sách trống không có báo lỗi. Hiếm.
- Màn Bán hàng thực ra có HAI hook và hai setInterval 60000 (BanHangMoi.jsx:125 và dải ở :430 qua BanKhongKiemKho.jsx:28); màn Kho có hai instance (index.jsx:128 + thẻ) nên mỗi lần quay lại đọc /settings hai lần. Phiếu A1 nói "MỘT bộ hẹn giờ". Trạng thái đã ghi phần Kho; phần Bán hàng chưa nói rõ.
- Số ca W (W1–W9) là dò chuỗi (regex) trên BanHangMoi.jsx vì màn không dựng được. A3 ("giỏ không tự xoá") chỉ được khoá bằng W3 (không có setGio trong khối napSanPham), không có ca hành vi. Đột biến BẮT đúng ca W nhưng đó là dò chuỗi, đã ghi ở "CHƯA KIỂM" của ke_hoach.md.

CÁC MỤC ĐÃ KIỂM — SẠCH: K3 (34 đạt · 0 hỏng; gốc 3 đạt · 22 hỏng; chặn treo thu_LAMMOI1.js:54–55 + dot_bien.py; 3 đột biến thử lại đều BẮT) · K4 (grep client/src: napSanPham chỉ BanHangMoi; useCongTac/DaiBanKhongKiem chỉ BanKhongKiemKho + Kho/index.jsx; không còn chỗ tải một lần cùng khuôn) · K5 (các luồng: tải đầu báo lỗi, tab ẩn, visibility+focus cùng lúc, đơn xong, lỗi mạng ngầm, hai dải ở Kho, thẻ đổi công tắc) · K1 (số dòng ke_hoach.md khớp bản f95a506) · Đường tiền (không đụng server/) · P1 (dist khớp src: build lại ra cùng băm index-B_oSbd_j.js) · Đơn giản (luotSp/conHan là phần sinh lỗi 1; napDanhSach và hook hợp lý).

NGHIỆM THU: 4/5 mục có bằng chứng · mục thiếu: A5 (thử tay chủ quán).
- A1: a H1,H2,B1; b H3,W4; c W6 (dò chuỗi); gọi chồng H4.
- A2: D1–D5, W2, W5; lỗi 1 làm "chỉ setSp khi đổi" lệch trong ca về ngược.
- A3: chỉ W3 (dò chuỗi) — có nhưng yếu.
- A4: đủ (H*, D*, B*, 32 đột biến, đỏ trên gốc). Chưa thấy trong trang_thai.md kết quả `node tu_chay/cong.js chay`; chưa có đoạn "1–3 thao tác thử tay".
- A5: thử tay của chủ quán, chưa làm; trang_thai.md chưa nêu 1–3 thao tác.

CHƯA SOÁT ĐƯỢC: màn BanHangMoi vẽ thật · hành vi thật trên điện thoại khi tab đưa nền (lỗi 2 suy ra từ mã + api.get không có `han`) · `npm test` / `--day-du` / `node tu_chay/cong.js chay` đầy đủ · viec/BAN-THU-1/dot_bien.py (đã ghi ở Phát hiện).

BÀI HỌC:
- KHOÁ: ca bài thử "hai lượt chồng nhau, lượt cũ về sau, rồi dữ liệu quay lại khoá cũ" cho wrapper napSanPham (dựng wrapper thật). Ca "lời gọi treo mãi → nhịp sau vẫn gọi được" cho hook.
- NGUYÊN TẮC (K5/K3): chốt chống chồng kiểu `dangTai` phải có hạn thời gian hoặc lời gọi phải có `han`; "trả lại khoá cũ khi bỏ lượt" không được ghi đè trạng thái chung — trạng thái chỉ do lượt còn hạn ghi. Ca "phải bỏ" (D6) cần kiểm cả giá trị ghi vào ref, không chỉ giá trị trả về.
```
Vòng sửa 1 bắt đầu (lỗi 1 + lỗi 2; ghi nhận 4 nghi ngờ ở Phát hiện).
