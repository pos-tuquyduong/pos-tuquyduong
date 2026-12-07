# IN-THU-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/IN-THU-1`. Cây sạch lúc mở. `git fetch origin viec/IN-THU-1` → HEAD = FETCH_HEAD = `139e446` (đã đủ commit của origin, không kéo).
- `git log --oneline -3`:
  - `139e446 PHIEU: IN-THU-1 — nut In thu cho tung loai to (chat ban 47)`
  - `872e600 Merge pull request #171 from pos-tuquyduong/viec/TB-XEP-1`
  - `ffcea10 Merge pull request #173 from pos-tuquyduong/viec/KHO-CHAM-1`
- Có commit `PHIEU: IN-THU-1` (139e446) — mốc để chạy `cong.js`.

## Quyết định ghi lại
- Không đổi bảng: lệnh thử = `order_id 0` + `nguon 'thu'` → không có bước nâng cấp 072.
- Phiếu A5 ghi "không có quyền Trạm in → 403": kho này KHÔNG có quyền riêng cho Trạm in (`server/routes/in.js` mọi cửa nhân viên chỉ `authenticate`). Không tự đặt quyền mới; "cùng cổng" = đăng nhập quầy. Bài thử khoá: không vé / khoá trạm → 401.
- Agent phụ soát kế hoạch (4 câu): không ra ngoài Phạm vi; bắt được (a) quên đăng ký bài thử ở `kiem_tra_truoc_khi_giao.js` (b) khoá ORDER BY "lệnh thử xếp sau" phải là khoá ĐẦU TIÊN — vì khoá "đơn đang in dở" sẽ cho lệnh thử order 0 nhảy trước đơn thật. Cả hai đã đưa vào kế hoạch.
