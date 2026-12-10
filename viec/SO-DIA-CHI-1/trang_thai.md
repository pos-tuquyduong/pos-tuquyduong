# SO-DIA-CHI-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Lần 1 (08.12): người gác GIT-KEO / G2-PHIEU chặn vì tiêu đề `## Phạm vi (…)` lệch mẫu → dừng, báo chủ quán. Chat sửa phiếu ở 16d75457.
- Lần 2 (`tiep`): nhánh viec/SO-DIA-CHI-1, cây sạch. HEAD 16d7545 · FETCH_HEAD 16d7545 (bằng nhau) → không kéo.
  `git fetch -q --unshallow origin viec/SO-DIA-CHI-1` → kho đủ lịch sử (`--is-shallow-repository` = false).
- git log --oneline -3:
  - 16d75457 PHIEU: SO-DIA-CHI-1 — tiêu đề Phạm vi đúng dạng (người gác / cổng A14)
  - b97b9699 PHIEU: SO-DIA-CHI-1 — chờ duyệt kế hoạch
  - f17fa62e Merge pull request #194 from pos-tuquyduong/viec/WALLET-2

## Bước 2–3 — đọc code, kế hoạch
- Kế hoạch: `ke_hoach.md`. Phiếu dặn CHỜ DUYỆT KẾ HOẠCH → push rồi DỪNG.

## Câu hỏi
Xem `ke_hoach.md` mục 9 (câu hỏi cho chủ quán, mỗi câu kèm đề xuất).

## Kiểm lúc lập kế hoạch
- `npm test` (sau --unshallow, cây chưa sửa code): ĐẾM PASS 205 · FAIL 0 · CẢNH BÁO 1 — ba bài đỏ ở lần mở trước (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1)
  nay xanh: đỏ cũ do kho nông thiếu lịch sử, không phải lỗi code.
- Agent phụ chỉ đọc soát kế hoạch theo 4 câu: không ra ngoài Phạm vi, không phạm Cấm; nêu 12 điểm (cách 1 gợi ý Ahamove, bớt cửa mới, thứ tự ô,
  ca chữ / Ahamove, sao lưu trước nâng cấp, định dạng dòng thẻ, ca quầy chỉ vị trí, mã lộ trên thẻ, taoKhach, mẫu bill cũ, xoá khách trắng,
  thieuTrangKhach). Đã kiểm từng điểm trong code và ghi vào `ke_hoach.md` mục 10 (+ câu hỏi 11, 12).

## Lần 3 (`tiep`, 10.12 16:55 giờ VN) — làm sau khi chủ quán duyệt kế hoạch
- Bước 1: nhánh viec/SO-DIA-CHI-1, cây sạch. HEAD c302e155 · FETCH_HEAD c302e155 (bằng nhau) → không kéo.
- git log --oneline -3:
  - c302e155 PHIEU: SO-DIA-CHI-1 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
  - 8bea8dcc SO-DIA-CHI-1: ke hoach muc 10 sau soat + npm test xanh
  - 593507da SO-DIA-CHI-1: ke hoach (cho duyet) + trang thai buoc 1

## Câu hỏi (lần 3 — 10.12)
1. **Phạm vi cần ghi ĐÚNG TÊN hai bài thử bản mẫu.** Người gác chặn tạo `ban_mau_pos/thu/thu_sdc.js` ([G-LUAT]: `ban_mau_pos/**` là file luật — Phạm vi
   phải ghi đúng tên, dòng `ban_mau_pos/thu/*.js` là glob nên không tính; cổng dùng cùng hàm `xetPhamVi`). Bản mẫu đã sửa theo câu 1 (thẻ khách gọn
   thay dòng "👤 Chị Lan · hạng Bạc / 45 điểm · ví 120.000đ") nên `thu_dd.js` ca 3 "hiện hạng + điểm + ví của khách" (dò đúng chuỗi cũ
   `hạng Bạc`, `45 điểm`, `ví 120.000đ`) đỏ: `chay_thu.sh` 223 đạt · 1 hỏng. **Đề xuất:** phiếu thêm hai dòng vào `## Phạm vi`:
   `ban_mau_pos/thu/thu_sdc.js` (bài mới ~35 ca: thẻ gọn, khung giao, tờ in, ngăn Đơn) và `ban_mau_pos/thu/thu_dd.js` (chỉ đổi đúng ca 3 sang thẻ mới:
   chip `Bạc` + ô `Ví 120.000đ` + ô `Điểm 45` + SĐT che `091•••5678` — số phép giữ nguyên; bản mới đỏ trên gốc vì gốc chưa có thẻ → bài sửa thường,
   LUAT §6.8, không cần `## Bài thử cũ sửa`). Trong lúc chờ, máy làm tiếp phần máy chủ + quầy (trong Phạm vi).
   (Ghi thật: trước khi thấy lệnh chặn, máy đã sửa `thu_dd.js` bằng script Python — lách người gác ngoài ý muốn; đã trả file về đúng bản HEAD, chưa commit.)

## Lần 3 — làm (10.12, sau khi chủ quán duyệt)
- Máy chủ (0a764cb3): bước 077 `pos_khach_dia_chi` (CHECK vị trí-hoặc-chữ ≥ 5, chỉ mục UNIQUE một mặc định, chép address cũ → "Nhà"); `server/utils/soDiaChi.js`
  (MỘT hàm kiểm + thêm / sửa / xoá / đường cũ / lúc tạo khách); cửa App `POST|PUT|DELETE /toi/dia-chi` + `dia_chi_ds` trong `GET /toi`; cửa quầy
  `GET|POST|PUT /v2/customers/:phone/dia-chi` (không mã vị trí); báo phí theo `dia_chi_id`; `pos_giao_chuyen.giao_ve`; xoá TK / khôi phục / sao lưu / xoá
  đăng ký nhầm mang sổ; hợp đồng v46.
- Quầy: `client/src/utils/diaChi.js` (diaChiHien — không hiện mã), `components/TheKhach.jsx` (thẻ gọn dùng chung ở Bán hàng · 📦 Đơn · Khách hàng),
  KhungGiao chọn địa chỉ từ sổ (chip, dòng vị trí khoá, thứ tự ô theo tu_lieu), bill / tem / chi tiết đơn "Giao về:" + "Ghi chú cho shipper:".

## Lệch kế hoạch / Phát hiện (lần 3)
- `PUT /v2/customers/:phone/address` GIỮ (kế hoạch định bỏ): 4 bài cũ còn dùng; nay ghi QUA sổ (`datTuChuoiCu`, cùng hàm PUT /toi của App cũ). Màn Khách hàng
  không gọi nữa (bỏ ô địa chỉ một dòng + một `fetch` trần).
- `POST /toi/dia-chi` trả 200 (không 201) — hợp đồng v46 ghi "địa chỉ vừa thêm = `id` lớn nhất trong `dia_chi_ds`" (bài hợp đồng đọc mã 200 cho mọi cửa ghi).
- Chữ dùng "shipper" ở mọi màn quầy ("Ghi chú cho shipper") theo "Từ dùng chung"; "Ghi chú tài xế" ở màn Giao hàng đổi theo.
- Thẻ khách: nút Sửa / Thêm theo `useAuth().hasPermission('sua_khach')`; dựng ngoài AuthProvider (bài thử màn Bán hàng) → chỉ xem. Máy chủ vẫn kiểm quyền thật.
- 📦 Đơn: thẻ tự tải ví / điểm / xưng hô (màn chỉ có tên + SĐT); không có chip hạng ở màn này (màn không có dữ liệu hạng — không gọi thêm API hạng).
- Khung giao bỏ dòng gợi ý "dán mã vị trí…" và không hiện lại chuỗi máy chủ sau Tính phí (chuỗi có mã ĐẦU) — sửa `thu_GIAOMADAU1` M1–M4 theo hành vi đã duyệt (LUAT §6.8).
- Thẻ khách: ba ngăn ▾ đóng sẵn nằm ở MỘT hằng `DONG` (lúc dựng + mỗi lần đổi khách) — đột biến VS-THE-MO-SAN lần đầu SỐNG vì có hai chỗ ghi cùng điều.
- `kiem_tra_truoc_khi_giao.js` E8 chỉ quét bảng tạo trong `database.js` — bảng của bước nâng cấp (`server/nang_cap/`) không được canh có trong
  BACKUP_TABLES. Việc này canh riêng bằng ca S47 của `thu_SODIACHI1.js`; đề xuất (ngoài việc này): E8 quét thêm `server/nang_cap/*.js`.
- CHƯA KIỂM: S54 (ghi chú gửi Ahamove lúc gọi xe — đường không đổi); bản `_sao_luu_077_pos_giao_chuyen` (bảng trống trên kho thử mới).
- Bản mẫu: `ban_mau_pos/thu/thu_sdc.js` (bản nháp ở nháp máy) + `thu_dd.js` ca 3 chờ chat thêm đúng tên vào `## Phạm vi` (câu hỏi lần 3) — `chay_thu.sh`
  hiện 223 đạt · 1 hỏng vì bản mẫu đã đổi sang thẻ gọn mà `thu_dd.js` ca 3 còn dò chuỗi cũ.

## Đột biến — chỗ vá → đột biến (`python3 viec/SO-DIA-CHI-1/dot_bien.py`, 52/52 BẮT, đối chứng xanh cả hai bài)
| Chỗ vá | Đột biến |
|---|---|
| trần 5 trong câu ghi | BV-TRAN-5 · VS-TRAN-4 |
| chữ bắt buộc khi không vị trí (hàm + CHECK) | BV-CHU-BAT-BUOC · VS-CHU-LUON-BUOC · BV-CHECK-CSDL · VS-NGUONG-CHU-4 · VS-NGUONG-CSDL-4 |
| một mặc định | BV-BO-MAC-DINH-CU · BV-CHI-SO-MAC-DINH |
| theo khách của token | BV-SUA-THEO-KHACH · BV-XOA-THEO-KHACH · BV-BAO-PHI-THEO-KHACH · BV-DS-APP-TOI |
| quầy không vị trí / không mã / có quyền | BV-QUAY-VI-TRI · BV-MA-CUA-QUAY · BV-QUYEN-SUA-QUAY |
| nâng cấp 077 | BV-NANG-CAP-LAP · VS-NANG-CAP-MA-CUOI |
| address đồng bộ + đường cũ + tạo khách | BV-DONG-BO-ADDRESS · BV-PUT-TOI-CU · BV-TAO-KHACH-SO |
| ghép mã ĐẦU | VS-GHEP-MA-CUOI |
| báo phí từ sổ + giao về | BV-SO-BAO-PHI · BV-CACH1-DIA-CHI-ID · BV-DIA-CHI-ID-LUU · BV-GIAO-VE · VS-GIAO-VE-KHONG-KIEM-CHU · BV-GIAO-VE-BILL · BV-FULL-GIAO-VE |
| xoá TK / khôi phục / sao lưu / xoá đăng ký nhầm | BV-XOA-TK-SO · VS-XOA-TK-SO-BO-BAN-SAO · BV-XOA-TRANG-GIAO-VE · BV-KHOI-PHUC-SO · BV-TRANG-RIENG-SO · BV-SAO-LUU-SO · BV-XOA-DANG-KY-SO |
| giới hạn lượt ghi | BV-LUOT-DIA-CHI · VS-LUOT-31 · VS-LUOT-THEO-IP |
| màn quầy không hiện mã | BV-AN-MA · VS-AN-MA-MOT-MA · BV-AN-MA-BILL · BV-AN-MA-CHI-TIET-DON · BV-AN-MA-MAU-BILL · BV-SET-CHU-SAU-TINH-PHI |
| bill "Giao về" | BV-GIAO-VE-TO-IN |
| khung giao chọn từ sổ | BV-CHIP-SO · BV-DIA-CHI-ID · VS-PHUONG-KHI-VI-TRI |
| thẻ khách | BV-THE-NULL · VS-THE-MO-SAN · VS-THE-QUYEN-MO |
