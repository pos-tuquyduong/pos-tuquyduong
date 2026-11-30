# TOPPING-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/TOPPING-2`; cây sạch; `git fetch` xong.
- Hai SHA: HEAD `bfc57f3` = FETCH_HEAD `bfc57f3` (bằng nhau, không cần kéo).
- `git log --oneline -3`:
  - `bfc57f3 PHIEU: TOPPING-2 — so phan toi da moi topping vao Cai dat, mac dinh 10 (thu App KH 29.11, chu quan bo gioi han 3) — chat ban 42`
  - `d4f446a Merge pull request #113 from pos-tuquyduong/viec/KHO-GON-2`
  - `723fe5b KHO-GON-2: chat ghep main 47094277, HEAD DA KIEM 0ab0e51a — chat ban 42`
- Có commit `PHIEU: TOPPING-2` (bfc57f3).
- Kho mở ở dạng nông (`--is-shallow-repository` = true) nên `npm test` đỏ oan ở BH2 G1 + NDAPI1 A2 (không thấy commit cũ `cbbb809`). Đã chạy `git fetch -q --unshallow origin viec/TOPPING-2` (chỉ tải lịch sử) → xanh.

## Nhật ký
- 30.11.2026 · máy Sonnet 5.5 · bước 2–3 đọc code + kế hoạch (agent phụ soát kế hoạch: bổ sung đăng ký bài vào `kiem_tra_truoc_khi_giao.js`, build `dist`, ca T15f, ca K5 quản lý PUT 200 → đã làm).
- Bước 4–6: bài thử đỏ trên gốc → vá → xanh; `npm test` 137/137; `--day-du` 141/141.

## Chỗ vá → đột biến (viec/TOPPING-2/dot_bien.py — đối chứng xanh 98 ca; 35/35 BẮT)
| Chỗ vá | Đột biến |
|---|---|
| topping.js hằng mặc định 10 | BV-mac-dinh-ve-3 |
| topping.js `docToiDaPhan` đọc Cài đặt | BV-bo-doc-cai-dat |
| topping.js `chuanToiDaPhan` (trim / trần 20) | VS-doc-khong-trim · VS-tran-nhan-21 |
| topping.js `dongTopping` so `phan > toiDa` + lời lỗi | VS-nho-hon-bang-sai-nguong · VS-nuoi-qua-1 · VS-loi-ghi-so-mac-dinh |
| products.js menu quầy | BV-menu-quay-so-cu |
| kh/index.js `/menu` | BV-menu-app-so-cu |
| settings.js kiểm PUT | BV-bo-kiem-put · VS-put-chan-ca-rong |
| KhungChonMon.jsx `|| 10` | BV-quay-mac-dinh-1 |
| ToppingToiDa.jsx khoá ô khi chỉ xem / hằng khớp máy chủ | BV-o-cai-dat-khong-khoa · VS-o-mac-dinh-lech-may-chu |
| ToppingToiDa.jsx `thanLuu` / `docSo` (dòng ĐỊNH NGHĨA tên khoá lưu + đọc) | VS-o-ghi-nham-khoa · VS-o-doc-nham-khoa · VS-o-docso-bo-trim |
| ToppingToiDa.jsx từng THAM SỐ của dòng dùng: deps của `useEffect`, URL `api.get`, đường lỗi tải, chữ báo sau lưu, `min` / `max` / `placeholder` (T56 · T56g · T56h · T56i) | BV-o-effect-bo-deps · VS-o-effect-deps-so · VS-o-get-sai-duong · VS-o-nuot-loi-tai · VS-o-thong-bao-dao · VS-o-max-sai · VS-o-min-0 · VS-o-placeholder-sai |
| ToppingToiDa.jsx dòng DÙNG: `api.put(thanLuu)`, `setSo(docSo)`, `api.get`, `catch`, quyền, `onChange` (chạy component thật, T56–T56f) | VS-o-luu-nham-khoa-o-cho-goi · VS-o-doc-nham-khoa-o-cho-goi · BV-o-bo-doc-cai-dat · VS-o-nuot-loi-luu · VS-o-sai-quyen · VS-o-onchange-rong |
| Settings.jsx gắn ô (có / đúng tab Giá bán) | BV-o-khong-gan-vao-cai-dat · VS-o-gan-nham-tab |
| HOP_DONG_API_KH.md v22 + dòng :54 | BV-hop-dong-khong-tang-ban · VS-hop-dong-con-hom-nay-3 |

Tên đột biến (đủ): BV-mac-dinh-ve-3, BV-bo-doc-cai-dat, VS-doc-khong-trim, VS-tran-nhan-21, VS-nho-hon-bang-sai-nguong, VS-nuoi-qua-1, VS-loi-ghi-so-mac-dinh,
BV-menu-quay-so-cu, BV-menu-app-so-cu, BV-bo-kiem-put, VS-put-chan-ca-rong, BV-quay-mac-dinh-1, BV-o-cai-dat-khong-khoa, BV-o-khong-gan-vao-cai-dat,
VS-o-mac-dinh-lech-may-chu, BV-hop-dong-khong-tang-ban, VS-hop-dong-con-hom-nay-3, VS-o-ghi-nham-khoa, VS-o-doc-nham-khoa, VS-o-gan-nham-tab, VS-o-luu-nham-khoa-o-cho-goi, VS-o-doc-nham-khoa-o-cho-goi, BV-o-bo-doc-cai-dat, VS-o-nuot-loi-luu,
VS-o-sai-quyen, VS-o-onchange-rong, VS-o-docso-bo-trim, BV-o-effect-bo-deps, VS-o-effect-deps-so, VS-o-get-sai-duong, VS-o-nuot-loi-tai, VS-o-thong-bao-dao,
VS-o-max-sai, VS-o-min-0, VS-o-placeholder-sai.

## Phát hiện (ngoài Phạm vi — không sửa)
- Ô topping có nút Lưu riêng trong tab Giá bán: gõ số rồi đổi tab thì mất im lặng (hàm `doiThe` Settings.jsx chỉ đếm `demThayDoi()` của bảng giá). Cùng khuôn các thẻ có nút Lưu riêng đã có (MauVoucher, TichDiem) — giới hạn đã biết, không mở rộng việc này.
- `server/utils/donApp.js:83–87` `LY_DO_NGAN` chưa có `TOPPING_SO_PHAN`: nếu chủ quán hạ số tối đa đúng lúc có phiên QR App đang chờ, khách chỉ thấy câu chung "đơn không còn hợp lệ" (hành vi sẵn có của TOPPING-1 với mọi lỗi topping; donApp.js thuộc mục Cấm của phiếu).
- `kh/index.js` `/menu` đọc `docToiDaPhan` một lần nữa song song với `menuApp()` (đã đọc trong `layMenuQuay`) — thừa một truy vấn nhỏ, không sai.
- Giỏ treo / bill chưa in mà chủ quán hạ số xuống thấp hơn số phần đã chọn: quầy báo lỗi lúc ghi đơn (TOPPING_SO_PHAN) — chấp nhận.
- `viec/TOPPING-1/dot_bien.py:30` neo `phan > TOPPING_TOI_DA_PHAN ||` (đột biến VS-qua-3-phan-lot) không còn khớp sau khi bỏ hằng cũ → chạy lại bộ đó sẽ HỎNG; việc TOPPING-1 đã đóng, bài thay thế ở `viec/TOPPING-2/dot_bien.py`.
- `ban_mau_pos/ban_mau_pos.html:247,371,389` còn viết cứng `TOPPING_TOI_DA_PHAN=3` (bản vẽ đã chốt, CLAUDE.md §9 — đổi cần hỏi chủ quán): bản mẫu chưa khớp luật "tối đa 10 theo Cài đặt".
- App KH (kho riêng): phiếu dặn "không phải đổi code" nếu đọc `topping_toi_da_phan` mỗi lần tải menu; nếu App có chép cứng 3 ở màn chọn topping thì cần báo (hợp đồng v22 đã ghi dòng này).
- `kiem_tra_truoc_khi_giao.js` in dòng "đã dọn bớt 7 chỗ → HẠ NGUONG_ROUTE_GHI_KHONG_LOIGHI xuống 40" (CẢNH BÁO 1) — có từ trước, không liên quan việc này.

## Soát độc lập — vòng 1 (KHÔNG ĐẠT nhẹ) — báo cáo của agent soát, tóm lại nguyên các mục chính
- LỖI 1 (K3): ToppingToiDa.jsx đọc / ghi khoá chỉ có bài vẽ HTML tĩnh; hai đột biến đổi tên khoá vẫn SỐNG (85 đạt · 0 hỏng) → vòng sửa 1 tách `thanLuu` / `docSo`, thêm T52c–T52f + VS-o-ghi-nham-khoa / VS-o-doc-nham-khoa — NHƯNG chỉ khoá dòng ĐỊNH NGHĨA hàm (xem vòng 2 bên dưới).
- LỖI 2 (K4): ô có nút Lưu riêng không vào cơ chế "chưa lưu" khi đổi tab → ghi Phát hiện (cùng khuôn MauVoucher / TichDiem), không sửa.
- LỖI 3 (K3, mức thấp): T53 chỉ dò `<ToppingToiDa />` có ở đâu đó → ĐÃ SỬA: cắt đúng thân tab Giá bán + đột biến VS-o-gan-nham-tab (BẮT).
- LỖI 4: nhánh "chỉ xem" gần như không chạy (tab đã đòi manage_settings) — phiếu B1 đòi nó, giữ.
- NGHIỆM THU: 12/12 mục có bằng chứng; K1 không câu sai; Phạm vi / Cấm sạch; dist khớp; đường tiền không đổi. Máy chủ: 17 đột biến ban đầu đều BẮT, không tìm ra đột biến sót.
- CHƯA SOÁT ĐƯỢC: thử tay trên giao diện thật; App KH có chép cứng 3 hay không; Turso / Render thật.
- BÀI HỌC (từ soát): ô Cài đặt mới phải có ca chạy hàm lưu và so tên khoá với máy chủ (KHOÁ); ô trong thẻ có cơ chế "chưa lưu" thì đăng ký vào đó (NGUYÊN TẮC).

## Soát độc lập — vòng 2 (KHÔNG ĐẠT, một lỗ K3) → vòng sửa 2
- LỖI (K3, đúng khuôn lỗi 1 vòng 1): component không có ca chứng minh nó GỌI `thanLuu` / `docSo`; ba đột biến ở dòng DÙNG hàm (`api.put('/settings', { settings: { topping_toi_da: … } })`, `setSo(String((r.data||{}).topping_toi_da …))`, bỏ `api.get`) đều SỐNG; thêm `catch {}` nuốt lỗi, đổi quyền, `docSo` bỏ `.trim()` cũng SỐNG. Báo cáo vòng sửa 1 ghi "ĐÃ SỬA" quá lời (K1) — đã sửa câu ở mục vòng 1 trên.
- ĐÃ SỬA (vòng sửa 2): thêm T56–T56f CHẠY component thật bằng bộ hook tối giản (useState / useEffect), lấy `onChange` / `onClick` từ cây trả về và gọi: GET đúng 1 lần + điền ô theo khoá máy chủ ("  6 " → "6"), hỏi quyền đúng `manage_settings`, gõ vào ô, bấm Lưu → đúng 1 PUT `/settings` thân `{ settings: { <khoá máy chủ>: "8" } }`, trống → "", máy chủ từ chối → báo LỖI không báo "đã lưu". Thêm 7 đột biến đặt ở dòng dùng (VS-o-luu-nham-khoa-o-cho-goi, VS-o-doc-nham-khoa-o-cho-goi, BV-o-bo-doc-cai-dat, VS-o-nuot-loi-luu, VS-o-sai-quyen, VS-o-onchange-rong, VS-o-docso-bo-trim) — cả 27/27 BẮT.
- Việc khác vòng 2 đã kiểm ĐÚNG: T53 theo tab; Phạm vi / Cấm sạch; số ca 89→95 khớp; mọi tên đột biến có trong trang_thai (nay 27).
- (câu "CÒN SỐNG, VÔ HẠI … chữ thông báo / max / min / placeholder" ở bản trước QUÁ LỜI — soát lần 3 chạy đột biến thì thấy `max="10"` chặn mũi tên ở 10 trong khi máy chủ nhận tới 20; chữ báo sau lưu là toast xác nhận duy nhất. Đã khoá ở vòng sửa cuối.)
- BÀI HỌC (từ soát vòng 2): tách hàm thuần để dễ so tên khoá là chưa đủ — phải chạy component thật và đặt đột biến ở dòng DÙNG hàm; báo cáo vòng sửa chỉ ghi "ĐÃ SỬA" khi đột biến đặt ở chỗ người dùng chạm tới đã BẮT (K1/K3).

## Soát độc lập — lần 3 (KHÔNG ĐẠT nhẹ: chỉ còn lỗi giao diện, không tiền / điểm / ví / bảo mật / ngoài Phạm vi) → vòng sửa cuối theo LUAT_XAY_APP §6.5
- LỖI 1 (K3): bộ hook giả bỏ qua mảng deps của `useEffect` → bỏ `[]` hay đổi `[so]` vẫn xanh (trên React thật: mỗi lần gõ, GET chạy lại và ghi đè số vừa gõ).
- LỖI 2 (K3): `api.get` giả không ghi URL → `api.get('/setting')` vẫn xanh.
- LỖI 3 (K3/K4): `.catch(() => {})` ở đường TẢI vẫn xanh (chỉ đường LƯU có ca lỗi).
- LỖI 4 (K3 thấp): chữ báo sau lưu, `max` / `min` / `placeholder` không có ca; câu "vô hại" quá lời.
- ĐÃ SỬA (vòng sửa cuối): bộ hook giả ghi lại deps / URL GET / nội dung `baoXong`; T56 khẳng định đúng `/settings` một lần và deps `[]`; T56g `min`=1, `max`=trần máy chủ, `placeholder`=mặc định máy chủ; T56h hai câu báo; T56i tải THẤT BẠI → báo lỗi. 8 đột biến mới (đặt ở từng tham số của dòng dùng) — 35/35 BẮT, 98 ca xanh, trên gốc 16 đạt · 69 hỏng · 85 ca.
- Soát lần 3 xác nhận ĐÚNG: T56–T56f chạy component thật; Phạm vi / Cấm sạch; máy chủ sạch (một vị từ `chuanToiDaPhan`); tiền không đổi; `dist` khớp; K1 không sai số.
- CHƯA SOÁT ĐƯỢC (vẫn): React DOM thật (deps thực tế của useEffect — chỉ mô phỏng), thử tay điện thoại / quầy, Turso / Render thật, App KH có chép cứng 3 hay không.
- BÀI HỌC: bộ hook giả bỏ qua tham số nào của React (deps, URL, chữ báo) thì tham số đó không có ca thử; mỗi đường bất đồng bộ cần ca THÀNH CÔNG và THẤT BẠI riêng; khi báo "BẮT hết" phải liệt kê theo từng THAM SỐ của dòng dùng, và chạy đột biến để kiểm chữ "vô hại" chứ không đoán.

SOÁT LẦN CUỐI: chat soát thay

## Câu hỏi
(không có)
