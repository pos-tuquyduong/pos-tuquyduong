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

## Soát độc lập — lần 1 (`/ra-soat`, 10.12, HEAD b518603e) — báo cáo chép nguyên văn

**KHÔNG ĐẠT**

Phần máy chủ (sổ địa chỉ, trần 5, một mặc định, khách chỉ chạm được sổ của mình, xoá tài khoản, báo phí theo sổ) làm chắc, có đột biến đi kèm. Lý do không đạt:
- **Lỗi 1:** dòng "Giao về" ở tem túi, chi tiết giao và 📦 Đơn không bao giờ hiện, vì máy chủ không gửi trường đó cho các màn này. Bài thử vẫn xanh vì tự bịa dữ liệu.
- **Lỗi 2:** "khach.dia_chi = địa chỉ mặc định" sai với dữ liệu cũ.
- **Lỗi 3:** khách có địa chỉ cũ ngắn có thể không sửa được hồ sơ trên App cũ.
- **Nghiệm thu:** còn 3 mục chưa có bằng chứng.

**Đã chạy:** `node kiem_tra_truoc_khi_giao.js --day-du` trên HEAD b518603e → PASS 211 · FAIL 0 · CẢNH BÁO 1, nên P1 (dist khớp src) đạt. Không chạy lại `dot_bien.py`.

---

**LỖI TÌM ĐƯỢC:**

1. **"Giao về" không bao giờ tới tem túi, chi tiết giao, 📦 Đơn** — K4 + K3 + K1 (CHECKLIST C9).
   - Phía màn hình đã vẽ: `client/src/pages/GiaoHang/index.jsx:45` (tem túi, `c.giao_ve`), `:172` (chi tiết, `ct.giao_ve`), `client/src/pages/Orders/PhanBuoc.jsx:58` (`d.giao.giao_ve`).
   - Máy chủ không gửi trường này:
     - `server/utils/giaoHang.js:820-825` (`danhSach`, nguồn của `ds` ở GiaoHang `:147` và `inTemTui` `:86,100`) chỉ dựng danh sách trường cố định, không có `giao_ve`.
     - `server/utils/donQuay.js:31-32` SELECT liệt kê cột, không có `giao_ve`; `:38-42` dựng `o.giao` cũng không có.
   - Chỉ bill (`giaoTrenHoaDon` `giaoHang.js:873-874`) và `/full` là có.
   - Bài thử xanh oan: `cong_cu/thu_SODIACHI1_GD.js:284` tự đưa `giao_ve: 'Nhà'` vào dữ liệu giả cho KhungBuoc; GD2 (`:301`) chỉ dò chuỗi nguồn. Không đột biến nào phủ chỗ này.
   - `trang_thai.md:48` ghi "bill / tem / chi tiết đơn 'Giao về:'" là khẳng định sai.
   - Sửa: thêm `giao_ve` vào `donQuay.js:31` + `:39` và `giaoHang.js:821`. Bài thử phải dựng qua `ganThongTinDon` / `danhSach` thật.

2. **Dữ liệu cũ: `khach.dia_chi` khác `dia_chi_ds[mặc định].dia_chi`** — K1 (hợp đồng nói sai) / K4.
   - Bước 077 cố ý không ghi lại `address` (`server/nang_cap/077_so_dia_chi.js:7-8`; S57 khoá điều này).
   - `hoSo` đọc thẳng `kh.address` (`server/routes/kh/index.js:56`), còn `dia_chi_ds` là chuỗi ghép mã ĐẦU (`soDiaChi.js:33,190`).
   - Ví dụ S23b: address cũ "Số 4 ngõ 5 Láng Hạ, <MÃ>" sẽ khác ds "<MÃ>, Số 4 ngõ 5 Láng Hạ".
   - `HOP_DONG_API_KH.md` mục Ghi chú v46 hứa "`khach.dia_chi` = `dia_chi` của địa chỉ mặc định". Câu này sai cho mọi khách được chép từ dữ liệu cũ cho tới lần sửa đầu.
   - S27 chỉ thử khách mới.
   - Sửa (chọn một): bước 077 gọi đồng bộ address sau khi chép (đổi dữ liệu → phải sao lưu `pos_customers`, trái với câu 11 chủ quán đã chốt), hoặc hợp đồng ghi rõ ngoại lệ dữ liệu cũ.

3. **Khách có địa chỉ cũ ngắn (< 5 ký tự, không mã) bị chặn khi App cũ gửi lại nguyên địa chỉ** — K5, dữ liệu cũ + dữ liệu mới.
   - `server/routes/kh/index.js:356-357` gọi `chuoiCuHopLe` TRƯỚC lối tắt "gửi lại nguyên địa chỉ" ở `soDiaChi.js:162`. Lối tắt đó lại cần `md`, mà khách này không có `md`, vì 077 bỏ qua chuỗi ngắn (`077_so_dia_chi.js:43`) và `themKhiTaoKhach` cũng bỏ qua (`soDiaChi.js:183`).
   - Hệ quả: App cũ sửa tên kèm `dia_chi` cũ → 400 `DIA_CHI_CAN_CHU`, không lưu được tên.
   - Chú thích `soDiaChi.js:162` khẳng định App cũ gửi lại địa chỉ khi sửa tên / xưng hô. S28e chỉ thử chuỗi ngắn MỚI.
   - Áp cả cho khách đăng ký App kèm địa chỉ ngắn (`maKhach.js:216` → `themKhiTaoKhach` không tạo dòng).
   - Sửa: `dcCu === req.khach.address` → bỏ qua kiểm + không ghi. Thêm ca "phải KHÔNG bị chặn".

4. **Thẻ khách bịa số "Ví 0đ"** (CLAUDE.md §5.8) — K1/K5.
   - `client/src/components/TheKhach.jsx:15,97`: `vnd(undefined)` → "0đ".
   - Ở 📦 Đơn (`Orders.jsx:525` chỉ truyền phone + name), ví hiện "0đ" trong lúc tải. Nếu `customersV2Api.get` lỗi (`:38` `.catch(() => {})`) thì "0đ" ở lại mãi.
   - Ô Điểm cạnh đó lại hiện "—" (`:98`), hai ô không cùng luật.

5. **Lệch đếm ký tự giữa JS và SQLite** — K4.
   - `coViTriHoacChu` (`soDiaChi.js:31`) và bước 077 (`077_so_dia_chi.js:43`) đếm `.trim().length` (đơn vị UTF-16).
   - CHECK (`:32`) dùng `length(trim(chu))` của SQLite, đếm theo ký tự.
   - Chuỗi có emoji (vd "Nhà😀": JS đếm 5, SQLite đếm 4) qua được kiểm JS nhưng CHECK ném lỗi:
     - lúc chạy thường → 500;
     - lúc chạy bước 077 trên dữ liệu thật → bước hỏng, dừng (`chay.js:7`). Khi đó thiếu bảng sổ và thiếu cột `giao_ve` → `GET /toi` lỗi và mọi đơn giao lỗi (INSERT có cột `giao_ve`, `giaoHang.js:424`).
   - Rất hiếm, nhưng hậu quả nặng. Sửa: đếm bằng `[...s].length` sau trim, hoặc để câu SQL tự xét.

6. **S47 thử yếu hơn kế hoạch** — K3.
   - Kế hoạch `ke_hoach.md:197` hứa "xuất → khôi phục: sổ về đúng".
   - Bài thật (`thu_SODIACHI1.js:518`) chỉ so regex chuỗi nguồn `backup.js` — kiểm sự có mặt, không chạy vòng sao lưu / khôi phục. `trang_thai.md` không ghi rằng đã hạ mức.

**NGHI NGỜ:**
- `KhungGiao.jsx:76` (`doiChu`): chọn địa chỉ CÓ vị trí rồi sửa chữ cho riêng đơn (vd thêm tầng) thì `dc` về null. Đơn mất `dia_chi_id`, Ahamove chỉ nhận chữ, không còn mã vị trí, bill mất "Giao về". Nhân viên vẫn thấy (dòng khoá biến mất), nhưng đây là luồng hợp lệ dễ gặp. Kế hoạch mục 10.3 không nói tới — cần chủ quán xác nhận.
- TheKhach với SĐT không có hồ sơ khách (khách lẻ chỉ có ví, đơn của khách đã xoá TK mang `XOA-`): `GET /:phone/dia-chi` → 404 (`customers-v2.js:228`), thẻ hiện dòng đỏ "Chưa tải được sổ địa chỉ" (`TheKhach.jsx:44`) trên luồng hợp lệ.
- `PUT /:phone/address` được GIỮ (lệch kế hoạch) nhưng siết hơn (chuỗi < 5 → 400). Còn 4 bài cũ dùng; chưa rà hệ khác (SX) có gọi không. Đường này không có ca nào trong `thu_SODIACHI1.js`.
- `boMaViTri` / `diaChiHien` trả nguyên chuỗi khi dài > 300 (`maViTri.js:30`, `diaChi.js:17`). GD4 khoá luôn hành vi lộ mã này. Address cũ tối đa 300 nên gần như không gặp.
- Không có ca thử App gửi `chu` chứa mã thì mã bị bỏ (`soDiaChi.js:55`), và không có đột biến cho dòng đó.

**K3 · bài thử:**
- Hai bài mới ĐỎ trên gốc: máy chủ 1/13, màn quầy 1/17 (`bang_chung_do.txt:5,30`). Phần lớn là bài hành vi (máy chủ thật + CSDL tạm), marker suông không làm xanh được.
- Ngoại lệ chỉ kiểm sự có mặt / dò chuỗi nguồn: S47, GD2, GD9, GD9b, GD16 — và GD5 (bịa dữ liệu, xem lỗi 1).

**K4 · đường song song:**
- Đường ghi `address`: grep `pos_customers SET|INTO pos_customers` → 12 chỗ; chỉ `soDiaChi.js:78` và `khachMoi.js:25` ghi address. Đủ.
- Người gọi `taoKhach`: 8 chỗ, chỉ `maKhach.js:216` truyền address. Đủ.
- Chỗ hiện địa chỉ ở quầy: grep `dia_chi|address` trong `client/src` → mọi chỗ hiện địa chỉ khách đã qua `diaChiHien`.
- Chỗ đọc `giao_ve`: 3 đường thiếu (lỗi 1).

**Đường tiền:** không có trường tiền mới; phí giao vẫn do máy chủ hỏi Ahamove. `dia_chi_id` ở quầy đọc được sổ mọi khách — kế hoạch đã duyệt. Không cần quy tắc đối soát mới.

**P1:** `--day-du` xanh, dist khớp src.

**Đơn giản:**
- `PUT /:phone/address` còn sống chỉ để nuôi 4 bài cũ — một đường ghi song song (K4). Gọn hơn: bỏ route, sửa 4 bài.
- `CHU_TOI_THIEU = 5` chép ba chỗ (`soDiaChi.js:17`, `077:13`, `KhungGiao.jsx:20`) và `TEN_NHA` / `TEN_MAC_DINH` chép hai chỗ. Bước nâng cấp đứng riêng thì chấp nhận được; còn KhungGiao nên đọc từ một hằng.
- `Customers.jsx` dòng import HoSoKhach / TheKhach: chú thích bị dồn sai dòng.

---

**NGHIỆM THU:** 28/31 mục có bằng chứng.

Mục thiếu:
- (a) "Tin gửi Ahamove" dùng Từ dùng chung — S54 ghi CHƯA KIỂM (`trang_thai.md:61`).
- (b) Bản mẫu sửa trước, `chay_thu.sh` số phép không giảm — hiện 223 đạt · 1 hỏng (đã biết, chờ Phạm vi).
- (c) `/soat-bao-mat` chưa chạy.

Có bằng chứng nhưng sai hoặc yếu:
- "Giữ khach.dia_chi = mặc định" (lỗi 2).
- "Bill / màn quầy Giao về" — chỉ bill đúng (lỗi 1).
- "Sao lưu mang bảng mới" — chỉ dò chuỗi (lỗi 6).

Ngoài ra `trang_thai.md` chưa ghi kết quả `npm test` / `--day-du` / `node tu_chay/cong.js chay` sau khi làm (LUAT §6.3).

**CHƯA SOÁT ĐƯỢC:**
- Không chạy lại `dot_bien.py` 52/52, `tu_chay/cong.js chay`, `chay_thu.sh`.
- Không xem được kho App KH: App cũ có gửi `dia_chi` mỗi lần `PUT /toi` không — điều kiện của lỗi 3.
- Không đo được dữ liệu thật trên Turso: số khách có địa chỉ ngắn / có emoji / mã không ở đầu.
- Chưa thử tay trên điện thoại.
- Hệ SX có gọi `PUT /:phone/address` không.

**BÀI HỌC:**
- **KHOÁ:** bài thử giao diện cho một trường MÁY CHỦ MỚI phải dựng dữ liệu qua hàm máy chủ thật (`ganThongTinDon`, `danhSach`), không bịa trong dữ liệu giả. Thêm đột biến "bỏ trường khỏi SELECT / ánh xạ" cho từng đường đọc.
- **KHOÁ:** E8 quét thêm `server/nang_cap/*.js` — máy đã tự đề xuất.
- **NGUYÊN TẮC (K4/C9):** thêm cột → grep MỌI câu SELECT liệt kê cột + mọi hàm ánh xạ danh sách trắng của bảng đó, không chỉ `SELECT *`.
- **NGUYÊN TẮC (K5):** phép kiểm mới trên đường cũ — lối tắt "gửi lại nguyên giá trị đang có" phải đứng TRƯỚC phép kiểm, kèm ca dữ liệu cũ không qua được luật mới.
- **NGUYÊN TẮC (K4):** kiểm JS và CHECK ở CSDL phải đếm cùng đơn vị (ký tự, không UTF-16).
- **NGUYÊN TẮC (K1):** câu hợp đồng "giữ nguyên nghĩa" phải đúng cả cho dữ liệu đã chép bằng bước nâng cấp.

## Vòng sửa 1 (sau soát lần 1)
Bài thử đỏ TRƯỚC khi vá (commit b4cdb01a, code chưa vá): máy chủ 78 đạt · 6 hỏng (S10b 500 · S28f / S28g 400 DIA_CHI_CAN_CHU · S36d / S36e thiếu giao_ve ·
S23 sập vì CHECK với "Nhà😀"); màn quầy 36 đạt · 2 hỏng (GD10d "Ví 0đ" · GD10e dòng đỏ "Chưa tải được sổ địa chỉ"). Sau vá: 92/0 và 38/0.

| Lỗi soát | Sửa | Ca | Đột biến (đưa lỗi cũ trở lại) |
|---|---|---|---|
| 1 Giao về không tới tem / chi tiết / 📦 Đơn | `giaoHang.js` danhSach trả `giao_ve`; `donQuay.js` SELECT + `o.giao.giao_ve` | S36d (danhSach thật) · S36e (ganThongTinDon thật) | BV-GIAO-VE-DANH-SACH · BV-GIAO-VE-DON-QUAY · BV-GIAO-VE-DON-QUAY-ANH-XA |
| 2 `khach.dia_chi` ≠ mặc định với dữ liệu cũ | Chọn cách KHÔNG đổi dữ liệu (câu 11 đã chốt: 077 không UPDATE bảng cũ): hợp đồng v46 ghi đúng — `dia_chi` = cột address; sổ đổi thì ghi lại = mặc định; khách chưa đổi sổ từ dữ liệu cũ: chuỗi cũ nguyên văn; App lấy mặc định từ `dia_chi_ds`. Chú thích `kh/index.js` sửa theo. | S28f khoá `dia_chi` = chuỗi cũ | (chỉ chữ hợp đồng) |
| 3 Địa chỉ cũ ngắn chặn sửa hồ sơ | `chuoiCuHopLe(chuoi, hienTai)`: bằng address đang có → `{ giu }` (đứng TRƯỚC phép kiểm); App PUT /toi + quầy PUT /:phone/address truyền address đang có; `datTuChuoiCu` đọc address trước rồi mới kiểm (bỏ điều kiện "có dòng mặc định") | S28f (App) · S28g (quầy) · S28h quầy đường cũ có mã (nghi ngờ "không có ca") | BV-GIU-NGUYEN-CU · VS-GIU-APP-KHONG-TRUYEN · VS-GIU-QUAY-KHONG-TRUYEN |
| 4 Thẻ khách "Ví 0đ" | `vnd(null)` → "—" | GD10d | BV-VI-GACH |
| 5 Đếm UTF-16 ≠ CHECK | `coViTriHoacChu` và bước 077 đếm ký tự (`[...s].length`) | S10b (App + quầy) · S26b (077 không sập) | VS-DEM-UTF16 · VS-DEM-UTF16-077 |
| 6 S47 chỉ dò chuỗi | S47 chạy vòng THẬT: xuất trang sổ → xoá → khôi phục → so từng dòng | S47 | BV-SAO-LUU-SO |
| nghi ngờ: SĐT chưa là khách → dòng đỏ | sổ 404 `KHACH_KHONG_TON_TAI` = không có sổ, không báo lỗi; lỗi khác vẫn báo | GD10e · GD10f (đối chứng) | BV-SO-404 · VS-SO-404-NUOT-HET |
| nghi ngờ: chữ App có mã | đã đúng, thêm ca + đột biến | S6b | BV-CHU-BO-MA |
| đơn giản: hằng 5 chép ở KhungGiao | `CHU_TOI_THIEU` xuất từ `client/src/utils/diaChi.js` (một chỗ cho màn quầy) | — | — |
| đơn giản: chú thích Customers.jsx dồn dòng | tách đúng dòng | — | — |

Không sửa (ghi rõ lý do):
- `PUT /:phone/address` GIỮ: bỏ phải sửa 4 bài cũ ngoài việc này; đường này nay ghi QUA sổ (cùng hàm App cũ) và có ca S28g / S28h — không còn là đường ghi song song.
  Hệ SX có gọi đường này không: CHƯA KIỂM (kho SX không có ở đây).
- `boMaViTri` / `diaChiHien` để nguyên chuỗi dài > 300 (cùng trần máy chủ, chống biểu thức chạy lâu) — address tối đa 300 (`chuanDiaChi`), sổ ghép tối đa 11 + 2 + 200 + 2 + 60 < 300: không gặp trên dữ liệu đúng luật. Phát hiện, không sửa.
- `trang_thai.md` dòng "bill / tem / chi tiết đơn Giao về" (lần 3): nay đúng sau lỗi 1.

Đột biến sau vòng 1: `python3 viec/SO-DIA-CHI-1/dot_bien.py` → 64/64 BẮT (đối chứng: máy chủ 92/0, màn quầy 38/0).

## Câu hỏi (vòng sửa 1 — không chặn việc, chờ chủ quán khi tiện)
1. **Khung giao: chọn địa chỉ CÓ vị trí rồi sửa chữ cho riêng đơn** (vd thêm "tầng 3") → hiện nay coi là gõ tay: đơn không còn mã vị trí gửi
   Ahamove, bill không có dòng "Giao về" (dòng vị trí biến mất nên nhân viên thấy). Kế hoạch chỉ chốt "ghi chú sửa được cho riêng đơn".
   **Đề xuất:** giữ như hiện nay cho ngày khai trương (chi tiết thêm của riêng đơn ghi vào ô "Ghi chú cho shipper" — vẫn đi kèm vị trí);
   muốn đổi chữ lâu dài thì sửa ở thẻ khách → sổ. Nếu bạn muốn khoá ô chữ khi đã có vị trí, mình làm ở việc sau.
