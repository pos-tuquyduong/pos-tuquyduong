# TU-THU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Nhánh: viec/TU-THU-1 · cây sạch
- HEAD 8b78633 · FETCH_HEAD 8b78633 → bằng nhau, không kéo
```
8b78633 PHIEU: TU-THU-1 — chu quan 03.12 16:09 'lam ca 2' — chat ban 45
883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2
e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2
```

## Ghi chép
- Kho nông (phiên mở từ bản chụp): `git fetch -q --unshallow origin viec/TU-THU-1` để các bài thử cần lịch sử (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) xanh
  trong `npm test` — chỉ tải lịch sử, không đổi file.
- 04.12: tiến trình máy bị khởi động lại giữa phiên (sau bước chạy `--day-du`), rồi hết lượt dùng — làm tiếp từ bước A5 (chạy 3 lần), không mất commit.
- `client/dist` dùng bản đã có trong git (Express phục vụ thẳng — đúng thứ quầy chạy); đột biến client dựng lại dist TRONG bản sao.

## Kết quả
- `npm test`: PASS 161 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn) — có thêm `bài chạy thật cong_cu/tu_thu/thu_tu_thu.js xanh`.
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 165 · FAIL 0 · CẢNH BÁO 1 (giả lập cha/con chạy như cũ với chay.js mới).
- Bộ tự thử 3 lần liền (sau vòng bịt đường song song): 73 / 73 bước · 53 s · 53 s · 52 s (A5, ≤ 15 phút). Trước đó 72 / 72 · 57 · 55 · 55 s.
- Ngân sách: công cụ + kịch bản ≈ 862 dòng (chay.js 225, ahamove_gia 55, ngan_hang_gia 27, bao_cao 22, 10 kịch bản 523, gia_lap +10) — trong ~900.
  Thêm ngoài số đó: bài thử khung thu_tu_thu.js 140, README 101, dot_bien.py 142.

## Đột biến (A17 · A18)
| Chỗ canh | Đột biến | Bắt ở |
|---|---|---|
| nút "Đã nhận tiền" gọi máy chủ (A7, client/src/pages/BanHang/ThuTien.jsx — chỉ trên BẢN SAO) | BV-nut-da-nhan-tien | ✗ 02_ban_hang_tien_mat [may_tinh] · Đã nhận tiền |
| máy chủ nhận tin tiền về SePay (server/routes/thanh-toan.js — chỉ trên BẢN SAO) | VS-bo-qua-tien-ve | ✗ 04_ban_hang_ck_ma_hang [may_tinh] · khách chuyển khoản |
| trình duyệt đi qua proxy chết (miễn 127.0.0.1) | BV-trinh-duyet-proxy | ✗ 00_chan_mang [may_tinh] · trang KHÔNG route |
| laNoiBo so tên máy, không so tiền tố | VS-noi-bo-tien-to | ✗ N1 |
| khoá fetch tiến trình | BV-khoa-fetch | ✗ N2 |
| khoá phân giải tên (http / https / net) | BV-khoa-dns | ✗ N3 |
| xoá biến SePay thật | VS-xoa-bien-sot-sepay | ✗ A1 |
| xoá khoá App KH (KH_JWT_* / KH_HOST) | VS-xoa-bien-sot-kh | ✗ A1 |
| chữ ký tin báo có giờ | VS-ky-thieu-gio | ✗ B1 |
| thoát HTML lý do hỏng | BV-thoat-html-ly-do | ✗ R1 |
| gia_lap main trả đủ { goc, ctx, db } | VS-main-thieu-db | ✗ G1 |
Kết quả: TỔNG 11 · BẮT 11 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng xanh (bộ 73/73, khung 9/9). Việc KHÔNG đổi server/ hay client/src/ thật (A18 không áp).

## Soát kế hoạch
Agent phụ (chỉ đọc) soát 4 câu: không ra ngoài Phạm vi / Cấm; không có cách ngắn hơn rõ rệt; thiếu bằng chứng A3 "máy cát chat POS" (→ CHƯA KIỂM) và
A2 "số khớp máy chủ" ở kịch bản đăng nhập (→ đã thêm); đường song song: khoá App KH lọt máy tạm, preconnect / service worker của trình duyệt, http/https/net
ngoài fetch (→ đã bịt cả ba, có ca + đột biến — chi tiết ke_hoach.md mục "Soát kế hoạch").

## Phát hiện
- **Báo chat POS → App KH:** `cong_cu/gia_lap/chay.js` THÊM điểm ghép `main({ thuMuc })` (xuất khi bị `require`, trả `{ goc, ctx, db }`). Cách bật bằng lệnh
  (`node cong_cu/gia_lap/chay.js`, tham số `--may-chu`, `--den-kb`, biến môi trường) KHÔNG đổi. App KH ghép được qua `require` thay vì tiến trình con;
  ca G1 của `thu_tu_thu.js` (trong `npm test`) khoá hợp đồng này.
- **A6 — đề xuất gắn sau:** chạy `node cong_cu/tu_thu/chay.js` ở cổng PR cần Chromium trên máy cổng (`npx playwright install chromium` hoặc ảnh có sẵn),
  ~1 phút; gợi ý: chỉ chạy khi PR đổi `client/src/` hoặc `server/routes/`, và ở thử tổng T5 10.12. Lần này chỉ `thu_tu_thu.js` (không trình duyệt) vào `npm test`.
- Dữ liệu mẫu gia_lap còn hạng "Bạch Kim" (id 2) — CLAUDE.md §5.6 nói không còn Bạch Kim. Không sửa (ngoài việc).
- Dữ liệu mẫu chỉ có hai vai `owner` + `staff` — không có `manager`; kịch bản đăng nhập phủ hai vai đó.
- `python3 viec/HOC-2b/kiem_neo.py`: neo hỏng có sẵn trước việc này (HOC-2 VS-E3-phien-ban-cu, TU-CHAY-4 E4a, HOC-2b refunds.js ×2 + kiem_tra_truoc_khi_giao.js)
  — không neo nào trên file việc này đổi.
- Màn Cài đặt: thông báo đỏ ở lại tới khi bấm × — bấm Lưu lần hai sau khi sửa ô vẫn còn tờ đỏ cũ trên màn (người dùng có thể tưởng lưu lần hai cũng hỏng).
  Hành vi đang chạy, ghi lại để chủ quán xem; kịch bản 08 bấm × như người.
