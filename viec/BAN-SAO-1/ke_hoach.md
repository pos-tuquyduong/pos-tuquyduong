# BAN-SAO-1 — Kế hoạch (CHỜ DUYỆT)

## Tóm tắt bằng lời thường
Mình sẽ làm một lệnh `node cong_cu/ban_sao/chay.js` dựng một bản sao POS trên máy tạm (dữ liệu giả, không chạm quầy thật), cho trình duyệt tự bấm như nhân viên,
màn khách và khách App, so mọi con số với trọng tài của KHOP-TIEN-1, rồi ra một trang `tong_duyet.html` xanh / đỏ có ảnh. Hầu hết phần máy (máy chủ tạm, khoá mạng,
ngân hàng giả, Ahamove giả, trọng tài, bộ đặt đơn, 21 bất biến) **đã có sẵn** — việc này chủ yếu là ghép lại + thêm kịch bản + trang kết quả.

Có **3 chỗ vướng cần bạn quyết** trước khi làm (mục "Câu hỏi" cuối file): (1) máy này không mở được kho App KH; (2) máy không được phép tạo file trong `.github/`
(nút GitHub) — đề xuất bạn tự dán một file mẫu lên GitHub, mất 1 phút; (3) hôm nay trọng tài đã thấy 80 chỗ lệch tiền cũ (chờ SUA-TIEN-1 và câu C1/C4/C5) nên trang
Tổng duyệt sẽ ĐỎ ngay từ đầu — đề xuất trang tách "đỏ MỚI so với lần chạy trước" với "đỏ như lần trước".

## Đã đọc (lượt này)
- `cong_cu/gia_lap/chay.js:42-57` A1 (từ chối khi thấy biến máy thật) · `:60-72` khoá kho thật (A2: thư mục tạm trong `data/` → từ chối) · `:178-260` `main({ thuMuc })`
  dựng máy chủ thật trong cùng tiến trình, trả `{ goc, ctx, db }` · `:304` chỉ export `main`.
- `cong_cu/tu_thu/chay.js:22-37` khoá mạng: `fetch` + `dns.lookup` chỉ 127.0.0.1/localhost — chú thích `:33` tự ghi giới hạn "địa chỉ IP viết thẳng không qua đây" ·
  `:81` trình duyệt qua proxy chết · `:125-248` `taoBo` (bộ công cụ kịch bản) — **KHÔNG export** (`:257` chỉ export `laNoiBo, datThuMucBaoCao, DAU_BAO_CAO`, và chỉ khi được
  require) · 10 kịch bản `kich_ban/00…09`.
- `cong_cu/khop/chay.js:26` `require('../tu_thu/chay.js')` (khoá mạng + A1 chạy ở dòng này) · `:43-59` `dungMay` (kho tạm, Ahamove giả, ngân hàng giả, khoá khách giả,
  `gia_lap.main`) · `:184` export `{ chay, chayMot, dungMay }` · `dung.js` số "xấu" (giá 38.250, hạng 7/10/15/20 %, mã, voucher, Giờ vàng, đợt, hệ số điểm) · `dat.js`
  đặt đơn quầy (4 đường) + App (`/api/kh/gio/bao-gia` → `/api/kh/don` → tiền về giả) · `doc_noi.js` đọc 19 nơi · `sinh.js` sinh N đơn theo hạt + rút gọn ·
  `tongNgay` (báo cáo ngày = Σ đơn + 21 bất biến).
- `cong_cu/gia_lap/donCu.js` đơn dạng cũ (ví, ví mẹ, CK, nợ, gói) qua `taoDonGoc`.
- `server/index.js:242` `app.listen(PORT, cb)` — **không chỉ định host** (nghe mọi giao diện) · `:240` `batNhip()` chạy khi khởi động. `cong_cu/tu_thu/ahamove_gia.js:46` nghe `127.0.0.1`.
- `server/utils/helpers.js:135-137` `getNow` dùng `new Date()`; nhưng `server/database.js` có 30 cột `DEFAULT CURRENT_TIMESTAMP` (đồng hồ của SQLite) → đồng hồ giả trong
  tiến trình sẽ cho giờ lẫn lộn — BỎ ý đồng hồ giả (xem P6).
- `tu_chay/cong.js:196-198` cổng **A9**: mọi file trong `.github/` trừ `cong.yml` → đỏ. `.claude/settings.json` deny `Edit(./.github/**)` (cổng `:189` canh có deny này).
- `kiem_tra_truoc_khi_giao.js:1146` — mỗi bài thử `cong_cu/thu_*.js` được GHI TÊN từng bài (`chayBaiThat`), không tự quét.
- `package.json:31-33` **đã có** `playwright 1.63.0` (devDependency) → KHÔNG thêm thư viện, không sửa `package.json`.
- `client/src/components/InvoicePrint.jsx:187,199` — trạm in tắt thì in bằng trình duyệt.
- `viec/KHOP-TIEN-1/dot_bien.py:30,160` — hoá đơn App dựng ở `server/utils/dongHoaDon.js` (đích đột biến D2).
- Không có trong kho: `claude/KET_QUA_THU_BAN_SAO_21122026.md`, `DANH_SACH_THU_TAY_*` (Project) — kế hoạch KHÔNG dựa vào chúng (câu hỏi Q7).

Số đo nền (máy mây, HEAD `cb65557`): `node cong_cu/khop/chay.js` → **43 đơn · 8765 phép · 80 chỗ hỏng · 11,1 s**; `--so 300 --hat 7` → **300 đơn · 54204 phép · 352 chỗ hỏng
· 68,4 s**. Các chỗ hỏng là lệch đã ghi ở `cong_cu/khop/thu_app_kh.md` (P2–P4, P15–P17) — có trước việc này.

Soát kế hoạch (agent phụ chỉ đọc, 23.12) bắt: số dòng export sai (đã sửa), tiến trình con không qua khoá 127.0.0.1, khoá mạng hở với IP viết thẳng, đồng hồ giả lệch giờ
SQLite, nút GitHub tự so lần trước cần quyền ngoài `contents: read`, A2 chưa có ca, D2 chưa ghi file đích, Q6 đổi một mục Phải làm — đã đưa hết vào bản này.

## Ảnh hưởng (LUAT_XAY_APP §9)
- **ĐỔI:** chỉ THÊM `cong_cu/ban_sao/**`, `cong_cu/thu_BANSAO1.js`, `viec/BAN-SAO-1/**` (+ một dòng export ở `cong_cu/tu_thu/chay.js` nếu Q4 = đồng ý).
- **GIỮ NGUYÊN (không mở file):** `server/`, `client/src/`, `client/dist/`, `tu_chay/`, `cong.yml`, `cong_cu/gia_lap/`, `cong_cu/khop/`, `package.json`,
  `kiem_tra_truoc_khi_giao.js`. `npm test` không đổi (bản sao không vào npm test — phiếu Cấm).
- Ca "phải KHÔNG đổi": `npm test` xanh như trước; `node cong_cu/tu_thu/chay.js` và `node cong_cu/khop/chay.js` cho cùng dòng tổng trước / sau (chạy cả hai ở bước 6).
- Nhánh song song: người gác chặn `git ls-remote` → **chưa rà** các nhánh `viec/*` khác; việc này chỉ thêm thư mục mới, không đụng file chung → rủi ro xung đột thấp (ghi CHƯA KIỂM).

## Thiết kế — phương án cho từng phần

### P0. Khoá chung cho MỌI tiến trình của bản sao (`cong_cu/ban_sao/khoa.js`) — mới sau soát
Nạp bằng `node --require cong_cu/ban_sao/khoa.js …` cho tiến trình chính VÀ mọi tiến trình con (tự thử, khớp tiền, đột biến), nên không tiến trình nào lọt khoá:
- `http.Server.prototype.listen` / `net.Server.prototype.listen`: lời gọi không có host → thêm `'127.0.0.1'`; host khác 127.0.0.1 / localhost → ném lỗi.
- `net.Socket.prototype.connect` (gốc chung của `http`, `https`, `web-push`, kết nối IP viết thẳng): đích khác 127.0.0.1 / ::1 / localhost → ném lỗi. Bịt chỗ hở
  "IP viết thẳng" của khoá `fetch` + `dns` (tu_thu `:33`).
- Tự kiểm sau khi dựng: `server.address().address === '127.0.0.1'`, sai → từ chối chạy (thoát 3).
~40 dòng. Khoá cũ của tu_thu / gia_lap vẫn chạy như trước (thêm lớp, không thay).

### P1. Dựng bản sao (`cong_cu/ban_sao/dung.js`)
- **A (chọn):** dùng lại `dungMay()` của `cong_cu/khop/chay.js` (khoá mạng + A1 có sẵn qua `require('../tu_thu/chay.js')` ở `khop/chay.js:26`; kho tạm, Ahamove giả,
  ngân hàng giả, khoá khách App giả, `gia_lap.main`) + `dung(m)` của `khop/dung.js` + thêm: mật khẩu / PIN chủ quán như tu_thu, khách mẫu có ví / ví mẹ / gói / thẻ /
  gift card / 2 hộ kinh doanh, đơn cũ qua `donCu.js`. ~130 dòng.
- **B:** tự dựng lại từ `gia_lap.main` — trùng ~80 dòng với `dungMay`. Bỏ.

### P2. Bộ công cụ kịch bản trình duyệt
- **A (đề xuất, cần Q4):** export `taoBo, KHUNG, MAT_KHAU, PIN_CHU` từ `cong_cu/tu_thu/chay.js` (MỘT dòng ở `module.exports`) và dùng lại nguyên bộ `t`. Thêm phía ban_sao:
  `t.tt(don)` gọi trọng tài, `t.soVoiTrongTai(noi, tt)` (dùng `so.js` của khop), `t.manKhach()` mở trang khách, chụp JPEG. ~60 dòng.
- **B:** chép `taoBo` sang `cong_cu/ban_sao/` (~150 dòng trùng — trái LUAT §9.2). Chỉ dùng nếu bạn không mở Phạm vi.

### P3. Chạy lại 10 kịch bản tự thử đã có
- **A (chọn):** `chay.js` gọi `node --require cong_cu/ban_sao/khoa.js cong_cu/tu_thu/chay.js --ra <thư mục>/tu_thu` (tiến trình con, QUA khoá P0), đọc dòng
  `✓/✗ <kb> [khung] x/y` + ảnh, đưa vào Tổng duyệt mục "Tự thử các màn". Không chép kịch bản nào. ~30 dòng.
  Giới hạn ghi rõ trên trang: số của 10 kịch bản này so với số TÍNH TAY trong kịch bản + số máy chủ (như TU-THU-1), không qua trọng tài khop.
- **B:** viết lại các tình huống đó trong bản sao — trùng. Bỏ.

### P4. Kịch bản mới (`cong_cu/ban_sao/kich_ban/NN_*.js`) — mỗi bước: ảnh + số trên màn so với trọng tài
Đợt **1a** (không cần App KH):
| Kịch bản | Nội dung | So với |
|---|---|---|
| `10_quay_cach_tra` | món có cỡ + topping + hạng; tiền mặt vãng lai lẻ 1–500 (làm tròn xuống) và 501–999 (lên → mã bill tiền thừa); khách TK làm tròn lên vào ví; CK tay; QR (tiền về giả); trừ ví một phần + PIN; trả đủ bằng ví | `tinhDon` — số trên màn Bán hàng, màn khách, tờ in (ảnh), đơn máy chủ |
| `11_man_khach` | ghép mã; giỏ trên màn khách (nếu màn đã có "giỏ từ món đầu" — `grep` lúc viết, chưa có thì ghi BỎ QUA có lý do); QR; tiền mặt + Cảm ơn | `tong`, `con_lai`, `tru_tai_khoan` của trọng tài |
| `12_hoan_huy_lam_lai` | huỷ đơn tiền mặt; hoàn một phần (3 cách); Làm lại; đổi cách trả trong 5 giây (hoàn tác) | `tienHuy`, `diemThuKhiHoan`; két / ví / điểm máy chủ |
| `13_the_nap_gift_ma_bill` | bán thẻ Vàng; nạp ví; gift card; nhập mã bill nhận điểm × hệ số (cửa `/api/kh`) | `diemMaBill`, sổ ví / điểm |
| `14_gio_vang_giua_chung` | Giờ vàng bật khi giỏ đang mở, tắt trước khi thu → màn và máy chủ cùng một số (App: 409 `GIA_DA_DOI`) | `tinhDon` trước / sau |
| `15_hai_nguoi_cung_bam` | hai trình duyệt nhân viên cùng thu MỘT phiên / cùng bấm In | đúng 1 đơn, 1 lần thu |
| `16_mat_mang` | mất mạng 5 s giữa lúc thu (cách làm — Q6) rồi có lại → không mất lệnh, không thu hai lần | số đơn, số lần in |
| `17_doi_ho` | đổi hộ kinh doanh trên hoá đơn (2 hộ) | tên / MST hộ trên tờ in |
| `18_app_qua_cua_kh` | đơn App **qua đúng các cửa App gọi** (`datApp` của khop): đặt, trả QR giả, nhận tại quán / giao Ahamove giả; "đã trả mà không có đơn" là dòng đỏ riêng | 19 nơi của `doc_noi` (gồm bill trong App) |
Đợt **1b** (cần Q1): `20_app_kh_dien_thoai` — 2–3 khách đặt trên App KH THẬT trỏ vào bản sao, ảnh màn App, so bill trên màn App với trọng tài.
Kịch bản 10–18 ~900 dòng (≈ 100 / kịch bản).

### P5. Máy in giả
- **A (chọn cho 1a):** trạm in tắt → hoá đơn đi đường in trình duyệt (`InvoicePrint.jsx:187,199`); chụp ảnh vùng tờ in + đếm lần in máy chủ ghi (`pos_invoice_logs`). ~30 dòng.
  **Giới hạn ghi rõ:** đường quán in thật (trạm in ESC/POS: `server/routes/in.js`, hàng đợi in) KHÔNG được thử ở 1a — ghi CHƯA KIỂM; đường đó đã có bài `tram_in/thu_tram.js` [E].
- **B (đề xuất cho 1b):** chạy thật `tram_in/tram_in.js` + máy in TCP giả, giải ảnh raster ra PNG — ~150 dòng.

### P6. Một ngày bán giả
- **A (chọn, sau soát):** tiến trình con `node --require cong_cu/ban_sao/khoa.js cong_cu/khop/chay.js --so <N> --hat <hạt>` — đã gồm: đặt quầy + App xen kẽ, đọc 19 nơi, so
  trọng tài, rút gọn đơn lệch, cuối lượt `tongNgay` (báo cáo ngày = Σ đơn, D45) + 21 bất biến. `ban_sao` đọc dòng `✗` + dòng tổng vào mục "Một ngày bán", in hạt. ~40 dòng.
  **Khác phiếu:** đơn không rải "theo giờ" thật (giờ đồng hồ trong ngày) — đồng hồ giả trong tiến trình lệch với 30 cột `CURRENT_TIMESTAMP` của SQLite (giờ lẫn lộn, kết quả
  sai). Giờ vàng vẫn được thử (bật / tắt theo đơn trong `sinh.js`). Muốn thử theo giờ thật thì cần chạy bản sao qua nhiều giờ thật — để việc sau.
- **B (bỏ):** đồng hồ giả trong tiến trình (~120 dòng + rủi ro trên).

### P7. Trang Tổng duyệt (`cong_cu/ban_sao/tong_duyet.js` → `tong_duyet.html` + `ket_qua.json`)
- Một file HTML tự chứa: ảnh JPEG chất lượng ~55 nhúng base64 (Playwright `screenshot({ type: 'jpeg', quality })` — không thư viện mới); đầu trang 2–3 câu lời thường
  ("Chạy N tình huống, X đỏ MỚI, Y đỏ như lần trước, một ngày bán 300 đơn: báo cáo ngày lệch Zđ"), rồi từng tình huống xanh / đỏ + ảnh + dòng số lệch (dạng dòng `✗` của khop).
- Bước không có ảnh hoặc không có số → trang ghi "thiếu bằng chứng" ĐỎ.
- `ket_qua.json` cùng thư mục (máy đọc: bài thử, đột biến, `--so-voi`).
- `--so-voi <ket_qua.json cũ>`: đánh dấu mỗi dòng đỏ "MỚI" hay "như lần trước" — so với một LẦN CHẠY trước, không phải danh sách viết tay (Q3). Trên nút GitHub KHÔNG tự so
  (tải kết quả lần trước cần thêm quyền `actions: read` — phiếu chỉ cho `contents: read`): mọi dòng ghi "chưa có mốc"; chat so khi cần. ~150 dòng.

### P8. Lệnh + nút GitHub + hướng dẫn
- `cong_cu/ban_sao/chay.js [--nhanh | --day-du] [--hat N] [--ra <thư mục>] [--so-voi <json>] [--may-chu <server>] [--chi <chuỗi>]`. `--nhanh`: tự thử 10 kịch bản + kịch bản
  10–18 + khop tầng nhanh (43 đơn) + một ngày 100 đơn. `--day-du`: thêm khung điện thoại + một ngày 300 đơn + khop `--so 500`. `chay.js` tự gọi lại chính nó qua
  `--require khoa.js` nếu chưa nạp khoá. Thoát 0 / 1 / 2 / 3 như các bộ khác. ~180 dòng.
- **Nút GitHub (cần Q2):** máy viết `cong_cu/ban_sao/tong_duyet.yml` (MẪU) — `on: workflow_dispatch` (ô chọn nhanh / đầy đủ, ô hạt), `permissions: contents: read`,
  không `secrets`, `actions/checkout` + `actions/setup-node` + `actions/upload-artifact` ghim theo mã commit, `npm ci` → `npx playwright install --with-deps chromium` →
  `node cong_cu/ban_sao/chay.js --nhanh --ra tong_duyet` → tải thư mục `tong_duyet` lên Artifacts (giữ 14 ngày); bước chạy `continue-on-error` để trang đỏ vẫn được tải lên.
  ~45 dòng.
- `cong_cu/ban_sao/HUONG_DAN.md` lời thường: chạy trên máy Claude (1 lệnh) · bấm nút GitHub (3 bước: Actions → Tổng duyệt → Run workflow → tải "tong_duyet" ở cuối trang lần chạy)
  · cách dán file mẫu workflow lên GitHub một lần (Q2) · gặp đỏ thì dán gì cho chat (dòng tổng + các dòng ĐỎ MỚI + hạt). ~70 dòng.

### P9. Bài thử khung + đột biến
- `cong_cu/thu_BANSAO1.js` (không trình duyệt, không dựng bản sao đầy đủ — chạy riêng, KHÔNG vào npm test vì muốn vào phải sửa `kiem_tra_truoc_khi_giao.js` ngoài Phạm vi):
  Tổng duyệt từ kết quả giả (xanh / đỏ / MỚI / như lần trước / thiếu bằng chứng), đọc dòng tự thử + dòng khop, đối số, khoá P0 (listen không host → 127.0.0.1; host lạ →
  ném; kết nối tới IP ngoài viết thẳng → ném; tiến trình con chạy qua `--require` cũng bị khoá), A1 (biến máy thật → thoát 3), A2 (TMPDIR trong `data/` → thoát 3),
  `--ra` không xoá thư mục lạ, mẫu workflow (chỉ `workflow_dispatch`, `contents: read`, không `secrets.`). ~240 dòng.
- `viec/BAN-SAO-1/dot_bien.py` (bản sao server/ + client/dist chép thật, chạy `chay.js --nhanh --may-chu <bản sao> --chi <kb> --ra <tạm>`, đọc `ket_qua.json`): đối chứng chạy
  hai lần, tập dòng đỏ bằng nhau; mỗi đột biến phải ra dòng đỏ MỚI ĐÚNG kịch bản / đại lượng (đỏ chỗ khác = LẠC). Đột biến khoá P0 (bỏ bọc listen, bỏ chặn connect) → bài thử
  khung đỏ. ~150 dòng.

## Ước lượng và chia đợt
| Đợt | Nội dung | Dòng ước |
|---|---|---|
| **1a** (việc này) | P0, P1, P2-A, P3, P4 kịch bản 10–18, P5-A, P6-A, P7, P8, P9 | ≈ 2.050 (mã ~1.560 + bài thử / đột biến ~390 + hướng dẫn ~100) |
| **1b** (phiếu sau, khi có Q1) | kịch bản App KH thật trên điện thoại + build App trong `chay.js` / mẫu workflow + máy in giả đường trạm (P5-B) | ≈ 500 |
Vượt nhẹ ngưỡng ~2.000 của phiếu. Muốn nhỏ hơn thì chuyển `15`–`17` sang 1b (−300) — chúng không có trong mục Nghiệm thu, chỉ trong "Phải làm".

## Ca thử ↔ Nghiệm thu (1-1)
| # | Nghiệm thu | Ca / bằng chứng |
|---|---|---|
| N1 | Một lệnh dựng + chạy + ra Tổng duyệt trên máy mây sạch | C1: `node cong_cu/ban_sao/chay.js --nhanh` trên máy mây (sau `npm ci`) → in `Tổng duyệt: <đường dẫn>` + thoát 0/1, file có đủ mục; ghi giờ |
| N2 | Nút GitHub chạy được, tải trang về được | C2: thu_BANSAO1 kiểm mẫu workflow (chỉ `workflow_dispatch`, `contents: read`, không `secrets`, có bước upload, ghim mã commit). **Chạy thật nút: CHƯA KIỂM được bởi máy** — file phải nằm trên GitHub (Q2); HUONG_DAN ghi cách bạn bấm thử lần đầu và dán kết quả cho chat |
| N3 | Mỗi kịch bản có ảnh và số | C3: thu_BANSAO1 — bước thiếu ảnh / thiếu số → "thiếu bằng chứng" ĐỎ; C1 — mọi bước thật có ảnh + ít nhất một phép so số (kịch bản 10–18 so trọng tài; 10 kịch bản tự thử so số tính tay + máy chủ — giới hạn ghi trên trang) |
| N4a | Màn khách sai tổng → ĐỎ đúng chỗ | D1 `DB-MANKHACH-TONG` (bản sao `server/utils/manKhach.js`: tổng màn khách lệch) → đỏ MỚI ở `11_man_khach` "Cần thanh toán" |
| N4b | Bill App sai dòng → ĐỎ đúng chỗ | D2 `DB-BILL-APP-DONG` (bản sao `server/utils/dongHoaDon.js`: sai một dòng tiền của hoá đơn App) → đỏ MỚI ở `18_app_qua_cua_kh` nơi "bill trong App" |
| N4c | Làm tròn sai → ĐỎ đúng chỗ | D3 `DB-LAM-TRON` (bản sao `server/utils/lamTron.js`) → đỏ MỚI ở `10_quay_cach_tra` "Tiền mặt thu / làm tròn" |
| N4d | Đơn App trả tiền mà không ra đơn → ĐỎ đúng chỗ | D4 `DB-APP-KHONG-RA-DON` (bản sao `server/utils/donApp.js`: tiền về không chuyển phiên thành đơn) → đỏ MỚI ở `18_app_qua_cua_kh` "đã trả mà không có đơn" |
| N4e | (K3) đối chứng | D0: bản sao không đột biến → không có dòng đỏ MỚI so với nền (chạy 2 lần, tập dòng đỏ bằng nhau) |
| N5 | Không đổi `server/`, `client/src/` | C5: `git diff --stat <mốc>^ HEAD -- server client/src` rỗng (cổng A6 cũng canh Phạm vi) |
| N6 | A1/A2 giữ, không đọc `.env`, không nối Turso | C6a: thu_BANSAO1 — `chay.js` với biến `TURSO_DATABASE_URL` giả → thoát 3 trước khi dựng. C6b: TMPDIR trỏ vào `data/` của kho → thoát 3 (A2). C6c: `grep` `cong_cu/ban_sao/` không có `.env` / `dotenv` / `turso` / `libsql://` |
| N6b | (phiếu Soát bảo mật) chỉ nghe 127.0.0.1, không ra ngoài | C7: thu_BANSAO1 — `listen(0)` không host (tiến trình chính VÀ tiến trình con qua `--require`) → `address === '127.0.0.1'`; `net.connect` tới IP ngoài viết thẳng → ném; đột biến bỏ từng vế → ca đỏ |
| N7 | `--nhanh` ≤ 15 phút; `--day-du` ghi số đo | C8: ghi thời gian thật của C1 và một lần `--day-du` vào `trang_thai.md`; `chay.js` ghi giây vào dòng tổng + Tổng duyệt |
| — | (Phải làm 3) Một ngày bán: báo cáo ngày khớp, ví / điểm / kho, 21 bất biến | C9: mục "Một ngày bán" trong Tổng duyệt (D45 + 21 bất biến của khop/gia_lap); đột biến D5 `DB-BAO-CAO-NGAY` (bản sao `server/routes/reports.js`: bỏ một loại đơn) → đỏ MỚI ở mục này |

Đụng tiền → ca hai người cùng bấm: kịch bản `15_hai_nguoi_cung_bam` (đúng 1 đơn / 1 lần thu).

## Đường song song phải canh (K4)
- Mọi nơi một con số hiện: dùng nguyên `doc_noi.js` (19 nơi) — kịch bản trình duyệt thêm nơi "trên màn" (Bán hàng, màn khách, tờ in trình duyệt). Tờ in qua trạm ESC/POS: CHƯA KIỂM (1b).
- Các cửa đặt đơn quầy (tiền mặt phiên / thẳng / CK tay / QR) + ba cách trả App (qr / vi / vi_qr) — đều qua `dat.js` đã có.
- Khoá mạng: tiến trình (fetch + dns của tu_thu, THÊM `net.Socket.connect` của P0) VÀ trình duyệt (route + proxy chết) — cho cả tiến trình chính lẫn mọi tiến trình con (`--require`).
- Mọi `listen` (POS ở tiến trình chính và con, Ahamove giả) qua bản bọc 127.0.0.1.
- Thư mục `--ra`: `datThuMucBaoCao` đã export của tu_thu (không xoá thư mục lạ).
- Nhịp nền máy chủ (`batNhip`, gửi tin hẹn, thông báo đẩy): không gọi ra ngoài được nhờ khoá `connect` P0; không dùng đồng hồ giả nên không lệch nhịp.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- `node cong_cu/tu_thu/chay.js` và `node cong_cu/khop/chay.js` chạy như cũ (cùng dòng tổng) — chạy trực tiếp (không khoá P0) và qua khoá P0 đều cùng kết quả.
- Kết nối nội bộ cần có: trình duyệt → POS 127.0.0.1; POS → Ahamove giả 127.0.0.1; libsql file (không qua mạng) — khoá P0 không chặn (ca C7 kèm ca "phải qua").
- `npm test` không đổi số phép / kết quả.
- Máy GitHub không có biến máy thật → A1 cho chạy (không từ chối oan) — C1 trên máy mây sạch cùng điều kiện.
- Chạy `chay.js` hai lần liền trên cùng `--ra` → lần hai dọn báo cáo cũ, không từ chối oan (dấu báo cáo).

## Câu hỏi cho chủ quán (cần trả lời trước khi làm)
- **Q1 · App KH thật (kho `tuquyduong/APP-KH`):** máy này **không mở được** kho đó (người gác chặn thêm kho; quyền GitHub của phiên chỉ có kho POS). Cần: (a) kho APP-KH công khai
  hay riêng? (b) tên biến môi trường App dùng cho địa chỉ máy chủ POS (hỏi chat App KH qua thư). Kho RIÊNG thì nút GitHub không lấy được App mà không có khoá (phiếu cấm khoá).
  **Đề xuất:** 1a thử đơn App qua đúng các cửa `/api/kh` App gọi (kịch bản 18, không có ảnh màn App); 1b thêm App thật khi bạn cho phiên quyền đọc APP-KH và chat App KH trả
  lời tên biến; nút GitHub chỉ build App nếu kho công khai.
- **Q2 · Nút GitHub:** máy KHÔNG được tạo file trong `.github/` (luật chặn `Edit(./.github/**)`; cổng A9 `tu_chay/cong.js:196-198` đỏ với mọi file `.github/` ngoài `cong.yml`;
  `tu_chay/` là file cấm). **Đề xuất A:** máy viết sẵn `cong_cu/ban_sao/tong_duyet.yml`; sau khi gộp, bạn mở GitHub → Add file → Create new file → đặt tên
  `.github/workflows/tong_duyet.yml` → dán → Commit (1 phút, HUONG_DAN ghi từng bấm). **B:** mở việc `HOC-n` sửa cổng A9 + quyền máy cho đúng một file này.
- **Q3 · Đỏ đã có sẵn:** hôm nay trọng tài thấy 80 dòng lệch tiền (tầng nhanh) — chờ SUA-TIEN-1 và câu C1 / C4 / C5; bạn đã chọn Q1 = B "không có danh sách đã biết" ở KHOP-TIEN-1,
  nên Tổng duyệt sẽ đỏ ngay. **Đề xuất:** vẫn hiện đỏ trung thực (không danh sách viết tay); chat chạy với `--so-voi <ket_qua.json của main>` để trang chia "ĐỎ MỚI" và "đỏ như
  lần trước"; nút GitHub không tự so (cần thêm quyền) — mọi dòng ghi "chưa có mốc".
- **Q4 · Dùng lại bộ công cụ tự thử:** thêm `cong_cu/tu_thu/chay.js` vào Phạm vi để thêm ĐÚNG một dòng export `taoBo` (không đổi hành vi). **Đề xuất: đồng ý** — tránh chép
  ~150 dòng (luật "không chồng chéo"). Không đồng ý thì mình chép (P2-B).
- **Q5 · Chia đợt:** 1a ≈ 2.050 dòng, 1b ≈ 500 dòng sau Q1. **Đề xuất: đồng ý.** Đồng ý thêm: một ngày bán không rải theo giờ thật (P6 — lý do giờ SQLite).
- **Q6 · "Mất mạng giữa chừng" (đổi một mục Phải làm):** phiếu ghi "tắt máy chủ giả 5 s"; máy chủ POS chạy trong cùng tiến trình và `gia_lap` không trao tay cầm để tắt (sửa
  `gia_lap` ngoài Phạm vi). **Đề xuất:** cắt mạng của MÁY TÍNH BẢNG 5 s (Playwright `setOffline`) — đúng tình huống wifi quầy chập chờn; tắt hẳn máy chủ để việc sau nếu cần.
- **Q7 · Tài liệu Project:** `claude/KET_QUA_THU_BAN_SAO_21122026.md` và `DANH_SACH_THU_TAY_*` không có trong kho. Muốn kịch bản phủ đúng danh sách thử tay thì bạn dán vào
  `viec/BAN-SAO-1/`; không có thì mình theo danh sách "Phải làm 2" của phiếu (bảng P4).
