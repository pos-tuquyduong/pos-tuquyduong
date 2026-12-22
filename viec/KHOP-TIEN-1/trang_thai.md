# KHOP-TIEN-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KHOP-TIEN-1 · cây sạch
- HEAD ed6177c · FETCH_HEAD ed6177c (bằng nhau → không kéo)
- git log --oneline -3:
  - ed6177c PHIEU: KHOP-TIEN-1 — bộ kiểm một số tiền mọi nơi, POS ↔ App KH, giả lập hai đường
  - d290823 Merge pull request #258 from pos-tuquyduong/viec/LOI-NHO-1
  - af4450f GOP-LOI-NHO-1: ghép main 533e9cd7 (#257, chỉ .md) + HEAD ĐÃ KIỂM

## Lượt 1 — đọc + kế hoạch (CHỜ DUYỆT)
- Phiếu là việc TIỀN, ghi "Lần chạy đầu: CHỈ đọc code + viết `ke_hoach.md` … rồi DỪNG chờ duyệt" → lượt này KHÔNG sửa code nào ngoài `viec/KHOP-TIEN-1/`.
- Đã viết: `ban_do_so_tien.md` (31 đại lượng, 19 nơi hiện, 14 phát hiện; kiểm máy 331 trích `file:dòng` — 0 lỗi; soi tay 28 dòng mẫu — 28/28 đúng),
  `ke_hoach.md` (phương án, 36 đơn tầng nhanh, 33 đột biến, ca ↔ nghiệm thu, 6 câu hỏi có đề xuất).
- Đo bộ kiểm gốc trên máy mây (HEAD ed6177c): `npm test` ~990 s (06:07:49 → 06:24:19), 242 đạt · 3 hỏng · 2 cảnh báo. Ba hỏng do kho NÔNG
  (`git rev-parse --is-shallow-repository` = true; `git cat-file -t cbbb809` → không có): `thu_BH2` (bad revision cbbb809..HEAD), `thu_SAOLUUDEM1` B3
  ("không đo được"), `thu_NDAPI1` A2 (so với gốc). Không phải lỗi code; trên máy có đủ lịch sử (cổng PR) không gặp. Không tự `--unshallow` vì bước 1.3
  chỉ cho làm khi HEAD / FETCH_HEAD lệch hai phía.
- Người gác chặn trong lượt: `git ls-remote`, `gh` (không liệt kê được nhánh `viec/*` song song — §9.3, ghi ở kế hoạch mục 2), `git rev-list`,
  `ReadNotifications`, công cụ bộ nhớ `memory_list`, lệnh có `$(( ))` / `${…}` / `time`, python heredoc ghép lệnh khác → viết script ra nháp rồi chạy riêng.
- Soát kế hoạch bằng agent chỉ đọc (4 câu của bước 3): 6 lỗi phải sửa + 6 gợi ý — đã kiểm lại trong code rồi sửa vào kế hoạch (`ke_hoach.md` mục 13):
  thêm đơn D36–D43, thêm đột biến #1 #4 #13 #24 + tổ hợp hiếm, thêm nơi đọc (báo cáo `/sales` `/products` `/balance` `/staff`, `tienDuPhong`, két đơn thử,
  thông báo tiền về, menu App, `/kh/don-app`, `/nhan-diem`, `/gift-card/da-mua`, `/the-vi`), dùng lại `dungDuLieu` + `dungMonThu` → tầng đầy đủ làm trong việc này.

## Phát hiện
- Phiếu, bảng tình huống lỗi, dòng "Điểm tính cả phần trừ ví" trái `QUYET_DINH_CHU_QUAN.md:136` ("TIÊU tiền tài khoản THÌ tích điểm") → trọng tài theo sổ QĐ
  (LUAT §2), phần quà chào mừng / phí giao không tích.
Chi tiết ở `ban_do_so_tien.md` mục 5 (P1–P14) — không sửa, chờ chủ quán (kế hoạch mục 12, Q1–Q2). Ngoài phạm vi thêm:
- `npm test` gốc trên máy mây ~990 s — đã vượt trần 900 s của cổng A13 (`tu_chay/cong.js:322`), cùng hướng Phát hiện 9 của LOI-NHO-1 (`--day-du` 1003 s).
- Ba bài thử (`thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1`) đỏ trên kho nông vì đọc lịch sử git — bộ kiểm đỏ ở máy mây mở từ bản chụp nông dù code đúng.

## Câu hỏi
Xem `ke_hoach.md` mục 12 (Q1–Q6), mỗi câu có đề xuất. Chờ duyệt kế hoạch.

## Lượt 2 — làm tiếp sau duyệt (`/lam-viec KHOP-TIEN-1 tiep`)
- Đối chiếu bản chụp: nhánh viec/KHOP-TIEN-1, cây sạch; hook mở phiên đã kéo 2cab3f7 → 603933e; HEAD 603933e · FETCH_HEAD 603933e (bằng nhau → không kéo)
- git log --oneline -3:
  - 603933e PHIEU: KHOP-TIEN-1 — chủ quán duyệt kế hoạch (1B, 2–6, 7 đồng ý)
  - 2cab3f7 KHOP-TIEN-1: bản đồ số tiền + kế hoạch (CHỜ DUYỆT) — chưa sửa code
  - ed6177c PHIEU: KHOP-TIEN-1 — bộ kiểm một số tiền mọi nơi, POS ↔ App KH, giả lập hai đường
- Duyệt (phiếu mục cuối): Q1 = B (không danh sách đã biết; tầng nhanh CHƯA đăng ký, chỉ `thu_KHOPTIEN1.js` vào phần thường), Q2 làm tròn theo DÒNG,
  Q3–Q6 như đề xuất, Q7 nâng trần A13 ở KHUNG-GIO-2.

### Đã làm (lượt 2 — sau duyệt)
| File | Việc | Dòng |
|---|---|---|
| `cong_cu/khop/trong_tai.js` | trọng tài: không nạp `server/`, số nguyên đồng, mỗi luật một hàm có dòng QĐ. BA luật chép từ code máy chủ (sổ QĐ không nói) ghi rõ ở đầu file: Giờ vàng tắt hạng CẢ đơn, mã một món chọn ly đắt nhất, đơn Giờ vàng 0 điểm | 236 |
| `cong_cu/khop/dung.js` · `khoa_gia.js` | dữ liệu mẫu trên kho tạm: món A/B/C + 2 topping + cỡ L, hạng Vàng / Kim Cương, khách có PIN, ví, quà, mã, voucher, Giờ vàng, đợt, PIN chủ quán | 121 + 20 |
| `cong_cu/khop/dat.js` | đặt đơn hai đường. Quầy: tinh-thu → POST /orders thẳng, hoặc phiên → chốt / xác nhận tay / tiền về giả, kèm ghép một màn khách thật. App: báo giá → đặt → tiền về | 107 |
| `cong_cu/khop/doc_noi.js` | đọc số ở 15 nơi: giỏ quầy, phiên thu, màn khách đang thu, màn khách cảm ơn, đơn đã ghi, hoá đơn máy chủ, tờ in quầy (dựng bằng ĐÚNG hàm `dungHoaDon` của quầy), sổ ví, sổ điểm, báo cáo ngày (gồm thực thu Đối soát), báo giá App, đặt đơn App, danh sách đơn App, bill App, món App. Mỗi kênh có danh sách nơi / số BẮT BUỘC (`batBuoc`) | 145 |
| `cong_cu/khop/so.js` | so mọi nơi với trọng tài, in dòng lệch đọc được. Nơi / số bắt buộc mà vắng thì báo "Thiếu nơi" / "Thiếu số". Luật CHẶN → mã lỗi phải trả (`MA_CHAN`, `chanDung`) | 64 |
| `cong_cu/khop/don_co_dinh.js` | tầng nhanh: 43 đơn cố định D01–D43 + D45 (tổng cả ngày + 21 bất biến) | 311 |
| `cong_cu/khop/sinh.js` | tầng đầy đủ: sinh đơn theo hạt (mulberry32) + rút gọn | 109 |
| `cong_cu/khop/chay.js` | lệnh chạy: `--chi`, `--so N --hat n`, `--chon`, `--xuat`, `--soi`, `--may-chu`. Thoát 0 khớp / 1 lệch / 2 sập / 3 từ chối | 181 |
| `cong_cu/khop/xuat_mau_app.js` · `thu_app_kh.md` | gói mẫu cho chat App KH | 40 + tài liệu |
| `cong_cu/thu_KHOPTIEN1.js` | bài thử, 94 ca. Đăng ký ở phần thường của bộ kiểm | 262 |
| `kiem_tra_truoc_khi_giao.js` | CHỈ thêm 1 dòng đăng ký `thu_KHOPTIEN1.js` (`MT_SACH`) | +1 |
| `viec/KHOP-TIEN-1/dot_bien.py` · `bang_chung_do.txt` | 73 đột biến chạy từng tên, tự kiểm neo + bằng chứng đỏ | 245 |

Tổng code mới 1.841 dòng (`wc -l` 10 file `cong_cu/khop/*.js` + bài thử + dot_bien.py), dưới trần 2.500. `server/`, `client/src/` KHÔNG đổi: `git diff --stat ed6177c -- server client/src`
rỗng. Máy mây không có `origin/main`; ed6177c là main lúc ra phiếu, cộng commit phiếu.

### Ảnh hưởng (LUAT §9.1)
- **ĐỔI:** chỉ thêm file dưới `cong_cu/khop/`, `cong_cu/thu_KHOPTIEN1.js`, `viec/KHOP-TIEN-1/`, và 1 dòng đăng ký ở `kiem_tra_truoc_khi_giao.js`.
- **GIỮ NGUYÊN (đã khẳng định):**
  - Mọi code chạy thật: `server/`, `client/src/` (diff rỗng).
  - `cong_cu/gia_lap/**` không sửa, chỉ `require` `chay.js` `main`, `bat_bien`, `donCu`, `monThu`.
  - Không đụng `tu_chay/`, `.github/`, `.claude/`, sổ QĐ, hợp đồng `/api/kh`.
  - Không thêm route, bảng, cột hay Cài đặt nào.
- **An toàn:**
  - Bộ kiểm chạy trên kho tạm trong `os.tmpdir()`, xoá khi xong.
  - Nạp `cong_cu/tu_thu/chay.js` đầu tiên: khoá mạng + A1 của giả lập. Gặp biến của máy thật thì từ chối, thoát 3 (ca K1, chạy trong thư mục tạm riêng).
  - Khoá App KH giả ngẫu nhiên, đặt SAU A1 (`khoa_gia.js`).
  - Không đọc `.env`, không nối Turso.

### Kết quả chạy (HEAD 0f0dcee)
- `node cong_cu/thu_KHOPTIEN1.js` → `KHOP-TIEN-1: 94 đạt · 0 hỏng` (~5 s). Trên gốc ed6177c: `0 đạt · 1 hỏng`, thoát 1 (`bang_chung_do.txt`).
- `npm test` (HEAD 57763ab, ~17 phút) → `PASS 243 · FAIL 3 · CẢNH BÁO 2`.
  - Ba bài hỏng chính là ba bài đã hỏng ở gốc trước phiếu (đo ở lượt 1: 242 · 3 · 2), vì kho trên máy mây nông: `thu_BH2`, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2.
  - `thu_KHOPTIEN1.js` là bài đạt thứ 243.
- Tầng nhanh `node cong_cu/khop/chay.js` → `Khớp tiền: 43 đơn · 6419 phép · 75 chỗ hỏng · 15.2 s` (gồm thời gian dựng máy chủ).
  - Không nới phép nào (K8), không có danh sách "đã biết" (Q1 = B).
  - 75 dòng, đếm từng dòng:
    - 36 dòng lệch thật có căn cứ: 16 dòng P2 (báo cáo "Tiền mặt"), 20 dòng P3 / P4 (tiền món). [ĐẾM SAI — vòng sửa 2 đếm lại: 37 / 38, xem "Kết quả sau vòng sửa 2"]
    - 39 dòng chờ chủ quán chốt nghĩa, KHÔNG gọi là lệch thật: 29 dòng P15 (D10, D22 cả hai đường + D45) → C1; 8 dòng P16 (tiền món đơn Giờ vàng) → C4; 2 dòng P17 (điểm dự kiến D25) → C5.
- Tầng đầy đủ `node cong_cu/khop/chay.js --so 500 --hat 7`: xem bảng đột biến (đối chứng nhóm DAY chạy hai lần, ra cùng tập dòng). Rút gọn in bộ chọn nhỏ nhất; chạy lại được bằng `--chon '<bộ chọn>'`.
- Gói mẫu App: `node cong_cu/khop/chay.js --xuat <thư mục mới>` → 26 file JSON (đo ở fedf482).

## Soát độc lập vòng 1 (`/ra-soat`, agent độc lập, HEAD 5b91058) — chép nguyên văn

```
KHÔNG ĐẠT

Tóm tắt lời thường: phần trọng tài và bài thử nhỏ làm tốt. Mình chạy lại thì ra đúng `84 đạt · 0 hỏng`, các số tính tay mình kiểm lại đều đúng. Server/client không đổi gì. Nhưng có ba vấn đề lớn:
(1) Bộ so có thể báo XANH OAN. Mình đã chứng minh bằng một đột biến chạy thật.
(2) Phần làm ra nhỏ hơn hẳn kế hoạch chủ quán đã duyệt (2cab3f7): không đọc màn khách, Đối soát, két, ví mẹ, nạp/gift/thẻ/kênh sàn/đền/làm lại/hai hộ… Bản nháp báo cáo lại ghi "đều trong Phạm vi, kế hoạch 36".
(3) Bản nháp có nhiều câu sai so với code.

LỖI TÌM ĐƯỢC:
- `cong_cu/khop/so.js:35-36` + `cong_cu/khop/doc_noi.js:108-114` — XANH OAN khi một nơi đọc không trả gì. Ở nơi đó đại lượng là undefined, bị bỏ qua mà không báo, và không có danh sách "nơi bắt buộc" cho từng kênh. ĐÃ CHỨNG MINH: mình làm bản sao ở /tmp/claude-0/s/477555499185/scratchpad/dbx, xoá `mon` + `hoa_don` khỏi chi tiết đơn App (`server/utils/donApp.js:579`), rồi chạy `node cong_cu/khop/chay.js --chi D12,D08,D18`. Kết quả vẫn `1 chỗ hỏng` (chỉ dòng P2 có sẵn). Số phép tụt 455 → 401 mà không đỏ: bill App và món App mất hẳn vẫn xanh. Cùng khuôn: `danh sách đơn App` (`doc_noi.js:109`), `tong`/`tam_tinh` của tờ in (`doc_noi.js:25`), `diem` ở giỏ và ở hoá đơn (`:65`, `:80`) — K3.
- Kế hoạch đã duyệt (`viec/KHOP-TIEN-1/ke_hoach.md` mục 5–6, không đổi từ 2cab3f7) có D01–D45 và H1–H20. Code thật CHƯA đọc: màn khách H5 (phiếu mục 3 ghi rõ "màn khách qua trang-thai", dòng 3 bảng tình huống), Đối soát H13, két đơn thử H14, lịch sử / nhật ký H9 / H11, các báo cáo `/sales` `/products` `/balance` `/staff`, bill dự phòng H7, lưới món H1, App `/menu` `/toi` `/vi` `/diem` `/nhan-diem` `/gift-card` `/the-vi`, `/kh/don-app`. Đại lượng không đơn nào chạm tới: chiết khấu tay (13), hoàn ví cũ (24 — `/refunds` vẫn mount ở `server/index.js:102`, client vẫn có `refundsApi.approve` ở `api.js:697`), đền (25), làm lại (27), gift (28), nạp (29), thẻ (30), kênh sàn (31), ví mẹ (`chay.js:72` gán cứng `kha_dung_me: 0`), mã Ahamove (`chay.js:64` gán cứng `giam_aha: 0`), tối đa N voucher, voucher theo món (`don_co_dinh.js:32` `dong: null`), đợt nhân điểm, hoàn tiền mặt / CK, huỷ đơn App, xoá đơn (`orders.js:2169`), DONVI. Bảng tình huống: dòng 3 (màn khách), 6 (hoàn rồi huỷ — ca khó mà `hoan/tinh.js:41` có ghi chú riêng) và 10 (hai hộ) không có đơn nào; dòng 8 và 9 chỉ phủ một phần — K4.
- `cong_cu/khop/sinh.js:44-76` — tầng đầy đủ không sinh giao / hoàn / huỷ / làm lại / kênh, trong khi phiếu mục 3 liệt kê đủ những thứ này — K4.
- `cong_cu/khop/don_co_dinh.js:187` — số mong `diemMaBill(tt.diem, Number(r.he_so) || 1)` lấy hệ số từ câu trả lời của chính máy chủ. Nếu `heSoNhapMa` (`server/routes/signup-codes.js:176-180`) trả sai hệ số thì không bắt được, tức dòng "sai nhân đơn đầu" của bảng tình huống không được canh. Cùng khuôn tự so với mình: D30 `:216` (`p.phien.lam_tron`, `p.phien.tong`), D31 `:235` (`bao.tong`), D35 `:154` (số mong viết theo hành vi máy chủ: đổi sang tiền mặt mà không làm tròn) — K3.
- `cong_cu/khop/chay.js:79-80` — luật CHẶN coi mọi `!kq.ok` là đúng, không so `status` + `code` như kế hoạch mục 8 đã hứa. Máy chủ lỗi 500 hay hết kho cũng tính là "chặn đúng" (D20, D42 quầy) — K3.
- `viec/KHOP-TIEN-1/dot_bien.py:108` — neo của VS-BAO-CAO-TONG `THEN total ELSE 0 END) as total_revenue` khớp 2 lần (`server/routes/reports.js:40` và `:163`), file ghi cần 1. Khi chạy, phép kiểm số lần khớp ở `dot_bien.py:136` sẽ trả HỎNG. 8 neo bổ sung còn lại mình đếm thì khớp đúng 1 lần, nhưng cả 9 đều chưa chạy — K3/K7.
- `cong_cu/khop/trong_tai.js:152-155` — ghi chú "Đơn Giờ vàng … 0 điểm" dẫn QĐ 92, 136, 204, 290, 543, 561-564. Không dòng nào nói vậy: grep "Giờ vàng/flash" + "điểm" trong QĐ ra 0 dòng. Luật này chép từ `diemThat.js` `loaiDonTichDiem`. Tương tự, "Giờ vàng tắt hạng CẢ đơn" (`:43-44`) và "mã một món chọn ly đắt nhất" (`:68-69`) lấy từ code máy chủ. Trọng tài không độc lập ở ba luật này mà đầu file không ghi rõ — K1/K3.
- Bản nháp `/tmp/claude-0/s/477555499185/scratchpad/trang_thai_luot2.md` và `trang_thai_phat_hien.md` có các câu sai so với code — K1:
  · "72 dòng đều là lệch THẬT" — thật ra 26/72 dòng (D10 quầy 7, D10 App 6, D22 quầy 6, D22 App 6, D45) phụ thuộc câu hỏi C1 còn mở. Câu Q2 "mỗi phép % làm tròn nửa lên" khớp cả cách của máy chủ (làm tròn giá, `uuDai.js:85`) lẫn cách của trọng tài (làm tròn số giảm). `thu_app_kh.md` cũng báo P15 cho App KH như lỗi đã chắc.
  · "đọc số ở 15 nơi" → thật là 13 nơi (`doc_noi.js:64-114`).
  · "đột biến 64 tên" → `--liet-ke` ra 67.
  · "kế hoạch 36 → soát thêm D36–D43" → kế hoạch đã duyệt có 45 đơn, nội dung khác hẳn, 38 đột biến.
  · Số dòng: dat.js 92 (thật 90), so.js 53 (49), chay.js 178 (176), thu 231 (238), xuat 45 (40).
  · P4 "lệch … điểm phân theo dòng" — lần chạy không có dòng điểm nào lệch ở các đơn P4.
  · Thiếu kết quả đột biến và bảng "đột biến → đơn → câu kết luận" mà kế hoạch mục 7 bắt ghi vào `trang_thai.md`.
- `cong_cu/khop/doc_noi.js:56` — đọc `thuc_thu` của báo cáo (`reports.js:104`, chính là "thực thu" lấy từ `doiSoat.soSach`) nhưng không bao giờ so. Code chết, và nơi két / thực thu thật không được canh — K4. `bc_tk` (`don_co_dinh.js:37`, `so.js:12`) cũng chết.
- `cong_cu/khop/doc_noi.js:52` — sổ ví đọc thẳng `SELECT balance FROM pos_wallets`, không qua cửa mà màn gọi (`/wallets/:phone`, App `/vi`). Trái phiếu mục 3 "gọi đúng route màn hình gọi" — K4.
- `cong_cu/thu_KHOPTIEN1.js` — không ca nào khoá "có lệch → thoát 1" (`chay.js:167`): chỉ có ca thoát 0, 2, 3 — K3 nhẹ. Tầng nhanh không có ca e2e cho mốc 501 (D01 lẻ 500; D02 / D38 lẻ 750) — K3 nhẹ (ngưỡng ngay trên).
- Rườm rà (mục 8):
  · `trong_tai.js:77,81` gọi `cacDong(coHang)` (tính lại `giaCacDong`) bên trong `reduce` cho từng dòng → tính một lần là đủ.
  · `don_co_dinh.js:265` bọc `H0` không cần thiết (không có vòng phụ thuộc), và `soMong` truyền qua tham số `H` trong khi `require` thẳng được.
  · `chay.js:52-56,91,107,113` `require` lặp trong hàm, lẫn với `require` cấp module ở `:121` → dồn lên đầu file.

NGHI NGỜ:
- P16 (bill Giờ vàng in giá gốc + dòng giảm riêng) và P17 (điểm dự kiến tính lúc chưa biết cách trả: `dat.js:25-27`, `60-62` không gửi cách trả lên tinh-thu / báo giá) có thể là câu hỏi thiết kế cho chủ quán chứ không phải lỗi. Nên đưa vào `## Câu hỏi` thay vì "lệch thật".
- P2 đã được duyệt là lệch thật, nhưng QĐ 541 nói doanh thu tính trước làm tròn, còn két theo `thuc_thu`. Nơi đúng để canh két là `thuc_thu`, mà bộ kiểm lại không so nó.
- Đỏ oan theo giờ: Giờ vàng 00:00–23:59 (`dung.js:94-95`) và đợt "hôm nay" (`dung.js:105`) — chạy vắt qua nửa đêm giờ VN sẽ đỏ oan.
- `thu_KHOPTIEN1.js:211-213` đếm thư mục `khop_tien_` trong tmpdir dùng chung. Nếu có lần chạy song song (`npm test` cùng lúc với `chay.js`, hoặc `dot_bien` nhóm BAI chạy 4 luồng) thì ca K1 có thể đỏ oan hoặc BẮT oan.

NGHIỆM THU: 4/7 mục có bằng chứng · mục thiếu:
- (3) Tầng nhanh "đỏ đúng chỗ lệch thật": 26/72 dòng phụ thuộc C1 còn mở; P16/P17 chưa đủ căn cứ là lỗi.
- (4) Đột biến mỗi đại lượng: không có đột biến cho giá gốc, cỡ, topping, Ahamove, chiết khấu tay, ví mẹ, đợt nhân điểm, hoàn ví cũ, đền, làm lại, gift, nạp, thẻ, kênh, màn khách. Thiếu cả các ví dụ phiếu nêu: bỏ giảm hạng trên topping, bill App bỏ dòng Giờ vàng, màn khách cộng sai phí giao. 9 đột biến chưa chạy, 1 hỏng neo, kết quả chưa ghi vào hồ sơ.
- (6) K5: chỉ một đơn e2e (`thu:220`) cộng D43. Còn 72 dòng đỏ thì chưa chứng minh được tổ hợp hợp lệ không bị báo oan.
Có bằng chứng: (1) bản đồ `ban_do_so_tien.md` · (2) trọng tài T1–T15 (đã chạy, 84/0) · (5) lệnh 500 đơn + VS-MOT-MON-CHON-LY-RE / XN (theo phiên chính; trong kho chưa có file nào ghi kết quả) · (7) `git diff ed6177c -- server client` rỗng (đã kiểm).

CHƯA SOÁT ĐƯỢC:
- Không chạy tầng đầy đủ và `dot_bien.py` (theo dặn), nên chưa kiểm "552 dòng tất định" và kết quả BẮT của các đột biến.
- Không soát hết 331 trích dẫn của bản đồ.
- Không chạy `npm test` / `--day-du`.
- Bản sao đột biến của mình để ở /tmp/claude-0/s/477555499185/scratchpad/dbx — xoá được.

BÀI HỌC:
- KHOÁ (1): mỗi kênh có danh sách "nơi bắt buộc" + số phép tối thiểu mỗi đơn; thiếu nơi nào → `✗`. Thêm đột biến "cửa App trả rỗng" (như thí nghiệm trên) vào `dot_bien.py`.
- KHOÁ (2): `dot_bien.py --liet-ke` tự kiểm số lần khớp của mọi neo, để neo hỏng lộ ra trước khi báo xong.
- KHOÁ (3): ca CHẶN phải so `status` + `code`.
- NGUYÊN TẮC (K3): trọng tài không lấy tham số từ câu trả lời của chính hệ đang kiểm (`he_so`, `phien.*`, `bao.tong`). Luật nào QĐ không nói mà phải chép từ code thì ghi rõ "chép từ code — không độc lập".
- NGUYÊN TẮC (K1/K4): kế hoạch đã duyệt là hợp đồng. Cắt phần nào phải liệt kê từng mục "đã bỏ" và hỏi chủ quán, không ghi "đều trong Phạm vi". Lệch nào phụ thuộc một câu hỏi còn mở thì không gọi là "lệch thật".
```

## Vòng sửa 1 — từng lỗi người soát nêu → đã làm gì (commit 7c8c7ab, 0f0dcee)
| Lỗi soát | Đã làm | Khoá bằng |
|---|---|---|
| XANH OAN khi nơi đọc trả rỗng | `so.js` so thêm nơi / số BẮT BUỘC (`noi._batBuoc`). `doc_noi.js` `batBuoc(kq, kh)` đặt danh sách theo kênh (quầy / phiên / khách / App). Vắng → "✗ … Thiếu nơi" / "Thiếu số" | ca K9 (5 ca); đột biến `BV-APP-CHI-TIET-RONG` (đúng thí nghiệm của người soát: bỏ `mon` + `hoa_don`) BẮT "Thiếu nơi · bill trong App"; `BV-BAT-BUOC-TAT` BẮT ở K9 |
| Ca CHẶN không so status + code | `so.js` `MA_CHAN` + `chanDung`: phải 4xx VÀ đúng mã của luật. Mã đọc trong code: `VOUCHER_PHAN_TRAM_FLASH`, `VOUCHER_PHAN_TRAM_HAI` (`orders.js:1638-1639`), `MA_KHONG_CO_MON` (`:905`). Lỗi cũ chưa có mã (`orders.js:869-872`) → so câu lỗi (P20) | ca K10 (5 ca); `VS-CHAN-BAT-KY-LOI` BẮT |
| Số mong lấy từ câu trả lời của máy chủ (mã bill `he_so`, D30 `phien.*`, D31 `bao.tong`) | Mã bill: bộ kiểm TỰ cài `nhandiem_enabled=1`, `nhandiem_he_so=3`, mong ×3. D30 / D31: trọng tài tính (`ttDon`, cùng lời gọi với `chayMot`). D35: sổ QĐ không có câu nào → ghi rõ là chép hành vi máy chủ, hỏi C3 | tầng nhanh xanh ở D30 / D31 / D38 |
| Neo VS-BAO-CAO-TONG khớp 2 lần; 9 đột biến chưa chạy | Neo dài, duy nhất. `dot_bien.py` tự kiểm neo (`kiem_neo`) ở `--liet-ke` và trước khi chạy. Đã chạy đủ 73 | `--liet-ke` → neo hỏng 0 |
| Ba luật trọng tài chép từ code mà không ghi | Đầu `trong_tai.js` + ba hàm ghi "CHÉP TỪ CODE" và tên hàm nguồn (đã đọc `diemThat.js:41` `loaiDonTichDiem`, `itemScopeDiscount.js:17`) | — (tài liệu) |
| `thuc_thu` đọc mà không so; `bc_tk` chết | "Thực thu (Đối soát)" so ở MỌI đơn (bắt buộc ở báo cáo ngày), mong = tiền mặt thu + chuyển khoản. Bỏ `bc_tk` | `VS-THUC-THU-BO-LAM-TRON` BẮT (D01) |
| Không đọc màn khách (phiếu mục 3) | `dat.js` ghép một màn khách thật (`/man-khach/quay/mo` → `/man-khach/ghep`), báo phiên như màn Bán hàng (`MaGhep.jsx` `baoPhien`), đọc `/man-khach/trang-thai` lúc đang thu (phiên QR) và lúc cảm ơn | bắt buộc "màn khách cảm ơn" mọi đơn qua phiên, "màn khách đang thu" mọi phiên QR; `VS-MAN-KHACH-CAM-ON-THU`, `VS-MAN-KHACH-DANG-THU-TONG` BẮT |
| K1 đếm thư mục trong tmpdir dùng chung | Tiến trình con chạy với `TMPDIR` riêng, đếm thư mục đó | `BV-CHAY-KHOA-TRUOC` BẮT ở K1 |
| Rườm rà: `cacDong` tính lại trong `reduce`; `H0`; `require` trong hàm | Tính một lần (`cd`); `H0 = require('./so.js')`; dồn `require` lên đầu `chay.js` | tầng nhanh + bài thử như trước |
| Bản nháp báo cáo sai (72 "đều thật", 13 / 15 nơi, 64 / 67 đột biến, "kế hoạch 36", số dòng, P4 điểm, thiếu bảng đột biến) | Viết lại: đếm từng dòng lệch (36 thật / 39 chờ chốt), 15 nơi (đã thêm 2 màn khách), 73 đột biến, số dòng `wc -l`, bỏ câu P4 điểm, bảng đột biến dưới. `thu_app_kh.md` ghi P15 / P16 / P17 là CHỜ chốt | — |
| Kế hoạch đã duyệt lớn hơn phần đã làm | KHÔNG tự cắt: liệt kê từng mục chưa làm ở **C2**, dừng chờ chủ quán | — |
| Chưa sửa | Sổ ví đọc thẳng bảng thay vì `/wallets/:phone`; không ca "có lệch → thoát 1" (tầng nhanh hôm nay thoát 1 với 75 dòng, nhưng ca thử phụ thuộc lỗi thật của máy chủ thì sẽ đỏ khi SUA-TIEN-1 sửa); mốc 501 → C2 / CHƯA KIỂM | — |

Sau vòng sửa 1: bài thử 84 → 94 ca. Tầng nhanh 4325 → 6419 phép, 72 → 75 dòng (thêm 3 dòng "Thực thu" của P15, không dòng mới nào khác). Đột biến 67 → 73.

### Đột biến (`python3 viec/KHOP-TIEN-1/dot_bien.py`, HEAD 0f0dcee) — đột biến → đơn → câu kết luận

Đối chứng (bản chưa đột biến): BAI 94 đạt · 0 hỏng; NHANH 75 dòng lệch thật làm nền (hai lần bằng nhau); DAY 558 dòng làm nền (hai lần bằng nhau). BẮT = dòng `✗` MỚI khớp đúng đại lượng bị đột biến.

```
BẮT   VS-TT-PT-LAM-TRON-XUONG — ✗ T1 15% của 38.250 = 5.737,5 → 5.738 (nửa lên) — ra 5737, mong 5738
BẮT   VS-TT-GV-TRU-SAI — ✗ T2 Giờ vàng "giá còn lại" trừ 8.000 trên 49.500 → 41.500 — ra 8000, mong 41500
BẮT   VS-TT-HANG-TUNG-LY — ✗ T3 hạng 15% trên DÒNG 3 × 38.250 = 17.212,5 → 17.213 (từng ly sẽ ra 17.214) — ra {"nen":38250,"dungDot":false,"giamHang":17214}, mong {"nen":38250,"dungDot":f
BẮT   VS-TT-DOT-BANG-THI-HANG — ✗ T3 không tích "+ Hạng", bằng nhau 38.250 = 38.250 → đợt — ra {"nen":45000,"dungDot":false,"giamHang":6750}, mong {"nen":38250,"dungDot":true,"giamHang":0}
BẮT   BV-TT-GV-TAT-HANG — ✗ T4 Giờ vàng dòng 1 → dòng 2 mất hạng: cuối 30.600 + 45.000, giảm hạng 0 — ra [[30600,0,true],[38250,6750,true]], mong [[30600,0,true],[45000,0,true]]
BẮT   VS-TT-GV-DOT-CHON-GV — ✗ T4 đợt 15% (25.075) thấp hơn Giờ vàng trừ 2.000 (27.500) → đợt, không flash — ra [[27500,0,true]], mong [[25075,4425,false]]
BẮT   VS-TT-MA-BANG-BO-HANG — ✗ T5 mã 11.475đ bằng hạng → giữ hạng — ra {"coHang":false,"giamMa":11475}, mong {"coHang":true,"giamMa":0}
BẮT   BV-TT-MA-DUNG-CHUNG — ✗ T5 mã 10% dùng chung: trên 76.500 − 11.475 = 65.025 → 6.502,5 → 6.503 — ra {"coHang":true,"giamMa":0}, mong {"coHang":true,"giamMa":6503}
BẮT   BV-TT-MA-TRAN — ✗ T5 mã 10% trần 5.000 (không hạng): 7.650 → 5.000 — ra 7650, mong 5000
BẮT   VS-TT-MOT-MON-LY-RE — ✗ T6 mã 20% một món, ứng viên 38.250 và 45.000 × 2 → ly 45.000 → 9.000 — ra 7650, mong 9000
BẮT   VS-TT-MOT-MON-KHONG-TRAN-LY — ✗ T6 mã 50.000đ một món, dòng 2 ly 38.250 (còn 76.500) → chỉ MỘT ly 38.250 — ra 50000, mong 38250
BẮT   VS-TT-VOUCHER-PT-TRUOC — ✗ T7 [10%, 10.000đ] trên 50.005: 10.000 trước, rồi 10% của 40.005 = 4.000,5 → 4.001 — ra {"tung":[5001,10000],"giamMon":15001,"giamShip":0}, mong {"tung":[4001,
BẮT   BV-TT-VOUCHER-THEO-MON — ✗ T7 voucher 30.000đ theo món dòng 2 (còn 20.000) → 20.000 — ra [30000], mong [20000]
BẮT   VS-TT-NGUONG-500 — ✗ T8 vãng lai lẻ 500 (42.500) → xuống 42.000 — ra {"lamTron":500,"tienLe":"cho"}, mong {"lamTron":-500,"tienLe":null}
BẮT   VS-TT-TK-TRON-XUONG — ✗ T8 có tài khoản 42.750 → lên 43.000, 250 vào ví — ra {"lamTron":250,"tienLe":"cho"}, mong {"lamTron":250,"tienLe":"vao_vi"}
BẮT   BV-TT-QUA-TRU-TRUOC — ✗ T9 100.000, ví 30.000 (quà 10.000) → trừ 30.000, quà 10.000, còn 70.000 — ra {"truVi":30000,"truViMe":0,"quaDung":0,"conLai":70000}, mong {"truVi":30000,"truV
BẮT   VS-TT-DIEM-BO-HE-SO — ✗ T10 30.000 × 1 + 20.000 × 2, 10.000đ = 1 điểm → 7 — ra 5, mong 7
BẮT   VS-TT-DIEM-TINH-QUA — ✗ T10 trừ quà 7.000: 43/50 × 7 = 6,02 → 6 (làm tròn từng dòng sẽ ra 5) — ra 7, mong 6
BẮT   BV-TT-DIEM-GIO-VANG — ✗ T10 đơn Giờ vàng → 0 điểm — ra 7, mong 0
BẮT   VS-TT-HAI-VOUCHER-PT — ✗ T11 hai voucher % → chặn — ra undefined, mong "hai_voucher_phan_tram"
BẮT   VS-TT-MEM-GIU-CUOI — ✗ T12 App hai voucher % → giữ cái đầu: giảm 5.000, tổng 45.000 — ra [[2500],47500], mong [[5000],45000]
BẮT   VS-TT-MA-BILL-BO-HE-SO — ✗ T13 mã bill: 7 điểm × hệ số 1,5 → 10,5 → 10 — ra 7, mong 10
BẮT   VS-TT-HOAN-LAM-TRON-XUONG — ✗ T14 hoàn 60.000 / 121.500 của 10 điểm = 4,94 → thu 5 (làm tròn lên) — ra 4, mong 5
BẮT   BV-TT-HOAN-KHONG-AM — ✗ T14 [K5] điểm đang có 3 < 5 → thu 3, không âm — ra 5, mong 3
BẮT   VS-TT-HUY-GOM-LE — ✗ T15 huỷ đơn có tài khoản: ví 20.000 + tiền mặt 43.000 (250 đã vào ví) → vào TK 62.750 — ra {"vaoTk":63000,"tienMat":0}, mong {"vaoTk":62750,"tienMat":0}
BẮT   VS-SO-CHI-SO-CHEO — ✗ K4 hai nơi cùng 101 mà trọng tài 100 → hỏng — ra 0, mong 1
BẮT   VS-SO-SO-CA-CHU — ✗ K2 nơi in chữ không phải số → HỎNG — ra 0, mong 1
BẮT   VS-SO-DONG-TONG — ✗ K3 dòng tổng — ra "Khớp tiền: 43 đơn · 4325 phép · 0 lỗi · 12.3 s", mong "Khớp tiền: 43 đơn · 4325 phép · 0 chỗ hỏng · 12.3 s"
BẮT   VS-SO-DAI-LUONG — ✗ K3 đại lượng của dòng lệch (khoá rút gọn) — ra "giỏ quầy 45.000đ", mong "Tổng phải trả"
BẮT   BV-CHAY-KHOA-TRUOC — ✗ K1 từ chối thì không tạo kho tạm — 0 → 1
BẮT   VS-CHAY-SAP-THOAT-1 — ✗ K3 sập (bộ chọn hỏng) → thoát 2, in "Khớp tiền: SẬP" — thoát 1: n 2) ·     at JSON.parse (<anonymous>) ·     at chay (/tmp/dotbien_khoptien1_vv1wr1th/cong_cu/
BẮT   VS-SINH-HAT-DONG-HO — ✗ K6 mulberry32 hạt 7: ba số đầu cố định — ra [36823,761072,525214], mong [11704,61958,976907]
BẮT   BV-SINH-MA-CO-MON — ✗ K6 mã một món luôn có món đó trong giỏ
BẮT   BV-RUT-GON-BO-UU-DAI — ✗ K7 rút gọn còn đúng ly B (1 ly) + topping, bỏ Giờ vàng / đợt / mã / voucher / quà / hạng / tiền đưa, một kênh — ra {"gio":[{"mon":"B","sl":1,"tp":"T2","phan":
BẮT   BV-XUAT-THU-MUC-CU — ✗ K8 thư mục xuất đã có file → từ chối (không trộn mẫu cũ)
BẮT   VS-XUAT-SAI-TEN — ✗ K8 số phải hiện: tong 42.750 "Tổng phải trả", dòng 1 cuối 42.750 — ra {"tong":{"ten":"tong","so":42750},"dong":[{"goc":45000,"gia_gio_vang":null,"gia_dot":nul
BẮT   VS-TAM-TINH — ✗ D01 quầy · Tạm tính · giỏ quầy 29.500đ · đơn đã ghi 29.500đ · tờ in quầy 30.500đ · trọng tài 29.500đ
BẮT   VS-GIO-VANG-BO-SO-LUONG — ✗ D09 quầy · Giảm Giờ vàng · giỏ quầy 7.650đ · đơn đã ghi 7.650đ · hoá đơn máy chủ 7.650đ · tờ in quầy 7.650đ · trọng tài 15.300đ
BẮT   VS-HANG-LAM-TRON-XUONG — ✗ D05 quầy · Giảm hạng · giỏ quầy 10.097đ · đơn đã ghi 10.097đ · hoá đơn máy chủ 10.097đ · tờ in quầy 10.097đ · trọng tài 10.098đ
BẮT   VS-DOT-NUA-PHAN-TRAM — ✗ D10 quầy · Ưu đãi đợt · giỏ quầy 5.738đ · đơn đã ghi 5.738đ · tờ in quầy 5.738đ · trọng tài 11.476đ
BẮT   BV-MA-TRAN — ✗ D12 quầy · Mã giảm · tờ in quầy 14.425đ · trọng tài 8.000đ
BẮT   VS-VOUCHER-PT-TRUOC — ✗ D17 quầy · Voucher · giỏ quầy 19.858đ · tờ in quầy 19.858đ · trọng tài 18.858đ
BẮT   VS-VOUCHER-SHIP-NUA — ✗ D34 App · Giảm phí giao · đơn đã ghi 5.000đ · tờ in quầy 5.000đ · báo giá App 10.000đ · bill trong App 5.000đ · trọng tài 10.000đ
BẮT   VS-APP-PHI-GOC-THIEU — ✗ D34 App · Phí giao gốc · tờ in quầy 23.000đ · báo giá App 13.000đ · bill trong App 23.000đ · trọng tài 23.000đ
BẮT   VS-GIU-VI-THIEU — ✗ D08 quầy · Trừ tài khoản · phiên thu 49.000đ · màn khách đang thu 49.000đ · màn khách cảm ơn 49.000đ · đơn đã ghi 49.000đ · hoá đơn máy chủ 49.000đ · tờ in qu
BẮT   VS-LAM-TRON-TK-XUONG — ✗ D03 quầy · Làm tròn · phiên thu −500đ · đơn đã ghi −500đ · tờ in quầy −500đ · trọng tài 500đ
BẮT   VS-BAO-CAO-TIEN-MAT-GAP-DOI — ✗ D01 quầy · Tiền mặt thu · màn khách cảm ơn 29.000đ · đơn đã ghi 29.000đ · hoá đơn máy chủ 29.000đ · tờ in quầy 29.000đ · báo cáo ngày 59.000đ · trọng tài 29.0
BẮT   VS-TRA-LAI-THO — ✗ D01 quầy · Trả lại khách · màn khách cảm ơn 20.500đ · đơn đã ghi 20.500đ · hoá đơn máy chủ 20.500đ · tờ in quầy 20.500đ · trọng tài 21.000đ
BẮT   VS-TO-IN-THANH-TOAN — ✗ D01 quầy · Thanh toán (sau làm tròn) · tờ in quầy 30.000đ · trọng tài 29.000đ
BẮT   VS-DIEM-GIO-VANG — ✗ D09 quầy · Điểm cộng · giỏ quầy 9 điểm · hoá đơn máy chủ 9 điểm · sổ điểm 9 điểm · trọng tài 0 điểm
BẮT   VS-HOAN-DIEM-LAM-TRON-XUONG — ✗ D37 quầy hoàn · Điểm đổi · sổ điểm -5 điểm · trọng tài -6 điểm
BẮT   VS-MA-BILL-DIEM-LEN — ✗ D38 quầy mã bill · Điểm đổi · sổ điểm 24 điểm · trả lời nhập mã 24 điểm · trọng tài 21 điểm
BẮT   VS-BAO-CAO-CK-LA-TIEN-MAT — ✗ D35 quầy đổi cách trả · Báo cáo: chuyển khoản · báo cáo ngày 67.750đ · trọng tài −67.750đ
BẮT   VS-BAO-CAO-SO-DON — ✗ D45 cả ngày · Số đơn ghi · báo cáo ngày 124 · trọng tài 62
BẮT   VS-BAO-CAO-HOAN-NUA — ✗ D37 quầy hoàn · Báo cáo: hoàn trả · báo cáo ngày 30.000đ · trọng tài 60.000đ
BẮT   VS-HUY-BO-VI — ✗ D32 quầy huỷ · Tiền vào ví · sổ ví 76.000đ · trọng tài 106.000đ
BẮT   VS-QUA-KHONG-GHI — ✗ D25 quầy · Phần quà chào mừng · đơn đã ghi 0đ · trọng tài 20.000đ
BẮT   VS-PHI-KHACH-GHI-SAI — ✗ D01 quầy · Phí giao khách trả · giỏ quầy 0đ · đơn đã ghi 1.000đ · trọng tài 0đ
BẮT   VS-APP-CON-LAI — ✗ D05 App · Còn phải trả · đặt đơn App 135.152đ · danh sách đơn App 134.152đ · trọng tài 134.152đ
BẮT   VS-BILL-TONG — ✗ D01 quầy · Tổng phải trả · giỏ quầy 29.500đ · phiên thu 29.500đ · đơn đã ghi 29.500đ · hoá đơn máy chủ 30.500đ · tờ in quầy 30.500đ · báo cáo ngày 29.500đ · t
BẮT   VS-BILL-TIEN-MON-GOC — ✗ D05 quầy · Tiền món (sau giảm từng dòng) · giỏ quầy 134.154đ · đơn đã ghi 134.154đ · hoá đơn máy chủ 144.250đ · tờ in quầy 144.250đ · trọng tài 134.152đ
BẮT   BV-VI-LE-KHONG-GHI — ✗ D03 quầy · Ví đổi · sổ ví 0đ · trọng tài 500đ
BẮT   VS-BAO-CAO-TONG — ✗ D01 quầy · Tổng phải trả · giỏ quầy 29.500đ · phiên thu 29.500đ · đơn đã ghi 29.500đ · hoá đơn máy chủ 29.500đ · tờ in quầy 29.500đ · báo cáo ngày 29.501đ · t
BẮT   BV-APP-CHI-TIET-RONG — ✗ D05 App · Thiếu nơi · bill trong App không đọc được
BẮT   VS-MAN-KHACH-CAM-ON-THU — ✗ D01 quầy · Tiền mặt thu · màn khách cảm ơn 30.000đ · đơn đã ghi 29.000đ · hoá đơn máy chủ 29.000đ · tờ in quầy 29.000đ · báo cáo ngày 29.500đ · trọng tài 29.0
BẮT   VS-MAN-KHACH-DANG-THU-TONG — ✗ D06 quầy · Tổng phải trả · giỏ quầy 116.450đ · phiên thu 116.450đ · màn khách đang thu 117.450đ · đơn đã ghi 116.450đ · hoá đơn máy chủ 116.450đ · tờ in quầy 
SỐNG  VS-THUC-THU-LECH — không có dòng lệch mới   ← đột biến yếu (hằng số triệt tiêu trong hiệu sau − trước), THAY bằng dòng dưới
BẮT   VS-THUC-THU-BO-LAM-TRON — ✗ D01 quầy · Thực thu (Đối soát) · báo cáo ngày 29.500đ · trọng tài 29.000đ   (chạy riêng sau khi thay)
BẮT   BV-BAT-BUOC-TAT — ✗ K9 nơi bắt buộc vắng → "✗ X · Thiếu nơi · bill trong App không đọc được" — ra [], mong ["✗ X · Thiếu nơi · bill trong App không đọc được"]
BẮT   VS-CHAN-BAT-KY-LOI — ✗ K10 mã khác (HET_KHO) → KHÔNG phải chặn đúng
BẮT   VS-BAO-CAO-TK-GAP-DOI — ✗ D07 quầy · Trừ tài khoản · phiên thu 121.500đ · màn khách cảm ơn 121.500đ · đơn đã ghi 121.500đ · hoá đơn máy chủ 121.500đ · tờ in quầy 121.500đ · báo cáo ngà
BẮT   VS-BAO-CAO-CK-GAP-DOI — ✗ D05 quầy · Chuyển khoản · màn khách cảm ơn 134.152đ · đơn đã ghi 134.152đ · hoá đơn máy chủ 134.152đ · tờ in quầy 134.152đ · báo cáo ngày 268.304đ · trọng tài
BẮT   VS-MOT-MON-CHON-LY-RE — ✗ S055 App · Mã giảm · tờ in quầy 7.115đ · báo giá App 7.115đ · bill trong App 7.115đ · trọng tài 9.207đ
ĐÚNG  XN-MOT-MON-TANG-NHANH-KHONG-BAT — phải SỐNG, ra SỐNG: không có dòng lệch mới
```
Tổng sau khi thay: 73 đột biến · BẮT 72 · chiều ngược ĐÚNG 1 (XN-MOT-MON-TANG-NHANH-KHONG-BAT: tầng nhanh KHÔNG bắt, tầng đầy đủ bắt VS-MOT-MON-CHON-LY-RE ở S055) · SỐNG 0 · HỎNG 0 · LẠC 0. `--liet-ke` tự kiểm neo: 73 đột biến · neo hỏng 0.

### Phát hiện lượt 2 (không sửa: theo Cấm của phiếu; lệch thật sửa ở SUA-TIEN-1)
Mỗi dòng ghi: lệch gì, đơn chứng minh (chạy lại bằng `node cong_cu/khop/chay.js --chi <mã>`), nguyên nhân đọc trong code.

**Lệch thật có căn cứ:**
- **P2 (đã có ở bản đồ) — cột "Tiền mặt" của báo cáo ngày không theo làm tròn:** 17 dòng tầng nhanh (đếm lại vòng sửa 2: D01–D04, D09, D10 quầy, D12, D14, D16, D21, D26–D28, D36–D39).
  - Vd D01: thu 29.000đ, báo cáo ghi 29.500đ. D27: thu 83.000đ, báo cáo ghi 83.250đ (khách lẻ được tròn xuống, nên két ít hơn báo cáo).
  - Nguyên nhân: `server/routes/reports.js:41` `SUM(cash_amount)` không cộng `lam_tron`.
  - Ô "Thực thu" (`reports.js:104` = `doiSoat.soSach`) KHỚP ở mọi đơn tiền mặt, nên két / Đối soát đúng; chỉ cột "Tiền mặt" lệch.
- **P3 (đã có) — "món trong App" là giá gốc:** mọi đơn App có giảm. Vd D06 App: món App 137.000đ, đúng 116.450đ (`--chi D06`). Nguyên nhân: `donApp.js` `mon[].thanh_tien = total_price`.
- **P4 (đã có) — tiền món lệch 1–2đ khi có hạng:** D05, D11, D13, D15, D16, D17, D24, D39, D40 (D41 không — chỉ lệch "món trong App", P3; đếm lại vòng sửa 2). Vd D05: 134.154đ, trọng tài 134.152đ.
  - Nguyên nhân: máy chủ làm tròn giá từng LY (`server/utils/uuDai.js:93`), Q2 chốt làm tròn theo DÒNG.
  - Tổng đơn KHÔNG lệch (giảm hạng `:86` đã theo dòng). Chỉ lệch tiền từng dòng (hoá đơn, tờ in, bill App). Ở các đơn này điểm không lệch.
- **P20 (mới, ngoài phạm vi) — lỗi "Giờ vàng + mã %" chưa có `code`:** `server/routes/orders.js:869-872` trả 400 chỉ kèm câu lỗi, trái LUAT §2 "mã lỗi dùng chung". Bộ kiểm tạm so câu lỗi (`so.js` `MA_CHAN`). Đề xuất: SUA-TIEN-1 thêm `code`, rồi đổi một dòng `MA_CHAN`.

**Chờ chủ quán chốt nghĩa (KHÔNG gọi là lệch thật — xem Câu hỏi):**
- **P15 → C1 — đợt % làm tròn GIÁ thay vì làm tròn SỐ GIẢM:** D10, D22, cả quầy lẫn App.
  - Đợt 15% trên 38.250đ: máy chủ `Math.round(38250 × 0,85)` = 32.513 (giảm 5.737); trọng tài làm tròn số giảm `round(5.737,5)` = 5.738.
  - Lệch 1đ mỗi ly, nên TỔNG đơn lệch 2đ (92.461 / 92.459). Kéo theo làm tròn, ví lẻ, thực thu, và D45 tổng ngày lệch 8đ.
  - Nguyên nhân: `server/utils/uuDai.js:85`. Cùng khuôn: mã một món 20% trên ly có hạng (S054, S094 tầng đầy đủ).
  - Q2 "mỗi phép % làm tròn nửa lên" đúng với CẢ hai cách. Vì vậy 28 dòng này (đếm lại vòng sửa 2; dòng D10 quầy "Tiền mặt thu" là P2) là câu hỏi, chưa phải lỗi.
- **P16 → C4 — bill / tờ in / bill App trong Giờ vàng in dòng món giá GỐC, kèm một dòng "Giảm Giờ vàng" riêng:** D09, D19, D20, D21, D36.
  - Vd D09: tiền món in 106.000đ, đơn thật 90.700đ; tổng đúng.
  - Nguyên nhân: `server/routes/hoaDon.js:164-169` lấy `tier_unit_price ?? unit_price`, bỏ `flash_unit_price`.
  - Có thể là chủ ý thiết kế (khách thấy giá gốc + phần được giảm), nên để chủ quán chọn.
- **P17 → C5 — "điểm dự kiến" ở giỏ quầy / báo giá App tính lúc CHƯA biết cách trả:** D25: giỏ / báo giá 10 điểm, cộng thật 8 (quà chào mừng không tích). Tầng đầy đủ: S009, S032, S050, S060.
  - `orders.js:1094` tính `diemDuKien` với `cash_amount: total`.
  - `cong_cu/khop/dat.js` gửi giỏ lên tinh-thu / báo giá không kèm cách trả, giống màn hình thật.
  - Điểm thật đúng; chỉ con số hứa trước lúc thu khác.

**Ngoài phạm vi (bất biến của giả lập, K8 — không sửa ở đây):**
- **P18 — I20 báo oan đơn có ĐỢT + voucher:** `cong_cu/gia_lap/bat_bien.js:520`, công thức `discount − flash − hạng` thiếu `− giam_dot`.
  - Chứng minh: `node cong_cu/khop/chay.js --chon '{"gio":[{"mon":"C","sl":2}],"kenh":"quay","khach":"co","cachQuay":"tien_mat","cachApp":"qr","dot":{"pt":15,"cong_hang":true},"vc":[{"loai":"fixed","gia_tri":10000}]}'` → "giảm 18.850đ − … ≠ voucher món 10.000đ" (8.850 = đợt).
  - Đề xuất: việc nhỏ sửa I20, trừ `giam_dot`, kèm ca đỏ.
- **P19 — I7 (kho) không theo hệ số cỡ (`pos_mon_co.he_so`):** món cỡ L hệ số 1,4 làm I7 đỏ oan. Bộ kiểm đặt hệ số cỡ L = 1 (`dung.js:30`) để canh tiền. Đề xuất: việc kho sửa I7 theo cỡ.

**Đã khớp (ghi để chủ quán yên tâm):**
- **D37 / D45 — hoàn tiền và báo cáo khớp QĐ 17.12:** hoàn 60.000đ vào tài khoản qua `POST /hoan`.
  - Ví +60.000. Điểm thu 5 (làm tròn lên). Báo cáo "Hoàn trả" +60.000. "Tiền bán" ngày bán KHÔNG đổi.
  - Đường cũ `/refunds` + duyệt thì rút cả đơn khỏi "Tiền bán". Đường này vẫn mount (`server/index.js:102`), client vẫn có `refundsApi.approve` (`api.js:697`); chưa có đơn nào đi đường này (xem C2).
- **21 bất biến cuối mỗi lượt:** tầng nhanh 0 đỏ; tầng đầy đủ chỉ I20 (P18).

## Câu hỏi (lượt 2)
- **C1 (P15 — không chặn):** "mỗi phép % làm tròn nửa lên tới 1đ" (Q2, 22.12) áp vào SỐ GIẢM hay GIÁ SAU GIẢM?
  - Ví dụ đợt 15% trên 38.250đ: làm tròn số giảm → giảm 5.738, giá 32.512; làm tròn giá → giá 32.513, giảm 5.737.
  - Trọng tài đang theo cách thứ nhất, giống giảm hạng theo dòng (`uuDai.js:86`) và mã % (`uuDai.js:40`).
  - **Đề xuất:** làm tròn SỐ GIẢM cho mọi phép %, một luật cho mọi loại giảm; SUA-TIEN-1 sửa `uuDai.js:85` và `:93`. Nếu bạn chọn cách thứ hai, chỉ đổi hàm `giaLuatB` của trọng tài.
- **C2 (CHẶN — vì sao mình dừng):** phần đã làm NHỎ HƠN kế hoạch bạn đã duyệt (commit 2cab3f7). Hai người soát độc lập chỉ ra; mình đi lại TỪNG DÒNG `ke_hoach.md` mục 3–7 (vòng sửa 2) và ghi bảng dưới. ✓ = đã làm; ½ = làm một phần (ghi phần thiếu); ✗ = chưa làm. Mình không tự cắt kế hoạch thay bạn.

  **Mục 3 — cách dựng**
  | Dòng kế hoạch | Trạng thái |
  |---|---|
  | Hoá đơn: `dungHoaDon` + `danhSachTo` + `soLanInLai` + `tienDuPhong` | ½ — chỉ `dungHoaDon` liên khách; thiếu liên 2, "IN LẠI · LẦN n", bill dự phòng |
  | Giỏ quầy: `tinh-thu` + `import` `BanHang/tinh.js` (`tinhGio`, `giaLuatB`, `chiaTra`, `tienMatQuay`) | ½ — chỉ `tinh-thu`; không gọi hàm nào của `BanHang/tinh.js` (bản chép P9 của màn Bán hàng chưa được so) |
  | Màn khách: `/quay/mo` → `/ghep` → `/quay/gio` → `/trang-thai` | ½ — có ghép + `/trang-thai` (đang thu QR, cảm ơn); chưa có bước `/quay/gio` (màn chọn voucher), bước thu tiền mặt `/quay/thu` |

  **Mục 4 — trọng tài:** đã có giá Giờ vàng, luật B (đợt / hạng), mã hay hạng, voucher, phí giao + voucher ship, tổng, chia trả (ví, quà), làm tròn, điểm, mã bill, điểm thu khi hoàn, huỷ, đổi cách trả. ✗ chiết khấu tay, hoàn ví cũ, đền, làm lại, nạp, gift, thẻ hạng ("hạng có TRƯỚC" khi mua thẻ cùng đơn), đơn kênh, hộ của đơn, mã Ahamove.

  **Mục 5 — nơi đọc**
  | Nơi | Trạng thái |
  |---|---|
  | H1 lưới món quầy | ✗ |
  | H2 giỏ quầy | ½ — `tinh-thu` ✓, `tinhGio` ✗ |
  | H3 thu tiền quầy | ½ — phiên ✓, `chiaTra` / `tienMatQuay` của màn ✗ |
  | H4 màn xong (`/orders/:id`) | ✓ |
  | H5 màn khách | ½ — đang thu (tổng, tạm tính, phí giao, còn lại, trừ TK) + cảm ơn (tiền thu, trừ TK, trả lại) ✓; danh sách "giảm" và bước chọn voucher ✗ |
  | H6 hoá đơn | ½ — liên khách ✓ (gồm điểm, ô mã bill — vòng sửa 2); liên 2, in lại ✗ |
  | H7 bill dự phòng | ✗ |
  | H9–H11 lịch sử / chi tiết / nhật ký | ✗ (chỉ `/orders/:id`) |
  | H12 báo cáo | ½ — `/reports/daily` ✓; `/sales` `/products` `/balance` `/staff` `/discounts` `/so-sach` ✗ |
  | H13 Đối soát | ½ — chỉ ô "Thực thu"; bảng sổ, tổng hợp, luật đỏ ✗ |
  | H14 két đơn thử | ✗ |
  | H15 sổ ví | ½ — `/wallets/:phone` ✓ (vòng sửa 2, trước đọc thẳng bảng); `/:phone/transactions` ✗ |
  | H16 sổ điểm | ✓ |
  | H17–H18 App | ½ — báo giá, đặt, danh sách, chi tiết (`mon[]`, `hoa_don[]`), `/nhap-ma-bill` ✓; `/menu` `/toi` `/vi` `/diem` `/nhan-diem` `/gift-card/da-mua` `/the-vi` ✗ |
  | H19 thông báo tiền về | ✗ |
  | H20 hàng đơn App ở quầy `/kh/don-app` | ✗ |
  | DB "thêm 4 phép chưa có bất biến" (bản đồ mục 4) | ✗ |

  **Mục 6 — đơn tầng nhanh** (số trong ngoặc = đơn đang có phủ dòng đó)
  | Kế hoạch | Trạng thái |
  |---|---|
  | D01 vãng lai hai đường | ✓ (D01, D04) |
  | D02 topping + lẻ ≤ 500 | ✓ (D01 lẻ đúng 500, topping ở D06 / D40 / D41) |
  | D03 lẻ **501** → tiền thừa chờ → mã bill | ½ — mã bill ✓ (D38), lẻ 750 ✓ (D02); **mốc 501 ✗** (đột biến "500 → 501" của phiếu sẽ SỐNG) |
  | D04 Vàng, cỡ L + topping, CK | ✓ (D06, D41) |
  | D05 Giờ vàng % + "giá còn lại" cỡ L + topping trong / ngoài GV | ½ — D09, D21 ✓; **topping TRONG Giờ vàng ✗** (cả hai tầng: `sinh.js` chỉ đặt GV cho món A) |
  | D06 đợt có / không "+ Hạng" | ✓ (D10, D11) |
  | D07 đợt trùng GV | ✓ (D22) |
  | D08 mã % trần + hạng | ✓ (D12–D15) |
  | D09 mã sai → bỏ mã, vẫn giá hạng (K5) | ✗ |
  | D10 voucher tiền + % + mã chung | ✓ (D17, D40) |
  | D11 GV + voucher % chặn; voucher tiền qua | ✓ (D19, D20) |
  | D12 hai voucher theo món cùng món; voucher thứ N+1 | ✗ |
  | D13 Ahamove + mã Ahamove + voucher ship % chạm trần; điểm không tính phí giao | ½ — phí giao + voucher ship tiền + điểm không tính phí ✓ (D34, đột biến `VS-DIEM-TINH-SHIP`); mã Ahamove, voucher ship % chạm trần ✗ |
  | D14 trả ví đủ + quà + thưởng theo tỉ lệ | ½ — trả hết TK (D07), quà + ví (D25) ✓; thưởng theo tỉ lệ ✗ |
  | D15 ví một phần + tiền mặt / QR | ✓ (D26, D08) |
  | D16 ví con + ví mẹ | ✗ (trọng tài đang để `kha_dung_me: 0`) |
  | D17 có TK, tiền mặt lẻ → lên vào ví | ✓ (D03) |
  | D18 tắt điểm + hệ số ×2 + **đợt nhân điểm** | ½ — hệ số ✓ (D23, D24); đợt nhân điểm ✗ |
  | D19 `/nhan-diem` | ✗ |
  | D20 thẻ hạng · D21 gói nạp · D22 gift card · D23 đơn sàn | ✗ |
  | D24 hoàn một phần tiền mặt (có duyệt) rồi huỷ | ✗ (hoàn vào TK D37 và huỷ D32 / D33 có, nhưng riêng lẻ) |
  | D25 hoàn vào TK, điểm theo tỉ lệ, không âm | ✓ (D37) |
  | D26 đền | ✗ |
  | D27 huỷ có lẻ vào ví + voucher + mã → trả lại đủ | ½ — huỷ có lẻ ✓ (D32); **trả lại voucher + lượt mã ✗** (QĐ 218) |
  | D28 làm lại | ✗ |
  | D29 App GV hết giữa báo giá và đặt; hết sau tạo phiên QR | ½ — vế 1 ✓ (D29); vế 2 ✗ |
  | D30 / D31 hai người cùng bấm | ✓ |
  | D32 hai hộ DONVI | ✗ |
  | D33 Kim Cương + món tắt giảm | ½ — Kim Cương ✓ (D06, D15, D40); món tắt giảm ✗ |
  | D34 mã một món | ✓ (D16) |
  | D35 huỷ đơn App | ✗ |
  | D36 GV hết giữa tinh-thu và tạo phiên; giữa tạo phiên QR và tiền về | ½ — hết giữa tạo phiên và chốt TIỀN MẶT ✓ (D36); hai vế kế hoạch ✗ |
  | D37 hoàn ví kiểu cũ `/refunds` | ✗ |
  | D38 chiết khấu tay | ✗ |
  | D39 két đơn thử | ✗ |
  | D40 đổi cách trả tiền mặt ↔ CK | ½ — CK → tiền mặt ✓ (D35); tiền mặt → CK ✗ |
  | D41 xoá đơn · D42 huỷ gói thời hạn | ✗ |
  | D43 dữ liệu cũ (ví một phần, ví mẹ, nợ, chờ thu) + thu nợ một lần | ½ — nợ + thu nợ ✓ (D43); ví một phần / ví mẹ / chờ thu kiểu cũ ✗ |
  | D44 tổ hợp dày | ½ — D40 (Kim Cương + đợt + mã + 2 voucher + cỡ L + topping); thiếu GV + ví + tiền mặt lẻ |
  | D45 cuối ngày | ½ — báo cáo + thực thu ✓; lịch sử, Đối soát đầy đủ ✗ |
  | Tầng đầy đủ: thao tác sau bán, kênh sàn | ✗ (sinh giỏ + cách trả; không sinh huỷ / hoàn / giao / sàn) |

  **Mục 7 — đột biến (38 tên kế hoạch).** Đã có đúng hoặc tương đương: giá gốc, giá cỡ, topping, tạm tính, hạng trên topping, mã bỏ trần, voucher % trước, voucher ship, quà, tổng bỏ đợt, còn lại phiên, lẻ vào ví, trả lại, điểm tính phí giao, hệ số món, bill giảm mã, bill App bỏ Giờ vàng, báo cáo tổng, Đối soát (thực thu). Tên khác nghĩa gần: đợt (`VS-DOT-NUA-PHAN-TRAM` thay `VS-DOT-BO-CONG-HANG`), mã bill (`VS-MA-BILL-DIEM-LEN`, chưa đột biến hệ số), hoàn (`VS-HOAN-DIEM-LAM-TRON-XUONG`, chưa "điểm âm"), huỷ (`VS-HUY-BO-VI`), tổ hợp hiếm (`VS-MOT-MON-CHON-LY-RE` thay `VS-HIEM-GV-DOT-VOUCHER-VI`). ✗: `VS-GV-TOPPING-NGOAI`, `VS-QUAY-LUAT-B`, `VS-PHI-APP-BO-AHA`, `VS-NHAN-GIAM-TAY`, `VS-VI-ME-TRU-TONG`, `VS-LAM-TRON-501`, `VS-HOAN-VI-CU`, `VS-DEN-TRAN`, `VS-LAM-LAI-TRU-TIEN`, `VS-GIFT-THUONG`, `VS-NAP-LAM-TRON`, `VS-THE-GIA`, `VS-KENH-PHI`, `VS-MAN-KHACH-PHI`, `VS-HO-THEO-GIO-CHOT` — mỗi cái cần đơn / nơi ✗ ở trên.

  **Mục 9 — gói mẫu App:** ½ — có số theo nơi; chưa có `menu`, `toi`, `vi`, `diem`, `dong_bill` (chữ + số).

  **Cỡ việc:** code mới hiện 1.940 (`wc -l` 10 file `cong_cu/khop/*.js` + bài thử + dot_bien.py, vòng sửa 2) dòng. Kế hoạch ước cả phần ~2.450 dòng, nhưng phần trên chưa xong mà đã gần chừng đó; mình KHÔNG có số đo cho phần còn lại (câu "vượt trần" ở bản trước là đoán, đã bỏ).
  **Đề xuất:** gộp phần này thành KHOP-TIEN-1 như hiện tại, mở phiếu **KHOP-TIEN-2** cho mọi dòng ✗ / ½ ở trên, theo khung đã có. Mỗi đơn mới chỉ cần thêm đơn + nơi đọc + đột biến, không đổi khung. Bạn chọn cách khác (vd làm tiếp ngay trong phiếu này) thì mình theo.
- **C3 (D35 — không chặn):** đổi cách trả từ chuyển khoản sang tiền mặt. Máy chủ giữ nguyên tổng, KHÔNG làm tròn tiền mặt (D35 kiểm đúng như vậy). Sổ QĐ chưa có câu nào về chuyện này; bộ kiểm đang chép hành vi máy chủ.
  - **Đề xuất:** giữ như máy chủ (đổi cách trả là sửa sai ghi chép, không phải lần thu mới). Bạn xác nhận thì ghi vào sổ QĐ.
- **C4 (P16 — không chặn):** bill trong Giờ vàng nên in dòng món giá GỐC + một dòng "Giảm Giờ vàng" (như hiện nay), hay in giá đã giảm?
  - **Đề xuất:** giữ như hiện nay (khách thấy rõ mình được giảm bao nhiêu); bộ kiểm sẽ đổi phép tiền món của tờ in theo câu bạn chọn.
- **C5 (P17 — không chặn):** "điểm dự kiến" ở giỏ / báo giá App tính trước khi biết khách trả bằng gì.
  - **Đề xuất:** khi khách có quà chào mừng, máy chủ trừ phần quà ngay ở số dự kiến (quà luôn trừ trước, QĐ VI-QUA-1), để số hứa bằng số cộng thật.

## Vòng sửa 2 — từng lỗi người soát vòng 2 nêu → đã làm gì (commit 4de520a + commit này)
| Lỗi soát (nặng / nhẹ) | Đã làm | Khoá bằng |
|---|---|---|
| NẶNG · số đặt CÓ ĐIỀU KIỆN vẫn bị bỏ qua im lặng (số tiền màn cảm ơn, điểm hoá đơn, điểm tờ in / ô mã bill, trả lại, trừ TK ở phiên / App, tạm tính / phí ở màn khách) | `so.js` `soKhaiBao`: MỌI nơi / số đọc được phải khai trong `doc_noi.js` `batBuoc` — "k" luôn phải có, "k?" phải có khi trọng tài mong ≠ 0; đọc được mà không khai → "✗ Chưa khai báo". Khai đủ từng nơi (giỏ, phiên, hai màn khách, đơn, hoá đơn, tờ in, báo cáo, sổ ví / điểm, năm nơi App). Tờ in đọc thêm điểm: khách — mục "Điểm thưởng"; vãng lai — ô "MÃ NHẬN ĐIỂM +N điểm" (`diemTo`), so với điểm × hệ số đơn đầu (đại lượng mới `diem_ma`). Màn khách đang thu đọc thêm tạm tính + phí giao | ca K9 (+5: chưa khai nơi, chưa khai số, "k?" vắng khi mong ≠ 0, "k?" vắng khi mong 0 không hỏng, điểm tờ in); đột biến `BV-MAN-KHACH-CAM-ON-BO-SO-TIEN`, `BV-HOA-DON-BO-DIEM`, `BV-TO-IN-BO-DIEM-CONG`, `BV-TO-IN-BO-O-MA-DIEM` (ba thí nghiệm của người soát + ô mã), `BV-KHAI-BAO-TAT`, `VS-KHAI-BAO-HOI-KHONG-BAT`, `VS-DIEM-TO-BO-MUC` |
| NẶNG · phí giao mong lấy từ câu trả lời `/giao/bao-phi` của POS | `chay.js`: trọng tài lấy phí của chính Ahamove giả (`aha.phi`, `tu_thu/ahamove_gia.js`) | `VS-PHI-GIAO-BAO-SAI` (POS cộng 1.000đ vào phí báo — trước sửa sẽ SỐNG) |
| NẶNG · C2 thiếu nhiều dòng kế hoạch; câu "vượt trần" không có số đo | Viết lại C2 bằng cách đi TỪNG DÒNG `ke_hoach.md` mục 3–7, 9: ✓ / ½ / ✗ cho mỗi dòng; bỏ câu vượt trần, ghi số dòng thật | — (câu hỏi cho chủ quán) |
| NẶNG · đại lượng ĐÃ có đơn mà chưa có đột biến (#1, #2, #3, #20, #21, hạng trên topping, bill App bỏ GV; kế hoạch có bill giảm mã, tổng bỏ đợt, còn lại phiên) | Thêm `VS-GIA-GOC`, `VS-GIA-CO-LON`, `VS-TOPPING-BO-SO-PHAN`, `VS-HANG-TREN-TOPPING`, `VS-DIEM-TINH-SHIP`, `VS-DIEM-HE-SO-MON`, `VS-BILL-APP-BO-GV`, `VS-BILL-GIAM-MA`, `VS-TONG-BO-DOT`, `VS-CON-LAI-PHIEN` | bảng đột biến dưới |
| NGHI NGỜ → sửa · BẮT so nguyên dòng: dòng nền chỉ mất một nơi cũng tính BẮT | `dot_bien.py` `cap_so`: BẮT chỉ khi có cặp (đơn · đại lượng · nơi số) MỚI; mẫu `VS-MAN-KHACH-CAM-ON-THU` neo đại lượng + nơi. Chạy lại đủ 92 đột biến với cách xét mới | đối chứng + bảng dưới |
| NHẸ · không ca "có lệch → thoát 1" | `chay.js --thu-lech n` (trọng tài cố ý lệch n đồng); ca K11: đơn K5 + `--thu-lech 1` → dòng "Tổng phải trả … trọng tài 29.501đ" + thoát 1 | `VS-CHAY-THOAT-0` |
| NHẸ · đầu `trong_tai.js` ghi "BA luật chép từ code" mà còn ít nhất bốn; D35 không ghi chú | Liệt kê đủ BẢY luật chép từ code / không có trong sổ QĐ; mã % trong GV dẫn đúng QĐ 216 (chỉ nói voucher) ; ghi chú D35 tại `don_co_dinh.js` | — (tài liệu) |
| NHẸ · đếm sai: 17 dòng P2 (không phải 16), D10 quầy "Tiền mặt thu" là P2, D41 không phải P4, P3 nằm trong dòng chờ chốt; số dòng file | Đếm lại theo TỪNG NƠI trong dòng (bảng "Kết quả" dưới); sửa P2 / P4 ở Phát hiện; số dòng `wc -l` mới | — |
| NHẸ · `thu_app_kh.md` bảo App coi mọi `lech_that` là chờ SUA-TIEN-1; thiếu màn khách / món App trong danh sách nơi | Sửa bước 4: chỉ dòng nơi App + có căn cứ là chờ SUA-TIEN-1; dòng P15–P17 chờ chủ quán; dòng báo cáo / "Thiếu nơi" không phải việc App. Liệt kê đủ nơi | — |
| NHẸ · `require` trong hàm ở `don_co_dinh.js`; hai đường tới `soMong` (`H0` + `H.soMong`); hai bản công thức tiền món | Dồn mọi `require` lên đầu file; một `S = require('./so.js')`, bỏ `soMong` khỏi `H`; `tienMonDong(items)` | tầng nhanh + bài thử như trước |
| NHẸ · sổ ví đọc thẳng bảng; số vắng ở báo cáo / ví / điểm tự thành 0 | Sổ ví qua `/wallets/:phone` (cửa màn hình đọc); bỏ `?? 0` / `|| 0` — số vắng thành NaN → hỏng (null của SUM 0 dòng vẫn = 0) | tầng nhanh như trước |
| Không sửa | `so.js` `don_chi_tien_that: null` để nguyên: chưa đơn nào đi tới, sẽ dùng khi có thẻ / nạp / gift (C2). Đỏ oan qua nửa đêm → CHƯA KIỂM. D37 lấy `truoc.diem` làm trần "không âm" là đúng luật (QĐ 548-551 "không quá điểm đang có" — điểm đang có là số máy chủ, không có nguồn khác) | — |

### Kết quả sau vòng sửa 2 (thay các số của mục "Kết quả chạy (HEAD 0f0dcee)" và bảng "Đã làm" ở trên)
- `node cong_cu/thu_KHOPTIEN1.js` → `KHOP-TIEN-1: 100 đạt · 0 hỏng`. Trên gốc ed6177c: `0 đạt · 1 hỏng` (`bang_chung_do.txt`, `SỐ CA … 100`).
- Tầng nhanh `node cong_cu/khop/chay.js` → `Khớp tiền: 43 đơn · 8175 phép · 75 chỗ hỏng · 15.6 s` (phép tăng từ 6.419 do khai báo + điểm tờ in; KHÔNG dòng lệch mới
  nào ngoài nơi "tờ in quầy" thêm vào dòng điểm D25).
- 75 dòng, đếm lại theo TỪNG NƠI trong dòng (người soát vòng 2: bản trước đếm theo cả dòng, sai 3 chỗ):
  - **37 dòng có căn cứ:** P2 17 (báo cáo "Tiền mặt" — gồm D10 quầy, bản trước xếp nhầm vào P15); chỉ P3 3 (D06, D07, D41 App "món trong App");
    P4 17 (tiền món 1–2đ khi có hạng; 8 dòng App trong đó có thêm nơi "món trong App" — P3).
  - **38 dòng chờ chủ quán chốt:** P15 28 (D10 quầy 6, D10 App 7, D22 quầy 7, D22 App 7, D45 1) → C1; P16 8 (tiền món đơn Giờ vàng) → C4; P17 2
    (điểm dự kiến D25) → C5. Trong đó 6 dòng App (D10, D22 tiền món; D09, D19, D20, D21 tiền món) còn có nơi "món trong App" lệch kiểu P3.
- Tầng đầy đủ `--so 500 --hat 7`: 500 đơn · 81.755 phép · 558 chỗ hỏng (đối chứng DAY, hai lần bằng nhau); thời gian đo riêng lúc máy rảnh trước vòng sửa 2:
  164,8 s (63.974 phép — số phép tăng vì khai báo, đơn không đổi).
- Gói mẫu App `--xuat <thư mục mới>` → 26 file JSON.
- Code mới: 1.940 dòng (`wc -l`): chay 184 · dat 107 · doc_noi 161 · don_co_dinh 302 · dung 122 · khoa_gia 20 · sinh 109 · so 87 · trong_tai 241 ·
  xuat_mau_app 40 · thu_KHOPTIEN1 281 · dot_bien.py 286. `git diff --stat ed6177c -- server client/src client/dist` rỗng.

### Đột biến sau vòng sửa 2 (`python3 viec/KHOP-TIEN-1/dot_bien.py`, cách xét mới: cặp đơn · đại lượng · nơi số) — đột biến → đơn → câu kết luận

Đối chứng (bản chưa đột biến, mỗi nhóm hai lần bằng nhau): BAI 100 đạt · 0 hỏng; NHANH 43 đơn · 8175 phép · 75 dòng nền; DAY 500 đơn · 81755 phép · 558 dòng nền.

```
BẮT   VS-TT-PT-LAM-TRON-XUONG — ✗ T1 15% của 38.250 = 5.737,5 → 5.738 (nửa lên) — ra 5737, mong 5738
BẮT   VS-TT-GV-TRU-SAI — ✗ T2 Giờ vàng "giá còn lại" trừ 8.000 trên 49.500 → 41.500 — ra 8000, mong 41500
BẮT   VS-TT-HANG-TUNG-LY — ✗ T3 hạng 15% trên DÒNG 3 × 38.250 = 17.212,5 → 17.213 (từng ly sẽ ra 17.214) — ra {"nen":38250,"dungDot":false,"giamHang":17214}, mong {"nen":38250,"dungDot":f
BẮT   VS-TT-DOT-BANG-THI-HANG — ✗ T3 không tích "+ Hạng", bằng nhau 38.250 = 38.250 → đợt — ra {"nen":45000,"dungDot":false,"giamHang":6750}, mong {"nen":38250,"dungDot":true,"giamHang":0}
BẮT   BV-TT-GV-TAT-HANG — ✗ T4 Giờ vàng dòng 1 → dòng 2 mất hạng: cuối 30.600 + 45.000, giảm hạng 0 — ra [[30600,0,true],[38250,6750,true]], mong [[30600,0,true],[45000,0,true]]
BẮT   VS-TT-GV-DOT-CHON-GV — ✗ T4 đợt 15% (25.075) thấp hơn Giờ vàng trừ 2.000 (27.500) → đợt, không flash — ra [[27500,0,true]], mong [[25075,4425,false]]
BẮT   VS-TT-MA-BANG-BO-HANG — ✗ T5 mã 11.475đ bằng hạng → giữ hạng — ra {"coHang":false,"giamMa":11475}, mong {"coHang":true,"giamMa":0}
BẮT   BV-TT-MA-DUNG-CHUNG — ✗ T5 mã 10% dùng chung: trên 76.500 − 11.475 = 65.025 → 6.502,5 → 6.503 — ra {"coHang":true,"giamMa":0}, mong {"coHang":true,"giamMa":6503}
BẮT   BV-TT-MA-TRAN — ✗ T5 mã 10% trần 5.000 (không hạng): 7.650 → 5.000 — ra 7650, mong 5000
BẮT   VS-TT-MOT-MON-LY-RE — ✗ T6 mã 20% một món, ứng viên 38.250 và 45.000 × 2 → ly 45.000 → 9.000 — ra 7650, mong 9000
BẮT   VS-TT-MOT-MON-KHONG-TRAN-LY — ✗ T6 mã 50.000đ một món, dòng 2 ly 38.250 (còn 76.500) → chỉ MỘT ly 38.250 — ra 50000, mong 38250
BẮT   VS-TT-VOUCHER-PT-TRUOC — ✗ T7 [10%, 10.000đ] trên 50.005: 10.000 trước, rồi 10% của 40.005 = 4.000,5 → 4.001 — ra {"tung":[5001,10000],"giamMon":15001,"giamShip":0}, mong {"tung":[4001,
BẮT   BV-TT-VOUCHER-THEO-MON — ✗ T7 voucher 30.000đ theo món dòng 2 (còn 20.000) → 20.000 — ra [30000], mong [20000]
BẮT   VS-TT-NGUONG-500 — ✗ T8 vãng lai lẻ 500 (42.500) → xuống 42.000 — ra {"lamTron":500,"tienLe":"cho"}, mong {"lamTron":-500,"tienLe":null}
BẮT   VS-TT-TK-TRON-XUONG — ✗ T8 có tài khoản 42.750 → lên 43.000, 250 vào ví — ra {"lamTron":250,"tienLe":"cho"}, mong {"lamTron":250,"tienLe":"vao_vi"}
BẮT   BV-TT-QUA-TRU-TRUOC — ✗ T9 100.000, ví 30.000 (quà 10.000) → trừ 30.000, quà 10.000, còn 70.000 — ra {"truVi":30000,"truViMe":0,"quaDung":0,"conLai":70000}, mong {"truVi":30000,"truV
BẮT   VS-TT-DIEM-BO-HE-SO — ✗ T10 30.000 × 1 + 20.000 × 2, 10.000đ = 1 điểm → 7 — ra 5, mong 7
BẮT   VS-TT-DIEM-TINH-QUA — ✗ T10 trừ quà 7.000: 43/50 × 7 = 6,02 → 6 (làm tròn từng dòng sẽ ra 5) — ra 7, mong 6
BẮT   BV-TT-DIEM-GIO-VANG — ✗ T10 đơn Giờ vàng → 0 điểm — ra 7, mong 0
BẮT   VS-TT-HAI-VOUCHER-PT — ✗ T11 hai voucher % → chặn — ra undefined, mong "hai_voucher_phan_tram"
BẮT   VS-TT-MEM-GIU-CUOI — ✗ T12 App hai voucher % → giữ cái đầu: giảm 5.000, tổng 45.000 — ra [[2500],47500], mong [[5000],45000]
BẮT   VS-TT-MA-BILL-BO-HE-SO — ✗ T13 mã bill: 7 điểm × hệ số 1,5 → 10,5 → 10 — ra 7, mong 10
BẮT   VS-TT-HOAN-LAM-TRON-XUONG — ✗ T14 hoàn 60.000 / 121.500 của 10 điểm = 4,94 → thu 5 (làm tròn lên) — ra 4, mong 5
BẮT   BV-TT-HOAN-KHONG-AM — ✗ T14 [K5] điểm đang có 3 < 5 → thu 3, không âm — ra 5, mong 3
BẮT   VS-TT-HUY-GOM-LE — ✗ T15 huỷ đơn có tài khoản: ví 20.000 + tiền mặt 43.000 (250 đã vào ví) → vào TK 62.750 — ra {"vaoTk":63000,"tienMat":0}, mong {"vaoTk":62750,"tienMat":0}
BẮT   VS-SO-CHI-SO-CHEO — ✗ K4 hai nơi cùng 101 mà trọng tài 100 → hỏng — ra 0, mong 1
BẮT   VS-SO-SO-CA-CHU — ✗ K2 nơi in chữ không phải số → HỎNG — ra 0, mong 1
BẮT   VS-SO-DONG-TONG — ✗ K3 dòng tổng khớp mẫu bộ kiểm "<n> phép · <k> chỗ hỏng"
BẮT   VS-SO-DAI-LUONG — ✗ K3 đại lượng của dòng lệch (khoá rút gọn) — ra "giỏ quầy 45.000đ", mong "Tổng phải trả"
BẮT   BV-CHAY-KHOA-TRUOC — ✗ K1 từ chối thì không tạo kho tạm — 0 → 1
BẮT   VS-CHAY-SAP-THOAT-1 — ✗ K3 sập (bộ chọn hỏng) → thoát 2, in "Khớp tiền: SẬP" — thoát 1: n 2) ·     at JSON.parse (<anonymous>) ·     at chay (/tmp/dotbien_khoptien1_38n_kopz/cong_cu/
BẮT   VS-SINH-HAT-DONG-HO — ✗ K6 mulberry32 hạt 7: ba số đầu cố định — ra [30079,392760,251411], mong [11704,61958,976907]
BẮT   BV-SINH-MA-CO-MON — ✗ K6 mã một món luôn có món đó trong giỏ
BẮT   BV-RUT-GON-BO-UU-DAI — ✗ K7 rút gọn còn đúng ly B (1 ly) + topping, bỏ Giờ vàng / đợt / mã / voucher / quà / hạng / tiền đưa, một kênh — ra {"gio":[{"mon":"B","sl":1,"tp":"T2","phan":
BẮT   BV-XUAT-THU-MUC-CU — ✗ K8 thư mục xuất đã có file → từ chối (không trộn mẫu cũ)
BẮT   VS-XUAT-SAI-TEN — ✗ K8 số phải hiện: tong 42.750 "Tổng phải trả", dòng 1 cuối 42.750 — ra {"tong":{"ten":"tong","so":42750},"dong":[{"goc":45000,"gia_gio_vang":null,"gia_dot":nul
BẮT   VS-TAM-TINH — ✗ D01 quầy · Tạm tính · giỏ quầy 29.500đ
BẮT   VS-GIO-VANG-BO-SO-LUONG — ✗ D09 App · Giảm Giờ vàng · bill trong App 7.650đ
BẮT   VS-HANG-LAM-TRON-XUONG — ✗ D05 App · Giảm hạng · bill trong App 10.097đ
BẮT   VS-DOT-NUA-PHAN-TRAM — ✗ D10 App · Ưu đãi đợt · bill trong App 5.738đ
BẮT   BV-MA-TRAN — ✗ D12 App · Mã giảm · bill trong App 14.425đ
BẮT   VS-VOUCHER-PT-TRUOC — ✗ D17 App · Voucher · bill trong App 19.858đ
BẮT   VS-VOUCHER-SHIP-NUA — ✗ D34 App · Giảm phí giao · bill trong App 5.000đ
BẮT   VS-APP-PHI-GOC-THIEU — ✗ D34 App · Phí giao gốc · bill trong App 23.000đ
BẮT   VS-GIU-VI-THIEU — ✗ D08 App · Trừ tài khoản · bill trong App 49.000đ
BẮT   VS-LAM-TRON-TK-XUONG — ✗ D03 quầy · Làm tròn · phiên thu −500đ
BẮT   VS-BAO-CAO-TIEN-MAT-GAP-DOI — ✗ D01 quầy · Tiền mặt thu · báo cáo ngày 59.000đ
BẮT   VS-TRA-LAI-THO — ✗ D01 quầy · Trả lại khách · hoá đơn máy chủ 20.500đ
BẮT   VS-TO-IN-THANH-TOAN — ✗ D01 quầy · Thanh toán (sau làm tròn) · tờ in quầy 30.000đ
BẮT   VS-DIEM-GIO-VANG — ✗ D09 App · Điểm cộng · báo giá App 9 điểm
BẮT   VS-HOAN-DIEM-LAM-TRON-XUONG — ✗ D37 quầy hoàn · Điểm đổi · sổ điểm -5 điểm
BẮT   VS-MA-BILL-DIEM-LEN — ✗ D38 quầy mã bill · Điểm đổi · sổ điểm 24 điểm
BẮT   VS-BAO-CAO-CK-LA-TIEN-MAT — ✗ D35 quầy đổi cách trả · Báo cáo: chuyển khoản · báo cáo ngày 67.750đ
BẮT   VS-BAO-CAO-SO-DON — ✗ D45 cả ngày · Số đơn ghi · báo cáo ngày 124
BẮT   VS-BAO-CAO-HOAN-NUA — ✗ D37 quầy hoàn · Báo cáo: hoàn trả · báo cáo ngày 30.000đ
BẮT   VS-HUY-BO-VI — ✗ D32 quầy huỷ · Tiền vào ví · sổ ví 76.000đ
BẮT   VS-QUA-KHONG-GHI — ✗ D25 App · Phần quà chào mừng · trọng tài 20.000đ
BẮT   VS-PHI-KHACH-GHI-SAI — ✗ D01 quầy · Phí giao khách trả · giỏ quầy 0đ
BẮT   VS-APP-CON-LAI — ✗ D05 App · Còn phải trả · đặt đơn App 135.152đ
BẮT   VS-BILL-TONG — ✗ D01 quầy · Tổng phải trả · báo cáo ngày 29.500đ
BẮT   VS-BILL-TIEN-MON-GOC — ✗ D05 App · Tiền món (sau giảm từng dòng) · bill trong App 144.250đ
BẮT   BV-VI-LE-KHONG-GHI — ✗ D03 quầy · Ví đổi · sổ ví 0đ
BẮT   VS-BAO-CAO-TONG — ✗ D01 quầy · Tổng phải trả · báo cáo ngày 29.501đ
BẮT   BV-APP-CHI-TIET-RONG — ✗ D05 App · Thiếu nơi · bill trong App không đọc được
BẮT   VS-MAN-KHACH-CAM-ON-THU — ✗ D01 quầy · Tiền mặt thu · màn khách cảm ơn 30.000đ
BẮT   VS-MAN-KHACH-DANG-THU-TONG — ✗ D06 quầy · Tổng phải trả · màn khách đang thu 117.450đ
BẮT   VS-THUC-THU-BO-LAM-TRON — ✗ D01 quầy · Thực thu (Đối soát) · báo cáo ngày 29.500đ
BẮT   BV-BAT-BUOC-TAT — ✗ K9 nơi bắt buộc vắng → "✗ X · Thiếu nơi · Thiếu nơi
BẮT   BV-KHAI-BAO-TAT — ✗ K9 nơi đọc được mà không khai → "Chưa khai báo · a: (cả nơi)" — ra [], mong ["✗ X · Chưa khai báo
BẮT   VS-KHAI-BAO-HOI-KHONG-BAT — ✗ K9 "tra_lai?" vắng khi trọng tài mong trả lại 21.000đ → "Thiếu số · màn khách cảm ơn: Trả lại khách" — ra [], mong ["✗ X · Thiếu số
BẮT   VS-DIEM-TO-BO-MUC — ✗ K9 điểm tờ in: khách "Cộng đơn này +8" → 8; có mục mà không dòng cộng → 0; không mục → vắng; vãng lai ô mã "+1.250 điểm" → 1250; không ô → vắng — ra [0,0,null
BẮT   VS-CHAY-THOAT-0 — ✗ K11 có lệch → dòng "✗ … · Tổng phải trả · báo cáo ngày 29.500đ
BẮT   VS-CHAN-BAT-KY-LOI — ✗ K10 lỗi 500 không mã → KHÔNG phải chặn đúng
BẮT   VS-BAO-CAO-TK-GAP-DOI — ✗ D07 App · Trừ tài khoản · báo cáo ngày 243.000đ
BẮT   VS-BAO-CAO-CK-GAP-DOI — ✗ D05 App · Chuyển khoản · báo cáo ngày 268.304đ
LẠC   VS-GIA-GOC — bài sập (không in dòng tổng): Khớp tiền: SẬP — Error: không tạo được đơn "nợ mẫu": HTTP 400 Số tiền thanh toán (50.000đ) không khớp tổng đơn hàng thật    ← neo cũ (mọi món một cỡ) làm SẬP đơn mẫu của giả lập lúc dựng; THU HẸP về cỡ Thường của món nhiều cỡ, chạy riêng:
BẮT   VS-GIA-GOC — ✗ D02 quầy · Tạm tính · giỏ quầy 75.750đ
BẮT   VS-GIA-CO-LON — ✗ D06 App · Tạm tính · bill trong App 114.500đ
BẮT   VS-TOPPING-BO-SO-PHAN — ✗ D06 App · Tạm tính · bill trong App 123.000đ
BẮT   VS-HANG-TREN-TOPPING — ✗ D06 App · Giảm hạng · bill trong App 14.850đ
BẮT   VS-DIEM-TINH-SHIP — ✗ D34 App · Điểm cộng · báo giá App 8 điểm
BẮT   VS-DIEM-HE-SO-MON — ✗ D23 App · Điểm cộng · báo giá App 7 điểm
BẮT   VS-BILL-APP-BO-GV — ✗ D09 App · Giảm Giờ vàng · bill trong App 0đ
BẮT   VS-BILL-GIAM-MA — ✗ D12 App · Mã giảm · tờ in quầy 0đ
BẮT   VS-TONG-BO-DOT — ✗ D10 App · Tổng phải trả · bill trong App 103.935đ
BẮT   VS-CON-LAI-PHIEN — ✗ D01 quầy · Còn phải trả · phiên thu 30.500đ
BẮT   VS-PHI-GIAO-BAO-SAI — ✗ D34 App · Phí giao gốc · bill trong App 24.000đ
BẮT   BV-MAN-KHACH-CAM-ON-BO-SO-TIEN — ✗ D01 quầy · Thiếu số · màn khách cảm ơn: Tiền mặt thu
BẮT   BV-HOA-DON-BO-DIEM — ✗ D03 quầy · Thiếu số · hoá đơn máy chủ: Điểm cộng
BẮT   BV-TO-IN-BO-DIEM-CONG — ✗ D03 quầy · Điểm cộng · tờ in quầy 0 điểm
BẮT   BV-TO-IN-BO-O-MA-DIEM — ✗ D01 quầy · Thiếu số · tờ in quầy: Điểm hứa ở ô mã bill (× hệ số đơn đầu)
BẮT   VS-MOT-MON-CHON-LY-RE — ✗ S055 App · Mã giảm · bill trong App 7.115đ
ĐÚNG  XN-MOT-MON-TANG-NHANH-KHONG-BAT — phải SỐNG, ra SỐNG: không có dòng lệch mới
```
Tổng: 92 đột biến · BẮT 91 · chiều ngược ĐÚNG 1 (XN-MOT-MON-TANG-NHANH-KHONG-BAT) · SỐNG 0 · HỎNG 0 · LẠC 0 (sau khi thu hẹp VS-GIA-GOC). `--liet-ke` → 92 đột biến · neo hỏng 0.
