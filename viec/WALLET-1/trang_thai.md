# WALLET-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/WALLET-1`; cây sạch; `HEAD` = `FETCH_HEAD` = `63e0f7e` (không cần kéo).
- `git log --oneline -3`:
  - `63e0f7e PHIEU: WALLET-1 — phieu (chat ban 44, 01.12)`
  - `00ce143 Merge pull request #124 from pos-tuquyduong/viec/GON-MENU-1`
  - `d11f633 GON-MENU-1: chat ban 44 soat lan cuoi, HEAD DA KIEM 974b29d7`

## Đã làm
- Đọc phiếu, `CLAUDE.md`, `KHUON_LOI.md`, code vùng sửa (xem `ke_hoach.md`). Viết `ke_hoach.md`. CHƯA viết bài thử, CHƯA sửa code.

## Câu hỏi
(Việc này không đụng tiền / dữ liệu khách nên phiếu không chờ duyệt kế hoạch — nhưng đang bị chặn ở hai chỗ dưới đây, mình dừng theo luật.)

1. **Cài thư viện ký thẻ.** Phiếu cho dùng MỘT trong `passkit-generator` / `node-forge`, nhưng người gác chặn mọi lệnh `npm install` / `npm view`
   (`[NPM-LENH]`: "npm chỉ cho test, ci, run, ls — thêm thư viện phải hỏi chủ quán"). Hiện `npm ls` không có thư viện nào trong hai thư viện đó.
   Tự viết chữ ký PKCS#7 bằng `crypto` thuần thì dài hơn 50 dòng và kém an toàn hơn thư viện (luật LUAT_XAY_APP §3), nên mình KHÔNG tự viết.
   **Đề xuất của mình: dùng `passkit-generator`** (một thư viện lo cả ký lẫn nén zip). Bạn làm MỘT trong hai cách:
   (a) tự chạy `npm install passkit-generator` ở gốc kho rồi commit `package.json` + `package-lock.json` lên nhánh này; hoặc
   (b) cho phép máy chạy đúng lệnh `npm install passkit-generator` (nới người gác cho riêng việc này). Báo mình chọn (a) hay (b), mình làm tiếp.
2. **Mở rộng Phạm vi — giao diện công tắc.** Phiếu yêu cầu "Quản lý › Cài đặt quán › App khách hàng hiện 'Thẻ Ví Apple: đã cài / chưa cài'" + công tắc (A3, A4).
   Nội dung thẻ đó nằm ở `client/src/pages/CaiDat/AppKhachHang.jsx` (`Settings.jsx:1846-1847` chỉ vẽ `<AppKhachHang />`) và hàm gọi máy chủ phải thêm vào
   `client/src/utils/api.js` — **cả hai không có trong Phạm vi** (chỉ có `Settings.jsx`). Đề xuất: thêm đúng hai file đó vào Phạm vi.
   (Máy chủ: công tắc dùng khoá `the_vi_bat` qua `PUT /api/pos/settings` có sẵn; trạng thái "đã cài" qua cửa nhân viên mới trong `server/routes/kh/quay.js` — trong Phạm vi.)
3. **Hợp đồng + thư App.** Phiếu bảo "chuyển WALLET-1 từ 'Đã hẹn'" nhưng `HOP_DONG_API_KH.md` trên nhánh này (PHIEN_BAN 26, mục "Đã hẹn" dòng 424-440) **không có** dòng
   WALLET-1 (PR #125 chưa vào main 00ce143), và `BAO_APPKH.md` + thư mục `claude/` (nguồn phiếu) **không có trong kho**; `BAO_APPKH.md` cũng ngoài Phạm vi.
   Đề xuất: mình thêm thẳng cửa `GET /the-vi` vào bảng cửa + Ghi chú + nhật ký + `PHIEN_BAN` 27 (nếu #125 vào main trước thì bạn giải xung đột số bản), và
   viết nội dung báo App iPhone vào `viec/WALLET-1/BAO_APPKH.md` (trong Phạm vi) để bạn chuyển — không tạo `BAO_APPKH.md` ở gốc. Nếu bạn muốn khác thì báo.

Bạn trả lời được ba câu thì mình làm tiếp từ bước 4 (bài thử đỏ trước). Việc này chưa có gì để soát bảo mật / `cong.js chay` (chưa có code).

## Phát hiện (ngoài phạm vi, không sửa)
- Phiếu ghi logo "có sẵn trong client/public": chỉ có `icons/icon-512x512.png` (+72…384). Cỡ Ví cần (29/58/160/320 px) mình sẽ thu nhỏ từ icon-512 vào `server/assets/the_vi/`.
- Chưa kiểm: Render dùng Node nào (engines ghi `>=18`); `passkit-generator` bản mới có thể đòi Node mới hơn — sẽ kiểm khi cài.
