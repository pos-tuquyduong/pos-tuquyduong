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
- Nhánh `viec/GIAO-MA-1`. Cây sạch. HEAD lúc mở lại: `ba946ffd` (chat đã ghép main `eb5eab8c` có GIAO-MA-TAI-1 #142 vào nhánh, rồi hai commit PHIEU trả lời câu hỏi). Khi push thì remote đã có thêm `e5ab82b9` (PHIEU: chốt tên trường /api/kh) → **hai phía lệch**, xem `## Câu hỏi` câu B.
- `git log --oneline -3` lúc mở lại: `ba946ffd PHIEU: GIAO-MA-1 — tra loi Cau hoi 1 …` · `0afcf28b PHIEU: GIAO-MA-1 — chat ban 46 tra loi Cau hoi 2 + 3 …` · `df787997 Merge origin/main (eb5eab8c …) vao GIAO-MA-1`.
- **Cơ sở "duyệt kế hoạch":** phiếu ghi "Chờ duyệt kế hoạch", nhưng không có commit duyệt riêng. Máy làm tiếp dựa vào: (1) chat bàn 46 trả lời cả ba câu hỏi và nêu rõ cách làm (A+B ghép, thêm 4 file Phạm vi), (2) chủ quán 18:36 chốt kiểu giảm / kiểu lượt, (3) lệnh `/lam-viec GIAO-MA-1 tiep`. Nếu chủ quán muốn duyệt lại kế hoạch thì xem `ke_hoach.md` đầu file (mục "Cập nhật 04.12").
- Model phiên: cấu hình `claude-sonnet-5-5` (phiếu soạn cho Opus).
- Lệnh bị người gác chặn trong phiên (đã làm theo hướng dẫn, không lách): `git merge` / `git pull` không `--ff-only` (GIT-LENH / GIT-KEO) · `git worktree` (GIT-LENH) · chạy file bài thử chứa cụm bí mật khi chưa commit (B-BIMAT-CHU) · lệnh gộp / chuyển hướng / vòng `for` (B-PHANTICH, B-CHUONGTRINH) · `cd client && npm run build` phải đứng một mình (B-CD-VITRI).

## Tiến độ
- Bước 2–7 xong: kế hoạch cập nhật, bài thử `thu_GIAOMA1.js` (83 ca; trên gốc 15 đạt / 68 hỏng), code server + client + dist, hợp đồng `/api/kh` v33 (số tạm), `dot_bien.py` 57/57 BẮT (đối chứng xanh).
- Bước 8: `/ra-soat` vòng 1 KHÔNG ĐẠT (6 điểm, đã sửa) → vòng 2 KHÔNG ĐẠT (nhẹ: hồ sơ lệch code + 8 đột biến SỐNG ở đường App KH / Đối soát / dọn đơn thử — đã thêm 10 ca + 11 đột biến, sửa `tomTatMa`, `danMa`) → vòng sửa 2 xong, soát lần 3 chạy sau. Sau đó 8b (`/soat-bao-mat`), cổng chạy, báo cáo.
- Soát vòng 1 và 2: lời tóm tắt (máy không còn bản nguyên văn của hai vòng đầu sau khi ngữ cảnh bị nén); vòng 3 chép NGUYÊN VĂN ở mục `## Soát độc lập` bên dưới.

## Câu hỏi` câu B.
- `git log --oneline -3` lúc mở lại: `ba946ffd PHIEU: GIAO-MA-1 — tra loi Cau hoi 1 …` · `0afcf28b PHIEU: GIAO-MA-1 — chat ban 46 tra loi Cau hoi 2 + 3 …` · `df787997 Merge origin/main (eb5eab8c …) vao GIAO-MA-1`.
- **Cơ sở "duyệt kế hoạch":** phiếu ghi "Chờ duyệt kế hoạch", nhưng không có commit duyệt riêng. Máy làm tiếp dựa vào: (1) chat bàn 46 trả lời cả ba câu hỏi và nêu rõ cách làm (A+B ghép, thêm 4 file Phạm vi), (2) chủ quán 18:36 chốt kiểu giảm / kiểu lượt, (3) lệnh `/lam-viec GIAO-MA-1 tiep`. Nếu chủ quán muốn duyệt lại kế hoạch thì xem `ke_hoach.md` đầu file (mục "Cập nhật 04.12").
- Model phiên: cấu hình `claude-sonnet-5-5` (phiếu soạn cho Opus).
- Lệnh bị người gác chặn trong phiên (đã làm theo hướng dẫn, không lách): `git merge` / `git pull` không `--ff-only` (GIT-LENH / GIT-KEO) · `git worktree` (GIT-LENH) · chạy file bài thử chứa cụm bí mật khi chưa commit (B-BIMAT-CHU) · lệnh gộp / chuyển hướng / vòng `for` (B-PHANTICH, B-CHUONGTRINH) · `cd client && npm run build` phải đứng một mình (B-CD-VITRI).

## Tiến độ
- Bước 2–7 xong: kế hoạch cập nhật, bài thử `thu_GIAOMA1.js` (61 ca, đỏ trên gốc 13 đạt / 48 hỏng), code server + client + dist, hợp đồng `/api/kh` v33, `dot_bien.py` 35/35 BẮT.
- Bước 8 (`/ra-soat`) đang chạy; sau đó 8b (`/soat-bao-mat`), cổng chạy, báo cáo. Kết quả ghi ở các mục dưới khi có.

## Câu hỏi
A. **Dòng "Mã Ahamove −X" trên BILL IN chưa làm.** Cần sửa `client/src/utils/hoaDon.js` và `server/routes/hoaDon.js` — hai file NGOÀI Phạm vi. Dữ liệu đã sẵn (`giaoTrenHoaDon` trả `giam_aha`, ca `B3 bill` trong `thu_GIAOMA1.js` kiểm). Tiền trên bill vẫn đúng (phí khách trả = `shipping_fee`), chỉ thiếu dòng giải thích. **Đề xuất:** thêm hai file đó vào Phạm vi ở việc nhỏ kế tiếp.
B. **Không push được.** Remote `origin/viec/GIAO-MA-1` có `e5ab82b9` (chỉ sửa `phieu.md`, +3 dòng: tên trường /api/kh — máy đã dùng đúng các tên đó), HEAD máy có ~15 commit chưa lên; hai phía lệch. Người gác cấm `git merge` và `git pull` không ff-only nên máy dừng, KHÔNG force-push, KHÔNG lách. **Cần chủ quán / chat:** gộp `e5ab82b9` vào nhánh (hoặc cho máy cherry-pick) rồi push — mọi commit của máy nằm sẵn trong HEAD cục bộ.
C. **Ngưỡng 100.000đ tính trên gì?** Máy đang tính trên TIỀN MÓN thật sau giảm mã (đúng chữ phiếu "tiền món thực tế"); tiền mua thẻ / gói trong cùng đơn có được cộng vào ngưỡng không — phiếu chưa nói, máy KHÔNG cộng. **Đề xuất:** giữ như máy làm (không cộng thẻ / gói), vì mã Ahamove chỉ nhằm kéo khách mua món.
D. **Mã bị Ahamove từ chối (bất kỳ lỗi 4xx trừ 408 / 429) bị đánh dấu hỏng VĨNH VIỄN.** Một lần từ chối có thể là lỗi của MỘT chuyến (vd địa chỉ ngoài vùng của mã), không phải mã hỏng thật. Máy theo phiếu "mã hỏng → thử mã kế" nên đánh dấu hỏng cả mã. **Đề xuất:** giữ như vậy cho đợt đầu (an toàn tiền: không dùng lại mã đáng ngờ); nếu quán thấy mất mã oan thì sau này thêm nút "gỡ hỏng" ở Cài đặt › Giao hàng.

## Phát hiện
- `server/utils/giaoHang.js` đã ~900 dòng (> 500). Khối kho mã (`docKhoMa … nhaMa`, ~150 dòng) nên tách thành `server/utils/maAhamove.js`; phiếu không cho thêm file mới nên chưa tách. Khối này đã đặt TRƯỚC mục "Ô địa chỉ" để bài thử hợp đồng (`thu_HOPDONG_KH.js`) không quét nhầm.
- Chưa có giao diện **xoá / vô hiệu từng mã** (chỉ thêm). Mã nhập nhầm chỉ tự "hỏng" khi Ahamove từ chối.
- `giam_ma_ahamove` ở `/giao/bao-phi` là số "NẾU đơn đủ ngưỡng" (báo phí chưa biết giỏ) — App KH nên hiện sau khi có báo giá `giam[]`.
- **Bản sao lưu (`backup.js`) chứa mã đầy đủ** — mã là bí mật thương mại; file sao lưu cần giữ riêng tư như các bảng tiền khác.
- Quán giữ + voucher ship: `duocGiam` tính theo `phi_goc` (phí báo trước mã), không theo phần voucher đã bù — nếu chủ quán muốn cách tính khác thì quyết sau.
- "Tìm lại" (huỷ chuyến cũ rồi tạo chuyến mới cùng mã) có thể khiến Ahamove tính mã hai lần — CHƯA KIỂM; nếu từ chối thì rơi nhánh `ma_hong` (quán bù).
- Bài cũ `thu_KHMUA2.js` / `thu_GIAOTOADO1.js` chỉ được thêm trường vào danh sách trắng (luật 6.7, vẫn so BẰNG); bản mới ĐỎ trên gốc, bản cũ ĐỎ trên code mới → là bài sửa thường (luật 6.8 / 6.9), không ghi `## Bài thử cũ sửa`. `thu_UUDAI1` không đổi: chỉ sửa `orders.js` để còn MỘT chỗ gọi `tinhUuDai` (bài vẫn 88 đạt).
- Migration 051 đã chạy trên DB dev của phiên này; trên Turso thật chạy ở lần khởi động đầu sau deploy (chỉ THÊM bảng / cột, tự sao lưu — CHƯA KIỂM trên Turso thật).
- Báo phí có mã có thể gọi Ahamove tới 1 + 3 lần (1 lần không mã + tối đa 3 mã thử); quán ít đơn nên chấp nhận được — nếu Ahamove giới hạn tần suất thì hạ `MA_THU_TOI_DA` ở `giaoHang.js`.
- `danMa` (dán danh sách) và `nhieuLuotMa` bắt lỗi UNIQUE khi hai người cùng thêm một mã → 409 `MA_DA_CO`: cuộc đua hai yêu cầu cùng lúc KHÔNG ép được từ ngoài nên CHƯA có ca thử / đột biến cho nhánh bắt này (đã bỏ đột biến `BV-trung-hai-nguoi` vì lúc đỏ lúc xanh).
- Chiếc cổng của dòng map lỗi App `MA_AHA_DA_HET` trong `server/routes/kh/loi.js` do `thu_HOPDONG_KH.js` giữ (đổi tên mã trong bảng LOI → đỏ "42 mã đều trong ma_loi", đã thử tay), không phải `thu_GIAOMA1.js`; đường App thật chỉ ép được qua giả lập (monkeypatch `giuMaChoPhien`), cuộc đua thật CHƯA KIỂM.
- Nhật ký `HOP_DONG_API_KH.md` ghi v33 là số TẠM — chat đánh lại số khi gộp (sau XOA-TK-1 / THONG-BAO-1 / WALLET-1 / DONG-Y-1).

## Bảng chỗ vá → đột biến (`viec/GIAO-MA-1/dot_bien.py`, chạy: `python3 viec/GIAO-MA-1/dot_bien.py`)
Đối chứng (bản chưa đột biến): XANH 83 đạt · 0 hỏng. Kết quả: **57 đột biến · BẮT 57 · SỐNG 0 · HỎNG 0 · LẠC 0**.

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
| thứ tự trừ + chế độ quán giữ | `VS-voucher-ship-truoc-ma`, `BV-quan-giu-khong-tru`, `VS-quan-du-lan-phan-giam` |
| gọi xe: thử lại không mã, quán bù | `BV-thu-lai-khong-ma`, `VS-thu-lai-moi-loi`, `BV-ma-hong-goi-xe`, `VS-quan-bu-sai-che-do` |
| App KH `giam_ma_ahamove` (báo phí) | `BV-app-giam-ma` |
| soát vòng 1 — chốt phiên giữ chế độ lúc giữ; hết hạn nhả; mã hỏng không thử lại | `VS-chot-doc-cai-dat`, `BV-che-do-luc-giu`, `VS-giu-bo-het-han`, `VS-hong-thu-lai` |
| soát vòng 1 — chốt muộn mất mã (quán bù); không thử mã khi quá km; kho > 1000; mã ngắn; mã hỏng trước gọi xe | `BV-chot-muon-du-luot`, `VS-chot-muon-khong-danh-dau`, `VS-thu-ma-truoc-km`, `VS-kho-cat-1000`, `BV-che-ma-ngan`, `VS-ma-hong-truoc-goi-xe` |
| soát vòng 2 — App báo giá `giam[]` / `phi_giao` / `cach_nhan` | `BV-app-giam-dong`, `VS-app-giam-co-ma`, `VS-app-phi-giao-thieu-ma`, `VS-app-cach-nhan-bo-ma` |
| soát vòng 2 — App đặt đơn 409 `MA_AHA_DA_HET` | `BV-app-ma-het-khong-chuan` |
| soát vòng 2 — dọn đơn thử + dải sắp hết | `BV-don-thu-khong-tra-ma`, `BV-dai-sap-het-khong-tra`, `VS-dai-sap-het-tat-van-tra`, `VS-dai-sap-het-dem-ca-het-han` |
| soát vòng 2 — Đối soát `giam_khach` (chỉ đơn xong + chế độ cho khách) | `VS-doi-soat-khach-dem-ca-quan-giu`, `VS-doi-soat-khach-dem-don-chua-xong` |

Lần chạy đầu 31/35 BẮT; 3 SỐNG (hạn đúng hôm nay, tắt công tắc giữa chừng, Ahamove bận lúc tạo chuyến) + 1 LẠC (tên ca) → đã thêm 3 ca thử + sửa mẫu, chạy lại đủ 35/35.
Vòng 2: lần chạy đầu 55/58 (1 SỐNG: dòng map `MA_AHA_DA_HET` ở `loi.js` — cổng thật là `thu_HOPDONG_KH.js`, nên bỏ khỏi bộ này; 2 LẠC: sai mẫu tên ca); đã sửa → 57/57.
Đã BỎ `BV-trung-hai-nguoi` (hai người cùng thêm một mã): không ép được cuộc đua từ ngoài, lúc đỏ lúc xanh — ghi CHƯA KIỂM, không đếm là phép.

## Bộ kiểm
- Sau vòng sửa 2 (HEAD `68e76ba5`): `npm test` PASS 165 · FAIL 0 · CẢNH BÁO 1 · `node kiem_tra_truoc_khi_giao.js --day-du` PASS 169 · FAIL 0.
- Bài thử riêng (0 hỏng): `thu_GIAOMA1.js` 83 · `thu_KHMUA2.js` 72 · `thu_GIAOTOADO1.js` 38 · `thu_UUDAI1.js` 88 · `thu_VOUCHER2.js` 146 · `thu_HOPDONG_KH.js` 146 · `thu_GIAO1.js` 137 · `thu_GIAO2.js` 30 · `thu_GIAO3.js` 47 · `thu_GIAO4.js` 24 · `thu_GIAOLOI1.js` 35 · `thu_GIAOMATAI1.js` 59.
- Trên bản gốc `18750701`: `thu_GIAOMA1.js` 15 đạt · 68 hỏng (bằng chứng ở `bang_chung_do.txt`).
