# GIAO-MA-TAI-1 — Đường gọi Ahamove báo đúng lỗi: khoá / tài khoản Ahamove sai, báo phí thiếu số, lỗi máy chủ quán không đội tên Ahamove

<!-- Phiếu do chat POS bàn 45 soạn 03.12.2026 (main 883f2375). Máy: Claude Code · OPUS. Đụng đường gọi xe (tiền phí giao) → "Chờ duyệt kế hoạch".
     NGUỒN: Phát hiện của GIAO-LOI-1 (viec/GIAO-LOI-1/trang_thai.md mục "## Phát hiện", gạch "Ngoài phạm vi, chưa sửa"):
       (a) ahamove.js `goi` — lấy token trả 200 mà KHÔNG có token, hoặc 401 lần hai → AHAMOVE_TU_CHOI → quầy đọc "Ahamove không nhận địa chỉ này"
           dù lỗi là KHOÁ / tài khoản. Đề xuất mã riêng AHAMOVE_KHOA_SAI.
       (b) baoPhi trả 200 mà THIẾU km / phí → cũng "không nhận địa chỉ" (báo phí "ma": có trả lời mà không có số).
       (c) taoBaoPhi bắt MỌI lỗi (kể cả lỗi CSDL) bằng loiAhamove → lỗi máy chủ quán hiện thành lỗi Ahamove.
     Và Phát hiện KH-MUA-2: trần lượt báo phí theo IP — khách gửi THẲNG tới Render (bỏ Cloudflare) giả được cf-connecting-ip.
     CHAT ĐÃ ĐỌC: server/utils/ahamove.js (goi :49, baoPhi :80, maLoiAha :21–24), server/utils/giaoHang.js (taoBaoPhi :141, goiXe :285). -->

**Chờ duyệt kế hoạch:** viết `viec/GIAO-MA-TAI-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`. Việc NHỎ — làm trước GIAO-MA-1.

## Nghiệm thu
- A1 (a) Khoá / tài khoản Ahamove sai (token 200 rỗng, 401 lần hai) → mã MỚI `AHAMOVE_KHOA_SAI` (502), chữ quầy: "Khoá Ahamove của quán đang sai hoặc hết
  hạn — báo chủ quán kiểm Cài đặt › Giao hàng". App KH nhận cùng mã (hợp đồng /api/kh ghi mã mới + PHIEN_BAN). Log `[GIAO] khoa_sai` một dòng.
- A2 (b) Báo phí trả lời nhưng thiếu km hoặc phí (null / không phải số / âm) → mã `AHAMOVE_LOI` chữ bận như GIAO-LOI-1 ("Máy chủ Ahamove đang bận — đợi 1
  phút rồi bấm lại"), KHÔNG lưu báo phí, KHÔNG báo "không nhận địa chỉ".
- A3 (c) Lỗi máy chủ quán trong taoBaoPhi (CSDL, mã) → 500 lỗi quầy chung, KHÔNG gắn tên Ahamove; chỉ lỗi từ ahamove.js mới qua loiAhamove.
- A4 IP thật cho trần lượt báo phí: dùng hàm lấy IP MỘT chỗ ở cửa vào (DANG-NHAP-2, ipKhach.js). Kế hoạch ĐO: Render có chặn yêu cầu không qua Cloudflare
  không? Nếu không chặn được bằng mã → `## Phát hiện` + đề xuất (không tự đổi hạ tầng).
- A5 Bài thử `cong_cu/thu_GIAOMATAI1.js` ĐỎ trên gốc cho A1–A3 (mỗi ca vi phạm đúng một phép), K5: báo phí bình thường, Ahamove bận thật (5xx), địa chỉ
  không nhận (4xx thật) vẫn ra đúng chữ cũ — mọi thu_GIAO* xanh. Đột biến + đối chứng. `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- A6 Thử tay: không có (lỗi khoá không giả được trên quầy thật) — ghi CHƯA KIỂM.

## Phạm vi
- viec/GIAO-MA-TAI-1/**
- server/utils/ahamove.js
- server/utils/giaoHang.js
- server/utils/ipKhach.js
- server/routes/giao-hang.js
- server/routes/kh/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- client/src/**
- client/dist/**

## Ngân sách
~80 dòng code + ~200 dòng thử.

## Đổi cấu trúc DB
không (số 052 để trống nếu không cần)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG đổi cách gọi xe, luồng địa chỉ, chữ lỗi đã chốt ở GIAO-LOI-1 (chỉ THÊM mã mới). KHÔNG đổi màn quầy ngoài chữ lỗi.
- KHÔNG gộp, KHÔNG đụng main.

## Cách duyệt kế hoạch (chủ quán chốt 03.12 11:40 + 14:40)
Chủ quán đã DUYỆT TRƯỚC MỘT LẦN qua trang "Duyệt mẫu POS tới 10.12" (Artifact 5Tu2aEhuzHM5ajd5mYPdCL) + `claude/DUYET_TRUOC_10122026.md` (Project).
Kế hoạch máy nằm GỌN trong mục "Nghiệm thu" + "Cấm" của phiếu này → **chat POS duyệt thay** (commit `PHIEU: <MÃ> — chat duyet thay theo DUYET-MAU-0312`).
Kế hoạch có câu hỏi MỚI (chưa có trả lời trong phiếu / sổ quyết định) hoặc muốn làm THÊM ngoài Nghiệm thu → ghi `## Câu hỏi`, chat hỏi chủ quán.
Không làm quá: thứ gì không có trong Nghiệm thu thì KHÔNG làm, ghi `## Phát hiện`.

## Duyệt kế hoạch — 03.12.2026 17:20 (chat POS bàn 45 duyệt thay theo DUYET-MAU-0312 + chủ quán chốt 16:40 qua chat App KH)
- Duyệt `ke_hoach.md` @9cc909da đúng như viết.
- Câu 1 = **đề xuất 1**: phí âm giữ chữ "Ahamove báo phí 0đ" như GIAO-4 (chủ quán chốt 19.11 — sổ quyết định thắng phiếu).
- Câu 2 = **đồng ý (a) + (b)**: Ahamove từ chối lúc lấy token cũng là khoá sai; thẻ gọi xe + nút Huỷ chuyến hiện chữ khoá sai (là chữ lỗi — trong Cấm cho phép).
- **THÊM A7 (chủ quán 16:40, thư `YEU_CAU_APPKH_GUI_POS_03122026c.md`):** khách KHÔNG có nút báo lỗi. POS tự gộp MỌI lỗi gọi Ahamove (báo phí, gọi xe, khoá sai —
  từ quầy lẫn App) trong **15 phút** thành **MỘT cảnh báo ở quầy**: thanh vàng (đỏ nếu khoá sai) trên màn Giao hàng + Bán hàng, ghi "Ahamove lỗi N lần · M khách
  trong 15 phút qua — <loại lỗi>", bấm để xem danh sách lần lỗi; tự hết khi 15 phút không lỗi mới. Đếm trong bộ nhớ máy chủ là đủ (mất khi khởi động lại — chấp nhận),
  không bảng mới. Ca thử: 3 lỗi trong 15 phút → 1 cảnh báo đếm 3; lỗi thứ nhất + 16 phút → cảnh báo cũ hết; khoá sai → đỏ. Đột biến cho ngưỡng 15 phút (ngay trên / dưới).
  App hiện "Quán đã nhận báo lỗi giao hàng và đang xử lý" + nút Lấy tại quầy (App tự làm — POS chỉ trả mã như kế hoạch).
- Phạm vi thêm client/src/**, client/dist/** (thanh cảnh báo). Ngân sách nới thêm ~60 dòng code.
