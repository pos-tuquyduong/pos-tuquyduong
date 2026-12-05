# QUA-TANG-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- HEAD 7ab8ad2 · FETCH_HEAD 7ab8ad2 (bằng nhau → không kéo)
- git log --oneline -3:
  - 7ab8ad2 PHIEU: QUA-TANG-1 — chat ban 46 soan theo DUYET_TRUOC_10122026 (chu quan 03.12) — mo som theo chu quan 04.12 18:54
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Bước 2–3 — đọc + kế hoạch
- Phiếu "Chờ duyệt kế hoạch" → viết `ke_hoach.md` rồi DỪNG (chưa viết bài thử, chưa sửa code).
- Số bước 056 còn trống (thư mục nang_cap có 050, 059; không có 051–058).

## Câu hỏi
Chi tiết + đề xuất ở `ke_hoach.md` mục 6. Tóm tắt:
- Q1 Phạm vi: thêm `server/utils/giuCho.js` + `server/routes/thanh-toan.js` (mỗi file 1 dòng) — đề xuất thêm.
- Q2 Tiền: phần chênh thẻ khuyến mãi khi nhập vào ngăn thưởng nạp (như gói nạp) — đề xuất vậy.
- Q3 Trần KM: thẻ KM bắt buộc có khách; tháng lịch giờ VN, theo người mua, thẻ huỷ không tính; chưa cài = 0 (không bán thẻ KM) — đề xuất vậy.
- Q4 In: hộp in trình duyệt (mẫu M5) + in lại ở Hồ sơ khách / Lịch sử đơn khi chưa nhập — đề xuất; chờ chủ quán chọn (phiếu ghi phải hỏi).
- Q5 Mã lỗi nhập thẻ đã huỷ: 409 GIFT_DA_HUY — đề xuất.
- Q6 Ngân sách ~780 dòng code (phiếu ~450) — đề xuất giữ một phiếu.
- Q7 Ca 403 thay bằng "A gửi SĐT của B → vẫn chỉ thấy thẻ của A" (không có cửa theo id thẻ) — đề xuất.
- Q8 Đơn mua gift không huỷ / xoá / hoàn / sự cố (như đơn nạp) — đề xuất.

## Phát hiện
- Phiếu C2 ghi thứ tự trừ ví "quà → thưởng → tiền nạp"; code (`server/routes/wallets.js` ghiVi) trừ quà trước rồi chia nạp / thưởng theo tỷ lệ. Không sửa.
- `server/routes/damages.js:18` `LOI_DON_NAP` — đơn gift card báo sự cố sẽ nhận câu "Đơn nạp tiền không xử lý sự cố…" (vẫn chặn đúng, chỉ chữ lệch). Ngoài Phạm vi, không sửa.

## Soát kế hoạch
- Agent chỉ đọc soát 4 câu: không có file ngoài Phạm vi chưa hỏi; không có cách ngắn hơn đáng kể; 6 ca hở + 7 đường song song → đã nhận vào `ke_hoach.md` mục 8.

## Dừng
- Phiếu "Chờ duyệt kế hoạch" → dừng sau bước 3. Chưa viết bài thử, chưa sửa code.

## Bộ kiểm (Stop hook)
- Lần đầu ĐỎ 3 bài (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) vì kho NÔNG: `git log cbbb809..HEAD` → bad revision. Không do việc này (chỉ đổi file `viec/QUA-TANG-1/`).
- Xử lý theo /lam-viec bước 1.3: `git fetch -q --unshallow origin viec/QUA-TANG-1` (chỉ tải lịch sử) → `npm test`: PASS 165 · FAIL 0 · CẢNH BÁO 1
  (cảnh báo cũ: route GET có lệnh ghi ở `server/routes/packages.js:196` — file không đụng).

## Làm tiếp (tiep) — 05.12
- Bước 1: HEAD a9e973d3 · FETCH_HEAD a9e973d3 (bằng nhau). git log --oneline -3:
  - a9e973d3 PHIEU: QUA-TANG-1 — chat ban 46 tra loi cau hoi / duyet ke hoach theo DUYET_TRUOC_10122026
  - b383ba6a QUA-TANG-1: ghi bo kiem xanh sau unshallow (165/0)
  - 15783386 QUA-TANG-1: ke hoach (cho duyet) + trang thai, 8 cau hoi
- Phiếu đã duyệt Q1–Q8. Giao diện M1–M5 CHỜ MẪU (chưa có dòng `MẪU ĐÃ DUYỆT: QUA-TANG-1`) → lượt này: máy chủ + bài thử + /api/kh.

## Chủ quán nhắn giữa lượt — 05.12 (sau khi máy chủ đã xanh)
- MẪU M1–M5 ĐÃ DUYỆT (chủ quán 05.12 11:08, qua tin nhắn chat — phiếu chưa có dòng `MẪU ĐÃ DUYỆT`) → làm giao diện theo mục 3 kế hoạch, gọn đẹp.
- Theo thư App KH:
  1. Mã lỗi đổi tên: `GIFT_KHONG_BAN` (mệnh giá không có / tắt — thay GIFT_MENH_GIA_KHONG_CO), `GIFT_KM_HET_LUOT` (vượt trần thẻ KM / tháng — thay
     GIFT_VUOT_TRAN_KM), `GIFT_TRA_TIEN_THAT` (gift chỉ trả tiền thật — thay GIFT_CHI_TIEN_THAT). Đổi ở MỌI hệ (quầy + App cùng mã).
  2. CHÍNH khách đã nhập mã nhập lại → 200 `{ success, vao_tk, so_du_vi, da_nhap_truoc: true }` (ví không cộng lần hai); người khác → 409 GIFT_DA_NHAP như cũ.
     Máy: lần nhập mới trả `da_nhap_truoc: false` (thân ổn định); nhập lại KHÔNG xoá đếm giới hạn thử (không dùng được để xoá đếm khi dò mã).
  3. QR trên phiếu in = link `https://tuquyduong.com/nhanqua?ma=<mã>`; quầy quét nhận cả link lẫn mã trần (App nhập cũng nhận cả hai — cùng hàm chuanMa).
  4. `GET /gift-card` không cần token — đã đúng như vậy.
- Bộ kiểm đỏ 5 phép sau khi code máy chủ → đã truy nguyên và sửa: (a) chèn dòng mount làm trôi chú thích dòng cũ (index.js, backup.js ×2, kh/index.js — lỗi
  của máy, K4 đã rà cả diff); (b) danh sách trắng LOAI_TINH_VAO_VI 7 → 8 loại (luật 6.7, so BẰNG); (c) thu_NDAPI1 số dòng thêm 26 → 27 (bài dặn ghi);
  (d) D14 dọn dữ liệu thử: bảng thẻ vào BANG_KHONG_DON + giữ đơn bán gift; (e) Đối soát: gộp câu đơn gift vào câu đơn nạp, soLieu đọc qua chiDoc;
  thu_DOISOAT1 nền trần số câu 52 → 53 (1 câu cố định của tongHop — tiền lệ chat bàn 45) → npm test PASS 165 · FAIL 0 · CẢNH BÁO 1 (cũ).
- Sau thư App KH: ca "4 sai → nhập lại mã của mình → lần sai thứ 5" ĐỎ (429) — `giuLuot` giữ lượt TRƯỚC khi tra, nên lần nhập lại bị tính là một lần sai
  (`gioiHanDangNhap.js` ngoài Phạm vi, không có hàm trả lượt riêng). Sửa: `nhapCoGioiHan` tra "mã này đã do CHÍNH SĐT này nhập" (hàm `nhapLai`, chỉ đọc, khớp
  `ma` + `nhap_sdt`) TRƯỚC khi giữ lượt → nhập lại không tính sai, không xoá đếm. Không dùng `dangNhapDung` (xoá đếm cặp → nhập lại mã của mình xen giữa các lần
  dò sẽ mở dò không giới hạn theo SĐT). → thu_QUATANG1 83/83, thu_HOPDONG_KH 156/156, npm test PASS 165 · FAIL 0 · CẢNH BÁO 1 (cũ).
- Hợp đồng v33 thêm: `da_nhap_truoc` (bảng cửa + `tra` máy đọc), nhập lại 200, nhận link QR. Bằng chứng đỏ chạy lại trên gốc: 6 · 63 hỏng · 69 ca; SỐ CA 83 / 156.
- Phần máy chủ commit từng file 8534ce59 … 84f0c4d1. Tiếp: giao diện M1–M5.

