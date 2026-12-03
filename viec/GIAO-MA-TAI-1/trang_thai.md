# GIAO-MA-TAI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/GIAO-MA-TAI-1`; cây sạch.
- HEAD `29a5dc4` · FETCH_HEAD `29a5dc4` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  29a5dc4 PHIEU: GIAO-MA-TAI-1 — Ahamove bao dung loi: khoa sai, bao phi thieu so, loi may chu quan (Opus, cho duyet ke hoach) — chu quan duyet mau 03.12 14:40 — chat ban 45
  883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2
  e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2
  ```

## Tiến độ
- Bước 2 (đọc) xong. Bước 3: `ke_hoach.md` đã viết, agent phụ soát 4 câu → đã sửa: báo phí thiếu số dùng mã riêng `AHAMOVE_THIEU_SO` để đường gọi
  xe giữ chữ cũ (bản nháp đụng Cấm); thêm ca K9 hợp đồng, H5, G1/G2; ghi cách xoá token giữa các ca; thêm Phát hiện khoá gợi ý / 403 / goiXe.
  **DỪNG — chờ duyệt kế hoạch** (phiếu dặn).
- Kho nông (shallow) làm 3 bài của `npm test` đỏ vì thiếu lịch sử (`fatal: bad revision`) → đã `git fetch --unshallow` (chỉ tải lịch sử, không đổi file). Chạy lại `npm test` trên gốc: `PASS 160 · FAIL 0 · CẢNH BÁO 1`.

- Phiên tiếp (`tiep`): HEAD = FETCH_HEAD = `b15aa6bc` (commit `PHIEU: … chat duyet thay theo DUYET-MAU-0312` — duyệt câu 1 đề xuất 1, câu 2 a+b, THÊM A7).
  `git log --oneline -3`: `b15aa6bc PHIEU: GIAO-MA-TAI-1 — chat duyet thay …` · `9cc909da GIAO-MA-TAI-1: ghi ket qua npm test tren goc (xanh)` ·
  `5d617bc9 GIAO-MA-TAI-1: ke hoach + trang thai — cho duyet …`.
- Bước 3 bổ sung A7 (`ke_hoach.md` mục 8). Bước 4: `cong_cu/thu_GIAOMATAI1.js` đỏ trên gốc 11 đạt · 21 hỏng (`bang_chung_do.txt`); sửa K8 (đỏ oan
  vì ca H5 để token rỗng — thêm lượt làm ấm). Bước 5: vá xong → 46 đạt · 0 hỏng. Bước 6: `npm test -- --day-du` PASS 164 · FAIL 0 · CẢNH BÁO 1;
  thu_GIAO1 137 · GIAO2 30 · GIAO3 47 · GIAO4 24 · GIAOLOI1 35 · GIAOTOADO1 38 · HOPDONG_KH 124 — tất cả 0 hỏng.

## Đột biến (`python3 viec/GIAO-MA-TAI-1/dot_bien.py`) — ĐỐI CHỨNG XANH 46 · 0; TỔNG 28 · BẮT 28 · SỐNG 0 · HỎNG 0 · LẠC 0
(lần chạy đầu BV-km-am HỎNG vì neo chuỗi sai — sửa neo `d69782a1`, chạy riêng: BẮT)

| Chỗ vá | Đột biến |
|---|---|
| ahamove.js `goi` — token 200 rỗng | BV-token-rong |
| ahamove.js `goi` — lấy token bị 4xx → khoá sai (5xx giữ bận) | BV-token-tu-choi · VS-token-moi-4xx |
| ahamove.js `goi` — 401 lần hai | BV-401-lan-hai · VS-401-lan-dau |
| ahamove.js `khoaSai` — log | BV-log-khoa |
| giaoHang.js `loiAhamove` / `chuAhamove` / chữ khoá sai | BV-loiAhamove-khoa · BV-chu-the-khoa · VS-doi-chu-khoa |
| HOP_DONG_API_KH.md `ma_loi` | BV-hop-dong |
| ahamove.js `baoPhi` thiếu số → AHAMOVE_THIEU_SO; taoBaoPhi → chữ bận; gọi xe giữ chữ cũ | BV-thieu-so · BV-thieu-so-ban · VS-thieu-so-ly-do |
| giaoHang.js `taoBaoPhi` km âm | BV-km-am · VS-km-0 |
| giaoHang.js `taoBaoPhi` chỉ lỗi AHAMOVE_* mang tên Ahamove | BV-laLoiAha · VS-laLoiAha-tat-ca |
| routes ghi lỗi (quầy / App) + cửa /canh-bao | BV-ghi-quay · BV-ghi-app · BV-cua-canh-bao |
| giaoHang.js `docCanhBao` 15 phút / đếm khách / không đếm CHUA_CAI | BV-het-han · VS-nguong-le · VS-nguong-14 · VS-dem-chua-cai · VS-khach-dem-lan |
| ThanhLoiAhamove.jsx vẽ + màu; Layout gắn | BV-ve-null · VS-mau-do · BV-layout-gan |

## Câu hỏi
1. **Phí Ahamove báo ÂM** — phiếu A2 ghi "thiếu km hoặc phí (null / không phải số / âm) → `AHAMOVE_LOI` chữ bận". Nhưng GIAO-4 (chủ quán 19.11,
   `QUYET_DINH_CHU_QUAN.md:390`) đã chốt phí 0 / âm → `AHAMOVE_PHI_0` "Ahamove báo phí 0đ — bấm Tính phí lại", và bài `cong_cu/thu_GIAO4.js:114`
   đang khoá ca `total_price -5000` → `AHAMOVE_PHI_0`. Hai luật đá nhau ở đúng ca phí âm.
   **Đề xuất của mình:** phí âm GIỮ `AHAMOVE_PHI_0` như GIAO-4 (không đổi bài GIAO-4); A2 áp cho: thiếu km / thiếu phí / không phải số / **km âm**
   (km âm hôm nay còn lọt qua và được LƯU báo phí — `giaoHang.js:158`). Bạn chỉ cần trả "đồng ý đề xuất 1" hoặc "phí âm cũng ra chữ bận".
2. **Xác nhận hai điểm nằm sát mép Nghiệm thu** (mình nghĩ đều thuộc ý A1/A2, nhưng xin chốt cho chắc):
   - (a) Ngoài "token 200 rỗng" và "401 lần hai", mình tính thêm ca **lấy token bị Ahamove từ chối 4xx** (khoá / SĐT sai — ca hay gặp nhất) là
     `AHAMOVE_KHOA_SAI`. Lấy token gặp Ahamove bận (5xx / 429 / 408) vẫn là chữ bận như cũ.
   - (b) Khi KHOÁ SAI mà quầy đang gọi xe / huỷ chuyến: thẻ gọi xe hiện chữ khoá sai (thay "Ahamove từ chối gọi xe — thử lại"), và "Huỷ chuyến" báo
     khoá sai (thay "Ahamove không cho huỷ — có thể tài xế đã lấy hàng", vốn sai nguyên nhân). Cách gọi xe / huỷ (giành quyền, trả thẻ về chờ gọi)
     KHÔNG đổi; mọi ca KHÔNG phải khoá sai giữ nguyên chữ cũ (báo phí "ma" lúc gọi xe vẫn "từ chối gọi xe" — sau soát kế hoạch mình đã tách cho khỏi đổi).
   **Đề xuất của mình:** đồng ý cả (a) và (b). Trả "đồng ý đề xuất 2" là đủ.

## Phát hiện
- (A4 — CHƯA KIỂM) Máy không đo được Render có nhận yêu cầu đi thẳng (bỏ Cloudflare) không: người gác chặn `curl` ra ngoài localhost (`[CURL-HOST]`).
  Code đã lấy IP một chỗ (`server/index.js:60–61` → `ipKhach`), trần báo phí App dùng `req.ip` (`server/routes/kh/giao.js:22–23`). Chủ quán đã ghi ở
  DANG-NHAP-2 (`viec/DANG-NHAP-2/phieu.md:75`) "Render đặt Cloudflare trước MỌI dịch vụ (kể cả *.onrender.com)". Muốn tự thử (2 bước, trên điện thoại):
  mở `https://<tên-dịch-vụ>.onrender.com/cdn-cgi/trace` — trang hiện các dòng `fl=`, `colo=` là đã có Cloudflare đứng trước (không giả IP được);
  báo lỗi 404 / trang khác là KHÔNG có → báo chat để mở việc.
- Lỗ thật hơn của trần lượt (ngoài Phạm vi): `server/utils/maKhach.js:84` — bộ đếm chạm 10.000 khoá thì `boDem.clear()` xoá SẠCH, kể cả khoá theo
  khách → ai làm đầy được bộ đếm (nhiều IP) là xoá luôn trần theo khách. Đề xuất việc sau: khi đầy chỉ xoá khoá đã hết cửa sổ, hoặc giữ khoá khách.
- Cùng khuôn A1, không sửa (ngoài Nghiệm thu): khoá GỢI Ý địa chỉ sai (`ahamove.js:132` gọi thẳng `goiTho`) vẫn ra "không nhận địa chỉ"; token bị
  Ahamove trả 403 (không phải 401) không được xoá (`ahamove.js:60`) → lỗi kéo dài tới lúc khởi động lại; `goiXe` (`giaoHang.js:308–315`) nuốt lỗi
  huỷ / đọc chuyến cũ → khoá sai hiện "Không đọc được chuyến cũ ở Ahamove".
- (soát vòng 1, cho chat hỏi chủ quán) Chữ khoá sai chủ quán chốt bảo "kiểm Cài đặt › Giao hàng", nhưng khoá Ahamove CHỈ nằm ở biến môi trường Render
  (`ahamove.js:2`; màn Cài đặt › Giao hàng chỉ hiện trạng thái — `client/src/pages/CaiDat/GiaoHang.jsx:69` ghi rõ khoá đặt ở Render). Máy giữ đúng chữ phiếu.
- (soát vòng 1) Thanh hiện "· 0 khách" khi chỉ quầy Tính phí lỗi (đúng chữ phiếu "M khách"); chữ trắng trên nền `--vang` cùng kiểu dải đơn App
  (`DonAppNoi.jsx:142`) — tương phản thấp trên điện thoại, chủ quán xem khi thử tay.
- (soát vòng 1) A3: lỗi định dạng dữ liệu Ahamove không bọc thành mã `AHAMOVE_*` (vd `TypeError` khi đọc gợi ý lạ) nay ra 500 `LOI_MAY_CHU` thay vì
  "không nhận địa chỉ" — hiếm, chấp nhận.
- (soát vòng 1, có từ trước) Token Ahamove dùng chung giữa các yêu cầu song song: `token = null` (khi 401, nay cả khi khoá sai) có thể xoá token yêu cầu
  khác vừa lấy → yêu cầu đó lấy lại một lần nữa. Không sai kết quả, chỉ tốn một lần gọi.
- Lỗi trong lần tự tìm lại xe ở nền (GET danh sách khi tài xế huỷ) không qua cửa trả lời → không vào cảnh báo A7.
- Cùng khuôn A3 (bắt MỌI lỗi bằng `loiAhamove`), KHÔNG sửa vì ngoài Nghiệm thu / đụng gọi xe (Cấm): `datDiemLay` (`giaoHang.js:122–128`, lỗi ghi
  Cài đặt hiện thành lỗi Ahamove) và `taoChuyenMoi` (`giaoHang.js:383–391` — lỗi CSDL sau khi đã tạo chuyến cũng trả thẻ về "chờ gọi" kèm chữ Ahamove).

## Soát độc lập — vòng 1 (agent /ra-soat, nguyên văn)
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- server/routes/giao-hang.js:34–37 — K3: hai cửa gọi xe / huỷ chuyến ghi lỗi vào cảnh báo nhưng không ca nào kiểm qua cửa thật (X-goi-xe-khong-ghi,
  X-huy-khong-ghi SỐNG); K6/K7 không đọc /canh-bao; W0a chỉ phủ báo phí.
- server/routes/giao-hang.js:35,37 + server/routes/kh/giao.js:25 — K3: "M khách" qua cửa thật không được khoá (X-khach-quay-null, X-khach-app-null SỐNG);
  W1 gọi thẳng gh.ghiLoiAhamove, khác kế hoạch mục 8.
- server/utils/giaoHang.js:178,189 (CANH_BAO_TOI_DA = 50 + shift) — K3 luật 11.11: không ca chạm trần (X-bo-tran-50 SỐNG); quá 50 lỗi thì thanh báo
  "50 lần"; lần khoá sai có thể bị đẩy ra → đỏ thành vàng. Gọn: "50+" + cờ khoá sai riêng + ca.
- cong_cu/thu_GIAOMATAI1.js:370 (W9) — K3 xanh oan / K2: /pathname === '\/'/ khớp cả Layout.jsx:162; xoá vế '/' ở Layout.jsx:129 vẫn xanh
  (X-bo-trang-ban-hang SỐNG). Sửa: neo nguyên biểu thức coThanhAha.
- cong_cu/thu_GIAOMATAI1.js:167 (K3) — tên "lấy token đúng 1 lần" mà kiểm 1–2; thực tế 2 vì K2b để token rỗng; nên làm ấm như K8.
- HOP_DONG_API_KH.md nhật ký v27 — K1: ghi AHAMOVE_KHOA_SAI có ở GET /giao/dia-chi, nhưng goiY → goiDiaChi → goiTho (ahamove.js:142) không qua goi()
  → không bao giờ ra mã đó. Bỏ "và GET /giao/dia-chi".
- ke_hoach.md mục 8 — K1: tả VeThanhLoi({ canhBao, mo, doiMo }) + hỏi 30 s trong ThanhLoiAhamove.jsx; code thật: export default ThanhLoiAhamove({ canhBao,
  moBanDau }) chỉ vẽ, hỏi máy chủ ở Layout.jsx:128–138; trang_thai không ghi đổi.
NGHI NGỜ: chữ khoá sai bảo "kiểm Cài đặt › Giao hàng" nhưng khoá chỉ ở biến môi trường → Phát hiện cho chat; "· 0 khách" khi chỉ quầy Tính phí lỗi;
  chữ trắng trên --vang tương phản thấp; A3: lỗi định dạng Ahamove (TypeError) nay thành 500 LOI_MAY_CHU — hiếm, chưa ghi hồ sơ; kh/giao.js:7–9 chú thích
  đầu file chưa nhắc ghi cảnh báo.
NGHIỆM THU: 6/7 mục có bằng chứng · mục thiếu: A7 (ghi lỗi gọi xe/huỷ chuyến, M khách qua cửa thật, trần 50 không ca; W9 xanh oan; chưa có 1–3 thao tác thử tay)
CHƯA SOÁT ĐƯỢC: chưa chạy npm test / --day-du / thu_GIAO* / cả 28 đột biến (chạy 4 + đối chứng + 7 đột biến riêng); điện thoại thật; A4 Render;
  token dùng chung khi hai yêu cầu song song (khoaSai gán token = null có thể xoá token yêu cầu khác vừa lấy — khuôn có từ trước).
BÀI HỌC: KHOÁ — ghi phụ gắn ở cửa trả lời phải có ca qua TỪNG cửa thật + đột biến "bỏ đối số ở cửa X"; KHOÁ — dò tĩnh JSX neo nguyên biểu thức + đột biến
  xoá một vế; NGUYÊN TẮC — trần "tối đa N" mới (kể cả bộ nhớ) phải có ca chạm trần; NGUYÊN TẮC — nhật ký hợp đồng chỉ liệt kê cửa đã lần đường tới goi().
```

## Vòng sửa 1 (sau soát vòng 1)
- Lỗi 1–2 (cửa thật gọi xe / huỷ chuyến / số khách): thêm ca W0b (gọi xe khoá sai + Huỷ chuyến khoá sai qua cửa thật, mỗi đơn mới +1 khách), W0a kiểm
  thêm số khách (quầy Tính phí không gắn khách, App +1). Đột biến BV-ghi-goi-xe, BV-ghi-huy, VS-khach-quay-null, VS-khach-huy-null, VS-khach-app-null.
- Lỗi 3 (trần 50): đổi sang trần 500 + cờ khoá sai giữ riêng + `qua_tran` (quầy "500+") + danh sách 20 lần mới nhất (`giaoHang.js` A7). Ca W11 (đúng 500 /
  lần 501 — lần MỚI nhất đứng đầu, khoá sai bị đẩy ra vẫn đỏ), W8e ("500+"). Đột biến BV-tran, VS-tran-50, VS-tran-bo-moi, VS-khoa-trong-mang, BV-qua-tran-ui.
- Lỗi 4 (W9 xanh oan): neo nguyên biểu thức `coThanhAha` + chỗ gắn + `if (!coThanhAha)`. Đột biến VS-layout-bo-ban-hang.
- Lỗi 5 (K3 tên ca): làm ấm token trước K3, so BẰNG 1 lần lấy token.
- Lỗi 6 (hợp đồng v27): bỏ "và GET /giao/dia-chi" — ghi rõ gợi ý dùng khoá riêng, không ra mã này.
- Lỗi 7 (ke_hoach mục 8 lệch code): sửa mô tả + ghi rõ đã đổi cách làm.
- Nghi ngờ "chú thích kh/giao.js" — thêm một dòng ở đầu file.
- Bài thử: 49 đạt · 0 hỏng; chạy lại trên bản sao gốc b15aa6bc: 11 đạt · 21 hỏng (`bang_chung_do.txt`, SỐ CA 49). Đột biến: ĐỐI CHỨNG XANH 49 · 0;
  TỔNG 39 · BẮT 39 · SỐNG 0 · HỎNG 0 · LẠC 0.

## Thử tay (chủ quán, trên điện thoại — giao diện A7)
1. Mở màn Bán hàng khi Ahamove đang bình thường → KHÔNG có thanh nào mới.
2. Khi quầy gặp lỗi Ahamove (vd Tính phí ra "Máy chủ Ahamove đang bận…"), trong ≤ 30 giây màn Bán hàng / Giao hàng hiện thanh vàng "Ahamove lỗi 1 lần · 0 khách
   trong 15 phút qua — Ahamove bận"; bấm vào thanh → hiện giờ · nơi · loại; bấm lần nữa → đóng.
3. 15 phút không có lỗi mới → thanh tự mất (tải lại trang hoặc chờ ≤ 30 giây).

## Soát độc lập — vòng 2 (agent /ra-soat, nguyên văn rút gọn dòng)
```
KHÔNG ĐẠT — tất cả lỗi NHẸ (không tiền/điểm/ví/bảo mật/ngoài Phạm vi). 7 lỗi vòng 1 đã sửa thật, lỗi 7 (ke_hoach mục 8) mới một phần.
Chạy lại: thu_GIAOMATAI1 49·0; dot_bien đủ bộ ĐỐI CHỨNG XANH 49·0, TỔNG 39 · BẮT 39; thu_HOPDONG_KH 124·0; thu_GIAOLOI1 35·0.
Đột biến riêng (chép ra thư mục tạm): 9 cái — 7 SỐNG, 1 BẮT, 1 LẠC.
LỖI TÌM ĐƯỢC:
- server/routes/giao-hang.js:28 ('goi_y'), :29 ('diem_lay'), server/routes/kh/giao.js:46 (traLoi … 'goi_y') — K3: chưa ca qua cửa thật (X-goiy-quay,
  X-diemlay, X-kh-diachi SỐNG); gốc: bài thử xoá AHAMOVE_DIA_CHI_URL (thu_GIAOMATAI1.js:37) nên đường gợi ý không gọi Ahamove. NHẸ.
- cong_cu/thu_GIAOMATAI1.js:368 (W9) + ThanhLoiAhamove.jsx:17 — K3 luật 11.11 khoá nhánh vẽ: X-poll-bo (bỏ setInterval Layout.jsx:135) và X-click-bo
  (bỏ onClick) SỐNG. NHẸ.
- server/utils/ahamove.js:63 (`|| !j.token.trim()`) — K3: X-token-trim SỐNG, chưa ca token toàn khoảng trắng / không phải chuỗi. NHẸ.
- server/utils/giaoHang.js:120-130 (goiY, datDiemLay), :345-351, :586 — K4: khoá sai lúc đọc lại chuyến ở nền (:586 chỉ log) không làm thanh đỏ; "Tìm lại
  xe" khi khoá sai nuốt lỗi (:345 catch {}, :347 .catch(() => undefined)) → AHAMOVE_LOI không ly_do → thanh "Ahamove lỗi" vàng; lỗi CSDL ở datDiemLay /
  taoChuyenMoi qua loiAhamove nay đếm thành "Ahamove từ chối". Gọn: ghi cờ khoá sai ngay trong khoaSai() (ahamove.js:31). NHẸ.
- server/utils/giaoHang.js:187 (JSDoc) — K1: ghi 'd<id chuyến>' nhưng req.params.id là MÃ ĐƠN (goiXe(orderId), huyChuyenGiao(orderId) :322, :433). NHẸ.
- server/utils/ahamove.js:8 — K1: "lấy token … bị 4xx → KHOA_SAI" nhưng 429/408 ra AHAMOVE_BAN (laBan :21; :62 chỉ đổi TU_CHOI). NHẸ.
- viec/GIAO-MA-TAI-1/ke_hoach.md — K1 lỗi 7 một phần: :133 "tối đa 50"; :148-151 W1 "3 lỗi… so_lan 3", W3 "lỗi đầu + 16 phút", "VeThanhLoi… mo";
  :155 BV-ve-null (VeThanhLoi…); bảng mục 3 dòng K3 "đúng 2 lần"; :106 VS-khoa-ly-do không có trong dot_bien.py. NHẸ.
- client/src/components/ThanhLoiAhamove.jsx:18 — đồng bộ: "trong 15 phút qua" viết cứng, máy chủ giữ CANH_BAO_PHUT (giaoHang.js:177). Gọn: trả `phut`. NHẸ.
- client/src/components/Layout.jsx:134 — .catch(() => {}) rỗng (bổ sung 12–14.11 K4): /canh-bao lỗi thì thanh giữ giá trị cũ mãi. NHẸ.
NGHI NGỜ: khách App đếm hai lần (k<id> + d<mã đơn>); một khách App có thể làm ngập thanh quầy qua dia-chi (60/phút, mỗi 4xx một lần) — khoá sai vẫn đỏ
  nhờ moc.khoaSai; "Ahamove từ chối" (khách gõ sai) cũng đếm — đúng chữ phiếu; ahamove.js:69 401 lần hai ở MỌI cửa đều thành khoá sai — chưa đối chiếu
  Ahamove thật; X-km-am-sau LẠC vì mẫu của người soát; K3 còn lại sạch.
NGHIỆM THU: 7/7 mục có bằng chứng · mục thiếu: không (A7 còn thiếu ca cửa dia-chi quầy/App, diem-lay, nhịp 30 s, nút bấm — xem LỖI).
Đường tiền / P1 / A17 / K5 / bảo mật: ổn (dist index-Be1o4Zge.js có /giao-hang/canh-bao; 39/39 tên đột biến trong trang_thai; /canh-bao cần JWT, không lộ khách).
CHƯA SOÁT ĐƯỢC: --day-du bị ngắt 600 s (npm test khác chạy song song); chưa chạy đủ npm test, thu_GIAO1–4, GIAOTOADO1; điện thoại / Ahamove / Render thật;
  hai yêu cầu song song cùng xoá token.
BÀI HỌC: KHOÁ — ghi phụ ở cửa trả lời: một ca cho MỖI cửa có đối số ghi (grep "tra(res, .*'" và "traLoi(" đối chiếu từng dòng); KHOÁ — thanh "tự hết /
  bấm mở" khoá cả nhịp hỏi và chỗ bấm; NGUYÊN TẮC — trạng thái báo đỏ ghi ở chỗ DUY NHẤT phát hiện (khoaSai()); NGUYÊN TẮC — sửa vòng thì grep CẢ kế hoạch
  tìm mọi câu tả bản cũ.
```
