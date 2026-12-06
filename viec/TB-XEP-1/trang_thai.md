# TB-XEP-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/TB-XEP-1` · HEAD = FETCH_HEAD = `bb4e408` (bằng nhau, không kéo gì).
- `git log --oneline -3`:
  - `bb4e408 PHIEU: TB-XEP-1 — chat ban 47 (chu quan duyet mau tab 7 luc 06.12 11:27)`
  - `03362bc Merge pull request #157 from pos-tuquyduong/viec/PHA-CHE-GON-1`
  - `4814f7f PHA-CHE-GON-1: chat ban 46 soat lan cuoi, HEAD DA KIEM fcabcf6c`
- Có commit `PHIEU: TB-XEP-1` (đứng đầu). Cây sạch.

## Tiến độ
- [x] Bước 1 đối chiếu · [x] Bước 2 đọc code · [x] Bước 3 viết `ke_hoach.md`
- [ ] Bước 4 trở đi: **DỪNG ở `## Câu hỏi` dưới đây** — chưa viết bài thử, chưa sửa code. Chưa có dòng code nào của việc này.
- Agent phụ soát kế hoạch (bước 3): CHƯA chạy — kế hoạch còn phụ thuộc câu trả lời Q1, chạy sau khi chủ quán trả lời (soát một kế hoạch sắp đổi là tốn thừa).

## Câu hỏi

**Q1 (chặn việc) — 🔔 đặt ở đâu? Phiếu A1.4 ghi "🔔 trên thanh đầu (mọi màn, mọi cỡ)", nhưng quầy KHÔNG CÓ "thanh đầu" chung.**

Mình đọc code lượt này: `Layout.jsx:166-244` chỉ có thanh bên trái (máy tính) + thanh dưới (điện thoại) + `<main>` (dải đơn App, thanh trạm in, thanh Ahamove rồi tới nội dung màn). Mỗi màn tự có đầu trang riêng: `.page-header` (`index.css:166`) ở các màn thường, còn Bán hàng có hàng "tên quán + 3 nút biểu tượng" riêng (`banHang.css`, lớp `.bh-hang-quan` / `.bh-nut-bd`, nằm ngoài Phạm vi). Mình không mở được bản mẫu tab ⑦ (công cụ đọc artifact bị người gác chặn) nên không thấy "thanh đầu" trong mẫu là gì.

Đặt sai thì chuông đè lên nút "Lưu" / nút biểu tượng của Bán hàng ở góc phải trên — quầy đang chạy thật nên mình không đoán. Ba cách, mình **đề xuất cách 1**:

1. **Nút 🔔 tròn nhỏ (40 px) nổi cố định ở góc phải trên, thẻ thông báo xếp ngay dưới nó** — nằm trọn trong Phạm vi phiếu (`Layout.jsx` + `index.css`), làm được ngay. Nhược: ở vài màn nó nằm lên vùng nút phải của đầu trang. Mình sẽ đo màn thật ở 3 cỡ và né bằng cách chừa chỗ bên phải `.page-header` (CSS trong `index.css`), nhưng riêng hàng nút biểu tượng của Bán hàng thì cần chủ quán xem tay.
2. **Thêm một thanh đầu mỏng (~32 px) trong luồng trang**, chứa chuông + nơi đứng của dải trên cùng. Không đè gì, nhưng mất 32 px chiều cao ở MỌI màn, và Bán hàng tính chiều cao cứng `calc(100vh - 90px)` (`banHang.css:4`, ngoài Phạm vi) nên phải sửa thêm file đó → cần chủ quán cho thêm `client/src/pages/BanHang/banHang.css` vào Phạm vi.
3. **Chuông trong thanh bên (máy tính) + trong ngăn "Thêm" (điện thoại)** — không đè gì, nhưng điện thoại phải mở menu mới thấy số → trái ý "mọi màn, mọi cỡ".

Bạn chốt giúp: cách 1, 2 hay 3 (hoặc chỉ cho mình chỗ trong bản mẫu tab ⑦).

**Q2 (không chặn — mình tự chọn, báo để bạn biết) — 🔔 đếm những gì?** Mình đề xuất danh sách 🔔 gồm: mọi THẺ góc phải + mọi LỖI ĐỎ giữa dưới (`baoLoi`, vì cái mới thay cái cũ nên lỗi cũ có thể mất). KHÔNG đưa "Đã lưu…/Đã thu…" (`baoXong`) vào — mỗi lần lưu cộng 1 số thì chuông vô nghĩa. Không đúng ý thì nói, đổi một dòng.

## Phát hiện (không sửa)
- **Phiếu nói các thanh "Hoàn tác 5 giây" HIỆN CÓ ở `Orders.jsx`, `Settings.jsx`, `HopHuyDon.jsx` — code thật không có.** `grep -in "hoàn tác"` ở 3 file chỉ ra: `Orders.jsx:244` (chữ trong hộp xác nhận xoá), `Settings.jsx:284-292, 1417, 1446` (nút "Hoàn tác claim ưu đãi" — không phải thanh 5 giây), `HopHuyDon.jsx:4` (dòng ghi "Không hoàn tác 5 giây"). Luật 2 của bản mẫu (CLAUDE.md §9) mới là thiết kế, chưa dựng. Hệ quả cho việc này: "không đè lên thanh Hoàn tác" chưa đo được trên màn thật; mình sẽ chừa sẵn một biến CSS chiều cao cho thanh dưới để việc dựng Hoàn tác sau này đứng cùng chỗ, và ghi rõ ở CHƯA KIỂM.
- `thu_GIAODIEN1.js` A13, `thu_GIAOMATAI1.js` W9, `thu_BAO1a.js` A1–A13 ghim cứng chuỗi trong `Layout.jsx` / số "tối đa 3" của hộp giữa dưới → các bài này PHẢI sửa theo hành vi chủ quán đã duyệt (luật xây app §6.8: bài sửa thường — đỏ trên gốc, xanh trên code mới, có dòng `SỐ CA`; không ghi vào "Bài thử cũ sửa"). Đã kê trong `ke_hoach.md`.
