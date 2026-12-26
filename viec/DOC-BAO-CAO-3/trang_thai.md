# DOC-BAO-CAO-3 — trạng thái

## Bước 1 — đối chiếu bản chụp
Nhánh `viec/DOC-BAO-CAO-3`, cây sạch, HEAD = FETCH_HEAD = `56d1406` (không cần kéo).
```
56d1406 PHIEU: DOC-BAO-CAO-3 — cửa Chi Mai bản 3 (chat POS bàn 54)
4d8c9e7 Merge pull request #280 from pos-tuquyduong/viec/LICH-HO-2
af4c8e3 LICH-HO-2: hồ sơ — SỐ CA thu_DOCBAOCAO1 92 sau ghép main, chủ quán duyệt ảnh
```

## Ảnh hưởng (LUAT_XAY_APP mục 9)
ĐỔI:
- `server/chimai/tinh.js`: thêm bốn cửa vào `CUA`, thêm hàm thuần `goiChuaLay` (gọi `chiaGoi`, không viết phép chia thứ hai).
- `server/chimai/duLieu.js`: bốn hàm đọc mới; tách đoạn "chia tiền một dòng mua nhiều gói" của `goi()` thành hàm chung để `/giu-khach` dùng lại — `/goi` ra số y cũ.
- `HOP_DONG_CHI_MAI.md` lên bản 3; hai bài thử cũ đổi đúng các dòng danh sách cửa / số phiên bản (LUAT 6.7) và gieo thêm dữ liệu cho cửa mới; `kiem_tra_truoc_khi_giao.js` thêm một dòng chạy bài.

PHẢI GIỮ NGUYÊN: chín cửa bản 2 (tên, nghĩa, số, `ma`); `server/utils/doiSoat.js`, `giftCard.js`, `server/kenh/**`, `server/kho/**`, `server/routes/**`, `server/ho/**` (chỉ gọi hàm đã xuất);
không câu ghi nào; `duong.js`, `khoa.js`, `caiDat.js` không đổi (router và thẻ đọc `tinh.CUA`); `client/src` không đổi nên không dựng lại `client/dist`.

Nhánh `viec/*` khác: người gác chặn `git ls-remote` nên chưa tự rà được — theo phiếu, chỉ DONVI-1b gần vùng này (vế lọc hộ để ở một hàm nhỏ, dễ thay).

## Phát hiện
1. `GET /ket` không làm ở việc này: DONVI-1b đang tách két theo hộ (phiếu dặn).
2. Công cụ bộ nhớ của phiên bị người gác chặn ([CC-LA]) → không đọc / ghi ghi nhớ nào.
3. Món pha tại chỗ có thành phần là món làm sẵn (vd trà pha từ gói định lượng): bán một ly, POS trừ NGUYÊN LIỆU THÔ của thành phần, KHÔNG trừ lô món làm sẵn (`server/kho/banHang.js` `canCuaItems` gọi `trienKhai`
   không có lô; ca Q1, Q3). Mà lúc làm sẵn đã xuất nguyên liệu một lần → trừ hai lần tới khi kiểm kê. Trái quyết định 28.11 KHO-GON-2 trong `QUYET_DINH_CHU_QUAN.md` ("pha từ gói chỉ trừ gói").
   Ngoài Phạm vi việc này, không sửa; hợp đồng và thư Chi Mai đã ghi cảnh báo. Đề xuất chat mở việc riêng.
4. Huỷ MÃ gift card rồi trả tiền mặt lại khách: không vào sổ két (Đối soát cũng không) — đã ghi trong hợp đồng, phải trừ tay.

## Chỗ vá → đột biến (`viec/DOC-BAO-CAO-3/dot_bien.py`, đối chứng xanh)
| Chỗ vá | Đột biến |
|---|---|
| `tien`, `locHo` | BV-TIEN-CUA · VS-TIEN-HO-DANG-BAN · VS-TIEN-HOAN-VE-HO-MOT · VS-TIEN-THU-NO-VE-HO-MOT · VS-TIEN-NAP-TAY-VE-HO-MOT · BV-TIEN-HO-NULL · VS-TIEN-DON-XOA-ROI-MAT · VS-TIEN-CHI-HO-MOT · VS-TIEN-THIEU-CACH-CK · VS-TIEN-DON-NAP-O-BAN · VS-TIEN-CHI-GIFT-LA-NAP · VS-TIEN-HOAN-DON-NAP-LA-NAP · VS-TIEN-BO-DONG-CHI-RA · VS-TIEN-DONG-RONG · VS-TIEN-RONG-CONG-TRA-RA · VS-TIEN-BO-CHAN-DEN |
| `sanVe` | BV-SAN-VE-CUA · VS-SAN-VE-TUAN-DEN · VS-SAN-VE-BO-SO-0 · VS-SAN-VE-MA-KHONG-KENH · VS-SAN-VE-BO-KHOANG |
| `giuKhach`, `chiaTienGoi`, `goiChuaLay` | BV-GIU-CUA · VS-GIU-NGAY-UTC · VS-GIU-TIEN-CA-THUONG · VS-GIU-GIFT-VAO-TK · VS-GIU-GIFT-CA-THE-DA-NHAP · VS-GIU-GOI-DA-KET-THUC · VS-GIU-GOI-THIEU-GOI-CUNG-DON · VS-GIU-GOI-DON-HUY · VS-GIU-GOI-DON-GIA · VS-GIU-GOI-KHONG-KEP |
| `monBo` | BV-MON-BO-CUA · VS-MON-BO-SOT-DO-VO · VS-MON-BO-GOP-KHAC · VS-MON-BO-CA-PHIEU-XUAT · VS-MON-BO-CA-BAN · BV-MON-BO-DO-PHA-BO · VS-MON-BO-SOT-NULL · VS-MON-BO-LAM-LAI-LA-KHAC · VS-MON-BO-DAU-NGUOC · VS-MON-BO-TRI-TUYET-DOI · VS-MON-BO-NGAY-XIN · VS-MON-BO-CHUA-DUYET · VS-MON-BO-BO-CHAN-DEN |
| câu trả lời Chi Mai, hợp đồng | VS-CONG-THUC-NUA-LUONG · BV-HOP-DONG-TIEN · BV-HOP-DONG-DEM-HAI-LAN |

Lần đầu 46/47: VS-GIU-GOI-THIEU-GOI-CUNG-DON SỐNG vì số của ca G5 bị làm tròn che (K3) → đổi 100.001 thành 100.003, chạy lại BẮT.

## Soát độc lập — lần 1: KHÔNG ĐẠT (bốn lỗi nhẹ ở hợp đồng và số đo; không lỗi tiền, không lộ dữ liệu, không ngoài Phạm vi)
Báo cáo của agent, rút các phần có kết luận (nguyên câu):
- L1 HOP_DONG_CHI_MAI.md:127 — chỉ sai màn đối chiếu (K1, K4): "Màn Đối soát không có ô đó. `giu_ho` chỉ hiện ở client/src/components/SoSach.jsx:39-43 … tức **Báo cáo › Sổ sách**. Con số thì đúng (cùng hàm `soSach`). Cùng khuôn: dòng 120 (câu bản 2 về `/vi`)."
- L2 HOP_DONG_CHI_MAI.md:33 — "số đo gần như không đo cửa mới" (K3): code mới 47.098 byte, code gốc 46.991 byte.
- L3 mục `/mon-bo` "Các lý do lệch đã biết" — thiếu món đổi kiểu kho, phiếu pha chế rất cũ `so_ra = null`; một gạch "phép kiểm vẫn khớp" nằm lẫn trong danh sách lệch (K1, K5).
- L4 HOP_DONG_CHI_MAI.md:30 — câu dặn kéo lại TỪ NGÀY ĐẦU chưa phủ các cửa phép kiểm tồn dùng (K4 tài liệu).
- K3 đạt (bài 3: gốc 4 đạt · 43 hỏng, vá 47/47, `--v2` 57/57 hạt 20261226; bài 1, bài 2 khớp bằng chứng; 4 đột biến chạy lại đều BẮT). K4 code đạt (6 / 6 câu con của `cauDongTienSo` đi qua `locHo`).
  K5 đạt (chín cửa bản 2 y hệt). Đường tiền đạt ("Không có công thức thứ hai. Lệch 0 đồng ở 56 lần so (tháng 12) và 40 lần so (ngẫu nhiên)"). P1 đạt. Đơn giản: gọn, đúng chỗ.
- NGHIỆM THU: 10/13 mục có bằng chứng · thiếu: đo cỡ kéo 7 ngày (L2) · chờ: `--day-du`, `cong.js chay`.
- NGHI NGỜ: (a) combo có phần giá 0 đồng trong đơn lấy gói; (b) `/giu-khach` gọi `soSach` chạy thêm câu két không dùng, chưa đo trên Turso.
- CHƯA SOÁT ĐƯỢC: xung đột với nhánh `viec/*` khác (chat xem lúc ghép, nhất là DONVI-1b); tốc độ và dữ liệu thật trên Turso.

Xử (vòng sửa 1, commit `a581578` và commit kế): L1 sửa cả hai dòng + tên ca G3 + thư; L2 phép đo nay lấy tuần CÓ dòng của từng cửa, thêm ca H8 "đủ 13 cửa ≥ 1 dòng" (đỏ trên gốc), số mới ≈ 52 KB;
L3 thêm hai lý do, tách gạch không phải lệch; L4 thêm câu dặn chung cho mọi phép kiểm "từ ngày đầu" + thư. Nghi ngờ (a): đã đọc `server/utils/combo.js` — phần chia nhỏ hơn 1 đồng bị chặn `COMBO_KHONG_HOP_LE`, nên không có dòng 0 đồng.
(b) giữ: dùng lại một hàm đúng hơn là viết câu thứ hai; ghi ở CHƯA KIỂM.

## Soát độc lập — lần 2: KHÔNG ĐẠT (hai lỗi nhẹ về chữ và số trong hợp đồng; `server/` không đổi từ lần 1)
- L5 hợp đồng ghi "mỗi dòng của bốn cửa bản 3 ≈ 130–170 byte": trừ 52 byte vỏ thì mỗi dòng ≈ 110–150 byte (K1 / K3).
- L6 còn sót một tên màn sai: "báo cáo Kênh sàn", menu thật là Báo cáo › Kênh bán (K4).
- Rất nhỏ: tên ca V16 bài 2 còn ghi "Đối soát"; "Món đổi kiểu kho" lệch cả hai chiều; thư thiếu "chưa huỷ mã" ở gift.
- L1–L4 đã sửa. H8 đỏ thật khi có cửa rỗng (gốc: 93 đạt · 8 hỏng), H8 và bài 3 không phụ thuộc ngày chạy. Bài 1 101/0, bài 2 69/69, bài 3 47/47 (hạt 4711), `--v2` 57/57 (hạt 20261227). Bốn đột biến chạy lại đều BẮT.
  Thư khớp ca thử T1, T4, S1, G2, G4, G5, M1, M8. NGHIỆM THU: 11/13 có bằng chứng, 2 chờ (`--day-du`, `cong.js chay`).

Xử (vòng sửa 2, commit `11c9a02`): sửa đủ năm điểm; mở menu thật (`Reports.jsx`, `Kho/index.jsx`) đối chiếu tên màn trong hợp đồng (còn sót hai chỗ, lần 3 bắt) → sửa thêm "Kho › Tồn" (bản 2) thành "Kho › Tồn kho". Không đổi code, không đổi phép kiểm nào.

## Soát bảo mật
Một agent độc lập chỉ đọc, theo `/soat-bao-mat`, trên `56d1406^..983ee27` (sau đó chỉ đổi chữ trong hợp đồng, thư và một tên ca). Lỗi trước lọc: 0 · sau lọc: 0. Báo cáo nguyên văn (hạ cấp tiêu đề):

### Security review: `viec/DOC-BAO-CAO-3` (`56d1406^..983ee27`)

**No HIGH or MEDIUM findings. No vulnerabilities to report (0 before filtering).**

This was a read-only review by reading code. I ran no tests and did not check production data. Runtime changes under `server/` and `client/` are only `server/chimai/duLieu.js` and `server/chimai/tinh.js`. The router, key handling and settings files are unchanged.

#### What was traced

##### 1. Authentication, method and path: no bypass
- `server/index.js:70-71` mounts `/api/chimai` before the shared `cors({origin:'*'})`, so these paths get no CORS headers.
- `server/chimai/duong.js:31-54` is one generic handler, and the new paths have no route of their own. The order is:
  - per-IP limit (`:32`)
  - `GET` and exact match on `T.CUA` (`:33-34`), otherwise 404
  - Bearer key (`:36-38`), otherwise 401
  - parameters (`:39-45`)
  - read (`:46`)
- The four new `CUA` entries (`tinh.js:21-26`) therefore get the same key check as the existing nine. `DOC[cua.cua]` (`duong.js:46`) is indexed by the allowlisted constant, not by the raw request path.
- `server/chimai/khoa.js:41-47` requires the `cmk_` prefix, compares SHA-256 hashes with `timingSafeEqual`, and accepts only the non-revoked key. Keys carry 32 random bytes (`:24`).
- The new functions only issue `SELECT`. The only write is the existing access-log insert, which uses bound values (`khoa.js:50-52`).

##### 2. Request parameters into SQL: no injection
- **`tu`, `den`**
  - `khoangNgay` (`server/kho/haoHut.js:131-139`) requires `^\d{4}-\d{2}-\d{2}$`, a strict round trip through `addDaysToDateString(x, 0) !== x`, `tu <= den`, and at most 366 days.
  - Array or object query values fail the strict comparison. `duong.js:43` passes only `tu` and `den`, so the `so_ngay` branch is unreachable.
- **`trang`** must match `^[1-9]\d{0,5}$` (`tinh.js:32`). It is used only for in-memory slicing (`:35-38`) and as a bound log value.
- **`/tien`** (`duLieu.js:226-245`)
  - `tu`, `den` and the household id are bound with `?` (`:223`, `:232`).
  - Text interpolated by `cauDongTienSo` (`server/utils/doiSoat.js:150-177`) is `cot`, `cachHoan`, `cach`, table and column names. All come from hard-coded `'cash'`/`'transfer'` and literals. `cotDon` is a literal supplied by that function.
  - Argument order matches placeholder order: `argsN` first, then the `loc` args (`:156`).
  - Household ids come from the database (`server/ho/duLieu.js:29-36`), not the request.
- **`/san-ve`** (`duLieu.js:248-251`) calls `chuyenTrongKhoang` (`server/kenh/duLieu.js:144-148`) with dates bound. `kenhId` is not passed.
- **`/giu-khach`** (`duLieu.js:254-263`) takes no date input.
  - `CON` is built from the constant predicate `DK_GOI_CON_DUNG` (`server/routes/packages.js:245`).
  - `soSach` (`doiSoat.js:330-365`) and `giftCard.soLieu` (`giftCard.js:244-264`) bind the server-generated date.
- **`/mon-bo`** (`duLieu.js:267-276`) binds the dates and incident codes. Its interpolated text is the constants `DA_DUYET` (`server/kho/duLieu.js:110`) and `SQL_DO_PHA_BO` (`server/kho/lamLai.js:25`).
- `sqlDonNap` / `sqlDonGift` (`server/utils/viKhach.js:67-69`) interpolate only fixed aliases and numeric constants.
- The extracted helper `chiaTienGoi` (`duLieu.js:144-154`) runs no SQL and adds no input path.

##### 3. Data leaving the system: matches the contract
- `theoTruong` (`tinh.js:41-44`, applied at `duong.js:48`) is an output allowlist. Extra columns from SQL cannot reach the response.
- **`/tien`**
  - `cauDongTienSo` internally yields `khoa` = `'s' || customer_phone` for manual top-ups.
  - The wrapper turns `khoa` into an inner `id` used only for the top-up test, and the outer query selects only `ngay, cot, SUM(n)` (`duLieu.js:234-235`). No phone or order id leaves SQL.
- **`/san-ve`**
  - The helper also reads `ghi_chu` (free text that could hold a customer name or phone), `nguoi` and `ten`. `sanVe` does not map them (`:249-250`), and the allowlist would drop them anyway.
  - `kenh` is `tien_to`, limited to 1–4 letters by `kiemTienTo` (`server/kenh/tinh.js:7`, `:39-42`), so it cannot carry personal data.
- **`/giu-khach`** returns one shop-wide aggregate row: no customer, wallet, package or gift-card identifier, and no gift code.
- **`/mon-bo`** returns the product id and catalogue name, a fixed category and a quantity. It returns no phiếu note, staff name, cost or order reference. Product names are staff-managed catalogue data already exposed by `/ban` and `/cong-thuc`.
- `dsHo` also loads household legal details (representative, tax code, address), but `tien` destructures only `id` (`:228`).
- None of the four new endpoints returns cost data. Shop-wide cash and transfer totals are the purpose of the approved endpoint and need the key.

##### 4. Errors and logs
- `duong.js:49-53` returns fixed text plus a code. The internal message goes only to the server log, with no key or Authorization header.
- The new code adds no logging.

##### 5. Secrets and personal data in committed files
- `cong_cu/thu_DOCBAOCAO3.js` generates its JWT secrets at run time and uses a temporary local database.
- Its PIN (`2468`), bank number (`0123456789`), names (`Khách Bí Mật`) and phones (`0937…`) look like obvious placeholders. The generated phones are sequential. I could not verify that none of these numbers belongs to a real person.
- Changes to `thu_DOCBAOCAO1.js`, `thu_DOCBAOCAO2.js`, `HOP_DONG_CHI_MAI.md`, `kiem_tra_truoc_khi_giao.js` and `viec/DOC-BAO-CAO-3/**` contain no key, token, credential or real customer record. The figures in the examples are labelled as test numbers.
- `dot_bien.py` runs subprocesses with an argument list, not a shell, on local developer input only.

##### 6. Repo-specific precedents (`tu_chay/lenh_soat_bao_mat.md`)

| Precedent | Result |
|---|---|
| Inbound webhook signature / replay | Not applicable: no webhook or receiving endpoint added |
| Trusting client-sent money, price or points | Not applicable: no amount is accepted from the client |
| Access to another person's order, points, wallet or package | None: no customer or order identifier is accepted or returned |
| Guessable short codes | None added; the key has 256 bits of entropy |
| Key, PIN, password or token leaked in responses, errors or logs | None found |

#### Conclusion
No concrete, exploitable vulnerability introduced by this branch was identified at the required confidence (≥ 0.8). There are no candidates for the filtering step.

SOÁT BẢO MẬT: ĐẠT

## Soát độc lập — lần 3 (HEAD f5c52dd): KHÔNG ĐẠT, chỉ còn lỗi NHẸ về chữ
"Không có lỗi tiền, không lộ dữ liệu, không ra ngoài Phạm vi. Code trong `server/` đạt."
- L7 hợp đồng chỉ tới "Báo cáo › Sản phẩm" (hai chỗ, câu cũ của bản 1 / 2) — POS không có màn này, số chỉ có ở `GET /reports/products` (K1, K4).
- L8 màn Đối soát kiểu Ngày không hiện chuyển khoản; dòng ví chỉ hiện kiểu Tháng → câu "bằng Đối soát" không nói xem ở kiểu nào (K1).
- L9 "phần khách đã trả thật" chưa đúng khi gói mua bằng tài khoản có thưởng nạp: `goi_chua_lay` gồm cả phần thưởng đã dùng (K1).
- Đọc lại bốn hàm `tien`, `sanVe`, `giuKhach`, `monBo`: không thấy lỗi tiền hay hình dữ liệu bị sót. Khối máy đọc BẰNG `tinh.CUA` ở cả 13 cửa. L5, L6 và ba điểm nhỏ đã sửa đúng.
- NGHIỆM THU: 11/13 có bằng chứng, 2 chờ cổng.

Xử (vòng sửa 3): sửa đủ L7–L9 trong hợp đồng và thư, đã đọc lại code từng điểm (`Reports.jsx`, `DoiSoat.jsx`, `server/routes/reports.js`, `utils/tienDaTra.js` `chiaDaTra` chia theo `total`). Lấy danh sách bằng `grep -n "›"` trên hợp đồng và thư:
12 chỗ, chỗ nào cũng có màn thật. Chỉ đổi chữ, không đổi code hay bài thử. Đã đủ ba vòng sửa, lần soát cuối chỉ còn lỗi nhẹ → theo LUAT 6.5 không gọi agent soát nữa.

## Bài học
**KHOÁ** (đã làm trong bài thử của việc này)
1. Phép đo cỡ phải có dữ liệu: ca H8 "đủ 13 cửa trong lần đo ≥ 1 dòng". Đã gây: số ≈ 47 KB đo trên bốn cửa rỗng mà bài vẫn xanh.
2. Ca chia tiền nhiều gói cùng dòng phải chọn số để đồng lẻ LỘ ra sau làm tròn: G5 (100.003). Đã gây: đột biến VS-GIU-GOI-THIEU-GOI-CUNG-DON SỐNG với số 100.001.
3. Sổ tiền còn mà đơn đã xoá hẳn: ca T9b, tiền phải về hộ 1 chứ không rơi khỏi mọi hộ.

**NGUYÊN TẮC** (đề xuất cho `KHUON_LOI.md`, ngoài Phạm vi, chưa làm)
1. K1 · Câu "bằng số ở màn Y" kiểm HAI điều: cùng hàm máy chủ, VÀ màn Y có hiện số đó ở đúng kỳ đang nói (kèm file giao diện). Đã gây: chỉ sai màn ba lần (Đối soát / Sổ sách, "Kênh sàn", "Báo cáo › Sản phẩm" không có thật).
2. K4 · Viết "đã đối chiếu MỌI X" thì lấy danh sách X bằng `grep` rồi đi từng dòng; chỉ sửa chỗ được nêu thì lần soát sau lại ra chỗ khác (đúng việc này: sót qua hai lần soát).

**BỎ**
- Ba bài đỏ ở bộ kiểm (BH-2, SAOLUU-DEM-1, ND-API-1): kho nông thiếu lịch sử, `git fetch -q --unshallow` là hết. Đã gặp y hệt ở DOC-BAO-CAO-2 → đề xuất: skill bước 1.3 tải đủ lịch sử NGAY khi kho nông, không đợi lệch hai phía.
- Lệnh bị người gác chặn: `nproc`, `pgrep`, `ps -eo` (cờ e), heredoc có chữ bí mật, `node … >`, SendMessage, công cụ bộ nhớ, `git ls-remote` — đều có lý do rõ, đã đổi cách làm hoặc bỏ qua.
- Dừng một lượt cổng đang chạy vì soát lần 3 bắt phải sửa hợp đồng: soát xong hẳn rồi mới chạy cổng.

## Báo cáo
VIỆC:        DOC-BAO-CAO-3 — cửa đọc Chi Mai bản 3 (chỉ đọc)
ĐÃ SỬA:      `server/chimai/tinh.js` — bốn cửa mới trong `CUA`, hàm thuần `goiChuaLay` (gọi `chiaGoi`)
             `server/chimai/duLieu.js` — bốn hàm đọc `tien`, `sanVe`, `giuKhach`, `monBo`; vế lọc hộ `locHo` một chỗ; tách `chiaTienGoi` khỏi `goi()` để dùng chung
             `HOP_DONG_CHI_MAI.md` bản 3, mục "Tiền mặt và tiền tài khoản", trả lời câu hỏi món pha có thành phần làm sẵn; sửa vài tên màn sai có từ bản 1 / 2
             `cong_cu/thu_DOCBAOCAO3.js` mới; bài 1, bài 2 sửa dòng danh sách + ca H8 + tên ca V16; `kiem_tra_truoc_khi_giao.js` thêm một dòng chạy bài · `thu_chi_mai.md` soạn sẵn
BÀI THỬ:     thu_DOCBAOCAO3.js trên bản chưa vá → ĐỎ 43 / 47; sau khi vá → 47 đạt · 0 hỏng (thêm `--v2`: 57 · 0) · đột biến 47/47, đối chứng xanh
             thu_DOCBAOCAO1.js trên bản chưa vá → ĐỎ 8 / 101; sau khi vá → 101 · 0 · thu_DOCBAOCAO2.js trên bản chưa vá → ĐỎ 2 / 69; sau khi vá → 69 · 0
ĐÃ RÀ K4:    sáu câu con của `cauDongTienSo` đều đi qua `locHo` · `chiaTienGoi` 2 chỗ gọi (`/goi`, `/giu-khach`) · `grep -n "›"` hợp đồng + thư → 12 dòng, đã đối chiếu menu thật
             KHÔNG đổi: chín cửa bản 2 (so từng dòng), khoá, trần lượt, nhật ký, màn Cài đặt, `client/`, cấu trúc CSDL, `server/utils/`, `server/routes/`, `server/ho/`, mọi đường ghi tiền
CHƯA KIỂM:   dữ liệu thật và thời gian kéo trên Turso (`/giu-khach` gọi `soSach` nên chạy thêm vài câu két không dùng tới)
             app Chi Mai đọc bản 3; ghép với DONVI-1b (`locHo`, `cauDongTienSo`) và các nhánh `viec/*` khác — người gác chặn `git ls-remote`
             phép so chín cửa cũ (`--v2`) cần cây code gốc nên không nằm trong `npm test` — đã chạy tay
             sau vòng sửa 3 (chỉ đổi chữ hợp đồng, thư) chưa có người soát độc lập đọc lại → chat soát thay
GIT:         xem `git log --oneline -2` ở câu trả lời
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 2 (đề xuất) · BỎ 3

### Đếm nghiệm thu
| Mục của phiếu | Bằng chứng |
|---|---|
| Bài 3 đỏ trên gốc → xanh | `bang_chung_do.txt` 43 đỏ / 47 |
| Đột biến VS- + BV- từng vế, có đối chứng | `dot_bien.py` 47/47 |
| K5 chín cửa bản 2 y nguyên | `--v2` 10 ca, 57/57 |
| Số tính tay một ngày đủ hình, hai hộ, đơn hộ 1 hoàn lúc hộ 2 bán | T1–T9b, T13 |
| Σ hai hộ = Đối soát | T10 (56 lần so) |
| Ngẫu nhiên ≥ 300 đơn, in hạt, sai 0 đồng | N1, N2 (364 đơn, 40 lần so) |
| Không SĐT, tên khách, từng đơn | C1; B2 của bài 1 |
| Trần, trang, 366 ngày, nhật ký, 401 / 404 | bài 1: C2, C4, H3, H4, A8, A9 |
| Đo cỡ một lần kéo 7 ngày đủ mọi cửa | H8: ≈ 52 KB, trong đó danh mục 500 nguyên liệu ≈ 46 KB; nhật ký ≈ 61 byte |
| Bài 1, bài 2 xanh | 101 · 0 và 69 · 0 |
| `npm test -- --day-du`, cổng `chay` | mục Cổng dưới |
| `thu_chi_mai.md` soạn sẵn | có: bốn cửa, nghĩa từng trường, ví dụ số |
| Soát bảo mật | ĐẠT, 0 lỗi |

## Cổng (HEAD f548b384, cây sạch)
· A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 1043 s / trần 1800 s
✓ CỔNG CHẠY ĐẠT

## Chat POS bàn 54 soát và ghép main (27.12)
Đọc toàn bộ thay đổi `server/chimai/`: không thấy lỗi; số tiền đều gọi hàm có sẵn của Đối soát, gift card, gói. Ghép main sau PR #281–#284 (tab Khách, hẹn giờ, combo): không vướng.
Chạy lại trên bản ghép 10ee259a: DOCBAOCAO1 101, DOCBAOCAO2 69, DOCBAOCAO3 47; 0 hỏng. Bộ kiểm đầy đủ do cổng GitHub chạy ở PR.
DONVI-1b gộp sau: `locHo` ở đây đọc hộ của ĐƠN như két theo hộ; két từng hộ (`/ket`) làm ở việc sau.

SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 10ee259a
