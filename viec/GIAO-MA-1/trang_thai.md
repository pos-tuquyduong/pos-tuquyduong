# GIAO-MA-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026, lần đầu)
- Nhánh: `viec/GIAO-MA-1`. Cây sạch lúc đầu. `git fetch origin viec/GIAO-MA-1` xong; HEAD và FETCH_HEAD cùng `9efbd48` → không cần kéo.
- Hai SHA: `9efbd48` · `9efbd48`
- `git log --oneline -3`:
  - `9efbd48 PHIEU: GIAO-MA-1 — kho ma giam phi Ahamove, tu gan khi tien mon >= nguong, cho khach / quan giu (Opus, cho duyet ke hoach, sau GIAO-MA-TAI-1) — chu quan duyet mau 03.12 14:40 — chat ban 45`
  - `883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2`
  - `e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2`
- Thấy commit `PHIEU: GIAO-MA-1` (đầu tiên, `9efbd48`).
- Phiên chạy model cấu hình `claude-sonnet-5-5` (phiếu soạn cho Opus): ghi để chat soát biết nếu kết quả khác tay.

## Bước 1 (lần `tiep`, 04.12.2026 tối) — sau khi chat bàn 46 ghép main
- Nhánh `viec/GIAO-MA-1`. Cây sạch. HEAD lúc mở lại: `ba946ffd` (chat đã ghép main `eb5eab8c` có GIAO-MA-TAI-1 #142 vào nhánh, rồi hai commit PHIEU trả lời câu hỏi). Khi push thì remote đã có thêm `e5ab82b9` (PHIEU: chốt tên trường /api/kh) → **hai phía lệch**, xem mục Câu hỏi, câu B.
- `git log --oneline -3` lúc mở lại: `ba946ffd PHIEU: GIAO-MA-1 — tra loi Cau hoi 1 …` · `0afcf28b PHIEU: GIAO-MA-1 — chat ban 46 tra loi Cau hoi 2 + 3 …` · `df787997 Merge origin/main (eb5eab8c …) vao GIAO-MA-1`.
- **Cơ sở "duyệt kế hoạch":** phiếu ghi "Chờ duyệt kế hoạch", nhưng không có commit duyệt riêng. Máy làm tiếp dựa vào: (1) chat bàn 46 trả lời cả ba câu hỏi và nêu rõ cách làm (A+B ghép, thêm 4 file Phạm vi), (2) chủ quán 18:36 chốt kiểu giảm / kiểu lượt, (3) lệnh `/lam-viec GIAO-MA-1 tiep`. Nếu chủ quán muốn duyệt lại kế hoạch thì xem `ke_hoach.md` đầu file (mục "Cập nhật 04.12").
- Model phiên: cấu hình `claude-sonnet-5-5` (phiếu soạn cho Opus).
- Lệnh bị người gác chặn trong phiên (đã làm theo hướng dẫn, không lách): `git merge` / `git pull` không `--ff-only` (GIT-LENH / GIT-KEO) · `git worktree` (GIT-LENH) · chạy file bài thử chứa cụm bí mật khi chưa commit (B-BIMAT-CHU) · lệnh gộp / chuyển hướng / vòng `for` / `sed -i` (B-PHANTICH, B-CHUONGTRINH, SED-I) · `cd client && npm run build` phải đứng một mình (B-CD-VITRI).

## Tiến độ
- Bước 2–7 xong: kế hoạch, bài thử `thu_GIAOMA1.js` (94 ca; trên gốc 18 đạt / 76 hỏng), code server + client + dist, hợp đồng `/api/kh` v33 (số tạm), `dot_bien.py` 68/68 BẮT (đối chứng xanh).
- Bước 8 `/ra-soat`: vòng 1 KHÔNG ĐẠT (6 điểm, đã sửa) → vòng 2 KHÔNG ĐẠT (nhẹ: hồ sơ lệch code + 8 đột biến SỐNG, đã sửa) → vòng 3 KHÔNG ĐẠT (xem `## Soát độc lập`: không lỗi tính tiền sai trong code; 5 khoảng trống bài thử ở chỗ đụng tiền + 1 lỗi 500 nhẹ + hồ sơ lệch + Câu C sai tiền đề) → **vòng sửa 3 xong**: thêm 11 ca [S3], 11 đột biến, vá `kiemMucGiam`, viết lại hồ sơ.
- Hết 3 vòng soát: KHÔNG gọi soát lần 4 (luật 6.5). Phần còn lại cần chủ quán: Câu hỏi C (thẻ / gói có tính vào ngưỡng không) — đụng tiền nên máy không tự quyết. Các sửa của vòng 3 CHƯA có người soát độc lập nào đọc lại: chat soát thay cần đọc `git diff 7f2f44af HEAD`.
- Sau đó: 8b `/soat-bao-mat`, cổng chạy, báo cáo 7 mục.

## Câu hỏi
A. **Dòng "Mã Ahamove −X" trên BILL IN chưa làm.** Cần sửa `client/src/utils/hoaDon.js` và `server/routes/hoaDon.js` — hai file NGOÀI Phạm vi. Dữ liệu đã sẵn (`giaoTrenHoaDon` trả `giam_aha`, ca `B3 bill` trong `thu_GIAOMA1.js` kiểm). Tiền trên bill vẫn đúng (phí khách trả = `shipping_fee`), chỉ thiếu dòng giải thích. **Đề xuất:** thêm hai file đó vào Phạm vi ở việc nhỏ kế tiếp.

B. **Không push được.** Remote `origin/viec/GIAO-MA-1` có `e5ab82b9` (chỉ sửa `phieu.md`, +3 dòng: tên trường /api/kh — máy đã dùng đúng các tên đó), HEAD máy có ~45 commit chưa lên; hai phía lệch. Người gác cấm `git merge` và `git pull` không ff-only nên máy dừng, KHÔNG force-push, KHÔNG lách. **Cần chủ quán / chat:** gộp `e5ab82b9` vào nhánh (hoặc cho máy cherry-pick) rồi push — mọi commit của máy nằm sẵn trong HEAD cục bộ.

C. **Ngưỡng 100.000đ có tính tiền mua gói / thẻ trong cùng đơn không?** SỰ THẬT ở code (đã đọc lượt này): ngưỡng tính trên `subtotal − flash − hạng − mã giảm − voucher món` (`server/routes/orders.js:894`), mà `subtotal` đã gồm CẢ tiền mua gói (`orders.js:533`), thẻ hạng (`:569`) và gói nạp (`:590`; nạp không được kèm đơn giao — `:272`). Nghĩa là đơn giao có "mua gói / thẻ ≥ 100.000đ" được gắn mã dù tiền MÓN nhỏ. (Bản ghi trước của máy nói "KHÔNG cộng thẻ / gói" là SAI — đã sửa lúc soát vòng 3.) Phiếu ghi "tiền món thực tế". **Đề xuất:** loại tiền gói / thẻ khỏi ngưỡng (chỉ tính món thường) vì mã nhằm kéo khách mua món — sửa một dòng ở `orders.js` + 2 ca (có ca "mua gói rồi lấy hàng ngay" mà món đủ ngưỡng thì VẪN nhận mã, K5). Máy chưa tự đổi vì là quyết định tiền và chưa có ca thử cho luồng này (vòng 3 báo: lỗ bài thử, chưa chạy thử thật).

D. **Mã bị Ahamove từ chối (bất kỳ 4xx trừ 408 / 429) bị đánh dấu hỏng VĨNH VIỄN.** Một lần từ chối có thể là lỗi của MỘT chuyến (vd địa chỉ ngoài vùng của mã), không phải mã hỏng thật. Khách App tự gọi được báo phí (trần 20 lần / giờ) nên có thể vô tình làm cháy tới 3 mã mỗi lần nếu Ahamove từ chối vì lý do riêng của địa chỉ. Máy theo phiếu "mã hỏng → thử mã kế". **Đề xuất:** giữ như vậy cho đợt đầu (an toàn tiền: không dùng lại mã đáng ngờ); nếu quán thấy mất mã oan thì thêm nút "gỡ hỏng" ở Cài đặt › Giao hàng. `promo_code` thật với Ahamove vẫn CHƯA KIỂM.

## Phát hiện
- `server/utils/giaoHang.js` đã ~900 dòng (> 500). Khối kho mã (`docKhoMa … nhaMa`, ~150 dòng) nên tách thành `server/utils/maAhamove.js`; phiếu không cho thêm file mới nên chưa tách. Khối này đã đặt TRƯỚC mục "Ô địa chỉ" để bài thử hợp đồng (`thu_HOPDONG_KH.js`) không quét nhầm.
- Chưa có giao diện **xoá / vô hiệu từng mã** (chỉ thêm). Mã nhập nhầm chỉ tự "hỏng" khi Ahamove từ chối.
- `giam_ma_ahamove` ở `/giao/bao-phi` là số "NẾU đơn đủ ngưỡng" (báo phí chưa biết giỏ) — App KH nên hiện sau khi có báo giá `giam[]`.
- **Bản sao lưu (`backup.js`) chứa mã đầy đủ** (cả bản tự động đêm) — mã là bí mật thương mại; tải bản sao lưu chỉ chủ quán (`backup.js:327,389`), file cần giữ riêng tư như các bảng tiền khác.
- Quán giữ + voucher ship: `duocGiam` tính theo `phi_goc` (phí báo trước mã), không theo phần voucher đã bù — nếu chủ quán muốn cách tính khác thì quyết sau (ca S3 khoá cách tính hiện tại: chênh thường 12.500).
- "Tìm lại" (huỷ chuyến cũ rồi tạo chuyến mới cùng mã) có thể khiến Ahamove tính mã hai lần — CHƯA KIỂM; nếu từ chối thì rơi nhánh `ma_hong` (quán bù).
- Bài cũ `thu_KHMUA2.js` / `thu_GIAOTOADO1.js` chỉ được thêm trường vào danh sách trắng (luật 6.7, vẫn so BẰNG); bản mới ĐỎ trên gốc, bản cũ ĐỎ trên code mới → là bài sửa thường (luật 6.8 / 6.9), không ghi `## Bài thử cũ sửa`. `thu_UUDAI1` không đổi: chỉ sửa `orders.js` để còn MỘT chỗ gọi `tinhUuDai` (bài vẫn 88 đạt).
- Migration 051 đã chạy trên DB dev của phiên này; trên Turso thật chạy ở lần khởi động đầu sau deploy (chỉ THÊM bảng / cột, tự sao lưu — CHƯA KIỂM trên Turso thật; `changes` của `INSERT…SELECT` chỉ thử trên libsql file).
- Báo phí có mã có thể gọi Ahamove tới 1 + 3 lần (1 lần không mã + tối đa 3 mã thử); quán ít đơn nên chấp nhận được — nếu Ahamove giới hạn tần suất thì hạ `MA_THU_TOI_DA` ở `giaoHang.js`.
- `danMa` (dán danh sách) và `nhieuLuotMa` bắt lỗi UNIQUE khi hai người cùng thêm một mã → 409 `MA_DA_CO`: cuộc đua hai yêu cầu cùng lúc KHÔNG ép được từ ngoài nên CHƯA có ca thử / đột biến cho nhánh bắt này (đã bỏ đột biến `BV-trung-hai-nguoi` vì lúc đỏ lúc xanh). Ca "hai đơn tranh lượt cuối" (`Promise.all`) có thể ra [200, 200] nếu đơn 1 chốt xong trước khi đơn 2 tính thử — chưa thấy đỏ chập chờn trong các lần chạy khung đột biến, nhưng chưa chạy lặp ≥ 3 lần riêng.
- Cổng của dòng map lỗi App `MA_AHA_DA_HET` trong `server/routes/kh/loi.js` do `thu_HOPDONG_KH.js` giữ (đổi tên mã trong bảng LOI → đỏ "42 mã đều trong ma_loi", đã thử tay), không phải `thu_GIAOMA1.js`; đường App thật chỉ ép được qua giả lập (monkeypatch `giuMaChoPhien`), cuộc đua thật CHƯA KIỂM.
- Bảng kho (`docKhoMa`) sắp "hết hạn trước" nên khi kho > 1000 dòng thì 1000 dòng đầu có thể toàn mã hết hạn và bảng ở `KhoMaAhamove.jsx` không hiện mã còn dùng được (tổng `con` vẫn đúng, đếm bằng truy vấn riêng). Chỉ trình bày; chưa vá vì kho thực tế ít hơn nhiều.
- Thẻ Giao hàng `GiaoHang/index.jsx:138` hiện "quán bù phần mã {giam_aha}" lấy số danh nghĩa; số bù thật là `quan_bu_ma` (`giaoHang.js`, hàm `quanBuMa`) có thể khác khi Ahamove tính lệch. Chỉ hiển thị.
- Nhật ký `HOP_DONG_API_KH.md` ghi v33 là số TẠM — chat đánh lại số khi gộp (sau XOA-TK-1 / THONG-BAO-1 / WALLET-1 / DONG-Y-1).

## Bảng chỗ vá → đột biến (`viec/GIAO-MA-1/dot_bien.py`, chạy: `python3 viec/GIAO-MA-1/dot_bien.py`)
Đối chứng (bản chưa đột biến): XANH 94 đạt · 0 hỏng. Kết quả: **68 đột biến · BẮT 68 · SỐNG 0 · HỎNG 0 · LẠC 0**.

| Chỗ vá | Đột biến (tên nguyên) |
|---|---|
| quyền dán mã (`chiQuanLy`) | `BV-cua-dan-quyen` |
| che mã nhân viên thường | `BV-che-ma`, `VS-che-ca-quan-ly` |
| nhắc sắp hết (≤ 5) | `VS-sap-het-nho-hon`, `VS-sap-het-nguong-6` |
| hạn dùng chung (hết ngày) | `VS-han-qua-ngay` |
| giành lượt một câu + `changes` | `BV-giu-luot-dieu-kien`, `VS-giu-luot-bo-changes`, `BV-ma-het-409` |
| giữ mã cho phiên / chốt → dùng | `BV-giu-cho-phien`, `VS-giu-khong-xet-phien`, `BV-chot-chuyen-dung` |
| ngưỡng + công tắc | `BV-nguong`, `VS-nguong-lon-hon`, `VS-nguong-bo-cong-tac`, `BV-cong-tac-bao-phi` |
| hết hạn trước dùng trước | `VS-het-han-truoc` |
| nhả mã huỷ / xoá / hoàn / đã gọi xe | `BV-nha-huy`, `BV-nha-xoa`, `BV-nha-hoan`, `VS-nha-ca-da-goi-xe` |
| mã hỏng, thử mã kế (tối đa 3) | `BV-danh-dau-hong`, `VS-hong-ca-khi-ban`, `VS-thu-4-ma` |
| mức giảm (chênh / khai / trần / không vượt phí) | `BV-chenh-ahamove`, `VS-giam-vuot-phi`, `VS-bo-tran-phan-tram` |
| thứ tự trừ + chế độ quán giữ | `VS-voucher-ship-truoc-ma`, `VS-voucher-so-cu`, `BV-quan-giu-khong-tru`, `VS-quan-du-lan-phan-giam` |
| gọi xe: thử lại không mã, quán bù | `BV-thu-lai-khong-ma`, `VS-thu-lai-moi-loi`, `BV-ma-hong-goi-xe`, `VS-quan-bu-sai-che-do` |
| App KH `giam_ma_ahamove` (báo phí) | `BV-app-giam-ma` |
| soát vòng 1 — chốt phiên giữ chế độ lúc giữ; hết hạn nhả; mã hỏng không thử lại | `VS-chot-doc-cai-dat`, `BV-che-do-luc-giu`, `VS-giu-bo-het-han`, `VS-hong-thu-lai` |
| soát vòng 1 — chốt muộn mất mã (quán bù); không thử mã khi quá km; kho > 1000; mã ngắn; mã hỏng trước gọi xe | `BV-chot-muon-du-luot`, `VS-chot-muon-khong-danh-dau`, `VS-thu-ma-truoc-km`, `VS-kho-cat-1000`, `BV-che-ma-ngan`, `VS-ma-hong-truoc-goi-xe` |
| soát vòng 2 — App báo giá `giam[]` / `phi_giao` / `cach_nhan` | `BV-app-giam-dong`, `VS-app-giam-co-ma`, `VS-app-phi-giao-thieu-ma`, `VS-app-cach-nhan-bo-ma` |
| soát vòng 2 — App đặt đơn 409 `MA_AHA_DA_HET` | `BV-app-ma-het-khong-chuan` |
| soát vòng 2 — dọn đơn thử + dải sắp hết | `BV-don-thu-khong-tra-ma`, `BV-dai-sap-het-khong-tra`, `VS-dai-sap-het-tat-van-tra`, `VS-dai-sap-het-dem-ca-het-han` |
| soát vòng 2 — Đối soát `giam_khach` (chỉ đơn xong + chế độ cho khách) | `VS-doi-soat-khach-dem-ca-quan-giu`, `VS-doi-soat-khach-dem-don-chua-xong` |
| soát vòng 3 — ngưỡng tính SAU hạng / voucher món / flash (mỗi thành phần một đột biến) | `VS-nguong-bo-hang`, `VS-nguong-bo-voucher-mon`, `VS-nguong-bo-flash` |
| soát vòng 3 — quyền `/ma-aha/nhieu-luot` | `BV-nhieu-luot-cua` |
| soát vòng 3 — chênh thường ở TỪNG chỗ gọi `chenhRieng` (thẻ Giao hàng, `quan_bu`) | `VS-the-giao-hang-chenh-tho`, `VS-doi-soat-quan-bu-tho` |
| soát vòng 3 — nguồn giảm ở chuyến + Đối soát | `BV-chuyen-khong-ghi-nguon`, `VS-doi-soat-theo-ahamove`, `VS-doi-soat-theo-khai` |
| soát vòng 3 — dải sắp hết ở màn Giao hàng không cắt 1000; hạn ngày không có thật | `BV-dai-sap-het-cat-1000`, `BV-han-ngay-khong-co` |

Lần chạy đầu 31/35 BẮT; 3 SỐNG (hạn đúng hôm nay, tắt công tắc giữa chừng, Ahamove bận lúc tạo chuyến) + 1 LẠC (tên ca) → đã thêm 3 ca thử + sửa mẫu, chạy lại đủ 35/35.
Vòng 2: lần chạy đầu 55/58 (1 SỐNG: dòng map `MA_AHA_DA_HET` ở `loi.js` — cổng thật là `thu_HOPDONG_KH.js`, nên bỏ khỏi bộ này; 2 LẠC: sai mẫu tên ca); đã sửa → 57/57.
Vòng 3: 11/11 BẮT ngay lần chạy đầu (người soát tự dựng các đột biến SỐNG; máy dựng lại bằng tên riêng); cả bộ 68/68, đối chứng xanh.
Đã BỎ `BV-trung-hai-nguoi` (hai người cùng thêm một mã): không ép được cuộc đua từ ngoài, lúc đỏ lúc xanh — ghi CHƯA KIỂM, không đếm là phép.

## Soát độc lập (`/ra-soat`)
- **Vòng 1 — KHÔNG ĐẠT (tóm tắt, không phải nguyên văn: bản gốc mất khi ngữ cảnh bị nén):** 6 điểm — sổ voucher ship ghi số tính trên phí gốc; chốt phiên đọc cài đặt HIỆN TẠI thay vì chế độ lúc giữ; `thuMa` chạy trước kiểm quá km; kho > 1000 dòng bị cắt ở "còn"; mã ngắn không che; mã đánh hỏng trước gọi xe vẫn gửi cho Ahamove. Đã sửa hết, có ca + đột biến.
- **Vòng 2 — KHÔNG ĐẠT (nhẹ; tóm tắt):** "Mình không tìm thấy lỗi sai tiền trong code. 6 điểm vòng 1 máy đã sửa đều ĐÚNG … KHÔNG ĐẠT vì hồ sơ lệch với code và vì có 8 đột biến SỐNG ở đường App KH, Đối soát và dọn đơn thử." Đã sửa hết (ca [S2], 11 đột biến, `tomTatMa`, `danMa`).
- **Vòng 3 — KHÔNG ĐẠT — báo cáo NGUYÊN VĂN của người soát độc lập:**

```
KHÔNG ĐẠT

Tóm tắt: code đường tiền (giành lượt một câu + `changes`, nhả mã ở 3 đường, chốt phiên, chế độ cho khách / quán giữ, hợp đồng /api/kh, dist) đọc ra đúng và tôi không tìm được lỗi tính tiền làm sai số trong luồng thường. Nhưng còn lỗ lớn ở bài thử và hồ sơ ở các chỗ đụng tiền / bảo mật, và một hành vi tiền mà hồ sơ nói ngược với code. Theo luật 6.5 (còn lỗi tiền / bảo mật) thì không được "vòng sửa 4 im lặng": phải ghi `## Câu hỏi`.

Đã chạy lượt này: `node cong_cu/thu_GIAOMA1.js` = 83 đạt · 0 hỏng. `node kiem_tra_truoc_khi_giao.js --day-du` (đứng một mình) = PASS 169 · FAIL 0 · CẢNH BÁO 1, nên P1 (dist so với src) sạch. `dot_bien.py --liet-ke` = 57 tên. Chạy lại 6 đột biến của vòng 2 (`VS-app-giam-co-ma`, `BV-don-thu-khong-tra-ma`, `VS-dai-sap-het-dem-ca-het-han`, `VS-doi-soat-khach-dem-don-chua-xong`, `BV-app-ma-het-khong-chuan`, `VS-kho-cat-1000`) = 6/6 BẮT, đối chứng xanh. Các đột biến vòng 2 đưa đúng lỗi cũ trở lại và ca bắt đúng tên ca nói. Phần máy tự khai đúng ở đó.

LỖI TÌM ĐƯỢC:
1. NẶNG · `server/routes/orders.js:894-895` — ngưỡng 100.000đ tính trên `subtotal - flashDiscountAmount - tierDiscountAmount - finalDiscountAmount - giamVoucher`. Chỉ thành phần "mã giảm %" có ca (`thu_GIAOMA1.js:209-211`). Tôi tự chạy 3 đột biến bỏ lần lượt `tierDiscountAmount` / `giamVoucher` / `flashDiscountAmount` bằng chính khung `dot_bien.py` (scratchpad `moi_dot.py`): cả 3 đều SỐNG, bài vẫn 83/83 xanh. Hạng thẻ, voucher món và flash đều không có ca. Ngưỡng là quy tắc tiền cốt lõi của B1. Kế hoạch mục 9 hứa ca "SAU hạng / mã / voucher món" mà chỉ làm 1 trong 4. Khuôn K3 (K3 nói "ca ngay trên + ngay dưới", "luôn cài đột biến nới phép").
2. NẶNG · `orders.js:533,569,590` cộng giá gói / thẻ / nạp vào `subtotal`, rồi `orders.js:894` đưa nguyên vào ngưỡng. Tôi không thấy chặn nào giữa chừng: grep `giao` ở `orders.js` chỉ có chặn nạp ở dòng 272. Vậy đơn giao có `package_buy` / `membership_buy` ≥ 100.000đ tiền thẻ sẽ được gắn mã, dù tiền món nhỏ. `trang_thai.md:38` (Câu hỏi C) khẳng định "máy KHÔNG cộng thẻ/gói" — ngược với code. Không có ca nào cho luồng này. Đây là kết luận đọc code; tôi chưa chạy được (xem CHƯA SOÁT ĐƯỢC). Khuôn K1 (hồ sơ nói sai code, và câu hỏi gửi chủ quán dựa trên tiền đề sai) + K5 (luồng "mua gói rồi lấy hàng ngay" đi qua điều kiện mới mà không liệt kê).
3. NẶNG (khoảng trống bài thử bảo mật) · `server/routes/giao-hang.js:35` — `POST /ma-aha/nhieu-luot ... chiQuanLy`. Chỉ `/dan` có ca nhân viên thường 403 (`thu_GIAOMA1.js:163`) và đột biến `BV-cua-dan-quyen`. Tôi bỏ `chiQuanLy` của `/nhieu-luot` (`M-nhieu-luot-cua`): SỐNG, 83/83 xanh. Code hiện đúng, nhưng lúc nào bỏ chiQuanLy thì nhân viên thường tự thêm mã bịa kèm số "khai" giảm tuỳ ý (nhánh `khai` ở `giaoHang.js:~205` áp số khai khi Ahamove báo phí bằng nhau hoặc thiếu số). Khuôn K4 (hai route cùng khuôn, chỉ một cái có ca + đột biến).
4. NẶNG (Đối soát) · `giaoHang.js:810` (`danhSach`) và `giaoHang.js:880` (`quan_bu`) dùng `chenhRieng`. Đột biến `VS-quan-du-lan-phan-giam` chỉ sửa định nghĩa chung (`:867`). Tôi thay riêng từng chỗ gọi bằng `c.chenh` thô: `M-danh-sach-chenh-tho` SỐNG, `M-doi-soat-quan-bu-tho` SỐNG (riêng `quan_du` ở `:881` thì BẮT). Ca quán giữ chỉ có `chenh = -5000` nên `max(0, …)` che mất sai lệch ở `quan_bu`. K4 nói "gom về hàm chung → mỗi CHỖ GỌI là chỗ vá riêng"; hồ sơ (`ke_hoach.md:11`) tự khen "MỘT hàm dùng ở hai chỗ" mà không khoá từng chỗ.
5. NẶNG (Đối soát) · `giaoHang.js:413` (`ma ? bp.nguon_giam : null` ghi lên chuyến) và `giaoHang.js:887` (`theo_ahamove` / `theo_khai`). Phiếu (Trả lời bàn 46, Câu 1) bắt buộc "ghi vào đơn nguồn số giảm (ahamove / khai) để Đối soát tách". `nguon_giam` chỉ được kiểm trên hàng báo phí (`thu_GIAOMA1.js:319,350,352,354`), không kiểm trên chuyến hay trong Đối soát. Hai đột biến `M-ghi-nguon-chuyen` và `M-nguon-giam-doi-soat` đều SỐNG.
6. NHẸ · `giaoHang.js:127-130` (`tomTatMa`): vòng 2 sửa để không cắt ở 1000 dòng, nhưng ca "kho 1.002 dòng" (`thu_GIAOMA1.js:515-519`) chỉ gọi `GET /ma-aha` (`docKhoMa`), không gọi `GET /giao-hang`. Tôi dựng đột biến "tomTatMa cộng trên LIMIT 1000" (`M-tomtat-cat-1000`): SỐNG. Bảng đột biến `VS-kho-cat-1000` chỉ canh `docKhoMa`. Khuôn K3/K4.
7. NHẸ · `viec/GIAO-MA-1/trang_thai.md` — hồ sơ lệch hơn cả trước:
   - dòng 25 là tiêu đề hỏng "## Câu hỏi` câu B.";
   - dòng 25-33 lặp lại hai mục "Bước 1 lần tiep" và "Tiến độ" với số cũ ("61 ca", "35/35") mâu thuẫn dòng 21 / 56 (83 ca, 57/57);
   - dòng 23 nói vòng 3 "chép NGUYÊN VĂN ở mục `## Soát độc lập` bên dưới" nhưng file không có mục đó (`grep '^## '`: chỉ có Bước 1, Tiến độ ×2, Câu hỏi, Phát hiện, Bảng chỗ vá, Bộ kiểm);
   - Câu hỏi C (dòng 38) sai tiền đề như mục 2;
   - `ke_hoach.md:22` còn dòng "chưa nên làm code cho tới khi chat POS trả lời".
   Khuôn K1.
8. NHẸ · `giaoHang.js:140` — `new Date(b.han + 'T00:00:00Z').toISOString()` ném RangeError với ngày dạng đúng mẫu nhưng không có thật như "2026-13-45" (tôi đã chạy node xác nhận) → `boc/loiGhi` trả 500 thay vì 400 `HAN_MA_SAI`. Chỉ quản lý / chủ quán gọi được, không đụng tiền.
9. NHẸ · tên ca nói một đằng, kiểm một nẻo (K3):
   - `thu_GIAOMA1.js:596-597` "không có phiên / đơn mồ côi" chỉ so số `pos_orders` với `soDonTruoc`, không đếm `pos_phien_thanh_toan`.
   - `thu_GIAOMA1.js:~538` "hai người cùng thêm một mã nhiều lượt → 409" thực ra chỉ chạy tiền kiểm `SELECT` (`giaoHang.js:~184`), không chạm nhánh bắt UNIQUE (`trang_thai.md:51` đã thừa nhận chưa kiểm, chấp nhận được).
   - A1 "chỉ owner / manager sửa" (`ke_hoach.md` bảng mục 5) không có ca nhân viên thường `PUT /settings` → 403.
10. NHẸ · `giaoHang.js:117` `docKhoMa`: `ORDER BY (m.han IS NULL), m.han ... LIMIT 1000` đặt mã hết hạn lên đầu → kho > 1000 dòng thì bảng ở `KhoMaAhamove.jsx` có thể không hiện mã còn dùng được (tổng `con` vẫn đúng). Chỉ trình bày.
11. NHẸ · `GiaoHang/index.jsx:138` thẻ hiện "quán bù phần mã {giam_aha}" lấy số danh nghĩa; số bù thật là `quanBuMa` (`giaoHang.js:~870`) có thể khác khi Ahamove tính lệch. Chỉ hiển thị.

K4 đã rà: mọi đường nhả mã (huỷ `chotHuyGiao` :450 · xoá `xoaDonGiao` :465 · hoàn `dongChuyenKhiHoan` :475) = 3/3 đã xử lý. Chỉ `orders.js:1780` đặt `cancelled` và `refunds.js:166` đặt `refunded`, không có đường thứ tư. `aha.baoPhi` có 3 chỗ gọi, `aha.taoChuyen` 1 chỗ (`giaoHang.js:202,324,601`); cả hai hàm đã nhận `maKm`. Chỗ tính "gốc phí = shipping_fee + giam_ship" có `donApp.js:278` đã cộng `giam_aha`, `BanHangMoi.jsx:470` đã cộng; bill `routes/hoaDon.js:118` (ngoài Phạm vi, Câu A đã biết) chỉ thiếu dòng giải thích, tổng vẫn đúng. Backup: `backup.js:327,389` owner-only + `/tu-dong` khoá riêng, khớp chú thích dòng 128 ("chỉ chủ quán tải được"), có nhắc rằng bản tự động đêm cũng chứa mã đủ chữ (đã có trong Phát hiện).

K5: luồng hợp lệ đã kiểm trong bài: tắt công tắc, kho trống, ngưỡng không đạt, đơn tự lấy, mã hết hạn đúng hôm nay, đổi cài đặt giữa chừng phiên, chốt muộn mất mã, mã hỏng trước lúc gọi xe. Luồng chưa có ca: đơn giao kèm thẻ / gói / nạp (lỗi 2) và đơn có hạng / voucher món / flash (lỗi 1).

Đường tiền (mục 5 của yêu cầu): server không tin số client nào. Phí lấy từ `pos_giao_bao_phi` (`giam_aha` ghi bởi `thuMa`, `giaoHang.js:~198-214`), `maChoDon` (`:~216`) dùng `Math.min(bp.giam_aha, bp.phi)`. Lượt giành bằng một câu `INSERT…SELECT … CON_LUOT` + `changes === 1` (`giuLuot`, `:~236`) trong cùng giao dịch tạo đơn / phiên; `chuyenGiuSangDung` kiểm đủ lượt trong chính câu `UPDATE`. Mã đủ chữ chỉ trả cho `laQuanLy` (`giaoHang.js:59,115`); nhân viên thường thấy che giữa; App KH chỉ thấy số; log không có mã (ca Q1 xanh).

NGHI NGỜ:
- `giaoHang.js:~204` (`thuMa`): Ahamove 4xx (trừ 408/429) → `UPDATE … hong = 1` vĩnh viễn, kể cả mã nhiều lượt. Khách App tự gọi được `POST /giao/bao-phi` (trần 20 lần / giờ) nên có thể đốt tới 3 mã mỗi lần nếu Ahamove từ chối mã vì lý do riêng địa chỉ. `trang_thai.md` Câu D nêu rủi ro mã bị đánh hỏng oan nhưng chưa nêu vector khách tự kích hoạt. Hành vi `promo_code` thật vẫn CHƯA KIỂM.
- "Tìm lại" gửi lại cùng mã (`giaoHang.js:~598`); nếu Ahamove từ chối lần hai thì cả mã bị đánh hỏng; đã ghi ở Phát hiện.
- `thu_GIAOMA1.js:230-231` "hai đơn cùng lúc" dùng `Promise.all` của hai chuỗi tinh-thu → POST. Nếu đơn 1 chốt xong trước khi tinh-thu của đơn 2 chạy thì kết quả [200,200], bài thành đỏ chập chờn. Nhiều lần chạy trong khung đột biến đều xanh nên nguy cơ thấp, nhưng K3 yêu cầu chạy lặp.
- Turso: `changes` của `INSERT…SELECT` và `MAX(ma_hong, ?)` chỉ chạy trên libsql file, CHƯA KIỂM trên Turso thật (hồ sơ đã ghi).

NGHIỆM THU: 9/12 mục có bằng chứng · thiếu: D2 (còn đột biến SỐNG ngoài bảng — lỗi 1, 3, 4, 5, 6), D3 (hồ sơ chưa ghi `node tu_chay/cong.js chay` ĐẠT, `/soat-bao-mat` chưa chạy; `--day-du` đã tự chạy = 169 xanh), D4 (cần chủ quán, chưa kiểm — không tính thiếu).
Từng mục: A1 `thu_GIAOMA1.js:154,160` + `CaiDat/GiaoHang.jsx` (thiếu ca nhân viên thường PUT 403) · A2 `:163-188` + `KhoMaAhamove.jsx` + dải vàng `GiaoHang/index.jsx` + ca `:601,604` · A3 `:189` · B1 `:200-305` (thiếu ca hạng / voucher món / flash / thẻ-gói) · B2 `:308-345` · B3 `:346-400` (dòng "Mã Ahamove −X" trên bill chưa làm — Câu A, ngoài Phạm vi, đã biết; màn quầy `BanHangMoi.jsx:470-471` có code, không có thử giao diện) · B4 `:402-437` · C1 `:520-535` + `HOP_DONG_API_KH.md` v33 · D1 file bài 83 ca, 15 đạt / 68 hỏng trên gốc ghi ở `bang_chung_do.txt` (tôi không dựng lại được bản gốc vì cấm `git worktree`).
Tính năng tiền mới có đối soát: có. `doiSoatGiao` (`giaoHang.js:874-890`) + `DoiSoat.jsx:233-235`, nhưng lỗi 4 và 5 là chỗ chưa khoá.

CHƯA SOÁT ĐƯỢC:
- Không chạy được dò thật lỗi 2 (đơn giao + gói): bản bài chép vào scratchpad bị người gác chặn vì chứa cụm "SECRET" (không lách). Lỗi 2 dựa hoàn toàn trên đọc `orders.js`.
- Chỉ chạy 6 + 4 + 8 đột biến của tôi, không chạy đủ 57; không chạy riêng từng bài `thu_GIAO*` và `npm test` (chỉ `--day-du`).
- Không dựng lại số 15 đạt / 68 hỏng trên bản gốc 18750701.
- Giao diện thật, bill in, Ahamove thật, Turso, D4: ngoài tầm máy.

BÀI HỌC:
- KHOÁ: mỗi biểu thức "tiền món / ngưỡng" gồm N thành phần (flash, hạng, mã, voucher món, thẻ-gói) thì cần N ca và N đột biến "bỏ thành phần i" (SỐNG khi chỉ có 1 cặp). Mở rộng K3.
- KHOÁ: route song song cùng khuôn quyền (`/dan`, `/nhieu-luot`) cần ca 403 + đột biến cho TỪNG route; cùng khuôn với mỗi chỗ gọi hàm chung (`chenhRieng` ở `danhSach`, `quan_bu`, `quan_du`) — đột biến phải thay RIÊNG từng chỗ gọi, không chỉ định nghĩa. Mở rộng K4.
- NGUYÊN TẮC: câu hỏi gửi chủ quán (Câu C) phải dẫn file:dòng trước khi viết "máy không cộng …" — đã sai ngược với `orders.js:533/569/894`. K1 / K5.
- NGUYÊN TẮC: sau mỗi vòng sửa dọn lại mọi mục lặp / số cũ trong `trang_thai.md` và không trích mục chưa có ("## Soát độc lập"); số liệu trong một file chỉ nên có MỘT nguồn.
```

### Máy xử lý từng điểm vòng 3 (vòng sửa 3)
| # | Việc đã làm | Bằng chứng |
|---|---|---|
| 1 | 3 ca "dưới ngưỡng" (hạng 10 %, voucher món 12.000, flash 20 %) + 2 ca đối chứng "trên ngưỡng"; 3 đột biến bỏ từng thành phần | `thu_GIAOMA1.js` khối [S3] (a); `VS-nguong-bo-hang` / `-voucher-mon` / `-flash` BẮT |
| 2 | Câu C viết lại đúng sự thật (đã đọc `orders.js:533,569,590,894,272`); KHÔNG đổi code (quyết định tiền của chủ quán) | mục Câu hỏi C |
| 3 | Ca nhân viên thường `/ma-aha/nhieu-luot` → 403; ca nhân viên đổi công tắc → 403 (A1); đột biến `BV-nhieu-luot-cua` | [S3] (b) |
| 4 | Ca quán giữ + voucher ship (chênh thô +7.500 → thường 12.500) khoá cả thẻ Giao hàng lẫn `quan_bu`; 2 đột biến thay RIÊNG từng chỗ gọi | [S3] (c); `VS-the-giao-hang-chenh-tho`, `VS-doi-soat-quan-bu-tho` BẮT |
| 5 | Ca nguồn giảm ở chuyến ("ahamove" và "khai") + Đối soát đếm đúng; 3 đột biến | [S3] (c); `BV-chuyen-khong-ghi-nguon`, `VS-doi-soat-theo-ahamove`, `VS-doi-soat-theo-khai` BẮT |
| 6 | Ca "kho 1.002 dòng" gọi thêm `GET /giao-hang`; đột biến `BV-dai-sap-het-cat-1000` | [S1] (f); BẮT |
| 7 | Viết lại `trang_thai.md` (bỏ mục lặp, số cũ, tiêu đề hỏng; thêm mục này); sửa dòng chờ ở `ke_hoach.md:22` | file này |
| 8 | `kiemMucGiam` kiểm `Invalid Date` trước `toISOString()` (`giaoHang.js:140-141`); ca "2099-13-45" → 400 | [S3] (d); `BV-han-ngay-khong-co` BẮT (đỏ = 500) |
| 9 | Ca "giữ lượt báo hết" nay đếm cả `pos_phien_thanh_toan` + dòng giữ mồ côi; A1 có ca 403; ca UNIQUE: giữ nguyên CHƯA KIỂM (đã ghi Phát hiện) | [S2] (c2); [S3] (b) |
| 10, 11 | Chỉ trình bày → ghi Phát hiện, không sửa | mục Phát hiện |

## Bộ kiểm
- HEAD sau vòng sửa 3: `npm test` PASS 165 · FAIL 0 · CẢNH BÁO 1 · `node kiem_tra_truoc_khi_giao.js --day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1.
- `thu_GIAOMA1.js` 94 đạt · 0 hỏng. Bản gốc `18750701`: 18 đạt · 76 hỏng (`bang_chung_do.txt`, `SỐ CA` 94).
- Bài thử khác (chạy sau vòng sửa 2, cùng code trừ `kiemMucGiam`): `thu_KHMUA2.js` 72 · `thu_GIAOTOADO1.js` 38 · `thu_UUDAI1.js` 88 · `thu_VOUCHER2.js` 146 · `thu_HOPDONG_KH.js` 146 · `thu_GIAO1.js` 137 · `thu_GIAO2.js` 30 · `thu_GIAO3.js` 47 · `thu_GIAO4.js` 24 · `thu_GIAOLOI1.js` 35 · `thu_GIAOMATAI1.js` 59 — đều 0 hỏng.
- `dot_bien.py`: 68 đột biến · BẮT 68 · đối chứng 94 đạt.

## Soát bảo mật
Chạy `/soat-bao-mat` lần 1 (04.12, sau vòng sửa 3) trên `git diff 18750701 HEAD` (phần của việc này; bỏ bundle build, bài thử, hồ sơ). Số lỗ hổng: **trước lọc 0 · sau lọc 0** (người soát chỉ ghi hai quan sát độ tin cậy 3/10 và 2/10, dưới ngưỡng 7 nên không cần bước lọc). Báo cáo NGUYÊN VĂN của người soát (model, không phải lời chủ quán):

```
Không tìm thấy lỗ hổng có độ tin cậy từ 7/10 trở lên trong phần của GIAO-MA-1 (`git diff 18750701 HEAD`, bỏ bundle build, bài thử và hồ sơ việc). Tôi chỉ đọc code, không chạy gì.

# Kết luận: không có lỗ hổng cần nêu

Những điều đã đọc và kết luận (file và dòng đọc trong lượt này):

1. **Mã Ahamove không lộ ra ngoài chủ quán / quản lý.**
   - Cột mã đủ chữ `pos_ma_ahamove.ma` chỉ được đọc ở `server/utils/giaoHang.js` (`docKhoMa`, dòng 120; `thuMa`, dòng 438–442; `taoChuyenMoi`, dòng 596) và ở các chỗ liệt kê bảng (`backup.js`, `donThu.js`, bước nâng cấp 051).
   - `GET /giao-hang/ma-aha` (`routes/giao-hang.js`:33) cho mọi người đã đăng nhập. `docKhoMa` che mã bằng `cheMa` trừ khi `laQuanLy` (vai `owner` hoặc `manager`, `giaoHang.js`:59, 120).
   - Dán mã và thêm mã nhiều lượt dùng `chiQuanLy` ở `routes/giao-hang.js`:34–35. `PUT /settings` cho khoá `giao_ma_*` đã bị chặn ở `owner` / `manager` (`routes/settings.js`:118–127).
   - Danh sách chuyến (`danhSach`), `GET /giao-hang/` (`tomTatMa`: chỉ số lượt), hoá đơn (`giaoTrenHoaDon`), `donApp.baoGia` (`donApp.js`:258: chỉ `loai: 'ma_ahamove'` và `so_tien`) và `kh/giao.js`:60 (`giam_ma_ahamove` chỉ là số đồng) đều không chứa mã. Các bảng `pos_giao_chuyen` / `pos_giao_bao_phi` chỉ lưu `ma_aha_id` (id nội bộ).
   - Log và lỗi: `ahamove.js`:51 chỉ in status và mã lỗi, thân phản hồi của Ahamove không được chuyển tiếp. Trong `giaoHang.js` không có `console.*` nào in mã. Lỗi UNIQUE trong `danMa` / `nhieuLuotMa` được bắt và trả câu cố định, lỗi khác đi qua `loiGhi` / `loiMayChu`.
   - Sao lưu: cả `/export-all` (`backup.js`:327–331) và `/export/:table` (`backup.js`:389–393) chặn `role !== 'owner'`. Cửa tự động `/tu-dong` cần khoá `posk_`. `/info` chỉ trả số dòng. Hai bảng mã nằm trong `BANG_KHONG_KHOI_PHUC`, nên tệp cũ không ghi đè được kho mã.

2. **Máy chủ không tin số tiền từ máy khách.**
   - Máy khách không gửi mã hay số giảm nào. Mức giảm lấy từ `pos_giao_bao_phi.giam_aha`, do máy chủ ghi lúc `taoBaoPhi`.
   - `maChoDon` (`giaoHang.js`:458–475) tự kiểm công tắc, ngưỡng tiền món và chế độ theo Cài đặt (hoặc dòng giữ của phiên). `orders.js` tự tính lại tổng và `giam_ship`.
   - Giành lượt bằng một câu `INSERT…SELECT` có điều kiện còn lượt và kiểm `changes` (`giuLuot`, `giaoHang.js`:477–481; `chuyenGiuSangDung`, dòng 486–493). Tất cả truy vấn dùng tham số; các chuỗi nối vào SQL là hằng số.

3. **Phân quyền theo khách:** các đường mới không nhận SĐT hay mã khách từ tham số. App KH chỉ nhận số giảm qua `/api/kh/giao/bao-phi`. `docBaoPhiDon` (kiểm `ma_bao_phi` ngẫu nhiên 32 hex) không đổi so với trước, nên không tính là lỗi mới của việc này.

4. **Nhập liệu:** `MAU_MA = /^[A-Za-z0-9_-]{2,40}$/` chặn ký tự lạ. Hạn dùng kiểm cả định dạng lẫn ngày có thật. Mức giảm là số nguyên, có trần (phần trăm ≤ 100, đồng ≤ 100.000.000). Giao diện React không dùng `dangerouslySetInnerHTML` và hiển thị mã bằng văn bản thường.

# Quan sát độ tin cậy thấp, không đưa vào danh sách lỗi

- **Độ tin cậy 3/10:** `thuMa` (`giaoHang.js`:446) đánh dấu `hong = 1` vĩnh viễn khi Ahamove trả `AHAMOVE_TU_CHOI` (mọi 4xx, trừ 408 và 429) cho lần báo phí có mã.
  - Nếu Ahamove từ chối mã vì lý do phụ thuộc địa chỉ (ví dụ mã chỉ dùng cho một khu vực), một khách App có thể dùng `/api/kh/giao/bao-phi` để làm hỏng tối đa 3 mã mỗi lần gọi.
  - Điều này phụ thuộc hành vi thật của Ahamove (code ghi "CHƯA KIỂM") và gần với hao kho mã hơn là lộ dữ liệu. Có thể thêm một dòng vào ghi chú rủi ro cho chủ quán.
- **Độ tin cậy 2/10:** `cheMa` với mã dài từ 10 ký tự lộ 4 ký tự (2 đầu, 2 cuối) cho nhân viên thường. Đúng như thiết kế (A3), và 6 ký tự còn lại không dò được qua đường nào của hệ thống này.
```

Quan sát 3/10 đã có sẵn ở Câu hỏi D (kèm vector khách App). Quan sát 2/10 là thiết kế A3 phiếu đã chốt.

SOÁT BẢO MẬT: ĐẠT

## Bài học
**KHOÁ (3 — đã làm trong Phạm vi, có ca đỏ trước):**
1. Biểu thức "tiền món / ngưỡng" gồm N thành phần (flash, hạng, mã, voucher món) → N ca "dưới ngưỡng" + ca đối chứng + N đột biến "bỏ thành phần i" (vòng 3 lỗi 1: chỉ có 1/4 thành phần có ca, 3 đột biến SỐNG). Khoá ở `thu_GIAOMA1.js` [S3] (a) + `VS-nguong-bo-hang` / `-voucher-mon` / `-flash`.
2. Hai route cùng khuôn quyền (`/dan`, `/nhieu-luot`) → ca 403 + đột biến cho TỪNG route (vòng 3 lỗi 3). Khoá ở [S3] (b) + `BV-nhieu-luot-cua`.
3. Hàm chung (`chenhRieng`) → đột biến thay RIÊNG từng chỗ gọi, và ca dùng bộ số mà `max(0, …)` không che được sai lệch (vòng 3 lỗi 4; nguồn giảm ở chuyến / Đối soát, lỗi 5). Khoá ở [S3] (c) + 5 đột biến.

**NGUYÊN TẮC (3 — ngoài Phạm vi, ĐỀ XUẤT cho chat soát; máy không tự sửa `KHUON_LOI.md`):**
1. K3 thêm: "biểu thức nhiều thành phần → mỗi thành phần một ca + một đột biến bỏ thành phần đó; 1 ca cho cả nhóm là bằng chứng giả" (GIAO-MA-1 vòng 3: 3/4 đột biến SỐNG).
2. K4 thêm: "gom về hàm chung → đột biến thay từng CHỖ GỌI; sửa riêng định nghĩa chưa đủ" (đã có câu gần giống ở K4 — gộp vào đó, đừng thêm mục mới).
3. K1 / K7 thêm: "câu hỏi gửi chủ quán phải dẫn file:dòng vừa đọc trước khi viết 'máy không / máy có …' (Câu C ghi ngược với `orders.js:533,569,894`); script ghi đè hồ sơ dùng neo `count == 1` rồi mới thay — `str.index` khớp nhầm lần xuất hiện đầu trong câu văn làm `trang_thai.md` nhân đôi hai mục (vòng 3 lỗi 7, cùng khuôn F1 / F8)."

**BỎ (2):** (a) người gác chặn lệnh nối / `for` / `sed -i` — mỗi lần chỉ tách lệnh, đã ghi ở Bước 1; (b) lỗi 8 (`2099-13-45` → 500) chỉ một chỗ, đã vá + khoá bằng ca, không thành nguyên tắc riêng.

**Dọn:** không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đủ điều kiện xoá (phép kiểm A17 / A18 chưa thay thế lời dặn mới ở trên).

## Cổng chạy (`node tu_chay/cong.js chay`, đứng ở HEAD `e69d0799`, cây sạch)
- Lần 1, mốc theo skill (`9efbd48^`, cha của commit `PHIEU` đầu tiên): `✗ CỔNG ĐỎ (CHẠY) — 24 lý do`. Cả 24 lý do là `✗ [A16] viec/GIAO-MA-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_<tên>.js: <N>"` cho 24 bài thử KHÔNG phải của việc này (`thu_AMTHANH1`, `thu_ANHMON2`, `thu_BAO1a`, `thu_DANHGIA1`, `thu_DOIDIEM1`, `thu_DOISOAT1`, `thu_DOISOATNHANH`, `thu_GIAODIEN2`, `thu_GIAOMATAI1`, `thu_GONMENU1`, `thu_GONMENU2`, `thu_HOPDONG_KH`, `thu_HOSO2`, `thu_HUONGDANPHA1`, `thu_KH1`, `thu_KHOTHE1`, `thu_NDAPI1`, `thu_NGHILE1`, `thu_P17`, `thu_P24`, `thu_P26a`, `thu_P26c`, `thu_VIQUA1`, `thu_VOUCHER2`) + 6 dòng `· CẢNH BÁO A16` cùng loại. Nguyên nhân: nhánh đã GỘP main (commit `df787997`, chat bàn 46) nên khoảng `9efbd48^..HEAD` chứa cả bài thử của các việc khác (DANH-GIA-1, DOI-DIEM-1, HO-SO-2, VI-QUA-1…) — máy không sửa những file đó, không thể có bằng chứng đỏ của chúng ở đây.
- Lần 2, mốc sau lần gộp main (`0afcf28b^` = `df787997`, chỉ phần việc của GIAO-MA-1): `✓ CỔNG CHẠY ĐẠT`.
- Câu hỏi E (cho chat soát): khi gộp nhánh này, cổng PR chạy theo mốc nào? Nếu theo `9efbd48^` thì đỏ giả (24 dòng A16 trên, không phải lỗi của việc này); nếu cổng PR lấy mốc theo merge-base với `main` thì không có vấn đề.

## Báo cáo 7 mục
```
VIỆC:        GIAO-MA-1 — Kho mã giảm phí Ahamove (dán danh sách / một mã nhiều lượt; tự gắn cho đơn GIAO đủ ngưỡng; cho khách / quán giữ; trừ trước voucher ship; mã hỏng → thử mã kế, gọi xe hỏng → quán bù; nhả khi huỷ / xoá / hoàn; /api/kh v33; che mã nhân viên thường)
ĐÃ SỬA:      server/nang_cap/051_ma_ahamove.js (bảng + cột) · server/utils/giaoHang.js (kho mã, giành lượt một câu + changes, thuMa, maChoDon, nhả, Đối soát) · server/routes/orders.js:894-910 (ngưỡng + thứ tự trừ) · server/utils/giuCho.js:125 (giữ lượt cho phiên) · server/utils/donApp.js:258,278,437 (App KH) · server/routes/giao-hang.js:31-36 · server/routes/kh/giao.js:60 · server/routes/kh/loi.js:52 · server/utils/donThu.js:37 · server/routes/backup.js · server/utils/ahamove.js · client (KhoMaAhamove.jsx, CaiDat/GiaoHang.jsx, GiaoHang/index.jsx, BanHangMoi.jsx, DoiSoat.jsx) + client/dist build lại · HOP_DONG_API_KH.md v33 (số tạm)
BÀI THỬ:     chạy trên bản gốc 18750701 → ĐỎ (18 đạt · 76 hỏng, 94 ca; 18 ca đạt đều là ca "không đổi / không gắn mã"); sau khi vá → XANH 94 đạt · 0 hỏng. Đột biến 68/68 BẮT, đối chứng xanh. thu_KHMUA2 (72) / thu_GIAOTOADO1 (38): chỉ thêm trường vào danh sách trắng, ĐỎ trên gốc. npm test PASS 165 · FAIL 0 · CẢNH BÁO 1; --day-du PASS 169 · FAIL 0.
ĐÃ RÀ K4:    grep đường nhả mã (huỷ / xoá / hoàn / đóng chuyến) → 3 chỗ + 0 đường thứ tư (chỉ orders.js đặt cancelled, refunds.js đặt refunded), đã xử lý hết · grep `chenhRieng` → 3 chỗ gọi, mỗi chỗ có đột biến riêng · grep `aha.baoPhi` 3 chỗ / `aha.taoChuyen` 1 chỗ đều nhận mã · grep chỗ cộng giam_aha vào phí gốc (donApp.js:278, BanHangMoi.jsx:470) xử lý; bill hoaDon.js:118 NGOÀI Phạm vi (Câu A).
CHƯA KIỂM:   (1) `promo_code` THẬT với Ahamove — chỉ chạy với Ahamove giả; (2) Turso thật (`changes` của INSERT…SELECT, migration 051); (3) cuộc đua hai yêu cầu cùng lúc thật (UNIQUE ở danMa / nhieuLuotMa, MA_AHA_DA_HET qua App) — chỉ có giả lập; (4) "Tìm lại" có thể tính mã hai lần; (5) thử tay trên điện thoại (D4: màn Cài đặt › Giao hàng, dán mã, dải sắp hết, thẻ Giao hàng, màn Bán hàng dòng "Mã Ahamove −X", Đối soát) — máy không mở được giao diện; (6) dòng "Mã Ahamove −X" trên bill in — chưa làm (Câu A, ngoài Phạm vi); (7) thẻ / gói có tính vào ngưỡng — chờ chủ quán (Câu C); (8) các sửa của vòng sửa 3 CHƯA có người soát độc lập đọc lại (hết 3 vòng soát); (9) push chưa lên remote (Câu B).
GIT:         47 commit cục bộ, chưa push được (remote có e5ab82b9; người gác cấm merge) — `git log --oneline -2`: e69d0799 GIAO-MA-1: soat bao mat DAT + bai hoc · 447a6737 GIAO-MA-1: ho so sau soat vong 3 …
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 3 (đề xuất, ngoài Phạm vi) · BỎ 2 — chi tiết ở ## Bài học
```

### Đếm mục nghiệm thu (bằng chứng)
- A1 công tắc / ngưỡng / chế độ trong Cài đặt: `thu_GIAOMA1.js` ca "A1 mặc định", "A1 giá trị sai → 400", "S3 A1 nhân viên thường … → 403" · `CaiDat/GiaoHang.jsx` — ĐỦ (giao diện: chưa thử tay, D4).
- A2 kho + nhắc sắp hết + quyền dán: ca "A2 nhân viên thường dán mã → 403", "A2 còn đúng 5", "S1 kho 1.002", "S2 màn Giao hàng", "S3 … nhiều lượt → 403" · `KhoMaAhamove.jsx` — ĐỦ.
- A3 che mã: ca "A3", "S1 mã ngắn" — ĐỦ.
- B1 gắn mã theo ngưỡng + giành lượt + nhả: ca B1 (ngưỡng dưới / bằng / trên, sau mã / hạng / voucher / flash, hai đơn tranh lượt cuối, hết hạn đúng hôm nay, huỷ / xoá / hoàn, đã gọi xe không nhả), K5 (công tắc tắt, kho trống, đơn tự lấy) — ĐỦ (riêng "thẻ / gói trong ngưỡng": CHỜ chủ quán, Câu C).
- B2 mã hỏng → thử mã kế (tối đa 3) / Ahamove bận: ca B2, S1 — ĐỦ.
- B3 mức giảm (chênh / khai / trần), thứ tự trừ trước voucher ship, cho khách / quán giữ: ca B3, S3 quán giữ + voucher ship — ĐỦ (dòng "Mã Ahamove −X" trên BILL: chưa làm, Câu A ngoài Phạm vi; màn quầy BanHangMoi.jsx:470 có code, chưa thử tay).
- B4 gọi xe: mã hỏng → khách không trả thêm, quán bù, Đối soát "quán bù mã": ca B4, S1 — ĐỦ.
- C1 App KH qua /api/kh: ca C1, S2 (báo giá, đặt đơn, MA_AHA_DA_HET, giam_khach), thu_HOPDONG_KH 146 đạt — ĐỦ (App thật: không có).
- D1 bài thử đỏ trên gốc + SỐ CA: `bang_chung_do.txt` — ĐỦ.
- D2 đột biến: 68/68 BẮT — ĐỦ.
- D3 npm test + --day-du + cổng + soát: PASS 165 / 169, cổng ĐẠT (mốc sau gộp main), `/ra-soat` 3 vòng (KHÔNG ĐẠT, đã xử lý; không soát lần 4), `/soat-bao-mat` ĐẠT — ĐỦ, kèm lưu ý (8) ở CHƯA KIỂM.
- D4 thử tay trên điện thoại: THIẾU — cần chủ quán (máy không kiểm được).

HEAD ĐÃ KIỂM: e69d0799

## Cập nhật 05.12 — chủ quán trả lời Câu hỏi A–E
- **(B) push:** chat POS đã gỡ commit `e5ab82b9` trên remote; đã push (`9fcfdebc`) bình thường.
- **(C) ngưỡng chỉ tính tiền MÓN — ĐÃ LÀM.** `server/routes/orders.js:894-895` nay truyền `Math.max(0, tienMonThuong − flash − hạng − mã − voucher món)` (`tienMonThuong` ở dòng 654, loại dòng gói / thẻ / nạp) thay cho `subtotal`. Đọc code thật trước khi viết ca: gói bị cửa chặn chung `GOI_TAM_DUNG` (`orders.js:199-201`, BO-MAN-CU-1) và gói nạp không gộp với món (`NAP_KHONG_GOP`), nên hôm nay CHỈ thẻ hội viên đi cùng đơn giao được; gói / nạp vẫn bị loại khỏi ngưỡng bằng cùng biểu thức nên mở lại gói không đổi hành vi. Quà tặng (gift card): không có code nào trong `server/` (đã grep). Ca mới khối [S4] (4 ca): thẻ 150.000 + món 60.000 → không mã (ĐỎ trên code cũ: gắn mã, tổng 230.000); thẻ + món 120.000 → vẫn có mã (K5); món đúng 100.000 → có mã; món 99.999 → không mã (ĐỎ trên code cũ). Đột biến mới `VS-nguong-tinh-ca-the` BẮT.
- **(D) giữ** "mã bị từ chối là hỏng hẳn" cho đợt đầu — không đổi code.
- **(A) dòng "Mã Ahamove −X" trên bill — ĐÃ LÀM.** `client/src/utils/hoaDon.js:194-196`: phí giao in giá GỐC (khách trả + giảm voucher ship + mã), rồi dòng `Mã Ahamove −X`, rồi `Giảm phí giao`. Hai file chủ quán dặn ghi để chat thêm vào Phạm vi: (1) `client/src/utils/hoaDon.js` — ĐÃ SỬA (ngoài Phạm vi theo lời chủ quán; build lại `client/dist`); (2) `server/routes/hoaDon.js` — KHÔNG phải sửa: dữ liệu `giao.giam_aha` đã có từ `giaoTrenHoaDon` (`routes/hoaDon.js:151`, `giaoHang.js:861`), đọc lại trong lượt này. Vì xem đơn App dựng `hoa_don[]` bằng CÙNG hàm (`dongHoaDon.js:58-62`) nên dòng mới tự xuất hiện ở `GET /api/kh/don/:ma` (`loai: "ma_ahamove"`) — đã ghi vào `HOP_DONG_API_KH.md` (v33) và có ca. Bản mẫu `ban_mau_pos/` CHƯA có dòng này — phải hỏi chủ quán trước khi sửa (CLAUDE.md §9), chưa làm.
- **Tên trường `/api/kh` (bản hẹn):** báo phí `giam_ma_ahamove` (số hoặc `null`) và báo giá `giam[] { loai: "ma_ahamove", so_tien }` (không có `ma`, đứng trước voucher ship) ĐÃ đúng bản hẹn từ trước. **Câu F (chưa làm, cần chủ quán / chat xác nhận):** bản hẹn nói "đặt đơn / xem đơn thêm `giam[]`", nhưng hình dạng thật khác: `POST /don` trả `ma_don, so_hd, tong, giu_vi, con_lai, tien_trinh, qr, trung` (`donApp.js:306-312`) — không có mảng giảm nào; `GET /don` · `GET /don/:ma` có `giam` là SỐ (`donApp.js:440`) và `hoa_don[]`. Thêm mảng `giam[]` vào hai cửa đó là đổi hợp đồng, nên mình KHÔNG tự bịa; thay bằng dòng `hoa_don[]` `ma_ahamove` (App đã vẽ theo `trai` / `phai`). Đề xuất: đủ cho đợt đầu; nếu App KH cần mảng thì mở việc riêng + tăng `PHIEN_BAN`.
- **(E) cổng PR chạy theo mốc sau khi ghép main** — chạy cổng với mốc `0afcf28b^` (xem mục Cổng chạy dưới).

### Soát bảo mật lần 2 (05.12, sau khi đổi `orders.js` và bill)
Số lỗ hổng: **trước lọc 0 · sau lọc 0** (không có lỗ hổng ≥ 7/10 nên không cần bước lọc). Báo cáo NGUYÊN VĂN của người soát (model, không phải lời chủ quán):

```
Không tìm thấy lỗ hổng có độ tin cậy ≥ 7/10 trong phần thay đổi từ e69d0799 tới HEAD (5229de9c). Đã soát bằng cách đọc code, chưa chạy gì.

Điểm 1 — ngưỡng gắn mã Ahamove tính trên `tienMonThuong` (orders.js:894): an toàn.
- Ba cờ `is_package_item`, `is_membership_item`, `is_nap_item` chỉ do máy chủ gán, ở các `orderItems.push` tại orders.js:534, 570, 591. Chúng không đến từ thân yêu cầu.
- Dòng món (orders.js:498) và dòng topping (topping.js:83-87) được dựng bằng object literal với các trường chọn lọc, không `...item`. Máy khách không nhét cờ vào được.
- Giá lấy từ DB. Dòng `from_package` có `unitPrice = 0` (orders.js:489-494). Dòng topping lấy `p.price` từ DB, nhân `phan * sl`, với `phan` là số nguyên 1..toiDa. Muốn nâng `tienMonThuong` thì khách phải trả tiền thật.
- Sau khi gỡ gói/thẻ/nạp ra, `tienMonThuong` luôn ≤ `subtotal` trước đây. Ngưỡng chỉ chặt hơn, không lỏng hơn.
- Các khoản trừ (flash, hạng, mã, voucher món) đều kẹp bằng `Math.max(0, …)`.
- Số giảm không đến từ máy khách. `maChoDon` (giaoHang.js:219-236) lấy `giam = min(bp.giam_aha, bp.phi)` từ bản ghi `pos_giao_bao_phi` do máy chủ lưu. Lượt mã được giành bằng một câu `INSERT … SELECT … WHERE CON_LUOT`, kiểm `changes` (giaoHang.js:243-248).

Điểm 2 — dòng "Mã Ahamove −X" trên tờ in và `hoa_don[]` của App: an toàn.
- `giaoTrenHoaDon` (giaoHang.js:858-862) chỉ trả `giam_aha` là số, và chỉ khi `che_do_aha === 'cho_khach'`. `hoaDon.js` chỉ ép `Number(...)`, `Math.max(0, …)`, rồi qua `dinhDangTien`. Chuỗi hiển thị chỉ chứa chữ số.
- Mã đủ chữ không bị lộ ở bất kỳ chỗ nào của luồng này (chuyến chỉ lưu `ma_aha_id` và `giam_aha`).
- `detTo` (dongHoaDon.js:44-56) chỉ đẩy `ten` / `tien`, không đưa SĐT, địa chỉ, người nhận vào `hoa_don[]`.
- Không lộ dữ liệu khách khác: `chiTietDon(phone, ma)` (donApp.js:505-518, kh/index.js:367) lọc theo SĐT lấy từ token. Đường tờ in quầy `GET /api/pos/hoa-don/:id` có `authenticate` (routes/hoaDon.js:155).

Điểm 3 — tiền lệ của kho: diff không đụng webhook; không thêm đường nhập mã; không lộ khoá / PIN / token trong câu trả lời hay log.

Quan sát độ tin cậy thấp, không phải lỗ hổng:
1. Khi chốt muộn mà mất mã, chuyến giữ `giam_aha` còn `ma_aha_id = NULL`, `ma_hong = 1` (giaoHang.js:418-420); tờ in vẫn in dòng "Mã Ahamove −X". Số này khớp với tiền khách đã thu, chỉ là chuyện hiển thị.
2. Ngưỡng ở nhánh `!chot` đọc cài đặt tại thời điểm tính — thiết kế có chú thích (giaoHang.js:223).
```

SOÁT BẢO MẬT: ĐẠT

### Bộ kiểm sau khi sửa (05.12)
- `thu_GIAOMA1.js` 101 đạt · 0 hỏng (gốc 18750701: 20 đạt · 81 hỏng). `dot_bien.py`: 71 đột biến, BẮT 71 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng xanh (thêm `VS-nguong-tinh-ca-the`, `BV-to-bo-dong-ma-ahamove`, `VS-to-phi-giao-thieu-ma`).
- `npm test` PASS 165 · FAIL 0 · CẢNH BÁO 1; `--day-du` PASS 169 · FAIL 0 (dist khớp src sau build lại). Bài cũ: thu_CKNOIDUNG1 113, thu_VOUCHER2 146, thu_UUDAI1 88, thu_KHMUA2 72, thu_GIAOTOADO1 38, thu_HOPDONG_KH 146, thu_BH2 100 — đều 0 hỏng.
- Bài thử `thu_GIAOMA1.js` cần đọc `client/src/utils/hoaDon.js` và `server/utils/dongHoaDon.js` (thêm vào bản sao của `dot_bien.py`: `client/src/utils/hoaDon.js`, `client/package.json`).

### Bài học (vòng 05.12)
- **KHOÁ (đã làm, có ca đỏ trước):** (1) ngưỡng theo "tiền món" phải có ca với thứ KHÔNG phải món (thẻ) ở cả hai phía ngưỡng — [S4] + `VS-nguong-tinh-ca-the`; (2) dòng mới trên tờ in có đột biến bỏ dòng và đột biến sai số phí gốc — `BV-to-bo-dong-ma-ahamove`, `VS-to-phi-giao-thieu-ma`.
- **NGUYÊN TẮC (đề xuất, ngoài Phạm vi):** K1 — trước khi viết ca cho "gói / thẻ / nạp", đọc cửa chặn chung (`orders.js:199-201`) xem luồng nào còn đi được; mình đã viết nhầm ca gói và nạp (không đi qua được) và phải sửa. K1 — bản hẹn nói tên trường nhưng hình dạng thật của cửa khác (đặt đơn / xem đơn không có `giam[]`): đọc `donApp.js` trước khi hứa với hợp đồng.
- **BỎ:** chuỗi mong đợi thiếu đuôi "đ" — lỗi gõ của bài thử, một lần.

## Cổng chạy lần 2 (05.12, đứng ở HEAD `d2b4a14a`, cây sạch, mốc sau gộp main `0afcf28b^` — chủ quán xác nhận ở Câu E)
`node tu_chay/cong.js chay . 0afcf28b^ HEAD viec/GIAO-MA-1` → `✓ CỔNG CHẠY ĐẠT`.

## Báo cáo 7 mục (cập nhật 05.12 — thay bản trước ở các mục dưới)
```
VIỆC:        GIAO-MA-1 — Kho mã giảm phí Ahamove (đã trả lời Câu A–E của chủ quán)
ĐÃ SỬA:      server/routes/orders.js:894-895 (ngưỡng chỉ tính tiền MÓN — Câu C) · client/src/utils/hoaDon.js:194-196 (dòng "Mã Ahamove −X" trên tờ in; ngoài Phạm vi theo lời chủ quán) + client/dist build lại · HOP_DONG_API_KH.md v33 (dòng hoa_don[] loai "ma_ahamove") · cong_cu/thu_GIAOMA1.js (101 ca) · viec/GIAO-MA-1/dot_bien.py (71 đột biến)
BÀI THỬ:     trên bản gốc 18750701 → ĐỎ (20 đạt · 81 hỏng, 101 ca); ca mới đỏ trên code trước khi sửa: S4 thẻ 150.000 + món 60.000 và món 99.999 + thẻ (gắn mã oan), tờ in thiếu dòng mã; sau khi vá → XANH 101 đạt · 0 hỏng. Đột biến 71/71 BẮT, đối chứng xanh. npm test PASS 165 · FAIL 0 · CẢNH BÁO 1; --day-du PASS 169 · FAIL 0; thu_CKNOIDUNG1 / VOUCHER2 / UUDAI1 / KHMUA2 / GIAOTOADO1 / HOPDONG_KH / BH2 đều 0 hỏng. Cổng chạy ĐẠT. Soát bảo mật lần 2 ĐẠT (0 lỗ).
ĐÃ RÀ K4:    grep `subtotal` trong cửa gắn mã (orders.js:894) → 1 chỗ dùng cho ngưỡng, đã đổi · grep chỗ dựng dòng phí giao trên tờ in (hoaDon.js client) → 1 chỗ + `routes/hoaDon.js` không phải sửa; xem đơn App dùng chung hàm (dongHoaDon.js:58-62) nên tự có dòng mới, có ca · màn quầy BanHangMoi.jsx:470-471 đã có dòng từ trước.
CHƯA KIỂM:   (1) `promo_code` THẬT với Ahamove (chỉ có Ahamove giả); (2) Turso thật; (3) cuộc đua thật hai yêu cầu cùng lúc; (4) thử tay trên điện thoại (D4: Cài đặt › Giao hàng, dán mã, màn Bán hàng, Đối soát, TỜ IN có dòng "Mã Ahamove −X"); (5) Câu F — `giam[]` ở đặt đơn / xem đơn: bản hẹn nói có nhưng hình dạng thật không có mảng đó (chỉ có `hoa_don[]` dòng `ma_ahamove` + `giam` số) — chưa tự đổi hợp đồng; (6) bản mẫu `ban_mau_pos/` chưa có dòng "Mã Ahamove" trên bill — cần chủ quán duyệt; (7) gói / nạp: hôm nay không đi cùng đơn giao được (GOI_TAM_DUNG / NAP_KHONG_GOP) nên ngưỡng "không tính gói / nạp" chỉ khoá bằng biểu thức chung, không có ca đi qua cổng; chỉ thẻ có ca thật; (8) các sửa vòng 3 của `/ra-soat` chưa có người soát độc lập đọc lại (hết 3 vòng); (9) chat cần thêm vào Phạm vi: client/src/utils/hoaDon.js (đã sửa) và server/routes/hoaDon.js (không đổi).
GIT:         git log --oneline -2: d2b4a14a GIAO-MA-1: ho so cau tra loi chu quan 05.12, soat bao mat lan 2 DAT, bai hoc · 5229de9c GIAO-MA-1: hop dong /api/kh v33 them dong hoa_don ma_ahamove + bang chung do 101 ca — đã push origin/viec/GIAO-MA-1
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 (đề xuất, ngoài Phạm vi) · BỎ 1 — chi tiết ở mục "Bài học (vòng 05.12)"
```

HEAD ĐÃ KIỂM: d2b4a14a

## Vòng sửa bản mẫu (05.12 chiều, theo phiếu "Chat POS bàn 46 trả lời vòng 05.12")
Đối chiếu bản chụp: HEAD = FETCH_HEAD = `2b82f61b` (`PHIEU: GIAO-MA-1 — chat bàn 46…`), trên `9625cfac`, `git log --oneline -3`: 2b82f61b PHIEU · 9625cfac cong chay lan 2 DAT · d2b4a14a ho so cau tra loi chu quan 05.12. Phiếu đã thêm `client/src/utils/hoaDon.js` + `ban_mau_pos/**` vào Phạm vi, chốt Câu F (đúng đề xuất: không thêm mảng `giam[]` vào `POST /don` / `GET /don/:ma`), duyệt dòng "Mã Ahamove −X" trong bản mẫu.
- **Bài thử trước (đỏ):** 4 phép mới ở `ban_mau_pos/thu/thu_voucher.js` (sau ca "đơn giao có voucher ship"): (1) đơn giao có mã Ahamove + voucher ship → "Phí giao 25.000đ" → "Mã Ahamove −8.000đ" → "Giảm phí giao −8.500đ" đúng thứ tự; (2) mã Ahamove không voucher ship → có dòng mã, KHÔNG có "Giảm phí giao"; (3) không mã (`giamAha` 0 / vắng) → KHÔNG có dòng "Mã Ahamove"; (4) phiếu pha chế + tem cốc KHÔNG có dòng mã. Chạy trên bản mẫu CHƯA sửa: `thu_voucher` 26 đạt · 2 hỏng — hai phép (1) và (2) ĐỎ; (3) và (4) xanh (ca "không đổi", đúng chỗ).
- **Sửa:** `ban_mau_pos/ban_mau_pos.html:579` thêm dòng `Mã Ahamove −x` giữa "Phí giao" (gốc) và "Giảm phí giao" (trường `giamAha`, chỉ khi > 0); `ban_mau_pos/DAC_TA.md:85` ghi hành vi mới (đánh dấu chủ quán duyệt 05.12).
- **Kết quả:** `bash ban_mau_pos/chay_thu.sh` → **190 đạt · 0 hỏng** (trước 186; số phép KHÔNG giảm, thêm 4). `thu_voucher` 28 đạt. `--day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1; `npm test` PASS 165 · FAIL 0 · CẢNH BÁO 1.
- **Đề xuất cho chat (ngoài Phạm vi, máy không tự sửa):** `CLAUDE.md:56` và `CLAUDE.md:142` còn ghi "186 phép / phải 186 đạt" — nay là 190.
- **Soát bảo mật:** vòng này chỉ đổi bản mẫu tĩnh (`ban_mau_pos/`, không chạy ở quầy, không nhận dữ liệu) + hồ sơ — không có code chạy thật mới nên không soát lại; dòng `SOÁT BẢO MẬT: ĐẠT` (lần 2, 05.12) vẫn là dòng cuối của loại đó.
- **CHƯA KIỂM thêm:** bản mẫu chỉ mô phỏng tờ in (dữ liệu giả); chủ quán xem tờ in thật ở bước thử tay D4.

## Cổng chạy lần 3 (05.12 chiều, đứng ở HEAD `307d2765`, cây sạch, mốc `0afcf28b^`)
`node tu_chay/cong.js chay . 0afcf28b^ HEAD viec/GIAO-MA-1` → `✓ CỔNG CHẠY ĐẠT`.

HEAD ĐÃ KIỂM: 307d2765

## Chat bàn 46 soát lần cuối (05.12.2026 22:10)
- Ghép main 493e22a0 (sau TRAM-IN-TEM-1): xung đột chỉ ở client/dist → build lại. `--day-du` PASS 169 · FAIL 1 (thu_NDAPI1 — môi trường máy chat thiếu gói xlsx gốc; main cùng lỗi, đã biết) · CẢNH BÁO 1 (có từ trước).
- Hợp đồng /api/kh giữ `PHIEN_BAN: 33` (main đang 32 — đúng thứ tự gộp). Câu F chốt: dòng `hoa_don[]` loai `ma_ahamove` ở GET /don/:ma, không thêm mảng mới.
- Phiếu: Phạm vi ghi đúng tên 3 file bản mẫu (cổng A6).
HEAD ĐÃ KIỂM: a56c0e17
