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

## Chỗ vá → đột biến (viec/TOPPING-2/dot_bien.py — đối chứng xanh 95 ca; 27/27 BẮT)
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
| ToppingToiDa.jsx dòng DÙNG: `api.put(thanLuu)`, `setSo(docSo)`, `api.get`, `catch`, quyền, `onChange` (chạy component thật, T56–T56f) | VS-o-luu-nham-khoa-o-cho-goi · VS-o-doc-nham-khoa-o-cho-goi · BV-o-bo-doc-cai-dat · VS-o-nuot-loi-luu · VS-o-sai-quyen · VS-o-onchange-rong |
| Settings.jsx gắn ô (có / đúng tab Giá bán) | BV-o-khong-gan-vao-cai-dat · VS-o-gan-nham-tab |
| HOP_DONG_API_KH.md v22 + dòng :54 | BV-hop-dong-khong-tang-ban · VS-hop-dong-con-hom-nay-3 |

Tên đột biến (đủ): BV-mac-dinh-ve-3, BV-bo-doc-cai-dat, VS-doc-khong-trim, VS-tran-nhan-21, VS-nho-hon-bang-sai-nguong, VS-nuoi-qua-1, VS-loi-ghi-so-mac-dinh,
BV-menu-quay-so-cu, BV-menu-app-so-cu, BV-bo-kiem-put, VS-put-chan-ca-rong, BV-quay-mac-dinh-1, BV-o-cai-dat-khong-khoa, BV-o-khong-gan-vao-cai-dat,
VS-o-mac-dinh-lech-may-chu, BV-hop-dong-khong-tang-ban, VS-hop-dong-con-hom-nay-3, VS-o-ghi-nham-khoa, VS-o-doc-nham-khoa, VS-o-gan-nham-tab, VS-o-luu-nham-khoa-o-cho-goi, VS-o-doc-nham-khoa-o-cho-goi, BV-o-bo-doc-cai-dat, VS-o-nuot-loi-luu,
VS-o-sai-quyen, VS-o-onchange-rong, VS-o-docso-bo-trim.

## Phát hiện (ngoài Phạm vi — không sửa)
- Ô topping có nút Lưu riêng trong tab Giá bán: gõ số rồi đổi tab thì mất im lặng (hàm `doiThe` Settings.jsx chỉ đếm `demThayDoi()` của bảng giá). Cùng khuôn các thẻ có nút Lưu riêng đã có (MauVoucher, TichDiem) — giới hạn đã biết, không mở rộng việc này.
- `server/utils/donApp.js:80–86` `LY_DO_NGAN` chưa có `TOPPING_SO_PHAN`: nếu chủ quán hạ số tối đa đúng lúc có phiên QR App đang chờ, khách chỉ thấy câu chung "đơn không còn hợp lệ" (hành vi sẵn có của TOPPING-1 với mọi lỗi topping; donApp.js thuộc mục Cấm của phiếu).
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
- CÒN SỐNG, VÔ HẠI (ghi nhận, không khoá): `max=` / `min=` / `placeholder` / nhãn / chữ thông báo của ô — chỉ hiển thị; `docSo` bỏ `.trim()` đã khoá (VS-o-docso-bo-trim).
- BÀI HỌC (từ soát vòng 2): tách hàm thuần để dễ so tên khoá là chưa đủ — phải chạy component thật và đặt đột biến ở dòng DÙNG hàm; báo cáo vòng sửa chỉ ghi "ĐÃ SỬA" khi đột biến đặt ở chỗ người dùng chạm tới đã BẮT (K1/K3).

## Câu hỏi
(không có)
