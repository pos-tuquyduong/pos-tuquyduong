# GIAO-MA-TAI-1 — kế hoạch

Gốc: `29a5dc4` (PHIEU). Code đọc trong lượt này: `server/utils/ahamove.js` (cả file, 150 dòng), `server/utils/giaoHang.js:1–40, 100–230, 295–410`,
`server/utils/ipKhach.js` (cả file), `server/index.js:55–62`, `server/routes/giao-hang.js:10–30`, `server/routes/kh/giao.js` (cả file),
`server/routes/kh/loi.js:65–69`, `server/routes/wallets.js:129–136`, `cong_cu/thu_GIAOLOI1.js:1–200`, `cong_cu/thu_GIAO4.js:4, 111–114`,
`cong_cu/thu_HOPDONG_KH.js:13–19, 70–112`, `HOP_DONG_API_KH.md:3, 100–101, 410–411, 516–517, 613–617`.

## 0. Hiện trạng (đọc code, không theo hồ sơ)

| Ca | Code hôm nay | Quầy / App đọc |
|---|---|---|
| Lấy token trả 200 không `token` | `ahamove.js:54` `throw loi('AHAMOVE_TU_CHOI')` | "Ahamove không nhận địa chỉ này…" |
| Lấy token bị Ahamove trả 4xx (khoá / SĐT sai) | `goiTho` `ahamove.js:43` → `AHAMOVE_TU_CHOI` 4xx | "không nhận địa chỉ" |
| API trả 401 lần hai (token mới vẫn bị từ chối) | `ahamove.js:60` ném lại lỗi `AHAMOVE_TU_CHOI` 401 | "không nhận địa chỉ" |
| Báo phí 200 mà thiếu / không số km hoặc phí | `ahamove.js:86–87` `loi('AHAMOVE_TU_CHOI', 200)` | "không nhận địa chỉ" |
| km âm | `so()` nhận số âm → lọt qua `:87`; `giaoHang.js:158` `bp.km > km_toi_da` sai → **LƯU báo phí km âm** | trả phí như thường |
| phí âm | lọt `:87` → `giaoHang.js:151` `phiHopLe` → `AHAMOVE_PHI_0` (GIAO-4, bài `thu_GIAO4.js:114` khoá ca -5000) | "Ahamove báo phí 0đ…" |
| Lỗi CSDL trong `taoBaoPhi` (vd INSERT hỏng) | `giaoHang.js:164` `catch (e) { return loiAhamove(e) }` bắt MỌI lỗi | 502 "không nhận địa chỉ" |
| IP cho trần lượt báo phí App | `index.js:60–61` ghi đè `req.ip = ipKhach(req)` MỘT chỗ ở cửa vào; `kh/giao.js:22–23` dùng `req.ip` | đã đúng khuôn DANG-NHAP-2 |

## 1. Các phần — phương án A / B, chọn

### P1 (A1) — mã mới `AHAMOVE_KHOA_SAI`
- **A (chọn):** `ahamove.js` `goi()`: thêm hàm nhỏ `khoaSai(buoc)` = log `[GIAO] khoa_sai buoc=<token_rong|token_tu_choi|401_lan_hai>` + `loi('AHAMOVE_KHOA_SAI')`.
  Ba chỗ ném: token 200 rỗng (`:54` — kiểm `typeof j.token === 'string' && j.token.trim()`, ném TRƯỚC `token = j.token`); lấy token bị
  `AHAMOVE_TU_CHOI` (4xx không phải bận — bọc lời gọi token; xem Câu hỏi 2a); API 401 khi `lan > 0` (`:60`). `khoaSai` đặt `token = null` (không giữ
  token xấu). Log "một dòng" = một dòng MỖI lần gọi hỏng (đường đọc nền `:271, :492, :549` có thể in nhiều dòng khi khoá sai — chấp nhận, đúng nhịp đọc).
  `giaoHang.js`: `CHU_AHAMOVE.KHOA_SAI = 'Khoá Ahamove của quán đang sai hoặc hết hạn — báo chủ quán kiểm Cài đặt › Giao hàng'`; `loiAhamove`
  thêm nhánh `AHAMOVE_KHOA_SAI` → `loi(502, 'AHAMOVE_KHOA_SAI', CHU_AHAMOVE.KHOA_SAI)` (không `ly_do` — chỉ mã bận / mất mạng / từ chối có `ly_do`);
  `chuAhamove` trả chữ khoá sai cho mã này (MỘT vị từ cho lời thẻ gọi xe `giaoHang.js:390` và câu trả `:391` — K4 BAN-HANG-1). ~10 dòng, 2 file.
- B: phân loại ở `giaoHang.js` theo `e.status` (401 / 200) — phải đoán từ status, `goiY`/`huyChuyen` cũng phải đoán lại → nhiều chỗ, dễ lệch. Bỏ.
- Đi theo tự nhiên (không thêm dòng): `huyChuyenGiao` (`:402–403`) chỉ đổi `AHAMOVE_TU_CHOI` → `AHAMOVE_KHONG_HUY`; khoá sai nay ra `AHAMOVE_KHOA_SAI`
  thay vì 409 "không cho huỷ — tài xế đã lấy hàng" (sai nguyên nhân) — đổi hành vi đường huỷ chuyến, ghi ở Câu hỏi 2b. `goiY`, `datDiemLay`, `goiXe`
  cùng đi qua `loiAhamove` → cùng mã. Thẻ gọi xe khi khoá sai: `chuAhamove` ra chữ khoá sai (Câu hỏi 2b).
- (Số dòng ở mục 1–3 là của gốc b15aa6bc; số dòng ở HEAD xem `trang_thai.md` Phát hiện.)
- Sót, KHÔNG sửa (Phát hiện): khoá GỢI Ý địa chỉ sai (`ahamove.js:132` gọi thẳng `goiTho`, không qua `goi`) vẫn "không nhận địa chỉ"; token bị trả 403
  (không phải 401) không bị xoá (`:60`); `goiXe :308–315` nuốt lỗi huỷ / đọc chuyến cũ → khoá sai hiện "Không đọc được chuyến cũ".
- Đọc chuyến nền (`danhSach`, tin báo, phí huỷ): bận / mất mạng chỉ log như cũ; KHOÁ SAI ghi thêm vào thanh A7 (`ghiKhoaSaiNen` — vòng sửa 2 cho
  `danhSach`, vòng sửa 4 đủ ba đường), có thêm dòng `[GIAO] khoa_sai`.

### P2 (A2) — báo phí "ma" (200 mà thiếu số)
- **A (chọn, sau soát kế hoạch):** `ahamove.js:87` ném mã riêng `AHAMOVE_THIEU_SO` (status 200) thay `AHAMOVE_TU_CHOI`. `LY_DO_AHAMOVE` KHÔNG thêm mã
  này → đường gọi xe (`taoChuyenMoi :370, :390–391`) vẫn ra đúng chữ cũ "Ahamove từ chối gọi xe — thử lại" + `ly_do tu_choi` (Cấm: không đổi gọi xe).
  Chỉ `taoBaoPhi`: (i) catch: `AHAMOVE_THIEU_SO` → `loiAhamove({ code: 'AHAMOVE_BAN' })` (chữ bận, `ly_do ban`); (ii) sau `:150` thêm vế
  `bp.km < 0` → cùng lỗi bận (km âm chỉ chặn ở "Tính phí" — gọi xe không dùng km). Ném / trả TRƯỚC lúc lưu → không dòng `pos_giao_bao_phi`. ~4 dòng.
- B (kế hoạch nháp): đổi `:87` thành `AHAMOVE_BAN` — 1 dòng nhưng đổi chữ thẻ gọi xe đã chốt GIAO-LOI-1 và thêm vế km âm làm gọi xe đứt. Bỏ (vi phạm Cấm).
- **Phí âm: GIỮ `AHAMOVE_PHI_0`** (xem Câu hỏi 1) — không đổi `phiHopLe` / GIAO-4.

### P3 (A3) — lỗi máy chủ quán không đội tên Ahamove
- **A (chọn):** `giaoHang.js` thêm vị từ `laLoiAha = (e) => /^AHAMOVE_/.test(e?.code)` (mọi lỗi `ahamove.js` ném đều qua `loi()` mã `AHAMOVE_*`);
  `taoBaoPhi` catch: `if (!laLoiAha(e)) throw e;` → quầy: `boc` → `loiGhi` 500 `LOI_MAY_CHU` (`wallets.js:135`); App: `loiMayChu` 500 `LOI_MAY_CHU`
  (`kh/loi.js:68`). 2 dòng.
- B: đặt phép trong `loiAhamove` (mọi nơi gọi) — đổi luôn `taoChuyenMoi` (`:383–391` ghi thẻ trước khi trả) = đổi đường gọi xe → **Cấm**. Bỏ.
- Cùng khuôn còn lại (K4, KHÔNG sửa — ngoài Nghiệm thu, ghi Phát hiện): `datDiemLay` (`:122–128`, `run` INSERT trong try), `taoChuyenMoi` (`:340–391`).

### P4 (A4) — IP thật cho trần lượt báo phí
- Code đã đúng: `index.js:60–61` gán `req.ip = ipKhach(req)` một chỗ; `kh/giao.js:22–23` khoá lượt theo `req.ip`. **Không sửa code.**
- ĐO: người gác chặn `curl` ra ngoài localhost (`[CURL-HOST]`) → máy KHÔNG đo được Render có để đi thẳng không qua Cloudflare. Ghi **CHƯA KIỂM** +
  thao tác chủ quán tự thử (2 bước, trong `trang_thai.md` mục Phát hiện). Chủ quán đã ghi ở DANG-NHAP-2 (`viec/DANG-NHAP-2/phieu.md:75`): "Render đặt
  Cloudflare trước MỌI dịch vụ (kể cả *.onrender.com)" → nếu đúng, `cf-connecting-ip` luôn bị Cloudflare ghi đè, không giả được.
- Lỗ thật hơn (ngoài Phạm vi): `maKhach.js:84` (`giuLuotBoNho`) xoá SẠCH bộ đếm khi chạm 10.000 khoá → giả nhiều IP xoá luôn trần theo khách.
  Đề xuất (Phát hiện): xoá khoá hết hạn trước / chỉ xoá khoá IP, giữ khoá khách. Không làm ở việc này.

### P5 — hợp đồng `/api/kh`
`HOP_DONG_API_KH.md`: thêm `AHAMOVE_KHOA_SAI` 502 vào 3 chỗ liệt kê mã báo phí (`:100–101`, `:410–411`, khối máy đọc `ma_loi` `:516–517`),
`PHIEN_BAN: 27`, nhật ký v27 (mã mới, không đổi trường; App hiện nguyên `error`). `thu_HOPDONG_KH.js` (bước 3: mọi `code` thấy ∈ `ma_loi`) canh.

## 2. Ngân sách
Code ~15 dòng (ahamove.js ~9, giaoHang.js ~6) + hợp đồng ~6 + bài thử `cong_cu/thu_GIAOMATAI1.js` ~200 (khuôn `thu_GIAOLOI1.js`: libsql thật trên kho tạm,
Ahamove GIẢ trong tiến trình). Dưới ngân sách phiếu (~80 + ~200).

## 3. Ca thử ↔ Nghiệm thu (mỗi ca vi phạm đúng một phép)

| NT | Ca | Gốc | Vá |
|---|---|---|---|
| A1 | K1 token 200 `{}` → quầy 502 `AHAMOVE_KHOA_SAI` + chữ NGUYÊN VĂN, không `ly_do`, không lưu báo phí | ĐỎ (AHAMOVE_LOI) | xanh |
| A1 | K2 token endpoint 401 (khoá sai) → như K1 | ĐỎ | xanh |
| A1 | K3 API 401 cả hai lần (token mới vẫn bị từ chối) → như K1; lấy token đúng 1 lần sau khi làm ấm (không lặp vô hạn) | ĐỎ | xanh |
| A1 | K4 App KH (cả 3 dạng một ca) → 502 `{ error, code: AHAMOVE_KHOA_SAI }` đúng HAI trường | ĐỎ | xanh |
| A1 | K5 log: đúng MỘT dòng `[GIAO] khoa_sai buoc=…` mỗi lần, không khoá / SĐT / token | ĐỎ | xanh |
| A1 | K6 gọi xe khi khoá sai → thẻ về `dang_pha`, `loi` = chữ khoá sai, trả `AHAMOVE_KHOA_SAI` | ĐỎ | xanh |
| A1 | K7 Huỷ chuyến khi khoá sai → `AHAMOVE_KHOA_SAI` (không còn `AHAMOVE_KHONG_HUY`) | ĐỎ | xanh |
| A1 | K8 Ahamove 401 MỘT lần rồi token mới chạy → 200 (đối chứng: không chặn oan) | xanh | xanh |
| A1 | K9 hợp đồng: `ma_loi` (khối máy đọc) có `AHAMOVE_KHOA_SAI`, mục chữ lỗi báo phí ghi mã, `PHIEN_BAN` = 27 (`thu_HOPDONG_KH` KHÔNG quét `giaoHang.js` nên phải ca riêng) | ĐỎ | xanh |
| A1 | H5 lấy token gặp Ahamove 503 → chữ bận `ly_do ban` (không thành khoá sai) | xanh | xanh |
| A2 | G1 gọi xe khi báo phí thiếu số → thẻ + câu trả vẫn "Ahamove từ chối gọi xe — thử lại" `ly_do tu_choi` (Cấm) · G2 gọi xe khi km âm → tạo chuyến bình thường | xanh | xanh |

Trạng thái token (biến cấp module `ahamove.js:27`): trước K1/K2/K3/H5 cho Ahamove giả trả 401 cho lời gọi API đầu → code tự `token = null` → đi đường
lấy token; mỗi ca đếm số lần lấy token để biết ca thật chạy tới đường đó.
| A2 | M1 thiếu `distance` · M2 thiếu `total_price`+`total_fee` · M3 `distance:"abc"` · M4 `distance:-3` → 502 `AHAMOVE_LOI` chữ bận, `ly_do ban`, không lưu | ĐỎ (M1–M3 chữ "không nhận"; M4 200 lưu) | xanh |
| A2 | M5 phí âm -5000 → vẫn `AHAMOVE_PHI_0` (theo Câu hỏi 1) | xanh | xanh |
| A2 | M6 `distance: 0` + phí hợp lệ → 200 (ngay trên ngưỡng âm — không chặn oan) | xanh | xanh |
| A3 | D1 quầy: bảng `pos_giao_bao_phi` hỏng (đổi tên tạm) → 500 `LOI_MAY_CHU`, chữ KHÔNG có "Ahamove" | ĐỎ | xanh |
| A3 | D2 App KH cùng lỗi → 500 `LOI_MAY_CHU` | ĐỎ | xanh |
| A5/K5 | H1 báo phí bình thường 200 · H2 Ahamove 503 → chữ bận `ly_do ban` · H3 Ahamove 400 → "không nhận địa chỉ" `ly_do tu_choi` · H4 chưa cài → 503 `AHAMOVE_CHUA_CAI` | xanh | xanh |
| A5 | mọi `thu_GIAO*.js` + `thu_HOPDONG_KH.js` xanh; `npm test`, `--day-du`, `cong.js chay` | — | xanh |
| A4 | không ca máy — CHƯA KIỂM (người gác chặn curl ngoài), thao tác chủ quán ghi ở Phát hiện | — | — |
| A6 | thử tay: không có — CHƯA KIỂM | — | — |

Hai người cùng bấm: không áp — việc không thêm câu ghi tiền nào; báo phí lỗi không ghi gì (đường ghi `pos_giao_bao_phi` giữ nguyên).

## 4. Đột biến (`viec/GIAO-MA-TAI-1/dot_bien.py`, có đối chứng)
- `BV-token-rong` (`:54` về `AHAMOVE_TU_CHOI`) · `BV-token-tu-choi` (bỏ bọc lời gọi token) · `BV-401-lan-hai` (bỏ nhánh `lan > 0`) · `BV-loiAhamove-khoa`
  (bỏ nhánh `KHOA_SAI` trong `loiAhamove`) · `BV-chu-the-khoa` (`chuAhamove` bỏ mã khoá) · `BV-thieu-so` (`:87` về `TU_CHOI`) · `BV-km-am` (bỏ vế `km < 0`)
  · `BV-laLoiAha` (bỏ `throw e`) · `BV-hop-dong` (bỏ mã khỏi `ma_loi`).
- Thêm `VS-thieu-so-ly-do` (`AHAMOVE_THIEU_SO` thêm vào `LY_DO_AHAMOVE` — đổi chữ thẻ gọi xe, G1 phải bắt).
- `VS-401-lan-dau` (401 lần ĐẦU cũng thành khoá sai — chặn oan K8) · `VS-km-0` (`km <= 0` — chặn oan M6) · `VS-laLoiAha-tat-ca` (vị từ luôn true) ·
  `VS-token-moi-4xx` (mọi lỗi lấy token kể cả 5xx → khoá sai: chặn oan H-bận
  lúc lấy token — thêm ca H5 token 503 → chữ bận).

## 5. Đường song song đã rà (K4)
- `grep -n "AHAMOVE_TU_CHOI" server/utils/ahamove.js` → `:8` (chú thích — sửa cùng), `:43`, `:54`, `:87`. `:43` giữ (4xx API thật = không nhận).
- `grep -n "loiAhamove\|chuAhamove" server/utils/giaoHang.js` → `goiY :119`, `datDiemLay :128`, `taoBaoPhi :142/:164`, `taoChuyenMoi :390–391`,
  `huyChuyenGiao :403`: đều nhận mã mới qua `loiAhamove`; chỉ `taoBaoPhi` đổi bắt lỗi (P3).
- `grep -n "e.code === 'AHAMOVE_TU_CHOI'"` → chỉ `huyChuyenGiao :403` (P1, đi theo tự nhiên).

## 6. Luồng hợp lệ phải KHÔNG bị chặn (K5)
Báo phí bình thường (H1) · token hết hạn 401 một lần rồi lấy lại được (K8) · Ahamove bận 5xx/429/408 cả lúc lấy token (H2, H5) · địa chỉ bị từ chối 4xx thật (H3)
· km = 0 (M6) · phí 0 → `AHAMOVE_PHI_0` như GIAO-4 (`thu_GIAO4.js`) · gọi xe / huỷ chuyến bình thường (`thu_GIAO1–3`, `thu_GIAOLOI1`).

## 7. Câu hỏi — xem `trang_thai.md` mục `## Câu hỏi`.

## 8. A7 — cảnh báo gộp lỗi Ahamove 15 phút (thêm sau duyệt 03.12 17:20)

Đọc trong lượt này: `client/src/components/Layout.jsx:95–200` (dải việc kho, `<DaiDonApp>` trên `<Outlet>`), `client/src/components/DonAppNoi.jsx:1–60`
(dải đầu trang, hỏi theo nhịp — khuôn có sẵn), `client/src/utils/api.js:457–470` (`giaoHangApi`), `server/routes/giao-hang.js:15–30`, `cong_cu/thu_ANHMON1.js:297–303`
(dựng JSX thật bằng esbuild + renderToStaticMarkup).

- **Ghi ở đâu — A (chọn):** ở HAI cửa trả lời (`routes/giao-hang.js tra()` cho quầy, `routes/kh/giao.js traLoi()` cho App) gọi MỘT hàm `gh.ghiLoiAhamove(kq.loi,
  nguon, khach)`: mọi câu trả lỗi Ahamove đi qua đúng hai chỗ này (báo phí, gợi ý, điểm lấy, gọi xe, huỷ chuyến). Đếm các mã: `AHAMOVE_LOI`, `AHAMOVE_KHOA_SAI`,
  `AHAMOVE_PHI_0`, `AHAMOVE_MAT_MANG` (không đếm `AHAMOVE_CHUA_CAI` — là chưa cài, không phải lỗi gọi; không đếm `AHAMOVE_KHONG_HUY` — Ahamove trả lời
  đúng nghiệp vụ). ~4 dòng ở route.
  B: ghi trong `loiAhamove` — sót `AHAMOVE_PHI_0`, `AHAMOVE_MAT_MANG` gọi xe (`giaoHang.js:387`), "không đọc được chuyến cũ" (`:315`) vì các chỗ này không qua
  `loiAhamove`, và không biết khách. Bỏ.
- **Bộ nhớ** (`giaoHang.js`, ~25 dòng): mảng `{ ms, luc (getNow), nguon, loai, khach }`, tối đa 500 phần tử mới nhất (vòng sửa 1); giữ phần tử có tuổi < 15 phút
  (`CANH_BAO_PHUT = 15`, hằng có tên). `docCanhBao(bayGio)` → `null` khi rỗng, hoặc `{ phut, so_lan, qua_tran, so_khach, khoa_sai, loai: [...], ds: [{ luc, nguon, loai }] }` (`phut` từ vòng sửa 2 —
  quầy không viết cứng 15).
  Hai hàm nhận `bayGio` (ms, mặc định `Date.now()`) để bài thử đi tới "16 phút sau" mà không chờ. So tuổi bằng hiệu hai số ms của cùng đồng hồ máy chủ —
  không so với chuỗi giờ đã lưu (luật giờ VN không bị đụng; `luc` hiển thị lấy `getNow()`).
  - `loai`: khoá sai → "Khoá Ahamove sai"; `AHAMOVE_LOI` ly_do ban → "Ahamove bận"; mat_mang hoặc `AHAMOVE_MAT_MANG` → "Mất kết nối Ahamove"; tu_choi →
    "Ahamove từ chối"; `AHAMOVE_PHI_0` → "Ahamove báo phí 0đ".
  - `khach` ("M khách"): App = `k<khach_id>`; quầy gọi xe / huỷ chuyến = `d<mã đơn>` (đơn giao = một khách); quầy Tính phí / gợi ý / điểm lấy = không gắn
    khách (đếm vào N, không vào M). Không giữ tên / SĐT / địa chỉ trong bộ nhớ.
- **Cửa** `GET /api/pos/giao-hang/canh-bao` (JWT quầy) → `{ success, canh_bao }`. ~1 dòng.
- **Quầy** (ĐÃ ĐỔI lúc làm — `api.js` đọc `localStorage` khi nạp nên esbuild không dựng được trong Node): `client/src/components/ThanhLoiAhamove.jsx`
  (mới, ~25 dòng) CHỈ VẼ — `export default ThanhLoiAhamove({ canhBao, moBanDau })`; phần hỏi `giaoHangApi.canhBao()` mỗi 30 s nằm trong `Layout.jsx`
  (`coThanhAha` + `useEffect`), gắn ngay trên `<Outlet>`, CHỈ khi đường dẫn là `/` (Bán hàng) hoặc `/giao-hang`.
  Vòng sửa 1: bộ nhớ trần 500 lần (không phải 50), cờ khoá sai giữ riêng (`moc.khoaSai`), quá trần → `qua_tran` (quầy hiện "500+"), danh sách trả 20 lần mới nhất. Thanh vàng, đỏ khi
  có khoá sai; chữ "Ahamove lỗi N lần · M khách trong <phut> phút qua — <loại nối bằng ' · '>"; bấm → mở / đóng danh sách lần lỗi (giờ · nơi · loại). Không gửi
  gì lên máy chủ khi bấm. `api.js` thêm 1 dòng. Không đụng `BanHangMoi.jsx` / màn Giao hàng (gắn ở Layout).
- **Ca thử A7** (trong `thu_GIAOMATAI1.js`): W0a–W0d qua CỬA THẬT (báo phí quầy + App, gọi xe, huỷ chuyến, gợi ý quầy + App, điểm lấy, đọc lại chuyến ở nền); W0e–W0g (bận ở nền không đếm; phí huỷ, tin báo) ·
  W1 5 lỗi (k1 hai lần, k2, đơn d7, một lần quầy) → một cảnh báo `so_lan 5`, `so_khach 3`, `phut 15` · W2 lỗi đầu + 14:59.999 vẫn còn / + 15:00 hết ·
  W3 lỗi CUỐI + 16 phút, không lỗi mới → `canh_bao null` ·
  W4 khoá sai → `khoa_sai true`; thanh vẽ ra lớp đỏ · W5 báo phí thành công / `AHAMOVE_CHUA_CAI` / `QUA_KHOANG_CACH` KHÔNG đếm (K5) · W6 cửa
  `/canh-bao` cần JWT (401 không token) · W7 cảnh báo không chứa địa chỉ / SĐT / tên · W8 dựng `ThanhLoiAhamove` thật: null → không vẽ; có → đúng chữ "Ahamove lỗi
  3 lần · 2 khách trong 15 phút qua — …", `moBanDau` → có danh sách; W8f `phut 7` → "7 phút" · W9 / W9c tĩnh: `Layout.jsx` gắn thanh chỉ ở `/` và
  `/giao-hang`, hỏi lại 30 s, hỏi lỗi → bỏ thanh; nút bấm; không `fetch` trần · W11 trần 500.
- **Đột biến A7:** `BV-ghi-quay` (bỏ ghi ở cửa quầy) · `BV-ghi-app` (bỏ ghi ở cửa App) · `BV-het-han` (bỏ lọc tuổi) · `VS-nguong-le` (`<=` thay `<` — W2 trên ngưỡng
  bắt) · `VS-nguong-14` (14 phút — W2 dưới ngưỡng bắt) · `VS-dem-chua-cai` (đếm cả `AHAMOVE_CHUA_CAI`) · `VS-khach-dem-lan` (so_khach = số lần) · `BV-ve-null`
  (ThanhLoiAhamove luôn trả null) · `VS-mau-do` (đỏ không theo khoá sai). Vòng sửa 1 + 2: thêm 23 đột biến — danh sách đủ ở `dot_bien.py` và `trang_thai.md`.
- **CHƯA KIỂM A7:** máy chủ khởi động lại thì mất đếm (chủ quán chấp nhận); nhiều máy chủ chạy song song thì mỗi máy đếm riêng (Render free một máy); đọc lại
  chuyến ở nền (danh sách, phí huỷ, tin báo) chỉ đếm khoá sai (vòng sửa 2 + 4); "Tìm lại xe" nuốt lỗi huỷ / đọc chuyến cũ (luồng gọi xe — Cấm đổi) → thanh ghi "Ahamove lỗi" vàng; nhìn thật trên điện thoại.
- Ngân sách A7 ~80 dòng (server ~30, client ~50) — phiếu nới ~60; vượt nhẹ vì phần vẽ tách riêng để thử được (K3 BAO-1a).
