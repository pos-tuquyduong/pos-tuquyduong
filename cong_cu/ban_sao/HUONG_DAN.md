# Tổng duyệt — bản sao toàn bộ quán, chạy thử trước khi gộp

**Việc này là gì.** Một lệnh dựng một "quán giả" trên máy tạm: máy chủ POS thật nhưng kho dữ liệu tạm, ngân hàng giả, Ahamove giả, máy in giả.
Một trình duyệt tự đóng vai nhân viên và màn hình khách, bấm như người thật; mọi con số (màn thu tiền, màn khách, tờ in, bill trong App,
báo cáo ngày…) được so với "trọng tài" tính tay của KHOP-TIEN-1. Cuối cùng ra **một trang `tong_duyet.html`**: mỗi tình huống có ảnh và
dòng số, chỗ nào sai thì đỏ.

Bản sao **không nối máy thật**: không Turso, không tên miền quán, không ngân hàng thật, không khoá / mật khẩu thật nào. Nó chỉ nghe trên
chính máy tạm (`127.0.0.1`); mọi kết nối ra ngoài bị chặn.

---

## 1. Chạy trên máy Claude (một lệnh)

Chat hoặc máy chạy ở gốc kho:

```bash
node cong_cu/ban_sao/chay.js --nhanh
```

- `--nhanh` (máy Claude đo ngày 23.12: khoảng 5 phút): tự thử 10 kịch bản cũ + kịch bản bản sao 10–18 + khớp tiền các đơn cố định + một ngày bán giả 100 đơn.
- `--day-du` (máy Claude đo: khoảng 5 phút — các phần chạy song song nên chỉ lâu hơn chút): thêm khung điện thoại, một ngày bán 300 đơn, khớp tiền 500 đơn ngẫu nhiên.
- `--hat 7`: hạt của ngày bán giả — cùng hạt là cùng các đơn, chạy lại được y hệt.
- `--ra <thư mục>`: chỗ để trang kết quả (mặc định thư mục tạm của máy, dòng cuối lệnh in đường dẫn).
- `--so-voi <ket_qua.json của lần trước>`: đánh dấu mỗi chỗ đỏ là **MỚI** hay **như lần trước**. Tệp mốc phải nằm NGOÀI thư mục `--ra`
  (thư mục `--ra` bị dọn trước khi chạy) — chép tệp ra chỗ khác trước; để trong `--ra` thì lệnh từ chối ngay, không chạy.
- `--chi 11_,18_`: chỉ chạy vài kịch bản (dùng khi sửa một chỗ).

Dòng cuối: `Bản sao: N tình huống · X đỏ · S s · ĐẠT` (hoặc `KHÔNG ĐẠT`). Thoát 0 = xanh, 1 = có đỏ, 2 = bản sao sập, 3 = từ chối chạy
(ví dụ máy đang có biến kết nối kho thật, hoặc thư mục `--ra` có sẵn file lạ — lệnh không bao giờ xoá thư mục lạ).

**Khi bản sao SẬP (thoát 2) — KHÔNG có trang `tong_duyet.html`.** Có hai hạn giờ: mỗi phần chạy quá 30 phút thì bị dừng (phần đó ghi đỏ, các
phần khác vẫn ra trang); cả lệnh quá 50 phút thì lệnh tự SẬP để kịp trước hạn 60 phút của nút GitHub. Lúc SẬP chỉ còn dòng
`Bản sao: SẬP — …` ở cuối lệnh, và thư mục kết quả chỉ có `nhat_ky/` của những phần đã chạy xong (có thể rỗng). Trên GitHub, tệp nén
**tong_duyet** khi đó không có trang (có khi không có tệp nén nào). Việc của bạn: mở lần chạy trên GitHub → bấm bước **Chạy bản sao** →
chép khoảng 20 dòng cuối (có dòng `SẬP`) → dán cho chat, kèm tệp nén nếu có.

## 2. Bấm nút trên GitHub (3 bước — sau khi đã dán mẫu ở mục 3)

1. Mở kho trên GitHub → thẻ **Actions** → bên trái (điện thoại: ô "All workflows") chọn **Tổng duyệt**.
2. Bấm **Run workflow** → chọn nhánh (thường `main`, hoặc nhánh việc muốn thử — nhánh đó phải có sẵn tệp
   `.github/workflows/tong_duyet.yml` và thư mục `cong_cu/ban_sao/`, nhánh chưa có thì chạy không được) → chế độ `nhanh` → hạt `7` → bấm nút xanh **Run workflow**.
3. Chờ (máy GitHub chậm hơn máy Claude — chưa đo, ước chừng 10–20 phút) cho tới khi lần chạy có dấu ✓ hoặc ✗ → bấm vào lần chạy → kéo xuống cuối trang, mục **Artifacts** → bấm
   **tong_duyet** để tải về (tệp nén `.zip`) → mở tệp nén → mở `tong_duyet.html`.
   iPhone: tệp nằm trong ứng dụng **Tệp** (Files), chạm vào tệp zip là tự giải nén. Android: ứng dụng **Files** → chạm tệp zip → **Giải nén**.

Nút chạy cả khi trang đỏ — trang đỏ vẫn được tải lên để xem. GitHub giữ tệp 14 ngày.
Trên GitHub trang KHÔNG tự so với lần trước (cần thêm quyền) — mọi chỗ đỏ ghi "chưa có mốc"; muốn so thì gửi chat hai tệp `ket_qua.json`.

## 3. Dán mẫu nút lên GitHub — làm MỘT lần, bằng trình duyệt điện thoại

Máy không được tự đặt tệp vào thư mục `.github/` (luật kho). Mẫu nằm sẵn ở `cong_cu/ban_sao/tong_duyet.yml`; bạn chép nó sang chỗ GitHub đọc.

1. **Chép nội dung mẫu.** Trên điện thoại mở trình duyệt (Safari / Chrome) → vào kho trên github.com → nhánh `main` → mở thư mục
   `cong_cu` → `ban_sao` → bấm tệp `tong_duyet.yml` → bấm nút **Raw** (hoặc biểu tượng hai ô vuông "Copy raw file") → nếu mở trang chữ
   trơn thì giữ ngón tay lên chữ → **Chọn tất cả** → **Sao chép**.
2. **Tạo tệp mới.** Quay về trang đầu của kho (nhánh `main`) → bấm **Add file** (nút có dấu **+**) → **Create new file**.
   Không thấy nút: bấm biểu tượng **aA** (Safari) hoặc **⋮** (Chrome) → **Yêu cầu trang web cho máy tính** / **Trang web cho máy tính** rồi thử lại.
3. **Đặt tên.** Ô tên tệp gõ đúng: `.github/workflows/tong_duyet.yml` (gõ dấu `/` thì GitHub tự tạo thư mục).
4. **Dán.** Chạm vào ô nội dung lớn → giữ ngón tay → **Dán**. Kiểm nhanh: dòng đầu bắt đầu bằng `# BAN-SAO-1`, có dòng `name: Tổng duyệt`
   và dòng cuối `if-no-files-found: warn`.
5. **Lưu.** Bấm **Commit changes…** → chọn **Commit directly to the main branch** → **Commit changes**.
6. Mở thẻ **Actions**: thấy **Tổng duyệt** trong danh sách là xong. Từ giờ dùng mục 2.

Tệp mẫu chỉ chạy khi bạn bấm nút (không tự chạy khi có commit), chỉ được **đọc** mã, không dùng khoá bí mật nào.

## 4. Gặp đỏ thì dán gì cho chat

Mở `tong_duyet.html`, chép cho chat:

1. **Câu đầu trang** (bắt đầu "Chạy N tình huống …") và dòng nhỏ ngay dưới (giờ · chế độ · **hạt**).
2. Mỗi tình huống đỏ: **tên tình huống** + **các dòng `✗`** bên dưới (nếu có so mốc: chỉ cần các dòng ghi **MỚI**).
3. Nếu chạy trên GitHub: đường link của lần chạy.

Không cần chép ảnh — chat chạy lại được đúng như vậy bằng cùng hạt.

## 5. Đọc trang kết quả

- Mỗi tình huống một khung: xanh = mọi bước bấm được và mọi số khớp; đỏ = có bước hỏng hoặc có số lệch.
- Dòng `✗ <đơn> · <đại lượng> · <nơi> <số> · … · trọng tài <số>`: các nơi hiện số khác nhau, hoặc khác số tính tay.
- "thiếu bằng chứng": một bước không có ảnh, hoặc cả một kịch bản không so được số nào — cũng tính là ĐỎ (không được coi là xanh).
- Mục "Một ngày bán giả": báo cáo ngày phải bằng tổng các đơn, cộng 21 phép kiểm ví / điểm / kho.

## 6. Giới hạn của đợt này (1a) — nói thẳng

- **Máy in thật (trạm in ESC/POS) chưa thử** — bản sao in qua đường in của trình duyệt; trạm in có bài thử riêng `tram_in/thu_tram.js`. Đợt 1b.
- **App KH thật chưa chạy** — đơn App đi đúng các cửa `/api/kh` mà App gọi, nhưng không có ảnh màn App. Đợt 1b.
- Mã ghim phiên bản của bước tải kết quả lên (`actions/upload-artifact`) máy chưa đối chiếu được với GitHub; nếu lần bấm đầu báo lỗi ở bước
  "Tải trang Tổng duyệt lên Artifacts", gửi chat dòng lỗi.
- Một ngày bán không rải theo giờ thật trong ngày (đơn chạy liền nhau); Giờ vàng vẫn được bật / tắt giữa các đơn.
