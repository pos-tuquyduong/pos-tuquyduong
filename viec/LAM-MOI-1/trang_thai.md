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
- Agent soát kế hoạch (chỉ đọc) nêu: (1) thiếu đăng ký `chayBaiThat` vào `kiem_tra_truoc_khi_giao.js` → đã thêm; (2) đường (c) `hoanTat` không qua chốt chống chồng → lúc đó thêm `luotSp` + `conHan`; nay (vòng sửa 1–2) gom vào `taoBoNap` với `daGhi`; (3) `thu_VOUCHER2` Q14c dựng BanHangMoi thật, không có `document` → hook chịu thiếu `document`/`window.addEventListener` (xanh trong `npm test`); (4) `viec/BAN-THU-1/dot_bien.py` dò chuỗi `NHIP_DOC_MS`/`setInterval(doc…` trong BanKhongKiemKho.jsx → sẽ LẠC nếu chạy lại, file cũ ngoài Phạm vi (xem Phát hiện).
- Bài thử treo: bản đầu `toiNhip` đợi kết quả nhịp → đột biến `BV-bo-chan-goi-chong` làm bài treo, Node thoát 0 không dòng tổng, `dot_bien.py` ghi SỐNG oan. Sửa: bài không đợi nhịp + tự báo hỏng nếu chạy không tới cuối (thoát 3); `dot_bien.py` coi "thoát 0 không dòng tổng" là LẠC.
- Kho nông (shallow): `thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1` đỏ vì thiếu lịch sử git (không liên quan việc) → `git fetch --unshallow origin viec/LAM-MOI-1` (chỉ tải lịch sử) rồi xanh.

## Bảng chỗ vá → đột biến (`python3 viec/LAM-MOI-1/dot_bien.py` → 40/40 BẮT · SỐNG 0 · LẠC 0 · HỎNG 0; đối chứng 41 đạt) — số liệu SAU vòng sửa 4
| Chỗ vá | Đột biến |
|---|---|
| hook: bỏ qua khi tab ẩn | VS-bo-kiem-tab-an |
| hook: đang tải bỏ lượt | BV-bo-chan-goi-chong · VS-ket-co-dang-tai |
| hook: cờ đang tải có hạn 2 nhịp (ngay trên + ngay dưới) + lượt treo cũ không mở khoá lượt mới | VS-khong-het-han-tai · VS-het-han-qua-ngan · VS-het-han-qua-dai · VS-luot-cu-mo-khoa-luot-moi |
| hook: nghe visibilitychange / focus | BV-bo-nghe-visibilitychange · BV-bo-nghe-focus |
| hook: nhịp 60 000 ms một hằng số, truyền được | VS-nhip-sai · VS-nhip-bo-doi-so · VS-hang-so-nhip-sai |
| hook: dọn khi rời màn / đổi hàm | BV-bo-don-nhip · VS-quen-go-visibilitychange · VS-quen-go-focus · VS-khong-dung-lai-khi-doi-ham |
| taoBoNap: so nội dung | VS-luon-coi-la-doi · VS-so-theo-so-luong-mon |
| taoBoNap: lỗi ngầm / lần đầu (mặc định = báo lỗi) | VS-loi-ngam-van-bao · VS-loi-dau-khong-bao · VS-ngam-mac-dinh-true |
| taoBoNap: bản về muộn bỏ khi lượt MỚI HƠN đã GHI (`daGhi`) | BV-bo-ban-ve-muon · VS-quen-dat-da-ghi · VS-loi-muon-van-bao |
| taoBoNap: lỗi cũ lần soát 1 (khoá ghi bởi lượt bị bỏ) trở lại | VS-ghi-khoa-luot-bo |
| taoBoNap: lỗi cũ lần soát 2 (so với lượt đã BẮT ĐẦU) trở lại | VS-bo-theo-luot-bat-dau · VS-loi-theo-luot-bat-dau |
| taoBoNap: lượt TRÙNG nội dung vẫn tính đã ghi (lỗ lần soát 3) | VS-da-ghi-chi-khi-doi |
| dải vàng dùng hook | BV-dai-bo-hook · VS-dai-nhip-rieng |
| BanHangMoi: gắn hook, một nhịp cho món + Flash | BV-bm-bo-hook · VS-bm-thieu-flash · VS-bm-lam-moi-co-bao-loi · VS-bm-flash-nhip-rieng |
| BanHangMoi: napSanPham qua MỘT bộ nạp / không đụng giỏ | BV-bm-khong-datsp · BV-bm-bo-nap-qua-bo · VS-bm-lam-moi-xoa-gio |
| BanHangMoi: lần đầu báo lỗi, đơn xong làm mới ngầm | VS-bm-lan-dau-ngam · VS-bm-hoan-tat-khong-lam-moi-ngam · BV-bm-hoan-tat-khong-lam-moi |

Tên đột biến (đủ 40): VS-bo-kiem-tab-an, BV-bo-chan-goi-chong, BV-bo-nghe-visibilitychange, BV-bo-nghe-focus, VS-nhip-sai, VS-nhip-bo-doi-so, VS-hang-so-nhip-sai, BV-bo-don-nhip, VS-quen-go-visibilitychange, VS-quen-go-focus, VS-khong-dung-lai-khi-doi-ham, VS-ket-co-dang-tai, VS-khong-het-han-tai, VS-het-han-qua-ngan, VS-het-han-qua-dai, VS-luot-cu-mo-khoa-luot-moi, VS-luon-coi-la-doi, VS-so-theo-so-luong-mon, VS-loi-ngam-van-bao, VS-loi-dau-khong-bao, VS-ngam-mac-dinh-true, BV-bo-ban-ve-muon, VS-quen-dat-da-ghi, VS-bo-theo-luot-bat-dau, VS-loi-theo-luot-bat-dau, VS-da-ghi-chi-khi-doi, VS-loi-muon-van-bao, VS-ghi-khoa-luot-bo, BV-dai-bo-hook, VS-dai-nhip-rieng, BV-bm-bo-hook, VS-bm-thieu-flash, VS-bm-lam-moi-co-bao-loi, VS-bm-flash-nhip-rieng, BV-bm-khong-datsp, BV-bm-bo-nap-qua-bo, VS-bm-lam-moi-xoa-gio, VS-bm-lan-dau-ngam, VS-bm-hoan-tat-khong-lam-moi-ngam, BV-bm-hoan-tat-khong-lam-moi.

## Kết quả kiểm (sau vòng sửa 4 — số liệu cuối)
- `node cong_cu/thu_LAMMOI1.js`: gốc 2 đạt · 31 hỏng (ĐỎ, 33 ca); đã vá 41 đạt · 0 hỏng (41 ca). `SỐ CA cong_cu/thu_LAMMOI1.js: 41` trong `bang_chung_do.txt`.
- `npm test`: PASS 187 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn từ trước). `npm test -- --day-du`: PASS 191 · FAIL 0. Build dist: `index-Yhm0IIEG.js`.
- Hai lỗi lần soát 1 và một lỗi lần soát 2 đều có ca đỏ + đột biến đưa NGUYÊN lỗi cũ trở lại (xem `bang_chung_do.txt` mục 2–3).

## Phát hiện (ngoài phạm vi, không sửa)
- `viec/BAN-THU-1/dot_bien.py` (việc cũ) dò chuỗi `NHIP_DOC_MS` / `setInterval(doc, NHIP_DOC_MS)` / `.catch((e) => console.warn(…` trong `BanKhongKiemKho.jsx`: sau LAM-MOI-1 các đột biến VS-bo-doc-lai, VS-nhip-sai, VS-loi-xoa-trang-thai, VS-loi-ve-tat sẽ báo HỎNG nếu ai chạy lại. Bộ kiểm (`npm test`) không chạy các file `viec/*/dot_bien.py` cũ nên không đỏ; cần chủ quán / chat soát quyết có cập nhật neo không.
- App KH (tuquyduong.com) màn Menu có cùng lỗi — phiếu đã dặn chat POS gửi thư riêng; không làm ở đây.
- Màn Kho (`Kho/index.jsx`) có hai chỗ dùng `useCongTac` (dải + thẻ): khi quay lại tab đọc `/settings` hai lần (như nhịp cũ, mỗi nơi một vòng). Chấp nhận được; gộp một lần đọc là việc riêng.
- Màn Bán hàng có HAI nhịp 60 000 ms cùng một hằng số `CHU_KY_LAM_MOI_MS`: một cho món + Flash (`BanHangMoi.jsx`), một cho dải vàng (`BanKhongKiemKho.jsx`, đúng chữ phiếu "dải vàng dùng cùng hook"). Nếu chủ quán muốn đúng MỘT nhịp thì đưa việc đọc công tắc vào `lamMoiNgam` — việc riêng.
- Nghi ngờ nhẹ của soát lần 2, chưa sửa (không đổi hành vi bán, tự lành ở nhịp sau): (a) hạn cờ tải so `Date.now()` — đồng hồ chỉnh lùi (NTP) khi có lượt treo thì khoá tới khi đồng hồ đuổi kịp; (b) hạn 2 nhịp = 120 s: lượt tải treo 60–119 s rồi quay lại app thì phải đợi tới nhịp kế (A5 nói "ngay" — thực tế ≤ 2 phút trong ca treo mạng); (c) `focus` dồn dập gọi `/products?with_stock` mỗi lần tải xong (không có khoảng nghỉ tối thiểu); (d) `doc` của dải: lượt đọc bay lúc chủ quán xác nhận bật công tắc có thể về sau và ghi đè giá trị vừa đặt (có từ BAN-THU-1, tự sửa ở nhịp sau).
- Phép W (W1–W9) nối dây ở màn BanHangMoi là dò chuỗi vì màn không dựng được trong bộ kiểm; A3 ("giỏ không tự xoá") khoá bằng W3 + việc `napSanPham` chỉ gọi `setSp` (qua `datDs`).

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

## Soát độc lập — lần 2 (chép NGUYÊN VĂN báo cáo của agent soát, commit b5222e69)
```
KHÔNG ĐẠT (lần soát 2). Có 1 lỗi mã NHẸ đã tái hiện bằng chạy thật, và hồ sơ trang_thai.md lệch số. Hai lỗi của lần 1 đã được vá đúng. Không có lỗi tiền hay bảo mật.

LỖI TÌM ĐƯỢC:
1. client/src/utils/lamMoiKhiQuayLai.js:38 và :44 (taoBoNap) — Lượt cũ bị bỏ chỉ vì "có lượt mới hơn bắt đầu", kể cả khi lượt mới hơn sau đó LỖI NGẦM hoặc chưa xong. Hai điều kiện `luot !== moiNhat` (dòng 38) và `luot === moiNhat` (dòng 44) so với lượt đã bắt đầu, không so với lượt đã ghi thành công. Chạy module thật:
   - KB1: lượt 1 (hoanTat, dữ liệu mới, về muộn) rồi lượt 2 (nhịp) lỗi ngầm → `datDs` không được gọi lần nào, `baoLoi` cũng không. Món vừa bán xong vẫn hiện số tồn cũ tới nhịp sau (≤60 s).
   - KB2: lần tải đầu (không ngầm) còn bay, lượt ngầm chồng lên rồi lỗi → lưới món trống, không có thông báo gì.
   - KB3: lần tải đầu lỗi, lượt ngầm cũng lỗi → lỗi lần đầu không được báo. D8 khoá đúng hành vi này nên nó xanh (nghi ngờ lần 1 chưa xử lý).
   - Phép tự lành: nhịp sau thử lại. Không đụng tiền, kho hay giỏ.
   - Cách gọn: thêm `luotDaGhi`. Ghi khi `luot > luotDaGhi` (rồi đặt `luotDaGhi = luot`); báo lỗi khi `!ngam && luot > luotDaGhi`. Lượt cũ về muộn sau lượt mới đã ghi vẫn bị bỏ (D6 giữ nguyên). Cần thêm ca KB1/KB2/KB3 và đột biến tương ứng.
   Khuôn: K5 (luồng hợp lệ) và K3 (ca D8 khoá hành vi, không có ca đối ứng).
2. viec/LAM-MOI-1/trang_thai.md:17,25,26,29,32,35,36,70 — Số liệu và tên cũ sau vòng sửa 1: còn ghi "32/32 BẮT", "đối chứng 34 đạt", "gốc 3 đạt · 22 hỏng", dist `index-B_oSbd_j.js`, `napDanhSach`, `BV-bm-bo-luot`; thực tế 36 đột biến, 37 ca, dist `index-N6z9mX0-.js`. Chỉ ke_hoach.md và bang_chung_do.txt được cập nhật. Khuôn: K1.

NGHI NGỜ:
- lamMoiKhiQuayLai.js:15 — cờ tải hết hạn so với `Date.now()`: đồng hồ chỉnh lùi (NTP) trong lúc có lượt treo sẽ khoá cho tới khi đồng hồ đuổi kịp. Cực hiếm.
- Hạn 2 nhịp (120 s) dài so với A5 "chuyển app rồi quay lại là thấy ngay" nếu lượt trước khi đưa nền đã treo 60–119 s. Chấp nhận được.
- Không có khoảng nghỉ tối thiểu: `focus` dồn dập thì mỗi lần tải xong lại gọi `/products?with_stock`. Chỉ tăng tải nhẹ.
- BanKhongKiemKho.jsx:19,45–46 — lượt đọc `doc` bay lúc chủ quán xác nhận bật công tắc có thể về sau và ghi đè `setBat(!bat)` bằng giá trị cũ. Có từ BAN-THU-1; tự sửa ở nhịp sau.
- A1(b) "MỘT bộ hẹn giờ": màn Bán hàng thực có 2 nhịp 60 000 ms (BanHangMoi.jsx:122 và dải ở :427); ke_hoach.md đã ghi nhận.
- Phép W (W1–W9) vẫn là dò chuỗi vì màn không dựng được (đã ghi ở CHƯA KIỂM).

NGHIỆM THU: 4/5 mục có bằng chứng (A1–A4) · mục thiếu: A5 (thử tay chủ quán). Phần "A4: cong.js chay ĐẠT" và đoạn 1–3 thao tác thử tay trong trang_thai.md là mục máy chính ghi sau bước soát này, không tính là lỗi mã.
- A1a: H1, H2, B1–B3. A1b: H3, H3b, W4. A1c: W6 (dò chuỗi); gọi chồng: H4, H8, H9. A2: D1–D5, D6, D9, W2, W5. A3: W3 (dò chuỗi). A4: bài đỏ trên gốc, SỐ CA 37 khớp.

CÁC MỤC ĐÃ KIỂM (agent tự chạy): `node cong_cu/thu_LAMMOI1.js` 37 đạt · 0 hỏng; `dot_bien.py` đối chứng XANH, 36 đột biến BẮT 36 · SỐNG 0 · HỎNG 0 · LẠC 0; hai lỗi lần 1 đã vá đúng (lamMoiKhiQuayLai.js:15,18; D6/D9, H8/H9); K4 grep client/src sạch; không đụng server/; dist khớp src (cmp byte-for-byte index-N6z9mX0-.js); `kiem_tra_truoc_khi_giao.js` PASS 187 · FAIL 0 · CẢNH BÁO 1; hook 25 dòng + taoBoNap 20 dòng, không thừa.

CHƯA SOÁT ĐƯỢC: `--day-du` đầy đủ; `cong.js chay`; màn BanHangMoi vẽ thật và hành vi thật trên điện thoại.

BÀI HỌC:
- KHOÁ: ca "lượt cũ hợp lệ + lượt mới hơn lỗi ngầm → lượt cũ phải được ghi" và "lần tải đầu còn bay + nhịp ngầm lỗi → vẫn báo lỗi lần đầu" cho taoBoNap, cùng đột biến đưa lượt về so theo `moiNhat` thay cho `luotDaGhi`.
- NGUYÊN TẮC (K5): chốt "chỉ lượt mới nhất ghi" phải so với lượt đã GHI THÀNH CÔNG, không so với lượt đã BẮT ĐẦU; ca "phải bỏ" (D6, D8) cần ca đối ứng "bỏ rồi mà lượt mới lỗi thì không được mất dữ liệu".
- K1: sau mỗi vòng sửa, cập nhật cả trang_thai.md (số ca, đột biến, tên dist, tên hàm) cùng lúc với ke_hoach.md; dùng `grep` các số cũ.
```
Vòng sửa 2 (luật LUAT_XAY_APP 6.5: lỗi nhẹ, không tiền / bảo mật / Phạm vi): sửa lỗi 1 bằng `daGhi` + dọn số liệu lỗi 2; các nghi ngờ ghi ở Phát hiện.

## Soát độc lập — lần 3 (chép NGUYÊN VĂN báo cáo của agent soát, commit 90633363)
```
KHÔNG ĐẠT (lần soát 3) — chỉ còn 1 lỗi NHẸ ở BÀI THỬ (K3). Mã của `taoBoNap` đúng. Không đụng tiền, bảo mật hay `server/`. Hai lỗi lần 1 và lỗi lần 2 đều đã vá đúng.

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_LAMMOI1.js (nhóm D) + viec/LAM-MOI-1/dot_bien.py — Không ca nào khoá nhánh "lượt mới trùng nội dung đã hiện thì `daGhi` vẫn tăng" (client/src/utils/lamMoiKhiQuayLai.js:38–41). Đột biến dựng tay: dời `daGhi = luot;` xuống sau `if (moi === khoa) return;` (chỉ tăng khi nội dung đổi) → `thu_LAMMOI1.js` vẫn 40 đạt · 0 hỏng, thoát 0, tức SỐNG (xanh oan). 39 đột biến có sẵn không có cái nào bắt nhánh này; `VS-quen-dat-da-ghi` xoá hẳn `daGhi` nên chỉ bắt vế khác (D6).
   - Mã hiện tại đúng. Chạy bản thật: lượt A hiện → lượt X chậm → lượt A nhanh (trùng) → X về muộn → X bị bỏ, đúng.
   - Nếu ai dời dòng đó, danh sách cũ X sẽ ghi đè danh sách mới A mà không báo gì.
   - Khuôn K3, NHẸ.
   - Cách gọn: thêm ca (lượt 1 chậm có nội dung X, lượt 2 nhanh trùng nội dung đang hiện → `datDs` không gọi thêm và X bị bỏ) + đột biến `VS-da-ghi-chi-khi-doi`.

NGHI NGỜ (nhẹ, không phải lỗi mới; phần lớn đã ghi ở Phát hiện):
- BanHangMoi.jsx:106 (`baoLoi`) — lần tải đầu lỗi rồi nhịp sau tải được: lưới có món nhưng dòng đỏ "Không thể tải danh sách sản phẩm…" còn đó cho tới khi bấm "Đóng" (`setLoi` không bị xoá khi `datDs` chạy; BanHangMoi.jsx:603). Trước đây không có lần thử lại nên không lộ. Chỉ giao diện, không lộ tiền hay kho. Chưa ghi ở Phát hiện.
- BanKhongKiemKho.jsx:39–45 — `window.confirm` đóng lại có thể bắn `focus` → `doc` đọc `/settings` song song với `api.put`; nếu GET về sau PUT thì thẻ hiện nhầm trạng thái tới nhịp sau. Là mục (d) đã ghi; chỉ ảnh hưởng hiển thị.
- Gốc chạy ra 32 ca, bản vá 40 ca (gốc 2 đạt · 30 hỏng, khớp bang_chung_do.txt). Số ca khác nhau vì nhiều ca chỉ chạy khi có file hook; chỉ lưu ý nếu cổng A12 so SỐ CA gốc với head.

ĐÃ KIỂM — SẠCH: K3 (`thu_LAMMOI1.js` 40 đạt · 0 hỏng; `dot_bien.py` 39 đột biến, chạy lại 5 cái đều BẮT đúng ca; dựng thêm 5 đột biến ngoài bộ: m1 SỐNG (lỗi 1), m2 BẮT bởi 9 ca, m3 BẮT D6, m4 tương đương trong thực tế, m5 BẮT D6) · K5 (12 kịch bản chạy module thật đều đúng) · K4 (grep client/src sạch; không còn CHU_KY_FLASH_MS / NHIP_DOC_MS; hai nhịp 60 000 ms ở màn Bán hàng đã ghi ở Phát hiện) · K1 (39 đột biến, 40 ca, gốc 2 đạt · 30 hỏng · 32 ca, dist `index-Yhm0IIEG.js` khớp) · Đường tiền (`git diff f95a506^ HEAD -- server` rỗng; mọi file đổi trong Phạm vi; không đụng phần vẽ thẻ) · P1 (build lại `cmp` từng byte với client/dist) · Đơn giản (hook 15 dòng + taoBoNap 16 dòng, không thừa).

NGHIỆM THU: 4/5 mục có bằng chứng · mục thiếu: A5 (thử tay chủ quán).
- A1: a H1/H2/B1–B3; b H3/H3b/W4; c W6 (dò chuỗi); chống gọi chồng H4/H8/H9. A2: D1–D12, W2, W5 — chỉ ca "daGhi tăng khi trùng nội dung" chưa khoá (lỗi 1). A3: W3 + `napSanPham` chỉ gọi `setSp` qua `datDs`. A4: bài đỏ trên gốc, SỐ CA 40, đột biến từng vế (trừ lỗ ở lỗi 1); phần `cong.js chay` ĐẠT + 1–3 thao tác thử tay là mục máy chính ghi SAU bước soát. A5: thử tay chủ quán, chưa làm.

CHƯA SOÁT ĐƯỢC: `npm test` đầy đủ (quá 120 giây, dựa vào trang_thai.md 187/0); `--day-du`, `cong.js chay` (theo yêu cầu không chạy); màn BanHangMoi vẽ thật và hành vi thật khi điện thoại đưa nền; viec/BAN-THU-1/dot_bien.py.

BÀI HỌC:
- KHOÁ: ca "lượt chậm có nội dung khác + lượt nhanh trùng nội dung đang hiện → lượt chậm về sau bị bỏ" cho `taoBoNap`, kèm đột biến `VS-da-ghi-chi-khi-doi`.
- NGUYÊN TẮC (K3): với mỗi biến trạng thái dùng làm chốt bỏ lượt (`daGhi`), liệt kê MỌI nhánh trả sớm đứng trước/sau câu gán (đổi nội dung / trùng nội dung / bỏ) và dựng đột biến "dời câu gán qua nhánh" cho từng nhánh; đột biến chỉ "xoá câu gán" không phủ được vị trí của câu gán.
```
Hết 3 vòng soát; lần soát cuối chỉ còn lỗi NHẸ (bài thử thiếu ca, mã đúng; không tiền / điểm / ví / bảo mật / ngoài Phạm vi / file Cấm) → theo LUAT_XAY_APP mục 6.5: vòng sửa 4 ngay, chỉ đúng lỗi 1 (ca D13 + đột biến VS-da-ghi-chi-khi-doi), không gọi agent soát nữa.

## Kết quả cổng và kiểm cuối (HEAD 668b66af, cây sạch)
- `node tu_chay/cong.js chay . f95a506^ HEAD viec/LAM-MOI-1`:
  ```
  · CẢNH BÁO A16: `cong_cu/thu_LAMMOI1.js` chạy trên gốc in 33 ca ≠ 41 ca ở head — bài dừng sớm trên gốc thì bỏ qua; …
  ✓ CỔNG CHẠY ĐẠT
  ```
  (Cảnh báo A16 giải thích: trên gốc chưa có file hook nên nhiều ca H/D/B không chạy — bài đỏ đúng ý, không phải bài hỏng; `bang_chung_do.txt` đã ghi cả hai số.)
- `npm test`: PASS 187 · FAIL 0 · CẢNH BÁO 1 (sau vòng sửa 2; vòng sửa 4 chỉ đổi bài thử + `dot_bien.py`). `npm test -- --day-du` ở HEAD cuối: PASS 191 · FAIL 0 · CẢNH BÁO 1.
- `dot_bien.py`: 40/40 BẮT · SỐNG 0 · LẠC 0 · HỎNG 0 (đối chứng 41 đạt).
- Soát bảo mật: phiếu ghi `không` → bỏ qua bước 8b.

## Thử tay cho chủ quán (A5) — 3 thao tác trên điện thoại
1. Mở màn Bán hàng ở điện thoại, để nguyên. Trên máy khác vào Kho › Thiết lập › Cài đặt kho, bấm Bật "Bán không kiểm kho" → trong ≤ 1 phút (hoặc ngay khi bạn chuyển sang app khác rồi quay lại điện thoại), dải vàng hiện và món hết hàng sáng lên, không cần tải lại trang.
2. Trên máy khác bấm Tắt công tắc → quay lại điện thoại (hoặc đợi ≤ 1 phút): dải vàng mất, món hết hàng mờ lại. Giỏ, khách, ô tìm, món đang chọn vẫn nguyên.
3. Bỏ một món vừa hết hàng vào giỏ trước khi tắt công tắc, rồi tắt: món vẫn nằm trong giỏ (không tự xoá); khi bấm thu, máy chủ báo đúng món hết — đây là chủ ý.

## Báo cáo 7 mục (CLAUDE.md §7)
```
VIỆC:        LAM-MOI-1 — Màn Bán hàng tự làm mới món còn / hết (không phải bấm tải lại)
ĐÃ SỬA:      client/src/utils/lamMoiKhiQuayLai.js (file mới) :10 useLamMoiKhiQuayLai (visibilitychange + focus + MỘT nhịp 60 000 ms, tab ẩn không gọi, đang tải bỏ lượt có hạn 2 nhịp, dọn khi rời màn), :32 taoBoNap (so nội dung, lỗi ngầm không báo, lượt cũ về muộn bỏ khi lượt mới hơn đã GHI)
             client/src/pages/BanHang/BanHangMoi.jsx:28,104–107 bộ nạp món, :121–122 một nhịp cho món + Flash (bỏ CHU_KY_FLASH_MS + setInterval riêng), :316 đơn xong làm mới ngầm
             client/src/pages/CaiDat/BanKhongKiemKho.jsx:6,19,28 dải vàng dùng cùng hook (bỏ NHIP_DOC_MS + setInterval riêng)
             kiem_tra_truoc_khi_giao.js:919 đăng ký bài thử; client/dist (build lại: index-Yhm0IIEG.js)
BÀI THỬ:     cong_cu/thu_LAMMOI1.js — trên gốc f95a506 → ĐỎ 2 đạt · 31 hỏng (33 ca); sau khi vá → XANH 41 đạt · 0 hỏng. 40 đột biến VS-/BV- đều BẮT (viec/LAM-MOI-1/dot_bien.py). Ba lần soát tìm 4 lỗi (khoá lùi, cờ tải không hạn, bỏ lượt hợp lệ khi lượt mới lỗi, thiếu ca "lượt trùng") — mỗi lỗi có ca đỏ + đột biến đưa NGUYÊN lỗi cũ trở lại (bang_chung_do.txt mục 2–4). npm test 187/0, --day-du 191/0, cong.js chay ĐẠT.
ĐÃ RÀ K4:    grep "setInterval|visibilitychange|napSanPham|useCongTac|DaiBanKhongKiem|with_stock|CHU_KY_FLASH_MS|NHIP_DOC_MS" trong client/src → chỉ BanHangMoi + BanKhongKiemKho dùng hook mới; with_stock còn ở Settings.jsx là màn khác (không phải lưới bán); setInterval còn lại (Layout, DonApp…) là việc khác ngoài Phạm vi; không còn CHU_KY_FLASH_MS / NHIP_DOC_MS. Màn Kho có 2 chỗ dùng dải (đọc /settings 2 lần khi quay lại tab) — đã ghi Phát hiện.
CHƯA KIỂM:   (1) Màn BanHangMoi vẽ thật: bộ kiểm không dựng được (quá nhiều phụ thuộc) → phần nối dây ở màn (W1–W9) kiểm bằng dò đúng khối + 40 đột biến; A3 "giỏ không tự xoá" chỉ khoá bằng W3 + việc napSanPham chỉ gọi setSp, không có ca hành vi. (2) Hành vi thật trên điện thoại khi đưa nền / tab ẩn — chỉ chủ quán thử tay (A5, ba thao tác ở trên). (3) Dòng đỏ "Không thể tải danh sách sản phẩm…" từ lần tải đầu lỗi không tự mất khi nhịp sau tải được (phải bấm Đóng) — ghi Phát hiện, chưa sửa (chỉ giao diện). (4) Nghi ngờ nhẹ ghi ở Phát hiện: đồng hồ lùi (NTP) khi có lượt treo, hạn 2 nhịp, focus dồn dập, lượt đọc công tắc cũ ghi đè khi bật công tắc. (5) viec/BAN-THU-1/dot_bien.py dò chuỗi cũ trong BanKhongKiemKho.jsx sẽ HỎNG nếu chạy lại (ngoài Phạm vi). (6) Soát lần 3 vẫn KHÔNG ĐẠT (lỗi nhẹ ở bài thử) → đã sửa ở vòng sửa 4 theo LUAT_XAY_APP 6.5, KHÔNG có lần soát thứ 4 — chat soát thay xem lại.
GIT:         668b66af LAM-MOI-1: vòng sửa 4 — ca D13 … / 5ae05798 LAM-MOI-1: trạng thái — báo cáo soát lần 3
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 3 đề xuất · BỎ 2 — chi tiết ở ## Bài học bên dưới
```

SOÁT LẦN CUỐI: chat soát thay

## Bài học (bước 11)
Sự cố của việc này: (a) bài thử treo → Node thoát 0 không dòng tổng, `dot_bien.py` ghi SỐNG oan; (b) soát lần 1: khoá lùi + cờ tải không hạn; (c) soát lần 2: bỏ lượt hợp lệ khi lượt mới lỗi + số liệu hồ sơ lệch; (d) soát lần 3: ca thiếu khoá nhánh "lượt trùng nội dung"; (e) người gác chặn lệnh gộp `;` / `&&` / chuyển hướng `>` nhiều lần (B-PHANTICH, SED-I, B-DICHCHU, B-BIMAT-CHU) — đổi sang lệnh đơn, Edit/Write, script nháp; (f) kho nông làm 3 bài đỏ vì thiếu lịch sử git.

**KHOÁ** (đã làm — file trong Phạm vi):
1. Bài thử không bao giờ "thoát 0 không dòng tổng": `thu_LAMMOI1.js` tự báo hỏng (thoát 3) nếu chạy không tới cuối; `dot_bien.py` coi "thoát 0 không dòng tổng" là LẠC, không SỐNG. (ca đỏ: `BV-bo-chan-goi-chong` làm bài treo.)
2. Hạn của cờ chống chồng khoá bằng cặp ca "ngay trước / ngay sau ngưỡng" H8 + đột biến VS-het-han-qua-ngan / VS-het-han-qua-dai; lượt treo cũ không mở khoá lượt mới: H9 + VS-luot-cu-mo-khoa-luot-moi.
3. Bộ nạp danh sách khoá bằng 13 ca D + đột biến đưa NGUYÊN từng lỗi cũ trở lại (VS-ghi-khoa-luot-bo, VS-bo-theo-luot-bat-dau, VS-loi-theo-luot-bat-dau, VS-da-ghi-chi-khi-doi).
4. Giá trị mặc định là hành vi: D5 gọi KHÔNG đối số (lần tải đầu phải báo lỗi) + VS-ngam-mac-dinh-true.

**NGUYÊN TẮC** (ngoài Phạm vi — đề xuất, chat soát duyệt, gom vào `HOC-<n>`; KHÔNG tự sửa `KHUON_LOI.md`):
1. K5: chốt "chỉ lượt mới nhất ghi" phải so với lượt đã GHI THÀNH CÔNG (`daGhi`), không với lượt đã BẮT ĐẦU; lượt bị bỏ chỉ vì có lượt mới hơn thì lượt mới hơn đó phải thật sự đã ghi, và nhánh "trùng nội dung" cũng tính là đã ghi. Ví dụ thật: soát lần 2 (KB1–KB3), lần 3 (D13).
2. K5/K3: chốt chống chồng kiểu cờ "đang tải" phải có hạn thời gian hoặc lời gọi phải có `han` (utils/api.js `request` không hạn mặc định → điện thoại đưa nền có thể treo mãi); ca thử cặp "ngay trước / ngay sau ngưỡng" + ca lượt treo cũ về muộn.
3. K3: với mỗi biến trạng thái làm chốt bỏ lượt, liệt kê MỌI nhánh trả sớm trước/sau câu gán và dựng đột biến "dời câu gán qua nhánh" cho từng nhánh — đột biến "xoá câu gán" không phủ được vị trí câu gán; bài thử async không `await` kết quả của nhịp / sự kiện mà bài đang cố làm treo.

**BỎ** (một lần): (1) kho nông 3 bài đỏ do thiếu lịch sử git → `git fetch --unshallow` (hook mở phiên đã lo, môi trường). (2) Lệnh bị người gác chặn do cú pháp (gộp `;`, `>`, `sed -i`, `$S`) → môi trường, không phải lỗi mã.

**Dọn:** không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` mới có phép kiểm làm thay. Lời dặn "sau mỗi vòng sửa cập nhật lại MỌI số trong báo cáo" (KHUON_LOI K1, bổ sung 11.11) vẫn bị phạm ở vòng sửa 1 (soát lần 2 lỗi 2) — đề xuất KHOÁ ngoài Phạm vi: một phép kiểm dò số `N đạt` / số đột biến trong `trang_thai.md` so với `dot_bien.py --liet-ke` và dòng `SỐ CA` (file: tu_chay/cong.js hoặc kiem_tra_truoc_khi_giao.js, ca đỏ: trang_thai.md ghi 32 trong khi dot_bien.py liệt kê 36).

HEAD ĐÃ KIỂM: 668b66af

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: b3582709
