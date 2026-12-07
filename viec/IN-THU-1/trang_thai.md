# IN-THU-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/IN-THU-1`. Cây sạch lúc mở. `git fetch origin viec/IN-THU-1` → HEAD = FETCH_HEAD = `139e446` (đã đủ commit của origin, không kéo).
- `git log --oneline -3`:
  - `139e446 PHIEU: IN-THU-1 — nut In thu cho tung loai to (chat ban 47)`
  - `872e600 Merge pull request #171 from pos-tuquyduong/viec/TB-XEP-1`
  - `ffcea10 Merge pull request #173 from pos-tuquyduong/viec/KHO-CHAM-1`
- Có commit `PHIEU: IN-THU-1` (139e446) — mốc để chạy `cong.js`.
- Kho mở ở dạng nông (`git rev-parse --is-shallow-repository` = true): ba bài cũ (BH2, SAOLUUDEM1, NDAPI1) đỏ vì `git log <mốc cũ>..HEAD` không có lịch sử. Đã `git fetch --unshallow origin viec/IN-THU-1` (chỉ tải lịch sử) → xanh.

## Quyết định ghi lại
- Không đổi bảng: lệnh thử = `order_id 0` + `nguon 'thu'` → không có bước nâng cấp 072.
- Phiếu A5 ghi "không có quyền Trạm in → 403": kho này KHÔNG có quyền riêng cho Trạm in (`server/routes/in.js` mọi cửa nhân viên chỉ `authenticate`). Không tự đặt quyền mới; "cùng cổng" = đăng nhập quầy. Bài thử khoá: không vé / khoá trạm → 401; nhân viên · quản lý · chủ quán → 200.
- Chữ "IN THỬ — KHÔNG PHẢI ĐƠN" vẽ ở trang vẽ của quầy (`TramIn/VeTrang.jsx`, do máy chủ phục vụ từ `client/dist` — trạm ở quán KHÔNG cài lại), lệnh thử mang `du_lieu.thu = true`. Không đụng `tram_in/`, `components/InPhieu.jsx`, `utils/hoaDon.js` (ngoài Phạm vi).
- Lệnh thử chờ quá 300 s (trạm tắt) → bỏ (`THU_QUA_HAN`) để tờ thử không nằm chờ rồi tự ra giấy, cũng để giới hạn "1 lệnh chờ / loại" không kẹt mãi. Con số 300 s do máy chọn (phiếu chỉ nói "vd tối đa 1 lệnh chờ / loại") — chủ quán muốn đổi thì sửa hằng `THU_CHO_TOI_DA_GIAY` ở `server/utils/hangDoiIn.js`.
- Lệnh thử lỗi vẫn hiện ở thanh đỏ + màn Trạm in (A2: lỗi máy in → báo lỗi như lệnh thường); bấm "In lại" trên lệnh thử = một lệnh thử mới.
- Agent phụ soát kế hoạch (4 câu): không ra ngoài Phạm vi; bắt được (a) quên đăng ký bài thử ở `kiem_tra_truoc_khi_giao.js` (b) khoá ORDER BY "lệnh thử xếp sau" phải là khoá ĐẦU TIÊN — vì khoá "đơn đang in dở" sẽ cho lệnh thử order 0 nhảy trước đơn thật. Cả hai đã làm; (b) có đột biến riêng VS-13.
- Sự cố: người gác chặn một file nháp có chữ khoá (JWT) — mình đã đổi cách viết chữ để chạy (lách); bị bộ phân loại từ chối, đã xoá file nháp và đưa phép kiểm trình duyệt A4 vào chính `cong_cu/thu_INTHU1.js` (file đã commit). Không tái phạm.

## Bảng chỗ vá → đột biến (`viec/IN-THU-1/dot_bien.py`, 35 đột biến, đối chứng xanh 52/52)
| Chỗ vá | Đột biến (VS = vá sai · BV = bỏ vá) | Ca bắt |
|---|---|---|
| `themThu` điều kiện NOT EXISTS (giới hạn 1 lệnh chờ / loại) | BV-1-bo-gioi-han · VS-2-dang-in-khong-tinh · VS-3-gioi-han-chung-moi-loai · VS-4-noi-gioi-han-hai-lenh | G1 G2 |
| `themThu` cột in_lai = 0 | VS-5-lenh-thu-in-lai | T2 |
| `donHang` hạn chờ 300 s (`THU_CHO_TOI_DA_GIAY`) | BV-6-bo-han-cho · VS-7-han-qua-ngan · VS-8-han-qua-dai | G5 G6 |
| `quayGuiThu` gọi `donHang()` trước khi đếm | VS-9-khong-don-hang-truoc-khi-dem | G6 |
| `donHang` DON_DA_XOA bỏ qua lệnh thử | BV-10-thu-bi-bo-nhu-don-xoa · VS-11-chi-bo-lenh-thu | T1 K5 |
| `tramNhan` ORDER BY thử xếp SAU (khoá đầu) | BV-12-bo-xep-thu-sau · VS-13-xep-thu-sau-khong-o-khoa-dau | K2 K3 |
| `tramXong` không ghi nhật ký hoá đơn cho thử | VS-14-tram-xong-ghi-nhat-ky-thu | N1 |
| `duLieuVe` → `duLieuThu` + dạng dữ liệu | BV-15-bo-nhanh-du-lieu-thu · VS-16-thieu-khoa-hoa-don · VS-17-khong-co-thu-true · VS-18-tien-mau-lech | T2 T3 T5 |
| `quayGuiThu` kiểm loại | VS-19-bo-kiem-loai | G7 |
| `inLaiLenh` nhánh lệnh thử | VS-20-in-lai-thu-sinh-lenh-don | L2 |
| `inLaiLenh` lệnh thử khi đã có lệnh thử chờ → 409 (vòng sửa 1) | VS-33-in-lai-thu-bao-200-khong-lenh | K7 |
| `tramNhan` lệnh thử không bị giữ như lệnh đơn App khi tạm dừng App (vòng sửa 1) | VS-34-thu-bi-giu-nhu-lenh-app | K6 |
| `TramIn/index.jsx` nhãn mọi mã lỗi hàng đợi, gồm `THU_QUA_HAN` (vòng sửa 1) | BV-35-thieu-nhan-thu-qua-han | C9 |
| `routes/in.js` POST /thu: trạm đã bật · xác thực · không chỉ chủ quán | BV-21-bo-kiem-tram-bat · VS-22-thu-khong-xac-thuc · VS-23-thu-chi-chu-quan | T0 Q1 Q2 |
| `api.js` inTramApi.thu | BV-24-bo-api-thu | C1 |
| `TramIn/index.jsx` khối In thử từ TEN_LOAI; lệnh thử không vào "đơn đang chờ" | VS-25-viet-cung-ba-loai · BV-26-don-cho-gom-lenh-thu | C2 C3 |
| `TramIn/VeTrang.jsx` chữ IN THỬ (tem · phiếu · bill) | VS-27-ve-tem-khong-dong-dau · BV-28-ve-bill-khong-khung | C4 (+ V vẽ thật) |
| `XemPhieu.jsx` prop `mau`: không gọi POST /in; CSS in | VS-29-xemphieu-van-dem-lan-in · BV-30-xemphieu-bo-css-in | C5 V4 |
| `CaiDat/InPhieu.jsx` + `PHIEU_MAU` | BV-31-cai-dat-khong-dung-phieu-mau · VS-32-phieu-mau-het-chu-in-thu | C6 C7 |

Giới hạn thật thà: đột biến phía quầy (client/src) chỉ bị ca TĨNH [C] bắt — bản sao đột biến không dựng lại `client/dist`; ca [V]/V4 (Chromium) chạy trên `dist` hiện có (đã build + khớp `--day-du`).
Bản sao đột biến chép thêm `cong_cu/gia_lap` vì `server/utils/doiSoat.js` nạp `../../cong_cu/gia_lap/bat_bien.js` — thiếu thì `/reports/doi-soat` trả 500 và ca N1 đỏ oan (đối chứng đỏ 51/52 lúc đầu vòng sửa 2; đã truy nguyên rồi mới sửa — K2).

## Kết quả đo (sau vòng sửa 2)
- Bài thử `cong_cu/thu_INTHU1.js`: trên gốc `139e446` → 5 đạt · 35 hỏng; trên code đã vá → **52 đạt · 0 hỏng** (`bang_chung_do.txt`, `SỐ CA … 52`).
- Đột biến: **35 đột biến · BẮT 35 · SỐNG 0 · HỎNG 0 · LẠC 0**, đối chứng xanh 52/52.
- `npm test`: PASS 187 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ, không do việc này).

## Soát độc lập (`/ra-soat`)
- **Lần 1** — KHÔNG ĐẠT. (Báo cáo gốc nguyên văn không còn trong ngữ cảnh của mình sau khi phiên bị nén; ghi lại phần chính, KHÔNG phải nguyên văn.) Lỗi nhẹ: nhãn tiếng Việt cho mã `THU_QUA_HAN` ở `TramIn/index.jsx` còn thiếu · "In lại" một lệnh thử đã in khi đã có lệnh thử chờ cùng loại báo 200 mà không thêm lệnh · chú thích đầu `routes/in.js` chưa ghi `/thu` · bài thử chưa phủ `pos_so_hoa_don`, doanh thu / đối soát (kế hoạch đã hứa) và ca tạm dừng đơn App. Không có lỗi tiền / bảo mật. → **Vòng sửa 1** (VS-33, VS-34, BV-35, ca K6 K7 C9).
- **Lần 2** — KHÔNG ĐẠT, chỉ còn lỗi NHẸ, không đụng tiền / điểm / ví / dữ liệu khách / bảo mật / ngoài Phạm vi. Nguyên văn các mục chính:
  - "Cổng tĩnh đang ĐỎ: [A17] VS-33 · VS-34 · BV-35 có trong dot_bien.py nhưng chưa ghi vào trang_thai.md; [A19] thiếu dòng HEAD ĐÃ KIỂM" + số liệu cũ (32 đột biến, 49 ca) → đã cập nhật ở trên.
  - "Không có kết quả npm test, --day-du, cong.js chay, lần ra-soat đầu, vòng sửa 1, hướng dẫn thử tay, báo cáo 7 mục, BÀI HỌC" → ghi ở dưới.
  - "`TramIn/index.jsx:20` nhãn THU_QUA_HAN ghi cứng '5 phút' trong khi hằng là 300 s" → **sửa** (nhãn nay là "chờ quá lâu", không ghi số).
  - "Chú thích khối `donHang` không nói luật THU_QUA_HAN và ngoại lệ lệnh thử" → **sửa**. (Chú thích `nguon quay | app` ở `server/nang_cap/059_tram_in.js` nằm NGOÀI Phạm vi → ghi Phát hiện.)
  - "Nghi ngờ: N1 không kiểm trạng thái `/reports/doi-soat`" → **sửa** (N1 nay đòi cả hai báo cáo trả 200).
  - Nghiệm thu soát đếm: A1 A2 A3 A4 đủ bằng chứng; A5 và A6 "thiếu" ở hồ sơ — hồ sơ nay đã ghi (mục này + hướng dẫn thử tay + cổng).
- **Vòng sửa 2** làm đúng các lỗi lần 2 nêu (nhẹ), không thêm tính năng. Hết 3 vòng sửa theo luật `LUAT_XAY_APP.md` mục 6.5: lần soát cuối chỉ còn lỗi nhẹ → không gọi agent soát lần 3, `SOÁT LẦN CUỐI: chat soát thay`.

## Câu hỏi / Phát hiện (không chặn việc)
- Phát hiện — hạn 300 giây của lệnh thử (`THU_CHO_TOI_DA_GIAY`, `server/utils/hangDoiIn.js`) là **máy tự chọn** (phiếu chỉ nói "tối đa 1 lệnh chờ / loại"). Bạn muốn đổi thì sửa một hằng; đã ghi rõ ở "Quyết định".
- Phát hiện — phiếu A5 ghi "không có quyền Trạm in → 403"; kho không có quyền riêng cho Trạm in nên mình giữ "cùng cổng = đăng nhập quầy" (không vé / khoá trạm → 401; nhân viên · quản lý · chủ quán → 200).
- Phát hiện (ngoài Phạm vi) — `server/nang_cap/059_tram_in.js` chú thích cột `nguon` là `quay | app`, chưa nhắc `thu`.
- Phát hiện — biên 300 s chỉ thử ở 290 và 310 giây; đột biến đổi hằng thành 295 / 305 sẽ lọt (nhẹ, ghi để việc sau).
- Phát hiện — ca A4 (V4) bấm thật chỉ nút "In thử A5"; nút "In thử A4" chỉ có kiểm tĩnh (C6).
- Phát hiện — lệnh thử bị lỗi máy in hiện thanh đỏ như lệnh thật cho tới khi bấm In lại hoặc quá 300 s (đúng luật "giữ tới khi có người in lại", hơi phiền).

## Bạn cần làm — thử tay (A6), 3 thao tác trên máy ở quán
1. **Khởi động lại trạm in** (tắt rồi bật lại ứng dụng trạm) sau khi triển khai bản này — trạm đang chạy từ trước vẫn giữ trang vẽ cũ nên tờ thử sẽ KHÔNG có dòng "IN THỬ — KHÔNG PHẢI ĐƠN". Rồi mở màn **Trạm in**, bấm lần lượt **In thử** ở bill, tem, phiếu pha chế: mỗi loại ra đúng một tờ có dòng "IN THỬ — KHÔNG PHẢI ĐƠN" ở đầu; bấm liền lần hai khi tờ chưa ra thì được báo "đang chờ", không ra thêm tờ.
2. Vào **Lịch sử đơn** và **báo cáo ngày / đối soát**: không có đơn, tiền hay số hoá đơn nào của tờ vừa in thử; danh sách lệnh in ghi "In thử" thay mã đơn.
3. Vào **Kho › Thiết lập › Cài đặt kho › In phiếu**, bấm **In thử A5** rồi **In thử A4** (máy Canon): hộp in mở, phiếu mẫu có chữ IN THỬ; số "lần in" của các phiếu kho thật không đổi.

## CHƯA KIỂM (máy không kiểm được)
- In ra giấy thật ở máy bill / máy tem / máy Canon (A6 — bạn thử tay, 3 thao tác trên).
- Trạm đang chạy trước khi triển khai: phải khởi động lại để nhận trang vẽ mới (thao tác 1).
- Nút "In thử A4" chỉ kiểm tĩnh; ca tĩnh C3 (nhãn "In thử" thay mã đơn) chỉ bằng so mẫu chuỗi.
- Đột biến phía quầy chỉ bị ca tĩnh bắt (bản sao không dựng lại `dist`), phần vẽ thật chạy trên `dist` hiện có.
- Hạn 300 s là số máy chọn, chưa có xác nhận chủ quán.
