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

## Đột biến (`python3 viec/GIAO-MA-TAI-1/dot_bien.py`) — lần cuối (vòng sửa 4, 08f9cc83): ĐỐI CHỨNG XANH 59 · 0; TỔNG 58 · BẮT 58 · SỐNG 0 · HỎNG 0 · LẠC 0
(vòng sửa 2, a246af72: ĐỐI CHỨNG 55 · 0; TỔNG 51 · BẮT 51)
(lần đầu: ĐỐI CHỨNG 46 · 0, TỔNG 28 · BẮT 28; vòng sửa 1: 49 · 0, TỔNG 39 · BẮT 39)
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
| (vòng 1) routes gọi xe / huỷ chuyến ghi + gắn mã đơn; App gắn khách | BV-ghi-goi-xe · BV-ghi-huy · VS-khach-quay-null · VS-khach-huy-null · VS-khach-app-null |
| (vòng 1) trần 500, cờ khoá sai riêng, quá trần "500+"; Layout cả màn Bán hàng | BV-tran · VS-tran-50 · VS-tran-bo-moi · VS-khoa-trong-mang · BV-qua-tran-ui · VS-layout-bo-ban-hang |
| (vòng 2) routes gợi ý quầy / điểm lấy / gợi ý App ghi | BV-ghi-goiy-quay · BV-ghi-diem-lay · BV-ghi-goiy-app |
| (vòng 2) ahamove.js token toàn khoảng trắng / không phải chuỗi | BV-token-trim · VS-token-khong-kiem-kieu |
| (vòng 2) giaoHang.js danhSach: khoá sai lúc đọc lại ở nền → thanh | BV-ghi-doc-lai |
| (vòng 2) docCanhBao trả `phut`; thanh dùng `phut`, nơi "Đọc lại chuyến" | BV-tra-phut · VS-phut-viet-cung · BV-noi-doc-lai |
| (vòng 2) Layout hỏi lại 30 s, hỏi lỗi → bỏ thanh; nút bấm mở danh sách | BV-nhip-hoi · VS-catch-rong · BV-nut-bam |
| (vòng 4) Layout đọc trường `r.canh_bao`, hỏi ngay khi mở màn | VS-doc-sai-truong · BV-hoi-ngay |
| (vòng 4) mất mạng lúc lấy token giữ chữ bận | VS-token-mat-mang-khoa |
| (vòng 4) ghiKhoaSaiNen ở phí huỷ / tin báo; ở nền chỉ khoá sai; nơi báo phí App | BV-ghi-phi-huy · BV-ghi-tin-bao · VS-nen-dem-moi-loi · VS-noi-app-sai |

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
- Cùng khuôn A1, không sửa (ngoài Nghiệm thu): khoá GỢI Ý địa chỉ sai (`ahamove.js:143` gọi thẳng `goiTho` — số dòng ở HEAD vòng sửa 4) vẫn ra "không nhận địa chỉ"; token bị
  Ahamove trả 403 (không phải 401) không được xoá (`ahamove.js:70–71`) → lỗi kéo dài tới lúc khởi động lại; `goiXe` (`giaoHang.js:345–351`) nuốt lỗi
  huỷ / đọc chuyến cũ → khoá sai hiện "Không đọc được chuyến cũ ở Ahamove".
- (soát vòng 1, cho chat hỏi chủ quán) Chữ khoá sai chủ quán chốt bảo "kiểm Cài đặt › Giao hàng", nhưng khoá Ahamove CHỈ nằm ở biến môi trường Render
  (`ahamove.js:2`; màn Cài đặt › Giao hàng chỉ hiện trạng thái — `client/src/pages/CaiDat/GiaoHang.jsx:69` ghi rõ khoá đặt ở Render). Máy giữ đúng chữ phiếu.
- (soát vòng 1) Thanh hiện "· 0 khách" khi chỉ quầy Tính phí lỗi (đúng chữ phiếu "M khách"); chữ trắng trên nền `--vang` cùng kiểu dải đơn App
  (`DonAppNoi.jsx:142`) — tương phản thấp trên điện thoại, chủ quán xem khi thử tay.
- (soát vòng 1) A3: lỗi định dạng dữ liệu Ahamove không bọc thành mã `AHAMOVE_*` (vd `TypeError` khi đọc gợi ý lạ) nay ra 500 `LOI_MAY_CHU` thay vì
  "không nhận địa chỉ" — hiếm, chấp nhận.
- (soát vòng 1, có từ trước) Token Ahamove dùng chung giữa các yêu cầu song song: `token = null` (khi 401, nay cả khi khoá sai) có thể xoá token yêu cầu
  khác vừa lấy → yêu cầu đó lấy lại một lần nữa. Không sai kết quả, chỉ tốn một lần gọi.
- Lỗi ở ba đường đọc nền (danh sách, phí huỷ, tin báo — `ghiKhoaSaiNen`, vòng sửa 2 + 4): chỉ đếm KHOÁ SAI (để thanh đỏ); bận / mất mạng ở nền vẫn chỉ log.
- (soát vòng 2, K4 — không sửa: luồng gọi xe là Cấm) "Tìm lại xe" khi khoá sai nuốt lỗi huỷ / đọc chuyến cũ (`giaoHang.js` goiXe `catch {}` +
  `.catch(() => undefined)`) → trả `AHAMOVE_LOI` không `ly_do` → thanh ghi "Ahamove lỗi" (vàng, nếu chưa có khoá sai nào khác trong 15 phút).
- (soát vòng 2) Lỗi CSDL trong `goiY` / `datDiemLay` / `taoChuyenMoi` đi qua `loiAhamove` → nay còn được đếm thành "Ahamove từ chối" ở thanh. Hiếm; cùng
  khuôn Phát hiện A3 ở trên — việc sau.
- (soát vòng 2, nghi ngờ) Một khách App gõ địa chỉ liên tục (trần 60 lần / phút) có thể làm số lần trên thanh tăng nhanh; khoá sai vẫn đỏ nhờ cờ riêng.
  Đơn App gọi xe đếm thêm một "khách" `d<mã đơn>` bên cạnh `k<id khách>` — số khách có thể hơn thật một.
- Cùng khuôn A3 (bắt MỌI lỗi bằng `loiAhamove`), KHÔNG sửa vì ngoài Nghiệm thu / đụng gọi xe (Cấm): `datDiemLay` (`giaoHang.js:123–131`, lỗi ghi
  Cài đặt hiện thành lỗi Ahamove) và `taoChuyenMoi` (`giaoHang.js:423–432` — lỗi CSDL sau khi đã tạo chuyến cũng trả thẻ về "chờ gọi" kèm chữ Ahamove).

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

## Vòng sửa 2 (sau soát vòng 2 — mọi lỗi nhẹ)
- Cửa thật gợi ý địa chỉ (quầy + App) và điểm lấy: Ahamove giả thêm cửa gợi ý (`/dia/...`), bật tạm khoá gợi ý trong ca W0c — mỗi lần +1, đúng nơi,
  chỉ App +1 khách. Đột biến BV-ghi-goiy-quay, BV-ghi-diem-lay, BV-ghi-goiy-app.
- Nhịp hỏi + nút bấm: W9c neo `setInterval(xem, NHIP_CANH_BAO_AHA_MS)`, `clearInterval`, `NHIP… = 30000`, `onClick={() => setMo(!mo)}`. Đột biến BV-nhip-hoi,
  BV-nut-bam. (Giới hạn: khoá tĩnh — không chạy đồng hồ / bấm thật; thử tay bước 2–3.)
- Token toàn khoảng trắng / là số: ca K2c, K2d. Đột biến BV-token-trim, VS-token-khong-kiem-kieu.
- K4 khoá sai ở nền: `danhSach` ghi khoá sai lúc đọc lại chuyến vào thanh (nơi `doc_lai`, "Đọc lại chuyến") — ca W0d. Đột biến BV-ghi-doc-lai,
  BV-noi-doc-lai. "Tìm lại xe" nuốt lỗi + lỗi CSDL đếm thành từ chối → Phát hiện (luồng gọi xe Cấm đổi).
- JSDoc `'d<mã đơn>'` (cửa nhận MÃ ĐƠN); chú thích `ahamove.js` "4xx trừ 408 / 429"; bài thử dùng `c.order_id` ở URL gọi xe / huỷ chuyến.
- `ke_hoach.md`: sửa "tối đa 50", W1/W3/W8 tả bản cũ, `VeThanhLoi`, "đúng 2 lần", bỏ `VS-khoa-ly-do` (không có trong dot_bien.py).
- Số phút: `docCanhBao` trả `phut` (CANH_BAO_PHUT), thanh dùng `phut` — ca W1 (`phut 15`), W8f (`phut 7` → "7 phút"), W10 (dist không còn "trong 15 phút
  qua"). Đột biến BV-tra-phut, VS-phut-viet-cung.
- `Layout.jsx` hỏi lỗi → `setCanhBaoAha(null)` (không giữ số cũ mãi). Đột biến VS-catch-rong.
- Bài thử 55 đạt · 0 hỏng; trên bản sao gốc b15aa6bc 11 đạt · 24 hỏng (`bang_chung_do.txt`, SỐ CA 55). Đột biến ĐỐI CHỨNG XANH 55 · 0; TỔNG 51 · BẮT 51.
- Sự cố: sửa bài thử (có cụm bí mật) bằng `python3` heredoc thay vì Edit — sai luật skill (người gác không chặn); các lần sau dùng Edit. W0d đỏ lần đầu vì
  gọi xe vừa ghi `doc_luc` (nút Tải lại bỏ qua chuyến đọc trong 5 s) — ca cho `doc_luc = NULL` trước khi đọc.
- `npm test -- --day-du` sau vòng sửa 2 (HEAD fc62b4b2): mã thoát 0, "✓ Qua hết" (lệnh chỉ giữ 3 dòng cuối — dòng ĐẾM không chụp được; lần trước PASS 164 · FAIL 0 · CẢNH BÁO 1).

## Soát độc lập — vòng 3 (agent /ra-soat, nguyên văn rút gọn dòng)
```
KHÔNG ĐẠT — mọi lỗi NHẸ (không tiền/điểm/ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm) → LUAT §6.5: đầu vào vòng sửa 4.
Vòng sửa 2 đã sửa thật 9/9 lỗi vòng 2; chạy riêng 8 đột biến vòng 2: đối chứng 55·0, BẮT 8/8. HEAD fb202d1d: thu_GIAOMATAI1 55·0, HOPDONG_KH 124·0,
GIAOLOI1 35·0, GIAO4 24·0; cong.js tinh chỉ ✗ A19, A20. 7 đột biến riêng của người soát: 6 SỐNG, 1 BẮT.
LỖI TÌM ĐƯỢC:
- client/src/components/Layout.jsx:135 — K3: đọc trường `r.canh_bao` không ca nào khoá (đổi `r.canhBao` → thanh không bao giờ hiện, bài xanh). Neo thêm
  `setCanhBaoAha(r.canh_bao ?? null)` + đột biến. NHẸ
- server/utils/ahamove.js:63 — K3/K5: chú thích "bận / mất mạng lúc lấy token: giữ mã cũ" — vế mất mạng không ca (`e.code !== 'AHAMOVE_BAN' ? khoaSai` SỐNG). NHẸ
- server/utils/giaoHang.js:309 (docLaiPhiHuy), :530 (nhanTinBao) — K4: khoá sai ở hai đường đọc nền này chỉ log, không làm thanh đỏ; vòng 2 gợi ý ghi ở
  khoaSai() (ahamove.js:32). NHẸ
- server/routes/kh/giao.js:58 — K3: nơi 'bao_phi' ở cửa báo phí App không khoá ('bao_phi'→'goi_y' SỐNG; W0a không kiểm nơi). NHẸ
- server/utils/giaoHang.js:589 — K3: "ở nền chỉ đếm khoá sai" không ca khoá (`if (true) ghiLoiAhamove` SỐNG). NHẸ
- client/src/components/Layout.jsx:137 — K3: lần hỏi ngay khi mở màn (`xem();`) không khoá (xoá → chậm tới 30 s, SỐNG). NHẸ
- viec/GIAO-MA-TAI-1/ke_hoach.md:37 — K1/K4: "Đọc chuyến nền (danhSach, tin báo, phí huỷ) chỉ log lỗi → giữ nguyên" sai từ vòng sửa 2. NHẸ
- viec/GIAO-MA-TAI-1/trang_thai.md:79–80, :92–93 (Phát hiện) — K1: số dòng theo gốc, lệch HEAD (ahamove.js:132→:142, :60→:68–70; giaoHang.js:308–315→
  :345–348, :122–128→:123–131, :383–391→:420–429). NHẸ
NGHI NGỜ: bỏ `token = null` trong khoaSai SỐNG (gần tương đương); 401 lần hai ở mọi cửa → khoá sai, chưa đối chiếu Ahamove thật; km âm + phí âm ra chữ bận
  thay PHI_0 (hiếm); chữ trắng trên --vang tương phản ~2:1 (đã ghi); một khách App làm số lần tăng nhanh (đã ghi).
NGHIỆM THU: 7/7 có bằng chứng (A1 K1–K8,H5,K9 · A2 M1–M6,M2a,G1,G2 · A3 D1,D2 · A4 CHƯA KIỂM có lý do · A5 bang_chung 11·24, SỐ CA 55, 51 đột biến ·
  A6 CHƯA KIỂM · A7 W0a–W0d, W1–W11, W8a–f) — A7 còn lỗ khoá kể trên.
ĐƯỜNG TIỀN ổn · P1 ổn (dist index-odKl3Q4D.js có canh_bao??null, "trong ${r} phút qua") · ĐƠN GIẢN: giaoHang.js ~680 dòng > ~500 — khối A7 nên tách file sau
  khai trương (Phạm vi không cho file mới).
CHƯA SOÁT ĐƯỢC: --day-du chưa có kết quả lúc nộp; chưa chạy lại đủ 51 đột biến; điện thoại / Ahamove / Render thật; hai yêu cầu song song cùng xoá token.
BÀI HỌC: KHOÁ — neo cả chỗ ĐỌC TRƯỜNG của câu trả (đột biến "đọc sai tên trường"); KHOÁ — mỗi vế của chú thích "giữ mã cũ khi X / Y" một ca;
  NGUYÊN TẮC (K4) — trạng thái báo đỏ ghi ở chỗ DUY NHẤT phát hiện (khoaSai()); NGUYÊN TẮC (K1) — sau mỗi vòng sửa grep cả ke_hoach lẫn Phát hiện tìm câu
  tả hành vi cũ và số dòng file đang sửa.
```

## Vòng sửa 4 (LUAT §6.5 — soát vòng 3 chỉ còn lỗi NHẸ; chat soát thay, không gọi agent soát nữa)
- Layout đọc trường `r.canh_bao` + lần hỏi ngay `xem();`: W9c neo cả hai. Đột biến VS-doc-sai-truong, BV-hoi-ngay.
- Mất mạng lúc lấy token: ca H6 (Ahamove giả cắt kết nối) → chữ bận, `ly_do mat_mang`, không khoá sai. Đột biến VS-token-mat-mang-khoa.
- K4 đọc nền: hàm chung `ghiKhoaSaiNen` (giaoHang.js A7) gọi ở cả ba đường — danhSach, docLaiPhiHuy, nhanTinBao. Ca W0f (phí huỷ), W0g (tin báo) đỏ trước
  vá (57 · 2), xanh sau. Không ghi trong `khoaSai()` của ahamove.js như người soát gợi ý: ahamove.js không biết nơi / khách, và cửa trả lời đã ghi
  khoá sai → ghi ở `khoaSai()` sẽ đếm hai lần mỗi lỗi ở cửa (và ahamove.js phải gọi ngược giaoHang.js). Đột biến BV-ghi-phi-huy, BV-ghi-tin-bao.
- "Ở nền chỉ khoá sai": ca W0e (Ahamove bận lúc đọc lại → không đếm). Đột biến VS-nen-dem-moi-loi.
- Nơi báo phí App: W0a kiểm `ds[0].nguon === 'bao_phi'` cho quầy + App. Đột biến VS-noi-app-sai.
- ke_hoach.md:37 (đọc nền) sửa theo code; số dòng trong Phát hiện theo HEAD; ke_hoach ghi rõ số dòng mục 1–3 là của gốc.
- Nghi ngờ vòng 3 không sửa (không phải lỗi): bỏ `token = null` trong khoaSai gần tương đương; km âm + phí âm → chữ bận (hiếm).
- Bài thử 59 đạt · 0 hỏng; gốc b15aa6bc 12 đạt · 24 hỏng (SỐ CA 59). Đột biến ĐỐI CHỨNG XANH 59 · 0; TỔNG 58 · BẮT 58.
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
(/soat-bao-mat — subagent độc lập, chỉ đọc, trên `git diff 29a5dc41^ HEAD` ở HEAD d179243d. Số lỗ hổng trước lọc: 0 · sau lọc: 0 — không cần bước 3.)

Không tìm thấy lỗ hổng (không có mục HIGH / MEDIUM nào với độ tin cậy ≥ 0.7). Đã đọc toàn bộ diff phần code `server/` + `client/src/`, không sửa file.

Đã soát:
- **Cửa mới `GET /api/pos/giao-hang/canh-bao`** (`server/routes/giao-hang.js:32`): có `authenticate` (JWT quầy — `../middleware/auth`, dòng 8); router mount tại `server/index.js:147`; là GET nên không va các cửa `POST /:id/...`. Dữ liệu trả từ `docCanhBao` (`server/utils/giaoHang.js`) chỉ gồm số đếm, `phut`, `khoa_sai`, nhãn loại lỗi và `ds` `{luc, nguon, loai}` — mã khách (`k<id>`) / mã đơn (`d<id>`) chỉ dùng đếm `so_khach`, KHÔNG trả ra; không tên / SĐT / địa chỉ / khoá / token. Mọi nhân viên đã đăng nhập đều xem được — thông tin vận hành, không nhạy cảm.
- **Lộ khoá / token**: `khoaSai` (`server/utils/ahamove.js`) chỉ log `[GIAO] khoa_sai buoc=<tên bước>` — không SĐT / API key / token; còn xoá token đang giữ. Câu trả `AHAMOVE_KHOA_SAI` là `{error, code}` với lời cố định. Cửa App (`server/routes/kh/giao.js` `traLoi`) vẫn trả `kq.loi.body` = `{error, code}`. Lời "Khoá Ahamove của quán đang sai…" hiện cho khách App là thông tin trạng thái, không lộ bí mật.
- **Phân quyền App KH**: khoá ghi lỗi lấy từ `req.khach.id` (token khách), không từ tham số / thân yêu cầu; không đọc được gì của khách khác qua đường này.
- **Lỗi CSDL → 500** (`taoBaoPhi` ném tiếp lỗi không phải `AHAMOVE_*`): đi qua `boc` → `loiGhi` (quầy) / `loiMayChu` (App) — đường lỗi chung có sẵn, không lộ chi tiết nội bộ.
- **Tiền**: thêm chặn `km < 0` và "thiếu số → bận" chỉ làm chặt hơn; phí vẫn do máy chủ lấy từ Ahamove, không tin số máy khách gửi.
- **XSS quầy**: `ThanhLoiAhamove.jsx` và `Layout.jsx` dựng bằng JSX thường, không `dangerouslySetInnerHTML`; `api.js` chỉ thêm một lời gọi qua lớp chung, không `fetch` trần.
- **Webhook Ahamove**: phần kiểm khoá không đổi; chỉ thêm `ghiKhoaSaiNen` trong `nhanTinBao` — chỉ ghi bộ nhớ.
- **Điểm nhỏ, không báo thành lỗ hổng**: khách App gây lỗi Ahamove nhiều lần có thể làm thanh vàng ở quầy hiện (cảnh báo giả) — thuộc loại trừ DoS / giới hạn số lần, và cửa App đã có trần lượt `giuLuot` theo khách + IP. Khách không làm thanh đỏ được (khoá sai phụ thuộc câu trả Ahamove).

Không soát: nội dung bundle `client/dist`, tài liệu `.md`, bài thử `cong_cu/thu_GIAOMATAI1.js`, hồ sơ `viec/` (đúng loại trừ).

SOÁT BẢO MẬT: ĐẠT

## Báo cáo 7 mục
```
VIỆC:        GIAO-MA-TAI-1 — Ahamove báo đúng lỗi (khoá sai, báo phí "ma", lỗi máy chủ quán) + A7 thanh cảnh báo gộp 15 phút ở quầy
ĐÃ SỬA:      server/utils/ahamove.js `khoaSai` + `goi` — lấy mã đăng nhập Ahamove trả 200 rỗng / không phải chuỗi / toàn khoảng trắng, bị 4xx (trừ 408/429),
               401 lần hai → AHAMOVE_KHOA_SAI + log `[GIAO] khoa_sai buoc=…`; `baoPhi` thiếu / không số → AHAMOVE_THIEU_SO
             server/utils/giaoHang.js `CHU_AHAMOVE.KHOA_SAI`, `chuAhamove`, `loiAhamove` (502 AHAMOVE_KHOA_SAI); `taoBaoPhi` km âm + thiếu số → chữ bận,
               lỗi không phải AHAMOVE_* ném lên (500); khối A7 `ghiLoiAhamove` / `docCanhBao` (phut, trần 500, qua_tran, cờ khoá sai riêng) /
               `ghiKhoaSaiNen` (danhSach, docLaiPhiHuy, nhanTinBao)
             server/routes/giao-hang.js `tra` ghi lỗi theo nơi (goi_y, diem_lay, bao_phi, goi_xe, huy_chuyen) + GET /canh-bao (JWT quầy)
             server/routes/kh/giao.js `traLoi` ghi lỗi gắn khách lấy từ phiên (goi_y, bao_phi)
             client/src/components/ThanhLoiAhamove.jsx (mới, chỉ vẽ) · Layout.jsx (hỏi 30 s ở / và /giao-hang) · utils/api.js `canhBao` · client/dist build
             HOP_DONG_API_KH.md v27 (AHAMOVE_KHOA_SAI 502, nhật ký)
BÀI THỬ:     cong_cu/thu_GIAOMATAI1.js — bản sao gốc b15aa6bc → ĐỎ 12 đạt · 24 hỏng (K1, K2, K2b–d, K3, K4, K5, M1–M4, M2a, D1, D2, K6, K7, K9, W0, W8,
             W9, W9b, W9c, W10); sau vá → XANH 59 đạt · 0 hỏng (SỐ CA 59). Vòng sửa 4: W0f, W0g đỏ trên HEAD chưa vá (57 · 2) → xanh.
             Đột biến dot_bien.py: ĐỐI CHỨNG XANH 59 · 0; TỔNG 58 · BẮT 58 · SỐNG 0 · HỎNG 0 · LẠC 0.
             Bài cũ chạy lại xanh (lần chạy riêng trước vòng sửa 2): thu_GIAO1 137 · GIAO2 30 · GIAO3 47 · GIAO4 24 · GIAOLOI1 35 · GIAOTOADO1 38 ·
             HOPDONG_KH 124 (0 hỏng); người soát vòng 3 chạy lại HOPDONG_KH, GIAOLOI1, GIAO4 trên fb202d1d: xanh.
ĐÃ RÀ K4:    grep "AHAMOVE_TU_CHOI" ahamove.js → 4 chỗ (chú thích sửa, goiTho giữ, lấy mã đăng nhập bọc, baoPhi đổi mã riêng); grep "tra(res, .*'"
             giao-hang.js → 5 cửa có nơi ghi — mỗi cửa một ca (W0a–W0c); grep "traLoi(" kh/giao.js → 2 chỗ, có ca; grep "aha.docChuyen" giaoHang.js →
             ba đường nền danhSach / docLaiPhiHuy / nhanTinBao gọi ghiKhoaSaiNen (W0d, W0f, W0g); đường gọi xe (goiXe "Tìm lại" nuốt lỗi, taoChuyenMoi) —
             Cấm đổi, ghi Phát hiện; datDiemLay / goiY bắt mọi lỗi bằng loiAhamove — ghi Phát hiện.
CHƯA KIỂM:   A4 — Render có nhận yêu cầu bỏ qua Cloudflare không (người gác chặn curl ra ngoài) → chủ quán tự thử /cdn-cgi/trace (Phát hiện).
             A6 / thử tay — điện thoại thật, màu thanh (chữ trắng trên vàng tương phản thấp), Ahamove thật (dạng tin khoá sai thật, 401 lần hai ở cửa
             huỷ / đọc một chuyến), Render nhiều máy (mỗi máy đếm riêng; khởi động lại mất đếm — chủ quán chấp nhận). Nhịp 30 s và nút bấm chỉ khoá TĨNH
             (không chạy đồng hồ / bấm thật). Hai yêu cầu song song cùng xoá mã đăng nhập Ahamove. "Tìm lại xe" khi khoá sai chỉ ra thanh vàng (Cấm đổi).
             Soát độc lập vòng 3 KHÔNG ĐẠT (lỗi nhẹ) → vòng sửa 4 do chat soát thay (LUAT §6.5), không có agent soát lại sau vòng 4.
GIT:         xem ## Kiểm cuối (git log --oneline -2)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 3 · BỎ 3 — chi tiết ở ## Bài học
```

## Nghiệm thu — đếm
- A1 khoá sai → 502 AHAMOVE_KHOA_SAI + chữ + log + hợp đồng: K1, K2, K2b, K2c, K2d, K3, K4, K5, K6, K7, K9; không chặn oan K8, H5, H6. ✓
- A2 báo phí thiếu / không số / km âm → AHAMOVE_LOI chữ bận, không lưu: M1–M4, M2a; phí âm giữ PHI_0 M5; km 0 qua M6; gọi xe giữ chữ cũ G1, G2. ✓
- A3 lỗi máy chủ trong taoBaoPhi → 500 không tên Ahamove: D1 (quầy), D2 (App). ✓
- A4 đo IP: CHƯA KIỂM có lý do + Phát hiện cách chủ quán tự thử (phiếu: bị chặn → CHƯA KIỂM + Phát hiện). ✓
- A5 bài thử + đột biến + cổng: bang_chung_do.txt (12 · 24 trên gốc, SỐ CA 59), 58/58 đột biến, cổng `chay` ở ## Kiểm cuối. ✓
- A6 thử tay: CHƯA KIỂM — 3 bước ở ## Thử tay (phiếu cho phép). ✓
- A7 thanh gộp 15 phút: W0–W0g (cửa thật quầy + App + nền), W1–W5c, W6–W7, W8a–W8f, W9–W9c, W10, W11. ✓
→ 7/7 mục có bằng chứng.

## Bài học
(nguồn: dòng BÀI HỌC soát vòng 1–3, sự cố người gác, đỏ bất ngờ)
- **KHOÁ** (đã làm trong việc): bài thử thành phần nhận dữ liệu qua cửa neo chỗ ĐỌC TRƯỜNG câu trả (`r.canh_bao`) + đột biến "đọc sai tên trường" (W9c,
  VS-doc-sai-truong). Lý do: vòng 3 bắt được thanh không bao giờ hiện mà bài vẫn xanh.
- **KHOÁ** (đã làm trong việc): mỗi vế của chú thích "giữ mã cũ khi X / Y" một ca (H6 mất mạng lúc lấy mã đăng nhập, VS-token-mat-mang-khoa).
- **KHOÁ** (ngoài Phạm vi — đề xuất): người gác chặn lệnh bash (python heredoc, sed) GHI vào file bài thử đã chứa cụm bí mật — hôm nay chỉ là lời dặn
  trong skill; máy vi phạm một lần ở vòng sửa 2 (`cong_cu/thu_GIAOMATAI1.js`) mà không bị chặn. File: bộ người gác `tu_chay/`; ca đỏ: `python3 - <<EOF …
  open('cong_cu/thu_X.js','w')` trên file có cụm bí mật → phải chặn.
- **NGUYÊN TẮC** (K4, đề xuất thêm KHUON_LOI.md — ngoài Phạm vi): ghi phụ ở đường song song → MỘT hàm chung cho mọi đường cùng khuôn + MỘT ca cho MỖI chỗ
  gọi (grep chỗ gọi, đối chiếu từng ca). Ví dụ thật: vòng 1 sót gọi xe / huỷ; vòng 2 sót gợi ý / điểm lấy / đọc nền; vòng 3 sót phí huỷ / tin báo.
- **NGUYÊN TẮC** (K1, đề xuất): sau MỖI vòng sửa grep cả `ke_hoach.md` lẫn Phát hiện tìm câu tả hành vi cũ + số dòng của file đang sửa (vòng 1, 2, 3
  đều bị bắt hồ sơ lệch code).
- **NGUYÊN TẮC** (K3, đề xuất): hằng hiển thị (số phút, ngưỡng) do máy chủ giữ thì máy chủ TRẢ RA, màn không viết cứng — chỉ bài đổi giá trị (W8f
  `phut 7`) mới bắt được.
- **BỎ**: kho nông làm npm test đỏ trên gốc (`--unshallow` một lần; skill đã có cách xử lý).
- **BỎ**: K8 / K3 đỏ oan vì ca trước để mã đăng nhập rỗng — riêng bài thử này (thêm lượt làm ấm).
- **BỎ**: W0d đỏ lần đầu vì gọi xe ghi `doc_luc` (nút Tải lại bỏ chuyến đọc < 5 s) — đặc thù dữ liệu thử.
- Dọn (bước 11.3): không thấy lời dặn nào trong KHUON_LOI.md / CLAUDE.md có phép máy làm thay để đề xuất xoá.
- Lệnh bị người gác chặn trong việc: curl ra ngoài (A4), sed -i, vòng for, sleep nối lệnh, `cd` giữa lệnh, git worktree, script nối với lệnh khác,
  Monitor `until`, bash heredoc có chữ bí mật (báo cáo này — chuyển sang Edit). Không lách; làm theo hướng dẫn.

## Kiểm cuối (bước 11.4, ở HEAD 3ebf6032, cây sạch)
- `npm test -- --day-du`: ĐẾM PASS 164 · FAIL 0 · CẢNH BÁO 1 — ✓ Qua hết.
- `node tu_chay/cong.js chay . 29a5dc41^ HEAD viec/GIAO-MA-TAI-1`: ✓ CỔNG CHẠY ĐẠT
- GIT: `git log --oneline -2` → `3ebf6032 GIAO-MA-TAI-1: bao cao 7 muc, nghiem thu, bai hoc` · `5eef7293 GIAO-MA-TAI-1: soat bao mat — DAT (0 lo hong)`
HEAD ĐÃ KIỂM: cbab8d07

## Chat bàn 45 soát lần cuối (04.12)
- Gộp main 4548dd81 (sau NGHI-LE-1 #141): xung đột hợp đồng + dist. Hợp đồng đánh lại v27 → **v28** (PHIEN_BAN, khối máy đọc, nhật ký, mục mã lỗi); ca K9 của thu_GIAOMATAI1 sửa theo số mới; dist dựng lại.
- Chạy lại: thu_GIAOMATAI1 59 · 0; thu_NGHILE1 159 · 0; thu_HOPDONG_KH 124 · 0.
- --day-du: PASS 164 · FAIL 1 · CẢNH BÁO 1 — FAIL duy nhất thu_NDAPI1 (lỗi môi trường máy soát, y hệt main).
- Ca K9 đổi thành PHIEN_BAN ≥ 28 (bằng cứng 28 làm đỏ khi việc sau tăng số — như E1 của NGHI-LE-1). dot_bien.py chưa chạy lại sau khi đổi ca K9.
HEAD ĐÃ KIỂM: cbab8d07
