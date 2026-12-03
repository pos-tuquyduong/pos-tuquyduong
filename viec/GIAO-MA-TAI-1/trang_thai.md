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
- Cùng khuôn A3 (bắt MỌI lỗi bằng `loiAhamove`), KHÔNG sửa vì ngoài Nghiệm thu / đụng gọi xe (Cấm): `datDiemLay` (`giaoHang.js:122–128`, lỗi ghi
  Cài đặt hiện thành lỗi Ahamove) và `taoChuyenMoi` (`giaoHang.js:383–391` — lỗi CSDL sau khi đã tạo chuyến cũng trả thẻ về "chờ gọi" kèm chữ Ahamove).
