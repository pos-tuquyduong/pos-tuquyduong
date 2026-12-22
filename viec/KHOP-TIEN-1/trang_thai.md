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
  - [Câu bổ sung "mã một món trên ly có hạng" thêm ở vòng sửa 3 đã BỎ — sai: đó là P4 bạn đã chốt ở Q2, xem Phát hiện P19 (soát vòng 4, L1).]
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
  | H2 giỏ quầy | ½ — `tinh-thu` ✓ (gồm "Ưu đãi <mã>" + từng dòng voucher — vòng sửa 3), `tinhGio` ✗ |
  | H3 thu tiền quầy | ½ — phiên ✓, `chiaTra` / `tienMatQuay` của màn ✗ |
  | H4 màn xong (`/orders/:id`) | ✓ (gồm cột tổng giảm — vòng sửa 3) |
  | H5 màn khách | ½ — đang thu (tổng, tạm tính, phí giao, còn lại, trừ TK) + cảm ơn (tiền thu, trừ TK, trả lại, tiền thừa — vòng sửa 3) ✓; danh sách "giảm" và bước chọn voucher ✗ |
  | H6 hoá đơn | ½ — liên khách ✓ (gồm điểm, ô mã điểm — vòng sửa 2; tiền lẻ vào ví, số dư ví, dòng tiền thừa — vòng sửa 3); ô "MÃ NHẬN TIỀN THỪA", liên 2, in lại ✗ |
  | H7 bill dự phòng | ✗ |
  | H9–H11 lịch sử / chi tiết / nhật ký | ✗ (chỉ `/orders/:id`) |
  | H12 báo cáo | ½ — `/reports/daily` ✓; `/sales` `/products` `/balance` `/staff` `/discounts` `/so-sach` ✗ |
  | H13 Đối soát | ½ — chỉ ô "Thực thu"; bảng sổ, tổng hợp, luật đỏ ✗ |
  | H14 két đơn thử | ✗ |
  | H15 sổ ví | ½ — `/wallets/:phone` ✓ (vòng sửa 2, trước đọc thẳng bảng); `/:phone/transactions` ✗ |
  | H16 sổ điểm | ✓ |
  | H17–H18 App | ½ — báo giá, đặt, danh sách, chi tiết (`mon[]`, `hoa_don[]` gồm điểm — vòng sửa 3), `/nhap-ma-bill` ✓; `/menu` `/toi` `/vi` `/diem` `/nhan-diem` `/gift-card/da-mua` `/the-vi` ✗ |
  | H19 thông báo tiền về | ✗ |
  | H20 hàng đơn App ở quầy `/kh/don-app` | ✗ |
  | DB "thêm 4 phép chưa có bất biến" (bản đồ mục 4) | ✗ |

  **Mục 6 — đơn tầng nhanh** (số trong ngoặc = đơn đang có phủ dòng đó)
  | Kế hoạch | Trạng thái |
  |---|---|
  | D01 vãng lai hai đường | ½ — vãng lai quầy tiền mặt ✓ (D01); đường thứ hai (QR) ✗ — trước ghi nhầm D04 (D04 có khách; soát vòng 3) |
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

## Soát độc lập vòng 2 (`/ra-soat`, agent độc lập, HEAD 1a0fb2a) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: vòng sửa 1 đã đóng phần lớn lỗi vòng 1. Cụ thể: có "nơi bắt buộc", chặn phải đúng mã, đã đọc màn khách và Thực thu, neo đột biến tự kiểm, K1 chạy trong thư mục tạm riêng. `server/` và `client/` không đổi. Nhưng còn ba chỗ chưa xong:
(1) Lỗi XANH OAN "nơi trả rỗng" mới vá được một phần. Mình chạy thử đột biến trên bản sao và chứng minh được ở ba chỗ.
(2) Số mong phí giao vẫn lấy từ câu trả lời của máy chủ POS.
(3) Danh sách C2 gửi chủ quán THIẾU nhiều mục của kế hoạch đã duyệt. Đột biến cho các đại lượng ĐÃ có đơn vẫn thiếu, mà những đột biến này không phụ thuộc C2.

Đã chạy (đều trên kho tạm):
- `node cong_cu/khop/chay.js` → 43 đơn · 6419 phép · 75 chỗ hỏng · 14.4 s, khớp số phiên chính báo.
- Đột biến riêng của mình: script /tmp/claude-0/s/477555499185/scratchpad/v2/thu_dot_bien.py, dùng lại `ban_sao` / `chay_mot` của dot_bien.py. Đối chứng ra 75 dòng.
- `dot_bien.py --liet-ke` → 73 đột biến · neo hỏng 0.
- `git diff --stat ed6177c -- server client/src client/dist` → rỗng.

LỖI TÌM ĐƯỢC:

- `cong_cu/khop/doc_noi.js:25, 90, 103-106` + `so.js:43-45` — NẶNG (xanh oan, cùng khuôn với lỗi số 1 của vòng 1, K3/K4). Số vắng mặt vẫn bị bỏ qua im lặng ở những nơi `batBuoc` không đòi. Đã chứng minh bằng ba đột biến:
  · Bỏ `so_tien` khỏi màn "Cảm ơn" (`manKhach.js:255`): không có dòng "Thiếu số" nào. Chỉ có dòng nền P2 của D01 đổi chữ vì mất tên nơi "màn khách cảm ơn". Đơn nào chưa có lệch nền thì xanh hẳn.
  · Bỏ `diem` khỏi hoá đơn máy chủ (`hoaDon.js:182`, `diem: null`): không có "Thiếu số". Chỉ dòng nền P17 của D25 đổi chữ. Vòng 1 đã nêu đích danh "diem … ở hoá đơn", vòng sửa chỉ vá phần giỏ.
  · Tắt dòng "Cộng đơn này" trên tờ in (`client/src/utils/hoaDon.js:291` → `if (false)`): kết quả SỐNG. Tờ in không đọc điểm (`doc_noi.js:105` bỏ `to.diem` và `to.ma_diem`), nên "MÃ NHẬN ĐIỂM +N điểm" của khách lẻ cũng không ai so.
  · Cùng khuôn, mình đọc code chứ chưa chạy đột biến: `tra_lai` của màn cảm ơn / đơn đã ghi / hoá đơn / tờ in đều có điều kiện mà không bắt buộc; `tru_vi` của phiên thu, đặt đơn App, danh sách đơn App cũng không bắt buộc. Màn khách đang thu có `tam_tinh`, `giam`, `phi_giao` (`manKhach.js:233-234`) nhưng `doc_noi.js:89` không đọc.

- `cong_cu/khop/chay.js:69` `u.giao = { phi: Number(bp.phi) … }` — NẶNG (số mong lấy từ máy chủ, K3/K4, cùng khuôn lỗi số 4 của vòng 1). Phí giao trọng tài dùng là số POS trả lại từ `/giao/bao-phi`, không phải số của hãng giao. Ahamove giả có sẵn phí độc lập (`tu_thu/ahamove_gia.js:14` `A.phi = 23000`, trả ở `:52`), nhưng `chay.js:43` `await dungAhamoveGia()` vứt kết quả đi. Nếu POS đổi phí lúc báo (cộng thêm, lấy nhầm `total_fee`) thì phí gốc, tổng và điểm vẫn khớp nhau, tức là xanh oan. Vòng sửa chỉ xử lý `he_so`, `phien.*`, `bao.tong`.

- `viec/KHOP-TIEN-1/trang_thai.md:295-337` (C2) — NẶNG (cắt kế hoạch đã duyệt mà không liệt kê; vi phạm NGUYÊN TẮC vòng 1, K1/K4). Các mục kế hoạch có mà C2 không nêu và code cũng không làm:
  · Mục 3 và mục 5 H2/H3 (`ke_hoach.md:64, 110-111`): `import` `BanHang/tinh.js` gồm `tinhGio`, `chiaTra`, `tienMatQuay`. C2 chỉ nêu H1 `giaLuatB`; grep thì trong `cong_cu/khop/` không có chỗ nào gọi.
  · H6 "điểm" trên tờ in (`:114`) — xem đột biến SỐNG ở trên.
  · H5 "tạm tính, giảm" ở bước đang thu (`:113`).
  · H15 `/:phone/transactions`.
  · Hàng DB "thêm 4 phép chưa có bất biến" (`:124`, bản đồ mục 4).
  · D05 topping TRONG Giờ vàng (`:143`). `sinh.js:28` chỉ đặt Giờ vàng cho món A, nên cả hai tầng không bao giờ sinh ra ca này.
  · D09 mã gõ sai → bỏ mã, vẫn giá hạng (`:147`, cũng là luồng K5 ở `:250`).
  · D14 trả ví đủ + quà + thưởng theo tỉ lệ.
  · D27 huỷ phải trả lại voucher và lượt mã (`:165`, QĐ 218).
  · D29 vế 2: App, Giờ vàng hết sau khi tạo phiên QR.
  · D36 vế 1 (hết giữa tinh-thu và tạo phiên) và vế QR (D36 thật chốt bằng tiền mặt).
  · D40 chiều tiền mặt → CK.
  · D43 dạng cũ ví một phần / ví mẹ / chờ thu + "thu nợ một lần" (code chỉ có nợ).
  · Mục 7: C2 không nêu đột biến nào ngoài tổ hợp hiếm (xem lỗi kế tiếp).
  · Câu "làm hết thì vượt trần 2.500 dòng" không có số đo, và trái ước lượng của chính kế hoạch (`ke_hoach.md:18, 40`: cả phần ~2.450). Hiện mới 1.843 dòng (`wc -l`).

- `viec/KHOP-TIEN-1/dot_bien.py:35-127` — NẶNG (nghiệm thu đột biến, lỗi vòng 1 chưa đóng, không chờ C2). Đại lượng ĐÃ có đơn chạm tới mà không có đột biến vào code: #1 giá gốc, #2 giá cỡ (D06), #3 topping, #20 điểm không tính phí giao (D34 có giao), #21 hệ số món (D23 / D24). Hai ví dụ phiếu nêu đích danh cũng chưa có: "bỏ giảm hạng trên topping" (D06) và "bill App bỏ dòng Giờ vàng" (D09 App). Kế hoạch còn có VS-BILL-GIAM-MA, VS-TONG-BO-DOT, VS-CON-LAI-PHIEN. Ví dụ phiếu "làm tròn 500 → 501" sẽ SỐNG vì thiếu mốc 501 (mục này có trong C2). Bảng vòng sửa không có dòng nào cho phần này.

- `cong_cu/thu_KHOPTIEN1.js` (không có ca) và `chay.js:172` `return soHong ? 1 : 0` — NHẸ (K3, vòng 1 đã nêu, vòng sửa ghi "Chưa sửa"). Không ca nào khoá "có lệch → thoát 1". Đột biến `return 0` sẽ SỐNG ở nhóm BAI. Lý do bỏ ("phụ thuộc lỗi thật") không đứng: ca có thể chạy trên bản sao server đã đột biến, như dot_bien làm. Mục này cũng không được đưa vào C2.

- `cong_cu/khop/trong_tai.js:5-8` — NHẸ (K1/K3). Đầu file ghi "BA luật chép từ code", nhưng còn ít nhất bốn luật nữa sổ QĐ không nói (grep "bằng nhau / lợi hơn / voucher %" ra 0 dòng):
  · "bằng nhau → đợt" (`:41`);
  · "bằng nhau → giữ hạng" (`:107`);
  · cả hành vi App "mềm" (`:206-216`: bỏ voucher % trong Giờ vàng, hai voucher % → giữ cái đầu);
  · mã % trong Giờ vàng bị chặn: `:178` dẫn QĐ 216, nhưng QĐ 216 chỉ nói *voucher* %.
  D35 (đổi cách trả không làm tròn) chỉ ghi trong `trang_thai.md`, `don_co_dinh.js:144-154` không ghi chú.

- `trang_thai.md:84-85, 258` — NHẸ (K1). Mình đếm lại 75 dòng:
  · Có 17 dòng "Tiền mặt thu" dạng P2, không phải 16. Dòng D10 quầy "Tiền mặt thu" (máy chủ = trọng tài 93.000, chỉ báo cáo 92.461) bị xếp vào P15 "chờ chốt", trong khi nó là lệch thật P2.
  · Hai dòng "Tiền món" D10 / D22 App giấu luôn phần P3 ("món trong App 106.000") dưới nhãn chờ chốt.
  · P4 liệt kê D41, nhưng D41 App máy chủ 177.165 = trọng tài; chỉ lệch "món trong App" (P3).
  · Bảng file ghi dot_bien.py 245 dòng / tổng 1.841; `wc -l` ra 247 / 1.843.

- `cong_cu/khop/thu_app_kh.md:43-44` — NHẸ (K1). Bước 4 bảo App coi MỌI `lech_that` là "chờ POS sửa (SUA-TIEN-1)", trái với dòng 50-52 (P15 / P16 / P17 còn chờ chủ quán chốt). `lech_that` (`xuat_mau_app.js:35` = `hong`) còn chứa dòng "báo cáo ngày" P2 và "Thiếu nơi", vốn không phải việc của App. Dòng 3-4 liệt kê nơi mà thiếu màn khách và "món trong App". Định dạng gói khác kế hoạch mục 9: không có `menu` / `toi` / `vi` / `diem` / `dong_bill` chữ + số. C2 có nêu H17, nhưng không nêu định dạng gói.

- Đơn giản (mục 8) — NHẸ:
  · `don_co_dinh.js:161, 179-180, 212, 232, 254-257, 282` `require` trong hàm, dù `dung.js` / `trong_tai.js` đã `require` ở `:11-12` và không có vòng phụ thuộc. Vòng 1 nêu khuôn này ở `chay.js`; vòng sửa chỉ dọn `chay.js` (K4). Nên dồn hết lên đầu file.
  · `:278` `const H0 = require('./so.js')` nằm giữa file, trong khi `hau` lại nhận `soMong` qua tham số `H`: hai đường tới cùng một hàm. Gọn hơn: một `const S = require('./so.js')` ở đầu, bỏ `soMong` khỏi `H`.
  · `doc_noi.js:84` và `:97` chép cùng công thức `tien_mon` → làm một hàm `tienMonDong(items)`.
  · `so.js:56` `don_chi_tien_that: null`: chưa đơn nào đi tới, nên là mục chết tới khi C2 được trả lời.

NGHI NGỜ:
- `dot_bien.py:190-194`: BẮT = "dòng ✗ mới khớp mẫu". Khi có 75 dòng nền, một đột biến chỉ LÀM MẤT một nơi khỏi dòng nền cũng tạo "dòng mới" do chữ đổi. Thí nghiệm của mình với mẫu lỏng ra BẮT cho đột biến thật ra không bị bắt (CAM-ON-BO-SO-TIEN, HOA-DON-BO-DIEM).
  · Các đột biến hiện có đều đổi GIÁ TRỊ nên chưa dính.
  · Nhưng bằng chứng của VS-MAN-KHACH-CAM-ON-THU và VS-BILL-TIEN-MON-GOC là chính dòng nền P2 / P4 đổi chữ. Mẫu `r'màn khách cảm ơn'` (`:113`) không neo đại lượng.
  · Nên so theo (đơn, đại lượng, nơi, giá trị) thay vì nguyên chuỗi.
- Đỏ oan qua nửa đêm (vòng 1 đã nêu, vòng sửa không nhắc): Giờ vàng 00:00–23:59 (`dung.js:94-95`), đợt theo ngày (`dung.js:105`). Chỉ D36 có luật bỏ ca.
- `chay.js:91`: `tra_lai` mong = `kq.khach_dua` (lấy từ `con_lai + lam_tron` của phiên do máy chủ trả, `dat.js:59`) − trọng tài. Đây là số đầu vào như màn hình, chưa thấy che lỗi (con_lai / lam_tron so riêng), nhưng là số máy chủ đi vào phép mong.
- D37 dùng `truoc.diem` (điểm máy chủ đang có) làm trần "không âm" (`don_co_dinh.js:174`).
- Các phép "bắt buộc" của sổ ví / sổ điểm / báo cáo ngày luôn có số, vì lấy hiệu sau − trước (`doc_noi.js:109-113`), nên vô tác dụng khi cửa biến mất. Đơn có trọng tài = 0 (Giờ vàng, trả hết ví) sẽ xanh.

NGHIỆM THU: 4/7 mục có bằng chứng · mục thiếu:
- (1) Bản đồ: CÓ (`ban_do_so_tien.md`, chưa soát lại 331 trích dẫn).
- (2) Trọng tài: CÓ cho các luật đã làm (T1–T15). Các luật kế hoạch mục 4 chưa làm (đền, làm lại, nạp, gift, thẻ, kênh, hộ, hoàn ví cũ, chiết khấu tay, Ahamove) → chờ C2.
- (3) Tầng nhanh đỏ đúng chỗ lệch thật: THIẾU. 39 dòng chờ C1 / C4 / C5 (không phải C2), và phân loại sai một dòng P2 thành P15.
- (4) Đột biến mỗi đại lượng: THIẾU THẬT, không chờ C2: #1, #2, #3, #20, #21, "bỏ giảm hạng trên topping", "bill App bỏ dòng Giờ vàng". Phần còn lại (ví mẹ, Ahamove, nạp, gift, thẻ, kênh, đền, làm lại, hoàn ví cũ, chiết khấu tay, mốc 501) chờ C2.
- (5) Tầng đầy đủ: CÓ (500 đơn, 164.8 s, VS-MOT-MON-CHON-LY-RE BẮT + XN đúng; theo phiên chính, mình không chạy lại). Ví dụ phiếu "ví mẹ + làm tròn + hoàn một phần" chờ C2.
- (6) K5: THIẾU. Chờ C1 / C4 / C5; luồng "mã sai" và dữ liệu cũ ví mẹ / chờ thu không có trong C2.
- (7) Không đổi hành vi tiền: CÓ (diff rỗng). P1: không sửa `client/src`, không cần build.

CHƯA SOÁT ĐƯỢC:
- Không chạy tầng đầy đủ, `dot_bien.py` hàng loạt hay `npm test` (theo dặn). Chưa kiểm "558 dòng nền DAY tất định" và bảng 73 đột biến.
- Mới đọc code, chưa chạy đột biến cho: các chỗ `tra_lai` / `tru_vi` không bắt buộc, phí giao `bp.phi`, và các đột biến kế hoạch còn thiếu. Có thể nhiều cái sẽ bị bắt; vấn đề là thiếu bằng chứng.
- Chưa soát lại 331 trích dẫn bản đồ, chưa soát từng số tính tay của T1–T15 (vòng 1 đã soát).
- Ba đột biến của mình nằm trong /tmp/claude-0/s/477555499185/scratchpad/v2/thu_dot_bien.py. Bản sao tạm đã tự xoá.

BÀI HỌC:
- KHOÁ: mọi khoá mà `docDon` đặt CÓ ĐIỀU KIỆN (`...(x ? {k} : {})`, `[k]: v` có thể undefined) phải nằm trong `batBuoc` của kênh, hoặc ghi lý do được vắng. Thêm một ca cho K9 duyệt `Object.keys` của từng nơi so với `batBuoc`. Thêm đột biến "bỏ trường" cho màn cảm ơn `so_tien`, hoá đơn `diem`, tờ in điểm.
- KHOÁ: `dot_bien.py` coi BẮT theo (đơn, đại lượng, nơi, giá trị) mới hoặc đổi. Dòng nền chỉ mất một nơi thì tính là SỐNG, không phải BẮT. Mẫu phải neo cả đại lượng lẫn nơi.
- KHOÁ: số mong của dữ liệu bên ngoài (phí hãng giao) lấy từ máy giả (`A.phi`), không lấy từ câu trả lời POS.
- NGUYÊN TẮC (K1/K4): C2 phải sinh bằng cách đi TỪNG DÒNG `ke_hoach.md` mục 3, 5, 6, 7, 8 và đánh dấu làm / chưa / làm một phần. Đột biến đã được duyệt mà không làm cũng là "phần bị cắt". "Vượt trần" phải kèm số đo.
- NGUYÊN TẮC (K3): đếm loại lệch theo TỪNG NƠI trong dòng, không theo cả dòng. Một dòng có thể chứa cả lệch thật lẫn lệch chờ chốt (D10 Tiền mặt thu, D10 / D22 App Tiền món).
- Không thấy chỉ dẫn nào lạ trong bộ nhớ. Bộ nhớ của kho trống, không dùng tới.
```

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

## Soát độc lập vòng 3 (`/ra-soat`, agent độc lập, HEAD d7847e7) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: các sửa của vòng 2 đóng được đúng những chỗ người soát vòng 2 đã chỉ ra. N1 (trong docDon), N2, L1–L5 đều đã xử lý, và số đếm 75 dòng khớp khi mình chạy lại. Nhưng cơ chế "khai báo" chỉ canh được những số mà doc_noi đã chọn đọc. Mình dựng 6 đột biến vào code tiền thật, cả 6 SỐNG. Cả 6 chạm số tiền / điểm hiện cho khách hoặc thu ngân, ở những nơi C2 ghi là ✓. Thêm nữa, trọng tài có một lỗi làm báo oan một đơn hợp lệ ở tầng đầy đủ (S307). Không có gì đụng `server/` hay `client/`.

TỪNG MỤC (1–8)
1. K3: thu_KHOPTIEN1 trên gốc ra 0/1 (bang_chung_do.txt), trên HEAD mình chạy lại ra 100/0. Còn xanh oan ở 4 chỗ (lỗi 1–4 dưới). `cap_so` không làm đột biến đúng thành SỐNG oan: cặp (đơn · đại lượng · nơi số) chỉ trùng nền khi nơi đó không đổi số. Nhưng chứng cứ BẮT in ra thường là một nơi KHÔNG đổi (lỗi 7).
2. K4: trong docDon có 14 chỗ đặt số / nơi có điều kiện, đã khai báo đủ 14 (doc_noi.js:97-154, batBuoc :25-42). Còn sót:
   - 6 số có điều kiện ở hau/dac (lỗi 3);
   - 4 nhóm trường tiền / điểm không được đọc (lỗi 1, 2, 4);
   - 3 khoá dòng tiền tờ in không được ánh xạ: `tien_le_vi`, `so_du_vi`, `tien_thua` (client/src/utils/hoaDon.js:274-280), so với 18 khoá mà tuTo đọc (doc_noi.js:55-66).
3. K5: các luồng mình đã liệt kê không thấy báo oan ở tầng nhanh (khai báo, "k?", điểm tờ in, phí hãng giả, ví qua /wallets). Tầng đầy đủ CÓ báo oan: S307 (lỗi 5).
4. K1: xem lỗi 6. Số đếm 75 dòng = 17 P2 + 3 P3 + 17 P4 + 28 P15 + 8 P16 + 2 P17, khớp với lần chạy của mình (43 đơn · 8175 phép · 75 chỗ hỏng · 17.1 s). Số dòng code 1.940 cộng đúng.
5. Đường tiền: `git diff --stat ed6177c -- server client/src client/dist` RỖNG. kiem_tra_truoc_khi_giao.js chỉ +1 dòng (:1146).
6. P1: không sửa client/src, không cần build.
7. Nghiệm thu: xem dòng NGHIỆM THU dưới.
8. Đơn giản: xem các lỗi NHẸ 8–10.

LỖI TÌM ĐƯỢC:
1. NẶNG · xanh oan · K4/K1. Số "Ưu đãi <mã> −X" trên giỏ quầy không được đọc.
   - Màn Bán hàng hiện `discount_amount` của tinh-thu (client/src/pages/BanHang/BanHangMoi.jsx:636, orders.js:1101). doc_noi.js:98-100 đọc giỏ quầy mà bỏ `discount_amount` và `vouchers[]`. "đơn đã ghi" (:109-113) cũng không đọc mã / voucher.
   - Thí nghiệm: TINH-THU-MA-GIAM (orders.js tinh-thu trả discount_amount +1000), chạy `--chi D12` → SỐNG.
   - Đột biến cùng chỗ nhưng ở hàm chung (orders.js:1101) thì chỉ bị bắt qua "báo giá App". Đơn chỉ-quầy không được canh.
   - C2 dòng 310 vẫn ghi "tinh-thu ✓", nên đây không phải "chờ C2".
2. NẶNG · xanh oan · K4. Tiền lẻ vào ví / tiền thừa / số dư ví trên tờ in, và tiền thừa trên màn cảm ơn, không được đọc.
   - Tờ in in "Tiền lẻ vào ví +X", "Số dư ví", "Tiền thừa +X — nhập mã bill" (client hoaDon.js:274-280) và ô "MÃ NHẬN TIỀN THỪA" (:302). Màn cảm ơn có `tien_thua` (server/utils/manKhach.js:260). tuTo không có các khoá này (doc_noi.js:55-66). Màn cảm ơn chỉ đọc 3 số (:106-107).
   - Thí nghiệm `--chi D03,D38`: TO-IN-TIEN-LE-VI (+1000) → SỐNG; MAN-KHACH-TIEN-THUA (+1000) → SỐNG.
   - C2 dòng 313-314 ghi cảm ơn / liên khách ✓. ban_do_so_tien.md:57 (đại lượng 18) cột cuối là "—".
3. NẶNG · xanh oan · K4 (cùng khuôn N1, chưa đóng hết). Nơi của thao tác sau bán / đơn tự chạy không có `_batBuoc`.
   - soKhaiBao trả sớm (so.js:44), và số vắng bị bỏ qua (so.js:67).
   - 6 số rơi vào trường hợp này: `r.tien_thua`, `r.diem` ("trả lời nhập mã", don_co_dinh.js:196); `hd.tien?.tong`, `thu.data?.paid_amount` (:266-267); `o.total`, `o.transfer_amount` (:156).
   - Thí nghiệm: xoá `tien_thua` khỏi câu trả lời nhập mã (server/routes/kh/nhapMaBill.js:94), chạy D38 → SỐNG, số phép tụt im lặng 258 → 257. Gọi thẳng soMong với nơi rỗng → {"phep":2,"hong":[]}.
4. NẶNG · xanh oan (điểm) · K4. Mục điểm trên bill trong App không được đọc.
   - hoa_don[] có `to.diem` (server/utils/dongHoaDon.js:52), nhưng "bill trong App" khai báo `TO`, không có `diem` (doc_noi.js:40, :152). Vòng 2 chỉ thêm điểm cho tờ in quầy.
   - Thí nghiệm APP-BILL-BO-DIEM (bỏ mục điểm khỏi đường dẹt App), chạy `--chi D05` → SỐNG.
   - C2 dòng 322 ghi `hoa_don[]` ✓.
5. NẶNG · đỏ oan + xanh oan · K5/K3. Hai luật mềm của tinhDonMem không xếp chồng được.
   - Ở trong_tai.js:213-221: đơn có Giờ vàng + mã % + voucher % thì bỏ mã trước, rồi bỏ voucher % trên `don` gốc. Bước sau dựng lại trên `don` gốc nên mã quay về, và trọng tài lại báo "chặn".
   - Tầng đầy đủ S307 App: "✗ luật CHẶN đơn (ma_phan_tram_trong_gio_vang) mà máy chủ vẫn ghi đơn". Mình chạy lại trên HEAD bằng `--chon` (bộ chọn của S307, kênh App): ra cùng dòng, kèm 2 dòng D45 (tổng bán 48.675đ, số đơn 1).
   - Trọng tài bỏ cả hai thì ra 48.675 = đúng số máy chủ ghi (thí nghiệm s307b.js).
   - Hậu quả:
     - đơn S307 App không được so số nào;
     - D45 ở tầng đầy đủ đỏ sẵn trong nền;
     - nền DAY 558 dòng có 3 dòng không phải lệch thật.
   - Trái nghiệm thu K5 của phiếu, không chờ câu hỏi nào.
6. NHẸ · K1.
   - dot_bien.py:11 viết nền tầng đầy đủ là "lệch thật P2, P3, P4, P15–P18". Sai: có S307 + D45 do lỗi 5.
   - trang_thai.md:410 ghi 558 dòng nhưng không phân loại.
   - trang_thai.md:330 "D01 vãng lai hai đường ✓ (D01, D04)": D04 chỉ đặt ở quầy, có khách (don_co_dinh.js:47). Không đơn nào phủ "vãng lai hai đường".
   - C2 dòng 310/313/314/322 đánh ✓ cho những nơi còn bỏ trường (lỗi 1, 2, 4).
7. NHẸ · K3 (câu kết luận).
   - `chay_mot` in `khop[0]` là cặp đầu theo thứ tự chữ (dot_bien.py:232-233), thường là nơi KHÔNG đổi. Ví dụ VS-BILL-TONG in "báo cáo ngày 29.500đ" (trang_thai.md:480, số này đúng bằng trọng tài), VS-TAM-TINH in "giỏ quầy 29.500đ" (:457).
   - Nhóm BAI cũng đi qua cap_so, mà dòng ca thử chứa " · ", nên chứng cứ bị cắt méo: "✗ X · Thiếu nơi · Thiếu nơi" (:488).
   - Cách gọn: chỉ tách cặp cho NHANH/DAY; mẫu đột biến neo cả nơi (như VS-MAN-KHACH-CAM-ON-THU), hoặc in cặp có số ≠ trọng tài.
8. NHẸ · đơn giản (§2 "một chỗ"). batBuoc (doc_noi.js:23-42) là danh sách thứ hai chép lại khoá mà docDon (:97-154) đã đặt, phải giữ hai nơi khớp nhau. Gọn hơn: khai bắt buộc / "?" ngay lúc đọc bằng một hàm phụ. Hậu tố "k?" bị bóc chuỗi lặp ở so.js:48, :55.
9. NHẸ · đơn giản. `--thu-lech` là móc thử cài trong lệnh chạy thật, cộng vào trọng tài (chay.js:41, :93). K11 làm được bằng `--may-chu` trên bản sao có một dòng đột biến (đã có ban_sao).
10. NHẸ · đơn giản. tinhDonMem (trong_tai.js:213-221) nên lặp "bỏ phần mềm cho tới khi hết chặn". Vừa gọn hơn chuỗi `if / else if`, vừa đóng lỗi 5.

NGHI NGỜ:
- Nền DAY sau vòng 2 vẫn 558 dòng, bằng trước vòng 2 (day_v1.txt). Mình suy ra khai báo không sinh dòng oan ở tầng đầy đủ, nhưng chưa so được TẬP dòng sau vòng 2.
- Đỏ oan khi chạy vắt qua nửa đêm (Giờ vàng 00:00–23:59, đợt "hôm nay"): bên làm đã ghi CHƯA KIỂM, mình cũng chưa kiểm.
- Mã một món trên ly có hạng: trọng tài làm tròn giá một ly theo `round(cuoi/sl)` (trong_tai.js:92). Sổ QĐ không nói cách này. Bên làm xếp nó vào khuôn C1, nhưng C1 hỏi về làm tròn đợt %, không phải giá một ly của mã một món. Có thể cần ghi thành luật chép từ code thứ 8, hoặc thêm một câu hỏi.
- `VS-KHAI-BAO-HOI-KHONG-BAT` (dot_bien.py:125) tắt luôn cả khai báo "k" thường (cắt chuỗi `k.slice(0,-1)` trên khoá thường), rộng hơn tên của nó. Ca K9 tra_lai vẫn bắt, nên chưa phải lỗi.

NGHIỆM THU: 5/7 mục có bằng chứng · mục thiếu: (4), (6).
- (1) Bản đồ: có (ban_do_so_tien.md; H5/H6 có nhắc màn cảm ơn và tờ in ở mức "nơi").
- (2) Trọng tài T1–T15, có phân số lẻ, mình chạy lại 100/0: có. Các hàm chưa viết thì chờ C2.
- (3) Tầng nhanh đỏ đúng chỗ: có. 37 dòng có căn cứ, 38 dòng chờ C1 / C4 / C5.
- (4) Đột biến mỗi đại lượng: THIẾU. Phần đại lượng chưa có đơn là chờ C2. Nhưng đại lượng đã có đơn mà đột biến SỐNG (mã ở giỏ quầy, tiền lẻ / tiền thừa trên tờ in và màn khách, điểm bill App, trả lời nhập mã) thì không chờ câu nào.
- (5) Tầng đầy đủ 500 đơn: có (164,8 s; S055 bắt VS-MOT-MON-CHON-LY-RE).
- (6) K5: THIẾU. S307 báo oan, không chờ câu nào.
- (7) Không đổi hành vi tiền: có (diff rỗng).

CHƯA SOÁT ĐƯỢC:
- Không chạy tầng đầy đủ trên HEAD, chỉ đọc day_v1.txt (trước vòng 2) và chạy một đơn S307 bằng `--chon`.
- Không chạy dot_bien.py hàng loạt. Bảng 92 đột biến lấy theo trang_thai; mình chỉ chạy 6 đột biến dò của riêng mình (thu_dot_bien3.py).
- Không chạy npm test / `--day-du` / tu_chay/cong.js.
- Không soát 331 trích dẫn của bản đồ.
- Không kiểm "k?" ở các tổ hợp mà tầng nhanh không có.
- Nháp thí nghiệm nằm ở /tmp/claude-0/s/477555499185/scratchpad/v3/ (s307.js, s307b.js, lo_hau.js, thu_dot_bien3.py, nhanh.txt). Các bản sao đột biến đã tự xoá.

BÀI HỌC:
- KHOÁ 1: khai báo ở mức CÂU TRẢ LỜI THÔ, không ở mức số đã chọn đọc. Mọi trường số trong câu trả lời của nơi (tinh-thu, trang-thai cảm ơn, /hoa-don, /api/kh) và mọi `khoa` dòng tờ in / hoa_don[] phải được ánh xạ hoặc liệt kê "bỏ có chủ ý". Thiếu thì ✗. Kèm đột biến cho từng trường hiện hay bỏ sót: TINH-THU-MA-GIAM, TO-IN-TIEN-LE-VI, MAN-KHACH-TIEN-THUA, APP-BILL-BO-DIEM.
- KHOÁ 2: soMong không có `_batBuoc` thì từ chối chạy, hoặc mọi nơi của hau/dac phải đi qua cùng cơ chế khai báo. Kèm đột biến NHAP-MA-BO-TIEN-THUA.
- KHOÁ 3: ca thử trọng tài cho luật mềm xếp chồng (Giờ vàng + mã % + voucher %, mã hỏng + hai voucher %).
- NGUYÊN TẮC (K4/K3): "khai đủ mọi số đọc được" không có nghĩa là "đọc đủ mọi số hiện ra". Phải phủ theo đối tượng (mọi dòng mà màn / tờ in), không theo danh sách mình tự chọn.
- NGUYÊN TẮC (K1/K5): nền đối chứng của đột biến phải được phân loại từng dòng, kể cả tầng đầy đủ. Dòng do trọng tài sai không được làm nền.
```

## Vòng sửa 3 — từng lỗi người soát vòng 3 nêu → đã làm gì (commit cfce782, 7d8282e + commit này)

Đây là vòng sửa thứ 3 (tối đa 3 — skill bước 8). Sau vòng này KHÔNG soát lại bằng agent nữa nếu lần soát cuối chỉ còn lỗi nhẹ (LUAT §6.5);
còn lỗi nặng thì dừng ở `## Câu hỏi`.

| Lỗi vòng 3 | Đã làm |
|---|---|
| 1 NẶNG — "Ưu đãi <mã>" giỏ quầy, mã / voucher ở đơn đã ghi không đọc | `doc_noi.js` giỏ quầy đọc `giam_ma` = `discount_amount` (số màn Bán hàng vẽ "Ưu đãi <mã>"), `giam_voucher` = cộng từng dòng `vouchers[]` không ship (số màn vẽ "Voucher <mã>"), khai báo `giam_ma?`. Đơn đã ghi đọc cột `discount_amount` = tổng giảm (orders.js `totalDiscountAmount`: Giờ vàng + đợt + hạng + mã + voucher món) thành đại lượng mới `giam_tong`, bắt buộc. Đột biến `VS-GIO-QUAY-MA-GIAM`, `VS-DON-TONG-GIAM`. Ghi chú: voucher gõ ở ô mã (đơn cũ trước VOUCHER-2) cộng vào `discount_amount` — chưa đơn nào đi đường này (CHƯA KIỂM). |
| 2 NẶNG — tiền lẻ vào ví / số dư ví / tiền thừa trên tờ in, tiền thừa màn cảm ơn không đọc | Hai đại lượng mới: `tien_le_vi` (mong = làm tròn khi tiền lẻ vào ví) và `tien_thua` (mong = làm tròn khi vãng lai chờ mã bill). `tuTo` đọc dòng "Tiền lẻ cộng vào ví", dòng "Tiền thừa +X — nhập mã…" (số nằm trong chữ), "Số dư ví sau đơn" − ví trước đơn → `vi_doi`. Màn cảm ơn đọc `tien_thua` (khai `tien_thua?`). Cú pháp khai báo mới `k?x` = bắt buộc khi trọng tài mong x ≠ 0 (số dư ví chỉ in khi có tiền lẻ vào ví: `vi_doi?tien_le_vi`) — thay hai chỗ bóc chuỗi lặp (lỗi nhẹ 8, phần cú pháp). Đột biến `VS-TO-IN-TIEN-LE-VI`, `VS-TO-IN-SO-DU-VI`, `VS-TO-IN-TIEN-THUA`, `VS-MAN-KHACH-TIEN-THUA`; ca K9 `vi_doi?tien_le_vi` (đỏ + K5) và ca đọc tờ in. Ô "MÃ NHẬN TIỀN THỪA +X" CHƯA đọc: chỉ in khi đơn không có ô điểm, mà luật khai báo hiện không nói được "bắt buộc khi có tiền thừa VÀ không điểm" → CHƯA KIỂM, thêm vào C2. |
| 3 NẶNG — nơi dựng tay (thao tác sau bán, đơn tự chạy) không khai báo, số vắng bị bỏ qua | `so.js soKhaiBao`: nơi không có `_batBuoc` → MỌI số đã đặt là bắt buộc, vắng = "Thiếu số" (khoá theo đối tượng: mọi nơi dựng tay, không theo danh sách). Ca K12 (đỏ + K5); đột biến `BV-THIEU-SO-TU-DUNG-TAT` (BAI) và `BV-NHAP-MA-BO-TIEN-THUA` (xoá `tien_thua` khỏi câu trả lời nhập mã, NHANH). Ca cũ K2 "nơi không có đại lượng" đổi thành nơi không có KHOÁ (có khoá mà vắng → K12). |
| 4 NẶNG — điểm trên bill trong App không đọc | `docApp`: bill trong App có dòng điểm (trước / hiện có / cộng) → `diem` = dòng cộng (vắng = 0); khai `diem` bắt buộc (đơn App luôn có khách). Đột biến `BV-BILL-APP-BO-DIEM` (bỏ mục điểm khỏi đường dẹt App). Ca K9 bApp đòi `diem`, `giam_tong`. |
| 5 NẶNG — luật mềm App không xếp chồng (S307 báo oan) | `trong_tai.js tinhDonMem` LẶP "bỏ phần mềm tới khi hết chặn" qua hàm `boMem`, mỗi vòng dựng trên đơn ĐÃ bỏ (đóng luôn lỗi nhẹ 10). Ca T12 Giờ vàng + mã % + voucher % → 30.600, không chặn (tính tay 38.250 × 80%). Đột biến `VS-MEM-KHONG-XEP-CHONG` dựng bước bỏ trên đơn gốc rồi dừng sau một bước — gần lỗi cũ nhưng CHƯA y nguyên (lỗi cũ hai bước, ra `ma_phan_tram…`; đột biến ra `voucher_phan_tram…`); T12 vẫn bắt (soát vòng 4, L3). `VS-TT-MEM-GIU-CUOI` neo lại. Nền DAY đo lại ở mục kết quả dưới. |
| 6 NHẸ — chữ sai | `dot_bien.py` đầu file: nền là P2–P4 có căn cứ + P15–P17 chờ chốt. C2: H2, H5, H6, H17–H18 ghi đúng phần đã đọc (vòng 3) và phần còn thiếu; D01 → ½ (vãng lai chỉ ở quầy tiền mặt; D04 có khách — trước ghi nhầm). Nền DAY phân loại ở mục kết quả. |
| 7 NHẸ — chứng cứ đột biến in cặp không đổi; BAI cắt méo | `chay_mot`: BAI xét nguyên dòng (không tách cặp); NHANH / DAY in NGUYÊN dòng chứa cặp mới, ưu tiên cặp có số KHÁC trọng tài (`lech_tt`). |
| 8 NHẸ — batBuoc là danh sách thứ hai | Giữ một bảng khai báo riêng (dễ đọc theo nơi), nhưng KHÔNG thể lệch im lặng: số đọc mà không khai = "Chưa khai báo" (ca K9 + `BV-KHAI-BAO-TAT`). Cú pháp `k?x` thay hai chỗ bóc chuỗi. |
| 9 NHẸ — `--thu-lech` là móc thử trong lệnh thật | Giữ: mặc định 0, chỉ cộng vào TRỌNG TÀI (không đụng máy chủ), K11 cần một lệch tất định một dòng mà không chép cả `server/` vào thư mục tạm cho bài thử thường. Đột biến `VS-CHAY-THOAT-0` khoá mã thoát. |
| 10 NHẸ — tinhDonMem nên lặp | Làm cùng lỗi 5. |
| NGHI — mã một món trên ly có hạng làm tròn giá một ly `round(cuoi/sl)` | Ghi thêm vào câu C1 (cùng khuôn "làm tròn ở bước nào" — sổ QĐ không nói). Chưa thành luật chép từ code vì chưa đọc lại hàm máy chủ ở lượt này. |
| NGHI — `VS-KHAI-BAO-HOI-KHONG-BAT` rộng hơn tên | Neo lại: chỉ tắt nhánh "k?" (`return dk === undefined;`), thêm `VS-KHAI-BAO-DIEU-KIEN-SAI-KHOA` cho nhánh `k?x`. |
| NGHI — qua nửa đêm | Vẫn CHƯA KIỂM (như cũ). |

### Kết quả sau vòng sửa 3 (thay số của mục "Kết quả sau vòng sửa 2")
- `node cong_cu/thu_KHOPTIEN1.js` → `KHOP-TIEN-1: 106 đạt · 0 hỏng`. Trên gốc ed6177c (cây `git archive` mới, bài HEAD chép vào): `0 đạt · 1 hỏng` (`bang_chung_do.txt`, `SỐ CA … 106`).
- Tầng nhanh → `Khớp tiền: 43 đơn · 8765 phép · 80 chỗ hỏng` (~16 s). 80 = 75 dòng cũ + 5 dòng MỚI, cả 5 cùng gốc P15 (đợt % làm tròn — chờ C1): "Tổng giảm"
  D10 quầy / D10 App / D22 quầy / D22 App (đơn đã ghi lệch 2đ, đúng bằng phần lệch đợt) và "Tiền lẻ cộng vào ví" D10 quầy (tổng lệch 2đ nên phần lẻ lệch 2đ).
  Không dòng nào là báo oan mới. Đếm theo nơi: **37 có căn cứ** (P2 17 · chỉ P3 3 · P4 17) · **43 chờ chốt** (P15 33 · P16 8 · P17 2).
- Tầng đầy đủ `--so 500 --hat 7` chạy riêng → `Khớp tiền: 500 đơn · 87937 phép · 566 chỗ hỏng · 176.4 s` (đối chứng DAY trong `dot_bien.py` ra cùng 566, hai lần bằng nhau).
  - S307 hết "luật CHẶN … mà máy chủ vẫn ghi đơn": trọng tài giờ ra đúng 55.675 như máy chủ, đơn được so đủ số (còn một dòng tiền món P16 + P3 như mọi đơn Giờ vàng App).
  - D45: dòng "Số đơn ghi 618 / 617" hết; "tổng bán" còn lệch 8đ (cộng dồn các lệch 1–2đ làm tròn của cả ngày, không còn 48.667đ của S307).
  - Phân loại 566 dòng theo đại lượng (`dem_day.py`):
    - 152 "Tiền mặt thu" → P2;
    - 298 "Tiền món" → P3 / P4 / P15 / P16;
    - 48 "Điểm cộng" (giỏ / báo giá cao hơn số cộng thật) → P17;
    - 12 dòng I20 của giả lập → P18;
    - 56 dòng chuỗi 1đ: Mã giảm 8 · Tổng giảm 8 · Tổng 8 · Thanh toán 7 · Còn lại 7 · Chuyển khoản 6 · Thực thu 6 · Ví đổi 2 · Làm tròn 1 · Tiền lẻ 1 · Trừ tài khoản 1 · Báo cáo tổng bán 1.
      Hai đơn S054, S094 (rút gọn: một ly A, Kim Cương, mã 20% một món): giảm mã lệch 1đ. [SỬA sau soát vòng 4 — L1:] đây là **P4** (có căn cứ), không phải C1 —
      xem P19. Đếm lại tầng đầy đủ: 56 dòng chuỗi 1đ thuộc P4 (mình soi 2 đơn; nguyên nhân đọc ở code máy chủ, dưới).
  - **CHƯA KIỂM:** chưa tách từng dòng trong 298 dòng tiền món theo P3 / P4 / P15 / P16, và chưa soi hết 56 dòng chuỗi 1đ (chỉ soi 2 đơn).
- Đột biến (bảng dưới): 103 tên · BẮT 102 · chiều ngược ĐÚNG 1 · SỐNG 0 · HỎNG 0 · LẠC 0. Có một tên LẠC ở lượt chạy hết vì mẫu sửa giữa chừng; chạy lại riêng thì BẮT.
- Cỡ việc: `wc -l` lại ở commit này (mục Cỡ việc của C2 ghi số vòng sửa 2).

### Đột biến sau vòng sửa 3 (`python3 viec/KHOP-TIEN-1/dot_bien.py`; chứng cứ = NGUYÊN dòng chứa cặp mới, cặp có số khác trọng tài lên trước)

```
ĐỐI CHỨNG BAI (bản chưa đột biến): ỔN · 106 đạt · 0 hỏng · 0 dòng lệch thật làm nền
ĐỐI CHỨNG NHANH (bản chưa đột biến): ỔN · Khớp tiền: 43 đơn · 8765 phép · 80 chỗ hỏng · 80 dòng lệch thật làm nền
ĐỐI CHỨNG DAY (bản chưa đột biến): ỔN · Khớp tiền: 500 đơn · 87937 phép · 566 chỗ hỏng · 566 dòng lệch thật làm nền
BẮT   VS-TT-PT-LAM-TRON-XUONG — ✗ T1 15% của 38.250 = 5.737,5 → 5.738 (nửa lên) — ra 5737, mong 5738
BẮT   VS-TT-GV-TRU-SAI — ✗ T2 Giờ vàng "giá còn lại" trừ 8.000 trên 49.500 → 41.500 — ra 8000, mong 41500
BẮT   VS-TT-HANG-TUNG-LY — ✗ T3 hạng 15% trên DÒNG 3 × 38.250 = 17.212,5 → 17.213 (từng ly sẽ ra 17.214) — ra {"nen":38250,"dungDot":false,"giamHang":17214}, mong {"nen":38250,"dungDot":false,"giamHang":17213}
BẮT   VS-TT-DOT-BANG-THI-HANG — ✗ T3 không tích "+ Hạng", bằng nhau 38.250 = 38.250 → đợt — ra {"nen":45000,"dungDot":false,"giamHang":6750}, mong {"nen":38250,"dungDot":true,"giamHang":0}
BẮT   BV-TT-GV-TAT-HANG — ✗ T4 Giờ vàng dòng 1 → dòng 2 mất hạng: cuối 30.600 + 45.000, giảm hạng 0 — ra [[30600,0,true],[38250,6750,true]], mong [[30600,0,true],[45000,0,true]]
BẮT   VS-TT-GV-DOT-CHON-GV — ✗ T4 đợt 15% (25.075) thấp hơn Giờ vàng trừ 2.000 (27.500) → đợt, không flash — ra [[27500,0,true]], mong [[25075,4425,false]]
BẮT   VS-TT-MA-BANG-BO-HANG — ✗ T5 mã 11.475đ bằng hạng → giữ hạng — ra {"coHang":false,"giamMa":11475}, mong {"coHang":true,"giamMa":0}
BẮT   BV-TT-MA-DUNG-CHUNG — ✗ T5 mã 10% dùng chung: trên 76.500 − 11.475 = 65.025 → 6.502,5 → 6.503 — ra {"coHang":true,"giamMa":0}, mong {"coHang":true,"giamMa":6503}
BẮT   BV-TT-MA-TRAN — ✗ T5 mã 10% trần 5.000 (không hạng): 7.650 → 5.000 — ra 7650, mong 5000
BẮT   VS-TT-MOT-MON-LY-RE — ✗ T6 mã 20% một món, ứng viên 38.250 và 45.000 × 2 → ly 45.000 → 9.000 — ra 7650, mong 9000
BẮT   VS-TT-MOT-MON-KHONG-TRAN-LY — ✗ T6 mã 50.000đ một món, dòng 2 ly 38.250 (còn 76.500) → chỉ MỘT ly 38.250 — ra 50000, mong 38250
BẮT   VS-TT-VOUCHER-PT-TRUOC — ✗ T7 [10%, 10.000đ] trên 50.005: 10.000 trước, rồi 10% của 40.005 = 4.000,5 → 4.001 — ra {"tung":[5001,10000],"giamMon":15001,"giamShip":0}, mong {"tung":[4001,10000],"giamMon":14001,"giamS
BẮT   BV-TT-VOUCHER-THEO-MON — ✗ T7 voucher 30.000đ theo món dòng 2 (còn 20.000) → 20.000 — ra [30000], mong [20000]
BẮT   VS-TT-NGUONG-500 — ✗ T8 vãng lai lẻ 500 (42.500) → xuống 42.000 — ra {"lamTron":500,"tienLe":"cho"}, mong {"lamTron":-500,"tienLe":null}
BẮT   VS-TT-TK-TRON-XUONG — ✗ T8 có tài khoản 42.750 → lên 43.000, 250 vào ví — ra {"lamTron":250,"tienLe":"cho"}, mong {"lamTron":250,"tienLe":"vao_vi"}
BẮT   BV-TT-QUA-TRU-TRUOC — ✗ T9 100.000, ví 30.000 (quà 10.000) → trừ 30.000, quà 10.000, còn 70.000 — ra {"truVi":30000,"truViMe":0,"quaDung":0,"conLai":70000}, mong {"truVi":30000,"truViMe":0,"quaDung":10000,"conLai":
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
BẮT   VS-CHAY-SAP-THOAT-1 — ✗ K3 sập (bộ chọn hỏng) → thoát 2, in "Khớp tiền: SẬP" — thoát 1: n 2) ·     at JSON.parse (<anonymous>) ·     at chay (/tmp/dotbien_khoptien1_gjl62cdu/cong_cu/khop/chay.js:143:48) ·     at pr
BẮT   VS-SINH-HAT-DONG-HO — ✗ K6 mulberry32 hạt 7: ba số đầu cố định — ra [365227,37271,498726], mong [11704,61958,976907]
BẮT   BV-SINH-MA-CO-MON — ✗ K6 mã một món luôn có món đó trong giỏ
BẮT   BV-RUT-GON-BO-UU-DAI — ✗ K7 rút gọn còn đúng ly B (1 ly) + topping, bỏ Giờ vàng / đợt / mã / voucher / quà / hạng / tiền đưa, một kênh — ra {"gio":[{"mon":"B","sl":1,"tp":"T2","phan":2}],"bo":["gv"],"haiKenh":false
BẮT   BV-XUAT-THU-MUC-CU — ✗ K8 thư mục xuất đã có file → từ chối (không trộn mẫu cũ)
BẮT   VS-XUAT-SAI-TEN — ✗ K8 số phải hiện: tong 42.750 "Tổng phải trả", dòng 1 cuối 42.750 — ra {"tong":{"ten":"tong","so":42750},"dong":[{"goc":45000,"gia_gio_vang":null,"gia_dot":null,"giam_hang":2250,"cuoi":42750}]}, 
BẮT   VS-TAM-TINH — ✗ D01 quầy · Tạm tính · giỏ quầy 29.500đ · đơn đã ghi 29.500đ · tờ in quầy 30.500đ · trọng tài 29.500đ
BẮT   VS-GIO-VANG-BO-SO-LUONG — ✗ D09 App · Giảm Giờ vàng · đơn đã ghi 7.650đ · hoá đơn máy chủ 7.650đ · tờ in quầy 7.650đ · báo giá App 7.650đ · bill trong App 7.650đ · trọng tài 15.300đ
BẮT   VS-HANG-LAM-TRON-XUONG — ✗ D05 App · Giảm hạng · đơn đã ghi 10.097đ · hoá đơn máy chủ 10.097đ · tờ in quầy 10.097đ · báo giá App 10.097đ · bill trong App 10.097đ · trọng tài 10.098đ
BẮT   VS-DOT-NUA-PHAN-TRAM — ✗ D10 App · Ưu đãi đợt · đơn đã ghi 5.738đ · tờ in quầy 5.738đ · báo giá App 5.738đ · bill trong App 5.738đ · trọng tài 11.476đ
BẮT   BV-MA-TRAN — ✗ D12 App · Mã giảm · tờ in quầy 14.425đ · báo giá App 14.425đ · bill trong App 14.425đ · trọng tài 8.000đ
BẮT   VS-VOUCHER-PT-TRUOC — ✗ D17 App · Voucher · tờ in quầy 19.858đ · báo giá App 19.858đ · bill trong App 19.858đ · trọng tài 18.858đ
BẮT   VS-VOUCHER-SHIP-NUA — ✗ D34 App · Giảm phí giao · đơn đã ghi 5.000đ · tờ in quầy 5.000đ · báo giá App 10.000đ · bill trong App 5.000đ · trọng tài 10.000đ
BẮT   VS-APP-PHI-GOC-THIEU — ✗ D34 App · Phí giao gốc · tờ in quầy 23.000đ · báo giá App 13.000đ · bill trong App 23.000đ · trọng tài 23.000đ
BẮT   VS-GIU-VI-THIEU — ✗ D08 App · Trừ tài khoản · đơn đã ghi 49.000đ · hoá đơn máy chủ 49.000đ · tờ in quầy 49.000đ · báo cáo ngày 49.000đ · đặt đơn App 49.000đ · danh sách đơn App 49.000đ · bill trong App 49.000đ · tr
BẮT   VS-LAM-TRON-TK-XUONG — ✗ D03 quầy · Làm tròn · phiên thu −500đ · đơn đã ghi −500đ · tờ in quầy −500đ · trọng tài 500đ
BẮT   VS-BAO-CAO-TIEN-MAT-GAP-DOI — ✗ D01 quầy · Tiền mặt thu · màn khách cảm ơn 29.000đ · đơn đã ghi 29.000đ · hoá đơn máy chủ 29.000đ · tờ in quầy 29.000đ · báo cáo ngày 59.000đ · trọng tài 29.000đ
BẮT   VS-TRA-LAI-THO — ✗ D01 quầy · Trả lại khách · màn khách cảm ơn 20.500đ · đơn đã ghi 20.500đ · hoá đơn máy chủ 20.500đ · tờ in quầy 20.500đ · trọng tài 21.000đ
BẮT   VS-TO-IN-THANH-TOAN — ✗ D01 quầy · Thanh toán (sau làm tròn) · tờ in quầy 30.000đ · trọng tài 29.000đ
BẮT   VS-DIEM-GIO-VANG — ✗ D09 App · Điểm cộng · hoá đơn máy chủ 9 điểm · tờ in quầy 9 điểm · sổ điểm 9 điểm · báo giá App 9 điểm · bill trong App 9 điểm · trọng tài 0 điểm
BẮT   VS-HOAN-DIEM-LAM-TRON-XUONG — ✗ D37 quầy hoàn · Điểm đổi · sổ điểm -5 điểm · trọng tài -6 điểm
BẮT   VS-MA-BILL-DIEM-LEN — ✗ D38 quầy mã bill · Điểm đổi · sổ điểm 24 điểm · trả lời nhập mã 24 điểm · trọng tài 21 điểm
BẮT   VS-BAO-CAO-CK-LA-TIEN-MAT — ✗ D35 quầy đổi cách trả · Báo cáo: chuyển khoản · báo cáo ngày 67.750đ · trọng tài −67.750đ
BẮT   VS-BAO-CAO-SO-DON — ✗ D45 cả ngày · Số đơn ghi · báo cáo ngày 124 · trọng tài 62
BẮT   VS-BAO-CAO-HOAN-NUA — ✗ D37 quầy hoàn · Báo cáo: hoàn trả · báo cáo ngày 30.000đ · trọng tài 60.000đ
BẮT   VS-HUY-BO-VI — ✗ D32 quầy huỷ · Tiền vào ví · sổ ví 76.000đ · trọng tài 106.000đ
BẮT   VS-QUA-KHONG-GHI — ✗ D25 App · Phần quà chào mừng · đơn đã ghi 0đ · trọng tài 20.000đ
BẮT   VS-PHI-KHACH-GHI-SAI — ✗ D01 quầy · Phí giao khách trả · giỏ quầy 0đ · đơn đã ghi 1.000đ · trọng tài 0đ
BẮT   VS-APP-CON-LAI — ✗ D05 App · Còn phải trả · đặt đơn App 135.152đ · danh sách đơn App 134.152đ · trọng tài 134.152đ
BẮT   VS-BILL-TONG — ✗ D01 quầy · Tổng phải trả · giỏ quầy 29.500đ · phiên thu 29.500đ · đơn đã ghi 29.500đ · hoá đơn máy chủ 30.500đ · tờ in quầy 30.500đ · báo cáo ngày 29.500đ · trọng tài 29.500đ
BẮT   VS-BILL-TIEN-MON-GOC — ✗ D05 App · Tiền món (sau giảm từng dòng) · đơn đã ghi 134.154đ · hoá đơn máy chủ 144.250đ · tờ in quầy 144.250đ · bill trong App 144.250đ · món trong App 144.250đ · trọng tài 134.152đ
BẮT   BV-VI-LE-KHONG-GHI — ✗ D03 quầy · Ví đổi · sổ ví 0đ · trọng tài 500đ
BẮT   VS-BAO-CAO-TONG — ✗ D01 quầy · Tổng phải trả · giỏ quầy 29.500đ · phiên thu 29.500đ · đơn đã ghi 29.500đ · hoá đơn máy chủ 29.500đ · tờ in quầy 29.500đ · báo cáo ngày 29.501đ · trọng tài 29.500đ
BẮT   BV-APP-CHI-TIET-RONG — ✗ D05 App · Thiếu nơi · bill trong App không đọc được
BẮT   VS-MAN-KHACH-CAM-ON-THU — ✗ D01 quầy · Tiền mặt thu · màn khách cảm ơn 30.000đ · đơn đã ghi 29.000đ · hoá đơn máy chủ 29.000đ · tờ in quầy 29.000đ · báo cáo ngày 29.500đ · trọng tài 29.000đ
BẮT   VS-MAN-KHACH-DANG-THU-TONG — ✗ D06 quầy · Tổng phải trả · giỏ quầy 116.450đ · phiên thu 116.450đ · màn khách đang thu 117.450đ · đơn đã ghi 116.450đ · hoá đơn máy chủ 116.450đ · tờ in quầy 116.450đ · báo cáo ngày 1
BẮT   VS-THUC-THU-BO-LAM-TRON — ✗ D01 quầy · Thực thu (Đối soát) · báo cáo ngày 29.500đ · trọng tài 29.000đ
BẮT   BV-BAT-BUOC-TAT — ✗ K9 nơi bắt buộc vắng → "✗ X · Thiếu nơi · bill trong App không đọc được" — ra [], mong ["✗ X · Thiếu nơi · bill trong App không đọc được"]
BẮT   BV-KHAI-BAO-TAT — ✗ K9 nơi đọc được mà không khai → "Chưa khai báo · a: (cả nơi)" — ra [], mong ["✗ X · Chưa khai báo · a: (cả nơi) (doc_noi.js batBuoc)"]
BẮT   VS-KHAI-BAO-HOI-KHONG-BAT — ✗ K9 "tra_lai?" vắng khi trọng tài mong trả lại 21.000đ → "Thiếu số · màn khách cảm ơn: Trả lại khách" — ra [], mong ["✗ X · Thiếu số · màn khách cảm ơn: Trả lại khách"]
LẠC   VS-KHAI-BAO-DIEU-KIEN-SAI-KHOA — dòng mới không khớp ✗ K9 "vi_doi\?tien_le_vi": ✗ K9 [K5] "vi_doi?tien_le_vi" vắng khi trả ví mà KHÔNG có tiền l   ← mẫu sửa giữa lượt chạy; chạy riêng:
BẮT   VS-KHAI-BAO-DIEU-KIEN-SAI-KHOA — ✗ K9 [K5] "vi_doi?tien_le_vi" vắng khi trả ví mà KHÔNG có tiền lẻ … ra {"phep":3,"hong":["✗ X · Thiếu số · tờ in quầy: Ví đổi"]}
BẮT   BV-THIEU-SO-TU-DUNG-TAT — ✗ K12 nơi dựng tay có số vắng → "✗ X · Thiếu số · trả lời nhập mã: Tiền vào ví" — ra [], mong ["✗ X · Thiếu số · trả lời nhập mã: Tiền vào ví"]
BẮT   VS-MEM-KHONG-XEP-CHONG — ✗ T12 App Giờ vàng + mã % + voucher % → bỏ cả hai, vẫn đặt: 30.600, không chặn — ra {"chan":"voucher_phan_tram_trong_gio_vang"}, mong {"tong":30600,"giam_ma":0,"giam_voucher":0}
BẮT   VS-DIEM-TO-BO-MUC — ✗ K9 điểm tờ in: khách "Cộng đơn này +8" → 8; có mục mà không dòng cộng → 0; không mục → vắng; vãng lai ô mã "+1.250 điểm" → 1250; không ô → vắng — ra [0,0,null,1250,null], mong [8,0,null,1250,n
BẮT   VS-CHAY-THOAT-0 — ✗ K11 có lệch → dòng "✗ … · Tổng phải trả · … trọng tài 29.501đ" và thoát 1 — thoát 0: 500đ · hoá đơn máy chủ 29.500đ · tờ in quầy 29.500đ · báo cáo ngày 29.500đ · trọng tài 29.501đ
BẮT   VS-CHAN-BAT-KY-LOI — ✗ K10 mã khác (HET_KHO) → KHÔNG phải chặn đúng
BẮT   VS-BAO-CAO-TK-GAP-DOI — ✗ D07 App · Trừ tài khoản · đơn đã ghi 121.500đ · hoá đơn máy chủ 121.500đ · tờ in quầy 121.500đ · báo cáo ngày 243.000đ · đặt đơn App 121.500đ · danh sách đơn App 121.500đ · bill trong App 
BẮT   VS-BAO-CAO-CK-GAP-DOI — ✗ D05 App · Chuyển khoản · đơn đã ghi 134.152đ · hoá đơn máy chủ 134.152đ · tờ in quầy 134.152đ · báo cáo ngày 268.304đ · bill trong App 134.152đ · trọng tài 134.152đ
BẮT   VS-GIA-GOC — ✗ D02 quầy · Tạm tính · giỏ quầy 75.750đ · đơn đã ghi 75.750đ · tờ in quầy 75.750đ · trọng tài 74.750đ
BẮT   VS-GIA-CO-LON — ✗ D06 App · Tạm tính · đơn đã ghi 114.500đ · tờ in quầy 114.500đ · báo giá App 114.500đ · bill trong App 114.500đ · trọng tài 137.000đ
BẮT   VS-TOPPING-BO-SO-PHAN — ✗ D06 App · Tạm tính · đơn đã ghi 123.000đ · tờ in quầy 123.000đ · báo giá App 123.000đ · bill trong App 123.000đ · trọng tài 137.000đ
BẮT   VS-HANG-TREN-TOPPING — ✗ D06 App · Giảm hạng · đơn đã ghi 14.850đ · hoá đơn máy chủ 14.850đ · tờ in quầy 14.850đ · báo giá App 14.850đ · bill trong App 14.850đ · trọng tài 20.550đ
BẮT   VS-DIEM-TINH-SHIP — ✗ D34 App · Điểm cộng · hoá đơn máy chủ 8 điểm · tờ in quầy 8 điểm · sổ điểm 8 điểm · báo giá App 8 điểm · bill trong App 8 điểm · trọng tài 7 điểm
BẮT   VS-DIEM-HE-SO-MON — ✗ D23 App · Điểm cộng · hoá đơn máy chủ 7 điểm · tờ in quầy 7 điểm · sổ điểm 7 điểm · báo giá App 7 điểm · bill trong App 7 điểm · trọng tài 15 điểm
BẮT   VS-BILL-APP-BO-GV — ✗ D09 App · Giảm Giờ vàng · đơn đã ghi 15.300đ · hoá đơn máy chủ 15.300đ · tờ in quầy 0đ · báo giá App 15.300đ · bill trong App 0đ · trọng tài 15.300đ
BẮT   VS-BILL-GIAM-MA — ✗ D12 App · Mã giảm · tờ in quầy 0đ · báo giá App 8.000đ · bill trong App 0đ · trọng tài 8.000đ
BẮT   VS-TONG-BO-DOT — ✗ D10 App · Tổng phải trả · đơn đã ghi 103.935đ · hoá đơn máy chủ 103.935đ · tờ in quầy 103.935đ · báo cáo ngày 103.935đ · báo giá App 103.935đ · đặt đơn App 103.935đ · danh sách đơn App 103.935đ ·
BẮT   VS-CON-LAI-PHIEN — ✗ D01 quầy · Còn phải trả · phiên thu 30.500đ · trọng tài 29.500đ
BẮT   VS-PHI-GIAO-BAO-SAI — ✗ D34 App · Phí giao gốc · tờ in quầy 24.000đ · báo giá App 24.000đ · bill trong App 24.000đ · trọng tài 23.000đ
BẮT   BV-MAN-KHACH-CAM-ON-BO-SO-TIEN — ✗ D01 quầy · Thiếu số · màn khách cảm ơn: Tiền mặt thu
BẮT   BV-HOA-DON-BO-DIEM — ✗ D03 quầy · Thiếu số · hoá đơn máy chủ: Điểm cộng
BẮT   BV-TO-IN-BO-DIEM-CONG — ✗ D03 quầy · Điểm cộng · giỏ quầy 7 điểm · hoá đơn máy chủ 7 điểm · tờ in quầy 0 điểm · sổ điểm 7 điểm · trọng tài 7 điểm
BẮT   VS-GIO-QUAY-MA-GIAM — ✗ D01 quầy · Mã giảm · giỏ quầy 1.000đ · tờ in quầy 0đ · trọng tài 0đ
BẮT   VS-DON-TONG-GIAM — ✗ D01 quầy · Tổng giảm (Giờ vàng + đợt + hạng + mã + voucher món) · đơn đã ghi 1.000đ · trọng tài 0đ
BẮT   VS-TO-IN-TIEN-LE-VI — ✗ D03 quầy · Tiền lẻ cộng vào ví · tờ in quầy 1.500đ · trọng tài 500đ
BẮT   VS-TO-IN-SO-DU-VI — ✗ D03 quầy · Ví đổi · tờ in quầy 1.500đ · sổ ví 500đ · trọng tài 500đ
BẮT   VS-TO-IN-TIEN-THUA — ✗ D02 quầy · Tiền thừa chờ nhận bằng mã bill · màn khách cảm ơn 250đ · tờ in quầy 1.250đ · trọng tài 250đ
BẮT   VS-MAN-KHACH-TIEN-THUA — ✗ D02 quầy · Tiền thừa chờ nhận bằng mã bill · màn khách cảm ơn 1.250đ · tờ in quầy 250đ · trọng tài 250đ
BẮT   BV-BILL-APP-BO-DIEM — ✗ D05 App · Thiếu số · bill trong App: Điểm cộng
BẮT   BV-NHAP-MA-BO-TIEN-THUA — ✗ D38 quầy mã bill · Thiếu số · trả lời nhập mã: Tiền vào ví
BẮT   BV-TO-IN-BO-O-MA-DIEM — ✗ D01 quầy · Thiếu số · tờ in quầy: Điểm hứa ở ô mã bill (× hệ số đơn đầu)
BẮT   VS-MOT-MON-CHON-LY-RE — ✗ S055 App · Mã giảm · tờ in quầy 7.115đ · báo giá App 7.115đ · bill trong App 7.115đ · trọng tài 9.207đ
ĐÚNG  XN-MOT-MON-TANG-NHANH-KHONG-BAT — phải SỐNG, ra SỐNG: không có dòng lệch mới
```
Tổng: 103 đột biến · BẮT 102 · chiều ngược ĐÚNG 1 · SỐNG 0 · HỎNG 0 · LẠC 0. `--liet-ke` → 103 đột biến · neo hỏng 0.

## Soát độc lập vòng 4 — LẦN SOÁT CUỐI (`/ra-soat`, agent độc lập, HEAD e87bca8) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: năm lỗi nặng vòng 3 đã đóng thật. Mình chạy lại các đột biến dò của vòng 3 trên HEAD e87bca8 và lần này đều bị BẮT: TINH-THU-MA-GIAM, MAN-KHACH-TIEN-THUA, APP-BILL-BO-DIEM, cùng ba đột biến bài thử VS-KHAI-BAO-DIEU-KIEN-SAI-KHOA, VS-MEM-KHONG-XEP-CHONG, BV-THIEU-SO-TU-DUNG-TAT. Tầng nhanh mình chạy lại ra `43 đơn · 8765 phép · 80 chỗ hỏng · 16.3 s`, khớp trang_thai.

Nhưng vòng 3 chỉ vá đúng các trường được nêu tên. KHOÁ 1 của vòng 3 chưa làm: khai báo ở mức câu trả lời thô, mọi trường số phải đọc hoặc ghi rõ "bỏ có chủ ý". Vì vậy cùng khuôn vẫn còn ở những nơi C2 ghi ✓. Mình dựng 7 đột biến mới vào code tiền thật, cả 7 SỐNG. Không có gì đụng server/ hay client/.

TỪNG MỤC (1–8)
1. K3 — bài thử có giá trị không
   - thu_KHOPTIEN1 trên gốc: 0/1 (bang_chung_do.txt). Trên HEAD: 106/0.
   - Vẫn còn xanh oan ở 3 nhóm nơi, xem N1–N3. Thí nghiệm ở /tmp/claude-0/s/477555499185/scratchpad/v4/thu4.py.
   - Các phần mới của vòng 3 đều hoạt động, đã đọc code:
     - `k?x`: so.js:45-48.
     - Nơi dựng tay: so.js:57-64.
     - `tuTo(dong, viTruoc)`: doc_noi.js:55-74.
     - Vòng lặp luật mềm: trong_tai.js:214-228.
     - `chay_mot` / `lech_tt`: dot_bien.py:224-256.
2. K4 — đường song song. Mình đi hết các nơi mà màn / tờ in / App vẽ, so với số doc_noi đọc. Còn **10 trường bị bỏ ở nơi C2 ghi ✓**:
   - giỏ quầy `dot[]` (1);
   - tờ in và bill App: điểm trước, điểm hiện có (2 trường × 2 nơi);
   - báo giá App `qua_chao_mung_dung_duoc` (1);
   - đặt đơn App `tra_qua_chao_mung` (1);
   - danh sách đơn App `giam`, `tra[]`, `da_tra` (3);
   - chi tiết / danh sách đơn App `giao.phi` (1).
   Thêm 3 chỗ C2 ghi ✗ / ½, ghi "chờ C2", không tính lỗi: ô "MÃ NHẬN TIỀN THỪA" (client hoaDon.js:302), danh sách giảm của màn khách, dòng `diem_doi` (chưa đơn nào đổi điểm lấy voucher — dung.js:85 phát voucher tay).
3. K5 — chặn nhầm
   - Tầng nhanh: 80 dòng, mình chạy lại và đọc từng dòng. Không dòng nào do luật mới báo oan.
   - Tầng đầy đủ (day_v3.txt): 0 dòng "Thiếu số / Thiếu nơi / Chưa khai báo". S307 hết báo oan (dòng 350: trọng tài 55.675 = đơn đã ghi).
   - Các luồng đi qua luật mới, đều không báo oan:
     - `vi_doi?tien_le_vi`: trả ví không có tiền lẻ → không đòi (ca K9 [K5]); tiền lẻ vào ví → đòi (D03, D10, D26).
     - Nơi dựng tay: D32, D33, D35, D37, D38, D30/31, D43.
     - Bill App `diem`: có đơn App Giờ vàng 0 điểm (D09), không báo thiếu.
     - `tien_thua?` màn cảm ơn: khách có TK lẻ vào ví → vắng, hợp lệ (D03).
   - Phân loại 566 dòng khớp số mình đếm: 152 tiền mặt, 298 tiền món, 48 điểm, 12 I20, 56 chuỗi 1đ. Nhưng xếp 56 dòng chuỗi 1đ vào "chờ C1" là sai (L1).
4. K1 — khẳng định không có căn cứ: L1, L2, L3. Các số 80 = 75 + 5, "37 / 43", S307 55.675, D45 lệch 8đ thì mình đã đối chiếu, đều đúng.
5. Đường tiền: `git diff --stat ed6177c -- server client/src client/dist` RỖNG. kiem_tra_truoc_khi_giao.js chỉ +1 dòng, trong Phạm vi.
6. P1: không sửa client/src, không cần build.
7. Nghiệm thu: xem dòng NGHIỆM THU.
8. Đơn giản: xem L4.

LỖI TÌM ĐƯỢC:
- **N1** · cong_cu/khop/doc_noi.js:104 · K4/K3 · NẶNG.
  - Lỗi: giỏ quầy chỉ đọc `t.giam_dot`. Nhưng màn Bán hàng vẽ từng dòng "Ưu đãi <đợt> −X" từ `mayChu.dot[]`: BanHangMoi.jsx:633 → `dongUuDaiDot` (BanHang/tinh.js:113). `dot[]` do orders.js:1104 trả về.
  - Thí nghiệm TINH-THU-DOT (cửa tinh-thu trả `dot[].so_tien + 1000`), chạy `--chi D10,D03,D05` → SỐNG.
  - C2 H2 ghi "tinh-thu ✓". Kế hoạch H2 ghi "từng dòng giảm".
  - Vì sao NẶNG: cùng khuôn lỗi 1 của vòng 3 — số tiền thu ngân nhìn thấy, xanh oan, ở nơi C2 ghi ✓.
- **N2** · doc_noi.js:48 và :158-162 · K4/K3 · NẶNG.
  - Lỗi: tờ in quầy và bill trong App in "Điểm trước" và "Điểm hiện có" (client hoaDon.js:290-293). Máy chủ dựng ở server/routes/hoaDon.js:68 (`truoc: truoc + doi`, `hien_co: truoc + cong`). Bộ kiểm chỉ đọc `diem_cong`; dòng diem_truoc / diem_co chỉ dùng để dò xem có mục điểm không.
  - Thí nghiệm DIEM-HIEN-CO (`hien_co + 1`) và DIEM-TRUOC (`truoc + 1`), chạy `--chi D10,D03,D05` → cả hai SỐNG.
  - C2 H6 ghi "liên khách ✓ (gồm điểm…)". C2 H17 ghi "hoa_don[] gồm điểm ✓".
  - Số mong có sẵn mà không phải lấy từ máy chủ: điểm trước = `truoc.diem`, hiện có = `truoc.diem + tt.diem`.
  - Vì sao NẶNG: điểm khách nhìn thấy, xanh oan, cùng khuôn "Số dư ví" mà vòng 3 đã xếp NẶNG.
- **N3** · doc_noi.js:150-155 · K4/K3 · NẶNG.
  - Lỗi: phía App chỉ đọc tong / giu_vi / con_lai (danh sách, đặt) và số giảm của báo giá. Bỏ các trường sau, dù bản đồ H17 / H18 (ban_do_so_tien.md:93-94) liệt kê:
    - báo giá `qua_chao_mung_dung_duoc` (server/utils/donApp.js:314);
    - đặt đơn `tra_qua_chao_mung` (:348);
    - danh sách `giam` (:493, và `giamCuaThan` :485 — bản đồ đánh dấu TÍNH LẠI, đúng loại phiếu bảo phải canh);
    - danh sách `tra[]` (:491) và `da_tra` (:541);
    - chi tiết `giao.phi` (:532).
  - Thí nghiệm, chạy `--chi D25,D05,D34`: APP-QUA-DUNG-DUOC, APP-DS-GIAM, APP-DS-TRA, APP-GIAO-PHI → cả 4 SỐNG.
  - C2 H17–H18 ghi "báo giá, đặt, danh sách ✓".
  - Vì sao NẶNG: tiền App vẽ cho khách, xanh oan, ở nơi C2 ghi ✓.
- **L1** · trang_thai.md:745 và mục C1 ("Cùng câu (soát vòng 3)…") · K1 · NHẸ.
  - Lỗi: 56 dòng chuỗi 1đ (S054, S094) bị xếp "chờ C1", và C1 ghi thêm câu hỏi "giá một ly = tiền dòng ÷ số ly" kèm "chưa đơn nào lệch ở đây". Cả ba ý đều sai:
    - rút gọn là MỘT ly, nên phép "÷ số ly" không dính;
    - đơn S054 / S094 có lệch thật, trái với "chưa đơn nào lệch";
    - nguyên nhân thật: máy chủ lấy giá ly sau hạng làm tròn theo LY làm nền cho mã một món. uuDai.js:37 `B.gia[ma.mot_mon]` lấy từ :93 `Math.round(nen*(1-h/100))`: 38.250 × 85% = 32.512,5 → 32.513 → 20% = 6.503. Trọng tài: giảm hạng theo dòng 5.738 → 32.512 → 6.502.
  - Đây là P4, chủ quán đã chốt ở Q2 (theo DÒNG, code theo LY là lệch thật). Như vậy là hỏi lại điều đã quyết (LUAT §8.2), và SUA-TIEN-1 có thể bỏ sót hậu quả "P4 làm lệch nền mã một món".
  - Sửa: chuyển 56 dòng sang P4, bỏ câu bổ sung ở C1, thêm một dòng Phát hiện cho SUA-TIEN-1.
  - Vì sao NHẸ: chỉ là chữ, dòng lệch vẫn đỏ đúng. Nhưng nó nằm trên đường câu hỏi tiền nên phải sửa trước khi chủ quán đọc.
- **L2** · dot_bien.py:11 · K1 · NHẸ (sửa nốt lỗi 6 vòng 3).
  - Lỗi: nền ghi "P2–P4 có căn cứ, P15–P17 chờ chốt", nhưng nền tầng đầy đủ còn 12 dòng I20 = P18 (trang_thai.md:743).
  - Vì sao NHẸ: chỉ là chữ.
- **L3** · trang_thai.md:721 · K1/K3 · NHẸ.
  - Lỗi: ghi `VS-MEM-KHONG-XEP-CHONG` "đưa ĐÚNG lỗi cũ trở lại". Thật ra đột biến bỏ một bước rồi `break`, ra `chan: voucher_phan_tram_trong_gio_vang`. Lỗi cũ (hai bước, bước sau dựng trên đơn gốc) ra `chan: ma_phan_tram_trong_gio_vang`. Bài T12 vẫn bắt, nhưng chưa phải lỗi cũ y nguyên.
  - Sửa: đột biến hai bước, cả hai dựng trên đơn gốc, hoặc đổi chữ cho đúng.
  - Vì sao NHẸ: không làm bài xanh oan.
- **L4** · so.js:45-48 · đơn giản / K3 · NHẸ.
  - Lỗi: `k?x` không kiểm `x` là đại lượng có thật. Viết sai tên `x` → điều kiện không bao giờ bật, im lặng.
  - Sửa gọn: `canCo` ném lỗi khi `dk` không có trong TEN.
  - Vì sao NHẸ: hiện chưa có chỗ viết sai.
  - Lỗi nhẹ 8 vòng 3 (`batBuoc` tách khỏi `docDon`) đã có phép canh "Chưa khai báo", chấp nhận. Nhưng chính bảng riêng đó che N1–N3: chỉ canh số đã chọn đọc. Khai bắt buộc / "?" ngay lúc đọc từ câu trả lời thô thì đóng được cả hai.

NGHI NGỜ:
- Danh sách đơn App: `tien_ve_da_cong_vi`, `hoan_vao_tai_khoan`, `hoan_ngoai` (donApp.js:544-548) không đọc. Đơn huỷ / hoàn phía App là ✗ trong C2 (D35) nên có thể chờ C2, nhưng C2 không ghi rõ.
- Màn xong quầy: "còn X" sau trừ TK (ManKetThuc.jsx:56, `soDuSauDon` ở BanHang/tinh.js:40-41) không đọc. Kế hoạch H4 chỉ hứa total / change_amount nên chưa tính lỗi; bản đồ H4 có ghi nơi này.
- thu_app_kh.md:17 ghi "26 file", trong khi don_co_dinh.js có 27 đơn có đường App. Chênh có thể vì D20 bị chặn; mình chưa chạy `--xuat` để kiểm.
- Qua nửa đêm (D36, Giờ vàng 00:00–23:59): vẫn CHƯA KIỂM, như bên làm đã ghi.

NGHIỆM THU: 6/7 mục có bằng chứng · mục thiếu: (4)
- (1) Bản đồ: có (ban_do_so_tien.md).
- (2) Trọng tài T1–T15, có phân số lẻ, mình chạy lại 106/0: có. Hàm chưa viết → chờ C2.
- (3) Tầng nhanh đỏ đúng chỗ: có. 80 dòng = 37 có căn cứ + 43 chờ C1 / C4 / C5, mình chạy lại khớp.
- (4) Đột biến mỗi đại lượng: THIẾU, không chờ câu nào. 7 đột biến SỐNG ở nơi C2 ghi ✓ (N1–N3): giảm đợt ở giỏ quầy, điểm trước / hiện có ở tờ in và bill App, quà ở báo giá App, giảm / đã trả ở danh sách App, phí giao ở chi tiết App. Phần đại lượng chưa có đơn → chờ C2.
- (5) Tầng đầy đủ 500 đơn: có. 176,4 s; VS-MOT-MON-CHON-LY-RE chỉ tầng đầy đủ bắt, kèm chiều ngược XN đúng.
- (6) K5: có. S307 hết báo oan, luật mới không sinh dòng oan. 56 dòng 1đ có căn cứ (P4), chỉ bị dán nhãn sai (L1).
- (7) Không đổi hành vi tiền: có (diff rỗng).

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test, `--day-du`, tu_chay/cong.js, tầng đầy đủ, hay dot_bien hàng loạt (theo lệnh). Chỉ chạy tầng nhanh trọn, 3 đột biến bài thử theo tên, và 10 đột biến dò trên tập `--chi` nhỏ.
- Không xem được kho App KH, nên không biết App có thật vẽ `giam` / `tra[]` / `qua_chao_mung_dung_duoc` hay không. Mình dựa vào chú thích code (donApp.js:477 "tóm tắt đơn cho Lịch sử đơn") và bản đồ H17–H18.
- Không soát 331 trích dẫn của bản đồ.
- Nháp: /tmp/claude-0/s/477555499185/scratchpad/v4/thu4.py. Bản sao đột biến đã tự xoá.

BÀI HỌC:
- KHOÁ (đầu vào bước 11): làm hẳn KHOÁ 1 vòng 3. Mỗi nơi có danh sách TRẮNG trường số của câu trả lời thô (tinh-thu, /hoa-don, hoa_don[] theo `loai`, báo giá, POST /don, GET /don, /don/:ma) kèm "bỏ có chủ ý". Trường số mới hoặc chưa phân loại → ✗. Kèm đột biến TINH-THU-DOT, DIEM-HIEN-CO, DIEM-TRUOC, APP-QUA-DUNG-DUOC, APP-DS-GIAM, APP-DS-TRA, APP-GIAO-PHI.
- NGUYÊN TẮC (K4): sửa lỗi "nơi X bỏ trường Y" bằng cách thêm đúng trường Y là vá theo danh sách người soát nêu. Phải quét theo ĐỐI TƯỢNG (mọi trường của mọi nơi C2 ghi ✓) trước khi ghi ✓. Ba vòng liền đều lộ thêm trường bỏ sót, cùng khuôn.
- NGUYÊN TẮC (K1): xếp một dòng lệch vào câu hỏi Cn thì phải tính lại bằng tay đúng đơn rút gọn, và đọc hàm máy chủ trước khi ghi nguyên nhân. L1 đoán theo cơ chế của trọng tài, không theo code máy chủ, nên đưa lại cho chủ quán một câu Q2 đã trả lời.
- Thông tin bộ nhớ: không có gì từ bộ nhớ được dùng trong báo cáo này.
```

## Sau lần soát cuối — sửa chữ L1–L3, rồi DỪNG (LUAT §6.5, skill bước 8)
Đã hết 3 vòng sửa. Lần soát cuối còn **3 lỗi NẶNG** (N1–N3: số tiền / điểm màn hình, tờ in, App vẽ mà bộ kiểm chưa đọc → xanh oan). Theo LUAT §6.5, còn lỗi
tiền / điểm thì KHÔNG làm vòng sửa 4: dừng, ghi câu hỏi C6. Chỉ sửa CHỮ của ba lỗi nhẹ để bạn không đọc nhầm (không đổi code `cong_cu/`):
- **L1** — đã sửa C1 (bỏ câu bổ sung sai), mục kết quả vòng sửa 3 (56 dòng chuỗi 1đ → P4), thêm Phát hiện P19 dưới. Mình đọc lại code máy chủ trong lượt này:
  `server/utils/uuDai.js:93` `gia[i] = coH ? Math.round(nen * (1 - h / 100)) : dot[i]` (giá ly sau hạng làm tròn theo LY) và `uuDai.js:37`
  `const gia = B.gia[ma.mot_mon] ?? …` (mã một món lấy giá đó làm nền).
- **L2** — đầu `dot_bien.py`: nền ghi thêm P18.
- **L3** — mô tả `VS-MEM-KHONG-XEP-CHONG` ở bảng vòng sửa 3 ghi đúng là "gần lỗi cũ, chưa y nguyên".
- **L4** (`k?x` không kiểm tên đại lượng) — KHÔNG sửa: là code; gộp vào C6 (danh sách trắng làm lại phần khai báo).

### Phát hiện lượt 3
- **P19 (thuộc P4 — có căn cứ, cho SUA-TIEN-1):** P4 (máy chủ làm tròn giảm hạng theo LY, Q2 chốt theo DÒNG) còn làm lệch **nền của mã một món**. Ví dụ ly A
  38.250đ, Kim Cương 15%, mã 20% một món: máy chủ giá ly 32.513 → mã 6.503; trọng tài giảm hạng 5.738 → 32.512 → mã 6.502. Kéo theo chuỗi 1đ: tổng giảm, tổng,
  thanh toán, còn lại, chuyển khoản, thực thu (56 dòng tầng đầy đủ, vd S054, S094). SUA-TIEN-1 sửa P4 thì phải kiểm cả mã một món.

## Câu hỏi (lượt 3 — sau lần soát cuối)
- **C6 (CHẶN) — bộ kiểm còn bỏ sót số ở nơi đã ghi ✓; làm ở đâu?**
  - **Việc này là gì:** qua 4 lần soát, mỗi lần người soát lại tìm thêm vài số mà màn / tờ in / App vẽ nhưng bộ kiểm chưa đọc. Lần cuối còn:
    giảm từng đợt ở giỏ quầy; "Điểm trước" và "Điểm hiện có" trên tờ in và bill App; phần quà chào mừng ở báo giá / đặt đơn App; giảm, đã trả, phí giao ở
    danh sách / chi tiết đơn App. Máy chủ hiện vẫn đúng (không thấy lệch tiền mới); vấn đề là nếu sau này các số đó sai thì bộ kiểm không báo.
  - **Vì sao mình không tự sửa tiếp:** luật cho tối đa 3 vòng sửa (đã dùng hết). Mỗi vòng chỉ vá đúng các số người soát nêu tên, nên lần sau lại lộ số khác.
    Cách chắc là đổi CÁCH khai báo: mỗi nơi giữ một danh sách trắng MỌI trường số của câu trả lời thô (tinh-thu, /hoa-don, từng dòng bill theo khoá, báo giá,
    đặt đơn, danh sách đơn, chi tiết đơn App), mỗi trường phải được đọc hoặc ghi "bỏ có chủ ý"; trường mới chưa xếp → báo hỏng. Kèm 7 đột biến người soát đã
    dựng. Đây là một phần việc mới cỡ vài trăm dòng, không phải sửa nhỏ.
  - **Đề xuất của mình:** gộp vào **KHOP-TIEN-2** (cùng phiếu với phần kế hoạch còn thiếu ở C2), làm danh sách trắng TRƯỚC, rồi mới thêm đơn / nơi mới.
    KHOP-TIEN-1 giữ như hiện tại: phần đã có chạy đúng, bắt được 102 / 103 đột biến, chỉ ra 37 dòng lệch thật có căn cứ.
  - **Bạn cần làm:** trả lời một dòng, ví dụ "C6 đồng ý KHOP-TIEN-2", hoặc "C6: làm tiếp trong KHOP-TIEN-1 (vòng sửa 4)".
- C1–C5 ở `## Câu hỏi (lượt 2)` vẫn chờ (C2 và C6 chặn; C1, C3, C4, C5 không chặn).

## Báo cáo 7 mục
```
VIỆC:        KHOP-TIEN-1 — bộ kiểm "một số tiền mọi nơi" (POS ↔ App KH) chạy giả lập
ĐÃ SỬA:      chỉ code mới trong Phạm vi, server/ client/ KHÔNG đổi (git diff ed6177c -- server client/src client/dist rỗng):
             cong_cu/khop/ — trong_tai.js (trọng tài tính tay theo sổ QĐ, 7 luật chép từ code ghi ở đầu file), so.js (so + khai báo nơi / số),
             doc_noi.js (đọc mọi nơi: giỏ, phiên, màn khách, đơn, hoá đơn, tờ in, sổ ví / điểm, báo cáo + Thực thu, 5 nơi App), dung.js, dat.js,
             don_co_dinh.js (43 đơn tầng nhanh + thao tác sau bán), sinh.js (tầng đầy đủ 500 đơn), chay.js, xuat_mau_app.js + thu_app_kh.md (gói mẫu App),
             khoa_gia.js; cong_cu/thu_KHOPTIEN1.js (106 ca); kiem_tra_truoc_khi_giao.js +1 dòng đăng ký; viec/KHOP-TIEN-1/dot_bien.py (103 đột biến).
BÀI THỬ:     trên gốc ed6177c → ĐỎ "chưa có cong_cu/khop/" (0 đạt · 1 hỏng); trên HEAD → 106 đạt · 0 hỏng (bang_chung_do.txt, SỐ CA 106).
             Tầng nhanh 43 đơn · 8765 phép · 80 dòng (37 có căn cứ P2/P3/P4 · 43 chờ chốt P15/P16/P17). Tầng đầy đủ 500 đơn · 87937 phép · 566 dòng · 176,4 s.
             Đột biến 103: BẮT 102 · chiều ngược ĐÚNG 1 · SỐNG 0 (đối chứng mỗi nhóm hai lần bằng nhau).
ĐÃ RÀ K4:    mọi nơi đọc số của một đơn: grep khoá tờ in (client hoaDon.js khoa:), trường tinh-thu / manKhach / dongHoaDon / donApp; 4 lần soát độc lập —
             lần cuối còn 10 trường chưa đọc (C6). KHÔNG đổi: mọi code tiền, mọi bài thử cũ, hợp đồng /api/kh, giả lập (cong_cu/gia_lap không sửa).
CHƯA KIỂM:   10 trường C6 (đợt từng dòng giỏ quầy, điểm trước / hiện có tờ in + bill App, quà App, giảm / đã trả / phí giao App) — xanh oan nếu sai;
             ô "MÃ NHẬN TIỀN THỪA"; voucher gõ ở ô mã (đơn cũ); chạy vắt qua nửa đêm; 298 dòng tiền món tầng đầy đủ chưa tách từng loại P3/P4/P15/P16;
             mọi phần kế hoạch ✗ / ½ ở C2; App KH thật có vẽ các trường đó không (kho App KH không xem được); 3 bài npm test đỏ do kho nông (Phát hiện lượt 1).
GIT:         xem dòng log ở cuối mục này (commit cuối của lượt).
BÀI HỌC:     KHOÁ 6 · NGUYÊN TẮC 7 · BỎ 3 — chi tiết ở ## Bài học dưới.
```

## Nghiệm thu — đếm từng mục
1. Bản đồ số tiền đủ: CÓ — `viec/KHOP-TIEN-1/ban_do_so_tien.md`.
2. Trọng tài tự thử ≥ 1 ca mỗi luật, có ca phân số lẻ: CÓ — ca T1–T15 trong `thu_KHOPTIEN1.js` (106 đạt). Luật chưa viết (đền, làm lại, nạp, gift, thẻ, kênh, hộ…) → chờ C2.
3. Tầng nhanh xanh hoặc chỉ đỏ ở lệch thật: CÓ — 80 dòng, mỗi dòng xếp vào P2/P3/P4 (có căn cứ, Phát hiện) hoặc P15/P16/P17 (chờ C1/C4/C5); không nới phép nào.
4. ≥ 1 đột biến mỗi đại lượng trong CODE, bắt đúng câu, có đối chứng, chạy theo tên: MỘT PHẦN — 103 đột biến, 102 BẮT; THIẾU cho 10 trường C6 (chờ C6) và
   đại lượng chưa có đơn (chờ C2).
5. Tầng đầy đủ 500 đơn, hạt cố định, đo giờ, bắt đột biến tổ hợp hiếm: CÓ — 176,4 s; `VS-MOT-MON-CHON-LY-RE` chỉ tầng đầy đủ bắt + `XN-…-KHONG-BAT` chiều ngược đúng.
6. Ca K5: CÓ — ca [K5] trong bài thử; tầng nhanh / đầy đủ không có dòng báo oan (S307 đã hết). Dữ liệu cũ ví mẹ / chờ thu → chờ C2.
7. `git diff origin/main -- server/ client/src/` rỗng: CÓ (so với gốc phiếu ed6177c, rỗng).
→ Chưa đạt trọn: mục 4 chờ C6 + C2.


## Bài học (bước 11)
Sự cố gom từ việc này. Người gác chặn theo nhật ký `.tu_chay_nhat_ky.jsonl`: B-PHANTICH 14, CC-LA 6, B-CHUONGTRINH 6, GIT-LENH 3, B-CD-VITRI 3, B-BIMAT-CHU 3, SED-I 1, GIT-TUYCHON 1, B-MANOI 1, AWK-GHI 1. Cộng thêm lỗi do soát độc lập bắt.

**KHOÁ (4)**
1. **Bộ so im lặng bỏ qua nơi trả rỗng → xanh oan** (soát vòng 1 chứng minh bằng đột biến thật). Đã khoá trong Phạm vi:
   - nơi / số BẮT BUỘC theo kênh (`so.js`, `doc_noi.js` `batBuoc`);
   - ca K9;
   - đột biến `BV-APP-CHI-TIET-RONG` và `BV-BAT-BUOC-TAT`.
2. **Neo đột biến khớp 2 lần mà không ai biết tới lúc chạy.** Đã khoá: `dot_bien.py` `kiem_neo()` chạy ở `--liet-ke` và trước mọi lượt chạy.
   - **Đề xuất ngoài Phạm vi:** đưa cùng phép vào khuôn `dot_bien.py` dùng chung (cổng A17 / A18 đọc tên đột biến, chưa đọc số lần khớp của neo), để mọi việc sau có sẵn.
3. **Ca CHẶN coi mọi lỗi là chặn đúng.** Đã khoá: `MA_CHAN` + `chanDung` (4xx + đúng mã), ca K10, đột biến `VS-CHAN-BAT-KY-LOI`.
4. **Sửa cây làm việc giữa lúc bộ đột biến đang chạy → kết quả lẫn** (mỗi đột biến chép `cong_cu/` lúc tới lượt, nên đối chứng và đột biến chạy trên hai bản code khác nhau). Lần này đã dừng lượt chạy và chạy lại.
   - **Đề xuất ngoài Phạm vi** (khuôn `dot_bien.py` dùng chung): chép cây MỘT lần lúc bắt đầu, mọi bản sao nhân từ bản đó. Khi xong, so HEAD và `git status` với lúc bắt đầu; khác thì ghi "KẾT QUẢ KHÔNG DÙNG ĐƯỢC".

**NGUYÊN TẮC (4)** — `KHUON_LOI.md` ngoài Phạm vi, đây là đề xuất cho chat soát:
1. **K3 · trọng tài không lấy số từ câu trả lời của chính hệ đang kiểm.**
   - Đã gây: mã bill lấy `he_so` máy chủ báo; D30 / D31 lấy `phien.tong` / `bao.tong`. Hệ số sai thì bộ kiểm không bao giờ đỏ.
   - Dấu hiệu: số mong viết bằng `r.<trường>` của câu trả lời vừa nhận.
   - Chặn: bộ kiểm tự cài đầu vào (Cài đặt) rồi tính tay. Luật mà sổ QĐ không nói, buộc chép từ code, thì ghi "CHÉP TỪ CODE — không độc lập" ngay tại hàm.
2. **K3 · đột biến hằng số trên số cộng dồn đọc bằng hiệu "sau − trước" tự triệt tiêu.**
   - Đã gây: `VS-THUC-THU-LECH` (+1 vào ô thực thu của ngày) SỐNG dù phép đúng.
   - Chặn: đột biến vào công thức THEO ĐƠN (vd Đối soát quên cộng làm tròn), không cộng hằng số vào tổng.
3. **K1 / K4 · kế hoạch chủ quán đã duyệt là hợp đồng.**
   - Đã gây: bản nháp báo cáo ghi "đổi so với kế hoạch đều trong Phạm vi" trong khi bỏ cả loạt nơi và đơn (màn khách, Đối soát, ví mẹ, nạp / gift / thẻ, sàn, đền, làm lại, hai hộ…).
   - Chặn: trước khi báo, đối chiếu từng dòng bảng của kế hoạch (đơn, nơi, đột biến). Mục nào bỏ thì liệt kê và hỏi, không gộp thành một câu.
4. **K1 · lệch phụ thuộc một câu hỏi còn mở không gọi là "lệch thật".**
   - Đã gây: 29 dòng P15 tính là lỗi, trong khi Q2 đúng với cả hai cách làm tròn.
   - Chặn: mỗi dòng lệch xếp vào đúng một nhóm (có căn cứ / chờ chốt), đếm từng dòng.

**BỎ (3)**
- Công cụ bộ nhớ (`memory_list`) bị người gác chặn (CC-LA): do môi trường, không phải lỗi của việc. Làm tiếp không dùng bộ nhớ.
- Ba bài đỏ do kho nông (`thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1`): đã ghi Phát hiện ở lượt 1, không đổi.
- Lệnh shell bị chặn (B-PHANTICH: `$'…'`, ghép lệnh sau script; AWK-GHI; pgrep; `git -C`): mỗi lần đọc lý do rồi viết lệnh đơn giản. Luật người gác đã có, không thêm.

**Bổ sung sau soát vòng 2–4 (gộp vào số đếm: KHOÁ 6 · NGUYÊN TẮC 7 · BỎ 3)**

KHOÁ (thêm 2, đã làm trong Phạm vi):
5. **Số đặt có điều kiện / nơi dựng tay bị bỏ qua im lặng.** Đã khoá: khai báo nơi / số (`so.js soKhaiBao`: "Chưa khai báo", `k?`, `k?x`), nơi dựng tay số
   vắng = hỏng; ca K9, K12; đột biến `BV-KHAI-BAO-TAT`, `VS-KHAI-BAO-HOI-KHONG-BAT`, `VS-KHAI-BAO-DIEU-KIEN-SAI-KHOA`, `BV-THIEU-SO-TU-DUNG-TAT`.
   **Còn thiếu (C6):** khai báo ở mức câu trả lời THÔ (danh sách trắng mọi trường số) — lỗ cùng khuôn vẫn còn 10 trường.
6. **Đột biến tính BẮT oan khi dòng nền chỉ đổi chữ; chứng cứ in nơi không đổi.** Đã khoá: `dot_bien.py cap_so` (cặp đơn · đại lượng · nơi số) + `lech_tt`
   (in nguyên dòng, cặp có số khác trọng tài trước); BAI xét nguyên dòng.

NGUYÊN TẮC (thêm 3 — `KHUON_LOI.md` ngoài Phạm vi, đề xuất cho chat soát):
5. **K4 · phủ theo ĐỐI TƯỢNG, không theo danh sách người soát nêu.** Đã gây: 3 vòng sửa liền, mỗi vòng vá đúng trường được nêu tên, vòng sau lộ trường khác
   cùng khuôn (tiền thừa → điểm trước / hiện có → quà App…). Dấu hiệu: bảng vòng sửa chỉ có "thêm trường X". Chặn: trước khi ghi ✓ một nơi, liệt kê MỌI trường
   số câu trả lời thô / mọi khoá dòng màn vẽ, mỗi trường đọc hoặc ghi "bỏ có chủ ý".
6. **K3 · nền đối chứng phải phân loại từng dòng, kể cả tầng đầy đủ.** Đã gây: S307 (trọng tài sai — luật mềm không xếp chồng) nằm trong nền 558 dòng ba vòng
   không ai thấy. Chặn: dòng nền nào không xếp được vào một Phát hiện có căn cứ / câu hỏi → coi là lỗi trọng tài, truy trước.
7. **K1 · xếp dòng lệch vào câu hỏi phải đọc hàm MÁY CHỦ và tính tay đúng đơn rút gọn.** Đã gây: 56 dòng 1đ ghi "chờ C1" kèm câu hỏi mới, thật ra là P4 chủ quán
   đã chốt (hỏi lại điều đã quyết — LUAT §8.2). Chặn: mỗi câu hỏi tiền kèm file:dòng hàm máy chủ đọc trong lượt + số tính tay.

BỎ: giữ 3 mục trên (không thêm).

## Kiểm cuối (bước 6 + 11.4, HEAD cdc8ce6)
- `npm test` → `PASS 243 · FAIL 3 · CẢNH BÁO 2`. Ba bài đỏ y như mọi lượt trước: `thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2 — đều đọc lịch sử git (`git log`)
  mà máy mây là kho NÔNG (Phát hiện lượt 1); không bài nào thuộc việc này. `thu_KHOPTIEN1.js` xanh trong bộ kiểm (6,3 s).
- `node tu_chay/cong.js chay . ed6177c^ HEAD viec/KHOP-TIEN-1` — nguyên các dòng:
```
· CẢNH BÁO A16: `cong_cu/thu_KHOPTIEN1.js` chạy trên gốc in 1 ca ≠ 106 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca n…
✗ [A13] `npm test` đỏ:
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
✗ CỔNG ĐỎ (CHẠY) — 2 lý do
```
  - A16: bài dừng sớm trên gốc (chưa có `cong_cu/khop/`) — đúng trường hợp "bỏ qua" cổng nêu.
  - A13 `npm test`: ba bài kho nông ở trên.
  - A13 `--day-du`: cổng không in dòng nào sau tiêu đề. **CHƯA KIỂM** nguyên nhân (có thể là cùng ba bài kho nông, hoặc quá hạn); mình không chạy lại vì đang dừng chờ C6.
- `git log --oneline -2`:
```
cdc8ce6 KHOP-TIEN-1: lần soát cuối chép nguyên văn, sửa chữ L1–L3, Phát hiện P19, câu hỏi C6, báo cáo 7 mục, bài học — DỪNG chờ chủ quán
e87bca8 KHOP-TIEN-1: vòng sửa 3 — soát vòng 2 + 3 chép nguyên văn, bảng vòng sửa 3, kết quả + 103 đột biến, bằng chứng 106 ca
```
HEAD ĐÃ KIỂM: cdc8ce6
