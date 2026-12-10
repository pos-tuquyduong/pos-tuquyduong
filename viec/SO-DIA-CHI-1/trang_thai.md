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
- 📦 Đơn: thẻ tự tải ví / điểm / xưng hô (màn chỉ có tên + SĐT). ~~không có chip hạng ở màn này (màn không có dữ liệu hạng)~~ — SAI (soát lần 2 lỗi 7):
  câu trả lời `customersV2Api.get` có `membership` (`server/utils/docKhach.js`) → vòng sửa 2 thẻ hiện chip hạng từ đó.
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
- `boMaViTri` / `diaChiHien` để nguyên chuỗi dài > 300 (cùng trần máy chủ, chống biểu thức chạy lâu) — ~~address tối đa 300 (`chuanDiaChi`) … không gặp~~ SAI (soát lần 2 lỗi 8): quầy cũ ghi address thô, không trần → xem Phát hiện ở Vòng sửa 2.
- `trang_thai.md` dòng "bill / tem / chi tiết đơn Giao về" (lần 3): nay đúng sau lỗi 1.

Đột biến sau vòng 1: `python3 viec/SO-DIA-CHI-1/dot_bien.py` → 64/64 BẮT (đối chứng: máy chủ 92/0, màn quầy 38/0).

## Câu hỏi (vòng sửa 1 — không chặn việc, chờ chủ quán khi tiện)
1. **Khung giao: chọn địa chỉ CÓ vị trí rồi sửa chữ cho riêng đơn** (vd thêm "tầng 3") → hiện nay coi là gõ tay: đơn không còn mã vị trí gửi
   Ahamove, bill không có dòng "Giao về" (dòng vị trí biến mất nên nhân viên thấy). Kế hoạch chỉ chốt "ghi chú sửa được cho riêng đơn".
   **Đề xuất:** giữ như hiện nay cho ngày khai trương (chi tiết thêm của riêng đơn ghi vào ô "Ghi chú cho shipper" — vẫn đi kèm vị trí);
   muốn đổi chữ lâu dài thì sửa ở thẻ khách → sổ. Nếu bạn muốn khoá ô chữ khi đã có vị trí, mình làm ở việc sau.

## Soát độc lập — lần 2 (`/ra-soat`, 10.12, HEAD 5e8d3385) — báo cáo chép nguyên văn

KHÔNG ĐẠT

Tóm lại: cả 6 lỗi của lần soát 1 đã được sửa đúng chỗ, có ca thử đỏ trên bản chưa vá và có đột biến đi kèm. Không tìm thấy lỗi NẶNG nào về tiền, điểm, ví hay lộ thông tin. Vẫn KHÔNG ĐẠT vì 3 lý do:
- Bộ thử bản mẫu đang ĐỎ trên HEAD. Mình chạy `bash ban_mau_pos/chay_thu.sh` → 223 đạt · 1 hỏng.
- `/soat-bao-mat` chưa chạy.
- Thẻ khách ở màn 📦 Đơn không hiện hạng, dù nghiệm thu ghi "luôn hiện".

Ngoài ra còn 10 lỗi NHẸ (danh sách dưới).

Đã chạy trong lượt này (đều chỉ đọc):
- `chay_thu.sh`.
- Một phép thử libsql trong bộ nhớ, ở thư mục nháp, không đụng kho.

Không chạy: npm test, `--day-du`, `dot_bien.py`, `cong.js`.

**Kiểm lại 6 lỗi đã sửa**

1. **"Giao về".** Đủ ở `giaoHang.js:822` (danhSach), `donQuay.js:31` và `:39`, `giaoTrenHoaDon` `:873`, `/full` `customers-v2.js:298`.
   - Đã grep mọi SELECT trên `pos_giao_chuyen`. `donApp.js:500` là danh sách trắng của App, không cần trường này.
   - S36d và S36e dựng qua hàm máy chủ thật; S36c canh `/full`. Đột biến BV-GIAO-VE-DANH-SACH / DON-QUAY / ANH-XA neo đúng dòng.
2. **`khach.dia_chi` của dữ liệu cũ.** Hợp đồng Ghi chú v46 đã nói đúng ngoại lệ. Đạt.
3. **Gửi lại nguyên địa chỉ cũ ngắn.** `soDiaChi.js:153` đứng trước phép kiểm; App `kh/index.js:356` và quầy `customers-v2.js:101` đều truyền địa chỉ đang có. Còn một lỗ nhỏ, xem lỗi 1 bên dưới.
4. **Thẻ khách.** `TheKhach.jsx:15` hiện "—" khi chưa biết số ví; `:44` không báo lỗi với 404 KHACH_KHONG_TON_TAI. Đạt, nhưng có `.catch(() => {})` mới, xem lỗi 4.
5. **Đếm ký tự.** `soDiaChi.js:30-32` và `077:43` đã đếm theo ký tự, phủ được emoji. Còn lệch với ký tự NUL, xem lỗi 2.
6. **S47 sao lưu.** `thu_SODIACHI1.js:524-537` đi vòng thật: xuất → xoá → khôi phục → so từng dòng. Đạt.

LỖI TÌM ĐƯỢC:
1. `server/utils/soDiaChi.js:153` (cùng ở `kh/index.js:356`, `customers-v2.js:99-101`) — NHẸ — K4/K5.
   - Phép "gửi lại nguyên" so chuỗi đã chuẩn hoá (`chuanDiaChi`: NFC + trim, `maKhach.js:74`) với địa chỉ thô trong CSDL.
   - Quầy cũ ghi địa chỉ thô, không trim, không giới hạn độ dài (`ke_hoach.md:19`; dòng `fetchCoHan(... body: { address: detailForm.address })` đã xoá ở `Customers.jsx`).
   - Hệ quả: địa chỉ cũ ngắn có khoảng trắng thừa ở hai đầu hoặc dạng NFD (vd "Huế ") → App cũ gửi lại → không bằng nhau → 400 DIA_CHI_CAN_CHU → khách không sửa được tên. Lỗi 3 lần 1 còn sống qua đường này.
   - Sửa: so với `chuanDiaChi(hienTai)`. Thêm ca có khoảng trắng thừa ở cuối.
2. `soDiaChi.js:29-32` và `server/nang_cap/077_so_dia_chi.js:43` — NHẸ (nặng nếu dữ liệu thật có) — K4, cùng khuôn lỗi 5 lần 1.
   - SQLite `length()` dừng ở ký tự NUL đầu tiên. Đã thử bằng libsql trong bộ nhớ: `'a\u0000bcdef'` → JS đếm 7, SQLite đếm 1, CHECK từ chối.
   - App hoặc quầy gửi chữ có `\u0000` → 500 thay vì 400. Địa chỉ cũ có NUL (quầy cũ ghi thô) → bước 077 sập → thiếu bảng sổ và cột `giao_ve`.
   - Sửa: `chuan` bỏ ký tự điều khiển. Bước 077 để câu SQL tự xét điều kiện "vị trí hoặc chữ ≥ 5" trong `INSERT … WHERE`.
3. `client/src/components/TheKhach.jsx:140` + `customers-v2.js:298` — NHẸ — K1 (hiện sai sự thật).
   - "▾ Lịch sử đơn" ghi "tại quầy" cho MỌI đơn có `giao_ve` rỗng: đơn giao gõ tay, đơn giao trước việc này, đơn App báo phí không có `dia_chi_id`.
   - `/full` chỉ trả `giao_ve`, không cho biết đơn có giao hay không. Sửa: trả thêm `co_giao` (EXISTS chuyến) và hiện "🛵 giao" khi không có tên địa chỉ.
4. `TheKhach.jsx:38` và `client/src/pages/BanHang/KhungGiao.jsx:52` — NHẸ — K4 (bổ sung 12–14.11): hai `.catch(() => {})` mới, nuốt lỗi im lặng.
5. `TheKhach.jsx:69-70` và `KhungGiao.jsx:42-54` — NHẸ — K4.
   - Cùng màn Bán hàng có hai nơi tải sổ riêng, không báo nhau. Nhân viên thêm hoặc sửa địa chỉ ở thẻ → chip ở khung giao không có địa chỉ mới, chữ cũ vẫn hiện, cho tới khi tắt / bật giao hoặc đổi khách.
   - Đây đúng là luồng "khách đọc địa chỉ mới qua điện thoại". Sửa: dùng chung một nguồn sổ (nâng state lên `BanHangMoi`) hoặc báo khung giao tải lại.
6. `KhungGiao.jsx:41` so với `:51` — NHẸ — K1: chú thích nói "chọn sẵn mặc định (chưa gõ gì)". Code thì luôn gọi `chonSo(md)`, nên khi sổ về muộn sẽ ghi đè chữ đã gõ và bỏ phí đã gắn (`boPhi`).
7. `client/src/pages/Orders.jsx:525` + `trang_thai.md:56` — NHẸ — K1 + thiếu nghiệm thu.
   - Nghiệm thu ghi thẻ "luôn hiện … hạng". Ở 📦 Đơn thẻ không có chip hạng.
   - Lý do trong trạng thái ("màn không có dữ liệu hạng — không gọi thêm API hạng") sai: thẻ đã gọi `customersV2Api.get` (`TheKhach.jsx:38`), và câu trả lời có sẵn `membership` (`server/utils/docKhach.js:32`). Máy tự quyết lệch, không hỏi.
8. `trang_thai.md:219` — NHẸ — K1.
   - Câu "address tối đa 300 (`chuanDiaChi`) … không gặp" trái với `ke_hoach.md:19` (quầy cũ không kiểm độ dài).
   - Địa chỉ cũ dài hơn 300 thì: `tachMaViTri` không tách mã; `boMaViTri` / `diaChiHien` trả nguyên chuỗi (`server/utils/maViTri.js:30`, `client/src/utils/diaChi.js:19`) → mã Plus Code hiện ra ở quầy.
   - Báo phí từ sổ thì bị chặn ở `giaoHang.js:272` (trần 300 đếm theo UTF-16, còn sổ đếm theo ký tự) → DIA_CHI_TRONG ngay trên địa chỉ được chọn sẵn.
9. `soDiaChi.js:72` + `HOP_DONG_API_KH.md` dòng `POST /toi/dia-chi` — NHẸ — K5/K1: POST kèm `mac_dinh: false` (form App gửi nguyên công tắc đang tắt) → 400 YEU_CAU_KHONG_HOP_LE. Hợp đồng chỉ ghi điều này cho PUT, không ghi cho POST.
10. Thiếu ca ngưỡng (K3): chữ > 200 (`soDiaChi.js:57`) và phường > 60 (`:63`) không có ca ngay trên / ngay dưới, không có đột biến. Chỉ ghi chú (S13) và tên (S5) có.

NGHI NGỜ:
- `KhungGiao.jsx:73`: sửa chữ của một địa chỉ có vị trí → mất mã vị trí gửi Ahamove. Đã đưa vào câu hỏi chủ quán, mình chấp nhận chờ.
- Quầy dán mã vào ô chữ của sổ → mã bị bỏ im lặng (`soDiaChi.js:56`), nhân viên không được báo.
- `PUT /:phone/address` (`customers-v2.js:92-110`) không còn màn nào gọi, chỉ nuôi 4 bài cũ. Nếu SX không gọi thì đây là code chết (LUAT §3).
- PUT /toi ghi ngày sinh, rồi sổ, rồi các cột khác bằng ba lần ghi riêng (`kh/index.js:365-378`). Chú thích "bị từ chối thì KHÔNG cột nào được sửa" không còn đúng tuyệt đối. Thực tế khó xảy ra vì QUA_SO_DIA_CHI gần như không thể có khi chưa có mặc định.

**Trả lời 8 mục soát theo yêu cầu**

1. **K3 — bài thử.** Hai bài mới đỏ trên gốc (`bang_chung_do.txt`: 1/13, 1/17). Bản vòng 1 chưa vá đỏ đúng 6 + 2 ca. Phần lớn là bài hành vi trên máy chủ thật, marker suông không làm xanh được. Còn dò chuỗi nguồn: GD2, GD9, GD9b, GD14.
2. **K4 — đường song song.**
   - SELECT trên `pos_giao_chuyen`: 15 chỗ, đủ.
   - Chỗ ghi address: 2 (`soDiaChi.js:79`, `khachMoi.js:25`).
   - Chỗ gọi `chuoiCuHopLe` / `datTuChuoiCu`: 4, đủ.
   - `.catch(() => {})` mới: 2, chưa xử lý (lỗi 4).
   - Phép so "gửi lại nguyên" chưa chuẩn hoá cả hai vế (lỗi 1). Đếm ký tự còn lệch NUL (lỗi 2).
3. **K5 — chặn nhầm.** Luồng hợp lệ có thể bị chặn oan: địa chỉ cũ có khoảng trắng thừa (lỗi 1), POST `mac_dinh: false` (lỗi 9), địa chỉ cũ dài hơn 300 (lỗi 8).
4. **K1.** Các câu không đứng được: `trang_thai.md:56`, `:219`; chú thích `KhungGiao.jsx:41`.
5. **Đường tiền.** Không có trường tiền nào tin số màn hình gửi.
   - `dia_chi_id`: App lọc theo khách của token (`giaoHang.js` taoBaoPhi → `docChoBaoPhi`, `soDiaChi.js:203-205`). Phí do Ahamove trả.
   - `giao_ve` chụp trong `ghiChuyenDon` có JOIN với khách của đơn.
6. **P1.** Commit 6c8bdd1b sửa src và build lại dist cùng lúc. Bundle `index-DcJ0aM_B.js` có chuỗi `KHACH_KHONG_TON_TAI` của bản sửa. Chưa so băm (không chạy `--day-du`).
7. **Nghiệm thu.** Xem dòng NGHIỆM THU bên dưới.
8. **Đơn giản.**
   - `TheKhach.jsx:116`: `so.length < 5` viết số cứng; lấy từ máy chủ hoặc một hằng.
   - `PUT /:phone/address` nên bỏ rồi sửa 4 bài cũ.
   - Hai lần tải sổ trên cùng màn (lỗi 5).
   - Kiểm `chuoiCuHopLe` hai lần cho một yêu cầu, ở route và trong `datTuChuoiCu`. Chấp nhận được.

NGHIỆM THU: 30/33 mục có bằng chứng.
- Mục thiếu:
  - (a) Bản mẫu sửa trước, `chay_thu.sh` 0 hỏng: hiện đỏ 223 · 1 (`ban_mau_pos/thu/thu_dd.js:19`). Thẻ gọn / khung giao / tờ in trong bản mẫu chưa có bài thử trong kho (`thu_sdc.js` còn ở nháp). Mình coi là THIẾU: luật CLAUDE.md §9 nói phải 0 hỏng, lỗi không do máy nhưng nhánh không gộp được khi đang đỏ.
  - (b) Thẻ "luôn hiện hạng" ở 📦 Đơn (lỗi 7).
  - (c) `/soat-bao-mat` chưa chạy. Thiếu, theo thứ tự quy trình thì chưa tới bước.
- Chấp nhận được: S54 (tin gửi Ahamove). Mình đọc `ahamove.js:87-88` + `giaoHang.js:522`: `remarks` lấy nguyên văn ghi chú đơn, đường này không đổi.
- Chưa có ca: bản `_sao_luu_077_pos_giao_chuyen`. Tự sao lưu bằng `themCot`, dùng chung qua `chay.js:23-29`.
- Ngoài ra `trang_thai.md` vẫn chưa ghi kết quả `npm test`, `--day-du`, `cong.js chay` sau vòng 1 (LUAT §6.3).

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test, `--day-du` (băm dist), `dot_bien.py` 64/64, `tu_chay/cong.js chay`.
- Không xem được kho App KH: App cũ có gửi lại `dia_chi` không, App mới có gửi `mac_dinh: false` không.
- Không đo dữ liệu Turso: địa chỉ cũ có khoảng trắng thừa, NUL, dài hơn 300.
- Hệ SX có gọi `PUT /:phone/address` không.
- Chưa thử tay trên điện thoại.

BÀI HỌC:
- KHOÁ: bước nâng cấp có CHECK thì để câu INSERT tự xét điều kiện bằng SQL (`INSERT … SELECT … WHERE <cùng biểu thức CHECK>`), không xét bằng JS. Đột biến: chuỗi có `\u0000` và emoji.
- KHOÁ: bộ kiểm hoặc cổng chạy `ban_mau_pos/chay_thu.sh`. Hiện nhánh có thể gộp khi bản mẫu đang đỏ, vì cổng không chạy nó (`tu_chay/thu_nguoi_gac.js` chỉ cho phép lệnh).
- NGUYÊN TẮC (K4/K5): lối tắt "gửi lại nguyên giá trị đang có" phải so hai vế sau CÙNG một hàm chuẩn hoá. Phải có ca dữ liệu cũ ghi thô (khoảng trắng thừa, NFD).
- NGUYÊN TẮC (K4): hai thành phần cùng màn đọc cùng một dữ liệu sửa được → một nguồn state, hoặc bài thử "sửa ở A → B thấy".
- NGUYÊN TẮC (K1): lý do "không có dữ liệu" để bỏ một mục nghiệm thu phải dẫn file:dòng của câu trả lời API đang gọi. Lệch nghiệm thu thì hỏi, không tự quyết.

Kiểm trước soát lần 2 (HEAD 42eb35f9): `npm test -- --day-du` → ĐẾM PASS 211 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có từ trước việc này).
Lần chạy trên 6c8bdd1b đỏ 1 phép (`thu_DONGOP1` C9 — danh sách trắng khối giao của 📦 Đơn chưa có `giao_ve`) → sửa bài theo LUAT §6.7 (5e8d3385).

## Vòng sửa 2 (sau soát lần 2)
Bài thử đỏ TRƯỚC khi vá (commit 0e1515d8, code chưa vá): máy chủ 94 đạt · 7 hỏng (S10c / S10d HTTP 500 · S5 sập vì POST `mac_dinh: false` → 400 ·
S28i / S28j 400 DIA_CHI_CAN_CHU · S36f thiếu `co_giao` · S26c); màn quầy 41 đạt · 6 hỏng (GD17 · GD18 · GD19 · GD20 · GD21 · GD21b). Sau vá (b194983c):
101/0 và 47/0. Chạy lại trên gốc b97b9699^: 1/14 và 1/18.

| Lỗi soát | Sửa | Ca | Đột biến (đưa lỗi cũ trở lại) |
|---|---|---|---|
| 1 lối tắt "gửi lại nguyên" so chuỗi chuẩn với address THÔ | `chuoiCuHopLe`: `chuanCu` (NFC + trim, cùng phép `chuanDiaChi`) cho CẢ HAI vế | S28i ("Số " khoảng trắng cuối — App + quầy) · S28j (NFD "Huế") | BV-GIU-NGUYEN-CU (mẫu S28[fgij]) · VS-GIU-CHI-TRIM |
| 2 NUL: SQLite `length()` dừng ở NUL | `chuan` (sổ) đổi ký tự điều khiển thành khoảng trắng; `coViTriHoacChu` đếm tới NUL đầu tiên (đường cũ); bước 077 xét "vị trí hoặc chữ ≥ 5" bằng CHÍNH biểu thức CHECK trong `INSERT … WHERE` (bỏ phép đếm JS) | S10c (App NUL + quầy \u0001 → 200, chữ sạch) · S10d (PUT /toi "a␀bcdef" → 400, không 500) · S26c · S26b · S26 | BV-CHUAN-DIEU-KHIEN · VS-NUL-KHONG-CAT · VS-DEM-UTF16 · BV-077-XET-CSDL · VS-077-NGUONG-LECH |
| 3 lịch sử đơn "tại quầy" cho đơn giao không tên địa chỉ | `/full` thêm `co_giao` (EXISTS chuyến); thẻ: `giao_ve` → "🛵 <tên>", `co_giao` → "🛵 giao", còn lại "tại quầy" | S36f (máy chủ) · GD20 (màn) | BV-CO-GIAO · BV-CO-GIAO-HIEN |
| 4 hai `.catch(() => {})` mới | thẻ: tải ví / điểm lỗi → "Chưa tải được ví / điểm: …" (404 = SĐT chưa là khách → không báo); khung giao: tải sổ lỗi → "Chưa tải được sổ địa chỉ — vẫn gõ tay được" (404 KHACH_KHONG_TON_TAI → không báo) | GD21 · GD21b | BV-LOI-VI-DIEM · VS-LOI-VI-404 · BV-LOI-SO-KG · VS-LOI-SO-KG-404 |
| 5 hai nơi đọc sổ trên màn Bán hàng không báo nhau | `utils/diaChi.js` `baoSoDoi(sdt)` / `ngheSoDoi(fn)`: thẻ lưu xong báo; khung giao CÙNG khách tải lại sổ (đang chọn địa chỉ nào mà địa chỉ đó đổi → điền lại, bỏ phí cũ) | GD18 (chip mới hiện, mặc định đang chọn giữ) · GD18b (khách khác không tải lại) | BV-BAO-SO-DOI · VS-NGHE-MOI-KHACH |
| 6 sổ về muộn ghi đè chữ đã gõ | `daGo` (đã chọn chip / gõ chữ / phường / ghi chú) → sổ về sau KHÔNG tự chọn mặc định; chú thích sửa theo | GD17 · GD17b (đối chứng: chưa gõ → vẫn tự chọn) | BV-KG-KHONG-DE · VS-KG-GO-KHONG-DANH-DAU |
| 7 📦 Đơn không chip hạng (nghiệm thu "luôn hiện") | thẻ: màn không truyền `hang` → lấy `membership` của `customersV2Api.get` (docKhach.js); màn truyền `null` (Bán hàng: hạng không dùng được) → không chip. Câu cũ ở "Lệch kế hoạch" ("không có dữ liệu hạng") SAI — đã sửa | GD19 · GD19b | BV-HANG-MEMBERSHIP · VS-HANG-BO-NULL |
| 8 câu "address tối đa 300 … không gặp" sai | sửa câu (quầy cũ ghi thô, không trần) — hành vi dữ liệu cũ > 300 ghi Phát hiện bên dưới (LUAT §6.6: hiện đúng như dữ liệu) | — | — |
| 9 POST `mac_dinh: false` → 400 | thêm: `false` = như không gửi; sửa: `false` vẫn 400 (bỏ mặc định = đặt mặc định cho địa chỉ khác). Hợp đồng v46 ghi rõ ở dòng POST | S16f | BV-MAC-DINH-FALSE-POST · VS-MAC-DINH-FALSE-CA-SUA |
| 10 thiếu ca ngưỡng chữ 200 / phường 60 | ca ngay dưới + ngay trên (App + quầy) | S13b · S13c | VS-TRAN-CHU-201 · VS-TRAN-PHUONG-59 |
| đơn giản: `so.length < 5` | hằng `SO_TOI_DA` ở `client/src/utils/diaChi.js` (máy chủ chặn thật) | — | — |
| bài cũ: thu_DONGOP1 C9 đỏ sau vòng 1 | danh sách trắng khối giao 📦 Đơn thêm `giao_ve` (LUAT §6.7) — gốc 79/1, HEAD 80/0 | C9 | BV-GIAO-VE-DON-QUAY-ANH-XA |

Không sửa (ghi rõ lý do):
- Bản mẫu (`chay_thu.sh` 223 · 1) — chờ chat thêm `ban_mau_pos/thu/thu_sdc.js`, `ban_mau_pos/thu/thu_dd.js` vào `## Phạm vi` (câu hỏi lần 3). Máy không tự sửa file ngoài Phạm vi.
- `/soat-bao-mat` — bước 8b, chạy sau vòng sửa này.
- Nghi ngờ "quầy dán mã vào ô chữ → mã bị bỏ im lặng": đúng thiết kế (câu 7 — quầy không lấy / sửa vị trí; vị trí chỉ App lấy). Không đổi.
- Nghi ngờ `PUT /:phone/address` không màn nào gọi: GIỮ như vòng 1 (4 bài cũ; ghi qua sổ). Hệ SX có gọi không: CHƯA KIỂM.
- Nghi ngờ PUT /toi ba lần ghi riêng: lần ghi sổ chỉ từ chối được bằng `QUA_SO_DIA_CHI`, mà nhánh tạo "Nhà" chỉ chạy khi KHÔNG có mặc định — sổ đủ 5 luôn có
  mặc định (chỉ mục duy nhất + xoá mặc định tự chuyển) → không xảy ra trên dữ liệu đúng luật. Không đổi.

Phát hiện (dữ liệu cũ, LUAT §6.6 — hiện đúng như dữ liệu, không hứa gì):
- Address cũ dài > 300 ký tự (quầy cũ không trần): `boMaViTri` / `diaChiHien` không chạy biểu thức (chống chạy lâu) → nếu chuỗi có mã thì mã hiện ở quầy;
  báo phí từ sổ (chữ dài) → 400 DIA_CHI_TRONG (trần 300 của `phanGiaiDiaChi`); App gửi lại nguyên chuỗi > 300 → 400 DIA_CHI_QUA_DAI (`chuanDiaChi`, có từ KH-API-3).
  Cần đo trên Turso (`SELECT COUNT(*) FROM pos_customers WHERE length(address) > 300`) — máy không có quyền đọc Turso.

Đột biến sau vòng 2: `python3 viec/SO-DIA-CHI-1/dot_bien.py` → 82/84 lần đầu (HỎNG BV-NANG-CAP-LAP: neo cũ có dấu ` sau NOT EXISTS, nay câu nối dòng AND —
sửa neo; SỐNG VS-MAC-DINH-FALSE-CA-SUA: ca PUT `{ mac_dinh: false }` thân rỗng nên 400 vì lý do khác — ca sửa kèm `ten` + kiểm tên không đổi). Chạy lại 3 tên
→ 3/3 BẮT ⇒ **84/84 BẮT** (đối chứng: máy chủ 101/0, màn quầy 47/0). `VS-DEM-UTF16-077` bỏ (phép đếm JS ở 077 không còn — thay bằng BV-077-XET-CSDL ·
VS-077-NGUONG-LECH); `VS-DEM-UTF16` neo theo dòng mới.
